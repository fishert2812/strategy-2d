#!/usr/bin/env python3
"""Столкновение в index.html из-за списка файлов. Запуск из корня репозитория сразу после `git merge origin/main`, который столкнулся.
Приводит три версии к виду «одно имя на строке» и складывает заново. Остальные столкновения не трогает и называет."""
import re, subprocess, sys, tempfile, os
F = "proby/neon/svobodno/index.html"
def stroki(s):
    def f(m): return f"const {m[1]} = `\n" + "\n".join(sorted(set(m[2].split()), key=str.lower)) + "\n`;"
    s = re.sub(r"const ([SB]) = ['`]([^'`]*)['`];", f, s)
    s = s.replace("...B.split(' ')", "...slova(B)").replace("...S.split(' ').map", "...slova(S).map")
    if "const slova = " not in s: s = s.replace("S — с ?v=, B — без.\n", "S — с ?v=, B — без. Одно имя на строке, по алфавиту: два новых файла из разных веток не сталкиваются.\nconst slova = t => t.trim().split(/\\s+/);\n")
    return s
T = tempfile.mkdtemp(); P = []
for n in (2, 1, 3):
    r = subprocess.run(["git", "show", f":{n}:{F}"], capture_output=True, text=True)
    if r.returncode: sys.exit("index.html не столкнулся, делать нечего")
    P.append(os.path.join(T, str(n))); open(P[-1], "w", encoding="utf-8").write(stroki(r.stdout))
r = subprocess.run(["git", "merge-file", "-p", "-L", "моё", "-L", "основа", "-L", "main", *P], capture_output=True, text=True)
s = r.stdout
# рядом по алфавиту легли два новых имени: внутри списка верны обе стороны
def obe(m): return "\n".join(sorted(set(m[1].split() + m[2].split()), key=str.lower)) + "\n"
def spisok(m): return re.sub(r"<<<<<<< [^\n]*\n((?:[\w./-]+\n)*)=======\n((?:[\w./-]+\n)*)>>>>>>> [^\n]*\n", obe, m[0])
s = re.sub(r"const [SB] = `\n.*?`;", spisok, s, flags=re.S); open(F, "w", encoding="utf-8").write(s)
o = s.count("<<<<<<< "); print("index.html сложен" + (f", осталось столкновений: {o}, сведи руками" if o else ": git add " + F))
