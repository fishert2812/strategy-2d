# Ум компьютера и «Порох»: игла в бочку, защита бочки, «наверняка или не бить»

Предложение, 18.12. Файлы игры не менялись. Правки наложены на копию в /tmp: `node --check` прошёл, модули грузятся. Роботов не гоняли: машина занята.
Всего 22 строки кода (um.js 13, natyag.js 7), плюс одна строка neon.json. При коммите в сообщении нужна строка «АРИЗ: design/neon_svobodno/ariz_poroh_1712.md» (или отдельный ariz_um_poroh.md по шаблону, урок L166).

## Что найдено в коде (причина жалобы критика)

1. **Компьютер вообще не стреляет иглой в обычной игре.** В `sim.js → poslat` прицел компьютера (дрожь `razbros`, `botFokus` с `igla_k`, удержание `pora`) включается только при `S.botT < 1e9`. Но `natyag.nachalo` ставит `S.botT = Infinity`, и так делают все настоящие партии против компьютера: «Натяжение», «Мерка» и роботы `razrush.mjs` через `sobrat`. Поэтому залп компьютера идёт без `rb`. У взявшей искры нет `w.rb`, а `svPoroh` тогда берёт `rb = fokus.veer` (0,14), самый широкий веер. Отсюда «вылет веером вразброс, похож на шум».
2. По той же причине в этих партиях у компьютера нет `plan.pora`. Значит, не работает `botTeleg`: игрок не видит прицела компьютера. И финт не работает: `um.sdelat` проверяет `d.plan.pora > S.t`, это всегда ложь. Хуже того, финт-ветка уже вызвала `poslat`, а при `f = 0` обычная ветка ниже шлёт тот же ход второй раз. Залп уходит сразу, и ещё один встаёт в план до перезарядки. Это **ошибка до «Пороха»**: случается с шансом `fint.shans` у ума силы ≥ 0,8. В этот набор её починка не входит.
3. Источник для бочки выбирается по близости (`blizhVidnye`), а не по прямой «источник → бочка → цель». `porVes` смотрит только на `ist[0]` и не отличает ничью цель от Ядра игрока.
4. `natyag.vLob` («удар в лоб», поддавки отстающему) нарочно шлёт 80 % нужного в самую толстую планету игрока. При «Порохе» это прямой корм бочки, а забрать её потом может только компьютер.
5. `chitat` кладёт видимый залп игрока в прогноз только для самой цели. Что порох после взятия полетит в соседнюю планету компьютера, ум не знает. Кроме того, ход ума случается раз в `dumaet_s` и только с долей `T.um`: прицел игрока (0,3–0,8 с) обычно проходит мимо.
6. В роботах `razrush.mjs` нет `T.um` (`DZ.nachalo` не зовётся) и нет телеграфа игрока (`S.teleg[1]`). Ветки `um.hod`, `chitat` и `porVes` замеры 18.12 не трогали.

## Числа (neon.json → svob.poroh), одна строка

было: `"um":1,"vid":{`
стало: `"um":1,"um_cel":{"nich":0.5,"chuzh":1,"hq":2},"um_zapas":3,"reakciya_s":0.35,"vid":{`

К строке `"_"` дописать: «um_cel — во сколько раз ум ценит порох, что ляжет в ничью планету, в чужую, в Ядро; um_zapas — в планету с порохом компьютер бьёт только с запасом стольких искр сверх гарнизона; reakciya_s — через сколько секунд компьютер отвечает на прицел игрока в свою бочку». Без ключей поведение то же, что сейчас (`?? 1`, `|| 0`, `!= null`).

## Правка 1. Бочка — иглой и в ценную цель

**1а. um.js, строка import.**
было: `import { poslat, blizhVidnye, korOtkryt, vKoridore, vidno, gotova, bronya, zasadaVkl, porohCel } from './sim.js';`
стало: `import { poslat, blizhVidnye, korOtkryt, vKoridore, vidno, gotova, bronya, zasadaVkl, porohCel, pricel } from './sim.js';`

**1б. um.js → porVes** (вес цели за бочкой, экспорт для natyag.js). Строку `const porVes = …` целиком заменить на:
```js
export const porVes = (S, D, c, kto, iz) => { const P = D.svob && D.svob.poroh; if (!P || !P.vkl || !P.um || !c.por || c.vlad === kto || !iz) return 1; const L = Math.hypot(c.x - iz.x, c.y - iz.y) || 1, e = porohCel(S, D, c, kto, (c.x - iz.x) / L, (c.y - iz.y) / L), t = e && S.doma[e.dom]; return t && t.vlad !== kto ? 1 + P.um * Math.min(1, e.n / P.max) * ((P.um_cel || {})[!t.vlad ? 'nich' : t.tip === 'hq' ? 'hq' : 'chuzh'] ?? 1) : 1; };
// Игла в бочку: порох вылетит в чужую планету или Ядро — компьютер сужает залп так, чтобы и взявшая искра, и порох (той же ширины) легли в цель за бочкой, и держит «палец», как человек (fokus.s). Прицел виден игроку (botTeleg).
export const porIgla = (S, D, d, c) => { const P = D.svob && D.svob.poroh, F = D.svob && D.svob.fokus; if (!P || !P.vkl || !F || !c.por || c.vlad === d.vlad) return null; const L = Math.hypot(c.x - d.x, c.y - d.y) || 1, e = porohCel(S, D, c, d.vlad, (c.x - d.x) / L, (c.y - d.y) / L), t = e && S.doma[e.dom], q = t && t.vlad !== d.vlad && pricel(S, D, d, c); if (!q) return null;
  const rb = Math.max(F.igla, Math.min(F.veer, ((D.svob.bot && D.svob.bot.igla_k) || 1) * D.svob.r_pop / Math.max(L, 2 * Math.hypot(t.x - c.x, t.y - c.y)))); return { ...q, rb, pora: S.t + F.s * (F.veer - rb) / (F.veer - F.igla) }; };
```
Ширина: ошибка взявшей искры и разброс самого пороха складываются (≈ 2·rb·Lp), поэтому в знаменателе стоит `2·Lp`. При Lp = 5 / 10 / 20 клеток выходит rb ≈ 0,056 / 0,028 / 0,014, держит 0,53–0,8 с. Перезарядка у иглы та же, что у залпа без rb (`zaryad(undefined)` = `perezaryad_igla`), новой цены нет.

**1в. um.js → hod, выбор источника.** Новая строка сразу после строки `const vKorid = … ; if (!blizh.length) continue;`:
```js
    if (c.por && c.vlad !== kto && !vKorid.length) { const vse = blizhVidnye(S, D, moi.filter(d => d !== c && svob.get(d.id)), c, moi.length), pv = new Map(vse.map(d => [d, porVes(S, D, c, kto, d)])); if (vse.some(d => pv.get(d) > 1)) blizh.splice(0, blizh.length, ...vse.sort((a, b) => pv.get(b) - pv.get(a)).slice(0, ruk || B.istochnikov)); } // «Порох»: первым — источник, чья прямая через бочку ведёт порох в цель; при равенстве — ближний
```

**1г. um.js → sdelat**, вторая строка.
было: `let n = 0; for (const d of h.ist) n += poslat(S, D, d.id, h.c.id);`
стало: `let n = 0; for (const d of h.ist) { const tk = porIgla(S, D, d, h.c); n += poslat(S, D, d.id, h.c.id, false, tk) || (tk && d.plan ? polovina(D, d) : 0); }`
Пока палец держит, `poslat` кладёт залп в `plan` и возвращает 0. Без `|| …` natyag счёл бы ход ума несделанным и в тот же такт сходил бы вторым ходом.

**1д. natyag.js → hody** (основной путь компьютера, когда ум не выпал). Три подстановки:
- было: `const blizh = blizhVidnye(S, D, moi, c, ruk || B.istochnikov); if (!blizh.length) continue;`
  стало: то же + ` if (c.por) blizh.sort((a, b) => UM.porVes(S, D, c, kto, b) - UM.porVes(S, D, c, kto, a)); // «Порох»: первым — источник, чья прямая через бочку ведёт порох в цель`
- было: `out.push({ c, ist, ves: (B.cena[c.tip] ?? D.doma[c.tip].cena) / (nado + put * 2) });`
  стало: `out.push({ c, ist, ves: (B.cena[c.tip] ?? D.doma[c.tip].cena) * UM.porVes(S, D, c, kto, ist[0]) / (nado + put * 2) });`
- natyag.js → shag, последняя строка.
  было: `for (const x of h[i].ist) poslat(S, D, x.id, h[i].c.id);`
  стало: `for (const x of h[i].ist) poslat(S, D, x.id, h[i].c.id, false, UM.porIgla(S, D, x, h[i].c));`

Риск. Компьютер берёт бочку на 0,5–0,8 с позже, и его игла видна игроку (`botTeleg`). Это честно, у человека та же цена, но игрок успевает подкрепить. Если бочку возьмёт искра из источника не на прямой (в `ist` их несколько), порох уйдёт мимо: игла ставится только тем источникам, чья прямая ведёт в цель. `porVes` в `hody` зовёт `luch` на каждую бочку и каждый источник. Бочек мало, но время хода стоит замерить (`zamer_nagrev.mjs`).

## Правка 2. Компьютер видит прицел игрока на свою бочку и подкрепляет её

**2а. natyag.js → shag**, новая строка сразу после строки `T.hodT -= dt / (T.rezhim === 'sobran' …`:
```js
  { const Pz = D.svob && D.svob.poroh; if (Pz && Pz.vkl && Pz.reakciya_s != null && T.um > 0) { const q = S.teleg && S.teleg[1], c = q && S.doma[q.cel], b = !!(c && c.vlad === 2 && c.por && c.por[1] + c.por[2] >= Pz.min); if (b && T.porVid !== c.id) { T.porVid = c.id; T.hodT = Math.min(T.hodT, Pz.reakciya_s); T.porUm = true; } else if (!b) T.porVid = -1; } } // «Порох»: игрок целит в бочку компьютера (прицел виден, как на экране) — компьютер замечает и через reakciya_s (рука человека) думает ход с прогнозом
```
И строка вызова ума.
было: `if (T.um > 0 && D.um && S.r() < T.um) {`
стало: `if (T.um > 0 && D.um && (S.r() < T.um || T.porUm)) { T.porUm = false;`
(`S.r()` зовётся по-прежнему первым: поток случайных чисел не сдвигается.)

Компьютер не подглядывает. `S.teleg[1]` — это тот же прицел, что видит на экране соперник вдвоём, а угольки бочки видны обоим. Отвечает он не раньше чем через `reakciya_s`, а `chitat` читает только прицел, который держат не меньше `um.teleg.s` (0,3 с) и не шире `um.teleg.rb`. Если игрок уже отпустил палец, его залп стоит в очереди или летит: `potoki` видит его и так.

**2б. um.js → chitat**: порох, что вылетит в мою планету, — в прогноз. Две строки сразу после строки `if (c && c.vlad === kto) for (const id of strel) { … }`:
```js
  const Pz = D.svob && D.svob.poroh, s0 = S.doma[[...strel][0]], kz = [...strel].reduce((a, id) => a + polovina(D, S.doma[id]), 0), nz = c ? Math.max(0, c.n) * bronya(S, D, c) : 0; if (c && c.vlad === kto && c.por && Pz && Pz.vkl && s0 && kz > nz) { const L = Math.hypot(T.x - s0.x, T.y - s0.y) || 1, e = porohCel(S, D, c, 3 - kto, (T.x - s0.x) / L, (T.y - s0.y) / L), t = e && S.doma[e.dom], t0 = put(D, s0, c) + Math.ceil(nz) * D.voin.vyhod_s;
    if (t && t.vlad === kto) for (let i = 0; i < e.n; i++) (P[t.id] || (P[t.id] = [])).push({ t: t0 + Math.max(0, Math.hypot(t.x - c.x, t.y - c.y) - D.voin.doshel) / skor(D, { tip: c.tip, vlad: 3 - kto }) + i * Math.min(D.voin.vyhod_s, (D.svob.zalp_s || 99) / e.n), vlad: 3 - kto, k: 1 }); } // «Порох»: залп игрока возьмёт бочку — порох полетит в мою планету за ней: прогноз видит и это (подмога или увод искр)
```
Отсюда сами выходят оба приёма из жалобы критика. Подмога бочке: прогноз бочки «падёт», это `zashchita`. Увод из планеты за бочкой: её прогноз тоже «падёт», `svob` помечает её `uvod`, и её искры уходят в дело.

**2в. um.js → hod, вес защиты бочки.** Новая функция рядом с `porVes`:
```js
const porZash = (S, D, c, kto, T) => { const P = D.svob && D.svob.poroh, s = T && T.cel === c.id && S.doma[(T.ist || [])[0]]; if (!P || !P.vkl || !P.um || !c.por || c.vlad !== kto || !s) return 1; const L = Math.hypot(T.x - s.x, T.y - s.y) || 1, e = porohCel(S, D, c, 3 - kto, (T.x - s.x) / L, (T.y - s.y) / L); return e && S.doma[e.dom].vlad === kto ? 1 + P.um * Math.min(1, e.n / P.max) : 1; };
```
В строке `const ves = …`:
было: `* porVes(S, D, c, kto, ist[0]) / (nado + tPosl * 2);`
стало: `* porVes(S, D, c, kto, ist[0]) * porZash(S, D, c, kto, tg && S.teleg[3 - kto]) / (nado + tPosl * 2);`

Риск. Ход компьютера приходит раньше обычного (`hodT` сокращается), поэтому темп его ходов при «Порохе» немного выше. Финт игрока теперь работает и против бочки: подержал и отпустил, компьютер подкрепил зря. Это задумано так же, как `um.fint`. Порох в прогнозе пессимистичен: если подмога отобьёт бочку, вылета не будет, а увод уже случился. Не делает ничего, если `T.um = 0` (галочка «Ум соперника» выключена или дирижёр дал 0).

## Правка 3. «Бить наверняка или не бить»

**3а. um.js**, новая функция рядом с `porVes`:
```js
export const porZap = (D, c) => { const P = D.svob && D.svob.poroh; return P && P.vkl && c.por && c.vlad && c.por[1] + c.por[2] > 0 ? P.um_zapas || 0 : 0; };
```
**3б. um.js → hod**, условие захвата.
было: `if (q.vlad === kto && q.n >= B.zapas && (!moya`
стало: `if (q.vlad === kto && q.n >= B.zapas + (moya ? 0 : porZap(D, c)) && (!moya`

**3в. natyag.js → hody.**
было: `+ B.zapas - (vPuti[c.id] || 0);`
стало: `+ B.zapas + UM.porZap(D, c) - (vPuti[c.id] || 0);`

**3г. natyag.js → vLob.**
было: `const moi = S.doma.filter(d => d.vlad === 2 && d.n >= V.lob_min); if (!moi.length) return false;`
стало: `const moi = S.doma.filter(d => d.vlad === 2 && d.n >= V.lob_min); if (!moi.length || D.svob && D.svob.poroh && D.svob.poroh.vkl) return false; // «Порох»: удар в лоб только кормил бы бочку`

Риск. Компьютер реже ходит в планеты с порохом, мельница у одной бочки может стать короче, а партия длиннее (медиана). Без `vLob` отстающему игроку становится труднее: поддавки «соперник опустошил башни» при «Порохе» пропадают. Если доля побед робота упадёт больше чем на 2σ, вместо полного запрета можно выбирать для `vLob` цель без пороха и без прямой к ценной цели (+1 строка).

## Чем проверить роботом

Сначала в `design/neon_svobodno/poroh_1712/razrush.mjs` (файл замера, не игры) добавить около 10 строк:
- `if (process.env.UM) nt.um = +process.env.UM;` после `sobrat`. Без этого `um.hod` в замерах не работает: `T.um` ставит только дирижёр.
- счётчики стороны 2: в разборе событий `if (e.tip === 'poroh' && e.vlad === 2) { p2[0]++; p2[2] += e.n; if (S.doma[e.v] && S.doma[e.v].vlad === 1) p2[1]++; }`; корм `k2 += Σ max(0, d.por[2] − было)` по планетам каждый такт. Вывести в jsonl.
- стратегия `boch`: игрок целит рукой в бочку компьютера (`c.vlad === 2`, порох ≥ min, залпа хватает). Пока держит палец h = 0,8 с, пишет `S.teleg = { 1: { ist, cel, x, y, rb, s } }`, как `duel/duel.mjs → teleg`, потом стреляет. Считать попытки, взятые бочки и вылеты пороха стороны 1.

Режимы (как в itog.txt: 80 мест × 12 семян, `DROZH=12`):
1. **Выключено — побитно то же.** `node razrush.mjs p baza.Z.- 0 80 0 12 a.jsonl` до и после правки, `cmp` файлов. Плюс сторожа `test_svob_varianty.mjs` (раздел 15), `test_svob_teleg.mjs`, `test_svob_uchenik.mjs`, `test_svob_vdvoem.mjs` и `test_um.mjs`.
2. **Правка 1 и 3.** `POROH='{"chej":"nich","um_cel":{"nich":0.5,"chuzh":1,"hq":2},"um_zapas":3}' TAG=nich UM=0.6 node razrush.mjs p porS.Z.- 0 80 0 12 b.jsonl` до/после, итог через `konkurs_1712/r3/poroh/roboty_poroh.mjs itog`. Ждём: доля вылетов компьютера в планету игрока или Ядро (p2[1]/p2[0]) растёт, корм k2 падает, «доля удивления в последней трети» не ниже 0,454, медиана ≤ 56 с, побед робота 69,3 % ± 2σ (3,0).
3. **Скучные стратегии не стали выгоднее.** `porS.korm.-`, `porS.kopi.-`, `porS.igla.-`, `porS.cher.-` с тем же POROH и UM: каждая ниже `porS.Z.-`.
4. **Правка 2.** `POROH='{…,"reakciya_s":0.35}' UM=0.6 node razrush.mjs p porS.boch.- 0 80 0 12 c.jsonl` с `reakciya_s` и без него. Ждём: доля взятых игроком бочек падает, событий `um_zashchita` по бочке больше. Без телеграфа (стратегия Z) — те же цифры, что в режиме 2.
5. **Детерминизм** — повтор раунда 4 из ARIZ (повтор, клон, снимок, гость с задержкой): 0 расхождений. Новые поля `T.porVid` и `T.porUm` живут в состоянии natyag и в снимок поля не входят.

Глазами (после замеров, не сейчас): `poroh_1712/poroh_brauzer.mjs`. Перед вылетом у планеты компьютера сужается ус, порох ложится пучком в одну планету игрока.
