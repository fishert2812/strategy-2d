// test_svob_dvojnik_polya: «другое поле» не даёт двойника. Поле с порталами (vertushka.json) сделано из обычного поля (iz), планеты те же:
// после одного второе не предлагается, пока первое в памяти — иначе кнопка меняет порталы, а планеты стоят на месте (26.12, красный svob_karty: 1–2 касания из 294).
// Без браузера: цепочки выборов тем же кодом, что в игре (karty.js + vertushka_polya.js), память как в sluchaj.js (последние KJ.dalshe полей).
// Самопроверка: без строки «двойник» в vertushka_polya.js та же цепочка обязана дать повторы. Запуск: node test_svob_dvojnik_polya.mjs
import { readFileSync } from 'node:fs';
const dir = new URL('.', import.meta.url), chit = f => readFileSync(new URL(f, dir), 'utf8'), src = chit('vertushka_polya.js'); let plokho = 0, prov = 0; const ok = (u, s) => { prov++; if (!u) plokho++; console.log((u ? '  ок: ' : '  ПРОВАЛ: ') + s); };
const { sozdat } = await import('./karty.js');
async function progon(kod, N) { const M = await import('data:text/javascript;base64,' + Buffer.from(kod).toString('base64')), J = JSON.parse(chit('vertushka.json')), KJ = M.vZapas(JSON.parse(chit('karty.json')), J, true), K = M.portalnye(sozdat(KJ), J, () => true);
  const para = z => z > 990000 ? J.spisok[z - 990001].iz : 990001 + J.spisok.findIndex(p => p.iz === z); let ist = [], dv = 0, port = 0, s = 12345, tezhe = 0;
  for (let i = 0; i < N; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; const z = K.sleduyushchaya(ist, 'boj', s); if (z > 990000) port++; if (ist.includes(para(z))) dv++; if (ist.includes(z)) tezhe++; ist = [...ist, z].slice(-KJ.dalshe); }
  return { dv, port, tezhe, polej: KJ.zapas.boj.length, par: J.spisok.filter(p => p.iz != null).length }; }
const N = 1500, r = await progon(src, N); console.log(`  паспорт: заказано ${N} выборов подряд с памятью; в запасе полей ${r.polej}, пар-двойников ${r.par}; полей с порталами выпало ${r.port}, двойников в памяти ${r.dv}, того же поля ${r.tezhe}`);
ok(r.par >= 5 && r.port > N / 5, 'замер настоящий: пары двойников в запасе есть, поля с порталами выпадают'); ok(r.dv === 0, `после поля его двойник не выпал ни разу (${r.dv})`); ok(r.tezhe === 0, 'то же поле из памяти не выпало ни разу');
const A = ' && !dvojnik(z, ist)', B = '!dvojnik(k.zerno, ist) && '; if (!src.includes(A) || !src.includes(B)) { console.log('  ПРОВАЛ: самопроверка не нашла строк двойника'); plokho++; } else { const l = await progon(src.replace(A, '').replace(B, ''), N); console.log(`  самопроверка: без строк двойника — двойников в памяти ${l.dv}`); ok(l.dv > 0, 'самопроверка: без строк двойника повторы есть'); }
console.log(plokho ? `svob_dvojnik_polya: ПРОВАЛОВ ${plokho} из ${prov}` : `svob_dvojnik_polya: ок, проверок ${prov}`); process.exit(plokho ? 1 : 0);
