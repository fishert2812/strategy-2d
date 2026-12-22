// test_svob_pechat: «Решающая зовёт», шаг 3 — печать первого залпа (АРИЗ design/neon_svobodno/reshayushchaya_2212/ariz_reshayushchaya_2212.md).
// Две вкладки (?svyaz=vkladki). Партия 1 до итога: сет открыт. Оба открывают игру заново и кладут печать: кнопка в «Вдвоём» → поле последней партии стоит,
// ход уходит в печать, а не в бой → «Поделиться» получает «{a}:{b}. Решающая запечатана.» и ссылку. Новая встреча новым кодом: поле то же (семя партии 1),
// залпы обоих летят сами на первых тактах, руки никто не прикладывал.
// Самопроверка: onlajn.js, где друг не говорит хозяину «печать есть», обязан дать красное на шаге «залпы обоих летят».
// Запуск: node proby/neon/svobodno/test_svob_pechat.mjs [адрес /neon/svobodno/]; PW — путь к playwright, CHROME — браузер; BEZ_SAMO=1 — без самопроверки.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)), KOREN = path.resolve(DIR, '../../..'), t00 = Date.now();
const pw = await import(process.env.PW || path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
let srv = null, URL0 = process.argv[2];
if (!URL0) { const PROBY = path.join(KOREN, 'proby'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
  srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`; }
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
const LOM = "shliVezde({ t: 'pe', ot: moj });"; // друг говорит хозяину «печать есть»; в самопроверке молчит
async function para(slomat) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', ...(slomat ? { serviceWorkers: 'block' } : {}) }), osh = [], Q = []; let podmen = 0;
  const nd = (ok, t, k) => Q.push([!!ok, t, k]);
  await ctx.addInitScript(() => { navigator.share = async d => { window.__podelilsya = d; }; }); // окно «Поделиться» в роботе не открыть: ловим, что в него ушло
  if (slomat) await ctx.route('**/onlajn.js*', async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(LOM)) throw new Error('в onlajn.js нет слова друга «печать есть» — самопроверку надо обновить'); podmen++; await r.fulfill({ response: o, body: t.replace(LOM, 'void 0;') }); });
  const A = await ctx.newPage(), B = await ctx.newPage(), U = URL0 + (URL0.includes('?') ? '&' : '?') + 'svyaz=vkladki'; for (const [n, p] of [['хозяин', A], ['друг', B]]) p.on('pageerror', e => osh.push(n + ': ' + e.message));
  const zvat = async () => { await A.goto(U + '&profil=a&polya=karusel'); await A.waitForSelector('button[data-m="drug"]', { timeout: 60000 }); await A.click('button[data-m="drug"]'); await A.click('button[data-m="d_pozvat"]');
    await A.waitForFunction(() => window.__onlajn.sost().kod, null, { timeout: 15000 }); const kod = await A.evaluate(() => window.__onlajn.sost().kod); await B.goto(U + '&profil=b&drug=' + kod); return kod; };
  const idet = ms => Promise.all([A, B].map(p => p.waitForFunction(() => window.__onlajn && window.__onlajn.sost().igra && window.__onlajn.sost().tik > 8 && !document.querySelector('#konec').classList.contains('on'), null, { timeout: ms }))).then(() => true, () => false);
  const kod1 = await zvat(); nd(await idet(40000), 'встреча 1: друг вошёл по коду, партия идёт', 'vhod');
  // рука хозяина бьёт в Ядро, когда хватает сил; рука друга сливает Ядро каплями — партия кончается быстро (как test_svob_dvoe)
  await A.evaluate(() => { window.__bot = setInterval(() => { const s = window.__onlajn.sost(); if (!s.igra) return; const S = s.K, P = window.__neon.P, moi = S.doma.filter(d => d.vlad === 1 && d.n >= 4); if (!moi.length) return;
    const hq = S.doma.find(d => d.tip === 'hq' && d.vlad !== 1), sila = moi.reduce((a, d) => a + Math.floor(d.n / 2), 0), slat = (d, c) => window.__onlajn.ON.poslat(S, null, d.id, -1, false, { x: c.x, y: c.y, cel: -1 });
    if (hq && sila > (hq.n + 6) * (P.doma.hq.bronya || 1) * 1.4) { for (const d of moi) slat(d, hq); return; }
    const cel = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq').map(c => ({ c, L: Math.min(...moi.map(m => Math.hypot(m.x - c.x, m.y - c.y))) })).sort((p, q) => p.c.n + p.L * 2 - (q.c.n + q.L * 2))[0];
    if (cel) for (const d of moi.slice().sort((p, q) => Math.hypot(p.x - cel.c.x, p.y - cel.c.y) - Math.hypot(q.x - cel.c.x, q.y - cel.c.y)).slice(0, 3)) slat(d, cel.c); else if (hq) for (const d of moi) slat(d, hq); }, 300); });
  await B.evaluate(() => { window.__bot = setInterval(() => { const s = window.__onlajn.sost(); if (!s.igra) return; const S = s.V, hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); if (!hq || hq.n < 2) return;
    const c = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq').sort((p, q) => Math.hypot(p.x - hq.x, p.y - hq.y) - Math.hypot(q.x - hq.x, q.y - hq.y))[0]; if (c) window.__onlajn.ON.poslat(S, null, hq.id, -1, false, { x: c.x, y: c.y, cel: -1 }); }, 350); });
  const t0 = Date.now(); let kon = null;
  while (Date.now() - t0 < 150000) { await A.waitForTimeout(500); const r = await Promise.all([A, B].map(p => p.evaluate(() => ({ on: document.querySelector('#konec').classList.contains('on'), kl: document.querySelector('#konec').className, z: window.__onlajn.sost().z })))); if (r[0].on && r[1].on) { kon = r; break; } }
  await Promise.all([A, B].map(p => p.evaluate(() => clearInterval(window.__bot)))); const dl1 = Math.round((Date.now() - t0) / 1000);
  const hPob = kon && /pobeda/.test(kon[0].kl); nd(kon && hPob !== /pobeda/.test(kon[1].kl), kon ? `партия 1 за ${dl1} с, итог разный, семя поля ${kon[0].z}` : 'партия 1 не кончилась за 150 с', 'itog'); const z1 = kon ? kon[0].z : -1;
  // оба открывают игру заново (другой день) и кладут печать
  const pechat = async (p, pr, im, zhdu) => { await p.goto(U + '&profil=' + pr + (pr === 'a' ? '&polya=karusel' : '')); await p.waitForSelector('button[data-m="drug"]', { timeout: 60000 }); await p.click('button[data-m="drug"]');
    const kn = await p.waitForSelector('button[data-m="d_pechat"]', { timeout: 8000 }).then(e => e.textContent(), () => null); if (!kn) { nd(false, `${im}: кнопки печати во «Вдвоём» нет`, 'knopka_' + pr); return; } await p.click('button[data-m="d_pechat"]');
    const pole = await p.waitForFunction(() => { const s = window.__onlajn.sost(); return s.rol === 'p' && s.V && !document.querySelector('#menu').classList.contains('on'); }, null, { timeout: 15000 }).then(() => true, () => false);
    const q = pole ? await p.evaluate(() => { const s = window.__onlajn.sost(), S = s.V, hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1), c = S.doma.filter(d => d.vlad !== 1).sort((a, b) => Math.hypot(a.x - hq.x, a.y - hq.y) - Math.hypot(b.x - hq.x, b.y - hq.y))[0], t0 = S.t, n0 = hq.n; const k = window.__onlajn.ON.poslat(S, null, hq.id, -1, false, { x: c.x, y: c.y, cel: -1 }); return { z: s.z, igra: s.igra, k, t0, n0, hqY: hq.y, isk: S.voiny.length }; }) : null; await p.waitForTimeout(700);
    const r = await p.evaluate(pr => { const s = window.__onlajn.sost(), m = JSON.parse(localStorage.getItem('neon_pechat' + pr) || '{}'), zal = Object.values(m).map(x => (x.zal || []).length); return { rol: s.rol, zal, slova: window.__onlajn.pechat && window.__onlajn.pechat.t, ushlo: window.__podelilsya, menu: document.querySelector('#menu').classList.contains('on'), kn: (document.querySelector('button[data-m="d_pechat"]') || {}).textContent }; }, pr);
    nd(pole && q.z === z1 && !q.igra, `${im}: кнопка «${kn}» открыла поле последней партии (семя ${q && q.z}, ждали ${z1}), партия не идёт`, 'pole_' + pr);
    nd(q && q.k > 0 && q.isk === 0 && r.rol === '' && r.zal.join() === '1', `${im}: ход ушёл в печать, а не в бой (искр на поле ${q && q.isk}), в памяти залпов ${r.zal.join()}, режим печати закрыт`, 'pechat_' + pr);
    nd(r.slova === zhdu && r.ushlo && r.ushlo.text === zhdu && /drug_id=.+&zov=1$/.test(r.ushlo.url || ''), `${im}: в «Поделиться» ушло «${r.ushlo && r.ushlo.text}» и ссылка ${r.ushlo && (r.ushlo.url || '').replace(/^.*\?/, '?')} (ждали «${zhdu}»)`, 'slova_' + pr); };
  if (kon) { await pechat(A, 'a', 'хозяин', hPob ? '1:0. Решающая запечатана.' : '0:1. Решающая запечатана.'); await pechat(B, 'b', 'друг', hPob ? '0:1. Решающая запечатана.' : '1:0. Решающая запечатана.');
    // встреча: новый код, руки-роботы молчат
    const kod2 = await zvat(), v2 = await idet(40000); const r = v2 ? await Promise.all([A, B].map(p => p.waitForFunction(() => window.__onlajn.sost().pechLetel > 0, null, { timeout: 6000 }).then(() => true, () => false))) : [false, false];
    const s2 = v2 ? await Promise.all([A, B].map(p => p.evaluate(() => { const s = window.__onlajn.sost(); return { z: s.z, tik: s.tik, pr: s.prinyato, isk: (s.rol === 'g' ? s.V : s.K).voiny.length }; }))) : [{}, {}];
    nd(v2 && s2[0].z === z1 && s2[1].z === z1, `решающая (код ${kod1} → ${kod2}) идёт на поле последней партии: семя ${s2[0].z} / ${s2[1].z} (ждали ${z1})`, 'pole_resh');
    nd(r[0] && r[1] && s2[0].pr[1] >= 1 && s2[0].pr[2] >= 1, `залпы обоих летят сами: хозяин ${r[0]}, друг ${r[1]}; принято ходов хозяина ${s2[0].pr && s2[0].pr[1]}, друга ${s2[0].pr && s2[0].pr[2]}, такт ${s2[0].tik}`, 'oba');
    if (slomat) nd(!r[0] && !r[1] && s2[0].pr && s2[0].pr[1] === 0 && s2[0].pr[2] === 0, `слово «печать есть» потеряно: не летит ни у кого — принято ходов хозяина ${s2[0].pr && s2[0].pr[1]}, друга ${s2[0].pr && s2[0].pr[2]}`, 'odin'); }
  nd(!osh.length, 'ошибок страниц нет' + (osh.length ? ': ' + [...new Set(osh)].slice(0, 2).join(' | ') : ''), 'oshibki'); await ctx.close(); return { Q, dl1, podmen }; }
const q = await para(false); let samo = 'пропущена (BEZ_SAMO)', samoOk = true;
if (!process.env.BEZ_SAMO) { const s = await para(true), r = s.Q.find(x => x[2] === 'oba'), doR = s.Q.filter(x => ['vhod', 'itog', 'pechat_a', 'pechat_b', 'pole_resh'].includes(x[2])).every(x => x[0]); const od = s.Q.find(x => x[2] === 'odin'); samoOk = s.podmen >= 1 && doR && r && !r[0] && od && od[0]; /* и потерянное слово не даёт залп одному */
  samo = samoOk ? `красная, как надо (подмен ${s.podmen}): ${r[1]}` : `НЕ сработала: подмен ${s.podmen}; ` + s.Q.map(x => (x[0] ? 'ok ' : 'ПРОВАЛ ') + x[1]).join(' | '); }
let provalov = samoOk ? 0 : 1; for (const [ok, t] of q.Q) { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) provalov++; }
console.log(`ПАСПОРТ: заказано 2 пары вкладок 390×844 (печать у обоих и самопроверка), партия, две печати, решающая; вышло: проверок ${q.Q.length}, партия 1 за ${q.dl1} с; самопроверка: ${samo}; ${Math.round((Date.now() - t00) / 1000)} с`);
console.log(provalov ? `svob_pechat: ПРОВАЛОВ ${provalov}` : `svob_pechat: ок, проверок ${q.Q.length + (process.env.BEZ_SAMO ? 0 : 1)}`);
await b.close(); if (srv) srv.close(); process.exit(provalov ? 1 : 0);
