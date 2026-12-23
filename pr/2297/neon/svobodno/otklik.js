// Отклик-вибрация. В приложении для App Store (обёртка app/, Capacitor, плагин Haptics) — удар силы O[sobytie] (LIGHT, MEDIUM, HEAVY).
// В браузере с navigator.vibrate (Android Chrome) — мс из O.veb по силе или свой узор uzor (число или массив мс). На iPhone Safari
// вибрации в вебе нет вовсе (ни vibrate, ни Haptics) — false без ошибки. Числа — neon.json → otklik.
// vykl — выключенная в настройках «Дрожь экрана»: без дрожи нет и вибрации. Пауза: O.pauza_ev[событие] — своя у частых событий
// (ступени фокуса, звенья прошивки), остальные делят общую O.pauza_ms; конец партии бьёт всегда.
const posl = {};
export function otklik(O, sobytie, vykl, uzor) {
  if (!O || vykl) return false;
  const H = typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics, sila = O[sobytie];
  const nav = typeof navigator !== 'undefined' && navigator, V = !H && nav && typeof nav.vibrate === 'function', ms = uzor != null ? uzor : O.veb && O.veb[sila];
  if (H ? !sila : !V || !ms || Array.isArray(ms) && !ms.length) return false;
  const kl = O.pauza_ev && O.pauza_ev[sobytie] != null ? sobytie : '_', p = kl === '_' ? O.pauza_ms || 0 : O.pauza_ev[sobytie], t = Date.now();
  if (t - (posl[kl] ?? -1e15) < p && !(sila && sila === O.konec)) return false; posl[kl] = t; // частые сшибки не сливаются в гул
  try { if (H) { const r = H.impact({ style: sila }); if (r && r.catch) r.catch(() => {}); } else nav.vibrate(ms); } catch (_) { return false; }
  return true;
}
;(globalThis.__sb || (globalThis.__sb = {}))['ee3b600'] = 1;
