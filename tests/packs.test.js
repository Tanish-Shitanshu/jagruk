// Language-pack completeness: no missing strings and no silent fallback.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_PACKS } from '../shared/lang/index.js';
import { CONCEPTS } from '../shared/checker/concepts.js';

const reference = ALL_PACKS.find((p) => p.code === 'en-IN');
const placeholders = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
const SCRIPTS = { 'hi-IN': /\p{Script=Devanagari}/u, 'mr-IN': /\p{Script=Devanagari}/u, 'bn-IN': /\p{Script=Bengali}/u, 'ta-IN': /\p{Script=Tamil}/u, 'te-IN': /\p{Script=Telugu}/u };
const SAME_EVERYWHERE = new Set(['xp', 'xpGained', 'classLabel']);

for (const pack of ALL_PACKS) {
  test(`${pack.code}: header fields`, () => {
    for (const key of ['code', 'nativeName', 'englishName', 'speechLang', 'font', 'fontFamily', 'status', 'match', 'rules']) assert.ok(pack[key], key);
    assert.ok(['full', 'beta'].includes(pack.status));
    assert.ok(['token', 'stem'].includes(pack.match));
  });

  test(`${pack.code}: every string exists, with the same placeholders`, () => {
    assert.deepEqual(Object.keys(pack.strings).sort(), Object.keys(reference.strings).sort());
    for (const [key, value] of Object.entries(pack.strings)) {
      assert.ok(value.trim(), key);
      assert.equal(placeholders(value), placeholders(reference.strings[key]), key);
    }
  });

  test(`${pack.code}: concepts are complete`, () => {
    const ids = Object.keys(pack.concepts);
    assert.ok(ids.includes('leaves'));
    if (pack.status === 'full') assert.deepEqual(ids, Object.keys(CONCEPTS));
    for (const id of ids) {
      const c = pack.concepts[id];
      for (const key of ['title', 'opening', 'mistake', 'correction', 'mission', 'missionAlt']) assert.ok(c[key]?.trim(), `${id}.${key}`);
      assert.deepEqual(Object.keys(c.ideas), CONCEPTS[id].ideas.map((i) => i.id));
      for (const idea of Object.values(c.ideas)) assert.ok(idea.label && idea.ask);
      assert.ok(pack.samples[id]?.length);
    }
  });

  test(`${pack.code}: needed rules exist`, () => {
    for (const key of ['terms', 'negators', 'yes', 'no', 'distress', 'fillers']) assert.ok(pack.rules[key], key);
    assert.ok(pack.rules.distress.length >= 5);
    for (const key of ['victimAnywhere', 'actors', 'hit', 'touch', 'fear', 'objects']) assert.ok(pack.rules.safety[key].length, `safety.${key}`);
    assert.ok(pack.rules.question, 'question rules');
  });

  if (SCRIPTS[pack.code]) {
    test(`${pack.code}: no text silently left in another language`, () => {
      const script = SCRIPTS[pack.code];
      for (const [key, value] of Object.entries(pack.strings)) if (!SAME_EVERYWHERE.has(key)) assert.match(value, script, key);
      for (const concept of Object.values(pack.concepts)) {
        for (const value of [concept.title, concept.opening, concept.mistake, concept.correction, concept.mission, concept.missionAlt]) assert.match(value, script);
      }
    });
  }
}
