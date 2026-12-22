// dom_neba_dannye.js — что показать на доме «Взял — твоё»: следующий бой с настоящим полем, взятые миры, доля света после поражения, друг, режимы, итог победы.
// Холста не касается. Всё берёт из памяти телефона и чисел игры через o (main.js); слова — neon.json → tekst.nebo_dom.
import { opcii } from './dom.js';
export const NOM = {}, KLYUCHI = []; for (let s = 0; s < 5; s++) { for (let q = 0; q < 15; q++) KLYUCHI.push(3 * s + 1 + Math.floor(q / 5) + '.' + (q % 5 + 1)); KLYUCHI.push('с' + (s + 1)); } KLYUCHI.forEach((k, i) => { NOM[k] = i; }); // бой похода → место в галактике: 5 рукавов по 15 боёв и Страж
export const forma = n => n % 10 === 1 && n % 100 !== 11 ? 1 : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? 2 : 5; // 1 бой, 2 боя, 5 боёв
export function dannye(o) {
  const { UR, ZV, hran } = o, tx = (k, v) => o.TX('nebo_dom.' + k, v), chislo = (k, n) => tx(k + forma(n), { n }); let slab = null, slabZ = '', API = null, rezhimy = null, zvR = 0, prosil = false;
  const pole = b => { const S = o.S(), p = o.partiya(), u = p && (p.urBlk || p.ub); if (S && !S.itog && u && UR.klyuch(u) === UR.klyuch(b)) return S.doma.filter(q => q.tip !== 'hq').map(q => ({ x: q.x, y: q.y, v: q.vlad, r: o.radius(q) })); // партия за домом уже собрана — это её поле
    const ur = UR.uroven(o.UJ(), b), r = []; for (const [x, y, , , par, v] of ur && (ur.doma || ur.urok && (o.D.uroki.uzly[o.stupen(b)] || {}).doma) || []) { r.push({ x, y, v, r: 0.76 }); if (par) r.push({ x: -x, y: -y, v: v ? 3 - v : 0, r: 0.76 }); } return r; };
  const imyaB = b => b.boss && b.boss < 5 ? o.TX('ramka.strazh' + b.boss) : (UR.imya(o.UJ(), b) || {}).imya || '';
  function sobrat() {
    const zu = hran('neon_zv_urovni') || {}, blk = o.blk(), Z = ZV.sost(blk, zu), g = {}; for (const k in Z.gorit) if (k in NOM) g[k] = Z.gorit[k]; const vz = KLYUCHI.filter(k => k in g), n = vz.length, konec = !!Z.konec, idet = o.idet(), p = o.partiya(), igr = idet && p && (p.urBlk || p.ub);
    if (konec) { const s = JSON.stringify(zu); if (!slab || slabZ !== s) { slabZ = s; slab = o.slab(); } } const b = igr || (konec ? ZV.izKlyucha(slab) : blk), k = UR.klyuch(b), i = NOM[k], sek = Math.floor(i / 16), S = o.P().sektora.spisok, dol = (hran('neon_dom_dolya') || {})[k] || 0, vr = (hran('neon_vremya_urovni') || {})[k], tiho = o.nemoe(), ost = ZV.ostalos(blk), pered = k in g;
    const pod = tiho ? '' : dol && !pered ? tx(dol >= o.N.pochti_ot ? 'pochti' : 'derzhal', { n: Math.round(dol * 100) }) : pered ? tx('schet', { n: g[k] }) + (vr ? ' · ' + tx('luch', { t: o.mmss(vr) }) : '') : b.boss === 5 ? tx('posledniy') : b.boss ? b.faza ? tx('strazh_2') : tx('za_nim', { s: S[b.boss].imya }) : !n ? tx('voz') : ost && ost <= o.P().put.ostalos_ot ? o.TX('ramka.ostalos', { n: ost }) : chislo('do_strazha', 15 - i % 16);
    const sl = konec || igr && pered ? null : KLYUCHI[i + 1];
    return { kl: [k, b.faza || 0, konec, !!igr, n].join(), n, konec, gorit: g, posl: vz[n - 1] || null, doStrazha: konec || pered || b.boss ? 0 : 15 - i % 16, sled: sl, pole: pole(b), nemojZhest: tiho && n > 20, boj: { k, sek, strazh: !!b.boss, imya: tiho ? '' : imyaB(b), pod, dolya: pered ? 0 : dol }, sektor: tiho ? '' : (S[sek] || {}).imya || '', mirov: tiho ? String(n) : chislo('mirov', n), etoTy: tiho ? '' : tx('eto_ty') };
  }
  // Итог победы: какой мир взят. null — партия не из похода, у неё прежний экран
  function itog() { const N = o.nov(), p = o.partiya(), b = p && (p.urBlk || p.ub); if (o.S().itog !== 1 || !b || p.vyzov || o.final() || !N && o.chto() !== 'faza') return null; const k = UR.klyuch(b), g = ZV.sost(o.blk(), hran('neon_zv_urovni') || {}).gorit, do_ = KLYUCHI.filter(q => q in g && q !== k && (N && N.pere || NOM[q] < NOM[k])); if (!(k in NOM)) return null;
    return { k, sek: Math.floor(NOM[k] / 16), faza: !N, pere: !!(N && N.pere), nov: !!N && !N.pere && !N.bylo, zv: N ? Math.max(N.n, N.bylo || 0) : 0, pred: do_[do_.length - 1] || null }; }
  // Друг и письма — те же данные, что у дома-галактики (dom.js); режимы — rezhimy/spisok.json, пока он пуст, соседей-режимов нет
  function sosedi(d) {
    const J = o.GJ(), r = []; if (!API && J && J.dom) API = opcii({ Q: new URLSearchParams(), vkl: true, V: J.dom, T: J.tekst, mem: localStorage, dok: document, igrat: o.igrat }); const a = API && API.dannye(), dr = a && a.drug, voz = o.TX('ramka.vdvoem');
    if (dr) r.push({ kl: 'drug' + dr.imya, tip: 'drug', imya: dr.imya, pod: dr.schet ? dr.schet.join(' : ') : '', i: [...dr.imya].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 97, 7), sek: 3 }); else if (d.n >= o.N.drug_ot || a && a.pisma.length) r.push({ kl: 'mesto', tip: 'drug', pusto: true, imya: voz, pod: '', i: 5, sek: 3 }); else r.push({ kl: 'net', tip: 'pusto', imya: '', pod: '', i: 5, sek: 3, net: true });
    if (!prosil) { prosil = true; fetch('rezhimy/spisok.json?v=' + o.VER).then(q => q.ok ? q.json() : []).then(q => { rezhimy = Array.isArray(q) ? q : q.rezhimy || []; zvR = q.vhod_zvezd || 0; }).catch(() => {}); } const zv = Object.values(d.gorit).reduce((s, n) => s + n, 0); for (const q of rezhimy || []) if (q.gotov === true && zv >= zvR && (q.otkryt || 0) <= d.n) r.push({ kl: 'r' + q.k, tip: 'rezhim', k: q.k, imya: o.en && q.en && q.en.imya || q.imya || q.k, pod: '', i: 11 + r.length * 7, sek: r.length % 2 ? 1 : 2 });
    return r; }
  const rezhim = (k, stop, nazad) => { if (window.__rezhim) return; window.__rezhim = true; const dom = () => { window.__rezhim = false; nazad(); }; stop(); import('./rezhimy/rezhim.js?v=' + o.VER).then(m => m.nachat(k, { yaz: o.en ? 'en' : 'ru', konec: dom })).catch(e => { console.warn('режим', e); dom(); }); }; // пока идёт режим, main.js поле не рисует
  return { sobrat, itog, sosedi, rezhim };
}
