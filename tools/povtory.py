# povtory.py — защита от повторов (урок L048). Роман 25.11 10:29: «Уже который раз меню поправить прошу в чем проблема?
# То нужно какое то правило на подобные проблемы? Потому что не решаются уже который раз».
# Правило (наше, с 25.11): просьба Романа, повторённая второй раз, — issue с меткой povtor (в теле «повтор #N» первой просьбы).
# Через сутки у неё должен быть урок: строка в lessons.md с номером этой issue и защитой test_Lxxx, которая есть в коде,
# и хозяин — тред, указанный в issue строкой «хозяин: …». Иначе metrics.py ставит остановку новых задач.
# Черновики уроков (М9, наше правило с 29.11.2026: урок и сторож только на повторившуюся ошибку): остановку даёт только
# черновик о повторе ошибки с уже закрытым уроком — в заголовке или теле «повтор L017», и строка L017 есть в lessons.md.
# Одноразовые автоматические черновики («Слит без зелёной проверки», «Красный main») новые задачи не останавливают.
# python3 -I tools/povtory.py --selftest — самопроверка на нарочно сломанных примерах.
import datetime as dt, re, sys

DAY = dt.timedelta(days=1)


def when(s):
    return dt.datetime.fromisoformat(s.replace("Z", "+00:00"))


def causes(issues, lessons, code, now):
    """issues — открытые issue с меткой povtor; lessons — текст lessons.md; code — тексты защит. Вернёт список причин остановки."""
    out = []
    for i in issues:
        n, body = i["number"], i.get("body") or ""
        if now - when(i["created_at"]) <= DAY:
            continue
        row = next((l for l in lessons.splitlines() if re.match(r"\| L\d{3} \|", l) and re.search(r"#%d\b" % n, l)), None)
        lid = re.match(r"\| (L\d{3}) \|", row).group(1) if row else None
        if not re.search(r"хозяин:\s*\S", body, re.I):
            out.append("повтор #%d без хозяина-треда больше суток" % n)
        elif not lid:
            out.append("повтор #%d без урока в lessons.md больше суток" % n)
        elif not re.search(r"test_%s\b" % lid, code):
            out.append("повтор #%d: урок %s без защиты test_%s" % (n, lid, lid))
    return out


def draft_causes(drafts, lessons, now):
    """drafts — issue с меткой lesson-draft; lessons — текст lessons.md. Вернёт причины остановки: только повторы закрытых уроков."""
    closed = set(re.findall(r"^\| (L\d{3}) \|", lessons, re.M))
    out = []
    for d in drafts:
        if d.get("state", "open") != "open" or now - when(d["created_at"]) <= 3 * DAY:
            continue
        hit = [l for l in re.findall(r"(?<!не )повтор\w*(?:\s+урока)?[\s:(«]+(L\d{3})\b", d.get("title", "") + "\n" + (d.get("body") or ""), re.I) if l in closed]
        if hit:
            out.append("черновик урока #%d о повторе %s открыт больше трёх дней" % (d["number"], hit[0]))
    return out


# Виды ошибок (урок L169). С 24.11 по 23.12 Роман нашёл десятки ошибок, а в issue не попала ни одна: сборщик работал, но слов Романа
# не видел. Теперь один вид ошибки — одна issue с меткой roman-bug. В теле: «вид: слово», «хозяин: тред», «защита: нет» или
# «защита: L168 с 2026-12-23», при нужде «срок: 2026-12-30 почему», и по строке на каждый случай: «- 2026-12-23 12:25 «слова»».
# Два случая одного вида без урока или новый случай после защиты — через три дня встаёт только эта тема: metrics.py вешает на issue
# метку stop-tema, и PR с НОВИНКОЙ, который трогает файлы темы (строка «тема: rezhimy/»), красный (шаг tema). Починки, проба и другие
# темы идут: правило Романа 18.12 «не вставать». Перенос срока виден на странице «Мерила».
CASE = re.compile(r"^- (\d{4}-\d\d-\d\d)(?: (\d\d:\d\d))?\b", re.M)


def den(s, t="00:00"):
    """Дата и время Романа (UTC+8)."""
    return dt.datetime.fromisoformat("%sT%s:00+08:00" % (s, t or "00:00"))


def vid(issue):
    """Разбор issue вида ошибки или None, если это обычная issue."""
    body = issue.get("body") or ""
    name = re.search(r"^вид:\s*(\S+)", body, re.M | re.I)
    if not name:
        return None
    z = re.search(r"^защита:\s*(L\d{3})\s+с\s+(\d{4}-\d\d-\d\d)(?: (\d\d:\d\d))?", body, re.M | re.I)
    srok = re.search(r"^срок:\s*(\d{4}-\d\d-\d\d)\s+\S+", body, re.M | re.I)
    return {"n": issue["number"], "vid": name.group(1), "sluchai": sorted(den(*c) for c in CASE.findall(body)),
            "urok": z and z.group(1), "s": z and den(z.group(2), z.group(3)), "srok": srok and den(srok.group(1)),
            "zavedena": when(issue["created_at"]), "hozyain": bool(re.search(r"^хозяин:\s*\S", body, re.M | re.I))}


def vidy(issues, lessons, code):
    """Открытые долги: [(текст, крайний срок)]. Долга нет, если вид случился один раз или защита держит."""
    out = []
    for v in filter(None, map(vid, issues)):
        if v["urok"]:
            if not re.search(r"^\| %s \|" % v["urok"], lessons, re.M) or not re.search(r"test_%s\b" % v["urok"], code):
                posle, chto = v["sluchai"], "защита %s названа, а в main её нет" % v["urok"]
            else:
                posle, chto = [c for c in v["sluchai"] if c > v["s"]], "повтор после защиты %s: она не держит" % v["urok"]
        else:
            posle, chto = v["sluchai"][1:], "случаев %d, защиты нет" % len(v["sluchai"])
        if posle:
            hoz = "" if v["hozyain"] else ", хозяина нет"
            out.append(("вид «%s» (#%d): %s%s" % (v["vid"], v["n"], chto, hoz), v["srok"] or max(posle[0], v["zavedena"]) + 3 * DAY))
    return out


def razobrano(issues):
    """До какого времени разобраны слова Романа: строка «разобрано до: 2026-12-23 12:40» в issue с меткой roman-razbor."""
    for i in issues:
        m = re.search(r"разобрано до:\s*(\d{4}-\d\d-\d\d) (\d\d:\d\d)", i.get("body") or "")
        if m:
            return den(*m.groups())
    return None


def prosrocheno(issues, lessons, code, now):
    """Номера issue, чья тема стоит: долг старше срока."""
    return {n for i in issues for n in [i["number"]] if any(now > s for _, s in vidy([i], lessons, code))}


def novinki(bylo, stalo):
    """Новинки PR: галочки sv_*, которых в neon.json не было или которые были выключены, а теперь включены."""
    kl = lambda d: {o["k"]: not o.get("vykl") for o in d.get("opyty", []) if str(o.get("k", "")).startswith("sv_")}
    a, b = kl(bylo), kl(stalo)
    return sorted(k for k in b if k not in a or (b[k] and not a[k]))


def tema_stoit(issues, nov, fajly):
    """Почему новинке нельзя: тексты по issue с меткой stop-tema, чью тему трогает PR. Нет новинки — нет и причин."""
    out = []
    for i in issues if nov else []:
        t = re.search(r"^тема:\s*(\S+)", i.get("body") or "", re.M | re.I)
        svoi = [f for f in fajly if t and re.search(t.group(1), f)]
        if svoi:
            out.append("#%d %s — новинка %s трогает %s" % (i["number"], i["title"], ", ".join(nov), svoi[0]))
    return out


if __name__ == "__main__" and "--selftest" in sys.argv:
    now = when("2026-11-27T00:00:00Z")
    good = {"number": 7, "created_at": "2026-11-25T02:30:00Z", "body": "повтор #3\nхозяин: Перестроить меню паузы"}
    L = "| L037 | Роман: меню снова (#7) | … | `test_L037` |"
    cases = [("всё есть", [good], L, "test_L037", 0),
             ("нет хозяина", [dict(good, body="повтор #3")], L, "test_L037", 1),
             ("нет урока", [good], "| L037 | другое | … |", "test_L037", 1),
             ("урок без защиты", [good], L, "", 1),
             ("моложе суток не трогаем", [dict(good, created_at="2026-11-26T12:00:00Z", body="")], "", "", 0)]
    bad = 0
    for name, iss, les, code, want in cases:
        got = len(causes(iss, les, code, now))
        ok = (got > 0) == (want > 0)
        print(("  ок   " if ok else "  ПРОВАЛ ") + "test_L048: %s — причин %d" % (name, got))
        bad += not ok
    old = {"number": 9, "state": "open", "created_at": "2026-11-23T00:00:00Z", "title": "Черновик урока: повтор L037", "body": ""}
    dcases = [("повтор закрытого урока старше трёх дней", old, 1),
              ("повтор назван в теле", dict(old, title="Черновик урока: меню", body="Это повтор L037: меню снова."), 1),
              ("повтор урока через двоеточие", dict(old, title="Черновик урока: меню", body="повтор урока: L037"), 1),
              ("«не повтор L037» не останавливает", dict(old, title="Черновик урока: меню", body="Это не повтор L037."), 0),
              ("обычный автоматический черновик не останавливает", dict(old, title="Черновик урока: Слит без зелёной проверки: PR #5", body="…"), 0),
              ("красный main не останавливает", dict(old, title="Черновик урока: Красный main на abc1234"), 0),
              ("повтор урока, которого нет в lessons.md", dict(old, title="Черновик урока: повтор L999"), 0),
              ("повтор моложе трёх дней", dict(old, created_at="2026-11-25T00:00:00Z"), 0),
              ("закрытый черновик-повтор", dict(old, state="closed"), 0)]
    for name, d, want in dcases:
        got = len(draft_causes([d], L, now))
        ok = got == want
        print(("  ок   " if ok else "  ПРОВАЛ ") + "М9: %s — причин %d" % (name, got))
        bad += not ok
    # test_L169: виды ошибок, срок и узкая остановка
    T = lambda body, created="2026-11-20T00:00:00Z": [{"number": 5, "title": "Вид", "created_at": created, "body": body}]
    D2 = "вид: obrazec\nхозяин: Меню\nтема: /dom_\nзащита: %s\n- 2026-11-20 10:00 «хуже эскиза»\n- 2026-11-21 «опять»\n"
    vcases = [("вид повторился, защиты нет", T(D2 % "нет"), 1),
              ("один случай ещё не вид", T((D2 % "нет").replace("- 2026-11-21 «опять»\n", "")), 0),
              ("защита стоит после случаев", T(D2 % "L037 с 2026-11-22"), 0),
              ("новый случай после защиты", T(D2 % "L037 с 2026-11-20 12:00"), 1),
              ("защита названа, но в main её нет", T(D2 % "L999 с 2026-11-22"), 1),
              ("срок перенесён с причиной", T(D2 % "нет" + "срок: 2026-11-30 чиним руку\n"), 0),
              ("срок без причины не считается", T(D2 % "нет" + "срок: 2026-11-30\n"), 1),
              ("issue завели вчера — три дня есть", T(D2 % "нет", "2026-11-26T00:00:00Z"), 0),
              ("обычная issue без вида", T("Ошибку нашёл Роман"), 0)]
    vyk, vkl = {"opyty": [{"k": "sv_a", "vykl": True}]}, {"opyty": [{"k": "sv_a"}]}
    dom, boj = ["proby/neon/svobodno/dom_seti.js"], ["proby/neon/svobodno/sim.js"]
    tcases = [("новинка той же темы стоит", tema_stoit(T(D2), novinki({}, vyk), dom), 1),
              ("включение новинки той же темы стоит", tema_stoit(T(D2), novinki(vyk, vkl), dom), 1),
              ("починка той же темы идёт", tema_stoit(T(D2), novinki(vkl, vkl), dom), 0),
              ("новинка другой темы идёт", tema_stoit(T(D2), novinki({}, vyk), boj), 0),
              ("вид без темы никого не держит", tema_stoit(T(D2.replace("тема: /dom_\n", "")), novinki({}, vyk), dom), 0)]
    for name, got, want in [(n, len(prosrocheno(i, L, "test_L037", now)), w) for n, i, w in vcases] + [(n, len(g), w) for n, g, w in tcases]:
        print(("  ок   " if got == want else "  ПРОВАЛ ") + "test_L169: %s — причин %d" % (name, got))
        bad += got != want
    sys.exit(1 if bad else 0)

if __name__ == "__main__" and "--tema" in sys.argv:  # шаг tema: povtory.py --tema <база>, issue с меткой stop-tema на входе (json)
    import json, subprocess
    git = lambda *a: subprocess.run(["git", *a], capture_output=True, text=True).stdout
    tochka, J = git("merge-base", sys.argv[-1], "HEAD").strip(), "proby/neon/svobodno/neon.json"
    nov = novinki(json.loads(git("show", tochka + ":" + J) or "{}"), json.loads(git("show", "HEAD:" + J) or "{}"))
    stoit = tema_stoit(json.load(sys.stdin), nov, git("diff", "--name-only", tochka, "HEAD").splitlines())
    print("  паспорт: новинок в PR %d%s" % (len(nov), " (" + ", ".join(nov) + ")" if nov else ""))
    for t in stoit:
        print("  ТЕМА СТОИТ: %s. Сначала защита от повторной ошибки или «срок:» с причиной в issue; остальные темы идут." % t)
    sys.exit(1 if stoit else 0)
