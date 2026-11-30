// Works out which tokens of a clause are negated, using the rules in the pack.
//
// pack.rules.negators: [{ words, dir: 'after' | 'before', window, without?,
//                         backIfNext?, forwardIfNext? }]
// pack.rules.attached: [{ contains, window, without? }]  (suffix negation)
//
// Guiding rule: a false star is worse than a missed star.
import { wordSet } from './text.js';

const SUBJECT_KEYS = ['leaf', 'plant', 'water', 'vapour', 'friction'];
const RESOURCE_KEYS = ['sun', 'water', 'air', 'heat', 'wind', 'soil'];

const has = (clause, i, keys) => keys.some((k) => clause.keys[i].has(k));

function negatorRules(pack, word) {
  return (pack.rules.negators || []).filter((rule) => wordSet(rule.holder, 'words').has(word));
}

// wordSet() caches per object, so each rule gets a tiny pack-like holder once.
function prepare(pack) {
  for (const rule of pack.rules.negators || []) {
    rule.holder ||= { rules: { words: rule.words, normalize: pack.rules.normalize } };
  }
}

/** Is this token a rejection word that opens the answer ("no, leaves use sunlight")? */
function isLeadingRejection(clause, i, pack, options) {
  const leading = wordSet(pack, 'leading');
  const { tokens } = clause;
  for (let k = 0; k <= i; k += 1) if (!leading.has(tokens[k].norm)) return false;
  const next = tokens[i + 1];
  if (!next) return true;
  if (options.rejecting || tokens[i].comma) return true;
  if (leading.has(next.norm)) return true;
  if (wordSet(pack, 'leadingFollowers').has(next.norm)) return true;
  return has(clause, i + 1, ['leaf', 'plant', 'vapour', 'friction']);
}

export function negatedTokens(clause, pack, options = {}) {
  prepare(pack);
  const { tokens } = clause;
  const fillers = wordSet(pack, 'fillers');
  const copulas = wordSet(pack, 'copulas');
  const pronouns = wordSet(pack, 'pronouns');
  const dative = wordSet(pack, 'dative');
  const tags = wordSet(pack, 'tags');
  const negated = new Set();
  const found = []; // { index, rule }

  // A new subject ends a negation scope, unless it is marked as the receiver ("paudhon ko").
  const startsSubject = (i) =>
    pronouns.has(tokens[i].norm) ||
    (has(clause, i, SUBJECT_KEYS) && !(tokens[i + 1] && dative.has(tokens[i + 1].norm)));

  const forward = (from, window) => {
    let count = 0;
    let previous = -1;
    for (let i = from + 1; i < tokens.length && count < window; i += 1) {
      if (fillers.has(tokens[i].norm)) continue;
      // The object of "need / use / get" is not a new subject: "do not need water".
      const isObject = previous >= 0 && has(clause, previous, ['need', 'use']);
      if (count > 0 && !isObject && startsSubject(i)) break;
      negated.add(i);
      previous = i;
      count += 1;
    }
  };

  const backward = (from, window) => {
    let count = 0;
    for (let i = from - 1; i >= 0 && count < window; i -= 1) {
      // "... banate hain, mitti se nahi": a finished verb phrase ends the scope.
      if (copulas.has(tokens[i].norm) && count > 0) break;
      if (fillers.has(tokens[i].norm)) continue;
      if (count > 0 && startsSubject(i)) break;
      negated.add(i);
      count += 1;
    }
  };

  const nextContent = (i, limit) => {
    const out = [];
    for (let k = i + 1; k < tokens.length && out.length < limit; k += 1) {
      if (!fillers.has(tokens[k].norm)) out.push(k);
    }
    return out;
  };

  tokens.forEach((token, i) => {
    const rules = negatorRules(pack, token.norm);
    if (!rules.length) return;
    if (tags.has(token.norm) && i === tokens.length - 1) return;
    if (isLeadingRejection(clause, i, pack, options)) return;
    for (const rule of rules) {
      found.push({ index: i, rule });
      if (rule.dir === 'after') {
        // "dhoop ke bina" puts the denied thing before the negator, not after it.
        if (rule.backIfPrev?.includes(tokens[i - 1]?.norm)) backward(i, 1);
        else forward(i, rule.window);
        const passive = wordSet(pack, 'passiveNeed');
        if (rule.backIfNext && nextContent(i, 2).some((k) => passive.has(tokens[k].norm))) {
          backward(i, 3);
        }
      } else {
        backward(i, rule.window);
        // "nahi chahiye dhoop", "nahi banate khana": the verb follows the negator.
        const [k] = nextContent(i, 1);
        if (rule.forwardIfNext && k !== undefined && has(clause, k, ['need', 'make', 'become', 'stop', 'dry'])) {
          forward(i, 3);
        }
      }
    }
  });

  // Negation glued to a word (Tamil, Telugu, Marathi, Bengali packs).
  tokens.forEach((token, i) => {
    for (const rule of pack.rules.attached || []) {
      if (!token.norm.includes(rule.contains)) continue;
      found.push({ index: i, rule });
      negated.add(i);
      backward(i, rule.window);
    }
  });

  // "without X" plus a second negator is a positive claim of need:
  // "plants cannot make food without sunlight".
  const withouts = found.filter((f) => f.rule.without);
  if (withouts.length) {
    const ability = wordSet(pack, 'ability');
    const strong = wordSet(pack, 'cannot');
    const needs = (k) => tokens[k] && has(clause, k, ['need']);
    const second = found.some((f) => {
      if (f.rule.without || withouts.some((w) => w.index === f.index)) return false;
      const near = [-2, -1, 1, 2].map((d) => f.index + d).filter((k) => tokens[k]);
      if (near.some(needs)) return false;
      if (strong.has(tokens[f.index].norm)) return true;
      // It must deny the making itself ("nahi bana sakte"), not a noun ("..., mitti nahi").
      const beside = [-1, 1].map((step) => {
        let k = f.index + step;
        while (tokens[k] && fillers.has(tokens[k].norm)) k += step;
        return k;
      });
      return [f.index, ...beside].some((k) => tokens[k] && (ability.has(tokens[k].norm) || has(clause, k, ['make'])));
    });
    if (second) return { negated: new Set(), positiveNeed: true };
  }

  // If "need" itself is denied, deny the resources it refers to.
  let start = 0;
  tokens.forEach((_, n) => {
    if (!clause.keys[n].has('need')) return;
    if (negated.has(n)) {
      for (let i = start; i < n; i += 1) if (has(clause, i, RESOURCE_KEYS)) negated.add(i);
    }
    start = n + 1;
  });

  return { negated, positiveNeed: false };
}
