// pamyat.js — счёт режима «Без прицела»: серия побед, лучшая серия, выбранный режим и начатый бой. Поход этих ключей не знает.
const KL = 'neon_bez', BOJ = 'neon_bez_boj', SROK = 864e5; // начатый бой старше суток не продолжаем, как в походе
const cel = v => Number.isInteger(v) && v >= 0 ? v : 0, vzyat = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } }, polozhit = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } };
export const chitat = () => { const o = vzyat(KL) || {}; return { vkl: !!o.vkl, seriya: cel(o.seriya), rekord: Math.max(cel(o.rekord), cel(o.seriya)), partij: cel(o.partij), pobed: cel(o.pobed) }; };
const pisat = o => { polozhit(KL, o); return o; };
export const vklyuchit = da => pisat({ ...chitat(), vkl: !!da });
// Правило первой версии: победа — серия на одну больше, поражение — серия с нуля. Серия же и есть ступень соперника
export const konecBoya = pobeda => { const o = chitat(), s = pobeda ? o.seriya + 1 : 0; zabytBoj(); return pisat({ ...o, seriya: s, rekord: Math.max(o.rekord, s), partij: o.partij + 1, pobed: o.pobed + (pobeda ? 1 : 0) }); };
export const oborvat = () => konecBoya(false); // «Заново» после пятой секунды
export const zapisatBoj = b => polozhit(BOJ, { ...b, kogda: Date.now() });
export const zabytBoj = () => { try { localStorage.removeItem(BOJ); } catch (_) {} };
export const boj = () => { const b = vzyat(BOJ), t = b && Date.now() - b.kogda; return b && b.S && Array.isArray(b.S.doma) && Array.isArray(b.S.voiny) && Number.isInteger(b.z) && Number.isInteger(b.n) && b.n < 1e6 && t >= 0 && t < SROK ? b : null; };
