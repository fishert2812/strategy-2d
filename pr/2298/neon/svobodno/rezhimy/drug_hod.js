// «Заговор» на двух телефонах: счёт ходов и письма. Без экрана и без сети: сеть даёт poslat(письмо) и отдаёт чужие письма в pismo().
// Каждый телефон считает себя стороной 1 и видит себя внизу. Письмо всегда в виде того, кто пишет; получивший поворачивает его зеркалом.
// Ход несёт поле после хода (posle), поэтому поля двух телефонов не расходятся: больше номер хода — прав.
// Письма: { t: 'hod', n, h, posle, za } — ход номер n (h: { id, a? } | { mimo }; за друга — za); { t: 'dai', n } — «у меня ход n, что нового?»; { t: 'sdal' }.
// Разбор — design/rezhimy_2212/ariz_zagovor_vdvoem_2312.md. Проверка — test_svob_zagovor_vdvoem.mjs
const chuzhoj = v => v ? 3 - v : 0;
export const zerkaloHoda = h => !h || h.mimo ? h : { id: h.id ^ 1, ...(h.a == null ? {} : { a: h.a + Math.PI }) };
export function zerkalo(p) { const pl = []; p.pl.forEach(d => { pl[d.id ^ 1] = { ...d, id: d.id ^ 1, x: -d.x, y: -d.y, a: d.a + Math.PI, vlad: chuzhoj(d.vlad) }; }); return { pl, hod: p.hod, chej: 3 - p.chej, itog: chuzhoj(p.itog) }; }
const cel = p => p && Array.isArray(p.pl) && p.pl.length >= 4 && p.pl.length % 2 === 0 && p.pl.every((d, i) => d && d.id === i && [d.x, d.y, d.n, d.a, d.r].every(Number.isFinite) && [0, 1, 2].includes(d.vlad)) && Number.isInteger(p.hod) && [1, 2].includes(p.chej) && [0, 1, 2].includes(p.itog); // битое письмо поля не трогает

export function sozdat({ poslat, snimok, pervyj, molchit = 2 }) { // snimok() — поле сейчас; pervyj — я хожу первым: моё поле и есть поле партии
  let vhod = null, svoj = null, doZa = null, podryad = 0, est = pervyj, sdal = false;
  const slat = p => { try { poslat(p); } catch (e) { console.warn('письмо другу', e); } };
  const vse = () => { const s = snimok(); slat({ t: 'hod', n: s.hod, h: svoj && svoj.n === s.hod ? svoj.h : null, za: !!(svoj && svoj.n === s.hod && svoj.za), posle: s }); };
  // Партия кончилась на одном телефоне, а на другом зря отданный ход повёл её дальше: верен конец. Два разных конца — верен ранний, при равном номере — сделанный ход, а не отданный за друга.
  const ranshe = (q, s) => q.n < s.hod || q.n === s.hod && !!(svoj && svoj.za && svoj.n === s.hod) && !q.za;
  return {
    nachalo: () => { if (est) vse(); else slat({ t: 'dai', n: -1 }); },
    sprosit: () => slat({ t: 'dai', n: est ? snimok().hod : -1 }),
    // Мой ход сделан (или ход отдан за друга: do_ — поле до него).
    sdelan(h, do_ = null) { svoj = { n: snimok().hod, h, za: !!do_ }; doZa = do_; if (do_) podryad++; vse(); },
    pismo(q) { if (!q || typeof q !== 'object') return false; if (q.t === 'sdal') { sdal = true; return true; }
      if (q.t === 'dai') { const s = snimok(); if (est && (s.hod > q.n || s.itog)) vse(); return true; }
      if (q.t !== 'hod' || !cel(q.posle) || q.posle.hod !== q.n) return false; podryad = 0; const s = snimok(), n = s.hod, kon = !!q.posle.itog; if (est && (s.itog ? !kon || !ranshe(q, s) : q.n < n && !kon)) { if (!kon || q.n !== n) vse(); return true; } /* друг отстал или не знает, что партия кончилась, — вот поле */ if (!vhod || q.n >= vhod.n) vhod = q; return true; },
    get sdal() { return sdal; }, get zhdem() { return !!vhod; }, get est() { return est; },
    mozhnoZa: () => est && !vhod && podryad < molchit, get propal() { return podryad >= molchit; },
    // Что делать с письмом: null — ничего; { h, posle, baza? } — показать ход друга (baza — сперва вернуть поле, я зря отдал его ход); { posle } — взять поле целиком.
    vzyat() { const q = vhod; vhod = null; if (!q) return null; const s = snimok(), posle = zerkalo(q.posle), h = zerkaloHoda(q.h); if (!est) { est = true; return { posle }; }
      if (q.n === s.hod && svoj && svoj.za && svoj.n === s.hod && !q.za && h) { const baza = doZa; svoj = doZa = null; return { h, posle, baza }; }
      if (posle.itog && (!s.itog || ranshe(q, s)) && q.n <= s.hod) { svoj = doZa = null; return { posle }; }
      if (q.n <= s.hod || s.itog) return null; svoj = doZa = null; return q.n === s.hod + 1 && s.chej === 2 && h ? { h, posle } : { posle }; } }; }
;(globalThis.__sb || (globalThis.__sb = {}))['b098e3c'] = 1;
