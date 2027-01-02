import { sozdat as sozdatSN } from './sverhnovaya.js';
import * as STR from './strazhi.js'; // стражи: своё правило и вторая жизнь (D.strazh)
import * as ZP from './zakony_polya.js'; // закон поля «Двойник»
import * as VT from './vertushka.js'; // «Портал-пушка» (svob.vertushka)
import * as ST from './stavka.js'; // «Ставка» (svob.stavka): чужое Ядро берёт только видимая игла
// Правила «Башен» без экрана: поле, рост гарнизонов, отряды, захват, бот. Числа — bashni.json.
// Владелец: 0 ничей, 1 игрок (синие, внизу), 2 соперник (красные, вверху).

export function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const mezhdu = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// «Сверхновая» (svob.sverhnovaya, sverhnovaya.js): один экземпляр правила на раздел чисел.
const SNK = new WeakMap();
export const sn = D => { const K = D.svob && D.svob.sverhnovaya; if (!K || !K.vkl) return null; let x = SNK.get(K); if (!x) SNK.set(K, x = sozdatSN({ luch, gotova, zalp, bronya }, K)); return x; };

// Поле зеркальное через середину: расклад каждый раз новый, но честный.
export function novayaPartiya(D, seed, uroven = 0) {
  const r = rng(seed), P = D.pole;
  const doma = [];
  const dom = (x, y, tip, vlad, n) => { doma.push({ id: doma.length, x, y, tip, vlad, n, ochered: [], strel: 0, udar: 0 }); };
  const A = D.urok || D.ur, yx = A && A.yadro || 0; // поле нарочно, без случая: узел-урок или уровень блока (urovni.json); yadro — сдвиг своего Ядра вбок, чужое стоит зеркально (karty.js)
  dom(yx, -P.hq_y, 'hq', 1, D.doma.hq.start);
  dom(-yx || 0, P.hq_y, 'hq', 2, D.doma.hq.start);
  if (A) for (const [x, y, tip, n, zerk, vlad = 0] of A.doma) { dom(x, y, tip, vlad, n); if (zerk) dom(-x, -y, tip, vlad && 3 - vlad, n); } // узел-урок: поле нарочно, без случая
  if (A && A.chervo && D.chervo) { const [x, y, n] = A.chervo, a = doma.length; dom(x, y, 'chervo', 0, n); dom(-x, -y, 'chervo', 0, n); doma[a].para = a + 1; doma[a + 1].para = a; } // урок Червоточины: пара на месте
  const tipy = ['korzina', 'korobok', 'katushka'];
  const par = A ? 0 : P.par[0] + Math.floor(r() * (P.par[1] - P.par[0] + 1));
  const ser = P.seredina[Math.floor(r() * P.seredina.length)];
  const otTrona = D.popkorn ? D.popkorn.ot_trona : 0, svobodno = (x, y) => doma.every(d => Math.hypot(d.x - x, d.y - y) >= (d.tip === 'hq' ? Math.max(P.mezhdu, otTrona) : P.mezhdu)) && Math.hypot(x + x, y + y) >= P.mezhdu;
  if (!A && ser === 1) dom(0, 0, tipy[Math.floor(r() * 3)], 0, Math.round(D.nichyi.seredina[0] + r() * (D.nichyi.seredina[1] - D.nichyi.seredina[0])));
  if (!A && ser === 2) { const x = 1.9 + r() * 1.3, t = tipy[Math.floor(r() * 3)], n = Math.round(D.nichyi.seredina[0] + r() * (D.nichyi.seredina[1] - D.nichyi.seredina[0])); dom(-x, 0, t, 0, n); dom(x, 0, t, 0, n); }
  const chv = !A && !!D.chervo && r() < D.chervo.shans; // червоточина встаёт вместо одной обычной пары: планет на поле столько же
  let est = 0, popytki = 0;
  while (est < par - (chv ? 1 : 0) && popytki++ < 400) {
    const x = (r() * 2 - 1) * P.kraj_x, y = -(P.niz_y[0] + r() * (P.niz_y[1] - P.niz_y[0]));
    if (!svobodno(x, y)) continue;
    const t = est === 0 ? 'korzina' : tipy[Math.floor(r() * 3)]; // одна корзина рядом есть всегда: первая цель понятна
    const n = Math.round(D.nichyi.garnizon[0] + r() * (D.nichyi.garnizon[1] - D.nichyi.garnizon[0]));
    dom(x, y, t, 0, n); dom(-x, -y, t, 0, n); est++;
  }
  if (chv) { const C = D.chervo; // червоточина: зеркальная пара, по одной на каждой половине; искры из одной в другую прыгают мигом
    for (let i = 0; i < 80; i++) { const x = (r() * 2 - 1) * P.kraj_x, y = -(C.y[0] + r() * (C.y[1] - C.y[0])); if (!svobodno(x, y)) continue;
      const n = Math.round(C.garnizon[0] + r() * (C.garnizon[1] - C.garnizon[0])), a = doma.length; dom(x, y, 'chervo', 0, n); dom(-x, -y, 'chervo', 0, n); doma[a].para = a + 1; doma[a + 1].para = a; break; } }
  if (D.syurpriz && doma.length >= 4) { doma[doma.length - 1].dar = doma[doma.length - 2].dar = true; } // подарок над последней парой ничьих
  if (D.sop) { // причуда соперника (lestnica.js): запас на Троне, Пушка с начала; конец червоточины Пушкой не становится
    doma[1].n += D.sop.start; if (D.sop.pushka) { const c = doma.filter(d => d.vlad === 0 && d.para == null).sort((a, b) => mezhdu(a, doma[1]) - mezhdu(b, doma[1]))[0]; if (c) { c.tip = 'katushka'; c.vlad = 2; c.n = D.lestnica.pushka_n; } } }
  if (D.cel && D.cel.tip === 'derzhis') doma[1].n = Math.round(doma[1].n * D.cel.k); // «Продержись»: у соперника в Ядре в k раз больше
  const sv = D.svob ? svobPole(D, seed, doma) : null; // свободный выстрел: камни и портал ставит свой счётчик случая, планеты те же, что без пробы
  const S = { ...(sv || {}), t: 0, doma, voiny: [], sob: [], itog: 0, botT: D.urok && D.urok.son_s != null ? D.urok.son_s : Math.max(D.bot.pervyj_hod_s, D.svob && D.svob.bot ? D.svob.bot.start_s : 0), uroven: Math.max(0, Math.min(D.bot.dumaet_s.length - 1, uroven)), r, sled: 1, poslano: 0, bezRad: -(D.rezh ? D.rezh.razgon_s : 0), podarokT: -99, kombo: 0, komboT: -99, rezhim: '', poslT: -99, zevokDo: -1, zevokSled: 0, volny: [], uzly: [] };
  if (VT.vkl(D)) VT.polozhit(VT.vkl(D), S, d => rPop(D, d));
  STR.postavit(S, D); ZP.start(S, D);
  if (sn(D)) sn(D).postavit(S, D); // «Сверхновая»: Звезда в середине
  return S;
}

// ── Свободный выстрел (проба /neon/svobodno/, числа — neon.json → svob; разбор — design/neon_svobodno/svobodnyj_vystrel.md) ──
// Искра летит по прямой туда, куда показал палец, и входит в первую планету на пути. Края поля сбоку отражают её otskok раз, верх и низ — нет.
// Камень гасит искру. Портал переносит её в парный, направление то же. Ветер сносит: искра сама к цели не поворачивает.
export const kamenXY = (k, t) => k.R ? { x: k.cx + k.R * Math.cos(k.f + k.w * t), y: k.cy + k.R * Math.sin(k.f + k.w * t) } : { x: k.cx, y: k.cy };
export const rPop = (D, d) => d.rk != null ? D.svob.r_pop * d.rk : (d.tip === 'hq' ? D.svob.r_hq : D.svob.r_pop) * (D.popkorn && d.tip !== 'hq' ? D.popkorn.razmer || 1 : 1);
// Авторское поле уровня похода (urovni.json → sv, кладёт vUroven в D.svUr): камни и порталы на месте, без случая. Задана половина поля, вторую даёт зеркало (x, y) → (−x, −y).
// Камень { cx, cy, r } стоит; { cx, cy, R, f, w, r } ходит по кругу. Портал { a: [x, y], b: [x, y] } — пара; пара, что сама себе зеркало (a = −b), не удваивается. sv: null — поле без камней и порталов.
// Зеркала: участки бокового края, которые отражают искру { s: −1 левый | 1 правый, y0, y1 }. Край вне зеркала искру гасит. У поля автора: sv.zerkala (одна половина, вторую строит симметрия) или — для мотивов с отскоком (svob.zerkala.motivy) — оба края целиком.
// Расстояние от точки до отрезка между Ядрами (svob.kamni.ot_osi).
const osHq = (doma, x, y) => { const h = doma.filter(d => d.tip === 'hq'); if (h.length < 2) return 1e9; const ax = h[1].x - h[0].x, ay = h[1].y - h[0].y, L2 = ax * ax + ay * ay || 1, u = Math.max(0, Math.min(1, ((x - h[0].x) * ax + (y - h[0].y) * ay) / L2)); return Math.hypot(x - h[0].x - ax * u, y - h[0].y - ay * u); };
export function svAvtor(sv, D) { const kamni = [], portaly = [], zerkala = []; if (!sv) return { kamni, portaly, zerkala };
  const Z = D && D.svob.zerkala, V = D ? D.pole.vys / 2 : 7.75; if (sv.zerkala) for (const z of sv.zerkala) { zerkala.push({ s: z.s, y0: z.y0, y1: z.y1 }, { s: -z.s, y0: -z.y1, y1: -z.y0 }); } else if (Z && (sv.motivy || []).some(m => Z.motivy.includes(m))) zerkala.push({ s: -1, y0: -V, y1: V }, { s: 1, y0: -V, y1: V });
  for (const k of sv.kamni || []) { const cx = k.cx || 0, cy = k.cy || 0; kamni.push(k.R ? { cx, cy, R: k.R, f: k.f || 0, w: k.w, r: k.r } : { cx, cy, r: k.r }); if (!k.R && !cx && !cy) continue; kamni.push(k.R ? { cx: -cx, cy: -cy, R: k.R, f: (k.f || 0) + Math.PI, w: k.w, r: k.r } : { cx: -cx, cy: -cy, r: k.r }); }
  const para = (a, b) => { const i = portaly.length, cv = (i / 2) % 2; portaly.push({ x: a[0], y: a[1], para: i + 1, cv }, { x: b[0], y: b[1], para: i, cv }); };
  for (const p of sv.portaly || []) { para(p.a, p.b); if (Math.hypot(p.a[0] + p.b[0], p.a[1] + p.b[1]) > 1e-6) para([-p.a[0], -p.a[1]], [-p.b[0], -p.b[1]]); }
  return { kamni, portaly, zerkala }; }
function svobPole(D, seed, doma) {
  if (D.svUr !== undefined) return svAvtor(D.svUr, D); // уровень похода: поле автора (реванш — то же поле)
  const C = D.svob, P = D.pole, r = rng((seed ^ 0x5bd1e995) >>> 0), kamni = [], portaly = [];
  const daleko = (x, y, zapas) => doma.every(d => Math.hypot(d.x - x, d.y - y) >= rPop(D, d) + zapas);
  const K = C.kamni, par = K.par[0] + Math.floor(r() * (K.par[1] - K.par[0] + 1));
  for (let i = 0; i < par; i++) { const rk = K.r[0] + r() * (K.r[1] - K.r[0]); let ok = false;
    if (r() < K.krug) for (let j = 0; j < 12 && !ok; j++) { const R = K.krug_R[0] + r() * (K.krug_R[1] - K.krug_R[0]), f = r() * 6.283, w = (r() < 0.5 ? -1 : 1) * K.krug_w; // пара камней кружит вокруг середины: ворота, которые ходят
      let chisto = kamni.every(k => !k.R || Math.abs(k.R - R) > k.r + rk + 0.3); for (let a = 0; a < 24 && chisto; a++) chisto = daleko(R * Math.cos(a * 0.2618), R * Math.sin(a * 0.2618), rk + K.ot_planety);
      if (chisto) { kamni.push({ cx: 0, cy: 0, R, f, w, r: rk }, { cx: 0, cy: 0, R, f: f + Math.PI, w, r: rk }); ok = true; } }
    for (let j = 0; j < 40 && !ok; j++) { const x = (r() * 2 - 1) * (P.shir / 2 - rk), y = -(K.y[0] + r() * (K.y[1] - K.y[0])); if (!daleko(x, y, rk + K.ot_planety) || doma.some(d => d.tip === 'hq' && Math.hypot(d.x - x, d.y - y) < (K.ot_yadra || 0)) /* камень не стоит перед самым Ядром: первые выстрелы не гаснут */ || K.ot_osi != null && osHq(doma, x, y) < rk + K.ot_osi /* камень не стоит на прямой между Ядрами: одинокое Ядро не прячется за ним до конца партии */ || kamni.some(k => !k.R && Math.hypot(k.cx - x, k.cy - y) < k.r + rk + 0.6)) continue; kamni.push({ cx: x, cy: y, r: rk }, { cx: -x, cy: -y, r: rk }); ok = true; } }
  const T = C.portal; if (r() < T.shans) for (let j = 0; j < 60; j++) { const x = (r() * 2 - 1) * (P.shir / 2 - T.r - 0.3), y = -(T.y[0] + r() * (T.y[1] - T.y[0]));

    const chisto = (x, y) => daleko(x, y, T.r + T.ot_planety) && !kamni.some(k => { const L = Math.hypot(k.cx - x, k.cy - y) - (k.R || 0); return Math.abs(L) < k.r + T.r + 0.4; });
    if (Math.abs(x) < T.ot_osi || !chisto(x, y) || !chisto(-x, y)) continue; portaly.push({ x, y, para: 1, cv: 0 }, { x, y: -y, para: 0, cv: 0 }, { x: -x, y: -y, para: 3, cv: 1 }, { x: -x, y, para: 2, cv: 1 }); break; } // две пары «низ ↔ верх» по своей стороне поля: портал переносит искру вверх или вниз, вбок не сдвигает. Пара наискось дала бы из Ядра прямой путь в Ядро соперника
  const zerkala = [], Zk = C.zerkala; if (Zk && r() < Zk.shans) { const dl = Zk.dlina[0] + r() * (Zk.dlina[1] - Zk.dlina[0]), yc = (r() * 2 - 1) * Zk.y, sd = r() < 0.5 ? -1 : 1; zerkala.push({ s: sd, y0: yc - dl / 2, y1: yc + dl / 2 }, { s: -sd, y0: -yc - dl / 2, y1: -yc + dl / 2 }); } // случайное поле: пара зеркал на краях (или ни одного)
  return { kamni, portaly, zerkala };
}
// Один шаг свободной искры w. Вернёт 0 — летит дальше; { dom } — вошла в планету; 'kamen' — сгорела о камень; 'mimo' — ушла за край. zhivaya: настоящая искра пишет события, пробная (луч прицела) — нет.
// Обходной удар тяжелее прямого: отскок от края и портал умножают вес искры (svob.usil), не выше max. Так хитрый путь стоит прицела.
const svUsil = (S, D, w, k) => { const C = D.svob; if (!C.usil || w.vert != null) return; /* портал-пушка уже дала залпу свою силу */ if (C.usil.tolko_obhod && w.v >= 0 && S.doma[w.izId] && !zaslon(S, D, S.doma[w.izId], S.doma[w.v])) return; /* усиление — награда за обход преграды: если цель видна с планеты прямо, отскок и портал веса не дают («бей в стену» не выгодно само по себе) */ w.usil = Math.min(C.usil.max, (w.usil || 1) * C.usil[k]); };
// Броня Ядра в свободном выстреле (на узле-уроке — urok.bronya_hq, обоим Ядрам поровну) тает со временем партии (svob.bronya_spad: [с какой секунды, до какой, до какого числа]): затяжная осада кончается сама.
export const bronya = (S, D, c) => { const b0 = (c.tip === 'hq' && D.urok && D.urok.bronya_hq) || D.doma[c.tip].bronya || 1, T = c.tip === 'hq' && D.svob && D.svob.bronya_spad, tB = STR.chasy(S), b = !T || tB <= T[0] ? b0 : b0 + (Math.min(b0, T[2]) - b0) * Math.min(1, (tB - T[0]) / (T[1] - T[0])), o = c.tip === 'hq' && S.osada ? S.osada[c.vlad] || 0 : 0, Z = c.tip === 'hq' && szhatie(D, STR.chasy(S)); return (b + (Math.min(b, 1) - b) * o) * (Z ? 1 - (1 - szhChisla(D).bronya) * Z : 1); };
// Сжатие (svob.szhatie): с s-й секунды Ядра не растут, а их броня за za_s секунд тает до доли bronya — вечной обороны нет, черепаха падает. Вернёт 0 (нет) … 1 (вся).
export const szhChisla = D => { const Z0 = D.svob && D.svob.szhatie; return Z0 && D.popkorn && D.popkorn.szhatie ? { ...Z0, ...D.popkorn.szhatie } : Z0; }; // на полях крошек свои числа (popkorn.szhatie): там планеты полны к 10-й секунде, а залп планеты — 4 искры
export const szhatie = (D, t) => { const Z = szhChisla(D); return Z && Z.vkl && t >= Z.s ? Math.min(1, (t - Z.s) / Z.za_s + 1e-9) : 0; };
// Осада (svob.osada): чьи силы (искры на планетах) меньше dolya сил соперника, у того Ядро гаснет — за s секунд броня тает до 1, рост Ядра падает до rost; силы вернулись — Ядро разгорается так же. Ядро держит бой, пока он равный, и падает, когда исход ясен.
export function osada(S, D, dt) { const O = D.svob && D.svob.osada; if (!O || !O.vkl) return; const s = [0, 0, 0]; for (const d of S.doma) if (d.vlad) s[d.vlad] += Math.max(0, d.n); const o = S.osada || (S.osada = [0, 0, 0]); if (D.strazh && STR.podShchitom(S, D)) { o[2] = 0; if (S.tObmen != null) o[1] = 0; return; } /* страж только что взорвался: щит полный */ for (const k of [1, 2]) o[k] = Math.max(0, Math.min(1, o[k] + (s[k] < O.dolya * s[3 - k] ? dt : -dt) / O.s)); if (O.uchenik === false && D.uchenik != null) o[1] = 0; /* уроки блока 1: слитое Ядро новичка не гаснет (шлифовка 18.12: 20–35 с на Ядре «1», потом смерть за 0,3 с) */ }
// Идёт ли осада стороны прямо сейчас — то же условие, что двигает меру в osada (только искры на планетах, без летящих); правил не меняет, нужна знаку на полосе сил
export function osadaIdet(S, D) { const O = D.svob && D.svob.osada, r = [false, false, false]; if (!O || !O.vkl) return r; const s = [0, 0, 0]; for (const d of S.doma) if (d.vlad) s[d.vlad] += Math.max(0, d.n); for (const k of [1, 2]) r[k] = s[k] < O.dolya * s[3 - k]; if (D.strazh && STR.podShchitom(S, D)) r[1] = r[2] = false; /* под полным щитом стража мера не идёт ни у кого */ if (O.uchenik === false && D.uchenik != null) r[1] = false; return r; }
// Мера осады для знака у Ядра: искры на планетах стороны, делённые на порог осады (dolya × искры соперника). Меньше 1 — осада идёт (то же условие, что в osada); правил не меняет
export function osadaMera(S, D) { const O = D.svob && D.svob.osada, r = [9, 9, 9]; if (!O || !O.vkl) return r; const s = [0, 0, 0]; for (const d of S.doma) if (d.vlad) s[d.vlad] += Math.max(0, d.n); for (const k of [1, 2]) r[k] = s[3 - k] > 0 ? s[k] / (O.dolya * s[3 - k]) : 9; if (D.strazh && STR.podShchitom(S, D)) r[1] = r[2] = 9; if (O.uchenik === false && D.uchenik != null) r[1] = 9; return r; }
// «Ноль — уже твоя» (svob.nol, галочка sv_nol): удар оставил на планете меньше целой искры, число показывает 0 — планета взята. Без правила — когда ушла ниже нуля, нужна ещё одна искра.
export const porogNol = D => D.svob && D.svob.nol ? 1 - 1e-6 : 0;
export const osadaRost = (S, D, d) => { const O = D.svob && D.svob.osada, o = d.tip === 'hq' && S.osada ? S.osada[d.vlad] || 0 : 0; return o && O ? 1 - o * (1 - O.rost) : 1; };
// Шайба (svob.shajba): искра, погасшая в камне, толкает его по линии «точка удара → центр». В центр — вся сила вперёд, по краю — вбок и слабее (доля — косинус угла между полётом искры и этой линией). Кружащий камень (k.R) стоит на своём круге, если не krug.
const svTolk = (D, k, w, p) => { const H = D.svob.shajba; if (!H || !H.vkl || k.R && !H.krug) return; if (k.R) { k.cx = p.x; k.cy = p.y; k.R = 0; } const nx = p.x - w.x, ny = p.y - w.y, L = Math.hypot(nx, ny) || 1, c = Math.max(0, (w.ux * nx + w.uy * ny) / L) * H.imp; k.vx = (k.vx || 0) + nx / L * c; k.vy = (k.vy || 0) + ny / L * c; k.kto = w.vlad; };
// Едущий камень: трение; боковой край отражает там же, где искру (зеркало), иначе — и сверху, снизу — камень встаёт; к Ядру ближе svob.kamni.ot_yadra не подъезжает (вечной пробки нет); въехал в планету — гасит её искры (taran_k за единицу скорости, не больше taran_max) и встаёт; камни бьются друг о друга, как шары.
function svKamni(S, D, dt) { const H = D.svob.shajba, P = D.pole, K = S.kamni; if (!H || !H.vkl || !K) return; const tr = Math.exp(-H.trenie * dt), OY = D.svob.kamni.ot_yadra || 0, stop = k => { k.vx = k.vy = 0; };
  for (const k of K) { if (k.R || !k.vx && !k.vy) continue; k.vx *= tr; k.vy *= tr; if (Math.hypot(k.vx, k.vy) < H.v_stop) { stop(k); continue; }
    const bx = k.cx, by = k.cy, kr = P.shir / 2 - k.r, ky = P.vys / 2 - k.r; k.cx += k.vx * dt; k.cy += k.vy * dt;
    if (Math.abs(k.cx) > kr) { const sd = Math.sign(k.cx); if (!S.zerkala || S.zerkala.some(z => z.s === sd && k.cy >= z.y0 && k.cy <= z.y1)) { k.cx = sd * 2 * kr - k.cx; k.vx = -k.vx; S.sob.push({ tip: 'otskok', x: sd * P.shir / 2, y: k.cy, vlad: k.kto || 0 }); } else { k.cx = sd * kr; stop(k); } }
    if (Math.abs(k.cy) > ky) { k.cy = Math.sign(k.cy) * ky; stop(k); }
    if (S.doma.some(d => d.tip === 'hq' && Math.hypot(d.x - k.cx, d.y - k.cy) < Math.max(OY, rPop(D, d) + k.r) && Math.hypot(d.x - k.cx, d.y - k.cy) < Math.hypot(d.x - bx, d.y - by))) { k.cx = bx; k.cy = by; stop(k); continue; }
    for (const d of S.doma) { const L = Math.hypot(k.cx - d.x, k.cy - d.y), R = rPop(D, d) + k.r; if (L >= R) continue; const n = Math.min(d.n, H.taran_max, Math.ceil(Math.hypot(k.vx, k.vy) * H.taran_k)); d.n -= n; d.udar = 0.3; k.cx = d.x + (k.cx - d.x) / (L || 1) * R; k.cy = d.y + (k.cy - d.y) / (L || 1) * R; stop(k); S.sob.push({ tip: 'taran', dom: d.id, n: Math.round(n), x: k.cx, y: k.cy, vlad: k.kto || 0 }); break; }
    for (const q of K) { if (q === k) continue; const p = kamenXY(q, S.t), dx = k.cx - p.x, dy = k.cy - p.y, L = Math.hypot(dx, dy) || 1, R = k.r + q.r; if (L >= R) continue; const nx = dx / L, ny = dy / L, vn = k.vx * nx + k.vy * ny - (q.R ? 0 : (q.vx || 0) * nx + (q.vy || 0) * ny); k.cx = p.x + nx * R; k.cy = p.y + ny * R; if (vn >= 0) continue;
      if (q.R) { k.vx -= 2 * vn * nx; k.vy -= 2 * vn * ny; } else { k.vx -= vn * nx; k.vy -= vn * ny; q.vx = (q.vx || 0) + vn * nx; q.vy = (q.vy || 0) + vn * ny; q.kto = k.kto; } S.sob.push({ tip: 'kamen', x: p.x + nx * q.r, y: p.y + ny * q.r, vlad: k.kto || 0, tolchok: 1 }); /* tolchok: камень о камень, не искра */ } } } // кружащий камень — стенка, свободный принимает удар (равные массы)
// Открытый коридор (svob.koridor): пока планета d перезаряжается, след её залпа — клин от неё к точке выстрела шириной в её веер (rb × расстояние + pole).
// Чужая искра, что летит внутри клина назад к стрелку (не круче kos), идёт в skor раз быстрее и бьёт весом ves; вышла хоть раз — обычная. Коридор не притягивает и не наводит.
export const korOtkryt = (D, d, t) => { const K = D.svob && D.svob.koridor; return !!(K && K.vkl && d.kor && t < d.kor.do); };
export function vKoridore(D, d, x, y, ux, uy) { const K = D.svob.koridor, k = d.kor; if (!k) return -1; const ax = k.tx - k.x0, ay = k.ty - k.y0, L = Math.hypot(ax, ay) || 1, px = x - k.x0, py = y - k.y0, s = (px * ax + py * ay) / L; // вернёт расстояние вдоль коридора от стрелка или −1 (вне)
  return s >= 0 && s <= L + K.za && Math.abs(px * ay - py * ax) / L <= (k.rb || 0) * s + K.pole && -(ux * ax + uy * ay) / L >= K.kos ? s : -1; }
const svKor = (S, D, w, t) => { if (w.kor === -1) return; const K = D.svob.koridor; let k = -1; for (const d of S.doma) { if (!d.vlad || d.vlad === w.vlad) continue;
    if (w.kor === d.id) { if (d.kor && (vKoridore(D, d, w.x, w.y, w.ux, w.uy) >= 0 || Math.hypot(d.x - w.x, d.y - w.y) < rPop(D, d) + K.pole)) k = d.id; break; } // уже в коридоре: держится до удара (у самой планеты клин не уже её края)
    if (korOtkryt(D, d, t) && vKoridore(D, d, w.x, w.y, w.ux, w.uy) >= K.vhod) { k = d.id; break; } } // войти можно, пока коридор открыт, и не ближе vhod к стрелку: у планеты клин сходится, ответ надо вести по следу
  if (k >= 0) w.kor = k; else if (w.kor >= 0) w.kor = -1; };
// «Промах заряжает» (svob.promah): искра погибла зря (край или камень) — доля dolya её веса остаётся зарядом на планете, откуда она вышла (d.zp, не больше zapas).
// Следующий залп этой планеты забирает весь заряд: вес каждой его искры 1 + заряд / число искр, не выше ves_max. Закон сохранения: промах возвращается ударом.
function svZaryadPromaha(S, D, w) { const Z = D.svob.promah, d = S.doma[w.izId]; if (!Z || !Z.vkl || Z.tolko && Z.tolko !== w.vlad || !d || d.vlad !== w.vlad || w.zp) return; d.zp = Math.min(Z.zapas, (d.zp || 0) + Z.dolya); }
// «Броня уходит в удар» (svob.final, галочка sv_final, выключена; 17.12, design/neon_svobodno/ariz_final_1712.md): броня Ядра тает (Осада, Сжатие) и не пропадает —
// искра самого Ядра весит полная броня / нынешняя, не больше ves. Вторая половина закона, отдача, — в prishel.
export const vesFinala = (S, D, d) => { const F = D.svob && D.svob.final; if (!(F && F.vkl && F.ves > 1) || d.tip !== 'hq') return 1; const b0 = (D.urok && D.urok.bronya_hq) || D.doma.hq.bronya || 1; return Math.max(1, Math.min(F.ves, b0 / bronya(S, D, d))); };
export const vesPromaha = (D, d, k) => { const Z = D.svob && D.svob.promah; return Z && Z.vkl && d.zp > 0 && k > 0 ? Math.min(Z.ves_max, 1 + d.zp / k) : 1; };
// Стена (svob.promah.stena, запас, выключено): искра, ушедшая за боковой край, оставляет на нём заряд. Набралось porog искр на отрезке dlina за okno_s секунд —
// здесь на zhivet_s секунд натягивается зеркало (S.zerkala, метка do). Оно ничьё: отражает искры обеих сторон. Верх, низ и камни гасят как раньше.
function svKraj(S, D, w) { const Z = D.svob.promah, P = D.pole; if (!Z || !Z.vkl || !Z.stena || w.otsk || !S.zerkala || Math.abs(w.x) <= P.shir / 2 || Math.abs(w.y) > P.vys / 2 - Z.ot_ugla) return;
  const s = Math.sign(w.x), K = S.kraj = (S.kraj || []).filter(e => S.t - e.t < Z.okno_s); K.push({ s, y: w.y, t: S.t }); const r = K.filter(e => e.s === s && Math.abs(e.y - w.y) <= Z.dlina / 2); if (r.length < Z.porog) return;
  const y = r.reduce((a, e) => a + e.y, 0) / r.length, m = P.vys / 2 - Z.dlina / 2, yc = Math.max(-m, Math.min(m, y)); S.zerkala.push({ s, y0: yc - Z.dlina / 2, y1: yc + Z.dlina / 2, do: S.t + Z.zhivet_s }); S.kraj = K.filter(e => !r.includes(e)); S.sob.push({ tip: 'zerkalo', x: s * P.shir / 2, y: yc, vlad: w.vlad }); }
// Бросок (svob.brosok): искра летит полной скоростью до точки, где палец отпустил (w.dal клеток пути), дальше тормозит на tormoz клеток и гаснет на поле.
// Тормозящую искру своя планета ближе tyaga клеток забирает к себе; чужие и ничьи не тянут. Вернёт множитель скорости, −1 — искра погасла.
function svBrosok(S, D, w) { const B = D.svob.brosok; if (!B || !B.vkl || w.dal == null || (w.put || 0) <= w.dal) return 1;
  let c = w.tyanet != null ? S.doma[w.tyanet] : null; if (c && c.vlad !== w.vlad) { c = null; w.tyanet = null; }
  if (!c) { let best = B.tyaga; for (const d of S.doma) { if (d.vlad !== w.vlad || d.id === w.izId) continue; const L = Math.hypot(d.x - w.x, d.y - w.y) - rPop(D, d); if (L < best) { best = L; c = d; } } if (c) { w.tyanet = c.id; w.cel = c.id; } }
  if (c) { const L = Math.hypot(c.x - w.x, c.y - w.y) || 1; w.ux = (c.x - w.x) / L; w.uy = (c.y - w.y) / L; return B.tyaga_skor; }
  const f = 1 - (w.put - w.dal) / B.tormoz; return f <= B.gasnet ? -1 : f; }
export function svShag(S, D, w, dt, t, vet, zhivaya = false) {
  const C = D.svob, P = D.pole, tkB = svBrosok(S, D, w); if (tkB < 0) return 'mimo'; const sk = tkB * w.sk * (C.ryvok && (w.put || 0) < C.ryvok.put ? C.ryvok.k : 1) * (w.kor >= 0 ? C.koridor.skor : 1); /* рывок: первые клетки залп летит быстрее — от пальца до удара меньше ждать */ STR.tyaga(S, D, w, dt, t); w.x += w.ux * sk * dt + vet * dt; w.y += w.uy * sk * dt; w.put = (w.put || 0) + sk * dt;
  if (Math.abs(w.x) > P.shir / 2) { if ((w.otsk || 0) >= C.otskok || S.zerkala && !S.zerkala.some(z => z.s === Math.sign(w.x) && w.y >= z.y0 && w.y <= z.y1)) return 'mimo'; /* край отражает только там, где стоит зеркало */ w.otsk = (w.otsk || 0) + 1; if (w.dal != null) w.dal = null; /* бросок: зеркало даёт искре вторую жизнь — после отскока она не тормозит */ svUsil(S, D, w, 'otskok'); w.ux = -w.ux; w.x = Math.sign(w.x) * P.shir - w.x; w.ugol = true; if (zhivaya) S.sob.push({ tip: 'otskok', x: w.x, y: w.y, vlad: w.vlad }); }
  if (Math.abs(w.y) > P.vys / 2) return 'mimo';
  for (const k of S.kamni || []) { if (k.shram && k.shram === w.vlad && C.shram && C.shram.svoi_skvoz) continue; /* «Шрам» — щит потерявшего: его искры идут сквозь, искры взявшего гаснут */ const p = kamenXY(k, t); if (Math.hypot(p.x - w.x, p.y - w.y) < k.r) { if (zhivaya) svTolk(D, k, w, p); return 'kamen'; } }
  if (C.koridor && C.koridor.vkl) svKor(S, D, w, t);
  const pt = S.portaly || []; for (let i = 0; i < pt.length; i++) { const L = Math.hypot(pt[i].x - w.x, pt[i].y - w.y);
    if (w.port === i) { if (L > C.portal.r + 0.15) w.port = -1; } else if (L < C.portal.r && w.port == null) { const q = pt[pt[i].para]; if (zhivaya) S.sob.push({ tip: 'portal', x: pt[i].x, y: pt[i].y, x2: q.x, y2: q.y, vlad: w.vlad }); const Vt = VT.vkl(D); if (Vt) VT.vyhod(Vt, w, pt[i], q, pt[i].para, t, zhivaya); else { w.x += q.x - pt[i].x; w.y += q.y - pt[i].y; } w.port = pt[i].para; w.ugol = true; svUsil(S, D, w, 'portal'); break; } } // портал берёт искру один раз за полёт
  for (const d of S.doma) { const L = Math.hypot(d.x - w.x, d.y - w.y), R = rPop(D, d); if (d.id === w.izId && !w.vysh) { if (L > R + 0.05) w.vysh = true; continue; } if (L >= R || d.id === w.skvoz) continue;
    const pr = d.prosh && d.vlad === w.vlad && w.z != null && d.prosh.z === w.z ? d.prosh : null; // прошивка: планету только что взял этот же залп
    if (pr && pr.ost <= 0 && C.proshivka.v_pustotu === false && w.dalshe !== d.id) { w.dalshe = d.id; const q = { ...w, z: undefined, skvoz: d.id, cel: -1 }; let e = 0; for (let i = 1; i < 900 && !e; i++) e = svShag(S, D, q, dt, t + i * dt, vet); w.syadet = !(e && e.dom) || w.vlad === 2 && D.uchenik != null && C.bot.uchenik.hvost !== false && (!S.bilYadro || S.t < S.bilT + (C.bot.uchenik.otvet_s || 0)) && S.t < D.uchenik && e.dom.tip === 'hq' && e.dom.vlad === 1; /* «Соперник учится у тебя»: пока запрет держит, хвост залпа соперника не летит сквозь взятую планету в Ядро игрока (журнал 17.12: урок 1.2, Ядро пало на 6-й секунде от хвоста залпа по средней Ферме) */ } /* хвост залпа летит дальше, только если на его прямой есть в кого войти; впереди пустота, край или камень — искра остаётся во взятой планете (Роман 16.12: «пополнение промахивается»: 15–20 % его искр улетали за взятую планету в никуда) */ if (pr && pr.ost <= 0 && w.syadet && w.dalshe === d.id) return { dom: d };
    if (pr && pr.ost <= 0) { w.skvoz = d.id; w.cel = -1; if (zhivaya && !pr.sob) { pr.sob = true; S.sob.push({ tip: 'proshil', dom: d.id, x: d.x, y: d.y, vlad: w.vlad }); } continue; } // гарнизон оставлен — искра летит дальше по той же прямой
    if (pr || !C.svoi_propuskayut || d.vlad !== w.vlad || d.id === w.cel) return { dom: d }; if (w.svoi && d.id !== w.izId && !w.svoi.includes(d.id)) w.svoi.push(d.id); /* пробная искра луча помнит свои планеты, сквозь которые прошла (svob.svoya.pustota) */ } // свои планеты искру пропускают; принимает та, в которую целил палец (w.cel)
  return 0;
}
const svSkor = (D, d) => { const T = D.doma[d.tip]; return (D.svob.skorost_k || 1) * D.voin.skorost * (D.sop && d.vlad === 2 ? Math.max(T.skorost || 1, D.sop.skorost) * Math.min(1, D.sop.skorost) : T.skorost || 1); };
const svDal = (D, d, L) => { const B = D.svob.brosok; return B && B.vkl && d.vlad === 1 ? L : undefined; }; // бросок: дальность задаёт палец; компьютер (сторона 2) бросает без недолёта
// Луч прицела: куда придёт искра с планеты d, если целить в точку (tx, ty) сейчас. Вернёт { tochki: [{ x, y, razryv }], dom: id | −1, konec: 'dom' | 'kamen' | 'mimo', t }.
export function luch(S, D, d, tx, ty, cel = -1, w0 = null, t0 = 0) { // cel — своя планета, в которую целит палец (она искру примет), иначе −1; w0, t0 — продолжить полёт пробной искры с её места (прошивка, prodolzh)
  const L = Math.hypot(tx - d.x, ty - d.y) || 1, w = w0 || { x: d.x, y: d.y, ux: (tx - d.x) / L, uy: (ty - d.y) / L, sk: svSkor(D, d), izId: d.id, vlad: d.vlad, cel, dal: svDal(D, d, L), svoi: [], vt: S.t + t0 /* миг выстрела: по нему «Портал-пушка» с mig берёт угол дула (vertushka.js → vyhod) */ }, vet = D.veter ? D.veter.sila * (S.veter || 1) : 0, dt = D.svob.luch_shag / w.sk, tochki = [{ x: w.x, y: w.y }];
  for (let i = 0; i < 900; i++) { const bx = w.x, by = w.y; w.ugol = false; const q = svShag(S, D, w, dt, S.t + t0 + i * dt, vet);
    if (w.ugol) { if (Math.hypot(w.x - bx, w.y - by) > 1) tochki.push({ x: bx, y: by }, { x: w.x, y: w.y, razryv: true }); else tochki.push({ x: w.x, y: w.y }); } else if (vet && i % 4 === 3) tochki.push({ x: w.x, y: w.y });
    if (q) { tochki.push({ x: w.x, y: w.y }); return { tochki, dom: q.dom ? q.dom.id : -1, konec: q.dom ? 'dom' : q, t: t0 + i * dt, usil: q.dom && D.svob.usil && D.svob.usil.tolko_obhod && w.vert == null && !zaslon(S, D, d, q.dom) ? 1 : w.usil || 1, w }; } }
  return { tochki, dom: -1, konec: 'mimo', t: t0 + 900 * dt, w };
}
// Веер залпа (фокус): n лучей по ширине w (доля расстояния вбок, как o.rb у залпа). Вернёт лучи и долю, пришедшую туда же, куда средний луч. Тот же расчёт рисует веер прицела (main.js) — показ честный.
export function veer(S, D, d, tx, ty, cel, w, n = 7) { const L = Math.hypot(tx - d.x, ty - d.y) || 1, ux0 = (tx - d.x) / L, uy0 = (ty - d.y) / L, c0 = luch(S, D, d, tx, ty, cel).dom, luchi = []; let pop = 0;
  for (let j = 0; j < n; j++) { const ug = w * (n > 1 ? 2 * j / (n - 1) - 1 : 0), un = Math.hypot(1, ug), ux = (ux0 - uy0 * ug) / un, uy = (uy0 + ux0 * ug) / un, q = luch(S, D, d, d.x + ux * L, d.y + uy * L, cel); q.v = c0 >= 0 && q.dom === c0; if (q.v) pop++; luchi.push(q); }
  return { luchi, dom: c0, pop: c0 >= 0 ? pop / n : 0 }; }
// Сколько искр уйдёт залпом с планеты d сейчас (poslat шлёт ровно столько).
export const zalp = (D, d) => Math.ceil((Math.floor(d.n) - d.ochered.reduce((s, o) => s + o.ost, 0)) * D.posyl.dolya);
// Прошивка в прицеле (svob.proshivka): луч L с планеты d входит в чужую планету c (не Ядро). Если k искр залпа хватает на захват и сверх гарнизона garnizon ещё остаются — хвост летит дальше по той же прямой.
// Вернёт луч продолжения (как luch, плюс ost — сколько искр пролетит, cherez — id взятой планеты) или null. Считает тот же svShag, что ведёт искру в бою: прогноз и правило одно (сторож — test_svob_proshivka). Не наводит: прямая та же, куда показал палец.
export function prodolzh(S, D, d, L, k) { const Pr = D.svob && D.svob.proshivka, c = L && L.konec === 'dom' && L.w ? S.doma[L.dom] : null; if (!Pr || !Pr.vkl || !c || c.tip === 'hq' || c.vlad === d.vlad) return null;
  const ost = k - (Math.floor(Math.max(0, c.n) * bronya(S, D, c) / vesVoina(D, L.w)) + 1) - Pr.garnizon; if (ost < 1) return null; // захват — когда гарнизон уйдёт ниже нуля; garnizon искр после захвата остаются в планете
  const L2 = luch(S, D, d, 0, 0, -1, { ...L.w, skvoz: c.id, cel: -1 }, L.t); if (Pr.v_pustotu === false && L2.konec !== 'dom') return null; /* за планетой пусто — хвост останется в ней, продолжения нет */ L2.ost = ost; L2.cherez = c.id; return L2; }
// Куда целить с планеты d, чтобы попасть в планету c (ход компьютера и «Кипяток»): прямо в неё, с поправкой на ветер. null — прямого пути нет.
export function pricel(S, D, d, c) {
  if (d.tip === 'chervo' && d.para === c.id && D.chervo) return { x: c.x, y: c.y, cel: c.id };
  const vet = D.veter ? D.veter.sila * (S.veter || 1) : 0; let x = c.x - vet * mezhdu(d, c) / svSkor(D, d);
  for (let i = 0; i < 2; i++) { const q = luch(S, D, d, x, c.y, c.id); if (q.dom === c.id) return { x, y: c.y, cel: c.id }; if (!vet) break; x = c.x - vet * q.t; }
  if (D.svob.bot && D.svob.bot.otskok && !vet) for (const kr of [-1, 1]) { const zx = kr * D.pole.shir - c.x, q = luch(S, D, d, zx, c.y, c.id); if (q.dom === c.id) return { x: zx, y: c.y, cel: c.id }; } // прямого пути нет — зеркальный прицел: отскок от бокового края (так целит и компьютер)
  return null;
}
// Жест компьютера — одна точка на все планеты жеста, как у человека (svob.komp_palec; Роман 22.12: «Авто наводка не должно быть… Пропадает тогда скил!»;
// design/neon_svobodno/bez_avtonavodki_2212/ariz_bez_avtonavodki.md, правка вторая). Чистая функция: ist — планеты жеста, c — чужая или ничья цель.
// Вернёт Map id → точка { x, y, cel } (нет пути — null) или null: правило выключено либо цель своя (пополнение — не выстрел: каждая планета сама берёт поправку на ветер, как у игрока).
// С ветром точка одна — посередине между точками pricel планет, у которых путь есть: рука берёт одну поправку на всех, и дальняя с ближней расходятся по-настоящему.
// Без ветра pricel у всех и так один — сама цель; планета, что бьёт от бокового края (svob.bot.otskok) или через червоточину, — свой жест, её точка своя.
export function pricelZhesta(S, D, ist, c) { if (!D.svob || !D.svob.komp_palec || !ist.length || !c || c.vlad === ist[0].vlad) return null;
  const T = new Map(ist.map(d => [d.id, pricel(S, D, d, c)])), ob = D.veter ? ist.filter(d => T.get(d.id) && !(d.tip === 'chervo' && d.para === c.id)) : []; if (ob.length < 2) return T;
  const x = ob.reduce((s, d) => s + T.get(d.id).x, 0) / ob.length; for (const d of ob) T.set(d.id, { x, y: c.y, cel: c.id }); return T; }
// Рука компьютера дрожит (как и прежде: встроенный бот и «Рука соперника», svob.bot.ruka) — точка уходит вбок на долю k расстояния от планеты ot; в чужую планету залп сужается, пока «палец» держит.
/* размер дрожи руки компьютера: S.botRazbros (число партии, меняется по ходу боя), нет его — svob.bot.razbros */
export const botDrozhit = (S, D, iz) => !!(D.svob.bot && iz.vlad === 2 && (S.botT < 1e9 || S.botRuka));
export function botRukoj(S, D, iz, v, t, k, ot = iz) { const dx = t.x - ot.x, dy = t.y - ot.y, q = { x: t.x - dy * k, y: t.y + dx * k, cel: t.cel }; if (v && v.vlad !== iz.vlad) { const f = botFokus(D, iz, q); if (f.rb != null) { q.rb = f.rb; q.pora = S.t + f.derzhat; } } return q; }
// Жест компьютера целиком: точка жеста (pricelZhesta) и дрожь руки — одна на жест, от первой планеты с этой точкой. null — жеста по новому правилу нет, зови poslat по-старому.
// g.t(d) — точка планеты d для poslat (null — пути нет); g.q(d) — точка без дрожи и удержания (для «Ставки» и «Пороха»: у них своя ширина залпа).
export function botZhest(S, D, ist, c) { const T = pricelZhesta(S, D, ist, c); if (!T) return null; let k = null;
  return { T, q: d => T.get(d.id) || null, t(d) { const q = T.get(d.id); if (!q || !botDrozhit(S, D, d)) return q ? { ...q } : null; if (k == null) k = (S.r() * 2 - 1) * (S.botRazbros ?? D.svob.bot.razbros); return botRukoj(S, D, d, c, q, k, ist.find(e => T.get(e.id) && T.get(e.id).x === q.x)); } }; }
// Быстрый отсев без ветра: на прямой d → c стоит другая планета или неподвижный камень — пути нет, луч считать незачем.
const zaslon = (S, D, d, c) => { const ax = c.x - d.x, ay = c.y - d.y, L2 = ax * ax + ay * ay || 1, do_ = (x, y) => { const k = Math.max(0, Math.min(1, ((x - d.x) * ax + (y - d.y) * ay) / L2)); return Math.hypot(d.x + ax * k - x, d.y + ay * k - y); };
  for (const p of S.doma) if (p !== d && p !== c && !(D.svob.svoi_propuskayut && p.vlad === d.vlad) && do_(p.x, p.y) < rPop(D, p) - 0.02) return true; for (const k of S.kamni || []) if (!k.R && do_(k.cx, k.cy) < k.r - 0.02) return true; return false; };
export const vidno = (S, D, d, c) => !D.svob || d === c || (D.veter || D.svob.bot && D.svob.bot.otskok || !zaslon(S, D, d, c)) && !!pricel(S, D, d, c);
export const blizhVidnye = (S, D, moi, c, n) => { if (!D.svob) return moi.slice().sort((a, b) => mezhdu(a, c) - mezhdu(b, c)).slice(0, n); const out = []; for (const m of moi.slice().sort((a, b) => mezhdu(a, c) - mezhdu(b, c))) { if (vidno(S, D, m, c)) out.push(m); if (out.length >= n) break; } return out; }; // ближние свои планеты, с которых цель видна
function svVyhod(S, D, d, o, T) {
  const V = D.voin, L = Math.hypot(o.tx - d.x, o.ty - d.y) || 1, ux0 = (o.tx - d.x) / L, uy0 = (o.ty - d.y) / L, ug = o.rb == null ? 0 : (S.r() * 2 - 1) * o.rb, un = Math.hypot(1, ug), ux = (ux0 - uy0 * ug) / un, uy = (uy0 + ux0 * ug) / un, /* фокус: каждая искра уходит под своим углом в пределах веера; ширину веера выбрал игрок, держа палец */ b = (S.r() * 2 - 1) * D.svob.razbros, c = S.doma[o.v];
  const skok = d.tip === 'chervo' && c && d.para === c.id && D.chervo; if (skok) S.sob.push({ tip: 'skachok', iz: d.id, v: c.id, vlad: d.vlad }); // Червоточина: искра выходит сразу у парной планеты
  const x0 = skok ? c.x - ux * D.chervo.vyhod : d.x, y0 = skok ? c.y - uy * D.chervo.vyhod : d.y;
  S.voiny.push({ id: S.sled++, vlad: d.vlad, x: x0 - uy * b, y: y0 + ux * b, v: o.v, bok: b, iz: d.tip, sv: true, ux, uy, izId: d.id, cel: o.cel >= 0 ? o.cel : o.v /* планету, куда луч прицела пришёл, искра берёт и после её захвата этим же залпом: хвост залпа не пролетает мимо цели */, vysh: !!skok, vet: o.vet || 0, z: o.z, ...(o.vug != null ? { vug: o.vug, vsl: o.vsl } : {}), ...(o.pr ? { pr: 1 } : {}), ...(o.rb != null && D.svob.poroh && D.svob.poroh.vkl ? { rb: o.rb } : {}), ...(o.zp > 1 ? { usil: o.zp, zp: 1 } : {}), ...(c && c.tip === 'zvezda' ? { zv: o.zv, zrb: o.rb } : {}), ...ST.iskra(o), dal: svDal(D, d, L), sk: svSkor(D, d) * (0.97 + S.r() * 0.06) });
}

// «Месть» (svob.mest): проигравший прошлую партию (S.mest.kto) в первые s секунд новой ставит один предмет: у боковой стены — зеркало длиной dlina, в поле — камень радиуса r.
// Приказ идёт как ход с меткой cel −9 (так он проходит и по сети). Предмет ничей: гасит и отражает искры обеих сторон.
export function mest(S, D, kto, x, y) { const Z = D.svob.mest, P = D.pole, M = S.mest; if (!Z || !Z.vkl || !M || M.kto !== kto || M.gotovo || S.t > Z.s) return false;
  const uSteny = !!S.zerkala && Math.abs(x) > P.shir / 2 - Z.u_steny; x = Math.max(-P.shir / 2 + Z.r, Math.min(P.shir / 2 - Z.r, x)); y = Math.max(-P.vys / 2 + Z.r, Math.min(P.vys / 2 - Z.r, y));
  if (uSteny) { const s = Math.sign(x), m = P.vys / 2 - Z.dlina / 2, yc = Math.max(-m, Math.min(m, y)); S.zerkala.push({ s, y0: yc - Z.dlina / 2, y1: yc + Z.dlina / 2, mest: kto }); S.sob.push({ tip: 'mest', chto: 'zerkalo', x: s * P.shir / 2, y: yc, vlad: kto }); }
  else { const tesno = () => S.doma.find(d => Math.hypot(d.x - x, d.y - y) < rPop(D, d) + Z.r + Z.ot_planety); for (let i = 0, d; i < 4 && (d = tesno()); i++) { const R = rPop(D, d) + Z.r + Z.ot_planety + 0.01, L = Math.hypot(x - d.x, y - d.y), ux = L > 1e-6 ? (x - d.x) / L : 0, uy = L > 1e-6 ? (y - d.y) / L : -Math.sign(d.y) || 1; x = Math.max(-P.shir / 2 + Z.r, Math.min(P.shir / 2 - Z.r, d.x + ux * R)); y = Math.max(-P.vys / 2 + Z.r, Math.min(P.vys / 2 - Z.r, d.y + uy * R)); } /* 17.12: касание вплотную к планете не теряется — камень встаёт рядом, у её края */ if (tesno()) return false; (S.kamni || (S.kamni = [])).push({ cx: x, cy: y, r: Z.r, mest: kto }); S.sob.push({ tip: 'mest', chto: 'kamen', x, y, vlad: kto }); }
  M.gotovo = true; return true; }
// Тетива (svob.tetiva): доля залпа, которую планета отдаст прямо сейчас, — по заряду с прошлого выстрела, не меньше min; готовая планета — 1. zalpS — сколько искр уйдёт (его же показывает прицел).
export const tetSila = (S, D, d) => { const Tt = D.svob && D.svob.tetiva; return Tt && Tt.vkl && perezaryadVkl(D) && !gotova(S, D, d) ? Math.max(Tt.min, (S.t - d.vystT) / (d.zar || 1)) : 1; };
export const zalpS = (S, D, d) => Math.ceil(zalp(D, d) * tetSila(S, D, d));
// Перезарядка по ширине залпа (svob.perezaryad_veer / perezaryad_igla): широкий залп — быстро, игла — дольше, между — по ширине rb. Точность стоит времени.
// rb не задан: посыл в свою планету — как широкий, точный выстрел без веера — как игла. Секунды хранятся на планете (d.zar) с мига залпа.
export const perezaryadVkl = D => !!(D.svob && (D.svob.perezaryad_igla || D.svob.perezaryad));
export function zaryad(D, rb, svoya = false) { const C = D.svob, V = C.perezaryad_veer ?? C.perezaryad, I = C.perezaryad_igla ?? C.perezaryad, F = C.fokus; if (svoya) return V; if (rb == null || !F) return I;
  return V + (I - V) * Math.min(1, Math.max(0, (F.veer - rb) / (F.veer - F.igla))); }
export const gotova = (S, D, d) => !perezaryadVkl(D) || S.t - (d.vystT == null ? -99 : d.vystT) >= (d.zar ?? zaryad(D, null, true));
// Компьютер платит за иглу удержанием, как человек (svob.bot.igla_k): к цели на расстоянии L сужает залп до ширины, что ложится в её край (igla_k × r_pop / L), и держит столько, сколько держал бы палец (fokus.s).
export function botFokus(D, iz, tochka) { const F = D.svob.fokus, Bb = D.svob.bot, k = Bb && (Bb.ruka && Bb.ruka.vkl && Bb.ruka.igla_k || Bb.igla_k); /* «Рука соперника»: своя igla_k — компьютер сужает залп сильнее и держит прицел дольше, чтобы его было видно */ if (!F || !k) return { rb: undefined, derzhat: 0 }; const L = Math.hypot(tochka.x - iz.x, tochka.y - iz.y) || 1, rb = Math.max(F.igla, Math.min(F.veer, k * D.svob.r_pop / L));
  return { rb, derzhat: F.s * (F.veer - rb) / (F.veer - F.igla) }; }
// Ответ в тени (svob.koridor.otvet_bez_sleda): залп, что идёт по чужому открытому коридору назад к стрелку, сам коридора не открывает. Ответ на ответ — обычный, без ×skor.
export const vTeni = (S, D, iz, t) => { const K = D.svob.koridor, L = Math.hypot(t.x - iz.x, t.y - iz.y) || 1, ux = (t.x - iz.x) / L, uy = (t.y - iz.y) / L;
  return S.doma.some(c => c.vlad && c.vlad !== iz.vlad && korOtkryt(D, c, S.t) && [0, 0.25, 0.5, 0.75].some(f => vKoridore(D, c, iz.x + ux * L * f, iz.y + uy * L * f, ux, uy) >= K.vhod)); };
// Послать долю гарнизона из дома в дом. Воины выходят по одному, гарнизон тает на глазах.
// Залп в пустоту, прошедший сквозь свою планету, садится в последнюю свою на пути (svob.svoya.pustota, Роман 17.12: «пролетают насквозь»).
// Возвращает точку с целью или null. svob.svoya.dovorot false — точка пальца прежняя, меняется только цель (искры на пути в своей остаются); true — прежний доворот в центр своей с поправкой на ветер. Правило одно для хода (poslat) и для вида прицела (main.js).
export function svoyaVPustote(S, D, iz, tochka, L) { const Sv = D.svob && D.svob.svoya; if (!(Sv && Sv.pustota) || (tochka.cel != null && tochka.cel >= 0) || (D.svob.brosok && D.svob.brosok.vkl)) return null;
  L = L || luch(S, D, iz, tochka.x, tochka.y, -1); if (L.konec !== 'mimo' || !(L.w && L.w.svoi && L.w.svoi.length)) return null; const cel = L.w.svoi[L.w.svoi.length - 1]; if (Sv.dovorot === false) return { ...tochka, cel, pust: true }; /* без доворота (Роман 22.12: «Авто наводка не должно быть»): искры летят прямо в сторону пальца, своя планета на пути их только принимает; pust — веер такого залпа не сужать, это выстрел, а не пополнение пальцем */ const q = pricel(S, D, iz, S.doma[cel]); return q ? { ...tochka, x: q.x, y: q.y, cel } : { ...tochka, cel }; }
// «Ряд» (svob.ryad, галочка sv_ryad, выключена; design/neon_svobodno/ariz_ryad_1812.md): залп прошёл сквозь свои планеты — каждая из них (не Ядро, не цель) тут же стреляет
// по той же прямой долей sila своего залпа. Ряд своих планет — одна пушка. Правило одно для обеих сторон. Подхваченный залп ряд дальше не тянет (tochka.ryad).
export function ryadKto(S, D, iz, tochka) { const C = D.svob && D.svob.ryad, o = []; if (!C || !C.vkl || !tochka || tochka.ryad || (D.svob.brosok && D.svob.brosok.vkl)) return o; const cel = tochka.cel == null ? -1 : tochka.cel; if (cel >= 0 && S.doma[cel] && S.doma[cel].vlad === iz.vlad) return o; /* пополнение своей планеты — не выстрел: ряд молчит */
  const L = luch(S, D, iz, tochka.x, tochka.y, cel); if (L.konec === 'mimo' && svoyaVPustote(S, D, iz, tochka, L)) return o; /* залп в пустоту садится в свою планету — тоже пополнение */ const dx = tochka.x - iz.x, dy = tochka.y - iz.y, R = Math.hypot(dx, dy) || 1, ux = dx / R, uy = dy / R;
  for (const id of (L.w && L.w.svoi) || []) { const c = S.doma[id]; if (!c || c === iz || c.vlad !== iz.vlad || c.tip === 'hq' || o.length >= C.max || !gotova(S, D, c) || zalp(D, c) < 1) continue; /* планета в перезарядке ряд не подхватывает: отложенных приказов правило не пишет */
    const px = c.x - iz.x, py = c.y - iz.y; if (px * ux + py * uy <= 0 || Math.abs(px * uy - py * ux) > C.bok) continue; /* только планеты на прямой жеста: после зеркала или портала прямая другая, там ряд молчит */ o.push(id); } return o; } // кого поднимет жест: один расчёт для боя и для прицела (main.js показывает ряд до выстрела)
function ryad(S, D, iz, tochka) { const C = D.svob && D.svob.ryad, dx = tochka ? tochka.x - iz.x : 0, dy = tochka ? tochka.y - iz.y : 0, R = Math.hypot(dx, dy) || 1; let n = 0;
  for (const id of ryadKto(S, D, iz, tochka)) { const c = S.doma[id], k0 = c.ochered.length; if (poslat(S, D, id, -1, false, { ...tochka, x: c.x + dx / R * 20, y: c.y + dy / R * 20, cel: -1, ryad: true, sila: C.sila }) && c.ochered.length > k0) { c.ochered[c.ochered.length - 1].ry = true; /* не жест: журнал и почерк его не считают */ n++; S.sob.push({ tip: 'ryad', dom: id, vlad: iz.vlad, n }); } } }
const shagZalpa = (D, n) => Math.min(D.voin.vyhod_s, (D.svob.zalp_s || 99) / n); // через сколько секунд выходит следующая искра залпа
export function poslat(S, D, izId, vId, vTakt = false, tochka = null) { // vTakt: посыл точно в долю — сверху идут дарёные воины, гарнизон за них не платит. tochka { x, y } — свободный выстрел: куда целит палец
  const iz = S.doma[izId], v = S.doma[vId];
  if (D.svob) { if (!iz || iz.vlad === 0 || S.itog || !tochka && (!v || iz === v)) return 0; if (tochka && tochka.cel === -9) { mest(S, D, iz.vlad, tochka.x, tochka.y); return 0; } if (!tochka) { tochka = pricel(S, D, iz, v); if (tochka && botDrozhit(S, D, iz)) tochka = botRukoj(S, D, iz, v, tochka, (S.r() * 2 - 1) * (S.botRazbros ?? D.svob.bot.razbros)); /* компьютер держит «палец», пока залп сужается */ } /* компьютер целит не идеально: рука дрожит на razbros (доля расстояния вбок) */ if (!tochka || Math.hypot(tochka.x - iz.x, tochka.y - iz.y) < 0.2) return 0; const St = D.svob.shlang, struya = !!(tochka.struya && St && St.vkl && S.doma[tochka.cel] && S.doma[tochka.cel].vlad === iz.vlad && tochka.cel !== iz.id); if (struya) { const k1 = Math.min(St.iskr, Math.floor(iz.n) - St.ostavit - iz.ochered.reduce((s, o) => s + o.ost, 0)); if (k1 < 1) return 0; iz.ochered.push({ v: tochka.cel, ost: k1, t: 0, dar: 0, tx: tochka.x, ty: tochka.y, cel: tochka.cel, shag: D.voin.vyhod_s, vet: D.veter ? D.veter.sila * (S.veter || 1) : 0 }); return k1; } /* шланг (svob.shlang): пока палец держат на своей планете, источник льёт в неё по iskr искр; перезарядки у струи нет, залп она не тратит */ const Tt = D.svob.tetiva, tet = !!(Tt && Tt.vkl && perezaryadVkl(D) && !gotova(S, D, iz) && !(tochka.pora > S.t)); if (tet) tochka = { ...tochka, sila: tetSila(S, D, iz) }; /* тетива (svob.tetiva): приказ не ждёт — планета стреляет сразу той долей залпа, на какую успела зарядиться (не меньше min) */ if (!tet && perezaryadVkl(D) && (!gotova(S, D, iz) || tochka.pora > S.t)) { iz.plan = { x: tochka.x, y: tochka.y, cel: tochka.cel == null ? -1 : tochka.cel, vl: iz.vlad, rb: tochka.rb, pora: tochka.pora }; return 0; } /* планета после залпа перезаряжается (частый палец не сильнее меткого); новый приказ ждёт: выстрел уйдёт сам, как планета зарядится */ }
  else if (!iz || !v || iz === v || iz.vlad === 0 || S.itog) return 0;
  const k = D.svob && tochka && tochka.sila ? Math.ceil(zalp(D, iz) * tochka.sila) : zalp(D, iz);
  if (k < 1) return 0;
  if (D.svob) { iz.vystT = S.t; iz.zar = perezaryadVkl(D) ? zaryad(D, tochka.rb, tochka.cel >= 0 && S.doma[tochka.cel] && S.doma[tochka.cel].vlad === iz.vlad) : 0; if (D.svob.koridor && D.svob.koridor.vkl && iz.zar && !(D.svob.koridor.otvet_bez_sleda && vTeni(S, D, iz, tochka))) iz.kor = { x0: iz.x, y0: iz.y, tx: tochka.x, ty: tochka.y, rb: tochka.rb == null ? 0 : tochka.rb, do: S.t + iz.zar + Math.max(0, k * shagZalpa(D, k) - D.svob.koridor.zalp_s) }; } // след залпа — открытый коридор к планете до конца перезарядки
  const dar = vTakt && D.takt ? Math.ceil(k * D.takt.bonus) : 0;
  if (D.svob) { let cel = tochka.cel == null ? -1 : tochka.cel, L = luch(S, D, iz, tochka.x, tochka.y, cel), rb = tochka.rb; L = VT.uspel(D, S, iz, L, t0 => luch(S, D, iz, tochka.x, tochka.y, cel, null, t0)); /* луч портала только что соскользнул с цели в пустоту — рука не виновата (vertushka.js) */ const Sv = D.svob.svoya;
    { const q = svoyaVPustote(S, D, iz, tochka, L); if (q) { tochka = q; cel = q.cel; L = luch(S, D, iz, tochka.x, tochka.y, cel); } } /* залп прошёл сквозь свою планету и дальше ушёл в пустоту или за край — искры остаются в последней своей планете на пути (Роман 17.12: «все равно промахиваешься по своей… Пролетают снаряжу насквозь»); камень на пути гасит искры, как прежде */
    if (Sv && Sv.veer_k && !tochka.pust && cel >= 0 && S.doma[cel] && S.doma[cel].vlad === iz.vlad && S.doma[cel] !== iz) { const c = S.doma[cel], Lc = Math.hypot(c.x - iz.x, c.y - iz.y) || 1; rb = Math.min(rb == null ? 0 : rb, Sv.veer_k * rPop(D, c) / Lc); } /* пополнение своей — не выстрел на меткость: веер не шире самой планеты, быстрый жест издалека не теряет искры (замер 17.12: с 8,5 клетки терялось 37 %, с 10,4 — 51 %) */
    iz.ochered.push({ v: L.dom, ost: k, t: 0, dar, tx: tochka.x, ty: tochka.y, cel, rb, ...(L.w && L.w.vug != null ? { vug: L.w.vug, vsl: L.w.vsl } : {}), shag: shagZalpa(D, k + dar), vet: D.veter ? D.veter.sila * (S.veter || 1) : 0, ...(S.doma[L.dom] && S.doma[L.dom].tip === 'zvezda' ? { zv: S.doma[L.dom].m / D.svob.sverhnovaya.predel } : {}), z: D.svob.proshivka && D.svob.proshivka.vkl ? S.sled++ : undefined, zp: vesPromaha(D, iz, k + dar) * vesFinala(S, D, iz) }); ST.zalp(S, D, iz, iz.ochered[iz.ochered.length - 1], S.doma[L.dom]); if (iz.zp) { if (vesPromaha(D, iz, k + dar) > 1) S.sob.push({ tip: 'zaryad', dom: iz.id, vlad: iz.vlad, ves: vesPromaha(D, iz, k + dar) }); iz.zp = 0; } /* «Промах заряжает»: залп уносит заряд промахов планеты */ /* z — номер залпа (прошивка); залп выходит коротким пучком (весь за zalp_s) и весь летит по ветру мига выстрела: искры приходят туда, куда показала нить */ if (D.rozhd && D.rost === 'posev' && D.posev && L.dom >= 0) poseyat(S, D, iz, S.doma[L.dom], k); } // v — планета, в которую луч придёт по прогнозу (−1 — мимо): её читают ум и почерк
  else { iz.ochered.push({ v: vId, ost: k, t: 0, dar }); if (D.rozhd && D.rost === 'posev' && D.posev) poseyat(S, D, iz, v, k); }
  ryad(S, D, iz, tochka);
  if (iz.vlad === 1 && !(tochka && tochka.ryad)) { S.poslano++; S.poslT = S.t; if (tochka) STR.zalpIgroka(S, D, iz, tochka); }
  return k + dar;
}

export function shag(S, D, dt) {
  if (S.itog) return;
  S.t += dt; osada(S, D, dt);
  { const Z = D.svob && D.svob.promah; if (Z && Z.vkl && Z.tok) for (const d of S.doma) if (d.vlad && (!Z.tolko || Z.tolko === d.vlad)) d.zp = Math.min(Z.zapas, (d.zp || 0) + Z.tok * dt); } /* 17.12, «Дуэль законов»: заряд планеты растёт и сам, tok в секунду — терпение тоже заряжает (вне дуэли tok нет) */
  if (perezaryadVkl(D)) for (const d of S.doma) if (d.plan) { if (d.plan.vl !== d.vlad) d.plan = null; else if (gotova(S, D, d) && !(d.plan.pora > S.t)) { const q = d.plan; d.plan = null; if (q.fint) { const o = D.svob.fokus.otmena_s || 0; if (o) { d.vystT = S.t; d.zar = o; } S.sob.push({ tip: 'fint', dom: d.id, vlad: d.vlad }); } else poslat(S, D, d.id, -1, false, q); } } /* финт: компьютер «отпустил палец на своей планете» — прицел видели, залпа нет; стоит otmena_s перезарядки */
  { const Z = D.svob && D.svob.bot && D.svob.bot.dobit, z = D.cel && D.cel.tip === 'derzhis' && Z && Z.derzhis_chasy_s; S.chasyZhdut = !!(z && S.poslano && S.t - (S.poslT ?? 0) > z && !(S.teleg && S.teleg[1]) && S.doma.some(d => d.vlad === 1 && d.n >= 2)); if (S.chasyZhdut) S.celZh = (S.celZh || 0) + dt; } /* «Продержись»: часы идут, пока игрок воюет. Замолчал на derzhis_chasy_s секунд — часы ждут выстрела, как и первого (плашка говорит это словами): один выстрел и телефон на столе победой не кончаются. Целится или стрелять нечем — часы идут */
  if (D.cel && S.t - (S.celZh || 0) >= D.cel.t_s) { if (D.cel.tip === 'derzhis') { S.itog = 1; S.uderzhal = true; S.sob.push({ tip: 'konec', kto: 1, uderzhal: true }); } else { S.itog = 2; S.neUspel = true; S.sob.push({ tip: 'konec', kto: 2, ne_uspel: true }); } return; } // время цели вышло: «Продержись» — выстоял, «Успей» — не успел
  const V = D.voin;
  for (const d of S.doma) {
    const T = D.doma[d.tip];
    if (d.vlad && d.n < T.potolok) d.n = Math.min(T.potolok, d.n + T.rost * dt * (d.vlad === 2 && S.rezhim === 'zlost' ? D.rezh.zlost_rost : 1) * (d.vlad === 2 && S.hod2 ? S.hod2 : 1) * STR.rostYadra(D, d) * (D.sop && d.vlad === 2 && d.tip === 'hq' ? D.sop.hq_rost : 1) * (d.tip === 'hq' && D.svob && D.svob.dogon ? dogon(S, D, d.vlad) : 1) * osadaRost(S, D, d) * (d.tip === 'hq' && szhatie(D, STR.chasy(S)) ? 0 : 1));
    if (d.udar > 0) d.udar -= dt;
    if (D.kipyatok && d.vlad && (!D.kipyatok.tolko || d.vlad === D.kipyatok.tolko) && d.n >= Math.min(T.potolok, D.kipyatok.potolok) - 0.01) { d.n = Math.min(d.n, Math.max(Math.min(T.potolok, D.kipyatok.potolok), d.n - dt * 3)); // кипяток: полная башня сама шлёт половину в ближайшую чужую
      if (!d.ochered.length && S.t - (d.kipT == null ? -99 : d.kipT) >= D.kipyatok.pauza_s) { const c = S.doma.filter(x => x.vlad !== d.vlad).sort((p, q) => mezhdu(p, d) - mezhdu(q, d))[0]; if (c) { d.kipT = S.t; const bylo = S.poslano; poslat(S, D, d.id, c.id); S.poslano = bylo; S.sob.push({ tip: 'kipit', dom: d.id, vlad: d.vlad }); } } }
    // выход отряда
    const o = d.ochered[0];
    if (o) {
      o.t -= dt;
      while (o.t <= 0 && (o.ost > 0 && d.n >= 1 || o.dar > 0)) {
        o.t += o.shag || V.vyhod_s; if (o.ost > 0 && d.n >= 1) { o.ost--; d.n -= 1; } else o.dar--;
        if (D.svob && o.tx != null) { svVyhod(S, D, d, o, T); S.sob.push({ tip: 'vyhod', dom: d.id, vlad: d.vlad }); continue; }
        const c = S.doma[o.v], L = mezhdu(d, c) || 1, px = -(c.y - d.y) / L, py = (c.x - d.x) / L, b = (S.r() * 2 - 1) * V.razbros;
        const skok = d.tip === 'chervo' && d.para === o.v && D.chervo ? 1 - D.chervo.vyhod / L : 0; if (skok) S.sob.push({ tip: 'skachok', iz: d.id, v: c.id, vlad: d.vlad });
        S.voiny.push({ id: S.sled++, vlad: d.vlad, x: d.x + px * b + (c.x - d.x) * skok, y: d.y + py * b + (c.y - d.y) * skok, v: o.v, bok: b, iz: d.tip, sk: V.skorost * (D.sop && d.vlad === 2 ? Math.max(T.skorost || 1, D.sop.skorost) * Math.min(1, D.sop.skorost) : T.skorost || 1) * (0.92 + S.r() * 0.16) });
        S.sob.push({ tip: 'vyhod', dom: d.id, vlad: d.vlad });
      }
      if ((o.ost <= 0 || d.n < 1) && !(o.dar > 0)) d.ochered.shift();
    }
    // катушка стреляет по чужим рядом
    if (d.tip === 'katushka' && d.vlad) {
      d.strel -= dt;
      if (d.strel <= 0) {
        let cel = null, best = T.radius;
        for (const w of S.voiny) { if (w.vlad === d.vlad || w.ubit) continue; const L = Math.hypot(w.x - d.x, w.y - d.y); if (L < best) { best = L; cel = w; } }
        if (cel) { cel.ubit = true; d.strel = T.pauza; S.sob.push({ tip: 'vystrel', dom: d.id, x: cel.x, y: cel.y, vlad: d.vlad, kto: cel.vlad }); } else d.strel = 0;
      }
    }
  }
  STR.shag(S, D, dt, iskraStrazha);
  if (D.veter) S.veter = Math.floor(S.t / D.veter.smena_s) % 2 ? -1 : 1;
  { const z = sn(D); if (z) z.shag(S, D, dt); } // «Сверхновая»: Звезда растёт, газ гаснет
  if (D.obmen) obmen(S, D, dt);
  const obr = D.svob && D.svob.chered && (S.tik = (S.tik || 0) + 1) % 2; // svob.chered: искры, пришедшие в один такт, через такт идут с конца — ничью в такт (обе стороны бьют одну планету, оба Ядра падают разом) не забирает всегда первая сторона
  for (let i = 0, N = S.voiny.length; i < N; i++) { const w = S.voiny[obr ? N - 1 - i : i];
    if (w.ubit || S.itog) continue; /* партия кончилась в этот такт — остальные искры исход не переписывают (оба Ядра пали разом: победил тот, кто взял первым) */
    if (w.sv) { const q = svShag(S, D, w, dt, S.t, w.vet || 0, true); if (q) { w.ubit = true; if (q.dom) { if ((w.usil || 1) > 1 && q.dom.vlad !== w.vlad) S.sob.push({ tip: 'obhod', x: w.x, y: w.y, vlad: w.vlad, dom: q.dom.id, usil: w.usil, hq: q.dom.tip === 'hq' }); prishel(S, D, w, q.dom); } else { S.sob.push({ tip: q, x: w.x, y: w.y, vlad: w.vlad }); svZaryadPromaha(S, D, w); if (q === 'mimo') svKraj(S, D, w); } } continue; } // obhod — обходной удар дошёл до чужой планеты: вид празднует
    const c = S.doma[w.v], dx = c.x - w.x, dy = c.y - w.y, L = Math.hypot(dx, dy);
    if (L <= V.doshel) { w.ubit = true; prishel(S, D, w, c); continue; }
    w.x += dx / L * w.sk * dt + (D.veter ? D.veter.sila * S.veter * dt : 0); w.y += dy / L * w.sk * dt; w.dx = dx; w.put = (w.put || 0) + w.sk * dt;
  }
  if (D.svob && S.zerkala && S.zerkala.some(z => z.do <= S.t)) S.zerkala = S.zerkala.filter(z => !(z.do <= S.t)); // зеркало из промахов отжило своё
  if (D.svob && D.svob.volosok) for (const c of S.doma) if (c.vol) { c.n = 0; c.udar = Math.max(c.udar || 0, 0.2); /* Ядро на волоске мигает всё окно */ { const ost = Math.ceil(c.vol.do - S.t); if (ost !== c.vol.tik && ost > 0 && ost < Math.ceil(D.svob.volosok.s)) S.sob.push({ tip: 'volosok_tik', dom: c.id, vlad: c.vol.kto, ost, dolg: c.vol.dolg }); c.vol.tik = ost; } if (S.t >= c.vol.do && !S.itog) { const v = c.vol; delete c.vol; if (v.dolg > 0) { c.n = -v.dolg; zahvatit(S, D, c, v.kto, 0); } else { c.n = -v.dolg; S.sob.push({ tip: 'volosok_spas', dom: c.id, vlad: c.vlad, n: c.n }); } } } // «Волосок»: окно вышло — долг остался, Ядро взято; погашен — Ядро живо
  if (D.svob && S.kamni && S.kamni.some(k => k.do <= S.t)) { for (const k of S.kamni) if (k.do <= S.t) S.sob.push({ tip: 'shram_net', x: k.cx, y: k.cy, vlad: k.shram || 0 }); S.kamni = S.kamni.filter(k => !(k.do <= S.t)); } // «Шрам» отжил своё
  if (D.svob) svKamni(S, D, dt); // шайба: камни едут после искр, что их толкнули
  if (D.sshibka) sshibki(S, D, dt);
  if (D.rozhd && D.rost === 'zhar' && D.zhar) zharko(S, D, dt); if (D.rozhd && D.rost === 'pochka' && D.pochka) pochki(S, D, dt); if (D.rozhd && D.rost === 'posev' && D.posev) posevy(S, D);
  if (S.voiny.length && S.voiny.some(w => w.ubit)) S.voiny = S.voiny.filter(w => !w.ubit);
  ZP.posle(S, D, dt);
  ST.shag(S, D, zahvatit); // «Ставка»: игла в Ядро кончилась, а Ядро стоит — стрелок уходит хозяину Ядра
  // бот соперника
  if (S.volny.length) { const gotovy = S.volny.filter(v => v.t <= S.t); if (gotovy.length) { S.volny = S.volny.filter(v => v.t > S.t); for (const v of gotovy) volna(S, D, v); } }
  // режиссёр радости: меряет игрока и подстраивает соперника на лету (числа — bashni.json, rezh)
  const Z = D.rezh; let k = 1, mir = false; S.bezRad += dt;
  if (Z && Z.vkl) {
    const a = sila(S, 1), b = sila(S, 2), dol = a / (a + b || 1);
    const aktiven = S.t - S.poslT < Z.aktiv_s; // стоящему на месте поблажек нет
    if (aktiven && (S.bezRad > Z.pauza_s || dol < Z.tonet) && S.t >= S.zevokSled) { S.zevokDo = S.t + Z.zevok_s; S.zevokSled = S.zevokDo + Z.zevok_pauza_s; }
    if (S.t < S.zevokDo) { k = Z.zevok_k; mir = true; S.rezhim = 'zevok'; }
    else if (dol > Z.davit) { k = Z.zlost_k; S.rezhim = 'zlost'; } else S.rezhim = '';
    if (aktiven && S.bezRad > Z.podarok_s && S.t - S.podarokT > Z.podarok_pauza_s) podarok(S, Z);
  }
  S.botT -= dt / k;
  if (S.botT <= 0) { S.botT = D.bot.dumaet_s[S.uroven] * (0.8 + S.r() * 0.4); botHod(S, D, 2, D.bot.oshibka[S.uroven], mir); }
}

// Подарок: у ближней к игроку чужой постройки защитники разбегаются — лёгкая добыча, когда радости давно не было.
function podarok(S, Z) {
  const moi = S.doma.filter(d => d.vlad === 1); if (!moi.length) return;
  const bliz = d => Math.min(...moi.map(m => mezhdu(m, d)));
  const kand = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq' && d.n > Z.podarok_n).sort((p, q) => (p.vlad - q.vlad) * 100 + bliz(p) - bliz(q))[0];
  if (!kand) return;
  kand.n = kand.vlad ? Math.max(Z.podarok_n, kand.n * 0.5) : Z.podarok_n; S.podarokT = S.t; S.sob.push({ tip: 'podarok', dom: kand.id });
}

// Смена владельца: общая для штурма и для волны цепной реакции. glub — звено цепи (0 — обычный штурм).
export const vesVoina = (D, w, c = null) => (w.usil || 1) * (w.kor >= 0 && D.svob && D.svob.koridor && (!c || !D.svob.koridor.v_strelka || c.id === w.kor) ? D.svob.koridor.ves : 1) * (D.kom && (!D.kom.tolko || w.vlad === D.kom.tolko) ? Math.min(D.kom.max, 1 + D.kom.za_kletku * (w.put || 0)) : 1); // снежный ком: дальний путь — тяжёлый удар; usil — обходной удар свободного выстрела
// Великий обмен: кто долго давит, тот меняется числами с соперником — зеркальные башни обмениваются гарнизонами. Воины в пути остаются.
function obmen(S, D, dt) {
  const O = D.obmen; if (S.obmenByl) return;
  if (S.obOtschet != null) { S.obOtschet -= dt; if (S.obOtschet > 0) return; S.obmenByl = true; S.obOtschet = null;
    for (const a of S.doma) { const b = S.doma.find(x => x.id > a.id && Math.abs(x.x + a.x) < 1e-6 && Math.abs(x.y + a.y) < 1e-6); if (!b) continue; const n = a.n; a.n = b.n; b.n = n; a.ochered = []; b.ochered = []; }
    S.sob.push({ tip: 'obmen' }); return; }
  const a = sila(S, 1), b = sila(S, 2), dol = a + b ? a / (a + b) : 0.5;
  S.obDerzh = S.t >= O.ne_ranshe_s && (dol > O.dolya || dol < 1 - O.dolya) ? (S.obDerzh || 0) + dt : 0;
  if (S.obDerzh >= O.derzhat_s) { S.obOtschet = O.otschet_s; S.sob.push({ tip: 'obmen_skoro' }); }
}
// «Шрам» (svob.shram, галочка sv_shram, выключена; 17.12): захват сам меняет поле. Взяли чужую планету c — на линии от неё к ближней планете бывшего
// хозяина на zhivet_s секунд встаёт камень: прямой добивающий и прямой ответный удар закрыты, ответ идёт обходом (отскок бьёт сильнее). Не больше max сразу.
function svShram(S, D, c, byl, vlad) { const Z = D.svob && D.svob.shram; if (!Z || !Z.vkl || !byl || !vlad || byl === vlad) return;
  const K = S.kamni || (S.kamni = []); if (K.filter(k => k.shram).length >= Z.max) return;
  const b = S.doma.filter(d => d.vlad === byl && d !== c).sort((p, q) => Math.hypot(p.x - c.x, p.y - c.y) - Math.hypot(q.x - c.x, q.y - c.y))[0]; if (!b) return;
  const L = Math.hypot(b.x - c.x, b.y - c.y) || 1, R = rPop(D, c) + Z.r + Z.zazor, x = c.x + (b.x - c.x) / L * R, y = c.y + (b.y - c.y) / L * R;
  if (S.doma.some(d => d !== c && Math.hypot(d.x - x, d.y - y) < rPop(D, d) + Z.r + Z.zazor) || K.some(k => !k.R && Math.hypot(k.cx - x, k.cy - y) < k.r + Z.r)) return;
  K.push({ cx: x, cy: y, r: Z.r, do: S.t + Z.zhivet_s, shram: byl }); S.sob.push({ tip: 'shram', x, y, vlad: byl, dom: c.id }); }
const iskraStrazha = (S, D, d, o) => svVyhod(S, D, d, o, D.doma[d.tip]);
function zahvatit(S, D, c, vlad, glub) { if (STR.upal(S, D, c, vlad, iskraStrazha)) return; c.zp = 0; /* «Промах заряжает»: заряд промахов — хозяина, при захвате он пропадает */
  const byl = c.vlad; c.vlad = vlad; c.n = 1; c.ochered = []; c.plan = null; c.zas = null; c.strel = 0.4; c.prosh = null; c.kor = null;
  S.sob.push({ tip: 'zahvat', dom: c.id, vlad, byl, glub }); svShram(S, D, c, byl, vlad); if (byl === 1) S.poteryano = (S.poteryano || 0) + 1; // для звёзд: игрок потерял планету
  if (c.dar && D.syurpriz) { c.dar = false; const Y = D.syurpriz, x = S.r(), chto = x < Y.shans[0] ? 'plus' : x < Y.shans[0] + Y.shans[1] ? 'vzryv' : 'kloun'; // сюрприз в башне
    if (chto === 'plus') c.n += Y.plus; else if (chto === 'kloun') c.n = 1;
    else for (const o of S.doma) if (o.vlad !== vlad && o !== c && mezhdu(o, c) <= Y.radius) o.n = Math.max(o.vlad ? 1 : 0, o.n - Y.vzryv / (D.doma[o.tip].bronya || 1));
    S.sob.push({ tip: 'dar', dom: c.id, vlad, chto }); }
  if (vlad === 1) { S.bezRad = 0; S.zahvatov = (S.zahvatov || 0) + 1; }
  const K = D.kombo; // серия: захваты подряд дают бонусных воинов — честно, обеим сторонам
  if (K && !(K.tolko_igrok && vlad !== 1)) { const q = (S.serii = S.serii || { 1: { n: 0, t: -99 }, 2: { n: 0, t: -99 } })[vlad]; q.n = S.t - q.t <= K.okno_s ? q.n + 1 : 1; q.t = S.t; if (vlad === 1) { S.kombo = q.n; S.komboMax = Math.max(S.komboMax || 0, q.n); }
    if (q.n >= 2) { const bonus = Math.min(K.bonus_max, (q.n - 1) * K.bonus); c.n += bonus; S.sob.push({ tip: 'kombo', dom: c.id, n: q.n, bonus, vlad }); } }
  if (c.tip === 'hq') { S.itog = vlad; S.sob.push({ tip: 'konec', kto: vlad }); return; }
  if (vlad === 1 && D.cel && D.cel.tip === 'uspej' && S.zahvatov >= D.cel.n) { S.itog = 1; S.sob.push({ tip: 'konec', kto: 1, uspel: true }); return; } // цель «Успей»: зажёг сколько надо
  const C = D.cep; if (C && glub < C.glubina) S.volny.push({ t: S.t + C.zaderzhka_s, dom: c.id, vlad, glub: glub + 1 });
}

// Цепная реакция: взятая башня через миг бьёт волной по чужим соседям; слабые переходят и бьют дальше.
function volna(S, D, v) {
  const C = D.cep, o = S.doma[v.dom]; if (o.vlad !== v.vlad || S.itog) return;
  const uron = Math.max(1, C.uron - (v.glub - 1) * C.zatuhanie); S.sob.push({ tip: 'volna', dom: o.id, vlad: v.vlad, glub: v.glub });
  for (const c of S.doma) {
    if (c.vlad === v.vlad || mezhdu(c, o) > C.radius) continue;
    c.udar = 0.6;
    if (c.tip === 'hq') { c.n = Math.max(1, c.n - uron / (D.doma.hq.bronya || 1)); continue; }
    if (c.n <= uron) zahvatit(S, D, c, v.vlad, v.glub); else c.n -= uron;
  }
}

// Сшибка на дороге: чужие воины, сойдясь, вяжутся в узел; все, кто подбежал, влетают в него. Стихло — узел лопается,
// и решает закон толпы: у большей стороны выживает корень из (a² − b²). 20 на 12 — прошли 16; поровну — никто.
// Вселенная растёт: сшибки греют её, и когда в них сошлось iskr воинов, очередная сшибка рождает на своём месте новую ничью планету. Числа — neon.json (rozhd). Честно для обоих: планета ничья.
// Вселенная растит узлы. posadit — общая посадка новой ничьей планеты у точки (x, y): не в тесноте, не за краем, не больше max за партию и planet_max на поле, не чаще pauza_s.
function posadit(S, D, x, y, garn) { const R = D.rozhd, P = D.pole;
  if ((S.rozhdeno || 0) >= R.max || S.doma.length >= R.planet_max || S.t - (S.rozhdT == null ? -99 : S.rozhdT) < R.pauza_s) return null;
  const mozhno = (x, y) => Math.abs(x) <= P.shir / 2 - R.kraj && Math.abs(y) <= P.vys / 2 - R.kraj && S.doma.every(d => Math.hypot(d.x - x, d.y - y) >= R.mezhdu) && (S.kamni || []).every(q => Math.abs(Math.hypot(q.cx - x, q.cy - y) - (q.R || 0)) >= q.r + (R.ot_kamnya || 0)) && (S.portaly || []).every(q => Math.hypot(q.x - x, q.y - y) >= (R.ot_portala || 0)) /* не на портале: планета закрывала вход и стрелку (бой 9.3, 31.12) */ /* не на камне и не на круге, по которому камень ездит: камни «Маяка» катались сквозь рождённую планету */, ot = { x, y }, f0 = S.r() * 6.283; let est = mozhno(x, y);
  for (let r = R.shag; !est && r <= R.daleko; r += R.shag) for (let k = 0; k < 12 && !est; k++) { const qx = ot.x + Math.cos(f0 + k * 0.5236) * r, qy = ot.y + Math.sin(f0 + k * 0.5236) * r; if (mozhno(qx, qy)) { x = qx; y = qy; est = true; } } // тесно — узел вылетает на ближайшее свободное место
  if (!est) return null; garn = garn || R.garnizon;
  const d = { id: S.doma.length, x, y, tip: R.tipy[Math.floor(S.r() * R.tipy.length)], vlad: 0, n: Math.round(garn[0] + S.r() * (garn[1] - garn[0])), ochered: [], strel: 0, udar: 0, rozhden: S.t };
  S.doma.push(d); S.rozhdeno = (S.rozhdeno || 0) + 1; S.rozhdT = S.t; S.sob.push({ tip: 'rozhd', dom: d.id, x, y, ot }); return d; }
export function rodit(S, D, x, y, iskr) { const R = D.rozhd; // звезда из сшибки: каждая сшибка греет вселенную; нагрелась до iskr — следующая сшибка рождает звезду
  S.zhar = (S.zhar || 0) + iskr; if (S.zhar < R.iskr) return null; const d = posadit(S, D, x, y); if (d) S.zhar = 0; return d; }
export function zharko(S, D, dt) { const Z = D.zhar, K = S.teplo || (S.teplo = new Map()); // узел там, где жарко: клетка, через которую пролетело больше всего искр, раз в kazhdye_s рождает планету
  for (const w of S.voiny) if (!w.ubit) { const k = Math.round(w.x / Z.kletka) + '_' + Math.round(w.y / Z.kletka); K.set(k, (K.get(k) || 0) + dt); }
  S.zharT = (S.zharT == null ? Z.pervyj_s : S.zharT) - dt; if (S.zharT > 0) return null; S.zharT = Z.kazhdye_s;
  let luch = null, mx = Z.porog; for (const [k, v] of K) if (v > mx && S.doma.every(d => Math.hypot(d.x - k.split('_')[0] * Z.kletka, d.y - k.split('_')[1] * Z.kletka) >= Z.ot_planet)) { mx = v; luch = k; }
  const d = luch ? posadit(S, D, luch.split('_')[0] * Z.kletka, luch.split('_')[1] * Z.kletka) : null; for (const [k, v] of K) K.set(k, v * Z.ostyvaet); return d; } // каждый срок поле остывает: жарко только там, где летают сейчас
// Сигнал сеет узел: большой отряд (от iskr искр) на дальнем пути (от dal) оставляет посередине пути новый ничей узел — он проклюнется, когда там пролетит середина отряда
function poseyat(S, D, iz, v, k) { const C = D.posev, L = mezhdu(iz, v); if (k < C.iskr || L < C.dal || iz.tip === 'chervo' && iz.para === v.id) return; (S.posevy || (S.posevy = [])).push({ t: S.t + L / 2 / D.voin.skorost + k * D.voin.vyhod_s / 2, x: (iz.x + v.x) / 2, y: (iz.y + v.y) / 2, ot: { x: iz.x, y: iz.y } }); }
export function posevy(S, D) { if (!S.posevy || !S.posevy.length) return null; const g = S.posevy.findIndex(p => p.t <= S.t); if (g < 0) return null; const p = S.posevy.splice(g, 1)[0], d = posadit(S, D, p.x, p.y, D.posev.garnizon); if (d) S.sob[S.sob.length - 1].ot = p.ot; return d; }
export function pochki(S, D, dt) { const C = D.pochka; let rod = null; // почкование: планета, что держит ot искр дольше derzhit_s, выпускает рядом маленький ничей узел и платит за него долей cena
  for (const d of S.doma) { if (!d.vlad || d.n < C.ot) { d.polnT = 0; continue; } d.polnT = (d.polnT || 0) + dt; if (d.polnT < C.derzhit_s || rod) continue; d.polnT = 0; const f = Math.atan2(-d.y, -d.x) + (S.r() - 0.5) * C.razbros, q = posadit(S, D, d.x + Math.cos(f) * C.ryadom, d.y + Math.sin(f) * C.ryadom, C.garnizon); if (q) { d.n -= Math.round(d.n * C.cena); S.sob[S.sob.length - 1].ot = { x: d.x, y: d.y }; rod = q; } }
  return rod; }
function sshibki(S, D, dt) {
  const Z = D.sshibka, zh = S.voiny.filter(w => !w.ubit);
  for (const w of zh) for (const u of S.uzly) if (Math.hypot(w.x - u.x, w.y - u.y) <= Z.vlet) { w.ubit = true; u.kto[w.vlad].push(w); u.tish = 0; break; }
  const A = zh.filter(w => !w.ubit && w.vlad === 1), B = zh.filter(w => !w.ubit && w.vlad === 2);
  for (const a of A) for (const b of B) { if (a.ubit) break; if (b.ubit || Math.hypot(a.x - b.x, a.y - b.y) > Z.radius) continue;
    a.ubit = b.ubit = true; const u = { id: S.sled++, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, kto: [null, [a], [b]], tish: 0 }; S.uzly.push(u); S.sob.push({ tip: 'uzel', x: u.x, y: u.y }); }
  for (const u of S.uzly) { u.tish += dt; if (u.tish < Z.tishina) continue; u.vse = true;
    const a = u.kto[1].length, b = u.kto[2].length, pob = a > b ? 1 : b > a ? 2 : 0, k = pob ? Math.round(Math.sqrt(Math.abs(a * a - b * b))) : 0;
    if (pob) u.kto[pob].slice(0, k).forEach((w, i) => { const f = i * 2.4, r = Math.min(0.45, 0.08 * Math.sqrt(i)); w.ubit = false; w.x = u.x + Math.cos(f) * r; w.y = u.y + Math.sin(f) * r; S.voiny.push(w); });
    S.sshibok = (S.sshibok || 0) + 1; S.sob.push({ tip: 'sshibka', x: u.x, y: u.y, a, b, vlad: pob, proshlo: k, bolshaya: a + b > Z.bolshoj }); if (D.rozhd && (D.rost || 'sshibka') === 'sshibka') rodit(S, D, u.x, u.y, a + b); }
  if (S.uzly.some(u => u.vse)) S.uzly = S.uzly.filter(u => !u.vse);
}

// Засада (svob.zasada): искры, что пришли на свою планету меньше чем за okno_s до чужого удара, защищают с весом ves — лишние ves − 1 гасят удар первыми.
// Увидел чужой прицел (телеграф) — успел подкрепить — залп разбивается. Вернёт урон, что остался после засады.
export const zasadaVkl = D => !!(D.svob && D.svob.zasada && D.svob.zasada.vkl);
function zasada(S, D, c, u) { if (!zasadaVkl(D) || !c.zas || !c.zas.length) return u; const Z = D.svob.zasada; c.zas = c.zas.filter(e => S.t - e.t < Z.okno_s && e.k > 0);
  for (const e of c.zas) { if (u <= 0) break; const m = Math.min(u, e.k); e.k -= m; u -= m; } return u; }
// «Порох» (svob.poroh, черновик конкурса 17.12, design/neon_svobodno/konkurs_1712/r3/poroh.md): чужая искра погасла о гарнизон планеты (не Ядра) — в планету ложится dolya пороха (c.por[сторона искры]).
// Планету взяли (любым залпом) — порох вылетает искрами взявшего дальше по прямой взявшей искры, шириной её веера; впереди нет планеты — порох лежит. chej: 'nich' — весь порох планеты, 'svoi' — только сгоревшие здесь искры самого взявшего.
function svPorohKop(D, c, w) { const P = D.svob && D.svob.poroh; if (!P || !P.vkl || !c.vlad || c.tip === 'hq' || w.pr) return; const q = c.por || (c.por = [0, 0, 0]); q[w.vlad] += Math.max(0, Math.min(P.dolya, P.max - (P.chej === 'svoi' ? q[w.vlad] : q[1] + q[2]))); } // потолок max — на весь общий порох планеты, не на долю стороны
// porohCel — куда вылетит порох стороны kto из планеты c по прямой (ux, uy): { dom, n, tx, ty } или null (пороха мало, впереди пусто, край или камень). Один расчёт для хода (svPoroh) и для прицела (main.js): прицел не обещает лишнего.
export function porohCel(S, D, c, kto, ux, uy, dop = 0) { // dop — порох, который добавит сам залп, пока берёт планету (прицел считает вперёд)
  const P = D.svob && D.svob.poroh; if (!P || !P.vkl || !c || !c.por || ux == null) return null; const n = Math.floor(Math.min(P.max, (P.chej === 'svoi' ? c.por[kto] : c.por[1] + c.por[2]) + dop)); if (n < P.min) return null;
  const tx = c.x + ux * P.dal, ty = c.y + uy * P.dal, L = luch(S, D, c.vlad === kto ? c : { ...c, vlad: kto } /* прицел считает до захвата: луч идёт так, будто планета уже у стрелка (свои планеты его пропускают) */, tx, ty, -1), urok = t => D.uchenik != null && kto === 2 && t.tip === 'hq' && t.vlad === 1; /* на уроках с защитой новичка порох соперника в Ядро игрока не летит */ if (L.konec === 'dom' && L.dom !== c.id && !urok(S.doma[L.dom])) return { dom: L.dom, n, tx, ty };
  // Прямо впереди пусто: порох берёт ближайшую к прямой не свою планету в конусе konus (рад) — взятая бочка стреляет, а не молчит. Нет и такой — доля v_garnizon пороха остаётся в планете искрами.
  const src = c.vlad === kto ? c : { ...c, vlad: kto }; let b = null, ba = P.konus || 0; for (const t of S.doma) { if (t.id === c.id || t.vlad === kto || urok(t)) continue; const dx = t.x - c.x, dy = t.y - c.y, r = Math.hypot(dx, dy); if (!r || r > P.dal) continue; const a = Math.acos(Math.max(-1, Math.min(1, (dx * ux + dy * uy) / r))); if (a >= ba) continue; const x2 = c.x + dx / r * P.dal, y2 = c.y + dy / r * P.dal, L2 = luch(S, D, src, x2, y2, -1); if (L2.konec === 'dom' && L2.dom === t.id) { b = { dom: t.id, n, tx: x2, ty: y2 }; ba = a; } }
  if (b) return b; const g = Math.floor(n * (P.v_garnizon || 0)); return g > 0 ? { dom: c.id, n: g, sam: 1 } : null; }
// Цель пороха считаем ДО захвата (porohDo), вылет — после: «Шрам» ставит камень в миг захвата, а прицел игрока его ещё не видел — прицел и ход обязаны совпасть.
const porohDo = (S, D, c, w) => { const P = D.svob && D.svob.poroh; return P && P.vkl && !w.pr ? porohCel(S, D, c, w.vlad, w.ux, w.uy) : null; };
function svPoroh(S, D, c, w, e) { if (!e || S.itog) return; const P = D.svob.poroh, n = e.n; if (e.sam) { c.n += n; if (P.chej === 'svoi') c.por[w.vlad] = 0; else c.por = [0, 0, 0]; S.sob.push({ tip: 'poroh', dom: c.id, vlad: w.vlad, n, v: c.id, sam: 1 }); return; }
  c.ochered.push({ v: e.dom, ost: 0, t: 0, dar: n, tx: e.tx, ty: e.ty, cel: -1, rb: w.rb == null ? D.svob.fokus.veer : w.rb, shag: Math.min(D.voin.vyhod_s, (D.svob.zalp_s || 99) / n), vet: D.veter ? D.veter.sila * (S.veter || 1) : 0 /* ветер сносит порох, как любой залп: цель считал luch с тем же ветром */, pr: 1 }); if (P.chej === 'svoi') c.por[w.vlad] = 0; else c.por = [0, 0, 0]; S.sob.push({ tip: 'poroh', dom: c.id, vlad: w.vlad, n, v: e.dom }); }
function prishel(S, D, w, c) {
  if (c.tip === 'zvezda') { const z = sn(D); if (z) z.prishla(S, D, w, c); return; } // «Сверхновая»: искра — масса и заряд Звезды
  if (c.vol) { if (c.vlad === w.vlad) { c.vol.dolg -= 1; S.sob.push({ tip: 'podmoga', dom: c.id, vlad: w.vlad }); } else { c.vol.dolg += vesVoina(D, w, c) / bronya(S, D, c); c.udar = 1.2; } return; } // «Волосок» (svob.volosok): пробитое Ядро висит s секунд — свои искры гасят долг, чужие растят; исход решает shag
  if (c.vlad === w.vlad) { c.n += 1; { const Tt = D.svob && D.svob.tetiva; if (Tt && Tt.vkl && Tt.podpitka && c.vystT != null && c.zar && S.t - c.vystT < c.zar) c.vystT -= Tt.glotok_s; } /* «Подпитка» (svob.tetiva.podpitka, галочка sv_podpitka, выключена): подмога дозаряжает свою планету — каждая искра снимает glotok_s перезарядки */ if (c.prosh && c.prosh.z === w.z) c.prosh.ost--; else if (zasadaVkl(D)) (c.zas = (c.zas || []).filter(e => S.t - e.t < D.svob.zasada.okno_s)).push({ t: S.t, k: D.svob.zasada.ves - 1 }); /* засада: свежая подмога стоит ves */ S.sob.push({ tip: 'podmoga', dom: c.id, vlad: w.vlad, iz: w.izId, isk: w.id }); if (w.korm) S.sob.push({ tip: 'strazh_glotok', dom: c.id, vlad: w.vlad }); return; }
  if (w.vlad === 1 && c.tip === 'hq' && !S.bilYadro && w.dalshe == null) { S.bilYadro = true; S.bilT = S.t; } /* хвост залпа, долетевший до Ядра сам, не в счёт: защиту урока снимает только прицельный удар */ // «Соперник учится у тебя» (svob.bot.uchenik): игрок первым ударил в Ядро соперника
  if (w.otsk) S.otskUdach = (S.otskUdach || 0) + 1; // удачный отскок: искра от края дошла до чужой планеты (урок 1.4 держит подсказку до него)
  let kl = 1; { const K = D.svob && D.svob.kleshchi; if (K && K.vkl && w.sv && w.ux != null && w.dalshe == null) { const L = (c.kl || (c.kl = [])), c0 = Math.cos(K.ugol_min * Math.PI / 180); for (let i = L.length - 1; i >= 0; i--) if (S.t - L[i].t > K.okno_s || L[i].vc !== c.vlad) L.splice(i, 1);
    let bi = -1, bg = 0; for (let i = 0; i < L.length; i++) { const e = L[i]; if (e.vl !== w.vlad || e.iz === w.izId) continue; const g = (c0 - (w.ux * e.ux + w.uy * e.uy)) / (c0 + 1); if (g > bg) { bg = g; bi = i; } }
    if (bi >= 0) { const e = L[bi]; L.splice(bi, 1); const v0 = vesVoina(D, w, c); kl = Math.max(1, Math.min(1 + (K.ves - 1) * bg, Math.max(K.ves, D.svob.usil.max || 0) / v0)); S.sob.push({ tip: 'kleshchi', dom: c.id, vlad: w.vlad, g: bg, ux: w.ux, uy: w.uy, ex: e.ux, ey: e.uy }); } else L.push({ t: S.t, vl: w.vlad, iz: w.izId, ux: w.ux, uy: w.uy, vc: c.vlad }); } } /* «Клещи» (svob.kleshchi, галочка sv_kleshchi выключена; design/neon_svobodno/ariz_kleshchi_1712.md): искра смыкается с одной искрой своей стороны из ДРУГОЙ планеты, ударившей в эту же цель не раньше okno_s назад; вес пары 1 + (ves − 1)·g, g = (cos φ₀ − cos φ)/(cos φ₀ + 1) — от нуля на пороге ugol_min до 1 при 180°. Сила — от угла, не от массы: одна искра разведки даёт одну пару. Хвост прошивки и подмога в счёт не идут */
  const n0 = c.n, u0 = kl * vesVoina(D, w, c) * (c.tip === 'hq' && (w.usil || 1) > 1 && !w.zp && w.vert == null /* портал-пушка бьёт ровно во столько, сколько показывает */ && D.svob && D.svob.usil.hq || 1) / bronya(S, D, c), u1 = zasada(S, D, c, u0); c.n -= u1; if (u1 < u0 - 1e-9) S.sob.push({ tip: 'zasada', dom: c.id, vlad: c.vlad, k: u0 - u1, x: w.x, y: w.y, ux: w.ux, uy: w.uy }); /* засада видна (design/neon_svobodno/ariz_zasada_vidna_1812.md): удар погашен свежей подмогой — экран рисует вспышку о щит в точке удара */ if (u1 > 1e-9) c.udar = 1.2; /* белеет только планета, которую и правда задели */ { const Uc = D.svob && D.svob.bot && D.svob.bot.uchenik; if (c.n < porogNol(D) && Uc && Uc.yadro !== false && w.vlad === 2 && c.tip === 'hq' && c.vlad === 1 && D.uchenik != null && (!S.bilYadro || S.t < S.bilT + (Uc.otvet_s || 0)) && S.t < D.uchenik) c.n = porogNol(D); } ST.zamok(D, w, c, n0, porogNol(D)); /* «Ставка»: веер Ядро не берёт */ /* «Соперник учится у тебя»: пока запрет держит, Ядро новичка не взять — ни «Пристрелкой», ни хвостом (журнал 17.12, игрок 9ambtvx4: слил Ядро до нуля, 3 искры «Пристрелки» взяли его на 10,6-й секунде первой партии) */ const ur = n0 - c.n; svPorohKop(D, c, w); // ur — сколько снял этот удар (экран складывает урон залпа в одну цифру) // главную башню пробить труднее: один её защитник стоит нескольких нападающих
  { const F = D.svob && D.svob.final, src = S.doma[w.izId]; if (F && F.vkl && F.otdacha && c.tip === 'hq' && c.vlad && c.n >= 0 && src && src !== c) { const b0 = (D.urok && D.urok.bronya_hq) || D.doma.hq.bronya || 1; c.otd = (c.otd || 0) + Math.min(1, F.otdacha * Math.max(0, 1 - bronya(S, D, c) / b0)); while (c.otd >= 1) { c.otd -= 1; svVyhod(S, D, c, { tx: src.x, ty: src.y, v: src.id, cel: src.id, rb: F.otdacha_veer || 0, vet: 0 }); S.sob.push({ tip: 'otdacha', dom: c.id, vlad: c.vlad, v: src.id }); } } } /* отдача: Ядро устояло — доля удара, равная растаявшей доле брони, летит обратно в планету, откуда били */
  const chej = c.vlad, Pr = D.svob && D.svob.proshivka, Vl = D.svob && D.svob.volosok, Pn = porogNol(D); if (c.n < Pn && Vl && Vl.vkl && c.tip === 'hq' && c.vlad && (c.volN || 0) < Vl.raz) { c.vol = { kto: w.vlad, do: S.t + Vl.s, dolg: Pn - c.n }; c.n = 0; c.volN = (c.volN || 0) + 1; S.sob.push({ tip: 'volosok', dom: c.id, vlad: w.vlad, dolg: c.vol.dolg, ur }); } /* «Волосок»: первый пробой Ядра не берёт его, а открывает окно s секунд */ else if (c.n < Pn) { const ie = S.sob.length, pe = porohDo(S, D, c, w); zahvatit(S, D, c, w.vlad, 0); if (S.sob[ie]) { S.sob[ie].ur = ur; S.sob[ie].x = w.x; S.sob[ie].y = w.y; S.sob[ie].iz = w.izId; S.sob[ie].isk = w.id; } /* iz, isk — из какой планеты пришла искра и её номер: по ним рука слышит собранный залп (ruka.js → sobran) */ /* место последней искры: вид захвата льётся от него (zaliv.js) */ if (Pr && Pr.vkl && w.z != null && c.tip !== 'hq') c.prosh = { z: w.z, ost: Pr.garnizon }; svPoroh(S, D, c, w, pe); } /* прошивка (neon.json → svob.proshivka): взявший залп оставляет garnizon искр, остальные летят дальше; Ядро — конец пути */ else S.sob.push({ tip: 'udar', dom: c.id, vlad: w.vlad, ost: c.n, ur, x: w.x, y: w.y, iz: w.izId, isk: w.id, ...(u1 < 1e-9 ? { pog: 1 } : {}) }); /* pog — «Засада» погасила удар целиком: экран показывает только щит, без «попал» */
  if (chej && !D.sshibka && D.rozhd && D.rozhd.boj && (D.rost || 'sshibka') === 'sshibka') rodit(S, D, c.x, c.y, D.rozhd.boj); // без сшибки на дороге вселенную греет бой у планеты: каждая искра, ударившая в чужую планету, даёт boj тепла
}

// Ход бота: самая выгодная цель, на которую хватает половин гарнизонов из ближних домов.
export function botHod(S, D, kto, oshibka = 0, mir = false) { // mir: бот «зевает» — берёт только ничьи постройки, игрока не трогает
  const B = D.bot, moi = S.doma.filter(d => d.vlad === kto);
  if (!moi.length) return false;
  const vPuti = {}; for (const w of S.voiny) if (w.vlad === kto) vPuti[w.v] = (vPuti[w.v] || 0) + 1;
  for (const d of moi) for (const o of d.ochered) vPuti[o.v] = (vPuti[o.v] || 0) + o.ost;
  const hody = [];
  for (const c of S.doma) {
    if (c.vlad === kto || mir && c.vlad !== 0) continue;
    const blizh = blizhVidnye(S, D, moi, c, B.istochnikov); if (!blizh.length) continue;
    const put = mezhdu(blizh[0], c) / D.voin.skorost;
    const nado = (c.n + (c.vlad ? D.doma[c.tip].rost * put : 0)) * bronya(S, D, c) + B.zapas - (vPuti[c.id] || 0);
    if (nado <= 0) continue;
    let sila = 0; const ist = [];
    for (const d of blizh) { const k = Math.ceil(Math.floor(d.n) * D.posyl.dolya); if (k < 2) continue; ist.push(d); sila += k; if (sila >= nado) break; }
    if (sila < nado) continue;
    hody.push({ c, ist, ves: (B.cena[c.tip] ?? D.doma[c.tip].cena) / (nado + put * 2) });
  }
  if (!hody.length && mir) return false;
  if (!hody.length) { // ни на что не хватает: стягиваем силы в дом, ближний к чужой кружке
    const vrag = S.doma.find(d => d.tip === 'hq' && d.vlad !== kto); if (!vrag || moi.length < 2) return false;
    const po = moi.slice().sort((a, b) => mezhdu(a, vrag) - mezhdu(b, vrag)), tyl = po[po.length - 1];
    if (tyl.n < 6) return false;
    poslat(S, D, tyl.id, po[0].id); return true;
  }
  hody.sort((a, b) => b.ves - a.ves);
  const h = S.r() < oshibka ? hody[Math.floor(S.r() * hody.length)] : hody[0];
  const g = D.svob ? botZhest(S, D, h.ist, h.c) : null; for (const d of h.ist) poslat(S, D, d.id, h.c.id, false, g ? g.t(d) : null);
  return true;
}

// Ядро догоняет (svob.dogon): у кого планет меньше, у того Ядро растёт быстрее — на za_planetu за каждую планету отставания, не больше max. Отрыв к 20-й секунде не решает партию сам.
export const dogon = (S, D, kto) => { const G = D.svob.dogon; if (!G || !G.vkl) return 1; let r = 0; for (const d of S.doma) if (d.vlad && d.tip !== 'hq') r += d.vlad === kto ? -1 : 1; return Math.min(G.max, 1 + G.za_planetu * Math.max(0, r)); };
export const sila = (S, kto) => S.doma.reduce((s, d) => s + (d.vlad === kto ? d.n : 0), 0) + S.voiny.reduce((s, w) => s + (w.vlad === kto ? 1 : 0), 0);
