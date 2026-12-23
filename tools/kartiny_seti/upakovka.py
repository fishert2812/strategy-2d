#!/usr/bin/env python3
"""upakovka.py — из счёта schet.py в картины игры: чёрно-белый webp (логарифм плотности) и числа узлов в kartiny.json.
Запуск: python3 upakovka.py папка_игры даль.npz дом1.npz дом2.npz …"""
import json, re, sys, os
import numpy as np
from scipy import ndimage as N
from PIL import Image
kuda, dal, *dom = sys.argv[1:]; TEMNO, SVET = 4., 1500.
def kod(D, myagko=0):  # резкость кладём сразу в картину: телефону она ничего не стоит
    k = np.clip(np.log1p(D * TEMNO) / np.log1p(SVET * TEMNO), 0, 1); m = N.gaussian_filter(k, 1.6, mode='wrap'); u = np.clip((m - .4) / .2, 0, 1) * myagko  # в тяжёлых узлах вместо резкости мягкость: крупно они иначе рваные
    return np.clip(k + .7 * (k - m) * (1 - u) + (N.gaussian_filter(k, 2.4, mode='wrap') - k) * u, 0, 1)
def pishi(D, f, q): Image.fromarray((kod(D, f == 'dal.webp') * 255 + .5).astype('u1')).save(f'{kuda}/{f}', quality=q, method=6); print(f, os.path.getsize(f'{kuda}/{f}') // 1024, 'КБ')
K = json.load(open(kuda + '/kartiny.json')); D = np.load(dal)['D'].astype('f4'); pishi(D, 'dal.webp', 62); H, W = D.shape
B = N.gaussian_filter(D, 5, mode='wrap'); y, x = np.where((B == N.maximum_filter(B, 29, mode='wrap')) & (B > 4)); m = B[y, x]
K['dal'].update(f='dal.webp', uzly=[[round(float(a) / W, 4), round(float(b) / H, 4), round(float(c), 1)] for a, b, c in sorted(zip(x, y, m), key=lambda q: -q[2])]); K['dom'] = []; print('узлов', len(m))
for i, f in enumerate(dom):
    D = np.load(f)['D'].astype('f4'); pishi(D, f'dom{i + 1}.webp', 62); h, w = D.shape; B = N.gaussian_filter(D, 6, mode='wrap'); o = {'f': f'dom{i + 1}.webp'}
    for k, yy in (('ya', .70), ('vrag', .30)):
        a, b = int((yy - .06) * h), int((yy + .06) * h); q = np.unravel_index(B[a:b, int(.38 * w):int(.62 * w)].argmax(), (b - a, int(.62 * w) - int(.38 * w))); o[k] = [round((q[1] + int(.38 * w)) / w, 4), round((q[0] + a) / h, 4)]
    K['dom'].append(o)
s = json.dumps(K, ensure_ascii=False, indent=1)  # списки чисел в одну строку, иначе файл на тысячи строк
s = re.sub(r'\[\s+([^\[\]{}"]*?)\s+\]', lambda m: '[' + re.sub(r'\s+', ' ', m[1]) + ']', s); open(kuda + '/kartiny.json', 'w').write(re.sub(r'\],\s+\[', '], [', s) + '\n')
