// Сторож полей «Вдвоём» пробы «Свободный выстрел» (polya_vdvoem.json; Роман 16.12: «какие-то карты… пощупать… на вечер»).
// Поле честное: планеты, камни, порталы и зеркала переходят сами в себя при повороте (x, y) → (−x, −y), силы сторон равны;
// планеты не налезают друг на друга и не выходят за поле; камни и порталы стоят по правилам авторских полей (test_svob_polya → bedy).
// Правила боя поля не меняют. node proby/neon/svobodno/test_svob_vdvoem.mjs — без браузера. Самопроверка: сдвинутая планета и камень на планете дают красное.
import { readFileSync } from 'node:fs';
import { novayaPartiya, rPop, luch } from './sim.js';
import { vybrat, primenit } from './opyty.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), PL = JSON.parse(readFileSync(new URL('./polya_vdvoem.json', import.meta.url)));
const MAIN = readFileSync(new URL('./main.js', import.meta.url), 'utf8'), ONL = readFileSync(new URL('./onlajn.js', import.meta.url), 'utf8');
let oshibok = 0, shagov = 0; const ok = (da, t) => { shagov++; if (!da) { oshibok++; console.log('  ПРОВАЛ:', t); } };
const partiya = (pole, semya = 1) => { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, { svob: 'vkl' }, null)); P.ur = { doma: pole.doma, chervo: null }; P.svUr = pole.sv; return { P, S: novayaPartiya(P, semya, 0) }; };
const bl = (a, b) => Math.abs(a - b) < 1e-6;
function bedy(pole, semya) { const { P, S } = partiya(pole, semya), out = [], D = S.doma, K = S.kamni || [], T = S.portaly || [], Z = S.zerkala || [];
  if (D.filter(d => d.tip === 'hq').length !== 2) out.push('Ядер не два');
  for (const d of D) { const m = D.find(q => bl(q.x, -d.x) && bl(q.y, -d.y)); if (!m) out.push(`планете (${d.x}, ${d.y}) нет пары в повороте`); else if (m.tip !== d.tip || Math.floor(m.n) !== Math.floor(d.n) || (d.vlad ? 3 - d.vlad : 0) !== m.vlad) out.push(`пара планеты (${d.x}, ${d.y}) другая: вид, искры или хозяин`); }
  for (let i = 0; i < D.length; i++) { const d = D[i], r = rPop(P, d); if (Math.abs(d.x) + r > P.pole.shir / 2 + 1e-6 || Math.abs(d.y) + r > P.pole.vys / 2 + 1e-6) out.push(`планета (${d.x}, ${d.y}) выходит за поле`); for (let j = i + 1; j < D.length; j++) if (Math.hypot(d.x - D[j].x, d.y - D[j].y) < r + rPop(P, D[j]) + 0.2) out.push(`планеты (${d.x}, ${d.y}) и (${D[j].x}, ${D[j].y}) налезают`); }
  for (const k of K) if (!K.some(m => bl(m.cx, -k.cx) && bl(m.cy, -k.cy) && bl(m.r, k.r))) out.push('камню нет пары в повороте');
  for (const p of T) if (!T.some(m => bl(m.x, -p.x) && bl(m.y, -p.y))) out.push('порталу нет пары в повороте');
  for (const z of Z) if (!Z.some(m => m.s === -z.s && bl(m.y0, -z.y1) && bl(m.y1, -z.y0))) out.push('зеркалу нет пары в повороте');
  for (const k of K) for (const d of D) { const L = k.R ? Math.abs(Math.hypot(d.x - k.cx, d.y - k.cy) - k.R) : Math.hypot(d.x - k.cx, d.y - k.cy); if (L < rPop(P, d) + k.r) out.push(`камень задевает планету (${d.x}, ${d.y})`); }
  return { out, S, P }; }
const pas = [];
ok(PL.spisok.length >= 3 && new Set(PL.spisok.map(p => p.k)).size === PL.spisok.length, 'полей меньше трёх или ключи повторяются');
for (const pole of PL.spisok) { for (const semya of [1, 7, 12345]) { const r = bedy(pole, semya); ok(!r.out.length, `${pole.k} (посев ${semya}): ${r.out.slice(0, 3).join('; ')}`); if (semya === 1) pas.push(`${pole.k}: планет ${r.S.doma.length}, камней ${(r.S.kamni || []).length}, порталов ${(r.S.portaly || []).length}, зеркал ${(r.S.zerkala || []).length}`); }
  const a = partiya(pole, 1).S, b = partiya(pole, 99).S; ok(JSON.stringify(a.doma.map(d => [d.x, d.y, d.tip])) === JSON.stringify(b.doma.map(d => [d.x, d.y, d.tip])), `${pole.k}: поле зависит от посева — у друга может выйти другое`);
  ok(pole.imya && pole.mysl, `${pole.k}: нет имени или мысли поля`); }
ok(MAIN.includes("fetch('polya_vdvoem.json?v=' + VER)") && MAIN.includes('P.svUr = pov.pole.sv'), 'main.js не кладёт поле «Вдвоём» в партию');
ok(/get\('polya'\)/.test(ONL) && ONL.includes('pl: plK') && ONL.includes("start(m.semya, m.pl || '')"), 'onlajn.js не шлёт ключ поля другу');
// Поле-часы «Маяк» (design/neon_svobodno/ariz_karty_chasy_1712.md): кольцо — стена с воротами, а не решето. Из Ядра середина открыта долю времени в коридоре [0,08; 0,4]: ворота есть, и стена держит.
const otkryto = pole => { const { P, S } = partiya(pole, 1), hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1), c = S.doma.find(d => d.tip !== 'hq' && !d.x && !d.y); let da = 0, n = 0; for (let t = 0; t < 9; t += 0.05) { S.t = t; n++; if (luch(S, P, hq, c.x, c.y).dom === c.id) da++; } return da / n; };
{ const m = PL.spisok.find(p => p.k === 'mayak'); if (m) { const d = otkryto(m); ok(d >= 0.08 && d <= 0.4, `mayak: из Ядра середина открыта ${(100 * d).toFixed(0)} % времени, нужно 8–40 %`); pas.push(`mayak: середина открыта Ядру ${(100 * d).toFixed(0)} % времени`);
  const dyr = structuredClone(m); dyr.sv.kamni = dyr.sv.kamni.filter((_, i) => i % 2 === 0); ok(otkryto(dyr) > 0.4, 'самопроверка: кольцо без половины камней не дало красного'); } else ok(false, 'нет поля mayak'); }
// Вид кольца-стены (polya_vdvoem.json → stena, main.js → svSteny): дуга не шире настоящей преграды, группа не меньше 4 камней, у «Маяка» две дуги и двое ворот.
{ const St = PL.stena, dugi = pole => { const K = partiya(pole, 1).S.kamni.filter(k => k.R), pol = Math.asin(K[0].r / K[0].R), u = K.map(k => ((k.f % 6.283185307) + 6.283185307) % 6.283185307).sort((a, b) => a - b); let n = 0; for (let i = 0; i < u.length; i++) if ((i + 1 < u.length ? u[i + 1] : u[0] + 6.283185307) - u[i] > pol * 2 * St.razryv) n++; return n; };
  ok(St && St.shir > 0.5 && St.shir <= 1 && St.min >= 4 && St.razryv > 1 && MAIN.includes('function svSteny(') && MAIN.includes('g.g.rotation.z = g.w * S.t'), 'вид кольца-стены: нет чисел stena или main.js не рисует и не вращает дугу');
  const m = PL.spisok.find(p => p.k === 'mayak'); ok(m && dugi(m) === 2, 'mayak: у кольца не двое ворот'); if (m) { const sl = structuredClone(m); sl.sv.kamni = sl.sv.kamni.slice(0, -1); ok(dugi(sl) !== 2 || partiya(sl, 1).S.kamni.length !== 10, 'самопроверка: кольцо без камня не отличить'); } }
// самопроверка
{ const p = structuredClone(PL.spisok[0]), d = p.doma[1]; p.sv = { ...p.sv, kamni: [...(p.sv.kamni || []), { cx: d[0], cy: d[1], r: 0.5 }] }; ok(bedy(p, 1).out.length > 0, 'самопроверка: камень на планете не дал красного'); }
{ const { S, P } = partiya(PL.spisok[0], 1); S.doma[2].x += 0.7; const D = S.doma; ok(D.some(d => !D.find(q => bl(q.x, -d.x) && bl(q.y, -d.y))), 'самопроверка: сдвинутая планета не дала красного'); void P; }
console.log(`ПАСПОРТ: заказано: поля «Вдвоём» честные (поворот), внутри поля, без наложений, одинаковые у обоих; вышло: ${pas.join(' | ')}`);
console.log(oshibok ? `svob_vdvoem: ПРОВАЛОВ ${oshibok} из ${shagov}` : `svob_vdvoem: ок, проверок ${shagov}`); process.exit(oshibok ? 1 : 0);
