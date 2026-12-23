// lobbi.js — лобби, выбор карты и табло игры вдвоём (АРИЗ design/neon_svobodno/duel_sport_2312/ariz_most.md). Вид — most_dvoih.js, связь и бой — onlajn.js.
// Правда у хозяина: он раз в povtor_ms шлёт письмо «lb» { nom, karty, vybor, vyb, got, niti, vsego, pobeda }, друг отвечает «lg» { nom, g, v }. Письма повторяются, поэтому потеря одного не страшна.
// vybor — чей ход выбирать карту: 0 — карта одна, 1 — хозяин, 2 — друг. Друг молчит дольше tiho_s — его сеть гаснет и «готов» снимается.
// c: { K — onlajn.most, W, rol(), shli(письмо), nachat(ключ карты), imya(), ya(), SCH, drugId(), do_pobed, polya(), T(ключ, вставки), slat() — отправить ссылку, kod() — код игры, domoj(), zanovo(), sluchaj(), sluchajnaya() → ключ случайной карты или null, najti(ключ) → поле, zakon(я проиграл) → { t, sm } или null, smenit() }
const SN = 'sn:'; // метка стихии в ключе карты
export function sozdatLobbi(c) {
  const K = c.K, kor = document.createElement('div'); kor.id = 'most'; kor.hidden = true; document.body.appendChild(kor); const nazad = document.createElement('button'); nazad.className = 'mnaz'; nazad.textContent = '‹';
  let M = null, st = null, L = null, moyo = { g: 0, v: -1 }, zhiv = 0, poslano = 0, t00 = 0, kadrT = 0, ushel = false, slal = false, niti = [], grX = 0, zakrT = 0; const T = () => (performance.now() - t00) / 1000, drugKto = () => c.rol() === 'h' ? 2 : 1, yaKto = () => 3 - drugKto(), zerk = k => c.rol() === 'h' ? k : k ? 3 - k : 0;
  const gruz = () => grX || (grX = Promise.all([import('./most_dvoih.js'), import('./rost.js'), fetch('most_dvoih.json').then(r => r.json())]).then(([m, r, d]) => { t00 = performance.now(); M = m.sozdatMost(kor, d, r.vyrastit); kor.appendChild(nazad); addEventListener('resize', razmer); razmer(); return M; }).catch(e => { grX = 0; throw e; }));
  const razmer = () => { if (M) M.razmer(innerWidth, innerHeight, devicePixelRatio || 1); };
  const pole = kl => { const sn = String(kl).startsWith(SN), k = sn ? kl.slice(SN.length) : kl, p = c.polya().find(q => q.k === k) || c.najti && c.najti(k); if (!p) return { imya: c.T('novoe_pole'), doma: [], kamni: [] }; const yx = p.yadro || 0, d = [[yx, -6.4, 1, 0.95], [-yx, 6.4, 2, 0.95]], km = []; for (const [x, y, , , z, vl] of p.doma) { d.push([x, y, vl || 0, 0.62]); if (z) d.push([-x, -y, vl ? 3 - vl : 0, 0.62]); } for (const q of (p.sv && p.sv.kamni) || []) for (const s of [1, -1]) km.push({ x: s * (q.cx + (q.R || 0)), y: s * q.cy, r: q.r });
    return { imya: sn ? c.T('sverhnovaya') : p.imya, zvezda: sn, doma: d.map(([x, y, vlad, r]) => ({ x, y, vlad, r })), kamni: km }; }; // своё Ядро внизу у обоих: поле само на себя повёрнуто
  // «Сверхновая» — стихия точки боя: то же поле, в середине ничья Звезда. Приходит третьей картой к проигравшему, но не два боя подряд
  const razdat = n => { const adr = new URLSearchParams(location.search).get('polya'); if (adr && c.polya().some(p => p.k === adr)) return [adr]; /* адрес ?polya=<ключ> ставит одно поле, как и без моста: проба и тесты */ const v = ['', ...c.polya().map(p => p.k)].filter(k => !L || !L.karty.includes(k)), o = [], im = new Set(); // случайные карты (karty.js) идут первыми, одна из трёх — знакомое поле; имена на столе не повторяются
    for (let i = 0; i < 12 && o.length < (n > 1 ? n - 1 : 1); i++) { const k = c.sluchajnaya && c.sluchajnaya(); if (!k) break; const q = pole(k).imya; if (!im.has(q)) { im.add(q); o.push(k); } }
    if (o.length) v.splice(v.indexOf(''), v.includes('') ? 1 : 0); while (o.length < n && v.length) { const k = v.splice(Math.floor(c.sluchaj() * v.length), 1)[0]; if (!im.has(pole(k).imya) || v.length < 1) o.push(k); } if (n > 2 && K.sverhnovaya && !(L && L.karty.some(k => k.startsWith(SN)))) { const i = o.findIndex(k => k); if (i >= 0) { const [k] = o.splice(i, 1); o.push(SN + k); } } return o.length ? o : ['']; }; // карты следующего боя: не те, что были перед глазами
  // нити серии: порядок боёв помним, пока открыта игра; пришли с открытым сетом с прошлого вечера — берём из счёта
  const nitiIz = () => { const s = c.SCH.setOtkrytyj(c.drugId()), n = [1, 2].map(k => niti.filter(q => q === k).length); if (n[0] !== s[0] || n[1] !== s[1]) niti = [...Array(s[1]).fill(2), ...Array(s[0]).fill(1)]; return niti; };
  // длина серии (АРИЗ ariz_dlina_serii.md): меняет любой, пока в серии нет боёв; правда у хозяина, друг просит письмом lg (d). Смена снимает «готов» у обоих
  let dlVyb = 0; const dlina = () => (c.drugId() ? c.SCH.dlina(c.drugId()) : dlVyb) || c.do_pobed, dlMozhno = () => !!(K.dliny && st && L && !L.niti.length && !L.pobeda && !st.pobeda);
  function dlPostavit(n) { if (!dlMozhno() || !K.dliny.includes(n) || n === dlina()) return; dlVyb = n; c.SCH.dlinaPostavit(c.drugId(), n, true); L = { ...L, nom: L.nom + 1, vsego: vsego(), vyb: -1, got: { 1: 0, 2: 0 } }; moyo = { g: 0, v: -1 }; sobrat(); skazat(); }
  const dlVybrat = n => { if (!dlMozhno() || n === (L.vsego + 1) / 2) return; if (c.rol() === 'h') dlPostavit(n); else { moyo.d = n; skazat(); } };
  const vsego = () => dlina() * 2 - 1;

  function pokazat() { clearTimeout(zakrT); if (!M) { gruz().then(() => st && pokazat()).catch(() => { st = null; }); return; } kor.hidden = false; kor.style.opacity = ''; document.body.classList.add('most'); razmer(); if (!kadrT) kadrT = requestAnimationFrame(kadr); }
  function kadr() { kadrT = 0; if (kor.hidden || !st) return; shag(); if (!st) return; M.ris(T(), st); kadrT = requestAnimationFrame(kadr); }
  const skryt = () => { kor.hidden = true; document.body.classList.remove('most'); st = null; };
  function slova() { // одна мысль на строку: кто там, что в середине, что делать пальцу
    const im = (c.imya() || c.T('drug')).replace(/[<>&"]/g, ch => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[ch]), est = st.drug.est, tvoj = st.karty.length > 1 && L && L.vybor === yaKto() && st.vybral < 0, ego = L && L.vybor === drugKto() && st.vybral < 0, pob = st.pobeda, vs = c.SCH.vzyat(c.drugId()) || [0, 0], n = [1, 2].map(k => st.niti.filter(q => q === k).length), resh = !pob && st.niti.length && Math.min(...n) === dlina() - 1;
    st.zovu = !est || !st.ya.gotov && (pob || !tvoj && !ego); const kn = st.karty[Math.max(0, st.vybral)] || { imya: '' };
    st.slova = { drug: [im, !est ? (c.rol() === 'h' && c.kod ? c.T('kod', { kod: c.kod() }) : '') : st.drug.gotov ? c.T('gotov') : ''], seredina: pob ? [c.T(pob === 1 ? 'seriya_tvoya' : 'seriya_druga'), c.T('vsego', { a: vs[0], b: vs[1] })] : tvoj ? [c.T('tvoj_vybor'), ''] : ego ? [c.T('drug_vybiraet'), ''] : resh ? [c.T('reshayushchij'), kn.imya] : [kn.imya, ''],
      ya: ushel ? [c.T('drug_ushel'), c.T('kosnis_pozvat')] : !est ? (slal ? [c.T('zhdem_druga'), c.T('kosnis_pozvat')] : [c.T('pozovi'), c.T('kosnis_ssylka')]) : !pob && tvoj ? [c.T('gde_otygraeshsya'), ''] : !pob && ego ? ['', ''] : st.ya.gotov ? [c.T('gotov_ya'), c.T('zhdem_druga')] : pob ? [c.T(pob === 1 ? 'eshche_seriya' : 'revansh'), c.T('kosnis')] : [c.T('kosnis'), ''] };
    st.dlina = dlMozhno() ? { n: (L.vsego + 1) / 2, spisok: K.dliny, do_: c.T('seriya_do'), posle: c.T(L.vsego === 1 ? 'seriya_pobedy' : 'seriya_pobed') } : null;
    st.zakon = c.zakon ? c.zakon(!!(L && L.vybor === yaKto())) : null; } // закон вечера живёт и на мосту; менять его, как и раньше, может проигравший
  const otmetit = (kto, da) => { const q = st[kto]; if (!!q.gotov !== !!da) q.gotov = da ? Math.max(0.001, T()) : 0; };
  function shag() { const t = performance.now(), h = c.rol() === 'h'; if (st.slit) return; // раз в povtor_ms говорим, что у нас
    const est = !!zhiv && t - zhiv < K.tiho_s * 1000 && !ushel; if (st.drug.est !== (est ? 1 : 0)) { st.drug.est = est ? 1 : 0; if (!est) { otmetit('drug', 0); if (h && L) L.got[2] = 0; } slova(); }
    if (t - poslano > K.povtor_ms) skazat(); if (h && L && est && L.got[1] && L.got[2] && (!L.vybor || L.vyb >= 0)) c.nachat(L.karty[Math.max(0, L.vyb)]); }
  function skazat() { poslano = performance.now(); if (c.rol() === 'h') { if (L && zhiv) c.shli({ t: 'lb', ya: c.ya(), ...L }); } else if (L) c.shli({ t: 'lg', nom: L.nom, g: moyo.g, v: moyo.v, ...(moyo.d ? { d: moyo.d } : {}) }); }
  const sobrat = (nov, pob) => { st = { ya: { est: 1, gotov: 0 }, drug: { est: zhiv && !ushel ? 1 : 0, gotov: 0 }, niti: nitiVid(), vsego: L ? L.vsego : vsego(), nov: nov ? T() : 0, pobeda: pob || 0, karty: (L ? L.karty : ['']).map(pole), vybral: L && L.vybor ? L.vyb : 0, slit: 0, slova: null }; slova(); };
  const nitiVid = () => (L ? L.niti : []).map(zerk);
  function novoe(vybor, pob = 0) { // хозяин готовит следующий бой; после закрытой серии мост стоит, пока оба не коснутся
    const n = nitiIz(); const karty = razdat(vybor ? K.kart : 1); if (karty.length < 2) vybor = 0; /* файлы полей не дошли: карта одна, выбирать нечего */ L = { nom: ((L && L.nom) || Math.floor(c.sluchaj() * 1e6)) + 1, karty, vybor, vyb: -1, got: { 1: 0, 2: 0 }, niti: n.slice(), vsego: vsego(), pobeda: pob }; moyo = { g: 0, v: -1 }; }

  const E = {
    mesto: kto => st && M && !kor.hidden ? M.mesta()[kto] : null, otkryt: () => !!st, zhiv: () => !!zhiv && performance.now() - zhiv < K.tiho_s * 1000, est: () => !!K && K.vkl, gotovo: gruz, sost: () => ({ st, L, moyo, est: !!st && !kor.hidden }),
    zhdat(zval) { if (st || c.rol() !== 'h') return; ushel = false; slal = !!zval; // zval — друга уже позвали из списка
      zhiv = 0; niti = []; L = null; novoe(0); sobrat(); pokazat(); }, // хозяин позвал: моя сеть горит, за разрывом темно
    voshel() { zhiv = performance.now(); ushel = false; if (c.rol() === 'h') { if (dlVyb && !nitiIz().length) c.SCH.dlinaPostavit(c.drugId(), dlVyb, true); if (!st || !L) { L = null; niti = []; novoe(0); } else { L.niti = nitiIz().slice(); L.got = { 1: 0, 2: 0 }; moyo.g = 0; } /* друг вернулся: «готов» обоих заново, иначе бой начнётся от одного касания */ sobrat(); pokazat(); skazat(); } }, // друг на связи
    itog(pob) { const kto = pob ? yaKto() : drugKto(), s = c.SCH.set(c.drugId()), zakr = s && s.zakryt; niti.push(pob ? 1 : 2); const vse = niti.slice(), nov = c.rol() === 'h'; // мой 1, его 2 — в моём виде
      if (nov) { L = L || { nom: 1, karty: [] }; novoe(3 - kto, zakr ? (pob ? 1 : 2) : 0); L.niti = vse; } else { L = { ...(L || { karty: [''] }), nom: 0, niti: vse.map(zerk), vybor: 0, vyb: -1, karty: L ? L.karty.slice(0, 1) : [''] }; moyo = { g: 0, v: -1 }; } if (zakr) niti = [];
      zhiv = performance.now(); setTimeout(() => { if (!c.rol() || c.idet()) return; sobrat(true, zakr ? (pob ? 1 : 2) : 0); pokazat(); }, K.itog_ms); }, // поле конца боя видно itog_ms, потом мост и новая нить
    start() { if (!st || !M) return skryt(); st.slit = T() || 0.001; clearTimeout(zakrT); zakrT = setTimeout(skryt, K.slit_ms); }, // два света встретились: точка боя раскрывается в поле
    ushel() { ushel = true; if (st) { st.drug.est = 0; otmetit('drug', 0); otmetit('ya', 0); moyo.g = 0; if (L) L.got = { 1: 0, 2: 0 }; slova(); } }, zakryt() { zhiv = 0; L = null; niti = []; clearTimeout(zakrT); skryt(); },
    pismo(m) { if (m.t !== 'lb' && m.t !== 'lg') return false; zhiv = performance.now(); ushel = false;
      if (m.t === 'lb' && c.rol() === 'g' && Array.isArray(m.karty) && !c.idet()) { const nov = !L || L.nom !== m.nom; if (nov) moyo = { g: 0, v: -1 }; L = { nom: m.nom, karty: m.karty.slice(0, 3).map(String), vybor: m.vybor | 0, vyb: m.vyb | 0, got: m.got || {}, niti: (m.niti || []).slice(0, 9), vsego: Math.min(9, m.vsego | 0) || vsego(), pobeda: m.pobeda | 0 }; { const n = (L.vsego + 1) / 2; if (K.dliny && K.dliny.includes(n) && n !== dlina()) c.SCH.dlinaPostavit(c.drugId(), n, !L.niti.length && !L.pobeda); }
        if (nov) { if (!st && c.byl()) return true; /* поле конца боя ещё видно */ const b = st; sobrat(false, 0); if (b && b.pobeda) Object.assign(st, { pobeda: b.pobeda, niti: b.niti }); if (b) st.nov = b.nov; slova(); pokazat(); } if (st) { prinyatVybor(L.vybor === yaKto() ? moyo.v : L.vyb); otmetit('drug', L.got[1]); slova(); } }
      else if (m.t === 'lg' && c.rol() === 'h' && L && m.nom === L.nom) { if (L.vybor === 2 && L.vyb < 0 && m.v >= 0 && m.v < L.karty.length) L.vyb = m.v | 0; L.got[2] = m.g ? 1 : 0; if (m.d) dlPostavit(m.d | 0); if (st) { prinyatVybor(L.vyb); otmetit('drug', L.got[2]); slova(); } } return true; },
  };
  const prinyatVybor = v => { if (st.karty.length > 1 && v >= 0 && st.vybral < 0) { st.vybral = v; st.vybT = T(); } };
  const got = da => { moyo.g = da ? 1 : 0; if (c.rol() === 'h' && L) L.got[1] = moyo.g; otmetit('ya', da); slova(); skazat(); };
  nazad.addEventListener('click', e => { e.stopPropagation(); c.domoj(); });
  kor.addEventListener('click', e => { if (!st || !M || st.slit || e.target === nazad || e.target.closest('.mz')) return; const q = M.chto(e.clientX, e.clientY, st); if (!q) return;
    if (!st.drug.est) { if (q.k === 'ya') { if (ushel) c.zanovo(); else { slal = true; c.slat(); slova(); } } return; }
    if (q.k === 'karta' && L && L.vybor === yaKto() && st.vybral < 0) { moyo.v = q.i; if (c.rol() === 'h') L.vyb = q.i; prinyatVybor(q.i); got(true); return; } // выбрал карту — сразу готов: одно касание
    if (q.k === 'karta' && c.rol() === 'h' && L && !L.vybor && !L.got[1] && !L.got[2]) { const [k] = razdat(1); if (k != null) { L.karty = [k]; L.nom++; sobrat(); st.nov = 0; skazat(); } return; } // хозяин листает карту касанием
    if (q.k === 'ya' && st.pobeda) { L = { ...L, pobeda: 0, niti: [] }; sobrat(); if (!L.vybor) got(true); return; } // серия закрыта: касание открывает новую
    if (q.k === 'ya' && !(L && L.vybor === yaKto() && st.vybral < 0)) got(!st.ya.gotov); });
  kor.addEventListener('click', e => { if (!st) return; const n = e.target.closest('.mz [data-n]'); if (n) dlVybrat(+n.dataset.n); else if (e.target.closest('.mz u')) { c.smenit(); slova(); } });
  return E;
}
