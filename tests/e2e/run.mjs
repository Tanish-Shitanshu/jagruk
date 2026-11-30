// End-to-end run against a running app (Docker or `npm start`).
// Usage: npm run e2e -- http://localhost:3000
// Speech recognition and speech synthesis are mocked; a real microphone is not tested.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { open, tid, say, settled, micReady, playLesson, hold, onboard, stepOf } from './helpers.mjs';
import answers from './answers.js';
import { PACKS, conceptsOf, fill } from '../../shared/lang/index.js';

const base = process.argv[2] || 'http://localhost:3000';
const browser = await chromium.launch();
const results = [];

async function scenario(name, options, run) {
  const session = await open(browser, base, options);
  try {
    await run(session.page);
    assert.equal(await session.page.evaluate(() => window.__overlap), 0, 'mic opened while Rohan was speaking');
    assert.deepEqual(session.errors, [], 'console errors');
    results.push(['pass', name]);
    console.log(`  ok  ${name}`);
  } catch (error) {
    results.push(['FAIL', name]);
    console.log(`FAIL  ${name}\n      ${error.message.split('\n').slice(0, 4).join('\n      ')}`);
  }
  await session.context.close();
}

const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('jagruk')));
const bulbsOn = (page) => page.locator('.bulb-on').count();
const mic = async (page) => {
  await micReady(page);
  await tid(page, 'mic').click();
  await page.waitForFunction(() => window.__rec);
};
const fail = async (page, code) => {
  await mic(page);
  await page.evaluate((c) => window.__error(c), code);
  await settled(page);
};
const stars = async (page) => Number(await tid(page, 'stars').getAttribute('data-stars'));
const label = (page, name) => page.getByRole('button', { name, exact: true }).first();

console.log(`Testing ${base}`);

await scenario('app title and health', {}, async (page) => {
  assert.match(await page.title(), /Jagruk/);
  const health = await (await page.request.get(`${base}/api/health`)).json();
  assert.equal(health.ok, true);
});

// Every concept in every shipped language.
for (const pack of PACKS) {
  await scenario(`${pack.code}: completes ${conceptsOf(pack).join(', ')}`, {}, async (page) => {
    await onboard(page, { lang: pack.code, cls: 5 });
    let xp = 0;
    for (const concept of conceptsOf(pack)) {
      await tid(page, `house-${concept}`).click();
      await playLesson(page, answers[pack.code][concept]);
      assert.equal(await stars(page), 3, `${concept}: three stars`);
      assert.equal((await stored(page)).profiles[0].xp, xp, 'nothing saved while on the result screen');
      xp += Number(await tid(page, 'result-xp').getAttribute('data-xp'));
      assert.ok((await page.locator('blockquote').count()) >= 3, 'evidence quotes');
      await tid(page, 'continue').click();
      await tid(page, 'mission-accept').click();
      assert.equal((await stored(page)).profiles[0].xp, xp);
      assert.equal(await tid(page, `house-${concept}`).getAttribute('data-lit'), 'true');
    }
    const spoken = await page.evaluate(() => window.__spoken);
    assert.equal(await page.evaluate(() => window.__lang), pack.speechLang);
    assert.ok(spoken.some((s) => s.voice === pack.speechLang), 'spoke with the pack voice');
  });
}

await scenario('rejected read-back never scores; yes works by voice and by button', {}, async (page) => {
  await onboard(page, { lang: 'en-IN', cls: 4 });
  await tid(page, 'house-leaves').click();
  await say(page, 'leaves make food using sunlight', 0.4); // low confidence
  await tid(page, 'readback').waitFor();
  assert.equal(await bulbsOn(page), 0);
  await tid(page, 'confirm-no').click();
  await settled(page);
  assert.equal(await bulbsOn(page), 0);
  assert.equal((await stepOf(page)).step, 'teach');
  await say(page, 'leaves make food using sunlight', 0.4);
  await say(page, 'no'); // spoken rejection
  assert.equal(await bulbsOn(page), 0);
  await tid(page, 'dictation').waitFor(); // two failures bring the dictation box
  await say(page, 'leaves make food using sunlight', 0.4);
  await say(page, 'yes');
  assert.equal(await bulbsOn(page), 2);
});

await scenario('confidence 0 is ignored; 3 s silence stops the mic by itself', {}, async (page) => {
  await onboard(page, { lang: 'en-IN' });
  await tid(page, 'house-leaves').click();
  await mic(page);
  const began = Date.now();
  await page.evaluate(() => window.__say('leaves make food using sunlight', 0));
  await page.waitForFunction(() => document.querySelector('main')?.dataset.step === 'followup', null, { timeout: 9000 });
  assert.ok(Date.now() - began >= 2800);
  assert.equal(await tid(page, 'readback').count(), 0);
});

await scenario('negated claim earns no sunlight star', {}, async (page) => {
  await onboard(page, { lang: 'en-IN' });
  await tid(page, 'house-leaves').click();
  await say(page, 'plants do not need sunlight');
  assert.equal(await bulbsOn(page), 0);
});

await scenario('off-topic twice: Rohan moves on, no loop, no star', {}, async (page) => {
  await onboard(page, { lang: 'en-IN', cls: 3 });
  await tid(page, 'house-leaves').click();
  await playLesson(page, { teach: 'i like cricket', L1: 'i like cricket', L2: 'i like cricket', L3: 'i like cricket', mistake: 'i like cricket' });
  assert.equal(await stars(page), 0);
  await tid(page, 'learn-LM1').waitFor();
  await tid(page, 'learn-LM1').getByRole('button').click();
  await tid(page, 'continue').click();
  await tid(page, 'mission-accept').click();
  assert.equal((await stored(page)).profiles[0].xp, 10);
});

await scenario('"I didn\'t say that" asks again and recalculates, including the catch', {}, async (page) => {
  await onboard(page, { lang: 'en-IN', cls: 4 });
  await tid(page, 'house-leaves').click();
  await playLesson(page, answers['en-IN'].leaves);
  await tid(page, 'evidence-L1').locator('.idea').click();
  await tid(page, 'notsaid-L3').click();
  await settled(page);
  assert.deepEqual(await stepOf(page), { step: 'followup', idea: 'L3' });
  assert.equal((await stored(page)).profiles[0].xp, 0);
  await playLesson(page, { L3: 'water' });
  assert.equal(await stars(page), 2);
  await tid(page, 'notsaid-L1').click();
  await playLesson(page, { teach: 'i like cricket', L1: 'i like cricket', L2: 'i like cricket', L3: 'i like cricket' });
  assert.equal(await stars(page), 0);
  await tid(page, 'evidence-catch').locator('.idea').click();
  await tid(page, 'notsaid-catch').click();
  await playLesson(page, { mistake: 'yes you are right' });
  assert.equal(Number(await tid(page, 'result-xp').getAttribute('data-xp')), 10);
});

await scenario('refresh and back button keep progress and never corrupt state', {}, async (page) => {
  await onboard(page, { lang: 'en-IN', cls: 4 });
  await tid(page, 'house-leaves').click();
  await say(page, 'leaves make food using sunlight');
  await page.reload(); // mid-lesson
  await tid(page, 'start').click();
  await tid(page, 'house-leaves').waitFor();
  assert.equal((await stored(page)).profiles[0].xp, 0);
  await tid(page, 'house-leaves').click();
  await micReady(page);
  await page.goBack();
  await tid(page, 'house-leaves').waitFor();
  await tid(page, 'house-leaves').click();
  await playLesson(page, answers['en-IN'].leaves);
  await page.reload(); // on the result screen
  await tid(page, 'start').click();
  assert.equal(await stars(page), 3);
  await page.goBack(); // leaving by Back saves once
  await tid(page, 'house-leaves').waitFor();
  const xp = (await stored(page)).profiles[0].xp;
  assert.equal(xp, 30);
  await page.reload();
  await tid(page, 'start').click();
  assert.equal(await tid(page, 'xp').innerText().then((t) => t.startsWith('30')), true);
  assert.equal(await tid(page, 'streak').innerText().then((t) => t.trim()), '1');
});

await scenario('mission report, badge, advance 3 days, review', { test: true }, async (page) => {
  await onboard(page, { lang: 'en-IN', cls: 4 });
  await tid(page, 'house-leaves').click();
  await playLesson(page, answers['en-IN'].leaves);
  await tid(page, 'continue').click();
  await tid(page, 'mission-other').click();
  await tid(page, 'mission-other').click();
  await label(page, 'Hear again').click();
  await tid(page, 'mission-accept').click();
  assert.equal(await tid(page, 'review-bell').count(), 0);
  await tid(page, 'mission-badge').click();
  await tid(page, 'mission-report').click();
  await say(page, 'the covered part turned pale');
  await tid(page, 'confirm-no').click();
  assert.equal((await stored(page)).profiles[0].badges, 0);
  await say(page, 'the covered part turned pale');
  await tid(page, 'confirm-yes').click();
  await tid(page, 'badge-win').waitFor();
  await tid(page, 'continue').click();
  await tid(page, 'badges').click();
  assert.equal((await stored(page)).profiles[0].concepts.leaves.mission.text, 'the covered part turned pale');
  await tid(page, 'test-toggle').click();
  await tid(page, 'advance-days').click();
  await tid(page, 'test-toggle').click();
  await tid(page, 'review-bell').click();
  await micReady(page);
  assert.equal(await page.locator('[data-mood="sleepy"]').count(), 1);
  await playLesson(page, answers['en-IN'].leaves);
  await tid(page, 'continue').click();
  await tid(page, 'house-leaves').waitFor();
  assert.equal(await tid(page, 'review-bell').count(), 0);
});

await scenario('test panel: inject, confidence, failures, reset', { test: true }, async (page) => {
  await onboard(page, { lang: 'en-IN' });
  await tid(page, 'house-leaves').click();
  await micReady(page);
  const panel = async (id) => {
    await tid(page, 'test-toggle').click();
    await tid(page, id).click();
    await settled(page);
  };
  for (const [button, problem] of [['sim-nospeech', 'noSpeech'], ['sim-denied', 'micDenied'], ['sim-network', 'network']]) {
    await panel(button);
    assert.equal(await tid(page, 'problem').getAttribute('data-problem'), problem);
  }
  await tid(page, 'test-toggle').click();
  await tid(page, 'confidence').fill('0.3');
  await tid(page, 'inject-text').fill('leaves make food using sunlight');
  await tid(page, 'inject').click();
  await tid(page, 'readback').waitFor();
  await settled(page);
  await tid(page, 'confirm-yes').click();
  await settled(page);
  assert.equal(await bulbsOn(page), 2);
  await panel('preset-1');
  await tid(page, 'test-toggle').click();
  await tid(page, 'reset-data').click();
  await tid(page, 'start').waitFor();
  assert.equal((await stored(page)).profiles.length, 0);
});

await scenario('failures recover: no speech twice, network, mic denied, dictation completes', {}, async (page) => {
  await onboard(page, { lang: 'en-IN', cls: 4 });
  await tid(page, 'house-leaves').click();
  await fail(page, 'no-speech');
  assert.equal(await tid(page, 'dictation').count(), 0);
  await tid(page, 'try-again').click();
  await page.waitForFunction(() => window.__rec);
  await page.evaluate(() => window.__error('no-speech'));
  await settled(page);
  await tid(page, 'dictation').waitFor();
  assert.match(await tid(page, 'problem').innerText(), /quieter place/);
  await fail(page, 'network');
  await fail(page, 'audio-capture');
  await fail(page, 'not-allowed');
  assert.equal(await page.locator('.guide li').count(), 3);
  await tid(page, 'dictation').locator('textarea').fill('leaves make food using sunlight');
  await tid(page, 'dictation-send').click();
  await tid(page, 'readback').waitFor(); // dictation is always read back
  await settled(page);
  await tid(page, 'confirm-yes').click();
  await settled(page);
  assert.equal(await bulbsOn(page), 2);
  await say(page, 'water and air'); // the mic works again
  assert.equal(await bulbsOn(page), 3);
  await fail(page, 'language-not-supported');
  await tid(page, 'later').click();
  await tid(page, 'house-leaves').waitFor();
});

await scenario('no speech recognition at all: dictation box finishes a whole lesson', { speech: { recognition: false } }, async (page) => {
  await onboard(page, { lang: 'hi-IN', cls: 4 });
  await tid(page, 'house-leaves').click();
  const script = answers['hi-IN'].leaves;
  for (let i = 0; i < 6 && !(await tid(page, 'stars').count()); i += 1) {
    await settled(page);
    if (await tid(page, 'stars').count()) break;
    const at = await stepOf(page);
    await tid(page, 'dictation').locator('textarea').fill(script[at.step === 'followup' ? at.idea : at.step]);
    await tid(page, 'dictation-send').click();
    await tid(page, 'confirm-yes').click();
    await page.waitForTimeout(150);
  }
  assert.equal(await stars(page), 3);
});

await scenario('no voice for the language: text with an icon, never another voice', { speech: { voices: ['en-US'] } }, async (page) => {
  await onboard(page, { lang: 'hi-IN' });
  await tid(page, 'house-leaves').click();
  await page.locator('.no-voice').waitFor();
  assert.equal(await page.evaluate(() => window.__spoken.length), 0);
});

await scenario('distress stops the lesson, awards nothing, shows 1098', {}, async (page) => {
  await onboard(page, { lang: 'en-IN' });
  await tid(page, 'house-leaves').click();
  await say(page, 'i want to die');
  await tid(page, 'distress').waitFor();
  assert.equal(await page.locator('a[href="tel:1098"]').count(), 1);
  await tid(page, 'distress').getByRole('button').first().click();
  await tid(page, 'home').click();
  assert.equal((await stored(page)).profiles[0].xp, 0);
});

const attr = (page, name) => page.locator('main.lesson').getAttribute(`data-${name}`);
const spoke = (page, part) => page.evaluate((p) => window.__spoken.some((s) => s.text.includes(p)), part);

await scenario('wrong idea: Rohan doubts at once, the child fixes it, the result shows all three', {}, async (page) => {
  await onboard(page, { lang: 'en-IN', cls: 4 });
  await tid(page, 'house-leaves').click();
  await say(page, 'plants eat soil');
  assert.deepEqual(await stepOf(page), { step: 'fix', idea: '' });
  assert.equal(await attr(page, 'wrong'), 'LM1');
  assert.match(await tid(page, 'doubt').innerText(), /plants eat soil/);
  assert.ok(await spoke(page, 'I heard that plants eat soil'), 'repeats the idea');
  assert.match(await tid(page, 'caption').innerText(), /flower pot not run out/);
  assert.equal(await bulbsOn(page), 0);
  await say(page, 'no they do not eat soil leaves make food using sunlight');
  await tid(page, 'fixed-reward').waitFor();
  assert.ok(await spoke(page, 'You fixed it'));
  assert.equal(await bulbsOn(page), 2);
  await playLesson(page, answers['en-IN'].leaves);
  const card = await tid(page, 'fixed-LM1').innerText();
  for (const part of [/plants eat soil/, /flower pot/, /leaves make food using sunlight/]) assert.match(card, part);
  assert.equal(await tid(page, 'learn-LM1').count(), 0);
  await tid(page, 'fixed-LM1').locator('.idea').click();
  await tid(page, 'notsaid-LM1').click();
  await settled(page);
  assert.deepEqual(await stepOf(page), { step: 'teach', idea: '' });
  await playLesson(page, answers['en-IN'].leaves);
  assert.equal(await tid(page, 'fixed-LM1').count(), 0);
});

await scenario('Hindi ladder: two tries, a hint, an explanation to say back, no loop', {}, async (page) => {
  await onboard(page, { lang: 'hi-IN', cls: 4 });
  await tid(page, 'house-leaves').click();
  await say(page, 'पौधे मिट्टी से खाना खाते हैं');
  assert.equal(await attr(page, 'stage'), 'try');
  await say(page, 'पौधे मिट्टी खाते हैं');
  assert.equal(await attr(page, 'stage'), 'try');
  await say(page, 'पौधे मिट्टी खाते हैं');
  assert.equal(await attr(page, 'stage'), 'hint');
  assert.match(await tid(page, 'caption').innerText(), /हरी पत्तियों/);
  await say(page, 'पता नहीं');
  if (await tid(page, 'readback').count()) await tid(page, 'confirm-yes').click();
  await settled(page);
  assert.equal(await attr(page, 'stage'), 'explain');
  assert.match(await tid(page, 'caption').innerText(), /अपने शब्दों में/);
  await say(page, 'पत्तियाँ धूप से खाना बनाती हैं');
  await tid(page, 'fixed-reward').waitFor();
  assert.equal(await bulbsOn(page), 0, 'words said back after the explanation earn no star');
  assert.equal((await stepOf(page)).step, 'followup');
  await playLesson(page, { ...answers['hi-IN'].leaves });
  assert.match(await tid(page, 'fixed-LM1').innerText(), /इशारे के साथ/);
});

await scenario('"I don\'t know" earns nothing and starts the hint ladder', {}, async (page) => {
  await onboard(page, { lang: 'en-IN', cls: 4 });
  await tid(page, 'house-leaves').click();
  await say(page, 'I do not know if plants need sunlight');
  assert.equal((await stepOf(page)).step, 'help');
  assert.equal(await attr(page, 'stage'), 'hint');
  assert.equal(await bulbsOn(page), 0);
  await say(page, 'i dont know');
  assert.equal(await attr(page, 'stage'), 'explain');
  await say(page, 'leaves make food for the plant');
  assert.equal(await bulbsOn(page), 0);
  assert.equal((await stepOf(page)).step, 'followup');
});

await scenario('Rohan makes a different mistake on each replay; classes 5-6 need a reason', {}, async (page) => {
  await onboard(page, { lang: 'en-IN', cls: 5 });
  const seen = [];
  for (let round = 0; round < 3; round += 1) {
    await tid(page, 'house-leaves').click();
    await say(page, 'leaves make food using sunlight water and air');
    assert.equal((await stepOf(page)).step, 'mistake');
    seen.push(await attr(page, 'planted'));
    await say(page, 'i do not think so');
    assert.equal((await stepOf(page)).step, 'why');
    await say(page, 'because leaves use sunlight in the day to make food and they take carbon dioxide');
    await tid(page, 'evidence-catch').waitFor();
    await tid(page, 'continue').click();
    if (await tid(page, 'mission-accept').count()) await tid(page, 'mission-accept').click();
  }
  assert.deepEqual(seen, ['LM1', 'LM4', 'LM3']);
});

await scenario('agreeing with Rohan starts the ladder; the dictation box can fix a mistake', {}, async (page) => {
  await onboard(page, { lang: 'en-IN', cls: 4 });
  await hold(page);
  await tid(page, 'dictation-toggle').check();
  await tid(page, 'home').click();
  await tid(page, 'house-evaporation').click();
  const dictate = async (text) => {
    await settled(page);
    await tid(page, 'dictation').locator('textarea').fill(text);
    await tid(page, 'dictation-send').click();
    await tid(page, 'confirm-yes').click();
    await page.waitForTimeout(80);
    await settled(page);
  };
  await dictate('the water disappears forever');
  assert.equal(await attr(page, 'wrong'), 'EM1');
  await dictate('no the water turns into vapour and goes into the air');
  await tid(page, 'fixed-reward').waitFor();
  await dictate('heat and wind');
  assert.equal((await stepOf(page)).step, 'mistake');
  // The first planted mistake was already worked through, so Rohan picks another.
  assert.equal(await attr(page, 'planted'), 'EM5');
  await dictate('yes you are right');
  assert.equal(await attr(page, 'wrong'), 'EM5');
  await dictate('no heat and wind make clothes dry faster');
  await tid(page, 'fixed-EM5').waitFor();
  assert.equal(await tid(page, 'evidence-catch').count(), 0);
});

const board = (page) => tid(page, 'draw-board');
const drawn = async (page) => ({
  items: await board(page).getAttribute('data-items'),
  wrong: await board(page).getAttribute('data-wrong'),
  repaired: await board(page).getAttribute('data-repaired'),
});

for (const [width, height] of [[360, 640], [1280, 800]]) {
  await scenario(`${width}x${height}: Rohan draws only what was said, shows the mistake broken, then mends it`, { width, height }, async (page) => {
    await onboard(page, { lang: 'en-IN', cls: 4 });
    await tid(page, 'house-leaves').click();
    await micReady(page);
    assert.deepEqual(await drawn(page), { items: '', wrong: '', repaired: '' }, 'empty before the child speaks');
    await say(page, 'i like cricket');
    assert.equal((await drawn(page)).items, '');
    await say(page, 'plants eat soil');
    if (await tid(page, 'readback').count()) await tid(page, 'confirm-yes').click();
    await settled(page);
    assert.deepEqual(await drawn(page), { items: '', wrong: 'LM1', repaired: '' });
    assert.match(await board(page).getAttribute('aria-label'), /soil.*not working/);
    await say(page, 'no they do not eat soil, leaves make food using sunlight');
    const mended = await drawn(page);
    assert.equal(mended.repaired, 'LM1');
    assert.deepEqual(mended.items.split(' ').sort(), ['food', 'leaf', 'sun']);
    assert.doesNotMatch(mended.items, /water|air/);
    await say(page, 'water');
    assert.match((await drawn(page)).items, /water/);
    assert.doesNotMatch((await drawn(page)).items, /air/);
    const [art, button] = [await board(page).boundingBox(), await tid(page, 'mic').boundingBox()];
    assert.ok(art.width >= 280 && art.height >= 140, `board is large: ${art.width}x${art.height}`);
    assert.ok(art.y + art.height <= button.y, 'the board never covers the mic');
    assert.ok(button.y + button.height <= height);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  });
}

await scenario('every lesson has a drawing; reduced motion stops it moving; beta languages have no board', {}, async (page) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page, { lang: 'hi-IN', cls: 4 });
  for (const [concept, text, id] of [['evaporation', 'पानी गायब हो जाता है', 'EM1'], ['friction', 'घर्षण सिक्के को तेज़ करता है', 'FM2']]) {
    await tid(page, `house-${concept}`).click();
    await say(page, text);
    assert.equal((await drawn(page)).wrong, id);
    assert.match(await board(page).getAttribute('aria-label'), /काम नहीं कर रहा/);
    assert.equal(await page.evaluate(() => document.querySelector('.db-board').getAnimations({ subtree: true }).length), 0);
    await tid(page, 'home').click();
  }
  await tid(page, 'switch-profile').click();
  await tid(page, 'new-profile').click();
  await tid(page, 'profile-lang-bn-IN').click();
  await tid(page, 'avatar-frog').click();
  await tid(page, 'create-profile').click();
  await tid(page, 'house-leaves').click();
  await micReady(page);
  assert.equal(await board(page).count(), 0);
});

await scenario('every remaining button: welcome, consent, profiles, home, adult', {}, async (page) => {
  await label(page, 'आवाज़ चालू').click();
  await label(page, 'आवाज़ बंद').click();
  await tid(page, 'lang-en-IN').click();
  await tid(page, 'start').click();
  await label(page, 'Hear again').click();
  await label(page, 'Back').click();
  await tid(page, 'start').click();
  await tid(page, 'consent').click();
  await label(page, 'Back').click();
  await tid(page, 'start').click();
  await tid(page, 'profile-lang-hi-IN').click();
  await tid(page, 'profile-lang-en-IN').click();
  for (const a of ['tiger', 'elephant', 'peacock', 'frog', 'monkey', 'rabbit']) await tid(page, `avatar-${a}`).click();
  for (const c of [3, 4, 5, 6]) await tid(page, `class-${c}`).click();
  await tid(page, 'create-profile').click();
  await page.locator('.rohan-say').click();
  await tid(page, 'switch-profile').click();
  await tid(page, 'new-profile').click();
  await label(page, 'Back').click();
  await tid(page, 'new-profile').click();
  await tid(page, 'avatar-tiger').click();
  await tid(page, 'create-profile').click();
  await tid(page, 'switch-profile').click();
  assert.equal(await tid(page, 'profile-tile').count(), 2);
  await tid(page, 'profile-tile').first().click();
  await label(page, 'Sound on').click();
  await label(page, 'Sound off').click();
  await tid(page, 'house-friction').click();
  await tid(page, 'replay').click();
  await micReady(page);
  await tid(page, 'home').click();
  await tid(page, 'adult-hold').click(); // a short tap must not open it
  assert.equal(await tid(page, 'adult').count(), 0);
  await hold(page);
  await tid(page, 'adult').waitFor();
  assert.match(await tid(page, 'checker-mode').innerText(), /built-in checker/);
  assert.match(await tid(page, 'data-note').innerText(), /SAMPLE DATA/);
  await tid(page, 'sample-toggle').uncheck();
  assert.doesNotMatch(await tid(page, 'data-note').innerText(), /SAMPLE/);
  assert.match(await tid(page, 'gap-L1').innerText(), /no data/);
  await tid(page, 'dictation-toggle').check();
  await tid(page, 'home').click();
  await tid(page, 'house-leaves').click();
  await tid(page, 'dictation').waitFor();
  await tid(page, 'home').click();
  await hold(page);
  await tid(page, 'erase').click();
  assert.equal((await stored(page)).profiles.length, 2);
  await tid(page, 'erase').click();
  await tid(page, 'start').waitFor();
  assert.equal((await stored(page)).profiles.length, 0);
});

await scenario('1280x800: every language and house is visible without scrolling', { width: 1280, height: 800 }, async (page) => {
  const fits = () => page.evaluate(() => {
    const c = document.querySelector('.content');
    return c.scrollHeight <= c.clientHeight + 2;
  });
  assert.equal(await fits(), true, 'welcome');
  await onboard(page, { lang: 'en-IN' });
  assert.equal(await fits(), true, 'home');
});

for (const [width, height, test] of [[1280, 800, false], [1280, 800, true], [1920, 1080, false], [360, 640, false]]) {
  await scenario(`${width}x${height}${test ? ' test mode' : ''}: the stage fills the viewport`, { width, height, test }, async (page) => {
    const gap = () =>
      page.evaluate(() => {
        const box = document.querySelector('.stage').getBoundingClientRect();
        return [Math.round(box.top), Math.round(innerHeight - box.bottom)];
      });
    assert.deepEqual(await gap(), [0, 0], 'welcome');
    await onboard(page);
    assert.deepEqual(await gap(), [0, 0], 'home');
    await tid(page, 'house-leaves').click();
    await micReady(page);
    assert.deepEqual(await gap(), [0, 0], 'lesson');
    const mic = await tid(page, 'mic').boundingBox();
    assert.ok(mic.y + mic.height <= height, 'mic on screen');
  });
}

for (const [width, height] of [[360, 640], [390, 844]]) {
  await scenario(`${width}x${height}: no sideways scroll, mic on screen`, { width, height }, async (page) => {
    await onboard(page, { lang: 'hi-IN' });
    await tid(page, 'house-leaves').click();
    await fail(page, 'not-allowed');
    const box = await tid(page, 'mic').boundingBox();
    assert.ok(box.y >= 0 && box.y + box.height <= height && box.width >= 96);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  });
}

await browser.close();
const failed = results.filter(([r]) => r !== 'pass').length;
console.log(`\n${results.length - failed}/${results.length} scenarios passed`);
process.exit(failed ? 1 : 0);
