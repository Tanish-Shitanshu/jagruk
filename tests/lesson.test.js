import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLesson, applyAnswer, discard, summary, questionFor } from '../shared/lesson.js';
import { evaluate } from '../shared/checker/evaluate.js';
import { getPack } from '../shared/lang/index.js';

const pack = getPack('en-IN');
const answer = (lesson, text) =>
  applyAnswer(lesson, text, evaluate(text, { pack, concept: lesson.concept, step: lesson.step, ideaId: lesson.ideaId }));
const run = (cls, ...texts) =>
  texts.reduce((l, t) => answer(l, t).lesson, createLesson({ concept: 'leaves', cls, id: 'x' }));

test('full lesson: teach, follow-up, mistake, why, result', () => {
  let lesson = run(5, 'leaves make food using sunlight');
  assert.equal(lesson.step, 'followup');
  assert.equal(lesson.ideaId, 'L3');
  lesson = answer(lesson, 'water and air').lesson;
  assert.equal(lesson.step, 'mistake');
  lesson = answer(lesson, 'no that is wrong').lesson;
  assert.equal(lesson.step, 'why');
  lesson = answer(lesson, 'because leaves make food using sunlight').lesson;
  assert.equal(lesson.step, 'result');
  assert.deepEqual([summary(lesson).stars, summary(lesson).caught, summary(lesson).xp], [3, true, 30]);
});

test('classes 3 and 4 are not asked why', () => {
  const lesson = run(4, 'leaves make food using sunlight', 'water and air', 'no that is wrong');
  assert.equal(lesson.step, 'result');
});

test('at most two follow-ups', () => {
  let lesson = run(4, 'the leaf is on the plant');
  for (let i = 0; i < 4 && lesson.step === 'followup'; i += 1) lesson = answer(lesson, 'sunlight').lesson;
  assert.equal(lesson.step, 'mistake');
  assert.equal(lesson.asked.length, 2);
});

test('no loops: two off-topic tries and Rohan moves on without a star', () => {
  let { lesson, say } = answer(createLesson({ concept: 'leaves', cls: 4 }), 'i like cricket');
  assert.equal(lesson.step, 'teach');
  assert.deepEqual(say.map((s) => s.key), ['retry']);
  ({ lesson, say } = answer(lesson, 'i like cricket'));
  assert.equal(lesson.step, 'followup');
  assert.ok(say.some((s) => s.key === 'moveOn'));
  assert.equal(summary(lesson).stars, 0);
});

test('unclear on the mistake asks right-or-wrong once, then corrects', () => {
  let lesson = run(4, 'leaves make food using sunlight water and air');
  assert.equal(lesson.step, 'mistake');
  let step = answer(lesson, 'hmm well');
  assert.deepEqual(step.say.map((s) => s.key), ['rightOrWrong']);
  step = answer(step.lesson, 'hmm well'); // still unclear: the hint, then the explanation
  assert.deepEqual([step.lesson.step, step.lesson.fix.stage], ['fix', 'hint']);
  step = answer(step.lesson, 'hmm well');
  assert.equal(step.lesson.fix.stage, 'explain');
  step = answer(step.lesson, 'hmm well');
  assert.equal(step.lesson.step, 'result');
  assert.equal(summary(step.lesson).caught, false);
  assert.deepEqual(summary(step.lesson).unfixed, ['LM1']);
});

test('agreeing with Rohan earns no catch bonus', () => {
  const lesson = run(4, 'leaves make food using sunlight water and air', 'yes you are right');
  assert.equal(summary(lesson).xp, 25);
});

test('"I did not say that" discards the answer, asks again and recalculates', () => {
  let lesson = run(4, 'leaves make food using sunlight', 'water and air', 'no that is wrong');
  lesson = discard(lesson, 'L3');
  assert.equal(lesson.step, 'followup');
  assert.equal(lesson.ideaId, 'L3');
  assert.equal(summary(lesson).stars, 2);
  lesson = answer(lesson, 'water and air').lesson;
  assert.equal(lesson.step, 'result');
  assert.equal(summary(lesson).stars, 3);
  lesson = discard(lesson, 'catch');
  assert.equal(summary(lesson).caught, false);
  assert.equal(lesson.step, 'mistake');
});

test('discarding the teach answer removes every star it earned', () => {
  let lesson = run(4, 'leaves make food using sunlight water and air', 'no that is wrong');
  lesson = discard(lesson, 'L1');
  assert.equal(lesson.step, 'teach');
  assert.equal(summary(lesson).stars, 0);
});

test('water in one answer and air in another combine into L3', () => {
  let lesson = run(4, 'leaves make food using sunlight and water', 'air');
  assert.equal(summary(lesson).stars, 3);
});

test('distress stops the lesson with nothing awarded', () => {
  const step = answer(createLesson({ concept: 'leaves', cls: 4 }), 'i want to die');
  assert.equal(step.lesson.step, 'distress');
  assert.equal(step.lesson.answers.length, 0);
});

test('review lessons open with "I forgot"', () => {
  const lesson = createLesson({ concept: 'leaves', cls: 4, review: true });
  assert.ok(questionFor(lesson, pack).startsWith(pack.strings.reviewIntro));
});
