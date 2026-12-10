# Витрина «Неона» в App Store

Всё, что вводится в App Store Connect при первой отправке. Сверено с правилами Apple 10.12.2026; перед отправкой сверь ещё раз — Apple меняет анкеты.

| Файл | Что |
|---|---|
| `opisanie_en.md` | Название, подзаголовок, рекламный текст, ключевые слова, описание — английский (основной язык витрины) |
| `opisanie_ru.md` | То же по-русски |
| `kadry/en/*.jpg`, `kadry/ru/*.jpg` | По 5 снимков iPhone 6,9″, 1320 × 2868, без подписей (JPEG, качество 92; исходные PNG — в общей папке проекта `neon/store/`) |
| `snyat.mjs` | Снимает эти кадры заново: `node app/store/snyat.mjs <папка>` |

## Общие поля

| Поле | Значение |
|---|---|
| Bundle ID | `com.fishert2812.neon` |
| Основной язык | English (U.S.); вторая локализация — Russian |
| Категория | Games; подкатегории Strategy (первая) и Puzzle |
| Цена | Free |
| Покупка в приложении | Non-Consumable `com.fishert2812.neon.bezreklamy`, имя «Level Skips» / «Пропуск уровней» (в игре так же; идентификатор исторический, не менять), 3,99 $. Описание покупки для магазина: «After 3 losses in a row, skip the level instantly without watching an ad. One purchase, forever.» / «После 3 поражений подряд пропускай уровень сразу, без рекламы. Одна покупка, навсегда.» |
| Privacy Policy URL | https://fishert2812.github.io/strategy-2d/neon/privacy.html |
| Support URL | https://fishert2812.github.io/strategy-2d/neon/support.html (RU и EN: как сообщить об ошибке, покупка и её восстановление, возврат). На странице ещё нет почты: Apple требует контакт, почту должен дать Роман — до отправки вписать её в `proby/neon/support.html` |
| Права на содержимое | Значки законов — game-icons.net, CC BY 3.0 (авторы названы в игре, «Как играть»); шрифты и звуки — лицензии в `proby/neon/shrift/LICENSES.md`, `proby/neon/zvuki/LICENSES.md` |

## Возрастной рейтинг: 4+

Анкета Apple (новая, с 2025 года: 4+, 9+, 13+, 16+, 18+). Реклама — отдельный пункт раздела Capabilities; сама по себе она оставляет 4+ (Apple: рейтинг 4+ «may contain … Capabilities: Advertising»).

| Вопрос | Ответ |
|---|---|
| In-App Controls: Parental Controls, Age Assurance | No |
| Capabilities: Unrestricted Web Access | No |
| Capabilities: User-Generated Content | No |
| Capabilities: Social Media | No |
| Capabilities: Messaging and Chat | No (вдвоём друг другу уходят только ходы и готовые смайлы, своего текста нет) |
| Capabilities: Shared Location | No |
| Capabilities: **Advertising** | **Yes** |
| Mature Themes, Medical or Wellness, Sexuality or Nudity | None |
| Violence: Cartoon or Fantasy Violence | None (светящиеся точки летят между кругами; людей, оружия и крови нет) |
| Chance-Based Activities: Gambling, Simulated Gambling, Contests, Loot Boxes | None / No |

ВНИМАНИЕ: в категорию Kids игру не ставить — там сторонняя реклама запрещена. Потолок содержания рекламы в коде — `neon.json → dengi.rejting: "General"`.

## App Privacy («паспорт данных»)

Отслеживание (Tracking): **No**. Окно App Tracking Transparency не показываем, рекламный идентификатор не читаем.

Все типы ниже — **Data Not Linked to You** (нет аккаунтов; код игрока случайный и создан на устройстве).

| Тип данных (Apple) | Кто собирает | Цели |
|---|---|---|
| Diagnostics → Performance Data | игра: плавность кадров; Google AdMob | Analytics; Third-Party Advertising |
| Diagnostics → Crash Data | игра: ошибки скрипта; Google AdMob | Analytics; Third-Party Advertising |
| User Content → Gameplay Content | игра: журнал партии (уровень, итог, длина, касания, после поражения — маленький снимок поля), копия прогресса, ходы и прозвище в игре вдвоём | Analytics; App Functionality |
| Identifiers → Device ID | игра: случайный код игрока и код переноса; Google AdMob: идентификаторы устройства | Analytics; App Functionality; Third-Party Advertising |
| Usage Data → Product Interaction | Google AdMob: запуск приложения, просмотры рекламы | Third-Party Advertising; Analytics |
| Usage Data → Advertising Data | Google AdMob: показанная реклама | Third-Party Advertising |
| Location → Coarse Location | Google AdMob: по IP-адресу | Third-Party Advertising |

Не собирается: Contact Info, Health & Fitness, Financial Info, Precise Location, Sensitive Info, Contacts, Browsing History, Search History, Purchases (покупку ведёт Apple, наружу игра её не отправляет).

ВНИМАНИЕ: строки про Google AdMob сверь со страницей Google «Apple privacy details» для Google Mobile Ads SDK в день отправки — Google обновляет этот список.

## Заметки для проверяющего Apple (App Review Notes)

```
Neon is a single-player strategy game; no account or login is needed.
Ads: only one rewarded video placement. After 3 losses in a row on the same level, the defeat screen offers "Skip level — watch an ad". Before the first ad, users in the EEA see the Google consent form; ads are non-personalized. There are no banners and no interstitials.
In-app purchase: "Level skips" (non-consumable): Settings (gear icon on the map) → "Level skips". It lets the player skip a level after 3 losses in a row without watching the ad. "Restore purchases" is in the same purchase sheet.
Two-player mode needs a network connection and a 5-digit room code shared between two devices.
```

## Снимки

Apple (Screenshot specifications): iPhone 6,9″ — 1320 × 2868 по вертикали (принимает также 1290 × 2796 и 1260 × 2736); для меньших iPhone магазин уменьшает их сам. От 1 до 10 снимков на язык, PNG или JPEG без прозрачности.

| № | Файл | Что на снимке |
|---|---|---|
| 1 | `1_glavnyj.jpg` | Главный экран: карта из звёзд, кнопка «Играть» |
| 2 | `2_partiya.jpg` | Партия в разгаре: отряды летят, сшибка на дороге |
| 3 | `3_pobeda.jpg` | Победа с ★★★ |
| 4 | `4_vsya_set.jpg` | Вся сеть: пять секторов и Сердце |
| 5 | `5_strazh.jpg` | Страж сектора |

Сняты Playwright (`snyat.mjs`): окно 440 × 956, плотность 3. Отладочных надписей в кадре нет. Кадр партии выбран глазами из кандидатов: в нём отряды в полёте и сшибка на дороге.
