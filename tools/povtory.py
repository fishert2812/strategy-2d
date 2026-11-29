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
    sys.exit(1 if bad else 0)
