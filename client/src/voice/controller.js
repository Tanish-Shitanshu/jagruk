// The one voice state machine:
//   idle -> speaking -> listening -> processing -> confirming -> feedback
// Exactly one phase at a time. The mic never opens while Rohan is talking.
import { isDistress, readYesNo } from '../../../shared/checker/evaluate.js';
import { startListening, speechSupported } from './recognizer.js';
import { speak, stopSpeaking } from './tts.js';
import { sfx } from './sfx.js';

const initial = () => ({
  phase: 'idle',
  caption: '', // the line Rohan is saying or last said
  interim: '', // the child's words as they arrive
  pending: null, // { text, result } waiting for "yes, that is what I said"
  problem: null, // 'noSpeech' | 'micDenied' | ... shown with a way forward
  fails: 0,
  noVoice: false,
  needsDictation: !speechSupported(),
});

const PROBLEMS = {
  'no-speech': 'noSpeech',
  'not-allowed': 'micDenied',
  'service-not-allowed': 'micDenied',
  'audio-capture': 'micMissing',
  network: 'network',
  'language-not-supported': 'languageUnsupported',
  unsupported: 'unsupported',
};
const BLOCKING = new Set(['micDenied', 'micMissing', 'languageUnsupported', 'unsupported']);

export class VoiceController {
  state = initial();
  listeners = new Set();
  pack = null;
  muted = false;
  task = null; // { check(text), mustConfirm(result), accept(text, result) }
  session = null;
  ticket = 0; // invalidates slow work after the screen changes

  subscribe = (listener) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  snapshot = () => this.state;

  set(patch) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((l) => l());
  }

  configure(pack, muted) {
    this.pack = pack;
    if (muted && !this.muted) stopSpeaking();
    this.muted = muted;
  }

  /** Called when a screen opens or closes: drop everything in flight. */
  reset() {
    this.ticket += 1;
    this.session?.abort();
    this.session = null;
    this.task = null;
    stopSpeaking();
    this.set(initial());
  }

  setTask(task) {
    this.task = task;
  }

  closeMic() {
    this.session?.abort();
    this.session = null;
  }

  /** Speak lines in order. `restAt` is the phase to settle in afterwards. */
  async say(lines, { phase = 'speaking', restAt = 'idle' } = {}) {
    this.closeMic();
    const mine = (this.ticket += 1);
    for (const line of lines.filter(Boolean)) {
      this.set({ phase, caption: line });
      const outcome = await speak(line, this.pack.speechLang, { muted: this.muted });
      if (mine !== this.ticket) return false;
      this.set({ noVoice: !outcome.voice });
    }
    // A new question starts with a clean slate.
    this.set({ phase: restAt, ...(restAt === 'idle' ? { interim: '' } : {}) });
    return true;
  }

  /** The mic button: start, or stop on a second tap. */
  tapMic() {
    const { phase, pending } = this.state;
    if (phase === 'listening') {
      this.session?.stop();
      return;
    }
    // The mic opens only after Rohan has finished speaking.
    if (!['idle', 'confirming'].includes(phase) || !this.task) return;
    stopSpeaking();
    this.closeMic();
    const mine = (this.ticket += 1);
    sfx('listen', this.muted);
    this.set({ phase: 'listening', interim: '', problem: null });
    const session = startListening({
      lang: this.pack.speechLang,
      onInterim: (interim) => mine === this.ticket && this.set({ interim }),
      onDone: (text, confidence) => {
        if (mine !== this.ticket) return;
        this.session = null;
        if (pending) this.answerConfirm(text);
        else this.submit(text, confidence);
      },
      onError: (code) => mine === this.ticket && this.fail(code),
    });
    if (this.state.phase === 'listening') this.session = session;
  }

  /** "Try again": silence Rohan and open the mic. */
  retry() {
    if (['processing', 'feedback', 'listening'].includes(this.state.phase)) return;
    this.ticket += 1;
    stopSpeaking();
    this.set({ phase: this.state.pending ? 'confirming' : 'idle', problem: null });
    this.tapMic();
  }

  fail(code) {
    this.closeMic();
    this.ticket += 1;
    const problem = PROBLEMS[code] || 'network';
    const fails = this.state.fails + 1;
    const needsDictation = this.state.needsDictation || BLOCKING.has(problem) || fails >= 2;
    this.set({ phase: this.state.pending ? 'confirming' : 'idle', interim: '', problem, fails, needsDictation });
    const lines = [this.pack.strings[problem]];
    if (fails >= 2 && !BLOCKING.has(problem)) lines.push(this.pack.strings.noisy);
    this.say(lines, { restAt: this.state.pending ? 'confirming' : 'idle' });
  }

  /** An answer from speech, the dictation box or the test panel. */
  async submit(text, confidence = null, { readBack = false } = {}) {
    const task = this.task;
    const clean = String(text).trim().slice(0, 600);
    if (!task || !clean) return;
    if (this.state.phase === 'processing' || this.state.phase === 'feedback') return;
    this.closeMic();
    stopSpeaking();
    const mine = (this.ticket += 1);
    this.set({ phase: 'processing', interim: clean, problem: null, pending: null });
    const result = await task.check(clean);
    if (mine !== this.ticket) return;
    const shaky = confidence > 0 && confidence < 0.6;
    if (!result.unsafe && (readBack || shaky || this.pack.status === 'beta' || task.mustConfirm(result))) {
      this.set({ pending: { text: clean, result } });
      const s = this.pack.strings;
      this.say([s.readBack.replace('{text}', clean)], { restAt: 'confirming' });
      return;
    }
    this.accept(clean, result);
  }

  accept(text, result) {
    this.set({ phase: 'feedback', pending: null, interim: text, problem: null });
    this.task.accept(text, result);
  }

  /** Spoken yes or no while a read-back is waiting. */
  answerConfirm(words) {
    if (isDistress(words, this.pack)) {
      this.closeMic();
      this.ticket += 1;
      stopSpeaking();
      this.accept(words, { unsafe: true, ideas: [] });
      return;
    }
    const vote = readYesNo(words, this.pack);
    if (vote) this.confirm(vote === 'yes');
    else this.say([this.pack.strings.sayYesNo], { restAt: 'confirming' });
  }

  confirm(yes) {
    const pending = this.state.pending;
    if (!pending) return;
    this.closeMic();
    this.ticket += 1;
    stopSpeaking();
    if (yes) {
      this.accept(pending.text, pending.result);
      return;
    }
    // Rejected words are thrown away and never scored.
    const fails = this.state.fails + 1;
    this.set({ pending: null, interim: '', fails, needsDictation: this.state.needsDictation || fails >= 2 });
    const lines = [this.pack.strings.retry];
    if (fails >= 2) {
      this.set({ problem: 'noisy' });
      lines.push(this.pack.strings.noisy);
    }
    if (this.task.question) lines.push(this.task.question);
    this.say(lines);
  }
}
