// polya_dvoih.js — какие поля достаются двоим (описание игры, 02_vdvoem.md, «Какие три поля»): случайные карты karty.js без законов, сыгранные сегодня не повторяются.
// Поле едет другу ключом «sl:<версия карт>:<зерно>»: каждый телефон строит его сам. Именные поля polya_vdvoem.json остались для адреса ?polya=<ключ> (пробы и тесты).
// c: { KARTY, v — версия карт, imennye(), sluchaj() → целое, adres — ключ из адреса или '' }
const VESHCH = { pusto: 'открыто', klad: 'клад', dva: 'клад', pushka: 'пушка', mayak: 'кольцо', orekh: 'кольцо', turniket: 'вихрь', vihri: 'вихрь', skala: 'стена' };
export const veshch = k => k.sv.portaly.length ? 'порталы' : VESHCH[k.lico.s] || k.lico.s; // главная вещь поля: по ней тройку не спутать
const pregrada = k => k.sv.kamni.length > 0, otkryto = k => !pregrada(k) && !k.sv.portaly.length;
export function sozdat(c) {
  const zerno = k => { const q = /^sl:(\d+):(\d{1,10})$/.exec(k || ''); return q && +q[1] === c.v ? +q[2] : null; }, klyuch = z => `sl:${c.v}:${z}`, spisok = a => a.map(zerno).filter(z => z != null);
  const vzyat = (ist, mozhno) => c.KARTY.sleduyushchaya(ist, 'boj', c.sluchaj(), { bezZakonov: true, mozhno });
  return {
    najti(k) { const z = zerno(k), o = z != null && c.KARTY.karta(z, 'boj'); return o ? (o.zakony.length ? null : { k, imya: o.imya.ru, doma: o.doma, sv: o.sv, yadro: o.yadro || 0 }) : c.imennye().find(p => p.k === k) || null; },
    novoe(sygrannye, ne) { if (c.adres) return c.adres; const s = spisok(sygrannye), n = zerno(ne); let z = vzyat(n == null ? s : [...s, n], null); if (z == null) z = vzyat(s.slice(-10), null); return klyuch(z); }, // запас кончился — снова весь, кроме десяти последних
    troe(sygrannye, levo = null) { // levo — поле, где он только что проиграл: стоит слева, рядом два новых
      if (c.adres) return [c.adres, c.adres, c.adres]; const ist = spisok(sygrannye), o = [], v = new Set();
      for (const usl of levo ? [otkryto, pregrada] : [otkryto, pregrada, () => true]) { const da = k => usl(k) && !v.has(veshch(k)), z = vzyat([...ist, ...o], da) ?? vzyat([...ist.slice(-10), ...o], da) ?? vzyat(o, null); o.push(z); v.add(veshch(c.KARTY.karta(z, 'boj'))); }
      const n = c.sluchaj() % o.length, r = [...o.slice(n), ...o.slice(0, n)].map(klyuch); return levo ? [levo, ...r] : r; },
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['e26c140'] = 1;
