// Проба меню без игры: бой пропущен, друг отвечает сам. Так видно рост сети и все переходы.
import { sozdatMenyu } from './menyu.js?b=194c466';
const KL = 'menyu_proba', zapros = new URLSearchParams(location.search);
const K = await fetch(new URL('menyu.json?b=194c466', import.meta.url)).then(r => r.json()), S = K.slova.ru;
let hran = { n: K.proba.boj, zvuk: true }; try { Object.assign(hran, JSON.parse(localStorage.getItem(KL) || '{}')); } catch (e) { /* закрытое хранилище */ }
if (zapros.has('n')) hran.n = +zapros.get('n') || 0;
hran.vzryv = zapros.get('vzryv') !== '0' && !hran.n; // с первого боя проба начинается, как игра: с темноты и взрыва
const sohr = () => { try { localStorage.setItem(KL, JSON.stringify({ n: M.sost.n, zvuk: M.sost.zvuk })); } catch (e) { /* то же */ } };
const zhdat = ms => new Promise(r => setTimeout(r, ms)); let zov = 0;
const M = await sozdatMenyu(document.body, {
  sost: { ...hran, druzya: [{ imya: K.proba.drug, seti: true, schet: K.proba.schet }, { imya: 'Димон', seti: false, schet: [3, 4] }] },
  na: {
    igrat: async () => { await zhdat(250); M.vernulsya({ pobeda: true }); sohr(); },
    vyzvat: () => { zov = setTimeout(() => M.otvetil(), 2400); }, otmena: () => clearTimeout(zov),
    duel: async () => { await zhdat(250); M.vernulsyaVdvoem({ pobeda: true }); },
    pozvat: () => { if (navigator.share) navigator.share({ url: location.href }).catch(() => {}); },
    nastrojki: () => list.classList.add('vid'),
  },
});
// лист пробы: поставить начало, середину или конец похода
const list = M.koren.querySelector('.list'), lv = list.firstElementChild; lv.firstElementChild.textContent = S.nastrojki;
const punkt = (n, pr, f) => { const b = document.createElement('button'); b.innerHTML = `<span>${n}</span><em>${pr}</em>`; b.onclick = f; lv.append(b); return b; };
const bz = punkt(S.zvuk, M.sost.zvuk ? '●' : '○', () => { M.obnovit({ zvuk: !M.sost.zvuk }); bz.lastChild.textContent = M.sost.zvuk ? '●' : '○'; sohr(); });
for (const [n, k] of [[S.s_nachala, 0], [S.seredina, K.proba.boj], [S.projden, K.put.boev]]) punkt(n, String(k), () => { M.obnovit({ n: k }); sohr(); list.classList.remove('vid'); if (!k) M.vzryv(); });
list.onclick = e => { if (e.target === list) list.classList.remove('vid'); };
window.__menyu = M;
