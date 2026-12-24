// Умный рандомизатор карт: одно зерно — одна карта (АРИЗ design/neon_svobodno/karty_sluchaj_2312/ariz_karty_sluchaj_2312.md).
// Случай выбирает не места, а роли: середина, подступ к Ядру, край. Каждую роль играет деталь с замыслом, закон приходит туда, где ему есть работа.
// Модуль без экрана, сети, часов и Math.random: iPhone и Android по одному зерну получают одно поле. Числа — karty.json.
// Задаётся нижняя половина поля (y < 0), вторую строят sim.js и svAvtor поворотом (x, y) → (−x, −y): стороны равны по построению.
import { ZAMYSLY } from './zamysel.js?b=cd3dd32';
import { rng } from './sim.js?b=cd3dd32';

// «Ясное поле» (sv_yasno): случайный бой берёт поля, которые роботы приняли без законов, и без «Лифта» (первый залп через портал сразу бил в чужое Ядро); законы этих полей снимает sluchaj.js. Список и секунды к нему — karty.json → yasno.
// Поля с замыслом (sv_zamysel): свой список зёрен, у каждого поля есть ключи — места, откуда достают чужое Ядро
// С порталом-пушкой (pushka) поля «Норы» уходят: их роботы мерили с прямым порталом. Вместо них — поля самой пушки: vertushka_polya.js кладёт их в запас зёрнами между запасами старых карт и новых
export const sZamyslom = (KJ, pushka = false) => { const Z = KJ.zamysel; if (!Z || !Z.boj) return KJ; const nory = Object.keys(Z.vidy).indexOf('nory'), n = Object.keys(Z.vidy).length, B = [], T = [], vz = (z, s) => { B.push(z); T.push(s); }; Z.boj.forEach((z, i) => { if (!pushka || z % n !== nory) vz(z, Z.sek[i]); }); if (pushka) KJ.zapas.boj.forEach((z, i) => { if (z > 990000 && z < 1000000) vz(z, KJ.sek.boj[i]); });
  return { ...KJ, zapas: { ...KJ.zapas, boj: B }, sek: { ...KJ.sek, boj: T } }; };
export const yasnyj = KJ => KJ.yasno ? { ...KJ, zapas: { ...KJ.zapas, boj: KJ.yasno.boj }, sek: { ...KJ.sek, boj: KJ.yasno.sek } } : KJ;
const okr = x => Math.round(x * 100) / 100 + 0, YADRO = 5.6, R_PL = 0.74, KRAJ = 3.55, PI = Math.PI;
const dal = (a, b, x, y) => Math.hypot(a - x, b - y);

// Детали. m — мастер { mezh(от, до), cel(от, до), da(доля), znak(), odin(список), dom(x, y, вид, гарнизон, зеркально, хозяин), kamen(k), portal(a, b), zerkalo(s, y0, y1), G — гарнизоны }.
// Деталь ставит планеты через dom: он сам проверяет место и отвечает false, если занято.
const SEREDINA = {
  pusto() {},
  klad(m) { m.dom(0, 0, m.odin(['korzina', 'korzina', 'korobok']), m.cel(...m.G.klad), false); },
  dva(m) { m.dom(m.znak() * m.mezh(2, 3.4), m.mezh(-0.7, 0), m.odin(['korzina', 'korzina', 'korobok']), m.cel(...m.G.klad) - 2, true); },
  pushka(m) { m.dom(0, 0, 'katushka', m.cel(9, 14), false); if (m.da(0.6)) m.dom(m.znak() * m.mezh(2.9, 3.5), m.mezh(-0.6, 0), 'korzina', m.cel(...m.G.daleko), true); },
  mayak(m) { m.dom(0, 0, 'korzina', m.cel(9, 14), false); const n = m.odin([4, 5]), w = 0, f = m.mezh(0, 6.28); for (let i = 0; i < n; i++) m.kamen({ cx: 0, cy: 0, R: 1.55, f: f + i * 0.51, w, r: 0.4 }); }, // кольцо с двумя воротами: дорога внутрь только с их стороны. Стоит: крутящееся съело 12 залпов из 58 у трёх слепых игроков (23.12), окно закрывалось, пока искры летят
  orekh(m) { m.dom(0, 0, m.odin(['korobok', 'korzina']), m.cel(...m.G.klad), false); const w = 0, f = m.mezh(0, 6.28), r = m.mezh(0.45, 0.55); for (const j of [0, m.odin([0, 0.6])]) if (!j || j > 0) m.kamen({ cx: 0, cy: 0, R: 1.7, f: f + j, w, r }); }, // богатая планета в скорлупе: две челюсти стоят, бить надо между ними
  turniket(m) { const w = m.znak() * m.mezh(0.21, 0.33), f = m.mezh(0, 3.14); m.kamen({ cx: 0, cy: 0, r: 0.5 }); for (const R of [0.95, 1.9]) m.kamen({ cx: 0, cy: 0, R, f, w, r: 0.5 }); m.dom(m.znak() * m.mezh(3.3, 3.5), m.mezh(-0.5, 0), m.odin(['korzina', 'korobok']), m.cel(10, 15), true); }, // балка ходит через середину
  vihri(m) { const x = m.znak() * m.mezh(2.2, 2.5), y = -m.mezh(0.2, 0.7), w = m.znak() * m.mezh(0.3, 0.45), f = m.mezh(0, 6.28); for (const j of [0, PI]) m.kamen({ cx: x, cy: y, R: 1, f: f + j, w, r: 0.42 }); if (m.da(0.7)) m.dom(0, 0, m.odin(['korzina', 'korobok']), m.cel(9, 15), false); }, // два вихря по бокам, прямая тропа свободна
  skala(m) { const f = okr(m.znak() * m.mezh(0, 0.5)), n = 2, r = 0.42; m.sv.kamni.push({ cx: 0, cy: 0, r }); for (let i = 1; i <= n; i++) for (const q of [0, 1]) m.sv.kamni.push({ cx: 0, cy: 0, R: okr(i * r * 1.9), f: okr(f + q * PI), w: 0, r }); m.dom(m.znak() * m.mezh(3.3, 3.5), m.mezh(-0.4, 0), 'korzina', m.cel(8, 13), true); }, // стена посередине: в лоб нельзя, дорога по краю
};
const PODSTUP = {
  krylya(m) { const x = m.mezh(2.4, 3.2), y = -m.mezh(2.4, 3.2), v = m.odin(['korzina', 'korobok']); m.dom(-x, y, 'korzina', m.cel(...m.G.blizko), true); m.dom(x, y, v, m.cel(...m.G.blizko), true); },
  lestnica(m) { const s = m.znak(), g = m.cel(...m.G.blizko); m.dom(s * m.mezh(1.6, 2.2), -m.mezh(3.7, 4.2), 'korzina', g, true); m.dom(s * m.mezh(2.7, 3.4), -m.mezh(1.7, 2.1), m.odin(['korobok', 'korzina']), g + m.cel(2, 4), true); if (m.da(0.6)) m.dom(-s * m.mezh(2.6, 3.3), -m.mezh(2.6, 3.4), 'katushka', m.cel(5, 9), true); }, // ступени с одного бока
  gnezdo(m) { const s = m.znak(), x = s * m.mezh(2.1, 2.5), y = -m.mezh(2.7, 3.1); m.dom(x, y - 1.05, 'korzina', m.cel(3, 6), true); m.dom(x + s * 0.9, y + 0.85, 'korzina', m.cel(4, 7), true); m.dom(x - s * 1.3, y + 0.75, 'korobok', m.cel(4, 7), true); }, // три планеты кучкой, другой бок пуст
  shchit(m) { m.dom(m.yx * 0.54 + m.mezh(-0.3, 0.3), -m.mezh(2.9, 3.2), m.odin(['korzina', 'katushka']), m.cel(5, 8), true, m.da(0.5) ? 1 : 0); m.dom(m.znak() * m.mezh(2.4, 3.3), -m.mezh(1.9, 3.6), 'korzina', m.cel(...m.G.blizko), true); }, // планета на прямой между Ядрами
  krepost(m) { const x = m.mezh(1.6, 1.9); for (const s of [-1, 1]) { const k = m.yx * s > 0; m.dom(m.yx + s * (k ? 1.3 : x), k ? -4.05 : -6.8, 'korzina', m.cel(...m.G.svoya), true, 1); } /* у сдвинутого Ядра угол занят кнопкой: внешняя планета стоит впереди */ m.dom(m.znak() * m.mezh(1.8, 3.2), -m.mezh(2.2, 3), m.odin(['korobok', 'katushka']), m.cel(...m.G.daleko), true); }, // две свои планеты с первой секунды
  desant(m) { m.dom(m.znak() * m.mezh(2.6, 3.4), m.mezh(1, 2.2), 'korzina', m.cel(2, 4), true, 1); m.dom(m.znak() * m.mezh(1.6, 3), -m.mezh(3, 4), m.odin(['korzina', 'korobok']), m.cel(...m.G.blizko), true); }, // твоя планета уже стоит на его стороне, его — на твоей
  venec(m) { const R = m.mezh(2.5, 2.8), f = m.mezh(-0.15, 0.15); for (const a of [0.42, PI / 2, PI - 0.42]) m.dom(m.yx + R * Math.cos(a + f), -YADRO + R * Math.sin(a + f), a === PI / 2 ? m.odin(['korzina', 'korobok']) : 'korzina', m.cel(3, 7), true); }, // три дешёвые планеты венцом вокруг своего Ядра: какую первой
  reka(m) { const s = m.znak(), a = m.mezh(0.62, 0.95), R = [m.mezh(2.1, 2.5), m.mezh(4.4, 4.9)]; R.forEach((q, i) => m.dom(s * q * Math.sin(a), -q * Math.cos(a), i ? 'korzina' : m.odin(['korobok', 'korzina', 'katushka']), i ? m.cel(3, 6) : m.cel(...m.G.daleko), true)); }, // цепь наискосок через всё поле, два угла пусты
  poyas(m) { const y = m.mezh(1.1, 1.35), n = m.znak() * m.mezh(0, 0.35), t = m.cel(0, 2); [-2.9, -0.1, 2.7].forEach((x, i) => m.dom(x + m.mezh(-0.2, 0.2), -y - x * n * 0.4, i === t ? 'korobok' : 'korzina', m.cel(5, 9), true)); }, // граница: все планеты стеной посередине, дома пусто
  karman(m) { const x = m.mezh(2.9, 3.3); for (const s of [-1, 1]) m.dom(m.yx + s * x, -m.mezh(5.2, 6), 'korzina', m.cel(3, 6), true); m.dom(m.znak() * m.mezh(1.4, 3), -m.mezh(1.7, 2.4), m.odin(['korobok', 'katushka']), m.cel(...m.G.daleko), true); }, // тихие карманы по бокам Ядра против одного дерзкого места впереди
};
const KRAJ_ = {
  net() {},
  zerkala(m) { const d = m.mezh(1.4, 2), y = m.znak() * m.mezh(d + 0.7, 4.2); m.zerkalo(m.znak(), y - d, y + d); }, // зеркало не достаёт до середины края: иначе Ядро с первой секунды бьёт отскоком в Ядро и бой кончается за 19 с
  spina(m) { const x = m.znak() * m.mezh(1.4, 1.7); m.portal([m.yx + x, -7], [x - m.yx, 7]); m.duga(m.yx, -YADRO, m.mezh(2.7, 2.9), PI / 2, m.mezh(0.4, 0.55), 0.4); }, // спереди Ядро прикрыто щитом, за спиной портал
  lift(m) { const x = m.znak() * m.mezh(3.3, 3.7), y = m.mezh(3.4, 4.6); m.portal([x, -y], [-x, y]); }, // выход крест-накрест: залп прямо из Ядра в портал выходит точно на чужое Ядро. Прежний выход на той же стороне выпускал искры за край поля
  vorota(m) { const R = m.mezh(2.75, 3.1), g = m.mezh(0.36, 0.42), p = m.mezh(0.13, 0.2); for (const q of [-1, 1]) m.duga(m.yx, -YADRO, R, PI / 2 + q * (g + p), p, 0.34, 2); }, // створки перед Ядром: прямая узкая, бока закрыты
};
// «Россыпь»: поле крошек под закон «Попкорн». Крошки стоят фигурой, а не шумом.
const KROSHKI = {
  ryady(m) { const n = m.znak() * m.mezh(0, 0.25); for (const y of [-1, -2.7]) for (let i = -1; i <= 1; i++) m.krosha(i * 2.4 + (y < -2 ? 0.9 * Math.sign(n || 1) : 0), y + i * 2.4 * n); },
  kolco(m) { const f = m.mezh(0, 1), R = m.mezh(2.6, 3.1); for (let i = 0; i < 5; i++) { const a = f + PI + i * PI / 5; m.krosha(R * Math.cos(a), R * Math.sin(a)); } m.krosha(m.znak() * 1.9, -4); },
  ostrova(m) { const s = m.znak(); for (const [x, y] of [[s * 2.6, -3.1], [-s * 2.5, -1.4]]) { const f = m.mezh(0, 6.28); for (let i = 0; i < 3; i++) m.krosha(x + 0.85 * Math.cos(f + i * 2.094), y + 0.85 * Math.sin(f + i * 2.094)); } },
  zmejka(m) { const s = m.znak(); for (let i = 0; i < 6; i++) m.krosha(s * 2.7 * Math.sin(i * 0.95 + 0.5), -0.75 - i * 0.62 - (i > 3 ? 0.15 : 0)); },
};

export function sozdat(KJ) {
  const V = KJ.shodstvo;
  function master(r, krosh, yx = 0) {
    const doma = [], sv = { kamni: [], portaly: [], zerkala: [] }; let brak = 0; const M = krosh ? KJ.kroshki.mezhdu : KJ.mezhdu, RP = krosh ? 0.4 : R_PL;
    const m = { doma, sv, yx, G: KJ.garn, r, brak: () => brak,
      mezh: (a, b) => a + r() * (b - a), cel: (a, b) => a + Math.floor(r() * (b - a + 1)), da: p => r() < p, znak: () => r() < 0.5 ? -1 : 1, odin: L => L[Math.floor(r() * L.length)],
      svobodno(x, y, zerk) { if (Math.abs(x) > 3.7 || Math.abs(y) > 7 || Math.abs(y) > 6 && Math.abs(x) > 2.9) return false; /* в нижнем углу кнопка «Другая карта» */ const m2 = zerk ? 2 * Math.hypot(x, y) >= M : true; return m2 && [[yx, -YADRO], [-yx, YADRO]].every(p => dal(...p, x, y) >= (krosh ? 1.75 : 1.95)) && doma.every(d => dal(d[0], d[1], x, y) >= M && (!d[4] || dal(-d[0], -d[1], x, y) >= M)); },
      dom(x, y, tip, n, zerk, vlad = 0) { x = okr(x); y = okr(y); if (!m.svobodno(x, y, zerk)) { brak++; return false; } doma.push([x, y, tip, n, zerk, vlad]); return true; },
      krosha(x, y) { m.dom(Math.max(-3.7, Math.min(3.7, x)), y, doma.length === 3 ? 'korobok' : 'korzina', m.cel(...KJ.kroshki.garn), true); },
      kamen(k) { const o = {}; for (const q in k) o[q] = okr(k[q]); sv.kamni.push(o); }, 
      duga(cx, cy, R, f, p, r, min = 4) { const n = Math.max(min, Math.ceil(2 * p / (2 * Math.asin(r / R) * 0.95)) + 1); for (let i = 0; i < n; i++) sv.kamni.push({ cx: okr(cx), cy: okr(cy), R: okr(R), f: Math.round((f - p + 2 * p * i / (n - 1)) * 1000) / 1000, w: 0, r }); }, // стоячая стена: камни одного круга вплотную, игра рисует их одной дугой
      portal(a, b) { sv.portaly.push({ a: a.map(okr), b: b.map(okr) }); }, zerkalo(s, y0, y1) { sv.zerkala.push({ s, y0: okr(Math.max(-7.75, y0)), y1: okr(Math.min(7.75, y1)) }); },
    }; return m; }
  // Поле целиком: камни и порталы не задевают планеты, Ядра и друг друга. Соседи одной стены касаются нарочно, их не считаем.
  function godno(m, chast) { const yx = m.yx, pl = [[yx, -YADRO, 0.98], [-yx, YADRO, 0.98]], pr = [], km = []; for (const d of m.doma) { pl.push([d[0], d[1], R_PL]); if (d[4]) pl.push([-d[0], -d[1], R_PL]); }
    for (const p of m.sv.portaly) for (const q of [p.a, p.b]) pr.push(q, [-q[0], -q[1]]);
    m.sv.kamni.forEach((k0, i) => { const k = k0.R && !k0.w ? { cx: k0.cx + k0.R * Math.cos(k0.f), cy: k0.cy + k0.R * Math.sin(k0.f), r: k0.r } : k0; km.push([k, chast[i]]); if (k.R || k.cx || k.cy) km.push([{ ...k, cx: -k.cx, cy: -k.cy }, chast[i]]); });
    const do_ = (k, x, y) => Math.abs(dal(k.cx, k.cy, x, y) - (k.R || 0));
    for (const [k] of km) { if (Math.abs(k.cx) + (k.R || 0) + k.r > 4.5) return false; for (const p of pl) if (do_(k, p[0], p[1]) < p[2] + k.r + KJ.kamen) return false; for (const y of [-YADRO, YADRO]) if (do_(k, y < 0 ? yx : -yx, y) < KJ.kamen_yadro) return false; for (const p of pr) if (do_(k, ...p) < k.r + 0.55 + 0.2) return false; }
    for (const p of pr) { for (const q of pl) if (dal(p[0], p[1], q[0], q[1]) < q[2] + 0.55 + KJ.portal - (Math.abs(q[1]) === YADRO ? 0.2 : 0)) return false; }
    for (let i = 0; i < km.length; i++) for (let j = 0; j < i; j++) { const [a, ca] = km[i], [b, cb] = km[j]; if (ca === cb) continue; const L = dal(a.cx, a.cy, b.cx, b.cy), R = (a.R || 0) + (b.R || 0); if (L < a.r + b.r + R + 0.3) return false; }
    return true; }
  const vybor = (r, T, nelzya = () => false) => { const k = Object.keys(T).filter(q => !nelzya(q)); let s = 0; for (const q of k) s += T[q].ves; let x = r() * s; for (const q of k) if ((x -= T[q].ves) < 0) return q; return k[k.length - 1]; };
  function zakony(r, L) { // законы, которым рады детали карты; два — только из разрешённых пар
    const [s, b, f] = [KJ.seredina[L.s], KJ.podstup[L.b], KJ.kraj[L.f]], ochki = {}; for (const d of [s, b, f]) for (const z of d.zakony) ochki[z] = (ochki[z] || 0) + 1;
    if (ochki.veter && (s.glavnaya || L.f !== 'net')) delete ochki.veter; // ветер — только в открытом поле: у ворот и зеркал рука перестаёт понимать, куда летит залп
    const k = Object.keys(ochki); let x = r(); const n = x < KJ.pogoda.shans[0] || !k.length ? 0 : x < KJ.pogoda.shans[0] + KJ.pogoda.shans[1] ? 1 : 2;
    if (!n) return []; const p = KJ.pogoda.pary.filter(q => q.every(z => ochki[z])); if (n === 2 && p.length) return p[Math.floor(r() * p.length)].slice();
    let sum = 0; for (const z of k) sum += ochki[z] ** 2; x = r() * sum; for (const z of k) if ((x -= ochki[z] ** 2) < 0) return [z]; return [k[k.length - 1]]; }
  function boj(zerno) { const r = rng((zerno ^ 0x3c6ef372) >>> 0); r(); r();
    if (r() < KJ.kroshki.dolya) for (let p = 0; p < 40; p++) { const vid = KJ.kroshki.vidy[Math.floor(r() * KJ.kroshki.vidy.length)], m = master(r, true); KROSHKI[vid](m); if (m.doma.length >= 5) return { lico: { s: 'kroshki', b: vid, f: 'net', z: ['popkorn'] }, imya: KJ.kroshki.imya, m }; }
    for (let q = 0; q < 12; q++) { const s = vybor(r, KJ.seredina), S = KJ.seredina[s], b = vybor(r, KJ.podstup), f = vybor(r, KJ.kraj, k => S.glavnaya && KJ.kraj[k].glavnaya);
      const yx = r() < KJ.yadra.dolya ? okr((r() < 0.5 ? -1 : 1) * (KJ.yadra.sdvig[0] + r() * (KJ.yadra.sdvig[1] - KJ.yadra.sdvig[0]))) : 0; // Ядра вбок: дуэль по диагонали, один бок тесный, другой открыт
      for (let p = 0; p < 60; p++) { const m = master(r, false, yx), chast = []; // те же роли, другие места: редкие сочетания не пропадают из-за тесноты
        for (const [T, k] of [[SEREDINA, s], [KRAJ_, f], [PODSTUP, b]]) { T[k](m); while (chast.length < m.sv.kamni.length) chast.push(k); }
        if (m.brak() || m.doma.filter(d => !d[5]).length < 2 || !godno(m, chast)) continue;
        const lico = { s, b, f, z: [] }; lico.z = zakony(r, lico); return { lico, imya: S.glavnaya || !(KJ.kraj[f].imya || KJ.podstup[b].imya) ? S.imya : KJ.kraj[f].imya || KJ.podstup[b].imya, m }; } }
    return null; }
  // Карта с замыслом (zamysel.js): зёрна от Z.ot. Место победного удара выбрано раньше, чем стены
  function smysl(zerno) { const Z = KJ.zamysel, r = rng((zerno ^ 0x5bd1e995) >>> 0), L = Object.keys(Z.vidy), s = L[zerno % L.length], V = Z.vidy[s]; r(); r();
    for (let p = 0; p < 200; p++) { const yx = r() < V.sdvig[0] ? okr((r() < 0.5 ? -1 : 1) * (0.4 + 0.6 * r()) * V.sdvig[1]) : 0, m = master(r, false, yx); ZAMYSLY[s](m, Z); if (m.brak() || !godno(m, m.sv.kamni.map(k => k.cx || k.cy ? 'stena' : 'seredina'))) continue;
      return { lico: { s, b: V.rod, f: 'net', z: [] }, imya: V.imya, m }; }
    return null; }
  function karta(zerno, rezhim = 'boj') { zerno = zerno >>> 0; const K = KJ.zamysel && zerno >= KJ.zamysel.ot ? smysl(zerno) : boj(zerno); if (!K) return null; let doma = K.m.doma.map(d => d.slice());
    if (K.lico.z.includes('syurpriz')) { const i = doma.map((d, j) => d[4] && !d[5] ? j : -1).filter(j => j >= 0).pop(); if (i != null) doma.push(...doma.splice(i, 1)); } // подарок игра кладёт на две последние планеты списка: последней обязана быть зеркальная ничья пара
    return { zerno, rezhim, v: KJ.v, imya: K.imya, lico: K.lico, yadro: K.m.yx, doma, sv: K.m.sv, zakony: K.lico.z.slice() }; }
  const pohozhe = (a, b) => (a.s === b.s ? V.s : 0) + (a.b === b.b ? V.b : 0) + (a.f === b.f ? V.f : 0) + (a.z.join() === b.z.join() ? V.z : 0); // 0 — разные во всём, 1 — те же детали
  // Рисунок поля — где стоят планеты. Далеко ли один рисунок от другого: до ближайшей планеты в среднем, в клетках; зеркальное поле — то же поле.
  const tochki = k => [[k.yadro, -YADRO], [-k.yadro, YADRO], ...k.doma.flatMap(d => d[4] ? [[d[0], d[1]], [-d[0], -d[1]]] : [[d[0], d[1]]])], odnost = (p, q) => p.reduce((s, x) => s + Math.min(...q.map(y => dal(x[0], x[1], y[0], y[1]))), 0) / p.length;
  const daleko = (a, b) => { const p = tochki(a), q = tochki(b), z = q.map(([x, y]) => [-x, y]); return Math.min(odnost(p, q) + odnost(q, p), odnost(p, z) + odnost(z, p)) / 2; };
  // Силуэт — что видит глаз: стены и глыбы, то, что ходит, борта с норами, планеты; всё размыто по клеткам. pohozhVid: 1 — та же картина, 0 — ни одного общего пятна; зеркальное поле — то же поле.
  const vidy = new Map(), SH = 10, VY = 17, siluet = k => { if (vidy.has(k.zerno)) return vidy.get(k.zerno); const W = KJ.zamysel.vid, A = [0, 1, 2, 3].map(() => new Float32Array(SH * VY)), v = { A, B: null };
    const pyatno = (c, x, y, m) => { for (let j = 0; j < VY; j++) for (let i = 0; i < SH; i++) { const d = dal(x, y, (i - (SH - 1) / 2) * W.kletka, (j - (VY - 1) / 2) * W.kletka); if (d < W.razmyv * 3) A[c][j * SH + i] = Math.max(A[c][j * SH + i], m * Math.exp(-d * d / (2 * W.razmyv ** 2))); } }, oba = (c, x, y, m) => { pyatno(c, x, y, m); pyatno(c, -x, -y, m); };
    for (const q of k.sv.kamni) { const R = q.R || 0; if (R && q.w) for (let i = 0; i < 12; i++) oba(1, q.cx + R * Math.cos(i * PI / 6), q.cy + R * Math.sin(i * PI / 6), W.hod); else oba(0, q.cx + R * Math.cos(q.f || 0), q.cy + R * Math.sin(q.f || 0), W.stena); }
    for (const p of k.sv.portaly) for (const q of [p.a, p.b]) oba(2, ...q, W.nora); for (const q of k.sv.zerkala) for (let y = q.y0; y <= q.y1; y += W.kletka) oba(2, q.s * 4.2, y, W.bort); for (const [x, y] of tochki(k)) pyatno(3, x, y, W.planeta);
    v.B = A.map(L => L.map((_, i) => L[i - i % SH + SH - 1 - i % SH])); vidy.set(k.zerno, v); return v; };
  const pohozhVid = (a, b) => { const p = siluet(a), q = siluet(b), mera = Q => { let ob = 0, vs = 0; p.A.forEach((L, c) => L.forEach((x, i) => { ob += Math.min(x, Q[c][i]); vs += Math.max(x, Q[c][i]); })); return ob / vs; }; return Math.max(mera(q.A), mera(q.B)); };
  // Следующее зерно из запаса: из 24 случайных берём самое непохожее на прошлые карты; чем карта ближе в истории, тем важнее на неё не походить.
  function sleduyushchaya(istoriya = [], rezhim = 'boj', sluchaj = 0, { bezZakonov = false, mozhno = null } = {}) { const Z = KJ.zapas[rezhim] || [], r = rng(sluchaj >>> 0); if (!Z.length) return null; const H = istoriya.slice(-KJ.dalshe).reverse().map(z => karta(z, rezhim)).filter(Boolean); let best = null, bz = 1e9; const Zm = KJ.zamysel, sm = Zm && Z[0] >= Zm.ot, L = sm ? Z.filter(z => { const l = karta(z).lico; return !H.some((h, j) => h.lico.s === l.s && j < Zm.povtor || h.lico.b === l.b && j < (Zm.redko[l.b] || 1)); }) : Z; /* карты с замыслом: ни тот же замысел среди последних, ни тот же род подряд */
    for (let i = 0, n = 0; i < 200 && n < 24; i++) { const z = L[Math.floor(r() * L.length)]; if (istoriya.includes(z) && Z.length > KJ.dalshe) continue; const k = karta(z, rezhim); if (!k || bezZakonov && k.zakony.length || mozhno && !mozhno(k)) continue; n++; const c = H.reduce((s, l, j) => s + (sm ? pohozhVid(k, l) ** 2 : pohozhe(k.lico, l.lico) ** 2 + V.risunok * Math.max(0, 1 - daleko(k, l) / V.risunok_kl) ** 2) / (1 + j), 0); if (c < bz) { bz = c; best = z; } }
    return best; }
  const otpechatok = (rezhim = 'boj') => { let h = 2166136261; for (const z of KJ.zapas[rezhim] || []) { const s = JSON.stringify(karta(z, rezhim)); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); } return h >>> 0; }; // сверка запаса: любая правка деталей меняет число
  return { karta, sleduyushchaya, pohozhe, pohozhVid, daleko, otpechatok };
}
;(globalThis.__sb || (globalThis.__sb = {}))['cd3dd32'] = 1;
