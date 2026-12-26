// test_svob_kamni: на случайных полях прицел не обещает того, что съест уходящий камень (kamni_otvet.js, karty.json → kamni; АРИЗ design/neon_svobodno/karty_sluchaj_2312/ariz_karty_sluchaj_2312.md, шестой заход).
// Роман 23.12: «есть какие то скрытые правила - они не ясны вообще». 1. Прогноз камня сходится с настоящим залпом sim.js. 2. Прежний прогноз по одной первой искре хуже.
// 3. В браузере камень под прицелом разгорается, без прицела гаснет, в походе молчит.
// Самопроверка: прогноз по первой искре (vylet [0]) обязан провалить порог; отклик с нулевой яркостью обязан дать красное.
// Запуск: node test_svob_kamni.mjs [адрес /neon/svobodno/]; PW — путь к playwright, CHROME — браузер.
import { readFileSync } from 'node:fs';
import * as SIM from './sim.js';
import { sozdat } from './karty.js';
import { polet } from './kamni_otvet.js';
import { vybrat, primenit } from './opyty.js';
const J = f => JSON.parse(readFileSync(new URL(f, import.meta.url))), RAW = J('neon.json'), KJ = J('karty.json'), K = sozdat(KJ), R = [], nado = (ok, t) => { R.push(!!ok); console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); };
const krug = KJ.zapas.boj.filter(z => K.karta(z).sv.kamni.some(k => k.w)), POROG = 0.025; let vystr = 0;
// Настоящий залп: одна планета, прямо в чужое Ядро и в две ничьи планеты, соперник стоит. Доля искр, погасших о камень
function oshibka(vylet) { let s = 0, n = 0; for (const z of krug.slice(0, 40)) for (const t of [3, 9, 15]) for (const cel of [1, 3, 5]) { const k = K.karta(z), P = primenit(RAW, vybrat(RAW.opyty, {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; P.ur = { doma: k.doma, chervo: null, yadro: k.yadro }; P.svUr = k.sv;
    const S = SIM.novayaPartiya(P, 7, 0), a = S.doma[0], b = S.doma[cel]; if (!b) continue; a.n = 20; S.t = t; const tq = { x: b.x, y: b.y, cel: -1, rb: P.svob.fokus.igla }, prog = polet(S, P, a, tq, vylet).filter(l => l.konec === 'kamen').length / vylet.length;
    const vsego = SIM.poslat(S, P, a.id, -1, false, tq); if (!vsego) continue; let sjel = 0; for (let i = 0; i < 300 && !S.itog; i++) { S.sob.length = 0; SIM.shag(S, P, 1 / 60); for (const e of S.sob) if (e.tip === 'kamen' && e.vlad === 1) sjel++; if (i > 40 && !S.voiny.length) break; }
    s += Math.abs(prog - Math.min(1, sjel / vsego)); n++; } vystr = n; return s / n; }
const novyj = oshibka(KJ.kamni.vylet), prezhnij = oshibka([0]); nado(krug.length >= 30 && vystr >= 100 && novyj <= POROG, `прогноз камня против настоящего залпа: ошибка ${(100 * novyj).toFixed(1)} % искр на ${vystr} залпах, порог ${POROG * 100} %`);
nado(prezhnij > novyj * 1.3, `самопроверка: прогноз по одной первой искре хуже, ${(100 * prezhnij).toFixed(1)} %`);
if (process.argv[2]) { const pw = await import(process.env.PW).then(m => m.default || m), b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), Zs = KJ.zapas.boj.find(z => { const k = K.karta(z); if (k.zakony.length || k.sv.kamni.some(q => q.w)) return false; const P = primenit(RAW, vybrat(RAW.opyty, {}, null)); P.ur = { doma: k.doma, chervo: null, yadro: k.yadro }; P.svUr = k.sv; const S = SIM.novayaPartiya(P, 7, 0), a = S.doma[0]; return polet(S, P, a, { x: a.x, y: a.y + 4, cel: -1 }, KJ.kamni.vylet).every(l => l.konec === 'kamen'); }); // поле, где стоячий камень ест весь залп прямо вперёд
  nado(Zs != null, `поле для проверки света: ${Zs}`);
  async function svet(slomat) { const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await c.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
    if (slomat) await c.route(/karty\.json/, async r => { const o = await r.fetch(); await r.fulfill({ response: o, body: (await o.text()).replace(/"otvet": \[[^\]]*\]/, '"otvet": [0, 0]') }); });
    await p.goto(process.argv[2] + '?karty=1&posylka=test'); await p.waitForSelector('#peremeshat.on', { timeout: 40000 }); await p.evaluate(z => window.__karty.nachat(z), Zs); await p.waitForTimeout(900);
    const [A, C] = await p.evaluate(() => { const S = window.__neon.S, a = S.doma[0]; return [[a.x, a.y], [a.x, a.y + 4]].map(q => window.__sv.vEkran(...q)); }), cdp = await c.newCDPSession(p), T = (type, q) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q[0], y: q[1] }] : [] }), yar = () => p.evaluate(() => Math.max(0, ...window.__sv.kamni()));
    const do_ = await yar(); await T('touchStart', A); for (let i = 1; i <= 6; i++) { await T('touchMove', [A[0] + (C[0] - A[0]) * i / 6, A[1] + (C[1] - A[1]) * i / 6]); await p.waitForTimeout(30); } const gorit = await p.waitForFunction(m => Math.max(0, ...window.__sv.kamni()) > m, slomat ? 0.05 : KJ.kamni.otvet[1] * 0.8, { timeout: slomat ? 2500 : 15000 }).then(() => true, () => false), vid = await yar();
    await T('touchMove', A); await T('touchEnd'); const pogas = await p.waitForFunction(() => Math.max(0, ...window.__sv.kamni()) < 0.05, null, { timeout: 15000 }).then(() => true, () => false); await c.close(); return { do_, gorit, vid, pogas, osh }; }
  const v = await svet(), l = await svet(true); nado(!v.do_ && v.gorit && v.pogas && !v.osh.length, `камень под прицелом: было ${v.do_}, стало ${v.vid}, без прицела погас ${v.pogas}, ошибок ${v.osh.length}${v.osh.length ? ': ' + v.osh[0] : ''}`); nado(!l.gorit, `самопроверка: отклик без яркости — ${l.gorit ? 'НЕ покраснело' : 'красное'}`); await b.close(); }
const pr = R.filter(x => !x).length; console.log(`ПАСПОРТ: заказано прогноз, самопроверка${process.argv[2] ? ', браузер, самопроверка' : ''}; вышло проверок ${R.length}`); console.log(pr ? `svob_kamni: ПРОВАЛОВ ${pr}` : 'svob_kamni: ок'); process.exit(pr ? 1 : 0);
