#!/usr/bin/env python3
# otkat.py — правка не возвращает старое молча (урок L177). 25.12 первый коммит PR 2328 собрали из старой рабочей папки: восемь файлов
# «Вдвоём» вернулись к версиям до PR 2317 и 2326 вместе со своими тестами, поэтому проверка была зелёной. Заметил человек.
# Красное, если в правке против main:
#   — файл слово в слово совпал с версией, которая в истории main уже была и которую main с тех пор сменил или убрал;
#   — убран тест (test_*) или шаг проверки (tools/checks/*.sh). Переименование удалением не считается.
# Нарочно — назвать строкой в коммите или в описании PR, причина обязательна: «Откат: путь причина», «Удалено: путь причина».
# Путь с «/» на конце — вся папка. Файлы из «git revert» названы самим git: «This reverts commit …».
# Чего не видит: файл, где старое смешано с новым. Такой в PR 2328 был один из восьми.
# python3 -I tools/otkat.py <база> [<голова>] — проверка; --samoproverka — сломанные примеры в своём маленьком репозитории (test_L177).
import json, os, re, subprocess, sys, tempfile

TEST = re.compile(r"(^|/)test_[^/]*$|^tools/checks/[^/]+\.sh$")
PUSTO = "0" * 40


def git(*a, cwd=None):
    return subprocess.run(["git", "-c", "core.quotepath=off", *a], cwd=cwd, check=True, capture_output=True, text=True).stdout


def nazvano(slovo, put, tekst):
    """Путь или его папка названы строкой «слово: путь причина»."""
    for p in re.findall(r"(?mi)^[\s*-]*%s:\s*`?([^\s`]+)`?[ \t]+\S+" % slovo, tekst):
        if put == p or (p.endswith("/") and put.startswith(p)):
            return True
    return False


def molcha(baza, golova="HEAD", opisanie="", cwd=None):
    """([(файл, коммит прежней версии)], [убранный тест], сколько файлов в правке) — всё, что не названо."""
    ot = git("merge-base", baza, golova, cwd=cwd).strip()
    tekst = git("log", "--format=%B", f"{ot}..{golova}", cwd=cwd) + "\n" + opisanie
    otkaty = set()  # файлы, которые вернул git revert
    for sha in re.findall(r"This reverts commit ([0-9a-f]{7,40})", tekst):
        try:
            otkaty |= set(git("diff", "--name-only", f"{sha}^1", sha, cwd=cwd).splitlines())
        except subprocess.CalledProcessError:
            pass  # такого коммита здесь нет: файлы надо назвать строкой
    stalo, ubrano = {}, []
    for l in git("diff", "--raw", "--no-abbrev", "-M", ot, golova, cwd=cwd).splitlines():
        polya, *puti = l.split("\t")
        novyj, vid = polya.split()[3], polya.split()[4]
        if vid == "D":
            ubrano.append(puti[0])
        elif novyj != PUSTO and vid[0] in "AM":
            stalo[puti[-1]] = novyj
    starye = {}
    if stalo:
        # история одним проходом: каждая версия каждого тронутого файла, вместе с версиями из слияний; называем обычный коммит, слияние — если другого нет
        kom = ("", True)
        for l in git("log", "-m", "--full-history", "--raw", "--no-abbrev", "--no-renames", "--format=%h %p", ot, "--", *stalo, cwd=cwd).splitlines():
            if l.startswith(":"):
                polya, put = l.split("\t", 1)
                if stalo.get(put) in polya.split()[2:4] and (put not in starye or (starye[put][1] and not kom[1])):
                    starye[put] = kom
            elif l:
                kom = (l.split()[0], len(l.split()) > 2)
    vernul = [(p, k[0]) for p, k in sorted(starye.items()) if p not in otkaty and not nazvano("Откат", p, tekst)]
    udalil = [p for p in ubrano if TEST.search(p) and p not in otkaty and not nazvano("Удалено", p, tekst)]
    return vernul, udalil, len(stalo) + len(ubrano)


def opisanie_pr():
    """Описание PR из события GitHub. Правка описания без нового коммита прогон не меняет, поэтому надёжнее строка в коммите."""
    try:
        return (json.load(open(os.environ["GITHUB_EVENT_PATH"])).get("pull_request") or {}).get("body") or ""
    except (KeyError, OSError, ValueError):
        return ""


def test_L177(baza, golova):
    vernul, udalil, vsego = molcha(baza, golova, opisanie_pr())
    for p, k in vernul:
        print(f"  ПРОВАЛ test_L177: {p} вернулся к старой версии, main сменил её в {k[:8]}")
    for p in udalil:
        print(f"  ПРОВАЛ test_L177: убран {p}, а в коммитах и описании PR об этом ни слова")
    if vernul or udalil:
        print("  По ошибке: взять файлы из main (git checkout origin/main -- путь) и смотреть git diff origin/main...HEAD, а не разницу между своими ветками.")
        print("  Нарочно: строка в коммите «Откат: путь причина» или «Удалено: путь причина»; папка — с «/» на конце.")
    print(f"  заказано: правка против {baza}; получено: файлов {vsego}, молчаливых откатов {len(vernul)}, молча убранных проверок {len(udalil)}")
    return 1 if vernul or udalil else 0


def samoproverka():
    plokho = 0
    with tempfile.TemporaryDirectory() as d:
        def g(*a):
            return git("-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", *a, cwd=d)

        def pishi(**f):
            for imya, t in f.items():
                put = os.path.join(d, PUTI[imya])
                os.makedirs(os.path.dirname(put), exist_ok=True)
                open(put, "w").write(t)

        def kommit(t):
            g("add", "-A")
            g("commit", "-q", "--allow-empty", "-m", t)
            return g("rev-parse", "HEAD").strip()
        PUTI = {"igra": "igra/dvoih.js", "test": "igra/test_dvoih.mjs", "shag": "tools/checks/363_dvoih.sh", "drugoj": "igra/inoe.js", "novyj": "igra/test_inoj.mjs"}
        dlinno = "".join(f"проверка {i}\n" for i in range(20))
        g("init", "-q")
        pishi(igra="v1\n", test="t1\n", shag=dlinno, drugoj="ubran\n")
        nachalo = kommit("начало")
        os.remove(os.path.join(d, PUTI["drugoj"]))
        pishi(igra="v2\n", test="t2\n")
        pochinka = kommit("починка")
        g("branch", "baza")

        def staroe():
            pishi(igra="v1\n", test="t1\n")

        def ubrat():
            os.remove(os.path.join(d, PUTI["shag"]))

        def pereimenovat():
            g("mv", PUTI["shag"], "tools/checks/27_dvoih.sh")
        P, T = PUTI["igra"], PUTI["test"]
        SLUCHAI = [  # имя, что сделать, слова коммита, описание PR, от чего ветка, сколько находок
            ("старая папка молча вернула игру и её тест", staroe, "новое правило", "", "baza", 2),
            ("назван один файл из двух", staroe, f"Откат: {P} сломал вход", "", "baza", 1),
            ("оба названы в коммите", staroe, f"правка\n\nОткат: {P} сломал вход\nОткат: {T} вместе с ним", "", "baza", 0),
            ("названа папка в описании PR", staroe, "правка", "- Откат: `igra/` сломал вход", "baza", 0),
            ("откат без причины не считается", staroe, "Откат: igra/", "", "baza", 2),
            ("слово «откат» без пути не считается", staroe, "Откат: вернул как было", "", "baza", 2),
            ("git revert назвал файлы сам", staroe, f"Revert\n\nThis reverts commit {pochinka}.", "", "baza", 0),
            ("убранный из main файл вернулся", lambda: pishi(drugoj="ubran\n"), "правка", "", "baza", 1),
            ("шаг проверки убран молча", ubrat, "правка", "", "baza", 1),
            ("убранный шаг назван", ubrat, f"Удалено: {PUTI['shag']} режима больше нет", "", "baza", 0),
            ("шаг переименован", pereimenovat, "правка", "", "baza", 0),
            ("новая версия и новый тест", lambda: pishi(igra="v3\n", novyj="n\n"), "правка", "", "baza", 0),
            ("ветка от старого main, чужие файлы не тронуты", lambda: pishi(novyj="n\n"), "правка", "", nachalo, 0),
        ]
        for imya, delo, slova, opis, ot, zhdu in SLUCHAI:
            g("checkout", "-q", "-B", "proba", ot)
            delo()
            kommit(slova)
            v, u, _ = molcha("baza", "HEAD", opis, cwd=d)
            horosho = len(v) + len(u) == zhdu
            plokho += not horosho
            print(f"  {'ок  ' if horosho else 'ПРОВАЛ'} самопроверка test_L177: {imya} — находок {len(v) + len(u)}, ждали {zhdu}")
    return 1 if plokho else 0


if __name__ == "__main__":
    if sys.argv[1:] == ["--samoproverka"]:
        sys.exit(samoproverka())
    sys.exit(test_L177(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "HEAD"))
