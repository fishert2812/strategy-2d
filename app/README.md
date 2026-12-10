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
- Ещё не сделано (до отправки на проверку Apple): снимки экрана и описание для витрины, адрес политики конфиденциальности, возрастной рейтинг; убрать внутри приложения подсказку «Поставь игру на экран „Домой“» и кнопку «Обновить игру»; игра вдвоём требует сети. Реклама и покупки — отдельный шаг.
