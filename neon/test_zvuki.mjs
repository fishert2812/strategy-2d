// test_zvuki: страница выбора звуков ушами (proby/neon/zvuki/, ночной разбор, развилка 3). На iPhone 390×844: 8 событий по 3 варианта
// и «Тишина»; каждый звук грузится и звучит (раскодирован, длина 0,1–1,6 с, не тишина); кнопки не меньше 44 точек; страница не шире
// экрана; «Скопировать выбор» включается, только когда выбрано всё, и строка называет все 8 событий; каждый файл записан
// в zvuki/LICENSES.md. Самопроверка: нарочно битый файл звука обязан дать красное.
// Запуск: node proby/neon/test_zvuki.mjs <адрес /neon/>; PW — путь к playwright.
import { readFileSync } from 'node:fs';
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = (process.argv[2] || 'http://127.0.0.1:8765/neon/') + 'zvuki/';
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
await p.goto(URL0); await p.waitForFunction(() => window.__zvuki && document.querySelectorAll('.sob').length, null, { timeout: 15000 });
const proverit = fajly => p.evaluate(async F => { const ac = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 44100, 44100), r = {};
  for (const f of F) { try { const buf = await ac.decodeAudioData(await (await fetch(f)).arrayBuffer()), d = buf.getChannelData(0); let pk = 0; for (const x of d) pk = Math.max(pk, Math.abs(x)); r[f] = { dl: buf.duration, pk }; } catch (e) { r[f] = { osh: String(e) }; } } return r; }, fajly);
const S = await p.evaluate(() => window.__zvuki.D.sobytiya), fajly = S.flatMap(s => s.varianty.map(v => v.fajl));
nado(S.length === 8 && S.every(s => s.varianty.length === 3), `событий ${S.length}, у каждого 3 варианта (${S.map(s => s.varianty.length).join(',')})`);
const R = await proverit(fajly), plohie = fajly.filter(f => !R[f] || R[f].osh || R[f].dl < 0.1 || R[f].dl > 1.6 || R[f].pk < 0.2);
nado(!plohie.length, `все ${fajly.length} звуков грузятся и звучат: длина 0,1–1,6 с, пик не ниже 0,2` + (plohie.length ? ' — плохие: ' + plohie.map(f => f + ' ' + JSON.stringify(R[f])).join('; ') : ''));
const razm = await p.evaluate(() => ({ min: Math.min(...[...document.querySelectorAll('button')].map(e => Math.min(e.getBoundingClientRect().height, e.getBoundingClientRect().width))), shir: document.documentElement.scrollWidth }));
nado(razm.min >= 44, `кнопки не меньше 44 точек (самая малая ${razm.min.toFixed(0)})`); nado(razm.shir <= 390, `страница не шире экрана (${razm.shir})`);
nado(await p.locator('#kopir').isDisabled(), '«Скопировать выбор» выключена, пока выбрано не всё');
const niz = await p.evaluate(() => { scrollTo(0, 1e6); const k = [...document.querySelectorAll('.sob button')].pop().getBoundingClientRect(), it = document.getElementById('itog').getBoundingClientRect(); return { kn: k.bottom, it: it.top }; });
nado(niz.kn <= niz.it, `в самом низу плашка «Скопировать выбор» не закрывает кнопки последнего события (кнопки до ${niz.kn.toFixed(0)}, плашка с ${niz.it.toFixed(0)})`);
for (const [i, s] of S.entries()) await p.click(`.sob[data-k="${s.k}"] button[data-n="${i % 4}"]`);
const t = await p.evaluate(() => window.__zvuki.tekst());
nado(!await p.locator('#kopir').isDisabled() && S.every(s => t.includes(s.imya.toLowerCase())) && t.includes('тишина'), `выбрано всё — кнопка включена, строка: «${t}»`);
const lic = readFileSync(new URL('./zvuki/LICENSES.md', import.meta.url), 'utf8'), bezLic = fajly.filter(f => !lic.includes('| ' + f + ' |'));
nado(!bezLic.length, 'каждый звук записан в zvuki/LICENSES.md' + (bezLic.length ? ': нет ' + bezLic.join(', ') : ''));
nado(!osh.length, 'ошибок скрипта нет ' + osh.join(' | '));
const sam = await proverit(['zvuki.json']); nado(!!sam['zvuki.json'].osh, 'самопроверка: битый файл звука даёт красное');
console.log(`паспорт: заказано 8 событий × 3 звука на iPhone 390×844; на деле событий ${S.length}, звуков ${fajly.length}, раскодировано ${fajly.length - plohie.length}, длины ${Math.min(...fajly.map(f => R[f].dl || 0)).toFixed(2)}–${Math.max(...fajly.map(f => R[f].dl || 0)).toFixed(2)} с; провалов ${plokho.length}`);
await b.close(); if (plokho.length) { console.log('ПРОВАЛ: ' + plokho.length); process.exit(1); }
