// Chooses the checker: the server's AI mode when it is on, else the local rules.
import { evaluate } from '../../shared/checker/evaluate.js';

let health = null;

export function serverMode() {
  health ||= fetch('/api/health')
    .then((r) => r.json())
    .then((h) => h.mode)
    .catch(() => {
      health = null;
      return 'local';
    });
  return health;
}

export async function check(text, { pack, concept, step, ideaId, target }) {
  const local = evaluate(text, { pack, concept, step, ideaId, target });
  if ((await serverMode()) !== 'llm' || local.unsafe) return local;
  try {
    const response = await fetch('/api/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang: pack.code, concept, step, ideaId, target }),
      signal: AbortSignal.timeout(9500),
    });
    if (!response.ok) throw new Error(String(response.status));
    return await response.json();
  } catch {
    return { ...local, fallback: true };
  }
}

/** Does the built-in checker find anything at all in these words? */
export function matches(text, { pack, concept, step, ideaId, target }) {
  const result = evaluate(text, { pack, concept, step, ideaId, target });
  if (result.unsafe || result.unsure || result.misconceptions?.length) return true;
  if (step === 'mistake') return result.mistake_caught !== 'unclear';
  if (step === 'why') return result.reason_given;
  if (step === 'fix') return result.corrects;
  return result.ideas.some((i) => i.status !== 'missing' || i.contradicted);
}

/** Is the meaning unclear enough that we should read the words back first? */
export function unclear(result, step) {
  // A wrong idea or "I don't know" is understood well enough to answer straight away.
  if (result.misconceptions?.length || result.unsure) return false;
  if (result.off_topic) return false;
  if (step === 'fix') return !result.corrects;
  if (step === 'mistake') return result.mistake_caught === 'unclear';
  if (step === 'why') return !result.reason_given;
  return result.ideas.every((i) => i.status === 'missing' && !i.contradicted);
}
