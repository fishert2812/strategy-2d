// «Проба 3.0»: по этому адресу игра берётся не с сайта, а из последней пачки в ветке VETKA (папка proba3/igra). Пачка живёт сразу после push,
// мимо очереди машин GitHub. Каждое открытие страницы спрашивает номер последней пачки; все файлы одной страницы — из одного коммита.
// Коммит пачки начинается словами «Проба 3.0, пачка». Файлы: сам GitHub, не ответил — jsDelivr (он часть файлов большого репозитория не отдаёт: 403). Репозиторий открытый, ключей здесь нет.
const REPO = 'fishert2812/strategy-2d', VETKA = 'claude/project-thread-48miiv', KESH = 'proba3-1', KOREN = new URL('./', self.location).href;
const TIPY = { html: 'text/html', js: 'text/javascript', json: 'application/json', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2', mp3: 'audio/mpeg', ogg: 'audio/ogg', webmanifest: 'application/manifest+json', txt: 'text/plain' };
const SHA = /^[0-9a-f]{40}$/; let tek = '';
const skoro = (u, ms) => fetch(u, { cache: 'no-store', signal: AbortSignal.timeout(ms) });
async function pomnit(sha) { const k = await caches.open(KESH); if (sha) { await k.put(KOREN + '__sha', new Response(sha)); return sha; } const r = await k.match(KOREN + '__sha'); return r ? r.text() : ''; }
async function svezhaya() {
  try { /* t: GitHub держит ответ минуту, и сразу после выпуска вход открывал прошлую пачку */ const r = await skoro(`https://api.github.com/repos/${REPO}/commits?sha=${encodeURIComponent(VETKA)}&per_page=30&t=${Date.now()}`, 3000); if (r.ok) { const c = (await r.json()).find(c => c.commit.message.startsWith('Проба 3.0, пачка ')); if (c && SHA.test(c.sha)) return c.sha; } } catch (_) {}
  return ''; // GitHub не ответил или спросили больше 60 раз за час — остаётся прошлая пачка
}
async function vzyat(put, sha) {
  const k = await caches.open(KESH), kl = `${KOREN}__${sha}/${put}`, est = await k.match(kl); if (est) return est;
  for (const u of [`https://raw.githubusercontent.com/${REPO}/${sha}/proba3/igra/${put}`, `https://cdn.jsdelivr.net/gh/${REPO}@${sha}/proba3/igra/${put}`]) {
    try { const r = await fetch(u); if (!r.ok) continue; const t = TIPY[put.split('.').pop()] || 'application/octet-stream';
      const o = new Response(await r.arrayBuffer(), { headers: { 'Content-Type': /^(text|application\/(json|man))/.test(t) ? t + '; charset=utf-8' : t } }); k.put(kl, o.clone()).catch(() => {}); return o; } catch (_) {}
  }
  return new Response('Файла нет в пачке: ' + put, { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
async function stranica(put) {
  const n = await svezhaya(), s = n || tek || await pomnit();
  if (!s) return Response.redirect(KOREN + 'index.html', 302);
  if (s !== await pomnit()) { await pomnit(s); const k = await caches.open(KESH); for (const q of await k.keys()) if (!q.url.endsWith('__sha') && !q.url.includes(s)) await k.delete(q); }
  tek = s; return vzyat(put, s);
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => { if (e.data === 'svezhaya' && e.ports[0]) e.waitUntil((async () => { const s = await svezhaya(), byl = tek || await pomnit(); if (s && !byl) await pomnit(s); e.ports[0].postMessage({ sha: s || byl, tek: byl }); })()); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(KOREN)) return;
  let put = decodeURIComponent(u.pathname.slice(new URL(KOREN).pathname.length)); if (!put || put === 'index.html' || put === 'sw.js') return; // вход и сам воркер — с сайта
  if (put.endsWith('/')) put += 'index.html';
  e.respondWith(e.request.mode === 'navigate' ? stranica(put) : (async () => vzyat(put, tek || (tek = await pomnit())))());
});
