// Отклик-вибрация в приложении для App Store (обёртка app/, Capacitor, плагин Haptics).
// В браузере и с ярлыка window.Capacitor нет — ничего не делает. Какое событие чем бьёт и пауза между ударами — neon.json → otklik.
// vykl — выключенная в настройках «Дрожь экрана»: без дрожи нет и вибрации.
let posl = 0;
export function otklik(O, sobytie, vykl) {
  const H = typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics, sila = O && O[sobytie];
  if (!H || !sila || vykl) return false;
  const t = Date.now(); if (t - posl < (O.pauza_ms || 0) && sila !== O.konec) return false; posl = t; // частые сшибки не сливаются в гул; конец партии бьёт всегда
  try { const r = H.impact({ style: sila }); if (r && r.catch) r.catch(() => {}); } catch (_) { return false; }
  return true;
}
