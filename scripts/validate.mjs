// Controlla tutta la libreria: simboli (symbols/), cartigli (titleblocks/) e articoli (parts/): formato,
// licenza, dichiarazione, provenienza, id unici, doppioni, simboli collegati agli articoli.
// node scripts/validate.mjs [--report file.md]  → codice di uscita 1 se c'è un problema
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { canonicalHash, fileProblems, KINDS, kindOfRel } from './lib.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
function walk(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if (n !== '.gitkeep') out.push(relative(ROOT, p).split('\\').join('/'));
  }
  return out;
}
/** File della libreria (di una cartella o di tutte) */
export const listFiles = kind => (kind ? [KINDS[kind].dir] : Object.values(KINDS).map(k => k.dir)).flatMap(d => walk(join(ROOT, d))).sort();

export function validateAll() {
  const problems = [], ids = new Map(), hashes = new Map(), partKeys = new Map();
  const lists = { symbols: [], titleblocks: [], parts: [] };
  for (const rel of listFiles()) {
    const text = readFileSync(join(ROOT, rel), 'utf8');
    const p = fileProblems(rel, text);
    if (p.length) { problems.push(...p.map(x => `\`${rel}\`: ${x}`)); continue; }
    const kind = kindOfRel(rel), data = JSON.parse(text), h = canonicalHash(data);
    if (ids.has(data.id)) problems.push(`\`${rel}\`: id ${data.id} già usato da \`${ids.get(data.id)}\``);
    ids.set(data.id, rel);
    const hk = `${kind}|${h}`;
    if (hashes.has(hk)) problems.push(`\`${rel}\`: uguale a \`${hashes.get(hk)}\` (doppione)`);
    hashes.set(hk, rel);
    if (kind === 'parts') {
      const key = `${(data.manufacturer ?? '').trim().toLowerCase()}|${data.partNr.trim().toLowerCase()}`;
      if (partKeys.has(key)) problems.push(`\`${rel}\`: stesso produttore e codice di \`${partKeys.get(key)}\``);
      partKeys.set(key, rel);
    }
    lists[kind].push({ rel, data, h, sym: data });
  }
  // Articoli collegati a un simbolo della comunità: il simbolo deve esserci
  const symIds = new Set(lists.symbols.map(s => s.data.id));
  for (const p of lists.parts) if (p.data.symbolId?.startsWith('comm:') && !symIds.has(p.data.symbolId)) problems.push(`\`${p.rel}\`: il simbolo collegato ${p.data.symbolId} non è nella libreria`);
  return { problems, ...lists };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { problems, symbols, titleblocks, parts } = validateAll();
  const report = problems.length
    ? `### ❌ ${problems.length} problemi\n\n${problems.map(p => `- ${p}`).join('\n')}\n`
    : `### ✅ ${symbols.length} simboli, ${titleblocks.length} cartigli e ${parts.length} articoli validi\n`;
  console.log(report);
  const i = process.argv.indexOf('--report');
  if (i > 0) writeFileSync(process.argv[i + 1], report);
  process.exit(problems.length ? 1 : 0);
}
