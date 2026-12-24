// Касание кнопки меню не пропадает (АРИЗ design/neon_svobodno/ariz_kasanie_2212.md). Палец нажал и отпустил кнопку на месте — кнопка нажата, прислал Safari click или нет.
// 1. Меню перерисовалось под пальцем (догрузилась карта, пришёл друг): старой кнопки нет, click не придёт — сразу нажимаем новую с тем же data-m.
// 2. Кнопка та же, а click не пришёл за ZHDAT_MS (симулятор iPhone 22.12: «Играть» молчала, ошибок нет) — нажимаем сами.
// 3. iOS сама отменила касание (pointercancel) без сдвига пальца: первый запуск в симуляторе 23.12, дважды, причина не доказана. Прокрутки в этом месте нет (touch-action: none),
//    палец не сдвинулся и держал меньше DERZHAT_MS — значит, это не свайп: нажимаем сами через ZHDAT_MS. Не нажимаем, если пришёл второй палец (щипок) или поверх игры встало окно системы, звонок, другое приложение.
//    neaktivno шлёт приложение (CapacitorView.swift, willResignActive); document.hasFocus() не спрашиваем: в iOS он может быть false и у открытой игры.
// Одно касание — одно нажатие: запоздалый click браузера гасим, пока палец не коснулся снова.
const SDVIG = 12, DERZHAT_MS = 700, ZHDAT_MS = 250, GASIT_MS = 1000; // палец ушёл дальше или держал дольше — это не касание кнопки; сколько ждём click; сколько гасим запоздалый
// o — для экранов без data-m: sel — чьи кнопки бережём, klyuch — имя в dataset, zhiv — экран сейчас открыт
export function berechKasanie(M, okno = window, o = {}) { const SEL = o.sel || 'button[data-m]', KL = o.klyuch || 'm', zhiv = o.zhiv || (() => M.classList.contains('on')); let z = null, gasit = 0, zhdem = 0;
  const knopka = e => { const b = e && e.closest && M.contains(e) ? e.closest(SEL) : null; return b && !b.dataset.derzhi ? b : null; }, /* data-derzhi (pauza.js) — кнопка на удержание: касание её не нажимает, и мы не нажимаем */
    nazhat = b => { b.click(); gasit = performance.now() + GASIT_MS; };
  const bezProkrutki = b => { for (let x = b; x; x = x.parentElement) { const st = okno.getComputedStyle(x); if (/auto|scroll/.test(st.overflowY) && x.scrollHeight > x.clientHeight) return false; /* лист внутри меню едет сам: отмену дала прокрутка */ if (st.touchAction === 'none') return true; if (x === M) return false; } return false; }, naEkrane = () => !M.ownerDocument.hidden, zabyt = () => { z = null; clearTimeout(zhdem); zhdem = 0; };
  const otlozhit = (n, mozhno) => { clearTimeout(zhdem); zhdem = setTimeout(() => { zhdem = 0; if (n.b.isConnected && !n.b.disabled && zhiv() && mozhno()) nazhat(n.b); }, ZHDAT_MS); };
  const otmenen = e => { const n = z; if (!n || !e.isPrimary) return; z = null; if (performance.now() - n.t0 < DERZHAT_MS && bezProkrutki(n.b)) otlozhit(n, naEkrane); };
  const otpustil = e => { const n = z; if (!n) return; const t = e.changedTouches ? e.changedTouches[0] : e; z = null; if (!t || Math.hypot(t.clientX - n.x, t.clientY - n.y) > SDVIG) return;
    if (n.b.isConnected) { if (performance.now() - n.t0 < DERZHAT_MS) otlozhit(n, () => true); return; }
    const b = knopka(M.ownerDocument.elementFromPoint(t.clientX, t.clientY)); if (b && b.dataset[KL] === n.b.dataset[KL] && !b.disabled) nazhat(b); };
  M.addEventListener('pointerdown', e => { const b = e.isPrimary ? knopka(e.target) : null; z = b && { b, x: e.clientX, y: e.clientY, t0: performance.now() }; if (b) b.addEventListener('touchend', otpustil, { once: true }); /* Safari на iPhone шлёт touchend снятой с экрана кнопке, а не странице */ }, true);
  okno.addEventListener('pointerdown', () => { gasit = 0; zabyt(); }, true); /* новый палец, где бы он ни лёг: прежнее касание больше не одиночное */
  for (const t of ['neaktivno', 'pagehide', 'blur']) okno.addEventListener(t, zabyt); M.ownerDocument.addEventListener('visibilitychange', zabyt);
  okno.addEventListener('pointermove', e => { if (z && e.isPrimary && Math.hypot(e.clientX - z.x, e.clientY - z.y) > SDVIG) z = null; }, true); // свайп, даже если палец вернулся
  okno.addEventListener('pointerup', otpustil, true); okno.addEventListener('pointercancel', otmenen, true);
  okno.addEventListener('click', e => { clearTimeout(zhdem); zhdem = 0; if (e.isTrusted && performance.now() < gasit) { e.stopImmediatePropagation(); e.preventDefault(); } }, true); }
;(globalThis.__sb || (globalThis.__sb = {}))['177e221'] = 1;
