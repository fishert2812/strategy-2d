#!/usr/bin/env python3
"""Файлы «Свободного выстрела» одной выкладки приходят на телефон вместе: python3 tools/web/svob_zapas.py <папка игры на сайте> <sha>.

23.12 13:57 (UTC+8), iPhone Романа, версия 341: «STR.chasy is not a function» в каждом кадре. main.js зовёт файлы с ?v=, а файлы зовут
друг друга без номера (sim.js → './strazhi.js'). Сайт разрешает держать такой файл в запасе 10 минут, и новый sim.js встретился со старым strazhi.js.
АРИЗ: design/neon_svobodno/ariz_zapas_2312.md. Правим только копию для сайта, исходники игры остаются как есть.

1. Каждый вложенный файл (js, json, css) зовём с ?b=<sha>: у новой выкладки адреса новые, старому запасу взяться неоткуда. Воркер (sw.js) ключ ?… отбрасывает, игра без сети работает.
2. Каждый js ставит печать своей выкладки. Печатей две — файлы пришли из разных выкладок (открыл ровно в минуту выкладки): страница открывает себя заново, до трёх раз.
"""
import pathlib, re, sys

BEZ = ("menu3", "proba3")           # свои страницы проб: игра их не зовёт
BEZ_PECHATI = ("sw.js", "proba.js")  # воркер и приставка сохранений — не модули игры
VNUTRI = re.compile(r"""((?:from|import)\s*\(?\s*)(['"])(\.{1,2}/[^'"?]+\.js)\2""")
DANNYE = re.compile(r"""(['"])((?:\.\./)?[\w-]+\.(?:json|css))\1""")
SPISOK = re.compile(r"""(['"])((?:\.\./)?[\w-]+\.js)\1""")
STOROZH = """<script>
// Печати выкладок (tools/web/svob_zapas.py): две разные — файлы пришли из разных выкладок. Берём все файлы мимо запаса и открываем заново, до трёх раз. Бой не прерываем: только с дома.
// Ошибка запуска «нет сети»: файл не дошёл. Всё остальное при запуске может быть несвежим соседом из запаса (новый файл зовёт то, чего в старом нет) — лечится только свежими файлами.
window.__netSeti = function (e) { return navigator.onLine === false || !(e instanceof SyntaxError) && /module|fetch|load failed|network/i.test(String(e && e.message || e)); };
window.__svezho = function () { var u = performance.getEntriesByType('resource').map(function (r) { return r.name; }).filter(function (x) { return x.indexOf(location.origin) === 0 && /\\.(js|json|css)(\\?|$)/.test(x) && !/three\\.module/.test(x); });
  var gotovo = function () { location.reload(); }; setTimeout(gotovo, 15000);
  return Promise.all([location.href].concat(u).map(function (x) { return fetch(x, { cache: 'reload' }).then(function (r) { return r.blob(); }).catch(function () {}); })).then(gotovo, gotovo); };
(function () { var K = 'svob_smes', n = 0, t0 = Date.now(); try { n = +sessionStorage.getItem(K) || 0; } catch (_) {}
  var T = setInterval(function () { if (!window.__neon) return; var m = document.getElementById('menu');
    if (Object.keys(window.__sb || {}).length < 2) { if (n && Date.now() - t0 > 8000) { n = 0; try { sessionStorage.removeItem(K); } catch (_) {} } return; }
    if (n >= 3 || navigator.onLine === false || window.__rezhim || !m || !m.classList.contains('on') || !m.classList.contains('dom')) return;
    clearInterval(T); try { sessionStorage.setItem(K, n + 1); } catch (_) { return; } setTimeout(window.__svezho, 1000 + 2000 * n); }, 500); })();
</script>
"""


def sdelat(d, sha):
    d, b = pathlib.Path(d), "?b=" + sha
    zvonkov = pechatej = 0
    for f in sorted(d.rglob("*.js")):
        r = f.relative_to(d)
        if r.parts[0] in BEZ or f.name.startswith("test_"):
            continue
        s = f.read_text(encoding="utf-8")
        s, k = VNUTRI.subn(lambda m: m[0] if "three.module" in m[3] else f"{m[1]}{m[2]}{m[3]}{b}{m[2]}", s)
        zvonkov += k
        if r.as_posix() != "main.js":  # в main.js 'neon.json' — кнопка «Обновить игру», она просит мимо запаса сама
            s, k = DANNYE.subn(lambda m: f"{m[1]}{m[2]}{b}{m[1]}", s)
            zvonkov += k
        if r.as_posix() == "rezhimy/vhod.js":  # список файлов режимов для игры без сети
            s, k = SPISOK.subn(lambda m: f"{m[1]}{m[2]}{b}{m[1]}", s)
            zvonkov += k
        if f.name not in BEZ_PECHATI:
            s = s.rstrip("\n") + f"\n;(globalThis.__sb || (globalThis.__sb = {{}}))['{sha}'] = 1;\n"
            pechatej += 1
        f.write_text(s, encoding="utf-8")
    p = d / "index.html"
    s = p.read_text(encoding="utf-8")
    # список B бывает двух видов: в одну строку в '…' и по имени на строке в `…` (страница сама делит его по пробелам и строкам)
    s, k = re.subn(r"(const B = )(['`])([^'`]+)\2", lambda m: m[1] + m[2] + ("\n" if m[2] == "`" else " ").join(x if "three.module" in x else x + b for x in m[3].split()) + m[2], s, count=1)
    assert k == 1, "svob_zapas: в index.html нет списка B"
    s, k = re.subn(r"(get\('v'\) \|\| )Date\.now\(\)", lambda m: f"{m[1]}'{sha}'", s, count=1)  # номер один на выкладку: второй запуск берёт файлы из запаса, а не качает их заново
    assert k == 1, "svob_zapas: в index.html нет номера ?v="
    s, k = re.subn(r'<script src="proba\.js"', f'<script src="proba.js{b}"', s, count=1)
    assert k == 1, "svob_zapas: в index.html нет proba.js"
    s, k = re.subn(r'<script type="module">', lambda m: STOROZH + m[0], s, count=1)
    assert k == 1, "svob_zapas: в index.html нет входа в игру"
    # Новый файл просит у старого соседа то, чего там нет: игра не встаёт. Номер ?v= у выкладки один, и простая перезагрузка берёт тот же плохой файл из запаса,
    # поэтому при любой ошибке запуска, кроме «нет сети», берём все файлы мимо запаса: и в двух своих попытках, и по касанию игрока (приёмка 26.12, находка 1).
    # Круга нет: попытки считает сама страница (neon_zagr), после двух ждёт касания.
    s, k = re.subn(r"setTimeout\(zanovo,", "setTimeout(window.__netSeti(e) ? zanovo : window.__svezho,", s, count=1)
    assert k == 1, "svob_zapas: в index.html нет повтора загрузки"
    s, k = re.subn(r"addEventListener\('click', zanovo,", "addEventListener('click', window.__netSeti(e) ? zanovo : window.__svezho,", s, count=1)
    assert k == 1, "svob_zapas: в index.html нет повтора по касанию"
    p.write_text(s, encoding="utf-8")
    ostalos = [f"{f.relative_to(d)}: {m[3]}" for f in d.rglob("*.js") if f.relative_to(d).parts[0] not in BEZ and not f.name.startswith("test_")
               for m in VNUTRI.finditer(f.read_text(encoding="utf-8")) if "three.module" not in m[3]]
    assert not ostalos and zvonkov > 50 and pechatej > 50, f"svob_zapas: без номера остались {ostalos[:5]}, вызовов {zvonkov}, печатей {pechatej}"
    print(f"svob_zapas: {sha} в {d}, вызовов с номером {zvonkov}, печатей {pechatej}")


if __name__ == "__main__":
    sdelat(sys.argv[1], sys.argv[2])
