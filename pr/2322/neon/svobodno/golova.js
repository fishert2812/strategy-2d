// У залпа есть голова: первые искры яркие и крупные, дальше по залпу искры тускнеют; встречные залпы держатся правой стороны (svob.vid.golova, 23.12, АРИЗ design/neon_svobodno/ariz_skreshchennye_zalpy_2312.md).
// Только вид: полёт, попадание и счёт искр ведёт sim.js. Нет раздела — искры залпа одинаковы.
const mesto = new Map();
export const novyjKadr = () => mesto.clear();
// место искры в залпе, что сейчас в воздухе: 0 — голова; голова долетела — головой становится следующая. S.voiny хранит искры в порядке вылета
export function nomer(w) { if (w.z == null) return -1; const n = mesto.get(w.z) || 0; mesto.set(w.z, n + 1); return n; }
// доля «головы» 1…0 по месту в залпе
export const dolya = (K, n) => n < K.golov ? 1 : Math.max(0, 1 - (n - K.golov + 1) / K.spad);
// сдвиг вправо по ходу, клеток: у стрелка (proshla) и перед целью (ostalos) его нет
export const polosa = (K, proshla, ostalos) => K.pravo * Math.max(0, Math.min(1, proshla / K.razgon, ostalos / K.razgon));
export function vid(K, w, m, mc, belyj, iz, c) {
  const n = nomer(w); if (n < 0) return;
  const d = dolya(K, n), ug = m.rotation.z, r = polosa(K, iz ? Math.hypot(w.x - iz.x, w.y - iz.y) - iz.R : 9, Math.hypot(c.x - w.x, c.y - w.y) - c.R);
  mc.lerp(belyj, K.bel * d).multiplyScalar(K.svet[0] + (K.svet[1] - K.svet[0]) * d); const s = K.razmer[0] + (K.razmer[1] - K.razmer[0]) * d; m.scale.x *= s; m.scale.y *= s;
  m.position.x += Math.sin(ug) * r; m.position.y -= Math.cos(ug) * r;
}

// Пока летят залпы, отростки планет гаснут: росли куда попало и читались выстрелами в другую сторону. Доля их яркости 1…prochie, плавно за tiho_s
let tiho = 1;
export const otrostki = (K, S, dt) => tiho += ((S && S.voiny.length ? K.prochie : 1) - tiho) * Math.min(1, dt / K.tiho_s);
;(globalThis.__sb || (globalThis.__sb = {}))['61cf153'] = 1;
