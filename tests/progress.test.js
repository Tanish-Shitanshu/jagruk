import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../shared/progress.js';
import { gapMap, SAMPLE } from '../shared/gapmap.js';

const day = (n) => new Date(2026, 10, n, 12);
const result = (id, stars = 2, concept = 'leaves') => ({
  id, concept, xp: 10 + 5 * stars, lit: stars >= 2,
  ideas: ['L1', 'L2', 'L3'].map((i, n) => ({ id: i, status: n < stars ? 'present' : 'missing' })),
});
const kid = () => P.newProfile({ avatar: 'tiger', cls: 4, lang: 'hi-IN' }, 'p1');
const memory = (initial = {}) => {
  const m = new Map(Object.entries(initial));
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
};

test('XP and stars are awarded once per completion', () => {
  const once = P.applyCompletion(kid(), result('a'), day(1));
  assert.equal(once.xp, 20);
  assert.equal(P.applyCompletion(once, result('a'), day(1)), once);
});

test('two stars light the house, and it stays lit', () => {
  const one = P.applyCompletion(kid(), result('a', 1), day(1));
  assert.equal(one.concepts.leaves.lit, false);
  const two = P.applyCompletion(one, result('b', 2), day(1));
  assert.equal(two.concepts.leaves.lit, true);
  assert.equal(P.applyCompletion(two, result('c', 0), day(2)).concepts.leaves.lit, true);
});

test('streak rises once per calendar day and resets after a gap', () => {
  let p = P.applyCompletion(kid(), result('a'), day(1));
  p = P.applyCompletion(p, result('b'), day(1));
  assert.equal(p.streak, 1);
  p = P.applyCompletion(p, result('c'), day(2));
  assert.equal(p.streak, 2);
  assert.equal(P.liveStreak(p, day(3)), 2);
  assert.equal(P.liveStreak(p, day(4)), 0);
  assert.equal(P.applyCompletion(p, result('d'), day(6)).streak, 1);
});

test('streak works across a month end', () => {
  let p = P.applyCompletion(kid(), result('a'), new Date(2026, 10, 30, 23));
  p = P.applyCompletion(p, result('b'), new Date(2026, 11, 1, 1));
  assert.equal(p.streak, 2);
});

test('review is due three days after a lesson, not before', () => {
  const p = P.applyCompletion(kid(), result('a'), day(1));
  assert.deepEqual(P.reviewsDue(p, day(3)), []);
  assert.deepEqual(P.reviewsDue(p, day(4)), ['leaves']);
});

test('a mission badge is awarded once', () => {
  let p = P.applyCompletion(kid(), result('a'), day(1));
  assert.deepEqual(P.openMissions(p), ['leaves']);
  p = P.completeMission(p, 'leaves', 'it turned pale');
  assert.equal(p.badges, 1);
  assert.equal(p.xp, 20);
  assert.equal(P.completeMission(p, 'leaves', 'again').badges, 1);
});

test('storage round trip keeps progress', () => {
  const s = memory();
  const data = { ...P.emptyStore(), consent: true, activeId: 'p1', profiles: [kid()] };
  assert.equal(P.saveStore(s, data), true);
  assert.deepEqual(P.loadStore(s), data);
});

test('damaged, old or hostile storage starts fresh without throwing', () => {
  for (const raw of ['not json', '{"v":99}', 'null', '[]', '{"v":1,"profiles":"x"}']) {
    assert.deepEqual(P.loadStore(memory({ jagruk: raw })), P.emptyStore());
  }
  const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('full'); } };
  assert.deepEqual(P.loadStore(broken), P.emptyStore());
  assert.equal(P.saveStore(broken, {}), false);
});

test('gap map separates device data from sample data', () => {
  const p = P.applyCompletion(kid(), result('a', 2), day(1));
  const own = gapMap([p], false).find((c) => c.concept === 'leaves').ideas;
  assert.deepEqual(own.map((i) => i.percent), [0, 0, 100]);
  const mixed = gapMap([p], true).find((c) => c.concept === 'leaves').ideas[2];
  assert.equal(mixed.total, 1 + SAMPLE.children);
  assert.equal(gapMap([], false)[0].ideas[0].percent, null);
});
