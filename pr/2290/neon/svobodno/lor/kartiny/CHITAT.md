# Сеть из заготовленных картин

Живая проба: `index.html` (?n= побед, ?o=1 издали, ?z= игрок, ?k=a|b|smelo|ostorozhno, ?chisto=1 без надписей). Потяни вниз — вся сеть, вверх — ближе. Касание клетки — победа.

- `dal.webp`, `dom1–3.webp` — картины плотности, посчитаны своим кодом (tools/kartiny_seti: schet.py, dom.sh, upakovka.py). Чужих картинок нет.
- `kartiny.json` — все числа и точки узлов. `rozhdenie.js`, `zapisi.json` — закон роста и записи боёв, копия из lor.
- `kartiny.js` — вид. `mir.js` — камера и ход времени пробы, в меню не нужен.

## Как взять в меню
```js
const A = await sozdatKartiny(holst, K, zerno, './lor/kartiny/'); // K — kartiny.json, zerno — номер игрока; холсту нужен свой webgl2
A.razmer(shirina, vysota, Math.min(devicePixelRatio, K.dpr));
A.zagruz(boi, svyazi, srazu);   // после победы. boi: [x, y, размер 0…1, номер мира с нуля]…, последний — следующий бой. svyazi: [x0, y0, x1, y1, сила 0…1]…  srazu — без показа роста
A.ris(k, [ya, vrag], nomer, per, okno, [silaYa, silaBoya], imp, t, dt, polno); // каждый кадр
```
- `k`: x, y — точка мира, mas — точек холста на единицу мира, krug — поворот, cx, cy — где эта точка на холсте. Всё в точках холста, то есть уже умножено на плотность.
- `ya`, `vrag` — [x, y] моей клетки и следующего боя. `nomer` — какая ближняя картина (число побед). `per` = 1, на время смены пары уводить в 0 и обратно. `okno` — 1 вблизи, 0 издали. `imp` — где волна на дороге к бою, 0…1, меньше нуля — нет. `polno` — √((побед − 1) / 20), не больше 1.
- Пример всех вызовов — mir.js, функции oboznachit и ris.
- Сдвиг пары местами: per → 0, поменять ya, vrag и nomer, per → 1.

## Легко телефону
- Камера стоит: ткань берётся готовой, одно чтение на точку. Камера едет: холст ткани мельче (`dvizhenie`), на остановке сразу полная чёткость.
- Число побед на кадр не влияет. После победы один раз пересчитывается сетка 112×224.

## Посчитать картины заново (около 9 минут на 4 ядрах, нужны numpy, scipy, pillow, gcc)
```
python3 tools/kartiny_seti/schet.py /tmp/s/dal.npz --nz 64 --rost 6 --melko 4.5 --krupno 100 --razmah 4 --zerno 7 --shagov 20 --up 3 --piki "$(cat tools/kartiny_seti/piki_dal.txt)"
bash tools/kartiny_seti/dom.sh /tmp/s
python3 tools/kartiny_seti/upakovka.py proby/neon/svobodno/lor/kartiny /tmp/s/dal.npz /tmp/s/dom21.npz /tmp/s/dom22.npz /tmp/s/dom23.npz
```
