// Необязательная проба (в проверку не входит): настоящий worker.js в Miniflare (workerd, Durable Object с SQLite) и настоящий
// клиент игры proby/neon/svyaz.js через глобальный WebSocket Node (22+). Обмен как в test_yashchik a), доска (пишет хозяин записки),
// письма с хранением через перезапуск, сборщик с ключом и без, завещание после kill -9 клиента в отдельном процессе; HTTP без сокета:
// 426 без ключа (в Worker), 403 с неверным, счёт с верным; текстовое сообщение — закрытие; soketov_na_ip по CF-Connecting-IP;
// второй запуск с подставным tiho_s — тихий сокет закрыт таймером ящика, его завещание дошло.
//   cd /tmp/yash_mf && npm i miniflare@4 (в 5-й другой вид настроек)     (папка с miniflare — переменная YASH_MF, по умолчанию /tmp/yash_mf)
//   node server/yashchik/proba_miniflare.mjs
// Miniflare сам JSON не грузит (wrangler собирает его esbuild-ом): predely.json подаём модулем «export default {…}» под тем же именем.
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const MF = process.env.YASH_MF || '/tmp/yash_mf';
const { Miniflare } = await import(createRequire(join(MF, 'x.js')).resolve('miniflare'));
const tut = f => fileURLToPath(new URL(f, import.meta.url)), svyazPut = fileURLToPath(new URL('../../proby/neon/svyaz.js', import.meta.url));
const { svyaz } = await import(svyazPut);
const KL = 'kluch-proby', zh = ms => new Promise(r => setTimeout(r, ms)), te = new TextEncoder();
let ploho = 0; const nado = (u, t) => { if (!u) ploho++; console.log((u ? '  ok  ' : '  ПРОВАЛ  ') + t); };
const persist = mkdtempSync(join(tmpdir(), 'yash_mf_dan_')), P0 = JSON.parse(readFileSync(tut('./predely.json'), 'utf8'));
let DATA = /compatibility_date = "([\d-]+)"/.exec(readFileSync(tut('./wrangler.toml'), 'utf8'))[1]; // как в wrangler.toml; старый workerd — его наибольшая дата
const zapustit = async (P = P0, papka = persist) => { try { return await zapustit1(P, papka); } catch (e) { const m = /newest date supported by this server binary is "([\d-]+)"/.exec(e.message); if (!m) throw e; console.log(`  (workerd не знает дату ${DATA}, беру ${m[1]})`); DATA = m[1]; return zapustit1(P, papka); } };
const zapustit1 = async (P, papka) => { const mf = new Miniflare({ modules: [
    { type: 'ESModule', path: tut('./worker.js') }, { type: 'ESModule', path: tut('./yashchik.js') }, { type: 'ESModule', path: tut('./mqtt.js') }, { type: 'ESModule', path: tut('./pravila.js') },
    { type: 'ESModule', path: tut('./predely.json'), contents: 'export default ' + JSON.stringify(P) }],
  modulesRoot: tut('./'), compatibilityDate: DATA, cf: false, durableObjects: { YASHCHIK: { className: 'Yashchik', useSQLite: true } }, bindings: { SBOR_KLYUCH: KL },
  durableObjectsPersist: join(papka, 'do'), resourcePersistencePath: papka, host: '127.0.0.1', port: 0 });
  const u = await mf.ready; return { mf, url: u.href.replace(/^http/, 'ws'), http: u.href }; };
// сырой сокет: CONNECT/… байтами, ответы как есть; ip — заголовок CF-Connecting-IP (как ставит Cloudflare)
const paket = (tip, ...telo) => { const t = Uint8Array.from(telo.flatMap(x => [...x])), d = []; let n = t.length; do { let x = n % 128; n = Math.floor(n / 128); if (n) x |= 128; d.push(x); } while (n); return Uint8Array.from([tip, ...d, ...t]); };
const str = s => { const b = te.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
const syroj = (url, ip = '') => new Promise(ok => { const w = new WebSocket(url, ip ? { protocols: ['mqtt'], headers: { 'CF-Connecting-IP': ip } } : ['mqtt']); w.binaryType = 'arraybuffer'; const r = { w, prishlo: [], zakryt: false }; w.onmessage = e => r.prishlo.push(new Uint8Array(e.data)); w.onclose = () => { r.zakryt = true; ok(r); }; w.onerror = () => {}; w.onopen = () => ok(r); });
const CONN = (id, zav = null) => paket(0x10, str('MQTT'), [4, 0x02 | (zav ? 0x24 : 0), 0, 30], str(id), ...(zav ? [str(zav.t), str(zav.m)] : []));
const SUB = f => paket(0x82, [0, 1], str(f), [0]), PUB = (t, m, hr = false) => paket(hr ? 0x31 : 0x30, str(t), [...te.encode(m)]);
const pisma = r => r.prishlo.filter(x => x[0] >> 4 === 3).map(x => { let i = 1; while (x[i] & 128) i++; const p = i + 1, L = (x[p] << 8) | x[p + 1]; return { t: new TextDecoder().decode(x.subarray(p + 2, p + 2 + L)), m: new TextDecoder().decode(x.subarray(p + 2 + L)) }; });

let S = await zapustit(); console.log('воркер:', S.url, '| протокол:', await new Promise(ok => { const w = new WebSocket(S.url, ['mqtt']); w.onopen = () => { ok(w.protocol); w.close(); }; w.onerror = e => ok('ошибка ' + e.message); }));
// HTTP без сокета
{ const r0 = await fetch(S.http), r1 = await fetch(S.http + '?klyuch=neverno'), r2 = await fetch(S.http + '?klyuch=' + KL), j = r2.status === 200 ? await r2.json() : null;
  nado(r0.status === 426 && r1.status === 403 && j && 'sokety' in j && 'obem' in j && 'otkaz_ip' in j, `HTTP: без ключа — ${r0.status}, неверный ключ — ${r1.status}, верный — ${r2.status} и счёт ${JSON.stringify(j)}`); }
const got = [], kto = n => (m, t) => got.push([n, t, m]), BR = { url: S.url };
const h = svyaz(BR, 's2d-neon/12345/g', 's2d-neon/12345/h', kto('h'), () => {}), g = svyaz(BR, 's2d-neon/12345/h', 's2d-neon/12345/g', kto('g'), () => {});
await zh(800); nado(h.gotov() && g.gotov(), 'svyaz.js хозяин и друг на связи с воркером (CONNACK, SUBACK)');
h.poslat({ t: 'start', semya: 7 }); g.poslat({ t: 'privet' }); await zh(300);
nado(got.some(([n, , m]) => n === 'g' && m.semya === 7) && got.some(([n, , m]) => n === 'h' && m.t === 'privet'), `комната: письма дошли в обе стороны (${got.length})`);
// доска: записку кладёт сокет с завещанием u/sonya1/s (как druzya.js); h (без такого завещания) — не может
const so = svyaz(BR, 's2d-neon/u/sonya1/zov', 's2d-neon/u/sonya1/s', () => {}, () => {}, { t: 's2d-neon/u/sonya1/s', m: { v: 0 } }); await zh(800);
h.poslat({ t: 'mayak', ot: 'h1' }, 's2d-neon/12345/h', true); so.poslat({ v: 1, imya: 'Соня', t: 1 }, 's2d-neon/doska/sonya1', true); h.poslat({ v: 1, imya: 'Вор', t: 1 }, 's2d-neon/doska/vor1', true); h.poslat({ d: 'progress' }, 's2d-neon/k/abcdefgh2345', true); await zh(300);
got.length = 0; const n = svyaz(BR, ['s2d-neon/12345/h', 's2d-neon/doska/+'], 'x', kto('n'), () => {}); await zh(800);
nado(got.some(([w, , m]) => w === 'n' && m.t === 'mayak') && got.some(([w, t]) => w === 'n' && t === 's2d-neon/doska/sonya1') && !got.some(([, t]) => t === 's2d-neon/doska/vor1'), 'хранимые (маяк, записка хозяина доски) пришли новому слушателю; записки от сокета без завещания u/vor1/s нет');
h.steret('s2d-neon/doska/sonya1'); await zh(300); got.length = 0; let n2 = svyaz(BR, 's2d-neon/doska/+', 'x', kto('n2'), () => {}); await zh(800);
nado(got.some(([, t]) => t === 's2d-neon/doska/sonya1'), 'чужой (h) стереть записку доски не смог');
n2.zakryt(); so.steret('s2d-neon/doska/sonya1'); await zh(300); got.length = 0; n2 = svyaz(BR, 's2d-neon/doska/+', 'x', kto('n2'), () => {}); await zh(800);
nado(!got.length, 'хозяин стёр свою записку доски пустым письмом с хранением'); n.zakryt(); n2.zakryt(); so.zakryt();
// завещание: svyaz.zakryt() закрывает сокет без DISCONNECT
got.length = 0; const b = svyaz(BR, 's2d-neon/u/aaa111/s', 'x', kto('b'), () => {}), a = svyaz(BR, 's2d-neon/u/aaa111/zov', 'x', kto('a'), () => {}, { t: 's2d-neon/u/aaa111/s', m: { v: 0 } }); await zh(800);
a.zakryt(); await zh(800); nado(got.some(([w, , m]) => w === 'b' && m.v === 0), 'закрытие без DISCONNECT: завещание {v:0} дошло');
// DISCONNECT: завещание не уходит; текст — закрытие и завещание уходит
got.length = 0; { const r = await syroj(S.url); r.w.send(CONN('c', { t: 's2d-neon/u/aaa111/s', m: '{"v":"zav"}' })); await zh(300); r.w.send(Uint8Array.from([0xE0, 0])); await zh(800);
  nado(r.zakryt && !got.some(([, , m]) => m.v === 'zav'), 'DISCONNECT: воркер закрыл сокет, завещание не ушло');
  const tx = await syroj(S.url); tx.w.send(CONN('t', { t: 's2d-neon/u/aaa111/s', m: '{"v":"tekst"}' })); await zh(300); tx.w.send('привет'); await zh(800);
  nado(tx.zakryt && got.some(([, , m]) => m.v === 'tekst'), 'текстовое сообщение сокета: воркер закрыл сокет, завещание ушло');
  const dv = await syroj(S.url); dv.w.send(paket(0x10, str('MQTT'), [4, 2, 0, 30], str('d'))); await zh(300); dv.w.send(Uint8Array.from([0xC0, 0, 0xC0, 0])); await zh(800);
  nado(dv.zakryt && !dv.prishlo.some(x => x[0] === 0xD0), 'два пакета в одном сообщении: воркер закрыл сокет, PINGRESP не было');
  const p = await syroj(S.url); p.w.send(paket(0x10, str('MQTT'), [4, 2, 0, 30], str('p'))); await zh(200); p.w.send(Uint8Array.from([0xC0, 0])); await zh(300);
  nado(p.prishlo.some(x => x[0] === 0xD0), 'PINGREQ → PINGRESP'); p.w.close();
  const v = await syroj(S.url); v.w.send(paket(0x10, str('MQTT'), [4, 0xC2, 0, 30], str('v'), str('sbor'), str('neverno'))); await zh(800);
  nado(v.prishlo.some(x => x[0] === 0x20 && x[3] === 4) && v.zakryt, 'сборщик с неверным ключом: CONNACK 4, сокет закрыт');
  const bit = await syroj(S.url); bit.w.send(Uint8Array.from([0x10, 0xFF, 0xFF, 0xFF, 0xFF, 0x7F])); await zh(800); nado(bit.zakryt, 'битый пакет: воркер закрыл сокет'); }
// сокеты с одного адреса (CF-Connecting-IP)
{ const A = []; for (let i = 0; i < P0.soketov_na_ip; i++) A.push(await syroj(S.url, '10.9.9.9')); for (const r of A) r.w.send(CONN('ip')); await zh(500);
  const lishnij = await syroj(S.url, '10.9.9.9'); await zh(500); const drugoj = await syroj(S.url, '10.9.9.8'); drugoj.w.send(CONN('ip2')); await zh(500);
  nado(A.every(r => !r.zakryt && r.prishlo.some(x => x[0] === 0x20)) && lishnij.zakryt && !drugoj.zakryt && drugoj.prishlo.some(x => x[0] === 0x20), `soketov_na_ip: ${P0.soketov_na_ip} сокетов с адреса 10.9.9.9 на связи, ${P0.soketov_na_ip + 1}-й закрыт сразу, с другого адреса — на связи`);
  for (const r of [...A, drugoj]) r.w.close(); await zh(300); }
// сборщик с верным ключом; игра на «#» — отказ
const sb = []; const s1 = svyaz({ url: S.url, user: 'sbor', pass: KL }, 's2d-neon/zh/#', 'x', (m, t) => sb.push(t), () => {}); const vor = []; const s2 = svyaz(BR, ['#', 's2d-neon/zh/#'], 'x', (m, t) => vor.push(t), () => {}); await zh(800);
g.poslat({ sob: [] }, 's2d-neon/zh/abcdefgh/1700000000000', true); await zh(500);
nado(sb.includes('s2d-neon/zh/abcdefgh/1700000000000') && !vor.length, `журнал: сборщик получил, игра на «#» — нет (вор получил ${vor.length})`);
s1.zakryt(); s2.zakryt();
// завещание после kill -9 процесса-клиента (сеть рвётся без закрытия WebSocket)
got.length = 0; { const sl = svyaz(BR, 's2d-neon/u/kkk999/s', 'x', kto('sl'), () => {}); await zh(500); const ch = spawn(process.execPath, ['--input-type=module', '-e', `const { svyaz } = await import(${JSON.stringify(svyazPut)}); svyaz({ url: ${JSON.stringify(S.url)} }, 's2d-neon/u/kkk999/zov', 'x', () => {}, s => s === 'svyaz' && console.log('gotov'), { t: 's2d-neon/u/kkk999/s', m: { v: 0, kill: 1 } }); setInterval(() => {}, 1000);`]);
  await new Promise(ok => ch.stdout.on('data', d => String(d).includes('gotov') && ok())); const t0 = Date.now(); ch.kill('SIGKILL');
  for (let i = 0; i < 100 && !got.some(([, , m]) => m.kill); i++) await zh(100);
  nado(got.some(([w, , m]) => w === 'sl' && m.kill), `kill -9 клиента: завещание дошло через ${Date.now() - t0} мс`); sl.zakryt(); }
const schet1 = await (await fetch(S.http + '?klyuch=' + KL)).json(); console.log('  счёт воркера:', JSON.stringify(schet1));
h.zakryt(); g.zakryt(); b.zakryt(); await zh(300);
// перезапуск: Durable Object с той же папкой данных
await S.mf.dispose(); S = await zapustit(); got.length = 0;
const r = svyaz({ url: S.url }, ['s2d-neon/12345/h', 's2d-neon/k/abcdefgh2345', 's2d-neon/u/aaa111/s'], 'x', kto('r'), () => {}); await zh(1000);
const schet2 = await (await fetch(S.http + '?klyuch=' + KL)).json();
nado(got.some(([, t, m]) => t === 's2d-neon/12345/h' && m.t === 'mayak') && got.some(([, t, m]) => t === 's2d-neon/k/abcdefgh2345' && m.d === 'progress') && got.some(([, t]) => t === 's2d-neon/u/aaa111/s') && schet2.obem === schet1.obem && schet2.obem > 0,
  `перезапуск воркера: хранимые письма (маяк, копия, завещание) пришли из SQLite (${got.length}); obem после перезапуска ${schet2.obem} = до ${schet1.obem}`);
r.zakryt(); await zh(200); await S.mf.dispose();
// таймер ящика: подставной tiho_s — тихий сокет закрыт, завещание ушло (setInterval в Durable Object раз в 5 с)
{ const papka = mkdtempSync(join(tmpdir(), 'yash_mf_tiho_')), T = await zapustit({ ...P0, tiho_s: 2 }, papka);
  const sl = await syroj(T.url, '10.0.0.1'); sl.w.send(CONN('sl')); await zh(200); sl.w.send(SUB('s2d-neon/u/tiho1/s'));
  const tih = await syroj(T.url, '10.0.0.2'); tih.w.send(CONN('tih', { t: 's2d-neon/u/tiho1/s', m: '{"v":0,"tiho":1}' })); const t0 = Date.now();
  for (let i = 0; i < 40 && !tih.zakryt; i++) { await zh(250); if (i % 4 === 0) sl.w.send(Uint8Array.from([0xC0, 0])); }
  await zh(300); nado(tih.zakryt && pisma(sl).some(p => p.m.includes('"tiho":1')) && !sl.zakryt, `tiho_s 2 (подставное): молчащий сокет закрыт через ${Date.now() - t0} мс, его завещание дошло; слушатель с PINGREQ жив`);
  sl.w.close(); await zh(200); await T.mf.dispose(); rmSync(papka, { recursive: true, force: true }); }
rmSync(persist, { recursive: true, force: true });
console.log(ploho ? `proba_miniflare: ПРОВАЛ — ${ploho}` : 'proba_miniflare: ok'); process.exit(ploho ? 1 : 0);
