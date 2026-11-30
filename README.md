# Jagruk (जागरूक)

**A three-minute voice game where a child learns by teaching.** Rohan, a visitor from another planet, knows nothing about Earth. The child explains by speaking, and a dark night village wakes up house by house.

<p>
  <img src="docs/screenshots/360x640/06-listening-bulbs.jpg" width="240" alt="Bulbs glow while the child speaks">
  <img src="docs/screenshots/360x640/12-result-evidence.jpg" width="240" alt="Each star quotes the child">
  <img src="docs/screenshots/360x640/17-home-dawn.jpg" width="240" alt="The village at dawn">
</p>

## Run it

```bash
docker compose up
```

Open **http://localhost:3000** in **Google Chrome** and allow the microphone. No API key and no `.env` file are needed.

Speech recognition works only on `localhost` or HTTPS and, in Chrome, needs an internet connection.

Without Docker (Node 22.12 or newer): `npm ci && npm run build && npm start`.

## 60-second judge walkthrough

1. Tap **हिन्दी** or **English**, then the big **Start** button. Agree, pick an animal and **class 5**.
2. Tap the **Leaves** house. After Rohan finishes, tap the mic and say: *"leaves make food using sunlight"* (or *"patte dhoop se khana banate hain"*). Watch the bulbs glow while you speak. Tap again to stop, or pause for 3 seconds.
3. Answer his follow-up: *"water and air"*.
4. Rohan claims plants get all their food from soil. Say *"no, that is wrong"*, then answer **Why?**
5. See your stars, each quoting your words. Try **I didn't say that**.
6. Try a lie: *"plants do not need sunlight"* earns no sunlight star.

No microphone? Open **http://localhost:3000/?test=1** (clearly marked TEST MODE) to inject sentences, simulate failures and jump three days ahead. Or press and hold **Adults** and switch on the dictation box.

## Example lines to say

| Step | Hindi / Hinglish | English (India) |
|---|---|---|
| Leaves | पत्ते धूप से खाना बनाते हैं | leaves make food using sunlight |
| What else? | पानी और हवा | water and air |
| Mistake | नहीं, पौधे मिट्टी से नहीं धूप से खाना बनाते हैं | no, leaves make their food using sunlight |
| Drying | पानी भाप बनकर हवा में जाता है | water turns into vapour and goes into the air |
| Friction | खुरदरी सतह पर घर्षण ज़्यादा होता है | rough surfaces have more friction |

Beta languages (Leaves lesson; the app reads your words back before scoring):

| Language | Teach | What else? | Mistake |
|---|---|---|---|
| Bengali | পাতা রোদ দিয়ে গাছের খাবার বানায় | পাতার জল আর হাওয়াও লাগে | না, পাতা রোদ দিয়ে খাবার বানায় |
| Marathi | पानं सूर्यप्रकाश वापरून झाडासाठी अन्न बनवतात | त्यांना पाणी आणि हवा पण लागतात | नाही, पानं सूर्यप्रकाशाने अन्न बनवतात |

## Languages

| Language | Code | Status | Lessons |
|---|---|---|---|
| Hindi (accepts Hinglish) | hi-IN | full | Leaves, Drying clothes, Friction |
| English (India) | en-IN | full | Leaves, Drying clothes, Friction |
| Bengali | bn-IN | beta | Leaves |
| Marathi | mr-IN | beta | Leaves |

**Beta: machine-written, not yet checked by a native speaker.** A beta language is offered only after it passes a gate: no missing strings, labelled test sentences with zero false stars, a blind back-translation review, and screenshot checks.

Which languages can be *spoken and heard* depends on the phone and browser. If recognition rejects a language, the dictation box appears. If there is no voice for it, Rohan's lines are shown as text with a "no voice" note.

### How to add a language

1. Copy `shared/lang/en-IN/` to `shared/lang/<code>/` and translate `strings`, `concepts` and `samples`.
2. Fill `rules`: words for each term key (`terms`), negators and where their scope lies (`negators`, `attached`), how a yes/no question is asked (`question`), yes/no words, distress phrases and harm words (`safety`). Use `match: 'stem'` for suffix-heavy languages.
3. Add one line in `shared/lang/index.js`, and the font in `client/src/fonts.js` if it needs a new one.
4. `npm test` fails until nothing is missing.

No component or checker logic changes.

## Architecture

```
 child's voice
      │  browser SpeechRecognition   (or the dictation box: Wispr Flow / keyboard voice)
      ▼
 client/  React ── voice state machine: idle → speaking → listening → processing → confirming → feedback
      │                     │
      │            shared/lesson.js      teach → follow-up → mistake → why → result
      │            shared/progress.js    XP, streak, review, localStorage
      ▼
 shared/checker/  + shared/lang/<code>/   ◄── same code in browser and server
      ▲
 server/  Express: serves the app; /api/health, /api/evaluate (optional AI mode)
      └──► OpenAI-compatible API   (only when all three LLM_* variables are set)
```

## Two checker modes

- **Built-in (default).** Rules in `shared/checker/` with word lists from the language pack. It judges meaning only, handles negation ("without sunlight plants cannot make food" is correct; "plants make food without sunlight" is not), and is built to prefer a missed star to a false one. Yes/no questions earn nothing, and neither do claims that people or roots make the food or that sunlight is bad for it. It is a word-list checker: it can still be fooled.
- **Safety.** In every shipped language, distress phrases and rules about being hit, hurt, touched or scared of someone stop the lesson, award nothing and show a trusted-adult message with the 1098 helpline. Science talk about touching surfaces or a hit coin is meant to pass.
- **AI mode.** Set `LLM_API_KEY`, `LLM_BASE_URL` and `LLM_MODEL` (see `.env.example`), for example `LLM_API_KEY=... LLM_BASE_URL=... LLM_MODEL=... docker compose up`. The server asks for strict JSON, accepts "present" only if the quote is in the child's words, lets the local negation check veto a star, times out after 8 s, retries once, and falls back to the built-in checker with an "Offline checker" label. Tested with a simulated endpoint only, not with a real provider.

## How accurate is it?

See [docs/EVAL.md](docs/EVAL.md) (`npm run eval`). On a held-out set of 45 AI-written sentences, the **first blind score** was 43 fully correct (95.6%), 0 false stars on those sentences, 2 of 37 stars missed. The current checker, after fixes from later reviews, also scores 43 of 45; that second figure is no longer blind and is reported separately. Reviews did find false stars outside this set. These are typed sentences, **not children's speech**. Beta-language numbers in that report are measured on the same sentences used to tune them, so they are optimistic.

## Tests

```bash
npm ci && npm test                     # checker, language packs, lesson, XP, streak, storage, server
npx playwright install chromium
npm run e2e -- http://localhost:3000   # browser run against the running app (speech is mocked)
npm run e2e:llm                        # AI mode against a simulated model endpoint
```

## Privacy

- Jagruk saves no audio. The browser's speech service turns voice into text and may send audio to the browser vendor.
- Progress stays in the browser. An adult can erase it.
- Some browser voices are online services, so a line read aloud (including the read-back of the child's words) may be sent to the browser vendor. Jagruk prefers an on-device voice when there is one.
- With no AI key, Jagruk's server receives no child text.
- In AI mode the checked text is sent to the configured AI service; the consent screen says so.
- The consent tap is a prototype. It is **not** verifiable parental consent.

## Known limits

- Not yet tested with a real microphone or with children. Browser tests mock speech recognition and speech output.
- Beta packs miss some sentence shapes (for example conditional double negatives).
- A doubt can still earn a star: "I don't know if plants need sunlight" currently earns the sunlight star.
- Lesson content has not been reviewed by a teacher.
- The built-in checker knows only the words in its lists; unusual phrasing can be missed, and some wrong sentences may still slip through.
- Safety detection is a small set of phrases and word rules. It will miss some disclosures and may sometimes stop a harmless sentence. It is not a safeguarding system, and no child-protection expert has reviewed it.
- A sentence the recogniser punctuates as a question earns nothing, even if the child meant it as a statement.
- Needs a phone or computer with Chrome and, for recognition, internet.

## Built and planned

**Built:** three lessons in Hindi and English, beta language packs for one lesson, live idea bulbs, follow-ups, mistake catching, evidence per star with overrule, home missions with spoken report, day-three review, sibling profiles, dictation input, teacher Gap Map, test mode, Docker.

**Planned:** teacher-reviewed content, more chapters and Indian languages, offline speech, a real class dashboard, verifiable parental consent.

## Deploying a live link

Any host that runs a container works: build the `Dockerfile`, expose the port in `PORT` (default 3000), and put it behind **HTTPS**, which browsers require for the microphone. Add the `LLM_*` variables as host secrets only if you want AI mode. Live demo: https://jagruk-bgiv.onrender.com

## Licence

MIT. Team Feuerjungs. Fonts: Baloo family (SIL Open Font License) via Fontsource.
