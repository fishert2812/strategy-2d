// Опыты «Неона»: каждая новинка — выключатель. Игра сама включает их в случайных партиях и записывает,
// как быстро игрок жмёт «Ещё партия», темп касаний и бросил ли партию. Сводка показывает, что работает.
export function vybrat(spisok, ruchnye, r) { // ruchnye[k]: 'vkl' | 'vykl' | иначе авто (монетка)
  const vkl = {}; for (const o of spisok) vkl[o.k] = ruchnye[o.k] === 'vkl' ? true : ruchnye[o.k] === 'vykl' ? false : r() < 0.5; return vkl;
}
export function primenit(D, vkl) { // числа партии: выключенный опыт убирает свой раздел
  const P = JSON.parse(JSON.stringify(D));
  if (!vkl.cep) delete P.cep; if (!vkl.kombo) delete P.kombo; if (!vkl.takt) delete P.takt; if (!vkl.rezh && P.rezh) P.rezh.vkl = false;
  return P;
}
const mediana = a => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y); return b.length % 2 ? b[(b.length - 1) / 2] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2; };
// Партия «ушёл»: «Ещё партия» не нажата, а после неё уже была другая запись или прошло больше predel_s.
export function svodka(zhurnal, spisok, seichas, predel_s = 600) {
  const ushel = (z, i) => z.esche == null && (i < zhurnal.length - 1 || seichas - z.kogda > predel_s);
  const schet = zs => { const dopisany = zs.filter(q => q.z.esche != null || ushel(q.z, q.i)); return { n: zs.length, esche: mediana(zs.filter(q => q.z.esche != null).map(q => q.z.esche)), ushel: dopisany.length ? dopisany.filter(q => ushel(q.z, q.i) || q.z.brosil).length / dopisany.length : null, temp: mediana(zs.filter(q => q.z.temp).map(q => q.z.temp)) }; };
  const vse = zhurnal.map((z, i) => ({ z, i }));
  return { vsego: schet(vse), opyty: spisok.map(o => ({ k: o.k, imya: o.imya, s: schet(vse.filter(q => q.z.vkl && q.z.vkl[o.k])), bez: schet(vse.filter(q => q.z.vkl && q.z.vkl[o.k] === false)) })) };
}
