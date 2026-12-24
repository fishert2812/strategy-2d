# Меню «вся сеть»

Живая проба: `index.html` (?n=0…80 — взято боёв). Замысел и почему так: `design/menyu_2412/ariz_menyu_vsya_set.md`.

Файлы: `menyu.js` — логика, `set.js` — вид сети, `razmetka.js` и `menyu.css` — разметка и стиль (всё под корнем `.mn`), `menyu.json` — числа и слова, `set.webp` и `uzly.json` — картина сети и её узлы. `proba.js` и `index.html` — только проба, в игру не нужны.

## Как взять в игру

```js
import { sozdatMenyu } from './menyu/menyu.js';
const M = await sozdatMenyu(document.body, {
  koren: './menyu/',
  sost: { n: взятоБоёв, zvuk: true, druzya: [{ imya, seti, schet: [мои, его] }] },
  na: {
    igrat(boj, povtor) {},   // нырок в узел кончился: начинай бой. boj с нуля; povtor — бой уже взят
    vyzvat(drug, pole) {},   // игрок позвал друга. drug — номер в druzya, pole — номер в slova.polya
    otmena() {},             // игрок отменил зов
    duel(drug, pole) {},     // нырок в клетку друга кончился: начинай бой вдвоём
    pozvat() {},             // «Позвать друга» ссылкой
    igra(klyuch) {},         // окно другой игры: brosok, grozd, sverhnovaya, zagovor
    nastrojki() {},          // значок справа сверху
  },
});
```

Ответы хозяина:

- `M.vernulsya({ pobeda })` — бой похода кончился. Победа в новом бою сама прибавляет счёт и будит сеть вокруг узла.
- `M.otvetil()` — друг принял зов: меню ныряет в его клетку и зовёт `na.duel`.
- `M.vernulsyaVdvoem({ pobeda })` — бой вдвоём кончился, счёт с другом растёт.
- `M.obnovit({ n, druzya, zvuk })` — данные сменились не через меню.
- `M.pokazat(false)` на время боя: меню не рисует и не греет телефон. `M.pokazat(true)` перед возвратом.

Меню не хранит прогресс и ничего не знает про бой. Шрифт Inter подключает страница.

## Что не сделано

Дорога между боями не нарисована. У стража нет трофея. Причины зайти завтра на экране нет. Плавность и нагрев на живом iPhone не проверены.
