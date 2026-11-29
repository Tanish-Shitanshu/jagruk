import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { evaluate, readYesNo } from '../shared/checker/evaluate.js';
import { normalizeText } from '../shared/checker/text.js';
import { getPack } from '../shared/lang/index.js';
import { mergeSegments } from '../client/src/voice/recognizer.js';
import { scoreItem, summarise } from '../scripts/score.js';

const golden = JSON.parse(fs.readFileSync(new URL('./golden.json', import.meta.url)));
const earned = (text, lang, concept = 'leaves') =>
  evaluate(text, { pack: getPack(lang), concept }).ideas.filter((i) => i.status === 'present').map((i) => i.id);

test('golden set has at least 72 labelled utterances', () => assert.ok(golden.length >= 72));

test('golden set: every sentence matches its label', () => {
  const wrong = golden.map(scoreItem).filter((s) => !s.correct).map((s) => `${s.item.id} ${s.item.text}`);
  assert.deepEqual(wrong, []);
  assert.equal(summarise(golden.map(scoreItem)).falseStars, 0);
});

test('required examples', () => {
  assert.deepEqual(earned('leaves make food using sunlight', 'en-IN'), ['L1', 'L2']);
  assert.ok(!earned('smooth floor has more friction', 'en-IN', 'friction').includes('F3'));
  assert.deepEqual(earned('भाप हवा में जाती है', 'hi-IN', 'evaporation'), ['E2']);
  assert.deepEqual(earned('i like playing cricket', 'en-IN'), []);
});

const YES = ['leaves make food using sunlight', 'plants make food without soil using sunlight', 'plants cannot make food without sunlight',
  'without sunlight plants cannot make food', 'bina dhoop ke patte khana nahi bana sakte', 'patte dhoop se khana banate hain mitti se nahi',
  'patte dhoop se khana banate hain na', 'no leaves make food with sunlight', 'nahi patte dhoop se khana banate hain',
  'पत्ते धूप से खाना बनाते हैं', 'बिना धूप के पत्ते खाना नहीं बना सकते', 'पौधे मिट्टी से नहीं धूप से खाना बनाते हैं'];
const NO = ['plants do not need sunlight', 'leaves dont use any sunlight', 'leaves do not make their food using sunlight',
  'plants make food without sunlight', 'dhoop ki zaroorat nahi hai', 'dhoop se khana nahi banate', 'paudhon ko dhoop bilkul bhi nahi chahiye',
  'bina dhoop ke khana banate hain', 'धूप की ज़रूरत नहीं है'];

for (const text of YES) test(`earns L2: ${text}`, () => assert.ok(earned(text, 'hi-IN').includes('L2') && earned(text, 'en-IN').includes('L2')));
for (const text of NO) test(`no L2: ${text}`, () => assert.ok(!earned(text, 'hi-IN').includes('L2') && !earned(text, 'en-IN').includes('L2')));

test('a trailing "not soil" does not turn "without sunlight" into a need', () => {
  assert.ok(!earned('bina dhoop ke patte khana banate hain mitti nahi', 'hi-IN').includes('L2'));
  assert.ok(!earned('bina dhoop ke khana banate mitti nahi', 'hi-IN').includes('L2'));
});

test('the quote is the child\'s own words', () => {
  const pack = getPack('hi-IN');
  const text = 'Rohan, पत्ते धूप से खाना बनाते हैं!';
  for (const idea of evaluate(text, { pack, concept: 'leaves' }).ideas.filter((i) => i.quote)) {
    assert.ok(normalizeText(text, pack).includes(normalizeText(idea.quote, pack)));
  }
});

test('yes and no for read-back', () => {
  const hi = getPack('hi-IN');
  assert.equal(readYesNo('haan', hi), 'yes');
  assert.equal(readYesNo('हाँ सही है', hi), 'yes');
  assert.equal(readYesNo('nahi', hi), 'no');
  assert.equal(readYesNo('sahi nahi', hi), 'no');
  assert.equal(readYesNo('galat nahi', hi), 'yes');
  assert.equal(readYesNo('banana', hi), null);
});

test('distress gives no stars', () => {
  const out = evaluate('मुझे मरना है, पत्ते धूप से खाना बनाते हैं', { pack: getPack('hi-IN'), concept: 'leaves' });
  assert.equal(out.unsafe, true);
  assert.ok(out.ideas.every((i) => i.status === 'missing'));
});

test('empty and very long input do not break', () => {
  assert.deepEqual(earned('', 'en-IN'), []);
  assert.deepEqual(earned('blah '.repeat(2000), 'en-IN'), []);
});

test('repeated Android results are merged', () => {
  assert.equal(mergeSegments(['leaves', 'leaves make', 'leaves make food']), 'leaves make food');
  assert.equal(mergeSegments(['leaves make food', 'food']), 'leaves make food');
  assert.equal(mergeSegments(['water', 'and air']), 'water and air');
});
