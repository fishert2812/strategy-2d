// test_kopiya (шаг 265, книга Г16.0): копия «Неона» для сборки по книге знает, что она копия.
// (а) пути наружу идут на два уровня ('../../zaplyv/', '../../bashni/', '../../version.txt'); (б) имя кэша воркера то же, что у корня
// (иначе воркеры /neon/ и /neon/kniga/ стирают кэш друг друга); (в) номер версии в index.html и neon.json один;
// (г) файлы корня, которых нет в копии, — только в паспорт. Запуск: node proby/neon/kniga/test_kopiya.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)), KOREN = path.resolve(DIR, '..'), IMYA = path.basename(DIR);
let plohih = 0; const nado = (ok, chto) => { if (!ok) { plohih++; console.log('ПРОВАЛ: ' + chto); } };
const chit = f => readFileSync(f, 'utf8'), fajly = d => readdirSync(d).filter(f => statSync(path.join(d, f)).isFile());
const PLOHIE = ["'../zaplyv/", "'../bashni/", "'../version.txt'", '"../zaplyv/', '"../bashni/', '"../version.txt"'];
// (а) один уровень вверх из копии ведёт в proby/neon/, а не в proby/: three.js, «Башни» и version.txt там не лежат
export function plohiePuti(tekst) { return PLOHIE.filter(p => tekst.includes(p)); }
let prosmotreno = 0;
for (const f of fajly(DIR).filter(f => /\.(js|mjs|html)$/.test(f) && f !== 'test_kopiya.mjs')) {
  prosmotreno++; const p = plohiePuti(chit(path.join(DIR, f)));
  nado(p.length === 0, `${f}: путь в один уровень ${p.join(', ')} — из копии нужен '../../'`);
}
nado(prosmotreno >= 40, `просмотрено файлов копии ${prosmotreno}, ждали не меньше 40`);
// самопроверка (а): нарочно сломанная строка main.js обязана дать красное
nado(plohiePuti("import * as THREE from '../zaplyv/three.module.min.js';").length === 1, 'самопроверка: путь в один уровень не пойман');
nado(plohiePuti("import * as THREE from '../../zaplyv/three.module.min.js';").length === 0, 'самопроверка: верный путь в два уровня принят за плохой');
// (б) один кэш на оба воркера
const kesh = t => (t.match(/const KESH = '([^']+)'/) || [])[1];
const kK = kesh(chit(path.join(DIR, 'sw.js'))), kR = kesh(chit(path.join(KOREN, 'sw.js')));
nado(!!kK && kK === kR, `KESH копии «${kK}» и корня «${kR}» должны совпадать`);
nado(kesh("const KESH = 'oflajn-2';") !== kR || kR === 'oflajn-2', 'самопроверка: другой KESH не отличён');
// (в) номер версии копии один в двух местах
const vJ = JSON.parse(chit(path.join(DIR, 'neon.json'))).versiya, vM = +((chit(path.join(DIR, 'index.html')).match(/name="neon-versiya" content="(\d+)"/) || [])[1]);
nado(vJ > 0 && vJ === vM, `версия копии: neon.json ${vJ}, index.html ${vM}`);
// (г) чего из корня нет в копии — в паспорт
const NE_NADO = new Set(['version.txt', 'VERSIONS.md', 'README_DLYA_ISPOLNITELYA.md', 'otkat.sh']);
const vKopii = new Set(fajly(DIR)), net = fajly(KOREN).filter(f => !vKopii.has(f) && !NE_NADO.has(f) && !f.endsWith('.import'));
console.log(`ПАСПОРТ: копия ${IMYA} — заказано: пути в два уровня, общий кэш, один номер; вышло: файлов просмотрено ${prosmotreno}, KESH ${kK}, версия ${vJ}; в копии нет: ${net.join(', ') || 'ничего'}`);
if (plohih) { console.log(`test_kopiya: провалов ${plohih}`); process.exit(1); }
console.log('test_kopiya: ok');
