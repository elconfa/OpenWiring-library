// Sito della libreria (GitHub Pages): index.json letto dall'app, i file di simboli, cartigli e articoli,
// un'anteprima SVG per simbolo e cartiglio e la galleria index.html.  node scripts/build-site.mjs [cartella]  (di serie _site)
import { mkdirSync, writeFileSync, copyFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { validateAll } from './validate.mjs';
import { categoryOfRel } from './lib.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const OUT = resolve(ROOT, process.argv[2] ?? '_site');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function previewSvg(sym, square = true) {
  const xs = [], ys = [];
  const add = (x, y) => { xs.push(x); ys.push(y); };
  for (const p of sym.prims) {
    if (p.t === 'line') { add(p.x1, p.y1); add(p.x2, p.y2); }
    else if (p.t === 'rect') { add(p.x, p.y); add(p.x + p.w, p.y + p.h); }
    else if (p.t === 'circle' || p.t === 'arc') { add(p.cx - p.r, p.cy - p.r); add(p.cx + p.r, p.cy + p.r); }
    else if (p.t === 'ellipse') { add(p.cx - p.rx, p.cy - p.ry); add(p.cx + p.rx, p.cy + p.ry); }
    else if (p.t === 'poly') for (const q of p.pts) add(q.x, q.y);
    else if (p.t === 'text') add(p.x, p.y);
  }
  for (const q of sym.pins ?? []) add(q.x, q.y);
  if (!xs.length) add(0, 0);
  const x0 = Math.min(...xs) - 3, y0 = Math.min(...ys) - 3, w = Math.max(...xs) - x0 + 3, h = Math.max(...ys) - y0 + 3;
  const m = Math.max(w, h);
  const vb = square ? `${x0 - (m - w) / 2} ${y0 - (m - h) / 2} ${m} ${m}` : `${x0} ${y0} ${w} ${h}`;
  const sw = Math.max(0.35, m / 60);
  const el = p => {
    const st = `stroke-width="${p.lw ?? sw}"${p.dash || (p.lt && p.lt !== 'solid') ? ' stroke-dasharray="1.5 1"' : ''}`;
    const fill = p.fill ? 'currentColor' : 'none';
    switch (p.t) {
      case 'line': return `<line x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}" ${st}/>`;
      case 'rect': return `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="${fill}" ${st}/>`;
      case 'circle': return `<circle cx="${p.cx}" cy="${p.cy}" r="${p.r}" fill="${fill}" ${st}/>`;
      case 'ellipse': return `<ellipse cx="${p.cx}" cy="${p.cy}" rx="${p.rx}" ry="${p.ry}" fill="${fill}" ${st}/>`;
      case 'arc': {
        const r = a => (a * Math.PI) / 180;
        const ax = p.cx + p.r * Math.cos(r(p.a0)), ay = p.cy + p.r * Math.sin(r(p.a0));
        const bx = p.cx + p.r * Math.cos(r(p.a1)), by = p.cy + p.r * Math.sin(r(p.a1));
        const large = ((p.a1 - p.a0 + 360) % 360) > 180 ? 1 : 0;
        return `<path d="M${ax} ${ay} A${p.r} ${p.r} 0 ${large} 1 ${bx} ${by}" fill="none" ${st}/>`;
      }
      case 'poly': {
        const pts = p.pts.map(q => `${q.x},${q.y}`).join(' ');
        return p.closed ? `<polygon points="${pts}" fill="${fill}" ${st}/>` : `<polyline points="${pts}" fill="none" ${st}/>`;
      }
      case 'text': return `<text x="${p.x}" y="${p.y}" font-size="${p.size ?? 2.5}" text-anchor="${p.anchor ?? 'middle'}" fill="currentColor" stroke="none"${p.rot ? ` transform="rotate(${p.rot} ${p.x} ${p.y})"` : ''}>${esc(p.s)}</text>`;
      default: return '';
    }
  };
  const pins = (sym.pins ?? []).map(q => `<circle cx="${q.x}" cy="${q.y}" r="${sw * 1.4}" fill="#2da44e" stroke="none"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${square ? 120 : 360}" height="${square ? 120 : Math.round(360 * h / w)}" color="#1f2328" stroke="currentColor" stroke-linecap="round" font-family="Arial, sans-serif">${sym.prims.map(el).join('')}${pins}</svg>\n`;
}

function gitDate(rel) {
  try { return execFileSync('git', ['log', '-1', '--format=%cI', '--', rel], { cwd: ROOT }).toString().trim() || undefined; } catch { return undefined; }
}

const { problems, symbols, titleblocks, parts } = validateAll();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'preview'), { recursive: true });
const copy = rel => { mkdirSync(join(OUT, dirname(rel)), { recursive: true }); copyFileSync(join(ROOT, rel), join(OUT, rel)); };
const common = (rel, d, h) => ({ id: d.id, path: rel, author: d.community.author, license: d.community.license, h, updated: gitDate(rel) });
const symEntries = symbols.map(({ rel, data: sym, h }) => {
  copy(rel);
  const pv = `preview/${sym.id.slice(5)}.svg`;
  writeFileSync(join(OUT, pv), previewSvg(sym));
  return {
    ...common(rel, sym, h), preview: pv, name: sym.name, category: categoryOfRel(rel), func: sym.func,
    letter: sym.letter ?? '', role: sym.role ?? 'single', pins: sym.pins.length, description: sym.description ?? '',
    ...(sym.keywords?.length ? { keywords: sym.keywords } : {}), ...(sym.maker ? { maker: sym.maker } : {}), ...(sym.series ? { series: sym.series } : {}),
  };
});
const tbEntries = titleblocks.map(({ rel, data: t, h }) => {
  copy(rel);
  const pv = `preview/${t.id.slice(5)}.svg`;
  writeFileSync(join(OUT, pv), previewSvg(t, false));
  return { ...common(rel, t, h), preview: pv, name: t.name };
});
const symById = new Map(symEntries.map(e => [e.id, e]));
const partEntries = parts.map(({ rel, data: p, h }) => {
  copy(rel);
  return {
    ...common(rel, p, h), partNr: p.partNr, manufacturer: p.manufacturer ?? '', typeNr: p.typeNr ?? '', descr1: p.descr1 ?? '', productGroup: p.productGroup ?? '',
    ...(p.symbolId ? { symbolId: p.symbolId } : {}), ...(symById.get(p.symbolId)?.preview ? { preview: symById.get(p.symbolId).preview } : {}),
  };
});
// Il formato resta quello della 2.2.0 (che legge solo «symbols»); le altre due liste si aggiungono
writeFileSync(join(OUT, 'index.json'), JSON.stringify({ format: 'openwiring-symbols-index', version: 2, generated: new Date().toISOString(), symbols: symEntries, titleblocks: tbEntries, parts: partEntries }, null, 1));
const card = (img, title, sub, href, extra = '') => `<figure>${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : '<div class="noimg"></div>'}<figcaption><b>${esc(title)}</b><span>${esc(sub)}</span>${extra}<a href="${esc(href)}" download>${esc(href.split('.').pop())}</a></figcaption></figure>`;
const symCards = symEntries.map(e => card(e.preview, e.name, `${e.category} · ${e.author}`, e.path, `${e.maker ? `<span>${esc([e.maker, e.series].filter(Boolean).join(' · '))}</span>` : ''}${e.keywords ? `<span hidden>${esc(e.keywords.join(' '))}</span>` : ''}`)).join('\n');
const tbCards = tbEntries.map(e => card(e.preview, e.name, e.author, e.path)).join('\n');
const partCards = partEntries.map(e => card(e.preview, e.partNr, [e.manufacturer, e.descr1].filter(Boolean).join(' · '), e.path, `<span>${esc(e.author)}</span>`)).join('\n');
const section = (id, title, cards, empty) => `<h2 id="${id}">${title}</h2><main class="${id}">${cards || `<p>${empty}</p>`}</main>`;
writeFileSync(join(OUT, 'index.html'), `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>OpenWiring Library</title><style>
body{font-family:system-ui,sans-serif;margin:0;padding:16px;background:#f6f8fa;color:#1f2328}h1{margin:0 0 4px}h2{margin:24px 0 8px;font-size:18px}p{margin:4px 0 16px;color:#59636e}
input{width:100%;max-width:420px;padding:8px;font-size:15px;border:1px solid #d1d9e0;border-radius:6px;margin-bottom:8px}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}main.titleblocks{grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}
figure{margin:0;background:#fff;border:1px solid #d1d9e0;border-radius:8px;padding:10px;text-align:center}
img{width:100%;max-width:120px;aspect-ratio:1}main.titleblocks img{max-width:100%;aspect-ratio:auto}.noimg{height:20px}
figcaption{display:flex;flex-direction:column;gap:2px;font-size:13px}figcaption span{color:#59636e;font-size:12px}a{color:#0969da}
nav a{margin-right:12px}
</style></head><body>
<h1>OpenWiring Library</h1>
<p>Simboli, cartigli e articoli condivisi dalla comunità · Symbols, title blocks and parts shared by the community · <a href="https://github.com/elconfa/OpenWiring-library">GitHub</a> · CC BY 4.0</p>
<nav><a href="#symbols">Simboli · Symbols (${symEntries.length})</a><a href="#titleblocks">Cartigli · Title blocks (${tbEntries.length})</a><a href="#parts">Articoli · Parts (${partEntries.length})</a></nav>
<input type="search" placeholder="Cerca · Search" oninput="for(const f of document.querySelectorAll('figure'))f.hidden=!f.textContent.toLowerCase().includes(this.value.toLowerCase())">
${section('symbols', 'Simboli · Symbols', symCards, 'Nessun simbolo per ora · No symbols yet')}
${section('titleblocks', 'Cartigli · Title blocks', tbCards, 'Nessun cartiglio per ora · No title blocks yet')}
${section('parts', 'Articoli · Parts', partCards, 'Nessun articolo per ora · No parts yet')}
</body></html>
`);
console.log(`${symEntries.length} simboli, ${tbEntries.length} cartigli, ${partEntries.length} articoli in ${OUT}`);
