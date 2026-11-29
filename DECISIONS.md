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
