// Живой соперник: партия и поход робота против компьютера, который играет КАК В ИГРЕ («Свободный выстрел»).
// Сборка повторяет main.js: novaya() (от выбора закона до DZ.nachalo), шаг кадра (shag → PC.shag → DZ.shag) и событие 'konec' (DZ.posle, точность зеркала, почерк, BL.posle).
// Модули игры берутся прямо из proby/neon/svobodno/, копий нет. Сверку вызовов с main.js держит test_svob_zamer_zhivoj.mjs.
// Прежний робот (varianty_1612/roboty.mjs) играл против новичкового соперника: мера 0 и natyag.shag. Он остался здесь опцией sopernik: 'novichok' — для сравнения и самопроверки.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, sila } from '../../../proby/neon/svobodno/sim.js';
import { vybrat, primenit, galki } from '../../../proby/neon/svobodno/opyty.js';
import * as NT from '../../../proby/neon/svobodno/natyag.js';
import * as MK from '../../../proby/neon/svobodno/merka.js';
import * as DZ from '../../../proby/neon/svobodno/dirizher.js';
import * as PC from '../../../proby/neon/svobodno/pocherk.js';
import * as RZ from '../../../proby/neon/svobodno/rezhisser.js';
import * as BL from '../../../proby/neon/svobodno/blok.js';
import * as UR from '../../../proby/neon/svobodno/urovni.js';
import { sopernik, nastroit, sektor, rostSektora, chervoUzla, urokUzla, celUzla, hozyain, stol } from '../../../proby/neon/svobodno/lestnica.js';
import { celPolya } from '../../../proby/neon/svobodno/cel.js';
import { ROB, RUKA } from '../zamer/rob.mjs';

const J = f => JSON.parse(readFileSync(new URL('../../../proby/neon/svobodno/' + f, import.meta.url)));
export const D0 = J('neon.json'), NJ = J('natyag.json'), MJ = J('merka.json'), DJ = J('dirizher.json'), UJ = J('urovni.json');
const NJm = { ...NJ, v_partii: { ...NJ.v_partii, sobran_k: 1 } }; // main.js: с «Меркой» ускорения «собран» нет
export { DJ as DIRIZHER }; // числа «Дирижёра» этого процесса: тест меняет их, чтобы сравнить с правилом и без (test_svob_chasy.mjs)
export const VERSIYA = D0.versiya;
export const ROBOTY = Object.keys(ROB);
export const GALKI = D0.opyty.map(o => o.k), NE_UMEET = ['sv_duelz', 'sv_koloda', 'sv_zhiv_david', 'sv_zhiv_roman', 'sv_zhiv_ten', 'sv_zhiv_vecher', 'konstr', 'recept', 'etalon', 'novichok', 'merka']; // эти галочки main.js обслуживает кодом, которого здесь нет: замер с ними мерил бы другую игру

export const NASTR = { // настройки по умолчанию: как в игре
  sopernik: 'zhivoj',   // 'zhivoj' — «Дирижёр» и мера; 'novichok' — старый робот: мера 0 и natyag.shag
  mera: 'rastet',       // 'rastet' — память телефона идёт от боя к бою; 'nol' — каждый бой как первый на новом телефоне
  robot: 'Z12',         // имя из zamer/rob.mjs
  drozh: 12,            // дрожь руки, px; 0 — рука без дрожи; null — без руки: бьёт точно по пути
  popytok: 4,           // попыток на бой; потом бой пропущен, как кнопкой «Пропустить» (в игре предела нет)
  faza2: true,          // второе поле стража
  pristrel: 'zhrebij',  // «Пристрелка»: 'zhrebij' — доля телефонов, как в игре; 1 или 0 — всем или никому
  polya: 'igra',        // семя партии: 'igra' — BL.semya, одно на уровень; 'raznye' — своё у каждой партии
  galki: {},            // галочки ⚙ поверх обычных: { zerkalo: 'vykl' }
  pravka: null,         // числа поверх neon.json: { svob: { … } } — проба правила без правки игры
  predel_s: 200,        // дольше — партия прервана и записана как поражение (itog 0)
  dt: 1 / 30,           // шаг расчёта; телефон считает по кадрам, 1/60
};

const slit = (a, b) => { for (const k in b) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') slit(a[k], b[k]); else a[k] = b[k]; } return a; };
const pravleny = new WeakMap(), chisla = o => { if (!o.pravka) return D0; if (!pravleny.has(o.pravka)) pravleny.set(o.pravka, slit(structuredClone(D0), o.pravka)); return pravleny.get(o.pravka); };
const sluchaj = n => { let z = (n * 2654435761 + 12345) >>> 0; return () => { z = (z + 0x6D2B79F5) >>> 0; let x = Math.imul(z ^ (z >>> 15), z | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };

// Память телефона, от которой зависит соперник: neon_merka, neon_pocherk, neon_zerkalo, neon_rezhisser, sv_ab_pristrel.
export function telefon(semya = 0, o = NASTR) { const dolya = chisla(o).svob.bot.uchenik.pristrel?.dolya ?? 0;
  return { merka: MK.novoe(MJ), pocherk: null, zerkalo: { acc: DJ.zerk.acc0 }, rezhisser: [], podryad: 0, pristrel: o.pristrel === 'zhrebij' ? (sluchaj(semya + 7)() < dolya ? 1 : 0) : +o.pristrel }; }

// novaya() из main.js: числа партии, поле и соперник. b — место похода (blok.js), tel — память телефона.
export function sobrat(b, semya, tel, o) { const D = chisla(o), st = BL.stupen(b), sop0 = sopernik(D.lestnica, D.soperniki.spisok, st);
  const g = galki(D.opyty, o.galki), zk = stol(D, g, {}, sop0, {}), vkl = vybrat(D.opyty, o.galki, zk), P = primenit(D, vkl);
  const sop = { ...sop0, boss: !!b.boss }, ur = nastroit(P, sop); sop.sek = P.sektora && sektor(P.sektora, st) || null; rostSektora(P, sop.sek); chervoUzla(P, st);
  if (!(b.boss || b.uroven > 0)) urokUzla(P, st);
  if (zk && !P.urok) hozyain(P, zk);
  delete P.cel; if (!(b.boss || b.uroven < BL.UROVNEJ - 1)) celUzla(P, P.sektora, st);
  const novichok = o.sopernik === 'novichok', sost = novichok ? MK.novoe(MJ) : tel.merka;
  const u = b.boss ? 'boss' : b.uroven, tr = MK.trudnost(MJ, st, b.boss ? 'b' : u === 0 ? 'u' : u === BL.UROVNEJ - 1 ? 'c' : 'p', UR.klyuch(b)), x = MK.natyag(MJ, sost.th, u, tr, b.proigr, MK.blokNomer(b));
  const mk = { x, b: tr, u, r: MK.rychagi(MJ, NJ, x, sost.temp), zerk: null };
  if (!novichok && vkl.zerkalo && vkl.dirizher && P.pocherk && tel.pocherk) { const z = { p: tel.pocherk, acc: tel.zerkalo.ruch ?? tel.zerkalo.acc, ur: PC.uroven(tel.pocherk, P.pocherk) }; if (DZ.zerkVkl(DJ, z) && ((UR.uroven(UJ, b, 'rovnyj') || {}).cel || {}).tip !== 'derzhis' /* как в main.js: «Продержись» без зеркала */) { mk.zerk = z; mk.r = { ...mk.r, zapas: 0 }; } }
  P.sop.start += mk.r.zapas;
  const rzV = RZ.vybrat(P.rezhisser, b, tel.rezhisser, 'pohod', vkl);
  UR.vUroven(P, D, UJ, UR.uroven(UJ, b, rzV), b, mk.r.zapas); if (P.pristrel && !tel.pristrel) delete P.pristrel;
  const S = novayaPartiya(P, semya, ur); celPolya(P, S); if (P.rezh) P.rezh.vkl = false;
  const nt = NT.nachalo(novichok ? NJ : NJm, S, P, 0, true); nt.b = { dumaet_s: mk.r.dumaet_s, oshibka: mk.r.oshibka }; nt.mk = 1;
  if (!novichok && vkl.dirizher) DZ.nachalo(DJ, MJ, nt, S, P, { th: sost.th, x: mk.x, temp: sost.temp, uroven: mk.u, proigr: b.proigr, pobed: tel.podryad || 0, blok: MK.blokNomer(b), zerk: mk.zerk });
  return { S, P, nt, mk, vkl, rzV, sost };
}

// Одна партия робота. semya — семя руки робота; вернёт строку записи r и память телефона после партии (tel не портится).
export function partiya(b, semya, tel, nastr = {}) { const o = { ...NASTR, ...nastr }, dt0 = o.dt, novichok = o.sopernik === 'novichok';
  if (!ROB[o.robot]) throw new Error(`робота «${o.robot}» нет; есть: ${ROBOTY.join(', ')}`);
  const bylR = Math.random, bylRuka = { ...RUKA }; Math.random = sluchaj(semya); Object.assign(RUKA, { on: o.drozh != null, um: false, drozh: o.drozh ?? 0 }); // рука робота берёт дрожь из Math.random: на время партии он с семенем
  try {
    const { S, P, nt, mk, vkl, rzV, sost } = sobrat(b, o.polya === 'igra' ? BL.semya(b) : semya, tel, o), rb = ROB[o.robot](semya * 3 + 1), pcZ = P.pocherk ? PC.novyj() : null, sily = []; let palec = 1, sek = 0;
    while (!S.itog && S.t < o.predel_s) {
      if (o.tempo) { const k = o.tempo(S, P, dt0); o.dt = dt0 * k; } /* экран замедляет последний удар (posled_udar.js): тот же бой мелким шагом */ shag(S, P, o.dt); if (pcZ) PC.shag(pcZ, S, P); if (nt.dz) DZ.shag(DJ, MJ, NJm, nt, S, P, o.dt); else NT.shag(novichok ? NJ : NJm, nt, S, P, o.dt); S.sob.length = 0; if (S.itog) break;
      if (S.t >= sek) { sek++; const pl = k => S.doma.filter(d => d.vlad === k && d.tip !== 'hq').length; sily.push([+S.t.toFixed(1), Math.round(sila(S, 1)), Math.round(sila(S, 2)), pl(1), pl(2)]); }
      if ((palec -= o.dt) <= 0) { palec = rb(S, P); S.sob.length = 0; MK.kas(MJ, S); }
    }
    const pobeda = S.itog === 1, n = { ...tel, podryad: pobeda ? (tel.podryad || 0) + 1 : 0 }; // побед подряд, в телефоне lest.podryad
    if (!novichok) { // событие 'konec' в main.js
      const bV = RZ.bVar(P.rezhisser, rzV), uB = UR.uroven(UJ, b); n.rezhisser = RZ.zapisat(P.rezhisser, tel.rezhisser, { k: UR.klyuch(b), v: rzV, pob: pobeda, minDol: nt.minDol, t: S.t, norma: uB && uB.norma_s }, 'pohod', vkl);
      n.merka = (nt.dz ? DZ.posle.bind(null, DJ) : MK.posle)(MJ, tel.merka, { pobeda, minDol: nt.minDol, maxDol: nt.maxDol, x: mk.x, b: mk.b + bV, bVar: bV }, S, nt);
      if (nt.dz && nt.dz.zk) n.zerkalo = DZ.zerkPosle(DJ, tel.zerkalo, pobeda);
      const p = pcZ && PC.itog(pcZ, P.pocherk); if (p) n.pocherk = PC.nakopit(tel.pocherk, p, P.pocherk);
    }
    // dir — секунд, в которые DZ.shag на деле считал натяг: 0 у новичкового соперника. zerk — точность копии в этой партии, 0 — без зеркала.
    return { tel: n, r: { kl: UR.klyuch(b), ...(b.boss ? { faza: b.faza || 0, ...(S.strazhT != null ? { vtoraya: +S.strazhT.toFixed(1) } : {}) } : {}), semya, itog: S.itog, t: +S.t.toFixed(1), th: +sost.th.toFixed(2), dir: nt.dz ? +nt.dz.st.toFixed(1) : 0, zerk: mk.zerk ? +mk.zerk.acc.toFixed(3) : 0, um: +(nt.um || 0).toFixed(2), minDol: +nt.minDol.toFixed(2), isp: nt.dz && nt.dz.isT ? 1 : 0, sily } };
  } finally { Math.random = bylR; Object.assign(RUKA, bylRuka); }
}

// Поход робота по блокам bloki = [от, до] с памятью телефона. s — номер серии (семя). Каждую партию отдаёт в kazhdaya(r); вернёт все партии и последнюю память.
// Блок 1 — это bloki [1, 1]; страж сектора идёт за блоками 3, 6, 9, 12, 15. nachalo — своя память телефона вместо новой (начать с поздней мерой).
export function pohod(s, nastr = {}, bloki = [1, BL.BLOKOV], { sdvig = 0, nachalo = null, kazhdaya = null } = {}) { const o = { ...NASTR, ...nastr }, nov = () => ({ ...telefon(sdvig + s, o), ...nachalo }), vse = [];
  let tel = nov(), b = { blok: bloki[0], uroven: 0, proigr: 0, vBloke: 0, boss: 0, faza: 0 }, k = 0;
  while (!BL.konec(b) && MK.blokNomer(b) <= bloki[1]) { const mesto = b.boss ? 74 + b.boss : 5 * (b.blok - 1) + b.uroven; // номер места 0…79, как в MESTA
    const sem = sdvig + s * 131 + mesto * 7 + k + (b.faza ? 400009 : 0), z = partiya(b, sem, tel, o), pob = z.r.itog === 1, r = { s, pop: k, ...z.r }; tel = o.mera === 'nol' ? nov() : z.tel; vse.push(r); if (kazhdaya) kazhdaya(r);
    k++; if (z.r.vtoraya != null) b.faza = 1; /* страж взорвался: в телефоне вторая жизнь (main.js, событие strazh_vzryv) */ const dalshe = pob || k >= o.popytok; b = BL.posle(b, dalshe).sost; if (b.boss && b.faza && !o.faza2) b = BL.posle(b, true).sost;
    if (dalshe) k = 0; if (o.mera === 'nol') b.proigr = 0;
  }
  return { partii: vse, tel };
}
