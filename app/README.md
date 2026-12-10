# «Неон» для App Store

Обёртка Capacitor 9 вокруг игры из `proby/neon/`. Игра целиком лежит внутри приложения и открывается без сети; телефон отзывается вибрацией на захват, сшибку и конец партии. Игра в репозитории одна: `app/www/` не хранится, её собирает `app/sobrat.sh`.

## Что нужно от Романа

1. Аккаунт **Apple Developer** на своё имя: developer.apple.com/programs, 99 $ в год. Нужен Apple ID с двухфакторной защитой; Apple проверяет личность до двух суток.
2. После входа — три вещи с сайта Apple (пришлите координатору, он положит их в секреты GitHub):
   - **Team ID** — developer.apple.com → Account → Membership, 10 знаков.
   - **Ключ App Store Connect API** — appstoreconnect.apple.com → Users and Access → Integrations → App Store Connect API → «+», роль App Manager. Скачать файл `AuthKey_XXXX.p8` (скачивается один раз), записать Key ID и Issuer ID.
   - Создать приложение: App Store Connect → Apps → «+» → New App, платформа iOS, Bundle ID `com.fishert2812.neon`, имя «Neon» (если занято — другое, это только витрина).

## Секреты GitHub

Settings → Secrets and variables → Actions:

| Секрет | Что это |
|---|---|
| `APPLE_TEAM_ID` | Team ID |
| `APPLE_API_KEY_ID` | Key ID ключа |
| `APPLE_API_ISSUER_ID` | Issuer ID |
| `APPLE_API_KEY_P8` | содержимое файла `.p8` целиком |

Затем в `.github/workflows/ios.yml` раскомментировать задание `testflight`.

## Одна команда до TestFlight

```
gh workflow run ios.yml --ref main
```

Через 15–20 минут сборка появится в App Store Connect → TestFlight; Роман ставит приложение TestFlight на iPhone и открывает игру.

## Для исполнителя

- Нужны Node 24+ и, для сборки, Mac с Xcode 26+ (минимум iOS 16). Облачная сборка — `.github/workflows/ios.yml`: на каждый push в `app/**` и `proby/neon/**` собирает для симулятора без подписи.
- У себя: `cd app && npm ci && bash sobrat.sh && npx cap sync ios`, на Mac дальше `npx cap open ios`.
- `sobrat.sh` копирует игру и `three.module.min.js` в `app/www/`, заменяет два пути `../` на внутренние и падает, если путь наружу остался.
- Настройки приложения: только вертикально, только iPhone, строка состояния скрыта, прокрутка и отскок выключены, фон запуска `#070818` (`ios/App/App/Info.plist`, `App.swift`, `LaunchScreen.storyboard`, `capacitor.config.json`). Иконка увеличена из `proby/neon/icon-512.png`.
- Вибрация: `proby/neon/otklik.js`, силы ударов — `neon.json → otklik`; сторож — `test_zapis.mjs`.
- Версия для App Store — `MARKETING_VERSION` в `ios/App/App.xcodeproj/project.pbxproj`; номер сборки задание `testflight` берёт из номера запуска.
- Витрина (описание, ключевые слова, ответы анкет App Privacy и возраста, снимки 6,9″) — `app/store/`. Политика конфиденциальности — `proby/neon/privacy.html`, адрес для App Store Connect: https://fishert2812.github.io/strategy-2d/neon/privacy.html. Внутри приложения (признак `window.Capacitor`) скрыты «Обновить игру», плашка о новой версии и зов поставить игру на экран «Домой».
- Ещё не сделано (до отправки на проверку Apple): почта для связи на странице поддержки `proby/neon/support.html` (страница есть, почту даёт Роман); сообщение GDPR в аккаунте AdMob (окно согласия в игре уже вызывается, см. ниже); игра вдвоём требует сети.

## Деньги: реклама за награду и «Пропуск уровней»

Решение Романа: игра бесплатная, реклама только та, что игрок выбрал сам за награду, и разовая покупка за 3–5 $. Покупка называется «Пропуск уровней» / «Level skips» (11.12: навязанной рекламы в игре нет, имя «Без рекламы» обещало убрать то, чего игрок не видел); идентификатор товара прежний. Окно покупки — `proby/neon/magazin.js`. Рекламы между уровнями и баннеров нет и не будет. Код — `proby/neon/dengi.js`, числа и идентификаторы — `neon.json → dengi`, галочка `dengi`, сторож — `test_slova.mjs` (`test_dengi`).

Плагины (выбор 10.12.2026, оба вышли под Capacitor 9 в декабре 2026 и собираются через Swift Package Manager):

| Плагин | Версия | Почему |
|---|---|---|
| `@capacitor-community/admob` | 9.0.0 | Единственный широко используемый плагин AdMob; 9.0.0 — под Capacitor 9, iOS 16+, SDK Google внутри. Реклама за награду есть; запрос `npa: true` даёт неперсонализированную рекламу; окно отслеживания (ATT) плагин показывает только по отдельному вызову `requestTrackingAuthorization`, мы его не вызываем. |
| `@capgo/native-purchases` | 9.0.0 | StoreKit 2 напрямую, без своего сервера и без чужого аккаунта. Даёт цену из магазина, покупку и «Восстановить покупки». RevenueCat (`@revenuecat/purchases-capacitor`) требует аккаунт и ключ их сервиса; `cordova-plugin-purchase` — плагин Cordova без пакета Swift, для одной покупки лишний. |

Что стоит тестовое и меняется одной строкой, когда появятся аккаунты:

| Что | Где | Сейчас |
|---|---|---|
| Идентификатор приложения AdMob | `ios/App/App/Info.plist → GADApplicationIdentifier` и `neon.json → dengi.prilozhenie_id` | тестовый Google `ca-app-pub-3940256099942544~1458002511` |
| Блок рекламы за награду | `neon.json → dengi.nagrada_id`, затем `dengi.test: false` | тестовый Google `ca-app-pub-3940256099942544/1712485313` |
| Покупка | App Store Connect → приложение → In-App Purchases → «+» → Non-Consumable, Product ID `com.fishert2812.neon.bezreklamy`, цена 3,99 $ | товара в магазине ещё нет: строка в настройках показывает подпись из `neon.json → dengi.cena`, покупка не проходит |

- Покупку проверяют в песочнице: App Store Connect → Users and Access → Sandbox → тестовый Apple ID, сборка из TestFlight.
- `Info.plist → SKAdNetworkItems`: стоит идентификатор самой Google; с настоящим аккаунтом AdMob добавить список покупателей рекламы из руководства Google «Get started» для iOS.
- `NSUserTrackingUsageDescription` в `Info.plist` нет нарочно: отслеживания нет. В анкете App Privacy — см. `app/store/`.
- Согласие на рекламу в Европе (UMP): игра сама спрашивает Google перед первой рекламой, которую попросил игрок (`dengi.js → soglasie`: `requestConsentInfo`, при необходимости `showConsentForm`); отказ или нет ответа — рекламу не просим. Чтобы окно появлялось, при заведении AdMob включить в нём сообщение GDPR (Privacy & messaging).
