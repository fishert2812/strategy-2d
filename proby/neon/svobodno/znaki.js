// Значки видов планет понятнее: крупнее, чётче и делают своё дело (design/neon_svobodno/ariz_znaki_delom_2012.md).
// Роман 20.12: «Значки понятнее !! Из лучше более информативными сделать!» — тело планеты не трогаем, работает значок.
// Ферма «+»: на каждую новую искру значок толкается и вспыхивает белым — видно, что она рожает.
// Турбо «»»: стрелки бегут вперёд по диску и тают — видно, что её искры быстрые.
// kartinki: вместо «+» и «»» — росток и молния (что делает, а не условный знак). Числа — svob.vid.znaki: razmer (доля радиуса), vverh (сдвиг над центром в радиусах), yarko, nichya (яркость ничьей),
// puls [рост, секунд], beg [оборотов в секунду, ход в радиусах]. Нет ключа — значки как раньше.
export function sozdat(GS, K) { // GS: THREE, holst(w, h, ris); K: P(), BELYJ
  const bel = new GS.THREE.Color(K.BELYJ), bylo = {}, puls = {}, kart = {};
  const znak = ris => GS.holst(128, 128, (g, w) => { g.translate(w / 2, w / 2); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 10; g.lineCap = g.lineJoin = 'round'; ris(g); });
  const KART = { // картинки «что делает»: росток (растит), молния (быстро)
    korzina: () => znak(g => { g.beginPath(); g.moveTo(0, 44); g.lineTo(0, -6); g.stroke(); g.beginPath(); g.moveTo(0, 10); g.bezierCurveTo(-8, -22, -34, -26, -44, -14); g.bezierCurveTo(-36, 8, -12, 14, 0, 10); g.fill(); g.beginPath(); g.moveTo(0, -6); g.bezierCurveTo(8, -38, 32, -46, 44, -36); g.bezierCurveTo(38, -12, 14, -4, 0, -6); g.fill(); }),
    korobok: () => znak(g => { g.beginPath(); g.moveTo(12, -48); g.lineTo(-26, 6); g.lineTo(2, 6); g.lineTo(-12, 48); g.lineTo(28, -8); g.lineTo(0, -8); g.closePath(); g.fill(); }),
  };
  const V = () => { const P = K.P(); return P && P.svob && P.svob.vid && P.svob.vid.znaki; };
  return {
    est: () => !!V(),
    znak(v, d, r, dt, chas) { // после прежней установки значка: место, размер, яркость, дело
      const Z = V(); if (!Z || d.tip === 'hq' || d.tip === 'chervo') return;
      const m = v.znak; if (Z.kartinki && KART[d.tip] && m.material.map !== (kart[d.tip] || (kart[d.tip] = KART[d.tip]()))) { m.material.map = kart[d.tip]; m.material.needsUpdate = true; } m.position.set(d.x, d.y + r * Z.vverh, 0); m.scale.setScalar(r * Z.razmer); m.material.opacity = d.vlad ? Z.yarko : Z.nichya;
      if (d.tip === 'korzina') { const c = Math.floor(d.n); if (d.vlad && bylo[d.id] != null && c > bylo[d.id]) puls[d.id] = 1; bylo[d.id] = c;
        const e = puls[d.id] || 0; if (e > 0) { m.scale.multiplyScalar(1 + (Z.puls[0] - 1) * e); m.material.color.lerp(bel, e); puls[d.id] = Math.max(0, e - dt / Z.puls[1]); } }
      if (d.tip === 'korobok') { const f = (chas * Z.beg[0] * (d.vlad ? 1 : 0.5) + d.id * 0.37) % 1; m.position.x += (f - 0.5) * r * Z.beg[1]; m.material.opacity *= 0.3 + 0.7 * Math.sin(f * Math.PI); }
    },
  };
}
