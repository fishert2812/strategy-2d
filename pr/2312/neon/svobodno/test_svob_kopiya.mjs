// Перенос прогресса берёт из копии только данные (АРИЗ design/neon_svobodno/chuzhoj_tekst_2312/ariz_chuzhoj_tekst.md).
// 1. Без браузера: целая копия возвращается как была, испорченная — текстом, негодное место в походе не берётся.
// 2. Пустой телефон открывает ссылку переноса: целая копия возвращает прогресс, испорченная ничего не запускает ни на доме, ни в окнах.
// Самопроверка: со старым возвратом копии (строка как есть) код обязан сработать, иначе тест слеп.
// Запуск: PW=…/playwright/index.mjs node test_svob_kopiya.mjs <адрес игры>
import { readFileSync } from 'fs';
let provalov = 0, vsego = 0; const ok = (t, v, q = '') => { vsego++; if (!v) provalov++; console.log(`  ${v ? 'ок ' : 'ПЛОХО'} ${t}${v ? '' : ' — ' + JSON.stringify(q)}`); };
const ZLO = '<img src=x onerror=v=1>', KOD = 'abcdefghjkmn', KL = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))).kopiya.klyuchi;
{ const KO = await import('./kopiya.js'), ls = () => { const m = new Map(); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), m }; };
  const cel = { neon_blok: '{"blok":7,"uroven":3,"proigr":2,"vBloke":4,"boss":0,"faza":0}', neon_zv_urovni: '{"1.1":3,"с2":2}', neon_seriya: '4', neon_partij: '120', neon_druzya: '[{"id":"q1","imya":"Давид","t":17}]', neon_merka: '{"th":1.25,"ist":[1,-0.5,null]}' };
  const a = ls(), n = KO.vernut(a, KL, cel); ok('целая копия легла знак в знак', n === 6 && Object.entries(cel).every(([k, v]) => a.getItem(k) === v), [...a.m]);
  for (const [t, b] of Object.entries({ 'конец похода': { blok: 16, uroven: 0, proigr: 0, vBloke: 0, boss: 0 }, 'страж, второе поле': { blok: 13, uroven: 0, proigr: 1, vBloke: 2, boss: 4, faza: 1, podryad: 5 } })) { const m = ls(); KO.vernut(m, KL, { neon_blok: JSON.stringify(b) }); ok('место берётся: ' + t, m.getItem('neon_blok') === JSON.stringify(b)); }
  const plohie = [{ blok: ZLO, uroven: 1 }, { blok: 1, uroven: ZLO }, { blok: 99, uroven: 0 }, { blok: 0, uroven: 0 }, { blok: 2, uroven: 5 }, { blok: 2 }, { blok: 2, uroven: 1, boss: ZLO }, { blok: 1.5, uroven: 0 }, [1], 'x', null];
  const vz = plohie.filter(b => { const m = ls(); KO.vernut(m, KL, { neon_blok: JSON.stringify(b) }); return m.getItem('neon_blok') != null; }); ok(`негодное место не берётся, случаев ${plohie.length}`, !vz.length, vz);
  { const m = ls(); KO.vernut(m, KL, { neon_blok: JSON.stringify({ blok: 7, uroven: 3, proigr: null, podryad: ZLO, boss: 0 }) }); const r = JSON.parse(m.getItem('neon_blok')); ok('негодный счётчик не отнимает место: он ноль или его нет', r && r.blok === 7 && r.uroven === 3 && r.proigr === 0 && r.vBloke === 0 && !('podryad' in r), r); }
  const z = ls(); KO.vernut(z, KL, { neon_zv_urovni: JSON.stringify({ [ZLO]: ZLO, '1.1': [ZLO, '" onclick="v=1'] }), neon_golosa: 'не json ' + ZLO }); ok('в значениях и в именах полей знаков разметки нет', !/[<>]|\\"/.test([...z.m.values()].join('')) && /img src=x/.test(z.getItem('neon_zv_urovni')), [...z.m]);
  const u = ls(); KO.vernut(u, KL, { neon_chuzhoe: '1' }); ok('лишний ключ не берётся', !u.m.size); }

const pw = await import(process.env.PW), PL = pw.chromium || pw.default.chromium, U = process.argv[2];
const b = await PL.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
async function telefon(kopiya, slom) { const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await c.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  if (slom) await p.route(q => q.pathname.endsWith('/svobodno/kopiya.js'), async r => { const o = await r.fetch(), t = await o.text(), a = 'const v = godno(k, o[k]);'; if (!t.includes(a)) throw Error('слом: нет строки'); await r.fulfill({ response: o, body: t.replace(a, 'const v = o[k];') }); });
  const d = Object.fromEntries(Object.entries({ neon_lestnica: { stupen: 6, podryad: 0, shchit: 0, rekord: 6 }, ...kopiya }).map(([k, v]) => [k, JSON.stringify(v).replace(/</g, '\\u003c').replace(/>/g, '\\u003e')])); // разметка спрятана от чистки письма: внутри строки в строке
  await p.addInitScript(({ d, KOD }) => { if (sessionStorage.getItem('r')) return; sessionStorage.setItem('r', 1); const k = new BroadcastChannel('s2d-neon'); let n = 0; const t = setInterval(() => { k.postMessage({ t: 's2d-neon/k/' + KOD, m: { t: 1, v: 1, d } }); if (++n > 60) clearInterval(t); }, 150); }, { d, KOD });
  await p.goto(U + '?test=1&svyaz=vkladki&kopiya=' + KOD); const legla = await p.waitForFunction(k => localStorage.getItem('sv_neon_kopiya') === k || localStorage.getItem('neon_kopiya') === k, KOD, { timeout: 30000 }).then(() => true, () => false);
  await p.waitForLoadState('load'); await p.waitForFunction(() => document.querySelector('button[data-m]'), null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(2500);
  for (const q of ['nastr', 'drug']) if (await p.evaluate(q => { const e = document.querySelector(`[data-m="${q}"]`); if (e) e.click(); return !!e; }, q)) await p.waitForTimeout(400);
  const r = await p.evaluate(() => ({ v: window.v || 0, img: document.querySelectorAll('img[src=x]').length, blok: localStorage.getItem('neon_blok') })); await c.close(); return { legla, osh, ...r }; }
const mesto = { blok: 2, uroven: 1, proigr: 0, vBloke: 0, boss: 0, faza: 0 }, cel = await telefon({ neon_blok: mesto }); ok('целая копия вернула место в походе', cel.legla && /"blok":2/.test(cel.blok || '') && !cel.osh.length, cel);
for (const [t, k] of Object.entries({ blok: { ...mesto, blok: ZLO }, uroven: { ...mesto, uroven: ZLO } })) { const r = await telefon({ neon_blok: k, neon_zv_urovni: { '1.1': ZLO }, neon_rekordy: { podryad: ZLO } }); ok(`испорчено ${t}: копия легла, код молчит, ошибок нет`, r.legla && !r.v && !r.img && !r.osh.length, r); }
{ const r = await telefon({ neon_blok: { ...mesto, blok: ZLO } }, true); ok('самопроверка: без чистки копии код срабатывает', r.v === 1 || r.img > 0, r); }
await b.close(); console.log(`ПАСПОРТ: перенос прогресса, телефонов 4, ключей ${KL.length}; проверок ${vsego}, провалов ${provalov}`); console.log(provalov ? 'ПРОВАЛ test_svob_kopiya' : 'ок test_svob_kopiya'); process.exit(provalov ? 1 : 0);
