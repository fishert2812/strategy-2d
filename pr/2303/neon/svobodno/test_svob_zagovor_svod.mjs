// «Заговор», свод правил (rezhimy/zagovor_svod.js): взятая планета хранит свои искры, дома остаётся doma, искры не берутся из ниоткуда, Ядро платит жизнью и лечится переливом, Ядро не видит Ядро, стороны равны, тупиков нет, захват нужен, а жадность не выигрывает.
// Самопроверка: прежний свод (нули после волны, доход на всех) обязан дать красное. АРИЗ: design/rezhimy_2212/ariz_zagovor_pravila_2312.md
import { readFileSync } from 'node:fs';
const D = new URL('rezhimy/', import.meta.url), G = await import(new URL('zagovor.js', D)), SV = await import(new URL('zagovor_svod.js', D)), chitat = imya => SV.primenit(JSON.parse(readFileSync(new URL('rezhimy.json', D))), imya), zerna = JSON.parse(readFileSync(new URL('zerna.json', D))).zagovor_perekraska;
const plokho = []; let vsego = 0; const nado = (ok, t) => { vsego++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); }, iskr = S => S.pl.reduce((s, d) => s + d.n, 0);

// Партии роботов: что бывает с захваченными и кто берёт
function progon(imya, N, sila) { const K = chitat(imya), o = { p: 0, perv: 0, tup: 0, vz: 0, nul: 0, hod: 0, izNichego: 0, bolshe: 0, bolsheVzyal: 0, pryamo: 0 };
  for (let i = 0; i < N; i++) { const S = G.novyj(K, zerna[i * 3 % zerna.length], sila); let m = 0; if (SV.pryamo(S, G.kuda)) o.pryamo++;
    while (!S.itog && S.hod < 150) { const h = G.um(S, sila), P = { ...S, ...G.snimok(S) }, do_ = iskr(P), zv = h.a == null ? G.volna(P, S.chej, h.id) : []; if (iskr(P) > do_) o.izNichego++; for (const z of zv) if (z.chto === 'vzyal') { o.vz++; if (P.pl[z.do].n < 1) o.nul++; } G.hoditi(S, h); if (S.hod === 8) { const c = k => S.pl.filter(d => d.tip !== 'hq' && d.vlad === k).length; m = Math.sign(c(1) - c(2)); } }
    o.p++; o.hod += S.hod; if (!S.itog) o.tup++; if (S.itog === 1) o.perv++; if (m && S.itog) { o.bolshe++; if ((m > 0 ? 1 : 2) === S.itog) o.bolsheVzyal++; } }
  return o; }
const imya = JSON.parse(readFileSync(new URL('rezhimy.json', D))).zagovor.svod; nado(imya === 'perekraska', 'действует свод «' + imya + '»');
const godno = o => o.nul === 0 && o.bolsheVzyal / o.bolshe > 0.58 && o.bolsheVzyal / o.bolshe < 0.9;
{ const A = [0.2, 0.6, 1].map(s => [s, progon(imya, 60, s)]); for (const [s, o] of A) { const w = o.perv / o.p * 100; nado(o.p === 60 && w > 28 && w < 72 && !o.tup && !o.izNichego && !o.pryamo, `сила ${s}: партий ${o.p}, начинающий берёт ${w.toFixed(0)} %, ходов ${(o.hod / o.p).toFixed(1)}, тупиков ${o.tup}, искр из ниоткуда ${o.izNichego}, Ядро видит Ядро ${o.pryamo}`); }
  const v = A.reduce((s, [, o]) => { for (const k in o) s[k] = (s[k] || 0) + o[k]; return s; }, {}); nado(v.vz > 300 && godno(v), `взято планет ${v.vz}, пустыми остались ${v.nul}; у кого больше планет, берёт ${(v.bolsheVzyal / v.bolshe * 100).toFixed(0)} %`);
  const s = progon(null, 180, 0.6); nado(!godno(s), `самопроверка: прежний свод — пустыми ${s.nul} из ${s.vz}, больше планет берёт ${(s.bolsheVzyal / s.bolshe * 100).toFixed(0)} % — это красное`); }

// Правила на маленьком поле: Ядра 0 и 1, мои 2 и 4, чужая 3
{ const K = chitat(imya), Z = K.zagovor, pole = () => { const pl = [[0, -6, 'hq', 1, 60], [0, 6, 'hq', 2, 60], [-2, -3, 'pl', 1, 12], [2, 0, 'pl', 2, 5], [2, -3, 'pl', 1, 4]].map(([x, y, tip, vlad, n], id) => ({ id, x, y, tip, vlad, n, r: 0.7, a: 0 })); const S = { K, r: () => 0.5, pl, hod: 0, chej: 1, itog: 0 }, na = (i, j) => { pl[i].a = Math.atan2(pl[j].y - pl[i].y, pl[j].x - pl[i].x); }; na(2, 3); na(3, 1); na(0, 2); na(4, 0); na(1, 3); return [S, na]; };
  { const [Q] = pole(); Q.pl[2].n = 500; Q.hod = 500; G.hoditi(Q, { mimo: true }); Q.chej = 1; Q.hod = 501; G.hoditi(Q, { mimo: true }); nado(Q.pl[2].n > 500 && Q.pl[0].n === 60 && Q.pl[1].n === 60, 'скрытого нет: полная планета растёт дальше, Ядра с ходами не тают'); }
  let [S] = pole(), zv = G.volna(S, 1, 2); nado(S.pl[3].vlad === 1 && S.pl[3].n === 5 && S.pl[2].n === Z.doma && S.pl[1].n === 60 - (12 - Z.doma - 5) && zv.length === 2, 'взятая перекрасилась со своими 5 искрами, остаток волны ушёл дальше в Ядро');
  [S] = pole(); G.volna(S, 1, 0); nado(S.pl[0].n === 60 - Z.zalp && S.pl[2].n === Z.doma && S.pl[3].vlad === 1, 'Ядро отдало ' + Z.zalp + ' своей жизни, волна собрала планету на пути');
  let na; [S, na] = pole(); S.pl[0].n = 30; S.pl[2].n = 12; na(2, 0); G.volna(S, 1, 2); nado(S.pl[0].n === 30 + 12 - Z.doma, 'перелив в Ядро вернул ему жизнь'); S.pl[0].n = 60; S.pl[2].n = 12; { const do_ = iskr(S); G.volna(S, 1, 2); nado(iskr(S) === do_ && S.pl[0].n > 60, 'лишнее в полном Ядре не пропало: ' + S.pl[0].n); } S.pl[0].n = Z.zalp; nado(!G.mozhno(S, 0, true) && G.mozhno(S, 0, false), 'последние ' + Z.zalp + ' Ядро не отдаёт, но поворачиваться может');
  [S] = pole(); S.pl[3].a = 0; G.volna(S, 1, 2); nado(S.pl[3].vlad === 1 && S.pl[3].n === 12 - Z.doma && !G.mozhno({ ...S, chej: 1 }, 3, true), 'взятой некуда стрелять — остаток волны остался в ней: ' + S.pl[3].n);
  [S] = pole(); S.pl[2].vlad = S.pl[4].vlad = 2; S.pl[0].n = Z.zalp; S.chej = 2; G.hoditi(S, { id: 3, a: 0 }); nado(S.itog === 2, 'ходить нечем — партия кончилась, а не зависла'); }
// Первые поля берутся тем ходом, которому учат
{ const K = chitat(imya), hod = (i, ...h) => { const S = G.novyjUrok(K, i); for (const q of h) { G.hoditi(S, q); if (!S.itog) G.hoditi(S, { mimo: true }); } return S.itog; }, a = Math.atan2(6.1 + 2.6, 1.4); nado(hod(0, { id: 2, a }, { id: 2 }) === 1 && hod(1, { id: 2 }) === 1 && hod(2, { id: 0 }) === 1 && hod(2, { id: 2 }) !== 1, 'поля: поверни и выстрели; через серую; третье берёт только Ядро'); }
{ const K = chitat(imya), fora = s => zerna.slice(0, 40).reduce((m, z) => { const S = G.novyj(K, z, s); return Math.max(m, Math.abs(S.pl[2].n - S.pl[3].n)); }, 0), v = fora(K.zagovor.vdvoem.sila); nado(v === 0 && fora(0.3) > 0, `вдвоём силы на старте равны: разница ${v} (самопроверка: на силе 0,3 она ${fora(0.3)})`); }
console.log(`  свод «Заговора»: проверок ${vsego}, провалов ${plokho.length}`); process.exit(plokho.length || vsego < 16 ? 1 : 0);
