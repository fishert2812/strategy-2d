// Малая часть MQTT 3.1.1, которой говорит игра (proby/neon/svyaz.js): CONNECT с завещанием и паролем, SUBSCRIBE,
// UNSUBSCRIBE, PUBLISH (QoS 0 и 1, с хранением), PINGREQ, DISCONNECT. Чистые функции: байты → пакеты и обратно.
const te = new TextEncoder(), td = new TextDecoder();
export const sklejka = (...ch) => { const n = ch.reduce((s, c) => s + c.length, 0), b = new Uint8Array(n); let i = 0; for (const c of ch) { b.set(c, i); i += c.length; } return b; };
export const str = s => { const b = te.encode(s); return sklejka([b.length >> 8, b.length & 255], b); };
export const paket = (tip, ...telo) => { const t = sklejka(...telo), d = []; let n = t.length; do { let x = n % 128; n = Math.floor(n / 128); if (n) x |= 128; d.push(x); } while (n); return sklejka([tip], d, t); };

// buf — накопленные байты сокета. Возвращает целые пакеты и остаток; oshibka — длина пакета больше max (сокет закрыть).
export function razobrat(buf, max) {
  const pakety = []; let p = 0;
  for (;;) { let n = 0, m = 1, i = p + 1, konec = false; for (; i < buf.length && i < p + 5; i++) { n += (buf[i] & 127) * m; m *= 128; if (!(buf[i] & 128)) { konec = true; break; } }
    if (!konec) { if (i >= p + 5) return { pakety, hvost: new Uint8Array(0), oshibka: true }; break; }
    if (n > max) return { pakety, hvost: new Uint8Array(0), oshibka: true };
    if (buf.length < i + 1 + n) break;
    pakety.push({ tip: buf[p] >> 4, flagi: buf[p] & 15, telo: buf.subarray(i + 1, i + 1 + n) }); p = i + 1 + n; }
  return { pakety, hvost: buf.slice(p), oshibka: false };
}
const chit = (b, p) => { if (p + 2 > b.length) throw new Error('korotko'); const L = (b[p] << 8) | b[p + 1]; if (p + 2 + L > b.length) throw new Error('korotko'); return [b.subarray(p + 2, p + 2 + L), p + 2 + L]; };
const chitStr = (b, p) => { const [x, q] = chit(b, p); return [td.decode(x), q]; };
// Разбор тел пакетов. Битый пакет — исключение: ящик закрывает такой сокет.
export function connect(telo) {
  let [imya, p] = chitStr(telo, 0); if (imya !== 'MQTT' || telo[p] !== 4) throw new Error('ne mqtt 3.1.1');
  const f = telo[p + 1]; p += 4; let id, zav = null, user = '', pass = ''; [id, p] = chitStr(telo, p);
  if (f & 0x04) { let t, m; [t, p] = chitStr(telo, p); [m, p] = chit(telo, p); zav = { t, m: m.slice(), hranit: !!(f & 0x20) }; }
  if (f & 0x80) [user, p] = chitStr(telo, p); if (f & 0x40) [pass, p] = chitStr(telo, p);
  return { id, zav, user, pass };
}
export function subscribe(telo, sQos = true) { const pid = (telo[0] << 8) | telo[1], filtry = []; let p = 2, t; while (p < telo.length) { [t, p] = chitStr(telo, p); if (sQos) p++; filtry.push(t); } return { pid, filtry }; }
export function publish(flagi, telo) { let [t, p] = chitStr(telo, 0); const qos = (flagi >> 1) & 3; let pid = 0; if (qos) { pid = (telo[p] << 8) | telo[p + 1]; p += 2; } return { t, m: telo.slice(p), hranit: !!(flagi & 1), qos, pid }; }
export const CONNACK = kod => paket(0x20, [0, kod]), SUBACK = (pid, kody) => paket(0x90, [pid >> 8, pid & 255], kody), UNSUBACK = pid => paket(0xB0, [pid >> 8, pid & 255]), PUBACK = pid => paket(0x40, [pid >> 8, pid & 255]), PINGRESP = () => new Uint8Array([0xD0, 0]);
export const PUBLISH = (t, m, hranit) => paket(hranit ? 0x31 : 0x30, str(t), m);
// Фильтр подписки и трубка: «+» — одна ступень, «#» в конце — всё ниже.
export function podhodit(filtr, trubka) { const f = filtr.split('/'), t = trubka.split('/');
  for (let i = 0; i < f.length; i++) { if (f[i] === '#') return i === f.length - 1; if (i >= t.length) return false; if (f[i] !== '+' && f[i] !== t[i]) return false; }
  return f.length === t.length; }
