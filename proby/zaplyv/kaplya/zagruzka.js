// Загрузочный экран «Капли»: пока игра качает свои файлы, на экране стеклянная спираль ДНК, испечённая заранее (dnk/pech_dnk.cjs).
// Роман 26.11 22:02: «загрузка идет какое то время черным экраном сделай - какой то загрузочный экран!… ДНК… Сделай круто».
// 27.11: «провал дизайнера! Ни разу не эффектно как на референсах!… Обе спирали и в игре заменить. Качественно!»;
// 28.11: «тебе нужно добиться студийного качества хотя бы в визуале и взаимодействии». Образец — его стеклянная спираль с тёплыми перекладинами.
// Урок 28.11 (откат #556): живая 3D-сцена рядом с игрой отнимала главный поток, игра стартовала в 10 раз медленнее. Поэтому здесь
// нет WebGL: фон и 16 кадров вращения — готовые картинки, спираль проявляется снизу вверх по настоящей загрузке, кадры плавно сменяются.
// Блок вида 29.11 (проверка f5d8013: «ДНК на загрузке 15 к/с, полоса сверху, счётчик стоит на 90 %»): холста больше нет. Кадры спирали — слои
// картинок, их сменяет анимация прозрачности; спираль открывает «штора» с фоном, которую двигает transform. Это работа композитора: она идёт
// 60 раз в секунду, даже когда главный поток занят разбором игры. Край шторы — маска с плавным переходом, а не 8 полос. Счётчик после
// последнего файла не стоит: ползёт к 99 %, пока игра собирает мир. Надписи гаснут первыми, потом тает картинка: «Капля» не ложится на верх игры.
(function () {
  'use strict';
  var W = window, D = document, KADROV = 16, PUT = 'kaplya/dnk/', SMENA = 0.325, KRAJ = 10;
  var box = D.createElement('div');
  box.id = 'zagruzka'; box.setAttribute('aria-label', 'Загрузка');
  box.style.cssText = 'position:fixed;inset:0;z-index:9999;pointer-events:none;transition:opacity .7s ease;overflow:hidden;background:radial-gradient(ellipse at 50% 45%,#2a2560 0%,#141a44 45%,#060818 100%);font-family:-apple-system,system-ui,sans-serif;color:#e8f4fa';
  var KART = 'position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;', css = '#zagruzka .zv{' + KART + 'opacity:0;will-change:opacity;visibility:hidden}#zagruzka .zv0{opacity:1}#zagruzka .zv.ok{visibility:visible}#zagruzka .zf{opacity:0;transition:opacity .4s ease}#zagruzka .zf.ok{opacity:1}';
  // слой k проявляется поверх прежнего за свою четверть круга и стоит до конца круга; пятый слой — снова кадр 0, под ним круг начинается заново без шва
  for (var k = 1; k <= KADROV; k++) { var a = (k - 1) / KADROV * 100, b = k / KADROV * 100; css += '@keyframes zg' + k + '{0%,' + a + '%{opacity:0}' + b + '%,100%{opacity:1}}#zagruzka .zv' + k + '{animation:zg' + k + ' ' + SMENA * KADROV + 's ease-in-out infinite}'; }
  css += '#zagruzka .zsh,#zagruzka .zsh img{transition:transform .5s linear;will-change:transform}#zagruzka .zt{transition:opacity .25s ease}#zagrBar{transition:transform .5s linear;transform-origin:0 50%;transform:scaleX(0)}';
  var html = '<style>' + css + '</style><img class="zf" alt="" style="' + KART + '" src="' + PUT + 'fon.jpg">';
  for (k = 0; k <= KADROV; k++) html += '<img class="zv zv' + k + '" alt="" decoding="async" src="' + PUT + 'v' + (k % KADROV) + '.webp">';
  // штора: тот же фон поверх спирали; уезжает вверх, а фон в ней едет вниз на столько же и стоит на месте. Нижний край шторы тает маской
  var MASKA = 'linear-gradient(#000 ' + (100 - KRAJ) + '%,transparent)';
  html += '<div class="zsh" style="position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;-webkit-mask-image:' + MASKA + ';mask-image:' + MASKA + ';background:radial-gradient(ellipse at 50% 45%,#2a2560 0%,#141a44 45%,#060818 100%)"><img class="zf" alt="" style="' + KART + '" src="' + PUT + 'fon.jpg"></div>' +
    '<div class="zt" style="position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top) + 34px);text-align:center;font-size:32px;font-weight:600;letter-spacing:1px;text-shadow:0 2px 18px rgba(0,0,0,.8)">Капля</div>' +
    '<div class="zt" style="position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 54px);text-align:center;font-size:16px;opacity:.85;text-shadow:0 1px 8px #000"><span id="zagrText">Собирается геном</span>' +
    '<div style="margin:12px auto 0;width:min(220px,55%);height:3px;border-radius:2px;background:rgba(255,255,255,.18);overflow:hidden"><i id="zagrBar" style="display:block;height:100%;width:100%;background:#ffe2c4;border-radius:2px"></i></div></div>';
  box.innerHTML = html;
  // картинка показывается только целиком: на медленной сети недокачанный фон стоял полосой сверху (проверка 29.11)
  [].forEach.call(box.querySelectorAll('img'), function (im) { function ok() { im.classList.add('ok'); } if (im.complete && im.naturalWidth) ok(); else im.addEventListener('load', ok); });
  D.body.appendChild(box); D.body.classList.add('zagr');
  var txt = box.querySelector('#zagrText'), bar = box.querySelector('#zagrBar'), sht = box.querySelector('.zsh'), shtFon = sht.firstChild, nadpisi = box.querySelectorAll('.zt');

  var KLUCH = 'kaplyaZagruzkaFaylov', ozhid = 78;
  try { ozhid = +W.localStorage.getItem(KLUCH) || 78; } catch (e) {}
  function faylov() { try { return performance.getEntriesByType('resource').length; } catch (e) { return 0; } }
  function gotova() { var z = W.zaplyvProbe; return !!(z && z.frames > 2); }

  var proc = -1, t0 = performance.now(), pred = t0, pokaz = 0, konec = -1, dolgo = false, ozhiv = false, osnova = 0, tOsn = 0, sdvig = -1;
  W.kaplyaZagruzka = { dolya: 0, ushla: false, risunkov: 0 };
  function kadr(seyc) {
    var t = (seyc - t0) / 1000, dt0 = (seyc - pred) / 1000, dt = Math.min(0.05, dt0); pred = seyc;
    var gt = gotova();
    if (gt && W.kaplyaZagruzka.gotovaS == null) { W.kaplyaZagruzka.gotovaS = t; try { W.localStorage.setItem(KLUCH, String(faylov())); } catch (e) {} }
    // доля: файлы дают до 0,85; дальше счётчик не стоит — ползёт к 0,99, пока игра собирает мир (раньше стоял на 90 % по 4 с)
    var f = Math.min(0.85, faylov() / ozhid * 0.85); if (f > osnova + 1e-6) { osnova = f; tOsn = t; }
    var cel = gt ? 1 : osnova + (0.99 - osnova) * (1 - Math.exp(-(t - tOsn) / 9));
    pokaz = Math.max(pokaz, pokaz + (cel - pokaz) * Math.min(1, gt ? Math.min(0.25, dt0) * 10 : dt * 2.5)); // игра готова — досборка по часам, а не по кадрам
    if (gt && pokaz > 0.98) pokaz = 1;
    W.kaplyaZagruzka.dolya = pokaz;
    // второй заход 29.11 («счётчик 1–2 с стоит на 90 %»): файлы скачаны, игра собирает мир и занимает страницу — цифры в это время обновить нечем.
    // Поэтому цифр больше нет: надпись «Капля оживает», а полоску дальше ведёт композитор одним долгим переходом, он идёт и при занятой странице.
    if (!ozhiv && !gt && !dolgo && !W.kaplyaStaryjSchet && osnova > 0.6 && t - tOsn > 0.7) { ozhiv = true; txt.textContent = 'Капля оживает'; bar.style.transition = 'transform 14s cubic-bezier(.3,.55,.6,1)'; bar.style.transform = 'scaleX(0.97)'; }
    if (ozhiv && gt && bar.style.transition.indexOf('14s') >= 0) { bar.style.transition = 'transform .25s linear'; bar.style.transform = 'scaleX(1)'; }
    if (pokaz === 1 && konec < 0) { konec = t; for (var i = 0; i < nadpisi.length; i++) nadpisi[i].style.opacity = '0'; D.body.classList.remove('zagr'); } // надписи гаснут первыми
    if (konec >= 0 && t - konec > 0.25) box.style.opacity = '0';
    if (konec >= 0 && t - konec > 1.05) { box.remove(); W.kaplyaZagruzka.ushla = true; return; }
    if (!gt && t > 30 && !dolgo) {
      dolgo = true; box.style.pointerEvents = 'auto'; txt.textContent = 'Долго грузится. Коснись, чтобы начать заново';
      box.addEventListener('click', function () { W.location.reload(); });
    }
    var pr = Math.round(pokaz * 100); // надпись и полоску трогаем, только когда сменился процент: меньше работы странице
    if (pr !== proc && !ozhiv) { proc = pr; if (!dolgo) txt.textContent = 'Собирается геном · ' + pr + '%'; bar.style.transform = 'scaleX(' + pr / 100 + ')'; }
    var sd = Math.round(pokaz * 200) / 2; // штора: сдвиг в процентах высоты, шагом в полпроцента; между шагами её ведёт transition
    if (sd !== sdvig) { sdvig = sd; var y = sd * (100 + KRAJ) / 100; sht.style.transform = 'translateY(' + -y + '%)'; shtFon.style.transform = 'translateY(' + y + '%)'; W.kaplyaZagruzka.risunkov++; }
    W.requestAnimationFrame(kadr);
  }
  W.requestAnimationFrame(kadr);
})();
