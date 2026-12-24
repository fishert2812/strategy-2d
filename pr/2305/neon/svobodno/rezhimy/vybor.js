// Окно «Во что играем»: список готовых режимов (spisok.json, gotov: true) и запуск. vse — показать и сырые (страница проб). Дом зовёт otkryt({ yaz, konec }).
import { nachat } from './rezhim.js?b=4a330da';
const el = (t, k, p, txt) => { const e = document.createElement(t); if (k) e.className = k; if (txt) e.textContent = txt; p.append(e); return e; };
export async function otkryt({ yaz = 'ru', konec = () => {}, vse = false, srazu = null, seed = 0 } = {}) {
  const { rezhimy } = await (await fetch(new URL('spisok.json?b=4a330da', import.meta.url))).json(), en = yaz === 'en'; if (!document.querySelector('link[data-rz]')) { const l = el('link', '', document.head); l.rel = 'stylesheet'; l.dataset.rz = '1'; l.href = new URL('rezhim.css?b=4a330da', import.meta.url); await new Promise(o => { l.onload = l.onerror = o; }); }
  const w = el('div', 'rz rz-vybor', document.body), igrat = async k => { w.classList.add('skryt'); window.rz = await nachat(k, { yaz, seed, konec: () => { window.rz = null; w.classList.remove('skryt'); rek(); } }); };
  if (!vse) { const x = el('button', 'rz-vyh', w); x.setAttribute('aria-label', en ? 'Close' : 'Закрыть'); x.onclick = () => { w.remove(); konec(); }; }
  const m = el('main', '', w), luch = [], rek = () => { let o = {}; try { o = JSON.parse(localStorage.getItem('neon_rezhimy')) || {}; } catch {} for (const [k, e] of luch) { const v = o[k] && o[k].luchshee; e.textContent = v == null ? '' : (en ? 'Best: ' : 'Лучшее: ') + (k === 'zagovor' ? Math.ceil(v / 2) + (en ? ' moves' : ' ход.') : v.toFixed(1) + (en ? ' s' : ' с')); } };
  el('h1', '', m, en ? 'More games' : 'Другие игры'); for (const r of rezhimy.filter(r => vse || r.gotov)) { const b = el('button', r.sravnenie ? 'sr' : 'r-' + r.k, m), t = en ? r.en : r; el('b', '', b, t.imya); el('span', '', b, t.sut); luch.push([r.k, el('i', '', b)]); b.onclick = () => igrat(r.k); } rek();
  if (srazu && rezhimy.some(r => r.k === srazu)) await igrat(srazu); }
;(globalThis.__sb || (globalThis.__sb = {}))['4a330da'] = 1;
