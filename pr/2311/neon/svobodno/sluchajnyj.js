// Случайный бой одним вызовом: точка вдали от сети (АРИЗ design/neon_svobodno/karty_sluchaj_2312/ariz_karty_sluchaj_2312.md, «Третий заход»).
// const SB = await zagruzit(VER); SB.dat(nomer, zerno, otkrytye, proshlye) → { nomer, igra, zerno, stihiya, cvet, uzor }; SB.nachat(tochka, { yaz, konec }) → true, если бой открылся.
// Одни и те же входы дают одну и ту же точку, поэтому свою память модуль не держит: что показано и что взято, помнит дом.
// konec зовётся один раз, когда игрок ушёл с точки: { pobeda, t } после доигранного боя, { pobeda: false, vyhod: true } — вышел раньше.
import { sozdat as sozdatKarty } from './karty.js?b=03e7fe6';
import { rng } from './sim.js?b=03e7fe6';
const zerna0 = (a, b) => (Math.imul(a + 1, 0x9E3779B1) ^ Math.imul(b + 1, 0x85EBCA6B)) >>> 0;
export function sozdat({ KJ, zerna = {}, VER = '' }) {
  const N = KJ.sluchajnyj, K = sozdatKarty(KJ), est = k => k === 'boj' || (zerna[k] || []).length > 0;
  // otkrytye — игры, которые дом уже открыл (без 'boj': обычный бой есть всегда); proshlye — прошлые точки, от старой к новой: та же игра подряд не выпадет, поле не повторится
  function dat(nomer, zerno, otkrytye = [], proshlye = []) {
    const r = rng(zerna0(zerno, nomer)), posl = proshlye.at(-1), vse = ['boj', ...otkrytye.filter(k => k !== 'boj' && N.ves[k] && est(k))], L = vse.length > 1 && posl ? vse.filter(k => k !== posl.igra) : vse;
    let x = r() * L.reduce((s, k) => s + N.ves[k], 0), igra = L[L.length - 1]; for (const k of L) if ((x -= N.ves[k]) < 0) { igra = k; break; }
    const byli = proshlye.filter(p => p.igra === igra).map(p => p.zerno).slice(-KJ.dalshe), los = Math.floor(r() * 2 ** 32); let z, stihiya = '';
    if (igra === 'boj') { z = K.sleduyushchaya(byli, 'boj', los); stihiya = K.karta(z).zakony[0] || ''; } else { const nedavno = byli.slice(-(zerna[igra].length - 1) || byli.length), sv = zerna[igra].filter(q => !nedavno.includes(q)), iz = sv.length ? sv : zerna[igra]; z = iz[los % iz.length]; }
    return { nomer, igra, zerno: z, stihiya, cvet: N.cvet[igra], uzor: stihiya || igra };
  }
  async function nachat(tochka, { yaz = 'ru', konec = () => {} } = {}) {
    if (tochka.igra === 'boj') return window.__bojKarty ? window.__bojKarty(tochka.zerno, konec) : false;
    if (window.__rezhim) return false; window.__rezhim = true;
    const vse = q => { window.__rezhim = false; konec(q.vzyal == null ? { pobeda: false, vyhod: true } : { pobeda: q.vzyal, t: q.mera }); };
    try { await (await import('./rezhimy/rezhim.js?v=' + VER)).nachat(tochka.igra, { seed: tochka.zerno, yaz, konec: vse }); return true; } catch (e) { window.__rezhim = false; console.warn('случайный бой', e); return false; }
  }
  return { dat, nachat };
}
export async function zagruzit(VER = '') { const j = f => fetch(new URL(f + '?v=' + VER, import.meta.url)).then(r => r.ok ? r.json() : {}); const [KJ, zerna] = await Promise.all([j('karty.json?b=03e7fe6'), j('rezhimy/zerna.json').catch(() => ({}))]); return sozdat({ KJ, zerna, VER }); }
;(globalThis.__sb || (globalThis.__sb = {}))['03e7fe6'] = 1;
