// test_svob_para: в каждом бою похода у червоточины целы оба конца (АРИЗ design/neon_svobodno/ariz_para_2212.md).
// Поле собирает тот же код, что игра (sobrat из zamer_zhivoj): автор задал червоточину — на поле две спирали, каждая знает другую.
// Самопроверка: поле, где один конец стал Пушкой (как было в бою 15.3 до 22.12), обязано дать красное.
// Запуск: node proby/neon/svobodno/test_svob_para.mjs
import fs from 'node:fs';
import { sobrat, telefon, NASTR } from '../../../design/neon_svobodno/zamer_zhivoj/zhivoj.mjs';
const U = JSON.parse(fs.readFileSync(new URL('./urovni.json', import.meta.url), 'utf8')), plokho = [], s = [];
const cela = S => { const c = S.doma.filter(d => d.tip === 'chervo'), p = S.doma.filter(d => d.para != null); return c.length === 2 && p.length === 2 && c[0].para === c[1].id && c[1].para === c[0].id; };
let vsego = 0, posl = null;
U.bloki.forEach((b, i) => b.urovni.forEach((u, j) => { vsego++; const S = sobrat({ blok: i + 1, uroven: j, boss: 0, proigr: 0, vBloke: 0 }, 7, telefon(0, NASTR), NASTR).S, k = `${i + 1}.${j + 1}`;
  if (!u.chervo) return; s.push(k); posl = S; if (!cela(S)) plokho.push(`${k}: ${S.doma.filter(d => d.tip === 'chervo' || d.para != null).map(d => `${d.tip} id ${d.id} пара ${d.para}`).join(', ')}`); }));
console.log(plokho.length ? `  ПРОВАЛ  червоточина без второго конца: ${plokho.join('; ')}` : `  ok  оба конца червоточины целы в боях ${s.join(', ')}`);
const b = posl.doma.find(d => d.tip === 'chervo'); b.tip = 'katushka'; const pojmana = !cela(posl); console.log(pojmana ? '  ok  самопроверка: конец стал Пушкой — красное' : '  ПРОВАЛ  самопроверка: пропавший конец не пойман');
console.log(`ПАСПОРТ: заказано боёв 75, собрано ${vsego}, с червоточиной ${s.length}`);
const ok = !plokho.length && pojmana && vsego === 75 && s.length > 0; console.log(ok ? 'svob_para: ок' : 'svob_para: ПРОВАЛ'); process.exit(ok ? 0 : 1);
