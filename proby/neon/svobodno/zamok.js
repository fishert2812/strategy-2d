// zamok.js — замок на встречу вдвоём (АРИЗ design/pochinki_0201/ariz_vstrecha_zamok.md). Сервер писем общий и чужой: всё, что на него уходит, без номера приглашения — шум.
// Из номера медленным растяжением (PBKDF2) получаются две необратимые тени: адрес комнаты и ключ. Письмо закрыто AES-GCM (готовое шифрование браузера, своего шифра нет);
// в проверку подлинности входит имя трубки — письмо нельзя переложить в другую трубку; внутри счётчик отправителя — повтор не принимается.
// const Z = await klyuchi('0123456789', { krugov, sol });  Z.komnata — адрес комнаты для имён трубок;  Z.zakryt(o, trubka, hranit) → Promise<{ z }>;  Z.otkryt(pismo, trubka) → Promise<o | null>
// zamknut(svyaz, klyuchi(...)) — та же связь, что svyaz.js (poslat, steret, gotov, proverit, zakryt), но письма закрыты; порядок писем сохраняется.
import { razbor } from './svyaz.js';
const te = new TextEncoder(), td = new TextDecoder(), OKNO = 1024;
const v64 = b => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), iz64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
// Номер годен, если в нём ровно dlina цифр. Новый номер — из случайных чисел устройства, без перекоса.
export const goden = (s, dlina = 10) => typeof s === 'string' && s.length === dlina && /^\d+$/.test(s);
export function novyj(dlina = 10) { let s = ''; while (s.length < dlina) { const b = crypto.getRandomValues(new Uint8Array(16)); for (const x of b) if (x < 250 && s.length < dlina) s += x % 10; } return s; }
export async function klyuchi(nomer, { krugov = 150000, sol = 's2d-neon/zamok/1' } = {}) {
  const osn = await crypto.subtle.importKey('raw', te.encode(String(nomer)), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode(sol), iterations: krugov }, osn, 384));
  const klyuch = await crypto.subtle.importKey('raw', b.slice(16, 48), 'AES-GCM', false, ['encrypt', 'decrypt']), komnata = [...b.slice(0, 16)].map(x => x.toString(16).padStart(2, '0')).join('');
  const kto = v64(crypto.getRandomValues(new Uint8Array(9))), videl = new Map(); let n = 0; // kto — этот отправитель (страница); videl — счётчики чужих отправителей
  return { komnata,
    async zakryt(o, trubka, hranit = false) { const iv = crypto.getRandomValues(new Uint8Array(12)), t = te.encode(JSON.stringify({ k: kto, n: ++n, ...(hranit ? { h: 1 } : {}), m: o })), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode(trubka) }, klyuch, t)), b = new Uint8Array(12 + c.length); b.set(iv); b.set(c, 12); return { z: v64(b) }; },
    // null — письмо не наше: чужой ключ, изменено, из другой трубки, повтор. Хранимая записка (h) приходит каждому новому слушателю и после каждого входа в ящик заново: её повтор законен, свежесть у неё своя (время внутри).
    async otkryt(p, trubka) { try { if (!p || typeof p.z !== 'string' || p.z.length < 40) return null; const b = iz64(p.z), q = JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: te.encode(trubka) }, klyuch, b.subarray(12))));
      if (!q || typeof q.k !== 'string' || !Number.isInteger(q.n) || q.n < 1 || !('m' in q)) return null; if (q.k === kto) return null; /* своё письмо вернулось: не чужое слово */
      if (!q.h) { let s = videl.get(q.k); if (!s) { if (videl.size > 64) videl.delete(videl.keys().next().value); videl.set(q.k, s = { max: 0, byli: new Set() }); } if (q.n <= s.max - OKNO || s.byli.has(q.n)) return null; s.byli.add(q.n); if (q.n > s.max) s.max = q.n; if (s.byli.size > 2 * OKNO) for (const x of s.byli) if (x <= s.max - OKNO) s.byli.delete(x); }
      return razbor(JSON.stringify(q.m)); } catch (_) { return null; } } };
}
// Связь под замком. fabrika — svyaz или vkladki из svyaz.js; Zp — обещание klyuchi(...). Пока ключ считается, связи «нет» (gotov() — false), как пока ящик не ответил.
export function zamknut(fabrika, Zp) { return (broker, slushat, pisat, naPismo, naSost, zav = null) => { let sv = null, Z = null, zhiv = true, ush = Promise.resolve(), prish = Promise.resolve();
  const posle = f => (ush = ush.then(f).catch(() => {})); // письма уходят по одному, в том порядке, в каком их послали: шифрование не мгновенное
  Zp.then(async z => { if (!zhiv) return; Z = z; const zv = zav ? { t: zav.t, m: await Z.zakryt(zav.m, zav.t, true) } : null; if (!zhiv) return;
    sv = fabrika(broker, slushat, pisat, (p, t) => { prish = prish.then(async () => { const o = await Z.otkryt(p, t); if (o != null && zhiv) naPismo(o, t); }).catch(() => {}); }, s => zhiv && naSost(s), zv); }).catch(() => { if (zhiv) naSost('net'); });
  return { poslat(o, t = pisat, hranit = false) { if (!sv || !sv.gotov()) return false; posle(async () => { const p = await Z.zakryt(o, t, hranit); if (sv) sv.poslat(p, t, hranit); }); return true; },
    steret(t) { if (sv) posle(() => sv && sv.steret(t)); }, gotov: () => !!sv && sv.gotov(), proverit() { if (sv && sv.proverit) sv.proverit(); },
    zakryt() { zhiv = false; posle(() => { const q = sv; sv = null; if (q) q.zakryt(); }); } }; }; }
