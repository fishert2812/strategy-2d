# Strategy 2D

2D-стратегия для iPhone на Godot. Правила проекта — `docs/pravila_proekta.md`, справочник — `docs/spravochnik.md`.

## Что где лежит (на 01.12.2026)

Ничего не удалено: все игры живут в одном репозитории, каждая в своей папке и по своему адресу.

| Игра | Папка | Адрес | Состояние |
|---|---|---|---|
| «Башни на столе», вязаный вид (Three.js) | `proby/bashni/` | https://fishert2812.github.io/strategy-2d/bashni/ | версия 1 зафиксирована 01.12.2026, не трогаем без слова Романа |
| «Башни · неон» (Three.js), форк «Башен» | `proby/neon/` | https://fishert2812.github.io/strategy-2d/neon/ | идёт работа с 01.12.2026, версии в `proby/neon/VERSIONS.md` |
| «Неон, первая версия» (копия main `97fdda2`, для сравнения) | `proby/neon1/` | https://fishert2812.github.io/strategy-2d/neon1/ | не менять |
| «Капля по книге» (Three.js) | `proby/zaplyv/kaplya/` | https://fishert2812.github.io/strategy-2d/zaplyv/kaplya/ | на паузе с 01.12.2026 |
| «Заплыв» и книга (Three.js) | `proby/zaplyv/`, `proby/zaplyv/kniga/` | https://fishert2812.github.io/strategy-2d/zaplyv/ и …/zaplyv/kniga/ | на паузе |
| «Война троп» (Godot) | `scenes/`, `scripts/`, `data/` | https://fishert2812.github.io/strategy-2d/ | на паузе |
| «Ручьи» (Godot, проба) | `proby/streams.*` | https://fishert2812.github.io/strategy-2d/ruchi/ | проба |

Последнее состояние «Капли» перед паузой — коммит `6f5563b` в `main` (слияние PR 629, 29.11.2026). Вернуться к нему: `git checkout 6f5563b`.
История git хранит каждую версию, выкладка `web.yml` кладёт все папки на адрес при каждом слиянии в `main`.

Проверка «Башен»: `node proby/bashni/test_bashni.mjs` (шаг `tools/checks/210_bashni.sh`); «Неона»: `node proby/neon/test_neon.mjs` (шаг `211_neon.sh`).
