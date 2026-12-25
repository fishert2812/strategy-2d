// «Ум» соперника для игры без сшибки (Роман 13.12: «Он не переливает жизни себе - если на него нападаешь… чтобы он подстраивался играл по умному»).
// Разбор по ТРИЗ и замеры — design/neon_um_bota.md. Числа — neon.json → um.
// Одна мысль: прогноз планеты. Бот видит, что летит и что стоит в очереди у обеих сторон, и знает, чьей будет планета и сколько на ней искр
// в миг, когда дойдут его искры. Из прогноза сами выходят четыре приёма:
//   защита — своя планета падёт: подмога должна прийти раньше;   перехват — игрок берёт ничью: бот приходит следом и берёт её ослабшей;
//   удар в пустую — игрок услал искры с планеты: она дешёвая;     увод — планету не удержать: её искры уходят в дело, а не гибнут.
// Сила ума — T.um (0..1): доля ходов, в которые бот смотрит прогноз. В остальные он ходит по-старому (natyag.hody). Правил игры модуль не меняет.
import { svesti } from './zakony_polya.js?b=819ee4c'; // «Двойник»: летит в один конец — летит в оба
import * as ST from './stavka.js?b=819ee4c';
import { poslat, blizhVidnye, korOtkryt, vKoridore, vidno, gotova, bronya, porogNol, zasadaVkl, porohCel, pricel, sn, botFokus, botZhest } from './sim.js?b=819ee4c';
const mezhdu = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const skor = (D, d) => { const T = D.doma[d.tip]; return D.voin.skorost * (D.sop && d.vlad === 2 ? Math.max(T.skorost || 1, D.sop.skorost) * Math.min(1, D.sop.skorost) : T.skorost || 1); };
const put = (D, d, c) => (d.tip === 'chervo' && d.para === c.id && D.chervo ? D.chervo.vyhod : Math.max(0, mezhdu(d, c) - D.voin.doshel)) / skor(D, d); // секунд лёта от d до c
const uhodit = d => Math.min(Math.max(0, Math.floor(d.n)), d.ochered.reduce((s, o) => s + o.ost, 0)); // искры, что уже стоят в очереди на выход: на планете их, считай, нет
// Ответ по коридору (svob.koridor): чужая планета c только что дала залп и перезаряжается; путь от моей d к ней идёт по следу залпа — искры там быстрее и тяжелее.
// Открытый коридор есть — бот отвечает с планет, что стоят в нём (не с ближних). Бот не наводится: бьёт в середину планеты, как всегда; коридор узкий (игла) — его прямой путь в него просто не входит.
const vKor = (S, D, d, c) => { const K = D.svob && D.svob.koridor; if (!K || !c.vlad || c.vlad === d.vlad || !korOtkryt(D, c, S.t) || !gotova(S, D, d)) return null; const L = mezhdu(d, c) || 1, ux = (c.x - d.x) / L, uy = (c.y - d.y) / L;
  return [0, Math.max(0, L - K.vhod - 0.2)].some(a => vKoridore(D, c, d.x + ux * a, d.y + uy * a, ux, uy) >= K.vhod) ? K : null; };
export const polovina = (D, d) => Math.ceil((Math.floor(d.n) - d.ochered.reduce((s, o) => s + o.ost, 0)) * D.posyl.dolya);

// Всё, что уже идёт к планетам: { id планеты: [{ t, vlad, k }] } — искры в полёте и очереди на выход.
export function potoki(S, D) {
  const P = {}, v = (id, e) => (P[id] || (P[id] = [])).push(e);
  for (const w of S.voiny) if (!w.ubit && w.v >= 0) { const c = S.doma[w.v]; v(w.v, { t: Math.max(0, Math.hypot(c.x - w.x, c.y - w.y) - D.voin.doshel) / w.sk, vlad: w.vlad, k: 1 }); }
  for (const d of S.doma) { let zhdat = 0; for (const o of d.ochered) { if (o.v < 0) { zhdat += o.ost * D.voin.vyhod_s; continue; } const n = Math.min(o.ost, Math.max(0, Math.floor(d.n))) + (o.dar || 0); const p = put(D, d, S.doma[o.v]); for (let i = 0; i < n; i++) v(o.v, { t: zhdat + i * D.voin.vyhod_s + p, vlad: d.vlad, k: 1 }); zhdat += o.ost * D.voin.vyhod_s; } /* искры выходят по одной: встречные потоки у планеты съедают друг друга по искре */ }
  return svesti(S, P);
}
// Прогноз планеты c: её хозяин и искры через T секунд. sob — что к ней идёт (potoki + пробные посылы), minus — сколько искр с неё сейчас уйдёт.
// Вернёт { vlad, n, pal } — pal: секунда, когда нынешний хозяин её потеряет (или -1).
// S (если дан) — партия: броня Ядра берётся из sim.js → bronya на миг удара (svob.bronya_spad: броня тает со временем партии).
export function prognoz(D, c, sob, T, minus = 0, S = null) {
  const R = D.doma[c.tip], br0 = R.bronya || 1, br = t => S ? bronya({ t: S.t + t, osada: S.osada }, D, c) : br0; let vlad = c.vlad, n = c.n - minus, t = 0, pal = -1;
  const Z = zasadaVkl(D) && D.svob.zasada; let zb = Z && S && c.zas ? c.zas.map(e => ({ t: e.t - S.t, k: e.k })) : []; // засада: свежая подмога гасит удар первой
  for (const e of (sob || []).slice().sort((a, b) => a.t - b.t)) { if (e.t > T) break;
    if (vlad && n < R.potolok) n = Math.min(R.potolok, n + R.rost * (e.t - t)); t = e.t;
    if (e.vlad === vlad) { n += e.k; if (Z) zb.push({ t: e.t, k: e.k * (Z.ves - 1) }); } else { let u = e.k / br(e.t); if (Z) for (const z of zb) { if (u <= 0) break; if (e.t - z.t >= Z.okno_s || z.k <= 0) continue; const m = Math.min(u, z.k); z.k -= m; u -= m; }
      n -= u; if (n < porogNol(D)) { if (pal < 0 && vlad === c.vlad) pal = t; n = 1; vlad = e.vlad; zb = []; } } }
  if (vlad && n < R.potolok) n = Math.min(R.potolok, n + R.rost * (T - t));
  return { vlad, n, pal };
}
// Лучший ход бота kto с прогнозом. ruk — с каких ближних планет можно слать за ход; bezHq — Ядро игрока не цель; tolkoSvoi — только защита и Ядро (бот не уходит вперёд по планетам).
// Вернёт { c, ist, vid, ves } или null. vid: 'zashchita' | 'otvet' | 'perehvat' | 'pustaya' | 'zahvat'.
// «Порох» (svob.poroh, черновик): взять планету с порохом ценнее — порох вылетит дальше искрами взявшего.
export const porVes = (S, D, c, kto, iz) => { const P = D.svob && D.svob.poroh; if (!P || !P.vkl || !P.um || !c.por || c.vlad === kto || !iz) return 1; const L = Math.hypot(c.x - iz.x, c.y - iz.y) || 1, e = porohCel(S, D, c, kto, (c.x - iz.x) / L, (c.y - iz.y) / L), t = e && !e.sam && S.doma[e.dom]; return t && t.vlad !== kto ? 1 + P.um * Math.min(1, e.n / P.max) * ((P.um_cel || {})[!t.vlad ? 'nich' : t.tip === 'hq' ? 'hq' : 'chuzh'] ?? 1) : 1; }; // только если порох вылетит в чужую или ничью планету (um_cel: ничья дешевле, Ядро дороже); за планетой пусто — порох ляжет, ценить нечего
// Игла в бочку: порох вылетит в чужую планету или Ядро — компьютер сужает залп так, чтобы и взявшая искра, и порох (той же ширины) легли в цель за бочкой, и держит «палец», как человек (fokus.s). Прицел виден игроку (botTeleg).
export const porIgla = (S, D, d, c) => { const P = D.svob && D.svob.poroh, F = D.svob && D.svob.fokus; if (!P || !P.vkl || !F || !c.por || c.vlad === d.vlad) return null; const L = Math.hypot(c.x - d.x, c.y - d.y) || 1, e = porohCel(S, D, c, d.vlad, (c.x - d.x) / L, (c.y - d.y) / L), t = e && !e.sam && S.doma[e.dom], q = t && t.vlad !== d.vlad && pricel(S, D, d, c); if (!q) return null;
  const rb = Math.max(F.igla, Math.min(F.veer, ((D.svob.bot && D.svob.bot.igla_k) || 1) * D.svob.r_pop / Math.max(L, 2 * Math.hypot(t.x - c.x, t.y - c.y)))); return { ...q, rb, pora: S.t + F.s * (F.veer - rb) / (F.veer - F.igla) }; };
// Защита бочки: игрок целит в мою планету с порохом, и порох полетит в мою же планету за ней — подмога ценнее.
const porZash = (S, D, c, kto, T) => { const P = D.svob && D.svob.poroh, s = T && T.cel === c.id && S.doma[(T.ist || [])[0]]; if (!P || !P.vkl || !P.um || !c.por || c.vlad !== kto || !s) return 1; const L = Math.hypot(T.x - s.x, T.y - s.y) || 1, e = porohCel(S, D, c, 3 - kto, (T.x - s.x) / L, (T.y - s.y) / L); return e && !e.sam && S.doma[e.dom].vlad === kto ? 1 + P.um * Math.min(1, e.n / P.max) : 1; };
export function hod(S, D, kto, ruk = 0, bezHq = false, tolkoSvoi = false, chit = true) {
  const B = D.bot, U = D.um, moi = S.doma.filter(d => d.vlad === kto); if (!moi.length || !U) return null;
  { const z = sn(D) && sn(D).hod(S, D, kto); if (z) return z; } // «Сверхновая»: залп через спелую Звезду, когда заряд перейдёт к нему
  const P = potoki(S, D), tg = chit ? chitat(S, D, kto, P) : null, svob = new Map(); // сколько искр планета может отдать, не погибнув: вся половина, если ей ничто не грозит или её уже не спасти
  for (const d of moi) { const k = polovina(D, d); if (k < 2) continue; const tak = prognoz(D, d, P[d.id], U.vidit_s, uhodit(d), S), bez = prognoz(D, d, P[d.id], U.vidit_s, uhodit(d) + k, S); svob.set(d.id, tak.vlad !== kto ? { k, uvod: true } : bez.vlad === kto ? { k } : null); }
  let luch = null;
  for (const c of S.doma) {
    if (bezHq && c.tip === 'hq' && c.vlad !== kto) continue;
    const ist = [], proba = (P[c.id] || []).slice(); let tPosl = 0, poslano = 0, itog = null, otv = false, posl = null;
    const vKorid = D.svob && korOtkryt(D, c, S.t) ? moi.filter(d => d !== c && svob.get(d.id) && vKor(S, D, d, c) && vidno(S, D, d, c)).sort((a, b) => put(D, a, c) - put(D, b, c)) : [], blizh = vKorid.length ? vKorid.slice(0, ruk || B.istochnikov) : D.svob ? blizhVidnye(S, D, moi.filter(d => d !== c && svob.get(d.id)), c, ruk || B.istochnikov) : moi.filter(d => d !== c && svob.get(d.id)).sort((a, b) => put(D, a, c) - put(D, b, c)).slice(0, ruk || B.istochnikov); if (!blizh.length) continue;
    if (c.por && c.vlad !== kto && !vKorid.length) { const vse = blizhVidnye(S, D, moi.filter(d => d !== c && svob.get(d.id)), c, moi.length), pv = new Map(vse.map(d => [d, porVes(S, D, c, kto, d)])); if (vse.some(d => pv.get(d) > 1)) blizh.splice(0, blizh.length, ...vse.sort((a, b) => pv.get(b) - pv.get(a)).slice(0, ruk || B.istochnikov)); } // «Порох»: первым — источник, чья прямая через бочку ведёт порох в цель; при равенстве — ближний
    const moya = c.vlad === kto, t0 = moya ? U.vidit_s : put(D, blizh[0], c) + U.zapas_s, bylo = prognoz(D, c, P[c.id], t0, uhodit(c) + (tg && tg.strel.has(c.id) ? polovina(D, c) : 0), S);
    if (bylo.vlad === kto && bylo.pal < 0) continue; // и так моя (или уже берётся тем, что летит)
    for (const d of blizh) { const K = vKor(S, D, d, c), p = put(D, d, c) / (K ? K.skor : 1), k = svob.get(d.id).k, t = k * D.voin.vyhod_s + p; if (c.vlad === kto && bylo.pal >= 0 && t > bylo.pal + U.otbit_s) continue; // подмога, что опоздает надолго, — не подмога
      ist.push(d); poslano += k; otv = otv || !!K; tPosl = Math.max(tPosl, t); for (let i = 0; i < k; i++) proba.push({ t: i * D.voin.vyhod_s + p, vlad: kto, k: K ? K.ves : 1 });
      const q = posl = prognoz(D, c, proba, (moya ? Math.max(tPosl, U.vidit_s) : tPosl) + U.zapas_s, uhodit(c) + (tg && tg.strel.has(c.id) ? polovina(D, c) : 0), S); if (q.vlad === kto && q.n >= B.zapas && (!moya || q.pal < 0 || U.otbit_s > 0)) { itog = q; break; } }
    if (!itog && otv && U.otvet_ranit) itog = { n: 0, ranit: U.otvet_ranit }; const Db = U.dobivanie; if (!itog && Db && c.tip === 'hq' && c.vlad && c.vlad !== kto && posl && posl.vlad === c.vlad && bylo.n - posl.n >= Db.dolya * bylo.n) itog = { n: 0, ranit: Db.ves, dobiv: true }; /* Ядро одним залпом не взять, но серия его добьёт: залп снимает не меньше доли dolya — бить, пока броня тает (svob.bronya_spad) */ if (!itog) continue; // ответ по коридору ценен и без захвата: искры там тяжелее, стрелок пуст и заряжается
    const nado = Math.max(1, poslano - itog.n + B.zapas), vid = moya ? 'zashchita' : itog.dobiv ? 'dobivanie' : otv ? 'otvet' : c.vlad === 0 && (P[c.id] || []).some(e => e.vlad !== kto) ? 'perehvat' : c.vlad && bylo.n < c.n * U.pustaya ? 'pustaya' : 'zahvat';
    if (tolkoSvoi && !moya && c.tip !== 'hq') continue;
    const ves = (B.cena[c.tip] ?? D.doma[c.tip].cena) * (U.ves[vid] || 1) * (vid === 'otvet' && D.svob.koridor.otvet_bez_sleda ? U.ves.ten || 1 : 1) /* ответ в тени: свой коридор он не откроет, отвечать ещё выгоднее */ * (itog.ranit || 1) * (tg ? tg.ves(c) : 1) * porVes(S, D, c, kto, ist[0]) * porZash(S, D, c, kto, tg && S.teleg[3 - kto]) * ST.ves(S, D, kto, c) /* «Ставка»: подмога против иглы в Ядро отнимет у стрелка планету */ / (nado + tPosl * 2);
    if (!luch || ves > luch.ves) luch = { c, ist, vid, ves };
  }
  return luch;
}
// Точка планеты d в жесте компьютера с «Порохом» (игла в бочку) и «Ставкой» (tS — stavka.js → tochka): ширина и удержание — их, точка — общая точка жеста g (sim.js → botZhest); g null — прежний прицел каждой планеты. null — обычный залп.
export function zhestTochka(S, D, g, tS, d, c) { const q = g && g.q(d), ig = porIgla(S, D, d, c); return ig ? (q ? { ...ig, x: q.x, y: q.y } : ig) : tS ? { ...tS, ...(g ? q : pricel(S, D, d, c)) } : null; }
// Финт (um.fint): сильный ум (sila ≥ fint.sila_ot) с шансом shans держит прицел на чужой планете и отпускает без залпа (sim.js: plan.fint) — читающий тратит время на подмогу.
export function sdelat(S, D, h, sila = 0) { if (h.vid === 'zvezda') { const d = h.ist[0], B = D.svob.bot, k = d.vlad === 2 && B ? (S.r() * 2 - 1) * (S.botRazbros ?? B.razbros) : 0, dx = h.tochka.x - d.x, dy = h.tochka.y - d.y, t = { x: h.tochka.x - dy * k, y: h.tochka.y + dx * k, cel: -1 }; if (d.vlad === 2) { const f = botFokus(D, d, t); if (f.rb != null) { t.rb = f.rb; t.pora = S.t + f.derzhat; } } /* рука компьютера дрожит и держит иглу, как в обычном залпе */ const n = poslat(S, D, d.id, -1, false, t) || (d.plan ? 1 : 0); if (n) S.sob.push({ tip: 'um_zvezda', dom: h.c.id, n, vlad: d.vlad }); return n; }
  const Fn = D.um && D.um.fint; if (Fn && Fn.vkl && sila >= Fn.sila_ot && h.c.vlad && h.c.vlad !== h.ist[0].vlad && S.r() < Fn.shans) { let f = 0, n = 0; const g = botZhest(S, D, h.ist, h.c); for (const d of h.ist) { n += poslat(S, D, d.id, h.c.id, false, g ? g.t(d) : null); if (d.plan && d.plan.pora > S.t) { d.plan.fint = true; f++; } } if (f) { S.sob.push({ tip: 'um_fint', dom: h.c.id, n: f, vlad: h.ist[0].vlad }); return f; } if (n || h.ist.some(d => d.plan)) { if (n) S.sob.push({ tip: 'um_' + h.vid, dom: h.c.id, n, vlad: h.ist[0].vlad }); return n; } } /* финт не вышел (прицел не держат: залп ушёл сразу или ждёт перезарядки) — ход уже сделан, второй раз его не шлём (находка А, konkurs_1712/dovodka/kompyuter_pricel.md) */
  let n = 0; const tS = ST.tochka(S, D, h.ist, h.c); /* «Ставка»: Ядро без запаса — веером, без ставки */ const g = botZhest(S, D, h.ist, h.c); /* один жест — одна точка на все планеты (sim.js → pricelZhesta); ширину и удержание «Пороха» и «Ставки» не трогаем */ for (const d of h.ist) { const tk = zhestTochka(S, D, g, tS, d, h.c); n += poslat(S, D, d.id, h.c.id, false, tk || (g ? g.t(d) : null)) || (tk && d.plan ? polovina(D, d) : 0); } if (n) S.sob.push({ tip: 'um_' + h.vid, dom: h.c.id, n, vlad: h.ist[0].vlad }); return n; } // событие um_<приём> идёт счётом в лог партии (neon.json → logi.schitat)

// Телеграф (ТРИЗ «Прицел виден»): пока соперник держит палец, его прицел виден — S.teleg[кто] = { ist: [id], cel, x, y, rb, s } — то же, что рисует экран
// (у человека — палец, у компьютера — botTeleg, у друга — письмо по сети). Будущего ум не знает: только куда смотрит игла сейчас.
// Видит чужую иглу (держит ≥ um.teleg.s, уже rb ≤ um.teleg.rb) на свою планету — её залп кладёт в прогноз как летящий (подмога успеет),
// а стрелок вот-вот опустеет на половину (удар в стрелка). Веса — um.ves.teleg (цель) и um.ves.strelok (стрелок).
export function chitat(S, D, kto, P) { const U = D.um, Q = U.teleg, T = S.teleg && S.teleg[3 - kto]; if (!Q || !T || !(T.s >= Q.s) || !(T.rb <= Q.rb)) return null;
  const c = S.doma[T.cel], strel = new Set((T.ist || []).filter(id => S.doma[id] && S.doma[id].vlad === 3 - kto));
  if (c && c.vlad === kto) for (const id of strel) { const d = S.doma[id], k = polovina(D, d), p = put(D, d, c); for (let i = 0; i < k; i++) (P[c.id] || (P[c.id] = [])).push({ t: i * D.voin.vyhod_s + p, vlad: d.vlad, k: 1 }); }
  const Pz = D.svob && D.svob.poroh, s0 = S.doma[[...strel][0]], kz = [...strel].reduce((a, id) => a + polovina(D, S.doma[id]), 0), nz = c ? Math.max(0, c.n) * bronya(S, D, c) : 0; if (c && c.vlad === kto && c.por && Pz && Pz.vkl && s0 && kz > nz) { const L = Math.hypot(T.x - s0.x, T.y - s0.y) || 1, e = porohCel(S, D, c, 3 - kto, (T.x - s0.x) / L, (T.y - s0.y) / L), t = e && !e.sam && S.doma[e.dom], t0 = put(D, s0, c) + Math.ceil(nz) * D.voin.vyhod_s;
    if (t && t.vlad === kto) for (let i = 0; i < e.n; i++) (P[t.id] || (P[t.id] = [])).push({ t: t0 + Math.max(0, Math.hypot(t.x - c.x, t.y - c.y) - D.voin.doshel) / skor(D, { tip: c.tip, vlad: 3 - kto }) + i * Math.min(D.voin.vyhod_s, (D.svob.zalp_s || 99) / e.n), vlad: 3 - kto, k: 1 }); } // «Порох»: залп игрока возьмёт бочку — порох полетит в мою планету за ней: прогноз видит и это (подмога или увод искр)
  return { strel, ves: q => q === c && c.vlad === kto ? U.ves.teleg || 1 : strel.has(q.id) ? U.ves.strelok || 1 : 1 }; }
// Прицел компьютера, пока он «держит палец» (sim.js → botFokus: plan.pora — когда отпустит): ширина сужается от веера к plan.rb.
export function botTeleg(S, D, kto) { const F = D.svob && D.svob.fokus; if (!F) return null; const ist = S.doma.filter(d => d.vlad === kto && d.plan && d.plan.vl === kto && d.plan.rb != null && d.plan.pora > S.t); if (!ist.length) return null;
  const q = ist[0].plan, ost = q.pora - S.t, rb = Math.min(F.veer, q.rb + ost * (F.veer - F.igla) / F.s);
  return { ist: ist.filter(d => d.plan.x === q.x && d.plan.y === q.y).map(d => d.id), cel: q.cel == null ? -1 : q.cel, x: q.x, y: q.y, rb, s: F.s * (F.veer - rb) / (F.veer - F.igla) }; }
export const zvezda = (S, D, kto) => sn(D) && sn(D).hod(S, D, kto); // «Сверхновая»: ход через Звезду (natyag.js зовёт в каждый ход)
;(globalThis.__sb || (globalThis.__sb = {}))['819ee4c'] = 1;
