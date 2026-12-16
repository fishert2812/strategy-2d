// Матрица задания А: пополнение своей планеты. node matrica.mjs <папка вывода> — пишет A_<уровень>.json для ruki.mjs
import fs from 'node:fs';
const out = process.argv[2] || '/tmp/ruki';
const B = (blok, uroven) => ({ blok, uroven, proigr: 0, vBloke: 0, boss: 0 });
const g = (imya, iz, cel, mesto, derzhi, dop = {}) => ({ imya, shagi: [{ iz, cel, mesto, derzhi_ms: derzhi, vedi_ms: derzhi <= 50 ? 80 : 160, ...(dop.sh || {}) }], n_cel: 10, ...(dop.z || {}) });
const povtor = (imya, iz, cel) => ({ imya, shagi: [{ iz, cel, mesto: 'c', derzhi_ms: 50, vedi_ms: 80, posle_ms: 150 }, { iz, cel, mesto: 'c', derzhi_ms: 50, vedi_ms: 80 }], n_iz: 30, n_cel: 10 });
const M = ['c', 'b', 'd', 's+', 's-', 'za'];
// Уровень 1.3 (blok 1, uroven 2): без камней и зеркал
const A = { blok: B(1, 2), sek: 1, moi: { 4: 10, 5: 10 }, zhesty: [] };
for (const m of M) A.zhesty.push(g(`1.3 сосед Ядро0→2 ${m} быстро`, 0, 2, m, 50));
for (const m of ['c', 'b', 'za']) A.zhesty.push(g(`1.3 сосед Ядро0→2 ${m} держит`, 0, 2, m, 600));
for (const m of ['c', 'b', 'd', 's+', 'za']) A.zhesty.push(g(`1.3 в Ядро 2→0 ${m} быстро`, 2, 0, m, 50));
for (const m of M) A.zhesty.push(g(`1.3 пол-поля 5→4 ${m} быстро`, 5, 4, m, 50));
for (const m of ['c', 'b', 'za']) A.zhesty.push(g(`1.3 пол-поля 5→4 ${m} держит`, 5, 4, m, 600));
for (const m of ['c', 'b', 'za']) A.zhesty.push(g(`1.3 с Ядра 0→4 через центр своей 2 ${m} быстро`, 0, 4, m, 50));
A.zhesty.push(povtor('1.3 повтор Ядро0→2 дважды', 0, 2));
A.zhesty.push(povtor('1.3 повтор 5→4 дважды', 5, 4));
// Уровень 2.2 (blok 2, uroven 1): камни (-1.9,-2.8) и (1.9,2.8)
const Bq = { blok: B(2, 1), sek: 1, moi: { 2: 10, 4: 10, 6: 10, 8: 10, 9: 10, 5: 10 }, zhesty: [] };
for (const m of ['c', 'b', 'd', 's+', 'za']) Bq.zhesty.push(g(`2.2 сосед 4→2 ${m} быстро`, 4, 2, m, 50));
for (const m of ['c', 'b', 'd', 's+', 'za']) Bq.zhesty.push(g(`2.2 ничья 10 на пути 2→6 ${m} быстро`, 2, 6, m, 50));
for (const m of ['c', 'za']) Bq.zhesty.push(g(`2.2 ничья 10 на пути 2→6 ${m} держит`, 2, 6, m, 600));
for (const m of ['c', 'b', 'za']) Bq.zhesty.push(g(`2.2 камень на пути Ядро0→4 ${m} быстро`, 0, 4, m, 50));
for (const m of ['c', 'b', 'za']) Bq.zhesty.push(g(`2.2 в Ядро 6→0 ${m} быстро`, 6, 0, m, 50));
for (const m of ['c', 'za']) Bq.zhesty.push(g(`2.2 своя 8 на пути Ядро0→9 ${m} быстро`, 0, 9, m, 50));
for (const m of ['c', 'b']) Bq.zhesty.push(g(`2.2 далеко 5→2 (своя 8 и камень на прямой) ${m} быстро`, 5, 2, m, 50));
Bq.zhesty.push(povtor('2.2 повтор 4→2 дважды', 4, 2));
// Уровень 7.1 (blok 7, uroven 0): ветер, камни, зеркала, ничья Пушка 5
const C = { blok: B(7, 0), sek: 1, moi: { 2: 10, 6: 10, 7: 10, 8: 10, 4: 10 }, zhesty: [] };
for (const m of M) C.zhesty.push(g(`7.1 ветер сосед Ядро0→2 ${m} быстро`, 0, 2, m, 50));
for (const m of ['c', 'za']) C.zhesty.push(g(`7.1 ветер сосед Ядро0→2 ${m} держит`, 0, 2, m, 600));
for (const m of ['c', 'b', 'd', 's+', 's-']) C.zhesty.push(g(`7.1 ветер пол-поля Ядро0→8 ${m} быстро`, 0, 8, m, 50));
for (const m of ['c', 'b']) C.zhesty.push(g(`7.1 ветер в Ядро 8→0 ${m} быстро`, 8, 0, m, 50));
for (const m of ['c', 'za']) C.zhesty.push(g(`7.1 ветер камень 7→6 ${m} быстро`, 7, 6, m, 50));
for (const m of ['c', 'b']) C.zhesty.push(g(`7.1 ветер 2→8 сосед ${m} быстро`, 2, 8, m, 50));
C.zhesty.push(povtor('7.1 повтор Ядро0→2 дважды', 0, 2));
for (const [k, v] of Object.entries({ A1: A, A2: Bq, A7: C })) { fs.writeFileSync(`${out}/${k}.json`, JSON.stringify(v)); console.log(k, v.zhesty.length); }
