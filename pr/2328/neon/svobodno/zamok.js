// zamok.js — слова игрока под замком: письма идут через общий сервер и лежат в открытом репозитории. Закрываем разовым ключом AES, сам он закрыт открытым ключом игры (neon.json → otzyv.klyuch).
// Закрытый ключ не в репозитории; открывает proby/neon/otzyvy.mjs. Нет crypto.subtle (не https) — null: такие слова не шлём.
const b64 = b => { let s = ''; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return btoa(s); }, iz64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const RSA = { name: 'RSA-OAEP', hash: 'SHA-256' };
export async function zakryt(n, tekst) { const C = globalThis.crypto && crypto.subtle; if (!C || !n) return null;
  const R = await C.importKey('jwk', { kty: 'RSA', n, e: 'AQAB' }, RSA, false, ['encrypt']), a = await C.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']), iv = crypto.getRandomValues(new Uint8Array(12));
  return [await C.encrypt(RSA, R, await C.exportKey('raw', a)), iv, await C.encrypt({ name: 'AES-GCM', iv }, a, new TextEncoder().encode(tekst))].map(b64).join('.'); }
export async function otkryt(jwk, s) { const C = crypto.subtle, [k, iv, t] = String(s).split('.').map(iz64), R = await C.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, d: jwk.d, p: jwk.p, q: jwk.q, dp: jwk.dp, dq: jwk.dq, qi: jwk.qi }, RSA, false, ['decrypt']);
  const a = await C.importKey('raw', await C.decrypt(RSA, R, k), 'AES-GCM', false, ['decrypt']); return new TextDecoder().decode(await C.decrypt({ name: 'AES-GCM', iv }, a, t)); }
;(globalThis.__sb || (globalThis.__sb = {}))['6a2e4bd'] = 1;
