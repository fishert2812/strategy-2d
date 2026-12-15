// Ручная проверка «Свободного выстрела» вдвоём: две вкладки одного Chromium (390×844, касания), связь вкладочная (?svyaz=vkladki).
// Хозяин зовёт, друг входит по коду; оба по очереди тянут «пальцем» от своих планет: в планету, в пустое место, в край (отскок),
// в портал, второй выстрел во время зарядки (приказ ждёт). Меряет: поворот поля у друга, нить прицела против пути искр,
// сверку полей сторон (отпечатки на общих тактах) на 20/40/60 с, приказы во время зарядки у обеих сторон, конец партии, ошибки страниц.
// Не шаг CI — инструмент. Запуск из корня репозитория: node proby/neon/svobodno/proverka_vdvoem.mjs [папка кадров=/tmp/vkladki]
// PW — путь к playwright (иначе глобальный); DOLGO — предел партии в секундах (300); PORTAL=1 — выйти с кодом 3, если в раскладе нет порталов
// (цикл: until PORTAL=1 node …; [ $? -ne 3 ]; do :; done). Идёт 2–5 минут.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const { chromium } = await import(process.env.PW || execSync('npm root -g').toString().trim() + '/playwright/index.mjs');
const PROBY = path.resolve(new URL('../..', import.meta.url).pathname), OUT = process.argv[2] || '/tmp/vkladki'; fs.mkdirSync(OUT, { recursive: true });
const FOK_MS = Math.round((JSON.parse(fs.readFileSync(path.join(PROBY, 'neon/svobodno/neon.json'), 'utf8')).svob.fokus.s + 0.15) * 1000);
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/?svyaz=vkladki`;
const D = JSON.parse(fs.readFileSync(new URL('./neon.json', import.meta.url))), PO = D.pole;
const b = await chromium.launch({ args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU' });
await ctx.addInitScript(() => { try { const o = JSON.parse(localStorage.getItem('neon_opyty') || '{}'); o.svob = 'vkl'; localStorage.setItem('neon_opyty', JSON.stringify(o)); } catch (_) {} });
const A = await ctx.newPage(), B = await ctx.newPage(), osh = [], plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
for (const [n, p] of [['хозяин', A], ['друг', B]]) { p.on('pageerror', e => osh.push(n + ' pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error') osh.push(n + ' console: ' + m.text()); }); p.on('response', r => { if (r.status() >= 400) osh.push(n + ' ' + r.status() + ' ' + r.url()); }); }
const chuzhie = e => /version\.txt|Failed to load resource/.test(e); // ../../version.txt есть только на сайте, у раздачи proby его нет
const kadr = async nm => { await Promise.all([A.screenshot({ path: `${OUT}/${nm}_hozyain.png` }), B.screenshot({ path: `${OUT}/${nm}_drug.png` })]); };

// ── вход: хозяин зовёт, друг по коду ──
await A.goto(URL0 + '&profil=a'); await A.waitForSelector('button[data-m="drug"]', { timeout: 20000 });
await A.click('button[data-m="drug"]'); await A.click('button[data-m="d_pozvat"]');
await A.waitForFunction(() => window.__onlajn.sost().kod, null, { timeout: 10000 }); const kod = await A.evaluate(() => window.__onlajn.sost().kod);
await B.goto(URL0 + '&profil=b&drug=' + kod);
await Promise.all([A, B].map(p => p.waitForFunction(() => window.__onlajn && window.__onlajn.sost().igra && window.__onlajn.sost().tik > 15, null, { timeout: 25000 })));
console.log('код', kod);

// запись в странице: каждый кадр — путь своих искр (V), отпечатки, выстрелы (vystT) и приказы зарядки точно известного поля Kc, нити ожидающих приказов в V
const zapis = () => { const Z = window.__z = { trk: {}, vyst: {}, plany: {}, planV: [], hody: [], ringV: 0, zolV: 0 }; const ON = window.__onlajn.ON, p0 = ON.poslat;
  ON.poslat = function (S, P, iz, v, takt, tk) { const r = p0.apply(this, arguments); if (tk) Z.hody.push({ iz, x: tk.x, y: tk.y, cel: tk.cel, t: S.t, r, rb: tk.rb == null ? 0 : tk.rb, luch: window.__sv.luch(iz, tk.x, tk.y).tochki.map(q => [q.x, q.y, q.razryv ? 1 : 0]), id0: S.sled }); return r; };
  const f = () => { const s = window.__onlajn.sost(), V = s.V, K = s.K; if (V && V.voiny) { for (const w of V.voiny) if (w.sv && w.vlad === 1) { const q = Z.trk[w.id] || (Z.trk[w.id] = { iz: w.izId, bok: w.bok, p: [] }); if (q.p.length < 400) q.p.push([w.x, w.y]); } if (V.voiny.some(w => w.sv && w.vlad === 1 && w.vysh)) Z.zolV++; }
    if (K) for (const d of K.doma) { if (d.vystT != null) (Z.vyst[d.id] = Z.vyst[d.id] || {})[d.vystT.toFixed(4)] = 1; if (d.plan) Z.plany[d.id + '@' + (d.vystT == null ? '-' : d.vystT.toFixed(4))] = 1; }
    if (V && V.doma) for (const [i, d] of V.doma.entries()) if (d.plan && d.vlad === 1 && Z.planV.length < 200) { const k = s.Ks.doma[i].plan; Z.planV.push({ id: i, rol: s.rol, V: [d.plan.x, d.plan.y], K: k ? [k.x, k.y] : null, dvlad: d.vlad }); }
    requestAnimationFrame(f); }; requestAnimationFrame(f); };
await A.evaluate(zapis); await B.evaluate(zapis);
{ const pv = await Promise.all([A, B].map(p => p.evaluate(() => { const s = window.__onlajn.sost(), V = s.V, K = s.K; return { rol: s.rol, svob: !!window.__sv.vid(), vid: window.__sv.vid(), hqV: V.doma.find(d => d.tip === 'hq' && d.vlad === 1).y, Kk: (K.kamni || []).map(k => [k.cx, k.cy]), Vk: (V.kamni || []).map(k => [k.cx, k.cy]), Kp: (K.portaly || []).map(q => [q.x, q.y]), Vp: (V.portaly || []).map(q => [q.x, q.y]) }; })));
  const [h, g] = pv, J = JSON.stringify, neg = a => a.map(([x, y]) => [-x, -y]);
  console.log('камней', h.Kk.length, 'порталов', h.Kp.length, 'вид', J(h.vid), J(g.vid));
  nado(h.hqV < 0 && g.hqV < 0 && J(h.Kk) === J(g.Kk) && J(h.Kp) === J(g.Kp) && J(g.Vk) === J(neg(g.Kk)) && J(g.Vp) === J(neg(g.Kp)) && J(h.Vk) === J(h.Kk) && h.svob && g.svob, `(а) у обоих своё Ядро внизу (y ${h.hqV}, ${g.hqV}); камни/порталы в общей партии одни, у друга отражены: ${J(g.Vp)} = −${J(g.Kp)}`);
  await kadr('nachalo'); if (process.env.PORTAL && !h.Kp.length) { console.log('порталов нет — PORTAL=1: выхожу с кодом 3, запусти снова'); await b.close(); srv.close(); process.exit(3); } }

const zhest = async (p, a, c, N = 8) => { const [A0, B0] = await p.evaluate(([a, c]) => [window.__neon.vPx(a.x, a.y), window.__neon.vPx(c.x, c.y)], [a, c]); await p.mouse.move(A0[0], A0[1]); await p.mouse.down(); for (let i = 1; i <= N; i++) { await p.mouse.move(A0[0] + (B0[0] - A0[0]) * i / N, A0[1] + (B0[1] - A0[1]) * i / N); if (N > 3) await p.waitForTimeout(16); } await p.waitForTimeout(FOK_MS); if (pricelN < 6 && N > 3) { pricelN++; await (p === A ? B : A).screenshot({ path: `${OUT}/pricel_${pricelN}_${p === A ? 'drug' : 'hozyain'}.png` }); } await p.mouse.up(); }; let pricelN = 0; /* кадр чужого прицела: вторая сторона, пока палец держит иглу */ /* палец держим до иглы (≥ svob.fokus.s): веер честно широкий, игла — детерминированный путь, проверки нити и отскока не зависят от случая */
// ── зеркала краёв: у друга отражены, полоса нарисована у обоих, нить и искры отскакивают на зеркале и гаснут на тёмном краю ──
{ const J = JSON.stringify, X = PO.shir / 2, [h, g] = await Promise.all([A, B].map(p => p.evaluate(() => { const s = window.__onlajn.sost(); return { K: s.K.zerkala || [], V: s.V.zerkala || [], hq: s.V.doma.find(d => d.tip === 'hq' && d.vlad === 1) }; })));
  console.log('зеркала K', J(h.K), 'у друга V', J(g.V));
  if (process.env.ZERKALA && !h.K.length) { console.log('зеркал нет — ZERKALA=1: выхожу с кодом 3'); await b.close(); srv.close(); process.exit(3); }
  if (h.K.length) {
    nado(J(h.V) === J(h.K) && J(g.K) === J(h.K) && J(g.V) === J(h.K.map(z => ({ s: -z.s, y0: -z.y1, y1: -z.y0 }))), `(з) зеркала: у хозяина V = K, у друга V = отражение K: ${J(g.V)}`);
    const piks = async (p, tochki) => { const buf = await p.screenshot(); return p.evaluate(async ([b64, T]) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); return T.map(([a, q]) => { const [px, py] = window.__sv.vEkran(a, q); let m = 0; for (let dx = -4; dx <= 4; dx++) { const d = x.getImageData(Math.round(px * c.width / innerWidth) + dx, Math.round(py * c.height / innerHeight), 1, 1).data; m = Math.max(m, d[0] + d[1] + d[2]); } return m; }); }, [buf.toString('base64'), tochki]); };
    const [pa, pb] = await Promise.all([[A, h], [B, g]].map(([p, s]) => piks(p, s.V.map(z => [z.s * (X - 0.06), (z.y0 + z.y1) / 2]).concat(s.V.map(z => [-z.s * (X - 0.06), -7])))));
    await kadr('zerkala'); console.log('яркость края (зеркала…, тёмный край…): хозяин', J(pa), 'друг', J(pb));
    nado([pa, pb].every(q => q.slice(0, 2).every(v => v > 450)), `(з) полоса зеркала видна у обоих (сумма RGB > 450): ${J(pa)} / ${J(pb)}`);
    const naZ = (Z, s, y) => Z.some(z => z.s === s && y >= z.y0 && y <= z.y1);
    const res = [];
    for (const [nm, p, s] of [['хозяин', A, h], ['друг', B, g]]) { /* ищем выстрел своей планеты, чья нить первой встречает край: в зеркале и вне его */
      const vybor = await p.evaluate(([X, Z]) => { const V = window.__onlajn.sost().V, r = {}; for (const d of V.doma.filter(d => d.vlad === 1)) for (const sd of [-1, 1]) for (let ye = -7; ye <= 7; ye += 0.25) { const L = window.__sv.luch(d.id, sd * (X - 0.02), ye), i = L.tochki.findIndex(q => Math.abs(q.x) > X - 0.15); if (i < 0) continue; const e = L.tochki[i], vz = Z.some(z => z.s === Math.sign(e.x) && e.y >= z.y0 + 0.3 && e.y <= z.y1 - 0.3), vne = !Z.some(z => z.s === Math.sign(e.x) && e.y >= z.y0 - 0.5 && e.y <= z.y1 + 0.5); const k = vz ? 'zerkalo' : vne ? 'temno' : null; if (k && !r[k]) r[k] = { d: { id: d.id, x: d.x, y: d.y }, t: { x: sd * (X - 0.02), y: ye } }; } return r; }, [X, s.V]);
      for (const vid of ['zerkalo', 'temno']) { const vb = vybor[vid]; if (!vb) { console.log(nm, vid, 'подходящего выстрела нет — пропуск'); continue; } const t = vb.t, iz = vb.d;
        const L = await p.evaluate(([id, x, y]) => window.__sv.luch(id, x, y), [iz.id, t.x, t.y]), q = p === A ? B : A, L2 = await q.evaluate(([id, x, y]) => window.__sv.luch(id, x, y), [iz.id, -t.x, -t.y]);
        const nazad = L.tochki.some((r, i) => i && Math.abs(L.tochki[i - 1].x) > X - 0.3 && Math.abs(r.x) < X - 0.6) || L.tochki.slice(-1)[0] && Math.abs(L.tochki.slice(-1)[0].x) < X - 0.6 && L.tochki.some(r => Math.abs(r.x) > X - 0.3), last = L.tochki[L.tochki.length - 1];
        const odno = L.tochki.length === L2.tochki.length && L.tochki.every((r, i) => Math.abs(r.x + L2.tochki[i].x) < 1e-6 && Math.abs(r.y + L2.tochki[i].y) < 1e-6) && L.konec === L2.konec;
        console.log(nm, vid, 'нить: точек', L.tochki.length, 'конец', L.konec, 'отскок', nazad, 'последняя', J([+last.x.toFixed(2), +last.y.toFixed(2)]), 'у другой стороны та же нить отражённо', odno);
        nado(vid === 'zerkalo' ? nazad : !nazad && L.konec === 'mimo' && Math.abs(last.x) > X - 0.2, `(б) ${nm}: нить в ${vid === 'zerkalo' ? 'зеркало отскакивает' : 'тёмный край кончается на краю'}`);
        nado(odno, `(б) ${nm} ${vid}: нить у другой стороны та же (отражена)`);
        const id0 = await p.evaluate(() => window.__onlajn.sost().V.sled); await zhest(p, iz, t); await p.waitForTimeout(600); await kadr(`vystrel_${vid}_${p === A ? 'h' : 'g'}`); await p.waitForTimeout(3400); res.push({ nm, vid, id0, p, iz: iz.id }); } }
    for (const [ri, r] of res.entries()) { const id1 = ri + 1 < res.length ? res[ri + 1].id0 : Infinity /* только искры этого залпа: следующий выстрел — новые номера */, z = await r.p.evaluate(() => window.__z), tr = Object.entries(z.trk).filter(([id, q]) => +id >= r.id0 && +id < id1 && q.iz === r.iz && q.p.length > 5).slice(0, 12).map(([, q]) => q.p);
      const otsk = tr.filter(P => { const mx = Math.max(...P.map(a => Math.abs(a[0]))); return mx > X - 0.5 && Math.abs(P[P.length - 1][0]) < mx - 0.8; }).length, gas = tr.filter(P => Math.abs(P[P.length - 1][0]) > X - 0.6).length;
      console.log(r.nm, r.vid, 'искр', tr.length, 'отскочили', otsk, 'погасли у края', gas);
      nado(tr.length > 0 && (r.vid === 'zerkalo' ? otsk >= tr.length * 0.7 : gas >= tr.length * 0.7 && otsk === 0), `(б) ${r.nm}: искры ${r.vid === 'zerkalo' ? 'отскочили от зеркала' : 'погасли на тёмном краю'}: ${r.vid === 'zerkalo' ? otsk : gas}/${tr.length}`); } } }

// цели в координатах своего поля V (своё — внизу)
const pole = p => p.evaluate(() => { const V = window.__onlajn.sost().V; return { t: V.t, doma: V.doma.map(d => ({ id: d.id, x: d.x, y: d.y, vlad: d.vlad, tip: d.tip, n: d.n, vystT: d.vystT, plan: !!d.plan })), portaly: (V.portaly || []).map(q => [q.x, q.y]), kamni: (V.kamni || []).map(k => [k.cx, k.cy]), itog: window.__onlajn.sost().itog }; });
const VIDY = ['planeta', 'pusto', 'kraj', 'portal', 'zaryadka', 'planeta', 'pusto', 'kraj'];
const vystrel = async (p, vid, nShot) => { const F = await pole(p); if (F.itog) return null; const moi = F.doma.filter(d => d.vlad === 1); if (!moi.length) return null;
  const iz = moi.find(d => d.tip === 'hq') && nShot % 3 === 0 ? moi.find(d => d.tip === 'hq') : moi[nShot % moi.length];
  const chuzh = F.doma.filter(d => d.vlad !== 1).sort((a, q) => Math.hypot(a.x - iz.x, a.y - iz.y) - Math.hypot(q.x - iz.x, q.y - iz.y));
  let c; if (vid === 'planeta' || vid === 'zaryadka') c = chuzh[0]; else if (vid === 'portal' && F.portaly.length) { const q = F.portaly.sort((a, q) => Math.hypot(a[0] - iz.x, a[1] - iz.y) - Math.hypot(q[0] - iz.x, q[1] - iz.y))[0]; c = { x: q[0], y: q[1] }; }
  else if (vid === 'kraj' || vid === 'portal') c = { x: (nShot % 2 ? 1 : -1) * (PO.shir / 2 - 0.25), y: Math.min(PO.vys / 2 - 1, iz.y + 2.2) };
  else { for (let i = 0; i < 40 && !c; i++) { const x = (Math.random() * 2 - 1) * (PO.shir / 2 - 0.6), y = iz.y + 1.5 + Math.random() * 5; if (F.doma.every(d => Math.hypot(d.x - x, d.y - y) > 1.3) && Math.hypot(x - iz.x, y - iz.y) > 1.6) c = { x, y }; } }
  if (!c) c = chuzh[0]; if (!c) return null;
  if (vid === 'zaryadka') { await zhest(p, iz, c, 3); const c2 = chuzh[1] || chuzh[0]; await zhest(p, iz, c2, 3); await p.waitForTimeout(150); await kadr('zaryadka_' + nShot); } /* второй жест сразу — планета ещё заряжается: приказ ждёт */
  else await zhest(p, iz, c);
  return { vid, iz: iz.id, c }; };

const vyst = { A: [], B: [] }, sverki = [];
const sverka = async nm => { const [a, q] = await Promise.all([A, B].map(p => p.evaluate(() => { const s = window.__onlajn.sost(); return { tc: s.tc, sled: s.sled, otk: s.otkatov, doma: s.K.doma.map(d => d.vlad + ':' + Math.floor(d.n)), t: s.K.t }; })));
  const obshch = Object.keys(a.sled).filter(k => k in q.sled), raz = obshch.filter(k => a.sled[k] !== q.sled[k]);
  const r = { nm, tcA: a.tc, tcB: q.tc, obshchih: obshch.length, raznyh: raz.length, otkatovA: a.otk, otkatovB: q.otk, tA: a.t.toFixed(1) }; sverki.push(r); console.log('сверка', JSON.stringify(r)); await kadr('sverka_' + nm); return r; };
const t0 = Date.now(); let n = 0, sv20 = false, sv40 = false, sv60 = false, konecT = 0;
while (Date.now() - t0 < (+process.env.DOLGO || 300) * 1000) {
  const sec = (Date.now() - t0) / 1000;
  if (!sv20 && sec > 20) { sv20 = true; await sverka(20); } if (!sv40 && sec > 40) { sv40 = true; await sverka(40); } if (!sv60 && sec > 60) { sv60 = true; await sverka(60); }
  const it = await A.evaluate(() => window.__onlajn.sost().itog); if (it) { konecT = sec; break; }
  if (n >= 14) { /* оба отстрелялись по разу всех видов — хозяин добивает: все свои планеты по Ядру друга, друг стреляет редко */
    const F = await pole(A), hq = F.doma.find(d => d.tip === 'hq' && d.vlad === 2); if (hq) for (const d of F.doma.filter(d => d.vlad === 1)) { await zhest(A, d, hq); vyst.A.push({ vid: 'dobit', iz: d.id }); }
    if (n % 3 === 0) { const rb = await vystrel(B, 'planeta', n); if (rb) vyst.B.push(rb); } await A.waitForTimeout(500); n++; continue; }
  const vid = VIDY[n % VIDY.length];
  const ra = await vystrel(A, vid, n); if (ra) vyst.A.push(ra); await A.waitForTimeout(500);
  const rb = await vystrel(B, VIDY[(n + 1) % VIDY.length], n + 1); if (rb) vyst.B.push(rb); await B.waitForTimeout(500);
  if (n === 3) await kadr('igra_' + n); n++;
}
if (!sv60) await sverka('konec');
await A.waitForTimeout(2500); await kadr('itog');

// ── разбор ──
const zA = await A.evaluate(() => window.__z), zB = await B.evaluate(() => window.__z); fs.writeFileSync(OUT + '/zapis.json', JSON.stringify({ zA, zB, vyst }));
const otkl = (q, h) => { const S = []; for (let i = 1; i < h.luch.length; i++) if (!h.luch[i][2]) S.push([h.luch[i - 1], h.luch[i]]); const d = (px, py, [a, c]) => { const dx = c[0] - a[0], dy = c[1] - a[1], L = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / L)); return Math.hypot(px - a[0] - u * dx, py - a[1] - u * dy); }; return Math.max(...doKonca(q, h).map(([x, y]) => Math.min(...S.map(s => d(x, y, s))))); };
const dlina = h => h.luch.reduce((a, p, i) => a + (i && !p[2] ? Math.hypot(p[0] - h.luch[i - 1][0], p[1] - h.luch[i - 1][1]) : 0), 0);
const doKonca = (q, h) => { const L = dlina(h) + 0.3, r = [q.p[0]]; let a = 0; for (let i = 1; i < q.p.length && i < 120; i++) { const st = Math.hypot(q.p[i][0] - q.p[i - 1][0], q.p[i][1] - q.p[i - 1][1]); if (st < 1.5) a += st; if (a > L) break; r.push(q.p[i]); } return r; }; // точки искры, пока она не прошла длину нити (скачок портала не в счёт)
const otklVse = (q, h) => { const S = []; for (let i = 1; i < h.luch.length; i++) if (!h.luch[i][2]) S.push([h.luch[i - 1], h.luch[i]]); const d = (px, py, [a, c]) => { const dx = c[0] - a[0], dy = c[1] - a[1], L = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / L)); return Math.hypot(px - a[0] - u * dx, py - a[1] - u * dy); }; return Math.max(...q.p.slice(0, 120).map(([x, y]) => Math.min(...S.map(s => d(x, y, s))))); };
const nit = (z, kto) => { let ok = 0, vse = 0, hud = 0, kraem = 0, primer = []; for (const [id, q] of Object.entries(z.trk)) { if (q.p.length <= 3) continue; const hh = z.hody.filter(h => h.iz === q.iz && h.id0 <= +id).slice(-2); if (!hh.length) continue; for (const h of hh.length > 1 ? [hh.sort((a, c) => otkl(q, a) - otkl(q, c))[0]] : hh) { vse++; /* искра — к одному из двух последних выстрелов своей планеты до неё: залп выходит по одной искре, а второй жест (приказ зарядки) мог прийти раньше конца первого залпа */
  const segs = []; for (let i = 1; i < h.luch.length; i++) if (!h.luch[i][2]) segs.push([h.luch[i - 1], h.luch[i]]);
  const dSeg = (px, py, [a, c]) => { const dx = c[0] - a[0], dy = c[1] - a[1], L = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / L)); return Math.hypot(px - a[0] - u * dx, py - a[1] - u * dy); };
  const pts = doKonca(q, h), mVse = otklVse(q, h); let sp = 0; const m = Math.max(...pts.map(([x, y], i) => { if (i) { const st = Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]); if (st < 1.5) sp += st; } return Math.min(...segs.map(s => dSeg(x, y, s))) - (h.rb || 0) * sp; })); /* веер честно широкий: искра «на нити», если ушла от линии не дальше ширины веера этого залпа (rb × пройденный путь) */ const dop = Math.abs(q.bok || 0) + 0.3; if (m <= dop) { ok++; if (mVse > dop) kraem++; } else { hud++; if (primer.length < 3) primer.push({ id: +id, iz: h.iz, t: +h.t.toFixed(2), m: +m.toFixed(2), dop: +dop.toFixed(2) }); } } }
  console.log(kto, 'нить/искры: искр', vse, 'на нити', ok, '(из них за концом нити ушли дальше — край струи задел цель краем:', kraem + ')', 'мимо нити', hud, JSON.stringify(primer)); return { vse, ok, hud, kraem }; };
const nA = nit(zA, 'хозяин'), nB = nit(zB, 'друг');
nado(nB.vse >= 10 && nB.hud <= Math.max(1, nB.vse * 0.05), `(б) у друга нить прицела = путь искр: ${nB.ok}/${nB.vse}`);
nado(nA.vse >= 10 && nA.hud <= Math.max(1, nA.vse * 0.05), `у хозяина нить прицела = путь искр: ${nA.ok}/${nA.vse}`);
nado(vyst.A.length >= 12 && vyst.B.length >= 12, `выстрелов: хозяин ${vyst.A.length}, друг ${vyst.B.length}; ходов с точкой ушло: ${zA.hody.length} / ${zB.hody.length}`);
nado(sverki.every(r => r.raznyh === 0) && sverki.length >= 1, '(в) поля сторон на общих тактах совпадают: ' + JSON.stringify(sverki.map(r => [r.nm, r.obshchih, r.raznyh, r.otkatovA, r.otkatovB])));
const vystS = z => JSON.stringify(Object.fromEntries(Object.entries(z.vyst).map(([k, v]) => [k, Object.keys(v).sort()])));
const tMin = Math.min(...[zA, zB].map(z => Math.max(0, ...Object.values(z.vyst).flatMap(v => Object.keys(v).map(Number))))) - 3;
const obr = z => Object.fromEntries(Object.entries(z.vyst).map(([k, v]) => [k, Object.keys(v).filter(t => +t < tMin).sort().join(',')]));
nado(JSON.stringify(obr(zA)) === JSON.stringify(obr(zB)), `(г) залпы (vystT) точно известного поля у сторон одни до t=${tMin.toFixed(1)}`);
const plA = Object.keys(zA.plany).filter(k => +k.split('@')[1] < tMin).sort(), plB = Object.keys(zB.plany).filter(k => +k.split('@')[1] < tMin).sort();
nado(plA.length > 0 && JSON.stringify(plA) === JSON.stringify(plB), `(г) приказы зарядки ждали у обеих сторон одни и те же: ${plA.length} / ${plB.length}`);
const plVB = zB.planV.filter(q => q.K), plVA = zA.planV.filter(q => q.K);
const zerk = (q, m) => Math.abs(q.V[0] - m * q.K[0]) < 1e-6 && Math.abs(q.V[1] - m * q.K[1]) < 1e-6;
nado(plVB.length > 0 && plVB.every(q => zerk(q, -1)), `(г) у друга нить ожидающего приказа в его повёрнутых координатах: ${plVB.length} кадров, верных ${plVB.filter(q => zerk(q, -1)).length}`);
nado(plVA.length > 0 && plVA.every(q => zerk(q, 1)), `у хозяина нить ожидающего приказа: ${plVA.length} кадров`);
nado(zB.zolV > 0, `(д) у друга золотые (обходные) искры были видны: ${zB.zolV} кадров (у хозяина ${zA.zolV})`);
const ka = await Promise.all([A, B].map(p => p.evaluate(() => ({ itog: window.__onlajn.sost().itog, kl: document.getElementById('konec').className, tit: (document.getElementById('ktitul') || {}).textContent, txt: (document.getElementById('ktext') || {}).textContent }))));
console.log('конец', JSON.stringify(ka), 'через', konecT, 'с');
nado(konecT > 0 && ka[0].itog && ka[0].itog === ka[1].itog && /on/.test(ka[0].kl) && /on/.test(ka[1].kl) && ka[0].kl !== ka[1].kl && !/undefined|NaN|\{/.test(ka[0].txt + ka[1].txt), '(е) конец партии у обоих верный: ' + ka.map(k => k.kl + ' «' + k.tit + '»').join(' / '));
const zh = await Promise.all([A, B].map(p => p.evaluate(() => (window.__otlov.spisok() || []).map(x => typeof x === 'string' ? x : JSON.stringify(x)).filter(x => /РАСХОЖДЕНИЕ/.test(x)).length)));
console.log('расхождений в журнале (хозяин, друг):', zh.join(', '));
const osh2 = osh.filter(e => !chuzhie(e)); nado(!osh2.length, `(ж) ошибок страниц нет (404 version.txt раздачи не в счёт: ${osh.length - osh2.length}): ` + JSON.stringify(osh2.slice(0, 5)));
console.log(plokho.length ? 'ПРОВАЛОВ ' + plokho.length : 'всё ок', '— кадры в', OUT);
await b.close(); srv.close(); process.exit(plokho.length ? 1 : 0);
