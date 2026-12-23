// oblik.js — облик боя для клетки сети (версия 3.0; АРИЗ design/neon_svobodno/ocenka_2112/ariz_zvezda_bez_treh.md, раздел «Облик боя»).
// Одна чистая функция: из записи следа боя и лучшего времени — четыре числа от 0 до 1. Ничего не рисует и не хранит, THREE не знает.
// Рисует хозяин сети (rozhdenie.js, dom_*): vel → полнота кроны, yama → тёмное ядро в теле, konec → один длинный отросток, skoro → длина главного побега, znak → общая сила клетки.
// В строке боя сети (neon_set_boi) те же числа зовут коротко: v = vel, y = yama, f = konec.
// Числа: neon.json → svob.ocenka.oblik и svob.ocenka.odna (vel_ves, vyrval). След: neon_sled_urovni[бой] = { s: доли перевеса −1…1, y: яма }.
import { vel as velChastej, sila } from './ocenka.js?b=edc6290';
const lim = v => Math.max(0, Math.min(1, v));
// sled — запись следа или пусто; vremya — лучшее время боя в секундах или пусто; zapas — запас сил из записи сети (в облик пока не входит:
// его уже показывает рост клетки, одно и то же дважды не мерим); K — svob.ocenka.
// Старая победа без следа → null: такую клетку отличают от плохого боя, её облик не «нули», а «неизвестен».
export function oblik(sled, vremya, zapas, K) {
  if (!sled || !sled.s || !sled.s.length) return null;
  const O = K.oblik, N = sled.s.length; let p = N; while (p > 0 && sled.s[p - 1] > 0) p--; // p — с какой части боя игрок вёл уже до конца
  return {
    vel: velChastej(sled.s) / N, // какую долю боя игрок вёл
    yama: lim((sled.y || 0) / O.yama_poln), // насколько глубоко падал перед победой
    skoro: vremya > 0 ? lim((O.medlenno_s - vremya) / (O.medlenno_s - O.bystro_s)) : O.skoro_bez_vremeni, // насколько быстро взял
    konec: N > 1 ? lim(p / (N - 1)) : 0, // насколько поздно взял верх: 0 — вёл с начала, 1 — перевес пришёл в последней части
    znak: sila(sled, K.odna) / 4, // сила знака: 0,25 «вырвал в конце», 0,5 бой, 0,75 «вёл весь бой», 1 затмение
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['edc6290'] = 1;
