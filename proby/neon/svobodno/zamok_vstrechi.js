// zamok_vstrechi.js — замок на встречу вдвоём (АРИЗ design/pochinki_0201/ariz_vstrecha_zamok.md). Сервер писем общий и чужой: всё, что на него уходит, без номера приглашения — шум.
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
export async function klyuchi(nomer, { krugov = 150000, sol = 's2d-neon/zamok/1', pamyat = null } = {}) { // pamyat { chitat(komnata), pisat(o) } — где помнить счётчики между перезагрузками страницы: без неё после перезагрузки чужой мог бы повторить старые письма комнаты
  const osn = await crypto.subtle.importKey('raw', te.encode(String(nomer)), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode(sol), iterations: krugov }, osn, 384));
  return zamok(await crypto.subtle.importKey('raw', b.slice(16, 48), 'AES-GCM', false, ['encrypt', 'decrypt']), [...b.slice(0, 16)].map(x => x.toString(16).padStart(2, '0')).join(''), pamyat); }
// Замок из готового секрета пары (32 байта, как их даёт para().obshchij): им закрыт зов другу из списка. Комнаты у него нет.
export const izSekreta = async s => zamok(await crypto.subtle.importKey('raw', iz64(s).slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']), '', null);
function zamok(klyuch, komnata, pamyat) {
  const kto = v64(crypto.getRandomValues(new Uint8Array(9))), vse = []; let n = 0; // kto — этот отправитель (страница); vse — счётчики чужих отправителей, свои у каждого слушателя (sluh)
  const verh = () => { const k = {}; for (const v of vse) for (const [q, s] of v) if (!(k[q] >= s.max)) k[q] = s.max; return k; }; let zapT = 0; const zapomnit = silno => { if (!pamyat || !silno && Date.now() - zapT < 2000) return; zapT = Date.now(); try { pamyat.pisat({ komnata, k: verh() }); } catch (_) {} };
  // Слушатель — одно соединение. У каждого свой счёт: одно письмо могут слышать два соединения страницы (сторож ссылки и сама игра), и каждое обязано его открыть. Новый слушатель начинает с того, что страница уже слышала: после обрыва и перезагрузки старые письма не повторить.
  const sluh = () => { const videl = new Map(), k = verh(); try { const z = pamyat && !vse.length && pamyat.chitat(komnata); if (z && z.komnata === komnata && z.k) for (const q of Object.keys(z.k).slice(-64)) if (Number.isInteger(z.k[q]) && !(k[q] >= z.k[q])) k[q] = z.k[q]; } catch (_) {} for (const q of Object.keys(k)) videl.set(q, { max: k[q], dno: k[q], byli: new Set() }); /* dno — всё, что не новее, уже было */ vse.push(videl); if (vse.length > 12) vse.shift(); return videl; }; let videl0 = null;
  return { komnata, sluh, zapomnit: () => zapomnit(true),
    async zakryt(o, trubka, hranit = false) { const iv = crypto.getRandomValues(new Uint8Array(12)), t = te.encode(JSON.stringify({ k: kto, n: ++n, ...(hranit ? { h: 1 } : {}), m: o })), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode(trubka) }, klyuch, t)), b = new Uint8Array(12 + c.length); b.set(iv); b.set(c, 12); return { z: v64(b) }; },
    // null — письмо не наше: чужой ключ, изменено, из другой трубки, повтор. Хранимая записка (h) приходит каждому новому слушателю и после каждого входа в ящик заново: её повтор законен, свежесть у неё своя (время внутри).
    async otkryt(p, trubka, videl = videl0 || (videl0 = sluh())) { try { if (!p || typeof p.z !== 'string' || p.z.length < 40) return null; const b = iz64(p.z), q = JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: te.encode(trubka) }, klyuch, b.subarray(12))));
      if (!q || typeof q.k !== 'string' || !Number.isInteger(q.n) || q.n < 1 || !('m' in q)) return null; if (q.k === kto) return null; /* своё письмо вернулось: не чужое слово */
      if (!q.h) { let s = videl.get(q.k); if (!s) { if (videl.size > 64) videl.delete(videl.keys().next().value); videl.set(q.k, s = { max: 0, dno: 0, byli: new Set() }); } if (q.n <= s.dno || q.n <= s.max - OKNO || s.byli.has(q.n)) return null; s.byli.add(q.n); if (q.n > s.max) s.max = q.n; zapomnit(false); if (s.byli.size > 2 * OKNO) for (const x of s.byli) if (x <= s.max - OKNO) s.byli.delete(x); }
      return razbor(JSON.stringify(q.m)); } catch (_) { return null; } } };
}
// Секрет пары на потом: в комнате под замком двое меняются открытыми половинами (ECDH P-256 браузера), общий секрет знают только они.
// Кто позже подберёт номер этой встречи, увидит в записи только открытые половины — секрета пары из них не получить.
export async function para() { const kp = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']), e = v64(new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey)));
  return { e, async obshchij(chuzhaya) { try { if (typeof chuzhaya !== 'string' || chuzhaya === e) return null; const pub = await crypto.subtle.importKey('raw', iz64(chuzhaya), { name: 'ECDH', namedCurve: 'P-256' }, false, []), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: pub }, kp.privateKey, 256)), m = te.encode('s2d-neon/para/1'), vse = new Uint8Array(m.length + b.length); vse.set(m); vse.set(b, m.length);
    return v64(new Uint8Array(await crypto.subtle.digest('SHA-256', vse))); } catch (_) { return null; } } }; }
// В именах трубок «@» — место комнаты: игра номера на сервер не шлёт и адреса комнаты не знает, его подставляет замок (и убирает из имени пришедшей трубки).
const MESTO = '@', vmesto = (t, k) => Array.isArray(t) ? t.map(x => x.replace(MESTO, k)) : t.replace(MESTO, k);
export const otkryto = (fabrika, k) => (broker, slushat, pisat, naPismo, naSost, zav = null) => { const q = fabrika(broker, vmesto(slushat, k), vmesto(pisat, k), (m, t) => naPismo(m, t.replace(k, MESTO)), naSost, zav ? { t: vmesto(zav.t, k), m: zav.m } : null); // та же разметка «@» без замка: открытая комната (звонок для старой версии игры, проверки на связи вкладок)
  return { poslat: (o, t = pisat, hranit = false) => q.poslat(o, vmesto(t, k), hranit), steret: t => q.steret(vmesto(t, k)), gotov: () => q.gotov(), proverit() { if (q.proverit) q.proverit(); }, zakryt: () => q.zakryt() }; };
export function zamknut(fabrika, Zp) { return (broker, slushat, pisat, naPismo, naSost, zav = null) => { let sv = null, Z = null, zhiv = true, ush = Promise.resolve(), prish = Promise.resolve(); const R = t => vmesto(t, Z.komnata); let moj = null;
  const posle = f => (ush = ush.then(f).catch(() => {})); // письма уходят по одному, в том порядке, в каком их послали: шифрование не мгновенное
  Zp.then(async z => { if (!zhiv) return; Z = z; const zv = zav ? { t: R(zav.t), m: await Z.zakryt(zav.m, R(zav.t), true) } : null; if (!zhiv) return;
    sv = fabrika(broker, R(slushat), R(pisat), (p, t) => { prish = prish.then(async () => { const o = await Z.otkryt(p, t, moj || (moj = Z.sluh())); if (o != null && zhiv) naPismo(o, t.replace(Z.komnata, MESTO)); }).catch(() => {}); }, s => zhiv && naSost(s), zv); }).catch(() => { if (zhiv) naSost('net'); });
  return { poslat(o, t = pisat, hranit = false) { if (!sv || !sv.gotov()) return false; posle(async () => { const p = await Z.zakryt(o, R(t), hranit); if (sv) sv.poslat(p, R(t), hranit); }); return true; },
    steret(t) { if (sv) posle(() => sv && sv.steret(R(t))); }, gotov: () => !!sv && sv.gotov(), proverit() { if (sv && sv.proverit) sv.proverit(); },
    zakryt() { zhiv = false; posle(() => { const q = sv; sv = null; if (q) q.zakryt(); }); } }; }; }
