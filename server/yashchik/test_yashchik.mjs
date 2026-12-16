// test_yashchik: свой ящик связи «Неона» (server/yashchik) — ядро yashchik.js, кодек mqtt.js, правила pravila.js, числа predely.json.
// Без сети и без зависимостей: подставной globalThis.WebSocket соединяет настоящий клиент игры proby/neon/svyaz.js с ядром в этом же процессе,
// хранилище писем — подставное с тем же разговором, что SQLite в worker.js (vzyat, polozhit, ubrat, svezhie, prosrochennye, obem) и счётом вызовов;
// часы ядра — подставные (teper).
//   a) обмен настоящим svyaz.js: комната хозяин↔друг, хранимое письмо новому слушателю, пустое хранимое стирает, завещание при обрыве
//      и не после DISCONNECT, доска s2d-neon/doska/+ (пишет хозяин записки), PINGREQ, хранимое переживает перезапуск ядра;
//   b) приватность: игра не подписывается на «#», «s2d-neon/#», журналы, чужие копии и «+»-фильтры (и хранимых писем не получает);
//      сборщик с ключом читает журналы, с неверным ключом — CONNACK 4 и закрытие; в zh_ok пишет только сборщик;
//   c) трубки игры: формы из кода proby/neon (druzya, onlajn, kopiya, posylka; хвосты tr(t, k)) правила пропускают в нужную сторону,
//      письма в пределах razmer; живой прогон настоящих druzya.js, onlajn.js (маяк и его завещание), kopiya.js, posylka.js через ядро:
//      отказов нет, кроме тихо отклонённого стирания чужой старой записки доски (druzya.js, sv.steret);
//   d) пределы: razmer, paket_max, ведро частоты, podpisok, срок хранения и chistit();
//   e) кодек: битые пакеты закрывают сокет и не роняют ядро; одно сообщение WebSocket — ровно один пакет (кусок и два пакета — закрытие);
//   g) новое ядро: 1 хранилище без обхода (50 000 писем, точная трубка — один vzyat); 3 повторные подписки и 16 000 копий фильтра;
//      4 доска — только хозяин записки, doska_pokaz, сроки доски и журнала; 5 komnat, soketov_na_ip, hranit_na_ip_mb по суткам,
//      hranit_vsego_mb, завещание из ведра; 6 sbor_stranica и стирание сборщиком (obem); 7 закрытый сокет не слушаем, proverit (tiho_s, vhod_s);
//   f) самопроверки: ядро с «открытыми» правилами чтения — судья приватности красный; сломанные правила трубок — судья трубок красный;
//      ядро с правилом «доску пишет любой» — судья доски красный (подмена в копии модуля во временной папке).
// Запуск: node server/yashchik/test_yashchik.mjs
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as M from './mqtt.js';
import * as PR from './pravila.js';
import { sozdatYashchik } from './yashchik.js';

const P = JSON.parse(readFileSync(new URL('./predely.json', import.meta.url), 'utf8')), MB = 1048576;
const NEON = new URL('../../proby/neon/', import.meta.url), tekstNeon = f => readFileSync(new URL(f, NEON), 'utf8');
const D = JSON.parse(tekstNeon('neon.json'));
const te = new TextEncoder(), td = new TextDecoder(), zh = ms => new Promise(r => setTimeout(r, ms));
let ploho = 0, vsego = 0; const nado = (u, t) => { vsego++; if (!u) ploho++; console.log((u ? '  ok  ' : '  ПРОВАЛ  ') + t); return !!u; };
let neobrabotano = 0; process.on('unhandledRejection', e => { neobrabotano++; console.log('  (необработанный отказ обещания: ' + (e && e.message || e) + ')'); });
const KLYUCH = 'tajna-sbora-1', zametki = [];

// ---------- стенд: ядро, хранилище, часы ----------
// Подставное хранилище: тот же разговор, что SQLite в worker.js; vyz — сколько раз ядро звало каждый вызов; lishnee — байты «уже лежащих» писем (потолок obem).
function hranilishche({ lishnee = 0 } = {}) { const H = new Map(), vyz = { vzyat: 0, polozhit: 0, ubrat: 0, svezhie: 0, prosrochennye: 0, obem: 0 };
  return { H, vyz, vsegoVyz: () => Object.values(vyz).reduce((a, b) => a + b, 0),
    async vzyat(t) { vyz.vzyat++; const q = H.get(t); return q ? { m: q.m, do: q.do } : null; },
    async polozhit(t, m, d) { vyz.polozhit++; H.set(t, { m: new Uint8Array(m), do: d }); },
    async ubrat(t) { vyz.ubrat++; H.delete(t); },
    async svezhie(nachalo, skolko, teper) { vyz.svezhie++; return [...H].filter(([t, q]) => t.startsWith(nachalo) && q.do > teper).sort((a, b) => b[1].do - a[1].do).slice(0, skolko).map(([t, q]) => ({ t, m: q.m })); },
    async prosrochennye(teper) { vyz.prosrochennye++; let n = 0; for (const [t, q] of H) if (q.do <= teper) { H.delete(t); n++; } return n; },
    async obem() { vyz.obem++; let n = lishnee; for (const q of H.values()) n += q.m.length; return n; } }; }
async function stend({ sozdat = sozdatYashchik, klyuch = KLYUCH, hran = hranilishche(), chasy = { t: 1.8e12 } } = {}) {
  const Y = await sozdat({ hran, P, klyuchSbora: klyuch, teper: () => chasy.t }); return { Y, hran, H: hran.H, chasy }; }

// Сырой клиент: пакеты в ядро (одно сообщение — как передано), пакеты из ядра разобраны. ip по умолчанию у каждого свой.
let ipN = 0;
function syroj(Y, { ip = 'ip' + (++ipN), zakrytVyzyvaet = true } = {}) {
  const c = { prishlo: [], zakryt: false, buf: new Uint8Array(0) };
  c.k = Y.otkryt({ poslat: b => { c.buf = M.sklejka(c.buf, b); const r = M.razobrat(c.buf, 1e9); c.buf = r.hvost; c.prishlo.push(...r.pakety); },
    zakryt: () => { if (c.zakryt) return; c.zakryt = true; if (zakrytVyzyvaet && c.k) c.k.zakryto(); } }, ip);
  c.shli = b => c.k ? c.k.pismo(b instanceof Uint8Array ? b : new Uint8Array(b)) : null;
  c.pisma = () => c.prishlo.filter(p => p.tip === 3).map(p => { const q = M.publish(p.flagi, p.telo); return { t: q.t, m: td.decode(q.m), hranit: q.hranit }; });
  c.connack = () => { const p = c.prishlo.find(p => p.tip === 2); return p ? p.telo[1] : null; };
  c.suback = () => c.prishlo.filter(p => p.tip === 9).flatMap(p => [...p.telo.subarray(2)]);
  c.sbros = () => { c.prishlo.length = 0; };
  return c; }
const CONN = ({ id = 'test', user = null, pass = null, zav = null } = {}) => M.paket(0x10, M.str('MQTT'), [4, 0x02 | (user != null ? 0x80 : 0) | (pass != null ? 0x40 : 0) | (zav ? 0x04 | (zav.hranit ? 0x20 : 0) : 0), 0, 30], M.str(id),
  ...(zav ? [M.str(zav.t), M.str(zav.m)] : []), ...(user != null ? [M.str(user)] : []), ...(pass != null ? [M.str(pass)] : []));
const SUB = (filtry, pid = 1) => M.paket(0x82, [pid >> 8, pid & 255], ...[].concat(filtry).flatMap(f => [M.str(f), [0]]));
const UNSUB = (filtry, pid = 2) => M.paket(0xA2, [pid >> 8, pid & 255], ...[].concat(filtry).map(f => M.str(f)));
const PUB = (t, m, hranit = false) => M.paket(hranit ? 0x31 : 0x30, M.str(t), typeof m === 'string' ? te.encode(m) : m);
const DISC = () => new Uint8Array([0xE0, 0]), PINGREQ = () => new Uint8Array([0xC0, 0]);
async function vojti(Y, o = {}) { const c = syroj(Y, o); await c.shli(CONN(o)); return c; }
const ZAV = id => ({ t: `s2d-neon/u/${id}/s`, m: '{"v":0}', hranit: true }); // завещание, как у druzya.js: «не в сети» в свою трубку u/<id>/s

// ---------- подставной WebSocket для настоящего svyaz.js ----------
const WS = { Y: null, vse: [], zhurnal: [], ip: 'telefon' }; // zhurnal: что клиенты игры слали ящику: { rol, tip: 'sub'|'pub'|'zav', t, n, zav }
class PodstavnojWS {
  constructor(url, prot) { this.url = url; this.prot = prot; this.readyState = 0; this.rol = 'igra'; this.zavT = ''; const me = this; WS.vse.push(this);
    this.k = WS.Y.otkryt({ poslat: b => { const ab = b.slice().buffer; setTimeout(() => me.readyState === 1 && me.onmessage && me.onmessage({ data: ab })); }, zakryt: () => setTimeout(() => me.close()) }, WS.ip);
    setTimeout(() => { if (me.readyState !== 0) return; if (!me.k) { me.readyState = 3; me.onclose && me.onclose(); return; } me.readyState = 1; me.onopen && me.onopen(); }); }
  send(b) { if (this.readyState !== 1) return; const u = new Uint8Array(b); // копия: письмо клиента разбираем и для журнала трубок
    const r = M.razobrat(u, 1e9); if (r.pakety.length !== 1 || r.hvost.length) WS.zhurnal.push({ rol: this.rol, tip: 'ne_odin_paket', t: '', n: r.pakety.length, zav: '' });
    for (const p of r.pakety) { try {
      if (p.tip === 1) { const c = M.connect(p.telo); if (c.user === 'sbor') this.rol = 'sbor'; if (c.zav) { this.zavT = c.zav.t; WS.zhurnal.push({ rol: this.rol, tip: 'zav', t: c.zav.t, n: c.zav.m.length, zav: c.zav.t }); } }
      else if (p.tip === 8) for (const f of M.subscribe(p.telo).filtry) WS.zhurnal.push({ rol: this.rol, tip: 'sub', t: f, n: 0, zav: this.zavT });
      else if (p.tip === 3) { const q = M.publish(p.flagi, p.telo); WS.zhurnal.push({ rol: this.rol, tip: 'pub', t: q.t, n: q.m.length, zav: this.zavT }); } } catch (_) {} }
    this.k.pismo(u); }
  close() { if (this.readyState >= 2) return; this.readyState = 3; if (this.k) this.k.zakryto(); this.onclose && this.onclose(); }
}
globalThis.WebSocket = PodstavnojWS;
const { svyaz } = await import(new URL('svyaz.js', NEON));
const BR = D.onlajn.brokery[0]; // ящик игры как в neon.json (там user public — роль игры)

// =====================================================================
console.log('a) обмен настоящим svyaz.js');
{ const S = await stend(); WS.Y = S.Y; const got = [], sost = []; const kto = n => (m, t) => got.push([n, t, m]);
  const h = svyaz(BR, 's2d-neon/12345/g', 's2d-neon/12345/h', kto('h'), s => sost.push(['h', s]));
  const g = svyaz(BR, 's2d-neon/12345/h', 's2d-neon/12345/g', kto('g'), s => sost.push(['g', s]));
  await zh(40); nado(h.gotov() && g.gotov(), 'хозяин и друг на связи (CONNACK 0, SUBACK) — naSost «svyaz» у обоих');
  h.poslat({ t: 'start', semya: 7 }); g.poslat({ t: 'privet' }); await zh(30);
  nado(got.some(([n, t, m]) => n === 'g' && t === 's2d-neon/12345/h' && m.semya === 7) && got.some(([n, t, m]) => n === 'h' && t === 's2d-neon/12345/g' && m.t === 'privet') && got.length === 2,
    `комната: письмо хозяина дошло другу, письмо друга — хозяину, своё себе не вернулось (писем ${got.length})`);
  h.poslat({ t: 'mayak', ot: 'h1' }, 's2d-neon/12345/h', true); await zh(30);
  got.length = 0; const n = svyaz(BR, 's2d-neon/12345/h', 's2d-neon/12345/g', kto('n'), () => {}); await zh(40);
  nado(got.some(([w, t, m]) => w === 'n' && m.t === 'mayak' && m.ot === 'h1'), 'письмо с хранением (маяк хозяина) приходит новому слушателю сразу после подписки');
  h.steret('s2d-neon/12345/h'); await zh(30); got.length = 0; const n2 = svyaz(BR, 's2d-neon/12345/h', 'x', kto('n2'), () => {}); await zh(40);
  nado(!got.length && !S.H.has('s2d-neon/12345/h'), 'пустое письмо с хранением (steret) стирает: новый слушатель ничего не получил, в хранилище пусто');
  n.zakryt(); n2.zakryt();
  // завещание при обрыве: сокет закрылся без DISCONNECT (svyaz.zakryt и обрыв сети шлют только close)
  got.length = 0; const zav = { t: 's2d-neon/u/aaa111/s', m: { v: 0, t: 0 } };
  const iA = WS.vse.length; const a = svyaz(BR, 's2d-neon/u/aaa111/zov', 's2d-neon/u/aaa111/s', kto('a'), () => {}, zav);
  const b = svyaz(BR, ['s2d-neon/u/aaa111/s'], 's2d-neon/u/bbb222/s', kto('b'), () => {}); await zh(40);
  a.poslat({ v: 1, t: 5 }, 's2d-neon/u/aaa111/s', true); await zh(30);
  nado(got.some(([w, , m]) => w === 'b' && m.v === 1), 'друг видит записку «я тут» (u/<id>/s с хранением)');
  const wsA = WS.vse[iA]; // сокет клиента a: обрыв сети снаружи (svyaz потом сам переподключится)
  got.length = 0; wsA.close(); await zh(30);
  nado(got.some(([w, t, m]) => w === 'b' && t === zav.t && m.v === 0) && S.H.has(zav.t) && JSON.parse(td.decode(S.H.get(zav.t).m)).v === 0, 'обрыв без DISCONNECT: завещание {v:0} ушло другу и легло в хранилище');
  a.zakryt(); b.zakryt();
  // DISCONNECT: завещание не уходит (svyaz сам DISCONNECT не шлёт — проверяем сырым клиентом)
  { const sl = await vojti(S.Y, { id: 'sl' }); await sl.shli(SUB('s2d-neon/u/ccc333/s')); sl.sbros();
    const c = await vojti(S.Y, { id: 'c', zav: ZAV('ccc333') }); await c.shli(DISC());
    nado(c.zakryt && !sl.pisma().length && !S.H.has('s2d-neon/u/ccc333/s'), 'после DISCONNECT ящик закрыл сокет, завещание не ушло и не легло в хранилище');
    const c2 = await vojti(S.Y, { id: 'c2', zav: ZAV('ccc333') }); await c2.k.zakryto();
    nado(sl.pisma().some(p => p.t === 's2d-neon/u/ccc333/s' && p.m === '{"v":0}'), 'тот же клиент без DISCONNECT (сокет просто закрылся) — завещание ушло');
    const p = await vojti(S.Y, { id: 'p' }); p.sbros(); await p.shli(PINGREQ()); nado(p.prishlo.length === 1 && p.prishlo[0].tip === 13 && !p.zakryt, 'PINGREQ → PINGRESP, сокет жив'); }
  // доска: записку кладёт хозяин — сокет с завещанием в u/<тот же номер>/s (как druzya.js)
  got.length = 0; const zv = id => ({ t: `s2d-neon/u/${id}/s`, m: { v: 0 } });
  const d1 = svyaz(BR, ['s2d-neon/u/d1/zov', 's2d-neon/doska/+'], 's2d-neon/u/d1/s', kto('d1'), () => {}, zv('d1')), d2 = svyaz(BR, ['s2d-neon/doska/+'], 's2d-neon/u/d2/s', kto('d2'), () => {}, zv('d2')); await zh(40);
  d1.poslat({ v: 1, imya: 'Соня', t: 1 }, 's2d-neon/doska/d1', true); d2.poslat({ v: 1, imya: 'Борис', t: 2 }, 's2d-neon/doska/d2', true); await zh(30);
  nado(got.filter(([w, t]) => w === 'd1' && t === 's2d-neon/doska/d2').length === 1 && got.filter(([w, t]) => w === 'd2' && t === 's2d-neon/doska/d1').length === 1, 'доска: подписка «s2d-neon/doska/+» принята, записки хозяев видят оба');
  got.length = 0; const d3 = svyaz(BR, 's2d-neon/doska/+', 'x', kto('d3'), () => {}); await zh(40);
  nado(new Set(got.filter(([w]) => w === 'd3').map(([, t]) => t)).size === 2, 'новый на доске сразу получает обе хранимые записки');
  d1.zakryt(); d2.zakryt(); d3.zakryt(); h.zakryt(); g.zakryt(); await zh(20);
  // перезапуск ядра: хранимое письмо остаётся (ядро читает хранилище, а не память)
  const S2 = await stend({ hran: S.hran, chasy: S.chasy }); WS.Y = S2.Y; got.length = 0;
  const r = svyaz(BR, 's2d-neon/doska/+', 'x', kto('r'), () => {}); await zh(40); r.zakryt();
  nado(got.filter(([w]) => w === 'r').length === 2 && S2.Y.obem() === [...S.H.values()].reduce((s, q) => s + q.m.length, 0), `перезапуск ядра с тем же хранилищем: хранимые записки доски на месте (${got.length}), obem() из хранилища ${S2.Y.obem()} байт`);
}

// =====================================================================
console.log('b) приватность');
const VOR = ['#', '+', '+/#', '+/+', '+/+/+', '+/+/+/+', '+/+/+/+/+', 's2d-neon/#', 's2d-neon/+', 's2d-neon/+/#', 's2d-neon/+/+/+', 's2d-neon/zh/#', 's2d-neon/zh/+', 's2d-neon/zh/+/+', 's2d-neon/zh/+/+/+',
  's2d-neon/zh/abc12345/#', 's2d-neon/zh/abc12345/+', 's2d-neon/zh/abc12345/1700000000000', 's2d-neon/zh/abc12345/1700000000000/kadr', 's2d-neon/zh/abc12345/1700000000000/#', 's2d-neon/zh_test/#',
  's2d-neon/zh_test/abc12345/1700000000000', 's2d-neon/k/+', 's2d-neon/k/#', 's2d-neon/k/+/x', 's2d-neon/u/+/s', 's2d-neon/u/#', 's2d-neon/u/xyz789/+', 's2d-neon/u/xyz789/#', 's2d-neon/+/h', 's2d-neon/doska/#',
  's2d-neon/doska/+/+', 's2d-neon/zh_ok/+', 's2d-neon/zh_ok/#', '$SYS/#', 's2d-neon', 's2d-neon/', 's2d-neon//#', '#/zh'];
const SEKRETY = [['s2d-neon/zh/abc12345/1700000000000', '{"sob":"журнал"}'], ['s2d-neon/zh/abc12345/1700000000000/kadr', '{"kadr":"x"}'], ['s2d-neon/zh_test/abc12345/1700000000001', '{"sob":1}'],
  ['s2d-neon/k/tajnyjkod2345', '{"d":"progress"}'], ['s2d-neon/u/xyz789/s', '{"v":1}'], ['s2d-neon/12345/h', '{"t":"mayak"}']];
// Судья приватности: список утечек (пусто — приватно). sozdat — фабрика ядра (настоящая или с подменёнными правилами).
async function sudyaPrivatnosti(sozdat) {
  const S = await stend({ sozdat }), ut = [], pis = await vojti(S.Y, { id: 'pisatel' });
  for (const [t, m] of SEKRETY) await pis.shli(PUB(t, m, true));
  const vory = [];
  for (const f of VOR) { const v = await vojti(S.Y, { id: 'vor' }); await v.shli(SUB(f)); vory.push([f, v]);
    if (v.suback()[0] !== 0x80) ut.push(`«${f}»: подписка принята`); if (v.pisma().length) ut.push(`«${f}»: хранимые ${v.pisma().map(p => p.t).join(', ')}`); }
  for (const [f, v] of vory) v.sbros();
  for (const [t, m] of SEKRETY) await pis.shli(PUB(t, m));
  for (const [f, v] of vory) if (v.pisma().length) ut.push(`«${f}»: на лету ${v.pisma().map(p => p.t).join(', ')}`);
  return { ut, S }; }
{ const { ut, S } = await sudyaPrivatnosti(sozdatYashchik);
  nado(!ut.length, `игра не читает чужого: ${VOR.length} фильтров («#», «s2d-neon/#», журналы, «s2d-neon/k/+», «s2d-neon/u/+/s», «+/+/+» …) — SUBACK 0x80, ни хранимых, ни писем на лету` + (ut.length ? ': ' + ut.slice(0, 6).join('; ') : ''));
  const sb = await vojti(S.Y, { id: 'sbor', user: 'sbor', pass: KLYUCH }); await sb.shli(SUB(['s2d-neon/zh/#', 's2d-neon/zh_test/#']));
  const zt = sb.pisma().map(p => p.t).sort();
  nado(sb.connack() === 0 && sb.suback().every(k => k === 0) && zt.length === 3 && zt.includes('s2d-neon/zh/abc12345/1700000000000/kadr'), `сборщик с верным ключом: CONNACK 0, «s2d-neon/zh/#» и «zh_test/#» приняты, хранимых журналов ${zt.length} из 3`);
  for (const [user, pass, chto] of [['sbor', 'neverno', 'неверный ключ'], ['sbor', null, 'без пароля'], ['sbor', '', 'пустой пароль']]) {
    const v = await vojti(S.Y, { id: 'vor', user, pass }); nado(v.connack() === 4 && v.zakryt && !v.prishlo.some(p => p.tip !== 2), `сборщик, ${chto}: CONNACK 4 и сокет закрыт`); }
  { const S0 = await stend({ klyuch: '' }), v = await vojti(S0.Y, { id: 'vor', user: 'sbor', pass: '' }); nado(v.connack() === 4 && v.zakryt, 'ключ сборщика не задан (SBOR_KLYUCH пуст): «sbor» с пустым паролем — CONNACK 4'); }
  const tel = await vojti(S.Y, { id: 'tel' }); await tel.shli(SUB('s2d-neon/zh_ok/abc12345')); tel.sbros();
  const igr = await vojti(S.Y, { id: 'igr' }); await igr.shli(PUB('s2d-neon/zh_ok/abc12345', '{"est":[1]}', true));
  nado(!tel.pisma().length && !S.H.has('s2d-neon/zh_ok/abc12345') && tel.suback()[0] !== 0x80, 'игра не пишет в zh_ok/<игрок> (ни на лету, ни в хранилище)');
  await sb.shli(PUB('s2d-neon/zh_ok/abc12345', '{"est":[1700000000000]}', true));
  nado(tel.pisma().some(p => p.t === 's2d-neon/zh_ok/abc12345') && S.H.has('s2d-neon/zh_ok/abc12345'), 'сборщик пишет в zh_ok/<игрок>: телефон получил «получил»'); }

// =====================================================================
console.log('c) трубки игры');
const kodText = { druzya: tekstNeon('druzya.js'), onlajn: tekstNeon('onlajn.js'), kopiya: tekstNeon('kopiya.js'), posylka: tekstNeon('posylka.js'), sbor: tekstNeon('logi_sbor.mjs'), zabrat: tekstNeon('zabrat_zhurnaly.mjs') };
// 1) Где в коде игры рождаются трубки: каждое «s2d-neon» в proby/neon/*.js должно быть известным местом (новое место — красное: добавь форму сюда).
{ const fs = await import('node:fs'), izv = [/`s2d-neon\/u\/\$\{id\}\/\$\{k\}`/, /'s2d-neon\/doska\/'/, /'s2d-neon\/k\/' \+ k/, /`s2d-neon\/\$\{kod\}\/h`/, /`s2d-neon\/\$\{kod\}\/\$\{rol === 'h' \? 'g' : 'h'\}`, `s2d-neon\/\$\{kod\}\/\$\{rol\}`/, /TRUBKA = 's2d-neon\/zh'/];
  const chuzhie = [];
  for (const f of fs.readdirSync(NEON).filter(f => /\.m?js$/.test(f) && !f.startsWith('test_'))) for (const [i, s] of tekstNeon(f).split('\n').entries()) {
    if (!/s2d-neon/.test(s)) continue; const kod = s.replace(/\/\/.*$/, '').replace(/\/\*.*?\*\//g, ''); if (!/s2d-neon/.test(kod)) continue; // в комментариях — не трубка
    if (f === 'svyaz.js' && /BroadcastChannel\('s2d-neon'\)/.test(kod)) continue; // канал вкладок, не ящик
    if (!izv.some(r => r.test(kod))) chuzhie.push(`${f}:${i + 1}`); }
  nado(!chuzhie.length, 'все места «s2d-neon» в коде proby/neon — известные формы (druzya u/…, doska/, kopiya k/, onlajn <код>/h|g, posylka zh)' + (chuzhie.length ? ': новые места ' + chuzhie.join(', ') : '')); }
// 2) Хвосты posylka tr(t, k) и tr('x') — ровно те, что сверяем ниже
const HVOSTY = [...new Set([...kodText.posylka.matchAll(/\btr\(t, '(\w+)'\)/g)].map(m => m[1]))].sort();
nado(HVOSTY.join(',') === 'hod1,kadr,otchet,zapusk' && /tr\('x'\)/.test(kodText.posylka) && /const tr = \(t, k\) => `\$\{TRUBKA\}\$\{q === 'test' \? '_test' : ''\}\/\$\{id\}\/\$\{t\}\$\{k \? '\/' \+ k : ''\}`/.test(kodText.posylka),
  `posylka.js: хвосты tr(t, k) — ${HVOSTY.join(', ')}; трубка по умолчанию tr('x'); форма zh(_test)/<игрок>/<время>[/хвост]`);
// 3) Номера и коды так, как их делает игра; доску druzya.js пишет тем же сокетом, чьё завещание — tr(ya.id, 's')
const { igrok } = await import(new URL('posylka.js', NEON)), { novyjKod, chistyj } = await import(new URL('kopiya.js', NEON));
const idDruga = r => r[0].toString(36) + r[1].toString(36); // druzya.js: ya.id
const kodKomnaty = x => String(10000 + x % 90000); // onlajn.js: pozvat
nado(kodText.druzya.includes("id: r[0].toString(36) + r[1].toString(36)") && kodText.onlajn.includes("String(10000 + crypto.getRandomValues(new Uint32Array(1))[0] % 90000)") && /ABC\[x % ABC.length\]/.test(kodText.kopiya) && /'abcdefghjkmnpqrstuvwxyz23456789'\[x % 31\]/.test(kodText.posylka)
  && kodText.druzya.includes("sv.poslat(m, DT + ya.id, true)") && kodText.druzya.includes("{ t: tr(ya.id, 's'), m: { v: 0,"),
  'код игры делает номера так же, как этот тест (друг, комната, копия, игрок журнала); druzya.js пишет doska/<ya.id> сокетом с завещанием tr(ya.id, \'s\')');
const U = 0xFFFFFFFF, IDY = { drug: [idDruga([0, 0]), idDruga([U, U]), idDruga([123456789, 987654321]), ...Array.from({ length: 200 }, () => idDruga(crypto.getRandomValues(new Uint32Array(2))))],
  igrok: Array.from({ length: 200 }, () => igrok({ getItem: () => null, setItem() {} })), kod: [kodKomnaty(0), kodKomnaty(89999), kodKomnaty(U), ...Array.from({ length: 200 }, () => kodKomnaty(crypto.getRandomValues(new Uint32Array(1))[0]))],
  kopiya: [novyjKod(new Uint8Array(12)), novyjKod(new Uint8Array(12).fill(255)), ...Array.from({ length: 200 }, () => novyjKod()), chistyj(' V2M9-3AYM-75FG ')] };
const T13 = String(Date.now());
// Формы трубок игры: [что, трубка, роль, читать?, писать?, завещание сокета] — в нужную сторону.
function formy() { const F = [];
  for (const [i, id] of IDY.drug.entries()) { for (const k of ['zov', 's', 'vyzov', 'rek']) F.push([`друг u/<id>/${k}`, `s2d-neon/u/${id}/${k}`, 'igra', true, true]);
    F.push(['доска doska/<id> своя (завещание u/<id>/s)', `s2d-neon/doska/${id}`, 'igra', null, true, `s2d-neon/u/${id}/s`]);
    F.push(['доска doska/<id> чужая (завещание другого)', `s2d-neon/doska/${id}`, 'igra', null, false, `s2d-neon/u/${IDY.drug[(i + 1) % IDY.drug.length]}/s`]);
    F.push(['доска doska/<id> без завещания', `s2d-neon/doska/${id}`, 'igra', null, false, '']); }
  F.push(['доска: фильтр doska/+', 's2d-neon/doska/+', 'igra', true, false]);
  for (const kod of IDY.kod) for (const r of ['h', 'g']) F.push([`комната <код>/${r}`, `s2d-neon/${kod}/${r}`, 'igra', true, true]);
  for (const kod of IDY.kopiya) { F.push(['копия k/<код>', `s2d-neon/k/${kod}`, 'igra', true, true]); F.push(['копия: слушать k/<код>/x', `s2d-neon/k/${kod}/x`, 'igra', true, null]); }
  for (const id of IDY.igrok) for (const z of ['zh', 'zh_test']) { F.push([`журнал ${z}/<игрок>/<время>`, `s2d-neon/${z}/${id}/${T13}`, 'igra', false, true]); F.push([`журнал ${z}/<игрок>/x (по умолчанию)`, `s2d-neon/${z}/${id}/x`, 'igra', false, true]);
    for (const h of HVOSTY) F.push([`журнал ${z}/<игрок>/<время>/${h}`, `s2d-neon/${z}/${id}/${T13}/${h}`, 'igra', false, true]);
    F.push([`ответ ${z.replace('zh', 'zh_ok')}/<игрок>`, `s2d-neon/${z.replace('zh', 'zh_ok')}/${id}`, 'igra', true, false]); }
  for (const s of ['', '_test']) { F.push(['сборщик: TR + /#', `s2d-neon/zh${s}/#`, 'sbor', true, null]); F.push(['сборщик: TR_OK + /nikto', `s2d-neon/zh_ok${s}/nikto`, 'sbor', true, null]);
    for (const id of IDY.igrok.slice(0, 20)) F.push(['сборщик пишет TR_OK/<игрок>', `s2d-neon/zh_ok${s}/${id}`, 'sbor', null, true]); }
  return F; }
function sudyaTrubok(mPisat, mChitat) { const o = new Map(), formyVidno = new Set();
  for (const [chto, t, rol, chit, pis, zav = ''] of formy()) { formyVidno.add(chto);
    if (chit !== null && mChitat(t, rol) !== chit) o.set(chto, `${t}: читать (${rol}) ${!chit ? 'можно, а не должно' : 'нельзя'}`);
    if (pis !== null && mPisat(t, rol, 1, P, zav) !== pis) o.set(chto, `${t}: писать (${rol}) ${!pis ? 'можно, а не должно' : 'нельзя'}`); }
  return { o: [...o.values()], form: formyVidno.size, trubok: formy().length }; }
const ST = sudyaTrubok(PR.mozhnoPisat, PR.mozhnoChitat);
nado(!ST.o.length, `правила пропускают все формы трубок игры в нужную сторону: форм ${ST.form}, трубок ${ST.trubok} (номера и коды — функциями игры: igrok(), novyjKod(), id друга, код комнаты)` + (ST.o.length ? ': ' + ST.o.slice(0, 5).join('; ') : ''));
nado(['TR + \'/#\'', "TR_OK + '/nikto'", "TR_OK + '/' + id"].every(s => kodText.sbor.includes(s)) && kodText.zabrat.includes("TR + '/#'"), 'фильтры сборщика в logi_sbor.mjs и zabrat_zhurnaly.mjs — те, что сверены в роли sbor (TR/#, TR_OK/nikto, TR_OK/<игрок>)');
{ const B = D.onlajn.brokery[D.posylka.broker || 0]; console.log(`  заметка  сборщик берёт ящик из neon.json (onlajn.brokery[${D.posylka.broker || 0}]: user ${JSON.stringify(B.user)}) — в своём ящике ему нужен user «sbor» и ключ, иначе он войдёт ролью игры и «s2d-neon/zh/#» получит отказ (svyaz.js отказа в SUBACK не видит); и за подписку он получит не больше sbor_stranica=${P.sbor_stranica} писем — нужно стирать собранное и подписываться заново (повторная подписка на тот же фильтр хранимых не шлёт)`); }
// 4) Размеры писем игры против razmer
{ const R = P.razmer, K = D.posylka, bajt = o => te.encode(JSON.stringify(o)).length, o = [];
  const { pismo } = await import(new URL('posylka.js', NEON));
  const sob = Array.from({ length: K.sob_max_vdvoem }, (_, i) => [i * 100, 'ОШИБКА', 'Ошибка скрипта: '.repeat(8).slice(0, 120) + ' main.js:' + i]);
  const partiya = pismo(K, { v: D.versiya, id: 'abcdefgh', t: 1.8e12, ur: '5.3 переигровка', itog: 2, dlit: 600, kasaniy: 999, L: [[0, 'партия', '']].concat(sob.map(e => [e[0] + 1.8e12, e[1], e[2]])), oshibok: 3, ua: 'x'.repeat(140), sost: { set: 1 } });
  const kadr = { t: 1.8e12, kadr: 'data:image/jpeg;base64,' + 'A'.repeat(K.kadr_max) }, otchet = { v: D.versiya, id: 'abcdefgh', t: 1.8e12, otchet: 'ё'.repeat(K.otchet_max + 3) };
  const zapiska = { v: 1, im: 4294967295, imya: '😀'.repeat(12), t: 1.8e12 }, doska = zapiska;
  const rek = { imya: '😀'.repeat(12), rek: Object.fromEntries(Array.from({ length: 200 }, (_, i) => [`${i}.${i % 5}`, 99999])) };
  for (const [chto, vid, n] of [['партия (500 событий по 150 знаков кириллицы)', 'zhurnal', bajt(partiya)], ['снимок поля kadr_max', 'zhurnal', bajt(kadr)], ['отчёт otchet_max кириллицей', 'zhurnal', bajt(otchet)],
    ['записка «я тут»', 'drug', bajt(zapiska)], ['записка доски', 'doska', bajt(doska)], ['рекорды 200 уровней', 'drug', bajt(rek)]]) if (n > R[vid]) o.push(`${chto}: ${n} > ${R[vid]}`); else console.log(`  мера  ${chto}: ${n} байт ≤ ${vid} ${R[vid]}`);
  nado(!o.length, 'письма игры в пределах razmer по видам' + (o.length ? ': ' + o.join('; ') : '')); }
// 5) Живой прогон: настоящие druzya.js, onlajn.js, kopiya.js, posylka.js и сборщик через ядро
const LS = new Map(), SS = new Map(), noop = () => {}, hranLS = M_ => ({ getItem: k => M_.has(k) ? M_.get(k) : null, setItem: (k, v) => M_.set(k, String(v)), removeItem: k => M_.delete(k), key: i => [...M_.keys()][i], get length() { return M_.size; } });
// пустышка DOM: любое свойство — снова пустышка, вызов — пустышка, присвоение запоминается (innerHTML меню onlajn.js читаем)
const pust = () => { const s = new Map(); return new Proxy(function () {}, { get: (_, k) => { if (k === Symbol.toPrimitive) return () => ''; if (typeof k === 'symbol' || k === 'then') return undefined; if (!s.has(k)) s.set(k, pust()); return s.get(k); }, set: (_, k, v) => { s.set(k, v); return true; }, apply: () => pust() }); };
Object.assign(globalThis, { window: globalThis, localStorage: hranLS(LS), sessionStorage: hranLS(SS), document: { hidden: false, addEventListener: noop, createElement: () => pust(), body: pust(), querySelector: () => null, getElementById: () => null }, location: { origin: 'http://x', pathname: '/neon/', search: '' }, history: { replaceState: noop } });
if (!globalThis.addEventListener) globalThis.addEventListener = noop;
if (!globalThis.navigator) globalThis.navigator = { userAgent: 'node' }; // Node 20: navigator ещё нет (posylka.js и druzya.js читают webdriver и userAgent)
const zhiv = { druzya: 0, onlajn: 0, kopiya: 0, posylka: 0 };
{ const S = await stend(); WS.Y = S.Y; WS.zhurnal.length = 0; const setI = globalThis.setInterval; globalThis.setInterval = () => 0; // записки по часам не нужны
  // старая записка на доске (её хозяин положил свою, время в ней — 15 дней назад): druzya.js (doska.dni) пробует её стереть — ящик тихо отказывает
  { const st = await vojti(S.Y, { id: 'star', zav: ZAV('staryj1') }); await st.shli(PUB('s2d-neon/doska/staryj1', JSON.stringify({ v: 1, imya: 'Старый', t: Date.now() - (D.onlajn.druzya.doska.dni + 1) * 864e5 }), true)); await st.shli(DISC()); }
  const { sozdatDruzej } = await import(new URL('druzya.js', NEON)); let zvali = null;
  const A = sozdatDruzej({ D, $: () => null, Q: new URLSearchParams('profil=a'), zovut: m => {}, obnovit: noop }); await zh(50);
  const a = A.ya(); const B = sozdatDruzej({ D, $: () => null, Q: new URLSearchParams(`profil=b&drug_id=${a.id}&im=5&imya=A`), zovut: m => { zvali = m; }, obnovit: noop });
  await zh(1700); // B шлёт «добавь меня» через 1,5 с, A добавляет B и переподключается
  const b = B.ya();
  A.pozvat(b.id, '12345', 0); A.vyzovPoslat(17, 4321); A.rekPoslat({ '1.1': 12, '5.3': 40 }); await zh(80);
  nado(A.spisok().some(d => d.id === b.id) && B.spisok().some(d => d.id === a.id), `druzya.js: A и B в друзьях друг у друга (ссылка ?drug_id= и ответное письмо в u/<id>/zov)`);
  nado(B.vSeti(a.id) && A.vSeti(b.id), 'druzya.js: оба видят друг друга «в сети» (записка u/<id>/s с хранением)');
  nado(zvali && zvali.kod === '12345' && B.vyzovDruga(17) && B.vyzovDruga(17).t === 4321 && B.rekDruzej()['1.1'] && B.rekDruzej()['1.1'].t === 12, 'druzya.js: приглашение (zov с кодом комнаты), вызов дня (vyzov) и рекорды (rek) дошли до друга');
  // третий телефон, не друг: видит A и B на доске, старой записки не показывает
  const C = sozdatDruzej({ D, $: () => null, Q: new URLSearchParams('profil=c'), zovut: noop, obnovit: noop }); await zh(300); let htmlC = '', oshC = '';
  try { htmlC = C.html(); } catch (e) { oshC = e.message; }
  const steretChuzhoe = WS.zhurnal.filter(z => z.tip === 'pub' && z.t === 's2d-neon/doska/staryj1' && z.n === 0).length;
  nado(S.H.has('s2d-neon/doska/' + a.id) && S.H.has('s2d-neon/doska/' + b.id) && htmlC.includes(a.imya) && htmlC.includes(b.imya) && !oshC,
    `druzya.js: своя записка каждого лежит на доске (сокет с завещанием u/<id>/s), третий телефон видит A и B в «Игроках»` + (oshC ? ` (html упал: ${oshC})` : ''));
  nado(steretChuzhoe >= 1 && S.H.has('s2d-neon/doska/staryj1') && !htmlC.includes('Старый') && S.Y.schet.otkaz_pis === steretChuzhoe,
    `druzya.js: старую чужую записку телефоны пытались стереть (${steretChuzhoe} раз) — ящик тихо отказал (otkaz_pis ${S.Y.schet.otkaz_pis}), записка осталась до срока ${P.hranit_dnej.doska} д, игра её не показывает и не падает`);
  zhiv.druzya = 1;
  // onlajn.js: хозяин (через posleObnov → pozvat с тем же кодом) кладёт маяк; друг по коду видит «игра есть»; обрыв хозяина — завещание «маяк net»
  { const { sozdat } = await import(new URL('onlajn.js', NEON)); const el = () => { const E = {}; return id => E[id] || (E[id] = pust()); };
    const c0 = $ => ({ D, $, OT: { z: noop, spisok: () => [] }, novaya: noop, menu: noop, S: () => null, P: () => null, otchet: noop, obnovit: noop });
    const $h = el(), $g = el(), kod = '54321', hT = `s2d-neon/${kod}/h`;
    const iH = WS.vse.length; const ONh = sozdat(c0($h)); LS.set('neon_obnov', JSON.stringify({ rol: 'h', kod, b: 0, ot: D.versiya, t: Date.now() })); const poshel = ONh.posleObnov(); await zh(200);
    const wsH = WS.vse.slice(iH).find(w => w.zavT === hT), m0 = S.H.has(hT) && JSON.parse(td.decode(S.H.get(hT).m));
    nado(poshel && wsH && m0 && m0.t === 'mayak' && !m0.net && m0.tm > 0, `onlajn.js: хозяин комнаты ${kod} на связи с завещанием в ${hT}, маяк {t:'mayak', tm} лежит с хранением`);
    const ONg = sozdat(c0($g)); ONg.voiti(kod); await zh(300); const daG = String($g('menu').innerHTML || '').includes('k5 da');
    nado(daG, 'onlajn.js: друг вошёл по коду — маяк пришёл, на экране «игра найдена» (k5 da)');
    wsH.close(); await zh(100); const m1 = S.H.has(hT) && JSON.parse(td.decode(S.H.get(hT).m)); const netG = String($g('menu').innerHTML || '').includes('k5 net');
    nado(m1 && m1.t === 'mayak' && m1.net === 1 && netG, `onlajn.js: обрыв хозяина без DISCONNECT — завещание «маяк net» легло в ${hT}, у друга экран «такой игры нет» (k5 net)`);
    zhiv.onlajn = 1; try { ONh.menu(); } catch (_) {} }
  // kopiya.js: копия с одного телефона, возврат на другом
  const { sozdatKopiyu } = await import(new URL('kopiya.js', NEON));
  LS.set('neon_lestnica', '{"rekord":9}'); LS.set('neon_zvezdy', '{"1.1":3}'); const K1 = sozdatKopiyu({ D, Q: new URLSearchParams('') }), kod1 = K1.kod(); K1.sohranit(); await zh(80);
  const bylo = new Map(LS); LS.clear(); const K2 = sozdatKopiyu({ D, Q: new URLSearchParams('') }); const otv = await new Promise(r => K2.zabrat(kod1.toUpperCase().match(/.{1,4}/g).join('-'), r));
  nado(otv === 'ok' && LS.get('neon_lestnica') === '{"rekord":9}' && K2.kod() === kod1, `kopiya.js: копия ушла в s2d-neon/k/<код>, новый телефон по коду вернул прогресс (${otv})`);
  for (const [k, v] of bylo) if (!LS.has(k)) LS.set(k, v); zhiv.kopiya = 1;
  // posylka.js + сборщик (как logi_sbor.mjs: TR/#, ответ в TR_OK/<игрок>)
  const { sozdatPosylku } = await import(new URL('posylka.js', NEON)); const sobrano = new Map(); let sb = null;
  sb = svyaz({ url: BR.url, user: 'sbor', pass: KLYUCH }, 's2d-neon/zh/#', 's2d-neon/zh/nikto', (m, t) => { sobrano.set(t, m); const [, , id, vr, vid] = t.split('/'); if (!vid && /^\d{13}$/.test(vr)) sb.poslat({ est: [+vr] }, 's2d-neon/zh_ok/' + id, true); }, noop);
  const Ps = sozdatPosylku({ D, Q: new URLSearchParams(''), OT: { spisok: () => [[Date.now() - 5000, 'партия', '1.1'], [Date.now() - 100, 'тормоз', '300 мс']], oshibok: () => 0 } });
  Ps.zapusk({ partij: 0, urovnej: 0, yazyk: 'ru' }); Ps.hod1({ sek: 2.5 }); const p = Ps.partiya({ ur: '1.1', itog: 2, dlit: 30, kasaniy: 5 }, null); const ot = Ps.otchet('Сообщить об ошибке: тест');
  await zh(D.posylka.zapusk_s * 1000 + 300); const otOk = await ot;
  const vidy = [...sobrano.keys()].map(t => t.split('/').slice(4).join('/') || 'partiya').sort();
  nado(vidy.join(',') === 'hod1,otchet,partiya,zapusk' && otOk === true, `posylka.js: сборщик в роли sbor получил письма партии, отчёта, запуска и первого хода (${vidy.join(', ')})`);
  nado(Ps.zapas().length === 0 && S.H.has('s2d-neon/zh_ok/' + Ps.id), 'posylka.js: ответ сборщика в zh_ok/<игрок> дошёл — телефон очистил запас неподтверждённых писем');
  sb.zakryt(); zhiv.posylka = 1; globalThis.setInterval = setI;
  // журнал трубок: всё, что живые клиенты игры слали ящику (с завещанием своего сокета)
  const igra = WS.zhurnal.filter(z => z.rol === 'igra'), plohie = [], ozhid = [];
  for (const z of WS.zhurnal) { const ok = z.tip === 'ne_odin_paket' ? false : z.tip === 'sub' ? PR.mozhnoChitat(z.t, z.rol) : PR.mozhnoPisat(z.t, z.rol, z.n, P, z.zav);
    if (!ok) (z.tip === 'pub' && z.t === 's2d-neon/doska/staryj1' && z.n === 0 ? ozhid : plohie).push(`${z.tip} ${z.t} (${z.rol}, ${z.n} б)`); }
  const norm = t => t.replace(/\/u\/[a-z0-9]+\//, '/u/<id>/').replace(/\/doska\/[a-z0-9]+$/, '/doska/<id>').replace(/\/k\/[a-z0-9]+/, '/k/<код>').replace(/\/(zh|zh_ok)\/[a-z0-9]+/, '/$1/<игрок>').replace(/\/\d{13}/, '/<время>').replace(/\/\d{5}\//, '/<код>/');
  WS.formyZhivye = [...new Set(WS.zhurnal.map(z => `${z.tip} ${norm(z.t)} (${z.rol})`))].sort();
  console.log('  мера  живые трубки: ' + WS.formyZhivye.join('; '));
  const sc = S.Y.schet;
  nado(!plohie.length && sc.otkaz_chit === 0 && sc.otkaz_pis === ozhid.length && sc.chastota === 0 && sc.otkaz_mesto === 0 && sc.otkaz_ip === 0,
    `живой прогон: ${WS.zhurnal.length} действий клиентов игры (${igra.length} в роли игры), ${WS.formyZhivye.length} форм, каждое письмо — один пакет; отказов ядра нет, кроме ${ozhid.length} стираний чужой старой записки (otkaz_chit ${sc.otkaz_chit}, otkaz_pis ${sc.otkaz_pis}, chastota ${sc.chastota}, otkaz_mesto ${sc.otkaz_mesto}, otkaz_ip ${sc.otkaz_ip})` + (plohie.length ? ': ' + plohie.slice(0, 5).join('; ') : '')); }

// =====================================================================
console.log('d) пределы');
{ const S = await stend(), sl = await vojti(S.Y, { id: 'sl' }); await sl.shli(SUB(['s2d-neon/doska/+', 's2d-neon/12345/h'])); sl.sbros();
  const w = await vojti(S.Y, { id: 'w', zav: ZAV('a1') }); await w.shli(PUB('s2d-neon/doska/a1', 'x'.repeat(P.razmer.doska))); await w.shli(PUB('s2d-neon/doska/a1', 'x'.repeat(P.razmer.doska + 1)));
  nado(sl.pisma().length === 1 && sl.pisma()[0].m.length === P.razmer.doska && S.Y.schet.otkaz_pis === 1, `razmer: своя записка доски ${P.razmer.doska} байт прошла, ${P.razmer.doska + 1} — нет`);
  const sb = await vojti(S.Y, { id: 'sb', user: 'sbor', pass: KLYUCH }); await sb.shli(SUB('s2d-neon/zh/#')); sb.sbros();
  await w.shli(PUB('s2d-neon/zh/abcdefgh/1700000000000', 'z'.repeat(P.razmer.zhurnal))); await w.shli(PUB('s2d-neon/zh/abcdefgh/1700000000001', 'z'.repeat(P.razmer.zhurnal + 1)));
  nado(sb.pisma().length === 1 && sb.pisma()[0].m.length === P.razmer.zhurnal && !w.zakryt, `razmer: журнал ${P.razmer.zhurnal} байт дошёл до сборщика, на байт больше — нет; сокет жив`);
  const big = M.paket(0x30, M.str('s2d-neon/12345/h'), new Uint8Array(P.paket_max - 18 + 1)); const w2 = await vojti(S.Y, { id: 'w2' }); await w2.shli(big.subarray(0, 10));
  nado(w2.zakryt, `paket_max: пакет с длиной ${P.paket_max + 1} закрывает сокет по заголовку (не дожидаясь тела)`);
  const w3 = await vojti(S.Y, { id: 'w3' }); await w3.shli(M.paket(0x30, M.str('s2d-neon/12345/h'), new Uint8Array(P.paket_max - 18))); nado(!w3.zakryt, `paket_max: пакет ровно ${P.paket_max} байт тела принят`);
  // ведро: часы стоят — проходит zapas писем, дальше pisem_v_sek в секунду (каждое письмо — своё сообщение)
  sl.sbros(); const v = await vojti(S.Y, { id: 'v' }); for (let i = 0; i < P.zapas + 50; i++) await v.shli(PUB('s2d-neon/12345/h', '{"i":' + i + '}'));
  const n1 = sl.pisma().length; S.chasy.t += 1000; for (let i = 0; i < P.pisem_v_sek + 10; i++) await v.shli(PUB('s2d-neon/12345/h', '{}'));
  const n2 = sl.pisma().length - n1;
  nado(n1 === P.zapas && n2 === P.pisem_v_sek && S.Y.schet.chastota === 60 && !v.zakryt, `ведро: из ${P.zapas + 50} писем сразу прошло ${n1}, через секунду из ${P.pisem_v_sek + 10} — ${n2}; лишние отброшены, сокет жив`);
  S.chasy.t += 10000;
  const fl = await vojti(S.Y, { id: 'fl' }); await fl.shli(SUB(Array.from({ length: P.podpisok }, (_, i) => `s2d-neon/u/p${i}/s`))); await fl.shli(SUB('s2d-neon/u/lishnij/s', 3)); const kody = fl.suback();
  const f2 = await vojti(S.Y, { id: 'f2' }); await f2.shli(SUB(Array.from({ length: P.podpisok + 1 }, (_, i) => `s2d-neon/u/p${i}/s`)));
  nado(kody.length === P.podpisok + 1 && kody.slice(0, P.podpisok).every(k => k === 0) && kody[P.podpisok] === 0x80 && !fl.zakryt && f2.zakryt && !f2.suback().length,
    `podpisok: ${P.podpisok} подписок приняты, ${P.podpisok + 1}-я отдельным пакетом — 0x80; ${P.podpisok + 1} фильтров в одном SUBSCRIBE — сокет закрыт`);
  // срок хранения с подставными часами
  const S2 = await stend(), t0 = S2.chasy.t, hw = await vojti(S2.Y, { id: 'hw' }); await hw.shli(PUB('s2d-neon/12345/h', '{"t":"mayak"}', true)); await hw.shli(PUB('s2d-neon/k/abcdefgh2345', '{"d":1}', true));
  const den = P.hranit_dnej.komnata * 864e5; S2.chasy.t = t0 + den - 1; let q = await vojti(S2.Y, { id: 'q' }); await q.shli(SUB('s2d-neon/12345/h')); const do_ = q.pisma().length;
  S2.chasy.t = t0 + den; q = await vojti(S2.Y, { id: 'q2' }); await q.shli(SUB('s2d-neon/12345/h')); const posle = q.pisma().length;
  const ub = await S2.Y.chistit();
  nado(do_ === 1 && posle === 0 && ub === 1 && !S2.H.has('s2d-neon/12345/h') && S2.H.has('s2d-neon/k/abcdefgh2345') && S2.Y.obem() === 7, `срок: комнату (${P.hranit_dnej.komnata} д) отдаёт до срока, после — нет; chistit() стёр 1 письмо, копию (${P.hranit_dnej.kopiya} д) оставил, obem ${S2.Y.obem()}`);
  S2.chasy.t = t0 + P.hranit_dnej.kopiya * 864e5; nado(await S2.Y.chistit() === 1 && S2.H.size === 0 && S2.Y.obem() === 0, 'срок: копия стирается через hranit_dnej.kopiya, obem 0'); }

// =====================================================================
console.log('e) кодек');
{ const S = await stend(); const pl = [];
  const bit = [['обрезанный CONNECT (тело кончилось до номера клиента)', M.paket(0x10, M.str('MQTT'), [4, 2, 0, 30], [0, 9, 65])],
    ['строка длиннее тела (длина имени протокола 200)', M.paket(0x10, [0, 200], te.encode('MQTT'), [4, 2, 0, 30])],
    ['не MQTT 3.1.1 (MQIsdp)', M.paket(0x10, M.str('MQIsdp'), [3, 2, 0, 30], M.str('x'))],
    ['не MQTT: длина в 5 байтах продолжения', new Uint8Array([0x10, 0xFF, 0xFF, 0xFF, 0xFF, 0x7F])],
    ['не MQTT: PUBLISH до CONNECT', PUB('s2d-neon/12345/h', '{}')],
    ['не MQTT: текст HTTP', te.encode('GET / HTTP/1.1\r\nHost: x\r\nUpgrade: websocket\r\n\r\n'.repeat(3))],
    ['CONNECT кусками: первый кусок (пакет не целый)', CONN().subarray(0, 5)],
    ['пустое сообщение', new Uint8Array(0)],
    ['CONNECT + SUBSCRIBE + PINGREQ в одном сообщении', M.sklejka(CONN({ id: 'dva' }), SUB('s2d-neon/54321/h'), PINGREQ())]];
  for (const [chto, b] of bit) { const c = syroj(S.Y); await c.shli(b); if (!c.zakryt || c.connack() !== null) pl.push(chto); }
  const posle = [['SUBSCRIBE: строка длиннее тела', M.paket(0x82, [0, 1], [0, 50], te.encode('s2d'))], ['PUBLISH: трубка длиннее тела', M.paket(0x30, [0, 90], te.encode('s2d-neon'))], ['второй CONNECT', CONN()],
    ['PUBLISH + PINGREQ в одном сообщении', M.sklejka(PUB('s2d-neon/12345/g', '{}'), PINGREQ())], ['PUBLISH и начало следующего', M.sklejka(PUB('s2d-neon/12345/g', '{}'), PINGREQ().subarray(0, 1))],
    ['PUBLISH кусками (первые 4 байта)', PUB('s2d-neon/12345/g', '{}').subarray(0, 4)]];
  const sl = await vojti(S.Y, { id: 'slg' }); await sl.shli(SUB('s2d-neon/12345/g')); sl.sbros();
  for (const [chto, b] of posle) { const c = await vojti(S.Y); await c.shli(b); if (!c.zakryt) pl.push(chto); }
  nado(!pl.length && !sl.pisma().length, `битые пакеты и «не ровно один пакет в сообщении» закрывают сокет: ${bit.length + posle.length} видов, из склеенных ни одно письмо не ушло` + (pl.length ? '; не закрыли: ' + pl.join(', ') : ''));
  // по 1 байту: прежде ядро склеивало, теперь первый же байт — не целый пакет
  const c1 = syroj(S.Y), vse = M.sklejka(CONN({ id: 'po1' }), SUB('s2d-neon/12345/h')); for (const x of vse) await c1.shli(new Uint8Array([x]));
  nado(c1.zakryt && c1.connack() === null, `пакеты по 1 байту (${vse.length} сообщений): сокет закрыт на первом, CONNACK не было`);
  const a = await vojti(S.Y, { id: 'a' }), b = await vojti(S.Y, { id: 'b' }); await b.shli(SUB('s2d-neon/12345/g')); b.sbros(); await a.shli(PUB('s2d-neon/12345/g', '{"zhiv":1}'));
  nado(b.pisma().length === 1 && neobrabotano === 0, `ядро живо после битых пакетов: письмо дошло, необработанных отказов ${neobrabotano}, открытых сокетов ${S.Y.sokety()}`);
  const big = syroj(S.Y); await big.shli(CONN({ id: 'big' })); await big.shli(PUB('s2d-neon/12345/g', 'ж'.repeat(150)));
  nado(big.connack() === 0 && !big.zakryt && sl.pisma().some(p => p.m === 'ж'.repeat(150)), 'пакет с длиной в 2 байтах (тело > 127) одним сообщением принят');
  const r = M.razobrat(M.sklejka(PINGREQ(), PINGREQ().subarray(0, 1)), 100); nado(r.pakety.length === 1 && r.hvost.length === 1 && !r.oshibka, 'razobrat: целый пакет + начало следующего — остаток в hvost (ядро такое сообщение закрывает)'); }

// =====================================================================
console.log('g) новое ядро: хранилище, подписки, доска, пределы, сборщик, тишина');
// g1 хранилище без обхода: 50 000 писем лежат, подписка на точную трубку — один vzyat; на доску — один svezhie на doska_pokaz записок
{ const hran = hranilishche(), N = 50000, t0 = 1.8e12;
  for (let i = 0; i < N; i++) { const t = i % 10 === 0 ? `s2d-neon/doska/n${i}` : `s2d-neon/u/n${i}/s`; hran.H.set(t, { m: te.encode(`{"i":${i}}`), do: t0 + 864e5 + i }); }
  const S = await stend({ hran }); const v0 = hran.vsegoVyz(), obem0 = hran.vyz.obem;
  const c = await vojti(S.Y, { id: 'tochno' }); await c.shli(SUB('s2d-neon/u/n12345/s'));
  nado(hran.vyz.vzyat === 1 && hran.vsegoVyz() - v0 === 1 && c.pisma().length === 1 && c.pisma()[0].m === '{"i":12345}', `${N} писем в хранилище: подписка на точную трубку — ровно один вызов хранилища (vzyat ${hran.vyz.vzyat}, всего ${hran.vsegoVyz() - v0}), письмо пришло`);
  const d = await vojti(S.Y, { id: 'doska' }); await d.shli(SUB('s2d-neon/doska/+')); const prishli = d.pisma().map(p => JSON.parse(p.m).i);
  nado(hran.vyz.svezhie === 1 && hran.vsegoVyz() - v0 === 2 && prishli.length === P.doska_pokaz && Math.min(...prishli) === N - 10 * P.doska_pokaz,
    `доска при ${N / 10} записках: один svezhie, новому слушателю ${prishli.length} = doska_pokaz самых свежих (старшая из них — №${Math.min(...prishli)})`);
  nado(obem0 === 1 && !('spisok' in hran) && S.Y.obem() === [...hran.H.values()].reduce((s, q) => s + q.m.length, 0), `ядро при запуске спросило obem() один раз (${S.Y.obem()} байт) и не обходит письма (spisok у хранилища нет)`); }
// g3 повторные подписки и копии фильтра
{ const S = await stend(), h = S.hran; const pis = await vojti(S.Y, { id: 'pis' }); await pis.shli(PUB('s2d-neon/u/a/s', '{"v":1}', true));
  const f = 's2d-neon/u/a/s', v0 = h.vsegoVyz();
  const c16 = await vojti(S.Y, { id: 'k16' }), pak16 = SUB(Array(16000).fill(f)); await c16.shli(pak16);
  nado(c16.zakryt && !c16.suback().length && !c16.pisma().length && h.vsegoVyz() === v0, `16 000 копий фильтра «${f}» в одном SUBSCRIBE (${pak16.length} байт < paket_max): сокет закрыт, обращений к хранилищу ${h.vsegoVyz() - v0}`);
  const c400 = await vojti(S.Y, { id: 'k400' }); await c400.shli(SUB(Array(P.podpisok).fill(f)));
  nado(!c400.zakryt && c400.suback().length === P.podpisok && c400.suback().every(k => k === 0) && c400.pisma().length === 1 && h.vsegoVyz() - v0 === 1, `${P.podpisok} копий фильтра в одном SUBSCRIBE: SUBACK ${c400.suback().length}, хранимое письмо одно, обращений к хранилищу ${h.vsegoVyz() - v0}`);
  const v1 = h.vsegoVyz(), r = await vojti(S.Y, { id: 'r1000' }); let i = 0; for (; i < 1000 && !r.zakryt; i++) await r.shli(SUB(f, i + 1));
  nado(r.zakryt && i < 1000 && r.pisma().length === 1 && h.vsegoVyz() - v1 === 1, `1000 повторных подписок подряд (часы стоят): ведро закрыло сокет на ${i}-й, хранимое письмо пришло один раз, обращений к хранилищу ${h.vsegoVyz() - v1}`);
  const v2 = h.vsegoVyz(), r2 = await vojti(S.Y, { id: 'r1000b' }); for (let j = 0; j < 1000; j++) { S.chasy.t += 1000; await r2.shli(SUB(f, j + 1)); }
  nado(!r2.zakryt && r2.suback().length === 1000 && r2.pisma().length === 1 && h.vsegoVyz() - v2 === 1, `1000 повторных подписок по одной в секунду: SUBACK 1000, хранимое письмо пришло один раз, обращений к хранилищу ${h.vsegoVyz() - v2}`);
  // подписка тоже из ведра: после zapas писем подписка закрывает сокет
  const vb = await vojti(S.Y, { id: 'vb' }); for (let j = 0; j < P.zapas; j++) await vb.shli(PUB('s2d-neon/12345/g', '{}')); await vb.shli(SUB('s2d-neon/12345/h'));
  nado(vb.zakryt && !vb.suback().length, `SUBSCRIBE берёт из ведра (1 + фильтров/20): после ${P.zapas} писем при стоящих часах подписка закрыла сокет`); }
// g4 доска: судья — чужую записку нельзя ни положить, ни стереть; свою можно; без завещания нельзя
async function sudyaDoski(sozdat) { const S = await stend({ sozdat }), o = [], DT = 's2d-neon/doska/';
  const sl = await vojti(S.Y, { id: 'sl' }); await sl.shli(SUB(DT + '+'));
  const hoz = await vojti(S.Y, { id: 'hoz', zav: ZAV('aaa1') }), chuzh = await vojti(S.Y, { id: 'chuzh', zav: ZAV('bbb2') }), bez = await vojti(S.Y, { id: 'bez' });
  await hoz.shli(PUB(DT + 'aaa1', '{"imya":"Соня"}', true)); if (!S.H.has(DT + 'aaa1')) o.push('свою записку положить нельзя');
  sl.sbros(); await chuzh.shli(PUB(DT + 'aaa1', '{"imya":"Вор"}', true)); if (sl.pisma().length || td.decode(S.H.get(DT + 'aaa1')?.m || new Uint8Array()) !== '{"imya":"Соня"}') o.push('чужую записку переписали');
  await chuzh.shli(PUB(DT + 'aaa1', '', true)); if (!S.H.has(DT + 'aaa1')) o.push('чужую записку стёрли');
  await bez.shli(PUB(DT + 'ccc3', '{"imya":"Без"}', true)); if (S.H.has(DT + 'ccc3') || sl.pisma().length) o.push('без завещания записку положили');
  await bez.shli(PUB(DT + 'aaa1', '', true)); if (!S.H.has(DT + 'aaa1')) o.push('без завещания чужую стёрли');
  await hoz.shli(PUB(DT + 'aaa1', '', true)); if (S.H.has(DT + 'aaa1')) o.push('свою записку стереть нельзя');
  return { o, S }; }
{ const { o, S } = await sudyaDoski(sozdatYashchik);
  nado(!o.length && S.Y.schet.otkaz_pis === 4, `доска: свою записку хозяин (завещание u/<id>/s) кладёт и стирает; чужую нельзя ни переписать, ни стереть; без завещания — нельзя (отказов ${S.Y.schet.otkaz_pis})` + (o.length ? ': ' + o.join('; ') : ''));
  const sb = await vojti(S.Y, { id: 'sb', user: 'sbor', pass: KLYUCH }), hoz = await vojti(S.Y, { id: 'hoz2', zav: ZAV('ddd4') }); await hoz.shli(PUB('s2d-neon/doska/ddd4', '{"imya":"Д"}', true));
  await sb.shli(PUB('s2d-neon/doska/ddd4', '', true)); const sbSter = !S.H.has('s2d-neon/doska/ddd4'); await sb.shli(PUB('s2d-neon/doska/eee5', '{"imya":"Е"}', true));
  nado(sbSter && S.H.has('s2d-neon/doska/eee5'), 'доска: сборщик (с ключом) записку стирает и кладёт'); }
// заметка: «хозяин» записки — тот, кто назвал своим завещанием u/<id>/s; номер виден на доске, назвать его может любой
{ const S = await stend(), hoz = await vojti(S.Y, { id: 'hoz', zav: ZAV('zhertva1') }); await hoz.shli(PUB('s2d-neon/doska/zhertva1', '{"imya":"Соня"}', true));
  const sl = await vojti(S.Y, { id: 'sl' }); await sl.shli(SUB('s2d-neon/u/zhertva1/s')); sl.sbros();
  const vor = await vojti(S.Y, { id: 'vor', zav: { t: 's2d-neon/u/zhertva1/s', m: '{"v":0,"vor":1}', hranit: true } }); await vor.shli(PUB('s2d-neon/doska/zhertva1', '', true)); const ster = !S.H.has('s2d-neon/doska/zhertva1');
  await vor.shli(PUB('s2d-neon/doska/zhertva1', '{"imya":"Подделка"}', true)); const podd = S.H.has('s2d-neon/doska/zhertva1') && td.decode(S.H.get('s2d-neon/doska/zhertva1').m).includes('Подделка'); await vor.k.zakryto();
  const z = `доска: сокет, назвавший завещанием чужую трубку s2d-neon/u/<номер с доски>/s, ${ster ? 'СТЁР' : 'не стёр'} чужую записку и ${podd ? 'ПОЛОЖИЛ' : 'не положил'} подделку; при его обрыве завещание легло в трубку жертвы: ${sl.pisma().some(p => p.m.includes('"vor":1')) ? 'да' : 'нет'}`;
  console.log('  заметка  ' + z); zametki.push(z); }
// сроки доски и журнала; doska_pokaz отдельно не нужен — выше; срок по виду трубки
{ const S = await stend(), t0 = S.chasy.t, hoz = await vojti(S.Y, { id: 'hoz', zav: ZAV('srok1') }), sb = await vojti(S.Y, { id: 'sb', user: 'sbor', pass: KLYUCH }), w = await vojti(S.Y, { id: 'w' });
  await hoz.shli(PUB('s2d-neon/doska/srok1', '{"t":1}', true)); await w.shli(PUB('s2d-neon/zh/abcdefgh/1700000000000', '{"sob":1}', true));
  const vidno = async (f, rol) => { const c = await vojti(S.Y, rol === 'sbor' ? { id: 's', user: 'sbor', pass: KLYUCH } : { id: 'i' }); await c.shli(SUB(f)); return c.pisma().length; };
  const r = []; for (const [dn, f, rol] of [[P.hranit_dnej.doska, 's2d-neon/doska/+', 'igra'], [P.hranit_dnej.zhurnal, 's2d-neon/zh/#', 'sbor']]) {
    S.chasy.t = t0 + dn * 864e5 - 1; const a = await vidno(f, rol); S.chasy.t = t0 + dn * 864e5; const b = await vidno(f, rol); r.push([dn, a, b]); }
  nado(P.hranit_dnej.doska === D.onlajn.druzya.doska.dni && P.hranit_dnej.zhurnal === 3 && r.every(([, a, b]) => a === 1 && b === 0), `сроки: записка доски живёт ${r[0][0]} д, журнал ${r[1][0]} д (за миг до срока видно, в срок — нет)`);
  nado(P.hranit_dnej.doska === D.onlajn.druzya.doska.dni, `срок доски в ящике (${P.hranit_dnej.doska} д) равен сроку в игре (doska.dni ${D.onlajn.druzya.doska.dni} д)`); }
// g5 пределы: комнаты, сокеты с адреса, место на адрес за сутки, общий потолок, завещание из ведра
{ const S = await stend(); const kod = i => `s2d-neon/${10000 + i}/h`;
  const c = await vojti(S.Y, { id: 'k' }); await c.shli(SUB([kod(1), kod(2), kod(3), kod(4), kod(5)])); await c.shli(SUB(kod(6), 2));
  const k1 = c.suback(), sb = await vojti(S.Y, { id: 'sb', user: 'sbor', pass: KLYUCH }); await sb.shli(SUB([1, 2, 3, 4, 5, 6].map(kod)));
  nado(P.komnat === 4 && k1.join(',') === '0,0,0,0,128,128' && sb.suback().every(k => k === 0), `komnat: ${P.komnat} комнаты на сокет приняты, пятая и шестая — 0x80 (${k1.join(',')}); сборщику предел не мешает`);
  await c.shli(UNSUB(kod(1))); await c.shli(SUB(kod(7), 3)); const k2 = c.suback().slice(-1)[0];
  // мера перебора: отписка освобождает место — сколько кодов один сокет проверит до закрытия ведром при стоящих часах
  const per = await vojti(S.Y, { id: 'per' }); let n = 0; for (let i = 0; !per.zakryt && i < 10000; i++) { const ks = [0, 1, 2, 3].map(j => kod(100 + i * 4 + j)); await per.shli(SUB(ks, 1)); if (!per.zakryt) { n += per.suback().filter(k => k === 0).length; per.sbros(); await per.shli(UNSUB(ks)); } }
  nado(k2 === 0x80 && n === P.komnat, `перебор комнат: отписка места не возвращает (после UNSUBSCRIBE новая комната — ${k2 === 0 ? "принята" : "отказ"}); круг «подписка — отписка» на новом сокете проверил ${n} кода и встал`); }
{ const S = await stend(), A = []; for (let i = 0; i < P.soketov_na_ip; i++) A.push(await vojti(S.Y, { id: 'a' + i, ip: '10.0.0.1' }));
  const lishnij = syroj(S.Y, { ip: '10.0.0.1' }), drugoj = await vojti(S.Y, { id: 'b', ip: '10.0.0.2' });
  const ok1 = A.every(c => c.connack() === 0) && lishnij.k === null && lishnij.zakryt && drugoj.connack() === 0 && S.Y.schet.otkaz_ip === 1;
  await A[0].k.zakryto(); const snova = await vojti(S.Y, { id: 'snova', ip: '10.0.0.1' });
  nado(ok1 && snova.connack() === 0, `soketov_na_ip: ${P.soketov_na_ip} сокетов с адреса приняты, ${P.soketov_na_ip + 1}-й — otkryt() вернул null и закрыл сокет; с другого адреса можно; закрылся один — снова можно`); }
{ const S = await stend(), lim = P.hranit_na_ip_mb * MB, R = P.razmer.kopiya, nMax = Math.floor(lim / R), w = [await vojti(S.Y, { id: 'w1', ip: '10.1.1.1' }), await vojti(S.Y, { id: 'w2', ip: '10.1.1.1' })];
  const kd = i => `s2d-neon/k/kopiya${String(i).padStart(6, '0')}`, m = new Uint8Array(R).fill(65);
  for (let i = 0; i < nMax + 1; i++) { S.chasy.t += 1000; await w[i % 2].shli(PUB(kd(i), m, true)); }
  const legl = [...S.H.keys()].filter(t => t.startsWith('s2d-neon/k/kopiya')).length;
  const drugoj = await vojti(S.Y, { id: 'd', ip: '10.1.1.2' }); await drugoj.shli(PUB(kd(900001), m, true)); const drugojOk = S.H.has(kd(900001));
  S.chasy.t += 864e5; await w[0].shli(PUB(kd(900002), m, true)); const zavtra = S.H.has(kd(900002));
  nado(legl === nMax && S.Y.schet.otkaz_mesto === 1 && drugojOk && zavtra, `hranit_na_ip_mb ${P.hranit_na_ip_mb}: с одного адреса двумя сокетами легло ${legl} копий по ${R} байт (${(legl * R / MB).toFixed(1)} МБ), ${nMax + 1}-я — отказ; другой адрес в тот же день кладёт; на следующие сутки тот же адрес снова кладёт`); }
{ const hran = hranilishche({ lishnee: P.hranit_vsego_mb * MB - 500 }), S = await stend({ hran }), o0 = S.Y.obem();
  const sb = await vojti(S.Y, { id: 'sb', user: 'sbor', pass: KLYUCH }); await sb.shli(SUB('s2d-neon/zh/#')); sb.sbros();
  const w = await vojti(S.Y, { id: 'w', zav: ZAV('pot1') }), m = 'x'.repeat(1000);
  await w.shli(PUB('s2d-neon/zh/abcdefgh/1700000000000', m, true)); await w.shli(PUB('s2d-neon/k/potolok12345', m, true)); await w.shli(PUB('s2d-neon/doska/pot1', '{"imya":"П"}', true)); await w.shli(PUB('s2d-neon/zh/abcdefgh/1700000000001', '{}', true));
  await sb.shli(PUB('s2d-neon/zh/abcdefgh/1700000000002', m, true));
  nado(!S.H.has('s2d-neon/zh/abcdefgh/1700000000000') && !S.H.has('s2d-neon/zh/abcdefgh/1700000000001') && S.H.has('s2d-neon/k/potolok12345') && S.H.has('s2d-neon/doska/pot1') && S.H.has('s2d-neon/zh/abcdefgh/1700000000002') && S.Y.schet.otkaz_mesto === 2 && S.Y.obem() > P.hranit_vsego_mb * MB,
    `hranit_vsego_mb ${P.hranit_vsego_mb}: при obem у потолка (${o0} байт) журнал игры не взят (ни в хранилище, ни сборщику на лету: ${sb.pisma().filter(p => !p.t.endsWith('02')).length}), копия прогресса и своя записка доски взяты, письмо сборщика взято; obem теперь ${S.Y.obem()}`); }
{ const S = await stend(), sl = await vojti(S.Y, { id: 'sl' }); await sl.shli(SUB(['s2d-neon/u/zv1/s', 's2d-neon/u/zv2/s'])); sl.sbros();
  const pust_ = await vojti(S.Y, { id: 'p', zav: ZAV('zv1') }); for (let i = 0; i < P.zapas; i++) await pust_.shli(PUB('s2d-neon/12345/g', '{}')); await pust_.k.zakryto();
  const polon = await vojti(S.Y, { id: 'q', zav: ZAV('zv2') }); await polon.k.zakryto();
  nado(!sl.pisma().some(p => p.t === 's2d-neon/u/zv1/s') && sl.pisma().some(p => p.t === 's2d-neon/u/zv2/s'), `завещание берёт из ведра: сокет, истративший ${P.zapas} писем при стоящих часах, завещание не оставил; сокет с полным ведром — оставил`); }
// g6 сборщик: страница sbor_stranica свежих, стирание уменьшает obem, отписка и подписка — следующая страница
{ const hran = hranilishche(), N = P.sbor_stranica + 100, t0 = 1.8e12;
  for (let i = 0; i < N; i++) hran.H.set(`s2d-neon/zh/igrok${String(i).padStart(3, '0')}/1700000000000`, { m: te.encode(`{"i":${i},"x":"${'z'.repeat(100)}"}`), do: t0 + 864e5 + i });
  const S = await stend({ hran }), o0 = S.Y.obem(), sb = await vojti(S.Y, { id: 'sb', user: 'sbor', pass: KLYUCH }); await sb.shli(SUB('s2d-neon/zh/#'));
  const str1 = sb.pisma(), idx = str1.map(p => JSON.parse(p.m).i);
  nado(str1.length === P.sbor_stranica && Math.min(...idx) === N - P.sbor_stranica && hran.vyz.svezhie === 1, `сборщику на «s2d-neon/zh/#» при ${N} журналах — ${str1.length} = sbor_stranica самых свежих, один svezhie`);
  let bajt = 0; for (const p of str1) { S.chasy.t += 100; bajt += te.encode(p.m).length; await sb.shli(PUB(p.t, '', true)); }
  nado(S.Y.obem() === o0 - bajt && hran.H.size === N - P.sbor_stranica, `сборщик стёр собранное пустыми письмами с хранением: obem ${o0} → ${S.Y.obem()} (−${bajt}), в хранилище ${hran.H.size}`);
  sb.sbros(); await sb.shli(SUB('s2d-neon/zh/#', 5)); const povt = sb.pisma().length; await sb.shli(UNSUB('s2d-neon/zh/#')); await sb.shli(SUB('s2d-neon/zh/#', 6));
  nado(povt === 0 && sb.pisma().length === N - P.sbor_stranica, `повторная подписка на тот же фильтр хранимых не шлёт (${povt}); после UNSUBSCRIBE подписка отдала остаток ${sb.pisma().length}`); }
// g7 закрытый сокет ядро не слушает; proverit: тихий дольше tiho_s и не вошедший за vhod_s — закрыты, завещание уходит
{ const S = await stend(), sl = await vojti(S.Y, { id: 'sl' }); await sl.shli(SUB(['s2d-neon/12345/g', 's2d-neon/u/tih1/s', 's2d-neon/u/bit1/s'])); sl.sbros();
  const bit = await vojti(S.Y, { id: 'bit', zav: ZAV('bit1') }); await bit.shli(M.sklejka(PINGREQ(), PINGREQ())); const n0 = S.Y.sokety();
  await bit.k.pismo(PUB('s2d-neon/12345/g', '{"posle":1}')); await bit.k.zakryto();
  nado(bit.zakryt && sl.pisma().some(p => p.t === 's2d-neon/u/bit1/s') && !sl.pisma().some(p => p.m.includes('posle')) && S.Y.sokety() === n0, 'ядро само закрыло сокет (два пакета в сообщении): завещание ушло; пакеты этого сокета после закрытия не принимаются, повторное zakryto() ничего не ломает');
  sl.sbros(); const t0 = S.chasy.t, tih = syroj(S.Y, { zakrytVyzyvaet: false }); await tih.shli(CONN({ id: 'tih', zav: ZAV('tih1') }));
  S.chasy.t = t0 + 30000; await sl.shli(PINGREQ()); const nevosh = syroj(S.Y);
  S.chasy.t = t0 + P.tiho_s * 1000; S.Y.proverit(); await zh(5); const zhiv45 = !tih.zakryt;
  S.chasy.t = t0 + P.tiho_s * 1000 + 1; S.Y.proverit(); await zh(5);
  nado(P.tiho_s === 45 && zhiv45 && tih.zakryt && sl.pisma().some(p => p.t === 's2d-neon/u/tih1/s' && p.m === '{"v":0}') && !sl.zakryt && nevosh.zakryt && S.Y.schet.tihih === 2,
    `proverit: сокет молчит ${P.tiho_s} с — жив, ${P.tiho_s} с + 1 мс — закрыт и его завещание «не в сети» дошло; слушатель с PINGREQ 15 с назад жив; не приславший CONNECT за ${P.vhod_s} с закрыт (tihih ${S.Y.schet.tihih})`);
  await tih.shli(PUB('s2d-neon/12345/g', '{"tih":1}')); nado(!sl.pisma().some(p => p.m.includes('"tih"')) && S.Y.sokety() === 1, `закрытый proverit-ом сокет (платформа ещё не сообщила о закрытии) больше не слушаем: его письмо не ушло, открытых сокетов ${S.Y.sokety()}`); }

// =====================================================================
console.log('f) самопроверки');
{ const dir = mkdtempSync(join(tmpdir(), 'yash_lom_')), u = f => pathToFileURL(new URL(f, import.meta.url).pathname).href; let n = 0;
  const src = readFileSync(new URL('./yashchik.js', import.meta.url), 'utf8');
  const yadroS = async (pravila) => { const i = ++n, zam = src.replace("from './mqtt.js'", `from '${u('./mqtt.js')}'`).replace("from './pravila.js'", `from './pravila_lom${i}.mjs'`);
    writeFileSync(join(dir, `pravila_lom${i}.mjs`), `import * as R from '${u('./pravila.js')}';\nexport const VIDY = R.VIDY, vid = R.vid, srok = R.srok;\n${pravila}\n`); writeFileSync(join(dir, `yashchik_lom${i}.mjs`), zam);
    return { zam, sozdat: (await import(pathToFileURL(join(dir, `yashchik_lom${i}.mjs`)).href)).sozdatYashchik }; };
  try {
    const otkr = await yadroS('export const mozhnoPisat = R.mozhnoPisat;\nexport const mozhnoChitat = () => true; // нарочно открыто');
    const { ut } = await sudyaPrivatnosti(otkr.sozdat);
    nado(otkr.zam !== src && ut.length >= VOR.length, `ядро с открытыми правилами чтения: судья приватности дал красное (утечек ${ut.length}, например ${ut[0] || '—'})`);
    const lyuboj = await yadroS("export const mozhnoChitat = R.mozhnoChitat;\nexport const mozhnoPisat = (t, rol, d, P, zav) => R.vid(t) && R.vid(t).k === 'doska' ? !/[+#]/.test(t) && d <= P.razmer.doska : R.mozhnoPisat(t, rol, d, P, zav); // доску пишет любой");
    const { o } = await sudyaDoski(lyuboj.sozdat);
    nado(o.length >= 3, `ядро с правилом «доску пишет любой»: судья доски дал красное (${o.length}: ${o.join('; ')})`);
  } finally { rmSync(dir, { recursive: true, force: true }); }
  const lom = sudyaTrubok((t, r, d, p, z) => !t.includes('/k/') && PR.mozhnoPisat(t, r, d, p, z), (t, r) => PR.mozhnoChitat(t, r) && !/\/\d{5}\//.test(t));
  nado(lom.o.length >= 3, `правила без копий и комнат: судья трубок дал красное (${lom.o.length}: ${lom.o.slice(0, 2).join('; ')})`);
  const lom2 = sudyaTrubok(PR.mozhnoPisat, (t, r) => true); nado(lom2.o.some(s => /\/zh(_test)?\/[a-z0-9]+\/\d{13}.*читать \(igra\) можно/.test(s)), 'правила «читать всё»: судья трубок заметил чтение журналов игрой');
  const lom3 = sudyaTrubok((t, r, d, p, z) => /\/doska\//.test(t) ? true : PR.mozhnoPisat(t, r, d, p, z), PR.mozhnoChitat); nado(lom3.o.some(s => /doska.*писать \(igra\) можно/.test(s)), 'правила «доску пишет любой»: судья трубок заметил чужую запись доски'); }

console.log(`ПАСПОРТ test_yashchik: проверок ${vsego}, провалов ${ploho}; трубок игры сверено по коду — форм ${ST.form}, трубок ${ST.trubok}; живьём (druzya ${zhiv.druzya}, onlajn ${zhiv.onlajn}, kopiya ${zhiv.kopiya}, posylka ${zhiv.posylka}) — форм ${(WS.formyZhivye || []).length}; фильтров вора ${VOR.length}; пределы razmer.zhurnal ${P.razmer.zhurnal}, paket_max ${P.paket_max}, zapas ${P.zapas}, podpisok ${P.podpisok}, komnat ${P.komnat}, soketov_na_ip ${P.soketov_na_ip}, hranit_na_ip_mb ${P.hranit_na_ip_mb}, hranit_vsego_mb ${P.hranit_vsego_mb}, tiho_s ${P.tiho_s}; заметок ${zametki.length}`);
if (ploho) { console.log(`test_yashchik: ПРОВАЛ — ${ploho}`); process.exit(1); }
console.log('test_yashchik: ok'); process.exit(0);
