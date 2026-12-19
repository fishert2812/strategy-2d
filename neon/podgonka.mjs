// Подгонка трудности полей станка (книга доводки, блок 7, задание С7.3). Роботы «пальцем» играют каждый уровень против соперника равной силы (как izmerit_urovni RAVNO);
// уровень-стена получает меньше ничьих искр и на Пушку меньше, уровень-пустышка — больше искр. Правит только recepty_podgonka.json и urovni_r.json. Правила боя не трогает.
//   node proby/neon/podgonka.mjs        — подгонка с нуля (числа neon.json → stanok.podgonka);   node proby/neon/podgonka.mjs zamer — только замер, файлы не пишет
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const F = f => fileURLToPath(new URL('./' + f, import.meta.url)), J = f => JSON.parse(readFileSync(F(f)));
process.env.RAVNO = '1'; process.env.KONSTR = F('urovni_r.json');
const { partiya, UJ } = await import('./progon_urovni.mjs'), { LYUDI } = await import('./roboty.mjs'), { postroit } = await import('./stanok.mjs'), { tekst } = await import('./konstruktor.mjs'), UR = await import('./urovni.js');
const D = J('neon.json'), U = J('urovni.json'), R = J('recepty.json'), G = D.stanok.podgonka, ZAMER = process.argv[2] === 'zamer';
const ROB = ['новичок пальцем (5 с)', 'средний пальцем (2,5 с)', 'быстрый пальцем (1,2 с)'].map(k => LYUDI[k]);
export function zamer(K) { const r = {}, V = UR.razvernut(K); V.bloki.forEach((b, i) => b.urovni.forEach((u, j) => { UJ.bloki[i].urovni[j] = u; })); // роботы берут поле из UJ — подменяем его свежим
  for (let b = 1; b <= 15; b++) for (let u = 0; u < 5; u++) { if (!K.bloki[b - 1].urovni[u].varianty) continue; let w = 0, n = 0, t = 0;
    for (const rb of ROB) for (let i = 0; i < G.partij; i++) { const seed = 7919 * i + 13, q = partiya({ blok: b, uroven: u, proigr: 0, vBloke: 0, boss: 0 }, 0, 3, rb(seed), seed, true); w += q.win; t += q.t; n++; }
    r[b + '.' + (u + 1)] = { p: w / n, t: t / n }; } return r; }
const vne = r => Object.entries(r).filter(([, q]) => q.p < G.cel[0] || q.p > G.cel[1]).map(([k]) => k);
let pg = ZAMER ? J('recepty_podgonka.json') : {}, K = postroit(D, U, R, pg), r = zamer(K); const bylo = vne(r).length;
for (let k = 0; !ZAMER && k < G.krugov && vne(r).length; k++) { for (const kl of vne(r)) { const q = pg[kl] = pg[kl] || { b: 1 }, st = r[kl].p < G.cel[0];
    q.b = +Math.max(G.b_min, Math.min(G.b_max, q.b * (st ? G.shag : 1 / G.shag))).toFixed(2); if (st && !q.p && K.bloki[kl.split('.')[0] - 1].urovni[kl.split('.')[1] - 1].pasport.prep.nado > 0) q.p = -1; }
  K = postroit(D, U, R, pg); r = zamer(K); console.log(`круг ${k + 1}: вне коридора ${vne(r).length}`); }
if (!ZAMER) { writeFileSync(F('recepty_podgonka.json'), '{\n' + Object.keys(pg).map(k => ' ' + JSON.stringify(k) + ': ' + JSON.stringify(pg[k])).join(',\n') + '\n}\n'); writeFileSync(F('urovni_r.json'), tekst(K)); }
console.log(Object.entries(r).map(([k, q]) => `${k}:${Math.round(q.p * 100)}`).join(' '));
console.log(`ПАСПОРТ podgonka: заказано ${Object.keys(r).length} полей × ${ROB.length} робота × ${G.partij} партий, коридор побед ${G.cel[0] * 100}–${G.cel[1] * 100} %; вне коридора было ${bylo}, вышло ${vne(r).length}${vne(r).length ? ': ' + vne(r).join(' ') : ''}; поправок ${Object.keys(pg).length}`);
