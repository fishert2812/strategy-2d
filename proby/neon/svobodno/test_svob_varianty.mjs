// Сторож трёх вариантов выстрела (галочки в ⚙ с 16.12; разбор — design/neon_svobodno/ariz_vystrel_1612.md):
// «Тетива» (svob.tetiva) — приказ в перезарядке не ждёт, залп слабее по заряду; своя искра дозаряжает планету.
// «Шланг» (svob.shlang) — струя в свою планету идёт и в перезарядке, залп не тратит. «Бросок» (svob.brosok) — искры гаснут за точкой отпускания, своя планета рядом забирает их.
// Все три по умолчанию выключены: без галочки правило прежнее. node proby/neon/svobodno/test_svob_varianty.mjs — без браузера. Самопроверка: на сломанных числах проверки краснеют.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, gotova, zalp } from './sim.js';
import { vybrat, primenit } from './opyty.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url)));
const cfg0 = (ruch = {}, pr = {}) => { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, ruch, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; delete P.cep; delete P.kombo; delete P.veter; for (const k in pr) Object.assign(P.svob[k], pr[k]); return P; };
let cfg = () => cfg0(BEZ); const cfgV = (k, pr = {}) => { const o = PR(k); for (const q in pr) o[q] = { ...(o[q] || {}), ...pr[q] }; return cfg0(V(k), o); }; // без правил: галочка «Приказ не ждёт» снята
// id: 0 своё Ядро (0, −5.6), 1 Ядро соперника, 2 своя планета (0, −3.4), 3 ничья (0.01, 2.4)
const POLE = { doma: [[0, -3.4, 'korzina', 3, 0, 0], [0, 2.4, 'korzina', 14, 0, 0]] };
const pole = P => { const S = novayaPartiya({ ...P, ur: POLE }, 1); S.botT = 1e9; S.kamni = []; S.portaly = []; S.zerkala = []; S.doma[3].x = 0.01; S.doma[2].x = 0; S.doma[2].vlad = 1; S.doma[2].n = 20; S.doma[0].n = 40; return S; };
const idti = (S, P, s, f) => { for (let i = 0; i < s * 30; i++) { shag(S, P, 1 / 30); if (f) f(); S.sob.length = 0; } };
let oshibok = 0, shagov = 0; const ok = (usl, chto) => { shagov++; if (!usl) { oshibok++; console.log('  ПРОВАЛ: ' + chto); } };
const BEZ = { sv_tetiva: 'vykl' }, V = k => k === 'tetiva' ? {} : BEZ, PR = k => k === 'tetiva' ? {} : { [k]: { vkl: true } }, IGLA = RAW.svob.fokus.igla;

// 1. По умолчанию включён только «Приказ не ждёт»
{ const P = cfg0(); ok(P.svob.tetiva.vkl === true && P.svob.shlang.vkl === false && P.svob.brosok.vkl === false, 'по умолчанию: «Приказ не ждёт» включён, запасные правила выключены'); ok(cfg().svob.tetiva.vkl === false, 'снятая галочка sv_tetiva не выключает правило'); ok(!RAW.opyty.some(o => o.k === 'sv_shlang' || o.k === 'sv_brosok'), 'у запасных правил появилась галочка: живых законов не больше трёх'); }

// 2. Тетива: второй приказ в перезарядке уходит сразу и слабее; без галочки — ждёт
const tetiva = P => { const S = pole(P), n1 = poslat(S, P, 0, -1, false, { x: 0.01, y: 3, cel: -1, rb: IGLA }); idti(S, P, 0.5); const polnyj = zalp(P, S.doma[0]), n2 = poslat(S, P, 0, -1, false, { x: 0.01, y: 3, cel: -1, rb: IGLA }); return { n1, n2, polnyj, plan: !!S.doma[0].plan }; };
{ const a = tetiva(cfg()), b = tetiva(cfgV('tetiva')); ok(a.n1 > 0 && a.n2 === 0 && a.plan, `без галочки приказ в перезарядке не ждёт: ушло ${a.n2}, план ${a.plan}`); ok(b.n2 >= 1 && b.n2 < b.polnyj && !b.plan, `тетива: в перезарядке ушло ${b.n2} из полного ${b.polnyj}, план ${b.plan}`);
  const s = tetiva(cfgV('tetiva', { tetiva: { min: 1 } })); ok(s.n2 >= s.polnyj, 'самопроверка: при tetiva.min 1 залп в перезарядке обязан быть полным'); }
// 3. «Подпитка» (галочка выключена): свои искры дозаряжают планету
const podpitka = P => { const S = pole(P); poslat(S, P, 2, -1, false, { x: 0.01, y: 3, cel: -1, rb: IGLA }); idti(S, P, 0.1); poslat(S, P, 0, -1, false, { x: 0, y: -3.4, cel: 2 }); let t = 0; for (let i = 0; i < 150 && !gotova(S, P, S.doma[2]); i++) { shag(S, P, 1 / 30); S.sob.length = 0; t += 1 / 30; } return t; };
{ const a = podpitka(cfg()), b = podpitka(cfg0({ sv_podpitka: 'vkl' })), b0 = podpitka(cfg0()); ok(Math.abs(b0 - a) < 0.1, `без галочки «Подпитка» подмога дозаряжает планету: ${b0.toFixed(2)} с против ${a.toFixed(2)} с`); ok(b < a - 0.3, `тетива: подмога не дозарядила планету (готова через ${b.toFixed(2)} с, без галочки ${a.toFixed(2)} с)`); const s = podpitka(cfg0({ sv_podpitka: 'vkl' }, { tetiva: { glotok_s: 0 } })); ok(!(s < a - 0.3), 'самопроверка: при glotok_s 0 дозарядки быть не должно'); }

// 4. Шланг: струя идёт и в перезарядке, залп и перезарядку не трогает; в чужую струи нет
const shlang = (P, cel = 2) => { const S = pole(P); poslat(S, P, 0, -1, false, { x: 0.01, y: 3, cel: -1, rb: IGLA }); idti(S, P, 0.6); const v0 = S.doma[0].vystT; let ushlo = 0, pod = 0; for (let i = 0; i < 8; i++) { ushlo += poslat(S, P, 0, -1, false, { x: S.doma[cel].x, y: S.doma[cel].y, cel, struya: true }); idti(S, P, 0.12, () => { for (const e of S.sob) if (e.tip === 'podmoga' && e.dom === 2) pod++; }); } idti(S, P, 1.5, () => { for (const e of S.sob) if (e.tip === 'podmoga' && e.dom === 2) pod++; }); return { ushlo, pod, tot: S.doma[0].vystT === v0, plan: !!S.doma[0].plan }; };
{ const a = shlang(cfg()), b = shlang(cfgV('shlang')), c = shlang(cfgV('shlang'), 3); ok(a.ushlo === 0, `без галочки струя ушла: ${a.ushlo}`); ok(b.ushlo >= 3 && b.pod === b.ushlo && b.tot && !b.plan, `шланг: ушло ${b.ushlo}, дошло ${b.pod}, перезарядка цела ${b.tot}, план ${b.plan}`); ok(c.pod === 0 && (c.ushlo === 0 || !c.tot), `шланг льёт в чужую планету: ушло ${c.ushlo}`);
  const s = shlang(cfgV('shlang', { shlang: { ostavit: 999 } })); ok(s.ushlo === 0, 'самопроверка: при ostavit 999 струе нечем течь'); }

// 5. Бросок: искры не летят дальше точки отпускания + tormoz; своя планета рядом забирает; ничья не тянет
const brosok = (P, tx, ty) => { const S = pole(P), n = poslat(S, P, 0, -1, false, { x: tx, y: ty, cel: -1, rb: IGLA }); let dal = 0, pod = 0, ud = 0; idti(S, P, 6, () => { for (const w of S.voiny) if (w.vlad === 1) dal = Math.max(dal, Math.hypot(w.x, w.y + 5.6)); for (const e of S.sob) { if (e.tip === 'podmoga' && e.dom === 2) pod++; if (e.dom === 3 && ['udar', 'zahvat', 'podmoga'].includes(e.tip)) ud++; } }); return { n, dal, pod, ud, ost: S.voiny.filter(w => w.vlad === 1).length }; };
{ const P0 = cfg(), P1 = cfgV('brosok'), B = P1.svob.brosok, L = Math.hypot(2.6, 2.6);
  const a = brosok(P0, 2.6, -3), b = brosok(P1, 2.6, -3); ok(a.dal > L + B.tormoz + 1, `без галочки искры обязаны лететь до края (дошли на ${a.dal.toFixed(1)})`); ok(b.n > 5 && b.dal <= L + B.tormoz + 0.2 && b.ost === 0 && b.pod === 0, `бросок в пустоту: дальность ${b.dal.toFixed(2)} при точке ${L.toFixed(2)} + ${B.tormoz}, в полёте осталось ${b.ost}, в свою вошло ${b.pod}`);
  const c0 = brosok(P0, 1.3, -3.4), c = brosok(P1, 1.3, -3.4); ok(c0.pod === 0, `без галочки искры мимо своей планеты вошли в неё: ${c0.pod}`); ok(c.pod === c.n, `бросок рядом со своей планетой: вошло ${c.pod} из ${c.n}`);
  const e = brosok(P1, 1.3, 2.4); ok(e.ud === 0 && e.pod === 0, `бросок рядом с ничьей планетой: она притянула ${e.ud} искр`);
  const f = brosok(P1, 0.01, 2.4); ok(f.ud === f.n, `бросок точно в ничью планету: вошло ${f.ud} из ${f.n}`);
  const s = brosok(cfgV('brosok', { brosok: { tyaga: 0 } }), 1.3, -3.4); ok(s.pod === 0, 'самопроверка: при tyaga 0 своя планета не должна забирать искры');
  const s2 = brosok(cfgV('brosok', { brosok: { tormoz: 9 } }), 2.6, -3); ok(s2.dal > L + B.tormoz + 0.2, 'самопроверка: при tormoz 9 искры обязаны улететь дальше');
  console.log(`ПАСПОРТ: заказано: три варианта за галочками, без галочек правило прежнее; вышло: бросок в пустоту гаснет на ${b.dal.toFixed(2)} кл. (без галочки ${a.dal.toFixed(1)}), рядом со своей входит ${c.pod} из ${c.n} (без галочки ${c0.pod})`); }
// 6. Закон «Промах заряжает» (svob.promah, галочка sv_promah выключена): промах оставляет заряд на планете-источнике, следующий её залп тяжелее; заряженная искра нового заряда не даёт
const ZK = { ...BEZ, sv_promah: 'vkl' };
const zaryad = P => { const S = pole(P); S.doma[3].n = 60; const n = poslat(S, P, 0, -1, false, { x: 3, y: -5.6, cel: -1, rb: IGLA }); idti(S, P, 3); const zp = S.doma[0].zp || 0; S.doma[0].n = 40; const n2 = poslat(S, P, 0, -1, false, { x: 0.01, y: 2.4, cel: -1, rb: IGLA }); idti(S, P, 5); const ost = S.doma[3].vlad === 0 ? S.doma[3].n : -1; poslat(S, P, 0, -1, false, { x: 3, y: -5.6, cel: -1, rb: IGLA }); const zp2 = S.doma[0].zp || 0; return { n, zp, n2, ost, zp2 }; };
{ const Z = RAW.svob.promah, a = zaryad(cfg()), b = zaryad(cfg0(ZK)); ok(Z.vkl === false && RAW.opyty.find(o => o.k === 'sv_promah').vykl === true, 'закон «Промах заряжает» включён без галочки');
  ok(a.zp === 0, `без галочки промах оставил заряд ${a.zp}`); ok(Math.abs(b.zp - Math.min(Z.zapas, b.n * Z.dolya)) < 1e-6 && b.zp > 3, `залп ${b.n} искр мимо: заряд ${b.zp}, ждали ${Math.min(Z.zapas, b.n * Z.dolya)}`);
  ok(a.ost > 0 && b.ost >= 0 && Math.abs((a.ost - b.ost) - b.zp) < 1.5 && b.zp2 === 0, `заряженный залп ${b.n2} искр: в ничьей осталось ${b.ost}, без закона ${a.ost}, заряд был ${b.zp} — промах не вернулся ударом; заряд после залпа ${b.zp2}`);
  const s = zaryad(cfg0(ZK, { promah: { dolya: 0 } })); ok(s.zp === 0 && Math.abs(s.ost - a.ost) < 1e-6, 'самопроверка: при dolya 0 заряда и тяжёлого залпа быть не должно');
  { const P = cfg0(ZK), S = pole(P); S.doma[2].zp = 9; S.doma[2].n = 1; S.doma[2].vlad = 2; S.doma[0].n = 40; poslat(S, P, 0, -1, false, { x: 0, y: -3.4, cel: -1, rb: IGLA }); idti(S, P, 3); ok(S.doma[2].vlad === 1 && !S.doma[2].zp, `захват не снял чужой заряд: хозяин ${S.doma[2].vlad}, заряд ${S.doma[2].zp}`); }
  const m = zaryad(cfg0(ZK, { promah: { ves_max: 1 } })); ok(Math.abs(m.ost - a.ost) < 1e-6, 'самопроверка: при ves_max 1 залп обязан быть обычным'); }
// 7. Стена (svob.promah.stena, запас, выключено): залп в боковую стену натягивает там зеркало; второй залп туда же отражается; через zhivet_s зеркала нет
const promah = P => { const S = pole(P), X = P.pole.shir / 2 + 1, n = poslat(S, P, 0, -1, false, { x: X, y: -3, cel: -1, rb: IGLA }); idti(S, P, 3); const z = S.zerkala.filter(q => q.do != null), z0 = z[0] ? { ...z[0] } : null; let ots = 0, mimo = 0; poslat(S, P, 0, -1, false, { x: X, y: -3, cel: -1, rb: IGLA }); idti(S, P, 3, () => { for (const e of S.sob) { if (e.tip === 'otskok') ots++; if (e.tip === 'mimo' && e.x > P.pole.shir / 2) mimo++; } }); const posle = S.zerkala.filter(q => q.do != null).length; idti(S, P, 12); return { n, zerkal: z.length, z0, ots, mimo, posle, potom: S.zerkala.filter(q => q.do != null).length }; };
{ const a = promah(cfg0(ZK)), b = promah(cfg0(ZK, { promah: { stena: true } })), Z = RAW.svob.promah; ok(Z.stena === false && a.zerkal === 0 && a.ots === 0, `стена выключена, а из промахов выросло зеркало: ${a.zerkal}, отскоков ${a.ots}`); ok(b.n >= Z.porog && b.zerkal === 1 && b.z0 && b.z0.s === 1 && Math.abs(b.z0.y1 - b.z0.y0 - Z.dlina) < 1e-6, `залп ${b.n} искр в стену: зеркал ${b.zerkal}`); ok(b.ots >= 5 && b.mimo === 0 && b.posle === 1, `второй залп в то же место: отразилось ${b.ots}, ушло за тот же край ${b.mimo}, зеркал после него ${b.posle} (отражённая искра не заряжает стену)`); ok(b.potom === 0, `через zhivet_s зеркало осталось: ${b.potom}`);
  const s = promah(cfg0(ZK, { promah: { stena: true, porog: 999 } })); ok(s.zerkal === 0, 'самопроверка: при porog 999 зеркало не должно родиться'); }
console.log(oshibok ? `svob_varianty: ПРОВАЛОВ ${oshibok} из ${shagov}` : `svob_varianty: ок, проверок ${shagov}`); process.exit(oshibok ? 1 : 0);
