// Карта с замыслом (АРИЗ design/neon_svobodno/karty_zamysel_2412/ariz_zamysel_2412.md). У каждого замысла свой силуэт и свой план: следующая карта должна удивить (Роман, 24.12: «карты довольно однотипные»).
// Поле симметрично на пол-оборота: деталь ставит нижнюю половину, верхнюю строит svAvtor. Прямую из Ядра в Ядро, лишние победы первым залпом и пустые поля отсеивает отбор (pravilo.mjs, roboty.mjs).
// m — мастер из karty.js, ch — числа из karty.json → zamysel.
const PI = Math.PI, YADRO = 5.6, okr = (x, t = 100) => Math.round(x * t) / t;
const FERMA = 'korzina', PUSHKA = 'katushka', TURBO = 'korobok';
// pl — планета с парой; vid — чем она полезна; n — гарнизон [от, до]; vlad 1 — своя с первой секунды
const pl = (m, x, y, vid = FERMA, n = m.G.blizko, vlad = 0) => m.dom(x, y, vid, m.cel(...n), true, vlad);
const seredina = (m, vid, n) => m.dom(0, 0, vid, m.cel(...n), false);
// Стена от точки до точки: камни вплотную по кругу огромного радиуса, игра рисует их одной лентой. izgib — насколько середина уходит вбок
function stena(m, r, [x0, y0], [x1, y1], izgib = 0.06) { const L = Math.hypot(x1 - x0, y1 - y0), h = izgib || 0.06, R = (L * L / 4 + h * h) / (2 * Math.abs(h)), s = Math.sign(h), nx = -(y1 - y0) / L * s, ny = (x1 - x0) / L * s, cx = okr((x0 + x1) / 2 - nx * (R - Math.abs(h))), cy = okr((y0 + y1) / 2 - ny * (R - Math.abs(h))), RR = okr(R);
  const a0 = Math.atan2(y0 - cy, x0 - cx); let d = Math.atan2(y1 - cy, x1 - cx) - a0; d = Math.atan2(Math.sin(d), Math.cos(d)); const n = Math.max(2, Math.ceil(L / (r * 1.5))); for (let i = 0; i <= n; i++) m.sv.kamni.push({ cx, cy, R: RR, f: okr(a0 + d * i / n, 1e5), w: 0, r }); }
// Балка через середину поля: игра рисует её одной лентой, без шва
const balka = (m, r, L, f) => { m.sv.kamni.push({ cx: 0, cy: 0, r }); for (let i = 1, n = Math.ceil(L / (r * 1.5)); i <= n; i++) m.sv.kamni.push({ cx: 0, cy: 0, R: okr(L * i / n), f: okr(f, 1000), w: 0, r }); };
// Дуга вокруг точки: f — куда смотрит середина дуги, p — полуугол
const duga = (m, r, cx, cy, R, f, p) => { const n = Math.max(2, Math.ceil(2 * p * R / (r * 1.5))); for (let i = 0; i <= n; i++) m.sv.kamni.push({ cx: okr(cx), cy: okr(cy), R: okr(R), f: okr(f - p + 2 * p * i / n, 1000), w: 0, r }); };
// Стена вокруг своего Ядра с проёмами на точки dveri
function vorota(m, ch, dveri) { const R = m.mezh(...ch.stena_R), g = m.mezh(...ch.proem), n = Math.floor(2 * ch.stena_ugol / ch.shag), ug = dveri.map(([x, y]) => Math.atan2(y + YADRO, x - m.yx)); let kusok = [];
  const polozhit = () => { if (kusok.length >= 2) for (const a of kusok) m.sv.kamni.push({ cx: m.yx, cy: -YADRO, R: okr(R), f: okr(a, 1000), w: 0, r: ch.stena_r }); kusok = []; };
  for (let i = 0; i <= n; i++) { const a = PI / 2 - ch.stena_ugol + i * ch.shag, x = m.yx + R * Math.cos(a); if (Math.abs(x) + ch.stena_r > 4.45 || ug.some(u => Math.abs(u - a) < g)) polozhit(); else kusok.push(a); } polozhit(); }

export const ZAMYSLY = {
  // — стены через всё поле —
  // Плотина: стена поперёк, два прохода. Кто держит планету у прохода, тот и стреляет
  damba(m, ch) { const s = m.znak(), g = m.mezh(1.3, 2.7), k = s * m.mezh(0, 0.12), q = m.mezh(0.5, 0.6), r = ch.r; balka(m, r, g - q - r, Math.atan2(k, s)); stena(m, r, [s * (g + q + r), k * (g + q)], [s * 4.1, k * 4]); pl(m, s * m.mezh(g - 0.5, g + 0.5), -m.mezh(1.7, 2.4), m.odin([FERMA, TURBO])); pl(m, -s * m.mezh(2.4, 3.4), -m.mezh(1.5, 3), m.odin([PUSHKA, TURBO]), m.G.daleko); pl(m, m.znak() * m.mezh(1.9, 3.2), -m.mezh(3.6, 4.4)); },
  // Три русла: две стены вдоль. Середина короткая и дорогая, бока длинные и тихие
  rusla(m, ch) { const x = m.mezh(1.35, 1.75), h = m.mezh(1.7, 2.6), s = m.znak(); stena(m, ch.r, [x, -h], [x + m.mezh(-0.2, 0.2), h], m.znak() * m.mezh(0.1, 0.45)); seredina(m, m.odin([FERMA, TURBO]), m.G.daleko); pl(m, s * m.mezh(3.1, 3.6), -m.mezh(0, 1.2)); pl(m, -s * m.mezh(2.2, 3.4), -m.mezh(3, 4), m.odin([FERMA, PUSHKA]), m.G.daleko); pl(m, m.mezh(-0.2, 0.2), -m.mezh(2.4, 3.2), PUSHKA, m.G.daleko); },
  // Змейка: стены заходят с двух бортов, дорога идёт поворотами, и планета на повороте решает
  zmejka(m, ch) { const s = m.znak(), y = m.mezh(1.6, 2.1), k = m.mezh(-1.1, -0.3); stena(m, ch.r, [-s * 4.1, -y + m.mezh(-0.3, 0.3)], [s * k, -y], m.mezh(-0.25, 0.25)); pl(m, s * m.mezh(2.6, 3.4), -m.mezh(1.6, 2.5)); seredina(m, TURBO, m.G.blizko); pl(m, -s * m.mezh(1.6, 3.2), -m.mezh(3.4, 4.4)); if (m.da(0.6)) pl(m, s * m.mezh(3, 3.6), m.mezh(-0.3, 0.4), PUSHKA, m.G.daleko); },
  // — другой путь искры —
  // Норы: широкая стена посередине. Коротко на ту сторону — через портал, в обход — через планету у борта
  nory(m, ch) { const s = m.znak(), k = m.mezh(-0.5, 0.5); balka(m, ch.r, m.mezh(1.9, 2.1), k / 2); m.portal([s * m.mezh(1.7, 3.6), -m.mezh(1.3, 2.4)], [s * m.mezh(1.2, 3.4), m.mezh(1.4, 3.6)]); pl(m, -s * m.mezh(1.6, 3.3), -m.mezh(1.7, 3)); pl(m, s * m.mezh(1.6, 3.4), -m.mezh(3.4, 4.5), m.odin([TURBO, PUSHKA]), m.G.daleko); pl(m, m.znak() * m.mezh(3.45, 3.6), -m.mezh(0, 0.6), FERMA, m.G.daleko); },
  // Бильярд: оба борта отражают, середину держит глыба. Прямых дорог мало, отскоков много
  bilyard(m, ch) { const r = m.mezh(0.8, 1.05); m.sv.kamni.push({ cx: 0, cy: 0, r: okr(r) }); m.zerkalo(1, -m.mezh(4.2, 5.4), m.mezh(4.2, 5.4)); const s = m.znak(); pl(m, s * m.mezh(3.2, 3.6), m.mezh(-0.4, 0.4), TURBO, m.G.daleko); pl(m, -s * m.mezh(1.4, 2.6), -m.mezh(2.4, 3.3)); pl(m, s * m.mezh(1.4, 2.8), -m.mezh(3, 3.8), PUSHKA, m.G.daleko); },
  // — открытое небо —
  // Созвездие: много дешёвых планет и ни одной стены. Гонка: куда расти раньше
  sozvezdie(m) { seredina(m, m.odin([TURBO, PUSHKA]), m.G.daleko); for (let i = 0, n = 0; i < 90 && n < 5; i++) { const x = m.mezh(-3.65, 3.65), y = -m.mezh(0, 4.4); if (m.svobodno(okr(x), okr(y), true)) { pl(m, x, y, n === 2 ? m.odin([TURBO, PUSHKA]) : FERMA, [2, 6]); n++; } } if (m.doma.length < 5) m.dom(99, 99, FERMA, 1, true); },
  // Углы: Ядра по диагонали, прямую держит глыба. Дорога к чужому Ядру идёт через свой пустой угол
  most(m) { const y = m.yx, s = -Math.sign(y || 1); m.sv.kamni.push({ cx: 0, cy: 0, r: okr(m.mezh(0.75, 1)) }); pl(m, y * 0.45 + m.mezh(-0.4, 0.4), -m.mezh(2.2, 2.9), FERMA); pl(m, s * m.mezh(2.6, 3.4), -m.mezh(4.2, 5.4), TURBO, m.G.daleko); pl(m, s * m.mezh(2.4, 3.6), -m.mezh(1.2, 2.4), PUSHKA, m.G.daleko); if (m.da(0.5)) pl(m, -s * m.mezh(3, 3.6), -m.mezh(0.6, 2), FERMA); },
  // Два острова: планеты двумя тесными гроздьями по бокам, между ними пусто. Какой остров твой
  ostrova(m) { const s = m.znak(), cx = s * m.mezh(2.35, 2.5), cy = -m.mezh(0.3, 1.3), f = m.mezh(0, 2 * PI / 3); m.sv.kamni.push({ cx: 0, cy: 0, r: okr(m.mezh(0.6, 0.95)) }); for (let i = 0; i < 3; i++) pl(m, cx + 1.18 * Math.cos(f + i * 2 * PI / 3), cy + 1.18 * Math.sin(f + i * 2 * PI / 3), [FERMA, PUSHKA, TURBO][i], [[5, 8], [7, 11], [6, 10]][i]); },
  // — всё уже занято —
  // Крепости: у каждого с начала две свои планеты, а посередине один большой куш
  kreposti(m, ch) { const x = m.mezh(1.7, 2.6); for (const s of [-1, 1]) pl(m, s * x, -m.mezh(3.7, 4.3), FERMA, m.G.svoya, 1); seredina(m, TURBO, m.G.klad); const s = m.znak(); pl(m, s * m.mezh(2.8, 3.6), -m.mezh(0, 1.4), PUSHKA, m.G.daleko); stena(m, ch.r, [-0.9, -m.mezh(2.4, 2.8)], [0.9, -m.mezh(2.4, 2.8)], 0.15); },
  // Десант: твоя планета с начала стоит у чужого Ядра, а его — у твоего
  desant(m) { const s = m.znak(), x = s * m.mezh(3, 3.5), y = m.mezh(2.4, 3.1), L = Math.hypot(x, YADRO - y), ux = x / L, uy = (y - YADRO) / L, cx = ux * 2.75, cy = YADRO + uy * 2.75; pl(m, x, y, FERMA, [6, 10], 1); stena(m, 0.3, [cx - uy * 0.9, cy + ux * 0.9], [cx + uy * 0.9, cy - ux * 0.9], 0.2); /* щит: сразу по Ядру десант не бьёт, сперва берёт соседей */ m.sv.kamni.push({ cx: 0, cy: 0, r: okr(m.mezh(0.7, 1)) }); pl(m, s * m.mezh(1.8, 3.4), -m.mezh(0.6, 1.6), TURBO, m.G.daleko); pl(m, s * m.mezh(0.2, 1.4), -m.mezh(2.4, 3.2)); },
  // — всё движется —
  // Кометы: вокруг середины летят глыбы, дорога открыта между ними
  komety(m, ch) { const w = m.znak() * m.mezh(...ch.komety), f = m.mezh(0, PI), R = m.mezh(2.3, 2.5), d = m.mezh(1, 1.7); for (const j of [0, d]) m.kamen({ cx: 0, cy: 0, R, f: f + j, w, r: 0.76 }); seredina(m, m.odin([TURBO, FERMA]), m.G.klad); const s = m.znak(); pl(m, s * m.mezh(3.2, 3.6), -m.mezh(2.4, 3.2)); pl(m, -s * m.mezh(2.6, 3.5), -m.mezh(3.4, 4.4), m.odin([FERMA, PUSHKA])); },
  // Луны: у богатых планет свои спутники, залп надо провести между ними
  luny(m, ch) { const s = m.znak(), x = s * m.mezh(2, 2.4), y = -m.mezh(2.1, 2.7), w = m.znak() * m.mezh(...ch.luny), f = m.mezh(0, 2 * PI); pl(m, x, y, TURBO, m.G.klad); for (const j of m.da(0.6) ? [0, PI] : [0]) m.kamen({ cx: x, cy: y, R: 1.5, f: f + j, w, r: 0.42 }); m.sv.kamni.push({ cx: 0, cy: 0, r: okr(m.mezh(0.7, 0.85)) }); pl(m, -s * m.mezh(2.6, 3.6), -m.mezh(0, 1), m.odin([FERMA, PUSHKA]), m.G.daleko); pl(m, -s * m.mezh(1.2, 3), -m.mezh(3, 4.3)); },
  // Мельница: длинная балка кружит в середине и закрывает то один бок, то другой
  melnica(m, ch) { const D = ch.melnica, s = m.znak(), w = m.znak() * m.mezh(...D.hod), f = m.mezh(0, PI); m.kamen({ cx: 0, cy: 0, r: D.r }); for (const R of D.R) m.kamen({ cx: 0, cy: 0, R, f, w, r: D.r }); pl(m, s * m.mezh(3.4, 3.6), -m.mezh(0, 0.9), m.odin([TURBO, PUSHKA, FERMA])); pl(m, s * m.mezh(1.4, 3.2), -m.mezh(2.8, 3.8)); pl(m, -s * m.mezh(2.4, 3.5), -m.mezh(2.2, 3.4), m.odin([FERMA, PUSHKA])); },
  // — укрытия —
  // Лес: много отдельных камней, искать надо просвет
  les(m) { const s = m.znak(); pl(m, s * m.mezh(2.2, 3.4), -m.mezh(0.2, 1.4), TURBO, m.G.daleko); pl(m, -s * m.mezh(1.8, 3.4), -m.mezh(2.2, 3.4)); if (m.da(0.6)) seredina(m, PUSHKA, m.G.daleko); else pl(m, s * m.mezh(1.2, 3), -m.mezh(3.2, 4.2), PUSHKA, m.G.daleko); const K = []; for (let i = 0; i < 200 && K.length < 6; i++) { const r = okr(m.mezh(0.3, 0.52)), x = okr(m.mezh(-3.9, 3.9)), y = okr(-m.mezh(0, 3)); if (Math.hypot(2 * x, 2 * y) < 2 * r + 0.8 || Math.hypot(x, y + YADRO) < 2.4 || K.some(k => [1, -1].some(z => Math.hypot(k.cx - z * x, k.cy - z * y) < k.r + r + 0.75)) || m.doma.some(d => [1, -1].some(z => Math.hypot(d[0] - z * x, d[1] - z * y) < 0.74 + r + 0.35))) continue; K.push({ cx: x, cy: y, r }); } m.sv.kamni.push(...K); },
  // Ракушки: планета сидит в скорлупе, открытой в одну сторону. Одна открыта тебе, другая — только из середины, а середина дорогая
  rakushki(m, ch) { const s = m.znak(), r = ch.r_rak, p = m.mezh(1.2, 1.5), a = [s * m.mezh(2.2, 2.6), -m.mezh(1.1, 1.6)], b = [-s * m.mezh(2, 2.6), -m.mezh(2.4, 2.9)]; pl(m, ...a, TURBO, m.G.klad); duga(m, r, ...a, 1.42, s > 0 ? m.mezh(-0.7, 0.1) : PI + m.mezh(-0.1, 0.7), p); pl(m, ...b, FERMA, m.G.daleko); duga(m, r, ...b, 1.42, PI / 2 + m.mezh(-0.5, 0.5), p - 0.1); seredina(m, FERMA, m.G.klad); pl(m, s * m.mezh(1.8, 3), -m.mezh(3.6, 4.6)); },
  // Кольцо: клад в середине за круглой стеной с двумя воротами
  kolco(m, ch) { const R = m.mezh(1.75, 2.05), f = m.mezh(0, PI), p = m.mezh(1.05, 1.2); seredina(m, TURBO, m.G.klad); duga(m, ch.r, 0, 0, R, f, p); const s = m.znak(); pl(m, s * m.mezh(3.3, 3.6), -m.mezh(0.9, 2.2)); pl(m, -s * m.mezh(2.2, 3.4), -m.mezh(2.7, 3.8), m.odin([FERMA, PUSHKA])); },
  // — стена у самого Ядра —
  // Часы: стена у Ядра кружит, двери обходят планеты по очереди
  chasy(m, ch) { const R = m.mezh(...ch.stena_R), D = ch.chasy, w = m.znak() * m.mezh(...D.hod), f0 = m.mezh(0, 2 * PI / D.dverej), n = Math.round(2 * PI / D.dverej / ch.shag); for (let d = 0; d < D.dverej; d++) for (let i = 0; i < n; i++) { const a = -PI / D.dverej + (i + 0.5) * 2 * PI / D.dverej / n; if (Math.abs(a) > D.proem) m.sv.kamni.push({ cx: m.yx, cy: -YADRO, R: okr(R), f: okr(f0 + d * 2 * PI / D.dverej + a, 1000), w: okr(w, 1000), r: ch.stena_r }); }
    const s = m.znak(); pl(m, s * m.mezh(2.6, 3.5), -m.mezh(1.2, 2.6)); pl(m, -s * m.mezh(1.6, 3), -m.mezh(0, 1.6), m.odin([TURBO, PUSHKA]), m.G.daleko); seredina(m, FERMA, m.G.daleko); },
  // Зонт: перед Ядром глухая стена, бока открыты. Середина до Ядра не достаёт, но от неё ближе к обоим бокам
  holm(m, ch) { const s = m.znak(), x = m.mezh(2.9, 3.6); pl(m, s * x, -m.mezh(3, 4.4)); pl(m, -s * x, -m.mezh(1.4, 3.2), m.odin([FERMA, PUSHKA]), m.G.daleko); seredina(m, TURBO, m.G.daleko); if (m.da(0.5)) pl(m, s * m.mezh(0.9, 1.5), -m.mezh(1.2, 2), PUSHKA, m.G.daleko); vorota(m, { ...ch, stena_ugol: ch.zont }, []); },
};
;(globalThis.__sb || (globalThis.__sb = {}))['614e3d6'] = 1;
