// test_urovni_pole: в игре уровень блока играет своё авторское поле из urovni.json, свою цель и свои законы (Роман 05.12:
// «Все уровни нужно творчески прописать… чтобы были приколы !»). Окно iPhone 390×844. Уровни: 1.2 «Встречный», 4.5 «Успей в поясе»,
// 5.5 «Продержись с подарком», страж 1. Для каждого: все планеты поля стоят там, где их поставил автор, цель та же; перезагрузка — то же.
// Самопроверка: без блоков (галочка blok5 выкл) поле не авторское — сравнение это видит.
// Запуск: node proby/neon/test_urovni_pole.mjs <адрес /neon/>; PW — путь к playwright, CHROME — свой браузер.
import { readFileSync } from 'node:fs';
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/';
const U = (await import('./urovni.js')).razvernut(JSON.parse(readFileSync(new URL('./urovni_k.json', import.meta.url)))); // игра играет поля конструктора (ровный вариант): места заготовки и его Пушки на пути
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
async function partiya(zapis) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.err = []; p.on('pageerror', e => p.err.push(e.message));
  await p.addInitScript(z => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); for (const k in z) localStorage.setItem(k, typeof z[k] === 'string' ? z[k] : JSON.stringify(z[k]));  { const og = JSON.parse(localStorage.getItem('neon_opyty') || '{}'); if (!og.galaktika) { og.galaktika = 'vykl'; localStorage.setItem('neon_opyty', JSON.stringify(og)); } } /* тест карты из звёзд: галактику (карта по умолчанию) выключаем */ }, zapis);
  const raz = async () => { await p.waitForSelector('#menu.on [data-m="dalshe"]', { timeout: 20000 }); await p.waitForTimeout(300); await p.click('#menu [data-m="dalshe"]'); await p.waitForTimeout(500);
    if (await p.$('#sop.on')) { await p.click('#sop.on'); await p.waitForTimeout(300); }
    await p.waitForFunction(() => window.__neon.S && window.__neon.S.t > 0.2, null, { timeout: 15000 });
    return p.evaluate(() => ({ doma: window.__neon.S.doma.map(d => [+d.x.toFixed(2), +d.y.toFixed(2)]), cel: window.__neon.P.cel ? { tip: window.__neon.P.cel.tip, n: window.__neon.P.cel.n, k: window.__neon.P.cel.k } : null, blk: window.__neon.blk })); };
  await p.goto(URL0); const A = await raz(); await p.evaluate(() => localStorage.removeItem('neon_sohr')); await p.reload(); const B = await raz(); const err = p.err.slice(); await c.close(); return { A, B, err };
}
const stoit = (doma, u) => { const t = []; for (const d of u.doma) { t.push([d[0], d[1]]); if (d[4]) t.push([-d[0], -d[1]]); } const net = t.filter(([x, y]) => !doma.some(([a, c]) => Math.abs(a - x) < 0.02 && Math.abs(c - y) < 0.02)); return { vsego: t.length, net: net.length }; };
const nabor = [['1.2', { blok: 1, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }], ['4.5', { blok: 4, uroven: 4, proigr: 0, vBloke: 0, boss: 0 }], ['5.5', { blok: 5, uroven: 4, proigr: 0, vBloke: 0, boss: 0 }], ['страж 1', { blok: 4, uroven: 0, proigr: 0, vBloke: 0, boss: 1 }]];
let sravneno = 0;
for (const [k, blk] of nabor) {
  const u = blk.boss ? U.strazhi[blk.boss - 1] : U.bloki[blk.blok - 1].urovni[blk.uroven];
  const r = await partiya({ neon_blok: blk, neon_lestnica: { stupen: 1, podryad: 0, shchit: false, rekord: 1 }, neon_vetki: { 2: 's' } });
  const s = stoit(r.A.doma, u), s2 = stoit(r.B.doma, u); sravneno += 2;
  const celOk = !u.cel ? true : r.A.cel && r.A.cel.tip === u.cel.tip && (u.cel.tip !== 'uspej' || r.A.cel.n === u.cel.n) && (u.cel.tip !== 'derzhis' || r.A.cel.k === 1 /* кривая силы (галочка krivaya): старт Ядра соперника задаёт кривая, множитель цели — 1 */);
  nado(s.net === 0 && s2.net === 0 && celOk && !r.err.length, `${k} «${u.imya}»: планет на авторских местах ${s.vsego - s.net}/${s.vsego}, после перезагрузки ${s2.vsego - s2.net}/${s2.vsego}; цель ${JSON.stringify(r.A.cel)} (автор ${JSON.stringify(u.cel)}); ошибки ${r.err.join('; ') || 'нет'}`);
}
{ const u = U.bloki[0].urovni[1]; const r = await partiya({ neon_opyty: '{"blok5":"vykl"}', neon_lestnica: { stupen: 2, podryad: 0, shchit: false, rekord: 2 } }); const s = stoit(r.A.doma, u);
  nado(s.net > 0, `самопроверка: без блоков поле не авторское — на местах «${u.imya}» ${s.vsego - s.net}/${s.vsego}`); }
// test_zvezdy_urovnya: за каждый уровень блока свои звёзды, у блока — средняя (Роман 05.12: «оценки за каждый уровень а потом среднее выводить… 2,33 звезды»).
// Блок 1: уровни 1–4 уже взяты на 3, 2, 2, 3 ★; выигрываем 5-й быстро и без потерь — 3 ★, в телефоне «1.5»: 3, на экране победы «2,6 ★».
{ const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(() => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.setItem('neon_blok', JSON.stringify({ blok: 1, uroven: 4, proigr: 0, vBloke: 0, boss: 0 })); localStorage.setItem('neon_lestnica', JSON.stringify({ stupen: 1, podryad: 0, shchit: false, rekord: 1 })); localStorage.setItem('neon_zv_urovni', JSON.stringify({ '1.1': 3, '1.2': 2, '1.3': 2, '1.4': 3 }));  { const og = JSON.parse(localStorage.getItem('neon_opyty') || '{}'); if (!og.galaktika) { og.galaktika = 'vykl'; localStorage.setItem('neon_opyty', JSON.stringify(og)); } } /* тест карты из звёзд: галактику (карта по умолчанию) выключаем */ });
  await p.goto(URL0); await p.waitForSelector('#menu.on [data-m="dalshe"]', { timeout: 20000 }); await p.waitForTimeout(300); await p.click('#menu [data-m="dalshe"]'); await p.waitForTimeout(500); if (await p.$('#sop.on')) await p.click('#sop.on');
  await p.waitForFunction(() => window.__neon.S && window.__neon.S.t > 0.5, null, { timeout: 15000 });
  await p.evaluate(() => { const S = window.__neon.S; S.itog = 1; S.sob.push({ tip: 'konec', kto: 1 }); }); await p.waitForSelector('#menu.on', { timeout: 15000 }); await p.waitForTimeout(500);
  const r = await p.evaluate(() => ({ zv: JSON.parse(localStorage.getItem('neon_zv_urovni') || '{}'), tekst: document.querySelector('#menu.on').innerText.replace(/\s+/g, ' '), zvezd: document.querySelectorAll('#menu.on .zv3 i.da').length })); await c.close();
  nado(r.zv['1.5'] === 3 && /В блоке 13 из 15 ★/.test(r.tekst) && r.zvezd === 3 /* итог блока: крупных ★ столько, сколько за пятый уровень, как «+N ★» (блок 3 проверки 12.12, задание 3.1; прежнее правило техдока З-Э6 — целая часть средней блока — спорило с наградой) */ && !err.length, `звёзды уровня: 5-й уровень — ${r.zv['1.5']} ★ в телефоне, на экране ${r.zvezd} ★ и «${(r.tekst.match(/В блоке \d+ из 15 ★/) || ['нет строки'])[0]}»; ошибки ${err.join('; ') || 'нет'}`);
}
// test_revansh_tot_zhe: реванш и повтор уровня — тот же закон и то же поле, даже если закон узла снят голосом 👎 (Роман 05.12: «реванш на уровне
// перезапускает другую карту на узле 10»; причина — без закона узла закон тянулся из шляпы случайно). Узел 10 (блок 5, уровень 4), три поражения подряд.
// Самопроверка: вне блока (blok5 выкл) с тем же голосом закон меняется — сравнение это видит.
async function revansh(zapis, raz = 4) { const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(z => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); for (const k in z) localStorage.setItem(k, typeof z[k] === 'string' ? z[k] : JSON.stringify(z[k]));  { const og = JSON.parse(localStorage.getItem('neon_opyty') || '{}'); if (!og.galaktika) { og.galaktika = 'vykl'; localStorage.setItem('neon_opyty', JSON.stringify(og)); } } /* тест карты из звёзд: галактику (карта по умолчанию) выключаем */ }, zapis);
  await p.goto(URL0); const vid = []; for (let i = 0; i < raz; i++) { await p.waitForSelector('#menu.on [data-m="dalshe"]', { timeout: 20000 }); await p.waitForTimeout(300); await p.click('#menu [data-m="dalshe"]'); await p.waitForTimeout(400); if (await p.$('#sop.on')) await p.click('#sop.on');
    await p.waitForFunction(() => window.__neon.S && window.__neon.S.t > 0.3, null, { timeout: 15000 }); vid.push(await p.evaluate(() => (window.__neon.zakon ? window.__neon.zakon.k : '—') + ' | ' + window.__neon.S.doma.map(d => d.tip[0] + d.x.toFixed(1) + d.y.toFixed(1)).join(' ')));
    await p.evaluate(() => { const S = window.__neon.S; S.itog = 1; S.sob.push({ tip: 'konec', kto: 2 }); }); await p.waitForTimeout(1200); }
  await c.close(); return { vid, err }; }
{ const zap = { neon_blok: { blok: 5, uroven: 3, proigr: 0, vBloke: 0, boss: 0 }, neon_lestnica: { stupen: 10, podryad: 0, shchit: false, rekord: 10 }, neon_vetki: { 2: 's' }, neon_golosa: { syurpriz: -1 }, neon_opyty: { popkorn: 'vkl', kipyatok: 'vkl', razgon: 'vkl', kom: 'vkl', veter: 'vkl' } };
  const r = await revansh(zap, 8), raznyh = new Set(r.vid).size; sravneno += r.vid.length;
  nado(raznyh === 1 && !r.err.length, `реванш на узле 10 (закон узла снят 👎): партий ${r.vid.length}, разных полей и законов ${raznyh}: ${[...new Set(r.vid.map(v => v.split(' | ')[0]))].join(', ')}; ошибки ${r.err.join('; ') || 'нет'}`);
  const s2 = await revansh({ ...zap, neon_opyty: { ...zap.neon_opyty, blok5: 'vykl' } }, 8), z2 = new Set(s2.vid.map(v => v.split(' | ')[0])).size;
  nado(z2 > 1, `самопроверка: без блоков закон из шляпы меняется от партии к партии (${[...new Set(s2.vid.map(v => v.split(' | ')[0]))].join(', ')})`); }
// test_zanovo_tot_zhe: «Заново» в паузе во время переигровки звезды — тот же уровень и его поле, а не текущий уровень похода
// (Роман 08.12: «Уровень нажимаешь заного ! Тебе перебрасывает на ранжомный уровень»; причина — «Заново» звало новую партию похода).
// Поход на 5.3, переигрываем звезду 5.1 с карты, через 6 с пауза → «Заново». Самопроверка: поле 5.3 другое — сравнение различает уровни.
{ const pole = () => window.__neon.S.doma.map(d => d.tip[0] + d.x.toFixed(1) + d.y.toFixed(1)).join(' ');
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await c.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(() => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.setItem('neon_blok', JSON.stringify({ blok: 5, uroven: 2, proigr: 0, vBloke: 0, boss: 0 })); localStorage.setItem('neon_lestnica', JSON.stringify({ stupen: 9, podryad: 0, shchit: false, rekord: 9 })); localStorage.setItem('neon_vetki', JSON.stringify({ 2: 's' }));  { const og = JSON.parse(localStorage.getItem('neon_opyty') || '{}'); if (!og.galaktika) { og.galaktika = 'vykl'; localStorage.setItem('neon_opyty', JSON.stringify(og)); } } /* тест карты из звёзд: галактику (карта по умолчанию) выключаем */ });
  const vBoj = async () => { await p.waitForTimeout(600); if (await p.$('#sop.on')) await p.evaluate(() => document.querySelector('#sop.on').click()); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t > 0.3 && !window.__neon.S.itog, null, { timeout: 15000 }); };
  await p.goto(URL0); await p.waitForSelector('#menu.on [data-m="dalshe"]', { timeout: 20000 }); await p.waitForTimeout(1200);
  const xy = await p.evaluate(() => { const a = window.__neon.sozv, r = document.querySelector('#doroga .sozv canvas').getBoundingClientRect(), g = a && a.gde('5.1'); return g && { x: r.left + g.x, y: r.top + g.y }; });
  if (xy) await p.mouse.click(xy.x, xy.y); await p.waitForSelector('#menu.on [data-m="perez"]', { timeout: 10000 }); await p.click('#menu.on [data-m="perez"]'); await vBoj();
  const A = await p.evaluate(pole); await p.waitForFunction(() => window.__neon.S.t > 6, null, { timeout: 20000 });
  await p.click('#pz'); await p.waitForSelector('#menu.on [data-m="novaya"]', { timeout: 10000 }); await p.click('#menu.on [data-m="novaya"]'); await p.waitForTimeout(300);
  if (await p.$('#menu.on [data-m="novaya"]')) await p.click('#menu.on [data-m="novaya"]'); await vBoj();
  const B = await p.evaluate(pole), bl = await p.evaluate(() => JSON.stringify(window.__neon.blk)); await c.close();
  const c2 = await b.newContext({ viewport: { width: 390, height: 844 } }), p2 = await c2.newPage();
  await p2.addInitScript(() => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.setItem('neon_blok', JSON.stringify({ blok: 5, uroven: 2, proigr: 0, vBloke: 0, boss: 0 })); localStorage.setItem('neon_lestnica', JSON.stringify({ stupen: 9, podryad: 0, shchit: false, rekord: 9 }));  { const og = JSON.parse(localStorage.getItem('neon_opyty') || '{}'); if (!og.galaktika) { og.galaktika = 'vykl'; localStorage.setItem('neon_opyty', JSON.stringify(og)); } } /* тест карты из звёзд: галактику (карта по умолчанию) выключаем */ });
  await p2.goto(URL0); await p2.waitForSelector('#menu.on [data-m="dalshe"]', { timeout: 20000 }); await p2.waitForTimeout(300); await p2.click('#menu [data-m="dalshe"]'); await p2.waitForTimeout(600); if (await p2.$('#sop.on')) await p2.evaluate(() => document.querySelector('#sop.on').click());
  await p2.waitForFunction(() => window.__neon.S && window.__neon.S.t > 0.3, null, { timeout: 15000 }); const C = await p2.evaluate(pole); await c2.close(); sravneno += 3;
  nado(A === B && bl === 'null' && !err.length, `«Заново» в переигровке звезды 5.1: поле то же — ${A === B ? 'да' : 'нет'}; блок похода ${bl} (нужно null — это переигровка); ошибки ${err.join('; ') || 'нет'}`);
  nado(C !== A, `самопроверка: поле текущего уровня 5.3 отличается от 5.1 — ${C !== A ? 'да' : 'нет'}`); }
// З3 «Побей моё время» (design/neon_asd/sborka_obertka.md): новый игрок открывает ссылку ?pobej=2.2.41.Роман — играет поле блока 2, уровня 3, видит чьё время бить; его neon_blok не меняется.
{ const lin = async (adres, t) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), p = await c.newPage(), err = []; p.on('pageerror', e => err.push(e.message)); await p.goto(URL0 + adres); await p.waitForFunction(() => window.__neon && window.__neon.S && window.__neon.S.doma.length > 1 && document.querySelector('#sop.on .pbj'), null, { timeout: 20000 });
    const r = await p.evaluate(() => ({ doma: window.__neon.S.doma.map(d => [+d.x.toFixed(2), +d.y.toFixed(2)]), start: document.querySelector('#sop.on .pbj').textContent, menu: document.querySelector('#menu').classList.contains('on'), blok: localStorage.getItem('neon_blok'), zv: localStorage.getItem('neon_zv_urovni'), merka: localStorage.getItem('neon_merka') }));
    if (t) { await p.click('#sop.on'); await p.waitForFunction(() => window.__neon.S.t > 0.2, null, { timeout: 15000 }); await p.evaluate(t => { const S = window.__neon.S; S.t = t; S.itog = 1; S.sob.push({ tip: 'konec', kto: 1 }); }, t); await p.waitForSelector('#konec.on #ktext .drvz', { timeout: 15000 }); await p.waitForTimeout(500);
      Object.assign(r, await p.evaluate(() => ({ konec: document.querySelector('#ktext .drvz').textContent, blok2: localStorage.getItem('neon_blok'), zv2: localStorage.getItem('neon_zv_urovni'), merka2: localStorage.getItem('neon_merka') }))); }
    await c.close(); return { ...r, err }; };
  const u23 = U.bloki[1].urovni[2], r = await lin('?pobej=2.2.41.' + encodeURIComponent('Роман'), 39), s = stoit(r.doma, u23); sravneno++;
  nado(s.net === 0 && s.vsego > 2 && r.start === 'Роман 0:41. Побей' && !r.menu && !r.err.length, `П2: ссылка ?pobej=2.2.41.Роман у нового игрока — поле блока 2, уровня 3 (планет автора ${s.vsego}, не на месте ${s.net}), строка «${r.start}», ошибки ${r.err.join('; ') || 'нет'}`);
  nado(r.konec === 'Роман 0:41 · ты 0:39', `П3: победа за 39 с — в шторке конца «${r.konec}»`);
  nado(r.blok2 === r.blok && r.zv2 === r.zv && r.merka2 === r.merka, `П4: neon_blok, neon_zv_urovni и «Мерка» после партии по ссылке те же, что до неё: ${r.blok} → ${r.blok2}, ${r.zv} → ${r.zv2}, ${r.merka} → ${r.merka2}`);
  const d = await lin('?pobej=3.1.41.' + encodeURIComponent('Роман'), 0), sd = stoit(d.doma, u23); sravneno++;
  nado(sd.net > 0, `самопроверка: ссылка с другим уровнем (3.2) — поле не совпадает с полем 2.3 (не на месте ${sd.net} из ${sd.vsego}), сравнение краснеет`); }
console.log(`паспорт: заказано — 4 уровня (1.2, 4.5, 5.5, страж 1) по два захода с перезагрузкой, реванш узла 10, «Заново» в переигровке 5.1; на деле — полей сравнено ${sravneno}, провалов ${plokho.length}`);
await b.close(); if (plokho.length) { console.log('test_urovni_pole: ПРОВАЛ — ' + plokho.join('; ')); process.exit(1); } console.log('test_urovni_pole: ok');
