// Чтение писем, паузы, сессии, калиброванная p(t) и свойства партий. Используется zamer.mjs.
import { prochitat } from '../../../../../proby/neon/logi_razbor.mjs';
import { logit, predict, rng } from './lib.mjs';

export const PAPKA = process.env.LOGI || '/tmp/logi';
export const SESSIYA_S = 600; // пауза больше 10 минут — конец сессии

// Все письма с паузой до следующего письма того же игрока, сессией и номером в сессии.
export function pisma() {
  const v = prochitat(PAPKA), po = new Map();
  for (const p of v) { if (!po.has(p.id)) po.set(p.id, []); po.get(p.id).push(p); }
  const out = [];
  for (const [id, ps] of po) {
    let ses = 0, nom = 0;
    ps.forEach((p, i) => {
      const nx = ps[i + 1], num = p.m.log ? p.m.log.meta.nomer : p.m.n != null ? p.m.n - 1 : null;
      const numN = nx ? (nx.m.log ? nx.m.log.meta.nomer : nx.m.n != null ? nx.m.n - 1 : null) : null;
      const pauza = nx ? (nx.t - nx.m.dlit * 1000 - p.t) / 1000 : Infinity;
      const propusk = !!nx && num != null && numN != null && numN - num !== 1; // между письмами была партия без письма (или счётчик сбился): пауза неизвестна
      nom++;
      const r = { id, t: p.t, m: p.m, r: p.r, num, pauza, propusk, est_sled: !!nx, sled: nx || null, ses: id + '#' + ses, nomer_v_sessii: nom,
        vd: p.m.ur === 'вдвоём', log: !!p.m.log, itog: p.m.brosil ? 0 : p.m.itog };
      out.push(r);
      if (!(pauza <= SESSIYA_S)) { ses++; nom = 0; }
    });
  }
  return out.sort((a, b) => a.t - b.t);
}

// Точки партии с логом: d = искр игрока / все искры, tau = t / длина.
export function tochki(log) {
  const s = log.sily, T = Math.max(1e-6, s[s.length - 1][0]);
  return s.map(([t, a, b]) => ({ t, tau: Math.min(1, t / T), d: a + b ? a / (a + b) : 0.5, a, b }));
}

// Признаки модели p(t). M1: [1, d−0,5, (d−0,5)·tau] — как в задании. M2: добавляет tau и (d−0,5)·tau².
export const MODELI = {
  M1: q => [1, q.d - 0.5, (q.d - 0.5) * q.tau],
  M2: q => [1, q.d - 0.5, (q.d - 0.5) * q.tau, q.tau, (q.d - 0.5) * q.tau * q.tau],
};

// Кросс-подгонка p(t) по партиям: K частей, каждая партия получает p из модели, обученной без неё. Вес точки 1/число точек партии.
export function podognatP(igry, model, K = 5, seed = 3) {
  const R = rng(seed), por = igry.map((g, i) => [R(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), chast = Array(igry.length);
  por.forEach((i, j) => { chast[i] = j % K; });
  const f = MODELI[model], koef = [];
  for (let k = 0; k < K; k++) {
    const X = [], y = [], w = [];
    igry.forEach((g, i) => { if (chast[i] === k) return; for (const q of g.q) { X.push(f(q)); y.push(g.pob); w.push(1 / g.q.length); } });
    const { b } = logit(X, y, w); koef.push(b);
    igry.forEach((g, i) => { if (chast[i] !== k) return; g.p = g.q.map(q => predict(b, f(q))); });
  }
  // Полная модель на всех партиях — только для показа коэффициентов.
  const X = [], y = [], w = []; for (const g of igry) for (const q of g.q) { X.push(f(q)); y.push(g.pob); w.push(1 / g.q.length); }
  return { vse: logit(X, y, w), koef };
}

// Лог-потеря на отложенных точках (вес — 1/число точек партии).
export function logLoss(igry) { let s = 0, n = 0; for (const g of igry) for (const p of g.p) { const pp = Math.min(1 - 1e-6, Math.max(1e-6, p)); s += -(g.pob ? Math.log(pp) : Math.log(1 - pp)) / g.p.length; n += 1 / g.p.length; } return s / n; }

// p в точке tau (линейная вставка между замерами).
function pV(g, tau) { const q = g.q; for (let i = 1; i < q.length; i++) if (q[i].tau >= tau) { const a = q[i - 1], b = q[i], u = b.tau - a.tau ? (tau - a.tau) / (b.tau - a.tau) : 0; return g.p[i - 1] + u * (g.p[i] - g.p[i - 1]); } return g.p[g.p.length - 1]; }

// Свойства партии из пункта 3 задания. p — вероятность победы игрока.
export function svoistva(g) {
  const p = g.p, pobW = g.pob === 1; // победил игрок? иначе победил компьютер (в том числе при брошенной партии)
  let V = 0, plus = 0; for (let i = 1; i < p.length; i++) { const d = p[i] - p[i - 1]; V += Math.abs(d); if (d > 0) plus += d; }
  const pW = p.map(x => pobW ? x : 1 - x); // p победителя
  const posl = g.q.map((q, i) => [q.tau, i]).filter(([t]) => t >= 2 / 3).map(([, i]) => i);
  const pL = i => pobW ? 1 - p[i] : p[i]; // p проигравшего
  const pSer = pV(g, 0.5);
  return {
    V, smen: g.r.smenLidera, yama: Math.min(...pW), pochti: Math.max(...posl.map(pL)), neozh: 1 - (pobW ? pSer : 1 - pSer),
    plus, dlit: g.m.dlit, temp: g.r.temp, pSer,
  };
}
export const SVOISTVA = [
  ['V', 'Качание V'], ['smen', 'Смен лидера'], ['yama', 'Яма победителя (мин. p победителя)'], ['pochti', 'Почти-победа проигравшего'],
  ['neozh', 'Неожиданность итога'], ['plus', 'Плюс-удивление игрока'], ['dlit', 'Длина, с'], ['temp', 'Темп, ходов игрока в минуту'],
];
