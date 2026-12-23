"""Счёт объёмной клетки: форма из поля расстояний → сетка с заранее посчитанной тенью и светом ядра.
python3 schet.py A|B out.bin — A: тело с толстыми ветвящимися отростками; B: ажурная оболочка вокруг ядра."""
import sys, numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from skimage.measure import marching_cubes
import fast_simplification
VID, OUT = sys.argv[1], sys.argv[2]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 200; VERSH = int(sys.argv[4]) if len(sys.argv) > 4 else 30000
rng = np.random.default_rng({'A': 11, 'B': 5}[VID]); ax = np.linspace(-1, 1, N, dtype=np.float32); h = 2 / (N - 1)
X, Y, Z = np.meshgrid(ax, ax, ax, indexing='ij'); R = np.sqrt(X * X + Y * Y + Z * Z)
def shum(sig, zerno):
    a = gaussian_filter(np.random.default_rng(zerno).standard_normal((N, N, N)).astype(np.float32), sig / h, mode='wrap'); return a / a.std()
def fib(n):
    i = np.arange(n) + .5; f = np.arccos(1 - 2 * i / n); t = np.pi * (1 + 5 ** .5) * i; return np.stack([np.cos(t) * np.sin(f), np.sin(t) * np.sin(f), np.cos(f)], 1)
LEN = np.zeros((N, N, N), np.float32)  # доля длины отростка
OB = np.full((N, N, N), 9., np.float32); VET = np.zeros((N, N, N), np.uint8); nom = 0  # VET — свой номер у каждой ветви: импульсы бегут по ним врозь
def vlit(DT, LT, k=.05):  # гладкое слияние шириной k: у ствола широкое, у тонких веток узкое, чтобы не слипались
    global OB, LEN, nom
    q = np.clip(.5 + .5 * (OB - DT) / k, 0, 1); OB = OB + (DT - OB) * q - k * q * (1 - q); LEN = LEN + (LT - LEN) * q; VET[q > .5] = nom * 47 % 256; nom += 1
def kapsula(DT, LT, a, b, ra, rb, la, lb):
    m = max(ra, rb) + .16; lo = np.minimum(a, b) - m; hi = np.maximum(a, b) + m; s = tuple(slice(max(0, int((l + 1) / h)), min(N, int((u + 1) / h) + 2)) for l, u in zip(lo, hi))
    P = [Q[s] for Q in (X, Y, Z)]; ab = b - a; t = np.clip(sum((P[i] - a[i]) * ab[i] for i in range(3)) / (ab @ ab), 0, 1); d = np.sqrt(sum((P[i] - a[i] - ab[i] * t) ** 2 for i in range(3))) - (ra + (rb - ra) * t)
    m = d < DT[s]; DT[s] = np.where(m, d, DT[s]); LT[s] = np.where(m, la + (lb - la) * t, LT[s])
def otrostok(p, d, r, L, l0, glub, k=.8):
    # толстое основание, длинный тонкий конец с маленькой почкой: так растёт нейрон, а не корень
    DT = np.full((N, N, N), 9., np.float32); LT = np.zeros((N, N, N), np.float32); deti = []
    n = 16; q = p.copy(); d = d / np.linalg.norm(d); izg = rng.standard_normal(3); izg -= d * (izg @ d); R1 = lambda u: r * ((1 - u) ** 2.2 * .74 + .12 + .14 * (1 - u)) * (1 + .13 * np.sin(u * 17 + r * 90)) + .004 * np.exp(-((u - 1) * 9) ** 2)
    vet = {int(n * rng.uniform(.28, .42)), int(n * rng.uniform(.52, .68))} if glub else set()
    for i in range(n):
        u, u2 = i / n, (i + 1) / n; d = d + izg * .07 * np.sin(u * 5 + r * 50) * k + rng.standard_normal(3) * .075 * k; d /= np.linalg.norm(d); q2 = q + d * L / n
        kapsula(DT, LT, q, q2, R1(u), R1(u2), l0 + (1 - l0) * u, l0 + (1 - l0) * u2); q = q2
        if i in vet: b = rng.standard_normal(3); b -= d * (b @ d); b /= np.linalg.norm(b); deti.append((q, d * .75 + b * .95, max(R1(u2) * .8, .017), L * (1 - u2) * rng.uniform(.85, 1.1), l0 + (1 - l0) * u2, glub - 1, k))
    vlit(DT, LT, {2: .13, 1: .035, 0: .02}[glub] if VID == 'A' else {1: .09, 0: .025}[glub])
    for c in deti: otrostok(*c)
if VID == 'A':
    f1, f2 = shum(.1, 1), shum(.03, 2); telo = np.sqrt((X * 1.05) ** 2 + (Y * .92) ** 2 + (Z * 1.1) ** 2) - .2 + f1 * .02; vlit(telo.astype(np.float32), 0 * X)
    # широты отростков: ни один при повороте не смотрит прямо на зрителя
    for m, (sh, dolg, r, L) in enumerate([(62, .3, .085, .8), (38, 2.3, .1, .84), (33, 4.5, .078, .76), (-12, .9, .092, .8), (-16, 3.3, .1, .84), (-22, 5.4, .08, .78), (-66, 1.9, .095, .74), (-40, 4.1, .06, .6)]):
        sh = np.radians(sh); v = np.array([np.cos(sh) * np.cos(dolg), np.sin(sh), np.cos(sh) * np.sin(dolg)]); otrostok(v * .12, v, r, L, .0, 2)
    D = OB + f2 * .0036 * np.clip((.6 - R) * 3, .15, 1)
else:
    f1 = shum(.16, 3); R0 = R * (1 + f1 * .075); D0 = np.stack([X, Y, Z], -1) / np.maximum(R, 1e-4)[..., None]; pory = fib(64); pory += rng.standard_normal(pory.shape) * .16; pory /= np.linalg.norm(pory, axis=1, keepdims=True)
    c1 = np.full_like(R, -2); c2 = np.full_like(R, -2)
    for v in pory: c = D0 @ v.astype(np.float32); c2 = np.maximum(c2, np.minimum(c, c1)); c1 = np.maximum(c1, c)
    gran = np.arccos(np.clip(c2, -1, 1)) - np.arccos(np.clip(c1, -1, 1)); sh = np.abs(R0 - .43); per = np.sqrt(np.maximum(0, gran * .43 / 2) ** 2 + (sh * .8) ** 2) - .024 - .013 * np.clip(f1, -1, 1)  # перемычки между порами
    vlit(per.astype(np.float32), 0 * X)
    for v in fib(15): v = v + rng.standard_normal(3) * .22; v /= np.linalg.norm(v); otrostok(v * .4, v, rng.uniform(.04, .07), rng.uniform(.4, .56), .0, 1, 1.5)
    f2 = shum(.05, 4); D = OB + f2 * .003; D = np.minimum(D, np.sqrt(X * X + Y * Y + Z * Z) - .2 + shum(.045, 6) * .026)
LEN = np.clip(LEN, 0, 1); D[[0, -1]] = D[:, [0, -1]] = D[:, :, [0, -1]] = .1; D = gaussian_filter(D, .55)
from scipy.ndimage import label
lb, _ = label(D < 0); razm = np.bincount(lb.ravel()); razm[0] = 0; chuz = (lb > 0) & (razm[lb] < razm.max() * .02); D[chuz] = .01  # оторванные капли долой
v, f, _, _ = marching_cubes(D, 0.); print('сырая сетка', len(v), len(f))
v, f = fast_simplification.simplify(v.astype(np.float32), f.astype(np.int32), target_reduction=max(0., 1 - 2 * VERSH / len(f))); print('сетка', len(v), len(f))
G = [np.gradient(D, axis=i) for i in range(3)]; ct = lambda A, p: map_coordinates(A, p.T, order=1, mode='nearest'); n = np.stack([ct(g, v) for g in G], 1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
a, b, c = (v[f[:, i]] for i in range(3)); nf = np.cross(b - a, c - a); print('наружу', (np.einsum('ij,ij->i', nf, n[f[:, 0]]) > 0).mean())
# Тень: из точки во все стороны; храним среднюю видимость и её направление, поэтому тень верна при любом повороте
V = (D < 0).astype(np.float32); V = gaussian_filter(V, .6); NL = fib(72); vid = np.zeros((len(v), len(NL)), np.float32)
for j, d in enumerate(NL):
    T = np.zeros(len(v), np.float32); q0 = v + n * 2.
    for s in np.geomspace(1.5, N * .42, 16): T += ct(V, q0 + d * s) * s * .28
    vid[:, j] = np.exp(-T * .55)
c0 = vid.mean(1); c1 = 3 * (vid[:, :, None] * NL[None]).mean(1)
# Свет ядра: сколько мяса между точкой и серединой
p = (v * h - 1); T = np.zeros(len(v), np.float32); M = 28
for i in range(M): T += ct(V, ((p * (1 - (i + .5) / M)) + 1) / h)
rr = np.linalg.norm(p, axis=1); T *= rr / M; svet = np.exp(-T * (4.2 if VID == 'A' else 5.)) * np.exp(-rr * .6)
if VID == 'B': svet = np.where(rr < .27, .72 + .28 * np.clip((rr - .17) / .06, 0, 1), svet * .8)
le = np.clip(ct(LEN, v), 0, 1); B = np.zeros(len(v), dtype=[('p', '<i2', 3), ('l', 'u1'), ('s', 'u1'), ('n', 'i1', 3), ('o', 'u1'), ('c', 'i1', 3), ('z', 'u1')])
B['p'] = np.clip(p * 30000, -32767, 32767); B['l'] = le * 255; B['z'] = VET[tuple(np.clip(np.rint(v).astype(int), 0, N - 1).T)]; B['s'] = np.clip(svet, 0, 1) * 255; B['n'] = n * 127; B['o'] = np.clip(c0, 0, 1) * 255; B['c'] = np.clip(c1, -1, 1) * 127
assert len(v) < 65536; open(OUT, 'wb').write(np.array([len(v), f.size], '<u4').tobytes() + B.tobytes() + f.astype('<u2').tobytes()); print('готово', OUT, 8 + B.nbytes + f.size * 2, 'свет', np.percentile(svet, [5, 50, 95]).round(2), 'тень', np.percentile(c0, [5, 50, 95]).round(2))
