// dalshe.js — поход пройден, а сеть растёт дальше: каждый новый бой идёт на случайном поле (АРИЗ design/neon_svobodno/karty_sluchaj_2312/ariz_karty_sluchaj_2312.md, «Пятый заход»).
// Победа на новом поле — новая клетка сети: строку боя пишет dom_boi.js тем же видом, что у похода, ключ — «к» и зерно поля. Поле помнит лучшее время, его можно сыграть снова.
// Цель боя — своё же время. На новом поле её ещё нет, поэтому берём темп игрока: во сколько раз он в среднем медленнее роботов, умножить на время роботов на этом поле.
// Проигрыш ничего не отнимает: поле ждёт. После smena поражений подряд приходит другое.
// K — карты (karty.js), KJ — karty.json, hran(ключ, значение?) — память телефона, zapisat(hran, k, S) — строка боя (dom_boi.js), sluchaj() — от 0 до 1.
const KL = 'neon_dalshe', BOI = 'neon_set_boi', sred = L => [...L].sort((a, b) => a - b)[L.length >> 1];
export function sozdat({ K, KJ, hran, zapisat, sluchaj = Math.random }) {
  const N = KJ.posle, sek = new Map(KJ.zapas.boj.map((z, i) => [z, KJ.sek.boj[i]])), obychno = sred(KJ.sek.boj), klyuch = z => 'к' + z, moj = k => /^к\d+$/.test(k || ''), zerno = k => +k.slice(1);
  // Запись могла прийти испорченной (копия с другого телефона): берём только настоящие поля и конечные числа, иначе дом не откроется
  const byvalo = new Map(), pole = z => { if (!/^\d+$/.test(z)) return false; z = +z; if (!byvalo.has(z)) byvalo.set(z, sek.has(z) || !!K.karta(z)); return byvalo.get(z); }, chislo = t => Number.isFinite(t) && t > 0, polya = o => Object.fromEntries(Object.entries(o && typeof o === 'object' && !Array.isArray(o) ? o : {}).filter(([z, t]) => pole(z) && chislo(t))), spisok = (l, da) => Array.isArray(l) ? l.filter(da) : [], celoe = n => Number.isInteger(n) && n > 0 ? n : 0;
  const st = () => { const q = hran(KL) || {}; return { L: polya(q.L), s: Number.isInteger(q.s) && sek.has(q.s) ? q.s : null, p: celoe(q.p), t: spisok(q.t, chislo), b: celoe(q.b), i: spisok(q.i, z => Number.isInteger(z) && pole(z)), g: polya(q.g) }; }; // L — лучшее время полей, s — поле, которое ждёт, p — поражений на нём подряд, t — темп последних побед, b — сколько раз побил себя, i — последние поля по порядку: новое на них не похоже, g — непобитые цели взятых полей
  const temp = q => { const L = q.t.length ? q.t : Object.values(hran('neon_vremya_urovni') || {}).map(t => t / obychno); return Math.min(N.temp[1], Math.max(N.temp[0], L.length ? sred(L) : 1.5)); };
  const cel = (z, q = st()) => q.g[z] || q.L[z] || Math.max(N.min_s, Math.round((sek.get(z) || obychno) * temp(q)));
  function novoe(q) { let z = null; for (let i = 0; i < 40; i++) { z = K.sleduyushchaya(q.i, 'boj', Math.floor(sluchaj() * 2 ** 32)); if (!(z in q.L)) return z; } const L = KJ.zapas.boj.filter(k => !(k in q.L)); return L.length ? L[Math.floor(sluchaj() * L.length)] : z; } // взяты все — поля идут по второму кругу
  // Поле, которое зовёт сейчас. Оно не меняется от того, что на него посмотрели
  function sled() { const q = st(); if (q.s == null || !sek.has(q.s)) { q.s = novoe(q); q.p = 0; q.i = [...q.i, q.s].slice(-KJ.dalshe); hran(KL, q); } return { zerno: q.s, cel: cel(q.s, q) }; }
  // «Другое поле»: игрок сам просит сменить. Новое не то, что ждало, и не то, что сейчас на экране (bylo); прежнее больше не ждёт
  function drugoe(bylo) { const q = st(), net = z => z == null || z === q.s || z === bylo, i = bylo == null || q.i[q.i.length - 1] === bylo ? q.i : [...q.i, bylo]; let z = null; for (let k = 0; k < 12 && net(z); k++) z = novoe({ ...q, i }); if (net(z)) z = KJ.zapas.boj.find(k => !net(k)) ?? z; q.s = z; q.p = 0; q.i = [...i, z].slice(-KJ.dalshe); hran(KL, q); return { zerno: z, cel: cel(z, q) }; }
  // Бой окончен. Ответ — побил ли себя и на сколько секунд
  function itog(z, S) {
    const q = st(), t = Math.round(S.t * 10) / 10, c = cel(z, q);
    if (S.itog !== 1) { if (z === q.s && ++q.p >= N.smena) q.s = null; hran(KL, q); return { cel: c, pobil: false }; }
    const pobil = t < c, nov = !(z in q.L); if (pobil) { q.b++; delete q.g[z]; } else if (nov) q.g[z] = c; /* не вышло — цель ждёт прежняя, мягче не станет */ q.L[z] = nov ? t : Math.min(t, q.L[z]); q.t = [...q.t, t / (sek.get(z) || obychno)].slice(-N.poslednih); if (z === q.s) { q.s = null; q.p = 0; } hran(KL, q);
    zapisat(hran, klyuch(z), S); const B = hran(BOI), b = B && B.L.find(x => x.k === klyuch(z)); if (b) { b.mir = z % 5; b.zol = q.g[z] ? 0 : 1; hran(BOI, B); } // mir — цвет участка сети, zol — цель поля побита
    return { cel: c, pobil, na: Math.max(1, Math.round(c - t)), nov };
  }
  const imya = (z, yaz) => { const i = K.karta(z).imya; return i[yaz] || i.ru; };
  // Дом после похода: взятые поля горят вместе с боями, следующий соперник — случайное поле. zanyat — на доме уже есть бой важнее (утренняя звезда, бой на паузе)
  function dom(d, { zanyat, tiho, yaz, slovo, mmss, mirov }) {
    const L = Object.keys(st().L), n = d.n + L.length, r = { ...d, n, gorit: { ...d.gorit }, mirov: mirov(n + d.orb.length) }; for (const z of L) r.gorit[klyuch(z)] = 1;
    if (zanyat) { r.kl += '+' + L.length; return r; }
    const { zerno: z, cel: c } = sled(), k = klyuch(z); return { ...r, kl: [k, n, (d.zavtra || []).join('+')].join(), pole: K.karta(z).doma.flatMap(([x, y, , , par, v]) => [{ x, y, v: v || 0, r: 0.76 }, ...(par ? [{ x: -x, y: -y, v: v ? 3 - v : 0, r: 0.76 }] : [])]), boj: { k, sek: z % 5, strazh: false, imya: tiho ? '' : imya(z, yaz), pod: tiho ? '' : slovo('cel', { t: mmss(c) }), dolya: 0 } };
  }
  const pro = (k, yaz, mmss, slovo) => { const q = st(), z = zerno(k), t = q.L[z]; return { imya: imya(z, yaz), pod: !t ? '' : q.g[z] ? mmss(t) + '  ' + slovo('cel', { t: mmss(q.g[z]) }) : '★  ' + mmss(t) }; };
  return { sled, drugoe, cel, itog, dom, pro, moj, zerno, luchshee: z => st().L[z] ?? null, skolko: () => Object.keys(st().L).length, pobil: () => st().b };
}
;(globalThis.__sb || (globalThis.__sb = {}))['ae576d8'] = 1;
