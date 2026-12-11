// Отлов ошибок: «чёрный ящик» телефона. Пишет последние события — ходы, начало и конец партии, связь с другом,
// откаты, расхождения полей, долгие кадры и ошибки скрипта — и хранит их в телефоне, чтобы пережить вылет игры.
// Кнопка «Сообщить об ошибке» собирает отчёт: шапка (версия, телефон, связь), события обоих игроков на общем
// времени, прошлый запуск (если игра вылетела). Отчёт уходит к нам сам (posylka.js); игрок видит только «Спасибо» и «Закрыть».
// Числа — neon.json → otlov: zapisej (сколько событий помнить), proshlyj_min (сколько минут помнить прошлый запуск),
// v_otchet (сколько последних событий в отчёт), drug_s (сколько ждать журнал друга), kadr_ms (кадр дольше — «тормоз»).
const KL = 'neon_otlov';
const vr = ms => { const d = new Date(ms), n = (v, k = 2) => String(v).padStart(k, '0'); return `${n(d.getHours())}:${n(d.getMinutes())}:${n(d.getSeconds())}.${n(d.getMilliseconds(), 3)}`; };

import { tx } from './teksty.js';
export function sozdatOtlov(O, versiya, T = {}) { // T — neon.json → tekst: слова окна отчёта
  let L = [], oshibok = 0, sohrT = 0;
  let proshlyj = null; // события прошлого запуска: если он оборвался недавно — скорее всего это и есть вылет
  try { const p = JSON.parse(localStorage.getItem(KL) || 'null'); if (p && Date.now() - p.t < O.proshlyj_min * 60000 && p.L && p.L.length) proshlyj = p; } catch (_) {}
  const sohr = () => { try { localStorage.setItem(KL, JSON.stringify({ t: Date.now(), v: versiya, L })); } catch (_) {} };
  function z(vid, ...d) { // одно событие: время телефона, вид, подробности
    L.push([Date.now(), vid, d.filter(x => x != null && x !== '').join(' ')]); if (L.length > O.zapisej) L.splice(0, L.length - O.zapisej);
    if (vid === 'ОШИБКА') { oshibok++; sohr(); } else if (Date.now() - sohrT > 3000) { sohrT = Date.now(); sohr(); } }
  window.addEventListener('error', e => z('ОШИБКА', e.message, e.filename ? e.filename.split('/').pop().split('?')[0] + ':' + e.lineno : ''));
  window.addEventListener('unhandledrejection', e => z('ОШИБКА', String(e.reason && (e.reason.stack || e.reason.message) || e.reason).split('\n').slice(0, 2).join(' | ')));
  const ce = console.error; console.error = (...a) => { z('ОШИБКА', 'console:', a.map(String).join(' ').slice(0, 200)); ce.apply(console, a); };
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
  // Окно для игрока: заголовок, одна строка и «Закрыть». Сам текст отчёта игроку не показываем — его читаем мы.
  // ushel — отчёт ушёл к нам сам (posylka.js); не ушёл — одна кнопка «Скопировать отчёт». Подложка непрозрачная.
  function okno(ushel, t, snimok) {
    const st = document.getElementById('otlovtekst'); if (st) st.remove();
    const e = document.createElement('div'); e.id = 'otlovtekst'; e.style.cssText = 'position:fixed;inset:0;z-index:60;background:#070818;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:calc(env(safe-area-inset-top) + 24px) 28px calc(env(safe-area-inset-bottom) + 24px);box-sizing:border-box;color:#f4f6ff;text-align:center';
    const kn = 'width:min(270px,100%);min-height:52px;border-radius:14px;font:inherit;font-size:17px;font-weight:600;color:#f4f6ff;';
    e.innerHTML = `<h1 style="margin:0;font-size:24px;line-height:1.2">${tx(T, 'nastr.bag')}</h1><p style="margin:0 0 10px;font-size:17px;line-height:1.4;color:rgba(235,240,255,0.78);max-width:300px">${tx(T, ushel ? 'otchet.spasibo' : 'otchet.ne_ushel')}</p>`
      + (ushel ? '' : `<button data-o="kop" style="${kn}border:0;background:#0a8fb0">${tx(T, 'otchet.kopirovat')}</button>`) + `<button data-o="zakr" style="${kn}${ushel ? 'border:0;background:#0a8fb0' : 'border:0;background:rgba(255,255,255,0.08);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,0.16)'}">${tx(T, 'otchet.zakryt')}</button>`;
    e.querySelector('[data-o="zakr"]').onclick = () => e.remove();
    const k = e.querySelector('[data-o="kop"]'); if (k) k.onclick = async () => { const r = await otdat(t, snimok); if (r !== 'otmena') k.textContent = tx(T, r === 'net' ? 'otchet.ne_skopirovan' : 'otchet.skopirovan'); };
    document.body.appendChild(e); return e; }
  return { z, kadr, tekst, otdat, okno, spisok: () => L, oshibok: () => oshibok };
}
