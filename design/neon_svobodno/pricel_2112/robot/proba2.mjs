import * as G from './garnes.mjs';
const Z = await G.zapusk();
for (const [kl, zk] of [['4.2', 'veter'], ['7.1', 'net'], ['7.3', 'net']]) {
  const o = await G.otkryt(Z, kl, { zakon: zk }); const P = await G.pole(o);
  const pis = o.pis.log.pole.filter(q => q.length < 8);
  const sovp = pis.filter(q => P.doma.some(d => d.id === q[0] && Math.abs(d.x - q[1]) < 0.02 && Math.abs(d.y - q[2]) < 0.02 && d.tip === q[3])).length;
  const z = await o.p.evaluate(() => ({ zakon: window.__neon.zakon && window.__neon.zakon.k, veter: !!window.__neon.P.veter, popkorn: !!window.__neon.P.popkorn }));
  console.log(kl, zk, 'совпало', sovp, 'из', pis.length, '/', P.doma.length, JSON.stringify(z), P.veter);
  await o.ctx.close();
}
await Z.stop();
