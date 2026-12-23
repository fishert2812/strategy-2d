// kartiny.js — сеть из заготовленных картин. АРИЗ: design/neon_lor/ariz_kartiny_2312.md
// Тяжёлое (падение 33 миллионов частиц под тяготением) посчитано заранее на компьютере: tools/kartiny_seti. Игра хранит две-три чёрно-белые картины плотности
// и на каждый бой только подтягивает ткань: узел картины встаёт на место боя, свет даёт сам бой. Кадр — один прямоугольник, сколько бы ни было побед.
// Слои: даль — вся ткань, вблизи — крупная картина «я и следующий бой», она встаёт по двум точкам точно. Между ними плавный переход по масштабу.
const V = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
const F = `#version 300 es
precision highp float;out vec4 o;uniform sampler2D dal,dom,p0,p1;uniform vec4 cam,ek,fr,ug,ya,vr,cv,box;uniform vec2 nk[2];uniform sampler2D kr;uniform float mx,per,okno,flip,zhil,melko,krup;uniform vec3 lod;
// cam: точка мира, масштаб (точек холста на единицу), поворот; ek: холст, середина; fr: угол ткани даль, сдвиг, ширина куска
vec3 osn(float i,vec3 U){vec3 c=mix(vec3(.012,.008,.035),U*.24,smoothstep(0.,.2,i));c=mix(c,U*.62,smoothstep(.16,.42,i));c=mix(c,mix(U*1.08,vec3(1.,.6,.86),.24),smoothstep(.38,.62,i));c=mix(c,vec3(1.,.66,.42),smoothstep(.62,.84,i));return mix(c,vec3(1.,.95,.8),smoothstep(.76,.94,i));}
vec3 gol(float i){vec3 c=mix(vec3(.004,.01,.04),vec3(.02,.1,.32),smoothstep(0.,.2,i));c=mix(c,vec3(.07,.36,.92),smoothstep(.16,.42,i));c=mix(c,vec3(.42,.8,1.),smoothstep(.38,.64,i));return mix(c,vec3(.97,1.,1.),smoothstep(.66,1.12,i));}
vec3 kra(float i){vec3 c=mix(vec3(.035,.004,.012),vec3(.26,.015,.08),smoothstep(0.,.2,i));c=mix(c,vec3(.85,.07,.2),smoothstep(.16,.44,i));c=mix(c,vec3(1.,.36,.36),smoothstep(.42,.66,i));return mix(c,vec3(1.,.93,.86),smoothstep(.7,1.12,i));}
vec2 pov(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
void main(){vec2 q=vec2(gl_FragCoord.x,ek.y-gl_FragCoord.y)-ek.zw;q.y=-q.y;vec2 w=cam.xy+pov(q,-cam.w)/cam.z;
vec2 bu=(w-box.xy)/box.zw;vec4 P=textureLod(p1,bu,0.);if(mx<1.)P=mix(textureLod(p0,bu,0.),P,mx);float L=P.z,G=P.w;
vec2 u=pov(w+P.xy,fr.x)/fr.w*vec2(flip,-.5)+fr.yz;
float i=textureLod(dal,u,lod.x).r,m=textureLod(dal,u,4.5).r;
// Середина приближения: у ткани проступает следующий, мелкий слой волокон — та же картина, взятая мельче
if(melko>.01){vec2 u2=pov(u*vec2(1.,2.),1.1)*vec2(3.3,1.65);i+=melko*(textureLod(dal,u2,lod.y).r-textureLod(dal,u2,4.5).r*.9)*smoothstep(.08,.35,m)*(1.-smoothstep(.45,.7,i));}
// Рама «я → следующий бой»: y вдоль дороги от 0 до 1
vec2 e=vr.xy-ya.xy,f=w-ya.xy;float d=length(e);e/=d;vec2 l=vec2(f.x*e.y-f.y*e.x,dot(f,e))/d;
vec2 n=nk[1]-nk[0];n.y*=2.;vec2 k=vec2(n.y,-n.x);vec2 z=n*l.y+k*l.x*-1.*ug.y;z.y*=.5;z+=nk[0];
float r2=mix(.34,1.45,okno),oy=length(l),ov=length(l-vec2(0.,1.)),st=0.,ok=smoothstep(r2,r2*.45,min(length((l-vec2(0.,clamp(l.y,0.,1.)))*vec2(1.,1.)),min(oy,ov)))*per;
if(ok>.004){float a=textureLod(dom,z,lod.z).r,b=textureLod(dom,z,4.8).r;
// Крупные стволы и узлы дали стоят на своих местах и вблизи; ближняя картина только расчёсывает их на нити и добавляет мелкое между ними
st=smoothstep(.13,.27,m)*smoothstep(.12,.4,min(oy,ov));float kn=min(i,.36+(i-.36)*.3);i=mix(i,mix(a,max(a,kn*mix(.55,.95,smoothstep(-.05,.1,a-b))+(a-b)*.9),st),ok);m=mix(m,max(b,min(m,.4)*st),ok);}
float gu=(.3+5.*m*m+.7*i)*krup,ry=length(l),rv=length(l-vec2(0.,1.)),bB=exp(-ry*ry*ya.z)*ya.w,bR=exp(-rv*rv*vr.z)*vr.w,B=exp(-ry*ry*3.4/gu)*ya.w,R=exp(-rv*rv*4.4/gu)*vr.w;
float D=exp(-pow(l.x*2.6,2.))*smoothstep(-.3,.1,l.y)*smoothstep(1.3,.9,l.y)*min(ya.w,vr.w);L=1.-(1.-L)*(1.-bB)*(1.-bR)*(1.-D*.9);
// Свет решает, сколько ткани видно: где его мало, остаются только самые крепкие жгуты
float g=clamp(L,0.,1.);G*=1.-ok*(1.-st*.6);i=i*(1.+.28*G)+.06*G*smoothstep(.3,.6,i)+zhil*(m-.17)*(1.-ok);i=(i-(1.-g)*.62)*cv.x;m=(m-(1.-g)*.62)*cv.x;
float s=max(0.,i-cv.y)*cv.z;float ga=smoothstep(.42,.72,m)*ok;s=mix(s,.5+.62*max(m,.42)*max(m,.42)*1.25+2.*(i/cv.x-m*.97+.02),ga);s=min(s,.74+(s-.74)*.5);float si=clamp(m-.16,0.,.5);
vec3 h=textureLod(kr,bu,0.).rgb;h=mix(h,vec3(.24,.17,.8),.8*exp(-rv*rv*2.4)*vr.w);
float kb=smoothstep(.12,.95,B*(.72+.75*s))*step(.001,ya.w),kr=smoothstep(.12,.95,R*(.72+.75*s));vec3 c=mix(mix(osn(s,h),gol(s*.98),kb),kra(s*1.05),kr);
c+=mix(mix(h*.45,vec3(.03,.2,.7),kb),vec3(.7,.05,.14),kr)*si*si*2.;
o=vec4(c*smoothstep(.06,.42,g),min(1.,s));}`;
// Второй проход, каждый кадр: один или два готовых снимка сети, сдвинутых и растянутых под камеру. Ткань чуть дышит, по дороге к бою бежит волна яркости, светятся я и бой.
// Всё плавное считается в узлах сетки SX × SY, точке экрана остаётся одно-два чтения.
const SX = 36, SY = 78, V2 = `#version 300 es
precision highp float;uniform vec4 cam,ek,ya,vr,s0,s1,s2,rz;uniform vec2 r0;uniform float t,imp,yadro,zar;out vec4 uv;out vec2 u0;out vec3 sv;out vec2 yr;
vec2 gde(vec2 q,vec4 s,vec2 r){return (vec2(s.x*q.x-s.y*q.y,s.y*q.x+s.x*q.y)+s.zw)/r;}
void main(){int n=gl_VertexID/6,c=gl_VertexID%6;vec2 a=(vec2(n%${SX},n/${SX})+vec2(c==1||c==2||c==4,c==2||c==4||c==5))/vec2(${SX},${SY});gl_Position=vec4(a*2.-1.,0.,1.);
vec2 p=a*ek.xy,q=vec2(p.x,ek.y-p.y)-ek.zw;q.y=-q.y;vec2 e=vr.xy-ya.xy,f=q-ya.xy;float d2=dot(e,e);vec2 l=vec2(f.x*e.y-f.y*e.x,dot(f,e))/d2,v=l*6.+cam.xy*9.;
q+=ek.x*.0022*vec2(sin(v.y+t*.6),cos(v.x*.9-t*.5));uv=vec4(gde(q,s1,rz.xy),gde(q,s2,rz.zw));u0=gde(q,s0,r0);
float b=l.y-imp,vol=exp(-b*b*50.-l.x*l.x*16.)*smoothstep(.03,.22,l.y)*smoothstep(1.02,.9,l.y),ry=dot(l,l),rv=dot(l-vec2(0.,1.),l-vec2(0.,1.));vec2 w=a-.5;float vi=1.-.35*dot(w,w);
sv=(vec3(.5,.8,1.)*exp(-ry*yadro*2.6)*zar*1.5*ya.w+vec3(1.,.28,.36)*exp(-rv*yadro*2.)*(zar*.8+.16*sin(t*2.6))*vr.w)*vi;yr=vec2(1.+vol*.35,vol*.9)*vi;}`, F2 = `#version 300 es
precision highp float;out vec4 o;uniform sampler2D dalshe,gotovo,blizhe;uniform float dolya,est0;in vec4 uv;in vec2 u0;in vec3 sv;in vec2 yr;
float kraj(vec2 a){a=min(a,1.-a);return clamp((min(a.x,a.y)+.02)*60.,0.,1.);}
void main(){vec4 c;float k=0.;if(dolya>0.){vec2 b=min(uv.zw,1.-uv.zw)*10.;k=dolya*clamp(min(b.x,b.y),0.,1.);}
if(k>.996)c=textureLod(blizhe,uv.zw,0.);else{float z=kraj(uv.xy);if(z>0.)c=textureLod(gotovo,uv.xy,0.);if(z<1.){vec4 d=vec4(.004,.004,.012,0.);if(est0>0.){float y=kraj(u0);if(y>0.)d=mix(d,textureLod(dalshe,u0,0.),y);}c=z>0.?mix(d,c,z):d;}if(k>.004)c=mix(c,textureLod(blizhe,uv.zw,0.),k);}
o=vec4(c.rgb*(yr.x+yr.y*c.a)+sv+(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.,1.);}`;
const ekr = (p, k) => { const x = (p[0] - k.x) * k.mas, y = (p[1] - k.y) * k.mas, c = Math.cos(k.krug), s = Math.sin(k.krug); return [c * x - s * y, s * x + c * y]; };
const mix = ([a, b], t) => a + (b - a) * t;
const kart = u => new Promise((ok, ne) => { const k = new Image(); k.onload = () => ok(k); k.onerror = () => ne(new Error('нет картины ' + u)); k.src = u; });
const sl = z => { let s = z >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export async function sozdatKartiny(cv, K, zerno, koren) {
  const g = cv.getContext('webgl2', { alpha: false, antialias: false }), r = sl(zerno * 7919 + 5);
  const prog = (V, f) => { const P = g.createProgram(), u = {}; for (const [t, s] of [[g.VERTEX_SHADER, V], [g.FRAGMENT_SHADER, f]]) { const q = g.createShader(t); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(q)); g.attachShader(P, q); } g.linkProgram(P); return { P, U: n => u[n] ??= g.getUniformLocation(P, n) }; }, { P, U } = prog(V, F), { P: P2, U: U2 } = prog(V2, F2); let klyuch = '', proshlyj = '', hod = K.dvizhenie[0], sr = 0.0166;
  const teks = k => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, g.R8, g.RED, g.UNSIGNED_BYTE, k); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); return t; };
  const [kd, ...kb] = await Promise.all([K.dal.f, ...K.dom.map(d => d.f)].map(f => kart(koren + f))), tD = teks(kd), tB = kb.map(teks), razD = kb.map(k => k.height), NX = K.pole[0], NY = K.pole[1], [bx, by, bw, bh] = K.mir;
  const pt = [0, 1].map(() => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, NX, NY, 0, g.RGBA, g.FLOAT, new Float32Array(NX * NY * 4)); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); return t; });
  // Мелкие копии картин: по ним ищем, какая ближняя картина лучше ложится на ткань
  const melk = (k, w, h) => { const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = w; c.height = h; x.imageSmoothingQuality = 'high'; x.drawImage(k, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; return (u, v) => d[(Math.floor((v - Math.floor(v)) * h) * w + Math.floor((u - Math.floor(u)) * w)) * 4] / 255; }, mD = melk(kd, 256, 512), mB = kb.map(k => melk(k, 48, 96));
  // У каждого игрока ткань повёрнута, отражена и сдвинута по-своему
  const ug = r() * 6.283, fl = r() < 0.5 ? -1 : 1, sd = [r(), r()], S = K.dal.shir, ton = r() * 6.283, cs = Math.cos(ug), sn = Math.sin(ug), E = { schitano: 0, sdvig: 0, skladka: 1, ms: 0 }; let W = 1, H = 1, smes = 1, est = false;
  // Узлы картины в мире этого игрока
  const uzly = []; for (const [x, y, m] of K.dal.uzly) for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const X = (x + a - sd[0]) * fl * S, Y = (y + b - sd[1]) * -2 * S, p = [X * cs + Y * sn, -X * sn + Y * cs, m]; if (p[0] > bx - 0.1 && p[0] < bx + bw + 0.1 && p[1] > by - 0.1 && p[1] < by + bh + 0.1) uzly.push(p); }
  const reshit = (A, B, n) => { for (let i = 0; i < n; i++) { let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; [B[i], B[p]] = [B[p], B[i]]; for (let j = i + 1; j < n; j++) { const f = A[j][i] / A[i][i]; if (!f) continue; for (let k = i; k < n; k++) A[j][k] -= f * A[i][k]; B[j][0] -= f * B[i][0]; B[j][1] -= f * B[i][1]; } } for (let i = n - 1; i >= 0; i--) for (const c of [0, 1]) { let s = B[i][c]; for (let k = i + 1; k < n; k++) s -= A[i][k] * B[k][c]; B[i][c] = s / A[i][i]; } };
  const kt = g.createTexture(); g.bindTexture(g.TEXTURE_2D, kt); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b);
  // Участки: у боёв каждого мира свой оттенок, между мирами он плавно перетекает
  const uchastki = boi => { const n = K.cvet.miry.length, A = K.kraski[0], B = K.kraski[1], D = new Uint8Array(A * B * 4), s = 2 * K.cvet.pereliv ** 2; for (let j = 0, q = 0; j < B; j++) for (let i = 0; i < A; i++, q += 4) { const x = bx + (i + 0.5) * bw / A, y = by + (j + 0.5) * bh / B; let W = 1e-9; const c = K.cvet.obshchij.map(v => v * 1e-9); for (const b of boi) { const w = Math.exp(-((x - b[0]) ** 2 + (y - b[1]) ** 2) / s), m = K.cvet.miry[(b[3] || 0) % n]; W += w; for (const k of [0, 1, 2]) c[k] += w * m[k]; } for (const k of [0, 1, 2]) D[q + k] = c[k] / W; D[q + 3] = 255; } g.activeTexture(g.TEXTURE0 + 7); g.bindTexture(g.TEXTURE_2D, kt); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, A, B, 0, g.RGBA, g.UNSIGNED_BYTE, D); };
  // Ближняя картина для пары «я и бой»: из трёх картин и их отражений та, чьи толстые стволы совпали со стволами ткани. Тогда при приближении ствол остаётся стволом.
  const vybrano = new Map(); let sdvigi = null;
  const vybor = ([a, b], nomer) => { const kl = [...a, ...b].map(v => v.toFixed(4)).join(), n = K.dom.length; if (vybrano.has(kl)) return vybrano.get(kl); if (!sdvigi) return nomer % (2 * n);
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]), ex = (b[0] - a[0]) / d, ey = (b[1] - a[1]) / d, T = [], C = Array.from({ length: 2 * n }, () => []);
    for (let y = -0.8; y <= 1.8; y += 0.07) for (let x = -1; x <= 1; x += 0.07) { if (Math.min(Math.hypot(x, y), Math.hypot(x, y - 1)) < 0.2) continue; const X = a[0] + d * (x * ey + y * ex), Y = a[1] + d * (-x * ex + y * ey), q = (Math.min(NY - 1, Math.max(0, Math.floor((Y - by) / bh * NY))) * NX + Math.min(NX - 1, Math.max(0, Math.floor((X - bx) / bw * NX)))) * 4, px = X + sdvigi[q], py = Y + sdvigi[q + 1]; T.push(mD((cs * px - sn * py) / S * fl + sd[0], (sn * px + cs * py) / S * -0.5 + sd[1]));
      for (let v = 0; v < 2 * n; v++) { const o = K.dom[v % n], nx = o.vrag[0] - o.ya[0], ny = (o.vrag[1] - o.ya[1]) * 2, t = -x * (v >= n ? -1 : 1); C[v].push(mB[v % n](nx * y + ny * t + o.ya[0], (ny * y - nx * t) / 2 + o.ya[1])); } }
    const sr = m => m.reduce((p, c) => p + c, 0) / m.length, sT = sr(T); let l = 0, lc = -9; C.forEach((m, v) => { const s = sr(m); let p = 0, q = 1e-9; m.forEach((c, i) => { p += (c - s) * (T[i] - sT); q += (c - s) ** 2; }); const c = p / Math.sqrt(q); if (c > lc) { lc = c; l = v; } }); vybrano.set(kl, l); return l; };
  const vzyal = []; // бой → его узел; раз выбранный узел за боем остаётся
  // boi: [x, y, размер]…, последний — следующий бой, он ткань тянет, но не светит. svyazi: [x0, y0, x1, y1, сила]…
  E.zagruz = (boi, svyazi, srazu) => { const t0 = performance.now(), n = boi.length, zan = new Set(vzyal.slice(0, n)), T = K.tyaga; vzyal.length = Math.min(vzyal.length, n);
    // Узел берём, только если ткань от этого не рвётся: соседние бои тянут её похоже
    const tyanut = vzyal.map((j, i) => j == null ? null : [boi[i][0], boi[i][1], uzly[j][0] - boi[i][0], uzly[j][1] - boi[i][1]]);
    for (let i = vzyal.length; i < n; i++) { let l = null, lc = 9; uzly.forEach((q, j) => { const dx = q[0] - boi[i][0], dy = q[1] - boi[i][1], d = Math.hypot(dx, dy); if (d > T.dal || zan.has(j)) return; const c = d - T.ves * Math.log(q[2]); if (c >= lc) return; for (const k of tyanut) if (k) { const r = Math.hypot(k[0] - boi[i][0], k[1] - boi[i][1]); if (r < T.shir * 3 && Math.hypot(k[2] - dx, k[3] - dy) > T.krut * r) return; } lc = c; l = j; }); vzyal.push(l); if (l != null) zan.add(l); tyanut.push(l == null ? null : [boi[i][0], boi[i][1], uzly[l][0] - boi[i][0], uzly[l][1] - boi[i][1]]); }
    const O = []; boi.forEach((b, i) => { if (vzyal[i] != null) O.push([b[0], b[1], uzly[vzyal[i]][0] - b[0], uzly[vzyal[i]][1] - b[1]]); }); const m = O.length, s2 = 2 * T.shir * T.shir, A = O.map((a, i) => O.map((b, j) => Math.exp(-((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) / s2) + (i === j ? T.myagko : 0))), B = O.map(a => [a[2], a[3]]); reshit(A, B, m);
    const D = sdvigi = new Float32Array(NX * NY * 4), hx = bw / NX, hy = bh / NY; let mx = 0, sk = 9; for (let q = 2; q < D.length; q += 4) D[q] = 1;
    // Каждый бой и каждая дорога трогают только клеточки рядом с собой
    const ryadom = (x0, y0, x1, y1, R, f) => { const a = Math.max(0, Math.floor((Math.min(x0, x1) - R - bx) / hx)), b = Math.min(NX - 1, Math.ceil((Math.max(x0, x1) + R - bx) / hx)), c = Math.max(0, Math.floor((Math.min(y0, y1) - R - by) / hy)), d = Math.min(NY - 1, Math.ceil((Math.max(y0, y1) + R - by) / hy)); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) f((j * NX + i) * 4, bx + (i + 0.5) * hx, by + (j + 0.5) * hy); };
    O.forEach((o, k) => ryadom(o[0], o[1], o[0], o[1], T.shir * 3.6, (q, x, y) => { const f = Math.exp(-((x - o[0]) ** 2 + (y - o[1]) ** 2) / s2); D[q] += f * B[k][0]; D[q + 1] += f * B[k][1]; }));
    for (const b of boi.slice(0, -1)) { const R = K.svet.kletka[0] + K.svet.kletka[1] * b[2], Y = K.svet.yadro * (0.5 + b[2]); ryadom(b[0], b[1], b[0], b[1], R * 3.4, (q, x, y) => { const e = (x - b[0]) ** 2 + (y - b[1]) ** 2; D[q + 2] *= (1 - K.svet.sila * Math.exp(-e / R / R)) * (1 - K.svet.hvost * Math.exp(-e / R / R / 4)); D[q + 3] = Math.max(D[q + 3], Math.exp(-e / Y / Y) * (0.35 + 0.65 * b[2])); }); }
    for (const [x0, y0, x1, y1, w] of svyazi) { const ax = x1 - x0, ay = y1 - y0, l2 = ax * ax + ay * ay, R = K.svet.put; ryadom(x0, y0, x1, y1, R * 2.4, (q, x, y) => { const h = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / l2)), f = Math.exp(-((x - x0 - ax * h) ** 2 + (y - y0 - ay * h) ** 2) / R / R); D[q + 2] *= 1 - f * K.svet.sila * 0.8; D[q + 3] = Math.max(D[q + 3], f * f * f * w * 0.4); }); }
    for (let j = 0, q = 0; j < NY; j++) for (let i = 0; i < NX; i++, q += 4) { D[q + 2] = 1 - D[q + 2]; const dx = D[q], dy = D[q + 1]; mx = Math.max(mx, Math.hypot(dx, dy)); if (i && j) { const a = q - 4, b = q - NX * 4; sk = Math.min(sk, (1 + (dx - D[a]) / hx) * (1 + (dy - D[b + 1]) / hy) - (dy - D[a + 1]) / hx * (dx - D[b]) / hy); } }
    uchastki(boi.slice(0, -1)); pt.reverse(); g.activeTexture(g.TEXTURE0 + 7); g.bindTexture(g.TEXTURE_2D, pt[1]); for (const t of srazu || !est ? pt : [pt[1]]) { g.bindTexture(g.TEXTURE_2D, t); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, NX, NY, g.RGBA, g.FLOAT, D); } smes = srazu || !est ? 1 : 0; est = true; klyuch = ''; put = null; puti = []; Object.assign(E, { sdvig: mx, skladka: sk, ms: performance.now() - t0, svoih: O.length }); };
  // Снимок — холст, на который ткань рисуется целиком. zapas — для нынешней камеры, puti — готовые снимки по дороге от всей сети до дома.
  const holst = () => { const t = g.createTexture(), f = g.createFramebuffer(); g.activeTexture(g.TEXTURE0 + 7); g.bindTexture(g.TEXTURE_2D, t); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); return { t, f, w: 0, h: 0 }; };
  const pod = (o, w, h) => { if (o.w === w && o.h === h) return; o.w = w; o.h = h; g.activeTexture(g.TEXTURE0 + 7); g.bindTexture(g.TEXTURE_2D, o.t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.bindFramebuffer(g.FRAMEBUFFER, o.f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, o.t, 0); g.bindFramebuffer(g.FRAMEBUFFER, null); };
  const zapas = holst(), sklad = []; let put = null, puti = [], pokoj = 0;
  E.razmer = (w, h, d) => { W = Math.round(w * d); H = Math.round(h * d); cv.width = W; cv.height = H; klyuch = ''; put = null; puti = []; };
  // Нарисовать ткань на холст o для камеры k; mel — во сколько раз мельче экрана
  const tkan = (o, k, para, nomer, per, okno, sily, polno, mel) => {
    pod(o, Math.round(W * mel), Math.round(H * mel)); o.k = k; o.mel = mel; E.schitano++; g.viewport(0, 0, o.w, o.h); g.useProgram(P); g.bindFramebuffer(g.FRAMEBUFFER, o.f);
    const v = vybor(para, nomer), nd = v % K.dom.length, q = K.dom[nd], ot = v >= K.dom.length ? -1 : 1, C = K.cvet; [tD, tB[nd], pt[0], pt[1], kt].forEach((x, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, x); }); ['dal', 'dom', 'p0', 'p1', 'kr'].forEach((n, i) => g.uniform1i(U(n), i));
    g.uniform4f(U('cam'), k.x, k.y, k.mas * mel, k.krug); g.uniform4f(U('ek'), W * mel, H * mel, k.cx * mel, k.cy * mel); g.uniform4f(U('fr'), ug, sd[0], sd[1], S); g.uniform1f(U('flip'), fl); g.uniform4f(U('box'), bx, by, bw, bh); g.uniform4f(U('ug'), 0, ot, ton, C.yadro); g.uniform4f(U('ya'), ...para[0], mix(C.ya, polno), sily[0]); g.uniform4f(U('vr'), ...para[1], mix(C.vrag, polno), sily[1]); g.uniform4f(U('cv'), C.sila, C.nol, C.razmah, 0); g.uniform2fv(U('nk[0]'), [...q.ya, ...q.vrag]);
    g.uniform1f(U('mx'), smes * smes * (3 - 2 * smes)); g.uniform1f(U('per'), per); g.uniform1f(U('okno'), okno); g.uniform1f(U('zhil'), C.zhil * (1 - okno));
    const L = n => Math.max(0, Math.log2(n / k.mas / mel) - 0.35), rs = Math.hypot(para[1][0] - para[0][0], para[1][1] - para[0][1]), nt = (q.ya[1] - q.vrag[1]) * razD[nd], kp = k.mas * S / kd.width; /* точек экрана на точку картины */ g.uniform3f(U('lod'), L(kd.width / S), L(kd.width * 3.3 / S), L(nt / rs)); g.uniform1f(U('melko'), C.melko * Math.min(1, Math.max(0, (kp - 0.55) / 0.6))); g.uniform1f(U('krup'), Math.max(1, Math.pow(C.vidno * W / (rs * k.mas), 1.6)));
    g.drawArrays(g.TRIANGLES, 0, 3); g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, W, H); };
  // Дорога камеры: f(u) → [k, okno], u = 0 дом, 1 вся сеть. По ней заранее, пока камера стоит, делаются снимки, каждый примерно в K.shag_snimka раз крупнее прошлого.
  E.doroga = f => { put = f; const a = f(1)[0].mas, b = f(0)[0].mas, n = Math.min(6, Math.max(2, Math.ceil(Math.log(b / a) / Math.log(K.shag_snimka)) + 1)); puti = []; for (let i = 0; i < n; i++) { const [k, okno] = f(1 - i / (n - 1)), kraj = !i || i === n - 1; puti.push({ o: sklad[i] ??= holst(), k: kraj ? k : { ...k, mas: k.mas / K.zapas_kraya }, okno, mel: kraj ? 1 : K.mel_snimka, gotov: false }); } };
  // k: x, y, mas (точек холста на единицу), krug, cx, cy; para: [я, следующий бой], nomer — чья ближняя картина, per — насколько близко, sily [я, бой], imp — где импульс. Ответ true — ещё есть что готовить, рисуй дальше.
  E.ris = (k, para, nomer, per, okno, sily, imp, t, dt, polno) => {
    smes = Math.min(1, smes + dt / K.rost_s); const C = K.cvet, celo = smes === 1 && per > 0.999 && sily[0] === 1 && sily[1] === 1, kl = [k.x, k.y, k.mas, k.krug, k.cx, k.cy, nomer, per, okno, ...sily, smes, polno].map(v => v.toFixed(4)).join(), stoit = kl === proshlyj; proshlyj = kl; pokoj = stoit ? pokoj + 1 : 0;
    const odin = (a, b) => Math.abs(a.mas / b.mas - 1) < 1e-3 && Math.hypot(a.x - b.x, a.y - b.y) * a.mas < 0.5 && Math.abs(a.krug - b.krug) < 1e-3 && Math.abs(a.cy - b.cy) < 0.5;
    // Готовим по одному снимку, только в покое: сначала тот, что ближе к нынешней камере
    let zhdet = false; if (celo && put) { const net = puti.filter(p => !p.gotov); zhdet = net.length > 0; if (zhdet && pokoj > 1 && pokoj % 3 === 2) { const p = net.sort((a, b) => Math.abs(Math.log(a.k.mas / k.mas)) - Math.abs(Math.log(b.k.mas / k.mas)))[0]; tkan(p.o, p.k, para, nomer, 1, p.okno, sily, polno, p.mel); p.gotov = true; zhdet = net.length > 1; } }
    // Что показать: снимок мельче нынешнего масштаба и поверх него следующий, крупнее. Едем — ткань не считаем.
    let A = null, B = null, Z = null, dolya = 0; if (celo && put) { for (const p of puti) if (p.gotov && p.k.mas <= k.mas * 1.001) { Z = A; A = p; } if (A) { B = puti.find(p => p.gotov && p.k.mas > k.mas * 1.001); if (B) { const f = Math.log(k.mas / A.k.mas) / Math.log(B.k.mas / A.k.mas); dolya = f < 0.002 ? 0 : Math.min(1, f / 0.55); dolya *= dolya * (3 - 2 * dolya); } } else if (!stoit) A = puti.find(p => p.gotov) || null; }
    const tochno = A && dolya === 0 && odin(A.k, k); let a = A && A.o; const b = B && B.o;
    if (!A || (pokoj > 6 && !tochno)) { a = zapas; Z = null; dolya = 0; const chetko = klyuch === kl; if (!chetko || (zapas.mel < 1 && pokoj > 1)) { if (!stoit) { sr += (dt - sr) * 0.15; if (sr > 0.021) hod = Math.max(K.dvizhenie[1], hod - 0.02); } else sr = 0.0166; /* растёт новая клетка, а кадр не успевает — холст ткани сам мельчает */ klyuch = kl; tkan(zapas, k, para, nomer, per, okno, sily, polno, stoit ? 1 : hod); } }
    const sn = o => { const r = o.k.mas / k.mas * o.mel, d = o.k.krug - k.krug, [x, y] = ekr([k.x, k.y], o.k); return [Math.cos(d) * r, Math.sin(d) * r, (x + o.k.cx) * o.mel, (y + H - o.k.cy) * o.mel]; }, pd = Math.hypot(para[1][0] - para[0][0], para[1][1] - para[0][1]) * k.mas;
    g.useProgram(P2); const z = Z ? Z.o : a; g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, z.t); g.uniform1i(U2('dalshe'), 2); g.uniform1f(U2('est0'), Z ? 1 : 0); g.uniform4f(U2('s0'), ...sn(z)); g.uniform2f(U2('r0'), z.w, z.h); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, (b || a).t); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, a.t); g.uniform1i(U2('gotovo'), 0); g.uniform1i(U2('blizhe'), 1); g.uniform1f(U2('dolya'), dolya); g.uniform4f(U2('s1'), ...sn(a)); g.uniform4f(U2('s2'), ...sn(b || a)); g.uniform4f(U2('rz'), a.w, a.h, (b || a).w, (b || a).h);
    g.uniform4f(U2('cam'), k.x, k.y, k.mas, k.krug); g.uniform4f(U2('ek'), W, H, k.cx, k.cy); g.uniform4f(U2('ya'), ...ekr(para[0], k), 0, sily[0]); g.uniform4f(U2('vr'), ...ekr(para[1], k), 0, sily[1]); g.uniform1f(U2('t'), t); g.uniform1f(U2('imp'), imp); g.uniform1f(U2('zar'), 0.6 - 0.42 * okno); g.uniform1f(U2('yadro'), C.yadro * Math.min(1, Math.pow(pd / W / 0.62, 1.4))); g.drawArrays(g.TRIANGLES, 0, SX * SY * 6);
    E.snimkov = puti.filter(p => p.gotov).length; E.vsego = puti.length; return zhdet || smes < 1; };
  E.gl = g; return E;
}
