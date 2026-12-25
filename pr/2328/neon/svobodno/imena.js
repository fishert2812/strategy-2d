// Имя игрока из набора слов (правило Apple 1.2: свободного текста от игроков в игре нет).
// Имя — это одно число `im` (0…2³²−1): по сети идёт число, а слова каждый телефон берёт свои, на своём языке
// (neon.json → imena, английские — en.json → dannye.imena, тот же порядок). Чужой текст на экран не попадает никогда.
// Старая версия игры числа не шлёт: тогда число считаем из номера игрока (hesh), имя у него всегда одно и то же.
export const hesh = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export const godno = im => Number.isInteger(im) && im >= 0 && im <= 0xFFFFFFFF;
export const chislo = (im, id) => godno(im) ? im : hesh(id);
export const sluchajnoe = () => crypto.getRandomValues(new Uint32Array(1))[0];
export function imya(I, im) { const A = I.pervoe, B = I.vtoroe, n = I.chislo_do - I.chislo_ot + 1;
  return `${A[im % A.length]} ${B[Math.floor(im / A.length) % B.length]} ${I.chislo_ot + Math.floor(im / (A.length * B.length)) % n}`; }
// Режим приложения: имена только из набора. dom.js спрашивает его, когда druzya.js ещё не создан: тогда имени друга на доме нет, а не чужой текст.
export const vNabore = Q => (typeof window !== 'undefined' && !!window.Capacitor) || Q.get('imena') === 'nabor';
;(globalThis.__sb || (globalThis.__sb = {}))['6a2e4bd'] = 1;
