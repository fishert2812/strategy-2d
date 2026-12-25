// Сценарий пробы в симуляторе (app/proba/Proba.swift). Живёт только в сборке Debug: его вставляет в страницу CapacitorView.swift.
// Игру не трогает: раз в 0,1 с читает её состояние и отдаёт тесту — какой экран, где кнопки и планеты, что летит, что записано в прогресс.
(function () {
  var chitat = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (_) { return null; } }, tZv = 0, mig = 0, shir0 = innerWidth + '×' + innerHeight, ushla = false, kadrov = 0, dolgij = 0, prosh = performance.now();
  (function kadr() { var t = performance.now(); dolgij = Math.max(dolgij, t - prosh); prosh = t; if (ushla) kadrov++; requestAnimationFrame(kadr); })(); // сколько кадров страница нарисовала после заставки
  // что страница увидела от пальца: по этому тест отличает касание, потерянное симулятором, от потерянного игрой
  var sob = []; ['touchstart', 'touchend', 'touchcancel', 'pointerdown', 'pointerup', 'pointercancel', 'click'].forEach(function (t) { addEventListener(t, function (e) { var b = e.target && e.target.closest && e.target.closest('[data-m], .mn .igrat'); sob.push(Math.round(performance.now()) + ' ' + t + (e.isTrusted ? ':' : '*:') + (b ? b.dataset.m || 'igrat' : (e.target && (e.target.id || e.target.tagName)) || '?')); if (sob.length > 20) sob.shift(); }, true); });
  // теряла ли страница экран: отдельно от касаний, иначе «палец не дошёл» не отличить
  var okno = []; ['blur', 'focus', 'neaktivno', 'pagehide', 'resize', 'visibilitychange'].forEach(function (t) { (t === 'visibilitychange' ? document : window).addEventListener(t, function () { okno.push(Math.round(performance.now()) + ' ' + t); if (okno.length > 12) okno.shift(); }); });
  // Кнопка «Играть» под пальцем: новое меню «вся сеть», главный экран, прежнее меню — та, что видна и ничем не накрыта
  var IGRAT = ['.mn:not(.zanyat) .gl.igrat', '.dv.gv:not([hidden]) [data-k=glav]', '#menu.on [data-m="dalshe"]'];
  function igrat() {
    for (var i = 0; i < IGRAT.length; i++) {
      var e = document.querySelector(IGRAT[i]), r = e && e.getBoundingClientRect(); if (!r || !r.width) continue;
      var x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y);
      if (t && e.contains(t)) return [x, y];
    }
    return null;
  }
  setInterval(function () {
    var N = window.__neon, S = N && N.S, m = document.querySelector('#menu'), zg = document.querySelector('#zagruzka'), vidno = !!m && /\bon\b/.test(m.className), kn = {}, zv = chitat('neon_zv_urovni');
    if (zv && !tZv) tZv = Date.now();
    var bezMenyu = !!window.__zhduMenyu && !window.__menyu, zast = !zg || zg.classList.contains('ushla'); // заставка ушла, а новое меню ещё собирается: под ней мелькает прежний главный
    if (N && zast && bezMenyu) mig++;
    var gotovo = ushla = !!N && zast && !bezMenyu;
    var mn = document.querySelector('.mn'), seti = !!mn && mn.getBoundingClientRect().width > 0 && !!window.__menyu && window.__menyu.sost().vidno; // новое меню на экране
    var tma = seti && mn.classList.contains('tma'), ig = gotovo ? igrat() : null, boj = !!S && !vidno && !seti && !S.itog; if (ig) kn.dalshe = ig;
    var ob = document.querySelector('.dv.it:not([hidden]) [data-k=eshche]'), or = ob && ob.getBoundingClientRect(); if (S && S.itog === 2 && or && or.width) kn.eshche = [or.left + or.width / 2, or.top + or.height / 2]; // поражение: «Ещё раз»
    var vid = seti ? mn : vidno ? m : null, schet = seti ? mn.querySelector('.schet .n') : null; // счёт взятых боёв, как его видит игрок
    window.webkit.messageHandlers.proba.postMessage(JSON.stringify({
      igra: (window.__proba || {}).imya || 'neon', igrok: localStorage.getItem('neon_igrok') || '', versiya: N ? N.D.versiya : 0, shir: innerWidth, vys: innerHeight, zapas: window.__zapas || null, shir0: shir0, kadrov: kadrov, dolgij: Math.round(dolgij), stranice: Math.round(performance.now()), oshibka: (document.querySelector('#oshibka') || {}).textContent || '',
      menu: !gotovo ? '' : tma ? 'tma' : ig ? 'dom' : '', seti: seti, mig: mig * 100, kn: kn, tekst: vid ? vid.innerText.replace(/\s+/g, ' ').slice(0, 200) : '', schet: schet ? +schet.textContent || 0 : -1,
      sob: sob.join(' '), okno: okno.join(' '), blok: chitat('neon_blok'), zvezdy: zv, t_zv: tZv, itog: S ? S.itog : 0, t: S ? S.t : 0,
      letit: boj ? S.voiny.filter(function (w) { return w.vlad === 1; }).length : 0, boj: boj,
      doma: S ? S.doma.map(function (d) { var p = N.vPx(d.x, d.y); return { v: d.vlad, n: Math.floor(d.n), x: p[0], y: p[1] }; }) : [] }));
  }, 100);
})();
