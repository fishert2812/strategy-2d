// Проба обвязки: поле из письма совпало? ветер есть?
import * as G from './garnes.mjs';
const Z = await G.zapusk();
for (const kl of Object.keys(G.POLYA)) {
  const o = await G.otkryt(Z, kl); const P = await G.pole(o);
  const pis = o.pis.log.pole.filter(q => q.length < 8);
  const sovp = pis.filter(q => P.doma.some(d => d.id === q[0] && Math.abs(d.x - q[1]) < 0.02 && Math.abs(d.y - q[2]) < 0.02 && d.tip === q[3])).length;
  const zk = await o.p.evaluate(() => ({ zakon: window.__neon.zakon && window.__neon.zakon.k, veter: !!window.__neon.P.veter, popkorn: !!window.__neon.P.popkorn, semya: null }));
  console.log(kl, 'совпало планет', sovp, 'из', pis.length, 'на поле', P.doma.length, JSON.stringify(zk), 'ветер', P.veter, 't', P.t.toFixed(2), 'ошибки', o.osh.length);
  await G.zanovo(o); const P2 = await G.pole(o); console.log('  заново: t', P2.t.toFixed(2), 'своих', P2.doma.filter(d => d.vlad === 1).map(d => d.id + ':' + Math.floor(d.n)).join(' '));
  await o.p.screenshot({ path: `/tmp/proverka_robot/proba_${kl}.png` });
  await o.ctx.close();
}
await Z.stop();
