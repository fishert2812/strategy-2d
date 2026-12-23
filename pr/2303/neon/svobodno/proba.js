// Копия «Свободный выстрел (проба)» (адрес /neon/svobodno/): у копии свой прогресс — каждый ключ localStorage получает приставку «sv_».
// Основной прогресс игрока не меняется. При первом входе копия один раз берёт прогресс основной игры (кроме писем логов, журнала, недоигранной партии и копии в сети),
// Адрес PR берёт прогресс «Свободного выстрела», если он есть (O).
// чтобы игрок продолжил со своего места. Грузится до всех модулей.
(function () { try { var P = 'sv_pr2303_', S = Storage.prototype, g = S.getItem, s = S.setItem, r = S.removeItem, L = window.localStorage, moj = function (x) { return x === L; };
  if (!g.call(L, P + '_gotovo')) { for (var i = 0, kk = [], O = P !== 'sv' + '_' && g.call(L, 'sv_neon_blok') ? 'sv_' : ''; i < L.length; i++) kk.push(L.key(i)); kk.forEach(function (K) { if (!K || K.indexOf(O + 'neon_') !== 0) return; var k = K.slice(O.length); if (k && k !== 'neon_logi' && k !== 'neon_zhurnal' && k !== 'neon_blok_sohr' && k !== 'neon_sohr' && k !== 'neon_kopiya' && k !== 'neon_otlozh') s.call(L, P + k, g.call(L, K)); }); s.call(L, P + '_gotovo', '1'); }
  S.getItem = function (k) { return g.call(this, moj(this) ? P + k : k); }; S.setItem = function (k, v) { return s.call(this, moj(this) ? P + k : k, v); }; S.removeItem = function (k) { return r.call(this, moj(this) ? P + k : k); };
} catch (_) {} })();
window.__proba = { imya: 'svobodno_pr2303' }; // метка пробы в письмах журнала: разбор не смешивает её партии с основной игрой
