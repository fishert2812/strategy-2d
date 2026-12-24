// ekran_nastrojki.js — экран «Настройки»: восемь строк на весь экран, «Сбросить прогресс» удержанием без окна, «Написать нам», текст конфиденциальности, список «Как играть» (описание игры, раздел 11_nastrojki).
// Только вид и касания. Хозяин зовёт vid(состояние) при каждой перемене, касания приходят в c.kasanie(что, значение).
// состояние: { zvuk, drozh — включены ли, yazyk: 'Русский', versiya: 195, vers: 'obnovit' | 'obnovlyaem' | 'net_inet' | '' (в приложении справа пусто),
//   sbros: 'mozhno' | 'pusto' (побед нет: тусклая) | 'vernut', dnej — сколько суток ещё можно вернуть, vzyato, zerno — для клетки, которая гаснет под пальцем,
//   predupr: 'pamyat' | 'safari' | null — строка над списком, okno: '' | 'napisat' | 'konf' | 'kak', pismo: '' | 'otpravlyaem' | 'otpravleno' | 'pozzhe' | 'ne_ushlo', tekst — разметка privacy.html, uroki: [{ k, t }] }
// касания: 'nazad', 'zvuk', 'drozh', 'yazyk', 'kak', 'napisat', 'konf', 'versiya', 'sbros' — удержал до конца, 'vernut', 'predupr', 'otpravit' + текст, 'skopirovat', 'urok' + k
import { holst } from './holst_ekranov.js?b=fbb390b';
import { berechKasanie } from './kasanie.js?b=fbb390b';
for (const f of ['ekran_dvoih.css?b=fbb390b', 'ekran_nastrojki.css?b=fbb390b']) if (!document.querySelector(`link[data-ekr="${f}"], link[href*="${f}"]`)) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.ekr = f; l.href = new URL(f + new URL(import.meta.url).search, import.meta.url).href; /* стиль с тем же номером версии, что и модуль: телефон не возьмёт старый из запаса */ document.head.append(l); }
const esc = s => String(s).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[q]), STREL = '<svg width="9" height="15" fill="none" stroke="#93a0b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 2 5 5.5L2 13"/></svg>';
const NAZAD = '<svg width="13" height="22" fill="none" stroke="#c3d0e2" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11 2 2 11l9 9"/></svg>';

// c: { K — ekran_nastrojki.json, yaz, kasanie(что, значение) }
export function sozdat(c) {
  const K = c.K, M = K.mesta, chas = c.chas || (() => performance.now() / 1000), kor = document.createElement('div'); kor.className = 'dv ns'; kor.style.cssText = 'position:fixed;inset:0'; /* высота экрана известна до прихода стилей */ kor.hidden = true; kor.innerHTML = '<div class="sl"></div>'; document.body.append(kor); 
  const sl = kor.firstChild; let X = null, W = 0, H = 0, st = null, bylo = '', kadrT = 0, t0 = 0, svet = 1, cel = 1, skor = 0, zh = null, skop = 0, vidna = 0, nado = 0;
  const T = (k, v = {}) => { const s = (K[st && st.yaz || c.yaz] || K.ru)[k]; return (Array.isArray(s) ? s : [s]).map(q => q.replace(/\{(\w+)\}/g, (_, n) => v[n] ?? '')); }, t1 = (k, v) => T(k, v)[0];
  const m2 = a => a[1] + (a[0] - a[1]) * Math.max(-.35, Math.min(1.15, (H - 667) / 289)), dni = n => T('eshche', { n })[n % 10 === 1 && n % 100 !== 11 ? 0 : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 1 : 2];
  const razmer = () => { if (kor.hidden || W === innerWidth && H === kor.clientHeight) return; W = innerWidth; H = kor.clientHeight; if (X) X.razmer(W, H); bylo = ''; if (st) slova(); };
  const stroka = (k, y, nazv, pravo, o = {}) => `<button class="sr${o.kl ? ' ' + o.kl : ''}" data-k="${k}"${o.n != null ? ` data-n="${esc(o.n)}"` : ''} style="top:${y}px"${o.net ? ' disabled' : ''}><b${o.melko ? ' style="font-size:16px;white-space:normal"' : ''}>${nazv}</b>${pravo}</button>`, per = v => `<i class="per${v ? ' on' : ''}"></i>`, mal = (t, v) => `<small${v ? ' class="v"' : ''}>${t}</small>`;
  const shapka = (zag, dl) => `<button class="nz" data-k="nazad" aria-label="${t1('nazad')}">${NAZAD}</button><h1${dl ? ' class="dl"' : ''}>${zag}</h1>`;
  function slova() { const sh = K.shag, z = K.zazor; sl.style.setProperty('--v', m2(M.verh) + 'px'); let h = '';
    if (st.okno === 'napisat') { const p = st.pismo || '', ne = p === 'ne_ushlo'; h = shapka(t1('napisat')) + `<textarea maxlength="${K.znakov}" placeholder="${t1('chto')}" style="top:${m2(M.pole)}px"></textarea><button class="gl" data-k="otpravit" style="top:${m2(M.otpravit)}px"${p === 'otpravlyaem' ? ' disabled' : ''}>${t1(ne ? 'eshche_raz' : p === 'otpravlyaem' ? 'otpravlyaem' : 'otpravit')}</button><div class="ot" style="top:${m2(M.otvet)}px">${p && p !== 'otpravlyaem' ? t1(p) : ''}</div>` + (ne ? stroka('skopirovat', m2(M.otvet) + 34, t1(chas() - skop < K.s.slova ? 'skopirovano' : 'skopirovat'), '') : ''); }
    else if (st.okno === 'konf') h = shapka(t1('konf'), W < 400 || 1) + `<div class="sp list"><div class="tk">${st.tekst || ''}</div></div>`;
    else if (st.okno === 'kak') h = shapka(t1('kak')) + (st.uroki || []).map((u, i) => stroka('urok', m2(M.spisok) + i * sh, esc(u.t), STREL, { n: u.k, kl: 'ch', melko: 1 })).join('');
    else { const pr = st.predupr, s0 = m2(M.spisok), y1 = s0 + (pr === 'pamyat' ? 62 + z : pr === 'safari' ? 82 + z : 0), y2 = y1 + 3 * sh + z, sb = st.sbros, saf = T('safari'), nizu = y2 + 4 * sh + m2(M.pered_sbrosom), dlin = nizu + sh + 36 > H, sd = dlin ? s0 : 0; /* не помещается — список листается под стоящим заголовком */
      h = shapka(t1('zag')) + `<div class="sp${dlin ? ' dlin' : ''}" style="--s:${s0}px">${dlin ? `<i style="height:${nizu + sh + 36 - s0}px"></i>` : ''}` + (pr === 'pamyat' ? `<button class="pr roz" data-k="predupr" style="top:${s0 - sd}px;height:62px"><b>${t1('pamyat')}</b></button>` : pr === 'safari' ? `<button class="pr" data-k="predupr" style="top:${s0 - sd}px;height:82px"><b>${saf[0]}</b><small>${saf[1]}</small></button>` : '')
        + [['zvuk', y1, t1('zvuk'), per(st.zvuk), { kl: 'ch' }], ['drozh', y1 + sh, t1('drozh'), per(st.drozh), { kl: 'ch' }], ['yazyk', y1 + 2 * sh, t1('yazyk'), mal(esc(st.yazyk || ''))],
        ['kak', y2, t1('kak'), STREL, { kl: 'ch' }], ['napisat', y2 + sh, t1('napisat'), STREL, { kl: 'ch' }], ['konf', y2 + 2 * sh, t1('konf'), STREL, { kl: 'ch' }], ['versiya', y2 + 3 * sh, t1('versiya', { n: st.versiya }), st.vers ? mal(t1(st.vers)) : '', { net: st.vers !== 'obnovit' }],
        sb === 'vernut' ? ['vernut', nizu, t1('vernut'), mal(dni(Math.max(1, st.dnej | 0))), { kl: 'sb vr' }] : ['sbros', nizu, t1('sbros'), mal(t1('uderzhi')), { kl: 'sb', net: sb === 'pusto' }]].map(([k, y, ...q]) => stroka(k, y - sd, ...q)).join('') + '</div>'; }
    if (h === bylo) return; const ta = sl.querySelector('textarea'), tekst = ta ? ta.value : ''; bylo = h; sl.innerHTML = h; const nt = sl.querySelector('textarea'); if (nt && tekst) nt.value = tekst; }
  // моя клетка за строками: пока держишь сброс, свет отступает от концов ветвей к телу; отпустил — вернулся
  function kadr() { kadrT = 0; if (kor.hidden || !st || !X) return; const t = chas(), dt = Math.min(.1, t - t0); t0 = t; svet = Math.max(0, Math.min(1, svet + Math.sign(cel - svet) * Math.min(Math.abs(cel - svet), dt * skor))); vidna = Math.max(0, Math.min(1, vidna + (nado ? dt / .1 : -dt / K.s.pogas)));
    const n = Math.min(80, st.vzyato | 0), r0 = m2(M.telo), a = K.kletka * vidna, ya = { x: vidna > 0 ? W / 2 : -900, y: m2(M.ya_y), r: r0, cvet: K.cvet.ya.map(v => v * a), tiho: a, rost: 1, svet: (.2 + .5 * svet) * a, zerno: 3, niz: 3.4, ogni: { bylo: Math.round(n * svet), stalo: Math.round(n * svet), nov: 9, zerno: st.zerno | 0, shir: W / 2 / r0 - .22, verh: 2.6 }, kraj: [m2(M.verh) + 30, H] };
    if (X.moj(kor, t)) X.G.ris([ya, { ...ya, x: -900, rost: 0, svet: 0, ogni: null }], t); if (!c.stop && (nado || vidna > 0 || svet !== cel)) kadrT = requestAnimationFrame(kadr); }
  const pusk = () => { if (!kadrT && !c.stop) { t0 = chas(); kadrT = requestAnimationFrame(kadr); } }, kletka = da => { nado = da ? 1 : 0; pusk(); };
  const brosit = () => { if (!zh) return; clearTimeout(zh.t); zh.b.classList.remove('zh'); zh = null; cel = 1; skor = 1 / K.s.vernulsya; kletka(false); pusk(); };
  kor.addEventListener('pointerdown', e => { const b = e.target.closest('[data-k="sbros"]'); if (!b || b.disabled || !st) return; b.classList.add('zh'); svet = 1; cel = 0; skor = 1000 / K.derzhat_ms; kletka(true); zh = { b, t: setTimeout(() => { zh = null; kletka(false); c.kasanie('sbros'); }, K.derzhat_ms) }; });
  for (const q of ['pointerup', 'pointercancel']) addEventListener(q, brosit);
  berechKasanie(kor, window, { sel: 'button[data-k]:not([data-k=sbros])', klyuch: 'k', zhiv: () => !kor.hidden }); /* браузер потерял касание — кнопка не молчит (kasanie.js); сброс на удержание — мимо */
  kor.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || !st || b.disabled) return; const k = b.dataset.k; if (k === 'sbros') { b.classList.remove('malo'); void b.offsetWidth; b.classList.add('malo'); return; } /* короткое касание не стирает ничего */
    if (k === 'drozh' && !st.drozh) { b.classList.remove('kach'); void b.offsetWidth; b.classList.add('kach'); } if (k === 'skopirovat') { skop = chas(); setTimeout(() => { bylo = ''; if (st) slova(); }, K.s.slova * 1000 + 50); }
    if (k === 'vernut') { svet = 0; cel = 1; skor = 1 / K.s.zazhegsya; kletka(true); setTimeout(() => kletka(false), K.s.zazhegsya * 1000 + 300); }
    c.kasanie(k, k === 'otpravit' ? (sl.querySelector('textarea') || {}).value || '' : b.dataset.n); });
  addEventListener('resize', razmer);
  return { kor, kadr, otkryt: () => !kor.hidden, sost: () => ({ svet, kletka: vidna }),
    vid(n) { const srazu = kor.hidden; X = holst(); st = n; kor.hidden = false; if (srazu) { if (X) X.otkryt(kor, chas()); W = H = 0; svet = cel = 1; vidna = nado = 0; razmer(); t0 = chas(); kadr(); } else slova(); },
    zakryt() { brosit(); kor.hidden = true; st = null; bylo = ''; cancelAnimationFrame(kadrT); kadrT = 0; } }; }
;(globalThis.__sb || (globalThis.__sb = {}))['fbb390b'] = 1;
