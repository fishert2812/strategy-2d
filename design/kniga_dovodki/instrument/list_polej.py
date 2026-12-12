#!/usr/bin/env python3
# «Лист полей»: все поля одной картинкой, строка — система (блок), столбцы — уровни. Глазами видно, какие поля похожи.
# Запуск: python3 list_polej.py polya.json out.png [заголовок] [столбцов]
# polya.json — список { kl, imya, pod, doma: [[x, y, тип, искр, хозяин 0/1/2], …] } в порядке показа (его пишут dump_polej.mjs и proba_figur.mjs).
import json, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
P = json.load(open(sys.argv[1])); OUT = sys.argv[2]; ZAG = sys.argv[3] if len(sys.argv) > 3 else ''; COLS = int(sys.argv[4]) if len(sys.argv) > 4 else 6
U = 22; TW, TH = int(9 * U), int(15.5 * U); PAD = 14; POD = 46; TOP = 150 if ZAG else 20
rows = (len(P) + COLS - 1) // COLS; W = PAD + COLS * (TW + PAD); H = TOP + rows * (TH + POD + PAD) + 70
F = lambda s, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
CV = {'korzina': (90, 220, 150), 'korobok': (255, 210, 90), 'katushka': (255, 110, 90), 'chervo': (180, 120, 255), 'hq': (255, 255, 255)}
VL = {0: None, 1: (70, 210, 255), 2: (255, 80, 150)}
img = Image.new('RGB', (W, H), (8, 8, 20)); glow = Image.new('RGB', (W, H), (0, 0, 0)); d = ImageDraw.Draw(img); g = ImageDraw.Draw(glow)
if ZAG:
    for i, s in enumerate(ZAG.split('|')): d.text((PAD, 18 + i * 42), s, font=F(34 if i == 0 else 24, i == 0), fill=(255, 255, 255) if i == 0 else (170, 170, 200))
pred = None
for k, p in enumerate(P):
    if not p: continue
    ox = PAD + (k % COLS) * (TW + PAD); oy = TOP + (k // COLS) * (TH + POD + PAD)
    d.rounded_rectangle([ox, oy, ox + TW, oy + TH], 10, fill=(13, 13, 30), outline=(40, 40, 78))
    xy = lambda x, y: (ox + TW / 2 + x * U, oy + TH / 2 - y * U)
    ch = [q for q in p['doma'] if q[2] == 'chervo']
    if len(ch) == 2: d.line([xy(ch[0][0], ch[0][1]), xy(ch[1][0], ch[1][1])], fill=(90, 60, 150), width=2)
    for x, y, t, n, v in [q[:5] for q in p['doma']]:
        cx, cy = xy(x, y); r = (17 if t == 'hq' else 5 + min(n, 24) ** 0.5 * 2.1); c = VL[v] if t == 'hq' else CV.get(t, (200, 200, 200))
        if t == 'katushka': R = 2.3 * U; col = VL[v] or (120, 70, 70); g.ellipse([cx - R, cy - R, cx + R, cy + R], outline=tuple(int(a * .55) for a in col), width=3)
        g.ellipse([cx - r - 4, cy - r - 4, cx + r + 4, cy + r + 4], fill=tuple(int(a * .6) for a in c))
    for x, y, t, n, v in [q[:5] for q in p['doma']]:
        cx, cy = xy(x, y); r = (17 if t == 'hq' else 5 + min(n, 24) ** 0.5 * 2.1); c = VL[v] if t == 'hq' else CV.get(t, (200, 200, 200))
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=tuple(int(a * .82) for a in c))
        if v and t != 'hq': d.ellipse([cx - r - 4, cy - r - 4, cx + r + 4, cy + r + 4], outline=VL[v], width=3)
    d.text((ox + 4, oy + TH + 4), p['kl'], font=F(19), fill=(255, 255, 255)); d.text((ox + 4 + d.textlength(p['kl'] + ' ', font=F(19)), oy + TH + 7), (p.get('imya') or '')[:16], font=F(15, False), fill=(170, 170, 200))
    if p.get('pod') and p['pod'] != pred: d.text((ox + 4, oy + TH + 27), p['pod'], font=F(15, False), fill=(255, 215, 90))
    pred = p.get('pod')
img = ImageChops.screen(img, glow.filter(ImageFilter.GaussianBlur(8))); d = ImageDraw.Draw(img)  # свечение
y = H - 52; x = PAD
for t, s in [('korzina', 'Ферма'), ('korobok', 'Турбо'), ('katushka', 'Пушка (круг — куда бьёт)'), ('chervo', 'Червоточина')]:
    d.ellipse([x, y, x + 20, y + 20], fill=CV[t]); d.text((x + 28, y - 2), s, font=F(18, False), fill=(200, 200, 225)); x += 44 + d.textlength(s, font=F(18, False))
d.text((PAD, y + 26), 'голубое — твоё, розовое — соперника; размер — сколько искр', font=F(16, False), fill=(150, 150, 185))
img.save(OUT); print(OUT, img.size)
