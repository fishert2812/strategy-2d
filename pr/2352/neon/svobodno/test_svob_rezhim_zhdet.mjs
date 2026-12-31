// Начатый бой режима ждёт (rezhimy/zhdet.js; АРИЗ design/neon_dom/ariz_rezhim_zhdet_2312.md).
// 1. Запись и чтение не меняют боя: после них тот же случай даёт те же шаги, что и без них. 2. Пальцем: ушёл домой или закрыл страницу, вернулся — поле то же, время ждёт руку, поражения нет.
// Самопроверка: запись без искр и «Домой», который бой не пишет, — обязано дать красное.
// Запуск: PW=…/playwright/index.mjs node test_svob_rezhim_zhdet.mjs <адрес игры>
import { vkl as vklGalka } from './test_pom_galki.mjs';
const PZ2 = vklGalka('sv_pauza2'); // пауза слоем над полем: разметка .pzy, слов на кнопках нет
import { readFileSync } from 'node:fs';
import * as B from './rezhimy/boj.js'; import * as G from './rezhimy/zagovor.js'; import * as GR from './rezhimy/loza.js'; import { upakovat, raspakovat } from './rezhimy/zhdet.js';
const K = JSON.parse(readFileSync(new URL('rezhimy/rezhimy.json', import.meta.url))), U = process.argv[2], IGRY = ['brosok', 'sverhnovaya', 'roj', 'grozd', 'zagovor']; let plokho = 0, vsego = 0;
const ok = (t, v, q = '') => { vsego++; if (!v) plokho++; console.log(`  ${v ? 'ок ' : 'ПЛОХО'} ${t}${v || q === '' ? '' : ' — ' + JSON.stringify(q)}`); return v; };

const novyj = (k, z) => k === 'zagovor' ? G.novyj(K, z, 0.5) : k === 'grozd' ? GR.novyj(K, z, 0.5) : B.novyj(K, k, z, 0.5);
const shag = (k, S) => { if (S.itog) return; if (k === 'zagovor') { G.hoditi(S, G.um(S)); return; } const M = k === 'grozd' ? GR : B; if (k !== 'roj' && M.bot) M.bot(S, 1, k === 'grozd' ? undefined : 1 / 60); M.shag(S, 1 / 60); S.sob.length = 0; };
const vid = S => upakovat(S);
function ceplo(k, upak = upakovat) { let sverok = 0, iskr = 0; for (let z = 1; z <= 6; z++) for (const n of k === 'zagovor' ? [3, 8] : [400, 1100]) {
  const S = novyj(k, z * 31); if (!S.zamahi && k !== 'zagovor' && k !== 'grozd') return { sverok: 0 }; for (let i = 0; i < n && !S.itog; i++) shag(k, S); if (S.itog) continue; iskr += (S.iskry || []).length;
  const T = raspakovat(novyj(k, z * 31), upak(S)); S.r = B.rng(z); T.r = B.rng(z); for (let i = 0; i < (k === 'zagovor' ? 6 : 500); i++) { shag(k, S); shag(k, T); } if (vid(S) !== vid(T)) return { sverok, iskr, raznica: [z, n] }; sverok++; } return { sverok, iskr }; }
for (const k of IGRY) { const r = ceplo(k); ok(`${k}: после записи и чтения бой идёт так же, сверено ${r.sverok}, искр в полёте ${r.iskr}`, r.sverok >= 3 && !r.raznica && (k === 'zagovor' || r.iskr > 0), r); }
ok('самопроверка: запись без искр поймана', !!ceplo('brosok', S => upakovat({ ...S, iskry: [] })).raznica);

if (U) { const pw = await import(process.env.PW), b = await (pw.chromium || pw.default.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
  const pole = p => p.evaluate(() => JSON.stringify([rz.S.t ?? 0, rz.S.hod ?? 0, rz.S.pl.map(d => [d.id, d.vlad, d.n, d.x, d.y, d.a]), (rz.S.iskry || []).map(w => [w.x, w.y, w.vlad])]));
  const zap = (p, k) => p.evaluate(k => ((JSON.parse(localStorage.getItem('neon_rezhimy')) || {})[k] || {}).partij || 0, k);
  async function rukoj(k, slom, tiho) { const est = [], pr = (t, v, q) => { est.push(v); if (!tiho) ok(k + ': ' + t, v, q); }, c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }); let p; const osh = [];
    if (slom) await c.route(q => q.pathname.endsWith('/rezhim.js'), async r => { const o = await r.fetch(), t = await o.text(), a = 'ZHDET.zapisat(k, seed,'; if (!t.includes(a)) throw Error('слом: нет строки'); await r.fulfill({ response: o, body: t.replace(a, '((...x) => true)(') }); });
    const zhd = f => p.waitForFunction(f, null, { timeout: 40000 }).then(() => true, () => false), otkryt = async () => { p = await c.newPage(); p.on('pageerror', e => osh.push(e.message)); await p.goto(new URL('rezhimy/?r=' + k, U).href); await zhd(() => window.rz && window.rz.S); };
    await c.addInitScript(k => { if (!localStorage.getItem('neon_rezhimy')) localStorage.setItem('neon_rezhimy', JSON.stringify({ [k]: { sila: 0.4, partij: 5, luchshee: 99, uroki: 99 } })); }, k); await otkryt();
    if (k === 'zagovor') { await p.waitForTimeout(1200); await p.evaluate(() => rz.sdelat(rz.G.um(rz.S, 1))); await zhd(() => rz.S.hod >= 3 && rz.rezh === 'igrok'); } else await zhd(() => rz.S.t > 6);
    const n0 = await zap(p, k); await p.locator('.rz-pz').tap(); await p.waitForTimeout(350); const a = await pole(p), kn = await p.evaluate(() => { const q = document.querySelector(':is(.pzs, .pzy) [data-m="dom"]'); return [q.textContent, 'derzhi' in q.dataset]; }); if (PZ2) pr('«Домой» — дом без удержания: бой подождёт', !kn[0].trim() && !kn[1], kn); else pr('на «Домой» написано, что бой подождёт, держать не надо', /подождёт/.test(kn[0]) && !kn[1], kn);
    await p.locator(':is(.pzs, .pzy) [data-m="dom"]').tap(); pr('«Домой» закрыл режим, поражения нет', await zhd(() => !window.rz) && await zap(p, k) === n0); await p.close();
    await otkryt(); const b1 = await pole(p), kolco = await p.locator('.pzk').count(); pr('страницу закрыли, вернулся — поле то же и ждёт руку', b1 === a && kolco === 1, [kolco, a.slice(0, 90), b1.slice(0, 90)]); if (slom) { await c.close(); return est; }
    pr('бой пошёл дальше с того же места', k === 'zagovor' ? await zhd(() => !document.querySelector('.pzk') && rz.rezh === 'igrok') : await zhd(() => !document.querySelector('.pzk')) && await p.waitForFunction(t => rz.S.t > t, JSON.parse(a)[0], { timeout: 20000 }).then(() => true, () => false));
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); }); const d = await pole(p); await p.close(); await otkryt(); pr('свернул, и телефон закрыл игру, — бой на месте', await pole(p) === d);
    await p.locator('.rz-pz').tap(); await p.waitForTimeout(350); const r = await p.locator(':is(.pzs, .pzy) [data-m="novaya"]').boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(800); await p.mouse.up(); await zhd(() => !document.querySelector('.pzs, .pzy')); pr('«Заново» старый бой стирает', await p.evaluate(() => !Object.keys(JSON.parse(localStorage.getItem('neon_rezhimy_boj') || '{}')).length)); pr('ошибок нет', !osh.length, osh); await c.close(); return est; }
  for (const k of ['brosok', 'sverhnovaya', 'grozd', 'zagovor']) await rukoj(k);
  ok('самопроверка: пауза, которая бой не пишет, поймана', (await rukoj('brosok', true, true)).includes(false)); await b.close(); }
console.log(`rezhim_zhdet: ${vsego - plokho} из ${vsego}`); process.exit(plokho ? 1 : 0);
