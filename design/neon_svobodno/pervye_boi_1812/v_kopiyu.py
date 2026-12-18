# Кладёт kandidaty.json в черновую копию игры (git worktree), не в основное дерево: python3 v_kopiyu.py /home/user/wt/boi
# urovni.json → bloki[0].urovni[0..3]; neon.json → uroki.uzly["1"].doma, svob.bot.uchenik.otvet_s, svob.uroki_slova (правка текстом, остальной файл не трогаем); merka.json → trudnost_ur.
import json, sys, os
W = sys.argv[1]; p = os.path.join(W, 'proby/neon/svobodno/'); K = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kandidaty.json')))
assert os.path.abspath(W) != os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')), 'только в копию'
U = json.load(open(p + 'urovni.json')); M = json.load(open(p + 'merka.json')); s = open(p + 'neon.json').read(); N = json.loads(s)
for i in range(4):
    k = dict(K[f'1.{i+1}']); urok = k.pop('urok', None); t = k.pop('trudnost', None)
    if urok: k['urok'] = True; a = json.dumps(N['uroki']['uzly']['1']['doma'], separators=(',', ':')); assert s.count(a) == 1; s = s.replace(a, json.dumps(urok['doma'], separators=(',', ':')))
    U['bloki'][0]['urovni'][i] = k
    if t is not None: M['trudnost_ur'][f'1.{i+1}'] = t
b = '"otvet_s":%d,"yadro"' % N['svob']['bot']['uchenik']['otvet_s']; assert s.count(b) == 1; s = s.replace(b, '"otvet_s":%d,"yadro"' % K['_uchenik']['otvet_s'])
for kl, nov in K['_slova'].items():
    if kl == '_': continue
    o = '"%s":%s' % (kl, json.dumps(N['svob']['uroki_slova'][kl], ensure_ascii=False)); assert s.count(o) == 1, o; s = s.replace(o, '"%s":%s' % (kl, json.dumps(nov, ensure_ascii=False)))
json.dump(U, open(p + 'urovni.json', 'w'), ensure_ascii=False); json.dump(M, open(p + 'merka.json', 'w'), ensure_ascii=False); open(p + 'neon.json', 'w').write(s)
print('копия готова:', W)
