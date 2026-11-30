// The one voice state machine:
//   idle -> speaking -> listening -> processing -> confirming -> feedback
// Exactly one phase at a time. The mic never opens while Rohan is talking.
import { isDistress, readYesNo } from '../../../shared/checker/evaluate.js';
import { startListening, speechSupported } from './recognizer.js';
import { readCommand } from '../../../shared/commands.js';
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
  engaged: false, // hands-free is running on this screen (after the first tap)
  paused: false,
  fellBack: false, // hands-free gave up here: the screen says so
});

const AUTO_DELAY = 350; // a breath after Rohan's last word before the mic opens
const AUTO_WAIT = 9000; // an auto-opened mic that hears nothing closes itself
// Errors after which hands-free cannot work on this screen.
const REFUSED = new Set(['not-allowed', 'service-not-allowed', 'audio-capture', 'language-not-supported', 'unsupported']);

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
  handsFree = false; // the setting, for languages that support it
  autoFails = 0;
  autoTimer = null;

  subscribe = (listener) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  snapshot = () => this.state;

  set(patch) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((l) => l());
  }

  configure(pack, muted, handsFree = false) {
    this.pack = pack;
    this.handsFree = handsFree;
    if (muted && !this.muted) stopSpeaking();
    this.muted = muted;
  }

  /** Called when a screen opens or closes: drop everything in flight. */
  reset() {
    this.ticket += 1;
    this.session?.abort();
    this.session = null;
    this.task = null;
    this.autoFails = 0;
    clearTimeout(this.autoTimer);
    stopSpeaking();
    this.set(initial());
  }

  setTask(task) {
    this.task = task;
  }

  closeMic() {
    clearTimeout(this.autoTimer);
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
    this.planAuto();
    return true;
  }

  /** Is hands-free in charge of the mic right now? */
  get autoOn() {
    return Boolean(this.handsFree && this.task?.handsFree && this.state.engaged && !this.state.paused);
  }

  /** Open the mic by itself once Rohan has finished. Never while he is speaking. */
  planAuto() {
    clearTimeout(this.autoTimer);
    if (!this.autoOn || !['idle', 'confirming'].includes(this.state.phase)) return;
    const mine = this.ticket;
    this.autoTimer = setTimeout(() => {
      if (mine === this.ticket && this.autoOn && ['idle', 'confirming'].includes(this.state.phase)) this.listen(true);
    }, AUTO_DELAY);
  }

  /** The pause button, the "pause" command, a hidden tab or typing in the dictation box. */
  pause() {
    if (this.state.paused || !this.state.engaged) return;
    const listening = this.state.phase === 'listening';
    this.closeMic();
    if (listening) {
      this.ticket += 1;
      this.set({ phase: this.state.pending ? 'confirming' : 'idle', interim: '' });
    }
    this.set({ paused: true });
  }

  resume() {
    this.autoFails = 0;
    this.set({ paused: false, fellBack: false });
    if (['idle', 'confirming'].includes(this.state.phase)) this.listen(true);
  }

  /** The on/off switch. Turning it on is a tap, so listening can start at once. */
  setHandsFree(on) {
    this.handsFree = on;
    if (on) {
      this.set({ engaged: true });
      this.resume();
      return;
    }
    if (this.state.phase === 'listening') {
      this.closeMic();
      this.ticket += 1;
      this.set({ phase: this.state.pending ? 'confirming' : 'idle', interim: '' });
    }
    clearTimeout(this.autoTimer);
    this.set({ engaged: false, paused: false, fellBack: false });
  }

  /** The mic button: start, or stop on a second tap. */
  tapMic() {
    if (this.state.phase === 'listening') {
      this.session?.stop();
      return;
    }
    if (this.handsFree && this.task?.handsFree) {
      // The one tap that starts a hands-free lesson (or restarts it after a pause).
      this.autoFails = 0;
      this.set({ engaged: true, paused: false, fellBack: false });
    }
    this.listen(false);
  }

  listen(auto) {
    const { phase, pending } = this.state;
    // The mic opens only after Rohan has finished speaking.
    if (!['idle', 'confirming'].includes(phase) || !this.task) return;
    stopSpeaking();
    this.closeMic();
    const mine = (this.ticket += 1);
    sfx('listen', this.muted);
    this.set({ phase: 'listening', interim: '', problem: null });
    const knows = Boolean(this.pack.commands);
    const session = startListening({
      lang: this.pack.speechLang,
      alternatives: knows ? 5 : 1,
      waitMs: auto ? AUTO_WAIT : 0,
      onInterim: (interim) => mine === this.ticket && this.set({ interim }),
      onDone: (text, confidence, others) => {
        if (mine !== this.ticket) return;
        this.session = null;
        this.autoFails = 0;
        if (pending) this.answerConfirm(text);
        else this.submit(text, confidence, { others });
      },
      onError: (code) => mine === this.ticket && this.fail(code, auto),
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

  fail(code, auto = false) {
    this.closeMic();
    this.ticket += 1;
    const restAt = this.state.pending ? 'confirming' : 'idle';
    if (auto) {
      this.autoFails += 1;
      if (REFUSED.has(code) || this.autoFails >= 2) {
        // Back to tap-to-talk, and say so. A refused auto-open is not "mic denied":
        // if a tap fails too, the usual help appears then.
        const problem = REFUSED.has(code) ? null : PROBLEMS[code] || 'network';
        const needsDictation = this.state.needsDictation || Boolean(problem);
        this.set({ phase: restAt, interim: '', engaged: false, fellBack: true, problem, needsDictation });
        this.say([this.pack.ladder.autoFallback], { restAt });
        return;
      }
    }
    const problem = PROBLEMS[code] || 'network';
    const fails = this.state.fails + 1;
    const needsDictation = this.state.needsDictation || BLOCKING.has(problem) || (!auto && fails >= 2);
    // A microphone that refuses a tap also ends hands-free.
    const refused = BLOCKING.has(problem) && this.state.engaged;
    this.set({
      phase: restAt, interim: '', problem, fails, needsDictation,
      ...(refused ? { engaged: false, fellBack: true } : {}),
    });
    const lines = [this.pack.strings[problem]];
    if (!auto && fails >= 2 && !BLOCKING.has(problem)) lines.push(this.pack.strings.noisy);
    if (refused) lines.push(this.pack.ladder.autoFallback);
    this.say(lines, { restAt });
  }

  /** "repeat", "help", "pause", "go home": acted on, never scored. */
  command(name) {
    const task = this.task;
    this.closeMic();
    this.ticket += 1;
    stopSpeaking();
    const { pending } = this.state;
    const restAt = pending ? 'confirming' : 'idle';
    this.set({ phase: restAt, interim: '', problem: null });
    const readBack = pending && this.pack.strings.readBack.replace('{text}', pending.text);
    if (name === 'home') task.home();
    else if (name === 'repeat') this.say([readBack || task.question], { restAt });
    else if (name === 'help') {
      this.set({ pending: null });
      this.say(task.help());
    } else {
      const running = this.state.engaged;
      if (running) this.set({ paused: true });
      // In tap-to-talk there is no "Go on" button to point at.
      this.say([running ? this.pack.ladder.paused : this.pack.ladder.pausedTap], { restAt });
    }
  }

  /** The command in these words, if this screen takes commands. Distress comes first. */
  commandIn(words) {
    return this.task?.commands && !isDistress(words, this.pack) ? readCommand(words, this.pack) : null;
  }

  /** An answer from speech, the dictation box or the test panel. */
  async submit(text, confidence = null, { readBack = false, others = [] } = {}) {
    const task = this.task;
    let clean = String(text).trim().slice(0, 600);
    if (!task || !clean) return;
    if (this.state.phase === 'processing' || this.state.phase === 'feedback') return;
    const command = this.commandIn(clean);
    if (command) {
      this.command(command);
      return;
    }
    // If the first reading matches nothing but another one does, offer that one,
    // and score it only after the child says yes.
    if (task.matches && !task.matches(clean)) {
      const better = others.map((t) => String(t).trim().slice(0, 600)).find((t) => t && task.matches(t));
      if (better) {
        clean = better;
        readBack = true;
      }
    }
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
    const command = this.commandIn(words);
    if (command) {
      this.command(command);
      return;
    }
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
