// Карта-сеть на главном экране «Неона»: 30 систем — узлы одной сети, путь идёт снизу вверх к Сердцу галактики.
// Взятая система — твой голубой узел, нити между твоими узлами горят; нить к только что взятой вырастает на глазах.
// Чистая функция: возвращает строку SVG. Числа — neon.json (karta).
const sl = n => { let x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }; // ровный «случай» по номеру, одинаковый у всех
export function mesta(K, N) { const m = []; for (let i = 0; i < N; i++) { const t = N > 1 ? i / (N - 1) : 0;
  m.push({ x: K.shir / 2 + Math.sin(i * K.volna + K.faza) * K.razmah * (0.75 + 0.25 * Math.sin(i * 0.37)) + (sl(i) - 0.5) * K.drozh, y: K.vys - K.pole - t * (K.vys - 2 * K.pole) + (sl(i + 50) - 0.5) * K.drozh }); } return m; }
export function niti(K, M) { const E = []; for (let i = 0; i + 1 < M.length; i++) E.push([i, i + 1]); // главная нить и редкие поперечные: сеть, а не бусы
  for (let i = 0; i + 2 < M.length; i++) for (const d of [2, 3]) { const j = i + d; if (j < M.length && Math.hypot(M[i].x - M[j].x, M[i].y - M[j].y) < K.poperek) E.push([i, j]); } return E; }
const duga = (a, b, k) => { const mx = (a.x + b.x) / 2 - (b.y - a.y) * k, my = (a.y + b.y) / 2 + (b.x - a.x) * k; return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`; };
export function kartaSvg(K, spisok, trofei, st, nov = 0, liga = 5) {
  const N = spisok.length, M = mesta(K, N), moj = n => trofei.includes(n), sek = i => K.sektora[Math.min(K.sektora.length - 1, Math.floor(i / (N / K.sektora.length)))]; let t = '';
  for (let s = 0; s < K.fon; s++) { const a = { x: sl(s + 200) * K.shir, y: sl(s + 300) * K.vys }, f = sl(s + 400) * 6.283, L = K.fon_dlina * (0.5 + sl(s + 500)), b = { x: a.x + Math.cos(f) * L, y: a.y + Math.sin(f) * L }; t += `<path class="kf" d="${duga(a, b, (sl(s + 600) - 0.5) * 0.7)}" stroke="${sek(Math.floor((1 - a.y / K.vys) * N))}"/>`; }
  for (const [i, j] of niti(K, M)) { const svoya = moj(i + 1) && moj(j + 1), k = (sl(i * 31 + j) - 0.5) * K.izgib, d = duga(M[i], M[j], k), rost = svoya && (i + 1 === nov || j + 1 === nov) ? ' rost' : '';
    t += svoya ? `<path class="kn o${rost}" d="${d}" pathLength="1"/><path class="kn s${rost}" d="${d}" pathLength="1"/>` : `<path class="kn" d="${d}" stroke="${sek(j)}" opacity="${(moj(i + 1) || moj(j + 1) ? K.yarko_ryadom : K.yarko_chuzh)}"/>`; }
  for (let i = 0; i < N; i++) { const n = i + 1, p = M[i], b = n % liga === 0, r = K.r * (n === N ? 1.7 : b ? 1.3 : 1), kl = moj(n) ? ' moj' : n === st ? ' tut' : '';
    if (moj(n)) for (let u = 0; u < K.usiki; u++) { const f = u / K.usiki * 6.283 + sl(n * 7 + u) * 1.2, L = r + K.usik * (0.5 + sl(n * 3 + u)); t += `<path class="ku" d="${duga({ x: p.x + Math.cos(f) * r, y: p.y + Math.sin(f) * r }, { x: p.x + Math.cos(f) * L, y: p.y + Math.sin(f) * L }, 0.3)}"/>`; }
    t += `<g class="ku0${kl}${b ? ' boss' : ''}${n === nov ? ' nov' : ''}" data-n="${n}"><circle class="or" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(r * 2.1).toFixed(1)}" fill="${moj(n) ? K.moj : n === st ? K.vrag : sek(i)}"/><circle class="ya" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r.toFixed(1)}" fill="${moj(n) ? K.moj : n === st ? K.vrag : sek(i)}"/>` + (n === st || n === N ? `<text x="${p.x.toFixed(1)}" y="${(p.y + r * 0.7).toFixed(1)}" font-size="${(r * 1.9).toFixed(1)}" text-anchor="middle">${spisok[i].e}</text>` : '') + '</g>'; }
  return `<svg id="karta" viewBox="0 0 ${K.shir} ${K.vys}" width="${K.shir}" height="${K.vys}">${t}</svg>`; }
