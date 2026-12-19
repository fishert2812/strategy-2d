// test_krivaya: кривая силы (tehdok.md 4.4, задание К1; Роман 10.12: «где то у боса больше жизни где то меньше… все превращается в кашу»).
// Собирает все 80 мест так же, как игра и роботы (progon_urovni.mjs → sobrat), и смотрит Ядро соперника на первом кадре партии.
// Запуск: node proby/neon/test_krivaya.mjs. Самопроверка: сломанная кривая обязана дать красное по каждому правилу.
import { readFileSync } from 'node:fs';
import { zamer, razbor, mesta } from './izmerit_start.mjs';
import * as UR from './urovni.js';
import { primenit, vybrat } from './opyty.js';
const D = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), K = D.krivaya;
let zamerov = 0; const plokho = [], nado = (ok, t) => { zamerov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
// Правила кривой на готовом списке стартов: [{ kl, blk, sop, svoj, celK }]. Вернёт список нарушений.
function narush(z, K) { const r = razbor(z), n = [];
  if (r.ubyv.length) n.push('внутри блока старт убывает: ' + r.ubyv.join('; ')); if (r.nizhe.length) n.push('уровень не слабее стража: ' + r.nizhe.join('; '));
  const mal = z.filter(q => q.sop < K.min); if (mal.length) n.push(`старт меньше min ${K.min}: ` + mal.map(q => q.kl + ' ' + q.sop).join(', '));
  const zap = z.filter(q => Math.abs(q.sop - Math.max(K.min, Math.round(K.baza[(q.blk.boss || Math.ceil(q.blk.blok / 3)) - 1] * UR.start(K, q.blk, q.celK != null).k))) > K.zapas_max); if (zap.length) n.push(`старт отходит от кривой больше zapas_max ${K.zapas_max}: ` + zap.map(q => q.kl + ' ' + q.sop).join(', '));
  const ck = z.filter(q => q.celK != null && q.celK !== 1); if (ck.length) n.push('у «Продержись» множитель цели не 1: ' + ck.map(q => q.kl + ' ×' + q.celK).join(', '));
  return n; }
// Те же 80 мест прямо из формулы (без партии): для самопроверок со сломанными числами.
const izFormuly = (K, zapas = 0) => mesta().map(blk => { const u = UR.uroven(JSON.parse(readFileSync(new URL('./urovni.json', import.meta.url))), blk), dz = !!(u && u.cel && u.cel.tip === 'derzhis'), s = UR.start(K, blk, dz, zapas); return { kl: UR.klyuch(blk), blk, sop: s.sop, svoj: s.svoj, celK: dz ? 1 : null }; });

console.log('П1, П2: 80 мест при th 0');
const z0 = zamer(0), r0 = razbor(z0), n0 = narush(z0, K);
nado(z0.length === 80 && r0.min >= K.min && r0.max <= 29, `мест ${z0.length}, Ядро соперника от ${r0.min} до ${r0.max} (ждём от ${K.min} до 29)`);
nado(!n0.length, 'правила кривой держатся: не убывает в блоке, страж сильнее уровней сектора, не меньше min, не дальше zapas_max, «Продержись» ×1' + (n0.length ? ' — ' + n0.join(' | ') : ''));
const kl = k => z0.find(q => q.kl === k).sop;
nado(kl('1.1') === 13 && kl('1.5') === 20 && kl('с1') === 23 && kl('4.1') === 7 && kl('5.5') === 12 && kl('с2') === 13 && kl('15.5') === 24 && kl('с5') === 29, `опорные места по документу: 1.1 ${kl('1.1')}, 1.5 ${kl('1.5')}, страж 1 ${kl('с1')}, 4.1 ${kl('4.1')}, 5.5 ${kl('5.5')}, страж 2 ${kl('с2')}, 15.5 ${kl('15.5')}, страж 5 ${kl('с5')}`);
console.log('П3: Пояс — своё Ядро 8, у соперника 6–10 на 4.2');
{ const q = z0.find(q => q.kl === '4.2'), poyas = z0.filter(q => (q.blk.boss || Math.ceil(q.blk.blok / 3)) === 2); nado(q.svoj === 8 && q.sop >= 6 && q.sop <= 10, `4.2: своё ${q.svoj}, соперника ${q.sop}`); nado(poyas.length === 16 && poyas.every(q => q.svoj === 8), 'во всём Поясе (15 уровней и страж) своё Ядро 8'); }
console.log('П4: мера игрока не двигает видимое число');
for (const th of [-3, 3]) { const z = zamer(th), razn = z.filter((q, i) => q.sop !== z0[i].sop || q.svoj !== z0[i].svoj); nado(!razn.length && z.some(q => q.zapas !== z0.find(w => w.kl === q.kl).zapas), `th ${th}: Ядра те же, что при th 0 (отличий ${razn.length}), хотя запас «Мерки» другой`); }
console.log('Невидимый рычаг: запас «Мерки» идёт в рост Ядра соперника, в пределах rost.min–rost.max');
{ const R = K.rost, blk = { blok: 7, uroven: 2, proigr: 0, vBloke: 0, boss: 0 }, f = z => UR.start(K, blk, false, z);
  nado(f(0).rost === 1 && f(-4).rost < 1 && f(4).rost > 1 && f(-4).sop === f(0).sop && f(4).sop === f(0).sop, `запас 0 — рост ×${f(0).rost}; запас −4 — ×${f(-4).rost}; запас +4 — ×${f(4).rost}; видимое число одно (${f(0).sop})`);
  nado(f(-99).rost === R.min && f(99).rost === R.max, `рост не выходит за ${R.min}–${R.max} при любом запасе`);
  const z = zamer(-3), bez = { ...K }; delete bez.rost; nado(z.some(q => q.rost !== 1) && z.every(q => q.rost >= R.min && q.rost <= 2) && UR.rostSop(K, 1.6, 1.3) === 1.6 && UR.rostSop(K, 2, 1.3) === 2 && UR.rostSop(K, 1.6, 0.5) === 0.8 && UR.rostSop(K, 1, 1.3) === 1.3 && UR.start(bez, blk, false, -4).rost === 1, 'самопроверка: в собранной партии рост меняется вместе с мерой игрока; без раздела rost рычага нет'); }
console.log('Галочка: без krivaya старт прежний');
{ const P = primenit(D, { ...vybrat(D.opyty, {}), krivaya: false }), P1 = primenit(D, vybrat(D.opyty, {})); nado(!P.krivaya && !!P1.krivaya, 'галочка krivaya убирает раздел, по умолчанию он есть');
  const blk = { blok: 1, uroven: 4, proigr: 0, vBloke: 0, boss: 0 }, a = { doma: { hq: { start: 15 } }, sop: { start: 4 } }; UR.vUroven(a, D, {}, {}, blk, 2); nado(a.sop.start === 4 && a.doma.hq.start === 15, 'без раздела vUroven старт не трогает'); }
console.log('Самопроверки: сломанная кривая даёт красное');
{ const s = (prav, zapas) => narush(izFormuly({ ...K, ...prav }, zapas), { ...K, ...(prav.min ? { min: prav.min } : {}) }).join(' | ');
  nado(!narush(izFormuly(K), K).length, 'формула без поломки чистая (иначе самопроверки ничего не значат)');
  nado(/убывает/.test(s({ ur: [0.85, 0.95, 1.05, 1.15, 0.5] })), 'ur[4] = 0,5 — «внутри блока старт убывает»');
  nado(/не слабее стража/.test(s({ boss: [1.2, 1.6, 1.7, 1.8, 1.9] })), 'страж Окраины ×1,2 — «уровень не слабее стража»');
  nado(/меньше min/.test(narush(izFormuly({ ...K, min: 1, baza: [15, 2, 15, 15, 15] }), K).join(' | ')), 'база Пояса 2 при min 1 — «старт меньше min»');
  nado(/zapas_max/.test(narush(izFormuly({ ...K, zapas_max: 3 }, 3), K).join(' | ')), 'запас 3 при zapas_max 0 — «отходит от кривой»');
  nado(/множитель цели/.test(narush(z0.map(q => q.celK != null ? { ...q, celK: 2 } : q), K).join(' | ')), '«Продержись» ×2 — «множитель цели не 1»'); }
console.log(`ПАСПОРТ test_krivaya: заказано 80 мест × th 0, −3, +3 и 5 самопроверок; вышло замеров ${zamerov}, провалов ${plokho.length}`);
process.exit(plokho.length ? 1 : 0);
