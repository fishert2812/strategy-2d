// «Дирижёр»: соперник подстраивается во время партии, тихо. Числа — dirizher.json, разбор по ТРИЗ и прогоны — design/neon_dirizher.md.
// Три правила: 1) зеркало — бот ходит в живом темпе игрока и «рук» у него столько, сколько нужно (у человека одна);
// 2) обратная связь — натяг x идёт за долей сил игрока по ходу партии: сначала давит до испуга, потом ведёт к развязке;
// 3) рывок «на волоске» — раз за партию бот бросается на Ядро игрока и не добивает: броня Ядра съедает у него вдвое больше, чем у игрока.
// Партия сама меряет игрока: где x нашёл равновесие — там мера для следующей партии (posle). Ходы делает natyag.shag.
import * as NT from './natyag.js?b=15f90bb';
import * as MK from './merka.js?b=15f90bb';
import { poslat, sila, vesVoina, botZhest, bronya } from './sim.js?b=15f90bb';
const cl = (x, a, b) => Math.max(a, Math.min(b, x)), mezhdu = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Выключатель: dirizher.json → chasy_vkl. 1 — «Часы соперника» и всё, что с ними пришло (волны, память поражений, защита Ядра в начале, широкий ход «Зеркала»); 0 — подстройка как до 22.12 (ariz_chasy_2212.md).
const PREZHNIE = new WeakMap();
const chisla = J => { if (J.chasy_vkl) return J; let P = PREZHNIE.get(J); if (!P) { P = { ...J, chasy: null, volny: null, neudachi: null, razmen: null, kiVniz: J.ki, yadro_s: 0, yadro_rano: null, zerk: J.zerk && { ...J.zerk, strah: J.zerk.strah_bylo } }; PREZHNIE.set(J, P); } return P; };
// o: { th — мера игрока (по ней сила ума соперника), x — натяг «Мерки» на старте, temp — темп игрока из прошлых партий, uroven — 0..4 или 'boss', proigr — поражений на уровне, blok — номер блока (лестница походом) }
export function nachalo(J, M, T, S, D, o) { J = chisla(J);
  const vn = Math.min(J.vnizMax, (o.uroven === 'boss' ? (Array.isArray(J.vnizBoss) ? J.vnizBoss[cl(Math.round((o.blok || 3) / 3) - 1, 0, J.vnizBoss.length - 1)] : J.vnizBoss) : J.vniz[cl(+o.uroven || 0, 0, J.vniz.length - 1)]) + J.vnizProigr * (o.proigr || 0));
  const u = o.uroven === 'boss' ? J.cel.length - 1 : cl(+o.uroven || 0, 0, J.cel.length - 2);
  const pg = Math.min(J.neudachi ? J.neudachi.max : 0, o.proigr || 0); // сколько поражений подряд на этом бою берём в счёт
  T.dz = { pg, rano: (o.blok || 99) <= (J.chasy?.rano?.do_bloka || 0), yadro_s: J.yadro_rano && (o.blok || 99) <= J.yadro_rano.do_bloka ? J.yadro_rano.s : J.yadro_s, volny: J.volny && (o.blok || 99) >= (J.volny.s_bloka || 0) ? ((o.blok || 99) < J.volny.raz_s_bloka ? { ...J.volny, raz: 0 } : J.volny) : null, th: o.th || 0, cel: MK.vLestnice(J.lestnica, J.cel[u], o.blok), dRazv: J.dRazv[u], x: o.x, x0: o.x, ot: Math.max(M.xMin, o.x - vn), do: Math.min(M.xMax, o.x + J.vverh), tp: cl(o.temp || J.temp.start_s, J.temp.ot, J.temp.do), n: 0, posl: S.poslano, poslT: S.t, faza: 'davit', urok: !!D.urok, vol: 0, sx: 0, st: 0, bystree: 0, zk: zerkVkl(J, o.zerk) ? { p: o.zerk.p, acc: o.zerk.acc, a: pg ? -J.neudachi.kopiya * pg : 0 } : null }; /* zk — «Зеркало»: бот играет почерком игрока p с точностью acc */
  T.dz.pv = D.svob && D.svob.povedenie && !J.chasy ? stupenPv(D.svob.povedenie, o) : 0; // «Поведение» (галочка sv_povedenie)
  return T.dz;
}
// «Поведение» (svob.povedenie, галочка sv_povedenie, design/neon_svobodno/ariz_povedenie_2412.md; Роман 24.12: «Он должен не менять силу блин !! А должен алгоритмически быстрее или активнее или точнее»):
// ступень pv < 0 — поражения подряд на этом бою, pv > 0 — победы подряд в походе. Меняется только рука соперника: пауза между ходами (pauza за ступень) и дрожь прицела (promah за ступень, доля расстояния вбок).
// Рост, запас, скорость искр и поле не трогаются. Пора добивать (dob) — рука обычная.
const stupenPv = (Q, o) => o.proigr ? -Math.min(Q.vniz.max, o.proigr) : Math.min(Q.vverh.max, o.pobed || 0);
function povedenie(Q, Z, S, dob) { const n = dob ? 0 : Z.pv, V = n < 0 ? Q.vniz : Q.vverh; S.botPromah = n < 0 ? -n * V.promah : 0; S.botPristrel = V.pristrel_s || 0; return 1 + Math.abs(n) * V.pauza; } // во сколько раз длиннее пауза
const temp = (J, Z, S, dob) => cl(dob ? Math.min(Z.tp, J.temp.start_s) : Math.max(Z.tp, S.t - Z.poslT), J.temp.ot, J.temp.do); // живой темп: молчит — растёт сразу; бросил бой (NT.molchit) — темп прежний, даже если игрок впереди: копировать тишину незачем
// Рывок на Ядро игрока: сначала из своего Ядра, потом с ближних планет — столько, чтобы Ядру игрока осталось ost искр. Возвращает, сколько послано.
export function ryvok(J, S, D, ost) {
  const V = J.vol, hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1), moe = S.doma.find(d => d.tip === 'hq' && d.vlad === 2); if (!hq || hq.n < V.yadro_ot * D.doma.hq.potolok) return 0;
  const br = D.doma.hq.bronya || 1, ves = D.kom ? D.kom.max : 1; let letit = 0; for (const w of S.voiny) if (w.vlad === 2 && w.v === hq.id) letit += ves;
  for (const d of S.doma) if (d.vlad === 2) for (const q of d.ochered) if (q.v === hq.id) letit += q.ost * ves;
  const svoi = hq.ochered.reduce((a, q) => a + q.ost, 0), mozhno = (Math.min(hq.n - svoi - ost, (hq.n - svoi) * V.dolya - 1)) * br - letit, ist = []; let n = 0; // игрок может тут же услать половину Ядра — рывок и тогда его не берёт
  for (const d of S.doma.filter(d => d.vlad === 2 && d.n >= V.min).sort((a, b) => (a === moe ? -1 : b === moe ? 1 : mezhdu(a, hq) - mezhdu(b, hq)))) { const k = Math.ceil(Math.floor(d.n) * D.posyl.dolya) * ves; if (n + k <= mozhno) { ist.push(d); n += k; } }
  if (n < V.minUdar * hq.n * br) return 0; // слабый тычок не страшен и не тратит бота
  const g = botZhest(S, D, ist, hq); for (const d of ist) poslat(S, D, d.id, hq.id, false, g ? g.t(d) : null); S.sob.push({ tip: 'natisk', n }); /* не «volosok»: так зовётся событие закона «Волосок», и знак закона вечера загорался зря */ return n;
}
// Зовётся после каждого sim.shag вместо natyag.shag.
export function shag(J, M, NJ, T, S, D, dt) { J = chisla(J);
  if (S.itog) return; const Z = T.dz, a = sila(S, 1), b = sila(S, 2), d = a / (a + b || 1), urok = D.urok && D.urok.temp_k;
  if (S.poslano !== Z.posl) { const p = S.poslT - Z.poslT; if (p > 0.3 || !Z.n) { Z.tp = cl(Z.n ? (1 - J.temp.novoe) * Z.tp + J.temp.novoe * p : Math.max(p, J.temp.ot), J.temp.ot, J.temp.do); Z.n++; } Z.posl = S.poslano; Z.poslT = S.poslT; }
  const zapas = Z.pg ? J.neudachi.cel * Z.pg : 0; // после поражений на этом бою соперник раньше пугается за игрока и отпускает выше
  const W = Z.volny; // волны: испуг → отпустил → снова давит; помощь после испуга не ползёт до победы сама, развязку решает рука игрока
  if (Z.faza === 'davit' && (d <= J.strah + zapas && (!W || S.t >= W.ne_ranshe_s) || S.t - (Z.davT || 0) >= (Z.nv ? W.davit_s : J.davit_s))) { Z.faza = 'razv'; Z.razvT = S.t; Z.ispug = d <= J.strah + zapas; if (Z.ispug) Z.isT = S.t; }
  else if (W && Z.faza === 'razv' && Z.ispug && (Z.nv || 0) < W.raz && (d >= W.otpustil + zapas || S.t - Z.razvT >= W.s && d >= W.rovno)) { Z.faza = 'davit'; Z.davT = S.t; Z.nv = (Z.nv || 0) + 1; }
  const cel = Math.min(J.dMax, zapas + (Z.faza === 'davit' ? J.dDavit : Z.ispug ? Math.min(W ? W.do : 1, Z.dRazv + J.dRost * (S.t - Z.razvT)) : J.dRovno + J.dRost * Math.max(0, S.t - J.dolgo_s))), spit = S.t - Z.poslT > J.spit_s;
  const e = d - cel; if (!(spit && e < 0)) Z.x = cl(Z.x + (e < 0 ? J.kiVniz ?? J.ki : J.ki) * e * dt, Z.ot, Z.do); // не играет — помощи нет
  const dno = Z.x <= Z.ot + 0.01; // дирижёр упёрся: помощь паузой и «руками» кончилась — остаются рывки и вылазки
  if (S.t >= J.mera.merit_s) { Z.sx += Z.x * dt; Z.st += dt; }
  const dob = !urok && (NT.molchit(S, T, D, 0) || T.yavT >= (D.svob?.bot?.dobit?.yav_s ?? Infinity)); // бой брошен или решён: соперник не тянет — ни пауза игрока, ни помощь слабому его не замедляют
  if (Z.pv) Z.pvK = povedenie(D.svob.povedenie, Z, S, dob);
  if (!urok) { const tp = temp(J, Z, S, dob); let p = cl(tp * cl(Math.exp(-(dob ? Math.max(0, Z.x) : Z.x) / M.beta), M.rMin, M.rMax), J.pauza.ot, J.pauza.do);
    T.b = { dumaet_s: p, oshibka: NT.bot(NJ, cl(0.3 * Z.x, -0.8, 2), true).oshibka }; T.ruki = Math.round(cl(J.ruki.pri0 + J.ruki.naX * Z.x, J.ruki.min, D.bot.istochnikov)); T.lider = dob || Z.x >= J.lider.bez ? null : Math.max(J.lider.min, Math.round(J.lider.pri0 + J.lider.naX * Z.x)); T.um = J.um && J.um.pri0 + J.um.naTh * Z.th > 0 ? cl(J.um.pri0 + J.um.naTh * Z.th + J.um.naX * (Z.x - Z.x0), J.um.min, J.um.max) : 0; /* слабому игроку (мера не выше нуля) ум не достаётся совсем */
    if (Z.zk) { zerkalo(J, Z, T, d, dt, tp, cel); p = T.b.dumaet_s = dob ? Math.min(T.b.dumaet_s, tp) : T.b.dumaet_s; }
    if (Z.pv) p = T.b.dumaet_s = T.b.dumaet_s * Z.pvK;
    if (J.chasy) S.hod2 = chasy(J.chasy, D, Z, T, S, d, e, spit, dt);
    if (!Z.n && S.t < J.zhdat_s) T.hodT = Math.max(T.hodT, p * 0.5); else if (T.hodT > p * 1.2) T.hodT = p * 1.2; // ждёт первого посыла игрока; пауза стала короче — не досиживает старую
}
  if (!urok && !Z.zk && Z.faza === 'razv' && d < cel && S.t >= J.vol.ne_ranshe_s && S.t - Z.poslT <= J.vol.aktiv_s && S.t - (Z.volT ?? -99) >= J.vol.kazhdye_s * (dno ? J.vol.naDne : 1) && Z.vol < J.vol.raz && (Z.vol ? Z.x <= Z.x0 - J.vol.xNizhe : Z.ispug || dno)) {
    const hq = S.doma.find(q => q.tip === 'hq' && q.vlad === 1), n = hq ? ryvok(J, S, D, Z.vol ? Math.max(J.vol.ostatok, hq.n * J.vol.ostDolya) : Math.max(2, J.vol.ostatok * D.doma.hq.potolok / 60)) : 0;
    if (n) { Z.vol++; Z.volT = S.t; T.hodT = J.vol.pauza_s; T.bezHqDo = S.t + J.vol.hq_pauza_s; } }
  if (!urok && Z.faza === 'razv' && d >= Math.max(J.otch.naDne, J.otch.dolya - J.otch.spad * (S.t - Z.razvT)) && Z.x < Z.x0 && S.t - (Z.otchT ?? -99) >= J.otch.pauza_s) vylazka(J, Z, S, D);
  if (Z.yadro_s && S.t < Z.yadro_s && !S.bilYadro) T.bezHqDo = Math.max(T.bezHqDo || 0, S.t + dt); // первые yadro_s секунд (в ранних блоках yadro_rano.s) соперник не целит в Ядро игрока, пока игрок сам не ударил в его Ядро: мгновенное поражение ничему не учит
  const bylo = T.hodT; NT.shag(NJ, T, S, D, dt);
  if (J.razmen && !urok) razmen(J.razmen, Z, S, D, d, spit);
  if (urok && Z.pv && S.poslano && T.hodT > bylo) T.hodT *= Z.pvK; // на уроке паузу ставит natyag.js, «Поведение» растягивает её так же
  if (!urok && T.hodT > bylo) { const tp = temp(J, Z, S, dob); if (J.pauza.strogo) T.hodT = Math.max(T.hodT, tp * (Z.pvK || 1)); if (T.hodT < tp - 1e-9) Z.bystree++; } // бот сходил: следующий ход не раньше живого темпа игрока
}
// «Часы соперника» (dirizher.json → chasy, design/neon_svobodno/ariz_chasy_2212.md): натяг сдвигает не одну паузу, а всё его время — как он думает, так у него и растут искры (sim.js: S.hod2).
// Раньше ослабленный соперник реже ходил, но рос как прежде: искры копились, и помощь слабому игроку становилась стеной. Отклик на перекос сил сразу (kp), не дожидаясь, пока сдвинется натяг.
// Игрок молчит (spit) — помощи нет, часы не медленнее обычных; пора добивать (svob.bot.dobit) — помощь тает плавно: по времени и по доле сил, без ступеньки. Часы идут за целью не быстрее shag в секунду.
// Потолок роста соперника. В ранних блоках он зависит от живого темпа руки: думает долго — соперник не разгоняется, ходит быстро — разгоняется как везде.
const potolok = (C, Z) => Z.rano ? C.max + (C.rano.max - C.max) * cl((Z.tp - C.rano.temp_ot) / (C.rano.temp_do - C.rano.temp_ot), 0, 1) : C.max;
function chasy(C, D, Z, T, S, d, e, spit, dt) {
  const Db = D.svob && D.svob.bot && D.svob.bot.dobit, dobit = Db && T.poslT != null ? cl((S.t - T.poslT - Db.s) / C.dobit_s, 0, 1) * cl((Db.dolya + C.dobit_dolya - d) / (2 * C.dobit_dolya), 0, 1) : 0;
  const h = cl(1 + (Z.zk ? C.naTochnost * (Z.zk.accT - C.tochnost1) : C.naX * Z.x) + C.naX * C.kp * e, spit ? 1 : C.min + (1 - C.min) * dobit, potolok(C, Z)), bylo = S.hod2 || 1;
  return cl(h, bylo - C.shag * dt, bylo + C.shag * dt);
}
// «Зеркало» (design/neon_zerkalo.md; Роман 13.12: «бот который копирует игру… Чуть хуже тебя… копировать тебя с разной точностью»): темп, «руки», доля умных ходов и ошибки бота
// берутся из почерка игрока (pocherk.js) и умножаются на точность. Страховка: партия идёт в одни ворота — точность в этой партии сдвигается не больше чем на strah.shir.
export const zerkVkl = (J, z) => !!(J.zerk && z && z.p && z.p.n >= J.zerk.min_partij && z.ur >= J.zerk.uroven_ot); // зеркало включается, когда почерк накоплен и уровень игрока не ниже порога: слабому игроку копия даёт долгие партии-стены, его ведёт прежний «Дирижёр»
const mezh = (x, [a, b]) => cl((x - a) / (b - a), 0, 1);
export const umPocherka = (K, p) => (mezh(p.zashchita, K.um.zashchita) + mezh(p.pereliv, K.um.pereliv) + mezh(p.udar, K.um.udar)) / 3; // какую долю ходов игрок делает «с прогнозом»
function zerkalo(J, Z, T, d, dt, tp, cel) {
  const K = J.zerk, q = Z.zk, p = q.p, V = K.strah; q.a = cl(q.a + V.ku * (d - (V.cel ?? cel)) * dt, -V.vniz, V.vverh); const acc = cl(q.acc + q.a, V.ot, V.do); // точность копии ведёт та же цель, что и натяг: давит до испуга, потом отпускает
  T.b = { dumaet_s: cl(Math.max(p.temp, tp * K.temp_zhivoj) / acc, J.pauza.ot, J.pauza.do), oshibka: cl(K.osh_k * (1 - p.raschet) + K.osh_acc * (1 - acc), 0, K.osh_do) };
  T.ruki = cl(Math.ceil(p.ruki - 0.05), 1, K.ruki_do); T.lider = null; T.um = cl(umPocherka(K, p) * acc, 0, 1); q.accT = acc;
}
// После партии: точность копии растёт после победы игрока и падает после поражения (Роман 13.12: «80% - и растет - чтобы чуть сложнее - но ты выигрывал»). ruch — ползунок лаборатории: точность стоит.
export function zerkPosle(J, sost, pobeda) { const K = J.zerk, s = sost || { acc: K.acc0 }; return s.ruch != null ? s : { ...s, acc: +cl(s.acc + (pobeda ? K.vverh : -K.vniz), K.ot, K.do).toFixed(3) }; }
// Вылазка отчаяния: проигрывающий бот бросает половину своего Ядра на ближнюю планету игрока — Ядро худеет, и игрок может дожать.
function vylazka(J, Z, S, D) {
  const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 2); if (!hq || hq.n < J.otch.min * D.doma.hq.potolok) return;
  const c = S.doma.filter(d => d.vlad === 1 && d.tip !== 'hq').sort((a, b) => mezhdu(a, hq) - mezhdu(b, hq))[0]; if (!c) return;
  Z.otchT = S.t; if (poslat(S, D, hq.id, c.id)) S.sob.push({ tip: 'vylazka', dom: c.id });
}
// «Размен» (dirizher.json → razmen, design/neon_svobodno/ariz_razmen_2312.md): соперник сильнее и отпускает — он не стоит, а бьёт туда, где устоят. Лишние искры тратятся в деле, игрок отбивается, а не ждёт.
// Бьёт с самой полной планеты по самому крепкому месту игрока, не больше dolya_celi его защиты: планету этот удар не берёт. Планета соперника после удара пустеет наполовину — это окно для ответа.
function razmen(R, Z, S, D, d, spit) {
  if (Z.hodilT == null || S.voiny.some(w => w.vlad === 2)) Z.hodilT = S.t;
  if (spit || d > R.dolya_sil || S.t < R.ne_ranshe_s || S.t - Z.hodilT < R.stoit_s) return;
  const krep = q => q.n * bronya(S, D, q), ves = D.kom ? D.kom.max : 1, ot = S.doma.filter(q => q.vlad === 2 && q.n >= R.min).sort((a, b) => b.n - a.n);
  for (const c of S.doma.filter(q => q.vlad === 1).sort((a, b) => krep(b) - krep(a))) for (const iz of ot) { if (Math.ceil(Math.floor(iz.n) * D.posyl.dolya) * ves > krep(c) * R.dolya_celi) continue; // первая пара, у которой удар слабее защиты и дорога свободна
    const g = botZhest(S, D, [iz], c); if (poslat(S, D, iz.id, c.id, false, g ? g.t(iz) : null)) { Z.razmenov = (Z.razmenov || 0) + 1; Z.hodilT = S.t; return; } }
}
// После партии: мера идёт туда, где партия нашла равновесие. p — как у merka.posle; T — состояние бота этой партии.
export function posle(J, M, sost, p, S, T) {
  const Z = T && T.dz, R = J.mera; if (!Z) return MK.posle(M, sost, p, S);
  const sr = Z.st > 0 ? Z.sx / Z.st : Z.x0, K = Math.max(R.Kmin, R.K0 / Math.sqrt(1 + sost.n / R.n0));
  const y = p.pobeda ? 1 + R.legko * cl((p.minDol - R.ideal) / R.shir, 0, 1) : 0; // победа без испуга — «слишком легко», мера вверх смелее
  let sdvig = K * (y - Z.cel + R.pomoshch * (Math.min(0, sr - Z.x0 + R.svoboda) + Math.max(0, sr - Z.x0 - R.svobodaVverh)) + (R.var_k || 0) * (p.bVar || 0)); /* bVar — поправка варианта поля от Режиссёра (rezhisser.js): на тугом поле мера растёт смелее, на мягком — осторожнее */ if (sdvig < 0) sdvig *= R.vnizK;
  return { ...sost, n: sost.n + 1, th: cl(sost.th + cl(sdvig, -R.D, Z.urok ? 0 : R.Dvverh), M.xMin, M.xMax), temp: Z.n >= 3 ? cl(0.5 * sost.temp + 0.5 * Z.tp, J.temp.ot, J.temp.do) : sost.temp };
}
;(globalThis.__sb || (globalThis.__sb = {}))['15f90bb'] = 1;
