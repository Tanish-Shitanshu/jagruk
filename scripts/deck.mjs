// `npm run deck`: builds docs/pitch-deck.pdf from HTML. All text stays selectable.
// Checker numbers and the language list are read from the project, never typed in.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { scoreItem, summarise } from './score.js';
import { PACKS, conceptsOf } from '../shared/lang/index.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => fs.readFileSync(path.join(root, file));
const json = (file) => JSON.parse(read(file));
const pct = (x) => `${(100 * x).toFixed(1)}%`;
// Only the deck's text is read, so every source address is written out.
const link = (url, label) => `${label ? `${label}: ` : ''}<a href="${url}">${url}</a>`;

const golden = summarise(json('tests/golden.json').map(scoreItem));
const held = json('tests/heldout-first-score.json').all;
const heldNow = summarise(json('tests/heldout.json').map(scoreItem));
const heldSame = heldNow.correct === held.correct && heldNow.falseStars === held.falseStars;
const betaScore = PACKS.filter((p) => p.status === 'beta').length
  ? summarise(PACKS.filter((p) => p.status === 'beta').flatMap((p) => json(`tests/beta/${p.code}.json`)).map(scoreItem))
  : null;
const full = PACKS.filter((p) => p.status === 'full');
const beta = PACKS.filter((p) => p.status === 'beta');
const names = (list) => list.map((p) => p.englishName).join(', ');
const betaLine = beta.length
  ? `Beta: ${names(beta)} (lesson A, Leaves, only). Beta: machine-written, not yet checked by a native speaker.`
  : 'More Indian languages are planned; none is in this build yet.';

const font = (weight) =>
  ['latin', 'devanagari']
    .map((subset) => {
      const data = read(`node_modules/@fontsource/baloo-2/files/baloo-2-${subset}-${weight}-normal.woff2`).toString('base64');
      const range = subset === 'devanagari' ? 'unicode-range:U+0900-097F,U+200C-200D,U+25CC;' : '';
      return `@font-face{font-family:B;font-weight:${weight};src:url(data:font/woff2;base64,${data}) format('woff2');${range}}`;
    })
    .join('');

const shot = (name, caption) =>
  `<figure><img src="data:image/jpeg;base64,${read(`docs/screenshots/360x640/${name}.jpg`).toString('base64')}" alt=""><figcaption>${caption}</figcaption></figure>`;
const table = (head, rows) =>
  `<table><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const ul = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;

const pages = [
  `<div class="cover"><p class="kicker">India Runs on Voice · Theme: Inclusive education</p>
   <h1>Jagruk <span>जागरूक</span></h1>
   <p class="big">A three-minute voice game where a child learns by teaching.</p>
   <p>Rohan, a curious visitor from another planet, knows nothing about Earth. The child is his teacher, and the night village wakes up as they explain.</p>
   <p><b>Team Feuerjungs</b> · Round 2 prototype · ${link('https://github.com/Tanish-Shitanshu/jagruk', 'github.com/Tanish-Shitanshu/jagruk')}</p></div>`,

  `<h2>The problem: children recite, but cannot explain</h2>
   <p class="big">In rural India only <b>48.8%</b> of Class 5 children can read a Class 2-level text (ASER 2024).</p>
   ${ul([
     'A child may recite "plants make their own food" and still believe plants get all their food from soil.',
     'Copying and rereading rarely reveal that gap. At home there may be nobody free or confident enough to ask "Why?"',
     'For a weak reader, a typed or text-heavy app adds a second barrier before any science starts.',
     'The moment repeats with every new lesson: homework and revision, potentially every school day.',
   ])}
   <p class="src">Source: ${link('https://asercentre.org/wp-content/uploads/2022/12/ASER-2024-All-India-ppt-Jan-27-11am.pdf', 'ASER 2024, All India presentation')}</p>`,

  `<h2>The solution: teach Rohan</h2>
   <p class="flow">Teach → Follow-up → Catch Rohan's mistake → Stars → Home mission → "Rohan forgot" review</p>
   ${ul([
     'The child explains aloud. Three bulbs glow while they are still speaking.',
     'Rohan asks the stored question for a missing idea (at most two).',
     'Rohan states a wrong idea on purpose. The child rejects it and, in Classes 5 and 6, says why.',
     'Each star shows the child\'s own words that earned it. Two stars wake that house.',
     'A spoken home mission involves an elder or a safe observation; three days later Rohan "forgets" and asks again.',
     'Three lessons: how leaves make food, how wet clothes dry, why a sliding coin stops.',
   ])}
   <p><b>Languages:</b> full support for ${names(full)}, including mixed Hinglish. ${betaLine}</p>
   <p>Rohan speaks only prewritten lines. Nothing he says is improvised by AI.</p>`,

  `<h2>Why voice: remove the microphone and nothing is left</h2>
   ${ul([
     '<b>Explaining is the product.</b> The child teaches, corrects, justifies and reports an observation by speaking.',
     '<b>No spelling or typing barrier</b> for a child who reads slowly. Buttons carry pictures, choice buttons speak their names, and every screen speaks its instruction.',
     '<b>Mixed language is welcome.</b> "patte dhoop se khana banate hain" counts; grammar, accent and vocabulary are never marked.',
     '<b>Immediate follow-up.</b> A multiple-choice tap cannot ask "What else do they need?" about what the child just said.',
     '<b>Built for imperfect speech:</b> read-back when unsure, "I didn\'t say that" on every star, and a dictation box for Wispr Flow or any voice keyboard.',
   ])}
   <p>What is different: teach-back apps already exist (for example ${link('https://www.khaleejtimes.com/education/dubai-student-builds-ai-learning-platform-for-5000-children-in-indias-schools', 'VIDYA.AI\'s "Teach It Back"')}, and Feynman-style apps). We do not claim teach-back is new. Our combination is: a deliberate mistake to catch, a spoken home mission, day-three forgetting, evidence for every star, a teacher Gap Map, and use by weak readers with no typing.</p>`,

  `<h2>What works today</h2>
   <div class="shots">
   ${shot('06-listening-bulbs', 'Bulbs preview the ideas while the child speaks')}
   ${shot('09-mistake', 'Rohan makes a mistake on purpose')}
   ${shot('12-result-evidence', 'Every star quotes the child; "I didn\'t say that" overrules it')}
   ${shot('17-home-dawn', 'All three houses awake: dawn')}
   </div>
   <p>Runs with one command, <b>docker compose up</b>, with no key and no .env file. ${full.length} full languages with ${conceptsOf(full[0]).length} lessons${beta.length ? `, ${beta.length} beta languages with one lesson` : ''}, home mission and spoken report, day-three review, sibling profiles, XP and streak, teacher Gap Map (with clearly labelled sample data), test mode, and recovery screens for no speech, mic denied, network failure and unsupported speech.</p>
   <p class="src">Screens captured from the running app with speech mocked in an automated browser. Real-microphone testing is still to be done by the team.</p>`,

  `<h2>Trust: the child can check the machine</h2>
   ${ul([
     '<b>Evidence per star:</b> the idea and the child\'s quoted words. Nothing is a black box.',
     '<b>Overrule button:</b> "I didn\'t say that" discards that answer, asks again and recalculates. Rejected read-backs are never scored.',
     '<b>A false star is worse than a missed one:</b> the checker is built to give nothing for a negated claim ("plants do not need sunlight"). A hostile AI review found false stars outside our test sets (moonlight, "that is false"); those are fixed and tested. Others will exist.',
     '<b>Safety:</b> a small list of distress phrases stops the lesson, awards nothing and shows a trusted-adult message with the 1098 helpline. It is not a safeguarding system.',
     '<b>No loops:</b> after two unclear tries Rohan moves on kindly.',
   ])}
   ${table(['Measured checker results (no AI key)', 'Sentences', 'Fully correct', 'False stars', 'Missed stars'], [
     ['Golden set (used for tuning)', golden.sentences, pct(golden.accuracy), pct(golden.falseStarRate), pct(golden.missedRate)],
     [`Held-out set, first blind score, not tuned against${heldSame ? ' (same after later fixes)' : ''}`, held.sentences, pct(held.accuracy), pct(held.falseStarRate), pct(held.missedRate)],
     ...(heldSame ? [] : [['Held-out set, current checker', heldNow.sentences, pct(heldNow.accuracy), pct(heldNow.falseStarRate), pct(heldNow.missedRate)]]),
     ...(betaScore ? [['Beta languages (sentences used for tuning, so optimistic)', betaScore.sentences, pct(betaScore.accuracy), pct(betaScore.falseStarRate), pct(betaScore.missedRate)]] : []),
   ])}
   <p class="src">All sentences are text written by AI, not children's speech. It does not measure speech-recognition errors. Full report: docs/EVAL.md.</p>`,

  `<h2>Who it is for, and how large the need is</h2>
   ${ul([
     '<b>Child:</b> ages 8 to 12, Classes 3 to 6, often a weak reader in a rural or low-income home, sharing a low-cost phone.',
     '<b>Parent or elder:</b> can help with a home mission without reading the textbook.',
     '<b>Teacher:</b> sees which ideas many children are missing.',
     '<b>First group (proposed):</b> Hindi-speaking children in rural government and low-fee schools with a family or school phone.',
     '<b>Reachable first (proposed targets, not forecasts):</b> about 60 children in a pilot, then 5,000 in year one if it succeeds.',
   ])}
   <p class="big">Our estimate: roughly <b>8 crore</b> children in Classes 3 to 6.</p>
   <p>Working: UDISE+ 2024-25 reports 10.44 crore in Classes 1 to 5 and 6.37 crore in Classes 6 to 8. 10.44 × 3/5 + 6.37 × 1/3 = about 8.4 crore, assuming similar class sizes. This is the wider need, not our reach. Children without a phone or internet are not reached today.</p>
   <p class="src">Source: ${link('https://educationforallinindia.com/?p=22569', 'an analysis of the official UDISE+ reports')}</p>`,

  `<h2>Research basis, and its limit</h2>
   <p class="big">The "protégé effect": students put more effort into learning for a computer character they taught than for themselves.</p>
   <p>Chase, Chin, Oppezzo and Schwartz (2009), "Teachable Agents and the Protégé Effect: Increasing the Effort Towards Learning", Journal of Science Education and Technology 18(4).</p>
   ${ul([
     'The study used a computer-based teachable agent. It was <b>not voice-based</b>.',
     'It does <b>not prove that Jagruk works</b>. We have not run a pilot or a user study.',
     'No teacher has reviewed the lesson content yet.',
     'So the next step is measurement with real children, described in our proposed launch plan.',
   ])}
   <p class="src">Source: ${link('https://purl.stanford.edu/zm369yx3532', 'purl.stanford.edu/zm369yx3532')}</p>`,

  `<h2>Third-party dependencies, risks and mitigations</h2>
   ${table(['Dependency', 'Cost and availability risk', 'Mitigation'], [
     [`Browser speech recognition (${link('https://developer.mozilla.org/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API', 'Web Speech API')})`, 'No cost to us and no service guarantee. The browser may send audio to its vendor; needs internet in Chrome; accent and noise errors; language support varies.', 'Read-back, overrule, dictation box, language detected at run time, recovery screens.'],
     ['Browser speech voices', 'Vary by device; a language may have no voice.', 'Every line is shown as text; never read in a wrong-language voice.'],
     [`Optional AI checker (any OpenAI-compatible API). Example price: ${link('https://ai.google.dev/gemini-api/docs/pricing', 'Google Gemini gemini-3.5-flash-lite')}`, 'Listed (read 30 Nov 2026): US$0.30 per 1M input tokens, US$2.50 per 1M output. Assuming 5 checks per lesson, 800 input and 200 output tokens each: about US$0.0037 per lesson. Token counts are assumptions; this model is untested with Jagruk. Outage or price change.', 'Off by default. 8-second timeout, one retry, falls back to the built-in checker with an "Offline checker" label.'],
     ['Wispr Flow (optional)', 'Input tool on the user\'s device; plan limits and price are set by Wispr. Not an API integration.', 'Not required to run. Any voice keyboard works in the dictation box.'],
     ['Hosting', 'None needed to run locally. A public link needs HTTPS and a host, which costs money or has free-tier limits.', 'Single small container; no database.'],
     ['Open-source packages (React, Vite, Express, Baloo fonts)', 'Free licences; updates can break builds.', 'Pinned with a lockfile; fonts self-hosted, no CDN.'],
   ])}`,

  `<h2>Privacy and children</h2>
   ${ul([
     'A grown-up consent screen explains, aloud, that the browser\'s speech service turns voice into text.',
     'Jagruk saves no audio. Progress and mission notes stay in the browser on that device; an adult can erase them.',
     'With no AI key, Jagruk\'s server receives no child text: checking happens in the browser. The browser\'s own speech and voice services may be online services run by its vendor.',
     'With an AI key, the checked text is sent to that AI service, and the consent screen says so.',
     'No accounts, names, adverts or trackers. A child is an animal picture and a class.',
     `India's DPDP Rules require verifiable parental consent before processing a child's personal data (phased in after November 2025). ${link('https://www.biometricupdate.com/202511/india-notifies-its-sweeping-digital-personal-data-protection-rules', 'Reported here')}.`,
     '<b>Our consent tap is a prototype. It is not yet verifiable parental consent</b>, and must be replaced, with legal advice, before real deployment.',
   ])}`,

  `<h2>Launch plan (proposed)</h2>
   ${ul([
     '<b>Step 1.</b> Try it with a few families and fix what goes wrong.',
     '<b>Step 2.</b> Four-week pilot with about 60 children, with parental consent, randomly split within each class. Spoken tests before, after and one week later, scored by a teacher who does not know the group.',
     '<b>Success:</b> 15 percentage points more gain than the comparison group; 60% apply an idea; 50% practise on 3 or more days in week four; 85% agreement between checker and teacher. Pause scoring for any group below 80%.',
     '<b>Step 3.</b> If it succeeds: 5,000 children in year one through government and low-fee schools, NGO learning centres and teacher networks, on school or family phones.',
     '<b>Money:</b> free for children. Proposed funding for the teacher view from school, NGO or CSR partners.',
   ])}
   <p><b>No partner has been contacted. No pilot has happened.</b></p>`,

  `<h2>Roadmap (planned, not built)</h2>
   ${ul([
     'Teacher review of every idea, synonym and correction.',
     'More chapters across Classes 3 to 6.',
     beta.length ? 'Native-speaker review of the beta language packs, then more Indian languages.' : 'More Indian languages, each as one language pack.',
     'Offline or on-device speech recognition where browsers support it, for homes with weak internet.',
     'A real class view for teachers, with verifiable parental consent.',
   ])}
   <p class="big">Jagruk means awake. Every explanation wakes one more house.</p>`,
];

const html = `<!doctype html><meta charset="utf-8"><style>
${font(500)}${font(800)}
@page{size:1280px 720px;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font-family:B,sans-serif;font-weight:500;color:#1B263B;font-size:21px;line-height:1.36}
section{width:1280px;height:720px;overflow:hidden;padding:44px 64px;position:relative;background:#fffaf0;page-break-after:always;display:flex;flex-direction:column;gap:14px;border-top:14px solid #4CC9F0}
section::after{content:attr(data-n);position:absolute;right:28px;bottom:16px;font-size:16px;color:#5a6784}
h1{font-size:104px;line-height:1.15;font-weight:800;color:#FFD166}h1 span{color:#06D6A0}
h2{font-size:38px;line-height:1.2;font-weight:800;border-bottom:5px solid #FFD166;padding-bottom:6px}
b{font-weight:800}a{color:#0b5fa5}ul{padding-left:26px;display:flex;flex-direction:column;gap:8px}
.big{font-size:29px;line-height:1.35}.src{font-size:16px;color:#4b5873}
.flow{background:#1B263B;color:#FFD166;font-weight:800;border-radius:16px;padding:12px 20px;font-size:25px}
a{overflow-wrap:anywhere}table{border-collapse:collapse;width:100%;font-size:16.5px;line-height:1.3}td,th{border:1px solid #c5cde0;padding:5px 9px;text-align:left;vertical-align:top}th{background:#e6f6fd;font-weight:800}
.shots{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}.shots img{height:330px;display:block;margin:0 auto;border-radius:16px;border:4px solid #1B263B}
figcaption{font-size:16px;text-align:center;margin-top:6px;line-height:1.25}
.cover{margin:auto 0;display:flex;flex-direction:column;gap:18px}
section.first{background:#1B263B;color:#fff}section.first a{color:#4CC9F0}.kicker{color:#4CC9F0;font-weight:800}
</style>${pages.map((p, i) => `<section class="${i ? '' : 'first'}" data-n="${i + 1} / ${pages.length}">${p}</section>`).join('')}`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const overflow = await page.evaluate(() =>
  [...document.querySelectorAll('section')].map((s, i) => (s.scrollHeight > s.clientHeight + 1 ? i + 1 : 0)).filter(Boolean),
);
const out = path.join(root, 'docs/pitch-deck.pdf');
await page.pdf({ path: out, width: '1280px', height: '720px', printBackground: true });
await browser.close();
console.log(`${pages.length} pages, ${(fs.statSync(out).size / 1e6).toFixed(2)} MB. Overflowing pages: ${overflow.join(', ') || 'none'}`);
if (overflow.length) process.exit(1);
