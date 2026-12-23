// dom_svet_pole.js — (тред «живой свет») поле света: узлы боёв и жгуты между ними, посчитанные формулой на видеочипе. АРИЗ: ariz_svet_2312.md
// Жгут — одна полоса. Волоски внутри неё не хранятся: их считает шум, и чем крупнее снимок, тем мельче волоски он показывает.
// Снимок (urov) считается один раз, когда сеть изменилась. Кадр — один прямоугольник, который складывает до трёх снимков, поэтому цена кадра не зависит от числа побед.
const SHUM = `
float h2(vec2 p){uvec2 v=uvec2(ivec2(floor(p*64.+.5))+4194304);v=v*1664525u+1013904223u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;return float(v.x>>8u)/16777216.;}
float n1(float x,float s){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(h2(vec2(i,s)),h2(vec2(i+1.,s)),f)*2.-1.;}`;
// Одна и та же дорога жгута для волосков и для зёрен: плавная дуга и дрожь, которая гаснет у концов.
const DOROGA = `
layout(location=0) in vec4 a0; // начало, конец
layout(location=1) in vec4 a1; // два изгиба, полуширина, яркость
layout(location=2) in vec4 a2; // волосков поперёк, зерно, вид (0 связь, 1 веер, 2 дымка, 3 колено отростка), краснота: сотые в начале + доля в конце
layout(location=3) in vec4 a3; // путь от корня в начале и в конце, тепло в начале и в конце
float krasn(float t){return mix(floor(a2.w)*.01,fract(a2.w)*1.02,smoothstep(0.,1.,t));}
uniform vec4 uK; // середина снимка, точек на единицу, поворот
uniform vec2 uR;
vec2 put(float t){vec2 d=a0.zw-a0.xy,n=vec2(-d.y,d.x);float u=1.-t,s=sin(3.14159*t),v=a2.z>.5&&a2.z<1.5?t:s;
 float o=3.*u*u*t*a1.x+3.*u*t*t*a1.y+v*(sin(t*5.6+a2.y*1.7)*.042+sin(t*12.6+a2.y*2.9)*.011);return a0.xy+d*t+n*o;}
float obol(float t){if(a2.z<.5)return mix(.16,1.,smoothstep(0.,.34,t)*smoothstep(1.,.66,t))*(1.-.45*sin(3.14159*t));if(a2.z<1.5)return .07+.93*pow(t,.85);return a2.z<2.5?.12+.88*sin(3.14159*t):1.-.3*t;}
vec4 naEkran(vec2 p){p=(p-uK.xy)*uK.z;float c=cos(uK.w),s=sin(uK.w);p=vec2(c*p.x-s*p.y,s*p.x+c*p.y);return vec4(p/uR*2.,0.,1.);}`;
const V_ZHGUT = `#version 300 es
precision highp float;precision highp int;${SHUM}${DOROGA}
out vec2 q;flat out vec4 v2;flat out vec2 vL;out vec4 v3;out float vE;
void main(){int k=gl_VertexID;float t=float(k/2)/28.,d=float(k%2)*2.-1.;vec2 p=put(t),e=put(t+.004)-put(t-.004);e/=max(length(e),1e-6);
 float w=a1.z*obol(t)*1.75+1.5/uK.z;q=vec2(t,d*w/a1.z);v2=vec4(a2.x,a2.y,a2.z,a1.w);vL=vec2(length(a0.zw-a0.xy)/a1.z,a1.z*uK.z);v3=vec4(mix(a3.x,a3.y,t),mix(a3.z,a3.w,t),krasn(t),0.);vE=obol(t);gl_Position=naEkran(p+vec2(-e.y,e.x)*d*w);}`;
const F_ZHGUT = `#version 300 es
precision highp float;precision highp int;
uniform sampler2D uH; // 256 × 256 случайных чисел: читать дешевле, чем считать
float h2(vec2 p){return textureLod(uH,(floor(vec2(p.x,p.y*7.31+p.x*3.))+.5)/256.,0.).r;}
float n1(float x,float s){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uH,vec2((i+f+.5)/256.+fract(s*.7548),(floor(fract(s*.5698)*256.)+.5)/256.),0.).r*2.-1.;}
in vec2 q;flat in vec4 v2;flat in vec2 vL;in vec4 v3;in float vE;out vec4 o;
// один слой волосков: N поперёк; далеко, где волосок тоньше точки, слой сам становится ровным светом
float sloj(float N,float s0,float kach,float gu,float d,float g0){float shagPx=vL.y*vE*2./N,w=clamp(.05*shagPx,.60,2.4),sr=.33*min(1.,w*1.8/max(shagPx,.4)),g=exp(-d*d*gu);
 if(shagPx<.95||g*g0<.012)return sr*g; // волосок тоньше точки или почти не светит: счёта нет, только ровный свет
 float y=q.x*vL.x,x=d*N*.5,yl=y*N*.5; // y — путь вдоль жгута в его полуширинах, yl — в промежутках между волосками
 x+=N*.5*(n1(y*.42,s0)*.27+n1(y*1.1,s0+3.)*.10+n1(y*2.9,s0+5.)*.026);
 float i=floor(x),f=x-i<.5?-1.:1.,sum=0.;
 for(float j=0.;j<3.;j++){float c=i+(j<.5?0.:j<1.5?f:-f),r=h2(vec2(c,s0)),a=.10+2.6*r*r*r*r*r;a*=smoothstep(-.55,.45,n1(yl*.05+r*9.,c*1.9+s0));if(a<.03)continue;
  float m=c+.5+(r-.5)*.5+n1(yl*.085,c*3.7+s0)*kach*1.45+n1(yl*.31,c*5.3+s0)*kach*.35,e=abs(x-m)*shagPx/w;if(e<9.)sum+=a*(exp(-e*e)+.12*exp(-e*.5));}
 return mix(sum,sr,smoothstep(2.2,.95,shagPx))*g;}
void main(){float N=v2.x,s=v2.y,t=q.x,d=q.y/vE;
 float vid=v2.z;
 float konec=vid<.5?1.:vid<1.5?pow(1.-t,1.7)*smoothstep(0.,.05,t)*1.25:vid<2.5?sin(3.14159*t)*.8+.1:1.;
 float szh=vid<.5?mix(1.5,.95,smoothstep(0.,.3,min(t,1.-t))):vid<1.5?1.25:vid<2.5?1.:1.35;
 float g0=konec*szh*v2.w;if(g0*exp(-d*d*1.1)<.006)discard;
 float a=sloj(N,s,.55,3.4,d,g0)+.8*sloj(N*2.3,s+17.,.6,2.3,d,g0);if(vid<1.5||vid>2.5)a+=.6*sloj(N*5.1,s+31.,.6,1.5,d,g0)+.5*sloj(N*11.7,s+53.,.6,1.1,d,g0);
 a=a*.62*g0;
 o=vec4(a*(1.-v3.z),a*v3.x,a*v3.z,a*v3.y*(1.-v3.z));}`;
// Зёрна сидят на жгуте: место по шуму, редкие яркие, частые слабые
const V_ZERNO = `#version 300 es
precision highp float;precision highp int;${SHUM}${DOROGA}
uniform float uN;out vec4 c;
void main(){float k=float(gl_VertexID),s=a2.y+k*1.37,r=h2(vec2(s,1.)),t=h2(vec2(s,2.)),g=(h2(vec2(s,3.))+h2(vec2(s,4.))+h2(vec2(s,5.))-1.5)*.75;if(a2.z>.5&&a2.z<2.5)t*=t;
 vec2 p=put(t),e=put(t+.004)-put(t-.004);e/=max(length(e),1e-6);p+=vec2(-e.y,e.x)*g*a1.z*obol(t);
 float m=pow(r,18.),b=(.13+1.1*m)*min(1.6,a1.w*1.5),R=1.3+m*2.2*clamp(uK.z/900.,.6,1.5);if(a2.z>1.5&&a2.z<2.5)b*=.45;if(k>length(a0.zw-a0.xy)*uK.z*.16+1.){b=0.;R=.5;} /* короткой нитке — мало зёрен */gl_Position=naEkran(p);gl_PointSize=R*2.+1.;
 float kr=krasn(t);c=vec4(b*(1.-kr),b*mix(a3.x,a3.y,t),b*kr,b*(.35+.65*mix(a3.z,a3.w,t))*(1.-kr));}`;
const F_ZERNO = `#version 300 es
precision highp float;in vec4 c;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;o=c*(exp(-d*6.5)-.0015);}`;
// Узел: рваная гроздь зёрен и мягкое ядро, вытянутое в свою сторону
const V_UZEL = `#version 300 es
precision highp float;precision highp int;${SHUM}
layout(location=0) in vec4 a0; // место, размер, зерно
layout(location=1) in vec4 a1; // путь, краснота, сила, —
uniform vec4 uK;uniform vec2 uR;uniform float uN;out vec4 c;flat out float yadro;
vec4 naEkran(vec2 p){p=(p-uK.xy)*uK.z;float c=cos(uK.w),s=sin(uK.w);p=vec2(c*p.x-s*p.y,s*p.x+c*p.y);return vec4(p/uR*2.,0.,1.);}
void main(){float k=float(gl_VertexID),s=a0.w*7.+k*1.91,f=a0.w*3.1;vec2 p=vec2(0.);float b,R;yadro=0.;
 if(gl_VertexID==0){yadro=1.;R=min(a0.z*uK.z*3.4,250.);b=.42*a1.z;}
 else{float r=h2(vec2(s,1.)),q=h2(vec2(s,2.)),u=h2(vec2(s,3.))*6.2832,m=pow(r,9.);float l=a0.z*(.12+3.2*q*q*q);l*=1.+.35*n1(u*2.,a0.w);p=vec2(cos(u),sin(u)*.62)*l;p=vec2(cos(f)*p.x-sin(f)*p.y,sin(f)*p.x+cos(f)*p.y);
  R=1.3+m*2.2*clamp(uK.z/900.,.6,1.5);b=(.16+1.5*m)*a1.z*(1.-q*.55);if(k>uN*min(1.,.25+a0.z*70.)){b=0.;R=.5;}}
 gl_Position=naEkran(a0.xy+p);gl_PointSize=R*2.+1.;c=vec4(b*(1.-a1.y),b*a1.x,b*a1.y,b*(1.-a1.y));}`;
const F_UZEL = `#version 300 es
precision highp float;in vec4 c;flat in float yadro;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;
 float a=yadro>.5?(1./(1.+d*34.)-.0286)*(1.-d):exp(-d*6.5)-.0015;o=c*a;}`;
const V_LIST = `#version 300 es
void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`;
// Из точных чисел в готовую цветную картинку. В прозрачности лежит путь от корня сети: по нему потом бежит импульс
const F_SZHAT = `#version 300 es
precision highp float;precision highp int;uniform sampler2D uT,uM;uniform vec4 uK;uniform vec2 uR;uniform float uKraj;${SHUM}out vec4 o;
uniform sampler2D uH;float n2(vec2 p,float s){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(uH,(i+f+.5)/256.+fract(vec2(s*.7548,s*.5698)),0.).r*2.-1.;}
// Тусклая паутина в пустотах: складки искажённого шума. Октавы берутся по размеру на экране, поэтому она есть на любом приближении. Светит только там, куда достаёт свет узлов.
float pautina(vec2 p){float z=log2(uK.z),b=floor(z),sum=0.;
 for(float j=0.;j<6.;j++){float k=b-7.+j,f=exp2(k),px=uK.z/f,v=smoothstep(3.,9.,px)*smoothstep(330.,120.,px);if(v<=0.)continue;vec2 u=p*f+vec2(k*7.3,k*3.1);
  u+=vec2(n2(u*.55,k),n2(u*.55+9.,k+2.))*.9+vec2(n2(u*1.7,k+4.),n2(u*1.7+5.,k+6.))*.13;float r1=abs(n2(u,k+8.)),r2=abs(n2(u*1.31+4.,k+9.)),w=1.1/px+.022;
  sum+=v*(exp(-r1/w)+.8*exp(-r2/w))*(.35+.65*smoothstep(-.3,.5,n2(u*.8+2.,k+5.)));}return sum;}
uniform sampler2D uC;uniform vec4 uCm;uniform float uCs; // карта оттенков участков: место, размер, сила
// тот же ход от ночи к свету, но середина берёт оттенок участка; самое яркое у всех общее, тёплое
vec3 cvetU(float x,float t,vec3 T){vec3 c=mix(vec3(.05,.045,.22),T*.42,.62)*min(x*3.,1.);c=mix(c,T*.86,smoothstep(.12,.50,x));c=mix(c,mix(T,vec3(1.),.22)*1.08,smoothstep(.42,.90,x));
 c=mix(c,mix(mix(T,vec3(1.),.52),vec3(1.,.70,.42),t*.55),smoothstep(.82,1.35,x));c=mix(c,mix(vec3(.95,.93,1.),vec3(1.,.90,.68),t),smoothstep(1.35,2.1,x));return mix(c,vec3(1.,.98,.92),smoothstep(2.1,3.2,x));}
vec3 cvet(float x,float t){ // плотность в цвет: ночь, индиго, фиалка, роза, золото, свет
 vec3 c=vec3(.10,.055,.36)*min(x*3.4,1.);c=mix(c,vec3(.40,.12,.80),smoothstep(.12,.46,x));c=mix(c,vec3(.86,.27,.80),smoothstep(.40,.86,x));
 c=mix(c,mix(vec3(1.,.48,.80),vec3(1.,.66,.34),t),smoothstep(.80,1.35,x));c=mix(c,mix(vec3(1.,.80,.95),vec3(1.,.90,.62),t),smoothstep(1.35,2.1,x));return mix(c,vec3(1.,.98,.92),smoothstep(2.1,3.2,x));}
void main(){vec4 a=max(texelFetch(uT,ivec2(gl_FragCoord.xy),0),0.),m=texture(uM,gl_FragCoord.xy/uR);float s=a.r+a.b;vec2 p=gl_FragCoord.xy-uR*.5;float c=cos(uK.w),d=sin(uK.w);p=vec2(c*p.x+d*p.y,-d*p.x+c*p.y)/uK.z+uK.xy;
 float w=pautina(p)*max(min(sqrt(m.r)*.27,.34),uKraj),L=uK.z/uR.x*3.,z=.5+.5*(n2(p*L*2.1,3.)*.65+n2(p*L*5.3,5.)*.45); // крупные пятна: где-то глубокая темнота, где-то дымка
 float sl=1.-smoothstep(.5,2.2,a.r);a.r*=mix(1.,mix(.50,1.15,smoothstep(.22,.72,z)),sl);w*=mix(.4,1.4,smoothstep(.2,.75,z));a.r+=w;a.g=s>1e-4?a.g/s:m.g/max(m.r+m.b,1e-4);
 // сжатие яркости: вокруг яркого места свет прижат, поэтому нити видны и в гуще
 float faza=a.g,ad=1./(.52+m.r*1.4+m.r*m.r*.55);a.r*=ad;a.a*=ad;m.a*=ad;m.r*=ad;a.r*=a.r/(a.r+.55)*1.5;float r=a.r+m.r*.10,kr=a.b/(.5+m.b*.9);kr=kr*kr/(kr+.6)*1.1+m.b*.08;float t=clamp((a.a+m.a*.6)/max(a.r+m.r*.6,1e-3)*1.5,0.,1.);
 float x=pow(log(1.+r*1.45),1.15);x=x<.95?x:.95+(x-.95)/(1.+(x-.95)*.36);
 vec3 C=cvet(x,t);if(uCs>0.){vec2 q=p+sin(p.yx*vec2(23.,-19.)+sin(p*31.))*.016;C=mix(C,cvetU(x,t,texture(uC,(q-uCm.xy)/uCm.z+.5).rgb),uCs);}C+=vec3(.16,.07,.40)*m.r*.22;
 float y=log(1.+kr*3.);vec3 kc=vec3(.55,.02,.10)*min(y*1.6,1.);kc=mix(kc,vec3(1.,.12,.22),smoothstep(.25,.9,y));kc=mix(kc,vec3(1.,.52,.42),smoothstep(.9,1.8,y));kc=mix(kc,vec3(1.,.95,.86),smoothstep(1.8,2.9,y));C=C*(1.-.55*min(y,1.))+kc;
 o=vec4(C,faza)+(h2(gl_FragCoord.xy)-.5)/255.;}`;
// Свечение вокруг: мягко размытая маленькая копия, тоже один раз
const F_MYLO = `#version 300 es
precision highp float;uniform sampler2D uT;uniform vec2 uS;uniform float uKr;out vec4 o;void main(){vec4 a=vec4(0.);float w=0.;vec2 z=gl_FragCoord.xy*uKr;vec2 r=1./vec2(textureSize(uT,0));
 for(float i=-8.;i<=8.;i++){float g=exp(-i*i/22.);a+=min(texture(uT,(z+uS*i)*r),vec4(6.))*g;w+=g;}o=a/w;}`;
const V_KADR = `#version 300 es
precision highp float;uniform vec2 uR;uniform vec4 uK,uP0,uP1,uP2,uO0,uO1,uO2;out vec2 p,u0,u1,u2;
vec2 mesto(vec2 w,vec4 P,vec4 O){vec2 p=(w-P.xy)*P.z;float c=cos(P.w),s=sin(P.w);return vec2(c*p.x-s*p.y,s*p.x+c*p.y)/O.xy+.5;}
void main(){vec2 e=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),s=e*uR*.5;float c=cos(uK.w),d=sin(uK.w);p=vec2(c*s.x+d*s.y,-d*s.x+c*s.y)/uK.z+uK.xy;u0=mesto(p,uP0,uO0);u1=mesto(p,uP1,uO1);u2=mesto(p,uP2,uO2);gl_Position=vec4(e,0.,1.);}`;
// Кадр: до трёх снимков, от дальнего к ближнему. Живое здесь — импульс, дыхание, фронт роста, цвет.
const F_KADR = `#version 300 es
precision highp float;uniform vec2 uR;uniform float uT,uSila;in vec2 p,u0,u1,u2;uniform sampler2D uA0,uA1,uA2;uniform vec4 uO0,uO1,uO2; // размер снимка в точках, вес, —
uniform vec4 uF; // фронт роста: место, радиус, ширина (0 — нет); открывает третий снимок
uniform vec4 uI; // импульс: путь головы, длина хвоста, сила, точек холста на единицу
uniform vec3 uV,uY; // следующий бой и я: место, радиус на экране
out vec4 o;
float kraj(vec2 u,float v){vec2 d=min(u,1.-u);return v*smoothstep(0.,.05,min(d.x,d.y));}
void main(){vec4 a=texture(uA0,u0);a.rgb*=kraj(u0,uO0.z);if(uO1.z>0.){float k=kraj(u1,uO1.z);if(k>0.)a=mix(a,texture(uA1,u1),k);}
 float fr=0.;if(uO2.z>0.){float k=kraj(u2,uO2.z);if(uF.w>0.){vec2 e=p-uF.xy;float g=atan(e.y,e.x),d=length(e)*(1.+.11*sin(g*5.+1.)+.07*sin(g*13.)+.04*sin(g*29.));k*=smoothstep(uF.z,uF.z-uF.w,d);fr=exp(-pow((d-uF.z+uF.w*.6)/(uF.w*.6),2.));}if(k>0.)a=mix(a,texture(uA2,u2),k);}
 float d=uI.x-a.a,im=uI.z*(d>0.?exp(-d/uI.y):exp(-d*d*3e3));vec3 c=a.rgb;c*=.96+.04*sin(uT*.9+p.x*9.+p.y*7.);c+=c*(im*.9+fr*.8)+c.b*c.b*vec3(.5,.35,.3)*(im+fr);
 vec2 s=gl_FragCoord.xy-uR*.5,e=s-uV.xy;float ud=.85+.35*(.5+.5*sin(uT*2.4)),q=dot(e,e)/(uV.z*uV.z);if(q<40.)c+=vec3(1.,.07,.17)*.26*ud*max(0.,1./(1.+q*2.2)*exp(-q*.12)-.0001); // живой пульс красного
 e=s-uY.xy;q=dot(e,e)/(uY.z*uY.z);if(q<40.){float b=1.+.12*sin(uT*2.1);c+=vec3(.62,.72,1.)*.26*b/(1.+q*3.)*exp(-q*.15)+vec3(1.,.97,.9)*.16*b*exp(-q*6.);}
 if(uF.w>0.){float q=length(p-uF.xy)*uI.w/uV.z,b=smoothstep(.02,.06,uF.z)*smoothstep(.42,.05,uF.z);c+=(vec3(1.,.55,.28)/(1.+q*q*1.5)+vec3(1.,.93,.8)*exp(-q*q*4.))*b*1.3;} // вспышка: здесь только что родилась моя клетка
 o=vec4(c*uSila,1.);}`;

// Та же дорога жгута на стороне программы: от неё отходят боковые веточки
export const naZhgute = (ax, ay, bx, by, i1, i2, z, t, veer) => { const u = 1 - t, o = 3 * u * u * t * i1 + 3 * u * t * t * i2 + (veer ? t : Math.sin(Math.PI * t)) * (Math.sin(t * 5.6 + z * 1.7) * 0.042 + Math.sin(t * 12.6 + z * 2.9) * 0.011); return [ax + (bx - ax) * t - (by - ay) * o, ay + (by - ay) * t + (bx - ax) * o]; };
export function sozdatPole(canvas, K) {
  const g = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' }); if (!g) return null;
  if (!g.getExtension('EXT_color_buffer_float') && !g.getExtension('EXT_color_buffer_half_float')) return null; g.getExtension('EXT_float_blend');
  const prog = (v, f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const q = g.createShader(t); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(q)); g.attachShader(p, q); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i).name; u[a] = g.getUniformLocation(p, a); } return { p, u }; };
  const P = { zh: prog(V_ZHGUT, F_ZHGUT), ze: prog(V_ZERNO, F_ZERNO), uz: prog(V_UZEL, F_UZEL), sz: prog(V_LIST, F_SZHAT), my: prog(V_LIST, F_MYLO), ka: prog(V_KADR, F_KADR) };
  const tex = (w, h, fl, mip) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, mip || 1, fl ? g.RGBA16F : g.RGBA8, w, h); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_NEAREST : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return t; }, fb = g.createFramebuffer(), cel = (t, w, h) => { g.bindFramebuffer(g.FRAMEBUFFER, t && fb); if (t) g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); g.viewport(0, 0, w, h); };
  // Номера входов общие у жгутов и зёрен, поэтому хватает двух наборов: полосы и узлы
  const nabor = n => { const vao = g.createVertexArray(), buf = g.createBuffer(); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, buf); for (let i = 0; i < n; i++) { g.enableVertexAttribArray(i); g.vertexAttribDivisor(i, 1); } return { vao, buf, n, kol: 0 }; }, ZH = nabor(4), UZ = nabor(2), pusto = g.createVertexArray();
  const zalit = (N, d) => { g.bindBuffer(g.ARRAY_BUFFER, N.buf); g.bufferData(g.ARRAY_BUFFER, d, g.DYNAMIC_DRAW); N.kol = d.length / (N.n * 4); }, ot = (N, k) => { g.bindVertexArray(N.vao); g.bindBuffer(g.ARRAY_BUFFER, N.buf); for (let i = 0; i < N.n; i++) g.vertexAttribPointer(i, 4, g.FLOAT, false, N.n * 16, (k * N.n + i) * 16); };
  let W = 1, H = 1, tw = 1, th = 1, ochered = [], vse = null, kraj = 0; const svob = [], M8 = 8;
  const razmer = (w, h, dpr) => { W = canvas.width = Math.round(w * dpr); H = canvas.height = Math.round(h * dpr); for (const u of svob.splice(0)) ubit(u); ochered = []; tw = Math.round(W * K.zapas * K.plotno); th = Math.round(H * K.zapas * K.plotno); otpustit(); };
  const ramki = new Map(), ramka = (w, h) => { const k = w + 'x' + h; if (!ramki.has(k)) ramki.set(k, [tex(w, h, true, 4), ...[0, 1].map(() => tex(Math.ceil(w / M8), Math.ceil(h / M8), true))]); return ramki.get(k); }; // точная рамка нужна только пока снимок считается
  const ubit = u => { g.deleteTexture(u.a); };
  const otpustit = () => { for (const q of ramki.values()) q.forEach(t => g.deleteTexture(t)); ramki.clear(); };
  const vernut = u => { if (!u) return; ochered = ochered.filter(o => o !== u); if (u.w === tw && u.h === th && svob.length < 3) svob.push(u); else ubit(u); };
  // Заказ снимка: камера kam (x, y — середина, mas — точек холста на единицу, krug — поворот). Считается долями, чтобы кадр не встал.
  const zakaz = (kam, dolya = 1, vpered) => { if (dolya < 1) { const w = Math.ceil(tw * dolya / 8) * 8, h = Math.ceil(th * dolya / 8) * 8, u = { a: tex(w, h), w, h, kam: { ...kam, mas: kam.mas * K.plotno * w / tw }, shag: 0, gotov: false }; ochered[vpered ? 'unshift' : 'push'](u); return u; } const u = svob.pop() || { a: tex(tw, th), w: tw, h: th }; u.kam = { ...kam, mas: kam.mas * K.plotno }; u.shag = 0; u.gotov = false; ochered.push(u); return u; };
  const pachka = k => Math.round(110 * Math.min(5, Math.max(1, 1500 / k.mas))); // издали жгуты мелкие, их берём больше за раз
  // Одна доля работы. Возвращает true, пока есть что считать.
  const schitat = () => { const u = ochered[0]; if (!u) return false; const tw = u.w, th = u.h, mw = Math.ceil(tw / M8), mh = Math.ceil(th / M8), [hdr, m1, m2] = ramka(tw, th); if (!u.shag) zalit(ZH, otbor(u.kam, tw, th)); const Z = p => { g.useProgram(p.p); g.uniform4f(p.u.uK, u.kam.x, u.kam.y, u.kam.mas, u.kam.krug); g.uniform2f(p.u.uR, tw, th); }, PACHKA = pachka(u.kam), dolej = Math.ceil(ZH.kol / PACHKA);
    if (u.shag <= dolej) { cel(hdr, tw, th); if (!u.shag) { g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); } g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
      if (u.shag < dolej) { const k = u.shag * PACHKA, n = Math.min(PACHKA, ZH.kol - k); ot(ZH, k); Z(P.zh); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, shumT); g.uniform1i(P.zh.u.uH, 0); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 58, n); Z(P.ze); g.drawArraysInstanced(g.POINTS, 0, Math.round(K.zeren[0] * Math.min(4, Math.max(1, u.kam.mas / 900))), n); }
      else { ot(UZ, 0); Z(P.uz); g.uniform1f(P.uz.u.uN, K.zeren[1]); g.drawArraysInstanced(g.POINTS, 0, K.zeren[1], UZ.kol); }
      g.disable(g.BLEND); u.shag++; return true; }
    g.bindVertexArray(pusto); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, hdr); g.generateMipmap(g.TEXTURE_2D);
    // свечение: из готовой лесенки размеров в маленькую копию, два размытия
    g.useProgram(P.my.p); const my = (iz, v, sx, sy, kr) => { cel(v, mw, mh); g.bindTexture(g.TEXTURE_2D, iz); g.uniform2f(P.my.u.uS, sx, sy); g.uniform1f(P.my.u.uKr, kr); g.drawArrays(g.TRIANGLES, 0, 3); }; my(hdr, m1, M8, 0, M8); my(m1, m2, 0, 1, 1); my(m2, m1, 2.2, 0, 1); my(m1, m2, 0, 2.2, 1);
    cel(u.a, tw, th); Z(P.sz); g.uniform1i(P.sz.u.uM, 1); g.uniform1f(P.sz.u.uKraj, kraj); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, shumT); g.uniform1i(P.sz.u.uH, 2); g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, ott); g.uniform1i(P.sz.u.uC, 3); g.uniform4f(P.sz.u.uCm, ...ottK); g.uniform1f(P.sz.u.uCs, K.cvet.sila); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, hdr); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, m2); g.drawArrays(g.TRIANGLES, 0, 3); g.activeTexture(g.TEXTURE0);
    u.gotov = true; ochered.shift(); return ochered.length > 0; };
  const ott = g.createTexture(); let ottK = [0, 0, 1, 0]; const ottenki = (d, n, x, y, r) => { g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, ott); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, n, n, 0, g.RGBA, g.UNSIGNED_BYTE, d); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); ottK = [x, y, r, 0]; };
  const shumT = (() => { const t = g.createTexture(), d = new Uint8Array(65536); let s = 7; for (let i = 0; i < 65536; i++) { s = Math.imul(s ^ s >>> 15, s | 1) + 0x6D2B79F5 | 0; d[i] = (s ^ s >>> 14) >>> 7; } g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, g.R8, 256, 256, 0, g.RED, g.UNSIGNED_BYTE, d); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); return t; })();
  const set = (zh, uz, kr) => { vse = zh; zalit(UZ, uz); kraj = kr; };
  // В снимок идут только жгуты, которые в него попадают
  const otbor = (k, tw, th) => { const R2 = Math.hypot(tw, th) / 2 / k.mas, o = new Float32Array(vse.length); let n = 0; for (let i = 0; i < vse.length; i += 16) { const x = (vse[i] + vse[i + 2]) / 2 - k.x, y = (vse[i + 1] + vse[i + 3]) / 2 - k.y, l = Math.hypot(vse[i + 2] - vse[i], vse[i + 3] - vse[i + 1]) * 0.85 + vse[i + 6] * 2; if (x * x + y * y < (R2 + l) * (R2 + l)) { o.set(vse.subarray(i, i + 16), n); n += 16; } } return o.subarray(0, n); };
  // Кадр. sn — до трёх [снимок, вес]; S — живое: t, front, impuls, vrag, ya, sila
  const kadr = (kam, sn, S) => { cel(null, W, H); const p = P.ka, U = p.u; g.useProgram(p.p); g.bindVertexArray(pusto); g.uniform2f(U.uR, W, H); g.uniform4f(U.uK, kam.x, kam.y, kam.mas, kam.krug); g.uniform1f(U.uT, S.t); g.uniform1f(U.uSila, S.sila ?? 1);
    for (let i = 0; i < 3; i++) { const [u, v] = sn[i] || [sn[0][0], 0]; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, u.a); g.uniform1i(U['uA' + i], i); g.uniform4f(U['uP' + i], u.kam.x, u.kam.y, u.kam.mas, u.kam.krug); g.uniform4f(U['uO' + i], u.w, u.h, v, 0); }
    g.uniform4f(U.uF, ...(S.front || [0, 0, 0, 0])); g.uniform4f(U.uI, ...S.impuls, kam.mas); g.uniform3f(U.uV, ...S.vrag); g.uniform3f(U.uY, ...S.ya); g.drawArrays(g.TRIANGLES, 0, 3); g.activeTexture(g.TEXTURE0); };
  return { g, razmer, set, ottenki, zakaz, schitat, vernut, kadr, zhdut: () => ochered.length, razm: () => [W, H], otpustit, dozhdatsya: () => g.finish() };
}
;(globalThis.__sb || (globalThis.__sb = {}))['7598f2c'] = 1;
