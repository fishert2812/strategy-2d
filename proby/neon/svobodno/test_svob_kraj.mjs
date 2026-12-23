// Край чужой планеты (svob.vid.chuzhoj_kraj, АРИЗ design/neon_svobodno/ariz_kraj_chuzhogo_2312.md; kraj.js). Без браузера: холст записывает точки контура.
// 1) лучи только у чужой, у крошечной свой лист, у Ядра обычный; 2) лист вмещает лучи; 3) лучи разной длины и заметны (иначе гладкий край или шестерня);
// 4) main.js берёт лист и держит размер тела. Самопроверка: ровный ряд и короткий запас листа обязаны дать красное.
import fs from 'node:fs';
import { sozdat, luchi } from './kraj.js';
const chit = f => fs.readFileSync(new URL('./' + f, import.meta.url), 'utf8'), K0 = JSON.parse(chit('neon.json')).svob.vid.chuzhoj_kraj, MAIN = chit('main.js');
let ploho = 0; const nado = (ok, chto) => { if (!ok) { ploho++; console.log('  НЕТ: ' + chto); } };
function holst(w, h, ris) { let dal = 0; const gr = { addColorStop() {} }, g = new Proxy({}, { get: (_, i) => i === 'lineTo' ? (x, y) => { dal = Math.max(dal, Math.hypot(x - w / 2, y - w / 2)); } : /Gradient/.test(i) ? () => gr : () => {}, set: () => true }); ris(g, w); return { dal, w }; }
const RAZ = ['yadro', 'krupno', 'melko'];
const vmeshchaet = K => { const s = sozdat(holst, K); return [0, 1, 2].every(id => [['hq', 0], ['dom', 0], ['dom', 1]].every(([tip, p]) => { const l = s.list({ id, vlad: 2, tip }, p); return l.dal + 4 < l.w / 2; })); }; // 4 точки на свечение кончика
const razbros = K => Math.min(...RAZ.flatMap(r => [0, 1, 2].map(k => { const d = luchi(K, r, k).filter((_, i) => i % K[r][3] === 0).map(l => l.dl); /* длинные между собой: короткие через один дали бы разброс и ровному ряду */ return Math.max(...d) / Math.min(...d); })));
const vidno = K => Math.min(...RAZ.flatMap(r => [0, 1, 2].map(k => luchi(K, r, k).filter(l => l.dl >= 0.18).length)));
nado(K0, 'в neon.json нет svob.vid.chuzhoj_kraj');
const s = sozdat(holst, K0), d = (vlad, tip = 'dom') => ({ id: 4, vlad, tip });
nado(s.list(d(1), 0) === null && s.list(d(0), 0) === null, 'лучи у своей или ничьей планеты');
nado(s.list(d(2), 0) && s.list(d(2), 1) !== s.list(d(2), 0) && s.list(d(2, 'hq'), 1) === s.list(d(2, 'hq'), 0) && s.list(d(2, 'hq'), 0) !== s.list(d(2), 0), 'перепутаны листы обычной, крошечной планеты и Ядра');
nado(sozdat(holst, undefined) === null, 'без ключа край должен быть прежним');
nado(vmeshchaet(K0), 'лучи срезаны краем листа'); nado(razbros(K0) >= 1.3, `лучи почти одинаковы: ${razbros(K0).toFixed(2)}`); nado(vidno(K0) >= 3, `заметных лучей ${vidno(K0)}, нужно от 3`);
nado(/KRAJ\.list\(d, /.test(MAIN) && /ch \? KRAJ\.krupnee : 1/.test(MAIN), 'main.js не берёт лист края или не держит размер тела');
nado(razbros({ ...K0, sluch: [0, 0, 0] }) < 1.3, 'самопроверка: ровный ряд прошёл'); nado(!vmeshchaet({ ...K0, krupnee: 1.1 }), 'самопроверка: срезанные лучи прошли');
console.log(`${ploho ? 'КРАСНО' : 'ЗЕЛЕНО'} svob_kraj: лучей ${K0.yadro[0]}/${K0.krupno[0]}/${K0.melko[0]}, разброс длины от ${razbros(K0).toFixed(2)}, заметных не меньше ${vidno(K0)}, лист вмещает, самопроверка 2 из 2`);
process.exit(ploho ? 1 : 0);
