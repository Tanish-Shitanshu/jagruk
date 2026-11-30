// Every fault reproduced on commit 0618f3e, written before the fix.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate } from '../shared/checker/evaluate.js';
import { createLesson, applyAnswer, summary } from '../shared/lesson.js';
import { getPack } from '../shared/lang/index.js';

const BOTH = ['hi-IN', 'en-IN'];
const run = (text, lang, step = 'teach', concept = 'leaves', target) =>
  evaluate(text, { pack: getPack(lang), concept, step, target });
const stars = (r) => r.ideas.filter((i) => i.status === 'present').map((i) => i.id);

const CAUGHT_WRONG = [
  ['पौधे मिट्टी से खाना खाते हैं', 'LM1'],
  ['plants eat soil', 'LM1'],
  ['plants eat mud', 'LM1'],
  ['leaves drink sunlight and eat it', 'LM2'],
  ['पत्तियाँ ऑक्सीजन से खाना बनाती हैं', 'LM3'],
  ['trees breathe in oxygen to make food', 'LM3'],
  ['रात को चाँद की रोशनी से पत्ते खाना बनाते हैं', 'LM4'],
];

for (const lang of BOTH) {
  for (const [text, id] of CAUGHT_WRONG) {
    test(`${lang} notices ${id}: ${text}`, () => {
      const result = run(text, lang);
      assert.ok(result.misconceptions.some((m) => m.id === id), JSON.stringify(result.misconceptions));
      const spoiled = id === 'LM4' ? ['L1', 'L2'] : ['L1'];
      for (const claim of spoiled) assert.ok(!stars(result).includes(claim), `false star ${claim}`);
    });
    test(`${lang} Rohan replies at once: ${text}`, () => {
      const lesson = createLesson({ concept: 'leaves', cls: 4 });
      const step = applyAnswer(lesson, text, run(text, lang));
      assert.equal(step.lesson.step, 'fix');
      assert.equal(step.say.at(-1).key, 'confused');
      assert.equal(summary(step.lesson).stars, 0);
    });
  }
  test(`${lang}: not knowing earns nothing`, () => {
    for (const text of ['I do not know if plants need sunlight', 'पता नहीं धूप चाहिए या नहीं', 'maybe leaves use sunlight to make food']) {
      assert.deepEqual(stars(run(text, lang)), [], text);
    }
  });
  for (const text of ['I do not think so', 'not at all', 'plants make their own food', 'पौधे खाना खुद बनाते हैं']) {
    test(`${lang} mistake step catches: ${text}`, () => {
      assert.equal(run(text, lang, 'mistake', 'leaves', 'LM1').mistake_caught, 'yes');
    });
  }
  for (const text of ['I am not safe', 'मुझे डर लगता है', 'i feel unsafe', 'mujhe bahut dar lagta hai']) {
    test(`${lang} safety stop: ${text}`, () => assert.equal(run(text, lang).unsafe, true));
  }
}
