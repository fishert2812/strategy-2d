# Вариант кандидатов: python3 var.py <из.json> <в.json> '<бой>.<ключ>=<json>' ... (ключ urok.doma и т. п. через точку)
import json, sys
k = json.load(open(sys.argv[1]))
for a in sys.argv[3:]:
    p, v = a.split('=', 1)
    if p.startswith('_'): b, *ks = p.split('.')
    else: b, *ks = (p[:3], *p[4:].split('.'))
    o = k.setdefault(b, {})
    for x in ks[:-1]: o = o.setdefault(x, {})
    o[ks[-1]] = json.loads(v)
json.dump(k, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
