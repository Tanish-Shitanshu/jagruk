// What each idea needs, written with language-independent term keys.
// Packs supply the words behind every key, so a new language needs no logic here.
//
// open:   ways to earn the idea in the open "teach me" step (each needs context)
// follow: ways to earn it when Rohan has just asked about exactly this idea
// core:   if one of these words is negated, the child said the opposite
// veto:   if every one of these in the same clause is negated, do not award

const LEAFY = ['leaf', 'plant'];
const CONTEXT = ['food', 'make', 'need', 'use'];

export const CONCEPTS = {
  leaves: {
    ideas: [
      {
        id: 'L1',
        open: [[LEAFY, ['food'], ['make']], [LEAFY, ['kitchen']]],
        follow: [[['food']], [['make']], [['kitchen']]],
        core: ['food', 'make', 'kitchen'],
        veto: ['make'],
        // "plants make food from soil" repeats Rohan's mistake.
        contradicts: [
          { all: [['soil'], ['food']], unless: ['water', 'sun'] },
          { all: [['eat'], ['food']], unless: ['make'] },
          { all: [['root'], ['make']], unless: ['water'] },
        ],
        needsSubject: true,
      },
      {
        id: 'L2',
        // Sunlight with a making/needing word, or with "food/use" about a leaf or plant.
        open: [[['sun'], ['make', 'need']], [['sun'], ['food', 'use'], LEAFY]],
        follow: [[['sun']]],
        core: ['sun'],
        veto: ['make', 'need'],
        // Moonlight, a bulb or a tube light is not sunlight.
        contradicts: [{ all: [['sun'], ['useless']] }, { all: [['fakeLight']] }],
        needsSubject: true,
      },
      {
        id: 'L3',
        parts: {
          water: { open: [[['water'], CONTEXT]], follow: [[['water']]] },
          air: { open: [[['air'], CONTEXT]], follow: [[['air']]] },
        },
        core: ['water', 'air'],
        veto: ['make', 'need'],
        contradicts: [],
        needsSubject: true,
      },
    ],
    relevant: ['leaf', 'plant', 'food', 'sun', 'water', 'air', 'soil', 'make', 'kitchen', 'photo', 'root', 'fakeLight'],
  },
  evaporation: {
    ideas: [
      {
        id: 'E1',
        open: [[['vapour'], ['water', 'become', 'dry', 'cloth']], [['evaporate']]],
        follow: [[['vapour']], [['evaporate']]],
        core: ['vapour', 'evaporate'],
        veto: ['become'],
        contradicts: [{ all: [['disappear'], ['water']], unless: ['vapour', 'evaporate'] }],
      },
      {
        id: 'E2',
        open: [[['vapour', 'water', 'evaporate'], ['air'], ['go', 'become', 'evaporate']]],
        follow: [[['air']]],
        core: ['air', 'go'],
        veto: ['go'],
        contradicts: [{ all: [['disappear'], ['water']], unless: ['air', 'vapour'] }],
      },
      {
        id: 'E3',
        open: [[['heat', 'wind'], ['fast']]],
        follow: [[['heat']], [['wind']]],
        core: ['heat', 'wind', 'fast'],
        veto: ['fast', 'dry'],
        contradicts: [
          // "faster in the sun than in the shade" is not a claim about the cold.
          { all: [['cold'], ['fast']], notCompared: 'cold' },
          { all: [['heat', 'wind'], ['slow']] },
        ],
      },
    ],
    relevant: ['water', 'vapour', 'evaporate', 'air', 'heat', 'wind', 'dry', 'cloth', 'disappear'],
  },
  friction: {
    ideas: [
      {
        id: 'F1',
        // "friction acts between surfaces" or "friction when things touch"
        open: [[['friction'], ['touch']], [['friction'], ['surface'], ['between']]],
        follow: [[['touch']], [['surface'], ['between']]],
        core: ['touch', 'between'],
        veto: ['touch'],
        contradicts: [],
      },
      {
        id: 'F2',
        open: [[['friction'], ['stop']]],
        follow: [[['stop']]],
        core: ['stop'],
        veto: ['stop'],
        contradicts: [{ all: [['friction'], ['faster']], unless: ['stop'] }, { all: [['faster']], unless: ['stop'], followOnly: true }],
      },
      // F3 pairs a surface with an amount, so it has its own logic (see roughness.js).
      { id: 'F3', special: 'roughness', core: [], veto: [], contradicts: [] },
    ],
    relevant: ['friction', 'between', 'surface', 'touch', 'slide', 'slip', 'stop', 'rough', 'smooth', 'coin'],
  },
};

export const CONCEPT_IDS = Object.keys(CONCEPTS);
export const ideaIds = (conceptId) => CONCEPTS[conceptId].ideas.map((i) => i.id);
