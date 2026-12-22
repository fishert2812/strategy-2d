// Проба к находке Н2 робота (круг 2, 21.12): жест 2 → 6 → 5 на поле 4.2 с ветром, отрыв; курс (ux) каждой искры планеты 2 против средней линии прицела (__sv.luch).
// Видно: все искры ведущей уходят в узкой полосе правее середины веера (ux 0,568–0,599 при середине 0,541 и веере ±0,09), доля веера в цели при этом 0,57–0,71.
// Запуск: node proba_n2_iskry.mjs (нужен браузер playwright, письма в /tmp/logi)
const G = await import('/home/user/strategy-2d/design/neon_svobodno/pricel_2112/robot/garnes.mjs');
const Z = await G.zapusk(), o = await G.otkryt(Z, '4.2', { zakon: 'veter' }); await G.zanovo(o); const P0 = await G.pole(o), d = id => P0.doma[id];
await G.zhest(o, [[d(2).x, d(2).y], [d(6).x, d(6).y], [d(5).x, d(5).y]], { ms: 450, derzhi: 150, otpusti: false }); const e = await G.ekr(o, d(5).x, d(5).y);
const A = await o.p.evaluate(async ([x, y]) => { const S = window.__neon.S, P = window.__neon.P, L = window.__sv.luch(2, 0.8, 2.3); const out = { domov: S.doma.length, uskor: location.search, Lw: { ux: L.w.ux, uy: L.w.uy, sk: L.w.sk }, razbros: P.svob.razbros, klyuchiS: Object.keys(S).join(), sled: {} };
  document.getElementById('pole').dispatchEvent(new PointerEvent('pointerup', { clientX: x, clientY: y, pointerId: window.__robId, isPrimary: true, pointerType: 'touch', bubbles: true, buttons: 0 }));
  for (let i = 0; i < 40; i++) { await new Promise(ok => setTimeout(ok, 30)); for (const w of window.__neon.S.voiny) if (w.vlad === 1 && w.sv && w.izId === 2) (out.sled[w.id] = out.sled[w.id] || []).push([+window.__neon.S.t.toFixed(2), +w.x.toFixed(2), +w.y.toFixed(2), +w.ux.toFixed(3), +(w.bok || 0).toFixed(2)]); } return out; }, e);
const { sled, ...ost } = A; console.log(JSON.stringify(ost)); for (const id in sled) { const s = sled[id]; console.log(id, 'первый', JSON.stringify(s[0]), 'середина', JSON.stringify(s[s.length >> 1]), 'последний', JSON.stringify(s[s.length - 1])); }
await Z.stop();
