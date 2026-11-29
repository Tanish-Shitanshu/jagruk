// F3: "rougher surfaces usually give more friction". Pair each amount word with a
// surface word: rough+more or smooth+less supports it; the other pairs contradict.
import { wordSet } from './text.js';

export function judgeRoughness(clause, pack, step) {
  const { tokens, keys, negated } = clause;
  // While teaching, "more ... carpet" must be about friction or movement.
  const about = ['friction', 'slide', 'slip', 'stop', 'coin', 'easy'];
  if (step !== 'followup' && !keys.some((set) => about.some((k) => set.has(k)))) {
    return { support: false, contradict: false, used: [] };
  }
  const comparative = wordSet(pack, 'comparative'); // "than smooth"
  const comparativeAfter = wordSet(pack, 'comparativeAfter'); // "chikne se"
  const surfaces = [];
  tokens.forEach((_, i) => {
    const kind = keys[i].has('rough') ? 'rough' : keys[i].has('smooth') ? 'smooth' : null;
    if (kind) surfaces.push({ i, kind });
  });
  const isCompared = (s) =>
    comparative.has(tokens[s.i - 1]?.norm) ||
    comparative.has(tokens[s.i - 2]?.norm) ||
    [1, 2].some((d) => comparativeAfter.has(tokens[s.i + d]?.norm));
  const anchors = surfaces.length > 1 ? surfaces.filter((s) => !isCompared(s)) : surfaces;

  // Amount words. "more slippery" / "zyada fisalta" mean LESS friction.
  const amounts = [];
  const used = new Set();
  tokens.forEach((_, i) => {
    const amount = keys[i].has('more') ? 'more' : keys[i].has('less') ? 'less' : null;
    if (!amount) return;
    const motion = [i + 1, i + 2].find((k) => keys[k]?.has('slip') || keys[k]?.has('easy'));
    if (motion !== undefined) {
      used.add(motion);
      amounts.push({ i, value: amount === 'more' ? 'less' : 'more', extra: motion });
    } else amounts.push({ i, value: amount });
  });
  tokens.forEach((_, i) => {
    if (used.has(i)) return;
    if (keys[i].has('easy')) amounts.push({ i, value: 'less' });
  });
  if (!amounts.length) {
    tokens.forEach((_, i) => keys[i].has('slip') && amounts.push({ i, value: 'less' }));
  }
  // "On the rough cloth the coin stops sooner."
  if (!amounts.length && keys.some((set) => set.has('stop'))) {
    tokens.forEach((_, i) => keys[i].has('fast') && amounts.push({ i, value: 'more' }));
  }

  const result = { support: false, contradict: false, used: [] };
  const record = (surface, value, extraIndexes) => {
    const indexes = [surface.i, ...extraIndexes];
    if (indexes.some((i) => negated.has(i))) {
      result.contradict = true;
      return;
    }
    const good = (surface.kind === 'rough') === (value === 'more');
    result[good ? 'support' : 'contradict'] = true;
    result.used.push(...indexes);
  };

  for (const amount of amounts) {
    const before = anchors.filter((s) => s.i < amount.i).pop();
    const surface = before || anchors.find((s) => s.i > amount.i);
    if (surface) record(surface, amount.value, [amount.i, amount.extra].filter((x) => x !== undefined));
  }
  // "Where is sliding harder?" -> "on the rough cloth" is enough.
  if (!amounts.length && step === 'followup') {
    for (const surface of anchors) record(surface, 'more', []);
  }
  return result;
}
