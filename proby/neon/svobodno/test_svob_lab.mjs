// test_svob_lab: лаборатория только тому, кто её включил (lab.js, доска строка 14). Настоящий браузер, 390×844.
// Новый телефон: на доме нет переключателя режима, долгое нажатие на номер версии ничего не открывает, игра — «Свободный выстрел».
// Адрес ?lab=1: переключатель и окно галочек есть и остаются после перезагрузки без адреса. Телефон с ручными галочками (Роман, Давид): всё на месте без адреса.
// Галочка из настроек игрока («Без слов») лабораторию не включает. ?lab=0 выключает.
// Самопроверка: lab.js, который всегда отвечает «да», — проверка «у нового телефона переключателя нет» обязана дать красное.
// Запуск: node proby/neon/svobodno/test_svob_lab.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — браузер.
import { propustit } from './test_pom_galki.mjs';
propustit('лаборатория на прежнем доме (переключатель режима, долгое нажатие на номер версии)', { zamena: ['sv_glavnyj'] });
import path from 'node:path'; import { execSync } from 'node:child_process';
const pw = await import(process.env.PW || path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const URL0 = process.argv[2]; if (!URL0) { console.log('нужен адрес'); process.exit(2); }
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const LOM = "if (z === '1' || z === '0') return z === '1';"; let n = 0, plohih = 0; const ok = (u, t) => { n++; console.log((u ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!u) plohih++; };
async function tel(mem, slomat) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', ...(slomat ? { serviceWorkers: 'block' } : {}) }), osh = []; let podmen = 0;
  if (mem) await ctx.addInitScript(o => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in o) localStorage.setItem(k, JSON.stringify(o[k])); }, mem);
  if (slomat) await ctx.route('**/lab.js*', async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(LOM)) throw new Error('в lab.js нет строки ответа — самопроверку надо обновить'); podmen++; await r.fulfill({ response: o, body: t.replace(LOM, 'return true;') }); });
  const p = await ctx.newPage(); p.on('pageerror', e => osh.push(e.message));
  const idi = async q => { await p.goto(URL0 + '?nebo=0' + (q ? '&' + q : '')); await p.waitForSelector('#menu.on button[data-m="nastr"]', { timeout: 60000 }); await p.waitForTimeout(1500); }; /* переключатель ставится по таймеру дома */
  const vid = async () => { const r = { strat: await p.evaluate(() => { const e = document.getElementById('strat'); return e.classList.contains('on') && e.getBoundingClientRect().height > 0; }), svob: await p.evaluate(() => !!(window.__sv)) };
    await p.click('#menu button[data-m="nastr"]'); await p.waitForSelector('#menu .shtorka .nver', { timeout: 10000 }); await p.waitForTimeout(400); const k = await p.locator('#menu .shtorka .nver').boundingBox();
    await p.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await p.mouse.down(); await p.waitForTimeout(1100); await p.mouse.up(); await p.waitForTimeout(300);
    r.okno = await p.evaluate(() => document.getElementById('opyty').classList.contains('on')); return r; };
  return { p, ctx, osh, idi, vid, podmen: () => podmen, mem: k => p.evaluate(k => localStorage.getItem(k), k) /* память страницы уже с приставкой sv_ (proba.js) */ }; }
const vse = [];
{ const s = await tel(); vse.push(s); await s.idi(''); const v = await s.vid(); ok(!v.strat, 'новый телефон: переключателя режима на доме нет'); ok(!v.okno, 'новый телефон: долгое нажатие на номер версии окно галочек не открывает'); ok(v.svob, 'новый телефон играет в «Свободный выстрел»');
  await s.idi('lab=1'); const v1 = await s.vid(); ok(v1.strat && v1.okno, `адрес ?lab=1: переключатель (${v1.strat}) и окно галочек (${v1.okno}) есть`);
  await s.idi(''); const v2 = await s.vid(); ok(v2.strat && v2.okno, `после ?lab=1 без адреса: лаборатория запомнена (${v2.strat}, ${v2.okno})`);
  await s.idi('lab=0'); const v3 = await s.vid(); ok(!v3.strat && !v3.okno, '?lab=0 выключает лабораторию'); }
{ const s = await tel({ sv_neon_opyty: { sv_kleshchi: 'vkl', sv_koloda: 'vkl' } }); vse.push(s); await s.idi(''); const v = await s.vid(); ok(v.strat && v.okno, `телефон с ручными галочками (Роман): лаборатория на месте без адреса (${v.strat}, ${v.okno})`);
  const g = JSON.parse(await s.mem('neon_opyty') || '{}'); ok(g.sv_kleshchi === 'vkl' && g.sv_koloda === 'vkl', `его галочки не потеряны: ${JSON.stringify(g)}`); }
{ const s = await tel({ sv_neon_opyty: { sv_dom: 'vkl' } }); vse.push(s); await s.idi(''); await s.p.waitForFunction(() => window.__dom && window.__dom.da(), null, { timeout: 30000 }).catch(() => {}); const d = await s.p.evaluate(() => !!(window.__dom && window.__dom.da())), v = await s.vid(); ok(d && v.okno, `телефон с галочкой «Дом»: новый дом работает (${d}), окно галочек открывается (${v.okno})`); }
{ const s = await tel({ sv_neon_opyty: { nemoe: 'vkl' } }); vse.push(s); await s.idi(''); const v = await s.vid(); ok(!v.strat && !v.okno, 'галочка из настроек игрока («Без слов») лабораторию не включает'); }
if (!process.env.BEZ_SAMO) { const s = await tel(null, true); vse.push(s); await s.idi(''); const v = await s.vid(); ok(s.podmen() > 0 && v.strat, `самопроверка: сломанный lab.js показывает переключатель новому телефону — проверка его видит (подмен ${s.podmen()})`); }
const osh = vse.flatMap(s => s.osh); ok(!osh.length, `ошибок страницы нет${osh.length ? ': ' + osh[0] : ''}`);
console.log(plohih ? `test_svob_lab: ПРОВАЛ ${plohih} из ${n}` : `test_svob_lab: ok, проверок ${n}`); await b.close(); process.exit(plohih ? 1 : 0);
