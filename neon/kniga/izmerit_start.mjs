// Стартовые силы 75 уровней и 5 стражей, как их собирает игра (progon_urovni.mjs → sobrat). Кривая силы: tehdok.md 4.4, neon.json → krivaya.
//   node proby/neon/izmerit_start.mjs [th, 0]   — th: мера игрока («Мерка»); печатает таблицу и итог: убывания внутри блока, стражи не сильнее уровней.
import { sobrat } from './progon_urovni.mjs';
const th = +(process.argv[2] || 0);
export function mesta() { const m = []; for (let b = 1; b <= 15; b++) { for (let u = 0; u < 5; u++) m.push({ blok: b, uroven: u, proigr: 0, vBloke: 0, boss: 0 }); if (b % 3 === 0) m.push({ blok: b + 1, uroven: 0, proigr: 0, vBloke: 0, boss: b / 3 }); } return m; }
export function zamer(th = 0) { return mesta().map(blk => { const { S, P, r, u } = sobrat(blk, th, 3, 1234), hq = v => Math.round(S.doma.find(d => d.tip === 'hq' && d.vlad === v).n);
  return { kl: blk.boss ? 'с' + blk.boss : blk.blok + '.' + (blk.uroven + 1), blk, imya: u && u.imya || '', svoj: hq(1), sop: hq(2), zapas: Math.round(r.zapas * 10) / 10, rost: P.sop ? Math.round(P.sop.hq_rost * 100) / 100 : 1, cel: P.cel ? P.cel.tip : '', celK: P.cel && P.cel.tip === 'derzhis' ? P.cel.k : null }; }); }
// Разбор замера: где внутри блока старт убывает и где уровень не слабее стража своего сектора.
export function razbor(z) { const ubyv = [], nizhe = []; for (let i = 1; i < z.length; i++) { const a = z[i - 1], b = z[i]; if (!a.blk.boss && !b.blk.boss && a.blk.blok === b.blk.blok && b.sop < a.sop) ubyv.push(`${a.kl} ${a.sop} → ${b.kl} ${b.sop}`); }
  for (const s of z.filter(q => q.blk.boss)) for (const q of z.filter(q => !q.blk.boss && Math.ceil(q.blk.blok / 3) === s.blk.boss)) if (q.sop >= s.sop) nizhe.push(`${q.kl} ${q.sop} ≥ страж ${s.blk.boss} ${s.sop}`);
  return { ubyv, nizhe, min: Math.min(...z.map(q => q.sop)), max: Math.max(...z.map(q => q.sop)) }; }
if (process.argv[1] && process.argv[1].endsWith('izmerit_start.mjs')) { const z = zamer(th), r = razbor(z);
  console.log('место\tимя\tЯдро своё\tЯдро соперника\tзапас «Мерки»\tрост Ядра соперника\tцель'); for (const q of z) console.log([q.kl, q.imya.slice(0, 20), q.svoj, q.sop, q.zapas, q.rost, q.cel].join('\t'));
  console.log(`ПАСПОРТ izmerit_start: заказано 80 мест при th ${th}; вышло мест ${z.length}, Ядро соперника от ${r.min} до ${r.max}; убываний внутри блока ${r.ubyv.length}${r.ubyv.length ? ' (' + r.ubyv.join('; ') + ')' : ''}; уровней не слабее своего стража ${r.nizhe.length}${r.nizhe.length ? ' (' + r.nizhe.join('; ') + ')' : ''}`); }
