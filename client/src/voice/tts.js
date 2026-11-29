// Rohan's voice. Never blocks progress and never uses a wrong-language voice.
const synth = () => window.speechSynthesis;
const tag = (voice) => voice.lang.replace('_', '-').toLowerCase();

let voicesReady = null;

function loadVoices() {
  if (!synth()) return Promise.resolve([]);
  const now = synth().getVoices();
  if (now.length) return Promise.resolve(now);
  voicesReady ||= new Promise((resolve) => {
    const done = () => resolve(synth().getVoices());
    synth().addEventListener?.('voiceschanged', done, { once: true });
    setTimeout(done, 1200);
  }).finally(() => {
    voicesReady = null;
  });
  return voicesReady;
}

export async function findVoice(speechLang) {
  const voices = await loadVoices();
  const wanted = speechLang.toLowerCase();
  const family = wanted.split('-')[0];
  // Prefer on-device voices: online voices send the text to the browser vendor.
  const same = voices
    .filter((v) => tag(v).split('-')[0] === family)
    .sort((a, b) => Number(b.localService === true) - Number(a.localService === true));
  return same.find((v) => tag(v) === wanted) || same.find((v) => tag(v).endsWith('-in')) || same[0] || null;
}

const sentences = (text) => text.split(/(?<=[.!?।])\s+/).filter(Boolean);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let generation = 0;
let release = null;

export function stopSpeaking() {
  generation += 1;
  synth()?.cancel();
  release?.();
}

/**
 * Speak one line, sentence by sentence (long utterances can cut off).
 * Resolves { voice: false } when this device has no voice for the language.
 */
export async function speak(text, speechLang, { muted = false } = {}) {
  stopSpeaking();
  const mine = generation;
  const voice = await findVoice(speechLang);
  if (mine !== generation) return { cancelled: true, voice: Boolean(voice) };
  if (muted || !voice || !window.SpeechSynthesisUtterance) {
    // Leave the text on screen long enough to be seen.
    await new Promise((resolve) => {
      release = resolve;
      wait(Math.min(2600, 500 + text.length * 25)).then(resolve);
    });
    return { cancelled: mine !== generation, voice: Boolean(voice) };
  }
  for (const part of sentences(text)) {
    if (mine !== generation) return { cancelled: true, voice: true };
    await new Promise((resolve) => {
      const utterance = new window.SpeechSynthesisUtterance(part);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = 0.95;
      utterance.pitch = 1.15;
      const timer = setTimeout(resolve, 2500 + part.length * 110); // if onend never fires
      const done = () => {
        clearTimeout(timer);
        resolve();
      };
      utterance.onend = done;
      utterance.onerror = done;
      release = done;
      synth().speak(utterance);
    });
  }
  return { cancelled: mine !== generation, voice: true };
}
