// Общая подготовка сцен для сторожей «Капли» в браузере (урок L164). Сцена живёт по часам игры, а не по часам стены:
// шаг игры не длиннее 0,05 с, и на занятом раннере CI игра идёт в несколько раз медленнее настоящего времени. Сила сцены на setInterval
// («течение несёт на 0,5 каждые 30 мс») за те же 10 с игры уносила клетку втрое дальше, чем у автора, и сторож шатался.
// Вторая причина: сцены чистили старый список охотников руками, новые жители (церкомонада, трубач…) в него не входили и съедали клетку сцены.
// vstavit(p) — до goto. В странице: kaplyaScena(f, { svoi, zhiteli }) — перед каждым шагом мира: карточки закрыты, охотники из zona.ohotniki и вирусы убраны
// (кроме своих, svoi; zhiteli: true — не убирать никого), потом f(dt, w) с шагом игры dt.
// Третья причина: шаг игры брался из часов кадра. На раннере кадр идёт 0,1–0,2 с, шаг упирался в 0,05 с, и движение выходило другим, чем на телефоне с 1/60 с:
// «две силы бьются» давало смену знака в 25 % кадров у автора и в 0–4 % в CI. vstavit ставит часы кадра: каждый кадр ровно 1/60 с игры (bezChasov — не ставить; shag: 0.05 — для долгой партии бота: это потолок шага игры, так она и шла на раннере, только теперь всегда одинаково).
// Четвёртая: мир каждый раз новый (зерно из Math.random), и течение то помогало сцене, то мешало. vstavit ставит случай по зерну (zerno, по умолчанию 1).
// KAPLYA_TORMOZ=6 замедляет процессор страницы в 6 раз — так шаткость видна у автора до CI.
const fs = require('fs'), path = require('path');
const OHOTNIKI = [...JSON.parse(fs.readFileSync(path.join(__dirname, 'kaplya.json'))).zona.ohotniki, 'phages'];
exports.OHOTNIKI = OHOTNIKI;
exports.vstavit = async (p, { bezChasov = false, zerno = 1, shag = 1 / 60 } = {}) => {
  await p.addInitScript(z => { let s = z >>> 0; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, zerno); /* случай по зерну: мир сцены один и тот же в каждом прогоне */
  if (!bezChasov) await p.addInitScript(SH => { const raf = window.requestAnimationFrame.bind(window); let byl = -1, vt = performance.now(); /* часы кадра: каждый кадр игры ровно 1/60 с, как на телефоне, сколько бы он ни шёл на раннере */
    window.requestAnimationFrame = cb => raf(now => { if (now !== byl) { byl = now; vt += SH; } cb(vt); }); }, shag * 1000);
  await p.addInitScript(OH => { window.kaplyaScena = (f, o = {}) => { const w = zaplyvWorld(), shag = w.step, svoi = o.svoi || new Set();
    w.step = function (dt, ...r) { w.choice = []; const M = window.kaplyaMut && kaplyaMut(); if (M) M.vopros = null;
      if (!o.zhiteli) for (const k of OH) { const L = w[k]; if (L) for (let i = L.length - 1; i >= 0; i--) if (!svoi.has(L[i])) L.splice(i, 1); }
      if (f) f(dt, w); return shag.call(this, dt, ...r); }; }; }, OHOTNIKI);
  if (+process.env.KAPLYA_TORMOZ > 1) { const c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: +process.env.KAPLYA_TORMOZ }); } };
