// Помощник тестов экранов: пустая страница теста получает шрифт самой игры (правила @font-face из index.html). Без него ширину слов мерил бы шрифт машины:
// на GitHub системного Inter нет, вместо него DejaVu, и слова там на 5–15 % шире, чем у игрока.
export async function shriftIgry(p, U) {
  const n = await p.evaluate(async U => {
    const t = await (await fetch(U + 'index.html')).text(), pr = t.match(/@font-face \{[^}]*\}/g) || [], st = document.createElement('style');
    st.textContent = pr.map(q => q.replace(/url\((?!http)/g, 'url(' + U)).join('\n'); document.head.append(st);
    const f = await Promise.all(['400 16px Inter', '650 28px Inter', '700 21px Unbounded'].flatMap(s => ['Ядро', 'Core 0:41'].map(z => document.fonts.load(s, z))));
    return f.filter(q => q.length).length;
  }, U);
  if (n !== 6) throw Error(`шрифт игры не подключился: ${n} из 6`);
}
