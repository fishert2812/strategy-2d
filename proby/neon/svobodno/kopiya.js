// Прогресс не пропадает (Ш0, план до выпуска, раздел 4а). Safari стирает память сайта, который 7 дней не открывали
// и не поставили на экран «Домой». Поэтому просим браузер не стирать память и зовём поставить игру на экран.
// На другой телефон прогресс едет ссылкой: perenos.js. Старый путь, копия под кодом в общем ящике, убран 23.12. Числа — neon.json (kopiya).
import { tx } from './teksty.js';

// звать на экран: игра не стоит на экране, ещё не звали, а игрок уже взял узел после урока
export const zvatNaEkran = (K, lest, naEkrane, uzhe) => !!K && !naEkrane && !uzhe && (lest.rekord || 1) > K.na_ekran_posle;

export function sozdatKopiyu(c) { // c: D
  const K = c.D.kopiya, TX = k => tx(c.D.tekst, 'kop.' + k), ls = localStorage;
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (_) {}
  const naEkrane = () => navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  let android = null; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); android = e; }); // Android: своя кнопка «Поставить»
  return {
    zvat: lest => !window.Capacitor && zvatNaEkran(K, lest, naEkrane(), ls.getItem('neon_naekran') === '1'),
    pozzhe() { try { ls.setItem('neon_naekran', '1'); } catch (_) {} },
    async postavit() { if (!android) return false; android.prompt(); try { await android.userChoice; } catch (_) {} android = null; this.pozzhe(); return true; },
    priglashenie: kn => `<div class="naekran"><p>${TX('postav')}</p>`
      + (android ? '' : `<p class="tih">${TX('kak')}</p>`) + '<div class="ryad">' + (android ? kn('naekran_da', TX('postavit'), true) + kn('naekran_net', TX('pozzhe')) : kn('naekran_net', TX('ponyatno'))) + '</div></div>',
  };
}
