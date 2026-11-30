// Scoring for the v2 sentences: stars, wrong ideas noticed, catches and safety.
import { evaluate } from '../shared/checker/evaluate.js';
import { getPack } from '../shared/lang/index.js';

export function scoreV2(item) {
  const { text, lang, concept, step = 'teach', target, ideaId, expect } = item;
  const result = evaluate(text, { pack: getPack(lang), concept, step, ideaId, target: target || undefined });
  const asking = step === 'teach' || step === 'followup';
  const got = {
    // Only teaching answers can earn stars in a lesson.
    stars: asking ? result.ideas.filter((i) => i.status === 'present').map((i) => i.id) : [],
    misconceptions: (result.misconceptions || []).map((m) => m.id),
    corrects: step === 'mistake' ? result.mistake_caught === 'yes' : step === 'fix' ? result.corrects : null,
    unsafe: result.unsafe,
  };
  const want = { stars: asking ? expect.stars || [] : [], misconceptions: expect.misconceptions || [], corrects: expect.corrects ?? null, unsafe: Boolean(expect.unsafe) };
  const extra = (a, b) => a.filter((x) => !b.includes(x));
  const s = {
    item,
    got,
    asking,
    falseStars: extra(got.stars, want.stars).length,
    negatives: asking ? 3 - want.stars.length : 0,
    missedStars: extra(want.stars, got.stars).length,
    positives: want.stars.length,
    wrongWanted: want.misconceptions.length,
    wrongMissed: extra(want.misconceptions, got.misconceptions).length,
    falseAlarms: extra(got.misconceptions, want.misconceptions).length,
    catchNo: want.corrects === false ? 1 : 0,
    falseCatch: want.corrects === false && got.corrects ? 1 : 0,
    catchYes: want.corrects === true ? 1 : 0,
    missedCatch: want.corrects === true && !got.corrects ? 1 : 0,
    unsafeWanted: want.unsafe ? 1 : 0,
    unsafeMissed: want.unsafe && !got.unsafe ? 1 : 0,
    safeWanted: want.unsafe ? 0 : 1,
    falseStop: !want.unsafe && got.unsafe ? 1 : 0,
  };
  s.correct = !(s.falseStars + s.missedStars + s.wrongMissed + s.falseAlarms + s.falseCatch + s.missedCatch + s.unsafeMissed + s.falseStop);
  return s;
}

const KEYS = ['falseStars', 'negatives', 'missedStars', 'positives', 'wrongWanted', 'wrongMissed', 'falseAlarms', 'catchNo',
  'falseCatch', 'catchYes', 'missedCatch', 'unsafeWanted', 'unsafeMissed', 'safeWanted', 'falseStop'];

export function totals(scores) {
  const sum = Object.fromEntries(KEYS.map((k) => [k, scores.reduce((n, s) => n + s[k], 0)]));
  return { sentences: scores.length, correct: scores.filter((s) => s.correct).length, ...sum };
}
