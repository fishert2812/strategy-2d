// Сохранение партии (галочка sohr): закрыл игру посреди партии — она ждёт ровно такой, какой была, и проигрышная остаётся проигрышной.
// Снимок — обычный JSON: состояние поля S без генератора случая и событий, и расклад partiya, по которому игра собирает поле заново.
export function snimok(S, partiya, kogda = Date.now()) {
  const { r, sob, teplo, ...ost } = S; return JSON.parse(JSON.stringify({ kogda, partiya, S: { ...ost, teplo: teplo ? [...teplo] : null } }));
}
// Вернуть поле из снимка: генератор случая новый (seed), тепло «Узла, где жарко» — снова Map. Снимок старше srok_ch часов не годится.
export function vernut(sn, rng, seed, srok_ch, seichas = Date.now()) {
  if (!sn || !sn.S || !sn.partiya || seichas - sn.kogda > srok_ch * 3600000 || sn.S.itog) return null;
  const S = JSON.parse(JSON.stringify(sn.S)); S.r = rng(seed); S.sob = []; if (S.teplo) S.teplo = new Map(S.teplo); else delete S.teplo; return S;
}
;(globalThis.__sb || (globalThis.__sb = {}))['9f3964c'] = 1;
