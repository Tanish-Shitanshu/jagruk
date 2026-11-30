// Common wrong ideas, as language-independent concept data. The words behind every
// term key live in the language packs; Rohan's replies live in the packs too.
//
// spoils: claims a sentence with this wrong idea can never earn
// says:   does one clause state the wrong idea?
// fixes:  does one clause state something that corrects it?
//
// Guiding rule for stars: a false star is worse than a missed one. Guiding rule
// for saying "that confused me": only when the child clearly said the idea.
import { wordSet } from './text.js';

const indexes = (c, key) => c.tokens.map((_, i) => i).filter((i) => c.keys[i].has(key));

/** Helpers over one analysed clause. */
function view(c, pack) {
  const yes = (...keys) => keys.some((k) => indexes(c, k).some((i) => !c.negated.has(i)));
  const no = (...keys) => keys.some((k) => indexes(c, k).some((i) => c.negated.has(i)));
  const any = (...keys) => keys.some((k) => indexes(c, k).length > 0);
  const first = (key) => indexes(c, key).find((i) => !c.negated.has(i)) ?? -1;
  /** "made by the roots": the doer follows the verb. */
  const doneBy = (key) => indexes(c, key).some((i) => [1, 2].some((d) => c.tokens[i - d]?.norm === 'by'));

  /** "faster in the sun than in the shade": the shade is only being compared against. */
  const compared = (key) => {
    const before = wordSet(pack, 'comparative');
    const after = wordSet(pack, 'comparativeAfter');
    return indexes(c, key).some(
      (i) => [1, 2, 3].some((d) => before.has(c.tokens[i - d]?.norm)) || [1, 2].some((d) => after.has(c.tokens[i + d]?.norm)),
    );
  };

  /** Is the thing something the plant takes in ("using oxygen", "ऑक्सीजन से")? */
  const input = (key) =>
    indexes(c, key).some(
      (i) =>
        !c.negated.has(i) &&
        ([1, 2, 3].some((d) => c.keys[i - d]?.has('inputBefore')) || [1, 2].some((d) => c.keys[i + d]?.has('inputAfter'))),
    );

  const negators = () => {
    const words = new Set((pack.rules.negators || []).flatMap((r) => r.words));
    return c.tokens.filter((t) => words.has(t.norm)).length;
  };

  return { yes, no, any, first, doneBy, compared, input, negators };
}

const plantLike = (v) => v.yes('leaf', 'plant');
const vapourStory = (v) => v.yes('vapour', 'evaporate') || (v.yes('air') && v.yes('go', 'become'));

export const MISCONCEPTIONS = {
  leaves: {
    // Plants eat soil, or get their food from it.
    LM1: {
      spoils: ['L1'],
      says: (v) =>
        v.yes('soil') && ((v.yes('eat') && !(v.yes('sun') && v.yes('make'))) || (v.yes('food') && !v.yes('water', 'sun', 'air'))),
      fixes: (v) =>
        v.no('soil') ||
        (v.yes('soil') && v.yes('water')) ||
        (plantLike(v) && v.yes('make') && !v.yes('soil', 'root')) ||
        (v.yes('sun') && v.yes('make', 'need', 'use')),
    },
    // Sunlight itself is the food.
    LM2: {
      spoils: ['L1', 'L2'],
      says: (v) => (v.yes('sun') && v.yes('eat', 'drink') && !v.yes('make', 'water')) || v.yes('sunIsFood'),
      fixes: (v) => (v.yes('sun') && v.yes('make')) || (v.no('eat', 'drink') && v.any('sun')),
    },
    // Food is made out of oxygen.
    LM3: {
      spoils: ['L1', 'L3'],
      says: (v) =>
        v.yes('oxygen') && !v.yes('giveOut') && v.yes('make', 'food', 'kitchen') && (v.input('oxygen') || !v.yes('air')),
      fixes: (v) => v.yes('co2') || v.no('oxygen') || (v.yes('oxygen') && v.yes('giveOut')),
    },
    // Food is made at night, by moonlight or a lamp.
    LM4: {
      spoils: ['L1', 'L2'],
      says: (v) =>
        (v.yes('fakeLight') && v.yes('make', 'food', 'leaf', 'plant', 'need', 'use')) ||
        (v.yes('night') && v.yes('make') && !v.yes('day') && !v.no('make')),
      fixes: (v) => v.no('fakeLight', 'night') || (v.yes('night') && v.no('make')) || (v.yes('sun', 'day') && !v.yes('fakeLight', 'night')),
    },
    // Roots make the food.
    LM5: {
      spoils: ['L1'],
      // The roots must be the maker: "food made by leaves goes to the roots" is fine.
      says: (v) =>
        v.yes('root') && v.yes('make') && !v.yes('water') && !(v.first('leaf') >= 0 && v.first('leaf') < v.first('make')) &&
        (v.first('root') < v.first('make') || v.doneBy('root')),
      fixes: (v) => (v.yes('leaf') && v.yes('make') && !v.yes('root')) || v.no('root') || (v.yes('root') && v.yes('water')),
    },
    // No sunlight needed.
    LM6: {
      spoils: ['L2'],
      says: (v) => v.no('sun') && !v.yes('sun') && v.any('need', 'make', 'without') && !v.any('fakeLight'),
      fixes: (v) => v.yes('sun') && v.yes('need', 'make', 'use'),
    },
    // Water is all a plant eats.
    LM7: {
      spoils: ['L1', 'L3'],
      says: (v) =>
        (v.yes('water') && v.yes('only') && v.yes('need', 'food', 'make') && !v.yes('sun', 'air', 'root')) || v.yes('waterIsFood'),
      fixes: (v) => v.yes('sun') || v.yes('air', 'co2') || v.no('only'),
    },
  },
  evaporation: {
    // The water is destroyed.
    EM1: {
      spoils: ['E1', 'E2'],
      says: (v) => v.yes('disappear') && !v.yes('vapour', 'evaporate', 'air', 'force'),
      fixes: (v) => vapourStory(v) || v.yes('rain') || v.no('disappear'),
    },
    // It hides inside the cloth.
    EM2: {
      spoils: ['E1', 'E2'],
      says: (v) => v.yes('soak', 'inside') && v.yes('water') && v.yes('cloth') && !v.yes('vapour', 'evaporate', 'air'),
      fixes: (v) => vapourStory(v) || v.no('soak', 'inside'),
    },
    // The sun drinks it.
    EM3: {
      spoils: ['E1', 'E2'],
      says: (v) => v.yes('sun') && v.yes('drink', 'eat') && v.yes('water') && !v.yes('vapour', 'evaporate'),
      fixes: (v) => vapourStory(v) || v.no('drink', 'eat'),
    },
    // Only sunshine can dry clothes.
    EM4: {
      spoils: ['E3'],
      says: (v) =>
        (v.yes('only') && v.yes('sun') && v.yes('dry') && !v.yes('wind', 'fast')) ||
        (v.any('cold', 'night') && v.no('dry') && !v.any('fast', 'slow') && !v.yes('wind')),
      fixes: (v) => (v.yes('cold', 'night', 'wind') && v.yes('dry', 'evaporate')) || v.no('only'),
    },
    // Cold dries faster.
    EM5: {
      spoils: ['E3'],
      says: (v) =>
        v.yes('cold') && v.yes('fast') && !v.compared('cold') && !v.yes('slow') && (!v.yes('heat', 'wind') || v.compared('heat')),
      fixes: (v) => (v.yes('heat', 'wind') && v.yes('fast')) || (v.yes('cold') && (v.yes('slow') || v.no('fast', 'dry'))),
    },
    // Water only becomes vapour when it boils.
    EM6: {
      spoils: ['E1'],
      says: (v) => v.yes('boil') && v.yes('only', 'onlyWhen'),
      fixes: (v) => v.no('boil') || (v.yes('dry', 'evaporate', 'vapour') && v.yes('sun', 'wind', 'slow') && !v.yes('boil')),
    },
    // It all drips into the ground.
    EM7: {
      spoils: ['E1', 'E2'],
      says: (v) => v.yes('water') && v.yes('soil', 'drip') && v.yes('go', 'drip') && !v.yes('vapour', 'evaporate', 'air'),
      fixes: (v) => vapourStory(v) || v.no('soil', 'drip'),
    },
  },
  friction: {
    // Smooth gives more friction. Judged with the surface rules (judged.contradict).
    FM1: {
      spoils: ['F3'],
      says: (v, judged) => judged.contradict && !judged.support && v.negators() === 0 && v.any('rough', 'smooth'),
      fixes: (v, judged) => judged.support && !judged.contradict,
    },
    // Friction speeds things up.
    FM2: {
      spoils: ['F2'],
      says: (v) =>
        v.yes('friction') && (v.yes('faster') || (v.yes('speed') && v.yes('increase'))) && !v.yes('stop', 'less', 'smooth'),
      fixes: (v) => (v.yes('stop') && v.yes('friction', 'coin')) || v.no('faster', 'increase'),
    },
    // It stops by itself.
    FM3: {
      spoils: ['F2'],
      says: (v) =>
        !v.yes('friction') && ((v.yes('itself', 'tired') && v.yes('stop')) || (v.yes('force') && v.yes('disappear'))),
      fixes: (v) => v.yes('friction') || v.no('itself', 'tired') || (v.yes('surface', 'rough') && v.yes('stop')),
    },
    // Friction without touching.
    FM4: {
      spoils: ['F1'],
      // "friction does not act unless things touch" is correct.
      says: (v) => v.yes('friction') && !v.any('unless') && (v.yes('apart') || (v.no('touch') && v.negators() === 1)),
      fixes: (v) => v.yes('touch') || (v.any('touch') && v.negators() >= 2) || v.no('apart'),
    },
    // Smooth has no friction at all.
    FM5: {
      spoils: ['F3'],
      says: (v) =>
        v.any('smooth') && (v.yes('zeroFriction') || (v.no('friction') && !v.any('more', 'less', 'some'))),
      fixes: (v) => v.yes('friction') && v.yes('less', 'some'),
    },
    // Gravity stops the sliding coin.
    FM6: {
      spoils: ['F2'],
      says: (v) => v.yes('gravity') && v.yes('stop') && !v.yes('friction'),
      fixes: (v) => v.yes('friction') || v.no('gravity'),
    },
  },
};

export const MISCONCEPTION_IDS = Object.fromEntries(Object.entries(MISCONCEPTIONS).map(([c, set]) => [c, Object.keys(set)]));

/** The mistakes Rohan himself makes, in the order they rotate. */
export const PLANTED = {
  leaves: ['LM1', 'LM4', 'LM3'],
  evaporation: ['EM1', 'EM5', 'EM2'],
  friction: ['FM1', 'FM3', 'FM2'],
};

export const spoiledBy = (concept, id) => MISCONCEPTIONS[concept][id]?.spoils || [];

/**
 * Which wrong ideas do these clauses state, and does anything correct `target`?
 * `roughness(clause)` gives the surface verdict used by the friction ideas.
 */
export function findMisconceptions(clauses, concept, pack, roughness) {
  const found = [];
  for (const [id, rule] of Object.entries(MISCONCEPTIONS[concept])) {
    const hit = clauses.find((c) => rule.says(view(c, pack), concept === 'friction' ? roughness(c) : null));
    if (hit) found.push({ id, clause: hit });
  }
  // "No friction on smooth floors" is the sharper reading of the two smooth mistakes.
  return found.some((f) => f.id === 'FM5') ? found.filter((f) => f.id !== 'FM1') : found;
}

export function correctsIt(clauses, concept, id, pack, roughness) {
  const rule = MISCONCEPTIONS[concept][id];
  if (!rule) return false;
  return clauses.some((c) => rule.fixes(view(c, pack), concept === 'friction' ? roughness(c) : null));
}
