// schet.js — счёт дуэлей с каждым другом за всё время (доска, строка 19; АРИЗ design/neon_dom/ariz_dom_1812.md)
// и сет пары до do_pobed побед («Решающая зовёт», АРИЗ design/neon_svobodno/reshayushchaya_2212/ariz_reshayushchaya_2212.md):
// сет живёт по номеру друга без срока — переживает новую встречу, новый код и паузу в несколько дней.
// Хранится в телефоне: { по номеру друга: [мои победы, его победы], posl: номер последнего соперника, set: { по номеру: [мои, его] }, dl: { по номеру: длина серии, если её меняли на мосту } }.
// K: mem — память телефона, klyuch — имя записи; do_pobed — сколько побед закрывает сет (по умолчанию 2).
export function sozdat(GS, K) {
  const chit = () => { try { const z = JSON.parse(K.mem.getItem(K.klyuch) || 'null'); return z && typeof z === 'object' ? z : {}; } catch (_) { return {}; } };
  const pis = z => { try { K.mem.setItem(K.klyuch, JSON.stringify(z)); } catch (_) {} };
  const godna = s => Array.isArray(s) && s.length === 2 && s.every(x => Number.isInteger(x) && x >= 0);
  const DO0 = Math.max(1, (K.do_pobed | 0) || 2), DO = (z, id) => (z.dl && z.dl[id] | 0) > 0 ? z.dl[id] | 0 : DO0, sl = (z, k) => (z[k] && typeof z[k] === 'object' && !Array.isArray(z[k]) ? z[k] : (z[k] = {}));
  const setOtkryt = (z, id) => { const s = sl(z, 'set')[id]; return godna(s) && Math.max(s[0], s[1]) < DO(z, id) ? s : [0, 0]; }; // закрытый сет: следующая партия открывает новый 0:0
  return {
    dobavit(id, pobeda) { if (!id) return null; const z = chit(), s = godna(z[id]) ? z[id] : [0, 0]; s[pobeda ? 0 : 1]++; z[id] = s; z.posl = id;
      const st = setOtkryt(z, id).slice(); st[pobeda ? 0 : 1]++; z.set[id] = st; pis(z); return s; }, // итог дуэли с этим другом: всего и сет
    vzyat(id) { const s = chit()[id]; return godna(s) ? s : null; }, posl: () => chit().posl || '',
    dlina(id) { return DO(chit(), id); }, // сколько побед закрывает серию с этим другом
    dlinaPostavit(id, n, snachala) { if (!id || !(n > 0)) return; const z = chit(); sl(z, 'dl')[id] = n | 0; if (snachala) sl(z, 'set')[id] = [0, 0]; pis(z); }, // snachala — новая серия другой длины: закрытый сет с новой длиной не открывается снова
    set(id) { if (!id) return null; const z = chit(), s = sl(z, 'set')[id]; if (!godna(s)) return null; return { s: s.slice(), zakryt: Math.max(s[0], s[1]) >= DO(z, id) ? (s[0] > s[1] ? 1 : 2) : 0 }; }, // сет как он есть после последней партии; zakryt — чей сет закрылся (0 — идёт)
    setOtkrytyj(id) { return id ? setOtkryt(chit(), id).slice() : [0, 0]; }, // сет, в котором пойдёт следующая партия
    setPostavit(id, s) { if (!id || !godna(s) ) return; const z = chit(); if (Math.max(s[0], s[1]) > DO(z, id)) return; sl(z, 'set')[id] = s.slice(); pis(z); }, // гость берёт сет хозяина зеркалом: телефоны не расходятся
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['9c5b822'] = 1;
