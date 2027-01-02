// test_svob_pachka: журналы партий уходят пачкой, а не после каждой партии (Роман 21.12: «Почему так грееется ?»;
// design/neon_nagrev/ariz_nagrev_2112.md, «Мелочи»: 31 партия — 31 включение радио на 8 с).
// Нормы: 1) робот играет PARTIJ партий — связь (WebSocket) открыта не больше ceil(PARTIJ / pachka) + 1 раз (одна — письмо «запуск»);
// 2) пока пачка не набрана, письма лежат в запасе телефона (neon_logi); 3) игру свернули — ушли все письма, каждое один раз;
// 4) сети нет и игру закрыли — письма остались в запасе и ушли при следующем запуске. Ящик подставной: в сеть тест не ходит.
// Самопроверка: pachka 1 (как было) обязана дать красное по норме 1.
// Запуск: node proby/neon/svobodno/test_svob_pachka.mjs <адрес /neon/svobodno/>; PW — путь к playwright.
import { readFileSync } from 'node:fs';
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/svobodno/', PARTIJ = 6, K = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))).posylka, NORMA = Math.ceil(PARTIJ / K.pachka) + 1;
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); }, samo = (krasno, t) => { console.log((krasno ? '  ok  ' : '  ПРОВАЛ  ') + 'самопроверка: ' + t); if (!krasno) plokho.push('самопроверка: ' + t); };
// Подставной ящик MQTT: отвечает «связь есть» и «подписан», письма складывает в localStorage test_pisma (переживает перезагрузку страницы).
// localStorage test_net — «сети нет»: связь не открывается.
const yashchik = () => { try { if (!localStorage.getItem('neon_hod1')) localStorage.setItem('neon_hod1', '1'); if (!localStorage.getItem('neon_doigral')) localStorage.setItem('neon_doigral', '9'); /* письма «сыграл 1, 2, 5 боёв» — тоже один раз на телефон */ } catch (_) {} /* письмо «первый ход» — не про пачку */
  const zap = (k, f) => { const a = JSON.parse(localStorage.getItem(k) || '[]'); f(a); localStorage.setItem(k, JSON.stringify(a)); };
  window.WebSocket = class { constructor() { this.readyState = 0; zap('test_svyazej', a => a.push(Date.now())); const net = !!localStorage.getItem('test_net'); setTimeout(() => { if (net) { this.readyState = 3; this.onclose && this.onclose({}); } else if (this.readyState === 0) { this.readyState = 1; this.onopen && this.onopen({}); } }, 30); }
    otvet(...bajty) { setTimeout(() => this.readyState === 1 && this.onmessage && this.onmessage({ data: new Uint8Array(bajty).buffer }), 10); }
    send(d) { const u = new Uint8Array(d), tip = u[0] >> 4; if (tip === 1) this.otvet(0x20, 2, 0, 0); else if (tip === 8) this.otvet(0x90, 3, 0, 1, 0);
      else if (tip === 3) { let i = 1; while (u[i] & 128) i++; i++; const L = (u[i] << 8) | u[i + 1]; zap('test_pisma', a => a.push(new TextDecoder().decode(u.subarray(i + 2, i + 2 + L)))); } }
    close() { this.readyState = 3; setTimeout(() => this.onclose && this.onclose({}), 0); } }; };
const sost = p => p.evaluate(() => { const pisma = JSON.parse(localStorage.getItem('test_pisma') || '[]'), z = window.__posylka.zapas(); return { svyazej: JSON.parse(localStorage.getItem('test_svyazej') || '[]').length, partij: pisma.filter(t => /^s2d-neon\/zh_test\/[^/]+\/\d+$/.test(t)), zapas: z.length, zhdut: z.filter(x => !x[2]).length, mozhno: window.__posylka.mozhno }; });
const svernut = p => p.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
async function okno(pachka) { // zhdat_s 1: связь закрывается через секунду, иначе партии робота (3 с) делят одну связь и счёт открытий ничего не говорит
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), p = await ctx.newPage(); p.osh = []; p.on('pageerror', e => p.osh.push(String(e))); await ctx.addInitScript(yashchik);
  await p.route(/svobodno\/neon\.json/, async r => { const o = await r.fetch(); let t = await o.text(); for (const [iz, na] of [['"zhdat_s":8', '"zhdat_s":1'], [`"pachka":${K.pachka},`, `"pachka":${pachka},`]]) { if (!t.includes(iz)) throw new Error('подмена не нашла: ' + iz); t = t.split(iz).join(na); } await r.fulfill({ response: o, body: t }); });
  p.start = async () => { await p.goto(URL0 + '?bot=1&seed=5&skorost=8&posylka=test'); await p.waitForFunction(() => window.__neon && window.__neon.S && window.__posylka, null, { timeout: 20000 }); };
  const KN = '#menu.on [data-m="dalshe"], #konec.on #esche'; // победа — итог на карте, поражение — экран «ещё раз»
  p.partii = async n => { for (let i = 0; i < n; i++) { await p.waitForFunction(k => window.__neon.S.itog && document.querySelector(k), KN, { timeout: 60000 }); await p.waitForTimeout(1300); if (i < n - 1) { await p.click(KN); await p.waitForFunction(() => !window.__neon.S.itog, null, { timeout: 20000 }); } } };
  await p.start(); return p;
}
{ const p = await okno(K.pachka); await p.partii(PARTIJ); const D = await sost(p);
  nado(D.mozhno && D.zapas === PARTIJ, `робот сыграл ${PARTIJ} партий — в запасе телефона ${D.zapas} писем`);
  nado(D.zhdut === PARTIJ % K.pachka && D.partij.length === PARTIJ - D.zhdut, `пачка ${K.pachka}: ушло ${D.partij.length} писем, ждут пачку ${D.zhdut}`);
  await svernut(p); await p.waitForTimeout(600); const Z = await sost(p);
  nado(Z.svyazej <= NORMA, `связь открыта ${Z.svyazej} раз на ${PARTIJ} партий и сворачивание — не больше ${NORMA} (было бы ${PARTIJ + 1})`);
  nado(new Set(Z.partij).size === PARTIJ && Z.partij.length === PARTIJ && Z.zhdut === 0, `игру свернули — ушли все ${PARTIJ} писем партий, каждое один раз (ушло ${Z.partij.length}, ждут ${Z.zhdut})`);
  nado(!p.osh.length, 'ошибок скрипта нет' + (p.osh.length ? ': ' + p.osh[0] : '')); await p.context().close(); }
{ const p = await okno(K.pachka); await p.evaluate(() => localStorage.setItem('test_net', '1')); await p.partii(2); await svernut(p); await p.waitForTimeout(600); const D = await sost(p);
  nado(D.partij.length === 0 && D.zhdut === 2, `сети нет, игру свернули: писем ушло ${D.partij.length}, в запасе ждут ${D.zhdut} — ничего не потеряно`);
  const stare = await p.evaluate(() => window.__posylka.zapas().filter(x => !x[2]).map(x => x[0])); /* письма двух партий без сети; после запуска робот может доиграть новую партию — её письмо ждёт свою пачку и в счёт не идёт (CI 22.12: «ушло 2, ждут 1») */
  await p.evaluate(() => localStorage.removeItem('test_net')); await p.start(); await p.waitForFunction(() => JSON.parse(localStorage.getItem('test_pisma') || '[]').length >= 2, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300); const Z = await sost(p);
  const zhdutStare = await p.evaluate(st => window.__posylka.zapas().filter(x => !x[2] && st.includes(x[0])).length, stare), ushli = stare.filter(t => Z.partij.includes(t)).length;
  nado(stare.length === 2 && ushli === 2 && zhdutStare === 0 && new Set(Z.partij).size === Z.partij.length, `следующий запуск игры: оба письма ушли сами, каждое один раз (из ${stare.length} старых ушло ${ushli}, ждут ${zhdutStare}; всего ушло ${Z.partij.length}, новых ждут ${Z.zhdut})`); await p.context().close(); }
{ const p = await okno(1), n = 3, norma = Math.ceil(n / K.pachka) + 1; await p.partii(n); await svernut(p); await p.waitForTimeout(600); const Z = await sost(p);
  samo(Z.svyazej > norma && Z.partij.length === n, `pachka 1 (как было) — связь открыта ${Z.svyazej} раз на ${n} партии при норме ${norma}, мерка краснеет`); await p.context().close(); }
await b.close();
console.log(plokho.length ? `ИТОГ: ПРОВАЛ (${plokho.length})` : 'ИТОГ: зелёное'); process.exit(plokho.length ? 1 : 0);
