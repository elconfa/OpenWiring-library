// Invio dal browser: l'issue «Nuovo invio» contiene simboli, cartigli e articoli incollati dall'app (JSON).
// Questo script li scrive nelle cartelle symbols/, titleblocks/ e parts/, li controlla e prepara il
// messaggio; il flusso issue-to-pr.yml apre la pull request.
// Uscita: out/files.txt (file scritti), out/report.md (esito), codice 1 se c'è un problema.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { canonicalHash, dirOfCategory, fileProblems, fileText, KINDS, safeName, LICENSE_ID } from './lib.mjs';
import { listFiles, validateAll } from './validate.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const ev = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
const issue = ev.issue;
const body = issue.body ?? '';
mkdirSync(join(ROOT, 'out'), { recursive: true });
const done = (report, files = []) => {
  writeFileSync(join(ROOT, 'out/report.md'), report);
  writeFileSync(join(ROOT, 'out/files.txt'), files.join('\n'));
  console.log(report);
  process.exit(files.length ? 0 : 1);
};

if (!/-\s*\[x\]\s*(Dichiaro|I declare)/i.test(body)) done('❌ Manca la dichiarazione dell\'autore: modifica l\'issue e spunta la casella. · The author declaration is missing: edit the issue and tick the box.');
const m = body.match(/```(?:json)?\s*\n([\s\S]*?)\n```/) ?? body.match(/(\{[\s\S]*\})/);
if (!m) done('❌ Non trovo il testo copiato dall\'app: incollalo nel campo apposito. · The text copied from the app was not found: paste it into the field.');
let data;
try { data = JSON.parse(m[1]); } catch (e) { done(`❌ Testo non valido: ${e.message}`); }
// Formato 1 (2.2.0): solo simboli; formato 2: simboli, cartigli e articoli
const lists = Array.isArray(data) ? { symbols: data } : data.format === 'openwiring-share' ? data : { symbols: [data] };
const items = Object.keys(KINDS).flatMap(k => (Array.isArray(lists[k]) ? lists[k] : []).map(x => ({ kind: k, raw: x ?? {} })));
if (!items.length || items.length > 100) done('❌ Da 1 a 100 elementi per invio. · From 1 to 100 items per submission.');

const all = validateAll();
const existing = new Map(Object.keys(KINDS).flatMap(k => all[k].map(x => [x.data.id, x.rel])));
const taken = new Set(listFiles().map(r => r.toLowerCase()));
const files = [], updates = new Set(), problems = [];
const freePath = (dir, base, ext) => { for (let n = 1; ; n++) { const rel = `${dir}/${base}${n > 1 ? ` (${n})` : ''}${ext}`; if (!taken.has(rel.toLowerCase())) return rel; } };
for (const { kind, raw } of items) {
  const { category, ...d } = raw;
  d.format = KINDS[kind].format;
  d.version = 1;
  if (typeof d.id !== 'string' || !d.id.startsWith('comm:')) d.id = `comm:${canonicalHash(d)}`;
  d.community = { author: String(d.community?.author || issue.user.login).slice(0, 80), github: issue.user.login, license: LICENSE_ID, declaration: true, issue: issue.number };
  let rel = existing.get(d.id);
  if (rel) updates.add(rel);
  else if (kind === 'symbols') rel = freePath(`symbols/${dirOfCategory(category)}`, safeName(d.name ?? 'simbolo'), '.ecsym');
  else if (kind === 'titleblocks') rel = freePath('titleblocks', safeName(d.name ?? 'cartiglio', 'cartiglio'), '.ectb');
  else rel = freePath(`parts/${safeName(d.manufacturer || 'Varie', 'Varie')}`, safeName(d.partNr ?? 'articolo', 'articolo'), '.ecpart');
  taken.add(rel.toLowerCase());
  const text = fileText(d);
  const p = fileProblems(rel, text);
  const label = d.name ?? d.partNr ?? rel;
  if (p.length) { problems.push(...p.map(x => `\`${label}\`: ${x}`)); continue; }
  mkdirSync(join(ROOT, dirname(rel)), { recursive: true });
  writeFileSync(join(ROOT, rel), text);
  files.push(rel);
}
const after = validateAll();
problems.push(...after.problems.filter(p => files.some(f => p.includes(f))));
if (problems.length) done(`❌ ${problems.length} problemi · problems:\n\n${problems.map(p => `- ${p}`).join('\n')}`);
done(`✅ ${files.length} elementi pronti · items ready:\n\n${files.map(f => `- \`${f}\`${updates.has(f) ? ' (aggiornamento · update)' : ''}`).join('\n')}`, files);
