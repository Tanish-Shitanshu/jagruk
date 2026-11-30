// The local checker. Pure JavaScript, used by the browser and the server.
// It judges meaning only: grammar, accent and vocabulary are never graded.
import { CONCEPTS } from './concepts.js';
import { compilePhrases, findPhrases, toClauses, quoteOf, wordSet, normalizeText } from './text.js';
import { negatedTokens } from './negation.js';
import { judgeRoughness } from './roughness.js';
import { reportsHarm } from './safety.js';
import { findMisconceptions, correctsIt, spoiledBy, PLANTED } from './misconceptions.js';

/** Tag every token with the term keys it matches, then work out negation. */
export function analyse(text, pack, options = {}) {
  const clauses = toClauses(text, pack);
  for (const clause of clauses) {
    clause.keys = clause.tokens.map(() => new Set());
    for (const [key, list] of Object.entries(pack.rules.terms)) {
      for (const hit of findPhrases(clause.tokens, compilePhrases(pack, `term:${key}`, list), pack.match)) {
        for (let i = hit.from; i <= hit.to; i += 1) clause.keys[i].add(key);
      }
    }
    dropAirAsWindAndWindAsAir(clause, pack);
    Object.assign(clause, negatedTokens(clause, pack, options));
  }
  return clauses;
}

// "into the air" is a place, not a drying wind; "strong wind" is not a place.
function dropAirAsWindAndWindAsAir(clause, pack) {
  const into = wordSet(pack, 'destinationBefore');
  const inside = wordSet(pack, 'destinationAfter');
  const strong = compilePhrases(pack, 'term:windPhrase', pack.rules.terms.windPhrase);
  const windy = findPhrases(clause.tokens, strong, pack.match);
  clause.tokens.forEach((_, i) => {
    const t = clause.tokens;
    if (!clause.keys[i].has('air')) return;
    if (windy.some((w) => i >= w.from && i <= w.to)) {
      clause.keys[i].delete('air');
      clause.keys[i].add('wind');
    } else if (into.has(t[i - 1]?.norm) || into.has(t[i - 2]?.norm) || inside.has(t[i + 1]?.norm)) {
      clause.keys[i].delete('wind');
    }
  });
}

const indexesOf = (clause, keys) =>
  clause.tokens.map((_, i) => i).filter((i) => keys.some((k) => clause.keys[i].has(k)));

/** True when every `veto` word of the clause is negated and at least one exists. */
function vetoed(clause, veto) {
  const at = indexesOf(clause, veto);
  return at.length > 0 && at.every((i) => clause.negated.has(i));
}

const hasPhrase = (clean, list, pack) => (list || []).some((p) => clean.includes(` ${normalizeText(p, pack)} `));

/**
 * "Humans make food using sunlight", "only roots make food": someone other than a
 * leaf or plant is doing it, so it teaches nothing about leaves.
 */
function wrongMaker(clause) {
  const real = (keys) => indexesOf(clause, keys).filter((i) => !clause.negated.has(i));
  const make = indexesOf(clause, ['make'])[0] ?? Infinity;
  const leafFirst = real(['leaf', 'plant']).some((i) => i < make);
  const onlyBefore = (i) => [1, 2].some((d) => clause.keys[i - d]?.has('only'));
  return (
    real(['root']).some((i) => i < make && (onlyBefore(i) || !leafFirst)) ||
    (!leafFirst && real(['otherActor']).some((i) => i < make))
  );
}

/**
 * Clauses that may earn an idea. A question ("how do leaves make food") teaches
 * nothing, and "I drink water" is about the child, not about a leaf.
 */
function usable(clauses, idea) {
  return clauses.filter((c) => {
    if (indexesOf(c, ['asking']).length) return false;
    if (!idea.needsSubject) return true;
    if (wrongMaker(c)) return false;
    return !(indexesOf(c, ['selfTalk']).length && !indexesOf(c, ['leaf', 'plant']).length);
  });
}

/** Try one recipe (a list of key groups). Returns the clauses that satisfied it. */
function satisfy(clauses, recipe, veto) {
  const chosen = new Set();
  for (const group of recipe) {
    const clause =
      [...chosen].find((c) => indexesOf(c, group).some((i) => !c.negated.has(i))) ||
      clauses.find((c) => !vetoed(c, veto) && indexesOf(c, group).some((i) => !c.negated.has(i)));
    if (!clause) return null;
    chosen.add(clause);
  }
  return [...chosen];
}

/** "than in the shade", "chhaon se": the word is only what something is compared with. */
function isCompared(clause, key, pack) {
  const before = wordSet(pack, 'comparative');
  const after = wordSet(pack, 'comparativeAfter');
  return indexesOf(clause, [key]).some(
    (i) => [1, 2, 3].some((d) => before.has(clause.tokens[i - d]?.norm)) || [1, 2].some((d) => after.has(clause.tokens[i + d]?.norm)),
  );
}

function isContradicted(clauses, idea, step, pack) {
  const negatedCore = clauses.some((c) => indexesOf(c, idea.core).some((i) => c.negated.has(i)));
  if (negatedCore) return true;
  return idea.contradicts.some((rule) => {
    if (rule.followOnly && step !== 'followup') return false;
    return clauses.some(
      (c) =>
        rule.all.every((group) => indexesOf(c, group).some((i) => !c.negated.has(i))) &&
        !(rule.unless && indexesOf(c, rule.unless).some((i) => !c.negated.has(i))) &&
        !(rule.notCompared && isCompared(c, rule.notCompared, pack)),
    );
  });
}

const quoteFrom = (clauses, chosen) =>
  clauses.filter((c) => chosen.includes(c)).map(quoteOf).join(' … ');

function judgeIdea(clauses, idea, pack, step) {
  const blank = { id: idea.id, status: 'missing', quote: '', contradicted: false };
  if (idea.special === 'roughness') {
    const judged = usable(clauses, idea).map((c) => ({ c, r: judgeRoughness(c, pack, step) }));
    if (judged.some((j) => j.r.contradict)) return { ...blank, contradicted: true };
    const good = judged.filter((j) => j.r.support).map((j) => j.c);
    return good.length ? { ...blank, status: 'present', quote: quoteFrom(clauses, good) } : blank;
  }
  if (isContradicted(clauses, idea, step, pack)) {
    return { ...blank, contradicted: true, ...(idea.parts ? { parts: [] } : {}) };
  }
  const recipesFor = (spec) => (step === 'followup' ? [...spec.follow, ...spec.open] : spec.open);
  const first = (spec) => {
    for (const recipe of recipesFor(spec)) {
      const used = satisfy(usable(clauses, idea), recipe, idea.veto);
      if (used) return used;
    }
    return null;
  };
  if (idea.parts) {
    const parts = [];
    const used = [];
    for (const [name, spec] of Object.entries(idea.parts)) {
      const found = first(spec);
      if (found) {
        parts.push(name);
        used.push(...found);
      }
    }
    const total = Object.keys(idea.parts).length;
    const status = parts.length === total ? 'present' : parts.length ? 'partial' : 'missing';
    return { ...blank, status, parts, quote: parts.length ? quoteFrom(clauses, used) : '' };
  }
  const used = first(idea);
  return used ? { ...blank, status: 'present', quote: quoteFrom(clauses, used) } : blank;
}

/** Does the answer accept or reject Rohan's statement? */
function votes(clauses, pack) {
  // "not really", "bilkul nahi", "ji nahi": a refusal even though a word sounds like yes.
  const joined = ` ${clauses.flatMap((c) => c.tokens.map((t) => t.norm)).join(' ')} `;
  if (hasPhrase(joined, pack.rules.rejectPhrases, pack)) return { agree: false, refuse: true };
  const yes = wordSet(pack, 'yes');
  const no = wordSet(pack, 'no');
  const accept = wordSet(pack, 'agreeWords'); // "right", "sahi"
  const reject = wordSet(pack, 'rejectWords'); // "wrong", "galat"
  const flipBefore = wordSet(pack, 'flipBefore'); // "not right"
  const flipAfter = wordSet(pack, 'flipAfter'); // "sahi nahi"
  const fillers = wordSet(pack, 'fillers');
  const tags = wordSet(pack, 'tags');
  let agree = false;
  let refuse = false;
  for (const { tokens } of clauses) {
    const consumed = new Set();
    tokens.forEach((token, i) => {
      const isAccept = accept.has(token.norm);
      if (!isAccept && !reject.has(token.norm)) return;
      let flipped = false;
      for (let k = i - 1; k >= Math.max(0, i - 2); k -= 1) {
        if (flipBefore.has(tokens[k].norm)) {
          flipped = true;
          consumed.add(k);
        }
        if (!fillers.has(tokens[k].norm)) break;
      }
      for (let k = i + 1; k <= i + 2 && k < tokens.length; k += 1) {
        if (flipAfter.has(tokens[k].norm)) {
          flipped = true;
          consumed.add(k);
        }
        if (!fillers.has(tokens[k].norm)) break;
      }
      if (isAccept !== flipped) agree = true;
      else refuse = true;
    });
    tokens.forEach((token, i) => {
      if (consumed.has(i)) return;
      // A closing tag ("... hai na?") is not a vote.
      if (i > 0 && i === tokens.length - 1 && tags.has(token.norm)) return;
      if (yes.has(token.norm)) agree = true;
      if (no.has(token.norm)) refuse = true;
    });
  }
  return { agree, refuse };
}

const positive = (clause, keys) => indexesOf(clause, keys).some((i) => !clause.negated.has(i));
const denied = (clause, keys) => indexesOf(clause, keys).some((i) => clause.negated.has(i));

/** Per concept: did the child state a correct counter-fact, or repeat Rohan's mistake? */
const MISTAKES = {
  leaves(clauses, ideas) {
    const soilFood = (c) => positive(c, ['soil']) && !positive(c, ['water', 'sun']);
    return {
      counter:
        ideas[1].status === 'present' ||
        clauses.some(
          (c) =>
            denied(c, ['soil']) ||
            (positive(c, ['soil']) && positive(c, ['water'])) ||
            (positive(c, ['sun']) && !denied(c, ['make', 'need'])) ||
            (positive(c, ['leaf']) && positive(c, ['make']) && !positive(c, ['soil'])),
        ),
      restated: clauses.some((c) => soilFood(c) && positive(c, ['food', 'make'])),
    };
  },
  evaporation(clauses) {
    return {
      counter: clauses.some(
        (c) =>
          denied(c, ['disappear']) ||
          positive(c, ['vapour', 'evaporate']) ||
          (positive(c, ['air']) && positive(c, ['go', 'become'])) ||
          positive(c, ['rain']),
      ),
      restated: clauses.some((c) => positive(c, ['disappear'])),
    };
  },
  friction(clauses, ideas, pack) {
    const judged = clauses.map((c) => judgeRoughness(c, pack, 'teach'));
    return {
      counter: judged.some((j) => j.support && !j.contradict),
      restated: judged.some((j) => j.contradict && !j.support) && !clauses.some((c) => c.negated.size),
    };
  },
};

function judgeMistake(text, clauses, ideas, conceptId, pack) {
  // A wrong maker or "sunlight is bad" is no counter-fact about leaves.
  const facts =
    conceptId === 'leaves'
      ? clauses.filter((c) => !wrongMaker(c) && !(positive(c, ['sun']) && positive(c, ['useless'])))
      : clauses;
  const clean = ` ${normalizeText(text, pack)} `;
  const unsure = hasPhrase(clean, pack.rules.unsure, pack);
  const { agree, refuse } = votes(clauses, pack);
  const { counter, restated } = MISTAKES[conceptId](facts, ideas, pack);
  let caught = 'unclear';
  if (!unsure) {
    if (agree && refuse) caught = 'unclear';
    else if (refuse) caught = restated && !counter ? 'unclear' : 'yes';
    else if (agree) caught = counter ? 'unclear' : 'no';
    else if (counter && !restated) caught = 'yes';
    else if (restated && !counter) caught = 'no';
  }
  // A reason counts only when it states a correct counter-fact.
  return { caught, reason: !unsure && !restated && counter };
}

/** Judge an answer to one of Rohan's rotating mistakes (packs with wrong-idea data). */
function judgePlanted(clauses, { facts, target, found, unsure, ideas, concept, pack }) {
  const roughness = (c) => judgeRoughness(c, pack, 'teach');
  // The first mistake of each lesson also keeps its older, broader counter-facts.
  const classic = target === PLANTED[concept][0] && MISTAKES[concept](facts, ideas, pack).counter;
  const counter = !unsure && !found.length && (classic || correctsIt(facts, concept, target, pack, roughness));
  const { agree, refuse } = votes(clauses, pack);
  let caught = 'unclear';
  if (!unsure) {
    // Repeating the mistake, or swapping it for another one, is not catching it.
    if (found.length) caught = 'no';
    else if (agree && refuse) caught = 'unclear';
    else if (refuse) caught = 'yes';
    else if (agree) caught = counter ? 'unclear' : 'no';
    else if (counter) caught = 'yes';
  }
  return { caught, reason: counter };
}

/** The things the child has correctly talked about, for Rohan's drawing. */
function drawable(clauses, ideas, concept, spoiled) {
  const said = (...keys) => clauses.some((c) => positive(c, keys));
  const idea = (id) => ideas.find((i) => i.id === id);
  const got = (id) => idea(id).status === 'present';
  const part = (name) => (idea('L3').parts || []).includes(name);
  const items = {
    leaves: () => [
      said('leaf', 'plant') && !spoiled.size && 'leaf',
      got('L1') && 'food',
      got('L2') && 'sun',
      part('water') && 'water',
      part('air') && 'air',
    ],
    evaporation: () => [
      said('cloth') && !spoiled.size && 'cloth',
      got('E1') && 'vapour',
      got('E2') && 'rise',
      got('E3') && said('heat') && 'heat',
      got('E3') && said('wind') && 'wind',
    ],
    friction: () => [
      said('coin') && !spoiled.size && 'coin',
      got('F1') && 'surface',
      got('F2') && 'brake',
      got('F3') && said('rough') && 'rough',
      got('F3') && said('smooth') && 'smooth',
    ],
  };
  return items[concept]().filter(Boolean);
}

export function isDistress(text, pack) {
  const clauses = toClauses(text, { ...pack, rules: { ...pack.rules, clauseBreakers: [] } });
  const phrases = compilePhrases(pack, 'distress', pack.rules.distress);
  return clauses.some((c) => findPhrases(c.tokens, phrases, pack.match).length > 0) || reportsHarm(text, pack);
}

/**
 * @param {string} text what the child said
 * @param {{pack: object, concept: string, step?: 'teach'|'followup'|'mistake'|'why', ideaId?: string}} context
 */
export function evaluate(text, { pack, concept, step = 'teach', ideaId, target }) {
  const spec = CONCEPTS[concept];
  const rejecting = step === 'mistake' || step === 'why' || step === 'fix';
  const clauses = analyse(text, pack, { rejecting });
  // Questions and doubts earn nothing.
  const statements = clauses.filter((c) => !c.question && !c.unsure);
  const knows = Boolean(pack.misconceptions);
  const roughness = (c) => judgeRoughness(c, pack, 'teach');
  // "... ye jhooth hai", "... is wrong": while teaching, the child is denying the claim.
  const denied = !rejecting && hasPhrase(` ${normalizeText(text, pack)} `, pack.rules.denial, pack);
  const wrong = knows && !denied ? findMisconceptions(statements, concept, pack, roughness) : [];
  // At a mistake step "it is wrong that plants eat soil" repeats the words only to refuse them.
  const refusal = hasPhrase(` ${normalizeText(text, pack)} `, pack.rules.denial, pack);
  const found = rejecting && refusal ? [] : wrong;
  const spoiled = new Set(found.flatMap((m) => spoiledBy(concept, m.id)));
  const ideas = spec.ideas.map((idea) => {
    // Only the idea Rohan asked about borrows context from the question.
    const ideaStep = step === 'followup' && idea.id === ideaId ? 'followup' : 'teach';
    const judged = judgeIdea(statements, idea, pack, ideaStep);
    // A sentence with a wrong idea earns no star for the claim that idea spoils.
    const bad = spoiled.has(idea.id);
    if (!bad && (!denied || judged.status === 'missing')) return judged;
    return { ...judged, status: 'missing', quote: '', contradicted: true, ...(idea.parts ? { parts: [] } : {}) };
  });
  const result = {
    ideas,
    mistake_caught: 'unclear',
    reason_given: false,
    off_topic: false,
    unsafe: isDistress(text, pack),
    source: 'local',
  };
  if (knows) {
    const unsure = clauses.some((c) => c.unsure);
    result.misconceptions = found.map((m) => ({ id: m.id, quote: quoteOf(m.clause) }));
    result.unsure = unsure;
    result.corrects = Boolean(target) && !unsure && !found.length && correctsIt(statements, concept, target, pack, roughness);
    result.draw = drawable(statements, ideas, concept, spoiled);
  }
  const relevant = clauses.some((c) => indexesOf(c, spec.relevant).length);
  if (rejecting) {
    const planted = target || (knows ? PLANTED[concept][0] : null);
    const mistake = knows
      ? judgePlanted(clauses, {
          facts: concept === 'leaves' ? statements.filter((c) => !wrongMaker(c) && !(positive(c, ['sun']) && positive(c, ['useless']))) : statements,
          target: planted,
          found,
          unsure: result.unsure,
          ideas,
          concept,
          pack,
        })
      : judgeMistake(text, statements, ideas, concept, pack);
    result.mistake_caught = mistake.caught;
    result.reason_given = mistake.reason;
    const { agree, refuse } = votes(clauses, pack);
    result.off_topic = !relevant && !agree && !refuse;
  } else {
    result.off_topic = !relevant && !found.length && ideas.every((i) => i.status === 'missing' && !i.contradicted);
  }
  if (result.unsafe) {
    result.ideas = ideas.map((i) => ({ ...i, status: 'missing', quote: '' }));
    result.mistake_caught = 'unclear';
    result.reason_given = false;
    if (knows) Object.assign(result, { misconceptions: [], corrects: false, draw: [] });
  }
  return result;
}

/** Yes/no for read-back confirmation. Returns 'yes', 'no' or null. */
export function readYesNo(text, pack) {
  const clauses = toClauses(text, { ...pack, rules: { ...pack.rules, clauseBreakers: [] } });
  const { agree, refuse } = votes(clauses, pack);
  if (agree === refuse) return null;
  return agree ? 'yes' : 'no';
}

/** Combine the answers of one lesson, in order, into one verdict per idea. */
export function mergeIdeas(conceptId, results) {
  return CONCEPTS[conceptId].ideas.map((idea) => {
    let status = 'missing';
    let quotes = [];
    let parts = new Set();
    let from = [];
    results.forEach((result, index) => {
      const found = result?.ideas.find((i) => i.id === idea.id);
      if (!found) return;
      if (found.contradicted) {
        status = 'missing';
        quotes = [];
        parts = new Set();
        from = [];
      } else if (found.status === 'present' && status !== 'present') {
        status = 'present';
        quotes = [found.quote];
        from = [index];
      } else if (found.status === 'partial' && status !== 'present') {
        const before = parts.size;
        (found.parts || []).forEach((p) => parts.add(p));
        if (parts.size > before) {
          quotes.push(found.quote);
          from.push(index);
        }
        status = idea.parts && parts.size === Object.keys(idea.parts).length ? 'present' : 'partial';
      }
    });
    return { id: idea.id, status, quote: quotes.join(' … '), from };
  });
}
