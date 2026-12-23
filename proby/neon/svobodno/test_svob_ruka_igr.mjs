// test_L174, «рука игр»: в каждой игре палец отпущен — либо искры ушли, либо поле сразу ответило знаком. Молчание — поломка, даже если так задумано правилами: игрок причины не видит.
// Роман 23.12: «Гроздь тоже баганутая руками нормально не пересылается ! Не отправляет воинов !!»; «даешь начинает шарик мигать думаешь можно стрельнуть а он не стреляет».
// Касания, не мышь: быстрые, дрожащие, кривые, мимо края, со вторым пальцем, пересылка своим; планеты с 0–3 искрами; соперник живой. Игры — из rezhimy/spisok.json (gotov: true).
// «Ушло» — новые искры игрока на поле, «знак» — кольцо у планеты или пальца либо отказ самой планеты. Словам модуля жеста (window.__zhest) тест не верит.
// Самопроверка: в каждой игре знаки отказа выключаются — бросок с пустой планеты обязан дать красное.
// Чистый отказ у Ядра в «Грозди» принимается, если Ядро ответило. Чего не ловит: заметен ли знак глазу (это смотрит приёмщик по кадру), живой Safari.
// Запуск: PW=…/playwright/index.mjs node test_svob_ruka_igr.mjs <адрес /neon/svobodno/> [игра]
const URL0 = process.argv[2], ODNA = process.argv[3], pw = await import(process.env.PW), PL = pw.chromium || pw.default.chromium, b = await PL.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const spisok = (await (await fetch(URL0 + 'rezhimy/spisok.json')).json()).rezhimy.filter(r => r.gotov && (!ODNA || r.k === ODNA));

const POLE = () => { // выполняется на странице: расстановка и чтение поля, одинаковые для всех игр
  let bylo = new Set(), znak = [], start = 0, kachala = new Set(); (function f() { if (!window.__nemoj) window.rz.D.forEach((d, i) => { if (d && (d.rano > 0 || d.kach > 0)) kachala.add(i); }); requestAnimationFrame(f); })(); // отказ планеты бывает уже при касании, поэтому помним его весь жест
  const S = () => window.rz.S, moi = () => S().pl.filter(d => d.vlad === 1 && d.doma !== false && !d.letit), vSet = () => (S().iskry || []).filter(w => w.vlad === 1);
  const ekr = d => { const V = window.rz.V, e = V.naEkran(d.x, d.y), q = V.el.getBoundingClientRect(); return { id: d.id, x: e.x + q.left, y: e.y + q.top, r: d.r * V.m }; };
  const V = window.rz.V, K0 = V.kolco; V.kolco = (x, y, ...o) => { if (!window.__nemoj) znak.push([x, y]); return K0.call(V, x, y, ...o); };
  window.__ruka = {
    hod: () => S().chej != null,
    otpustil: () => { znak = []; },
    para: (iskr, svoim) => { for (const d of S().pl.filter(d => d.tip !== 'hq' && d.y < 0).sort((p, q) => p.y - q.y)) if (moi().filter(d => d.tip !== 'hq').length < 2 && !d.vlad) { d.vlad = 1; d.n = 20; } const M = moi().filter(d => d.tip !== 'hq'), do_ = (p, q) => Math.hypot(p.x - q.x, p.y - q.y); let l = 1e9, a, c; for (const p of M) for (const q of S().pl) { if (q === p || (q.vlad === 1) !== !!svoim || svoim && q.tip === 'hq' || q.letit) continue; const u = do_(p, q); if (u < l) { l = u; a = p; c = q; } } if (!a) return null;
      a.n = iskr; a.rost = 0; if (svoim) c.n = svoim; if (a.zar != null) a.zar = -9; bylo = new Set(vSet()); znak = []; kachala = new Set(); start = S().hod ?? 0; window.__ugol = a.a; const daleko = u => Math.min(9, ...S().pl.filter(q => q !== a).map(q => Math.hypot(a.x + Math.cos(u) * a.r * 1.4 - q.x, a.y + Math.sin(u) * a.r * 1.4 - q.y))), ug = Array.from({ length: 16 }, (_, i) => i * Math.PI / 8).sort((u, v) => daleko(v) - daleko(u))[0], k = [Math.cos(ug), Math.sin(ug)]; return { y: ekr(S().pl.find(q => q.tip === 'hq' && q.vlad === 1)), a: { ...ekr(a), bok: ekr({ x: a.x + k[0] * a.r * 1.4, y: a.y + k[1] * a.r * 1.4, r: 0 }) }, c: ekr(c) }; } /* мимо края — с той стороны, где до других планет дальше всего */,
    ishod: ([id, px, py, yid]) => { const s = S(), d = s.pl[id], p = V.vPole(px - V.el.getBoundingClientRect().left, py - V.el.getBoundingClientRect().top); if (s.chej != null ? s.hod !== start || d.a !== window.__ugol : vSet().some(w => !bylo.has(w)) || (d.och || []).length) return 'ушло';
      return znak.some(([x, y]) => Math.min(Math.hypot(x - d.x, y - d.y), Math.hypot(x - p.x, y - p.y)) < 1.5) || kachala.has(id) || yid != null && (kachala.has(yid) || znak.some(([x, y]) => Math.hypot(x - s.pl[yid].x, y - s.pl[yid].y) < 1.5)) ? 'знак' : null; } };
};
const put = (a, c, n, drozh = 0, duga = 0) => Array.from({ length: n + 1 }, (_, i) => { const f = i / n, k = i && i < n ? 1 : 0, L = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, s = k * (duga * Math.sin(Math.PI * f) + (i % 2 ? drozh : -drozh)); return [a[0] + (c[0] - a[0]) * f - (c[1] - a[1]) / L * s, a[1] + (c[1] - a[1]) * f + (c[0] - a[0]) / L * s]; });
const P = q => [q.x, q.y], bok = q => P(q.bok), korotko = (a, c, l) => { const L = Math.hypot(c.x - a.x, c.y - a.y); return [a.x + (c.x - a.x) / L * l, a.y + (c.y - a.y) / L * l]; };
// [имя, искр в планете, искр в своей планете-цели (0 — цель чужая), путь, длительность, второй палец, обязано уйти]
const ZHESTY = [['обычный', 20, 0, (a, c) => put(P(a), P(c), 10), 250, 0, 1], ['быстрый взмах', 20, 0, (a, c) => put(P(a), P(c), 4), 60, 0, 1], ['медленный', 20, 0, (a, c) => put(P(a), P(c), 20), 1000, 0, 1], ['дрожащий', 20, 0, (a, c) => put(P(a), P(c), 14, 8), 350, 0, 1], ['дугой', 20, 0, (a, c) => put(P(a), P(c), 14, 0, 30), 350, 0, 1],
  ['начат мимо края', 20, 0, (a, c) => put(bok(a), P(c), 10), 250, 0, 1], ['второй палец лежит', 20, 0, (a, c) => put(P(a), P(c), 8), 250, 1, 1], ['толчок 20 точек', 20, 0, (a, c) => put(P(a), korotko(a, c, 20), 5), 90, 0, 0], ['пересылка своей полной', 20, 20, (a, c) => put(P(a), P(c), 8), 300, 0, 0], ['пересылка своей пустой', 20, 2, (a, c) => put(P(a), P(c), 8), 300, 0, 0],
  ['с Ядра через свою планету', 20, 0, (a, c, y) => [...put(P(y), P(a), 6), ...put(P(a), P(c), 8).slice(1)], 350, 0, 0],
  ...[0, 1, 2, 3].map(n => [`с планеты, где искр ${n}`, n, 0, (a, c) => put(P(a), P(c), 8), 220, 0, 0])], KASANIE = ['касание пустой планеты', 0, 0, a => [P(a), P(a)], 90, 0, 0]; // в игре по ходам пустую планету можно повернуть, а зажечь нельзя

async function igra(k, nemoj) {
  const c = await b.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await c.newPage(), osh = [], bedy = []; let proshlo = 0, zakazano = ZHESTY.length; p.on('pageerror', e => osh.push(e.message));
  await c.addInitScript(([k, n]) => { localStorage.setItem('sv_neon_rezhimy', JSON.stringify({ [k]: { sila: 0.3, partij: 9, uroki: 99, luchshee: null } })); window.__nemoj = n; }, [k, !!nemoj]);
  const cdp = await c.newCDPSession(p), T = (type, t) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: t.map(([x, y, id = 1]) => ({ x, y, id })) });
  try {
    await p.goto(`${URL0}rezhimy/index.html?seed=5&r=${k}&posylka=test`); await p.waitForFunction(() => window.rz && window.rz.S && window.rz.V, null, { timeout: 40000 }); await p.evaluate(POLE);
    const po_hodam = await p.evaluate(() => window.__ruka.hod()), vse = po_hodam ? [...ZHESTY, KASANIE] : ZHESTY; zakazano = nemoj ? 1 : vse.length;
    for (const [im, iskr, svoim, put_, ms, vtoroj, nado] of nemoj ? [po_hodam ? KASANIE : vse.find(z => z[1] === 0)] : vse) {
      await p.evaluate(() => window.rz.partiya()); await p.waitForTimeout(500); await p.waitForFunction(() => window.rz.S.chej == null || window.rz.rezh === 'igrok', null, { timeout: 15000 });
      const q = await p.evaluate(([n, s]) => window.__ruka.para(n, s), [iskr, svoim]); if (!q) { bedy.push(`${im}: на поле нет пары планет`); continue; }
      const t = put_(q.a, q.c, q.y), z = vtoroj ? [[30, 800, 5]] : []; if (vtoroj) await T('touchStart', z); await T('touchStart', [...z, t[0]]); for (const e of t.slice(1)) { await p.waitForTimeout(ms / t.length); await T('touchMove', [...z, e]); } await p.evaluate(() => window.__ruka.otpustil()); await T('touchEnd', z); if (vtoroj) await T('touchEnd', []);
      const konec = t[t.length - 1], o = await p.waitForFunction(a => window.__ruka.ishod(a), [q.a.id, ...konec, im.startsWith('с Ядра') ? q.y.id : null], { timeout: 700, polling: 'raf' }).then(h => h.jsonValue(), () => null); proshlo++;
      if (!o) bedy.push(`${im}: ничего не вышло, поле молчит`); else if (nado && o !== 'ушло') bedy.push(`${im}: не ушло`);
    }
  } catch (e) { bedy.push('проход упал: ' + e.message.split('\n')[0].slice(0, 160)); }
  if (osh.length) bedy.push(`ошибок страницы ${osh.length}: ${osh[0].slice(0, 100)}`); await c.close(); return { k, proshlo, zakazano, bedy };
}

let beda = !spisok.length; if (beda) console.log('  ПРОВАЛ: в spisok.json нет готовых игр');
const itogi = []; for (let i = 0; i < spisok.length; i += 2) itogi.push(...await Promise.all(spisok.slice(i, i + 2).map(async r => [r.imya, await igra(r.k), await igra(r.k, true)])));
for (const [imya, r, n] of itogi) { const ploho = r.bedy.length || r.proshlo !== r.zakazano, slep = !n.bedy.some(x => x.includes('поле молчит')); beda ||= ploho || slep; console.log(`  ${ploho ? 'ПРОВАЛ' : 'ок'}: «${imya}» — жестов ${r.proshlo} из ${r.zakazano}${r.bedy.map(x => '\n    ' + x).join('')}`); if (slep) console.log(`  ПРОВАЛ самопроверки: «${imya}» без знаков отказа осталась зелёной: ${n.bedy.join('; ') || 'бед нет'}`); }
await b.close(); console.log(beda ? 'svob_ruka_igr: ПРОВАЛ' : 'svob_ruka_igr: ок'); process.exit(beda ? 1 : 0);
