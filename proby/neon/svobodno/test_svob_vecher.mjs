// test_svob_vecher: «Закон вечера» (галочка sv_vecher; АРИЗ design/neon_svobodno/ariz_vecher_1812.md; доска, строка 11).
// Часть 1 без браузера (vecher.js): с компьютером закон держится 5 боёв, на 6-м другой; проигравший меняет закон один раз; дуэль — карта колоды.
// Часть 2 в браузере, бой с компьютером (51-й бой телефона): знак закона тусклый у полосы сил, закон включён; закон «Волосок» срабатывает
// в бою — в тот же миг знак загорается на своём месте (не летит и поле не закрывает);
// на итоге поражения имя закона и «Сменить закон»; после касания следующий бой идёт с другим законом. В первых 10 боях закона нет.
// Узел-урок и продолженная после выхода партия идут без закона (та же страница, без нового прогона). Цвета законов — не цвета сторон.
// Своего света на поле закон не рисует (часть 1). Проверки ждут события (срабатывание, конец вспышки знака, итог на экране), а не срока по часам. Дуэль в двух вкладках проверяет test_svob_dvoe (проверки vecher, vecher_smena).
// Форма планеты (часть 1, без настенных часов): «Клещи» сплющивают и отпускают ровно в круг, «Волосок» сдувает Ядро и надувает обратно, камень «Мести» неровный и падает; без закона лист тела не тронут.
// Самопроверка: vecher.js с нарочно сломанной сменой (smenit ничего не делает) обязан дать красное; закон, который не меняет форму планеты, — тоже.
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
  { const VR = sozdat({ V: () => D.svob.vecher }, { mem: { getItem: () => null, setItem: () => {} }, prof: 'r', chas: () => chas, sozdatKolodu, tx: k => k, ik: () => '' }); const nk = (D.svob.vecher.koloda.filter(z => !z.snyat).length - 1) * 2; VR.prinyat('77', [nk, 3]); const st = VR.sostDuel(), sl = VR.hod('77', 12345), sm = VR.smenitDuel('77'), nov = VR.hod('77', 999);
    nado(st && st.n === nk && st.ost === 3 && sl.join() === `${nk},2` && sm && nov[0] >> 1 !== nk >> 1 && nov[1] === N - 1, `карта решающей, положенная в колоду хозяина, держит обещание итога: была [${nk},3] — следующий бой ${JSON.stringify(sl)}; «Сменить закон» записалось (${sm}) — потом новая карта ${JSON.stringify(nov)}`, sp); }
  { const kto = V => { const VS = sozdat({ V: () => V }, { mem: { getItem: () => null, setItem: () => {} }, prof: 's', chas: () => chas, sozdatKolodu, tx: k => k, ik: () => '' }), s = new Set(); for (let i = 0; i < 60; i++) { s.add(VS.solo.karta(i * 7919).z.k); s.add(VS.poKarte(i).k); } return s; }, V0 = D.svob.vecher, snyatye = V0.koloda.filter(z => z.snyat).map(z => z.k), est = kto(V0), bez = kto({ ...V0, koloda: V0.koloda.map(z => ({ ...z, snyat: 0 })) });
    nado(snyatye.length && !snyatye.some(k => est.has(k)), `снятые законы (${snyatye.join(', ')}) не выпадают ни одному, ни вдвоём (Роман 23.12: «есть какие то скрытые правила»)`, sp); nado(snyatye.every(k => bez.has(k)), 'самопроверка: без метки snyat те же законы выпадают', sp); }
  const EN = JSON.parse(fs.readFileSync(path.join(DIR, 'en.json'), 'utf8')).tekst.vecher || {}, svg = z => { try { return fs.readFileSync(path.join(DIR, 'ik', z.z[0] + '.svg'), 'utf8').startsWith('<svg'); } catch (_) { return false; } };
  nado(D.svob.vecher.koloda.every(z => D.opyty.some(o => o.k === z.k && o.vyklyuchatel === 'svob.' + z.k.slice(3)) && svg(z) && D.tekst.vecher[z.t.split('.')[1]] && EN[z.t.split('.')[1]]), `у всех ${D.svob.vecher.koloda.length} законов колоды есть галочка, значок (настоящий svg) и имя на двух языках`, sp);
  const ton = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); return d < 0.08 ? -1 : Math.round(60 * (mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4)); }, tony = D.svob.vecher.koloda.map(z => ton(z.z[1]));
  nado(tony.every(t => t >= 20 && t <= 45), `цвета законов тёплые, янтарь (20–45°): не цвета сторон (голубой 187°, розовый 340°), не бирюза и не мята, не серые: тона ${tony.join(' ')}`, sp);
  // знак отвечает на событие своего закона, на чужое молчит; кроме знака закон ничего не рисует (Роман 22.12: хаос на экране)
  { const polozheno = [], el = () => ({ style: { setProperty() {} }, dataset: {}, animate() { this.vsp = (this.vsp || 0) + 1; }, remove() {} }), zV = D.svob.vecher.koloda.find(z => z.k === 'sv_volosok');
    const VS = sozdat({ V: () => D.svob.vecher }, { mem: M, prof: 's', chas: () => chas, sozdatKolodu, tx: k => k, ik: () => '', dok: { createElement: el }, metki: { appendChild: e => polozheno.push(e) } });
    VS.nachalo(zV); const z = polozheno[0]; VS.sob({ tip: 'zahvat', dom: 2 }); const chuzhoe = z.dataset.gorit; VS.sob({ tip: zV.ev, dom: 2 }); VS.sob({ tip: zV.ev, dom: 3 });
    nado(chuzhoe === undefined && z.dataset.gorit === 2 && z.vsp === 2 && z.style.opacity === 1 && polozheno.length === 1 && !D.svob.vecher.vid.sled, `знак вспыхнул на каждое дело закона (${z.vsp} из 2), на чужое событие молчал; кроме знака на экран ничего не легло (${polozheno.length})`, sp); }
  // закон виден формой планеты (круг 22.12, пятый): часы подаёт проверка, настенных нет. Лист тела: размер 2 × 2, поворот 0 — «обычная» форма
  { const list = () => ({ scale: { x: 2, y: 2, setScalar(v) { this.x = this.y = v; } }, rotation: { z: 0 }, visible: true }), telo = () => ({ oreol: list(), disk: list(), obod: list() }), listy = v => [v.oreol, v.disk, v.obod], krug = v => listy(v).every(m => m.scale.x === 2 && m.scale.y === 2 && m.rotation.z === 0);
    const T3 = { BufferGeometry: class { setAttribute(k, a) { this[k] = a; } }, Float32BufferAttribute: class { constructor(a) { this.a = a; } }, MeshBasicMaterial: class { constructor() { this.color = { setHex(h) { this.h = h; } }; } } }, Cf = D.svob.vecher.vid;
    const VF = sozdat({ V: () => D.svob.vecher }, { THREE: T3, mem: M, prof: 'f', chas: () => chas, sozdatKolodu, tx: k => k, ik: () => '' }), kadr = (v, d, t, c) => { for (const m of listy(v)) m.scale.x = m.scale.y = 2; VF.forma(v, d, t, c); return v; };
    const v0 = telo(), d0 = { id: 0 }, v1 = telo(), d1 = { id: 1 }; let tiho = true; for (let c = 0; c < 2; c += 0.05) tiho = tiho && krug(kadr(v0, d0, c, c)); nado(tiho, 'форма: без закона планета круглая, лист тела не тронут', sp);
    const szh = []; let c = 10; for (let i = 0; i < 12; i++, c += 0.04) { VF.sob({ tip: 'kleshchi', dom: 1, vlad: 1, g: 1, ux: 0, uy: 1, ex: 0, ey: -1 }); kadr(v1, d1, c, c); szh.push(v1.obod.scale.x); tiho = tiho && krug(kadr(v0, d0, c, c)); }
    const derzh = szh.slice(3), os = v1.obod.rotation.z, shir = v1.obod.scale.y; let kon = 0; for (; c < 10.5 + Cf.kleshchi.derzh_s + Cf.kleshchi.otdacha[2] + 0.1; c += 0.04) { kadr(v1, d1, c, c); kon++; }
    nado(Math.min(...szh) < 2 * (1 - Cf.kleshchi.sila[1] * 0.9) && shir > 2 && Math.abs(os - Math.PI / 2) < 1e-6 && Math.max(...derzh) - Math.min(...derzh) < 1e-9 && tiho, `форма «Клещей»: планета сплющена вдоль линии ударов (размер по оси ${Math.min(...szh).toFixed(2)} из 2, поперёк ${shir.toFixed(2)}, ось ${os.toFixed(2)} рад); 12 смыканий подряд — одно движение (дрожь ${(Math.max(...derzh) - Math.min(...derzh)).toFixed(3)}); соседняя планета не тронута`, sp);
    nado(kon > 5 && krug(v1), `форма «Клещей»: после возврата планета ровно круглая (${v1.obod.scale.x} × ${v1.obod.scale.y}, поворот ${v1.obod.rotation.z})`, sp);
    const v2 = telo(), d2 = { id: 2, vol: { do: 23 } }, raz = []; for (let t = 20; t < 23; t += 0.02) { kadr(v2, d2, t, t); raz.push(v2.obod.scale.x * v2.obod.scale.y); } const [r0, r1] = Cf.volosok.razmer, sr = i => (r0 + (r1 - r0) * i * 0.02 / 3) ** 2 * 4 * (1 - Cf.volosok.myato[0] ** 2), per = (a, b) => raz.filter((x, i) => i > a && i < b && (x - sr(i)) * (raz[i - 1] - sr(i - 1)) < 0).length, p1 = per(15, 75), p2 = per(90, 150), srd = (a, b) => raz.slice(a, b).reduce((q, x) => q + x, 0) / (b - a), taet = srd(100, 150) / srd(15, 65);
    nado(Math.max(...raz.slice(15)) < 4 * 0.7 && p2 > p1 * 1.5 && p1 > 0 && taet < 0.75, `форма «Волоска»: Ядро сдуто всё окно (площадь не больше ${Math.max(...raz.slice(15)).toFixed(2)} из 4) и дышит чаще к концу: ${p1} → ${p2} переходов; к концу окна тает до ${Math.round(taet * 100)} % начальной площади`, sp);
    delete d2.vol; let nad = 0, n = 0; for (let t = 23; t < 23 + Cf.volosok.nadul[2] + 0.1; t += 0.02, n++) { kadr(v2, d2, t, t); nad = Math.max(nad, v2.obod.scale.x); } nado(nad > 2.05 && krug(v2), `форма «Волоска»: окно кончилось — Ядро надулось с перелётом (${nad.toFixed(2)} из 2) и встало ровно круглым`, sp);
    const q = { k: { cx: 1, cy: -2, r: 0.5, mest: 1 }, m: [list(), list(), list()] }, q0 = { k: { cx: 3, cy: 3, r: 0.5 }, m: [list(), list(), list()] }; VF.kamen(q, 0x21d4fd); VF.kamen(q0, null); const P = q.m[0].geometry ? q.m[0].geometry.position.a : [], rr = []; for (let i = 3; i < P.length; i += 9) rr.push(Math.hypot(P[i], P[i + 1]));
    VF.sob({ tip: 'mest', chto: 'kamen', x: 1, y: -2, vlad: 1 }); let bum = 0, verh = 0; for (let t = 30; t < 30 + Cf.mest.pad[1] + Cf.mest.otskok[3] + 0.1; t += 0.02) { if (VF.kamenKadr(q, t)) bum++; verh = Math.max(verh, q.m[0].scale.x); VF.kamenKadr(q0, t); }
    nado(rr.length >= 5 && Math.max(...rr) - Math.min(...rr) > 0.05 && q.m[0].material.color.h === 0x21d4fd && !q.m[1].visible && !q0.m[0].geometry && q0.m[1].visible, `форма «Мести»: камень проигравшего неровный (углов ${rr.length}, радиусы ${Math.min(...rr).toFixed(2)}–${Math.max(...rr).toFixed(2)}) и цвета хозяина; камень поля остался кругом`, sp);
    nado(verh > 2 && bum === 1 && q.m[0].scale.x === 1 && q0.m[0].scale.x === 2, `форма «Мести»: камень падает с размера ${verh.toFixed(2)}, один удар о поле (${bum}), встал ровно в свой размер (${q.m[0].scale.x}); камень поля не тронут`, sp); }
}
const KOD = fs.readFileSync(path.join(DIR, 'vecher.js'), 'utf8'), LOMF = 'return k === 1 && !s && !my ? null :';
await modul(KOD, plokho);
if (!process.env.BEZ_SAMO) { if (!KOD.includes(LOM)) nado(false, 'в vecher.js нет строки смены закона — самопроверку надо обновить'); else { const sp = []; await modul(KOD.replace(LOM, 'smenit() { return true; },'), sp); nado(sp.length > 0, `самопроверка: сломанная смена закона даёт красное (${sp.length} провал)`); } }
if (!process.env.BEZ_SAMO) { if (!KOD.includes(LOMF)) nado(false, 'в vecher.js нет строки формы планеты — самопроверку надо обновить'); else { const sp = []; await modul(KOD.replace(LOMF, 'return true ? null :'), sp); nado(sp.filter(t => t.startsWith('форма')).length >= 3, `самопроверка: закон, который не меняет форму планеты, даёт красное (${sp.filter(t => t.startsWith('форма')).length} провала)`); } }

// ---- часть 2: браузер, бой с компьютером
const pw = await import(process.env.PW || path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
let srv = null, URL0 = process.argv[2];
if (!URL0) { const PROBY = path.join(KOREN, 'proby'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
  srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`; }
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), osh = [];
const VOL = D.svob.vecher.koloda.findIndex(z => z.k === 'sv_volosok');
{ // дирижёр соперника не шлёт событий с именем закона вечера: иначе знак закона горит, хотя закон не сработал (22.12, красный CI PR 2197)
  const ev = new Set(D.svob.vecher.koloda.map(z => z.ev)), spor = t => [...t.matchAll(/tip: '(\w+)'/g)].map(m => m[1]).filter(q => ev.has(q)), t = fs.readFileSync(new URL('./dirizher.js', import.meta.url), 'utf8');
  nado(t.includes("tip: 'natisk'") && !spor(t).length, `события дирижёра не носят имён законов вечера: спорят ${spor(t).length}`);
  nado(spor(t.replace("tip: 'natisk'", "tip: 'volosok'")).length === 1, 'самопроверка: прежнее имя события даёт красное'); }
async function boj(partij, karta) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' })).newPage(); p.on('pageerror', e => osh.push(e.message));
  const zap = { neon_prolet: 1, neon_blok: { blok: 1, uroven: 1, proigr: 0, vBloke: 0, boss: 0 } /* уровень без своего закона боя: закон вечера встаёт только на такие */, neon_partij: partij, neon_sv_znachki: { korzina: 1, korobok: 1, katushka: 1 }, ...(karta != null ? { neon_vecher_k: { n: karta, sygr: 0, sm: false, t: Date.now() } } : {}) };
  await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zap);
  await p.goto(URL0 + '?test=1'); await p.waitForFunction(() => window.__neon && window.__sv && window.__vecher && document.querySelector('#menu.on'), null, { timeout: 30000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 30); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t >= 1, null, { timeout: 30000 }); await p.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)))); /* кадр боя прошёл: знак закона, если он есть, уже стоит */
  return p; }
const znak = p => p.evaluate(() => { const e = document.querySelector('.sv.vch'), P = window.__neon.P; return e ? { k: e.dataset.zakon, op: +getComputedStyle(e).opacity, ser: getComputedStyle(e).filter.includes('grayscale'), svet: getComputedStyle(e).filter.includes('drop-shadow'), vk: !!(P.svob[e.dataset.zakon.slice(3)] || {}).vkl, sc: getComputedStyle(e).scale === 'none' ? '1' : getComputedStyle(e).scale, sr: window.__vecher.konec()[1], x: Math.round(e.getBoundingClientRect().left) } : null; });
const pokoj = p => p.waitForFunction(() => { const e = document.querySelector('.sv.vch'); return e && e.getAnimations().every(a => a.playState === 'finished'); }, null, { timeout: 30000 }).then(() => true, () => false); // знак стоит спокойно: появление, вспышка и смена яркости доиграны
{ const p = await boj(5, null), z = await znak(p); nado(!z, `в первых 10 боях закона вечера нет (бой 6): ${JSON.stringify(z)}`); await p.close(); }
const p = await boj(50, VOL); await pokoj(p); const z0 = await znak(p);
nado(z0 && z0.k === 'sv_volosok' && z0.vk && z0.op < 0.6 && z0.ser && !z0.svet && z0.x > 300, `бой 51: знак «Волоска» в покое тусклый, серый и без свечения, стоит у полосы сил, закон включён: ${JSON.stringify(z0)}`);
// миг срабатывания ловим в самой странице, на событии боя: что стало со знаком
await p.evaluate(() => { const V = window.__vecher, f = V.sob; window.__mig = null; V.sob = function (e) { const S = window.__neon.S, n = V.konec() && V.konec()[1]; f.call(V, e); if (!window.__mig && V.konec() && V.konec()[1] > n) { const el = document.querySelector('.sv.vch'), r = el.getBoundingClientRect(), d = S.doma[e.dom]; window.__mig = { dom: e.dom, hq: !!d && d.tip === 'hq', gorit: el.dataset.gorit, op: el.style.opacity, x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), W: innerWidth }; setTimeout(() => { if (!window.__neon.S.itog) window.__neon.konec(2); }, 0); /* сразу поражение: «Волосок» сам решил бы бой за секунды, а дальше нужен экран поражения */ } }; });
const t0 = Date.now(); let mig = null; // рука игрока бьёт в Ядро компьютера: первый пробой Ядра (чьего угодно) — «Волосок» срабатывает
while (!mig && Date.now() - t0 < 90000) { if (await p.evaluate(() => !!window.__neon.S.itog)) break;
  const xy = await p.evaluate(() => { const S = window.__neon.S, m = S.doma.filter(d => d.vlad === 1).sort((a, b) => b.n - a.n)[0], c = S.doma.find(d => d.tip === 'hq' && d.vlad === 2); return m && c ? [window.__sv.vEkran(m.x, m.y), window.__sv.vEkran(c.x, c.y)] : null; });
  if (xy) { await p.mouse.move(...xy[0]); await p.mouse.down(); await p.mouse.move(...xy[1], { steps: 4 }); await p.mouse.up(); } mig = await p.waitForFunction(() => window.__mig, null, { timeout: 1200 }).then(h => h.jsonValue(), () => null); }
mig ||= await p.evaluate(() => window.__mig); /* закон сработал между ожиданием и проверкой итога: запись уже на странице, а цикл вышел по итогу (два красных CI 23.12) */
nado(mig && mig.hq, `закон сработал на Ядре (планета ${mig && mig.dom})`);
nado(mig && mig.gorit === '1' && mig.op === '1' && mig.x > mig.W - 60 && mig.y < 60, `в тот же миг знак загорелся на своём месте у полосы сил и поле не закрывает (место ${mig && mig.x};${mig && mig.y})`);
if (mig) { nado(await pokoj(p), 'вспышка знака доиграла'); const z = await znak(p); nado(z && z.op > 0.9 && !z.ser && z.svet && +z.sc === 1 && z.x === z0.x, `знак горит на месте цветом закона и светится: яркость ${z && z.op} (в покое ${z0.op}), серый ${z && z.ser}, свечение ${z && z.svet}, масштаб ${z && z.sc}, место ${z && z.x} (было ${z0.x})`);
 }
await p.evaluate(() => { if (!window.__neon.S.itog) window.__neon.konec(2); }); /* закон не сработал за 90 с — итог всё равно проверяем */ await p.waitForFunction(() => window.__neon.S.itog && document.querySelector('.vchi'), null, { timeout: 30000 }).catch(() => {});
const it = await p.evaluate(() => ({ imya: [...document.querySelectorAll('.vchi')].map(e => e.textContent.trim()).join(' | '), sm: !!document.querySelector('.vzsm'), itog: window.__neon.S.itog })); let z2 = null;
if (it.itog === 2) { nado(/Волосок · ещё боёв: \d/.test(it.imya) && it.sm, `итог поражения: имя закона «${it.imya}», «Сменить закон» ${it.sm}`);
  await p.evaluate(() => document.querySelector('.vzsm').click()); await p.click('#esche'); await p.waitForTimeout(1500); await p.mouse.click(195, 30); await p.waitForFunction(() => window.__neon.S && !window.__neon.S.itog && window.__neon.S.t >= 1 && document.querySelector('.sv.vch'), null, { timeout: 30000 }).catch(() => {});
  z2 = await znak(p); nado(z2 && z2.k !== 'sv_volosok' && z2.vk, `после смены следующий бой с другим законом: «${z2 && z2.k}», включён ${z2 && z2.vk}`); }
else nado(/Волосок/.test(it.imya), `итог победы: имя закона «${it.imya}» (бой выигран рукой — смену не проверить)`);
// узел-урок и продолженная партия — без закона: та же страница, тот же вызов новой партии; обычный узел рядом закон даёт (иначе проверка ничего бы не значила)
{ const r = await p.evaluate(K => { const zak = () => K.filter(k => (window.__neon.P.svob[k.slice(3)] || {}).vkl).join(), tek = () => !!window.__vecher.tek() || !!document.querySelector('.sv.vch'), nov = pov => window.__neon.novaya({ semya: 7, ur: 0, ...pov }), uz = Object.keys(window.__neon.D.uroki.uzly).map(Number), o = {}; /* window.__neon после каждой новой партии новый */
    nov({ urBlk: { blok: 2, uroven: 3, boss: 0 } }); o.obych = [zak()]; nov({ urBlk: { blok: 1, uroven: 3, boss: 0 } }); o.svoj = [zak(), tek()]; nov({ stupen: uz[1] }); o.urok = [!!window.__neon.P.urok, zak(), tek()]; const S = window.__neon.S; nov({ urBlk: { blok: 2, uroven: 3, boss: 0 }, sohrS: S }); o.sohr = [window.__neon.S === S, zak(), tek()]; return o; }, ['sv_poroh', ...D.svob.vecher.koloda.map(z => z.k)]);
  nado(z2 && r.obych[0] === z2.k, `уровень без своего закона: закон вечера один («${r.obych[0]}»)`); nado(r.svoj[0] === 'sv_poroh' && !r.svoj[1], `уровень похода со своим законом боя (1.4, «Порох») второго закона не получает: законов «${r.svoj[0]}», знак ${r.svoj[1]}`);
  nado(r.urok[0] && !r.urok[1] && !r.urok[2], `узел-урок идёт без закона: урок ${r.urok[0]}, законов «${r.urok[1]}», знак ${r.urok[2]}`); nado(r.sohr[0] && !r.sohr[1] && !r.sohr[2], `продолженная после выхода партия идёт без закона: поле то же ${r.sohr[0]}, законов «${r.sohr[1]}», знак ${r.sohr[2]}`); }
// бой кончился раньше первого кадра (сдача в первый миг): знака закона ещё нет, а итог обязан показаться
{ const r = await p.evaluate(K => { window.__neon.novaya({ semya: 7, ur: 0, urBlk: { blok: 1, uroven: 1, boss: 0 } }); document.querySelector('#konec').className = ''; const zak = K.filter(k => (window.__neon.P.svob[k.slice(3)] || {}).vkl).join(); return { zak, t: window.__neon.S.t, da: window.__neon.konec(2) }; }, D.svob.vecher.koloda.map(z => z.k));
  const it = await p.waitForFunction(() => document.querySelector('#konec.on'), null, { timeout: 10000 }).then(() => true, () => false); nado(r.zak && r.da && it, `бой с законом «${r.zak}» кончился в первый миг (${r.t} с): итог показан ${it}`); }
nado(osh.length === 0, `ошибок страниц нет${osh.length ? ': ' + osh.slice(0, 3).join(' / ') : ''}`);
await b.close(); if (srv) srv.close();
console.log(`ПАСПОРТ: заказано — модуль (бои с компьютером ${N + 1}, дуэли ${N + 1}), браузер: бой 6 и бой 51 с «Волоском», итог, смена; вышло — закон сработал на планете ${mig ? mig.dom : '—'}, провалов ${plokho.length}; ${Math.round((Date.now() - t00) / 1000)} с`);
console.log(plokho.length ? `svob_vecher: ПРОВАЛ (${plokho.length})` : 'svob_vecher: ок');
process.exit(plokho.length ? 1 : 0);
