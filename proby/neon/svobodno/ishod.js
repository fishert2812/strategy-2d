// «Число знает исход» (23.12, design/neon_svobodno/ariz_kto_v_kogo_2312.md; Роман 22.12 19:21: «на экране … ничего не понятно»).
// Одна мысль: планета — непрозрачное тело, которое знает свою судьбу. Цвет её числа — цвет того, чьей она станет, когда долетит всё,
// что уже в пути; искры летят под телами планет, а не поверх. Правил модуль не меняет: только считает и красит.
// Числа — neon.json → svob.vid.ishod; раздела нет — вид прежний (искры поверх планет, числа белые, ореол цели в полёте горит).
import { prognoz } from './um.js';
import { vesVoina, rPop } from './sim.js';

export const vkl = P => !!(P && P.svob && P.svob.vid && P.svob.vid.ishod);

// Что идёт к планетам: { id: [{ t — через сколько секунд, vlad — чьё, k — вес }] }. Искры в полёте и искры в очереди на выход.
// Искра свободного выстрела в счёт идёт, только если её прямая входит в цель (веер шире планеты — крайние пролетят мимо).
export function potoki(S, D) {
  const P = {}, v = (id, e) => (P[id] || (P[id] = [])).push(e), Rv = D.svob && D.svob.ryvok, sek = (L, sk, put) => { const r = Rv ? Math.min(L, Math.max(0, Rv.put - put)) : 0; return (L - r + r / (Rv ? Rv.k : 1)) / sk; };
  for (const w of S.voiny) { if (w.ubit) continue; const c = S.doma[w.sv ? w.cel : w.v]; if (!c || c.id === w.izId && !w.otsk) continue;
    const dx = c.x - w.x, dy = c.y - w.y, L = Math.hypot(dx, dy), R = D.svob ? rPop(D, c) : D.voin.doshel;
    if (w.sv && w.ux != null && L > R) { const b = dx * w.ux + dy * w.uy; if (b < 0 || L * L - b * b > R * R) continue; }
    v(c.id, { t: sek(Math.max(0, L - R), w.sk || D.voin.skorost, w.put || 0), vlad: w.vlad, k: vesVoina(D, w, c) }); }
  for (const d of S.doma) { let zhdat = 0; for (const o of d.ochered || []) { const c = S.doma[o.cel >= 0 ? o.cel : o.v], shag = o.shag || D.voin.vyhod_s, n = Math.min(o.ost, Math.max(0, Math.floor(d.n))) + (o.dar || 0);
      if (c && c !== d) { const sk = D.voin.skorost * (D.doma[d.tip].skorost || 1), L = Math.max(0, Math.hypot(c.x - d.x, c.y - d.y) - (D.svob ? rPop(D, c) : D.voin.doshel)); for (let i = 0; i < n; i++) v(c.id, { t: zhdat + i * shag + sek(L, sk, 0), vlad: d.vlad, k: o.zp > 1 ? o.zp : 1 }); }
      zhdat += n * shag; } }
  return P;
}

// Чьей станет каждая планета, когда долетит всё, что уже в пути: [хозяин по номеру планеты]. Ничего не летит — нынешний хозяин.
// Считает прогноз ума соперника (um.js → prognoz): рост, броня Ядра, свежая подмога «Засады». Искры, что уходят с планеты залпом, из гарнизона вычтены.
export function ishod(S, D, pt = potoki) {
  const P = pt(S, D), o = [];
  for (const d of S.doma) { const sob = P[d.id]; if (!sob || d.vol || d.tip === 'zvezda') { o.push(d.vlad); continue; }
    let T = 0, minus = 0; for (const e of sob) T = Math.max(T, e.t); for (const q of d.ochered || []) minus += Math.min(q.ost, Math.max(0, Math.floor(d.n)));
    o.push(prognoz(D, d, sob, T + 0.01, minus, S).vlad); }
  return o;
}

// Для экрана: тот же ishod, но не чаще раза в kazhd_s секунд партии (прогноз за это время не меняется на глаз, а кадр не плодит мусор). Партия кончилась или раздела нет — null.
let kesh = null;
export function dlyaVida(S, P) { if (!vkl(P) || !S || S.itog) return (kesh = null); const K = P.svob.vid.ishod.kazhd_s || 0; if (kesh && kesh.S === S && kesh.n === S.doma.length && S.t >= kesh.t && S.t - kesh.t < K) return kesh.o; kesh = { S, t: S.t, n: S.doma.length, o: ishod(S, P) }; return kesh.o; }

const hex = (c, bel) => '#' + [16, 8, 0].map(s => Math.round(((c >> s) & 255) * (1 - bel) + 255 * bel).toString(16).padStart(2, '0')).join('');
// Число планеты v.metka берёт цвет будущего хозяина bud (CV — цвета сторон, как у тела планеты). Смена держится zaderzhka_s: на грани число не мигает.
export function chislo(v, d, bud, CV, P, dt) {
  const V = vkl(P) && P.svob.vid.ishod, b = V && bud != null && bud !== d.vlad ? bud : -1;
  if (b !== v.ishB) { v.ishB = b; v.ishT = 0; } else v.ishT = (v.ishT || 0) + dt;
  const p = !V || b < 0 ? -1 : v.ishT >= V.zaderzhka_s ? b : v.ishP ?? -1; /* гаснет сразу, загорается с задержкой */ { const nu = p >= 0 && !!V.nutro && !!v.disk; if (nu) { v.disk.material.color.setHex(CV[p]).multiplyScalar(V.nutro); v.obod.material.blending = 1; v.obod.material.opacity = V.obod; } else if (v.ishN) v.obod.material.blending = 2; v.ishN = nu; }
  /* круг 2, вариант Б: тело планеты берёт цвет будущего хозяина; обод (тот же лист obod, на это время плотный, а не светом: 1 — обычное смешение, 2 — свет) и ореол держат нынешнего; число белое */
  if (p === v.ishP) return p; v.ishP = p; const st = v.metka.style;
  if (p < 0 || V.nutro) { st.color = ''; st.textShadow = ''; st.fontSize = ''; } else { st.color = hex(CV[p], V.bel); st.textShadow = `0 0 ${V.svet_px}px ${hex(CV[p], 0)}, 0 0 ${V.svet_px * 2}px ${hex(CV[p], 0)}, 0 0 2px #000, 0 0 2px #000`; st.fontSize = ''; if (V.rost !== 1 && typeof getComputedStyle === 'function') st.fontSize = (parseFloat(getComputedStyle(v.metka).fontSize) * V.rost).toFixed(1) + 'px'; }
  return p;
}

// Искры под телами планет: порядок слоя пачки искр (тело планеты — слой 4, непрозрачно). Без раздела — прежний порядок byl.
export function pod(pachka, P, byl = 11) { const r = vkl(P) ? P.svob.vid.ishod.poryadok : byl; if (pachka && pachka.renderOrder !== r) pachka.renderOrder = r; }

// Круг 2: Пушка и щит тише залпов. Числа — svob.vid.ishod.pushka и .shchit; нет их — вид прежний.
export const pushka = P => vkl(P) && P.svob.vid.ishod.pushka || null;
// Круг дальности Пушки нужен руке, когда игрок целится мимо чужой Пушки, когда рядом летят чужие для неё искры и когда она стреляет; в остальное время — доля pokoj.
export function zona(v, d, S, P, R, celitsya, dt) { const Q = pushka(P); if (!Q) return 1; let nado = celitsya || d.strel > 0;
  if (!nado && d.vlad) for (const w of S.voiny) if (!w.ubit && w.vlad !== d.vlad && Math.hypot(w.x - d.x, w.y - d.y) < R + Q.ryadom) { nado = true; break; }
  const k0 = v.zonK ?? Q.pokoj; return (v.zonK = k0 + ((nado ? 1 : Q.pokoj) - k0) * Math.min(1, dt / Q.plavno_s)); }
// Щит «Засады»: огни запаса стоят на месте и горят тускло — их не спутать с летящими искрами. Числа раздела shchit ложатся поверх svob.zasada.vid.
let shK = null; export function shchit(P, Zv) { const Q = vkl(P) && P.svob.vid.ishod.shchit; if (!Q || !Zv) return Zv; if (!shK || shK.Zv !== Zv || shK.Q !== Q) shK = { Zv, Q, o: { ...Zv, ...Q } }; return shK.o; }
