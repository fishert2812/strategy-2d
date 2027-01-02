// kletka.js — живая клетка: то же мягкое Ядро, что в бою (яркий край, полупрозрачное тело), только внутри видно ядро и нити, а наружу растут отростки с импульсами.
// const K = sozdat(холст); K.razmer(ш, в, плотность); K.ris([{ x, y, r, cvet: [r,g,b], rost 0..1, svet 0..1, naklon: [x, y], palec: [x, y, сила], volna: секунд с касания, zerno }], t)
const TAU = Math.PI * 2;
const sl = z => { let s = z >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const nrm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
function derevo(z, n = 11, niz = 0) { // отростки: длинные, тонкие, изгибаются и ветвятся; каждая вершина знает путь от тела — по нему бежит импульс
  const r = sl(z), V = [], I = [], T = [], sluch = k => [r() - .5, r() - .5, r() - .5].map(v => v * k);
  let krug = 0; const ugol = (d, u, j) => { krug += 2.4; const a = nrm([d[1], -d[0], .001]), b = [d[1] * a[2] - d[2] * a[1], d[2] * a[0] - d[0] * a[2], d[0] * a[1] - d[1] * a[0]], c = (j % 2 ? 0 : Math.PI) + Math.sin(krug) * .9; return nrm(d.map((v, i) => v * Math.cos(u) + (a[i] * Math.cos(c) + b[i] * Math.sin(c)) * Math.sin(u))); }; // ветвь отходит под углом, а не вдоль ствола: иначе нити слипаются
  const vetv = (p, d, rad, dl, s0, id, ur) => { const pr = ur === 9, N = pr ? 22 : ur > 2 ? 7 : 13, P = [], sh = dl / N; let izg = pr ? [0, 0, 0] : sluch(.5); for (let i = 0; i <= N; i++) { P.push([p, d, rad * (1 - .72 * i / N) * (ur ? 1 : 1 + .9 * Math.exp(-i * .8)), s0 + i * sh]); izg = izg.map((v, k) => v * .82 + (r() - .5) * (pr ? .05 : .2)); d = nrm(d.map((v, k) => v + izg[k] * .34 + (pr ? (k === 1 ? -.25 : -p[k] * .3) : p[k] * .05))); p = p.map((v, k) => v + d[k] * sh); }
    const b = V.length / 11; P.forEach(([q, t, w, s]) => { for (const c of [-1, 1]) V.push(...q, ...t, c, w, s, id, ur); }); for (let i = 0; i < N; i++) I.push(b + 2 * i, b + 2 * i + 1, b + 2 * i + 2, b + 2 * i + 1, b + 2 * i + 3, b + 2 * i + 2);
    const k = P[N]; if (pr) return; if (ur >= 3.2) { T.push(...k[0], ...k[1], 0, .05 + .05 * r(), k[3], id, ur); return; }
    for (let j = 0, m = ur > .5 && ur < 1.5 || !ur ? 3 : 2; j < m; j++) { const q = P[j === 0 ? N : Math.floor(N * (.35 + .55 * r()))]; vetv(q[0], ugol(q[1], j ? .75 + .45 * r() : .22, j), Math.max(.007, q[2] * (j ? .62 : .95)), dl * (.5 + .35 * r()), q[3], id, ur + (j ? 1.4 : 1)); } };
  for (let i = 0; i < n; i++) { const a = Math.PI * (-.5 + 2 * (i + .5) / n) + (r() - .5) * .16, zz = (i % 2 ? 1 : -1) * (.12 + .42 * r()), q = Math.sqrt(1 - zz * zz), d = nrm([Math.cos(a) * q, Math.sin(a) * q, zz]); vetv(d.map(v => v * .94), d, .05 + .028 * r(), (.74 + .34 * r()) * (1 - .3 * Math.abs(d[0])), 0, .03 + i / n * .95, 0); }
  if (niz) { let p = [0, -.94, .05], w = .06; vetv(p, [0, -1, .02], w, niz - .94, 0, 0, 9); } // ствол к кнопке: по нему к «Играть» бежит импульс
  return { V: new Float32Array(V), I: new Uint16Array(I), T: new Float32Array(T) }; }
const OB = `#version 300 es
precision highp float;uniform vec2 E;uniform vec3 M;uniform vec2 N;uniform vec3 F;uniform float t,G;uniform float U;
vec3 pov(vec3 p){float a=U+N.x,b=N.y;p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;p.yz=mat2(cos(b),-sin(b),sin(b),cos(b))*p.yz;return p;}
vec3 mesto(vec3 p,float s,float id){float k=min(s,2.4);p+=(id<.001?.008:.045)*k*k*vec3(sin(t*.8+id*31.+s*1.4),sin(t*.66+id*17.+s*1.7),cos(t*.73+id*23.+s));p=mix(normalize(p)*.8,p,G);if(id<.001)return p;p=pov(p);vec2 d=F.xy-p.xy;p.xy+=d*F.z*exp(-dot(d,d)*.9)*smoothstep(.1,1.2,s)*.55;return p;}
vec2 ekr(vec3 p){return (M.xy+p.xy*M.z*vec2(1,-1)/(1.-p.z*.13))/E*2.-1.;}
`;
const VS = OB + `layout(location=0)in vec3 p;layout(location=1)in vec3 d;layout(location=2)in vec4 q;layout(location=3)in float ur;uniform float H;out float v,s,z,id,w,vn;
void main(){vec3 a=mesto(p,q.z,q.w),b=mesto(p+d*.02,q.z+.02,q.w);vec2 e=normalize(b.xy-a.xy+1e-5);float rr=max(q.y*mix(.3,1.,G),1.1/M.z);if(H>1.5)rr=rr*1.3+.075;a.xy+=vec2(-e.y,e.x)*q.x*rr;v=q.x;s=q.z;z=a.z;id=q.w;vn=length(a.xy);w=min(1.,q.y*M.z/1.1);vec2 g=ekr(a);gl_Position=vec4(g.x,-g.y,0,1);}`;
const FSo = `#version 300 es
precision highp float;in float v,s,z,id,w,vn;out vec4 o;uniform vec3 C;uniform float t,G,H,L,st,vo;uniform vec3 M;
void main(){if(st*z<0.)discard;float gl=(.34+.66*smoothstep(-1.9,1.3,z))*(z>0.?mix(.12,1.,smoothstep(.78,1.08,vn)):1.),f=0.;
for(int i=0;i<2;i++){float x=fract(t*.23+id*3.7+float(i)*.5)*5.2-.3;float d=s-x;f+=.8*exp(-d*d*(d>0.?110.:16.));}
float dv=s-vo*4.6;f+=vo<1.4?.85*exp(-dv*dv*(dv>0.?60.:7.)):0.;
float tl=exp(-s*.62)*L;vec3 c;float a;
if(H>1.5){float g=exp(-v*v*4.5)-.011;a=g*(.10+.34*f+.12*tl)*gl;c=mix(C,vec3(1),.12)*a;o=vec4(c*G,0.);return;}
float n=sqrt(max(0.,1.-v*v)),kr=pow(1.-n,1.4);
c=C*(.24+.55*kr+.55*tl)+mix(C,vec3(1),.55)*(n*n*n)*(.10+.38*tl)+mix(C,vec3(1),.72)*f*(.5+.7*n);
a=(1.-pow(abs(v),6.))*mix(.55,1.,w)*(.55+.45*G)*smoothstep(3.3,2.,s);o=vec4(c*gl*a,a*.62*gl)*smoothstep(0.,.25,G)*mix(smoothstep(3.2,1.2,s),1.,smoothstep(20.,60.,M.z));}`;
const VT = `#version 300 es
precision highp float;layout(location=0)in vec2 p;uniform vec2 E;uniform vec3 M;out vec2 u;void main(){u=p*2.6;vec2 g=(M.xy+u*M.z*vec2(1,-1))/E*2.-1.;gl_Position=vec4(g.x,-g.y,0,1);}`;
const FT = OB.replace('#version 300 es\n', '#version 300 es\nprecision highp sampler3D;') + `in vec2 u;out vec4 o;uniform sampler2D Y;uniform float Yr;uniform vec3 C;uniform float L,vo,st;
void main(){float th=atan(u.y,u.x),R=1.+.036*sin(3.*th+t*.9)+.03*sin(2.*th-t*.7+1.)+.016*sin(5.*th+t*1.3);vec2 q=u/R;float r=length(q);
float vs=vo<1.4?exp(-vo*3.2):0.;
if(st<0.){float g=exp(-max(r-.2,0.)*2.1);g*=smoothstep(2.55,1.2,r);o=vec4(C*g*(.30+.26*L+.5*vs),0.);return;}
if(r>1.03)discard;float z=sqrt(max(0.,1.-r*r));vec3 n=vec3(q,z);vec4 nu=texture(Y,q*(.5*(1.-1./Yr))+.5);vec3 c=nu.rgb*nu.rgb*4.;
float kr=pow(r,7.),kk=smoothstep(1.03,.985,r);vec3 l=normalize(vec3(-.55,.7,.6));float df=max(dot(n,l),0.),sp=pow(max(dot(reflect(vec3(0,0,-1),n),l),0.),22.);
c+=C*(.05+.16*df)+mix(C,vec3(1),.18)*kr*(1.25+.5*df)+C*pow(r,3.)*.16+vec3(.9,1.,1.)*sp*.30;c=1.-exp(-c*1.55);float a=.90;o=vec4(c*kk,a*kk);}`;
// Нутро клетки мягкое, поэтому считается в маленькую картинку (Yr точек) раз в два кадра; край и блик рисует FT в полной чёткости.
const FV = `#version 300 es
precision highp float;precision highp sampler3D;uniform vec2 N;uniform float U,t,L,vo,Yr;uniform sampler3D S;uniform vec3 C;out vec4 o;
void main(){vec2 q=(gl_FragCoord.xy/Yr*2.-1.)/(1.-1./Yr);float r2=min(dot(q,q),1.06);float z=sqrt(max(0.,1.-r2)),vs=vo<1.4?exp(-vo*3.2):0.;
vec3 n=vec3(q,z),c=vec3(0);float T=1.;const int Ns=9;float h=2.*z/float(Ns),al=-(U+N.x),be=-N.y;mat2 mb=mat2(cos(be),-sin(be),sin(be),cos(be)),ma=mat2(cos(al),-sin(al),sin(al),cos(al));vec3 k=n,dk=vec3(0,0,-h);k.z-=h*.5;k.yz=mb*k.yz;k.xz=ma*k.xz;dk.yz=mb*dk.yz;dk.xz=ma*dk.xz;vec3 sd=vec3(0,t*.012,0);
for(int i=0;i<Ns;i++){float nz=texture(S,k*.42+sd).r,m=1.-abs(2.*texture(S,k*.95+nz*.35).r-1.),f=m*m*m;f*=f;float d2=dot(k,k),ya=exp(-d2*(15.-9.*nz)),den=f*(.9-.5*d2)+.05*nz;vec3 sv=mix(C,vec3(1.,.95,.86),.25+.6*ya)*(.10+1.5*exp(-d2*2.6)*(.75+.35*L+vs));
c+=T*sv*(den*2.3+ya*(1.5+1.0*L+2.*vs)*(.35+1.1*nz))*h;T*=exp(-(den*1.2+.35)*h);k+=dk;}o=vec4(sqrt(min(c,4.)*.25),1);}`;
const VP = OB + `layout(location=0)in vec3 p;layout(location=2)in vec4 q;out float z,s,id;void main(){vec3 a=mesto(p,q.z,q.w);z=a.z;s=q.z;id=q.w;vec2 g=ekr(a);gl_Position=vec4(g.x,-g.y,0,1);gl_PointSize=max(3.,q.y*M.z*2.6);}`;
const FP = `#version 300 es
precision highp float;in float z,s,id;out vec4 o;uniform vec3 C;uniform float t,G;void main(){vec2 u=gl_PointCoord*2.-1.;float d=dot(u,u),x=fract(t*.23+id*3.7)*5.2-.3,b=exp(-pow(s-x-.1,2.)*5.);float g=exp(-d*5.)-.007;o=vec4(mix(C,vec3(1),.5)*max(g,0.)*(.28+1.6*b)*(.35+.65*smoothstep(-2.,1.4,z))*G,0.);}`;
const FF = `#version 300 es
precision highp float;out vec4 o;uniform vec2 E;uniform vec2 N;uniform float t;uniform float D;uniform vec3 A,B;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float pyl(vec2 p,float m,float s){p*=m;vec2 i=floor(p),f=fract(p)-.5;float q=h(i+s);if(q<.72)return 0.;vec2 c=(vec2(h(i+7.+s),h(i+3.+s))-.5)*.6;float d=length(f-c);return exp(-d*d*(q>.96?130.:700.))*(.35+.65*sin(t*(.4+q)+q*40.)*.5+.3);}
void main(){vec2 p=gl_FragCoord.xy/D;p.y=E.y-p.y;vec2 u=p/E.x;float a=length((p-A.xy)/E.x),b=length((p-B.xy)/E.x);
vec3 c=mix(vec3(.010,.013,.035),vec3(.012,.030,.055),u.y/2.2)+vec3(.03,.16,.22)*exp(-a*a*3.2)*A.z+vec3(.20,.04,.09)*exp(-b*b*7.)*B.z;
c+=vec3(.45,.62,.8)*(pyl(u+N*.03,9.,1.)*.55+pyl(u+N*.07+t*.002,5.,9.)*.35);c+=(h(gl_FragCoord.xy)-.5)/255.;o=vec4(c,1);}`;
export function sozdat(cv) { const g = cv.getContext('webgl2', { antialias: true, alpha: false, preserveDrawingBuffer: true }); if (!g) return null; let W = 0, Hh = 0, D = 1;
  const prog = (a, b) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, a], [g.FRAGMENT_SHADER, b]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o)); g.attachShader(p, o); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p)); const u = {}; return { p, u: n => u[n] ??= g.getUniformLocation(p, n) }; };
  const pO = prog(VS, FSo), pT = prog(VT, FT), pV = prog('#version 300 es\nlayout(location=0)in vec2 p;void main(){gl_Position=vec4(p,0,1);}', FV), pP = prog(VP, FP), pF = prog('#version 300 es\nlayout(location=0)in vec2 p;void main(){gl_Position=vec4(p,0,1);}', FF);
  { const n = 32, r = sl(5), R = Array.from({ length: 4 }, () => Float32Array.from({ length: 4096 }, r)), d = new Uint8Array(n ** 3), sm = v => v * v * (3 - 2 * v), sh = (k, m, x, y, z) => { x *= m / n; y *= m / n; z *= m / n; const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), q = (i, j, l) => R[k][((a + i) % m) + ((b + j) % m) * m + ((c + l) % m) * m * m], X = sm(x - a), Y = sm(y - b), Z = sm(z - c), L = (p, s, f) => p + (s - p) * f; return L(L(L(q(0, 0, 0), q(1, 0, 0), X), L(q(0, 1, 0), q(1, 1, 0), X), Y), L(L(q(0, 0, 1), q(1, 0, 1), X), L(q(0, 1, 1), q(1, 1, 1), X), Y), Z); };
    for (let z = 0, i = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[i++] = 255 * (.62 * sh(0, 4, x, y, z) + .27 * sh(1, 8, x, y, z) + .11 * sh(2, 16, x, y, z)); g.bindTexture(g.TEXTURE_3D, g.createTexture()); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage3D(g.TEXTURE_3D, 0, g.R8, n, n, n, 0, g.RED, g.UNSIGNED_BYTE, d); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T, g.TEXTURE_WRAP_R]) g.texParameteri(g.TEXTURE_3D, k, g.REPEAT); g.texParameteri(g.TEXTURE_3D, g.TEXTURE_MIN_FILTER, g.LINEAR); }
  const kv = g.createVertexArray(); g.bindVertexArray(kv); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const DER = {}, der = (z, niz) => DER[z + '_' + (niz || 0).toFixed(2)] ??= (() => { const q = derevo(z, 11, niz), vao = (d, i) => { const a = g.createVertexArray(); g.bindVertexArray(a); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 4, 24], [3, 1, 40]].forEach(([l, n, o]) => { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, 44, o); }); if (i) { g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, i, g.STATIC_DRAW); } return a; }; return { a: vao(q.V, q.I), n: q.I.length, t: vao(q.T), nt: q.T.length / 11 }; })();
  const K = { vershin: () => Object.values(DER).map(d => d.n) }; K.razmer = (w, h, d) => { W = w; Hh = h; D = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); g.viewport(0, 0, cv.width, cv.height); };
  const NU = [], nutro = (i, k, t) => { const n = Math.max(48, Math.min(208, Math.round(k.r * D * 1.2 / 16) * 16)); let q = NU[i]; if (!q) { q = NU[i] = { n: 0, x: g.createTexture(), f: g.createFramebuffer(), sch: 0 }; }
    g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, q.x); if (q.n !== n) { q.n = n; q.sch = 0; g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, n, n, 0, g.RGBA, g.UNSIGNED_BYTE, null); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); }
    g.activeTexture(g.TEXTURE0); if (q.sch++ % 2) return; g.bindFramebuffer(g.FRAMEBUFFER, q.f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, q.x, 0); g.viewport(0, 0, n, n); g.disable(g.BLEND); g.bindVertexArray(kv); g.useProgram(pV.p);
    g.uniform2f(pV.u('N'), ...(k.naklon || [0, 0])); g.uniform1f(pV.u('U'), .6 * Math.sin(t * .27 + (k.zerno || 0))); g.uniform1f(pV.u('t'), t); g.uniform1f(pV.u('L'), k.svet ?? .5); g.uniform1f(pV.u('vo'), k.volna ?? 9); g.uniform1f(pV.u('Yr'), n); g.uniform3f(pV.u('C'), ...k.cvet); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, cv.width, cv.height); g.enable(g.BLEND); };
  const obshch = (p, k, t) => { g.useProgram(p.p); g.uniform2f(p.u('E'), W, Hh); g.uniform3f(p.u('M'), k.x, k.y, k.r); g.uniform2f(p.u('N'), ...(k.naklon || [0, 0])); const f = k.palec || [0, 0, 0]; g.uniform3f(p.u('F'), ...f); g.uniform1f(p.u('t'), t); g.uniform1f(p.u('G'), k.rost ?? 1); g.uniform1f(p.u('U'), .6 * Math.sin(t * .27 + (k.zerno || 0))); g.uniform3f(p.u('C'), ...k.cvet); g.uniform1f(p.u('L'), k.svet ?? .5); g.uniform1f(p.u('vo'), k.volna ?? 9); };
  K.ris = (sp, t) => { g.disable(g.BLEND); g.useProgram(pF.p); g.bindVertexArray(kv); const a = sp[0], b = sp[1]; g.uniform2f(pF.u('E'), W, Hh); g.uniform1f(pF.u('D'), D); g.uniform1f(pF.u('t'), t); g.uniform2f(pF.u('N'), ...(a.naklon || [0, 0])); g.uniform3f(pF.u('A'), a.x, a.y, .55 + .45 * (a.svet ?? .5)); g.uniform3f(pF.u('B'), b ? b.x : 0, b ? b.y : 0, b ? .8 : 0); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    let nom = 0; for (const k of sp) { const q = k.rost > .01 ? der(k.zerno || 1, k.niz) : null, otr = st => { if (!q) return; g.bindVertexArray(q.a); obshch(pO, k, t); g.uniform1f(pO.u('st'), st); for (const H of [7, 1]) { g.uniform1f(pO.u('H'), H); g.drawElements(g.TRIANGLES, q.n, g.UNSIGNED_SHORT, 0); } }, telo = st => { g.bindVertexArray(kv); obshch(pT, k, t); g.uniform1f(pT.u('st'), st); g.uniform1i(pT.u('Y'), 2); g.uniform1f(pT.u('Yr'), nk); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); };
      nutro(nom, k, t); const nk = NU[nom++].n; telo(-1); otr(-1); telo(1); otr(1); if (q) { g.bindVertexArray(q.t); obshch(pP, { ...k, r: k.r }, t); g.drawArrays(g.POINTS, 0, q.nt); } } };
  return K; }
