// test_pustoe_yadro: пустое Ядро тревожно мигает и дрожит, без слов (журнал новичка 14.12: тянул из Ядра каплями раз в полсекунды,
// Ядро стояло на 0–1 искре, соперник брал его на 20-й секунде; координатор 14.12: «пустое Ядро показывайте делом», правило Романа 13.12 — только первые 10 партий).
// Сценарий: новый телефон, уровень 1.2, в бою Ядру ставим 1 искру — за секунду миг доходит до пика (≥ 0,9) и падает (≤ 0,1), цвет Ядра на пике
// другой; искр 8 — не мигает. Самопроверки: 10-я партия телефона и галочка pustoe выкл — тот же замер не мигает.
// Идёт внутри test_novichok (шаг 273) через proverit(b, адрес, nado); отдельно: node proby/neon/test_pustoe_yadro.mjs <адрес /neon/>. Кадр: out/pustoe_yadro.png.
import { readFileSync } from 'node:fs';
const D = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), PY = D.pustoe;
export async function proverit(b, URL0, nado) {
nado(PY && PY.porog === 1 && PY.partij === 10 && !(D.opyty.find(o => o.k === 'pustoe') || {}).vykl, `числа: порог ${PY && PY.porog} искра, первые ${PY && PY.partij} партий, галочка pustoe включена`);
const zamer = async (zapis, kadr) => {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await c.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(z => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zapis);
  await p.goto(URL0 + '?test=1'); await p.waitForSelector('#menu.on [data-m="dalshe"]', { timeout: 20000 }); await p.waitForTimeout(500); await p.click('#menu.on [data-m="dalshe"]');
  await p.waitForTimeout(500); if (await p.$('#sop.on')) await p.evaluate(() => document.querySelector('#sop.on').click());
  await p.waitForFunction(() => window.__neon.S && window.__neon.S.t > 0.3 && !window.__neon.S.itog && !document.querySelector('#menu.on'), null, { timeout: 30000 });
  const snyat = n => p.evaluate(async n => { const N = window.__neon, A = N.S.doma[0], a = []; const t0 = performance.now(); while ((performance.now() - t0 < 1100 || a.length < 30) && performance.now() - t0 < 8000) { A.n = n; N.S.botT = 1e9; await new Promise(r => requestAnimationFrame(r)); a.push(N.pustoe()); } return { mx: Math.max(...a), mn: Math.min(...a), vlad: A.vlad, kadrov: a.length }; }, n);
  const pust = await snyat(1);
  if (kadr) { await p.evaluate(() => new Promise(r => { const N = window.__neon; const f = () => { N.S.doma[0].n = 1; if (N.pustoe() > 0.95) r(); else requestAnimationFrame(f); }; f(); })); await p.screenshot({ path: kadr }); }
  const polno = await snyat(8); await c.close(); return { pust, polno, err };
};
const nov = await zamer({ neon_blok: { blok: 1, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }, neon_partij: 2, neon_prolet: 1 }, 'out/pustoe_yadro.png');
nado(nov.pust.vlad === 1 && nov.pust.mx >= 0.9 && nov.pust.mn <= 0.1 && nov.pust.kadrov > 20, `3-я партия телефона, в Ядре 1 искра: Ядро мигает (миг от ${nov.pust.mn.toFixed(2)} до ${nov.pust.mx.toFixed(2)}, кадров ${nov.pust.kadrov})`);
nado(nov.polno.mx === 0, `в Ядре 8 искр — не мигает (${nov.polno.mx})`);
nado(!nov.err.length, 'ошибок скрипта нет' + (nov.err.length ? ': ' + nov.err.join(' | ') : ''));
const star = await zamer({ neon_blok: { blok: 1, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }, neon_partij: 10, neon_prolet: 1 });
nado(star.pust.mx === 0, `самопроверка: 11-я партия телефона — пустое Ядро не мигает (${star.pust.mx})`);
const bez = await zamer({ neon_blok: { blok: 1, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }, neon_partij: 2, neon_prolet: 1, neon_opyty: { pustoe: 'vykl' } });
nado(bez.pust.mx === 0, `самопроверка: галочка pustoe выкл — не мигает (${bez.pust.mx})`);
console.log(`ПАСПОРТ пустое Ядро: заказано — Ядро с 1 искрой на 1.2 у нового телефона; вышло миг ${nov.pust.mn.toFixed(2)}–${nov.pust.mx.toFixed(2)} за ${nov.pust.kadrov} кадров, с 8 искрами ${nov.polno.mx}, 11-я партия ${star.pust.mx}, без галочки ${bez.pust.mx}; кадр out/pustoe_yadro.png`);
}
if (process.argv[1] && /test_pustoe_yadro\.mjs$/.test(process.argv[1])) {
  const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
  const plokho = []; await proverit(b, process.argv[2] || 'http://127.0.0.1:8765/neon/', (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); }); await b.close(); process.exit(plokho.length ? 1 : 0);
}
