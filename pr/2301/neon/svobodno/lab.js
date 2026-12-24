// lab.js — кому показывать лабораторию (доска, строка 14; АРИЗ design/neon_dom/ariz_lab_1812.md).
// Лаборатория — это переключатель «Обычная / Свободный выстрел» на доме и окно галочек (долгое нажатие на номер версии в настройках).
// Игроку она не нужна. Она включена на телефоне, если: адрес с ?lab=1 (запоминается), или на телефоне уже стоят ручные галочки
// (телефоны Романа и Давида: их галочки и присланные им ссылки ничего не теряют). ?lab=0 выключает.
// GS: ruchnye() — ручные галочки, ne_lab — галочки настроек игрока (не считаются). K: Q — параметры адреса, mem — память телефона.
export function sozdat(GS, K) {
  const KL = 'neon_lab', pis = v => { try { K.mem.setItem(KL, v); } catch (_) {} }, chit = () => { try { return K.mem.getItem(KL); } catch (_) { return null; } };
  const q = K.Q.get('lab'); if (q === '1' || q === '0') pis(q);
  return { da() { const z = chit(); if (z === '1' || z === '0') return z === '1'; if (Object.keys(GS.ruchnye()).some(k => !GS.ne_lab.includes(k))) { pis('1'); return true; } return false; } };
}
;(globalThis.__sb || (globalThis.__sb = {}))['6c405a0'] = 1;
