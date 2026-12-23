// Звуковой язык «Неона» (галочка zvuk8): звук рождается из событий партии, громкость — по важности для игрока.
// Своё взятое и потерянное — громко, чужая мелочь — тихо, шум (каждая вылетевшая искра, каждый удар) — молчит.
// Числа — neon.json (zvuk8): gromkost[имя звука] — множитель громкости, 0 — молчит; prochee — для остальных.
export const imyaZvuka = imya => String(imya).replace(/\d+$/, '').replace(/^m\d+$/, 'm');
export function gromkost(Z, imya) { if (!Z) return 1; const k = Z.gromkost[imyaZvuka(imya)]; return k == null ? Z.prochee : k; }
;(globalThis.__sb || (globalThis.__sb = {}))['43bc2b8'] = 1;
