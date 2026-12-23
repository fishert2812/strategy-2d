// Сторож «Сочного залпа» (sochno.js, neon.json → svob.sochno): ответ тела говорит правду о бое. Без браузера, тело и события настоящие.
// АРИЗ: design/neon_svobodno/sochno_2312/ariz_sochno.md. Самопроверка: на испорченных числах каждая проверка обязана дать красное.
import { readFileSync } from 'node:fs'; import * as THREE from '../../zaplyv/three.module.min.js'; import { sozdat } from './sochno.js'; import { kodMain } from './kod_main.mjs';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url), 'utf8')), DT = 1 / 60;
const list = () => new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true }));
function boj(Z, vkl = true) { // поле: моя планета 0, чужая 1 справа от неё; часы идут по кадру
  const P = { svob: { ...RAW.svob, sochno: Z }, voin: RAW.voin, doma: RAW.doma }, S = { t: 5, voiny: [], doma: [{ id: 0, x: 0, y: 0, vlad: 1, n: 40, tip: 'korzina' }, { id: 1, x: 4, y: 0, vlad: 2, n: 8, tip: 'korzina' }] };
  const T = sozdat(THREE, { Z: () => vkl ? Z : null, S: () => S, P: () => P, radius: () => 1, CV: [0x8888aa, 0x22ddff, 0xff3377], teni: { blik() {} }, AC: () => null, zhest: () => null }), v = S.doma.map(() => ({ disk: list(), obod: list(), oreol: list(), znak: list(), tolchok: 0 }));
  const kadr = (n = 1) => { for (let i = 0; i < n; i++) { S.t += DT; T.kadr(DT, DT); S.doma.forEach((d, j) => { const q = v[j]; for (const l of [q.disk, q.obod, q.oreol, q.znak]) { l.position.set(d.x, d.y, 0); l.scale.set(1, 1, 1); } q.disk.material.color.setHex(0x8888aa); T.telo(q, d, 1); }); } };
  const ev = e => T.sob({ iz: 0, x: 3, y: 0, vlad: 1, ...e }, S.doma[e.dom]); kadr(2); return { S, T, v, kadr, ev, r: (id, ug) => T.mash(S.doma[id], ug) };
}
const zalp = (Z, n) => { const b = boj(Z); b.T.vystrel(b.S.doma[0], { x: 4, y: 0 }, n, 40, 0); let m = 0; for (let i = 0; i < 12; i++) { b.kadr(); m = Math.min(m, b.v[0].disk.position.x); } return -m; };
function vzyat(Z, ostatok) { // 8 искр снимают гарнизон, дальше остаток залпа садится во взятую
  const b = boj(Z), d = b.S.doma[1]; for (let i = 7; i >= 0; i--) { b.ev({ tip: 'udar', dom: 1, ost: i, ur: 1 }); b.kadr(); } d.vlad = 1; b.ev({ tip: 'zahvat', dom: 1, byl: 2, ur: 1 }); let pik = 0; for (let i = 0; i < 4; i++) { b.kadr(); pik = Math.max(pik, b.r(1)); }
  let nal = 0; for (let i = 0; i < 30; i++) { if (i < ostatok) b.ev({ tip: 'podmoga', dom: 1 }); b.kadr(); if (i > 24) nal = Math.max(nal, b.r(1)); } b.kadr(90); return { pik, nal, pokoj: b.r(1), schet: b.T.vid().nalito }; }
function put(Z, gde, opozd = 0) { // одна искра от планеты 0 к планете 1 на расстоянии gde: где она на вид в кадре рождения, пятится ли, на сколько врёт у цели
  const b = boj(Z), R = 1, m = new THREE.Object3D(), c = new THREE.Color(); b.S.doma[1].x = gde; let pred = -9, nazad = 0, start = 0, u_celi = 0; for (let x = 0.06; x <= gde - R; x += 0.05) { m.position.set(x, 0, 0); b.T.iskra({ sv: true, x, y: 0, ux: 1, uy: 0, izId: 0, id: 1 }, m, c, opozd); const q = m.position.x; if (pred < -8) start = q; nazad = Math.max(nazad, pred - q); pred = q; u_celi = q - x; }
  return { start, nazad, u_celi }; }
const PROV = {
  'первая искра видна у края в кадре отпускания, не пятится и у цели стоит на своём месте': Z => { const d = put(Z, 6), b = put(Z, 2.8); return d.start > 0.95 && d.nazad <= 0 && b.nazad <= 0 && Math.abs(d.u_celi) < 0.05 && Math.abs(b.u_celi) < 0.05 && put(Z, 6, 1).start < 0.1; },
  'сильный залп отбрасывает планету дальше слабого': Z => zalp(Z, 30) > zalp(Z, 3) * 2 && zalp(Z, 3) > 0.01,
  'искра вминает тот край, куда вошла': Z => { const b = boj(Z); b.ev({ tip: 'udar', dom: 1, ost: 7, ur: 1 }); b.kadr(); return b.r(1, Math.PI) < b.r(1, 0) - 0.1 && b.r(1, Math.PI) + b.r(1, 0) < b.r(1, Math.PI / 2) + b.r(1, -Math.PI / 2) - 0.1; },
  'взятая планета в первые 4 кадра больше прежней': Z => vzyat(Z, 0).pik > 1.08,
  'остаток залпа наливает: 28 искр заметнее, чем ни одной': Z => { const m = vzyat(Z, 0), q = vzyat(Z, 28); return m.schet === 0 && q.schet === 28 && q.nal > m.nal + 0.15; },
  'после взятия планета возвращается к своему размеру': Z => Math.abs(vzyat(Z, 28).pokoj - 1) < 0.02,
};
const PORCHA = [z => { z.vylet.pervye_s = 1e-9; z.vylet.put = 0.9; }, z => { z.zalp.otdacha = [0.1, 0.1]; }, z => { z.udar.vmyat = 0; }, z => { z.raskryt.rost = [0, 0]; }, z => { z.naliv.rost = 0; }, z => { z.naliv.spad_s = 99; }];
const chist = () => structuredClone(RAW.svob.sochno), bed = []; let i = 0;
for (const k in PROV) { if (!PROV[k](chist())) bed.push(k); const z = chist(); PORCHA[i++](z); if (PROV[k](z)) bed.push('самопроверка не покраснела: ' + k); }
{ const dol = itog => { const b = boj(chist()), w = { sv: true, x: 1.5, y: 0, ux: 1, uy: 0, izId: 0, id: 7, sk: 2.4, vlad: 1, cel: 1 }, m = new THREE.Object3D(), c = new THREE.Color(); b.S.itog = itog; b.kadr(12); m.position.set(1.5, 0, 0); b.T.iskra(w, m, c, 1); const x = m.position.x; b.kadr(60); m.scale.set(1, 1, 1); b.T.iskra(w, m, c, 1); b.kadr(); return { x, ushla: m.scale.x === 0, vmyata: b.r(1, Math.PI) < b.r(1, 0) - 0.05, n: b.S.doma[1].n }; }, a = dol(1), z = dol(null); // бой решён: искра долетает и вминает планету, гарнизон прежний; пока бой идёт, искру двигает только sim.js
  if (!(a.x > 1.8 && a.ushla && a.vmyata && a.n === 8)) bed.push('после победы искра висит'); if (z.x !== 1.5 || z.ushla) bed.push('искра уходит со своего места посреди боя'); }
{ const b = boj(chist()); b.kadr(20); if (b.r(1, 1) !== 1 || b.r(0) !== 1) bed.push('ничего не случилось, а планета шевельнулась'); }
{ const b = boj(chist(), false); b.T.vystrel(b.S.doma[0], { x: 4, y: 0 }, 30, 40, 0); b.ev({ tip: 'udar', dom: 1, ost: 7, ur: 1 }); b.kadr(3); if (b.r(1, Math.PI) !== 1 || b.T.tiho('ekran') || b.v[0].disk.position.x !== 0) bed.push('галочка снята, а тело отвечает'); }
{ const M = kodMain(); for (const q of ['SOCH.sob(', 'SOCH.vystrel(', 'SOCH.telo(', 'SOCH.kadr(', 'SOCH.nalil(']) if (!M.includes(q)) bed.push('main.js не зовёт ' + q); }
console.log(`ПАСПОРТ: заказано проверок ${Object.keys(PROV).length} и столько же поломок; вышло ${i}; полный залп ${zalp(chist(), 30).toFixed(2)} радиуса, слабый ${zalp(chist(), 3).toFixed(2)}; первая искра на вид в ${put(chist(), 6).start.toFixed(2)} радиуса от середины; размер после взятия без остатка ${vzyat(chist(), 0).nal.toFixed(2)}, с остатком 28 искр ${vzyat(chist(), 28).nal.toFixed(2)}`);
console.log(bed.length ? 'svob_sochno: ПЛОХО — ' + bed.join('; ') : 'svob_sochno: ок'); process.exit(bed.length ? 1 : 0);
