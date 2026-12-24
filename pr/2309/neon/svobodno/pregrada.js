// Преграды случайных полей сделаны из той же сети, что и меню (АРИЗ design/neon_svobodno/karty_zamysel_2412/ariz_zamysel_2412.md, третий заход).
// Узор — вырез из картины сети (kartiny/sgustok.webp из dal.webp). Глыба — тёмный клубок со светом по краю, стена — жгут из той же ткани поверх прежнего тела.
// Только вид: места и размеры преград считает sim.js, край рисунка стоит там, где гаснет искра. Числа — karty.json → kamni.tkan.
export function sozdat({ THREE, K, fajl }) {
  const T = K.tkan, N = 192, listy = [], zhdut = []; let uzor = null, zhgut = null;
  const kraska = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // узор, окрашенный в цвет сети; sila — сколько раз он сложен сам с собой
  const okrasit = (g, w, h, cvet) => { g.globalCompositeOperation = 'multiply'; g.fillStyle = cvet; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; };
  function klubok(tx, i) { const c = tx.image, g = c.getContext('2d'), s = N / 2, r = s / T.pole; g.clearRect(0, 0, N, N);
    // планета круглая и гладкая, глыба — колючий клубок: шипы наружу, впадины внутрь, край в среднем на радиусе камня
    const sluch = j => { const x = Math.sin((i + 1) * 12.9898 + j * 78.233) * 43758.5453; return x - Math.floor(x); }, U = T.shipov + i % 2;
    const put = () => { g.beginPath(); for (let j = 0; j <= U; j++) { const j0 = j % U, f = (j0 + (sluch(j0) - 0.5) * T.razbros) / U * Math.PI * 2, q = r * (1 + T.ship * (0.15 + 0.85 * sluch(j0 + 20))), x = s + q * Math.cos(f), y = s + q * Math.sin(f); if (!j) { g.moveTo(x, y); continue; }
      const p = j - 1, f0 = (p + (sluch(p) - 0.5) * T.razbros) / U * Math.PI * 2, f1 = j === U ? f + Math.PI * 2 : f, m = (f0 + f1) / 2, v = r * (1 - T.vpadina * 2 * (0.7 + 0.3 * sluch(p + 40))); g.quadraticCurveTo(s + v * Math.cos(m), s + v * Math.sin(m), x, y); } g.closePath(); };
    put(); g.fillStyle = T.telo; g.fill(); if (uzor) { const u = kraska(N, N), h = u.getContext('2d'); h.fillStyle = '#000'; h.fillRect(0, 0, N, N); h.globalCompositeOperation = 'lighter'; for (let j = 0; j < T.sloev; j++) { h.save(); h.translate(s, s); h.rotate(i * 1.9 + j * 2.4); h.drawImage(uzor, (i * 37 + j * 53) % 110, (i * 71 + j * 29) % 110, T.kusok, T.kusok, -N * 0.6, -N * 0.6, N * 1.2, N * 1.2); h.restore(); } okrasit(h, N, N, T.nit);
      g.save(); put(); g.clip(); g.globalCompositeOperation = 'lighter'; g.drawImage(u, 0, 0); g.restore(); }
    const ten = g.createRadialGradient(s - r * 0.25, s - r * 0.3, r * 0.1, s, s, r); ten.addColorStop(0, 'rgba(0,0,0,0)'); ten.addColorStop(1, `rgba(4,2,16,${T.ten})`); g.save(); put(); g.clip(); g.fillStyle = ten; g.fillRect(0, 0, N, N); g.restore();
    put(); g.shadowColor = T.kraj; g.shadowBlur = T.svet * r; g.strokeStyle = T.kraj; g.lineJoin = 'round'; g.lineWidth = T.obod * r; g.stroke(); g.stroke(); g.shadowBlur = 0; tx.needsUpdate = true; }
  function lenta(tx) { const c = tx.image, g = c.getContext('2d'), w = c.width, h = c.height; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); if (uzor) { g.globalCompositeOperation = 'lighter'; for (let j = 0; j < 2; j++) g.drawImage(uzor, 0, j * 90, 256, T.kusok * 0.6, 0, 0, w, h); okrasit(g, w, h, T.nit);
      const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#000'); v.addColorStop(0.3, '#fff'); v.addColorStop(0.7, '#fff'); v.addColorStop(1, '#000'); g.globalCompositeOperation = 'multiply'; g.fillStyle = v; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; } tx.needsUpdate = true; } // к кромке узор гаснет: кромку рисует прежний срез стены
  for (let i = 0; i < T.vidov; i++) { const tx = new THREE.CanvasTexture(kraska(N, N)); listy.push(tx); zhdut.push(() => klubok(tx, i)); }
  zhgut = new THREE.CanvasTexture(kraska(256, 64)); zhgut.wrapS = THREE.RepeatWrapping; zhdut.push(() => lenta(zhgut));
  const im = new Image(); im.onload = () => { uzor = im; for (const f of zhdut) f(); }; im.src = fajl; for (const f of zhdut) f(); // картина не дошла — тёмное тело со светлым краем уже нарисовано
  return {
    glyba: (k, i) => ({ map: listy[i % listy.length], razmer: 2 * T.pole }),
    // жгут поверх ленты стены. Дуга: R, от a до b; балка: L — половина длины
    stena(g, { R, a, b, L, sh }) { const dl = R ? R * (b - a) : 2 * L, seg = R ? Math.max(8, Math.ceil((b - a) * R * 5)) : Math.ceil(dl * 5), ge = R ? new THREE.RingGeometry(R - sh, R + sh, seg, 1, a, b - a) : new THREE.PlaneGeometry(2 * L, 2 * sh, seg, 1), uv = ge.attributes.uv, n = seg + 1, cv = new Float32Array(n * 6);
      for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { uv.setXY(j * n + i, dl * i / seg / T.shag, j); cv.fill(Math.min(1, Math.min(i, seg - i) / seg * dl / (sh * 1.2)), (j * n + i) * 3, (j * n + i) * 3 + 3); } /* к концам жгут гаснет: край скруглён прежней лентой */ ge.setAttribute('color', new THREE.BufferAttribute(cv, 3)); const o = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ map: zhgut, vertexColors: true, transparent: true, opacity: T.stena, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending })); o.renderOrder = 4.5; o.userData.tkan = true; g.add(o); return o; },
    gotovo: () => !!uzor,
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['614e3d6'] = 1;
