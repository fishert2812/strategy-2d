// Установка и игра без сети. Chrome ставит ярлык-приложение, если у страницы есть манифест и этот сервис-воркер.
// Всё берём из сети как раньше: страницу всегда сверяя с сайтом, файлы игры по ?v=<sha> (новая версия видна сразу).
// Каждый удачный ответ кладём в свой кэш, одна копия на файл (адрес без ?v=). Сети нет — отдаём последнюю копию:
// игра открывается с ярлыка в самолёте и в метро (Ш14 плана выпуска).
// Первый заход: воркер ещё не управляет страницей, и main.js, three.js, neon.json идут мимо него. Поэтому страница присылает
// список всего, что уже скачала (сообщение kesh), и воркер кладёт эти файлы в кэш сам — без сети игра встаёт с первого захода.
const KESH = 'oflajn-1';
const NOMER = /[?&][vb]=[0-9a-f]{7,40}$/; // sha выкладки; на стенде ?v= — часы (13 цифр), они у каждого запуска новые и своей копии не найдут
const klyuch = u => { const a = new URL(u); a.search = ''; return a.href; };
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== KESH).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  if (e.request.cache === 'no-store') return; // вопрос «есть ли версия новее» (main.js): нужен ответ сервера, а не своя копия — иначе при плохой связи настройки говорили «у тебя последняя»
  const stranica = e.request.mode === 'navigate', k = stranica && !/\/(rezhimy|lor|proba3)\//.test(e.request.url) ? new URL('./', self.location).href : klyuch(e.request.url); // rezhimy/, lor/ и proba3/ — свои страницы: копию главной не подменяют
  // Номер выкладки в адресе (?v= или ?b=) — файл под этим адресом больше не меняется: своя копия с тем же адресом отвечает сразу, без вопроса сайту (через 10 минут запас Safari просит заново все 230 файлов).
  // Свежую копию просят явно (cache: 'reload' — __svezho в index.html) — идём в сеть. json и css печати выкладки не несут: их, как прежде, спрашиваем у сайта, иначе в минуту выкладки старый код встретит новые числа.
  const setju = () => fetch(e.request, stranica ? { cache: 'no-cache' } : {}).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(KESH).then(x => x.put(k, c)); }
    return r;
  });
  if (!stranica && NOMER.test(e.request.url) && !/\.(json|css)\?/.test(e.request.url) && e.request.cache !== 'reload') { const svoya = caches.match(k).then(r => r && r.url === e.request.url ? r : null);
    e.respondWith(svoya.then(r => r || setju()).catch(() => caches.match(k).then(r => r || Response.error()))); return; }
  e.respondWith(setju().catch(() => caches.match(k).then(r => r || Response.error())));
});
self.addEventListener('message', e => { const spisok = e.data && e.data.kesh; if (!Array.isArray(spisok)) return;
  e.waitUntil(caches.open(KESH).then(x => Promise.all(spisok.filter(u => typeof u === 'string' && u.startsWith(self.location.origin)).map(u => {
    const stranica = new URL(u).pathname === new URL('./', self.location).pathname || /\/index\.html$/.test(new URL(u).pathname), k = stranica ? new URL('./', self.location).href : klyuch(u);
    return x.match(k).then(est => est || fetch(u).then(r => r.ok ? x.put(k, r) : null)).catch(() => null); }))));
});
