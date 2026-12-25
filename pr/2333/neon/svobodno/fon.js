// Фон «Неона» — космическая паутина по референсам Романа (03.12): редкие яркие узлы, между ними пучки
// из десятков тонких волокон, пустоты между пучками, тёплые облака газа у узлов на стороне соперника.
// Только вид, правил не трогает. Числа — neon.json (pautina). Красота живёт в фоне, читаемость — на переднем плане:
// фон тусклый и почти неподвижный (только медленно дышит), глаз его не читает.
// Картинка рисуется один раз на партию (у каждой партии своя паутина) и лежит текстурой: телефону это ничего не стоит.
// Зарево сторон (21.12, design/neon_nagrev/ariz_nagrev_2112.md): два цветных пятна считает шейдер самого фона — один проход вместо трёх слоёв.
// tkan — фон боя из ткани вселенной (tkan_polya.js); null — только прежняя паутина
export function sozdatFon(THREE, scene, V, profil, tkan = null) {
  const cv = document.createElement('canvas'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false; /* лист не мельче экрана: уменьшенные копии картинки не нужны, а выбор между ними видеочип делал на каждой точке */
  const vid = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, depthTest: false, depthWrite: false }));
  vid.renderOrder = 0; vid.visible = false; scene.add(vid); vid.material.color.setScalar(V.pole_yarko ?? 1); // на поле паутина тише, чем на главном экране: связи игры читаются первыми
  let byl = null, bylW = 0, url = '', mesto = null, zm = null; const prostoj = vid.material;
  // profil — точки спада света [доля радиуса, яркость] той же картинки, что была у листов зарева (main.js → SVET): формула пятна повторяет её отрезками
  // спад выпуклый (каждый следующий отрезок положе), поэтому он равен наибольшей из прямых своих отрезков и нуля: без ветвлений, дёшево для видеочипа. Невыпуклый спад так не посчитать — сверка кадров в test_svob_nagrev покраснеет
  const fl = n => n.toFixed(5), spad = p => p.slice(1).reduce((t, q, i) => { const k = (q[1] - p[i][1]) / (q[0] - p[i][0]); return `max(${t}, ${fl(p[i][1] - k * p[i][0])} + r * ${fl(k)})`; }, '0.0');
  // лист стоит точно по экрану (ходит за камерой); картинка паутины дышит внутри него, за её краем — цвет очистки экрана, как было у листа-картинки; свет пятен прибавляется после перевода в цвета экрана — так же, как его прибавляли листы
  const sozdatZm = () => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { map: { value: tex }, yarko: { value: yar * tih }, pusto: { value: new THREE.Color() }, kart: { value: new THREE.Vector4() }, pyatno: { value: [new THREE.Vector4(), new THREE.Vector4()] }, cvet: { value: [new THREE.Color(), new THREE.Color()] }, svet: { value: null }, svetK: { value: new THREE.Vector2() } },
    vertexShader: 'uniform vec4 kart; uniform vec4 pyatno[2]; varying vec2 vK; varying vec4 vZ; void main() { vec4 p = modelMatrix * vec4(position, 1.0); vK = (p.xy - kart.xy) / kart.zw + 0.5; vZ = vec4((p.xy - pyatno[0].xy) / pyatno[0].zw, (p.xy - pyatno[1].xy) / pyatno[1].zw); gl_Position = projectionMatrix * viewMatrix * p; }', // место точки в картинке и в каждом пятне считается в углах листа: по листу оно меняется ровно
    fragmentShader: `uniform sampler2D map; uniform float yarko; uniform vec3 pusto; uniform vec3 cvet[2]; varying vec2 vK; varying vec4 vZ;
      #ifdef SVET
      uniform sampler2D svet; uniform vec2 svetK;
      #endif
      float spad(float r) { return ${spad(profil)}; }
      void main() { gl_FragColor = vec4(texture2D(map, vK).rgb * yarko, 1.0);
        #include <colorspace_fragment>
        if (vK.x < 0.0 || vK.x > 1.0 || vK.y < 0.0 || vK.y > 1.0) gl_FragColor.rgb = pusto;
        gl_FragColor.rgb += cvet[0] * spad(length(vZ.xy)) + cvet[1] * spad(length(vZ.zw));
      #ifdef SVET
        gl_FragColor.rgb += texture2D(svet, gl_FragCoord.xy * svetK).rgb;
      #endif
      }` });
  // Ткань поля. Чёрного фона не бывает: пока новая считается (доли секунды) или картина ещё едет, стоит прежняя картинка — ткань прошлого поля или паутина; готовая проступает поверх неё за poyav_s.
  // Поле то же (партия приготовлена, пока игрок на главном экране) — ткань уже стоит, с первого кадра боя. Не посчиталась — прежняя паутина с прежней яркостью
  let yar = V.pole_yarko ?? 1, yarT = null, yarOt = 0, novaya = null, shag = 0, pole = '', kadrT = 0, svetla = null, svT = 0, svN = 0, svY = 1, svKuda = 1, pozzhe = null; const SHAGOV = 8, yarkost = k => { yar = k; prostoj.color.setScalar(k * tih); if (zm) zm.uniforms.yarko.value = k * tih; }; let tih = 1; // tih — «Ясное поле» (sv_yasno) приглушает фон боя: pautina.pole_yarko партии к обычной
  const razmer = (w, h) => { if (cv.width !== w || cv.height !== h) tex.dispose(); /* лист другого размера (поворот телефона, окно открылось без размера): видеочип держит место под прежний, без этого фон остаётся старым и растянутым */ cv.width = w; cv.height = h; };
  const tkat = (S, w, h, hw, hh, cy, radius, put) => { const T = V.tkan, W = Math.min(w, T.shirina), H = Math.round(W * h / w), staraya = () => { pozzhe = null; pole = ''; svetla = null; yarT = null; yarkost(V.pole_yarko ?? 1); narisovat(w, h, zapretIz(S, w, h, hw, hh, cy)); };
    const doma = S.doma.map(d => [(d.x + hw) / (2 * hw), (cy + hh - d.y) / (2 * hw), radius(d) / (2 * hw)]), z = { doma, tiho: (S.portaly || []).map(p => [(p.x + hw) / (2 * hw), (cy + hh - p.y) / (2 * hw), T.portal]), W, H, put: put ? S.doma.findIndex(d => d.tip === 'hq' && d.vlad === 1) : -1, zerno: doma.reduce((s, d) => (s * 31 + Math.round(d[0] * 997) + Math.round(d[1] * 991)) % 1e6, 7) };
    const eto = JSON.stringify([z, w, h]); if (eto === pole) return; if (cv.width !== w || cv.height !== h) { /* игрок дома, поле закрыто: прежнюю паутину (0,8 с работы) не рисуем, пока бой не открылся раньше ткани */ if (document.querySelector('#menu.on:not(.pauza)')) { razmer(w, h); pozzhe = staraya; } else staraya(); } pole = eto;
    svetla = null; const list = k => { const o = document.createElement('canvas'); o.width = k.width; o.height = k.height; o.getContext('2d').putImageData(k, 0, 0); return o; };
    tkan.zovi(z, (k, k2) => { const dolg = !!pozzhe; /* под тканью пусто: встаёт сразу, а не проступает из черноты */ pozzhe = null; novaya = list(k); if (k2) { svetla = list(k2); svT = 0; svY = 1; svKuda = z.doma[z.put][1] * w / h; } yarOt = yar; yarT = 0; shag = 0; if (dolg || performance.now() - kadrT > 250) proyavit(V.tkan.poyav_s); /* поле не на экране (игрок дома): ткань встаёт сразу, бой открывается уже на ней */ }, staraya); };
  const dorisovat = () => { const f = pozzhe, p = pole; pozzhe = null; f(); pole = p; }; // отложенная паутина понадобилась раньше ткани
  // Бой открылся раньше ткани: полная паутина держала бы первый кадр боя 1,2 с. Рисуем набросок в NABROSOK раз мельче и растягиваем: мягкий свет на долю секунды, пока ткань не проступит
  const NABROSOK = 4, nabrosat = (S, w, h, hw, hh, cy) => { pozzhe = null; const k = document.createElement('canvas'), a = Math.round(w / NABROSOK), b = Math.round(h / NABROSOK); narisovat(a, b, zapretIz(S, a, b, hw, hh, cy), k); razmer(w, h); const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(k, 0, 0, w, h); tex.needsUpdate = true; };
  const proyavit = dt => { yarT = Math.min(1, yarT + dt / V.tkan.poyav_s); yarkost(yarOt + (V.tkan.yarkost - yarOt) * yarT); const n = Math.floor(yarT * SHAGOV); if (n <= shag) return; // лист уходит в видеочип SHAGOV раз, а не каждый кадр
    const g = cv.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = (n - shag) / (SHAGOV - shag); g.drawImage(novaya, 0, 0, cv.width, cv.height); g.globalAlpha = 1; tex.needsUpdate = true; shag = n; if (yarT === 1) novaya = null; };
  // Свет прошлой победы приходит: корни под моим Ядром тёмные, от нижнего края вверх по ним бежит импульс, за ним они остаются голубыми. Один раз за бой. Отвечает true в миг, когда импульс вошёл в Ядро
  const impuls = dt => { const I = V.tkan.put, g = cv.getContext('2d'), w = cv.width, h = cv.height, sw = svetla.width, sh = svetla.height, st = (a, b, y) => Math.min(1, Math.max(0, (y - a) / (b - a)));
    svT = Math.min(1, svT + dt / I.impuls_s); const n = Math.floor(svT * I.shagov); if (n <= svN && svT < 1) return false; svN = n; const y = 1 + (svKuda - 1) * svT * (2 - svT) /* доля высоты: влетает быстро, у Ядра мягче */, gl = I.golova, polosa = (a, b, alfa) => { if (b > a && alfa > 0) { g.globalAlpha = alfa; g.drawImage(svetla, 0, a * sh, sw, (b - a) * sh, 0, a * h, w, (b - a) * h); } };
    g.globalCompositeOperation = 'source-over'; polosa(y, Math.min(1, svY + gl), 1); // пройденное — голубое, прежняя голова стёрта
    if (svT < 1) { g.globalCompositeOperation = 'lighter'; const N = 10; for (let i = 0; i < N; i++) { const a = y + gl * i / N; polosa(a, Math.min(1, a + gl / N), 0.98 * st(0, 0.25, (i + 0.5) / N) * (1 - st(0.25, 1, (i + 0.5) / N))); polosa(a, Math.min(1, a + gl / N), 0.98 * st(0, 0.25, (i + 0.5) / N) * (1 - st(0.25, 0.7, (i + 0.5) / N))); } }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; tex.needsUpdate = true; svY = y; if (svT < 1) return false; svetla = null; svN = 0; return true; };
  const doOtr = (px, py, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - a.x - dx * t, py - a.y - dy * t); };
  // zapret — планеты поля в пикселях холста и пары соседей (связи): ядра фона туда не ставим, мосты мимо, чтобы фон не казался целью
  function narisovat(w, h, zapret = { pl: [], pary: [] }, list = cv) { // list — свой холст: набросок вместо полного листа
    if (list === cv) razmer(w, h); else { list.width = w; list.height = h; } const g = list.getContext('2d'), m = Math.min(w, h) / 390, R = Math.random, C = V.cveta;
    g.fillStyle = C.baza; g.fillRect(0, 0, w, h);
    const pyatno = (x, y, r, cvet, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${cvet},${a})`); q.addColorStop(1, `rgba(${cvet},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < V.gaz.n; i++) { const y = R() * h; pyatno(R() * w, y, (60 + R() * 140) * m, y < h / 2 ? C.tepl : C.hol, V.gaz.yarko * (0.4 + R() * 0.6)); } // газ: тёплый сверху (соперник), холодный снизу (ты)
    const uzly = [], Z = V.zapret || { planeta: 0, svyaz: 0 }, zp = Z.planeta * m, zs = Z.svyaz * m, zk = (Z.kamen || 0) * m /* камень и круг, по которому он ходит: узлы паутины туда не ставим (22.12) */, est = (x, y, d) => uzly.some(u => Math.hypot(u.x - x, u.y - y) < d) || zapret.pl.some(q => Math.hypot(q.x - x, q.y - y) < zp) || zapret.pary.some(([a, b]) => doOtr(x, y, a, b) < zs) || (zapret.kam || []).some(q => Math.abs(Math.hypot(q.x - x, q.y - y) - q.R) < q.r + zk); // узлы: крупные (к ним сходятся пучки) и мелкие
    const sk = V.uzly.skoplenie || 0, gauss = () => (R() + R() + R() - 1.5) * 1.15; // мелкие узлы чаще жмутся к крупным: скопления и пустоты, как на образцах
    for (let t = 0; uzly.length < V.uzly.n && t < 3000; t++) { const krup = uzly.length < V.uzly.krupnyh, k = !krup && R() < sk ? uzly[Math.floor(R() * V.uzly.krupnyh)] : null, rr = V.uzly.razvesti * m * (V.uzly.rasbros || 1);
      const x = k ? k.x + gauss() * rr : R() * w * 1.1 - w * 0.05, y = k ? k.y + gauss() * rr : R() * h * 1.1 - h * 0.05;
      if (!est(x, y, V.uzly.razvesti * m * (krup ? 1 : k ? 0.22 : 0.45))) uzly.push({ x, y, krup, s: krup ? 0.8 + R() * (V.uzly.krup_razbros || 0) : 0.35 + R() * 0.3 }); }
    const rebra = new Set(), par = []; // рёбра: каждый узел к 2–3 ближайшим
    uzly.forEach((a, ia) => uzly.map((b, ib) => [Math.hypot(b.x - a.x, b.y - a.y), ib]).filter(q => q[1] !== ia).sort((p, q) => p[0] - q[0]).slice(0, a.krup ? 4 : 2).forEach(([, ib]) => { const k = Math.min(ia, ib) + '_' + Math.max(ia, ib); if (!rebra.has(k)) { rebra.add(k); par.push([a, uzly[ib]]); } }));
    const krup = uzly.filter(u => u.krup); // длинные нити между скоплениями через пустоты: сеть одна, а не острова
    krup.forEach(a => krup.filter(b => b !== a).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y)).slice(0, V.uzly.mosty || 0).filter(b => !zapret.pl.some(q => doOtr(q.x, q.y, a, b) < zp)).forEach(b => { const k = uzly.indexOf(a) + '_' + uzly.indexOf(b), k2 = uzly.indexOf(b) + '_' + uzly.indexOf(a); if (!rebra.has(k) && !rebra.has(k2)) { rebra.add(k); par.push([a, b]); } }));
    g.lineCap = 'round';
    for (const [a, b] of par) { // пучок: волокна со своей кривизной и разлётом посередине, на концах сходятся в узел
      const vazh = (a.s + b.s) / 2 * (0.35 + R() * 0.65), L = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L, dl = Math.min(1, L / (V.uzly.razvesti * m)), izg = (R() - 0.5) * L * 0.7 * dl, vol = (R() - 0.5) * L * 0.25 * dl, sh = V.volokna.shir * m * (0.4 + vazh);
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
  const prosto = () => { vid.material = prostoj; vid.position.set(0, mesto.cy, 0); vid.scale.set(mesto.hw * 2 * mesto.d, mesto.hh * 2 * mesto.d, 1); }; // прежний лист-картинка без зарева
  const zapretIz = (S, w, h, hw, hh, cy) => { const doma = (S && S.doma) || [], v = d => ({ x: (d.x + hw) / (2 * hw) * w, y: (cy + hh - d.y) / (2 * hh) * h }), pl = doma.map(v), pary = []; const kam = V.zapret && V.zapret.kamen != null ? ((S && S.kamni) || []).map(k => ({ ...v({ x: k.cx, y: k.cy }), R: (k.R || 0) / (2 * hw) * w, r: (k.r || 0) / (2 * hw) * w })) : []; // связи: каждая планета к трём ближайшим
    pl.forEach((a, i) => pl.map((b, j) => [Math.hypot(b.x - a.x, b.y - a.y), j]).filter(q => q[1] !== i).sort((p, q) => p[0] - q[0]).slice(0, 3).forEach(([, j]) => pary.push([a, pl[j]]))); return { pl, pary, kam }; };
  return { // та же картинка — фоном под картой на главном экране
    svetlyh() { if (cv.width < 65) return 0; const k = document.createElement('canvas'); k.width = 60; k.height = 130; const g = k.getContext('2d'); g.drawImage(cv, 0, 0, 60, 130); const d = g.getImageData(0, 0, 60, 130).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 40) n++; return n / 7800; }, // сторож: доля светлых точек листа, у пустого 0
    vKadre: () => vid.visible && !!byl && cv.width > 64, // сторож: лист паутины в кадре и картинка партии нарисована
    kartinka(W, H) { if (!W || !H) return ''; /* окно ещё без размера: картинку не запоминаем */ if (pozzhe) dorisovat(); if (!bylW) { bylW = Math.max(64, Math.round(W * V.melko)); narisovat(bylW, Math.max(64, Math.round(H * V.melko))); } if (!url) { const k = document.createElement('canvas'); k.width = cv.width; k.height = cv.height; const g = k.getContext('2d'); g.filter = `brightness(${V.dom.yarko}) saturate(${V.dom.sochno})`; g.drawImage(cv, 0, 0); url = k.toDataURL('image/jpeg', 0.85); } return url; }, // для главного экрана, один раз
    // kluch — партия: новая партия — новая паутина; hw, hh — половина экрана в клетках поля, cy — середина; W, H — экран в пикселях
    obnovit(renderer, vkl, chas, dt, hw, hh, cy, dol, W, H, kluch, radius = null, put = false, boj = false) { // radius — размер планеты: дан, значит включена ткань поля; put — показать свет прошлой победы, boj — партия идёт, пора ему прийти. Отвечает true, когда свет вошёл в Ядро
      vid.visible = !!vkl; mesto = null; { const t = vkl ? (vkl.pole_yarko ?? 1) / (V.pole_yarko || 1) : 1; if (t !== tih) { tih = t; yarkost(yar); } } if (!vkl) return false; kadrT = performance.now();
      const w = Math.max(64, Math.round(W * V.melko)), h = Math.max(64, Math.round(H * V.melko));
      if (kluch !== byl || w !== bylW) { byl = kluch; bylW = w; if (tkan && radius && kluch && kluch.doma) tkat(kluch, w, h, hw, hh, cy, radius, put); else { if (tkan) tkan.stop(); pozzhe = null; yarT = null; svetla = null; pole = ''; yarkost(V.pole_yarko ?? 1); narisovat(w, h, zapretIz(kluch, w, h, hw, hh, cy)); } }
      if (pozzhe && !document.querySelector('#menu.on:not(.pauza)')) nabrosat(kluch, w, h, hw, hh, cy);
      if (yarT !== null && yarT < 1) proyavit(dt); const prishel = !!svetla && boj && yarT === 1 && impuls(dt);
      const d = 1 + Math.sin(chas * V.dyhanie.skorost) * V.dyhanie.razmah; // фон медленно дышит
      mesto = { hw, hh, cy, d }; prosto(); return prishel;
    },
    // listy — два прежних листа зарева (их место, размер, цвет и яркость правит игра, сами они скрыты); null — фон без зарева, прежний материал. Зовётся после obnovit. Отвечает, считает ли фон зарево
    zarevo(renderer, listy, kam) { if (!mesto || !listy || !profil) { if (mesto) prosto(); return false; }
      const u = (zm || (zm = sozdatZm())).uniforms; vid.material = zm; vid.position.set(kam.x, kam.y, 0); vid.scale.set(mesto.hw * 2, mesto.hh * 2, 1);
      u.kart.value.set(0, mesto.cy, mesto.hw * 2 * mesto.d, mesto.hh * 2 * mesto.d); renderer.getClearColor(u.pusto.value).convertLinearToSRGB();
      listy.forEach((m, i) => { u.pyatno.value[i].set(m.position.x, m.position.y, m.scale.x / 2, m.scale.y / 2); u.cvet.value[i].copy(m.material.color).convertLinearToSRGB().multiplyScalar(m.material.opacity); }); return true; },
    // мягкий свет в малых точках (main.js → myagkijSloj): t — картинка малого слоя с уже сложенными мягкими листами (null — слоя нет), W, H — точек в кадре.
    // Фон и так красит каждую точку: слой он читает с плавным растяжением и прибавляет после перевода в цвета экрана, как прибавлялись листы. Зовётся после zarevo. Отвечает, читает ли фон слой
    svet(t, W, H) { if (!zm || vid.material !== zm) return false; if (!!zm.defines.SVET !== !!t) { if (t) zm.defines.SVET = 1; else delete zm.defines.SVET; zm.needsUpdate = true; } zm.uniforms.svet.value = t || null; if (t) zm.uniforms.svetK.value.set(1 / W, 1 / H); return !!t; }, };
}
;(globalThis.__sb || (globalThis.__sb = {}))['35aebda'] = 1;
