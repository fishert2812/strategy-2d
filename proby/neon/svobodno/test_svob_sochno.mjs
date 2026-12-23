// Сторож «Сочного залпа» (sochno.js, neon.json → svob.sochno): ответ тела говорит правду о бое. Без браузера, тело и события настоящие.
// АРИЗ: design/neon_svobodno/sochno_2312/ariz_sochno.md. Самопроверка: на испорченных числах каждая проверка обязана дать красное.
import { readFileSync } from 'node:fs'; import * as THREE from '../../zaplyv/three.module.min.js'; import { sozdat } from './sochno.js'; import { kodMain } from './kod_main.mjs';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url), 'utf8')), DT = 1 / 60;
const list = () => new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true }));
function boj(Z, vkl = true) { // поле: моя планета 0, чужая 1 справа от неё; часы идут по кадру
  const P = { svob: { ...RAW.svob, sochno: Z }, voin: RAW.voin, doma: RAW.doma }, S = { t: 5, voiny: [], doma: [{ id: 0, x: 0, y: 0, vlad: 1, n: 40, tip: 'korzina' }, { id: 1, x: 4, y: 0, vlad: 2, n: 8, tip: 'korzina' }] };
  const T = sozdat({ Z: () => vkl ? Z : null, S: () => S, P: () => P, radius: () => 1, CV: [0x8888aa, 0x22ddff, 0xff3377], teni: { blik() {} }, AC: () => null, zhest: () => null }), v = S.doma.map(() => ({ disk: list(), obod: list(), oreol: list(), znak: list(), tolchok: 0 }));
  const kadr = (n = 1) => { for (let i = 0; i < n; i++) { S.t += DT; T.kadr(DT, DT); S.doma.forEach((d, j) => { const q = v[j]; for (const l of [q.disk, q.obod, q.oreol, q.znak]) { l.position.set(d.x, d.y, 0); l.scale.set(1, 1, 1); } q.disk.material.color.setHex(0x8888aa); T.telo(q, d, 1); }); } };
  const ev = e => T.sob({ iz: 0, x: 3, y: 0, vlad: 1, ...e }, S.doma[e.dom]); kadr(2); return { S, T, v, kadr, ev, r: (id, ug) => T.mash(S.doma[id], ug) };
}
const zalp = (Z, n) => { const b = boj(Z); b.T.vystrel(b.S.doma[0], { x: 4, y: 0 }, n, 40, 0); let m = 0; for (let i = 0; i < 12; i++) { b.kadr(); m = Math.min(m, b.v[0].disk.position.x); } return -m; };
function vzyat(Z, ostatok) { // 8 искр снимают гарнизон, дальше остаток залпа садится во взятую
  const b = boj(Z), d = b.S.doma[1]; for (let i = 7; i >= 0; i--) { b.ev({ tip: 'udar', dom: 1, ost: i, ur: 1 }); b.kadr(); } d.vlad = 1; b.ev({ tip: 'zahvat', dom: 1, byl: 2, ur: 1 }); let pik = 0; for (let i = 0; i < 4; i++) { b.kadr(); pik = Math.max(pik, b.r(1)); }
  let nal = 0; for (let i = 0; i < 30; i++) { if (i < ostatok) b.ev({ tip: 'podmoga', dom: 1 }); b.kadr(); if (i > 24) nal = Math.max(nal, b.r(1)); } b.kadr(90); return { pik, nal, pokoj: b.r(1), schet: b.T.vid().nalito }; }
const PROV = {
  'сильный залп отбрасывает планету дальше слабого': Z => zalp(Z, 30) > zalp(Z, 3) * 2 && zalp(Z, 3) > 0.01,
  'искра вминает тот край, куда вошла': Z => { const b = boj(Z); b.ev({ tip: 'udar', dom: 1, ost: 7, ur: 1 }); b.kadr(); return b.r(1, Math.PI) < b.r(1, 0) - 0.1 && b.r(1, Math.PI) + b.r(1, 0) < b.r(1, Math.PI / 2) + b.r(1, -Math.PI / 2) - 0.1; },
  'взятая планета в первые 4 кадра больше прежней': Z => vzyat(Z, 0).pik > 1.08,
  'остаток залпа наливает: 28 искр заметнее, чем ни одной': Z => { const m = vzyat(Z, 0), q = vzyat(Z, 28); return m.schet === 0 && q.schet === 28 && q.nal > m.nal + 0.15; },
  'после взятия планета возвращается к своему размеру': Z => Math.abs(vzyat(Z, 28).pokoj - 1) < 0.02,
};
const PORCHA = [z => { z.zalp.otdacha = [0.1, 0.1]; }, z => { z.udar.vmyat = 0; }, z => { z.raskryt.rost = [0, 0]; }, z => { z.naliv.rost = 0; }, z => { z.naliv.spad_s = 99; }];
const chist = () => structuredClone(RAW.svob.sochno), bed = []; let i = 0;
for (const k in PROV) { if (!PROV[k](chist())) bed.push(k); const z = chist(); PORCHA[i++](z); if (PROV[k](z)) bed.push('самопроверка не покраснела: ' + k); }
{ const b = boj(chist()); b.kadr(20); if (b.r(1, 1) !== 1 || b.r(0) !== 1) bed.push('ничего не случилось, а планета шевельнулась'); }
{ const b = boj(chist(), false); b.T.vystrel(b.S.doma[0], { x: 4, y: 0 }, 30, 40, 0); b.ev({ tip: 'udar', dom: 1, ost: 7, ur: 1 }); b.kadr(3); if (b.r(1, Math.PI) !== 1 || b.T.tiho('ekran') || b.v[0].disk.position.x !== 0) bed.push('галочка снята, а тело отвечает'); }
{ const M = kodMain(); for (const q of ['SOCH.sob(', 'SOCH.vystrel(', 'SOCH.telo(', 'SOCH.kadr(', 'SOCH.nalil(']) if (!M.includes(q)) bed.push('main.js не зовёт ' + q); }
console.log(`ПАСПОРТ: заказано проверок ${Object.keys(PROV).length} и столько же поломок; вышло ${i}; полный залп ${zalp(chist(), 30).toFixed(2)} радиуса, слабый ${zalp(chist(), 3).toFixed(2)}; размер после взятия без остатка ${vzyat(chist(), 0).nal.toFixed(2)}, с остатком 28 искр ${vzyat(chist(), 28).nal.toFixed(2)}`);
console.log(bed.length ? 'svob_sochno: ПЛОХО — ' + bed.join('; ') : 'svob_sochno: ок'); process.exit(bed.length ? 1 : 0);
