// test_svob_sluchajnyj: точка «Случайный бой» (sluchajnyj.js) — какая игра и какое поле, и дорога дом → бой → дом без перезагрузки.
// Самопроверка: точка, которой не дают прошлых, обязана повторять игру подряд — проверка это ловит.
// Запуск: node test_svob_sluchajnyj.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — браузер.
import { readFileSync, existsSync } from 'node:fs';
import { sozdat } from './sluchajnyj.js';
const t0 = Date.now(), J = f => JSON.parse(readFileSync(new URL(f, import.meta.url))), KJ = J('karty.json'), R = [], nado = (ok, t) => { R.push(!!ok); console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); };
const ZJ = existsSync(new URL('rezhimy/zerna.json', import.meta.url)) ? J('rezhimy/zerna.json') : {}, IGRY = ['grozd', 'zagovor', 'sverhnovaya', 'brosok'], zerna = Object.fromEntries(IGRY.map(k => [k, ZJ[k] || [...Array(40).keys()].map(i => i + 1)]));
const SB = sozdat({ KJ, zerna }), doroga = (z, n, ot, pomnit = true) => { const L = []; for (let i = 0; i < n; i++) L.push(SB.dat(i, z, ot, pomnit ? L : [])); return L; }, podryad = L => L.filter((q, i) => i && q.igra === L[i - 1].igra).length;
const L = doroga(77, 400, IGRY), dolya = k => L.filter(q => q.igra === k).length / L.length;
nado(JSON.stringify(L) === JSON.stringify(doroga(77, 400, IGRY)) && JSON.stringify(L) !== JSON.stringify(doroga(78, 400, IGRY)), 'одно зерно — одна дорога точек, другое зерно — другая');
nado(podryad(L) === 0 && ['boj', ...IGRY].every(k => dolya(k) > 0.1), 'та же игра подряд не выпадает, все пять в ходу: ' + ['boj', ...IGRY].map(k => k + ' ' + Math.round(dolya(k) * 100) + ' %').join(', '));
nado(L.every((q, i) => !L.slice(Math.max(0, i - 8), i).some(p => p.igra === q.igra && p.zerno === q.zerno)) && L.every(q => (q.igra === 'boj' ? KJ.zapas.boj : zerna[q.igra]).includes(q.zerno)), 'поля только отобранные роботами, недавнее не повторяется');
nado(new Set(L.map(q => q.cvet)).size === 3 && L.every(q => q.uzor && (q.igra !== 'boj' || !q.stihiya || q.uzor === q.stihiya)), 'цветов три, узор выдаёт стихию: ' + [...new Set(L.map(q => q.uzor))].join(', '));
nado(doroga(5, 60, []).every(q => q.igra === 'boj') && sozdat({ KJ }).dat(3, 5, IGRY).igra === 'boj', 'закрытых игр и игр без отобранных полей точка не предлагает');
nado(podryad(doroga(77, 400, IGRY, false)) > 0, 'самопроверка: без прошлых точек игра повторяется подряд, проверка это видит');
const pw = await import(process.env.PW).then(m => m.default || m), b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), BLOK = JSON.stringify({ blok: 5, uroven: 1, boss: 0 });
const ctx = await b.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), osh = [], p = await ctx.newPage(); p.on('pageerror', e => osh.push(e.message));
await ctx.addInitScript(z => { if (localStorage.getItem('sv_neon_blok')) return; localStorage.setItem('sv_neon_blok', z); localStorage.setItem('sv_neon_prolet', '1'); localStorage.setItem('sv_neon_zahodov', '20'); }, BLOK);
await p.goto(process.argv[2] + '?posylka=test'); await p.waitForSelector('#menu.on.dom', { timeout: 40000 }); await p.waitForTimeout(600);
const zhdi = f => p.waitForFunction(f, null, { timeout: 15000, polling: 50 }).then(() => true, () => false), KON = '#konec.on button, #menu.on.itog button';
await p.evaluate(async () => { window.__ta = 1; window.__SB = await (await import('./sluchajnyj.js')).zagruzit(); });
const boj = (z, igra = 'boj') => p.evaluate(([z, igra]) => { window.__r = []; return window.__SB.nachat({ igra, zerno: z }, { konec: r => window.__r.push(r) }); }, [z, igra]), konec = kto => p.evaluate(k => { const S = window.__neon.S; S.zhdet && S.zhdet(); S.poslano = 1; S.t = 21; S.itog = k; S.sob.push({ tip: 'konec', kto: k }); }, kto), itog = () => p.evaluate(() => JSON.stringify(window.__r)), doma = () => zhdi(() => document.querySelector('#menu.on.dom') && window.__r.length), glav = () => p.evaluate(() => document.getElementById('esche').click());
const z1 = KJ.zapas.boj[3], o1 = await boj(z1); await p.waitForTimeout(500);
nado(o1 && await p.evaluate(z => window.__karty.zerno() === z && !document.querySelector('#menu.on') && !document.querySelector('#peremeshat.on'), z1), 'точка открыла свой бой: дома на экране нет, кнопки «Другая карта» нет');
await konec(2); await zhdi(() => document.querySelector('#konec.on button')); await p.waitForTimeout(300); await glav(); await p.waitForTimeout(500);
nado(await p.evaluate(z => window.__karty.zerno() === z && !window.__neon.S.itog && !window.__r.length, z1), 'поражение: главная кнопка ставит то же поле, дом ещё не извещён');
await konec(1); await zhdi(() => document.querySelector('#konec.on button')); await p.waitForTimeout(300); await glav(); const d1 = await doma(), r1 = await itog();
nado(d1 && /^\[\{"pobeda":true,"t":21/.test(r1), 'победа: главная кнопка ведёт домой, дом получил итог один раз: ' + r1);
await p.evaluate(() => document.querySelector('#menu > .gl').click()); await p.waitForTimeout(1500); await konec(2); await zhdi(() => document.querySelector('#konec.on button')); await p.waitForTimeout(300);
nado(await p.evaluate(() => window.__karty.zerno() == null && document.querySelector('#konec.on') && document.querySelector('#vmenu').style.display !== 'none'), 'после победы на точке поражение в походе: дорога домой на итоге есть'); await p.evaluate(() => document.querySelector('#vmenu').click()); await zhdi(() => document.querySelector('#menu.on.dom')); await p.waitForTimeout(400);
const dva = await p.evaluate(async z => { window.__r = []; const k = { konec: r => window.__r.push(r) }, t = { igra: 'boj', zerno: z }; return [await window.__SB.nachat(t, k), await window.__SB.nachat(t, k)]; }, KJ.zapas.boj[4]); nado(dva.join() === 'true,false', 'второе касание точки, пока бой открыт, получает отказ: ' + dva); await p.waitForTimeout(400); await p.evaluate(() => window.__menu ? window.__menu('dom') : document.querySelector('#vmenu').click()); await doma();
await boj(KJ.zapas.boj[5]); await p.waitForTimeout(400); await p.evaluate(() => document.getElementById('konec').classList.contains('on')); await p.evaluate(() => window.__menu ? window.__menu('dom') : document.querySelector('#vmenu').click()); const d2 = await doma(), r2 = await itog();
nado(d2 && r2 === '[{"pobeda":false,"vyhod":true}]', 'ушёл до конца боя: дом получил выход: ' + r2);
const o3 = await boj(zerna.grozd[0], 'grozd'), v3 = await zhdi(() => window.rz); await p.evaluate(() => window.rz && window.rz.zakryt()); const r3 = await itog();
nado(o3 && v3 && r3 === '[{"pobeda":false,"vyhod":true}]' && await p.evaluate(() => !window.__rezhim), 'другая игра открылась той же дверью и вернула выход: ' + r3);
nado(await p.evaluate(() => window.__ta === 1 && window.__neon.S && (b => b.blok + '.' + b.uroven)(JSON.parse(localStorage.getItem('neon_blok')))) === '5.1' && !osh.length, 'страница не перезагружалась, поход цел, ошибок ' + osh.length + (osh[0] ? ': ' + osh[0].slice(0, 160) : '')); await b.close();
const pl = R.filter(x => !x).length; console.log(`ПАСПОРТ: заказано точек 400, браузер: четыре боя; вышло проверок ${R.length}, время ${Math.round((Date.now() - t0) / 1000)} с`); console.log(pl ? `svob_sluchajnyj: ПРОВАЛОВ ${pl}` : 'svob_sluchajnyj: ок'); process.exit(pl ? 1 : 0);
