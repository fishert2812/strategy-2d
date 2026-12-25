// test_svob_kraski_revansh: сеть под боем (sv_set_boj) в реванше после поражения красится заново. Находка критиков 24.12: новый бой на том же поле
// открывался с красками нитей прошлого — вся сеть красная, будто поле уже чужое. Средние краски сети в начале боя и в начале реванша обязаны совпасть.
// Самопроверка: строка сброса убрана из rezhimy/vid.js — краски реванша обязаны отличаться, красное.
// Запуск: node test_svob_kraski_revansh.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — браузер; BEZ_SAMO=1 — без самопроверки.
import { vkl } from './test_pom_galki.mjs';
if (!vkl('sv_menyu') || !vkl('sv_set_boj') || !vkl('sv_vid_broska')) { console.log('svob_kraski_revansh: ок (сети под боем или меню в этой сборке нет)'); process.exit(0); }
const t00 = Date.now(), U = process.argv[2], pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const LOM = ['setS = []; setN = 0;', 'setS = [];'], DOPUSK = 3; // на сколько из 255 могут разойтись средние краски двух начал одного боя
async function revansh(slom) {
  const c = await b.newContext({ viewport: { width: 430, height: 932 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' });
  if (slom) await c.route(q => q.pathname.endsWith('/rezhimy/vid.js'), async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(LOM[0])) throw Error(`в rezhimy/vid.js нет строки «${LOM[0]}» — самопроверку надо обновить`); await r.fulfill({ response: o, body: t.replace(LOM[0], LOM[1]) }); });
  await c.addInitScript(() => { if (localStorage.getItem('uzhe')) return; const zv = {}; for (let i = 1; i <= 5; i++) for (let j = 1; j <= (i < 5 ? 5 : 3); j++) zv[i + '.' + j] = 2; const z = { uzhe: 1, sv__gotovo: '1', sv_neon_zahodov: 30, sv_neon_partij: 30, sv_neon_prolet: 1, sv_neon_blok: { blok: 5, uroven: 3, boss: 0 }, sv_neon_zv_urovni: zv }; for (const k in z) localStorage.setItem(k, typeof z[k] === 'string' ? z[k] : JSON.stringify(z[k])); });
  const p = await c.newPage(), osh = [], r = {}; p.on('pageerror', e => osh.push(String(e).slice(0, 160))); await p.goto(U + '?test=1&posylka=net');
  await p.waitForFunction(() => { const m = document.querySelector('.mn'); return m && !m.classList.contains('zanyat') && getComputedStyle(m).display !== 'none' && !document.querySelector('#zagruzka'); }, null, { timeout: 60000 }); await p.waitForTimeout(800); await p.tap('.mn .igrat');
  const boj = () => p.waitForFunction(() => { const S = window.__neon && window.__neon.S; return !!S && !S.itog && S.t > 1.2 && !!window.__neon.setSled() && !document.querySelector('.dv:not([hidden])'); }, null, { timeout: 60000 }).then(() => true, () => false);
  const sost = () => p.evaluate(() => ({ kr: window.__neon.setSled(), vlad: window.__neon.S.doma.map(d => d.vlad).join('') }));
  r.boj = await boj(); if (!r.boj) { r.osh = osh.join(' | '); await c.close(); return r; } const a = await sost();
  // поражение: соперник берёт всё поле, его искры идут в моё пустое Ядро
  await p.evaluate(() => { const S = window.__neon.S; for (const d of S.doma) if (d.tip !== 'hq') d.vlad = 2; }); await p.waitForTimeout(2500); const m = await sost();
  await p.evaluate(() => { const S = window.__neon.S; S.doma.find(d => d.tip === 'hq' && d.vlad === 1).n = 0; for (const d of S.doma) if (d.vlad === 2) d.n = 60; });
  r.itog = await p.waitForFunction(() => window.__neon.S.itog, null, { timeout: 120000 }).then(h => h.jsonValue(), () => 0);
  await p.waitForSelector('.dv.it:not([hidden]) [data-k=eshche]', { timeout: 30000 }); await p.waitForTimeout(2800); await p.tap('.dv.it:not([hidden]) [data-k=eshche]'); r.snova = await boj(); const z = r.snova ? await sost() : { kr: null };
  const raz = (x, y) => x && y ? Math.max(...x.slice(0, 3).map((q, i) => Math.abs(q - y[i]))) : 999; r.tozhe = z.vlad === a.vlad; r.raz = +raz(a.kr, z.kr).toFixed(1); r.razSer = +raz(a.kr, m.kr).toFixed(1); r.kr = [a.kr, m.kr, z.kr]; r.osh = osh.join(' | '); await c.close(); return r;
}
let proverok = 0, provalov = 0; const nado = (da, t) => { proverok++; if (!da) provalov++; console.log((da ? '  ok  ' : '  ПРОВАЛ  ') + t); }, upal = e => ({ upal: String(e.message || e).slice(0, 200) });
const r = await revansh().catch(upal);
nado(r.boj && r.itog === 2 && r.snova && r.tozhe && !r.osh, `бой, поражение, «Ещё раз»: то же поле с теми же хозяевами ${r.osh || r.upal || ''}`);
nado(r.razSer > DOPUSK * 2, `прибор видит краски: когда соперник взял поле, сеть изменилась на ${r.razSer} из 255`);
nado(r.raz <= DOPUSK, `краски сети в начале реванша те же, что в начале боя: расхождение ${r.raz} из 255 (допуск ${DOPUSK}) ${JSON.stringify(r.kr || '')}`);
if (!process.env.BEZ_SAMO) { const l = await revansh(true).catch(upal); nado(l.snova && l.raz > DOPUSK, `самопроверка: сеть не красится заново — расхождение ${l.raz} из 255, красное ${l.upal || ''}`); }
const zhdali = process.env.BEZ_SAMO ? 3 : 4; if (proverok !== zhdali) provalov++;
console.log(`ПАСПОРТ: заказано 1 бой с реваншем и 1 поломка, экран 430×932; проверок ${zhdali}, вышло ${proverok}; ${Math.round((Date.now() - t00) / 1000)} с`); console.log(provalov ? `svob_kraski_revansh: ПРОВАЛОВ ${provalov}` : 'svob_kraski_revansh: ок');
await b.close(); process.exit(provalov ? 1 : 0);
