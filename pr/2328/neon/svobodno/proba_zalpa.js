// Проба залпа (design/skrytye_pravila_2512/ariz_proba_zalpa.md): число «N✦ из M» у чужого Ядра считает сам бой.
// Пока палец целит, поле копируется, на копии даётся этот самый залп (те же планеты и точки, что при отпускании),
// и sim.js → shag проигрывает бой до прилёта без хода соперника. N — сколько искр залпа вошло в цель, «взято» — исход на копии,
// M — сколько искр было бы нужно (из остатка цели). Формулы-двойника нет: новое правило боя входит в число само.
// Числа: neon.json → svob.vid.bronya.proba { v_s — проб в секунду, max_s — потолок полёта, vylet_s — сколько ждать выхода очереди, zerno, blizko }.
export function sozdat(SIM) {
  const { shag, poslat, rng, rPop, porogNol } = SIM; const kesh = new Map(); let vremya = 0, prob = 0, oshibok = 0;
  const kopiya = (S, zerno) => { const f = {}; for (const k in S) if (typeof S[k] === 'function') { f[k] = S[k]; S[k] = null; } /* функции поля (счётчик случая S.r, «жду первого выстрела» случайного боя S.zhdet) не копируются: на время копии сняты */ let K; try { K = structuredClone(S); } finally { Object.assign(S, f); } K.r = rng(zerno); K.botT = 1e12; K.sob = []; return K; }; // соперник на копии стоит: число говорит «если он не ответит»
  // Проба — генератор: после каждого шага боя на копии отдаёт управление, чтобы долгую пробу (поле с порталами на слабом телефоне — 20 мс) можно было разложить на несколько кадров.
  function* probaG(S, P, hody, c, G) {
    const K = kopiya(S, G.zerno), s0 = K.sled; let poslano = 0; for (const [id, tq] of hody) poslano += poslat(K, P, id, -1, false, tq) || 0; if (!poslano) return null;
    const kc = K.doma[c.id], VOSHLA = { udar: 1, zahvat: 1, podmoga: 1, volosok: 1 }, R = rPop(P, kc) * 1.5, dt = 1 / 30, t0 = K.t, do_ = K.t + G.max_s, moi = new Map(); let n = 0;
    while (K.t < do_ && !K.itog) { moi.clear(); for (const w of K.voiny) if (w.id >= s0 && w.vlad === 1) moi.set(w.id, w); if (!moi.size && K.t > t0 + G.vylet_s && !kc.vol) break; const visit = !!kc.vol; /* «Волосок»: пробитое Ядро висит, исход решает shag чуть позже — пробу ведём до него; искры в это время входят молча, считаем их по месту пропажи */ /* искры залпа выходят из планеты очередью: первые vylet_s секунд пустое поле не значит «всё прилетело» */
      shag(K, P, dt); for (const e of K.sob) if (e.dom === c.id && e.vlad === 1 && VOSHLA[e.tip]) n++; /* вошла — значит, бой сам сказал «удар», «захват» или «подмога» в эту цель: сбитые у Пушки и севшие в соседа не в счёте */ K.sob.length = 0; if (visit) { for (const w of K.voiny) moi.delete(w.id); for (const w of moi.values()) if (Math.hypot(w.x - kc.x, w.y - kc.y) < R) n++; } yield; }
    const vzyato = kc.vlad === 1 || K.itog === 1; let m = null, bez = null; const kontrol = function* () { if (bez == null) { const A = kopiya(S, G.zerno), ac = A.doma[c.id]; while (A.t < K.t && !A.itog) { shag(A, P, dt); A.sob.length = 0; yield; } bez = ac.n; } return bez; };
    if (vzyato) m = Math.max(1, n - Math.floor(Math.max(0, kc.vlad === 1 ? kc.n : 0))); // лишние искры после взятия садятся в Ядро по одной
    else if (n > 0) { const e = ((yield* kontrol()) - kc.n) / n; /* сколько снимает одна искра этого залпа: броня, вес по следу, рост в полёте — как вышло в бою */ if (e > 0.02) m = Math.max(n + 1, Math.floor(Math.max(0, bez - porogNol(P)) / e) + 1); }
    const ost = Math.max(0, kc.n), ves = G.ves_nuzhen && n > 0 ? ((vzyato ? (yield* kontrol()) + ost : (yield* kontrol()) - ost)) / n : null; /* ves — сколько единиц цели сняла одна вошедшая искра: больше 1 — удар усилен (открытый след) */
    return { n, m, vzyato, ost, ves, poslano, let_s: K.t - t0 };
  }
  const proba = (S, P, hody, c, G) => { const g = probaG(S, P, hody, c, G); let r; while (!(r = g.next()).done); return r.value; }; // вся проба разом — для проверок
  let zhdu = {}; /* zhdu — какой жест просили в прошлый раз: палец встал (жест тот же stoit_ms) — свежее число считается сразу, не дожидаясь срока */
  const vybor = vse => { const ne = vse.filter(o => !o.vzyato).sort((a, b) => a.n - b.n); return ne.length ? ne[(ne.length - 1) >> 1] : vse.reduce((a, b) => a.ost <= b.ost ? a : b); }; // расклады веера: хоть один не взял — «не хватит» со средним числом вошедших (худший расклад с нулём прятал бы число); все взяли — с меньшим остатком
  return {
    // hody: [[id планеты, точка прицела]] — ровно то, что уйдёт в poslat при отпускании; c — цель; ответ хранится 1 / v_s секунд боя и пока жест тот же
    // Цена. Проба — работа (job): копия поля в миг старта и до veer_prob раскладов на ней. За один вызов работа идёт не дольше kadr_ms — долгая проба ложится на несколько кадров и кадр не рвёт.
    // Новая работа по цели стартует не раньше «цена прошлой / dolya» от старта прошлой (проба берёт не больше доли dolya времени), тот же жест обновляется не чаще v_s раз в секунду;
    // палец встал на stoit_ms — сразу. Пока работа идёт, на поле прежнее число. Срок у каждой цели свой; цель не спрашивали zabyt_ms — её ответ забыт.
    schet(S, P, hody, c, G) { if (!G || !hody.length) return null; const klyuch = (G.ves_nuzhen ? 'v' : '') + c.id + '|' + hody.map(([id, tq]) => id + ':' + Math.round(tq.x * 40) + ':' + Math.round(tq.y * 40) + ':' + (tq.rb == null ? '' : Math.round(tq.rb * 50))).join(';'), t = performance.now();
      let k = kesh.get(c.id); if (k && (k.S !== S || t - k.tZ > (G.zabyt_ms ?? 300))) k = null; /* цель не спрашивали zabyt_ms (жест кончился или ушёл с неё) — ответ забыт: у Ядра стояло «3✦ из 89» от прошлого жеста (приёмка 26.12) */
      if (!k) { if (kesh.size > 6) kesh.clear(); k = { S, klyuch: null, otvet: null, job: null, tP: -1e9, ms: 0, vse: [], nuzhno: 0 }; kesh.set(c.id, k); } k.tZ = t;
      const stoit = zhdu.id === c.id && zhdu.klyuch === klyuch ? t - zhdu.t : (zhdu = { id: c.id, klyuch, t }, 0);
      if (!k.job) { const cena = k.ms / (G.dolya || 1), srok = Math.max(1000 / G.v_s, cena);
        const tP = k.tP, /* срок у каждой цели свой: при общем планета считалась первой и навсегда отодвигала Ядро */ pora = k.klyuch === klyuch ? t - tP >= srok : t - tP >= cena || stoit >= (G.stoit_ms ?? 1e9);
        if (pora) { const S0 = kopiya(S, G.zerno), h = hody.map(([id, tq]) => [id, { ...tq }]); /* поле и жест — как в миг старта: расклады и контроль считаются на одном снимке, даже если работа идёт несколько кадров */
          k.job = { klyuch, S0, h, i: 0, vse: [], nuzhno: 1, ms: 0, shir: G.veer_prob > 1 && hody.some(([, tq]) => tq.rb > G.veer_rb), gen: probaG(S0, P, h, c, G) }; k.tP = t; } }
      if (k.job) { const J = k.job, a = performance.now(); let konec = false;
        try { for (;;) { const r = J.gen.next(); if (r.done) { prob++; const o = r.value; if (o) J.vse.push(o); if (++J.i === 1) J.nuzhno = o ? Math.max(J.shir ? G.veer_prob : 1, o.vzyato && o.ost < (G.zapas_ost ?? 0) ? 2 : 1) : 1; /* широкий веер — veer_prob раскладов; взято на волоске — второй расклад */
            if (J.i >= J.nuzhno) { konec = true; break; } J.gen = probaG(J.S0, P, J.h, c, { ...G, zerno: G.zerno + J.i }); } if (performance.now() - a >= (G.kadr_ms ?? 1e9)) break; } } catch (e) { oshibok++; konec = true; }
        const d = performance.now() - a; J.ms += d; vremya += d;
        if (konec) { k.otvet = J.vse.length ? vybor(J.vse) : null; k.klyuch = J.klyuch; k.ms = J.ms; k.vse = J.vse; k.nuzhno = J.nuzhno; k.job = null; } }
      return k.otvet; },
    proba, zamer: () => ({ prob, oshibok, ms_vsego: vremya, posl: [...kesh].map(([id, k]) => ({ id, poslano: k.otvet ? k.otvet.poslano : k.vse[0] ? k.vse[0].poslano : 0, idet: !!k.job, n: k.otvet && k.otvet.n, vz: k.otvet && k.otvet.vzyato, vse: k.vse.map(o => o.n), nuzhno: k.nuzhno })), ms: prob ? vremya / prob : 0 }),
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['6a2e4bd'] = 1;
