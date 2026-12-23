// Прицел в обычном бою по кадрам подряд: живая игра в браузере, часы страницы двигаем сами по 1/60 с, палец шлёт события как телефон.
// Каждый кадр: усы (длина, яркость, полуширина), отзыв планет, притухание поля и картинка целиком (98×211). Код игры не меняется.
// Запуск: node kadry.mjs [вывод.json] [фильтр жестов]; POLYA=1.0,7.1 — бои, FOTO=71,72 — снимки кадров в вывод. Мигание = перемена туда и обратно или скачок за один кадр.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const pw = createRequire(import.meta.url)('playwright'), PROBY = process.env.PROBY || path.resolve(new URL('../../../proby', import.meta.url).pathname), W = 390, H = 844;
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const b = await pw.chromium.launch(), url = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`, vyvod = process.argv[2] || '/tmp/kadry.json', filtr = process.argv[3];

export async function otkryt(blok, uroven) {
  const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, locale: 'ru-RU' }), p = await c.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  await p.addInitScript(z => { for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); let s = 7; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const pn = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window); let ruch = false, T = 0, och = []; performance.now = () => ruch ? T : pn(); window.requestAnimationFrame = f => ruch ? och.push(f) : raf(t => ruch ? och.push(f) : f(t));
    window.__ruch = () => { T = pn(); ruch = true; }; window.__kadr = () => { T += 1000 / 60; const q = och; och = []; for (const f of q) f(T); return q.length; }; }, { neon_prolet: 1, neon_partij: 300, neon_blok: { blok, uroven, proigr: 0, vBloke: 0, boss: 0 } });
  await p.goto(url + '?test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 60000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1500); await p.mouse.click(W / 2, 30); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t > 0.3, null, { timeout: 60000 });
  await p.evaluate(() => { window.__ruch(); }); await p.waitForTimeout(100); return { p, c, osh };
}
// zhest: { moi — сколько своих планет, put(doma) → [[x, y, кадров], …] точки мира: до точки за столько кадров; {stoj: n} }
export const snyat = (o, zh) => o.p.evaluate(({ zh, W, H }) => {
  const N = window.__neon, S = N.S, P = N.P, sv = window.__sv, cv = document.getElementById('pole'), m = document.createElement('canvas'); m.width = 98; m.height = 211; const g = m.getContext('2d', { willReadFrequently: true });
  const hq = S.doma.find(d => d.vlad === 1 && d.tip === 'hq') || S.doma.find(d => d.vlad === 1), dr = S.doma.filter(d => d !== hq && d.tip !== 'hq').sort((a, b) => Math.hypot(a.x - hq.x, a.y - hq.y) - Math.hypot(b.x - hq.x, b.y - hq.y)); for (let i = 0; i < zh.moi - 1; i++) dr[i].vlad = 1;
  const moi = [hq, ...dr.slice(0, zh.moi - 1)], chuzh = S.doma.filter(d => d.vlad !== 1).sort((a, b) => b.y - a.y), tihо = () => { if (!zh.boj) { S.voiny.length = 0; S.botT = 99; for (const d of S.doma) { d.n = Math.max(d.n, 0); d.ochered = []; } } for (const d of moi) { d.vlad = 1; d.n = 20; } };
  const T = q => typeof q[0] === 'string' ? (() => { const d = q[0][0] === 'm' ? moi[+q[0].slice(1)] : q[0] === 'H' ? S.doma.find(d => d.vlad === 2 && d.tip === 'hq') || chuzh[0] : chuzh[+q[0].slice(1) % chuzh.length]; return [d.x + (q[2] || 0), d.y + (q[3] || 0), q[1]]; })() : q;
  const ev = (t, x, y) => { const [cx, cy] = sv.vEkran(x, y); cv.dispatchEvent(new PointerEvent(t, { clientX: cx, clientY: cy, pointerId: 5, isPrimary: true, pointerType: 'touch', bubbles: true, cancelable: true, buttons: t === 'pointerup' ? 0 : 1 })); };
  const F = [], mig = []; let pr = null, prpr = null; const kadr = (x, y, faza) => { tihо(); window.__kadr(); g.drawImage(cv, 0, 0, 98, 211); const a = g.getImageData(0, 0, 98, 211).data, q = new Float32Array(98 * 211); let s = 0; for (let i = 0; i < q.length; i++) s += q[i] = (a[i * 4] + a[i * 4 + 1] + a[i * 4 + 2]) / 3; const pc = sv.pricel(), z = sv.zhest();
    let d1 = 0, dm = 0, vm = 0; if (pr) for (let i = 0; i < q.length; i++) { const d = Math.abs(q[i] - pr[i]); d1 += d; if (d > dm) { dm = d; vm = i; } }
    let tr = 0; if (prpr) for (let i = 0; i < q.length; i++) { const u = pr[i] - prpr[i], v = q[i] - pr[i]; if (u * v < 0) tr += Math.min(Math.abs(u), Math.abs(v)); } /* туда и обратно */
    F.push({ faza, x, y, w: z ? z.F : null, tk: !!(z && z.tk), us: pc.us.map(u => [+u.dl.toFixed(3), +u.a.toFixed(3), +u.h.toFixed(3)]), otz: Object.fromEntries(Object.entries(pc.otz).map(([k, v]) => [k, +v[0].toFixed(3)])), bl: pc.blik, sr: s / q.length, d1: d1 / q.length, dm, vm: [vm % 98, vm / 98 | 0], tr: tr / q.length, n: z ? z.n : '', ...(zh.foto && zh.foto.includes(F.length) ? { foto: cv.toDataURL('image/jpeg', 0.9) } : {}) }); prpr = pr; pr = q; };
  const put = zh.put.map(T); let [x, y] = put[0]; for (let i = 0; i < 40; i++) kadr(x, y, 'до'); zh.bez || ev('pointerdown', x, y);
  put.slice(1).forEach(([a, b, n], k) => { const x0 = x, y0 = y; for (let i = 1; i <= n; i++) { x = x0 + (a - x0) * i / n; y = y0 + (b - y0) * i / n; if (x !== x0 || y !== y0) ev('pointermove', x, y); kadr(x, y, 'ш' + k); } }); ev(zh.otmena === false ? 'pointerup' : 'pointercancel', x, y); for (let i = 0; i < 30; i++) kadr(x, y, 'после');
  return { F, moi: moi.map(d => d.id), veter: P.veter ? P.veter.sila : 0, zerk: (S.zerkala || []).length, doma: S.doma.map(d => [d.id, d.x, d.y, d.vlad, d.tip]) };
}, { zh, W, H });

export const ZHESTY = {
  'одна, стоит': { moi: 1, put: [['m0'], ['c0', 20], ['c0', 80]] },
  'одна, ведёт медленно': { moi: 1, put: [['m0'], ['c0', 20], [-3, 3, 180], [3, 3, 240]] },
  'одна, ведёт быстро': { moi: 1, put: [['m0'], ['c0', 12], [-3, 3, 40], [3, 3, 40], [-3, 2, 40]] },
  'держит, рывок, держит': { moi: 1, put: [['m0'], ['c0', 15], ['c0', 60], ['c1', 5], ['c1', 60]] },
  'три планеты': { moi: 3, put: [['m0'], ['m1', 15], ['m2', 15], ['c0', 20], ['c0', 50], ['c1', 60], ['c1', 40]] },
  'пополнение своей': { moi: 3, put: [['m0'], ['m1', 15], ['m1', 40], ['m1', 20, 1.2, 0], ['m1', 20], ['m2', 20], ['m2', 40]] },
  'в Ядро': { moi: 2, put: [['m0'], ['m1', 15], ['H', 25], ['H', 60]] },
  'назад на свою и снова': { moi: 1, put: [['m0'], ['c0', 15], ['c0', 30], ['m0', 15], ['c0', 15], ['m0', 15], ['c0', 15]] },
  'без пальца': { moi: 1, put: [['m0'], ['m0', 100]], bez: 1 },
  'идёт бой, стоит': { moi: 2, boj: 1, put: [['m0'], ['m1', 15], ['c0', 20], ['c0', 150]] },
};
if (import.meta.url === 'file://' + process.argv[1]) { const R = {}; for (const [bl, ur] of (process.env.POLYA || '1.0,7.1').split(',').map(s => s.split('.').map(Number))) for (const k in ZHESTY) { if (filtr && !k.includes(filtr)) continue; const o = await otkryt(bl, ur), r = await snyat(o, { ...ZHESTY[k], foto: (process.env.FOTO || '').split(',').filter(Boolean).map(Number) }); r.osh = o.osh; R[bl + '.' + ur + ' ' + k] = r; await o.c.close();
    const A = r.F, sk = (f) => { let m = 0, n = 0; for (let i = 1; i < A.length; i++) { const v = f(A[i - 1], A[i]); if (v > m) { m = v; n = i; } } return m.toFixed(2) + '@' + n; }, vk = i => (a, b) => a.us[0] && b.us[0] ? Math.abs(a.us[0][i] - b.us[0][i]) : 0; let sbr = 0, vkl = 0; for (let i = 1; i < A.length; i++) { if (A[i - 1].w != null && A[i].w > A[i - 1].w + 0.01) sbr++; if (!!A[i].us.length !== !!A[i - 1].us.length) vkl++; }
    console.log(`${bl}.${ur} ${k}: кадров ${A.length}, скачок длины ${sk(vk(0))} яркости ${sk(vk(1))} ширины ${sk(vk(2))}; веер сброшен ${sbr}, ус вкл/выкл ${vkl}; картинка за кадр ${sk((a, b) => b.d1)}, туда-обратно ${sk((a, b) => b.tr)}, ошибок ${r.osh.length}`); } fs.writeFileSync(vyvod, JSON.stringify(R)); await b.close(); srv.close(); }
