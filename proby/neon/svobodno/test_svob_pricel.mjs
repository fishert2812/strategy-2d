// Сторож «Прицел без прицела» в пробе «Свободный выстрел» (pricel.js, neon.json → svob.vid.us). Роман 16.12: прицел ярче выстрела,
// лишние круги и жёлтый выбор — убрать, направление — короткой линией. Сторож краснеет, если вернут кольца, золото или длинную яркую линию.
// 1. Ус короткий: на настоящих путях sim.js → luch не длиннее us.dlina и пути до цели; us.dlina — 1,5–3 клетки (поле 9 × 15,5).
// 2. Ус тусклый: яркость ряда ≤ us.yarko[1] ≤ 0,7, веер тусклее иглы, к концу тает в ноль, «свет» уса (svetUsa) ниже потолка.
// 3. Ширина честная: полуширина ряда на расстоянии s от центра планеты = max(tolsh/2, w·s).
// 4. Отзыв (otzyvy): главная цель сильнее всех и сильнее, чем больше лучей в неё; край веера слабее; мимо — пусто.
// 5. Блик (bliki): отскок от зеркала — точка на боковом крае, прямой путь — ни одной.
// 6. Колец и золота нет: ключей в neon.json, имён в main.js, ZOLOTO и list(Tkolco в участке прицела; цвета не жёлтые.
// 8. Линии и полосы после выстрела нет: svob.sled_s = 0, svob.koridor.vid.zalivka = 0 (Роман 17.12 19:26: «убери линию после того как выстрелишь ровная линия остается глупо как то»).
// 7. (снято) Сверка правил с коммитом 206fcf8 — разовая, в постоянный сторож не входит: иначе он краснел бы на любой будущей правке правил.
// node proby/neon/svobodno/test_svob_pricel.mjs — без браузера, секунды. Самопроверка: на нарочно сломанных числах и текстах проверки обязаны покраснеть.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { novayaPartiya, luch, veer } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import * as PV from './pricel.js';
const TXT = readFileSync(new URL('./neon.json', import.meta.url), 'utf8'), RAW = JSON.parse(TXT);
const MAIN = readFileSync(new URL('./main.js', import.meta.url), 'utf8');
const cfg = (f) => { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; if (f) f(P); return P; };
// Радиус планеты — как main.js → radius (r_hq, r_pop из neon.json; рост от гарнизона — тот же).
const radius = (P, d) => ((d.tip === 'hq' ? P.svob.r_hq || 0.98 : P.svob.r_pop || 0.74) + Math.min(60, d.n) * 0.0045) * (P.popkorn && d.tip !== 'hq' ? P.popkorn.razmer : 1);
const putDo = T => { let p = 0; for (let k = 1; k < T.length; k++) { if (T[k].razryv) break; p += Math.hypot(T[k].x - T[k - 1].x, T[k].y - T[k - 1].y); } return p; };
const EPS = 1e-6;
// Потолок «света» уса (svetUsa ≈ ∫ 2h·a ds). Оценка сверху: 2 · h_max · A · dlina / (spad + 1), где (1 − u)^spad в среднем 1/(spad + 1).
// Сегодня (dlina 2,2, spad 1,3, r планеты ≤ 1,25): игла — h ≤ max(0,05; 0,012 · 3,45) = 0,05, A 0,6 → 0,057; веер — h ≤ 0,14 · 3,45 = 0,48, A 0,2 → 0,19.
// На настоящих путях вышло меньше: игла ≈ 0,053, веер ≈ 0,09 (у края планеты веер ещё узкий). Потолок с запасом ~1,5–1,7: игла 0,08, веер 0,15.
// Для сравнения: прежний луч до цели (5–10 клеток, яркость 0,8–1) давал «свет» в десятки раз больше.
const POTOLOK = { igla: 0.08, veer: 0.15 };

// Проверки 1–5 на числах P. Вернёт { bed, pas }.
function pravilo(P) { const bed = [], nado = (u, chto) => { if (!u) bed.push(chto); }, K = P.svob.vid && P.svob.vid.us, F = P.svob.fokus, pas = { putej: 0, korot: 0 };
  if (!K || !F) { bed.push('нет svob.vid.us или svob.fokus'); return { bed, pas }; }
  nado(K.dlina >= 1.5 && K.dlina <= 3, `us.dlina ${K.dlina} вне коридора 1,5–3 клетки — не «небольшая линия»`);
  nado(Array.isArray(K.yarko) && K.yarko[0] < K.yarko[1] && K.yarko[1] <= 0.7, `us.yarko ${JSON.stringify(K.yarko)}: игла ярче 0,7 или веер не тусклее иглы`);
  const vid = [['veer', F.veer, 0], ['igla', F.igla, 1]]; let svet = { veer: 0, igla: 0 }, dlMax = 0, aMax = 0, hPlohoj = null, konecA = 0, shirePlohoj = null;
  for (const seed of [1, 2, 3, 4, 5, 6]) { const S = novayaPartiya(P, seed);
    for (const d of S.doma) { if (d.y > 0) continue; /* стреляем со своей половины: близкие и дальние цели */ const r0 = radius(P, d);
      for (const c of S.doma) { if (c === d) continue; const L = luch(S, P, d, c.x, c.y, -1), put = putDo(L.tochki); pas.putej++; const R = {};
        for (const [im, w, q] of vid) { const U = PV.us(L.tochki, r0, w, q, K); R[im] = U; if (!U.length) continue; const dl = PV.dlinaUsa(U); dlMax = Math.max(dlMax, dl);
          nado(dl <= K.dlina + EPS, `ус ${dl.toFixed(2)} длиннее us.dlina ${K.dlina} (поле ${seed}, ${d.id}→${c.id})`);
          nado(r0 + dl <= put + EPS, `ус ${dl.toFixed(2)} от края длиннее пути до цели ${(put - r0).toFixed(2)} (поле ${seed}, ${d.id}→${c.id})`);
          if (r0 + K.dlina > put) pas.korot++;
          let s = r0; for (let i = 0; i < U.length; i++) { if (i) s += Math.hypot(U[i].x - U[i - 1].x, U[i].y - U[i - 1].y); const h = Math.max(K.tolsh / 2, w * s); aMax = Math.max(aMax, U[i].a);
            if (Math.abs(U[i].h - h) > 1e-4 && !hPlohoj) hPlohoj = `${im}: ряд ${i} на ${s.toFixed(2)} кл. полуширина ${U[i].h.toFixed(3)}, ждал ${h.toFixed(3)}`;
            nado(U[i].a <= K.yarko[1] + EPS, `ряд ярче us.yarko[1]: ${U[i].a}`); }
          konecA = Math.max(konecA, U[U.length - 1].a); svet[im] = Math.max(svet[im], PV.svetUsa(U)); }
        if (R.veer.length && R.igla.length) { const AV = Math.max(...R.veer.map(x => x.a)), AI = Math.max(...R.igla.map(x => x.a)), j = Math.min(R.veer.length, R.igla.length) - 1;
          nado(AV < AI, `веер (${AV.toFixed(2)}) не тусклее иглы (${AI.toFixed(2)})`); if (!(R.veer[j].h > R.igla[j].h) && !shirePlohoj) shirePlohoj = `ряд ${j}: веер ${R.veer[j].h}, игла ${R.igla[j].h}`; } } } }
  nado(!hPlohoj, `ширина уса нечестная — ${hPlohoj}`); nado(!shirePlohoj, `веер не шире иглы — ${shirePlohoj}`);
  nado(konecA < 0.02, `ус не тает к концу: последний ряд яркость ${konecA.toFixed(3)}`);
  nado(svet.igla <= POTOLOK.igla, `«свет» уса иглы ${svet.igla.toFixed(3)} выше потолка ${POTOLOK.igla}`); nado(svet.veer <= POTOLOK.veer, `«свет» уса веера ${svet.veer.toFixed(3)} выше потолка ${POTOLOK.veer}`);
  Object.assign(pas, { dlMax, aMax, konecA, svet });
  // 4. Отзыв: лучи веера (как sim.js → veer), glav — ось залпа
  const n = 7, lu = (k, kuda, drug = -1, kd = 0) => Array.from({ length: n }, (_, i) => ({ dom: i < k ? kuda : i < k + kd ? drug : -1 }));
  const sily = [1, 3, 5, 7].map(k => PV.otzyvy(lu(k, 4), 4, -1, K)[4]);
  nado(sily.every((x, i) => i === 0 || x > sily[i - 1]) && sily[3] <= 1 + EPS, `отзыв главной цели не растёт с долей лучей: ${sily.map(x => x && x.toFixed(2))}`);
  const kr = PV.otzyvy(lu(5, 4, 6, 2), 4, -1, K); nado(kr[6] > 0 && kr[6] < kr[4], `планета на краю веера отзывается не слабее главной: ${JSON.stringify(kr)}`);
  const mimo = PV.otzyvy(lu(0, -1), -1, -1, K); nado(Object.keys(mimo).length === 0, `мимо — а кто-то отозвался: ${JSON.stringify(mimo)}`);
  { const S = novayaPartiya(P, 1), d = S.doma[0], c = S.doma[4], V = veer(S, P, d, c.x, c.y, -1, F.veer, n), o = PV.otzyvy(V.luchi, V.dom, -1, K), ids = Object.keys(o);
    pas.otzyv = o; nado(V.dom >= 0 && ids.every(id => +id === V.dom || o[id] < o[V.dom]), `настоящий веер: главная цель ${V.dom} не сильнее всех ${JSON.stringify(o)}`); }
  pas.sily = sily;
  // 5. Блик: зеркала во весь край, без камней и порталов
  { const S = novayaPartiya(P, 1); S.kamni = []; S.portaly = []; const V = P.pole.vys / 2, pol = P.pole.shir / 2; S.zerkala = [{ s: -1, y0: -V, y1: V }, { s: 1, y0: -V, y1: V }];
    const d = S.doma[0], Lo = luch(S, P, d, d.x + 4, d.y + 3, -1), Lp = luch(S, P, d, S.doma[1].x, S.doma[1].y, -1), bo = PV.bliki(Lo.tochki, pol), bp = PV.bliki(Lp.tochki, pol);
    pas.blik = [bo.length, bp.length]; nado(bo.length >= 1 && bo.every(b => Math.abs(Math.abs(b.x) - pol) < 0.15), `отскок от зеркала без блика на краю: ${JSON.stringify(bo)}`); nado(bp.length === 0, `прямой путь дал блик: ${JSON.stringify(bp)}`); }
  return { bed, pas }; }

// 6. Колец и золота нет: текст neon.json и main.js
const KLYUCHI = ['cel_kolco', 'cel_kolco_r', 'schet', 'konus', 'veer_kraj', 'veer_tochka', 'mimo_luch', 'konec_kolco', 'usil_cvet', 'usil_kolco'], IMENA = ['svKol', 'svUgroza', 'svChuzhKv', 'kolcoSchet', 'usil_cvet'];
const zhelt = h => { const v = parseInt(String(h).replace('#', ''), 16); if (!(v >= 0)) return true; const r = v >> 16 & 255, b = v & 255; return b < r - 0x20; };
function tekst(txt, main) { const bed = [], nado = (u, chto) => { if (!u) bed.push(chto); }; let D; try { D = JSON.parse(txt); } catch (e) { return ['neon.json не читается: ' + e.message]; }
  const V = D.svob && D.svob.vid; if (!V) return ['нет svob.vid'];
  const obhod = (o, p) => { if (o && typeof o === 'object') for (const k in o) { nado(!KLYUCHI.includes(k), `в neon.json вернулся ключ прицела ${p}.${k}`); obhod(o[k], p + '.' + k); } }; obhod(V, 'svob.vid');
  nado(!(D.svob.proshivka && 'vid' in D.svob.proshivka), 'в neon.json вернулся svob.proshivka.vid'); nado(!(V.chuzhoj && 'ugroza' in V.chuzhoj), 'в neon.json вернулся svob.vid.chuzhoj.ugroza');
  nado(V.dolet && !zhelt(V.dolet.cvet), `svob.vid.dolet.cvet ${V.dolet && V.dolet.cvet} жёлтый`); nado(D.svob.zerkala && !zhelt(D.svob.zerkala.cvet), `svob.zerkala.cvet ${D.svob.zerkala && D.svob.zerkala.cvet} жёлтый`);
  nado(!(D.svob.koridor && D.svob.koridor.vid && D.svob.koridor.vid.zalivka), 'svob.koridor.vid.zalivka: после выстрела остаётся ровная полоса следа залпа');
  nado(!D.svob.sled_s, `svob.sled_s ${D.svob.sled_s}: после выстрела остаётся ровная линия (Роман 17.12: «убери линию после того как выстрелишь»)`);
  nado(!main.includes('svMestMoya() && !d &&'), 'main.js: касание «Мести» снова теряется рядом с любой планетой (условие !d: domPod ловит 1,25 клетки от центра); проба design/neon_svobodno/zakony23_1612/mest_ryadom.mjs');
  nado(main.includes('svPlusy.push('), 'main.js: «+1» у планеты снова ставится мимо svMesto и ложится на подписи (проба design/neon_svobodno/dovodka_1712/plus_naezd.mjs)');
  nado(main.split('svChto(').length - 1 >= 4 && !main.includes('luch(S, P, d, q.x, q.y, q.cel)'), 'main.js: прогноз чужого прицела снова считает сам, мимо svChto (у стрелка и у соперника отзовутся разные планеты; проба design/neon_svobodno/dovodka_1712/prognoz_vdvoem.mjs)');
  for (const im of IMENA) nado(!main.includes(im), `в main.js вернулось имя ${im}`);
  const M = main.split('\n'), a = M.findIndex(l => l.startsWith('  let zahv = -1, usil = 1;')), b = M.findIndex(l => l.startsWith('  ni = svChuzhPr(ni); svTeleg();'));
  nado(a >= 0 && b > a, `в main.js не найден участок прицела (${a + 1}–${b + 1})`);
  if (a >= 0 && b > a) for (let i = a; i <= b; i++) { if (M[i].trimStart().startsWith('else if (drag) for')) continue; /* старая игра без svob */
    nado(!M[i].includes('ZOLOTO'), `main.js:${i + 1}: золото в прицеле (ZOLOTO)`); nado(!M[i].includes('list(Tkolco'), `main.js:${i + 1}: кольцо в прицеле (list(Tkolco)`); }
  return bed; }

let oshibok = 0, shagov = 0; const ok = (usl, chto) => { shagov++; if (!usl) { oshibok++; console.log('  ПРОВАЛ: ' + chto); } };
const R = pravilo(cfg()); for (const b of R.bed) ok(false, b); ok(R.bed.length === 0, 'правило уса, отзыва и блика');
const T = tekst(TXT, MAIN); for (const b of T) ok(false, b); ok(T.length === 0, 'колец и золота нет');
// 8. Ус после зеркала (usOtskok): зеркало дальше длины уса — второй короткий ус от точки касания, тусклее первого; зеркало близко или пути через зеркало нет — пусто.
function otskok(K) { const bed = [], nado = (u, chto) => { if (!u) bed.push(chto); }, O = K.otskok, pol = 4.5;
  if (!O) return ['нет svob.vid.us.otskok']; nado(O[0] > 0.5 && O[0] <= K.dlina, `us.otskok[0] ${O[0]}: второй ус длиннее первого или короче 0,5`); nado(O[1] > 0.3 && O[1] < 1, `us.otskok[1] ${O[1]}: второй ус не тусклее первого`);
  const dal = [{ x: 0, y: -5 }, { x: pol, y: 0 }, { x: 0, y: 5 }], bliz = [{ x: 3.5, y: 0 }, { x: pol, y: 1 }, { x: 0, y: 6 }], pryamo = [{ x: 0, y: -5 }, { x: 0, y: 5 }];
  for (const q of [0, 1]) { const U = PV.usOtskok(dal, 0.8, q ? 0.012 : 0.14, q, K, pol), U1 = PV.us(dal, 0.8, q ? 0.012 : 0.14, q, K);
    nado(U.length > 1, 'зеркало далеко, а второго уса нет'); if (U.length < 2) continue; const dl = PV.dlinaUsa(U);
    nado(dl <= O[0] + EPS, `второй ус ${dl.toFixed(2)} длиннее us.otskok[0]`); nado(Math.abs(U[0].x - pol) < 0.01 && Math.abs(U[0].y) < 0.01, 'второй ус начат не в точке касания зеркала');
    nado(U[U.length - 1].x < U[0].x && U[U.length - 1].y > U[0].y, 'второй ус идёт не по отражённому пути'); nado(U[U.length - 1].a < 0.01, 'второй ус не тает к концу');
    nado(Math.max(...U.map(r => r.a)) < Math.max(...U1.map(r => r.a)), 'второй ус ярче первого'); }
  nado(PV.usOtskok(bliz, 0.8, 0.012, 1, K, pol).length === 0, 'зеркало ближе длины уса, а второй ус есть (первый уже гнётся на нём)');
  nado(PV.usOtskok(pryamo, 0.8, 0.012, 1, K, pol).length === 0, 'путь прямой, а второй ус есть');
  return bed; }
const Ot = otskok(RAW.svob.vid.us); for (const b of Ot) ok(false, b); ok(Ot.length === 0, 'ус после зеркала');
// 9. Перелив своим (celPalca): палец в любом месте круга своей планеты — цель она (cel = её id). Иначе между «источник» и «цель» щель, и перелить нельзя.
function pereliv(P, radCel = radius, zap = P.svob.palec_zapas) { const rad = radius; if (!(zap >= 0.2 && zap <= 0.6)) return [`svob.palec_zapas ${zap}: запас под палец вне 0,2–0,6 клетки`]; const bed = [], C = P.svob; let toch = 0;
  for (const seed of [1, 2, 3]) { const S = novayaPartiya(P, seed); for (const d of S.doma) if (d.tip !== 'hq' && d.y < 0) d.vlad = 1;
    for (const d of S.doma) { if (d.vlad !== 1) continue; const r = rad(P, d); for (const dolya of [0, 0.3, 0.6, 0.8, 0.95, 1 + 0.8 * (C.palec_zapas || 0) / r]) for (let u = 0; u < 8; u++) { const x = d.x + Math.cos(u * Math.PI / 4) * r * dolya, y = d.y + Math.sin(u * Math.PI / 4) * r * dolya;
      if (S.doma.some(q => q !== d && Math.hypot(q.x - x, q.y - y) < Math.hypot(d.x - x, d.y - y))) continue; toch++;
      const m = PV.celPalca(S.doma, x, y, C.magnit, C.magnit_svoj, q => radCel(P, q), zap); if (m.cel !== d.id) { bed.push(`палец на своей планете ${d.id} (доля радиуса ${dolya}) — цель ${m.cel}, перелив не выйдет (поле ${seed})`); break; } } } }
  if (toch < 100) bed.push(`перелив: проверено точек ${toch}, мало`);
  if (!MAIN.includes('PV.celPalca(') || !MAIN.includes("g.ist.delete(g.tk.dom.id)")) bed.push('main.js: цель под пальцем считает не celPalca или своя планета-цель остаётся источником');
  return bed; }
const Pl = pereliv(cfg()); for (const b of Pl) ok(false, b); ok(Pl.length === 0, 'перелив своим: палец на своей планете — цель она');
// 7. Правила не тронуты
const git = 'не сверяются: вид прицела не трогает sim.js (в PR прицела 16.12 сверено руками)';
// Самопроверка: порча обязана дать красное; ошибка внутри порчи — тоже красное, тест не падает
const krasno = f => { try { return f(); } catch (e) { return true; } };
const porchi = {
  'us.dlina = 99': () => pravilo(cfg(P => { P.svob.vid.us.dlina = 99; })).bed.length > 0,
  'us.yarko = [1, 1]': () => pravilo(cfg(P => { P.svob.vid.us.yarko = [1, 1]; })).bed.length > 0,
  'ус не тает (spad 0)': () => pravilo(cfg(P => { P.svob.vid.us.spad = 0; })).bed.length > 0,
  'след выстрела вернулся (sled_s 3)': () => tekst(TXT.replace('"sled_s":0,', '"sled_s":3,'), MAIN).length > 0,
  'полоса следа залпа вернулась (zalivka 0.12)': () => tekst(TXT.replace('"zalivka":0,', '"zalivka":0.12,'), MAIN).length > 0,
  'касание «Мести» снова теряется у планеты': () => tekst(TXT, MAIN.replace('svMestMoya() && !(d && d.vlad === 1', 'svMestMoya() && !d && !(d && d.vlad === 1')).length > 0,
  '«+1» снова мимо svMesto': () => tekst(TXT, MAIN.replace('svPlusy.push(', 'svPlusy.zzz(')).length > 0,
  'чужой прогноз снова мимо svChto': () => tekst(TXT, MAIN + '\n// luch(S, P, d, q.x, q.y, q.cel)').length > 0,
  'в neon.json вернулся schet': () => tekst(TXT.replace('"us":{', '"schet":{"r":1},"us":{'), MAIN).length > 0,
  'в main.js вернулось ZOLOTO в прицел': () => { const M = MAIN.split('\n'), a = M.findIndex(l => l.startsWith('  let zahv = -1, usil = 1;')); M[a + 2] += ' list(Tkolco, 1).color.copy(ZOLOTO);'; return tekst(TXT, M.join('\n')).length > 0; },
  'us.otskok = [9, 1]': () => otskok({ ...RAW.svob.vid.us, otskok: [9, 1] }).length > 0,
  'второй ус и у близкого зеркала': () => otskok({ ...RAW.svob.vid.us, dlina: 0.1 }).length > 0,
  'своя планета ловит палец только у центра': () => pereliv(cfg(), () => 0).length > 0,
  'запаса под палец нет': () => pereliv(cfg(P => { P.svob.palec_zapas = 0; })).length > 0,
  'зеркало жёлтое': () => tekst(TXT.replace('"cvet":"#cfd3ff"', '"cvet":"#ffd84a"'), MAIN).length > 0,
};
const sam = []; for (const [im, f] of Object.entries(porchi)) { const k = krasno(f); sam.push(`${im}: ${k ? 'красное' : 'ЗЕЛЁНОЕ'}`); ok(k, `самопроверка: порча «${im}» не дала красного`); }
const p = R.pas, r2 = x => x == null ? '—' : Math.round(x * 1000) / 1000;
console.log(`ПАСПОРТ: заказано: ус ≤ ${RAW.svob.vid.us.dlina} кл. и тусклый (≤ ${RAW.svob.vid.us.yarko[1]}), ширина max(tolsh/2, w·s), отзыв по доле лучей, блик на зеркале, без колец и золота, правила в этом стороже не сверяются; вышло: путей ${p.putej} (короче уса ${p.korot}), ус до ${r2(p.dlMax)} кл., яркость до ${r2(p.aMax)}, конец ${r2(p.konecA)}, свет игла/веер ${r2(p.svet && p.svet.igla)}/${r2(p.svet && p.svet.veer)} (потолок ${POTOLOK.igla}/${POTOLOK.veer}), отзыв 1/3/5/7 лучей ${(p.sily || []).map(r2).join('/')}, блики отскок/прямо ${p.blik}, правила: ${git}; самопроверка: ${sam.join('; ')}`);
console.log(oshibok ? `svob_pricel: ПРОВАЛОВ ${oshibok} из ${shagov}` : `svob_pricel: ок, проверок ${shagov}`); process.exit(oshibok ? 1 : 0);
