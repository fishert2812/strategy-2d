// Сторож «Шайбы» (neon.json → svob.shajba): искра, погасшая в камне, толкает его; камень едет с трением, въехав в планету, гасит её искры; к Ядру ближе svob.kamni.ot_yadra не подъезжает.
// node proby/neon/svobodno/test_svob_shajba.mjs — без браузера, секунды. Самопроверка: на нарочно сломанных числах проверки обязаны дать красное.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import * as UM from './um.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url)));
const cfg = (pravka = null) => { const P = primenit(RAW, vybrat(RAW.opyty, {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; if (P.svob && P.svob.shajba) P.svob.shajba.vkl = true; /* 16.12 Шайба выключена в игре (критики: размен невыгоден, ломает поля); правило держим включённым в тесте */ if (pravka) pravka(P); return P; };
// id: 0 своё Ядро (0, −5.6), 1 Ядро соперника (0, 5.6), 2 ничья (0, 0) n 10, 3 своя (−2, −3), 4 ничья (−2, 2)
const POLE = { doma: [[0, 0, 'korzina', 10, 0, 0], [-2, -3, 'korzina', 20, 0, 1], [-2, 2, 'korzina', 5, 0, 0]] };
const pole = (P, kamni) => { const S = novayaPartiya({ ...P, ur: POLE }, 1); S.botT = 1e9; S.kamni = kamni; S.portaly = []; S.zerkala = []; return S; };
const idti = (S, P, t, sch = {}) => { for (let i = 0; i < Math.round(t * 30); i++) { shag(S, P, 1 / 30); for (const e of S.sob) sch[e.tip] = (sch[e.tip] || 0) + 1; S.sob.length = 0; } return sch; };
let oshibok = 0, shagov = 0; const ok = (usl, chto) => { shagov++; if (!usl) { oshibok++; console.log('  ПРОВАЛ: ' + chto); } };

// Залп иглой из Ядра в камень (2, −3); bok — куда целить вбок от центра камня. Вернёт сдвиг камня вдоль выстрела и поперёк.
const zalp = (P, bok = 0) => { const k = { cx: 2, cy: -3, r: 0.5 }, S = pole(P, [k]), d = S.doma[0], L = Math.hypot(k.cx - d.x, k.cy - d.y), ux = (k.cx - d.x) / L, uy = (k.cy - d.y) / L;
  const n = poslat(S, P, 0, -1, false, { x: k.cx - uy * bok, y: k.cy + ux * bok, rb: P.svob.fokus ? P.svob.fokus.igla : undefined }); const s = idti(S, P, 2.2), dx = k.cx - 2, dy = k.cy + 3;
  return { n, kamen: s.kamen || 0, vdol: dx * ux + dy * uy, poperek: -dx * uy + dy * ux, sdvig: Math.hypot(dx, dy) }; };

function pravilo(P) { const bed = [], nado = (u, chto) => { if (!u) bed.push(chto); }, OY = RAW.svob.kamni.ot_yadra; /* запрет меряем числом из файла: сломанный ot_yadra обязан покраснеть */
  // 1. Залп в центр камня сдвигает его по направлению выстрела
  const c = zalp(P); nado(c.kamen > 0 && c.vdol > 0.5 && Math.abs(c.poperek) < 0.25 * c.vdol, `залп в центр не сдвинул камень вперёд: вдоль ${c.vdol.toFixed(2)}, вбок ${c.poperek.toFixed(2)}, искр в камне ${c.kamen}`);
  // 2. По краю — вбок и слабее: камень уходит от линии выстрела в сторону, противную удару, и едет ближе
  const kr = zalp(P, 0.4); nado(kr.kamen > 0 && kr.sdvig < c.sdvig * 0.85 && kr.poperek < -0.1, `удар по краю не ушёл вбок и слабее: сдвиг ${kr.sdvig.toFixed(2)} против ${c.sdvig.toFixed(2)} в центр, вбок ${kr.poperek.toFixed(2)}`);
  // 3. Таран: камень, въехавший в планету, гасит её искры и встаёт у неё
  { const k = { cx: 0, cy: -2.6, r: 0.5, vx: 0, vy: 3 }, S = pole(P, [k]), bylo = S.doma[2].n, s = idti(S, P, 1.5), sn = bylo - S.doma[2].n, dist = Math.hypot(k.cx, k.cy);
    nado((s.taran || 0) === 1 && sn >= 3 && !k.vy && dist < P.svob.r_pop + k.r + 0.05, `камень въехал в планету, а гасить не стал: искр погасло ${sn.toFixed(1)}, таранов ${s.taran || 0}, камень в ${dist.toFixed(2)} от центра`); }
  // 4. Пробки у Ядра нет: камень, пущенный в своё Ядро, встаёт не ближе ot_yadra
  { const k = { cx: 0.3, cy: -2.6, r: 0.5, vx: 0, vy: -6 }, S = pole(P, [k]); idti(S, P, 2); const L = Math.hypot(k.cx - S.doma[0].x, k.cy - S.doma[0].y);
    nado(L >= OY - 1e-9 && !k.vx && !k.vy, `камень подъехал к Ядру на ${L.toFixed(2)} клетки (нельзя ближе ${OY})`); }
  // 5. Трение: толкнутый камень встаёт меньше чем за 3 с
  { const k = { cx: 3.5, cy: 0.5, r: 0.5, vx: 0, vy: 1.5 }, S = pole(P, [k]); idti(S, P, 3); nado(!k.vx && !k.vy && k.cy > 0.9, `камень не тормозит или не едет: v ${Math.hypot(k.vx, k.vy).toFixed(2)}, y ${k.cy.toFixed(2)}`); }
  return { bed, c, kr }; }

{ const P = cfg(); ok(!!(P.svob && P.svob.shajba), 'в neon.json нет svob.shajba'); const { bed, c, kr } = pravilo(P); for (const b of bed) ok(false, b);
  console.log(`  залп иглой: в центр камень уехал на ${c.sdvig.toFixed(2)} клетки (искр в камне ${c.kamen} из ${c.n}); в край — на ${kr.sdvig.toFixed(2)}, вбок ${(-kr.poperek).toFixed(2)}`);
  // Без галочки камни стоят как раньше
  const P0 = cfg(Q => { Q.svob.shajba.vkl = false; }), z = zalp(P0); ok(z.kamen > 0 && z.sdvig === 0, 'при vkl: false камень сдвинулся на ' + z.sdvig.toFixed(2));
  // Самопроверка: толчок 0, таран 0 и запрет у Ядра снят — проверки обязаны покраснеть
  const Slom = cfg(Q => { Q.svob.shajba.imp = 0; Q.svob.shajba.taran_k = 0; Q.svob.kamni.ot_yadra = 0; Q.svob.shajba.trenie = 0; }); const sb = pravilo(Slom).bed.length; ok(sb >= 4, 'самопроверка: на сломанных числах проверки зелёные (' + sb + ' провалов из 5)'); }

// Сеть и повтор: два прогона компьютеров с одним seed дают одно поле (камни едут только в shag, случая в них нет)
{ const P = cfg(); let sdvinuto = 0, kamnej = 0, taranov = 0, raznyh = 0, konec = 0; const N = 8;
  const prog = seed => { const S = novayaPartiya(P, seed); S.botT = 1e9; const nach = S.kamni.map(k => [k.cx, k.cy]); let t = 0, tar = 0, snimki = [];
    while (!S.itog && S.t < 120) { shag(S, P, 1 / 30); for (const e of S.sob) if (e.tip === 'taran') tar++; S.sob.length = 0; t += 1 / 30; if (t > 1) { t = 0; for (const kto of [1, 2]) { const h = UM.hod(S, P, kto, 2); if (h) UM.sdelat(S, P, h); } S.sob.length = 0; }
      if ([20, 40, 60].some(x => Math.abs(S.t - x) < 1 / 60)) snimki.push(JSON.stringify({ k: S.kamni, d: S.doma.map(d => [d.vlad, d.n]) })); }
    return { S, snimki, tar, sdv: S.kamni.filter((k, i) => Math.hypot(k.cx - nach[i][0], k.cy - nach[i][1]) > 0.05).length }; };
  for (let i = 0; i < N; i++) { const a = prog(500 + i), b = prog(500 + i); if (a.snimki.join() !== b.snimki.join() || JSON.stringify(a.S.kamni) !== JSON.stringify(b.S.kamni)) raznyh++; sdvinuto += a.sdv; kamnej += a.S.kamni.length; taranov += a.tar; if (a.S.itog) konec++; }
  ok(raznyh === 0, `два прогона с одним seed разошлись: ${raznyh} из ${N}`); ok(kamnej > 0 && sdvinuto > 0, 'за партии компьютеров ни один камень не сдвинулся — шайбы в игре нет');
  console.log(`ПАСПОРТ: заказано ${N} партий компьютеров × 2 прогона с одним seed (до 120 с, снимки поля на 20/40/60 с); вышло: разошлось ${raznyh}, кончилось ${konec}, камней ${kamnej}, сдвинуто ${sdvinuto}, таранов ${taranov}`); }

console.log(oshibok ? `svob_shajba: ПРОВАЛОВ ${oshibok} из ${shagov}` : `svob_shajba: ок, проверок ${shagov}`); process.exit(oshibok ? 1 : 0);
