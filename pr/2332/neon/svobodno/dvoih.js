// dvoih.js — «Вдвоём» вне боя: что показать, кого зовём, на чём сошлись. Описание игры, раздел 02_vdvoem.md (Д1–Д9, П1, П2, Б1, Б2, Б6а, Б8).
// Вид — ekran_dvoih.js и ekran_s_kem.js, память пары — schet.js, связь и бой — onlajn.js. Состояние каждый раз считается заново из фактов (sostoyanie), поэтому «забыть» снять его нельзя.
// Встреча: хозяин раз в povtor_ms шлёт договор «lb» { nom, pole, tri, v — чей выбор (0 оба, 1 хозяин, 2 гость), got, kto — кто сменил поле, pa — память пары до сверки }, гость отвечает «lg» { nom, g, vy, sm, pa }. Правда о договоре у хозяина, повтор закрывает потерю письма.
// c: { K — onlajn.dvoih, yaz, SCH, DR, polya — { novoe(sygrannye, ne), troe(sygrannye), najti(ключ) }, rol, kod, idet, skryt — страница не видна, shli(письмо), nachat(ключ), pozvat(код, ящик), voiti(код, ящик, сразу), razojtis(), dom(), slat() → 'da' | 'net', svyaz — { est, net, mayak, versiya }, zovi(id, слово), solo(), storozh(зов | null), zvon(имя), zapis(…), znak(вид) }
import { sozdat as sozdatEkran } from './ekran_dvoih.js?b=84855c6';
import { sozdat as sozdatSpisok, plashka } from './ekran_s_kem.js?b=84855c6';
export function sozdat(c) {
  const K = c.K, T = () => performance.now() / 1000, S = c.SCH, D = c.DR; let E = null, N = null, PL = null, gruzT = null;
  let ekr = '', drug = '', byloVid = '', slovo = null; // ekr: '' | 'dv' — «Вдвоём» | 'sk' — «С кем играть»; slovo — строка на время { k, do_ }
  let V = null, zov = null, moePole = '', smN = 0, zakrT = 0; // V — встреча, zov — мой зов { id, t0, otv, vidno, ssylka }
  let kodIshu = 0, kodSt = '', imyaSrazu = false, pokazT = 0, ssyl = null; // ssyl — я пришёл по ссылке или коду: { id }
  let zv = null, stuk = null; const otkaz = {}, otkazov = {}, otmT = {}; /* otkazov[id] — «Не сейчас» подряд; otmT[id] — до какого мига я не зову снова после «Отменить» */ let zvTiho = null; // zv — зовут меня { m, t — последнее письмо, vidno }; stuk — друг пришёл по моей ссылке, а я не на экране { imya, t }; otkaz[id] — до какого мига его зовы не показываем
  const gruz = () => gruzT || (gruzT = Promise.all(['ekran_dvoih.json?b=84855c6', 'ekran_s_kem.json?b=84855c6'].map(f => fetch(f).then(r => r.json()))).then(([a, b]) => { E = sozdatEkran({ K: a, yaz: c.yaz, kasanie: kasDv, sorval: i => c.zvon([['sryv' + i, 880 * Math.pow(2, -i / 6), 660 * Math.pow(2, -i / 6), .16, .07]]) }); N = sozdatSpisok({ K: b, yaz: c.yaz, kasanie: kasSk }); PL = plashka({ K: b, yaz: c.yaz, kasanie: kasPl }); }).catch(e => { gruzT = null; throw e; }));
  const imyaDr = id => (D.spisok().find(d => d.id === id) || {}).imya || '', skazatSlovo = (k, s) => { slovo = { k, do_: T() + s }; }, moyo = v => v ? (c.rol() === 'h' ? v : 3 - v) : 0, hozyain = () => c.rol() === 'h';
  const naMeste = () => !!V && V.byl && !V.ushel && T() - V.zhiv < K.tiho_s, pamyat = () => S.segodnya(drug);
  // поле для экрана: своё Ядро внизу у обоих — поле само на себя повёрнуто
  const pole = k => { const p = c.polya.najti(k); if (!p) return null; const x0 = p.yadro || 0, d = [[x0, -6.4, 'hq', null, 1, .95], [-x0, 6.4, 'hq', null, 2, .95]]; for (const [x, y, tip, n, zerk, vl] of p.doma) { d.push([x, y, tip, n, vl || 0, .62]); if (zerk) d.push([-x, -y, tip, n, vl ? 3 - vl : 0, .62]); }
    return { doma: d.map(([x, y, tip, n, vlad, r]) => ({ x, y, r, vlad, znak: c.znak(tip), chislo: n == null ? undefined : n })) }; };
  const novoe = ne => c.polya.novoe(pamyat().po, ne);

  function sostoyanie() { const p = pamyat(), im = drug ? imyaDr(drug) : '', o = { imya: im, schet: drug ? V && T() < V.cifraT ? V.bylo : p.s : null, iskry: drug ? V && T() < V.cifraT ? V.iskBylo : S.iskry(drug) : null, igra: null, kod: c.kod(), oboim: !p.v, bez_imeni: D.bezImeni() }, est = naMeste(), sv = c.svyaz(), isk2 = a => a && (a[0] ? { chi: 'ya', n: a[0] } : a[1] ? { chi: 'drug', n: a[1] } : null), st = (s, d = {}) => { const q = { ...o, s, ...d }; q.iskry = isk2(q.iskry); if (s === 'P2' && q.knopka === 'predlozhit') { delete q.knopka; q.predlozhit = true; } return q; }; // экран ждёт искры у победившего последним и свою кнопку «Предложить поле»
    const pl = V && V.L && V.L.pole || moePole; o.pole = pole(p.v ? p.po[p.po.length - 1] || pl : pl); if (slovo && T() > slovo.do_) slovo = null; const sl = slovo ? { stroka: slovo.k } : {};
    if (sv.versiya) return sv.versiya === 'sam' ? st('D2', { stroka: 'obnovlyaetsya', knopka: 'obnovit', oboim: false }) : st('D9', { stroka: 'obnovlyaetsya', oboim: false });
    if (sv.net) return st('B6');
    if (V && V.byl) { if (V.ushel || T() - V.zhiv > K.pozvat_s) return st('B1', { oboim: false, ...sl }); if (!est) return st('B2', { oboim: false });
      if (p.v) { const mol = T() - V.vyT > K.dumaet_s, tri = V.L && V.L.tri; return st(p.v === 1 ? 'P1' : 'P2', { polya: (tri || []).map(pole).filter(Boolean), zamok: T() < V.zamok, zovet: p.v === 1 && mol && T() - V.vyT < K.dumaet_s + 1.5, vyberi: V.prosba, ...(p.v === 1 && V.prosba ? { stroka: 'na_meste' } : p.v === 2 && mol ? { knopka: 'predlozhit' } : {}), ...sl }); }
      const g = V.got; return st(g.ya ? 'D7' : g.drug ? 'D8' : 'D6', sl); }
    if (ssyl) return sv.mayak === -3 ? st('D1', { stroka: 'zanyato', knopka: 'svoego', oboim: false }) : st('D9', { oboim: false, imya: im, ...(sv.mayak === 1 ? {} : { stroka: sv.svyaziNet ? 'net_svyazi' : 'ishchem' }) });
    if (zov) { const t = T() - zov.t0; if (sv.svyaziNet) return st('D4', { stroka: 'net_svyazi' });
      if (!zov.id || zov.pismo) return st('D5'); if (zov.otv === 'boj') return st('D4', { stroka: 'doigryvaet' }); if (zov.otv === 'zanyat') return st('D4', { stroka: 'igraet' });
      if (zov.otv === 'net') return st('D4', { stroka: 'ne_mozhet', knopka: 'otpravit' }); return t > K.otveta_s ? st('D4', { stroka: 'ne_otvechaet', knopka: zov.ssylka ? 'eshche' : 'otpravit', otmena: true }) : st('D4'); }
    return st(!drug ? 'D1' : D.vSeti(drug) ? 'D3' : 'D2', { ...sl, ...(otmT[drug] > T() && D.vSeti(drug) ? { tusklo: true } : {}) }); }

  function pokazat() { if (!ekr || c.idet()) return; if (!E) { gruz().then(pokazat, () => {}); return; }
    if (ekr === 'sk') { const n = { druzya: D.spisok().map(d => ({ id: d.id, imya: d.imya, v: d.v, schet: S.vzyat(d.id), t: S.segodnya(d.id).t })).sort((a, b) => b.v - a.v || b.t - a.t).map(({ t, ...d }) => d), imya: D.bezImeni() ? '' : D.ya().imya, nabor: D.nabor, kod: kodSt ? { stroka: kodSt === 'zhdu' ? '' : kodSt } : null }, k = 'sk' + JSON.stringify(n); if (k !== byloVid || !N.otkryt()) { byloVid = k; N.vid(n); } if (E.otkryt()) E.zakryt(); return; }
    const n = sostoyanie(), k = JSON.stringify(n); if (k !== byloVid || !E.otkryt()) { byloVid = k; E.vid(n); } if (N.otkryt()) N.zakryt(); }
  const skryt = () => { ekr = ''; byloVid = ''; if (E) { E.zakryt(); N.zakryt(); } };

  // ——— встреча ———
  function nachatV() { S.obnovit(drug); V = { byl: false, ushel: false, zhiv: 0, zamok: 0, vyT: T(), got: { ya: 0, drug: 0 }, vy: -1, L: null, pa: S.kopiya(drug), slito: false, poslano: 0, smEgo: 0, prosba: false, srazu: false, cifraT: 0, bylo: null, iskBylo: null }; }
  const vladelec = () => moyo(pamyat().v);
  function dogovor(o = {}) { if (!hozyain() || !V) return; const p = pamyat(); let tri = null; if (p.v) { tri = p.tri && p.tri.every(k => c.polya.najti(k)) ? p.tri : c.polya.troe(p.po, p.pl && p.pl[1] < K.podryad && c.polya.najti(p.pl[0]) ? p.pl[0] : null); S.tri(drug, tri); } // три поля проигравшего живут, пока он не выбрал: ушёл и вернулся — те же
    V.L = { nom: ((V.L && V.L.nom) || Math.floor(Math.random() * 1e6)) + 1, v: vladelec(), pole: o.pole || V.L && V.L.pole || moePole || (moePole = novoe()), tri, kto: o.kto || 0 }; V.got = V.srazu && V.slito && !V.L.v ? { ya: 1, drug: 1 } : { ya: 0, drug: 0 }; if (V.slito) V.srazu = false; V.vy = -1; V.vyT = T(); skazat(); }
  function slit(pa) { if (V.slito || !pa) return; V.slito = true; const zhdal = c.nedoigran(), r = S.slit(drug, pa, hozyain()); if (r.spor) skazatSlovo('spor', K.slovo_s); else if (zhdal && r.novye.includes(zhdal)) skazatSlovo('zabrali', K.slovo_s); if (hozyain()) dogovor(); /* после сверки владелец выбора мог смениться */ }
  function skazat() { if (!V || !c.rol()) return; V.poslano = T(); const pa = V.slitoIm ? {} : { pa: V.pa }; if (hozyain()) { if (V.L && V.byl) c.shli({ t: 'lb', ya: D.ya(), ...V.L, g: V.got.ya, gg: V.got.drug, sl: V.slito ? 1 : 0, ...pa }); } else c.shli({ t: 'lg', nom: V.L ? V.L.nom : 0, g: V.got.ya, vy: V.vy, sm: smN, ...(V.predl ? { pr: V.predl } : {}), sl: V.slito ? 1 : 0, ...pa }); }
  const vBoj = k => c.nachat(k), predlozhil = () => { S.vybor(drug, 0); moePole = novoe(V.L && V.L.pole); dogovor({ pole: moePole }); c.zvon('shchelchok'); }; // проигравший думает долго: победитель предлагает новое поле, выбор снова у обоих
  function shag() { const t = T();
    if (V && c.rol() && !c.idet()) { if (t - V.poslano > K.povtor_ms / 1000) skazat();
      if (V.byl && !naMeste() && (V.got.ya || V.got.drug)) { V.got = { ya: 0, drug: 0 }; if (V.L) V.L.nom++; } /* замолчал или ушёл: «готов» снят у обоих */
      if (hozyain() && V.L && naMeste() && V.slito && ekr === 'dv') { const v = pamyat().v; if (!v && V.got.ya && V.got.drug) vBoj(V.L.pole); else if (v && V.vy >= 0 && V.L.tri[V.vy]) vBoj(V.L.tri[V.vy]); } }
    if (zov && !V?.byl) { const e = t - zov.t0; if (zov.id && !zov.pismo && c.svyaz().est && (!zov.posl || t - zov.posl > K.zov_povtor_s) && zov.otv !== 'net') { zov.posl = t; c.zovi(zov.id, ''); }
      if (zov.id && !zov.pismo && (zov.otv === 'net' ? t - zov.otvT > K.otkaz_s : e > (zov.otv === 'boj' ? K.zov_boj_s : K.zov_s))) { if (zov.ssylka) zov.pismo = true; else otmenit(); } }
    if (kodIshu && t > kodIshu) { kodIshu = 0; kodSt = 'net_koda'; ssyl = null; c.razojtis(); }
    vhodyashchij(t); if (t - pokazT > .2) { pokazT = t; pokazat(); } }
  setInterval(shag, 100); setTimeout(() => gruz().catch(() => {}), 1500); // тексты экрана берём заранее: пропадёт интернет — экран всё равно откроется и скажет об этом

  // ——— мой зов ———
  function otmenit() { if (zov && zov.id && !zov.pismo) { c.zovi(zov.id, 'snyat'); otmT[zov.id] = T() + K.snova_s; } zov = null; if (!(V && V.byl)) { V = null; c.razojtis(); } pokazat(); }
  function vstrecha() { if (c.rol() !== 'h' || V && V.byl) { c.razojtis(); c.pozvat(); } nachatV(); if (!moePole) moePole = novoe(); } // новый зов — новая встреча, хозяин — кто звал
  function pozvat() { vstrecha(); zov = { id: drug, t0: T(), otv: '' }; c.zapis('зову'); pokazat(); }
  async function otpravit() { if (!zov) { vstrecha(); zov = { id: '', t0: T(), otv: '' }; } const z = zov, r = await c.slat(); if (zov !== z) return; if (r === 'net') { if (!z.id && !z.ssylka) otmenit(); return; } z.ssylka = true; if (drug && c.zovKomu) c.zovKomu(drug); c.zapis('ссылка отправлена'); pokazat(); } // закрыл «Поделиться», ничего не отправив, — остаёмся, где были

  // ——— касания ———
  function smena() { const k = novoe(V && V.L ? V.L.pole : moePole); moePole = k; c.zvon('shchelchok'); if (!V || !V.byl) return pokazat(); if (hozyain()) dogovor({ pole: k, kto: 1 }); else { smN++; V.got = { ya: 0, drug: 0 }; skazat(); } pokazat(); }
  function kasDv(k, n) { if (k === 'predlozhit') k = 'glav'; const s = sostoyanie().s, sv = c.svyaz();
    if (k === 'nazad') return domoj();
    if (k === 'imya') { if (V && V.byl && !naMeste() || !V || !V.byl) { if (zov && !zov.pismo) otmenit(); ekr = 'sk'; kodSt = ''; pokazat(); } return; }
    if (k === 'pole' && !pamyat().v) return smena(); if (k === 'moe_imya') { imyaSrazu = true; ekr = 'sk'; kodSt = ''; pokazat(); const q = N.kor.querySelector('.mim'); if (q) q.focus(); return; }
    if (k === 'otmena') return otmenit(); if (k === 'zalp') { if (naMeste()) c.shli({ t: 'zalp' }); c.zapis('залп', S.iskry(drug)[0]); return; } 
    if (k === 'vybor') { if (s !== 'P1' || !V.L || !V.L.tri || V.vy >= 0) return; V.vy = n; c.zapis('поле выбрано', V.L.tri[n]); skazat(); shag(); return; }
    if (k !== 'glav') return; if (sv.versiya) return c.obnovit(); if (s === 'D1' && sv.mayak === -3) { c.razojtis(); ssyl = V = null; drug = ''; return pokazat(); }
    if (s === 'P2') { if (T() - V.vyT <= K.dumaet_s) return; c.zapis('предложил поле'); if (hozyain()) predlozhil(); else { V.predl = V.L ? V.L.nom : 0; skazat(); } return pokazat(); }
    if (s === 'D3') { if (!(otmT[drug] > T())) pozvat(); } else if (s === 'D1' || s === 'D2' || s === 'D5') otpravit(); else if (s === 'D4') { const kn = sostoyanie().knopka; if (kn) otpravit(); else otmenit(); }
    else if (s === 'D6' || s === 'D8') { V.got.ya = 1; skazat(); shag(); pokazat(); } else if (s === 'B1') { if (D.vSeti(drug)) pozvat(); else { c.razojtis(); V = null; zov = null; otpravit(); } } }
  function kasSk(k, n) { if (k === 'nazad') { if (kodIshu) { kodIshu = 0; c.razojtis(); } kodSt = ''; ekr = 'dv'; return pokazat(); }
    if (k === 'drug' || k === 'novyj') { c.razojtis(); V = zov = ssyl = null; drug = k === 'drug' ? n : ''; if (drug) S.obnovit(drug); ekr = 'dv'; return pokazat(); }
    if (k === 'kod_otkryt') { kodSt = 'zhdu'; return pokazat(); } if (k === 'imya') { D.imya(n); if (imyaSrazu) { imyaSrazu = false; ekr = 'dv'; } return pokazat(); }
    if (k === 'ubrat') { D.ubrat(n); S.ubrat(n); if (drug === n) drug = ''; return pokazat(); }
    if (k === 'kod') { if (!navigator.onLine) { kodSt = 'net_inet'; return pokazat(); } kodSt = 'ishchem'; kodIshu = T() + K.kod_s; V = zov = null; c.voiti(n, null, false); ssyl = { id: '' }; pokazat(); } }
  function domoj() { const z = zov, zhdet = z && (z.ssylka || z.pismo) && !(V && V.byl) ? { kod: c.kod(), b: c.yashik() } : null; if (z && z.id && !z.pismo) { c.zovi(z.id, 'snyat'); otmT[z.id] = T() + K.snova_s; } skryt(); V = zov = ssyl = null; slovo = null; c.razojtis(!!zhdet); if (zhdet) c.storozh(zhdet); c.dom(); } // ссылка ещё у друга: сторож ждёт его и на главном

  // ——— зовут меня ———
  function vhodyashchij(t) { if (!PL) { if (zv || stuk) gruz().catch(() => {}); return; } const zanyat = !!(c.rol() && (c.idet() || V && V.byl && !V.ushel)) /* друг ушёл со встречи: я свободен, его повторный зов должен дойти (было: «занят» до конца, плашки нет) */ || ekr === 'dv' && !!zv && !!drug && drug !== zv.id;
    if (stuk && t - stuk.t > K.zov_zhiv_s) { stuk = null; if (PL.est() && plVid === 'zhdet') PL.snyat(); } if (stuk && !stuk.vidno && !(stuk.ne > t) && !c.solo() && !c.idet() && ekr !== 'dv') { stuk.vidno = 1; plVid = 'zhdet'; PL.vid('zhdet', stuk.imya); c.zvon('zov'); }
    if (zvTiho && !zv && !zanyat && !c.solo() && !PL.est()) { plVid = 'zval'; zval = zvTiho; zvTiho = null; PL.vid('zval', zval.imya); }
    if (!zv) return; const zhiv = t - zv.t < K.zov_zhiv_s && !zv.snyat;
    if (!zhiv) { if (PL.est() && plVid === 'zovet') PL.snyat(); if (zv.doigryval && !zanyat && !c.solo()) { plVid = 'zval'; PL.vid('zval', zv.imya); zv.bylo = zv.id; zval = zv; zv = null; return; } if (!zv.doigryval || zanyat) { c.pismom(zv.m); zv = null; } return; }
    if (zanyat) { if (plVid === 'zovet') { plVid = ''; zv.vidno = 0; PL.snyat(); } /* плашка другого друга поверх боя не остаётся */ otvet(t, 'zanyat'); return; } if (c.solo()) { zv.doigryval = 1; otvet(t, 'boj'); return; } otvet(t, 'vidno');
    if (!zv.vidno) { zv.vidno = t; plVid = 'zovet'; PL.vid('zovet', zv.imya); c.zvon('zov'); } }
  let plVid = '', zval = null; const otvet = (t, s) => { if (zv.skazal === s && t - zv.skazT < 4) return; zv.skazal = s; zv.skazT = t; c.zovi(zv.id, s, zv.m.kod); };
  function kasPl(k) { const vid = plVid; plVid = ''; if (vid === 'zhdet') { const s = stuk; stuk = null; if (k === 'igrat') { otkrytPoSsylke(); } else if (s) stuk = { ...s, vidno: 0, ne: T() + K.otkaz_s }; return; }
    if (vid === 'zval') { const z = zval; zval = null; if (k === 'igrat' && z) { c.izBoya(); ekr = 'dv'; drug = z.id; S.obnovit(drug); pozvat(); } else if (z) c.pismom(z.m); return; }
    const z = zv; zv = null; if (!z) return; if (k !== 'igrat') { otkazov[z.id] = (otkazov[z.id] || 0) + 1; otkaz[z.id] = T() + (otkazov[z.id] > 1 ? K.tishina_s : K.otkaz_s); c.zovi(z.id, 'net', z.m.kod); c.pismom(z.m); return; }
    otkazov[z.id] = 0; c.izBoya(); vojti(String(z.m.kod), z.m.b, z.id, T() - z.vidno < K.srazu_s); }
  function otkrytPoSsylke() { c.izBoya(); const z = c.storozh(null); if (!z) return; ekr = 'dv'; c.pozvat(z.kod, z.b); nachatV(); zov = { id: '', t0: T(), otv: '', ssylka: true }; pokazat(); }
  function vojti(kod, b, id, srazu = false) { V = zov = null; ekr = 'dv'; drug = id || ''; c.voiti(kod, b, srazu); ssyl = { id: drug }; nachatV(); pokazat(); }

  const A = {
    gotovo: gruz, otkryt: () => !!ekr, pole(k) { moePole = k; pokazat(); }, // pole — для проверки вида: показать именно это поле
     naMeste, est: () => !!(V && V.byl), pokazat: () => { byloVid = ''; pokazat(); }, sost: () => ({ ekr, drug, V, zov, zv, stuk, ssyl, vid: ekr === 'dv' ? sostoyanie() : null }), drug: () => drug,
    menu() { ekr = 'dv'; if (!c.rol()) { drug = S.posl() && imyaDr(S.posl()) ? S.posl() : (D.spisok().sort((a, b) => b.v - a.v)[0] || {}).id || ''; if (drug) S.obnovit(drug); moePole = novoe(moePole); const z = c.storozh(null); if (z) { if (z.komu && imyaDr(z.komu)) { drug = String(z.komu); S.obnovit(drug); } /* ссылка дана этому другу: «Вызвать» его же не гасит её */ c.pozvat(z.kod, z.b); nachatV(); zov = { id: '', t0: T(), otv: '', ssylka: true }; } } pokazat(); }, // моя ссылка ещё жива: ждём друга дальше
    pozvat(id) { this.menu(); if (zov && zov.ssylka && drug === id) return; /* моя ссылка этому же другу жива: ждём его по ней, новый зов её бы погасил */ c.razojtis(); V = zov = null; drug = id; S.obnovit(id); if (D.vSeti(id)) pozvat(); else pokazat(); }, novyj() { this.menu(); if (!(zov && zov.ssylka)) kasSk('novyj'); /* моя ссылка уже у друга и жива: показываем её же, новая её бы погасила */ }, /* меню «вся сеть»: «Позвать друга» сразу открывает нового друга со ссылкой, а не последнего */ vojti,
    voshel(ya, pa, srazu) { if (ya && ya.id) { const id = String(ya.id); if (drug !== id || !V) { drug = id; nachatV(); } } if (!V) nachatV(); const novyj = !V.byl || V.ushel; if (novyj && V.byl) { const { slito, slitoIm } = V; nachatV(); if (!pa && slito && slitoIm) Object.assign(V, { slito, slitoIm }); } /* вернулся в ту же встречу: памяти уже сверены */ const zvala = zov && zov.id && !zov.pismo; V.byl = true; V.zhiv = T(); V.ushel = false; kodIshu = 0; kodSt = ''; ssyl = null; if (zv && zv.id === drug) { zv = null; if (plVid === 'zovet') { plVid = ''; PL.snyat(); } } /* позвали друг друга почти разом: мы уже вместе, его зов исполнен. Иначе плашка «зовёт играть» висит поверх боя, а «Играть» в ней уводит из него */ if (hozyain()) { V.srazu = !!(srazu && zvala); if (pa) slit(pa); else dogovor(); } zov = null; ekr = 'dv'; if (novyj) c.zvon('prishel'); c.zapis('оба на месте'); skazat(); pokazat(); }, // друг на экране «Вдвоём»
    stuchit(ya) { stuk = { ...(stuk || {}), imya: D.pokaz(ya || {}), t: T() }; }, // друг открыл мою ссылку, а я не на экране
    pismo(m) { if (m.t !== 'lb' && m.t !== 'lg' && m.t !== 'zalp') return false; if (c.idet()) return true; if (m.t === 'zalp') { if (naMeste() && E) E.zalp('drug'); return true; }
      if (m.t === 'lb') { if (hozyain()) return true; if (!V || !V.byl || V.ushel) this.voshel(m.ya, null, false); V.zhiv = T(); slit(m.pa); if (m.sl) V.slitoIm = true; else if (m.pa) V.slitoIm = false; /* друг закрыл вкладку и вернулся: он снова шлёт свою память и говорит «не сверено» — мы опять шлём ему память пары, иначе оба ждут вечно. Письмо без памяти метку не снимает: посреди серии счёт не пересылается заново */ const L = V.L, nov = !L || L.nom !== m.nom; if (!V.slito) return true; const v = [0, 1, 2].includes(m.v) ? m.v : 0; if (m.sl && moyo(v) !== pamyat().v) S.vybor(drug, moyo(v)); /* правда о выборе у хозяина */
        V.L = { nom: m.nom | 0, v, pole: String(m.pole || ''), tri: Array.isArray(m.tri) ? m.tri.slice(0, 3).map(String) : null }; if (nov) { V.predl = 0; if (L && m.kto === 1 && L.pole !== V.L.pole) { skazatSlovo('pole_smenilos', 2); c.zvon('shchelchok'); } V.got.ya = m.gg ? 1 : 0; V.vy = -1; V.vyT = T(); if (V.L.tri) S.tri(drug, V.L.tri); } V.got.drug = m.g ? 1 : 0; }
      else { if (!hozyain() || !V) return true; const byl = naMeste(); V.zhiv = T(); if (V.ushel || !V.byl) this.voshel(null, m.pa, false); else if (!byl) c.zapis('друг снова на связи'); slit(m.pa); if (m.sl) V.slitoIm = true; else if (m.pa) V.slitoIm = false; /* друг закрыл вкладку и вернулся: он снова шлёт свою память и говорит «не сверено» — мы опять шлём ему память пары, иначе оба ждут вечно. Письмо без памяти метку не снимает: посреди серии счёт не пересылается заново */
        if (!V.smZnayu) { V.smZnayu = 1; V.smEgo = m.sm | 0; } if (m.pr && V.L && m.pr === V.L.nom && pamyat().v === 1 && V.vy < 0) predlozhil(); if ((m.sm | 0) !== V.smEgo) { V.smEgo = m.sm | 0; if (!pamyat().v) { const k = novoe(V.L.pole); moePole = k; dogovor({ pole: k, kto: 2 }); skazatSlovo('pole_smenilos', 2); c.zvon('shchelchok'); } } else if (V.L && m.nom === V.L.nom) { V.got.drug = m.g ? 1 : 0; if (pamyat().v === 2 && V.vy < 0 && m.vy >= 0 && m.vy < 3) V.vy = m.vy | 0; } }
      shag(); pokazat(); return true; },
    start(k) { clearTimeout(zakrT); slovo = null; if (V && drug) S.sygrano(drug, k); if (!ekr || !E || !E.otkryt()) { skryt(); return; } const p = pole(k); if (!p) return skryt(); if (N.otkryt()) N.zakryt(); ekr = ''; byloVid = ''; E.vhod(p, skryt); c.zvon('vhod'); zakrT = setTimeout(skryt, 900); }, // клетки становятся Ядрами; таймер — если кадры не идут
    posle({ kto = '', bylo = null, iskBylo = null, srazu = false, vybor = null, prosba = false, slovo: sl = '', ushel = false } = {}) { clearTimeout(zakrT); zov = ssyl = null; ekr = 'dv'; if (kto && kto !== drug) { drug = kto; V = null; } /* игру закрывали посреди боя */ if (!V) nachatV(); // бой кончился: сперва прежний счёт, через cifra_s — новый
      Object.assign(V, { byl: true, ushel, zhiv: T(), slito: true, slitoIm: true, got: { ya: 0, drug: 0 }, vy: -1, vyT: T(), prosba, bylo, iskBylo, predl: 0, cifraT: bylo ? T() + K.pogaslo_s : 0, zamok: T() + (srazu ? 0 : K.pogaslo_s + K.zamok_s) }); if (vybor != null) S.vybor(drug, vybor); V.L = V.L ? { ...V.L, nom: hozyain() ? V.L.nom : 0 } : null; if (sl) skazatSlovo(sl, sl === 'sdayotsya' ? K.sdayotsya_s : K.slovo_s); if (hozyain()) dogovor(); byloVid = ''; pokazat(); for (const q of [K.pogaslo_s, K.pogaslo_s + K.zamok_s]) setTimeout(pokazat, q * 1000 + 15); }, // цифра и выбор — точно в срок, а не с ближайшим шагом
    snova(kod, b, id) { ekr = 'dv'; drug = id && imyaDr(id) ? id : ''; c.pozvat(kod, b); nachatV(); if (!moePole) moePole = novoe(); zov = { id: '', t0: T(), otv: '', ssylka: true }; pokazat(); }, // обновил игру посреди встречи: та же ссылка ждёт дальше
    ushel() { if (V) { V.ushel = true; V.got = { ya: 0, drug: 0 }; V.vy = -1; } pokazat(); }, molchit: () => !!V && V.byl && !naMeste(),
    ssylkaMertva() { if (!moePole) moePole = novoe(); const kod = kodSt === 'ishchem'; ssyl = V = null; if (kod) { kodSt = 'net_koda'; kodIshu = 0; ekr = 'sk'; } else skazatSlovo('ustarela', 3); c.razojtis(); pokazat(); },
    zakryt() { clearTimeout(zakrT); V = zov = ssyl = null; skryt(); }, slovo: (k, s = K.slovo_s) => { skazatSlovo(k, s); pokazat(); },
    zovut(m) { const id = String(m.ot && m.ot.id || ''); if (!id) return; if (m.sl) { if (m.sl === 'snyat') { if (zv && zv.id === id) zv.snyat = 1; } else if (zov && zov.id === id && String(m.kod || '') === c.kod()) { if (zov.otv !== m.sl) c.zapis('друг: ' + m.sl); if (m.sl === 'net' && zov.otv !== 'net') zov.otvT = T(); zov.otv = m.sl === 'vidno' ? (zov.otv === 'boj' ? (zov.t0 = T(), '') : '') : m.sl; pokazat(); } return; }
      if (otkaz[id] > T() && otkazov[id] > 1 && c.solo()) zvTiho = { id, m, imya: m.ot.imya }; /* зовы молчат, на итоге — тихая плашка */ if (otkaz[id] > T() || c.rol() && c.kod() === String(m.kod)) return; if (zov && zov.id === id && zov.otv === 'net') { zov = null; if (!(V && V.byl)) { V = null; c.razojtis(); } pokazat(); } /* он ответил «Не сейчас» и зовёт сам: это не встречный зов, мой снят, его зов приходит плашкой */ if (zov && zov.id === id) { if (D.ya().id < id) return; /* позвали друг друга разом: хозяин — чей номер меньше */ zov = null; return vojti(String(m.kod), m.b, id, true); }
      if (zv && zv.id !== id) { c.pismom(zv.m); zv = null; if (PL) PL.snyat(); } zv = zv ? { ...zv, m, t: T(), ...(String(zv.m.kod) !== String(m.kod) ? { skazal: '' } : {}) } : { id, m, imya: m.ot.imya, t: T(), vidno: 0 }; vhodyashchij(T()); },
  }; return A;
}
;(globalThis.__sb || (globalThis.__sb = {}))['84855c6'] = 1;
