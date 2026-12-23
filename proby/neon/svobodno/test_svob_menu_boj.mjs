// Меню в бою вдвоём (onlajn.js → MN): открыл один — бой стоит у обоих; другое поле только по согласию, бой не в счёт, встреча цела; «Сдаться» ведёт на мост; перезагрузка под меню ничего не ломает.
// Самопроверка: меню бой не останавливает — обязано дать красное. Запуск: PW=…/playwright/index.mjs node test_svob_menu_boj.mjs <адрес игры>
import { rukaV } from './most_ruka.mjs';
const pw = await import(process.env.PW), PL = pw.chromium || pw.default.chromium, U = process.argv[2] + '?svyaz=vkladki&test=1';
const b = rukaV(await PL.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] }));
const LOM = 'if (zhdu || MN.stoit()) { n = 0;'; let upalo = [], tiho = false, vsego = 0;
const ok = (t, v, q = '') => { if (!v) upalo.push(t); if (!tiho) { vsego++; console.log(`  ${v ? 'ок ' : 'ПЛОХО'} ${t}${v ? '' : ' — ' + JSON.stringify(q)}`); } };
const st = p => p.evaluate(() => { const s = window.__onlajn.sost(), m = document.querySelector('#menu'); return { igra: s.igra, tik: s.tik, stoit: s.stoit, most: window.__onlajn.LB.sost().est, vybor: window.__onlajn.LB.sost().L && window.__onlajn.LB.sost().L.vybor, schet: s.schet, menu: m.classList.contains('on') ? m.innerText.replace(/\s+/g, ' ') : '' }; });
const zhdi = (p, f, a = null, ms = 40000) => p.waitForFunction(f, a, { timeout: ms }).then(() => true, () => false), vBoyu = () => { const s = window.__onlajn && window.__onlajn.sost(); return s && s.igra && s.tik > 30; }, naMostu = () => window.__onlajn.LB.sost().est && !window.__onlajn.sost().igra;
const ruka = (ps, v) => Promise.all(ps.map(p => p.evaluate(q => { window.__ruka = q; }, v)));
async function progon(slom) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), A = await c.newPage(), B = await c.newPage(), osh = []; for (const p of [A, B]) p.on('pageerror', e => osh.push(e.message));
  if (slom) await c.route(q => q.pathname.endsWith('/onlajn.js'), async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(LOM)) throw Error('слом: нет строки'); await r.fulfill({ response: o, body: t.replace(LOM, 'if (zhdu) { n = 0;') }); });
  await A.goto(U + '&profil=a'); await A.waitForSelector('button[data-m="drug"]', { timeout: 60000 }); await A.click('button[data-m="drug"]'); await A.click('button[data-m="d_pozvat"]'); await A.waitForFunction(() => window.__onlajn.sost().kod); await B.goto(U + '&profil=b&drug=' + await A.evaluate(() => window.__onlajn.sost().kod));
  ok('бой начался у обоих', await zhdi(A, vBoyu, null, 60000) && await zhdi(B, vBoyu, null, 60000)); await ruka([A, B], 0);
  for (const [X, Y, kto] of [[A, B, 'хозяин'], [B, A, 'гость']]) {
    await X.tap('#pz'); await zhdi(Y, () => document.querySelector('#menu').classList.contains('pzd'), null, 5000); await X.waitForTimeout(400); const t0 = [await st(X), await st(Y)]; await X.waitForTimeout(2500); const t1 = [await st(X), await st(Y)];
    ok(`${kto} открыл меню: бой стоит у обоих, другой видит почему`, t1.every((q, i) => q.tik - t0[i].tik <= 2) && !!t1[1].menu, [t0, t1]); if (slom) { await c.close(); return; }
    if (kto === 'гость') { await A.reload(); await zhdi(A, vBoyu, null, 30000); await A.waitForTimeout(1500); const q = await st(A); ok('хозяин перезагрузил страницу под чужим меню: снова видит, почему бой стоит', q.igra && q.stoit && !!q.menu, q); await ruka([A], 0); }
    await X.tap('[data-m="d_dalshe"]'); const nach = [(await st(X)).tik, (await st(Y)).tik]; ok(`${kto} закрыл меню: бой пошёл у обоих`, await zhdi(X, t => window.__onlajn.sost().tik > t + 25, nach[0], 15000) && await zhdi(Y, t => window.__onlajn.sost().tik > t + 25, nach[1], 15000) && !(await st(Y)).menu, nach);
  }
  await A.tap('#pz'); await A.tap('[data-m="mn_pole"]'); await B.tap('[data-m="mn_net"]'); ok('друг отказал: просьба снята, бой прежний', await zhdi(A, () => document.querySelector('[data-m="mn_pole"]') && /доиграем/i.test(document.querySelector('#menu').textContent), null, 5000) && (await st(A)).igra); await A.tap('[data-m="d_dalshe"]'); await zhdi(B, () => !window.__onlajn.sost().stoit, null, 8000);
  await B.tap('#pz'); await B.tap('[data-m="mn_pole"]'); const s0 = (await st(A)).schet.join(); await A.tap('[data-m="mn_da"]'); ok('согласие: оба на мосту', await zhdi(A, naMostu, null, 10000) && await zhdi(B, naMostu, null, 10000)); const m = [await st(A), await st(B)]; ok('бой не в счёт, меню закрыто', m.every(q => !q.menu) && m[0].schet.join() === s0, m);
  await ruka([A, B], 1); ok('следующий бой начался', await zhdi(A, vBoyu, null, 30000) && await zhdi(B, vBoyu, null, 30000)); await ruka([A, B], 0);
  await A.tap('#pz'); await B.tap('[data-m="mn_sdayus"]'); await B.waitForTimeout(900); ok('первое касание «Сдаться» только спрашивает', (await st(B)).igra && (await st(B)).stoit); await B.tap('[data-m="mn_sdayus"]');
  ok('сдача под открытым меню друга: бой кончился, оба на мосту', await zhdi(A, naMostu, null, 60000) && await zhdi(B, naMostu, null, 60000)); await A.waitForTimeout(800); const k = [await st(A), await st(B)]; ok('победа записана верно у обоих', k[0].schet.join() === '1,0' && k[1].schet.join() === '0,1', k); ok('следующее поле выбирает сдавшийся', k[0].vybor === 2 && k[1].vybor === 2, k);
  ok('ошибок страницы нет', !osh.length, osh); await c.close();
}
await progon(false); const plokho = upalo.length; let samo = 1;
if (!process.env.BEZ_SAMO) { upalo = []; tiho = true; await progon(true).catch(e => upalo.push('упал: ' + e.message)); tiho = false; samo = upalo.some(t => /бой стоит у обоих/.test(t)); vsego++; console.log(`  ${samo ? 'ок ' : 'ПЛОХО'} самопроверка: слом пойман`); }
const vse = plokho + (samo ? 0 : 1); await b.close(); console.log(`ПАСПОРТ: 2 партии вдвоём, проверок ${vsego}, провалов ${vse}`); console.log(vse ? 'ПРОВАЛ test_svob_menu_boj' : 'ок test_svob_menu_boj'); process.exit(vse ? 1 : 0);
