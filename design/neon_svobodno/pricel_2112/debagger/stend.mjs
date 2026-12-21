// Стенд дебаггера: настоящий код main.js (участок «палец», svPricel, svTochka, svChto, radius) без браузера.
// Строки берутся из main.js по началу строки (как в test_svob_zalp.mjs; номера строк сдвигает каждая сборка) — код не переписан, а исполнен как есть.
// zalp.js (ZL) — настоящий модуль игры. svTochka может вернуть null: планета этим жестом не стреляет — скрипты такие пары пропускают.
// Экран заменён тождеством: clientX/clientY = x/y поля (vMir). Звук, кольца, вид — заглушки. poslat — запись хода.
import { readFileSync, readdirSync } from 'node:fs';
const KOREN = process.env.KOREN || (import.meta.url.includes('/design/neon_svobodno/') ? decodeURIComponent(new URL('../../../../', import.meta.url).pathname).replace(/\/$/, '') : '/home/user/strategy-2d');
const B = 'file://' + KOREN + '/proby/neon/svobodno/';
export const SIM = await import(B + 'sim.js'), ZL = await import(B + 'zalp.js'), OP = await import(B + 'opyty.js'), PV = await import(B + 'pricel.js');
export const RAW = JSON.parse(readFileSync(new URL('neon.json', B), 'utf8'));
export const URV = JSON.parse(readFileSync(new URL('urovni.json', B), 'utf8'));
const MAIN = readFileSync(new URL('main.js', B), 'utf8').split('\n');
const KUSKI = ['const radius = d =>','function svCel(','const svT = () =>','function svPricel(','  const d0 = S.doma','function svChto(','function svTochka(','const svSbor =','const svMestMoya','function svStrel('];
const kod = []; for (const nach of KUSKI) { const k = MAIN.filter(l => l.startsWith(nach)); if (k.length !== 1) throw new Error(`main.js: строк с началом «${nach}» ${k.length}, жду одну`); kod.push(k[0]); }
const iA = MAIN.findIndex(l => l.startsWith('// ---------- палец')), iB = MAIN.findIndex(l => l.startsWith("cv.addEventListener('pointerup'")); if (iA < 0 || iB < iA) throw new Error('main.js: участок «палец» не найден'); for (let n = iA; n <= iB; n++) kod.push(MAIN[n]);
export const SHA = (() => { try { return readFileSync(KOREN + '/.git/HEAD', 'utf8').trim(); } catch { return '?'; } })();
// Заглушки окружения main.js
const TELO = `
let svIgl = null; const luchi = [];
const svVspyshka = () => {}; const stV = v => v;
${kod.join('\n')}
return { get drag() { return drag; }, set drag(v) { drag = v; }, vybran, otpravit, svTochka, svChto, svPricel, svCel, svSbor, svHvost, radius, domPod, get svSled() { return svSled; }, svFok };`;
export function stend(S, P, opc = {}) {
  const ruchki = {}, cv = { addEventListener: (t, f) => { ruchki[t] = f; }, setPointerCapture() {} }, zap = { hody: [], posly: [], ot: [] };
  const chasy = { t: 0 }, performance = { now: () => chasy.t * 1000 };
  const poslat = (S_, P_, id, v, takt, tochka) => { zap.posly.push({ id, tochka: tochka && { ...tochka } }); return SIM.zalp(P_, S_.doma[id]) || 1; };
  const vid = new Proxy({}, { get: (t, k) => (t[k] ||= {}) }), nop = () => {};
  const env = { S, P, D: RAW, PV, ZL, luch: SIM.luch, pricel: SIM.pricel, svoyaVPustote: SIM.svoyaVPustote, zalp: SIM.zalp, zalpS: SIM.zalpS, prodolzh: SIM.prodolzh, porVzyat: () => null,
    $: () => cv, vMir: (x, y) => [x, y], performance, window: undefined, hran: () => null, zvuk: (...a) => zap.ot.push(['zvuk', a[0]]), zvukiN: nop, kolco: (...a) => { zap.ot.push(['kolco']); return {}; }, kasanie: nop, mk: false, MK: {}, muz: { vTakt: () => false, zvon: nop }, AC: null, zapisZaranee: nop,
    RU: { vystrel: () => ({ verh: 1 }), raspustil: () => [], budit: nop }, ON: { idet: () => false, poslat }, poslat, OT: { z: (...a) => zap.hody.push(a) }, PS: { hod1: nop }, nomerPartii: 1, probaImya: '', nvPodsk: () => false, vid,
    CV: [0, 1, 2], BELYJ: 0, ZOLOTO: 0, vsplyv: nop, vzryv: nop, zvukZap: () => true, otklik: nop, chas: 0, pauza: false, Q: new Map(), smesC: nop };
  const names = Object.keys(env); const f = new Function(...names, TELO); const api = f(...names.map(k => env[k]));
  let pid = 1; const ev = (x, y, id, prim = true) => ({ clientX: x, clientY: y, pointerId: id, isPrimary: prim, type: 'pointer' });
  return { api, zap, chasy, ruchki,
    down(x, y, prim = true) { const id = pid++; if (prim) this._id = id; ruchki.pointerdown(ev(x, y, id, prim)); return id; },
    move(x, y) { ruchki.pointermove(ev(x, y, this._id)); },
    up(x, y) { const e = ev(x, y, this._id); e.type = 'pointerup'; ruchki.pointerup(e); },
    zhdat(s) { chasy.t += s; },
    tap(x, y, s = 0.08) { this.down(x, y); this.zhdat(s); this.up(x, y); this.zhdat(0.3); },
    sbros() { zap.hody.length = 0; zap.posly.length = 0; zap.ot.length = 0; } };
}
// Поле из письма: планеты log.pole (без рождённых позже), закон письма, предметы поля автора уровня (urovni.json → sv), если есть.
export function cfg(pis, zakonNado) { const z = zakonNado === undefined ? (pis.zakon || null) : zakonNado; const P = OP.primenit(structuredClone(RAW), OP.vybrat(RAW.opyty, {}, z)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; return P; }
export function urSv(ur, pis) { const m = /^(\d+)\.(\d+)$/.exec(ur || ''); if (m) { const u = URV.bloki[+m[1] - 1] && (URV.bloki[+m[1] - 1].urovni || URV.bloki[+m[1] - 1])[+m[2] - 1]; return u ? u.sv : null; }
  const s = /^с(\d+)$/.exec(ur || ''); if (s) { const g = URV.strazhi[+s[1] - 1]; if (!g) return null; const n = pis ? pis.log.pole.filter(p => p.length < 8).length : -1; return g.doma2 && g.doma2.length === n && (!g.doma || g.doma.length !== n) ? g.sv2 : g.sv; } return null; }
export function pole(pis, P, { predmety = true } = {}) { const S = SIM.novayaPartiya(P, 1, 0), tipy = {}; for (const d of S.doma) tipy[d.tip] = d;
  S.doma = pis.log.pole.filter(p => p.length < 8).map(p => ({ ...(tipy[p[3]] || S.doma[0]), id: p[0], x: p[1], y: p[2], tip: p[3], vlad: p[4], n: Math.max(p[5], 10), ochered: [], plan: null, vystT: null, zar: 0, kor: null }));
  S.t = 1; S.veter = 1; S.kamni = []; S.portaly = []; S.zerkala = []; S.itog = 0; // [] — зеркал нет (как svAvtor/svobPole); null значил бы «оба края отражают»
  if (predmety) { const sv = urSv(pis.ur, pis); if (sv) { const A = SIM.svAvtor(sv, P); S.kamni = A.kamni; S.portaly = A.portaly; S.zerkala = A.zerkala; } }
  return S; }
export function pisma(papka) { const out = []; for (const f of readdirSync(papka).filter(f => /^\d+\.json$/.test(f)).sort()) { let d; try { d = JSON.parse(readFileSync(papka + '/' + f, 'utf8')); } catch { continue; } if (d.proba !== 'svobodno' || !d.log || d.log.meta.vdvoem) continue; d._f = f; out.push(d); } return out; }
// Куда придут искры планеты при точке tq — как poslat (sim.js:239): svoyaVPustote, затем luch.
export function kuda(S, P, d, tq) { const q = SIM.svoyaVPustote(S, P, d, tq) || tq; const L = SIM.luch(S, P, d, q.x, q.y, q.cel == null ? -1 : q.cel); return { dom: L.dom, konec: L.konec, L, q }; }
// Положения из партий Романа: поле письма + снимок k (log.snimki: [t, [цвет, искр] по планетам]). k = −1 — начало партии.
export function polozheniya(pis, P, minMoih = 2) { const out = [], sn = pis.log.snimki || [];
  for (let k = 0; k < sn.length; k++) { const S = pole(pis, P); const s = sn[k]; if (s.length - 1 !== S.doma.length) continue;
    S.doma.forEach((d, i) => { d.vlad = s[i + 1][0]; d.n = s[i + 1][1]; }); S.t = Math.max(1, s[0]); S.veter = P.veter ? (Math.floor(S.t / P.veter.smena_s) % 2 ? -1 : 1) : 1;
    if (S.doma.filter(d => d.vlad === 1).length >= minMoih) out.push({ S, t: s[0], k }); }
  return out; }
// Жест пальцем по ломаной: касание в первой точке, движение шагом shag клеток (кадр 16 мс), удержание derzh с в конце, отрыв.
export function zhest(T, tochki, { shag = 0.25, derzh = 0.3, kadr = 0.016 } = {}) { const [x0, y0] = tochki[0]; T.down(x0, y0); T.zhdat(kadr); let px = x0, py = y0;
  for (let i = 1; i < tochki.length; i++) { const [x1, y1] = tochki[i], L = Math.hypot(x1 - px, y1 - py), n = Math.max(1, Math.ceil(L / shag)); for (let j = 1; j <= n; j++) { T.move(px + (x1 - px) * j / n, py + (y1 - py) * j / n); T.zhdat(kadr); } px = x1; py = y1; }
  T.zhdat(derzh); const ist = T.api.drag ? [...T.api.drag.ist] : []; T.up(px, py); T.zhdat(0.3); return ist; }
