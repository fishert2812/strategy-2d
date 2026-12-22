// Робот-нажатия, проверка ДО починки (main 31c4261). Общая обвязка: сервер на proby/, браузер, поле из письма, жест, замер искр.
// Код игры не меняется. Читаем только окна для тестов: window.__neon (S, novaya), window.__sv (vEkran, zhest, pricel), window.__otlov (чёрный ящик).
// Замер «куда пришли искры»: каждый кадр робот смотрит S.voiny; искра игрока, которая пропала из списка, ведётся дальше от последнего места
// по своей скорости и ветру до первого круга попадания (подробно — в otkryt). Самопроверка: sled_iskr.mjs.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const pw = require('playwright');
export const OUT = process.env.OUT || '/tmp/proverka_robot'; // папка данных: до починки /tmp/proverka_robot, после — OUT=/tmp/proverka_robot_posle
const PROBY = path.resolve(new URL('../../../../proby', import.meta.url).pathname);
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };

// Поля из писем Романа (телефон av4q9etw). blok/uroven — как в походе; moi — какие планеты отдать игроку (как palec.mjs → SC.moi), если на поле одна своя.
export const POLYA = {
  '4.2': { pis: '1797826007415.json', blok: 4, uroven: 1, moi: null },
  '7.1': { pis: '1797851345605.json', blok: 7, uroven: 0, moi: [2, 4, 5] },
  '7.3': { pis: '1797851524076.json', blok: 7, uroven: 2, moi: null },
};

export async function zapusk({ W = 390, H = 844 } = {}) {
  const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const b = await pw.chromium.launch();
  return { srv, b, url: `http://127.0.0.1:${srv.address().port}/neon/svobodno/`, W, H, async stop() { await b.close(); srv.close(); } };
}

// Открыть поле письма. Вернёт страницу и сверку поля с письмом.
export async function otkryt(Z, kl, { zakon = null, W = Z.W, H = Z.H, dpr = 1 } = {}) {
  const F = POLYA[kl], pis = JSON.parse(fs.readFileSync('/tmp/logi/' + F.pis, 'utf8'));
  const ctx = await Z.b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dpr, hasTouch: true, locale: 'ru-RU' });
  const p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  const zap = { neon_prolet: 1, neon_partij: 300, neon_blok: { blok: F.blok, uroven: F.uroven, proigr: 0, vBloke: 0, boss: 0 } };
  await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zap);
  await p.goto(Z.url + '?test=1&skorost=2' + (zakon ? '&zakon=' + zakon : ''));
  await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 60000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1500); await p.mouse.click(W / 2, 30);
  await p.waitForFunction(() => window.__neon.S && window.__neon.S.t > 0.2, null, { timeout: 60000 });
  await p.evaluate(() => { // замер искр: каждый кадр
    // Искра пропала из S.voiny — она пришла. Кадр здесь длинный (искра проходит 0,3–0,5 клетки за кадр), поэтому от последнего
    // места робот ведёт её дальше по её же скорости и ветру (шаг 0,02 клетки, до 2 клеток) до первого круга попадания (sim.js → rPop):
    // своя планета, кроме цели залпа (w.cel), искру пропускает (svob.svoi_propuskayut), своя планета-источник — до выхода. За краем поля — «мимо» (−1).
    const R = window.__rob = { ziv: new Map(), prishli: [] };
    const rPop = (P, d) => d.rk != null ? P.svob.r_pop * d.rk : (d.tip === 'hq' ? P.svob.r_hq : P.svob.r_pop) * (P.popkorn && d.tip !== 'hq' ? P.popkorn.razmer || 1 : 1);
    const kuda = (S, P, e) => { const sk = Math.hypot(e.ux, e.uy) * e.sk || 1, vx = e.ux * e.sk + e.vet, vy = e.uy * e.sk, l = Math.hypot(vx, vy) || 1; let x = e.x, y = e.y;
      for (let i = 0; i <= 100; i++) { if (Math.abs(x) > P.pole.shir / 2 + 0.05 || Math.abs(y) > P.pole.vys / 2 + 0.05) return -1;
        for (const d of S.doma) { if (Math.hypot(d.x - x, d.y - y) >= rPop(P, d)) continue; if (d.id === e.iz && !e.vysh) continue; if (P.svob.svoi_propuskayut && d.vlad === 1 && d.id !== e.cel && e.vlBylo[d.id] === 1) continue; return d.id; }
        x += vx / l * 0.02; y += vy / l * 0.02; } return -1; };
    const kadr = () => { const S = window.__neon.S, P = window.__neon.P; if (S) { const vid = new Set(); for (const w of S.voiny) { if (w.vlad !== 1 || !w.sv) continue; vid.add(w); if (!R.ziv.has(w)) R.ziv.set(w, { iz: w.izId, t0: S.t }); const e = R.ziv.get(w); Object.assign(e, { x: w.x, y: w.y, ux: w.ux, uy: w.uy, sk: w.sk, vet: w.vet || 0, cel: w.cel, vysh: w.vysh, ubit: w.ubit, vlBylo: S.doma.map(d => d.vlad) }); }
      for (const [w, e] of R.ziv) if (!vid.has(w) || e.ubit) { R.ziv.delete(w); R.prishli.push({ iz: e.iz, v: kuda(S, P, e), t: S.t }); } }
      requestAnimationFrame(kadr); };
    requestAnimationFrame(kadr); });
  return { p, ctx, pis, osh, F };
}

// Новая партия на том же поле: novaya(), отдать планеты, ждать начала.
export async function zanovo(o, { moi = o.F.moi, n = 15, ждатьT = 0.4 } = {}) {
  await o.p.evaluate(() => { window.__neon.novaya(); });
  await o.p.waitForFunction(t => window.__neon.S && window.__neon.S.t > t, ждатьT, { timeout: 30000 });
  if (moi) await o.p.evaluate(([ids, n]) => { for (const id of ids) { const d = window.__neon.S.doma[id]; d.vlad = 1; d.n = n; } }, [moi, n]);
  await o.p.evaluate(() => { window.__rob.prishli.length = 0; window.__rob.ziv.clear(); });
}

export const pole = o => o.p.evaluate(() => ({ t: window.__neon.S.t, veter: window.__neon.P.veter ? window.__neon.P.veter.sila * (window.__neon.S.veter || 1) : 0, doma: window.__neon.S.doma.map(d => ({ id: d.id, x: d.x, y: d.y, vlad: d.vlad, n: d.n, tip: d.tip, r: ((d.tip === 'hq' ? 0.98 : 0.74) + Math.min(60, d.n) * 0.0045) * (window.__neon.P.popkorn && d.tip !== 'hq' ? window.__neon.P.popkorn.razmer : 1) })) /* r — радиус круга планеты, как main.js → radius */ }));
export const ekr = (o, x, y) => o.p.evaluate(([x, y]) => window.__sv.vEkran(x, y), [x, y]);
export const hody = (o, posle = 0) => o.p.evaluate(t => window.__otlov.spisok().filter(e => e[1] === 'ход').map(e => e.slice(2).join(' | ')), posle);

// Жест: точки мира [[x,y],...], общее время ms (равномерно по длине пути), удержание в конце, снимок до отрыва.
// События пальца шлёт сама страница (PointerEvent touch на холст #pole) по часам страницы: шаг ~16 мс, как палец iPhone;
// точки пути берутся через равные 16 мс жеста (телефон 60 Гц); если кадр игры занят, события уходят пачкой, но все и по порядку.
// Playwright mouse.move здесь ждёт кадр (~100 мс на шаг) и жест в 450 мс растягивался на 2,6 с.
// koal = k > 0: каждое pointermove несёт getCoalescedEvents — k точек пути между событиями (палец iPhone 240 Гц под кадром 60 Гц); 0 — пусто (как подмена на [e]).
export async function zhest(o, tochki, { ms = 300, derzhi = 150, kadr = null, otpusti = true, shag = 16, koal = +(process.env.KOAL || 0) } = {}) {
  const px = []; for (const [x, y] of tochki) px.push(await ekr(o, x, y));
  const r = await o.p.evaluate(async ({ px, ms, derzhi, shag, koal }) => {
    const cv = document.getElementById('pole'), pid = window.__robId = (window.__robId || 10) + 1, pe = (tip, x, y, k) => new PointerEvent(tip, { clientX: x, clientY: y, pointerId: pid, isPrimary: true, pointerType: 'touch', bubbles: true, cancelable: true, buttons: tip === 'pointerup' ? 0 : 1, ...(k ? { coalescedEvents: k } : {}) }), ev = (tip, x, y, k) => cv.dispatchEvent(pe(tip, x, y, k));
    const seg = []; for (let i = 1; i < px.length; i++) seg.push(Math.hypot(px[i][0] - px[i - 1][0], px[i][1] - px[i - 1][1])); const L = seg.reduce((a, b) => a + b, 0) || 1;
    const tochka = f => { let d = f * L; for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const q = seg[i] ? Math.min(1, d / seg[i]) : 1; return [px[i][0] + (px[i + 1][0] - px[i][0]) * q, px[i][1] + (px[i + 1][1] - px[i][1]) * q]; } d -= seg[i]; } return px[px.length - 1]; };
    const sleep = t => new Promise(ok => setTimeout(ok, t)); ev('pointerdown', px[0][0], px[0][1]); const t0 = performance.now(); let n = 0;
    if (px.length > 1) { const K = Math.max(1, Math.ceil(ms / shag)); for (let k = 1; k <= K; k++) { const zhd = t0 + k * shag - performance.now(); if (zhd > 0) await sleep(zhd); const [x, y] = tochka(k / K); let ko = null; if (koal > 0) { ko = []; for (let j = 1; j <= koal; j++) { const [cx, cy] = tochka((k - 1 + j / koal) / K); ko.push(pe('pointermove', cx, cy)); } } ev('pointermove', x, y, ko); n++; } } /* точки пути каждые shag мс, как палец телефона 60 Гц: все по порядку, без слияния (если кадр занят, события идут пачкой) */
    const vedenie = performance.now() - t0; if (derzhi) await sleep(derzhi);
    return { vedenie, n, doOtryva: { zh: window.__sv.zhest(), otz: Object.keys(window.__sv.pricel().otz).map(Number), us: (window.__sv.pricel().us || []).length, t: window.__neon.S.t } };
  }, { px, ms, derzhi, shag, koal });
  if (kadr) await o.p.screenshot({ path: kadr });
  if (otpusti) await otpustit(o, px[px.length - 1]);
  return r;
}
export const otpustit = (o, [x, y]) => o.p.evaluate(([x, y]) => document.getElementById('pole').dispatchEvent(new PointerEvent('pointerup', { clientX: x, clientY: y, pointerId: window.__robId, isPrimary: true, pointerType: 'touch', bubbles: true, buttons: 0 })), [x, y]);
// Короткое касание (тычок): вниз, сдвиг, вверх через ms.
export async function tychok(o, [x, y], { ms = 80, sdvig = [0, 0] } = {}) { const [a, b] = await ekr(o, x, y), [c, d] = await ekr(o, x + sdvig[0], y + sdvig[1]); return o.p.evaluate(async ({ a, b, c, d, ms }) => { const cv = document.getElementById('pole'), pid = window.__robId = (window.__robId || 10) + 1, ev = (tip, x, y) => cv.dispatchEvent(new PointerEvent(tip, { clientX: x, clientY: y, pointerId: pid, isPrimary: true, pointerType: 'touch', bubbles: true, buttons: tip === 'pointerup' ? 0 : 1 })); ev('pointerdown', a, b); await new Promise(ok => setTimeout(ok, ms / 2)); ev('pointermove', c, d); await new Promise(ok => setTimeout(ok, ms / 2)); ev('pointerup', c, d); return window.__neon.S.t; }, { a, b, c, d, ms }); }

// Ждать, пока искры игрока долетят: не меньше ms, потом пока живые есть (до 6 с).
export async function zhdatIskry(o, ms = 1500) { await o.p.waitForTimeout(ms); for (let i = 0; i < 30; i++) { const n = await o.p.evaluate(() => window.__rob.ziv.size); if (!n) break; await o.p.waitForTimeout(200); } return o.p.evaluate(() => window.__rob.prishli.slice()); }

// Сводка: по каждой планете-источнику — куда пришли её искры {iz: {v: k}}.
export function svod(prishli) { const r = {}; for (const e of prishli) { (r[e.iz] = r[e.iz] || {})[e.v] = (r[e.iz][e.v] || 0) + 1; } return r; }
// Главная цель планеты: куда пришло больше всего её искр.
export const glavnaya = m => +Object.entries(m).sort((a, b) => b[1] - a[1])[0][0];

// Чисто видна ли цель X из планеты d по прямой: ни одна другая планета не ближе своего радиуса + zazor к отрезку.
export function vidit(doma, d, X, zazor = 0.15, rk = 1) { const ax = X.x - d.x, ay = X.y - d.y, l2 = ax * ax + ay * ay; for (const q of doma) { if (q.id === d.id || q.id === X.id) continue; const f = Math.max(0, Math.min(1, ((q.x - d.x) * ax + (q.y - d.y) * ay) / l2)); if (Math.hypot(d.x + ax * f - q.x, d.y + ay * f - q.y) < (q.tip === 'hq' ? 0.98 : 0.74 * rk) + zazor) return false; } return true; }
// Расстояние от точки q до ломаной.
export function doLomanoj(T, q) { let b = 1e9; for (let i = 1; i < T.length; i++) { const [x0, y0] = T[i - 1], [x1, y1] = T[i], ax = x1 - x0, ay = y1 - y0, l2 = ax * ax + ay * ay || 1, f = Math.max(0, Math.min(1, ((q.x - x0) * ax + (q.y - y0) * ay) / l2)); b = Math.min(b, Math.hypot(x0 + ax * f - q.x, y0 + ay * f - q.y)); } return b; }
