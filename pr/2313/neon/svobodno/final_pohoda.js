// final_pohoda.js — финал похода (АРИЗ design/neon_dom/ariz_final_pohoda_2212.md). Весь путь игрока в одном кадре: пять рукавов
// вспыхивают бой за боем, наматываются на дыру, дыра опускается к игроку и проходит сквозь экран. За ней — «Ты прошёл поход» и дело с именем.
// Числа — neon.json → sozv.final_pohod. Холст свой, поверх меню; кончился — убрал себя. Правил игры не меняет.
import { dyra, DK } from './nebo_dyra.js?b=6992678';
import { tumannost, zvezdy, galaktika, mesto, pyatno, rnd, CVS } from './nebo_igroka.js?b=6992678';
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, gl = t => (t = lim(t, 0, 1), t * t * (3 - 2 * t)), mezh = (t, a, b) => gl((t - a) / (b - a));
const tyazh = t => { const s = 1 - Math.pow(1 - t, 1.55); return s * s * s * (s * (6 * s - 15) + 10); }; // тяжёлый разгон, долгая посадка
export function moment(F) { const V = F.vhod_s + 5 * F.rukav_s + 0.15; return { V, sk: V + F.zakrutka_s, son: V + F.zakrutka_s + 0.1, kon: V + F.zakrutka_s + 0.1 + F.vyhod_s }; } // чистая функция: когда что начинается
export const skolko = (i, t, F) => t > F.vhod_s + Math.floor(i / 16) * F.rukav_s + ((i % 16) / 15) * F.rukav_s * 0.85; // горит ли бой i в секунду t

// o: { F, boi: [{ sek, zv, strazh, gl }], ruk: [{ imya, pod }], tx: { t1, t2, schet, put, propusk, glav, glavPod, dom }, nota(ступень, s, g), igrat(), domoj(), vidno() }
export function pokazat(o) {
  const { F, boi, ruk, tx } = o, M = moment(F), dok = document, okno = dok.createElement('div'); okno.id = 'finpoh'; okno.setAttribute('role', 'dialog'); okno.setAttribute('aria-label', `${tx.t1} ${tx.t2}`);
  okno.innerHTML = `<canvas></canvas><button class="fpp">${tx.propusk}</button><div class="fps"><h1>${tx.t1}<b>${tx.t2}</b></h1><p>${tx.schet}</p></div><div class="fpk"><button class="fpg">${tx.glav}<small>${tx.glavPod}</small></button><button class="fpd">${tx.dom}</button></div>`;
  dok.body.appendChild(okno); const $ = s => okno.querySelector(s), cv = $('canvas'), X = cv.getContext('2d');
  let W, H, D, zv1, zv2, t = 0, p0 = 0, gor = -1, vsp = [], raf = 0, konec = false, pov = 0.5, skazal = false, gotov = 0; const h = { t: 0, moya: 0, yark: 1, x: 0, y: 0, r: 40 }, G = galaktika(), G2 = galaktika();
  const razmer = () => { D = Math.min(F.dpr, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; X.setTransform(D, 0, 0, D, 0, 0); zv1 = zvezdy(W, H, 170, 0.75, 5, 0.75); zv2 = zvezdy(W, H, 26, 1.5, 9, 0.9); }; razmer(); addEventListener('resize', razmer);
  const txt = (s, x, y, r, a, c, sh, v) => { if (a < 0.01 || !s) return; X.globalAlpha = Math.min(1, a); X.font = `${v} ${r}px ${sh}, system-ui, sans-serif`; const w = X.measureText(s).width; if (w > W - 40) X.font = `${v} ${r * (W - 40) / w}px ${sh}, system-ui, sans-serif`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = c; X.fillText(s, x, y); X.globalAlpha = 1; };
  const svet = (x, y, r, c, a) => { X.globalCompositeOperation = 'lighter'; X.globalAlpha = Math.min(1, a); X.drawImage(pyatno(c), x - r, y - r, r * 2, r * 2); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; };
  const Yg = () => H * 0.41, Yd = () => H * F.dyra_y, Rd = F.dyra_r, tochka = (i, cx, cy, R, s) => { const [u, v] = mesto(i), a = Math.sin(pov), c = Math.cos(pov); return [cx + (u * c - v * a) * R, cy + (u * a + v * c) * R * s]; };
  const fon = () => { X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1; X.drawImage(tumannost(4), -W * 0.1, -H * 0.1, W * 1.2, H * 1.2); const k = mezh(t, M.son, M.son + 1.2); if (k > 0) { X.globalAlpha = k; X.drawImage(tumannost(5), -W * 0.1, -H * 0.1, W * 1.2, H * 1.2); } X.globalAlpha = 1; X.drawImage(zv1, 0, 0, W, H); X.drawImage(zv2, 0, 0, W, H); };
  const vspyshki = (dt, cx, cy, R, s) => { for (const v of vsp) { v.t += dt; const u = v.t / v.T; if (u >= 1) continue; const [x, y] = tochka(v.i, cx, cy, R, s); svet(x, y, v.r * (0.35 + 0.65 * (1 - Math.pow(1 - u, 3))), v.c, Math.pow(1 - u, 1.7)); if (v.gl) svet(x, y, v.r * 0.5, '#ffffff', Math.pow(1 - u, 1.7)); } vsp = vsp.filter(v => v.t < v.T); };
  function risDyru() { // малая дыра — по точкам, большая — чистым градиентом: растянутая картинка рассыпалась на точки
    const R = h.r * DK, k = gl((h.r - 70) / 90); svet(h.x, h.y, Math.min(R, H) * 1.1, '#ff9d4a', 0.25 * h.yark);
    if (k < 1) { X.globalAlpha = 1 - k; X.drawImage(dyra(h, h.r > 60 ? 512 : 384), h.x - R, h.y - R, R * 2, R * 2); X.globalAlpha = 1; } if (k <= 0) return;
    X.save(); X.globalAlpha = k; X.fillStyle = '#020107'; X.beginPath(); X.arc(h.x, h.y, h.r, 0, 7); X.fill(); const g = X.createRadialGradient(h.x, h.y, h.r * 0.93, h.x, h.y, h.r * 1.75);
    for (const [q, c] of [[0, '#ff9a3c00'], [0.05, '#ffb35c55'], [0.085, '#fff6e2'], [0.115, '#ffdf9a'], [0.2, '#ff9d4a99'], [0.3, '#ffb35c66'], [0.36, '#7fd8ff55'], [0.6, '#25a0ff22'], [1, '#25a0ff00']]) g.addColorStop(q, c); X.globalCompositeOperation = 'lighter'; X.fillStyle = g; X.beginPath(); X.arc(h.x, h.y, h.r * 1.75, 0, 7); X.fill(); X.restore(); }
  function luchi(l) { // внутри дыры видно, как летишь сквозь неё
    if (l < 0.01) return; X.save(); X.beginPath(); X.arc(h.x, h.y, h.r * 0.95, 0, 7); X.clip(); X.globalCompositeOperation = 'lighter'; const r = rnd(3), tt = t - M.V, y0 = mix(h.y, H * 0.46, gl((h.r - 200) / 500)), s = Math.min(h.r * 0.9, 420);
    X.globalAlpha = 0.42 * l; X.drawImage(pyatno('#4fa8ff'), h.x - s, y0 - s, s * 2, s * 2); X.globalAlpha = 0.7 * l; X.drawImage(pyatno('#e8f6ff'), h.x - s * 0.16, y0 - s * 0.16, s * 0.32, s * 0.32); X.lineCap = 'round';
    for (let n = 0; n < F.luchej; n++) { const a = r() * 6.283, v = 90 + r() * 420, d = 14 + (v * tt + r() * 620) % (H * 0.72), L = 3 + d * 0.2, c = Math.cos(a), q = Math.sin(a); X.globalAlpha = l * lim(d / 130, 0, 1) * (0.35 + 0.6 * r()); X.strokeStyle = r() < 0.6 ? '#bfeaff' : '#ffdcae'; X.lineWidth = 0.6 + d / 300; X.beginPath(); X.moveTo(h.x + c * d, y0 + q * d); X.lineTo(h.x + c * (d + L), y0 + q * (d + L)); X.stroke(); } X.restore(); X.globalAlpha = 1; }
  function kadr(dt) {
    t += dt; h.t += dt; pov += dt * 0.09; const R = W * 0.46, gy = Yg();
    while (gor < 79 && skolko(gor + 1, t, F)) { const i = ++gor, b = boi[i]; G2.zazhech(i, b.zv || 1, 0.82); const yar = b.strazh || b.gl; vsp.push({ i, t: 0, T: yar ? 0.9 : 0.45, r: b.strazh ? 95 : b.gl ? 80 : 30, c: b.gl ? '#ff5c9b' : CVS[b.sek], gl: b.gl }); if (i % 2 === 0 || b.strazh) o.nota(Math.floor(i / 5) + (b.strazh ? 2 : 0), b.strazh ? 0.7 : 0.22, b.strazh ? 0.14 : 0.05); }
    fon();
    if (t < M.sk) { const p = tyazh(lim(t / F.vhod_s, 0, 1)), vit = Math.pow(lim((t - M.V - 0.75) / (F.zakrutka_s * 0.57 + 0.75), 0, 1), 1.4), vs = 1 + 0.3 * mezh(t, M.V - 0.1, M.V + 0.35) * (1 - mezh(t, M.V + 0.5, M.V + 1.4)), cy = mix(H * 0.9, gy, p), rr = mix(W * 0.8, R, p) * (1 + 0.05 * lim((t - F.vhod_s) / 6, 0, 1)), szh = mix(0.27, 1, p);
      G2.ris(X, W / 2, cy, rr, szh, pov, mix(0.6, 1, p) * vs * (1 - mezh(vit, 0.85, 1)), vit); vspyshki(dt, W / 2, cy, rr, szh);
      const s = lim((t - M.V - 0.8) / (F.zakrutka_s - 0.8), 0, 1); h.x = W / 2; h.r = mix(50, 9, p) * Math.pow(H * 1.55 / 9, Math.pow(s, 1.12)); h.y = mix(mix(H * 0.25, gy, p), Yd(), gl(s * 1.35)); h.yark = 0.85 + 0.5 * vit + 0.4 * (vs - 1); h.moya = 0.6 * mezh(s, 0.3, 0.9); risDyru(); if (h.r > 60) luchi(gl((h.r - 60) / 240));
      const n = Math.floor((t - F.vhod_s) / F.rukav_s), q = (t - F.vhod_s) / F.rukav_s - n, ty = gy + R + 62; if (t >= F.vhod_s && n < 5) { const a = mezh(q, 0, 0.14) * (1 - mezh(q, 0.9, 1)); txt(ruk[n].imya, W / 2, ty + 8 * (1 - gl(q * 5)), 34, a, CVS[n], 'Unbounded', 800); txt(ruk[n].pod, W / 2, ty + 38, 17, a, '#fff', 'Inter', 500); }
      txt(tx.put, W / 2, ty + 10, 30, mezh(t, M.V - 0.05, M.V + 0.2) * (1 - mezh(t, M.V + 1.15, M.V + 1.6)), '#fff3d8', 'Unbounded', 800);
    } else { const s = tyazh(lim((t - M.son) / F.vyhod_s, 0, 1)); h.r = H * 1.55 * Math.pow(Rd / (H * 1.55), s); h.x = W / 2; h.y = Yd(); h.moya = mix(0.6, 1, s); h.yark = 1.35 - 0.35 * s; G.ris(X, W / 2, H * 0.9, W * 0.8 * (1 + 1.2 * (1 - s)), 0.27, pov, 1.25); risDyru(); luchi(1 - mezh(t, M.son + 0.5, M.son + 1.25));
      if (!skazal && t > M.son + 0.75) { skazal = true; okno.classList.add('slova'); o.nota(-7, 1.6, 0.2); o.vidno && o.vidno(); } if (t > M.kon) okno.classList.add('gotov'); }
  }
  const cikl = z => { if (konec) return; raf = requestAnimationFrame(cikl); if (dok.hidden) { p0 = z; return; } const dt = (z - p0) / 1000; if (okno.classList.contains('gotov') && dt < F.pokoj_ms / 1000) return; p0 = z; kadr(Math.min(0.05, Math.max(0, dt))); }; // после финала — редкие кадры: телефон не греется
  // небо готовится частями под тёмной шторкой: разом оно задержало бы первый кадр
  const gotovit = () => { if (konec) return; const n = Math.min(80, gotov + 10); for (let i = gotov; i < n; i++) { G.zazhech(i, boi[i].zv || 1); if (i < 79) G2.zazhech(i, 1, 0.16); } gotov = n; if (n < 80) { setTimeout(gotovit, 0); return; } tumannost(4); tumannost(5); dyra(h, 384); requestAnimationFrame(z => { p0 = z; okno.classList.add('est'); o.nota(-5, 2.4, 0.16); cikl(z); }); };
  const ubrat = f => { if (konec) return; konec = true; cancelAnimationFrame(raf); removeEventListener('resize', razmer); okno.classList.remove('est'); if (!skazal) o.vidno && o.vidno(); setTimeout(() => okno.remove(), 300); f && f(); };
  $('.fpp').addEventListener('click', () => { t = Math.max(t, M.son + 0.7); gor = 79; }); $('.fpg').addEventListener('click', () => ubrat(o.igrat)); $('.fpd').addEventListener('click', () => ubrat(o.domoj)); setTimeout(gotovit, 30);
  return { okno, t: () => t, ubrat, pryg: s => { t = s; } };
}
;(globalThis.__sb || (globalThis.__sb = {}))['6992678'] = 1;
