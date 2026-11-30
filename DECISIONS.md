# Decisions

- Concept logic (which words an idea needs) is shared and language-independent; each pack supplies words and negation rules.
- Node 26 (current LTS per nodejs.org on 29 Nov 2026) for Docker; host tests run on Node 22.
- Node built-in test runner, to avoid extra test dependencies.
- Held-out set was scored once after the golden set passed; first score is stored in tests/heldout-first-score.json and the misses were not tuned.
- "plants need water to make food" counts for L1 (it states that plants make food); golden label set accordingly.
- Beta languages are added one at a time after M2 (Bengali, then Marathi; Telugu and Tamil only if all else is done), to stay within usage limits.
- Port 3000 on the build machine is used by another project, so Docker is tested on another port with an uncommitted override; docker-compose.yml stays on 3000.
- Screenshots are saved as JPEG (quality 80) to keep the repository small.
- Wispr Flow search at M1 (00:09 IST, 30 Nov; "Jagruk" and "जागरूक", notes and meetings): no results, nothing to apply.
- Bengali (beta) passed the ship gate: strings complete, 47 labelled sentences with 0 false stars, blind back-translation reviewed (11 lines corrected, including the safety line and a question that asked "who" for a thing), screenshots checked.
- Negation: a second negator now flips "without X" into a need only if it denies the making itself, so "without sunlight ..., not soil" no longer earns the sunlight star.
- Marathi (beta) passed the ship gate: 55 labelled sentences with 0 false stars, blind back-translation reviewed (11 lines corrected), screenshots checked.
- After an adversarial AI review: sunlight no longer matches the bare word "light"; moon, bulb and tube light are vetoed; sentence-level denial ("that is false"), questions and "I drink water" earn nothing; F3 needs friction or movement context; a "why" reason must state a counter-fact; more distress phrases, also checked during read-back.
- A finished lesson is saved even if the child leaves during Rohan's closing words or during a redo. Redoing the opening explanation reopens follow-ups for missing ideas.
- Kept: the mic stays off while Rohan speaks (brief rule), and "I didn't say that" discards the whole answer (brief rule).
- "into" alone no longer implies "turns into vapour".
- Wispr's "developer API is not open to new partners" could not be confirmed on the cited page, so no document claims it.
- Deck writes every source URL as text, because only the deck's text is read.
- Outside review: safety now uses word rules (who, what harm, to whom) in all four languages, not only fixed phrases. When a sentence is unclear between harm and science, a harm verb aimed at the child wins; a verb aimed at a thing ("hit the coin") is science.
- A negated harm sentence ("nobody hits me") still stops the lesson; stopping wrongly costs less than missing a child who needs help.
- Yes/no questions earn nothing, including when only punctuation shows it is a question (a final "?" that is not a closing "na?").
- Wrong maker (people, animals, roots as the subject) and "sunlight is bad or harmful" earn no star.
- Desktop stage height is 100% under CSS zoom; a browser test checks it fills the viewport.
- The held-out first blind score is kept as recorded; the current score is shown in a separate table. Feature work stopped (no Tamil or Telugu).

## v2 (30 Nov 2026)

- **Wrong ideas are data.** 7 leaf, 7 evaporation and 6 friction ideas live in
  `shared/checker/misconceptions.js` (term keys only); Rohan's words live in each pack's `ladder.js`.
- **Ladder length is fixed:** two tries, a hint, an explanation to say back. "I don't know" jumps to
  the hint. Each wrong idea and each claim gets one ladder per lesson, so nothing can loop.
- **Stars after help:** words said on the first two tries can earn stars. After the hint on a wrong
  idea they cannot (the words are partly Rohan's). A say-back after an explanation never earns a star.
  A hint on a claim ("I don't know") still allows its star, because the hint does not contain the answer.
- **XP:** +5 for fixing a wrong idea unaided, +2 with help.
- **Doubt spoils the whole sentence.** "I don't know / maybe / शायद" earns nothing, even if the rest is right.
- **Agreeing with Rohan** now starts the ladder instead of ending with a correction. A catch bonus is
  only for catching at once. In classes 5-6 a catch counts only once a reason is given.
- **Rotation:** 3 mistakes per lesson, advanced each time the lesson is started (`profile.turns`).
- **Safety:** "I am not safe" and "मुझे डर लगता है" stop the lesson even with no person named.
- **Beta languages** (Bengali, Marathi) keep the v1 flow: no new untested text.
- A local server that cannot bind its port now exits with an error instead of claiming to be awake.
  Found during the build: an older copy of the app held port 3101, so the first browser runs tested
  that copy. They were repeated on free ports; the true baseline on `v1-safe` was 25 of 25.
- **Drawing board** shows only things the child said (plus the mended picture after a fix). While a wrong
  idea is open, only that idea is drawn: there is no legible room for both on a small phone.
- **Layout:** on phones the board sits above a small Rohan and the speech bubble; from 900 px wide it
  stands beside him. Beta languages keep the old layout.
- **Working files** (screenshots, throwaway scripts, server logs) live in the gitignored `tmp/` folder, as
  asked during the build. `docs/screenshots/` were retaken for v2 afterwards, on request; the beta-language
  shots there are still from v1.
- **"One tap" is the first mic tap** in a lesson (browsers want a gesture before a microphone). The mission
  report and the beta languages stay tap-to-talk.
- The tapped turn does not count towards the "fails twice" fallback; only automatic ones do.
- **Help** during a wrong idea or Rohan's mistake moves to the hint stage, so no unaided reward or catch bonus.
- A **command** must be the whole utterance (plus "Rohan" or "please"). Distress is checked first.
- Typing in the dictation box pauses the automatic mic, so Wispr Flow and the app never listen at once.
