# Jagruk (जागरूक)

**A three-minute voice game where a child learns by teaching.** Rohan, a visitor from another planet, knows nothing about Earth. The child explains by speaking, and a dark night village wakes up house by house.

**Demo video (under 3 minutes):** https://youtu.be/fvTN5y1NUj4

<p>
  <img src="docs/screenshots/360x640/28-wrong-idea.jpg" width="240" alt="A wrong idea: Rohan draws roots eating soil and asks a testing question">
  <img src="docs/screenshots/360x640/29-i-fixed-it.jpg" width="240" alt="I fixed it: the drawing mends after the child's correction">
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

Live: **https://jagruk-bgiv.onrender.com** (Chrome; a free host may take a minute to wake). Or run it locally.

1. Tap **English** or **हिन्दी**, then **Start**. Agree, pick an animal and **class 5**.
2. Tap the **Leaves** house. After Rohan finishes, **tap the mic once** and say a wrong idea, then stop talking:

   > **"plants eat soil"** · **"पौधे मिट्टी से खाना खाते हैं"**

   Rohan draws it (roots eating soil, "not working"), says he is confused and asks about the flower pot.
3. The mic opens by itself. Fix it, and watch **I fixed it!** and the drawing mend:

   > **"no, plants do not eat soil, leaves make food using sunlight"** · **"नहीं, पौधे मिट्टी नहीं खाते, पत्तियाँ धूप से खाना बनाती हैं"**
4. No more taps. Answer in turn:

   | Rohan | English | हिन्दी |
   |---|---|---|
   | What else do they need? | water and air | पानी और हवा |
   | So leaves make food at night, using moonlight, right? | not at all | बिल्कुल नहीं |
   | Why? | because leaves need sunlight in the day | क्योंकि पत्तियों को दिन की धूप चाहिए |
5. The result quotes your words for every star and shows what you said, Rohan's doubt and your fix.
6. Play Leaves again: Rohan makes a **different** mistake. Try *"I do not know"*: no star, a hint instead.

Say **repeat**, **help**, **pause** or **go home** (**फिर से**, **मदद**, **रुको**, **घर चलो**) at any question.
The steps above start from a fresh profile.

No microphone? Open `/?test=1` (clearly marked TEST MODE) to inject sentences, simulate failures and jump
three days ahead. Or press and hold **Adults** and switch on the dictation box, which works with
Wispr Flow or any keyboard voice typing for every lesson step, including fixes and commands.

## What Rohan does with a wrong idea

- **Notices it** (20 common ideas across the three lessons, Hindi, Hinglish and English) and gives no star for the claim it spoils.
- **Never says "you are wrong".** He repeats the idea, admits he is confused and asks a question that lets the child see the problem.
- **Two tries, a hint, then a simple explanation** to say back in the child's own words. Every ladder ends.
- **Draws it.** The board shows only what the child has said, and mends when the child corrects it.

## Hands-free

After one tap in a lesson the mic opens when Rohan stops and closes on silence. A pause button and an
off switch sit beside the mic. If the automatic mic fails twice, or the browser refuses it, the app
says so and goes back to tap-to-talk. If the best recognition reading matches nothing but another one
does, the app reads that one back and scores it only after "yes".

## Example lines to say

| Lesson | Hindi / Hinglish | English (India) |
|---|---|---|
| Drying, wrong | पानी गायब हो जाता है | the water disappears forever |
| Drying, right | पानी भाप बनकर हवा में चला जाता है | water turns into vapour and goes into the air |
| Friction, wrong | चिकनी सतह पर घर्षण ज़्यादा होता है | friction makes the coin go faster |
| Friction, right | खुरदरी सतह पर घर्षण ज़्यादा होता है | rough surfaces have more friction |

Beta languages (Leaves lesson, original single mistake, tap-to-talk; the app reads your words back before scoring):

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
   Leave out `ladder.js` and `commands` until a speaker has checked them: without them the language
   runs the simpler single-mistake lesson with no drawing board or hands-free.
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
      │            shared/lesson.js      teach → follow-up → mistake → why → result, with the
      │                                  fix and help ladders; sceneFor() feeds Rohan's drawing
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

See [docs/EVAL.md](docs/EVAL.md) (`npm run eval`). All sentences are typed and AI-written, **not children's speech**.

- **New held-out set (70 sentences: wrong ideas, doubts, corrections, safety). First blind score:** 67 fully
  correct, 0 false stars (of 116 chances), 17 of 19 wrong ideas noticed with no false alarm, 0 of 11 false
  catches, 4 of 4 unsafe sentences stopped with no false stop. After later fixes (no longer blind): 68 of 70.
- 172 more labelled sentences were used for tuning: 170 correct, 0 false stars (optimistic by design).
- The older 45-sentence held-out set: first blind score 43, unchanged today.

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

- Only informal use so far: on 30 Nov 2026, three Class 6 children (a team member's cousin and two of his
  friends) used that day's version by microphone, one in Hindi and two in English. They could interact with it
  and said it was very helpful. Finishing unaided, mishearings and learning were not recorded. Browser tests
  still mock speech recognition and speech output.
- Beta packs miss some sentence shapes (for example conditional double negatives).
- Only the listed wrong ideas are recognised. A new wrong idea, or an unusual phrasing, gets an ordinary reply.
- A sentence with any doubt ("maybe", "शायद") earns nothing, even if the rest is right.
- Automated tests of hands-free, the commands and recognition alternatives use mocked speech. Real browsers
  differ: some refuse an automatic mic (the app falls back), and Android Chrome may beep each time it opens.
- Rohan's new lines and the drawing descriptions have had no teacher or native-speaker review.
- Lesson content has not been reviewed by a teacher.
- The built-in checker knows only the words in its lists; unusual phrasing can be missed, and some wrong sentences may still slip through.
- Safety detection is a small set of phrases and word rules. It will miss some disclosures and may sometimes stop a harmless sentence. It is not a safeguarding system, and no child-protection expert has reviewed it.
- A sentence the recogniser punctuates as a question earns nothing, even if the child meant it as a statement.
- Needs a phone or computer with Chrome and, for recognition, internet.

## Built and planned

**Built:** three lessons in Hindi and English, beta language packs for one lesson, wrong-idea ladders, rotating mistakes, a drawing board, hands-free lessons with spoken commands, live idea bulbs, follow-ups, mistake catching, evidence per star with overrule, home missions with spoken report, day-three review, sibling profiles, dictation input, teacher Gap Map, test mode, Docker.

**Planned:** teacher-reviewed content, more chapters and Indian languages, offline speech, a real class dashboard, verifiable parental consent.

## Deploying a live link

Any host that runs a container works: build the `Dockerfile`, expose the port in `PORT` (default 3000), and put it behind **HTTPS**, which browsers require for the microphone. Add the `LLM_*` variables as host secrets only if you want AI mode. Live demo: https://jagruk-bgiv.onrender.com

## Licence

MIT. Team Feuerjungs. Fonts: Baloo family (SIL Open Font License) via Fontsource.
