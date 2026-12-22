// test_svob_vecher: «Закон вечера» (галочка sv_vecher; АРИЗ design/neon_svobodno/ariz_vecher_1812.md; доска, строка 11).
// Часть 1 без браузера (vecher.js): с компьютером закон держится 5 боёв, на 6-м другой; проигравший меняет закон один раз; дуэль — карта колоды.
// Часть 2 в браузере, бой с компьютером (51-й бой телефона): знак закона тусклый у полосы сил, закон включён; закон «Волосок» срабатывает
// в бою — в тот же миг свет закона ложится на Ядро, где он сработал (след закона на поле), а знак загорается на своём месте (не летит и поле не закрывает);
// на итоге поражения имя закона и «Сменить закон»; после касания следующий бой идёт с другим законом. В первых 10 боях закона нет.
// Узел-урок и продолженная после выхода партия идут без закона (та же страница, без нового прогона). Цвета законов — не цвета сторон; свет закона лежит под диском планеты.
// След закона (один на планету, гаснет сам, не больше mest разом) проверен в части 1 шагами кадра, без часов. Проверки ждут события (срабатывание, конец вспышки знака, след погас, итог на экране), а не срока по часам. Дуэль в двух вкладках проверяет test_svob_dvoe (проверки vecher, vecher_smena).
// Самопроверка: vecher.js с нарочно сломанной сменой (smenit ничего не делает) обязан дать красное.
// Запуск: node proby/neon/svobodno/test_svob_vecher.mjs [адрес /neon/svobodno/]; PW — playwright, CHROME — браузер; BEZ_SAMO=1 — без самопроверки.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)), KOREN = path.resolve(DIR, '../../..'), t00 = Date.now();
const D = JSON.parse(fs.readFileSync(path.join(DIR, 'neon.json'), 'utf8')), N = D.svob.vecher.duelej;
const plokho = [], nado = (ok, t, sp = plokho) => { if (sp === plokho) console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) sp.push(t); };
const LOM = 'smenit() { const z = chit(); if (!z || z.sm) return false; pis({ ...z, sm: true }); return true; },';

// ---- часть 1: модуль
async function modul(kod, sp) {
  const url = 'data:text/javascript;base64,' + Buffer.from(kod).toString('base64'), { sozdat } = await import(url), { sozdat: sozdatKolodu } = await import(path.join(DIR, 'koloda.js'));
  const mem = new Map(), M = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) }; let chas = 1e12;
  const VC = sozdat({ V: () => D.svob.vecher }, { mem: M, prof: '', chas: () => chas, sozdatKolodu, tx: k => k, ik: () => '' });
  const boi = []; for (let i = 0; i < N + 1; i++) { boi.push(VC.solo.karta(1000 + i * 7919).z.k); VC.solo.sygral(); }
  nado(boi.slice(0, N).every(k => k === boi[0]) && boi[N] !== boi[0], `с компьютером закон держится ${N} боёв, потом другой: ${boi.join(' ')}`, sp);
  const z0 = VC.solo.karta(5).z.k; VC.solo.sygral(); const sm1 = VC.solo.smenit(), sm2 = VC.solo.smenit(), z1 = VC.solo.karta(9).z.k;
  nado(sm1 && !sm2 && z1 !== z0, `проигравший меняет закон один раз: «${z0}» → «${z1}», второе касание ${sm2}`, sp);
  chas += 13 * 3600e3; nado(VC.solo.sost() === null, 'через 13 часов закон вечера забыт (новый вечер)', sp);
  const h = [], H = VC; for (let i = 0; i < N + 1; i++) h.push(H.hod('42', 2000 + i * 104729)); const zk = h.map(c => H.poKarte(c[0]).k);
  nado(zk.slice(0, N).every(k => k === zk[0]) && zk[N] !== zk[0] && h[0][1] === N - 1, `дуэль: карта хозяина ${N} дуэлей один закон, потом другой: ${zk.join(' ')}`, sp);
  const VG = sozdat({ V: () => D.svob.vecher }, { mem: { getItem: () => null, setItem: () => {} }, prof: 'g', chas: () => chas, sozdatKolodu, tx: k => k, ik: () => '' });
  const g = VG.prinyat('42', h[N]); nado(g && VG.poKarte(g[0]).k === zk[N], `друг принял карту из письма — закон тот же: ${g && VG.poKarte(g[0]).k}`, sp);
  const EN = JSON.parse(fs.readFileSync(path.join(DIR, 'en.json'), 'utf8')).tekst.vecher || {}, svg = z => { try { return fs.readFileSync(path.join(DIR, 'ik', z.z[0] + '.svg'), 'utf8').startsWith('<svg'); } catch (_) { return false; } };
  nado(D.svob.vecher.koloda.every(z => D.opyty.some(o => o.k === z.k && o.vyklyuchatel === 'svob.' + z.k.slice(3)) && svg(z) && D.tekst.vecher[z.t.split('.')[1]] && EN[z.t.split('.')[1]]), `у всех ${D.svob.vecher.koloda.length} законов колоды есть галочка, значок (настоящий svg) и имя на двух языках`, sp);
  const ton = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); return d < 0.08 ? -1 : Math.round(60 * (mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4)); }, tony = D.svob.vecher.koloda.map(z => ton(z.z[1]));
  nado(tony.every(t => t >= 10 && t <= 165), `цвета законов не спорят с цветами сторон (голубой 187°, розовый 340°) и не серые: тона ${tony.join(' ')}`, sp);
  // след закона на поле, без браузера и без часов: время идёт шагами кадра
  { const bl = [], isk = [], el = () => ({ style: { setProperty() {} }, dataset: {}, animate() {}, remove() {} }), Sl = D.svob.vecher.vid.sled, zV = D.svob.vecher.koloda.find(z => z.k === 'sv_volosok'), S = { doma: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ id: i, x: i, y: -i })) };
    const VS = sozdat({ V: () => D.svob.vecher }, { mem: M, prof: 's', chas: () => chas, sozdatKolodu, tx: k => k, ik: () => '', dok: { createElement: el }, metki: { appendChild() {} }, hex: c => parseInt(c.slice(1), 16), blik: (...a) => bl.push(a), iskry: (...a) => isk.push(a), rad: () => 0.5 });
    VS.nachalo(zV); VS.sob({ tip: 'zahvat', dom: 2 }, S); VS.kadr(S, 0.05); const chuzhoe = bl.length + VS.sledy().length; VS.sob({ tip: zV.ev, dom: 2, vlad: 1 }, S); VS.sob({ tip: zV.ev, dom: 2, vlad: 1 }, S); VS.kadr(S, 0.05); const b1 = bl.slice(), i1 = isk.length;
    nado(chuzhoe === 0 && b1.length === 1 && b1[0][0] === 2 && b1[0][1] === -2 && b1[0][2] === parseInt(zV.z[1].slice(1), 16) && b1[0][3] > 1 && i1 === 1 && VS.sledy().length === 1, `закон сработал дважды на одной планете — один след на ней, цветом закона, шире планеты, искры один раз; чужое событие следа не даёт (пятен ${b1.length}, искр ${i1}, от чужого ${chuzhoe})`, sp);
    let kadrov = 0; bl.length = 0; while (VS.sledy().length && kadrov < 1000) { VS.kadr(S, 0.05); kadrov++; } const posle = bl.length; bl.length = 0; VS.kadr(S, 0.05);
    nado(kadrov > 10 && Math.abs(kadrov * 0.05 - Sl.zhivet_s) < 0.2 && posle === kadrov - 1 && bl.length === 0, `след гаснет сам за ${(kadrov * 0.05).toFixed(1)} с боя (в числах ${Sl.zhivet_s}), потом на поле ни одного лишнего пятна`, sp);
    for (let i = 0; i < 9; i++) VS.sob({ tip: zV.ev, dom: i, vlad: 1 }, S); nado(VS.sledy().length === Sl.mest, `следов на поле разом не больше ${Sl.mest}: ${VS.sledy().length} (телефон не греется)`, sp); VS.nachalo(null); nado(VS.sledy().length === 0, 'новый бой начинается без следов', sp); }
  const Sl = D.svob.vecher.vid.sled; nado(Sl.sloj > 3 && Sl.sloj < 4 && Sl.razmer > 1.5, `свет закона лежит под диском планеты (слой ${Sl.sloj}: ореол 3, диск 4) и шире неё (${Sl.razmer} поперечника): число и цвет стороны не закрыты`, sp);
}
const KOD = fs.readFileSync(path.join(DIR, 'vecher.js'), 'utf8');
await modul(KOD, plokho);
if (!process.env.BEZ_SAMO) { if (!KOD.includes(LOM)) nado(false, 'в vecher.js нет строки смены закона — самопроверку надо обновить'); else { const sp = []; await modul(KOD.replace(LOM, 'smenit() { return true; },'), sp); nado(sp.length > 0, `самопроверка: сломанная смена закона даёт красное (${sp.length} провал)`); } }

// ---- часть 2: браузер, бой с компьютером
const pw = await import(process.env.PW || path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
let srv = null, URL0 = process.argv[2];
if (!URL0) { const PROBY = path.join(KOREN, 'proby'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
  srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`; }
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), osh = [];
const VOL = D.svob.vecher.koloda.findIndex(z => z.k === 'sv_volosok');
async function boj(partij, karta) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' })).newPage(); p.on('pageerror', e => osh.push(e.message));
  const zap = { neon_prolet: 1, neon_blok: { blok: 1, uroven: 1, proigr: 0, vBloke: 0, boss: 0 } /* уровень без своего закона боя: закон вечера встаёт только на такие */, neon_partij: partij, neon_sv_znachki: { korzina: 1, korobok: 1, katushka: 1 }, ...(karta != null ? { neon_vecher_k: { n: karta, sygr: 0, sm: false, t: Date.now() } } : {}) };
  await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zap);
  await p.goto(URL0 + '?test=1'); await p.waitForFunction(() => window.__neon && window.__sv && window.__vecher && document.querySelector('#menu.on'), null, { timeout: 30000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 30); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t >= 1, null, { timeout: 30000 }); await p.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)))); /* кадр боя прошёл: знак закона, если он есть, уже стоит */
  return p; }
const znak = p => p.evaluate(() => { const e = document.querySelector('.sv.vch'), P = window.__neon.P; return e ? { k: e.dataset.zakon, op: +getComputedStyle(e).opacity, vk: !!(P.svob[e.dataset.zakon.slice(3)] || {}).vkl, sc: getComputedStyle(e).scale === 'none' ? '1' : getComputedStyle(e).scale, sr: window.__vecher.konec()[1], x: Math.round(e.getBoundingClientRect().left) } : null; });
const pokoj = p => p.waitForFunction(() => { const e = document.querySelector('.sv.vch'); return e && e.getAnimations().every(a => a.playState === 'finished'); }, null, { timeout: 30000 }).then(() => true, () => false); // знак стоит спокойно: появление, вспышка и смена яркости доиграны
{ const p = await boj(5, null), z = await znak(p); nado(!z, `в первых 10 боях закона вечера нет (бой 6): ${JSON.stringify(z)}`); await p.close(); }
const p = await boj(50, VOL); await pokoj(p); const z0 = await znak(p);
nado(z0 && z0.k === 'sv_volosok' && z0.vk && z0.op < 0.6 && z0.x > 300, `бой 51: знак «Волоска» тусклый у полосы сил, закон включён: ${JSON.stringify(z0)}`);
// миг срабатывания ловим в самой странице, на событии боя: что стало со знаком и где лёг свет закона
await p.evaluate(() => { const V = window.__vecher, f = V.sob; window.__mig = null; V.sob = function (e, S) { const n = V.konec() && V.konec()[1]; f.call(V, e, S); if (!window.__mig && V.konec() && V.konec()[1] > n) { const el = document.querySelector('.sv.vch'), r = el.getBoundingClientRect(), d = S.doma[e.dom]; window.__mig = { dom: e.dom, hq: !!d && d.tip === 'hq', sledy: V.sledy(), gorit: el.dataset.gorit, op: el.style.opacity, x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), W: innerWidth }; setTimeout(() => { if (!window.__neon.S.itog) window.__neon.konec(2); }, 0); /* сразу поражение: «Волосок» сам решил бы бой за секунды, а дальше нужен экран поражения */ } }; });
const t0 = Date.now(); let mig = null; // рука игрока бьёт в Ядро компьютера: первый пробой Ядра (чьего угодно) — «Волосок» срабатывает
while (!mig && Date.now() - t0 < 90000) { if (await p.evaluate(() => !!window.__neon.S.itog)) break;
  const xy = await p.evaluate(() => { const S = window.__neon.S, m = S.doma.filter(d => d.vlad === 1).sort((a, b) => b.n - a.n)[0], c = S.doma.find(d => d.tip === 'hq' && d.vlad === 2); return m && c ? [window.__sv.vEkran(m.x, m.y), window.__sv.vEkran(c.x, c.y)] : null; });
  if (xy) { await p.mouse.move(...xy[0]); await p.mouse.down(); await p.mouse.move(...xy[1], { steps: 4 }); await p.mouse.up(); } mig = await p.waitForFunction(() => window.__mig, null, { timeout: 1200 }).then(h => h.jsonValue(), () => null); }
nado(mig && mig.hq && mig.sledy.length === 1 && mig.sledy[0].id === mig.dom, `закон сработал — свет закона лёг на то Ядро, где он сработал (планета ${mig && mig.dom}, следов ${mig && mig.sledy.length}, след на планете ${mig && mig.sledy[0] && mig.sledy[0].id})`);
nado(mig && mig.gorit === '1' && mig.op === '1' && mig.x > mig.W - 60 && mig.y < 60, `в тот же миг знак загорелся на своём месте у полосы сил и поле не закрывает (место ${mig && mig.x};${mig && mig.y})`);
if (mig) { nado(await pokoj(p), 'вспышка знака доиграла'); const z = await znak(p); nado(z && z.op > 0.9 && +z.sc === 1 && z.x === z0.x, `знак горит на месте: яркость ${z && z.op}, масштаб ${z && z.sc}, место ${z && z.x} (было ${z0.x})`);
 }
await p.evaluate(() => { if (!window.__neon.S.itog) window.__neon.konec(2); }); /* закон не сработал за 90 с — итог всё равно проверяем */ await p.waitForFunction(() => window.__neon.S.itog && document.querySelector('.vchi'), null, { timeout: 30000 }).catch(() => {});
const it = await p.evaluate(() => ({ imya: [...document.querySelectorAll('.vchi')].map(e => e.textContent.trim()).join(' | '), sm: !!document.querySelector('.vzsm'), itog: window.__neon.S.itog })); let z2 = null;
if (it.itog === 2) { nado(/Волосок · ещё боёв: \d/.test(it.imya) && it.sm, `итог поражения: имя закона «${it.imya}», «Сменить закон» ${it.sm}`);
  await p.evaluate(() => document.querySelector('.vzsm').click()); await p.click('#esche'); await p.waitForTimeout(1500); await p.mouse.click(195, 30); await p.waitForFunction(() => window.__neon.S && !window.__neon.S.itog && window.__neon.S.t >= 1 && document.querySelector('.sv.vch'), null, { timeout: 30000 }).catch(() => {});
  z2 = await znak(p); nado(z2 && z2.k !== 'sv_volosok' && z2.vk, `после смены следующий бой с другим законом: «${z2 && z2.k}», включён ${z2 && z2.vk}`); }
else nado(/Волосок/.test(it.imya), `итог победы: имя закона «${it.imya}» (бой выигран рукой — смену не проверить)`);
// узел-урок и продолженная партия — без закона: та же страница, тот же вызов новой партии; обычный узел рядом закон даёт (иначе проверка ничего бы не значила)
{ const r = await p.evaluate(K => { const zak = () => K.filter(k => (window.__neon.P.svob[k.slice(3)] || {}).vkl).join(), tek = () => !!window.__vecher.tek() || !!document.querySelector('.sv.vch'), nov = pov => window.__neon.novaya({ semya: 7, ur: 0, ...pov }), uz = Object.keys(window.__neon.D.uroki.uzly).map(Number), o = {}; /* window.__neon после каждой новой партии новый */
    nov({ urBlk: { blok: 2, uroven: 3, boss: 0 } }); o.obych = [zak()]; nov({ urBlk: { blok: 1, uroven: 3, boss: 0 } }); o.svoj = [zak(), tek()]; nov({ stupen: uz[1] }); o.urok = [!!window.__neon.P.urok, zak(), tek()]; const S = window.__neon.S; nov({ urBlk: { blok: 2, uroven: 3, boss: 0 }, sohrS: S }); o.sohr = [window.__neon.S === S, zak(), tek()]; return o; }, D.svob.vecher.koloda.map(z => z.k));
  nado(z2 && r.obych[0] === z2.k, `уровень без своего закона: закон вечера один («${r.obych[0]}»)`); nado(r.svoj[0] === 'sv_poroh' && !r.svoj[1], `уровень похода со своим законом боя (1.4, «Порох») второго закона не получает: законов «${r.svoj[0]}», знак ${r.svoj[1]}`);
  nado(r.urok[0] && !r.urok[1] && !r.urok[2], `узел-урок идёт без закона: урок ${r.urok[0]}, законов «${r.urok[1]}», знак ${r.urok[2]}`); nado(r.sohr[0] && !r.sohr[1] && !r.sohr[2], `продолженная после выхода партия идёт без закона: поле то же ${r.sohr[0]}, законов «${r.sohr[1]}», знак ${r.sohr[2]}`); }
nado(osh.length === 0, `ошибок страниц нет${osh.length ? ': ' + osh.slice(0, 3).join(' / ') : ''}`);
await b.close(); if (srv) srv.close();
console.log(`ПАСПОРТ: заказано — модуль (бои с компьютером ${N + 1}, дуэли ${N + 1}), браузер: бой 6 и бой 51 с «Волоском», итог, смена; вышло — закон сработал на планете ${mig ? mig.dom : '—'}, провалов ${plokho.length}; ${Math.round((Date.now() - t00) / 1000)} с`);
console.log(plokho.length ? `svob_vecher: ПРОВАЛ (${plokho.length})` : 'svob_vecher: ок');
process.exit(plokho.length ? 1 : 0);
