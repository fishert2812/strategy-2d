// Строки игры живут в neon.json → tekst (Ш10, вторая часть): код берёт строку по ключу «раздел.имя», {n} — место для числа или слова.
// Нет строки — вернёт сам ключ, чтобы пропажа была видна на экране, а не пустым местом.
export const tx = (T, k, v = {}) => { const s = k.split('.').reduce((o, c) => o && o[c], T); return (typeof s === 'string' ? s : k).replace(/\{(\w+)\}/g, (_, n) => v[n] ?? ''); };
;(globalThis.__sb || (globalThis.__sb = {}))['50aeeb2'] = 1;
