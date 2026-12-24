// pochta.js — почта у моей звезды (доска, строка 20; АРИЗ design/neon_dom/ariz_pochta_1812.md; план 18.12, раздел 5.5).
// Письмо — запись в телефоне: { id, rod, ot, imya, t, chto }. rod: 'drug' — пропущенный зов друга (ot — его номер), 'studiya' — письмо из novosti.json.
// От одного отправителя лежит одно письмо: новое заменяет старое. Дом-галактика (dom.js) ставит письма телами у моей звезды; выстрел в письмо его забирает.
// K: mem — память телефона, klyuch — имя записи, chas() — время в мс. Z в spisok(Z): max — сколько писем живёт, chasov — сколько часов.
export function sozdat(GS, K) {
  const chit = k => { try { const z = JSON.parse(K.mem.getItem(k) || 'null'); return Array.isArray(z) ? z : []; } catch (_) { return []; } }, pis = (k, z) => { try { K.mem.setItem(k, JSON.stringify(z)); } catch (_) {} };
  const godno = p => p && typeof p.id === 'string' && typeof p.rod === 'string' && Number.isFinite(p.t);
  return {
    polozhit(p) { if (!p || !p.rod || !(p.ot || p.kod)) return ''; const id = p.rod + ':' + (p.ot || p.kod), z = chit(K.klyuch).filter(q => godno(q) && q.id !== id);
      z.push({ id, rod: p.rod, ot: p.ot || '', imya: String(p.imya || '').slice(0, 24), t: Number.isFinite(p.t) ? p.t : K.chas(), chto: p.chto || '' }); pis(K.klyuch, z); return id; },
    spisok(Z) { const bylo = chit(K.klyuch), z = bylo.filter(q => godno(q) && K.chas() - q.t < Z.chasov * 3600e3).sort((a, b) => a.t - b.t).slice(-Z.max); if (z.length !== bylo.length) pis(K.klyuch, z); return z; }, // старые улетают сами
    vzyat(id) { const z = chit(K.klyuch), p = z.find(q => q.id === id) || null; if (p) pis(K.klyuch, z.filter(q => q.id !== id)); return p; },
    novosti(sp) { const vid = chit(K.klyuch + '_v'); let n = 0; for (const q of Array.isArray(sp) ? sp : []) if (q && q.kod && !vid.includes(q.kod)) { vid.push(q.kod); this.polozhit({ rod: 'studiya', kod: String(q.kod), imya: q.imya || '', chto: q.chto || 'boj' }); n++; } if (n) pis(K.klyuch + '_v', vid.slice(-50)); return n; }, // письмо студии приходит один раз
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['15b93ee'] = 1;
