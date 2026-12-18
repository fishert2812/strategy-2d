// Разведка: как собрана партия уроков 1.1–1.4 (sobrat из pole_ur.mjs).
import { J, MESTA, sobrat } from '../polya/pole_ur.mjs';
import { bronya } from '../../../proby/neon/svobodno/sim.js';
const UJ = J('urovni.json');
for (let m = 0; m < 4; m++) { const { S, P, nt } = sobrat(UJ, MESTA[m], 1);
  console.log('1.' + (m + 1), 'urok', !!P.urok, P.urok ? JSON.stringify({ son_s: P.urok.son_s, temp_k: P.urok.temp_k, zhdat_zalpa: P.urok.zhdat_zalpa, bronya_hq: P.urok.bronya_hq }) : '', 'uchenik', P.uchenik, 'pristrel', JSON.stringify(P.pristrel), 'hqStart', P.doma.hq.start, 'sop', JSON.stringify(P.sop), 'nt.b', JSON.stringify(nt.b), 'botT', S.botT, 'hodT', nt.hodT, 'umno', nt.umno);
  for (const d of S.doma) console.log('   ', d.id, d.tip, 'vlad', d.vlad, 'n', d.n, 'x', d.x, 'y', d.y, 'br', bronya(S, P, d).toFixed(2));
  console.log('   kamni', JSON.stringify(S.kamni), 'zerk', JSON.stringify(S.zerkala)); }
