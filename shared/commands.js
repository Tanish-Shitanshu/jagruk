// Spoken commands: repeat, help, pause, go home. A command is the WHOLE utterance
// (give or take "Rohan" and "please"), so a science sentence that merely contains
// those words is never mistaken for one, and a command is never scored.
import { normalizeText } from './checker/text.js';

export function readCommand(text, pack) {
  if (!pack.commands) return null;
  const polite = new Set(pack.commands.polite.map((w) => normalizeText(w, pack)));
  const words = normalizeText(text, pack).split(' ').filter((w) => w && !polite.has(w));
  const said = words.join(' ');
  if (!said || words.length > 6) return null;
  for (const name of ['repeat', 'help', 'pause', 'home']) {
    if (pack.commands[name].some((phrase) => normalizeText(phrase, pack) === said)) return name;
  }
  return null;
}
