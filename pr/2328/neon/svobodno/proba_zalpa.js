// Проба залпа (design/skrytye_pravila_2512/ariz_proba_zalpa.md): число «N✦ из M» у чужого Ядра считает сам бой.
// Пока палец целит, поле копируется, на копии даётся этот самый залп (те же планеты и точки, что при отпускании),
// и sim.js → shag проигрывает бой до прилёта без хода соперника. N — сколько искр залпа вошло в цель, «взято» — исход на копии,
// M — сколько искр было бы нужно (из остатка цели). Формулы-двойника нет: новое правило боя входит в число само.
// Числа: neon.json → svob.vid.bronya.proba { v_s — проб в секунду, max_s — потолок полёта, vylet_s — сколько ждать выхода очереди, zerno, blizko }.
export function sozdat(SIM) {
  const { shag, poslat, rng, rPop, porogNol } = SIM; const kesh = new Map(); let vremya = 0, prob = 0, oshibok = 0;
  const kopiya = (S, zerno) => { const f = {}; for (const k in S) if (typeof S[k] === 'function') { f[k] = S[k]; S[k] = null; } /* функции поля (счётчик случая S.r, «жду первого выстрела» случайного боя S.zhdet) не копируются: на время копии сняты */ let K; try { K = structuredClone(S); } finally { Object.assign(S, f); } K.r = rng(zerno); K.botT = 1e12; K.sob = []; return K; }; // соперник на копии стоит: число говорит «если он не ответит»
  function proba(S, P, hody, c, G) {
    const K = kopiya(S, G.zerno), s0 = K.sled; let poslano = 0; for (const [id, tq] of hody) poslano += poslat(K, P, id, -1, false, tq) || 0; if (!poslano) return null;
    const kc = K.doma[c.id], VOSHLA = { udar: 1, zahvat: 1, podmoga: 1, volosok: 1 }, R = rPop(P, kc) * 1.5, dt = 1 / 30, t0 = K.t, do_ = K.t + G.max_s, moi = new Map(); let n = 0;
    while (K.t < do_ && !K.itog) { moi.clear(); for (const w of K.voiny) if (w.id >= s0 && w.vlad === 1) moi.set(w.id, w); if (!moi.size && K.t > t0 + G.vylet_s && !kc.vol) break; const visit = !!kc.vol; /* «Волосок»: пробитое Ядро висит, исход решает shag чуть позже — пробу ведём до него; искры в это время входят молча, считаем их по месту пропажи */ /* искры залпа выходят из планеты очередью: первые vylet_s секунд пустое поле не значит «всё прилетело» */
      shag(K, P, dt); for (const e of K.sob) if (e.dom === c.id && e.vlad === 1 && VOSHLA[e.tip]) n++; /* вошла — значит, бой сам сказал «удар», «захват» или «подмога» в эту цель: сбитые у Пушки и севшие в соседа не в счёте */ K.sob.length = 0; if (visit) { for (const w of K.voiny) moi.delete(w.id); for (const w of moi.values()) if (Math.hypot(w.x - kc.x, w.y - kc.y) < R) n++; } }
    const vzyato = kc.vlad === 1 || K.itog === 1; let m = null, bez = null; const kontrol = () => { if (bez == null) { const A = kopiya(S, G.zerno), ac = A.doma[c.id]; while (A.t < K.t && !A.itog) { shag(A, P, dt); A.sob.length = 0; } bez = ac.n; } return bez; };
    if (vzyato) m = Math.max(1, n - Math.floor(Math.max(0, kc.vlad === 1 ? kc.n : 0))); // лишние искры после взятия садятся в Ядро по одной
    else if (n > 0) { const e = (kontrol() - kc.n) / n; /* сколько снимает одна искра этого залпа: броня, вес по следу, рост в полёте — как вышло в бою */ if (e > 0.02) m = Math.max(n + 1, Math.floor(Math.max(0, bez - porogNol(P)) / e) + 1); }
    const ost = Math.max(0, kc.n), ves = G.ves_nuzhen && n > 0 ? ((vzyato ? kontrol() + ost : kontrol() - ost)) / n : null; /* ves — сколько единиц цели сняла одна вошедшая искра: больше 1 — удар усилен (открытый след) */
    return { n, m, vzyato, ost, ves, poslano, let_s: K.t - t0 };
  }
  const huzhe = (a, b) => a.vzyato !== b.vzyato ? (a.vzyato ? b : a) : a.vzyato ? (a.ost <= b.ost ? a : b) : (a.n <= b.n ? a : b);
  return {
    // hody: [[id планеты, точка прицела]] — ровно то, что уйдёт в poslat при отпускании; c — цель; ответ хранится 1 / v_s секунд боя и пока жест тот же
    schet(S, P, hody, c, G) { if (!G || !hody.length) return null; const klyuch = (G.ves_nuzhen ? 'v' : '') + c.id + '|' + hody.map(([id, tq]) => id + ':' + Math.round(tq.x * 40) + ':' + Math.round(tq.y * 40) + ':' + (tq.rb == null ? '' : Math.round(tq.rb * 100))).join(';'), tik = Math.floor(S.t * G.v_s);
      const k0 = kesh.get(c.id); if (k0 && k0.S === S && k0.klyuch === klyuch && k0.tik === tik) return k0.otvet; if (kesh.size > 6) kesh.clear(); let otvet = null; const a = performance.now(); try { otvet = proba(S, P, hody, c, G); if (otvet && otvet.vzyato && otvet.ost < (G.zapas_ost ?? 0)) { const o2 = proba(S, P, hody, c, { ...G, zerno: G.zerno + 1 }); if (o2 && !o2.vzyato) otvet = o2; } if (otvet && G.veer_prob > 1 && hody.some(([, tq]) => tq.rb > G.veer_rb)) for (let i = 2; i <= G.veer_prob; i++) { const o = proba(S, P, hody, c, { ...G, zerno: G.zerno + i }); if (o) otvet = huzhe(otvet, o); } /* широкий веер: разброс решает случай — пробуем несколько раскладов и говорим худший: число не обещает больше, чем войдёт */ /* взято на волоске — вторая проба с другим разбросом веера: «хватит» говорим, только если берут обе */ } catch (e) { otvet = null; oshibok++; } vremya += performance.now() - a; prob++; kesh.set(c.id, { S, klyuch, tik, otvet }); return otvet; },
    proba, zamer: () => ({ prob, oshibok, ms: prob ? vremya / prob : 0 }),
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['1112097'] = 1;
