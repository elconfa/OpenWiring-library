// Articoli dei cataloghi di OpenECraft (github.com/nilres/OpenECraft, crates/openecraft-parts/catalogs) e simboli
// della loro libreria (crates/openecraft-model/library/<norma>/symbol), licenza MIT o Apache-2.0, in parts/ e in
// symbols/OpenECraft/<norma>/<categoria>/, con la licenza e la fonte esatta di ogni file (community.upstream):
// così l'app li trova nella libreria della comunità insieme a quelli degli utenti.
//   node scripts/import-openecraft.mjs <cartella del repository OpenECraft> <commit>
// I simboli si convertono con scripts/oec-symbols.mjs, generato da src/io/openecraftSymbolsCore.ts dell'app.
// Un articolo con lo stesso produttore e codice di uno degli utenti non si importa (vale quello degli utenti);
// gli articoli importati prima e spariti dai cataloghi si tolgono. Il flusso openecraft.yml lo fa ogni settimana.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileProblems, fileText, safeName } from './lib.mjs';
import { listFiles } from './validate.mjs';
import { isOpenEcraftSymbol, symbolFromOpenEcraft, OEC_CATEGORIES, OEC_STANDARDS } from './oec-symbols.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
export const UPSTREAM = 'https://github.com/nilres/OpenECraft';
const AUTHOR = 'OpenECraft contributors';

/** Nome italiano delle funzioni (come src/io/openecraftParts.ts dell'app) */
const NAMES = {
  Coil: 'Bobina', No: 'Contatto NA', Nc: 'Contatto NC', Changeover: 'Contatto in scambio', PushbuttonNo: 'Pulsante NA',
  MainContact: 'Contatto di potenza', MainContacts3: 'Contatto di potenza', MainContacts4: 'Contatto di potenza',
  Breaker1: 'Polo interruttore', Breaker3: 'Polo interruttore', Breaker4: 'Polo interruttore', MotorProtection: 'Polo salvamotore',
  Overload: 'Polo relè termico', Fuse: 'Fusibile', Fuse3: 'Fusibile', Disconnector3: 'Polo sezionatore', ResidualCurrent: 'Polo differenziale',
  SurgeProtection: 'Scaricatore di sovratensione', PowerSupply: 'Alimentatore', Signal: 'Segnalazione', SocketOutlet: 'Presa',
  PlcInput: 'Ingresso PLC', PlcOutput: 'Uscita PLC', PlcAnalogInput: 'Ingresso analogico', PlcAnalogOutput: 'Uscita analogica',
  Meter: 'Contatore di energia', CurrentTransformer: 'Trasformatore di corrente', PvGenerator: 'Generatore fotovoltaico',
  Battery: 'Batteria', FluidComponent: 'Componente fluidico', Generic: 'Funzione generica', Terminal: 'Morsetto',
};
const POLES = /^(MainContacts\d|Breaker\d|MotorProtection|Overload|Fuse\d|Disconnector\d|ResidualCurrent)$/;

function functionsOf(fns = []) {
  const out = [];
  for (const f of fns) {
    const pins = String(f.pins ?? '').split(/\s+/).filter(Boolean);
    if (!pins.length) continue;
    const description = NAMES[f.kind] ?? f.kind;
    if (POLES.test(f.kind) && pins.length >= 4 && pins.length % 2 === 0) {
      const n = pins.length / 2;
      for (let i = 0; i < n; i++) out.push({ pos: out.length + 1, description, connections: [pins[i], pins[i + n]] });
      continue;
    }
    const category = f.kind === 'No' || f.kind === 'PushbuttonNo' ? '201' : f.kind === 'Nc' ? '202' : undefined;
    out.push({ pos: out.length + 1, description, connections: pins, ...(category ? { category } : {}) });
  }
  return out;
}

const https = u => typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/i.test(u) && u.length <= 500;
const LINK_NAMES = { ProductPage: 'Pagina del prodotto', Downloads: 'Download', Datasheet: 'Scheda tecnica', Manual: 'Manuale' };

function docsOf(p, partLinks) {
  const fill = url => url.replace(/\{(order_number|type_number|number)\}/g, (_m, k) => encodeURIComponent(String(p[k] || p.type_number || p.number)));
  const docs = [];
  const add = (name, path, kind) => { if (https(path) && !docs.some(d => d.path === path) && docs.length < 10) docs.push({ name, path, ...(kind ? { kind } : {}) }); };
  add('Scheda tecnica', p.datasheet, 'datasheet');
  for (const l of [...(p.links ?? []), ...partLinks]) {
    if (!l?.url || (/\{order_number\}/.test(l.url) && !p.order_number)) continue;
    add(l.title || LINK_NAMES[l.kind] || l.kind || 'Collegamento', fill(l.url), l.kind === 'Manual' ? 'manual' : l.kind === 'Datasheet' ? 'datasheet' : 'other');
  }
  return docs;
}

const num = v => (typeof v === 'number' && Number.isFinite(v) && v > 0 && v < 10000 ? Math.round(v * 1000) / 1000 : undefined);
const text = (v, max = 300) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined);
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.json') ? [p] : []; });

/** Articolo .ecpart da un file di articolo di OpenECraft */
export function toEcpart(item, cat, partLinks, upstream) {
  const fns = item.functions ?? [];
  const p = {
    format: 'openwiring-articolo', version: 1,
    id: `comm:oec-${createHash('sha256').update(item.number).digest('hex').slice(0, 16)}`,
    partNr: item.number.trim(),
    typeNr: text(item.type_number, 120), orderNr: text(item.order_number, 120), manufacturer: text(item.manufacturer, 80) ?? text(cat.manufacturer, 80),
    descr1: text(item.description), productGroup: text(item.group, 120), subGroup: text(item.subgroup, 120),
    voltage: text(item.voltage, 60), current: text(item.current, 60), power: text(item.power, 60),
    width: num(item.width), height: num(item.height), depth: num(item.depth), weight: num(item.weight),
    functionTemplates: functionsOf(fns),
    ...(fns.some(f => f.kind === 'Terminal') ? { terminal: { levels: 1 } } : {}),
  };
  const docs = docsOf(item, partLinks);
  if (docs.length) p.docs = docs;
  p.community = { author: AUTHOR, license: 'Apache-2.0', upstream };
  for (const k of Object.keys(p)) if (p[k] === undefined) delete p[k];
  return p;
}

export function importOpenEcraft(dir, commit) {
  const users = new Set(), ours = new Map(), folders = new Map();
  for (const rel of listFiles('parts')) {
    const d = JSON.parse(readFileSync(join(ROOT, rel), 'utf8'));
    const key = `${(d.manufacturer ?? '').trim().toLowerCase()}|${d.partNr.trim().toLowerCase()}`;
    if (d.community?.upstream?.startsWith(`${UPSTREAM}/`)) ours.set(rel, d); else users.add(key);
    const f = rel.split('/')[1];
    folders.set(f.toLowerCase(), f);
  }
  const written = new Set(), skipped = [], problems = [];
  for (const id of readdirSync(dir).filter(n => existsSync(join(dir, n, 'catalog.json'))).sort()) {
    const head = JSON.parse(readFileSync(join(dir, id, 'catalog.json'), 'utf8'));
    const cat = head.catalog ?? {}, partLinks = head.part_links ?? [];
    for (const file of walk(join(dir, id, 'parts')).sort()) {
      const env = JSON.parse(readFileSync(file, 'utf8'));
      const item = env?.item;
      if (env?.kind !== 'part' || typeof item?.number !== 'string' || !item.number.trim()) continue;
      const upstream = `${UPSTREAM}/blob/${commit}/crates/openecraft-parts/catalogs/${id}/${relative(join(dir, id), file).split('\\').join('/')}`.replace(/ /g, '%20');
      const p = toEcpart(item, cat, partLinks, upstream);
      const key = `${(p.manufacturer ?? '').toLowerCase()}|${p.partNr.toLowerCase()}`;
      if (users.has(key)) { skipped.push(p.partNr); continue; }
      const m = safeName(p.manufacturer || 'Varie', 'Varie');
      const folder = folders.get(m.toLowerCase()) ?? m;
      folders.set(folder.toLowerCase(), folder);
      const rel = `parts/${folder}/${safeName(p.partNr, 'articolo')}.ecpart`;
      if (written.has(rel.toLowerCase())) { skipped.push(p.partNr); continue; }
      const t = fileText(p);
      const pr = fileProblems(rel, t);
      if (pr.length) { problems.push(`${rel}: ${pr.join('; ')}`); continue; }
      mkdirSync(join(ROOT, dirname(rel)), { recursive: true });
      writeFileSync(join(ROOT, rel), t);
      written.add(rel.toLowerCase());
    }
  }
  // Importati prima e non più nei cataloghi (o passati agli articoli degli utenti): si tolgono
  const removed = [...ours.keys()].filter(rel => !written.has(rel.toLowerCase()));
  for (const rel of removed) rmSync(join(ROOT, rel));
  return { written: written.size, skipped, removed, problems };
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
      mkdirSync(join(ROOT, dirname(rel)), { recursive: true });
      writeFileSync(join(ROOT, rel), t);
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
  console.log(`${r.written} articoli di OpenECraft (${commit.slice(0, 7)}); ${r.skipped.length} saltati (già tra quelli degli utenti o doppi); ${r.removed.length} tolti`);
  const s = importOpenEcraftSymbols(join(root, 'crates/openecraft-model/library'), commit);
  console.log(`${s.written} simboli di OpenECraft; ${s.removed.length} tolti`);
  const problems = [...r.problems, ...s.problems];
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
}
