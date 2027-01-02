// Сторож копии «Свободный выстрел» вдвоём по сети: ход несёт точку выстрела (x, y, cel), обе стороны считают одну партию.
// Без браузера: хозяин и друг — две копии onlajn.js в одном процессе; связь — вкладочная (?svyaz=vkladki) на поддельном
// BroadcastChannel с задержкой дороги 40–160 мс (порядок писем сохраняется, как у ящика); время — поддельные часы.
// Каждый стреляет ≥10 раз, часть — в пустое место (отскок, портал, камень, мимо). Конец: поля сторон на общих тактах совпадают.
// Ещё: камни и порталы у обоих одни; у друга поле повёрнуто вместе с камнями, порталами и ветром (луч прицела = путь в партии);
// порченое поле друга чинит снимок хозяина, и дальше партии идут шаг в шаг (снимок хранит поля летящей искры).
// Самопроверка: старый ход без точки и снимок без направления искры — сторож обязан покраснеть.
// node proby/neon/svobodno/test_svob_set.mjs — секунды.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, luch } from './sim.js';
import { primenit } from './opyty.js';

const D = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))); D.versiya = 1; D.karty = JSON.parse(readFileSync(new URL('./karty.json', import.meta.url))); // поля двоим — случайные карты (polya_dvoih.js), как даёт main.js
const sl = s => () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
let R = sl(1);

// ── поддельный мир браузера: часы, таймеры, связь, хранилище, страница ──
let CH = 0, tid = 0, tajmery = [], kanaly = [], pisma = []; // pisma — все письма партии: формат хода
globalThis.setTimeout = (f, ms = 0, ...a) => { const id = ++tid; tajmery.push({ id, t: CH + (+ms || 0), f: () => f(...a) }); return id; };
globalThis.setInterval = (f, ms = 0) => { const id = ++tid; tajmery.push({ id, t: CH + Math.max(1, +ms || 0), f, per: Math.max(1, +ms || 0) }); return id; };
globalThis.clearTimeout = globalThis.clearInterval = id => { const i = tajmery.findIndex(q => q.id === id); if (i >= 0) tajmery.splice(i, 1); };
Object.defineProperty(globalThis, 'performance', { value: { now: () => CH }, configurable: true, writable: true });
Object.defineProperty(globalThis, 'crypto', { value: { getRandomValues: a => { for (let i = 0; i < a.length; i++) a[i] = (R() * 4294967296) >>> 0; return a; } }, configurable: true, writable: true });
const idtiDo = t => { for (;;) { let q = null; for (const z of tajmery) if (z.t <= t && (!q || z.t < q.t)) q = z; if (!q) break; CH = q.t; if (q.per) q.t += q.per; else tajmery.splice(tajmery.indexOf(q), 1); q.f(); } CH = t; };
globalThis.BroadcastChannel = class { constructor(n) { this.n = n; this.posl = 0; kanaly.push(this); }
  postMessage(d) { const t = Math.max(this.posl, CH + 40 + R() * 120), m = structuredClone(d); this.posl = t; if (d && d.m) pisma.push(d.m); for (const k of kanaly) if (k !== this && k.n === this.n && !k.zakryt) setTimeout(() => { if (!k.zakryt && k.onmessage) k.onmessage({ data: m }); }, t - CH); }
  close() { this.zakryt = true; } };
const LS = {}; Object.defineProperties(LS, { getItem: { value: k => (k in LS ? LS[k] : null) }, setItem: { value: (k, v) => { LS[k] = String(v); } }, removeItem: { value: k => { delete LS[k]; } } });
const el = () => { const e = { textContent: '', innerHTML: '', className: '', dataset: {}, style: {}, sl: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, addEventListener(t, f) { (e.sl[t] = e.sl[t] || []).push(f); }, removeEventListener() {},
  querySelector: () => null, querySelectorAll: () => [], insertAdjacentHTML() {}, appendChild: x => x, prepend() {}, remove() {}, replaceWith() {}, focus() {}, blur() {}, setAttribute() {}, closest: () => null }; return e; };
Object.assign(globalThis, { localStorage: LS, sessionStorage: LS, location: { search: '?svyaz=vkladki&zamok=0', origin: 'http://test', pathname: '/neon/svobodno/' }, history: { pushState() {}, replaceState() {} }, innerWidth: 390,
  addEventListener() {}, removeEventListener() {}, window: { addEventListener() {}, removeEventListener() {} }, document: { body: el(), documentElement: el(), head: { append() {} }, hidden: false, createElement: el, getElementById: el, addEventListener() {}, querySelectorAll: () => [], querySelector: () => null } });
const { sozdat } = await import('./onlajn.js');

// Игрок: onlajn.js и то, что ему даёт main.js. Партия — по правилам sim.js на числах primenit (как novaya вдвоём).
// zhurnal — ходы, что легли в точно известное поле Kc: такт → [кто, откуда, точка]; otp — отпечаток Kc на каждом такте.
function igrok(svob, profil) {
  location.search = '?svyaz=vkladki&zamok=0&most=0&profil=' + profil; /* без замка: тест сам читает письма комнаты (pisma — формат хода), а часы поддельные — шифр браузера их не ждёт */ /* мосту нужен экран, его держит test_svob_most; здесь сверяем само поле */ // у каждого телефона своя память: без профиля друг открыл бы «свою же» ссылку и стал хозяином
  const $c = {}, $ = id => $c[id] || ($c[id] = el()), I = { L: [], zhurnal: new Map(), otp: new Map() }; let S = null, P = null;
  I.ON = sozdat({ D, $, shag(S_, P_, dt) { shag(S_, P_, dt); const s = I.sost(); if (S_ === s.K) I.otp.set(s.tc, fp(S_)); }, novaya(pov) { if (!pov) return; P = primenit(D, pov.onlajn); S = novayaPartiya(P, pov.semya, pov.ur); }, menu() {}, vShtorke: () => false, S: () => S, P: () => P,
    OT: { z: (...a) => I.L.push(a.join(' ')), spisok: () => I.L }, otchet() {}, obnovit() {}, vPx: () => [0, 0], svob: () => svob,
    poslat(S_, P_, iz, v, vt, tk) { const kto = S_.doma[iz] && S_.doma[iz].vlad, r = poslat(S_, P_, iz, v, vt, tk); const s = I.sost(); if (S_ === s.K && r) I.zhurnal.set(s.tc + '/' + kto + '/' + iz, { tc: s.tc, kto, iz, tk: tk ? [tk.x, tk.y, tk.cel] : null, dom: S_.doma[iz].ochered.at(-1).v }); return r; } });
  I.sost = window.__onlajn.sost; I.LB = window.__onlajn.LB; I.P = () => P; I.$ = $; return I;
}
const fp = S => S.doma.map(d => d.vlad + ':' + d.n.toFixed(4) + ':' + d.ochered.length).join(' ') + ' | ' + S.voiny.length + ' ' + S.voiny.reduce((s, w) => s + w.x + w.y, 0).toFixed(4);
const pustoe = (V, P, iz) => { const C = P.pole; for (let i = 0; i < 60; i++) { const x = (R() * 2 - 1) * (C.shir / 2 - 0.3), y = (R() * 2 - 1) * (C.vys / 2 - 0.6); if (Math.hypot(x - iz.x, y - iz.y) > 1.5 && V.doma.every(d => Math.hypot(d.x - x, d.y - y) > P.svob.magnit + 0.4)) return { x, y, cel: -1 }; } return null; };

// Одна партия вдвоём. bez — галочка svob выключена (ход старого вида, партия как раньше); staryj — старый ход без точки (вдвоём целит сама, пустое место не стреляет); lomSnimok — снимок хозяина без направления искры.
function partiya({ bez = false, staryj = false, lomSnimok = false, semya = 1 } = {}) {
  R = sl(semya); CH = 0; tajmery = []; for (const k of kanaly) k.zakryt = true; kanaly = []; pisma = []; for (const k of Object.keys(LS)) delete LS[k];
  const js = JSON.stringify; if (lomSnimok) JSON.stringify = (v, r, s) => r && v && v.doma ? js(v, (k, x) => (k === 'ux' || k === 'uy' ? undefined : r(k, x)), s) : js(v, r, s);
  const A = igrok(!bez, 'a'), B = igrok(!bez, 'b'), bed = [], nado = (u, t) => { if (!u) bed.push(t); }, M = { 1: 1, 2: -1 };
  // Встреча на экране «Вдвоём» (dvoih.js): хозяин ждёт по ссылке, друг входит по коду, память пары сверена — оба «готовы». Самих кнопок тут нет, их жмёт test_svob_dvoe в двух вкладках.
  A.LB.snova('', null, ''); B.LB.vojti(A.sost().kod, null, ''); const vstrecha = () => { const V = A.LB.sost().V; if (V && V.byl && V.slito && V.L && !V.L.v && !(V.got.ya && V.got.drug)) V.got = { ya: 1, drug: 1 }; };
  const vystr = { 1: [], 2: [] }, popyt = { 1: 0, 2: 0 }, otpech = { 1: A.otp, 2: B.otp }, sob = {}; let porcha = -1, iL = 0, vPolete = 0, kadr = 0, raz0 = 0, sled = { 1: 0, 2: 1100 }, zerk = 0, zerkVse = 0, nachalo = false;
  while (CH < 200000) { idtiDo(CH + 1000 / 60); kadr++; if (!A.sost().igra) vstrecha();
    for (const [kto, X] of [[1, A], [2, B]]) { if (!X.sost().igra && !X.sost().itog) continue; const V = X.ON.shag(); for (const e of V.sob) sob[e.tip] = (sob[e.tip] || 0) + 1; }
    const a = A.sost(), b = B.sost(); if (!a.K || !b.K) continue;
    if (!nachalo && bez) { nachalo = true; nado(!A.P().svob && !B.P().svob && !a.K.kamni && !a.K.portaly, 'без галочки в партии вдвоём свободный выстрел'); }
    if (!nachalo) { nachalo = true; nado(!!A.P().svob && !!B.P().svob, 'свободный выстрел вдвоём не включился у обоих'); nado(js(a.K.kamni) === js(b.K.kamni) && js(a.K.portaly) === js(b.K.portaly) && (a.K.kamni.length + a.K.portaly.length) > 0, 'камни и порталы у сторон разные (или их нет)');
      nado(b.V.kamni.every((k, i) => k.cx === -b.K.kamni[i].cx && k.cy === -b.K.kamni[i].cy) && b.V.portaly.every((p, i) => p.x === -b.K.portaly[i].x && p.y === -b.K.portaly[i].y), 'у друга камни и порталы не повёрнуты вместе с полем'); }
    if (a.itog || a.K.itog) break; const T = a.K.t;
    if (T > 50 && porcha < 0 && !staryj && a.K.voiny.filter(w => bez || w.sv).length >= 5 && D.onlajn.snimok_tikov - a.tc % D.onlajn.snimok_tikov <= 10 && b.tc <= a.tc) { /* перед снимком хозяина и с искрами в полёте */ porcha = b.tc; vPolete = a.K.voiny.filter(w => bez || w.sv).length; raz0 = B.L.filter(l => l.startsWith('РАСХОЖДЕНИЕ')).length; iL = B.L.length; b.K.doma[0].n += 7; } // порча поля друга: снимок хозяина обязан её починить
    if (T > 66) break;
    for (const [kto, X] of [[1, A], [2, B]]) { if (T > 60 || CH < sled[kto] || !X.sost().kh || X.sost().kh < 30) continue; sled[kto] = CH + 2200;
      const s = X.sost(), V = s.V, P = X.P(), moi = V.doma.filter(d => d.vlad === 1 && Math.floor(d.n) >= 2).sort((p, q) => q.n - p.n); if (!moi.length) continue; const iz = moi[0];
      const pust = !bez && popyt[kto]++ % 3 === 2, ch = V.doma.filter(d => d.vlad !== 1).sort((p, q) => Math.hypot(p.x - iz.x, p.y - iz.y) - Math.hypot(q.x - iz.x, q.y - iz.y))[0];
      if (bez) { if (ch && X.ON.poslat(V, P, iz.id, ch.id)) vystr[kto].push({ iz: iz.id, tk: null, pust }); continue; }
      const tk = pust ? pustoe(V, P, iz) : ch && { x: ch.x, y: ch.y, cel: -1, dom: ch }; if (!tk) continue; tk.rb = P.svob.fokus.veer; /* широкий залп: перезарядка короче шага выстрелов (svob.perezaryad_veer) */
      const L = luch(V, P, iz, tk.x, tk.y, tk.cel), Lk = luch(s.Ks, P, s.Ks.doma[iz.id], M[kto] * tk.x, M[kto] * tk.y, tk.cel); zerkVse++; if (L.dom === Lk.dom && L.konec === Lk.konec) zerk++; // луч, что видит игрок, = путь на поле партии
      const n = staryj ? (tk.dom ? X.ON.poslat(V, P, iz.id, tk.dom.id) : 0) : X.ON.poslat(V, P, iz.id, -1, false, tk);
      if (n) vystr[kto].push({ iz: iz.id, tk: [(M[kto] * tk.x) || 0, (M[kto] * tk.y) || 0, tk.cel], pust, dom: L.dom }); }
  }
  JSON.stringify = js;
  // точка дошла: каждый выстрел лёг в точно известное поле обеих сторон ровно с той точкой (у друга — повёрнутой обратно)
  let doshlo = 0, vsego = 0; const zh = X => [...X.zhurnal.values()].sort((p, q) => p.tc - q.tc);
  for (const kto of [1, 2]) { nado(vystr[kto].length >= 10 && (bez || vystr[kto].filter(v => v.pust).length >= 3), `${kto === 1 ? 'хозяин' : 'друг'}: выстрелов ${vystr[kto].length}, в пустое место ${vystr[kto].filter(v => v.pust).length} (надо ≥10 и ≥3)`);
    for (const X of [A, B]) { const z = zh(X).filter(q => q.kto === kto); vystr[kto].forEach((v, i) => { vsego++; const q = z[i]; if (q && q.iz === v.iz && (v.tk ? q.tk && q.tk.every((c, j) => c === v.tk[j]) : q.tk === null)) doshlo++; }); } }
  nado(vsego > 0 && doshlo === vsego, `точка выстрела дошла до партии ${doshlo} из ${vsego}`);
  nado(js(zh(A).map(q => [q.tc, q.kto, q.iz, q.tk, q.dom])) === js(zh(B).map(q => [q.tc, q.kto, q.iz, q.tk, q.dom])), 'ходы в точно известном поле у сторон разные');
  if (bez) nado(!pisma.some(m => 'sv' in m || (m.c || []).some(h => h.length !== 3)), 'без галочки «старт» или ход несут новые поля'); else nado(zerkVse > 0 && zerk === zerkVse, `луч прицела на экране игрока и путь на поле партии разошлись: ${zerkVse - zerk} из ${zerkVse}`);
  // поля сторон на общих тактах (вне окна порчи) и в конце
  const pochinka = +((B.L.slice(iL).find(l => l.startsWith('РАСХОЖДЕНИЕ')) || '').match(/т(\d+)/) || [0, porcha + 150])[1]; // после такта снимка, что починил друга, поля обязаны совпасть
  let obshih = 0, raznyh = 0, konec = -1, maxIskr = 0; for (const [t, f] of otpech[1]) { const g = otpech[2].get(t); if (g == null) continue; if (porcha >= 0 && t >= porcha && t <= pochinka) continue; obshih++; if (g !== f) raznyh++; konec = Math.max(konec, t); maxIskr = Math.max(maxIskr, +f.split(' | ')[1].split(' ')[0]); }
  const rasx = B.L.filter(l => l.startsWith('РАСХОЖДЕНИЕ')).length;
  nado(obshih > 1000 && raznyh === 0, `поля сторон разошлись на ${raznyh} из ${obshih} общих тактов`);
  nado(raz0 === 0, `расхождений до порчи ${raz0}`); if (!staryj) nado(porcha >= 0 && rasx - raz0 === 1, `порченое поле друга: расхождений после порчи ${rasx - raz0} (надо ровно 1: снимок чинит и дальше шаг в шаг)`);
  const a = A.sost().K, kon = otpech[1].get(konec), ravny = kon != null && kon === otpech[2].get(konec); nado(ravny, 'в конце поля сторон разные');
  return { bed, ravny, maxIskr, vystr, sob, doshlo, vsego, obshih, raznyh, rasx, raz0, vPolete, zerk, zerkVse, t: a.t, konec, kon, planet: a.doma.length, iskr: kon ? +kon.split(' | ')[1].split(' ')[0] : -1, otkatov: [A.sost().otkatov, B.sost().otkatov] };
}

let oshibok = 0, shagov = 0; const ok = (u, t) => { shagov++; if (!u) { oshibok++; console.log('  ПРОВАЛ: ' + t); } };
const r = partiya({ semya: 7 }); for (const b of r.bed) ok(false, b); ok(r.bed.length === 0, 'честная партия вдвоём: есть провалы');
const p = (k => r.vystr[k].length + ' (пустое ' + r.vystr[k].filter(v => v.pust).length + ')');
console.log(`ПАСПОРТ: заказано 60 с партии вдвоём со свободным выстрелом, ≥10 выстрелов у каждого, часть в пустое место, порча поля друга на 50-й с; вышло: партия ${r.t.toFixed(1)} с, выстрелов хозяин ${p(1)}, друг ${p(2)}; ` +
  `точка дошла ${r.doshlo}/${r.vsego}; луч = путь ${r.zerk}/${r.zerkVse}; события отскок ${r.sob.otskok || 0}, портал ${r.sob.portal || 0}, камень ${r.sob.kamen || 0}, мимо ${r.sob.mimo || 0}; откатов ${r.otkatov.join('/')}; ` +
  `общих тактов ${r.obshih}, разных ${r.raznyh} (искр в полёте до ${r.maxIskr}); расхождений до порчи ${r.raz0}, после ${r.rasx - r.raz0} (искр в полёте при порче ${r.vPolete}); в конце (такт ${r.konec}) планет ${r.planet}, искр ${r.iskr}, поля ${r.ravny ? 'равны' : 'РАЗНЫЕ'}`);
ok(r.vPolete > 0, 'при порче не было летящих искр: снимок не проверен на полях искры');
// без галочки svob: ход старого вида [такт, откуда, куда], партия вдвоём как раньше
const r0 = partiya({ semya: 7, bez: true }); for (const b of r0.bed) ok(false, 'без галочки: ' + b); ok(r0.bed.length === 0, 'без галочки партия вдвоём: есть провалы');
console.log(`без галочки: партия ${r0.t.toFixed(1)} с, ходов ${r0.vystr[1].length}+${r0.vystr[2].length}, легли ${r0.doshlo}/${r0.vsego}, общих тактов ${r0.obshih}, разных ${r0.raznyh}, расхождений после порчи ${r0.rasx - r0.raz0}`);
// самопроверка 1: старый ход без точки — сторож обязан покраснеть
const s1 = partiya({ semya: 7, staryj: true }); ok(s1.bed.some(b => b.startsWith('точка выстрела')),'самопроверка: ход без точки, а сторож зелёный');
// самопроверка 2: снимок хозяина теряет направление искры — порченое поле друга не чинится честно
const s2 = partiya({ semya: 7, lomSnimok: true }); ok(s2.bed.some(b => b.startsWith('порченое') || b.startsWith('поля сторон')), 'самопроверка: снимок без ux/uy, а сторож зелёный');
if (process.env.PODROBNO) console.log(s1.bed, s1.t, s2.bed); console.log(`самопроверка: без точки — ${s1.bed.length} провал(ов); снимок без ux/uy — ${s2.bed.length} провал(ов), расхождений после порчи ${s2.rasx - s2.raz0}`);
console.log(oshibok ? `svob_set: ПРОВАЛОВ ${oshibok} из ${shagov}` : `svob_set: ок, проверок ${shagov}`); process.exit(oshibok ? 1 : 0);
