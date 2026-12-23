// dom_karta.js — одна сеть вместо двух карт (дом «Сеть»; АРИЗ design/neon_dom/ariz_odin_mir_2312.md; числа neon.json → dom_set.kam).
// Дом — камера у моего узла, «Вся сеть» — та же камера отъехала, выбранный бой — она подлетела к его клетке. Здесь только камера, палец и карточка боя; рисует сеть dom_vetvi.js.
// Тянуть — двигать, два пальца — отъехать и приблизить, коснуться клетки — открыть её бой: сыграть снова можно любой взятый.
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, gl = t => (t = lim(t), t * t * (3 - 2 * t)), PI2 = Math.PI * 2;
const dl = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// Насколько повернуть, чтобы точка b встала над точкой a
export const ugol = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
export function sozdat({ N, TX, igrat, zvuk }) {
  let bl = 1, oV = 0, ya = 0, W = 0, H = 0, Y = null, kl = [], kraj = [0, 0, 0, 0], cel = null, dom_ = null, krug = 0, o = 0, oC = 0, vyb = 0, vs = 0, vk = null, sdv = [0, 0], sdvC = [0, 0], dano = null, el = null, kadr_ = null;
  // Дом: мой узел внизу, цель (следующий бой) над ним и чуть в стороне
  const kDom = c => { const a = kl[ya]; return { f: H, naklon: 0, x: a[0], y: a[1], z: a[2], krug: ugol(a, c) - N.naklon_puti, cy: Y.ya, dist: Math.max(N.doma, H * dl(a, c) / ((Y.ya - Y.v) * N.vysota_vraga) + c[2] - a[2]), rasf: 16 }; };
  const kVsja = () => { const a = kraj[1] - kraj[0] + N.polya, b = kraj[3] - kraj[2] + N.polya, w = Math.min(a, b), h = Math.max(a, b); return { x: (kraj[0] + kraj[1]) / 2, y: (kraj[2] + kraj[3]) / 2, z: 0, krug: 0, cy: H * 0.47, dist: Math.max(0.9, H * Math.max(w / W, h / (H * N.vysota_vsej))), rasf: 14 }; };
  // Отъезжая, камера ставит сеть длинной стороной вдоль экрана, поворачивая в ближнюю сторону. Иначе она ложится поперёк, прижата к краям, а сверху и снизу пусто
  const vstoya = k => { const b = kraj[1] - kraj[0] > kraj[3] - kraj[2] ? Math.PI / 2 : 0; return Math.round((k - b) / Math.PI) * Math.PI + b; };
  // Между домом и всей сетью: даль растёт ровно на глаз, а середина идёт вслед за далью, поэтому каждая клетка едет по экрану прямо. Раньше сначала приближалось чужое место, а мой узел въезжал сбоку
  const mezhdu = (a, b, u) => { const m = { f: H, naklon: 0, krug: mix(a.krug, vstoya(a.krug), u), dist: Math.exp(mix(Math.log(a.dist), Math.log(b.dist), u)) }, r = b.dist - a.dist, w = Math.abs(r) < 0.05 * a.dist ? u : (m.dist - a.dist) / r; for (const q of ['x', 'y', 'z', 'cy', 'rasf']) m[q] = mix(a[q], b[q], w); return m; };
  function kamera(dt) {
    const h = 1 - Math.exp(-7 * dt), cl = kDom(cel); if (!dom_) dom_ = { ...cl }; else { let q = (cl.krug - dom_.krug) % PI2; if (q > Math.PI) q -= PI2; if (q < -Math.PI) q += PI2; for (const k of ['x', 'y', 'z', 'cy', 'dist', 'rasf']) dom_[k] += (cl[k] - dom_[k]) * h; dom_.krug += q * h; }
    { const w = N.otjezd_w, d = Math.min(dt, 0.05); if (dt > 1) { o = oC; oV = 0; } else { oV += ((oC - o) * w * w - 2 * w * oV) * d; o += oV * d; } } /* пружина без качки: отъезд плавно трогается и плавно встаёт */ vs += ((vyb ? 1 : 0) - vs) * h; if (Math.abs(oC - o) < 0.002 && Math.abs(oV) < 0.01) { o = oC; oV = 0; } if (vyb && vk) for (let i = 0; i < 3; i++) vk[i] += (kl[vyb][i] - vk[i]) * h * 1.2; for (const i of [0, 1]) sdv[i] += (sdvC[i] - sdv[i]) * Math.min(1, h * 3);
    const u = lim(o), v = gl(vs), b = kVsja(), m = mezhdu(dom_, b, u); m.x += sdv[0]; m.y += sdv[1]; let sila = 1 - u, cx = mix(m.x, cel[0], 0.4), cy = mix(m.y, cel[1], 0.4), r = m.dist * 0.62;
    if (v > 0 && vk) { m.x = mix(m.x, vk[0], v); m.y = mix(m.y, vk[1], v); m.z = mix(m.z, vk[2], v); m.dist = Math.exp(mix(Math.log(m.dist), Math.log(N.blizko), v)); m.cy = mix(m.cy, H * 0.4, v); cx = mix(cx, vk[0], v); cy = mix(cy, vk[1], v); r = mix(r, N.blizko * 0.5, v); sila = Math.max(sila * (1 - v), v); }
    m.luzha = [cx, cy, r, sila]; kadr_ = m; const lD = Math.log(b.dist), lB = Math.log(dom_.dist); bl = Math.max(v, lD > lB + 0.02 ? lim((lD - Math.log(m.dist)) / (lD - lB)) : 1 - u); return m;
  }
  // Та же камера в любой точке отъезда, без сдвига пальцем и без открытой клетки
  const doroga = u => mezhdu(kDom(cel), kVsja(), u);
  // ── Карточка боя ── настоящие кнопки: их видят и палец, и экранный диктор
  function kartochka() {
    if (!el) { el = document.createElement('div'); el.className = 'setkart'; el.innerHTML = '<b></b><i></i><button data-s="-1">‹</button><button class="ig"></button><button data-s="1">›</button><small></small>'; for (const b of el.querySelectorAll('button')) b.type = 'button'; const [l, ig, p] = el.querySelectorAll('button'); l.setAttribute('aria-label', TX('pred_boj')); p.setAttribute('aria-label', TX('sled_boj')); l.onclick = () => shag(-1); p.onclick = () => shag(1); ig.onclick = () => { const k = dano.boi[vyb - 1]; zakryt(); igrat(k); }; }
    if (!vyb) { el.classList.remove('est'); return; } const k = dano.boi[vyb - 1], q = dano.pro(k), [l, ig, p] = el.querySelectorAll('button'); el.querySelector('b').textContent = q.imya; el.querySelector('i').textContent = q.pod; ig.textContent = dano.igrat; ig.setAttribute('aria-label', dano.igrat || 'play'); el.querySelector('small').textContent = `${vyb} / ${dano.vsego}`; l.disabled = vyb < 2; p.disabled = vyb >= dano.boi.length; el.classList.add('est');
  }
  const vybrat = i => { vk = vk && vs > 0.02 ? vk : [...kl[i]]; vyb = i; kartochka(); zvuk(); }, shag = d => { const i = vyb + d; if (i > 0 && i <= dano.boi.length) vybrat(i); };
  const otkryt = () => { oC = 1; document.body.classList.add('setkarta'); }, domoj = () => { oC = 0; vyb = 0; sdvC = [0, 0]; kartochka(); document.body.classList.remove('setkarta'); }, zakryt = () => { domoj(); o = 0; oV = 0; vs = 0; sdv = [0, 0]; };
  // ── Палец ──
  const P = new Map(); let put = 0, d0 = 0, o0 = 0;
  const nazhal = (id, x, y) => { P.set(id, [x, y]); if (P.size === 1) put = 0; else { const [a, b] = [...P.values()]; d0 = Math.max(20, dl(a, b)); o0 = oC; put = 99; } };
  function tyanul(id, x, y) { const q = P.get(id); if (!q) return; const dx = x - q[0], dy = y - q[1]; P.set(id, [x, y]); put += Math.hypot(dx, dy); if (P.size > 1) { const [a, b] = [...P.values()], g = dl(a, b); if (vyb && g < d0 * 0.8) { vyb = 0; kartochka(); } if (!vyb) { oC = lim(o0 - Math.log(g / d0) / N.shchipok); if (oC > 0.15) document.body.classList.add('setkarta'); } return; }
    if (put < 10 || vyb || oC < 0.15) return; const m = kadr_, k = m.dist / m.f, X = -dx * k, Z = dy * k, c = Math.cos(m.krug), s = Math.sin(m.krug), b = [m.x - sdv[0], m.y - sdv[1]]; sdvC = [lim(b[0] + sdvC[0] + X * c + Z * s, kraj[0], kraj[1]) - b[0], lim(b[1] + sdvC[1] - X * s + Z * c, kraj[2], kraj[3]) - b[1]]; sdv = [...sdvC]; }
  // Отпустил. Ответ — true, если касание взяла карта
  function pustil(id, x, y, ekran, otmena) { const byl = P.delete(id); if (P.size) return true; if (put >= 10 || !byl || otmena) { if (put > 90 && !vyb) oC < 0.35 ? domoj() : otkryt(); return put >= 10; } if (oC < 0.15) return false; let l = 0, b = N.palec; for (let i = 1; i < kl.length; i++) { const e = ekran(kl[i]), g = Math.hypot(e[0] - x, e[1] - y); if (g < b) { b = g; l = i; } } if (l) vybrat(l); else if (vyb) { vyb = 0; kartochka(); } return true; }
  return { kamera, put: doroga, otkryt, domoj, zakryt, vybrat, nazhal, tyanul, pustil, razmer(w, h, y) { if (w !== W || h !== H) dom_ = null; W = w; H = h; Y = y; }, set(k, c, srazu, i) { kl = k; cel = c; ya = i; /* i — клетка, у которой на доме стою я */ const L = [...k, c]; kraj = [Math.min(...L.map(q => q[0])), Math.max(...L.map(q => q[0])), Math.min(...L.map(q => q[1])), Math.max(...L.map(q => q[1]))]; if (srazu) dom_ = null; }, dannye(d) { dano = d; }, element: () => (el || kartochka(), el), otkryta: () => oC > 0.15, vid: () => (1 - gl(o * 2.5)) * (1 - gl(vs * 1.6)), vsja: () => lim(o) * (1 - gl(vs)), vyb: () => vyb, ya: () => kl[ya], dom: () => kDom(cel), blizost: () => vs, bliz: () => bl, /* 1 — камера дома или у клетки, 0 — видна вся сеть */ idet: () => P.size > 0 || Math.hypot(sdvC[0] - sdv[0], sdvC[1] - sdv[1]) > 0.001 /* палец ведёт сеть или она ещё доезжает */ || o !== oC || Math.abs((vyb ? 1 : 0) - vs) > 0.01 || dom_ && Math.abs(kDom(cel).dist - dom_.dist) > 0.002 };
}
