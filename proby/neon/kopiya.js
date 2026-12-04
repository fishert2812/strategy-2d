// Ш0 «Прогресс не пропадает» (план до выпуска, раздел 4а; критика 04.12, PR 730).
// Safari стирает память сайта, который 7 дней не открывали и не поставили на экран «Домой». Поэтому:
// 1) просим браузер не стирать память; 2) после узла 3 зовём поставить игру на экран;
// 3) после каждой партии кладём копию прогресса в тот же ящик, что у друзей, под тайным кодом (сервер не нужен);
// код и ссылка-перенос возвращают прогресс на новом телефоне или в игре с экрана «Домой». Числа — neon.json (kopiya).
import { svyaz, vkladki } from './svyaz.js';

const ABC = 'abcdefghjkmnpqrstuvwxyz23456789'; // без похожих букв и цифр: код читают глазами
export const novyjKod = (r = crypto.getRandomValues(new Uint8Array(12))) => [...r].map(x => ABC[x % ABC.length]).join('');
export const chistyj = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
export const krasivo = k => chistyj(k).toUpperCase().match(/.{1,4}/g).join('-');
export function snimok(ls, klyuchi) { const o = {}; for (const k of klyuchi) { const v = ls.getItem(k); if (v != null) o[k] = v; } return o; }
export function vernut(ls, klyuchi, o) { let n = 0; for (const k of klyuchi) if (typeof o[k] === 'string') { ls.setItem(k, o[k]); n++; } return n; }
export const pusto = (ls, klyuchi) => klyuchi.every(k => ls.getItem(k) == null);
// звать на экран: игра не стоит на экране, ещё не звали, а игрок уже взял узел после урока
export const zvatNaEkran = (K, lest, naEkrane, uzhe) => !!K && !naEkrane && !uzhe && (lest.rekord || 1) > K.na_ekran_posle;

export function sozdatKopiyu(c) { // c: D, Q
  const K = c.D.kopiya, ls = localStorage, svz = c.Q.get('svyaz') === 'vkladki' ? vkladki : svyaz, tr = k => 's2d-neon/k/' + k;
  let kod = ls.getItem('neon_kopiya'); if (!kod) { kod = novyjKod(); try { ls.setItem('neon_kopiya', kod); } catch (_) {} }
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (_) {}
  const zhdat = K ? K.zhdat_s * 1000 : 6000;
  function sohranit() { // копия в ящик с хранением: новый слушатель трубки получит последнюю
    if (!K || c.Q.get('bot')) return; let s = null; const pis = { t: Date.now(), v: c.D.versiya, d: snimok(ls, K.klyuchi) };
    s = svz(c.D.onlajn.brokery[0], tr(kod) + '/x', tr(kod), () => {}, st => { if (st === 'svyaz' && s) { s.poslat(pis, tr(kod), true); setTimeout(() => s.zakryt(), 1500); } });
    setTimeout(() => s.zakryt(), zhdat);
  }
  function zabrat(vvod, gotovo) { // gotovo('ok' | 'kod' — код не тот | 'net' — копии нет или нет сети)
    const k = chistyj(vvod); if (k.length !== 12) return gotovo('kod'); let bylo = false, s = null;
    s = svz(c.D.onlajn.brokery[0], tr(k), tr(k), m => { if (bylo || !m || !m.d) return; bylo = true; s.zakryt(); vernut(ls, K.klyuchi, m.d); kod = k; ls.setItem('neon_kopiya', k); gotovo('ok'); }, () => {});
    setTimeout(() => { if (!bylo) { bylo = true; s.zakryt(); gotovo('net'); } }, zhdat);
  }
  const naEkrane = () => navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  let android = null; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); android = e; }); // Android: своя кнопка «Поставить»
  return {
    kod: () => kod, sohranit, zabrat, naEkrane, pusto: () => pusto(ls, K.pusto_po), // свои ключи игра пишет при запуске (номер для друзей, трофеи), пустоту видно по узлам и звёздам
    ssylka: () => location.origin + location.pathname + '?kopiya=' + kod,
    zvat: lest => zvatNaEkran(K, lest, naEkrane(), ls.getItem('neon_naekran') === '1'),
    pozzhe() { try { ls.setItem('neon_naekran', '1'); } catch (_) {} },
    async postavit() { if (!android) return false; android.prompt(); try { await android.userChoice; } catch (_) {} android = null; this.pozzhe(); return true; },
    mozhnoPostavit: () => !!android,
    priglashenie: kn => `<div class="naekran"><p>📲 Поставь игру на экран «Домой», чтобы прогресс не пропал</p>`
      + (android ? '' : '<p class="tih">⬆ Поделиться → На экран «Домой»</p>') + '<div class="ryad">' + (android ? kn('naekran_da', 'Поставить', true) + kn('naekran_net', 'Позже') : kn('naekran_net', 'Понятно')) + '</div></div>',
    // игра с экрана «Домой» на iPhone живёт отдельно от Safari: на пустой зовём забрать прогресс по коду
    zvatVernut: lest => !!K && naEkrane() && (lest.rekord || 1) === 1 && ls.getItem('neon_vernut') !== '1',
    neVernut() { try { ls.setItem('neon_vernut', '1'); } catch (_) {} },
    vernutPlashka: kn => `<div class="naekran"><p>📲 Играл в Safari?</p><p class="tih">Возьми там код: Настройки → Перенос прогресса</p><div class="ryad">` + kn('kopiya', 'Ввести код', true) + kn('vernut_net', 'Нет') + '</div></div>',
    okno: kn => '<h1>Перенос прогресса</h1>'
      + `<div class="kblok"><p>Твой код</p><b class="kodp">${krasivo(kod)}</b>` + kn('kop_kopir', 'Скопировать') + kn('kop_ssylka', 'Отправить ссылку себе') + '</div>'
      + '<div class="kblok"><p>Есть код с другого телефона или из Safari?</p><input id="kopkod" autocomplete="off" autocapitalize="characters" placeholder="Введи код">' + kn('kop_vvod', 'Забрать прогресс') + '<p id="kopsost"></p></div>' + kn('kop_nazad', 'Назад', true),
  };
}
