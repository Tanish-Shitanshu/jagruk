// Spoken commands: whole utterances only, never a science sentence.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readCommand } from '../shared/commands.js';
import { createLesson, askHelp, questionFor, lineText, summary } from '../shared/lesson.js';
import { isDistress } from '../shared/checker/evaluate.js';
import { alternativesOf } from '../client/src/voice/recognizer.js';
import { getPack } from '../shared/lang/index.js';

const COMMANDS = {
  repeat: ['repeat', 'Say it again', 'once more please', 'फिर से बोलो', 'dobara bolo', 'Rohan, repeat'],
  help: ['help', 'give me a hint', 'help me please', 'मदद करो', 'madad', 'इशारा दो'],
  pause: ['pause', 'wait', 'रुको', 'ek minute', 'pause please.'],
  home: ['go home', 'घर चलो', 'take me home', 'ghar chalo', 'होम'],
};
const SCIENCE = ['sunlight helps leaves make food', 'water goes home to the clouds', 'friction helps us stop', 'धूप पत्तियों की मदद करती है',
  'सिक्का रुक जाता है', 'घर्षण सिक्के को रोकता है', 'wait the water turns into vapour', 'leaves repeat this every day',
  'पानी फिर से बारिश बनता है', 'ghar par kapde dhoop mein sukhte hain', 'friction makes the coin pause and stop', 'yes', 'no', 'हाँ',
  'sunlight', 'पानी', 'रोकता है', 'it stops'];

for (const code of ['hi-IN', 'en-IN']) {
  const pack = getPack(code);
  test(`${code}: commands in Hindi and English`, () => {
    for (const [name, list] of Object.entries(COMMANDS)) for (const text of list) assert.equal(readCommand(text, pack), name, text);
  });
  test(`${code}: science sentences are never commands`, () => {
    for (const text of SCIENCE) assert.equal(readCommand(text, pack), null, text);
  });
  test(`${code}: distress is not swallowed by the help command`, () => {
    assert.ok(isDistress('help me he hits me', pack));
    assert.equal(readCommand('help me he hits me', pack), null);
  });
  test(`${code}: help gives a hint for every kind of question and scores nothing`, () => {
    const start = createLesson({ concept: 'leaves', cls: 5, id: 'h' });
    const teach = askHelp(start);
    assert.equal(teach.lesson.step, 'teach');
    assert.ok(lineText(teach.say[0], teach.lesson, pack));
    const mistake = askHelp({ ...start, step: 'mistake' });
    assert.deepEqual([mistake.lesson.step, mistake.lesson.fix.stage], ['fix', 'hint']);
    assert.ok(questionFor(mistake.lesson, pack));
    assert.equal(summary(mistake.lesson).xp, 10);
  });
}

test('beta packs have no commands', () => assert.equal(readCommand('repeat', getPack('bn-IN')), null));

test('recognition alternatives are rebuilt into whole readings', () => {
  assert.deepEqual(alternativesOf([['plants eat', 'plants heat'], ['soil']]), ['plants heat soil']);
  assert.deepEqual(alternativesOf([['sunlight']]), []);
});
