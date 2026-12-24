// Вид сети меню: одна картина вселенной (set.webp), свет моих побед поверх и узлы-бои точками.
// Телефону легко: один проход по экрану, три чтения картины, свет лежит на маленькой карте.
const VS = `#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D T,L;uniform vec4 cam;uniform float t,gas,shir;uniform vec3 dom,rod,vsp;uniform vec4 w[6],sv,put;uniform vec2 sv2;
uniform vec3 c0,c1,c2,c3,s1,s2,s3,dr,vr,zov;
vec3 lest(float x,vec3 a,vec3 b,vec3 c,vec3 d){x=clamp(x,0.,1.)*3.;return x<1.?mix(a,b,x):x<2.?mix(b,c,x-1.):mix(c,d,x-2.);}
void main(){
  vec2 p=cam.xy+vec2(v.x-.5,(.5-v.y)*cam.w)*cam.z,u=vec2(p.x,p.y*.5);
  float d=texture(T,u).r,m=textureLod(T,u,5.).r,m2=textureLod(T,u,2.5).r;
  d+=(d-m2)*.15;                                  // нити резче вблизи
  float x=smoothstep(.035,.64,d),h=smoothstep(.1,.5,m);
  float zad=smoothstep(.12,.5,textureLod(T,u*.55+vec2(.31,.17)+t*.0007,3.2).r);  // дальний слой: глубина
  vec4 l=texture(L,u);float nit=sv.x+sv.y*x+.25*h;                          // свет идёт по ткани: по нитям дальше, в пустоту не льётся
  float aw=smoothstep(.03,.8,l.r*nit),dru=smoothstep(.02,.85,l.g);
  vec3 son=(lest(pow(x,.85),c0,s1,s2,s3)+s1*h*.6+s1*zad*.5)*sv2.x;                // спящая сеть: холодная и тихая
  vec3 moe=(lest(pow(x,.62),c0,c1,c2,c3)+(c1*h*.85+c2*h*h*.4)*sv.z)*(.66+.46*l.r*sv.z)+c1*zad*.25;       // разбуженная: тёплая, с дымкой
  vec3 ego=lest(pow(x,.8),c0,dr*.35,dr,vec3(1.,.94,.97))+dr*h*.3;  // свет друга
  // мысль идёт от дома к границе по нитям
  float r=distance(p,dom.xy),f=fract(r*2.2-t*.15+m*1.7),imp=smoothstep(0.,.05,f)*smoothstep(.22,.05,f);
  moe*=1.+imp*x*2.4;moe+=c2*imp*x*.5;son*=1.+imp*x*.5;
  float kr=aw*(1.-aw)*4.;                                           // край моего света дышит
  vec3 c=mix(son,moe,aw);c=mix(c,ego,dru*(1.-aw));
  c+=c2*kr*x*(.35+.25*sin(t*1.3+m*30.));
  float za=smoothstep(0.,.16,l.r)*(1.-aw*.6)*smoothstep(1.,.5,aw),fb=fract(r*7.-t*.36+m*4.+zad*2.);          // за краем: мысль тянется по нитям в спящее и гаснет
  c+=mix(c2,c3,.45)*smoothstep(0.,.05,fb)*smoothstep(.26,.05,fb)*x*x*za*sv.w;
  float rz=distance(p,zov.xy),fz=fract(rz*10.+t*.55+m*1.5);                // к зовущему узлу по нитям сбегаются импульсы
  c+=mix(vr,c3,.25)*smoothstep(0.,.12,fz)*smoothstep(.45,.12,fz)*exp(-rz*rz*160.)*zov.z*x*2.;
  vec2 ab=put.zw-put.xy;float dl=dot(ab,ab);if(dl>1e-6&&zov.z>0.){float hq=clamp(dot(p-put.xy,ab)/dl,0.,1.),ds=distance(p,put.xy+ab*hq),fp=fract(hq*sqrt(dl)*9.-t*.42+m*1.3); // дорога: мысль бежит по нитям от моей последней звезды к следующему бою
    c+=mix(c2,vr,hq)*(smoothstep(0.,.1,fp)*smoothstep(.42,.1,fp)*.85+.15)*exp(-ds*ds*1100.)*zov.z*(x*2.3+.03);}
  for(int i=0;i<6;i++){if(w[i].w<=0.)continue;float q=distance(p,w[i].xy),k=w[i].z;
    float g=k<=0.?exp(-q*q*900.):exp(-pow((q-k)/(.012+k*.09),2.));
    c+=mix(s3,c3,aw)*g*w[i].w*(x*1.7+.04);}
  if(rod.z>=0.){float rq=distance(p,rod.xy)*(1.35-1.5*m),k=rod.z;         // по густым жилам фронт уходит дальше: край рваный, с выбросами
                     // рождение: сеть открывает фронт взрыва
    c=c*smoothstep(k,k*.72-.05,rq)+mix(s3,c3,.35)*exp(-pow((rq-k)/(.018+k*.07),2.))*(x*2.6+.05)*exp(-k*.9)*step(.001,k);}
  if(vsp.x+vsp.y+vsp.z>0.){float px=distance(p,rod.xy)/cam.z*shir,tv=vsp.z;     // вспышка: та же, что в ролике «Вспышка»
    float an=atan(p.y-rod.y,p.x-rod.x),ng=.5*sin(an*5.+1.3)+.3*sin(an*11.-tv*1.5)+.2*sin(an*23.+2.);   // край облака рваный: ни одного ровного круга
    float v=exp(-tv*.72),a1=px/((36.+900.*(1.-exp(-tv*1.15)))*(1.+.3*ng)),a2=px/(16.+34.*(1.-exp(-tv*6.))),a3=px/300.;
    vec3 zl=mix(mix(vec3(1.,.8,.5),vec3(1.,.3,.5),smoothstep(.5,1.1,tv)),vec3(.6,.42,1.),smoothstep(.9,1.8,tv));             // свет взрыва остывает: белый, золотой, фиолетовый
    float sg=smoothstep(.6,2.4,tv),ro=1.-sg;vec2 pg=rod.xy+(p-rod.xy)*(1.+.42*ro*ro),ug=vec2(pg.x,pg.y*.5);          // вещество взрыва — та же сеть, ещё не собранная: клубы летят от центра и встают на свои места
    float gz=smoothstep(.02+.07*ro,.64-.34*ro,(textureLod(T,ug,4.5*ro*ro).r+textureLod(T,ug+vec2(.005,-.004)*ro*ro*ro,4.5*ro*ro).r)*.5)*(1.+.5*ro*textureLod(T,ug*1.9+vec2(.13,.4),3.2).r);   // газ стягивается в нити: рисунок один, сначала размытый клубами, потом всё резче
    if(tv<.9){vec2 nd=normalize(p-rod.xy+1e-5);float kl=(.26+1.2*textureLod(T,vec2(.5,.45)+nd*(.1+px*.0011-tv*.22)+vec2(-nd.y,nd.x)*px*.0004,3.4).r*(.6+.8*textureLod(T,vec2(.4,.6)+nd*(.2+px*.0022-tv*.4),2.6).r))*(.72+1.7*textureLod(T,ug,4.2).r); // первые доли секунды: сплошные рваные клубы и струи от центра, ячеек сети ещё нет
    gz=mix(kl,gz,smoothstep(.18,.9,tv));}
    vec3 ob=mix(mix(vec3(1.,.886,.66),vec3(1.,.54,.235),smoothstep(.12,.62,a1)),vec3(.48,.17,.84),smoothstep(.55,1.25,a1)); // облако: тёплая сердцевина, рыжее тело, лиловый край
    c+=vsp.x*(mix(ob,zl,smoothstep(.7,1.7,tv))*v*1.15*exp(-a1*a1*2.2)*(.16+gz*2.3)*(1.+1.6*exp(-pow((a1-.55)/.22,2.))*gz)+vec3(1.)*exp(-tv*5.)*1.6*exp(-a2*a2*3.)+vec3(1.,.55,.26)*exp(-tv*9.)*.8*exp(-px*px/(260.*260.))+vec3(1.,.9,.7)*exp(-tv*2.6)*.6*exp(-px*px/(60.*60.+tv*7e4))*(.55+.9*textureLod(T,ug*1.9+vec2(.13,.4),3.2).r)+vec3(.48,.36,1.)*.5*smoothstep(.1,.8,tv)*exp(-a3*a3*5.)*(.12+x*1.6));
    float R=(30.+560.*(1.-exp(-tv*1.25)))*(1.+.12*ng);                 // ударная волна: кольцо уходит за край экрана, за ним второе; от ядра лучи
    float ko=exp(-pow((px-R)/(7.+R*.05),2.))+.5*exp(-pow((px-R*.6)/(5.+R*.04),2.)),lu=gz*2.4*exp(-px/(50.+520.*(1.-exp(-tv*1.5))))*smoothstep(1.5,.8,a1); // вместо прямых лучей светятся сами нити сети
    c+=vsp.x*step(.015,tv)*(zl*ko*.45*(.35+gz*2.2)*exp(-tv*1.05)+mix(vec3(1.,.9,.72),zl,.6)*lu*.9*exp(-tv*1.5));
    float d0=.6+.4*sin(t*2.2),b1=px/(5.+d0*3.),b2=px/(34.+12.*d0);
    c+=vsp.y*(vec3(1.)*.9*exp(-b1*b1*3.)+vec3(.5,.85,1.)*.3*d0*exp(-b2*b2*4.));}
  c*=1.-gas*.75;
  float vin=1.-.32*dot(v-.5,v-.5)*2.;
  o=vec4(c*vin,1.);
}`;
const VP = `#version 300 es
in vec4 a;in vec3 b;uniform vec4 cam;uniform vec2 ek;uniform float t;out vec3 q;out float fa;
void main(){vec2 s=(a.xy-cam.xy)/cam.z;gl_Position=vec4(s.x*2.,-s.y*2./cam.w,0.,1.);
  fa=fract(sin(dot(a.xy,vec2(12.9898,78.233)))*43758.5453)*6.283;
  float k=b.x>1.5&&b.x<2.5?1.+.08*sin(t*2.2):1.+.05*sin(t*.9+fa);gl_PointSize=a.z*ek.x/cam.z*a.w*k;q=b;}`;
const FP = `#version 300 es
precision highp float;in vec3 q;in float fa;out vec4 o;uniform float t,gas;uniform vec3 c2,c3,s2,s3,vr,dr,ya;
void main(){vec2 d=gl_PointCoord*2.-1.;float r=length(d),a=0.,dy=.88+.12*sin(t*.8+fa);vec3 c;
  float luch=pow(abs(cos(atan(d.y,d.x)*3.+fa)),14.)*exp(-r*5.)*.5;                                   // узел не шарик: от ядра идут лучи
  if(q.x<.5){float mg=q.z*pow(.5+.5*sin(t*1.9+fa*5.),6.);c=mix(s3,mix(c2,c3,.5),mg);a=exp(-r*r*30.)*(.42+mg*.9)+exp(-r*r*5.)*(.1+mg*.25)+q.y*exp(-r*r*2.5)*.12;}  // спит; у края моего света вздрагивает тёплым
  else if(q.x<1.5){c=mix(c2,c3,exp(-r*r*14.));a=(exp(-r*r*60.)*1.15+exp(-r*r*11.)*.26+luch*.25)*dy;         // мой: острое ядро и лучи, ореол даёт сама ткань
    a+=q.y*exp(-r*r*4.)*.2;a*=1.+q.z*2.5;}
  else if(q.x>3.5&&q.x<4.5){c=mix(ya,vec3(.92,1.,1.),exp(-r*r*12.));a=(exp(-r*r*40.)*1.3+exp(-r*r*4.5)*.5+luch)*dy*(1.+q.z*2.5);} // я: цвет моего Ядра в бою
  else if(q.x>2.5&&q.x<3.5){c=mix(dr,vec3(1.,.94,.97),exp(-r*r*10.));a=(exp(-r*r*40.)*1.2+exp(-r*r*5.)*.34+luch)*dy*(.25+.75*q.y)*(1.+q.z*2.5);} // друг
  else if(q.x>6.5){c=mix(c2,c3,.4);a=exp(-pow((r-.62-.03*sin(t*4.))/.028,2.))*.7;} // кольцо выбранного боя
  else if(q.x>5.5){float hb=pow(.5+.5*sin(t*1.5),4.);c=mix(mix(vr,s2,.45),s3,exp(-r*r*40.));a=exp(-r*r*34.)*.9+exp(-r*r*5.)*(.18+.25*hb)+exp(-pow((r-.5-.12*hb)/.05,2.))*(.22+.3*hb);} // ближний страж спит, но у него бьётся сердце
  else if(q.x>4.5){c=mix(vec3(.55,.45,1.),vec3(.9,.88,1.),exp(-r*r*8.));a=exp(-r*r*9.)*q.y;}                // пыль взрыва
  else{c=mix(vr,vec3(1.,.9,.84),exp(-r*r*70.));a=exp(-r*r*50.)*1.25+exp(-r*r*7.)*(.46+.14*sin(t*2.2))+luch;}  // зовёт
  a*=smoothstep(1.,.75,r)*(1.-gas*.8);o=vec4(c*a,a);}`;

const prog = (g, vs, fs) => { const p = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const h = g.createShader(k); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(h)); g.attachShader(p, h); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); return p; };
const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);

export async function sozdatSet(holst, K, kartina) {
  const g = holst.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!g) throw new Error('нет webgl2');
  const U = (p, n) => g.getUniformLocation(p, n), img = new Image(); img.src = kartina; await img.decode();
  // карта света: красный — мой свет, зелёный — свет друга
  const LW = K.svet.karta, kh = document.createElement('canvas'); kh.width = LW; kh.height = LW * 2; const kx = kh.getContext('2d');
  // Всё, что живёт в видеочипе. iPhone может забрать чип (игра в фоне, мало памяти): вернул — собираем заново, иначе сеть осталась бы чёрной до перезапуска
  let P, Q, kv, tb, T, L, pyatnaByli = [], tochkiByli = [];
  const sobrat = () => {
    P = prog(g, VS, FS); Q = prog(g, VP, FP); tb = g.createBuffer();
    kv = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, kv); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    T = g.createTexture(); g.bindTexture(g.TEXTURE_2D, T);
    g.texImage2D(g.TEXTURE_2D, 0, g.R8, g.RED, g.UNSIGNED_BYTE, img); g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    L = g.createTexture(); g.bindTexture(g.TEXTURE_2D, L);
    for (const n of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, n, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
  };
  sobrat(); let ubrano = false;
  holst.addEventListener('webglcontextlost', e => { if (!ubrano) e.preventDefault(); }); // preventDefault: чип можно вернуть; убранному меню он не нужен
  holst.addEventListener('webglcontextrestored', () => { if (ubrano) return; sobrat(); A.svet(pyatnaByli); A.tochki(tochkiByli); });
  const A = { volny: [], gas: 0, dom: [0.5, 1.5], zov: [0, 0, 0], W: 1, H: 1, rod: [0, 0, -1] /* место взрыва и радиус фронта; меньше нуля — сеть открыта вся */, vsp: [0, 0, 0] /* вспышка, искра в темноте, секунд от касания */ };
  A.razmer = (w, h, dpr) => { holst.width = Math.round(w * dpr); holst.height = Math.round(h * dpr); A.W = w; A.H = h; A.dpr = dpr; };
  // pyatna: [x, y, радиус, канал 0|1, сила]
  A.svet = pyatna => {
    pyatnaByli = pyatna;
    kx.globalCompositeOperation = 'source-over'; kx.fillStyle = '#000'; kx.fillRect(0, 0, LW, LW * 2); kx.globalCompositeOperation = 'lighter';
    for (const [x, y, r, k, s] of pyatna) { if (r <= 0) continue; const X = x * LW, Y = y * LW, R = r * LW, gr = kx.createRadialGradient(X, Y, 0, X, Y, R), c = k ? '0,255,0' : '255,0,0'; gr.addColorStop(0, `rgba(${c},${0.6 * s})`); gr.addColorStop(0.5, `rgba(${c},${0.3 * s})`); gr.addColorStop(1, `rgba(${c},0)`); kx.fillStyle = gr; kx.fillRect(X - R, Y - R, R * 2, R * 2); }
    g.bindTexture(g.TEXTURE_2D, L); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, kh);
  };
  // tochki: [x, y, размер в мире, рост 0…1, вид 0 спит | 1 мой | 2 зовёт | 3 друг | 4 я, страж 0|1, вспышка 0…1]
  let nt = 0; A.tochki = t => { tochkiByli = t; nt = t.length; g.bindBuffer(g.ARRAY_BUFFER, tb); g.bufferData(g.ARRAY_BUFFER, new Float32Array(t.flat()), g.DYNAMIC_DRAW); };
  A.volna = (x, y, sila = 1, skor = K.volna.skor, zhizn = K.volna.zhizn) => { A.volny.push({ x, y, r: 0.0001, sila, skor, zhizn, t: 0 }); if (A.volny.length > 5) A.volny.shift(); };
  A.palec = null; // [x, y] в мире: свет под пальцем
  const C = K.cvet, cv = n => rgb(C[n]);
  A.ris = (cam, t, dt) => {
    if (g.isContextLost()) return;
    g.viewport(0, 0, holst.width, holst.height); g.disable(g.BLEND); g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER, kv); const la = g.getAttribLocation(P, 'a'); g.enableVertexAttribArray(la); g.vertexAttribPointer(la, 2, g.FLOAT, false, 0, 0);
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, T); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, L);
    g.uniform1i(U(P, 'T'), 0); g.uniform1i(U(P, 'L'), 1);
    const c4 = [cam.x, cam.y, cam.s, A.H / A.W];
    g.uniform4fv(U(P, 'cam'), c4); g.uniform1f(U(P, 't'), t); g.uniform1f(U(P, 'gas'), A.gas); g.uniform3f(U(P, 'dom'), A.dom[0], A.dom[1], 0);
    for (const n of ['c0', 'c1', 'c2', 'c3', 's1', 's2', 's3', 'dr', 'vr']) g.uniform3fv(U(P, n), cv(n));
    g.uniform3fv(U(P, 'zov'), A.zov); g.uniform4fv(U(P, 'put'), A.put || [0, 0, 0, 0]); g.uniform3fv(U(P, 'rod'), A.rod); g.uniform3fv(U(P, 'vsp'), A.vsp); g.uniform1f(U(P, 'shir'), A.W); g.uniform4f(U(P, 'sv'), K.svet.nit[0], K.svet.nit[1], K.svet.dymka, K.svet.kraj); g.uniform2f(U(P, 'sv2'), K.svet.son, 0);
    const w = new Float32Array(24); let i = 0;
    A.volny = A.volny.filter(q => (q.t += dt) < q.zhizn);
    for (const q of A.volny) { q.r += q.skor * dt; w.set([q.x, q.y, q.r, q.sila * (1 - q.t / q.zhizn) ** 1.5], i++ * 4); }
    if (A.palec && i < 6) w.set([A.palec[0], A.palec[1], 0, K.volna.palec], i * 4);
    g.uniform4fv(U(P, 'w'), w); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    if (!nt) return;
    g.useProgram(Q); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    g.bindBuffer(g.ARRAY_BUFFER, tb); const pa = g.getAttribLocation(Q, 'a'), pb = g.getAttribLocation(Q, 'b');
    g.enableVertexAttribArray(pa); g.vertexAttribPointer(pa, 4, g.FLOAT, false, 28, 0); g.enableVertexAttribArray(pb); g.vertexAttribPointer(pb, 3, g.FLOAT, false, 28, 16);
    g.uniform4fv(U(Q, 'cam'), c4); g.uniform2f(U(Q, 'ek'), holst.width, holst.height); g.uniform1f(U(Q, 't'), t); g.uniform1f(U(Q, 'gas'), A.gas);
    for (const n of ['c2', 'c3', 's2', 's3', 'vr', 'dr', 'ya']) g.uniform3fv(U(Q, n), cv(n));
    g.drawArrays(g.POINTS, 0, nt); g.disableVertexAttribArray(pb);
  };
  A.ubrat = () => { ubrano = true; const e = g.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); };
  return A;
}
;(globalThis.__sb || (globalThis.__sb = {}))['aa845bb'] = 1;
