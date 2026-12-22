// Родной запас прогресса: страница пишет в localStorage, а каждую запись и каждое удаление повторяет родной код (Zapas.swift).
// Зачем: WKWebView кладёт localStorage на диск с задержкой, а при нехватке места iOS может стереть данные сайта целиком.
// Сценарий идёт до кода игры (document start). Снимок запаса {n, d} вписывает Zapas.swift при запуске — в строку «var R».
// Кто прав при расхождении: у кого больше номер записи n. Номер растёт с каждой записью и лежит и в телефоне, и в запасе.
// Запас новее — телефон приводится к запасу целиком, с удалениями: «Сброс прогресса» не воскресает. Иначе запас равняется по телефону.
// Журналы и письма (neon_logi, neon_zhurnal, neon_otlov, neon_otchet) в запас не идут: они большие и прогрессом не являются.
(function () {
  var H = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.zapas;
  if (!H || location.protocol !== 'capacitor:') return;
  var R = __ZAPAS__, L = window.localStorage, S = Storage.prototype, set = S.setItem, del = S.removeItem, chist = S.clear, N = '_zapas_n';
  var mimo = function (k) { return k === N || /neon_(logi|zhurnal|otlov|otchet)$/.test(k); };
  var vse = function () { var o = {}; for (var i = 0; i < L.length; i++) { var k = L.key(i); if (!mimo(k)) o[k] = L.getItem(k); } return o; };
  var n = +L.getItem(N) || 0, bylo = n, put = 'sverka', k, o;
  try {
    if (R.n > n) {
      o = vse(); for (k in o) if (!(k in R.d)) del.call(L, k);
      for (k in R.d) set.call(L, k, R.d[k]);
      n = R.n; set.call(L, N, n); put = 'vosstanovil';
    } else H.postMessage({ vse: vse(), n: n });
  } catch (_) { put = 'oshibka'; }
  window.__zapas = { put: put, n_tel: bylo, n_zap: R.n, klyuchej: Object.keys(R.d).length };
  var shlyu = function (t) { n++; set.call(L, N, n); t.n = n; try { H.postMessage(t); } catch (_) {} };
  S.setItem = function (k, v) { set.call(this, k, v); if (this === L && !mimo(String(k))) shlyu({ k: String(k), v: String(v) }); };
  S.removeItem = function (k) { del.call(this, k); if (this === L && !mimo(String(k))) shlyu({ k: String(k) }); };
  S.clear = function () { chist.call(this); if (this === L) shlyu({ vse: {} }); };
})();
