// test_boj_koren: режим боя «Дальний корень» (галочка koren, rezhimy.md А3.4; Роман 11.12: «режим маленьких… очень легкий относительно соперника компа»).
// (а) без галочки 50 партий «Попкорна» на фиксированных сидах дают тот же итог, время и захваты, что код до режима (эталон снят до правки);
// (б) с галочкой: вес корня на двух расстояниях, оторванная планета не кормит, рост Ядра = k × сумма весов, планировщик ходит раз в plan_s;
// (в) в браузере: в уровне похода и у стража режим снят, в случайном «Попкорне» вне похода — стоит и ходит планировщик.
// Запуск: node proby/neon/test_boj_koren.mjs [--bez_brauzera 1]. Самопроверка: сломанные примеры обязаны дать красное.
import { readFileSync } from 'node:fs'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execSync } from 'node:child_process'; import os from 'node:os';
import { novayaPartiya, shag, botHod } from './sim.js';
import { primenit, vybrat } from './opyty.js';
import * as KR from './boj_koren.js';
const D = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), K0 = D.koren;
let zamerov = 0; const plokho = [], nado = (ok, t) => { zamerov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const ETALON = { pob: 46, t: 4607.667, zah: 4070, h: 114283572 }; // снято на коде до режима (ветка boj-koren, 80ed4fc): игрок botHod раз в 1,5 с против компьютера ур. 5
function otpechatok(P) { let pob = 0, st = 0, zh = 0, h = 0; const DT = 1 / 30;
  for (let s = 1; s <= 50; s++) { const S = novayaPartiya(P, 9001 + s * 7919, 5); let tA = 1, zah = 0;
    while (!S.itog && S.t < 200) { shag(S, P, DT); for (const e of S.sob) if (e.tip === 'zahvat') zah++; S.sob.length = 0; if ((tA -= DT) <= 0) { tA = 1.5; botHod(S, P, 1, 0); } }
    if (S.itog === 1) pob++; st += S.t; zh += zah; for (const c of `${S.itog}:${S.t.toFixed(3)}:${zah};`) h = (h * 31 + c.charCodeAt(0)) >>> 0; }
  return { pob, t: +st.toFixed(3), zah: zh, h }; }
const ravno = (a, b) => a.pob === b.pob && a.t === b.t && a.zah === b.zah && a.h === b.h, str = o => `побед ${o.pob}, время ${o.t} с, захватов ${o.zah}, отпечаток ${o.h}`;

console.log('(а) Без галочки — ни байта разницы');
const bez = otpechatok(primenit(D, vybrat(D.opyty, {}, 'popkorn'))), vykl = otpechatok(primenit(D, vybrat(D.opyty, { koren: 'vykl' }, 'popkorn')));
nado(ravno(bez, ETALON), `галочка по умолчанию: ${str(bez)} (эталон ${str(ETALON)})`);
nado(ravno(vykl, ETALON), `галочка выключена рукой: ${str(vykl)}`);
nado(D.opyty.find(o => o.k === 'koren').vykl === true, 'в neon.json галочка koren выключена по умолчанию');
nado(!primenit(D, vybrat(D.opyty, { koren: 'vkl' }, 'kom')).koren && !primenit(D, vybrat(D.opyty, { koren: 'vkl' }, null)).koren, 'галочка включена, но закон не «Попкорн» — раздела koren в партии нет');
const Pk = KR.prim(primenit(D, vybrat(D.opyty, { koren: 'vkl' }, 'popkorn'))), sKor = otpechatok(Pk);
nado(!ravno(sKor, ETALON), `самопроверка: с галочкой отпечаток другой (${str(sKor)})`);

console.log('(б) Правила с галочкой');
nado(Pk.doma.hq.start === K0.hq.start && Pk.doma.hq.potolok === K0.hq.potolok && Pk.doma.hq.bronya === K0.hq.bronya, `Ядро: старт ${Pk.doma.hq.start}, потолок ${Pk.doma.hq.potolok}, броня ${Pk.doma.hq.bronya} (заказано ${K0.hq.start} / ${K0.hq.potolok} / ${K0.hq.bronya})`);
const P0 = primenit(D, vybrat(D.opyty, {}, 'popkorn'));
nado(Math.abs(Pk.doma.korzina.rost - P0.doma.korzina.rost * K0.mel) < 1e-9, `мелкие растут в ${K0.mel} раза от прежнего: Ферма ${P0.doma.korzina.rost} → ${Pk.doma.korzina.rost}`);
// Поле руками: Ядро игрока в (0,0); A — 2,5 клетки от Ядра (в цепи), B — 1,9 от A и 4,4 от Ядра (в цепи через A), C — 3 клетки от всех своих (оторвана), E — чужая рядом.
const pole = (K = Pk.koren) => { const d = (id, x, y, tip, vlad, n) => ({ id, x, y, tip, vlad, n, ochered: [], strel: 0, udar: 0 });
  const S = { t: 0, sob: [], voiny: [], doma: [d(0, 0, 0, 'hq', 1, 8), d(1, 0, 9, 'hq', 2, 8), d(2, 0, 2.5, 'korzina', 1, 3), d(3, 0, 4.4, 'korzina', 1, 3), d(4, 3.6, 1.5, 'korzina', 1, 3), d(5, -1.5, 3.4, 'korzina', 2, 3)] }; KR.svyazat(S, K); return S; };
const ves = (L, K = Pk.koren) => Math.min(K.wmax, Math.max(K.wmin, Math.pow(L / K.r_hq, K.dal)));
{ const S = pole(), [hq, , A, B, C] = S.doma;
  nado(Math.abs(A.korenVes - ves(2.5)) < 1e-9 && Math.abs(B.korenVes - ves(4.4)) < 1e-9, `вес корня: 2,5 клетки — ${A.korenVes.toFixed(3)} (заказано ${ves(2.5).toFixed(3)}), 4,4 клетки — ${B.korenVes.toFixed(3)} (заказано ${ves(4.4).toFixed(3)}); дальний больше ближнего в ${(B.korenVes / A.korenVes).toFixed(2)} раза`);
  nado(A.koren && B.koren && B.korenOt === A.id && B.korenMax && !A.korenMax, 'B в цепи через A, сияние — у самой дальней (B)');
  nado(!C.koren && C.korenVes === 0 && Math.abs(hq.korni - A.korenVes - B.korenVes) < 1e-9, `оторванная C не в цепи и не кормит: сумма весов ${hq.korni.toFixed(3)} = A + B`);
  nado(Math.abs(KR.ves(Pk.koren, hq, { x: 0, y: 0.3 }) - Pk.koren.wmin) < 1e-9 && KR.ves(Pk.koren, hq, { x: 0, y: 20 }) === Pk.koren.wmax, `вес не меньше wmin ${Pk.koren.wmin} и не больше wmax ${Pk.koren.wmax}`);
  // Порции (АРИЗ Р-1): 50 полей по 20 с, копилки с разной начальной долей; средний рост Ядра — как прежний k × сумма × 20 (±5 %); каждая вспышка — ровно +1.
  const porcii = KRm => { let rost = 0, sovp = true, ot = {}; const DT = 1 / 30; let z = 7; const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 50; i++) { const S1 = pole(); for (const q of S1.doma) q.nak = q.koren && q.tip !== 'hq' ? r() : 0; const h = S1.doma[0], n0 = h.n;
      for (let t = 0; t < 20 - 1e-9; t += DT) { const b = h.n; S1.t += DT; KRm.kornShag(S1, Pk, DT); const e = S1.sob.filter(q => q.tip === 'koren' && q.vlad === 1); S1.sob.length = 0; if (h.n - b !== e.length) sovp = false; for (const q of e) ot[q.dom] = (ot[q.dom] || 0) + 1; }
      rost += h.n - n0; } return { rost: rost / 50, sovp, A: ot[2] || 0, B: ot[3] || 0 }; };
  const was = Pk.koren.k * hq.korni * 20, pr = porcii(KR);
  nado(Math.abs(pr.rost - was) <= was * 0.05, `порции: средний рост Ядра за 20 с ${pr.rost.toFixed(2)}, прежний ровный рост ${was.toFixed(2)} (допуск ±5 %)`);
  nado(pr.sovp && pr.B > pr.A * 2, `каждая вспышка koren — ровно +1 на Ядре (${pr.sovp}); дальний корень B вспыхнул ${pr.B} раз, ближний A — ${pr.A}`);
  { const S1 = pole(), h = S1.doma[0]; h.n = Pk.doma.hq.potolok; let sob = 0; for (let t = 0; t < 10; t += 0.1) { S1.t += 0.1; KR.kornShag(S1, Pk, 0.1); sob += S1.sob.length; S1.sob.length = 0; }
    nado(!sob && h.n === Pk.doma.hq.potolok && S1.doma[3].nak <= 1, `на потолке Ядра вспышек нет (${sob}), копилка не выше 1 (${S1.doma[3].nak.toFixed(2)})`); }
  { const kod = readFileSync(new URL('./boj_koren.js', import.meta.url), 'utf8').replace('b.nak -= 1', 'b.nak -= 0').replace("'./sim.js'", JSON.stringify(new URL('./sim.js', import.meta.url).href)), f = path.join(os.tmpdir(), 'slom_koren_' + process.pid + '.mjs'); fs.writeFileSync(f, kod);
    const sl = porcii(await import(f)); fs.unlinkSync(f); nado(Math.abs(sl.rost - was) > was * 0.05, `самопроверка: копилка без сброса даёт рост ${sl.rost.toFixed(2)} — проверка роста это видит`); }
  { const So = pole(); So.doma[2].vlad = 2; KR.svyazat(So, Pk.koren); const o = So.sob.filter(q => q.tip === 'obryv');
    const Sk = pole(); Sk.doma[3].vlad = 2; KR.svyazat(Sk, Pk.koren); const ok = Sk.sob.filter(q => q.tip === 'obryv');
    nado(o.length === 1 && o[0].vlad === 1 && o[0].ids.join() === '3' && !ok.length, `обрыв: взяли A — одно событие obryv стороны 1 про отрезанную B (${JSON.stringify(o)}); самопроверка: взяли сам конец B — обрыва нет (${ok.length})`); }
  const S2 = pole(); S2.doma[4].x = 1; S2.doma[4].y = 1; KR.svyazat(S2, Pk.koren);
  nado(S2.doma[4].koren && S2.doma[0].korni > hq.korni, 'самопроверка: C подвинули к Ядру — вошла в цепь, сумма выросла');
  const Kl = { ...Pk.koren, dal: 1 }, Sl = pole(Kl); nado(Math.abs(Sl.doma[3].korenVes - ves(4.4)) > 0.1, 'самопроверка: сломанная степень dal 1 даёт другой вес — проверка веса это видит'); }
{ const S = novayaPartiya(Pk, 9001, 5); KR.nachalo(S, Pk); let hodov = 0, byl = S.planT; const DT = 1 / 30;
  while (S.t < 60 && !S.itog) { shag(S, Pk, DT); KR.hod(S, Pk, DT); if (S.planT > byl) hodov++; byl = S.planT; }
  const zhdem = (S.t - Pk.bot.pervyj_hod_s) / Pk.koren.plan_s;
  nado(S.botT === Infinity && hodov >= zhdem * 0.85 && hodov <= zhdem * 1.15 + 1, `планировщик: встроенный бот молчит, ходов ${hodov} за ${S.t.toFixed(1)} с (ждём около ${zhdem.toFixed(1)} при паузе ${Pk.koren.plan_s} с)`); }

console.log('(в) Где режим действует');
nado(!KR.mozhno({ ub: { blok: 4 } }) && !KR.mozhno({ dk: 101 }) && !KR.mozhno({ vdvoem: true }) && KR.mozhno({}), 'правило: уровень похода, дикая ветвь, вдвоём — нельзя; случайная партия — можно');
if (!process.argv.includes('--bez_brauzera')) {
  const PROBY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml' };
  const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(PROBY)) { r.writeHead(403); return r.end(); } if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const url = `http://127.0.0.1:${srv.address().port}/neon/`;
  const pwPut = process.env.PW || (() => { try { const g = path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs'); return fs.existsSync(g) ? g : 'playwright'; } catch (_) { return 'playwright'; } })(), pw = await import(pwPut).then(m => m.default || m);
  const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
  const partiya = async (blok, zakon, stupen = 30) => /* узел 30: без урока и без цели узла */ { const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
    await p.addInitScript(z => { if (sessionStorage.getItem('t')) return; sessionStorage.setItem('t', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, { neon_opyty: { koren: 'vkl' }, neon_blok: blok, neon_lestnica: { stupen, podryad: 0, shchit: false, rekord: stupen }, neon_prolet: 1 });
    await p.goto(url + '?test=1&seed=5' + (zakon ? '&zakon=' + zakon : '')); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
    await p.evaluate(() => window.__neon.novaya()); await p.waitForTimeout(300);
    const v = await p.evaluate(() => { const n = window.__neon; return { koren: !!n.P.koren, popkorn: !!n.P.popkorn, ur: !!n.P.ur, botT: n.S.botT === Infinity ? 'выключен' : n.S.botT, nt: !!n.nt, mk: !!n.mk, cep: n.S.doma.some(d => d.koren), hq: n.P.doma.hq.potolok }; });
    await ctx.close(); return { ...v, osh }; };
  const poyas = await partiya({ blok: 4, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }), straz = await partiya({ blok: 7, boss: 2, faza: 0 }), sluch = await partiya({ blok: 16, boss: 0 }, 'popkorn');
  nado(poyas.popkorn && poyas.ur && !poyas.koren && poyas.hq !== K0.hq.potolok && !poyas.osh.length, `уровень Пояса 4.2 с галочкой: «Попкорн» ${poyas.popkorn}, поле уровня ${poyas.ur}, режим ${poyas.koren} (ждём нет), потолок Ядра ${poyas.hq}${poyas.osh.length ? ', ошибки ' + poyas.osh.join(' | ') : ''}`);
  nado(straz.popkorn && !straz.koren && !straz.osh.length, `страж Пояса с галочкой: «Попкорн» ${straz.popkorn}, режим ${straz.koren} (ждём нет)`);
  nado(sluch.popkorn && !sluch.ur && sluch.koren && sluch.botT === 'выключен' && !sluch.nt && !sluch.mk && sluch.cep && sluch.hq === K0.hq.potolok && !sluch.osh.length, `случайный «Попкорн» вне похода: режим ${sluch.koren}, встроенный бот ${sluch.botT}, подстройки нет ${!sluch.nt && !sluch.mk}, цепь есть ${sluch.cep}, потолок Ядра ${sluch.hq}${sluch.osh.length ? ', ошибки ' + sluch.osh.join(' | ') : ''}`);
  // Проба режима (АРИЗ Р-2): Роман посреди похода (блок 4.2, узел 12). Адрес ?proba=koren и кнопка ▶ в лаборатории запускают режим и не двигают поход.
  const proba = async (opyty, kak) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
    const z0 = { neon_opyty: opyty, neon_blok: { blok: 4, uroven: 2, proigr: 0, vBloke: 0, boss: 0 }, neon_lestnica: { stupen: 12, podryad: 0, shchit: false, rekord: 12 }, neon_prolet: 1 };
    await p.addInitScript(z => { if (sessionStorage.getItem('t')) return; sessionStorage.setItem('t', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, z0);
    await p.goto(url + '?test=1&seed=5' + (kak === 'adres' ? '&proba=koren' : '')); await p.waitForFunction(() => window.__neon && window.__neon.S, null, { timeout: 20000 }); await p.waitForTimeout(300);
    const ls0 = await p.evaluate(() => ({ blok: localStorage.getItem('neon_blok'), lest: localStorage.getItem('neon_lestnica') })); /* поход после загрузки: узел уже сверен с блоком */ let knopok = null; if (kak === 'knopka') { knopok = await p.evaluate(() => { document.getElementById('ostat').click(); return document.querySelectorAll('#onov [data-proba]').length; }); await p.evaluate(() => { const k = document.querySelector('#onov [data-proba]'); if (k) k.click(); }); await p.waitForTimeout(300); }
    const sost = () => p.evaluate(() => { const n = window.__neon; return { koren: !!n.P.koren, popkorn: !!n.P.popkorn, cel: !!n.P.cel, urok: !!n.P.urok, ur: !!n.P.ur, semya: n.S.doma.map(d => d.x.toFixed(2)).join(','), blok: localStorage.getItem('neon_blok'), lest: localStorage.getItem('neon_lestnica') }; });
    const v0 = await sost(); await p.evaluate(() => window.__neon.konec(1)); await p.waitForTimeout(3500);
    const kn = await p.evaluate(() => { const e = document.getElementById('esche'); const t = e.textContent; e.click(); return t; }); await p.waitForTimeout(400); const v1 = await sost(); await ctx.close();
    return { v0, v1, kn, knopok, osh, z0: ls0 }; };
  const pa = await proba({}, 'adres'), pk = await proba({ koren: 'vkl' }, 'knopka'), pn = await proba({}, 'knopka');
  for (const [q, t] of [[pa, 'адрес ?proba=koren (галочка выключена)'], [pk, 'кнопка ▶ (галочка включена)']]) {
    nado(q.v0.koren && q.v0.popkorn && !q.v0.cel && !q.v0.urok && !q.v0.ur && !q.osh.length, `${t}: режим ${q.v0.koren}, «Попкорн» ${q.v0.popkorn}, цели и урока узла нет, поле не уровня похода${q.knopok != null ? ', кнопок ▶ ' + q.knopok : ''}${q.osh.length ? ', ошибки ' + q.osh.join(' | ') : ''}`);
    nado(q.v1.blok === q.z0.blok && q.v1.lest === q.z0.lest, `${t}: после победы блок и узел те же байт в байт (${q.v1.blok}; ${q.v1.lest})`);
    nado(q.v1.koren && q.v1.semya !== q.v0.semya, `${t}: «${q.kn}» на итоге — новое поле (${q.v1.semya !== q.v0.semya}) того же режима (${q.v1.koren})`); }
  nado(pn.knopok === 0 && !pn.v0.koren && pn.v0.ur, `самопроверка: без галочки кнопки ▶ нет (${pn.knopok}), обычная партия похода без режима (режим ${pn.v0.koren}, поле уровня ${pn.v0.ur})`);
  await b.close(); srv.close(); }
console.log(`ПАСПОРТ: заказано — без галочки игра та же (эталон ${str(ETALON)}), вес корня (d / ${K0.r_hq})^${K0.dal} в [${K0.wmin}; ${K0.wmax}], рост Ядра k ${K0.k} × сумма весов, планировщик раз в ${K0.plan_s} с, режим только в случайном «Попкорне»; вышло — замеров ${zamerov}, провалов ${plokho.length}`);
if (plokho.length) { console.log('ИТОГ: КРАСНЫЙ'); process.exit(1); } console.log('ИТОГ: ЗЕЛЁНЫЙ');
