// Партия с другом по сети. Хозяин (позвал) считает партию по правилам sim.js тактами onlajn.takt_s и шлёт другу
// номера тактов и посылы; друг повторяет те же такты у себя и раз в snimok_tikov сверяется со снимком хозяина.
// Друг видит поле повёрнутым: его Ядро внизу и голубое, как в одиночной игре. Бота, лестницы и аномалий нет.
import { svyaz, vkladki } from './svyaz.js';

export function sozdat(c) { // c: D, $, shag, poslat, novaya(pov), menu(v), S() — что даёт main.js
  const D = c.D, O = D.onlajn, $ = c.$, DT = O.takt_s, sw = v => v === 1 ? 2 : v === 2 ? 1 : v;
  let rol = '', kod = '', sv = null, igra = false, K = null, P = null, tik = 0, nakop = 0, slyshal = 0, gost = '', moj = 'g' + Math.random().toString(36).slice(2, 9);
  let znaet = false, zad = 0, vhod = [], ishod = [], poslK = 0, rtt = 0, pingT = 0, pingE = 0, itogK = 0, itog = 0, konecT = 0, ya = false, on = false, schet = [0, 0], stat = '';
  let zhivT = 0, kh = 0, prik = {}, snimki = {}, V = null, sled = {}; // sled — отпечатки поля по тактам для сверки в проверке // друг: до какого такта знает хозяина, посылы и снимки по тактам, повёрнутое поле
  const rng = S => { S.r = () => { let a = S.rs = (S.rs + 0x6D2B79F5) >>> 0, t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const otpechatok = () => { sled[tik] = K.doma.map(d => d.vlad + ':' + Math.floor(d.n)).join(' '); delete sled[tik - 600]; };
  const snimok = () => JSON.parse(JSON.stringify(K, (k, v) => k === 'sob' ? [] : v));
  const tekst = t => { const e = $('onl'); e.textContent = t; e.classList.toggle('on', !!t); };
  const dolya = (S, iz) => { const d = S.doma[iz]; return d ? Math.ceil((Math.floor(d.n) - d.ochered.reduce((s, o) => s + o.ost, 0)) * D.posyl.dolya) : 0; };

  let brI = 0, brFix = false, nenajden = false;
  function soedinit(b = 0) { // ящики по очереди: какой ответил за 5 с, тот и наш; друг по ссылке идёт ровно в ящик хозяина (&b=)
    if (sv) sv.zakryt(); brI = b % O.brokery.length; const br = O.brokery[brI], my = rol, t = setTimeout(() => { if (sv && !sv.gotov() && rol === my && !brFix) soedinit(b + 1); }, 5000);
    sv = (new URLSearchParams(location.search).get('svyaz') === 'vkladki' ? vkladki : svyaz)(br, `s2d-neon/${kod}/${rol === 'h' ? 'g' : 'h'}`, `s2d-neon/${kod}/${rol}`, pismo, s => { if (s === 'svyaz') clearTimeout(t); if (rol === my && !K) ekran(); });
  }
  function start(semya) { // новая партия у обоих: одни и те же числа, расклад по semya
    igra = true; zhivT = 0; znaet = rol === 'g'; itog = itogK = 0; konecT = 0; ya = on = false; tik = 0; nakop = 0; vhod = []; ishod = []; poslK = 0; prik = {}; snimki = {}; kh = 0; slyshal = performance.now();
    c.novaya({ semya, ur: 0, zakon: '', stol: '', onlajn: Object.fromEntries(O.vkl.map(k => [k, true])) }); K = c.S(); K.botT = 1e12; K.rs = K.rs0 = semya >>> 0; rng(K); P = c.P();
    if (rol === 'g') { V = { ...K, doma: K.doma.map(() => ({})), voiny: [], uzly: [], sob: [], poslano: 0, kasaniy: 0, zahvatov: 0 }; vid([]); }
    document.body.classList.add('onl'); c.menu(''); tekst(''); $('podskazka').textContent = 'Ты голубой, друг розовый. Вперёд!';
  }
  function vid(sob) { // поле друга: тот же мир, повёрнутый на пол-оборота, свои и чужие поменялись цветами
    const doma = K.doma.map((a, i) => Object.assign(V.doma[i] || {}, a, { x: -a.x, y: -a.y, vlad: sw(a.vlad) }));
    Object.assign(V, { t: K.t, doma, itog: sw(itog), voiny: K.voiny.map(w => ({ ...w, vlad: sw(w.vlad), x: -w.x, y: -w.y })), uzly: K.uzly.map(u => ({ id: u.id, x: -u.x, y: -u.y, kto: [null, u.kto[2], u.kto[1]] })) });
    for (const e of sob) { const q = { ...e }; for (const k of ['vlad', 'kto', 'byl']) if (k in q) q[k] = sw(q[k]); if (q.x != null) { q.x = -q.x; q.y = -q.y; } if (q.tip === 'sshibka') { q.a = e.b; q.b = e.a; } if (q.tip === 'zahvat' && q.vlad === 1) V.zahvatov++; V.sob.push(q); }
  }
  function pismo(m) {
    if (m.ot === moj || (rol === 'h' && gost && m.ot !== gost) || (rol === 'g' && m.komu && m.komu !== moj)) return;
    slyshal = performance.now();
    if (rol === 'h') {
      if (m.t === 'privet' && !igra && !gost) { gost = m.ot; start(nachat()); }
      else if (m.t === 'privet' && igra && m.ot === gost && !znaet) sv.poslat({ t: 'start', ot: moj, komu: gost, semya: K.rs0, ver: D.versiya });
      else if (m.t === 'g') { znaet = true; if (m.c) for (const [iz, v] of m.c) vhod.push({ k: tik + 1, iz, v, kto: 2 }); if (m.p) pingE = m.p; if (m.r) rtt = m.r; }
    } else {
      if (m.t === 'start' && m.komu === moj) { if (m.ver !== D.versiya) stat = 'У друга другая версия игры. Обновите страницу у обоих.'; start(m.semya); }
      else if (m.t === 'h' && igra) { kh = Math.max(kh, m.k); for (const q of m.c) (prik[q[0]] = prik[q[0]] || []).push(q); if (m.s && m.sk > tik) snimki[m.sk] = m.s; if (m.i) { itog = m.i; itogK = m.k; } if (m.e) rtt = performance.now() - m.e; }
    }
    if (m.t === 'esche') { on = true; const z = $('ktext').querySelector('.drzh'); if (z) z.textContent = 'Друг хочет реванш!'; if (ya && rol === 'h') novaya(); }
    if (m.t === 'ushel' && K) bezDruga('Друг вышел из партии — победа твоя.');
  }
  function bezDruga(t) { // друг ушёл или пропал: партия встаёт, победа у оставшегося; после конца — только надпись
    if (!igra) { on = false; const z = $('ktext').querySelector('.drzh'); if (z) z.textContent = 'Друг вышел.'; return; }
    igra = false; itog = rol === 'h' ? 1 : 2; itogK = tik; K.itog = itog; const S = c.S(); S.itog = 1; ON.konec(S); $('ktext').insertAdjacentHTML('afterbegin', t + '<br>'); tekst(''); }
  const nachat = () => { const s = (crypto.getRandomValues(new Uint32Array(1))[0] % 1e9) | 0; sv.poslat({ t: 'start', ot: moj, komu: gost, semya: s, ver: D.versiya }); return s; };
  function novaya() { const s = nachat(); start(s); }

  function shagHoz(dtR) {
    if (igra && znaet && performance.now() - slyshal > O.poterya_s * 1000) bezDruga('Связь с другом пропала — победа твоя.');
    const zhdu = !znaet || performance.now() - slyshal > O.zhdat_s * 1000; tekst(!znaet ? 'Друг подключается…' : zhdu ? 'Друг не на связи — ждём…' : stat);
    if (zhdu && !itog) return K; nakop = Math.min(nakop + dtR, 0.5);
    zad = Math.min(O.zaderzhka_max, Math.round(rtt / 2000 / DT) + O.bufer_tikov); let snap = null, sk = 0; // свой посыл хозяин отдаёт так же поздно, как доходит посыл друга
    while (nakop >= DT && !itog) { nakop -= DT; tik++;
      for (const q of vhod.filter(q => q.k <= tik)) { if (K.doma[q.iz] && K.doma[q.iz].vlad === q.kto && c.poslat(K, P, q.iz, q.v)) ishod.push([tik, q.iz, q.v]); }
      vhod = vhod.filter(q => q.k > tik); c.shag(K, P, DT); otpechatok(); if (K.itog) { itog = K.itog; itogK = tik; }
      if (tik % O.snimok_tikov === 0 || itog) { snap = snimok(); sk = tik; } }
    const t = performance.now();
    if (tik - poslK >= O.paket_tikov || snap || (itog && t - konecT > 1000)) { if (itog) konecT = t; sv.poslat({ t: 'h', ot: moj, k: tik, c: ishod, s: snap || (itog ? snimok() : null), sk: snap ? sk : tik, i: itog, e: pingE }); ishod = []; poslK = tik; pingE = 0; }
    return K;
  }
  function shagGost(dtR) {
    const t = performance.now(); if (igra && t - slyshal > O.poterya_s * 1000) bezDruga('Связь с другом пропала — победа твоя.'); if (t - pingT > 1000) { pingT = t; sv.poslat({ t: 'g', ot: moj, p: t, r: rtt }); }
    tekst(t - slyshal > O.zhdat_s * 1000 && !itog ? 'Нет связи с другом — ждём…' : stat);
    const sob = [], cel = kh - O.bufer_tikov; nakop = Math.min(nakop + dtR, 0.5); let n = Math.floor(nakop / DT); nakop -= n * DT;
    if (cel - tik > 30) n = cel - tik; else if (cel - tik > 3) n++; n = Math.min(n, kh - tik);
    for (let j = 0; j < n; j++) { tik++;
      for (const [, iz, v] of prik[tik] || []) c.poslat(K, P, iz, v); delete prik[tik];
      c.shag(K, P, DT); if (K.itog && !(itog && tik >= itogK)) K.itog = 0; // конец партии объявляет только хозяин
      otpechatok(); sob.push(...K.sob.filter(e => e.tip !== 'konec')); K.sob.length = 0; // события своего такта — до снимка, иначе пропадут
      if (snimki[tik]) { K = snimki[tik]; rng(K); delete snimki[tik]; }
      if (itog && tik >= itogK) { K.itog = itog; sob.push({ tip: 'konec', kto: itog }); n = 0; } }
    V.sob.length = 0; if (!(itog && tik >= itogK && !sob.length)) vid(sob); return V; // после конца поле не трогаем: идёт смена цветов победителя
  }

  function ekran(v = rol) { // экраны в окне меню: позвать, войти по коду, ждать
    const e = $('menu'); e.className = 'on dom drug'; const ssyl = ssylka();
    const sost = sv && sv.gotov() ? (v === 'h' ? 'Ждём друга… Партия начнётся сама, как только он откроет ссылку.' : 'Связь есть, жду начала…') : 'Подключаюсь…';
    e.innerHTML = v === 'h' ? `<h1>С ДРУГОМ</h1><p>Код игры</p><p class="kod">${kod}</p><button class="gl" data-m="d_slat">Отправить ссылку</button><p class="tih" id="dsost">${sost}</p><p class="tih">${ssyl}</p><button class="vtor" data-m="d_otmena">Отмена</button>`
      : v === 'g' ? `<h1>С ДРУГОМ</h1><p>Вхожу в игру ${kod}</p><p class="tih">${nenajden ? 'Игра не отвечает. Проверь код или попроси у друга новую ссылку.' : sost}</p><button class="vtor" data-m="d_otmena">Отмена</button>`
      : `<h1>С ДРУГОМ</h1><p>Отправь другу ссылку. Он откроет её — и партия начнётся.</p><button class="gl" data-m="d_pozvat">Позвать друга</button><p class="tih">Друг уже прислал код?</p><input id="dkod" inputmode="numeric" maxlength="5" placeholder="код"><button class="vtor" data-m="d_kod">Войти по коду</button><p class="tih" id="dsoob"></p><button class="vtor" data-m="d_otmena">Назад</button>`;
  }
  const ssylka = () => `${location.origin}${location.pathname}?drug=${kod}${brI ? '&b=' + brI : ''}`;
  function vyjti(skazat = true) { if (sv) { if (skazat && K) sv.poslat({ t: 'ushel', ot: moj }); sv.zakryt(); } const byl = !!K; sv = null; rol = ''; igra = false; gost = ''; schet = [0, 0]; K = V = null; tekst(''); document.body.classList.remove('onl'); if (byl) c.novaya(); }
  function voiti(k, b = null) { vyjti(false); rol = 'g'; kod = k; brFix = b != null; nenajden = false; soedinit(b || 0); const t0 = performance.now(); ekran(); try { history.replaceState(null, '', location.pathname + location.search.replace(/[?&]drug=\d+/, '').replace(/^&/, '?')); } catch (_) {} const t = setInterval(() => { if (rol !== 'g' || K) return clearInterval(t); sv && sv.poslat({ t: 'privet', ot: moj }); if (!nenajden && performance.now() - t0 > O.iskat_s * 1000) { nenajden = true; ekran(); } }, 800); }

  $('menu').addEventListener('click', async e => { const b = e.target.closest('button'), k = b && b.dataset.m; if (!k || !k.startsWith('d_')) return;
    if (k === 'd_pozvat') { vyjti(false); rol = 'h'; kod = String(10000 + crypto.getRandomValues(new Uint32Array(1))[0] % 90000); soedinit(); ekran(); }
    else if (k === 'd_kod') { const v = ($('dkod').value || '').replace(/\D/g, ''); if (v.length === 5) voiti(v); else $('dsoob').textContent = 'Код — это 5 цифр'; }
    else if (k === 'd_slat') { const url = ssylka(), t = `Сыграем в Неон? Открой: ${url}`; window.__onlajn.ssylka = url;
      try { await navigator.share({ title: 'Неон', text: t, url }); } catch (o) { if (o && o.name === 'AbortError') return; try { await navigator.clipboard.writeText(t); b.textContent = 'Скопировано! Вставь другу'; } catch (_) { b.textContent = 'Скопируй ссылку ниже'; } } }
    else if (k === 'd_otmena') { vyjti(); c.menu('dom'); }
    else if (k === 'd_dalshe') c.menu('');
    else if (k === 'd_sdatsya') { vyjti(); c.menu('dom'); } });
  const lovit = (id, f) => document.addEventListener('click', e => { if (rol && e.target.closest('#' + id)) f(e); }, true);
  lovit('esche', e => { e.stopImmediatePropagation(); ya = true; sv.poslat({ t: 'esche', ot: moj }); $('esche').textContent = on ? 'Начинаем!' : 'Ждём друга…'; if (rol === 'h' && on) novaya(); });
  lovit('vmenu', () => vyjti());
  lovit('pz', e => { if (!igra) return; e.stopImmediatePropagation(); const m = $('menu'); m.className = 'on pauza'; m.innerHTML = '<h1>С другом</h1><p class="tih">Партия идёт, пока вы оба в игре.</p><button class="gl" data-m="d_dalshe">Продолжить</button><button class="vtor" data-m="d_sdatsya">Сдаться и выйти</button>'; });
  document.addEventListener('visibilitychange', e => { if (rol && K) e.stopImmediatePropagation(); });
  window.addEventListener('pagehide', () => { if (sv && igra) sv.poslat({ t: 'ushel', ot: moj }); }); // закрыл вкладку — другу сразу победа, а не вечное ожидание
  setInterval(() => { if (rol && sv && ya && !igra && K) sv.poslat({ t: 'esche', ot: moj }); }, 1000); // «реванш» повторяем, пока друг не ответит: ящик может потерять письмо // свернул — партию не ставим на паузу меню: хозяин ждёт друга сам

  const ON = {
    idet: () => !!rol && !!K && (c.S() === K || c.S() === V), // после конца партии экран ещё наш: «Реванш» и счёт
    shag() { const t = performance.now(), dt = Math.min(0.5, (t - (zhivT || t)) / 1000); zhivT = t; return rol === 'h' ? shagHoz(dt) : shagGost(dt); }, // своё время, а не кадр: на медленном телефоне партия идёт с той же скоростью, что у друга
    poslat(S, P_, iz, v) { const k = dolya(S, iz); if (!k || S.doma[iz].vlad !== 1 || !igra) return 0;
      if (rol === 'h') vhod.push({ k: tik + 1 + zad, iz, v, kto: 1 }); else { sv.poslat({ t: 'g', ot: moj, c: [[iz, v]] }); V.poslano++; V.poslT = V.t; } return k; },
    konec(S) { const pob = S.itog === 1; igra = false; schet[pob ? 0 : 1]++; ya = on = false; const m = Math.floor(S.t / 60), s = Math.floor(S.t % 60);
      $('ktitul').textContent = pob ? 'ПОБЕДА!' : 'Ядро погасло!'; $('konec').className = 'on ' + (pob ? 'pobeda' : 'porazh'); $('esche').textContent = 'Реванш!';
      $('ktext').innerHTML = `<small>Партия с другом · ${m ? m + ' мин ' : ''}${s} с · захватов ${S.zahvatov || 0}</small><br>Счёт: ты ${schet[0]} — друг ${schet[1]}<br><span class="drzh"></span>`; },
    menu: () => ekran(''), voiti,
  };
  window.__onlajn = { ON, sost: () => ({ rol, kod, igra, tik, kh, rtt, itog, K, V, sled, vhod }) };
  return ON;
}
