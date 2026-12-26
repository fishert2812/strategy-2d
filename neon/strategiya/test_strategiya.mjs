// Сторож копии «Стратегия (проба)» (/neon/strategiya/): правила «Нить» (со щитом) и «Этажи» живут за галочками, без галочек партия идёт как в основной игре.
// node proby/neon/strategiya/test_strategiya.mjs — без браузера, секунды. Самопроверка: на нарочно сломанных числах проверки обязаны дать красное.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, botHod } from './sim.js';
import * as OSN from '../sim.js';
import { vybrat, primenit } from './opyty.js';
import * as UM from './um.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), OSNJ = JSON.parse(readFileSync(new URL('../neon.json', import.meta.url)));
const cfg = (r, J = RAW) => { const P = primenit(J, vybrat(J.opyty, r)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; return P; };
const POLE = { doma: [[0, -2, 'korzina', 20, 0, 1], [0, 2, 'korzina', 30, 0, 2], [3, 2, 'korzina', 20, 0, 1], [-3, -2, 'korzina', 5, 0, 0]] }; // id: 2 своя, 3 соперника, 4 своя справа от неё, 5 ничья
const pole = P => { const S = novayaPartiya({ ...P, ur: POLE }, 1); S.botT = 1e9; return S; }, idti = (S, P, t) => { for (let i = 0; i < Math.round(t * 30); i++) shag(S, P, 1 / 30); };
let oshibok = 0, shagov = 0; const ok = (usl, chto) => { shagov++; if (!usl) { oshibok++; console.log('  ПРОВАЛ: ' + chto); } };

// 1. Без галочек: правил нет, партия роботов идёт шаг в шаг с основной игрой
{ const P = cfg({}), PO = cfg({}, OSNJ); ok(!P.nit && !P.etazhi && !P.svezh, 'без галочек в партии есть раздел правила');
  ok(P.doma.hq.bronya === PO.doma.hq.bronya, 'без галочек броня Ядра не как в основной игре');
  const A = novayaPartiya(P, 7), B = OSN.novayaPartiya(PO, 7); let t = 0; while (!A.itog && t < 40) { shag(A, P, 1 / 30); OSN.shag(B, PO, 1 / 30); t += 1 / 30; if (Math.round(t * 30) % 45 === 0) { botHod(A, P, 1, 0); OSN.botHod(B, PO, 1, 0); } A.sob.length = B.sob.length = 0; }
  ok(A.doma.length === B.doma.length && A.doma.every((d, i) => d.vlad === B.doma[i].vlad && Math.abs(d.n - B.doma[i].n) < 1e-9) && A.itog === B.itog, 'без галочек партия копии разошлась с основной игрой'); }

// 2. «Нить»: живёт zhivet_s, рост уходит по ней, щит со стороны нити, броня Ядра 2,5
function nit(P) { const r = {}; const N = P.nit;
  { const S = pole(P), a = S.doma[2]; poslat(S, P, a.id, 5); idti(S, P, N.zhivet_s - 0.1); r.zhiva = a.nit === 5; idti(S, P, 0.2); r.pogasla = a.nit == null && a.lx == null; r.poNiti = S.poNiti || 0; }
  const udar = (ox) => { const S = pole(P), b = S.doma[3]; b.nit = 4; b.nitDo = 99; b.lx = 1; b.ly = 0; b.nak = -99; const n0 = b.n; S.voiny.push({ id: 999, vlad: 1, x: b.x + ox * 0.3, y: b.y, ox: b.x + ox * 3, oy: b.y, v: b.id, sk: 2.4 }); shag(S, P, 1 / 30); return n0 - b.n + P.doma.korzina.rost / 30; };
  r.lob = udar(1); r.spina = udar(-1);
  { const S = pole(P), hq = S.doma[1]; hq.lx = 0; hq.ly = -1; hq.nit = 2; hq.nitDo = 99; hq.nak = -99; const n0 = hq.n; S.voiny.push({ id: 999, vlad: 1, x: hq.x, y: hq.y - 0.3, ox: hq.x, oy: hq.y - 3, v: hq.id, sk: 2.4 }); shag(S, P, 1 / 30); r.yadro = n0 - hq.n + P.doma.hq.rost / 30; }
  { const S = pole(P), b = S.doma[3]; b.n = 0.5; b.nit = 4; b.nitDo = 99; b.lx = -1; b.ly = 0; S.voiny.push({ id: 999, vlad: 1, x: b.x + 0.3, y: b.y, ox: b.x + 3, oy: b.y, v: b.id, sk: 2.4 }); shag(S, P, 1 / 30); r.zahvat = b.vlad === 1 && b.nit == null && b.lx == null; }
  return r; }
{ const P = cfg({ nit: 'vkl' }), N = P.nit, r = nit(P);
  ok(r.zhiva, 'нить погасла раньше срока'); ok(r.pogasla, 'нить и щит не погасли после срока'); const zhdu = N.zhivet_s * P.doma.korzina.rost * N.dolya; ok(r.poNiti >= zhdu - 2 && r.poNiti <= zhdu + 1, `по нити Фермы за ${N.zhivet_s} с ушло ${r.poNiti} искр, ждали около ${zhdu.toFixed(1)}`);
  ok(Math.abs(r.lob - 1 / N.shchit) < 0.01, `удар в щит снял ${r.lob.toFixed(3)}, ждали ${(1 / N.shchit).toFixed(3)}`); ok(Math.abs(r.spina - 1) < 0.01, `удар со спины снял ${r.spina.toFixed(3)}, ждали 1`);
  ok(Math.abs(r.yadro - 1 / P.doma.hq.bronya) < 0.01, `у Ядра щита быть не должно: удар снял ${r.yadro.toFixed(3)}`); ok(P.doma.hq.bronya === 2.5, 'броня Ядра в режиме «Нить» не 2,5'); ok(r.zahvat, 'захват не порвал нить и не снял щит');
  const lom = nit({ ...P, nit: { ...N, shchit: 1 } }); ok(Math.abs(lom.lob - 1 / N.shchit) >= 0.01, 'самопроверка: щит без силы не дал красное');
  const lom2 = nit({ ...P, nit: { ...N, zhivet_s: N.zhivet_s * 2 } }); ok(!(lom2.poNiti <= zhdu + 1), 'самопроверка: нить вдвое дольше не дала красное');
  console.log(`  ПАСПОРТ «Нить»: срок ${N.zhivet_s} с, по нити ушло ${r.poNiti} искр, удар в щит ${r.lob.toFixed(2)}, со спины ${r.spina.toFixed(2)}, в Ядро ${r.yadro.toFixed(2)} (броня ${P.doma.hq.bronya})`); }

// 3. «Этажи»: 22 искры 3 с — этаж, рост быстрее, захват рушит один
function etazhi(P) { const E = P.etazhi, S = pole(P), b = S.doma[3], a = S.doma[2], r = {}; idti(S, P, E.derzhat_s - 0.1); r.rano = b.et || 0; idti(S, P, 0.2); r.e1 = b.et || 0; r.mal = a.et || 0; idti(S, P, E.derzhat_s); r.e2 = b.et || 0; idti(S, P, E.derzhat_s * 2); r.max = b.et || 0;
  const n0 = b.n; idti(S, P, 1); r.rost = b.n - n0; b.n = 0.5; S.voiny.push({ id: 999, vlad: 1, x: b.x + 0.3, y: b.y, ox: b.x + 3, oy: b.y, v: b.id, sk: 2.4 }); shag(S, P, 1 / 30); r.posle = b.vlad === 1 ? b.et : -1; r.svezh = b.svezhDo > S.t; return r; }
{ const P = cfg({ etazhi: 'vkl' }), E = P.etazhi, r = etazhi(P);
  ok(r.rano === 0 && r.e1 === 1, `этаж встал не через ${E.derzhat_s} с (до срока ${r.rano}, после ${r.e1})`); ok(r.mal === 0, 'этаж встал на планете, где меньше F искр'); ok(r.e2 === 2 && r.max === E.max, `этажей ${r.e2}, потом ${r.max}; ждали 2 и ${E.max}`);
  const zhdu = P.doma.korzina.rost * Math.pow(E.rost_k, E.max); ok(Math.abs(r.rost - zhdu) < 0.05, `рост с ${E.max} этажами ${r.rost.toFixed(2)} в секунду, ждали ${zhdu.toFixed(2)}`); ok(r.posle === E.max - 1, 'захват не снял ровно один этаж'); ok(r.svezh, 'взятая планета не получила «Свежий захват»');
  const lom = etazhi({ ...P, etazhi: { ...E, F: 99 } }); ok(lom.e1 === 0, 'самопроверка: при пороге 99 этаж всё равно встал');
  console.log(`  ПАСПОРТ «Этажи»: порог ${E.F}, срок ${E.derzhat_s} с, этажей ${r.max}, рост ${r.rost.toFixed(2)} искры в секунду, после захвата ${r.posle}`); }

// 4. Ум компьютера знает правила: прогноз считает щит, компьютер не шлёт с планеты, что копит этаж
{ const P = cfg({ nit: 'vkl' }), S = pole(P), b = S.doma[3], sob = n => Array.from({ length: n }, (_, i) => ({ t: 0.1 * i, vlad: 1, k: 1, ox: b.x + 3, oy: b.y }));
  b.n = 10; b.nit = 4; b.nitDo = 99; b.lx = 1; b.ly = 0; const lob = UM.prognoz(P, b, sob(14), 3); b.lx = -1; const spina = UM.prognoz(P, b, sob(14), 3);
  ok(lob.vlad === 2 && spina.vlad === 1, `прогноз не видит щит: в лоб хозяин ${lob.vlad}, со спины ${spina.vlad}`);
  const PE = cfg({ etazhi: 'vkl' }), SE = pole(PE); SE.berezhEt = 2; SE.doma[3].n = 21; const ne = poslat(SE, PE, 3, 2); SE.berezhEt = 0; const da = poslat(SE, PE, 3, 2); ok(ne === 0 && da > 0, 'компьютер шлёт с планеты, что копит этаж (или игроку запрещено)');
  console.log(`  ПАСПОРТ ума: 14 искр в лоб — планета ${lob.vlad === 2 ? 'устоит' : 'падёт'}, со спины — ${spina.vlad === 1 ? 'падёт' : 'устоит'}; с планеты под этаж компьютер послал ${ne}, игрок ${da}`); }

console.log(`ПАСПОРТ strategiya: заказано 4 блока проверок копии, вышло шагов ${shagov}, провалов ${oshibok}`);
if (!shagov || oshibok) { console.log('КРАСНЫЙ'); process.exit(1); } console.log('ЗЕЛЁНЫЙ');
