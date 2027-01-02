// Game Center в приложении для App Store (обёртка app/, свой плагин app/ios/App/App/GameCenterPlugin.swift).
// Тихий вход при запуске: своё окно входа игра не открывает. Игрок не вошёл в Game Center — игра идёт как раньше, строки «Таблица игроков» нет.
// В таблицу идёт одно число: то же, что «★ N» на карте (взятые бои). Отправляем, только когда число выросло.
// В браузере и с ярлыка window.Capacitor нет — модуль молчит. Числа и id таблицы — neon.json → gamecenter (G).
const KL = 'neon_gc_zvezdy'; // сколько звёзд уже отправлено; «Сброс прогресса» не стирает: таблица Apple вниз не идёт
let G = null, vosh = false, idetOtpravka = false, nachato = null;
const plagin = () => { const C = typeof window !== 'undefined' && window.Capacitor; return (C && C.Plugins && C.Plugins.GameCenter) || null; };
const pamyat = () => { try { return +localStorage.getItem(KL) || 0; } catch (e) { return 0; } };
export const est = () => !!(G && G.vkl && plagin());
export const voshel = () => est() && vosh;
// Запуск игры: g — neon.json → gamecenter. gotovo() зовётся, когда вход удался (перерисовать настройки не нужно: они строятся при открытии).
// main.js зовёт это в начале каждой партии; входим один раз за запуск, повторный зов отдаёт первый ответ.
export function nachalo(g, gotovo) { return nachato || (nachato = vhod(g, gotovo)); }
async function vhod(g, gotovo) {
  G = g || null; vosh = false;
  if (!est()) return false;
  try { const r = await plagin().vojti(); vosh = !!(r && r.voshel); } catch (e) { vosh = false; }
  if (vosh && gotovo) gotovo();
  return vosh;
}
// Число звёзд игрока. schitat — функция: считаем, только если есть кому отправлять. Ошибка сети не страшна: отправим в следующий раз.
export async function zvezdy(schitat) {
  if (!voshel() || idetOtpravka) return false;
  let n = 0; try { n = Math.round(+schitat()) || 0; } catch (e) { return false; }
  if (n <= pamyat()) return false;
  idetOtpravka = true;
  try { await plagin().otpravit({ tablica: G.tablica, ochki: n }); try { localStorage.setItem(KL, String(n)); } catch (e) { /* память закрыта */ } return true; } catch (e) { return false; } finally { idetOtpravka = false; }
}
// Таблица Apple поверх игры. false — не вошёл или Apple не открыла.
export async function pokazat() {
  if (!voshel()) return false;
  try { await plagin().pokazat({ tablica: G.tablica }); return true; } catch (e) { return false; }
}
// Строки настроек для main.js: «Таблица игроков» есть, только когда игрок вошёл. t — подпись на языке игрока.
export const stroki = t => voshel() ? [{ k: 'tablica', t }] : [];
;(globalThis.__sb || (globalThis.__sb = {}))['aaa3c14'] = 1;
