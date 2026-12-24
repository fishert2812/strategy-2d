// Карта с замыслом (АРИЗ design/neon_svobodno/karty_zamysel_2412/ariz_zamysel_2412.md). Собирается с конца: сначала ключ — место, откуда достают чужое Ядро, потом стена, открытая только на ключи, потом дорога к ним.
// Поле симметрично на пол-оборота: ключ K против чужого Ядра — это планета −K против моего. Дверь в моей стене и выпускает мои искры, и впускает чужие.
// m — мастер из karty.js. ch — числа из karty.json → zamysel.
const PI = Math.PI, YADRO = 5.6;
// Стена вокруг Ядра от борта до борта с проёмами. dveri — точки, на которые проёмы смотрят. Ставим у своего Ядра (yx, −5.6), у чужого она появится сама.
function stena(m, ch, dveri) { const R = m.mezh(...ch.stena_R), g = m.mezh(...ch.proem), n = Math.floor(2 * ch.stena_ugol / ch.shag);
  const ug = dveri.map(([x, y]) => Math.atan2(y + YADRO, x - m.yx)); let kusok = [];
  const polozhit = () => { if (kusok.length >= 2) for (const a of kusok) m.sv.kamni.push({ cx: m.yx, cy: -YADRO, R: Math.round(R * 100) / 100, f: Math.round(a * 1000) / 1000, w: 0, r: ch.stena_r }); kusok = []; };
  for (let i = 0; i <= n; i++) { const a = PI / 2 - ch.stena_ugol + i * ch.shag, x = m.yx + R * Math.cos(a); if (Math.abs(x) + ch.stena_r > 4.45 || ug.some(u => Math.abs(u - a) < g)) polozhit(); else kusok.push(a); } polozhit(); }
const planeta = (m, x, y, bogat, vid) => m.dom(x, y, vid || m.odin(bogat ? ['korobok', 'katushka'] : ['korzina']), m.cel(...(bogat ? m.G.daleko : m.G.blizko)), true);
// Каждый замысел ставит планеты и преграды и возвращает ключи: точки, откуда должно быть видно СВОЁ Ядро (для соперника это его места удара)
export const ZAMYSLY = {
  // Две двери: ближняя бедная и дальняя богатая
  dveri(m, ch) { const s = m.znak(), a = [s * m.mezh(2.4, 3.4), -m.mezh(2, 3.4)], b = [-s * m.mezh(2.9, 3.6), m.mezh(-0.6, 1.4)]; planeta(m, ...a, false); planeta(m, ...b, true); if (m.da(0.6)) planeta(m, -s * m.mezh(2.4, 3.3), -m.mezh(0.8, 2.4), false); stena(m, ch, [a, b]); },
  // Холм: середина видит оба Ядра, но её держит большой гарнизон; в обход идёт боковая дверь
  holm(m, ch) { const s = m.znak(), b = [s * m.mezh(2.6, 3.5), -m.mezh(0.6, 2.4)]; m.dom(0, 0, m.odin(['korobok', 'korzina']), m.cel(...ch.holm), false); planeta(m, ...b, m.da(0.5)); if (m.da(0.6)) planeta(m, -s * m.mezh(2.6, 3.4), -m.mezh(1.4, 2.6), true); stena(m, ch, [[0, 0], b]); },
  // Отскок: лоб закрыт, одна дверь прямая и дальняя, другая смотрит в зеркало
  otskok(m, ch) { const s = m.znak(), b = [-s * m.mezh(1.6, 3.2), -m.mezh(0.4, 2.2)], a = [s * m.mezh(0.6, 2.2), -m.mezh(0, 1.8)], w = ch.bort; planeta(m, ...a, true); planeta(m, ...b, false); planeta(m, s * m.mezh(2.6, 3.5), -m.mezh(2, 3.4), false); const o = [2 * s * w - a[0], a[1]]; /* отражение ключа в борту: дверь смотрит на него */ stena(m, ch, [o, b]); const t = (s * w - m.yx) / (o[0] - m.yx), y = -YADRO + t * (o[1] + YADRO); m.zerkalo(s, y - 1.1, y + 1.1); },
  // Мельница: стен у Ядер нет, через середину медленно кружит длинная балка. Она закрывает то один бок, то другой, и место удара меняется
  melnica(m, ch) { const D = ch.melnica, s = m.znak(), w = m.znak() * m.mezh(...D.hod), f = m.mezh(0, PI); m.kamen({ cx: 0, cy: 0, r: D.r }); for (const R of D.R) m.kamen({ cx: 0, cy: 0, R, f, w: Math.abs(w) < 0.01 ? 0.01 : w, r: D.r }); planeta(m, s * m.mezh(3.4, 3.6), -m.mezh(0, 0.9), m.da(0.6)); planeta(m, s * m.mezh(1.4, 3.2), -m.mezh(2.8, 3.8), false); if (m.da(0.7)) planeta(m, -s * m.mezh(2.4, 3.5), -m.mezh(2.2, 3.4), m.da(0.4)); },
  // Часы: стена у Ядра медленно кружит, двери в ней обходят планеты по очереди. Место удара меняется, и видно, куда дверь придёт
  chasy(m, ch) { const R = m.mezh(...ch.stena_R), D = ch.chasy, w = m.znak() * m.mezh(...D.hod), f0 = m.mezh(0, 2 * PI / D.dverej), n = Math.round(2 * PI / D.dverej / ch.shag); for (let d = 0; d < D.dverej; d++) for (let i = 0; i < n; i++) { const a = -PI / D.dverej + (i + 0.5) * 2 * PI / D.dverej / n; if (Math.abs(a) > D.proem) m.sv.kamni.push({ cx: m.yx, cy: -YADRO, R: Math.round(R * 100) / 100, f: Math.round((f0 + d * 2 * PI / D.dverej + a) * 1000) / 1000, w: Math.round(w * 1000) / 1000, r: ch.stena_r }); }
    const s = m.znak(); planeta(m, s * m.mezh(2.6, 3.5), -m.mezh(1.2, 2.6), false); planeta(m, -s * m.mezh(1.6, 3), -m.mezh(0, 1.6), true); m.dom(0, 0, 'korzina', m.cel(...m.G.daleko), false); /* середина закрывает прямую из Ядра в Ядро, когда двери встали друг против друга */ },
  // Тыл: дверь смотрит вбок, ключ лежит у чужого борта рядом с Ядром
  tyl(m, ch) { const s = m.znak(), a = [s * m.mezh(3.1, 3.6), -m.mezh(2.6, 3.8)], b = [-s * m.mezh(1.2, 2.6), m.mezh(0.3, 1.8)]; planeta(m, ...a, false); planeta(m, ...b, true); if (m.da(0.6)) m.dom(0, 0, 'korzina', m.cel(...m.G.daleko), false); stena(m, ch, [a, b]); },
  // Перевал: через середину стоит хребет, дороги по краям; стены у Ядра нет, ключи — планеты у краёв хребта
  pereval(m, ch) { const f = m.znak() * m.mezh(0.12, 0.6), r = 0.42, n = m.odin([2, 3, 3]), s = f > 0 ? 1 : -1; m.sv.kamni.push({ cx: 0, cy: 0, r }); for (let i = 1; i <= n; i++) for (const q of [0, 1]) m.sv.kamni.push({ cx: 0, cy: 0, R: Math.round(i * r * 190) / 100, f: Math.round((f + q * PI) * 100) / 100, w: 0, r }); planeta(m, s * m.mezh(2.8, 3.6), -m.mezh(0, 1.2), m.da(0.7)); planeta(m, -s * m.mezh(1.6, 3.4), -m.mezh(1.8, 3.6), false); if (m.da(0.7)) planeta(m, s * m.mezh(1, 2.8), -m.mezh(2, 3.6), m.da(0.4)); },
};
;(globalThis.__sb || (globalThis.__sb = {}))['ebfae5e'] = 1;
