// Ш0 «Прогресс не пропадает» (план до выпуска, раздел 4а; критика 04.12, PR 730).
// Safari стирает память сайта, который 7 дней не открывали и не поставили на экран «Домой». Поэтому:
// 1) просим браузер не стирать память; 2) после узла 3 зовём поставить игру на экран;
// 3) после каждой партии кладём копию прогресса в тот же ящик, что у друзей, под тайным кодом (сервер не нужен);
// код и ссылка-перенос возвращают прогресс на новом телефоне или в игре с экрана «Домой». Числа — neon.json (kopiya).
import { svyaz, vkladki } from './svyaz.js?b=7adc6de';
import { tx } from './teksty.js?b=7adc6de';
import { osnova } from './ssylki.js?b=7adc6de';
import { BLOKOV, UROVNEJ } from './blok.js?b=7adc6de';

const ABC = 'abcdefghjkmnpqrstuvwxyz23456789'; // без похожих букв и цифр: код читают глазами
export const novyjKod = (r = crypto.getRandomValues(new Uint8Array(12))) => [...r].map(x => ABC[x % ABC.length]).join('');
export const chistyj = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
export const krasivo = k => chistyj(k).toUpperCase().match(/.{1,4}/g).join('-');
export function snimok(ls, klyuchi) { const o = {}; for (const k of klyuchi) { const v = ls.getItem(k); if (v != null) o[k] = v; } return o; }
// Копия приходит по чужой ссылке, поэтому из неё берём только данные: текст без знаков разметки, место в походе — только целыми числами в его границах.
const tekst = s => s.replace(/</g, '‹').replace(/>/g, '›').replace(/["'`]/g, '’');
const chisto = v => typeof v === 'string' ? tekst(v) : Array.isArray(v) ? v.map(chisto) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [tekst(k), chisto(x)])) : v;
const GRAN = { blok: [1, BLOKOV + 1], uroven: [0, UROVNEJ - 1], boss: [0, 5], faza: [0, 1] };
const mestoVerno = b => !!b && typeof b === 'object' && 'blok' in b && 'uroven' in b && Object.entries(GRAN).every(([k, [ot, d]]) => !(k in b) || Number.isInteger(b[k]) && b[k] >= ot && b[k] <= d);
const schetchiki = b => Object.fromEntries(Object.entries(b).filter(([k, v]) => k in GRAN || Number.isInteger(v)).concat(['proigr', 'vBloke'].filter(k => !Number.isInteger(b[k])).map(k => [k, 0]))); // негодный счётчик — ноль, само место не теряем
export function godno(k, s) { // строка для памяти телефона или null: такого не берём
  let v; try { v = JSON.parse(s); } catch (_) { return tekst(s); }
  if (k === 'neon_blok') { if (!mestoVerno(v)) return null; v = schetchiki(v); }
  return JSON.stringify(chisto(v));
}
export function vernut(ls, klyuchi, o) { let n = 0; for (const k of klyuchi) if (typeof o[k] === 'string') { const v = godno(k, o[k]); if (v != null) { ls.setItem(k, v); n++; } } return n; }
export const pusto = (ls, klyuchi) => klyuchi.every(k => ls.getItem(k) == null);
// звать на экран: игра не стоит на экране, ещё не звали, а игрок уже взял узел после урока
export const zvatNaEkran = (K, lest, naEkrane, uzhe) => !!K && !naEkrane && !uzhe && (lest.rekord || 1) > K.na_ekran_posle;

export function sozdatKopiyu(c) { // c: D, Q
  const K = c.D.kopiya, TX = k => tx(c.D.tekst, 'kop.' + k), ls = localStorage, svz = c.Q.get('svyaz') === 'vkladki' ? vkladki : svyaz, tr = k => 's2d-neon/k/' + k;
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
    ssylka: () => osnova(c.D.ssylki) + '?kopiya=' + kod,
    zvat: lest => !window.Capacitor && zvatNaEkran(K, lest, naEkrane(), ls.getItem('neon_naekran') === '1'),
    pozzhe() { try { ls.setItem('neon_naekran', '1'); } catch (_) {} },
    async postavit() { if (!android) return false; android.prompt(); try { await android.userChoice; } catch (_) {} android = null; this.pozzhe(); return true; },
    mozhnoPostavit: () => !!android,
    priglashenie: kn => `<div class="naekran"><p>${TX('postav')}</p>`
      + (android ? '' : `<p class="tih">${TX('kak')}</p>`) + '<div class="ryad">' + (android ? kn('naekran_da', TX('postavit'), true) + kn('naekran_net', TX('pozzhe')) : kn('naekran_net', TX('ponyatno'))) + '</div></div>',
    // игра с экрана «Домой» на iPhone живёт отдельно от Safari: на пустой зовём забрать прогресс по коду
    zvatVernut: lest => !!K && naEkrane() && (lest.rekord || 1) === 1 && ls.getItem('neon_vernut') !== '1',
    neVernut() { try { ls.setItem('neon_vernut', '1'); } catch (_) {} },
    vernutPlashka: kn => `<div class="naekran"><p>${TX('safari')}</p><p class="tih">${TX('vozmi')}</p><div class="ryad">` + kn('kopiya', TX('vvesti'), true) + kn('vernut_net', TX('net_kn')) + '</div></div>',
    okno: kn => `<h1>${TX('zagolovok')}</h1>`
      + `<div class="kblok"><p>${TX('tvoj_kod')}</p><b class="kodp">${krasivo(kod)}</b>` + kn('kop_kopir', TX('skopirovat')) + kn('kop_ssylka', TX('ssylku_sebe')) + '</div>'
      + `<div class="kblok"><p>${TX('est_kod')}</p><input id="kopkod" autocomplete="off" autocapitalize="characters" placeholder="${TX('vvedi')}">` + kn('kop_vvod', TX('zabrat')) + '<p id="kopsost"></p></div>' + kn('kop_nazad', TX('nazad'), true),
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['7adc6de'] = 1;
