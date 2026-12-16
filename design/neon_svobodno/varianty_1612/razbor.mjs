// Разбор выхода ruki2.mjs: времена касаний (S.t), искры по времени вылета, судьба. node razbor.mjs vyhod/X.json
import fs from 'node:fs';
const R = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
for (const z of R.rez) {
  const W0 = z.ups.length && z.ups[0][2] || 0; const ups = z.ups.map(([k, t, w]) => k + '@' + t.toFixed(2) + (w != null ? '/' + Math.round(w - W0) + 'мс' : '')).join(' ');
  const t0s = z.iskry.map(i => i.t0); const kuda = {}; for (const i of z.iskry) { const k = i.z.tip + (i.z.dom != null ? ':' + i.z.dom : ''); kuda[k] = (kuda[k] || 0) + 1; }
  const up = z.ups.filter(u => u[0] === 'up').map(u => u[1]);
  // группы по источнику и времени
  const gr = []; for (const i of z.iskry.slice().sort((a, b) => a.t0 - b.t0)) { const g = gr[gr.length - 1]; if (g && i.t0 - g.t1 < 0.2 && g.iz === i.iz && g.cel === i.cel) { g.n++; g.t1 = i.t0; } else gr.push({ iz: i.iz, cel: i.cel, t0: i.t0, t1: i.t0, n: 1 }); }
  console.log('##', z.imya, '| касания', ups);
  console.log('   кадр мед', z.kd && z.kd.med, 'мс; искр', z.iskry.length, JSON.stringify(kuda), '| t0:', t0s.slice(0, 40).join(','), '| tw от down:', z.iskry.map(i => i.tw - W0).slice(0, 40).join(','));
  console.log('   группы', gr.map(g => `${g.iz}→${g.cel}:${g.n} [${g.t0.toFixed(2)}..${g.t1.toFixed(2)}]`).join(' ; '));
  const mimo = z.iskry.filter(i => i.z.x != null && i.z.tip !== 'podmoga'); if (mimo.length) { const xs = mimo.map(i => [i.z.x, i.z.y]); const na_pole = xs.filter(([x, y]) => Math.abs(x) < 4.45 && Math.abs(y) < 7.7).length; console.log('   погасли/мимо', mimo.length, 'на поле', na_pole, 'точки', JSON.stringify(xs.slice(0, 6)), 'точка пальца', JSON.stringify(z.posle.map(q => q.tochka)), 'tk', JSON.stringify(z.posle.map(q => q.zh && q.zh.tk))); }
}
console.log('ошибки', R.osh);
