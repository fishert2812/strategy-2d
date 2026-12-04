// Итог партии в одну кнопку (галочка itog1): одно слово на состояние и не больше двух строк текста.
// Главное — что случилось (звёзды, узел), мелко — как (время, что даст следующую звезду). Роман жмёт сразу и не читает.
export function itogKnopki({ pobeda, tren, vyzov }) { // главная кнопка: что начнётся по слову; второстепенное — только «Карта»
  const gl = vyzov || tren ? { k: 'povtor', t: 'Ещё раз' } : pobeda ? { k: 'dalshe', t: 'Дальше ›' } : { k: 'revansh', t: 'Реванш' };
  return { gl, vtor: [{ k: 'karta', t: 'Карта' }] };
}
// o: pobeda, tren, vyzov (строка вызова дня), zv (звёзды строкой), zvPodsk (что даст следующую ☆), sobytie (что с узлом),
// zvanie (новое звание), final, rekord (первый новый рекорд), stat (время и захваты). Вернёт [главная строка, мелкая строка].
export function itogStroki(o) {
  const gl = o.vyzov || o.final || (o.tren ? 'Повтор: узел не изменился' : [o.pobeda ? o.zv : '', o.zvanie ? 'Звание: ' + o.zvanie : o.sobytie].filter(Boolean).join(' · '));
  const mel = [o.stat, o.zvPodsk || (o.rekord ? 'рекорд: ' + o.rekord : '')].filter(Boolean).join(' · ');
  return [gl, mel].filter(Boolean);
}
