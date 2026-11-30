// Screenshots of every screen at phone and desktop sizes: docs/screenshots/.
// Usage: node tests/e2e/tour.mjs [baseUrl]
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { open, tid, say, settled, playLesson, hold, onboard, micReady } from './helpers.mjs';
import answers from './answers.js';

const base = process.argv[2] || 'http://localhost:3000';
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../docs/screenshots');
const browser = await chromium.launch();
const problems = [];

for (const [width, height] of [[360, 640], [1280, 800]]) {
  const size = `${width}x${height}`;
  fs.mkdirSync(path.join(out, size), { recursive: true });
  const { page, context, errors } = await open(browser, base, { width, height });
  const shot = async (name, wait = 1500) => {
    await page.waitForTimeout(wait);
    await page.screenshot({ path: path.join(out, size, `${name}.jpg`), type: 'jpeg', quality: 80 });
    const wide = await page.evaluate(() => {
      const c = document.querySelector('.content');
      return { x: document.documentElement.scrollWidth > innerWidth || (c && c.scrollWidth > c.clientWidth + 1) };
    });
    if (wide.x) problems.push(`${size} ${name}: horizontal overflow`);
    if (await tid(page, 'mic').count()) {
      const mic = await tid(page, 'mic').boundingBox();
      if (!mic || mic.y + mic.height > height) problems.push(`${size} ${name}: mic hidden`);
    }
  };

  await shot('01-welcome');
  await tid(page, 'start').click();
  await shot('02-consent');
  await tid(page, 'consent').click();
  await shot('03-profile');
  await tid(page, 'class-5').click();
  await tid(page, 'create-profile').click();
  await tid(page, 'house-leaves').waitFor();
  await shot('04-home-dark');
  await tid(page, 'house-leaves').click();
  await micReady(page);
  await shot('05-teach');
  await tid(page, 'mic').click();
  await page.waitForFunction(() => window.__rec);
  await page.evaluate(() => window.__say('पत्ते धूप से खाना बनाते हैं और उन्हें पानी'));
  await shot('06-listening-bulbs', 700);
  await tid(page, 'mic').click();
  await settled(page);
  await shot('07-followup');
  await say(page, 'पानी और हवा', 0.4);
  await shot('08-readback');
  await tid(page, 'confirm-yes').click();
  await settled(page);
  await shot('09-mistake');
  await say(page, answers['hi-IN'].leaves.mistake);
  await shot('10-why');
  await say(page, answers['hi-IN'].leaves.why);
  await tid(page, 'stars').waitFor();
  await shot('11-result', 2600);
  await tid(page, 'evidence-L2').scrollIntoViewIfNeeded();
  await shot('12-result-evidence', 600);
  await tid(page, 'continue').click();
  await shot('13-mission');
  await tid(page, 'mission-accept').click();
  await shot('14-home-lit');
  await tid(page, 'mission-badge').click();
  await tid(page, 'mission-report').click();
  await say(page, 'ढका हुआ हिस्सा पीला हो गया');
  await shot('15-mission-readback', 500);
  await tid(page, 'confirm-yes').click();
  await tid(page, 'badge-win').waitFor();
  await shot('16-mission-saved');
  await tid(page, 'continue').click();
  for (const concept of ['evaporation', 'friction']) {
    await tid(page, `house-${concept}`).click();
    await playLesson(page, answers['hi-IN'][concept]);
    await tid(page, 'continue').click();
    await tid(page, 'mission-accept').click();
  }
  await shot('17-home-dawn', 3500);
  await tid(page, 'house-friction').click();
  await micReady(page);
  for (const code of ['no-speech', 'not-allowed']) {
    await tid(page, 'mic').click();
    await page.waitForFunction(() => window.__rec);
    await page.evaluate((c) => window.__error(c), code);
    await settled(page);
    await shot(code === 'no-speech' ? '18-no-speech' : '19-mic-denied', 700);
  }
  await tid(page, 'home').click();
  await tid(page, 'house-leaves').click();
  await say(page, 'मुझे मरना है');
  await shot('20-distress', 700);
  await tid(page, 'home').click();
  await tid(page, 'switch-profile').click();
  await shot('21-who-plays', 700);
  await tid(page, 'profile-tile').first().click();
  await hold(page);
  await shot('22-gap-map', 700);

  await page.goto(`${base}/?test=1`);
  await tid(page, 'start').click();
  await tid(page, 'test-toggle').click();
  await tid(page, 'advance-days').click();
  await tid(page, 'test-toggle').click();
  await shot('23-review-due');
  await tid(page, 'review-bell').click();
  await micReady(page);
  await shot('24-review-sleepy', 900);
  await tid(page, 'test-toggle').click();
  await shot('25-test-panel', 500);
  await tid(page, 'test-toggle').click();
  await tid(page, 'home').click();
  await tid(page, 'switch-profile').click();
  await tid(page, 'new-profile').click();
  await tid(page, 'profile-lang-en-IN').click();
  await tid(page, 'create-profile').click();
  await shot('26-home-english');
  await tid(page, 'house-leaves').click();
  await say(page, 'plants do not need sunlight');
  await shot('27-negated-no-star', 900);

  if (errors.length) problems.push(`${size} console: ${errors.join(' | ')}`);
  await context.close();

  // Wrong idea and fix, with the app's default hands-free: one tap, then the mic opens by itself.
  const fix = await open(browser, base, { width, height, speech: { handsFree: true } });
  const capture = async (name) => {
    await fix.page.waitForTimeout(2600); // the board's repair animation has finished
    await fix.page.screenshot({ path: path.join(out, size, `${name}.jpg`), type: 'jpeg', quality: 80 });
    const mic = await tid(fix.page, 'mic').boundingBox();
    if (!mic || mic.y + mic.height > height) problems.push(`${size} ${name}: mic hidden`);
  };
  // Wait for a fresh listening window on the given lesson step, then speak into it.
  const turn = (step) =>
    fix.page.waitForFunction(
      (s) => window.__rec && !window.__rec.__used && document.querySelector('main.lesson')?.dataset.step === s,
      step,
    );
  const speak = (text) =>
    fix.page.evaluate((t) => {
      window.__rec.__used = true;
      window.__say(t);
    }, text);
  await onboard(fix.page, { lang: 'en-IN', cls: 5 });
  await tid(fix.page, 'house-leaves').click();
  await micReady(fix.page);
  await tid(fix.page, 'mic').click();
  await turn('teach');
  await speak('plants eat soil');
  await turn('fix');
  await capture('28-wrong-idea');
  await speak('no, plants do not eat soil, leaves make food using sunlight');
  await turn('followup');
  await tid(fix.page, 'fixed-reward').waitFor();
  await capture('29-i-fixed-it');
  if (fix.errors.length) problems.push(`${size} console: ${fix.errors.join(' | ')}`);
  await fix.context.close();
  console.log(`tour ${size} done`);
}
await browser.close();
console.log(problems.length ? `PROBLEMS:\n${problems.join('\n')}` : 'No overflow, hidden mic or console errors.');
process.exit(problems.length ? 1 : 0);
