// «Натяжение»: подстройка соперника под игрока, чтобы партии шли на волоске, но без поддавков.
// Три слоя (числа — natyag.json, разбор и источники — design/bashni_podstroika_sopernika.md):
// 1. Между партиями: сила соперника s идёт вверх после победы и вниз после поражения шагами Роббинса — Монро,
//    доля побед сама сходится к цели (cel). Так подстраивают сложность по стохастической аппроксимации.
// 2. В партии: выбор хода по вызову игрока (challenge-sensitive action selection, Andrade и др., 2005;
//    outcome-sensitive action selection, Demediuk и др., 2017). Соперник всегда ходит, но когда сильно ведёт,
//    берёт ход похуже из списка разумных, а когда игрок давит — собирается и ходит лучшим.
// 3. Жадность (разбор по ТРИЗ, задача 3): когда игрок почти раздавлен, соперник бросает всё на его Трон.
//    Это честная атака, но его башни пустеют — у игрока появляется шанс «вытащить».
// Модуль не меняет sim.js: игра выключает встроенного бота (S.botT = Infinity, rezh.vkl = false) и после
// каждого shag() зовёт natyag.shag(). Без этого вызова игра работает как раньше — это и есть выключатель.
import { poslat, sila, blizhVidnye, vidno, pricel, zalp, sn, bronya, botZhest } from './sim.js';
import * as UM from './um.js';
import * as ST from './stavka.js';

const mezhdu = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const posredi = (m, x) => { const i = Math.max(0, Math.min(m.length - 1, x)), a = Math.floor(i), b = Math.min(m.length - 1, a + 1); return m[a] + (m[b] - m[a]) * (i - a); };

// Числа бота при силе s: s = 0..1 — ступени 0–5 первой версии, выше — продолжение.
// Умная подстройка берёт шкалу шире (umno.sila): ниже для новичков, выше для быстрых.
const shkala = (N, umno) => umno && N.umno ? N.umno.sila : N.sila;
export function bot(N, s, umno = false) {
  const L = shkala(N, umno), k = (Math.max(L.s_min, Math.min(L.s_max, s)) - L.s_min) * 5;
  return { dumaet_s: posredi(L.dumaet_s, k), oshibka: posredi(L.oshibka, k) };
}

export const novoe = (N, umno = false) => ({ s: umno && N.umno && N.umno.s_start != null ? N.umno.s_start : N.sila.s_start, partiy: 0, pobed: 0 }); // умная подстройка начинает с мягкого соперника: первая партия новичка — победа

// После партии: pobeda — true/false, minDol — самая низкая доля сил игрока за партию.
// p — что ещё знаем о партии: maxDol (самая высокая доля), t (длина, с), umno (галочка «умная подстройка»).
// Умно (числа N.umno): шаг сам ищет игрока. Подряд победы или подряд поражения — соперник далеко, шаг растёт;
// результаты чередуются — соперник рядом, шаг мельчает (правило Кестена для стохастической аппроксимации).
// Напряжение партии 0..1 (napryazhenie) идёт в скрытые метрики.
export function napryazhenie(N, pobeda, minDol, maxDol, t) {
  const U = N.umno, mezh = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)));
  let n = pobeda ? 1 - mezh(minDol, U.vytashchil, U.legko) : mezh(maxDol, U.bez_shansa, U.upustil);
  if (t != null && t < U.bystro_s) n *= U.bystro_k; // быстро кончилась — значит, однобоко
  return n;
}
export function posle(N, sost, pobeda, minDol = 0, p = {}) {
  const M = N.mezhdu, n = { ...sost, partiy: sost.partiy + 1, pobed: sost.pobed + (pobeda ? 1 : 0) };
  const h = M.shag * (sost.partiy < M.bystro_partiy ? M.bystro_k : 1); // первые партии — крупный шаг, чтобы быстро найти игрока
  if (p.umno && N.umno) { // правило Кестена: подряд одно и то же — шаг растёт (соперник далеко от игрока), чередуется — шаг мельчает
    const U = N.umno, nap = napryazhenie(N, pobeda, minDol, p.maxDol ?? minDol, p.t), m0 = sost.m || 1;
    const m = sost.posl == null ? m0 : sost.posl === pobeda ? Math.min(U.kesten_max, m0 * U.kesten_vverh) : Math.max(U.kesten_min, m0 * U.kesten_vniz);
    n.m = m; n.posl = pobeda;
    n.s += (pobeda ? 1 - M.cel : -M.cel) * h * m;
    n.ist = [...(sost.ist || []), [pobeda ? 1 : 0, Math.round(nap * 100) / 100]].slice(-U.pomnit);
  } else {
    n.s += pobeda ? h * (1 - M.cel) : -h * M.cel;
    if (pobeda && minDol >= M.razgrom) n.s += M.razgrom_shag; // ни разу не было страшно — следующий злее
  }
  const L = shkala(N, p.umno); n.s = Math.max(L.s_min, Math.min(L.s_max, n.s));
  return n;
}

// Скрытые метрики для ⚙: доля побед и доля напряжённых партий за последние umno.pomnit партий.
export function metriki(N, sost) {
  const a = sost.ist || []; if (!a.length) return null;
  return { n: a.length, pobed: a.filter(x => x[0]).length, napr: a.filter(x => x[1] >= N.umno.napr_ot).length };
}

// Состояние на партию. Встроенного бота выключаем: ходы делает shag() ниже. На узле-уроке первый ход — через son_s урока (на узле 1 соперник спит).
export function nachalo(N, S, D, s, umno = false) {
  delete S.hod2; /* часы соперника (dirizher.js → chasy) из сохранённой партии: «Дирижёр» поставит свои, без него рост обычный */ S.botT = Infinity; S.botRuka = !!(D.svob && D.svob.bot && D.svob.bot.ruka && D.svob.bot.ruka.vkl); /* «Рука соперника» (svob.bot.ruka, галочка sv_ruka, выключена): компьютер целит рукой — дрожь, удержание до иглы, прицел виден игроку, финт; design/neon_svobodno/ariz_ruka_1812.md */
  return { umno, s, b: bot(N, s, umno), hodT: D.urok && D.urok.son_s != null ? D.urok.son_s : D.bot.pervyj_hod_s, zhadT: -99, minDol: 1, maxDol: 0, rezhim: '', zhadnichal: 0, lob: 0 };
}

// Все разумные ходы соперника, лучший первым (та же оценка, что у botHod в sim.js).
export function hody(S, D, kto, ruk = 0, bezHq = false, dob = false) { // ruk — с каких ближних планет можно слать за один ход (0 — как у бота, D.bot.istochnikov); bezHq — Ядро не цель (дирижёр)
  const B = D.bot, moi = S.doma.filter(d => d.vlad === kto), out = [];
  if (!moi.length) return out;
  const vPuti = {}; for (const w of S.voiny) if (w.vlad === kto) vPuti[w.v] = (vPuti[w.v] || 0) + 1;
  for (const d of moi) for (const o of d.ochered) vPuti[o.v] = (vPuti[o.v] || 0) + o.ost;
  for (const c of S.doma) {
    if (c.vlad === kto || bezHq && c.tip === 'hq') continue;
    const blizh = blizhVidnye(S, D, moi, c, ruk || B.istochnikov); if (!blizh.length) continue; if (c.por) blizh.sort((a, b) => UM.porVes(S, D, c, kto, b) - UM.porVes(S, D, c, kto, a)); // «Порох»: первым — источник, чья прямая через бочку ведёт порох в цель
    const put = mezhdu(blizh[0], c) / D.voin.skorost;
    const nado = (c.n + (c.vlad ? D.doma[c.tip].rost * put : 0)) * (dob ? bronya(S, D, c) : D.doma[c.tip].bronya || 1) + B.zapas - (vPuti[c.id] || 0);
    if (nado <= 0) continue;
    let si = 0; const ist = [];
    for (const d of blizh) { const k = Math.ceil(Math.floor(d.n) * D.posyl.dolya); if (k < 2) continue; ist.push(d); si += k; if (si >= nado) break; }
    if (si < nado) continue;
    out.push({ c, ist, ves: (B.cena[c.tip] ?? D.doma[c.tip].cena) * UM.porVes(S, D, c, kto, ist[0]) / (nado + put * 2) });
  }
  return out.sort((a, b) => b.ves - a.ves);
}

// Жадность: из всех своих башен (где больше zhad_ostavit) — в Трон игрока.
const hodP = (S, D, id, ...a) => { const d = S.doma[id], p0 = d.plan, n = poslat(S, D, id, ...a); return n || (S.botRuka && d.plan && d.plan !== p0 ? 1 : 0); }; /* «Рука соперника»: планета, которая держит прицел (d.plan), уже сходила — иначе соперник в том же кадре ищет другой ход и переписывает план. Без галочки S.botRuka нет, счёт прежний */
function zhadnichat(S, D, V) {
  const tron = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); if (!tron) return false;
  let poslal = 0; const ist = S.doma.filter(d => d.vlad === 2 && d.n > V.zhad_ostavit + 1), g = botZhest(S, D, ist, tron); for (const d of ist) poslal += hodP(S, D, d.id, tron.id, false, g ? g.t(d) : null);
  if (poslal) S.sob.push({ tip: 'zhadnost', n: poslal });
  return poslal > 0;
}

// Игрок бросил бой: отстаёт и molchit_s секунд не подаёт признаков жизни (ariz_molchit_2312.md). Признаки: залп, касание поля (kasPosl), палец ведёт прицел (teleg[1]), взрыв Ядра стража (strazhT).
// Продолженная партия (снимок) отсчитывает тишину с возвращения. Кто ещё ни разу не выстрелил, рассматривает поле: ему molchit_start_s, а на уроках (блок 1, D.uchenik) его не торопят вовсе. Кто впереди, того не трогает.
export function molchit(S, T, D, d) {
  const Db = D.svob && D.svob.bot && D.svob.bot.dobit; if (T.nachT == null) T.nachT = S.t; if (S.teleg && S.teleg[1]) T.pricelT = S.t;
  if (Db && Db.derzhis_s && D.cel && D.cel.tip === 'derzhis' && !D.urok) return !!S.poslano && S.t - Math.max(S.poslT ?? -99, S.strazhT ?? -99, T.pricelT ?? -99) >= (S.poslano < Db.derzhis_vystr ? Db.derzhis_s[0] : Db.derzhis_s[1]); /* после первых выстрелов ждёт меньше: «один выстрел и положил телефон» и был победой, а думающего игрока не торопит */ /* «Продержись»: время играет за игрока, поэтому выстрелившего и замолчавшего соперник добивает скоро и с планетами (Роман 02.01: «1 чиним») */
  if (Db && Db.bez_planet && S.doma.some(q => q.vlad === 1 && q.tip !== 'hq')) { T.nachT = S.t; return false; } // тишина считается от потери последней планеты; «Правила 17 декабря»: добивает только того, кто остался с одним Ядром (Роман 01.01: «Поправить все три»)
  const zhdem = !Db || !Db.molchit_s ? 0 : S.poslano ? Db.molchit_s : D.uchenik != null || D.urok ? 0 : Db.molchit_start_s;
  return !!(zhdem && d < Db.molchit_dolya && S.t - Math.max(T.nachT, S.poslT ?? -99, Db.bez_planet && S.doma.every(q => q.vlad !== 1 || q.n < 2) ? -99 /* стрелять нечем: касания хода не дадут */ : S.kasPosl ?? -99, S.strazhT ?? -99, T.pricelT ?? -99) >= zhdem);
}
// Явный перевес: yav_s секунд подряд у соперника не меньше yav_iskr искр, а у игрока не больше доли yav_dolya. Стоять с такой горой искр — поддаваться на виду, поэтому соперник добивает (ariz_molchit_2312.md).
// Игрок вырвался выше yav_otboj — отсчёт сначала. На уроках блока 1 правила нет.
export function yavno(S, T, D, b, d, dt) {
  const Db = D.svob && D.svob.bot && D.svob.bot.dobit; if (!Db || !Db.yav_s || D.uchenik != null || D.urok) return false;
  if (d > Db.yav_otboj) T.yavT = 0; else if (b >= Db.yav_iskr && d <= Db.yav_dolya || T.yavT >= Db.yav_s) T.yavT = (T.yavT || 0) + dt; else T.yavT = 0;
  return T.yavT >= Db.yav_s;
}
// Зовётся после каждого shag(S, D, dt). Сама решает, когда и как ходить сопернику.
export function shag(N, T, S, D, dt) {
  if (S.itog) return;
  const V = N.v_partii, a = sila(S, 1), b = sila(S, 2), d = a / (a + b || 1);
  T.minDol = Math.min(T.minDol, d); T.maxDol = Math.max(T.maxDol, d);
  // «Партия кончается» (svob.bot.dobit, design/neon_svobodno/ariz_konec_2212.md): помощь слабому не вечна. Прошло s секунд от первого залпа игрока в этой партии, а у него меньше dolya всех искр —
  // соперник перестаёт щадить: шлёт со всех планет, без предела отрыва и без удара «в лоб», считает Ядро по настоящей, растаявшей броне, темп урока не держит. Кто не стрелял вовсе, того не трогает.
  if (S.poslano && T.poslT == null) T.poslT = S.t; if (T.stoyalT == null || S.voiny.some(w => w.vlad === 2) || S.doma.some(q => q.vlad === 2 && q.ochered.length)) T.stoyalT = S.t; const Db = D.svob && D.svob.bot && D.svob.bot.dobit, /* соперник без единого залпа stoit_s секунд, а игрок стреляет: бой 9 так замирал навсегда, хотя у соперника всё полное (проверка 02.01). Молчащего игрока это не трогает */ stoit = !!(Db && Db.stoit_s && !(D.urok && D.uchenik != null) && S.t - T.stoyalT >= Db.stoit_s && S.t - (S.poslT ?? -99) < Db.stoit_s), dob = stoit || [molchit(S, T, D, d), yavno(S, T, D, b, d, dt)].includes(true) || !!(Db && T.poslT != null && S.t - T.poslT >= Db.s && d < Db.dolya); // выстрелил и замолчал на molchit_s секунд — щадить некого, ждать срока незачем
  T.rezhim = d > V.vyshe ? 'sobran' : d < V.zhadnost ? 'zhadnyj' : d < V.nizhe ? 'myagkij' : '';
  if (D.urok && D.urok.zhdat_zalpa != null && !S.poslano) { T.hodT = D.urok.zhdat_zalpa; const z = T.zamer || (T.zamer = S.doma.map(q => q.n)); for (const q of S.doma) if (q.vlad && z[q.id] != null) q.n = z[q.id]; return; } // урок 1.1: соперник ждёт первого залпа игрока и ходит через zhdat_zalpa секунд после него; до залпа поле стоит: искры планет обеих сторон не растут (критик-новичок круга 5: «Ядро соперника растёт, пока читаешь»)
  if (S.botZhdet) { T.hodT = Math.max(T.hodT, S.botZhdet); S.botZhdet = 0; } // «Обратная сторона» (strazhi.js): соперник даёт игроку найти себя
  T.hodT -= dt / (T.rezhim === 'sobran' && !(D.urok && D.urok.temp_k) ? V.sobran_k : 1); // на уроке 1 темп задаёт игрок, «собранный» соперник не ускоряется
  { const Pz = D.svob && D.svob.poroh; if (Pz && Pz.vkl && Pz.reakciya_s != null && T.um > 0) { const q = S.teleg && S.teleg[1], c = q && S.doma[q.cel], b = !!(c && c.vlad === 2 && c.por && c.por[1] + c.por[2] >= Pz.min); if (b && T.porVid !== c.id) { T.porVid = c.id; T.hodT = Math.min(T.hodT, Pz.reakciya_s); T.porUm = true; } else if (!b) T.porVid = -1; } } // «Порох»: игрок целит в бочку компьютера (прицел виден, как на экране) — компьютер замечает и через reakciya_s (рука человека) думает ход с прогнозом
  { const z = sn(D), dr = !!z && z.drozhit(S); if (dr && !T.snVid) T.hodT = Math.min(T.hodT, D.svob.sverhnovaya.um.reakciya_s); T.snVid = dr; } // «Сверхновая»: Звезда задрожала — компьютер видит это, как игрок, и ходит через reakciya_s
  if (T.hodT > 0) return;
  T.hodT = T.b.dumaet_s * (0.8 + S.r() * 0.4);
  if (D.urok && D.urok.temp_k && !dob) T.hodT = Math.max(D.urok.temp_min_s || 0, (S.poslano ? S.t / S.poslano : D.urok.son_s) * D.urok.temp_k); // урок 1: соперник ходит чуть медленнее игрока
  { const Vl = D.svob && D.svob.volosok, hq = Vl && Vl.vkl && S.doma.find(q => q.tip === 'hq' && q.vlad === 2 && q.vol); if (hq && hq.vol.otv == null && S.t >= hq.vol.do - Vl.s + Vl.bot_s) { hq.vol.otv = 0; for (const q of S.doma.filter(q => q.vlad === 2 && q !== hq && q.n >= 4).sort((x, y) => y.n - x.n).slice(0, Vl.bot_ruk)) hq.vol.otv += hodP(S, D, q.id, hq.id); if (hq.vol.otv) return; } } // «Волосок»: Ядро соперника пробито — через bot_s секунд он шлёт подмогу с bot_ruk самых полных планет (один раз за волосок)
  const uch = D.uchenik != null && (!S.bilYadro || S.t < S.bilT + (D.svob.bot.uchenik.otvet_s || 0)) && S.t < D.uchenik, /* otvet_s: после удара игрока соперник отвечает по Ядру не сразу */ bezHq = T.bezHqDo > S.t || uch; // «Соперник учится у тебя» (svob.bot.uchenik): на уроке Ядро игрока не цель, пока игрок сам не ударил в Ядро соперника или не прошло zhdet_s
  { const Pr = D.pristrel, c = Pr && uch && !S.bilYadro && !T.pristrel && S.poslano && S.t >= Pr.s && S.doma.find(q => q.tip === 'hq' && q.vlad === 1); if (c) for (const a of S.doma.filter(q => q.vlad === 2).sort((x, y) => (y.tip === 'hq') - (x.tip === 'hq') || y.n - x.n)) { const tk = pricel(S, D, a, c), z = zalp(D, a); if (tk && z >= Pr.iskr) { T.pristrel = true; hodP(S, D, a.id, -1, false, { ...tk, sila: Pr.iskr / z }); return; } } } // «Пристрелка» (svob.bot.uchenik.pristrel → D.pristrel, кладёт vUroven): на уроке соперник один раз бьёт в Ядро игрока малым залпом iskr искр — взять Ядро им нельзя, зато видно, что Ядра и есть цель; настоящий удар ждёт, как и раньше
  { const z = !uch && UM.zvezda(S, D, 2); if (z && UM.sdelat(S, D, z)) return; } // «Сверхновая»: спелую Звезду компьютер видит в каждый ход, не только в ходы ума
  if (T.rezhim === 'zhadnyj' && !uch && !T.dz && S.t - T.zhadT >= V.zhad_pauza_s && zhadnichat(S, D, V)) { T.zhadT = S.t; T.zhadnichal++; return; }
  let h = hody(S, D, 2, dob ? 0 : T.ruki, bezHq, dob); // дирижёр: число «рук» и передышка Ядру игрока после рывка
  if (!dob && T.lider != null && S.doma.filter(q => q.vlad === 2).length - S.doma.filter(q => q.vlad === 1).length >= T.lider) h = h.filter(q => q.c.tip === 'hq'); // дирижёр: по числу планет бот не уходит от игрока дальше T.lider (Ядро брать можно всегда)
  if (T.lobPv && !dob && !uch && S.r() < T.lobPv && vLob(S, D, V, true)) { T.lob++; return; } // «Поведение» (dirizher.js): ход потрачен на самую крепкую планету игрока — соперник занят и давит, но берёт меньше
  if (T.um > 0 && D.um && (S.r() < T.um || T.porUm)) { T.porUm = false; const m = UM.hod(S, D, 2, T.ruki, bezHq, T.lider != null && h.every(q => q.c.tip === 'hq') && S.doma.filter(q => q.vlad === 2).length - S.doma.filter(q => q.vlad === 1).length >= T.lider); if (m && UM.sdelat(S, D, m, T.um)) { T.umno = (T.umno || 0) + 1; return; } } /* ум: ход с прогнозом (защита, перехват, удар в пустую); T.um — доля таких ходов, её ведёт «Дирижёр» */
  if (stoit && !uch && !h.length && zhadnichat(S, D, V)) return; /* взять Ядро одним залпом нечем — бьёт со всех планет: стоять ему незачем */
  if (!h.length && (!T.ruki || T.lider == null)) return stjanut(S, D);
  if (!dob && (T.rezhim === 'myagkij' || T.rezhim === 'zhadnyj') && S.r() < Math.min(1, (V.nizhe - d) / V.razmah) && vLob(S, D, V)) { T.lob++; return; }
  if (!h.length) return;
  const i = T.rezhim !== 'sobran' && S.r() < T.b.oshibka ? Math.floor(S.r() * h.length) : 0;
  const tS = ST.tochka(S, D, h[i].ist, h[i].c), g = botZhest(S, D, h[i].ist, h[i].c); for (const x of h[i].ist) hodP(S, D, x.id, h[i].c.id, false, UM.zhestTochka(S, D, g, tS, x, h[i].c) || (g ? g.t(x) : null)); // один жест — одна точка (sim.js → pricelZhesta); «Ставка»: Ядро без запаса — веером
}

// Удар в лоб: ведущий соперник самоуверенно бьёт по самой крепкой башне игрока (не по Трону) теми, что рядом.
// Атака настоящая и видна, но силы не хватает: игрок «выстоял», а у соперника опустели башни.
function vLob(S, D, V, polnye = false) { // polnye («Поведение») — бьют самые полные планеты, а не ближние: запас идёт в дело, а не лежит
  const moi = S.doma.filter(d => d.vlad === 2 && d.n >= V.lob_min); if (!moi.length) return false;
  const cel = S.doma.filter(d => d.vlad === 1 && d.tip !== 'hq').sort((a, b) => b.n * (D.doma[b.tip].bronya || 1) - a.n * (D.doma[a.tip].bronya || 1))[0]; if (!cel) return false;
  const zashchita = cel.n * (D.doma[cel.tip].bronya || 1), hvatit = zashchita * V.lob_dolya; // толпа большая, но башню не берёт
  const ist = polnye ? moi.filter(d => vidno(S, D, d, cel) && Math.ceil(Math.floor(d.n) * D.posyl.dolya) < zashchita).sort((a, b) => b.n - a.n).slice(0, V.lob_istochnikov) : moi.sort((a, b) => mezhdu(a, cel) - mezhdu(b, cel)).slice(0, V.lob_istochnikov); if (!ist.length) return false;
  if (Math.ceil(Math.floor(ist[0].n) * D.posyl.dolya) >= zashchita) return false; // любой посыл возьмёт башню — это уже не «в лоб»
  if (D.svob?.pravila17) { let n = 0; for (const x of ist) { if (n >= hvatit || n + Math.ceil(Math.floor(x.n) * D.posyl.dolya) >= zashchita) break; n += hodP(S, D, x.id, cel.id); } if (n) S.sob.push({ tip: 'lob', dom: cel.id, n }); return n > 0; }
  let n = 0, m = 0; const strel = []; for (const x of ist) { const k = Math.ceil(Math.floor(x.n) * D.posyl.dolya); if (m >= hvatit || m + k >= zashchita) break; strel.push(x); m += k; } /* сначала отбор тех, кто стреляет, потом точка жеста: иначе точку усредняли и по планетам, которые в залп не вошли */
  const g = botZhest(S, D, strel, cel); for (const x of strel) { if (n >= hvatit || n + Math.ceil(Math.floor(x.n) * D.posyl.dolya) >= zashchita) break; n += hodP(S, D, x.id, cel.id, false, g ? g.t(x) : null); }
  if (n) S.sob.push({ tip: 'lob', dom: cel.id, n });
  return n > 0;
}

function stjanut(S, D) { // ни на что не хватает: стягиваем силы к дому, ближнему к Трону игрока (как в botHod)
  const moi = S.doma.filter(d => d.vlad === 2), vrag = S.doma.find(d => d.tip === 'hq' && d.vlad === 1);
  if (!vrag || moi.length < 2) return;
  const po = moi.slice().sort((x, y) => mezhdu(x, vrag) - mezhdu(y, vrag)), tyl = po[po.length - 1];
  if (tyl.n >= 6) hodP(S, D, tyl.id, po[0].id);
}
