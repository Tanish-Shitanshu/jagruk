// Teacher Gap Map: the percentage of children still missing each idea.
import { CONCEPTS } from './checker/concepts.js';

// SAMPLE DATA: invented numbers that show what a class view would look like.
// They do not come from any child, school or pilot.
export const SAMPLE = {
  children: 24,
  missed: { L1: 3, L2: 6, L3: 15, E1: 9, E2: 12, E3: 4, F1: 11, F2: 5, F3: 14 },
};

export function gapMap(profiles, includeSample) {
  return Object.entries(CONCEPTS).map(([concept, spec]) => {
    const taught = profiles.filter((p) => p.concepts[concept]);
    const ideas = spec.ideas.map(({ id }) => {
      const missedHere = taught.filter((p) => !p.concepts[concept].stars.includes(id)).length;
      const total = taught.length + (includeSample ? SAMPLE.children : 0);
      const missed = missedHere + (includeSample ? SAMPLE.missed[id] : 0);
      return { id, missed, total, percent: total ? Math.round((100 * missed) / total) : null };
    });
    return { concept, device: taught.length, ideas };
  });
}
