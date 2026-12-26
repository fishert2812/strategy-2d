// Партия с другом по сети. Оба считают одну и ту же партию по правилам sim.js тактами onlajn.takt_s, каждый у себя
// в настоящем времени. Свой ход срабатывает сразу: он записан на следующий такт и тут же уходит другу. Ход друга
// приходит с опозданием дороги: тогда партия у себя откатывается к последнему точно известному такту и быстро
// пересчитывается уже с этим ходом — искры друга появляются чуть дальше по пути. «Точно известный» такт — тот, до
// которого оба уже сказали все свои ходы. Хозяин (позвал) главный: раз в snimok_tikov тактов шлёт снимок, и если у
// друга поле разошлось, друг берёт снимок хозяина. Конец партии объявляет хозяин.
// Друг видит поле повёрнутым: его Ядро внизу и голубое, как в одиночной игре. Бота, лестницы и аномалий нет.
import { sozdat as sozdatDvoih } from './dvoih.js?b=eb4581e';
import { sozdat as sozdatPolya } from './polya_dvoih.js?b=eb4581e';
import { portalnye } from './vertushka_polya.js?b=eb4581e';
import { svyaz, vkladki, KOREN } from './svyaz.js?b=eb4581e';
import { sozdat as sozdatKarty, yasnyj } from './karty.js?b=eb4581e';
import { pryamo } from './pryamo.js?b=eb4581e';
import { sozdatDruzej } from './druzya.js?b=eb4581e';
import { tx } from './teksty.js?b=eb4581e';
import { sozdat as sozdatSchet } from './schet.js?b=eb4581e';
import { sozdat as sozdatPochtu } from './pochta.js?b=eb4581e';
import { sozdat as sverka } from './sverka.js?b=eb4581e';
import { osnova } from './ssylki.js?b=eb4581e';

export function sozdat(c) { // c: D, $, shag, poslat, novaya(pov), menu(v), S(), OT (отлов ошибок), otchet() — что даёт main.js
  const OT = c.OT, D = c.D, MZ = c.D.otlov.metki, TX = (k, v) => tx(D.tekst, 'vdvoem.' + k, v), O = D.onlajn, $ = c.$, DT = O.takt_s, OKNO = Math.round(O.zhdat_s / DT), sw = v => v === 1 ? 2 : v === 2 ? 1 : v;
  let rol = '', kod = '', sv = null, igra = false, P = null, gost = '', moj = 'g' + Math.random().toString(36).slice(2, 9);
  let Kc = null, tc = 0, K = null, tik = 0, V = null, vvod = {}, chuzhK = -1, gryaz = false, nakop = 0, zhivT = 0, slyshal = 0, propalT = 0, znaet = false, z = 0;
  let itog = 0, itogK = 0, fin = null, konecT = 0, poslK = 0, poslT = 0, rtt = 0, rtty = [], pingE = 0, pingT = 0, chasy = [], snimki = {}, sled = {}, otkatov = 0, dozhd = [], kcSob = []; const SV = sverka(O.otbito);
  const PROF = new URLSearchParams(location.search).get('profil') || ''; /* profil — проверка двумя вкладками одного браузера: у каждой своя запись возврата и своя память пар (как neon_ten в main.js) */
  let statT = 0, zhdal = false, zhdetOtlov = null, svR = false; // svR — свободный выстрел в партии: решает галочка хозяина, друг берёт из «старта»
  let chuzhP = null, prSl = 0, prBylo = false; // чужой прицел (ТРИЗ «Прицел виден»): пока друг держит палец, его точка и ширина приходят раз в svob.vid.chuzhoj.shag_s — только вид, в партию не входит
  let hodN = Math.floor(Math.random() * 1e9), vidal = new Set(), zametka = '', obnT = 0, obnBylo = 0, ozhilZhdet = false, smT = 0; // vidal — номера ходов друга: письмо могло прийти двумя дорогами; zametka — строка вместо «жду» на экране входа
  // Kc — точно известное поле на такте tc; K — поле «сейчас» на такте tik (со своими ходами и тем, что уже знаем о ходах друга);
  // V — то, что видит игрок (у друга повёрнуто); vvod[такт] — ходы обоих [кто, откуда, куда]; chuzhK — до какого такта друг сказал все ходы
  const rng = S => { S.r = () => { let a = S.rs = (S.rs + 0x6D2B79F5) >>> 0, t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return S; };
  const klon = S => { const { r, sob, ...o } = S; const k = structuredClone(o); k.sob = []; return rng(k); };
  const snimok = () => JSON.parse(JSON.stringify(Kc, (k, v) => k === 'sob' ? [] : v));
  const otp = S => S.doma.map(d => d.vlad + ':' + Math.floor(d.n) + (d.tip === 'zvezda' ? ':' + Math.floor(d.m) + ':' + d.q : '')).join(' '); // отпечаток поля для сверки; у Звезды «Сверхновой» гарнизон всегда 9999 — сверяем массу и заряд
  const dolya = (S, iz) => { const d = S.doma[iz]; return d ? Math.ceil((Math.floor(d.n) - d.ochered.reduce((s, o) => s + o.ost, 0)) * D.posyl.dolya) : 0; };
  const svoj = () => rol === 'h' ? 1 : 2;
  const ZAP = 'neon_drug' + PROF, zapomnit = () => { try { localStorage.setItem(ZAP, JSON.stringify({ rol, kod, b: brI, moj, drug: drugId, t: Date.now(), p: poleDlya() })); } catch (_) {} }, zabyt = () => { try { localStorage.removeItem(ZAP); } catch (_) {} };
  const ZOV = 'neon_moj_zov' + PROF, moiZov = () => { try { const z = JSON.parse(localStorage.getItem(ZOV) || 'null'); return z && O.mayak && Date.now() - z.t < O.mayak.zhiv_min * 60000 ? z : null; } catch (_) { return null; } }, zovPis = () => { try { const z0 = moiZov(), komu = z0 && String(z0.kod) === String(kod) ? z0.komu : undefined; /* та же ссылка помнит, кому дана */ localStorage.setItem(ZOV, JSON.stringify({ kod, b: brI, kto: moj, t: Date.now(), komu })); } catch (_) {} }, zovStoret = () => { try { const z = moiZov(); if (z && z.kto === moj && rol && kod && String(z.kod) === String(kod)) /* стирает только идущая встреча с этим же кодом: вход в гости и выход из них мою живую ссылку не трогают; после «<» роли нет, а kod ещё прежний — новый зов и вход в гости не должны стирать запись вместе с адресатом */ localStorage.removeItem(ZOV); } catch (_) {} }; // мой зов: открыл свою же ссылку — зов продолжается, а не «такой игры нет»
  window.addEventListener('storage', e => { if (!e.key || !e.key.endsWith(ZOV) /* память этой игры лежит с приставкой sv_ */ || rol !== 'h' || K) return; const z = moiZov(); if (z && z.kod === kod && z.kto !== moj) { ustupil = true; vyjti(false); ustupil = false; LB.zakryt(); c.menu('dom'); } }); let ustupil = false; // тот же зов продолжила другая вкладка этого телефона: эта уступает молча, иначе другу ответят две
  const zapis = () => { try { const z = JSON.parse(localStorage.getItem(ZAP) || 'null'); return z && Date.now() - z.t < O.vernut_min * 60000 ? z : null; } catch (_) { return null; } }; // вылетел — партия ждёт его vernut_min минут
  let vozvrat = false, nazadT = 0, zapT = 0, prinyato = { 1: 0, 2: 0 }; // vozvrat — вернулся после вылета и ждёт поле от друга
  let pr = null, put = 'yashik', rtcT = 0, rtcN = 0, putN = { pryamo: 0, yashik: 0 }; // прямая связь: put — по какой дороге идут письма сейчас
  const shli = o => { if (pr && pr.poslat(o)) { putN.pryamo++; if (sv && performance.now() - slyshal > O.tiho_s * 1000) sv.poslat(o); return true; } putN.yashik++; return sv && sv.poslat(o); }; // письмо партии: напрямую, а нет — через ящик; друг притих — и через ящик тоже (прямая дорога могла умереть, пока телефон был свёрнут)
  // Быстрый канал (АРИЗ design/neon_svobodno/duel_sport_2312/ariz_bystryj_kanal.md): письмо несёт такт и мои последние ходы b = [[номер, ход]…]. Потерялось — следующее принесёт то же.
  // pred — номер моего хода перед первым в b (0 — таких не было): друг верит такту k, только если знает все мои ходы до него. znayu — до какого номера я знаю ходы друга без пропусков.
  let svezhie = [], pred = 0, znayu = 0, hnDo = 0, hodTik = -99, nadT = 0; const BK = O.bystryj || null, bystryjEst = () => !!(BK && pr && pr.bystryj && pr.bystryj() && performance.now() - slyshal < O.tiho_s * 1000);
  const bystro = m => { while (svezhie.length > BK.hodov) pred = svezhie.shift()[0]; return pr.bystro({ ...m, b: svezhie, pr: pred }); };
  // Поля и экран «Вдвоём» (polya_dvoih.js, dvoih.js; описание игры, раздел 02_vdvoem)
  const KARTY = D.karty ? portalnye(sozdatKarty(yasnyj(D.karty)), D.portalPolya, () => c.zakonySv && c.zakonySv().includes('sv_vertushka')) : null, QP = new URLSearchParams(location.search), POL = sozdatPolya({ KARTY, v: D.karty ? D.karty.v : 0, imennye: () => D.polya_vdvoem ? D.polya_vdvoem.spisok : [], sluchaj: () => crypto.getRandomValues(new Uint32Array(1))[0], adres: QP.get('polya') || '' });
  const ZNAKI = (o => o ? o.pravka.svob.vid.znaki.nabor : {})(D.opyty.find(o => o.k === 'sv_znaki')); let lbPl = null, poslednij = 0;
  const shliVezde = o => { if (pr) pr.poslat(o); return sv && sv.poslat(o); }; // «вышел», «пропал» — обеими дорогами

  let brI = 0, brFix = false, mayak = 0, gProb = 0, gSv = false, mayT = 0; /* блок 5, 5.6: mayak — что гость знает об игре с этим кодом: 0 ищу, 1 маяк хозяина найден, -1 игры нет, -2 нет связи; gProb — сколько ящиков гость уже спросил */
  let hProb = 0, hNet = false, hSv = false; // hSv — связь у хозяина уже была; hProb — сколько ящиков подряд промолчали хозяину; hNet — промолчали все: «Нет связи», ссылку не шлём (АРИЗ vdvoem_vhod_2212)
  async function slatSsylku() { const url = ssylka(), t = TX('priglashenie', { url, kod }); /* в тексте и ссылка, и код: ссылка открывается в Safari, а кто играет со значка, вводит код */ window.__onlajn.ssylka = url; try { await navigator.share({ title: TX('neon'), text: t, url }); return 'da'; } catch (o) { if (o && o.name === 'AbortError') return 'net'; try { await navigator.clipboard.writeText(t); } catch (_) {} return 'da'; } } // «Поделиться» телефона; закрыл его, ничего не отправив, — 'net'
  const hT = () => `${KOREN}/${kod}/h`, mayakSlat = (net = 0) => sv && rol === 'h' && O.mayak && sv.poslat(net ? { t: 'mayak', net: 1, ot: moj } : { t: 'mayak', ot: moj, tm: Date.now() }, hT(), true); /* маяк: хранимое письмо в трубке хозяина. Гость видит его в первую секунду после связи */
  setInterval(() => mayakSlat(), ((O.mayak && O.mayak.obnov_s) || 120) * 1000);
  function netMayaka() { if (rol !== 'g' || K || mayak !== 0 || LB.naMeste()) return; if (!brFix && gProb < O.brokery.length) soedinit(brI + 1); else { mayak = -1; ekran(); } } /* в этом ящике маяка нет: спросить следующий; спросили все — игры нет */
  const soloBoj = () => { const R = window.rz; if (R) return !R.itog && !R.stoit; /* бой режима из «Игр» — тоже свой бой: зов ждёт его итога */ const S = c.S && c.S(); return !rol && !!S && !S.itog && S.t > 0.5 && !$('menu').classList.contains('on') && !$('konec').classList.contains('on'); };
  const DR = sozdatDruzej({ D, Q: QP, obnovit() {}, zovut: m => LB.zovut(m) }), SCH = sozdatSchet({}, { mem: localStorage, klyuch: 'neon_schet' + PROF }), PCH = sozdatPochtu({}, { mem: localStorage, klyuch: 'neon_pochta' + PROF, chas: () => Date.now() }); let drugId = '', srazuG = false;
  const LB = sozdatDvoih({ K: O.dvoih, yaz: document.documentElement.lang === 'en' ? 'en' : 'ru', polya: POL, znak: t => ZNAKI[t], SCH, DR, rol: () => rol, kod: () => kod, yashik: () => brI, idet: () => igra, shli: o => shli({ ...o, ot: moj, ...(rol === 'h' ? { komu: gost } : {}) }),
    nachat: k => { lbPl = k; novaya(); }, pozvat: (k, b) => pozvat(k, b), voiti: (k, b, srazu) => { srazuG = !!srazu; vGosti(k, b); }, razojtis: ostavit => { if (rol) vyjti(true, ostavit); }, dom: () => c.menu('dom'), slat: () => slatSsylku(), zovKomu: id => { try { const z = moiZov(); if (z && id) localStorage.setItem(ZOV, JSON.stringify({ ...z, komu: String(id) })); } catch (_) {} }, /* кому дана ссылка: после возврата на «Вдвоём» выбран он, а не последний сыгравший */ storozh: q => storozh(q), solo: () => soloBoj(), zvon: k => { if (c.zvon) c.zvon(Array.isArray(k) ? k : (O.dvoih.zvuki || {})[k] || []); }, zapis: (...a) => OT.z('вдвоём', ...a), nedoigran: () => poslednij, obnovit: () => c.obnovit(),
    svyaz: () => ({ est: !!(sv && sv.gotov()), net: !navigator.onLine, svyaziNet: hNet || mayak === -2, mayak, versiya: zametka }), zovi: (id, sl, k) => DR.zovi(id, k || kod, brI, sl), pismom: m => PCH.polozhit({ rod: 'drug', ot: m.ot && m.ot.id, imya: m.ot && m.ot.imya }), // зов без ответа остаётся письмом у моей звезды (pochta.js)
    izBoya: () => { if (window.rz) window.rz.zakryt(); const okI = document.querySelector('.rz-vybor .rz-vyh'); if (okI) okI.click(); if (c.ekranyVon) c.ekranyVon(); /* зов принят на итоге, в «Других играх», «Настройках» или «Пройденных боях»: экран не остаётся поверх дуэли. После закрытия режима: оно само возвращает «Другие игры» */ } }); /* «Игры» (rezhimy/) лежат поверх всего: уходим из них в дуэль */
  const schet = () => drugId ? SCH.segodnya(drugId).s : [0, 0];
  // Сторож ссылки: я отправил ссылку и ушёл с экрана — игра с этим кодом ещё ждёт друга. Открыл он её — у меня плашка «ждёт тебя».
  let ST = null; const storozhVon = () => { if (ST) { clearInterval(ST.t); ST.sv.zakryt(); ST = null; } }; /* своя игра или вход в гости: сторож ссылки больше не нужен и не слушает тот же код рядом с самой игрой */ function storozh(q) { if (ST) { clearInterval(ST.t); ST.sv.zakryt(); ST = null; } if (!q) return moiZov(); const t = `${KOREN}/${q.kod}/h`, m0 = (moiZov() || {}).t || Date.now(), maya = () => ST && ST.sv.poslat({ t: 'mayak', ot: moj, tm: m0 }, t, true);
    ST = { sv: (QP.get('svyaz') === 'vkladki' ? vkladki : svyaz)(O.brokery[q.b % O.brokery.length], `${KOREN}/${q.kod}/g`, t, m => { if (m.t === 'privet' && m.ya) { if (Date.now() - m0 < O.mayak.zhiv_min * 60000) LB.stuchit(m.ya); } }, s => { if (s === 'svyaz') maya(); }), t: setInterval(() => { if (!moiZov()) storozh(null); else maya(); }, O.mayak.obnov_s * 1000) }; return null; }
  // Победу я забрал и ушёл с «Вдвоём», а друг ещё не вернулся: vernut_min минут слушаю его трубку этого боя. Вернулся — отвечаю тем же, что и с экрана: «победу забрали» и «вышел» (раздел 02_vdvoem, пункт 9)
  let ZB = null; function zabralIUshel() { if (ZB) ZB(); const z0 = zabrano, ya = moj, skazat = f => { f({ t: 'konchen', ot: ya, z: z0 }); f({ t: 'ushel', ot: ya }); }; zabrano = 0; skazat(shliVezde); /* сначала «забрали»: одно «вышел» отдало бы победу и ему */
    const q = (QP.get('svyaz') === 'vkladki' ? vkladki : svyaz)(O.brokery[brI], `${KOREN}/${kod}/${rol === 'h' ? 'g' : 'h'}`, `${KOREN}/${kod}/${rol}`, m => { if (m.z === z0 && m.ot !== ya && ['h', 'g', 'privet'].includes(m.t)) skazat(o => q.poslat(o)); }, () => {}), t = setTimeout(() => ZB(), O.vernut_min * 60000); ZB = () => { clearTimeout(t); q.zakryt(); ZB = null; }; }
  function soedinit(b = 0) { // ящики по очереди: какой ответил за 5 с, тот и наш; друг по ссылке идёт ровно в ящик хозяина (&b=)
    if (sv) sv.zakryt(); clearTimeout(mayT); brI = b % O.brokery.length; if (rol === 'g') gProb++; const br = O.brokery[brI], my = rol, t = setTimeout(() => { if (sv && !sv.gotov() && rol === my) { if (my === 'g' && O.mayak && !K && mayak === 0 && (brFix || gProb >= O.brokery.length)) { mayak = gSv ? -1 : -2; ekran(); } if (my === 'h' && !K && ++hProb >= (brFix ? 1 : O.brokery.length) && !hNet) { hNet = true; ekran(); } if (!brFix) soedinit(b + 1); } }, 5000);
    if (pr) pr.zakryt(); pr = O.pryamo && window.RTCPeerConnection && new URLSearchParams(location.search).get('pryamo') !== '0' ? pryamo(O.ice, o => sv && sv.poslat({ ...o, ot: moj, komu: rol === 'h' ? gost : undefined }), pismo, ok => { put = ok ? 'pryamo' : 'yashik'; OT.z('сеть', ok ? 'прямая связь есть' : 'прямая связь оборвалась, письма через ящик'); }, t => OT.z('сеть', t)) : null; rtcN = 0; rtcT = 0;
    sv = (new URLSearchParams(location.search).get('svyaz') === 'vkladki' ? vkladki : svyaz)(br, `${KOREN}/${kod}/${rol === 'h' ? 'g' : 'h'}`, `${KOREN}/${kod}/${rol}`, pismo, s => { OT.z('сеть', 'ящик ' + brI, s); if (s === 'svyaz') clearTimeout(t); if (s === 'svyaz' && rol === my && my === 'h') { hProb = 0; hNet = false; hSv = true; if (!K) zovPis(); mayakSlat(); } if (s === 'net' && rol === my && my === 'h' && !K && hSv) { hSv = false; setTimeout(() => { if (rol === 'h' && !K && sv && !sv.gotov()) { hNet = true; ekran(); } }, 5000); } /* связь была и пропала */ if (s === 'svyaz' && rol === my && my === 'g' && !K && O.mayak) { gSv = true; if (mayak === -2) { mayak = 0; gProb = 1; } if (mayak === 0) { clearTimeout(mayT); mayT = setTimeout(netMayaka, O.mayak.zhdu_s * 1000); } } if (s === 'svyaz' && ozhilZhdet && rol === my) { ozhilZhdet = false; sv.poslat({ t: 'ozhil', ot: moj, komu: rol === 'h' ? gost : undefined }); if (igra) otchet(true); } if (rol === my && !K) ekran(); }); /* завещания «игры нет» у хозяина нет: ящик клал его при каждом обрыве трубки — хозяин в мессенджере, вернулся из него, 45 с молчания — и друг по живой ссылке видел «ссылка устарела». Ссылку гасят сам хозяин (отмена, новый зов) и её срок */
  }
  // Поля «Вдвоём» (polya_vdvoem.json, адрес ?polya=1 — по кругу без повторов, ?polya=<ключ> — одно поле): поле выбирает хозяин и шлёт ключ в «старте» и «состоянии» (pl); правила боя те же
  let plK = '', zkK = []; const BEZ = O.dvoih.bez_zakonov, zkProv = z => Array.isArray(z) ? z.filter(k => !BEZ.includes(k) && D.opyty.some(o => o.k === k && o.vdvoem)).slice(0, 16) : [], plNajti = k => svR ? POL.najti(k) : null; // zk — галочки правил хозяина (opyty с меткой vdvoem): едут другу в «старте», правило у обоих одно. Законов вечера вдвоём нет
  function start(semya, pl = '') { igra = true; poslednij = semya; start0(semya, pl); LB.start(pl); MN.vhod(O.dvoih.vhod_ms); } // клетки становятся Ядрами — и время пошло у обоих
  function start0(semya, pl = '') { // новая партия у обоих: одни и те же числа, расклад по semya
    MN.sbros(); propalT = 0; z = semya; snyat = zabrano = 0; tc = tik = 0; chuzhP = null; vvod = {}; chuzhK = -1; gryaz = false; nakop = 0; zhivT = 0; znaet = false; itog = itogK = 0; fin = null; konecT = 0; poslK = 0; poslT = 0;
    chasy = []; snimki = {}; sled = {}; prinyato = { 1: 0, 2: 0 }; slyshal = performance.now(); vidal = new Set(); svezhie = []; pred = znayu = hnDo = hodN = 0; hodTik = -99; zametka = '';
    plK = pl && plNajti(pl) ? pl : ''; c.novaya({ semya, ur: 0, zakon: '', stol: '', pole: plK ? plNajti(plK) : null, onlajn: { ...Object.fromEntries(O.vkl.map(k => [k, true])), ...(svR ? { svob: true, ...Object.fromEntries(zkK.map(k => [k, true])) } : {}) } }); P = c.P();
    V = c.S(); V.botT = 1e12; delete V.mest; V.rs = V.rs0 = semya >>> 0; rng(V); Kc = klon(V); K = klon(V); SV.sbros(); dozhd = []; V.poslano = V.kasaniy = V.zahvatov = 0; vid([]);
    document.body.classList.add('onl'); c.menu(''); $('podskazka').textContent = ''; OT.z('вдвоём', 'партия', rol === 'h' ? 'я хозяин' : 'я друг', 'код ' + kod, 'расклад ' + semya, 'поле ' + (plK ? (plNajti(plK) || {}).imya + ' ' + plK : 'из зерна'));
    if (rol === 'g') otchet(true); zapomnit(); zaderzhatNazad();
  }
  // Поле, как я его точно знаю, и ходы после него: письмо вернувшемуся другу и запись в памяти телефона. Закрыли игру оба — бой поднимается из записей (правда — у хозяина)
  const poleDlya = () => { if (!K || !igra) return null; const vv = []; for (const T in vvod) if (+T > tc) for (const [kto, iz, v, t] of vvod[T]) vv.push(t ? [+T, kto, iz, v, t] : [+T, kto, iz, v]); return { semya: z, s: snimok(), tc, k: tik, vv, hn: hodN, ver: D.versiya, ...(svR ? { sv: 1 } : {}), ...(plK ? { pl: plK } : {}), ...(zkK.length ? { zk: zkK } : {}) }; };
  function vosstanovit(m, svoe = false) { // вернулся после вылета: поле от друга или, пока он не ответил, из своей записи (svoe) — бой стоит
    if (!svoe) { vozvrat = false; if (rol === 'h') gost = m.ot; } svR = !!m.sv; zkK = zkProv(m.zk); start(m.semya, m.pl || '');
    Kc = rng(m.s); Kc.sob = []; SV.sbros(); dozhd = []; tc = m.tc; sled[tc] = otp(Kc); vvod = {}; for (const [T, kto, iz, v, t] of m.vv) (vvod[T] = vvod[T] || []).push([kto, iz, v, t]);
    K = klon(Kc); tik = tc; vpered(K, Math.max(0, m.k - tc), null); chuzhK = m.k; if (svoe) { chuzhK = tc; hodN = m.hn | 0; } else { znayu = hnDo = m.hn | 0; znaet = true; } V.poslano = 1; V.sob.length = 0; vid([]);
    if (!svoe) MN.kolco(); OT.z('вдвоём', svoe ? 'бой поднят из памяти' : 'вернулся в партию', 'т' + tc, 'друг на т' + m.k);
  }
  function zaderzhatNazad() { // Андроид: жест «назад» с края экрана не закрывает партию, а открывает паузу (запись в истории ставится по касанию)
    if (nazadT || !rol) return; try { history.pushState({ neon: 1 }, ''); nazadT = 1; } catch (_) {} }
  function vid(sob) { // что видит игрок: поле «сейчас»; у друга повёрнуто на пол-оборота, свои и чужие поменялись цветами
    const g = rol === 'g', f = g ? sw : v => v, m = g ? -1 : 1;
    for (const k in K) if (!['doma', 'voiny', 'uzly', 'sob', 'r', 'rs', 'itog', 'poslano', 'poslT', 'kasaniy', 'zahvatov', 'kamni', 'portaly', 'zerkala', 'veter'].includes(k)) V[k] = K[k];
    if (K.zerkala) V.zerkala = K.zerkala.map(z => g ? { ...z, s: -z.s, y0: -z.y1, y1: -z.y0 } : z); V.gost = g; /* вид друга: стороны поменяны — закон одной стороны (tolko) экран сверяет через 3 − сторона */ // зеркала краёв у друга повёрнуты вместе с полем
    if (g && K.osada) V.osada = [0, K.osada[2], K.osada[1]]; /* осада Ядра — по сторонам: у друга стороны поменяны, иначе гаснет не то Ядро */ if ('veter' in K) V.veter = g && P.svob && K.veter ? -K.veter : K.veter; // свободный выстрел: у друга ветер дует в повёрнутую сторону, луч прицела честен
    for (const n of ['kamni', 'portaly']) if (K[n]) { V[n] = V[n] || []; V[n].length = K[n].length; K[n].forEach((a, i) => Object.assign(V[n][i] || (V[n][i] = {}), a, n === 'kamni' ? { cx: m * a.cx, cy: m * a.cy, f: g && a.R ? a.f + Math.PI : a.f, vx: m * (a.vx || 0), vy: m * (a.vy || 0), kto: f(a.kto || 0), shram: f(a.shram || 0), do: a.do, mest: a.mest } : { x: m * a.x, y: m * a.y })); } // свои объекты V: на них держится картинка
    V.itog = f(itog); V.doma = K.doma.map((a, i) => Object.assign(V.doma[i] || {}, a, { x: m * a.x, y: m * a.y, vlad: f(a.vlad), plan: a.plan ? { ...a.plan, x: m * a.plan.x, y: m * a.plan.y, vl: f(a.plan.vl) } : null, kor: a.kor ? { ...a.kor, x0: m * a.kor.x0, y0: m * a.kor.y0, tx: m * a.kor.tx, ty: m * a.kor.ty } : null, ...(a.por ? { por: g ? [0, a.por[2], a.por[1]] : a.por } : {}) /* «Порох» по сторонам (chej:svoi): у друга стороны поменяны */, ...(g && a.tip === 'zvezda' ? { q: -a.q } : {}) /* «Сверхновая»: заряд + — сторона 1; у друга стороны поменяны, знак заряда тоже */ })); // plan — приказ, ждущий зарядки: у друга его нить в повёрнутых координатах; kor — открытый коридор залпа, тоже повёрнут
    V.voiny = K.voiny.map(w => w.sv ? { ...w, vlad: f(w.vlad), x: m * w.x, y: m * w.y, ux: m * w.ux, uy: m * w.uy } : { ...w, vlad: f(w.vlad), x: m * w.x, y: m * w.y }); V.uzly = K.uzly.map(u => ({ id: u.id, x: m * u.x, y: m * u.y, kto: g ? [null, u.kto[2], u.kto[1]] : u.kto }));
    for (const e of sob) { const q = { ...e }; if (g) { for (const k of ['vlad', 'kto', 'byl']) if (k in q) q[k] = sw(q[k]); if (q.x != null) { q.x = -q.x; q.y = -q.y; } if (q.x2 != null) { q.x2 = -q.x2; q.y2 = -q.y2; } if (q.tip === 'sshibka') { q.a = e.b; q.b = e.a; } if (q.tip === 'zasada') { q.ux = -q.ux; q.uy = -q.uy; } /* щит «Засады»: искры отскакивают к стрелку и на повёрнутом поле друга */ if (q.tip === 'sverhnovaya') { q.ux = -q.ux; q.uy = -q.uy; } if (q.tip === 'kleshchi') { q.ux = -q.ux; q.uy = -q.uy; q.ex = -q.ex; q.ey = -q.ey; } /* «Клещи»: зубцы стоят с тех сторон, откуда пришли удары, и на повёрнутом поле друга */ if (q.tip.startsWith('sn_') && q.q != null) q.q = -q.q; /* «Сверхновая»: струя взрыва и заряд — в повёрнутом поле друга */ } if (q.tip === 'zahvat' && q.vlad === 1) V.zahvatov++; if (q.tip === 'otbito' && q.kto === 1) V.zahvatov--; V.sob.push(q); }
  }
  const SDACHA = -7; // вместо планеты в ходе: «сдаюсь». Это ход такта, поэтому бой кончается у обоих в один миг, а встреча не рвётся
  function hody(S, T) { // ходы такта T: сперва хозяина, потом друга, каждый в своём порядке — у обоих одинаково
    const h = vvod[T]; if (!h) return; for (const kto of [1, 2]) for (const [k, iz, v, t] of h) if (k === kto && iz === SDACHA) { if (S.itog === kto) S.nichya = true; S.sdal = S.sdal || kto; S.itog = S.itog || 3 - kto; } else if (k === kto && S.doma[iz] && S.doma[iz].vlad === kto && c.poslat(S, P, iz, v, false, t ? { x: t[0], y: t[1], cel: t[2], rb: t[3] == null || t[3] < 0 ? undefined : t[3] } : null) && S === Kc) prinyato[kto]++; // t — точка свободного выстрела [x, y, cel] на поле хозяина
  }
  function vpered(S, n, sob) { // поле «сейчас» на n тактов вперёд; конец здесь не объявляется — только по точно известному полю
    for (let j = 0; j < n; j++) { const T = ++tik; hody(S, T); c.shag(S, P, DT); if (sob) for (const e of S.sob) if (e.tip !== 'konec') { e._T = T; sob.push(e); } S.sob.length = 0; if (S.itog) S.itog = 0; S.nichya = false; S.sdal = 0; }
  }
  function podtverdit() { // двигаем точно известное поле до такта, о котором оба всё сказали
    const do_ = Math.min(chuzhK, tik);
    while (tc < do_ && !Kc.itog) { tc++; hody(Kc, tc); c.shag(Kc, P, DT); for (const e of Kc.sob) if (e.tip === 'zahvat') { e._T = tc; kcSob.push(e); } Kc.sob.length = 0; sled[tc] = otp(Kc); delete sled[tc - 600]; delete vvod[tc - 600];
      if (rol === 'h' && (tc % O.snimok_tikov === 0 || Kc.itog)) shli({ t: 'h', ot: moj, z, k: tik, s: snimok(), sk: tc, ...(Kc.itog ? { i: Kc.itog } : {}) });
      if (rol === 'h' && Kc.itog) { itog = Kc.itog; itogK = tc; } }
  }
  function sverit() { // друг: снимок хозяина на такте sk; разошлось — берём его и пересчитываем точно известное поле до tc
    for (const sk of Object.keys(snimki).map(Number).sort((a, b) => a - b)) { if (sk > tc) break; const s = snimki[sk]; delete snimki[sk];
      if (sled[sk] === otp(s) || sk < tc - 500) continue;
      OT.z('РАСХОЖДЕНИЕ', 'т' + sk, 'у меня ' + sled[sk], 'у хозяина ' + otp(s)); const do_ = tc; Kc = rng(s); Kc.sob = []; tc = sk; sled[tc] = otp(Kc); while (tc < do_ && !Kc.itog) { tc++; hody(Kc, tc); c.shag(Kc, P, DT); Kc.sob.length = 0; sled[tc] = otp(Kc); } gryaz = true; }
  }
  function otchet(sejchas = false) { // «я на такте tik, все мои ходы до него ты уже получил»; друг раз в секунду меряет дорогу
    const t = performance.now(); if (!sejchas && (tik - poslK < O.paket_tikov && !(bystryjEst() && tik > poslK && tik - hodTik <= BK.povtor_tikov)) && t - poslT < 300) return; // сразу после хода быстрые письма идут каждый такт: потеря одного не видна
    const m = { t: rol, ot: moj, z, k: tik }; if (rol === 'g' && t - pingT > 1000) { pingT = t; m.p = t; } if (rol === 'h' && pingE) { m.e = pingE; pingE = 0; }
    if (sejchas || !bystryjEst() || !bystro(m)) { shli(m); nadT = tik; } else if (tik - nadT >= BK.nadezhno_tikov) { nadT = tik; shli({ t: rol, ot: moj, z, k: tik, nh: hodN }); }
    poslK = tik; poslT = t;
  }
  function pismo(m) {
    if (!rol && m.t === 'lb') return; // я уже вышел с «Вдвоём»: опоздавшее письмо экрана друга не открывает его снова поверх главного
    if (m.t === 'zanyato') { if (rol === 'g' && !K && m.komu === moj && mayak !== -3) { clearTimeout(mayT); mayak = -3; ekran(); } return; } // по этой ссылке уже играют двое
    if (rol === 'h' && !igra && gost && m.t === 'privet' && m.ot !== gost && (!LB.naMeste() || m.ya && String(m.ya.id) === drugId)) gost = ''; // друг закрыл игру и вошёл заново: место свободно; тот же телефон узнаём по номеру сразу
    if (rol === 'h' && gost && m.t === 'privet' && m.ot !== gost && !m.v) { if (sv) sv.poslat({ t: 'zanyato', ot: moj, komu: m.ot }); return; }
    if (m.t === 'mayak') { if (rol !== 'g' || K || !O.mayak || mayak === -3) return; const zhiv = !m.net && Math.abs(Date.now() - m.tm) < O.mayak.zhiv_min * 60000; /* маяк хозяина: игра с этим кодом есть (или её уже нет) */
      if (zhiv) { if (mayak !== 1) { clearTimeout(mayT); mayak = 1; ekran(); } } else if (mayak === 0) { clearTimeout(mayT); netMayaka(); } else if (mayak === 1) { mayak = -1; ekran(); } return; }
    if (m.ot === moj || (rol === 'h' && gost && m.ot !== gost && !(m.v && m.ya && String(m.ya.id) === drugId)) || (rol === 'g' && m.komu && m.komu !== moj)) return;
    const t = performance.now(); if (m.t === 'ozhil') propalT = 0; if (!propalT || t - propalT > O.propal_s * 1000) { slyshal = t; propalT = 0; } /* письма такта, ушедшие до «пропал», приходят позже него и паузу не снимают */
    if (rol === 'g' && mayak !== 1 && (m.t === 'lb' || m.t === 'start')) { clearTimeout(mayT); mayak = 1; } // хозяин отвечает сам — маяк не нужен
    if (!igra && zabrano && m.z === zabrano && (m.t === 'h' || m.t === 'g' || m.t === 'privet')) { if (rol === 'h') gost = m.ot; shliVezde({ t: 'konchen', ot: moj, komu: m.ot, z: zabrano }); return; } // друг вернулся в бой, победу за который я уже забрал
    if (m.t === 'tut' || m.t === 'tut2') { if (!igra && snyat && m.z === snyat && LB.otkryt() && !document.hidden) { if (rol === 'h') gost = m.ot; LB.voshel(null, null, false); if (m.t === 'tut') shliVezde({ t: 'tut2', ot: moj, komu: m.ot, z: snyat }); } return; } // оба сняли бой или один вернулся после снятия: кто стоит на экране «Вдвоём», откликается, и пара сходится сама
    if (!igra && snyat && m.z === snyat && (m.t === 'h' || m.t === 'g' || m.t === 'privet')) { if (rol === 'h') gost = m.ot; shliVezde({ t: 'ushel', ot: moj, komu: m.ot, bez: 1, z: snyat, zdes: 1 }); if (LB.otkryt()) LB.voshel(null, null, false); /* свернувший вернулся, а я на экране «Вдвоём»: мы оба на месте, сходимся сами, без «Позвать снова» (решение координатора 24.12) */ return; } // друг вернулся в бой, который я снял без победителя, а письма об этом не слышал
    if (m.t === 'konchen') { if (igra && m.z === z) { OT.z('вдвоём', 'победу забрали без меня'); vozvrat = false; if (rol === 'h') gost = m.ot; poslBoj({ pob: false, srazu: true, slovo: 'zabrali' }); } return; }
    if (m.t === 'rtc') { if (pr) pr.pismo(m); return; } // знакомство для прямой связи
    if (m.t === 'privet' && m.v && vozvrat && rol === 'h' && K) { vozvrat = false; if (!igra) return; } // вернулись оба: поле хозяина — правда
    if (m.t === 'privet' && m.v && igra && !itog && K && !vozvrat) { // друг вернулся после вылета: шлём ему поле
      if (rol === 'h') gost = m.ot; if (m.z && m.z !== z) return; znayu = hnDo = 0; vidal = new Set(); /* у вернувшегося номера ходов новые */ znaet = true; if (pr) pr.zakryt(); /* прежняя прямая связь вела в закрытую вкладку: письма уходили в неё, и вернувшийся 10 с видел «Связь пропала» (приёмка лобби 24.12) */ rtcN = 0; rtcT = 0; sv.poslat({ t: 'sost', ot: moj, komu: m.ot, ...poleDlya() }); return; }
    if (m.t === 'sost' && m.komu === moj && vozvrat) { if (m.ver !== D.versiya) OT.z('ОШИБКА', 'версия друга ' + m.ver); vosstanovit(m); return; }
    if (m.t === 'otlov?') { shli({ t: 'otlov', ot: moj, L: OT.spisok().slice(-D.otlov.v_otchet), ih: Date.now(), e: m.e }); return; } // друг собирает отчёт об ошибке: шлём ему свой журнал
    if (m.t === 'otlov' && zhdetOtlov) { zhdetOtlov({ L: m.L, sdvig: m.ih - (m.e + Date.now()) / 2 }); return; }
    if (m.t === 'ozhil') { OT.z(MZ.set, MZ.drug_razvernul); if (pr) pr.zakryt(); rtcN = 0; rtcT = 0; if (igra) otchet(true); else if (snyat && LB.otkryt() && !document.hidden) shliVezde({ t: 'tut', ot: moj, z: snyat }); /* друг развернул игру после снятого боя, а я стою на экране «Вдвоём»: зову его сойтись. Свой вопрос «ты тут?» он послать не мог: письмо о снятом бое слышал свёрнутым (журнал лобби, 24.12) */ return; } // его прямая дорога умерла в фоне: наша тоже уже никуда не ведёт
    if (m.t === 'pricel') { if (igra && m.z === z) { const g = rol === 'g' ? -1 : 1, q = m.p; chuzhP = q ? { ist: q[0], cel: q[1], x: g * q[2], y: g * q[3], rb: q[4], s: q[5], t } : null; } return; } // прицел друга: точка на поле хозяина, у друга повёрнута
    if (m.t === 'mn') { MN.pismo(m); return; }
    if (m.t === 'smajl') { if (O.smajly.spisok.includes(m.e)) smajl(m.e, false); return; }
    if (rol === 'h' && m.t === 'privet' && !igra && !gost && !m.v && m.ver && m.ver !== D.versiya) { // версии разошлись: старшая не начинает, младшая обновляется сама и входит снова
      OT.z(MZ.vd, MZ.versiya + ' ' + m.ver, MZ.moya + ' ' + D.versiya); if (m.ver > D.versiya) { sv.poslat({ t: 'obnovlyayus', ot: moj, komu: m.ot }); obnovitsya(); } else { sv.poslat({ t: 'staraya', ot: moj, komu: m.ot, ver: D.versiya }); if (!zametka) { zametka = 'drug'; ekran(); } } return; }
    if (rol === 'g' && !igra && m.komu === moj && (m.t === 'staraya' && m.ver > D.versiya || m.t === 'obnovlyayus')) { if (m.t === 'staraya') obnovitsya(); else if (!zametka) { zametka = 'drug'; ekran(); } return; }
    if (m.t === 'propal') { OT.z('друг', 'свернул или закрыл игру'); propalT = t; slyshal = t - O.zhdat_s * 1000 - 1; return; } // друг свернул или закрыл игру: пауза сразу
    if (m.ya && (m.t === 'privet' || m.t === 'start' || m.t === 'lb')) { DR.dobavit(m.ya); drugId = String(m.ya.id || ''); } // сыграли вдвоём — уже друзья
    if (rol === 'h' && m.t === 'privet' && !igra && !gost && !m.v) { if (!LB.otkryt() || document.hidden) { if (!igra) LB.stuchit(m.ya); return; } gost = m.ot; if (m.ya) drugId = String(m.ya.id || ''); LB.voshel(m.ya, m.pa, !!m.srazu); }
    else if (rol === 'h' && (m.t === 'privet' || m.t === 'lg') && igra && m.ot === gost && !znaet && !vozvrat) startPismo(z, m.p);
    // повтор «старта» той же партии (хозяин отвечает на каждый «привет») партию друга не обнуляет
    else if (rol === 'g' && m.t === 'start' && m.komu === moj && !(igra && m.semya === z)) { if (m.ver !== D.versiya) OT.z('ОШИБКА', 'версия друга ' + m.ver); if (m.e) rtt = t - m.e; svR = !!m.sv; zkK = zkProv(m.zk); start(m.semya, m.pl || ''); }
    else if ((m.t === 'h' || m.t === 'g') && m.t !== rol && igra && m.z === z) {
      znaet = true; let hodyDr = m.c || []; if (m.b) { if (m.pr <= znayu && m.b.length) znayu = Math.max(znayu, m.b[m.b.length - 1][0]); hodyDr = m.b.filter(q => q[0] > hnDo && !vidal.has(q[0])).map(q => { vidal.add(q[0]); return q[1]; }); }
      else if (m.n) { znayu = Math.max(znayu, m.n); if (vidal.has(m.n)) hodyDr = []; else vidal.add(m.n); }
      if (m.k > chuzhK && (m.nh == null || m.nh <= znayu) && (!m.b || (m.b.length ? m.b[m.b.length - 1][0] : m.pr) <= znayu)) chuzhK = m.k; // в письме есть пропуск (b — быстрое, nh — номер последнего хода друга) — такту пока не верим: подтвердит надёжное
      for (const [T0, iz, v, tk] of hodyDr) { const T = Math.max(T0, tc + 1); (vvod[T] = vvod[T] || []).push([rol === 'h' ? 2 : 1, iz, v, tk]); if (T <= tik) gryaz = true; OT.z('ход друга', iz + '→' + v, 'т' + T0, T0 < T ? 'сдвинут на т' + T : '', 'у меня т' + tik); }
      if (rol === 'h' && m.p) pingE = m.p;
      if (rol === 'g') { if (m.e) { rtt = t - m.e; rtty = [...rtty.slice(-9), rtt]; } chasy = [...chasy.filter(q => t - q[0] < 3000), [t, m.k * DT * 1000 - t]]; if (m.s) snimki[m.sk] = m.s; if (m.i) fin = { i: m.i, k: m.sk, s: m.s }; }
    }
    if (igra && MN.zhdet() && (m.t === 'lb' && m.komu === moj || m.t === 'lg' && m.ot === gost)) { MN.naMost('друг уже на мосту', svoj()); return; } // «да» потерялось, но друг шлёт письма моста: он согласен и ждёт там
    if (!igra) { if (m.t === 'lb' && m.komu !== moj || m.t === 'lg' && m.ot !== gost) return; /* письма встречи — только своей паре: друг, вошедший заново, сперва здоровается */ if (LB.pismo(m)) return; }
    if (m.t === 'ushel') { OT.z('друг', 'вышел'); const tut = () => { if (m.bez && !m.von && !m.zdes && snyat && LB.otkryt() && !document.hidden) shliVezde({ t: 'tut', ot: moj, z: snyat }); }; /* письмо «бой снят» без пометки ухода: друг, может быть, ещё на экране — спрашиваем */ if (!igra) { if (m.zdes) { if (LB.otkryt() && !document.hidden) { if (rol === 'h') gost = m.ot; LB.voshel(null, null, false); } } /* «бой снят, я здесь»: друг на экране, он не ушёл */ else { if (rol === 'h') gost = ''; LB.ushel(); if (m.z === snyat) tut(); } } else if (m.bez) { if (!m.z || m.z === z) { const zz = z; bezPobedy('', !m.zdes); if (!snyat) snyat = zz; tut(); } /* zdes: друг снял бой и ждёт на экране «Вдвоём» — он не ушёл */ /* письмо о снятом бое несёт его зерно: запоздавшее не снимает новый бой */ } else bezDruga('ushel'); }
  }
  let zabrano = 0, snyat = 0; /* зерно боя, снятого мной без победителя: друг мог не слышать письма, и мой уход потом не должен дать ему победу */ function bezDruga(slovo) { // друг ушёл насовсем или я забрал победу: бой встаёт, победа у оставшегося
    if (!igra) return; OT.z('вдвоём', 'победа без друга', slovo); igra = false; itog = svoj(); itogK = tik; const S = c.S(); S.itog = 1; if (slovo !== 'ushel') zabrano = z; poslBoj({ pob: true, srazu: true, ushel: true, slovo: slovo === 'ushel' ? 'sdayotsya' : slovo }); }
  function bezPobedy(slovo, ushel = true) { if (!igra) return; OT.z('вдвоём', 'бой без победителя', 'т' + tik); igra = false; itog = 0; vozvrat = false; zabyt(); poslednij = 0; c.menu(''); LB.posle({ kto: drugId, srazu: true, ushel, slovo }); if (rol === 'h' && ushel) gost = ''; }
  // Бой кончился: счёт пишем один раз по номеру боя, экран «Вдвоём» показывает прежний счёт и меняет цифру
  function poslBoj({ pob, ...o }) { igra = false; zabyt(); c.menu(''); $('konec').className = ''; const bylo = schet(), iskBylo = SCH.iskry(drugId), moe = SCH.zapisat(drugId, z, pob); poslednij = 0; LB.posle({ kto: drugId, bylo: moe ? bylo : null, iskBylo, ...o }); if (o.ushel && rol === 'h') gost = ''; }
  const startPismo = (s, e) => shliVezde({ t: 'start', ot: moj, komu: gost, semya: s, ver: D.versiya, e, ya: DR.ya(), ...(svR ? { sv: 1 } : {}), ...(plK ? { pl: plK } : {}), ...(zkK.length ? { zk: zkK } : {}) });
  function novaya() { const s = (crypto.getRandomValues(new Uint32Array(1))[0] % 1e9) | 0; svR = !!(c.svob && c.svob()); zkK = svR && c.zakonySv ? zkProv(c.zakonySv()) : []; plK = lbPl && plNajti(lbPl) ? lbPl : ''; startPismo(s); start(s, plK); }
  function obyavit() { // конец партии: у обоих одно и то же точно известное поле на такте itogK
    if (Kc.nichya) { MN.nichya(); return; } // оба сдались на одном такте: бой не в счёт, выбор поля прежний
    OT.z('вдвоём', 'конец', itog === svoj() ? 'я победил' : 'друг победил', 'т' + itogK); K = Kc; tik = tc = itogK; sled[tik] = otp(Kc); V.sob.length = 0; vid([{ tip: 'konec', kto: itog }]);
  }

  const rtcZvat = (t, da) => { if (pr && rol === 'h' && da && !pr.otkryt() && t - rtcT > (rtcN < O.pryamo.popytok ? O.pryamo.zhdat_s : O.pryamo.snova_s || 1e9) * 1000) { rtcT = t; rtcN++; if (rtcN % 2) pr.pozvat(); else pr.poprosit(); /* не вышло от меня — следующую попытку начинает друг */ } }; // хозяин зовёт напрямую; не вышло — ещё раз, потом реже, но весь вечер: 18.12 после трёх попыток игра 17 минут шла через ящик
  setInterval(() => { if (rol === 'h' && !igra && gost && LB.naMeste()) rtcZvat(performance.now(), true); }, 500); // знакомимся ещё на мосту: к первому бою прямая уже стоит

  // Меню в бою вдвоём и обрывы (описание игры, разделы 03_menu_boya и 02_vdvoem, Б3–Б7): бой стоит у обоих, и каждый видит почему.
  // Письмо mn { o — моё меню открыто, q — просьба 'pole' или '', a — ответ: 'da', 'net', 'sdal', 'dalshe', 'snyal' или '', s — сколько мс моих limit_s секунд ушло на меню, n — номер }.
  // Новое письмо отменяет старое; повторяем, пока меню открыто, и ещё две секунды. Отсутствие друга (свернул, пропал) считаю я сам: он о нём написать не может.
  const MN = (() => { const MK = O.menu, PUSTO = { o: 0, q: '', a: '' }, T = () => performance.now(), LIM = MK.limit_s * 1000, MIN = MK.min_s * 1000; let ya = { ...PUSTO, n: 0 }, on = { ...PUSTO, n: -1, s: 0, t: 0 }, posl = 0, doT = 0, vidno = '', startT = 0, ms = MK.start_ms, bylaProsba = false, netOtveta = false, prosT = 0, otkazT = 0, sp = 0, otkrT = 0, moyoT = -1e9;
    let obr = '', obrT = 0, netEgo = 0, plohoT = -1e9, shagT = 0; // obr — обрыв: '' | 'b3' свернул | 'b4' молчит | 'b6' нет моего интернета; obrT — с какого мига, netEgo — сколько мс друга не было за бой, plohoT — когда мой интернет в последний раз не работал
    const est = () => !!(ya.o || on.o), nov = () => Math.max(ya.n + 1, Date.now()), moeS = () => sp + (ya.o ? Math.max(MIN, T() - otkrT) : 0), egoS = () => on.s + (on.o ? T() - on.t : 0) + netEgo; // номер от часов: после перезагрузки страницы письма не кажутся старыми
    const slat = () => { posl = T(); shliVezde({ t: 'mn', ot: moj, ...(rol === 'h' ? { komu: gost } : {}), z, ...ya, s: Math.round(moeS()) }); };
    const skazat = o => { const k = { ...ya, a: '', ...o }; if (k.o && !ya.o) { otkrT = T(); netOtveta = false; } else if (!k.o && ya.o) sp += Math.max(MIN, T() - otkrT); ya = { ...k, n: nov() }; doT = T() + 2000; slat(); pokazat(); };
    const zakryt = (a = '', m = MK.start_ms) => { ms = m; on = { ...on, s: on.s + (on.o ? T() - on.t : 0), o: 0, q: '' }; skazat({ o: 0, q: '', a }); }, moyo = () => { moyoT = T(); }; // moyo — экран сейчас сменю я сам, а не друг
    const imya = () => { const s = [...((DR.spisok().find(d => d.id === drugId) || {}).imya || TX('drug'))]; return s.length > 12 ? s.slice(0, 12).join('') + '…' : s.join(''); };
    function kolcoYadra() { startT = T() + ms; const h = V.doma.find(d => d.tip === 'hq' && d.vlad === 1); if (h && c.vPx) c.vernut({ mesto: () => { const [x, y] = c.vPx(h.x, h.y); return { x, y, r: 40 }; }, ms, tverdo: true, pusk: () => { startT = 0; } }); ms = MK.start_ms; } // кольцо у обоих одно, касанием не сокращается
    const mozhnoZabrat = () => obr && obr !== 'b6' && !vozvrat && T() - obrT >= MK.zabrat_s * 1000 && egoS() >= LIM && plohoT < obrT;
    function pokazat() { const m = $('menu'), otk = T() < otkazT, dalshe = on.o && egoS() >= LIM, kl = !igra || itog ? '' : obr ? obr + mozhnoZabrat() : otk ? 'otkaz' : !est() ? '' : on.q ? 'prosyat' : ya.q ? 'zhdu' : ya.o ? 'moe' + netOtveta + bylaProsba + on.o + (moeS() >= LIM) : 'ego' + dalshe + bylaProsba; if (kl === vidno) return; const bylo = vidno; vidno = kl;
      if (!kl) { if (bylo && m.classList.contains('pzd')) { c.menu(''); if (igra && !itog) kolcoYadra(); } return; }
      const im = { imya: imya() }, p = k => `<p>${TX('mn.' + k, im)}</p>`, domoj = obr ? { m: 'mn_uhozhu', t: TX('mn.domoj'), cena: TX('mn.ne_v_schet'), mesto: 4 } : { m: 'd_sdatsya', t: TX('mn.domoj'), cena: TX('mn.domoj_cena'), teryaet: true, mesto: 4 };
      const dela = [...(bylaProsba ? [] : [{ m: 'mn_pole', t: TX('mn.pole'), cena: TX('mn.pole_cena'), mesto: 1 }]), { m: 'mn_sdayus', t: TX('mn.sdayus'), cena: TX('mn.sdayus_cena'), teryaet: true, mesto: 2 }, domoj]; // дела одни у обоих: второй не заперт чужим меню
      m.className = 'on pauza pzd'; m.innerHTML = c.pauzaVid({ zvuk: { m: 'mn_zvuk', t: tx(D.tekst, c.tiho() ? 'pauza.zvuk_vykl' : 'pauza.zvuk_vkl') }, bag: { m: 'd_bag', t: TX('bag') },
        ...(obr ? { zag: TX('mn.' + obr), pod: p(obr + '_str'), glav: mozhnoZabrat() ? { m: 'd_pobeda', t: TX('mn.zabrat') } : null, prochie: [domoj] }
        : otk ? { zag: TX('mn.otkaz'), pod: p('otkaz_str') }
        : on.q ? { zag: TX('mn.pole_vopros'), pod: p('prosit'), glav: { m: 'mn_da', t: TX('mn.da') }, prochie: [{ m: 'mn_net', t: TX('mn.net'), mesto: 3 }, domoj] }
        : ya.q ? { zag: TX('mn.pole_vopros'), pod: p('dumaet'), prochie: [{ m: 'd_dalshe', t: TX('mn.otmena'), mesto: 3 }, domoj] }
        : ya.o ? { zag: TX('mn.pauza'), pod: p(netOtveta ? 'net_otveta' : on.o ? 'oba' : moeS() >= LIM ? 'mozhet' : 'zhdet'), glav: { m: 'd_dalshe', t: TX('prodolzhit') }, prochie: dela }
        : { zag: TX('mn.pauza'), pod: p('ego'), glav: dalshe ? { m: 'mn_dalshe', t: TX('mn.dalshe') } : null, prochie: dela }) });
      if (bylo && T() - moyoT > 300) { const e = m.firstElementChild; if (e) { e.style.pointerEvents = 'none'; setTimeout(() => { e.style.pointerEvents = ''; }, MK.novyj_ms); } } } // экран сменил друг: новые кнопки берут касание не сразу
    function naMost(kto, vyb) { OT.z('вдвоём', 'другое поле', kto, 'т' + tik); igra = false; itog = 0; zabyt(); chuzhP = null; vidno = ''; ya = { ...ya, o: 0, q: '', n: nov() }; on = { ...on, o: 0, q: '' }; doT = T() + 3000; slat(); c.menu(''); LB.posle({ kto: drugId, srazu: true, prosba: vyb != null, vybor: vyb == null ? null : vyb === svoj() ? 1 : 2 }); } // бой не в счёт; vyb — кто выбирает поле: 1 хозяин, 2 друг
    const men = () => { const [a, b] = schet(); return a === b ? 1 : (a < b) === (rol === 'h') ? 1 : 2; }; // попросили оба: выбирает тот, у кого сегодня меньше побед, поровну — хозяин встречи
    function obryv() { const t = T(), dt = shagT ? Math.min(1000, t - shagT) : 0, tiho = t - slyshal, net = !navigator.onLine || !sv || !sv.gotov(); shagT = t; if (net) plohoT = t;
      const bylo = obr; obr = tiho > O.zhdat_s * 1000 || vozvrat ? (net && (!navigator.onLine || t - obrT > 500) ? 'b6' : propalT ? 'b3' : 'b4') : !navigator.onLine && tiho > 400 ? 'b6' : '';
      if (obr && !bylo) { obrT = t; if (ya.q || on.q) { ya = { ...ya, q: '' }; on = { ...on, q: '' }; } } if (obr !== bylo) OT.z('обрыв', obr || 'прошёл', 'т' + tik); if (obr && obr !== 'b6') { netEgo += dt; if (sv && sv.proverit) sv.proverit(); }
      if (bylo && !obr && !est() && vidno) pokazat(); if (obr && t - obrT > O.vernut_min * 60000) { snyat = z; shliVezde({ t: 'ushel', ot: moj, bez: 1, z }); /* друг свернул игру и вернётся позже: письмо скажет ему, что бой снят без победителя, иначе его бой шёл бы дальше и дал победу */ bezPobedy('bez_pobedy'); } }
    setInterval(() => { if (rol && sv && (ya.o || T() < doT) && T() - posl > MK.povtor_ms) slat(); if (!igra || itog) return; obryv(); if (!igra) return; if (ya.q && T() - prosT > MK.prosba_s * 1000) { netOtveta = true; skazat({ q: '' }); } pokazat(); }, 200);
    return { est, stoit: () => est() || !!obr || T() < otkazT || T() < startT, vyshlo: () => egoS() >= LIM, obr: () => obr,
      vhod(m) { startT = T() + m; }, kolco() { if (!igra || itog || est()) return; ms = MK.start_ms; kolcoYadra(); }, // vhod — такт стоит, пока клетки встают на места; kolco — кольцо у Ядра: кто-то вернулся
      sbros() { bylaProsba = netOtveta = false; ya = { ...PUSTO, n: ya.n }; on = { ...PUSTO, n: -1, s: 0, t: 0 }; vidno = obr = ''; startT = doT = sp = netEgo = otkazT = shagT = 0; },
      otkryt() { if (!igra || itog || obr || !znaet) return; moyo(); skazat({ o: 1, q: '' }); OT.z('вдвоём', 'меню открыто', 'т' + tik); }, zvuk() { moyo(); c.zvuk(); vidno = ''; pokazat(); },
      zakryt() { moyo(); if (ya.q) return zakryt('snyal'); ms = MK.start_ms; skazat({ o: 0, q: '' }); }, dalshe() { moyo(); if (on.o && egoS() >= LIM) zakryt('dalshe', MK.dalshe_ms); }, // «Не нужно, играем» закрывает меню у обоих
      prosit() { if (bylaProsba) return; moyo(); if (on.q) return this.soglasen(); bylaProsba = true; prosT = T(); skazat({ o: 1, q: 'pole' }); }, soglasen() { if (!on.q) return; ya = { ...ya, a: 'da' }; naMost('согласен', 3 - svoj()); },
      otkaz() { moyo(); startT = T() + MK.otkaz_ms; vidno = ''; c.menu(''); zakryt('net'); setTimeout(() => { if (igra && !itog && !est()) kolcoYadra(); }, MK.otkaz_ms); },
      zhdet: () => !!ya.q && Date.now() - ya.n > 1500, naMost, nichya: () => naMost('оба сдались'), sdayus() { if (!igra || itog || !znaet) return; moyo(); on = { ...on, o: 0, q: '' }; vidno = ''; c.menu(''); skazat({ o: 0, q: '', a: 'sdal' }); const h = [tik + 1, SDACHA, -1]; (vvod[tik + 1] = vvod[tik + 1] || []).push([svoj(), SDACHA, -1, null]); otpravitHod(h); startT = 0; OT.z('вдвоём', 'сдаюсь', 'т' + tik); },
      pismo(m) { if (m.z !== z || !Number.isInteger(m.n) || m.n <= on.n) return; const q = m.q === 'pole' && m.o ? 'pole' : '', a = ['da', 'net', 'sdal', 'dalshe', 'snyal'].includes(m.a) ? m.a : ''; on = { o: m.o ? 1 : 0, q, a, n: m.n, s: Math.max(0, +m.s || 0), t: T() }; if (!igra || itog) return;
        if (a === 'da' && ya.q) return naMost('друг согласен', svoj()); if (q && ya.q) return naMost('оба просили', men()); if (a === 'sdal' && est()) { vidno = ''; c.menu(''); ms = 0; ya = { ...ya, o: 0, q: '', n: nov() }; slat(); return; } /* друг сдался под моим открытым меню: бой должен дойти до конца */
        if (a === 'dalshe') return zakryt('', MK.dalshe_ms); if (a === 'snyal' && ya.o) return zakryt(); if (a === 'net' && ya.q) { otkazT = T() + MK.otkaz_ms; ya = { ...ya, o: 0, q: '', n: nov() }; sp += Math.max(MIN, T() - otkrT); doT = T() + 2000; slat(); } ms = MK.start_ms; pokazat(); } }; })();
  function shagPartii(dtR) {
    const t = performance.now();
    if (igra && !vozvrat && t - zapT > O.zapis_ms) { zapT = t; zapomnit(); }
    rtcZvat(t, znaet);
    if (itog && rol === 'h' && Kc.itog && sv && t - konecT > 1000) { konecT = t; shli({ t: 'h', ot: moj, z, k: tik, s: snimok(), sk: itogK, i: itog }); } // конец повторяем: ящик может потерять письмо
    if (!igra || itog) return V;
    if (rol === 'g' && fin) { podtverdit(); Kc = rng(fin.s); Kc.sob = []; itog = fin.i; itogK = fin.k; obyavit(); return V; }
    const tc0 = tc; kcSob = []; podtverdit(); if (rol === 'g') sverit();
    if (itog) { obyavit(); return V; }
    if (gryaz) { gryaz = false; otkatov++; const do_ = tik, pere = kcSob.slice(); K = klon(Kc); tik = tc; vpered(K, do_ - tc, pere); for (const e of SV.otkat(tc0, pere, tik)) { dozhd.push(e); OT.z('вдвоём', 'пересчёт', 'захват показан поздно', 'планета ' + e.dom, 'цвет ' + e.vlad, 'т' + e._T, 'у меня т' + tik); } } // ход друга пришёл в прошлое: пересчёт от точно известного поля; захваты, что пересчёт добавил или отменил, игрок видит (sverka)
    nakop = Math.min(nakop + dtR, 0.5); let n = Math.floor(nakop / DT); nakop -= n * DT;
    if (rol === 'g' && chasy.length) { // друг держит такт хозяина: его такт сейчас ≈ последнее письмо + полдороги
      const cel = (Math.max(...chasy.map(q => q[1])) + t + (rtty.length ? Math.min(...rtty) : rtt) / 2) / (DT * 1000), r = cel - tik;
      if (MN.stoit()) n = 0; else if (r > 30) n = Math.round(r); else if (r > 2) n++; else if (r < -2 && n) n--; }
    const zhdu = !MN.stoit() && (!znaet || t - slyshal > O.zhdat_s * 1000 || tik - tc >= OKNO);
    const net = znaet && t - slyshal > O.zhdat_s * 1000;
    if (zhdu !== zhdal) { zhdal = zhdu; OT.z('вдвоём', zhdu ? (net ? 'друг молчит — пауза' : !znaet ? 'жду друга' : 'друг отстал — жду') : 'идём дальше', 'т' + tik, 'известно до т' + tc); }
    if (t - statT > D.otlov.svyaz_s * 1000) { statT = t; OT.z('связь', put, 'дорога ' + Math.round(rtt) + ' мс', 'т' + tik + '/' + tc + '/' + chuzhK, 'откатов ' + otkatov, 'писем ' + putN.pryamo + '/' + putN.yashik); }
    n = Math.max(0, Math.min(n, tc + OKNO - tik)); if (zhdu || MN.stoit()) { n = 0; if (MN.stoit()) { nakop = 0; chasy = chasy.slice(-1); } } // друг молчит, вылетел, или у кого-то открыто меню — пауза у обоих. Письма с тактом идут дальше: молчания нет
    const sob = []; vpered(K, n, sob); const pok = SV.shag(sob, tik); for (const e of pok) if (e.tip === 'otbito') OT.z('вдвоём', 'пересчёт', 'отбито', 'планета ' + e.dom, 'брал цвет ' + e.kto, 'у меня т' + tik); otchet(); V.sob.length = 0; vid(dozhd.concat(pok)); dozhd = []; return V;
  }

  function ekran() { // связь изменилась: экран «Вдвоём» считает себя заново; ссылка, по которой игры уже нет, — отдельно
    if (rol === 'g' && !K && mayak === -1 && !vozvrat) return LB.ssylkaMertva(); if (!igra && rol) LB.pokazat(); }
  const ssylka = () => `${osnova(D.ssylki)}?drug=${kod}${brI ? '&b=' + brI : ''}&i=${DR.ya().id}`; // i — кто зовёт: устаревшая ссылка открывает «Вдвоём» с ним, если он уже в друзьях
  function vyjti(skazat = true, ostavit = false) { if (rol === 'g') setTimeout(() => { try { const z = moiZov(); if (z && !rol && !ST) storozh(z); } catch (_) {} }, 0); /* вышел из гостей, а моя ссылка ещё жива: сторож снова ждёт друга по ней (вход в гости его снимал) */ zabyt(); if (!ostavit) zovStoret(); hProb = 0; hNet = hSv = false; zametka = ''; obnT = 0; vozvrat = false; clearTimeout(mayT); mayak = 0; if (sv) { if (zabrano) zabralIUshel(); if (skazat && !ostavit) shliVezde(snyat ? { t: 'ushel', ot: moj, bez: 1, von: 1, z: snyat } : { t: 'ushel', ot: moj }); if (!ustupil && !ostavit) { if (rol === 'h' && O.mayak && !sv.gotov()) pogasit({ kod, b: brI }, O.mayak.pogasit_bez_s); /* ссылку сняли, пока трубка без связи: письмо «игры нет» потерялось бы, а завещания у хозяина больше нет — гасит отдельная трубка, когда связь вернётся */ else mayakSlat(1); } sv.zakryt(); } if (pr) pr.zakryt(); pr = null; put = 'yashik'; lbPl = null; drugId = ''; const byl = !!K; sv = null; rol = ''; igra = false; gost = ''; K = Kc = V = null; document.body.classList.remove('onl'); if (byl) c.novaya(); }
  function vernutsya(z0) { storozhVon(); /* возврат в свой бой: сторож ссылки не слушает тот же код рядом с боем, иначе после боя старая ссылка друга давала ложную плашку «ждёт тебя» */ vyjti(false); rol = z0.rol; kod = z0.kod; drugId = String(z0.drug || ''); moj = z0.moj; vozvrat = true; brFix = true; soedinit(z0.b || 0); if (z0.p && z0.p.ver === D.versiya) vosstanovit(z0.p, true); // поле видно сразу, бой стоит, пока не найдём друга
    const t = setInterval(() => { if (!vozvrat || !rol) return clearInterval(t); sv && sv.poslat({ t: 'privet', ot: moj, v: 1, z, ver: D.versiya, p: performance.now(), ya: DR.ya() }); }, 800); }
  function voiti(k, b = null, id = '') { const mz = moiZov(); if (mz && mz.kod === k && !K) { LB.menu(); setTimeout(() => mayakSlat(), 3000); /* завещание закрытой вкладки могло погасить маяк */ try { history.replaceState(null, '', location.pathname + location.search.replace(/[?&]drug=\d+/, '').replace(/^&/, '?')); } catch (_) {} return; } const z0 = zapis(); if (z0 && z0.kod === k && z0.rol === 'g') { vernutsya(z0); try { history.replaceState(null, '', location.pathname + location.search.replace(/[?&]drug=\d+/, '').replace(/^&/, '?')); } catch (_) {} return; }
    LB.vojti(k, b, id && DR.spisok().some(d => d.id === id) ? id : ''); try { history.replaceState(null, '', location.pathname + location.search.replace(/[?&](drug|i)=\w+/g, '').replace(/^&/, '?')); } catch (_) {} }
  function vGosti(k, b = null) {
    storozhVon(); vyjti(false); rol = 'g'; kod = k; brFix = b != null; mayak = 0; gProb = 0; gSv = false; soedinit(b || 0); const t0 = performance.now(), t = setInterval(() => { if (rol !== 'g' || K || kod !== k || mayak === -3) return clearInterval(t); if (!LB.naMeste() && sv) sv.poslat({ t: 'privet', ot: moj, ver: D.versiya, p: performance.now(), ya: DR.ya(), ...(srazuG ? { srazu: 1 } : {}), ...(LB.drug() ? { pa: SCH.kopiya(LB.drug()) } : {}) }); if (!O.mayak && mayak === 0 && O.net_igry_s && performance.now() - t0 > O.net_igry_s * 1000) { mayak = -1; ekran(); } }, 800); }

  function pogasit(z, zhit_s = O.mayak.pogasit_s) { try { const t = `${KOREN}/${z.kod}/h`, q = (QP.get('svyaz') === 'vkladki' ? vkladki : svyaz)(O.brokery[(z.b || 0) % O.brokery.length], `${KOREN}/${z.kod}/g`, t, () => {}, s => { if (s !== 'svyaz') return; if (!(rol === 'h' && String(kod) === String(z.kod))) q.poslat({ t: 'mayak', net: 1, ot: moj }, t, true); /* игра с этим кодом снова моя и жива — её не гасим */ }); setTimeout(() => q.zakryt(), zhit_s * 1000); } catch (_) {} } // прежняя ссылка заменена новым зовом: её маяк гаснет, друг по ней видит «ссылка устарела», а не «сейчас вернётся»
  function pozvat(k = '', b = null) { const z0 = O.mayak ? moiZov() : null; storozhVon(); vyjti(false); rol = 'h'; kod = k || String(10000 + crypto.getRandomValues(new Uint32Array(1))[0] % 90000); if (z0 && String(z0.kod) !== String(kod)) pogasit(z0); brFix = b != null; brI = b || 0; zovPis(); soedinit(b || 0); } // k, b — тот же код и ящик после обновления игры
  const OB = 'neon_obnov' + (new URLSearchParams(location.search).get('profil') || '');
  function obnovitsya() { // у друга версия новее: запоминаем, кто мы в этой игре, обновляемся и входим снова с тем же кодом
    if (obnT) return; if (obnBylo === D.versiya) { zametka = 'sam'; ekran(); return; } // уже обновлялись, а версия та же — сайт ещё не отдал новую: не крутим перезагрузки
    obnT = 1; zametka = 'ya'; ekran(); document.body.dataset.obnov = '1'; const nv = $('novver'); if (nv) nv.remove(); OT.z(MZ.vd, MZ.obnovlyayus); // плашка «Вышел Неон N» не спорит с автообновлением
    try { localStorage.setItem(OB, JSON.stringify({ rol, kod, b: brI, drug: LB.drug(), ot: D.versiya, t: Date.now() })); } catch (_) {} setTimeout(() => c.obnovit(), 400); }
  function posleObnov() { let z0 = null; try { z0 = JSON.parse(localStorage.getItem(OB) || 'null'); localStorage.removeItem(OB); } catch (_) {}
    if (!z0 || Date.now() - z0.t > O.obnov_s * 1000) return false; obnBylo = z0.ot; OT.z(MZ.vd, MZ.obnovilsya, z0.ot + '→' + D.versiya); if (z0.rol === 'h') LB.snova(z0.kod, z0.b, z0.drug); else LB.vojti(z0.kod, z0.b, z0.drug); return true; }
  function ozhit() { // развернул игру: телефон в фоне мог молча порвать обе дороги — строим их заново и сразу говорим другу
    if (!rol || !sv || document.hidden) return; OT.z(MZ.set, MZ.razvernul); brFix = true; ozhilZhdet = true; slyshal = performance.now(); rtcN = 0; rtcT = 0; soedinit(brI); MN.kolco(); }
  function smajl(e, moe) { // смайл всплывает над Ядром того, кто его послал
    const d = V && V.doma.find(q => q.tip === 'hq' && q.vlad === (moe ? 1 : 2)); if (!d || !c.vPx) return; const [x, y] = c.vPx(d.x, d.y), q = document.createElement('div');
    q.className = 'smajl' + (moe ? ' moe' : ' ego'); q.textContent = e; q.style.left = Math.max(40, Math.min(innerWidth - 40, x)) + 'px'; q.style.top = y + 'px'; q.style.animationDuration = O.smajly.zhit_s + 's'; document.body.appendChild(q); setTimeout(() => q.remove(), O.smajly.zhit_s * 1000); }
  const smR = document.createElement('div'); smR.id = 'smajly'; const kn = e => `<button data-e="${e}">${e}</button>`, pol = Math.ceil(O.smajly.spisok.length / 2); smR.innerHTML = `<span>${O.smajly.spisok.slice(0, pol).map(kn).join('')}</span><span>${O.smajly.spisok.slice(pol).map(kn).join('')}</span>`; document.body.appendChild(smR); // по краям внизу: между ними своё Ядро
  smR.addEventListener('pointerdown', e => { const b = e.target.closest('button'); e.preventDefault(); e.stopPropagation(); if (!b || !sv || !igra) return; const t = performance.now(); if (t - smT < O.smajly.pauza_s * 1000) return; smT = t;
    shli({ t: 'smajl', ot: moj, e: b.dataset.e }); smajl(b.dataset.e, true); OT.z(MZ.vd, MZ.smajl, b.dataset.e); smR.classList.add('zhdi'); setTimeout(() => smR.classList.remove('zhdi'), O.smajly.pauza_s * 1000); });
  $('menu').addEventListener('click', e => { const b = e.target.closest('button'), k = b && b.dataset.m; if (!k || !(k.startsWith('d_') || k.startsWith('mn_'))) return;
    if (k === 'd_dalshe') { if (MN.est()) MN.zakryt(); } else if (k === 'mn_pole') MN.prosit(); else if (k === 'mn_da') MN.soglasen(); else if (k === 'mn_net') MN.otkaz();
    else if (k === 'mn_sdayus') MN.sdayus(); else if (k === 'mn_dalshe') MN.dalshe(); else if (k === 'mn_zvuk') MN.zvuk(); else if (k === 'mn_uhozhu') { snyat = z; shliVezde({ t: 'ushel', ot: moj, bez: 1, von: 1, z }); LB.zakryt(); vyjti(false); c.menu('dom'); } // обрыв: ухожу, бой не в счёт
    else if (k === 'd_bag') c.otchet(b);
    else if (k === 'd_pobeda') { c.menu(''); bezDruga('zabral'); }
    else if (k === 'd_sdatsya') { if (igra && !itog && K && drugId && znaet) SCH.zapisat(drugId, z, false); /* ушёл посреди боя: поражение пишу тем же номером, каким друг пишет победу */ LB.zakryt(); vyjti(); c.menu('dom'); } }); // «Домой» и «Сдаться» срабатывают удержанием (pauza.js), случайное касание бой не стирает
  const lovit = (id, f) => document.addEventListener('click', e => { if (rol && e.target.closest('#' + id)) f(e); }, true);
  lovit('pz', e => { if (igra) { e.stopImmediatePropagation(); MN.otkryt(); } });
  document.addEventListener('visibilitychange', e => { if (document.hidden && sv && igra) shliVezde({ t: 'propal', ot: moj }); else if (!document.hidden) ozhit(); if (rol && K) e.stopImmediatePropagation(); }); // свернул — у друга сразу пауза; развернул — связь заново. Партию не ставим на паузу меню: хозяин ждёт друга сам
  window.addEventListener('pagehide', () => { if (sv && igra) shliVezde({ t: 'propal', ot: moj }); }); // закрыл или смахнул игру — у друга сразу пауза, партия ждёт возврата
  document.addEventListener('pointerdown', () => { if (rol && igra) zaderzhatNazad(); }, true);
  window.addEventListener('popstate', () => { if (!nazadT) return; nazadT = 0; if (rol && igra) { zaderzhatNazad(); document.getElementById('pz').click(); } });
  const otpravitHod = h => { svezhie.push([++hodN, h]); hodTik = tik; if (bystryjEst()) bystro({ t: rol, ot: moj, z, k: tik }); shli({ t: rol, ot: moj, z, k: tik, c: [h], n: hodN }); };
  const ON = {
    idet: () => !!rol && !!V && c.S() === V, // после конца партии экран ещё наш: «Реванш» и счёт
    shag() { const t = performance.now(), dt = Math.min(0.5, (t - (zhivT || t)) / 1000); zhivT = t; return shagPartii(dt); }, // своё время, а не кадр: на медленном телефоне партия идёт с той же скоростью, что у друга
    poslat(S, P_, iz, v, _takt = false, tk = null) { const k = dolya(S, iz); if (!k || S.doma[iz].vlad !== 1 || !igra) return 0;
      if (itog || !znaet || MN.stoit()) return 0; const T = tik + 1, m = rol === 'g' ? -1 : 1, t = tk && P.svob ? [(m * tk.x) || 0, (m * tk.y) || 0, tk.cel == null ? -1 : tk.cel, tk.rb == null ? -1 : tk.rb] : null; // t — точка свободного выстрела на поле хозяина: у друга поле повёрнуто, точку поворачиваем обратно; id планет те же
      const h = t ? [T, iz, v, t] : [T, iz, v]; (vvod[T] = vvod[T] || []).push([svoj(), iz, v, t]); // свой ход — на следующий такт, сразу у себя и сразу другу
      otpravitHod(h); /* ход идёт обоими каналами: какой раньше, тот и сыграет, второй узнают по номеру */ OT.z('мой ход', iz + '→' + (t && t[2] >= 0 ? 'своя ' + t[2] : v), t ? '(' + t[0].toFixed(2) + ', ' + t[1].toFixed(2) + ')' + (t[3] >= 0 ? ' веер ' + t[3].toFixed(3) : '') : '', 'т' + T + (c.S().doma[iz].vystT != null && c.S().t - c.S().doma[iz].vystT < (c.S().doma[iz].zar || 0) ? ' ждёт зарядки' : '')); poslK = tik; poslT = performance.now(); V.poslano++; V.poslT = V.t; return k; },
    konec(S) { if (igra) poslBoj({ pob: S.itog === 1, ...(Kc && Kc.sdal ? { srazu: true, slovo: Kc.sdal === svoj() ? '' : 'sdayotsya' } : {}) }); },
    pricel(q, shag) { if (!igra || !sv || itog) return; const t = performance.now(); if (!q) { if (prBylo) { prBylo = false; shli({ t: 'pricel', ot: moj, z }); } return; } if (t - prSl < shag * 1000) return; prSl = t; prBylo = true; const g = rol === 'g' ? -1 : 1;
      shli({ t: 'pricel', ot: moj, z, p: [q.ist, q.cel, +(g * q.x).toFixed(3), +(g * q.y).toFixed(3), +q.rb.toFixed(4), +q.s.toFixed(2)] }); }, // свой прицел другу, пока держу палец; отпустил — одно письмо без точки
    chuzhoj(zhivet) { const q = chuzhP, t = performance.now(); return q && t - q.t < zhivet * 1000 ? { ist: q.ist, cel: q.cel, x: q.x, y: q.y, rb: q.rb, s: q.s + (t - q.t) / 1000 } : null; }, // прицел друга на моём (повёрнутом) поле; письмо давно не шло — гаснет
    menu: () => LB.menu(), voiti, vernutsya, zapis, posleObnov,
    shapka: () => rol ? [`Вдвоём: ${rol === 'h' ? 'я хозяин' : 'я друг'}, код ${kod}, связь ${put === 'pryamo' ? 'прямая' : 'через ящик ' + brI}, дорога ${Math.round(rtt)} мс, такт ${tik}, точно известно до ${tc}, друг сказал до ${chuzhK}, откатов ${otkatov}`] : [],
    zhurnalDruga: () => !rol || !sv || !znaet ? Promise.resolve(null) : new Promise(ok => { const t = setTimeout(() => { zhdetOtlov = null; ok(null); }, D.otlov.drug_s * 1000); zhdetOtlov = q => { clearTimeout(t); zhdetOtlov = null; ok(q); }; shli({ t: 'otlov?', ot: moj, e: Date.now() }); }), // журнал друга для отчёта: его часы сверяем по середине дороги
  };
  try { const z0 = moiZov(); if (z0 && !rol) storozh(z0); } catch (_) {} /* новый запуск, а моя ссылка ещё жива: сторож снова ждёт друга. Раньше его включал только уход с экрана «Вдвоём», и после перезапуска хозяина друг застревал на «сейчас вернётся» (находка лобби) */
  window.__onlajn = { ON, DR, LB, MN, OT, sost: () => ({ stoit: MN.stoit(), z, schet: schet(), rol, kod, moj, vozvrat, sv, prinyato, put, putN, pr, igra, tik, tc, kh: chuzhK, rtt, itog, K: Kc, Ks: K, V, sled, otkatov }) };
  return ON;
}
;(globalThis.__sb || (globalThis.__sb = {}))['eb4581e'] = 1;
