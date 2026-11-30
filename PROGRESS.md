# Progress (v2 build, 30 Nov 2026)

If told "continue": read this file, run `date`, resume from **Next**.

## Done
- Baseline on 0618f3e (tag `v1-safe`): 226/226 unit tests, build ok, 25/25 e2e, golden 92/92.
- Push 1 (11:22): wrong ideas, ladder, "I fixed it", rotating mistakes (phases A and D).
- Push 2 (11:27): Rohan's drawing board (phase B).
- Push 3 (11:44): hands-free, spoken commands, recognition alternatives (phase C). Feature freeze.
- Final: two false accusations fixed, short-screen layout fixed, docs updated. 305 unit tests, 46 e2e.

## Verified at 12:01
- Clean clone of `main`: install, 305 tests, build and keyless start pass.
- `docker compose up --build`: health ok, 46/46 e2e against the container, then `down`.

## Next (needs a person)
- **Deploy on Render:** at 12:01 the live link still served the first version.
- Real-microphone check on a laptop and an Android phone (see docs/DEMO_SCRIPT.md for lines).
- Native-speaker and teacher review of the new Hindi and English lines.
- Retake `docs/screenshots/` (still v1) with `npm run screenshots`, then rebuild the deck if wanted.

## Blockers
- None.

## Data contract
- Claims: L1-L3, E1-E3, F1-F3. Wrong ideas: LM1-LM7, EM1-EM7, FM1-FM6.
- Rohan's rotating mistakes: LM1 LM4 LM3 / EM1 EM5 EM2 / FM1 FM3 FM2.
- `evaluate()` adds `misconceptions`, `unsure`, `corrects`, `draw` for packs with wrong-idea data.
- Lesson steps: teach, followup, help, fix, mistake, why, result, distress.
- Scene: `{concept, items, fresh, wrong, repaired}`.
