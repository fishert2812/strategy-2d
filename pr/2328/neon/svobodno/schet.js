// schet.js — память пары: счёт с каждым другом за всё время и за сегодня, номера засчитанных боёв и чей выбор поля.
// Описание: igra_celikom/02_vdvoem.md, пункты «Выбор поля», 3 и 9. Серий нет. «Сегодня» — пока между засчитанными боями меньше chasov часов.
// Хранится в телефоне: { по номеру друга: [мои победы, его победы], posl: последний соперник, p: { по номеру: { s — сегодня [я, он], t — когда был последний бой,
//   b — бои [[номер, чья победа 1 я | 2 он | 0 снят, чей был выбор до боя]…], v — чей выбор поля: 0 оба, 1 я, 2 он, po — сыгранные сегодня поля, pl — [последнее поле, сколько боёв подряд на нём], tri — три поля проигравшего } } }.
// Телефоны сходятся при встрече (slit): оба снимают копию (kopiya) ДО сверки и шлют её; правило одно, поэтому итог у обоих одинаковый.
export function sozdat(GS, K) {
  const chas = K.chas || (() => Date.now()), SROK = (K.chasov || 12) * 3600e3, POMNIM = 60, POLEJ = 200;
  const chit = () => { try { const z = JSON.parse(K.mem.getItem(K.klyuch) || 'null'); return z && typeof z === 'object' && !Array.isArray(z) ? z : {}; } catch (_) { return {}; } };
  const pis = z => { try { K.mem.setItem(K.klyuch, JSON.stringify(z)); } catch (_) {} };
  const cel = x => Number.isInteger(x) && x >= 0 && x < 1e6, godna = s => Array.isArray(s) && s.length === 2 && s.every(cel), sum = s => s[0] + s[1], sw = v => v ? 3 - v : 0;
  const stroki = (a, n) => (Array.isArray(a) ? a : []).filter(k => typeof k === 'string' && k.length < 40).slice(-n);
  // чужую или старую запись приводим к своему виду: лишнее выбрасываем
  const chisto = q => { q = q && typeof q === 'object' ? q : {}; return { s: godna(q.s) ? q.s.slice() : [0, 0], t: q.t > 0 ? Math.min(+q.t, chas()) : 0, v: [0, 1, 2].includes(q.v) ? q.v : 0, po: stroki(q.po, POLEJ), pl: Array.isArray(q.pl) && typeof q.pl[0] === 'string' && q.pl[0].length < 40 && cel(q.pl[1]) ? [q.pl[0], q.pl[1]] : null, tri: Array.isArray(q.tri) && stroki(q.tri, 3).length === 3 ? stroki(q.tri, 3) : null,
    b: (Array.isArray(q.b) ? q.b : []).filter(e => Array.isArray(e) && Number.isInteger(e[0]) && [0, 1, 2].includes(e[1])).slice(-POMNIM).map(e => [e[0], e[1], [0, 1, 2].includes(e[2]) ? e[2] : 0]) }; };
  const para = (z, id) => { if (!z.p || typeof z.p !== 'object') z.p = {}; return z.p[id] = chisto(z.p[id]); }, vsego = (z, id) => godna(z[id]) ? z[id] : (z[id] = [0, 0]);
  const s = (id, f) => { if (!id) return null; const z = chit(), r = f(z, para(z, id)); pis(z); return r; };
  function snyatV(p, vs, n) { const i = p.b.findIndex(e => e[0] === n && e[1]); if (i < 0) return false; const [, r, v] = p.b[i]; if (p.s[r - 1] > 0) p.s[r - 1]--; if (vs[r - 1] > 0) vs[r - 1]--; if (i === p.b.length - 1) p.v = v; p.b[i] = [n, 0, v]; return true; }
  return {
    vzyat(id) { const q = chit()[id]; return godna(q) ? q : null; }, posl: () => chit().posl || '',
    segodnya(id) { return chisto((chit().p || {})[id]); },
    obnovit(id) { return s(id, (z, p) => { if (p.t && chas() - p.t > SROK) Object.assign(p, { s: [0, 0], v: 0, po: [], pl: null, tri: null }); return p; }); }, // новый вечер: зовём, когда открыли «Вдвоём» и когда встретились, но не посреди встречи
    zapisat(id, n, moya) { return s(id, (z, p) => { if (p.b.some(e => e[0] === n)) return false; const r = moya ? 1 : 2; p.b.push([n, r, p.v]); p.s[r - 1]++; vsego(z, id)[r - 1]++; Object.assign(p, { v: 3 - r, t: chas(), tri: null }); z.posl = id; return true; }); }, // бой засчитан один раз, сколько бы писем об итоге ни пришло
    snyat(id, n) { return s(id, (z, p) => snyatV(p, vsego(z, id), n)); },
    vybor(id, v) { s(id, (z, p) => { if (p.v !== v) { p.v = v; p.tri = null; } }); }, tri(id, k) { s(id, (z, p) => { p.tri = k; }); },
    sygrano(id, k) { s(id, (z, p) => { z.posl = id; if (!k) return; p.pl = [k, p.pl && p.pl[0] === k ? p.pl[1] + 1 : 1]; if (!p.po.includes(k)) p.po.push(k); }); },
    iskry(id) { const p = chisto((chit().p || {})[id]), b = p.b.filter(e => e[1]), r = b.length && b[b.length - 1][1]; if (!r) return [0, 0]; let n = 0; for (let i = b.length - 1; i >= 0 && b[i][1] === r; i--) n++; n = Math.min(n, p.s[r - 1]); return r === 1 ? [n, 0] : [0, n]; }, // искры — сегодняшние победы подряд, только у последнего победителя
    kopiya(id) { const z = chit(), p = para(z, id); return { ...p, po: p.po.slice(-60), b: p.b.slice(-20), vs: vsego(z, id) }; },
    slit(id, ego, yaHozyain) { // ego — его копия в его виде; → { spor — победу за один бой взяли оба, novye — номера боёв, о которых я не знал }
      return s(id, (z, p) => { const e = chisto(ego), vs = vsego(z, id), evs = ego && godna(ego.vs) ? ego.vs.slice() : [0, 0]; let spor = false; const novye = [];
        for (const [n, r] of p.b.slice()) { const q = e.b.find(x => x[0] === n); if (q && r && q[1] === r) { snyatV(p, vs, n); snyatV(e, evs, n); spor = true; } } // оба «я победил» или оба «я проиграл»
        for (const [n, r, v] of e.b) if (!p.b.some(x => x[0] === n)) { p.b.push([n, sw(r), sw(v)]); if (r) novye.push(n); } p.b = p.b.slice(-POMNIM);
        const raz = (a, b) => a[0] !== b[1] || a[1] !== b[0], vzyat = (a, b) => sum(b) > sum(a) || sum(b) === sum(a) && raz(a, b) && !yaHozyain;
        if (vzyat(p.s, e.s) || sum(p.s) === sum(e.s) && !raz(p.s, e.s) && !yaHozyain) { p.s = [e.s[1], e.s[0]]; p.v = sw(e.v); p.t = Math.max(p.t, e.t); p.tri = e.tri; p.pl = e.pl; }
        if (vzyat(vs, evs)) z[id] = [evs[1], evs[0]]; for (const k of e.po) if (!p.po.includes(k)) p.po.push(k); return { spor, novye }; }); },
    ubrat(id) { const z = chit(); delete z[id]; if (z.p) delete z.p[id]; if (z.posl === id) z.posl = ''; pis(z); }, // друга стёрли: счёт с ним — только в этом телефоне
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['b9e8028'] = 1;
