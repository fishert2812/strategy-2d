// Сторож видеочипа (design/neon_svobodno/ariz_chip_vernut_1812.md). Телефон может отнять у страницы контекст WebGL (память,
// нагрев, свёрнутое приложение): поле гаснет, а числа планет — надписи страницы — остаются на чёрном (кадр 19.12).
// Браузер может вернуть контекст сам (тогда поле будит webglcontextrestored в main.js). Не вернул за vernut_ms на видимом
// экране — перезагрузка: партия вдвоём после неё возвращается сама (test_svob_dvoe).
export function sozdat(GS, K) { // GS: renderer; K: ms() — сколько ждать, mozhno() — можно ли перезагружать
  const c = GS.renderer.domElement; let t = 0;
  zashchita(GS.renderer);
  const proverit = () => { clearTimeout(t); t = setTimeout(() => { const gl = GS.renderer.getContext(); if (!document.hidden && gl && gl.isContextLost() && K.mozhno()) location.reload(); }, K.ms()); };
  c.addEventListener('webglcontextlost', e => { e.preventDefault(); proverit(); }); // preventDefault: браузеру можно вернуть контекст
  c.addEventListener('webglcontextrestored', () => clearTimeout(t));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && GS.renderer.getContext().isContextLost()) proverit(); });
}
// Кадр в миг потери чипа (iPhone 23.12): чип уже не создаёт шейдер, событие о потере ещё не пришло, three.js падает посреди кадра.
// Чипа нет — кадр пропускаем. Кадр упал — ждём секунду: потеря подтвердилась — это она, нет — ошибка настоящая, отдаём её дальше.
export function zashchita(renderer) {
  const ris = renderer.render, gl = renderer.getContext(); let poter = 0, zhdu = false;
  renderer.domElement.addEventListener('webglcontextlost', () => poter++);
  renderer.render = function (...a) {
    if (gl.isContextLost()) return;
    const bylo = poter;
    try { return ris.apply(this, a); } catch (e) {
      if (gl.isContextLost() || zhdu) return;
      zhdu = true; setTimeout(() => { zhdu = false; if (poter === bylo && !gl.isContextLost()) throw e; }, 1000);
    }
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['a67d9a0'] = 1;
