// Regole comuni dei simboli della comunità OpenWiring (controllo, impronta, nomi dei file).
// La funzione canonicalHash deve dare lo stesso risultato di quella dell'app (src/model/community.ts).
import { createHash } from 'node:crypto';

export const LICENSE_ID = 'CC-BY-4.0';
export const MAX_BYTES = 200 * 1024;
export const MAX_PRIMS = 3000;
export const MAX_PINS = 400;
/** Provenienze che si possono condividere (assente = disegnato dall'autore) */
export const ALLOWED_SOURCES = ['Formato testo', 'OpenWiring-symbols', 'DXF (disegno proprio)'];
const ROOT_CATEGORY = 'Simboli personali';

/** Campi che non fanno parte del simbolo vero e proprio (non contano nell'impronta) */
const NOT_CONTENT = new Set(['id', 'category', 'community', 'aliases', 'textDef', 'format', 'version', 'replaces', 'source', 'modified']);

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
  const c = s.community;
  if (!c || typeof c !== 'object') out.push('dati della comunità mancanti (community)');
  else {
    if (c.license !== LICENSE_ID) out.push(`licenza deve essere ${LICENSE_ID}`);
    if (typeof c.author !== 'string' || !c.author.trim() || c.author.length > 80) out.push('autore mancante');
    if (c.declaration !== true) out.push('manca la dichiarazione dell\'autore (community.declaration)');
  }
  if (s.source !== undefined && !ALLOWED_SOURCES.includes(s.source)) out.push(`provenienza non condivisibile: «${s.source}» (simboli importati da EPLAN, produttori, QElectroTech o PDF non si accettano)`);
  if (CTRL.test(text)) out.push('caratteri di controllo nel file');
  if (/<\s*script|javascript:|data:[a-z]+\/[a-z+.-]+;base64/i.test(text)) out.push('contenuto non ammesso (script o immagini incorporate)');
  return out;
}

/** Testo del file come lo scrive il repository */
export const fileText = sym => JSON.stringify(sym, null, 1) + '\n';
