#!/usr/bin/env python3
"""Столкновение в файле с длинными строками: складывает по словам, а не по строкам. python3 slit_slova.py <файл> — сразу после столкнувшегося слияния.
Правки в разных местах одной строки складываются сами. Правки в одном и том же месте остаются столкновением: файл не трогаем, печатаем спорные куски."""
import re, subprocess, sys, tempfile, os
F = sys.argv[1]; T = tempfile.mkdtemp(); P = []
NL = "\u2424"
def slova(s): return "\n".join(NL if x == "\n" else x for x in re.findall(r"\w+|[ \t]+|\n|\s|[^\w\s]", s)) + "\n"
def nazad(t): return "".join("\n" if x == NL else x for x in t[:-1].split("\n"))
for n in (2, 1, 3):
    s = subprocess.run(["git", "show", f":{n}:{F}"], capture_output=True, text=True, check=True).stdout
    assert NL not in s and nazad(slova(s)) == s, "файл не раскладывается без потерь"
    P.append(os.path.join(T, str(n))); open(P[-1], "w", encoding="utf-8", newline="").write(slova(s))
r = subprocess.run(["git", "merge-file", "-p", "--diff3", *P], capture_output=True, text=True); t = r.stdout
K = re.findall(r"^<<<<<<< [^\n]*\n(.*?)^\|\|\|\|\|\|\| [^\n]*\n(.*?)^=======\n(.*?)^>>>>>>> [^\n]*\n", t, re.S | re.M)
if K:
    print(f"{F}: спорных мест {len(K)}, сведи руками")
    for a, o, b in K: print("  моё:   ", nazad(a)[:400], "\n  основа:", nazad(o)[:400], "\n  чужое: ", nazad(b)[:400], "\n")
    sys.exit(1)
open(F, "w", encoding="utf-8", newline="").write(nazad(t)); print(f"{F}: сложен по словам")
