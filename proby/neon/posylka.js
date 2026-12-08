// Журнал уходит к нам сам (Роман 08.12: «Журнал ошибок то не для меня для тебя ! Я что должен постоянно фоткать сам ?»).
// После каждой партии телефон кладёт письмо в тот же бесплатный ящик MQTT, что у игры вдвоём, с хранением, под своей трубкой:
// s2d-neon/zh/<игрок>/<время>. В письме: версия, уровень, итог, время, касания, закон и события чёрного ящика этой партии.
// При поражении и при ошибке скрипта — ещё маленький снимок поля отдельным письмом (…/<время>/kadr), чтобы большой снимок не сорвал текст.
// Забираем мы: node proby/neon/zabrat_zhurnaly.mjs <папка>. Числа — neon.json → posylka. Игроку ничего нажимать не надо.
import { svyaz } from './svyaz.js';
import { klyuch } from './urovni.js';
// Имя уровня в письме: «5.3», «5.1 переигровка», «с2» (страж), «вызов дня», «узел 31».
export const urImya = (ub, p, sop) => ub ? klyuch(ub) + (p && p.pere ? ' переигровка' : '') : p && p.vyzov ? 'вызов дня' : 'узел ' + (sop ? sop.st : '—');

export const TRUBKA = 's2d-neon/zh';
const novyjId = () => [...crypto.getRandomValues(new Uint8Array(8))].map(x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');
export function igrok(ls = localStorage) { let id = ls.getItem('neon_igrok'); if (!id) { id = novyjId(); try { ls.setItem('neon_igrok', id); } catch (_) {} } return id; }

// Письмо партии из событий чёрного ящика: только события с начала этой партии, не больше sob_max.
export function pismo(K, o) { // o: { v, id, t, ur, itog, dlit, kasaniy, zakon, brosil, L: [[мс, вид, текст]], oshibok, ua }
  let i = o.L.length - 1; while (i > 0 && o.L[i][1] !== 'партия') i--;
  const sob = o.L.slice(Math.max(i, 0)).slice(-K.sob_max).map(e => [e[0] - o.t, e[1], e[2]]);
  return { v: o.v, id: o.id, t: o.t, ur: o.ur, itog: o.itog, dlit: o.dlit, kasaniy: o.kasaniy, zakon: o.zakon || '', brosil: !!o.brosil, oshibok: o.oshibok, ua: o.ua, sob };
}
// Снимок поля: уменьшенный JPEG; не влез в предел — качество ниже, потом без снимка.
export function kadr(holst, K) {
  try { const w = K.kadr_shir, h = Math.round(holst.height * w / holst.width), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(holst, 0, 0, w, h);
    for (let q = K.kadr_kach; q >= 0.2; q -= 0.15) { const u = c.toDataURL('image/jpeg', q); if (u.length <= K.kadr_max) return u; } } catch (_) {}
  return null;
}

export function sozdatPosylku(c) { // c: { D, Q, OT }
  const K = c.D.posylka, q = c.Q.get('posylka'), mozhno = !!(K && K.vkl && !c.Q.get('bot') && q !== 'net' && (q === 'test' || !navigator.webdriver)); // роботы проверки и ?bot не пишут; ?posylka=test — в учебную трубку
  const id = igrok(), ochered = []; let s = null, gotov = false, zakrytT = 0, oshibokPoslano = 0;
  const tr = (t, k) => `${TRUBKA}${q === 'test' ? '_test' : ''}/${id}/${t}${k ? '/' + k : ''}`;
  function otpravit() { // связь по требованию: открыли, отдали очередь, закрыли через zhdat_s
    if (!ochered.length) return; clearTimeout(zakrytT);
    if (!s) s = svyaz(c.D.onlajn.brokery[K.broker || 0], tr('nikto'), tr('x'), () => {}, st => { gotov = st === 'svyaz'; if (gotov) otpravit(); });
    if (gotov) while (ochered.length) { const [t, m] = ochered.shift(); s.poslat(m, t, true); }
    zakrytT = setTimeout(() => { if (s) s.zakryt(); s = null; gotov = false; }, K.zhdat_s * 1000);
  }
  function partiya(o, holst) { // o — как в pismo, без L/id/v; holst — поле после render()
    if (!mozhno) return null; const t = Date.now(), p = pismo(K, { ...o, t, id, v: c.D.versiya, L: c.OT.spisok(), oshibok: c.OT.oshibok(), ua: navigator.userAgent.slice(0, 140) });
    ochered.push([tr(t), p]); if (holst && (o.itog !== 1 || p.sob.some(e => e[1] === 'ОШИБКА'))) { const k = kadr(holst, K); if (k) ochered.push([tr(t, 'kadr'), { t, kadr: k }]); }
    otpravit(); return p;
  }
  function oshibka(holst) { // ошибка скрипта вне конца партии: события и снимок сразу, не больше oshibok_max за запуск
    if (!mozhno || oshibokPoslano >= K.oshibok_max) return; oshibokPoslano++; const t = Date.now();
    ochered.push([tr(t), pismo(K, { t, id, v: c.D.versiya, ur: 'ошибка', itog: 0, L: c.OT.spisok(), oshibok: c.OT.oshibok(), ua: navigator.userAgent.slice(0, 140) })]);
    const k = holst && kadr(holst, K); if (k) ochered.push([tr(t, 'kadr'), { t, kadr: k }]); otpravit();
  }
  return { partiya, oshibka, id, mozhno };
}
