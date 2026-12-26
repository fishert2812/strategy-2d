// test_svob_dvoe: встреча вдвоём в двух вкладках «Свободного выстрела» от ссылки до возврата по старой ссылке (описание игры, 02_vdvoem.md и 03_menu_boya.md). Настоящий браузер, связь вкладочная (?svyaz=vkladki).
// Экран «Вдвоём» жмём настоящими касаниями: хозяин шлёт ссылку, друг открывает её — оба «на месте» (Д6); «Играть» жмёт друг (Д7/Д8), потом хозяин — бой у обоих.
// Бой 1: руки-роботы, хозяин сильнее. Ядро взято — у проигравшего «Где отыграешься?» (П1), у победителя П2; счёт 1:0, три поля одни у обоих, бой дня записан.
// Следующий бой в одно касание: поле трогает только проигравший, победитель экрана не касается — у обоих новый бой с начала, поля совпадают такт в такт.
// Друг свернул игру (письмо «пропал», а его письма такта ещё идут) — у хозяина «Бой ждёт» и поле стоит, потом бой идёт дальше.
// Друг перезагрузил страницу — вернулся в бой, счёт цел. Друг удержал «Домой» (сдался и ушёл; письмо «ушёл» приходит дважды) — победа хозяину один раз, у него «Позвать снова».
// Друг вернулся по старой ссылке — выбирает он же, счёт у обоих один, касание поля начинает бой. Друг ушёл ещё раз — «Позвать снова» зовёт заново (новая встреча, новый код), друг приходит на зов.
// Самопроверка: вторая пара вкладок получает dvoih.js, где выбор поля бой не начинает, — проверка «следующий бой» обязана дать красное; бой 1 там кончает сдача, чтобы не ждать роботов.
// Запуск: node proby/neon/svobodno/test_svob_dvoe.mjs [адрес /neon/svobodno/]; PW — путь к playwright, CHROME — браузер; BEZ_SAMO=1 — без самопроверки.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { EK, VDV, derzhat } from './most_ruka.mjs';
// «Вдвоём» с главного экрана настоящим касанием и ссылка другу; отдаёт код игры. Помощник most_ruka.pozvat берёт кнопку, которая видна, а прежняя кнопка шторки видна 0,2–0,5 с до того,
// как её закроет новый главный экран (замер 23.12), и касание упирается в него. Здесь при новом главном (body.glvk) ждём его строку «Вдвоём» и жмём, когда она под пальцем.
const pozvat = async p => { await p.waitForFunction(() => window.__onlajn && document.querySelector('button[data-m="drug"]'), null, { timeout: 60000 }); await p.evaluate(() => { navigator.share = async o => { window.__slal = o; }; });
  for (let i = 0; i < 8 && !(await p.evaluate(() => window.__onlajn.LB.otkryt())); i++) { const k = await p.waitForFunction(v => { if (window.__onlajn.LB.otkryt()) return 'открыт'; const s = document.body.classList.contains('glvk') ? v : 'button[data-m="drug"]', e = document.querySelector(s); if (!e || !e.getClientRects().length) return false; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!t && (t === e || e.contains(t)) && s; }, VDV, { timeout: 60000 }).then(h => h.jsonValue());
    if (k === 'открыт') break; await p.waitForTimeout(350); await p.click(k, { timeout: 6000 }).catch(() => {}); await p.waitForFunction(() => window.__onlajn.LB.otkryt(), null, { timeout: 3000 }).catch(() => {}); } // страница на старте занята: касание может выйти не с первого раза
  await p.waitForFunction(() => { const v = window.__onlajn.LB.sost().vid; return v && 'D1 D2 D5'.includes(v.s); }, null, { timeout: 15000 }); await p.waitForTimeout(400); await p.click(EK + ' [data-k="glav"]'); await p.waitForFunction(() => window.__slal && window.__onlajn.sost().kod, null, { timeout: 15000 }); return p.evaluate(() => window.__onlajn.sost().kod); };
const DIR = path.dirname(fileURLToPath(import.meta.url)), KOREN = path.resolve(DIR, '../../..'), t00 = Date.now();
const pw = await import(process.env.PW || path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
let srv = null, URL0 = process.argv[2];
if (!URL0) { const PROBY = path.join(KOREN, 'proby'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
  srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`; }
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
const DN = JSON.parse(fs.readFileSync(path.join(DIR, 'neon.json'), 'utf8')), EKR = JSON.parse(fs.readFileSync(path.join(DIR, 'ekran_dvoih.json'), 'utf8')).ru, MN = DN.tekst.vdvoem.mn; // слова экрана и меню — из данных игры
const LOM = 'else if (v && V.vy >= 0 && V.L.tri[V.vy]) vBoj(V.L.tri[V.vy]);'; // строка dvoih.js: хозяин начинает бой на поле, которое выбрал проигравший; в самопроверке её нет
const zhdi = (p, f, a = null, ms = 20000) => p.waitForFunction(f, a, { timeout: ms }).then(() => true, () => false);
const vid = p => p.evaluate(() => { const v = window.__onlajn.LB.sost().vid; return v ? { s: v.s, stroka: v.stroka || '', schet: v.schet ? v.schet.join(':') : '', zamok: !!v.zamok } : { s: '' }; }).catch(() => ({ s: 'нет страницы' }));
const naVide = (p, s, ms = 20000) => zhdi(p, s => { const v = window.__onlajn && window.__onlajn.LB.sost().vid; return !!v && s.split(' ').includes(v.s); }, s, ms);
const kas = async (p, k) => { await p.waitForTimeout(500); await p.tap(EK + ' ' + k, { timeout: 8000 }); }; // новые кнопки берут касание через полсекунды
const schet = p => p.evaluate(() => window.__onlajn.sost().schet.join(':'));
// Одна пара вкладок. Возвращает список [ок, текст, ключ] и числа паспорта.
async function para(slomat) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), osh = []; let podmen = 0; /* сервис-воркер закрыт: файл, который он отдаёт сам, подменить нельзя */ const R = [], nado = (ok, t, klyuch) => { R.push([!!ok, t, klyuch]); return !!ok; };
  if (slomat) await ctx.route('**/dvoih.js*', async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(LOM)) throw new Error('в dvoih.js нет строки, которая начинает бой на выбранном поле, — самопроверку надо обновить'); podmen++; await r.fulfill({ response: o, body: t.replace(LOM, '') }); });
  const A = await ctx.newPage(), B = await ctx.newPage(), U = URL0 + (URL0.includes('?') ? '&' : '?') + 'nebo=0&svyaz=vkladki&test=1'; for (const [n, p] of [['хозяин', A], ['друг', B]]) p.on('pageerror', e => osh.push(n + ': ' + e.message));
  const idet = async ms => (await Promise.all([A, B].map(p => zhdi(p, () => { const s = window.__onlajn && window.__onlajn.sost(); return !!s && s.igra && s.tik > 8; }, null, ms)))).every(Boolean);
  const itog = { dl1: 0, takty: 0, raz: 0, podmen: 0 }, konec = async () => { nado(!osh.length, 'ошибок страниц нет' + (osh.length ? ': ' + [...new Set(osh)].slice(0, 2).join(' | ') : ''), 'oshibki'); itog.podmen = podmen; await ctx.close(); return { R, ...itog }; };
  // ——— вход по ссылке ———
  await A.goto(U + '&profil=a&polya=' + (process.env.POLE || 'karusel')); /* поле задано: длина боя 1 не гуляет */ const kod = await pozvat(A), ssylka = await A.evaluate(() => window.__slal.url), hvost = new URL(ssylka).search.slice(1), d5 = await vid(A);
  nado(d5.s === 'D5' && new URLSearchParams(hvost).get('drug') === kod, `хозяин отправил ссылку и ждёт по ней: экран ${d5.s}, в ссылке код ${kod} («?${hvost}»)`, 'ssylka');
  await B.goto(U + '&profil=b&' + hvost); const d6 = await naVide(A, 'D6') && await naVide(B, 'D6');
  if (!nado(d6, `друг открыл ссылку: оба «на месте» (хозяин ${(await vid(A)).s}, друг ${(await vid(B)).s})`, 'vhod')) return konec();
  await kas(B, '[data-k="glav"]'); const d78 = await naVide(A, 'D8', 8000) && await naVide(B, 'D7', 8000), bezBoya = !(await A.evaluate(() => window.__onlajn.sost().igra));
  nado(d78 && bezBoya, `«Играть» нажал один друг: у него «Ждём» (${(await vid(B)).s}), у хозяина «ждёт тебя» (${(await vid(A)).s}), бой без второго касания не начался (${bezBoya})`, 'gotov');
  await kas(A, '[data-k="glav"]'); if (!nado(await idet(40000), '«Играть» нажал и хозяин: бой идёт у обоих', 'boj1')) return konec();
  // ——— бой 1 ———
  const bot = (p, sil, kazhdye) => p.evaluate(([sil, kazhdye]) => { window.__bot = setInterval(() => { const s = window.__onlajn.sost(); if (!s.igra) return; const S = s.rol === 'g' ? s.V : s.K, moi = S.doma.filter(d => d.vlad === 1); if (!moi.length) return;
    const cely = S.doma.filter(d => d.vlad !== 1).map(c => ({ c, L: Math.min(...moi.map(m => Math.hypot(m.x - c.x, m.y - c.y))) })).sort((p, q) => p.c.n + p.L * 2 - (q.c.n + q.L * 2));
    for (const { c } of cely.slice(0, 2)) { let k = 0; for (const d of moi.slice().sort((p, q) => Math.hypot(p.x - c.x, p.y - c.y) - Math.hypot(q.x - c.x, q.y - c.y)).slice(0, sil)) if (d.n >= 4) k += window.__onlajn.ON.poslat(S, null, d.id, -1, false, { x: c.x, y: c.y, cel: -1 }); if (k) break; } }, kazhdye); }, [sil, kazhdye]);
  // рука хозяина в бою 1: берёт ближние планеты, а когда половин его планет хватает на Ядро друга с бронёй — бьёт в Ядро со всех планет разом
  const shturm = p => p.evaluate(() => { window.__bot = setInterval(() => { const s = window.__onlajn.sost(); if (!s.igra) return; const S = s.rol === 'g' ? s.V : s.K, P = window.__neon.P, moi = S.doma.filter(d => d.vlad === 1 && d.n >= 4); if (!moi.length) return;
    const hq = S.doma.find(d => d.tip === 'hq' && d.vlad !== 1), sila = moi.reduce((a, d) => a + Math.floor(d.n / 2), 0), slat = (d, c) => window.__onlajn.ON.poslat(S, null, d.id, -1, false, { x: c.x, y: c.y, cel: -1 });
    if (hq && sila > (hq.n + 6) * (P.doma.hq.bronya || 1) * 1.4) { for (const d of moi) slat(d, hq); return; }
    const cel = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq').map(c => ({ c, L: Math.min(...moi.map(m => Math.hypot(m.x - c.x, m.y - c.y))) })).sort((p, q) => p.c.n + p.L * 2 - (q.c.n + q.L * 2))[0];
    if (cel) for (const d of moi.slice().sort((p, q) => Math.hypot(p.x - cel.c.x, p.y - cel.c.y) - Math.hypot(q.x - cel.c.x, q.y - cel.c.y)).slice(0, 3)) slat(d, cel.c); else if (hq) for (const d of moi) slat(d, hq); }, 300); });
  // рука друга в бою 1: сливает своё Ядро каплями в ближнюю чужую планету (так проигрывал живой новичок 14.12) — Ядро пустое, хозяин берёт его быстро
  const sliv = p => p.evaluate(() => { window.__bot = setInterval(() => { const s = window.__onlajn.sost(); if (!s.igra) return; const S = s.rol === 'g' ? s.V : s.K, hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); if (!hq || hq.n < 2) return;
    const c = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq').sort((p, q) => Math.hypot(p.x - hq.x, p.y - hq.y) - Math.hypot(q.x - hq.x, q.y - hq.y))[0]; if (c) window.__onlajn.ON.poslat(S, null, hq.id, -1, false, { x: c.x, y: c.y, cel: -1 }); }, 350); });
  const stop = () => Promise.all([A, B].map(p => p.evaluate(() => clearInterval(window.__bot)).catch(() => {})));
  // открыть меню боя и дождаться кнопки: сразу после входа в бой и после возврата пауза может не открыться с первого касания
  const menuBoya = async (p, m) => { for (let i = 0; i < 5; i++) { await p.waitForTimeout(600); await p.tap('#pz', { timeout: 3000 }).catch(() => {}); if (await p.waitForSelector(`#menu [data-m="${m}"]`, { timeout: 2500 }).then(() => true, () => false)) return true; } return false; };
  const SROK1 = 220, t0 = Date.now(), posleBoya = ms => Promise.all([A, B].map(p => zhdi(p, () => { const s = window.__onlajn.sost(), v = window.__onlajn.LB.sost().vid; return !s.igra && !!v && /^P[12]$/.test(v.s); }, null, ms))).then(q => q.every(Boolean));
  if (slomat) { if (await menuBoya(B, 'mn_sdayus')) await derzhat(B, 'mn_sdayus'); } else { await shturm(A); await sliv(B); } // в CI бой 1 роботов шёл 36–107 с (13 прогонов 22.12)
  const kon = await posleBoya(SROK1 * 1000); await stop(); itog.dl1 = Math.round((Date.now() - t0) / 1000); const v1 = [await vid(A), await vid(B)];
  if (!nado(kon && v1[0].s !== v1[1].s, kon ? `бой 1 кончился за ${itog.dl1} с, оба на «Вдвоём», у одного победа, у другого выбор поля: хозяин ${v1[0].s}, друг ${v1[1].s}` : `бой 1 не кончился за ${SROK1} с: хозяин ${v1[0].s}, друг ${v1[1].s}, время поля ${await A.evaluate(() => window.__onlajn.sost().K?.t.toFixed(1)).catch(() => '?')} с`, 'itog')) return konec();
  const hp = v1[0].s === 'P2', S1 = hp ? '1:0' : '0:1', S1d = hp ? '0:1' : '1:0', PR = hp ? B : A, PB = hp ? A : B; /* счёт после боя 1 глазами хозяина и друга; PR — проигравший, PB — победитель */
  await Promise.all([A, B].map(p => zhdi(p, () => { const v = window.__onlajn.LB.sost().vid; return !!v && !!v.schet && v.schet[0] + v.schet[1] === 1 && !v.zamok; }, null, 8000))); const v2 = [await vid(A), await vid(B)];
  nado(v2[0].schet === S1 && v2[1].schet === S1d, `счёт на экране после боя 1: хозяин ${v2[0].schet}, друг ${v2[1].schet}`, 'schet1');
  if (!slomat) { const dn = await Promise.all([A, B].map(p => p.evaluate(() => { try { const o = JSON.parse(localStorage.getItem('neon_den' + (new URLSearchParams(location.search).get('profil') || '')) || 'null'); return o ? (o.n | 0) + (o.zh || []).length : 0; } catch (_) { return -1; } }))); nado(dn[0] === 1 && dn[1] === 1, `конец боя вдвоём записал бой дня у обоих (лучи дня): хозяин ${dn[0]}, друг ${dn[1]}`, 'den'); }
  // поля приходят другу примерно на 0,3 с позже хозяина: ждём, пока у каждого окна их ровно три (и у проигравшего три кнопки), не дольше 5 с; решает подсчёт после ожидания
  const TRI = 3, knopok = p => p.evaluate(k => document.querySelectorAll(k + ' [data-k="vybor"]:not(:disabled)').length, EK);
  await Promise.all([...[A, B].map(p => zhdi(p, n => { const V = window.__onlajn.LB.sost().V, L = V && V.L; return !!L && !!L.tri && L.tri.length === n; }, TRI, 5000)), zhdi(PR, ([k, n]) => document.querySelectorAll(k + ' [data-k="vybor"]:not(:disabled)').length === n, [EK, TRI], 5000)]);
  const tri = await Promise.all([A, B].map(p => p.evaluate(() => { const L = window.__onlajn.LB.sost().V.L; return L && L.tri ? L.tri.join() : ''; }))), knP = await knopok(PR), nT = tri.map(t => t ? t.split(',').length : 0);
  const malo = [['хозяин', nT[0]], ['друг', nT[1]], ['кнопки проигравшего', knP]].filter(x => x[1] !== TRI).map(([k, n]) => `${k}: полей ${n}, ждали ${TRI}`);
  nado(!malo.length && tri[0] === tri[1], `три поля на выбор одни у обоих (${tri[0]} / ${tri[1]}), у проигравшего под пальцем ${knP} поля` + (malo.length ? ' — за 5 с не дождались: ' + malo.join('; ') : ''), 'tri');
  // ——— следующий бой: поле трогает только проигравший ———
  await kas(PR, '[data-k="vybor"][data-n="1"]'); const rev = await idet(slomat ? 8000 : 25000);
  nado(rev, `следующий бой в одно касание: поле тронул только проигравший (${hp ? 'друг' : 'хозяин'}), победитель экрана не касался — у обоих идёт новый бой`, 'sled_boj'); if (slomat || !rev) return konec();
  const tNov = await Promise.all([A, B].map(p => p.evaluate(() => +window.__onlajn.sost().K.t.toFixed(1)))); nado(tNov[0] < 15 && tNov[1] < 15, `следующий бой начат с начала: время поля ${tNov[0]} / ${tNov[1]} с`, 'snachala');
  const pd = await Promise.all([A, B].map(p => p.evaluate(() => document.getElementById('podskazka').textContent))); nado(pd[0] === '' && pd[1] === '', `следующий бой открывается без строки новичка: «${pd[0]}» / «${pd[1]}»`, 'bez_stroki');
  await bot(A, 2, 700); await bot(B, 2, 700); await A.waitForTimeout(6000); await stop();
  { const [sa, sg] = await Promise.all([A, B].map(p => p.evaluate(() => window.__onlajn.sost().sled))); for (const k in sa) if (sg[k]) { itog.takty++; if (sa[k] !== sg[k]) itog.raz++; }
    nado(itog.takty > 20 && itog.raz === 0, `поля следующего боя у хозяина и друга совпадают: общих тактов ${itog.takty}, разных ${itog.raz}`, 'pole'); }
  { // друг свернул игру: письмо «пропал», а его письма такта ещё идут — у хозяина «Бой ждёт» и поле стоит (propal_s), потом бой идёт дальше
    // На медленной машине срок по настенным часам попадал то до паузы, то после неё (12 ложных красных за 18–22.12): страница хозяина сама пишет такт, пока видна надпись; нет ни одного такого замера — письмо шлём ещё раз, до трёх раз.
    const tk = () => A.evaluate(() => window.__onlajn.sost().tik); let pz = null;
    for (let i = 0; i < 3 && !(pz && pz.n >= 2); i++) { await A.evaluate(zag => { const z = window.__pz = { n: 0, t1: 0, t2: 0 }, vidno = () => { const h = document.querySelector('#menu.pzd h1'); return !!h && h.textContent === zag; }; window.__pzV = vidno; clearInterval(window.__pzI); window.__pzI = setInterval(() => { if (!vidno()) return; const k = window.__onlajn.sost().tik; if (!z.n++) z.t1 = k; z.t2 = k; }, 30); }, MN.b3);
      await B.evaluate(() => { const s = window.__onlajn.sost(); s.sv.poslat({ t: 'propal', ot: s.moj }); }); await zhdi(A, () => window.__pz.n > 0, null, 6000); await zhdi(A, () => !window.__pzV(), null, 8000);
      pz = await A.evaluate(() => { clearInterval(window.__pzI); return window.__pz; }); }
    const t2 = await tk(); await zhdi(A, k => window.__onlajn.sost().tik > k + 10, t2, 8000); const t3 = await tk(), mz = await A.evaluate(() => document.querySelector('#menu').classList.contains('pzd')); /* ждём сам ход поля, а не срок */
    nado(pz.n >= 2 && pz.t2 - pz.t1 <= 3, `друг свернул: у хозяина заголовок «${MN.b3}» виден (замеров ${pz.n}), поле под ним стоит (тактов ${pz.t2 - pz.t1})`, 'svernul'); nado(t3 - t2 > 10 && !mz, `друг шлёт такты дальше: «${MN.b3}» ушло (меню открыто: ${mz}), поле пошло (${t3 - t2} тактов)`, 'svernul_dalshe'); }
  let sa = await schet(A), sb = await schet(B); nado(sa === S1 && sb === S1d, `счёт дня в бою у обоих: хозяин ${sa}, друг ${sb}`, 'schet');
  // ——— друг перезагрузил страницу посреди боя ———
  await B.reload(); const vern = await zhdi(B, () => window.__onlajn && window.__onlajn.sost().igra && window.__onlajn.sost().tik > 8 && !window.__onlajn.sost().stoit, null, 40000); sb = vern ? await schet(B) : '?';
  const dg = vern ? '' : ' ' + JSON.stringify(await Promise.all([A, B].map(p => p.evaluate(() => { const s = window.__onlajn.sost(); return { rol: s.rol, igra: s.igra, tik: s.tik, stoit: s.stoit, vozvrat: s.vozvrat, kod: s.kod, ekran: (window.__onlajn.LB.sost().vid || {}).s, menu: document.querySelector('#menu').className }; }))));
  nado(vern && sb === S1d, `друг перезагрузил страницу посреди боя: вернулся в бой, счёт дня цел (${sb})${dg}`, 'perezagruzka');
  const tA = await A.evaluate(() => window.__onlajn.sost().tik), dalshe = await zhdi(A, t => window.__onlajn.sost().tik > t + 20, tA, 15000) && await zhdi(B, () => window.__onlajn.sost().igra && !window.__onlajn.sost().stoit, null, 15000); nado(dalshe, 'после возврата бой идёт у обоих', 'perezagruzka_dalshe');
  // ——— друг сдался и ушёл: удержал «Домой» ———
  const S2 = hp ? '2:0' : '1:1', S2d = hp ? '0:2' : '1:1', ushel = async kak => { const est = await menuBoya(B, 'd_sdatsya'); if (est && kak === 'dvazhdy') { await B.evaluate(() => { const s = window.__onlajn.sost(); s.sv.poslat({ t: 'ushel', ot: s.moj }); }); await B.waitForTimeout(400); } /* письмо «ушёл» идёт двумя дорогами: первое шлём сами, второе пошлёт кнопка */ if (est) await derzhat(B, 'd_sdatsya'); return est; };
  const b1 = () => A.evaluate(k => { const v = window.__onlajn.LB.sost().vid || {}, e = document.querySelector(k + ' [data-k="glav"]'); return { s: v.s || '', kn: e && !e.disabled ? e.textContent.trim() : '', igra: window.__onlajn.sost().igra }; }, EK);
  const sdal = await ushel('dvazhdy'), naB1 = sdal && await naVide(A, 'B1', 15000) && await zhdi(A, ([k, t]) => { const e = document.querySelector(k + ' [data-k="glav"]'); return !!e && e.textContent.trim() === t; }, [EK, EKR.snova], 8000), q1 = await b1();
  nado(naB1 && q1.kn === EKR.snova && !q1.igra, `друг удержал «${MN.domoj}»: бой у хозяина кончился, он на «Вдвоём» (${q1.s}), главная кнопка «${q1.kn}»`, 'pozvat'); await A.waitForTimeout(800);
  sa = await schet(A); const domaB = await zhdi(B, () => !window.__onlajn.sost().rol && !!document.querySelector('#menu.dom, .dv.gv:not([hidden])'), null, 8000);
  nado(sa === S2, `два письма «ушёл»: победа хозяину записана один раз — счёт ${sa}, ждали ${S2}`, 'ushel1'); nado(domaB, 'сдавшийся ушёл на главный экран, встречи у него нет', 'doma');
  // ——— возврат по старой ссылке: хозяин ничего не жмёт ———
  await B.goto(U + '&profil=b&' + hvost); const vmeste = await naVide(B, 'P1', 30000) && await naVide(A, 'P2', 15000), v3 = [await vid(A), await vid(B)], s3 = [await schet(A).catch(() => '?'), await schet(B).catch(() => '?')];
  nado(vmeste && s3[0] === S2 && s3[1] === S2d, `друг вошёл по старой ссылке: оба на месте, выбирает сдавшийся (хозяин ${v3[0].s}, друг ${v3[1].s}), счёт дня у обоих один — хозяин ${s3[0]}, друг ${s3[1]}`, 'staraya_ssylka');
  if (vmeste) { await zhdi(B, () => { const v = window.__onlajn.LB.sost().vid; return !!v && !v.zamok; }, null, 8000); await kas(B, '[data-k="vybor"][data-n="0"]'); const v4 = await idet(30000); nado(v4, 'после возврата по ссылке касание поля начинает бой у обоих', 'staraya_boj');
    // ——— друг ушёл ещё раз: «Позвать снова» ———
    if (v4 && await ushel('raz') && await naVide(A, 'B1', 15000)) { await zhdi(A, ([k, t]) => { const e = document.querySelector(k + ' [data-k="glav"]'); return !!e && e.textContent.trim() === t; }, [EK, EKR.snova], 8000); await kas(A, '[data-k="glav"]');
      const z = await zhdi(A, () => { const s = window.__onlajn.sost(), v = window.__onlajn.LB.sost().vid; return s.rol === 'h' && !!s.kod && !s.igra && !!v && (v.s === 'D4' || v.s === 'D5'); }, null, 15000), q = await vid(A), k2 = await A.evaluate(() => window.__onlajn.sost().kod);
      nado(z, `«${EKR.snova}»: хозяин снова зовёт (экран ${q.s}, код ${k2}, был ${kod})`, 'snova');
      if (z) { let put = 'плашка зова'; if (q.s === 'D4') { const pl = await zhdi(B, () => !!document.querySelector('.pzv [data-k="igrat"]'), null, 15000); if (pl) { await B.waitForTimeout(600); await B.tap('.pzv [data-k="igrat"]'); } else put = 'плашки зова у друга нет'; } else { put = 'новая ссылка'; await B.goto(U + '&profil=b&' + new URL(await A.evaluate(() => window.__slal.url)).search.slice(1)); } /* друг в сети — зов и плашка, не в сети — новая ссылка */
        const v5 = await naVide(B, 'P1', 20000) && await naVide(A, 'P2', 15000), s5 = [await schet(A).catch(() => '?'), await schet(B).catch(() => '?')], S3 = hp ? '3:0' : '2:1';
        nado(v5 && s5[0] === S3, `друг пришёл на новый зов (${put}): оба на месте, выбирает сдавшийся (хозяин ${(await vid(A)).s}, друг ${(await vid(B)).s}), счёт хозяина ${s5[0]}, друга ${s5[1]}`, 'snova_vmeste'); } } else nado(false, `второй уход друга не привёл хозяина к «${EKR.snova}»: ${JSON.stringify(await b1())}`, 'snova'); }
  return konec(); }
let provalov = 0; const q = await para(false); for (const [ok, t] of q.R) { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) provalov++; }
let samo = 'пропущена (BEZ_SAMO)';
if (!process.env.BEZ_SAMO) { const s = await para(true), r = s.R.find(x => x[2] === 'sled_boj'), doRev = ['vhod', 'boj1', 'itog', 'tri'].every(k => (s.R.find(x => x[2] === k) || [])[0]), ok = s.podmen >= 2 && doRev && !!r && !r[0];
  if (!ok) console.log(`    самопроверка подробно: подмен dvoih.js ${s.podmen} (надо 2), бой 1 за ${s.dl1} с; ` + s.R.map(x => (x[0] ? 'ok ' : 'ПРОВАЛ ') + x[2]).join(', ')); samo = ok ? 'выбор поля бой не начинает — красное' : 'сломанный выбор поля НЕ дал красного';
  console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + 'самопроверка: хозяин не начинает бой на выбранном поле — вход, бой 1 и три поля проходят, проверка «следующий бой» красная'); if (!ok) provalov++; }
console.log(`ПАСПОРТ: заказано 2 пары вкладок (встреча от ссылки до возврата по старой ссылке и самопроверка); вышло: проверок ${q.R.length + (process.env.BEZ_SAMO ? 0 : 1)}, бой 1 за ${q.dl1} с, тактов следующего боя сверено ${q.takty}, разных ${q.raz}; самопроверка: ${samo}; ${Math.round((Date.now() - t00) / 1000)} с`);
console.log(provalov ? `svob_dvoe: ПРОВАЛОВ ${provalov}` : `svob_dvoe: ок, проверок ${q.R.length + (process.env.BEZ_SAMO ? 0 : 1)}`);
await b.close(); if (srv) srv.close(); process.exit(provalov ? 1 : 0);
