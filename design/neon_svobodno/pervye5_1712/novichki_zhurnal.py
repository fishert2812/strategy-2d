# Первые партии новичков пробы «Свободный выстрел» по журналам (ветка logi). python3 novichki_zhurnal.py <папка logi> [с_даты ГГГГ-ММ-ДД]
# По каждому игроку — до 7 первых партий на уроках 1.1–1.5. Мерки: ход в Ядро соперника был / не был, итог, длина; после слияния «Пристрелки» —
# то же по половинам meta.pristrel (1 — с ней, 0 — без неё). Искры «мимо» стороны 1 против посланных — мерка починки пополнения (17.12).
import json, glob, os, sys, datetime, collections
kor = sys.argv[1]; s_daty = sys.argv[2] if len(sys.argv) > 2 else '2026-12-16'
t0 = datetime.datetime.fromisoformat(s_daty).replace(tzinfo=datetime.timezone(datetime.timedelta(hours=8))).timestamp() * 1000
G = collections.defaultdict(lambda: collections.Counter()); mimo = collections.Counter()
for d in sorted(glob.glob(os.path.join(kor, '*/'))):
    fs = sorted(f for f in glob.glob(d + '*.json') if os.path.basename(f)[:-5].isdigit())
    par = []
    for f in fs:
        try: j = json.load(open(f))
        except Exception: continue
        L = j.get('log')
        if not L or j.get('proba') != 'svobodno' and j.get('v') != 195: continue
        m = L.get('meta', {})
        if m.get('vdvoem'): continue
        par.append((int(os.path.basename(f)[:-5]), L, m))
    if not par or par[0][0] < t0: continue  # игрок начал раньше — не новичок этого окна
    for ts, L, m in par[:7]:
        ur = str(m.get('ur', ''))
        if not ur.startswith('1.'): continue
        pole = {p[0]: p for p in L.get('pole', [])}; hq2 = {p[0] for p in L.get('pole', []) if p[3] == 'hq' and p[4] == 2}
        h1 = [x for x in L.get('hody', []) if x[1] == 1]; v = sum(1 for x in h1 if x[3] in hq2); it = L.get('itog', {})
        k = 'pristrel=%s' % m.get('pristrel', '—'); g = G[k]; g['партий'] += 1
        ish = 'победа' if it.get('itog') == 1 else 'брошена' if it.get('brosil') else 'поражение'
        g[ish] += 1; g[ish + (', в Ядро бил' if v else ', в Ядро не бил')] += 1
        if ish != 'победа' and (it.get('dlit') or 99) < 20: g['проиграно или брошено раньше 20 с'] += 1
        mimo[k + ' мимо'] += sum(1 for s in L.get('sob', []) if isinstance(s, list) and len(s) > 3 and s[1] == 'mimo' and s[3] == 1); mimo[k + ' послано'] += sum(x[4] for x in h1)
for k in sorted(G):
    print(k, dict(G[k])); p = mimo[k + ' послано']; print('   искр мимо', mimo[k + ' мимо'], 'из', p, ('(%.1f %%)' % (100 * mimo[k + ' мимо'] / p)) if p else '')
