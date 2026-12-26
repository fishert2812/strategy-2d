// Блики поля одной пачкой: угольки пороха, свечение заряда промахов, призрак «Мести», ответы зеркал и камней.
// Было: блик = свой лист со своим материалом и свой вызов рисования; порох на 14 планетах давал +168 вызовов
// на кадр (замер design/neon_svobodno/shlifovka_1812/otchet_7.md, п. 3). Стало: все блики кадра — один вызов.
// Смесь сложением, поэтому яркость блика умножается прямо в цвет. Образец — пачка искр в main.js (voinPachka).
export function sozdat(GS, K) { // GS: THREE, scene, geom (квадрат 1×1), map (круг света); K: mest (мест в пачке), poryadok (слой)
  const T = GS.THREE, kukla = new T.Object3D(), cvet = new T.Color();
  let I = null, n = 0, rosla = 0;
  const pachka = mest => {
    const st = I;
    I = new T.InstancedMesh(GS.geom, new T.MeshBasicMaterial({ map: GS.map, transparent: true, depthTest: false, depthWrite: false, blending: K.obychnaya ? T.NormalBlending : T.AdditiveBlending, opacity: K.prozr ?? 1 }), mest);
    I.instanceColor = new T.InstancedBufferAttribute(new Float32Array(mest * 3).fill(1), 3);
    I.instanceMatrix.setUsage(T.DynamicDrawUsage); I.instanceColor.setUsage(T.DynamicDrawUsage); // места и цвета меняются каждый кадр
    I.renderOrder = K.poryadok; I.frustumCulled = false; I.count = 0; I.visible = false;
    if (st) { I.instanceMatrix.array.set(st.instanceMatrix.array); I.instanceColor.array.set(st.instanceColor.array); GS.scene.remove(st); st.material.dispose(); st.dispose(); rosla++; }
    GS.scene.add(I);
  };
  return {
    nachat() { n = 0; }, // начало кадра: пачка пуста
    blik(x, y, hex, r, a) { // один блик: место, цвет, поперечник, яркость
      if (!I) pachka(K.mest); else if (n >= I.instanceMatrix.count) pachka(n * 2);
      kukla.position.set(x, y, 0); kukla.scale.set(r, r, 1); kukla.updateMatrix(); I.setMatrixAt(n, kukla.matrix);
      I.setColorAt(n, cvet.setHex(hex).multiplyScalar(a)); n++;
    },
    konec() { if (!I) return; I.count = n; I.visible = n > 0; if (n) { I.instanceMatrix.needsUpdate = true; I.instanceColor.needsUpdate = true; } }, // конец кадра: видеочипу уходит только занятая часть
    n: () => n,
    vid: () => ({ n, mest: I ? I.instanceMatrix.count : 0, rosla, vidna: !!I && I.visible, dinam: !!I && I.instanceMatrix.usage === T.DynamicDrawUsage && I.instanceColor.usage === T.DynamicDrawUsage }),
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['fafae8c'] = 1;
