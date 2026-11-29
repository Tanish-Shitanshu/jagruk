// Notices a child saying they are being hit, hurt, touched or are scared of
// someone, whatever the tense or word order, using rules from the language pack.
// It must stay quiet for science talk about touching surfaces or a hit coin.
// This is a small safety net, not a safeguarding system.
import { toClauses, compilePhrases, findPhrases } from './text.js';

const WINDOW = 7; // how far apart "me" and the verb may sit in free-word-order speech
const REACH = 3; // "hit me", "touching my body"

function sentencesOf(text, pack) {
  return toClauses(text, { ...pack, rules: { ...pack.rules, clauseBreakers: [] } }).map((c) => c.tokens);
}

function finder(pack, tokens) {
  return (name) => findPhrases(tokens, compilePhrases(pack, `safety:${name}`, pack.rules.safety[name]), pack.match);
}

function harmIn(tokens, pack) {
  // "I think ..." and "I know ..." are not about being a victim.
  const skip = new Set();
  for (const hit of finder(pack, tokens)('think')) for (let i = hit.from; i <= hit.to; i += 1) skip.add(i);
  const words = tokens.filter((_, i) => !skip.has(i));
  const find = finder(pack, words);
  if (find('phrases').length) return true;

  const at = (name) => new Set(find(name).flatMap((h) => Array.from({ length: h.to - h.from + 1 }, (_, k) => h.from + k)));
  const actors = at('actors');
  const objects = at('objects');
  const instrument = at('instrument'); // "with a cloth": not the thing being hit
  const small = at('determiners');
  const objectMarkers = at('objectMarkers');
  const self = at('self');
  const aux = at('passiveAux');
  const person = actors.size > 0;

  if (find('fear').length && self.size && person) return true;

  const thingBetween = (a, b) => {
    for (let i = Math.min(a, b) + 1; i < Math.max(a, b); i += 1) {
      if (objects.has(i) && !instrument.has(i + 1)) return true;
    }
    return false;
  };

  /** "hit the coin", "सिक्के को मारो": the verb is aimed at a thing. */
  const aimedAtThing = (hit) => {
    let next = hit.to + 1;
    while (small.has(next)) next += 1;
    if (objects.has(next)) return true;
    let before = hit.from - 1;
    while (objectMarkers.has(before)) before -= 1;
    return objects.has(before);
  };

  for (const kind of ['hit', 'touch']) {
    for (const verb of find(kind)) {
      if (aimedAtThing(verb)) continue;
      // Touch words are everyday science: with a thing in the sentence, a person must be there too.
      if (kind === 'touch' && objects.size && !person) continue;
      const near = (hit, from, to) => hit.from >= from && hit.from <= to && !thingBetween(hit.from, verb.from);
      if (find('victimAnywhere').some((v) => near(v, verb.from - WINDOW, verb.to + WINDOW))) return true;
      if (find('victimAfter').some((v) => near(v, verb.to + 1, verb.to + REACH))) return true;
      // "I got beaten", "I was touched"
      for (const i of self) {
        for (let k = i + 1; k <= i + 2; k += 1) {
          if (aux.has(k) && verb.from > k && verb.from - k <= 2) return true;
        }
      }
    }
  }
  return false;
}

export function reportsHarm(text, pack) {
  if (!pack.rules.safety) return false;
  return sentencesOf(text, pack).some((tokens) => harmIn(tokens, pack));
}
