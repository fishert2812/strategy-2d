// Касание кнопки не пропадает, если меню перерисовалось под пальцем (АРИЗ design/neon_svobodno/ariz_kasanie_2212.md).
// Палец нажал кнопку, а в этот миг menu() собрал #menu заново (догрузилась карта, пришёл друг): старой кнопки нет, и браузер не шлёт click.
// 22.12 так пропало первое «Играть» в движке Safari. Здесь: палец отпущен на том же месте, а под ним новая кнопка с тем же data-m — нажимаем её сами.
// Старая кнопка на месте — не вмешиваемся, click пришлёт браузер. Одно касание — одно нажатие: запоздалый click браузера гасим.
const SDVIG = 12, GASIT_MS = 400; // палец ушёл дальше — это не касание кнопки; сколько ждём запоздалый click
export function berechKasanie(M, okno = window) { let z = null, gasit = 0;
  const knopka = e => e && e.closest && M.contains(e) ? e.closest('button[data-m]') : null;
  const otpustil = e => { const n = z; if (!n) return; const t = e.changedTouches ? e.changedTouches[0] : e; z = null; if (n.b.isConnected || !t || Math.hypot(t.clientX - n.x, t.clientY - n.y) > SDVIG) return;
    const b = knopka(M.ownerDocument.elementFromPoint(t.clientX, t.clientY)); if (b && b.dataset.m === n.b.dataset.m && !b.disabled) { b.click(); gasit = performance.now() + GASIT_MS; } };
  M.addEventListener('pointerdown', e => { const b = e.isPrimary ? knopka(e.target) : null; z = b && { b, x: e.clientX, y: e.clientY }; if (b) b.addEventListener('touchend', otpustil, { once: true }); /* Safari на iPhone шлёт touchend снятой с экрана кнопке, а не странице */ }, true);
  okno.addEventListener('pointerup', otpustil, true); okno.addEventListener('pointercancel', () => { z = null; }, true);
  okno.addEventListener('click', e => { if (e.isTrusted && performance.now() < gasit) { e.stopImmediatePropagation(); e.preventDefault(); } }, true); }
