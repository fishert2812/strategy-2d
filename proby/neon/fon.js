// Фон «Неона» — космическая паутина по референсам Романа (03.12): редкие яркие узлы, между ними пучки
// из десятков тонких волокон, пустоты между пучками, тёплые облака газа у узлов на стороне соперника.
// Только вид, правил не трогает. Числа — neon.json (pautina). Красота живёт в фоне, читаемость — на переднем плане:
// фон тусклый и почти неподвижный (только медленно дышит), глаз его не читает.
// Картинка рисуется один раз на партию (у каждой партии своя паутина) и лежит текстурой: телефону это ничего не стоит.
export function sozdatFon(THREE, scene, V) {
  const cv = document.createElement('canvas'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const vid = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, depthTest: false, depthWrite: false }));
  vid.renderOrder = 0; vid.visible = false; scene.add(vid);
  let byl = null, bylW = 0, url = '';
  function narisovat(w, h) {
    cv.width = w; cv.height = h; const g = cv.getContext('2d'), m = Math.min(w, h) / 390, R = Math.random, C = V.cveta;
    g.fillStyle = C.baza; g.fillRect(0, 0, w, h);
    const pyatno = (x, y, r, cvet, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${cvet},${a})`); q.addColorStop(1, `rgba(${cvet},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < V.gaz.n; i++) { const y = R() * h; pyatno(R() * w, y, (60 + R() * 140) * m, y < h / 2 ? C.tepl : C.hol, V.gaz.yarko * (0.4 + R() * 0.6)); } // газ: тёплый сверху (соперник), холодный снизу (ты)
    const uzly = [], est = (x, y, d) => uzly.some(u => Math.hypot(u.x - x, u.y - y) < d); // узлы: крупные (к ним сходятся пучки) и мелкие
    for (let t = 0; uzly.length < V.uzly.n && t < 3000; t++) { const x = R() * w * 1.1 - w * 0.05, y = R() * h * 1.1 - h * 0.05, krup = uzly.length < V.uzly.krupnyh; if (!est(x, y, V.uzly.razvesti * m * (krup ? 1 : 0.45))) uzly.push({ x, y, krup, s: krup ? 1 : 0.35 + R() * 0.3 }); }
    const rebra = new Set(), par = []; // рёбра: каждый узел к 2–3 ближайшим
    uzly.forEach((a, ia) => uzly.map((b, ib) => [Math.hypot(b.x - a.x, b.y - a.y), ib]).filter(q => q[1] !== ia).sort((p, q) => p[0] - q[0]).slice(0, a.krup ? 4 : 2).forEach(([, ib]) => { const k = Math.min(ia, ib) + '_' + Math.max(ia, ib); if (!rebra.has(k)) { rebra.add(k); par.push([a, uzly[ib]]); } }));
    g.lineCap = 'round';
    for (const [a, b] of par) { // пучок: волокна со своей кривизной и разлётом посередине, на концах сходятся в узел
      const vazh = (a.s + b.s) / 2 * (0.35 + R() * 0.65), L = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L, izg = (R() - 0.5) * L * 0.7, vol = (R() - 0.5) * L * 0.25, sh = V.volokna.shir * m * (0.4 + vazh);
      g.globalAlpha = V.volokna.svechenie * vazh; g.strokeStyle = `rgb(${C.nit})`; g.lineWidth = sh; g.filter = `blur(${Math.round(6 * m)}px)`;
      const t1 = (x, y, k, z) => [a.x + (b.x - a.x) * k + nx * z, a.y + (b.y - a.y) * k + ny * z], krivaya = (z1, z2, sx = 0, sy = 0, ex = 0, ey = 0) => { const c1 = t1(0, 0, 0.33, z1), c2 = t1(0, 0, 0.66, z2); g.beginPath(); g.moveTo(a.x + sx, a.y + sy); g.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], b.x + ex, b.y + ey); g.stroke(); };
      krivaya(izg + vol, izg - vol); g.filter = 'none';
      for (let i = 0, n = Math.round(V.volokna.n * vazh); i < n; i++) { const iz = (R() - 0.5) * sh * 2;
        g.strokeStyle = `rgb(${R() < 0.15 ? C.uzel : C.nit})`; g.globalAlpha = V.volokna.yarko * (0.3 + R() * 0.7) * vazh; g.lineWidth = (0.5 + R()) * m;
        krivaya(izg + vol + iz, izg - vol + iz * (0.4 + R()), (R() - 0.5) * 5 * m, (R() - 0.5) * 5 * m, (R() - 0.5) * 5 * m, (R() - 0.5) * 5 * m); } }
    g.strokeStyle = `rgb(${C.nit})`; g.lineWidth = 0.6 * m; // волоски в пустоты: короткие тусклые нити от узлов наружу
    for (const u of uzly) for (let i = 0; i < V.voloski.n * u.s; i++) { const f = R() * 6.283, L = (20 + R() * 70) * m * u.s, k = (R() - 0.5) * 0.8; g.globalAlpha = V.voloski.yarko * (0.3 + R() * 0.7);
      g.beginPath(); g.moveTo(u.x, u.y); g.quadraticCurveTo(u.x + Math.cos(f + k) * L * 0.6, u.y + Math.sin(f + k) * L * 0.6, u.x + Math.cos(f) * L, u.y + Math.sin(f) * L); g.stroke(); }
    g.globalAlpha = 1; // узлы светятся: тёплое облако у крупных на стороне соперника, ореол, белое ядро
    for (const u of uzly) { const r = V.uzly.r * m * u.s; if (u.krup && u.y < h * 0.55) pyatno(u.x, u.y, r * 6, C.oblako, V.gaz.oblako * (0.5 + R() * 0.5));
      pyatno(u.x, u.y, r * 2.4, C.uzel, V.uzly.yarko * 0.45); pyatno(u.x, u.y, r * 0.7, C.yadro, V.uzly.yarko * (0.4 + 0.6 * u.s)); }
    g.globalCompositeOperation = 'source-over'; tex.needsUpdate = true;
  }
  return { // та же картинка — фоном под картой на главном экране
    kartinka(W, H) { if (!bylW) { bylW = Math.max(64, Math.round(W * V.melko)); narisovat(bylW, Math.max(64, Math.round(H * V.melko))); } if (!url) { const k = document.createElement('canvas'); k.width = cv.width; k.height = cv.height; const g = k.getContext('2d'); g.filter = `brightness(${V.dom.yarko}) saturate(${V.dom.sochno})`; g.drawImage(cv, 0, 0); url = k.toDataURL('image/jpeg', 0.85); } return url; }, // для главного экрана, один раз
    // kluch — партия: новая партия — новая паутина; hw, hh — половина экрана в клетках поля, cy — середина; W, H — экран в пикселях
    obnovit(renderer, vkl, chas, dt, hw, hh, cy, dol, W, H, kluch) {
      vid.visible = !!vkl; if (!vkl) return;
      const w = Math.max(64, Math.round(W * V.melko)), h = Math.max(64, Math.round(H * V.melko));
      if (kluch !== byl || w !== bylW) { byl = kluch; bylW = w; narisovat(w, h); }
      const d = 1 + Math.sin(chas * V.dyhanie.skorost) * V.dyhanie.razmah; // фон медленно дышит
      vid.position.set(0, cy, 0); vid.scale.set(hw * 2 * d, hh * 2 * d, 1);
    } };
}
