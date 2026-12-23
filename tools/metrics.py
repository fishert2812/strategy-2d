# metrics.py: М7–М9 справочника. Раз в день (workflow metrics) читает GitHub и:
#  М8 — заводит черновик урока (issue lesson-draft) на откат в main, красный main, слияние без зелёной проверки,
#       ошибку Романа (issue roman-bug без черновика);
#  М9 — черновик о повторе ошибки с закрытым уроком («повтор Lxxx») старше трёх дней (обычные черновики не останавливают) или М7 — правка в main старше 48 часов без выкладки: заводит остановку (issue stop);
#  переписывает страницу «Мерила». DRY=1 — только печать; NOW=2026-11-27T00:00:00Z — поддельное «сейчас» для проб.
import datetime as dt, glob, json, os, re, sys, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import prosby  # урок L175: просьбы Романа без хозяина или без движения
import povtory  # урок L048: повтор просьбы Романа без хозяина, урока и защиты; урок L169: виды ошибок Романа

REPO = os.environ.get("REPO", "fishert2812/strategy-2d")
TOKEN = os.environ.get("GITHUB_TOKEN", "")
DRY = os.environ.get("DRY") == "1"
NOW = dt.datetime.fromisoformat(os.environ.get("NOW", dt.datetime.now(dt.timezone.utc).isoformat()).replace("Z", "+00:00"))
DAY = dt.timedelta(days=1)


def api(path, method="GET", body=None):
    req = urllib.request.Request("https://api.github.com/repos/%s/%s" % (REPO, path), method=method,
                                 data=json.dumps(body).encode() if body is not None else None)
    req.add_header("Accept", "application/vnd.github+json")
    req.add_header("Content-Type", "application/json")
    if TOKEN:
        req.add_header("Authorization", "Bearer " + TOKEN)
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read() or "null")


def when(s):
    return dt.datetime.fromisoformat(s.replace("Z", "+00:00"))


def pages(path, limit=50):
    """Все страницы списка. 14.12: без этого скрипт видел только первые 100 записей и каждый день заводил те же черновики."""
    out = []
    for n in range(1, limit + 1):
        part = api("%s%sper_page=100&page=%d" % (path, "&" if "?" in path else "?", n))
        out += part
        if len(part) < 100:
            break
    return out


def issues(label, state="all"):
    return [i for i in pages("issues?labels=%s&state=%s" % (label, state)) if "pull_request" not in i]


def green(checks):
    """Проверка PR зелёная: есть пачки check (в CI они зовутся «check (1)»…«check (10)») и ни одна не красная.
    14.12: скрипт искал имя «check» и писал «слит без зелёной проверки» про каждый PR."""
    mine = [c for c in checks if c["name"] == "check" or c["name"].startswith("check (")]
    return bool(mine) and all(c["conclusion"] in ("success", "skipped") for c in mine)


def vylozheno(pages_msg, runs):
    """М7: какой sha на адресе. Правда — ветка Pages («Веб-сборка <sha> из main»), а не цвет прогона web:
    21.12 прогон для 31c4261 выложил сайт, но покраснел на пробе скорости «Заплыва» (6.25 мс при пороге 6),
    и остановка «ждёт выкладки 51 ч» встала при живой выкладке (#2142). Без ветки — последний зелёный web."""
    m = re.search(r"Веб-сборка ([0-9a-f]{7,40}) из main", pages_msg or "")
    if m:
        return m.group(1)
    ok = [r for r in runs if r["name"] == "web" and r["conclusion"] == "success"]
    return ok[0]["head_sha"] if ok else None


def zhdut(commits, deployed):
    """Правки main новее выложенной (commits — от новой к старой)."""
    waiting = []
    for c in commits:
        if deployed and c["sha"].startswith(deployed):
            break
        waiting.append(c)
    return waiting


if "--selftest" in sys.argv:  # test_metrics_zelenyj: самопроверка судьи «зелёная ли проверка PR» на сломанных примерах
    ok = lambda n: {"name": n, "conclusion": "success"}
    cases = [("десять зелёных пачек", [ok("check (%d)" % i) for i in range(1, 11)] + [ok("simulyator")], True),
             ("старое имя check", [ok("check")], True),
             ("одна пачка красная", [ok("check (1)"), {"name": "check (2)", "conclusion": "failure"}], False),
             ("пачка ещё идёт", [ok("check (1)"), {"name": "check (2)", "conclusion": None}], False),
             ("проверки не было", [ok("simulyator")], False)]
    bad = [n for n, c, want in cases if green(c) != want]
    print("  ПРОВАЛ test_metrics_zelenyj: " + ", ".join(bad) if bad else "  ок test_metrics_zelenyj: %d примеров, красная и пропавшая проверка дают «не зелёная»" % len(cases))
    # test_metrics_vykladka: выложенное берём с ветки Pages, красный прогон web после выкладки не значит «не выложено»
    cm = [{"sha": "31c4261aaaa"}, {"sha": "90d825fbbbb"}, {"sha": "252139cccc"}]
    rn = [{"name": "web", "conclusion": "failure", "head_sha": "31c4261aaaa"}, {"name": "web", "conclusion": "success", "head_sha": "90d825fbbbb"}]
    vc = [("сайт выложен, проверка web красная", len(zhdut(cm, vylozheno("Веб-сборка 31c4261 из main", rn))), 0),
          ("на сайте старая сборка", len(zhdut(cm, vylozheno("Веб-сборка 252139c из main", rn))), 2),
          ("ветка Pages не прочлась — последний зелёный web", len(zhdut(cm, vylozheno(None, rn))), 1),
          ("ничего не выложено", len(zhdut(cm, vylozheno("чужой коммит", []))), 3)]
    bad2 = [n for n, got, want in vc if got != want]
    print("  ПРОВАЛ test_metrics_vykladka: " + ", ".join(bad2) if bad2 else "  ок test_metrics_vykladka: %d примеров, выложенное — по ветке Pages" % len(vc))
    sys.exit(1 if bad or bad2 else 0)


def ensure(label, key, title, body):
    """Заводит issue с меткой, если issue с этим ключом ещё нет (в любом состоянии)."""
    mark = "<!-- metrics:%s -->" % key
    if any(mark in (i.get("body") or "") for i in issues(label)):
        return False
    print("заводит %s: %s" % (label, title))
    if not DRY:
        api("issues", "POST", {"title": title, "labels": [label], "body": body + "\n\n" + mark})
    return True


since = NOW - 7 * DAY
# События до запуска сбора (24.11.2026) уже разобраны вручную (уроки L001–L005), их не заводим заново.
START = when(os.environ.get("START", "2026-11-24T06:30:00Z"))
commits = [c for c in api("commits?sha=main&per_page=100") if when(c["commit"]["committer"]["date"]) <= NOW]
runs = api("actions/runs?branch=main&event=push&per_page=100")["workflow_runs"]
pulls = api("pulls?state=closed&base=main&per_page=100")
found = []
for c in commits:
    first = c["commit"]["message"].splitlines()[0]
    if (first.startswith("Revert") or "Откат" in first) and when(c["commit"]["committer"]["date"]) >= START:
        found.append(("revert-" + c["commit"]["committer"]["date"][:10], "Откат в main: " + first[:80], "Коммит %s откатывает слитое." % c["sha"][:7]))
for r in runs:
    if r["name"] == "check" and r["conclusion"] == "failure" and when(r["created_at"]) >= START:
        # один черновик на день, а не на каждый красный прогон (за 11–14.12 их было 39)
        found.append(("redmain-" + r["created_at"][:10], "Красный main %s" % r["created_at"][:10], r["html_url"]))
for p in pulls:
    if not p.get("merged_at") or when(p["merged_at"]) < max(since, START):
        continue
    checks = api("commits/%s/check-runs?per_page=100" % p["head"]["sha"])["check_runs"]
    if not green(checks):
        found.append(("nogreen-%d" % p["number"], "Слит без зелёной проверки: PR #%d" % p["number"], p["html_url"]))
drafts = issues("lesson-draft")
for b in issues("roman-bug", "open"):
    if any(l["name"] == "lesson-draft" for l in b["labels"]) or povtory.vid(b):  # вид ошибки ведёт povtory.vidy
        continue
    if not any("#%d" % b["number"] in (d.get("body") or "") for d in drafts):
        found.append(("roman-%d" % b["number"], "Ошибка Романа без урока: #%d %s" % (b["number"], b["title"][:60]), "Ошибку нашёл Роман: #%d." % b["number"]))
found = list({k: (k, t, b) for k, t, b in found}.values())
new = sum(ensure("lesson-draft", k, "Черновик урока: " + t, b + "\nЧто случилось, причина, защита test_Lxxx и строка в lessons.md закрывают черновик.\nЕсли это повтор ошибки с закрытым уроком — допиши «повтор Lxxx»: тогда через три дня встанет остановка. Одноразовый случай новые задачи не останавливает.") for k, t, b in found)

# М9: черновик о повторе закрытого урока старше трёх дней. М7: самая старая правка main, которой нет в выкладке web.
lessons = open("lessons.md", encoding="utf-8").read()
causes = povtory.draft_causes(drafts, lessons, NOW)  # с 29.11: только черновик о повторе закрытого урока
code = "\n".join(open(f, encoding="utf-8", errors="ignore").read() for f in glob.glob("tests/*.gd") + glob.glob("tools/**/*.*", recursive=True) + glob.glob("proby/**/*.mjs", recursive=True))
causes += povtory.causes(issues("povtor", "open"), lessons, code, NOW)
bugs, razbor = issues("roman-bug", "open"), issues("roman-razbor", "open")
stoit = povtory.prosrocheno(bugs, lessons, code, NOW)  # встаёт только тема, общей остановки виды ошибок не дают
for b in bugs:
    est = any(l["name"] == "stop-tema" for l in b["labels"])
    if est != (b["number"] in stoit):
        print("тема #%d: %s" % (b["number"], "идёт" if est else "стоит"))
        if not DRY:
            path = "issues/%d/labels" % b["number"]
            api(path + "/stop-tema", "DELETE") if est else api(path, "POST", {"labels": ["stop-tema"]})
spisok = issues("roman-prosby", "open")
zabyto = prosby.bedy(spisok[0].get("body") if spisok else "", NOW)
do = povtory.razobrano(razbor)
razbor_txt = do.strftime("%d.%m %H:%M") if do else "никогда"
if do is None or NOW - do > 3 * DAY:
    razbor_txt = "**ВНИМАНИЕ, КООРДИНАТОР: слова Романа не разбирают.** Последний раз: " + razbor_txt
try:
    pages_msg = api("branches/" + os.environ.get("PAGES_BRANCH", "claude/project-thread-8epzcj-web"))["commit"]["commit"]["message"]
except Exception as e:  # ветки нет или сеть — старый способ: последний зелёный прогон web
    print("ветка Pages не прочлась: %s" % e)
    pages_msg = None
waiting = zhdut(commits, vylozheno(pages_msg, runs))
if waiting:
    age = NOW - when(waiting[-1]["commit"]["committer"]["date"])
    if age > 2 * DAY:
        causes.append("правка %s ждёт выкладки %d ч" % (waiting[-1]["sha"][:7], age.total_seconds() // 3600))
stops = issues("stop", "open")
if causes and not stops:
    print("остановка: " + "; ".join(causes))
    if not DRY:
        api("issues", "POST", {"title": "Остановка: " + causes[0], "labels": ["stop"],
                               "body": "Новые задачи стоят, пока причина не уйдёт (PR с меткой fix проходят).\n\n- " + "\n- ".join(causes)})
elif not causes:
    for s in stops:
        print("снимает остановку #%d" % s["number"])
        if not DRY:
            api("issues/%d" % s["number"], "PATCH", {"state": "closed"})

week = [p for p in pulls if p.get("merged_at") and when(p["merged_at"]) >= since]
proc = sum(1 for p in week if any(l["name"] == "process" for l in p["labels"]))
reverts = sum(1 for k, _, _ in found if k.startswith("revert-"))
rows = [("Слито PR за 7 дней", len(week)), ("Из них с меткой process", "%d (%d %%)" % (proc, 100 * proc // max(1, len(week)))),
        ("Откатов в main с 24.11 (по дням)", reverts),
        ("Красных прогонов check на main", sum(1 for r in runs if r["name"] == "check" and r["conclusion"] == "failure")),
        ("Слова Романа разобраны до (UTC+8)", razbor_txt),
        ("Ошибки Романа без защиты", "; ".join("%s, срок %s" % (t, s.strftime("%d.%m")) for t, s in povtory.vidy(bugs, lessons, code)) or "нет"),
        ("Просьбы Романа", "**ВНИМАНИЕ, КООРДИНАТОР:** " + "; ".join(zabyto).replace("|", "/") if zabyto else "у каждой есть хозяин и движение"),
        ("Открытых черновиков уроков", sum(1 for d in drafts if d["state"] == "open")),
        ("Новых черновиков сегодня", new), ("Правок main ждут выкладки", len(waiting)),
        ("Остановка", "; ".join(causes) or "нет")]
page = "Обновляет tools/metrics.py раз в день, руками не править. %s UTC\n\n| Мерило | Значение |\n|---|---|\n" % NOW.strftime("%d.%m.%Y %H:%M")
page += "\n".join("| %s | %s |" % r for r in rows)
print(page)
if not DRY:
    old = [i for i in pages("issues?state=open") if i["title"] == "Мерила" and "pull_request" not in i]
    if old:
        api("issues/%d" % old[0]["number"], "PATCH", {"body": page})
    else:
        api("issues", "POST", {"title": "Мерила", "body": page})
if zabyto:  # красный прогон metrics виден на GitHub; чужие PR он не держит
    sys.exit("просьбы Романа без присмотра: " + "; ".join(zabyto))
