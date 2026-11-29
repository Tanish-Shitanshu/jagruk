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
