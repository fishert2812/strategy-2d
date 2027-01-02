// Журнал уходит к нам сам (Роман 08.12: «Журнал ошибок то не для меня для тебя ! Я что должен постоянно фоткать сам ?»).
// После каждой партии телефон кладёт письмо в тот же бесплатный ящик MQTT, что у игры вдвоём, с хранением, под своей трубкой:
// s2d-neon/zh/<игрок>/<время>. В письме: версия, уровень, итог, время, касания, закон и события чёрного ящика этой партии.
// При поражении и при ошибке скрипта — ещё маленький снимок поля отдельным письмом (…/<время>/kadr), чтобы большой снимок не сорвал текст.
// Забираем мы: node proby/neon/zabrat_zhurnaly.mjs <папка>. Числа — neon.json → posylka. Игроку ничего нажимать не надо.
import { svyaz, vkladki } from './svyaz.js';
import { zakryt } from './zamok.js';
import { klyuch } from './urovni.js';
// Имя уровня в письме: «5.3», «5.1 переигровка», «с2» (страж), «вызов дня», «вдвоём», «узел 31».
export const urImya = (ub, p, sop) => p && p.zavtra ? 'звезда ' + p.zavtra.k.slice(1) : ub ? klyuch(ub) + (p && p.pere ? ' переигровка' : '') : p && p.vyzov ? 'вызов дня' : p && p.onlajn ? 'вдвоём' : 'узел ' + (sop ? sop.st : '—');

export const TRUBKA = 's2d-neon/zh';
const novyjId = () => [...crypto.getRandomValues(new Uint8Array(8))].map(x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');
export function igrok(ls = localStorage) { let id = ls.getItem('neon_igrok'); if (!id) { id = novyjId(); try { ls.setItem('neon_igrok', id); } catch (_) {} } return id; }

// Письмо партии из событий чёрного ящика: только события с начала этой партии, не больше sob_max.
export function pismo(K, o) { // o: { v, id, t, ur, itog, dlit, kasaniy, zakon, brosil, L: [[мс, вид, текст]], oshibok, ua }
  let i = o.L.length - 1; while (i > 0 && o.L[i][1] !== 'партия') i--;
  const sob = o.L.slice(Math.max(i, 0)).slice(-K.sob_max).map(e => [e[0] - o.t, e[1], e[2]]);
  return { v: o.v, id: o.id, t: o.t, ...(o.n != null ? { n: o.n } : {}), ur: o.ur, itog: o.itog, dlit: o.dlit, kasaniy: o.kasaniy, zakon: o.zakon || '', brosil: !!o.brosil, oshibok: o.oshibok, ua: o.ua, sob, ...(o.log ? { log: o.log } : {}) };
}
// Снимок поля: уменьшенный JPEG; не влез в предел — качество ниже, потом без снимка.
export function kadr(holst, K) {
  try { const w = K.kadr_shir, h = Math.round(holst.height * w / holst.width), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(holst, 0, 0, w, h);
    for (let q = K.kadr_kach; q >= 0.2; q -= 0.15) { const u = c.toDataURL('image/jpeg', q); if (u.length <= K.kadr_max) return u; } } catch (_) {}
  return null;
}

// Плавность партии на телефоне игрока (пункт 6 списка 08.12): интервалы кадров, пока идёт бой. Как у Google для игр:
// доля кадров дольше 34 и 50 мс, середина и 95-я доля. Пустой список — null.
// nash — мс нашего кода в тех же кадрах (пара к dt): nash_ser_ms и nash_p95_ms — середина и 95-я доля, dolgih_nash — в какой доле долгих кадров
// (дольше 34 мс) наш код занял больше NASH_MS. Долгий кадр при коротком нашем коде — время ушло в браузере или телефоне, не в игре.
export const NASH_MS = 16, DOLGIJ_MS = 34, DOLGIH_MAX = 60; // dolgie в письме: первые DOLGIH_MAX долгих кадров боя — [секунда партии, мс кадра, мс нашего кода, мс задержки начала, искр в полёте, мс нашего кода в прошлом кадре, хвост, затор]: видно, идут ли рывки ровным шагом, пачкой или вместе с искрами
// Куда ушёл долгий кадр (Неон 195). Интервал между двумя кадрами состоит из: нашего кода прошлого кадра; хвоста — работы браузера в главном потоке
// сразу после нашего кода (стили, раскладка, отправка рисунка видеочипу), до первого свободного мига; затора — самой долгой паузы пульса (таймер раз в
// posylka.puls_ms) в остатке интервала: главный поток был занят чужим делом (сеть, таймеры, касания, сборка мусора). Всё три малы, а кадр долгий —
// время ушло ниже главного потока: видеочип, сборщик кадров браузера, телефон. Хвост −1: свободного мига до следующего кадра не было вовсе (весь интервал — в заторе). hvost_p95_ms и zator_p95_ms — по всем кадрам боя (мерка шума),
// dolg_nash_ms, dolg_hvost_ms, dolg_zator_ms — середина по долгим кадрам.
export function plavnost(dt, nash, hvost, zator, pred) {
  if (!dt.length) return null; const b = dt.slice().sort((x, y) => x - y), q = k => Math.round(b[Math.min(b.length - 1, Math.floor(k * b.length))] * 10) / 10, dolya = m => Math.round(dt.filter(x => x > m).length / dt.length * 1000) / 10;
  const r = { kadrov: dt.length, k_s: Math.round(dt.length / (dt.reduce((x, y) => x + y, 0) / 1000)), ser_ms: q(0.5), p95_ms: q(0.95), dolshe34: dolya(34), dolshe50: dolya(50) };
  if (nash && nash.length === dt.length) { const n = nash.slice().sort((x, y) => x - y), qn = k => Math.round(n[Math.min(n.length - 1, Math.floor(k * n.length))] * 10) / 10; let dolgih = 0, nashih = 0; dt.forEach((d, i) => { if (d > 34) { dolgih++; if (nash[i] > NASH_MS) nashih++; } });
    r.nash_ser_ms = qn(0.5); r.nash_p95_ms = qn(0.95); r.dolgih_nash = dolgih ? Math.round(nashih / dolgih * 1000) / 10 : 0; }
  if (hvost && zator && pred && hvost.length === dt.length && zator.length === dt.length && pred.length === dt.length) { const kv = (a, k) => { const s = a.slice().sort((x, y) => x - y); return s.length ? Math.round(s[Math.min(s.length - 1, Math.floor(k * s.length))] * 10) / 10 : 0; }, dl = a => a.filter((_, i) => dt[i] > DOLGIJ_MS);
    r.hvost_p95_ms = kv(hvost, 0.95); r.zator_p95_ms = kv(zator, 0.95); r.dolg_nash_ms = kv(dl(pred), 0.5); r.dolg_hvost_ms = kv(dl(hvost), 0.5); r.dolg_zator_ms = kv(dl(zator), 0.5); }
  return r;
}
// Удержание: dni — { игрок: Set(номер дня) }, segodnya — номер сегодняшнего дня. D1/D7: из игроков, чей n-й день уже наступил, сколько играли в этот день.
export const uderzhanie = (dni, segodnya) => { const r = {}; for (const n of [1, 7]) { const kto = Object.values(dni).filter(s => s.size && Math.min(...s) + n <= segodnya); r['D' + n] = kto.length ? { igrokov: kto.length, vernulos: kto.filter(s => s.has(Math.min(...s) + n)).length } : null; } return r; };
// Счёт новичков (книга доводки, блок 2, задание Б2.0). Письмо «запуск» уходит при открытии игры, до первой партии: без него
// человек, который открыл игру и ушёл с первого экрана, для нас невидим. Письмо «первый ход» — первый посыл самой первой партии телефона.
// Имён и адресов в письмах нет: случайный номер телефона, версия, номер захода, сколько партий сыграно, сколько уровней взято, язык.
export const zapuskPismo = o => ({ v: o.v, id: o.id, t: o.t, vid: 'zapusk', n: o.n | 0, partij: o.partij | 0, urovnej: o.urovnej | 0, yazyk: String(o.yazyk || '').slice(0, 5), proba: String(o.proba || '').slice(0, 12), ua: o.ua });
export const hod1Pismo = o => ({ v: o.v, id: o.id, t: o.t, vid: 'hod1', sek: Math.round(o.sek * 10) / 10, proba: String(o.proba || '').slice(0, 12) });
// Письмо «выход» (design/neon_svobodno/ariz_vyhod_2212.md): игру свернули или закрыли. n — номер захода (как в письме «запуск»); ekran — что было на экране: boj, pauza, itog, dom и другие окна меню;
// knopka — последняя нажатая кнопка меню; ur — бой, который стоит следующим (или идёт); itog — чем кончилась последняя партия захода (1 победа, 2 поражение, 0 — партий не было), brosil — её бросили;
// posle_s — секунд от конца последней партии до ухода (−1 — партий не было); partij — партий за заход; boj_s — секунда идущего боя (0 — бой не идёт); dvoe — последняя партия была с другом по сети.
export const vyhodPismo = o => ({ v: o.v, id: o.id, t: o.t, vid: 'vyhod', n: o.n | 0, ekran: String(o.ekran || '').slice(0, 12), knopka: String(o.knopka || '').slice(0, 16), ur: String(o.ur || '').slice(0, 24), itog: o.itog | 0, brosil: !!o.brosil, posle_s: Math.round(o.posle_s ?? -1), partij: o.partij | 0, boj_s: Math.round(o.boj_s || 0), ...(o.dvoe ? { dvoe: true } : {}) });
// Воронка новичков. zapuski — письма «запуск» и «первый ход» [{ id, t, m }], partii — письма партий [{ id, t, m }] (m.itog 1 — победа).
// Новичок — телефон, у которого есть письмо «запуск» с partij 0. День — сутки по времени Романа (UTC+8).
// Ступени: открыл → первый ход → первая победа → pobed_n побед; вернулся — открыл игру или сыграл в другой день (только у тех, чей следующий день уже наступил).
export function voronka(zapuski, partii, seichas, pobedN = 5) {
  const den = t => Math.floor((t + 8 * 36e5) / 864e5), nov = new Map();
  for (const z of zapuski) if (z.m.vid === 'zapusk' && !z.m.partij && (!nov.has(z.id) || z.t < nov.get(z.id))) nov.set(z.id, z.t);
  const r = { otkryli: nov.size, hod: 0, pobeda: 0, pobedN: 0, pobed_n: pobedN, zhdali: 0, vernulis: 0, doHoda: [], ushliSrazu: 0 };
  for (const [id, t0] of nov) {
    const moi = partii.filter(x => x.id === id && x.t >= t0), h = zapuski.filter(x => x.id === id && x.m.vid === 'hod1'), pob = moi.filter(x => x.m.itog === 1).length;
    if (h.length || moi.length) r.hod++; else r.ushliSrazu++; if (h.length) r.doHoda.push(h[0].m.sek); if (pob) r.pobeda++; if (pob >= pobedN) r.pobedN++;
    if (den(seichas) > den(t0)) { r.zhdali++; if ([...zapuski.filter(x => x.id === id && x.m.vid === 'zapusk'), ...moi].some(x => den(x.t) > den(t0))) r.vernulis++; }
  }
  r.doHoda.sort((a, b) => a - b); r.doHodaSer = r.doHoda.length ? r.doHoda[Math.floor(r.doHoda.length / 2)] : null; return r;
}
// Запас неподтверждённых писем партий в телефоне (neon_logi): [[трубка, письмо, когда слали мс]]. Ящик держит письма недолго,
// поэтому телефон хранит их, пока сборщик не ответил «получил» в трубке zh_ok/<игрок>: { est: [t письма, …] }.
export const zapasPosle = (zapas, est) => zapas.filter(z => !est.includes(z[1].t)); // убрать полученные
export function zapasDobavit(zapas, K, trubka, pismo, kogda) { // новое письмо в запас; лишнее по числу и по знакам уходит с начала
  const z = [...zapas, [trubka, pismo, kogda]]; while (z.length > 1 && (z.length > K.hranit || JSON.stringify(z).length > K.hranit_max)) { const i = z.findIndex(x => !x[1].vid); z.splice(i > 0 && i < z.length - 1 ? i : 0, 1); } return z; } // отзыв и «сыграл» (у них есть vid) малы и редки: первыми уходят журналы партий
export const zapasPovtor = (zapas, K, seichas) => zapas.filter(z => seichas - z[2] >= K.povtor_min * 60000); // пора слать снова
// Счётчик кадров для плавности: бой и «вне боя» (карта, итоги, меню) копятся отдельно. Замер боя — ровно одна партия:
// nachalo() в начале партии стирает бой. Вне боя разрыв дольше razryv_ms (игра свёрнута) не кадр. Смена «бой — не бой» кадром не считается.
export function schetchikKadrov(razryv_ms) {
  let boj = [], vne = [], nash = [], dolgie = [], hvA = [], zatA = [], predA = [], proshl = 0, byl = null, zhdet = false, pred = 0, hv = -1;
  return { tik(now, vBoyu) { zhdet = false; if (proshl && now > proshl && vBoyu === byl) { const d = now - proshl, a = vBoyu ? boj : vne; if (a.length < 20000 && (vBoyu || d < razryv_ms)) { a.push(d); zhdet = vBoyu; } } proshl = now; byl = vBoyu; },
    nash(ms, zad = 0, iskr = 0, t = 0, zator = 0) { const p = pred, h = hv; pred = ms; hv = -1; if (!zhdet) return; nash.push(ms); predA.push(p); hvA.push(h); zatA.push(zator); zhdet = false; const d = boj[boj.length - 1]; if (d > DOLGIJ_MS && dolgie.length < DOLGIH_MAX) dolgie.push([Math.round(t * 10) / 10, Math.round(d), Math.round(ms), Math.round(zad), iskr, Math.round(p), Math.round(h), Math.round(zator)]); },
    hvost(ms) { hv = ms; }, // зовётся в первый свободный миг после нашего кода кадра: сколько мс браузер ещё держал главный поток // зовётся в конце кадра: сколько мс занял наш код в этом кадре боя (пара к интервалу кадра); zad — на сколько мс кадр начался позже своего срока (до нас работал другой код страницы), iskr — искр в полёте, t — секунда партии
    nachalo() { boj = []; nash = []; dolgie = []; hvA = []; zatA = []; predA = []; zhdet = false; }, zabrat() { const r = { boj, vne, nash, dolgie, hvost: hvA, zator: zatA, pred: predA }; boj = []; vne = []; nash = []; dolgie = []; hvA = []; zatA = []; predA = []; zhdet = false; return r; } };
}
// Волна рывков и чёткость поля (Неон 195, проба на телефоне). okno — последние кадры боя [мс кадра, мс нашего кода]. Долгих кадров в окне V.okno
// не меньше V.dolgih, и наш код в них короткий (не дольше NASH_MS) — поле рисуется в V.mnozh раза меньше точек по каждой стороне до конца партии.
// Рывки из-за видеочипа после этого уходят; рывки не из-за него остаются — письмо несёт счёт долгих кадров до и после (sost.chetk).
export function volnaReshit(okno, V) { if (!V || okno.length < V.okno) return false; let n = 0; for (const [d, nash] of okno) if (d > DOLGIJ_MS && nash <= NASH_MS) n++; return n >= V.dolgih;
}
export const NAPISAL = 'Написал: ';
export function sozdatPosylku(c) { // c: { D, Q, OT }
  const K = c.D.posylka, q = c.Q.get('posylka'), mozhno = !!(K && K.vkl && q !== 'net' && (q === 'test' || (!c.Q.get('bot') && !navigator.webdriver))); // роботы проверки и ?bot не пишут; ?posylka=test — в учебную трубку (и робот тоже: сторож пачки)
  const id = igrok(), ochered = [], kadry = []; let s = null, gotov = false, zakrytT = 0, oshibokPoslano = 0, pachkaT = 0, ushli = [];
  const SK = schetchikKadrov(K ? K.vne_razryv_ms : 1000), tik = SK.tik, nash = SK.nash; // зовётся каждый кадр: boj — идёт бой (не пауза, не меню)
  const tr = (t, k) => `${TRUBKA}${q === 'test' ? '_test' : ''}/${id}/${t}${k ? '/' + k : ''}`, trOk = `${TRUBKA}_ok${q === 'test' ? '_test' : ''}/${id}`, ls = localStorage;
  const zapas = () => { try { return JSON.parse(ls.getItem('neon_logi')) || []; } catch (_) { return []; } }, zapasV = z => { try { ls.setItem('neon_logi', JSON.stringify(z)); } catch (_) { try { ls.setItem('neon_logi', JSON.stringify(z.slice(-3))); } catch (_) {} } };
  const poluchil = m => { if (m && Array.isArray(m.est)) { const z = zapas(), z2 = zapasPosle(z, m.est); if (z2.length !== z.length) zapasV(z2); const v = vyhZ(), v2 = v.filter(x => !m.est.includes(x.t)); if (v2.length !== v.length) vyhV(v2); } }; // сборщик ответил: эти письма у него
  function otpravit(slushat = false) { // slushat — открыть связь и без писем: забрать ответ сборщика; // связь по требованию: открыли, отдали очередь, закрыли через zhdat_s
    if (!ochered.length && !slushat) return; clearTimeout(zakrytT);
    if (!s) s = (c.Q.get('svyaz') === 'vkladki' ? vkladki : svyaz)(c.D.onlajn.brokery[K.broker || 0], trOk, tr('x'), poluchil, st => { gotov = st === 'svyaz'; if (gotov) otpravit(); });
    if (gotov) while (ochered.length) { const [t, m, ushlo] = ochered.shift(); s.poslat(m, t, true); if (ushlo) ushlo(); }
    if (ushli.length) { const u = ushli, t = Date.now(); ushli = []; zapasV(zapas().map(x => u.includes(x[1].t) ? [x[0], x[1], t] : x)); } // письма партий ушли в ящик: в запасе у них теперь время отправки
    zakrytT = setTimeout(() => { if (s) s.zakryt(); s = null; gotov = false; }, K.zhdat_s * 1000);
  }
  const ZM = () => typeof window !== 'undefined' && window.__zamer; // замер экранов (zamer_ekranov.js): порция счёта кадров едет в письме партии (zabrat) и в записи «выход» (vzglyad, без сброса); разбор по номеру порции k берёт одну
  // Пачка (Роман 21.12: «Почему так грееется ?»; design/neon_nagrev/ariz_nagrev_2112.md): связь после каждой партии — это радио телефона на zhdat_s секунд
  // 31 раз за 22 минуты. Письмо партии ждёт в запасе со временем отправки 0 («ещё не слали»). Связь открывается, когда таких писем pachka,
  // или самому старому pachka_min минут, или игру свернули или закрыли, или связь всё равно нужна (отчёт игрока, ошибка, запуск) — и отдаёт все разом.
  // Не успело уйти (закрыли вкладку) — письмо лежит в запасе и уходит при следующем запуске игры.
  const neposl = () => zapas().filter(z => !z[2]);
  function vse() { clearTimeout(pachkaT); pachkaT = 0; vyhodVOchered(); for (const x of neposl()) if (!ochered.some(y => y[0] === x[0])) ochered.push([x[0], x[1], () => ushli.push(x[1].t)]); ochered.push(...kadry.splice(0)); otpravit(); }
  function partiya(o, holst) { // o — как в pismo, без L/id/v; holst — поле после render()
    if (!mozhno) return null; const t = Date.now(), p = pismo(K, { ...o, t, id, v: c.D.versiya, L: c.OT.spisok(), oshibok: c.OT.oshibok(), ua: navigator.userAgent.slice(0, 140) });
    { const k = SK.zabrat(); p.plavn = plavnost(k.boj, k.nash, k.hvost, k.zator, k.pred); p.plavn_vne = plavnost(k.vne); if (k.dolgie.length) p.dolgie = k.dolgie; if (o.sost) p.sost = o.sost; { const zh = +ls.getItem('neon_zahodov') || 0; if (zh) p.zahod = zh; /* номер захода: партии одного открытия игры собираются вместе и сходятся с письмами «запуск» и «выход» */ } if (typeof window !== 'undefined' && window.__proba) p.proba = String(window.__proba.imya || '').slice(0, 12); /* состояние телефона в конце партии: звук, сворачивания, потери видеочипа */ } { const z = ZM() && ZM().zabrat(); if (z) p.zamer = z; } if (K.hranit) zapasV(zapasDobavit(zapas(), K, tr(t), p, 0)); else ochered.push([tr(t), p]); if (holst && (o.itog !== 1 || p.sob.some(e => e[1] === 'ОШИБКА'))) { const k = kadr(holst, K); if (k) { kadry.push([tr(t, 'kadr'), { t, kadr: k }]); while (kadry.length > K.hranit) kadry.shift(); } } /* снимок ждёт пачку в памяти вкладки: в запас телефона он не идёт, как и раньше */
    if (o.itog && !o.brosil) sygral();
    const z = neposl(); if (!K.hranit || z.length >= (K.pachka || 1)) vse(); else if (z.length && !pachkaT) /* письмо «сыграл» могло уже отдать весь запас */ pachkaT = setTimeout(vse, Math.max(0, z[0][1].t + (K.pachka_min || 0) * 60000 - Date.now())); return p;
  }
  function oshibka(holst) { // ошибка скрипта вне конца партии: события и снимок сразу, не больше oshibok_max за запуск
    if (!mozhno || oshibokPoslano >= K.oshibok_max) return; oshibokPoslano++; const t = Date.now();
    ochered.push([tr(t), pismo(K, { t, id, v: c.D.versiya, ur: 'ошибка', itog: 0, L: c.OT.spisok(), oshibok: c.OT.oshibok(), ua: navigator.userAgent.slice(0, 140) })]);
    const k = holst && kadr(holst, K); if (k) ochered.push([tr(t, 'kadr'), { t, kadr: k }]); vse();
  }
  // «Сообщить об ошибке»: отчёт чёрного ящика уходит тем же путём отдельным письмом (…/<время>/otchet). Длинный отчёт: начало и хвост в пределах otchet_max знаков.
  // Обещание: true — письмо ушло в ящик; false — слать нельзя или связи нет zhdat_s секунд (тогда игроку остаётся «Скопировать отчёт»).
  // slova — что игрок написал сам («Написать нам»): в отчёте они стоят строкой «Написал: …», уходят под замком (zamok.js): отчёты лежат в открытом репозитории. Замок не закрылся — не шлём, игроку остаётся «Скопировать».
  async function otchet(tekst, slova = '') {
    if (!mozhno) return false; if (slova) { const z = await zakryt(c.D.otzyv && c.D.otzyv.klyuch, slova).catch(() => null); if (!z || !tekst.includes(NAPISAL + slova)) return false; tekst = tekst.replace(NAPISAL + slova, () => NAPISAL + z); }
    const t = Date.now(), n = K.otchet_max, g = Math.round(n / 5), tx = tekst.length > n ? tekst.slice(0, g) + '\n…\n' + tekst.slice(g - n) : tekst;
    return new Promise(ok => { ochered.push([tr(t, 'otchet'), { v: c.D.versiya, id, t, otchet: tx }, () => ok(true)]); setTimeout(() => ok(false), K.zhdat_s * 1000); vse(); }); // отчёт игрока — сразу; письма партий из запаса уходят той же связью
  }
  // Запуск игры: письма, на которые сборщик не ответил дольше povtor_min минут, уходят снова (сначала слушаем ответ, он лежит в ящике с хранением).
  // Письма, которые не успели уйти ни разу (время отправки 0: игру закрыли до пачки), уходят тут же.
  function povtor() { const z = zapasPovtor(zapas(), K, Date.now()).filter(x => x[2]), n = neposl().length; if (!z.length && !n) return 0; const t = Date.now(); for (const x of z) ochered.push([x[0], x[1]]); if (z.length) zapasV(zapas().map(x => z.some(y => y[1].t === x[1].t) ? [x[0], x[1], t] : x)); vse(); return z.length + n; }
  // Счёт новичков: «запуск» — один раз на открытие вкладки (перезагрузка той же вкладки не в счёт), «первый ход» — один раз на телефон.
  function zapusk(o) { // o: { partij, urovnej, yazyk, proba }
    if (!mozhno || !K.zapusk) return null; let n = 1;
    try { if (sessionStorage.getItem('neon_zapusk')) return null; sessionStorage.setItem('neon_zapusk', '1'); n = (+ls.getItem('neon_zahodov') || 0) + 1; ls.setItem('neon_zahodov', String(n)); } catch (_) {}
    const t = Date.now(), m = { ...zapuskPismo({ ...o, v: c.D.versiya, id, t, n, ua: navigator.userAgent.slice(0, 140) }), ...metka }; if (K.hranit) zapasV(zapasDobavit(zapas(), K, tr(t, 'zapusk'), m, 0)); /* сразу в запас телефона: перезагрузил или закрыл игру раньше zapusk_s — письмо уйдёт при следующем открытии, зритель не выпадет из счёта */ setTimeout(() => { if (!K.hranit) ochered.push([tr(t, 'zapusk'), m]); vse(); }, K.zapusk_s * 1000); return m;
  }
  function hod1(o) { // o: { sek, proba } — первый посыл самой первой партии
    if (!mozhno || !K.zapusk) return null; try { if (ls.getItem('neon_hod1')) return null; ls.setItem('neon_hod1', '1'); } catch (_) {}
    const t = Date.now(), m = hod1Pismo({ ...o, v: c.D.versiya, id, t }); ochered.push([tr(t, 'hod1'), m]); otpravit(); return m;
  }
  // Письма открытого теста (АРИЗ design/otkrytyj_test/ariz_otzyv.md). «Сыграл»: доигран первый, второй, пятый бой телефона — уходит сразу, не с пачкой: кто закрыл игру после второго боя, иначе до нас не дойдёт.
  const OZ = c.D.otzyv, otkuda = () => { try { const v = (c.Q.get('ot') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 12); if (v && !ls.getItem('neon_ot')) ls.setItem('neon_ot', v); return ls.getItem('neon_ot') || ''; } catch (_) { return ''; } }, otk = otkuda(), metka = otk ? { ot: otk } : {}; // ?ot=rolik1 — из какого ролика пришёл, запоминается один раз
  const vZapas = (t, vid, m) => { if (K.hranit) zapasV(zapasDobavit(zapas(), K, tr(t, vid), m, 0)); else ochered.push([tr(t, vid), m]); vse(); }; // лежит в запасе, пока сборщик не ответил «получил»: без связи не пропадёт
  function sygral() { if (!OZ) return 0; let n = 1; try { n = (+ls.getItem('neon_doigral') || 0) + 1; ls.setItem('neon_doigral', String(n)); } catch (_) {} if (OZ.boi.includes(n)) { const t = Date.now() + 1; /* +1: запас различает письма по времени, а журнал этой же партии лёг в этот же миг */ vZapas(t, 'boj', { v: c.D.versiya, id, t, vid: 'boj', n, ...metka }); } return n; }
  // Отзыв: оценка 1–5 и слова под замком (zamok.js). Лежит в запасе телефона, пока сборщик не ответил «получил»
  async function otzyv(o) { if (!mozhno || !OZ) return null; const t = Date.now(), slova = o.slova ? await zakryt(OZ.klyuch, String(o.slova).slice(0, OZ.znakov)) : null, m = { v: c.D.versiya, id, t, vid: 'otzyv', ocenka: o.ocenka | 0, boev: +ls.getItem('neon_doigral') || 0, yazyk: String(o.yazyk || '').slice(0, 5), ...metka, ...(slova ? { slova } : {}) };
    vZapas(t, 'otzyv', m); return m; }
  // «Нашёл ошибку» (bag.js): снимок с меткой и письмо со словами и данными. Оба в запасе, пока сборщик не ответил «получил». true — ушло; 'pozzhe' — связи нет, уйдёт само; false — слать нельзя
  async function bag(o) { const B = c.D.bag; if (!mozhno || !B) return false; const t = Date.now(), slova = o.slova ? await zakryt(c.D.otzyv && c.D.otzyv.klyuch, o.slova.slice(0, B.znakov)).catch(() => null) : ''; if (slova === null) return false;
    const m = { v: c.D.versiya, id, t, vid: 'bag', gde: o.gde, met: o.met, slova, yazyk: o.yazyk, ua: navigator.userAgent.slice(0, 140), otchet: String(o.otchet).slice(-B.otchet_max), pole: o.pole, iskry: o.iskry, log: o.log }, dlina = () => new TextEncoder().encode(JSON.stringify(m)).length; for (const k of ['log', 'pole', 'iskry']) if (dlina() > B.pismo_max) delete m[k];
    let z = zapas(); if (o.kadr) z = zapasDobavit(z, K, tr(t, 'kadr'), { t, vid: 'bag', kadr: o.kadr }, 0); zapasV(zapasDobavit(z, K, tr(t, 'bag'), m, 0)); vse();
    for (let i = 0; i < K.zhdat_s * 5; i++) { await new Promise(ok => setTimeout(ok, 200)); const q = zapas().filter(x => x[1].t === t); if (!q.length || q.every(x => x[2])) return true; } return zapas().some(x => x[1].t === t) ? 'pozzhe' : false; }
  // «Выход»: игру свернули или закрыли — одна короткая запись о том, где игрок был и после чего ушёл. Кто расскажет, даёт main.js (vyhodKto).
  // Запись лежит в своей коробке neon_vyhod (не в запасе партий: мест у партий не занимает, в счёт пачки не идёт) и сама связь не открывает:
  // едет, когда связь открылась по другой причине (пачка партий при сворачивании, запуск игры, отчёт), и лежит, пока сборщик не ответил «получил».
  // Один заход — одна запись, каждое сворачивание её обновляет (после перезагрузки страницы в том же заходе — своя запись: у замера экранов другая метка загрузки zamer.z, прежняя порция не затирается); записей разных заходов не больше vyhod_max. Закрытие даёт два события подряд
  // (visibilitychange и pagehide), между ними main.js сам ставит паузу: пишем по первому, второе пропускаем.
  let vyhF = null, ushel = false; const vyhodKto = f => { vyhF = f; }, vyhZ = () => { try { return JSON.parse(ls.getItem('neon_vyhod')) || []; } catch (_) { return []; } }, vyhV = z => { try { ls.setItem('neon_vyhod', JSON.stringify(z)); } catch (_) {} };
  function vyhod() { if (!mozhno || !K.hranit || !K.vyhod || !vyhF) return null; let o = null; try { o = vyhF(); } catch (_) {} if (!o) return null;
    const t = Date.now(), n = +ls.getItem('neon_zahodov') || 0, m = vyhodPismo({ ...o, v: c.D.versiya, id, t, n }); if (typeof window !== 'undefined' && window.__proba) m.proba = String(window.__proba.imya || '').slice(0, 12); /* как в письме партии: у пробы и основной игры один id игрока */ { const z = ZM() && ZM().vzglyad(); if (z) m.zamer = z; } const zz = x => x.zamer && x.zamer.z || ''; vyhV([...vyhZ().filter(z => z.n !== n || zz(z) !== zz(m)), m].slice(-(K.vyhod_max || 1))); return m; }
  const vyhodVOchered = () => { for (const m of vyhZ()) if (!ochered.some(y => y[1] === m || (y[1].vid === 'vyhod' && y[1].t === m.t && y[1].n === m.n))) ochered.push([tr(m.t, 'vyhod'), m]); };
  if (mozhno && K.hranit) { const ujti = zakryli => { if (!ushel || !zakryli) vyhod(); ushel = true; if (neposl().length || kadry.length) vse(); }; document.addEventListener('visibilitychange', () => { if (document.hidden) ujti(false); else ushel = false; }); window.addEventListener('pagehide', () => ujti(true)); } // игру свернули или закрыли: успеть отдать пачку
  if (mozhno && K.hranit && zapas().length) setTimeout(() => { otpravit(true); setTimeout(povtor, 2500); }, K.start_s * 1000);
  return { partiya, oshibka, otchet, otzyv, bag, doigral: () => +ls.getItem('neon_doigral') || 0, tik, nash, hvost: SK.hvost, nachalo: SK.nachalo, id, mozhno, povtor, zapas, zapusk, hod1, vyhod, vyhodKto, vyhody: () => vyhZ() };
}
