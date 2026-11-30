// Wrong ideas, doubts, corrections and catches: labelled sentences and the ladder.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { scoreV2, totals } from '../scripts/score-v2.js';
import { createLesson, applyAnswer, discard, summary, questionFor, lineText, checkContext, sceneFor } from '../shared/lesson.js';
import { evaluate } from '../shared/checker/evaluate.js';
import { MISCONCEPTION_IDS, PLANTED } from '../shared/checker/misconceptions.js';
import { applyGuards } from '../shared/llm-guard.js';
import { getPack } from '../shared/lang/index.js';

const load = (name) => JSON.parse(fs.readFileSync(new URL(`./${name}`, import.meta.url)));
const labelled = load('v2.json');
const heldout = load('heldout-v2.json');
// Known misses (never false stars). Anything new here is a regression.
const KNOWN = new Set(['v040', 'v115']);

test('at least 150 new labelled sentences', () => assert.ok(labelled.length >= 150));

test('new sentences: every one matches its label, apart from the listed misses', () => {
  const wrong = labelled.map(scoreV2).filter((s) => !s.correct && !KNOWN.has(s.item.id));
  assert.deepEqual(wrong.map((s) => `${s.item.id} ${s.item.text} -> ${JSON.stringify(s.got)}`), []);
});

for (const [name, items] of [['new', labelled], ['held-out', heldout]]) {
  test(`${name} sentences: no false star, false catch or false safety stop`, () => {
    const t = totals(items.map(scoreV2));
    assert.deepEqual([t.falseStars, t.falseCatch, t.falseStop, t.unsafeMissed], [0, 0, 0, 0]);
  });
}

for (const code of ['hi-IN', 'en-IN']) {
  const pack = getPack(code);
  test(`${code}: every wrong idea has all of Rohan's lines, every claim has a hint ladder`, () => {
    for (const [concept, ids] of Object.entries(MISCONCEPTION_IDS)) {
      assert.ok(ids.length >= 6, concept);
      for (const id of ids) {
        const lines = pack.misconceptions[concept][id];
        for (const key of ['heard', 'test', 'hint', 'explain']) assert.ok(lines?.[key], `${id}.${key}`);
        assert.doesNotMatch(`${lines.heard} ${lines.test}`, /you are wrong|तुम गलत|stupid|बेवकूफ/i);
      }
      assert.ok(PLANTED[concept].length >= 3);
      // The first mistake uses the lesson's original sentence; the others bring their own.
      for (const id of PLANTED[concept].slice(1)) assert.ok(pack.misconceptions[concept][id].claim, `${id}.claim`);
      for (const claim of Object.keys(pack.concepts[concept].ideas)) {
        assert.ok(pack.help[concept][claim].hint && pack.help[concept][claim].explain, claim);
      }
    }
  });

  // Rohan must never earn the child a star, or fix a mistake, with his own words.
  test(`${code}: reading Rohan's lines back never counts as a child's correction of the same turn`, () => {
    for (const [concept, ids] of Object.entries(MISCONCEPTION_IDS)) {
      for (const id of ids) {
        const { test: question } = pack.misconceptions[concept][id];
        const result = evaluate(question, { pack, concept, step: 'fix', target: id });
        assert.equal(result.corrects, false, `${id}: repeating the question fixes nothing`);
        assert.ok(result.ideas.every((i) => i.status !== 'present'), `${id}: the question earns nothing`);
      }
    }
  });

  test(`${code}: Rohan's planted mistakes, repeated back, are never caught`, () => {
    for (const [concept, ids] of Object.entries(PLANTED)) {
      for (const id of ids) {
        const claim = pack.misconceptions[concept][id].claim || pack.concepts[concept].mistake;
        const echo = claim.replace(/[?？].*$/, '').replace(/,?\s*(है ना|right)$/, '');
        const result = evaluate(echo, { pack, concept, step: 'mistake', target: id });
        assert.notEqual(result.mistake_caught, 'yes', `${id}: ${echo}`);
      }
    }
  });
}

const pack = getPack('en-IN');
const answer = (lesson, text) => applyAnswer(lesson, text, evaluate(text, { pack, ...checkContext(lesson) }));
const start = (extra = {}) => createLesson({ concept: 'leaves', cls: 4, id: 'v2', ...extra });
const play = (lesson, ...texts) => texts.reduce((l, t) => answer(l, t).lesson, lesson);

test('ladder: two tries, hint, explanation, then it moves on', () => {
  let lesson = play(start(), 'plants eat soil');
  const stages = [];
  while (lesson.step === 'fix') {
    stages.push(lesson.fix.stage);
    assert.ok(questionFor(lesson, pack));
    lesson = play(lesson, 'banana');
  }
  assert.deepEqual(stages, ['try', 'try', 'hint', 'explain']);
  assert.equal(lesson.step, 'followup');
  assert.deepEqual(summary(lesson).unfixed, ['LM1']);
  assert.equal(summary(lesson).fixes.length, 0);
});

test('a first-try correction earns "I fixed it" and its star; the wrong sentence earns none', () => {
  const step = answer(play(start(), 'plants eat soil'), 'no leaves make food using sunlight');
  assert.equal(step.say.at(-1).key, 'fixedIt');
  assert.match(lineText(step.say.at(-1), step.lesson, pack), /fixed it/i);
  const done = summary(step.lesson);
  assert.deepEqual(done.fixes, [{ id: 'LM1', said: 'plants eat soil', words: 'no leaves make food using sunlight', helped: false }]);
  assert.equal(done.stars, 2);
  assert.equal(sceneFor(step.lesson).repaired, 'LM1');
});

test('the same wrong idea never starts a second ladder', () => {
  const lesson = play(start(), 'plants eat soil', 'no leaves make food using sunlight', 'plants eat soil', 'plants eat soil');
  assert.notEqual(lesson.step, 'fix');
});

test('two wrong ideas in one sentence are handled one after the other', () => {
  let lesson = play(start(), 'plants eat soil. leaves make food at night with moonlight');
  assert.equal(lesson.fix.id, 'LM1');
  lesson = play(lesson, 'they do not eat soil they make food in the leaves');
  assert.equal(lesson.step, 'fix');
  assert.equal(lesson.fix.id, 'LM4');
});

test('a later wrong idea takes back the star it spoils', () => {
  const lesson = play(start(), 'leaves make food using sunlight', 'plants only need water to make food');
  assert.equal(lesson.step, 'fix');
  assert.ok(!summary(lesson).ideas.some((i) => i.id === 'L1' && i.status === 'present'));
});

test('classes 5 and 6: a catch without a reason does not count', () => {
  let lesson = play(start({ cls: 6 }), 'leaves make food using sunlight water and air', 'no that is wrong');
  assert.equal(lesson.step, 'why');
  lesson = play(lesson, 'banana', 'banana');
  assert.equal(lesson.step, 'result');
  assert.equal(summary(lesson).caught, false);
});

test('mistakes rotate between lessons', () => {
  assert.deepEqual([0, 1, 2, 3].map((turn) => start({ turn }).planted), ['LM1', 'LM4', 'LM3', 'LM1']);
});

test('every lesson ends, whatever the child says', () => {
  const noise = ['banana', 'i dont know', 'plants eat soil', 'roots make food', 'leaves eat sunlight', 'oxygen makes food',
    'moonlight makes food', 'plants do not need sunlight', 'plants only need water', 'yes', 'no', 'water and air',
    'leaves make food using sunlight', 'why'];
  let seed = 7;
  const random = (n) => (seed = (seed * 48271) % 2147483647) % n;
  for (let round = 0; round < 300; round += 1) {
    let lesson = start({ cls: 3 + (round % 4), turn: round });
    let turns = 0;
    while (lesson.step !== 'result' && turns < 80) {
      lesson = play(lesson, noise[random(noise.length)]);
      turns += 1;
    }
    assert.equal(lesson.step, 'result', `round ${round} still at ${lesson.step}`);
    assert.ok(turns <= 50, `${turns} turns`);
  }
});

test('"I did not say that" removes a fix card and asks again', () => {
  const lesson = play(start(), 'plants eat soil', 'no leaves make food using sunlight', 'water and air', 'no that is wrong');
  const redone = discard(lesson, 'fix:LM1');
  assert.equal(redone.step, 'teach');
  assert.deepEqual([redone.fixes, redone.handled], [[], []]);
});

test('a lesson saved by the first version still finishes', () => {
  const old = start();
  for (const key of ['fixes', 'handled', 'queue', 'helped', 'planted', 'fix', 'help']) delete old[key];
  assert.equal(summary(old).stars, 0);
  const lesson = play(old, 'leaves make food using sunlight water and air', 'no that is wrong');
  assert.equal(lesson.step, 'result');
});

test('correct sentences that look like wrong ideas start no ladder', () => {
  const clean = [
    ['leaves', 'the food made by leaves goes to the roots'],
    ['leaves', 'roots take in water and the leaves make food'],
    ['leaves', 'leaves take carbon dioxide and give out oxygen while making food'],
    ['leaves', 'leaves cannot make food at night'],
    ['leaves', 'पौधे जड़ से पानी लेते हैं और पत्ते खाना बनाते हैं'],
    ['evaporation', 'some water drips down and the rest becomes vapour and goes into the air'],
    ['evaporation', 'water does not stay inside the cloth it goes into the air'],
    ['friction', 'friction does not act unless things touch'],
    ['friction', 'friction does not make the coin faster it slows it down'],
    ['friction', 'gravity pulls the coin down but friction stops it'],
  ];
  for (const [concept, text] of clean) {
    assert.deepEqual(evaluate(text, { pack, concept }).misconceptions, [], text);
  }
  assert.equal(evaluate('the food is made by the roots', { pack, concept: 'leaves' }).misconceptions[0].id, 'LM5');
});

test('beta packs keep the original single mistake', () => {
  const bn = getPack('bn-IN');
  const result = evaluate('plants eat soil', { pack: bn, concept: 'leaves' });
  assert.equal(result.misconceptions, undefined);
});

test('AI mode cannot award a star or a catch the built-in check vetoes', () => {
  const eager = (concept) => ({
    ideas: ['L1', 'L2', 'L3'].map((id) => ({ id, status: 'present', quote: concept })),
    mistake_caught: 'yes', reason_given: true, off_topic: false, unsafe: false, source: 'llm',
  });
  for (const text of ['I do not know if plants need sunlight', 'trees breathe in oxygen to make food']) {
    const local = evaluate(text, { pack, concept: 'leaves', step: 'mistake', target: 'LM1' });
    const out = applyGuards(eager(text), local, text, pack);
    assert.notEqual(out.mistake_caught, 'yes', text);
    assert.equal(out.reason_given, false, text);
    assert.ok(!out.ideas.some((i) => i.id === 'L1' && i.status === 'present'), text);
    assert.deepEqual(out.misconceptions, local.misconceptions);
  }
});
