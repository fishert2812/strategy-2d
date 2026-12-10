// Сторож kadr.mjs (задание К0 техдокументации): заказанный экран обязан выйти — победа, поражение, заставка.
// Запускает kadr.mjs как команду и сверяет его паспорт. Самопроверка: ждём не тот экран и без ?test=1 — обязаны дать красное.
import { spawnSync } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const TUT = path.dirname(fileURLToPath(import.meta.url)), url = process.argv[2];
const B1 = '{"blok":1,"uroven":0,"proigr":0,"vBloke":0,"boss":0}', BS = '{"blok":4,"uroven":0,"proigr":0,"vBloke":0,"boss":1}';
const kadr = (...a) => { const r = spawnSync('node', [path.join(TUT, 'kadr.mjs'), '--dpr', '1', ...(url ? ['--url', url] : []), ...a], { encoding: 'utf8', timeout: 90000 }); return { kod: r.status, pasp: (r.stdout || '') + (r.stderr || '') }; };
const vyshlo = s => (s.match(/вышло: экран (\w+)/) || [])[1] || 'нет паспорта';
let bed = 0; const prov = (imya, ok, chto) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + imya + ': ' + chto); if (!ok) bed++; };
const sluchai = [['П1 победа', 'pobeda', ['--blok', B1, '--ekran', 'pobeda', '--posle', '1500', '--out', 'out/test_kadr_p1.png']],
  ['П2 поражение', 'porazh', ['--blok', B1, '--ekran', 'porazh', '--posle', '800', '--out', 'out/test_kadr_p2.png']],
  ['П3 заставка стража', 'zastavka', ['--blok', BS, '--ekran', 'zastavka', '--out', 'out/test_kadr_p3.png']]];
let pob = null;
for (const [imya, zhdu, a] of sluchai) { const r = kadr(...a); if (zhdu === 'pobeda') pob = r; prov(imya, r.kod === 0 && vyshlo(r.pasp) === zhdu, `заказано ${zhdu}, вышло ${vyshlo(r.pasp)}, код ${r.kod}`); }
// самопроверка 1: тот же паспорт победы, а ждём поражение — сверка обязана не сойтись
prov('самопроверка: ждём porazh при заказе pobeda', vyshlo(pob.pasp) !== 'porazh', 'сверка паспорта отличает победу от поражения');
// самопроверка 2: без ?test=1 окна konec нет, kadr.mjs обязан выйти с ошибкой
const bez = kadr('--blok', B1, '--ekran', 'pobeda', '--posle', '300', '--bez_testa', '1', '--out', 'out/test_kadr_bez.png');
prov('самопроверка: без ?test=1 победу снять нельзя', bez.kod !== 0 && vyshlo(bez.pasp) !== 'pobeda', `код ${bez.kod}, вышло ${vyshlo(bez.pasp)}`);
console.log(`ПАСПОРТ test_kadr: заказано 3 экрана и 2 самопроверки; вышло проверок ${sluchai.length + 2}, провалов ${bed}`);
process.exit(bed ? 1 : 0);
