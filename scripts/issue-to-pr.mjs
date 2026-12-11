// Invio dal browser: l'issue «Nuovo simbolo» contiene i simboli incollati dall'app (JSON). Questo script
// li scrive in symbols/, li controlla e prepara il messaggio; il flusso issue-to-pr.yml apre la pull request.
// Uscita: out/files.txt (file scritti), out/report.md (esito), codice 1 se c'è un problema.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { canonicalHash, dirOfCategory, fileText, safeName, symbolProblems, LICENSE_ID } from './lib.mjs';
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

// Dichiarazione: la casella deve essere spuntata
const declared = /-\s*\[x\]\s*(Dichiaro|I declare)/i.test(body);
if (!declared) done('❌ Manca la dichiarazione dell\'autore: modifica l\'issue e spunta la casella. · The author declaration is missing: edit the issue and tick the box.');

const m = body.match(/```(?:json)?\s*\n([\s\S]*?)\n```/) ?? body.match(/(\{[\s\S]*\})/);
if (!m) done('❌ Non trovo i simboli: incolla il testo copiato dall\'app nel campo «Simboli». · Symbols not found: paste the text copied from the app into the «Symbols» field.');
let data;
try { data = JSON.parse(m[1]); } catch (e) { done(`❌ Testo non valido: ${e.message}`); }
const list = Array.isArray(data) ? data : data.format === 'openwiring-share' ? data.symbols : [data];
if (!Array.isArray(list) || !list.length || list.length > 50) done('❌ Da 1 a 50 simboli per invio. · From 1 to 50 symbols per submission.');

const existing = new Map(validateAll().symbols.map(s => [s.sym.id, s.rel]));
const taken = new Set(listFiles().map(r => r.toLowerCase()));
const files = [], problems = [];
for (const raw of list) {
  const { category, ...sym } = raw ?? {};
  sym.format = 'elettrocad-simbolo';
  sym.version = 1;
  if (typeof sym.id !== 'string' || !sym.id.startsWith('comm:')) sym.id = `comm:${canonicalHash(sym)}`;
  sym.community = {
    author: String(sym.community?.author || issue.user.login).slice(0, 80),
    github: issue.user.login,
    license: LICENSE_ID,
    declaration: true,
    issue: issue.number,
  };
  let rel = existing.get(sym.id);
  if (!rel) {
    const dir = `symbols/${dirOfCategory(category)}`;
    const base = safeName(sym.name ?? 'simbolo');
    for (let n = 1; ; n++) { rel = `${dir}/${base}${n > 1 ? ` (${n})` : ''}.ecsym`; if (!taken.has(rel.toLowerCase())) break; }
  }
  taken.add(rel.toLowerCase());
  const text = fileText(sym);
  const p = symbolProblems(rel, text);
  if (p.length) { problems.push(...p.map(x => `\`${sym.name ?? rel}\`: ${x}`)); continue; }
  mkdirSync(join(ROOT, dirname(rel)), { recursive: true });
  writeFileSync(join(ROOT, rel), text);
  files.push(rel);
}
// Doppioni e id ripetuti su tutta la libreria, con i file nuovi
const all = validateAll();
problems.push(...all.problems.filter(p => files.some(f => p.includes(f))));
if (problems.length) done(`❌ ${problems.length} problemi · problems:\n\n${problems.map(p => `- ${p}`).join('\n')}`);
done(`✅ ${files.length} simboli pronti · symbols ready:\n\n${files.map(f => `- \`${f}\`${existsSync(join(ROOT, f)) && [...existing.values()].includes(f) ? ' (aggiornamento · update)' : ''}`).join('\n')}`, files);
