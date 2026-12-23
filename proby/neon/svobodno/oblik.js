// oblik.js — облик боя для клетки сети (версия 3.0; АРИЗ design/neon_svobodno/ocenka_2112/ariz_zvezda_bez_treh.md, раздел «Облик боя»).
// Одна чистая функция: из записи следа боя и лучшего времени — четыре числа от 0 до 1. Ничего не рисует и не хранит, THREE не знает.
// Рисует хозяин сети (rozhdenie.js, dom_*): vel → полнота кроны, yama → тёмное ядро в теле, konec → один длинный отросток, skoro → длина главного побега, znak → общая сила клетки.
// Проба 23.12 (design/neon_svobodno/ocenka_2112/kletka_po_boyu.md): слепые судьи узнают бой по четырём признакам — крона (vel, sila), хвост с бусинами (dlit, busin), ядро (dno), одна золотая нить (konec ≥ 0,9).
// В строке боя сети (neon_set_boi) те же числа зовут коротко: v = vel, y = yama, f = konec.
// Числа: neon.json → svob.ocenka.oblik и svob.ocenka.odna (vel_ves, vyrval). След: neon_sled_urovni[бой] = { s: доли перевеса −1…1, y: яма }.
import { vel as velChastej, sila } from './ocenka.js';
const lim = v => Math.max(0, Math.min(1, v));
// sled — запись следа или пусто; vremya — лучшее время боя в секундах или пусто; zapas — запас сил из записи сети (в облик пока не входит:
// его уже показывает рост клетки, одно и то же дважды не мерим); K — svob.ocenka.
// Старая победа без следа → null: такую клетку отличают от плохого боя, её облик не «нули», а «неизвестен».
// Облик по памяти узла (ocenka.js → pamyat): крона и свет секторов — лучшее по каждой части боя, шрам — самое глубокое падение, нить — самая поздняя победа,
// kosa — сколько узелков косы к соседнему узлу (по лучшему времени: быстрее победил — дальше дотянулся; все узелки — коса дошла и зажгла соседа); yama — золотой шов (вёл, упал, поднялся).
// dolgo — самая долгая победа: хранится, но знаком не служит — стоянием её накручивают с первой попытки (замер роботом, design/neon_svobodno/ocenka_2112/zamer/pamyat_uzla.mjs).
// Каждая новая победа может только прибавить: ни одно число узла не убывает (сторож test_svob_oblik, 300 цепочек побед).
export function oblikPamyati(z, vremya, K) {
  if (!z || !z.s || !z.s.length) return null; const p = z.p; if (!p) { const o = oblik(z, vremya, 0, K); return { ...o, kosa: Math.round(o.skoro * K.oblik.kosa_uzlov), dolgo: 0, pobed: 1 }; }
  const O = K.oblik, o = oblik({ s: p.s, y: z.y }, vremya, 0, K);
  return { ...o, kosa: Math.round(o.skoro * O.kosa_uzlov), dno: lim(p.dn / O.dno_poln), konec: p.kn, dolgo: lim((p.t - O.dlit_ot_s) / (O.dlit_do_s - O.dlit_ot_s)), pobed: p.n };
}
export function oblik(sled, vremya, zapas, K) {
  if (!sled || !sled.s || !sled.s.length) return null;
  const O = K.oblik, N = sled.s.length; let p = N; while (p > 0 && sled.s[p - 1] > 0) p--; // p — с какой части боя игрок вёл уже до конца
  return {
    vel: velChastej(sled.s) / N, // какую долю боя игрок вёл
    yama: lim((sled.y || 0) / O.yama_poln), // насколько глубоко падал перед победой
    skoro: vremya > 0 ? lim((O.medlenno_s - vremya) / (O.medlenno_s - O.bystro_s)) : O.skoro_bez_vremeni, // насколько быстро взял
    konec: N > 1 ? lim(p / (N - 1)) : 0, // насколько поздно взял верх: 0 — вёл с начала, 1 — перевес пришёл в последней части
    sila: lim(sled.s.reduce((a, v) => a + Math.max(0, v), 0) / N / O.sila_poln), // как сильно давил: длина и толщина отростков кроны
    dno: lim(-Math.min(...sled.s) / O.dno_poln), // как глубоко был позади в худшей части боя (и без своего гребня): шрам ядра
    dlit: vremya > 0 ? lim((vremya - O.dlit_ot_s) / (O.dlit_do_s - O.dlit_ot_s)) : O.skoro_bez_vremeni, // как долог бой: хвост клетки
    busin: vremya > 0 ? Math.max(1, Math.round(vremya / O.busina_s)) : 0, // счётные бусины хвоста, одна на busina_s секунд; не 0…1
    znak: sila(sled, K.odna) / 4, // сила знака: 0,25 «вырвал в конце», 0,5 бой, 0,75 «вёл весь бой», 1 затмение
  };
}
