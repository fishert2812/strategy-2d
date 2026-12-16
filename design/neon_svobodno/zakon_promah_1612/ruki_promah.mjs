// Закон «Промах заряжает» настоящими касаниями (CDP touch) в headless Chromium 390×844. Основа — varianty_1612/ruki2.mjs (сервер, вход в партию, касания).
// node ruki_promah.mjs <папка proby> <stsenarii/X.json> <vyhod/X.json>
// Сценарий: { blok, seed, galka: true|false, dpr, kadry: true|false, opyty: [ {imya, vid: 'igla'|'veer', povtor: 1..5, vtoroj: true, kadry_zhizni: true} ] }
// Палец — от своего Ядра к точке у бокового края (на 93 % пути до края); точку выбирает луч прицела самой игры (window.__sv.luch): конец «mimo» за боковым краем, без зеркала рядом.
// igla — довести 120 мс и держать 900 мс (фокус s = 0,8 с — игла); veer — довести 100 мс и отпустить через 30 мс (широкий веер).
// Перед каждым залпом: своё Ядро n = 30 и заряжено (как sbros в ruki2). Компьютер играет (бот не выключается).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const PROBY = path.resolve(process.argv[2]), SC = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')), OUT = process.argv[4];
const W = 390, H = 844, KADRY = path.join(path.dirname(new URL(import.meta.url).pathname), 'kadry');
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`;
const b = await pw.chromium.launch({ args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SC.dpr || 2, hasTouch: true, isMobile: true, locale: 'ru-RU' });
const p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
const zap = { neon_prolet: 1, neon_blok: SC.blok, neon_opyty: SC.galka ? { sv_promah: 'vkl' } : {} };
await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zap);
await p.goto(url + '?seed=' + (SC.seed || 5) + '&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 30000 });
await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(W / 2, 30);
await p.waitForFunction(() => window.__neon.S.t >= 1, null, { timeout: 60000 }).catch(() => {});
const ev = (f, a) => p.evaluate(f, a), zhdi = ms => p.waitForTimeout(ms);
const vkl = await ev(() => ({ promah: !!(window.__neon.P.svob.promah && window.__neon.P.svob.promah.vkl), hran: localStorage.getItem('neon_opyty') /* proba.js читает sv_neon_opyty */, zerkala: window.__neon.S.zerkala }));
console.log('закон', JSON.stringify(vkl));
await ev(() => { const R = window.__R = { sob: [], iskry: [], zk: [], kadr: [] }; const TIPY = new Set(['mimo', 'otskok', 'zerkalo', 'podmoga', 'udar', 'zahvat', 'kamen', 'vystrel']); let prev = 0, bylo = '';
  function krug() { const S = window.__neon && window.__neon.S, now = performance.now(); if (prev) R.kadr.push(now - prev); prev = now; if (R.kadr.length > 20000) R.kadr.splice(0, 10000);
    if (S) { if (S.sob && !S.sob.__h) { const s = S.sob; s.__h = true; s.push = function (...a) { for (const e of a) if (TIPY.has(e.tip)) R.sob.push({ tip: e.tip, x: e.x == null ? null : +e.x.toFixed(2), y: e.y == null ? null : +e.y.toFixed(2), vlad: e.vlad, dom: e.dom, t: +S.t.toFixed(3), w: Math.round(performance.now()) }); if (R.sob.length > 30000) R.sob.splice(0, 15000); return Array.prototype.push.apply(this, a); }; }
      for (const w of S.voiny) if (w.sv && w.vlad === 1 && !w.__r) { w.__r = 1; R.iskry.push({ t: +S.t.toFixed(3), w: Math.round(performance.now()), iz: w.izId }); }
      const zz = (S.zerkala || []).filter(z => z.do != null).map(z => z.s + ':' + z.y0.toFixed(2) + ':' + z.do.toFixed(2)).join(','); if (zz !== bylo) { bylo = zz; R.zk.push({ t: +S.t.toFixed(3), w: Math.round(performance.now()), zz }); } }
    requestAnimationFrame(krug); } krug(); });
const cdp = await ctx.newCDPSession(p);
const tach = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y, id: 1, radiusX: 8, radiusY: 8, force: 1 })) });
const ekr = (x, y) => ev(`window.__sv.vEkran(${x}, ${y})`);
// Точка у края: луч из Ядра (id 0) уходит за боковой край в y, где нет зеркала, не ближе 1 кл. к углу.
async function tochka(isklyuchit = []) { return ev(isk => { const S = window.__neon.S, P = window.__neon.P, d = S.doma[0], Wd = P.pole.shir / 2, H2 = P.pole.vys / 2, out = [];
  for (const s of [1, -1]) for (const y of [-3, -2.5, -3.5, -2, -4, -1.5, -4.5, -1, -5, -0.5, 0, -5.5, 0.5, 1, 1.5, 2]) { if (isk.some(q => q.s === s && Math.abs(q.y - y) < 3)) continue; const L = Math.hypot(s * Wd - d.x, y - d.y), tx = d.x + (s * Wd - d.x) * 0.93, ty = d.y + (y - d.y) * 0.93, q = window.__sv.luch(0, tx, ty), e = q.tochki[q.tochki.length - 1];
    if (q.konec !== 'mimo' || (q.w && q.w.otsk) || Math.abs(e.x) < Wd - 0.01 || Math.abs(e.y) > H2 - 1 || (S.zerkala || []).some(z => z.s === s && e.y > z.y0 - 1.5 && e.y < z.y1 + 1.5)) continue;
    // веер тоже не должен задевать планеты: лучи ±0,14
    let ok = true; for (const u of [-0.14, 0.14]) { const ux = (tx - d.x), uy = (ty - d.y), q2 = window.__sv.luch(0, d.x + ux - uy * u, d.y + uy + ux * u); if (q2.konec !== 'mimo') ok = false; } out.push({ s, y: +e.y.toFixed(2), tx, ty, ok, L }); }
  out.sort((a, b) => (b.ok - a.ok)); return out[0] || null; }, isklyuchit); }
async function sbros() { await ev(() => { const S = window.__neon.S, d = S.doma[0]; d.n = Math.max(d.n, 30); d.vystT = -99; d.zar = 0; d.plan = null; d.ochered = []; }); }
async function zalp(T, vid) { const [ax, ay] = await ekr(0, -5.6).then(async () => { const d = await ev(() => { const d = window.__neon.S.doma[0]; return [d.x, d.y]; }); return ekr(d[0], d[1]); }), [bx, by] = await ekr(T.tx, T.ty);
  const vedi = vid === 'igla' ? 120 : 100, derzhi = vid === 'igla' ? 900 : 30, N = Math.max(4, Math.round(vedi / 16)); const w0 = await ev(() => performance.now()), t0 = await ev(() => window.__neon.S.t);
  await tach('touchStart', [[ax, ay]]); await zhdi(30); for (let i = 1; i <= N; i++) { await tach('touchMove', [[ax + (bx - ax) * i / N, ay + (by - ay) * i / N]]); await zhdi(Math.max(1, vedi / N - 4)); } await zhdi(derzhi); await tach('touchEnd', []);
  const tUp = await ev(() => window.__neon.S.t); return { w0, t0, tUp }; }
const sobS = (t) => ev(t => window.__R.sob.filter(e => e.t >= t), t), iskS = t => ev(t => window.__R.iskry.filter(e => e.t >= t), t);
async function zhdatT(dt, maxMs = 120000) { const t0 = await ev(() => window.__neon.S.t), w = Date.now(); while (Date.now() - w < maxMs) { const q = await ev(() => [window.__neon.S.t, window.__neon.S.itog]); if (q[1] || q[0] - t0 >= dt) return q; await zhdi(100); } return null; }
const kadr = async im => { const f = path.join(KADRY, im + '.png'); await p.screenshot({ path: f }); const st = await ev(() => ({ t: +window.__neon.S.t.toFixed(2), zk: (window.__neon.S.zerkala || []).filter(z => z.do != null).map(z => ({ s: z.s, y0: +z.y0.toFixed(2), y1: +z.y1.toFixed(2), ost: +(z.do - window.__neon.S.t).toFixed(2) })) })); console.log('кадр', im, JSON.stringify(st), Math.round(fs.statSync(f).size / 1024) + ' КБ'); return st; };
const rez = []; let isk = [];
for (const O of SC.opyty) for (let k = 0; k < (O.povtor || 1); k++) {
  // ждём: нет своего зеркала из промахов и 4,5 с с прошлого залпа (заряд края забыт)
  await zhdatT(O.pauza_s ?? 4.5); await sbros(); if (await ev(() => window.__neon.S.itog)) { console.log('партия кончилась'); break; }
  const T = await tochka([]); if (!T) { console.log(O.imya, 'нет точки'); continue; } isk.push({ s: T.s, y: T.y });
  const z = await zalp(T, O.vid); await zhdatT(3); const sob = await sobS(z.t0), isk1 = await iskS(z.t0);
  const moi = sob.filter(e => e.vlad === 1), zr0 = sob.find(e => e.tip === 'zerkalo'), zr = zr0 && { ...zr0, s: Math.sign(zr0.x) }, mimo = moi.filter(e => e.tip === 'mimo' && Math.sign(e.x) === T.s && Math.abs(e.x) > 4.4);
  const r = { imya: O.imya + ' #' + (k + 1), T: { s: T.s, y: T.y, veer_chist: T.ok }, tUp: +(z.tUp - z.t0).toFixed(2), iskr: isk1.length, mimo_u_kraya: mimo.length, mimo_y: mimo.map(e => e.y), moi_sob: moi.reduce((a, e) => (a[e.tip + (e.dom != null ? ':' + e.dom : '') + (e.tip === 'mimo' ? (Math.abs(e.x) > 4.4 ? ':bok' + Math.sign(e.x) : ':verh/niz') : '')] = (a[e.tip + (e.dom != null ? ':' + e.dom : '') + (e.tip === 'mimo' ? (Math.abs(e.x) > 4.4 ? ':bok' + Math.sign(e.x) : ':verh/niz') : '')] || 0) + 1, a), {}), y_razmah: mimo.length ? +(Math.max(...mimo.map(e => e.y)) - Math.min(...mimo.map(e => e.y))).toFixed(2) : null,
    zerkalo: zr ? { y: zr.y, s: Math.sign(zr.x), t: zr.t, ot_pervoj_iskry_ms: isk1[0] ? zr.w - isk1[0].w : null, ot_pervoj_iskry_t: isk1[0] ? +(zr.t - isk1[0].t).toFixed(2) : null, ot_pervogo_mimo_ms: mimo[0] ? zr.w - mimo[0].w : null, ot_otpuska_ms: null } : null };
  if (zr && O.kadry && SC.kadry) r.kadr_svezhee = await kadr(SC.galka ? 'promah_svezhee' : 'bez_galki');
  if (!zr && O.kadry && SC.kadry && !SC.galka) r.kadr = await kadr('bez_galki');
  if (zr && O.vtoroj) { await sbros(); const z2 = await zalp(T, 'igla'); await zhdatT(O.zhdat2_s || 8); const s2 = (await sobS(z2.t0)).filter(e => e.vlad === 1), i2 = await iskS(z2.t0); const kuda = {}; for (const e of s2) if (['podmoga', 'udar', 'zahvat', 'mimo', 'kamen'].includes(e.tip)) { const kk = e.tip + (e.dom != null ? ':' + e.dom : '') + (e.tip === 'mimo' ? (Math.abs(e.x) > 4.4 ? ':bok' + Math.sign(e.x) + '@y' + Math.round(e.y) : ':verh/niz') : ''); kuda[kk] = (kuda[kk] || 0) + 1; }
    const dom = await ev(() => window.__neon.S.doma.map(d => ({ id: d.id, tip: d.tip, vlad: d.vlad, x: +d.x.toFixed(1), y: +d.y.toFixed(1) })));
    const zk2 = (await sobS(z2.t0)).filter(e => e.tip === 'zerkalo').map(e => ({ s: Math.sign(e.x), y: e.y, t: e.t, vlad: e.vlad })); r.vtoroj = { zerkal_rodilos: zk2,  iskr: i2.length, otskok: s2.filter(e => e.tip === 'otskok').length, kuda, dom: dom.filter(d => Object.keys(kuda).some(k => k.split(':')[1] == d.id)) }; }
  if (zr && O.kadry_zhizni) { const t9 = zr.t + 8.6; await ev(() => 0); const w = Date.now(); while (Date.now() - w < 120000) { const t = await ev(() => window.__neon.S.t); if (t >= t9) break; await zhdi(60); } if (SC.kadry) r.kadr_tusk = await kadr('promah_tuskneet');
    const w2 = Date.now(); while (Date.now() - w2 < 60000) { const zk = await ev(() => (window.__neon.S.zerkala || []).filter(z => z.do != null).length); if (!zk) break; await zhdi(30); } const zkLog = await ev(() => window.__R.zk.slice()); const rod = zkLog.find(q => q.t >= zr.t - 0.05 && q.zz.split(',').some(e => e.startsWith(zr.s + ':'))); const key = rod && rod.zz.split(',').find(e => e.startsWith(zr.s + ':')); const ush = key && zkLog.find(q => q.t > rod.t && !q.zz.includes(key)); r.zhizn = { rod_t: rod && rod.t, ushlo_t: ush && ush.t, zhil_t: rod && ush ? +(ush.t - rod.t).toFixed(2) : null, zhil_ms: rod && ush ? ush.w - rod.w : null, key, log: zkLog.slice(-8) }; }
  rez.push(r); console.log(JSON.stringify(r));
}
const kd = await ev(() => window.__R.kadr.slice().sort((a, b) => a - b)); const itog = await ev(() => ({ t: window.__neon.S.t, itog: window.__neon.S.itog }));
fs.writeFileSync(OUT, JSON.stringify({ vkl, rez, osh, itog, kadr_med: kd[kd.length >> 1] }, null, 1)); console.log('ошибки:', osh.length ? osh : 'нет', 'партия', JSON.stringify(itog));
await b.close(); srv.close();
