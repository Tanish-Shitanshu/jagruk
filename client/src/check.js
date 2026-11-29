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

export async function check(text, { pack, concept, step, ideaId }) {
  const local = evaluate(text, { pack, concept, step, ideaId });
  if ((await serverMode()) !== 'llm' || local.unsafe) return local;
  try {
    const response = await fetch('/api/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang: pack.code, concept, step, ideaId }),
      signal: AbortSignal.timeout(9500),
    });
    if (!response.ok) throw new Error(String(response.status));
    return await response.json();
  } catch {
    return { ...local, fallback: true };
  }
}

/** Is the meaning unclear enough that we should read the words back first? */
export function unclear(result, step) {
  if (result.off_topic) return false;
  if (step === 'mistake') return result.mistake_caught === 'unclear';
  if (step === 'why') return !result.reason_given;
  return result.ideas.every((i) => i.status === 'missing' && !i.contradicted);
}
