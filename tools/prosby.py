# prosby.py — просьба Романа не теряется (урок L175). 23.12: из его слов за день часть просьб осталась строкой в чужом документе
# без хозяина, и заметить это мог только человек, перечитавший чат.
# Список просьб — issue с меткой roman-prosby. В теле: «чат прочитан до: 2026-12-23 15:33» (время Романа, UTC+8), строка
# «ответили на месте: <хвосты id>» и по строке на просьбу:
#   - <хвост id> | 2026-12-23 10:02 | в работе | движение 2026-12-23 14:00 | хозяин: тред | суть
# Состояния: «в работе» и «ждёт» — открыта, за ней следит сторож; «ждёт Романа», «видно», «отложено: почему» — нет.
# Красное: у открытой просьбы нет хозяина; движения нет больше двух суток; чат не читали больше двух суток; строку не разобрать.
# Краснеет ежедневный metrics и страница «Мерила», чужие PR не держит: правило Романа «не вставать».
# Чат читает ежедневный разбор: python3 -I tools/prosby.py --chat <список.md> <страницы read_project_chat>… — печатает каждое
# сообщение Романа, которого нет в списке, вместе с тредами, куда его отдали. Пока такие есть, код 1.
# python3 -I tools/prosby.py --selftest — самопроверка на нарочно сломанных примерах (test_L175).
import datetime as dt, json, re, sys

DVA = dt.timedelta(days=2)
OTKRYTA, TIHO = ("в работе", "ждёт"), ("ждёт Романа", "видно")


def den(s):
    """Время Романа (UTC+8)."""
    return dt.datetime.strptime(s, "%Y-%m-%d %H:%M").replace(tzinfo=dt.timezone(dt.timedelta(hours=8)))


def razbor(body):
    """Строки списка и строки, которые не разобрать."""
    rows, plohie = [], []
    for l in body.splitlines():
        if not l.startswith("- "):
            continue
        p = [x.strip() for x in l[2:].split("|", 5)]
        try:
            hv, kogda, sost, dv, hoz, sut = p
            otlozheno = re.match(r"отложено: \S", sost)
            if not (hv and sut and dv.startswith("движение ") and hoz.startswith("хозяин:") and (sost in OTKRYTA + TIHO or otlozheno)):
                raise ValueError
            rows.append({"id": hv, "kogda": den(kogda), "otkryta": sost in OTKRYTA, "dv": den(dv[9:]), "hoz": hoz[7:].strip(" —-"), "sut": sut})
        except ValueError:
            plohie.append(l[:90])
    return rows, plohie


def bedy(body, now):
    """Что не так со списком; пустой ответ — всё под присмотром."""
    rows, plohie = razbor(body or "")
    out = ["строку не разобрать: " + l for l in plohie]
    do = re.search(r"^чат прочитан до: (\d{4}-\d\d-\d\d \d\d:\d\d)\s*$", body or "", re.M)
    if not do or now - den(do.group(1)) > DVA:
        out.append("чат Романа не читали больше двух суток: " + (do.group(1) if do else "даты нет"))
    for r in filter(lambda r: r["otkryta"], rows):
        if not r["hoz"]:
            out.append("нет хозяина: " + r["sut"])
        elif now - r["dv"] > DVA:
            out.append("стоит %d ч (%s): %s" % ((now - r["dv"]).total_seconds() // 3600, r["hoz"], r["sut"]))
    return out


def soobshcheniya(tekst):
    """Сообщения из страницы read_project_chat: и голый текст, и файл, в который его сохранила среда."""
    try:
        d = json.loads(tekst)
        tekst = "".join(x.get("text", "") for x in d) if isinstance(d, list) else tekst
    except ValueError:
        pass
    i = re.search(r'"messages":\s*(?=\[)', tekst)
    return json.JSONDecoder().raw_decode(tekst[i.end():])[0] if i else []


def poteryany(body, stranicy):
    """[(сообщение, треды)] — слова Романа, которых нет ни в списке, ни среди «ответили на месте»."""
    M = {m["id"]: m for s in stranicy for m in s}
    kuda = {}
    for m in M.values():
        if m["author"] != "user" and m["body"].startswith('{"kind":"message_routed"'):
            d = json.loads(m["body"])
            for x in d["message_ids"]:
                kuda.setdefault(x, []).append(d["thread_root_id"])
    est = {r["id"] for r in razbor(body)[0]} | {w for l in re.findall(r"^ответили на месте:(.*)$", body, re.M) for w in l.split()}
    lyudi = sorted((m for m in M.values() if m["author"] == "user"), key=lambda m: m["created_at"])
    return [(m, sorted(set(kuda.get(m["id"], [])))) for m in lyudi if not any(m["id"].endswith(e) for e in est)]


def selftest():
    now = den("2026-12-25 12:00")
    ryad = lambda sost="в работе", dv="2026-12-24 12:00", hoz="Меню": "- aB3dE6 | 2026-12-23 10:02 | %s | движение %s | хозяин: %s | настройки игры вдвоём\n" % (sost, dv, hoz)
    B = "чат прочитан до: 2026-12-24 20:41\nответили на месте: zzTop1\n"
    sluchai = [("всё под присмотром", B + ryad(), 0), ("нет хозяина", B + ryad(hoz="—"), 1), ("стоит трое суток", B + ryad(dv="2026-12-22 11:00"), 1),
               ("ждёт без хозяина", B + ryad("ждёт", hoz=""), 1), ("ждём слова Романа", B + ryad("ждёт Романа", "2026-12-20 10:00"), 0),
               ("уже видно", B + ryad("видно", "2026-12-20 10:00"), 0), ("отложено с причиной", B + ryad("отложено: после 3.0", "2026-12-20 10:00"), 0),
               ("отложено молча", B + ryad("отложено"), 1), ("строка сломана", B + "- просьба без полей\n", 1),
               ("чат не читали", B.replace("12-24", "12-22") + ryad(), 1), ("списка нет", "", 1)]
    itog = [(n, len(bedy(b, now)), w) for n, b, w in sluchai]
    msg = lambda i, a, b: {"id": "cmsg_" + i, "author": a, "body": b, "created_at": "2026-12-24T01:00:00Z"}
    chat = [msg("aB3dE6", "user", "настройки"), msg("zzTop1", "user", "ага"), msg("novoe7", "user", "сделайте радугу"),
            msg("r", "agent", json.dumps({"kind": "message_routed", "thread_root_id": "cmsg_tred", "message_ids": ["cmsg_novoe7"]}, separators=(",", ":")))]
    str_ = soobshcheniya(json.dumps([{"type": "text", "text": "обёртка\n" + json.dumps({"reply_to_note": "x", "messages": chat}, separators=(",", ":")) + "\nхвост"}]))
    net = poteryany(B + ryad(), [str_])
    itog += [("новое слово Романа не в списке", len(net), 1), ("сторож назвал, кому его отдали", len(net[0][1]) if net else 0, 1),
             ("всё записано", len(poteryany(B + ryad() + ryad().replace("aB3dE6", "novoe7"), [str_])), 0)]
    for n, est, nado in itog:
        print(("  ок   " if est == nado else "  ПРОВАЛ ") + "test_L175: %s — %d" % (n, est))
    return int(any(e != w for _, e, w in itog))


if __name__ == "__main__":
    if "--selftest" in sys.argv:
        sys.exit(selftest())
    if "--chat" in sys.argv:
        spisok, *fajly = sys.argv[sys.argv.index("--chat") + 1:]
        stranicy = [soobshcheniya(open(f, encoding="utf-8").read()) for f in fajly]
        net = poteryany(open(spisok, encoding="utf-8").read(), stranicy)
        print("паспорт: страниц %d, сообщений %d, не записано %d" % (len(fajly), sum(map(len, stranicy)), len(net)))
        for m, t in net:
            print("%s %s → %s\n   %s" % (m["created_at"][:16], m["id"], ", ".join(t) or "НИКОМУ", m["body"][:300].replace("\n", " ")))
        sys.exit(1 if net or not stranicy or not all(stranicy) else 0)  # пустая страница = не прочитали
    print(__doc__ or "ключи: --selftest, --chat")
