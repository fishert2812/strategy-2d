// otzyv.js — «Как тебе игра?» на итоге боя (АРИЗ design/otkrytyj_test/ariz_otzyv.md). Пять искр в пустой полосе под кнопками итога: рядом с дорогой к следующему бою, не на ней.
// Коснулся искры — оценка ушла сразу, итог остаётся на месте; «Написать» открывает лист для слов, вторым письмом. Ответил — больше не спрашиваем; не ответил за K.pokazov итогов — тоже.
// o: { K — neon.json → otzyv, yaz, hran, boev() — сколько боёв доиграно на этом телефоне, itog() — открыт ли итог, poslat({ ocenka, slova }), ton(n) }
const KL = 'neon_otzyv', el = (t, k, p, txt) => { const e = document.createElement(t); e.className = k; if (txt) e.textContent = txt; p.append(e); return e; };
export const nado = (K, m, boev) => !!K && K.vkl && !m.o && (m.n | 0) < K.pokazov && boev >= K.posle_boev; // пора ли спрашивать
const STIL = `.otz{box-sizing:content-box;padding-bottom:env(safe-area-inset-bottom);position:fixed;left:0;right:0;z-index:72;height:44px;display:flex;align-items:center;justify-content:center;font:500 15px/20px Inter,system-ui,sans-serif;color:#d3ddf2;opacity:0;transition:opacity .4s}.otz.on{opacity:1}
.otz span{margin-right:6px;white-space:nowrap}.otz button,.otl button{font:inherit;border:0;background:none;color:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.otz .is,.otl .is{display:flex}.is button{width:44px;height:44px;padding:0;font-size:24px;line-height:44px;color:#93a4cc}.is button.on{color:#ffd98a;text-shadow:0 0 14px rgba(255,200,110,.8)}
.otz.on .is.zov button{animation:otz .9s ease-out calc(.3s + var(--n)*.09s) 1}@keyframes otz{40%{color:#ffe2a6;text-shadow:0 0 16px rgba(255,200,110,.9);transform:scale(1.2)}}@media(prefers-reduced-motion:reduce){.otz.on .is.zov button{animation:none}}
.otz .nap{height:44px;padding:0 14px;margin-right:6px;border-radius:22px;border:4px solid transparent;background:#1f2a55 padding-box;color:#ffe2a6;font-weight:700;white-space:nowrap}
.otl{position:fixed;inset:0;z-index:73;background:rgba(3,5,14,.62);font:500 17px/24px Inter,system-ui,sans-serif;color:#eaf2ff;text-align:center;overflow:auto}
.otl>div{box-sizing:border-box;min-height:300px;display:flex;flex-direction:column;align-items:center;gap:14px;padding:calc(env(safe-area-inset-top) + 24px) 24px 14px;border-radius:0 0 28px 28px;background:#0c1229;box-shadow:0 12px 40px rgba(0,0,0,.6)}
.otl b{font-size:22px;line-height:28px;font-weight:700}.otl textarea{width:100%;max-width:392px;height:112px;box-sizing:border-box;padding:14px 16px;border:0;border-radius:18px;background:#1a2247;color:#fff;font:inherit;resize:none;outline:none}.otl textarea::placeholder{color:#93a1c4}
.otl button.gl{width:100%;max-width:392px;min-height:54px;border-radius:27px;background:linear-gradient(#fff1d6,#ffcf8a);color:#2b1030;font-weight:700;font-size:19px}.otl button.gl:disabled{background:#1a2247;color:#7f8db3}.otl button.bez{min-height:48px;padding:0 24px;color:#aebbd6}`;
export function sozdat(o) {
  const K = o.K, T = K[o.yaz] || K.ru, pam = () => o.hran(KL) || {}; let P = null, L = null, t0 = 0, zakryt = false, ocenka = 0;
  { const s = document.createElement('style'); s.textContent = STIL; document.head.append(s); }
  const ubrat = () => { if (P) P.remove(); P = null; }, konec = () => { if (L) L.remove(); L = null; };
  // Полоска стоит в пустоте под последней кнопкой итога; панель Safari меняет высоту окна — ставим заново. Нет места — не показываем: на кнопки не ложимся
  function mesto() { const kn = [...document.querySelectorAll('.dv.it .sl .kn')].pop(), niz = kn ? kn.getBoundingClientRect().bottom : 1e9, m = innerHeight - niz; if (P) { P.style.visibility = m < 46 ? 'hidden' : ''; P.style.top = niz + Math.max(1, Math.min(12, (m - (parseFloat(getComputedStyle(P).paddingBottom) || 0) - 44) / 2)) + 'px'; } return m >= 46; }
  function polosa() { if (!mesto()) return; ocenka = 0; P = el('div', 'otz', document.body); el('span', '', P, T.vopros); const r = el('div', 'is zov', P);
    for (const n of [1, 2, 3, 4, 5]) { const b = el('button', '', r, '✦'); b.style.setProperty('--n', n); b.setAttribute('aria-label', `${n} / 5`); b.onclick = () => ocenit(n); }
    mesto(); void P.offsetWidth; P.classList.add('on'); o.hran(KL, { n: (pam().n | 0) + 1 }); }
  function ocenit(n) { if (n === ocenka) return; const pervyj = !ocenka; ocenka = n; o.hran(KL, { ...pam(), o: n }); o.poslat({ ocenka, slova: '' }); o.ton(n); P.lastChild.className = 'is'; [...P.lastChild.children].forEach((b, i) => b.classList.toggle('on', i < n));
    if (pervyj) { P.firstChild.remove(); const w = document.createElement('button'); w.className = 'nap'; w.textContent = T.napisat; w.onclick = list; P.prepend(w); } }
  function list() { ubrat(); L = el('div', 'otl', document.body); const f = el('div', '', L); el('b', '', f, ocenka <= 3 ? T.malo : T.mnogo); const t = el('textarea', '', f); t.maxLength = K.znakov; t.placeholder = T.pole;
    const g = el('button', 'gl', f, T.otpravit), z = el('button', 'bez', f, T.dalshe); g.disabled = true; t.oninput = () => { g.disabled = !t.value.trim(); }; z.onclick = konec; L.onclick = e => { if (e.target === L && !t.value.trim()) konec(); };
    g.onclick = e => { e.stopPropagation(); /* иначе это же касание дойдёт до листа и закроет «Спасибо» */ o.poslat({ ocenka, slova: t.value.trim() }); f.replaceChildren(); el('b', '', f, T.spasibo); f.style.justifyContent = 'center'; L.onclick = konec; setTimeout(konec, 1400); }; }
  addEventListener('resize', () => { if (P) mesto(); });
  setInterval(() => { if (!o.itog()) { t0 = 0; zakryt = false; ubrat(); konec(); /* итог ушёл (друг позвал, начался бой) — лист уходит с ним, иначе он ловит касания поля */ return; } if (!t0) t0 = performance.now(); if (P || L || zakryt || performance.now() - t0 < K.cherez_s * 1000) return; zakryt = true; /* один раз на итог */ if (nado(K, pam(), o.boev())) polosa(); }, 200);
  return { otkryt: () => !!P || !!L };
}
;(globalThis.__sb || (globalThis.__sb = {}))['dff3a34'] = 1;
