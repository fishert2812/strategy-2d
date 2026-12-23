// Движок любой версии «Свободного выстрела» без экрана: поле и соперник собраны как main.js → novaya(), кадр — shag → почерк → «Дирижёр».
// Версия — папка svobodno (KOR). Робота сверяем с человеком на той версии, в которую человек играл: git archive <коммит> proby/neon/svobodno.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
export const NYNE = new URL('../../../proby/neon/svobodno/', import.meta.url).href;
const kesh = new Map();
export const igra = KOR => { const k = KOR ? (KOR.startsWith('file:') ? KOR : pathToFileURL(KOR + '/').href) : NYNE; if (!kesh.has(k)) kesh.set(k, sobratIgru(k)); return kesh.get(k); };

// Что main.js кладёт поверх полей при загрузке: файл читает его галочка. Наложение, которого прибор не умеет, и новый файл чисел — стоп, а не тихо другая игра (23.12: поля 17 декабря прибор не видел, и чистую версию мерили не ту).
const ZNAKOMYE = new Set('neon natyag merka dirizher urovni urovni_17 urovni_et urovni_k urovni_r ekran_glavnyj ekran_igry ekran_itog ekran_dvoih ekran_s_kem en galaktika karty novosti obryv polya_vdvoem spisok zavtra zhivye version'.split(' '));
export const vklyuchena = (D, k) => { const o = D.opyty.find(o => o.k === k); return !!o && !o.vykl; };
function nalozhit(KOR, J, { D, MJ, DJ, UJ, UR }) {
  const novye = [...readFileSync(new URL(KOR + 'main.js'), 'utf8').matchAll(/fetch\(['"`](?:[\w./-]*\/)?(\w+)\.json/g)].map(m => m[1]).filter(f => !ZNAKOMYE.has(f)); if (novye.length) throw new Error(`main.js читает незнакомые прибору файлы: ${[...new Set(novye)].join(', ')}. Меняют бой — научи igra.mjs, нет — впиши в ZNAKOMYE`);
  for (const k of ['recept', 'konstr']) if (vklyuchena(D, k)) throw new Error(`галочка ${k} включена: её поля прибор читать не умеет`);
  if (vklyuchena(D, 'etalon')) UR.nalozhitEt(UJ, J('urovni_et.json')); if (vklyuchena(D, 'novichok')) { const E = J('urovni_et.json'); if (E.novichok) UR.nalozhitEt(UJ, E.novichok); }
  if (vklyuchena(D, 'sv_pravila17')) { const F = J('urovni_17.json'); UR.nalozhit17(UJ, D, F); Object.assign(MJ.trudnost_ur, F.trudnost_ur); Object.assign(DJ, F.dirizher); }
}

async function sobratIgru(KOR) {
  const m = async f => { try { return await import(KOR + f); } catch (e) { if (e.code === 'ERR_MODULE_NOT_FOUND') return null; throw e; } }, J = f => JSON.parse(readFileSync(new URL(KOR + f)));
  const [SIM, OP, NT, MK, DZ, PC, RZ, BL, UR, LS, CEL, UM, ZL] = await Promise.all(['sim', 'opyty', 'natyag', 'merka', 'dirizher', 'pocherk', 'rezhisser', 'blok', 'urovni', 'lestnica', 'cel', 'um', 'zalp'].map(f => m(f + '.js')));
  const D = J('neon.json'), NJ = J('natyag.json'), MJ = J('merka.json'), DJ = J('dirizher.json'), UJ = J('urovni.json'), NJm = { ...NJ, v_partii: { ...NJ.v_partii, sobran_k: 1 } };
  nalozhit(KOR, J, { D, MJ, DJ, UJ, UR });
  const telefon = () => ({ merka: MK.novoe(MJ), pocherk: null, zerkalo: { acc: DJ.zerk ? DJ.zerk.acc0 : 1 }, rezhisser: [], pristrel: 0 });
  // b — место похода, tel — память телефона, o — { semya, variant, galki }: что записал журнал. Без них — как решит игра.
  function sobrat(b, tel, o = {}) {
    const st = BL.stupen(b), sop0 = LS.sopernik(D.lestnica, D.soperniki.spisok, st), g = OP.galki(D.opyty, o.galki || {}), zk = LS.stol(D, g, {}, sop0, {}), vkl = OP.vybrat(D.opyty, o.galki || {}, zk), P = OP.primenit(D, vkl);
    const sop = { ...sop0, boss: !!b.boss }, ur = LS.nastroit(P, sop); sop.sek = P.sektora && LS.sektor(P.sektora, st) || null; LS.rostSektora(P, sop.sek); LS.chervoUzla(P, st);
    if (!(b.boss || b.uroven > 0)) LS.urokUzla(P, st); if (zk && !P.urok) LS.hozyain(P, zk);
    delete P.cel; if (!(b.boss || b.uroven < BL.UROVNEJ - 1)) LS.celUzla(P, P.sektora, st);
    const u = b.boss ? 'boss' : b.uroven, tr = MK.trudnost(MJ, st, b.boss ? 'b' : u === 0 ? 'u' : u === BL.UROVNEJ - 1 ? 'c' : 'p', UR.klyuch(b)), x = MK.natyag(MJ, tel.merka.th, u, tr, b.proigr, MK.blokNomer(b));
    const mk = { x, b: tr, u, r: MK.rychagi(MJ, NJ, x, tel.merka.temp), zerk: null };
    if (vkl.zerkalo && vkl.dirizher && P.pocherk && tel.pocherk && DZ.zerkVkl) { const z = { p: tel.pocherk, acc: tel.zerkalo.ruch ?? tel.zerkalo.acc, ur: PC.uroven(tel.pocherk, P.pocherk) }; if (DZ.zerkVkl(DJ, z)) { mk.zerk = z; mk.r = { ...mk.r, zapas: 0 }; } }
    P.sop.start += mk.r.zapas; const rzV = o.variant || RZ.vybrat(P.rezhisser, b, tel.rezhisser, 'pohod', vkl);
    UR.vUroven(P, D, UJ, UR.uroven(UJ, b, rzV), b, mk.r.zapas); if (P.pristrel && !tel.pristrel) delete P.pristrel;
    if (o.pole) { P.ur = { doma: o.pole.doma, chervo: null }; P.svUr = o.pole.sv; } // поле случайной карты вместо поля похода
    const S = SIM.novayaPartiya(P, o.semya ?? BL.semya(b), ur); CEL.celPolya(P, S); if (P.rezh) P.rezh.vkl = false;
    const nt = NT.nachalo(NJm, S, P, 0, true); nt.b = { dumaet_s: mk.r.dumaet_s, oshibka: mk.r.oshibka }; nt.mk = 1;
    if (vkl.dirizher) DZ.nachalo(DJ, MJ, nt, S, P, { th: tel.merka.th, x: mk.x, temp: tel.merka.temp, uroven: mk.u, proigr: b.proigr, blok: MK.blokNomer(b), zerk: mk.zerk });
    return { S, P, nt, mk, vkl, rzV, b, pcZ: P.pocherk ? PC.novyj() : null };
  }
  function shag(q, dt) { SIM.shag(q.S, q.P, dt); if (q.pcZ) PC.shag(q.pcZ, q.S, q.P); if (q.nt.dz) DZ.shag(DJ, MJ, NJm, q.nt, q.S, q.P, dt); else NT.shag(NJm, q.nt, q.S, q.P, dt); }
  // Память телефона после партии — событие «konec» в main.js.
  function posle(tel, q) { const { S, P, nt, mk, vkl, rzV, b } = q, pobeda = S.itog === 1, n = { ...tel }, bV = RZ.bVar(P.rezhisser, rzV), uB = UR.uroven(UJ, b);
    n.rezhisser = RZ.zapisat(P.rezhisser, tel.rezhisser, { k: UR.klyuch(b), v: rzV, pob: pobeda, minDol: nt.minDol, t: S.t, norma: uB && uB.norma_s }, 'pohod', vkl);
    n.merka = (nt.dz ? DZ.posle.bind(null, DJ) : MK.posle)(MJ, tel.merka, { pobeda, minDol: nt.minDol, maxDol: nt.maxDol, x: mk.x, b: mk.b + bV, bVar: bV }, S, nt);
    if (nt.dz && nt.dz.zk) n.zerkalo = DZ.zerkPosle(DJ, tel.zerkalo, pobeda); const p = q.pcZ && PC.itog(q.pcZ, P.pocherk); if (p) n.pocherk = PC.nakopit(tel.pocherk, p, P.pocherk); return n; }
  // Страж: один бой с двумя жизнями (strazhi.js) или, как 17 декабря, два боя на двух полях подряд.
  const dveZhizni = b => { const s = b.boss && UJ.strazhi && UJ.strazhi[b.boss - 1]; return !!(s && s.strazh); };
  return { KOR, SIM, UM, ZL, MK, BL, UR, PC, D, MJ, DJ, telefon, sobrat, shag, posle, dveZhizni };
}
