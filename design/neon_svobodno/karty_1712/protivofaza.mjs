// «Смена караула»: окна богатых планет для обеих сторон (из Ядер). node protivofaza.mjs
import { sobrat } from './obshchee.mjs';
import { chasy } from './chasy.mjs';
const { S, P } = sobrat('karaul'), H = v => S.doma.find(d => d.tip === 'hq' && d.vlad === v), L = S.doma.find(d => d.x < -2 && d.y === 0), R = S.doma.find(d => d.x > 2 && d.y === 0);
const o = {}; for (const [kto, d] of [[1, H(1)], [2, H(2)]]) for (const [im, c] of [['L', L], ['R', R]]) { const B = { ...S, doma: S.doma.map(q => ({ ...q })) }; o[kto + im] = chasy(B, P, B.doma[d.id], B.doma[c.id]).W.filter(w => w[0] > 0).map(w => +((w[0] + w[1]) / 2).toFixed(2)); }
console.log(JSON.stringify(o));
const sdvig = (a, b) => +(b.find(x => x > a[0]) - a[0]).toFixed(2);
console.log('середина окна 1L → 2R (тот же миг?):', o['1L'][0], o['2R'][0], '| 1L → 1R через', sdvig(o['1L'], o['1R']), 'с, 1R → 1L через', sdvig(o['1R'], o['1L']), 'с | 2L при 1R:', o['2L'][0], o['1R'][0]);
