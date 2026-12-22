// Н5 (П4): что видит игрок до отрыва (ус и отзыв цели, main.js:964–965) и куда уходит залп (otpravit → poslat).
// Жест A → B → центр цели X, ветер (письма боёв с ветром и проба ветра на всех полях). Кадр перед отрывом считаем по строкам 964–965:
// ус планеты гаснет («мимо») только если её путь мимо И drag.pop (доля веера ПЕРВОЙ планеты) = 0.
// Запуск: node n5_us.mjs <папка писем>
import { stend, cfg, polozheniya, pisma, kuda, zhest, SIM, RAW } from './stend.mjs';
const papka = process.argv[2] || '/tmp/logi', pis = pisma(papka); let polozh = 0, zh = 0; const R = { tq_sovp: 0, tq_n: 0, razosh: 0, bMimo: 0, bMimoYarko: 0, usDo: 0, bDrugaya: 0, bDrugayaSvet: 0 }; let primer = null;
const Vu = RAW.svob.vid.us;
for (const p of pis) { const P = cfg(p, 'veter'); for (const { S, t } of polozheniya(p, P)) { polozh++; const moi = S.doma.filter(d => d.vlad === 1), celi = S.doma.filter(d => d.vlad !== 1);
  for (const A of moi) for (const Bp of moi) if (A !== Bp) for (const X of celi) { if (kuda(S, P, A, { x: X.x, y: X.y, cel: -1 }).dom !== X.id) continue;
    const T = stend(S, P); const pts = [[A.x, A.y], [Bp.x, Bp.y], [X.x, X.y]]; // жест без отрыва: повторяем zhest до удержания
    T.down(A.x, A.y); let px = A.x, py = A.y; for (let i = 1; i < 3; i++) { const [x1, y1] = pts[i], n = Math.ceil(Math.hypot(x1 - px, y1 - py) / 0.25); for (let j = 1; j <= n; j++) { T.move(px + (x1 - px) * j / n, py + (y1 - py) * j / n); T.zhdat(0.016); } px = x1; py = y1; } T.zhdat(0.3);
    const g = T.api.drag; if (!g || !g.tk || g.ist.size !== 2) { T.up(px, py); continue; } zh++;
    const d0 = S.doma[[...g.ist][0]], pop = SIM.veer(S, P, d0, g.tk.x, g.tk.y, g.tk.cel, T.api.svFok(g), P.svob.vid.veer_luchej || 7).pop; // main.js:968 drag.pop
    const pokaz = {}; for (const id of g.ist) { const d = S.doma[id]; if (g.tk.dom === d || d.vlad !== 1 || Math.floor(d.n) < 2) continue; const Ch = T.api.svChto(g.ist, id, g.tk, pop); pokaz[id] = { dom: Ch.L.dom, popal: Ch.popal, yarko: Ch.popal || pop > 0, tq: Ch.tq, L: Ch.L }; }
    T.up(px, py); const pos = T.zap.posly;
    for (const o of pos) { const pk = pokaz[o.id]; if (!pk) continue; R.tq_n++; const k = kuda(S, P, S.doma[o.id], o.tochka); if (k.dom === pk.dom && Math.hypot(k.q.x - pk.tq.x, k.q.y - pk.tq.y) < 1e-9) R.tq_sovp++; }
    const pA = pokaz[A.id], pB = pokaz[Bp.id]; if (!pA || !pB || pB.dom === pA.dom) continue; R.razosh++;
    if (pB.dom < 0) { R.bMimo++; if (pB.yarko) { R.bMimoYarko++; if (!primer) primer = { pis: p._f, ur: p.ur, t, A: [A.id, A.x, A.y], B: [Bp.id, Bp.x, Bp.y], X: [X.id, X.x, X.y], domA: pA.dom, domB: pB.dom, pop_pervoj: pop }; } }
    else { R.bDrugaya++; R.bDrugayaSvet++; }
    // ус короче пути: конец пути B дальше уса (r + dlina) — где B свернула, на экране не видно
    { let put = 0; const Tq = pB.L.tochki; for (let k = 1; k < Tq.length; k++) { if (Tq[k].razryv) break; put += Math.hypot(Tq[k].x - Tq[k - 1].x, Tq[k].y - Tq[k - 1].y); } if (put > T.api.radius(Bp) + Vu.dlina + Vu.do_celi) R.usDo++; } } } }
console.log(`ПАСПОРТ: заказано — письма «${papka}», ветер на всех полях, жест A→B→центр X, кадр до отрыва по main.js:964–968. Вышло — писем ${pis.length}, положений ${polozh}, жестов ${zh}.`);
console.log(`Ус и выстрел — одна точка и одна цель: ${R.tq_sovp} из ${R.tq_n} планет-залпов.`);
console.log(`Ус показал, что A и B придут в разные места: ${R.razosh} жестов. Из них B мимо всех: ${R.bMimo}; ус B при этом полной яркости (не «мимо»): ${R.bMimoYarko} из ${R.bMimo}.`);
console.log(`B придёт в другую планету: ${R.bDrugaya} — эта планета отзывается светом (svOt), отличить её от цели можно только по силе отзыва.`);
console.log(`Путь B длиннее уса (r + ${Vu.dlina} + ${Vu.do_celi}): ${R.usDo} из ${R.razosh}.`); console.log('Пример:', JSON.stringify(primer)); if (!zh) process.exit(1);
