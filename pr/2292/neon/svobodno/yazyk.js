// Язык игры: русский или английский. Русские строки — neon.json → tekst, перевод — en.json (те же ключи).
// Выбор: neon_yazyk в телефоне (настройки игрока), иначе язык браузера: начинается с «ru» — русский, остальным английский.
// Перевод накладывается поверх русских строк при загрузке: нет английской строки — остаётся русская.
export const YAZYKI = ['ru', 'en'];
export function yazyk(ls, nav) { let v = null; try { v = String(ls.getItem('neon_yazyk') || '').replace(/"/g, ''); } catch (_) {} return YAZYKI.includes(v) ? v : /^ru/i.test(nav || '') ? 'ru' : 'en'; }
const sliv = (a, b) => { for (const k in b || {}) { if (k === '_') continue; if (typeof b[k] === 'string') { if (typeof a[k] === 'string') a[k] = b[k]; } else if (b[k] && a[k] && typeof a[k] === 'object') sliv(a[k], b[k]); } };
// E — en.json: tekst (строки игры), dannye (слова из других разделов neon.json тем же путём), zakony (имя и суть закона по ключу галочки)
export function nalozhit(D, E) { sliv(D.tekst, E.tekst); sliv(D, E.dannye); for (const o of D.opyty || []) if (E.zakony && E.zakony[o.k]) sliv(o, E.zakony[o.k]); return D; }
// имена блоков, уровней и стражей (urovni.json собирает design/neon_urovni/sobrat.py, перевод лежит отдельно: en.json → urovni)
export function nalozhitUrovni(UJ, U) { if (!UJ || !U) return UJ; const im = (o, s) => { if (o && typeof s === 'string') o.imya = s; };
  (U.bloki || []).forEach((b, i) => { const q = UJ.bloki[i]; if (!q) return; im(q, b.imya); (b.urovni || []).forEach((s, j) => im(q.urovni[j], s)); }); (U.strazhi || []).forEach((s, i) => im(UJ.strazhi[i], s)); return UJ; }
// слова карты-галактики (galaktika.json): имена и виды звёзд, стражей, спутников, подписи, имена лишних уровней — en.json → galaktika, тем же путём
export function nalozhitGal(GJ, G) { if (GJ && G) sliv(GJ, G); return GJ; }
;(globalThis.__sb || (globalThis.__sb = {}))['8eadabb'] = 1;
