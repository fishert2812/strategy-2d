// vid_broska.js — основной бой в виде «Броска»: планеты, искры и фон рисует rezhimy/vid.js гостем в сцене боя.
// Только вид. Правил, жеста и скорости здесь нет: читаем S.doma, S.voiny и события боя. Старые тело, обод и ореол планеты, старые искры и старый фон
// в кадр не идут; усы прицела, знаки, числа, щит и кольца награды рисует прежний код поверх. Числа — neon.json → svob.vid.brosok (галочка sv_vid_broska).
// АРИЗ: design/neon_svobodno/ariz_vid_broska_2412.md. Роман 24.12: «Основная игра как была со старым кодом графики… оставить только вид».
import { sozdat, CVET } from './rezhimy/vid.js?b=f7f32fb';

export function sozdatVidBroska(h) { // h: { renderer, scene, cam, razmer() → { W, H, m }, naEkran(x, y) → { x, y }, vPole(x, y), radius(d) }
  let V = null, Sb = null, D = [], poId = new Map(), mesta = new Map(), spryatano = [], bylo = false;
  const pryach = o => { if (o && o.visible) { o.visible = false; spryatano.push(o); } };
  const pokaz = (d, i, K) => K.ne_risovat.includes(d.tip) ? null : { d, i, x: d.x, y: d.y, R: h.radius(d), vlad: d.vlad || 0, byl: d.vlad || 0, a: 0, tip: d.tip === 'hq' ? 1 : 0, klyuv: 0, seed: (i * 2.399 + d.x) % 6.28, en: 0, ud: 0, zal: 1, zug: 0, svetit: 0, udUg: 0 };
  const novoePole = (S, P, K) => { Sb = S; mesta = new Map(); poId = new Map(); D = S.doma.map((d, i) => pokaz(d, i, K)); D.forEach(q => q && poId.set(q.d.id, q)); V.pole((P.svob.vid.set_boj || K).fon, D.filter(Boolean)); /* сеть под боем (sv_set_boj) ткётся своей тканью: тихо подходит к планетам */ };
  const dopolnit = (S, K) => { D = S.doma.map((d, i) => D[i] && D[i].d === d ? D[i] : pokaz(d, i, K)); poId = new Map(); D.forEach(q => q && poId.set(q.d.id, q)); }; /* на поле родилась или пропала планета: фон тот же, ткать его заново нельзя — он гас в чёрное на полторы секунды (проверка не автора, 24.12) */
  return { setSled: () => V ? V.setSled() : null,
    // кадр боя: vidy — прежние виды планет по местам S.doma, voinI — прежняя пачка искр, staroe — прежний фон (листы, которые в новом виде не нужны)
    kadr(S, P, dt, vidy, voinI, staroe, otzyv) { const K = P.svob.vid.brosok; if (!V) V = sozdat(null, { shir: P.pole.shir, vys: P.pole.vys }, 1.5, { renderer: h.renderer, scene: h.scene, kam: h.cam, poryadok: K.poryadok, kraj_zhiv: K.kraj_zhiv, razmer: h.razmer, naEkran: h.naEkran, vPole: h.vPole });
      if (!bylo) { V.vidno(true); bylo = true; } if (S !== Sb) novoePole(S, P, K); else if (D.length !== S.doma.length || D.some((q, i) => q && q.d !== S.doma[i])) dopolnit(S, K); spryatano = [];
      const letit = new Map(); for (const w of S.voiny) if (w.cel >= 0) letit.set(w.cel, w.vlad); /* к кому летят искры и чьи: цель держит кольцо весь полёт, как в «Броске» */
      for (const q of D) { if (!q) continue; const d = q.d, v = vidy[q.i]; if (d.vlad !== q.vlad) { q.byl = q.vlad; q.vlad = d.vlad || 0; q.zal = 0; q.zug = q.udUg; } /* новый цвет заливает планету от места удара */
        q.x = d.x; q.y = d.y; q.R = h.radius(d) * K.telo; q.en += (Math.min(1, d.n / (q.tip ? K.polno[1] : K.polno[0])) - q.en) * Math.min(1, dt * 6); q.ud = Math.max(0, q.ud - dt * 3); q.zal = Math.min(1, q.zal + dt * K.zaliv); q.svetit = Math.max(0, q.svetit - dt * 2.4); q.son = q.vlad ? 0 : K.nichya_son; /* ничьи тише: свои и чужие горят ярче */
        const lt = letit.get(q.i), oz = otzyv && otzyv[d.id] || (lt && lt !== d.vlad ? [K.cel.polet, lt] : null); if (oz) { const C = K.cel, r = q.R * C.r; V.svet(q.x, q.y, 0, r, r, CVET[oz[1]] || CVET[1], C.yarko * Math.min(1, oz[0]), 1); q.svetit = Math.max(q.svetit, C.svetit); } /* цель под прицелом отвечает толстым кольцом цвета стрелка, как выбранная цель в «Броске»: прежний отклик жил в теле и ореоле, которых в кадре нет */
        if (v) for (const k of K.pryatat) pryach(v[k]); }
      const nov = new Map(), I = K.iskra; for (const w of S.voiny) { const bk = ((w.id * 0.6180339) % 1 - 0.5) * 2 * I.razbros; /* залп роем, а не слитной «сосулькой»: каждая искра рисуется чуть сбоку от своего пути; место удара и счёт те же */ const p = mesta.get(w.id); let a, sk = 0; if (p && (p[0] !== w.x || p[1] !== w.y) && Math.hypot(w.x - p[0], w.y - p[1]) < I.skachok) { a = Math.atan2(w.y - p[1], w.x - p[0]); sk = dt > 0 ? Math.hypot(w.x - p[0], w.y - p[1]) / dt : 0; nov.set(w.id, [w.x, w.y, a, sk]); } /* скачок через портал — не полёт: хвост в этот кадр смотрит по прежнему ходу, а не назад ко входу */ else { a = p && w.vert == null /* дуло портала-пушки поворачивает залп: хвост сразу по новому ходу */ ? p[2] : Math.atan2(w.uy || 0, w.ux || 0); sk = p ? p[3] : 0; nov.set(w.id, [w.x, w.y, a, sk]); }
        const ix = w.x - Math.sin(a) * bk, iy = w.y + Math.cos(a) * bk, kc = CVET[w.vlad] || CVET[0], kr = w.vert != null ? P.svob.vertushka.vid.iskra : 1 /* усиленная порталом искра крупнее */; if (sk > 0) V.luch(ix, iy, ix - Math.cos(a) * I.hvost[0] * kr, iy - Math.sin(a) * I.hvost[0] * kr, I.hvost[1] * kr, kc, I.hvost[2]); /* хвост назад по ходу: видно, откуда и куда летит залп (слепой судья, 24.12) */ if (I.oreol) V.svet(ix, iy, 0, I.oreol[0] * kr, I.oreol[0] * kr, kc, I.oreol[1], 2); /* мягкий свет под каждой искрой: залп — самое яркое в кадре, а не тонкие иглы */ V.svet(ix, iy, a, (I.dlina[0] + Math.min(I.skor_max, sk) * I.dlina[1]) * kr, I.shir * kr, kc, I.yarko); } mesta = nov;
      pryach(voinI); for (const o of staroe) pryach(o); V.setK = P.svob.vid.set_boj || null; V.kadr(dt, D.filter(Boolean)); },
    // событие боя: удар запоминает, откуда пришла искра; захват даёт брызги цвета захватчика; зеркало отвечает там, где оно уже есть по правилам
    sob(e, P) { if (!V || !bylo) return; const K = P.svob.vid.brosok, q = e.dom != null ? poId.get(e.dom) : null;
      if (e.tip === 'udar' && q) { q.udUg = Math.atan2(q.y - e.y, q.x - e.x); if (e.vlad !== q.vlad) q.ud = Math.min(K.udar[1], q.ud + K.udar[0]); else q.svetit = Math.min(1, q.svetit + K.svoj); }
      else if (e.tip === 'zahvat' && q) { const b = q.tip ? K.bryzgi.yadro : K.bryzgi.planeta; V.bryzgi(q.x, q.y, b[0], b[1], e.vlad || 0); if (q.tip) V.vsp = Math.max(V.vsp, K.vspyshka); /* взято Ядро — фон вспыхивает */ }
      else if (e.tip === 'zerkalo') { V.bryzgi(e.x, e.y, K.stena[0], K.stena[1], e.vlad, e.x > 0 ? Math.PI : 0, 1); V.svet(e.x, e.y, 0, K.stena[2], K.stena[2], CVET[e.vlad], K.stena[3], 2); } },
    razmer() { if (V) V.razmer(); },
    // бой рисуется по-старому (галочку сняли, другой экран): вид гостя гаснет, спрятанное возвращается
    stop() { if (V && bylo) { V.vidno(false); bylo = false; for (const o of spryatano) o.visible = true; spryatano = []; Sb = null; } },
    sost() { return V ? { vidno: bylo, planet: D.filter(Boolean).length, iskr: mesta.size, fon: V.fonFormy() } : null; },
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['f7f32fb'] = 1;
