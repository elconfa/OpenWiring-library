// Sito della libreria (GitHub Pages): index.json letto dall'app, i file dei simboli, un'anteprima SVG
// per simbolo e la galleria index.html.  node scripts/build-site.mjs [cartella]  (di serie _site)
import { mkdirSync, writeFileSync, copyFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { validateAll } from './validate.mjs';
import { categoryOfRel } from './lib.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const OUT = resolve(ROOT, process.argv[2] ?? '_site');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function previewSvg(sym) {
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
  for (const q of sym.pins) add(q.x, q.y);
  if (!xs.length) add(0, 0);
  const x0 = Math.min(...xs) - 3, y0 = Math.min(...ys) - 3, w = Math.max(...xs) - x0 + 3, h = Math.max(...ys) - y0 + 3;
  const m = Math.max(w, h);
  const vb = `${x0 - (m - w) / 2} ${y0 - (m - h) / 2} ${m} ${m}`;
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
  const pins = sym.pins.map(q => `<circle cx="${q.x}" cy="${q.y}" r="${sw * 1.4}" fill="#2da44e" stroke="none"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="120" height="120" color="#1f2328" stroke="currentColor" stroke-linecap="round" font-family="Arial, sans-serif">${sym.prims.map(el).join('')}${pins}</svg>\n`;
}

function gitDate(rel) {
  try { return execFileSync('git', ['log', '-1', '--format=%cI', '--', rel], { cwd: ROOT }).toString().trim() || undefined; } catch { return undefined; }
}

const { problems, symbols } = validateAll();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'preview'), { recursive: true });
const entries = symbols.map(({ rel, sym, h }) => {
  mkdirSync(join(OUT, dirname(rel)), { recursive: true });
  copyFileSync(join(ROOT, rel), join(OUT, rel));
  const pv = `preview/${sym.id.slice(5)}.svg`;
  writeFileSync(join(OUT, pv), previewSvg(sym));
  return {
    id: sym.id, path: rel, preview: pv, name: sym.name, category: categoryOfRel(rel), func: sym.func,
    letter: sym.letter ?? '', role: sym.role ?? 'single', pins: sym.pins.length, description: sym.description ?? '',
    ...(sym.keywords?.length ? { keywords: sym.keywords } : {}), ...(sym.maker ? { maker: sym.maker } : {}), ...(sym.series ? { series: sym.series } : {}),
    author: sym.community.author, license: sym.community.license, h, updated: gitDate(rel),
  };
});
writeFileSync(join(OUT, 'index.json'), JSON.stringify({ format: 'openwiring-symbols-index', version: 1, generated: new Date().toISOString(), symbols: entries }, null, 1));
const cards = entries.map(e => `<figure title="${esc(e.description || e.name)}"><img src="${e.preview}" alt="" loading="lazy"><figcaption><b>${esc(e.name)}</b><span>${esc(e.category)} · ${esc(e.author)}</span>${e.maker ? `<span>${esc([e.maker, e.series].filter(Boolean).join(' · '))}</span>` : ''}${e.keywords ? `<span hidden>${esc(e.keywords.join(' '))}</span>` : ''}<a href="${esc(e.path)}" download>.ecsym</a></figcaption></figure>`).join('\n');
writeFileSync(join(OUT, 'index.html'), `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>OpenWiring Symbols</title><style>
body{font-family:system-ui,sans-serif;margin:0;padding:16px;background:#f6f8fa;color:#1f2328}h1{margin:0 0 4px}p{margin:4px 0 16px;color:#59636e}
input{width:100%;max-width:420px;padding:8px;font-size:15px;border:1px solid #d1d9e0;border-radius:6px;margin-bottom:16px}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
figure{margin:0;background:#fff;border:1px solid #d1d9e0;border-radius:8px;padding:10px;text-align:center}
img{width:100%;max-width:120px;aspect-ratio:1}figcaption{display:flex;flex-direction:column;gap:2px;font-size:13px}figcaption span{color:#59636e;font-size:12px}
a{color:#0969da}
</style></head><body>
<h1>OpenWiring Symbols</h1>
<p>${entries.length} simboli condivisi dalla comunità · ${entries.length} symbols shared by the community · <a href="https://github.com/elconfa/OpenWiring-symbols">GitHub</a> · CC BY 4.0</p>
<input type="search" placeholder="Cerca · Search" oninput="for(const f of document.querySelectorAll('figure'))f.hidden=!f.textContent.toLowerCase().includes(this.value.toLowerCase())">
<main>${cards || '<p>Nessun simbolo per ora · No symbols yet</p>'}</main></body></html>\n`);
console.log(`${entries.length} simboli in ${OUT}`);
