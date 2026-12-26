// Поля «Портала-пушки» (vertushka.json): принятые ситом случайные карты, к которым роботы подобрали пару порталов (design/neon_svobodno/portal_2412/sad.mjs).
// На обычных случайных картах порталов почти нет (одна из 180): при прежнем правиле пара открывала прямой выстрел в чужое Ядро. Здесь выход вращается, и такого выстрела нет.
// Поле знает своё зерно (OT + номер), поэтому работает всё, что умеют случайные карты: «другая карта», точки сети, ключ поля вдвоём.
const OT = 990000;
// K — карты (karty.js), J — vertushka.json, vkl() — включено ли правило здесь. Знать поле по зерну обязаны оба телефона и всегда, а предлагает его только тот, у кого правило включено.
export function portalnye(K, J, vkl) { if (!K || !J) return K; const karta = K.karta, sled = K.sleduyushchaya, sp = J.spisok, nash = z => z > OT && z <= OT + sp.length;
  const dvojnik = (z, ist) => ist.includes(nash(z) ? sp[z - OT - 1].iz : OT + 1 + sp.findIndex(p => p.iz === z)); /* поле с порталами сделано из обычного (iz), планеты те же: после одного второе не предлагаем, иначе «другая карта» оставляет планеты на месте (26.12, svob_karty) */
  K.karta = (z, ...a) => { if (!nash(z)) return karta(z, ...a); const p = sp[z - OT - 1]; return { zerno: z, v: 1, imya: p.imya, lico: { s: 'portal', b: '', f: '', z: [] }, yadro: p.yadro, doma: p.doma, sv: { kamni: [], zerkala: [], ...p.sv }, zakony: [] }; };
  // в случайном бое поле с порталами — не реже каждого kazhdoe-го; вдвоём тем же правилом оно попадает в тройку на выбор
  K.sleduyushchaya = (ist = [], rezhim = 'boj', sluchaj = 0, o = {}) => { if (rezhim === 'boj' && vkl() && !ist.slice(1 - J.kazhdoe).some(nash)) { const vse = sp.map((_, i) => OT + 1 + i).filter(z => !o.mozhno || o.mozhno(K.karta(z))), nov = vse.filter(z => !ist.includes(z) && !dvojnik(z, ist)), L = nov.length ? nov : vse; if (L.length && (ist.length >= J.kazhdoe - 1)) return L[(sluchaj >>> 0) % L.length]; } return sled(ist, rezhim, sluchaj, { ...o, mozhno: k => !nash(k.zerno) && !dvojnik(k.zerno, ist) && (!o.mozhno || o.mozhno(k)) }); /* прежний выбор строит карту из любого зерна: нашему зерну он дал бы чужое поле */ };
  return K; }
// Запас случайных карт узнаёт о наших полях до создания карт: после похода «ждущее» поле обязано быть в запасе со своим временем (dalshe.js), и перезагрузка не теряет показанное поле.
export function vZapas(KJ, J, vkl) { if (J && vkl) for (const [z, s] of [[KJ.zapas.boj, KJ.sek.boj], ...(KJ.yasno ? [[KJ.yasno.boj, KJ.yasno.sek]] : [])]) J.spisok.forEach((p, i) => { z.push(OT + 1 + i); s.push(p.sek); }); return KJ; }
// Адрес ?portal=1 сразу открывает бой на поле с порталами, «другая карта» даёт следующее по кругу. Прогресс похода эти бои не трогают.
export function proba(SL, J) { const n0 = J.spisok.length; let n = -1; SL.K.sleduyushchaya = () => OT + 1 + (n = (n + 1) % n0); return k => SL.nachat(OT + (n = Math.max(0, Math.min(n0, k) - 1)) + 1); }
;(globalThis.__sb || (globalThis.__sb = {}))['682ad16'] = 1;
