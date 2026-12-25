// svob_proba_zalpa: число «N✦ из M» у чужого Ядра считает сам бой (proba_zalpa.js, design/skrytye_pravila_2512/ariz_proba_zalpa.md).
// Настоящее касание, соперник стоит (число обещает «если он не ответит»). В трёх боях случайные жесты в чужое Ядро с одной–трёх планет,
// точно и со сдвигом. Требуем: N расходится с числом вошедших искр не больше DOP; «хватит» (N ≥ M) сбылось и «не хватит» сбылось
// не реже DOLYA; одна проба в среднем не дороже MS мс. Замер до правки (455 жестов): N врал на 1+ искру в 2 жестах из 5.
// Самопроверка: проба, которая не считает вошедшие искры (подмена proba_zalpa.js на лету), обязана дать красное: числа нет, а искры вошли.
const URL0 = process.argv[2], pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const DOP = 2, DOLYA = 0.9, MS = 8, BOI = [[5, 3, 7], [4, 1, 7], [2, 4, 9], [1, 5, 9], [3, 3, 8]], w = ms => new Promise(r => setTimeout(r, ms));
const HOD = 'export function shag(J, M, NJ, T, S, D, dt) {', PRISH = 'prishel(S, D, w, q.dom); }', SCHET = 'if (e.dom === c.id && e.vlad === 1 && VOSHLA[e.tip]) n++;';
let plohih = 0, proverok = 0; const ok = (u, s) => { proverok++; if (!u) { plohih++; console.log('  ПРОВАЛ: ' + s); } };

async function boj(b, bl, ur, NZ, lozh) {
  const c = await b.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await c.newPage(), osh = [], R = []; p.on('pageerror', e => osh.push(e.message)); const vst = { sim: 0, dir: 0, pr: 0 };
  await p.route('**/svobodno/sim.js*', async r => { const x = await r.fetch(); let T = await x.text(); vst.sim = T.split(PRISH).length - 1; T = T.replace(PRISH, 'if (S === globalThis.__neon.S) (globalThis.__vosh || (globalThis.__vosh = [])).push([w.vlad, q.dom.id]); ' + PRISH); await r.fulfill({ response: x, body: T }); });
  await p.route(q => q.pathname.endsWith('/svobodno/dirizher.js'), async r => { const x = await r.fetch(); let T = await x.text(); vst.dir = T.split(HOD).length - 1; T = T.replace(HOD, HOD + ' return;'); await r.fulfill({ response: x, body: T }); });
  await p.route('**/svobodno/proba_zalpa.js*', async r => { const x = await r.fetch(); let T = await x.text(); vst.pr = T.split(SCHET).length - 1; if (lozh) T = T.replace(SCHET, SCHET.replace('n++', 'n += 0')); await r.fulfill({ response: x, body: T }); });
  await p.addInitScript(([bl, ur]) => { if (sessionStorage.q) return; sessionStorage.q = 1; localStorage.clear(); const zv = {}; for (let b = 1; b <= 5; b++) for (let u = 1; u <= 5; u++) if (b < bl || (b === bl && u < ur)) zv[b + '.' + u] = 1; const z = { sv__gotovo: '1', sv_neon_zahodov: 30, sv_neon_partij: 30, sv_neon_prolet: 1, sv_neon_blok: { blok: bl, uroven: ur, boss: 0 }, sv_neon_zv_urovni: zv }; for (const k in z) localStorage.setItem(k, typeof z[k] === 'string' ? z[k] : JSON.stringify(z[k])); }, [bl, ur]);
  await p.goto(URL0 + 'index.html?test=1&posylka=net');
  await p.waitForFunction(() => { const m = document.querySelector('.mn'); return m && !m.classList.contains('zanyat') && getComputedStyle(m).display !== 'none'; }, null, { timeout: 60000 }); await w(800); await p.click('.mn .igrat');
  await p.waitForFunction(() => { const S = window.__neon && window.__neon.S; return S && !S.itog && S.t > 3 && !document.querySelector('.dv:not([hidden])'); }, null, { timeout: 60000 });
  const cdp = await c.newCDPSession(p), t = (type, q) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: q[0], y: q[1] }] });
  let seed = bl * 100 + ur; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let g = 0; g < NZ; g++) {
    const st = await p.evaluate(([a, z]) => { const N = window.__neon, S = N.S; if (S.itog) return null; S.botT = 1e9; S.voiny.length = 0; S.zhdet = () => {}; /* как в случайном бою до первого выстрела: в партии лежит функция — проба обязана копировать поле и с ней */ const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 2); if (!hq) return null; hq.n = 6 + Math.floor(a * 20); let k = 0; for (const d of S.doma) if (d.vlad === 1) { d.n = 8 + Math.floor((k++ * 7 + z * 31) % 17); d.vystT = null; } const e = d => { const q = N.vPx(d.x, d.y); return { id: d.id, vlad: d.vlad, x: q[0], y: q[1] }; }; return { doma: S.doma.map(e), hq: e(hq) }; }, [rnd(), rnd()]);
    if (!st) break;
    const moi = st.doma.filter(d => d.vlad === 1).sort(() => rnd() - 0.5).slice(0, 1 + Math.floor(rnd() * 3)), dx = (rnd() - 0.5) * (rnd() < 0.5 ? 20 : 90), dy = (rnd() - 0.5) * (rnd() < 0.5 ? 20 : 90), put = [...moi.map(d => [d.x, d.y]), [st.hq.x + dx, st.hq.y + dy]];
    const bystro = g % 3 === 2; /* каждый третий жест быстрый: веер широкий, часть искр садится мимо — число должно это знать */ await t('touchStart', put[0]); await w(bystro ? 20 : 60); for (let i = 1; i < put.length; i++) { const A = put[i - 1], B = put[i], n = Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) / (bystro ? 70 : 17)); for (let j = 1; j <= n; j++) { await t('touchMove', [A[0] + (B[0] - A[0]) * j / n, A[1] + (B[1] - A[1]) * j / n]); await w(bystro ? 8 : 30); } } await w(bystro ? 40 : rnd() < 0.5 ? 200 : 900);
    await p.evaluate(() => addEventListener('touchend', () => { globalThis.__vosh = []; const S = __neon.S, hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 2); globalThis.__met = { m: [...document.querySelectorAll('.kormetka')].filter(e => getComputedStyle(e).display !== 'none' && e.textContent.includes('из')).map(e => e.textContent), id: hq ? hq.id : -1 }; }, { capture: true, once: true }));
    await t('touchEnd'); await w(4200);
    const r = await p.evaluate(() => { const S = __neon.S, m = globalThis.__met || {}, d = S.doma[m.id]; return { met: m.m, vosh: (globalThis.__vosh || []).filter(q => q[0] === 1 && q[1] === m.id).length, vz: !!(S.itog === 1 || d && d.vlad === 1), itog: S.itog, pr: __neon.proba() }; });
    const z = r.met && r.met[0] ? r.met[0].match(/[\d.]+/g).map(Number) : null; R.push({ N: z ? z[0] : null, M: z ? z[1] : null, vosh: r.vosh, vz: r.vz, pr: r.pr }); if (r.itog) break; }
  await c.close(); return { R, osh, vst };
}

const b = await pw.chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const schet = V => { const s = { zhestov: 0, schislom: 0, tochno: 0, verno: 0, bezChisla: 0, molchaVoshlo: 0, ms: 0 }; for (const r of V) { s.zhestov++; if (r.pr) { s.ms = Math.max(s.ms, r.pr.ms); s.osh = Math.max(s.osh || 0, r.pr.oshibok || 0); }; if (r.N == null) { s.bezChisla++; if (r.vosh > DOP) s.molchaVoshlo++; continue; } s.schislom++; if (r.vz || Math.abs(r.N - r.vosh) <= DOP) s.tochno++; /* Ядро взято — бой кончился, хвост залпа не досчитан */ if ((r.N >= r.M) === r.vz) s.verno++; } return s; };
const vse = [], osh = []; let vst = null; for (const [bl, ur, n] of BOI) { const q = await boj(b, bl, ur, n, false); vse.push(...q.R); osh.push(...q.osh); vst = q.vst; }
const s = schet(vse); console.log(`  паспорт: боёв ${BOI.length}, жестов ${s.zhestov}, с числом ${s.schislom}; N сошлось с вошедшим (±${DOP}) ${s.tochno}; приговор сбылся ${s.verno}; без числа ${s.bezChisla}, из них вошло больше ${DOP} — ${s.molchaVoshlo}; одна проба до ${s.ms.toFixed(2)} мс`);
ok(!osh.length, 'ошибки страницы: ' + osh.join('; ').slice(0, 200)); ok(vst && vst.sim === 1 && vst.dir === 1 && vst.pr === 1, 'подмены не встали: ' + JSON.stringify(vst));
ok(!s.osh, 'проба падала (уступила старой формуле): ' + s.osh); ok(s.schislom >= 4, 'мало жестов с числом: ' + s.schislom); ok(s.tochno >= s.schislom * DOLYA, `N врёт: сошлось ${s.tochno} из ${s.schislom}`); ok(s.verno >= Math.min(s.schislom - 1, s.schislom * DOLYA), `приговор врёт: сбылся ${s.verno} из ${s.schislom}`); /* разброс веера случаен: на самом пороге один жест из малой выборки может не сбыться */
ok(s.molchaVoshlo === 0, `числа нет, а искры вошли: ${s.molchaVoshlo} жестов`); ok(s.ms > 0 && s.ms <= MS, `проба дорогая или не шла: ${s.ms.toFixed(2)} мс`);
const lz = []; for (const [bl, ur, n] of BOI.slice(0, 2)) lz.push(...(await boj(b, bl, ur, n, true)).R); await b.close(); const l = schet(lz);
console.log(`  самопроверка: проба без счёта — жестов ${l.zhestov}, с числом ${l.schislom}, без числа при вошедших искрах ${l.molchaVoshlo}`); ok(l.molchaVoshlo > 0, 'самопроверка: проба без счёта не дала красного');
console.log(plohih ? `svob_proba_zalpa: КРАСНО, провалов ${plohih} из ${proverok}` : `svob_proba_zalpa: ок, проверок ${proverok}`); process.exit(plohih ? 1 : 0);
