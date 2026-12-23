// «Проба 3.0»: по этому адресу игра берётся не с сайта, а из последней пачки в ветке VETKA. Пачка живёт сразу после push, мимо очереди машин GitHub.
// Вся пачка — один файл proba3/pachka.json {n, files}: дошёл целиком или не дошёл вовсе. До 23.12 игра бралась 144 запросами, и в минуту выпуска
// один недоехавший давал игроку «Нет связи». Новая пачка не доехала — открывается прошлая. Выпускает её vypustit.sh: файл прогрет до того, как пачка объявлена.
// Номер последней пачки: api.github.com (60 запросов в час на адрес, у мобильных адрес общий), не ответил — файл nomer.json с самого GitHub и с jsDelivr (отстаёт до пяти минут).
// Репозиторий открытый, ключей здесь нет.
const REPO = 'fishert2812/strategy-2d', VETKA = 'claude/project-thread-48miiv', KESH = 'proba3-2', KOREN = new URL('./', self.location).href;
const SPROS = 3000, ZHDU = 5000, SROK = 15000, SROK_PERVYJ = 60000; // мс: ждём номер; молчит файл — рядом идёт запасной; срок новой пачке, если прошлая есть; если нет
const TIPY = { html: 'text/html', js: 'text/javascript', json: 'application/json', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2', mp3: 'audio/mpeg', ogg: 'audio/ogg', webmanifest: 'application/manifest+json', txt: 'text/plain' };
const SHA = /^[0-9a-f]{40}$/, RAW = `https://raw.githubusercontent.com/${REPO}/`, JSD = `https://cdn.jsdelivr.net/gh/${REPO}@`; let P = null, nov = null, idet = null;
const json = async (u, ms) => { const r = await fetch(u, ms ? { cache: 'no-store', signal: AbortSignal.timeout(ms) } : {}); if (!r.ok) throw new Error(r.status); return r.json(); };
const godnyj = o => { if (!o || !(o.n > 0) || !SHA.test(o.sha)) throw new Error('не номер'); return { n: o.n, sha: o.sha }; };
async function nomer() {
  const api = json(`https://api.github.com/repos/${REPO}/commits?sha=${encodeURIComponent(VETKA)}&per_page=30&t=${Date.now()}`, SPROS).then(s => { // t: GitHub держит ответ минуту
    const c = s.find(c => c.commit.message.startsWith('Проба 3.0, пачка ')); return godnyj(c && { n: parseInt(c.commit.message.slice(17), 10), sha: c.parents[0].sha }); }); // файл пачки лежит в предыдущем коммите, он уже прогрет
  const zapas = [RAW + VETKA, JSD + VETKA].map(u => json(u + '/proba3/nomer.json', SPROS).then(godnyj).catch(() => null)); // спрашиваем сразу: лимит исчерпан — ответ уже в пути
  return api.catch(async () => (await Promise.all(zapas)).reduce((a, b) => !a || b && b.n > a.n ? b : a, null));
}
async function moya() { if (!P) { const r = await (await caches.open(KESH)).match(KOREN + '__pachka'); if (r) { const o = await r.json(); P = P || o; } } return P; }
async function skachat({ n, sha }) {
  const iz = async u => { const o = await json(u); if (o.n !== n || !o.files['neon/svobodno/index.html']) throw new Error('не та пачка'); return o; }, G = `${RAW}${sha}/proba3/pachka.json`, J = `${JSD}${sha}/proba3/pachka.json`;
  // первый отказал или молчит — рядом идут второй адрес, новый запрос и адрес из nomer.json; медленный первый не обрываем, берём, что доехало раньше
  const a = iz(G), zapas = new Promise((ok, net) => { let bylo = false; const poshli = () => { if (!bylo) { bylo = true; Promise.any([iz(J), iz(G + '?eshche'), json(RAW + VETKA + '/proba3/nomer.json', SPROS).then(godnyj).then(z => iz(`${RAW}${z.sha}/proba3/pachka.json`))]).then(ok, net); } }, t = setTimeout(poshli, ZHDU); a.then(() => clearTimeout(t), () => { clearTimeout(t); poshli(); }); });
  const o = await Promise.any([a, zapas]); nov = o; await (await caches.open(KESH)).put(KOREN + '__pachka', new Response(JSON.stringify(o))).catch(() => {}); return o;
}
// Пачка для новой страницы. Опоздавшая докачивается в запас и откроется в следующий раз: посреди игры файлы не меняются.
function svezhaya() {
  return idet = idet || (async () => { if (nov) { P = nov; nov = null; } const est = await moya(), q = await nomer().catch(() => null);
    if (q && (!est || q.n > est.n)) { const s = skachat(q); s.catch(() => {}); try { P = await Promise.race([s, new Promise((_, net) => setTimeout(() => net(new Error('долго')), est ? SROK : SROK_PERVYJ))]); nov = null; } catch (_) {} }
    return P; })().finally(() => { idet = null; });
}
function fajl(o, put) {
  const f = o && Object.hasOwn(o.files, put) ? o.files[put] : null, t = TIPY[put.split('.').pop()] || 'application/octet-stream';
  if (f === null) return new Response('Файла нет в пачке: ' + put, { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  return new Response(typeof f === 'string' ? f : Uint8Array.from(atob(f.b), x => x.charCodeAt(0)), { headers: { 'Content-Type': /^(text|application\/(json|man))/.test(t) ? t + '; charset=utf-8' : t } });
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.delete('proba3-1').then(() => self.clients.claim())));
self.addEventListener('message', e => { const p = e.ports[0]; if (!p) return;
  if (e.data === 'otkryt') e.waitUntil(svezhaya().then(o => p.postMessage({ n: o ? o.n : 0 }), () => p.postMessage({ n: 0 }))); // вход: игра на месте?
  if (e.data === 'svezhaya') e.waitUntil((async () => { const o = await moya(), q = await nomer().catch(() => null), tek = o ? String(o.n) : ''; p.postMessage({ sha: q && !(o && q.n < o.n) ? String(q.n) : tek, tek }); })()); }); // метка на доме: вышла ли новая
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(KOREN)) return;
  let put = decodeURIComponent(u.pathname.slice(new URL(KOREN).pathname.length)); if (!put || put === 'index.html' || put === 'sw.js') return; // вход и сам воркер — с сайта
  if (put.endsWith('/')) put += 'index.html';
  e.respondWith(e.request.mode === 'navigate' ? svezhaya().then(o => o ? fajl(o, put) : Response.redirect(KOREN, 302)) : moya().then(o => fajl(o, put)));
});
