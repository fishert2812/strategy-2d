#!/usr/bin/env python3
"""Сторож АРИЗ (урок L166, test_L166). Правило Романа 11.12 22:30: «Все что вносится в игру! Все задачи творческие!!…
Только полное глубокое мышление по триз дает творчески достойный результат! Исполнение плана тоже требует творческого
подхода!!! Как это сделать! Должно быть описано тоже!!!»

PR, который меняет код или числа «Неона» (proby/neon/**, не тесты), обязан нести документ АРИЗ:
  а) файл design/**/ariz*.md в этом же PR, или
  б) строку «АРИЗ: design/…/ariz….md» в сообщении коммита — документ уже лежит в базе (main).
Документ годен, если в нём есть все разделы (RAZDELY), слова Романа в кавычках с датой, 3–5 решений,
и он кончается блоком «Для Романа» короткими предложениями (ASD-STE100: не меньше 80 % до 20 слов).
Шаблон: docs/ariz_shablon.md. Запуск: ariz_storozh.py <база> | ariz_storozh.py --samoproverka
"""
import re
import subprocess
import sys

# ключ — часть заголовка (строчными), имя — как раздел назван в шаблоне
RAZDELY = [("задача словами романа", "Задача словами Романа"), ("противореч", "Противоречие"), ("икр", "ИКР"),
           ("ресурс", "Ресурсы"), ("решени", "Решения"), ("выбор", "Выбор"), ("исполнени", "Исполнение"),
           ("проба", "Проба"), ("критик", "Критик новизны"), ("для романа", "Для Романа")]
MIN_ZNAKOV = 60      # раздел короче — пустышка
SLOV_V_PREDL = 20    # ASD-STE100: предложение до 20 слов
DOLYA_KOROTKIH = 0.8  # Роман 11.12 22:23: «по асд Сте 100 80%»


def igra(put):
    """Файл игры: код или числа «Неона». Тесты, замеры (.mjs) и тексты .md — нет."""
    if not put.startswith("proby/neon/"):
        return False
    imya = put.rsplit("/", 1)[-1]
    return bool(re.search(r"\.(js|json|html|css)$", imya)) and not imya.startswith(("test_", "proverka_"))


def dok_ariz(put):
    return bool(re.fullmatch(r"design/(.+/)?ariz[^/]*\.md", put))


def razobrat(tekst):
    """Список (уровень, заголовок, тело) по заголовкам markdown."""
    chasti, tek = [], None
    for stroka in tekst.splitlines():
        m = re.match(r"(#{1,6})\s+(.*)", stroka)
        if m:
            tek = [len(m.group(1)), m.group(2).strip(), []]
            chasti.append(tek)
        elif tek:
            tek[2].append(stroka)
    return [(u, z, "\n".join(t)) for u, z, t in chasti]


def poroki(tekst):
    """Чего не хватает документу АРИЗ. Пустой список — документ годен."""
    chasti, ploho = razobrat(tekst), []
    nashli = {}
    for i, (ur, zag, telo) in enumerate(chasti):
        z = zag.lower()
        for klyuch, imya in (RAZDELY if ur >= 2 else []):  # заголовок документа (#) разделом не считается
            if klyuch in z and imya not in nashli and not (klyuch == "решени" and "выбор" in z):
                # тело раздела — до следующего заголовка того же или старшего уровня (подзаголовки входят)
                konec = next((j for j in range(i + 1, len(chasti)) if chasti[j][0] <= ur), len(chasti))
                polnoe = telo + "\n" + "\n".join("#" * u + " " + zz + "\n" + t for u, zz, t in chasti[i + 1:konec])
                nashli[imya] = (i, konec, polnoe)
                break
    for _, imya in RAZDELY:
        if imya not in nashli:
            ploho.append(f"нет раздела «{imya}»")
        elif len(re.sub(r"\s", "", nashli[imya][2])) < MIN_ZNAKOV:
            ploho.append(f"раздел «{imya}» пуст (меньше {MIN_ZNAKOV} знаков)")
    if ploho:
        return ploho
    zadacha = nashli["Задача словами Романа"][2]
    if not re.search(r"«[^»]{15,}»", zadacha) or not re.search(r"\b\d{1,2}\.\d{2}\b", zadacha):
        ploho.append("в «Задаче словами Романа» нет его слов в кавычках «…» с датой (дд.мм)")
    n = len(re.findall(r"(?m)^(?:\s{0,3}\d+[.)]\s|#{2,6}\s)", nashli["Решения"][2]))
    if not 3 <= n <= 5:
        ploho.append(f"в «Решениях» {n} решений, нужно 3–5 (нумерованный список или подзаголовки)")
    if nashli["Для Романа"][1] != len(chasti):
        ploho.append("блок «Для Романа» не в конце документа")
    predl = [p for p in re.split(r"(?<=[.!?…])\s+|\n+", re.sub(r"[#*`|>-]", " ", nashli["Для Романа"][2])) if p.split()]
    korotkih = sum(1 for p in predl if len(p.split()) <= SLOV_V_PREDL)
    if predl and korotkih / len(predl) < DOLYA_KOROTKIH:
        ploho.append(f"в «Для Романа» коротких предложений (до {SLOV_V_PREDL} слов) {korotkih} из {len(predl)}, нужно ≥ 80 %")
    return ploho


def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True).stdout


def test_L166(baza):
    fajly = [f for f in git("diff", "--name-only", f"{baza}...HEAD").splitlines() if f]
    igrovye = [f for f in fajly if igra(f)]
    if not igrovye:
        print(f"  ок test_L166: игру PR не меняет (файлов в PR {len(fajly)}) — документ АРИЗ не нужен")
        return 0
    kandidaty = [(f, git("show", f"HEAD:{f}")) for f in fajly if dok_ariz(f) and git("ls-tree", "HEAD", f)]
    for put in re.findall(r"(?m)^АРИЗ:\s*(\S+)", git("log", "--format=%B", f"{baza}..HEAD")):
        v_baze = git("show", f"{baza}:{put}") if dok_ariz(put) else ""
        kandidaty.append((put + " (ссылка)", v_baze))
    godnye = [p for p, t in kandidaty if t and not poroki(t)]
    print(f"  паспорт: файлов игры в PR {len(igrovye)} (например {igrovye[0]}), документов АРИЗ {len(kandidaty)}, годных {len(godnye)}")
    if godnye:
        print(f"  ок test_L166: правка игры идёт с документом АРИЗ {godnye[0]}")
        return 0
    print("  ПРОВАЛ test_L166: PR меняет игру, а годного документа АРИЗ нет.")
    for p, t in kandidaty:
        print(f"    {p}: " + ("; ".join(poroki(t)) if t else "нет в main или имя не design/**/ariz*.md"))
    print("    Сделай: напиши design/<тема>/ariz_<имя>.md по шаблону docs/ariz_shablon.md ДО сборки и положи в этот PR,")
    print("    или добавь в сообщение коммита строку «АРИЗ: design/…/ariz_….md» на документ из main.")
    return 1


PRIMER = """# Пример
## Задача словами Романа
Роман 16.12 20:22: «Почему они такие не творческие получаются? А как так я же просил сделать это!»
## Противоречие
Правило должно быть в голове у каждого исполнителя, и его не должно быть там, потому что память теряется.
## ИКР
Проверка сама не пускает правку игры без документа. Никто ничего не помнит и не повторяет.
## Ресурсы
Шаги tools/checks, сообщения коммитов, папка design, стоп-хук сдачи, проверка CI на каждом PR.
## Решения
1. Сторож в check.sh читает список файлов PR и ищет документ.
2. Хук сессии не даёт начать правку кода без документа.
3. Бот в GitHub закрывает PR без документа.
## Выбор
Решение 1. Оно работает в CI и у автора. Оно не требует новых прав и новых сервисов.
## Исполнение
Один файл python с проверкой разделов. Один шаг в tools/checks. Самопроверка на испорченных примерах.
## Проба
Запускаем шаг на PR без документа: красное. Запускаем на PR с документом: зелёное. Числа в паспорте.
## Критик новизны
Критик: решение 1 обычное, но оно держит правило само. Смелее решение 2, его берём следующим шагом.
## Для Романа
Правка игры без документа АРИЗ не проходит проверку. Ты больше не повторяешь это правило.
"""


def samoproverka():
    def bez(imya):  # пример без раздела
        return re.sub(rf"## {imya}\n[^#]*", "", PRIMER)
    plohie = {f"нет раздела «{i}»": bez(i) for _, i in RAZDELY}
    plohie["два решения"] = PRIMER.replace("3. Бот в GitHub закрывает PR без документа.\n", "")
    plohie["шесть решений"] = PRIMER.replace("## Выбор", "4. Ещё.\n5. Ещё.\n6. Ещё.\n## Выбор")
    plohie["нет слов Романа"] = PRIMER.replace("«", "").replace("»", "")
    plohie["нет даты"] = PRIMER.replace("16.12 20:22", "вчера")
    plohie["пустой раздел"] = re.sub(r"(## ИКР\n)[^#]*", r"\1Будет.\n", PRIMER)
    plohie["«Для Романа» не в конце"] = PRIMER + "## Приложение\nТаблица замеров.\n"
    plohie["длинные предложения Роману"] = re.sub(r"(## Для Романа\n)[^#]*", r"\1" + ("слово " * 30 + ". ") * 3 + "\n", PRIMER)
    oshibki = [f"испорченный пример прошёл: {k}" for k, t in plohie.items() if not poroki(t)]
    if poroki(PRIMER):
        oshibki.append("исправный пример не прошёл: " + "; ".join(poroki(PRIMER)))
    try:
        shablon = open("docs/ariz_shablon.md", encoding="utf-8").read()
        if [p for p in poroki(shablon) if p.startswith("нет раздела")]:
            oshibki.append("в docs/ariz_shablon.md не все разделы: " + "; ".join(poroki(shablon)))
    except OSError:
        oshibki.append("нет docs/ariz_shablon.md")
    da = ["proby/neon/main.js", "proby/neon/svobodno/neon.json", "proby/neon/index.html"]
    net = ["proby/neon/test_imena.mjs", "proby/neon/svobodno/test_svob_duel.mjs", "proby/neon/progon.mjs",
           "app/sobrat.sh", "server/yashchik/pravila.js", "design/neon_svobodno/ariz_x.md", "tools/checks/22_ariz.sh"]
    oshibki += [f"файл игры не замечен: {f}" for f in da if not igra(f)]
    oshibki += [f"не игра принята за игру: {f}" for f in net if igra(f)]
    if not dok_ariz("design/neon_svobodno/ariz_pricel.md") or dok_ariz("docs/ariz_shablon.md") or dok_ariz("design/a/plan.md"):
        oshibki.append("имя документа АРИЗ распознано неверно")
    for o in oshibki:
        print(f"  ПРОВАЛ test_L166_samoproverka: {o}")
    if not oshibki:
        print(f"  ок test_L166_samoproverka: {len(plohie)} испорченных документов дали красное, исправный прошёл, файлы игры отличены ({len(da)} да, {len(net)} нет)")
    return 1 if oshibki else 0


if __name__ == "__main__":
    sys.exit(samoproverka() if sys.argv[1:] == ["--samoproverka"] else test_L166(sys.argv[1]))
