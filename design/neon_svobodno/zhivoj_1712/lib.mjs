// Общая часть замера «Живой соперник» (17.12): поле партии вдвоём по раскладу, жесты из писем журнала, числа почерка.
// Жест = все посылы одной стороны в один такт. Числа считает одна функция chisla() — и для писем людей, и для партий роботов.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { novayaPartiya, luch } from '../../../proby/neon/svobodno/sim.js';
import { primenit } from '../../../proby/neon/svobodno/opyty.js';
const DIR = new URL('../../../proby/neon/svobodno/', import.meta.url);
export const J = f => JSON.parse(readFileSync(new URL(f, DIR), 'utf8'));
export const RAW = J('neon.json');
// Числа партии вдвоём: как onlajn.js → start (галочки onlajn.vkl + svob), без законов-галочек.
export function chislaVdvoem(ruch = {}) { const P = primenit(RAW, { ...Object.fromEntries(RAW.onlajn.vkl.map(k => [k, true])), svob: true, sv_tetiva: true, ...ruch }); for (const k of ['shlang', 'brosok']) if (P.svob[k]) P.svob[k].vkl = false; return P; }
export function pole(P, semya) { const S = novayaPartiya(P, semya, 0); S.botT = 1e12; return S; }

// Письма одного вечера → партии: { semya, hoz, drug, t0, dlit, pobedil, zahvaty: [{t, dom, vlad}], zhesty: [...] }
export function pisma(papka, igroki) { const P = {};
  for (const ig of igroki) for (const f of readdirSync(papka + '/' + ig)) { if (!f.endsWith('.json')) continue; let j; try { j = JSON.parse(readFileSync(`${papka}/${ig}/${f}`, 'utf8')); } catch (_) { continue; }
    if (j.vid === 'zapusk' || !/вдво/.test(j.ur || '') || !j.sob) continue; const st = j.sob.find(s => s[1] === 'вдвоём' && /^партия я/.test(s[2])); if (!st) continue;
    const hoz = /я хозяин/.test(st[2]), semya = +/расклад (\d+)/.exec(st[2])[1], kl = semya; const q = P[kl] = P[kl] || { semya, t: j.t, pisma: {} }; q.pisma[hoz ? 1 : 2] = { id: ig, j }; }
  return Object.values(P).sort((a, b) => a.t - b.t); }
const RE_MOJ = /^(\d+)→(своя (\d+)|-?\d+) (?:\((-?[\d.]+), (-?[\d.]+)\))?(?: веер ([\d.]+))? ?т(\d+)( ждёт зарядки)?/;
// Жесты стороны kto из её собственного письма (точка выстрела есть только у своих ходов).
export function zhestyPisma(j, kto, takt) { const out = [];
  for (const s of j.sob) { if (s[1] !== 'мой ход') continue; const m = RE_MOJ.exec(s[2]); if (!m) continue; const T = +m[7], pr = out[out.length - 1];
    const h = { iz: +m[1], svoya: m[3] != null ? +m[3] : -1, x: m[4] != null ? +m[4] : null, y: m[5] != null ? +m[5] : null, rb: m[6] != null ? +m[6] : null, zhdet: !!m[8] };
    if (pr && pr.T === T) pr.hody.push(h); else out.push({ T, t: T * takt, kto, hody: [h] }); }
  return out; }
export function zahvatyPisma(j) { const out = []; for (const s of j.sob) { if (s[1] !== 'захват') continue; const m = /^(\w+) (\d+) цвет (\d) партия ([\d.]+) с/.exec(s[2]); if (m) out.push({ t: +m[4], tip: m[1], dom: +m[2], vlad: +m[3] }); } return out; }

// Вид жеста: во что бил (своя, ничья, чужая, Ядро, мимо), сколько рук, из Ядра ли, ближняя ли цель (место цели среди не своих планет по расстоянию от первой планеты жеста).
export function opisat(g, doma, vl) { const c = doma[g.cel];
  g.vid = g.cel < 0 || !c ? 'mimo' : vl[g.cel] === g.kto ? 'svoya' : vl[g.cel] === 0 ? 'nichya' : c.tip === 'hq' ? 'yadro' : 'chuzhaya';
  g.ruk = g.hody.length; g.izYadra = g.hody.some(h => doma[h.iz].tip === 'hq');
  if (c && vl[g.cel] !== g.kto) { const a = doma[g.hody[0].iz], r = doma.filter((d, i) => vl[i] !== g.kto).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y)); g.mesto = r.indexOf(c); } }
// Куда пришёл бы залп: первая планета на луче (правило боя то же, что в игре); владельцы — на миг жеста.
export function razmetit(P, S0, zhesty, zahvaty) { const vl = S0.doma.map(d => d.vlad); let zi = 0; const z = zahvaty.slice().sort((a, b) => a.t - b.t), poteri = [];
  for (const g of zhesty.slice().sort((a, b) => a.t - b.t)) { while (zi < z.length && z[zi].t <= g.t) { const e = z[zi++]; if (vl[e.dom] && vl[e.dom] !== e.vlad) poteri.push({ t: e.t, dom: e.dom, kto: vl[e.dom] }); vl[e.dom] = e.vlad; }
    const S = { ...S0, doma: S0.doma.map((d, i) => ({ ...d, vlad: vl[i] })) }; const celi = {};
    for (const h of g.hody) { let v = h.svoya; if (v < 0 && h.v != null) v = h.v; else if (v < 0 && h.x != null) { const d = S.doma[h.iz]; v = luch(S, P, d, h.x, h.y, -1).dom; } h.cel = v; celi[v] = (celi[v] || 0) + 1; }
    g.cel = +Object.keys(celi).sort((a, b) => celi[b] - celi[a])[0]; opisat(g, S0.doma, vl);
    g.poterya = poteri.filter(p => p.kto === g.kto && g.t - p.t <= 4 && g.t > p.t).map(p => p.dom); }
  return poteri; }

const kv = (a, p) => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(p * b.length))]; };
const dol = (a, f) => a.length ? a.filter(f).length / a.length : null, okr = (x, n = 2) => x == null ? null : +x.toFixed(n);
// Числа почерка одной стороны по списку партий [{ dlit, zhesty (размеченные, только этой стороны), poteri }].
export function chisla(partii) { const pauzy = [], perv = [], vse = [], korr = [[], []]; let otvN = 0, otvDa = 0; const otvT = [];
  for (const p of partii) { const g = p.zhesty; if (!g.length) continue; perv.push(g[0].t); let pr = null;
    for (let i = 0; i < g.length; i++) { vse.push(g[i]); if (i) { const d = g[i].t - g[i - 1].t; pauzy.push(d); if (pr != null) { korr[0].push(pr); korr[1].push(d); } pr = d; g[i].povtor = g[i].cel >= 0 && g[i].cel === g[i - 1].cel; } }
    for (const q of p.poteri || []) { const sl = g.find(x => x.t > q.t); if (!sl || sl.t - q.t > 4) { otvN++; continue; } otvN++; if (sl.cel === q.dom) { otvDa++; otvT.push(sl.t - q.t); } } }
  const sred = a => a.reduce((s, x) => s + x, 0) / (a.length || 1), mx = sred(korr[0]), my = sred(korr[1]); let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < korr[0].length; i++) { sxy += (korr[0][i] - mx) * (korr[1][i] - my); sxx += (korr[0][i] - mx) ** 2; syy += (korr[1][i] - my) ** 2; }
  const vid = k => okr(dol(vse, g => g.vid === k), 3), sT = partii.reduce((s, p) => s + p.dlit, 0), sCel = vse.filter(g => g.cel >= 0 && g.povtor != null);
  return { partij: partii.length, zhestov: vse.length, v_minutu: okr(vse.length / (sT / 60), 1), pervyj_s: okr(kv(perv, 0.5)), pauza: [0.1, 0.25, 0.5, 0.75, 0.9].map(p => okr(kv(pauzy, p))), kvantili: Array.from({ length: 21 }, (_, i) => okr(kv(pauzy, Math.min(0.999, i / 20)))),
    seriya: okr(dol(pauzy, d => d < 0.7), 3), svyaz_pauz: okr(sxy / Math.sqrt(sxx * syy || 1)), ruki: [1, 2, 3].map(n => okr(dol(vse, g => n < 3 ? g.ruk === n : g.ruk >= 3), 3)),
    vid: { svoya: vid('svoya'), nichya: vid('nichya'), chuzhaya: vid('chuzhaya'), yadro: vid('yadro'), mimo: vid('mimo') }, povtor: okr(dol(sCel, g => g.povtor), 3), blizhnyaya: okr(dol(vse.filter(g => g.mesto != null), g => g.mesto === 0), 3),
    iz_yadra: okr(dol(vse, g => g.izYadra), 3), otvet: okr(otvN ? otvDa / otvN : null, 3), otvet_s: okr(kv(otvT, 0.5)), poter: otvN, zhdet: okr(dol(vse.flatMap(g => g.hody), h => h.zhdet), 3), veer: okr(dol(vse.flatMap(g => g.hody), h => h.rb != null), 3) }; }
