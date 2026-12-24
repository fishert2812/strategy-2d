// Случайный бой (адрес ?karty=1; АРИЗ design/neon_svobodno/karty_sluchaj_2312/ariz_karty_sluchaj_2312.md): карту собирает karty.js, здесь — только игра с ней.
// Поле и есть меню: пока игрок не выстрелил, бой стоит, камни ходят, кнопка у края меняет карту. Первый выстрел — согласие с картой.
// Прогресс похода, звёзды и меру игрока случайный бой не трогает (itog.js → schet: партия с karta не в счёт).
import { sozdat as sozdatKarty, yasnyj, sZamyslom } from './karty.js?b=5f805c9';
import { sozdat as sozdatDalshe } from './dalshe.js?b=5f805c9';
const PAMYAT = 'neon_karty', NACHATA = 'neon_karta_boj', ZHDET = 'neon_sohr_sl'; // NACHATA — карта, которую показали и не доиграли: перезагрузка и «Домой» её не теряют. PAMYAT — последние зёрна этого телефона: новая карта на них не похожа
export function sozdat({ KJ: KJ0, yasno = false, zamysel = false, pushka = false, bezZakonov = false, D, novaya, partiya, S, P, vid, hran, ik, txt, zvuk, zapisatBoj, kopiya = () => {} }) {
  const KJ = zamysel ? sZamyslom(KJ0, pushka) : yasno ? yasnyj(KJ0) : KJ0, K = sozdatKarty(KJ), dalshe = sozdatDalshe({ K, KJ, hran, zapisat: zapisatBoj }); let kn = null, zhdu = null, tochka = null; // tochka — бой открыт точкой на сети: одно поле до ухода домой, кнопки «другая карта» нет
  const pov = zerno => { const k = K.karta(zerno), zak = yasno ? [] : k.zakony /* правила 17 декабря: поле то же, закона нет */, stol = zak.find(z => D.opyty.some(o => o.k === z && o.zakon)) || ''; // закон стола (ветер, ком…) игра берёт как zakon, законы выстрела — галочками zk
    return { semya: zerno % 1e9, stupen: KJ.igra.stupen, uzel: 0, zakon: stol, stol: '', ur: 0, karta: zerno, imyaKarty: k.imya, pole: { doma: k.doma, sv: k.sv, yadro: k.yadro }, zk: zak.filter(z => z !== stol) }; };
  function nachat(zerno = null, sohrS = null) { if (tochka) hran(ZHDET, 0); /* новый бой на этом месте стирает прежний */ if (tochka && zerno == null) zerno = tochka.zerno; if (zerno == null && !zhdu && !partiyaKarty()) { zerno = hran(NACHATA) || null; if (zerno != null && (!K.karta(zerno) || (yasno || zamysel) && !KJ.zapas.boj.includes(zerno))) zerno = null; /* поле ушло из запаса после обновления: берём новое, а не пустой экран */ } const ist = hran(PAMYAT) || []; if (zerno == null) { zerno = K.sleduyushchaya(ist, 'boj', Math.floor(Math.random() * 2 ** 32), { bezZakonov }); /* проба одного закона: карта без своих законов */ hran(PAMYAT, [...ist, zerno].slice(-KJ.dalshe)); }
    novaya(sohrS ? { ...pov(zerno), sohrS } : pov(zerno)); zhdu = S(); if (!zhdu.poslano) zhdu.zhdet = vystrel; if (!tochka) hran(NACHATA, zerno); knopka(); return zerno; }
  const partiyaKarty = () => { const p = partiya(); return p && p.karta != null; };
  const stoit = () => !!(zhdu && zhdu === S() && !zhdu.poslano && !zhdu.itog);
  function knopka() { if (!kn) { kn = document.createElement('button'); kn.id = 'peremeshat'; kn.setAttribute('aria-label', txt('karty.drugaya')); kn.innerHTML = ik('../pauza2/pauza_ik/shuffle'); /* тот же знак, что у «Другое поле» в паузе */ document.body.appendChild(kn);
      kn.addEventListener('click', e => { e.stopPropagation(); if (!stoit()) return; kn.classList.remove('krut'); void kn.offsetWidth; kn.classList.add('krut'); zvuk(); nachat(); }); }
    kn.classList.toggle('on', stoit() && !tochka); }
  // первый выстрел: бой начинается с нуля, а камни остаются там, где их видит палец
  function vystrel() { if (!stoit()) return; const s = S(), t = s.t; delete s.zhdet; if (!t) return; for (const k of s.kamni || []) if (k.R) k.f += k.w * t; for (const q of s.portaly || []) { q.t0 = (q.t0 || 0) + t; q.zt = 0; } /* и дуло портала-пушки; копить силу он начинает с первого выстрела */ s.t = 0; vid(); }
  // Цель в бою без слов: золотая полоска под полосой сил тает ровно до времени, которое надо побить. Нет её — время вышло
  let pol = null; function poloska() { const s = S(), d = !yasno && tochka && tochka.dalshe && s && !s.itog ? stoit() ? 1 : Math.max(0, 1 - s.t / dalshe.cel(tochka.zerno)) : 0; /* до первого выстрела полоска полная: время ещё не идёт */ if (!pol) { if (!d) return; pol = document.createElement('i'); pol.id = 'celb'; document.body.appendChild(pol); } pol.style.display = d ? '' : 'none'; pol.style.transform = `scaleX(${d.toFixed(3)})`; }
  // лучший итог точки: победа остаётся победой, даже если то же поле переиграли и проиграли
  function zapisat(s) { hran(ZHDET, 0); tochka.bylo = { s, t: dalshe.luchshee(tochka.zerno) }; /* лучшее до этого боя: итог спросит его и после записи */ if (tochka.dalshe) tochka.cel = dalshe.itog(tochka.zerno, s); const pobeda = s.itog === 1, t = Math.round(s.t * 10) / 10, q = tochka.itog; if (!q || pobeda && (!q.pobeda || t < q.t)) tochka.itog = { pobeda, t }; if (pobeda) kopiya(); } // победа сразу уходит в копию прогресса
  return {
    otkryt(zerno, konec, iz = false, sohrS = null) { tochka = { zerno, konec, itog: null, dalshe: iz }; nachat(zerno, sohrS); }, // iz — бой после похода: у него есть цель, и победа растит сеть
    dalshe, celBoya: () => tochka && tochka.cel || null, prezhde: () => tochka && tochka.bylo && tochka.bylo.s === S() ? tochka.bylo.t : partiyaKarty() ? dalshe.luchshee(partiya().karta) : null, // лучшее время поля до боя, который идёт или только что кончился
    naTochke: () => !!tochka,
    ujti() { const q = tochka; tochka = null; zhdu = null; poloska(); if (kn) kn.classList.remove('on'); q.konec(q.itog || { pobeda: false, vyhod: true }); },
    K, nachat, stoit, zerno: () => partiyaKarty() ? partiya().karta : null,
    // каждый кадр до первого выстрела: время боя не идёт, но камни кружат — ритм ворот видно до согласия
    kadr(dt) { poloska(); if (zhdu && zhdu.itog) { if (tochka) zapisat(zhdu); else hran(NACHATA, 0); zhdu = null; } const vidna = stoit() && !tochka; if (kn && kn.classList.contains('on') !== vidna) kn.classList.toggle('on', vidna); if (!stoit()) return false; const s = S(); if (!P().veter) s.t += dt; for (const q of s.portaly || []) q.zt = s.t; /* бой ждёт — портал-пушка пуста: прицел не обещает силу, которой не будет */ return true; },
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['5f805c9'] = 1;
