// «Месть»: касание рядом с планетой (17.12, находка игрока-агента: касания ближе ~1,25 клетки к любой планете терялись — их забирал domPod).
// node mest_ryadom.mjs — пять партий реванша, в каждой одно касание: у чужой планеты (0,95 и 1,15 клетки от центра), у ничьей (1,1), у своей (1,15), в чистом поле.
// Ждём: предмет «Мести» встал во всех пяти (S.mest.gotovo). Паспорт: сколько касаний из пяти дали предмет.
import { zapusk } from './obsh.mjs';
const Z = await zapusk({ sv_mest: 'vkl' }), { ev, zhdi, tap, zhdatT, esche } = Z, itog = [];
const tochka = (kto, r) => ev(([kto, r]) => { const S = window.__neon.S, d = kto === 'pole' ? null : S.doma.filter(q => kto === 'svoya' ? q.vlad === 1 && q.tip !== 'hq' || q.vlad === 1 : kto === 'nichya' ? !q.vlad : q.vlad === 2).sort((a, b) => (a.tip === 'hq') - (b.tip === 'hq'))[0];
  if (!d) { for (let y = -3; y <= 3; y += 0.5) for (let x = -3; x <= 3; x += 0.5) if (!S.doma.some(q => Math.hypot(q.x - x, q.y - y) < 2)) return [x, y, 'поле']; return null; }
  for (let u = 0; u < 6.28; u += 0.3) { const x = d.x + Math.cos(u) * r, y = d.y + Math.sin(u) * r; if (Math.abs(x) < 3.6 && Math.abs(y) < 6.5 && !S.doma.some(q => q !== d && Math.hypot(q.x - x, q.y - y) < 1.4)) return [x, y, d.tip + ' влад ' + d.vlad]; } return null; }, [kto, r]);
for (const [kto, r] of [['chuzhaya', 0.95], ['chuzhaya', 1.15], ['nichya', 1.1], ['svoya', 1.15], ['pole', 0]]) {
  await ev(() => window.__neon.konec(2)); await esche(); await zhdatT(1.2); const T = await tochka(kto, r); if (!T) { itog.push([kto, r, 'нет точки']); continue; }
  await tap(T[0], T[1]); await zhdi(400); const s = await ev(() => { const S = window.__neon.S; return { got: !!(S.mest && S.mest.gotovo), kam: (S.kamni || []).filter(k => k.mest).length, zer: (S.zerkala || []).filter(z => z.mest).length, t: +S.t.toFixed(1) }; });
  itog.push([kto, r, T[2], s.got ? 'предмет встал' : 'КАСАНИЕ ПОТЕРЯНО']); console.log(kto, r, T[2], JSON.stringify(s)); }
const ok = itog.filter(q => q[3] === 'предмет встал').length; console.log(`паспорт: заказано касаний 5 (у чужой ×2, у ничьей, у своей, в поле); предмет встал в ${ok} из 5`); await Z.b.close(); if (Z.srv) Z.srv.close(); process.exit(ok === 5 ? 0 : 1);
