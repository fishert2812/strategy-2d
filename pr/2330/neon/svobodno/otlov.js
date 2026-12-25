// Отлов ошибок: «чёрный ящик» телефона. Пишет последние события — ходы, начало и конец партии, связь с другом,
// откаты, расхождения полей, долгие кадры и ошибки скрипта — и хранит их в телефоне, чтобы пережить вылет игры.
// Кнопка «Сообщить об ошибке» собирает отчёт: шапка (версия, телефон, связь), события обоих игроков на общем
// времени, прошлый запуск (если игра вылетела). Отчёт уходит к нам сам (posylka.js); игрок видит только «Спасибо» и «Закрыть».
// Числа — neon.json → otlov: zapisej (сколько событий помнить), proshlyj_min (сколько минут помнить прошлый запуск),
// v_otchet (сколько последних событий в отчёт), drug_s (сколько ждать журнал друга), kadr_ms (кадр дольше — «тормоз»).
const KL = 'neon_otlov';
const vr = ms => { const d = new Date(ms), n = (v, k = 2) => String(v).padStart(k, '0'); return `${n(d.getHours())}:${n(d.getMinutes())}:${n(d.getSeconds())}.${n(d.getMilliseconds(), 3)}`; };

import { tx } from './teksty.js?b=36ed110';
// Текст ошибки: у объекта без текста (отказ родного плагина приложения: { message, code }) String() даёт «[object Object]», причины не видно.
// Неизвестный объект называем только именами полей: журнал открыт, значения в него не пишем.
export function tekstOsh(x) {
  if (x === null || typeof x !== 'object') return String(x);
  const s = x instanceof Error ? String(x) : [x.name, x.message].filter(Boolean).join(': '), kod = x.code != null && x.code !== '' ? `код ${x.code}` : '';
  return [s, kod].filter(Boolean).join(' · ') || `объект без текста: ${Object.keys(x).slice(0, 8).join(', ') || String(x)}`;
}
// Отказ обещания: в Safari stack идёт без текста ошибки, поэтому текст впереди.
export const tekstOtkaza = r => { const t = tekstOsh(r), st = r && typeof r === 'object' && r.stack ? String(r.stack).split('\n').map(s => s.trim()).filter(s => s && !t.includes(s)) : []; return [t.split('\n')[0], ...st.slice(0, 1)].join(' | '); };
export function sozdatOtlov(O, versiya, T = {}) { // T — neon.json → tekst: слова окна отчёта
  let L = [], oshibok = 0, sohrT = 0;
  let proshlyj = null; // события прошлого запуска: если он оборвался недавно — скорее всего это и есть вылет
  try { const p = JSON.parse(localStorage.getItem(KL) || 'null'); if (p && Date.now() - p.t < O.proshlyj_min * 60000 && p.L && p.L.length) proshlyj = p; } catch (_) {}
  const sohr = () => { try { localStorage.setItem(KL, JSON.stringify({ t: Date.now(), v: versiya, L })); } catch (_) {} };
  function z(vid, ...d) { // одно событие: время телефона, вид, подробности
    L.push([Date.now(), vid, d.filter(x => x != null && x !== '').join(' ')]); if (L.length > O.zapisej) L.splice(0, L.length - O.zapisej);
    if (vid === 'ОШИБКА') { oshibok++; sohr(); } else if (Date.now() - sohrT > 3000) { sohrT = Date.now(); sohr(); } }
  window.addEventListener('error', e => z('ОШИБКА', e.message, e.filename ? e.filename.split('/').pop().split('?')[0] + ':' + e.lineno : ''));
  window.addEventListener('unhandledrejection', e => z('ОШИБКА', tekstOtkaza(e.reason)));
  const ce = console.error; console.error = (...a) => { z('ОШИБКА', 'console:', a.map(tekstOsh).join(' ').slice(0, 200)); ce.apply(console, a); };
  window.addEventListener('pagehide', () => { z('закрыта'); sohr(); });
  let kadrT = 0, dolgih = 0; // время прошлого кадра; после «вернулся» отсчёт заново — свёрнутая игра не тормоз (журнал 09.12: «тормоз 6900 мс» сразу после возврата)
  document.addEventListener('visibilitychange', () => { kadrT = 0; z(document.hidden ? 'свернул' : 'вернулся'); });
  function kadr() { const t = performance.now(); if (kadrT && !document.hidden && t - kadrT > O.kadr_ms) { dolgih++; z('тормоз', Math.round(t - kadrT) + ' мс'); } kadrT = t; } // зовётся каждый кадр
  z('запуск', 'версия ' + versiya, screen.width + '×' + screen.height, navigator.userAgent.replace(/^Mozilla\/5\.0 /, '').slice(0, 120));

  // Отчёт. drug — события друга [[время, вид, текст]] и сдвиг его часов от наших (мс); shapka — строки о партии и связи.
  function tekst(shapka = [], drug = null, zhurnal = '') {
    const sv = drug ? drug.sdvig : 0, vse = L.slice(-O.v_otchet).map(e => [e[0], 'Я', e[1], e[2]]);
    if (drug) for (const e of drug.L.slice(-O.v_otchet)) vse.push([e[0] - sv, 'Д', e[1], e[2]]);
    vse.sort((a, b) => a[0] - b[0]);
    const s = [`Отчёт об ошибке · Неон ${versiya} · ${new Date().toLocaleString('ru-RU')}`, ...shapka, `Ошибок скрипта: ${oshibok}, тормозов кадра: ${dolgih}`,
      drug ? `Журнал друга есть, его часы ${sv >= 0 ? 'впереди' : 'позади'} на ${Math.abs(Math.round(sv))} мс (время ниже общее)` : '',
      '— События' + (drug ? ' (Я — этот телефон, Д — друг)' : '') + ' —', ...vse.map(e => `${vr(e[0])} ${drug ? e[1] + ' ' : ''}${e[2]}${e[3] ? ' ' + e[3] : ''}`)];
    if (proshlyj) s.push(`— Прошлый запуск (Неон ${proshlyj.v}, оборвался в ${vr(proshlyj.t)}) —`, ...proshlyj.L.slice(-40).map(e => `${vr(e[0])} ${e[1]}${e[2] ? ' ' + e[2] : ''}`));
    if (zhurnal) s.push('— Журнал партий —', zhurnal);
    return s.filter(x => x !== '').join('\n');
  }
  // Скопировать отчёт (когда сам он не ушёл): телефон — окно «Поделиться» с файлом и снимком; иначе текст в буфер обмена. Возвращает, что вышло.
  async function otdat(t, snimok) {
    const f = [new File([t], 'neon_otchet.txt', { type: 'text/plain' })];
    if (snimok) try { f.push(new File([await (await fetch(snimok)).blob()], 'neon_ekran.png', { type: 'image/png' })); } catch (_) {}
    try { if (navigator.canShare && navigator.canShare({ files: f })) { await navigator.share({ files: f, title: tx(T, 'otchet.zagolovok') }); return 'podelilsya'; } } catch (e) { if (e && e.name === 'AbortError') return 'otmena'; }
    try { await Promise.race([navigator.clipboard.writeText(t), new Promise((_, n) => setTimeout(n, 2500))]); return 'skopirovano'; } catch (_) { return 'net'; }
  }
  // Окно для игрока: шторка в стиле остальных окон игры (вид — #otlovtekst в index.html): заголовок, одна строка и кнопки. Сам текст отчёта игроку не показываем — его читаем мы.
  // ushel — отчёт ушёл к нам сам (posylka.js); не ушёл — главная кнопка «Скопировать отчёт». Подложка непрозрачная, касание мимо шторки закрывает.
  function okno(ushel, t, snimok) {
    const st = document.getElementById('otlovtekst'); if (st) st.remove();
    const e = document.createElement('div'); e.id = 'otlovtekst';
    e.innerHTML = `<div class="shtorka"><i class="ruchka"></i><h1>${tx(T, 'nastr.bag')}</h1><p class="tih">${tx(T, ushel ? 'otchet.spasibo' : 'otchet.ne_ushel')}</p>`
      + (ushel ? '' : `<button class="gl" data-o="kop">${tx(T, 'otchet.kopirovat')}</button>`) + `<button class="${ushel ? 'gl' : 'vtor'}" data-o="zakr">${tx(T, 'otchet.zakryt')}</button></div>`;
    e.querySelector('[data-o="zakr"]').onclick = () => e.remove(); e.onclick = v => { if (v.target === e) e.remove(); };
    const k = e.querySelector('[data-o="kop"]'); if (k) k.onclick = async () => { const r = await otdat(t, snimok); if (r !== 'otmena') k.textContent = tx(T, r === 'net' ? 'otchet.ne_skopirovan' : 'otchet.skopirovan'); };
    document.body.appendChild(e); return e; }
  return { z, kadr, tekst, otdat, okno, spisok: () => L, oshibok: () => oshibok };
}
;(globalThis.__sb || (globalThis.__sb = {}))['36ed110'] = 1;
