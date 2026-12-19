'use strict';
/* レースの立体の景色。WebGL2 だけで描く。
   形と絵は race3d_data.js(R3DATA)に入っていて、レースの前に読み込む。
   ゲームの決まりは持たない。index.html から「道のどこに、どの向きで」をもらって描くだけ */
const R3=(()=>{
const LAP=Logic.LAP,W2=Math.PI*2,ST=1;
// コースごとの色。空の上、空の下(かすみ)、日の色、影の色、地面の明るさ
const LOOK=[
 {top:[.20,.50,.86],hor:[.80,.91,.97],sun:[1.10,1.02,.86],amb:[.52,.60,.70],side:[.40,.62,.26],kerb:[[.84,.18,.14],[.95,.95,.93]]},
 {top:[.10,.50,.84],hor:[.80,.94,.96],sun:[1.14,1.05,.88],amb:[.54,.62,.70],side:[.86,.76,.54],kerb:[[.10,.50,.72],[.95,.95,.93]]},
 {top:[.34,.50,.78],hor:[.98,.84,.66],sun:[1.22,.98,.72],amb:[.56,.52,.54],side:[.76,.42,.26],kerb:[[.90,.46,.10],[.96,.93,.86]]},
 {top:[.30,.54,.86],hor:[.87,.93,.99],sun:[1.02,1.00,.96],amb:[.60,.67,.80],side:[.90,.94,.99],kerb:[[.80,.16,.16],[.97,.97,.98]]}];
const SUN=(()=>{const v=[-.50,.70,-.46],l=Math.hypot(...v);return v.map(x=>x/l)})();
const PAINT=[[.80,.07,.05],[.98,.36,.03],[.02,.50,.42],[.96,.64,.04],[.03,.20,.70]];
// 車ごとの色 c(ないものは選んだ色)と金属っぽさ m、タイヤ t:[横, 前後, 大きさ, 幅, ホイールの割合]、ウイングを付ける所 w:[高さ, 前後, 大きさ](自前の羽がある車には付けない)
const XCAR={
 wedge:{t:[[.822,1.32,.9474,.923,.71],[.805,-1.28,.9605,1.095,.71]],w:[.9,-1.72,1]},
 sprinter:{t:[[.8,1.25,.9211,.925,.68],[.8,-1.22,.9211,.949,.68]],w:[.98,-1.62,.95]},
 box:{t:[[.8,1.28,.9737,.852,.66],[.8,-1.25,.9737,.852,.66]],w:[1.71,-1.55,.9]},
 comet:{t:[[.78,1.25,.9211,.885,.64],[.785,-1.2,.9211,.901,.64]]},
 arrow:{t:[[.818,1.36,.9605,.964,.72],[.8,-1.32,.9868,1.126,.72]],w:[.8,-1.82,1.04]},
 ae86:{c:[.8,.8,.78],t:[[.791,1.4577,.8921,.863,.64],[.791,-1.2543,.8921,.863,.64]],w:[1.1,-2.0,.9]},
 r34:{c:[.03,.12,.5],m:.55,t:[[.8106,1.4963,.9118,1.066,.7],[.8106,-1.302,.9118,1.066,.7]]},
 fd3s:{c:[.9,.56,.015],t:[[.8046,1.3322,.8898,1.024,.69],[.8046,-1.2626,.8898,1.051,.69]]},
 nsx:{c:[.72,.02,.02],t:[[.7875,1.2653,.8289,1.013,.68],[.8001,-1.3913,.8704,1.117,.68]]},
 p911:{c:[.46,.48,.52],m:.5,t:[[.787,1.3462,.8749,.969,.66],[.8153,-1.1303,.9036,1.206,.66]]},
 f40:{c:[.74,.018,.015],t:[[.805,1.235,.8289,1.117,.71],[.8,-1.215,.8684,1.365,.71]]},
 countach:{c:[.86,.84,.8],t:[[.82,1.175,.8026,1.034,.66],[.805,-1.29,.9079,1.371,.66]]},
 mustang:{c:[.03,.085,.26],m:.5,t:[[.788,1.545,.8809,.909,.63],[.788,-1.2803,.8809,.909,.63]],w:[1.0,-2.02,.92]},
 mini:{c:[.62,.022,.018],t:[[.7589,1.2524,.8321,.828,.58],[.7589,-1.2722,.8321,.828,.58]],w:[1.38,-.98,.74]},
 beetle:{c:[.28,.52,.55],t:[[.7458,1.3956,.9664,.71,.62],[.7458,-1.3164,.9664,.71,.62]],w:[1.3,-1.3,.6]},
 jimny:{c:[.58,.64,.07],t:[[.782,1.2995,1.0441,.751,.6],[.782,-1.288,1.0441,.751,.6]],w:[1.78,-1.32,.7]},
 bus:{c:[.07,.38,.37],t:[[.7791,1.2508,.9205,.725,.6],[.7791,-1.2932,.9205,.725,.6]],w:[1.9,-1.55,.78]}};
let gl=null,cv=null,P={},B={},T={},M={},uv=null,ok=false,err='',loading=null,data=null,aw=1,ah=1,rs=1;
let FB=null,crs=0,tab=null,tabN=0,tab0=-80,props=[],things=null,VP=new Float32Array(16),cam={sx:0,sy:0,x:0,y:0,z:0,R:[1,0,0],U:[0,1,0],F:[0,0,1],fx:1,fy:1};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mixn=(a,b,t)=>a+(b-a)*t,sm=Logic.smooth;

/* ---------- シェーダー ---------- */
const HEAD=`#version 300 es
precision highp float;precision highp int;
`,FOG=`uniform vec3 uHor,uSun,uAmb,uSunD,uCam;uniform float uTime;
vec3 fog(vec3 c,vec3 w){float d=distance(w,uCam);float f=1.-exp(-pow(max(0.,d-30.)/185.,1.6));return mix(c,uHor,clamp(f,0.,1.));}
`;
const SH={
// 道と地面
road:[`in vec3 p;in vec2 q;out vec3 w;out vec2 ud;uniform mat4 VP;void main(){w=p;ud=q;gl_Position=VP*vec4(p,1.);}`,
FOG+`in vec3 w;in vec2 ud;out vec4 o;uniform sampler2D tTar,tGr;uniform vec3 uSide,uK0,uK1;uniform int uC;uniform float uLap;
float box(float x,float a,float b,float e){return smoothstep(a-e,a+e,x)*(1.-smoothstep(b-e,b+e,x));}
void main(){float u=ud.x,d=ud.y,a=abs(u);float eu=fwidth(u)*.75+.004,ed=fwidth(d)*.75+.004;
 vec3 g0=texture(tGr,w.xz*.13).rgb,g1=texture(tGr,w.zx*.021+.3).rgb;vec3 c=g0*mix(vec3(1.),g1*2.,.55);
 float dist=distance(w,uCam);
 if(uC==0){float s=smoothstep(-.1,.1,sin(d*.5236));c*=mix(1.,mix(.90,1.09,s),smoothstep(46.,20.,a));}
 if(uC==1&&u>24.){float sh=u-31.-sin(d*.05)*2.-sin(d*.13+1.)*.8-sin(uTime*.9+d*.02)*.7;float sea=smoothstep(-.3,.3,sh);
  vec3 V=normalize(uCam-w);vec2 n=(texture(tGr,w.xz*.05+uTime*.012).rg+texture(tGr,w.zx*.11-uTime*.017).rg-1.)*.55;vec3 N=normalize(vec3(n.x,1.,n.y));
  float fr=pow(1.-max(0.,dot(N,V)),4.);vec3 s=mix(mix(vec3(.16,.66,.68),vec3(.03,.34,.56),smoothstep(0.,26.,sh)),uHor*1.02,fr*.8);s+=pow(max(0.,dot(reflect(-V,N),uSunD)),90.)*.9;
  float foam=exp(-pow((sh-.6)*1.1,2.))*.9+.35*exp(-pow((sh-5.5-sin(d*.11+uTime)*1.2)*.9,2.));s=mix(s,vec3(1.),clamp(foam*(.6+g0.r*.7),0.,1.));c=mix(mix(c,c*.72,smoothstep(-3.,0.,sh)),s,sea);}
 float sh2=1.;
 // 路肩とアスファルト
 float lf=fract(d/LAPN)*LAPN;
 vec3 t=texture(tTar,vec2(u,d)*.21).rgb;vec3 t2=texture(tTar,vec2(u,d)*.043).rgb;
 vec3 tar=(vec3(.270,.285,.325)+(t-.5)*.34+(t2-.5)*.16);
 // 走った跡と、にじんだ色
 float m1=exp(-pow((a-3.1-sin(d*.018)*1.2)*1.1,2.)),m2=exp(-pow((u+sin(d*.011+2.)*3.)*.8,2.));tar*=1.-.17*m1-.12*m2;
 if(uC==3)tar=mix(tar,vec3(.80,.85,.92),smoothstep(.55,.9,t2.r*1.1+smoothstep(5.,8.5,a)*.42)*.75);
 if(uC==2)tar=mix(tar,uSide*.9,smoothstep(.62,1.,t2.g+smoothstep(4.5,8.5,a)*.40)*.55);
 if(uC==1)tar=mix(tar,uSide*.95,smoothstep(.66,1.,t2.g+smoothstep(5.5,8.5,a)*.36)*.5);
 vec3 wh=vec3(.93,.93,.91)*(.86+.22*t.r);
 float dash=box(abs(u)-2.67,-.09,.09,eu)*box(fract(d/9.)*9.,1.,5.,ed);tar=mix(tar,wh,dash*.85);
 tar=mix(tar,wh,box(a,7.35,7.58,eu));
 // スタートの市松
 float ck=step(.5,fract(u*.5))==step(.5,fract(lf*.5))?1.:0.;tar=mix(tar,mix(vec3(.07),vec3(.95),ck),box(lf,.0,3.,ed)*(1.-smoothstep(7.2,7.4,a)));
 float kb=box(a,8.,9.15,eu);float ks=smoothstep(-ed*.7,ed*.7,abs(fract(d/4.)-.5)*4.-1.);vec3 kc=mix(uK0,uK1,ks)*(.9+.2*t.g)*(1.05-.18*smoothstep(8.,9.1,a));
 float sd=smoothstep(12.6,9.4,a+(g0.r-.5)*3.);vec3 sc=mix(c,mix(uSide*.82,vec3(.42,.40,.37),uC==0?.7:.15)*(.75+.5*g0.g),sd*(uC==3?.25:.8));
 c=mix(sc,tar,1.-smoothstep(8.-eu,8.+eu,a));c=mix(c,kc,kb);c*=1.-.28*exp(-pow((a-9.25)*5.,2.));
 vec3 N=normalize(cross(dFdx(w),dFdy(w)));if(N.y<0.)N=-N;float nl=max(0.,dot(N,uSunD));float l=a<12.?.72:mix(.72,nl,.85);
 c*=uAmb*.72+uSun*l*.92;
 // 日の照り返し(アスファルト)
 if(a<8.){vec3 V=normalize(uCam-w);float fr=pow(1.-max(0.,V.y),5.);c=mix(c,uHor*.95,fr*.34*(.6+t2.r*.7));}
 o=vec4(fog(c,w),1.);}`],
// ガードレール
rail:[`in vec3 p;in vec2 q;out vec3 w;out vec2 ud;uniform mat4 VP;void main(){w=p;ud=q;gl_Position=VP*vec4(p,1.);}`,
FOG+`in vec3 w;in vec2 ud;out vec4 o;uniform vec3 uK0,uK1;void main(){float v=ud.x,d=ud.y;float post=step(abs(fract(d/4.)-.5),.028);if(v<.42&&post<.5)discard;
 float e=fwidth(d)*.7+.004;float b=smoothstep(-e,e,abs(fract(d/8.)-.5)*8.-2.);float k=(v-.42)/.58;vec3 c=mix(uK0,uK1,b)*.95;float f=.70+.42*sin(k*9.42+.6);c*=f;c+=.25*pow(max(0.,sin(k*9.42)),6.);if(v<.42)c=vec3(.30,.32,.36);c*=uAmb*.6+uSun*.62;o=vec4(fog(c,w),1.);}`],
// 道にはりつく絵: 影、加速床、ぬかるみ、すべった跡
decal:[`in vec3 p;in vec4 q;in vec4 c;out vec3 w;out vec4 uq,k;uniform mat4 VP;void main(){w=p;uq=q;k=c;gl_Position=VP*vec4(p,1.);gl_Position.z-=.0006*gl_Position.w;}`,
FOG+`in vec3 w;in vec4 uq,k;out vec4 o;uniform sampler2D tGr;uniform int uC;
void main(){vec2 q=uq.xy;float t=uq.z;vec4 c;
 if(t<.5){vec2 a=abs(q)-uq.w;float d=length(max(a,0.))/(1.-uq.w);float s=1.-smoothstep(0.,1.,d);c=vec4(k.rgb,k.a*s*s*(3.-2.*s));o=vec4(mix(c.rgb,uHor,0.)*c.a,c.a);return;}
 else if(t<1.5){float y=q.y*8.-uTime*3.2+abs(q.x)*1.1;float e=fwidth(y)+.01;float s=smoothstep(.5-e,.5+e,abs(fract(y)-.5)*2.);float ed=smoothstep(.0,.05,1.-abs(q.x));float bd=smoothstep(.86,.90,abs(q.x))+smoothstep(.97,.985,abs(q.y*2.-1.));
  vec3 a=mix(vec3(.10,.12,.18),mix(vec3(1.,.50,.06),vec3(1.,.78,.16),fract(y*.5)>.5?1.:0.),s);a=mix(a,vec3(.96,.96,.93),clamp(bd,0.,1.));c=vec4(a*1.05*(uAmb*.5+uSun*.7),ed);}
 else if(t<2.5){float n=texture(tGr,w.xz*.11).r+texture(tGr,w.zx*.31).g*.5-.75;float r=length(q)+n*.75;float a=smoothstep(1.,.86,r);vec3 V=normalize(uCam-w);vec2 nn=(texture(tGr,w.xz*.19).rg-.5)*.5;vec3 N=normalize(vec3(nn.x,1.,nn.y));float fr=.06+pow(1.-max(0.,dot(N,V)),3.)*.75;vec3 b=uC==0?vec3(.26,.17,.10):uC==1?vec3(.12,.34,.42):uC==2?vec3(.34,.17,.09):vec3(.93,.96,1.);
  b*=.75+.6*smoothstep(1.,.5,r);b*=uAmb*.6+uSun*.6;if(uC==3){b*=.82+.3*smoothstep(.2,.9,r)+n*.35;}else b=mix(b,mix(uHor,vec3(.5,.7,.9),.4),fr*smoothstep(.92,.7,r));b=mix(b,b*.55,smoothstep(.80,.95,r)*(uC==3?.15:.8));c=vec4(b,a*(uC==3?.97:.95));}
 else{c=vec4(k.rgb,k.a*(1.-smoothstep(.6,1.,abs(q.x))));}
 o=vec4(fog(c.rgb,w)*c.a,c.a);}`],
// 立体(車、台、作業車など)
mesh:[`in vec3 p;in vec2 ma;in vec3 n;in vec3 c;uniform mat4 VP,MM;uniform float uS;uniform vec3 uK;out vec3 w,N,C,L;out float ao;flat out int mt;void main(){L=p*uS;if(uK.z>0.){float r=length(L.yz);L.yz*=(.38-(.38-r)*uK.x)/r;L.x*=uK.y;}vec4 a=MM*vec4(L,1.);w=a.xyz;N=mat3(MM)*n;C=c;ao=ma.y;mt=int(ma.x+.5);gl_Position=VP*a;}`,
FOG+`in vec3 w,N,C,L;in float ao;flat in int mt;out vec4 o;uniform vec3 uTop,uSide,uPaint;uniform float uAl,uBr,uShade,uMet,uGl;
// まわりの景色のうつりこみ。空、雲のすじ、遠くの木立、地面
vec3 env(vec3 r){float y=r.y,a=atan(r.x,r.z);vec3 s=mix(uHor*1.05,uTop*1.02,smoothstep(.02,.80,y));s+=vec3(1.,.97,.92)*smoothstep(.22,.34,y+.05*sin(a*3.+1.))*smoothstep(.62,.46,y+.05*sin(a*2.))*.42;s+=uSun*.35*pow(max(0.,dot(r,uSunD)),8.);
 float tr=.045+.030*sin(a*5.)+.018*sin(a*13.+1.)+.010*sin(a*31.);vec3 t=uSide*.26+uHor*.10;vec3 g=mix(uHor*.55,mix(uSide*.34,vec3(.15,.16,.19),.6),smoothstep(0.,-.30,y));s=mix(t,s,smoothstep(tr-.02,tr+.03,y));return mix(g,s,smoothstep(-.025,.015,y));}
vec3 soft(vec3 r){return mix(mix(uSide*.30,vec3(.16,.17,.20),.5),mix(uHor,uTop,smoothstep(0.,.9,r.y)),smoothstep(-.35,.35,r.y));}
void main(){vec3 n=normalize(N),V=normalize(uCam-w),gn=normalize(cross(dFdx(w),dFdy(w)));if(dot(gn,V)<0.)gn=-gn;bool bk=dot(n,gn)<-.05;if(bk)n=-n;if(dot(n,V)<0.)n=normalize(n-dot(n,V)*V*1.02);float nl=max(0.,dot(n,uSunD)),nv=max(0.,dot(n,V));vec3 R=reflect(-V,n);float fr=pow(1.-nv,5.);vec3 amb=uAmb*(.62+.48*n.y)+uSide*.14*max(0.,-n.y+.3);float A=ao;vec3 c;float rs=max(0.,dot(R,uSunD)),sp=pow(rs,420.)*2.2+pow(rs,60.)*.10;float sun=nl*uShade*smoothstep(.10,.5,A);float F=.04+.96*fr,oc=smoothstep(.15,.75,A);
 if(uGl>.5){float al=mt==2?.50:.10;vec3 q=env(R)*(mt==2?F*1.15+.02:F+.03)+sp*uShade*.9;vec3 ti=mt==2?vec3(.030,.040,.045)*(uAmb+uSun*nl):vec3(.5)*(uAmb+uSun*nl);al=max(al,min(1.,F));o=vec4(fog(ti*al+q,w),al)*uAl;return;}
 if(bk&&(mt==0||mt==5||mt==14)){c=vec3(.045,.047,.055)*(amb+uSun*sun*.6);}
 else if(mt==0||mt==5||mt==14){vec3 b=mt==0?uPaint:mt==14?C:vec3(.90,.90,.87);float me=mt==0?uMet:0.;c=b*(amb*A*.95+uSun*sun*.98)*(1.-.30*me);c+=b*me*(soft(R)*.55*A+uSun*pow(rs,9.)*.75*uShade)*(.35+.65*nv);c+=env(R)*F*oc+sp*uShade*oc;}
 else if(mt==2){c=mix(vec3(.018,.028,.045),env(R)*.95,.14+.72*fr)*(.45+.55*A)+sp*uShade;}
 else if(mt==3){c=env(R)*vec3(.80,.82,.85)*(.25+.80*A)+sp*uShade*A+vec3(.03)*A;}
 else if(mt==12){c=C*(amb*A*.75+uSun*sun*.75)+C*(soft(R)*.55+env(R)*.18)*A+C*uSun*pow(rs,14.)*.5*uShade*A;}
 else if(mt==4){float g=.5+.5*abs(fract(L.y*34.)-.5)*2.;c=vec3(.52,.012,.015)*(amb*A+uSun*sun)*g+vec3(1.,.07,.04)*(.07+uBr*1.5)+env(R)*F*1.1*oc+sp*uShade;}
 else if(mt==11){float g=.6+.4*abs(fract(L.y*34.)-.5)*2.;c=vec3(.95,.34,.02)*(amb*A+uSun*sun)*g+env(R)*F*1.1*oc+sp*uShade;}
 else if(mt==6){c=vec3(.95,.93,.82)*(.55+.5*nl)+env(R)*.25;}
 else if(mt==9){c=vec3(1.,.66,.12)*(amb*.8+uSun*sun*.75)+env(R)*vec3(1.,.74,.28)*(.42+.4*fr)+sp*1.6;}
 else if(mt==8){c=vec3(.045,.047,.054)*(amb*A*1.5+uSun*sun*1.6)+soft(R)*(.02+.12*fr)*A;}
 else if(mt==1){c=vec3(.05,.053,.062)*(amb*A+uSun*sun)+env(R)*(.02+.18*fr)*A*A;}
 else if(mt==13){c=C*(amb*A+uSun*sun);}
 else{c=C*(amb*A*.95+uSun*sun*.95)+env(R)*(.02+.16*fr)*A;}
 o=vec4(fog(c,w),1.)*uAl;}`],
// 車をのせる台。uN は台の種類
disc:[`in vec3 p,n;uniform mat4 VP;uniform vec3 uO;uniform float uA;out vec3 w,N,L;void main(){L=p;w=p+uO;N=n;gl_Position=VP*vec4(w,1.);}`,
FOG+`in vec3 w,N,L;out vec4 o;uniform sampler2D tGr;uniform vec3 uTop,uSide;uniform int uN;uniform float uA,uCar;
vec3 env(vec3 r){vec3 s=mix(uHor*1.04,uTop,smoothstep(.02,.75,r.y));return mix(mix(uSide*.4,vec3(.17,.18,.21),.5),s,smoothstep(-.05,.05,r.y));}
void main(){vec3 n=normalize(N),V=normalize(uCam-w),R=reflect(-V,n);bool top=n.y>.5;float r=length(L.xz),an=atan(L.z,L.x);float c0=cos(uA),s0=sin(uA);vec2 q=mat2(c0,-s0,s0,c0)*L.xz;
 float e=fwidth(r)*.8+.002;vec3 g=texture(tGr,q*.31).rgb;vec3 c;float m=0.,sp=60.;
#define LN(x,a) (1.-smoothstep(a,a+e,abs(x)))
 if(uN==0){c=vec3(.60,.63,.68)*(.92+.16*fract(sin(floor(r*90.)*12.9)*43.7));c*=1.-.5*max(LN(r-2.16,.012),LN(r-1.25,.012));float k=.5236,a2=mod(atan(q.y,q.x)+k*.5,k)-k*.5;vec2 b=vec2(r*cos(a2)-2.40,r*sin(a2));c=mix(c,vec3(.24,.26,.31),1.-smoothstep(.075,.085,length(b)));c=mix(c,vec3(.95),1.-smoothstep(.045,.055,length(b)));m=.45;}
 else if(uN==1){vec2 k=q/.46;vec2 f=fwidth(k);vec2 a=smoothstep(-f,f,abs(fract(k*.5)-.5)*2.-.5);c=mix(vec3(.90),vec3(.06,.065,.08),abs(a.x-a.y));c=mix(c,vec3(.86,.14,.10),smoothstep(2.44-e,2.44+e,r));m=.10;}
 else if(uN==2){float k=q.y/.34,i=floor(k);float x=q.x+sin(i*7.3)*2.;c=mix(vec3(.60,.36,.17),vec3(.76,.50,.26),fract(sin(i*41.3)*917.));c*=.86+.20*sin(x*2.2+sin(q.y*38.)*1.4+i)+.20*(texture(tGr,vec2(q.x*.09,q.y*1.7)).g-.5);float ew=fwidth(k);c*=1.-.65*(1.-smoothstep(.03,.03+ew,min(fract(k),1.-fract(k))));c*=1.-.6*LN(fract(x/1.9)*1.9-.02,.014);m=.07;}
 else if(uN==3){vec3 t=texture(tGr,q*.42).rgb;c=t*vec3(.95,1.05,.75)*mix(.86,1.12,step(.5,fract(q.x*.75)));vec2 k=floor(q*2.6),h=fract(sin(vec2(dot(k,vec2(12.9,78.2)),dot(k,vec2(39.3,11.1))))*437.5);float d=length(fract(q*2.6)-.25-h*.5);if(h.x*h.y>.22){c=mix(vec3(.98,.98,.95),c,smoothstep(.10,.13,d));c=mix(vec3(1.,.76,.16),c,smoothstep(.035,.055,d));}sp=0.;}
 else if(uN==4){c=vec3(.62,.07,.09)*(.82+.36*g.g);float gd=max(LN(r-2.36,.05),LN(r-2.18,.018));float k=.3927,a2=mod(atan(q.y,q.x)+k*.5,k)-k*.5;vec2 b=abs(vec2(r*cos(a2)-1.72,r*sin(a2)));gd=max(gd,1.-smoothstep(.15,.16,b.x+b.y));c=mix(c,vec3(.95,.70,.26),gd);sp=0.;}
 else{c=vec3(.96,.70,.22)*(.94+.10*sin(atan(q.y,q.x)*32.));c*=1.-.35*max(LN(r-2.28,.015),LN(r-1.3,.015));m=.62;}
 if(!top){vec3 b=uN==0?vec3(.34,.37,.44):uN==1?vec3(.78,.12,.09):uN==2?vec3(.42,.24,.11):uN==3?vec3(.40,.27,.16):uN==4?vec3(.36,.05,.07):vec3(.80,.55,.14);c=b*(.86+.14*smoothstep(-.1,.1,sin(an*48.)));if(uN==3)c=mix(c,vec3(.30,.52,.16),smoothstep(.20,.26,L.y));}
 float nl=max(0.,dot(n,uSunD)),fr=pow(1.-max(0.,dot(n,V)),5.);float sh=1.;
 if(top&&uCar>0.){vec2 a=abs(q-vec2(0.,0.))-vec2(.72,1.95);float d=length(max(a,0.))+min(max(a.x,a.y),0.);sh=1.-uCar*.72*(1.-smoothstep(-.30,.42,d));}
 vec3 l=uAmb*(.60+.42*n.y)*mix(1.,sh,.8)+uSun*nl*.86*sh;c=c*l*(1.-m*.75)+env(R)*c*m*1.25*sh+env(R)*fr*.35*sh;if(sp>0.)c+=pow(max(0.,dot(R,uSunD)),sp)*.5*sh*(m+.15);
 c*=1.-.45*smoothstep(.10,0.,L.y)*(top?0.:1.);o=vec4(fog(c,w),1.);}`],
// 木や看板、けむり(1枚絵)
spr:[`in vec3 p;in vec2 t;in vec4 c;out vec3 w;out vec2 q;out vec4 k;uniform mat4 VP;void main(){w=p;q=t;k=c;gl_Position=VP*vec4(p,1.);}`,
FOG+`in vec3 w;in vec2 q;in vec4 k;out vec4 o;uniform sampler2D tA;uniform float uFog;void main(){vec4 c=texture(tA,q);c*=k.a;if(c.a<.012)discard;vec3 b=c.rgb/max(c.a,.001)*k.rgb;b=mix(b,fog(b,w),uFog);o=vec4(b*c.a,c.a);}`],
sky:[`in vec2 p;out vec2 q;uniform vec2 uSh;void main(){q=p-uSh;gl_Position=vec4(p,.99999,1.);}`,
`in vec2 q;out vec4 o;uniform vec3 uHor,uTop,uSunD,uR,uU,uF;uniform vec2 uFxy;uniform sampler2D tM;uniform int uPass;void main(){vec3 r=normalize(uF+uR*q.x/uFxy.x+uU*q.y/uFxy.y);float el=asin(clamp(r.y,-1.,1.));
 if(uPass==0){vec3 c=mix(uHor,uTop,pow(clamp(el*1.35,0.,1.),.62));float s=max(0.,dot(r,uSunD));c+=vec3(1.,.92,.74)*(pow(s,6.)*.16+pow(s,900.)*2.);o=vec4(c,1.);return;}
 float az=atan(r.x,r.z)/3.14159265;float v=(el+.050)/.3927;vec4 m=texture(tM,vec2(az,1.-v));if(v>.995)m=vec4(0.);if(v<0.02)m=texture(tM,vec2(az,.98));o=m;}`],
post:[`in vec2 p;out vec2 q;void main(){q=p*.5+.5;gl_Position=vec4(p,0.,1.);}`,
`in vec2 q;out vec4 o;uniform sampler2D tS;uniform vec2 uC0;uniform float uB,uAs,uFl;void main(){vec2 v=q-uC0;float r=length(v*vec2(min(uAs,.80),1.)*vec2(1.5,1.));float m=smoothstep(.24,.75,r);vec3 c=texture(tS,q).rgb;
 if(uB>.002){float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);vec3 s=vec3(0.);float z=uB*m;for(int i=0;i<9;i++){s+=texture(tS,q-v*z*(float(i)+n)/9.).rgb;}c=mix(c,s/9.,smoothstep(0.,.04,m));}
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.10);c=mix(c,c*c*(3.-2.*c),.22);vec2 e=q-.5;c*=1.-dot(e,e)*.42;c+=uFl;o=vec4(c,1.);}`]};
function prog(n){const[v,f]=SH[n],mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,HEAD+s.replace(/LAPN/g,LAP.toFixed(1)));gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(n+': '+gl.getShaderInfoLog(o));return o};const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,v));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(n+': '+gl.getProgramInfoLog(p));const u={},k=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<k;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}const at={},m=gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);for(let i=0;i<m;i++){const a=gl.getActiveAttrib(p,i);at[a.name]=gl.getAttribLocation(p,a.name)}return{p,u,at}}
// 毎フレーム書きかえる頂点の入れ物。f: [名前, 数] の並び(全部 float)
function dyn(pr,f,max,quads){const st=f.reduce((a,x)=>a+x[1],0),vao=gl.createVertexArray(),vb=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,max*st*4,gl.DYNAMIC_DRAW);let o=0;for(const[n,k]of f){const l=pr.at[n];if(l!==undefined){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,k,gl.FLOAT,false,st*4,o*4)}o+=k}
 const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);if(quads){const q=max/4,a=new Uint16Array(q*6);for(let i=0;i<q;i++)a.set([0,1,2,2,1,3].map(k=>k+i*4),i*6);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,a,gl.STATIC_DRAW)}gl.bindVertexArray(null);return{vao,vb,ib,st,a:new Float32Array(max*st),n:0,max}}
const up=b=>{gl.bindVertexArray(b.vao);gl.bindBuffer(gl.ARRAY_BUFFER,b.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,b.a,0,b.n*b.st)};
const img=s=>new Promise((y,n)=>{const i=new Image();i.onload=()=>y(i);i.onerror=n;i.src=s});
function tex(src,{rep=false,srepeat=false,pre=false}={}){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,rep||srepeat?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,rep?gl.REPEAT:gl.CLAMP_TO_EDGE);
 const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x&&rep)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t}

/* ---------- 読み込み ---------- */
const BOARD=[['ミニレース','#D8362F','#FFFFFF'],['ミナ整備所','#178F81','#FFFFFF'],['ガレージ ハヤト','#F5BC2B','#1B2142'],['ケン タイヤ','#24316A','#FFD45A'],['ソラ ドリンク','#EE6C1B','#FFFFFF']];
let IM=null;
// 看板の文字は、その場で書いて1枚の絵に足す
function atlas(){const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d');x.drawImage(IM.atlas,0,0);const F="'Dela Gothic One','M PLUS Rounded 1c',sans-serif";uv={...data.uv};let y=data.free;
 const slot=(n,w,h,f,X=0)=>{x.save();x.beginPath();x.rect(X,y,w,h);x.clip();x.translate(X,y);f(x,w,h);x.restore();uv[n]=[X+1,y+1,w-2,h-2]};x.textAlign='center';x.textBaseline='middle';
 slot('gate0',1024,112,(x,w,h)=>{x.fillStyle='#1B2142';x.fillRect(0,0,w,h);for(let i=0;i<10;i++)for(let k=0;k<4;k++){x.fillStyle=(i+k)%2?'#F6F4EE':'#14182C';x.fillRect(i*28,k*28,28,28);x.fillRect(w-280+i*28,k*28,28,28)}x.fillStyle='#FFFFFF';x.font='58px '+F;x.fillText('ミニレース',w/2,h/2+3,440)});
 slot('gate1',1024,112,(x,w,h)=>{x.fillStyle='#D8362F';x.fillRect(0,0,w,h);x.fillStyle='#FFFFFF';x.font='54px '+F;x.fillText(Logic.COURSES[crs].name,w/2,h/2+3,520);for(const s of[0,1])for(let i=0;i<3;i++){x.save();x.translate(s?w-60-i*56:60+i*56,h/2);x.scale(s?-1:1,1);x.beginPath();x.moveTo(-16,-28);x.lineTo(10,0);x.lineTo(-16,28);x.lineTo(2,28);x.lineTo(28,0);x.lineTo(2,-28);x.fill();x.restore()}},1024);y+=114;
 BOARD.forEach(([t,b,f],i)=>slot('bd'+i,400,80,(x,w,h)=>{x.fillStyle=b;x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.14)';x.fillRect(0,0,w,h*.42);x.strokeStyle=f;x.lineWidth=5;x.strokeRect(7,7,w-14,h-14);x.fillStyle=f;x.font='40px '+F;x.fillText(t,w/2,h/2+3,w-50)},i*404));y+=82;
 for(const s of[1,-1])slot(s>0?'arR':'arL',256,100,(x,w,h)=>{x.fillStyle='#F6C21E';x.fillRect(0,0,w,h);x.fillStyle='#16192A';for(let i=0;i<3;i++){x.save();x.translate(w/2+(i-1)*76,h/2);x.scale(s,1);x.beginPath();x.moveTo(-28,-40);x.lineTo(4,-40);x.lineTo(34,0);x.lineTo(4,40);x.lineTo(-28,40);x.lineTo(2,0);x.fill();x.restore()}},s>0?0:258);
 slot('puff',100,100,(x,w)=>{const r=Logic.rng(5);for(let i=0;i<34;i++){const a=r()*W2,d=r()*24,z=16+r()*12,X=50+d*Math.cos(a),Y=50+d*Math.sin(a),g=x.createRadialGradient(X,Y,0,X,Y,z);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w)}},520);
 slot('dot',100,100,(x,w)=>{const g=x.createRadialGradient(50,50,0,50,50,48);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w)},624);
 slot('one',20,20,(x,w)=>{x.fillStyle='#fff';x.fillRect(0,0,w,w)},730);
 for(const k in uv)uv[k]=uv[k].slice(0,4).map(v=>v/2048).concat(uv[k].slice(4));return c}
async function load(){if(loading)return loading;return loading=(async()=>{
 if(!window.R3DATA)await new Promise((y,n)=>{const s=document.createElement('script');s.src='assets/race3d_data.js';s.onload=y;s.onerror=()=>n(Error('絵の読み込みに失敗'));document.head.append(s)});
 data=window.R3DATA;IM={};await needCar('sprinter');await Promise.all(Object.entries(data.img).map(async([k,s])=>IM[k]=await img(s)));const b=atob(data.mesh);const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);data.bin=u.buffer;return true})().catch(e=>{loading=null;err=e.message;throw e})}
function boot(canvas){if(cv)return ok;cv=canvas;gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl){err='この端末では、立体の画面を描けません';return false}
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false});cv.addEventListener('webglcontextrestored',()=>{FB=null;build();useCourse(crs)});build();return ok}
// 車は、1台ずつ別の js(assets/car/)に分けて、使う前に読み込む。スプリンターだけは、代わりに出す車なので必ず先に読む
const XC={},wait={};
// 車の形は右半分だけを持っていて、ここで左半分をうつして作る。q: [右半分, 左右でちがう部品, ホイール] それぞれ [点の数, ふつうの面, ガラスの面]
function addCar2(n,mx,q,b64){const b=atob(b64),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);let o=0;const B=q.map(([v,i,g])=>{const r=[u.subarray(o,o+v*16),new Uint16Array(u.buffer,o+v*16,i+g),v,i,g];o+=v*16+((i+g)*2+3&~3);return r});
 const join=(id,L)=>{const vn=L.reduce((a,x)=>a+x[2],0),k=L.reduce((a,x)=>a+x[3],0),g=L.reduce((a,x)=>a+x[4],0),a=new ArrayBuffer(vn*16+(k+g)*2),V=new Uint8Array(a,0,vn*16),I=new Uint16Array(a,vn*16);let vo=0,io=0,go=k;for(const[v,ix,c,i,gi,m]of L){V.set(v,vo*16);if(m){const p=new Int16Array(a,vo*16,c*8),e=new Int8Array(a,vo*16,c*16);for(let j=0;j<c;j++){p[j*8]=-p[j*8];e[j*16+8]=-e[j*16+8]}}for(let j=0;j<i+gi;j+=3){const t=j<i?io+j:go+j-i;I[t]=ix[j]+vo;I[t+1]=ix[j+(m?2:1)]+vo;I[t+2]=ix[j+(m?1:2)]+vo}vo+=c;io+=i;go+=gi}XC[id]=[a,mx,0,vn,vn*16,k,g];if(ok)putMesh(id,...XC[id])};
 join(n,[B[0],[...B[0],1],B[1]]);if(B[2])join('rim_'+n,[B[2]])}
function needCar(id){const n=String(id).replace('body_','');if(!XCAR[n]||XC[n])return Promise.resolve();return wait[n]||(wait[n]=new Promise((y,e)=>{const s=document.createElement('script');s.src='assets/car/'+n+'.js';s.onload=y;s.onerror=()=>{wait[n]=null;s.remove();e(Error('車の読み込みに失敗'))};document.head.append(s)}))}
function build(){P={};for(const n in SH)P[n]=prog(n);M={};for(const[n,...q]of data.hd)putMesh(n,data.bin,...q);for(const n in XC)putMesh(n,...XC[n]);buildRest()}
function putMesh(n,bin,mx,vo,vn,io,k,kg=0){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const a=gl.createBuffer(),pr=P.mesh.at;gl.bindBuffer(gl.ARRAY_BUFFER,a);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(bin,vo,vn*16),gl.STATIC_DRAW);const at=(l,c,t,nm,o)=>{if(l===undefined)return;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,t,nm,16,o)};
  at(pr.p,3,gl.SHORT,true,0);at(pr.n,3,gl.BYTE,true,8);at(pr.c,3,gl.UNSIGNED_BYTE,true,12);const b=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(bin,io,(k+kg)*2),gl.STATIC_DRAW);
  // 材質の番号はそのまま、影は 0〜1 にしたいので、別の入れ物に分けて渡す
  const s=new Uint8Array(bin,vo,vn*16),f=new Float32Array(vn*2);for(let i=0;i<vn;i++){f[i*2]=s[i*16+6];f[i*2+1]=s[i*16+7]/255}const c=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,c);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);gl.enableVertexAttribArray(pr.ma);gl.vertexAttribPointer(pr.ma,2,gl.FLOAT,false,0,0);M[n]={vao,s:mx,n:k,g:kg}}
function buildRest(){
 B={road:dyn(P.road,[['p',3],['q',2]],COLS.length*170),rail:dyn(P.rail,[['p',3],['q',2]],4*170),dec:dyn(P.decal,[['p',3],['q',4],['c',4]],4*700,true),spr:dyn(P.spr,[['p',3],['t',2],['c',4]],4*2600,true)};
 const grid=(b,cs,g)=>{const a=[];for(let r=0;r<169;r++)for(const[i,j]of g)a.push(r*cs+i,r*cs+j,(r+1)*cs+i,(r+1)*cs+i,r*cs+j,(r+1)*cs+j);gl.bindVertexArray(b.vao);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(a),gl.STATIC_DRAW);b.per=g.length*6};
 grid(B.road,COLS.length,COLS.slice(1).map((_,i)=>[i,i+1]));grid(B.rail,4,[[0,1],[2,3]]);
 {const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);B.full=v}
 {const pr=[[0,.34],[2.62,.34],[2.70,.27],[2.70,.07],[2.80,.0]],a=[],S=112,nm=[[0,1],[.75,.66],[1,0],[.57,.82]];for(let i=0;i<S;i++)for(let k=0;k<4;k++){const v=[[i,k],[i,k+1],[i+1,k],[i+1,k],[i,k+1],[i+1,k+1]];for(const[j,m]of v){const t=j/S*W2,c=Math.cos(t),s=Math.sin(t);a.push(pr[m][0]*c,pr[m][1],pr[m][0]*s,nm[k][0]*c,nm[k][1],nm[k][0]*s)}}
  const v=gl.createVertexArray(),b=gl.createBuffer(),at=P.disc.at;gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);for(const[n,o]of[['p',0],['n',12]]){gl.enableVertexAttribArray(at[n]);gl.vertexAttribPointer(at[n],3,gl.FLOAT,false,24,o)}B.disc={v,n:a.length/6}}
 gl.bindVertexArray(null);T={tar:tex(IM.tar,{rep:true}),g:[0,1,2,3].map(i=>tex(IM['tex'+i],{rep:true})),m:[]};ok=true}

/* ---------- コースの形 ---------- */
const COLS=[-170,-95,-58,-38,-26,-18,-13,-9.2,-8,0,8,9.2,13,18,26,38,58,95,170];
const EL=[[4.2,3,.4,1.3,7,1],[2.4,2,1,.8,5,2],[5.0,3,2,1.7,8,.5],[5.4,2,.2,1.8,5,1.4]];
const elev=d=>{const[a,n,p,b,m,q]=EL[crs];const t=d/LAP*W2;return a*Math.sin(t*n+p)+b*Math.sin(t*m+q)};
const hill=(d,u)=>{const a=Math.abs(u);if(a<13)return 0;const t=d/LAP*W2;let k=sm((a-13)/55);if(crs===1&&u>0)return -2.6*sm((u-14)/18);const w=Math.sin(t*9+u*.06)*.5+Math.sin(t*17-u*.11+1)*.3+Math.sin(t*5+2+u*.02)*.4;return k*([7,3.5,8,9][crs]*(.55+w*.6)+[0,0,2,3][crs])};
function useCourse(i){crs=i;things=Logic.COURSES[i].things;const n=LAP*3+900;tab=new Float32Array(n*4);tabN=n;let x=0,z=0,h=0;for(let k=0;k<n;k++){const d=tab0+k;tab.set([x,z,h,elev(d)],k*4);const c=Logic.curv(d+.5,i);h+=c*.5;x+=Math.sin(h);z+=Math.cos(h);h+=c*.5}
 gl.bindTexture(gl.TEXTURE_2D,null);if(T.a)gl.deleteTexture(T.a);T.a=tex(atlas(),{pre:true});if(!T.m[i]){gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);T.m[i]=tex(IM['mt'+i],{srepeat:true,pre:true})}props=scenery(i)}
const O=[0,0,0,0];
// 道のりと横の位置から、世界の位置と向きを出す
function at(d,u,h=0){const k=clamp(d-tab0,0,tabN-2),i=k|0,f=k-i,j=i*4,x=mixn(tab[j],tab[j+4],f),z=mixn(tab[j+1],tab[j+5],f),a=mixn(tab[j+2],tab[j+6],f),y=mixn(tab[j+3],tab[j+7],f);O[0]=x+Math.cos(a)*u;O[1]=y+h;O[2]=z-Math.sin(a)*u;O[3]=a;return O}
const inner=(d,u)=>{const c=Logic.curv(d,crs);return Math.abs(c)>.001&&u*c>0?Math.sign(u)*Math.min(Math.abs(u),.82/Math.abs(c)):u};
// 沿道の物。1周ぶんを決めておく
function scenery(ci){const r=Logic.rng(77+ci*13),o=[],C=Logic.COURSES[ci],add=(d,u,n,s=1,k={})=>o.push({d,u,n,s,...k});
 const SET=[['tree0','tree0','tree1'],['palm','palm1'],['cactus','rock2'],['pine','pine','pine1']][ci],LOW=[['bush0','tuft0','tuft0','rock0'],['bush1','rock1','bush1'],['dry','dry','rock2'],['bush3','rock3','bush3']][ci],pick=a=>a[r()*a.length|0];
 const stand=[[8,60],[640,690]],busy=(d,s)=>s<0&&stand.some(([a,b])=>d>a-16&&d<b+12);
 for(let d=0;d<LAP;d+=4.2)for(const s of[-1,1]){const sea=ci===1&&s>0,j=d+r()*3;if(busy(j,s))continue;
  if(r()<.80)add(j,s*(14+r()*7),pick(LOW),.8+r()*.7);if(r()<(ci===2?.36:.62))add(j+1,s*(16+r()*(sea?5:12)),pick(SET),.8+r()*.55);
  if(!sea){if(r()<.8)add(j+2,s*(29+r()*24),pick(SET),.95+r()*.6);if(r()<.65)add(j+3,s*(54+r()*45),pick(SET),1.1+r()*.7)}else if(r()<.18)add(j,24+r()*4,'parasol',1)}
 const big=['windmill','lighthouse','arch','cabin'][ci];for(const[d,u]of[[210,-34],[470,38],[800,-40],[1080,36]])add(d,ci===1&&u>0?27:u,big,ci===3?1.15:1);
 for(const[a,b]of stand){for(let d=a+10;d<b;d+=18){add(d,-13.6,'stand',1,{m:1});for(let i=0;i<5;i++)for(let k=-1;k<2;k++)add(d+k*5.6,-15-1.5*i,r()<.5?'crowd0':'crowd1',.74,{h:.98+.8*i-.0,face:1,ph:r()*6})}}
 for(let d=70;d<LAP;d+=38+r()*26){const s=r()<.5?-1:1;if(busy(d,s)||busy(d,1)&&s<0)continue;if(ci===1&&s>0&&r()<.5)continue;add(d,s*13.4,r()<.5?'crowd0':'crowd1',.78,{ph:r()*6})}
 for(const s of C.segments){if(s.type==='curve'){const g=Math.sign(s.k);for(let d=s.from-6;d<s.to-10;d+=13)add(d,-g*12.9,g>0?'arR':'arL',1,{b:[4.6,1.8,.9],turn:g})}else if(s.type==='straight'&&s.length>50)for(let d=s.from+8;d<s.to-10;d+=17)if(r()<.75){const q=r()<.5?-1:1;if(!busy(d,q))add(d,q*12.8,'bd'+(r()*5|0),1,{b:[7,1.4,.35],side:q})}}
 for(let d=20;d<LAP;d+=40)for(const s of[-1,1])add(d,s*12.7,'flag',1,{m:1,col:[[.85,.2,.16],[.96,.95,.9],[.96,.7,.1],[.1,.5,.7]][(d/40+(s>0?1:0))%4|0]});
 add(1.5,0,'gate',1,{m:1,ban:'gate0'});add(600,0,'gate',1,{m:1,ban:'gate1'});
 for(const p of things.ramps)add(p.d,p.x,'ramp',1,{m:1,r:1});o.sort((a,b)=>a.d-b.d);return o}

/* ---------- 描く ---------- */
function size(w,h,q=1){const k=clamp(Math.min(window.devicePixelRatio||1,2)*q,.6,2);w=Math.round(w*k);h=Math.round(h*k);if(FB&&aw===w&&ah===h)return;aw=cv.width=w;ah=cv.height=h;if(FB){gl.deleteFramebuffer(FB.a);gl.deleteFramebuffer(FB.b);gl.deleteRenderbuffer(FB.c);gl.deleteRenderbuffer(FB.d);gl.deleteTexture(FB.t)}
 const s=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)),a=gl.createFramebuffer(),c=gl.createRenderbuffer(),d=gl.createRenderbuffer(),b=gl.createFramebuffer(),t=gl.createTexture();gl.bindFramebuffer(gl.FRAMEBUFFER,a);gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.RGBA8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);
 gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[k2,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k2,v);gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);FB={a,b,c,d,t}}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crossv=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
// 左手系: x 右、y 上、z 前。pos と look は世界の点、roll はラジアン、fov は縦の画角(度)
function camera(pos,look,roll,fov,sh=[0,0]){const F=nrm([look[0]-pos[0],look[1]-pos[1],look[2]-pos[2]]);let R=nrm(crossv([0,1,0],F)),U=crossv(F,R);const c=Math.cos(roll),s=Math.sin(roll),R2=[0,1,2].map(i=>R[i]*c+U[i]*s);U=[0,1,2].map(i=>U[i]*c-R[i]*s);R=R2;const fy=1/Math.tan(fov*Math.PI/360),fx=fy*ah/aw,n=.4,f=900,a=(f+n)/(f-n),b=-2*f*n/(f-n);const[sx,sy]=sh;cam={sx,sy,x:pos[0],y:pos[1],z:pos[2],R,U,F,fx,fy};const e=[dot(R,pos),dot(U,pos),dot(F,pos)];
 for(let i=0;i<3;i++){VP[i*4]=R[i]*fx+F[i]*sx;VP[i*4+1]=U[i]*fy+F[i]*sy;VP[i*4+2]=F[i]*a;VP[i*4+3]=F[i]}VP[12]=-e[0]*fx-e[2]*sx;VP[13]=-e[1]*fy-e[2]*sy;VP[14]=-e[2]*a+b;VP[15]=-e[2]}
// 世界の点を、390x844 の画面の位置に直す。[x, y, 1m が何ドットか, 奥行き]
function proj(p){const d=[p[0]-cam.x,p[1]-cam.y,p[2]-cam.z],w=dot(d,cam.F);if(w<.5)return null;const H=VH/2;return[195+(dot(d,cam.R)*cam.fx/w+cam.sx)*H*aw/ah,H-(dot(d,cam.U)*cam.fy/w+cam.sy)*H,cam.fy/w*H,w]}
function common(p,t){const L=LOOK[crs],u=p.u;gl.useProgram(p.p);if(u.VP)gl.uniformMatrix4fv(u.VP,false,VP);const v=(n,a)=>u[n]&&gl.uniform3fv(u[n],a);v('uHor',L.hor);v('uSun',L.sun);v('uAmb',L.amb);v('uSunD',SUN);v('uTop',L.top);v('uSide',L.side);v('uK0',L.kerb[0]);v('uK1',L.kerb[1]);if(u.uCam)gl.uniform3f(u.uCam,cam.x,cam.y,cam.z);if(u.uTime)gl.uniform1f(u.uTime,t);if(u.uC)gl.uniform1i(u.uC,crs)}
const bindT=(p,n,t,i)=>{if(!p.u[n])return;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(p.u[n],i)};
// 道にはりつく四角。d,u の周りに、長さ l、幅 w、向き a
function decal(d,u,w,l,a,type,par,col,seg=1){const b=B.dec;if(b.n+seg*4>b.max)return;const c=Math.cos(a),s=Math.sin(a),A=b.a;for(let i=0;i<seg;i++)for(const[x,y]of[[-1,i/seg],[1,i/seg],[-1,(i+1)/seg],[1,(i+1)/seg]]){const X=x*w,Y=(y*2-1)*l,o=at(d+Y*c-X*s,u+X*c+Y*s,.035+(type===0?.02:0)),k=b.n++*b.st;A[k]=o[0];A[k+1]=o[1];A[k+2]=o[2];A[k+3]=x;A[k+4]=type===1||type===3?y:y*2-1;A[k+5]=type;A[k+6]=par;A[k+7]=col[0];A[k+8]=col[1];A[k+9]=col[2];A[k+10]=col[3]}}
const skid=(x)=>{const b=B.dec;if(b.n+4>b.max)return;for(const[i,s]of[[0,-1],[0,1],[1,-1],[1,1]]){const q=x[i],o=at(q[0],q[1]+s*.15,.03),k=b.n++*b.st,A=b.a;A[k]=o[0];A[k+1]=o[1];A[k+2]=o[2];A[k+3]=s;A[k+4]=0;A[k+5]=3;A[k+6]=0;A[k+7]=.03;A[k+8]=.03;A[k+9]=.04;A[k+10]=q[2]}};
function quad(c,uvn,col,al=1){const b=B.spr;if(b.n+4>b.max)return;const q=uv[uvn],A=b.a;for(let i=0;i<4;i++){const k=b.n++*b.st;A[k]=c[i*3];A[k+1]=c[i*3+1];A[k+2]=c[i*3+2];A[k+3]=q[0]+(i&1?q[2]:0);A[k+4]=q[1]+(i&2?0:q[3]);A[k+5]=col[0];A[k+6]=col[1];A[k+7]=col[2];A[k+8]=al}}
const Q12=new Float32Array(12);
// 画面の方を向く絵。base が真なら足もとが地面につく
function bill(x,y,z,w,h,n,col,al,base,rot=0){let rx,rz,ux=0,uy=1,uz=0,ry=0;if(base){const l=Math.hypot(cam.R[0],cam.R[2]);rx=cam.R[0]/l;rz=cam.R[2]/l}else{const c=Math.cos(rot),s=Math.sin(rot);rx=cam.R[0]*c+cam.U[0]*s;ry=cam.R[1]*c+cam.U[1]*s;rz=cam.R[2]*c+cam.U[2]*s;ux=cam.U[0]*c-cam.R[0]*s;uy=cam.U[1]*c-cam.R[1]*s;uz=cam.U[2]*c-cam.R[2]*s}
 const y0=base?0:-h/2,y1=base?h:h/2;let i=0;for(const[a,b]of[[-w/2,y0],[w/2,y0],[-w/2,y1],[w/2,y1]]){Q12[i++]=x+rx*a+ux*b;Q12[i++]=y+ry*a+uy*b;Q12[i++]=z+rz*a+uz*b}quad(Q12,n,col,al)}
const MM=new Float32Array(16);
function mat(x,y,z,yaw,pitch,roll,s=1,sx=1){const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
 // 前 = z。roll は前向きの軸、pitch は右向きの軸(正で前が上がる)、yaw は上向きの軸(正で右へ)
 const f=[sy*cp,sp,cy*cp],r0=[cy,0,-sy],u0=crossv(f,r0),r=[0,1,2].map(i=>r0[i]*cr+u0[i]*sr),u=[0,1,2].map(i=>u0[i]*cr-r0[i]*sr);for(let i=0;i<3;i++){MM[i]=r[i]*s*sx;MM[4+i]=u[i]*s;MM[8+i]=f[i]*s}MM[3]=MM[7]=MM[11]=0;MM[12]=x;MM[13]=y;MM[14]=z;MM[15]=1;return{r,u,f}}
function mesh(n,o={}){const m=M[n];if(!m)return;const u=P.mesh.u;gl.uniformMatrix4fv(u.MM,false,MM);gl.uniform1f(u.uS,m.s);gl.uniform3fv(u.uPaint,o.paint||PAINT[0]);gl.uniform1f(u.uAl,o.al??1);gl.uniform1f(u.uBr,o.br||0);gl.uniform1f(u.uShade,o.sh??1);gl.uniform1f(u.uMet,o.me||0);gl.uniform1f(u.uGl,o.gl||0);gl.uniform3fv(u.uK,o.k||K0);gl.bindVertexArray(m.vao);if(o.gl)gl.drawElements(gl.TRIANGLES,m.g,gl.UNSIGNED_SHORT,m.n*2);else gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0)}
const K0=[0,0,0];
const WH_=[1,1,1];
// 車1台。k: {d,u,h,yaw,pitch,roll,body,tire,wing,color,spin,steer,al,br}
// まだ届いていない車は、届くまでスプリンターの形で走らせる
function bodyOf(id){const b=id.replace('body_','');if(M[b])return b;needCar(b).catch(()=>{});return'sprinter'}
function car(k,ps=0){const o=at(k.d,k.u,k.h),y=o[3]+k.yaw,b=bodyOf(k.body),xc=XCAR[b],q={paint:xc.c||PAINT[k.color],me:xc.m||0,al:k.al??1,br:k.br};const X=o[0],Y=o[1],Z=o[2];const ax=mat(X,Y,Z,y,k.pitch,k.roll);if(ps){if(M[b]?.g){q.gl=1;mesh(b,q)}return}mesh(b,q);const loc=(x,yy,z)=>[0,1,2].map(i=>[X,Y,Z][i]+ax.r[i]*x+ax.u[i]*yy+ax.f[i]*z);
 const w=xc.w;if(w&&k.wing){const p=loc(0,w[0],w[1]);mat(p[0],p[1],p[2],y,k.pitch,k.roll,w[2]);mesh(k.wing,q)}
 const tr=k.tire.replace('tire','rub'),off=k.tire==='tire_offroad';for(const[i,[x,z,S=1,wd=1,rq=.63]]of xc.t.entries())for(const s of[1,-1]){const c=loc(x*s,(off?.40:.38)*S,z),st=i===0?k.steer*.42:0;mat(0,0,0,y,k.pitch,k.roll);const r=[MM[0],MM[1],MM[2]],u=[MM[4],MM[5],MM[6]],f=[MM[8],MM[9],MM[10]],cs=Math.cos(st),sn=Math.sin(st),f1=f.map((v,j)=>v*cs+r[j]*sn),r1=r.map((v,j)=>v*cs-f[j]*sn),ca=Math.cos(k.spin*s),sa=Math.sin(k.spin*s);
   // 左側は半回転させて、ホイールの表を外に向ける
   const R1=r1.map(v=>v*s),F1=f1.map(v=>v*s),u2=u.map((v,j)=>v*ca+F1[j]*sa),f2=F1.map((v,j)=>v*ca-u[j]*sa);for(let j=0;j<3;j++){MM[j]=R1[j]*S;MM[4+j]=u2[j]*S;MM[8+j]=f2[j]*S;MM[12+j]=c[j]}mesh(tr,{...q,k:[(1-rq)/.37,wd,1]});mesh('rim_'+b,q)}
 return ax}
// 車をまとめて描く。ガラスはすけて見えるので、全部の車のあとに重ねる
function carsOf(l){for(const k of l)car(k);if(!l.length)return;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);for(const k of l)car(k,1);gl.depthMask(true);gl.disable(gl.BLEND)}
// 台。g: {d,u,n(種類),a(向き),car(車の影の濃さ)}
function ring(g){const p=P.disc,o=at(g.d,g.u);common(p,0);gl.uniform3f(p.u.uO,o[0],o[1]+.01,o[2]);gl.uniform1i(p.u.uN,g.n);gl.uniform1f(p.u.uA,o[3]+g.a);gl.uniform1f(p.u.uCar,g.car);bindT(p,'tGr',T.g[0],1);gl.bindVertexArray(B.disc.v);gl.drawArrays(gl.TRIANGLES,0,B.disc.n)}
/* 立体だけを、背景なしで1枚の絵にする(メニューの絵を作る道具が使う)。o: {w,h,cars,meshes,ring,cam} */
function shot(o){const c=document.createElement('canvas');c.width=o.w;c.height=o.h;aw=0;const D=window.devicePixelRatio;size(o.w/Math.min(D,2),o.h/Math.min(D,2));camera(o.cam.pos,o.cam.look,0,o.cam.fov,o.cam.sh);gl.bindFramebuffer(gl.FRAMEBUFFER,FB.a);gl.viewport(0,0,aw,ah);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);if(o.ring)ring(o.ring);common(P.mesh,0);carsOf(o.cars||[]);for(const m of o.meshes||[]){const q=at(m.d,m.u);mat(q[0],q[1]+(m.h||0),q[2],q[3]+(m.yaw||0),m.pitch||0,m.roll||0,m.s||1);mesh(m.n,{paint:m.paint,k:m.k})}
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,FB.a);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,FB.b);gl.blitFramebuffer(0,0,aw,ah,0,0,aw,ah,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,FB.b);const b=new Uint8ClampedArray(aw*ah*4);gl.readPixels(0,0,aw,ah,gl.RGBA,gl.UNSIGNED_BYTE,b);gl.bindFramebuffer(gl.FRAMEBUFFER,null);const x=c.getContext('2d'),I=x.createImageData(aw,ah);for(let y=0;y<ah;y++)for(let i=0;i<aw;i++){const s=((ah-1-y)*aw+i)*4,e=(y*aw+i)*4,A=b[s+3]/255||1;for(let j=0;j<3;j++)I.data[e+j]=b[s+j]/A;I.data[e+3]=b[s+3]}x.putImageData(I,0,0);return c}
/* 1コマを描く。v: {D(自分の道のり), t(秒), cam:{pos,look,roll,fov}, cars[], carts[], nuts(d,x) の判定, skids, parts, blur, flash} */
function frame(v){if(!ok||gl.isContextLost())return;const t=v.t,D=v.camD;camera(v.cam.pos,v.cam.look,v.cam.roll,v.cam.fov,v.cam.sh);
 gl.bindFramebuffer(gl.FRAMEBUFFER,FB.a);gl.viewport(0,0,aw,ah);gl.disable(gl.CULL_FACE);gl.clear(gl.DEPTH_BUFFER_BIT);
 // 空
 gl.disable(gl.DEPTH_TEST);gl.depthMask(false);const sky=q=>{const p=P.sky;common(p,t);gl.uniform3fv(p.u.uR,cam.R);gl.uniform3fv(p.u.uU,cam.U);gl.uniform3fv(p.u.uF,cam.F);gl.uniform2f(p.u.uFxy,cam.fx,cam.fy);gl.uniform2f(p.u.uSh,cam.sx,cam.sy);gl.uniform1i(p.u.uPass,q);bindT(p,'tM',T.m[crs],0);gl.bindVertexArray(B.full);gl.drawArrays(gl.TRIANGLES,0,3)};
 gl.disable(gl.BLEND);sky(0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const sb=B.spr;sb.n=0;const tint=crs===2?[1,.93,.86]:[1,1,1];for(let i=0;i<12;i++){const a=i/12*W2+.3+Math.sin(i*5)*.16+t*.0012,e=.20+.16*((i*7)%5)/4,n='cloud'+i%3,q=uv[n],s=80+((i*3)%4)*24,r=420;bill(cam.x+Math.sin(a)*Math.cos(e)*r,cam.y+Math.sin(e)*r,cam.z+Math.cos(a)*Math.cos(e)*r,s*1.5,s*1.5*q[3]/q[2],n,tint,.94,false)}
 const drawS=(a,n,fg)=>{const p=P.spr;common(p,t);gl.uniform1f(p.u.uFog,fg);bindT(p,'tA',T.a,0);up(sb);gl.drawElements(gl.TRIANGLES,n*1.5,gl.UNSIGNED_SHORT,a*3)};drawS(0,sb.n,0);sky(1);
 // 道と地面
 const rows=[],r0=Math.floor((D-14)/2)*2;for(let d=r0;d<D+54;d+=2)rows.push(d);for(let d=Math.ceil((D+54)/4)*4;d<D+150;d+=4)rows.push(d);for(let d=Math.ceil((D+150)/10)*10;d<D+370;d+=10)rows.push(d);
 const b=B.road,rl=B.rail;b.n=0;rl.n=0;for(const d of rows){for(const u0 of COLS){const u=inner(d,u0),h=hill(d,u),o=at(d,u,h),k=b.n++*5,A=b.a;A[k]=o[0];A[k+1]=o[1];A[k+2]=o[2];A[k+3]=u;A[k+4]=d}for(const[u,y]of[[-12.1,0],[-12.1,1],[12.1,0],[12.1,1]]){const o=at(d,u,y*.82),k=rl.n++*5,A=rl.a;A[k]=o[0];A[k+1]=o[1];A[k+2]=o[2];A[k+3]=y;A[k+4]=d}}
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);common(P.road,t);bindT(P.road,'tTar',T.tar,0);bindT(P.road,'tGr',T.g[crs],1);up(b);gl.drawElements(gl.TRIANGLES,(rows.length-1)*b.per,gl.UNSIGNED_SHORT,0);common(P.rail,t);up(rl);gl.drawElements(gl.TRIANGLES,(rows.length-1)*rl.per,gl.UNSIGNED_SHORT,0);
 // 見える範囲の物を集める
 const near=[],l0=Math.floor((D-12)/LAP);for(let l=l0;l<=l0+1&&!v.bare;l++){const b0=l*LAP;if(b0>D+330)break;for(const p of props){const d=p.d+b0;if(d<D-12||d>D+330)continue;if(p.r&&l>=v.laps)continue;let u=p.u;if(Math.abs(u)>13&&!p.m){const c=inner(d,u);if(Math.abs(c)<Math.abs(u)-.01)continue}near.push(p,d)}}
 const dc=B.dec;dc.n=0;const lp=(a,f,lo,hi)=>{for(let l=Math.max(0,l0);l<=l0+1&&l<v.laps;l++)for(const q of a){const d=q.d+l*LAP;if(d>D+lo&&d<D+hi)f(q,d,l)}};
 lp(things.mud,(m,d)=>decal(d,m.x,m.w*1.22,m.l*1.18,0,2,0,WH_.concat(1),4),-12,230);lp(things.pads,(p,d)=>decal(d+8,p.x,2.5,8,0,1,0,[1,1,1,1],6),-24,260);
 for(let i=0;i<near.length;i+=2){const p=near[i],d=near[i+1];if(p.b||p.m||p.face||d>D+120)continue;const q=uv[p.n],w=q[4]*p.s;decal(d+.6,p.u+w*.16,w*.46,w*.26,0,0,.1,[.02,.04,.08,.34])}
 if(v.ring)decal(v.ring.d+.1,v.ring.u+.25,3.5,3.5,0,0,.35,[.01,.015,.04,.62]);
 for(const s of v.skids)skid(s);
 for(const c of v.carts)if(c.h<.3)decal(c.d,c.x+.15,1.7,2.9,c.yaw||0,0,.55,[.01,.02,.05,.6]);
 for(const k of v.cars){const q=1+k.h*.12;decal(k.d,k.u+.16+k.h*.25,1.42*q,2.65*q,k.yaw,0,.48,[.01,.015,.04,(.66-.10*Math.min(4,k.h))*(k.al??1)])}
 gl.enable(gl.BLEND);gl.depthMask(false);common(P.decal,t);bindT(P.decal,'tGr',T.g[crs],1);up(dc);gl.drawElements(gl.TRIANGLES,dc.n*1.5,gl.UNSIGNED_SHORT,0);
 // 立体
 gl.depthMask(true);gl.disable(gl.BLEND);common(P.mesh,t);
 for(let i=0;i<near.length;i+=2){const p=near[i],d=near[i+1];if(!p.m)continue;const o=at(d,p.u),a=o[3],x=o[0],y=o[1],z=o[2],pt=p.n==='ramp'?Math.atan2(elev(d+7)-elev(d),7):0;mat(x,y,z,a,pt,0,1,p.n==='stand'?-1:1);mesh(p.n)}
 lp(things.nuts,(q,d,l)=>{if(v.got(d,q.x))return;const o=at(d,q.x,.95+.12*Math.sin(t*3+d));mat(o[0],o[1],o[2],o[3]+t*2.6+d*.35,0,0,1.25);mesh('nut')},2,150);
 for(const c of v.carts){const o=at(c.d,c.x,c.h||0);mat(o[0],o[1]+(c.h?1:0),o[2],o[3]+(c.yaw||0),c.pitch||0,c.roll||0);if(c.h){const q=[MM[4],MM[5],MM[6]];for(let j=0;j<3;j++)MM[12+j]-=q[j]}mesh('cart',{br:.35+.35*Math.sin(t*9)})}
 if(v.ring){ring(v.ring);common(P.mesh,t)}
 carsOf(v.cars.filter(k=>(k.al??1)>=1));
 const gh=v.cars.filter(k=>(k.al??1)<1);if(gh.length){gl.enable(gl.BLEND);for(const k of gh){car(k);car(k,1)}}
 // 木、看板、観客。遠い方から
 sb.n=0;const li=[];for(let i=0;i<near.length;i+=2){const p=near[i],d=near[i+1];if(p.m&&!p.ban&&p.n!=='flag')continue;li.push([d-(p.face?.5:0),p])}li.sort((a,b)=>b[0]-a[0]);
 for(const[d0,p]of li){const d=d0+(p.face?.5:0);
  if(p.ban){const a=at(d-.55,-12.3,8.1).slice(),b=at(d-.55,12.3,8.1),q=uv[p.ban];quad([a[0],a[1],a[2],b[0],b[1],b[2],a[0],a[1]+2.6,a[2],b[0],b[1]+2.6,b[2]],p.ban,[.95,.95,.95]);continue}
  if(p.n==='flag'){const a=at(d,p.u).slice(),w=Math.sin(t*5+d)*.14,w2=Math.sin(t*5+d-1.2)*.22,c=Math.cos(a[3]),s=Math.sin(a[3]),e=p.u>0?1:-1,f=[0,1].flatMap(i=>[0,1].map(j=>[a[0]+c*e*(.05+j*1.5)-s*0+Math.sin(a[3])*(j?w2:0),a[1]+(i?5.9:4.9)+(j?w:0),a[2]-s*e*(.05+j*1.5)+Math.cos(a[3])*(j?w2:0)])).flat();quad(f,'one',p.col);continue}
  if(p.b){const[w,h,y]=p.b,o=at(d,p.u).slice(),a=o[3]+(p.turn?-p.turn*.75:p.side*-1.12),c=Math.cos(a),s=Math.sin(a),x=w/2;quad([o[0]-c*x,o[1]+y,o[2]+s*x,o[0]+c*x,o[1]+y,o[2]-s*x,o[0]-c*x,o[1]+y+h,o[2]+s*x,o[0]+c*x,o[1]+y+h,o[2]-s*x],p.n,[.96,.96,.96]);continue}
  const q=uv[p.n],w=q[4]*p.s,h=w*q[3]/q[2];if(p.face){const a=at(d,p.u,p.h+Math.max(0,Math.sin(t*6+p.ph))*.09);bill(a[0],a[1],a[2],w,h,p.n,WH_,1,true);continue}
  const o=at(d,p.u,hill(d,p.u)-.06+(p.ph?Math.max(0,Math.sin(t*6+p.ph))*.08:0));bill(o[0],o[1],o[2],w,h,p.n,WH_,sm((d-D+9)/6),true)}
 const a=sb.n;v.parts(bill,quad,at);gl.enable(gl.BLEND);gl.depthMask(false);drawS(0,sb.n,1);
 // 仕上げ
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,FB.a);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,FB.b);gl.blitFramebuffer(0,0,aw,ah,0,0,aw,ah,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);const p=P.post;gl.useProgram(p.p);bindT(p,'tS',FB.t,0);const c=v.center||[195,330];gl.uniform2f(p.u.uC0,.5+(c[0]-195)/(VH*aw/ah),1-c[1]/VH);gl.uniform1f(p.u.uB,v.blur);gl.uniform1f(p.u.uAs,aw/ah);gl.uniform1f(p.u.uFl,v.flash||0);gl.bindVertexArray(B.full);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);gl.depthMask(true)}
return{addCar2,needCar,XCAR,load,boot,useCourse,size,frame,shot,get course(){return crs},at,proj,elev,PAINT,LOOK,get ok(){return ok},get err(){return err},get gl(){return gl}}})();
