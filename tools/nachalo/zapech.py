# Запечь ткань вспышки: из заготовленной картины «я и следующий бой» — цветной кусок с двумя клетками.
import sys, json, numpy as np
from PIL import Image
K = sys.argv[1]; out = sys.argv[2]; d = json.load(open(K + '/kartiny.json'))['dom'][0]
g = np.asarray(Image.open(K + '/' + d['f']).convert('L'), np.float32) / 255; H, W = g.shape
ya = np.array(d['ya']) * [W, H]; vr = np.array(d['vrag']) * [W, H]; x0, x1 = int(ya[0]) - 540, int(ya[0]) + 540; y0, y1 = int(vr[1]) - 470, int(ya[1]) + 560
g = g[y0:y1, x0:x1]; ya -= [x0, y0]; vr -= [x0, y0]; h, w = g.shape; Y, X = np.mgrid[0:h, 0:w].astype(np.float32); D = np.hypot(*(ya - vr))
ry = np.hypot(X - ya[0], Y - ya[1]) / D; rv = np.hypot(X - vr[0], Y - vr[1]) / D
L = np.clip(np.exp(-(ry / .55) ** 2) + np.exp(-(rv / .42) ** 2), 0, 1) # где клетки, ткань видна вся; вдали одни крепкие жгуты
t = np.clip(g - .035 - (1 - L) * .03, 0, 1); s = np.clip((g - .1 - (1 - L) * .06) * 2.3, 0, None); s += .33 * (1 - np.exp(-t * 7)) * np.clip(1 - s / .5, 0, 1) # крепкие жгуты и между ними тонкий слой, иначе там пусто
s = np.where(s > .5, .5 + (s - .5) * .62, s) # середина клетки не выгорает в пятно, в ней видны нити
def lad(s, c): p = np.array([0, .25, .55, .9, 1.5]); return np.stack([np.interp(s, p, [q[i] for q in c]) for i in range(3)], -1)
si = lad(s, [(0, 0, 0), (12, 30, 130), (30, 110, 255), (120, 215, 255), (255, 255, 255)]); kr = lad(s, [(0, 0, 0), (90, 6, 50), (255, 36, 78), (255, 140, 140), (255, 245, 235)]); fi = lad(s, [(0, 0, 0), (42, 22, 130), (118, 70, 255), (205, 170, 255), (255, 255, 255)])
kb = np.clip(1.35 * np.exp(-(ry / .5) ** 2), 0, 1)[..., None]; kv = np.clip(1.35 * np.exp(-(rv / .36) ** 2), 0, 1)[..., None]
c = (fi * (1 - kb) + si * kb) * (1 - kv) + kr * kv
gl = lambda t: (lambda t: t * t * (3 - 2 * t))(np.clip(t, 0, 1)); kraj = gl(np.minimum(X, w - 1 - X) / 170) * gl(np.minimum(Y, h - 1 - Y) / 150)
im = Image.fromarray(np.clip(c * kraj[..., None], 0, 255).astype(np.uint8)).resize((int(w * .8), int(h * .8)), Image.LANCZOS); im.save(out, quality=72, method=6) # чёрное прозрачным делает сама игра: с прозрачностью файл впятеро тяжелее
print(im.size, [round(float(v), 4) for v in (*ya / [w, h], *vr / [w, h])])
