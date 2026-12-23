#!/usr/bin/env python3
"""schet.py — просчёт куска космической ткани на компьютере, не в игре.
Частицы ровной сетки падают друг на друга под собственным тяготением (частицы и сетка, шаг по Зельдовичу в начале).
Кусок закольцован: края сходятся без шва. Запуск: python3 schet.py выход.npz [--nx 512 --ny 1024 --nz 64 --zerno 1 ...]"""
import argparse, ctypes, os, subprocess, time
import numpy as np
from scipy import fft as F
A = argparse.ArgumentParser(); A.add_argument('vyhod')
for k, v in dict(nx=512, ny=1024, nz=64, zerno=1, shagov=24, up=3, W=2048).items(): A.add_argument('--' + k, type=int, default=v)
for k, v in dict(naklon=-1.6, krupno=150., melko=5., razmah=2.6, rost=9.).items(): A.add_argument('--' + k, type=float, default=v)
A.add_argument('--piki', default='', help='заказанные узлы: x,y,сила,радиус;… x и y в долях куска, радиус в шагах сетки')
a = A.parse_args(); tut = os.path.dirname(os.path.abspath(__file__)); so = '/tmp/yadro.so'
subprocess.check_call(['gcc', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-shared', '-fPIC', tut + '/yadro.c', '-o', so, '-lm'])
C = ctypes.CDLL(so); P = lambda x: x.ctypes.data_as(ctypes.c_void_p); f_ = ctypes.c_float; L = ctypes.c_long
nx, ny, nz = a.nx, a.ny, a.nz; sh = (nz, ny, nx); n = nx * ny * nz; t0 = time.time()
kz, ky, kx = np.meshgrid(*[np.fft.fftfreq(m).astype('f4') * 2 * np.pi for m in (nz, ny)], np.fft.rfftfreq(nx).astype('f4') * 2 * np.pi, indexing='ij', sparse=True)
k2 = kx * kx + ky * ky + kz * kz; k2[0, 0, 0] = 1; k = np.sqrt(k2)
# Первые неровности: крупные волны слабее (k0), мелкие обрезаны (melko, в шагах сетки): поэтому нити гладкие, а не крупа
d = F.rfftn(np.random.default_rng(a.zerno).standard_normal(sh, 'f4'), workers=4); k0 = 2 * np.pi / a.krupno
d *= np.sqrt(k / (1 + (k / k0) ** 2) ** ((1 - a.naklon) / 2)) * np.exp(-k2 * (a.melko / 2 / np.pi) ** 2 / 2); d[0, 0, 0] = 0; d /= F.irfftn(d, sh, workers=4).std()
# Заказанный узел — бугор в начальных неровностях; дальше его и жгуты к нему лепит само тяготение
for x, y, s, R in [map(float, q.split(',')) for q in a.piki.split(';') if q]:
    r2 = ((np.arange(nx) - x * nx + nx / 2) % nx - nx / 2) ** 2 + ((np.arange(ny) - y * ny + ny / 2) % ny - ny / 2)[:, None] ** 2 + (np.arange(nz) - nz / 2)[:, None, None] ** 2
    d += F.rfftn((s * np.exp(-r2 / 2 / R / R)).astype('f4'), workers=4)
d[0, 0, 0] = 0
S = np.stack([F.irfftn(1j * q * d / k2, sh, workers=4) for q in (kx, ky, kz)], -1); S *= a.razmah / (S.std() if not a.piki else 5.)
p = np.stack(np.meshgrid(*[np.arange(m, dtype='f4') for m in (nz, ny, nx)], indexing='ij')[::-1], -1) + S
p = np.ascontiguousarray(p, 'f4'); v = np.ascontiguousarray(S, 'f4'); rho = np.zeros(sh, 'f4'); da = (a.rost - 1) / a.shagov
# Шаг по росту a от 1 до rost: v = dx/da, замедление расширением 1.5/a, притяжение 1.5/a² (вселенная из одной материи)
for s in range(a.shagov):
    t = 1 + (s + .5) * da; C.klad(P(p), L(n), P(rho), nx, ny, nz); r = F.rfftn(rho - 1, workers=4)
    fi = np.ascontiguousarray(F.irfftn(-r / k2 * np.exp(-k2 * .35), sh, workers=4), 'f4')
    q = .75 * da / t; C.shag(P(p), P(v), L(n), P(fi), nx, ny, nz, f_((1 - q) / (1 + q)), f_(1.5 * da / t / t / (1 + q)), f_(da))
print('движение', round(time.time() - t0), 'с', flush=True)
W, H = a.W, a.W * ny // nx; D = np.zeros((H, W), 'f4'); T = np.zeros((H, W), 'f4'); C.skladki(P(p), P(v), nx, ny, nz, a.up, P(D), P(T), W, H); D /= D.mean()
np.savez(a.vyhod, D=D.astype('f2'), T=(T / D.clip(1e-3)).astype('f4')); print('всего', round(time.time() - t0), 'с; плотность до', D.max())
