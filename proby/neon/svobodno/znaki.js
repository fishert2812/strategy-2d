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
export function sozdat(GS, K) { // GS: THREE, holst(w, h, ris); K: P(), S(), BELYJ
  const bel = new GS.THREE.Color(K.BELYJ), kart = {}; let bylo = {}, puls = {}, S0 = null;
  const kartinka = tip => GS.holst(128, 128, (g, w) => { g.scale(w / 24, w / 24); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 2; g.lineCap = g.lineJoin = 'round'; for (const p of LUCIDE[tip].zalit) { const q = new Path2D(p); g.fill(q); g.stroke(q); } for (const p of LUCIDE[tip].liniya) g.stroke(new Path2D(p)); });
  const V = () => { const P = K.P(); return P && P.svob && P.svob.vid && P.svob.vid.znaki; };
  return {
    tolk(d) { if (V()) puls[d.id] = 1; }, // Пушка выстрелила
    znak(v, d, r, dt) { // после прежней установки значка: место, размер, яркость, дело
      const Z = V(), S = K.S(); if (!Z || d.tip === 'hq' || d.tip === 'chervo') return;
      if (S.t < (S0 || 0) - 0.5) { bylo = {}; puls = {}; } S0 = S.t; // новая партия: время пошло с нуля
      const m = v.znak; if (Z.kartinki && LUCIDE[d.tip]) { const k = kart[d.tip] || (kart[d.tip] = kartinka(d.tip)); if (m.material.map !== k) { m.material.map = k; m.material.needsUpdate = true; } }
      const tes = K.P().popkorn && K.P().popkorn.znak ? Z.tesno : null; /* крошечные планеты «Попкорна»: число занимает весь диск, значок сидит на верхнем краю */ m.position.set(d.x, d.y + r * (tes ? tes[0] : Z.vverh), 0); m.scale.setScalar(r * (Z.razmer[d.tip] || Z.razmer.prochie) * (tes ? tes[1] : 1)); m.material.opacity = d.vlad || tes ? Z.yarko : Z.nichya; if (tes) m.material.color.lerp(bel, 0.5);
      if (d.tip === 'korzina') { const b = bylo[d.id]; if (d.vlad && b != null && Math.floor(d.n) > Math.floor(b) && d.n - b < 0.9) puls[d.id] = 1; bylo[d.id] = d.n; } // прилетевшая подмога прибавляет целую искру разом — это не рождение
      const e = puls[d.id] || 0; if (e > 0) { m.scale.multiplyScalar(1 + (Z.puls[0] - 1) * e); m.material.color.lerp(bel, e); puls[d.id] = Math.max(0, e - dt / Z.puls[1]); }
      if (d.tip === 'korobok' && !tes) { const f = (S.t * Z.beg[0] * (d.vlad ? 1 : 0.5) + d.id * 0.37) % 1; m.position.x += (f - 0.5) * r * Z.beg[1]; m.material.opacity *= Z.beg[2] + (1 - Z.beg[2]) * Math.sin(f * Math.PI); } // часы партии: на паузе молния стоит
    },
  };
}
