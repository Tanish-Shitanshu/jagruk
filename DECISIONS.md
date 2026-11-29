# Decisions

- Concept logic (which words an idea needs) is shared and language-independent; each pack supplies words and negation rules.
- Node 26 (current LTS per nodejs.org on 29 Nov 2026) for Docker; host tests run on Node 22.
- Node built-in test runner, to avoid extra test dependencies.
- Held-out set was scored once after the golden set passed; first score is stored in tests/heldout-first-score.json and the misses were not tuned.
- "plants need water to make food" counts for L1 (it states that plants make food); golden label set accordingly.
