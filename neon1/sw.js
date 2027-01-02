// Установка на Android: Chrome ставит ярлык-приложение, если у страницы есть манифест и этот сервис-воркер.
// Всё берём из сети как раньше: страницу всегда сверяя с сайтом, файлы игры по ?v=<sha> (новая версия видна сразу,
// тяжёлые файлы не качаются заново без нужды). Свой кэш только на случай,
// когда сети нет совсем: тогда открывается последняя загруженная страница игры.
const KESH = 'ustanovka-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== KESH).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const stranica = e.request.mode === 'navigate';
  e.respondWith(fetch(e.request, stranica ? { cache: 'no-cache' } : {}).then(r => {
    if (stranica && r.ok) { const k = r.clone(); caches.open(KESH).then(c => c.put('./', k)); }
    return r;
  }).catch(() => stranica ? caches.match('./').then(r => r || Response.error()) : Response.error()));
});
