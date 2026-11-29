// The ship gate for beta languages (parts that a machine can check).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PACKS } from '../shared/lang/index.js';
import { scoreItem, summarise } from '../scripts/score.js';

const NEGATIVE = new Set(['negated', 'misconception']);

for (const pack of PACKS.filter((p) => p.status === 'beta')) {
  const items = JSON.parse(fs.readFileSync(new URL(`./beta/${pack.code}.json`, import.meta.url)));

  test(`${pack.code}: enough labelled sentences for lesson A`, () => {
    assert.ok(items.length >= 24);
    assert.ok(items.every((i) => i.lang === pack.code && i.concept === 'leaves'));
    assert.ok(items.filter((i) => NEGATIVE.has(i.category)).length >= 8);
  });

  test(`${pack.code}: zero false stars`, () => {
    const bad = items.map(scoreItem).filter((s) => s.falseStars).map((s) => `${s.item.id} ${s.item.text} -> ${JSON.stringify(s.got)}`);
    assert.deepEqual(bad, []);
    assert.equal(summarise(items.map(scoreItem)).falseStars, 0);
  });

  test(`${pack.code}: "does not need sunlight" earns no L2; "cannot make food without sunlight" earns it`, () => {
    const noNeed = items.find((i) => i.gate === 'no-need');
    const without = items.find((i) => i.gate === 'cannot-without');
    assert.ok(noNeed && without);
    assert.ok(!scoreItem(noNeed).got.includes('L2'));
    assert.ok(scoreItem(without).got.includes('L2'));
  });
}
