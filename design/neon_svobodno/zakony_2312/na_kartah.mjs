// «Двойник» на настоящих случайных картах: те же зёрна, что в игре, свои законы карт сняты. Роботы и мерки — сито карт.
// node na_kartah.mjs <json чисел | net> [шаг по запасу = 8] [игр на карту = 4]
import { readFileSync } from 'node:fs'; 
import { sozdat } from '../../../proby/neon/svobodno/karty.js';
// сито читает neon.json само: подменяем в нём числа закона до загрузки
import fs from 'node:fs'; import { syncBuiltinESMExports } from 'node:module';
const [ch = '{}', shag = 8, igr = 4] = process.argv.slice(2), chtenie = fs.readFileSync;
fs.readFileSync = (f, ...a) => { const t = chtenie(f, ...a); if (ch === 'net' || !String(f).endsWith('neon.json')) return t; const J = JSON.parse(t); Object.assign(J.svob.dvojnik, JSON.parse(ch)); return JSON.stringify(J); }; syncBuiltinESMExports();
const { merit } = await import('../karty_sluchaj_2312/sito.mjs');
const KJ = JSON.parse(readFileSync(new URL('../../../proby/neon/svobodno/karty.json', import.meta.url))), K = sozdat(KJ);
const T = [], sm = [], w = [0, 0, 0]; let kart = 0, s = 0, vz = 0, boev = 0;
for (let i = 0; i < KJ.zapas.boj.length; i += +shag) { const k = { ...K.karta(KJ.zapas.boj[i]), zakony: ch === 'net' ? [] : ['sv_dvojnik'] };
  const o = merit(k, +igr); kart++; if (o.sob.dvojnik) s++; vz += o.sob.dvojnik || 0; boev += o.T.length; T.push(...o.T); sm.push(...o.smen); o.w.forEach((x, j) => w[j] += x); }
T.sort((a, b) => a - b); const q = p => T[Math.floor(p * (T.length - 1))];
console.log(JSON.stringify({ ch, kart, boev, dlina: q(0.5), chetvert: q(0.25), koroche12: +(100 * T.filter(t => t < 12).length / boev).toFixed(1), smen: +(sm.reduce((a, b) => a + b, 0) / boev).toFixed(2), storony: w, kart_s_paroj: s, boev_s_zakonom: +(100 * vz / boev).toFixed(0) }));
