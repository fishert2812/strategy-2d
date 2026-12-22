// Критик 2: доп. замер на копии zamer_zalp.mjs. Код игры не трогает.
import { readFileSync, readdirSync } from 'node:fs';
const B = new URL('../../../../proby/neon/svobodno/', import.meta.url);
const SIM = await import(new URL('sim.js', B)), { vybrat, primenit } = await import(new URL('opyty.js', B));
const RAW = JSON.parse(readFileSync(new URL('neon.json', B), 'utf8'));
const [papka, sdvigArg] = process.argv.slice(2), sdvig = +(sdvigArg || 0);
function cfg(pis, veter) { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; P.svob.shlang.vkl = false; P.svob.brosok.vkl = false;
  if (veter) { P.veter = structuredClone(RAW.veter); P.veter.sila *= P.svob.veter_k ?? 1; } else delete P.veter; if (pis.zakon === 'popkorn') P.popkorn = structuredClone(RAW.popkorn); return P; }
function pole(pis, P) { const S = SIM.novayaPartiya(P, 1, 0), tipy = {}; for (const d of S.doma) tipy[d.tip] = d;
  S.doma = pis.log.pole.filter(p => p.length < 8).map(p => ({ ...(tipy[p[3]] || S.doma[0]), id: p[0], x: p[1], y: p[2], tip: p[3], vlad: p[4], n: p[5], ochered: [], plan: null, vystT: null, zar: 0, kor: null }));
  S.t = 1; S.veter = 1; S.kamni = []; return S; }
function svTochka(S, P, a, tk) { const L = SIM.luch(S, P, a, tk.x, tk.y, tk.cel), T = L.tochki; if (!T || T.length < 2) return tk; const e = T[T.length - 1], p = T[T.length - 2], l = Math.hypot(e.x - p.x, e.y - p.y) || 1, g = L.konec === 'dom' ? P.svob.vglub || 0.35 : 0; return { x: e.x + (e.x - p.x) / l * g, y: e.y + (e.y - p.y) / l * g, cel: tk.cel }; }
const kuda = (S, P, d, tq) => { const q = SIM.svoyaVPustote(S, P, d, tq) || tq; return SIM.luch(S, P, d, q.x, q.y, q.cel).dom; };
const R = {};
const add = (k, n = 1) => R[k] = (R[k] || 0) + n;
const rad = (P, d) => ((d.tip === 'hq' ? 0.98 : 0.74) + Math.min(60, d.n) * 0.0045) * (P.popkorn && d.tip !== 'hq' ? P.popkorn.razmer : 1);
const dist = (p, a, b) => { const ax = b.x - a.x, ay = b.y - a.y, l2 = ax * ax + ay * ay || 1, f = Math.max(0, Math.min(1, ((p.x - a.x) * ax + (p.y - a.y) * ay) / l2)); return Math.hypot(a.x + ax * f - p.x, a.y + ay * f - p.y); };
let pisem = 0;
for (const f of readdirSync(papka).filter(f => /^\d+\.json$/.test(f))) { let pis; try { pis = JSON.parse(readFileSync(papka + '/' + f, 'utf8')); } catch { continue; }
  if (pis.proba !== 'svobodno' || !pis.log || pis.log.meta.vdvoem) continue; pisem++;
  for (const veter of [false, true]) { const P = cfg(pis, veter), S = pole(pis, P), moi = S.doma.filter(d => d.vlad === 1), celi = S.doma.filter(d => d.vlad !== 1), w = veter ? 'V' : 'N';
    for (const a of moi) for (const b of moi) if (a !== b) for (const c of celi) for (const s of sdvig ? [-1, 1] : [1]) {
      const L = Math.hypot(c.x - a.x, c.y - a.y) || 1, tk = { x: c.x + s * sdvig * -(c.y - a.y) / L, y: c.y + s * sdvig * (c.x - a.x) / L, cel: -1 }, da = kuda(S, P, a, tk);
      const dbOld = kuda(S, P, b, svTochka(S, P, a, tk));
      let dbNew; if (da === b.id) dbNew = da; else if (da >= 0) { const q = SIM.pricel(S, P, b, S.doma[da]); if (!q) add(w + '_pricel_null'); add(w + '_pricel_vsego'); dbNew = kuda(S, P, b, q || svTochka(S, P, a, tk)); } else dbNew = dbOld;
      add(w + '_vse'); if (dbOld !== da) add(w + '_raz_old'); if (dbNew !== da) add(w + '_raz_new');
      // искры в цель X (куда показал палец): было/стало
      const hitOld = (da === c.id) + (dbOld === c.id), hitNew = (da === c.id) + (da === b.id ? 0 : dbNew === c.id);
      add(w + '_X_old', hitOld); add(w + '_X_new', hitNew);
      if (da !== c.id && dbOld === c.id) add(w + '_A_mimo_B_v_X'); // после починки B уйдёт за A — стало хуже
      if (da === c.id && dbOld !== c.id) add(w + '_A_v_X_B_mimo'); // после починки станет лучше
      // захват третьей планеты прямым путём A→B→X: 0,6r против 1,0r
      if (!veter && s === 1) for (const q of moi) if (q !== a && q !== b) { const dd = Math.min(dist(q, a, b), dist(q, b, tk)); add('put_vsego_' + (q === moi[0] ? '' : '')); if (dd < rad(P, q) * 0.6) add('tretya_06'); if (dd < rad(P, q) * 1.0) add('tretya_10'); }
    } }
  // жестов A→B→X без ветра для знаменателя третьей планеты
}
console.log('писем', pisem, 'сдвиг', sdvig); console.log(JSON.stringify(R, null, 1));
