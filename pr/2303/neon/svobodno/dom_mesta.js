// dom_mesta.js — где на сети живут режимы (дом «Сеть», числа neon.json → dom_set.mesta). Роман 23.12: «в ранжомный местах разные режимы - тогда будет стимул играть в них для того чтобы зажигать карту».
// У каждого режима одно тёмное место на боковой ветви. Победил в нём — место зажглось побегом сети, а режим переехал на другое тёмное. Все открытые режимы всегда видны разом: искать не надо.
// Места случайные, но свои и постоянные: телефон помнит зерно и дорогу каждого режима (neon_set_mesta). Режимы появляются понемногу, вместе с сетью.
import { sluchaj } from './dom_rost.js?b=43bc2b8';
const K = 'neon_set_mesta', chit = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (_) { return {}; } };
export function sozdat(N) {
  let zap = chit(K); if (!zap.z) zap = { z: 1 + Math.floor(Math.random() * 1e6), r: {} };
  const kod = k => [...k].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 9973, 7), VSEGO = N.ryadov * 2;
  // Режим виден, если сеть до него доросла или в него уже играли: сыгранное не отнимаем
  const otkryt = (k, i, n) => n >= (N.otkr[i] ?? N.otkr[N.otkr.length - 1]) || !!(chit('neon_rezhimy')[k] || {}).partij;
  // Свободное место: не занято другим режимом, не то же самое; ряды открываются снизу вверх, вслед за сетью
  function novoe(k, n, h) { const r = zap.r, zan = new Set(Object.values(r).map(q => q.s)), do_ = Math.min(VSEGO, 2 * (2 + Math.floor(n / N.ryad_boev))), sv = []; for (let i = 0; i < do_; i++) if (!zan.has(i)) sv.push(i); const L = sv.length ? sv : [...Array(VSEGO).keys()].filter(i => !zan.has(i)), rnd = sluchaj(zap.z + kod(k) * 13 + h * 977); rnd(); return L.length ? L[Math.floor(rnd() * L.length)] : h % VSEGO; }
  // Сверить места с записями режимов; вернуть режимы, где только что зажглось место
  function sverit(ks, n) { const R = chit('neon_rezhimy'), nov = []; for (const k of ks) { const p = (R[k] || {}).pobed || 0, q = zap.r[k] || (zap.r[k] = { s: novoe(k, n, 0), h: [] }); if (p > q.h.length + (q.b || 0)) { nov.push([k, q.s]); while (p > q.h.length + (q.b || 0)) { q.h.push(q.s); q.s = novoe(k, n, q.h.length + (q.b || 0)); if (q.h.length > N.pobegov) { q.h.shift(); q.b = (q.b || 0) + 1; } } } }
    try { localStorage.setItem(K, JSON.stringify(zap)); } catch (_) {} return nov; }
  // Начатый бой режима (rezhimy/zhdet.js пишет и возвращает, здесь только читаем): расстановка планет или null
  const nach = {}; let zapB = null; function nachatye() { let t = ''; try { t = localStorage.getItem('neon_rezhimy_boj') || ''; } catch (_) {} if (t === zapB) return; zapB = t; for (const k in nach) delete nach[k]; let V = {}; try { V = JSON.parse(t || '{}') || {}; } catch (_) {} for (const k in V) try { const S = JSON.parse(V[k].S), P = S.pl.filter(q => isFinite(q.x + q.y + q.r)); if (P.length > 1) { const v = Math.max(...P.map(q => Math.abs(q.y) + q.r)); nach[k] = { P: P.map(q => [q.x / v, q.y / v, q.r / v, q.vlad || 0]), zv: S.zv ? [S.zv.x / v, S.zv.y / v, S.zv.r / v] : null }; } } catch (_) {} }
  return { nachatye, nachat: k => nach[k] || null, otkryt, sverit, mesto: k => zap.r[k] ? zap.r[k].s : 0, zazhgli: () => Object.entries(zap.r).flatMap(([k, q]) => q.h.map((s, i) => [k, s, i + (q.b || 0)])), zerno: () => zap.z, vse: () => zap };
}
;(globalThis.__sb || (globalThis.__sb = {}))['43bc2b8'] = 1;
