// Касание кнопки меню не пропадает (АРИЗ design/neon_svobodno/ariz_kasanie_2212.md). Палец нажал и отпустил кнопку на месте — кнопка нажата, прислал Safari click или нет.
// 1. Меню перерисовалось под пальцем (догрузилась карта, пришёл друг): старой кнопки нет, click не придёт — сразу нажимаем новую с тем же data-m.
// 2. Кнопка та же, а click не пришёл за ZHDAT_MS (симулятор iPhone 22.12: «Играть» молчала, ошибок нет) — нажимаем сами.
// Одно касание — одно нажатие: запоздалый click браузера гасим, пока палец не коснулся снова.
const SDVIG = 12, DERZHAT_MS = 700, ZHDAT_MS = 250, GASIT_MS = 1000; // палец ушёл дальше или держал дольше — это не касание кнопки; сколько ждём click; сколько гасим запоздалый
export function berechKasanie(M, okno = window) { let z = null, gasit = 0, zhdem = 0;
  const knopka = e => { const b = e && e.closest && M.contains(e) ? e.closest('button[data-m]') : null; return b && !b.dataset.derzhi ? b : null; }, /* data-derzhi (pauza.js) — кнопка на удержание: касание её не нажимает, и мы не нажимаем */
    nazhat = b => { b.click(); gasit = performance.now() + GASIT_MS; };
  const otpustil = e => { const n = z; if (!n) return; const t = e.changedTouches ? e.changedTouches[0] : e; z = null; if (!t || Math.hypot(t.clientX - n.x, t.clientY - n.y) > SDVIG) return;
    if (n.b.isConnected) { if (performance.now() - n.t0 < DERZHAT_MS) zhdem = setTimeout(() => { zhdem = 0; if (n.b.isConnected && !n.b.disabled && M.classList.contains('on')) nazhat(n.b); }, ZHDAT_MS); return; }
    const b = knopka(M.ownerDocument.elementFromPoint(t.clientX, t.clientY)); if (b && b.dataset.m === n.b.dataset.m && !b.disabled) nazhat(b); };
  M.addEventListener('pointerdown', e => { const b = e.isPrimary ? knopka(e.target) : null; z = b && { b, x: e.clientX, y: e.clientY, t0: performance.now() }; if (b) b.addEventListener('touchend', otpustil, { once: true }); /* Safari на iPhone шлёт touchend снятой с экрана кнопке, а не странице */ }, true);
  okno.addEventListener('pointerdown', () => { gasit = 0; clearTimeout(zhdem); zhdem = 0; }, true);
  okno.addEventListener('pointermove', e => { if (z && e.isPrimary && Math.hypot(e.clientX - z.x, e.clientY - z.y) > SDVIG) z = null; }, true); // свайп, даже если палец вернулся
  okno.addEventListener('pointerup', otpustil, true); okno.addEventListener('pointercancel', () => { z = null; }, true);
  okno.addEventListener('click', e => { clearTimeout(zhdem); zhdem = 0; if (e.isTrusted && performance.now() < gasit) { e.stopImmediatePropagation(); e.preventDefault(); } }, true); }
;(globalThis.__sb || (globalThis.__sb = {}))['d75be55'] = 1;
