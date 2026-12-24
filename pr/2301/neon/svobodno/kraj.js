// Край чужой планеты: неровные лучи, как корона звезды, говорят «чужое» и без цвета (svob.vid.chuzhoj_kraj, 23.12, АРИЗ design/neon_svobodno/ariz_kraj_chuzhogo_2312.md).
// Гладкий край — моё и ничьё. Тело планеты под лучами то же, что у своей (main.js → Tsoma): те же волны по углу, та же тень под числом. Нет ключа — край у всех один.
const TELO = [[0, 125], [0.3, 85], [0.6, 90], [0.83, 215], [0.94, 255], [1, 255]]; // место по радиусу, серый: тёмная середина под числом, светлая оболочка
// длина каждого луча в долях радиуса: ровный ряд читался шестерёнкой, поэтому шаг, длина и наклон разные, но всегда одни и те же для номера k
export function luchi(K, raz, k) {
  const [n, shir, dl] = K[raz], sl = q => { const x = Math.sin(q * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  return Array.from({ length: n }, (_, i) => ({ t: (i + (sl(i) - 0.5) * K.sluch[0]) / n * 6.2832, b: shir / n * 3.1416, dl: dl * (1 - K.sluch[1] * sl(i + 31)), nak: (sl(i + 67) - 0.5) * K.sluch[2] }));
}
export function sozdat(holst, K) { // K — svob.vid.chuzhoj_kraj; листы рисуются один раз при запуске
  if (!K) return null;
  const list = (raz, k) => holst(256, 256, (g, w) => {
    const c = w / 2, R = (w / 2 - 14) / K.krupnee, f = t => R * (1 + 0.035 * Math.sin(3 * t + k * 2.1) + 0.02 * Math.sin(5 * t + k * 1.3)), T = (t, m) => g.lineTo(c + Math.cos(t) * f(t) * m, c + Math.sin(t) * f(t) * m), dl = K[raz][2], ostr = K[raz][3];
    const s = g.createRadialGradient(c, c, R, c, c, R * (1 + dl)); s.addColorStop(0, '#fff'); s.addColorStop(1, `rgba(255,255,255,${K.konchik})`); g.shadowColor = '#fff'; g.shadowBlur = 8; g.fillStyle = s;
    for (const l of luchi(K, raz, k)) { g.beginPath(); for (let j = -10; j <= 10; j++) { const h = Math.pow(1 - Math.abs(j) / 10, ostr); T(l.t + l.b * j / 10 + l.nak * h, 0.96 + (0.04 + l.dl) * h); } g.fill(); }
    const q = g.createRadialGradient(c, c, 0, c, c, R * 1.08); for (const [o, a] of TELO) q.addColorStop(o, `rgba(${a},${a},${a},${o < 0.8 ? 0.96 : 1})`); g.shadowBlur = 12; g.fillStyle = q; g.beginPath(); for (let i = 0; i <= 240; i++) T(i / 240 * 6.2832, 1); g.fill();
  });
  const L = { krupno: [0, 1, 2].map(k => list('krupno', k)), melko: [0, 1, 2].map(k => list('melko', k)) };
  // лист для планеты или null, если край обычный; melko — крошечные планеты «Попкорна» (не Ядро): лучей меньше
  return { krupnee: K.krupnee, svoj: t => L.krupno.includes(t) || L.melko.includes(t) /* живое тело с лучами — для сторожа вида дуэли */, list: (d, popkorn) => d.vlad === 2 ? L[popkorn && d.tip !== 'hq' ? 'melko' : 'krupno'][d.id % 3] : null };
}
;(globalThis.__sb || (globalThis.__sb = {}))['3cd4cb6'] = 1;
