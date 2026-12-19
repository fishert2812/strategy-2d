// Игра вдвоём: что видит игрок, когда ход друга приходит с опозданием (как onlajn.js: откат к такту хода и пересчёт).
// Роман 18.12: «некоторые выстрелы не регистрируются когда попадаешь во время допустим выстрела подмогу отправляешь».
// node otkat.mjs [партий=20] [опоздание в тактах: med p90] [режим: bylo|stalo]. Опоздание по журналам Романа 18.12: медиана 9, 90 % — 13 тактов (1 такт = 1/30 с).
// Правда — партия, где все ходы на своих тактах. Вид игрока 1 — партия, где ходы друга узнаются на d тактов позже; при откате события пересчёта
// bylo: выбрасываются (как в onlajn.js до 19.12), stalo: показываются только новые, а показанные и исчезнувшие захваты помечаются «отбито».
import { readFileSync } from 'node:fs';
const B = new URL('../../../proby/neon/svobodno/', import.meta.url).pathname, SIM = await import(B + 'sim.js'), UM = await import(B + 'um.js'), { vybrat, primenit } = await import(B + 'opyty.js');
const RAW = JSON.parse(readFileSync(B + 'neon.json')), N = +process.argv[2] || 20, MED = +(process.argv[3] ?? 9), P90 = +(process.argv[4] ?? 13), REZ = process.argv[5] || 'bylo';
const cfg = () => { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; return P; };
const rngS = S => { S.r = () => { let a = S.rs = (S.rs + 0x6D2B79F5) >>> 0, t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return S; };
const klon = S => { const { r, sob, ...o } = S; const k = structuredClone(o); k.sob = []; return rngS(k); };
const rg = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
const DT = 1 / 30, KL = e => e.tip + ':' + e.dom + ':' + e.vlad, VAZH = new Set(['zahvat']);
function partiya(seed) { // 1) правда с ходами роботов
  const P = cfg(), S0 = SIM.novayaPartiya(P, seed); S0.botT = 1e12; S0.rs = seed >>> 0; rngS(S0); const nach = klon(S0); let S = klon(S0); const r = rg(seed * 7 + 1), hody = {}, pravda = []; const busy = { 1: 0.5, 2: 0.7 };
  for (let T = 1; T <= 30 * 150 && !S.itog; T++) {
    for (const kto of [1, 2]) { busy[kto] -= DT; if (busy[kto] > 0) continue; busy[kto] = 0.6 + 1.4 * r(); const h = UM.hod(S, P, kto, 3, false, false, true); if (!h) continue; for (const d of h.ist) { if (!SIM.gotova(S, P, d)) continue; const t = SIM.pricel(S, P, d, h.c); if (t) (hody[T] = hody[T] || []).push([kto, d.id, [t.x, t.y, t.cel ?? -1]]); } }
    primeni(S, P, hody[T]); SIM.shag(S, P, DT); for (const e of S.sob) if (VAZH.has(e.tip)) pravda.push({ T, k: KL(e), e }); S.sob.length = 0; }
  // 2) вид игрока 1: свои ходы сразу, ходы друга — через d тактов; откат как в onlajn.js
  const dl = () => Math.max(MED ? 1 : 0, Math.round(MED + (P90 - MED) / 1.28 * gauss(r))), prihod = {}; for (const T in hody) for (const m of hody[T]) if (m[0] === 2) { const t = +T + dl(); (prihod[t] = prihod[t] || []).push([+T, m]); }
  const znayu = {}; for (const T in hody) for (const m of hody[T]) if (m[0] === 1) (znayu[T] = znayu[T] || []).push(m);
  let V = klon(nach), tik = 0; const sn = { 0: klon(nach) }, pok = []; let otbito = 0, novyh = 0, posled = 0; const Tk = pravda.length ? Math.max(...Object.keys(hody).map(Number)) + 60 : 0;
  const shag = (S, T, sob) => { primeni(S, P, znayu[T]); SIM.shag(S, P, DT); if (sob) for (const e of S.sob) if (VAZH.has(e.tip)) sob.push({ T, k: KL(e), e }); S.sob.length = 0; };
  for (let t = 1; t <= Tk; t++) {
    const pr = prihod[t]; if (pr) { let T0 = 1e9; for (const [T, m] of pr) { (znayu[T] = znayu[T] || []).push(m); T0 = Math.min(T0, T); } if (T0 <= tik) { // ход друга пришёл в прошлое: откат и пересчёт
        V = klon(sn[T0 - 1]); const sob = []; for (let T = T0; T <= tik; T++) { shag(V, T, sob); sn[T] = klon(V); }
        if (REZ === 'stalo') { const bylo = pok.filter(q => q.T >= T0), est = q => sob.some(s => s.k === q.k && Math.abs(s.T - q.T) <= 3); for (const s of sob) if (!bylo.some(q => q.k === s.k && Math.abs(s.T - q.T) <= 3)) { pok.push({ ...s, pozdno: tik - s.T }); novyh++; } for (const q of bylo) if (!est(q)) { q.otbit = true; otbito++; } } } }
    tik = t; const sob = []; shag(V, t, sob); sn[t] = klon(V); for (const s of sob) pok.push(s); if (sn[t - 200]) delete sn[t - 200]; }
  // сверка: показанные захваты, которых не было (и не помечены «отбито»), и захваты правды, которых игрок не видел
  const est = (L, q) => L.some(s => s.k === q.k && Math.abs(s.T - q.T) <= 3);
  const fantom = pok.filter(q => !q.otbit && !est(pravda, q)), tiho = pravda.filter(q => !est(pok, q)), moi = q => q.e.vlad === 1 || q.e.byl === 1;
  return { itog: S.itog, t: S.t, pravda: pravda.length, fantom: fantom.length, fantomMoi: fantom.filter(moi).length, tiho: tiho.length, tihoMoi: tiho.filter(moi).length, otbito, novyh, pozdno: pok.filter(q => q.pozdno != null).map(q => q.pozdno) };
  function primeni(S, P, h) { if (h) for (const kto of [1, 2]) for (const [k, iz, t] of h) if (k === kto && S.doma[iz] && S.doma[iz].vlad === kto) SIM.poslat(S, P, iz, -1, false, { x: t[0], y: t[1], cel: t[2] }); }
}
function gauss(r) { return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r()); }
let s = { pravda: 0, fantom: 0, fantomMoi: 0, tiho: 0, tihoMoi: 0, otbito: 0, novyh: 0, t: 0 }, poz = [];
for (let i = 0; i < N; i++) { const q = partiya(7000 + i); for (const k in s) s[k] += q[k]; poz.push(...q.pozdno); }
poz.sort((a, b) => a - b);
console.log(`${REZ}, опоздание хода друга ${MED}/${P90} тактов, партий ${N} (${(s.t / N).toFixed(0)} с в среднем): захватов в правде ${s.pravda}; игрок увидел захват, которого не было: ${s.fantom} (с его планетами ${s.fantomMoi}); захват был, а игрок его не увидел: ${s.tiho} (с его планетами ${s.tihoMoi}); помечено «отбито» ${s.otbito}, показано при пересчёте ${s.novyh}${poz.length ? `, опоздание показа: медиана ${(poz[poz.length >> 1] / 30).toFixed(2)} с` : ''}`);
