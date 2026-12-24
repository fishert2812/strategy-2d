// menyu_v_igre.js — новое меню «вся сеть» (папка menyu/, галочка sv_menyu) поверх главного экрана игры.
// Меню только показывает и зовёт. Правила входа в бой, «Вдвоём», другие игры и настройки остаются у хозяина главного (glavnyj_igry.js):
// от прежнего главного остаются правила (вида у него при sv_menyu нет), и меню видно ровно тогда, когда «открыт» он. Второй раз правила здесь не пишем.
// o: { G — хозяин главного (sozdatGlavnyj), boj(n) — переиграть взятый бой n с единицы, itog() — исход идущего боя (0 идёт, 1 победа, 2 поражение),
//   tiho() — звук выключен, zvukVkl(), druzya() → [{ imya, kod, vSeti, schet }], K — числа из neon.json (svob.menyu), ver — номер версии для файлов меню, yaz — 'ru' или 'en' }
export async function sozdatMenyuVIgre(o) {
  const { G, K } = o, { sozdatMenyu } = await import('./menyu/menyu.js?v=' + o.ver);
  const schet = () => { const s = G.sost(); return s.vzyato + (s.vzyato >= K.boev ? s.dalnih : 0); };
  const sost = () => ({ n: schet(), zvuk: !o.tiho(), prodolzhit: !!G.sost().zhdet, druzya: o.druzya() });
  let vBoyu = null, vdvoem = null, vidno = false, ishod = 0, srok = 0;
  const M = await sozdatMenyu(document.body, { sost: sost(), yaz: o.yaz, na: {
    igrat(i, povtor) { o.zvukVkl(); vBoyu = { n: schet(), povtor }; ishod = 0; srok = performance.now() + K.zhdu_boj_s * 1000; if (povtor) { G.zakryt(); o.boj(i + 1); } else G.igrat(true); tik(); },
    // друг: нырок в его клетку открывает экран «Вдвоём» хозяина лобби — зов, ожидание и бой ведёт он
    vyzvat() { vdvoem = { bylo: JSON.stringify(o.druzya().map(d => d.schet)) }; M.otvetil(); }, duel() { G.delo('vdvoem'); tik(); }, pozvat() { vdvoem = null; G.delo('vdvoem'); tik(); }, otmena() {},
    igra(k) { o.zvukVkl(); G.igra(k); tik(); }, nastrojki() { G.delo('nastrojki'); } } });
  M.koren.style.zIndex = K.sloj; M.skryt(); M.koren.style.display = 'none'; /* до первого показа меню нет совсем: M.skryt() гасит плавно и на миг показал бы его поверх первого боя */
  function tik() {
    const s = G.sost(), nado = s.otkryt && s.vzyato >= K.s_boya && !window.__rezhim && !document.querySelector('.dv:not(.gv):not([hidden])'); /* поверх главного встал экран хозяина («Вдвоём», зов друга, настройки): меню уступает сразу */ if (!nado && o.itog()) ishod = o.itog();
    if (nado && vBoyu && !vidno) { /* вернулись из боя, начатого из меню */ const n = schet(), v = vBoyu; vBoyu = null; M.pokazat(); vidno = true; M.vernulsya({ pobeda: n > v.n || ishod === 1, nomer: n }); if (n - v.n > 1 || v.povtor) M.obnovit(sost()); return; }
    if (nado && vBoyu && vidno && performance.now() > srok) { vBoyu = null; M.vernulsya({ pobeda: false }); M.obnovit(sost()); return; } /* бой не начался (нет сети для случайного поля): меню выныривает обратно */
    if (nado && vdvoem && !vidno) { const d = o.druzya(), bylo = JSON.parse(vdvoem.bylo), i = d.findIndex((q, j) => bylo[j] && (q.schet[0] !== bylo[j][0] || q.schet[1] !== bylo[j][1])); const pobeda = i < 0 ? null : d[i].schet[0] > bylo[i][0]; /* боя не было — меню выныривает без счёта и волны */ vdvoem = null; M.pokazat(); vidno = true; M.vernulsyaVdvoem({ pobeda }); M.obnovit(sost()); return; }
    if (nado === vidno) { if (vidno && !vBoyu && !M.koren.classList.contains('zanyat')) { const a = sost(), k = JSON.stringify(a); if (k !== tik.byl) { tik.byl = k; M.obnovit(a); } } return; }
    vidno = nado; if (nado) { const a = sost(); tik.byl = JSON.stringify(a); M.pokazat(); M.obnovit(a); } else M.skryt();
  }
  const menu0 = G.menu; G.menu = () => { menu0(); tik(); }; setInterval(tik, K.tik_ms); tik();
  return { M, tik, sost: () => ({ vidno, vBoyu: !!vBoyu, ...sost() }) };
}
;(globalThis.__sb || (globalThis.__sb = {}))['6d6fed4'] = 1;
