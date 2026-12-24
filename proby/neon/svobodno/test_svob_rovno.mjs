// test_svob_rovno: на замедленном телефоне бой идёт ровным шагом (АРИЗ design/neon_nagrev/ariz_rovno_2412.md).
// Замер 24.12 (процессор ×4, шаг 33 мс): бой дёргался сверх 30 кадров — подписи каждый кадр писались в страницу без перемен, размер читался сразу после записи
// (4 раскладки страницы на кадр), карта цвета сети считалась заново каждый кадр.
// Нормы: (1) в бою запись в подписи без перемены значения — реже 0,25 на кадр, вынужденных чтений раскладки меньше 0,5 на кадр;
// (2) карта цвета (rezhimy/karta_seti.js) совпадает с прежним расчётом, допуск 1 из 255; (3) режим «телефон замедлен» (medlenno.js) включается
// и выключается по порогам neon.json → risovanie.medlenno и только в начале боя; робот проверки без ?medlenno=1 его не включает.
// Самопроверки: прежняя запись без памяти, испорченная карта, счёт без зазора между порогами и решение посреди боя обязаны быть красными.
// Запуск: PW=<playwright> node proby/neon/svobodno/test_svob_rovno.mjs <адрес /neon/svobodno/>
import fs from 'node:fs';
import { sozdatKartu } from './rezhimy/karta_seti.js';
import { sozdatMedlenno } from './medlenno.js';
const U = process.argv[2], tut = new URL('.', import.meta.url), t0 = Date.now(), plokho = []; let proverok = 0;
const nado = (ok, t) => { proverok++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };

// (2) Карта цвета: прежний расчёт слово в слово (vid.js до 24.12) против нового, несколько кадров волны цвета подряд
const staraya = (tw, th, W, H, G) => { const m = new Uint8Array(tw * th * 4); for (let j = 0, n = 0; j < th; j++) for (let i = 0; i < tw; i++, n += 4) { const x = (i + 0.5) / tw * W, y = (1 - (j + 0.5) / th) * H; let r = 0, g = 0, b = 0, a = 0; for (const p of G) { const w = 1 - Math.hypot(x - p[0], y - p[1]) / p[2]; if (w > 0) { const f = w * w * p[4]; r += p[3][0] * f; g += p[3][1] * f; b += p[3][2] * f; a += f; } } const k = a > 0 ? 255 / a : 0; m[n] = r * k; m[n + 1] = g * k; m[n + 2] = b * k; m[n + 3] = Math.min(1, a) * 255; } return m; };
const CVET = [[0.56, 0.54, 0.74], [0.1, 0.89, 1.0], [1.0, 0.24, 0.5]]; let zerno = 7; const sl = () => (zerno = (zerno * 16807) % 2147483647) / 2147483647;
function kartaRaznica(portit) { const K = sozdatKartu(); let hudshee = 0, kadrov = 0, nepustyh = 0;
  for (const [W, H] of [[440, 894], [393, 852], [894, 440]]) { const tw = 44, th = Math.max(2, Math.round(tw * H / W)), pl = Array.from({ length: 7 }, () => ({ x: sl() * W, y: sl() * H, R: 40 + sl() * 160, v: 1 + (sl() * 2 | 0), s: sl() * 3 | 0 })), m = new Uint8Array(tw * th * 4);
    for (let kadr = 0; kadr < 14; kadr++) { if (kadr === 9) { pl[2].x += 13.5; pl[2].R *= 1.1; } /* планета сдвинулась: веса обязаны пересчитаться */ const z = kadr / 13, G = pl.flatMap((d, i) => [z > 0.01 ? [d.x, d.y, d.R, CVET[d.v], z, i] : null, d.s && z < 0.99 ? [d.x, d.y, d.R, CVET[d.s], 1 - z, i] : null]).filter(Boolean);
      K.schitat(m, tw, th, W, H, portit ? portit(G, kadr) : G); const e = staraya(tw, th, W, H, G); for (let n = 0; n < e.length; n++) { hudshee = Math.max(hudshee, Math.abs(e[n] - m[n])); if (e[n]) nepustyh++; } kadrov++; } }
  return { hudshee, kadrov, nepustyh }; }
{ const r = kartaRaznica(); nado(r.hudshee <= 1 && r.nepustyh > 10000, `карта цвета сети совпадает с прежним расчётом: худшая разница ${r.hudshee} из 255 (норма ≤ 1), кадров ${r.kadrov}, непустых байтов ${r.nepustyh}`);
  const s = kartaRaznica((G, k) => k === 9 ? G.map(p => p[5] === 2 ? [p[0] - 13.5, p[1], p[2] / 1.1, p[3], p[4], 2] : p) : G); nado(s.hudshee > 1, `самопроверка: карта по старым весам сдвинутой планеты — ${s.hudshee > 1 ? 'красное' : 'НЕ покраснело'} (разница ${s.hudshee})`);
  const vid = fs.readFileSync(new URL('rezhimy/vid.js', tut), 'utf8'); nado(/setV\.schitat\(/.test(vid) && !/Math\.hypot\(x - p\[0\]/.test(vid), 'vid.js считает карту через karta_seti.js, прежнего корня на каждую точку в кадре нет'); }

// (3) Пороги режима: счёт без страницы. kadry(мс, наш код, сколько) кладёт кадры; reshit — начало боя
const KM = JSON.parse(fs.readFileSync(new URL('neon.json', tut), 'utf8')).risovanie.medlenno;
function porogi(sozdat, K) { const net = [], M = sozdat(K, true), kadry = (d, n, skolko) => { for (let i = 0; i < skolko; i++) M.kadr((kadry.t += d), d, n); }, zhdu = (v, t) => { if (M.reshit() !== v) net.push(t); }; kadry.t = 0;
  kadry(33.3, 5, K.zagruzka_s * 1000 / 33.3 + 2); zhdu(false, 'загрузка (первые zagruzka_s секунд) не считается'); kadry(33.3, 5, K.okno - 5); zhdu(false, 'окно неполное — решения нет'); kadry(33.3, 5, 10); if (M.vkl()) net.push('без reshit режим не включается'); zhdu(true, `середина 33 мс ≥ ${K.vkl_ms} — включён`);
  kadry((K.vkl_ms + K.vykl_ms) / 2, 5, K.okno); zhdu(true, 'между порогами включённый остаётся включённым'); kadry(16.7, 3, K.okno); if (!M.vkl()) net.push('посреди боя (без reshit) режим не выключается'); zhdu(false, `середина 17 мс ≤ ${K.vykl_ms} — выключен`);
  kadry((K.vkl_ms + K.vykl_ms) / 2, 5, K.okno); zhdu(false, 'между порогами выключенный остаётся выключенным'); kadry(33.3, K.nash_ms + 4, K.okno); zhdu(false, 'долгий кадр из-за нашего кода — не замедленный телефон');
  kadry(33.3, 5, K.okno); zhdu(true, 'снова включён'); if (M.chetkost() !== K.chetkost) net.push('чёткость режима из чисел'); M.sbros(); kadry(16.7, 3, K.okno - 1); zhdu(true, 'после возврата на страницу окно пустое — решение прежнее');
  kadry(K.propusk_ms + 50, 3, K.okno); zhdu(true, 'кадры длиннее propusk_ms не считаются'); const R = sozdat(K, false); for (let i = 0, t = 0; i < K.okno * 3 + 200; i++) R.kadr((t += 33.3), 33.3, 5); if (R.reshit()) net.push('роботу проверки режим не включается'); return net; }
{ const n = porogi(sozdatMedlenno, KM); nado(KM && n.length === 0, `пороги режима «телефон замедлен» (${KM.vkl_ms}/${KM.vykl_ms} мс, окно ${KM.okno}): ${n.length ? 'не так — ' + n.join('; ') : '12 шагов сошлись'}`);
  const s = porogi((K, m) => sozdatMedlenno({ ...K, vykl_ms: K.vkl_ms - 0.01 }, m), KM); nado(s.length > 0, `самопроверка: счёт без зазора между порогами — ${s.length ? 'красное' : 'НЕ покраснело'}`); }

// Страница: бой с ботом. Закраска заглушена (__suh): меряем страницу и ритм, а не видеочип машины проверки
const { chromium } = await import(process.env.PW || 'playwright').then(m => m.chromium ? m : m.default), b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
async function stranica(q, slomat) { const c = await b.newContext({ viewport: { width: 440, height: 894 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }); let podmena = !slomat;
  await c.addInitScript(l => { for (const P of ['sv_', 'sv_proba3_', '']) for (const [k, v] of Object.entries(l)) localStorage.setItem(P + k, JSON.stringify(v));
    for (const G of [WebGLRenderingContext, WebGL2RenderingContext]) for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const f = G.prototype[n]; if (f) G.prototype[n] = function (...a) { if (!window.__suh) f.apply(this, a); }; }
    window.__cht = 0; let pe = null, pn = ''; const chit = (e, n) => { if (!(pe === e && pn.endsWith('Width') && n.endsWith('Height'))) window.__cht++; pe = e; pn = n; }; /* высота сразу после ширины того же узла — одна раскладка, не две */
    for (const n of ['offsetWidth', 'offsetHeight', 'clientWidth', 'clientHeight']) { const P = n[0] === 'o' ? HTMLElement.prototype : Element.prototype, D = Object.getOwnPropertyDescriptor(P, n); Object.defineProperty(P, n, { get() { chit(this, n); return D.get.call(this); }, configurable: true }); }
    const g = Element.prototype.getBoundingClientRect; Element.prototype.getBoundingClientRect = function () { chit(this, 'gBCR'); return g.call(this); };
    const r1 = requestAnimationFrame.bind(window), per = new Map(); let id = 0, zad = false, pos = 0; window.__shag = 0; window.__kadrov = 0; /* шаг кадров: __shag мс — страница получает кадры не чаще, как замедленный телефон */
    const shag = t => { if (window.__shag && t - pos < window.__shag - 9) { r1(shag); return; } zad = false; pos = t; window.__kadrov++; const a = [...per.values()]; per.clear(); for (const f of a) f(t); };
    window.requestAnimationFrame = f => { const k = ++id; per.set(k, f); if (!zad) { zad = true; r1(shag); } return k; }; window.cancelAnimationFrame = k => per.delete(k);
  }, { neon_blok: { blok: 1, uroven: 2, boss: 0 }, neon_partij: 198, neon_final_vid: 1, neon_final: '2026-12-22', neon_prolet: 1, neon_hod1: 1 });
  const p = await c.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message.slice(0, 120)));
  if (slomat) await p.route(u => u.pathname.endsWith('/' + slomat[0]), async r => { const o = await r.fetch(); let t = await o.text(); for (const [a, z] of slomat[1]) { if (t.includes(a)) podmena = true; else podmena = false; t = t.replace(a, z); } await r.fulfill({ response: o, body: t }); });
  await p.goto(U + '?bot=1&seed=5' + q); await p.waitForFunction(() => window.__neon?.S?.t > 1, null, { timeout: 60000, polling: 100 }); await p.evaluate(() => { window.__suh = true; });
  return { c, p, osh, podmena: () => podmena, zhdatKadrov: n => p.evaluate(n => new Promise(ok => { const k0 = window.__kadrov, f = () => window.__kadrov - k0 >= n ? ok() : setTimeout(f, 50); f(); }), n), holst: () => p.evaluate(() => ({ k: +(document.getElementById('pole').width / innerWidth).toFixed(3), ...window.__neon.medl() })) }; }

// (1) Подписи боя: запись без перемены и чтения раскладки на кадр
async function podpisi(slomat) { const s = await stranica('', slomat), r = await s.p.evaluate(() => new Promise(ok => { let bez = 0, zapisej = 0, n = 0, sPodp = 0; const koren = document.getElementById('metki');
  new MutationObserver(l => { const sled = new Map(); for (let i = l.length - 1; i >= 0; i--) { const m = l[i]; zapisej++; if (m.type === 'attributes') { let k = sled.get(m.target); if (!k) sled.set(m.target, k = {}); const stalo = m.attributeName in k ? k[m.attributeName] : m.target.getAttribute(m.attributeName); if (stalo === m.oldValue) bez++; k[m.attributeName] = m.oldValue; } /* что стало после записи: прежнее значение следующей записи того же свойства, у последней — то, что в узле сейчас */
    else if (m.type === 'childList') { const a = [...m.removedNodes].map(x => x.textContent).join(''), z = [...m.addedNodes].map(x => x.textContent).join(''); if (a && a === z && m.target !== koren) bez++; } } }).observe(koren, { subtree: true, childList: true, attributes: true, attributeOldValue: true });
  window.__cht = 0; const f = () => { n++; if ([...document.querySelectorAll('.kormetka')].some(e => e.style.display !== 'none')) sPodp++; if (n >= 300) return setTimeout(() => ok({ n, bez: bez / n, zapisej: zapisej / n, cht: window.__cht / n, sPodp: sPodp / n }), 0); requestAnimationFrame(f); }; requestAnimationFrame(f); }));
  const o = { ...r, osh: s.osh, podmena: s.podmena() }; await s.c.close(); return o; }
const NORMA = { bez: 0.25, cht: 0.5 }; /* без перемены: было 6 на кадр, стало 0,03 */
{ const r = await podpisi(); nado(r.sPodp > 0.5 && !r.osh.length, `бой с подписями: подпись на экране в ${(r.sPodp * 100).toFixed(0)} % кадров из ${r.n}, ошибок ${r.osh.length}${r.osh.length ? ' (' + r.osh[0] + ')' : ''}`);
  nado(r.bez < NORMA.bez, `запись в подписи без перемены значения: ${r.bez.toFixed(2)} на кадр (норма < ${NORMA.bez}; всех записей ${r.zapisej.toFixed(1)} на кадр)`); nado(r.cht < NORMA.cht, `вынужденных чтений раскладки: ${r.cht.toFixed(2)} на кадр (норма < ${NORMA.cht})`);
  const s = await podpisi(['stranica.js', [['if (p.t === t) return false;', ''], ['if (p.s[k] === v) return false;', ''], ['if (p.r && p.r[2] === pokolenie) return p.r;', '']]]); nado(s.podmena && s.bez >= NORMA.bez && s.cht >= NORMA.cht, `самопроверка: запись без памяти — ${s.podmena ? s.bez >= NORMA.bez && s.cht >= NORMA.cht ? 'красное' : 'НЕ покраснело' : 'строка не найдена'} (без перемены ${s.bez.toFixed(2)}, чтений ${s.cht.toFixed(2)} на кадр)`); }

// (3) Режим на странице: шаг кадров 33 мс → режим включается только с новым боем; шаг 17 мс → выключается только с новым боем
async function rezhim(q, slomat) { const s = await stranica(q, slomat), K = KM, vOkne = K.okno + 25, h = []; h.push(await s.holst()); await s.p.evaluate(() => { window.__shag = 33; }); await s.p.waitForTimeout(Math.max(0, K.zagruzka_s * 1000 - 1500)); await s.zhdatKadrov(vOkne); h.push(await s.holst());
  await s.p.evaluate(() => window.__neon.novaya()); await s.zhdatKadrov(3); h.push(await s.holst()); await s.p.evaluate(() => { window.__shag = 0; }); await s.zhdatKadrov(vOkne); h.push(await s.holst()); await s.p.evaluate(() => window.__neon.novaya()); await s.zhdatKadrov(3); h.push(await s.holst());
  const o = { h, osh: s.osh, podmena: s.podmena() }; await s.c.close(); return o; }
const vid = h => h.map(x => `${x.k}${x.v ? '*' : ''}`).join(' → ');
{ const r = await rezhim('&medlenno=1'), [a, b1, c, d, e] = r.h, P = 1.5, M = KM.chetkost;
  nado(a.k === P && b1.k === P && !b1.v, `шаг 33 мс посреди боя: чёткость поля не меняется (${a.k} → ${b1.k})`); nado(c.k === M && c.v === 1 && c.ch === M && c.ser >= KM.vkl_ms, `новый бой при шаге 33 мс: режим включён, чёткость ${c.k} (норма ${M}), середина интервалов ${c.ser} мс, пометка письма ${JSON.stringify({ v: c.v, ser: c.ser, ch: c.ch })}`);
  nado(d.k === M && d.v === 1, `шаг вернулся к 17 мс посреди боя: чёткость та же (${d.k})`); nado(e.k === P && e.v === 0 && e.ser <= KM.vykl_ms, `новый бой при шаге 17 мс: режим выключен, чёткость ${e.k} (норма ${P}), середина ${e.ser} мс`); nado(!r.osh.length, `ошибок страницы ${r.osh.length}${r.osh.length ? ': ' + r.osh[0] : ''}; чёткость по шагам: ${vid(r.h)}`);
  const rb = await rezhim(''); nado(rb.h.every(x => x.k === P && !x.v), `робот проверки без ?medlenno=1: режим не включается (${vid(rb.h)})`);
  const s = await rezhim('&medlenno=1', ['main.js', [['MEDL.kadr(now, d, k1 - k0);', 'MEDL.kadr(now, d, k1 - k0); if (vBoyu) chetkNachalo();']]]); nado(s.podmena && s.h[1].k !== P, `самопроверка: решение посреди боя — ${s.podmena ? s.h[1].k !== P ? 'красное' : 'НЕ покраснело' : 'строка не найдена'} (${vid(s.h)})`);
  nado(/medl: \{ \.\.\.MEDL\.pometka\(\), ch: chetk\(\) \} \}\)/.test(fs.readFileSync(new URL('main.js', tut), 'utf8')), 'письмо партии (sostTel → sost.medl) несёт пометку режима и чёткость'); }
await b.close(); console.log(`ПАСПОРТ: заказано 2 счёта без страницы, 2 боя с подписями и 3 боя с режимом, вышло проверок ${proverok}; ${Math.round((Date.now() - t0) / 1000)} с`); console.log(plokho.length ? `svob_rovno: ПРОВАЛОВ ${plokho.length}` : 'svob_rovno: ок'); process.exit(plokho.length ? 1 : 0);
