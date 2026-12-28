// Differenze tra due versioni della libreria (es. la base di una pull request e il ramo dell'invio), elemento
// per elemento e campo per campo: aggiunti, tolti, spostati e cambiati, con la grafica riassunta. Le stesse
// regole di src/model/itemDiff.ts dell'app, che mostra le differenze prima di installare un aggiornamento.
//   node scripts/diff.mjs <base> [<head>] [--report file.md]   (base e head: commit git; head di serie HEAD)
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { kindOfRel } from './lib.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const git = (...a) => execFileSync('git', a, { cwd: ROOT, maxBuffer: 64 << 20 }).toString();

/** Campi che non contano: dati della comunità e del file */
const SKIP = new Set(['id', 'format', 'version', 'community', 'category', 'modified', 'textDef', 'aliases', 'replaces']);
/** Elenchi lunghi: si conta quanti elementi sono cambiati */
const SUMMARY = new Set(['prims', 'pins', 'fields', 'layers']);

function stable(v) {
  if (Array.isArray(v)) return `[${v.map(stable).join(',')}]`;
  if (v && typeof v === 'object') return `{${Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => `${JSON.stringify(k)}:${stable(v[k])}`).join(',')}}`;
  return JSON.stringify(v);
}
const show = v => {
  if (v === undefined || v === null || v === '') return '—';
  if (typeof v !== 'object') return String(v);
  if (Array.isArray(v) && v.every(x => typeof x !== 'object')) return v.join(', ');
  const s = stable(v);
  return s.length > 160 ? `${s.slice(0, 157)}…` : s;
};

function walk(a, b, path, out) {
  if (stable(a) === stable(b)) return;
  const root = path.replace(/[[.].*$/, '');
  if (SUMMARY.has(root) && path === root) {
    const x = Array.isArray(a) ? a : [], y = Array.isArray(b) ? b : [];
    const xs = new Set(x.map(stable)), ys = new Set(y.map(stable));
    out.push([path, `${x.length}`, `${y.length} (+${y.filter(e => !xs.has(stable(e))).length} −${x.filter(e => !ys.has(stable(e))).length})`]);
    return;
  }
  const obj = v => !!v && typeof v === 'object';
  if (Array.isArray(a) && Array.isArray(b) && (a.some(obj) || b.some(obj))) { for (let i = 0; i < Math.max(a.length, b.length); i++) walk(a[i], b[i], `${path}[${i}]`, out); return; }
  if (obj(a) && obj(b) && !Array.isArray(a) && !Array.isArray(b)) { for (const k of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) walk(a[k], b[k], `${path}.${k}`, out); return; }
  out.push([path, show(a), show(b)]);
}

/** Differenze campo per campo da a a b: [campo, prima, dopo] */
export function diffItems(a, b) {
  const out = [];
  for (const k of [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => !SKIP.has(k)).sort()) walk(a[k], b[k], k, out);
  return out;
}

const read = (rev, rel) => { try { return JSON.parse(git('show', `${rev}:${rel}`)); } catch { return undefined; } };
const label = (rel, d) => `\`${rel}\`${d?.name || d?.partNr ? ` — ${d.name ?? d.partNr}` : ''}`;
const cell = s => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');

/** Rapporto in Markdown delle differenze tra base e head */
export function diffReport(base, head = 'HEAD', max = 200) {
  const lines = git('diff', '--name-status', '-M', `${base}...${head}`).split('\n').filter(Boolean);
  const out = [];
  let n = 0;
  for (const l of lines) {
    const [st, a, b] = l.split('\t');
    const rel = b ?? a;
    if (!kindOfRel(rel) && !kindOfRel(a)) continue;
    if (++n > max) { out.push(`\n… e altri ${lines.length - max} file · and ${lines.length - max} more files`); break; }
    if (st === 'A') { out.push(`#### ➕ ${label(rel, read(head, rel))} (nuovo · new)`); continue; }
    if (st === 'D') { out.push(`#### ➖ ${label(a, read(base, a))} (tolto · removed)`); continue; }
    const before = read(base, a), after = read(head, rel);
    const moved = st.startsWith('R') ? ` (spostato da · moved from \`${a}\`)` : '';
    if (!before || !after) { out.push(`#### ✏️ ${label(rel, after)}${moved}: JSON non valido · invalid JSON`); continue; }
    const ch = diffItems(before, after);
    out.push(`#### ✏️ ${label(rel, after)}${moved}`);
    if (before.id !== after.id) out.push(`> ⚠️ id cambiato · id changed: ${before.id} → ${after.id}`);
    // La fonte cambia a ogni commit di OpenECraft: conta solo se cambia il file
    const who = c => stable({ ...(c ?? {}), upstream: String(c?.upstream ?? '').replace(/\/blob\/[0-9a-f]{40}\//, '/blob/-/') });
    if (who(before.community) !== who(after.community)) out.push(`> autore/licenza · author/licence: ${show(before.community?.author)} ${show(before.community?.license)} → ${show(after.community?.author)} ${show(after.community?.license)}`);
    out.push(ch.length ? ['| Campo · Field | Prima · Before | Dopo · After |', '|---|---|---|', ...ch.map(r => `| ${r.map(cell).join(' | ')} |`)].join('\n') : '_nessuna differenza nei dati · no data changes_');
  }
  return n ? `### Differenze · Changes (${n})\n\n${out.join('\n\n')}\n` : '### Nessun elemento cambiato · No items changed\n';
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const i = args.indexOf('--report');
  const file = i >= 0 ? args.splice(i, 2)[1] : undefined;
  const report = diffReport(args[0] ?? 'origin/main', args[1] ?? 'HEAD');
  console.log(report);
  if (file) writeFileSync(file, report);
}
