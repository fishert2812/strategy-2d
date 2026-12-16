#!/usr/bin/env python3
"""Сторож новинок (урок L167, test_L167). Роман 02.12 21:52 про незаказанную музыку и «удар в такт»: «дебильная музыка.
Это мне идея не нравится хаос» — наше правило с того дня: незаказанная новинка приходит выключенной.
16.12 аудит: PR 2030 включил сразу 6 механик «Свободного выстрела» (прошивка, коридор, засада, осада, сжатие, догон).

PR красный, если в json «Неона» (proby/neon/**) появился переключатель "vkl": true, которого в базе не было или он был
выключен, и в сообщениях коммитов нет строки «Включено по слову Романа: «…» дд.мм». Запуск: novinki_storozh.py <база> | --samoproverka
"""
import json
import re
import subprocess
import sys


def vklyucheno(dannye, put=""):
    """Пути всех переключателей "vkl": true."""
    naideno = set()
    if isinstance(dannye, dict):
        if dannye.get("vkl") is True:
            naideno.add(put or ".")
        for k, v in dannye.items():
            naideno |= vklyucheno(v, f"{put}.{k}")
    elif isinstance(dannye, list):
        for i, v in enumerate(dannye):
            naideno |= vklyucheno(v, f"{put}[{i}]")
    return naideno


def novye(bylo, stalo):
    """Переключатели, которые PR включил: в базе их не было или они были выключены."""
    return sorted(vklyucheno(stalo) - vklyucheno(bylo))


def slovo_romana(soobshcheniya):
    return bool(re.search(r"(?m)^Включено по слову Романа:.*«[^»]{5,}».*\b\d{1,2}\.\d{2}\b", soobshcheniya))


def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True).stdout


def chitat(tekst):
    try:
        return json.loads(tekst) if tekst.strip() else {}
    except ValueError:
        return {}


def test_L167(baza):
    fajly = [f for f in git("diff", "--name-only", f"{baza}...HEAD").splitlines()
             if f.startswith("proby/neon/") and f.endswith(".json") and git("ls-tree", "HEAD", f)]
    tochka = git("merge-base", baza, "HEAD").strip()
    vkl = [(f, p) for f in fajly for p in novye(chitat(git("show", f"{tochka}:{f}")), chitat(git("show", f"HEAD:{f}")))
           if git("ls-tree", tochka, f)]  # новый файл-копия целиком (новая проба) не в счёт: её нет у игрока по умолчанию
    print(f"  паспорт: json «Неона» в PR {len(fajly)}, включено новых переключателей {len(vkl)}")
    if not vkl:
        print("  ок test_L167: новых включённых новинок нет")
        return 0
    if slovo_romana(git("log", "--format=%B", f"{baza}..HEAD")):
        print(f"  ок test_L167: {len(vkl)} новинок включено по слову Романа (строка в коммите)")
        return 0
    print("  ПРОВАЛ test_L167: новинка включена сразу, а слова Романа нет:")
    for f, p in vkl:
        print(f"    {f}: {p}.vkl = true")
    print("    Сделай: поставь \"vkl\": false (Роман включит галочкой), или добавь в сообщение коммита строку")
    print("    «Включено по слову Романа: «его слова» дд.мм».")
    return 1


def samoproverka():
    bylo = {"svob": {"shajba": {"vkl": False}, "koridor": {"vkl": True}}}
    o = []
    if novye(bylo, {"svob": {"shajba": {"vkl": False}, "koridor": {"vkl": True}, "zasada": {"vkl": True}}}) != [".svob.zasada"]:
        o.append("новая включённая механика не замечена")
    if novye(bylo, {"svob": {"shajba": {"vkl": True}, "koridor": {"vkl": True}}}) != [".svob.shajba"]:
        o.append("включение выключенной механики не замечено")
    if novye(bylo, {"svob": {"shajba": {"vkl": False}, "koridor": {"vkl": True}, "osada": {"vkl": False}}}):
        o.append("выключенная новинка принята за включённую")
    if novye(bylo, {"svob": {"shajba": {"vkl": False}, "koridor": {"vkl": True, "sila": 2}}}):
        o.append("правка числа старой механики принята за новинку")
    if slovo_romana("Засада\n\nВключено по слову Романа: давай") or slovo_romana("Включено по слову Романа: «включай засаду»"):
        o.append("строка без цитаты или без даты принята за слово Романа")
    if not slovo_romana("Засада\n\nВключено по слову Романа: «включай засаду сразу» 16.12 20:22"):
        o.append("настоящая строка со словом Романа не принята")
    for x in o:
        print(f"  ПРОВАЛ test_L167_samoproverka: {x}")
    if not o:
        print("  ок test_L167_samoproverka: 2 включённые новинки и 2 ложные строки дали красное, 3 исправных примера прошли")
    return 1 if o else 0


if __name__ == "__main__":
    sys.exit(samoproverka() if sys.argv[1:] == ["--samoproverka"] else test_L167(sys.argv[1]))
