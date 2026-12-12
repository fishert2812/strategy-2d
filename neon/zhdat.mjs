// zhdat (книга, Г15.1): тест ждёт условие игры, а не время на часах. Под нагрузкой CI пауза в миллисекундах
// кончается раньше, чем игра дошла до нужного места, и тест краснеет без причины.
// zhdatIgru(p, t, ms): ждёт, пока игровое время партии (window.__neon.S.t) дойдёт до t секунд; не дольше ms.
// Возвращает true, если дошло, и false, если нет: красное даёт проверка теста после ожидания, а не исключение.
export async function zhdatIgru(p, t, ms = 15000) {
  try { await p.waitForFunction(t => !!(window.__neon && window.__neon.S && window.__neon.S.t >= t), t, { timeout: ms }); return true; } catch (e) { return false; }
}
