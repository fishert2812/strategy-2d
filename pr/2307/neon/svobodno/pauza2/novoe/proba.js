// Проба паузы: свой прогресс, приставка «sv_pauza2_». При первом входе один раз берёт копию прогресса «Пробы 3.0» (sv_proba3_), чтобы игрок продолжил со своего боя.
// Прогресс «Пробы 3.0» и основной игры только читается, сюда ничего обратно не пишется. Грузится до всех модулей.
(function () { try { var P = 'sv_pauza2_', O = 'sv_proba3_', S = Storage.prototype, g = S.getItem, s = S.setItem, r = S.removeItem, L = window.localStorage, moj = function (x) { return x === L; };
  if (!g.call(L, P + '_gotovo')) { for (var i = 0, kk = []; i < L.length; i++) kk.push(L.key(i)); kk.forEach(function (k) { if (!k || k.indexOf(O + 'neon_') !== 0) return; var n = k.slice(O.length); if (n !== 'neon_logi' && n !== 'neon_zhurnal' && n !== 'neon_blok_sohr' && n !== 'neon_sohr' && n !== 'neon_kopiya' && n !== 'neon_otlozh') s.call(L, P + n, g.call(L, k)); }); s.call(L, P + '_gotovo', '1'); }
  S.getItem = function (k) { return g.call(this, moj(this) ? P + k : k); }; S.setItem = function (k, v) { return s.call(this, moj(this) ? P + k : k, v); }; S.removeItem = function (k) { return r.call(this, moj(this) ? P + k : k); };
} catch (_) {} })();
window.__proba = { imya: 'svobodno_pauza2' }; // метка пробы в письмах журнала: её партии не смешиваются с основной игрой
