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
    // залп не взял: M проба не оценивает — по двум-пяти вошедшим искрам «сколько снимает одна» шумит (щит, рост в полёте), число прыгало; M даёт расчёт pricel_yadra
    const ost = Math.max(0, kc.n), ves = G.ves_nuzhen && n > 0 ? ((vzyato ? kontrol() + ost : kontrol() - ost)) / n : null; /* ves — сколько единиц цели сняла одна вошедшая искра: больше 1 — удар усилен (открытый след) */
    return { n, m, vzyato, ost, ves, poslano, let_s: K.t - t0 };
  }
  let ms1 = 0, tPosl = -1e9, zhdu = {}; /* zhdu — какой жест просили в прошлый раз: палец встал (жест тот же stoit_ms) — свежее число считается сразу, не дожидаясь срока */ const odna = (S, P, hody, c, G, i) => { const a = performance.now(); let o = null; try { o = proba(S, P, hody, c, i ? { ...G, zerno: G.zerno + i } : G); } catch (e) { oshibok++; } tPosl = performance.now(); ms1 = tPosl - a; vremya += ms1; prob++; return o; };
  const vybor = vse => { const ne = vse.filter(o => !o.vzyato).sort((a, b) => a.n - b.n); return ne.length ? ne[(ne.length - 1) >> 1] : vse.reduce((a, b) => a.ost <= b.ost ? a : b); }; // расклады веера: хоть один не взял — «не хватит» со средним числом вошедших (худший расклад с нулём прятал бы число); все взяли — с меньшим остатком
  return {
    /* «из M» на запасном пути: расчёт не дал числа (null или предел) — идёт цена гарнизона; если проба сказала «не берёт», M не меньше N + 1, иначе на поле «30 из 26» при невзятии (находка приёмки 26.12) */
    izM(nadoP, cena, n, pz) { return nadoP ?? (pz && !pz.vzyato ? Math.max(cena, n + 1) : cena); },
    // hody: [[id планеты, точка прицела]] — ровно то, что уйдёт в poslat при отпускании; c — цель; ответ хранится 1 / v_s секунд боя и пока жест тот же
    // Цена: проба занимает не больше доли dolya времени — между пробами проходит «цена пробы / dolya» (слабый телефон считает реже, кадр не рвётся); тот же жест обновляется не чаще v_s раз в секунду; палец встал на stoit_ms — число свежее сразу.
    // Палец ведёт — до срока отдаём прежний ответ. Широкий веер или взятие на волоске просят несколько раскладов: они идут по одной пробе за срок, число уточняется к худшему.
    schet(S, P, hody, c, G) { if (!G || !hody.length) return null; const klyuch = (G.ves_nuzhen ? 'v' : '') + c.id + '|' + hody.map(([id, tq]) => id + ':' + Math.round(tq.x * 40) + ':' + Math.round(tq.y * 40) + ':' + (tq.rb == null ? '' : Math.round(tq.rb * 50))).join(';'), t = performance.now(), cena = ms1 / (G.dolya || 1), srok = Math.max(1000 / G.v_s, cena);
      let k = kesh.get(c.id); if (k && (k.S !== S || t - k.tZ > (G.zabyt_ms ?? 300))) k = null; /* цель не спрашивали zabyt_ms (жест кончился или ушёл с неё) — ответ забыт: у Ядра стояло «3✦ из 89» от прошлого жеста (приёмка 26.12) */ const tP = k ? k.tP : -1e9, /* срок у каждой цели свой: при общем планета считалась первой и навсегда отодвигала Ядро */ mozhno = t - tP >= srok, stoit = zhdu.id === c.id && zhdu.klyuch === klyuch ? t - zhdu.t : (zhdu = { id: c.id, klyuch, t }, 0), novMozhno = !k || t - tP >= cena || !!k && k.klyuch !== klyuch && stoit >= (G.stoit_ms ?? 1e9); /* новый жест ждёт только «цену» (на обычном телефоне — ни кадра), тот же жест обновляется не чаще v_s */
      if (!k || k.klyuch !== klyuch || k.gotov && mozhno) { if (!(k && k.klyuch === klyuch ? mozhno : novMozhno)) { k.tZ = t; return k.otvet; } /* жест сменился раньше срока: прежнее число ещё на поле */ if (kesh.size > 6) kesh.clear();
        const tiho = !!(k && k.klyuch === klyuch && k.otvet), /* тот же жест, поле ушло вперёд: прежнее число стоит, пока новый круг не досчитан, — число не скачет между раскладами */ o = odna(S, P, hody, c, G, 0), shir = G.veer_prob > 1 && hody.some(([, tq]) => tq.rb > G.veer_rb);
        k = { S, klyuch, tiho, otvet: tiho ? k.otvet : o, nov: o, vse: o ? [o] : [], sdelano: 1, nuzhno: o ? Math.max(shir ? G.veer_prob : 1, o.vzyato && o.ost < (G.zapas_ost ?? 0) ? 2 : 1) : 1, gotov: false, svezh: true, tP: tPosl, tZ: t }; kesh.set(c.id, k); } else k.svezh = false;
      while (!k.gotov && k.sdelano < k.nuzhno && k.nov && ms1 * (k.nuzhno - k.sdelano) <= (G.srazu_ms || 0)) { const o = odna(S, P, hody, c, G, k.sdelano); if (o) { k.vse.push(o); k.nov = vybor(k.vse); } k.sdelano++; k.tP = tPosl; } /* быстрый телефон: все расклады в этот же кадр — пока веер сужается, жест меняется каждые 0,1 с, и по одному они не успели бы */
      if (!k.svezh && !k.gotov && k.sdelano < k.nuzhno && novMozhno) { const o = odna(S, P, hody, c, G, k.sdelano); if (o) { k.vse.push(o); k.nov = vybor(k.vse); } k.sdelano++; k.tP = tPosl; }
      if (!k.gotov) { if (!k.tiho) k.otvet = k.nov; if (k.sdelano >= k.nuzhno) { k.gotov = true; k.otvet = k.nov; } }
      k.tZ = t; return k.otvet; },
    proba, zamer: () => ({ prob, oshibok, ms_vsego: vremya, posl: [...kesh].map(([id, k]) => ({ id, poslano: k.nov ? k.nov.poslano : 0, n: k.otvet && k.otvet.n, vz: k.otvet && k.otvet.vzyato, vse: k.vse.map(o => o.n), nuzhno: k.nuzhno })), ms: prob ? vremya / prob : 0 }),
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['dff3a34'] = 1;
