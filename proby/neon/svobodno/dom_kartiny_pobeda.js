// dom_kartiny_pobeda.js — победа для сети из картин: по взятому бою идёт волна, красная клетка на том же рисунке становится моей, потом камера сама поднимается,
// показывает обе пары и садится у новой. Ткань рисуется в снимки, пока камера ещё стоит, по одному за кадр; дальше кадр только складывает готовое.
export const F3 = `#version 300 es
precision highp float;out vec4 o;uniform sampler2D dalshe,gotovo,blizhe;uniform vec4 fr,ves;uniform vec3 vz;in vec4 uv;in vec2 u0;in vec3 sv;in vec2 yr;
// ves: вся сеть, нижний снимок, верхний, мягкость края верхнего; fr: место волны на холсте, радиус, ширина (0 — волны нет); vz: клетка меняет цвет на месте — радиус, доля, и запас за краем снимка (пока камера стоит ровно)
float kraj(vec2 a){a=min(a,1.-a);return clamp((min(a.x,a.y)+vz.z)*60.,0.,1.);}
void main(){vec4 c=vec4(.004,.004,.012,0.);float a=ves.x*kraj(u0),b=ves.y*kraj(uv.xy),d=ves.z*mix(kraj(uv.zw),smoothstep(1.,.3,length(uv.zw-.5)*2.),ves.w),gr=0.;
if(fr.w>0.){vec2 z=gl_FragCoord.xy-fr.xy;float g=atan(z.y,z.x),q=length(z)*(1.+.11*sin(g*5.+1.)+.07*sin(g*13.)+.04*sin(g*29.));d*=max(smoothstep(fr.z,fr.z-fr.w,q),vz.y*smoothstep(vz.x,vz.x*.35,length(z)));q=(q-fr.z+fr.w*.6)/(fr.w*.6);gr=exp(-q*q)*step(1.,fr.z);}
if(a>0.&&b<1.)c=mix(c,textureLod(dalshe,u0,0.),a);if(b>0.&&d<1.)c=mix(c,textureLod(gotovo,uv.xy,0.),b);if(d>0.)c=mix(c,textureLod(blizhe,uv.zw,0.),d);
o=vec4(c.rgb*(yr.x+yr.y*c.a+gr*(.3+.7*c.a))+sv+(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.,1.);}`;
// Склейка: на снимок новой сети кладём прежнюю мою клетку. Она остаётся на месте всю волну и гаснет только вместе с отъездом камеры. kr: место, радиус, высота холста
export const F4 = `#version 300 es
precision highp float;out vec4 o;uniform sampler2D novoe,staroe;uniform vec3 kr;
void main(){ivec2 p=ivec2(gl_FragCoord.xy);o=mix(texelFetch(novoe,p,0),texelFetch(staroe,p,0),smoothstep(kr.z,kr.z*.4,length(gl_FragCoord.xy-kr.xy)));}`;
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, gl = t => (t = lim(t), t * t * (3 - 2 * t)), raz = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
// Путь ван Вейка: камера поднимается ровно настолько, чтобы увидеть оба места. W, H — холст, r — крутизна подъёма
export const perelet = (A, B, W, H, r) => { const sered = k => { const x = W / 2 - k.cx, y = k.cy - H / 2, c = Math.cos(k.krug), s = Math.sin(k.krug); return { x: k.x + (c * x + s * y) / k.mas, y: k.y + (c * y - s * x) / k.mas, mas: k.mas, krug: k.krug }; };
  const a = sered(A), b = sered(B), r2 = r * r, w0 = W / a.mas, w1 = W / b.mas, d = Math.max(1e-4, Math.hypot(b.x - a.x, b.y - a.y)), f = (w, z) => { const v = (w1 * w1 - w0 * w0 + z * r2 * r2 * d * d) / (2 * w * r2 * d); return Math.log(Math.sqrt(v * v + 1) - v); }, r0 = f(w0, 1), dlina = (f(w1, -1) - r0) / r, dk = raz(b.krug, a.krug);
  return { dlina, k: q => { if (q <= 0) return A; if (q >= 1) return B; const s = r * q * dlina + r0, h = lim(w0 / r2 * (Math.cosh(r0) * Math.tanh(s) - Math.sinh(r0)) / d); return { x: mix(a.x, b.x, h), y: mix(a.y, b.y, h), mas: a.mas * Math.cosh(s) / Math.cosh(r0), krug: a.krug + dk * gl(q), cx: W / 2, cy: H / 2 }; } }; };
// V — виду нужны: razm() → [W, H], holst, ubrat, tkan, skleit, kadr, sest (см. kartiny.js)
export function sozdatPobedu(K, V) {
  let P = null; const N = K.pobeda;
  // o: k — камера сейчас, okno, bylo и stalo — {para, nomer, polno} прежней и новой пары, put и u — дорога новой камеры, как в doroga, и отъезд. rost() ставит в вид новую сеть
  const nachat = (o, rost) => { const [W, H] = V.razm(), snim = (k, okno, p, vzyat = 0) => ({ k, okno, p, vzyat, o: null }), pech = s => { s.o = V.holst(); V.tkan(s.o, s.k, s.p.para, s.p.nomer, 1, s.okno, [1, 1], s.p.polno, 1, s.vzyat); }, staryj = snim(o.k, o.okno, o.bylo); pech(staryj); rost();
    const dom = o.put(0)[0], [vsya, oknoV] = o.put(1), [kuda, oknoK] = o.put(o.u), put = perelet(o.k, kuda, W, H, N.krutizna), mesto = o.bylo.para[1], ryadom = Math.hypot(mesto[0] - o.stalo.para[0][0], mesto[1] - o.stalo.para[0][1]) < 1e-3;
    const okno = k => gl(1 - lim(Math.log(dom.mas / k.mas) / Math.log(dom.mas / vsya.mas)) * K.kamera.perehod), n = Math.round(lim(put.dlina / N.shag, 2, N.snimkov)), L = [];
    // Первую половину пути на снимках прежняя пара (вторая клетка уже моя), дальше новая. Если новая пара начинается с взятой клетки, она видна сразу
    for (let i = 0; i < n; i++) { const k = put.k(i / n), novaya = ryadom || i / n >= 0.5; L.push(snim(i ? { ...k, mas: k.mas / K.zapas_kraya } : k, i ? okno(k) : o.okno, novaya ? o.stalo : o.bylo, novaya ? 0 : 1)); }
    L.push(snim(kuda, oknoK, o.stalo)); P = { o, put, L, vsya: snim(vsya, oknoV, o.stalo), staryj, pech, mesto, ryadom, t: -1, sek: lim(put.dlina * N.sek[2], N.sek[0], N.sek[1]), kuda, oknoK }; };
  // Время ведёт сам вид, а если дать upr = {imp, vzyat, volna, pereezd}, — тот, кто зовёт. imp — где свет на дороге к бою (меньше нуля — нет), дальше доли 0…1:
  // vzyat — красная клетка на месте становится моей, volna — от неё просыпается ткань, pereezd — камера едет к новой паре. Переезд начинать, когда volna дошла до 1. Пока ответ не gotovo, всё стоит на нуле: снимки ещё пекутся.
  // Кадр победы → {k, q, gotovo}: камера для подписей и касаний и доля перелёта 0…1. После q = 1 рисует обычный ris: снимок у новой пары уже готов
  const kadr = (t, dt, upr) => { const net = [...P.L, P.vsya].find(s => !s.o); if (net) { P.pech(net); if (net === P.L[0] && P.ryadom) { const k = net.k, [ya, vr] = P.o.bylo.para, [, H] = V.razm(), x = (ya[0] - k.x) * k.mas, y = (ya[1] - k.y) * k.mas, c = Math.cos(k.krug), z = Math.sin(k.krug), n = net.o; net.o = V.skleit(n, P.staryj.o, [k.cx + c * x - z * y, H - k.cy + z * x + c * y, Math.hypot(vr[0] - ya[0], vr[1] - ya[1]) * k.mas * N.pamyat]); V.ubrat(n); } } else P.t = P.t < 0 ? 0 : P.t + dt;
    const v = Math.max(0, P.t), gotovo = !net, vz = !gotovo ? 0 : upr ? lim(upr.vzyat || 0) : gl(v / N.vzyat_sek), nv = N.vzyat_sek * 0.6, vo = !gotovo ? 0 : upr ? lim(upr.volna || 0) : lim((v - nv) / N.volna_sek), q = !gotovo ? 0 : upr ? lim(upr.pereezd || 0) : gl((v - nv - N.volna_sek) / P.sek), k = P.put.k(q), g = P.L, m = P.L.length - 1, b = P.vsya; let s, ves, fr = [0, 0, 0, 0];
    if (!q) { const [W, H] = V.razm(), x = (P.mesto[0] - k.x) * k.mas, y = (P.mesto[1] - k.y) * k.mas, c = Math.cos(k.krug), z = Math.sin(k.krug), R = Math.hypot(W, H) * N.volna; s = [P.staryj, P.staryj, net ? P.staryj : g[0]]; ves = [0, 1, vo + vz > 0 ? 1 : 0, 0]; fr = [k.cx + c * x - z * y, H - k.cy + z * x + c * y, vo ? R * (0.03 + gl(vo)) : 0, R * 0.09]; }
    else { const x = Math.min(0.9999, q) * m, i = Math.floor(x), f = x - i, p = gl(f * 1.2), A = g[i], B = g[i + 1]; [s, ves] = A.k.mas > B.k.mas ? [[b, B, A], [1, 1, 1 - p, gl(f * 6)]] : [[b, A, B], [1, 1, p, 1 - gl(f * 5 - 4)]]; } /* широкий снимок снизу, чёткий сверху с мягким круглым краем: рамки не видно */
    const novaya = q > 0.5, para = novaya ? P.o.stalo.para : P.o.bylo.para, da = gl(q * 4 - 3), yark = q ? [da, da] : [1 - gl(vo * 3 - 1), 1 - vz], okno = q ? P.oknoK : P.o.okno; V.kadr(s.map(e => e.o), k, para, okno, yark, q || !upr ? -1 : upr.imp ?? -1, t, ves, fr, [Math.hypot(P.o.bylo.para[1][0] - P.o.bylo.para[0][0], P.o.bylo.para[1][1] - P.o.bylo.para[0][1]) * k.mas * 0.62, vz, q ? 0 : 0.02]);
    if (q >= 1) { const d = P.L.pop(); [...P.L, P.vsya, P.staryj].forEach(e => V.ubrat(e.o)); V.sest(d.o, d.k, d.p, d.okno); P = null; } return { k, q, gotovo }; };
  return { nachat, kadr, idet: () => !!P, brosit: () => { if (P) [...P.L, P.vsya, P.staryj].forEach(e => e.o && V.ubrat(e.o)); P = null; } };
}
