// nedelya.js — «Твоё поле»: взятые утренние миги складываются в поле, которого нет ни у кого (АРИЗ design/neon_svobodno/utro_2312/ariz_nedelya_2312.md).
// Каждый взятый миг отдаёт планету, которую было труднее всего отнять, и она встаёт там же, где стояла, с парой напротив. Числа — neon.json → svob.utro.nedelya. Экрана модуль не касается.
const r1 = x => Math.round(x * 10) / 10, dal = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// Место годится: не ближе blizko к планетам поля, к своей паре и к Ядрам, и внутри краёв
const godno = (p, P, V) => Math.abs(p[0]) <= V.kraj[0] && Math.abs(p[1]) <= V.kraj[1] && dal(p, [-p[0], -p[1]]) >= V.blizko && [...P.flatMap(q => [q, [-q[0], -q[1]]]), [0, -V.yadro_y], [0, V.yadro_y]].every(q => dal(p, q) >= V.blizko);
// Планета мига: чужая с самым большим запасом; занято место — следующая; все заняты — самая сильная сдвигается на ближайшее свободное. [x, y, вид, запас]
export function planeta(m, P, V) {
  const L = m.d.filter((d, i) => i > 1).sort((a, b) => (b[3] === 2) - (a[3] === 2) || b[4] - a[4]); if (!L.length) return null; const vid = d => [r1(d[0]), r1(d[1]), V.vidy.includes(d[2]) ? d[2] : V.vidy[0], Math.max(V.zapas[0], Math.min(V.zapas[1], Math.round(d[4] * V.dolya_zapasa)))];
  for (const d of L) if (godno(d, P, V)) return vid(d);
  for (let r = 0.3; r < 6; r += 0.3) for (let a = 0; a < 16; a++) { const q = [r1(L[0][0] + r * Math.cos(a * Math.PI / 8)), r1(L[0][1] + r * Math.sin(a * Math.PI / 8))]; if (godno(q, P, V)) return vid([...q, ...L[0].slice(2)]); }
  return null;
}
// Поле для игры в виде urovni.json: [x, y, вид, запас, зеркалить, владелец]. Первая пара уже занята: нижняя планета моя, верхняя чужая
export const pole = P => ({ doma: P.map((p, i) => { const q = p[1] > 0 ? [-p[0], -p[1]] : p; return [q[0], q[1], p[2], p[3], true, i ? 0 : 1]; }), sv: null });
// То же поле мигом (utro.js → postavit): кладётся в бой как есть, поворота нет
export const mig = (P, V) => ({ t: 0, k: [], p: [], z: [], d: [[0, -V.yadro_y, 'hq', 1, V.yadro, -1], [0, V.yadro_y, 'hq', 2, V.yadro, -1], ...pole(P).doma.flatMap(([x, y, vid, n, , vl]) => [[x, y, vid, vl, n, -1], [-x + 0, -y + 0, vid, vl && 2, n, -1]])] });
// Поле одной строкой: ею зовут друга, она сама себе ключ. Разбор строже записи: чужой строке не верим
export const kod = P => P.map(p => [Math.round(p[0] * 10), Math.round(p[1] * 10), p[2][5], p[3]].join('_')).join('.');
export function izKoda(s, V) {
  if (typeof s !== 'string' || s.length > 200) return null; const P = []; for (const q of s.split('.')) { const [x, y, v, n] = q.split('_'), tip = V.vidy.find(t => t[5] === v), p = [+x / 10, +y / 10, tip, +n]; if (!tip || !(p[3] >= V.zapas[0] && p[3] <= V.zapas[1]) || !godno(p, P, V)) return null; P.push(p); }
  return P.length === V.migov ? P : null;
}
