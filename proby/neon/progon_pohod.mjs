// Прогон похода: роботы проходят узлы подряд с умной подстройкой, как живой игрок. node proby/neon/progon_pohod.mjs [серий] [партий] [ход, с] [ошибка]
// START — с какого узла, DO — до какого, STOP=1 — без отката после поражения, USP=n,t — «Успей» в «Поясе». Печатает побед/попыток по узлам.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, botHod } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import * as NT from './natyag.js';
import { ruka } from './zhurnal.js';
import { sopernik, nastroit, boss, sektor, rostSektora, chervoUzla, urokUzla, celUzla, posle } from './lestnica.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), NJ = JSON.parse(readFileSync(new URL('./natyag.json', import.meta.url)));
const RU = process.env.ZHURNAL ? ruka(readFileSync(process.env.ZHURNAL, 'utf8')) : null; // ZHURNAL=файл — рука робота из журнала живых партий (Ш7)
if (process.env.ZHURNAL && !RU) { console.log('в журнале нет пауз между касаниями — руку не взять'); process.exit(1); }
const SER = +(process.argv[2] || 4), PART = +(process.argv[3] || 80), NS = RAW.soperniki.spisok.length, [kazhd, osh] = [RU ? RU.hod_s : +(process.argv[4] || 3), +(process.argv[5] || 0.15)];
if (RU) console.log(`рука из журнала: ход раз в ${RU.hod_s} с (середина пауз по ${RU.partij} партиям)`);
const popytok = Array(NS + 1).fill(0), pobed = Array(NS + 1).fill(0); let doshli = [];
for (let ser = 0; ser < SER; ser++) { let lest = { stupen: +(process.env.START || 1), podryad: 0, shchit: false, rekord: 1 }, nts = NT.novoe(NJ, true);
  for (let k = 0; k < PART && lest.stupen <= +(process.env.DO || NS); k++) { const P = primenit(RAW, vybrat(RAW.opyty, {})); if (process.env.USP) { const [n, t] = process.env.USP.split(","); P.sektora.spisok[1].uspej.n = +n; P.sektora.spisok[1].uspej.t_s = +t; } for (const o of RAW.opyty) if (o.zakon) delete P[o.k]; if (P.rezh) P.rezh.vkl = false;
    const sop = sopernik(P.lestnica, RAW.soperniki.spisok, lest.stupen); sop.boss = boss(P, sop.st, NS); const ur = nastroit(P, sop); const sek = P.sektora && sektor(P.sektora, sop.st); rostSektora(P, sek); chervoUzla(P, sop.st); urokUzla(P, sop.st); delete P.cel; celUzla(P, P.sektora, sop.st);
    const S = novayaPartiya(P, ser * 1000 + k * 7 + 3, ur), nt = NT.nachalo(NJ, S, P, nts.s, true); const p = sop.p || {}; if (p.dumaet_k) nt.b.dumaet_s *= p.dumaet_k; if (p.oshibka != null) nt.b.oshibka = p.oshibka;
    let t = 2; while (!S.itog && S.t < 300) { shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = kazhd; botHod(S, P, 1, osh); } }
    const win = S.itog === 1; popytok[sop.st]++; pobed[sop.st] += win; nts = NT.posle(NJ, nts, win, nt.minDol, { maxDol: nt.maxDol, t: S.t, umno: true }); { const r = posle(P.lestnica, lest, win).sost; if (process.env.STOP && !win) r.stupen = lest.stupen; lest = r; } }
  doshli.push(lest.stupen); }
console.log(`робот ход ${kazhd}с: дошли до узла`, doshli.join(' '));
console.log('узел: побед/попыток', popytok.map((n, i) => n ? `${i}:${pobed[i]}/${n}` : '').filter(Boolean).join(' '));
const dolya = i => popytok[i] ? pobed[i] / popytok[i] : null, vne = [];
for (let i = 1; i <= NS; i++) { const d = dolya(i); if (d != null && popytok[i] >= 5 && (d < 0.3 || d > 0.9)) vne.push(`${i}: ${Math.round(d * 100)} %`); }
console.log('узлы вне 30–90 % побед (от 5 попыток):', vne.join(', ') || 'нет');
{ const s29 = dolya(29), sos = [27, 28, 30].map(dolya).filter(d => d != null); if (s29 != null && sos.length) console.log(`узел 29: ${Math.round(s29 * 100)} % побед, соседи 27/28/30 в среднем ${Math.round(sos.reduce((a, b) => a + b, 0) / sos.length * 100)} %`); }
if (RU) console.log('живые партии из журнала, побед/попыток:', Object.entries(RU.uzly).map(([n, u]) => `${n}:${u.pobed}/${u.popytok}`).join(' ') || 'нет узлов');
