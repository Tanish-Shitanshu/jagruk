// Text normalisation, tokenising and term matching. Everything language-specific
// comes from the active language pack; nothing here knows which language it is.
// We never use \b or \w: they do not understand Indian scripts.

const WORD = /[\p{L}\p{M}\p{N}'’‘`‌‍]+/gu;
const SENTENCE_END = /[.!?।॥;\n]/;

export function normalizeWord(word, pack) {
  let out = word.normalize('NFC').toLowerCase().replace(/['’‘`‌‍]/g, '');
  const rules = pack.rules.normalize || {};
  // Optional per-pack mark handling (used by the Devanagari packs only).
  for (const mark of rules.strip || []) out = out.split(mark).join('');
  for (const [from, to] of Object.entries(rules.map || {})) out = out.split(from).join(to);
  return out;
}

export function normalizeText(text, pack) {
  return (String(text).normalize('NFC').match(WORD) || [])
    .map((w) => normalizeWord(w, pack))
    .filter(Boolean)
    .join(' ');
}

/** Split text into clauses of tokens, remembering where each token sat in the original. */
export function toClauses(text, pack) {
  const source = String(text).normalize('NFC');
  const breakers = wordSet(pack, 'clauseBreakers');
  const clauses = [];
  let current = [];
  let previousEnd = 0;
  const flush = () => {
    if (current.length) clauses.push({ tokens: current, source });
    current = [];
  };
  for (const found of source.matchAll(WORD)) {
    const norm = normalizeWord(found[0], pack);
    if (!norm) continue;
    const gap = source.slice(previousEnd, found.index);
    if (SENTENCE_END.test(gap)) flush();
    if (/,/.test(gap) && current.length) current[current.length - 1].comma = true;
    previousEnd = found.index + found[0].length;
    if (breakers.has(norm)) {
      flush();
      continue;
    }
    current.push({ norm, start: found.index, end: previousEnd });
  }
  flush();
  return clauses;
}

export function quoteOf(clause) {
  const { tokens, source } = clause;
  return source.slice(tokens[0].start, tokens[tokens.length - 1].end);
}

const cache = new WeakMap();

function compiled(pack) {
  if (!cache.has(pack)) cache.set(pack, { sets: new Map(), phrases: new Map() });
  return cache.get(pack);
}

/** A normalised Set for a flat word list in pack.rules. */
export function wordSet(pack, name) {
  const store = compiled(pack).sets;
  if (!store.has(name)) {
    store.set(name, new Set((pack.rules[name] || []).map((w) => normalizeText(w, pack))));
  }
  return store.get(name);
}

/** Terms may be phrases. A leading "=" forces whole-token matching in stem packs. */
export function compilePhrases(pack, key, list) {
  const store = compiled(pack).phrases;
  if (!store.has(key)) {
    store.set(
      key,
      (list || [])
        .map((term) => {
          const exact = term.startsWith('=');
          const words = normalizeText(exact ? term.slice(1) : term, pack).split(' ').filter(Boolean);
          return { words, exact };
        })
        .filter((p) => p.words.length),
    );
  }
  return store.get(key);
}

/** Find every occurrence of any phrase. Returns [{from, to}] token index ranges. */
export function findPhrases(tokens, phrases, mode) {
  const hits = [];
  for (let i = 0; i < tokens.length; i += 1) {
    let longest = -1;
    for (const { words, exact } of phrases) {
      if (i + words.length > tokens.length) continue;
      const ok = words.every((w, k) => {
        const t = tokens[i + k].norm;
        return mode === 'stem' && !exact ? t.startsWith(w) : t === w;
      });
      if (ok) longest = Math.max(longest, i + words.length - 1);
    }
    if (longest >= 0) hits.push({ from: i, to: longest });
  }
  return hits;
}
