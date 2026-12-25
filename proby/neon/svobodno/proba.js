// Копия «Свободный выстрел (проба)» (адрес /neon/svobodno/): у копии свой прогресс — каждый ключ localStorage получает приставку «sv_».
// Основной прогресс игрока не меняется. При первом входе копия один раз берёт прогресс основной игры (кроме писем логов, журнала, недоигранной партии и копии в сети),
// чтобы игрок продолжил со своего места. Грузится до всех модулей.
// Память сайта запрещена (Safari «Блокировать все cookie»): само чтение window.localStorage бросает ошибку, и игра не открывалась (проверка 25.12, А2).
// Ставим память на время вкладки: игра идёт, только не сохраняется; main.js говорит об этом игроку (window.__bezPamyati: 1 — запрещена, 2 — полна).
(function () { var est = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); }, V = { getItem: function (k) { return est(this, k) ? this[k] : null; }, setItem: function (k, v) { this[k] = String(v); }, removeItem: function (k) { delete this[k]; }, clear: function () { for (var k in this) if (est(this, k)) delete this[k]; }, key: function (i) { var k = Object.keys(this)[i]; return k === undefined ? null : k; } };
  Object.defineProperty(V, 'length', { get: function () { return Object.keys(this).length; } });
  ['localStorage', 'sessionStorage'].forEach(function (im) { try { window[im].getItem('_'); } catch (_) { try { Object.defineProperty(window, im, { configurable: true, value: Object.create(V) }); window.__bezPamyati = 1; } catch (_) {} } }); })();
(function () { try { var P = 'sv_', S = Storage.prototype, g = S.getItem, s = S.setItem, r = S.removeItem, L = window.localStorage, moj = function (x) { return x === L; };
  if (!g.call(L, P + '_gotovo')) { for (var i = 0, kk = []; i < L.length; i++) kk.push(L.key(i)); kk.forEach(function (k) { if (k && k.indexOf('neon_') === 0 && k !== 'neon_logi' && k !== 'neon_zhurnal' && k !== 'neon_blok_sohr' && k !== 'neon_sohr' && k !== 'neon_kopiya' && k !== 'neon_otlozh') s.call(L, P + k, g.call(L, k)); }); s.call(L, P + '_gotovo', '1'); }
  S.getItem = function (k) { var q = moj(this) ? P + k : k; return moj(this) && Z && Object.prototype.hasOwnProperty.call(Z, q) ? Z[q] : g.call(this, q); }; S.removeItem = function (k) { var q = moj(this) ? P + k : k; if (moj(this)) delete Z[q]; return r.call(this, q); };
  // Память сайта полна: запись бросала ошибку посреди конца боя, поле застывало и победа пропадала (проверка 25.12, А1). Все записи идут через эту одну:
  // сначала освобождаем место (письма журнала важны нам, а не игроку), не помогло — держим значение до закрытия вкладки, бой и меню идут дальше.
  var Z = {}; S.setItem = function (k, v) { var q = moj(this) ? P + k : k; try { s.call(this, q, v); if (moj(this)) delete Z[q]; } catch (e) { if (!moj(this)) return;
    try { r.call(this, P + 'neon_logi'); r.call(this, P + 'neon_zhurnal'); s.call(this, q, v); delete Z[q]; } catch (_) { Z[q] = String(v); window.__bezPamyati = window.__bezPamyati || 2; } } };
} catch (_) {} })();
window.__proba = { imya: 'svobodno' }; // метка пробы в письмах журнала: разбор не смешивает её партии с основной игрой
