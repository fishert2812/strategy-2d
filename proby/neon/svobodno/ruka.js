// Рука: каждый шаг жеста звучит и отвечает рукой (design/neon_svobodno/ariz_ruka_zvuk_1812.md). Числа — neon.json → svob.zhest.
// Здесь только решения: какие ноты, какая отдача, какая вибрация. Звук ставит main.js → zvuk (короткие ноты, вечных осцилляторов нет),
// таймеров здесь нет. Нота — { imya, f0, f1, dl, gr, vid, cherez }. Сторож — test_svob_ruka_zvuk.mjs (без браузера).

// Звук можно ставить? Вкладка скрыта — нет. Звуковой движок не 'running' (свёрнута, звонок, iPhone 'interrupted') — нет: время движка
// стоит, ноты копятся в одну точку и потом звучат пачкой. Исключение — budit_ms после касания, которое само позвало resume():
// движок проснётся через миг, и звук самого касания не пропадает.
let budT = -1e9;
export const budit = (t = performance.now()) => { budT = t; };
export function mozhno(AC, skryto, t, K) {
  if (!AC || skryto) return false; if (AC.state === 'running') return true;
  return AC.state !== 'closed' && t - budT < (K && K.budit_ms || 0);
}
// Свернул игру: движок спит (телефон не крутит звук впустую), начатый узор вибрации обрывается.
export function svernut(AC, nav) {
  try { if (AC && AC.state === 'running') AC.suspend(); } catch (_) {}
  try { if (nav && typeof nav.vibrate === 'function') nav.vibrate(0); } catch (_) {}
}

// Ступень фокуса st из Zf.stupenej (держишь палец): нота лада как прежде, но громче со ступенью (тетива, без скольжения тона);
// последняя ступень — игла готова: сухой щелчок и тихий хвост на верхе звука попадания иглы. Без svob.zhest — прежняя нота.
export function fokus(st, Zf, Z) {
  const N = Zf.stupenej, f = Zf.ton * Math.pow(2, Zf.lad[Math.min(st, Zf.lad.length) - 1] / 12);
  if (!Z) return { noty: [{ imya: 'fokus', f0: f, f1: f * 1.01, dl: Zf.dl, gr: Zf.gr, vid: 'sine' }], vibro: 0, tolchok: 0, kolco: null, klik: false };
  const T = Z.tetiva, K = Z.klik, klik = st >= N, noty = [{ imya: 'fokus', f0: f, f1: f * 1.01, dl: Zf.dl, gr: Zf.gr * (1 + T.rost * (st - 1) / Math.max(1, N - 1)), vid: 'sine' }];
  if (klik) noty.push({ imya: 'klik', f0: K.ton[0], f1: K.ton[1], dl: K.dl, gr: K.gr, vid: 'triangle' }, { imya: 'klik_hvost', f0: K.hvost[0], f1: K.hvost[0], dl: K.hvost[1], gr: K.hvost[2], vid: 'sine', cherez: K.dl });
  return { noty, vibro: klik ? K.vibro : T.vibro[st - 1] || 0, tolchok: T.tolchok, kolco: klik ? K.kolco : null, klik };
}
// Игла была готова, палец сдвинулся дальше fokus.sdvig — иглы больше нет: мягкий спад вниз.
export const raspustil = Z => Z ? [{ imya: 'raspustil', f0: Z.klik.raspustil[0], f1: Z.klik.raspustil[1], dl: Z.klik.raspustil[2], gr: Z.klik.raspustil[3], vid: 'sine' }] : [];

// Отдача: (dx, dy) — куда ушёл залп, k — узость 0..1 (1 — игла), sila — доля залпа 0..1. Камера толкается против выстрела
// и возвращается за s секунд: игла короче и резче, веер мягче. verh — во сколько раз выше верх звука посыла (игла «щёлк», веер «пуф»).
export function otdacha(dx, dy, k, sila, Z, bez) {
  const L = Math.hypot(dx, dy), O = Z && Z.otdacha; if (!O) return { x: 0, y: 0, s: 0, verh: 1, vibro: 0 };
  const verh = Math.pow(2, O.igla_pol * k / 12), vibro = Math.round(O.vibro[0] + O.vibro[1] * sila);
  if (bez || !L) return { x: 0, y: 0, s: 0, verh, vibro };
  const a = O.sila * (0.5 + 0.5 * k); return { x: -dx / L * a, y: -dy / L * a, s: O.vozvrat_s[0] + (O.vozvrat_s[1] - O.vozvrat_s[0]) * k, verh, vibro };
}
let otd = null;
export function vystrel(dx, dy, k, sila, Z, bez, t) { const o = otdacha(dx, dy, k, sila, Z, bez); if (o.s) otd = { ...o, t }; return o; }
// Сдвиг камеры от отдачи в миг t (тает по квадрату): main.js прибавляет его к тряске.
export function sdvig(t) { if (!otd) return [0, 0]; const f = 1 - (t - otd.t) / otd.s; if (f <= 0 || f > 1) { otd = null; return [0, 0]; } return [otd.x * f * f, otd.y * f * f]; }

// Портал: искра вошла — тон вниз (затянуло), через cherez вышла — тон вверх (выплюнуло), на выходе кольцо. Залп из многих искр —
// один «вдох-выдох» за pauza_s на сторону. Чужая искра тише в chuzhoj_k и без вибрации.
const portT = {};
export function portal(e, t, Z) {
  const O = Z && Z.portal; if (!O) return null; const moj = e.vlad === 1, s = moj ? 1 : 2;
  if (t - (portT[s] ?? -1e9) < O.pauza_s && t >= portT[s]) return null; portT[s] = t; const gr = O.gr * (moj ? 1 : O.chuzhoj_k);
  return { noty: [{ imya: 'portal_vhod', f0: O.vhod[0], f1: O.vhod[1], dl: O.vhod[2], gr, vid: 'sine' }, { imya: 'portal_vyhod', f0: O.vyhod[0], f1: O.vyhod[1], dl: O.vyhod[2], gr, vid: 'sine', cherez: O.cherez }], kolco: O.kolco, vibro: moj ? O.vibro : 0 };
}
// Пушка сбила искру: моя Пушка погасила чужую — светлый «дзынь»; чужая Пушка по моим — null (звук прежний, глухой).
export function pushka(e, Z) { const G = Z && Z.gasit; return G && e.vlad === 1 && e.kto === 2 ? { imya: 'gasit', f0: G.ton[0], f1: G.ton[1], dl: G.dl, gr: G.gr, vid: 'triangle' } : null; }
// Звено прошивки nP (0, 1, 2…): микротряска растёт с цепью до потолка, вибрация — «тк» на каждое звено.
export function zveno(nP, Z) { const O = Z && Z.proshivka; return O ? { tryaska: Math.min(O.tryaska_max, O.tryaska * (1 + nP)), vibro: O.vibro } : { tryaska: 0, vibro: 0 }; }
