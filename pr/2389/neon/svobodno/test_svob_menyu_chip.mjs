// test_svob_menyu_chip: iPhone забрал видеочип у меню «вся сеть» и вернул — сеть обязана нарисоваться снова, «Играть» работать (menyu/set.js).
// Самопроверка: та же мерка на сборке без возврата чипа обязана дать красное.
// АРИЗ: design/menyu_2412/ariz_menyu_vsya_set.md. Запуск: node test_svob_menyu_chip.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — браузер.
import { vkl } from './test_pom_galki.mjs';
if (!vkl('sv_menyu')) { console.log('svob_menyu_chip: ок (пропуск, галочка sv_menyu снята)'); process.exit(0); }
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), U = process.argv[2] || 'http://127.0.0.1:8765/neon/svobodno/';
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const LOMKA = ["holst.addEventListener('webglcontextrestored'", "holst.addEventListener('nikogda'"];
async function merka(slomat) {
  const c = await b.newContext({ viewport: { width: 430, height: 932 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' });
  await c.addInitScript(() => { const z = { sv__gotovo: '1', sv_neon_zahodov: 30, sv_neon_partij: 30, sv_neon_prolet: 1, sv_neon_blok: { blok: 2, uroven: 0, boss: 0 }, sv_neon_zv_urovni: { 1.1: 1, 1.2: 1, 1.3: 1, 1.4: 1, 1.5: 1 } }; for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); });
  if (slomat) await c.route(/\/menyu\/set\.js/, async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(LOMKA[0])) throw Error('строки для поломки нет в set.js'); await r.fulfill({ response: o, body: t.replace(...LOMKA) }); });
  const p = await c.newPage(); await p.goto(U + '?test=1&posylka=net');
  await p.waitForFunction(() => window.__menyu && __menyu.sost().vidno && !document.querySelector('.mn.zanyat'), null, { timeout: 40000 }); await p.waitForTimeout(1000);
  // средняя яркость сети: снимок холста в том же кадре, что рисует меню
  const svet = () => p.evaluate(() => new Promise(r => requestAnimationFrame(() => { const k = document.createElement('canvas'); k.width = k.height = 40; const x = k.getContext('2d'); x.drawImage(document.querySelector('.mn canvas.set'), 0, 0, 40, 40); r(x.getImageData(0, 0, 40, 40).data.reduce((s, v, i) => i % 4 === 3 ? s : s + v, 0) / 1600); })));
  const chip = f => p.evaluate(f => { const g = document.querySelector('.mn canvas.set').getContext('webgl2'); window.__chip = window.__chip || g.getExtension('WEBGL_lose_context'); window.__chip[f](); }, f);
  const do_ = await svet(); await chip('loseContext'); await p.waitForTimeout(800); const bez = await svet(); await chip('restoreContext').catch(() => {}); await p.waitForTimeout(1500); const posle = await svet();
  let boj = null; if (!slomat) { await p.locator('.mn .gl.igrat').tap(); boj = await p.waitForFunction(() => __neon.S && !document.querySelector('#menu.on') && __neon.S.t > 0.3, null, { timeout: 15000 }).then(() => true, () => false); }
  await c.close(); return { do_, bez, posle, boj, da: do_ > 10 && bez < 1 && posle > do_ * 0.6 };
}
const A = await merka(false), B = await merka(true), f = q => `яркость сети до ${q.do_.toFixed(0)}, без чипа ${q.bez.toFixed(0)}, после возврата ${q.posle.toFixed(0)}`;
await b.close(); console.log(`ПАСПОРТ: ${f(A)}, «Играть» после возврата ${A.boj ? 'начинает бой' : 'МОЛЧИТ'}; самопроверка без возврата: ${f(B)}`);
const da = A.da && A.boj && B.do_ > 10 && !B.da; console.log(da ? 'svob_menyu_chip: ок' : 'ПРОВАЛ svob_menyu_chip'); process.exit(da ? 0 : 1);
