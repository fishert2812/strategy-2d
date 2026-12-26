#!/usr/bin/env python3
"""Облегчить «Свободный выстрел» для скачивания: python3 tools/web/svob_legche.py <папка игры на сайте> [esbuild].

Комментарии и отступы — для нас, телефону они не нужны. Правим только копию для сайта, после svob_zapas.py; имена и код остаются как есть.
1. js — без комментариев и лишних пробелов (esbuild --minify-whitespace: имена не меняет; строки до 300 знаков, чтобы место ошибки в журнале читалось).
2. json — без пояснений (строки с ключом на "_") и отступов.
esbuild не скачался или упал — выкладка идёт дальше: js остаётся несжатым, игра та же, только тяжелее. Версия esbuild — та же, что у приложения (app/package.json).
"""
import json, pathlib, shlex, subprocess, sys

BEZ = ("menu3", "proba3")
BEZ_SZHATIYA = ("sw.js", "proba.js")  # воркер и приставка сохранений: малы, а сторожа выкладки читают их как текст (tools/checks/287_web_pr.sh)


def bez(o):
    return {k: bez(v) for k, v in o.items() if not (k.startswith("_") and isinstance(v, str))} if isinstance(o, dict) else [bez(x) for x in o] if isinstance(o, list) else o


def sdelat(d, esbuild):
    d = pathlib.Path(d); bylo = stalo = 0
    fajly = [f for f in sorted(d.rglob("*")) if f.suffix in (".js", ".json") and f.relative_to(d).parts[0] not in BEZ and not f.name.startswith("test_")]
    js = [f for f in fajly if f.suffix == ".js" and f.name not in BEZ_SZHATIYA]; bylo = sum(f.stat().st_size for f in fajly)
    kopiya = {f: f.read_bytes() for f in js}; szhato = True
    try:
        subprocess.run([*esbuild, *map(str, js), "--minify-whitespace", "--line-limit=300", "--charset=utf8", "--legal-comments=none", "--log-level=error", f"--outdir={d}", f"--outbase={d}", "--allow-overwrite"], check=True, timeout=300)
        assert all(f.stat().st_size for f in js), "пустой файл после esbuild"
    except (OSError, subprocess.SubprocessError, AssertionError) as e:  # нет сети до npm, нет npx, esbuild споткнулся на файле: отдаём несжатое
        for f, b in kopiya.items():
            f.write_bytes(b)
        szhato = False; print(f"::warning::svob_legche: esbuild не сработал ({type(e).__name__}: {str(e)[-160:]}); js выложен несжатым")
    for f in fajly:
        if f.suffix == ".json":
            f.write_text(json.dumps(bez(json.loads(f.read_text(encoding="utf-8"))), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    stalo = sum(f.stat().st_size for f in fajly)
    assert not szhato or stalo < bylo * 0.8, f"svob_legche: было {bylo}, стало {stalo} — похоже, ничего не ужалось"
    print(f"svob_legche: файлов {len(fajly)}, {bylo // 1024} → {stalo // 1024} КБ" + ("" if szhato else ", js несжат"))


if __name__ == "__main__":
    sdelat(sys.argv[1], shlex.split(sys.argv[2]) if len(sys.argv) > 2 else ["npx", "--yes", "esbuild@" + json.loads((pathlib.Path(__file__).parents[2] / "app/package.json").read_text())["devDependencies"]["esbuild"]])
