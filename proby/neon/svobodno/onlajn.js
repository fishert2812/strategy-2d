// Партия с другом по сети. Оба считают одну и ту же партию по правилам sim.js тактами onlajn.takt_s, каждый у себя
// в настоящем времени. Свой ход срабатывает сразу: он записан на следующий такт и тут же уходит другу. Ход друга
// приходит с опозданием дороги: тогда партия у себя откатывается к последнему точно известному такту и быстро
// пересчитывается уже с этим ходом — искры друга появляются чуть дальше по пути. «Точно известный» такт — тот, до
// которого оба уже сказали все свои ходы. Хозяин (позвал) главный: раз в snimok_tikov тактов шлёт снимок, и если у
// друга поле разошлось, друг берёт снимок хозяина. Конец партии объявляет хозяин.
// Друг видит поле повёрнутым: его Ядро внизу и голубое, как в одиночной игре. Бота, лестницы и аномалий нет.
import { svyaz, vkladki } from './svyaz.js';
import { pryamo } from './pryamo.js';
import { sozdatDruzej } from './druzya.js';
import { tx } from './teksty.js';
import { sozdat as sozdatKolodu } from './koloda.js';
import { sozdat as sozdatSchet } from './schet.js';
import { sozdat as sozdatPochtu } from './pochta.js';
import { sozdat as sverka } from './sverka.js';

export function sozdat(c) { // c: D, $, shag, poslat, novaya(pov), menu(v), S(), OT (отлов ошибок), otchet() — что даёт main.js
  const OT = c.OT, D = c.D, MZ = c.D.otlov.metki, TX = (k, v) => tx(D.tekst, 'vdvoem.' + k, v), O = D.onlajn, $ = c.$, DT = O.takt_s, OKNO = Math.round(O.zhdat_s / DT), sw = v => v === 1 ? 2 : v === 2 ? 1 : v;
  let rol = '', kod = '', sv = null, igra = false, P = null, gost = '', moj = 'g' + Math.random().toString(36).slice(2, 9), stat = '';
  let Kc = null, tc = 0, K = null, tik = 0, V = null, vvod = {}, chuzhK = -1, gryaz = false, nakop = 0, zhivT = 0, slyshal = 0, propalT = 0, znaet = false, z = 0;
  let itog = 0, itogK = 0, fin = null, konecT = 0, poslK = 0, poslT = 0, rtt = 0, rtty = [], pingE = 0, pingT = 0, chasy = [], snimki = {}, sled = {}, otkatov = 0, dozhd = [], kcSob = []; const SV = sverka(O.otbito);
  const PROF = new URLSearchParams(location.search).get('profil') || '', /* profil — проверка двумя вкладками одного браузера: у каждой своя запись возврата и свой счёт вечера (как neon_ten в main.js) */ VECH = 'neon_vecher' + PROF, VECHER_MS = 12 * 3600e3, vechZap = () => { try { localStorage.setItem(VECH, JSON.stringify({ kod, drug: drugId, s: schet, t: Date.now() })); } catch (_) {} }, vechVzyat = () => { try { const q = JSON.parse(localStorage.getItem(VECH) || 'null'); if (q && (q.kod === kod || drugId && q.drug === drugId) && Date.now() - q.t < VECHER_MS && Array.isArray(q.s)) schet = [+q.s[0] || 0, +q.s[1] || 0]; else if (perenos && Date.now() < perenos.do) schet = perenos.s.slice(); } catch (_) {} perenos = null; }; /* счёт вечера живёт на каждом телефоне: по коду партии (перезагрузка), по номеру друга (новая встреча с тем же другом — «баг подсчёта» Давида 21.12) и переносом при «Позвать снова» */
  let ushel = false, perenos = null, ya = false, on = false, schet = [0, 0], statT = 0, zhdal = false, zhdetOtlov = null, svR = false; // svR — свободный выстрел в партии: решает галочка хозяина, друг берёт из «старта»
  let chuzhP = null, prSl = 0, prBylo = false; // чужой прицел (ТРИЗ «Прицел виден»): пока друг держит палец, его точка и ширина приходят раз в svob.vid.chuzhoj.shag_s — только вид, в партию не входит
  let hodN = Math.floor(Math.random() * 1e9), vidal = new Set(), zametka = '', obnT = 0, obnBylo = 0, ozhilZhdet = false, smT = 0; // vidal — номера ходов друга: письмо могло прийти двумя дорогами; zametka — строка вместо «жду» на экране входа
  // Kc — точно известное поле на такте tc; K — поле «сейчас» на такте tik (со своими ходами и тем, что уже знаем о ходах друга);
  // V — то, что видит игрок (у друга повёрнуто); vvod[такт] — ходы обоих [кто, откуда, куда]; chuzhK — до какого такта друг сказал все ходы
  const rng = S => { S.r = () => { let a = S.rs = (S.rs + 0x6D2B79F5) >>> 0, t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return S; };
  const klon = S => { const { r, sob, ...o } = S; const k = structuredClone(o); k.sob = []; return rng(k); };
  const snimok = () => JSON.parse(JSON.stringify(Kc, (k, v) => k === 'sob' ? [] : v));
  const otp = S => S.doma.map(d => d.vlad + ':' + Math.floor(d.n) + (d.tip === 'zvezda' ? ':' + Math.floor(d.m) + ':' + d.q : '')).join(' '); // отпечаток поля для сверки; у Звезды «Сверхновой» гарнизон всегда 9999 — сверяем массу и заряд
  const tekst = (t, zabrat = false) => { const e = $('onl'), h = t && zabrat ? `<p>${t}</p><button class="gl" data-m="d_pobeda">${TX('zabrat')}</button>` : t; if (e.dataset.h !== h) { e.dataset.h = h; if (zabrat) e.innerHTML = h; else e.textContent = t; } e.classList.toggle('on', !!t); e.classList.toggle('knopka', !!(t && zabrat)); }; // друг не вернулся — «Забрать победу» прямо на плашке
  const dolya = (S, iz) => { const d = S.doma[iz]; return d ? Math.ceil((Math.floor(d.n) - d.ochered.reduce((s, o) => s + o.ost, 0)) * D.posyl.dolya) : 0; };
  const svoj = () => rol === 'h' ? 1 : 2;
  const ZAP = 'neon_drug' + PROF, zapomnit = () => { try { localStorage.setItem(ZAP, JSON.stringify({ rol, kod, b: brI, moj, t: Date.now() })); } catch (_) {} }, zabyt = () => { try { localStorage.removeItem(ZAP); } catch (_) {} };
  const zapis = () => { try { const z = JSON.parse(localStorage.getItem(ZAP) || 'null'); return z && Date.now() - z.t < O.vernut_min * 60000 ? z : null; } catch (_) { return null; } }; // вылетел — партия ждёт его vernut_min минут
  let vozvrat = false, nazadT = 0, zapT = 0, prinyato = { 1: 0, 2: 0 }; // vozvrat — вернулся после вылета и ждёт поле от друга
  let pr = null, put = 'yashik', rtcT = 0, rtcN = 0, putN = { pryamo: 0, yashik: 0 }; // прямая связь: put — по какой дороге идут письма сейчас
  const shli = o => { if (pr && pr.poslat(o)) { putN.pryamo++; if (sv && performance.now() - slyshal > O.tiho_s * 1000) sv.poslat(o); return true; } putN.yashik++; return sv && sv.poslat(o); }; // письмо партии: напрямую, а нет — через ящик; друг притих — и через ящик тоже (прямая дорога могла умереть, пока телефон был свёрнут)
  const shliVezde = o => { if (pr) pr.poslat(o); return sv && sv.poslat(o); }; // «вышел», «пропал» — обеими дорогами

  let brI = 0, brFix = false, nenajden = false, mayak = 0, gProb = 0, gSv = false, mayT = 0; /* блок 5, 5.6: mayak — что гость знает об игре с этим кодом: 0 ищу, 1 маяк хозяина найден, -1 игры нет, -2 нет связи; gProb — сколько ящиков гость уже спросил */
  const hT = () => `s2d-neon/${kod}/h`, mayakSlat = (net = 0) => sv && rol === 'h' && O.mayak && sv.poslat(net ? { t: 'mayak', net: 1, ot: moj } : { t: 'mayak', ot: moj, tm: Date.now() }, hT(), true); /* маяк: хранимое письмо в трубке хозяина. Гость видит его в первую секунду после связи */
  setInterval(() => mayakSlat(), ((O.mayak && O.mayak.obnov_s) || 120) * 1000);
  function netMayaka() { if (rol !== 'g' || K || mayak !== 0) return; if (!brFix && gProb < O.brokery.length) soedinit(brI + 1); else { mayak = -1; ekran(); } } /* в этом ящике маяка нет: спросить следующий; спросили все — игры нет */
  // «Решающая зовёт», шаг 2 (АРИЗ design/neon_svobodno/reshayushchaya_2212/ariz_reshayushchaya_2212.md): зов друга во время одиночного боя ждёт итога, не дольше zov_hran_s; не дождался — письмо у моей звезды
  let zovZhdet = null, zovT = 0; const soloBoj = () => { const S = c.S && c.S(); return !rol && !!S && !S.itog && S.t > 0.5 && !$('menu').classList.contains('on') && !$('konec').classList.contains('on'); };
  const zovZhdat = (m, pokazat, vPochtu) => { const R = O.reshayushchaya; if (!R || !(R.zov_hran_s > 0) || !soloBoj()) return false; zovZhdet = { m, pokazat, vPochtu, do: Date.now() + R.zov_hran_s * 1000 }; OT.z('друг', 'зов ждёт итога боя');
    if (!zovT) zovT = setInterval(() => { const z = zovZhdet; if (z && Date.now() > z.do) { zovZhdet = null; z.vPochtu(); } else if (z && !soloBoj()) { zovZhdet = null; z.pokazat(z.m); } if (!zovZhdet) { clearInterval(zovT); zovT = 0; } }, 400); return true; };
  const DR = sozdatDruzej({ D, $, Q: new URLSearchParams(location.search), obnovit() { const e = $('drsp'); if (e) { const q = document.createElement('div'); q.innerHTML = DR.html(); e.replaceWith(q.firstChild); } },
    zovut(m) { const vPochtu = () => PCH.polozhit({ rod: 'drug', ot: m.ot && m.ot.id, imya: m.ot && m.ot.imya }); /* зов без ответа остаётся письмом у моей звезды (pochta.js) */ if (rol && igra) { vPochtu(); return; } if (zovZhdat(m, q => this.zovut(q), vPochtu)) return; /* иду свой бой: зов не рвёт партию, ждёт её итога */ let e = $('zov'); if (!e) { e = document.createElement('div'); e.id = 'zov'; e.style.cssText = 'position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top) + 60px);z-index:9;padding:16px;border-radius:18px;background:rgba(5,4,20,0.95);border:1px solid #19e3ff;box-shadow:0 0 18px rgba(25,227,255,0.5);color:#fff;text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center'; document.body.appendChild(e); }
      e.innerHTML = `<b style="font-size:19px"></b><div class="ryad"><button class="vtor" data-z="da">${TX('igrat')}</button><button class="vtor" data-z="net">${TX('ne_sejchas')}</button></div>`; e.querySelector('b').textContent = TX('zovet', { imya: m.ot.imya });
      e.onclick = q => { const z = q.target.closest('button'); if (!z) return; e.remove(); if (z.dataset.z === 'da') { PCH.vzyat('drug:' + (m.ot && m.ot.id)); voiti(String(m.kod), m.b || null); } else vPochtu(); }; } }); // друг позвал: приглашение поверх любого экрана
  function soedinit(b = 0) { // ящики по очереди: какой ответил за 5 с, тот и наш; друг по ссылке идёт ровно в ящик хозяина (&b=)
    if (sv) sv.zakryt(); clearTimeout(mayT); brI = b % O.brokery.length; if (rol === 'g') gProb++; const br = O.brokery[brI], my = rol, t = setTimeout(() => { if (sv && !sv.gotov() && rol === my) { if (my === 'g' && O.mayak && !K && mayak === 0 && (brFix || gProb >= O.brokery.length)) { mayak = gSv ? -1 : -2; ekran(); } if (!brFix) soedinit(b + 1); } }, 5000);
    if (pr) pr.zakryt(); pr = O.pryamo && window.RTCPeerConnection && new URLSearchParams(location.search).get('pryamo') !== '0' ? pryamo(O.ice, o => sv && sv.poslat({ ...o, ot: moj, komu: rol === 'h' ? gost : undefined }), pismo, ok => { put = ok ? 'pryamo' : 'yashik'; OT.z('сеть', ok ? 'прямая связь есть' : 'прямая связь оборвалась, письма через ящик'); }) : null; rtcN = 0; rtcT = 0;
    sv = (new URLSearchParams(location.search).get('svyaz') === 'vkladki' ? vkladki : svyaz)(br, `s2d-neon/${kod}/${rol === 'h' ? 'g' : 'h'}`, `s2d-neon/${kod}/${rol}`, pismo, s => { OT.z('сеть', 'ящик ' + brI, s); if (s === 'svyaz') clearTimeout(t); if (s === 'svyaz' && rol === my && my === 'h') mayakSlat(); if (s === 'svyaz' && rol === my && my === 'g' && !K && O.mayak) { gSv = true; if (mayak === -2) { mayak = 0; gProb = 1; } if (mayak === 0) { clearTimeout(mayT); mayT = setTimeout(netMayaka, O.mayak.zhdu_s * 1000); } } if (s === 'svyaz' && ozhilZhdet && rol === my) { ozhilZhdet = false; sv.poslat({ t: 'ozhil', ot: moj, komu: rol === 'h' ? gost : undefined }); if (igra) otchet(true); } if (rol === my && !K) ekran(); }, rol === 'h' && O.mayak ? { t: hT(), m: { t: 'mayak', net: 1, ot: moj } } : null);
  }
  // Поля «Вдвоём» (polya_vdvoem.json, адрес ?polya=1 — по кругу без повторов, ?polya=<ключ> — одно поле): поле выбирает хозяин и шлёт ключ в «старте» и «состоянии» (pl); правила боя те же
  const DZ = D.svob && D.svob.duel_zakonov, KOL = DZ && DZ.koloda ? sozdatKolodu({ Z: () => DZ }, { mem: localStorage, klyuch: 'neon_koloda' + PROF, chas: () => Date.now() }) : null; let kzK = null; const kzDa = () => !!KOL && zkK.includes('sv_koloda'); /* «Колода законов дуэли» (koloda.js): kzK = [карта, сколько дуэлей ей осталось]; хозяин шлёт её в «старте» и при возврате (kz), карта у обоих одна */
  const SCH = sozdatSchet({}, { mem: localStorage, klyuch: 'neon_schet' + PROF, do_pobed: O.reshayushchaya && O.reshayushchaya.do_pobed }), PCH = sozdatPochtu({}, { mem: localStorage, klyuch: 'neon_pochta' + PROF, chas: () => Date.now() }); let drugId = ''; const setStroka = () => { const R = O.reshayushchaya, q = R && drugId ? SCH.set(drugId) : null, v = q ? SCH.vzyat(drugId) : null; if (!q) return ''; const n = Math.max(1, R.do_pobed | 0), t = k => '●'.repeat(Math.min(k, n)) + '○'.repeat(Math.max(0, n - k)); return `<br><span class="setp">${TX(q.zakryt === 1 ? 'set_tvoj' : q.zakryt === 2 ? 'set_druga' : 'set', { a: t(q.s[0]), b: t(q.s[1]) })}</span>${v ? `<br><small class="vsego">${TX('vsego', { a: v[0], b: v[1] })}</small>` : ''}`; }; /* сет пары на итоге («Решающая зовёт», АРИЗ design/neon_svobodno/reshayushchaya_2212/ariz_reshayushchaya_2212.md): ● победа в сете, ○ пусто; закрытый сет — чей; ниже мелко счёт за всё время */ /* счёт с этим другом за всё время (schet.js): дом-галактика пишет его у звезды друга */
  let zkK = []; const zkProv = z => Array.isArray(z) ? z.filter(k => D.opyty.some(o => o.k === k && o.vdvoem)).slice(0, 16) : []; /* zk — галочки правил и законов хозяина (opyty с меткой vdvoem): идут другу в «старте», правило у обоих одно */ let plK = '', plSem = 0; let msK = 0; /* «Месть» вдвоём: сторона (1 хозяин, 2 друг), проигравшая прошлую партию; хозяин шлёт её в «старте» (ms), у обоих она одна */ const plSp = () => svR && D.polya_vdvoem ? D.polya_vdvoem.spisok : [], plNajti = k => plSp().find(p => p.k === k) || null;
  const plVybrat = s => { const q = new URLSearchParams(location.search).get('polya'), sp = plSp(); if (!q || q === '0' || !sp.length) return ''; if (plNajti(q)) return q; plSem = plSem || (s >>> 0) || 1; return sp[(plSem + schet[0] + schet[1]) % sp.length].k; };
  // «Решающая зовёт», шаг 3 — печать первого залпа (АРИЗ design/neon_svobodno/reshayushchaya_2212/ariz_reshayushchaya_2212.md).
  // Память: по номеру друга { semya, pl, sv, zk, kz — поле последней партии пары; zal — мой запечатанный залп: [{ ix, iy — моя планета, x, y — точка, c — своя планета-цель, rb — веер }] в моём виде поля }.
  // Поля для двоих зеркальны точкой, поэтому залп хранится местами, а не номерами планет: кем бы я ни вошёл в решающую, хозяином или другом, моя сторона внизу.
  const PCK = 'neon_pechat' + PROF, pcCh = () => { try { const q = JSON.parse(localStorage.getItem(PCK) || 'null'); return q && typeof q === 'object' ? q : {}; } catch (_) { return {}; } }, pcPis = q => { try { localStorage.setItem(PCK, JSON.stringify(q)); } catch (_) {} };
  const RSH = () => O.reshayushchaya && O.reshayushchaya.pechat ? O.reshayushchaya : null, setIdet = id => { const q = id ? SCH.setOtkrytyj(id) : [0, 0]; return q[0] + q[1] > 0; }; // сет открыт и в нём уже играли — есть что решать
  const pcPole = id => { const q = RSH() && setIdet(id) ? pcCh()[id] : null; return q && Number.isInteger(q.semya) ? q : null; }, pcZal = (id, semya) => { const q = pcPole(id); const zal = q && Array.isArray(q.zal) && (semya == null || q.semya === semya) ? q.zal.filter(h => h && [h.ix, h.iy, h.x, h.y].every(Number.isFinite)) : []; return zal.length ? zal : null; }; /* битая запись залпа не летит и кадр не роняет */
  const pePrivet = () => { if (!RSH()) return {}; const ids = Object.keys(pcCh()).filter(id => pcZal(id)); return ids.length ? { pe: ids.slice(0, 8) } : {}; }; // друг говорит хозяину, с кем у него лежит печать: хозяин ставит поле решающей
  const pechKnopka = () => { const id = SCH.posl(); if (!pcPole(id)) return ''; const st = SCH.setOtkrytyj(id); return `<button class="vtor" data-m="d_pechat" data-id="${id.replace(/[^\w-]/g, '')}">${TX(pcZal(id) ? 'zapechatana' : 'pechat', { a: st[0], b: st[1] })}</button>`; }; // сет с последним соперником открыт — можно положить печать
  const pcPolePis = () => { if (!RSH() || !drugId) return; const q = pcCh(); q[drugId] = { semya: z, pl: plK, sv: svR ? 1 : 0, zk: zkK, kz: kzK }; pcPis(q); }; // поле этой партии — поле решающей
  let pechId = '', pechZal = [], pechT = 0, pechOgon = null, gostPe = false;
  function pechNachat(id) { const q = pcPole(id); if (!q || rol) return false; pechId = id; pechZal = []; rol = 'p'; igra = false; svR = !!q.sv; zkK = zkProv(q.zk); kzK = Array.isArray(q.kz) ? q.kz : null; msK = 0; start0(q.semya, q.pl || ''); zaderzhatNazad(); $('podskazka').textContent = TX('pechat_podsk'); OT.z('вдвоём', 'печать', 'поле ' + q.semya); return true; }
  function pechVyjti() { clearTimeout(pechT); pechT = 0; pechId = ''; rol = ''; V = K = Kc = null; document.body.classList.remove('onl'); $('podskazka').textContent = ''; c.novaya(); c.menu('dom'); }
  function pechHod(S, iz, v, tk) { const d = S.doma[iz], cl = tk ? tk.cel : v, cd = cl >= 0 && S.doma[cl] ? S.doma[cl] : null; if (!d || d.vlad !== 1 || pechZal.length >= RSH().planet_max) return 0; pechZal.push({ ix: d.x, iy: d.y, x: tk ? tk.x : cd.x, y: tk ? tk.y : cd.y, c: cd ? [cd.x, cd.y] : null, rb: tk && tk.rb != null ? tk.rb : -1 });
    if (!pechT) pechT = setTimeout(pechGotovo, 60); /* залп с нескольких планет — несколько ходов одного жеста: ждём их все */ return dolya(S, iz); }
  async function pechGotovo() { const id = pechId, q = pcCh(), st = SCH.setOtkrytyj(id); if (q[id]) { q[id].zal = pechZal; pcPis(q); } OT.z('вдвоём', 'печать', 'запечатано планет ' + pechZal.length); pechVyjti();
    const url = DR.ssylka() + '&zov=1', t = TX('zapechatana', { a: st[0], b: st[1] }); window.__onlajn.pechat = { t, url }; try { await navigator.share({ title: TX('neon'), text: t, url }); } catch (o) { if (!o || o.name !== 'AbortError') try { await navigator.clipboard.writeText(t + ' ' + url); } catch (_) {} } } // повод другу — два числа и факт; свои слова человек пишет сам
  function pechOgonShag() { if (pechZhdu && rol === 'g') { if (tik > RSHokno()) pechZhdu = null; else if (performance.now() - pechZhduT > RSH().povtor_ms) { pechZhduT = performance.now(); shliVezde({ t: 'pe', ot: moj }); } } /* ответ хозяина не пришёл — повторяю слово; окно прошло — печать ждёт другой встречи */ const zal = pechOgon; if (!zal || !igra || !znaet || itog) return; pechOgon = null; const mesto = (x, y, moya) => { let b = null, L = 0.6; for (const d of V.doma) if (!moya || d.vlad === 1) { const l = Math.hypot(d.x - x, d.y - y); if (l < L) { L = l; b = d; } } return b; }; let n = 0;
    for (const h of zal) { const d = mesto(h.ix, h.iy, true), cd = h.c ? mesto(h.c[0], h.c[1], false) : null; if (d) n += ON.poslat(V, P, d.id, P.svob ? -1 : cd ? cd.id : -1, false, P.svob ? { x: h.x, y: h.y, cel: cd && cd.vlad === 1 ? cd.id : -1, rb: h.rb >= 0 ? h.rb : undefined } : null) ? 1 : 0; }
    const q = pcCh(); if (q[drugId]) { delete q[drugId].zal; pcPis(q); } OT.z('вдвоём', 'печать', 'залп ушёл с планет ' + n); pechLetel = n; }
  let pechLetel = 0, pechZhdu = null, pechZhduT = 0, pechOtv = false; const RSHokno = () => (RSH() && RSH().okno_taktov) || 0;
  function start(semya, pl = '') { igra = true; start0(semya, pl); }
  function start0(semya, pl = '') { // новая партия у обоих (igra ставит start; печать зовёт start0 сама — поле стоит, партии нет): одни и те же числа, расклад по semya
    ushel = false; propalT = 0; pechLetel = 0; pechOgon = pechZhdu = null; pechOtv = false; if (rol !== 'p' && !schet[0] && !schet[1]) vechVzyat(); z = semya; tc = tik = 0; chuzhP = null; vvod = {}; chuzhK = -1; gryaz = false; nakop = 0; zhivT = 0; znaet = false; itog = itogK = 0; fin = null; konecT = 0; poslK = 0; poslT = 0;
    chasy = []; snimki = {}; sled = {}; prinyato = { 1: 0, 2: 0 }; ya = on = false; slyshal = performance.now(); vidal = new Set(); zametka = '';
    plK = pl && plNajti(pl) ? pl : ''; c.novaya({ semya, ur: 0, zakon: '', stol: '', ...(kzK ? { kz: kzK[0] } : {}), pole: plK ? plNajti(plK) : null, onlajn: { ...Object.fromEntries(O.vkl.map(k => [k, true])), ...(svR ? { svob: true, ...Object.fromEntries(zkK.map(k => [k, true])) } : {}) } }); P = c.P();
    V = c.S(); V.botT = 1e12; if ((msK === 1 || msK === 2) && P.svob && P.svob.mest && P.svob.mest.vkl) V.mest = { kto: msK }; else delete V.mest; V.rs = V.rs0 = semya >>> 0; rng(V); Kc = klon(V); K = klon(V); SV.sbros(); dozhd = []; V.poslano = V.kasaniy = V.zahvatov = 0; vid([]);
    document.body.classList.add('onl'); c.menu(''); tekst(''); $('podskazka').textContent = schet[0] + schet[1] ? '' : TX('start');
    if (rol === 'p') return; OT.z('вдвоём', 'партия', rol === 'h' ? 'я хозяин' : 'я друг', 'код ' + kod, 'расклад ' + semya);
    if (rol === 'g') otchet(true); zapomnit(); zaderzhatNazad();
  }
  function vosstanovit(m) { // вернулся после вылета: друг прислал точно известное поле, ходы после него и свой такт
    vozvrat = false; if (rol === 'h') gost = m.ot; svR = !!m.sv; zkK = zkProv(m.zk); msK = 0; kzK = kzDa() ? KOL.prinyat(kod, m.kz) : null; start(m.semya, m.pl || ''); /* месть вернувшегося лежит в присланном поле */
    Kc = rng(m.s); Kc.sob = []; SV.sbros(); dozhd = []; tc = m.tc; sled[tc] = otp(Kc); vvod = {}; for (const [T, kto, iz, v, t] of m.vv) (vvod[T] = vvod[T] || []).push([kto, iz, v, t]);
    K = klon(Kc); tik = tc; vpered(K, Math.max(0, m.k - tc), null); chuzhK = m.k; znaet = true; schet = [m.schet[1], m.schet[0]]; V.poslano = 1; V.sob.length = 0; vid([]);
    $('podskazka').textContent = TX('vernulsya'); OT.z('вдвоём', 'вернулся в партию', 'т' + tc, 'друг на т' + m.k);
  }
  function zaderzhatNazad() { // Андроид: жест «назад» с края экрана не закрывает партию, а открывает паузу (запись в истории ставится по касанию)
    if (nazadT || !rol) return; try { history.pushState({ neon: 1 }, ''); nazadT = 1; } catch (_) {} }
  function vid(sob) { // что видит игрок: поле «сейчас»; у друга повёрнуто на пол-оборота, свои и чужие поменялись цветами
    const g = rol === 'g', f = g ? sw : v => v, m = g ? -1 : 1;
    for (const k in K) if (!['doma', 'voiny', 'uzly', 'sob', 'r', 'rs', 'itog', 'poslano', 'poslT', 'kasaniy', 'zahvatov', 'kamni', 'portaly', 'zerkala', 'veter'].includes(k)) V[k] = K[k];
    if (K.zerkala) V.zerkala = K.zerkala.map(z => g ? { ...z, s: -z.s, y0: -z.y1, y1: -z.y0 } : z); V.gost = g; /* вид друга: стороны поменяны — закон одной стороны (tolko) экран сверяет через 3 − сторона */ // зеркала краёв у друга повёрнуты вместе с полем
    if ('veter' in K) V.veter = g && P.svob && K.veter ? -K.veter : K.veter; // свободный выстрел: у друга ветер дует в повёрнутую сторону, луч прицела честен
    for (const n of ['kamni', 'portaly']) if (K[n]) { V[n] = V[n] || []; V[n].length = K[n].length; K[n].forEach((a, i) => Object.assign(V[n][i] || (V[n][i] = {}), a, n === 'kamni' ? { cx: m * a.cx, cy: m * a.cy, f: g && a.R ? a.f + Math.PI : a.f, vx: m * (a.vx || 0), vy: m * (a.vy || 0), kto: f(a.kto || 0), shram: f(a.shram || 0), do: a.do, mest: a.mest } : { x: m * a.x, y: m * a.y })); } // свои объекты V: на них держится картинка
    V.itog = f(itog); V.doma = K.doma.map((a, i) => Object.assign(V.doma[i] || {}, a, { x: m * a.x, y: m * a.y, vlad: f(a.vlad), plan: a.plan ? { ...a.plan, x: m * a.plan.x, y: m * a.plan.y, vl: f(a.plan.vl) } : null, kor: a.kor ? { ...a.kor, x0: m * a.kor.x0, y0: m * a.kor.y0, tx: m * a.kor.tx, ty: m * a.kor.ty } : null, ...(a.por ? { por: g ? [0, a.por[2], a.por[1]] : a.por } : {}) /* «Порох» по сторонам (chej:svoi): у друга стороны поменяны */, ...(g && a.tip === 'zvezda' ? { q: -a.q } : {}) /* «Сверхновая»: заряд + — сторона 1; у друга стороны поменяны, знак заряда тоже */ })); // plan — приказ, ждущий зарядки: у друга его нить в повёрнутых координатах; kor — открытый коридор залпа, тоже повёрнут
    V.voiny = K.voiny.map(w => w.sv ? { ...w, vlad: f(w.vlad), x: m * w.x, y: m * w.y, ux: m * w.ux, uy: m * w.uy } : { ...w, vlad: f(w.vlad), x: m * w.x, y: m * w.y }); V.uzly = K.uzly.map(u => ({ id: u.id, x: m * u.x, y: m * u.y, kto: g ? [null, u.kto[2], u.kto[1]] : u.kto }));
    for (const e of sob) { const q = { ...e }; if (g) { for (const k of ['vlad', 'kto', 'byl']) if (k in q) q[k] = sw(q[k]); if (q.x != null) { q.x = -q.x; q.y = -q.y; } if (q.x2 != null) { q.x2 = -q.x2; q.y2 = -q.y2; } if (q.tip === 'sshibka') { q.a = e.b; q.b = e.a; } if (q.tip === 'sverhnovaya') { q.ux = -q.ux; q.uy = -q.uy; } if (q.tip.startsWith('sn_') && q.q != null) q.q = -q.q; /* «Сверхновая»: струя взрыва и заряд — в повёрнутом поле друга */ } if (q.tip === 'zahvat' && q.vlad === 1) V.zahvatov++; if (q.tip === 'otbito' && q.kto === 1) V.zahvatov--; V.sob.push(q); }
  }
  function hody(S, T) { // ходы такта T: сперва хозяина, потом друга, каждый в своём порядке — у обоих одинаково
    const h = vvod[T]; if (!h) return; for (const kto of [1, 2]) for (const [k, iz, v, t] of h) if (k === kto && S.doma[iz] && S.doma[iz].vlad === kto && c.poslat(S, P, iz, v, false, t ? { x: t[0], y: t[1], cel: t[2], rb: t[3] == null || t[3] < 0 ? undefined : t[3] } : null) && S === Kc) prinyato[kto]++; // t — точка свободного выстрела [x, y, cel] на поле хозяина
  }
  function vpered(S, n, sob) { // поле «сейчас» на n тактов вперёд; конец здесь не объявляется — только по точно известному полю
    for (let j = 0; j < n; j++) { const T = ++tik; hody(S, T); c.shag(S, P, DT); if (sob) for (const e of S.sob) if (e.tip !== 'konec') { e._T = T; sob.push(e); } S.sob.length = 0; if (S.itog) S.itog = 0; }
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
    const t = performance.now(); if (!sejchas && tik - poslK < O.paket_tikov && t - poslT < 300) return;
    const m = { t: rol, ot: moj, z, k: tik }; if (rol === 'g' && t - pingT > 1000) { pingT = t; m.p = t; } if (rol === 'h' && pingE) { m.e = pingE; pingE = 0; }
    shli(m); poslK = tik; poslT = t;
  }
  function pismo(m) {
    if (m.t === 'mayak') { if (rol !== 'g' || K || !O.mayak) return; const zhiv = !m.net && Math.abs(Date.now() - m.tm) < O.mayak.zhiv_min * 60000; /* маяк хозяина: игра с этим кодом есть (или её уже нет) */
      if (zhiv) { if (mayak !== 1) { clearTimeout(mayT); mayak = 1; ekran(); } } else if (mayak === 0) { clearTimeout(mayT); netMayaka(); } else if (mayak === 1) { mayak = -1; ekran(); } return; }
    if (m.ot === moj || (rol === 'h' && gost && m.ot !== gost) || (rol === 'g' && m.komu && m.komu !== moj)) return;
    const t = performance.now(); if (m.t === 'ozhil') propalT = 0; if (!propalT || t - propalT > O.propal_s * 1000) slyshal = t; /* письма такта, ушедшие до «пропал», приходят позже него и паузу не снимают */
    if (m.t === 'rtc') { if (pr) pr.pismo(m); return; } // знакомство для прямой связи
    if (m.t === 'privet' && m.v && igra && !itog && K && (rol === 'g' || m.ot === gost)) { // друг вернулся после вылета: шлём ему поле
      const vv = []; for (const T in vvod) if (+T > tc) for (const [kto, iz, v, t] of vvod[T]) vv.push(t ? [+T, kto, iz, v, t] : [+T, kto, iz, v]);
      rtcN = 0; rtcT = 0; sv.poslat({ t: 'sost', ot: moj, komu: m.ot, semya: z, s: snimok(), tc, k: tik, vv, schet, ver: D.versiya, ...(svR ? { sv: 1 } : {}), ...(plK ? { pl: plK } : {}), ...(zkK.length ? { zk: zkK } : {}), ...(kzK ? { kz: kzK } : {}) }); return; }
    if (m.t === 'sost' && m.komu === moj && vozvrat) { if (m.ver !== D.versiya) { stat = TX('versiya'); OT.z('ОШИБКА', 'версия друга ' + m.ver); } vosstanovit(m); return; }
    if (m.t === 'otlov?') { shli({ t: 'otlov', ot: moj, L: OT.spisok().slice(-D.otlov.v_otchet), ih: Date.now(), e: m.e }); return; } // друг собирает отчёт об ошибке: шлём ему свой журнал
    if (m.t === 'otlov' && zhdetOtlov) { zhdetOtlov({ L: m.L, sdvig: m.ih - (m.e + Date.now()) / 2 }); return; }
    if (m.t === 'ozhil') { OT.z(MZ.set, MZ.drug_razvernul); if (pr) pr.zakryt(); rtcN = 0; rtcT = 0; if (igra) otchet(true); return; } // его прямая дорога умерла в фоне: наша тоже уже никуда не ведёт
    if (m.t === 'pricel') { if (igra && m.z === z) { const g = rol === 'g' ? -1 : 1, q = m.p; chuzhP = q ? { ist: q[0], cel: q[1], x: g * q[2], y: g * q[3], rb: q[4], s: q[5], t } : null; } return; } // прицел друга: точка на поле хозяина, у друга повёрнута
    if (m.t === 'smajl') { if (O.smajly.spisok.includes(m.e)) smajl(m.e, false); return; }
    if (rol === 'h' && m.t === 'privet' && !igra && !gost && !m.v && m.ver && m.ver !== D.versiya) { // версии разошлись: старшая не начинает, младшая обновляется сама и входит снова
      OT.z(MZ.vd, MZ.versiya + ' ' + m.ver, MZ.moya + ' ' + D.versiya); if (m.ver > D.versiya) { sv.poslat({ t: 'obnovlyayus', ot: moj, komu: m.ot }); obnovitsya(); } else { sv.poslat({ t: 'staraya', ot: moj, komu: m.ot, ver: D.versiya }); if (!zametka) { zametka = TX('drug_obnovlyaet'); ekran(); } } return; }
    if (rol === 'g' && !igra && m.komu === moj && (m.t === 'staraya' && m.ver > D.versiya || m.t === 'obnovlyayus')) { if (m.t === 'staraya') obnovitsya(); else if (!zametka) { zametka = TX('drug_obnovlyaet'); ekran(); } return; }
    if (m.t === 'propal') { OT.z('друг', 'свернул или закрыл игру'); propalT = t; slyshal = t - O.zhdat_s * 1000 - 1; return; } // друг свернул или закрыл игру: пауза сразу
    if (m.ya && (m.t === 'privet' || m.t === 'start')) { DR.dobavit(m.ya); drugId = String(m.ya.id || ''); if (m.t === 'privet' && rol === 'h' && !igra && !gost) gostPe = Array.isArray(m.pe) && m.pe.includes(DR.ya().id); /* только первый «привет» встречи: повторный не делает реванш решающей */ } // сыграли вдвоём — уже друзья
    if (rol === 'h' && m.t === 'pe' && m.ot === gost) { if (igra && !pechOtv && !pechLetel && tik < RSHokno() && pcZal(drugId, z)) { pechOgon = pcZal(drugId, z); pechOtv = true; } if (igra && pechOtv) shliVezde({ t: 'pe', ot: moj, komu: gost }); /* друг повторяет слово, пока не услышит ответ: отвечаю каждый раз */ return; } // у друга тоже печать: мой запечатанный залп летит, другу — ответ
    if (rol === 'g' && m.t === 'pe' && m.komu === moj) { if (igra && pechZhdu) { pechOgon = pechZhdu; pechZhdu = null; } return; }
    if (rol === 'h' && m.t === 'st' && m.ot === gost && O.reshayushchaya && drugId && Array.isArray(m.st)) { const moy = SCH.setOtkrytyj(drugId), ego = [m.st[1] | 0, m.st[0] | 0]; if (ego[0] + ego[1] > moy[0] + moy[1]) SCH.setPostavit(drugId, ego); return; } // друг помнит сет длиннее моего — беру его зеркалом
    if (rol === 'h' && m.t === 'privet' && !igra && !gost) { gost = m.ot; const s = nachat(m.p); start(s, plK); }
    else if (rol === 'h' && m.t === 'privet' && igra && m.ot === gost && !znaet) sv.poslat({ t: 'start', ot: moj, komu: gost, semya: z, ver: D.versiya, e: m.p, ya: DR.ya(), sch: schet, ...(O.reshayushchaya && drugId ? { st: SCH.setOtkrytyj(drugId) } : {}), ...(svR ? { sv: 1 } : {}), ...(plK ? { pl: plK } : {}), ...(zkK.length ? { zk: zkK } : {}), ...(msK ? { ms: msK } : {}), ...(kzK ? { kz: kzK } : {}), ...(pcZal(drugId, z) ? { pe: 1 } : {}) });
    // повтор «старта» той же партии (хозяин отвечает на каждый «привет») партию друга не обнуляет
    else if (rol === 'g' && m.t === 'start' && m.komu === moj && !(igra && m.semya === z)) { if (m.ver !== D.versiya) { stat = TX('versiya'); OT.z('ОШИБКА', 'версия друга ' + m.ver); } if (m.e) rtt = t - m.e; svR = !!m.sv; zkK = zkProv(m.zk); msK = m.ms === 1 || m.ms === 2 ? m.ms : 0; kzK = kzDa() ? KOL.prinyat(kod, m.kz) : null; if (Array.isArray(m.sch)) schet = [m.sch[1] | 0, m.sch[0] | 0]; if (O.reshayushchaya && Array.isArray(m.st) && drugId) { const moy = SCH.setOtkrytyj(drugId), ego = [m.st[1] | 0, m.st[0] | 0]; if (moy[0] + moy[1] > ego[0] + ego[1]) shli({ t: 'st', ot: moj, st: moy }); else SCH.setPostavit(drugId, ego); } /* сет пары один на двоих: правда — тот, в котором сыграно больше партий (телефон с пустой памятью не стирает сет друга); при равенстве — сет хозяина зеркалом */ /* счёт вечера у друга — зеркало счёта хозяина: после «Позвать снова» он не расходится */ start(m.semya, m.pl || ''); pechZhdu = m.pe ? pcZal(drugId, m.semya) : null; pechZhduT = performance.now(); if (pechZhdu) shliVezde({ t: 'pe', ot: moj }); /* печать у обоих: говорю хозяину; мой залп полетит, когда хозяин ответит тем же словом — потерянное письмо не даёт залп одному */ }
    else if ((m.t === 'h' || m.t === 'g') && m.t !== rol && igra && m.z === z) {
      znaet = true; if (m.k > chuzhK) chuzhK = m.k;
      if (m.n && vidal.has(m.n)) m.c = null; else if (m.n) vidal.add(m.n);
      for (const [T0, iz, v, tk] of m.c || []) { const T = Math.max(T0, tc + 1); (vvod[T] = vvod[T] || []).push([rol === 'h' ? 2 : 1, iz, v, tk]); if (T <= tik) gryaz = true; OT.z('ход друга', iz + '→' + v, 'т' + T0, T0 < T ? 'сдвинут на т' + T : '', 'у меня т' + tik); }
      if (rol === 'h' && m.p) pingE = m.p;
      if (rol === 'g') { if (m.e) { rtt = t - m.e; rtty = [...rtty.slice(-9), rtt]; } chasy = [...chasy.filter(q => t - q[0] < 3000), [t, m.k * DT * 1000 - t]]; if (m.s) snimki[m.sk] = m.s; if (m.i) fin = { i: m.i, k: m.sk, s: m.s }; }
    }
    if (m.t === 'esche') { on = true; const e = $('ktext').querySelector('.drzh'); if (e) e.textContent = TX('hochet_revansh'); if (rol === 'h' && !igra && K && !ushel) novaya(); } /* реванш в одно касание: начать может любой из двух — друг коснулся, хозяин начинает сразу */
    if (m.t === 'kz' && rol === 'h' && KOL && !igra && itog === 1 && m.ot === gost) { KOL.smenit(kod); OT.z('вдвоём', 'друг меняет закон'); } /* просьбу принимаем только от друга, проигравшего прошлую дуэль */
    if (m.t === 'ushel' && K) OT.z('друг', 'вышел');
    if (m.t === 'ushel' && K && !ushel) bezDruga(TX('vyshel_pobeda')); /* письмо идёт двумя дорогами: второе строку не дописывает */
  }
  function bezDruga(t) { // друг ушёл или пропал: партия встаёт, победа у оставшегося; после конца — только надпись
    ushel = true; if (!igra) { on = false; const e = $('ktext').querySelector('.drzh'); if (e) e.textContent = TX('vyshel'); $('esche').textContent = TX('pozvat_snova'); return; }
    igra = false; itog = rol === 'h' ? 1 : 2; itogK = tik; const S = c.S(); S.itog = 1; ON.konec(S); $('esche').textContent = TX('pozvat_snova'); $('ktext').insertAdjacentHTML('afterbegin', t + '<br>'); tekst(''); }
  const nachat = e => { if (!schet[0] && !schet[1]) vechVzyat(); /* счёт вечера берём до письма «старт»: он едет в нём другу */ const pp = pcPole(drugId), resh = pp && (gostPe || !!pp.zal) ? pp : null /* решающая: у кого-то из пары лежит печать — играем на поле последней партии пары */, s = resh ? resh.semya : (crypto.getRandomValues(new Uint32Array(1))[0] % 1e9) | 0; gostPe = false; svR = resh ? !!resh.sv : !!(c.svob && c.svob()); zkK = resh ? zkProv(resh.zk) : svR && c.zakonySv ? zkProv(c.zakonySv()) : []; msK = svR && zkK.includes('sv_mest') && (itog === 1 || itog === 2) ? 3 - itog : 0; kzK = resh ? (Array.isArray(resh.kz) ? resh.kz : null) : kzDa() ? KOL.hod(kod, s) : null; sv.poslat({ t: 'start', ot: moj, komu: gost, semya: s, ver: D.versiya, e, ya: DR.ya(), sch: schet, ...(O.reshayushchaya && drugId ? { st: SCH.setOtkrytyj(drugId) } : {}), ...(svR ? { sv: 1 } : {}), ...((plK = resh ? resh.pl || '' : plVybrat(s)) ? { pl: plK } : {}), ...(zkK.length ? { zk: zkK } : {}), ...(msK ? { ms: msK } : {}), ...(kzK ? { kz: kzK } : {}), ...(pcZal(drugId, s) ? { pe: 1 } : {}) }); return s; };
  function novaya() { const s = nachat(); start(s, plK); }
  function obyavit() { // конец партии: у обоих одно и то же точно известное поле на такте itogK
    OT.z('вдвоём', 'конец', itog === svoj() ? 'я победил' : 'друг победил', 'т' + itogK); K = Kc; tik = tc = itogK; sled[tik] = otp(Kc); V.sob.length = 0; vid([{ tip: 'konec', kto: itog }]);
  }

  function shagPartii(dtR) {
    const t = performance.now();
    if (igra && t - zapT > 5000) { zapT = t; zapomnit(); }
    if (pr && rol === 'h' && znaet && !pr.otkryt() && rtcN < O.pryamo.popytok && t - rtcT > O.pryamo.zhdat_s * 1000) { rtcT = t; rtcN++; pr.pozvat(); } // хозяин зовёт напрямую; не вышло — ещё раз, потом остаёмся на ящике
    if (itog && rol === 'h' && Kc.itog && sv && t - konecT > 1000) { konecT = t; shli({ t: 'h', ot: moj, z, k: tik, s: snimok(), sk: itogK, i: itog }); } // конец повторяем: ящик может потерять письмо
    if (!igra || itog) return V; pechOgonShag();
    if (rol === 'g' && fin) { Kc = rng(fin.s); Kc.sob = []; itog = fin.i; itogK = fin.k; obyavit(); return V; }
    const tc0 = tc; kcSob = []; podtverdit(); if (rol === 'g') sverit();
    if (itog) { obyavit(); return V; }
    if (gryaz) { gryaz = false; otkatov++; const do_ = tik, pere = kcSob.slice(); K = klon(Kc); tik = tc; vpered(K, do_ - tc, pere); for (const e of SV.otkat(tc0, pere, tik)) { dozhd.push(e); OT.z('вдвоём', 'пересчёт', 'захват показан поздно', 'планета ' + e.dom, 'цвет ' + e.vlad, 'т' + e._T, 'у меня т' + tik); } } // ход друга пришёл в прошлое: пересчёт от точно известного поля; захваты, что пересчёт добавил или отменил, игрок видит (sverka)
    nakop = Math.min(nakop + dtR, 0.5); let n = Math.floor(nakop / DT); nakop -= n * DT;
    if (rol === 'g' && chasy.length) { // друг держит такт хозяина: его такт сейчас ≈ последнее письмо + полдороги
      const cel = (Math.max(...chasy.map(q => q[1])) + t + (rtty.length ? Math.min(...rtty) : rtt) / 2) / (DT * 1000), r = cel - tik;
      if (r > 30) n = Math.round(r); else if (r > 2) n++; else if (r < -2 && n) n--; }
    const zhdu = !znaet || t - slyshal > O.zhdat_s * 1000 || tik - tc >= OKNO;
    const net = znaet && t - slyshal > O.zhdat_s * 1000;
    if (zhdu !== zhdal) { zhdal = zhdu; OT.z('вдвоём', zhdu ? (net ? 'друг молчит — пауза' : !znaet ? 'жду друга' : 'друг отстал — жду') : 'идём дальше', 'т' + tik, 'известно до т' + tc); }
    if (t - statT > D.otlov.svyaz_s * 1000) { statT = t; OT.z('связь', put, 'дорога ' + Math.round(rtt) + ' мс', 'т' + tik + '/' + tc + '/' + chuzhK, 'откатов ' + otkatov, 'писем ' + putN.pryamo + '/' + putN.yashik); }
    tekst(!znaet ? TX('podklyuchaetsya') : net ? TX(t - slyshal > O.poterya_s * 1000 ? 'ne_vernulsya' : propalT && t - propalT < O.poterya_s * 1000 ? 'svernul' : 'vyletel') : zhdu ? TX('ne_na_svyazi') : stat, net && t - slyshal > O.poterya_s * 1000);
    n = Math.max(0, Math.min(n, tc + OKNO - tik)); if (zhdu) n = 0; // друг молчит или вылетел — пауза
    const sob = []; vpered(K, n, sob); const pok = SV.shag(sob, tik); for (const e of pok) if (e.tip === 'otbito') OT.z('вдвоём', 'пересчёт', 'отбито', 'планета ' + e.dom, 'брал цвет ' + e.kto, 'у меня т' + tik); otchet(); V.sob.length = 0; vid(dozhd.concat(pok)); dozhd = []; return V;
  }

  const k5 = (zn, kl) => `<label class="k5${kl ? ' ' + kl : ''}"><input id="dkod" inputmode="numeric" pattern="[0-9]*" maxlength="5" autocomplete="off" aria-label="${TX('kod')}" value="${kl === 'net' ? '' : zn}">${[0, 1, 2, 3, 4].map(i => `<i class="${zn[i] ? 'est' : ''}${i === (kl === 'net' ? 0 : zn.length) ? ' tek' : ''}">${zn[i] || ''}</i>`).join('')}</label>`; /* блок 5, 5.5: пять ячеек над одним настоящим полем ввода */
  function ekran(v = rol) { // экраны в окне меню: позвать, войти по коду, ждать
    const e = $('menu'), ssyl = ssylka();
    if (vozvrat) v = 'v'; const sost = zametka ? `<span class="pulse">${zametka}</span>` : (sv && sv.gotov() ? TX(v === 'h' ? 'zhdem' : 'svyaz_est') : TX('podklyuchayus'));
    const html = v === 'h' ? `<h1>${TX('zagolovok')}</h1><p>${TX('kod_igry')}</p><p class="kod">${kod}</p><button class="gl" data-m="d_slat">${TX('otpravit')}</button><p class="tih" id="dsost">${sost}</p><p class="tih">${ssyl}</p><button class="vtor" data-m="d_otmena">${TX('otmena')}</button>`
      : v === 'g' ? `<h1>${TX('zagolovok')}</h1>${k5(kod, zametka ? '' : mayak === 1 ? 'da' : mayak === -1 ? 'net' : mayak === -2 ? '' : 'ishu')}<p class="tih${mayak === -1 && !zametka ? ' netigry' : ''}" id="dsost">${zametka ? sost : mayak === 1 ? TX(nenajden ? 'ne_otvechaet' : 'najdena') : mayak === -1 ? TX('net_igry') : mayak === -2 ? TX('net_svyazi') : sost}</p><button class="vtor" data-m="d_otmena">${TX('otmena')}</button>` /* 5.5 и 5.6: код в пяти ячейках отвечает сам: огонь бежит (ищу), горит ровно (игра найдена), качается и пустеет (игры нет) */
      : v === 'v' ? `<h1>${TX('zagolovok')}</h1><p>${TX('vozvrashchayus')} ${kod}</p><p class="tih">${nenajden && !zametka ? TX('ne_v_igre') : sost}</p><button class="vtor" data-m="d_otmena">${TX('otmena')}</button>`
      : `<h1>${TX('zagolovok')}</h1><p>${TX('drug_otkroet')}</p><button class="gl" data-m="d_pozvat">${TX('pozvat')}</button>${pechKnopka()}<h1 style="font-size:22px;margin:6px 0 0">${TX('druzya')}</h1>${DR.html()}<div class="kodblok otkr"><p class="tih">${TX('prislal_kod')}</p>${k5('', '')}</div><p class="tih" id="dsoob"></p><button class="vtor nazad" data-m="d_otmena">${TX('nazad')}</button>`;
    if (c.vShtorke && c.vShtorke(html)) return; // большая карта: «Вдвоём» шторкой снизу поверх карты (эскиз 8)
    e.className = 'on dom drug'; e.innerHTML = html;
  }
  const ssylka = () => `${location.origin}${location.pathname}?drug=${kod}${brI ? '&b=' + brI : ''}`;
  function vyjti(skazat = true) { if (rol === 'p') { clearTimeout(pechT); pechT = 0; pechId = ''; $('podskazka').textContent = ''; } pechLetel = 0; pechOgon = pechZhdu = null; pechOtv = gostPe = false; zabyt(); zametka = ''; obnT = 0; vozvrat = false; clearTimeout(mayT); mayak = 0; if (sv) { if (skazat && K) shliVezde({ t: 'ushel', ot: moj }); mayakSlat(1); sv.zakryt(); } if (pr) pr.zakryt(); pr = null; put = 'yashik'; const byl = !!K; sv = null; rol = ''; igra = false; gost = ''; schet = [0, 0]; K = Kc = V = null; tekst(''); document.body.classList.remove('onl'); if (byl) c.novaya(); }
  function vernutsya(z0) { vyjti(false); rol = z0.rol; kod = z0.kod; vechVzyat(); moj = z0.moj; vozvrat = true; brFix = true; nenajden = false; soedinit(z0.b || 0); const t0 = performance.now(); ekran();
    const t = setInterval(() => { if (!vozvrat || !rol) return clearInterval(t); sv && sv.poslat({ t: 'privet', ot: moj, v: 1, ver: D.versiya, p: performance.now(), ya: DR.ya(), ...pePrivet() }); if (!nenajden && performance.now() - t0 > O.iskat_s * 1000) { nenajden = true; ekran(); } }, 800); }
  function voiti(k, b = null) { const z0 = zapis(); if (z0 && z0.kod === k && z0.rol === 'g') { vernutsya(z0); try { history.replaceState(null, '', location.pathname + location.search.replace(/[?&]drug=\d+/, '').replace(/^&/, '?')); } catch (_) {} return; }
    vyjti(false); rol = 'g'; kod = k; brFix = b != null; nenajden = false; mayak = 0; gProb = 0; gSv = false; soedinit(b || 0); const t0 = performance.now(); ekran(); try { history.replaceState(null, '', location.pathname + location.search.replace(/[?&]drug=\d+/, '').replace(/^&/, '?')); } catch (_) {} const t = setInterval(() => { if (rol !== 'g' || K || kod !== k) return clearInterval(t); sv && sv.poslat({ t: 'privet', ot: moj, ver: D.versiya, p: performance.now(), ya: DR.ya(), ...pePrivet() }); if (!O.mayak && mayak === 0 && O.net_igry_s && performance.now() - t0 > O.net_igry_s * 1000) { mayak = -1; ekran(); } if (!nenajden && performance.now() - t0 > O.iskat_s * 1000) { nenajden = true; ekran(); } }, 800); }

  function pozvat(k = '', b = null) { vyjti(false); rol = 'h'; kod = k || String(10000 + crypto.getRandomValues(new Uint32Array(1))[0] % 90000); brFix = b != null; soedinit(b || 0); ekran(); } // k, b — тот же код и ящик после обновления игры
  const OB = 'neon_obnov' + (new URLSearchParams(location.search).get('profil') || '');
  function obnovitsya() { // у друга версия новее: запоминаем, кто мы в этой игре, обновляемся и входим снова с тем же кодом
    if (obnT) return; if (obnBylo === D.versiya) { zametka = TX('obnovi_sam'); ekran(); return; } // уже обновлялись, а версия та же — сайт ещё не отдал новую: не крутим перезагрузки
    obnT = 1; zametka = TX('obnovlyayus'); ekran(); document.body.dataset.obnov = '1'; const nv = $('novver'); if (nv) nv.remove(); OT.z(MZ.vd, MZ.obnovlyayus); // плашка «Вышел Неон N» не спорит с автообновлением
    try { localStorage.setItem(OB, JSON.stringify({ rol, kod, b: brI, ot: D.versiya, t: Date.now() })); } catch (_) {} setTimeout(() => c.obnovit(), 400); }
  function posleObnov() { let z0 = null; try { z0 = JSON.parse(localStorage.getItem(OB) || 'null'); localStorage.removeItem(OB); } catch (_) {}
    if (!z0 || Date.now() - z0.t > O.obnov_s * 1000) return false; obnBylo = z0.ot; OT.z(MZ.vd, MZ.obnovilsya, z0.ot + '→' + D.versiya); if (z0.rol === 'h') pozvat(z0.kod, z0.b); else voiti(z0.kod, z0.b); return true; }
  function ozhit() { // развернул игру: телефон в фоне мог молча порвать обе дороги — строим их заново и сразу говорим другу
    if (!rol || !sv || document.hidden) return; OT.z(MZ.set, MZ.razvernul); brFix = true; ozhilZhdet = true; slyshal = performance.now(); rtcN = 0; rtcT = 0; soedinit(brI); }
  function smajl(e, moe) { // смайл всплывает над Ядром того, кто его послал
    const d = V && V.doma.find(q => q.tip === 'hq' && q.vlad === (moe ? 1 : 2)); if (!d || !c.vPx) return; const [x, y] = c.vPx(d.x, d.y), q = document.createElement('div');
    q.className = 'smajl' + (moe ? ' moe' : ' ego'); q.textContent = e; q.style.left = Math.max(40, Math.min(innerWidth - 40, x)) + 'px'; q.style.top = y + 'px'; q.style.animationDuration = O.smajly.zhit_s + 's'; document.body.appendChild(q); setTimeout(() => q.remove(), O.smajly.zhit_s * 1000); }
  const smR = document.createElement('div'); smR.id = 'smajly'; const kn = e => `<button data-e="${e}">${e}</button>`, pol = Math.ceil(O.smajly.spisok.length / 2); smR.innerHTML = `<span>${O.smajly.spisok.slice(0, pol).map(kn).join('')}</span><span>${O.smajly.spisok.slice(pol).map(kn).join('')}</span>`; document.body.appendChild(smR); // по краям внизу: между ними своё Ядро
  smR.addEventListener('pointerdown', e => { const b = e.target.closest('button'); e.preventDefault(); e.stopPropagation(); if (!b || !sv || !K) return; const t = performance.now(); if (t - smT < O.smajly.pauza_s * 1000) return; smT = t;
    shli({ t: 'smajl', ot: moj, e: b.dataset.e }); smajl(b.dataset.e, true); OT.z(MZ.vd, MZ.smajl, b.dataset.e); smR.classList.add('zhdi'); setTimeout(() => smR.classList.remove('zhdi'), O.smajly.pauza_s * 1000); });
  $('menu').addEventListener('change', e => { if (e.target.id === 'drimya') DR.imya(e.target.value); });
  $('menu').addEventListener('input', e => { if (e.target.id !== 'dkod') return; const v = e.target.value.replace(/\D/g, '').slice(0, 5); e.target.value = v; const k = e.target.parentNode; k.className = 'k5'; k.querySelectorAll('i').forEach((q, i) => { q.textContent = v[i] || ''; q.className = (v[i] ? 'est' : '') + (i === v.length ? ' tek' : ''); }); const s = $('dsoob'); if (s) s.textContent = ''; if (v.length === 5) { e.target.blur(); voiti(v); } }); /* блок 5, 5.5: пятая цифра — вход, кнопки «Войти» нет */
  $('menu').addEventListener('focusin', e => { if (e.target.id === 'drimya') e.target.select(); });
  $('menu').addEventListener('keydown', e => { if (e.target.id !== 'dkod' || e.key !== 'Enter') return; const v = e.target.value.replace(/\D/g, ''); if (v.length === 5) { e.target.blur(); voiti(v); } else $('dsoob').textContent = TX('kod_5'); });
  $('onl').addEventListener('click', e => { if (e.target.closest('[data-m="d_pobeda"]')) { c.menu(''); zabyt(); bezDruga(TX('ne_vernulsya_pobeda')); } });
  $('menu').addEventListener('click', async e => { const b = e.target.closest('button'), k = b && b.dataset.m; if (!k || !(k.startsWith('d_') || k.startsWith('dr_'))) return;
    if (k === 'd_pechat') { pechNachat(b.dataset.id); return; }
    if (k === 'd_pozvat' || k === 'dr_zov') { pozvat(); if (k === 'dr_zov') DR.pozvat(b.dataset.id, kod, brI); }
    else if (k === 'dr_ssylka') { const url = DR.ssylka(); try { await navigator.share({ title: TX('neon'), text: TX('v_druzya'), url }); } catch (o) { if (o && o.name === 'AbortError') return; try { await navigator.clipboard.writeText(url); b.textContent = TX('skopirovano'); } catch (_) { b.textContent = url; } } }
    else if (k === 'd_kod') { const v = ($('dkod').value || '').replace(/\D/g, ''); if (v.length === 5) voiti(v); else $('dsoob').textContent = TX('kod_5'); }
    else if (k === 'd_slat') { const url = ssylka(), t = TX('priglashenie', { url }); window.__onlajn.ssylka = url;
      try { await navigator.share({ title: TX('neon'), text: t, url }); } catch (o) { if (o && o.name === 'AbortError') return; try { await navigator.clipboard.writeText(t); b.textContent = TX('skopirovano'); } catch (_) { b.textContent = TX('skopiruj'); } } }
    else if (k === 'd_otmena') { vyjti(); c.menu('dom'); } else if (k === 'd_vvod') { const kb = $('menu').querySelector('.kodblok'); if (kb) { kb.classList.add('otkr'); b.remove(); const i = $('dkod'); if (i) i.focus(); } }
    else if (k === 'd_dalshe') c.menu('');
    else if (k === 'd_bag') c.otchet(b);
    else if (k === 'd_pobeda') { c.menu(''); zabyt(); bezDruga(TX('ne_vernulsya_pobeda')); }
    else if (k === 'd_sdatsya') { const R = D.sozv && D.sozv.ramka, t0 = +b.dataset.da || 0; if (!t0 || performance.now() - t0 < (R && R.ten_ms || 0)) { if (!t0) { b.dataset.da = performance.now(); b.textContent = tx(D.tekst, 'menu.tochno'); } return; } if (igra && !itog && K && drugId) { schet[1]++; vechZap(); SCH.dobavit(drugId, false); pcPolePis(); } /* сдался посреди партии: поражение, сет и поле пары пишу, как их пишет оставшийся — телефоны не расходятся */ vyjti(); c.menu('dom'); } }); // «Сдаться» вдвоём, как «Заново» в одиночной паузе: первое касание спрашивает «Точно?», второе (не хвост двойного касания) выходит
  document.addEventListener('click', e => { if (rol === 'p' && e.target.closest('#pz')) { e.stopImmediatePropagation(); e.preventDefault(); pechVyjti(); } }, true); // пауза в режиме печати — выход без печати
  const lovit = (id, f) => document.addEventListener('click', e => { if (rol && e.target.closest('#' + id)) f(e); }, true);
  document.addEventListener('click', e => { const b = rol && !igra && e.target.closest('.kzsm'); if (!b) return; e.stopImmediatePropagation(); if (rol === 'h') KOL.smenit(kod); else shli({ t: 'kz', ot: moj }); b.textContent = TX('zakon_smenitsya'); b.className = ''; b.style.textDecoration = 'none'; }, true); /* «Колода»: проигравший меняет закон — следующая дуэль пойдёт с новой картой */
  lovit('esche', e => { e.stopImmediatePropagation(); if (igra) return; /* партия уже идёт: кнопка итога не начинает вторую */ if (ushel) { const sch = schet.slice(), r0 = rol, k0 = kod, b0 = brI; vyjti(false); perenos = { s: sch, do: Date.now() + VECHER_MS }; c.menu('dom'); const b = document.querySelector('#menu [data-m="drug"]'); if (b) b.click(); if (r0 === 'h') pozvat(k0, b0); /* тот же код и ящик: старая ссылка в переписке друга жива */ return; } /* друг вышел или сдался: «Реванш» стал «Позвать снова» — ведёт к зову, счёт вечера едет дальше */ ya = true; shli({ t: 'esche', ot: moj }); $('esche').textContent = TX(rol === 'h' ? 'nachinaem' : 'zhdem_druga'); if (rol === 'h') novaya(); });
  lovit('vmenu', () => vyjti());
  lovit('pz', e => { if (!igra) return; e.stopImmediatePropagation(); const m = $('menu'); m.className = 'on pauza'; const net = znaet && performance.now() - slyshal > O.poterya_s * 1000;
    m.innerHTML = `<h1>${TX('s_drugom')}</h1><p class="tih">${TX(net ? 'davno' : 'pauza_tekst')}</p><button class="gl" data-m="d_dalshe">${TX('prodolzhit')}</button>${net ? `<button class="vtor" data-m="d_pobeda">${TX('zabrat')}</button>` : ''}<button class="vtor" data-m="d_sdatsya">${TX('sdatsya')}</button><button class="vtor" data-m="d_bag">${TX('bag')}</button>`; });
  document.addEventListener('visibilitychange', e => { if (document.hidden && sv && igra) shliVezde({ t: 'propal', ot: moj }); else if (!document.hidden) ozhit(); if (rol && rol !== 'p' && K) e.stopImmediatePropagation(); }); // свернул — у друга сразу пауза; развернул — связь заново. Партию не ставим на паузу меню: хозяин ждёт друга сам
  window.addEventListener('pagehide', () => { if (sv && igra) shliVezde({ t: 'propal', ot: moj }); }); // закрыл или смахнул игру — у друга сразу пауза, партия ждёт возврата
  document.addEventListener('pointerdown', () => { if (rol && igra) zaderzhatNazad(); }, true);
  window.addEventListener('popstate', () => { if (rol === 'p') { nazadT = 0; pechVyjti(); return; } if (!nazadT) return; nazadT = 0; if (rol && igra) { zaderzhatNazad(); document.getElementById('pz').click(); } });
  setInterval(() => { if (rol && sv && ya && !igra && K) shli({ t: 'esche', ot: moj }); }, 1000); // «реванш» повторяем, пока друг не ответит: ящик может потерять письмо // свернул — партию не ставим на паузу меню: хозяин ждёт друга сам

  const ON = {
    idet: () => !!rol && !!V && c.S() === V, // после конца партии экран ещё наш: «Реванш» и счёт
    shag() { const t = performance.now(), dt = Math.min(0.5, (t - (zhivT || t)) / 1000); zhivT = t; return shagPartii(dt); }, // своё время, а не кадр: на медленном телефоне партия идёт с той же скоростью, что у друга
    poslat(S, P_, iz, v, _takt = false, tk = null) { if (rol === 'p') return pechHod(S, iz, v, tk); const k = dolya(S, iz); if (!k || S.doma[iz].vlad !== 1 || !igra) return 0;
      if (itog || !znaet) return 0; const T = tik + 1, m = rol === 'g' ? -1 : 1, t = tk && P.svob ? [(m * tk.x) || 0, (m * tk.y) || 0, tk.cel == null ? -1 : tk.cel, tk.rb == null ? -1 : tk.rb] : null; // t — точка свободного выстрела на поле хозяина: у друга поле повёрнуто, точку поворачиваем обратно; id планет те же
      const h = t ? [T, iz, v, t] : [T, iz, v]; (vvod[T] = vvod[T] || []).push([svoj(), iz, v, t]); // свой ход — на следующий такт, сразу у себя и сразу другу
      shli({ t: rol, ot: moj, z, k: tik, c: [h], n: ++hodN }); OT.z('мой ход', iz + '→' + (t && t[2] >= 0 ? 'своя ' + t[2] : v), t ? '(' + t[0].toFixed(2) + ', ' + t[1].toFixed(2) + ')' + (t[3] >= 0 ? ' веер ' + t[3].toFixed(3) : '') : '', 'т' + T + (c.S().doma[iz].vystT != null && c.S().t - c.S().doma[iz].vystT < (c.S().doma[iz].zar || 0) ? ' ждёт зарядки' : '')); poslK = tik; poslT = performance.now(); V.poslano++; V.poslT = V.t; return k; },
    konec(S) { const pob = S.itog === 1; igra = false; zabyt(); schet[pob ? 0 : 1]++; vechZap(); SCH.dobavit(drugId, pob); pcPolePis(); pechLetel = 0; /* поле этой партии — поле решающей; старая печать с прежнего поля стёрта */ ya = on = false; const m = Math.floor(S.t / 60), s = Math.floor(S.t % 60);
      $('ktitul').textContent = tx(D.tekst, pob ? 'itog.pobeda' : 'itog.pogaslo'); $('konec').className = 'on ' + (pob ? 'pobeda' : 'porazh'); $('esche').textContent = TX('revansh');
      $('ktext').innerHTML = `<small>${TX(m ? 'itog_min' : 'itog', { m, s, n: S.zahvatov || 0 })}</small><br>${TX('schet', { a: schet[0], b: schet[1] })}${setStroka()}<br><span class="drzh"></span>${kzK && !pob ? `<br><span class="kzsm" style="display:inline-block;padding:14px 18px;text-decoration:underline">${TX('smenit_zakon')}</span>` : ''}`; },
    pricel(q, shag) { if (!igra || !sv || itog) return; const t = performance.now(); if (!q) { if (prBylo) { prBylo = false; shli({ t: 'pricel', ot: moj, z }); } return; } if (t - prSl < shag * 1000) return; prSl = t; prBylo = true; const g = rol === 'g' ? -1 : 1;
      shli({ t: 'pricel', ot: moj, z, p: [q.ist, q.cel, +(g * q.x).toFixed(3), +(g * q.y).toFixed(3), +q.rb.toFixed(4), +q.s.toFixed(2)] }); }, // свой прицел другу, пока держу палец; отпустил — одно письмо без точки
    chuzhoj(zhivet) { const q = chuzhP, t = performance.now(); return q && t - q.t < zhivet * 1000 ? { ist: q.ist, cel: q.cel, x: q.x, y: q.y, rb: q.rb, s: q.s + (t - q.t) / 1000 } : null; }, // прицел друга на моём (повёрнутом) поле; письмо давно не шло — гаснет
    menu: () => ekran(''), voiti, vernutsya, zapis, posleObnov,
    shapka: () => rol ? [`Вдвоём: ${rol === 'h' ? 'я хозяин' : 'я друг'}, код ${kod}, связь ${put === 'pryamo' ? 'прямая' : 'через ящик ' + brI}, дорога ${Math.round(rtt)} мс, такт ${tik}, точно известно до ${tc}, друг сказал до ${chuzhK}, откатов ${otkatov}`] : [],
    zhurnalDruga: () => !rol || !sv || !znaet ? Promise.resolve(null) : new Promise(ok => { const t = setTimeout(() => { zhdetOtlov = null; ok(null); }, D.otlov.drug_s * 1000); zhdetOtlov = q => { clearTimeout(t); zhdetOtlov = null; ok(q); }; shli({ t: 'otlov?', ot: moj, e: Date.now() }); }), // журнал друга для отчёта: его часы сверяем по середине дороги
  };
  window.__onlajn = { ON, DR, sost: () => ({ zovZhdet: !!zovZhdet, pechLetel, z, kz: kzK, schet, ushel, rol, kod, moj, vozvrat, sv, prinyato, put, putN, pr, igra, tik, tc, kh: chuzhK, rtt, itog, K: Kc, Ks: K, V, sled, otkatov }) };
  return ON;
}
