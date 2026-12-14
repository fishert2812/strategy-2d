// Генератор авторских полей похода под свободный выстрел: каждому из 80 уровней — свои камни и порталы по рецепту (recepty_sv.json).
// node design/neon_svobodno/polya/sobrat_sv.mjs — дописывает "sv" уровням proby/neon/svobodno/urovni.json и urovni_k.json (там те же уровни, поля конструктора),
// пишет паспорт pasport_sv.json. Случая нет: один и тот же запуск даёт одно и то же поле. Разбор мотивов — polya.md.
// Мотив ставит камни и порталы только туда, где они не задевают ни одну планету уровня (все варианты поля, оба поля стража),
// делают своё дело (проверка smysl лучом прицела sim.js) и не закрывают уровень (проверка prohod).
import { readFileSync, writeFileSync } from 'node:fs';
import { luch, svAvtor, rPop } from '../../../proby/neon/svobodno/sim.js';
import * as UR from '../../../proby/neon/svobodno/urovni.js';
import { J, KOP, MESTA, klyuch, sobrat, planety, RAW } from './pole_ur.mjs';
const R = JSON.parse(readFileSync(new URL('./recepty_sv.json', import.meta.url))), O = R.obshchee;
const r2 = v => Math.round(v * 100) / 100, hyp = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by), DEG = Math.PI / 180;
const UJ = J('urovni.json'), UK = J('urovni_k.json'), UKr = UR.razvernut(UK, 'rovnyj');
const mestoU = (U, blk) => blk.boss ? U.strazhi[blk.boss - 1] : U.bloki[blk.blok - 1].urovni[blk.uroven];

// ── Контекст уровня: планеты всех полей, база для лучей (поле urovni.json, без ветра) ──
export function kontekst(blk) { // у стража два поля: blk.faza задаёт, какое (своё sv на каждое)
  const pl = [...planety(UJ, blk), ...planety(UKr, blk, ['myagkij', 'rovnyj', 'tugoj'])];
  const { S, P } = sobrat(UJ, blk, 1), Pg = { ...P, veter: null };
  const H1 = S.doma.find(d => d.tip === 'hq' && d.vlad === 1), H2 = S.doma.find(d => d.tip === 'hq' && d.vlad === 2);
  const rezhim = k => ({ ...S, doma: S.doma.map(d => ({ ...d, ochered: [], vlad: d === H2 ? 2 : d === H1 ? 1 : k === 'start' ? d.vlad : k === 'svoi' ? 1 : d.y <= 0 ? 1 : 0 })) }); // svoi — всё моё, кроме Ядра соперника; pol — моя половина моя, верх ничей
  const vrag = { ...S, doma: S.doma.map(d => ({ ...d, ochered: [], vlad: d === H1 ? 1 : 2 })) }; // соперник владеет всем, кроме моего Ядра: путь к моему Ядру (поле бывает не зеркальным)
  const nej = S.doma.filter(d => d.vlad === 0 && d.y < -0.3).sort((a, b) => b.n - a.n || hyp(a.x, a.y, H1.x, H1.y) - hyp(b.x, b.y, H1.x, H1.y));
  return { blk, pl, S, P: Pg, H1, H2, M: { start: rezhim('start'), svoi: rezhim('svoi'), pol: rezhim('pol'), vrag }, nej };
}

// ── Лучи ──
const postavit = (Sm, F) => { Sm.kamni = F.kamni; Sm.portaly = F.portaly; Sm.zerkala = F.zerkala || []; }; // зеркала краёв: без них край искру гасит
const ray = (c, Sm, src, x, y, t) => { Sm.t = t; return luch(Sm, c.P, src, x, y); };
const portalom = q => q.tochki.some(p => p.razryv);
const pryamo = (c, Sm, src, tg, t = 0) => ray(c, Sm, src, tg.x, tg.y, t).dom === tg.id;
function veer(c, Sm, src, tgId, t, uslovie = () => true) { for (let a = 0; a < O.veer; a++) { const f = a * 2 * Math.PI / O.veer, q = ray(c, Sm, src, src.x + 3 * Math.cos(f), src.y + 3 * Math.sin(f), t); if (q.dom === tgId && uslovie(q)) return q; } return null; }
const sv2 = (Sm, id) => Sm.doma[id];

// ── Чисто: камни и порталы не задевают планеты, друг друга и край ──
export function chisto(F, pl) { if (F.portaly.length > 2 * O.par_portalov) return false; // пар порталов не больше, чем цветов (neon.json → svob.vid.portal)
  if (![...F.kamni.flatMap(k => [k.cx, k.cy, k.r, k.R || 0, k.f || 0, k.w || 0]), ...F.portaly.flatMap(p => [p.x, p.y])].every(Number.isFinite)) return false; const Wx = 4.5 - O.kraj, Wy = 7.75 - O.kraj, pr = O.portal_r, z = O.zazor_kamen_planeta, zp = O.zazor_portal_planeta; // зазоры до видимого края планеты (rPop) — числа в recepty_sv.json
  const do_ = (k, x, y) => k.R ? Math.abs(hyp(x, y, k.cx, k.cy) - k.R) : hyp(x, y, k.cx, k.cy);
  for (const k of F.kamni) { if (k.R ? Math.abs(k.cx) + k.R > Wx || Math.abs(k.cy) + k.R > Wy : Math.abs(k.cx) + k.r > Wx || Math.abs(k.cy) + k.r > Wy) return false;
    for (const p of pl) if (do_(k, p.x, p.y) < p.r + k.r + z - 1e-9 || p.tip === 'hq' && do_(k, p.x, p.y) < O.ot_yadra - 1e-9) return false; } // ot_yadra: камень (и его орбита) не стоит перед самым Ядром — первые залпы не гаснут
  for (let i = 0; i < F.kamni.length; i++) for (let j = i + 1; j < F.kamni.length; j++) { const a = F.kamni[i], b = F.kamni[j], nado = a.r + b.r + O.zazor_kamni;
    if (!a.R && !b.R) { if (hyp(a.cx, a.cy, b.cx, b.cy) < nado) return false; continue; }
    if (!a.R || !b.R) { const [s, k] = a.R ? [b, a] : [a, b]; if (do_(k, s.cx, s.cy) < nado) return false; continue; }
    const d = hyp(a.cx, a.cy, b.cx, b.cy);
    if (a.w === b.w) { const vx = a.R * Math.cos(a.f) - b.R * Math.cos(b.f), vy = a.R * Math.sin(a.f) - b.R * Math.sin(b.f); if (Math.abs(d - Math.hypot(vx, vy)) < nado) return false; continue; } // ходят вместе: расстояние между ними на круге не меняется
    if (!(d >= a.R + b.R + nado || d <= Math.abs(a.R - b.R) - nado)) return false; }
  for (const p of F.portaly) { if (Math.abs(p.x) + pr > Wx || Math.abs(p.y) + pr > Wy) return false;
    for (const q of pl) if (hyp(p.x, p.y, q.x, q.y) < q.r + pr + zp - 1e-9) return false;
    for (const k of F.kamni) if (do_(k, p.x, p.y) < k.r + pr + O.zazor_portal) return false; }
  for (let i = 0; i < F.portaly.length; i++) for (let j = i + 1; j < F.portaly.length; j++) if (hyp(F.portaly[i].x, F.portaly[i].y, F.portaly[j].x, F.portaly[j].y) < 2 * pr + O.zazor_portal) return false;
  return true; }

// ── Проходимо: Ядро берёт первую планету прямо; Ядро соперника достижимо хоть одним путём (прямо, отскоком, порталом); то же за соперника ──
const osOtkryta = (c, F) => F.kamni.every(k => doOtrezka(k.cx, k.cy, c.H1, c.H2)[0] - (k.R || 0) >= k.r + O.os_zazor) && F.portaly.every(p => doOtrezka(p.x, p.y, c.H1, c.H2)[0] >= O.portal_r + O.os_zazor); // круг камня — по ближней точке круга
export function prohod(c, F) { const { start, svoi, vrag } = c.M; for (const m of [start, svoi, vrag]) postavit(m, F);
  const pervaya = (Ya) => start.doma.some(d => d.vlad === 0 && O.vremena.some(t => pryamo(c, start, sv2(start, Ya.id), d, t)));
  if (!pervaya(c.H1) || !pervaya(c.H2)) return false;
  const dostup = (Sm, kto, cel) => { const src = Sm.doma.filter(d => d.vlad === kto && d.id !== cel.id);
    for (const t of O.vremena) for (const s of src) if (pryamo(c, Sm, s, cel, t)) return true;
    for (const s of src) if (veer(c, Sm, s, cel.id, 0)) return true; return false; };
  if (!dostup(svoi, 1, c.H2) || !dostup(vrag, 2, c.H1)) return false;
  for (const t of [0, 3]) if (veer(c, start, sv2(start, c.H1.id), c.H2.id, t, portalom)) return false; // нет пути «Ядро → портал → Ядро»
  if (c.os && !osOtkryta(c, F)) return false; // os_yader: линия «Ядро — Ядро» открыта с запасом os_zazor (Пояс: крошка копит 8 искр, штурм Ядра идёт из Ядра)
  return true; }

// ── Мотивы: кандидаты (половина поля) по порядку предпочтения и проверка смысла ──
// Места ищем по сетке свободных точек уровня (svobodnye): мотив задаёт не точку, а дело — что камень или портал должен сделать на этом поле.
const K = (cx, cy, r, o = {}) => ({ cx: r2(cx), cy: r2(cy), r, ...o });
function svobodnye(c, r, z = r === O.portal_r ? O.zazor_portal_planeta : O.zazor_kamen_planeta) { const kl = 'sv' + r + '_' + z; if (c[kl]) return c[kl]; const out = [], s = O.setka;
  for (let x = -4.4 + r; x <= 4.4 - r + 1e-9; x += s) for (let y = -6.4; y <= 6.4 + 1e-9; y += s) { const X = r2(x), Y = r2(y); if (c.pl.every(p => hyp(p.x, p.y, X, Y) >= p.r + r + z) && c.pl.every(p => hyp(p.x, p.y, -X, -Y) >= p.r + r + z)) out.push([X, Y]); }
  return (c[kl] = out); }
const doOtrezka = (x, y, a, b) => { const ax = b.x - a.x, ay = b.y - a.y, L2 = ax * ax + ay * ay || 1, k = Math.max(0, Math.min(1, ((x - a.x) * ax + (y - a.y) * ay) / L2)); return [hyp(x, y, a.x + ax * k, a.y + ay * k), k]; };
const smenaVremya = (c, Sm, src, tg) => { let da = false, net = false; for (const t of O.vremena) { if (pryamo(c, Sm, src, tg, t)) da = true; else net = true; if (da && net) return true; } return false; };
// Линии уровня, что важны игроку: от своего Ядра к ничьим планетам (начало партии) и со своей половины на чужую.
const linii = c => c.linii || (c.linii = [...c.M.start.doma.filter(d => d.vlad === 0).map(d => [c.M.start, c.H1.id, d.id]), ...c.M.pol.doma.filter(d => d.vlad === 1 && d.id !== c.H1.id).flatMap(s => c.M.pol.doma.filter(d => d.vlad !== 1).map(d => [c.M.pol, s.id, d.id])), ...c.M.pol.doma.filter(d => d.vlad !== 1 && d.vlad !== 0).map(d => [c.M.pol, c.H1.id, d.id]), ...c.M.svoi.doma.filter(d => d.vlad === 1).map(d => [c.M.svoi, d.id, c.H2.id])]);
// Круг камня задевает линию? Без этого луч не считаем (быстрый отсев).
const kasaetsya = (c, F, Sm, s, tg) => F.kamni.some(k => k.R && Math.abs(doOtrezka(k.cx, k.cy, Sm.doma[s], Sm.doma[tg])[0]) < k.R + k.r);
const okno = (c, F) => { for (const [Sm, s, tg] of linii(c)) { if (!kasaetsya(c, F, Sm, s, tg)) continue; postavit(Sm, F); if (smenaVremya(c, Sm, Sm.doma[s], Sm.doma[tg])) return true; } return false; };
const vidyat = (c, Sm, tg, F, t = 0) => { postavit(Sm, F); return Sm.doma.filter(d => d.vlad === 1 && d.id !== tg.id && pryamo(c, Sm, d, tg, t)).length; };
function* krugi(c, p, centry) { for (const r of [p.r, p.r_min]) for (const [cx, cy] of centry) for (const Rr of p.R) yield { kamni: [K(cx, cy, r, { R: Rr, f: p.f, w: p.w })] }; }
function portalVTyl(c, F) { const S = c.M.pol; postavit(S, F); for (const s of S.doma.filter(d => d.vlad === 1)) for (const tg of S.doma.filter(d => d.vlad !== 1 && d.y > 0.5)) if (veer(c, S, s, tg.id, 0, portalom)) return true; return false; }
// ── Зеркала (neon.json → svob.zerkala): край отражает искру только на зеркале. Зеркало ставим коротко (recepty_sv.json → obshchee.zerkalo) ровно там, где задуманный обходной путь бьёт в край ──
// Путь «src → край s → цель T»: прицел в отражённую точку (s·shir − T.x, T.y), как pricel компьютера. Вернёт зеркало половины поля и путь (put: откуда, куда, режим владения) или null.
const REZH = { start: 'start', svoi: 'svoi', pol: 'pol' };
function zerkaloPuti(c, Sm, rezh, F, src, T, s) { const Z = O.zerkalo, W = c.P.pole.shir, V = c.P.pole.vys / 2, tx = s * W - T.x, k = (s * W / 2 - src.x) / (tx - src.x); if (!(k > 0 && k < 1)) return null;
  const yh = src.y + (T.y - src.y) * k; if (Math.abs(yh) > V - Z.zapas) return null; const y0 = Math.max(-V, Math.min(V - Z.dl, yh - Z.dl / 2)), z = { s, y0: r2(y0), y1: r2(y0 + Z.dl), put: { iz: [src.x, src.y], v: [T.x, T.y], m: REZH[rezh] } };
  const F2 = { ...F, zerkala: [...(F.zerkala || []), { s: z.s, y0: z.y0, y1: z.y1 }, { s: -z.s, y0: -z.y1, y1: -z.y0 }] }; postavit(Sm, F2);
  const q = ray(c, Sm, src, tx, T.y, 0); return q.dom === T.id && q.usil > 1 && !portalom(q) ? z : null; }
// Все задуманные пути зеркал поля ещё живы (новый камень не встал на путь)
function putiCely(c, nov, F) { for (const z of nov.zerkala || []) { const Sm = c.M[z.put.m], d = xy => Sm.doma.find(q => hyp(q.x, q.y, xy[0], xy[1]) < 1e-6), src = d(z.put.iz), T = d(z.put.v); if (!src || !T) return false; postavit(Sm, F);
    const q = ray(c, Sm, src, z.s * c.P.pole.shir - T.x, T.y, 0); if (!(q.dom === T.id && q.usil > 1)) return false; } return true; }
// Обходной путь к цели T отскоком: свои планеты режима rezh, с которых T прямо не видна; сторона края — p.s, иначе ближняя к цели
function otskokK(c, rezh, F, T, p, srcs) { const Sm = c.M[rezh]; postavit(Sm, F); const sp = srcs || Sm.doma.filter(d => d.vlad === 1 && d.id !== T.id && !pryamo(c, Sm, d, T)); const storony = p.s ? [p.s] : (T.x >= 0 ? [1, -1] : [-1, 1]);
  for (const src of sp) for (const s of storony) { const z = zerkaloPuti(c, Sm, rezh, F, src, T, s); if (z) return { zerkala: [z] }; } return null; }
export const MOTIVY = {
  // валун: камень на прямой «моё Ядро — ничья планета»: эту планету бери с другой своей или обходом
  valun: { *kand(c, p) { const spisok = [c.nej[p.kakoj], ...c.nej.filter((_, i) => i !== p.kakoj)].filter(Boolean);
      for (const Kp of spisok) for (const r of [p.r, p.r_min]) { const t = svobodnye(c, r).map(([x, y]) => [x, y, ...doOtrezka(x, y, c.H1, Kp)]).filter(q => q[2] < r - 0.08 && q[3] > p.dolya[0] && q[3] < p.dolya[1]).sort((a, b) => Math.abs(a[3] - 0.5) - Math.abs(b[3] - 0.5));
        for (const [x, y] of t) yield { kamni: [K(x, y, r)], _t: Kp.id }; } },
    smysl(c, p, F, kand) { const Kp = c.S.doma[kand._t]; postavit(c.M.start, F); if (ray(c, c.M.start, sv2(c.M.start, c.H1.id), Kp.x, Kp.y, 0).konec !== 'kamen') return false;
      return otskokK(c, 'start', F, sv2(c.M.start, Kp.id), p, [sv2(c.M.start, c.H1.id)]); } }, // камень закрыл прямую — зеркало на краю даёт обход отскоком от Ядра
  // щит: камень перед Ядром соперника закрывает прямые удары с части планет
  shchit: { *kand(c, p) { for (const r of [p.r, p.r_min]) { const os = ([x, y]) => p.na_osi && doOtrezka(x, y, c.H1, c.H2)[0] < r ? 0 : 1, t = svobodnye(c, r).filter(([x, y]) => y > 0.6 && hyp(x, y, c.H2.x, c.H2.y) >= (p.ot || O.ot_yadra)).sort((a, b) => os(a) - os(b) || Math.abs(hyp(a[0], a[1], c.H2.x, c.H2.y) - (p.dal || 0)) - Math.abs(hyp(b[0], b[1], c.H2.x, c.H2.y) - (p.dal || 0)) || Math.abs(a[0]) - Math.abs(b[0])); // щит — на оси «Ядро — Ядро» (na_osi), ближе всего к dal клеток от Ядра соперника и не ближе ot_yadra: закрывает прямую в середине, не душит выход (зеркальный камень стоит так же у твоего Ядра)
      for (const [x, y] of t) { if (!p.shir) { yield { kamni: [K(x, y, r)] }; continue; } const L = hyp(x, y, c.H2.x, c.H2.y) || 1, nx = -(c.H2.y - y) / L, ny = (c.H2.x - x) / L;
        yield { kamni: [K(x, y, r), K(x - nx * p.bok, y - ny * p.bok, r), K(x + nx * p.bok, y + ny * p.bok, r)] }; } }
      if (p.shir) yield* this.kand(c, { ...p, shir: 0 }); }, // широкий щит не встал — встаёт простой
    smysl(c, p, F, kand, F0) { const S = c.M.svoi, H = sv2(S, c.H2.id); return vidyat(c, S, H, F) < vidyat(c, S, H, F0); } },
  // рикошет: два камня у Ядра соперника; прямо его видно реже, путь есть отскоком от края
  rikoshet: { *kand(c, p) { for (const r of [p.r, p.r_min]) { const t = svobodnye(c, r).filter(([x, y]) => y > 1 && hyp(x, y, c.H2.x, c.H2.y) <= p.daleko && hyp(x, y, c.H2.x, c.H2.y) >= (p.ot || O.ot_yadra)).sort((a, b) => hyp(a[0], a[1], c.H2.x, c.H2.y) - hyp(b[0], b[1], c.H2.x, c.H2.y)).slice(0, p.tochek);
      for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) { const d = hyp(t[i][0], t[i][1], t[j][0], t[j][1]); if (d >= p.mezhdu[0] && d <= p.mezhdu[1]) yield { kamni: [K(t[i][0], t[i][1], r), K(t[j][0], t[j][1], r)] }; } } },
    smysl(c, p, F, kand, F0) { const S = c.M.svoi, H = sv2(S, c.H2.id); if (vidyat(c, S, H, F) >= vidyat(c, S, H, F0)) return false; postavit(S, F);
      return otskokK(c, 'svoi', F, H, p); } }, // путь к Ядру есть отскоком: короткое зеркало там, где путь бьёт в край
  // зеркало: короткое зеркало на краю даёт путь в тыл к планете на половине соперника, которую прямо не видно; симметрия даёт сопернику такой же путь к твоей
  zerkalo: { *kand(c, p) { yield { kamni: [] }; },
    smysl(c, p, F) { const S = c.M.pol; postavit(S, F); const celi = S.doma.filter(d => d.vlad !== 1 && d.y >= p.y_min && d.tip !== 'hq').sort((a, b) => b.y - a.y || b.n - a.n);
      for (const T of celi) { const z = otskokK(c, 'pol', F, T, p); if (z) return z; } return null; } },
  // окно: пара камней ходит по кругу и то открывает, то закрывает линию — лови момент
  okno: { *kand(c, p) { const t = [[0, 0], ...svobodnye(c, 0.1).filter(([x, y]) => Math.abs(y) <= p.poyas && (x || y)).sort((a, b) => Math.hypot(...a) - Math.hypot(...b))]; yield* krugi(c, p, t); }, smysl: (c, p, F) => okno(c, F) },
  // часовой: камень ходит по кругу перед Ядром соперника: Ядро открыто на миг
  chasovoj: { *kand(c, p) { const t = svobodnye(c, 0.1).filter(([x, y]) => y >= p.y[0] && y <= p.y[1]).sort((a, b) => hyp(a[0], a[1], 0, p.y0) - hyp(b[0], b[1], 0, p.y0)); yield* krugi(c, p, t); },
    smysl(c, p, F) { const S = c.M.svoi; postavit(S, F); return S.doma.filter(d => d.vlad === 1).some(s => smenaVremya(c, S, s, sv2(S, c.H2.id))); } },
  // карусель: два круга камней ходят навстречу; окна двух кругов сходятся редко
  karusel: { *kand(c, p) { for (const r of [p.r, p.r_min]) { for (const [a, b] of p.R2) yield { kamni: [K(0, 0, r, { R: a, f: p.f[0], w: p.w[0] }), K(0, 0, r, { R: b, f: p.f[1], w: p.w[1] })] };
      const A = [], q = { ...R.motivy.okno, r, r_min: r }; for (const { kamni: [k] } of MOTIVY.okno.kand(c, q)) { if (chisto(svAvtor({ kamni: [k] }, c.P), c.pl)) A.push(k); if (A.length >= p.krugov) break; }
      for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const kand = { kamni: [{ ...A[i], f: p.f[0], w: p.w[0] }, { ...A[j], f: p.f[1], w: p.w[1] }] }; if (chisto(svAvtor(kand, c.P), c.pl)) yield kand; } } }, // r_min — малый камень для тесного поля; пары кругов, что сталкиваются, отсеиваем сразу (иначе лимит kandidatov кончается на них)
    smysl: (c, p, F) => okno(c, F) },
  // сейф: камни кольцом у богатой ничьей планеты; вход в неё — одна линия
  seif: { celi(c, p) { if (p.cel === 'yadro') return [c.H2]; return c.S.doma.filter(d => d.vlad === 0).sort((a, b) => (Math.abs(a.y) > 3.2) - (Math.abs(b.y) > 3.2) || b.n - a.n || Math.abs(a.y) - Math.abs(b.y)).slice(0, 4); },
    *kand(c, p) { const u = []; for (let a = p.ugly[0]; a <= p.ugly[1]; a += p.ugly[2]) u.push(a); u.sort((a, b) => Math.abs(a - p.ugly[3]) - Math.abs(b - p.ugly[3]));
      const nabor = p.kamnej === 1 ? u.map(a => [a]) : u.flatMap((a, i) => u.slice(i + 1).filter(b => Math.abs(b - a) >= 30 && Math.abs(b - a) <= 120).map(b => [a, b]));
      for (const T of this.celi(c, p)) for (const r of [p.r, p.r_min]) { const rho = Math.max(rPop(c.P, T) + r + O.zazor_kamen_planeta + 0.05, T.tip === 'hq' ? O.ot_yadra + 0.01 : 0); for (const dr of [0, 0.2, 0.4]) for (const n of nabor) yield { kamni: n.map(a => K(T.x + (rho + dr) * Math.cos(a * DEG), T.y + (rho + dr) * Math.sin(a * DEG), r)), _t: T.id }; } },
    smysl(c, p, F, kand, F0) { const S = p.cel === 'yadro' ? c.M.svoi : c.M.pol, T = sv2(S, kand._t), s = vidyat(c, S, T, F), b = vidyat(c, S, T, F0); return s >= 1 && s < b; } },
  // бастион: тот же сейф вокруг Ядра соперника
  bastion: { *kand(c, p) { yield* MOTIVY.seif.kand.call(MOTIVY.seif, c, { ...p, cel: 'yadro' }); }, smysl(c, p, F, kand, F0) { return MOTIVY.seif.smysl(c, { ...p, cel: 'yadro' }, F, kand, F0); } },
  // коридор: ряд камней поперёк поля; через середину ходят только по проходам
  koridor: { *kand(c, p) { for (const r of [p.r, p.r_min]) { const sv = new Set(svobodnye(c, r).map(q => q.join(','))), t = svobodnye(c, r).filter(([x, y]) => y >= p.y[0] && y <= p.y[1]).sort((a, b) => Math.abs(a[1] - p.y[2]) - Math.abs(b[1] - p.y[2]) || a[0] - b[0]);
      for (const n of p.n) for (const sh of p.shag) for (const [x, y] of t) { const ryad = Array.from({ length: n }, (_, i) => [r2(x + i * sh), y]); if (ryad.every(q => sv.has(q.join(',')))) yield { kamni: ryad.map(([a, b]) => K(a, b, r)) }; } } },
    smysl(c, p, F, kand, F0) { const S = c.M.pol, moi = S.doma.filter(d => d.vlad === 1), cel = S.doma.filter(d => d.y > 0.3); let bylo = 0, est = 0;
      for (const s of moi) for (const tg of cel) { postavit(S, F0); if (!pryamo(c, S, s, tg)) continue; bylo++; postavit(S, F); if (pryamo(c, S, s, tg)) est++; }
      return bylo > 0 && est <= bylo * p.dolya[1] && est >= bylo * p.dolya[0] && est > 0; } },
  // врата: портал — короткий путь в тыл: луч с твоей планеты входит в портал и выходит прямо в цель
  vrata: { *kand(c, p) { const S = c.M.pol, src = S.doma.filter(d => d.vlad === 1 && d.y < 0).sort((a, b) => (a.id === c.H1.id) - (b.id === c.H1.id) || Math.abs(b.x) - Math.abs(a.x)),
      tg = p.cel === 'yadro' ? [c.H2] : S.doma.filter(d => d.vlad === 0 && d.y > 1.5).sort((a, b) => b.y - a.y || b.n - a.n).slice(0, 5);
      for (const T of tg) for (const s of src) { if (s.id === c.H1.id && T.id === c.H2.id) continue; for (let g = -180; g < 180; g += p.ugol_shag) for (const dB of p.dB) { const bx = T.x + dB * Math.cos(g * DEG), by = T.y + dB * Math.sin(g * DEG); if (by < 0.4) continue;
        const L = hyp(T.x, T.y, bx, by), ux = (T.x - bx) / L, uy = (T.y - by) / L; for (const dA of p.dA) { const ax = s.x + ux * dA, ay = s.y + uy * dA; if (ay > -0.4 || hyp(ax, ay, bx, by) < p.min_skachok) continue; yield { portaly: [{ a: [r2(ax), r2(ay)], b: [r2(bx), r2(by)] }], _s: s.id, _t: T.id }; } } }
      if (p.cel === 'yadro') yield* this.kand(c, { ...p, cel: 'tyl' }); }, // врата в Ядро не встали — врата в тыл
    smysl(c, p, F, kand) { const S = c.M.pol; postavit(S, F); const a = kand.portaly[0].a, q = ray(c, S, sv2(S, kand._s), a[0], a[1], 0); return q.dom === kand._t && portalom(q); } },
  // перекрёсток: одна пара наискось через середину (сама себе зеркало): вход у тебя, выход у соперника
  perekrestok: { *kand(c, p) { const t = svobodnye(c, O.portal_r).filter(([x, y]) => y <= -0.5 && Math.hypot(x, y) * 2 >= p.min_skachok).sort((a, b) => Math.abs(Math.hypot(...a) - p.dlina) - Math.abs(Math.hypot(...b) - p.dlina));
      for (const [x, y] of t.slice(0, p.tochek)) yield { portaly: [{ a: [x, y], b: [-x, -y] }] }; },
    smysl: (c, p, F) => portalVTyl(c, F) },
  // лифт: пара на своей стороне поля, низ ↔ верх: прямой выстрел вверх выходит у соперника
  lift: { *kand(c, p) { const t = svobodnye(c, O.portal_r), niz = t.filter(([x, y]) => y <= -0.8 && Math.abs(x) >= p.x_min), verh = t.filter(([x, y]) => y >= 0.8 && Math.abs(x) >= p.x_min); let n = 0;
      const pary = []; for (const a of niz) for (const b of verh) if (Math.abs(a[0] - b[0]) <= p.kos && b[1] - a[1] >= p.vys) pary.push([a, b]); pary.sort((u, v) => Math.abs(u[0][0] - u[1][0]) - Math.abs(v[0][0] - v[1][0]) || Math.abs(u[1][1] - u[0][1] - p.dlina) - Math.abs(v[1][1] - v[0][1] - p.dlina));
      for (const [a, b] of pary) { if (++n > p.tochek) break; yield { portaly: [{ a, b }] }; } },
    smysl: (c, p, F) => portalVTyl(c, F) },
  // камень: запасной — один камень где угодно, лишь бы закрыл хоть одну линию
  kamen: { *kand(c, p) { for (const [x, y] of svobodnye(c, p.r).filter(([x, y]) => y >= 0.1).sort((a, b) => Math.hypot(a[0], a[1] - p.y0) - Math.hypot(b[0], b[1] - p.y0))) yield { kamni: [K(x, y, p.r)] }; },
    smysl(c, p, F, kand, F0) { for (const [Sm, s, tg] of linii(c)) { postavit(Sm, F0); if (!pryamo(c, Sm, Sm.doma[s], Sm.doma[tg])) continue; postavit(Sm, F); if (!pryamo(c, Sm, Sm.doma[s], Sm.doma[tg])) return true; } return false; } }
};

// ── Сборка уровня ──
const slit = (a, b) => ({ kamni: [...a.kamni, ...(b.kamni || [])], portaly: [...a.portaly, ...(b.portaly || [])], zerkala: [...(a.zerkala || []), ...(b.zerkala || [])] });
export const osYader = blk => (O.os_yader || []).some(k => klyuch(blk) === k || (!blk.boss && String(blk.blok) === k));
export function uroven(blk, recept) { const c = kontekst(blk); c.os = osYader(blk); let el = { kamni: [], portaly: [], zerkala: [] }; const stalo = [], zameny = [];
  for (const [im0, prav] of recept) { let ok = false; // мотив не встал — пробуем запасные по порядку (recepty_sv.json → zapas)
    for (const im of [im0, ...(R.zapas[im0] || [])]) { const m = MOTIVY[im], p = { ...R.motivy[im], ...(im === im0 ? prav : {}) }, F0 = svAvtor(el, c.P); let n = 0;
      for (const kand of m.kand(c, p)) { if (++n > O.kandidatov) break; let nov = slit(el, kand), F = svAvtor(nov, c.P); if (!chisto(F, c.pl)) continue;
        const sm = m.smysl(c, p, F, kand, F0); if (!sm) continue; if (sm.zerkala) { nov = slit(nov, sm); F = svAvtor(nov, c.P); } // smysl мотива с отскоком ставит зеркало
        if (!putiCely(c, nov, F) || !prohod(c, F)) continue; el = nov; ok = true; break; }
      if (ok) { stalo.push(im); if (im !== im0) zameny.push(im0 + '→' + im); break; } }
    if (!ok) zameny.push(im0 + '→нет'); }
  const sv = el.kamni.length || el.portaly.length || el.zerkala.length ? { motivy: stalo, kamni: el.kamni, portaly: el.portaly, zerkala: el.zerkala } : recept.length ? { motivy: [], kamni: [], portaly: [], zerkala: [], pochemu: R.pusto } : null; // zerkala пишем всегда (пустой список — зеркал нет): заглушка «оба края целиком» не включается // мотив заказан, но места нет: поле пустое, причина записана
  const F = svAvtor(sv, c.P), F0 = svAvtor(null, c.P), H = sv2(c.M.svoi, c.H2.id), vid = Fx => vidyat(c, c.M.svoi, H, Fx);
  return { sv, stalo, zameny, pryamo_bylo: vid(F0), pryamo_stalo: vid(F), planet: c.S.doma.length }; }

if ((process.argv[1] || '').endsWith('sobrat_sv.mjs')) {
  const TOLKO = process.env.TOLKO && process.env.TOLKO.split(','), PS = TOLKO ? JSON.parse(readFileSync(new URL('./pasport_sv.json', import.meta.url))) : {}; // TOLKO=2.5,8.4 — пересобрать только эти уровни, остальные взять из файла
  const staroe = blk => { const u = mestoU(UJ, blk), sv = blk.faza ? u.sv2 : u.sv, p = PS[klyuch(blk) + (blk.faza ? 'б' : '')] || {}; return { sv, stalo: p.stalo || [], zameny: p.zameny || [], pryamo_bylo: (p.pryamo_v_yadro || [])[0], pryamo_stalo: (p.pryamo_v_yadro || [])[1] }; };
  const pasport = {}; let zamen = 0, tekstK = readFileSync(new URL('urovni_k.json', KOP), 'utf8'); // urovni_k.json: уровень — строка; меняем только строки уровней, вид файла тот же
  for (const blk of MESTA.flatMap(b => b.boss ? [{ ...b, faza: 0 }, { ...b, faza: 1 }] : [b])) { const b = blk.boss ? 15 : blk.blok - 1, l = blk.boss ? blk.boss - 1 : blk.uroven, recept = R.bloki[b].urovni[l], q = TOLKO && !TOLKO.includes(klyuch(blk)) ? staroe(blk) : uroven(blk, recept), kl = klyuch(blk) + (blk.faza ? 'б' : ''), pole = blk.faza ? 'sv2' : 'sv'; // sv2 — второе поле стража
    for (const U of [UJ, UK]) { const u = mestoU(U, blk), s0 = JSON.stringify(u); u[pole] = q.sv; if (U === UK) { const s1 = JSON.stringify(u); if (tekstK.includes(s0)) tekstK = tekstK.replace(s0, () => s1); else tekstK = null; } }
    zamen += q.zameny.length; pasport[kl] = { zakaz: recept.map(r => r[0]), stalo: q.stalo, zameny: q.zameny, kamnej: q.sv ? svAvtor(q.sv, RAW).kamni.length : 0, portalov: q.sv ? svAvtor(q.sv, RAW).portaly.length : 0, zerkal: q.sv ? svAvtor(q.sv, RAW).zerkala.length : 0, pryamo_v_yadro: [q.pryamo_bylo, q.pryamo_stalo] };
    console.log(kl.padEnd(4), (R.bloki[b].motiv || '').slice(0, 22).padEnd(23), 'заказ', recept.map(r => r[0]).join('+').padEnd(28), 'вышло', (q.stalo.join('+') || '—').padEnd(28), 'камней', pasport[kl].kamnej, 'порталов', pasport[kl].portalov, 'зеркал', pasport[kl].zerkal, 'прямо в Ядро', q.pryamo_bylo + '→' + q.pryamo_stalo, q.zameny.length ? 'замена ' + q.zameny.join(',') : ''); }
  writeFileSync(new URL('urovni.json', KOP), JSON.stringify(UJ)); writeFileSync(new URL('urovni_k.json', KOP), tekstK && JSON.stringify(JSON.parse(tekstK)) === JSON.stringify(UK) ? tekstK : JSON.stringify(UK, null, 1));
  writeFileSync(new URL('./pasport_sv.json', import.meta.url), JSON.stringify(pasport, null, 1));
  console.log(`ПАСПОРТ: заказано мотивов ${Object.values(pasport).reduce((a, q) => a + q.zakaz.length, 0)}; встало ${Object.values(pasport).reduce((a, q) => a + q.stalo.length, 0)}; замен ${zamen}`); }
