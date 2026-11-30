// Express app: serves the built client and the optional evaluation API.
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluate } from '../shared/checker/evaluate.js';
import { MISCONCEPTIONS } from '../shared/checker/misconceptions.js';
import { ALL_PACKS } from '../shared/lang/index.js';
import { llmConfig, llmEvaluate, MAX_CHARS } from './llm.js';

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), '../client/dist');
const STEPS = new Set(['teach', 'followup', 'fix', 'mistake', 'why']);

function rateLimit({ max = 40, windowMs = 60000 } = {}) {
  const seen = new Map();
  return (req, res, next) => {
    const now = Date.now();
    if (seen.size > 5000) seen.clear();
    const entry = seen.get(req.ip);
    if (!entry || now - entry.start > windowMs) seen.set(req.ip, { start: now, count: 1 });
    else if ((entry.count += 1) > max) return res.status(429).json({ error: 'too many requests' });
    return next();
  };
}

export function createApp({ env = process.env, fetchImpl = fetch } = {}) {
  const app = express();
  const config = llmConfig(env);
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy':
        "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none'",
    });
    next();
  });

  app.get('/api/health', (req, res) => res.json({ ok: true, mode: config ? 'llm' : 'local' }));

  app.post('/api/evaluate', rateLimit(), express.json({ limit: '8kb' }), async (req, res) => {
    const { text, lang, concept, step = 'teach', ideaId, target } = req.body || {};
    const pack = ALL_PACKS.find((p) => p.code === lang);
    if (typeof text !== 'string' || !text.trim() || text.length > MAX_CHARS) {
      return res.status(400).json({ error: `text must be 1 to ${MAX_CHARS} characters` });
    }
    if (!pack || !Object.hasOwn(pack.concepts, concept) || !STEPS.has(step)) {
      return res.status(400).json({ error: 'unknown language, concept or step' });
    }
    if (target !== undefined && !Object.hasOwn(MISCONCEPTIONS[concept], target)) {
      return res.status(400).json({ error: 'unknown target' });
    }
    const context = { text, pack, concept, step, ideaId, target };
    const local = evaluate(text, context);
    // Distress is handled on the spot and never waits for a model.
    if (!config || local.unsafe) return res.json(local);
    try {
      return res.json(await llmEvaluate(config, context, local, fetchImpl));
    } catch (error) {
      console.warn('LLM check failed, using the built-in checker:', error.name);
      return res.json({ ...local, fallback: true });
    }
  });

  app.use('/api', (req, res) => res.status(404).json({ error: 'not found' }));

  if (fs.existsSync(DIST)) {
    app.use(express.static(DIST, { index: 'index.html', maxAge: '1h' }));
    app.use((req, res, next) => (req.method === 'GET' ? res.sendFile(path.join(DIST, 'index.html')) : next()));
  }

  // Never leak stack traces.
  app.use((error, req, res, _next) => res.status(error.status || 500).json({ error: 'bad request' }));
  return app;
}
