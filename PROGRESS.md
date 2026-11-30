# Progress (v2 build, 30 Nov 2026)

If told "continue": read this file, run `date`, resume from **Next**.

## Done
- Baseline on 0618f3e: 226/226 unit tests, build ok, 25/25 e2e; eval golden 92/92.
- Tag `v1-safe` pushed. Work branch `v2`.
- Data contract fixed (below). Failing fault tests in `tests/faults.test.js`.
- Subagents: blind tester (done, scratchpad blind.json, unread until scored), scene builder (`client/src/components/draw/`, due 11:10).

## Next
1. Checker: `shared/checker/misconceptions.js`, terms, correction judging. 2. Lesson ladder.
3. Pack words. 4. UI. 5. Score blind set once. 6. Push 1 (11:25). 7. Phase B (11:35). 8. Phase C (11:50).

## Data contract
- Claims: L1 L2 L3, E1 E2 E3, F1 F2 F3. Misconceptions: LM1-LM7, EM1-EM7, FM1-FM6.
- Rohan's rotating mistakes: LM1 LM4 LM3 / EM1 EM5 EM2 / FM1 FM3 FM2.
- `evaluate()` adds: `misconceptions:[{id,quote}]`, `unsure`, `corrects` (answers `target`), `draw:[item]`.
- Lesson steps: teach, followup, help, fix, mistake, why, result, distress.
  `fix:{id,stage:'try'|'hint'|'explain',tries,from,ideaId,said}`; `help:{id(claim),stage,from}`;
  `fixes:[{id,said,words,helped}]`.
- Scene: `{concept, items:[], fresh:[], wrong:id|null, repaired:id|null}`; items: leaf food sun water air /
  cloth vapour rise heat wind / coin surface brake rough smooth.

## Blockers
- None.
