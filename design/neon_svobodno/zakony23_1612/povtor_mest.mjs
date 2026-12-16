// Повтор 16.12: «Месть» после правки. node povtor_mest.mjs komp <blok> <uroven0> | prizrak <1|0>
import { zapusk } from './obsh.mjs';
const REZH = process.argv[2];
if (REZH === 'komp') { // игрок победил прошлую партию — камень ставит компьютер
  const bl = +process.argv[3], ur = +process.argv[4], Z = await zapusk({ sv_mest: 'vkl' }, { urov: [bl, ur] }), { ev, zhdatT, esche } = Z;
  await zhdatT(0.5); const blok_do = await ev(() => localStorage.getItem('neon_blok')); await ev(() => window.__neon.konec(1)); await esche(); await zhdatT(2.0);
  const r = await ev(() => { const S = window.__neon.S, L = window.__sv.luch, f = d => [+d.x.toFixed(2), +d.y.toFixed(2)];
    const puti = () => { let par = 0, pryam = 0; for (const a of S.doma.filter(d => d.vlad === 1)) for (const b of S.doma.filter(d => d.vlad !== 1)) { par++; if (L(a.id, b.x, b.y).dom === b.id) pryam++; } return { par, pryam }; };
    const s = puti(), km = (S.kamni || []).filter(k => k.mest === 2), vse = S.kamni || []; S.kamni = vse.filter(k => k.mest !== 2); const bez = puti(); S.kamni = vse;
    return { t: +S.t.toFixed(2), mest: S.mest, kamni_mest2: km.map(k => [+k.cx.toFixed(2), +k.cy.toFixed(2), k.r]), kamnej_vsego: vse.length, puti_s_kamnem: s, puti_bez: bez, yadro: f(S.doma.find(d => d.vlad === 1 && d.tip === 'hq') || {x:0,y:0}), ego: S.doma.filter(d => d.vlad === 2).map(d => [d.id, d.tip, ...f(d)]), kandidaty: (() => { const Z = window.__neon.P.svob.mest, a = S.doma.find(q => q.vlad === 1 && q.tip === 'hq') || S.doma[0]; const o = []; for (const b of S.doma.filter(q => q.vlad === 2)) for (const fr of Z.komp_doli) { const x = a.x + (b.x - a.x) * fr, y = a.y + (b.y - a.y) * fr; let m = 99, kto = null; for (const d of S.doma) { const r = Math.hypot(d.x - x, d.y - y); if (r < m) { m = r; kto = d.id; } } o.push([b.id, fr, +x.toFixed(2), +y.toFixed(2), +m.toFixed(2), kto]); } return o; })(), vse_doma: S.doma.map(d => [d.id, d.tip, d.vlad, ...f(d)]), r_pop: window.__neon.P.svob.r_pop, blok_posle: localStorage.getItem('neon_blok') }; });
  console.log('komp start', bl + '.' + (ur + 1), 'blok_do', blok_do, JSON.stringify(r)); console.log('oshibki', JSON.stringify(Z.osh), JSON.stringify(Z.konsol.filter(s => !/GPU stall|GL Driver/.test(s)))); await Z.zakryt();
} else { // игрок проиграл — призрак; кадр dpr 2, яркость в месте призрака
  const GAL = process.argv[3] !== '0', Z = await zapusk(GAL ? { sv_mest: 'vkl' } : {}), { ev, zhdatT, esche, kadr, p } = Z;
  await zhdatT(0.5); await ev(() => window.__neon.konec(2)); await esche(); await zhdatT(1.0);
  const tochki = [];
  for (let i = 0; i < 4; i++) { const q = await ev(() => { const S = window.__neon.S, hq = S.doma.find(d => d.vlad === 1); const [x, y] = window.__sv.vEkran(hq.x * 0.5, hq.y * 0.45); return { t: +S.t.toFixed(2), mest: S.mest, gx: +(hq.x * 0.5).toFixed(2), gy: +(hq.y * 0.45).toFixed(2), ex: Math.round(x), ey: Math.round(y) }; });
    const im = (GAL ? 'prizrak_g' : 'prizrak_bez') + i; const raz = await kadr(im); tochki.push({ ...q, kadr: im, raz }); await Z.zhdi(230); }
  console.log('prizrak', GAL ? 1 : 0, JSON.stringify(tochki)); console.log('oshibki', JSON.stringify(Z.osh), JSON.stringify(Z.konsol.filter(s => !/GPU stall|GL Driver/.test(s)))); await Z.zakryt();
}
