// Установка и игра без сети. Chrome ставит ярлык-приложение, если у страницы есть манифест и этот сервис-воркер.
// Всё берём из сети как раньше: страницу всегда сверяя с сайтом, файлы игры по ?v=<sha> (новая версия видна сразу).
// Каждый удачный ответ кладём в свой кэш, одна копия на файл (адрес без ?v=). Сети нет — отдаём последнюю копию:
// игра открывается с ярлыка в самолёте и в метро (Ш14 плана выпуска).
const KESH = 'oflajn-1';
const klyuch = u => { const a = new URL(u); a.search = ''; return a.href; };
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== KESH).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  const stranica = e.request.mode === 'navigate', k = stranica ? new URL('./', self.location).href : klyuch(e.request.url);
  e.respondWith(fetch(e.request, stranica ? { cache: 'no-cache' } : {}).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(KESH).then(x => x.put(k, c)); }
    return r;
  }).catch(() => caches.match(k).then(r => r || Response.error())));
});
