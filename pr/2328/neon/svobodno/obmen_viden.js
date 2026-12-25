// «Обмен виден» (design/neon_svobodno/ariz_obmen_viden_2212.md): отсчёт «Великого обмена» показывают сами планеты.
// Зеркальная пара — два сосуда. Пока идёт отсчёт, свет богатой планеты уходит вниз, как вода, а в бедной
// прибывает снизу её собственным цветом: видно, кто с кем меняется (один убывает, другой прибывает вместе), сколько осталось (уровень, раз в секунду рывок и общий
// пульс) и что будет (к нулю богатая пуста). Ядра показывают это в полную силу, остальные пары слабее (K.pary).
// Число на планете не трогаем. Вне отсчёта все слои спрятаны: вызовов рисования ноль. Числа — neon.json → zakon_vid.obmen.viden.
export function sozdat(GS, K) { // GS: THREE, scene, geom (квадрат 1×1), kolcoT (картинка кольца), kolco(x, y, цвет, размер), zvuk, CV (цвета сторон), ZOLOTO
  const T = GS.THREE, N = K.stolbcov, sloi = new Map(), c0 = new T.Color(), c1 = new T.Color();
  let sek = -1, f = 0, pary = [], kolca = [], cel = -1, para = -1;
  const sloj = () => { // полоса между двумя уровнями в круге: N столбцов, цвет у дна и у поверхности свой
    const g = new T.BufferGeometry(), ind = [];
    g.setAttribute('position', new T.BufferAttribute(new Float32Array((N + 1) * 6), 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('color', new T.BufferAttribute(new Float32Array((N + 1) * 6), 3).setUsage(T.DynamicDrawUsage));
    for (let i = 0; i < N; i++) ind.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    g.setIndex(ind);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false }));
    m.renderOrder = K.poryadok; m.frustumCulled = false; m.visible = false; GS.scene.add(m); return m;
  };
  const lit = (m, x0, y0, R, lo, hi, chas, niz, verh, a) => { // lo, hi — уровни в долях диаметра от дна; живая граница (не дно и не верх) идёт волной
    const p = m.geometry.attributes.position, c = m.geometry.attributes.color, [A, kx, kt] = K.volna;
    for (let i = 0; i <= N; i++) {
      const x = -R + 2 * R * i / N, h = Math.sqrt(Math.max(0, R * R - x * x)), w = Math.sin(x / R * kx + chas * kt + x0) * A * R;
      const yl = Math.max(-h, Math.min(h, -R + 2 * R * lo + (lo > 0 ? w : 0))), yh = Math.max(yl, Math.min(h, -R + 2 * R * hi + (hi < 1 ? w : 0)));
      p.setXYZ(i * 2, x0 + x, y0 + yl, 0); p.setXYZ(i * 2 + 1, x0 + x, y0 + yh, 0);
      c.setXYZ(i * 2, niz.r, niz.g, niz.b); c.setXYZ(i * 2 + 1, verh.r, verh.g, verh.b);
    }
    p.needsUpdate = true; c.needsUpdate = true; m.material.opacity = a; m.visible = a > 0.01 && hi > lo;
  };
  const snyat = () => { for (const s of sloi.values()) { s.zh.visible = false; s.pu.visible = false; } for (const k of kolca) k.visible = false; sek = -1; f = 0; pary = []; cel = para = -1; };
  const zerk = (S, a) => S.doma.find(x => x.id > a.id && Math.abs(x.x + a.x) < 1e-6 && Math.abs(x.y + a.y) < 1e-6); // та же пара, что меняет правило (sim.js → obmen)
  return {
    // Кадр. otschet — секунд отсчёта в правиле (0 — закона или показа нет); vid — виды планет main.js (место и размер тела, толчок).
    kadr(S, otschet, vid, chas) {
      if (!otschet || S.obOtschet == null || S.itog) { if (sek !== -1 || pary.length) snyat(); return; }
      const te = Math.max(0, otschet - S.obOtschet), s = Math.min(otschet - 1, Math.floor(te)), d = te - s, udar = s !== sek;
      f = Math.min(1, (s + Math.min(1, d / K.ryvok) ** 2 * (3 - 2 * Math.min(1, d / K.ryvok))) / (otschet - 1)); // уровень идёт рывком в начале каждой секунды; последнюю секунду вид стоит полный
      const vhod = Math.min(1, te / K.vhod_s); pary = []; cel = para = -1;
      if (udar) { sek = s; GS.zvuk('obt', K.tik[0] * K.tik[1] ** s, K.tik[0] * K.tik[1] ** (s + 1), K.tik[2], K.tik[3], 'triangle'); }
      for (const s0 of sloi.values()) s0.est = false;
      for (const a of S.doma) { const b = zerk(S, a); if (!b || !vid[a.id] || !vid[b.id]) continue;
        const na = Math.floor(a.n + 1e-6), nb = Math.floor(b.n + 1e-6), yadro = a.tip === 'hq' && b.tip === 'hq'; if (na === nb) continue;
        const [bog, bed] = na > nb ? [a, b] : [b, a], h = (Math.min(na, nb) / Math.max(na, nb)) ** K.stepen, sila = yadro ? 1 : K.pary, ur = (1 - h) * f;
        for (const [p, rol] of [[bog, 'otdaet'], [bed, 'beret']]) {
          c0.setHex(GS.CV[p.vlad]).multiplyScalar(K.yarko); c1.copy(c0).lerp(c0.clone().setHex(0xffffff), K.blesk); // свет цвета хозяина планеты: чужой цвет в своём Ядре читался как захват (слепая проверка 22.12); у дна гуще, у поверхности светлее
          let sl = sloi.get(p.id); if (!sl) sloi.set(p.id, sl = { zh: sloj(), pu: sloj() }); sl.est = true;
          const v = vid[p.id], R = v.disk.scale.x / 2 * K.r, x = v.disk.position.x, y = v.disk.position.y, pus = c0.clone().multiplyScalar(K.pusto / K.yarko);
          if (rol === 'otdaet') { lit(sl.zh, x, y, R, 0, 1 - ur, chas, c0, c1, K.a * sila * vhod); lit(sl.pu, x, y, R, 1 - ur, 1, chas, pus, pus, K.pusto_a * sila * vhod); }
          else { lit(sl.zh, x, y, R, 0, ur, chas, c0, c1, K.a * sila * vhod); sl.pu.visible = false; }
          if (udar) { v.tolchok = Math.max(v.tolchok, yadro ? K.puls : K.puls_par); if (yadro) GS.kolco(p.x, p.y, GS.CV[p.vlad], K.puls_kolco).a = K.puls_a; } // раз в секунду пары бьют вместе, от Ядер — кольцо цвета хозяина
          pary.push({ id: p.id, s: p.id === a.id ? b.id : a.id, rol, yadro, ur: +(rol === 'otdaet' ? 1 - ur : ur).toFixed(3), cvet: p.vlad, a: +(K.a * sila * vhod).toFixed(3) });
          if (yadro && bog.vlad === 2) { if (rol === 'otdaet') cel = p.id; else para = p.id; }
        } }
      for (const s0 of sloi.values()) if (!s0.est) { s0.zh.visible = false; s0.pu.visible = false; }
      const pr = cel >= 0 && S.obOtschet <= K.pricel_s; // последние секунды: на оба Ядра раз в секунду сжимается одинаковое золотое кольцо — видно, что меняются они; в самом конце залп по пустеющему Ядру соперника придёт в пустое
      [cel, para].forEach((id, i) => { let k = kolca[i]; if (!pr || id < 0) { if (k) k.visible = false; return; }
        if (!k) { k = kolca[i] = new T.Mesh(GS.geom, new T.MeshBasicMaterial({ map: GS.kolcoT, color: GS.ZOLOTO, transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending })); k.renderOrder = 8; GS.scene.add(k); }
        const v = vid[id], q = 1 - Math.min(1, d); k.position.copy(v.disk.position); k.scale.setScalar(v.disk.scale.x * (1.1 + q * K.pricel_ot)); k.material.opacity = K.pricel_a * (1 - q * 0.6); k.visible = true; });
    },
    vid: () => ({ idet: sek !== -1, sek, f: +f.toFixed(3), pary, pricel: kolca.filter(k => k.visible).length, cel, para, sloev: [...sloi.values()].reduce((n, s) => n + (s.zh.visible ? 1 : 0) + (s.pu.visible ? 1 : 0), 0) + kolca.filter(k => k.visible).length }),
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['fd2d474'] = 1;
