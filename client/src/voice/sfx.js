// Short generated sound effects (Web Audio): no audio files.
let context = null;

const TUNES = {
  tap: [[520, 0, 0.08]],
  listen: [[440, 0, 0.09], [660, 0.08, 0.12]],
  star: [[784, 0, 0.1], [1047, 0.09, 0.14], [1319, 0.2, 0.22]],
  cheer: [[523, 0, 0.12], [659, 0.1, 0.12], [784, 0.2, 0.12], [1047, 0.32, 0.35]],
  wake: [[330, 0, 0.18], [494, 0.14, 0.24], [660, 0.3, 0.4]],
};

export function sfx(name, muted) {
  if (muted) return;
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    context ||= new Audio();
    if (context.state === 'suspended') context.resume();
    for (const [freq, at, length] of TUNES[name] || []) {
      const osc = context.createOscillator();
      const gain = context.createGain();
      const start = context.currentTime + at;
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
      osc.connect(gain).connect(context.destination);
      osc.start(start);
      osc.stop(start + length + 0.02);
    }
  } catch {
    /* sound is a bonus, never a failure */
  }
}
