// Край чужой планеты: неровные лучи, как корона звезды, говорят «чужое» и без цвета (svob.vid.chuzhoj_kraj, 23.12, АРИЗ design/neon_svobodno/ariz_kraj_chuzhogo_2312.md).
// Гладкий край — моё и ничьё. Тело планеты под лучами то же, что у своей (main.js → Tsoma): те же волны по углу, та же тень под числом. Нет ключа — край у всех один.
const TELO = [[0, 125], [0.3, 85], [0.6, 90], [0.83, 215], [0.94, 255], [1, 255]]; // место по радиусу, серый: тёмная середина под числом, светлая оболочка
// длина каждого луча в долях радиуса: ровный ряд читался шестерёнкой, поэтому шаг, длина и наклон разные, но всегда одни и те же для номера k
export function luchi(K, raz, k) {
  const [n, shir, dl, cherez, melkie] = K[raz], sl = q => { const x = Math.sin(q * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  return Array.from({ length: n }, (_, i) => { const m = i % cherez ? melkie : 1; return { t: (i + (sl(i) - 0.5) * K.sluch[0]) / n * 6.2832, b: shir / n * 3.1416 * (m < 1 ? 0.75 : 1.25), dl: dl * m * (1 - K.sluch[1] * sl(i + 31)), nak: (sl(i + 67) - 0.5) * K.sluch[2] }; });
}
export function sozdat(holst, K) { // K — svob.vid.chuzhoj_kraj; листы рисуются один раз при запуске
  if (!K) return null;
  const list = (raz, k) => holst(256, 256, (g, w) => {
    const c = w / 2, R = (w / 2 - 14) / K.krupnee, f = t => R * (1 + 0.035 * Math.sin(3 * t + k * 2.1) + 0.02 * Math.sin(5 * t + k * 1.3)), T = (t, m) => g.lineTo(c + Math.cos(t) * f(t) * m, c + Math.sin(t) * f(t) * m), dl = K[raz][2];
    const s = g.createRadialGradient(c, c, R, c, c, R * (1 + dl)); s.addColorStop(0, '#fff'); s.addColorStop(1, `rgba(255,255,255,${K.konchik})`); g.shadowColor = '#fff'; g.shadowBlur = 6; g.fillStyle = s;
    // луч света: у корня широкий, к концу сходится иглой; зубец с выгнутыми боками читался деталью машины
    for (const l of luchi(K, raz, k)) { const sr = 0.95 + (0.05 + l.dl) * 0.5, na = l.nak * 0.5; g.beginPath(); T(l.t - l.b, 0.95); T(l.t - l.b * 0.35 + na, sr); T(l.t + l.nak, 1 + l.dl); T(l.t + l.b * 0.35 + na, sr); T(l.t + l.b, 0.95); g.fill(); }
    const q = g.createRadialGradient(c, c, 0, c, c, R * 1.08); for (const [o, a] of TELO) q.addColorStop(o, `rgba(${a},${a},${a},${o < 0.8 ? 0.96 : 1})`); g.shadowBlur = 12; g.fillStyle = q; g.beginPath(); for (let i = 0; i <= 240; i++) T(i / 240 * 6.2832, 1); g.fill();
  });
  const L = Object.fromEntries(['yadro', 'krupno', 'melko'].map(raz => [raz, [0, 1, 2].map(k => list(raz, k))]));
  // лист для планеты или null, если край обычный; melko — крошечные планеты «Попкорна» (не Ядро); на Ядре лучей больше: на малой планете частые лучи слипались в бахрому
  return { krupnee: K.krupnee, svoj: t => Object.values(L).some(l => l.includes(t)) /* живое тело с лучами — для сторожа вида дуэли */, list: (d, popkorn) => d.vlad === 2 ? L[d.tip === 'hq' ? 'yadro' : popkorn ? 'melko' : 'krupno'][d.id % 3] : null };
}
