// «Первый залп берёт»: в каком бою похода первый залп своего Ядра не берёт ни одной видимой ничьей планеты (игрок только размягчает её для соперника). node pervyj.mjs
import { fileURLToPath } from 'node:url';
const K = fileURLToPath(new URL('../../..', import.meta.url)), { zalp, bronya, vidno } = await import(K + '/proby/neon/svobodno/sim.js'), { J, MESTA, klyuch, sobrat } = await import(K + '/design/neon_svobodno/polya/pole_ur.mjs');
export const UJ = J('urovni.json'); export function pervyj(M, U = UJ) { const { S, P } = sobrat(U, { ...MESTA[M] }, 1, { th: 1.5 }), // U — другой файл уровней (самопроверка сторожа)
  hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1), z = zalp(P, hq);
  const vid = S.doma.filter(d => !d.vlad && d.tip !== 'hq' && vidno(S, P, hq, d)), nado = vid.length ? Math.min(...vid.map(d => Math.floor(d.n * bronya(S, P, d)) + 1)) : 0, svoi = S.doma.filter(d => d.vlad === 1 && d.tip !== 'hq').length;
  return { z, nado, vid: vid.length, svoi, ok: !vid.length || z >= nado || svoi > 0 }; }
if (process.argv[1] === fileURLToPath(import.meta.url)) { const plohie = []; for (let M = 0; M < 80; M++) { const q = pervyj(M); if (!q.ok) plohie.push(`${klyuch(MESTA[M])}: залп ${q.z}, нужно ${q.nado}`); } console.log('первый залп Ядра не берёт ничего: ' + (plohie.join('; ') || 'нет таких боёв')); }
