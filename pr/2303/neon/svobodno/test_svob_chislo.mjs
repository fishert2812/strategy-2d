// «Обещано — дошло»: число «N✦» у прицела против настоящего полёта искр на всех 80 местах похода (Роман 23.12: «есть какие то скрытые правила - они не ясны вообще»).
// Одна планета — одна цель, палец в середину или с промахом 0,35 клетки, три ширины веера; на поле с порталом или зеркалом каждый третий залп — через них.
// Соперник молчит: меряем полёт, а не бой. «Прежний счёт» — доля семи лучей без Пушек, разброса и времени залпа: на нём сторож обязан краснеть.
// Запуск: node test_svob_chislo.mjs [залпов на место] [искр в планете]; VIVOD=3 — показать залпы, где обещано лишних 3 и больше.
import { sobrat, MESTA, klyuch, J } from '../../../design/neon_svobodno/polya/pole_ur.mjs';
import { shag, poslat, zalpS, luch } from './sim.js';
import * as ZL from './zalp.js';
const UJ = J('urovni.json'), N = +(process.argv[2] || 12), ISK = +(process.argv[3] || 40), G = {}, sl = (() => { let a = 7; return () => ((a = (a * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); })();
const KOMU = ((S, P, d, tq, w, c0, k) => { const z = ZL.dojdet(S, P, d, tq, w, c0, k); return z ? ZL.chisloZhesta(P, [z]) : 0; });
for (const m of MESTA) for (let i = 0; i < N; i++) { const { S, P } = sobrat(UJ, m, 100 + i); if (!P.svob) continue; S.botT = 1e9; P.bot = { ...P.bot, pervyj_hod_s: 1e9 };
  const t0 = 1 + sl() * 22; for (let t = 0; t < t0 && !S.itog; t += 1 / 30) { S.botT = 1e9; shag(S, P, 1 / 30); S.sob.length = 0; } if (S.itog) continue;
  const D = S.doma.filter(d => d.tip !== 'chervo' && d.vlad !== undefined), d = D[Math.floor(sl() * D.length)], Ch = S.doma.filter(q => q !== d); d.vlad = 1; d.n = ISK; d.ochered = []; d.plan = null; d.vystT = null; const c = Ch[Math.floor(sl() * Ch.length)]; if (c.vlad === 1) c.vlad = 2; c.n = Math.max(c.n, 200);
  const obhod = i % 3 === 2 && ((S.portaly || []).length || (S.zerkala || []).length); /* каждый третий залп на поле с порталом или зеркалом — через них */ if (obhod) { let ok = 0; for (let q = 0; q < 200 && !ok; q++) { const u = sl() * 6.283, R = luch(S, P, d, d.x + 5 * Math.cos(u), d.y + 5 * Math.sin(u), -1); if (R.dom >= 0 && R.dom !== d.id && (R.w.otsk || R.tochki.some(q => q.razryv))) { ok = 1; m.u = [d.x + 5 * Math.cos(u), d.y + 5 * Math.sin(u)]; const cq = S.doma[R.dom]; if (cq.vlad === 1) { cq.vlad = 2; cq.n = 200; } } } if (!ok) continue; }
  const w = [0.14, 0.06, 0.012][Math.floor(i / 3) % 3], mim = i % 2 ? 0.35 : 0, L = Math.hypot(c.x - d.x, c.y - d.y), tk = obhod ? { x: m.u[0], y: m.u[1], cel: -1, dom: null, rb: w } : { x: c.x - (c.y - d.y) / L * mim, y: c.y + (c.x - d.x) / L * mim, cel: -1, dom: null, rb: w }, tq = ZL.tochka(S, P, [d.id], d.id, tk), R = luch(S, P, d, tq.x, tq.y, -1), c0 = R.dom; if (c0 < 0) continue; const cc = S.doma[c0]; if (cc.vlad === 1) continue; cc.n = Math.max(cc.n, 200);
  const n = Math.round(zalpS(S, P, d) * ZL.dolya(S, P, d, tq, w, c0, P.svob.vid.veer_luchej)), nov = KOMU(S, P, d, tq, w, c0, zalpS(S, P, d)); if (!n && !nov) continue;
  const teg = [], pt = R.tochki.some(q => q.razryv), ot = R.w.otsk; if (P.veter) teg.push('ветер'); if (pt) teg.push('через портал'); if (ot) teg.push('отскок'); if ((S.kamni || []).some(k => k.R)) teg.push('камни кружат'); else if ((S.kamni || []).length) teg.push('камни стоят');
  const bylo = S.voiny.length; const vid = new Set(), sud = {}; poslat(S, P, d.id, -1, false, { ...tq, rb: w }); let doshlo = 0;
  for (let q = 0; q < 330; q++) { S.botT = 1e9; const do_ = S.voiny.map(v => [v.id, v.x, v.y, v.izId]); shag(S, P, 1 / 30); for (const v of S.voiny) if (v.izId === d.id && v.vlad === 1 && v.sv) vid.add(v.id);
    for (const e of S.sob) { if (e.isk != null && vid.has(e.isk)) { if (e.dom === c0) doshlo++; else sud['другая планета'] = (sud['другая планета'] || 0) + 1; } else if (e.vlad === 1 && (e.tip === 'kamen' && !e.tolchok || e.tip === 'mimo')) sud[e.tip === 'kamen' ? 'камень' : 'край'] = (sud[e.tip === 'kamen' ? 'камень' : 'край'] || 0) + 1; else if (e.tip === 'vystrel' && e.kto === 1) sud['сбила Пушка'] = (sud['сбила Пушка'] || 0) + 1; } S.sob.length = 0; if (S.itog || q > 30 && !d.ochered.length && !S.voiny.some(v => v.izId === d.id)) break; }
  if (sud['сбила Пушка']) teg.push('рядом чужая Пушка'); if (!teg.length) teg.push('чистое поле');
  if (process.env.VIVOD && (nov ?? n) - doshlo >= +process.env.VIVOD) console.log(klyuch(m), teg.join(','), 'w', w, 'мимо', mim, "обещано", n, "новое", nov, "дошло", doshlo, JSON.stringify(sud), 'искр', vid.size, 'L', L.toFixed(1));
  for (const k of [...(teg.length > 1 ? teg.map(t => t) : teg), 'ВСЕГО', 'ширина ' + w]) { const g = G[k] || (G[k] = { z: 0, n: 0, d: 0, bol: 0, men: 0, hud: 0, nn: 0, bolN: 0, hudN: 0, sud: {} }); g.z++; g.n += n; g.d += doshlo; if (n > doshlo + 1) g.bol++; if (n < doshlo - 1) g.men++; g.hud = Math.max(g.hud, n - doshlo); if (nov != null) { g.nn += nov; if (nov > doshlo + 1) g.bolN++; g.hudN = Math.max(g.hudN, nov - doshlo); } for (const s in sud) g.sud[s] = (g.sud[s] || 0) + sud[s]; } }
console.log('закон | залпов | прежний счёт обещал | дошло | лишнего % | лишнее (>1), залпов | худший | ' + 'сейчас обещано | лишнее, залпов | худший | ' + 'куда делись');
for (const k in G) { const g = G[k]; console.log([k, g.z, g.n, g.d, Math.round(100 * (g.n / g.d - 1)), g.bol, g.hud, g.nn, g.bolN, g.hudN, JSON.stringify(g.sud)].join(' | ')); }

let osh = 0; const ok = (u, t) => { if (!u) { osh++; console.log('  ПРОВАЛ: ' + t); } }, V = G['ВСЕГО'], Pu = G['рядом чужая Пушка'], pc = (a, b) => (100 * a / b).toFixed(1) + ' %';
ok(V.z >= 700 && Pu.z >= 50 && G['через портал'].z >= 15 && G['отскок'].z >= 10 && G['ветер'].z >= 80, 'мало залпов для замера');
ok(V.bolN / V.z <= 0.035, `прицел обещает лишнее (больше чем на 1 искру) в ${pc(V.bolN, V.z)} залпов, можно 3,5 %`);
ok(Pu.bolN / Pu.z <= 0.06, `у чужой Пушки прицел обещает лишнее в ${pc(Pu.bolN, Pu.z)} залпов, можно 6 %`);
ok(V.nn / V.d >= 0.92 && V.nn <= V.d, `обещано в сумме ${V.nn}, дошло ${V.d}: число должно быть чуть меньше правды, но не ниже 92 %`);
ok(V.bol / V.z > 0.08 && Pu.bol / Pu.z > 0.4, `самопроверка: прежний счёт не краснеет (${pc(V.bol, V.z)} и ${pc(Pu.bol, Pu.z)})`);
console.log(osh ? `svob_chislo: ПРОВАЛОВ ${osh}` : `svob_chislo: ок — лишнее обещано в ${pc(V.bolN, V.z)} залпов из ${V.z} (прежний счёт ${pc(V.bol, V.z)}), у Пушки ${pc(Pu.bolN, Pu.z)} (${pc(Pu.bol, Pu.z)})`); process.exit(osh ? 1 : 0);
