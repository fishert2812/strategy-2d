// Замер экранов: игра сама считает плавность на каждом своём экране (design/neon_nagrev/ariz_zamer_iphone_2312.md; Роман 21.12: «Почему так грееется ?»).
// Кадр не хранится: он прибавляет единицу в корзину своего экрана. Памяти в кадре не просим, таймеров и своей связи нет: счёт едет полем zamer
// в письме партии и в записи «выход» (posylka.js). Числа — neon.json → zamer. Разбор — ../zamer_razbor.mjs. Сторож — test_svob_zamer.mjs.
// В счёте: имя экрана, число кадров, секунды захода. Имён, адресов, места и размера экрана нет.
// Порция (то, что отдаёт zabrat): { k — номер порции с загрузки страницы, z — 4 случайных знака этой загрузки (перезагрузка в том же заходе начинает k с 1: разбор различает порции по id + z + k),
//   s — секунда с загрузки, rz — разрывов (страница была скрыта), zv — зависаний (страница на виду, а кадра не было дольше razryv_ms: в счёт кадров и в среднюю не идёт, лежит в r),
//   sn — пауз дольше son_ms на виду: вероятный сон телефона, не зависание (поля нет, если не было),
//   osh: 1 — замер сломался и выключился до конца загрузки (счёт до поломки цел),
//   e: { экран: [кадров, сумма мс, самый долгий мс, [корзины интервалов], [корзины занятости главного потока], перерисовок,
//        кадров браузера с пальцем на холсте, перерисовок с пальцем, из них рисовальщик сам считал покоем, зависаний, сумма зависаний мс] } — хвост из нулей срезан (и у корзин, и у строки после 5-го числа);
//      перерисовок (6-е число) — сколько раз рисовальщик экрана позвал ris(движение); 0 — не звал (в покое меню рисуют реже, чем браузер даёт кадры: это не тревога);
//      палец замер видит сам (pointerdown на холсте … pointerup/cancel), рисовальщику не верит: мало перерисовок при пальце — рывки под пальцем;
//      экран из одних зависаний тоже получает строку (кадров 0);
//      строка «экран>» — первые vhod_s секунд после смены экрана (перелёт, загрузка); «prochee» — экраны сверх ekranov;
//   m: [[минута захода, главный экран минуты, кадров, средняя мс, кадров дольше dolgij_ms, замеров занятости потока, из них дольше zanyat_ms, кадров в корзине «30 в секунду»]] — хвост из нулей после 5-го числа срезан,
//   r: [[секунда захода, экран, мс, мс от смены экрана]] — самые долгие кадры,
//   net — сколько строк экранов не влезло в znakov знаков }. Порция не длиннее znakov: место под net держится всегда; не влезают минуты — уходят самые ранние;
// не влезают экраны — первыми идут те, где провели больше времени (а не где больше кадров: медленный экран не теряется), строки «экран>» — последними.
// Замер не может уронить игру: ошибка внутри tik выключает его молча, zabrat и vzglyad вместо исключения отдают null (письмо партии и «выход» уходят без поля zamer).
// Корзина числа: первая граница, в которую оно влезает (≤); больше всех границ — последняя корзина.
export const korzina = (G, ms) => { let i = 0; while (i < G.length && ms > G[i]) i++; return i; };
const bezHvosta = (a, ot, n) => { while (n > 0 && !a[ot + n - 1]) n--; const r = new Array(n); for (let i = 0; i < n; i++) r[i] = a[ot + i]; return r; };

// K — neon.json → zamer; ekran() — имя экрана сейчас (дешёвая, зовётся каждый кадр); sreda — подставные часы, канал и документ для теста.
export function sozdatZamer(K, ekran, sreda = {}) {
  if (!K || !K.vkl) return { tik() {}, ris() {}, zabrat: () => null, vzglyad: () => null, ekran, vkl: false }; // выключен: кадр ничего не платит, слушателей нет
  const G = K.korziny, GR = K.korziny_rab, NK = G.length + 1, NR = GR.length + 1, E = K.ekranov + 1 /* последний — «prochee» */, R = E * 2 /* вторая половина — строки «вход» */, vhodMs = K.vhod_s * 1000, I30 = korzina(G, 1000 / 30), SON = K.son_ms || 30000, ZAN = K.zanyat_ms || 16;
  const chasy = sreda.chasy || (() => performance.now()), dok = sreda.dok || (typeof document !== 'undefined' ? document : null), kan = sreda.kanal !== undefined ? sreda.kanal : typeof MessageChannel !== 'undefined' ? new MessageChannel() : null, okno = sreda.okno !== undefined ? sreda.okno : typeof window !== 'undefined' ? window : null;
  const imena = [], nomer = new Map(), kor = new Uint32Array(R * NK), rab = new Uint32Array(R * NR), kadrov = new Uint32Array(R), risov = new Uint32Array(R), palK = new Uint32Array(R), palR = new Uint32Array(R), palP = new Uint32Array(R), zvN = new Uint32Array(R), zvMs = new Float64Array(R), summa = new Float64Array(R), dolg = new Float32Array(R);
  const minEk = new Uint32Array(E), minuty = [], NRY = K.ryvkov, ryMs = new Float32Array(NRY), ryS = new Float32Array(NRY), ryOt = new Float32Array(NRY), ryE = new Int16Array(NRY);
  const zagr = String(sreda.z || Math.random().toString(36).slice(2, 6)).padEnd(4, '0').slice(0, 4); // метка загрузки страницы
  let zavis = 0, tekR = -1, slom = false, proshl = 0, t0 = 0, tek = null, ti = 0, smena = 0, skryt = false, razryvov = 0, k = 1, schet = 0, rabNow = 0, rabRyad = -1, minN = 0, minK = 0, minS = 0, minD = 0, minR = 0, minR16 = 0, minK30 = 0, ryN = 0, son = 0, palec = 0;
  const bezNulej = st => { while (st.length > 5 && !st[st.length - 1]) st.pop(); return st; };
  const imya = r => (r % E === E - 1 ? 'prochee' : imena[r % E]) + (r >= E ? '>' : '');
  const nomerEkrana = im => { let n = nomer.get(im); if (n === undefined) { if (imena.length >= E - 1) return E - 1; n = imena.push(String(im).slice(0, 20)) - 1; nomer.set(im, n); } return n; }; // новое имя — раз за заход, не в каждом кадре
  const minuta = () => { let g = 0; for (let i = 1; i < E; i++) if (minEk[i] > minEk[g]) g = i; return bezNulej([minN, imya(g), minK, Math.round(minS / minK * 10) / 10, minD, minR, minR16, minK30]); };
  const minutaVon = () => { if (minK) { minuty.push(minuta()); if (minuty.length > K.minut) minuty.shift(); } minK = minS = minD = minR = minR16 = minK30 = 0; minEk.fill(0); }; // раз в минуту
  function ryvok(now, r, d) { let i = ryN; if (ryN < NRY) ryN++; else { i = 0; for (let j = 1; j < NRY; j++) if (ryMs[j] < ryMs[i]) i = j; if (ryMs[i] >= d) return; } ryMs[i] = d; ryS[i] = (now - t0) / 1000; ryOt[i] = now - smena; ryE[i] = r; }
  if (kan) kan.port1.onmessage = () => { if (rabRyad < 0) return; const r = rabRyad; rabRyad = -1; if (skryt) return; const b = chasy() - rabNow; rab[r * NR + korzina(GR, b)]++; minR++; if (b > ZAN) minR16++; }; // первый свободный миг после кадра: столько главный поток был занят (наш код всех циклов, стили, раскладка)
  if (dok && dok.addEventListener) dok.addEventListener('visibilitychange', () => { if (dok.hidden) { skryt = true; palec = 0; } });
  if (okno && okno.addEventListener) { const op = { passive: true, capture: true }, vniz = () => { if (palec > 0) palec--; }; // палец на холсте: один пассивный слушатель на событие; рисовальщик может ошибочно считать палец покоем, поэтому ему не верим
    okno.addEventListener('pointerdown', e => { if (e.target && e.target.tagName === 'CANVAS') palec++; }, op); okno.addEventListener('pointerup', vniz, op); okno.addEventListener('pointercancel', vniz, op); }
  function tik(now) { if (slom) return; try { tik0(now); } catch (_) { slom = true; tekR = -1; } } // первой строкой каждого кадра браузера, на любом экране, ДО requestAnimationFrame: исключение отсюда остановило бы игру
  function ris(dvizhenie) { if (tekR < 0) return; risov[tekR]++; if (palec) { palR[tekR]++; if (!dvizhenie) palP[tekR]++; } } // рисовальщик экрана зовёт раз за свою перерисовку: dvizhenie — сам считает, что идёт движение (палец, перелёт), а не покой (имя рисовальщика не хранится: на экране он один)
  function tik0(now) {
    const pr = proshl, im = ekran(); proshl = now; tekR = -1;
    if (im !== tek) { tek = im; smena = now; ti = nomerEkrana(im); }
    if (!pr) { t0 = now; skryt = !!(dok && dok.hidden); return; }
    const d = now - pr; if (!(d > 0)) return;
    if (skryt) { if (dok && dok.hidden) return; skryt = false; razryvov++; return; } // страницу скрывали: не кадр; кадр, пришедший ещё при скрытой странице, метку не снимает (иначе пауза после него запишется зависанием)
    if (d > SON) { son++; return; } // на виду, а кадра не было дольше son_ms: вероятный сон телефона без события браузера, не зависание
    const r = now - smena < vhodMs ? ti + E : ti;
    if (d > K.razryv_ms) { zavis++; zvN[r]++; zvMs[r] += d; if (d > dolg[r]) dolg[r] = d; ryvok(now, r, d); return; } // страница на виду, а кадра не было: зависание — в список рывков и в свой счёт, не в среднюю
    const ki = korzina(G, d); tekR = r; kor[r * NK + ki]++; kadrov[r]++; if (palec) palK[r]++; summa[r] += d; if (d > dolg[r]) dolg[r] = d;
    const m = (now - t0) / 60000 | 0; if (m !== minN) { minutaVon(); minN = m; } minK++; minS += d; minEk[ti]++; if (d > K.dolgij_ms) minD++; if (ki === I30) minK30++;
    if (d > K.ryvok_ms) ryvok(now, r, d);
    if (++schet >= K.kazhdyj) { schet = 0; if (kan && rabRyad < 0) { rabNow = now; rabRyad = r; kan.port2.postMessage(0); } }
  }
  function sobrat() { // не в кадре: в конце партии и при сворачивании
    let vsego = 0; const ryady = []; for (let r = 0; r < R; r++) if (kadrov[r] || zvN[r]) { ryady.push(r); vsego += kadrov[r]; } if (!vsego && !razryvov && !zavis && !son) return null;
    const ry = []; for (let i = 0; i < ryN; i++) ry.push([Math.round(ryS[i]), imya(ryE[i]), Math.round(ryMs[i]), Math.round(ryOt[i])]); ry.sort((a, b) => b[2] - a[2]);
    const o = { k, z: zagr, s: Math.round((proshl - t0) / 1000), rz: razryvov, zv: zavis, ...(son ? { sn: son } : {}), ...(slom ? { osh: 1 } : {}), e: {}, m: (minK ? [...minuty, minuta()] : minuty).slice(-K.minut), r: ry }, dl = () => JSON.stringify(o).length, MESTO_NET = 12 /* `,"net":999` — место держим всегда */;
    while (dl() + MESTO_NET > K.znakov && o.r.length) o.r.pop(); // сначала уходят самые короткие рывки,
    while (dl() + MESTO_NET > K.znakov && o.m.length) o.m.shift(); // потом самые ранние минуты: поздние нужнее (падение скорости к концу)
    let ost = K.znakov - dl() - MESTO_NET, net = 0; const ves = r => summa[r] + zvMs[r]; ryady.sort((a, b) => (a >= E) - (b >= E) || ves(b) - ves(a)); // первыми — экраны, где провели больше времени (кадры и зависания); строки «экран>» — последними: не влезает хвост
    for (const r of ryady) { const st = [kadrov[r], Math.round(summa[r]), Math.round(dolg[r]), bezHvosta(kor, r * NK, NK), bezHvosta(rab, r * NR, NR), risov[r], palK[r], palR[r], palP[r], zvN[r], Math.round(zvMs[r])]; bezNulej(st);
      const n = JSON.stringify(imya(r)).length + JSON.stringify(st).length + 2; if (!net && n <= ost) { o.e[imya(r)] = st; ost -= n; } else net++; } // первая не влезшая строка закрывает список: порядок важнее плотной набивки
    if (net) o.net = net; return o;
  }
  const tiho = f => () => { try { return f(); } catch (_) { return null; } }; // сбой замера не теряет письмо партии и запись «выход»
  function zabrat() { const o = sobrat(); if (!o) return null; k++; kor.fill(0); rab.fill(0); kadrov.fill(0); risov.fill(0); palK.fill(0); palR.fill(0); palP.fill(0); zvN.fill(0); zvMs.fill(0); summa.fill(0); dolg.fill(0); minuty.length = 0; minK = minS = minD = minR = minR16 = minK30 = 0; minEk.fill(0); ryN = 0; razryvov = 0; zavis = 0; son = 0; return o; }
  return { tik, ris, zabrat: tiho(zabrat), vzglyad: tiho(sobrat), ekran, vkl: true };
}
;(globalThis.__sb || (globalThis.__sb = {}))['f9b0748'] = 1;
