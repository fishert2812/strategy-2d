#!/bin/bash
# dom.sh — три ближние картины «я и следующий бой». Я внизу: толстый ствол к бою и второй в сторону. Бой наверху: вытянут, стволы иначе.
# Запуск: bash tools/kartiny_seti/dom.sh папка_для_счёта
cd "$(dirname "$0")" || exit 1
for z in 21 22 23; do python3 schet.py "$1/dom$z.npz" --nx 384 --ny 768 --nz 64 --W 1536 --up 3 --shagov 20 --rost 6 --melko 4.5 --krupno 170 --razmah 4.8 --zerno $z --piki "$(python3 - $z <<'P'
import sys, numpy as np
r = np.random.default_rng(int(sys.argv[1])); s = r.choice([-1, 1]); o = [(.5, .70, 5.2, 22), (.5, .30, 3.6, 17), (.5 + .05 * s, .335, 2.6, 13)]
def stvol(x0, y0, x1, y1, izgib, n, sila, R):  # цепь мелких бугров: тяготение стянет её в жгут
    for t in (np.arange(n) + .6) / n: b = np.sin(np.pi * t) * izgib; o.append((x0 + (x1 - x0) * t - (y1 - y0) * b * 2, y0 + (y1 - y0) * t + (x1 - x0) * b / 2, sila * (1 - .35 * t) * r.uniform(.8, 1.2), R * (1 - .3 * t)))
stvol(.5, .70, .5, .30, .12 * s, 6, 1.9, 11)
stvol(.5, .70, .5 + .5 * s, .80 + .05 * r.random(), .15, 4, 1.7, 11)
stvol(.5, .70, .5 - .34 * s, .97, -.12, 4, 1.2, 9)
stvol(.5, .30, .5 - .46 * s, .19, .14, 4, 1.6, 10)
stvol(.5, .30, .5 + .22 * s, .03, -.1, 3, 1.1, 9)
print(";".join(",".join(f"{v:.4f}" for v in q) for q in o))
P
)"; done
