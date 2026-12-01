// «Башни на столе»: экран и палец. Правила — sim.js, числа — bashni.json, картинки Романа — img/.
import * as THREE from '../zaplyv/three.module.min.js';
const Q = new URLSearchParams(location.search), VER = new URL(import.meta.url).searchParams.get('v') || '';
const { novayaPartiya, shag, poslat, botHod, sila } = await import('./sim.js?v=' + VER);
const D = await (await fetch('bashni.json?v=' + VER)).json();
const $ = id => document.getElementById(id);
const CVET = ['blue', 'blue', 'red'], KRASKA = [0xf3e6cf, 0x9dc0ff, 0xff9d8c];

// ---------- сцена
const renderer = new THREE.WebGLRenderer({ canvas: $('pole'), antialias: true, alpha: false });
const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100); cam.position.z = 10;
const gruz = new THREE.TextureLoader();
const tex = async f => { const t = await gruz.loadAsync('img/' + f + '?v=' + VER); t.colorSpace = THREE.SRGBColorSpace; return t; };
const holst = (w, h, ris) => { const c = document.createElement('canvas'); c.width = w; c.height = h; ris(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const kvadrat = new THREE.PlaneGeometry(1, 1);
const list = (map, poryadok, dop = {}) => { const m = new THREE.Mesh(kvadrat, new THREE.MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false, ...dop })); m.renderOrder = poryadok; scene.add(m); return m; };

const T = { dom: {}, voin: [[], [], []] };
const zagruzka = [];
for (const tip of ['hq', 'hq_tresk', 'korzina', 'korobok', 'katushka']) for (const c of ['blue', 'red']) zagruzka.push(tex(`${tip}_${c}.png`).then(t => { T.dom[tip + '_' + c] = t; }));
for (const [v, c] of [[1, 'blue'], [2, 'red']]) for (let i = 0; i < 8; i++) zagruzka.push(tex(`voin_${c}_${i}.png`).then(t => { T.voin[v][i] = t; }));
let Tstol; zagruzka.push(tex('stol.jpg').then(t => { Tstol = t; }));
await Promise.all(zagruzka);
// ничьи постройки — те же картинки, выцветшие до льна
for (const tip of ['korzina', 'korobok', 'katushka']) {
  const im = T.dom[tip + '_blue'].image;
  T.dom[tip + '_nichya'] = holst(im.width, im.height, (g, w, h) => {
    g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, w, h), p = d.data;
    for (let i = 0; i < p.length; i += 4) { const l = p[i] * 0.3 + p[i + 1] * 0.5 + p[i + 2] * 0.2 + 44; p[i] = Math.min(255, l * 1.04); p[i + 1] = Math.min(255, l * 0.97); p[i + 2] = Math.min(255, l * 0.86); }
    g.putImageData(d, 0, 0);
  });
}
const Tten = holst(128, 64, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(60,25,0,0.5)'); r.addColorStop(1, 'rgba(60,25,0,0)'); g.setTransform(1, 0, 0, 0.5, 0, h / 4); g.fillStyle = r; g.fillRect(0, -h, w, h * 3); });
const Tkolco = holst(256, 256, (g, w) => { g.lineWidth = 16; g.strokeStyle = '#fff'; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 12, 0, 7); g.stroke(); });
const Tlampa = holst(256, 256, (g, w) => { const r = g.createRadialGradient(w / 2, w * 0.5, w * 0.12, w / 2, w / 2, w * 0.72); r.addColorStop(0, 'rgba(40,14,0,0)'); r.addColorStop(0.5, 'rgba(40,14,0,0.3)'); r.addColorStop(1, 'rgba(22,6,0,0.92)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const Tsvet = holst(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,222,170,0.34)'); r.addColorStop(1, 'rgba(255,200,140,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const Tnit = holst(8, 8, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 8, 8); });

const Tpalec = holst(64, 64, (g, w) => { g.fillStyle = 'rgba(255,246,225,0.9)'; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 9, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = 'rgba(90,50,15,0.75)'; g.stroke(); });
const palec = list(Tpalec, 8); palec.visible = false;
const stol = list(Tstol, 0, { transparent: false });
const svet = list(Tsvet, 1, { blending: THREE.AdditiveBlending });
const lampa = list(Tlampa, 9);

let W = 1, H = 1, U = 40, CY = 0, tryaska = 0, tx = 0, ty = 0;
function razmer() {
  W = window.innerWidth; H = window.innerHeight; U = Math.min(W / D.pole.shir, (H - 30) / D.pole.vys); CY = 15 / U;
  renderer.setPixelRatio(Math.min(3, window.devicePixelRatio || 1)); renderer.setSize(W, H, false);
  const hw = W / 2 / U, hh = H / 2 / U; cam.left = -hw; cam.right = hw; cam.top = hh; cam.bottom = -hh; cam.updateProjectionMatrix();
  const k = Math.max(hh * 2 / 16, hw * 2 / 9) * 1.06; stol.scale.set(9 * k, 16 * k, 1); lampa.scale.set(Math.max(hw * 2.3, hh * 1.5), hh * 2.3, 1); svet.scale.set(hh * 1.9, hh * 1.9, 1);
}
window.addEventListener('resize', razmer); razmer();
const vPx = (x, y) => [W / 2 + (x - tx) * U, H / 2 - (y - CY - ty) * U];
const vMir = (px, py) => [(px - W / 2) / U, -(py - H / 2) / U + CY];

// ---------- звук (синтез, без файлов)
let AC = null, posl = {};
function zvuk(imya, f0, f1, dl, gr = 0.15, vid = 'sine', pauza = 0) {
  if (!AC) return; const t = AC.currentTime; if (posl[imya] && t - posl[imya] < pauza) return; posl[imya] = t;
  const o = AC.createOscillator(), g = AC.createGain(); o.type = vid; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dl);
  g.gain.setValueAtTime(gr, t); g.gain.exponentialRampToValueAtTime(0.001, t + dl); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dl + 0.02);
}
const melodiya = (noty, shag = 0.11, vid = 'triangle') => noty.forEach((n, i) => setTimeout(() => zvuk('m' + i + n, n, n * 1.01, 0.22, 0.2, vid), i * shag * 1000));

// ---------- партия
let S, vid = [], voinVid = new Map(), zapas = [], nitki = [], kolca = [], vspyshki = [];
let seriya = +(localStorage.getItem('bashni_seriya') || 0), semya = +(Q.get('seed') || 0) || (Date.now() % 1e9), konecT = -1, podskazkaT = 0;
const metki = $('metki');

function novaya() {
  for (const v of vid) { scene.remove(v.m, v.ten, v.kolco); v.metka.remove(); }
  for (const m of voinVid.values()) { m.visible = false; zapas.push(m); } voinVid.clear();
  vid = []; S = novayaPartiya(D, semya++, seriya); konecT = -1; drag = null; vybran.clear();
  for (const d of S.doma) {
    const m = list(T.dom.hq_blue, 5), ten = list(Tten, 2), kolco = list(Tkolco, 3, { opacity: 0 });
    const metka = document.createElement('div'); metki.appendChild(metka);
    vid.push({ m, ten, kolco, metka, tolchok: 0.5, chislo: -1, vlad: -1, kadr: '' });
  }
  $('konec').classList.remove('on'); $('seriya').textContent = seriya ? '🏆' + seriya : '';
  $('podskazka').textContent = S.poslano || seriya ? '' : 'Тяни от синей кружки к корзине'; $('podskazka').style.opacity = 1;
  window.__bashni = { S, D, vPx, novaya };
}

function vsplyv(x, y, tekst, vlad) { const e = document.createElement('div'); e.className = 'vsplyv v' + vlad; e.textContent = tekst; const [px, py] = vPx(x, y); e.style.transform = `translate(${px}px,${py - 44}px) translateX(-50%)`; metki.appendChild(e); setTimeout(() => e.remove(), 900); }
function kolco(x, y, cvet, razmer = 2.8) { const m = kolca.find(k => k.t <= 0) || (kolca.push({ m: list(Tkolco, 4), t: 0 }), kolca[kolca.length - 1]); m.t = 1; m.r = razmer; m.m.position.set(x, y - 0.35, 0); m.m.material.color.setHex(cvet); }
function nit(i, x0, y0, x1, y1, cvet, tolsh, prozr) {
  const n = nitki[i] || (nitki[i] = list(Tnit, 7)); const dx = x1 - x0, dy = y1 - y0;
  n.visible = true; n.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); n.rotation.z = Math.atan2(dy, dx); n.scale.set(Math.hypot(dx, dy), tolsh, 1); n.material.color.setHex(cvet); n.material.opacity = prozr;
}

function sobytiya() {
  for (const e of S.sob) {
    const d = e.dom != null ? S.doma[e.dom] : null, v = d && vid[d.id];
    if (e.tip === 'vyhod') { v.tolchok = Math.max(v.tolchok, 0.06); if (e.vlad === 1) zvuk('vyhod', 520, 760, 0.05, 0.05, 'sine', 0.07); }
    else if (e.tip === 'udar') { v.tolchok = Math.max(v.tolchok, 0.13); zvuk('udar' + e.vlad, e.vlad === 1 ? 300 : 210, 120, 0.06, 0.1, 'square', 0.05); if (d.tip === 'hq') tryaska = Math.max(tryaska, 0.06); }
    else if (e.tip === 'podmoga') { v.tolchok = Math.max(v.tolchok, 0.07); if (e.vlad === 1) zvuk('podmoga', 700, 900, 0.04, 0.04, 'sine', 0.08); }
    else if (e.tip === 'vystrel') { vspyshki.push({ x0: d.x, y0: d.y + 0.7, x1: e.x, y1: e.y + 0.3, t: 0.14 }); v.tolchok = Math.max(v.tolchok, 0.1); zvuk('vystrel', 1500, 500, 0.07, 0.07, 'triangle', 0.05); }
    else if (e.tip === 'zahvat') {
      v.tolchok = 0.45; kolco(d.x, d.y, KRASKA[e.vlad]); tryaska = Math.max(tryaska, d.tip === 'hq' ? 0.5 : 0.2);
      if (e.vlad === 1) { melodiya([523, 659, 784], 0.07); vsplyv(d.x, d.y, 'Наша!', 1); } else { melodiya([330, 262], 0.1, 'sawtooth'); if (e.byl === 1) vsplyv(d.x, d.y, 'Отбили!', 2); }
    } else if (e.tip === 'kombo') { // серия захватов: звук выше с каждым шагом, бонусные воины
      const n = Math.min(e.n, 7); setTimeout(() => melodiya([523, 659, 784, 988, 1175, 1319, 1568].slice(n - 2, n + 1), 0.06), 200);
      setTimeout(() => vsplyv(d.x, d.y + 0.7, `Серия ×${e.n}! +${e.bonus}`, 3), 250); tryaska = Math.max(tryaska, 0.12 + n * 0.04); kolco(d.x, d.y, 0xffd76a, 2.6 + n * 0.3);
    } else if (e.tip === 'podarok') { v.tolchok = 0.3; kolco(d.x, d.y, 0xfff3d6, 2.2); vsplyv(d.x, d.y, 'Разбежались!', 3); zvuk('podarok', 900, 300, 0.25, 0.1, 'triangle');
    } else if (e.tip === 'konec') {
      konecT = 1.1; if (e.kto === 1) { seriya++; melodiya([523, 659, 784, 1047, 784, 1047], 0.12); } else { seriya = 0; melodiya([392, 330, 262, 196], 0.18, 'sawtooth'); }
      localStorage.setItem('bashni_seriya', seriya);
      for (const x of S.doma) if (x.vlad && x.vlad !== e.kto) { kolco(x.x, x.y, KRASKA[e.kto], 3.4); vid[x.id].tolchok = 0.3; }
    }
  }
  S.sob.length = 0;
}

function pokazatKonec() {
  const pobeda = S.itog === 1, m = Math.floor(S.t / 60), s = Math.floor(S.t % 60);
  $('ktitul').textContent = pobeda ? 'Победа!' : 'Кружку взяли';
  $('ktext').innerHTML = `За ${m ? m + ' мин ' : ''}${s} с.` + (pobeda ? `<br>Побед подряд: ${seriya}. Соперник станет злее.` : '<br>Новый стол, новый расклад.');
  $('konec').classList.add('on'); $('seriya').textContent = seriya ? '🏆' + seriya : '';
}

// ---------- палец
let drag = null; const vybran = new Set();
const domPod = (x, y) => { let luch = null, best = 1.25; for (const d of S.doma) { const L = Math.hypot(d.x - x, d.y + 0.15 - y); if (L < best) { best = L; luch = d; } } return luch; };
function otpravit(ist, cel) { let k = 0; for (const id of ist) if (id !== cel.id && S.doma[id].vlad === 1) k += poslat(S, D, id, cel.id); if (k) { zvuk('posyl', 400, 800, 0.12, 0.12, 'triangle'); kolco(cel.x, cel.y, 0xfff3d6, 1.9); } return k; }
const cv = $('pole');
cv.addEventListener('pointerdown', e => {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) {} } if (AC && AC.state === 'suspended') AC.resume();
  if (S.itog) return; const [x, y] = vMir(e.clientX, e.clientY), d = domPod(x, y);
  if (vybran.size && d && !vybran.has(d.id)) { otpravit(vybran, d); vybran.clear(); return; }
  vybran.clear();
  if (d && d.vlad === 1) { drag = { ist: new Set([d.id]), x, y, cel: null, id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} zvuk('vzyal', 660, 880, 0.05, 0.08); }
});
cv.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return; const [x, y] = vMir(e.clientX, e.clientY); drag.x = x; drag.y = y;
  const d = domPod(x, y);
  if (d && d.vlad === 1 && !drag.ist.has(d.id)) { drag.ist.add(d.id); zvuk('vzyal', 660, 880, 0.05, 0.08); }
  drag.cel = d && !(drag.ist.size === 1 && drag.ist.has(d.id)) ? d : null;
});
const otpustil = e => {
  if (!drag || e.pointerId !== drag.id) return; const g = drag; drag = null;
  for (const id of [...g.ist]) if (S.doma[id].vlad !== 1) g.ist.delete(id);
  if (e.type === 'pointercancel' || S.itog) return;
  if (g.cel) otpravit(g.ist, g.cel);
  else { const [x, y] = vMir(e.clientX, e.clientY), d = domPod(x, y); if (d && g.ist.has(d.id)) for (const id of g.ist) vybran.add(id); } // коснулся и отпустил: дом выбран, следующее касание — цель
};
cv.addEventListener('pointerup', otpustil); cv.addEventListener('pointercancel', otpustil);
$('zanovo').addEventListener('click', () => { if (!S.itog && S.t > 5) { seriya = 0; localStorage.setItem('bashni_seriya', 0); } novaya(); });
$('esche').addEventListener('click', novaya);

// ---------- кадр
let proshl = performance.now(), botIgrok = 1, chas = 0;
function kadr(now) {
  requestAnimationFrame(kadr);
  const dt = Math.min(0.05, (now - proshl) / 1000); proshl = now; chas += dt;
  const shagov = +(Q.get('skorost') || 1);
  for (let i = 0; i < shagov; i++) {
    if (Q.get('bot') && !S.itog) { botIgrok -= dt; if (botIgrok <= 0) { botIgrok = 1.5; botHod(S, D, 1, 0); } }
    shag(S, D, dt); sobytiya();
  }
  if (konecT > 0) { konecT -= dt; if (konecT <= 0) pokazatKonec(); }
  if (S.poslano && $('podskazka').textContent && !podskazkaT) { $('podskazka').textContent = 'Захвати красную кружку наверху'; podskazkaT = chas + 7; }
  if (podskazkaT && chas > podskazkaT) $('podskazka').style.opacity = 0;

  tryaska = Math.max(0, tryaska - dt * 1.6); tx = (Math.random() - 0.5) * tryaska * 0.5; ty = (Math.random() - 0.5) * tryaska * 0.5;
  cam.position.x = tx; cam.position.y = CY + ty; stol.position.set(0, CY, 0); lampa.position.set(tx, CY + ty, 0); svet.position.set(0, CY + 0.5, 0);
  lampa.material.opacity = 0.96 + 0.04 * Math.sin(chas * 2.3) * Math.sin(chas * 0.7);

  const cel = drag && drag.cel;
  S.doma.forEach((d, i) => {
    const v = vid[i], n = Math.floor(d.n + 1e-6);
    const imya = d.vlad === 0 ? d.tip + '_nichya' : (d.tip === 'hq' && (d.udar > 0 || S.itog && S.itog !== d.vlad) ? 'hq_tresk' : d.tip) + '_' + CVET[d.vlad];
    if (v.kadr !== imya) { v.kadr = imya; v.m.material.map = T.dom[imya]; }
    v.tolchok = Math.max(0, v.tolchok - dt * 1.8);
    const r = (d.tip === 'hq' ? 2.45 : 2.0), dyh = 1 + Math.sin(chas * 1.7 + i * 1.3) * 0.012 * (d.vlad ? 1 : 0);
    const p = 1 + Math.sin(v.tolchok * 22) * v.tolchok * 0.5;
    v.m.scale.set(r * p, r * dyh * (2 - p), 1); v.m.position.set(d.x, d.y + (d.tip === 'katushka' ? 0.42 : 0.3) + r * (dyh * (2 - p) - 1) / 2, -d.y * 0.01);
    v.ten.scale.set(r * 0.95, r * 0.5, 1); v.ten.position.set(d.x, d.y - 0.42, 0);
    const vzyat = drag ? drag.ist.has(d.id) && d !== cel : vybran.has(d.id), naCel = cel === d;
    v.kolco.material.opacity = vzyat || naCel ? 0.9 : 0; v.kolco.material.color.setHex(naCel ? (d.vlad === 1 ? 0x9dc0ff : 0xffe08a) : 0xffffff);
    const kr = (naCel ? 2.3 : 2.0) + Math.sin(chas * 7) * 0.07; v.kolco.scale.set(kr, kr * 0.55, 1); v.kolco.position.set(d.x, d.y - 0.35, 0);
    if (v.chislo !== n || v.vlad !== d.vlad) { v.chislo = n; v.vlad = d.vlad; v.metka.textContent = n; v.metka.className = 'metka v' + d.vlad; }
    const [px, py] = vPx(d.x, d.y - (d.tip === 'hq' ? 0.95 : 0.78)); v.metka.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) scale(${(1 + v.tolchok * 0.9).toFixed(3)})`;
  });

  // воины
  const zhivye = new Set();
  for (const w of S.voiny) {
    zhivye.add(w.id); let m = voinVid.get(w.id);
    if (!m) { m = zapas.pop() || list(T.voin[1][0], 5); m.visible = true; voinVid.set(w.id, m); }
    const k = Math.floor(chas * 13 + w.id * 3) % 8; m.material.map = T.voin[w.vlad][k];
    m.position.set(w.x, w.y + 0.3, -w.y * 0.01 + 0.002); m.scale.set((w.dx > 0 ? -1 : 1) * 1.05, 1.05, 1);
  }
  for (const [id, m] of voinVid) if (!zhivye.has(id)) { m.visible = false; zapas.push(m); voinVid.delete(id); }

  // нитка от пальца, выстрелы, кольца
  let ni = 0;
  if (!S.poslano && !seriya && !drag && !Q.get('bot')) { // показ жеста до первого посыла: нитка тянется от кружки к ближней корзине
    const a = S.doma[0], b = S.doma.filter(d => d.tip === 'korzina').sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0], f = Math.min(1, (chas % 1.8) / 1.1), e = f * f * (3 - 2 * f);
    const x = a.x + (b.x - a.x) * e, y = a.y + (b.y - a.y) * e; nit(ni++, a.x, a.y, x, y, 0xfff3d6, 0.11, 0.8); palec.visible = true; palec.position.set(x, y, 0); palec.scale.set(0.9, 0.9, 1);
  } else palec.visible = false;
  if (drag) for (const id of drag.ist) { const d = S.doma[id]; if (d === cel) continue; const kx = cel ? cel.x : drag.x, ky = cel ? cel.y : drag.y; nit(ni++, d.x, d.y, kx, ky, cel ? 0xffe08a : 0xfff3d6, 0.11, 0.85); }
  vspyshki = vspyshki.filter(f => (f.t -= dt) > 0); for (const f of vspyshki) nit(ni++, f.x0, f.y0, f.x1, f.y1, 0xfff6c8, 0.05, f.t / 0.14);
  for (; ni < nitki.length; ni++) nitki[ni].visible = false;
  for (const k of kolca) { if (k.t > 0) { k.t -= dt * 2; const a = 1 - Math.max(0, k.t), s = 1.2 + a * k.r; k.m.scale.set(s, s * 0.55, 1); k.m.material.opacity = Math.max(0, k.t) * 0.9; k.m.visible = true; } else k.m.visible = false; }

  const a = sila(S, 1), b = sila(S, 2); $('dolya').style.width = (a + b ? a / (a + b) * 100 : 50).toFixed(1) + '%';
  renderer.render(scene, cam);
}
novaya();
fetch('../version.txt').then(r => r.ok ? r.text() : '').then(t => { $('ver').textContent = 'Башни · ' + (t.trim().slice(0, 7) || 'проба'); }).catch(() => { $('ver').textContent = 'Башни · проба'; });
requestAnimationFrame(kadr);
