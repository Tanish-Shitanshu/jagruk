// Screenshots of each beta language, plus a check that its own font has loaded.
// Usage: node tests/e2e/beta-tour.mjs [baseUrl]
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { open, tid, say, settled, onboard, stepOf, micReady } from './helpers.mjs';
import answers from './answers.js';
import { PACKS } from '../../shared/lang/index.js';

const base = process.argv[2] || 'http://localhost:3000';
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../docs/screenshots');
const browser = await chromium.launch();
const problems = [];

for (const pack of PACKS.filter((p) => p.status === 'beta')) {
  for (const [width, height] of [[360, 640], [1280, 800]]) {
    const size = `${width}x${height}`;
    fs.mkdirSync(path.join(out, size), { recursive: true });
    const { page, context, errors } = await open(browser, base, { width, height });
    const shot = async (name) => {
      await page.waitForTimeout(1300);
      await page.screenshot({ path: path.join(out, size, `${pack.code}-${name}.jpg`), type: 'jpeg', quality: 80 });
      const clipped = await page.evaluate(() => {
        const wide = [...document.querySelectorAll('.stage *')].filter(
          (el) => el.matches('button:not(.avatar-btn), .bubble, .card, h1, h2, p') && el.clientWidth && el.scrollWidth > el.clientWidth + 2,
        );
        return wide.map((el) => el.textContent.slice(0, 40));
      });
      if (clipped.length) problems.push(`${pack.code} ${size} ${name}: clipped ${clipped.join(' / ')}`);
    };
    await tid(page, `lang-${pack.code}`).click();
    await shot('1-welcome');
    await page.reload();
    await onboard(page, { lang: pack.code, cls: 5 });
    await shot('2-home');
    await tid(page, 'house-leaves').click();
    await micReady(page);
    await shot('3-teach');
    const script = answers[pack.code].leaves;
    await say(page, script.teach);
    await shot('4-readback');
    for (let i = 0; i < 14 && !(await tid(page, 'stars').count()); i += 1) {
      await settled(page);
      if (await tid(page, 'stars').count()) break;
      if (await tid(page, 'readback').count()) await tid(page, 'confirm-yes').click();
      else {
        const at = await stepOf(page);
        await say(page, script[at.step === 'followup' ? at.idea : at.step]);
      }
      await page.waitForTimeout(80);
    }
    await shot('5-result');
    await tid(page, 'continue').click();
    await shot('6-mission');
    const loaded = await page.evaluate(async (family) => {
      await document.fonts.ready;
      return [...document.fonts].some((f) => f.family.replace(/['"]/g, '') === family && f.status === 'loaded');
    }, pack.fontFamily.replace(/'/g, ''));
    if (!loaded) problems.push(`${pack.code} ${size}: font ${pack.fontFamily} did not load`);
    if (errors.length) problems.push(`${pack.code} ${size} console: ${errors.join(' | ')}`);
    await context.close();
    console.log(`beta tour ${pack.code} ${size} done`);
  }
}
await browser.close();
console.log(problems.length ? `PROBLEMS:\n${problems.join('\n')}` : 'No clipping, missing fonts or console errors.');
process.exit(problems.length ? 1 : 0);
