// Замер света прицела против света залпа (проба «Свободный выстрел», 16.12).
// node zamer_sveta.mjs <корень дерева> [папка для кадров]
// Мера: Y = 0.2126R+0.7152G+0.0722B (0..1); свет кадра X против A0 = Σ max(0, Y_X − Y_A0) (в «белых пикселях»),
// площадь = число пикселей с приростом > 0.08, пик = 99,9-й перцентиль прироста (по всем учтённым пикселям).
// Исключены: полоса сверху 60 px; прямоугольник #podskazka, если строка-подсказка поменялась против A0.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const KOREN = path.resolve(process.argv[2] || '.'), OUT = path.resolve(process.argv[3] || '/tmp/zamer_sveta');
const PROBY = path.join(KOREN, 'proby'), W = 390, H = 844, VERH = 60, POROG = 0.08;
fs.mkdirSync(OUT, { recursive: true });
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${srv.address().port}/neon/svobodno/?seed=5&test=1`;
const b = await pw.chromium.launch({ args: ['--no-sandbox'] });

const SCEN = [
  { imya: 'veer', k: { id: 4 }, f: 0.1 },
  { imya: 'igla', k: { id: 3 }, f: 0.8 },
  { imya: 'mimo', k: { xy: [1.5, 1.0] }, f: 0.4 },
  { imya: 'otskok', k: { xy: [4.3, -3.0] }, f: 0.5, blok: { blok: 1, uroven: 3, proigr: 0, vBloke: 0, boss: 0 } },
];

// Декодер PNG: отдельная пустая страница, canvas + getImageData; считаем там же, в uint8.
const dek = await (await b.newContext({ viewport: { width: 100, height: 100 } })).newPage();
await dek.goto('about:blank');
await dek.evaluate(() => {
  const Ly = async b64 => { const im = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob()); const c = new OffscreenCanvas(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, im.width, im.height).data, n = im.width * im.height, y = new Uint8Array(n); for (let i = 0, j = 0; i < n; i++, j += 4) y[i] = Math.round(0.2126 * d[j] + 0.7152 * d[j + 1] + 0.0722 * d[j + 2]); return { y, w: im.width, h: im.height }; };
  const kesh = {};
  window.zagr = async (k, b64) => { kesh[k] = await Ly(b64); };
  window.sravni = (a, x, isk) => { // isk: прямоугольники [x0,y0,x1,y1], которые не считаем
    const A = kesh[a].y, X = kesh[x].y, w = kesh[a].w, h = kesh[a].h, gist = new Uint32Array(256); let svet = 0, ploshad = 0, vsego = 0; const por = Math.round(0.08 * 255);
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
      let von = false; for (const r of isk) if (xx >= r[0] && xx < r[2] && yy >= r[1] && yy < r[3]) { von = true; break; } if (von) continue;
      const i = yy * w + xx, d = X[i] - A[i], p = d > 0 ? d : 0; vsego++; gist[p]++; svet += p; if (p > por) ploshad++;
    }
    let s = 0, pik = 0; const nado = Math.ceil(vsego * 0.999); for (let v = 0; v < 256; v++) { s += gist[v]; if (s >= nado) { pik = v; break; } }
    return { svet: +(svet / 255).toFixed(1), ploshad, pik: +(pik / 255).toFixed(3) };
  };
  window.zabud = () => { for (const k in kesh) delete kesh[k]; };
});

const itog = {}, osh = [];
for (const sc of SCEN) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true, locale: 'ru-RU' });
  const p = await ctx.newPage(); p.on('pageerror', e => osh.push(sc.imya + ': ' + e.message));
  const zap = { neon_prolet: 1 }; if (sc.blok) zap.neon_blok = sc.blok;
  await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zap);
  await p.goto(url); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(W / 2, 30);
  await p.waitForFunction(() => window.__neon.S.t >= 1, null, { timeout: 30000 }).catch(() => {});
  const podsk = () => p.evaluate(() => { const e = document.getElementById('podskazka'), r = e.getBoundingClientRect(), st = getComputedStyle(e); return { t: e.innerText + '|' + st.opacity + '|' + st.display + '|' + st.visibility, r: [Math.floor(r.left), Math.floor(r.top), Math.ceil(r.right), Math.ceil(r.bottom)] }; });
  const kadry = {}, pd = {};
  const snimi = async k => { kadry[k] = await p.screenshot(); pd[k] = await podsk(); fs.writeFileSync(path.join(OUT, `${sc.imya}_${k}.png`), kadry[k]); };
  const [a, cel] = await p.evaluate(k => { const S = window.__neon.S, a = S.doma.find(q => q.vlad === 1 && q.tip === 'hq'); const c = k.id != null ? S.doma[k.id] : { x: k.xy[0], y: k.xy[1] }; return [{ x: a.x, y: a.y }, { x: c.x, y: c.y }]; }, sc.k);
  const [ax, ay] = await p.evaluate(([x, y]) => window.__sv.vEkran(x, y), [a.x, a.y]);
  const [bx, by] = await p.evaluate(([x, y]) => window.__sv.vEkran(x, y), [cel.x, cel.y]);
  await snimi('A0'); await p.waitForTimeout(150); await snimi('A1');
  await p.mouse.move(ax, ay); await p.mouse.down(); for (let i = 1; i <= 3; i++) await p.mouse.move(ax + (bx - ax) * i / 3, ay + (by - ay) * i / 3);
  await p.waitForTimeout(200); await p.evaluate(c => window.__sv.fokusT(c), sc.f); await p.waitForTimeout(250);
  const zh = await p.evaluate(() => window.__sv.zhest()); await snimi('P');
  await p.mouse.up(); const t0 = Date.now();
  for (let i = 1; i <= 6; i++) { const zhd = t0 + 120 * i - Date.now(); if (zhd > 0) await p.waitForTimeout(zhd); await snimi('V' + i); }
  await ctx.close();
  // счёт
  await dek.evaluate(() => window.zabud());
  for (const k in kadry) await dek.evaluate(([k, s]) => window.zagr(k, s), [k, kadry[k].toString('base64')]);
  const isk = k => { const r = [[0, 0, W, VERH]]; if (pd[k].t !== pd.A0.t) { const u = [Math.min(pd[k].r[0], pd.A0.r[0]), Math.min(pd[k].r[1], pd.A0.r[1]), Math.max(pd[k].r[2], pd.A0.r[2]), Math.max(pd[k].r[3], pd.A0.r[3])]; if (u[2] > u[0] && u[3] > u[1]) r.push(u); } return r; };
  const m = k => dek.evaluate(([k, i]) => window.sravni('A0', k, i), [k, isk(k)]);
  const shum = await m('A1'), pricel = await m('P'), V = [];
  for (let i = 1; i <= 6; i++) V.push(await m('V' + i));
  const med = a => { const q = [...a].sort((x, y) => x - y); return (q[2] + q[3]) / 2; }, zalp = {}, zalpMed = {};
  for (const k of ['svet', 'ploshad', 'pik']) { zalp[k] = Math.max(...V.map(v => v[k])); zalpMed[k] = +med(V.map(v => v[k])).toFixed(3); } // медиана — сверка: максимум ловит вспышку попадания/захвата на весь экран
  itog[sc.imya] = { shum, pricel, zalp, zalpMed, V, zhest: zh, podskazka_isklyuchena: ['A1', 'P', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'].filter(k => isk(k).length > 1) };
}
fs.writeFileSync(path.join(OUT, 'zamer.json'), JSON.stringify({ koren: KOREN, mera: 'Y=0.2126R+0.7152G+0.0722B; свет=Σmax(0,Y−Y_A0); площадь: прирост>0.08; пик: 99,9-й перцентиль', itog, oshibki: osh }, null, 1));
const f = v => String(v).padStart(8);
console.log('сценарий  | мера     |     шум |  прицел |    залп | прицел/залп | залп-медиана');
for (const [s, r] of Object.entries(itog)) for (const k of ['svet', 'ploshad', 'pik']) console.log(s.padEnd(9), '|', k.padEnd(8), '|', f(r.shum[k]), '|', f(r.pricel[k]), '|', f(r.zalp[k]), '|', f(r.zalp[k] ? (r.pricel[k] / r.zalp[k]).toFixed(2) : '—'), '|', f(r.zalpMed[k]));
console.log('ошибки:', osh.length ? osh : 'нет'); console.log('кадры и JSON:', OUT);
await b.close(); srv.close();
