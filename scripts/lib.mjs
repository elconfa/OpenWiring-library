// Regole comuni della libreria della comunità OpenWiring: simboli (symbols/), cartigli (titleblocks/) e
// articoli (parts/): controllo, impronta, nomi dei file.
// La funzione canonicalHash deve dare lo stesso risultato di quella dell'app (src/model/community.ts).
import { createHash } from 'node:crypto';

export const LICENSE_ID = 'CC-BY-4.0';
/**
 * Dati presi da altri progetti aperti, con la loro licenza: si accettano solo con la fonte (community.upstream)
 * e arrivano dagli script del repository (es. scripts/import-openecraft.mjs), non dagli invii dell'app
 */
export const UPSTREAM_LICENSES = { 'Apache-2.0': ['https://github.com/nilres/OpenECraft'] };
export const MAX_BYTES = 1024 * 1024;
export const MAX_PRIMS = 3000;
export const MAX_PINS = 400;
/** Provenienze che si possono condividere (assente = disegnato dall'autore) */
/**
 * Provenienze degli import che non si accettano (EPLAN, EDZ, Data Portal, QElectroTech, PDF, DXF di
 * produttori); ogni altro testo è un riferimento dell'autore (es. il manuale usato). Uguale a IMPORTED_SOURCE dell'app.
 */
export const IMPORTED = /EPLAN|\bEDZ\b|Data Portal|QElectroTech|^Import PDF$|^DXF$/i;
/**
 * Provenienze degli articoli importati, che non si accettano: file dei produttori (XML, EDZ, ZIP, HTML),
 * listini (CSV), Excel, EPLAN Data Portal. Le altre (vuota, «ElettroCAD», «OpenWiring», «inserimento
 * manuale»…) sono articoli scritti dall'autore. Uguale a IMPORTED_PART dell'app.
 */
export const IMPORTED_PART = /\.(xml|edz|zip|csv|xlsx?|html?)\b|EPLAN|Data Portal|\bEDZ\b|^Excel$/i;
/** Le tre cartelle della libreria */
export const KINDS = {
  symbols: { dir: 'symbols', ext: '.ecsym', format: 'elettrocad-simbolo' },
  titleblocks: { dir: 'titleblocks', ext: '.ectb', format: 'openwiring-cartiglio' },
  parts: { dir: 'parts', ext: '.ecpart', format: 'openwiring-articolo' },
};
export const kindOfRel = rel => Object.keys(KINDS).find(k => rel.startsWith(`${KINDS[k].dir}/`));
/**
 * Campi di un articolo che si condividono (niente prezzi, fornitori, foto, file o attributi dei cataloghi);
 * docs: solo indirizzi web (scheda tecnica e manuali pubblici del produttore, la fonte dei dati)
 */
export const PART_FIELDS = ['format', 'version', 'id', 'partNr', 'typeNr', 'orderNr', 'manufacturer', 'descr1', 'descr2', 'productGroup', 'subGroup', 'voltage', 'current', 'power', 'width', 'height', 'depth', 'weight', 'powerLoss', 'symbolId', 'functionTemplates', 'cable', 'kit', 'connectorType', 'terminal', 'docs', 'source', 'community',
  // Campi di OpenECraft (stessi nomi dell'app, src/model/types.ts; vedi src/io/oecItem.ts)
  'descriptions', 'topGroup', 'identifier', 'techData', 'certificates', 'mounting', 'mountingData', 'accessory', 'accessoryMount',
  'accessories', 'fits', 'connectionPoints', 'oecExtra',
  // Solo negli articoli presi da altri progetti (community.upstream): prezzo di listino, confezione, note e licenza del loro file
  'price', 'currency', 'priceUnit', 'packQty', 'qtyUnit', 'note', 'notes', 'license'];
/** Campi che un invio dall'app non porta (prezzi, confezioni e note dell'utente restano suoi) */
export const UPSTREAM_ONLY_FIELDS = ['price', 'currency', 'priceUnit', 'packQty', 'qtyUnit', 'note', 'notes', 'license'];
/** Campi di OpenECraft che non entrano nella libreria nemmeno in oecExtra: dati EPLAN, modelli e dati del server */
export const OEC_EXTRA_BLOCKED = ['source_data', 'eplan_macro', 'eplan_variants', 'native_macro', 'picture', 'model_2d', 'model_3d', 'photometry', 'attachments', 'portal_id', 'catalog', 'revision', 'modified', 'prices'];
const DOC_KINDS = ['datasheet', 'ce', 'ul', 'decl', 'manual', 'other'];
const webUrl = v => typeof v === 'string' && v.length <= 500 && /^https:\/\/[^\s"'<>]+$/i.test(v);
/** Problemi dei documenti di un articolo: al massimo 10 indirizzi https con nome e tipo */
function docsProblems(docs) {
  if (docs === undefined) return [];
  if (!Array.isArray(docs) || docs.length > 10) return ['docs deve essere un elenco di al massimo 10 documenti'];
  for (const d of docs) {
    if (!d || typeof d !== 'object' || Object.keys(d).some(k => !['name', 'path', 'kind', 'oec'].includes(k))) return ['documento non valido: { name, path, kind, oec }'];
    if (d.oec !== undefined && !['datasheet', 'link', 'catalog'].includes(d.oec)) return [`documento: oec sconosciuto «${d.oec}»`];
    if (!webUrl(d.path)) return [`documento non valido: «${String(d.path).slice(0, 80)}» (solo indirizzi https://, niente file)`];
    if (typeof d.name !== 'string' || !d.name.trim() || d.name.length > 120) return ['documento senza nome (o nome troppo lungo)'];
    if (d.kind !== undefined && !DOC_KINDS.includes(d.kind)) return [`tipo di documento sconosciuto: ${d.kind}`];
  }
  return [];
}
const ROOT_CATEGORY = 'Simboli personali';

/** Campi che non fanno parte del simbolo vero e proprio (non contano nell'impronta) */
const NOT_CONTENT = new Set(['id', 'category', 'community', 'aliases', 'textDef', 'format', 'version', 'replaces', 'source', 'modified', 'builtin']);

function stable(v) {
  if (Array.isArray(v)) return `[${v.map(stable).join(',')}]`;
  if (v && typeof v === 'object') return `{${Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => `${JSON.stringify(k)}:${stable(v[k])}`).join(',')}}`;
  return JSON.stringify(v);
}

/** Impronta del contenuto del simbolo (grafica, punti, testi, dati), senza id, categoria e dati della comunità */
export function canonicalHash(sym) {
  const c = {};
  for (const [k, v] of Object.entries(sym)) if (!NOT_CONTENT.has(k)) c[k] = v;
  return createHash('sha256').update(stable(c)).digest('hex').slice(0, 16);
}

const RESERVED = /^(con|prn|aux|nul|com\d|lpt\d)$/i;
/** Nome di file valido su macOS, Windows e Linux (come safeName dell'app) */
export function safeName(s, fallback = 'simbolo') {
  let n = String(s).normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9 _.,()+&'=-]+/g, '-')
    .replace(/\s+/g, ' ').replace(/-{2,}/g, '-').replace(/^[ .-]+|[ .-]+$/g, '').slice(0, 80).trim();
  if (!n) n = fallback;
  return RESERVED.test(n) ? `${n}_` : n;
}

export function dirOfCategory(category) {
  const c = String(category ?? '').trim();
  if (!c || c.toLowerCase() === ROOT_CATEGORY.toLowerCase()) return 'Varie';
  return c.split(/\s*[/·]\s*/).filter(Boolean).slice(0, 3).map(x => safeName(x, 'gruppo')).join('/');
}

export function categoryOfRel(rel) {
  const parts = rel.replace(/^symbols\//, '').split('/').slice(0, -1);
  return parts.length ? parts.join(' / ') : 'Varie';
}

const CTRL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
const num = v => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 10000;

/** Problemi di un file simbolo (vuoto = valido) */
export function symbolProblems(rel, text) {
  const out = [];
  if (!/^symbols\/([^/]+\/){1,3}[^/]+\.ecsym$/.test(rel)) out.push('percorso non valido: symbols/<categoria>/<nome>.ecsym (massimo 3 livelli di cartelle)');
  if (rel.split('/').some(p => p !== safeName(p.replace(/\.ecsym$/, '')) + (p.endsWith('.ecsym') ? '.ecsym' : ''))) out.push('nome di file o cartella con caratteri non ammessi');
  if (Buffer.byteLength(text) > MAX_BYTES) out.push(`file troppo grande (massimo ${MAX_BYTES / 1024} KB)`);
  let s;
  try { s = JSON.parse(text); } catch (e) { return [...out, `JSON non valido: ${e.message}`]; }
  if (!s || typeof s !== 'object' || Array.isArray(s)) return [...out, 'il file non contiene un simbolo'];
  if (s.format !== 'elettrocad-simbolo') out.push('format deve essere "elettrocad-simbolo"');
  if (typeof s.id !== 'string' || !/^comm:[a-z0-9-]{6,64}$/.test(s.id)) out.push('id mancante o non valido (comm:…)');
  if (typeof s.name !== 'string' || !s.name.trim() || s.name.length > 120) out.push('nome mancante o troppo lungo');
  if (typeof s.func !== 'string' || !s.func.trim()) out.push('funzione del simbolo mancante (func)');
  if (!Array.isArray(s.prims) || !s.prims.length) out.push('grafica mancante (prims)');
  else if (s.prims.length > MAX_PRIMS) out.push(`troppe primitive (massimo ${MAX_PRIMS})`);
  if (!Array.isArray(s.pins)) out.push('punti di connessione mancanti (pins)');
  else if (s.pins.length > MAX_PINS) out.push(`troppi punti di connessione (massimo ${MAX_PINS})`);
  else for (const p of s.pins) if (!p || !num(p.x) || !num(p.y) || !['up', 'down', 'left', 'right'].includes(p.dir)) { out.push('punto di connessione non valido'); break; }
  for (const p of Array.isArray(s.prims) ? s.prims : []) {
    if (!p || !['line', 'rect', 'circle', 'arc', 'text', 'ellipse', 'poly'].includes(p.t)) { out.push(`primitiva sconosciuta: ${p?.t}`); break; }
  }
  if (s.keywords !== undefined && (!Array.isArray(s.keywords) || s.keywords.length > 20 || s.keywords.some(k => typeof k !== 'string' || !k.trim() || k.length > 40))) out.push('parole chiave non valide (massimo 20, di 40 caratteri)');
  for (const k of ['maker', 'series']) if (s[k] !== undefined && (typeof s[k] !== 'string' || s[k].length > 80)) out.push(`${k} non valido (massimo 80 caratteri)`);
  if (s.datasheet !== undefined && !webUrl(s.datasheet)) out.push('datasheet deve essere un indirizzo https:// (scheda tecnica o manuale pubblico)');
  out.push(...communityProblems(s.community));
  if (s.source !== undefined && (typeof s.source !== 'string' || s.source.length > 300 || IMPORTED.test(s.source))) out.push(`provenienza non condivisibile: «${s.source}» (simboli importati da EPLAN, produttori, QElectroTech o PDF non si accettano)`);
  if (CTRL.test(text)) out.push('caratteri di controllo nel file');
  if (/<\s*script|javascript:|data:[a-z]+\/[a-z+.-]+;base64/i.test(text)) out.push('contenuto non ammesso (script o immagini incorporate)');
  return out;
}

function communityProblems(c) {
  const out = [];
  if (!c || typeof c !== 'object') return ['dati della comunità mancanti (community)'];
  if (typeof c.author !== 'string' || !c.author.trim() || c.author.length > 80) out.push('autore mancante');
  const up = UPSTREAM_LICENSES[c.license];
  if (up) {
    // Dati di un altro progetto: con la sua licenza e la fonte esatta, senza la dichiarazione dell'autore
    if (!webUrl(c.upstream) || !up.some(u => c.upstream.startsWith(`${u}/`))) out.push(`fonte mancante o non ammessa per la licenza ${c.license} (community.upstream)`);
    return out;
  }
  if (c.license !== LICENSE_ID) out.push(`licenza deve essere ${LICENSE_ID}`);
  if (c.declaration !== true) out.push('manca la dichiarazione dell\'autore (community.declaration)');
  return out;
}
/** Licenze che un invio dall'app (issue o pull request di un utente) può avere */
export const isUpstream = c => !!c && !!UPSTREAM_LICENSES[c.license];
const textChecks = text => [
  ...(CTRL.test(text) ? ['caratteri di controllo nel file'] : []),
  ...(/<\s*script|javascript:|data:[a-z]+\/[a-z+.-]+;base64/i.test(text) ? ['contenuto non ammesso (script o immagini incorporate)'] : []),
];
const safePath = rel => rel.split('/').every(p => p === safeName(p.replace(/\.[a-z]+$/, '')) + (p.match(/\.[a-z]+$/)?.[0] ?? ''));

/** Problemi di un cartiglio (titleblocks/<nome>.ectb) */
export function titleBlockProblems(rel, text) {
  const out = [];
  if (!/^titleblocks\/[^/]+\.ectb$/.test(rel) || !safePath(rel)) out.push('percorso non valido: titleblocks/<nome>.ectb');
  if (Buffer.byteLength(text) > MAX_BYTES) out.push(`file troppo grande (massimo ${MAX_BYTES / 1024} KB)`);
  let t;
  try { t = JSON.parse(text); } catch (e) { return [...out, `JSON non valido: ${e.message}`]; }
  if (!t || typeof t !== 'object' || Array.isArray(t)) return [...out, 'il file non contiene un cartiglio'];
  if (t.format !== KINDS.titleblocks.format) out.push(`format deve essere "${KINDS.titleblocks.format}"`);
  if (typeof t.id !== 'string' || !/^comm:[a-z0-9-]{6,64}$/.test(t.id)) out.push('id mancante o non valido (comm:…)');
  if (typeof t.name !== 'string' || !t.name.trim() || t.name.length > 120) out.push('nome mancante o troppo lungo');
  if (!Array.isArray(t.prims) || !t.prims.length || t.prims.length > MAX_PRIMS) out.push('grafica mancante o troppo grande (prims)');
  else if (t.prims.some(p => !p || !['line', 'rect', 'circle', 'arc', 'text', 'ellipse', 'poly'].includes(p.t))) out.push('primitiva sconosciuta');
  if (t.builtin) out.push('un cartiglio incluso nel programma non si invia');
  return [...out, ...communityProblems(t.community), ...textChecks(text)];
}

/** Problemi di un articolo (parts/<produttore>/<codice>.ecpart) */
export function partProblems(rel, text) {
  const out = [];
  if (!/^parts\/[^/]+\/[^/]+\.ecpart$/.test(rel) || !safePath(rel)) out.push('percorso non valido: parts/<produttore>/<codice>.ecpart');
  if (Buffer.byteLength(text) > MAX_BYTES) out.push(`file troppo grande (massimo ${MAX_BYTES / 1024} KB)`);
  let p;
  try { p = JSON.parse(text); } catch (e) { return [...out, `JSON non valido: ${e.message}`]; }
  if (!p || typeof p !== 'object' || Array.isArray(p)) return [...out, 'il file non contiene un articolo'];
  if (p.format !== KINDS.parts.format) out.push(`format deve essere "${KINDS.parts.format}"`);
  if (typeof p.id !== 'string' || !/^comm:[a-z0-9-]{6,64}$/.test(p.id)) out.push('id mancante o non valido (comm:…)');
  if (typeof p.partNr !== 'string' || !p.partNr.trim() || p.partNr.length > 80) out.push('codice articolo mancante o troppo lungo');
  const extra = Object.keys(p).filter(k => !PART_FIELDS.includes(k));
  if (extra.length) out.push(`campi non ammessi: ${extra.join(', ')} (niente prezzi, fornitori, foto, documenti o attributi dei cataloghi)`);
  if (p.functionTemplates !== undefined && !Array.isArray(p.functionTemplates)) out.push('functionTemplates deve essere un elenco');
  out.push(...docsProblems(p.docs));
  if (p.symbolId !== undefined && (typeof p.symbolId !== 'string' || /^(user:|file:|bb:)/.test(p.symbolId))) out.push('simbolo collegato non condiviso: invialo insieme all\'articolo');
  for (const k of ['width', 'height', 'depth', 'weight', 'powerLoss', 'packQty']) if (p[k] !== undefined && !num(p[k])) out.push(`${k} non valido`);
  out.push(...oecFieldProblems(p));
  if (!isUpstream(p.community)) { const own = UPSTREAM_ONLY_FIELDS.filter(k => p[k] !== undefined); if (own.length) out.push(`campi non ammessi negli articoli degli utenti: ${own.join(', ')} (niente prezzi, confezioni né note)`); }
  if (p.price !== undefined && !(typeof p.price === 'number' && p.price >= 0 && p.price < 1e7)) out.push('price non valido');
  for (const [k, max] of [['currency', 3], ['license', 500]]) if (p[k] !== undefined && !str(p[k], max)) out.push(`${k} non valido`);
  if (p.source !== undefined && (typeof p.source !== 'string' || p.source.length > 300 || IMPORTED_PART.test(p.source))) out.push(`provenienza non condivisibile: «${p.source}» (articoli importati da EDZ, XML, listini o Excel non si accettano)`);
  return [...out, ...communityProblems(p.community), ...textChecks(text)];
}

const str = (v, max) => typeof v === 'string' && v.length <= max;
const strList = (v, n, max) => Array.isArray(v) && v.length <= n && v.every(x => str(x, max));
const plainObject = v => !!v && typeof v === 'object' && !Array.isArray(v);
/** Problemi dei campi di OpenECraft di un articolo */
function oecFieldProblems(p) {
  const out = [];
  for (const [k, max] of [['note', 2000], ['topGroup', 40], ['identifier', 10], ['techData', 4000], ['certificates', 300], ['mounting', 120], ['accessoryMount', 20], ['qtyUnit', 20]])
    if (p[k] !== undefined && !str(p[k], max)) out.push(`${k} non valido (testo di al massimo ${max} caratteri)`);
  for (const k of ['descriptions', 'notes'])
    if (p[k] !== undefined && (!plainObject(p[k]) || Object.entries(p[k]).some(([l, v]) => !/^[a-z]{2}(-[a-z]{2})?$/.test(l) || !str(v, 2000)))) out.push(`${k} non valido: { codice di lingua: testo }`);
  for (const k of ['accessories', 'fits']) if (p[k] !== undefined && !strList(p[k], 2000, 80)) out.push(`${k} non valido: elenco di codici`);
  if (p.accessory !== undefined && typeof p.accessory !== 'boolean') out.push('accessory deve essere true o false');
  if (p.mountingData !== undefined && !plainObject(p.mountingData)) out.push('mountingData deve essere un oggetto');
  if (p.connectionPoints !== undefined && (!Array.isArray(p.connectionPoints) || p.connectionPoints.length > MAX_PINS || p.connectionPoints.some(c => !plainObject(c)))) out.push('connectionPoints non valido');
  if (p.oecExtra !== undefined) {
    if (!plainObject(p.oecExtra)) out.push('oecExtra deve essere un oggetto');
    else { const bad = Object.keys(p.oecExtra).filter(k => OEC_EXTRA_BLOCKED.includes(k)); if (bad.length) out.push(`oecExtra: campi non ammessi ${bad.join(', ')} (dati EPLAN, modelli, foto o dati del server)`); }
  }
  return out;
}

/** Problemi di un file della libreria, secondo la cartella */
export function fileProblems(rel, text) {
  const k = kindOfRel(rel);
  if (k === 'symbols') return symbolProblems(rel, text);
  if (k === 'titleblocks') return titleBlockProblems(rel, text);
  if (k === 'parts') return partProblems(rel, text);
  return ['file fuori dalle cartelle symbols/, titleblocks/ e parts/'];
}

/** Testo del file come lo scrive il repository */
export const fileText = sym => JSON.stringify(sym, null, 1) + '\n';
