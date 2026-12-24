// Запись в страницу только при перемене (АРИЗ design/neon_nagrev/ariz_rovno_2412.md). Подписи боя ставились каждый кадр: тот же текст и тот же стиль
// писались заново, а размер подписи читался сразу после записи — браузер раскладывал страницу до четырёх раз за кадр (замер 24.12: половина времени кадра).
// Память лежит на самом узле (e.str_): узел пересоздали — память пустая. Писать в узел мимо этих помощников то же свойство нельзя: память отстанет.
// Размер помнится, пока не сменились текст, кегль, жирность или класс; догрузился шрифт или сменился размер окна — забыт у всех (pokolenie).
// Спрятанная (display:none) или снятая со страницы подпись размера не имеет: razm отдаёт 0, как отдавал offsetWidth, и игра берёт свои запасные числа.
let pokolenie = 0; const SHIRINA = { fontSize: 1, fontWeight: 1 }, pam = e => e.str_ || (e.str_ = { s: {} });
export const zabytRazmery = () => { pokolenie++; };
export function tekst(e, t) { const p = pam(e); t = String(t); if (p.t === t) return false; p.t = t; p.r = null; e.textContent = t; return true; }
export function html(e, h) { const p = pam(e); h = '\u0001' + h; if (p.t === h) return false; p.t = h; p.r = null; e.innerHTML = h.slice(1); return true; } /* метка \u0001: память текста и разметки одна, но «5» текстом и «5» разметкой — разные записи */
export function stil(e, k, v) { const p = pam(e); v = String(v); if (p.s[k] === v) return false; p.s[k] = v; if (SHIRINA[k]) p.r = null; e.style[k] = v; return true; }
export function klass(e, c) { if (e.className === c) return false; e.className = c; pam(e).r = null; return true; }
export const sbros = e => { pam(e).r = null; }; /* узел поменяли мимо помощников (classList, вложенная разметка): размер перечитать */
export function razm(e) { if (!e.nodeType) return [e.offsetWidth, e.offsetHeight]; /* не узел, а готовый размер («+1» с запасом на подъём) */ const p = pam(e); if (p.s.display === 'none' || !e.isConnected) return [0, 0]; if (p.r && p.r[2] === pokolenie) return p.r; const w = e.offsetWidth, h = e.offsetHeight; if (w > 0 && h > 0) p.r = [w, h, pokolenie]; return [w, h]; }
if (typeof document !== 'undefined') { if (document.fonts) { document.fonts.ready.then(zabytRazmery); document.fonts.addEventListener('loadingdone', zabytRazmery); } for (const s of ['resize', 'orientationchange']) addEventListener(s, zabytRazmery); }
;(globalThis.__sb || (globalThis.__sb = {}))['6992678'] = 1;
