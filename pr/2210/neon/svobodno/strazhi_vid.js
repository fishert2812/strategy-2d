// Вид стражей (strazhi.js; АРИЗ design/neon_svobodno/ariz_strazhi_2212.md): готовые кольца, искры и звуки игры, своих картинок нет. Слов на поле нет.
export function sozdat(K, V) { // K: S(), P(), kolco, iskra, vzryv, zvuk, blesk, CV, BELYJ, perestroit() — камни на сцене заново, tryaska(q), medlenno(s), tiho(ms) — цифры ударов на миг гаснут; V — neon.json → svob.strazhi_vid
  const n = { vzryv: 0, korm: 0, vdoh: 0, ekho: 0 }; let shchT = 0;
  return { vid: () => ({ ...n }),
    // каждый кадр: Ядро дышит вместе с правилом (растёт на вдохе, сжимается на выдохе), под щитом вокруг него идут кольца. Вернёт множитель размера Ядра стража
    kadr(S, chas, vdoh, shchit) { const D = K.P(), h = S.doma.find(d => d.tip === 'hq' && d.vlad === 2); if (!D.strazh || !h) return 1; if (shchit && chas - shchT > V.shchit.kazhdye_s) { shchT = chas; K.kolco(h.x, h.y, K.BELYJ, V.shchit.r, V.shchit.tolsh); } return D.strazh.dyh ? 1 + V.dyh_razmer * vdoh(D, S.t) : 1; },
    sob(e, d) { if (!d) return; const c = K.CV[2];
      if (e.tip === 'strazh_vzryv') { n.vzryv++; K.perestroit(); K.tiho(V.vzryv.tiho_ms); K.medlenno(V.vzryv.zamedlenie_s); K.tryaska(V.vzryv.tryaska); K.blesk(c, V.vzryv.vspyshka); for (const [r, t] of V.vzryv.kolca) K.kolco(d.x, d.y, c, r, t); K.kolco(d.x, d.y, K.BELYJ, V.vzryv.kolca[0][0] * 0.6, 1); K.vzryv(d.x, d.y, c, V.vzryv.iskr, 1.6); K.zvuk('strazh', 90, 38, 0.9, 0.3, 'sawtooth'); K.zvuk('strazh2', 300, 70, 0.6, 0.18, 'square'); }
      else if (e.tip === 'strazh_korm') { n.korm++; K.kolco(d.x, d.y, c, V.korm, 1.2); for (const q of K.S().doma) if (q.vlad === 2 && q !== d) K.kolco(q.x, q.y, c, V.korm_ot, 1); /* кормильцы вспыхивают разом: видно, кто кормит */ K.zvuk('korm', 110, 150, 0.22, 0.1, 'sine'); }
      else if (e.tip === 'strazh_vdoh') { n.vdoh++; K.zvuk('vdoh', 70, 130, 1.1, 0.12, 'sine'); }
      else if (e.tip === 'strazh_vydoh') { for (const q of [1, 0.65]) K.kolco(d.x, d.y, c, K.P().strazh.dyh.dal * V.vydoh * q, 1); K.zvuk('vydoh', 130, 60, 0.7, 0.14, 'sine'); }
      else if (e.tip === 'strazh_ekho') { n.ekho++; K.kolco(d.x, d.y, c, V.ekho, 0.9); K.zvuk('ekho', 520, 390, 0.16, 0.1, 'triangle', 0.1); } } }; }
