// Articoli dei cataloghi di OpenECraft (github.com/nilres/OpenECraft, crates/openecraft-parts/catalogs) e simboli
// della loro libreria (crates/openecraft-model/library/<norma>/symbol), licenza MIT o Apache-2.0, in parts/ e in
// symbols/OpenECraft/<norma>/<categoria>/, con la licenza e la fonte esatta di ogni file (community.upstream):
// così l'app li trova nella libreria della comunità insieme a quelli degli utenti.
//   node scripts/import-openecraft.mjs <cartella del repository OpenECraft> <commit>
// I simboli si convertono con scripts/oec-symbols.mjs, generato da src/io/openecraftSymbolsCore.ts dell'app.
// Un articolo degli utenti con lo stesso produttore e codice, o numero d'ordine, di uno di OpenECraft si toglie: vale
// quello di OpenECraft (scelta del 31/12/2026). Gli articoli importati prima e spariti dai cataloghi si tolgono. Il flusso openecraft.yml lo fa ogni settimana.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileProblems, fileText, safeName, PART_FIELDS, OEC_EXTRA_BLOCKED } from './lib.mjs';
import { partFromOecItem } from './oec-item.mjs';
import { listFiles } from './validate.mjs';
import { isOpenEcraftSymbol, symbolFromOpenEcraft, OEC_CATEGORIES, OEC_STANDARDS } from './oec-symbols.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
export const UPSTREAM = 'https://github.com/nilres/OpenECraft';
const AUTHOR = 'OpenECraft contributors';

const https = u => typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/i.test(u) && u.length <= 500;
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.json') ? [p] : []; });

/**
 * Articolo .ecpart da un file di articolo di OpenECraft, con la stessa traduzione dell'app (scripts/oec-item.mjs,
 * da src/io/oecItem.ts): tutti i campi che la libreria ammette, così l'articolo torna identico in OpenECraft.
 * La descrizione è quella inglese; le altre lingue restano in descriptions.
 */
export function toEcpart(item, cat, partLinks, upstream) {
  const part = partFromOecItem(item, { catalogLinks: partLinks, maker: cat.manufacturer, lang: 'en' });
  const p = { format: 'openwiring-articolo', version: 1, id: `comm:oec-${createHash('sha256').update(item.number).digest('hex').slice(0, 16)}` };
  for (const k of PART_FIELDS) if (!['format', 'version', 'id', 'source', 'community'].includes(k) && part[k] !== undefined) p[k] = part[k];
  p.partNr = p.partNr.trim();
  if (p.docs) { p.docs = p.docs.filter(d => https(d.path)).slice(0, 10); if (!p.docs.length) delete p.docs; }
  if (p.oecExtra) { for (const k of OEC_EXTRA_BLOCKED) delete p.oecExtra[k]; if (!Object.keys(p.oecExtra).length) delete p.oecExtra; }
  p.community = { author: AUTHOR, license: 'Apache-2.0', upstream };
  return p;
}

/** Stesso contenuto a parte il commit nella fonte: il file resta com'è (niente differenze a ogni commit di OpenECraft) */
const sameButCommit = (oldText, newText) => oldText.replace(/\/blob\/[0-9a-f]{40}\//g, '/blob/-/') === newText.replace(/\/blob\/[0-9a-f]{40}\//g, '/blob/-/');
const writeIfChanged = (rel, t) => {
  const file = join(ROOT, rel);
  if (existsSync(file) && sameButCommit(readFileSync(file, 'utf8'), t)) return;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, t);
};

export function importOpenEcraft(dir, commit) {
  const users = new Map(), ours = new Map(), folders = new Map();
  // Articoli degli utenti: per codice e per costruttore e numero d'ordine (SCH.A9F79325 e SE.A9F79325 sono lo stesso).
  // Costruttore e codici senza accenti, spazi e segni: «Weidmuller» è «Weidmüller», 3RV29011E è 3RV2901-1E
  const k = v => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const keys = d => [`${k(d.manufacturer)}|${k(d.partNr)}`, ...(k(d.orderNr) ? [`${k(d.manufacturer)}|#${k(d.orderNr)}`] : [])];
  // Anche per tipo (nei cataloghi di OpenECraft è unico per produttore): ABB.S203M-C10 è ABB.2CDS273001R0104, che ha
  // tipo S203M-C10; dagli utenti conta anche il numero d'ordine, che a volte è il tipo
  const typeKey = (m, t) => (k(t) ? [`${k(m)}|t:${k(t)}`] : []);
  const userKeys = d => [...keys(d), ...typeKey(d.manufacturer, d.typeNr), ...typeKey(d.manufacturer, d.orderNr)];
  const oecKeys = d => [...keys(d), ...typeKey(d.manufacturer, d.typeNr)];
  for (const rel of listFiles('parts')) {
    const d = JSON.parse(readFileSync(join(ROOT, rel), 'utf8'));
    if (d.community?.upstream?.startsWith(`${UPSTREAM}/`)) ours.set(rel, d); else for (const k of userKeys(d)) users.set(k, { rel, d });
    const f = rel.split('/')[1];
    folders.set(f.toLowerCase(), f);
  }
  const written = new Set(), skipped = [], problems = [], replaced = new Map();
  const seenNr = new Set(); // codici (minuscoli) già importati
  for (const id of readdirSync(dir).filter(n => existsSync(join(dir, n, 'catalog.json'))).sort()) {
    const head = JSON.parse(readFileSync(join(dir, id, 'catalog.json'), 'utf8'));
    const cat = head.catalog ?? {}, partLinks = head.part_links ?? [];
    for (const file of walk(join(dir, id, 'parts')).sort()) {
      const env = JSON.parse(readFileSync(file, 'utf8'));
      const item = env?.item;
      if (env?.kind !== 'part' || typeof item?.number !== 'string' || !item.number.trim()) continue;
      const upstream = `${UPSTREAM}/blob/${commit}/crates/openecraft-parts/catalogs/${id}/${relative(join(dir, id), file).split('\\').join('/')}`.replace(/ /g, '%20');
      let p = toEcpart(item, cat, partLinks, upstream);
      // Lo stesso articolo scritto da un utente: resta quello di OpenECraft
      const user = oecKeys(p).map(key => users.get(key)).find(Boolean);
      const m = safeName(p.manufacturer || 'Varie', 'Varie');
      const folder = folders.get(m.toLowerCase()) ?? m;
      folders.set(folder.toLowerCase(), folder);
      // Lo stesso codice due volte è un doppione e si salta. safeName può però dare lo stesso nome a codici diversi
      // («A/B» e «A-B» → «A-B»): il secondo prende il nome con le prime cifre dell'hash del codice, così non si perde
      const nr = p.partNr.toLowerCase();
      if (seenNr.has(nr)) { skipped.push(p.partNr); continue; }
      seenNr.add(nr);
      let rel = `parts/${folder}/${safeName(p.partNr, 'articolo')}.ecpart`;
      if (written.has(rel.toLowerCase())) rel = `parts/${folder}/${safeName(`${p.partNr} (${createHash('sha256').update(p.partNr).digest('hex').slice(0, 8)})`, 'articolo')}.ecpart`;
      if (written.has(rel.toLowerCase())) { problems.push(`${rel}: nome già usato da un altro articolo`); continue; }
      // Simbolo e set (collegamenti ad altri file della libreria) che OpenECraft non ha: dall'articolo dell'utente
      // sostituito o dalla versione precedente di questo file, così restano anche agli aggiornamenti successivi
      const from = user?.d ?? ours.get(rel);
      if (from && ['symbolId', 'kit'].some(f => from[f] !== undefined && p[f] === undefined)) {
        const add = { symbolId: p.symbolId ?? from.symbolId, kit: p.kit ?? from.kit };
        p = Object.fromEntries(Object.keys({ ...Object.fromEntries(PART_FIELDS.map(f => [f, 1])), ...p })
          .map(f => [f, f in add ? add[f] : p[f]]).filter(([, v]) => v !== undefined));
      }
      const t = fileText(p);
      const pr = fileProblems(rel, t);
      if (pr.length) { problems.push(`${rel}: ${pr.join('; ')}`); continue; }
      writeIfChanged(rel, t);
      written.add(rel.toLowerCase());
      if (user && !replaced.has(user.rel)) replaced.set(user.rel, { from: user.d.partNr, to: p.partNr });
    }
  }
  // Importati prima e non più nei cataloghi (o passati agli articoli degli utenti): si tolgono
  const removed = [...ours.keys()].filter(rel => !written.has(rel.toLowerCase()));
  for (const rel of removed) rmSync(join(ROOT, rel));
  // Articoli degli utenti sostituiti (se non è lo stesso file, già riscritto con quello di OpenECraft)
  const replacedBy = [];
  for (const [rel, c] of replaced) {
    if (!written.has(rel.toLowerCase())) rmSync(join(ROOT, rel));
    replacedBy.push(c.from === c.to ? c.to : `${c.from} → ${c.to}`);
  }
  return { written: written.size, skipped, removed, replaced: replacedBy, problems };
}

/** Simboli della libreria di OpenECraft in symbols/OpenECraft/<norma>/<categoria>/ */
export function importOpenEcraftSymbols(dir, commit) {
  const before = listFiles('symbols').filter(rel => rel.startsWith('symbols/OpenECraft/'));
  const written = new Set(), problems = [];
  for (const std of readdirSync(dir).filter(n => existsSync(join(dir, n, 'symbol'))).sort()) {
    for (const file of walk(join(dir, std, 'symbol')).sort()) {
      let env;
      try { env = JSON.parse(readFileSync(file, 'utf8')); } catch { continue; }
      if (!isOpenEcraftSymbol(env)) continue;
      const { id: _id, category: _c, source: _s, ...sym } = symbolFromOpenEcraft(env, '');
      const key = `${env.standard ?? std}/${env.item.key ?? env.key ?? env.item.name}`;
      const upstream = `${UPSTREAM}/blob/${commit}/crates/openecraft-model/library/${std}/symbol/${relative(join(dir, std, 'symbol'), file).split('\\').join('/')}`.replace(/ /g, '%20');
      const data = {
        format: 'elettrocad-simbolo', version: 1, id: `comm:oec-${createHash('sha256').update(`symbol/${key}`).digest('hex').slice(0, 16)}`,
        ...sym, community: { author: AUTHOR, license: 'Apache-2.0', upstream },
      };
      const folder = `symbols/OpenECraft/${safeName(OEC_STANDARDS[std] ?? std, 'Varie')}/${safeName(OEC_CATEGORIES[env.item.category] ?? 'Varie', 'Varie')}`;
      let rel = `${folder}/${safeName(sym.name, 'simbolo')}.ecsym`;
      if (written.has(rel.toLowerCase())) rel = `${folder}/${safeName(`${sym.name} (${env.item.key ?? env.key})`, 'simbolo')}.ecsym`;
      const t = fileText(data);
      const pr = fileProblems(rel, t);
      if (pr.length) { problems.push(`${rel}: ${pr.join('; ')}`); continue; }
      writeIfChanged(rel, t);
      written.add(rel.toLowerCase());
    }
  }
  const removed = before.filter(rel => !written.has(rel.toLowerCase()));
  for (const rel of removed) rmSync(join(ROOT, rel));
  return { written: written.size, removed, problems };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [root, commit] = process.argv.slice(2);
  if (!root || !commit) { console.error('uso: node scripts/import-openecraft.mjs <cartella del repository OpenECraft> <commit>'); process.exit(2); }
  const r = importOpenEcraft(join(root, 'crates/openecraft-parts/catalogs'), commit);
  console.log(`${r.written} articoli di OpenECraft (${commit.slice(0, 7)}); ${r.skipped.length} doppi saltati; ${r.removed.length} tolti`);
  if (r.replaced.length) console.log(`${r.replaced.length} articoli degli utenti sostituiti da quelli di OpenECraft: ${r.replaced.join(', ')}`);
  const s = importOpenEcraftSymbols(join(root, 'crates/openecraft-model/library'), commit);
  console.log(`${s.written} simboli di OpenECraft; ${s.removed.length} tolti`);
  const problems = [...r.problems, ...s.problems];
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
}
