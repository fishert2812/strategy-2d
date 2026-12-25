// Связь двух телефонов без своего сервера: общий бесплатный почтовый ящик MQTT по wss (порт 443, проходит любую сеть).
// Каждая сторона пишет в свою «трубку» комнаты и слушает чужую. Сообщения — JSON. Адреса ящиков — neon.json, onlajn.brokery.
// Корень трубок: у пробы (адрес pr/N, «проба 3.0») он свой, чтобы её игроки встречались друг с другом, а не с основной игрой, где связь может быть старой.
const im = (typeof window !== 'undefined' && window.__proba && window.__proba.imya) || 'svobodno';
export const KOREN = 's2d-neon' + (im === 'svobodno' ? '' : '-' + im.replace(/^svobodno_/, ''));
// Всё, что пришло от друга, — чужой текст. Угловые скобки меняем на похожие буквы ‹ › сразу на входе: разметкой письмо не станет, куда бы его ни вставили.
export const razbor = s => JSON.parse(s, (k, v) => typeof v === 'string' ? v.replace(/</g, '‹').replace(/>/g, '›') : v);
const te = new TextEncoder(), td = new TextDecoder();
const sklejka = (...ch) => { const n = ch.reduce((s, c) => s + c.length, 0), b = new Uint8Array(n); let i = 0; for (const c of ch) { b.set(c, i); i += c.length; } return b; };
const str = s => { const b = te.encode(s); return sklejka([b.length >> 8, b.length & 255], b); };
const paket = (tip, ...telo) => { const t = sklejka(...telo), d = []; let n = t.length; do { let x = n % 128; n = Math.floor(n / 128); if (n) x |= 128; d.push(x); } while (n); return sklejka([tip], d, t); };

// broker: {url, user, pass}; slushat — имя трубки или список; pisat — трубка по умолчанию; naPismo(obj, trubka); naSost('svyaz' | 'net').
// zav: { t, m } — «завещание»: ящик сам положит m в трубку t (с хранением), если связь пропала без слов.
export function svyaz(broker, slushat, pisat, naPismo, naSost, zav = null) {
  let ws = null, zhiv = true, gotov = false, hvost = new Uint8Array(0), ping = 0, slyshT = 0, sprosT = 0;
  const otkryt = () => {
    ws = new WebSocket(broker.url, ['mqtt']); ws.binaryType = 'arraybuffer'; gotov = false;
    ws.onopen = () => { const id = 'neon' + Math.random().toString(36).slice(2, 10), f = 0x02 | (broker.user ? 0xC0 : 0) | (zav ? 0x24 : 0);
      ws.send(paket(0x10, str('MQTT'), [4, f, 0, 30], str(id), ...(zav ? [str(zav.t), str(JSON.stringify(zav.m))] : []), ...(broker.user ? [str(broker.user), str(broker.pass || '')] : []))); };
    ws.onmessage = e => { slyshT = performance.now(); sprosT = 0; hvost = sklejka(hvost, new Uint8Array(e.data)); razobrat(); };
    ws.onclose = ws.onerror = () => { if (ws && ws.readyState < 2) try { ws.close(); } catch (_) {} if (gotov || zhiv) naSost('net'); gotov = false; clearInterval(ping); if (zhiv) setTimeout(() => zhiv && ws.readyState >= 2 && otkryt(), 1500); };
  };
  function razobrat() {
    for (;;) { let n = 0, m = 1, i = 1; for (; i < hvost.length && i < 5; i++) { n += (hvost[i] & 127) * m; m *= 128; if (!(hvost[i] & 128)) break; }
      if (i >= hvost.length || hvost.length < i + 1 + n) return; const tip = hvost[0] >> 4, telo = hvost.subarray(i + 1, i + 1 + n); hvost = hvost.slice(i + 1 + n);
      if (tip === 2) { if (telo[1] === 0) ws.send(paket(0x82, [0, 1], ...[].concat(slushat).flatMap(t => [str(t), [0]]))); }
      else if (tip === 9) { gotov = true; naSost('svyaz'); ping = setInterval(() => ws.readyState === 1 && ws.send(new Uint8Array([0xC0, 0])), 20000); }
      else if (tip === 3) { const L = (telo[0] << 8) | telo[1]; try { naPismo(razbor(td.decode(telo.subarray(2 + L))), td.decode(telo.subarray(2, 2 + L))); } catch (_) {} } }
  }
  otkryt(); // poslat: hranit — ящик держит последнее письмо трубки для новых слушателей
  return { poslat(o, t = pisat, hranit = false) { if (gotov && ws.readyState === 1) ws.send(paket(hranit ? 0x31 : 0x30, str(t), te.encode(JSON.stringify(o)))); return gotov; }, steret(t) { if (gotov && ws.readyState === 1) ws.send(paket(0x31, str(t))); /* пустое письмо с хранением стирает записку трубки */ }, gotov: () => gotov, proverit() { const t = performance.now(); if (!gotov || t - slyshT < 1500) return; if (!sprosT) { sprosT = t; if (ws.readyState === 1) ws.send(new Uint8Array([0xC0, 0])); } else if (t - sprosT > 4000) { sprosT = 0; const w = ws; w.onclose = w.onerror = w.onmessage = null; try { w.close(); } catch (_) {} gotov = false; clearInterval(ping); naSost('net'); if (zhiv) otkryt(); } }, /* друг молчит: жив ли сам ящик — спросить сейчас, а не через 20 с; не ответил за 4 с — связи нет, открываем заново */ zakryt() { zhiv = false; try { ws.close(); } catch (_) {} } };
}

// Та же связь между вкладками одного браузера (BroadcastChannel) — для проверки без сети: ?svyaz=vkladki.
export function vkladki(_, slushat, pisat, naPismo, naSost, zav = null) {
  const sl = [].concat(slushat), k = new BroadcastChannel('s2d-neon'), H = 's2d-hran:', moya = t => sl.some(q => q === t || (q.endsWith('/+') && t.startsWith(q.slice(0, -1)) && !t.slice(q.length - 1).includes('/'))); /* «+» в конце — любая одна ступень, как у ящика */ const zd = +new URLSearchParams(location.search).get('zaderzhka') || 0; /* только проверка: письмо между вкладками идёт zd мс, как по сети (design/neon_svobodno/otkat_1912) */ k.onmessage = e => { e = { data: { t: e.data.t, m: razbor(JSON.stringify(e.data.m)) } }; if (moya(e.data.t)) zd ? setTimeout(() => naPismo(e.data.m, e.data.t), zd) : naPismo(e.data.m, e.data.t); };
  setTimeout(() => { naSost('svyaz'); for (const kl of Object.keys(localStorage)) { if (!kl.startsWith(H) || !moya(kl.slice(H.length))) continue; const m = localStorage.getItem(kl); if (m) naPismo(razbor(m), kl.slice(H.length)); } }, 50); // хранимые письма — новому слушателю
  const shli = (o, t, hranit) => { const m = JSON.parse(JSON.stringify(o)); if (hranit) localStorage.setItem(H + t, JSON.stringify(m)); k.postMessage({ t, m }); };
  const umer = () => zav && shli(zav.m, zav.t, true); window.addEventListener('pagehide', umer); // завещание: окно закрыли
  return { poslat(o, t = pisat, hranit = false) { shli(o, t, hranit); return true; }, steret(t) { localStorage.removeItem(H + t); }, gotov: () => true, zakryt() { window.removeEventListener('pagehide', umer); k.close(); } };
}
;(globalThis.__sb || (globalThis.__sb = {}))['a0def5a'] = 1;
