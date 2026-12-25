// Какая пауза стоит в этой сборке: галочка sv_pauza2 (neon.json → opyty; ручной выбор игрока — neon_opyty). Одна на поход и на другие игры.
import { galki } from '../opyty.js?b=6a2e4bd';
export const pauza = (opyty, v = '') => { let r = {}; try { r = JSON.parse(localStorage.getItem('neon_opyty')) || {}; } catch (_) {}
  return import((galki(opyty, r).sv_pauza2 ? './pauza.js' : '../pauza.js') + v); };
;(globalThis.__sb || (globalThis.__sb = {}))['6a2e4bd'] = 1;
