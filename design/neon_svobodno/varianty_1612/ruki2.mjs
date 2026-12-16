// Копия ruki_1612/ruki.mjs для варианта правил (16.12): + SC.zapis (галочки), + времена отпускания, + kraj/b_kl/kl/uhod/kadr в шаге.
// «Руками»: настоящие касания (CDP touch) по пробе «Свободный выстрел» и учёт каждой искры жеста.
// node ruki.mjs <папка proby> <сценарий.json> <итог.json>
// Сценарий: {blok:{...}, seed, sek, bot:false, moi:{id:n}, zhesty:[{imya, shagi:[{iz, cel|k, mesto, vbok, dolya, derzhi_ms, vedi_ms, cherez, zamok}], n_iz, n_cel, sbros:true}]}
// mesto (для cel): c — центр, b — ближний край (0,85 R), d — дальний край, s+ / s- — боковой (0,8 R), za — недолёт 1,1 R, zad — перелёт 1,1 R, pr — палец в точку mimo клеток вбок от центра
// Учёт: каждая своя искра (S.voiny, sv) получает сторожа на поле ubit; событие S.sob, что игра запишет следом, — её судьба.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const PROBY = path.resolve(process.argv[2]), SC = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')), OUT = process.argv[4];
const W = 390, H = 844, KADRY = path.join(path.dirname(new URL(import.meta.url).pathname), 'kadry');
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`;
const b = await pw.chromium.launch({ args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SC.dpr || 1, hasTouch: true, isMobile: true, locale: 'ru-RU' });
const p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
const zap = { neon_prolet: 1, neon_blok: SC.blok, ...(SC.zapis || {}) };
await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zap);
await p.goto(url + '?seed=' + (SC.seed || 5) + '&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 30000 });
await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(W / 2, 30);
await p.waitForFunction(s => window.__neon.S.t >= s, SC.sek || 1, { timeout: 60000 }).catch(() => {});
console.log('варианты', JSON.stringify(await p.evaluate(() => { const s = window.__neon.P.svob; return { tetiva: !!(s.tetiva && s.tetiva.vkl), shlang: !!(s.shlang && s.shlang.vkl), brosok: !!(s.brosok && s.brosok.vkl), opyty: localStorage.getItem('neon_opyty') }; })));
const cdp = await ctx.newCDPSession(p);
await p.evaluate(() => { window.__PU = []; for (const t of ['pointermove', 'pointerup', 'pointercancel', 'pointerdown']) document.getElementById('pole').addEventListener(t, e => { if (t === 'pointerup') (window.__UP = window.__UP || []).push(['up', window.__neon.S.t, performance.now()]); if (t === 'pointerdown') (window.__UP = window.__UP || []).push(['down', window.__neon.S.t, performance.now()]); window.__PU.push([t[7] || t[5], Math.round(e.clientX), Math.round(e.clientY), Math.round(performance.now()), e.pointerType]); if (window.__PU.length > 400) window.__PU.splice(0, 200); }, true); });
// учёт искр
await p.evaluate(bot => {
  const R = window.__R = { spisok: [], last: null, bot, sob: [] };
  const TIPY = new Set(['podmoga', 'udar', 'zahvat', 'mimo', 'kamen', 'vystrel', 'uzel', 'sshibka']);
  const ohrana = w => { let ub = w.ubit; Object.defineProperty(w, 'ubit', { configurable: true, enumerable: true, get() { return ub; }, set(v) { ub = v; if (v) { if (!w.__z) R.last = w; } else if (R.last === w) R.last = null; } }); };
  let naB = false, prevT = 0; R.kadr = [];
  function krug() { const S = window.__neon && window.__neon.S; if (S) {
      { const now = performance.now(); if (prevT) R.kadr.push(now - prevT); prevT = now; if (R.kadr.length > 5000) R.kadr.splice(0, 2500); const zh = window.__sv && window.__sv.zhest(); const na = !!(zh && zh.tk && S.doma.some(d => d.vlad === 1 && Math.abs(d.x - zh.tk.x) < 1e-6 && Math.abs(d.y - zh.tk.y) < 1e-6)); if (na !== naB) { naB = na; if (window.__UP) window.__UP.push([na ? 'na_svoej' : 'ushel', S.t, now]); } }
      if (!R.bot) { S.botT = 1e12; for (const d of S.doma) if (d.vlad === 2) { d.vystT = S.t; d.zar = 999; d.plan = null; } } /* соперник молчит: его планеты вечно на перезарядке */
      if (S.sob && !S.sob.__h) { const s = S.sob; s.__h = true; s.push = function (...a) { for (const e of a) { if (TIPY.has(e.tip) && R.last && !R.last.__z) { R.last.__z = { tip: e.tip, dom: e.dom, t: S.t, x: R.last.x, y: R.last.y }; R.last = null; } } return Array.prototype.push.apply(this, a); }; }
      for (const w of S.voiny) if (w.sv && w.vlad === 1 && !w.__r) { w.__r = 1; R.spisok.push({ w, iz: w.izId, t0: S.t, tw: performance.now(), cel: w.cel, v: w.v }); ohrana(w); }
    } requestAnimationFrame(krug); }
  krug();
}, !!SC.bot);
const ev = (f, a) => p.evaluate(f, a);
const sost = () => ev(() => { const S = window.__neon.S; return { t: S.t, veter: S.veter, doma: S.doma.map(d => ({ id: d.id, x: d.x, y: d.y, vlad: d.vlad, n: d.n, tip: d.tip, plan: d.plan ? { x: d.plan.x, y: d.plan.y, cel: d.plan.cel } : null, och: d.ochered.reduce((s, o) => s + o.ost, 0), vystT: d.vystT, zar: d.zar })) }; });
const rad = d => (d.tip === 'hq' ? 0.98 : 0.74) + Math.min(60, d.n) * 0.0045;
const ekr = (x, y) => ev(`window.__sv.vEkran(${x}, ${y})`);
const pole = await ev(() => { const S = window.__neon.S; return { kamni: (S.kamni || []).map(k => ({ cx: k.cx, cy: k.cy, r: k.r, R: k.R || 0 })), portaly: (S.portaly || []).map(q => ({ x: q.x, y: q.y })), zerkala: S.zerkala || null, veter: S.veter, zakon: !!window.__neon.S.veter }; });
const tach = async (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y, id: 1, radiusX: 8, radiusY: 8, force: 1 })) });
const zhdi = ms => p.waitForTimeout(ms);
async function zhest(sh, S0) {
  const D = id => S0.doma.find(d => d.id === id); const a = D(sh.iz); let tx, ty;
  if (sh.cel != null) { const c = D(sh.cel), L = Math.hypot(c.x - a.x, c.y - a.y), ux = (c.x - a.x) / L, uy = (c.y - a.y) / L, nx = -uy, ny = ux, r = rad(c); tx = c.x; ty = c.y;
    if (sh.dolya != null) { tx = a.x + (c.x - a.x) * sh.dolya; ty = a.y + (c.y - a.y) * sh.dolya; }
    const m = sh.mesto || 'c'; const k = { c: [0, 0], b: [-0.85, 0], d: [0.85, 0], 's+': [0, 0.8], 's-': [0, -0.8], za: [-1.1, 0], zad: [1.1, 0] }[m] || [0, 0];
    tx += ux * k[0] * r + nx * k[1] * r; ty += uy * k[0] * r + ny * k[1] * r; if (sh.vbok) { tx += nx * sh.vbok; ty += ny * sh.vbok; } if (sh.r_k != null) { tx = c.x + ux * sh.r_k * r; ty = c.y + uy * sh.r_k * r; } if (sh.b_k != null) { tx = c.x + nx * sh.b_k * r; ty = c.y + ny * sh.b_k * r; } const rp = c.tip === 'hq' ? 0.98 : 0.74; if (sh.kraj != null) { tx = c.x - ux * (rp + sh.kraj); ty = c.y - uy * (rp + sh.kraj); } if (sh.b_kl != null) { tx = c.x + nx * (rp + sh.b_kl); ty = c.y + ny * (rp + sh.b_kl); } if (sh.za_kl != null) { tx = c.x + ux * (rp + sh.za_kl); ty = c.y + uy * (rp + sh.za_kl); } if (sh.kl != null) { tx = a.x + ux * sh.kl; ty = a.y + uy * sh.kl; } }
  else [tx, ty] = sh.k;
  const [ax, ay] = await ekr(a.x, a.y), [bx, by] = await ekr(tx, ty);
  const put = [[ax, ay]]; if (sh.cherez != null) { const c = D(sh.cherez); put.push(await ekr(c.x, c.y)); } put.push([bx, by]);
  if (sh.pryamo) { await tach('touchStart', [[ax, ay]]); await zhdi(30); const m1 = tach('touchMove', [[(ax + bx) / 2, (ay + by) / 2]]); await m1; await tach('touchMove', [[bx, by]]); await zhdi(sh.derzhi_ms ?? 100); await tach('touchEnd', []); return { tochka: [+tx.toFixed(2), +ty.toFixed(2)], zh: null, luch_svob: null }; }
  const vedi = sh.vedi_ms ?? 120, N = Math.max(4, Math.round(vedi / 16)); // палец: касание каждые ~16 мс
  await tach('touchStart', [[ax, ay]]); await zhdi(30);
  const segs = put.length - 1; for (let s = 0; s < segs; s++) { const [x0, y0] = put[s], [x1, y1] = put[s + 1]; const n = Math.max(2, Math.round(N / segs)); for (let i = 1; i <= n; i++) { await tach('touchMove', [[x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]]); await zhdi(Math.max(1, vedi / N - 4)); } }
  let ox = bx, oy = by;
  const derzhi = async ms => { if (!sh.drozh_px) return zhdi(ms); const t0 = Date.now(); let i = 0; while (Date.now() - t0 < ms) { i++; const d = sh.drozh_px * (i % 2 ? 1 : -1); await tach('touchMove', [[bx + d, by]]); await zhdi(14); } await tach('touchMove', [[bx, by]]); };
  if (sh.zamok) { await derzhi(sh.derzhi_ms ?? 200); const [dx, dy] = sh.zamok; const kl = (await ekr(1, 0))[0] - (await ekr(0, 0))[0]; ox = bx + dx * kl; oy = by - dy * kl; if (sh.srazu) { const a1 = tach('touchMove', [[ox, oy]]), a2 = tach('touchEnd', []); await Promise.all([a1, a2]); const lu = await ev(([iz, x, y]) => { const L = window.__sv.luch(iz, x, y); return { konec: L.konec, dom: L.dom }; }, [sh.iz, tx, ty]); return { tochka: [+tx.toFixed(2), +ty.toFixed(2)], zh: null, luch_svob: lu }; } await tach('touchMove', [[ox, oy]]); await zhdi(sh.otryv_ms ?? 30); }
  else await derzhi(sh.derzhi_ms ?? 200);
  if (sh.kadr) await p.screenshot({ path: path.join(KADRY, sh.kadr + '.png') });
  if (sh.uhod) { await ev(() => window.__UP.push(['uhod', window.__neon.S.t, performance.now()])); const [ux2, uy2] = await ekr(sh.uhod[0], sh.uhod[1]); for (let i = 1; i <= 6; i++) { await tach('touchMove', [[bx + (ux2 - bx) * i / 6, by + (uy2 - by) * i / 6]]); await zhdi(14); } await zhdi(sh.uhod_ms ?? 500); if (sh.kadr_uhod) await p.screenshot({ path: path.join(KADRY, sh.kadr_uhod + '.png') }); }
  const zh = await ev(() => window.__sv.zhest());
  await tach('touchEnd', []);
  if (sh.kadry2) { const t0k = Date.now(); for (const [im, ms] of sh.kadry2) { const ost = ms - (Date.now() - t0k); if (ost > 0) await zhdi(ost); const st = await ev(() => +window.__neon.S.t.toFixed(2)); await p.screenshot({ path: path.join(KADRY, im + '.png') }); console.log('кадр', im, 'S.t', st); } }
  if (sh.kadr2) { await zhdi(sh.kadr2_ms ?? 600); await p.screenshot({ path: path.join(KADRY, sh.kadr2 + '.png') }); }
  const lu = await ev(([iz, x, y, cel]) => { const L = window.__sv.luch(iz, x, y), S = window.__neon.S, c = cel != null ? S.doma[cel] : null; const md = c ? Math.min(...L.tochki.map(q => Math.hypot(q.x - c.x, q.y - c.y))) : null; return { konec: L.konec, dom: L.dom, do_celi: md == null ? null : +md.toFixed(2), veter: S.veter }; }, [sh.iz, tx, ty, sh.cel ?? null]);
  return { tochka: [+tx.toFixed(2), +ty.toFixed(2)], zh, luch_svob: lu };
}
const rez = [];
const tmo = SC.tmo_ms || 40000;
for (const Z of SC.zhesty) {
  // ждём тишины: своих искр в полёте нет, очередей и приказов нет
  const t0w = Date.now(); while (Date.now() - t0w < tmo) { const q = await ev(() => { const S = window.__neon.S; return S.voiny.filter(w => w.vlad === 1).length + S.doma.filter(d => d.vlad === 1 && (d.ochered.length || d.plan)).length; }); if (!q) break; await zhdi(150); }
  if (Z.sbros !== false) await ev(([moi, niz, ncel, iz, cel, vl, nich]) => { const S = window.__neon.S; for (const id in moi) { const d = S.doma[id]; if (d.vlad !== 1) { d.vlad = 1; d.ochered = []; d.plan = null; } d.n = moi[id]; } for (const d of S.doma) if (d.vlad === 1) { d.vystT = -99; d.zar = 0; d.plan = null; d.kor = null; } if (iz != null) S.doma[iz].n = niz; if (cel != null && ncel != null) S.doma[cel].n = ncel; if (cel != null && vl != null) { const c = S.doma[cel]; c.vlad = vl; c.ochered = []; c.plan = null; c.prosh = null; } for (const id in (nich || {})) { const d = S.doma[id]; d.vlad = nich[id] < 0 ? 2 : 0; d.n = Math.abs(nich[id]); d.ochered = []; d.plan = null; d.prosh = null; } for (const id in {}) { const d = S.doma[id]; d.vlad = 0; d.n = nich[id]; d.ochered = []; d.plan = null; d.prosh = null; } }, [SC.moi || {}, Z.n_iz ?? 20, Z.n_cel ?? null, Z.shagi[0].iz, Z.shagi[0].cel ?? null, Z.cel_vlad ?? null, SC.nich || null]);
  await ev(() => { window.__UP = []; }); const S0 = await sost(); const nR = await ev(() => window.__R.spisok.length); const nOT = await ev(() => window.__otlov ? window.__otlov.spisok().length : 0);
  const posle = []; for (const sh of Z.shagi) { const g = await zhest(sh, S0); const s1 = await sost(); const oc = await ev(iz => { const q = window.__neon.S.doma[iz].ochered.slice(-1)[0], pl = window.__neon.S.doma[iz].plan; const o = q || pl; return o ? { tx: +o.tx?.toFixed?.(2) || +(o.x ?? 0).toFixed(2), ty: +o.ty?.toFixed?.(2) || +(o.y ?? 0).toFixed(2), rb: o.rb == null ? null : +o.rb.toFixed(3), v: o.v } : null; }, sh.iz); const pu = SC.pu ? await ev(() => window.__PU.slice(-6)) : null; posle.push({ ...g, pu, prikaz: oc, t: s1.t, iz_n: s1.doma[sh.iz].n, plan: s1.doma[sh.iz].plan, och: s1.doma[sh.iz].och }); if (sh.posle_ms) await zhdi(sh.posle_ms); }
  const t1w = Date.now(); let S1; while (Date.now() - t1w < tmo) { await zhdi(250); const q = await ev(n => { const S = window.__neon.S, R = window.__R; return R.spisok.slice(n).filter(e => !e.w.__z && S.voiny.includes(e.w)).length + S.doma.filter(d => d.vlad === 1 && (d.ochered.length || d.plan)).length; }, nR); if (!q) break; }
  await zhdi(200); S1 = await sost();
  const iskry = await ev(n => { const S = window.__neon.S; return window.__R.spisok.slice(n).map(e => ({ iz: e.iz, t0: +e.t0.toFixed(2), tw: Math.round(e.tw), cel: e.cel, v: e.v, z: e.w.__z ? { tip: e.w.__z.tip, dom: e.w.__z.dom, x: +e.w.__z.x.toFixed(2), y: +e.w.__z.y.toFixed(2), t: +e.w.__z.t.toFixed(2) } : S.voiny.includes(e.w) ? { tip: 'letit' } : { tip: e.w.ubit ? 'bez_sob' : 'propala', x: +e.w.x.toFixed(2), y: +e.w.y.toFixed(2) } })); }, nR);
  const zhur = await ev(n => window.__otlov ? window.__otlov.spisok().slice(n).filter(e => JSON.stringify(e).includes('ход')).map(e => JSON.stringify(e).slice(0, 200)) : [], nOT);
  const ups = await ev(() => window.__UP.slice()); const kd = await ev(() => { const k = window.__R.kadr.splice(0).sort((a, b) => a - b); return k.length ? { n: k.length, med: +k[k.length >> 1].toFixed(1) } : null; }); const r = { imya: Z.imya, ups, kd, shagi: Z.shagi, S0: S0.doma.filter(d => d.vlad === 1 || Z.shagi.some(s => s.cel === d.id)).map(d => ({ id: d.id, n: +d.n.toFixed(2), vlad: d.vlad })), S1: S1.doma.map(d => ({ id: d.id, n: +d.n.toFixed(2), vlad: d.vlad })), dt: +(S1.t - S0.t).toFixed(2), t0: S0.t, veter: S0.veter, posle, iskry, zhur };
  rez.push(r);
  const ush = iskry.length, cel = Z.shagi[0].cel, voshlo = iskry.filter(i => i.z.tip === 'podmoga' && i.z.dom === cel).length;
  const kuda = {}; for (const i of iskry) { const k = i.z.tip + (i.z.dom != null ? ':' + i.z.dom : ''); kuda[k] = (kuda[k] || 0) + 1; }
  console.log(Z.imya, '| ушло', ush, '| в цель', voshlo, '|', JSON.stringify(kuda), '| план после жеста', JSON.stringify(posle.map(q => q.plan && 1)), '| журнал', zhur.join(' ; ').slice(0, 160));
}
const dop = SC.eval ? await ev(SC.eval) : null; if (dop) console.log('eval', JSON.stringify(dop));
fs.writeFileSync(OUT, JSON.stringify({ pole, rez, osh, dop }, null, 1));
console.log('поле', JSON.stringify(pole)); console.log('ошибки:', osh.length ? osh : 'нет');
await b.close(); srv.close();
