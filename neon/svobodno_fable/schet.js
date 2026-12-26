// schet.js — счёт дуэлей с каждым другом за всё время (доска, строка 19; АРИЗ design/neon_dom/ariz_dom_1812.md).
// Хранится в телефоне: { по номеру друга: [мои победы, его победы], posl: номер последнего соперника }. Дом-галактика (dom.js) пишет счёт у звезды друга.
// K: mem — память телефона, klyuch — имя записи.
export function sozdat(GS, K) {
  const chit = () => { try { const z = JSON.parse(K.mem.getItem(K.klyuch) || 'null'); return z && typeof z === 'object' ? z : {}; } catch (_) { return {}; } };
  const godna = s => Array.isArray(s) && s.length === 2 && s.every(x => Number.isInteger(x) && x >= 0);
  return {
    dobavit(id, pobeda) { if (!id) return null; const z = chit(), s = godna(z[id]) ? z[id] : [0, 0]; s[pobeda ? 0 : 1]++; z[id] = s; z.posl = id; try { K.mem.setItem(K.klyuch, JSON.stringify(z)); } catch (_) {} return s; }, // итог дуэли с этим другом
    vzyat(id) { const s = chit()[id]; return godna(s) ? s : null; }, posl: () => chit().posl || '',
  };
}
