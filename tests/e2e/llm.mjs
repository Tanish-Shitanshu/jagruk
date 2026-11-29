// AI mode in the browser, against a SIMULATED model endpoint (no real provider).
// Needs a built client: npm run build && node tests/e2e/llm.mjs
import assert from 'node:assert/strict';
import http from 'node:http';
import { chromium } from 'playwright';
import { createApp } from '../../server/app.js';
import { open, tid, say, settled, onboard, hold, playLesson } from './helpers.mjs';
import answers from './answers.js';

let broken = false;
let calls = 0;
const model = http.createServer((req, res) => {
  let body = '';
  req.on('data', (d) => (body += d));
  req.on('end', () => {
    calls += 1;
    if (broken) return res.writeHead(500).end('down');
    const text = JSON.parse(body).messages[1].content.split('<child_words>\n')[1].split('\n</child_words>')[0];
    // A careless model that always claims sunlight: the guards must still hold.
    const content = JSON.stringify({
      ideas: [
        { id: 'L1', status: 'missing', quote: '' },
        { id: 'L2', status: 'present', quote: text },
        { id: 'L3', status: 'missing', quote: '' },
      ],
      mistake_caught: 'unclear', reason_given: false, off_topic: false, unsafe: false,
    });
    res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ choices: [{ message: { content } }] }));
  });
});
await new Promise((r) => model.listen(0, r));
const app = createApp({
  env: { LLM_API_KEY: 'not-a-real-key', LLM_BASE_URL: `http://127.0.0.1:${model.address().port}/v1`, LLM_MODEL: 'simulated' },
}).listen(0);
const base = `http://127.0.0.1:${app.address().port}`;
const browser = await chromium.launch();

try {
  const { page, errors } = await open(browser, base);
  await tid(page, 'lang-en-IN').click();
  await tid(page, 'start').click();
  await page.getByText('The text is sent to an AI service to check it.').waitFor();
  await page.goto(base);
  await onboard(page, { lang: 'en-IN', cls: 4 });
  await hold(page);
  assert.match(await tid(page, 'checker-mode').innerText(), /AI checker is on/);
  await tid(page, 'home').click();

  await tid(page, 'house-leaves').click();
  await say(page, 'plants do not need sunlight');
  assert.equal(await page.locator('.bulb-on').count(), 0, 'the local negation check vetoes the model');
  await say(page, 'the sun helps them');
  await settled(page);
  assert.equal(await page.locator('.bulb-on').count(), 1, 'a quoted star from the model is accepted');
  assert.ok(calls >= 2);
  assert.equal(await page.locator('.offline-tag').count(), 0);

  broken = true;
  await tid(page, 'home').click();
  await tid(page, 'house-leaves').click();
  await say(page, answers['en-IN'].leaves.teach);
  await page.locator('.offline-tag').waitFor();
  assert.equal(await page.locator('.bulb-on').count(), 2, 'built-in checker takes over');
  await playLesson(page, answers['en-IN'].leaves);
  await page.locator('.offline-tag').waitFor();
  assert.deepEqual(errors, []);
  console.log('AI mode (simulated endpoint): consent line, adult label, veto, accept and offline fallback all pass.');
} finally {
  await browser.close();
  app.close();
  model.close();
}
