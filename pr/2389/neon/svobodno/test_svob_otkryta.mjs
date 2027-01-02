// svob_otkryta: открытая планета говорит правду без слов (design/skrytye_pravila_2512/ariz_otkryta_kaplya.md).
// Сцена настоящим касанием: планета соперника только что выстрелила в сторону планеты игрока (открытый коридор).
// Требуем: 1) прицел по её следу показывает у цели число больше её запаса, и после выстрела планета взята;
// 2) надписи «×2» на поле нет; 3) число у цели считает проба залпа (proba_zalpa.js): число больше запаса планеты тогда и только тогда,
//    когда планета взята — и при долгом следе, и при коротком, когда хвост залпа в открытый след не успевает (приёмка 25.12: обещало 33, взято 26).
// Самопроверка: прежнее число (без веса правила, подмена строки main.js на лету) обязано дать красное.
const URL0 = process.argv[2], pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const w = ms => new Promise(r => setTimeout(r, ms)), NOV = 'svPlan != null ? svPlan : svDo[zahv]', STAR = 'svDo[zahv]';
let plohih = 0, proverok = 0; const ok = (u, s) => { proverok++; if (!u) { plohih++; console.log('  ПРОВАЛ: ' + s); } };

async function odin(b, staryj, sled_s = 6, n_celi = null) {
  const c = await b.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await c.newPage(); const osh = []; p.on('pageerror', e => osh.push(e.message));
  let podmena = 0;
  if (staryj) await p.route('**/svobodno/main.js*', async r => { const x = await r.fetch(); let T = await x.text(); podmena = T.split(NOV).length - 1; T = T.replace(NOV, STAR); await r.fulfill({ response: x, body: T }); });
  await p.addInitScript(() => { if (sessionStorage.q) return; sessionStorage.q = 1; localStorage.clear(); const zv = {}; for (let b = 1; b <= 5; b++) for (let u = 1; u <= (b < 5 ? 5 : 3); u++) zv[b + '.' + u] = 1; const z = { sv__gotovo: '1', sv_neon_zahodov: 30, sv_neon_partij: 30, sv_neon_prolet: 1, sv_neon_blok: { blok: 5, uroven: 3, boss: 0 }, sv_neon_zv_urovni: zv }; for (const k in z) localStorage.setItem(k, typeof z[k] === 'string' ? z[k] : JSON.stringify(z[k])); });
  await p.goto(URL0 + 'index.html?test=1&posylka=net');
  await p.waitForFunction(() => { const m = document.querySelector('.mn'); return m && !m.classList.contains('zanyat') && getComputedStyle(m).display !== 'none'; }, null, { timeout: 60000 }); await w(800); await p.click('.mn .igrat');
  await p.waitForFunction(() => { const S = window.__neon && window.__neon.S; return S && !S.itog && S.t > 3 && !document.querySelector('.dv:not([hidden])'); }, null, { timeout: 60000 });
  const cdp = await c.newCDPSession(p), t = (type, q) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: q[0], y: q[1] }] });
  const pl = await p.evaluate(() => { const N = window.__neon; return N.S.doma.map(d => { const q = N.vPx(d.x, d.y); return { id: d.id, vlad: d.vlad, hq: !!d.hq || d.tip === 'hq', x: q[0], y: q[1] }; }); });
  const moi = pl.filter(d => d.vlad === 1 && !d.hq)[0] || pl.filter(d => d.vlad === 1)[0], cel = pl.filter(d => d.vlad === 2).sort((a, z) => Math.hypot(a.x - moi.x, a.y - moi.y) - Math.hypot(z.x - moi.x, z.y - moi.y))[0];
  // сцена: соседей с пути убрать, цель только что выстрелила в сторону планеты игрока
  await p.evaluate(([a, z, sl, nc]) => { const S = window.__neon.S, c = S.doma[z], m = S.doma[a]; for (const q of S.doma) { if (q === c || q === m) continue; const L = Math.hypot(c.x - m.x, c.y - m.y), t = ((q.x - m.x) * (c.x - m.x) + (q.y - m.y) * (c.y - m.y)) / L / L, px = m.x + (c.x - m.x) * t - q.x, py = m.y + (c.y - m.y) * t - q.y; if (t > 0 && t < 1 && Math.hypot(px, py) < 1.6) q.x += q.x >= m.x ? 2.2 : -2.2; } c.kor = { x0: c.x, y0: c.y, tx: m.x, ty: m.y, do: S.t + sl, rb: 0.2 }; c.zar = 2; if (nc != null) c.n = nc; S.botT = 1e9; }, [moi.id, cel.id, sled_s, n_celi]); await w(400);
  await t('touchStart', [moi.x, moi.y]); await w(60); for (let j = 1; j <= 12; j++) { await t('touchMove', [moi.x + (cel.x - moi.x) * j / 12, moi.y + (cel.y - moi.y) * j / 12]); await w(35); } await w(400);
  const sn = await p.evaluate(([z, x, y]) => { const N = window.__neon, c = N.S.doma[z], vid = [...document.querySelectorAll('.kormetka')].filter(e => e.style.display !== 'none' && e.textContent); let luch = null, L = 1e9; for (const e of vid) { const r = e.getBoundingClientRect(), l = Math.hypot(r.x + r.width / 2 - x, r.y + r.height / 2 - y); if (l < L) { L = l; luch = e; } } return { n: c.n, vlad: c.vlad, otkr: !!(c.kor && N.S.t < c.kor.do), chislo: luch && L < 140 ? parseFloat(luch.textContent) : null, x2: vid.some(e => /×\s*2/.test(e.textContent)) }; }, [cel.id, cel.x, cel.y]);
  await t('touchEnd'); await w(1000); await p.waitForFunction(() => { const S = __neon.S; return S.itog || !S.voiny.length && !S.doma.some(d => d.vlad === 1 && (d.ochered.length || d.plan)); }, null, { timeout: 30000 }).catch(() => {}); await w(200); /* 01.01: залп полёта 3 летит ручейком, а на занятой машине игра идёт медленнее часов: ждём последнюю искру, а не 1,8 с */
  const po = await p.evaluate(z => window.__neon.S.doma[z].vlad, cel.id); await c.close();
  return { ...sn, po, podmena, osh };
}

const b = await pw.chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const r = await odin(b, false);
console.log(`  паспорт: планета соперника ${r.n.toFixed(1)} искр, открыта ${r.otkr}, число у цели ${r.chislo}, после выстрела владелец ${r.po}, надпись «×2» ${r.x2}`);
ok(!r.osh.length, 'ошибки страницы: ' + r.osh.join('; ').slice(0, 200));
ok(r.otkr && r.vlad === 2, 'сцена не встала: планета соперника не открыта');
ok(r.po === 1, 'выстрел по следу не взял планету — сцена не та, сравнивать число не с чем');
ok(r.chislo != null && r.chislo > r.n, `число у цели ${r.chislo} не больше запаса ${r.n.toFixed(1)}, а планета взята: число обмануло`);
ok(!r.x2, 'на поле осталась надпись «×2»');
for (const [sl, nc] of [[1.25, 3], [1.25, 14], [1.25, 24], [0.9, 12]]) { const k = await odin(b, false, sl, nc); const obeshchal = k.chislo != null && k.chislo > Math.floor(k.n); console.log(`  короткий след ${sl} с, запас ${k.n.toFixed(1)}: число ${k.chislo}, взята ${k.po === 1}`); ok(!k.osh.length, 'ошибки страницы: ' + k.osh.join('; ').slice(0, 200)); ok(obeshchal === (k.po === 1), `короткий след ${sl} с, запас ${k.n.toFixed(1)}: число ${k.chislo} ${obeshchal ? 'обещало взять' : 'не обещало'}, а планета ${k.po === 1 ? 'взята' : 'не взята'}`); }
const s = await odin(b, true); await b.close();
const krasno = !(s.chislo != null && s.chislo > s.n) && s.po === 1;
console.log(`  самопроверка: прежнее число ${s.chislo} при запасе ${s.n.toFixed(1)}, планета взята ${s.po === 1}, подмен ${s.podmena}`);
ok(s.podmena === 1, 'самопроверка: строка main.js не найдена для подмены'); ok(krasno, 'самопроверка: прежнее число не дало красного');
console.log(plohih ? `svob_otkryta: КРАСНО, провалов ${plohih} из ${proverok}` : `svob_otkryta: ок, проверок ${proverok}`); process.exit(plohih ? 1 : 0);
