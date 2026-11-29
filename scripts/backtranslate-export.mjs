// Writes every spoken/on-screen line of a language pack under neutral ids, so a
// reviewer can back-translate without seeing the English or the key names.
// Usage: node scripts/backtranslate-export.mjs bn-IN out.json keys.json
import fs from 'node:fs';
const [code, out, keys] = process.argv.slice(2);
const { default: pack } = await import(`../shared/lang/${code}/index.js`);
const lines = [];
const walk = (value, path) =>
  typeof value === 'string' ? lines.push([path, value]) : Object.entries(value).forEach(([k, v]) => walk(v, `${path}.${k}`));
walk(pack.strings, 'strings');
walk(pack.concepts, 'concepts');
walk(pack.samples, 'samples');
const id = (i) => `s${String(i + 1).padStart(3, '0')}`;
fs.writeFileSync(out, JSON.stringify(Object.fromEntries(lines.map(([, v], i) => [id(i), v])), null, 1));
fs.writeFileSync(keys, JSON.stringify(Object.fromEntries(lines.map(([k], i) => [id(i), k])), null, 1));
console.log(`${lines.length} lines`);
