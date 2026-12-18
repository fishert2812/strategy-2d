# Перебор вариантов одного места: bash var.sh файл.json партий — в файле {"имя варианта": {"mesto": "1.4", ...поля боя}}; после — положить kandidaty.json заново.
R=$(cd "$(dirname "$0")/../../../.." && pwd); F=$1; N=${2:-60}
for k in $(python3 -c "import json,sys;print(' '.join(json.load(open('$F')).keys()))"); do
  python3 -c "import json;d=json.load(open('$F'))['$k'];m=d.pop('mesto');d.setdefault('imya','$k');d.setdefault('prikol','');json.dump({m:d},open('/tmp/v1.json','w'),ensure_ascii=False)"
  python3 $R/design/neon_svobodno/urovni_1812/polozhit.py /tmp/v1.json >/dev/null; M=$(python3 -c "import json;print(list(json.load(open('/tmp/v1.json')))[0])")
  echo "== $k"; node $R/design/neon_svobodno/urovni_1812/zamer/zamer.mjs $M $N
done; python3 $R/design/neon_svobodno/urovni_1812/polozhit.py ${KAND:-} >/dev/null
