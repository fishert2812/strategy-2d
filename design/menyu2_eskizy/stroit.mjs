// Эскизы меню «Неона», редакция 2 (блоки). node stroit.mjs <папка> — пишет NN_imya.html; снимки — snimki.mjs.
// Фон карты — настоящая паутина игры (fon.mjs → fon_dom.jpg), фон поля — кадр игры Неон 83 (fon_pole.png).
// Значки — нейтральные заглушки «значок»: значки рисует генератор (правило проекта).
import { writeFileSync, copyFileSync } from 'fs';
const E = process.argv[2], S = '/home/user/strategy-2d/design/menyu2_eskizy/', SH = '/home/user/strategy-2d/proby/neon/shrift/';
for (const f of ['fon_dom.jpg', 'fon_pole.png']) copyFileSync(S + f, E + '/' + f);
for (const f of ['unbounded-cyr', 'unbounded-lat', 'inter-cyr', 'inter-lat']) copyFileSync(SH + f + '.woff2', E + '/' + f + '.woff2');
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116', LAT = 'U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+2191,U+2193,U+2212,U+2215';
const SEK = { okr: '#8f7bff', poyas: '#ff8a4c', tech: '#57d6a2', dik: '#ffc83d' };

const css = `<meta charset="utf-8"><style>
@font-face{font-family:U;font-weight:200 900;src:url(unbounded-cyr.woff2);unicode-range:${CYR}}
@font-face{font-family:U;font-weight:200 900;src:url(unbounded-lat.woff2);unicode-range:${LAT}}
@font-face{font-family:I;font-weight:100 900;src:url(inter-cyr.woff2);unicode-range:${CYR}}
@font-face{font-family:I;font-weight:100 900;src:url(inter-lat.woff2);unicode-range:${LAT}}
:root{--ig:#25D9F5;--ig2:#0E8FAA;--vr:#FF3D8B;--vr2:#B81F5E;--na:#FFC83D;--ne:#9AA3C7;--fon:#070818;--list:#12163A;--pl:#1C2252;--pl2:#262D66;--tx:#F4F6FF;--vt:rgba(235,240,255,.74)}
*{box-sizing:border-box;margin:0}
body{width:390px;height:844px;overflow:hidden;background:var(--fon);color:var(--tx);font:500 15px/1.3 I,system-ui,sans-serif;position:relative;font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased}
.U{font-family:U,sans-serif}
.abs{position:absolute}
.fon{position:absolute;inset:0;background-size:cover;background-position:center}
.status{position:absolute;top:0;left:0;right:0;height:47px;display:flex;align-items:center;justify-content:space-between;padding:6px 30px 0 34px;font:600 16px I;z-index:9}
.status .bat{display:flex;gap:6px;align-items:center}.status .bat i{display:block;background:#fff;border-radius:2px}
/* верхняя полоса: сплошные плашки, без свечения */
.verh{position:absolute;top:52px;left:16px;right:16px;height:44px;display:flex;align-items:center;justify-content:space-between;z-index:8}
.kn{height:44px;min-width:44px;border-radius:14px;background:var(--list);box-shadow:inset 0 -3px 0 rgba(0,0,0,.35),0 4px 12px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;gap:8px;padding:0 12px;font:600 15px I}
.schet{font:800 17px U;gap:6px}.schet small{font:600 13px I;color:var(--vt)}
/* заглушка значка */
.zn{display:inline-flex;align-items:center;justify-content:center;flex:none;border:1.5px dashed rgba(154,163,199,.85);border-radius:7px;background:rgba(154,163,199,.14);color:rgba(220,226,250,.85);font:600 5px/1 I;letter-spacing:0;overflow:hidden}
/* кнопки */
.gl{display:flex;flex-direction:column;align-items:center;justify-content:center;width:342px;height:62px;border-radius:18px;background:linear-gradient(#6BEBFC,#25D9F5 46%,#19C2DE);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.7),inset 0 -5px 0 var(--ig2),0 8px 18px rgba(0,0,0,.45);color:#03222C;font:800 20px U;letter-spacing:.01em;padding-bottom:4px}
.gl small{font:600 13px I;opacity:.75;margin-top:1px;letter-spacing:0}
.gl.vr{background:linear-gradient(#FF77AE,#FF3D8B 46%,#EE2A78);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.55),inset 0 -5px 0 var(--vr2),0 8px 18px rgba(0,0,0,.45);color:#fff}
.vt2{display:flex;align-items:center;justify-content:center;height:52px;border-radius:16px;background:var(--pl2);box-shadow:inset 0 1px 0 rgba(255,255,255,.1),inset 0 -4px 0 #151A44;font:600 17px I;color:var(--tx);padding-bottom:3px}
.tr{font:600 15px I;color:var(--vt);text-align:center}
/* шторка: сплошной лист */
.ten{position:absolute;inset:0;background:rgba(4,5,18,.5)}
.list{position:absolute;left:0;right:0;bottom:0;border-radius:30px 30px 0 0;background:var(--list);box-shadow:0 -1px 0 rgba(255,255,255,.08),0 -16px 40px rgba(0,0,0,.5);padding:10px 24px 42px;display:flex;flex-direction:column;align-items:center}
.ruchka{width:40px;height:5px;border-radius:3px;background:rgba(255,255,255,.22);margin-bottom:16px}
h1{font:800 24px/1.15 U;text-align:center}h1.b{font-size:34px}
.pod{font:500 15px I;color:var(--vt);text-align:center}
.plashka{background:var(--pl);border-radius:16px;box-shadow:inset 0 1px 0 rgba(255,255,255,.06)}
.chip{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border-radius:9px;background:rgba(18,22,58,.92);font:700 12px I;letter-spacing:.06em;text-transform:uppercase}
/* точки блока */
.tch{display:flex;align-items:center;gap:7px}.tch i{display:block;border-radius:50%;width:10px;height:10px;background:#3A4178}.tch i.d{background:var(--ig)}.tch i.c{background:transparent;box-shadow:inset 0 0 0 2.5px var(--ig)}.tch i.p{background:var(--vr)}.tch i.L{width:15px;height:15px}.tch i.bs{background:transparent;box-shadow:inset 0 0 0 2.5px var(--vr)}
.tch.big{gap:14px}.tch.big i{width:18px;height:18px}.tch.big i.L{width:28px;height:28px}.tch.big i.c{box-shadow:inset 0 0 0 4px var(--ig)}.tch.big i.bs{box-shadow:inset 0 0 0 4px var(--vr)}
/* узлы карты (игровые объекты: свечение разрешено) */
.uz{position:absolute;transform:translate(-50%,-50%);display:flex;align-items:center;justify-content:center;border-radius:50%;font:800 14px U}
.uz.lit{width:40px;height:40px;background:radial-gradient(circle at 40% 35%,#fff,#BDF6FF 35%,#25D9F5 75%);color:#04303C;box-shadow:0 0 0 3px rgba(37,217,245,.25),0 0 14px rgba(37,217,245,.9),0 0 30px rgba(37,217,245,.45)}
.uz.cur{width:62px;height:62px;background:radial-gradient(circle at 40% 35%,#fff,#9FF0FF 30%,#25D9F5 70%,#0FA5C2);color:#02262F;font-size:21px;box-shadow:0 0 0 5px rgba(7,8,24,.9),0 0 0 7.5px var(--ig),0 0 22px 6px rgba(37,217,245,.75),0 0 60px 14px rgba(37,217,245,.35)}
.uz.cur.nr::after{display:none}.uz.cur::after{content:'';position:absolute;inset:-20px;border-radius:50%;border:1.5px solid rgba(37,217,245,.45)}
.uz.son{width:36px;height:36px;background:radial-gradient(circle at 38% 30%,#2B3170,#121640 60%,#080A22);box-shadow:inset 0 0 0 2px var(--c),inset 0 -4px 8px rgba(0,0,0,.5),0 0 12px -2px var(--c);color:var(--c);font-size:13px}
.uz.son.dik{box-shadow:inset 0 0 0 2px var(--c),0 0 0 4px rgba(255,200,61,.12),0 0 12px -2px var(--c)}
.boss{position:absolute;transform:translate(-50%,-50%);width:74px;height:80px;display:flex;align-items:center;justify-content:center;font:800 20px U}
.boss .h{position:absolute;inset:0;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)}
.boss .h1{background:var(--vr)}.boss .h2{inset:3px;background:#1A0B24}.boss.akt .h2{background:radial-gradient(circle at 45% 35%,#FFD0E3,#FF3D8B 60%,#C21E62)}
.boss{filter:drop-shadow(0 0 14px rgba(255,61,139,.55))}.boss span{position:relative;color:var(--vr)}.boss.akt span{color:#fff}
.pod-uz{position:absolute;transform:translateX(-50%);display:flex;gap:2px}
.metka{position:absolute;transform:translate(-50%,0);height:24px;padding:0 9px;border-radius:8px;background:rgba(14,17,46,.94);display:flex;align-items:center;gap:6px;font:700 12px I;white-space:nowrap}
/* звёзды */
.zv{display:flex;align-items:flex-end;justify-content:center;gap:10px}
</style>`;

// ---------- мелкие части ----------
const status = `<div class="status"><span>9:41</span><span class="bat"><i style="width:17px;height:11px;opacity:.9"></i><i style="width:15px;height:11px;border-radius:3px;opacity:.9"></i><i style="width:25px;height:12px;border-radius:3.5px"></i></span></div>`;
const zn = (s = 22, t = 'значок', st = '') => `<span class="zn" style="width:${s}px;height:${s}px;${st}">${s >= 18 ? t : ''}</span>`;
const STAR = 'M50 4 L62.6 35.2 L96 37.6 L70.4 59.2 L78.4 92 L50 74.2 L21.6 92 L29.6 59.2 L4 37.6 L37.4 35.2 Z';
let sid = 0;
const zvezda = (s, vid = 'z', st = '') => { const i = ++sid; // z — золото, p — пустая, m — мини
  if (vid === 'p') return `<svg width="${s}" height="${s}" viewBox="0 0 100 100" style="${st}"><path d="${STAR}" fill="#262E66" stroke="#4A5396" stroke-width="5" stroke-linejoin="round"/><path d="${STAR}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2" transform="translate(0,2)"/></svg>`;
  return `<svg width="${s}" height="${s}" viewBox="0 0 100 100" style="overflow:visible;${st}"><defs><linearGradient id="g${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1B0"/><stop offset=".45" stop-color="#FFC83D"/><stop offset="1" stop-color="#F08A12"/></linearGradient><linearGradient id="h${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  <path d="${STAR}" fill="#9C5208" transform="translate(0,${vid === 'm' ? 3 : 5})" stroke="#9C5208" stroke-width="6" stroke-linejoin="round"/><path d="${STAR}" fill="url(#g${i})" stroke="#C26A0A" stroke-width="${vid === 'm' ? 5 : 4}" stroke-linejoin="round"/>${vid === 'm' ? '' : `<path d="M50 14 L59 37 L83 39 L50 46 L17 39 L41 37 Z" fill="url(#h${i})" opacity=".8"/>`}</svg>`; };
const tochki = (spis, big = '') => `<span class="tch ${big}">${spis.map((k, i) => `<i class="${k}${i === spis.length - 1 ? ' L' : ''}"></i>`).join('')}</span>`;
const verh = (zv = 27) => `<div class="verh"><span class="kn" style="width:44px;padding:0">${zn(22)}</span><span class="kn schet">${zvezda(20, 'm')}${zv}<small>/138</small></span><span class="kn">${zn(18)}Вдвоём</span></div>`;

// ---------- карта сектора «Пояс» (уровни 7–12) ----------
const P = { 13: [[195, 150]], 12: [[195, 214]], 11: [[122, 284], [268, 284]], 10: [[84, 356], [306, 356]], 9: [[100, 430], [290, 430]], 8: [[136, 496], [254, 496]], 7: [[195, 552]], 6: [[195, 640]] };
const ZV = { 6: 3, 7: 3, 8: 2, 9: 3, 10: 2, 11: 3 };
function karta({ cur = 10, sdelano = 1, svet = 0, tusk = 1 }) {
  const lit = l => l < cur, rebra = [];
  const add = (a, b, ka, kb, c) => rebra.push([P[a][ka], P[b][kb], c]);
  add(6, 7, 0, 0, 'okr'); for (const k of [0, 1]) { add(7, 8, 0, k, k ? 'dik' : 'poyas'); for (let l = 8; l < 11; l++) add(l, l + 1, k, k, k ? 'dik' : 'poyas'); add(11, 12, k, 0, k ? 'dik' : 'poyas'); } add(12, 13, 0, 0, 'tech');
  const E = rebra.map(([a, b, c]) => { const la = [6, 7, 8, 9, 10, 11, 12].find(l => P[l].some(p => p === a)), lb = [6, 7, 8, 9, 10, 11, 12, 13].find(l => P[l].some(p => p === b)), dik = c === 'dik';
    const sv = !dik && lit(la) && lit(lb) ? 2 : !dik && lit(la) && lb === cur ? 1 : 0; return [a, b, sv === 2 ? '#25D9F5' : sv === 1 ? '#25D9F5' : lb === 12 || la === 12 && lb === 13 ? (lb === 13 ? SEK.tech : '#FF3D8B') : SEK[c], sv === 2 ? .5 : sv === 1 ? .3 : dik ? .13 : .17, sv === 2 ? 50 : sv ? 34 : 22]; });
  const skript = `<script>(()=>{const E=${JSON.stringify(E)},cv=document.getElementById('kv'),k=2;cv.width=390*k;cv.height=844*k;const g=cv.getContext('2d');g.scale(k,k);g.globalCompositeOperation='lighter';g.lineCap='round';
  let s=5;const R=()=>(s=(s*16807)%2147483647)/2147483647,hx=(c,a)=>{const n=parseInt(c.slice(1),16);return 'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+a+')'};
  const py=(x,y,r,c,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,hx(c,a));q.addColorStop(1,hx(c,0));g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)};
  py(195,380,230,'#ff8a4c',.10);py(300,330,140,'#ffc83d',.06);py(110,470,170,'#25D9F5',.10);py(195,200,120,'#ff3d8b',.12);py(195,120,140,'#57d6a2',.07);
  for(const [a,b,c,al,n] of E){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,iz=(R()-.5)*L*.22;
   for(let f=0;f<n;f++){const o=(R()-.5)*16*(.4+R()),mx=(a[0]+b[0])/2+nx*(iz+o),my=(a[1]+b[1])/2+ny*(iz+o);g.strokeStyle=hx(c,al*(.35+R()*.65));g.lineWidth=.5+R()*.8;g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(mx,my,b[0],b[1]);g.stroke()}}})()<\/script>`;
  let u = '';
  const pod = (x, y, html) => `<div class="pod-uz" style="left:${x}px;top:${y}px">${html}</div>`;
  for (const l of [7, 8, 9, 10, 11]) P[l].forEach(([x, y], k) => {
    const n = l === 7 ? 2 : 3, dik = k === 1;
    if (!dik && lit(l)) { u += `<div class="uz lit" style="left:${x}px;top:${y}px${svet === l ? ';box-shadow:0 0 0 4px rgba(255,255,255,.5),0 0 24px 8px rgba(37,217,245,.95),0 0 80px 20px rgba(37,217,245,.5);width:50px;height:50px;font-size:17px' : ''}">${l}</div>` + pod(x, y + (svet === l ? 30 : 24), [0, 1, 2].map(i => zvezda(12, i < ZV[l] ? 'm' : 'p')).join('')); return; }
    if (!dik && l === cur) { u += `<div class="uz cur" style="left:${x}px;top:${y}px">${l}</div>` + `<div class="abs" style="left:${x + 42}px;top:${y - 11}px">` + (`<span class="chip" style="height:22px;padding:0 8px">${tochki(Array.from({ length: n }, (_, i) => i < sdelano ? 'd' : i === sdelano ? 'c' : ''))}</span>`) + '</div>'; return; }
    const c = dik ? SEK.dik : SEK.poyas;
    u += `<div class="uz son${dik ? ' dik' : ''}" style="--c:${c};left:${x}px;top:${y}px;opacity:${dik ? .72 : 1}">${l}</div>` + pod(x, y + 23, `<span class="tch" style="gap:4px;opacity:.75">${Array.from({ length: n }, (_, i) => `<i style="width:${i === n - 1 ? 7 : 5}px;height:${i === n - 1 ? 7 : 5}px;background:${c}"></i>`).join('')}</span>`);
  });
  u += `<div class="boss${cur === 12 ? ' akt' : ''}" style="left:195px;top:214px"><div class="h h1"></div><div class="h h2"></div><span>12</span></div>` + `<div class="abs" style="left:236px;top:203px"><span class="chip" style="color:var(--vr);height:22px">Босс</span></div>`;
  u += `<div class="uz son" style="--c:${SEK.tech};left:195px;top:150px;opacity:.55;width:30px;height:30px">13</div>`;
  u += `<div class="metka" style="left:${cur === 12 ? 300 : 300}px;top:140px;color:${SEK.tech};opacity:.85">3 · Течения</div>`;
  u += `<div class="metka" style="left:108px;top:484px;color:${SEK.poyas};transform:translateX(-100%)">${zn(16)}Попкорн</div>`;
  u += `<div class="metka" style="left:282px;top:484px;color:${SEK.dik};transform:none">${zn(16)}Разгон</div>`;
  return `<div class="fon" style="background-image:url(fon_dom.jpg);opacity:${.5 * tusk}"></div><div class="fon" style="background:radial-gradient(120% 70% at 50% 45%,rgba(7,8,24,0),rgba(7,8,24,.75))"></div><canvas id="kv" class="abs" style="left:0;top:0;width:390px;height:844px"></canvas><div class="abs" style="inset:0">${u}</div>` + skript + `<div class="abs" style="left:0;right:0;top:0;height:130px;background:linear-gradient(rgba(7,8,24,.92),rgba(7,8,24,0))"></div>`;
}
const sektorChip = (n = 4) => `<div class="abs" style="left:16px;right:16px;top:106px;display:flex;align-items:center;gap:10px;z-index:7"><span class="chip" style="color:${SEK.poyas}">2 · Пояс</span><span style="flex:1;height:6px;border-radius:3px;background:#1E2456;overflow:hidden"><b style="display:block;height:100%;width:${n * 10}%;background:${SEK.poyas};border-radius:3px"></b></span><span style="font:700 13px U;color:var(--vt)">${n}/10</span></div>`;
const pole = (blur = 8, t = .55) => `<div class="fon" style="background-image:url(fon_pole.png);background-position:50% 62%;filter:blur(${blur}px) saturate(1.15);transform:scale(1.3);transform-origin:50% 62%"></div><div class="fon" style="background:rgba(5,6,20,${t})"></div><div class="abs" style="left:0;right:0;top:0;height:200px;background:linear-gradient(#070818 30%,rgba(7,8,24,0))"></div>`;
const iskry = (n, x0, y0, w, h, c, sd = 3) => { let s = sd, o = ''; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const z = 1.5 + r() * 3.5; o += `<i style="position:absolute;left:${x0 + r() * w}px;top:${y0 + r() * h}px;width:${z}px;height:${z}px;border-radius:50%;background:${c};opacity:${.35 + r() * .65};box-shadow:0 0 ${z * 3}px ${c}"></i>`; } return `<div class="abs" style="inset:0;pointer-events:none">${o}</div>`; };
const luchi = (x, y, r, c, a = .22) => `<div class="abs" style="left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(${c},${a}) 0deg 7deg,rgba(${c},0) 7deg 20deg);-webkit-mask-image:radial-gradient(circle,#000 18%,transparent 70%);mask-image:radial-gradient(circle,#000 18%,transparent 70%)"></div>`;
const kolco = (n, d, R = 130, c = '#25D9F5') => { const seg = 360 / n, gap = 10; let st = []; for (let i = 0; i < n; i++) { const a0 = i * seg + gap / 2, a1 = (i + 1) * seg - gap / 2, cc = i < d ? c : 'rgba(255,255,255,.2)'; st.push(`transparent ${a0}deg`, `${cc} ${a0}deg ${a1}deg`, `transparent ${a1}deg`); } return `<div style="width:${R}px;height:${R}px;border-radius:50%;background:conic-gradient(from -60deg,${st.join(',')});-webkit-mask-image:radial-gradient(circle,transparent 62%,#000 63%);mask-image:radial-gradient(circle,transparent 62%,#000 63%);filter:drop-shadow(0 0 10px rgba(37,217,245,.6))"></div>`; };
const znachokUzla = (t, n, st = '') => t === 'boss' ? `<div class="boss akt" style="position:relative;transform:none;width:64px;height:70px;${st}"><div class="h h1"></div><div class="h h2"></div><span style="font-size:18px">${n}</span></div>`
  : `<div class="uz ${t}${t === 'cur' ? ' nr' : ''}" style="position:relative;transform:none;flex:none;${t === 'son' ? `--c:${SEK.tech};width:56px;height:56px;font-size:18px` : t === 'lit' ? 'width:56px;height:56px;font-size:18px' : 'width:54px;height:54px;font-size:19px;box-shadow:0 0 0 3px #12163A,0 0 0 5.5px var(--ig),0 0 18px rgba(37,217,245,.6)'};${st}">${n}</div>`;
const shapkaListа = (t, n, zag, pod) => `<div style="display:flex;align-items:center;gap:16px;width:100%;margin-bottom:18px">${znachokUzla(t, n)}<div style="flex:1;text-align:left"><h1 style="text-align:left">${zag}</h1><p class="pod" style="text-align:left;margin-top:4px">${pod}</p></div></div>`;
const shag = (spis, w = '100%') => `<div class="plashka" style="width:${w};padding:14px 8px 12px;display:flex;justify-content:space-around;align-items:flex-start">${spis.map(([k, t, v], i) => { const L = i === spis.length - 1, z = L ? 34 : 28, cv = { d: 'var(--ig)', c: 'var(--ig)', p: 'var(--vr)', bs: 'var(--vr)', '': '#4A5296' }[k];
  const bg = k === 'd' ? 'background:radial-gradient(circle at 38% 30%,#BFF7FF,#25D9F5 60%,#0E8FAA);color:#03303B' : k === 'p' ? 'background:radial-gradient(circle at 38% 30%,#FFB3CF,#FF3D8B 60%,#B81F5E);color:#fff' : `background:#151A44;box-shadow:inset 0 0 0 ${k ? 3 : 2}px ${cv};color:${k ? '#fff' : 'var(--vt)'}`;
  return `<div style="display:flex;flex-direction:column;align-items:center;gap:6px;width:92px"><span style="height:34px;display:flex;align-items:center"><span style="width:${z}px;height:${z}px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 ${L ? 15 : 13}px U;${bg}">${i + 1}</span></span><span style="font:700 11px I;letter-spacing:.06em;text-transform:uppercase;color:${k ? cv : 'var(--vt)'}">${t}</span>${v ? `<span style="font:600 14px I;color:var(--tx)">${v}</span>` : ''}</div>`; }).join('')}</div>`;
const tsel = (zg, st) => `<div class="plashka" style="width:100%;display:flex;align-items:center;gap:12px;padding:12px 14px;text-align:left">${zn(30)}<div><div style="font:700 13px I;color:var(--vt);letter-spacing:.06em;text-transform:uppercase">${zg}</div><div style="font:600 17px I;margin-top:2px">${st}</div></div></div>`;
const zvRyad = (spis) => `<div style="width:100%;display:flex;flex-direction:column;gap:2px;margin-top:12px">${spis.map(([z, t, s]) => `<div style="display:flex;align-items:center;gap:12px;height:40px;padding:0 4px;border-bottom:1px solid rgba(255,255,255,.06)">${zvezda(22, z ? 'm' : 'p')}<span style="font:500 15px I;flex:1;text-align:left;color:${z ? 'var(--tx)' : 'var(--vt)'}">${t}</span><span style="font:600 13px I;color:${z ? 'var(--na)' : 'var(--vt)'}">${s}</span></div>`).join('')}</div>`;

// ---------- экраны ----------
const ok = '<span style="height:24px;padding:0 8px;border-radius:8px;background:rgba(255,200,61,.16);font:700 12px/24px I;color:var(--na)">✓</span>';
const zvRyad2 = (spis) => `<div class="plashka" style="width:100%;margin-top:12px;padding:0 14px">${spis.map(([z, t, s], i) => `<div style="display:flex;align-items:center;gap:12px;height:46px;${i ? 'border-top:1px solid rgba(255,255,255,.06)' : ''}">${zvezda(22, z ? 'm' : 'p')}<span style="font:600 15px I;flex:1;text-align:left;color:${z ? 'var(--tx)' : 'rgba(235,240,255,.8)'}">${t}</span>${s}</div>`).join('')}</div>`;
const plitaZv = (a, b, c, k = 1) => `<div style="position:relative;padding:14px 26px 8px;border-radius:22px;background:linear-gradient(#0B0E2C,#151A48);box-shadow:inset 0 3px 8px rgba(0,0,0,.6),inset 0 -1px 0 rgba(255,255,255,.08)"><div class="zv" style="gap:12px">${zvezda(58 * k, a, 'transform:rotate(-8deg)')}${zvezda(76 * k, b, 'margin-bottom:12px')}${zvezda(58 * k, c, 'transform:rotate(8deg)')}</div></div>`;
const igrKart = (zag, pod, knopka, sub = '') => `<div class="abs" style="left:12px;right:12px;bottom:30px;border-radius:28px;background:var(--list);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 14px 34px rgba(0,0,0,.55);padding:16px 16px 16px">
 <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px">${znachokUzla('cur', 10)}<div style="flex:1"><div style="font:800 20px U">${zag}</div><div class="pod" style="text-align:left;margin-top:3px">${pod}</div><div style="display:flex;align-items:center;gap:8px;margin-top:8px">${tochki(['d', 'c', ''])}<span style="font:600 13px I;color:var(--vt)">партия 2 из 3</span></div></div>
 <div style="text-align:center;padding-left:14px;border-left:1px solid rgba(255,255,255,.08)">${zn(30)}<div style="font:700 11px I;color:var(--vt);margin-top:5px;letter-spacing:.05em;text-transform:uppercase">финал</div><div style="font:700 14px I">Успей</div></div></div>
 <div class="gl" style="width:100%;font-size:22px">${knopka}</div></div>`;
const K = {
'01_dom': karta({ cur: 10, sdelano: 1 }) + status + verh(27) + sektorChip(3) + `<div class="abs" style="left:0;right:0;bottom:0;height:260px;background:linear-gradient(rgba(7,8,24,0),rgba(7,8,24,.92) 50%)"></div>` + igrKart('Блок 10', 'Пояс · Попкорн', 'Играть'),

'02_kartochka_zazhzhen': karta({ cur: 10, sdelano: 1 }) + status + verh(27) + `<div class="ten"></div><div class="list"><div class="ruchka"></div>
 ${shapkaListа('lit', 8, 'Блок 8', 'Пояс · Попкорн · 3 партии')}
 ${plitaZv('z', 'z', 'p')}
 ${zvRyad2([[1, 'Зажечь узел', ok], [1, 'Блок без поражений', ok], [0, 'Финал быстрее 1:15', '<span style="font:600 14px I;color:var(--tx)">лучшее 1:32</span>']])}
 <div style="height:20px"></div><div class="gl">Переиграть блок<small>звёзды остаются лучшие</small></div></div>`,

'03_kartochka_tekushchij': karta({ cur: 10, sdelano: 1 }) + status + verh(27) + `<div class="ten"></div><div class="list"><div class="ruchka"></div>
 ${shapkaListа('cur', 10, 'Блок 10', 'Пояс · Попкорн · 3 партии')}
 ${shag([['d', 'зажжена', '0:48'], ['c', 'сейчас', 'Попкорн'], ['', 'финал', 'Успей']])}
 ${zvRyad2([[0, 'Зажечь узел', ''], [1, 'Блок без поражений', ok], [0, 'Финал быстрее 1:15', '']])}
 <div style="height:20px"></div><div class="gl">Играть<small>партия 2 из 3</small></div></div>`,

'04_kartochka_zakryt': karta({ cur: 10, sdelano: 1 }) + status + verh(27) + `<div class="ten"></div>
 <div class="list"><div class="ruchka"></div>
 <div style="display:flex;align-items:center;gap:16px;width:100%;margin-bottom:18px"><div style="position:relative;flex:none;width:58px;height:58px;border-radius:50%;background:radial-gradient(circle at 38% 30%,#3A4070,#1A1E44 60%,#0C0F2A);box-shadow:inset 0 0 0 2px #4A5080,inset 0 -6px 12px rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center">${zn(26)}</div><div style="flex:1;text-align:left"><h1 style="text-align:left">Разгон</h1><p class="pod" style="text-align:left;margin-top:4px">Блок 10 · вторая нить Пояса</p></div></div>
 <div class="plashka" style="width:100%;padding:16px;display:flex;align-items:center;gap:14px;text-align:left">${zn(34)}<div><div style="font:600 17px I">Откроется после босса Пояса</div><div style="font:500 14px I;color:var(--vt);margin-top:3px">3 партии · финал: Продержись</div></div></div>
 <div style="height:24px"></div><div class="vt2" style="width:342px">К блоку 10 · Попкорн</div><div class="tr" style="margin-top:14px">Закрыть</div></div>`,

'05_kartochka_boss': karta({ cur: 12, sdelano: 0 }) + status + verh(35) + `<div class="ten"></div><div class="list" style="padding-top:0;overflow:hidden">
 <div style="margin:0 -24px 16px;width:390px;height:160px;position:relative;background:linear-gradient(170deg,#6A1240,#2E0B30 55%,rgba(18,22,58,0) 100%);display:flex;align-items:center;justify-content:center;gap:22px">
  ${luchi(110, 80, 130, '255,61,139', .2)}<div class="ruchka" style="position:absolute;top:10px;left:175px;margin:0"></div>
  <div style="position:relative">${znachokUzla('boss', 12, 'width:92px;height:100px').replace('font-size:18px', 'font-size:30px')}<span style="position:absolute;left:50%;top:-14px;transform:translateX(-50%)">${zn(26)}</span></div>
  <div style="position:relative;text-align:left"><div style="font:700 12px I;letter-spacing:.08em;color:#FF9CC4;text-transform:uppercase">Блок 12 · Пояс</div><h1 style="text-align:left;font-size:28px;margin-top:4px">Босс Пояса</h1><div style="display:flex;gap:8px;margin-top:10px"><span class="chip" style="background:rgba(0,0,0,.35);color:#fff;text-transform:none;letter-spacing:0;font-size:13px">Ядро 18 + 6</span><span class="chip" style="background:rgba(0,0,0,.35);color:${SEK.poyas};text-transform:none;letter-spacing:0;font-size:13px">${zn(14)}Попкорн</span></div></div></div>
 ${shag([['c', 'сейчас', ''], ['', 'партия', ''], ['bs', 'босс', 'Ядро +6']])}
 <div class="plashka" style="width:100%;margin-top:12px;padding:14px 16px;display:flex;align-items:center;gap:12px;text-align:left">${zn(30)}<div><div style="font:700 12px I;color:var(--na);letter-spacing:.06em;text-transform:uppercase">Победа откроет</div><div style="font:600 16px I;margin-top:2px">Сектор Течения и вторую нить</div></div></div>
 <div style="height:20px"></div><div class="gl vr">В бой<small>партия 1 из 3</small></div></div>`,

'06_boss_zastavka': `<div class="fon" style="background:linear-gradient(162deg,#7A0E44 0%,#3A0B2E 49.6%,#fff 49.7%,#fff 50%,#070818 50.1%,#070818 56.9%,#fff 57%,#fff 57.3%,#062B44 57.4%,#0B5470 100%)"></div>` + luchi(195, 210, 260, '255,61,139', .18) + luchi(195, 590, 220, '37,217,245', .15) + iskry(26, 0, 60, 390, 300, '#FF8CB8', 7) + iskry(22, 0, 480, 390, 320, '#8FEFFF', 11) + status + `
 <div class="abs" style="top:66px;left:0;right:0;text-align:center"><span class="chip" style="color:#fff;background:rgba(0,0,0,.35)">Блок 12 · Пояс · партия 3 из 3</span></div>
 <div class="abs" style="top:112px;left:0;right:0;display:flex;flex-direction:column;align-items:center">
  <div style="position:relative;width:168px;height:168px;border-radius:50%;background:radial-gradient(circle at 38% 30%,#FFE3EE,#FF5C9E 35%,#E01F6E 65%,#7A0A3A);box-shadow:inset -10px -14px 30px rgba(60,0,30,.6),inset 6px 8px 18px rgba(255,255,255,.35),0 0 0 10px rgba(255,61,139,.18),0 0 0 22px rgba(255,61,139,.08),0 0 70px 16px rgba(255,61,139,.7);display:flex;align-items:center;justify-content:center;font:800 60px U;color:#fff;text-shadow:0 3px 0 rgba(90,0,40,.5)">24</div>
  <div style="margin-top:-18px;position:relative;height:36px;padding:0 14px;border-radius:12px;background:#12163A;box-shadow:inset 0 0 0 2px var(--vr),0 6px 14px rgba(0,0,0,.5);display:flex;align-items:center;gap:8px;font:800 15px U;color:#fff">18<span style="color:var(--vr)">+6</span></div>
  <div style="font:800 34px U;margin-top:16px">Босс Пояса</div><div style="font:600 16px I;color:#FFB3D1;margin-top:4px">Забери его Ядро</div></div>
 <div class="abs" style="top:404px;left:50%;transform:translate(-50%,0) rotate(-17deg);width:96px;height:96px;border-radius:28px;background:linear-gradient(#FFF1B0,#FFC83D 50%,#E08A10);box-shadow:inset 0 2px 0 rgba(255,255,255,.8),inset 0 -7px 0 #A85E06,0 0 0 4px #12163A,0 0 40px 8px rgba(255,200,61,.55),0 14px 30px rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center"><span style="transform:rotate(17deg);font:900 36px U;color:#3A1E00">VS</span></div>
 <div class="abs" style="top:530px;left:0;right:0;display:flex;flex-direction:column;align-items:center">
  <div style="width:112px;height:112px;border-radius:50%;background:radial-gradient(circle at 38% 30%,#FFFFFF,#A8F3FF 30%,#25D9F5 62%,#0A7F9A);box-shadow:inset -8px -12px 26px rgba(0,40,60,.55),inset 6px 8px 16px rgba(255,255,255,.5),0 0 0 9px rgba(37,217,245,.18),0 0 60px 12px rgba(37,217,245,.6);display:flex;align-items:center;justify-content:center;font:800 42px U;color:#02303B">14</div>
  <div style="font:800 20px U;margin-top:12px">Твоё Ядро</div></div>
 <div class="abs" style="left:0;right:0;bottom:36px;display:flex;flex-direction:column;align-items:center;gap:18px">
  <div style="font:700 18px I;color:#fff;text-shadow:0 0 16px rgba(37,217,245,.9)">Коснись, чтобы начать</div>
  <span class="chip" style="height:32px;padding:0 14px;font-size:12px;gap:10px">${tochki(['d', 'd', 'bs'])}<span style="opacity:.5">·</span>${zn(16)}<span style="color:${SEK.poyas}">Попкорн</span></span></div>`,

'07_mezhdu_partiyami': pole(5, .45) + luchi(195, 230, 210, '37,217,245', .16) + `<div class="abs" style="top:125px;left:95px;width:200px;height:200px;display:flex;align-items:center;justify-content:center">
  <div style="position:absolute;inset:0">${kolco(3, 2, 200)}</div><div style="width:118px;height:118px;border-radius:50%;background:radial-gradient(circle at 38% 30%,#fff,#A8F3FF 30%,#25D9F5 62%,#0A7F9A);box-shadow:inset -8px -12px 24px rgba(0,40,60,.5),0 0 40px 8px rgba(37,217,245,.55);display:flex;align-items:center;justify-content:center;font:800 40px U;color:#02303B">10</div></div>` + iskry(18, 60, 110, 270, 240, '#8FEFFF', 5) + status + `<div class="list" style="padding-top:10px"><div class="ruchka"></div>
 <p class="pod" style="font:700 13px I;letter-spacing:.08em;text-transform:uppercase">Блок 10 · Пояс</p>
 <h1 style="margin-top:8px;font-size:26px">Партия 2 зажжена</h1><p class="pod" style="margin-top:6px">0:52 · без потерь</p>
 <div style="height:16px"></div>${shag([['d', 'зажжена', ''], ['d', 'зажжена', ''], ['c', 'финал', '']])}
 <div style="height:10px"></div>${tsel('В финале', 'Успей: 15 планет за 50 с')}
 <div style="height:20px"></div><div class="gl">Дальше ›</div></div>`,

'08_pobeda_bloka': karta({ cur: 11, svet: 10 }) + status + verh(29).replace('<small>/138</small>', '<small>/138</small><span style="font:800 14px U;color:var(--na);margin-left:2px">+2</span>') + sektorChip(4) + `
 <div class="list" style="padding-top:22px;background:linear-gradient(#141A44,var(--list) 40%);overflow:visible">${luchi(195, 110, 240, '255,200,61', .22)}${iskry(24, 20, -30, 350, 190, '#FFD978', 9)}
  <div style="position:relative;margin-top:0;height:52px;padding:0 26px;border-radius:14px;background:linear-gradient(#5BE6FA,#25D9F5 50%,#14B5D2);box-shadow:inset 0 2px 0 rgba(255,255,255,.6),inset 0 -5px 0 var(--ig2),0 10px 24px rgba(0,0,0,.5);display:flex;align-items:center;font:800 24px U;color:#03222C;white-space:nowrap">Блок 10 зажжён</div>
  <div style="height:18px"></div>${plitaZv('z', 'z', 'p', 1.15)}
  <div style="display:flex;gap:8px;margin:16px 0 18px;position:relative;width:100%">${[['Зажёг', 1], ['Без поражений', 1], ['Финал 1:21', 0]].map(([t, z]) => `<span style="flex:1;height:32px;border-radius:10px;background:${z ? 'rgba(255,200,61,.16)' : 'rgba(255,255,255,.06)'};color:${z ? 'var(--na)' : 'var(--vt)'};font:700 12px/32px I;white-space:nowrap;text-align:center">${z ? '✓ ' : ''}${t}</span>`).join('')}</div>
  <div class="gl">Дальше ›<small>блок 11 · Попкорн · финал: Продержись</small></div><div class="vt2" style="width:342px;margin-top:10px;height:46px;font-size:15px">${zvezda(18, 'm')}&nbsp; Ещё раз за третью</div></div>`,

'09_porazhenie': pole(6, .72) + `<div class="fon" style="background:radial-gradient(70% 40% at 50% 42%,rgba(255,61,139,.25),rgba(0,0,0,0))"></div>` + status + `
 <div class="abs" style="left:0;right:0;top:230px;display:flex;flex-direction:column;align-items:center">
  <div style="position:relative;width:170px;height:170px;display:flex;align-items:center;justify-content:center">
   ${[[-58, -40, 20], [62, -30, -35], [70, 48, 15], [-64, 52, 40], [-20, -76, 60], [30, 76, -20]].map(([x, y, r]) => `<i style="position:absolute;left:${85 + x}px;top:${85 + y}px;width:${9 + Math.abs(r) % 7}px;height:${5 + Math.abs(r) % 4}px;background:linear-gradient(#FF8CB8,#C21E62);transform:rotate(${r}deg);border-radius:2px;box-shadow:0 0 10px rgba(255,61,139,.8)"></i>`).join('')}
   <div style="width:112px;height:112px;border-radius:50%;background:radial-gradient(circle at 38% 30%,#4A507E,#1E2350 60%,#0C0F2A);box-shadow:inset -6px -10px 20px rgba(0,0,0,.6),0 0 0 3px rgba(255,61,139,.55),0 0 50px rgba(255,61,139,.45);position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;font:800 40px U;color:rgba(255,255,255,.4)">
    <svg width="112" height="112" style="position:absolute;inset:0" viewBox="0 0 112 112"><path d="M56 4 L50 34 L62 50 L44 70 L54 108 M50 34 L28 22 M62 50 L92 44 M44 70 L18 80" stroke="#FF3D8B" stroke-width="2.5" fill="none" opacity=".85" stroke-linejoin="round"/></svg>0</div></div>
  <h1 class="b" style="color:var(--vr);margin-top:22px">Ядро погасло</h1><p class="pod" style="margin-top:8px;font-size:16px">Блок 10 · партия 2 из 3 · 1:12</p>
  <div style="height:22px"></div>${shag([['d', 'зажжена', ''], ['p', 'реванш', ''], ['', 'финал', '']], '342px')}</div>
 <div class="abs" style="left:24px;right:24px;bottom:40px;display:flex;flex-direction:column;gap:12px"><div class="gl">Реванш<small>партия 2 · новое поле</small></div><div class="vt2">Карта</div></div>`,

'10_pauza': pole(3, .45) + `<div class="abs" style="top:58px;left:16px"><span class="kn" style="width:44px;padding:0">${zn(20)}</span></div>` + status + `<div class="list"><div class="ruchka"></div><h1 class="b">Пауза</h1><p class="pod" style="margin-top:8px">Блок 10 · партия 2 из 3 · 0:47</p>
 <div style="height:16px"></div>${shag([['d', 'зажжена', ''], ['c', 'сейчас', ''], ['', 'финал', '']])}<div style="height:18px"></div>
 <div class="gl">Продолжить</div><div style="display:flex;gap:12px;width:342px;margin-top:12px"><div class="vt2" style="flex:1">Заново</div><div class="vt2" style="flex:1">Карта</div></div>
 <div style="display:flex;justify-content:space-between;align-items:center;width:100%;margin-top:18px;padding:0 6px"><span style="display:flex;align-items:center;gap:10px;font:600 15px I">Звук<span style="width:46px;height:28px;border-radius:14px;background:var(--ig);position:relative;display:inline-block"><b style="position:absolute;right:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff"></b></span></span><span style="font:600 15px I;color:var(--vt)">Сообщить об ошибке ›</span></div></div>`,

'11_vdvoem': karta({ cur: 10, sdelano: 1, tusk: .8 }) + status + verh(27) + `<div class="ten"></div><div class="list" style="padding-top:0;overflow:hidden">
 <div style="margin:0 -24px 6px;width:390px;height:130px;position:relative;background:linear-gradient(180deg,#0E3A55,rgba(18,22,58,0));display:flex;align-items:center;justify-content:center;gap:0">
  <div class="ruchka" style="position:absolute;top:10px;left:175px;margin:0"></div>${luchi(195, 70, 120, '37,217,245', .14)}
  <div style="width:64px;height:64px;border-radius:50%;background:radial-gradient(circle at 38% 30%,#fff,#A8F3FF 30%,#25D9F5 62%,#0A7F9A);box-shadow:0 0 30px 6px rgba(37,217,245,.55);position:relative"></div>
  <div style="width:110px;height:6px;margin:0 -4px;background:linear-gradient(90deg,#25D9F5,#fff,#25D9F5);box-shadow:0 0 14px #25D9F5;border-radius:3px;position:relative"></div>
  <div style="width:64px;height:64px;border-radius:50%;background:radial-gradient(circle at 38% 30%,#fff,#A8F3FF 30%,#25D9F5 62%,#0A7F9A);box-shadow:0 0 30px 6px rgba(37,217,245,.55);position:relative"></div></div>
 <h1 class="b">Вдвоём</h1><p class="pod" style="margin-top:8px">Друг откроет ссылку — начнётся партия</p>
 <div style="height:20px"></div><div class="gl">Позвать друга</div><div class="tr" style="margin-top:14px;color:var(--tx)">Ввести код</div>
 <p style="align-self:flex-start;font:700 12px I;letter-spacing:.08em;text-transform:uppercase;color:var(--vt);margin:20px 0 10px 4px">Друзья</p>
 ${[['Давид', 'в игре', 1], ['Димон', 'был вчера', 0]].map(([n, s, o]) => `<div class="plashka" style="width:100%;display:flex;align-items:center;gap:14px;padding:10px 12px;margin-bottom:8px"><span style="position:relative;width:44px;height:44px;flex:none">${zn(44, 'значок', 'border-radius:50%')}<b style="position:absolute;right:1px;bottom:1px;width:11px;height:11px;border-radius:50%;background:${o ? 'var(--ig)' : '#4A5080'};box-shadow:0 0 0 2.5px var(--pl)"></b></span><div style="flex:1"><div style="font:600 17px I">${n}</div><div style="font:500 13px I;color:${o ? 'var(--ig)' : 'var(--vt)'}">${s}</div></div><span style="height:40px;padding:0 16px;border-radius:12px;display:flex;align-items:center;font:700 15px I;${o ? 'background:var(--ig);color:#03222C;box-shadow:inset 0 -3px 0 var(--ig2)' : 'background:var(--pl2);color:var(--tx);box-shadow:inset 0 -3px 0 #151A44'}">Позвать</span></div>`).join('')}</div>`,

'12_nastrojki': karta({ cur: 10, sdelano: 1, tusk: .8 }) + status + verh(27) + `<div class="ten"></div><div class="list"><div class="ruchka"></div><h1 style="margin-bottom:16px">Настройки</h1>
 <div class="plashka" style="width:100%;padding:0 16px">${[['Звук', 1], ['Музыка', 0], ['Дрожь экрана', 1]].map(([t, o], i) => `<div style="display:flex;align-items:center;gap:12px;height:54px;${i ? 'border-top:1px solid rgba(255,255,255,.06)' : ''}">${zn(24)}<span style="flex:1;font:600 17px I">${t}</span><span style="width:50px;height:30px;border-radius:15px;background:${o ? 'var(--ig)' : '#4A5296'};position:relative"><b style="position:absolute;${o ? 'right' : 'left'}:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 2px 4px rgba(0,0,0,.3)"></b></span></div>`).join('')}</div>
 <div class="plashka" style="width:100%;padding:0 16px;margin-top:12px">${['Как играть', 'Перенос прогресса', 'Сообщить об ошибке'].map((t, i) => `<div style="display:flex;align-items:center;gap:12px;height:54px;${i ? 'border-top:1px solid rgba(255,255,255,.06)' : ''}">${zn(24)}<span style="flex:1;font:600 17px I">${t}</span><span style="font:600 20px I;color:var(--vt)">›</span></div>`).join('')}</div>
 <div class="plashka" style="width:100%;padding:0 16px;margin-top:18px"><div style="display:flex;align-items:center;gap:12px;height:52px">${zn(24)}<span style="flex:1;font:600 17px I;color:var(--vr)">Сбросить прогресс</span></div></div><div style="font:500 13px I;color:var(--vt);margin-top:12px">Неон 84</div></div>`,
};
for (const [k, v] of Object.entries(K)) writeFileSync(`${E}/${k}.html`, css + v);
console.log(Object.keys(K).join(' '));
