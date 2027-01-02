// test_svob_pryamaya — прямая связь встаёт, даже когда письма знакомства пришли не по порядку (АРИЗ design/neon_svobodno/duel_sport_2312/ariz_pryamaya.md; 23.12: зовёт iPhone — ход шёл через сервер 0,5–0,9 с).
// Два соединения pryamo.js в одном окне, между ними «ящик» с порядком писем на выбор. Адреса из предложения и ответа вынуты, поэтому соединить могут только письма с адресами — как в жизни между двумя телефонами.
// Самопроверка: прежнее поведение (ранний адрес выброшен, общего письма нет) — обязано быть красное. node proby/neon/svobodno/test_svob_pryamaya.mjs; PW, CHROME
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const PAPKA = path.dirname(fileURLToPath(import.meta.url)), KOD = fs.readFileSync(path.join(PAPKA, 'pryamo.js'), 'utf8'), LOM = 'rannie = [...rannie.slice(-40), { n: m.n, ice: q }]', OBSHCH = 'const vsem = () => {';
const pw = await import(process.env.PW || path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m), plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
nado(KOD.split(LOM).length === 2 && KOD.split(OBSHCH).length === 2, 'строка для самопроверки на месте');
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0]; if (f === '/') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end('<!doctype html>'); }
  const t = f === '/pryamo.js' ? KOD : f === '/staryj.js' ? KOD.replace(LOM, 'void 0').replace(OBSHCH, OBSHCH + ' return;') : f === '/svyaz.js' ? fs.readFileSync(path.join(PAPKA, 'svyaz.js')) : null; r.writeHead(t ? 200 : 404, { 'Content-Type': 'text/javascript' }); r.end(t || ''); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-features=WebRtcHideLocalIpsWithMdns'] }), p = await b.newPage(); await p.goto(`http://127.0.0.1:${srv.address().port}/`);
// kto: 'h' — зовёт хозяин, 'g' — хозяин просит друга начать самому; sdpMs — на сколько опаздывают предложение и ответ против адресов; bezPar — одиночные письма с адресом пропали, доходит только общее
const proba = q => p.evaluate(async ({ kod, kto, sdpMs, bezPar }) => {
  const { pryamo } = await import(kod), st = { ranshe: 0, otkryt: [0, 0], doshlo: [0, 0], put: [] }, s = []; let sdpDo = [false, false];
  const yashik = kuda => m => { const c = JSON.parse(JSON.stringify(m)); if (c.sdp) c.sdp.sdp = c.sdp.sdp.replace(/a=candidate:.*\r\n/g, ''); if (bezPar && c.ice) return;
    setTimeout(() => { if (c.sdp) sdpDo[kuda] = true; else if ((c.ice || c.vse) && !sdpDo[kuda]) st.ranshe++; s[kuda].pismo(c); }, c.sdp ? sdpMs : 5); };
  for (const i of [0, 1]) s[i] = pryamo([], yashik(1 - i), () => { st.doshlo[i]++; }, v => { st.otkryt[i] = +v; }, z => st.put.push(i + ': ' + z));
  if (kto === 'h') s[0].pozvat(); else s[0].poprosit();
  const t0 = performance.now(); while (performance.now() - t0 < 6000 && !(st.otkryt[0] && st.otkryt[1] && s[0].bystryj() && s[1].bystryj())) await new Promise(ok => setTimeout(ok, 50));
  st.ms = Math.round(performance.now() - t0); for (const i of [0, 1]) { s[i].poslat({ t: 'x' }); s[i].bystro({ t: 'y' }); } await new Promise(ok => setTimeout(ok, 300)); const itog = { ...st, otkryt: s.map(x => +x.otkryt()) }; for (const x of s) x.zakryt(); return itog; }, { kod: '/pryamo.js', sdpMs: 0, ...q });
const vstala = r => r.otkryt[0] && r.otkryt[1] && r.doshlo[0] === 2 && r.doshlo[1] === 2, opis = r => `открыта ${r.otkryt}, писем дошло ${r.doshlo}, адресов раньше описания ${r.ranshe}, ${r.ms} мс`;
const vse = await Promise.all([['h', 'зовёт хозяин'], ['g', 'хозяин просит друга начать']].map(async ([kto, imya]) => [imya, ...await Promise.all([{ kto }, { kto, sdpMs: 700 }, { kto, sdpMs: 700, bezPar: true }, { kto, sdpMs: 700, kod: '/staryj.js' }].map(proba))]));
for (const [imya, poryadok, rano, obshchee, staroe] of vse) {
  nado(vstala(poryadok), `${imya}, письма по порядку: ${opis(poryadok)}`); nado(vstala(rano) && rano.ranshe > 0, `${imya}, адреса раньше описания: ${opis(rano)}`);
  nado(vstala(obshchee), `${imya}, дошло только общее письмо с адресами: ${opis(obshchee)}`); nado(!vstala(staroe) && staroe.ranshe > 0, `самопроверка, ${imya}: ранний адрес выброшен — краснеет: ${opis(staroe)}`); }
console.log(`паспорт: заказано 8 знакомств (2 стороны × 4 порядка писем), вышло ${vse.flat().filter(q => q.ms).length}`);
console.log(plokho.length ? `svob_pryamaya: ПРОВАЛОВ ${plokho.length}` : 'svob_pryamaya: зелёный'); await b.close(); srv.close(); process.exit(plokho.length ? 1 : 0);
