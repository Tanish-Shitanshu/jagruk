// An AI model's answer is never trusted as it is. It must match the shape, its
// quotes must be the child's own words, and the local negation check can veto it.
import { CONCEPTS } from './checker/concepts.js';
import { normalizeText } from './checker/text.js';

const STATUS = new Set(['present', 'partial', 'missing']);
const CAUGHT = new Set(['yes', 'no', 'unclear']);

/** Returns a clean result object, or null if the model broke the contract. */
export function parseModelJson(raw, concept) {
  let data;
  try {
    const text = String(raw).trim().replace(/^```(?:json)?\s*|\s*```$/g, '');
    data = JSON.parse(text);
  } catch {
    return null;
  }
  const wanted = CONCEPTS[concept].ideas.map((i) => i.id);
  if (!data || !Array.isArray(data.ideas) || data.ideas.length !== wanted.length) return null;
  const ideas = [];
  for (const id of wanted) {
    const found = data.ideas.find((i) => i && i.id === id);
    if (!found || !STATUS.has(found.status) || typeof found.quote !== 'string') return null;
    ideas.push({ id, status: found.status, quote: found.quote.slice(0, 600) });
  }
  if (!CAUGHT.has(data.mistake_caught)) return null;
  for (const flag of ['reason_given', 'off_topic', 'unsafe']) if (typeof data[flag] !== 'boolean') return null;
  return {
    ideas,
    mistake_caught: data.mistake_caught,
    reason_given: data.reason_given,
    off_topic: data.off_topic,
    unsafe: data.unsafe,
    source: 'llm',
  };
}

export function applyGuards(model, local, text, pack) {
  const words = ` ${normalizeText(text, pack)} `;
  const ideas = model.ideas.map((idea) => {
    const own = local.ideas.find((i) => i.id === idea.id);
    if (local.unsure) return { ...idea, status: 'missing', quote: '', contradicted: false };
    if (own.contradicted) return { ...idea, status: 'missing', quote: '', contradicted: true };
    const quote = normalizeText(idea.quote, pack);
    if (idea.status === 'missing' || !quote || !words.includes(` ${quote} `)) {
      return { ...idea, status: 'missing', quote: '', contradicted: false };
    }
    // For two-part ideas, keep the local parts so partial answers can combine.
    return { ...idea, contradicted: false, ...(own.parts ? { parts: own.parts } : {}) };
  });
  const unsafe = model.unsafe || local.unsafe;
  const disagrees = model.mistake_caught === 'yes' && local.mistake_caught === 'no';
  // Wrong ideas, doubt, corrections and the drawing always come from the built-in check.
  const { misconceptions, unsure, corrects, draw } = local;
  const knows = misconceptions ? { misconceptions, unsure, corrects, draw } : {};
  const vetoed = disagrees || unsure || misconceptions?.length;
  return {
    ...model,
    ...knows,
    ideas: unsafe ? ideas.map((i) => ({ ...i, status: 'missing', quote: '' })) : ideas,
    mistake_caught: misconceptions?.length ? local.mistake_caught : unsafe || vetoed ? 'unclear' : model.mistake_caught,
    reason_given: vetoed ? false : model.reason_given,
    unsafe,
  };
}
