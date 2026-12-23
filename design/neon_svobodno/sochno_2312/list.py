# Лист кадров: python3 list.py <вывод.jpg> <столбцов> <x,y,w,h в точках страницы или -> <подпись:папка> …  Одна строка — одна версия. KADRY=0,8,16 — какие кадры (имена k_NNN), иначе все.
import sys, os, glob
from PIL import Image, ImageDraw
out, st, kr = sys.argv[1], int(sys.argv[2]), sys.argv[3]; R = []
for a in sys.argv[4:]:
    im, p = a.split(':', 1); F = sorted(glob.glob(p + '/k_*.jpg'))
    if os.environ.get('KADRY'): F = [f"{p}/k_{int(k):03d}.jpg" for k in os.environ['KADRY'].split(',')]
    ks = [Image.open(f) for f in F]; s = ks[0].width / 393
    if kr != '-': x, y, w, h = [int(float(v) * s) for v in kr.split(',')]; ks = [k.crop((x, y, x + w, y + h)) for k in ks]
    for i in range(0, len(ks), st): R.append((im, ks[i:i + st]))
w, h = R[0][1][0].size; L = Image.new('RGB', (st * (w + 6), len(R) * (h + 26)), (40, 40, 40)); d = ImageDraw.Draw(L)
for j, (im, ks) in enumerate(R):
    d.text((6, j * (h + 26) + 6), im, fill=(255, 255, 255))
    for i, k in enumerate(ks): L.paste(k, (i * (w + 6), j * (h + 26) + 24))
m = 2400 / max(L.size); L = L if m >= 1 else L.resize((int(L.width * m), int(L.height * m))); L.save(out, quality=88); print(out, L.size)
