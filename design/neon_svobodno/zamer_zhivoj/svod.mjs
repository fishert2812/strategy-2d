// Сводка замеров: node svod.mjs имя=файл.jsonl[+файл2.jsonl] [имя2=…]. Первый набор — «было», остальные сравниваются с ним.
// Модель шанса одна на все названные наборы. ± — 2σ, бутстреп по сериям (семя s), а не по партиям. Что значит число — README.md.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { logit, predict, rng, median, mean } from '../../baza/rabota/shedevr/zamer/lib.mjs';

export const chitat = f => f.split('+').flatMap(x => readFileSync(x, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)));
const prizn = q => [1, q.d - 0.5, (q.d - 0.5) * q.tau]; // доля искр игрока и она же, умноженная на пройденную часть партии
// Счёт одной партии без модели: точки раз в 2 с, смены лидера, «отстающий победил».
function podgotovit(g) { const T = Math.max(1e-6, g.t); let smen = 0, pr = null; for (const r of g.sily) if (r[1] !== r[2]) { const q = r[1] > r[2]; if (pr !== null && q !== pr) smen++; pr = q; }
  const na23 = g.sily.find(r => r[0] >= g.t * 2 / 3), pob = g.itog === 1 ? 1 : 0;
  return { ...g, kl: g.faza ? g.kl + '·2' : g.kl, pob, smen, dolgo: g.t > 90 ? 1 : 0, tochki: g.sily.filter(r => Math.round(r[0]) % 2 === 0).map(r => ({ tau: Math.min(1, r[0] / T), d: r[1] + r[2] ? r[1] / (r[1] + r[2]) : 0.5 })), otst: na23 && na23[1] !== na23[2] ? (pob === (na23[1] < na23[2] ? 1 : 0) ? 1 : 0) : null }; }
// Общая модель шанса на победу по всем наборам сразу; каждая партия весит одинаково.
export function model(nabory) { const X = [], y = [], w = []; for (const g of nabory.flat()) for (const q of g.tochki) { X.push(prizn(q)); y.push(g.pob); w.push(1 / g.tochki.length); } return logit(X, y, w).b; }
// Удивление: какая доля всех скачков шанса (в квадрате) пришлась на последнюю треть партии, вместе с самим исходом.
const udivlenie = (b, g) => { const p = [...g.tochki.map(q => predict(b, prizn(q))), g.pob]; let vse = 0, tret = 0; for (let i = 1; i < p.length; i++) { const d = (p[i] - p[i - 1]) ** 2; vse += d; if (i > p.length * 2 / 3) tret += d; } return vse ? tret / vse : 0; };
export function podgotovitVse(nabory) { const z = nabory.map(n => n.map(podgotovit)), b = model(z); for (const n of z) for (const g of n) g.ud = udivlenie(b, g); return z; }

const poS = z => { const m = new Map(); for (const g of z) (m.get(g.s) || m.set(g.s, []).get(g.s)).push(g); return m; };
const sred = k => z => mean(z.map(g => g[k]).filter(x => x != null)) ?? NaN;
const but = (n, st, B = 400) => { const R = rng(7), o = []; for (let i = 0; i < B; i++) { const v = st(() => Math.floor(R() * n)); if (Number.isFinite(v)) o.push(v); } const m = mean(o); return 2 * Math.sqrt(o.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, o.length - 1)); };
export const pogr = (z, st) => { const K = [...poS(z).values()]; return but(K.length, sl => st(K.flatMap(() => K[sl()]))); };
// Разность «стало − было»: семена общие — серии берутся парами, иначе наборы качаются порознь.
export function raznost(A, B, st) { const a = poS(A), b = poS(B), obsh = [...a.keys()].filter(s => b.has(s)), r = st(B) - st(A); if (obsh.length === a.size && a.size === b.size) return { r, p: but(obsh.length, sl => { const ks = obsh.map(() => obsh[sl()]); return st(ks.flatMap(s => b.get(s))) - st(ks.flatMap(s => a.get(s))); }), para: true };
  return { r, p: Math.hypot(pogr(A, st), pogr(B, st)), para: false }; }

export const CHISLA = [['побед, %', sred('pob'), 100, 1], ['побед с первой попытки, %', z => sred('pob')(z.filter(g => !g.pop)), 100, 1], ['удивление последней трети', sred('ud'), 1, 3], ['отстающий на 2/3 победил, %', sred('otst'), 100, 1], ['смен лидера', sred('smen'), 1, 2], ['медиана, с', z => median(z.map(g => g.t)), 1, 1], ['дольше 90 с, %', sred('dolgo'), 100, 1], ['мера игрока, средняя', sred('th'), 1, 2]];
const pm = (v, p, k, n) => `${(k * v).toFixed(n)}±${(k * p).toFixed(n)}`;
const mestoN = kl => { const [a, b] = kl.split('.'); return b ? +a * 10 + +b : parseInt(kl.slice(1)) * 30 + (kl.endsWith('·2') ? 8 : 7); }; // порядок похода: страж с1 идёт за блоком 3; с1·2 — его второе поле

function pechat(imena, z) { const t = [['', ...imena, ...imena.slice(1).map(i => `${i} − ${imena[0]}`)], ['партий / серий', ...z.map(n => `${n.length} / ${poS(n).size}`)]];
  for (const [im, st, k, n] of CHISLA) t.push([im, ...z.map(q => pm(st(q), pogr(q, st), k, n)), ...z.slice(1).map(q => { const d = raznost(z[0], q, st); return (d.r > 0 ? '+' : '') + pm(d.r, d.p, k, n) + (Math.abs(d.r) > d.p ? ' *' : ''); })]);
  t.push(['с зеркалом, % партий', ...z.map(n => (100 * mean(n.map(g => g.zerk ? 1 : 0))).toFixed(0))], ['прервано по времени, партий', ...z.map(n => String(n.filter(g => !g.itog).length))]);
  const sh = t[0].map((_, i) => Math.max(...t.map(r => (r[i] || '').length))); for (const r of t) console.log(r.map((x, i) => x.padEnd(sh[i])).join('  ').trimEnd());
  if (z.length > 1) console.log(`* — разность больше своей погрешности. ${z.slice(1).every(n => raznost(z[0], n, () => 0).para) ? 'Семена общие, серии сравнены парами.' : 'Семена РАЗНЫЕ: погрешность разности шире.'}`);
  const kl = [...new Set(z.flat().map(g => g.kl))].sort((a, b) => mestoN(a) - mestoN(b)); console.log('\nПо боям: побед с первой попытки, % / всех, % (партий)');
  for (const k of kl) console.log(k.padEnd(6) + z.map(n => { const a = n.filter(g => g.kl === k), p = a.filter(g => !g.pop), f = q => q.length ? (100 * sred('pob')(q)).toFixed(0) : '—'; return `${f(p)} / ${f(a)} (${a.length})`.padEnd(20) }).join('  ').trimEnd()); }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { const a = process.argv.slice(2).filter(x => x !== '--');
  if (!a.length) { console.error('  node svod.mjs bylo=a.jsonl stalo=b.jsonl'); process.exit(1); }
  const pary = a.map((x, i) => { const m = x.match(/^([^=]+)=(.+)$/); return m ? [m[1], m[2]] : ['набор ' + (i + 1), x]; });
  pechat(pary.map(p => p[0]), podgotovitVse(pary.map(p => chitat(p[1])))); }
