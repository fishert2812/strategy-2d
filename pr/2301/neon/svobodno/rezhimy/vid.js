// Экран режимов: фон, планеты и свет (искры, лучи, кольца). Правил здесь нет. Три вызова рисования на кадр: фон, планеты, свет.
import * as THREE from '../../../zaplyv/three.module.min.js';
import { sozdatTkanRezhima } from './tkan_rezhima.js?b=6b140bb';

export const CVET = [[0.56, 0.54, 0.74], [0.1, 0.89, 1.0], [1.0, 0.24, 0.5]];
const SHUM = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float shum(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return shum(p)*.55+shum(p*2.1+7.)*.3+shum(p*4.3+3.)*.15;}`;
const FON = `precision highp float;varying vec2 u;uniform vec2 razm;${SHUM}
void main(){vec2 p=(u-.5)*razm;float w=fbm(p*.16+fbm(p*.22)*1.8),v=fbm(p*.42+9.+w);
vec3 c=vec3(.022,.024,.075);c+=vec3(.03,.24,.34)*smoothstep(.05,-.62,u.y-.5)*(.3+w)*.8;c+=vec3(.36,.05,.18)*smoothstep(-.05,.62,u.y-.5)*(.3+w)*.8;c+=vec3(.12,.09,.3)*pow(v,3.)*1.3;
vec2 g=floor(p*2.6),f=fract(p*2.6)-.5;float z=h21(g);if(z>.86){vec2 q=f-(vec2(h21(g+3.),h21(g+9.))-.5)*.7;c+=vec3(.8,.85,1.)*exp(-dot(q,q)*mix(260.,900.,h21(g+1.)))*(z-.8)*4.;}
gl_FragColor=vec4(c,1.);}`;
// Планета: живой край, поверхность с рельефом, свет сверху слева. klyuv вытягивает тело в сторону взгляда: форма сама показывает, куда она смотрит.
const PLAN_V = `attribute vec4 a,b,c;attribute vec4 d;varying vec2 p;varying float son;varying vec4 B,C,D;void main(){p=position.xy*4.4;son=a.w;B=b;C=c;D=d;gl_Position=projectionMatrix*viewMatrix*vec4(a.xy+position.xy*4.4*a.z,0.,1.);}`;
const PLAN_F = `precision highp float;varying vec2 p;varying float son;varying vec4 B,C,D;uniform float t,zh;uniform sampler2D kraj;${SHUM}
vec3 cv(float v){return v<.5?vec3(.56,.54,.74):v<1.5?vec3(.1,.89,1.):vec3(1.,.24,.5);}
void main(){float vz=B.x,kl=B.y,ug=B.z,ud=B.w,tip=C.x,se=C.y,en=C.z,zal=C.w,r=length(p),q=atan(p.y,p.x),dq=atan(sin(q-ug),cos(q-ug));
float vs=D.w<0.?0.:fract(D.w+1e-4),kr=1.+.018*sin(q*3.+t*zh*1.1+se)+.014*sin(q*5.-t*zh*1.7+se*2.)+ud*.05*sin(q*7.+t*30.)+kl*.62*exp(-pow(abs(dq)/.3,1.5))+(D.w<0.?0.:texture2D(kraj,vec2(q/6.28319+.5/48.,(floor(D.w+1e-4)+.5)/48.)).r-.50196),e=r/kr;
float f=.5;if(e<1.||zal<1.){float s=sin(se+t*.07),k=cos(se+t*.07);vec2 w=mat2(k,-s,s,k)*p;f=fbm(w*1.7+se*3.+fbm(w*2.+t*.05)*1.1);} // узор считаем только там, где есть тело планеты: за краем он не виден, а стоил больше половины кадра

float gr=smoothstep(-.12,.12,zal*3.2-1.6-dot(p,vec2(cos(D.x),sin(D.x)))+(f-.5)*.7);vec3 kol=mix(cv(D.y),cv(vz),gr);
float in_=smoothstep(1.,.965,e),nz=sqrt(max(0.,1.-min(e,1.)*min(e,1.))),sv=max(0.,dot(vec3(p/kr,nz),normalize(vec3(-.5,.65,.6))));
vec3 m=kol*(.09+.95*f*f)+vec3(.02,.02,.06);m*=.45+1.05*sv;m*=mix(.55,1.,smoothstep(.15,.75,e));m+=kol*pow(e,7.)*(.75+.5*en);m+=mix(kol,vec3(1.),.75)*smoothstep(.9,.98,e)*.55;m+=kol*.35*en*(1.-e)*(.6+.4*sin(t*2.6+se));
if(kl>0.)m+=mix(kol,vec3(1.),.6)*smoothstep(1.02,1.45,r)*(1.1+D.z);
if(tip>1.5){vec3 og=vec3(1.,.72,.36);if(D.w>=0.)kol=mix(og,mix(D.y<.5?og:cv(D.y),vz<.5?og:cv(vz),gr),smoothstep(.3,.8,e));/* хозяин красит край Звезды от места удара, ядро остаётся огнём */else if(vz<.5)kol=og;float y=0.;if(e<1.){vec2 n=p/(r+.35);float a=fract(t*.12),b=fract(a+.5);y=mix(fbm(p*2.6-n*a*1.6+3.),fbm(p*2.6-n*b*1.6+11.),abs(a*2.-1.));}float zh=pow(clamp(y*1.5-.25,0.,1.),1.4);m=mix(kol*vec3(.55,.22,.1),kol,zh)*(.75+.7*en)+mix(kol,vec3(1.,.97,.88),.6)*zh*zh*(.35+.6*en)+kol*pow(e,5.)*.8+vec3(1.,.96,.88)*pow(max(0.,1.-e*1.15),2.)*(.12+1.2*en);}
m+=vec3(1.)*min(ud,1.)*.7;if(vs>0.)m=m*(1.+1.8*vs)+mix(kol,vec3(1.),vs*.8)*vs*(.2+.75*e*e);float ar=max(0.,e-1.);vec3 o=kol*exp(-ar*5.5)*(.34+.3*en+ud*.6+D.z*.45+vs*.7)*step(.96,e);
if(tip>.5&&tip<1.5){float g=abs(r-1.34);o+=kol*(exp(-g*g*900.)*.75+exp(-g*9.)*.12);}
o*=smoothstep(2.2,1.7,r);vec3 z=m*in_+o*(1.-in_);z=mix(z,vec3(dot(z,vec3(.3,.5,.2)))*(kol*.6+.4),son*.2)*(1.-.32*son);gl_FragColor=vec4(z,in_*.97);}`;
// Свет: 0 искра и луч, 1 кольцо, 2 мягкое пятно.
const SVET_V = `attribute vec4 a,b;attribute vec3 c;varying vec2 p;varying vec4 B;varying vec3 K;void main(){p=position.xy*2.;B=b;K=c;vec2 q=position.xy*b.xy;float s=sin(a.z),k=cos(a.z);gl_Position=projectionMatrix*viewMatrix*vec4(a.xy+vec2(q.x*k-q.y*s,q.x*s+q.y*k),0.,1.);}`;
const SVET_F = `precision mediump float;varying vec2 p;varying vec4 B;varying vec3 K;void main(){float y=B.w,v;vec3 k=K;
if(y<.5){float x=p.x*.5+.5,h=mix(.25,1.,x),g=p.y/h;v=exp(-g*g*5.)*smoothstep(0.,.75,x)*smoothstep(1.,.86,x);k=mix(K,vec3(1.),v*v*.5);}
else if(y<1.5){float r=length(p),g=(r-.86)*B.x*(r<.86?2.6:6.5);v=exp(-g*g)*smoothstep(1.,.96,r);}
else if(y<2.5){float r=length(p);v=pow(max(0.,1.-r),2.2);}
else{float g=p.y,x=p.x*.5+.5;v=exp(-g*g*6.)*pow(1.-x,1.3)*smoothstep(0.,.04,x);k=mix(K,vec3(1.),v*.4);}
gl_FragColor=vec4(k*v*B.z,0.);}`;

// hoz — режим гостя (vid_broska.js): рисовальщик, сцена и камера чужие (основной бой), кадр рисует хозяин. hoz: { renderer, scene, kam, poryadok: [фон, планеты, свет], razmer() → { W, H, m }, naEkran, vPole }
export function sozdat(koren, P, chetkost = 1.5, hoz = null) {
  const r = hoz ? hoz.renderer : new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!hoz) { r.autoClear = true; koren.prepend(r.domElement); }
  const kam = hoz ? hoz.kam : new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10), sc = hoz ? hoz.scene : new THREE.Scene(), kv = new THREE.PlaneGeometry(1, 1), vr = { value: 0 }, krai = { value: new THREE.DataTexture(new Uint8Array(48 * 48).fill(128), 48, 48, THREE.RedFormat) }; /* край упругих планет (sochno_igr.js): строка — планета, 48 точек по кругу, 128 — ровно, 255 — полрадиуса наружу */
  krai.value.wrapS = THREE.RepeatWrapping; krai.value.magFilter = krai.value.minFilter = THREE.LinearFilter; krai.value.needsUpdate = true;
  const inst = (n, atr, vs, fs, mesh) => { const g = new THREE.InstancedBufferGeometry(); g.index = kv.index; g.setAttribute('position', kv.attributes.position); const A = {}; for (const [k, s] of Object.entries(atr)) { A[k] = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s); A[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, A[k]); }
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: { t: vr, kraj: krai, zh: { value: hoz && hoz.kraj_zhiv != null ? hoz.kraj_zhiv : 1 } /* доля движения неровного края: в основном бою край стоит (покой поля), в «Броске» живёт */ }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })); m.frustumCulled = false; m.renderOrder = hoz ? hoz.poryadok[mesh] : mesh; sc.add(m); return { g, A, n, m }; };
  const pl = inst(48, { a: 4, b: 4, c: 4, d: 4 }, PLAN_V, PLAN_F, 1), sv = inst(1600, { a: 4, b: 4, c: 3 }, SVET_V, SVET_F, 2);
  const cel = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), fonM = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy*2.,0.,1.);}', fragmentShader: FON, uniforms: { razm: { value: new THREE.Vector2(9, 19) } }, depthTest: false, depthWrite: false });
  const kop = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 u;uniform vec2 sd;void main(){u=uv+sd;gl_Position=vec4(position.xy*2.,0.,1.);}', fragmentShader: 'precision mediump float;varying vec2 u;uniform sampler2D k;uniform float v;void main(){gl_FragColor=vec4(texture2D(k,u).rgb*(1.+v),1.);}', uniforms: { k: { value: cel.texture }, sd: { value: new THREE.Vector2() }, v: { value: 0 } }, depthTest: false, depthWrite: false });
  const fon = new THREE.Mesh(kv, kop); fon.frustumCulled = false; fon.renderOrder = hoz ? hoz.poryadok[0] : 0; if (hoz) fon.name = 'vb'; sc.add(fon);
  const V = { chastichki: [], kolca: [], luchi: [], tryas: 0, vsp: 0, sdvig: [0, 0], W: 1, H: 1, m: 1, n: 0, el: r.domElement, pole_shir: P.shir, pole_vys: P.vys }, tkan = sozdatTkanRezhima(); let tkT = null, pole = null, poyav = 1, yarko = 0, tkS = 0; // tkT — фон из картины сети, yarko — насколько он проступил; прежний фон (cel) виден, только если ткань не посчиталась
  V.razmer = () => { const hq = hoz && hoz.razmer(), W = hq ? hq.W : koren.clientWidth || innerWidth, H = hq ? hq.H : koren.clientHeight || innerHeight; if (!W || !H) return; V.W = W; V.H = H; const vys = hq ? H / hq.m : Math.max(P.shir * H / W, P.vys + 1.2); V.m = H / vys; if (!hoz) { r.setPixelRatio(Math.min(chetkost, devicePixelRatio || 1)); r.setSize(W, H, false); kam.top = vys / 2; kam.bottom = -vys / 2; kam.right = vys * W / H / 2; kam.left = -kam.right; kam.updateProjectionMatrix(); }
    cel.setSize(Math.ceil(W), Math.ceil(H)); fonM.uniforms.razm.value.set(vys * W / H, vys); const s = new THREE.Scene(), q = new THREE.Mesh(kv, fonM); q.frustumCulled = false; s.add(q); r.setRenderTarget(cel); r.render(s, kam); r.setRenderTarget(null); if (pole) { if (tkT) { tkT.dispose(); tkT = null; kop.uniforms.k.value = cel.texture; } sotkat(); } }; /* экран повернули: картина прежней формы не годится, её стены легли бы полосами посреди поля */
  const sotkat = () => { const e = d => { const q = V.naEkran(d.x, d.y); return [q.x / V.W, q.y / V.W, d.R * V.m / V.W]; }, z = pole.pl.find(d => d.tip === 2); tkan.zovi({ k: pole.k, doma: pole.pl.map(e), zvezda: z ? e(z) : [0.5, V.H / V.W / 2], steny: [-1, 1].map(s => V.naEkran(s * P.shir / 2, 0).x / V.W), v: V.H / V.W }, (holst, s) => { if (tkT) tkT.dispose(); tkT = new THREE.CanvasTexture(holst); tkT.generateMipmaps = false; tkT.minFilter = THREE.LinearFilter; kop.uniforms.k.value = tkT; poyav = s; if (!yarko) tkS = performance.now(); if (V.gotov) V.gotov(); }, () => { kop.uniforms.k.value = cel.texture; tkT = null; poyav = 1; tkS = 0; pole.staryj = true; }); };
  // Новое поле: k — игра, pl — планеты экрана. Фон темнеет и проступает заново: сеть сходится к новому полю
  V.pole = (k, pl) => { pole = { k, pl }; yarko = 0; if (tkT) tkT.dispose(); tkT = null; sotkat(); };
  V.vPole = hoz ? hoz.vPole : (x, y) => ({ x: (x - V.W / 2) / V.m, y: (V.H / 2 - y) / V.m }); V.naEkran = hoz ? hoz.naEkran : (x, y) => ({ x: V.W / 2 + x * V.m, y: V.H / 2 - y * V.m });
  // Свет кадра: положить одно пятно. yarch больше 1 — почти белое.
  V.svet = (x, y, ug, dl, sh, k, yarch, tip = 0) => { const i = V.n; if (i >= sv.n) return; V.n++; sv.A.a.setXYZW(i, x, y, ug, 0); sv.A.b.setXYZW(i, dl, sh, yarch, tip); sv.A.c.setXYZ(i, k[0], k[1], k[2]); };
  V.luch = (x, y, x2, y2, sh, k, yarch) => V.svet((x + x2) / 2, (y + y2) / 2, Math.atan2(y2 - y, x2 - x), Math.hypot(x2 - x, y2 - y), sh, k, yarch, 3);
  V.kolco = (x, y, r0, r1, zhizn, vlad, yarch = 1) => V.kolca.push({ x, y, r0, r1, t: 0, z: zhizn, k: CVET[vlad], yarch });
  V.bryzgi = (x, y, n, sk, vlad, ug = null, razl = 0.7) => { for (let i = 0; i < n && V.chastichki.length < 420; i++) { const a = ug == null ? Math.random() * 6.283 : ug + (Math.random() - 0.5) * 2 * razl, s = sk * (0.3 + Math.random()); V.chastichki.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, z: 0.25 + Math.random() * 0.4, k: CVET[vlad] }); } };
  V.kadr = (dt, planety) => { vr.value = (vr.value + dt) % 1000;
    for (const c of V.chastichki) { c.t += dt; c.x += c.vx * dt; c.y += c.vy * dt; const z = Math.exp(-dt * 3.2); c.vx *= z; c.vy *= z; const o = 1 - c.t / c.z; if (o > 0) V.svet(c.x, c.y, Math.atan2(c.vy, c.vx), 0.12 + Math.hypot(c.vx, c.vy) * 0.05, 0.13, c.k, o * 1.3); } V.chastichki = V.chastichki.filter(c => c.t < c.z);
    for (const c of V.kolca) { c.t += dt; const o = Math.min(1, c.t / c.z), q = 1 - Math.pow(1 - o, 3), R = (c.r0 + (c.r1 - c.r0) * q) * 2.32; V.svet(c.x, c.y, 0, R, R, c.k, (1 - o) * c.yarch, 1); } V.kolca = V.kolca.filter(c => c.t < c.z);
    planety.forEach((d, i) => { pl.A.a.setXYZW(i, d.x, d.y, d.R, Math.max(d.son || 0, d.tma || 0)); pl.A.b.setXYZW(i, d.vlad, d.klyuv || 0, d.a || 0, d.ud || 0); pl.A.c.setXYZW(i, d.tip, d.seed, d.en, d.zal); pl.A.d.setXYZW(i, d.zug || 0, d.byl, d.svetit || 0, d.kraj ? i + Math.min(0.98, d.vsp || 0) : -1); /* целая часть — строка края, дробная — вспышка */ if (d.kraj) { const m = krai.value.image.data; for (let j = 0; j < 48; j++) m[i * 48 + j] = Math.max(0, Math.min(255, 128 + d.kraj[j] * 255)); krai.value.needsUpdate = true; } });
    pl.g.instanceCount = planety.length; sv.g.instanceCount = V.n; for (const o of [pl, sv]) for (const k in o.A) o.A[k].needsUpdate = true;
    V.tryas = Math.max(0, V.tryas - dt * 1.6); V.vsp = Math.max(0, V.vsp - dt * 2.2); const s = V.tryas * V.tryas * 0.35, tx = Math.sin(vr.value * 71) * s + (V.kik ? V.kik[0] : 0), ty = Math.cos(vr.value * 83) * s + (V.kik ? V.kik[1] : 0); if (!hoz) kam.position.set(tx, ty, 0); kop.uniforms.sd.value.set(hoz ? 0 : tx * 0.004, hoz ? 0 : ty * 0.004); if (pole && (tkT || pole.staryj)) yarko = Math.min(1, (performance.now() - tkS) / 1000 / poyav); /* по часам, а не по времени боя: замедление и пауза проявку не держат */ kop.uniforms.v.value = (pole ? yarko * yarko * (3 - 2 * yarko) : 1) * (1 + V.vsp * 1.6) * (1 - (V.noch || 0)) - 1; V.noch = 0; if (hoz) { V.n = 0; return; } r.render(sc, kam); { const nx = -tx * V.m, ny = ty * V.m, dx = nx - V.sdvig[0], dy = ny - V.sdvig[1], z = Math.abs(dx) + Math.abs(dy) < 0.3 ? '' : `${dx.toFixed(1)}px ${dy.toFixed(1)}px`; if (V.cisla && V.cisla.style.translate !== z) V.cisla.style.translate = z; V.sdvig = [nx, ny]; } /* числа поставлены по сдвигу прошлого кадра: весь их слой догоняет поле сейчас, иначе при тряске они съезжают с планет */ V.n = 0; };
  V.ubrat = () => { tkan.stop(); if (tkT) tkT.dispose(); pl.g.dispose(); sv.g.dispose(); cel.dispose(); krai.value.dispose(); kv.dispose(); for (const m of [pl.m.material, sv.m.material, fonM, kop]) m.dispose(); if (hoz) { for (const o of [pl.m, sv.m, fon]) sc.remove(o); return; } r.dispose(); r.forceContextLoss(); r.domElement.remove(); };
  V.fonFormy = () => { const i = tkT && tkT.image; return i ? i.width / i.height : null; }; /* для проверки: какой формы картина на экране; null — запасной фон */
  V.vidno = v => { pl.m.visible = sv.m.visible = fon.visible = v; }; /* гость: хозяин прячет вид, когда бой рисуется по-старому */
  V.razmer(); return V; }
;(globalThis.__sb || (globalThis.__sb = {}))['6b140bb'] = 1;
