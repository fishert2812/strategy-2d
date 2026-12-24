// Поля с порталами из полей, уже принятых ситом: берём карту запаса, ставим пару порталов и смотрим, стал ли портал делом. node sad.mjs <часть> <частей> → строки JSON
import { readFileSync } from 'node:fs';
import { STRAT, play, cfg, SIM } from '../duel/duel.mjs';
const B = '../../../proby/neon/svobodno/', J = f => JSON.parse(readFileSync(new URL(B + f, import.meta.url))), [ch, chast] = process.argv.slice(2).map(Number);
const V = J('neon.json').opyty.find(o => o.k === 'sv_vertushka').pravka.svob.vertushka;
const err = 0.12, ST = { z: 0, p: 0, y: 0 };
STRAT.portal = { rb: 'adapt', kor: true, custom(S, P, kto, moi, ready) { const R = P.svob.vertushka; if (!R) return null; const hq = S.doma.find(d => d.tip === 'hq' && d.vlad && d.vlad !== kto);
  for (const d of moi) { const k = SIM.zalp(P, d); if (!ready(S, P, d) || k < 5) continue; for (const q of S.portaly) { if (S.t - (q.zt || 0) < R.zaryad_s * 0.7) continue; const L = SIM.luch(S, P, d, q.x, q.y, -1, null, (S.r() * 2 - 1) * err); if (!L.w || L.w.vert == null || L.dom < 0) continue; const c = S.doma[L.dom];
    if (c.vlad === kto || c !== hq && (k * L.usil < c.n + 2 || !c.vlad && S.r() < 0.5)) continue; const T = SIM.luch(S, P, d, q.x, q.y); ST.z++; if (T.dom === L.dom) { ST.p++; if (c === hq) ST.y++; } SIM.poslat(S, P, d.id, -1, false, { x: q.x, y: q.y, cel: -1, rb: P.svob.fokus.igla }); break; } } return null; } };
const med = a => a.sort((x, y) => x - y)[a.length >> 1], KJ = J('karty.json'), K = (await import(B + 'karty.js')).sozdat(KJ), okr = x => Math.round(x * 100) / 100;
const pole = (p, est) => { const P = cfg(); if (est) P.svob.vertushka = structuredClone(V); P.ur = { doma: p.doma, chervo: null, yadro: p.yadro || 0 }; P.svUr = p.sv; return P; };
function sud(p, igr, i0) { const T = []; let w = 0, kor = 0; ST.z = ST.p = ST.y = 0; for (let i = i0; i < i0 + igr; i++) { const sw = i & 1, r = play(9000 + i, sw ? 'adapt' : 'portal', sw ? 'portal' : 'adapt', pole(p, true), 120); if (r.itog === (sw ? 2 : 1)) w++; T.push(r.t); if (r.t < 14) kor++; } return { w: w / igr, t: med(T), kor: kor / igr, z: ST.z / igr, y: ST.y / igr }; }
KJ.zapas.boj.forEach((z, nn) => { if (nn % chast !== ch) return; const k = K.karta(z, 'boj'); if (!k || k.zakony.length || k.sv.portaly.length || k.sv.kamni.some(x => x.R) || (k.sv.zerkala || []).length) return;
  const S0 = SIM.novayaPartiya(pole(k, false), 1, 0), D = S0.doma, C = S0.kamni, r = (s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 1013904223 | 0, (s >>> 0) / 4294967296))(z * 7919 + 1);
  const chisto = (x, y) => D.every(d => Math.hypot(d.x - x, d.y - y) > (d.tip === 'hq' ? 1.9 : 1.35)) && C.every(c => Math.hypot(c.cx - x, c.cy - y) > c.r + 0.8);
  let luchshe = null; for (let n = 0, t = 0; n < 3 && t < 60; t++) { const x = okr((r() < 0.5 ? -1 : 1) * (1.9 + r() * 1.8)), y = okr(-(0.9 + r() * 3.9)), krest = r() < 0.6, b = krest ? [-x, -y] : [x, okr(-y + (r() - 0.5) * 1.6)]; if (!chisto(x, y) || !chisto(...b) || !krest && Math.hypot(x + b[0], y + b[1]) < 1.6) continue; n++;
    const p = { zerno: z, imya: k.imya, yadro: k.yadro || 0, doma: k.doma, sv: { ...k.sv, portaly: [{ a: [x, y], b }] } }, s = sud(p, 8, 0); if (s.kor > 0.13 || s.t < 22 || s.z < 0.8) continue; const q = sud(p, 24, 100); if (q.kor > 0.05 || q.t < 26 || q.t > 65 || q.w < 0.45 || q.w > 0.8 || q.z < 1 || q.y < 0.15) continue; const ball = Math.min(q.z, 3) + q.y * 2; if (!luchshe || ball > luchshe.ball) luchshe = { ball, q, p }; }
  if (luchshe) console.log(JSON.stringify(luchshe)); });
