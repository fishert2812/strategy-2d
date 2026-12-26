// test_svob_yasno: «Ясный вид» (галочка sv_yasno_vid, design/neon_svobodno/ariz_yasno_2312.md). Роман 23.12: «Нужно вернуть старые правила !!!… взять за основу… новый дизайн из ясности на бою».
//  1. вид не меняет бой: одно поле и одни залпы с галочкой и без неё дают одно и то же число в число;  2. самопроверка: подмена правила (рост планет) обязана разойтись;  3. галочка кладёт только ключи вида.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, pricel, botHod } from './sim.js';
import { vybrat, primenit } from './opyty.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const nabor = r => { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, r, null)); if (P.rezh) P.rezh.vkl = false; delete P.svUr; return P; };
// партия 40 секунд: я бью раз в 1,5 секунды из самой полной планеты в ближайшую чужую, за соперника ходит бот
const sled = (D, zerno) => { const S = novayaPartiya(D, zerno), out = []; let zal = 0; for (let i = 0; i < 60 * 40 && !S.itog; i++) { if (i % 90 === 0) { const d = S.doma.filter(q => q.vlad === 1).sort((a, b) => b.n - a.n)[0], c = d && S.doma.filter(q => q.vlad !== 1).sort((a, b) => Math.hypot(a.x - d.x, a.y - d.y) - Math.hypot(b.x - d.x, b.y - d.y))[0]; if (c && poslat(S, D, d.id, c.id, false, { ...pricel(S, D, d, c), rb: 0.05 })) zal++; } botHod(S, D); shag(S, D, 1 / 60); if (i % 30 === 0) out.push(S.doma.map(d => d.vlad + ':' + d.n).join() + '|' + S.voiny.length); } return { s: out.join('\n'), zal, kadrov: out.length }; };
const P0 = nabor({}), P1 = nabor({ sv_yasno_vid: 'vkl' }), P2 = nabor({ sv_yasno_vid: 'vkl' }); P2.doma.korzina.rost += 0.1;
let raznyh = 0, zalpov = 0, kadrov = 0, pojmal = 0; for (let z = 1; z <= 8; z++) { const a = sled(P0, z), b = sled(P1, z); zalpov += a.zal; kadrov += a.kadrov; if (a.s !== b.s) raznyh++; if (sled(P2, z).s !== a.s) pojmal++; }
nado(!raznyh && zalpov > 40, `1. 8 партий, моих залпов ${zalpov}, сверок ${kadrov}: разошлось ${raznyh}`);
nado(pojmal >= 7, `2. подменённый рост пойман в ${pojmal} партиях из 8`);
const pr = RAW.opyty.find(o => o.k === 'sv_yasno_vid').pravka, svoi = Object.keys(pr).concat(Object.keys(pr.svob).map(k => 'svob.' + k));
nado(svoi.every(k => ['svob', 'svob.vid', 'svob.otklik', 'svob.zhest' /* звук и кольцо жеста */, 'zona_pushki', 'neyron', 'pautina'].includes(k)) && P1.svob.vid.yasno === true, `3. ключи галочки: ${svoi.join(', ')}`);
console.log(`ПАСПОРТ svob_yasno: заказано — вид без правил; вышло — расхождений ${plokho.length}`);
if (plokho.length) { console.log('ПРОВАЛ: svob_yasno — ' + plokho.join('; ')); process.exit(1); } console.log('svob_yasno: ок');
