// Замер силы соперника в партии вне похода (переигровка звезды, ссылка «Побей моё время») на живой странице.
// АРИЗ: design/neon_svobodno/ariz_sila_pereigrovki_2212.md. Робот похода (design/plan_igry_1812/karty_2212/zamer/robot.mjs) собирает партию
// через pole_ur.mjs → sobrat: рычаги «Мерки» при мере 0 и ходы natyag.shag. «Дирижёра», «Зеркала» и старого «Натяжения» с силой телефона в нём нет,
// поэтому силу партии по ссылке он не показывает. Здесь партию собирает сама игра (main.js → novaya), а робот только шлёт залпы игрока.
// node zamer.mjs <адрес /neon/svobodno/> <telefon: novyj|pohod> <robot: silnyj|srednij> <серий> <партий в серии> [место=4.2] [вход: ssylka|pohod]
// Серия — один телефон (одна память браузера), партии подряд. Вход pohod — партия похода с того же места (для сверки «поход прежний»).
import path from 'node:path'; import { execSync } from 'node:child_process'; import { readFileSync, readdirSync } from 'node:fs';
const pw = await import(process.env.PW || path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const [URL0, TEL = 'novyj', ROB = 'silnyj', SER0 = '5', PART0 = '3', MESTO = '4.2', VHOD = 'ssylka'] = process.argv.slice(2); if (!URL0) { console.log('нужен адрес'); process.exit(2); }
const SER = +SER0, PART = +PART0, [BL, UR] = MESTO.split('.').map(Number), SK = +(process.env.SKOROST || 6);
// Роботы: «сильный» — как игрок трёх партий 22.12 (журнал yxgw9rcb: пауза между жестами 1,3–1,9 с, две планеты за жест); «средний» — выпускник robot.mjs (2,2 с, одна планета).
const ROBOTY = { silnyj: { pauza: 1.8, ruki: 2, razb: 0.15 }, srednij: { pauza: 2.2, ruki: 1, razb: 0.15 } }, R = ROBOTY[ROB];
// Телефон с походом: мера и темп из журналов av4q9etw (последняя партия: мера 1,03; медиана темпа почерка 1,55 с; точность «Зеркала» 0,5), почерк — среднее последних 20 партий.
function pohodTel() { const dir = process.env.LOGI || '/tmp/logi/av4q9etw', P = []; for (const f of readdirSync(dir).filter(f => /^\d+\.json$/.test(f)).sort()) { const d = JSON.parse(readFileSync(path.join(dir, f))), p = d.log && d.log.itog && d.log.itog.pocherk; if (p) P.push(p); }
  const q = P.slice(-20), sr = k => +(q.reduce((s, p) => s + p[k], 0) / q.length).toFixed(3), pch = { n: P.length }; for (const k of ['temp', 'ruki', 'zashchita', 'pereliv', 'udar', 'raschet', 'zevki']) pch[k] = sr(k);
  return { neon_merka: { th: 1.03, n: 86, temp: 1.55 }, neon_pocherk: pch, neon_zerkalo: { acc: 0.5 }, neon_blok: { blok: BL, uroven: UR - 1, proigr: 0, vBloke: 0, boss: 0 }, neon_partij: 128, neon_zv_urovni: { '1.1': 3, '1.2': 3 } }; }
const ZAPIS = TEL === 'pohod' ? pohodTel() : VHOD === 'pohod' ? { neon_blok: { blok: BL, uroven: UR - 1, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: { '1.1': 3 } } : {};
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
// Робот живёт в странице: каждый кадр смотрит поле игры и шлёт залпы игрока через sim.js → poslat (как палец: S.poslano растёт, «Дирижёр» видит темп).
function robotVStranice(R, seed0) { const nom = +(localStorage.getItem('zamer_nomer') || 0) + 1; localStorage.setItem('zamer_nomer', nom); let s = (seed0 + nom * 7919) >>> 0; const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; let SIM = null, gruz = false, S0 = null, sled = 0; const O = window.__robot = { hody2: [], hodov1: 0, gotov: false };
  const kadr = () => { requestAnimationFrame(kadr); const N = window.__neon, S = N && N.S, P = N && N.P; if (!S || !P) return;
    if (!SIM) { if (!gruz) { const u = performance.getEntriesByType('resource').map(e => e.name).find(n => /\/sim\.js/.test(n)); if (u) { gruz = true; import(u).then(m => { SIM = m; O.gotov = true; }); } } return; }
    if (S !== S0) { S0 = S; sled = 1 + r(); O.hody2 = []; O.hodov1 = 0; O.vyst = {}; } if (S.itog || S.t <= 0) return;
    for (const d of S.doma) if (d.vystT != null && d.vystT !== O.vyst[d.id]) { O.vyst[d.id] = d.vystT; if (d.vlad === 2) O.hody2.push(+d.vystT.toFixed(2)); }
    if (S.t < sled) return; sled = S.t + R.pauza * (0.6 + 0.8 * r());
    const hq2 = S.doma.find(d => d.tip === 'hq' && d.vlad === 2); if (!hq2) return;
    const izV = S.doma.filter(d => d.vlad === 1 && d.n >= (d.tip === 'hq' ? 10 : 4)).sort((a, c) => c.n - a.n).slice(0, R.ruki);
    for (const iz of izV) { const z = SIM.zalp(P, iz), dal = d => Math.hypot(d.x - iz.x, d.y - iz.y); let c = null;
      if (SIM.vidno(S, P, iz, hq2) && z >= 0.5 * hq2.n * SIM.bronya(S, P, hq2)) c = hq2;
      else { const vid = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq' && SIM.vidno(S, P, iz, d)).sort((a, c2) => dal(a) - dal(c2)); c = vid.find(d => d.n * SIM.bronya(S, P, d) < z) || vid.slice().sort((a, c2) => a.n - c2.n)[0] || (SIM.vidno(S, P, iz, hq2) ? hq2 : null); }
      const tk = c && SIM.pricel(S, P, iz, c) || c; if (c && SIM.poslat(S, P, iz.id, -1, false, { x: tk.x + R.razb * (r() + r() + r() - 1.5), y: tk.y + R.razb * (r() + r() + r() - 1.5) })) O.hodov1++; } };
  requestAnimationFrame(kadr); }
const med = a => { const q = a.filter(x => x != null).sort((x, y) => x - y); return q.length ? q[q.length >> 1] : null; }, f1 = x => x == null ? '—' : (+x).toFixed(1), VSE = [];
for (let s = 1; s <= SER; s++) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' });
  await ctx.addInitScript(z => { if (!sessionStorage.getItem('zamer_zapis')) { sessionStorage.setItem('zamer_zapis', '1'); if (!localStorage.getItem('zamer_bylo')) { localStorage.setItem('zamer_bylo', '1'); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); } } }, ZAPIS);
  await ctx.addInitScript(`(${robotVStranice})(${JSON.stringify(R)}, ${s * 1000 + 3})`); const p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  for (let n = 1; n <= PART; n++) {
    await p.goto(URL0 + `?${VHOD === 'ssylka' ? `pobej=${BL}.${UR - 1}.25.Друг&` : ''}skorost=${SK}&posylka=net`);
    await p.waitForFunction(() => window.__neon && window.__neon.S && window.__robot && window.__robot.gotov, null, { timeout: 30000 });
    if (VHOD === 'pohod') await p.evaluate(() => { const k = document.querySelector('[data-m="dalshe"]'); if (k) k.click(); });
    const nach = await p.evaluate(() => { const N = window.__neon; return { mk: N.mk ? { x: +N.mk.x.toFixed(2), b: +N.mk.b.toFixed(2), u: N.mk.u, zerk: !!N.mk.zerk } : null, th: N.mk && N.mkSost ? +N.mkSost.th.toFixed(2) : null, start2: N.S.doma[1] ? N.S.doma[1].n : null, dz: !!(N.nt && N.nt.dz) }; });
    const kon = await p.waitForFunction(() => { const S = window.__neon.S; return S.itog || S.t >= 150 ? { itog: S.itog, t: S.t, hody2: window.__robot.hody2, hodov1: window.__robot.hodov1 } : null; }, null, { timeout: 180000, polling: 100 }).then(h => h.jsonValue());
    await p.waitForTimeout(300); const posle = await p.evaluate(() => ({ merka: localStorage.getItem('neon_merka'), vne: localStorage.getItem('neon_merka_vne'), zerk: localStorage.getItem('neon_zerkalo') }));
    VSE.push({ s, n, ...nach, ...kon, pervyj: kon.hody2[0] ?? null, vMin: kon.hody2.length / kon.t * 60, posle }); if (process.env.PODROBNO) { const v = VSE[VSE.length - 1]; console.log(JSON.stringify({ s: v.s, n: v.n, itog: v.itog, t: +v.t.toFixed(1), pervyj: v.pervyj, hodov2: v.hody2.length, hodov1: v.hodov1, th: v.th, mk: v.mk, start2: v.start2 })); } }
  if (osh.length) console.log('  ошибки страницы: ' + osh.slice(0, 3).join(' | ')); await ctx.close(); }
await b.close();
console.log(`замер: место ${MESTO}, вход ${VHOD}, телефон ${TEL}, робот ${ROB} (пауза ${R.pauza} с, планет за жест ${R.ruki}), серий ${SER} по ${PART} партий, скорость ×${SK}`);
console.log('партия в серии|партий|побед робота|конец мед, с|первый ход компьютера мед, с|ходов компьютера в минуту|мера в начале мед|натяг x мед|«Мерка»|«Зеркало»');
for (let n = 1; n <= PART; n++) { const q = VSE.filter(v => v.n === n); console.log([n, q.length, Math.round(100 * q.filter(v => v.itog === 1).length / q.length) + ' %', f1(med(q.map(v => v.t))), f1(med(q.map(v => v.pervyj))), f1(q.reduce((a, v) => a + v.hody2.length, 0) / q.reduce((a, v) => a + v.t, 0) * 60), f1(med(q.map(v => v.th))), f1(med(q.map(v => v.mk && v.mk.x))), q.filter(v => v.mk).length + '/' + q.length, q.filter(v => v.mk && v.mk.zerk).length + '/' + q.length].join('|')); }
const k = VSE[VSE.length - 1]; console.log('память последней серии после партий: neon_merka ' + k.posle.merka + '; neon_merka_vne ' + k.posle.vne + '; neon_zerkalo ' + k.posle.zerk);
