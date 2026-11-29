// Shared scoring for the unit tests and `npm run eval`.
import { evaluate } from '../shared/checker/evaluate.js';
import { ALL_PACKS } from '../shared/lang/index.js';

export function scoreItem(item) {
  const pack = ALL_PACKS.find((p) => p.code === item.lang);
  const result = evaluate(item.text, { pack, concept: item.concept, step: item.step, ideaId: item.ask });
  if (item.step === 'mistake') {
    const got = result.mistake_caught;
    const want = item.expect.mistake;
    return {
      item, got, want, correct: got === want,
      positives: want === 'yes' ? 1 : 0, negatives: want === 'yes' ? 0 : 1,
      falseStars: got === 'yes' && want !== 'yes' ? 1 : 0, missed: want === 'yes' && got !== 'yes' ? 1 : 0,
    };
  }
  const got = result.ideas.filter((i) => i.status === 'present').map((i) => i.id);
  const want = item.expect.present;
  const falseStars = got.filter((id) => !want.includes(id)).length;
  const missed = want.filter((id) => !got.includes(id)).length;
  return {
    item, got, want, correct: !falseStars && !missed,
    positives: want.length, negatives: result.ideas.length - want.length, falseStars, missed,
  };
}

export function summarise(scores) {
  const sum = (k) => scores.reduce((a, s) => a + s[k], 0);
  const correct = scores.filter((s) => s.correct).length;
  return {
    sentences: scores.length, correct, accuracy: scores.length ? correct / scores.length : 0,
    falseStars: sum('falseStars'), negatives: sum('negatives'),
    falseStarRate: sum('negatives') ? sum('falseStars') / sum('negatives') : 0,
    missed: sum('missed'), positives: sum('positives'),
    missedRate: sum('positives') ? sum('missed') / sum('positives') : 0,
  };
}
