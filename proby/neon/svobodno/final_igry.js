// final_igry.js — хозяин конца похода «Залп из восьмидесяти» (final_zalp80.js) в игре: грузит сцену один раз, даёт ей настоящие поля,
// звук и дрожь игры, а после входа в зовущее поле ставит бой 81. Знает только то, что дала игра в o.
// o: { ver, hran, pole(n) — поле боя похода n (1–80), pole81() — первое дальнее поле, ton(Гц, с, задержка), drozh(мс), vBoj() — поставить бой 81, sboj(ошибка) }
export const KLYUCH = 'neon_final_zalp'; // финал показан: дата. Повтор боя 80 после него кончается обычным итогом
export const IDET = 'neon_final_idet'; // сцена началась и не доиграна: «Играть» с главного доигрывает её
export const nuzhen = (hran, nomer, pohod, pobeda) => !!pobeda && nomer >= pohod && !hran(KLYUCH);
let M = null, K = null, F = null, V = null;
export async function pokazat(o) {
  if (F) return true;
  if (!M) { const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = './final_zalp80.css?v=' + o.ver; document.head.appendChild(css);
    [M, K] = await Promise.all([import('./final_zalp80.js?v=' + o.ver), fetch('./final_zalp80.json?v=' + o.ver).then(r => r.json())]); }
  if (!V) { const m = await import('./final_vid.js?v=' + o.ver).catch(() => null), d = m && await m.vzyat(K.set.zhdat_ms); if (d) V = { M: m, d }; } /* картина сети и планета боя; не пришли — сцена идёт с прежним рисунком */ if (F) return true;
  const sYadrami = f => { const Y = K.pole; return !f || !f.doma ? f : { doma: [...f.doma, { x: f.yadro || 0, y: Y.yadro_y, r: Y.yadro_r, vlad: 1 }, { x: -(f.yadro || 0), y: -Y.yadro_y, r: Y.yadro_r, vlad: 2 }] }; }; /* карта дальнего поля хранит только малые планеты: без Ядер зовущее поле серое и на бой не похоже */
  const pustoe = { doma: [] }, pole = n => { try { return (n <= 80 ? o.pole(n) : sYadrami(o.pole81())) || pustoe; } catch (e) { o.sboj && o.sboj(e); return pustoe; } };
  let pozvalo = false, b = null, tih = performance.now(); // pozvalo — залп прошёл, красная звезда зовёт: выход домой закрывает сцену; раньше сцена ждёт, и «Играть» её доигрывает
  const domoj = el => { if (!b) { b = document.createElement('button'); b.className = 'domoj'; b.textContent = o.en ? 'Home' : 'Домой'; for (const e of ['pointerdown', 'pointerup']) b.addEventListener(e, q => q.stopPropagation()); el.appendChild(b); b.onclick = () => { const f = F; if (!f || f.sost().konec) return; if (pozvalo) { o.hran(KLYUCH, new Date().toISOString().slice(0, 10)); o.hran(IDET, 0); } F = null; try { o.domoj(); } finally { f.zakryt(); b.remove(); } }; } b.hidden = false; };
  F = M.sozdat({ K, pole, vid: V, en: !!o.en, ogonki: !!o.ogonki, ton: o.ton, drozh: o.drozh, zovyot: el => { pozvalo = true; domoj(el); } /* поход пройден — можно и домой: раньше выход был один, в дальнее поле (проверка 31.12) */, konec: () => { o.hran(KLYUCH, new Date().toISOString().slice(0, 10)); o.hran(IDET, 0); setTimeout(() => { const f = F; F = null; try { o.vBoj(); } finally { if (f) f.zakryt(); } }, (K.vhod_s + 0.3) * 1000); } });
  V = null; o.hran(IDET, 1); F.pokazat({ voshlo: 0 }); { const f = F, el = document.querySelector('.fin2'), kas = () => { tih = performance.now(); }; el.addEventListener('pointerdown', kas); el.addEventListener('pointermove', kas); const t = setInterval(() => { if (F !== f) { clearInterval(t); return; } const z = f.sost().faza === 'zhdyot'; if (!z) { tih = performance.now(); if (b && !pozvalo) b.hidden = true; } else if (performance.now() - tih > K.domoj_s * 1000) domoj(el); }, 250); } /* шар ждёт броска, а игрок не трогает: выход есть и отсюда (разбор 02.01) */ /* ключ «показан» пишется, когда игрок вошёл в зовущее поле: закрыл игру посреди сцены — повтор боя 80 покажет её снова */ return true;
}
export const idet = () => !!F;
export const sost = () => F ? F.sost() : null;
