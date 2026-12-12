// Проба блока (design/kniga_dovodki/01_put_po_bloku.md, раздел 6): по адресу ?etalon=1 игра ведёт отдельный прогресс —
// каждый ключ localStorage получает приставку «et_». Основной прогресс игрока не читается и не меняется. Грузится до всех модулей.
(function () { try { if (!new URLSearchParams(location.search).get('etalon')) return; var P = 'et_', S = Storage.prototype, g = S.getItem, s = S.setItem, r = S.removeItem, moj = function (x) { return x === window.localStorage; };
  S.getItem = function (k) { return g.call(this, moj(this) ? P + k : k); }; S.setItem = function (k, v) { return s.call(this, moj(this) ? P + k : k, v); }; S.removeItem = function (k) { return r.call(this, moj(this) ? P + k : k); };
  window.__etalon = { osn: function (k) { return g.call(window.localStorage, k); }, steret: function () { for (var i = localStorage.length - 1; i >= 0; i--) { var k = localStorage.key(i); if (k && k.indexOf(P) === 0) r.call(localStorage, k); } } }; } catch (_) {} })();
