// Controlla tutti i simboli in symbols/: formato, licenza, dichiarazione, provenienza, id e doppioni.
// node scripts/validate.mjs [--report file.md]  → codice di uscita 1 se c'è un problema
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { canonicalHash, symbolProblems } from './lib.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
export function listFiles(dir = join(ROOT, 'symbols')) {
  const out = [];
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) out.push(...listFiles(p));
    else if (n !== '.gitkeep') out.push(relative(ROOT, p).split('\\').join('/'));
  }
  return out.sort();
}

export function validateAll() {
  const problems = [], ids = new Map(), hashes = new Map(), symbols = [];
  for (const rel of listFiles()) {
    const text = readFileSync(join(ROOT, rel), 'utf8');
    const p = symbolProblems(rel, text);
    if (p.length) { problems.push(...p.map(x => `\`${rel}\`: ${x}`)); continue; }
    const s = JSON.parse(text);
    const h = canonicalHash(s);
    if (ids.has(s.id)) problems.push(`\`${rel}\`: id ${s.id} già usato da \`${ids.get(s.id)}\``);
    if (hashes.has(h)) problems.push(`\`${rel}\`: stesso disegno di \`${hashes.get(h)}\` (doppione)`);
    ids.set(s.id, rel); hashes.set(h, rel);
    symbols.push({ rel, sym: s, h });
  }
  return { problems, symbols };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { problems, symbols } = validateAll();
  const report = problems.length
    ? `### ❌ ${problems.length} problemi\n\n${problems.map(p => `- ${p}`).join('\n')}\n`
    : `### ✅ ${symbols.length} simboli validi\n`;
  console.log(report);
  const i = process.argv.indexOf('--report');
  if (i > 0) writeFileSync(process.argv[i + 1], report);
  process.exit(problems.length ? 1 : 0);
}
