// oblik.js — облик боя для клетки сети (версия 3.0; АРИЗ design/neon_svobodno/ocenka_2112/ariz_zvezda_bez_treh.md, раздел «Облик боя»).
// Одна чистая функция: из записи следа боя и лучшего времени — четыре числа от 0 до 1. Ничего не рисует и не хранит, THREE не знает.
// Рисует хозяин сети (rozhdenie.js, dom_*): vel → полнота кроны, yama → тёмное ядро в теле, konec → один длинный отросток, skoro → длина главного побега, znak → общая сила клетки.
// Проба 23.12 (design/neon_svobodno/ocenka_2112/kletka_po_boyu.md): слепые судьи узнают бой по четырём признакам — крона (vel, sila), хвост с бусинами (dlit, busin), ядро (dno), одна золотая нить (konec ≥ 0,9).
// В строке боя сети (neon_set_boi) те же числа зовут коротко: v = vel, y = yama, f = konec.
// Числа: neon.json → svob.ocenka.oblik и svob.ocenka.odna (vel_ves, vyrval). След: neon_sled_urovni[бой] = { s: доли перевеса −1…1, y: яма }.
import { vel as velChastej, sila } from './ocenka.js?b=0a00508';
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
// Свет узла на ткани сети: два знака, которые новичок называет сам (слепые игроки 23.12): свет ткани вокруг узла — перевес, коса к следующему бою — скорость.
// Ответ кладут в вид сети как есть: A.boj(svetUzla(...)). kosa 0…1 — докуда дотянулась коса; sila 0…1 — общий перевес; s — свет 12 частей боя по кругу, 0…1
// (svet_dno — свет части, где игрок не вёл: ткань там тусклая, но не чёрная). Старая победа без следа → null: ткань узла остаётся как есть.
export function svetUzla(z, vremya, K) {
  const o = oblikPamyati(z, vremya, K); if (!o) return null; const O = K.oblik, s = (z.p || z).s;
  return { kosa: o.kosa / O.kosa_uzlov, sila: o.sila, s: s.map(v => lim(O.svet_dno + Math.max(0, v) / O.sila_poln)) };
}
// Прирост узла в миг возврата с боя: свет «до» и «после» и фаза f 0…1 → свет кадра. Сначала вспыхивает ткань вокруг узла (с перелётом vspyshka и возвратом),
// потом коса бежит от прежней длины к новой. Ничего не убывает: каждое число кадра не меньше «до». Нет «до» (первая победа) — рост с нуля.
export function prirostUzla(doB, posle, f, K) {
  if (!posle) return null; const O = K.oblik, a = doB || { kosa: 0, sila: 0, s: posle.s.map(() => O.svet_dno) }, gl = x => x * x * (3 - 2 * x), u = gl(lim(f / O.prirost_svet)), v = gl(lim((f - O.prirost_svet * 0.6) / (1 - O.prirost_svet * 0.6))), vs = 1 + O.vspyshka * Math.sin(Math.PI * lim(f / O.prirost_svet));
  return { kosa: a.kosa + (posle.kosa - a.kosa) * v, sila: a.sila + (posle.sila - a.sila) * u, s: posle.s.map((b, i) => Math.min(1, (a.s[i] + (b - a.s[i]) * u) * (b > a.s[i] ? vs : 1))) };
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
;(globalThis.__sb || (globalThis.__sb = {}))['0a00508'] = 1;
