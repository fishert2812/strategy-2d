# Яркость знаков на кадрах робота (znaki_posle.mjs). python3 -I znaki_yarkost.py <OUT> ved|rsk
# ved: полоса дуги знака ведущей (радиус vedushchaya_vid[0] r, полуугол 0,85 × vedushchaya_vid[1], полутолщина vedushchaya_vid[2] × (1 − k²), не тоньше 1,5 px).
#      Δ = средняя яркость полосы на кадре со знаком − без знака (0–255). «Виден»: Δ ≥ 12 и ≥ 30 px полосы с Δ ≥ 12.
# rsk: маска — пиксели у планеты раскола (r … r + 1,2 × длина уса), где обычный ус (b) ярче кадра без уса (c) на 6+.
#      доля = среднее(a − c) / среднее(b − c): яркость уса раскола от обычного уса. Шум — среднее |a2 − a| / среднее(b − c).
import sys, json, math
from PIL import Image
OUT, rezh = sys.argv[1], sys.argv[2]
def lum(p): return Image.open(p).convert('L').load(), Image.open(p).size
V = json.load(open(f'{OUT}/{rezh}.json'))
if rezh == 'ved':
    vid = 0
    for z in V:
        A, (w, h) = lum(z['f1']); B, _ = lum(z['f0']); V0, V1, V2 = z['V']; cx, cy, r, u = z['cx'], z['cy'], z['rPx'], z['u']
        tx, ty = z['tk']; t0 = math.atan2(ty - cy, tx - cx); rho = V0 * r; s1 = s0 = n = n12 = 0
        for y in range(max(0, int(cy - rho - 12)), min(h, int(cy + rho + 12))):
            for x in range(max(0, int(cx - rho - 12)), min(w, int(cx + rho + 12))):
                d = math.hypot(x - cx, y - cy); a = math.atan2(y - cy, x - cx) - t0; a = (a + math.pi) % (2 * math.pi) - math.pi
                if abs(a) > V1 * 0.85: continue
                k = a / V1; th = max(1.5, V2 * u * (1 - k * k))
                if abs(d - rho) > th: continue
                n += 1; s1 += A[x, y]; s0 += B[x, y]; n12 += (A[x, y] - B[x, y]) >= 12
        dl = (s1 - s0) / n if n else 0; ok = dl >= 12 and n12 >= 30; vid += ok
        z.update(polosa_px=n, L_so=round(s1 / n, 1) if n else 0, L_bez=round(s0 / n, 1) if n else 0, delta=round(dl, 1), px12=n12, viden=ok)
        print(f"ved {z['kl']} {z['rep']} жест {'+'.join(map(str, z['nab']))} → {z['X']} | zn.ved {z['zn'] and z['zn']['ved']} | полоса {n} px | яркость со знаком {z['L_so']} без {z['L_bez']} Δ {z['delta']} | px с Δ≥12: {n12} | {'ВИДЕН' if ok else 'не виден'}")
    print(f'ИТОГ ved: знак виден {vid} из {len(V)}; Δ мин {min(z["delta"] for z in V)}, медиана {sorted(z["delta"] for z in V)[len(V) // 2]}')
else:
    dol = []
    for z in V:
        a, (w, h) = lum(z['pre'] + '_a.png'); b, _ = lum(z['pre'] + '_b.png'); c, _ = lum(z['pre'] + '_c.png'); a2, _ = lum(z['pre'] + '_a2.png')
        b2, _ = lum(z['pre'] + '_b2.png'); c2, _ = lum(z['pre'] + '_c2.png'); cx, cy, r, D = z['cx'], z['cy'], z['rPx'], z['dlinaPx'] * 1.15; sa = sb = sn = sa_raw = sb_raw = 0; n = 0
        # маска — ус планеты раскола: у неё (r … r + 1,15 длины уса), обычный ус ярче кадра без уса на 15+ в ОБЕИХ парах кадров (b−c и b2−c2): мигание поля в маску не входит
        for y in range(max(0, int(cy - r - D)), min(h, int(cy + r + D))):
            for x in range(max(0, int(cx - r - D)), min(w, int(cx + r + D))):
                d = math.hypot(x - cx, y - cy)
                if d < r * 0.95 or d > r + D or b[x, y] - c[x, y] < 15 or b2[x, y] - c2[x, y] < 15: continue
                n += 1; sa += a[x, y] - (c[x, y] + c2[x, y]) / 2; sb += (b[x, y] + b2[x, y]) / 2 - (c[x, y] + c2[x, y]) / 2; sn += abs(a2[x, y] - a[x, y]); sa_raw += a[x, y]; sb_raw += b[x, y]
        A_, B_ = z.get('usA') or [], z.get('usBb') or []; izm = [round(p / q, 3) for p, q in zip(A_, B_) if q and abs(p - q) > 1e-4]; z['a_ryadov'] = izm
        k = sa / sb if sb else float('nan'); dol.append(k)
        z.update(maska_px=n, dolya=round(k, 3), shum=round(sn / sb, 3) if sb else None, dolya_syraya=round(sa_raw / sb_raw, 3) if sb_raw else None)
        print(f"rsk {z['kl']} {z['i']} жест {'+'.join(map(str, z['nab']))} → {z['X']} планета раскола {z['rsk']} | маска {n} px | ус раскола / обычный ус: {z['dolya']} (с фоном {z['dolya_syraya']}) | шум {z['shum']} | яркость рядов в коде (a/b) {z['a_ryadov']}")
    ok = sum(1 for k in dol if k <= 0.4)
    print(f'ИТОГ rsk: ус раскола ≤ 0,4 от обычного в {ok} из {len(dol)}; доля мин {min(dol):.3f}, макс {max(dol):.3f}, медиана {sorted(dol)[len(dol) // 2]:.3f}')
json.dump(V, open(f'{OUT}/{rezh}_yarkost.json', 'w'), ensure_ascii=False)
