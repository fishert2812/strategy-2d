// Пересчёт «Решающей» (r3/04) по журналам: последовательности вечеров берутся из писем, а не вписаны руками.
// node sety_pereschet.mjs /tmp/logi
import fs from 'fs';
const L = process.argv[2] || '/tmp/logi', DAV = 'rdpj6wh7', ROM = ['av4q9etw', '4u8pvgau', 'y67p56ke']; // Давид и телефоны Романа (vhody/fakty_zhurnalov.md); 9rvsukxc — другой соперник Давида 18.12 12:57
const read = id => { const d = L + '/' + id, o = []; if (!fs.existsSync(d)) return o; for (const f of fs.readdirSync(d)) { if (!f.endsWith('.json')) continue; let j; try { j = JSON.parse(fs.readFileSync(d + '/' + f)); } catch { continue; } if (j.ur === 'вдвоём') o.push({ ...j, id }); } return o.sort((a, b) => a.t - b.t); };
const dav = read(DAV), rom = ROM.flatMap(read);
const fmt = t => new Date(t + 8 * 3600e3).toISOString().slice(5, 16).replace('T', ' ');
// партия Давида считается партией с Романом, если у Романа есть письмо «вдвоём» в ±90 с с противоположным итогом
const pair = g => rom.find(r => Math.abs(r.t - g.t) < 90e3 && ((g.itog === 1 && r.itog === 2) || (g.itog === 2 && r.itog === 1)));
let ev = [], prev = 0; for (const g of dav) { if (g.t - prev > 40 * 60e3) ev.push([]); prev = g.t; ev.at(-1).push(g); }
const seqs = {}, rasn = [];
for (const e of ev) { const m = e.filter(pair).length; const s = e.map(g => g.itog === 1 ? 'D' : g.itog === 2 ? 'O' : '-').join('');
  console.log(fmt(e[0].t), 'партий', e.length, 'с Романом (пара в его журнале)', m, s);
  if (m >= e.length * 0.5) seqs[fmt(e[0].t).slice(0, 5)] = s.replace(/-/g, ''); }
console.log('Вечера с Романом:', seqs);
const AVT = { '14.12': 'ODOOODOODOOOODDDDODDDDOODODDDDDDDDO', '16.12': 'DDDDDDODDOODDDDOODOOODOOD', '18.12': 'DODODDOODODDODDDDOOOOD', '21.12': 'DDDDDDDDO' };
for (const k of Object.keys(AVT)) { const mk = Object.keys(seqs).find(x => x.split('-').reverse().join('.') === k); console.log('сверка', k, mk ? (seqs[mk] === AVT[k] ? 'совпало' : 'РАЗНОЕ ' + seqs[mk]) : 'нет вечера'); }
const S = Object.values(seqs);
for (const N of [2, 3, 4]) { let c = [0, 0], sets = '', ne = 0, tot = 0, ost = [], res = 0, kon = 0;
  for (const s of S) { for (const x of s) { tot++; if (c[1] >= c[0]) ne++; if (c[0] === N - 1 && c[1] === N - 1) res++; x === 'D' ? c[0]++ : c[1]++; if (c[0] === N || c[1] === N) { sets += c[0] === N ? 'D' : 'R'; c = [0, 0]; } } ost.push(c.join(':')); if (c[0] || c[1]) kon++; }
  const R = [...sets].filter(x => x === 'R').length, P = S.join('').split('').filter(x => x === 'O').length;
  console.log(`до ${N}: партий ${tot}, Роман берёт партий ${P} (${(100 * P / tot).toFixed(0)} %), сетов ${sets.length}, Роман ${R} (${(100 * R / sets.length).toFixed(0)} %), Роман не позади в сете ${ne}/${tot}, решающих ${res}, остатки после вечеров ${ost.join(', ')}, вечеров посреди сета ${kon}/${S.length}`); }
// темп близко/далеко — как у автора (вечера ≥20 партий, партии ≥8 с)
const med = x => { const s = [...x].sort((p, q) => p - q); return s.length ? s[s.length >> 1] : NaN; }, bk = {};
for (const e of ev) { if (e.length < 20) continue; let a = 0, b = 0; e.forEach((r, i) => { const diff = Math.abs(a - b); r.itog === 1 ? a++ : b++; if (r.dlit < 8) return; const m = r.sob.filter(s => s[1] === 'мой ход').length + r.sob.filter(s => s[1] === 'ход друга').length;
  const k = (diff <= 1 ? 'близко' : diff >= 4 ? 'далеко' : '') ; if (!k) return; const kk = k + ' ' + (i < e.length / 2 ? 'начало' : 'конец'); (bk[kk] ??= []).push(m / r.dlit * 60); }); }
for (const k of Object.keys(bk).sort()) console.log('темп', k, 'n', bk[k].length, 'медиана ходов/мин', med(bk[k]).toFixed(0));
