// Проба паузы: игра берётся из пачки 23 «Пробы 3.0» как есть (один файл pachka.json, закреплён по sha), а пауза заменяется файлами из novoe/ рядом.
// Файлы сборки не меняем. Репозиторий открытый, ключей здесь нет.
const REPO = 'fishert2812/strategy-2d', SHA = '94b9f4656cec77714461133ac87e2f1ef92f3b9a', N = 23, KESH = 'pauza2-1', KOREN = new URL('./', self.location).href, G = 'neon/svobodno/';
const ADRESA = [`https://raw.githubusercontent.com/${REPO}/${SHA}/proba3/pachka.json`, `https://cdn.jsdelivr.net/gh/${REPO}@${SHA}/proba3/pachka.json`];
const SVOI = {}; for (const [i, r] of [['pauza', 'js'], ['pauza', 'css'], ['proba', 'js']]) SVOI[G + i + '.' + r] = 'novoe/' + i + '.' + r; // имена собраны из частей: выкладка дописывает «?b=sha» к именам файлов в тексте и ломала ключ. // эти три файла — наши; значки: pauza_ik/ → novoe/ik/; прежняя пауза переезжает в staraya/
const TIPY = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', mp3: 'audio/mpeg', ogg: 'audio/ogg', webmanifest: 'application/manifest+json', txt: 'text/plain' };
let P = null, idet = null;
const godna = o => { if (!o || o.n !== N || !o.files || !o.files[G + 'index.html']) throw new Error('не та пачка'); return o; };
function pachka() { if (P) return Promise.resolve(P);
  return idet = idet || (async () => { const k = await caches.open(KESH), r = await k.match(KOREN + '__pachka'); if (r) try { return P = godna(await r.json()); } catch (_) {}
    const o = await Promise.any(ADRESA.map(u => fetch(u).then(q => { if (!q.ok) throw new Error(q.status); return q.json(); }).then(godna)));
    await k.put(KOREN + '__pachka', new Response(JSON.stringify(o))).catch(() => {}); return P = o; })().finally(() => { idet = null; }); }
function fajl(o, put) { const f = Object.hasOwn(o.files, put) ? o.files[put] : null, t = TIPY[put.split('.').pop()] || 'application/octet-stream';
  if (f === null) return new Response('Файла нет в пачке: ' + put, { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  return new Response(typeof f === 'string' ? f : Uint8Array.from(atob(f.b), x => x.charCodeAt(0)), { headers: { 'Content-Type': /^(text|application\/(json|man))/.test(t) ? t + '; charset=utf-8' : t } }); }
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => { const p = e.ports[0]; if (p && e.data === 'otkryt') e.waitUntil(pachka().then(() => p.postMessage({ n: N }), () => p.postMessage({ n: 0 }))); });
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(KOREN)) return;
  let put = decodeURIComponent(u.pathname.slice(new URL(KOREN).pathname.length)); if (!put || put === 'index.html' || put === 'sw.js' || put.startsWith('novoe/')) return; // вход, воркер и наши файлы — с сайта
  if (put.endsWith('/')) put += 'index.html';
  const svoj = SVOI[put] || (put.startsWith(G + 'pauza_ik/') ? 'novoe/ik/' + put.slice((G + 'pauza_ik/').length) : null);
  if (svoj) return e.respondWith(fetch(KOREN + svoj, { cache: 'no-cache' }).then(r => new Response(r.body, { status: r.status, headers: r.headers }))); // новый ответ: адрес модуля остаётся адресом игры, и его соседи (staraya/, pauza_ik/) ищутся рядом с игрой
  if (put.startsWith(G + 'staraya/')) put = G + put.slice((G + 'staraya/').length); // прежняя пауза и её файлы: те же, из пачки
  e.respondWith(pachka().then(o => fajl(o, put), () => new Response('Игра не доехала', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }))); });
