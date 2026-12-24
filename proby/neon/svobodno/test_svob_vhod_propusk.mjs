// test_svob_vhod_propusk: показ запуска в меню «вся сеть» не держит игрока. Касание в любой миг показа отдаёт свободное меню не позже чем через 0,3 с
// игрового времени (menyu.json → vzryv.korotko.propusk_s), и «Играть» после этого открывает бой. Вход повторён несколько раз: застрявшего запертым меню нет.
// Самопроверка: касание в первые доли секунды снова теряется (строка из menyu/menyu.js убрана) — обязано быть красное.
// Запуск: node test_svob_vhod_propusk.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — браузер; BEZ_SAMO=1 — без самопроверки.
import { vkl } from './test_pom_galki.mjs'; import { readFileSync } from 'node:fs';
if (!vkl('sv_menyu')) { console.log('svob_vhod_propusk: ок (галочка sv_menyu снята, меню «вся сеть» нет)'); process.exit(0); }
const t00 = Date.now(), U = process.argv[2], pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const PR = JSON.parse(readFileSync(new URL('menyu/menyu.json', import.meta.url), 'utf8')).vzryv.korotko.propusk_s, BL = 5, UR = 3;
const LOM = ['else rod.pr = true;', ''], MIGI = [0.03, 0.15, 0.4, 0.9, 1.6]; // когда после начала показа приходит касание, с
async function vhod(mig, slom) {
  const c = await b.newContext({ viewport: { width: 430, height: 932 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' });
  if (slom) await c.route(q => q.pathname.endsWith('/menyu/menyu.js'), async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(LOM[0])) throw Error(`в menyu.js нет строки «${LOM[0]}» — самопроверку надо обновить`); await r.fulfill({ response: o, body: t.replace(LOM[0], LOM[1]) }); });
  await c.addInitScript(([bl, ur]) => { if (localStorage.getItem('uzhe')) return; const zv = {}; for (let i = 1; i <= bl; i++) for (let j = 1; j <= (i < bl ? 5 : ur); j++) zv[i + '.' + j] = 2; const z = { uzhe: 1, sv__gotovo: '1', sv_neon_zahodov: 30, sv_neon_partij: 30, sv_neon_prolet: 1, sv_neon_blok: { blok: bl, uroven: ur, boss: 0 }, sv_neon_zv_urovni: zv }; for (const k in z) localStorage.setItem(k, typeof z[k] === 'string' ? z[k] : JSON.stringify(z[k])); }, [BL, UR]);
  // часы страницы: когда показ начался, когда пришло касание, когда меню отперто и сколько кадров прошло между касанием и этим
  await c.addInitScript(() => { const Z = window.__zam = { pokaz: 0, kas: 0, svob: 0, kadrov: 0 }; const f = () => { const m = document.querySelector('.mn'); if (m && !Z.pokaz && m.classList.contains('tmaK') && getComputedStyle(m).display !== 'none') Z.pokaz = performance.now(); if (Z.kas && !Z.svob) { Z.kadrov++; if (m && !m.classList.contains('zanyat')) Z.svob = performance.now(); } requestAnimationFrame(f); }; requestAnimationFrame(f); addEventListener('pointerdown', () => { if (!Z.kas) Z.kas = performance.now(); }, true); });
  const p = await c.newPage(), osh = []; p.on('pageerror', e => osh.push(String(e).slice(0, 160))); await p.goto(U + '?test=1&posylka=net'); const r = { mig };
  r.pokaz = await p.waitForFunction(() => window.__zam.pokaz > 0 && !document.querySelector('#zagruzka'), null, { timeout: 60000, polling: 30 }).then(() => true, () => false);
  if (r.pokaz) { await p.waitForFunction(m => performance.now() - window.__zam.pokaz >= m * 1000, mig, { polling: 20 }); await p.touchscreen.tap(215, 300);
    r.svob = await p.waitForFunction(() => window.__zam.svob > 0, null, { timeout: 30000, polling: 30 }).then(() => true, () => false); const z = await p.evaluate(() => window.__zam); r.zhdal = +((z.svob - z.kas) / 1000).toFixed(2); r.kadrov = z.kadrov; r.kasNa = +((z.kas - z.pokaz) / 1000).toFixed(2);
    r.bystro = r.svob && (r.zhdal <= PR + 0.25 || r.kadrov <= 3); /* 0,3 с игрового времени плюс кадр-другой занятой машины */ }
  if (r.bystro && !slom) { await p.waitForTimeout(600); const k = await p.evaluate(() => { const e = document.querySelector('.mn .igrat'), g = e.getBoundingClientRect(), x = g.x + g.width / 2, y = g.y + g.height / 2, t = document.elementFromPoint(x, y); return g.height > 0 && t && (t === e || e.contains(t)) ? [x, y, !!document.querySelector('.mn .taby [data-t="vdvoem"]')] : null; }); r.knopka = !!k; r.vdvoem = !!(k && k[2]);
    if (k) { await p.touchscreen.tap(k[0], k[1]); r.boj = await p.waitForFunction(() => { const S = window.__neon && window.__neon.S; return !!S && !S.itog && S.t > 0.3 && getComputedStyle(document.querySelector('.mn')).display === 'none'; }, null, { timeout: 30000 }).then(() => true, () => false); } }
  r.osh = osh.join(' | '); await c.close(); return r;
}
let proverok = 0, provalov = 0; const nado = (da, t) => { proverok++; if (!da) provalov++; console.log((da ? '  ok  ' : '  ПРОВАЛ  ') + t); }, upal = e => ({ upal: String(e.message || e).slice(0, 200) });
for (const mig of MIGI) { const r = await vhod(mig).catch(upal); nado(r.pokaz && r.bystro && r.knopka && r.vdvoem && r.boj && !r.osh, `касание на ${r.kasNa} с показа запуска: меню свободно через ${r.zhdal} с (${r.kadrov} кадр.), «Играть» и «Вдвоём» на месте, «Играть» открыла бой: ${r.boj} ${r.osh || r.upal || ''}`); }
if (!process.env.BEZ_SAMO) { const r = await vhod(0.03, true).catch(upal); nado(r.pokaz && r.svob && !r.bystro, `самопроверка: раннее касание теряется — меню свободно только через ${r.zhdal} с (${r.kadrov} кадр.), красное ${r.upal || ''}`); }
const zhdali = MIGI.length + (process.env.BEZ_SAMO ? 0 : 1); if (proverok !== zhdali) provalov++;
console.log(`ПАСПОРТ: заказано ${MIGI.length} входов с касанием и 1 поломка, экран 430×932, игрок с 23 взятыми боями, срок ${PR} с; проверок ${zhdali}, вышло ${proverok}; ${Math.round((Date.now() - t00) / 1000)} с`); console.log(provalov ? `svob_vhod_propusk: ПРОВАЛОВ ${provalov}` : 'svob_vhod_propusk: ок');
await b.close(); process.exit(provalov ? 1 : 0);
