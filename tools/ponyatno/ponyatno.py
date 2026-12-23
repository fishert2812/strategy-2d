#!/usr/bin/env python3
"""Сторож понятности (урок L170, test_L170). Роман 22.12 19:21 о поле: «ничего не понятно»; 21:07 о финале: «не почувствовал не понял я»;
23.12 09:44 о «Грозди»: «не понятно можно выстрелы объединять с разных планет или нет»; 12:21 о «Заговоре»: «Не понятно как стратегия - работает».

Новое правило, режим или финал выходит только с паспортом design/**/ponyatno_*.json: лента из трёх кадров самой горячей секунды и ответы двух
чужих, которые игры не видели: что происходит и что делать пальцем. Оба ответа обязаны попасть в правду. Как получить: tools/ponyatno/README.md

  ponyatno.py storozh <прошлая папка svobodno> <новая папка svobodno> <папка с паспортами>
  ponyatno.py otpechatok <папка svobodno> <что нового> <лента.jpg>
  ponyatno.py samoproverka <папка с настоящим браком>
"""
import hashlib
import json
import os
import re
import sys

VOPROSY = {"proishodit": "что происходит", "delat": "что делать"}


def chitat(put):
    try:
        with open(put, encoding="utf-8") as f:
            return f.read()
    except OSError:
        return ""


def dannye(papka, imya):
    t = chitat(os.path.join(papka, imya))
    return json.loads(t) if t.strip() else {}


def rezhimy(papka):
    """Режимы, которые видит игрок: имя → слова правила."""
    r = dannye(papka, "rezhimy/spisok.json").get("rezhimy", [])
    return {q["k"]: " ".join(q.get(p, "") for p in ("sut", "shag", "shag2", "shag3")) for q in r if q.get("gotov")}


def galochki(papka):
    """Включённые у всех галочки боя и их разделы чисел: «sv_iskra» → «svob.iskra»."""
    r = dannye(papka, "neon.json").get("opyty", [])
    return {q["k"]: q["vyklyuchatel"] for q in r if q.get("vyklyuchatel", "").startswith("svob.") and not q.get("vykl")}


def chisla(papka, k):
    """Имена чисел режима. Починка добавляет одно-два, новое правило — сразу горсть (огонь хода «Заговора»: шесть)."""
    q = dannye(papka, "rezhimy/rezhimy.json").get(k, {})
    return {i for i in q if i != "_"} if isinstance(q, dict) else set()


def slova(t):
    return set(re.findall(r"[а-яё]{4,}", t.lower()))


def novoe(bylo, stalo):
    """Что игрок увидит впервые: режим, правило режима другими словами, включённый закон боя, другой финал."""
    itog = []
    r0, r1 = rezhimy(bylo), rezhimy(stalo)
    for k, t in r1.items():
        if k not in r0:
            itog.append(k)
        elif len(slova(t) ^ slova(r0[k])) >= 4 or len(chisla(stalo, k) ^ chisla(bylo, k)) >= 5:  # другое слово или одно число — починка
            itog.append(k)
    g0 = galochki(bylo)
    itog += [k for k in galochki(stalo) if k not in g0]
    f0, f1 = (set(chitat(os.path.join(p, "final_pohoda.js")).splitlines()) for p in (bylo, stalo))
    if len(f1 - f0) >= 15:
        itog.append("final")
    return itog


def otpechatok(papka, chto, lenta):
    """Лента привязана к правилу: поменяли код режима или числа закона после съёмки — снимай заново."""
    if chto == "final":
        kod = chitat(os.path.join(papka, "final_pohoda.js"))
    elif chto.startswith("sv_"):
        q = dannye(papka, "neon.json")
        for k in galochki(papka).get(chto, "svob." + chto[3:]).split("."):
            q = q.get(k, {}) if isinstance(q, dict) else {}
        q = {k: v for k, v in q.items() if k != "vkl"} if isinstance(q, dict) else q
        kod = json.dumps(q, ensure_ascii=False, sort_keys=True)
    else:
        kod = chitat(os.path.join(papka, f"rezhimy/{chto}.js")) + rezhimy(papka).get(chto, "")
    with open(lenta, "rb") as f:
        return hashlib.sha256(kod.encode() + f.read()).hexdigest()[:16]


def izyan(put, papka):
    """Почему паспорт не годен; пустая строка — годен."""
    p = json.loads(chitat(put))
    lenta = os.path.join(os.path.dirname(put), p.get("lenta") or "-")
    if not os.path.isfile(lenta):
        return "нет ленты кадров"
    if otpechatok(papka, p["novoe"], lenta) != p.get("otpechatok"):
        return "лента снята с другой версии правила: сними заново"
    pravda, otvety = p.get("pravda") or {}, p.get("otvety") or []
    if any(not pravda.get(v) for v in VOPROSY):
        return "не записана правда: что происходит и что делать"
    if len(otvety) < 2 or len({json.dumps(o, sort_keys=True) for o in otvety}) < 2:
        return "нужны ответы двух разных чужих"
    for i, o in enumerate(otvety, 1):
        if not o.get("ne_ponyal"):
            return f"чужой {i}: не записано, чего он не понял"
        for v, imya in VOPROSY.items():
            t = o.get(v, "").lower().replace("ё", "е")
            if len(t) < 20:
                return f"чужой {i}: нет ответа, {imya}"
            for gruppa in pravda[v]:  # из каждой группы хватает одного корня
                if not any(k.lower().replace("ё", "е") in t for k in gruppa):
                    return f"чужой {i} не назвал «{gruppa[0]}» ({imya}): «{o[v][:140]}»"
    return ""


def pasporta(papka):
    return [os.path.join(d, f) for d, _, ff in os.walk(papka) for f in ff if re.fullmatch(r"ponyatno_.*\.json", f)]


def storozh(bylo, stalo, papka):
    n = novoe(bylo, stalo)
    if not n:
        print("  ок test_L170: новых правил, режимов и финала нет")
        return 0
    vse, plokho = [(f, json.loads(chitat(f)).get("novoe")) for f in pasporta(papka)], 0
    for k in n:
        prichiny = [(izyan(f, stalo), f) for f, chto in vse if chto == k]
        goden = next((f for q, f in prichiny if not q), None)
        if goden:
            print(f"  ок test_L170: «{k}» — двое чужих поняли без подсказки ({goden})")
            continue
        plokho += 1
        print(f"  ПРОВАЛ test_L170: «{k}» — новое для игрока, " + ("; ".join(q for q, _ in prichiny) or "паспорта понятности нет")
              + ". Что делать: tools/ponyatno/README.md")
    return plokho


def samoproverka(papka):
    """Настоящие ответы чужих 23.12: «Заговор» до огня хода обязан дать красное (никто не увидел, что ходят по очереди), обычный бой — зелёное."""
    import tempfile
    brak, obychnyj = (json.loads(chitat(os.path.join(papka, f"obrazec_{f}.json"))) for f in ("zagovor_do_ognya", "obychnyj_boj"))
    lenta, o = os.path.join(papka, brak["lenta"]), []
    with tempfile.TemporaryDirectory() as t:
        def igra(imya, spisok, opyty=(), final="", kod="pravilo 1", chisel=1):
            d = os.path.join(t, imya)
            os.makedirs(os.path.join(d, "rezhimy"), exist_ok=True)
            for f, s in (("rezhimy/spisok.json", json.dumps({"rezhimy": spisok})), ("neon.json", json.dumps({"opyty": list(opyty)})),
                         ("final_pohoda.js", final), ("rezhimy/rezhimy.json", json.dumps({"zagovor": {f"ch{i}": i for i in range(chisel)}})), ("rezhimy/zagovor.js", kod)):
                with open(os.path.join(d, f), "w", encoding="utf-8") as w:
                    w.write(s)
            return d
        zag = {"k": "zagovor", "gotov": True, "sut": "Время стоит. Построй дорогу из чужих планет"}
        pusto, est = igra("pusto", []), igra("est", [zag])
        verno = [{"ne_ponyal": i, **{v: f"{i} " + ", ".join(g[0] for g in brak["pravda"][v]) + ", это видно на кадрах" for v in VOPROSY}} for i in "12"]
        put = os.path.join(t, "ponyatno_proba.json")
        os.symlink(os.path.abspath(lenta), os.path.join(t, "lenta.jpg"))

        def zhdu(chto, pravka, krasnoe, papka_igry=est):
            p = {**brak, "lenta": "lenta.jpg", "otpechatok": otpechatok(est, "zagovor", lenta), **pravka}
            with open(put, "w", encoding="utf-8") as f:
                json.dump(p, f, ensure_ascii=False)
            if bool(izyan(put, papka_igry)) != krasnoe:
                o.append(chto)
        zhdu("«Заговор» до огня хода прошёл с настоящими ответами чужих", {}, True)
        zhdu("исправный паспорт не принят", {"otvety": verno}, False)
        zhdu("один чужой вместо двух прошёл", {"otvety": verno[:1]}, True)
        zhdu("один ответ, записанный дважды, прошёл", {"otvety": verno[:1] * 2}, True)
        zhdu("понял правило, но не понял, что делать — прошло", {"otvety": [verno[0], {**verno[1], "delat": "Посмотрел бы, что будет дальше, на следующем кадре"}]}, True)
        zhdu("обычный бой, который поняли оба чужих, не принят", {k: obychnyj[k] for k in ("pravda", "otvety")}, False)
        zhdu("лента от прошлого правила прошла", {"otvety": verno}, True, igra("drugoj", [zag], kod="pravilo 2"))
        svoj = {"k": "sv_iskra", "vyklyuchatel": "svob.iskra"}
        for chto, a, b, zhdem in (
                ("новый режим", pusto, est, ["zagovor"]),
                ("другие слова правила", est, igra("slova", [{**zag, "sut": "Ходите по очереди. Огонь показывает твой ход"}]), ["zagovor"]),
                ("новое правило теми же словами", est, igra("ogon", [zag], chisel=7), ["zagovor"]),
                ("починка кода режима", est, igra("pochinka", [zag], kod="pravilo 1 bez poloma", chisel=4), []),
                ("закон включён", igra("vykl", [], [{**svoj, "vykl": True}]), igra("vkl", [], [svoj]), ["sv_iskra"]),
                ("закон за выключенной галочкой", pusto, igra("proba", [], [{**svoj, "vykl": True}]), []),
                ("другой финал", pusto, igra("final", [], final="\n".join(f"stroka {i}" for i in range(20))), ["final"])):
            if novoe(a, b) != zhdem:
                o.append(f"{chto}: ждал {zhdem}, вышло {novoe(a, b)}")
    for x in o:
        print(f"  ПРОВАЛ test_L170_samoproverka: {x}")
    if not o:
        print("  ок test_L170_samoproverka: «Заговор» до огня хода и 4 испорченных паспорта дали красное, обычный бой и исправный прошли; новое отличено от починки (7 примеров)")
    return len(o)


if __name__ == "__main__":
    chto, a = (sys.argv[1] if len(sys.argv) > 1 else ""), sys.argv[2:]
    if chto == "otpechatok":
        print(otpechatok(*a))
        sys.exit(0)
    sys.exit(1 if {"storozh": storozh, "samoproverka": samoproverka}[chto](*a) else 0)
