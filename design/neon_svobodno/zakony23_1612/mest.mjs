// «Месть» касаниями (A1–A9): node mest.mjs <1|0 галочка sv_mest> > vyhod
import { zapusk } from './obsh.mjs';
const GAL = process.argv[2] !== '0', Z = await zapusk(GAL ? { sv_mest: 'vkl' } : {}), { ev, zhdi, tach, ekr, tap, zhdatT, kadr, esche } = Z, R = {};
const log = (k, v) => { R[k] = v; console.log(k, JSON.stringify(v)); };
await ev(() => { const R = window.__R = { sob: [] }; (function krug() { const S = window.__neon && window.__neon.S; if (S && S.sob && !S.sob.__h) { const s = S.sob; s.__h = true; s.push = function (...a) { for (const e of a) if (['kamen', 'mest', 'udar', 'zahvat', 'mimo', 'zerkalo', 'otskok'].includes(e.tip)) R.sob.push({ tip: e.tip, vlad: e.vlad, chto: e.chto, x: e.x, y: e.y, t: +S.t.toFixed(2), dom: e.dom }); return Array.prototype.push.apply(this, a); }; } requestAnimationFrame(krug); })(); });
const sost = () => ev(() => { const S = window.__neon.S; return { t: +S.t.toFixed(2), mest: S.mest || null, kamni: (S.kamni || []).map(k => [+k.cx.toFixed(2), +k.cy.toFixed(2), k.r, k.mest || 0]), zerkala: (S.zerkala || []).map(z => [z.s, +z.y0.toFixed(2), +z.y1.toFixed(2), z.mest || 0]), vkl: window.__neon.P.svob.mest.vkl }; });
const pusto = (ax, ay, bx, by) => ev(([ax, ay, bx, by]) => { const S = window.__neon.S, P = window.__neon.P, Z = P.svob.mest; for (const f of [0.5, 0.45, 0.55, 0.4, 0.6]) { const x = ax + (bx - ax) * f, y = ay + (by - ay) * f; if (!S.doma.some(d => Math.hypot(d.x - x, d.y - y) < 1.2 + Z.r + Z.ot_planety)) return [x, y]; } return null; }, [ax, ay, bx, by]);
async function zhest(id, tx, ty, zaryad = true) { const d = await ev(([id, z]) => { const d = window.__neon.S.doma[id]; if (z) { d.n = 30; d.vystT = -99; d.zar = 0; d.plan = null; d.ochered = []; } return [d.x, d.y]; }, [id, zaryad]); const [ax, ay] = await ekr(d[0], d[1]), [bx, by] = await ekr(tx, ty);
  await tach('touchStart', [[ax, ay]]); await zhdi(30); for (let i = 1; i <= 8; i++) { await tach('touchMove', [[ax + (bx - ax) * i / 8, ay + (by - ay) * i / 8]]); await zhdi(12); } await zhdi(500); await tach('touchEnd', []); }
const zvon = id => ev(id => { const v = window.__neon.vid && window.__neon.vid[id]; return v ? +(v.zvonT || 0).toFixed(2) : null; }, id);
const puti = () => ev(() => { const S = window.__neon.S, L = window.__sv.luch; const moi = S.doma.filter(d => d.vlad === 1), ch = S.doma.filter(d => d.vlad !== 1); let par = 0, pryam = 0; const cel = new Set(); for (const a of moi) for (const b of ch) { par++; if (L(a.id, b.x, b.y).dom === b.id) { pryam++; cel.add(b.id); } } return { par, pryam, celej: cel.size, iz: ch.length }; });
// 9: первая партия после загрузки
await zhdatT(1.2); log('A9_pervaya', await sost());
if (!GAL) { // 8: без галочки — проиграть, начать следующую, коснуться пустого
  await ev(() => window.__neon.konec(2)); await esche(); await zhdatT(1.5); const s0 = await sost(); const T = await pusto(0, -5.6, 2.6, -2.4); await tap(T[0], T[1]); await zhdi(300); log('A8_bez_galki', { do: s0, posle: await sost(), tochka: T, sob_mest: await ev(() => window.__R.sob.filter(e => e.tip === 'mest').length) });
} else {
  // партия 2: игрок проиграл
  await ev(() => window.__neon.konec(2)); await esche(); const t0 = (await sost()).t; log('A_partiya2_start', { t0, ...(await sost()) });
  await zhdatT(1.0); log('A1_kadr_prizrak', await kadr('mest_prizrak'));
  // 6: касание своей планеты в окне мести — жест-выстрел в коробок 5
  const v0 = await ev(() => window.__neon.S.voiny.filter(w => w.vlad === 1).length + window.__neon.S.doma[0].ochered.length);
  await zhest(0, 2.6, -2.4); await zhdi(200); const s6 = await sost(); const v1 = await ev(() => window.__neon.S.voiny.filter(w => w.vlad === 1).length + window.__neon.S.doma[0].ochered.reduce((s, o) => s + o.ost, 0));
  log('A6_svoya_planeta', { t: s6.t, gotovo: !!(s6.mest && s6.mest.gotovo), kamnej: s6.kamni.length, iskr_vyshlo: v1 - v0 });
  await zhdatT(2.0); const T = await pusto(0, -5.6, 2.6, -2.4), tk = (await sost()).t; await tap(T[0], T[1]); await zhdi(250); const s2 = await sost(); log('A2_kamen', { t_kasaniya: tk, tochka: T.map(v => +v.toFixed(2)), ...s2 });
  log('A2_kadr', await kadr('mest_kamen'));
  // искры о камень: залп Ядра в коробок 5 сквозь камень
  const tz = (await sost()).t; await zhest(0, 2.6, -2.4); await zhdatT(tz + 4); log('A2_iskry', await ev(t => { const s = window.__R.sob.filter(e => e.t >= t && e.vlad === 1); return { kamen: s.filter(e => e.tip === 'kamen').length, udar_v_5: s.filter(e => (e.tip === 'udar' || e.tip === 'zahvat') && e.dom === 5).length }; }, tz));
  // 4: второе касание
  const T2 = await pusto(0, -5.6, -2.8, -1.4) || [-1, -4.5]; const s3 = await sost(); if (s3.t < 5) { await tap(-1.6, -2.4); await zhdi(200); } log('A4_vtoroe', { t: s3.t, kamnej_do: s3.kamni.length, kamnej_posle: (await sost()).kamni.length, zerkal: (await sost()).zerkala.length });
  // партия 3: зеркало у стены
  await ev(() => window.__neon.konec(2)); await esche(); await zhdatT(1.5); const X = await ev(() => window.__neon.P.pole.shir / 2); const sz0 = await sost(); await tap(X - 0.5, -1.0); await zhdi(250); log('A3_zerkalo', { do: sz0.zerkala.length, posle: await sost() });
  // партия 4: после 5 с
  await ev(() => window.__neon.konec(2)); await esche(); await zhdatT(5.4); const s5 = await sost(); const zv0 = await zvon(2); await tap(1.3, -4.0); await zhdi(80); const zv1 = await zvon(0), zv2 = await zvon(2); await zhdi(200);
  log('A5_posle_sroka', { t: s5.t, mest: s5.mest, kamnej_do: s5.kamni.length, kamnej_posle: (await sost()).kamni.length, zvonT_yadro: zv1, zvonT_pl2: zv2, tyani: await ev(() => !!window.__neon.P.svob.tyani) });
  // для сравнения: касание пустого в окне мести (партия 5) — подсказки нет, камень
  await ev(() => window.__neon.konec(2)); await esche(); await zhdatT(1.5); await tap(1.3, -4.0); await zhdi(80); log('A5_v_okne', { zvonT_yadro: await zvon(0), ...(await sost()) }); await tap(-1.6, -2.4); await zhdi(150); await tap(3.9, 1.5); await zhdi(150); log('A4_vtoroe_v_okne', await sost());
  // 7: игрок победил — камень ставит компьютер
  await ev(() => window.__neon.konec(1)); await esche(); await zhdatT(0.6); const p7a = await puti(); await zhdatT(1.6); const s7 = await sost();
  const p7 = await puti(); const doma = await ev(() => window.__neon.S.doma.map(d => [d.id, d.tip, d.vlad, +d.x.toFixed(2), +d.y.toFixed(2)]));
  const bez = await ev(() => { const S = window.__neon.S, k = S.kamni.filter(k => k.mest); S.kamni = S.kamni.filter(k => !k.mest); const L = window.__sv.luch; let par = 0, pryam = 0; for (const a of S.doma.filter(d => d.vlad === 1)) for (const b of S.doma.filter(d => d.vlad !== 1)) { par++; if (L(a.id, b.x, b.y).dom === b.id) pryam++; } S.kamni.push(...k); return { par, pryam }; });
  log('A7_komp', { ...s7, puti_do_kamnya: p7a, puti_s_kamnem: p7, puti_bez_kamnya: bez, doma, sob: await ev(() => window.__R.sob.filter(e => e.tip === 'mest')) });
  log('A7_kadr', await kadr('mest_komp'));
}
log('oshibki', Z.osh); log('konsol', Z.konsol.filter(s => !/GPU stall|GL Driver/.test(s)));
await Z.zakryt();
