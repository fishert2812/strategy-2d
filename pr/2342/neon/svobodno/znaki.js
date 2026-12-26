// Значки видов планет: крупнее, понятнее и делают своё дело (АРИЗ design/neon_svobodno/ariz_znaki_delom_2012.md).
// Роман 20.12: «Значки понятнее !! Из лучше более информативными сделать!» — тело планеты не трогаем, работает значок.
// Ферма — росток: вздрагивает и вспыхивает, когда планета сама родила искру. Турбо — молния: бежит вперёд. Пушка — «⊙»: вспыхивает при выстреле.
// Росток и молния — контуры sprout и zap из набора Lucide 1.95.0 (lucide.dev, лицензия ISC, © Lucide Icons and Contributors), листья и молния залиты, черта земли убрана: над числом она читалась минусом.
// Числа — neon.json → svob.vid.znaki; kartinki false — прежние «+» и «»»; нет ключа — значки как раньше.
/* ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE. */
const LUCIDE = {
  korzina: { liniya: ['M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3'], zalit: ['M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4', 'M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4Z'] },
  korobok: { liniya: [], zalit: ['M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z'] },
};
// Знак фермы — искра всходит из раскрытой чаши (svob.vid.znaki.ferma, 23.12, АРИЗ design/neon_svobodno/ariz_znachok_fermy_2312.md; Роман: значки фермы «как будто из концепта
// выпадают чутка»). Искра зреет и поднимается, пока планета растит настоящую. На крошечной планете чаша — сама планета. Контур искры — sparkle из Lucide, тот же знак ✦, которым игра считает искры сверху. Нет ключа — росток.
const ISKRA = 'M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z'; // sparkle
import { risunok, glyba } from './znaki_nabor.js?b=a6be508';
export function sozdat(GS, K) { // GS: THREE, holst(w, h, ris); K: P(), S(), BELYJ
  const bel = new GS.THREE.Color(K.BELYJ), kart = {}; let bylo = {}, puls = {}, S0 = null;
  const kartinka = tip => GS.holst(128, 128, (g, w) => { g.scale(w / 24, w / 24); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 2; g.lineCap = g.lineJoin = 'round'; for (const p of LUCIDE[tip].zalit) { const q = new Path2D(p); g.fill(q); g.stroke(q); } for (const p of LUCIDE[tip].liniya) g.stroke(new Path2D(p)); });
  // f 0…1 — насколько созрела искра; mal — крошечная планета, чаши нет
  const vshod = (F, f, mal) => GS.holst(128, 128, (g, w) => { const C = F.chasha, L = w * (F.iskra[0] + (F.iskra[1] - F.iskra[0]) * f); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = w * C.tolsh; g.lineCap = 'round';
    if (!mal) for (const z of [-1, 1]) { g.beginPath(); g.arc(w / 2, w * C.y, w * C.r, Math.PI / 2 + z * C.shchel, Math.PI / 2 + z * C.dolya, z < 0); g.stroke(); }
    g.translate(w / 2, w * (mal ? 0.5 : F.vverh[0] + (F.vverh[1] - F.vverh[0]) * f)); g.scale(L / 20, L / 20); g.translate(-12, -12); const q = new Path2D(ISKRA); g.fill(q); g.lineWidth = F.zhir; g.lineJoin = 'round'; g.stroke(q); });
  const nabor = imya => GS.holst(128, 128, (g, w) => { const N = V().nabor; risunok(g, w, imya, N.tonko[imya] || N.tolsh, N.zalit.includes(imya)); });
  const V = () => { const P = K.P(); return P && P.svob && P.svob.vid && P.svob.vid.znaki; };
  return {
    portal() { const N = V() && V().nabor; return N && N.portal ? kart['n:' + N.portal] || (kart['n:' + N.portal] = nabor(N.portal)) : null; }, // знак внутри портала
    kamen() { const N = V() && V().nabor; return N && N.kamen ? kart.glyba || (kart.glyba = GS.holst(128, 128, (g, w) => glyba(g, w, N.kamen))) : null; }, // тело камня
    // Знаки у предметов без числа: зеркало (стрелка бьёт в стенку и уходит) и броня Ядра (щит на кольце, пока броня есть), коридор (» у раскрытой чужой планеты: сюда искра летит быстрее и бьёт сильнее). kor(d) — открыт ли коридор. list — лист на поле, xk — где стоит зеркало, bron(d) — доля щита Ядра от полного, 0…1; меньше нуля — щита в этом бою нет, rk(d) — радиус кольца, rs(q) — радиус соседа, когда он вырастет (место знакам щита), gran — половины поля {x, y}
    mestaShchita(S) { const o = []; for (const k in this.shch || {}) { const z = this.shch[k]; if (z.S === S) for (const t of z.t) o.push({ x: t[0], y: t[1], r: z.r }); } return o; }, /* точки знаков щита этого боя, в мерах поля */
    pole(S, list, xk, bron, rk, kor, rs, gran, ugroza) { const N = V() && V().nabor, L = this.listy || (this.listy = []); let n = 0; const stav = (imya, x, y, r, a, cv, sx = 1, ug = 0) => { const k = kart['n:' + imya] || (kart['n:' + imya] = nabor(imya)), m = L[n] || (L[n] = list(k, 6, false)); n++; if (m.material.map !== k) { m.material.map = k; m.material.needsUpdate = true; } m.visible = true; m.position.set(x, y, 0); m.scale.set(r * sx, r, 1); m.rotation.z = ug; m.material.opacity = a; m.material.color.set(cv); };
      if (N && N.zerkalo) for (const z of S.zerkala || []) { const Z = N.zerkalo, prep = [...S.doma, ...(S.portaly || [])], x = z.s * (xk - Z.ot); let y = 0, luch = -1; for (const f of Z.mesta) { const yy = z.y0 + (z.y1 - z.y0) * f, d = Math.min(...prep.map(q => Math.hypot(q.x - x, q.y - yy))); if (d > luch) { luch = d; y = yy; } if (d >= Z.prostor) break; } if (luch < Z.prostor) continue; /* у стенки тесно — знака нет: оторванный от стенки, он читался кнопкой */ stav(Z.imya, x, y, Z.razmer, Z.a, Z.cvet, z.s); }
      if (N && N.bronya) for (const d of S.doma) if (d.vlad && d.tip === 'hq' && bron(d) >= 0 /* один знак — одно правило: щит только у брони Ядра и гаснет вместе с ней; «Засаду» показывает её свет */) { const B = N.bronya, R = rk(d), prep = [...S.doma.filter(q => q !== d).map(q => ({ x: q.x, y: q.y, rz: rs ? rs(q) : 0 })), ...(S.portaly || []).map(q => ({ x: q.x, y: q.y, rz: B.r_portal })), ...(S.kamni || []).map(k => ({ x: k.R ? 1e9 : k.cx, y: k.cy, rz: k.r || B.r_kamen }))], Rv = rk({ tip: d.tip, vlad: d.vlad, n: B.sosed_n }) /* место выбирается по кольцу выросшего Ядра: от числа в нём выбор не зависит */, mesto = (u, i, r = R) => { const w = u + (i - 1) * B.shag * (u < 0 ? -1 : 1); return [d.x + r * Math.sin(w), d.y + r * Math.cos(w)]; }, zazor = u => { let m = 9; for (let i = 0; i < 3; i++) { const [x, y] = mesto(u, i, Rv); for (const q of prep) m = Math.min(m, Math.hypot(q.x - x, q.y - y) - (q.rz || 0)); if (gran) m = Math.min(m, gran.x - Math.abs(x) + B.kraj, gran.y - Math.abs(y) + B.kraj); } return m - B.razmer3 / 2; }; const pam = this.ugl || (this.ugl = {}), klyuch = prep.length + ':' + prep.reduce((a, q) => a + (q.x < 1e8 ? q.x * 7 + q.y * 13 : 0), 0).toFixed(1); let zap = pam[d.id]; if (!zap || zap.S !== S || zap.k !== klyuch) { let cel = B.ugly.find(u => zazor(u) > B.zazor); if (cel === undefined) { let luch = -9; for (let u = -Math.PI; u < Math.PI; u += B.poisk) { const z = zazor(u); if (z > luch) { luch = z; cel = u; } } } zap = pam[d.id] = { S, k: klyuch, cel, ug: zap && zap.S === S ? zap.ug : cel }; } /* место трём знакам выбирается один раз на бой и держится; меняется только состав соседей (родилась или сдвинулась планета) — тогда знаки плавно переезжают (чужие игроки, пачка 23: знаки скакали при смене числа в Ядре в 29 боях из 80) */ if (zap.ug !== zap.cel) { let r = zap.cel - zap.ug; r = Math.atan2(Math.sin(r), Math.cos(r)); zap.ug = Math.abs(r) < 0.01 ? zap.cel : zap.ug + r * B.pereezd; } const ug = zap.ug; /* щит садится туда, где свободны все три знака: сосед считается выросшим до 50 искр, портал и камень — своим радиусом; ни один привычный угол не свободен — берём самый просторный на кольце (чужие игроки, пачка 22: верхний знак лежал на планете в боях 63, 76, 78, 79) */ const u = bron(d), gorit = u > B.treti[2] ? 3 : u > B.treti[1] ? 2 : u > B.treti[0] ? 1 : 0; (this.shch || (this.shch = {}))[d.id] = { S, r: B.razmer3 / 2, t: [0, 1, 2].map(i => mesto(ug, i)) }; /* где стоят три знака: подписи поля их обходят */ const UG = B.ugroza, ugr = UG && ugroza && gorit && ugroza(d), tu = ugr ? performance.now() / 1000 : 0; /* залп под пальцем отдаст Ядро в осаду: горящие знаки щита дрожат в цвете соперника ещё до отпускания */ for (let i = 0; i < 3; i++) { const [zx, zy] = mesto(ug, i), dr = ugr && i < gorit ? UG.drozh : 0; stav(B.imya, zx + dr * Math.sin(tu * UG.hz + i * 2.1), zy + dr * Math.cos(tu * UG.hz * 1.3 + i * 1.7), B.razmer3, i < gorit ? B.a : B.a_net, dr ? UG.cvet[d.vlad] || '#fff' : B.cvet[d.vlad] || '#fff'); } /* три знака щита: гаснут по одному, пока щит тает (осада: 2-я, 4-я, 6-я секунда); пустые места остаются видны — щит был и ушёл, а не пропал молча */ }
      if (N && N.koridor) for (const d of S.doma) if (d.vlad === 2 && kor(d)) { const K = N.koridor, ax = d.kor.tx - d.kor.x0, ay = d.kor.ty - d.kor.y0, l = Math.hypot(ax, ay) || 1, R = rk(d) + K.ot; stav(K.imya, d.x + ax / l * R, d.y + ay / l * R, K.razmer, K.a, K.cvet, 1, Math.atan2(-ay, -ax)); }
      for (let i = n; i < L.length; i++) L[i].visible = false; return n; },
    tolk(d) { if (V()) puls[d.id] = 1; }, // Пушка выстрелила
    znak(v, d, r, dt) { // после прежней установки значка: место, размер, яркость, дело
      const N = V() && V().nabor; if (N && N[d.tip]) { // «Обозначения»: знак неподвижен, у всех видов один размер и одно место
        const tes = K.P().popkorn && K.P().popkorn.znak && d.tip !== 'hq', m = v.znak, k = kart['n:' + N[d.tip]] || (kart['n:' + N[d.tip]] = nabor(N[d.tip])); if (m.material.map !== k) { m.material.map = k; m.material.needsUpdate = true; }
        m.position.set(d.x, d.y + r * (tes ? N.tesno[0] : N.vverh), 0); m.scale.setScalar((tes ? r * N.tesno[1] : d.tip === 'hq' ? r * N.razmer_hq : r * N.razmer) * ((K.P().svob.vid.brosok || {}).znak_k || 1)); m.material.opacity = d.vlad ? 1 : N.nichya; { const B = K.P().svob.vid.brosok; if (!B || B.znak_bel == null) m.material.color.lerp(bel, N.bel); /* вид «Броска»: знак светится цветом самой планеты (main.js), второй раз не белим */ } return; }
      const Z = V(), S = K.S(); if (!Z || d.tip === 'hq' || d.tip === 'chervo') return; if (Z.net && Z.net.includes(d.tip)) { v.znak.visible = false; return; } // «Ясное поле»: вид планеты ничем не отличается — значка нет
      if (S.t < (S0 || 0) - 0.5) { bylo = {}; puls = {}; } S0 = S.t; // новая партия: время пошло с нуля
      const tes = K.P().popkorn && K.P().popkorn.znak ? Z.tesno : null; /* крошечные планеты «Попкорна»: число занимает весь диск, значок сидит на верхнем краю */
      const m = v.znak; if (Z.kartinki && LUCIDE[d.tip]) { const F = d.tip === 'korzina' && Z.ferma, faza = F && (d.vlad ? Math.floor((d.n - Math.floor(d.n)) * F.faz) : F.faz - 1), im = F ? (tes ? 'mal' : 'f') + faza : d.tip, k = kart[im] || (kart[im] = F ? vshod(F, faza / (F.faz - 1), tes) : kartinka(d.tip)); if (m.material.map !== k) { m.material.map = k; m.material.needsUpdate = true; } }
      m.position.set(d.x, d.y + r * (tes ? tes[0] : Z.vverh), 0); m.scale.setScalar(r * (Z.razmer[d.tip] || Z.razmer.prochie) * (tes ? tes[1] : 1)); m.material.opacity = d.vlad || tes ? Z.yarko : Z.nichya; if (tes) { const F = d.tip === 'korzina' && Z.ferma; m.material.color.lerp(bel, F ? F.mal_bel : 0.5); if (F) m.scale.multiplyScalar(F.mal); }
      if (d.tip === 'korzina') { const b = bylo[d.id]; if (d.vlad && b != null && Math.floor(d.n) > Math.floor(b) && d.n - b < 0.9) puls[d.id] = 1; bylo[d.id] = d.n; } // прилетевшая подмога прибавляет целую искру разом — это не рождение
      const e = puls[d.id] || 0; if (e > 0) { m.scale.multiplyScalar(1 + (Z.puls[0] - 1) * e); m.material.color.lerp(bel, e * (d.tip === 'korzina' && Z.ferma ? Z.ferma.belee : 1)); puls[d.id] = Math.max(0, e - dt / Z.puls[1]); }
      if (d.tip === 'korobok' && !tes) { const f = (S.t * Z.beg[0] * (d.vlad ? 1 : 0.5) + d.id * 0.37) % 1; m.position.x += (f - 0.5) * r * Z.beg[1]; m.material.opacity *= Z.beg[2] + (1 - Z.beg[2]) * Math.sin(f * Math.PI); } // часы партии: на паузе молния стоит
    },
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['a6be508'] = 1;
