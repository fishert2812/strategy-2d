// «Промах заряжает» (заряд на планете, d.zp) касаниями: CDP touch в headless Chromium 390×844, dpr 2. Основа — ruki_promah.mjs (сервер, вход в партию, жест).
// node kas_zaryad.mjs <galka 1|0> <vyhod.json> [povtor=2]
// Уровень 1.3 (blok 1, uroven 2), seed 5, компьютер играет. Повтор: (А) обычный залп иглой в ничью планету c (её гарнизон перед залпом = 40, чтобы не взять, своё Ядро n = 30 → 15 искр);
// (Б) залп иглой в пустоту за боковой край → заряд Ядра, кадр до/после, яркость кольца вокруг Ядра; (В) такой же залп, как (А), уже заряженный. «Снял» = сумма ur событий udar стороны 1 по c.
// Потом до 60 с партии ждём заряд у планеты компьютера и снимаем её.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const PROBY = path.resolve(new URL('../../../proby', import.meta.url).pathname), GALKA = process.argv[2] === '1', OUT = process.argv[3], POV = +(process.argv[4] || 2), UROV = (process.argv[5] || '1.2').split('.').map(Number); // uroven: blok.uroven (1.2 = уровень 1.3)
const W = 390, H = 844, KADRY = path.join(path.dirname(new URL(import.meta.url).pathname), 'kadry'); fs.mkdirSync(KADRY, { recursive: true });
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`;
const b = await pw.chromium.launch({ args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'ru-RU' });
const p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
const zap = { neon_prolet: 1, neon_blok: { blok: UROV[0], uroven: UROV[1], proigr: 0, vBloke: 0, boss: 0 }, neon_opyty: GALKA ? { sv_promah: 'vkl' } : {} };
await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); }, zap);
await p.goto(url + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 30000 });
await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(W / 2, 30);
await p.waitForFunction(() => window.__neon.S.t >= 1, null, { timeout: 60000 }).catch(() => {});
const ev = (f, a) => p.evaluate(f, a), zhdi = ms => p.waitForTimeout(ms);
const vkl = await ev(() => ({ promah: !!(window.__neon.P.svob.promah && window.__neon.P.svob.promah.vkl), hran: localStorage.getItem('neon_opyty') }));
console.log('закон', JSON.stringify(vkl));
await ev(() => { const R = window.__R = { sob: [] }; function krug() { const S = window.__neon && window.__neon.S; if (S && S.sob && !S.sob.__h) { const s = S.sob; s.__h = true; s.push = function (...a) { for (const e of a) if (['udar', 'zahvat', 'mimo', 'kamen', 'zaryad', 'obhod'].includes(e.tip)) R.sob.push({ tip: e.tip, dom: e.dom, vlad: e.vlad, ur: e.ur, ves: e.ves, t: +S.t.toFixed(3) }); return Array.prototype.push.apply(this, a); }; } requestAnimationFrame(krug); } krug(); });
const cdp = await ctx.newCDPSession(p);
const tach = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y, id: 1, radiusX: 8, radiusY: 8, force: 1 })) });
const ekr = (x, y) => ev(([x, y]) => window.__sv.vEkran(x, y), [x, y]);
async function zhdatT(dt) { const t0 = await ev(() => window.__neon.S.t), w = Date.now(); while (Date.now() - w < 120000) { const q = await ev(() => [window.__neon.S.t, window.__neon.S.itog]); if (q[1] || q[0] - t0 >= dt) return; await zhdi(80); } }
const derzhat = () => ev(() => { const S = window.__neon.S; for (const d of S.doma) if (d.vlad === 1 && d.tip === 'hq') d.n = Math.max(d.n, 40); });
async function zhest(tx, ty) { const d = await ev(() => { const d = window.__neon.S.doma[0]; d.n = 30; d.vystT = -99; d.zar = 0; d.plan = null; d.ochered = []; return [d.x, d.y]; }); const [ax, ay] = await ekr(d[0], d[1]), [bx, by] = await ekr(tx, ty);
  const t0 = await ev(() => window.__neon.S.t); await tach('touchStart', [[ax, ay]]); await zhdi(30); for (let i = 1; i <= 8; i++) { await tach('touchMove', [[ax + (bx - ax) * i / 8, ay + (by - ay) * i / 8]]); await zhdi(12); } await zhdi(900); await tach('touchEnd', []); return t0; }
// яркость: средняя (R+G+B)/3 в кольце 0,75…1,6 клетки вокруг центра планеты (свечение шире тела)
async function yarko(ids) { const buf = await p.screenshot(); return ev(async ([b64, ids]) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const k = c.width / innerWidth, S = window.__neon.S;
  return ids.map(id => { const d = S.doma[id], [px, py] = window.__sv.vEkran(d.x, d.y), [qx] = window.__sv.vEkran(d.x + 1, d.y), U = (qx - px) * k; let s = 0, n = 0; const D = x.getImageData(Math.round(px * k - 1.7 * U), Math.round(py * k - 1.7 * U), Math.round(3.4 * U), Math.round(3.4 * U)).data, w = Math.round(3.4 * U);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const r = Math.hypot(i - 1.7 * U, j - 1.7 * U) / U; if (r < 0.75 || r > 1.6) continue; const o = (j * w + i) * 4; s += (D[o] + D[o + 1] + D[o + 2]) / 3; n++; } return +(s / n).toFixed(1); }); }, [buf.toString('base64'), ids]); }
const kadr = async im => { const f = path.join(KADRY, im + '.png'); await p.screenshot({ path: f }); return Math.round(fs.statSync(f).size / 1024) + ' КБ'; };
const pustota = () => ev(() => { const S = window.__neon.S, d = S.doma[0], P = window.__neon.P, Wd = P.pole.shir / 2; for (const s of [1, -1]) for (const y of [-3, -2, -4, -1, -5, 0]) { const tx = d.x + (s * Wd - d.x) * 0.93, ty = d.y + (y - d.y) * 0.93, q = window.__sv.luch(0, tx, ty); if (q.konec === 'mimo' && !(q.w && q.w.otsk)) return [tx, ty]; } return null; });
const cel = () => ev(() => { const S = window.__neon.S, d = S.doma[0]; const c = S.doma.filter(c => c.vlad === 0 && window.__sv.luch(0, c.x, c.y).dom === c.id).sort((a, b) => Math.hypot(a.x - d.x, a.y - d.y) - Math.hypot(b.x - d.x, b.y - d.y))[0]; return c ? { id: c.id, x: c.x, y: c.y } : null; });
async function vCel(c) { await ev(id => { window.__neon.S.doma[id].n = 40; }, c.id); const n0 = await ev(id => window.__neon.S.doma[id].n, c.id), zp0 = await ev(() => window.__neon.S.doma[0].zp || 0); const t0 = await zhest(c.x, c.y); await zhdatT(4); await derzhat();
  const s = await ev(t => window.__R.sob.filter(e => e.t >= t), t0); const ud = s.filter(e => e.vlad === 1 && e.dom === c.id && (e.tip === 'udar' || e.tip === 'zahvat')), zr = s.find(e => e.tip === 'zaryad' && e.dom === 0);
  return { zp_do: +zp0.toFixed(2), ves: zr ? +zr.ves.toFixed(3) : 1, udarov: ud.length, snyal: +ud.reduce((a, e) => a + (e.ur || 0), 0).toFixed(2), n_do: n0, n_posle: +(await ev(id => window.__neon.S.doma[id].n, c.id)).toFixed(2), chuzhih_udarov: s.filter(e => e.dom === c.id && e.vlad === 2).length, zp_posle: +(await ev(() => window.__neon.S.doma[0].zp || 0)).toFixed(2) }; }
// компьютер замирает на время опыта: его планеты не стреляют (n = 0, очередь пуста), потом гарнизоны возвращаются
await ev(() => { function f() { const S = window.__neon && window.__neon.S; if (S) for (const d of S.doma) { if (window.__zamri && d.vlad === 2) { if (d.__n == null) d.__n = d.n; d.n = 0; d.ochered = []; d.plan = null; } else if (d.__n != null) { if (d.vlad === 2) d.n = d.__n; d.__n = null; } } requestAnimationFrame(f); } f(); });
const zamri = async v => { await ev(v => { window.__zamri = v; }, v); if (v) await zhdatT(3); };
const rez = []; let kadrov = 0;
for (let k = 0; k < POV; k++) { await derzhat(); await zamri(true); const c = await cel(), T = await pustota(); if (!c || !T) { console.log('нет цели/пустоты', c, T); break; }
  const A = await vCel(c); await zamri(false); await zhdatT(1.5);
  const zpA = await ev(() => window.__neon.S.doma[0].zp || 0), y0 = await yarko([0]); if (k === 0) { await kadr(GALKA ? 'do_zalpa' : 'bez_galki_do'); kadrov++; }
  const t0 = await zhest(T[0], T[1]); await zhdatT(3.5); await derzhat(); const s = await ev(t => window.__R.sob.filter(e => e.t >= t && e.vlad === 1), t0);
  const zpB = await ev(() => window.__neon.S.doma[0].zp || 0), y1 = await yarko([0]); if (k === 0) { await kadr(GALKA ? 'posle_mimo' : 'bez_galki_posle'); kadrov++; }
  const B = { zp_do: +zpA.toFixed(2), mimo: s.filter(e => e.tip === 'mimo').length, kamen: s.filter(e => e.tip === 'kamen').length, zp_posle: +zpB.toFixed(2), yarko_do: y0[0], yarko_posle: y1[0] };
  await zamri(true); const C = await vCel(c); const r = { cel: c.id, A_obychnyj: A, B_mimo: B, V_zaryazhennyj: C }; rez.push(r); console.log(JSON.stringify(r)); await zamri(false); await zhdatT(2); }
// заряд у компьютера: ждём до 60 с партии
// KOMP_ZP=1: заряд компьютеру кладётся руками (только проверка вида: виден ли он в его цвете)
if (process.env.KOMP_ZP) { const id = await ev(() => window.__neon.S.doma.find(d => d.vlad === 2 && d.tip === 'hq').id); const y0 = await yarko([id]); await ev(id => { window.__neon.S.doma[id].zp = 12.8; }, id); await zhdatT(0.5); const y1 = await yarko([id]); await kadr('komp_zaryad_ruchnoj'); console.log('компьютер, заряд руками 12,8: яркость кольца', y0[0], '→', y1[0]); await ev(id => { window.__neon.S.doma[id].zp = 0; }, id); }
let komp = null; { const w = Date.now(); while (Date.now() - w < 240000) { await derzhat(); const q = await ev(() => { const S = window.__neon.S; const d = S.doma.find(d => d.vlad === 2 && d.zp > 0); return { t: S.t, itog: S.itog, d: d ? { id: d.id, zp: d.zp, tip: d.tip } : null, s2: window.__R.sob.filter(e => e.vlad === 2 && (e.tip === 'mimo' || e.tip === 'kamen')).length, z2: window.__R.sob.filter(e => e.vlad === 2 && e.tip === 'zaryad').length }; });
  if (q.d) { const dr = await ev(id => { const S = window.__neon.S; return S.doma.filter(c => c.vlad === 2 && c.id !== id && !(c.zp > 0) && c.tip === S.doma[id].tip).map(c => c.id).slice(0, 1); }, q.d.id); const y = await yarko([q.d.id, ...dr]); if (kadrov < 3 && GALKA) { await kadr('komp_zaryad'); kadrov++; } komp = { ...q, yarko: y, sravnenie_s: dr }; break; }
  if (q.itog || q.t > 200) { komp = { net: true, ...q }; break; } await zhdi(150); } if (!komp) komp = { net: true, timeout: true, ...(await ev(() => ({ t: window.__neon.S.t, s2: window.__R.sob.filter(e => e.vlad === 2 && (e.tip === 'mimo' || e.tip === 'kamen')).length }))) }; }
console.log('компьютер', JSON.stringify(komp));
fs.writeFileSync(OUT, JSON.stringify({ vkl, rez, komp, osh }, null, 1)); console.log('ошибки:', osh.length ? osh : 'нет');
await b.close(); srv.close();
