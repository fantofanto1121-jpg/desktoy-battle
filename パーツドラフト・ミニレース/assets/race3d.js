'use strict';
/* レースの立体の景色。WebGL2 だけで描く。
   形と絵は race3d_data.js(R3DATA)に入っていて、レースの前に読み込む。
   ゲームの決まりは持たない。index.html から「道のどこに、どの向きで」をもらって描くだけ */
const R3=(()=>{
const LAP=Logic.LAP,W2=Math.PI*2,ST=1;
// コースごとの色。空の上、空の下(かすみ)、日の色、影の色、地面の明るさ
// rock:がけの色 dir:日の向き dirR:ホームの車だけに当てる光の向き(日が車のうしろにあるコース用) w:水の浅い色と深い色 night:夜 air:風に流れる物[色,大きさ,こさ,ゆれ] dust:土けむり mudc:はねる泥
const nd=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},S0=nd([-.50,.70,-.46]);
const LOOK=[
 {top:[.20,.50,.86],hor:[.80,.91,.97],sun:[1.10,1.02,.86],amb:[.52,.60,.70],side:[.40,.62,.26],kerb:[[.84,.18,.14],[.95,.95,.93]],rock:[.56,.54,.48],w:[[.30,.62,.60],[.06,.30,.42]],air:[[1,.97,.80],.05,.5,0],dust:[.55,.66,.36],mudc:[.30,.20,.12]},
 {top:[.10,.50,.84],hor:[.80,.94,.96],sun:[1.14,1.05,.88],amb:[.54,.62,.70],side:[.86,.76,.54],kerb:[[.10,.50,.72],[.95,.95,.93]],rock:[.66,.58,.46],w:[[.16,.68,.70],[.03,.34,.56]],foam:1,air:[[1,1,1],.04,.5,0],dust:[.95,.86,.64],mudc:[.55,.80,.88]},
 {top:[.34,.50,.78],hor:[.98,.84,.66],cloud:[1,.93,.86],sun:[1.22,.98,.72],amb:[.56,.52,.54],side:[.76,.42,.26],kerb:[[.90,.46,.10],[.96,.93,.86]],rock:[.74,.38,.22],w:[[.4,.5,.5],[.2,.3,.3]],air:[[.98,.80,.58],.045,.5,0],dust:[.82,.52,.34],mudc:[.42,.22,.12]},
 {top:[.52,.60,.70],hor:[.80,.85,.91],fog:300,cloud:[.90,.93,.97],sun:[.62,.62,.62],amb:[.62,.68,.78],side:[.90,.94,.99],kerb:[[.80,.16,.16],[.97,.97,.98]],rock:[.48,.53,.62],w:[[.74,.88,.96],[.46,.68,.84]],ice:1,dark:.26,air:[[1,1,1],.075,.9,.3],dust:[1,1,1],mudc:[.93,.96,1]},
 {top:[.36,.60,.90],hor:[.95,.90,.93],sun:[1.10,1.00,.90],amb:[.60,.62,.70],side:[.46,.62,.30],kerb:[[.86,.34,.44],[.97,.95,.94]],rock:[.56,.54,.48],w:[[.34,.58,.60],[.10,.32,.42]],air:[[1,.74,.82],.085,.95,.5],dust:[.80,.66,.56],mudc:[.30,.20,.12],flag:['#E8799A','#F6F2E8','#D8453A','#F6F2E8']},
 {top:[.16,.48,.86],hor:[.84,.94,.96],sun:[1.16,1.06,.84],amb:[.52,.60,.66],side:[.48,.66,.22],kerb:[[.20,.52,.30],[.96,.94,.86]],rock:[.50,.52,.38],w:[[.4,.6,.6],[.2,.4,.4]],air:[[.96,.94,.60],.045,.5,0],dust:[.66,.58,.38],mudc:[.34,.24,.14]},
 {top:[.40,.56,.82],hor:[.97,.88,.76],cloud:[1,.95,.88],sun:[1.18,.96,.72],amb:[.56,.54,.60],side:[.66,.42,.18],kerb:[[.70,.16,.12],[.95,.90,.80]],rock:[.48,.42,.36],dir:nd([-.62,.58,-.40]),w:[[.4,.5,.46],[.14,.26,.28]],air:[[.94,.42,.12],.09,.95,.5],dust:[.72,.50,.28],mudc:[.30,.18,.10],flag:['#A8322A','#E0903A','#F2E6CE','#5A3A6A']},
 {top:[.34,.40,.70],hor:[1.0,.74,.52],cloud:[1,.80,.70],sun:[1.34,.90,.54],amb:[.50,.46,.58],side:[.58,.52,.48],kerb:[[.93,.62,.10],[.16,.17,.22]],rock:[.50,.44,.42],dir:nd([.52,.30,.80]),dirR:nd([.70,.40,-.60]),w:[[.40,.52,.56],[.10,.22,.36]],air:[[1,.90,.74],.04,.45,0],dust:[.72,.64,.56],mudc:[.30,.28,.28],dark:.30},
 {top:[.18,.46,.84],hor:[.86,.92,.97],sun:[1.30,1.18,.98],amb:[.60,.65,.74],dir:nd([-.34,.86,-.38]),side:[.56,.58,.60],kerb:[[.10,.48,.46],[.96,.96,.95]],rock:[.5,.5,.5],w:[[.4,.6,.6],[.2,.4,.4]],air:[[1,1,1],.035,.4,0],dust:[.70,.70,.70],mudc:[.28,.28,.30],dark:.26},
 {top:[.20,.16,.24],cloud:[.46,.31,.31],hor:[.74,.43,.30],sun:[1.16,.86,.68],amb:[.50,.46,.52],side:[.26,.20,.20],kerb:[[.93,.40,.06],[.20,.18,.20]],rock:[.26,.20,.20],dir:nd([.56,.56,-.60]),w:[[1.2,.42,.06],[.9,.22,.02]],lava:1,air:[[1,.52,.16],.07,.95,.6],dust:[.34,.28,.28],mudc:[.9,.34,.06],dark:.40},
 {top:[.16,.50,.72],hor:[.78,.90,.84],sun:[1.12,1.06,.78],amb:[.46,.58,.54],side:[.26,.46,.18],kerb:[[.72,.60,.14],[.88,.88,.78]],rock:[.46,.46,.36],w:[[.17,.36,.26],[.04,.20,.17]],air:[[.86,.96,.60],.06,.7,.3],dust:[.46,.40,.24],mudc:[.28,.20,.10],dark:.42},
 {cloud:[.16,.21,.38],top:[.035,.060,.19],hor:[.22,.29,.50],sun:[.52,.60,.82],amb:[.40,.45,.64],side:[.22,.30,.30],kerb:[[.84,.62,.26],[.92,.92,.94]],rock:[.34,.36,.46],dir:nd([-.46,.42,.78]),dirR:nd([.44,.72,-.54]),w:[[.16,.26,.42],[.04,.08,.20]],night:1,tint:[.70,.76,.98],air:[[1,.92,.56],.05,.85,.6],dust:[.40,.42,.52],mudc:[.16,.14,.20],dark:.30}];
for(const L of LOOK)L.dir=L.dir||S0;
// 道の張りかえ。[はじめ, おわり, 種類] 1 石だたみ 2 氷 3 板張り 4 土の横道 5 鉄板 6 商店街のタイル
const SK={stone:1,dirt:7,sand:8,snow:9,wet:10},ZONE=Logic.SURF.map((s,i)=>[...(s.base?[[-20,1220,SK[s.base]]]:[]),...s.z.map(([a,b,k])=>[a,b,SK[k]]),...(i===5?[[209,221,4],[739,751,4]]:[])]);
const LN0=[.90,.90,.87];   // ラインの、はじめの色
const PAINT=[[.48,.009,.018],[.803,.246,.002],[.004,.197,.11],[.738,.423,.005],[.004,.161,.584]];
// 車ごとの色 c(ないものは選んだ色)と金属っぽさ m、タイヤ t:[横, 前後, 大きさ, 幅, ホイールの割合]、ウイングを付ける所 w:[高さ, 前後, 大きさ](自前の羽がある車には付けない)
const XCAR={
 wedge:{c:[.803,.246,.002],m:.1,t:[[.822,1.32,.9474,.923,.71],[.805,-1.28,.9605,1.095,.71]],w:[.9,-1.72,1]},
 sprinter:{c:[.004,.197,.11],m:.4,l:[.749,.54,.105],t:[[.8,1.25,.9211,.925,.68],[.8,-1.22,.9211,.949,.68]],w:[.98,-1.62,.95]},
 box:{c:[.738,.423,.005],m:.05,t:[[.8,1.28,.9737,.852,.66],[.8,-1.25,.9737,.852,.66]],w:[1.71,-1.55,.9]},
 comet:{c:[.48,.009,.018],m:.2,t:[[.78,1.25,.9211,.885,.64],[.785,-1.2,.9211,.901,.64]]},
 arrow:{c:[.004,.161,.584],m:.45,t:[[.818,1.36,.9605,.964,.72],[.8,-1.32,.9868,1.126,.72]],w:[.8,-1.82,1.04]},
 ae86:{c:[.009,.136,.193],m:.5,t:[[.791,1.4577,.8921,.863,.64],[.791,-1.2543,.8921,.863,.64]],w:[1.1,-2.0,.9]},
 r34:{c:[.259,.284,.326],m:.1,t:[[.8106,1.4963,.9118,1.066,.7],[.8106,-1.302,.9118,1.066,.7]]},
 fd3s:{c:[.059,.018,.152],m:.6,t:[[.8046,1.3322,.8898,1.024,.69],[.8046,-1.2626,.8898,1.051,.69]]},
 nsx:{c:[.754,.765,.765],m:.25,t:[[.7875,1.2653,.8289,1.013,.68],[.8001,-1.3913,.8704,1.117,.68]]},
 p911:{c:[.787,.458,.001],m:.05,t:[[.787,1.3462,.8749,.969,.66],[.8153,-1.1303,.9036,1.206,.66]]},
 f40:{c:[.004,.047,.349],m:.6,t:[[.805,1.235,.8289,1.117,.71],[.8,-1.215,.8684,1.365,.71]]},
 countach:{c:[.449,.48,.54],m:.85,t:[[.82,1.175,.8026,1.034,.66],[.805,-1.29,.9079,1.371,.66]]},
 mustang:{c:[.531,.163,.004],m:.5,l:[.005,.005,.006],t:[[.788,1.545,.8809,.909,.63],[.788,-1.2803,.8809,.909,.63]],w:[1.0,-2.02,.92]},
 mini:{c:[.069,.2,.295],m:.1,l:[.759,.722,.618],t:[[.7589,1.2524,.8321,.828,.58],[.7589,-1.2722,.8321,.828,.58]],w:[1.38,-.98,.74]},
 beetle:{c:[.711,.654,.521],t:[[.7458,1.3956,.9664,.71,.62],[.7458,-1.3164,.9664,.71,.62]],w:[1.3,-1.3,.6]},
 jimny:{c:[.149,.163,.086],m:-.25,t:[[.782,1.2995,1.0441,.751,.6],[.782,-1.288,1.0441,.751,.6]],w:[1.78,-1.32,.7]},
 bus:{c:[.042,.284,.284],m:.05,l:[.77,.727,.623],t:[[.7791,1.2508,.9205,.725,.6],[.7791,-1.2932,.9205,.725,.6]],w:[1.9,-1.55,.78]},
 s360:{c:[.41,.517,.402],t:[[.7112,1.1176,.8355,.698,.58],[.7112,-1.1684,.8355,.698,.58]],w:[1.24,-.62,.62]},
 fiat500:{c:[.246,.115,.042],m:.35,t:[[.7239,1.1811,.8522,.706,.6],[.7239,-1.1557,.8522,.706,.6]],w:[1.2,-.75,.62]},
 carry:{c:[.12,.178,.209],m:.1,t:[[.7616,1.2852,.8518,.766,.6],[.7616,-.9817,.8518,.766,.6]]},
 wagonr:{c:[.136,.012,.025],m:.45,t:[[.738,1.404,.8368,.786,.62],[.738,-1.398,.8368,.786,.62]]},
 prius:{c:[.314,.398,.458],m:.6,t:[[.8056,1.4469,.8787,.876,.64],[.8056,-1.4151,.8787,.876,.64]]},
 roadster:{c:[.256,.322,.277],m:.25,t:[[.8213,1.3514,.8853,.893,.6],[.8213,-1.276,.8853,.893,.6]]},
 s15:{c:[.389,.005,.02],m:.5,t:[[.7897,1.3992,.8787,1.001,.69],[.7897,-1.2773,.8787,1.037,.69]]},
 ek9:{c:[.288,.436,.006],m:.2,t:[[.8162,1.4025,.8684,.938,.66],[.8162,-1.4795,.8684,.938,.66]]},
 supra:{c:[.008,.009,.014],m:.6,t:[[.806,1.3728,.8895,1.022,.71],[.806,-1.2792,.9032,1.092,.71]]},
 gc8:{c:[.555,.659,.711],m:.45,t:[[.8507,1.3749,.9151,1.022,.7],[.8507,-1.3215,.9151,1.022,.7]]},
 gt40:{c:[.005,.069,.037],m:.4,t:[[.7972,1.3001,.8785,1.065,.64],[.7811,-1.2819,.9292,1.279,.64]]},
 t2000gt:{c:[.489,.373,.169],m:.75,t:[[.7392,1.3035,.9032,.848,.66],[.7392,-1.2595,.9032,.848,.66]]},
 mcf1:{c:[.005,.012,.061],m:.75,t:[[.7834,1.3719,.8643,1.032,.67],[.7599,-1.4005,.9609,1.242,.67]]},
 m787b:{c:[.776,.781,.787],m:.1,t:[[.83,1.33,.8474,1.311,.72],[.815,-1.332,.9342,1.388,.72]]},
 veyron:{c:[.105,.004,.011],m:.6,t:[[.8225,1.3248,.8943,1.077,.74],[.788,-1.3445,.9383,1.4,.74]]}};
let ringOn=false,gl=null,cv=null,P={},B={},T={},M={},uv=null,ok=false,err='',loading=null,data=null,aw=1,ah=1,rs=1;
let FB=null,crs=0,W=null,WC=new Map(),things=null,VP=new Float32Array(16),cam={sx:0,sy:0,x:0,y:0,z:0,R:[1,0,0],U:[0,1,0],F:[0,0,1],fx:1,fy:1};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mixn=(a,b,t)=>a+(b-a)*t,sm=Logic.smooth;

/* ---------- シェーダー ---------- */
// QL: 絵の重さ。2 きれい(パソコン)、1 ふつう(スマホ、タブレット)、0 かるい。LV は形の細かさで、すぐ変わる。QL はシェーダーで、コースを開くときに LV に合わせる
let QL=2,LV=2;
const HEAD=()=>`#version 300 es
precision highp float;precision highp int;
#define QL ${QL}
#define NT ${SMALL?4:9}
`,HZ=`uniform vec4 uGw;
// 地平線のかすみの色。日の方は明るくあたたかく、反対側は少し青い
vec3 hz(vec3 v){float s=dot(v,uSunD),a=max(0.,s);vec3 c=uHor*mix(vec3(.93,.965,1.),vec3(1.),smoothstep(-.7,.3,s));return mix(c,uGw.rgb,uGw.a*(.45*a*a*a+.55*pow(a,14.)));}
`,FOG=`uniform float uFg;uniform vec3 uHor,uSn,uAmb,uSunD,uCam,uCs,uMs;uniform float uTime,uNt;uniform sampler2D tN;vec3 uSun;`+HZ+`
// 流れる雲の影。日の強さにかける
float cs(vec3 w){
#if QL<1
return 1.-uCs.x*.3;
#endif
if(uCs.x<=0.)return 1.;float n=textureLod(tN,w.xz*.0021+uTime*vec2(.0045,.0022),0.).r;return 1.-uCs.x*smoothstep(uCs.y-.06,uCs.y+.07,n)*smoothstep(uCs.z,uCs.z*2.+1.,distance(w,uCam));}
// 日の影。日の方から見た奥行きの絵とくらべて、間に物があれば暗くする。sv は、その絵がとどく所(0〜1)
#if QL>0
uniform highp sampler2DShadow tSh;uniform mat4 uSV;uniform vec4 uSs;
float sv(vec3 w){vec3 q=(uSV*vec4(w,1.)).xyz;return uSs.x*(1.-smoothstep(.86,.99,max(abs(q.x),abs(q.y))));}
float shd(vec3 w){vec3 q=(uSV*vec4(w,1.)).xyz;float k=uSs.x*(1.-smoothstep(.86,.99,max(abs(q.x),abs(q.y))));if(k<=0.)return 1.;q=q*.5+.5;q.z-=uSs.z;float s=0.,p=uSs.y;
#if QL>1
float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.2832;mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
for(int i=0;i<NT;i++){float f=(float(i)+.5)/float(NT),t=float(i)*2.39996;s+=texture(tSh,vec3(q.xy+m*(vec2(cos(t),sin(t))*sqrt(f)*1.9),q.z));}s/=float(NT);
#else
s=texture(tSh,q);
#endif
return mix(1.,s,k*uSs.w);}
#else
float sv(vec3 w){return 0.;}
float shd(vec3 w){return 1.;}
#endif
// 遠くのかすみと、低い所にたまるもや
vec3 fog(vec3 c,vec3 w){vec3 v=w-uCam;float d=length(v);v/=d;float f=1.-exp(-pow(max(0.,d-40.)/uFg,1.35));float m=uMs.x*exp(-max(0.,w.y-uMs.y)/uMs.z)*(1.-exp(-max(0.,d-30.)/150.));
#if QL>0
if(m>.002)m*=.35+1.3*textureLod(tN,w.xz*.0052-uTime*vec2(.004,.0026),0.).g;
#endif
f=f+(1.-f)*min(.9,m);return mix(c,hz(v),clamp(f*vec3(.95,1.,1.05),0.,1.-.36*smoothstep(230.,650.,d)));}
`;
const SH={
// 道と地面
road:[`in vec3 p,q;in vec4 n;out vec3 w,vn;out vec3 ud;out float vcs;uniform mat4 VP;void main(){w=p;ud=q;vn=n.xyz;vcs=n.w*54.;gl_Position=VP*vec4(p,1.);}`,
FOG+`in vec3 w,vn,ud;in float vcs;out vec4 o;uniform sampler2D tTar,tGr,tRd,tLn;uniform vec4 uZ[4];uniform vec3 uSide,uK0,uK1,uRock;uniform vec2 uCp;uniform int uC;uniform float uDp,uSr;uniform vec3 uTop;
#define uSky uTop
uniform float uLand,uTk,uTk2;uniform vec4 uIce[8],uCut,uDt,uTr,uGp,uCm;uniform vec3 uGa,uGb,uLa,uLb;
// 実写の素材。層: 0 土の道, 1 地面A, 2 地面B, 3 岩, 4 舗装。平均が .5 なので、色を掛けて使う
uniform mediump sampler2DArray tPh,tPn,tPw;uniform float uPw;vec3 rwl(float l,vec2 p){return texture(tPw,vec3(p,l)).rgb*2.;}
uniform vec4 uPa,uPb,uPr,uPd;
vec3 PD=vec3(1.);vec2 GX,GY;
vec3 ph(float l,vec2 p,float f){return textureGrad(tPh,vec3(p*f,l),GX*f,GY*f).rgb*2.;}
const mat2 PR=mat2(.80,.60,-.60,.80);
// くり返しが見えないように、向きと大きさのちがう2枚を、むらでまぜる。遠くは大きな模様でおぎなう
vec3 ph2(float l,vec2 p,float f,float k,float fr){
#if QL>0
 float m=fr>.98?0.:smoothstep(.36,.64,k);vec3 c=vec3(1.);if(m<.99)c=ph(l,p,f);if(m>.01){vec2 q=PR*p;vec3 b=textureGrad(tPh,vec3(q*f*.71+.37,l),PR*GX*f*.71,PR*GY*f*.71).rgb*2.;c=m<.99?mix(c,b,m):b;}
#else
 vec3 c=ph(l,p,f);
#endif
 vec3 e=ph(l,p,f*.13);return c*mix(vec3(1.),e,.30+.30*fr);}
vec2 pnm(float l,vec2 p,float f,out float ao){vec3 n=textureGrad(tPn,vec3(p*f,l),GX*f,GY*f).rgb;ao=n.b;return vec2(n.r-.5,.5-n.g)*2.;}
float box(float x,float a,float b,float e){return smoothstep(a-e,a+e,x)*(1.-smoothstep(b-e,b+e,x));}
float smo(float t){t=clamp(t,0.,1.);return t*t*(3.-2.*t);}
float swg(float t){t=fract(t);return t<.5?smo(t*2.)*2.-1.:1.-smo(t*2.-1.)*2.;}
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
// まいおちた花びらや葉。xy は向きと大きさの違う、だ円
vec2 petal(vec2 p,float k,float sz){vec2 i=floor(p*k),f=fract(p*k)-.5;float r=h21(i),a=h21(i+31.)*6.28;f-=(vec2(h21(i+5.),h21(i+9.))-.5)*.5;f=mat2(cos(a),sin(a),-sin(a),cos(a))*f;float e=fwidth(p.x*k)+fwidth(p.y*k);return vec2(smoothstep(.5+e,.5-e,length(f/vec2(sz,sz*.58))),r);}
// 散った花びらともみじ。dn は多さ。遠くでは、つぶの代わりに平均の色へなめらかに変わる
vec2 leaf(vec2 p,float k,float dn){vec2 e2=fwidth(p*k);float e=max(e2.x,e2.y);p*=k;vec2 i=floor(p),f=fract(p)-.5;float r=h21(i),a=h21(i+31.)*6.2832;f-=(vec2(h21(i+5.),h21(i+9.))-.5)*.44;f=mat2(cos(a),sin(a),-sin(a),cos(a))*f;float R;
 if(uC==4){f.y*=1.5+.9*h21(i+3.);float t=atan(f.y,f.x);R=.27*(1.-.30*smoothstep(.5,.0,abs(t)));}else{f.y*=1.+.7*h21(i+3.);float t=atan(f.y,f.x);R=.36*(.34+.66*pow(abs(cos(t*2.5)),.7))*(1.-.35*smoothstep(1.9,3.1,abs(t)));}
 float c=smoothstep(R+e*.6,R-e*.6,length(f))*step(r,dn);return vec2(mix(c,dn*.13,smoothstep(.35,.9,e)),h21(i+17.));}
vec3 leafC(float r){if(uLa.x>0.)return mix(uLa,uLb,r);return uC==4?mix(vec3(.90,.66,.74),vec3(.98,.86,.90),r):r<.45?mix(vec3(.52,.10,.05),vec3(.76,.24,.08),r*2.2):mix(vec3(.80,.42,.09),vec3(.62,.40,.16),(r-.45)*1.8);}
float ln(float x,float w0,float e){float f=abs(fract(x)-.5);return smoothstep(.5-w0-e,.5-w0+e,f);}
// u は本当の横の位置、a は道の幅がいつも 8 だとしたときの位置。幅が変わっても、白線や縁石は道の端についてくる
// 車のわだち。x: まん中からの横の位置。へこみの中は、ふみ固まって色がちがう
float rut(float u,float d){float s=0.;for(int i=0;i<3;i++){float f=float(i),c=(f-1.)*3.3+sin(d*.021+f*2.1)*1.1+sin(d*.0063+f)*.8;s=max(s,max(exp(-pow((u-c-.78)*2.3,2.)),exp(-pow((u-c+.78)*2.3,2.)))*(f==1.?1.:.72));}return s;}
vec3 dirtC(){return uDt.w>.5?uDt.rgb:uC==2?vec3(.62,.36,.22):uC==9?vec3(.33,.285,.275):uC==10?vec3(.43,.31,.18):uC==11?vec3(.33,.29,.26):uC==1?vec3(.80,.69,.49):uC==6?vec3(.47,.33,.21):uC==7?vec3(.44,.41,.37):uC==8?vec3(.50,.44,.36):vec3(.54,.41,.26);}
vec3 natural(float u,float d,float a,float hw,float lf,vec3 t,vec3 t2,vec3 g0,vec3 g1){vec2 q=vec2(u,d);float r=rut(u+(g0.g-.5)*.35,d);vec3 t3=texture(tTar,q*.62).rgb;
 float st=smoothstep(.62,.80,texture(tTar,q*.37).r+.25*(t3.g-.5));   // 小石
 if(uC==3){vec3 z=vec3(.86,.905,.96)*(.88+.16*g1.r+.12*(t.r-.5));if(uPa.w>.5)z*=mix(vec3(1.),PD,.8);z=mix(z,vec3(.63,.70,.79)*(.9+.3*(t3.r-.5)),r*.62);z*=1.-.10*smoothstep(.35,.5,abs(fract(d*1.9+u*.6)-.5))*r;z=mix(z,vec3(.40,.39,.40),smoothstep(.70,.95,t2.g+r*.22)*.45);return z;}
 vec3 b=dirtC();if(uPa.w>.5){float bl_=dot(b,vec3(.3,.59,.11));b=mix(b,bl_*uPd.rgb,.45);}vec3 z=b*(.72+.42*g1.r+.42*(t.g-.5)+.30*(t3.r-.5));if(uPa.w>.5){z=b*PD*(.74+.44*g1.r);st*=.25;}
 if(uC==1||uDt.w>1.5){z=b*(.90+.16*g1.r+.16*(t3.g-.5));if(uPa.w>.5)z=b*mix(vec3(1.),PD,.85)*(.88+.18*g1.r);float rp=sin(d*1.7+u*.7+sin(u*.8)*1.6+g1.r*9.);z*=1.+.055*rp*(1.-r)*clamp(1.-fwidth(d)*1.1,0.,1.);z*=1.-.20*r;return z;}
 z=mix(z,b*1.16*(.86+.22*t.r),r*.62);z*=1.-.16*smoothstep(.55,.95,r)*smoothstep(.30,.60,t2.r);
 z=mix(z,z*mix(.62,1.55,t3.b)+.02,st*(1.-r*.75)*.8);
 z*=1.-.10*sin(d*5.2+g0.r*3.)*r*clamp(1.-fwidth(d)*3.,0.,1.);
 // わだちの間に、草が少し残る
 if(uC==0||uC==5||uC==10||uC==11){float gs=smoothstep(.30,.75,t2.g)*smoothstep(.35,.62,g0.r+.3*(t3.g-.5))*(1.-r)*(.35+.65*smoothstep(3.,7.,abs(u)));z=mix(z,uSide*(.50+.6*g0.g),gs*.42);}
 if(uC==10||uC==5){float w=smoothstep(.55,.78,t2.g*.7+r*.35);z*=1.-.34*w;}
 return z;}
// 近道。車が何度も通って、草がはげた土の道。vcs: 道のまん中からの横の位置(正が、本道と反対の側)
// uCut: 細かい面では (入り口, 半分の幅, 長さ, 1)、本道の面では (入り口, 口の横の位置, 入り口の曲がり, 2+出口の曲がり)
float g2x(vec2 p){return textureLod(tTar,p*.009+.2,4.).g*.6+textureLod(tTar,p*.031,4.).r*.4;}
// 近道の土の色。v は近道のまん中からの横の位置、en は近い方の口からの距離。本道の側と近道の側で同じ式を使い、境目を出さない
vec3 cutz(vec3 c,float v,float d,float a,float hw,float en,vec3 g0,vec3 g1,vec3 t,vec3 t2,vec3 t3){vec2 q=vec2(v,d);
 vec3 z=natural(v*.92,d,max(a,20.),hw,-99.,t,t2,g0,g1);float x=abs(v)-.86,r=smoothstep(40.,62.,en)*exp(-pow((x+(g0.g-.5)*.4)*2.1,2.));
 if(uC!=3){z*=1.-.20*r*(.6+.8*t3.r);if(uC!=1&&uC!=2&&uC!=7&&uC!=8&&uC!=9){float m=smoothstep(.40,.62,t2.g*.5+g0.g*.55)*(exp(-pow(v*1.5,2.))*.75+smoothstep(2.,3.8,abs(v)));z=mix(z,c*.92,clamp(m,0.,.85));}}
 else z*=1.-.08*r;
 // 落ち葉と花びら
 if(uC==4||uC==6){vec2 p=leaf(w.xz,uC==4?8.:5.2,.55*(1.-.6*r));z=mix(z,leafC(p.y),p.x*.9);}
 if(uCm.x>.5){int m=int(uCm.x+.5);
  if(m==1){vec2 b=vec2(v/3.1,d/4.6),f=abs(fract(b)-.5),ew=fwidth(b);float jn=max(smoothstep(.487-ew.x,.487+ew.x,f.x),smoothstep(.490-ew.y,.490+ew.y,f.y))*clamp(1.-max(ew.x,ew.y)*2.,0.,1.);z=(uCm.z>1.5?vec3(.37,.375,.385):vec3(.50,.49,.46))*(.66+.34*g1.r+.36*(t.g-.5)+.22*(t3.r-.5))*(.93+.12*h21(floor(b)))*(1.-.45*jn);z*=1.-.24*smoothstep(.5,.75,t2.g)-.12*r;}
  else if(m==2){vec2 b=vec2(v/.92+.5*mod(floor(d/.74),2.),d/.74),f=abs(fract(b)-.5),ew=fwidth(b);float qd=clamp(1.-max(ew.x,ew.y)*1.7,0.,1.),jn=max(smoothstep(.44-ew.x,.46+ew.x,f.x),smoothstep(.43-ew.y,.45+ew.y,f.y))*qd;z=mix(uRock,vec3(.50,.48,.44),.4)*mix(1.,.76+.44*h21(floor(b)),qd)*(1.-.52*jn)*(.80+.42*t.g);z=mix(z,c*.8,smoothstep(.55,.85,t2.g+jn*.25)*.45);}
  else if(m==3){float pb=smoothstep(.30,.74,texture(tTar,q*.83).r),pc=smoothstep(.36,.70,t2.g*.6+g1.r*.4);z=mix(dirtC()*.66,uRock*.74,.18+.34*pb+.34*pc)*(.70+.34*g1.r+.34*(t3.g-.35))*(1.-.26*r);}
  else if(m==4){float cr=smoothstep(.030,.0,abs(t2.r+.4*t2.g-.72))*.9+smoothstep(.018,.0,abs(texture(tTar,q.yx*.11).g-.55))*.5;z=mix(vec3(.22,.42,.56),vec3(.50,.70,.82),smoothstep(.40,.60,g2x(w.xz)));z=mix(z,vec3(.86,.95,1.),cr*.8);z=mix(z,vec3(.84,.90,.97),smoothstep(.50,.64,g2x(w.zx*1.7+9.)+.12*(t.g-.5))*.85);}}
 else if(uC==8||uC==7){   // 路地と岸壁の、古いコンクリート
  vec2 b=vec2(v/2.6,d/3.4),f=abs(fract(b)-.5),ew=fwidth(b);float jn=max(smoothstep(.485-ew.x,.485+ew.x,f.x),smoothstep(.488-ew.y,.488+ew.y,f.y))*clamp(1.-max(ew.x,ew.y)*2.,0.,1.);
  z=(uC==8?vec3(.47,.46,.44):vec3(.50,.49,.46))*(.66+.34*g1.r+.36*(t.g-.5)+.22*(t3.r-.5))*(.93+.12*h21(floor(b)))*(1.-.45*jn);z*=1.-.22*smoothstep(.5,.75,t2.g)-.10*r;}
 return z;}
void cutroad(inout vec3 c,float u,float d,float a,float hw,float lf,vec3 g0,vec3 g1,inout vec3 pn,inout vec2 bp,inout vec3 N){if(uCut.w<.5)return;
 // 本道の側。舗装のはしと近道の間。舗装の上にはかからない
 if(uCut.w>1.5){float q=lf-uCut.x,q2=uCut.z-lf,A=(uCut.w-2.)*1e-4;if(u*uCut.y<0.||a>16.||min(q,q2)<8.||min(q,q2)>75.)return;float m=min(q,q2),cx=abs(uCut.y)+A*m*m*m,x=abs(u)-cx;vec2 p=vec2(x,d);
  N=normalize(mix(N,vec3(0.,1.,0.),smoothstep(10.,6.,abs(x))*smoothstep(9.,11.,a)*smoothstep(75.,60.,m)));   // 面のはしは下へ折れているので、かげが出ないようにならす

  vec3 t=texture(tTar,p*.21).rgb,t2=texture(tTar,p*.043).rgb,t3=texture(tTar,p*.62).rgb;float e=abs(x)+(g1.r-.5)*2.8+(g0.g-.5)*2.+(t2.g-.5)*1.6+.5*sin(d*.31)*sin(d*.13+1.),k=(uCm.x>.5?smoothstep(uCm.y+.8,uCm.y-.5,abs(x)+(g0.g-.5)*(uCm.x<1.5?.5:1.6)+(uCm.x<1.5?0.:(t2.g-.5)*1.2)):uC==8||uC==7?smoothstep(7.6,6.6,abs(x)+(g0.g-.5)*.8):smoothstep(5.5,3.5,e))*smoothstep(8.7,10.5,a+(g0.g-.5)*1.6);
  if(k>0.){vec3 z=cutz(c,x,d,a,hw,m,g0,g1,t,t2,t3);c=mix(c,z,k);pn*=1.-.6*k;bp*=1.-k;}return;}
 float s=d-floor(d/LAPN)*LAPN-uCut.x,n=uCut.z;if(s<-300.)s+=LAPN;vec2 q=vec2(vcs,d);vec3 t=texture(tTar,q*.21).rgb,t2=texture(tTar,q*.043).rgb,t3=texture(tTar,q*.62).rgb;
 float en=min(s,n-s),e=abs(vcs)+(g1.r-.5)*2.8+(g0.g-.5)*2.+(t2.g-.5)*1.6+.5*sin(d*.31)*sin(d*.13+1.),wd=4.6+(uCut.y-4.)*.9,k=smoothstep(wd+.9,wd-1.1,e)*smoothstep(8.7,10.5,a+(g0.g-.5)*1.6);
 vec3 z=cutz(c,vcs,d,a,hw,en,g0,g1,t,t2,t3);
 if(uCm.x>.5){int m=int(uCm.x+.5);float W=uCm.y;k=smoothstep(W+.8,W-.5,abs(vcs)+(g0.g-.5)*(m==1?.5:1.6)+(m==1?0.:(t2.g-.5)*1.2))*smoothstep(8.7,10.5,a+(g0.g-.5)*1.6);}
 else if(uC==8||uC==7)k=smoothstep(uC==8?7.6:26.5,uC==8?6.6:26.,abs(vcs)+(g0.g-.5)*.8)*smoothstep(8.7,10.5,a+(g0.g-.5)*1.6);
 // こおった池。外がわは丸い岸、内がわは本道の近くまで広がる
 if(uC==3&&uCm.x<.5){float lk=smoothstep(56.,64.,s+(g1.r-.5)*9.)*smoothstep(n-68.,n-76.,s+(g0.g-.5)*7.)*smoothstep(16.5,13.5,vcs+(g1.r-.5)*6.+(g0.g-.5)*2.)*smoothstep(17.,22.,a+(g1.r-.5)*6.);
  float cr=smoothstep(.030,.0,abs(t2.r+.4*t2.g-.72))*.9+smoothstep(.018,.0,abs(texture(tTar,q.yx*.11).g-.55))*.35;vec2 k1=texture(tTar,w.xz*.013).rg,k2=texture(tTar,w.zx*.034+.4).gb;cr=max(cr*.6,max(smoothstep(.014,.002,abs(k1.x-.5)),smoothstep(.012,.002,abs(k2.x-.47))*.7));vec3 y=mix(vec3(.10,.26,.38),vec3(.26,.47,.60),smoothstep(.40,.60,g2x(w.xz)));y=mix(y,vec3(.80,.92,1.),cr*.8);y=mix(y,vec3(.84,.90,.97),smoothstep(.52,.62,g2x(w.zx*1.7+9.)+.10*(t.g-.5))*.8);
  vec3 V=normalize(uCam-w);y=mix(y,hz(-V*vec3(1.,-1.,1.)),.06+.26*pow(1.-max(0.,V.y),4.));z=mix(z,y,lk);k=max(k,lk);}
 if(uC==10){float wt=smoothstep(66.,78.,s)*smoothstep(184.,172.,s);float pb=smoothstep(.45,.62,texture(tTar,q*.31).r);vec3 y=mix(vec3(.30,.27,.20),vec3(.50,.47,.38),pb)*(.7+.5*g1.r);z=mix(z,y,wt);k=max(k,wt*smoothstep(8.6,6.6,abs(vcs)+(g0.g-.5)*2.));}
 c=mix(c,z,k);}
// 砂浜の波。index.html の Logic.shore と同じ式で、水ぎわが動く
void beach(inout vec3 c,float u,float d,float a,float hw,float lf,vec3 g0,vec3 g1,out float sea,out float wetS,out float foam){sea=0.;wetS=0.;foam=0.;if(uC!=1||u<-9.)return;for(int i=0;i<4;i++)if(uZ[i].z==8.&&lf>uZ[i].x&&lf<uZ[i].y){float e=smo((lf-uZ[i].x)/46.)*smo((uZ[i].y-lf)/46.),tt=fract((uTk+lf*.5)/240.),s=tt<.34?smo(tt/.34):1.-smo((tt-.34)/.66),b=hw+2.+22.*(1.-e),wob=swg(lf/43.)*1.1+sin(d*.9)*.22+(g0.g-.5)*1.0,sx=b-s*(hw+2.5)+wob,mn=b-(hw+2.5)+wob;
  float fd=fwidth(u)+.05;wetS=smoothstep(mn-.8,mn+1.6,u)*e;c*=mix(vec3(1.),vec3(.60,.57,.56),wetS);
  sea=smoothstep(sx-fd,sx+fd,u)*e;float dp=max(0.,u-sx);vec3 V=normalize(uCam-w);float n0=texture(tTar,w.xz*.09+uTime*.02).r;float fr=pow(1.-max(0.,V.y),4.);
  vec3 wc=mix(c*vec3(.72,.92,.94),mix(vec3(.34,.70,.67),vec3(.14,.55,.66),smoothstep(3.,14.,dp)),smoothstep(0.,7.,dp)*.85);wc=mix(wc,hz(-V*vec3(1.,-1.,1.)),fr*.55);
  foam=exp(-dp*1.9)*(.55+.9*n0);foam=max(foam,smoothstep(.60,.72,texture(tTar,vec2(u*.10+uTime*.03,d*.045)).g+.10*sin(dp*1.5-uTime*1.2))*exp(-dp*.20)*.85);
  float oq=exp(-max(0.,w.y+2.85)*1.5);wc=mix(wc,vec3(.30,.76,.84),oq*.75);foam=max(foam,oq*oq*(.30+.9*n0));
  c=mix(c,wc,sea);c=mix(c,vec3(.97,.99,1.),clamp(foam,0.,1.)*sea);
  // 引いたあとに残る、うすい泡の線
  c=mix(c,vec3(.93,.95,.95),exp(-pow((u-mn-.5)*1.6,2.))*e*.35*(1.-sea)*step(.45,n0));}}
// こおった水たまり
float ice(inout vec3 c,float u,float lf,vec3 g0,vec3 g1){if(uC!=3||uLand>.5)return 0.;float k=0.;for(int i=0;i<8;i++){vec4 p=uIce[i];if(abs(lf-p.x)>p.z*1.2)continue;vec2 q=vec2((lf-p.x)/p.z,(u-p.y)/p.w);float e=length(q)+(g1.r-.5)*.62+(g0.g-.5)*.26+.10*sin(atan(q.y,q.x)*3.+float(i)*2.);k=max(k,smoothstep(1.02,.86,e));}if(k<=0.)return 0.;
 vec2 q=vec2(u,lf);vec3 t=texture(tTar,q*.05).rgb;float cr=smoothstep(.030,.0,abs(t.r+.4*t.g-.72))*.9+smoothstep(.018,.0,abs(texture(tTar,q.yx*.11).g-.55))*.35;vec3 z=mix(vec3(.30,.47,.60),vec3(.52,.69,.80),smoothstep(.3,.7,t.b));z=mix(z,vec3(.92,.97,1.),cr*.6);
 vec3 V=normalize(uCam-w);z=mix(z,hz(-V*vec3(1.,-1.,1.)),.20+.55*pow(1.-max(0.,V.y),3.));c=mix(c,z,k*.94);return k;}
// 12 からのコースの、沿道の地面のもよう。uGp: [種類, 間かく, 向き, 始まりの横の位置(負なら左だけ)]
void gpat(inout vec3 c,float u,float a,vec3 w,vec3 g0,vec3 g1,vec3 g2){int m=int(uGp.x+.5);float st=abs(uGp.w);if(a<st)return;float k=smoothstep(st,st+3.,a+(g1.r-.5)*3.),C=cos(uGp.z),S=sin(uGp.z);vec2 q=mat2(C,-S,S,C)*w.xz;float e=fwidth(q.x);
 if(m==1){float r=.5+.5*sin(q.x*6.2832/uGp.y+(g2.r-.5)*3.);r=mix(r,.5,clamp(e*4./uGp.y,0.,1.));float pt=smoothstep(.36,.50,g2.g+.35*(g1.g-.5));c=mix(c,mix(uGa,uGb,r)*(.62+.8*g0.g)*(.8+.4*g1.r),pt*k);}   // うね
 else if(m==2){vec2 t=q/uGp.y/vec2(1.,.62),i=floor(t),f=abs(fract(t)-.5),n=fwidth(t);float r=h21(i),b=(1.-smoothstep(.476-n.x,.476+n.x,f.x))*(1.-smoothstep(.462-n.y,.462+n.y,f.y));vec2 z=r<.5?q:q.yx;float l=.5+.5*sin(z.x*2.6);l=mix(l,.5,clamp(fwidth(z.x)*1.4,0.,1.));vec3 y=r<.44?uGa*(.84+.26*l):r<.70?uGb*(.80+.3*l):r<.86?mix(uGa,uGb,.5)*vec3(.80,1.06,.66)*(.8+.3*l):uSide*(.85+.3*l);if(r>=.70)y=mix(uGa*(.84+.26*l),y,smoothstep(62.,100.,a));c=mix(c,y*(.66+.7*g0.g)*(.84+.32*g1.r),mix(1.,b,smoothstep(45.,80.,a))*k);}   // 畑のつぎはぎ。道と近道の近くは刈りあとだけにして、緑の区画が道を横切らないようにする
 else if(m==3){vec2 t=w.xz/uGp.y,n=fwidth(t),f=abs(fract(t)-.5);float j=max(smoothstep(.494-n.x,.494+n.x,f.x),smoothstep(.494-n.y,.494+n.y,f.y))*(1.-min(1.,max(n.x,n.y)*2.));c=mix(c,mix(uGa,uGb,smoothstep(.35,.65,g1.r*.6+h21(floor(t))*.4))*(.74+.5*g0.g)*(1.-.42*j)*(1.-.25*smoothstep(.55,.75,g2.g)),k*(1.-smoothstep(110.,170.,a)));}   // コンクリートの広場
 else if(m==4){float r=sin(q.x*1.9+sin(q.y*.31+g1.r*6.)*1.4+g2.r*7.);r*=clamp(1.-e*1.1,0.,1.);float b=smoothstep(.35,.65,g2.g*.7+g1.r*.3);c=mix(c,mix(uGa,uGb,b)*(.86+.24*g0.g)*(1.+.06*r),k);}   // 風の筋のついた砂
 else if(m==5){float n=smoothstep(.40,.60,g2.g*.6+g1.g*.5);c=mix(c,mix(uGa,uGb,n)*(.6+.8*g0.g),k*.85);}   // 二色のまだら
}
void main(){float u=ud.x,d=ud.y,hw=ud.z,a=abs(u)-hw+8.,zt=0.,zk=0.;if(abs(u)<3.&&hw>5.)a=abs(u);float eu=fwidth(u)*.75+.004,ed=min(2.,fwidth(d)*.75+.004);vec3 N=normalize(vn);float glow=0.;vec4 rd=vec4(.5,.5,.5,0.);vec2 bp=vec2(0.);
 // pv: 舗装のまん中。草地や土、道のはしの計算は、結果に残らないので通らない
 bool pv=uLand<.5&&(uCut.w<.5||uCut.w>1.5)&&a<6.9-eu;if(pv){float l=fract(d/LAPN)*LAPN;for(int i=0;i<4;i++)if(uZ[i].z>6.5&&uZ[i].z<9.5&&l>uZ[i].x-15.&&l<uZ[i].y+15.)pv=false;}
 vec3 g0=texture(tGr,w.xz*.13).rgb,g1=texture(tGr,w.zx*.021+.3).rgb,g2=texture(tGr,w.xz*.0047+.6).rgb;vec3 c=g0*mix(vec3(1.),g1*2.,.55)*mix(vec3(1.),g2*2.,.35);
 float dcam=distance(w,uCam),far=smoothstep(40.,160.,dcam);vec3 pn=vec3(0.);float pao=1.;GX=dFdx(w.xz);GY=dFdy(w.xz);
 if(uPa.w>.5){float ff=smoothstep(12.,90.,dcam);if(!pv&&(uLand<.5||uCut.w>.5))PD=ph2(0.,w.xz,uPd.w,g1.g,ff);
  if(a>7.5){vec3 A=ph2(1.,w.xz,uPa.w>1.5?.16:.30,g1.r,ff);float k=smoothstep(.40,.60,g2.g*.55+g1.b*.50+(A.g-1.)*.10);vec3 B=A;
#if QL>0
   if(k>.01)B=ph2(2.,w.xz,.27,g1.b,ff);
#endif
   vec3 tc=textureLod(tGr,w.xz*.13,6.).rgb*mix(vec3(1.),g1*2.,.34)*mix(vec3(1.),g2*2.,.30);float tl=dot(tc,vec3(.3,.59,.11));c=mix(A*mix(tc,tl*uPa.rgb,uPb.w),B*mix(tc,tl*uPb.rgb,min(1.,uPb.w+.38)),k*uPr.w);g0=mix(A,B,k)*.5;
#if QL>1
   {float ao1,ao2;vec2 n1=pnm(1.,w.xz,uPa.w>1.5?.16:.30,ao1),n2=pnm(2.,w.xz,.27,ao2);vec2 nn=mix(n1,n2,k)*(1.-ff);pn=vec3(nn.x,0.,nn.y)*.9;pao=mix(1.,mix(ao1,ao2,k),1.-ff);}
#endif
  }else{g0=mix(g0,PD*.5,.5);
#if QL>1
   if(!pv){float q_;vec2 n1=pnm(0.,w.xz,uPd.w,q_)*(1.-ff);pn=vec3(n1.x,0.,n1.y)*.9;}
#endif
  }}
 if(!pv){
 if(uC==0){float s=smoothstep(-.1,.1,sin(d*.5236));c*=mix(1.,mix(.90,1.09,s),smoothstep(34.,18.,a));}
 else if(uC==5&&a>15.5){vec2 m=mat2(.94,.34,-.34,.94)*w.xz,k=m/vec2(34.,23.);vec2 i=floor(k),f=abs(fract(k)-.5),e=fwidth(k);float r=h21(i);float bk=1.-smoothstep(.478-e.x,.478+e.x,f.x);bk*=1.-smoothstep(.468-e.y,.468+e.y,f.y);
  float row=.5+.5*sin(m.y*7.);row=mix(row,.5,clamp(fwidth(m.y)*3.,0.,1.));vec3 V=normalize(uCam-w);float fr=pow(1.-max(0.,V.y),3.);
  vec3 wet=mix(vec3(.20,.30,.26),uHor*.95,.25+.65*fr);vec3 gr=mix(vec3(.36,.60,.16),vec3(.52,.74,.22),r)*(.75+.5*g0.g);vec3 gd=vec3(.86,.68,.20)*(.72+.6*g0.g);
  vec3 f0=r<.34?mix(wet,gr,row*.62):r<.74?gr*(.82+.3*row):gd*(.84+.28*row);c=mix(c,f0,bk*smoothstep(15.5,17.,a)*smoothstep(215.,185.,a));}
 else if(uC==7){float h=h21(floor(w.xz/7.)),dt=smoothstep(.40,.70,g2.g*.6+g1.r*.5);c*=mix(vec3(.62,.61,.60),vec3(.44,.42,.41),dt)*(.90+.18*h);vec2 k=w.xz/7.;vec2 e=fwidth(k);float l=max(ln(k.x,.006,e.x),ln(k.y,.006,e.y))*(1.-min(1.,max(e.x,e.y)*2.));if(a<150.||u>0.)c*=1.-.35*l;float us=sign(u)*a,y=box(us,17.2,17.5,eu)+box(us,43.6,44.6,eu);c=mix(c,vec3(.92,.68,.14)*(.6+.5*g0.r),clamp(y,0.,1.)*.8);if(u<0.)c=mix(c,vec3(.44,.50,.26)*(.6+.8*g0.g),smoothstep(150.,200.,a));}
 else if(uC==8){vec2 k=a<19.?vec2(u,d)/1.2:w.xz/9.;vec2 e=fwidth(k);float l=max(ln(k.x,.02,e.x),ln(k.y,.02,e.y))*(1.-min(1.,max(e.x,e.y)*1.6));c*=1.-.28*l;if(a<19.)c*=.90+.20*h21(floor(k));c=mix(vec3(dot(c,vec3(.30,.55,.15))),c,.22)*vec3(.99,1.,1.02)*.72;}
 else if(uC==9){glow=smoothstep(.42,.75,g0.r-g0.b*1.4)*(.8+.35*sin(uTime*1.6+w.x*.2+w.z*.13))*smoothstep(10.,15.,a);}
 else if((uC==4||uC==6)&&a>12.){float dn=.75*smoothstep(.34,.62,texture(tTar,w.xz*.021).g*.7+g1.r*.35)*smoothstep(40.,18.,a);vec2 s=leaf(w.xz,uC==4?8.:5.,dn);c=mix(c,leafC(s.y),s.x*.92);}
 else if(uC==11&&a>14.){vec2 m=mat2(.8,.6,-.6,.8)*w.xz;float row=.5+.5*sin(m.y*3.2);row=mix(row,.55,clamp(fwidth(m.y)*1.6,0.,1.));float pt=smoothstep(.30,.50,g2.g+.5*g1.g);c=mix(c,vec3(.56,.40,.84)*(.6+.8*g0.g),row*smoothstep(14.,17.,a)*smoothstep(120.,90.,a)*.85);}
 if(uGp.x>.5)gpat(c,u,a,w,g0,g1,g2);
 {float q=dot(c,vec3(.30,.59,.11));if(uC==0||uC==4||uC==5)c=mix(vec3(q),c,.70)*vec3(1.02,.93,1.0);else if(uC==2)c=mix(vec3(q),c,.74)*mix(vec3(.96,.92,.90),vec3(1.1,1.14,1.12),smoothstep(.3,.7,g2.g));else if(uC==1)c=mix(vec3(q),c,.82)*vec3(.78,.76,.74);else if(uC==3)c*=vec3(.84,.87,.92);else if(uC==12)c=mix(vec3(q),c,.74)*vec3(1.01,.95,1.0);}
 // がけは岩の色
 float st=smoothstep(.86,.70,N.y+.10*(g1.r-.5));if(a>13.&&st>0.){vec3 rk=uRock*(.62+.76*g1.r)*(.8+.4*g0.g);if(uPa.w>.5){vec3 k_=N*N;float f=uPd.w>.0?.085:.085;vec3 r1=textureGrad(tPh,vec3(w.xy*f*vec2(1.,-1.),3.),dFdx(w.xy)*f,dFdy(w.xy)*f).rgb,r2=textureGrad(tPh,vec3(w.zy*f*vec2(1.,-1.),3.),dFdx(w.zy)*f,dFdy(w.zy)*f).rgb;vec3 R=mix(r1,r2,smoothstep(.35,.65,k_.x/(k_.x+k_.z+1e-3)))*2.;R*=mix(vec3(1.),ph(3.,vec2(w.x+w.z,w.y)*1.,.011),.5);rk=uRock*uPr.rgb*R*(.70+.44*g1.r);pn=mix(pn,(R-1.)*vec3(.5,.3,.5),st);}if(uC==2){float y=w.y+g2.r*9.+g1.g*1.6,s=sin(y*.46)+.6*sin(y*1.07+1.)+.35*sin(y*2.7);rk*=mix(vec3(.80,.68,.64),vec3(1.16,1.14,1.12),smoothstep(-.7,.9,s))*mix(vec3(1.),vec3(1.12,1.22,1.30),smoothstep(.9,1.4,s)*.8);}c=mix(c,rk,st);}
 }
 float lf=fract(d/LAPN)*LAPN;if(uCut.w>.5&&uCut.w<1.5&&lf-uCut.x>uCut.z*.5)lf+=uTk2;for(int i=0;i<4;i++)if(uZ[i].z>0.){float s=uZ[i].z,j=s>6.5?(g1.r-.5)*16.+(g0.g-.5)*5.+sin(u*.9)*1.2:s==1.?(g1.r-.5)*3.:s==4.?(g0.g-.5)*3.+(g1.r-.5)*2.:0.,k=box(lf+j,uZ[i].x,uZ[i].y,max(ed,s>9.5?9.:s>6.5?2.6:s==4.?.4:.35));if(k>zk||k>.5&&s==1.){zk=k;zt=uZ[i].z;}}
 float wz=zt>9.5?zk:0.,dp=max(uDp,1.2*wz),nk=zt>6.5&&zt<9.5?zk:0.,wetS=0.,foam=0.,sea=0.;
 if(zt==4.&&a<34.&&a>8.){vec3 m=vec3(.40,.29,.18)*(.7+.6*g0.g);float r=abs(lf-.5*(uZ[0].x+uZ[0].y));r=1e3;for(int i=0;i<4;i++)if(uZ[i].z==4.)r=min(r,abs(lf-.5*(uZ[i].x+uZ[i].y)));m*=1.-.35*exp(-pow((r-.95)*3.,2.));c=mix(c,m,smoothstep(4.3,3.2,r+(g1.r-.5)*1.6)*smoothstep(34.,26.,a));}
 if(uLand<.5){
 vec3 t=texture(tTar,vec2(u,d)*.21).rgb;vec3 t2=texture(tTar,vec2(u,d)*.043).rgb;
 // 舗装。石のつぶ、流れるような走り跡、つぎ目、ひび、直した所
 rd=texture(tRd,vec2(u,d)*.1);vec4 li=texture(tLn,vec2(lf/LAPN,.5));float lu=(li.b-.5)*16.*hw/8.,x=u-lu;
 vec3 base=uTr.w>.5?uTr.rgb:uC==1?vec3(.42,.41,.39):uC==2?vec3(.40,.35,.325):uC==3?vec3(.36,.375,.40):uC==4?vec3(.375,.365,.37):uC==6?vec3(.355,.34,.33):uC==7?vec3(.395,.39,.385):uC==8?vec3(.30,.305,.32):uC==9?vec3(.27,.245,.25):uC==10?vec3(.365,.37,.34):uC==11?vec3(.33,.335,.37):vec3(.375,.375,.38);
 float gr=(rd.r-.5);if(uPa.w>.5){vec3 q_=ph(4.,w.xz,.32);gr=mix(gr,(q_.g*mix(1.,ph(4.,PR*w.xz,.047).g,.55)-1.)*1.15,.72);}float st=texture(tTar,vec2(u*.31+.13,d*.0105)).g-.5;vec3 tar=base*(1.+gr*.95+(t2-.5)*.20+st*.34+(t.g-.5)*.16);
 float ew=smoothstep(.34,.60,t2.r*.6+g1.g*.5);
#if QL>0
 {float s0=abs(abs(u)-hw*.333-.42-.05*sin(d*.35)),sj=fract(d/53.);sj=abs(sj-.5)*53.+(t.b-.5)*.12;float jl=exp(-pow(s0/(.018+eu*.6),2.))*min(1.,.02/(eu+.004))*(.35+.65*step(.4,fract(d*.031))),jt=exp(-pow(sj/(.03+ed*.5),2.))*min(1.,.04/(ed+.01));
  float ci=floor(d/37.)+floor(mod(abs(uCut.x)*1.7,97.)),h=h21(vec2(ci,uC));if(h<.42){float z=h21(vec2(ci,3.+float(uC))),pw=1.1+1.5*z,pl=2.+5.*h21(vec2(ci,5.)),pu=(h21(vec2(ci,9.))-.5)*2.*(hw-pw-.8),pd=fract(d/37.)*37.-18.5;vec2 b=vec2(abs(u-pu)-pw,abs(pd)-pl);float in_=max(b.x-(t.r-.5)*.05,b.y-(t.g-.5)*.05),k=smoothstep(eu+ed*.3,-eu-ed*.3,in_);tar=mix(tar,base*(.74+.34*z)*(1.+gr*.7),k*.85);tar*=1.-.42*smoothstep(.07+eu,.02,abs(in_));}
  tar*=1.-.40*max(jl,jt);
  float ag=uC==2||uC==9||uC==10?.10:uC==8||uC==7?-.10:uC==11||uC==6?-.02:-.05,c0=rd.a*smoothstep(.44,.66,t2.b*.55+ew*.22+smoothstep(4.,7.8,a)*.16+ag),c1=texture(tRd,vec2(u,d)*.037+.21).a*smoothstep(.52,.66,t2.r+ag*.6);
  tar=mix(tar,vec3(.085,.08,.08),c0*.70);tar=mix(tar,vec3(.10,.10,.105),smoothstep(.25,.6,c1)*.60);}
#endif
 // 走る線にたまったゴムと、ブレーキの跡
 {float w2=exp(-x*x*.42),tr=exp(-pow((abs(x)-.80)*3.1,2.));tar*=1.-(.10+.16*li.a)*w2-(.07+.13*li.a)*tr*(.6+.8*st+.4);
#if QL>0
  float sc=floor(d/31.)+floor(mod(abs(uCut.x)*2.3,89.)),z=h21(vec2(sc,11.)),y=fract(d/31.);if(z<.25+.75*li.a){float cu=(z*9.-floor(z*9.)-.5)*3.,sx=x-cu-(h21(vec2(sc,2.))-.5)*4.*y*y,l=smoothstep(.02,.12,y)*smoothstep(.55+.4*z,.40+.3*z,y);float m=max(exp(-pow((sx-.78)*9.,2.)),exp(-pow((sx+.78)*9.,2.))*.8);tar*=1.-.50*m*l*(.55+.9*rd.r);}
#endif
 }
 if(uC==3)tar=mix(tar,vec3(.74,.79,.86)*(.92+.2*t.r),smoothstep(.55,.9,t2.r*1.1+smoothstep(5.,8.5,a)*.42)*.75);
 if(uC==2)tar=mix(tar,uSide*.86*(.8+.4*rd.r),smoothstep(.62,1.,t2.g+smoothstep(4.5,8.5,a)*.40)*.60);
 if(uC==1)tar=mix(tar,uSide*.92*(.85+.3*rd.r),smoothstep(.66,1.,t2.g+smoothstep(5.5,8.5,a)*.36)*.62);
 if(uC==9)tar=mix(tar,uSide*.9*(.7+.6*rd.r),smoothstep(.62,1.,t2.g+smoothstep(4.5,8.5,a)*.40)*.6);
 if(uC==10)tar=mix(tar,vec3(.22,.29,.14)*(.7+.6*rd.r),smoothstep(.64,1.,t2.g+smoothstep(4.5,8.5,a)*.40)*.6);
 bp=(rd.gb-.5)*(1.-.5*zk);
 float ln0=1.;
 // 石だたみ、氷、板張り、土、鉄板、タイル
 if(zk>0.){vec3 z=tar;float hh;if(zt==1.){vec2 k=vec2(u/1.7+.5*mod(floor(d/1.15),2.),d/1.15),e=fwidth(k),f=abs(fract(k)-.5);float j=max(smoothstep(.47-e.x,.47+e.x,f.x),smoothstep(.455-e.y,.455+e.y,f.y));float q=clamp(1.-max(e.x,e.y)*1.8,0.,1.);hh=h21(floor(k));if(uPw>.5){vec3 cb=rwl(8.,vec2(u,d)*.36),c1=mix(uRock,vec3(.50,.49,.47),.6);j=smoothstep(.62,.30,cb.g)*q;q=1.;z=c1*cb*(.80+.34*t2.r+.12*t.g);}else z=mix(uRock,vec3(.50,.49,.47),.45)*mix(1.,(.78+.40*hh)*(1.-.55*j),q)*(.80+.42*t.g);if(uC==9)z=z*.8+vec3(.9,.28,.04)*j*q*.5;if(uC==10)z=mix(z,vec3(.24,.34,.15),smoothstep(.45,.8,t2.g+j*q*.3)*.7);ln0=0.;}
  else if(zt==2.){vec2 k=texture(tTar,w.xz*.031).rg+texture(tTar,w.zx*.083).gb*.5;float cr=smoothstep(.028,.0,abs(k.x-.72))*.8+smoothstep(.02,.0,abs(k.y-.80))*.6;z=mix(vec3(.46,.68,.84),vec3(.76,.90,.98),smoothstep(.35,.75,g1.r*.6+t2.r*.5))*(.92+.16*t.r);z=mix(z,vec3(.96,.99,1.),cr*.7);z=mix(z,vec3(.93,.96,1.),smoothstep(5.4,8.,a+(t2.g-.5)*3.)*.9);ln0=.25;}
  else if(zt==3.){float k=d/.46,e=fwidth(k),f=abs(fract(k)-.5);float q=clamp(1.-e*1.8,0.,1.);hh=h21(vec2(floor(k),3.));float g=texture(tGr,vec2(u*.07,d*1.9)).g;z=mix(vec3(.34,.27,.21),vec3(.55,.45,.35),mix(.5,hh,q))*(.72+.5*g);if(uPw>.5)z=vec3(.45,.37,.29)*rwl(0.,vec2(u*.24,d*.24))*(.78+.4*t2.r);else z*=1.-.7*smoothstep(.44-e,.44+e,f)*q;z*=1.-.45*box(abs(a-6.6),-.05,.05,eu)*q;if(uC==11)z*=vec3(.7,.72,.86);ln0=0.;}
  else if(zt==4.){z=vec3(.40,.29,.18)*(.66+.7*t.g);z=mix(tar,z,smoothstep(.30,.62,t2.g+.35*(1.-smoothstep(3.,4.4,abs(lf-.5*(uZ[0].x+uZ[0].y))))+.25));ln0=.3;}
  else if(zt==5.){vec2 k=vec2(u/2.6,d/3.2),e=fwidth(k),f=abs(fract(k)-.5);float j=max(smoothstep(.48-e.x,.48+e.x,f.x),smoothstep(.485-e.y,.485+e.y,f.y));float q=clamp(1.-max(e.x,e.y)*1.6,0.,1.);hh=h21(floor(k));vec2 m=vec2(u+d,u-d)*2.6;float tr=smoothstep(.36,.44,abs(fract(m.x)-.5))*step(.5,fract(m.y*.5));z=vec3(.36,.37,.41)*mix(1.,(.84+.3*hh)*(1.-.6*j),q)*(.75+.5*t.r)*(1.+.22*tr*clamp(1.-fwidth(m.x)*2.,0.,1.));z=mix(z,vec3(.46,.28,.18),smoothstep(.62,.9,t2.g+.2*j)*.5);ln0=.8;}
  else if(zt==6.){vec2 k=mat2(.707,.707,-.707,.707)*vec2(u,d)/1.35,e=fwidth(k),f=abs(fract(k)-.5);float q=clamp(1.-max(e.x,e.y)*1.8,0.,1.);float ch=mod(floor(k.x)+floor(k.y),2.);z=mix(vec3(.66,.58,.47),mix(vec3(.80,.74,.63),vec3(.58,.34,.26),ch),.35+.65*q)*(.80+.34*t.g);z*=1.-.35*max(smoothstep(.47-e.x,.47+e.x,f.x),smoothstep(.47-e.y,.47+e.y,f.y))*q;z=mix(z,vec3(.24,.40,.40),box(abs(a-6.),-.22,.22,eu));ln0=0.;}
  else if(zt>9.5){z=tar*mix(vec3(.58,.60,.64),vec3(.72,.73,.75),smoothstep(.35,.7,t2.r));}
  else if(zt>6.5)z=natural(u,d,a,hw,lf,t,t2,g0,g1);
  tar=mix(tar,z,zk);if(nk>0.)ln0=0.;}
 ln0=mix(1.,ln0,smoothstep(0.,.6,zk));vec3 wh=vec3(.93,.93,.91)*(.86+.22*t.r);
 float dash=box(hw<5.?abs(u):abs(u)-hw*.333,-.09,.09,eu)*box(fract(d/9.)*9.,1.,5.,ed);tar=mix(tar,wh,dash*.85*ln0);
 tar=mix(tar,wh,box(a,7.35,7.58,eu)*max(ln0,nk>0.?0.:.35));
 if(uC==8){float z=0.;for(int i=0;i<5;i++){float q=float[5](214.,318.,462.,720.,848.)[i];z+=box(lf,q,q+3.4,ed);}tar=mix(tar,wh,z*box(fract(u/1.5)*1.5,.4,1.1,eu)*(1.-smoothstep(7.1,7.3,a))*.9);}
 float ck=step(.5,fract(u*.5))==step(.5,fract(lf*.5))?1.:0.;tar=mix(tar,mix(vec3(.07),vec3(.95),ck),box(lf,.0,3.,ed)*(1.-smoothstep(7.2,7.4,a))*(1.-.45*nk));
 if(pv)c=tar;else{
 // 道のはし。縁石はカーブだけ。ほかは、コースごとの側溝や、くずれた舗装のふちと砂利
 float sd_=u<0.?li.r:li.g,kk=step(5.,hw)*smoothstep(.45,.55,sd_)*(1.-smoothstep(.0,.35,nk))*(1.-smoothstep(1150.,1160.,0.)),kb=box(a,8.,9.15,eu)*kk;
 float ks=smoothstep(-ed*.7,ed*.7,abs(fract(d/3.)-.5)*3.-.75);ks=mix(ks,.5,smoothstep(.8,2.,ed));vec3 kc=mix(uK0,uK1,ks)*(.80+.30*rd.r+.12*t.g);kc=mix(kc,vec3(.40,.385,.36),smoothstep(.50,.78,t2.g+.35*rd.a)*.55);kc*=1.-.55*exp(-pow(abs(abs(fract(d/3.)-.5)*3.-.75)*22.,2.))*clamp(1.-ed*4.,0.,1.);
 {float r_=smoothstep(12.9,12.2,a)*smoothstep(9.1,9.4,a);  // 縁石のうしろの砂利
 float gv=smoothstep(.30,.52,rd.r*.7+g0.r*.35);vec3 gc=mix(uSide*.62,vec3(.50,.47,.42),uC==2||uC==1||uC==9?.25:.75)*(.62+.75*rd.r);
 float jag=(g0.g-.5)*2.6+(g1.r-.5)*2.2+(t.g-.5)*.5,wd=smoothstep(10.9+(uC==0||uC==4||uC==5||uC==11?0.:1.4),8.9,a+jag);
 float gut=uC==4||uC==5||uC==6?.62:uC==7?1.5:uC==8?.34:0.;vec3 sc=c;
 if(uC!=8)sc=mix(c,gc,wd*(uC==3?.0:.86));if(uC==3)sc=mix(c,vec3(.72,.76,.82)*(.86+.2*rd.r),wd*.5);
 float wob=gut>0.?0.:(1.-kk)*((t.r-.5)*.34+(g0.g-.5)*.60+(rd.a)*.18);
 float ea=a+wob+nk*((g1.r-.5)*3.4+(g0.g-.5)*2.2),in2=1.-smoothstep(8.-eu-nk*1.7,8.+eu+nk*1.5,ea);
 if(nk<1.)sc*=1.-.42*exp(-pow((ea-8.10)*7.,2.))*(1.-nk)*(1.-kk);
 // コンクリートの側溝とふち石
 if(gut>0.){float q=clamp(1.-ed*(uC==7?1.:2.5),0.,1.),L=uC==7?3.:uC==8?1.:.6,j=smoothstep(.5-.018/L-ed/L,.5-.004/L,abs(fract(d/L)-.5))*q,id=h21(vec2(floor(d/L),u>0.?1.:2.));vec3 gk=(uC==8?vec3(.56,.555,.55):vec3(.50,.49,.465))*(.74+.34*rd.r+.16*t.g)*(.92+.16*id*q)*(1.-.55*j);
  if(uC!=8&&uC!=7){float gt=box(fract(d/6.)*6.,.0,.6,ed)*step(.05,fract(d/6.));gk=mix(gk,vec3(.12,.12,.125)+.22*step(.5,fract(u*14.))*clamp(1.-eu*14.,0.,1.),gt*box(a,8.10,8.52,eu)*.9);}
  gk=mix(gk,vec3(.24,.25,.17),smoothstep(.55,.85,t2.g+.25*rd.a)*(uC==8?.1:.45));float gm=box(a,8.,8.+gut,eu)*(1.-nk);sc=mix(sc,gk,gm);sc*=1.-.5*exp(-pow((a-8.)/(.03+eu),2.))*(1.-nk);if(uC==8)bp.x+=sign(u)*.9*box(a,8.,8.07,eu)*(1.-nk);}
 c=mix(sc,tar,in2);c=mix(c,kc,kb);bp*=mix(1.,.55,kb);bp=mix(bp*.5,bp,in2);
 // 縁石のもり上がり。外へ向かって高くなり、うしろで落ちる
 if(kb>.01){float q=clamp((a-8.)/1.15,0.,1.),rg=cos(d*17.95)*clamp(1.-ed*7.,0.,1.);bp=mix(bp,vec2(-sign(u)*(q<.82?.16:-.95),rg*.22*q),kb);}
 c*=1.-.40*exp(-pow((a-9.2)*6.,2.))*kk*(1.-nk);}
 if(uC==4||uC==6){float cl=smoothstep(.42,.66,texture(tTar,w.xz*.017).g*.7+texture(tTar,w.zx*.09).r*.42),dn=(.05+.80*smoothstep(3.2,8.4,a)*(.25+.75*cl)+.30*cl*cl)*(1.-.75*(1.-smoothstep(1.,3.2,abs(x)))),z1=smoothstep(12.8,9.6,a);vec2 s1=leaf(w.xz,uC==4?9.:5.5,dn),s2=leaf(w.zx+3.7,uC==4?12.5:8.,dn*.8);c=mix(c,leafC(s2.y)*(.86+.2*t.r),s2.x*z1);c=mix(c,leafC(s1.y)*(.90+.2*t.r),s1.x*z1);}
 }}
 if(!pv)cutroad(c,u,d,a,hw,lf,g0,g1,pn,bp,N);
 beach(c,u,d,a,hw,lf,g0,g1,sea,wetS,foam);
 float icy=ice(c,u,lf,g0,g1);
 vec3 Np=normalize(N+pn*(1.-clamp(sea+icy,0.,1.)));float nl=max(0.,dot(N,uSunD)),up=max(.2,uSunD.y);float l=mix(.72,.72*nl/up,smoothstep(12.,16.,a)*.85);
 l=mix(l,.72,sea);pao=mix(pao,1.,sea);float sg=0.,bl=clamp(max(0.,dot(Np,uSunD))/max(.16,dot(N,uSunD)),.30,1.85),bl0=bl;
#if QL>0
if(uLand<.5&&a<20.){
  // 道ばたの木の影が、日の向きに道へのびる
  vec3 dx=dFdx(w),dy=dFdy(w);float ux=dFdx(u),uy=dFdy(u),dd=dx.x*dy.z-dx.z*dy.x;vec2 gu=vec2(ux*dy.z-uy*dx.z,dx.x*uy-dy.x*ux)/(abs(dd)<1e-9?1e-9:dd);gu/=max(1e-4,length(gu));vec3 gn=normalize(N+pn*(a<8.&&nk<.5?0.:1.)+vec3(gu.x*bp.x-gu.y*bp.y,0.,gu.y*bp.x+gu.x*bp.y)*1.25);bl=clamp(max(0.,dot(gn,uSunD))/max(.16,dot(N,uSunD)),.35,1.75);bl=mix(mix(1.,bl,.80),bl0,smoothstep(13.,20.,a));bl=mix(bl,1.,sea);vec2 sh=uSunD.xz/max(.25,uSunD.y)*uCp.x;float up=abs(u+dot(gu,sh))-hw+8.;vec2 q=w.xz+sh;
  float cn=smoothstep(12.5,16.5,up)*(1.-smoothstep(28.,34.,up));float b=texture(tN,q*.028).g,lv=texture(tN,q*.12+uTime*.0012).g,l2=QL>1?texture(tN,q*.33-uTime*.002).g:lv;float de=smoothstep(.40,.56,b*.62+lv*.40)*smoothstep(.22,.50,lv*.55+l2*.50);float sdw=uCp.y*cn*de*(1.-smoothstep(13.,20.,a))*(1.-.65*sv(w));uSun*=1.-sdw;
  // 低い日のてり返し
  vec3 V=normalize(uCam-w),H=normalize(V+uSunD);sg=a<8.?(pow(max(0.,dot(H,gn)),70.)*(.25+1.3*rd.r)+.30*pow(max(0.,H.y),14.)*rd.r)*(1.-sdw):0.;}
#endif

 // 草と砂の色を、まわりの物の落ちついた色にそろえる
 if(a>9.2&&sea<.5){float gd=max(0.,c.g-max(c.r,c.b)),lu=dot(c,vec3(.36,.50,.14));c=mix(c,vec3(lu)*vec3(1.04,1.,.88),min(.46,gd*2.2));if(uC==1)c*=mix(vec3(.86,.85,.88),vec3(1.),max(sea,wetS*.5));if(uC==2)c=mix(c,vec3(lu)*vec3(1.12,.96,.82),.22);}
 if(uC==3)c*=vec3(.80,.815,.84)*(.90+.20*g0.g);
 // 日かげの地面にも、空と木もれ日の光が回りこむ。これが無いと、森の道が真っ黒につぶれる
 {float ks=1.-clamp(uSun.g/max(uSn.g,.01),0.,1.);c*=mix(uAmb,uAmb+vec3(dot(uAmb,vec3(.30,.45,.25)))*mix(vec3(1.),uSn/max(uSn.g,.01),.35)*.85,ks)*(.60+.12*N.y)*mix(1.,pao,.7)+uSun*l*.92*bl;}c+=uSun*sg*.42;c+=vec3(1.25,.42,.06)*glow;
 // gz は、道がまわりをうつす強さ。1-gz を絵の a に書いておき、仕上げ(post)で景色をうつす
 float gz=0.;
 if(a<8.&&uLand<.5){vec3 V=normalize(uCam-w);float fr=pow(1.-max(0.,V.y),5.),po=0.,rm=1.-smoothstep(7.2,8.,a);
#if QL>0
  float pn=g1.g;if(dp>0.)pn=texture(tN,w.xz*.021).g*.62+texture(tN,w.xz*.13+.4).g*.38;po=(1.-nk)*rm*(smoothstep(.75,.1,abs(abs(abs(u)-2.6)-.78))*.5+smoothstep(.42,.70,pn)*.45);c*=1.-.13*po;
  float pd=dp>0.?(1.-nk)*rm*dp*smoothstep(.60-.10*dp,.66-.08*dp,pn):0.;c*=1.-.42*pd;gz=max((1.-nk)*rm*dp*(.12+.30*po),.95*pd);gz=max(gz,icy*.75*rm);if(uSr<.5){c=mix(c,mix(hz(-V*vec3(1.,-1.,1.)),uSky,.35)*.9,pd*(.18+.72*fr));gz=0.;}   // 映りこみを計算しない端末では、空の色だけをうつす
#endif
  c=mix(c,hz(-V*vec3(1.,-1.,1.))*.95,min(.62,fr*mix(mix(.31,.05,nk),.55,wz)*(1.+.9*po)+.05*wz));}
 o=vec4(fog(c,w),1.-gz);}`],
rdb:[`in vec2 p;out vec2 q;void main(){q=p*.5+.5;gl_Position=vec4(p,0.,1.);}`,
`in vec2 q;out vec4 o;uniform float uN;
vec2 h2(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.xx+a.yz)*a.zy);}
vec3 cel(vec2 p,float n){vec2 i=floor(p*n),f=fract(p*n);float a=9.,b=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),c=mod(i+g,n),h=h2(c+n);float d=length(g+h*.86+.07-f);if(d<a){b=a;a=d;id=h2(c+n*3.).x;}else if(d<b)b=d;}return vec3(a,b,id);}
float vn(vec2 p,float n){vec2 i=floor(p*n),f=fract(p*n);f=f*f*(3.-2.*f);float a=h2(mod(i,n)+n*7.).x,b=h2(mod(i+vec2(1,0),n)+n*7.).x,c=h2(mod(i+vec2(0,1),n)+n*7.).x,d=h2(mod(i+1.,n)+n*7.).x;return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
vec2 agg(vec2 p){vec3 a=cel(p,uN>600.?230.:128.),b=cel(p+.31,uN>600.?118.:70.);float s=smoothstep(.62,.12,a.x),z=smoothstep(.50,.10,b.x)*step(.45,b.z);return vec2(max(s*.7,z),mix(a.z,b.z,z)*.75+.25*s);}
float crk(vec2 p,float n,float w){vec2 v=vec2(vn(p,n*3.),vn(p+.37,n*3.))-.5+(vec2(vn(p,n*11.),vn(p+.71,n*11.))-.5)*.45;vec3 c=cel(fract(p+v*.55/n),n);return smoothstep(w,w*.15,c.y-c.x);}
void main(){float e=1./uN;vec2 a=agg(q);float h=a.x,hx=agg(q+vec2(e,0)).x-h,hy=agg(q+vec2(0,e)).x-h;
 float c1=crk(q,5.,.020),c2=crk(q+.23,19.,.075)*smoothstep(.56,.70,vn(q,5.)),c=max(c1,c2*.85);
 float l=.5+.42*(a.y-.5)+.16*(vn(q,41.)-.5)+.14*(h-.5);o=vec4(l,.5-hx*.8,.5-hy*.8,c);}`],
// 水、氷、溶岩。q は深さ
wat:[`in vec3 p;in float q;out vec3 w;out float dp;uniform mat4 VP;void main(){w=p;dp=q;gl_Position=VP*vec4(p,1.);}`,
FOG+`in vec3 w;in float dp;out vec4 o;uniform sampler2D tTar,tK;uniform vec3 uW0,uW1,uTop;uniform int uK;
void main(){vec3 V=normalize(uCam-w);float t=uTime;vec3 a=texture(tTar,w.xz*.035+vec2(t*.010,t*.006)).rgb,b=texture(tTar,mat2(.80,.60,-.60,.80)*w.xz*.081-vec2(t*.013,-t*.009)).rgb;
 // 遠くでは、向きと大きさのちがう模様に替え、さざ波を弱める。同じ模様のくり返しが、ます目に見えないように
 float ds=distance(w,uCam),fa=smoothstep(35.,190.,ds);if(uK!=2){vec3 e=texture(tTar,mat2(.33,.944,-.944,.33)*w.xz*.0127+vec2(t*.004,-t*.003)).rgb;a=mix(a,e,fa*.8);b=mix(b,vec3(.5),fa*.65);}float n0=a.r+b.g-1.;
 if(uK==2){vec2 wq=w.xz+vec2(b.r-.5,a.g-.5)*1.6;float cr=abs(textureLod(tTar,wq*.013+vec2(t*.0016,0.),4.2).r+.6*textureLod(tTar,wq.yx*.029-vec2(t*.003,0.),3.4).g-.80)*1.7;float h=smoothstep(.13,.0,cr+.04*n0);vec3 c=mix(vec3(.10,.045,.04),vec3(1.5,.42,.04),h);c=mix(c,vec3(1.6,.95,.22),smoothstep(.55,1.,h));c=mix(c,vec3(1.5,.55,.08),smoothstep(1.2,.1,dp));c*=.85+.15*sin(t*1.3+w.x*.15);o=vec4(fog(c,w),1.)*smoothstep(-.05,.15,dp);return;}
 vec3 N=normalize(vec3((a.r-.5+b.r-.5)*(uK==1?.10:.55-.25*fa),1.,(a.g-.5+b.g-.5)*(uK==1?.10:.55-.25*fa)));float fr=.03+.97*pow(1.-max(0.,dot(N,V)),5.);vec3 R=reflect(-V,N);
 vec3 c=mix(uW0,uW1,smoothstep(.2,5.5,dp))*(uAmb+uSun*.5);if(uK==1){float k=smoothstep(.05,.0,abs(a.b-.5));c=c*(.92+.2*b.r)+vec3(.12)*k;}
 vec3 s=mix(hz(R),uTop,smoothstep(0.,.8,R.y));{vec4 k=textureLod(tK,vec2(atan(R.x,R.z)/6.2831853,1.-pow(clamp(asin(clamp(R.y,0.,1.))/1.5708,0.,1.),.7143)),2.);s=s*(1.-k.a)+k.rgb;}c=mix(c,s,clamp(fr*.85,0.,1.));c+=uSun*pow(max(0.,dot(R,uSunD)),140.)*1.3+uSun*pow(max(0.,dot(R,uSunD)),12.)*.10;
 float wv=uK==3?.5+.5*sin(t*.9+w.x*.03+w.z*.02):.4;float fo=exp(-pow((dp-.18-.25*wv)*3.2,2.))*.9+(uK==3?.45*exp(-pow((dp-1.3-.4*sin(t*.7+w.x*.05))*2.8,2.)):0.);c=mix(c,uAmb+uSun*.5,clamp(fo*(.35+a.r*1.1),0.,1.)*(uK==1?.25:uK==3?1.:.13));
 float al=smoothstep(-.02,.35,dp)*(uK==0?clamp(mix(.34,.97,smoothstep(0.,2.6,dp))+fr*.6,0.,.98):mix(.62,.97,smoothstep(0.,3.,dp)));o=vec4(fog(c,w)*al,al);}`],
// 沿道の建物
prop:[`in vec3 p;in vec4 n,c;in float mt;in vec2 q;uniform mat4 VP,MM;uniform float uTime;out vec3 w,N,C,lp;out vec2 t;out float ao;flat out int m;
void main(){vec3 L=p;lp=p;m=int(mt+.5);ao=c.a;t=q;if(m==5){float k=c.a;ao=1.;L+=n.xyz*sin(uTime*5.+p.x*.7+p.z*.5-k*3.)*.22*k;L.y+=sin(uTime*4.+p.x-k*2.)*.07*k;}vec4 a=MM*vec4(L,1.);w=a.xyz;N=mat3(MM)*n.xyz;C=c.rgb;gl_Position=VP*a;}`,
FOG+`in vec3 w,N,C,lp;in vec2 t;in float ao;flat in int m;out vec4 o;uniform vec3 uTop,uSide;
// うつりこみ。車と同じ景色(空、雲のすじ、遠くの木立、地面)をうつす
vec3 env(vec3 r){float y=r.y,a=atan(r.x,r.z);vec3 s=mix(uHor*1.05,uTop*1.02,smoothstep(.02,.80,y));s+=vec3(1.,.97,.92)*smoothstep(.22,.34,y+.05*sin(a*3.+1.))*smoothstep(.62,.46,y+.05*sin(a*2.))*.42*(1.-uNt);s+=uSun*.35*pow(max(0.,dot(r,uSunD)),8.);
 float tr=.045+.030*sin(a*5.)+.018*sin(a*13.+1.)+.010*sin(a*31.);vec3 g=mix(uHor*.55,mix(uSide*.34,vec3(.15,.16,.19),.6),smoothstep(0.,-.30,y));s=mix(uSide*.26+uHor*.10,s,smoothstep(tr-.02,tr+.03,y));return mix(g,s,smoothstep(-.025,.015,y));}
uniform mediump sampler2DArray tPw;uniform float uPw;vec3 wl(float l,vec2 p){return texture(tPw,vec3(p.x,-p.y,l)).rgb*2.;}vec3 wl3(vec3 z,vec3 k,float f){return wl(7.,z.zy*f)*k.x+wl(7.,z.xz*f)*k.y+wl(7.,z.xy*f)*k.z;}
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float gv(float x,float a,float e){float f=abs(fract(x)-.5);return smoothstep(a-e,a+e,f);}
void main(){vec3 n=normalize(N),V=normalize(uCam-w);if(dot(n,V)<0.)n=-n;vec3 G=n,c=C;float gs=.05,pw=24.,A=ao,ds=distance(w,uCam);vec2 e=fwidth(t)+.0005;
 // 模様の向き。gu と gw は、壁にそって t が1だけ進む向きと速さ
 vec3 p1=dFdx(w),p2=dFdy(w),q2=cross(p2,n),q1=cross(n,p1);float det=dot(p1,q2);det=abs(det)<1e-7?1e-7:det;vec3 gu=(q2*dFdx(t.x)+q1*dFdy(t.x))/det,gw=(q2*dFdx(t.y)+q1*dFdy(t.y))/det;float lu=length(gu),lw=length(gw);gu=lu>1e-4?gu/lu:vec3(0.);gw=lw>1e-4?gw/lw:vec3(0.);
 // 汚れ、日やけ、雨だれ。世界の場所で決めるので、同じ形の建物でも1つずつ違う
 // 丸い面(となりの点と向きがちがう)では、向きから横の位置を出すと細い縦じまになる。筒は t を、ほかは8方向にまとめた向きを使う
 vec2 sd=normalize(vec2(-G.z,G.x)+1e-5);bool cv=length(fwidth(G.xz))>2e-4;if(cv){float qa=floor(atan(sd.y,sd.x)*1.27324+.5)*.785398;sd=vec2(cos(qa),sin(qa));}
 vec2 wp=abs(G.y)>.72?w.xz:cv&&lu>.3&&lu<3.?t:vec2(dot(w.xz,sd),w.y);float n1=texture(tN,wp*.037).g,n2=texture(tN,wp*.29+.37).a,n3=texture(tN,vec2(wp.x*.33,wp.y*.021)).g;float dirt=smoothstep(.42,.75,n3)*(abs(G.y)>.72?.3:1.);
 // 近道の岩と雪の壁(14)。面の向きが変わっても、模様がゆがまないように、3つの向きからの模様をまぜる
 if(m==15){vec3 k=pow(abs(normalize(lp)),vec3(4.)),z=lp;k/=k.x+k.y+k.z;   // 転がる岩。模様は岩といっしょに回る
  n1=dot(k,vec3(texture(tN,z.zy*.11).g,texture(tN,z.xz*.11+.3).g,texture(tN,z.xy*.11+.6).g));n2=dot(k,vec3(texture(tN,z.zy*.52).a,texture(tN,z.xz*.52).a,texture(tN,z.xy*.52).a));n3=dot(k,vec3(texture(tN,z.zy*.27).r,texture(tN,z.xz*.27).r,texture(tN,z.xy*.27).r));dirt=0.;}
 // まるい物と動物(17)。面の向きで模様がゆがまないように、3つの向きから
 if(m>16){vec3 k=pow(abs(G),vec3(4.));k/=k.x+k.y+k.z;n2=dot(k,vec3(texture(tN,w.zy*.83).a,texture(tN,w.xz*.83).a,texture(tN,w.xy*.83).a));n1=.5;dirt=0.;}
 if(m==14){vec3 k=pow(abs(G),vec3(4.));k/=k.x+k.y+k.z;n1=dot(k,vec3(texture(tN,w.zy*.037).g,texture(tN,w.xz*.037).g,texture(tN,w.xy*.037).g));n2=dot(k,vec3(texture(tN,w.zy*.29).a,texture(tN,w.xz*.29).a,texture(tN,w.xy*.29).a));dirt=0.;}
 float nr=1.-smoothstep(45.,150.,ds),foot=smoothstep(.78,.50,A);
 // 明かりのついた店(23。25は看板とシャッターのない窓だけ)。ガラスのおくに、棚と品物、天井の明かり、床がある。閉まっている店はシャッター
 if(m==23||m==25){vec2 sz=vec2(1./max(lu,.05),1./max(lw,.05)),f=fract(t),i=floor(t);float r=h21(i+floor(C.rg*90.)),r2=h21(i*1.7+floor(C.gb*90.)+4.),fd=clamp(1.2-max(e.x,e.y)*1.6,0.,1.),nt=mix(.62,1.,uNt);vec3 T=vec3(dot(V,gu),dot(V,gw),max(.12,dot(V,G))),wm=mix(vec3(1.,.80,.52),vec3(.92,.95,1.),step(.60,r2));
  vec2 pp=(f-.5)*sz,dr=-T.xy,tt=(sign(dr)*sz*.5-pp)/(dr+sign(dr+1e-6)*1e-3);float tz=2.8/T.z,tm=min(tz,min(tt.x,tt.y));vec2 h=pp+dr*tm;float dep=clamp(tm*T.z/2.8,0.,1.);vec3 z;
  if(tm==tz||tm==tt.x){vec2 q=vec2(tm==tz?h.x:tm*T.z,h.y+sz.y*.5);float sy=q.y/.62,ro=floor(sy),fy=fract(sy),ix=q.x*(3.4+2.*h21(vec2(ro,r*9.))),id=h21(vec2(floor(ix)+r*31.,ro)),it=step(fy,.30+.52*id)*step(.10,fract(ix))*step(.12,id);vec3 ic=mix(mix(vec3(.62,.20,.16),vec3(.80,.66,.34),step(.33,fract(id*7.))),mix(vec3(.22,.36,.46),vec3(.82,.80,.74),step(.5,fract(id*13.))),step(.55,fract(id*3.)));
   z=mix(vec3(.50,.45,.38),ic,it*.85*step(sy,4.3));z*=mix(1.,.45,smoothstep(.07,.03,fy)*step(sy,4.6));z*=.55+.45*smoothstep(0.,sz.y*.8,q.y);}
  else if(dr.y>0.){float la=smoothstep(.62,.50,abs(fract(h.x/1.5)-.5)*4.);z=mix(vec3(.62,.58,.52),vec3(1.9),la);}
  else{vec2 q=vec2(h.x,tm*T.z)/.6;z=vec3(.36,.31,.26)*(.86+.14*mod(floor(q.x)+floor(q.y),2.));}
  z*=wm*(1.-.40*dep)*1.05;vec3 av=wm*vec3(.46,.40,.34);z=mix(av*(.8+.4*r),z,fd);
  float sh=m==25?0.:step(r,.26);if(sh>.5){z=mix(vec3(.34,.37,.40),C*.5+.14,.4)*(.72+.28*mix(.5,smoothstep(.0,.5,abs(fract(f.y*sz.y*7.)-.5)),fd))*(uAmb*1.5+uSun*.5+uNt*vec3(.16,.13,.09)*(1.-f.y*.5));z*=.9+.2*n1;nt=1.;}
  else{vec3 R=reflect(-V,G);float F=.06+.94*pow(1.-max(0.,dot(G,V)),5.);z=z*nt*(1.-F)+env(R)*F*.8;float dw=step(.5,r2)*smoothstep(.02,.0,abs(abs(f.x-.5)*sz.x-.55)-.03)*step(f.y,.72);z*=1.-.75*dw*fd;}
  // 上の看板の帯
  float ty=m==25?0.:smoothstep(.795-e.y,.795+e.y,f.y);vec3 sg=mix(mix(vec3(.46,.12,.10),vec3(.10,.24,.36),step(.35,r)),mix(vec3(.12,.30,.20),vec3(.62,.50,.24),step(.8,r)),step(.6,r));z=mix(z,sg*(uAmb+uSun*.4+uNt*(.55+.35*sin(f.x*3.14))),ty*(1.-sh*.6));if(m==23)z*=1.-.5*smoothstep(.02,.0,abs(f.y-.795))*fd;
  o=vec4(fog(z,w),1.);return;}
 // すりガラスの明かり(24)。ますごとに、こさがちがう
 if(m==24){vec2 i=floor(t),f=fract(t);float r=h21(i+floor(C.rg*50.+.37));vec3 z=C*mix(.62,(.34+.66*r)*(.80+.30*smoothstep(1.,.1,length(f-vec2(.5,.35)))),clamp(1.2-max(e.x,e.y),0.,1.))*(.86+.28*n1);if(C.b<.3){float q=smoothstep(.80,.0,length((f-vec2(.5,.10))*vec2(1.25,.95)));z=mix(vec3(.20,.05,.02),vec3(1.10,.60,.20),q*q)*(.80+.4*n2);}o=vec4(fog(z,w),1.);return;}
 if(m==4){vec2 sz=vec2(1./max(lu,.05),1./max(lw,.05)),f=fract(t),i=floor(t);float fd=QL<1?0.:clamp(1.15-max(e.x,e.y)*1.9,0.,1.),r=h21(i+floor(C.rg*40.)),r2=h21(i*1.7+9.);vec3 T=vec3(dot(V,gu),dot(V,gw),max(.12,dot(V,G)));
  vec2 lo=vec2(.15,.24),hi=vec2(.85,.82),el=e;vec2 k=smoothstep(lo-el,lo+el,f)*(1.-smoothstep(hi-el,hi+el,f));float hole=k.x*k.y;
  // くぼんだ窓。ガラスは壁より奥にある
  vec2 fg=f-T.xy/T.z*.20/sz;vec2 kg=smoothstep(lo-el,lo+el,fg)*(1.-smoothstep(hi-el,hi+el,fg));float gl=kg.x*kg.y;vec2 in_=min(fg-lo,hi-fg)*sz;float fr_=1.-smoothstep(.055,.055+max(e.x*sz.x,e.y*sz.y),min(in_.x,in_.y));float mx=abs(fg.x-.5)*sz.x;fr_=max(fr_,(1.-smoothstep(.03,.03+e.x*sz.x,mx))*step(1.42,sz.x));fr_=max(fr_,1.-smoothstep(.025,.025+e.y*sz.y,abs(fg.y-(lo.y+(hi.y-lo.y)*.70))*sz.y));
  // 部屋の中。奥の壁、天井、床、横の壁を、見る向きに合わせて出す
  vec2 pp=(f-vec2(.5,.5))*sz,dr=-T.xy;vec2 tt=(sign(dr)*sz*.5-pp)/(dr+sign(dr+1e-6)*1e-3);float tz=3.2/T.z,tm=min(tz,min(tt.x,tt.y));vec3 rm=mix(vec3(.52,.47,.40),mix(vec3(.40,.46,.50),vec3(.60,.50,.36),r2),.6);float dep=1.-.55*clamp(tm*T.z/3.2,0.,1.);vec3 rc=tm==tz?rm*.62:tm==tt.y?(dr.y>0.?rm*1.15:rm*.45):rm*.80;rc*=dep*.36;
  float cu=step(.55,r2)*(1.-smoothstep(.0,.01+e.x,abs(abs(fg.x-.5)-.30)-.07)),bl=step(r2,.30)*smoothstep(-.01,.01,fg.y-mix(.42,.74,r));vec3 cc=mix(vec3(.80,.76,.68),vec3(.62,.66,.70),r);rc=mix(rc,cc*.46*(.85+.15*sin(fg.x*sz.x*60.)),cu);rc=mix(rc,cc*.55*(.84+.16*smoothstep(.3,.5,abs(fract(fg.y*sz.y*9.)-.5))),bl);
  vec3 gn=normalize(G+(gu*(r-.5)+gw*(r2-.5))*.035+gu*(n2-.5)*.012),R=reflect(-V,gn);float F=.10+.90*pow(1.-max(0.,dot(G,V)),4.);float lt=step(.45,r)*uNt;vec3 gc=rc*(uAmb*1.1+uSun*.6)*(1.-F)+env(R)*(F+.10)+uSun*pow(max(0.,dot(R,uSunD)),260.)*1.6;gc=mix(gc,vec3(1.05,.76,.40)*(.55+.55*r)*(.6+.9*dep),lt);
  // 壁。階の切れ目、窓台、雨だれ
  vec3 wa=C*(.90+.16*n1)*(1.-.20*dirt*(1.-smoothstep(.30,.0,f.y)*.4));wa*=1.-.28*(1.-smoothstep(.010,.010+e.y,abs(f.y-.02)))*fd;float und=smoothstep(lo.x-.02,lo.x+.02,f.x)*smoothstep(hi.x+.02,hi.x-.02,f.x);wa*=1.-.30*und*smoothstep(lo.y-.20,lo.y-.03,f.y)*step(f.y,lo.y-.03)*(.5+n3)*fd;wa=mix(wa,C*1.16,und*step(lo.y-.035,f.y)*step(f.y,lo.y)*fd);if(uPw>.5){vec2 tm=t*sz;wa*=mix(vec3(1.),C.r>C.b*1.42?wl(2.,tm*.45):wl(5.,tm*.16)*mix(vec3(1.),wl(4.,tm*.31),.6),C.r>C.b*1.42?.95:.80);}else wa*=1.-.06*fd*gv(t.x*sz.x/1.2,.485,e.x*sz.x/1.2);
  float nl=max(0.,dot(G,uSunD));vec3 L=uAmb*(.82+.30*G.y)*(1.-.30*foot)+uSun*nl*.95;vec3 wc=wa*L;
  vec3 rv=C*.82*(uAmb*.62+uSun*.38*max(0.,dot(uSunD,gu*sign(f.x-.5)*-1.)));vec3 frm=mix(vec3(.82,.82,.80),vec3(.16,.17,.19),step(.5,h21(floor(C.rg*40.)+3.)))*(uAmb*.60+uSun*nl*.75);
  float sh=smoothstep(.30,.0,(hi.y-fg.y)*sz.y)*.45;vec3 wi=mix(rv,mix(gc,frm,fr_)*(1.-sh),gl);c=mix(wc,wi,hole*fd+0.);vec3 av=mix(wc,mix(vec3(.10,.15,.22)*L,env(reflect(-V,G)),.42)*(.85+.3*r),.42);c=mix(mix(av,vec3(1.05,.78,.42)*.8,.42*lt),c,fd);o=vec4(fog(c,w),1.);return;}
 float bl=1.;
 if(uPw>.5&&(m==6||m==7||m==8)){bool bk=C.r>C.b*1.42&&C.g<C.r*.56;float l=m==6?0.:m==7?1.:bk?2.:3.,f=m==6?.53:m==7?.26:bk?.45:.38;vec2 p=t*f+vec2(0.,m==8?0.:floor(C.g*37.)*.13);vec3 z=wl(l,p);c*=mix(vec3(1.),z,.97)*(.88+.24*n1);if(QL>1){float L0=z.g,hx=wl(l,p+vec2(.004,0.)).g-L0,hy=wl(l,p+vec2(0.,.004)).g-L0;n=normalize(n-(gu*hx+gw*hy)*1.15*nr);}c=mix(c,c*(m==6?vec3(.86,.88,.90):vec3(.82,.90,.70)),smoothstep(.50,.80,n1+.2*foot)*.45*(1.-uNt));c*=1.-.24*dirt;gs=m==7?.10:.045;pw=m==7?40.:24.;}
 else if(m==6){float y=t.y/.21,r=floor(y),h=h21(vec2(r,floor(C.r*50.)));float q=clamp(1.2-e.y/.21*1.6,0.,1.);float x=t.x+h*7.;float gr=texture(tN,vec2(x*.085+h,t.y*2.1+h*3.)).a,fy=fract(y)-.5;c*=mix(.96,(.86+.24*h)*(.84+.28*gr),q);float g=gv(y,.46,e.y/.21);c*=1.-.62*g*q;float jt=1.-smoothstep(.008,.008+e.x,abs(fract(x/2.6)-.5)*2.6);c*=1.-.5*jt*q*step(1.2,x);n=normalize(n-gw*sign(fy)*smoothstep(.34,.47,abs(fy))*.55*q-gw*(gr-.6)*.25*q*nr);c=mix(c,c*vec3(.86,.88,.90)+.03,smoothstep(.45,.8,n1)*.55);c*=1.-.25*dirt;gs=.05;}
 else if(m==7){float y=t.y/.32,r=floor(y),x=t.x/.27,ix=floor(x),fx=fract(x)-.5,fy=fract(y);vec2 k=vec2(e.x/.27,e.y/.32);float q=clamp(1.25-max(k.x,k.y)*1.5,0.,1.),h=h21(vec2(r,ix));c*=mix(.86,(.80+.30*h)*(.58+.52*smoothstep(.0,.30,fy))*(1.-.40*smoothstep(.36,.5,abs(fx))),q);n=normalize(n+gu*fx*1.5*q-gw*.16*q);c=mix(c,c*vec3(.82,.92,.70),smoothstep(.50,.80,n1)*.5);c*=1.-.22*dirt;gs=.16;pw=40.;}
 else if(m==8){bool bk=C.r>C.b*1.42&&C.g<C.r*.56;float H=bk?.105:.40,Wd=bk?.30:.86;float y=t.y/H,r=floor(y),o1=bk?.5*mod(r,2.):h21(vec2(r,7.));float x=t.x/Wd+o1,ix=floor(x);if(!bk&&h21(vec2(ix,r))>.55){x=x*2.;ix=floor(x)+300.;}vec2 k=vec2(e.x/Wd,e.y/H);float q=clamp(1.25-max(k.x,k.y)*1.5,0.,1.),h=h21(vec2(ix,r)),h2=h21(vec2(r,ix));vec2 f=vec2(fract(x),fract(y))-.5;float mw=bk?.045:.030;float j=max(gv(x,.5-mw*(bk?.75:1.),k.x),gv(y,bk?.40:.5-mw*1.4,k.y));
  vec3 b=c*mix(bk?vec3(.74,.70,.72):vec3(.84,.86,.88),bk?vec3(1.22,1.14,1.02):vec3(1.14,1.11,1.04),h);b=mix(b,b*.62,step(.90,h2)*(bk?1.:.25));b*=.82+.32*n2;vec3 mo=bk?mix(c,vec3(.60,.56,.50),.62):c*.52;b=mix(b,mo,j);c=mix(c*(bk?1.02:.95),b,q);n=normalize(n+(gu*sign(f.x)*smoothstep(.36,.49,abs(f.x))*.5-gw*-sign(f.y)*smoothstep(.30,.48,abs(f.y))*.5)*q*(bk?.7:1.)+(gu*(h-.5)+gw*(h2-.5))*.16*q);c*=.92+.17*n1;c*=1.-.18*dirt;if(!bk)c=mix(c,c*vec3(.74,.86,.56),(1.-uNt)*smoothstep(.50,.78,n1+.25*foot)*.45);gs=.04;}
 else if(m==9||m==27){float q=clamp(1.2-e.x*5.,0.,1.),s=sin(t.x*21.);n=normalize(n+gu*cos(t.x*21.)*.75*q);c*=1.+.07*s*q;float ru=smoothstep(.62,.80,n3*.72+n2*.36)*(m==27?.12:1.);c=mix(c*(.88+.22*n1),vec3(.36,.19,.10)*(.7+.6*n2),ru*.62);float sm_=1.-smoothstep(.012,.012+e.y,abs(fract(t.y/2.1)-.04)*2.1);c*=1.-.25*sm_*q;gs=.13*(1.-.7*ru);pw=34.;}
 else if(m==1){if(uPw>.5)c*=mix(vec3(1.),wl(4.,wp*.23),.55);c*=.95+.09*n1;c*=1.-.12*dirt;gs=.30;pw=90.;}
 else if(m==0){float pl=smoothstep(.62,.76,dot(C,vec3(.3,.59,.11)));/* 明るい色はしっくいの壁。打ちっぱなしの型わくのあとを出さない */if(uPw>.5)c*=mix(vec3(1.),mix(wl(5.,wp*.17),vec3(1.),pl*.86)*mix(vec3(1.),wl(4.,wp*.39),.6-.25*pl),.75);c*=.92+.15*n1;c*=1.-(.12-.06*pl)*dirt;c*=1.-.07*pl*smoothstep(.55,.85,n3)*smoothstep(.2,.7,n1);c*=1.+(n2-.6)*.13*nr;n=normalize(n+(gu*(n2-.6)+gw*(texture(tN,wp*.31+.1).a-.6))*.16*nr);}
 else if(m==15&&uPw>.5){vec3 k=pow(abs(normalize(lp)),vec3(4.));k/=k.x+k.y+k.z;c*=wl3(lp,k,.17)*(.80+.40*n1);gs=.03;}
 else if(m==15){c*=.74+.52*n1;c*=1.+(n2-.6)*.85*nr;c*=1.-.45*smoothstep(.035,.0,abs(n3-.5))*nr;gs=.02;}
 else if(m==16){vec3 k=pow(abs(G),vec3(4.));k/=k.x+k.y+k.z;vec3 z=uPw>.5?wl3(w,k,.085)*mix(vec3(1.),wl3(w+7.,k,.31),.5):vec3(.8+.4*n2);float cr=smoothstep(.35,1.05,z.g);c=mix(C*vec3(.46,.68,.84),mix(C,vec3(.90,.96,1.),.35),cr);n=normalize(n+(z-1.)*.20);float nl_=max(0.,dot(n,uSunD));vec3 R_=reflect(-V,n);float f_=pow(1.-max(0.,dot(n,V)),4.);c=c*(uAmb*.98+uSun*(.16+.30*nl_))+env(R_)*(.05+.30*f_)+uSun*pow(max(0.,dot(R_,uSunD)),60.)*.25;o=vec4(fog(c,w),1.);return;}
 else if(m==18){float k=.62;
#if QL>0
 if(ds<70.){vec3 z=w*3.1,i0=floor(z),f0=fract(z);float d1=9.,d2=9.,id=0.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int e_=-1;e_<2;e_++){vec3 g=vec3(a,b,e_),h=fract(sin(vec3(dot(i0+g,vec3(12.99,78.23,37.72)),dot(i0+g,vec3(39.35,11.14,83.16)),dot(i0+g,vec3(73.16,52.24,9.15))))*43758.55);vec3 q=g+.5+(h-.5)*.8-f0;float d=length(q);if(d<d1){d2=d1;d1=d;id=h.x;}else if(d<d2)d2=d;}float aa=.03+ds*.004;k=mix(smoothstep(.10-aa,.10+aa,d2-d1)*(.86+.14*id),.62,smoothstep(40.,70.,ds));}
#endif
 k*=1.-smoothstep(.60,.74,C.b);c=mix(c,vec3(.56,.33,.16)*(.85+.3*n2),k);c*=.88+.22*n2;gs=.04;pw=14.;}
 else if(m==19){float q=clamp(1.2-e.x*2.2,0.,1.)*smoothstep(.55,.95,t.y),y=fract(w.y*7.),x=fract(t.x+(y>.5?.5:0.)),gr=smoothstep(.10,.18,abs(x-.5)+.02)*smoothstep(.04,.10,abs(y-.5));c*=mix(1.,.42+.66*gr,q);c=mix(c*(.80+.36*n1),mix(c,vec3(.42,.36,.28),.5),.34*smoothstep(.45,.75,n2)*(.4+.6*foot));gs=.05;pw=16.;}
 else if(m==22){float a_=atan(G.x,G.z)*2.546,f_=fract(a_)-.5,q=smoothstep(60.,14.,ds)*smoothstep(.96,.80,abs(G.y)),rb=1.-abs(f_)*2.;c*=mix(.86,.52+.62*smoothstep(.0,.85,rb),q)*(.88+.20*n2);vec3 sd_=normalize(vec3(G.z,0.,-G.x)+1e-4);n=normalize(n+sd_*f_*1.5*q);float sp_=smoothstep(.14,.05,abs(f_))*smoothstep(.22,.10,abs(fract(w.y*6.+floor(a_)*.37)-.5));c=mix(c,vec3(.78,.74,.60),sp_*.75*smoothstep(26.,7.,ds)*q);gs=.05;pw=18.;}
 else if(m==26){   // わら、かや。細い茎が t.y の向きにならび、ところどころ色と深さがちがう
  float cp=step(abs(t.x)+abs(t.y),1e-4);vec2 q=mix(t,vec2(w.y,w.x+w.z),cp);q.x+=.010*sin(q.y*2.1+q.x*1.7);
  float a1=texture(tN,vec2(q.x*4.6,q.y*.34)).a,a2=texture(tN,vec2(q.x*9.7+.37,q.y*.8)).a,a3=texture(tN,vec2(q.x*.30,q.y*.22+.2)).g,nz=smoothstep(46.,9.,ds);
  float h=mix(.6,a1*.55+a2*.45,nz);c*=(.42+.92*h)*(.84+.32*a3);c=mix(c,c*vec3(.86,.90,.98),smoothstep(.45,.75,a3)*.5);c*=1.-.35*smoothstep(.42,.25,h)*nz;gs=.03;pw=10.;}
 else if(m==17){c*=.86+.26*n2;gs=.04;pw=14.;}
 else if(m==14&&uPw>.5){vec3 k=pow(abs(G),vec3(4.));k/=k.x+k.y+k.z;float wh=smoothstep(.62,.80,min(C.r,min(C.g,C.b)));c*=mix(wl3(w,k,.10),vec3(1.),wh*.75)*(.88+.24*n1);}
 else if(m==14){c*=.90+.20*n1;c*=1.+(n2-.6)*.34*nr;}
 c*=1.-.22*foot*smoothstep(.25,.6,n2+.25);
 float nl=max(0.,dot(n,uSunD))*smoothstep(-.02,.10,dot(G,uSunD));vec3 R=reflect(-V,n);float nv=max(0.,dot(n,V)),fr=pow(1.-nv,5.),rs=max(0.,dot(R,uSunD));
 if(m==10){float s=t.y-uTime*8.5,a=texture(tN,vec2(t.x*.09,s*.016)).g,b=texture(tN,vec2(t.x*.31+.4,s*.047+.2)).a,f=a*.62+b*.55;if(f<.80-ao*.62)discard;float g_=texture(tN,vec2(t.x*.95+.7,s*.085)).a,l_=texture(tN,vec2(t.x*.05,s*.034+.6)).r;vec3 z=mix(vec3(.43,.51,.55),vec3(.90,.92,.94),smoothstep(.40,.98,f*.72+g_*.34+(l_-.5)*.35));o=vec4(fog(z*C*(uAmb*.95+uSun*.42),w),1.);return;}   // 落ちる水
 if(m==20||m==21){vec3 k=pow(abs(G),vec3(3.));k/=k.x+k.y+k.z;vec3 z=w+vec3(0.,uTime*.10,0.);   // 溶岩。黒くかたまった皮の間から、熱い所が見える。20は、はしが自然に消える帯
  float a=dot(k,vec3(texture(tN,z.zy*.075).g,texture(tN,z.xz*.075).g,texture(tN,z.xy*.075).g)),b=dot(k,vec3(texture(tN,z.zy*.31).a,texture(tN,z.xz*.31).a,texture(tN,z.xy*.31).a)),e_=m==20?abs(t.x):.30,h=1.02-1.5*e_*e_*(.55+.45*t.y)-(m==20?1.3*smoothstep(.62,1.,t.y):0.)+(a-.5)*1.5+(b-.6)*1.1;if(m==20&&h<.06)discard;
  vec3 z_=vec3(.050,.028,.026)*(uAmb+uSun*.4)*(1.+b);z_=mix(z_,vec3(.50,.045,.010),smoothstep(.16,.46,h));z_=mix(z_,vec3(1.05,.26,.035),smoothstep(.42,.86,h));z_=mix(z_,vec3(1.30,.74,.24),smoothstep(.88,1.42,h));o=vec4(fog(z_,w),1.);return;}
 if(m==3){o=vec4(fog(mix(C*(uAmb*.8+uSun*.6)+C*.18,C*1.12+vec3(.10),max(uNt,.35)),w),1.);return;}
 if(m==2){vec3 wn=normalize(G+(vec3(n1,n2,n3)-.5)*.030);R=reflect(-V,wn);vec3 g=mix(vec3(.045,.060,.075)*(.6+.8*smoothstep(.0,1.2,t.y)),env(R),.22+.78*pow(1.-max(0.,dot(G,V)),4.));g+=pow(max(0.,dot(R,uSunD)),260.)*uSun*1.6;g*=.97-.12*dirt;g=mix(g,vec3(1.,.74,.40),uNt*.85);o=vec4(fog(g,w),1.);return;}
 vec3 am=uAmb*(.84+.30*n.y)+uSide*.18*max(0.,.3-n.y);float oc=smoothstep(.1,.6,A);
 c=c*(am*A+uSun*nl*(m==5?.75:.98)*oc+uSun*.05*max(0.,-dot(n,uSunD)));if(m==5)c+=C*(uSun*.18+uAmb*.30);
 c+=env(R)*(gs*.55+(.05+gs)*fr)*A+uSun*pow(rs,pw)*gs*1.3*oc*step(.001,nl);o=vec4(fog(c,w),1.);}`],
// 木や観客(置いたままの1枚絵)。a が 0 なら、いつも見ている人の方を向く
fix:[`in vec3 p;in vec2 f,t,a;in vec4 c;uniform mat4 VP;uniform vec3 uCam;uniform float uTime,uFar;uniform vec3 uSunD;out vec3 w,k,rr;out vec3 g;out vec2 q;void main(){vec3 r=vec3(a.x,0.,a.y);if(dot(a,a)<.01){vec2 d=uCam.xz-p.xz;d=d/max(.001,length(d));r=vec3(-d.y,0.,d.x);}
 float ph=c.a*255.,y=f.y,x=f.x;if(ph>1.5)y+=max(0.,sin(uTime*6.+ph*.37))*.11;else if(ph>.5)x+=sin(uTime*1.3+p.x*.21+p.z*.17)*(.012*f.y*f.y/(1.+f.y*.12)+.045*min(f.y,1.));if(uFar>0.){float k=1.-smoothstep(uFar*.6,uFar,distance(p,uCam));x*=k;y*=k;}g=vec3(sign(f.x)*dot(r,uSunD),step(.05,f.y),step(.5,ph)*step(ph,1.5));rr=vec3(dot(normalize(vec3(uCam.x-p.x,0.,uCam.z-p.z)+1e-4),uSunD),uSunD.y,sign(f.x));w=p+r*x+vec3(0.,y,0.);q=t;k=c.rgb;gl_Position=VP*vec4(w,1.);}`,
FOG+`in vec3 w,k,rr,g;in vec2 q;out vec4 o;uniform sampler2D tA;void main(){vec4 c=texture(tA,q,-.7);float a=clamp((c.a-.40)/max(fwidth(c.a),.30)+.5,0.,1.);if(a<.06)discard;vec3 b=c.rgb/max(c.a,.01)*k;float sl=cs(w)*mix(1.,shd(w+uSunD*5.),.8);vec3 vd=normalize(w-uCam);float gr=clamp((b.g-b.b)*5.,0.,1.)*(1.-uNt),bl=pow(max(0.,dot(vd,uSunD)),4.);float hv=texture(tN,w.xz*.017).r-.5;b*=mix(vec3(1.),vec3(1.+hv*.55,1.+hv*.12,1.-hv*.35),gr);if(g.z>.5){float yy=(g.y-.55)*1.7,bl2=(g.x+(yy+.15)*rr.y+sqrt(max(.06,1.-rr.z*rr.z*.9-yy*yy*.7))*rr.x)*.5+.5;b*=mix(vec3(1.),mix(vec3(.60,.68,.82),vec3(1.34,1.27,1.08),smoothstep(.12,.92,bl2)),.35+.55*sl);}b*=mix(uAmb*.98,vec3(1.),sl);b+=b*uSn*vec3(.62,.66,.30)*gr*sl*(bl*.9+.05);o=vec4(fog(b,w),a);}`],
// 観客。見る向きに近い絵を2枚、動きのコマを2枚えらんで混ぜ、面の向きの絵(tM)で日の当たり方を出す
ppl:[`in vec3 p;in vec2 f,t,a;in vec4 c;out vec2 q;flat out vec4 ce;flat out vec2 id;uniform float uTm;
void pv(vec2 d){vec2 R=vec2(-d.y,d.x);float th=atan(-dot(a,R),dot(a,d)),m=fract(t.x)>.25?-1.:1.;float v=(clamp(th*.38+(c.b-.5)*.5,-.62,.62)*m/.4189+1.5),fr=fract(uTm*30./max(1.,c.a*255.)+t.y)*8.;v=clamp(v,0.,2.999);ce=vec4(floor(v),smoothstep(.3,.7,fract(v)),floor(fr),smoothstep(.25,.75,fract(fr)));id=vec2(floor(t.x),m);q=vec2((step(0.,f.x)-.5)*m+.5,1.-step(.01,f.y));}
uniform mat4 VP;uniform vec3 uCam;out vec3 w,D;out vec4 k;void main(){vec2 d=uCam.xz-p.xz;d/=max(.001,length(d));pv(d);D=vec3(d.x,0.,d.y);w=p+vec3(-d.y,0.,d.x)*f.x+vec3(0.,f.y,0.);k=c;gl_Position=VP*vec4(w,1.);}`,
FOG+`in vec3 w,D;in vec2 q;in vec4 k;flat in vec4 ce;flat in vec2 id;out vec4 o;uniform sampler2D tA,tM;uniform float uHq;
vec2 cu(float v,float f){float i=id.x*32.+v*8.+f;return(vec2(mod(i,40.),floor(i/40.))+q)/vec2(40.,20.);}
void main(){float f1=mod(ce.z+1.,8.),v0=ce.x+step(.5,ce.y),f0=ce.w>.5?f1:ce.z;vec4 c=uHq>1.5?mix(mix(texture(tA,cu(ce.x,ce.z),-.6),texture(tA,cu(ce.x,f1),-.6),ce.w),mix(texture(tA,cu(ce.x+1.,ce.z),-.6),texture(tA,cu(ce.x+1.,f1),-.6),ce.w),ce.y):texture(tA,cu(v0,f0),-.6);
 float a=clamp((c.a-.42)/max(fwidth(c.a),.30)+.5,0.,1.);if(a<.06)discard;vec3 b=c.rgb/max(c.a,.01);vec3 R=vec3(-D.z,0.,D.x);vec2 n=vec2((q.x-.5)*2.4*id.y,.12);
 if(uHq>.5){vec3 m=texture(tM,cu(v0,f0)).rgb;n=clamp((m.rg*2.-1.)*vec2(id.y,1.),-1.,1.);float h=k.r*5.,s=smoothstep(.4,.7,m.b)*smoothstep(.585,.565,q.y);vec3 z=h<2.?b:h<3.?b.brg:h<4.?b.gbr:mix(vec3(dot(b,vec3(.3,.6,.1))),b,.12)*1.15;z=mix(vec3(dot(z,vec3(.3,.6,.1))),z,.62);if(id.x>1.5&&id.x<2.5)z=b;b=mix(b,z*(.55+.6*k.g),s);}
 vec3 N=normalize(R*n.x+vec3(0.,n.y,0.)+D*sqrt(max(.04,1.-dot(n,n))));float nl=max(0.,dot(N,uSunD)),sd=shd(w+uSunD*.9);
 b*=uAmb*(1.0+.34*N.y)*(.72+.28*smoothstep(1.,.75,q.y))+uSun*sd*(nl*.80+.05)+uSun*sd*pow(1.-max(0.,dot(N,D)),3.)*max(0.,dot(-D,uSunD)+.3)*.35;o=vec4(fog(b,w),a);}`],
// ガードレール
rail:[`in vec3 p;in vec2 q;out vec3 w;out vec2 ud;uniform mat4 VP;void main(){w=p;ud=q;gl_Position=VP*vec4(p,1.);}`,
FOG+`in vec3 w;in vec2 ud;out vec4 o;uniform vec3 uK0,uK1;void main(){float v=ud.x,d=ud.y;float post=step(abs(fract(d/4.)-.5),.028);if(v<.42&&post<.5)discard;
 float e=fwidth(d)*.7+.004;float b=smoothstep(-e,e,abs(fract(d/8.)-.5)*8.-2.);float k=(v-.42)/.58;vec3 c=mix(uK0,uK1,b)*.95;float f=.70+.42*sin(k*9.42+.6);c*=f;c+=.25*pow(max(0.,sin(k*9.42)),6.);if(v<.42)c=vec3(.30,.32,.36);c*=uAmb*.6+uSun*.62;o=vec4(fog(c,w),1.);}`],
// 道にはりつく絵: 影、加速床、ぬかるみ、すべった跡
decal:[`in vec3 p;in vec4 q;in vec4 c;out vec3 w;out vec4 uq,k;uniform mat4 VP;void main(){w=p;uq=q;k=c;gl_Position=VP*vec4(p,1.);gl_Position.z-=.0006*gl_Position.w;}`,
FOG+`in vec3 w;in vec4 uq,k;out vec4 o;uniform sampler2D tGr,tA,tB;uniform int uC;uniform vec3 uMud;
void main(){vec2 q=uq.xy;float t=uq.z;vec4 c;
 if(t<.5){vec2 a=abs(q)-uq.w;float d=length(max(a,0.))/(1.-uq.w);float s=1.-smoothstep(0.,1.,d);c=vec4(k.rgb,k.a*s*s*(3.-2.*s));o=vec4(mix(c.rgb,uHor,0.)*c.a,c.a);return;}
 else if(t<1.5){float y=q.y*8.-uTime*3.2+abs(q.x)*1.1;float e=fwidth(y)+.01;float ed=smoothstep(.0,.05,1.-abs(q.x));
  float n=texture(tGr,w.xz*.23).r,n2=texture(tGr,w.zx*.9).g,ds=distance(w,uCam);vec2 tp=abs(fract(w.xz*4.)-.5);vec3 a=vec3(.105,.108,.115)*(.7+.7*n)*(1.+.35*(smoothstep(.22,.10,tp.x+tp.y)-.3)*(1.-smoothstep(8.,24.,ds)));
  float hz_=step(.5,fract((q.x*3.+q.y*9.)*1.));a=mix(a,mix(vec3(.05),vec3(.74,.50,.10),hz_)*(.6+.6*n2),smoothstep(.86,.90,abs(q.x))*smoothstep(.30,.48,n*.6+n2*.5)*.9);
  vec3 L_=a*(uAmb*.6+uSun*.75);float rw=fract(q.y*8.+abs(q.x)*1.1),bar=smoothstep(.10+e,.10,abs(rw-.5))*step(abs(q.x),.78),ce=smoothstep(.46,.30,abs(fract(q.x*9.)-.5)),fl=.35+.9*pow(.5+.5*sin((q.y*2.-uTime*1.4)*6.2832),3.);
  L_+=vec3(1.,.52,.12)*bar*mix(ce,.6,smoothstep(20.,60.,ds))*fl*1.15+vec3(1.,.45,.10)*.05*fl*step(abs(q.x),.86);c=vec4(L_,ed);}
 else if(t<2.5){float mx=uC==3||uC==9?0.:1.,n=mix(texture(tGr,w.xz*.11).r+texture(tGr,w.zx*.31).g*.5,textureLod(tGr,w.xz*.11,3.6).r+textureLod(tGr,w.zx*.31,3.2).g*.5,mx)-.75;float n2=texture(tGr,w.xz*.043+.2,mx*2.2).r-.5,n3=texture(tGr,w.zx*.67).g-.5;float r=length(q)*(1.+.22*sin(atan(q.y,q.x)*3.+w.x*.3))+n*mix(.75,1.1,mx)+n2*1.5+n3*(uC==3||uC==9?.18:.05)+.02+.8*smoothstep(.55,1.05,length(q)+n*.5+n2*.5+.10*sin(atan(q.y,q.x)*3.+w.z*.2));float a=smoothstep(1.02,.62,r)*smoothstep(1.,.80,max(abs(q.x),abs(q.y)));vec3 V=normalize(uCam-w);vec2 nn=(texture(tGr,w.xz*.19).rg-.5)*.5;vec3 N=normalize(vec3(nn.x,1.,nn.y));float fr=.06+pow(1.-max(0.,dot(N,V)),3.)*.75;vec3 b=uMud;
  b*=.95+.3*n3+mix(.35,.10,mx)*smoothstep(.55,.95,r);b*=uAmb*.6+uSun*.6*(1.-.8*mx*sv(w));if(uC==3){b*=.82+.3*smoothstep(.2,.9,r)+n*.35;}else{vec3 Rv=reflect(-V,normalize(vec3(nn.x*.10,1.,nn.y*.10)));float az=atan(Rv.x,Rv.z),tl=(.10+.16*textureLod(tGr,vec2(az*.55,.3),2.).r+.10*textureLod(tGr,vec2(az*2.1,.7),1.).g)*(uC==5?.38:1.);// 岸の木立と空がうつる
   vec3 rf=mix(mix(uMud*1.3+.05,vec3(.23,.27,.17),.55)*(uAmb*.9+uSun*.35)*(.72+.5*textureLod(tGr,vec2(az*3.7,Rv.y*1.3),1.).r),mix(uHor,vec3(.5,.7,.9),.35)*.86,smoothstep(tl-.035,tl+.05,Rv.y));b+=vec3(.060,.045,.026)*(uAmb+uSun*.5);b=mix(b,rf,min(.66,fr*1.2+.16)*smoothstep(.80,.50,r));}if(uC==9){float cr=abs(texture(tGr,w.xz*.09+uTime*.004).r+.6*texture(tGr,w.zx*.21).g-.62);float h=smoothstep(.14,.0,cr)*smoothstep(1.02,.7,r)+.35*smoothstep(.75,.2,r);b=mix(vec3(.09,.05,.05),vec3(1.35,.38,.04),h);b=mix(b,vec3(1.5,.85,.2),smoothstep(.75,1.2,h));b=mix(b,vec3(.10,.07,.07),smoothstep(.82,.97,r));}c=vec4(b,a*(uC==3?.97:.95));}
 else if(t<3.5){c=vec4(k.rgb,k.a*(1.-smoothstep(.6,1.,abs(q.x))));}
 else if(t<5.5){float s=t<4.5?texture(tA,q,-.4).a:texture(tB,q,-.4).a;float f=(1.-sv(w))*k.a*s*(1.-.25*uq.w)*(1.-smoothstep(250.,900.,distance(w,uCam))*.6);o=vec4(0.,0.,0.,f);return;}
 else if(t<6.5){o=vec4(0.,0.,0.,(1.-sv(w))*k.a*(1.-uq.w)*(1.-smoothstep(250.,900.,distance(w,uCam))*.6));return;}
 else{float r=1.-min(1.,length(q));r*=r;o=vec4(k.rgb*k.a*r*1.1,0.);return;}
 o=vec4(fog(c.rgb,w)*c.a,c.a);}`],
// 立体(車、台、作業車など)
// へこみ: uDa 場所と深さ、uDb 押された向きと種、uDc 広がり(半径の逆数)と傷のこさ
mesh:[`in vec3 p;in vec2 ma;in vec3 n;in vec3 c;uniform mat4 VP,MM;uniform float uDn;uniform vec4 uDa[4],uDb[4],uDc[4];uniform float uS;uniform vec3 uK;out vec3 w,N,C,L;out float ao;flat out int mt;void main(){L=p*uS;if(uDn>.5){vec3 L0=L;for(int i=0;i<4;i++){if(float(i)>=uDn)break;vec3 v=(L0-uDa[i].xyz)*uDc[i].xyz;float q=1.-dot(v,v);if(q>0.)L+=uDb[i].xyz*uDa[i].w*q*q*(.78+.5*sin(L0.x*15.+L0.y*23.+uDb[i].w)*sin(L0.z*17.+L0.y*9.+uDb[i].w*2.));}}if(uK.z>0.){float r=length(L.yz);L.yz*=(.38-(.38-r)*uK.x)/r;L.x*=uK.y;}vec4 a=MM*vec4(L,1.);w=a.xyz;N=mat3(MM)*n;C=c;ao=ma.y;mt=int(ma.x+.5);gl_Position=VP*a;}`,
FOG+`in vec3 w,N,C,L;in float ao;flat in int mt;out vec4 o;uniform vec3 uTop,uSide,uPaint;uniform vec4 uMu;uniform float uAl,uBr,uShade,uMet,uGl,uEv,uDk;uniform vec3 uLn;uniform sampler2D tM,tPl;uniform mat4 MM;uniform vec3 uK;uniform float uDn;uniform vec4 uDa[4],uDb[4],uDc[4];
// へこみの面の向きと、こすれて出た下地。x こすれ、y 深い所の黒ずみ
vec2 dent(inout vec3 n){vec3 g=vec3(0.);vec2 k=vec2(0.);for(int i=0;i<4;i++){if(float(i)>=uDn)break;vec3 r=uDc[i].xyz,v=(L-uDa[i].xyz)*r;float q=1.-dot(v,v);if(q<=0.)continue;vec3 d=uDb[i].xyz;float a=uDa[i].w,e=smoothstep(0.,.35,q);bool sd=abs(d.x)>abs(d.z);
  vec2 t=sd?L.zy:L.xy;float m=textureLod(tN,t*vec2(.55,.75)+uDb[i].w,0.).g,m2=textureLod(tN,t*vec2(1.7,2.1)+uDb[i].w*.7,0.).g,st=textureLod(tN,vec2(t.x*.16,t.y*5.5)+uDb[i].w,0.).a,s2=textureLod(tN,vec2(t.x*.34+.4,t.y*17.)+uDb[i].w,0.).a;
  vec3 gl=-4.*a*q*v*r;vec3 cr=vec3(sd?0.:m-.5,m2-.5,sd?m-.5:0.)*a*2.6*e;g+=(mat3(MM)*(gl+cr))*dot(normalize(mat3(MM)*d),n);
  float s=uDc[i].w;float c0=st*.50+s2*.50,z=q-(m-.5)*.9-(m2-.5)*.5;k.x=max(k.x,smoothstep(.78-.20*s,.86-.18*s,c0+.12*z)*smoothstep(.10,.55,z)*(.45+.55*s));k.y=max(k.y,smoothstep(.15,.9,z)*min(1.,a*5.));}
 n=normalize(n-g);return k;}
// まわりの景色のうつりこみ。空、雲のすじ、遠くの木立、地面
vec3 env(vec3 r){float y=r.y,a=atan(r.x,r.z);vec3 s=mix(uHor*1.05,uTop*1.02,smoothstep(.02,.80,y));s+=vec3(1.,.97,.92)*smoothstep(.22,.34,y+.05*sin(a*3.+1.))*smoothstep(.62,.46,y+.05*sin(a*2.))*.42;s+=uSun*.35*pow(max(0.,dot(r,uSunD)),8.);
 float tr=.045+.030*sin(a*5.)+.018*sin(a*13.+1.)+.010*sin(a*31.);vec3 t=uSide*.26+uHor*.10;vec3 g=mix(uHor*.55,mix(uSide*.34,vec3(.15,.16,.19),.6),smoothstep(0.,-.30,y));
#if QL>0
 if(uEv>.5){vec4 m=textureLod(tM,vec2(a/3.14159265,1.-clamp((asin(clamp(y,-1.,1.))+.05)/.3927,.01,.99)),2.5);s=s*(1.-m.a)+m.rgb*mix(1.,.8,uNt);
  vec2 h=w.xz+normalize(r.xz+1e-4)*17.;float q=textureLod(tN,h*.011,0.).r,q2=QL>1?textureLod(tN,h*.047+.3,0.).r:q,ht=(q-.36)*1.5+(q2-.5)*.34;s=mix(s,t*(.55+.8*q2),smoothstep(.03,-.03,y-ht)*.92);return mix(g,s,smoothstep(-.025,.015,y));}
#endif
 s=mix(t,s,smoothstep(tr-.02,tr+.03,y));return mix(g,s,smoothstep(-.025,.015,y));}
vec3 soft(vec3 r){return mix(mix(uSide*.30,vec3(.16,.17,.20),.5),mix(uHor,uTop,smoothstep(0.,.9,r.y)),smoothstep(-.35,.35,r.y));}
void main(){vec3 n=normalize(N),V=normalize(uCam-w),gn=normalize(cross(dFdx(w),dFdy(w)));if(dot(gn,V)<0.)gn=-gn;bool bk=dot(n,gn)<-.05;if(bk)n=-n;if(dot(n,V)<0.)n=normalize(n-dot(n,V)*V*1.02);vec2 dk=vec2(0.);if(uDn>.5&&mt!=2){dk=dent(n);if(dot(n,V)<0.)n=normalize(n-dot(n,V)*V*1.02);}float nl=max(0.,dot(n,uSunD)),nv=max(0.,dot(n,V));vec3 R=reflect(-V,n);float fr=pow(1.-nv,5.);vec3 amb=uAmb*(.62+.48*n.y)+uSide*.14*max(0.,-n.y+.3);float A=ao;vec3 c;float rs=max(0.,dot(R,uSunD)),sp=pow(rs,640.)*3.6+pow(rs,60.)*.10;float sun=nl*uShade*smoothstep(.10,.5,A);float F=.04+.96*fr,oc=smoothstep(.15,.75,A);
 if(uGl>.5){float al=mt==2?.50:.10;vec3 q=env(R)*(mt==2?F*1.15+.02:F+.03)+sp*uShade*.9;vec3 ti=mt==2?vec3(.030,.040,.045)*(uAmb+uSun*nl):vec3(.5)*(uAmb+uSun*nl);al=max(al,min(1.,F));if(uDk>0.){q*=1.-.92*uDk;ti*=1.-uDk;if(mt==2)al=mix(al,1.,uDk);else al*=1.-.8*uDk;}o=vec4(fog(ti*al+q,w),al)*uAl;return;}
 if(uMet<-.5){vec3 k=C;float d1=textureLod(tN,L.xz*.13+L.y*.2,0.).r,d2=textureLod(tN,L.xz*.71,0.).g,wr=smoothstep(.40,.62,d1*.6+d2*.5);float lm=dot(k,vec3(.33)),st=max(k.r,max(k.g,k.b))-min(k.r,min(k.g,k.b));
  vec3 steel=vec3(.30,.31,.32)*(.75+.5*d2);k=mix(steel*(.55+.5*lm),k*vec3(.66,.60,.55)*(.7+.5*d2),smoothstep(.22,.5,st)*(1.-wr*.80));k=mix(k,vec3(.24,.13,.075),smoothstep(.60,.74,d1)*.55);
  vec2 tp=abs(fract(L.xz*3.+vec2(floor(L.z*3.)*.5,0.))-.5);if(gn.y>.5)k*=1.+.22*(smoothstep(.20,.10,tp.x+tp.y)-.4)*(1.-smoothstep(12.,34.,distance(w,uCam)));
  c=k*(amb*A+uSun*sun)+env(R)*(.03+.22*fr)*A;o=vec4(fog(c,w),1.)*uAl;return;}
 if(bk&&(mt==0||mt==5||mt==14||mt==15)){c=vec3(.045,.047,.055)*(amb+uSun*sun*.6);}
 else if(mt==0||mt==5||mt==14||mt==15){vec3 b=mt==0?uPaint:mt==14?C:mt==5?uLn:vec3(.90,.90,.87);float me=mt==0?max(0.,uMet):0.,mf=uMet<-.1&&mt!=14?1.:0.;/* mf マットの塗装。うつりこみと、日の光の点をおさえる */if(dk.x+dk.y>0.){b=mix(b,mix(vec3(.30,.31,.32),vec3(.60,.61,.62),fract(dk.x*3.7+L.y*31.)),dk.x*.88);b*=1.-.22*dk.y;oc*=1.-.45*max(dk.x,dk.y*.35);me*=1.-dk.x;}b=mix(b,b*b*(2.-b),.34*(1.-nv)+.10);float fl=smoothstep(-.55,.55,n.y)*mix(.62,1.,smoothstep(.18,.80,L.y));b*=mix(.80,1.,smoothstep(.15,.70,L.y));float gm=0.;if(uEv>.5){b=mix(vec3(dot(b,vec3(.30,.59,.11))),b,.94);float d1=textureLod(tN,L.zy*vec2(.45,.9)+L.x*.13,0.).g,d2=textureLod(tN,L.zy*2.3+L.x*.31,0.).a;gm=smoothstep(.80,.24,L.y+(d1-.5)*.42)*(.42+.35*d2);b=mix(b,uSide*.10+vec3(.085,.08,.075),gm*.20);}c=b*(amb*A*mix(.70,1.02,fl)+uSun*sun*1.04)*(1.-.30*me)*mix(.70,1.04,nv);c+=b*me*(soft(R)*.55*A+uSun*pow(rs,9.)*.75*uShade)*(.35+.65*nv);vec3 er=env(R);er=mix(vec3(dot(er,vec3(.30,.59,.11))),er,.55)*mix(.45,1.,smoothstep(-.06,.05,R.y));c+=(er*(F*1.25+.055+.05*me)*1.2*oc+sp*uShade*oc)*(1.-.35*gm)*(1.-.93*mf)+mf*(soft(R)*(.03+.16*fr)*oc+b*uSun*pow(rs,5.)*.10*uShade);}
 else if(mt==2){c=mix(vec3(.018,.028,.045),env(R)*.95,.14+.72*fr)*(.45+.55*A)+sp*uShade;}
 else if(mt==3){vec3 e=env(R);e=mix(vec3(dot(e,vec3(.30,.59,.11))),e,.32);c=e*vec3(.80,.80,.81)*(.25+.80*A)+sp*uShade*A+vec3(.03)*A;
   // 排気管: 焼けてくすんだ金属。車の下へ入るほど暗い
   float tp=smoothstep(.38,.33,L.y)*step(L.z,-1.2)*step(abs(L.x),.95);c*=mix(vec3(1.),vec3(.62,.585,.55)*(.30+.70*smoothstep(.02,.36,-L.z-1.72)),tp);}
 else if(mt==12){c=C*(amb*A*.75+uSun*sun*.75)+C*(soft(R)*.55+env(R)*.18)*A+C*uSun*pow(rs,14.)*.5*uShade*A;}
 else if(mt==4){float g=.5+.5*abs(fract(L.y*34.)-.5)*2.;c=vec3(.52,.012,.015)*(amb*A+uSun*sun)*g*(1.-.6*dk.y)+vec3(1.,.07,.04)*(.07+uBr*1.5)+env(R)*F*1.1*oc+sp*uShade;}
 else if(mt==11){float g=.6+.4*abs(fract(L.y*34.)-.5)*2.;c=vec3(.95,.34,.02)*(amb*A+uSun*sun)*g+env(R)*F*1.1*oc+sp*uShade;}
 else if(mt==6){c=vec3(.95,.93,.82)*(.55+.5*nl)+env(R)*.25;}
 else if(mt==9){c=vec3(1.,.66,.12)*(amb*.8+uSun*sun*.75)+env(R)*vec3(1.,.74,.28)*(.42+.4*fr)+sp*1.6;}
 else if(mt==8){c=vec3(.045,.047,.054)*(amb*A*1.5+uSun*sun*1.6)+soft(R)*(.02+.12*fr)*A;}
 else if(mt==1){c=vec3(.05,.053,.062)*(amb*A+uSun*sun)+env(R)*(.02+.18*fr)*A*A;}
 else if(mt==13){c=C*(amb*A+uSun*sun);}
 else if(mt==17){float i=floor(C.b*255.+.5);vec3 z=texture(tPl,(clamp(C.rg,.01,.99)+vec2(mod(i,2.),floor(i*.5)))/vec2(2.,4.),-.4).rgb;c=z*z*(amb*1.05+uSun*sun)+env(R)*(.03+.12*fr);}
 else{c=C*(amb*A*.95+uSun*sun*.95)+env(R)*(.02+.16*fr)*A;}
 if(dk.x>0.&&mt!=0&&mt!=5&&mt!=14&&mt!=4&&mt!=11)c=mix(c,vec3(.34,.34,.35)*(amb*A+uSun*sun),dk.x*.6);
 // 車の裏側。ひっくり返ったときに見える、床板のリブ、変速機、推進軸、排気管とマフラー、燃料タンク、車軸
 if(uK.z<=0.&&mt!=2&&mt!=4&&L.y<.62&&dot(gn,normalize(MM[1].xyz))<-.75){float x=L.x,z=L.z,ax=abs(x),e=fwidth(x)+fwidth(z)+.004,nz=textureLod(tN,L.xz*.9,0.).r;vec3 k=vec3(.062,.064,.070)*(.75+.5*nz);
  k*=1.-.35*smoothstep(e,0.,abs(fract(z*2.6)-.5)-.40)*step(.24,ax);k*=1.-.45*smoothstep(.05+e,.05,abs(ax-.62));
  float dv=smoothstep(.055+e,.055,ax)*step(-1.15,z)*step(z,.35);k=mix(k,vec3(.20,.20,.21)*(1.2-ax*14.),dv);
  float gb=smoothstep(e,-e,max(ax-.20,abs(z-.72)-.42));k=mix(k,vec3(.24,.245,.25)*(.7+.5*nz)*(1.-.4*step(.8,fract(z*9.))),gb);
  float ex=smoothstep(.045+e,.045,abs(x-.33))*step(-1.75,z)*step(z,.9);k=mix(k,vec3(.30,.27,.24)*(1.25-abs(x-.33)*16.),ex);
  float mf=smoothstep(e,-e,max(abs(x-.33)-.17,abs(z+1.62)-.26));k=mix(k,vec3(.34,.33,.32)*(1.15-abs(x-.33)*3.4),mf);
  float ta=smoothstep(e,-e,max(abs(x+.34)-.24,abs(z+.95)-.34));k=mix(k,vec3(.13,.135,.14)*(.8+.4*nz),ta);
  float al=smoothstep(.05+e,.05,min(abs(z-1.28),abs(z+1.28)))*step(ax,.80);k=mix(k,vec3(.16,.16,.165),al);
  k=mix(k,vec3(.20,.14,.09),smoothstep(.55,.75,nz)*.35);c=k*(amb*1.35+uSun*nl*uShade)+soft(R)*.03;}
  // 走った道の、土や雪やどろ。下とタイヤのうしろから、はね上がった形でつく
  if(uMu.w>.01&&mt!=4&&mt!=6){float n1=textureLod(tN,L.zy*vec2(.33,.55)+L.x*.21,0.).r,n2=textureLod(tN,L.zy*vec2(1.9,2.7)+L.x,0.).g,h=L.y+(n1-.5)*.75+(n2-.5)*.30;
   float ar=max(exp(-pow((L.z+1.95)*1.5,2.)),.8*exp(-pow((L.z-.62)*1.7,2.))),k=uK.z>0.?.62*smoothstep(.30,.60,n2+.35*uMu.w):smoothstep(.16+.62*uMu.w+.22*ar*uMu.w,.02+.30*uMu.w,h);k=max(k,.30*uMu.w*smoothstep(.55,.70,n2*.6+n1*.45)*step(uK.z,0.));if(mt==2)k*=.45;k*=smoothstep(0.,.25,uMu.w)*.88;
   c=mix(c,uMu.rgb*(.80+.40*n2)*(amb*A*.95+uSun*sun*.95),k);}
 if(uDk>0.){vec3 s=vec3(.004,.005,.007)+uHor*(.012+.30*pow(1.-nv,4.)*A*smoothstep(-.2,.6,n.y));if(mt==6)s=vec3(2.6,2.5,2.2);if(mt==4)s=vec3(1.5,.05,.03);c=mix(c,s,uDk);}
 o=vec4(fog(c,w),1.)*uAl;}`],
// 車をのせる台。uN は台の種類
disc:[`in vec3 p,n;uniform mat4 VP;uniform vec3 uO;uniform float uA;out vec3 w,N,L;void main(){L=p;w=p+uO;N=n;gl_Position=VP*vec4(w,1.);}`,
FOG+`in vec3 w,N,L;out vec4 o;uniform sampler2D tGr;uniform vec3 uTop,uSide;uniform int uN;uniform float uA,uCar;
vec3 env(vec3 r){vec3 s=mix(uHor*1.04,uTop,smoothstep(.02,.75,r.y));return mix(mix(uSide*.4,vec3(.17,.18,.21),.5),s,smoothstep(-.05,.05,r.y));}
const vec3 SB[10]=vec3[10](vec3(.46,.46,.44),vec3(.11,.11,.12),vec3(.40,.17,.11),vec3(.14,.20,.13),vec3(.38,.40,.43),vec3(.22,.15,.09),vec3(.52,.51,.49),vec3(.05,.05,.055),vec3(.20,.025,.02),vec3(.46,.64,.74));
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float gr(vec2 p){return texture(tGr,p).g;}
float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){return sn(p)*.5+sn(p*2.03+7.1)*.26+sn(p*4.1+3.3)*.15+sn(p*8.3+1.7)*.09;}
#define LN(x,a) (1.-smoothstep(a,a+e,abs(x)))
// くじで出る台。本物の材料に見えるように、つぎ目、よごれ、つやを作る
vec3 stand2(vec2 q,float r,float e,vec3 g,vec3 V,inout vec3 n,out float m,out float sp){vec3 c;m=.03;sp=30.;float big=gr(q*.06),fin=gr(q*1.9);
 if(uN==6){float st1=fb(q*1.1);c=vec3(.43,.425,.41)*(.74+.42*st1+.16*(fin-.4));c*=1.-.24*smoothstep(.54,.66,fb(q*.7+5.));float j=max(LN(q.x,.014),LN(q.y,.014));c*=1.-.62*j;c*=1.-.5*step(.985,h2(floor(q*26.)));vec2 b=abs(abs(q)-1.05);c*=1.-.6*(1.-smoothstep(.030,.036,length(b)));}
 else if(uN==7){float s=h2(floor(q*46.));c=vec3(.085,.087,.092)*(.6+.9*fin+.5*big);c+=.10*smoothstep(.86,1.,s)*(1.-smoothstep(.01,.03,e));float wear=smoothstep(.34,.52,fin*.6+big*.4);c=mix(c,vec3(.80,.79,.74),LN(abs(q.x)-1.62,.075)*(.35+.6*wear));c=mix(c,vec3(.82,.56,.09),LN(abs(q.x)-.10,.045)*(.35+.6*wear));m=.05;}
 else if(uN==8){vec2 k=q/vec2(.62,.27);float i=floor(k.y);k.x+=.5*mod(i,2.);vec2 f=fract(k),id=floor(k);float h=h2(id);c=mix(vec3(.50,.17,.10),vec3(.68,.31,.19),h)*(.66+.5*fin+.2*big);c=mix(c,vec3(.25,.12,.10),step(.86,h2(id+7.))*.7);vec2 d=min(f,1.-f)*vec2(.62,.27);float t=smoothstep(.012,.012+e*1.3,min(d.x,d.y));c=mix(vec3(.60,.57,.52)*(.75+.4*fin),c,t);}
 else if(uN==9){float s=sign(q.x),u=abs(q.x),v=q.y+.7*s;float w1=sin(q.y*170.),w2=sin(q.x*52.+step(0.,w1)*3.14);float a=1.-smoothstep(.006,.02,e);c=mix(vec3(.62,.62,.36),vec3(.68,.61,.36),big)*(.90+a*(.10*w1+.05*w2)+.12*(g.g-.5));float ed=min(u,abs(v-.0));float hb=1.-smoothstep(.115,.115+e,ed);vec2 p=vec2(u<abs(v)?q.y:q.x,ed)/.115;vec2 t=vec2(fract(p.x*.75)-.5,p.y-.5);vec3 he=mix(vec3(.05,.13,.10),vec3(.62,.50,.24),1.-smoothstep(.10,.17,abs(length(t*vec2(1.2,1.))-.27)));c=mix(c,he,hb);c*=1.-.5*LN(ed,.008);sp=0.;}
 else if(uN==10){vec2 k=q/.27;vec2 id=floor(k),f=fract(k)-.5;float o=mod(id.x+id.y,2.);vec2 t=o>.5?vec2(f.x+f.y,f.y-f.x):vec2(f.x-f.y,f.x+f.y);t*=.7071;float d=length(vec2(max(abs(t.x)-.20,0.),t.y*1.15));float b=1.-smoothstep(.085,.15,d);c=vec3(.33,.335,.345)*(.76+.24*fin+.40*fb(q*1.2));c*=1.+.55*b;c*=1.-.45*smoothstep(.10,.15,d)*(1.-smoothstep(.15,.24,d));vec2 sl=(o>.5?vec2(-.7,.7):vec2(.7,.7))*sign(t.y)*smoothstep(.05,.11,d)*(1.-smoothstep(.11,.17,d));n=normalize(n+vec3(sl.x,0.,sl.y)*.5);m=.30;sp=70.;}
 else if(uN==11){float R1=length(q-vec2(.2,.1)),in1=1.-smoothstep(1.86,1.90,R1);float ph=mix(q.y,R1,in1)*44.;float a=1.-smoothstep(.008,.030,e);c=vec3(.52,.50,.45)*(.84+.24*fin+.12*big);vec2 dr=in1>.5?normalize(q-vec2(.2,.1)):vec2(0.,1.);n=normalize(n+vec3(dr.x,0.,dr.y)*cos(ph)*.75*a);c*=1.-.30*a*(.5+.5*sin(ph));float mo=smoothstep(2.16,2.40,r+(gr(q*.35)-.5)*.7);c=mix(c,mix(vec3(.13,.21,.06),vec3(.28,.36,.12),fin),mo);c*=1.-.25*LN(r-2.60,.02);sp=0.;}
 else if(uN==12){vec2 p=q*.62+vec2(fb(q*.8),fb(q*.8+9.))*1.5;float a=fb(p*1.3+2.),v1=abs(a-.5)*2.,b1=fb(p*2.9+11.),v2=abs(b1-.5)*2.;c=mix(vec3(.70,.69,.665),vec3(.60,.60,.60),smoothstep(.40,.70,fb(q*.9+4.)));c=mix(vec3(.20,.21,.23),c,smoothstep(-.02,.13+.10*sn(q*1.7),v1)*.80+.20);c=mix(vec3(.34,.31,.27),c,smoothstep(.0,.045,v2)*.55+.45);float gd=max(LN(r-2.34,.030),LN(r-2.20,.010));m=.12;c=mix(c,vec3(.80,.55,.18),gd);m=mix(m,.55,gd);sp=160.;}
 else if(uN==13){vec2 k=q/.075,id=floor(k),f=fract(k);float tw=step(mod(id.x+id.y,4.),1.5),a=1.-smoothstep(.018,.055,e);float fi=tw>.5?f.x:f.y;float lum=mix(.5,tw>.5?abs(V.x):abs(V.z),.8);c=vec3(.030,.032,.036)+vec3(.115,.118,.128)*mix(.42,lum*(1.-.8*pow(abs(fi-.5)*2.,2.)),a);c=mix(c,vec3(.60,.05,.04),LN(r-2.40,.022));m=.20;sp=180.;}
 else if(uN==14){c=vec3(.014,.012,.013);vec2 k=vec2(atan(q.y,q.x)*5.0929,(2.56-r)/.20);float band=step(0.,k.y)*step(k.y,4.);float gd=0.;for(int i=0;i<3;i++){float row=floor(k.y*2.)*.5+.5*float(i)-.5;vec2 p=vec2(fract(k.x+.5*mod(row*2.,2.))-.5,(k.y-row)*.5);float d=length(p);if(d<.5&&p.y>=0.){gd=0.;for(int j=1;j<4;j++)gd=max(gd,1.-smoothstep(.022,.022+e*3.,abs(d-.155*float(j))));}}
  float fade=smoothstep(.18,.62,gr(q*.05+.2)+.25-.12*k.y);gd*=band*fade;gd=max(gd,LN(r-2.585,.018));float dust=step(.972,h2(floor(q*52.)))*smoothstep(1.2,1.9,r)*(1.-smoothstep(1.9,2.5,r))*.8;gd=max(gd,dust*(1.-smoothstep(.012,.035,e)));c=mix(c,vec3(.92,.66,.24)*(.85+.3*fin),gd);m=mix(.30,.55,gd);sp=220.;}
 else{vec2 z=q*.9+vec2(fb(q*1.3),fb(q*1.3+6.))*.9;float cl=fb(q*.75+3.),k1=abs(fb(z*.8)-.5)*2.,k2=abs(fb(z*1.9+8.)-.5)*2.;c=mix(vec3(.075,.21,.29),vec3(.24,.42,.50),smoothstep(.34,.66,cl));c+=vec3(.06,.09,.10)*smoothstep(.10,.0,k1);c=mix(c,vec3(.62,.70,.74),(1.-smoothstep(.004,.022,k1))*.85+(1.-smoothstep(.0,.016,k2))*.35);
  vec2 bq=q*7.,bi=floor(bq),bf=fract(bq)-.2-.6*vec2(h2(bi),h2(bi+5.));float bb=(1.-smoothstep(.05,.05+e*8.,length(bf)))*step(.80,h2(bi+13.));c=mix(c,vec3(.62,.72,.77),bb*.55);
  float fr=smoothstep(2.10,2.62,r+(fb(q*3.)-.5)*.9);c=mix(c,vec3(.60,.645,.68)*(.88+.24*fin),fr);m=mix(.30,.02,fr);n=normalize(n+vec3(fb(q*1.6)-.5,0.,fb(q*1.6+4.)-.5)*.14*(1.-fr));sp=mix(200.,20.,fr);}
 return c;}
void main(){vec3 n=normalize(N),V=normalize(uCam-w),R=reflect(-V,n);bool top=n.y>.5;float r=length(L.xz),an=atan(L.z,L.x);float c0=cos(uA),s0=sin(uA);vec2 q=mat2(c0,-s0,s0,c0)*L.xz;
 float e=fwidth(r)*.8+.002;vec3 g=texture(tGr,q*.31).rgb;vec3 c;float m=0.,sp=60.;
 if(uN==0){c=vec3(.60,.63,.68)*(.92+.16*fract(sin(floor(r*90.)*12.9)*43.7));c*=1.-.5*max(LN(r-2.16,.012),LN(r-1.25,.012));float k=.5236,a2=mod(atan(q.y,q.x)+k*.5,k)-k*.5;vec2 b=vec2(r*cos(a2)-2.40,r*sin(a2));c=mix(c,vec3(.24,.26,.31),1.-smoothstep(.075,.085,length(b)));c=mix(c,vec3(.95),1.-smoothstep(.045,.055,length(b)));m=.45;}
 else if(uN==1){vec2 k=q/.46;vec2 f=fwidth(k);vec2 a=smoothstep(-f,f,abs(fract(k*.5)-.5)*2.-.5);c=mix(vec3(.90),vec3(.06,.065,.08),abs(a.x-a.y));c=mix(c,vec3(.86,.14,.10),smoothstep(2.44-e,2.44+e,r));m=.10;}
 else if(uN==2){float k=q.y/.34,i=floor(k);float x=q.x+sin(i*7.3)*2.;c=mix(vec3(.60,.36,.17),vec3(.76,.50,.26),fract(sin(i*41.3)*917.));c*=.86+.20*sin(x*2.2+sin(q.y*38.)*1.4+i)+.20*(texture(tGr,vec2(q.x*.09,q.y*1.7)).g-.5);float ew=fwidth(k);c*=1.-.65*(1.-smoothstep(.03,.03+ew,min(fract(k),1.-fract(k))));c*=1.-.6*LN(fract(x/1.9)*1.9-.02,.014);m=.07;}
 else if(uN==3){vec3 t=texture(tGr,q*.42).rgb;c=t*vec3(.95,1.05,.75)*mix(.86,1.12,step(.5,fract(q.x*.75)));vec2 k=floor(q*2.6),h=fract(sin(vec2(dot(k,vec2(12.9,78.2)),dot(k,vec2(39.3,11.1))))*437.5);float d=length(fract(q*2.6)-.25-h*.5);if(h.x*h.y>.22){c=mix(vec3(.98,.98,.95),c,smoothstep(.10,.13,d));c=mix(vec3(1.,.76,.16),c,smoothstep(.035,.055,d));}sp=0.;}
 else if(uN==4){c=vec3(.62,.07,.09)*(.82+.36*g.g);float gd=max(LN(r-2.36,.05),LN(r-2.18,.018));float k=.3927,a2=mod(atan(q.y,q.x)+k*.5,k)-k*.5;vec2 b=abs(vec2(r*cos(a2)-1.72,r*sin(a2)));gd=max(gd,1.-smoothstep(.15,.16,b.x+b.y));c=mix(c,vec3(.95,.70,.26),gd);sp=0.;}
 else if(uN==5){c=vec3(.96,.70,.22)*(.94+.10*sin(atan(q.y,q.x)*32.));c*=1.-.35*max(LN(r-2.28,.015),LN(r-1.3,.015));m=.62;}
 else c=stand2(q,r,e,g,V,n,m,sp);
 if(!top){n=normalize(N);vec3 b=uN>5?SB[uN-6]:uN==0?vec3(.34,.37,.44):uN==1?vec3(.78,.12,.09):uN==2?vec3(.42,.24,.11):uN==3?vec3(.40,.27,.16):uN==4?vec3(.36,.05,.07):vec3(.80,.55,.14);c=b*(.86+.14*smoothstep(-.1,.1,sin(an*48.)));if(uN==3)c=mix(c,vec3(.30,.52,.16),smoothstep(.20,.26,L.y));}
 R=reflect(-V,n);float nl=max(0.,dot(n,uSunD)),fr=pow(1.-max(0.,dot(n,V)),5.);float sh=1.;
 if(top&&uCar>0.){vec2 a=abs(q-vec2(0.,0.))-vec2(.72,1.95);float d=length(max(a,0.))+min(max(a.x,a.y),0.);sh=1.-uCar*.72*(1.-smoothstep(-.30,.42,d));}
 vec3 l=uAmb*(.60+.42*n.y)*mix(1.,sh,.8)+uSun*nl*.86*sh;c=c*l*(1.-m*.75)+env(R)*c*m*1.25*sh+env(R)*fr*.35*sh;if(sp>0.)c+=pow(max(0.,dot(R,uSunD)),sp)*.5*sh*(m+.15);
 c*=1.-.45*smoothstep(.10,0.,L.y)*(top?0.:1.);o=vec4(fog(c,w),1.);}`],
// 木や看板、けむり(1枚絵)
spr:[`in vec3 p;in vec2 t;in vec4 c;out vec3 w;out vec2 q;out vec4 k;uniform mat4 VP;void main(){w=p;q=t;k=c;gl_Position=VP*vec4(p,1.);}`,
FOG+`in vec3 w;in vec2 q;in vec4 k;out vec4 o;uniform sampler2D tA;uniform float uFog;void main(){vec4 c=texture(tA,q);c*=abs(k.a);if(c.a<.012)discard;vec3 b=c.rgb/max(c.a,.001)*k.rgb;b=mix(b,fog(b,w),uFog);o=vec4(b*c.a,k.a<0.?0.:c.a);}`],
sky:[`in vec2 p;out vec2 q;uniform vec2 uSh;void main(){q=p-uSh;gl_Position=vec4(p,.99999,1.);}`,
`in vec2 q;out vec4 o;uniform vec3 uHor,uTop,uSunD,uR,uU,uF;uniform vec2 uFxy;uniform sampler2D tM,tK,tN;uniform float uNt,uTime,uLv,uPs;`+HZ+`float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
void main(){vec3 r=normalize(uF+uR*q.x/uFxy.x+uU*q.y/uFxy.y);float el=asin(clamp(r.y,-1.,1.));
 float a=atan(r.x,r.z)/6.2831853,a2=fract(a+.25)-.25;vec2 gx=vec2(abs(dFdx(a))<abs(dFdx(a2))?dFdx(a):dFdx(a2),abs(dFdy(a))<abs(dFdy(a2))?dFdy(a):dFdy(a2));
 vec3 c=mix(hz(normalize(vec3(r.x,0.,r.z))),uTop,pow(clamp(el*1.28,0.,1.),.66));float s=max(0.,dot(r,uSunD));
 if(uPs<.5)c=mix(c,uGw.rgb,uGw.a*(.30*pow(s,5.)+.50*pow(s,40.))*(1.-.75*uNt));
 if(uPs>.5){}else if(uNt<.5){c+=vec3(1.,.93,.78)*(pow(s,700.)*.8+pow(s,5000.)*3.);}
 else if(el>0.){float up=smoothstep(0.,.22,el);
  // 天の川と星
  vec3 mn=normalize(vec3(.62,.50,-.30));float md=dot(r,mn);vec2 mq=vec2(atan(dot(r,normalize(cross(mn,vec3(0.,1.,0.)))),dot(r,cross(mn,normalize(cross(mn,vec3(0.,1.,0.)))))),md);float n1=textureLod(tN,mq*vec2(.42,.9),0.).r,n2=textureLod(tN,mq*vec2(1.3,2.2)+.3,0.).g,n3=textureLod(tN,mq*vec2(4.,6.),0.).g;
  float mw=exp(-md*md*13.)*(.45+.9*n1);float dk=smoothstep(.45,.75,n2*.7+n3*.35)*exp(-md*md*60.);mw*=1.-.75*dk;c+=(vec3(.17,.20,.34)*mw+vec3(.30,.22,.26)*pow(mw,3.)*.6)*up;
  for(int i=0;i<3;i++){float k=i==0?150.:i==1?84.:40.;vec3 q=r*k,c0=floor(q);float h=h3(c0);vec3 off=vec3(h3(c0+7.),h3(c0+13.),h3(c0+19.))*.5+.25;float dd=length(fract(q)-off);float th=i==0?.90-.22*mw:i==1?.94:.975;float tw=.75+.25*sin(uTime*(1.5+h*40.)+h*90.);c+=mix(vec3(.74,.84,1.),vec3(1.,.88,.72),fract(h*71.))*smoothstep(i==2?.16:.20,0.,dd)*step(th,h)*(i==0?.55:i==1?.9:1.5)*tw*up;}
  // ときどき流れ星
  {float k=floor(uTime/7.),f=fract(uTime/7.)*7.;vec3 A=normalize(vec3(sin(k*2.4)*.8,.42+.2*sin(k*5.1),1.)),Dv=normalize(vec3(cos(k*3.3),-.42,.1));vec3 p0=normalize(A+Dv*(f-.5)*.75);vec3 ax=normalize(Dv-dot(Dv,p0)*p0);vec3 dv=r-p0;float al=dot(dv,ax),pr=length(dv-al*ax);c+=vec3(.9,.95,1.)*smoothstep(.0022,.0,pr)*smoothstep(-.20,0.,al)*step(al,0.)*smoothstep(0.,.25,f)*smoothstep(1.15,.6,f);}
  float mc=acos(clamp(dot(r,uSunD),-1.,1.));vec3 mu=normalize(cross(uSunD,vec3(0.,1.,0.))),mv=cross(mu,uSunD);vec2 ml=vec2(dot(r,mu),dot(r,mv))*9.;float cr=textureLod(tN,ml*.35+.1,0.).g;c=mix(c,vec3(.99,.97,.88)*(.80+.34*smoothstep(.36,.62,cr)),smoothstep(.0565,.054,mc));c+=vec3(.42,.50,.70)*(.34*exp(-mc*8.)+.16*exp(-mc*2.5));}
 if(el>0.){float v=pow(el/1.5708,.7143);vec4 k=textureGrad(tK,vec2(a-uTime*.00012,1.-v),vec2(gx.x,-dFdx(v)),vec2(gx.y,-dFdy(v)));c=c*(1.-k.a)+k.rgb;}
 // 火山のけむりと、火口の明かり(火山は ±90度の向きにある)
 if(uLv>0.){float da=(a>0.?a-.25:a+.25)*6.2831853*cos(el),e=el-.292;if(e>-.04&&abs(da)<1.1){float ee=max(e,0.),cx=.30*ee+.34*ee*ee,wd=.055+.40*pow(ee,.80);vec2 q=vec2((da-cx)/(wd+.02),0.);float T=uTime*.012;vec2 k=vec2(da*.62-.10*ee,e*.62-T);float n1=textureLod(tN,k*1.1,0.).r,n2=textureLod(tN,k*1.35+vec2(.3,-T*.4),0.).a,n3=textureLod(tN,k*3.1+vec2(.7,-T*.9),0.).a,n4=textureLod(tN,(k+vec2(.030,.022))*1.35+vec2(.3,-T*.4),0.).a;
   float d=1.05-abs(q.x)+(n1-.5)*.9+(n2-.6)*.75+(n3-.6)*.40;float al=smoothstep(.12,.50,d)*smoothstep(-.01,.015,e)*(1.-smoothstep(.40,.85,e)*.85);float lt=smoothstep(0.,1.,clamp(.40+(n2-n4)*1.5+(n2-.6)*.7+(n3-.6)*.45+(n1-.5)*.5+q.x*(a>0.?.16:-.16),0.,1.));vec3 ash=mix(vec3(.115,.085,.10),vec3(.50,.33,.29),lt);ash+=vec3(1.15,.36,.06)*exp(-ee*13.)*(.35+.9*n2);c=mix(c,ash,al*.96);}
  c+=vec3(1.,.30,.05)*.75*exp(-(da*da*22.+e*e*60.))*(.85+.15*sin(uTime*2.3));}
 float v=(el+.050)/.3927;if(v<.995){float y=max(v,.02);vec4 m=textureGrad(tM,vec2(a*2.,1.-y),vec2(gx.x*2.,-dFdx(y)),vec2(gx.y*2.,-dFdy(y)));float lg=0.;vec3 lv=vec3(0.);if(uLv>0.){vec4 g=textureLod(tM,vec2(a*2.,1.-y),4.);float s3=m.r-m.b;lg=smoothstep(.38,.62,s3);float f=textureLod(tN,vec2(a*30.,v*5.+uTime*.02),0.).a;lv=mix(m.rgb*vec3(.86,.62,.55),vec3(1.,.80,.36),smoothstep(.45,.95,f*.9+.35*lg))*(.9+.12*sin(uTime*1.7+a*90.));m.rgb+=vec3(.62,.15,.03)*max(0.,g.r-g.b-.18)*.9*m.a;}
  // 山は、日の方ほどかすみに溶ける
  float ma=max(m.a,.01);vec3 q3=m.rgb/ma;float ql=dot(q3,vec3(.3,.59,.11));q3=mix(vec3(ql),q3,1.04);m.rgb=q3*m.a;vec3 hc=hz(normalize(vec3(r.x,0.,r.z)));float ms=textureLod(tN,vec2(a*9.+uTime*.0006,v*1.6),0.).g;m.rgb=mix(m.rgb,hc*m.a,clamp(.03+.26*pow(s,3.)+smoothstep(.30,.09,v)*(.10+.50*ms),0.,.80));m.rgb=mix(m.rgb,hc*m.a,.94*(1.-smoothstep(-.035,.03,v)));c=c*(1.-m.a)+m.rgb;c=mix(c,lv,lg);}
 c+=(h3(vec3(gl_FragCoord.xy,1.))-.5)/190.;o=vec4(c,1.);}`],
cld:Sky.SH,
// 炎。マフラーの口から後ろへのびる箱の中を、光の筋にそって進みながら、燃えているガスの明るさを足していく
flm:[`in vec3 p;out vec3 w;uniform mat4 VP;uniform vec3 uO,uR,uU,uB;uniform vec4 uD;void main(){w=uO+uR*p.x*uD.z+uU*p.y*uD.w+uB*(p.z*uD.x);gl_Position=VP*vec4(w,1.);}`,
`in vec3 w;out vec4 o;uniform highp sampler3D tV;uniform vec3 uO,uR,uU,uB,uCam,uC0,uC1,uC2,uC3;uniform vec4 uD,uE;uniform vec2 uBd;uniform float uT,uG,uMa;
void main(){vec3 d=normalize(w-uCam),e=uCam-uO;vec3 a=vec3(dot(e,uR),dot(e,uU),dot(e,uB)),b=vec3(dot(d,uR),dot(d,uU),dot(d,uB));b+=vec3(lessThan(abs(b),vec3(1e-4)))*1e-4;
 vec3 l=(vec3(-uD.zw,0.)-a)/b,h=(vec3(uD.zw,uD.x)-a)/b,mn=min(l,h),mx=max(l,h);float t0=max(max(mn.x,mn.y),max(mn.z,0.)),t1=min(mx.x,min(mx.y,mx.z)),tw=distance(w,uCam);if(t1<=t0||abs(tw-t1)<abs(tw-t0))discard;
 const int N=QL>1?26:QL>0?16:10;float dt=(t1-t0)/float(N),t=t0+dt*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453+uT*7.),A=0.;vec3 C=vec3(0.);
 for(int i=0;i<N;i++,t+=dt){vec3 q=a+b*t;float s=clamp(q.z/uD.x,0.,1.);if(uCam.y+d.y*t<uG)continue;q.xy-=uBd*s*s*uD.x;
  vec3 k=vec3(q.xy*1.7,q.z*.62-uT*4.2)+uE.w;float n=texture(tV,k).a*.62+texture(tV,k*2.7+.3).a*.38-.5;
  float r=uD.y*(1.+2.3*sqrt(s)*(1.-.45*s)),g=length(q.xy)/r+n*(.9+3.4*s)+s*s*.95;float f=smoothstep(1.,.12,g)*smoothstep(1.,.86,s);if(f<.004)continue;
  float T=f*(1.25-s*.95)+n*.5*s;vec3 c=mix(uC2,uC1,smoothstep(.10,.55,T));c=mix(c,uC0,smoothstep(.52,1.05,T));
  // 口のすぐ外は、よく燃えた青い炎。強いときは、しま(ショックダイヤモンド)が出る
  c=mix(c,uC3,exp(-s*uE.y)*.85*smoothstep(.0,.5,f));float z=q.z/(uD.y*5.2),y=abs(fract(z)-.5)*2.,m=exp(-pow(length(q.xy)/uD.y*(.9+1.9*(1.-y)),2.)*2.2)*pow(y,2.)*exp(-s*2.4)*uE.z;
  float u=f*(1.35-s*.8)+m*2.2;c=mix(c,vec3(1.,.97,.92),clamp(m*1.5,0.,1.));C+=(1.-A)*c*u*dt*uE.x;A+=(1.-A)*clamp(f*dt*uMa,0.,1.);}
 C=1.-exp(-C);o=vec4(C,A*.55);}`],
// 煙と土ぼこり。1つぶごとに、ゆらぐ形と日なた、日かげを計算する。地面とは、ふれる所をぼかしてなじませる
// 天気の粒。カメラのまわりの箱の中をくり返す。動きは、粒の速さからカメラの速さを引いた向きに、シャッターの時間だけのびる
// uK: 0 雨と砂のすじ 1 雪 2 花びら 3 落ち葉 4 火の粉 5 灰とほこり 6 ほたる
wx:[`in vec2 e;in vec4 r;uniform mat4 VP;uniform vec3 uCam,uV,uCv,uBx,uCt,uOf,uR,uU,uCa,uCb,uZ;uniform vec4 uP;uniform float uK,uTime;out vec3 w,k;out vec2 q;out float al;
void main(){vec3 p=fract(r.xyz+uOf)-.5;float ed=smoothstep(.5,.40,abs(p.x))*smoothstep(.5,.40,abs(p.z))*smoothstep(.5,.42,abs(p.y));p=p*uBx+uCt;float ph=r.w*6.2832,T=uTime*(1.2+r.w*1.6);
 if(uK>.5)p+=vec3(sin(T+ph*3.),.35*sin(T*1.7+ph),cos(T*.8+ph*5.))*uZ.x;
 vec3 d=p-uCam,s=(uV*(.85+.3*r.w)-uCv)*uP.w;float L=length(d),sl=length(s),W=uP.x*(.6+.8*fract(r.w*7.3)),m=max(W,L*uP.z);al=uP.y*ed*smoothstep(.5,2.4,L)*min(1.,W/m*1.25);s*=min(1.,uZ.y/max(sl,1e-4));q=e;
 if(uK<.5){vec3 x=normalize(cross(s,d)+1e-5);w=p+x*e.x*m+s*e.y*.5;}
 else{float a=ph*4.+T*(uK<1.5?.6:1.5),c=cos(a),n=sin(a),f=uK>1.5&&uK<3.5?.30+.70*abs(cos(T*2.1+ph*2.)):1.;w=p+(uR*(e.x*c*f-e.y*n)+uU*(e.x*n*f+e.y*c))*m+s*e.y*.5;}
 k=mix(uCa,uCb,fract(r.w*13.7));if(uK>3.5&&uK<4.5)k*=.55+.6*sin(T*5.+ph*9.);if(uK>5.5)al*=smoothstep(.1,.9,sin(T*.9+ph*7.));gl_Position=VP*vec4(w,1.);}`,
FOG+`in vec3 w,k;in vec2 q;in float al;out vec4 o;uniform float uK;void main(){float a;vec3 c=k;
 if(uK<.5){float x=1.-abs(q.x);a=x*x*(1.-q.y*q.y);}
 else if(uK>1.5&&uK<2.5){vec2 z=vec2(q.x*1.35,q.y);float r=length(z)+.16*z.y-.30*smoothstep(.30,.0,abs(z.x))*smoothstep(.55,1.,z.y);a=smoothstep(.92,.72,r);c*=.86+.20*(1.-q.y)*.5+.08*smoothstep(.10,.0,abs(q.x));}
 else if(uK>2.5&&uK<3.5){float h=.62*(1.-q.y*q.y)*(1.-.35*q.y)+.10*abs(sin(q.y*9.));a=smoothstep(h,h-.14,abs(q.x));c*=.80+.30*smoothstep(-.2,.9,q.x)-.22*smoothstep(.07,.0,abs(q.x));}
 else{float r=dot(q,q);a=uK>5.5?exp(-r*5.)+.6*smoothstep(.06,.0,r):smoothstep(1.,uK<1.5?.15:.35,r);}
 a*=al;if(a<.004)discard;if(uK<3.5||uK>4.5&&uK<5.5)c=mix(c,fog(c,w),.6);o=vec4(c*a,uK>3.5&&uK<4.5||uK>5.5?a*.15:a);}`],
smk:[`in vec3 p;in vec3 q;in vec4 c;in vec2 e;out vec3 w;out vec3 k;out vec4 m;out vec2 g;uniform mat4 VP;void main(){w=p;k=q;m=c;g=e;gl_Position=VP*vec4(p,1.);}`,
FOG+`in vec3 w;in vec3 k;in vec4 m;in vec2 g;out vec4 o;uniform highp sampler3D tV;uniform vec3 uR,uU,uF;
float D(vec2 x){vec3 v=vec3(x*.21,g.x*.16)+k.z;float n=texture(tV,v).r*.60+texture(tV,v*2.9+.17).a*.28;
#if QL>0
n+=texture(tV,v*6.7+.41).a*.12;
#else
n+=.06;
#endif
return 1.-dot(x,x)+(n-.56)*(2.1+.9*g.x)-g.x*g.x*.55;}
void main(){float r2=dot(k.xy,k.xy);if(r2>1.)discard;float d=D(k.xy);float a=smoothstep(.02,.72,d)*(1.-smoothstep(.55,1.,r2))*m.a;a*=smoothstep(-.02,.30,w.y-g.y)*smoothstep(1.2,3.4,distance(w,uCam));if(a<.006)discard;
 vec2 s=vec2(dot(uSunD,uR),dot(uSunD,uU));vec3 N=normalize(uR*k.x+uU*k.y-uF*sqrt(1.-r2)*.9);float sh=clamp(.5+(d-D(k.xy+s*.30))*.85,0.,1.),bk=pow(max(0.,dot(normalize(w-uCam),uSunD)),6.)*(1.-a)*.7;
 vec3 c=m.rgb*(uAmb*(.74+.26*N.y)+uSun*(.72*sh*clamp(dot(N,uSunD)*.5+.55,0.,1.)+bk));c=fog(c,w);o=vec4(c*a,a);}`],
// 明るい所だけを取り出す → ぼかす。日が見えているときは、そこからのびる光のすじも足す
brt:[`in vec2 p;out vec2 q;void main(){q=p*.5+.5;gl_Position=vec4(p,0.,1.);}`,`in vec2 q;out vec4 o;uniform sampler2D tS;uniform vec2 uPx;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=texture(tS,q+vec2(i&1,i>>1)*uPx*2.-uPx).rgb*.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.74,1.,l),1.);}`],
blr:[`in vec2 p;out vec2 q;void main(){q=p*.5+.5;gl_Position=vec4(p,0.,1.);}`,`in vec2 q;out vec4 o;uniform sampler2D tS;uniform vec2 uPx;uniform vec4 uSp;void main(){vec3 c=texture(tS,q).rgb*.16;for(int i=1;i<9;i++){float f=float(i),w=.16*exp(-f*f/22.);vec2 d=uPx*(f*1.6-.5);c+=(texture(tS,q+d).rgb+texture(tS,q-d).rgb)*w;}c/=1.22;
 if(uSp.z>.01){vec2 d=(uSp.xy-q);vec3 r=vec3(0.);float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);for(int i=0;i<20;i++){vec2 k=q+d*(float(i)+n)/20.;vec2 e=(k-uSp.xy)*vec2(uSp.w,1.);r+=texture(tS,k).rgb*exp(-dot(e,e)*9.);}c+=r/20.*uSp.z;}o=vec4(c,1.);}`],
// 日の方から見た奥行き。dps 立体、dpr ガードレール、dpf 木や人の絵
dps:[`in vec3 p;uniform mat4 SV,MM;uniform float uS;void main(){gl_Position=SV*(MM*vec4(p*uS,1.));}`,`void main(){}`],
dpr:[`in vec3 p;in vec2 q;out vec2 u;uniform mat4 SV;void main(){u=q;gl_Position=SV*vec4(p,1.);}`,`in vec2 u;void main(){if(u.x<.42&&abs(fract(u.y/4.)-.5)>.028)discard;}`],
dpp:[`in vec3 p;in vec2 f,t,a;in vec4 c;out vec2 q;flat out vec4 ce;flat out vec2 id;uniform float uTm;
void pv(vec2 d){vec2 R=vec2(-d.y,d.x);float th=atan(-dot(a,R),dot(a,d)),m=fract(t.x)>.25?-1.:1.;float v=(clamp(th*.38+(c.b-.5)*.5,-.62,.62)*m/.4189+1.5),fr=fract(uTm*30./max(1.,c.a*255.)+t.y)*8.;v=clamp(v,0.,2.999);ce=vec4(floor(v),smoothstep(.3,.7,fract(v)),floor(fr),smoothstep(.25,.75,fract(fr)));id=vec2(floor(t.x),m);q=vec2((step(0.,f.x)-.5)*m+.5,1.-step(.01,f.y));}
uniform mat4 SV;uniform vec3 uD;void main(){vec2 d=normalize(uD.xz);pv(d);gl_Position=SV*vec4(p+vec3(-d.y,0.,d.x)*f.x+vec3(0.,f.y,0.),1.);}`,`in vec2 q;flat in vec4 ce;flat in vec2 id;uniform sampler2D tA;void main(){float i=id.x*32.+ce.x*8.+ce.z;if(texture(tA,(vec2(mod(i,40.),floor(i/40.))+q)/vec2(40.,20.)).a<.45)discard;}`],
dpf:[`in vec3 p;in vec2 f,t,a;out vec2 q;uniform mat4 SV;uniform vec3 uD;void main(){vec3 r=vec3(a.x,0.,a.y);if(dot(a,a)<.01)r=normalize(vec3(-uD.z,0.,uD.x));q=t;gl_Position=SV*vec4(p+r*f.x+vec3(0.,f.y,0.),1.);}`,`in vec2 q;uniform sampler2D tA;void main(){if(texture(tA,q).a<.45)discard;}`],
// 足元やすき間の陰り。奥行きの絵から、まわりにどれだけふさがれているかを見る(きれいな画質だけ)
ao:[`in vec2 p;out vec2 q0;void main(){q0=p*.5+.5;gl_Position=vec4(p,0.,1.);}`,`in vec2 q0;out vec4 o;uniform highp sampler2D tD;uniform vec4 uF;uniform vec2 uPx,uAB;
float Z(vec2 u){return uAB.y/(textureLod(tD,u,0.).r*2.-1.-uAB.x);}vec3 V(vec2 u,float z){return vec3((u*2.-1.-uF.zw)/uF.xy*z,z);}
vec2 S(vec2 u){return(floor(u/uPx)+.5)*uPx;}   // 奥行きの点のまん中にそろえる。ずれると、近い地面によこじまが出る
void main(){vec2 q=S(q0);float z=Z(q);if(z>170.){o=vec4(1.);return;}vec3 P=V(q,z),a=V(q+vec2(uPx.x,0.),Z(q+vec2(uPx.x,0.)))-P,b=P-V(q-vec2(uPx.x,0.),Z(q-vec2(uPx.x,0.))),c=V(q+vec2(0.,uPx.y),Z(q+vec2(0.,uPx.y)))-P,d=P-V(q-vec2(0.,uPx.y),Z(q-vec2(0.,uPx.y)));
 vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));if(dot(n,P)>0.)n=-n;float R=mix(1.0,2.6,smoothstep(10.,60.,z)),rs=min(.16,R*uF.y*.5/z);vec2 g=floor(mod(gl_FragCoord.xy,4.));float h=fract(dot(g,vec2(.25,.0625))+.5*mod(g.x+g.y,2.))*6.2832,s=0.;
 for(int i=0;i<12;i++){float t=(float(i)+.5)/12.,w=float(i)*2.39996+h;vec2 u=S(q+vec2(cos(w)*uF.x/uF.y,sin(w))*t*rs);vec3 v=V(u,Z(u))-P;float l=dot(v,v);s+=max(0.,dot(v,n)-.012*z*.12-.02)/(l+.05)*smoothstep(R*R*2.2,R*R*.4,l);}
 o=vec4(max(0.,1.-s/12.*1.9*min(1.,R)));o=mix(o,vec4(1.),smoothstep(90.,170.,z));}`],
post:[`in vec2 p;out vec2 q;void main(){q=p*.5+.5;gl_Position=vec4(p,0.,1.);}`,
`in vec2 q;out vec4 o;uniform sampler2D tS,tB;uniform vec2 uC0;uniform vec3 uGs,uGh;uniform float uB,uAs,uFl,uSt,uBl,uTm,uEx;uniform vec4 uHt;uniform sampler2D tNz,tO;uniform vec3 uAo;uniform vec4 uCr;uniform float uWt,uNq,uRn;
#if QL>1
uniform highp sampler2D tD;uniform vec4 uF;uniform vec2 uAB;uniform vec3 uUp,uHor;
float Z(vec2 u){return uAB.y/(textureLod(tD,u,0.).r*2.-1.-uAB.x);}vec3 Vw(vec2 u,float z){return vec3((u*2.-1.-uF.zw)/uF.xy*z,z);}vec2 Pj(vec3 p){return(p.xy/p.z*uF.xy+uF.zw)*.5+.5;}
vec4 refl(vec2 q,float g){float z=Z(q);if(z>220.)return vec4(0.);vec2 px=2./vec2(textureSize(tD,0));vec3 P=Vw(q,z),a=Vw(q+vec2(px.x,0.),Z(q+vec2(px.x,0.)))-P,b=Vw(q-vec2(0.,px.y),Z(q-vec2(0.,px.y)))-P,n=normalize(cross(a,b));if(dot(n,uUp)<0.)n=-n;if(dot(n,uUp)<.88)return vec4(0.);
 n=normalize(mix(uUp,n,.5));if(uRn>0.){vec2 j=texture(tNz,P.xz*.42+vec2(uTm*.7,-uTm*1.1)).rg+texture(tNz,P.xz*1.3-uTm*1.9).rg-1.;n=normalize(n+(vec3(j.x,0.,j.y)*uRn*.075)*(1.-smoothstep(20.,60.,z)));}vec3 d=normalize(P),r=reflect(d,n);float fr=.05+.95*pow(1.-max(0.,-dot(d,n)),4.);float h=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453),t=.25+z*.012,sp=1.32;vec2 u=q;vec3 c=uHor;float ok=0.;t*=1.+.12*h;
 for(int i=0;i<18;i++){vec3 Q=P+r*t;if(Q.z<.5)break;u=Pj(Q);if(u.x<0.||u.x>1.||u.y>1.||u.y<0.)break;float y=Z(u),df=Q.z-y;if(df>.02+t*.01&&df<.8+t*.45){ok=1.;float lo=t/sp,hi=t;for(int k=0;k<5;k++){float m=(lo+hi)*.5;vec3 M=P+r*m;if(M.z>Z(Pj(M)))hi=m;else lo=m;}u=Pj(P+r*hi);break;}t*=sp;}
 if(ok<.5){vec3 Q=P+r*900.;if(Q.z>1.)u=Pj(Q);else u=vec2(q.x,.98);}
 u=clamp(u,.01,.985);float bl=(1.-g)*.030+.002;c=vec3(0.);for(int i=0;i<6;i++)c+=texture(tS,clamp(u+vec2((h-.5)*bl*.2,(float(i)+h*.6-2.8)/3.*bl),.005,.99)).rgb;c/=6.;
 return vec4(c,clamp(g*fr*1.75,0.,.82)*(1.-smoothstep(120.,220.,z)));}
#endif
vec3 h3(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yxz+33.33);return fract((a.xxy+a.yzz)*a.zyx);}
void main(){vec2 v=q-uC0;float r=length(v*vec2(min(uAs,.80),1.)*vec2(1.5,1.));float m=smoothstep(.24,.75,r);vec2 q0=q;if(uHt.w>.0){vec2 h=(q-uHt.xy)*vec2(uAs,.8)/uHt.z;float z=exp(-dot(h,h)*2.2)*uHt.w;if(z>.01)q0+=(texture(tNz,q*vec2(uAs,1.)*1.5+vec2(0.,-uTm*.9)).rg-.5)*z*uHt.z*.10;}float wl=0.;if(uWt>.01){float cd=smoothstep(1.2,2.6,length((q-uCr.xy)/uCr.zw));for(int k=0;k<2;k++){float n=k==0?3.2:7.5;vec2 g=q*vec2(uAs,1.)*n,i=floor(g);vec3 h=h3(i+float(k)*37.+3.);if(h.z>.42)continue;vec2 d=fract(g)-.5-(h.xy-.5)*.42,rd=normalize((q-uC0)*vec2(uAs,1.)+1e-4);d=vec2(dot(d,rd)*.62,dot(d,vec2(-rd.y,rd.x)));float an=atan(d.y,d.x),R=.27*cd*sqrt(max(0.,uWt*1.2-h.z*2.))*(.55+.45*h.x)*(1.+.16*sin(an*2.+h.y*9.)+.10*sin(an*3.+h.x*17.)),l=length(d);if(l<R&&R>.03){float e=smoothstep(R,R*.45,l);vec2 dd=(rd*d.x+vec2(-rd.y,rd.x)*d.y)/n*vec2(1./uAs,1.);q0-=dd*e*1.15;wl+=e*.035-(1.-e)*.05*step(dd.y,0.);}}q0=clamp(q0,.002,.998);}vec3 c=texture(tS,q0).rgb;
 m*=smoothstep(.95,1.9,length((q-uCr.xy)/uCr.zw));if(uB>.002&&wl==0.){float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);vec3 s=vec3(0.);float z=uB*m;const int M=QL>1?9:5;for(int i=0;i<M;i++){s+=texture(tS,q0-v*z*(float(i)+n)/float(M)).rgb;}c=mix(c,s/float(M),smoothstep(0.,.04,m));}
#if QL>1
 if(wl==0.){vec2 px=1./vec2(textureSize(tS,0));vec3 b4=(texture(tS,q0+vec2(px.x,0.)).rgb+texture(tS,q0-vec2(px.x,0.)).rgb+texture(tS,q0+vec2(0.,px.y)).rgb+texture(tS,q0-vec2(0.,px.y)).rgb)*.25,d=texture(tS,q0).rgb-b4;c=max(vec3(0.),c+clamp(d*.22,-.03,.03)*(1.-smoothstep(0.,.05,m*uB*8.)));}
#endif
#if QL>1
 if(uAo.z>0.){float g=1.-texture(tS,q0).a;if(g>.04){vec4 k=refl(q0,g);c=mix(c,k.rgb,k.a);}}
#endif
 if(uAo.z>0.){float a=0.;   // 4x4の点のもようが、ぴったり消える大きさでならす
  vec2 x=q/uAo.xy,k=floor(x),f=x-k,wa=2.-f,wc=1.+f,pa=(k-.5-(1.-f)/wa)*uAo.xy,pb=(k+.5)*uAo.xy,pc=(k+1.5+f/wc)*uAo.xy;
  a=(wa.y*(wa.x*texture(tO,pa).r+texture(tO,vec2(pb.x,pa.y)).r+wc.x*texture(tO,vec2(pc.x,pa.y)).r)+wa.x*texture(tO,vec2(pa.x,pb.y)).r+texture(tO,pb).r+wc.x*texture(tO,vec2(pc.x,pb.y)).r
   +wc.y*(wa.x*texture(tO,vec2(pa.x,pc.y)).r+texture(tO,vec2(pb.x,pc.y)).r+wc.x*texture(tO,pc).r))*.0625;c*=mix(vec3(1.),mix(vec3(a*.86,a*.92,a),vec3(1.),smoothstep(.0,1.,a)),uAo.z);}
 vec3 gb=texture(tB,q).rgb*uBl;c+=gb*(1.-c*.8);
 // 写真のような明るさの曲がり。暗い所はしまり、明るい所は白くとばさずに丸める
 // 色は写真に合わせる。木や草の緑は、葉のすき間の影と日焼けで、黄みのある落ちついた緑になる。あざやかすぎる色だけをおさえる
 {float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sa=(mx-mn)/max(mx,.001),gn=clamp((c.g-max(c.r,c.b))/max(mx,.001)*2.6,0.,1.);float y=dot(c,vec3(.3,.59,.11));vec3 ol=vec3(y*1.05,y*1.03,y*.62);c=mix(c,mix(ol,c,.52),gn*.85);y=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(y),smoothstep(.45,1.,sa)*.20);{float bn=clamp((c.b-max(c.r,c.g*1.02))/max(mx,.001)*2.2,0.,1.)*smoothstep(.42,.10,y)*uNq;c=mix(c,vec3(y*.93,y*1.0,y*1.16),bn*.62);}}
 // フィルムの明るさの曲がり
 {c=max(c,0.)*uEx;c=c*c*.80+c*.02;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(.5));c=mix(c,c*c*(3.-2.*c),-.10);}float l=dot(c,vec3(.3,.59,.11));c*=mix(uGs,uGh,smoothstep(.08,.75,l));c=mix(vec3(l),c,uSt);{float g=clamp(dot(c,vec3(.3,.59,.11)),0.,1.),k=mix(g,g*g*(3.-2.*g),.16);c*=mix(1.,k/max(g,.001),.85);}vec2 e=q-.5;c*=1.-dot(e,e)*.24;c+=wl*(.35+l);c+=uFl+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/220.;o=vec4(c,1.);}`]};
// 計算式の準備は2回に分ける。pre は頼むだけですぐ終わり、prog が結果を受けとる。先に全部頼んでおくと、裏でまとめて進む
function pre(n,c=-1){const[v,f0]=SH[n],f=c<0?f0:f0.replace('uniform int uC;',`const int uC=${c};`),mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,HEAD()+s.replace(/LAPN/g,LAP.toFixed(1)).replace('void main(){',s.includes('uSn,')?n==='fix'||n==='ppl'||n==='wat'?'void main(){uSun=uSn*cs(w);':n==='mesh'?'void main(){uSun=uSn*cs(w)*shd(w+normalize(N)*.05+uSunD*.06);':n==='prop'?'void main(){{vec3 g=normalize(N);if(dot(g,uCam-w)<0.)g=-g;uSun=uSn*cs(w)*shd(w+g*mix(.24,.10,clamp(dot(g,uSunD),0.,1.))+uSunD*.10);}':'void main(){uSun=uSn*cs(w)*shd(w);':'void main(){'));gl.compileShader(o);return o};const p=gl.createProgram(),sh=[mk(gl.VERTEX_SHADER,v),mk(gl.FRAGMENT_SHADER,f)];for(const o of sh)gl.attachShader(p,o);{let i=0;for(const m of v.split('void main')[0].matchAll(/\bin \w+ ([\w,]+);/g))for(const a of m[1].split(','))gl.bindAttribLocation(p,i++,a)}gl.linkProgram(p);return{n,p,sh}}
function prog({n,p,sh}){if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(n+': '+sh.map(o=>gl.getShaderInfoLog(o)).join(' ')+gl.getProgramInfoLog(p));for(const o of sh)gl.deleteShader(o);const u={},k=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<k;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}const at={},m=gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);for(let i=0;i<m;i++){const a=gl.getActiveAttrib(p,i);at[a.name]=gl.getAttribLocation(p,a.name)}if(u.tSh){gl.useProgram(p);gl.uniform1i(u.tSh,8)}return{p,u,at}}
let PG=null,PX_=null;
// 使わないまま要らなくなった計算式。準備の途中で消すと、ブラウザの中でエラーが出つづけるので、終わるのを待ってから消す
const drop=(l,n=0)=>{const g=gl;setTimeout(()=>{if(g!==gl||g.isContextLost())return;const r=l.filter(q=>{if(n<200&&PX_&&!g.getProgramParameter(q.p,PX_.COMPLETION_STATUS_KHR))return true;for(const o of q.sh)g.deleteShader(o);g.deleteProgram(q.p)});if(r.length)drop(r,n+1)},60)};
// 道の計算式は、全コースの分が入っていて、準備にいちばん長くかかる。起動のときだけ、ホームのコースの分にしぼった物で始めて、全部入りは、画面が出たあとに裏で準備して入れかえる
const CLS=i=>LOOK[i]&&LOOK[i].cls!==undefined?LOOK[i].cls:i===20?3:i===28?8:i<12?i:12;let RG=null;
const preAll=(c=-1)=>{if(PG&&PG.lv===LV)return PG;if(PG)drop(PG.l);if(RG){if(gl.isProgram(RG.p))drop([RG]);RG=null}PX_=gl.getExtension('KHR_parallel_shader_compile');return PG={lv:LV,c,l:Object.keys(SH).map(n=>pre(n,n==='road'?c:-1))}};
function roadAll(){if(!RG||P.road.c<0)return;const o=P.road.p,q=RG;RG=null;P.road=prog(q);P.road.c=-1;gl.deleteProgram(o)}
async function roadBg(){await new Promise(y=>setTimeout(y,1200));if(!ok||!(P.road.c>=0)||RG||gl.isContextLost())return;const g=RG=pre('road');for(let i=0;i<600&&RG===g&&PX_&&!gl.isContextLost()&&!gl.getProgramParameter(g.p,PX_.COMPLETION_STATUS_KHR);i++)await new Promise(y=>setTimeout(y,50));if(RG===g&&ok&&!gl.isContextLost())roadAll()}
// コース i を描く前に。しぼった物では描けないコースなら、全部入りに今すぐかえる
function roadFor(i){if(P.road.c>=0&&P.road.c!==CLS(i)){if(!RG)RG=pre('road');roadAll()}}
async function roadWait(i){for(let k=0;k<400&&ok&&P.road.c>=0&&P.road.c!==CLS(i);k++){if(!RG)RG=pre('road');if(!PX_||gl.isContextLost()||gl.getProgramParameter(RG.p,PX_.COMPLETION_STATUS_KHR)){return}await new Promise(y=>setTimeout(y,30))}}
const progs=()=>{const g=preAll();PG=null;for(const q of g.l)P[q.n]=prog(q);P.road.c=g.c;if(g.c>=0)roadBg()};
// 裏の準備が終わるのを、画面を止めずに待つ
async function compiled(){for(let i=0;i<300&&PG&&PX_&&gl&&!gl.isContextLost()&&PG.l.some(q=>gl.isProgram(q.p)&&!gl.getProgramParameter(q.p,PX_.COMPLETION_STATUS_KHR));i++)await new Promise(y=>setTimeout(y,30))}
/* 路面のもとの絵(10m 四方、くり返し)。R: 石のつぶの明るさ GB: でこぼこの向き A: ひび。読み込むときに1回だけ作る */
function bakeRoad(){const N=LV>1?1024:512,p=P.rdb,t=gl.createTexture(),f=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,Math.log2(N)+1,gl.RGBA8,N,N);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.viewport(0,0,N,N);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.useProgram(p.p);gl.uniform1f(p.u.uN,N);gl.bindVertexArray(B.full);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(LV>1?16:4,gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t}
/* コースの1周ぶんの、道の横ならびの情報。R: 左の縁石 G: 右の縁石 B: みんなが走る線の横の位置 A: ブレーキの跡のこさ。
   縁石は、本物のサーキットと同じで、カーブの内側と出口の外側だけに置く。走る線は、カーブがいちばんゆるくなる線を計算する */
function lineTex(i){const n=400,ds=LAP/n,k=[...Array(n)].map((_,j)=>Logic.curv(j*ds,i)),at_=(a,j)=>a[((j%n)+n)%n],m=100,h=LAP/m,K=[...Array(m)].map((_,j)=>[0,1,2,3].reduce((s,e)=>s+k[j*4+e]/4,0)),u=new Float64Array(m);
 // 曲がり k+u'' の2乗の和を、道の幅の中でいちばん小さくする
 for(let it=0;it<900;it++){const e=[...Array(m)].map((_,j)=>K[j]+(at_(u,j+1)-2*u[j]+at_(u,j-1))/h/h);for(let j=0;j<m;j++){const g=(at_(e,j+1)-2*e[j]+at_(e,j-1));u[j]=clamp(u[j]-g*h*h*.055-u[j]*.0004,-5,5)}}
 const d=new Uint8Array(n*4),C=Logic.CUT[i],S=(t,a,b)=>sm(clamp((t-a)/(b-a),0,1));for(let j=0;j<n;j++){const D=j*ds,q=k[j],a=Math.abs(q),s=Math.sign(q),pr=at_(k,j-9),nx=at_(k,j+10),apex=S(a,.0052,.0072),ex=S(Math.abs(pr),.0060,.0078)*(1-S(a,.0060,.0078)),f=j/4,j0=Math.floor(f),L=u[j0]+(at_(u,j0+1)-u[j0])*(f-j0);
  let l=0,r=0;if(s<0)l=apex;else r=apex;if(pr>0)l=Math.max(l,ex);else if(pr<0)r=Math.max(r,ex);
  // 近道の口のまわりには置かない
  for(const e of[C.r,C.e])if(Math.abs(D-e)<46)C.sd>0?r=0:l=0;if(D<40||D>LAP-30)l=r=0;
  d[j*4]=l*255;d[j*4+1]=r*255;d[j*4+2]=clamp(L/16+.5,0,1)*255;d[j*4+3]=S(Math.abs(nx),.004,.008)*(1-S(a,.004,.008))*255}
 const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,1,0,gl.RGBA,gl.UNSIGNED_BYTE,d);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t}
// 毎フレーム書きかえる頂点の入れ物。f: [名前, 数] の並び(全部 float)
function dyn(pr,f,max,quads){const st=f.reduce((a,x)=>a+x[1],0),vao=gl.createVertexArray(),vb=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,max*st*4,gl.DYNAMIC_DRAW);let o=0;for(const[n,k]of f){const l=pr.at[n];if(l!==undefined){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,k,gl.FLOAT,false,st*4,o*4)}o+=k}
 const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);if(quads){const q=max/4,a=new Uint16Array(q*6);for(let i=0;i<q;i++)a.set([0,1,2,2,1,3].map(k=>k+i*4),i*6);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,a,gl.STATIC_DRAW)}gl.bindVertexArray(null);return{vao,vb,ib,st,a:new Float32Array(max*st),n:0,max}}
const up=b=>{gl.bindVertexArray(b.vao);gl.bindBuffer(gl.ARRAY_BUFFER,b.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,b.a,0,b.n*b.st)};
const img0=s=>new Promise((y,n)=>{const i=new Image();i.onload=()=>y(i);i.onerror=n;i.src=s});
// 電波が一瞬とぎれただけで、レースからホームにもどされないように、読めなかった物は2回まで取りなおす
const RTRY=[500,1800],nap=ms=>new Promise(r=>setTimeout(r,ms));
const img=async s=>{for(let k=0;;k++)try{return await img0(s)}catch(e){if(k>1||String(s).startsWith('data:'))throw e;await nap(RTRY[k])}};
const jsOf=async(u,msg)=>{for(let k=0;;k++)try{return await new Promise((y,n)=>{const s=document.createElement('script');s.src=u;s.rt=k<2;s.onload=y;s.onerror=()=>{s.remove();n(Error(msg))};document.head.append(s)})}catch(e){if(k>1)throw e;await nap(RTRY[k])}};
/* 大きな絵は、使う前に裏でほどいておく(createImageBitmap)。GPU に送る瞬間にほどくと、そのあいだ画面が止まるため。
   もとの Image は残し、ほどいた物は送ったらすぐ手放す。1分使わなくても手放す */
const BM=new Map(),big=m=>BM.get(m)||m,used=m=>{const b=BM.get(m);if(b){BM.delete(m);b.close()}};let BOK=null;
const bmp=async(u,pre)=>createImageBitmap(await(await fetch(u)).blob(),{premultiplyAlpha:pre?'premultiply':'none'});
// 半とうめいの色のあつかいを、頼んだとおりにしてくれる端末だけで使う
const bmOk=()=>BOK||(BOK=(async()=>{if(!window.createImageBitmap||!gl)return false;const c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d');x.fillStyle='rgba(255,0,0,.5)';x.fillRect(0,0,1,1);const u=c.toDataURL('image/png'),g=document.createElement('canvas').getContext('webgl');if(!g)return false;const o=[];
 for(const k of[1,0]){const b=await bmp(u,k),t=g.createTexture(),f=g.createFramebuffer(),d=new Uint8Array(4);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,b);g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,d);o.push(d[0]);b.close()}
 const l=g.getExtension('WEBGL_lose_context');if(l)l.loseContext();return o[0]>100&&o[0]<150&&o[1]>245})().catch(()=>false));
async function melt(m,pre){if(!m||!m.src||BM.has(m))return;try{const b=await bmp(m.src,pre);if(BM.has(m)){b.close();return}BM.set(m,b);setTimeout(()=>{if(BM.get(m)===b)used(m)},6e4)}catch{}}
async function meltAll(i){if(!gl||!await bmOk())return;const L=[],q=CP[i],f=k=>{const e=PHI.get(k);return e&&e.m};if(!(T.m&&T.m[i]))L.push(...(q?[[q.im.m,1],[q.im.g,0],[q.im.a,1]]:[[MT[i],1]]),[f(-1-i),1],[f('s'+i),1]);if(!(PT&&PT.key===i+'/'+LV))for(const n of phl(i))L.push([f(n+PK()),0],LV>1&&[f(n+'_n'),0]);if(!T.wl)L.push([f('w'),0]);if(!A0)L.push([IM.atlas,1]);if(!T.tar)L.push([IM.tar,0],...[0,1,2,3].map(k=>[IM['tex'+k],0]));await Promise.all(L.filter(x=>x&&x[0]).map(x=>melt(...x)))}
function tex(src,{rep=false,srepeat=false,pre=false}={}){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,big(src));used(src);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,rep||srepeat?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,rep?gl.REPEAT:gl.CLAMP_TO_EDGE);
 const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x&&rep)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(16,gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t}

/* ---------- 読み込み ---------- */
const BOARD=[['ギアドラフト','#D8362F','#FFFFFF'],['ミナ整備所','#178F81','#FFFFFF'],['ガレージ ハヤト','#F5BC2B','#1B2142'],['ケン タイヤ','#24316A','#FFD45A'],['ソラ ドリンク','#EE6C1B','#FFFFFF']];
// 看板の絵(800x160)。管理者が貼った画像(BD)があれば、それを出す
const BD=[],BDR=[];
function board(x,i){const m=BD[i]||IM&&IM['bd'+i];if(m){x.imageSmoothingQuality='high';x.drawImage(m,0,0,800,160);return}const[t,b,f]=BOARD[i],w=400,h=80;x.save();x.scale(2,2);x.textAlign='center';x.textBaseline='middle';x.fillStyle=b;x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.14)';x.fillRect(0,0,w,h*.42);x.strokeStyle=f;x.lineWidth=5;x.strokeRect(7,7,w-14,h-14);x.fillStyle=f;x.font="40px 'Dela Gothic One','M PLUS Rounded 1c',sans-serif";x.fillText(t,w/2,h/2+3,w-50);x.restore()}
function signArt(i){const c=document.createElement('canvas');c.width=800;c.height=160;board(c.getContext('2d'),i);return c.toDataURL('image/jpeg',.88)}
// 画像が変わったら、読み込みずみの絵の、その看板の所だけを描きかえる
function signs(l){for(let i=0;i<5;i++){const n=l[i]||null;if((BD[i]||null)===n)continue;BD[i]=n;if(!A0||!ok)continue;const k=A0.k,c=document.createElement('canvas');c.width=800*k;c.height=160*k;const x=c.getContext('2d');x.scale(k,k);board(x,i);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,A0.t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texSubImage2D(gl.TEXTURE_2D,0,BDR[i][0]*k,BDR[i][1]*k,gl.RGBA,gl.UNSIGNED_BYTE,c);c.width=c.height=0}if(A0&&ok){gl.bindTexture(gl.TEXTURE_2D,A0.t);gl.generateMipmap(gl.TEXTURE_2D);gl.bindTexture(gl.TEXTURE_2D,null)}}
let IM=null,A0=null;const BIGF="'Dela Gothic One','M PLUS Rounded 1c',sans-serif";
function gate(x,w,h){x.fillStyle='#D8362F';x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#FFFFFF';x.font='54px '+BIGF;x.fillText(Logic.COURSES[crs].name,w/2,h/2+3,520);for(const s of[0,1])for(let i=0;i<3;i++){x.save();x.translate(s?w-60-i*56:60+i*56,h/2);x.scale(s?-1:1,1);x.beginPath();x.moveTo(-16,-28);x.lineTo(10,0);x.lineTo(-16,28);x.lineTo(2,28);x.lineTo(28,0);x.lineTo(2,-28);x.fill();x.restore()}}
// 絵は大きい(4096x2048)ので、コースごとに作らず、1枚を使い回す。軽い画質では半分の大きさにする
function sign(){const k=LV?LV<2&&SMALL?.75:1:.5,fo=!document.fonts||document.fonts.check('40px \'Dela Gothic One\'','ギ');if(A0&&(A0.k!==k||fo&&!A0.fo)){gl.deleteTexture(A0.t);A0=null}
 if(!A0){let c=atlas();if(k<1){const h=document.createElement('canvas');h.width=c.width*k;h.height=c.height*k;const x=h.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,h.width,h.height);c.width=c.height=0;c=h}A0={t:tex(c,{pre:true}),uv,k,fo,c:crs};c.width=c.height=0}
 else if(A0.c!==crs){const c=document.createElement('canvas');c.width=1024*k;c.height=112*k;const x=c.getContext('2d');x.scale(k,k);gate(x,1024,112);gl.bindTexture(gl.TEXTURE_2D,A0.t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texSubImage2D(gl.TEXTURE_2D,0,1024*k,Math.round(data.free*k),gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);A0.c=crs;c.width=c.height=0}
 uv=A0.uv;return A0.t}
// 看板の文字は、その場で書いて1枚の絵に足す
function atlas(dry){const c=dry?0:document.createElement('canvas');if(c){c.width=data.size[0];c.height=data.size[1]}const x=c?c.getContext('2d'):{};if(c){x.imageSmoothingQuality='high';{const m=big(IM.atlas);x.drawImage(m,0,0,data.size[0],Math.round(m.height*data.size[0]/m.width))}used(IM.atlas)}const F="'Dela Gothic One','M PLUS Rounded 1c',sans-serif";uv={...data.uv};let y=data.free;
 const slot=(n,w,h,f,X=0)=>{if(c){x.save();x.beginPath();x.rect(X,y,w,h);x.clip();x.translate(X,y);f(x,w,h);x.restore()}uv[n]=[X+1,y+1,w-2,h-2]};x.textAlign='center';x.textBaseline='middle';
 slot('gate0',1024,112,(x,w,h)=>{x.fillStyle='#1B2142';x.fillRect(0,0,w,h);for(let i=0;i<10;i++)for(let k=0;k<4;k++){x.fillStyle=(i+k)%2?'#F6F4EE':'#14182C';x.fillRect(i*28,k*28,28,28);x.fillRect(w-280+i*28,k*28,28,28)}const m=IM.word;if(m){x.imageSmoothingQuality='high';const k=Math.min(108/m.height,456/m.width);x.drawImage(m,w/2-m.width*k/2,h/2-m.height*k/2,m.width*k,m.height*k)}else{x.fillStyle='#FFFFFF';x.font='58px '+F;x.fillText('ギアドラフト',w/2,h/2+3,440)}});
 slot('gate1',1024,112,gate,1024);y+=114;
 y+=y&1;for(let i=0;i<5;i++){BDR[i]=[i*804,y];slot('bd'+i,800,160,(x,w,h)=>board(x,i),i*804)}y+=162;
 for(const s of[1,-1])slot(s>0?'arR':'arL',256,100,(x,w,h)=>{x.fillStyle='#F6C21E';x.fillRect(0,0,w,h);x.fillStyle='#16192A';for(let i=0;i<3;i++){x.save();x.translate(w/2+(i-1)*76,h/2);x.scale(s,1);x.beginPath();x.moveTo(-28,-40);x.lineTo(4,-40);x.lineTo(34,0);x.lineTo(4,40);x.lineTo(-28,40);x.lineTo(2,0);x.fill();x.restore()}},s>0?0:258);
 slot('puff',100,100,(x,w)=>{const r=Logic.rng(5);for(let i=0;i<34;i++){const a=r()*W2,d=r()*24,z=16+r()*12,X=50+d*Math.cos(a),Y=50+d*Math.sin(a),g=x.createRadialGradient(X,Y,0,X,Y,z);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w)}},520);
 slot('dot',100,100,(x,w)=>{const g=x.createRadialGradient(50,50,0,50,50,48);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w)},624);
 slot('one',20,20,(x,w)=>{x.fillStyle='#fff';x.fillRect(0,0,w,w)},730);
 // 通行止めの標識と板
 slot('ntc',100,100,(x,w)=>{x.fillStyle='#F4F3EE';x.beginPath();x.arc(50,50,49,0,W2);x.fill();x.strokeStyle='#C2262A';x.lineWidth=11;x.beginPath();x.arc(50,50,41,0,W2);x.moveTo(21,21);x.lineTo(79,79);x.moveTo(79,21);x.lineTo(21,79);x.stroke()},752);
 [['#F2C22A','#1A1A1C','通行止め',''],['#F4F3EE','#B8242A','冬期通行止め','積雪のため'],['#F4F3EE','#B8242A','ROAD CLOSED',''],['#F2C22A','#1A1A1C','通行止め','落石のため'],['#F4F3EE','#1F3F78','工事中','この先 通行止め'],['#F4F3EE','#B8242A','この先','通り抜けできません']].forEach((q,i)=>slot('nt'+i,300,100,(x,w,h)=>{x.fillStyle=q[0];x.fillRect(0,0,w,h);x.strokeStyle=q[1];x.lineWidth=5;x.strokeRect(6,6,w-12,h-12);x.fillStyle=q[1];const f=(s,z,y)=>{x.font='900 '+z+"px 'M PLUS Rounded 1c','Hiragino Sans','Yu Gothic',sans-serif";x.fillText(s,w/2,y,w-30)};if(q[3]){f(q[2],i===5?32:42,i===5?32:38);f(q[3],i===5?32:26,i===5?69:76)}else f(q[2],58,h/2+3)},860+i*304));
 // 道路の案内標識と、ビルの看板。地名と店の名前は、どれも作り物
 y+=102;y+=y&1;const JF="'M PLUS Rounded 1c','Hiragino Sans','Yu Gothic',sans-serif",tx=(x,t,X,Y,z,c,w,al='center')=>{x.font='800 '+z+'px '+JF;x.fillStyle=c;x.textAlign=al;x.fillText(t,X,Y,w)};
 [['港 町','Minatomachi','中 央','Chuo','都心環状',1],['出口','EXIT','青 葉 通','Aoba-dori','600m',0]].forEach((q,i)=>slot('gs'+i,520,262,(x,w,h)=>{x.fillStyle='#F2F5F1';x.fillRect(0,0,w,h);x.fillStyle='#12694A';x.beginPath();x.roundRect?x.roundRect(8,8,w-16,h-16,14):x.rect(8,8,w-16,h-16);x.fill();const W='#F6FAF5';
  if(q[5]){tx(x,q[0],170,74,62,W,290);tx(x,q[1],170,122,28,W,290);tx(x,q[2],170,178,54,W,290);tx(x,q[3],170,222,26,W,290);x.strokeStyle=W;x.lineWidth=20;x.beginPath();x.moveTo(418,232);x.lineTo(418,84);x.moveTo(418,190);x.quadraticCurveTo(418,140,466,126);x.stroke();x.fillStyle=W;x.beginPath();x.moveTo(418,34);x.lineTo(452,92);x.lineTo(384,92);x.fill()}
  else{x.fillStyle='#E9BE2E';x.fillRect(30,30,176,84);tx(x,q[0],118,64,50,'#17231C',160);tx(x,q[1],118,99,20,'#17231C',160);tx(x,q[4],122,190,60,W,190);tx(x,q[2],360,86,58,W,270);tx(x,q[3],360,134,28,W,270);x.strokeStyle=W;x.lineWidth=20;x.beginPath();x.moveTo(300,232);x.quadraticCurveTo(302,192,392,184);x.stroke();x.fillStyle=W;x.beginPath();x.moveTo(446,180);x.lineTo(388,212);x.lineTo(384,154);x.fill()}},i*524));
 [['#F3EEE0','#7A2A22','喫茶 みかづき','珈琲と軽食  2階'],['#1D3F6B','#F4F2EA','ホテル 青葉','HOTEL AOBA'],['#F2C431','#1C1A18','カメラのフタバ','買取・修理・現像'],['#A62B26','#F8E9C6','中華 龍鳴','本格四川  深夜まで営業']].forEach((q,i)=>slot('ns'+i,600,262,(x,w,h)=>{x.fillStyle=q[0];x.fillRect(0,0,w,h);x.strokeStyle=q[1];x.lineWidth=6;x.strokeRect(14,14,w-28,h-28);x.fillStyle=q[1];x.font='84px '+F;x.textAlign='center';x.fillText(q[2],w/2,112,w-80);x.fillRect(60,170,w-120,4);tx(x,q[3],w/2,208,38,q[1],w-100)},1052+i*604));
 slot('gs2',560,137,(x,w,h)=>{x.fillStyle='#1C3F74';x.fillRect(0,0,w,h);x.strokeStyle='#F2F5F8';x.lineWidth=4;x.strokeRect(6,6,w-12,h-12);x.fillStyle='#E9B92E';x.fillRect(22,24,90,90);x.fillStyle='#16233A';x.beginPath();x.moveTo(67,34);x.lineTo(98,68);x.lineTo(78,68);x.lineTo(78,104);x.lineTo(56,104);x.lineTo(56,68);x.lineTo(36,68);x.fill();tx(x,'出発ロビー',132,58,46,'#F4F6F8',250,'left');tx(x,'Departures',134,102,28,'#F4F6F8',250,'left');x.fillStyle='#F4F6F8';x.fillRect(404,24,3,90);tx(x,'P',446,70,66,'#F4F6F8',60);tx(x,'駐車場',512,60,26,'#F4F6F8',76);tx(x,'Parking',512,96,19,'#F4F6F8',76)},3470);
 for(const k in uv)uv[k]=uv[k].slice(0,4).map((v,i)=>v/data.size[i&1]).concat(uv[k].slice(4));return c}
// 絵と形のデータ。load は、計算式と雲の準備まで待つ
let dl=null;const load=()=>loading||(loading=loadData().then(async()=>{await Promise.all([compiled(),NZW]);return true}).catch(e=>{loading=null;throw e}));
async function loadData(){if(dl)return dl;return dl=(async()=>{
 await Promise.all([window.R3DATA||jsOf(av('assets/race3d_data.js'),'絵の読み込みに失敗'),window.R3ATL||jsOf(av('assets/atlas'+(SMALL?'_s':'')+'.js'),'絵の読み込みに失敗'),needCar('sprinter')]);
 data=window.R3DATA;data.img.atlas=window.R3ATL;IM={};await Promise.all(Object.entries(data.img).map(async([k,s])=>IM[k]=await img(s)));data.bin=meshes(data);return true})().catch(e=>{dl=null;err=e.message;throw e})}
// SMALL: スマホとタブレット。メモリが少ないので、とっておく物をへらす
const SMALL=matchMedia('(pointer:coarse)').matches,CARMAX=SMALL?10:16;let lostT=0,onLost=null;
// 起動してすぐ呼ぶ。絵を読み込んでいる間に、計算式の準備を進めておく
/* 実写の素材(assets/ph)。PHN: [名前, 平均の色]、PHC: コースごとの [土, 地面A, 地面B, 岩] */
const PHN=[["aerial_grass_rock",0.446,0.381,0.143],["aerial_sand",0.621,0.543,0.504],["asphalt_04",0.524,0.508,0.495],["brown_mud_03",0.325,0.288,0.232],["brown_mud_leaves_01",0.395,0.329,0.201],["burned_ground_01",0.384,0.335,0.286],["cliff_side",0.486,0.324,0.194],["coast_sand_01",0.509,0.448,0.358],["concrete_floor_worn_001",0.337,0.34,0.33],["concrete_wall_006",0.359,0.316,0.271],["cracked_red_ground",0.395,0.291,0.203],["damp_beach_sand",0.425,0.378,0.302],["dry_decay_leaves",0.448,0.303,0.204],["dry_ground_rocks",0.583,0.453,0.307],["forest_ground_04",0.416,0.352,0.265],["forest_leaves_02",0.556,0.44,0.229],["forrest_ground_01",0.568,0.529,0.366],["grass_path_2",0.554,0.505,0.388],["gravelly_sand",0.572,0.434,0.299],["leafy_grass",0.592,0.515,0.35],["marble_cliff_03",0.608,0.491,0.355],["rock_face_03",0.513,0.412,0.315],["seaside_rock",0.272,0.252,0.216],["snow_02",0.648,0.647,0.655],["snow_field_aerial",0.529,0.527,0.579],["sparse_grass",0.311,0.241,0.083],["withered_grass",0.676,0.578,0.476]],PHC=[[13,19,25,21],[7,7,11,22],[18,10,18,6],[23,23,24,21],[13,19,16,21],[13,19,25,21],[14,12,15,20],[14,9,8,22],[14,8,9,9],[14,5,14,21],[3,4,16,21],[14,26,19,21],[13,17,26,20],[13,26,25,21],[13,16,19,21],[14,0,19,21],[1,1,18,6],[10,26,18,6],[14,12,4,21],[14,15,12,21],[24,23,24,20],[13,19,17,21],[13,19,17,21],[13,19,0,20],[18,17,26,20],[3,4,16,22],[7,7,13,20],[14,15,26,21],[14,9,8,9],[14,9,14,9],[13,0,26,21],[13,19,17,21]],PHA=2,PHI=new Map();
const phl=i=>[...PHC[i],PHA],phI=(n,k)=>{const q=n+k;let e=PHI.get(q);if(!e){const u='assets/ph/'+PHN[n][0]+k+'.webp';e={p:img(typeof av==='function'?av(u):u).then(m=>{e.m=m},()=>{PHI.delete(q)})};PHI.set(q,e)}return e};
// 素材をそろえる。通信が悪いときは、6秒で待つのをやめて、前の描き方で走る
const vegI=i=>{let e=PHI.get(-1-i);if(!e){const u='assets/ph/v'+i+'.webp';if(window.ASV&&!ASV[u])return Promise.resolve();e={p:img(av(u)).then(m=>{e.m=m},()=>{PHI.delete(-1-i)})};PHI.set(-1-i,e)}return e.p};
const skyI=i=>{const k='s'+i;let e=PHI.get(k);if(!e){const u='assets/ph/s'+i+'.webp';if(window.ASV&&!ASV[u])return Promise.resolve();e={p:img(av(u)).then(m=>{e.m=m},()=>{PHI.delete(k)})};PHI.set(k,e)}return e.p};
// 空の写真を、雲の絵(Sky.bake)と同じならびのテクスチャにする
function skyT(i){const e=PHI.get('s'+i);if(!e||!e.m)return null;const t=tex(e.m,{srepeat:true,pre:true});t.ph=1;PHI.delete('s'+i);return t}
// 建物の素材。たてに8枚積んだ1枚を、1回だけ読む
const wallI=()=>{if(T.wl)return;let e=PHI.get('w');if(!e){const u='assets/ph/wall'+PK()+'.webp';if(window.ASV&&!ASV[u])return;e={p:img(av(u)).then(m=>{e.m=m},()=>{PHI.delete('w')})};PHI.set('w',e)}return e.p};
function wallT(){const e=PHI.get('w');if(T.wl||!e||!e.m)return;const S=e.m.width,t=gl.createTexture(),c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true}),A=gl.TEXTURE_2D_ARRAY;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(A,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texStorage3D(A,Math.log2(S)+1,gl.RGBA8,S,S,9);for(let j=0;j<9;j++){x.drawImage(big(e.m),0,-j*S);gl.texSubImage3D(A,0,0,0,j,S,S,1,gl.RGBA,gl.UNSIGNED_BYTE,c)}gl.generateMipmap(A);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(A,a,b);const q=gl.getExtension('EXT_texture_filter_anisotropic');if(q)gl.texParameterf(A,q.TEXTURE_MAX_ANISOTROPY_EXT,LV>1?8:2);gl.bindTexture(A,null);T.wl=t;used(e.m);PHI.delete('w')}
// 観客の絵。1回だけ読んで、全部のコースで使う。かるい画質では、色の細かさを半分にしてメモリをへらす
const pplK=()=>PK()+(LV?'n':'');
const pplI=()=>{if(location.protocol==='file:'||T.pk===pplK())return;const g_=n=>{let e=PHI.get(n);if(!e){const u='assets/ph/'+n+'.webp';if(window.ASV&&!ASV[u])return;e={p:img(av(u)).then(async m=>{if(gl&&await bmOk())await melt(m,1);e.m=m;pplT()},()=>{PHI.delete(n)})};PHI.set(n,e)}return e.p};return Promise.all([g_('ppl'+PK()),LV&&g_('ppln'+PK())])};
function pplT(go){const k=PK(),a=PHI.get('ppl'+k),b=PHI.get('ppln'+k);if(!gl||!go&&!(ok&&W)||gl.isContextLost()||!a||!a.m||LV&&!(b&&b.m)||T.pk===pplK())return;if(T.pp)gl.deleteTexture(T.pp);if(T.pn)gl.deleteTexture(T.pn);const up=(m,lo)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,lo?gl.RGBA4:gl.RGBA,gl.RGBA,lo?gl.UNSIGNED_SHORT_4_4_4_4:gl.UNSIGNED_BYTE,big(m));used(m);gl.generateMipmap(gl.TEXTURE_2D);for(const[x,y]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,x,y);gl.bindTexture(gl.TEXTURE_2D,null);return t};
 T.pp=up(a.m,!LV);T.pn=LV?up(b.m):null;T.pk=pplK();for(const q of[...PHI.keys()])if(String(q).startsWith('ppl'))PHI.delete(q)}
// 使う写真の大きさ。きれい な画質の PC だけ 1024、ほかは 512(_s)
const PK=()=>LV>1&&!SMALL?'':'_s';
const photo=i=>location.protocol==='file:'?Promise.resolve():Promise.race([Promise.all([wallI(),W&&pplI(),vegI(i),skyI(i),...phl(i).flatMap(n=>LV>1?[phI(n,PK()).p,phI(n,'_n').p]:[phI(n,PK()).p])]),new Promise(r=>setTimeout(r,6000))]);
function phArr(l,k,S){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.log2(S)+1,gl.RGBA8,S,S,l.length);l.forEach((n,j)=>{let m=PHI.get(n+k).m;if(m.width!==S){const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(big(m),0,0,S,S);used(m);m=c}gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,j,S,S,1,gl.RGBA,gl.UNSIGNED_BYTE,big(m));used(m)});gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
 for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,a,b);if(AF)gl.texParameterf(gl.TEXTURE_2D_ARRAY,AF.TEXTURE_MAX_ANISOTROPY_EXT,LV>1?SMALL?4:8:2);gl.bindTexture(gl.TEXTURE_2D_ARRAY,null);return t}
let PT=null,AF=null;
function usePhoto(i){wallT();const key=i+'/'+LV;if(PT&&PT.key===key)return;const l=phl(i),has=k=>l.every(n=>{const e=PHI.get(n+k);return e&&e.m}),ok_=has(PK());if(PT){gl.deleteTexture(PT.a);gl.deleteTexture(PT.n);PT=null}if(!ok_){photo(i).then(()=>{if(ok&&crs===i&&has(PK()))usePhoto(i)});return}AF=gl.getExtension('EXT_texture_filter_anisotropic');
 PT={key,a:phArr(l,PK(),LV>1&&!SMALL?1024:512),n:LV>1&&has('_n')?phArr(l,'_n',512):null};for(const q of[...PHI.keys()])if(typeof q==='number'?q!==-1-i:q==='w'||q.startsWith('ppl')?false:q[0]==='s'?q!=='s'+i:!l.some(n=>q===n+PK()||q===n+'_n'))PHI.delete(q)}
let up_=0;function warm(canvas,i){try{if(ctx(canvas))preAll(i>=0?CLS(i):-1)}catch(e){PG=null}}
function boot(canvas){if(up_)return ok;up_=1;if(!ctx(canvas))return false;LV=QL=gfxLv();try{build()}catch(e){err=e.message;console.error(e.message)}return ok}
function ctx(canvas){if(cv)return!!gl;LV=QL=gfxLv();cv=canvas;gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl){err='この端末では、立体の画面を描けません';return false}
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false;PG=RG=null;if(!up_)return;clearTimeout(lostT);lostT=setTimeout(()=>{if(!ok&&onLost)onLost()},5000)});cv.addEventListener('webglcontextrestored',()=>{if(!up_)return;clearTimeout(lostT);FB=null;try{build();useCourse(crs)}catch(e){ok=false;err=e.message;console.error(e.message);if(onLost)onLost()}});return true}
// 車は、1台ずつ別の js(assets/car/)に分けて、使う前に読み込む。スプリンターだけは、代わりに出す車なので必ず先に読む
const XC={},wait={};
// 車の形は右半分だけを持っていて、ここで左半分をうつして作る。q: [右半分, 左右でちがう部品, ホイール] それぞれ [点の数, ふつうの面, ガラスの面]
// ナンバープレート。元の形は、文字の代わりの小さな箱が5つ(点が96こずつ)。1つめを板の大きさに広げて絵をはり、残りはつぶす。C は(絵の横、絵の縦、何番の絵か)
function plates(n,V,c){const P_=new Int16Array(V.buffer,V.byteOffset,c*8),is=j=>Math.abs(V[j*16+12]-8)<3&&Math.abs(V[j*16+13]-31)<3&&Math.abs(V[j*16+14]-15)<3;let id=0;for(const x of n)id=(id*31+x.charCodeAt(0))%997;
 for(let j=0;j+480<=c;j++){if(!is(j)||!is(j+479))continue;const f=(k,a)=>P_[(j+k)*8+a];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let k=0;k<96;k++){x0=Math.min(x0,f(k,0));x1=Math.max(x1,f(k,0));y0=Math.min(y0,f(k,1));y1=Math.max(y1,f(k,1))}
  // 板のかたむき。上の点と下の点の、奥行きの差から出す
  let a=0,b=0,na=0,nb=0,m=(y0+y1)/2,g=0;for(let k=0;k<96;k++){g+=f(k,2)/96;if(f(k,1)>m){a+=f(k,2);na++}else{b+=f(k,2);nb++}}let ya=0,yb=0;for(let k=0;k<96;k++)f(k,1)>m?ya+=f(k,1)/na:yb+=f(k,1)/nb;const e=(a/na-b/nb)/(ya-yb||1),h=(y1-y0)/2,r=h/.034,back=g<0,X=[];
  for(let k=0;k<96;k++){const t=(f(k,1)-m)/h,u=(f(k,0)-x0)/(x1-x0)*2-1,q=(j+k)*8,w=(j+k)*16,Y=(t*.0485+.0185)*r;X.push([u*.145*r,m+Y,f(k,2)+(Y-(f(k,1)-m))*e,(back?u:-u)*.5+.5,.5-t*.5]);}
  X.forEach((v,k)=>{const q=(j+k)*8,w=(j+k)*16;P_[q]=v[0];P_[q+1]=v[1];P_[q+2]=v[2];V[w+6]=17;V[w+12]=v[3]*255;V[w+13]=v[4]*255;V[w+14]=id%8});for(let k=96;k<480;k++){const q=(j+k)*8;P_[q]=X[0][0];P_[q+1]=X[0][1];P_[q+2]=X[0][2];V[(j+k)*16+6]=17;V[(j+k)*16+12]=V[(j+k)*16+13]=V[(j+k)*16+14]=0}
  j+=479}}
// プレートの絵。8まい。地名は作り物
function plateArt(){const c=document.createElement('canvas');c.width=768;c.height=512;const x=c.getContext('2d');[['旭丘','330','さ','12-86'],['港町','500','み','34-07'],['星見','301','ふ','・5-21'],['若葉','580','と','71-90'],['白浜','332','ゆ','・・48'],['月影','310','ら','65-33'],['風早','503','な','20-14'],['青嶺','300','ま','・9-02']].forEach(([a,b,h,n],i)=>{const X=(i&1)*384,Y=(i>>1)*128;x.fillStyle='#ECEBE4';x.fillRect(X,Y,384,128);x.fillStyle=x.strokeStyle='#1D4A33';x.textAlign='center';x.textBaseline='middle';x.font='600 34px sans-serif';x.fillText(a+' '+b,X+192,Y+25);x.font='600 34px sans-serif';x.fillText(h,X+36,Y+82);x.font='700 82px "Arial Narrow",Arial,sans-serif';x.save();x.translate(X+215,Y+86);x.scale(1.18,1);x.fillText(n,0,0,235);x.restore();x.fillStyle='#8A8C88';for(const k of[92,292]){x.beginPath();x.arc(X+k,Y+18,6,0,7);x.fill()}});return tex(c)}
// b64 は、点と番号を前の値との差にして、けたごとに並べた物(gzip がよく効く)。いちばん後ろに、少ない面の形の作り方(点ごとの寄せ先と、何段目で寄せるか)。試験/車の面/ の one.cjs と pack.py で書き出す
const uz=z=>z&1?-(z+1>>1):z>>1;
function unpack(u,g,v,n){const a=new ArrayBuffer(v*16+n*2),P=new Int16Array(a,0,v*8),V=new Uint8Array(a,0,v*16),I=new Uint16Array(a,v*16);for(let c=0;c<3;c++){let x=0;for(let i=0;i<v;i++){x+=uz(u[g+i]|u[g+v+i]<<8);P[i*8+c]=x}g+=2*v}for(let c=6;c<16;c++){let x=0;for(let i=0;i<v;i++){x+=uz(u[g+i]);V[i*16+c]=x}g+=v}let h=0;for(let i=0;i<n;i++){const x=h-uz(u[g+i]|u[g+n+i]<<8)&65535;I[i]=x;if(x>=h)h=x+1}return[V,I,g+2*n]}
// 車のほかの物の形。data.hd: [名前, 大きさ, 点の場所, 点の数, 番号の場所, 番号の数, ガラスの番号の数]
function meshes(d){const b=atob(d.mesh),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const o=new Uint8Array(Math.max(...d.hd.map(h=>Math.max(h[2]+h[3]*16,h[4]+(h[5]+(h[6]||0))*2)))+3&~3);let g=0;for(const[,,vo,vn,io,k,kg=0]of d.hd){const[V,I,e]=unpack(u,g,vn,k+kg);g=e;o.set(V,vo);o.set(new Uint8Array(I.buffer,I.byteOffset,I.byteLength),io)}return o.buffer}
// 白いラインの色を変えられる車では、同じ白で作ってあるランプとナンバーの板を、別の材質(15)に分けておく。つながった面のかたまりの、大きさと置き場所で見分ける
const LINED=/^(bus|mini|mustang|arrow|wedge|sprinter)$/;
function lamps(V,vn,I,k,mx){const m=new Uint8Array(V.buffer,V.byteOffset,vn*16),p=new Int16Array(V.buffer,V.byteOffset,vn*8),id=new Map(),to=[],at=new Int32Array(vn).fill(-1),f=x=>{while(to[x]!==x)x=to[x]=to[to[x]];return x},W=[];
 for(let i=0;i<vn;i++)if(m[i*16+6]===5){const h=p[i*8]+','+p[i*8+1]+','+p[i*8+2];let g=id.get(h);if(g===undefined){id.set(h,g=to.length);to.push(g);W.push([p[i*8]*mx/32767,p[i*8+2]*mx/32767])}at[i]=g}
 for(let i=0;i<k;i+=3){const a=at[I[i]],b=at[I[i+1]],c=at[I[i+2]];if(a<0||b<0||c<0)continue;to[f(b)]=f(a);to[f(c)]=f(a)}
 const B={};W.forEach(([x,z],g)=>{const o=B[f(g)]||(B[f(g)]={n:0,x:9,a:9,b:-9});o.n++;o.x=Math.min(o.x,x);o.a=Math.min(o.a,z);o.b=Math.max(o.b,z)});
 for(let i=0;i<vn;i++)if(at[i]>=0){const o=B[f(at[i])],e=o.b-o.a;if(e<.07&&(o.x<-.1||o.n>=80||o.n>=40&&e<.02))m[i*16+6]=15}}
function addCar2(n,mx,q,b64){const b=atob(b64),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);let o=0;const B=q.map(([v,i,g])=>{const[V,I,e]=unpack(u,o,v,i+g);o=e;return[V,I,v,i,g,0,null]}),N=q.reduce((a,x)=>a+x[0],0);
 {let g=0;for(const r of B){const p=new Uint16Array(r[2]),e=new Uint8Array(r[2]);for(let i=0;i<r[2];i++,g++){p[i]=i+uz(u[o+g]|u[o+N+g]<<8);e[i]=u[o+2*N+(g>>2)]>>(g&3)*2&3}r[6]=[p,e]}}
 if(B[1])plates(n,B[1][0],B[1][2]);
 if(LINED.test(n))lamps(B[0][0],B[0][2],B[0][1],B[0][3],mx);
 const join=(id,L)=>{const vn=L.reduce((a,x)=>a+x[2],0),k=L.reduce((a,x)=>a+x[3],0),g=L.reduce((a,x)=>a+x[4],0),a=new ArrayBuffer(vn*16+(k+g)*2),V=new Uint8Array(a,0,vn*16),I=new Uint16Array(a,vn*16);const lw=L.every(x=>x[6])?[new Uint16Array(vn),new Uint8Array(vn)]:null;let vo=0,io=0,go=k;for(const[v,ix,c,i,gi,m,lx]of L){if(lw){for(let j=0;j<c;j++)lw[0][vo+j]=lx[0][j]+vo;lw[1].set(lx[1],vo)}V.set(v,vo*16);if(m){const p=new Int16Array(a,vo*16,c*8),e=new Int8Array(a,vo*16,c*16);for(let j=0;j<c;j++){p[j*8]=-p[j*8];e[j*16+8]=-e[j*16+8]}}for(let j=0;j<i+gi;j+=3){const t=j<i?io+j:go+j-i;I[t]=ix[j]+vo;I[t+1]=ix[j+(m?2:1)]+vo;I[t+2]=ix[j+(m?1:2)]+vo}vo+=c;io+=i;go+=gi}XC[id]=[a,mx,0,vn,vn*16,k,g,lw&&lods(a,vn,k,lw)];};
 join(n,[B[0],[...B[0].slice(0,5),1,B[0][6]],B[1]]);if(B[2])join('rim_'+n,[B[2]])}
// 寄せ先をたどって、3段の番号の並びを作る。同じ場所に集まった面ははぶく
function lods(a,vn,k,[par,lev]){const p=new Int16Array(a,0,vn*8),I=new Uint16Array(a,vn*16,k),same=(x,y)=>x===y||p[x*8]===p[y*8]&&p[x*8+1]===p[y*8+1]&&p[x*8+2]===p[y*8+2],to=new Uint16Array(vn),R=[];for(let l=1;l<4;l++){for(let i=0;i<vn;i++){let j=i;while(lev[j]&&lev[j]<=l&&par[j]!==j)j=par[j];to[i]=j}const o=new Uint16Array(k);let n=0;for(let i=0;i<k;i+=3){const x=to[I[i]],y=to[I[i+1]],z=to[I[i+2]];if(same(x,y)||same(y,z)||same(x,z))continue;o[n++]=x;o[n++]=y;o[n++]=z}R.push(o.slice(0,n))}return R}
function needCar(id){const n=String(id).replace('body_','');if(!XCAR[n]||XC[n])return Promise.resolve();return wait[n]||(wait[n]=jsOf(av('assets/car/'+n+'.js'),'車の読み込みに失敗').catch(e=>{wait[n]=null;throw e}))}
function build(){PT=null;T.wl=null;T.pp=T.pn=T.pk=null;P={};progs();M={};for(const[n,...q]of data.hd)putMesh(n,data.bin,...q);U_.clear();A0=null;FI=null;buildRest()}
// あらい形: 近い点を1つにまとめて、つぶれた面をはぶく。頂点は元の物を使い回す
const LOW=n=>n==='cart'?.10:n==='stand'?.16:n==='nut'?.13:/^(rub|rim)/.test(n)?.075:/^wing/.test(n)?.09:XCAR[n]?.105:0;
function low(bin,mx,vo,vn,io,k,c){const p=new Int16Array(bin,vo,vn*8),b=new Int8Array(bin,vo,vn*16),I=new Uint16Array(bin,io,k),q=mx/32767/c,to=new Uint16Array(vn),H=new Map(),o=[];for(let i=0;i<vn;i++){const x=b[i*16+8],y=b[i*16+9],z=b[i*16+10],X=Math.abs(x),Y=Math.abs(y),Z=Math.abs(z),a=X>Y&&X>Z?(x>0?0:1):Y>Z?(y>0?2:3):(z>0?4:5),h=(((Math.round(p[i*8]*q)+99)*200+Math.round(p[i*8+1]*q)+99)*200+Math.round(p[i*8+2]*q)+99)*128+b[i*16+6]*6+a,g=H.get(h);if(g===undefined){H.set(h,i);to[i]=i}else to[i]=g}
 const P_=new Int32Array(vn);{const Q=new Map();for(let i=0;i<vn;i++){const h=((Math.round(p[i*8]*q)+99)*200+Math.round(p[i*8+1]*q)+99)*200+Math.round(p[i*8+2]*q)+99;P_[i]=h}}
 for(let j=0;j<k;j+=3){const a=I[j],e=I[j+1],f=I[j+2];if(P_[a]===P_[e]||P_[e]===P_[f]||P_[a]===P_[f])continue;o.push(to[a],to[e],to[f])}return new Uint16Array(o)}
function putMesh(n,bin,mx,vo,vn,io,k,kg=0,lw=null){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const a=gl.createBuffer(),pr=P.mesh.at;gl.bindBuffer(gl.ARRAY_BUFFER,a);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(bin,vo,vn*16),gl.STATIC_DRAW);const at=(l,c,t,nm,o)=>{if(l===undefined)return;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,t,nm,16,o)};
  at(pr.p,3,gl.SHORT,true,0);at(pr.n,3,gl.BYTE,true,8);at(pr.c,3,gl.UNSIGNED_BYTE,true,12);const b=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);const lc=LOW(n),lo=lw||(lc?[low(bin,mx,vo,vn,io,k,lc)]:null),LL=[];if(lo){const A=new Uint16Array(k+kg+lo.reduce((a,x)=>a+x.length,0));A.set(new Uint16Array(bin,io,k+kg));let z=k+kg;for(const x of lo){A.set(x,z);LL.push([x.length,z*2]);z+=x.length}gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,A,gl.STATIC_DRAW)}else gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(bin,io,(k+kg)*2),gl.STATIC_DRAW);
  // 材質の番号はそのまま、影は 0〜1 にしたいので、別の入れ物に分けて渡す
  const s=new Uint8Array(bin,vo,vn*16),f=new Float32Array(vn*2);for(let i=0;i<vn;i++){f[i*2]=s[i*16+6];f[i*2+1]=s[i*16+7]/255}const c=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,c);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);gl.enableVertexAttribArray(pr.ma);gl.vertexAttribPointer(pr.ma,2,gl.FLOAT,false,0,0);M[n]={vao,b:[a,b,c],s:mx,n:k,g:kg,L:LL}}
function buildRest(){
 B={dec:dyn(P.decal,[['p',3],['q',4],['c',4]],4*700,true),spr:dyn(P.spr,[['p',3],['t',2],['c',4]],4*6000,true),smk:dyn(P.smk,[['p',3],['q',3],['c',4],['e',2]],4*2600,true)};
 {const v=gl.createVertexArray(),b=gl.createBuffer(),a=[];gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);for(const[o,x,y]of[[0,1,2],[1,2,0],[2,0,1]])for(const e of[0,1])for(const[i,j]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const q=[0,0,0];q[o]=e;q[x]=i;q[y]=j;a.push(q[0]*2-1,q[1]*2-1,q[2])}gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);gl.enableVertexAttribArray(P.flm.at.p);gl.vertexAttribPointer(P.flm.at.p,3,gl.FLOAT,false,0,0);B.box=v}
 {const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);B.full=v}
 {const pr=[[0,.34],[2.62,.34],[2.70,.27],[2.70,.07],[2.80,.0]],a=[],S=112,nm=[[0,1],[.75,.66],[1,0],[.57,.82]];for(let i=0;i<S;i++)for(let k=0;k<4;k++){const v=[[i,k],[i,k+1],[i+1,k],[i+1,k],[i,k+1],[i+1,k+1]];for(const[j,m]of v){const t=j/S*W2,c=Math.cos(t),s=Math.sin(t);a.push(pr[m][0]*c,pr[m][1],pr[m][0]*s,nm[k][0]*c,nm[k][1],nm[k][0]*s)}}
  const v=gl.createVertexArray(),b=gl.createBuffer(),at=P.disc.at;gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);for(const[n,o]of[['p',0],['n',12]]){gl.enableVertexAttribArray(at[n]);gl.vertexAttribPointer(at[n],3,gl.FLOAT,false,24,o)}B.disc={v,n:a.length/6}}
 SM=null;gl.bindVertexArray(null);T={pl:plateArt(),n:Sky.p2(gl),v:Sky.p3(gl),tar:tex(IM.tar,{rep:true}),rd:bakeRoad(),ln:[],g:[0,1,2,3].map(i=>tex(IM['tex'+i],{rep:true})),m:[],c:[],g4:[]};WC=new Map();W=null;ok=true}

/* ---------- コース ---------- */
const{at,elev}=World;
// 5つめからのコースの絵は、コースごとの js(assets/course/)に分けて、使う前に読み込む
const CP={},cw={};
function addCourse(i,d){CP[i]=d}
const js=f=>jsOf(av('assets/course/'+f+'.js'),'コースの読み込みに失敗');
// 12 からは、景色の作り方(w番号.js)も分けてある
function regCourse(i){const o=World.reg[i];if(!o||LOOK[i])return;const L=LOOK[i]=o.look;L.dir=nd(L.dir||S0);if(L.dirR)L.dirR=nd(L.dirR);Sky.A[i]=o.sky;Sky.V[i]=o.vc;Sky.BIRD[i]=o.bird||null}
function needCourse(i){return Promise.all([need0(i),photo(i)])}
function need0(i){if(hasCourse(i))return Promise.resolve();return cw[i]||(cw[i]=(async()=>{if(i<4){if(!(window.R3MT&&R3MT[i]))await js('m'+i);MT[i]=await img(R3MT[i]);R3MT[i]=0;return}await Promise.all([CP[i]?0:js('c'+i),i>11&&!World.reg[i]?js('w'+i):0]);regCourse(i);const d=CP[i],im={};await Promise.all(Object.entries(d.img).map(async([k,u])=>im[k]=await img(u)));d.im=im})().catch(e=>{cw[i]=null;throw e}))}
/* 組み立ては Worker(build.js)に任せる。できた物は BO に置き、useCourse が受けとる */
const MT=[];   // はじめの4コースの、背景の絵(course/m番号.js)
const LTS=[.45,.6,1],BO=new Map(),BQ=new Map();let BW=null,BN=0;
const url=f=>new URL(av(f),location.href).href,work=()=>new Worker(url('assets/build.js'));
const NZW=new Promise(y=>{try{const w=work(),end=()=>{clearTimeout(t);y()},t=setTimeout(end,9000);w.onmessage=e=>{if(e.data.r)Sky.useN(e.data.r);end()};w.onerror=e=>{e.preventDefault&&e.preventDefault();end()};w.postMessage({noise:url('assets/sky3d.js')})}catch{y()}});
function worker(){if(BW!==null)return BW;try{BW=work();BW.onmessage=e=>{const m=e.data,q=BQ.get(m.id);if(!q)return;BQ.delete(m.id);if(m.d){BO.delete(q.i);const n=m.id,i=q.i;BO.set(i,{n,lv:q.lv,d:m.d,s:m.s});setTimeout(()=>{const o=BO.get(i);if(o&&o.n===n)BO.delete(i)},6e4);   // 使わないまま1分たったら手放す
   for(const k of BO.keys())if(BO.size>(SMALL?1:2))BO.delete(k)}else console.warn('組み立て',m.e);q.y()};
  BW.onerror=e=>{e.preventDefault&&e.preventDefault();BW=0;for(const q of BQ.values())q.y();BQ.clear()};BW.postMessage({logic:document.getElementById('logic').textContent,world:url('assets/world3d.js')})}catch{BW=0}return BW}
const take=i=>{const o=BO.get(i);if(!o)return null;BO.delete(i);return o.lv===LV?o:null};
// すぐに使えるか(組み立てずみか、Worker が使えないか)
const fit=i=>{if(!hasCourse(i))return false;const w=WC&&WC.get(i),o=BO.get(i);return!!(w&&w.lt<=LV||o&&o.lv===LV)||BW===0};
// コース i を、画面を止めずに使えるようにする。失敗しても useCourse がその場で組み立てる
async function ready(i){await Promise.all([loadData(),needCourse(i)]);await Promise.all([meltAll(i).catch(()=>{}),ready1(i),roadWait(i)])}
function ready1(i){if(fit(i)||!worker())return;for(const q of BQ.values())if(q.i===i&&q.lv===LV)return q.p;
 const id=++BN,q={i,lv:LV};q.p=new Promise(y=>q.y=y);BQ.set(id,q);setTimeout(()=>{if(BQ.delete(id))q.y()},25e3);if(!uv||!uv.one)atlas(1);BW.postMessage({id,i,uv,uv2:CP[i]&&CP[i].uv,look:LOOK[i],lt:LTS[LV],js:i>11?url('assets/course/w'+i+'.js'):0});return q.p}
const hasCourse=i=>i<4?!!MT[i]:!!(CP[i]&&CP[i].im);
// 置いたままの頂点を、GPU に1回だけ送る。f: [名前, 数, 型(f 小数 / b 符号つき / i 整数 / u 0〜1), 位置]
function fixed(pr,d,st,f){const vao=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,d.v,gl.STATIC_DRAW);for(const[n,k,t,o]of f){const l=pr.at[n];if(l===undefined)continue;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,k,t==='f'?gl.FLOAT:t==='u'?gl.UNSIGNED_BYTE:gl.BYTE,t==='b'||t==='u',st,o)}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,d.i,gl.STATIC_DRAW);gl.bindVertexArray(null);return{vao,vb,ib,ch:d.ch,n:d.i.length}}
// コースを丸ごと組み立てる。前に使ったコースも1つだけ残しておく(メニューとレースの行き来のため)
function useCourse(i){if(!hasCourse(i))return false;if(QL!==LV){QL=LV;for(const n in SH)gl.deleteProgram(P[n].p);progs()}roadFor(i);things=Logic.COURSES[i].things;crs=i;let w=WC.get(i);if(w&&w.lt>LV)w=null;if(w)World.use(i,w.st);if(!w){// 新しいコースを作る前に、古い方を片づける(メモリが少ない端末のため)
  if(WC.size>(LV&&!SMALL?1:0)||WC.has(i)){const[k,o]=WC.has(i)?[i,WC.get(i)]:[...WC][0];WC.delete(k);gl.deleteTexture(o.k);if(k!==i)for(const q of[T.m,T.c,T.g4,...(k>3?[T.g]:[])]){if(q[k])gl.deleteTexture(q[k]);q[k]=undefined}for(const b of[o.road,o.grd,o.cutg,o.rail,o.water,o.dec,...o.spr,o.prop,o.dynm,o.finm]){gl.deleteVertexArray(b.vao);gl.deleteBuffer(b.vb);gl.deleteBuffer(b.ib)}}
  gl.bindTexture(gl.TEXTURE_2D,null);sign();const q=CP[i];if(!T.m[i]){T.m[i]=tex(q?q.im.m:MT[i],{srepeat:true,pre:true});if(q){T.g[i]=tex(q.im.g,{rep:true});if(q.im.a)T.c[i]=tex(q.im.a,{pre:true})}const vm=PHI.get(-1-i);T.g4[i]=tex(vm&&vm.m||Sky.veg(i),{pre:true})}
  const z=take(i),d=z?z.d:World.make(i,uv,q&&q.uv,LOOK[i],LTS[LV]),st=z?z.s:World.save();if(z)World.use(i,st);const R_=[['p',3,'f',0],['q',3,'f',12],['n',4,'b',24]],PR=[['p',3,'f',0],['n',3,'b',12],['mt',1,'i',15],['c',4,'u',16],['q',2,'f',20]];
  w={lt:LV,st,k:skyT(i)||Sky.bake(gl,P.cld,B.full,T.v,i,LOOK[i]),road:fixed(P.road,d.road,28,R_),grd:fixed(P.road,d.grd,28,R_),cutg:fixed(P.road,d.cutg,28,R_),rail:fixed(P.rail,d.rail,20,[['p',3,'f',0],['q',2,'f',12]]),water:fixed(P.wat,d.water,16,[['p',3,'f',0],['q',1,'f',12]]),dec:fixed(P.decal,d.dec,44,[['p',3,'f',0],['q',4,'f',12],['c',4,'f',28]]),spr:d.spr.map((s,j)=>fixed(j>2?P.ppl:P.fix,s,40,[['p',3,'f',0],['f',2,'f',12],['t',2,'f',20],['a',2,'f',28],['c',4,'u',36]])),prop:fixed(P.prop,d.prop,28,PR),dynm:fixed(P.prop,d.dynm,28,PR),finm:fixed(P.prop,d.finm,28,PR),fin:d.fin,dm:d.dm,dyn:d.dyn,mesh:d.mesh,pads:d.pads,smoke:d.smoke,fire:d.fire};
  WC.set(i,w);}else{WC.delete(i);WC.set(i,w)}
 W=w;T.a=sign();usePhoto(i);pplT(1);setTimeout(pplI,up_>1?0:1500);up_=2;return true}

/* ---------- 描く ---------- */
// w と h は座標の大きさ、q は細かさ。k を渡すと、座標の 1 をそのドット数で描く
function size(w,h,q=1,k=0){if(!k)k=Math.max(.6,Math.min(PX,Math.sqrt([.62e6,1.25e6,SMALL?3.2e6:8.3e6][LV]/(w*h)))*q);k=Math.min(k,Math.min(4096,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE))/Math.max(w,h));w=Math.round(w*k);h=Math.round(h*k);if(FB&&aw===w&&ah===h&&(FB.lv>1)===(LV>1))return;aw=cv.width=w;ah=cv.height=h;if(FB){gl.deleteFramebuffer(FB.a);gl.deleteFramebuffer(FB.b);gl.deleteRenderbuffer(FB.c);gl.deleteRenderbuffer(FB.d);gl.deleteTexture(FB.t);if(FB.z)gl.deleteTexture(FB.z);for(const q of FB.O?[...FB.q,FB.O]:FB.q){gl.deleteFramebuffer(q.f);gl.deleteTexture(q.t)}}
 const s=Math.min(SMALL&&w*h>2e6?2:4,gl.getParameter(gl.MAX_SAMPLES)),a=gl.createFramebuffer(),c=gl.createRenderbuffer(),d=gl.createRenderbuffer(),b=gl.createFramebuffer(),t=gl.createTexture();gl.bindFramebuffer(gl.FRAMEBUFFER,a);gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.RGBA8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);
 gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[k2,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k2,v);gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
 let z=null,O=null;if(LV>1&&!SMALL){const near=(g)=>{for(const[k2,v]of[[gl.TEXTURE_MIN_FILTER,g],[gl.TEXTURE_MAG_FILTER,g],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k2,v)};z=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,z);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,w,h);near(gl.NEAREST);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,z,0);
  const k3=Math.min(.5,1100/w),W_=Math.round(w*k3),H=Math.round(h*k3),f=gl.createFramebuffer(),t3=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t3);gl.texStorage2D(gl.TEXTURE_2D,1,gl.R8,W_,H);near(gl.LINEAR);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t3,0);O={f,t:t3,w:W_,h:H}}
 // 光のにじみに使う小さい画面。大きさは細かさによらないので、見え方も重さも変わらない
 const Q_=[540,180,180].map(H=>{H=Math.min(H,h);const W_=Math.max(1,Math.round(w*H/h)),f=gl.createFramebuffer(),t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,W_,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[k2,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k2,v);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{f,t,w:W_,h:H}});gl.bindFramebuffer(gl.FRAMEBUFFER,null);FB={a,b,c,d,t,q:Q_,z,O,lv:LV}}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crossv=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
// 左手系: x 右、y 上、z 前。pos と look は世界の点、roll はラジアン、fov は縦の画角(度)
function camera(pos,look,roll,fov,sh=[0,0]){const F=nrm([look[0]-pos[0],look[1]-pos[1],look[2]-pos[2]]);let R=nrm(crossv([0,1,0],F)),U=crossv(F,R);const c=Math.cos(roll),s=Math.sin(roll),R2=[0,1,2].map(i=>R[i]*c+U[i]*s);U=[0,1,2].map(i=>U[i]*c-R[i]*s);R=R2;const fy=1/Math.tan(fov*Math.PI/360),fx=fy*ah/aw,n=.4,f=1700,a=(f+n)/(f-n),b=-2*f*n/(f-n);const[sx,sy]=sh;cam={sx,sy,x:pos[0],y:pos[1],z:pos[2],R,U,F,fx,fy};const e=[dot(R,pos),dot(U,pos),dot(F,pos)];
 for(let i=0;i<3;i++){VP[i*4]=R[i]*fx+F[i]*sx;VP[i*4+1]=U[i]*fy+F[i]*sy;VP[i*4+2]=F[i]*a;VP[i*4+3]=F[i]}VP[12]=-e[0]*fx-e[2]*sx;VP[13]=-e[1]*fy-e[2]*sy;VP[14]=-e[2]*a+b;VP[15]=-e[2]}
// 世界の点を、390x844 の画面の位置に直す。[x, y, 1m が何ドットか, 奥行き]
function proj(p){const d=[p[0]-cam.x,p[1]-cam.y,p[2]-cam.z],w=dot(d,cam.F);if(w<.5)return null;const H=(VH+ST)/2;return[195+(dot(d,cam.R)*cam.fx/w+cam.sx)*H*aw/ah,H-ST-(dot(d,cam.U)*cam.fy/w+cam.sy)*H,cam.fy/w*H,w]}
function common(p,t){const L=LOOK[crs],u=p.u;MC={};gl.useProgram(p.p);if(u.VP)gl.uniformMatrix4fv(u.VP,false,VP);if(u.uPw){gl.uniform1f(u.uPw,T.wl?1:0);gl.uniform1i(u.tPw,14);gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_2D_ARRAY,T.wl||null)}const v=(n,a)=>u[n]&&gl.uniform3fv(u[n],a);v('uHor',L.hor);if(u.uFg)gl.uniform1f(u.uFg,L.fog||760);v('uSn',L.night?L.sun:L.sun.map(x=>x*1.17));if(u.uSr)gl.uniform1f(u.uSr,FB&&FB.O?1:0);if(u.uDp)gl.uniform1f(u.uDp,L.wet||(L.ice||L.lava?0:L.night?1:L.dir[1]<.45?.75:0));{const a=Sky.A[crs];if(u.uGw)gl.uniform4f(u.uGw,...a.gw,a.gk);if(u.uCs)gl.uniform3f(u.uCs,a.cs[0],a.cs[1],ringOn?45:0);if(u.uCp)gl.uniform2f(u.uCp,a.cp[0],ringOn?0:a.cp[1]);v('uMs',a.ms);if(u.tN)gl.uniform1i(u.tN,7);if(u.tK)gl.uniform1i(u.tK,6)}v('uAmb',(k=>L.night?L.amb:p===P.mesh?L.amb.map(x=>x*(L.dir[1]<.45||L.lava?1.24:1)):[L.amb[0]*.83*k,L.amb[1]*.87*k,L.amb[2]*.94*k])(L.dir[1]<.45||L.lava?1.12:1));v('uSunD',ringOn&&L.dirR&&(p===P.mesh||p===P.disc)?L.dirR:L.dir);v('uRock',L.rock);v('uW0',L.w[0]);v('uW1',L.w[1]);v('uMud',L.mudc);if(u.uNt)gl.uniform1f(u.uNt,L.night||0);v('uTop',L.top);v('uSide',L.side);v('uK0',L.kerb[0]);v('uK1',L.kerb[1]);if(u.uSs){gl.uniform4f(u.uSs,SM&&SM.on?1:0,SM?1/SM.n:0,p===P.mesh?.0006:.0011,1);if(SM)gl.uniformMatrix4fv(u.uSV,false,SM.m)}if(u.uCam)gl.uniform3f(u.uCam,cam.x,cam.y,cam.z);if(u.uTime)gl.uniform1f(u.uTime,t);if(u.uC)gl.uniform1i(u.uC,L.cls??(crs<12?crs:12));if(u.uCm){const f=(n,a)=>u[n]&&gl.uniform4f(u[n],...(a||[0,0,0,0]));f('uDt',L.dt&&[...L.dt,L.sandy?2:1]);f('uTr',L.tar&&[...L.tar,1]);f('uGp',L.gp);f('uCm',L.cm);v('uGa',L.ga||[0,0,0]);v('uGb',L.gb||[0,0,0]);v('uLa',L.la||[0,0,0]);v('uLb',L.lb||[0,0,0])}}
const unl=c=>{const l=c[0]*.3+c[1]*.59+c[2]*.11;return c.map(x=>x/l)};
function phBind(p){const u=p.u;if(!u.uPa)return;const on=PT&&PT.key.startsWith(crs+'/');gl.activeTexture(gl.TEXTURE0+12);gl.bindTexture(gl.TEXTURE_2D_ARRAY,on?PT.a:null);if(u.tPh)gl.uniform1i(u.tPh,12);if(u.tPn){gl.activeTexture(gl.TEXTURE0+13);gl.bindTexture(gl.TEXTURE_2D_ARRAY,on&&(PT.n||PT.a));gl.uniform1i(u.tPn,13)}const[d,a,b,k]=PHC[crs].map(n=>unl(PHN[n].slice(1))),L=LOOK[crs],c=L.cls??crs,q=PHM[crs]||[.55,1];
 gl.uniform4f(u.uPa,...a,on?1:0);gl.uniform4f(u.uPb,...b,q[0]);gl.uniform4f(u.uPr,...k.map(x=>1+(x-1)*.3),q[1]);gl.uniform4f(u.uPd,...d,.26)}
// [写真の色をどれだけ使うか, 地面B をどれだけまぜるか]
const PHM={0:[.12,.6],4:[.2,.7],5:[.18,.7],14:[.15,.6],15:[.2,.7],18:[.2,.7],21:[.2,.6],22:[.12,.6],23:[.15,.6],25:[.2,.8],31:[.2,.5],10:[.3,.8],11:[.3,.8]};
const bindT=(p,n,t,i)=>{if(!p.u[n])return;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(p.u[n],i)};
// 道にはりつく四角。d,u の周りに、長さ l、幅 w、向き a
function decal(d,u,w,l,a,type,par,col,seg=1,h0=0){const b=B.dec;if(b.n+seg*4>b.max)return;const c=Math.cos(a),s=Math.sin(a),A=b.a;for(let i=0;i<seg;i++)for(const[x,y]of[[-1,i/seg],[1,i/seg],[-1,(i+1)/seg],[1,(i+1)/seg]]){const X=x*w,Y=(y*2-1)*l,o=at(d+Y*c-X*s,u+X*c+Y*s,h0+.035+(type===0?.02:0)),k=b.n++*b.st;A[k]=o[0];A[k+1]=o[1];A[k+2]=o[2];A[k+3]=x;A[k+4]=type===1||type===3?y:y*2-1;A[k+5]=type;A[k+6]=par;A[k+7]=col[0];A[k+8]=col[1];A[k+9]=col[2];A[k+10]=col[3]}}
const skid=(x)=>{const b=B.dec;if(b.n+4>b.max)return;for(const[i,s]of[[0,-1],[0,1],[1,-1],[1,1]]){const q=x[i],o=at(q[0],q[1]+s*.15,.03),k=b.n++*b.st,A=b.a;A[k]=o[0];A[k+1]=o[1];A[k+2]=o[2];A[k+3]=s;A[k+4]=0;A[k+5]=3;A[k+6]=0;A[k+7]=.03;A[k+8]=.03;A[k+9]=.04;A[k+10]=q[2]}};
function quad(c,uvn,col,al=1){const b=B.spr;if(b.n+4>b.max)return;const q=uv[uvn],A=b.a;for(let i=0;i<4;i++){const k=b.n++*b.st;A[k]=c[i*3];A[k+1]=c[i*3+1];A[k+2]=c[i*3+2];A[k+3]=q[0]+(i&1?q[2]:0);A[k+4]=q[1]+(i&2?0:q[3]);A[k+5]=col[0];A[k+6]=col[1];A[k+7]=col[2];A[k+8]=al}}
const Q12=new Float32Array(12);
// 画面の方を向く絵。base が真なら足もとが地面につく
function bill(x,y,z,w,h,n,col,al,base,rot=0){let rx,rz,ux=0,uy=1,uz=0,ry=0;if(base){const l=Math.hypot(cam.R[0],cam.R[2]);rx=cam.R[0]/l;rz=cam.R[2]/l}else{const c=Math.cos(rot),s=Math.sin(rot);rx=cam.R[0]*c+cam.U[0]*s;ry=cam.R[1]*c+cam.U[1]*s;rz=cam.R[2]*c+cam.U[2]*s;ux=cam.U[0]*c-cam.R[0]*s;uy=cam.U[1]*c-cam.R[1]*s;uz=cam.U[2]*c-cam.R[2]*s}
 const y0=base?0:-h/2,y1=base?h:h/2;let i=0;for(const[a,b]of[[-w/2,y0],[w/2,y0],[-w/2,y1],[w/2,y1]]){Q12[i++]=x+rx*a+ux*b;Q12[i++]=y+ry*a+uy*b;Q12[i++]=z+rz*a+uz*b}quad(Q12,n,col,al)}
// 煙の1つぶ。age は 0〜1、gy は地面の高さ
function puff(x,y,z,r,col,al,age=.4,seed=0,rot=0,gy=-1e4){const b=B.smk;if(b.n+4>b.max||al<.01)return;const A=b.a,c=Math.cos(rot),s=Math.sin(rot),U=cam.U,V=cam.R;for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const k=b.n++*b.st;A[k]=x+(V[0]*i+U[0]*j)*r;A[k+1]=y+(V[1]*i+U[1]*j)*r;A[k+2]=z+(V[2]*i+U[2]*j)*r;A[k+3]=i*c-j*s;A[k+4]=i*s+j*c;A[k+5]=seed;A[k+6]=col[0];A[k+7]=col[1];A[k+8]=col[2];A[k+9]=al;A[k+10]=age;A[k+11]=gy}}
/* マフラーの口。車の形から、後ろの低い所にある金属の管をさがす。なければ、バンパーの下のふちに置く */
const PIPE={};
function pipe(b){if(PIPE[b])return PIPE[b];const m=XC[b];if(!m)return[.42,.30,-1.95];const[bin,mx,vo,vn]=m,p=new Int16Array(bin,vo,vn*8),t=new Uint8Array(bin,vo,vn*16),k=mx/32767;let z0=9,zb=9,n=0,x=0,y=0,z=9;for(let i=0;i<vn;i++)z0=Math.min(z0,p[i*8+2]*k);
 for(let i=0;i<vn;i++){const X=Math.abs(p[i*8]*k),Y=p[i*8+1]*k,Z=p[i*8+2]*k;if(X>.25&&X<.6&&Y>.2&&Y<.5)zb=Math.min(zb,Z);if(t[i*16+6]===3&&Y>.12&&Y<.40&&Z<z0+.16){n++;x+=X;y+=Y;z=Math.min(z,Z)}}
 return PIPE[b]=n>12&&n<4000?[x/n,y/n,z]:[.42,.31,(zb<0?zb:z0)]}
/* 車の姿勢から、車の上の点を世界の点にする。炎と粒は、これで車とぴったりいっしょに動く。車体を描く car() と同じ式 */
// 車体のしずみとかたむきを、タイヤとフェンダーのすき間(約 5cm)の中におさめる。[上下, 前後, 横]
const TGAP=.04,tanh=Math.tanh;
function sit(k,t){let s=k.sus||0,p=k.bp||0,r=k.bl||0;const z=Math.max(Math.abs(t[0][1]),Math.abs(t[1][1])),x=t[0][0],a=z*Math.abs(p)+x*Math.abs(r);if(a>1e-6){const q=.055*tanh(a/.055)/a;p*=q;r*=q}const d=z*Math.abs(p)+x*Math.abs(r)-s;if(d>0)s+=d-TGAP*tanh(d/TGAP);return[s+(k.tire==='tire_offroad'?.035:0),p,r]}
function pose(k){const[S_,B_,L_]=sit(k,XCAR[bodyOf(k.body)].t);const o=at(k.d,k.u,k.h),yw=o[3],y=yw+k.yaw,X=o[0],Y=o[1],Z=o[2],M0=MM.slice(),aw=mat(X,Y,Z,y,k.pitch,k.roll),s=S_,p=[X+aw.u[0]*s,Y+aw.u[1]*s,Z+aw.u[2]*s],ax=mat(p[0],p[1],p[2],y,k.pitch+B_,k.roll+L_);MM.set(M0);
 const w=(x,yy,z)=>[0,1,2].map(i=>p[i]+ax.r[i]*x+ax.u[i]*yy+ax.f[i]*z),sn=Math.sin(yw),cs=Math.cos(yw);
 // road: 車の上の点を、道のり d、横 u、地面からの高さ h に直す
 const road=(x,yy,z)=>{const q=w(x,yy,z),a=q[0]-X,b=q[2]-Z,d=k.d+a*sn+b*cs,u=k.u+a*cs-b*sn;return[d,u,Math.max(.02,q[1]-at(d,u,0)[1])]};return{w,road,...ax,yw,pipe:pipe(bodyOf(k.body))}}
/* 炎を描く。f: {o 口, r,u,b 向き(b は後ろ), L 長さ, R 太さ, k 強さ, dia しま, c [芯,中,外,口もと], blue 口もとの短さ, bend [横,上], seed, g 地面の高さ} */
function flames(l,t){const p=P.flm,u=p.u;gl.useProgram(p.p);gl.uniformMatrix4fv(u.VP,false,VP);gl.uniform3f(u.uCam,cam.x,cam.y,cam.z);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_3D,T.v);gl.uniform1i(u.tV,5);gl.uniform1f(u.uT,t%97);gl.bindVertexArray(B.box);
 for(const f of l){if(!seen(f.o[0],f.o[1],f.o[2],3))continue;const w=f.R*3.6;gl.uniform3fv(u.uO,f.o);gl.uniform3fv(u.uR,f.r);gl.uniform3fv(u.uU,f.u);gl.uniform3fv(u.uB,f.b);gl.uniform4f(u.uD,f.L,f.R,w+Math.abs(f.bend[0])*f.L,w+Math.abs(f.bend[1])*f.L);gl.uniform4f(u.uE,f.k,f.blue,f.dia,f.seed);gl.uniform2f(u.uBd,f.bend[0],f.bend[1]);gl.uniform1f(u.uG,f.g);gl.uniform1f(u.uMa,f.ma||4);['uC0','uC1','uC2','uC3'].forEach((n,i)=>gl.uniform3fv(u[n],f.c[i]));gl.drawArrays(gl.TRIANGLES,0,36)}
 gl.activeTexture(gl.TEXTURE0)}
/* ショップの見本に使う炎。走っているときと同じ計算で、小さな絵を1枚作る。l は炎の並び。背景は黒で、光として重ねる */
let FI=null;
function fire(l,t,w,h){if(!ok||gl.isContextLost())return null;if(!FI||!gl.isFramebuffer(FI.f)){const f=gl.createFramebuffer(),x=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,x);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0);gl.bindTexture(gl.TEXTURE_2D,null);FI={f,x}}
 const a0=aw,h0=ah,F0=FAR_;aw=w;ah=h;camera([0,12.2,-27],[0,-.42,-.95],0,3.5);aw=a0;ah=h0;gl.bindFramebuffer(gl.FRAMEBUFFER,FI.f);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);FAR_=1650;flames(l,t);FAR_=F0;const b=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindVertexArray(null);
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),I=x.createImageData(w,h);for(let y=0;y<h;y++)for(let i=0;i<w;i++){const s=((h-1-y)*w+i)*4,e=(y*w+i)*4,m=Math.max(b[s],b[s+1],b[s+2])/255||1e-3;for(let j=0;j<3;j++)I.data[e+j]=b[s+j]/m;I.data[e+3]=m*255}x.putImageData(I,0,0);return c}
/* ---------- 天気 ----------
   コースごとの重ね。k 種類、n 粒の数、b 箱の大きさ、v 速さ(横、上、奥 m/秒)、z 大きさ(m)、a こさ、e シャッターの時間、m のびる長さの上限、s ゆれ、c 色2つ、l 1 なら日ざしで明るさが変わる */
const WR=(q)=>[{k:0,n:2600*q,b:[30,14,30],v:[1.8,-9.2,-.8],z:.0095,a:.95,e:1/34,m:1.5,c:[[.86,.90,.96],[1.05,1.08,1.12]]},{k:0,n:2300*q,b:[86,30,86],v:[2.2,-9.8,-1],z:.021,a:.55,e:1/22,m:2.2,c:[[.70,.77,.86],[.86,.90,.96]]}],
 WS=(q,x,z)=>[{k:1,n:2600*q,b:[26,12,26],v:[x,-1.25,z],z:.026,a:1,e:1/90,m:.5,s:.22,c:[[.93,.95,1],[1,1,1]],l:1},{k:1,n:2400*q,b:[80,26,80],v:[x*1.2,-1.5,z*1.2],z:.052,a:.8,e:1/90,m:.8,s:.4,c:[[.90,.93,1],[1,1,1]],l:1}],
 WD=(q,c,x=11)=>[{k:0,n:1900*q,b:[34,7,34],v:[x,.15,-3],z:.006,a:.42,e:1/60,m:1.1,c:[c,c.map(v=>v*1.12)],l:1},{k:5,n:700*q,b:[44,10,44],v:[x*.8,.1,-2],z:.014,a:.45,e:1/90,m:.6,s:.3,c:[c,c],l:1}],
 WL=(k,q,z,A,B,x=1.2)=>[{k,n:420*q,b:[34,11,34],v:[x,-.95,-.5],z,a:1,e:1/200,m:.3,s:.55,c:[A,B],l:1}],
 WM=(c,q=1)=>[{k:5,n:520*q,b:[30,9,30],v:[.5,-.05,-.3],z:.0075,a:.42,e:1/80,m:.9,s:.3,c:[c,c],l:1}];
const WX={2:[...WD(.32,[.95,.70,.46],7)],3:WS(1,1.4,-.9),4:WL(2,3.6,.044,[1,.80,.86],[1,.90,.93],1.5),6:WL(3,1.8,.072,[.86,.30,.08],[.92,.62,.14]),
 9:[{k:4,n:420,b:[40,16,40],v:[1.2,1.5,-.6],z:.016,a:.95,e:1/90,m:.5,s:.6,c:[[2.2,.85,.18],[1.9,.45,.08]]},{k:5,n:800,b:[36,13,36],v:[.9,-.8,-.4],z:.017,a:.60,e:1/120,m:.4,s:.4,c:[[.34,.31,.31],[.55,.52,.51]],l:1}],
 11:[{k:6,n:150,b:[44,6,44],v:[.15,.05,.1],z:.075,a:.95,e:0,m:0,s:1.1,c:[[1.5,1.6,.45],[1.1,1.5,.4]]}],
 15:WR(.42),16:[...WD(1,[.98,.80,.54],12)],17:WD(.25,[.98,.82,.54],6),18:[...WL(3,.55,.045,[.56,.66,.24],[.80,.76,.34],.6),...WM([.94,1,.80],.6)],19:WL(3,.6,.050,[.82,.42,.12],[.90,.68,.22]),
 20:WS(.55,2.6,-1.4),23:WM([1,.95,.8]),24:WL(3,.5,.050,[.80,.56,.16],[.66,.40,.14]),28:WR(1),29:[{k:5,n:700,b:[34,12,34],v:[.8,-.5,-.4],z:.014,a:.55,e:1/120,m:.4,s:.35,c:[[.30,.27,.26],[.50,.45,.42]],l:1}],30:WD(.4,[.92,.84,.70],8)};
let WB=null,CV=[0,0,0],CP_=null;const RAINY={15:.42,28:1},WXS=v=>(RAINY[crs]||0)*(v.wx??1);
function weather(v,t){if(!P.wx||v.bare||v.ring)return;const p=P.wx,L=LOOK[crs],A=v.wx??1;
 // カメラの速さ。場面が切りかわって大きくとんだときは 0
 if(CP_){const e=t-CP_[3];if(e>.0005){const q=[cam.x-CP_[0],cam.y-CP_[1],cam.z-CP_[2]].map(x=>x/e),s=Math.hypot(...q);if(s>110||e>.25)CV=[0,0,0];else for(let i=0;i<3;i++)CV[i]+=(q[i]-CV[i])*Math.min(1,e*14)}}CP_=[cam.x,cam.y,cam.z,t];if(A<.02)return;
 if(!WB||WB.lv!==P.wx){const N=2600,a=new Float32Array(N*24),ix=new Uint16Array(N*6);let s=9;const rn=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<N;i++){const r=[rn(),rn(),rn(),rn()];[[-1,-1],[1,-1],[-1,1],[1,1]].forEach((q,j)=>a.set([...q,...r],(i*4+j)*6));ix.set([0,1,2,2,1,3].map(k=>i*4+k),i*6)}
  const vao=gl.createVertexArray(),b=gl.createBuffer(),x=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);for(const[n,k,o]of[['e',2,0],['r',4,8]]){gl.enableVertexAttribArray(p.at[n]);gl.vertexAttribPointer(p.at[n],k,gl.FLOAT,false,24,o)}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,x);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);WB={vao,lv:P.wx}}
 const g=1+.45*Math.sin(t*.37)*Math.sin(t*.131+2)+.12*Math.sin(t*1.7),q=LV>1?1:LV?.55:.28,l3=[0,1,2].map(i=>Math.min(1.25,(L.amb[i]*.85+L.sun[i]*.42))),u=p.u;common(p,t);gl.bindVertexArray(WB.vao);gl.uniform3fv(u.uR,cam.R);gl.uniform3fv(u.uU,cam.U);gl.uniform3fv(u.uCv,CV);
 for(const w of WX[crs]||(WX[crs]=WM(L.air[0]))){const n=Math.min(2600,Math.round(w.n*q));w.o=w.o||[0,0,0];const dt=clamp(t-(w.t??t),0,.1);w.t=t;const V=[w.v[0]*g,w.v[1],w.v[2]*g],k=w.l?l3:w.k===0?[0,1,2].map(i=>L.night?.62:.55+.45*L.hor[i]):[1,1,1];const C=[cam.x+cam.F[0]*w.b[0]*.36,cam.y+cam.F[1]*w.b[1]*.2+w.b[1]*.08,cam.z+cam.F[2]*w.b[2]*.36],of=[0,1,2].map(i=>{w.o[i]=(w.o[i]+V[i]*dt/w.b[i])%1;const x=w.o[i]-C[i]/w.b[i];return x-Math.floor(x)});
  gl.uniform1f(u.uK,w.k);gl.uniform3fv(u.uV,V);gl.uniform3fv(u.uBx,w.b);gl.uniform3fv(u.uCt,C);gl.uniform3fv(u.uOf,of);gl.uniform3f(u.uZ,w.s||0,w.m,0);gl.uniform4f(u.uP,w.z,w.a*A,1.1/(ah*cam.fy*.5),w.e);gl.uniform3fv(u.uCa,w.c[0].map((x,i)=>x*k[i]));gl.uniform3fv(u.uCb,w.c[1].map((x,i)=>x*k[i]));gl.drawElements(gl.TRIANGLES,n*6,gl.UNSIGNED_SHORT,0)}}
// 地面に当たった雨のしぶきと、低くただようもや
const MIST={3:[.16,[.95,.97,1]],10:[.10,[.86,.94,.90]],11:[.10,[.50,.58,.80]],14:[.13,[.95,.97,.97]],15:[.13,[.84,.88,.92]],16:[.12,[.98,.82,.58]],18:[.14,[.92,.97,.92]],20:[.12,[.70,.82,.96]],22:[.10,[.92,.95,.98]],28:[.09,[.46,.48,.62]]};
function wxGround(v,t,D){if(v.bare||v.ring)return;const A=v.wx??1,r=(RAINY[crs]||0)*A;if(r>.02&&LV){const n=Math.round((LV>1?90:36)*Math.min(1,r*1.4)),k=LOOK[crs].night?[.62,.66,.80]:[.86,.89,.93];for(let i=0;i<n;i++){const x=t*4.6+i*.377,c=Math.floor(x),f=x-c,h=j=>{const s=Math.sin((i*17.13+c*7.77+j*3.1))*43758.5453;return s-Math.floor(s)},d=D+1+h(1)**1.6*30,u=(h(2)-.5)*18,p=at(d,u,.02),s=.05+f*.13;bill(p[0],p[1]+.02+f*.05,p[2],s*2,s*1.1,'puff',k,.62*(1-f)*(1-f)*Math.min(1,r*1.6),false,0)}}
 const m=MIST[crs];if(m&&LV&&A>.05){const n=LV>1?7:4;for(let i=0;i<n;i++){const L=96,b=i*L/n+i*3.7,c=Math.floor((D-b)/L),d=D+6+(((b-D)%L)+L)%L,s=(i+c)&1?1:-1,z=d-D,a=m[0]*A*clamp((z-14)/16,0,1)*clamp((100-z)/24,0,1);if(a<.01)continue;const p=at(d,s*(9+((i*5.3+c*2.9)%9+9)%9)+Math.sin(t*.13+i*2.1)*4,1.2);puff(p[0],p[1],p[2],6.5+(i%3)*1.6,m[1],a,.35,i*1.7+c,i*2.3+t*.03)}}}
function smokes(t){const b=B.smk;if(!b.n)return;const p=P.smk;common(p,t);gl.uniform3fv(p.u.uR,cam.R);gl.uniform3fv(p.u.uU,cam.U);if(p.u.uF)gl.uniform3fv(p.u.uF,cam.F);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_3D,T.v);gl.uniform1i(p.u.tV,5);gl.activeTexture(gl.TEXTURE0);up(b);gl.drawElements(gl.TRIANGLES,b.n*1.5,gl.UNSIGNED_SHORT,0)}
const MM=new Float32Array(16);
function mat(x,y,z,yaw,pitch,roll,s=1,sx=1){const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
 // 前 = z。roll は前向きの軸、pitch は右向きの軸(正で前が上がる)、yaw は上向きの軸(正で右へ)
 const f=[sy*cp,sp,cy*cp],r0=[cy,0,-sy],u0=crossv(f,r0),r=[0,1,2].map(i=>r0[i]*cr+u0[i]*sr),u=[0,1,2].map(i=>u0[i]*cr-r0[i]*sr);for(let i=0;i<3;i++){MM[i]=r[i]*s*sx;MM[4+i]=u[i]*s;MM[8+i]=f[i]*s}MM[3]=MM[7]=MM[11]=0;MM[12]=x;MM[13]=y;MM[14]=z;MM[15]=1;return{r,u,f}}
const M0=[0,0,0,0];
const DA=new Float32Array(16),DB=new Float32Array(16),DC=new Float32Array(16);
// 前に送った値と同じ物は、送りなおさない(スマホでは、命令の数がそのまま重さになる)。MC は common() のたびに空にする
let MC={};const u1=(u,n,v)=>{if(MC[n]!==v){MC[n]=v;gl.uniform1f(u[n],v)}},u3=(u,n,v)=>{const a=MC[n];if(a&&a[0]===v[0]&&a[1]===v[1]&&a[2]===v[2]&&a[3]===v[3])return;MC[n]=[v[0],v[1],v[2],v[3]];v.length>3?gl.uniform4fv(u[n],v):gl.uniform3fv(u[n],v)};
function mesh(n,o={}){const m=M[n];if(!m)return;const u=P.mesh.u;gl.uniformMatrix4fv(u.MM,false,MM);if(!MC.t){MC.t=1;if(u.tM){const e=!ringOn&&T.m&&T.m[crs];gl.uniform1f(u.uEv,e?1:0);bindT(P.mesh,'tM',e||T.g[0],5)}if(u.tPl)bindT(P.mesh,'tPl',T.pl,6)}u1(u,'uS',m.s);u3(u,'uPaint',o.paint||PAINT[0]);u1(u,'uAl',o.al??1);u1(u,'uBr',o.br||0);u1(u,'uShade',o.sh??1);u1(u,'uMet',o.me||0);if(u.uLn)u3(u,'uLn',o.ln||LN0);u1(u,'uGl',o.gl||0);u1(u,'uDk',o.dk||0);if(u.uMu)u3(u,'uMu',o.mu||M0);u3(u,'uK',o.k||K0);if(u.uDn){const D=o.dm,m=D?Math.min(4,D.length):0;u1(u,'uDn',m);if(m){for(let i=0;i<m;i++){const q=D[i];for(let j=0;j<3;j++){DA[i*4+j]=q.p[j];DB[i*4+j]=q.d[j];DC[i*4+j]=1/q.r[j]}DA[i*4+3]=q.a;DB[i*4+3]=q.i;DC[i*4+3]=q.s}gl.uniform4fv(u['uDa[0]'],DA);gl.uniform4fv(u['uDb[0]'],DB);gl.uniform4fv(u['uDc[0]'],DC)}}gl.bindVertexArray(m.vao);if(o.gl)gl.drawElements(gl.TRIANGLES,m.g,gl.UNSIGNED_SHORT,m.n*2);else if(o.lo&&m.L.length){const l=m.L[Math.min(+o.lo,m.L.length)-1];TRI+=l[0]/3;gl.drawElements(gl.TRIANGLES,l[0],gl.UNSIGNED_SHORT,l[1])}else{TRI+=m.n/3;gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0)}}
const K0=[0,0,0];
const WH_=[1,1,1];
// 車1台。k: {d,u,h,yaw,pitch,roll,body,tire,wing,color,spin,steer,al,br}
// まだ届いていない車は、届くまでスプリンターの形で走らせる
const U_=new Map(),dropM=n=>{const m=M[n];if(!m)return;gl.deleteVertexArray(m.vao);for(const b of m.b)gl.deleteBuffer(b);delete M[n]};
function bodyOf(id){const b=id.replace('body_','');if(U_.has(b)){U_.delete(b);U_.set(b,1);return b}if(M[b])return b;if(XC[b]){putMesh(b,...XC[b]);if(XC['rim_'+b])putMesh('rim_'+b,...XC['rim_'+b]);U_.set(b,1);if(U_.size>CARMAX){const o=U_.keys().next().value;U_.delete(o);dropM(o);dropM('rim_'+o)}return b}needCar(b).catch(()=>{});return'sprinter'}
// z は大きさの倍率(一般車だけ 1 より大きい)
function car(k,ps=0){const z_=k.z||1;const o=at(k.d,k.u,k.h),y=o[3]+k.yaw,b=bodyOf(k.body),xc=XCAR[b],q={paint:k.pc?k.pc.c:k.paint||xc.c||PAINT[k.color],me:k.pc?k.pc.me:xc.m||0,ln:k.pc?k.pc.l:xc.l,al:k.al??1,br:k.br,lo:k.lo,dk:k.dk,mu:k.mu};const X=o[0],Y=o[1],Z=o[2];const aw=mat(X,Y,Z,y,k.pitch,k.roll),[dY,B_,L_]=sit(k,xc.t),X1=X+aw.u[0]*dY,Y1=Y+aw.u[1]*dY,Z1=Z+aw.u[2]*dY,P1=k.pitch+B_,R1_=k.roll+L_,ax=mat(X1,Y1,Z1,y,P1,R1_,z_);if(ps){if(M[b]?.g){q.gl=1;q.dm=k.dm;mesh(b,q)}return}q.dm=k.dm;mesh(b,q);q.dm=null;const loc=(x,yy,z)=>[0,1,2].map(i=>[X1,Y1,Z1][i]+ax.r[i]*x+ax.u[i]*yy+ax.f[i]*z),locW=(x,yy,z)=>[0,1,2].map(i=>[X,Y,Z][i]+aw.r[i]*x+aw.u[i]*yy+aw.f[i]*z);
 const w=xc.w;if(w&&k.wing){const p=loc(0,w[0],w[1]);mat(p[0],p[1],p[2],y,P1,R1_,w[2]);mesh(k.wing,k.lo&&Math.abs(k.d-D_)<(LV<2?13:34)?{...q,lo:0}:q)}
 const tr=k.tire.replace('tire','rub'),off=k.tire==='tire_offroad';for(const[i,[x,z,S=1,wd=1,rq=.63]]of xc.t.entries())for(const s of[1,-1]){const c=locW(x*s*z_,(off?.40:.38)*S*z_,z*z_),st=i===0?k.steer*.32:0;mat(0,0,0,y,k.pitch,k.roll);const r=[MM[0],MM[1],MM[2]],u=[MM[4],MM[5],MM[6]],f=[MM[8],MM[9],MM[10]],cs=Math.cos(st),sn=Math.sin(st),f1=f.map((v,j)=>v*cs+r[j]*sn),r1=r.map((v,j)=>v*cs-f[j]*sn),ca=Math.cos(k.spin*s),sa=Math.sin(k.spin*s);
   // 左側は半回転させて、ホイールの表を外に向ける
   const R1=r1.map(v=>v*s),F1=f1.map(v=>v*s),u2=u.map((v,j)=>v*ca+F1[j]*sa),f2=F1.map((v,j)=>v*ca-u[j]*sa);for(let j=0;j<3;j++){MM[j]=R1[j]*S*z_;MM[4+j]=u2[j]*S*z_;MM[8+j]=f2[j]*S*z_;MM[12+j]=c[j]}if(k.lo>2&&Math.abs(k.d-D_)>150)continue;mesh(tr,{...q,lo:k.lo||LV<2,k:[(1-rq)/.37,wd,1]});mesh('rim_'+b,q)}
 return ax}
// 車をまとめて描く。ガラスはすけて見えるので、全部の車のあとに重ねる
function carsOf(l,w=0){if(w<2)for(const k of l)car(k);if(!l.length||w===1)return;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);for(const k of l)car(k,1);gl.depthMask(true);gl.disable(gl.BLEND)}
// 台。g: {d,u,n(種類),a(向き),car(車の影の濃さ)}
function ring(g){const p=P.disc,o=at(g.d,g.u);common(p,0);gl.uniform3f(p.u.uO,o[0],o[1]+.01,o[2]);gl.uniform1i(p.u.uN,g.n);gl.uniform1f(p.u.uA,o[3]+g.a);gl.uniform1f(p.u.uCar,g.car);bindT(p,'tGr',T.g[0],1);gl.bindVertexArray(B.disc.v);gl.drawArrays(gl.TRIANGLES,0,B.disc.n)}
/* 立体だけを、背景なしで1枚の絵にする(メニューの絵を作る道具が使う)。o: {w,h,cars,meshes,ring,cam} */
function shot(o){const c=document.createElement('canvas');c.width=o.w;c.height=o.h;aw=0;size(o.w,o.h,1,1);camera(o.cam.pos,o.cam.look,0,o.cam.fov,o.cam.sh);gl.bindFramebuffer(gl.FRAMEBUFFER,FB.a);gl.viewport(0,0,aw,ah);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);if(o.ring)ring(o.ring);common(P.mesh,0);carsOf(o.cars||[]);for(const m of o.meshes||[]){const q=at(m.d,m.u);mat(q[0],q[1]+(m.h||0),q[2],q[3]+(m.yaw||0),m.pitch||0,m.roll||0,m.s||1);mesh(m.n,{paint:m.paint,k:m.k})}
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,FB.a);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,FB.b);gl.blitFramebuffer(0,0,aw,ah,0,0,aw,ah,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,FB.b);const b=new Uint8ClampedArray(aw*ah*4);gl.readPixels(0,0,aw,ah,gl.RGBA,gl.UNSIGNED_BYTE,b);gl.bindFramebuffer(gl.FRAMEBUFFER,null);const x=c.getContext('2d'),I=x.createImageData(aw,ah);for(let y=0;y<ah;y++)for(let i=0;i<aw;i++){const s=((ah-1-y)*aw+i)*4,e=(y*aw+i)*4,A=b[s+3]/255||1;for(let j=0;j<3;j++)I.data[e+j]=b[s+j]/A;I.data[e+3]=b[s+3]}x.putImageData(I,0,0);return c}
// 画面に入らないかたまりは描かない
let FAR_=1650,TRI=0,D_=0;
function seen(x,y,z,r,far=FAR_){const a=x-cam.x,b=y-cam.y,c=z-cam.z,F=cam.F,R=cam.R,f=a*F[0]+b*F[1]+c*F[2];if(f<-r||f>far+r)return false;return Math.abs(a*R[0]+b*R[1]+c*R[2])<Math.max(0,f)*(1+Math.abs(cam.sx))/cam.fx+r*1.6}
// 手前から順に描く。後ろの建物は、かくれた所を塗らないですむ
function drawN(b){if(!b.n)return;gl.bindVertexArray(b.vao);const l=[];for(const c of b.ch)if(seen(c[2],c[3],c[4],c[5],c[6]?Math.min(c[6],FAR_):FAR_))l.push([Math.hypot(c[2]-cam.x,c[4]-cam.z)-c[5],c]);l.sort((x,y)=>x[0]-y[0]);for(let i=0;i<l.length;){let[s,n]=l[i++][1];while(i<l.length&&l[i][1][0]===s+n)n+=l[i++][1][1];TRI+=n/3;gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,s*4)}}
function drawC(b,lim=1e9){if(!b.n)return;gl.bindVertexArray(b.vao);let s=-1,e=0;const n=Math.min(lim,b.ch.length),go=()=>{if(s>=0){TRI+=(e-s)/3;gl.drawElements(gl.TRIANGLES,e-s,gl.UNSIGNED_INT,s*4)}};for(let i=0;i<n;i++){const c=b.ch[i];if(!seen(c[2],c[3],c[4],c[5],c[6]?Math.min(c[6],FAR_):FAR_))continue;if(s<0||c[0]!==e){go();s=c[0]}e=c[0]+c[1]}go()}
// けむり。下から出て、ふくらみながら風に流れて消える
// コースのたいまつと、たき火。近い物から順に描き、遠い物はうすくして消す
const FCOL=[[1,.80,.46],[1,.44,.09],[.62,.11,.015],[1,.50,.12]];
function fires(t){const L=W.fire;if(!L||!L.length)return;const mx=LV>1?12:LV>0?7:4,q=[];for(const f of L){const D=Math.hypot(f[0]-cam.x,f[1]-cam.y,f[2]-cam.z);if(D<150&&seen(f[0],f[1]+1,f[2],2))q.push([D,f])}if(!q.length)return;q.sort((a,b)=>a[0]-b[0]);const cut=Math.min(150,q.length>mx?q[mx][0]:150);
 flames(q.slice(0,mx).map(([D,f])=>{const s=f[3],h=f[0]*1.7+f[2]*.9,g=.88+.08*Math.sin(t*9.1+h)+.06*Math.sin(t*15.7+h*2);return{o:[f[0],f[1]-.12*s,f[2]],r:[1,0,0],u:[0,0,1],b:[0,1,0],L:1.55*s*g,R:.17*s,k:7*g/s*Math.min(1,(cut-D)/25),dia:0,blue:60,c:FCOL,bend:[.10+.10*Math.sin(t*1.3+h),.08*Math.sin(t*1.9+h*3)],seed:(h%7+7)%7,g:-1e4,ma:3}}),t)}
function smoke(t){const sc=Sky.A[crs];for(const[x,y,z,k,s]of W.smoke){const dx=x-cam.x,dz=z-cam.z,D=Math.hypot(dx,dz);if(D>430||!seen(x,y+8,z,14))continue;const fa=clamp((430-D)/120,0,1),n=k?7:11,H=k?9:20*s;for(let i=0;i<n;i++){const a=(t*(k?.10:.075)+i/n+x*.37)%1,b=a<0?a+1:a,w=(k?.7:1.7*s)+b*(k?3.4:9*s),g=Math.min(1,b*7)*(1-b)*(1-b)*fa*(k?.34:.80);if(g<.01)continue;const q=1-b;bill(x+b*b*H*.45+Math.sin(i*2.4+x)*b*1.5,y+b*H,z+Math.cos(i*1.7+z)*b*1.5,w*1.5,w*1.5,'puff',k?[.94,.94,.95]:[.20+.95*q*q*q*q,.15+.34*q*q*q*q,.15+.08*q*q*q*q],g,false,i*1.3+t*.1)}}}
// 鳥の群れ。コースの決まった場所の上を、輪をえがいて飛ぶ
function birds(t,D){const B_=Sky.BIRD[crs];if(!B_)return;const[n,s,c0,c1,h,fl]=B_,k0=Math.floor(D/170);for(let k=k0;k<k0+4;k++){const sd=((k%31)+31)%31,d=k*170+85,u=(sd%2?-1:1)*(26+sd*7%30),o=at(d,u),ox=o[0],oy=o[1]+h+sd%4*2,oz=o[2];if(!seen(ox,oy,oz,60))continue;
 for(let i=0;i<n;i++){const R=26+sd%3*7+(i%3)*3,v=(crs===2?.16:.30)*(sd%2?1:-1),a=t*v+i*(crs===2?1.5:.17)+sd,x=ox+Math.cos(a)*R,z=oz+Math.sin(a)*R*.8,y=oy+Math.sin(t*.7+i)*1.2+(i%4)*.9,S=Math.sign(v),fx=-Math.sin(a)*S,fz=Math.cos(a)*.8*S,l=Math.hypot(fx,fz),X=fx/l,Z=fz/l,gl_=Math.sin(t*.8+i*1.9)>.35?.12:1,w=Math.sin(t*fl+i*1.3)*.62*gl_+.16,w2=w*.35-.10;
  for(const e of[1,-1]){const rx=Z*e,rz=-X*e,m=s*.62,q=s*.62,mx=x+rx*m*Math.cos(w),my=y+m*Math.sin(w),mz=z+rz*m*Math.cos(w),tx=mx+rx*q*Math.cos(w2)-X*s*.22,ty=my+q*Math.sin(w2),tz=mz+rz*q*Math.cos(w2)-Z*s*.22,b=s*.24,f=s*.20,p=s*.05;
   quad([x+X*b,y,z+Z*b,mx+X*f,my,mz+Z*f,x-X*b,y,z-Z*b,mx-X*f*.7,my,mz-Z*f*.7],'one',c0);quad([mx+X*f,my,mz+Z*f,tx+X*p,ty,tz+Z*p,mx-X*f*.7,my,mz-Z*f*.7,tx-X*p,ty,tz-Z*p],'one',c1)}
  // 体(平たい面と立てた面)、尾、くちばし。近くでも紙飛行機に見えないように
  quad([x+X*s*.46,y+.01,z+Z*s*.46,x+Z*s*.085+X*s*.1,y+s*.03,z-X*s*.085+Z*s*.1,x-Z*s*.085+X*s*.1,y+s*.03,z+X*s*.085+Z*s*.1,x-X*s*.36,y,z-Z*s*.36],'one',c0);
  if(Math.hypot(x-cam.x,z-cam.z)<90){quad([x+X*s*.46,y,z+Z*s*.46,x+X*s*.16,y+s*.075,z+Z*s*.16,x+X*s*.08,y-s*.10,z+Z*s*.08,x-X*s*.36,y+s*.01,z-Z*s*.36],'one',c0);
   quad([x-X*s*.28,y+.005,z-Z*s*.28,x-X*s*.62+Z*s*.13,y,z-Z*s*.62-X*s*.13,x-X*s*.62-Z*s*.13,y,z-Z*s*.62+X*s*.13,x-X*s*.57,y,z-Z*s*.57],'one',c1);
   quad([x+X*s*.44,y+s*.015,z+Z*s*.44,x+X*s*.56,y-s*.01,z+Z*s*.56,x+X*s*.44,y-s*.025,z+Z*s*.44,x+X*s*.56,y-s*.015,z+Z*s*.56],'one',[.62,.44,.16])}}}}
const I16=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
let HEAT=null;
/* 日の影。日の方から見た奥行きの絵(SM)を、カメラの前 SE*2 m 四方について作る。
   パソコンは毎コマ作り、車の影も入れる。スマホは景色だけで、12m 進むごとに作り直す。かるい画質では使わない */
let SM=null;
function sunMap(v){if(!LV||QL<1){if(SM)SM.on=0;if(!SM)return;return}
 const N=LV>1?2048:1024,L=LOOK[crs],S=ringOn&&L.dirR?L.dirR:L.dir;
 if(!SM||SM.n!==N){if(SM){gl.deleteTexture(SM.t);gl.deleteFramebuffer(SM.f)}const t=gl.createTexture(),f=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,N,N);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,a,b);
  gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);SM={t,f,n:N,m:new Float32Array(16),on:0,c:-1,x:1e9,z:1e9}}
 gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,SM.t);gl.activeTexture(gl.TEXTURE0);
 const E=ringOn?24:LV>1?78:70,h=Math.hypot(cam.F[0],cam.F[2])||1,k=ringOn?16:E*.74,cx=cam.x+cam.F[0]/h*k,cz=cam.z+cam.F[2]/h*k,cy=cam.y-3;
 if(LV<2&&SM.on&&SM.c===crs&&SM.w===W&&SM.r===ringOn&&!v.bare&&Math.hypot(cx-SM.x,cz-SM.z)<12)return;
 SM.x=cx;SM.z=cz;SM.c=crs;SM.w=W;SM.r=ringOn;SM.on=1;
 const X=nrm(crossv([0,1,0],S)),Y=crossv(S,X),R=190,px=2*E/N,c=[cx,cy,cz],a=Math.round(dot(X,c)/px)*px,b=Math.round(dot(Y,c)/px)*px,e=dot(S,c),m=SM.m;
 for(let i=0;i<3;i++){m[i*4]=X[i]/E;m[i*4+1]=Y[i]/E;m[i*4+2]=-S[i]/R;m[i*4+3]=0}m[12]=-a/E;m[13]=-b/E;m[14]=e/R;m[15]=1;
 const vis=(x,y,z,r)=>Math.abs(X[0]*x+X[1]*y+X[2]*z-a)<E+r&&Math.abs(Y[0]*x+Y[1]*y+Y[2]*z-b)<E+r;
 const chs=B_=>{if(!B_.n)return;gl.bindVertexArray(B_.vao);let s=-1,e=0;const go=()=>{if(s>=0)gl.drawElements(gl.TRIANGLES,e-s,gl.UNSIGNED_INT,s*4)};for(const q of B_.ch){if(!vis(q[2],q[3],q[4],q[5]))continue;if(s<0||q[0]!==e){go();s=q[0]}e=q[0]+q[1]}go()};
 gl.bindFramebuffer(gl.FRAMEBUFFER,SM.f);gl.viewport(0,0,N,N);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,3);
 let p=P.dps;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.SV,false,m);gl.uniform1f(p.u.uS,1);gl.uniformMatrix4fv(p.u.MM,false,I16);
 if(!v.bare){chs(W.prop);if(LV>1&&W.finm.n){gl.bindVertexArray(W.finm.vao);for(const q of W.fin){if(!vis(q[12],q[13],q[14],q[7])||Math.hypot(q[12]-cam.x,q[14]-cam.z)>70+(q[7]>8?q[7]:0))continue;mat(q[0],q[1],q[2],q[3],0,0,q[4]);gl.uniformMatrix4fv(p.u.MM,false,MM);gl.drawElements(gl.TRIANGLES,q[6],gl.UNSIGNED_INT,q[5]*4)}}
  for(const q of W.mesh){if(q.lap>=v.laps)continue;const o=at(q.d,q.u);if(!M[q.n]||!vis(o[0],o[1],o[2],16))continue;const M_=M[q.n];mat(o[0],o[1],o[2],o[3],q.n==='ramp'?Math.atan2(elev(q.d+7)-elev(q.d),7):0,0,1,q.sx||1);gl.uniformMatrix4fv(p.u.MM,false,MM);gl.uniform1f(p.u.uS,M_.s);gl.bindVertexArray(M_.vao);if(M_.L.length)gl.drawElements(gl.TRIANGLES,M_.L[0][0],gl.UNSIGNED_SHORT,M_.L[0][1]);else gl.drawElements(gl.TRIANGLES,M_.n,gl.UNSIGNED_SHORT,0)}}
 if(LV>1)for(const q of v.cars){if((q.al??1)<1||Math.abs(q.d-D_)>120&&!ringOn)continue;const o=at(q.d,q.u,q.h),M_=M[bodyOf(q.body)];if(!M_)continue;mat(o[0],o[1],o[2],o[3]+q.yaw,q.pitch,q.roll,q.z||1);gl.uniformMatrix4fv(p.u.MM,false,MM);gl.uniform1f(p.u.uS,M_.s);gl.bindVertexArray(M_.vao);const l=M_.L[1]||[M_.n,0];gl.drawElements(gl.TRIANGLES,l[0],gl.UNSIGNED_SHORT,l[1])}
 if(W.rail.n){p=P.dpr;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.SV,false,m);chs(W.rail)}
 if(!v.bare){p=P.dpf;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.SV,false,m);gl.uniform3fv(p.u.uD,S);bindT(p,'tA',T.a,0);chs(W.spr[0]);if(W.spr[1].n){bindT(p,'tA',T.c[crs],0);chs(W.spr[1])}if(T.pp&&W.spr[3].n){p=P.dpp;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.SV,false,m);gl.uniform3fv(p.u.uD,S);gl.uniform1f(p.u.uTm,v.t);bindT(p,'tA',T.pp,0);chs(W.spr[3])}}
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindVertexArray(null)}
// 車の細かさを切りかえる距離(m)。画質ごとに、少し細かい形、中くらい、あらい形
const LODS=[[0,6,30],[0,8,40],[24,60,150]];
/* 1コマを描く。v: {D(自分の道のり), t(秒), cam:{pos,look,roll,fov}, cars[], carts[], nuts(d,x) の判定, skids, parts, blur, flash} */
function frame(v){if(!ok||!W||gl.isContextLost())return;const t=v.t,D=v.camD,L=LOOK[crs];TRI=0;FAR_=1650;ringOn=!!v.ring;D_=v.ring?1e9:D;for(const[i,x]of[[7,T.n],[6,W.k]]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x)}gl.activeTexture(gl.TEXTURE0);camera(v.cam.pos,v.cam.look,v.cam.roll,v.cam.fov,v.cam.sh);sunMap(v);
 gl.bindFramebuffer(gl.FRAMEBUFFER,FB.a);gl.viewport(0,0,aw,ah);gl.disable(gl.CULL_FACE);gl.depthMask(true);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 // 空。道や建物を描いたあと、残った所だけに描く
 const sky=()=>{gl.depthMask(false);const p=P.sky;gl.disable(gl.BLEND);common(p,t);gl.uniform3fv(p.u.uR,cam.R);gl.uniform3fv(p.u.uU,cam.U);gl.uniform3fv(p.u.uF,cam.F);gl.uniform2f(p.u.uFxy,cam.fx,cam.fy);gl.uniform2f(p.u.uSh,cam.sx,cam.sy);gl.uniform1f(p.u.uLv,L.lava?1:0);gl.uniform1f(p.u.uPs,W.k.ph||0);bindT(p,'tM',T.m[crs],0);gl.bindVertexArray(B.full);gl.drawArrays(gl.TRIANGLES,0,3)};
 gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const sb=B.spr;sb.n=0;
 const drawS=(a,n,fg)=>{const p=P.spr;common(p,t);gl.uniform1f(p.u.uFog,fg);bindT(p,'tA',T.a,0);up(sb);gl.drawElements(gl.TRIANGLES,n*1.5,gl.UNSIGNED_SHORT,a*3)};
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);FAR_=1150;
 // 沿道の建物と、動く物
 if(!v.bare){const p=P.prop;common(p,t);gl.uniformMatrix4fv(p.u.MM,false,I16);drawN(W.prop);const FN=[.7,.6,1][LV];if(W.finm.n){gl.bindVertexArray(W.finm.vao);for(const e of W.fin){if(!seen(e[12],e[13],e[14],e[7],e[8]*FN))continue;mat(e[0],e[1],e[2],e[3],0,0,e[4]);gl.uniformMatrix4fv(p.u.MM,false,MM);const fr=e[11]&&Math.hypot(e[0]-cam.x,e[2]-cam.z)*1.5>e[11]*cam.fy?4:0;TRI+=e[6+fr]/3;gl.drawElements(gl.TRIANGLES,e[6+fr],gl.UNSIGNED_INT,e[5+fr]*4)}}gl.bindVertexArray(W.dynm.vao);for(const e of W.dyn){let x=e.x,y=e.y,z=e.z,a=e.a||0,rl=0;if(e.h===-99){y+=Math.sin(t*.9+e.ph)*.12;rl=Math.sin(t*.8+e.ph)*.05;a+=t*.01}else if(e.h===-98||e.h===-97){const d=e.d+((t*e.v)%LAP+LAP)%LAP;if(d>LAP*3+300||Math.abs(d-D)>1500)continue;const o=at(d,e.u);x=o[0];z=o[2];a=o[3]+(e.v<0?Math.PI:0);y=World.lift(d,e.u)+(e.h===-98?6.1:.25)}else if(e.spin)rl=t*e.spin+x%3;else if(e.turn)a+=t*e.turn;else{y+=Math.sin(t*.35+e.ph)*1.6;a+=t*.04}if(!seen(x,y,z,18))continue;mat(x,y,z,a,0,rl,e.k||1);gl.uniformMatrix4fv(p.u.MM,false,MM);const[q,n]=W.dm[e.n];gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,q*4)}
  if(W.dm.can){const l0=Math.floor((D-12)/LAP),[q0,n0]=W.dm.can;for(let l=Math.max(0,l0);l<=l0+1&&l<v.laps;l++)for(const q of things.nuts){const d=q.d+l*LAP,g=d-D;if(g<-2||g>(q.c?70:340)||v.got(d,q.x))continue;const o=at(d,q.x,.62+.10*Math.sin(t*3+d)+(q.c?Logic.cutY(d,crs):0));mat(o[0],o[1],o[2],o[3]+t*2.2+d*.35,0,.22,clamp(q.c?(70-g)/14:(340-g)/90,.02,1));gl.uniformMatrix4fv(p.u.MM,false,MM);gl.drawElements(gl.TRIANGLES,n0,gl.UNSIGNED_INT,q0*4)}}
  for(const e of v.gim||[]){const s=W.dm[e.n];if(!s)continue;const o=at(e.d,e.u,e.h||0);if(!seen(o[0],o[1],o[2],12))continue;mat(o[0],o[1],o[2],o[3]+(e.yaw||0),e.pitch||0,e.roll||0,e.k||1);gl.uniformMatrix4fv(p.u.MM,false,MM);gl.drawElements(gl.TRIANGLES,s[1],gl.UNSIGNED_INT,s[0]*4)}}
 // 門やジャンプ台と、車(ガラスはあと)
 common(P.mesh,t);sb.n=0;
 if(!v.bare)for(const p of W.mesh){if(p.lap>=v.laps)continue;const o=at(p.d,p.u),x=o[0],y=o[1],z=o[2],a=o[3];if(!seen(x,y,z,16))continue;mat(x,y,z,a,p.n==='ramp'?Math.atan2(elev(p.d+7)-elev(p.d),7):0,0,1,p.sx||1);mesh(p.n,{lo:LV<2||Math.hypot(x-cam.x,z-cam.z)>60,me:p.n==='ramp'?-1:0})}
 if(!v.ring)for(const k of v.cars){const g=Math.abs(k.d-D);const f=LODS[LV];k.lo=k.lod??(g>f[2]?3:g>f[1]?2:g>=f[0]?1:0)}
 if(!v.ring)carsOf(v.cars.filter(k=>(k.al??1)>=1),1);
 gl.activeTexture(gl.TEXTURE0+6);gl.bindTexture(gl.TEXTURE_2D,W.k);gl.activeTexture(gl.TEXTURE0);   // 6番は車のナンバーの絵にも使うので、空と雲の絵に戻す
 // 木、看板、観客。道より先に描いて、かくれる道を塗らないですませる。ふちは細かい点でぼかすので、並べかえなくてよい
 gl.depthMask(true);gl.disable(gl.BLEND);if(!v.bare){const p=P.fix;common(p,t);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.uniform1f(p.u.uFar,0);bindT(p,'tA',T.a,0);drawC(W.spr[0]);if(W.spr[2].n){bindT(p,'tA',T.g4[crs],0);gl.uniform1f(p.u.uFar,230);FAR_=235;drawC(W.spr[2]);FAR_=1150;gl.uniform1f(p.u.uFar,0)}if(W.spr[1].n){bindT(p,'tA',T.c[crs],0);drawC(W.spr[1])}if(T.pp&&W.spr[3].n){const e=P.ppl;common(e,t);gl.uniform1f(e.u.uTm,t);gl.uniform1f(e.u.uHq,T.pn?LV:0);bindT(e,'tA',T.pp,0);if(e.u.tM)bindT(e,'tM',T.pn||T.pp,1);FAR_=LV?520:300;drawC(W.spr[3]);FAR_=1150}gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE)}
 // 道と地面。いちばん重いので、建物のあとに描いて、かくれる所をはぶく
 FAR_=1650;roadFor(crs);common(P.road,t);phBind(P.road);bindT(P.road,'tTar',T.tar,0);bindT(P.road,'tGr',T.g[crs],1);bindT(P.road,'tRd',T.rd,2);bindT(P.road,'tLn',T.ln[crs]||(T.ln[crs]=lineTex(crs)),3);{const z=new Float32Array(16);ZONE[crs].forEach((q,i)=>z.set(q,i*4));gl.uniform4fv(P.road.u['uZ[0]'],z);const u=P.road.u;if(u['uIce[0]'])gl.uniform4fv(u['uIce[0]'],Logic.ICE.flat());const K=Logic.CUT[crs];if(u.uCut)gl.uniform4f(u.uCut,0,0,0,0);if(u.uTk)gl.uniform1f(u.uTk,(v.tick??t*30)%240)}{const K=Logic.CUT[crs];const J=K.J,i=J.findIndex(q=>q[1]*K.sd>12.5),q=J[i];gl.uniform4f(P.road.u.uCut,K.r,K.sd*K.a0,K.e,2+(12.5-K.a0)/q[0]**3*1e4)}gl.uniform1f(P.road.u.uLand,0);drawC(W.road);gl.uniform4f(P.road.u.uCut,0,0,0,0);gl.uniform1f(P.road.u.uLand,1);drawC(W.grd);{const K=Logic.CUT[crs];gl.uniform4f(P.road.u.uCut,K.r,K.w,K.n,1);gl.uniform1f(P.road.u.uTk2,K.R.n-K.n);drawC(W.cutg);gl.uniform4f(P.road.u.uCut,0,0,0,0)}FAR_=1150;common(P.rail,t);drawC(W.rail);
 sky();
 // 影、加速床、ぬかるみ、水
 const dc=B.dec;dc.n=0;if(v.ring)decal(v.ring.d+.1,v.ring.u+.25,3.5,3.5,0,0,.35,[.01,.015,.04,.62]);
 for(const s of v.dec||[])decal(...s);for(const s of v.skids)skid(s);
 for(const l of[0,1])for(const q of things.nuts){const d=q.d+(Math.floor((D-12)/LAP)+l)*LAP;if(d>D-2&&d<D+(q.c?56:120)&&!v.got(d,q.x))decal(d,q.x,1.5,1.5,0,7,0,[.30,.62,1,.42],1,q.c?Logic.cutY(d,crs)+.04:0)}
 for(const k of v.cars){if(k.d-D>260)continue;const kh=k.h-(k.bh||0),q=(1+kh*.12)*(k.z||1);decal(k.d,k.u+.16+kh*.25,1.42*q,2.65*q,k.yaw,0,.48,[.01,.015,.04,(.66-.10*Math.min(4,k.h-(k.bh||0)))*(k.al??1)],1,k.bh||0)}
 gl.enable(gl.BLEND);gl.depthMask(false);common(P.decal,t);bindT(P.decal,'tGr',T.g[crs],1);bindT(P.decal,'tA',T.a,0);bindT(P.decal,'tB',T.c[crs]||T.a,2);if(!v.bare)drawC(W.dec,W.pads[Math.max(1,Math.min(3,v.laps))-1]);up(dc);gl.drawElements(gl.TRIANGLES,dc.n*1.5,gl.UNSIGNED_SHORT,0);
 if(W.water.n){const p=P.wat;common(p,t);gl.uniform1i(p.u.uK,L.lava?2:L.ice?1:L.foam?3:0);bindT(p,'tTar',T.tar,0);drawC(W.water)}
 gl.depthMask(true);gl.disable(gl.BLEND);
 gl.enable(gl.DEPTH_TEST);common(P.mesh,t);sb.n=0;if(v.ring){ring(v.ring);common(P.mesh,t)}
 carsOf(v.cars.filter(k=>(k.al??1)>=1),v.ring?0:2);
 const gh=v.cars.filter(k=>(k.al??1)<1);if(gh.length){gl.enable(gl.BLEND);for(const k of gh){car(k);car(k,1)}}
 // 門の横断幕と、けむりや火花
 if(!v.bare)for(const p of W.mesh)if(p.ban){const d=p.d,a=at(d-.55,-12.3,8.1).slice();if(!seen(a[0],a[1],a[2],30))continue;const b=at(d-.55,12.3,8.1);quad([a[0],a[1],a[2],b[0],b[1],b[2],a[0],a[1]+2.6,a[2],b[0],b[1]+2.6,b[2]],p.ban,L.night?[.62,.64,.80]:[.95,.95,.95])}
 if(!v.bare){smoke(t);birds(t,D)}B.smk.n=0;wxGround(v,t,D);const fx=v.parts(bill,quad,at,puff)||{};gl.enable(gl.BLEND);gl.depthMask(false);smokes(t);if(!v.bare)fires(t);if(fx.fl&&fx.fl.length)flames(fx.fl,t);drawS(0,sb.n,1);weather(v,t);HEAT=null;if(fx.heat&&LV>0){const q=fx.heat,dx=q[0]-cam.x,dy=q[1]-cam.y,dz=q[2]-cam.z,w=dot([dx,dy,dz],cam.F);if(w>1)HEAT=[(dot([dx,dy,dz],cam.R)*cam.fx/w+cam.sx)*.5+.5,(dot([dx,dy,dz],cam.U)*cam.fy/w+cam.sy)*.5+.5,1.5*cam.fy/w*.5,q[3]]}
 // 仕上げ
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,FB.a);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,FB.b);gl.blitFramebuffer(0,0,aw,ah,0,0,aw,ah,gl.COLOR_BUFFER_BIT|(FB.O?gl.DEPTH_BUFFER_BIT:0),gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(B.full);
 if(FB.O){const p=P.ao,O=FB.O;gl.useProgram(p.p);bindT(p,'tD',FB.z,0);gl.uniform4f(p.u.uF,cam.fx,cam.fy,cam.sx,cam.sy);gl.uniform2f(p.u.uPx,1/aw,1/ah);gl.uniform2f(p.u.uAB,1700.4/1699.6,-2*1700*.4/1699.6);gl.bindFramebuffer(gl.FRAMEBUFFER,O.f);gl.viewport(0,0,O.w,O.h);gl.drawArrays(gl.TRIANGLES,0,3)}
 const pass=(pr,src,to,x,y,sp)=>{gl.useProgram(pr.p);bindT(pr,'tS',src,0);gl.uniform2f(pr.u.uPx,x,y);if(pr.u.uSp)gl.uniform4f(pr.u.uSp,...sp||[0,0,0,1]);gl.bindFramebuffer(gl.FRAMEBUFFER,to.f);gl.viewport(0,0,to.w,to.h);gl.drawArrays(gl.TRIANGLES,0,3)};
 {const[a,b,c]=FB.q,w=dot(L.dir,cam.F);let sp=null;if(w>.15){const x=dot(L.dir,cam.R)*cam.fx/w+cam.sx,y=dot(L.dir,cam.U)*cam.fy/w+cam.sy,k=clamp((1.5-Math.max(Math.abs(x),Math.abs(y)))/.6,0,1);if(k>0)sp=[x*.5+.5,y*.5+.5,k*(L.night?.5:1.1),aw/ah]}pass(P.brt,FB.t,a,1/aw*Math.max(1,ah/a.h/4),1/ah*Math.max(1,ah/a.h/4));pass(P.blr,a.t,b,1/b.w,0,sp);pass(P.blr,b.t,c,0,1/c.h);gl.viewport(0,0,aw,ah)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);const p=P.post,S_=Sky.A[crs];gl.useProgram(p.p);bindT(p,'tB',FB.q[2].t,1);gl.uniform3fv(p.u.uGs,S_.gs);gl.uniform3fv(p.u.uGh,S_.gh);gl.uniform1f(p.u.uSt,S_.st);gl.uniform1f(p.u.uBl,S_.bl);gl.uniform1f(p.u.uEx,(S_.ex||1.15)*(v.ex||1));gl.uniform1f(p.u.uWt,v.wet||0);if(p.u.uRn)gl.uniform1f(p.u.uRn,WXS(v));gl.uniform1f(p.u.uNq,LOOK[crs].night||0);{const q=v.car;if(q)gl.uniform4f(p.u.uCr,.5+(q[0]-195)/((VH+ST)*aw/ah),1-(q[1]+ST)/(VH+ST),Math.max(.01,q[2]*1.35/((VH+ST)*aw/ah)),Math.max(.01,q[2]*.95/(VH+ST)));else gl.uniform4f(p.u.uCr,-9,-9,.01,.01)}if(p.u.tD){gl.uniform1i(p.u.tD,3);if(FB.O){bindT(p,'tD',FB.z,3);gl.uniform4f(p.u.uF,cam.fx,cam.fy,cam.sx,cam.sy);gl.uniform2f(p.u.uAB,1700.4/1699.6,-2*1700*.4/1699.6);gl.uniform3f(p.u.uUp,cam.R[1],cam.U[1],cam.F[1]);gl.uniform3fv(p.u.uHor,L.hor)}}if(FB.O){bindT(p,'tO',FB.O.t,2);gl.uniform3f(p.u.uAo,1/FB.O.w,1/FB.O.h,.9)}else{gl.uniform1i(p.u.tO,2);gl.uniform3f(p.u.uAo,0,0,0)}bindT(p,'tS',FB.t,0);const c=v.center||[195,330];gl.uniform2f(p.u.uC0,.5+(c[0]-195)/(VH*aw/ah),1-c[1]/VH);gl.uniform1f(p.u.uB,v.blur);gl.uniform1f(p.u.uAs,aw/ah);gl.uniform1f(p.u.uFl,v.flash||0);gl.uniform1f(p.u.uTm,t%97);gl.uniform4fv(p.u.uHt,HEAT||[0,0,1,0]);if(p.u.tNz)gl.uniform1i(p.u.tNz,7);gl.bindVertexArray(B.full);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);gl.depthMask(true)}
return{signs,signArt,level(n){LV=n;if(ok&&QL!==LV)preAll()},warm,ready,fit,_t:{get uv(){return uv},uv2:i=>CP[i]&&CP[i].uv,clear(){BO.clear();WC.clear()},bo:i=>BO.get(i)},set onLost(f){onLost=f},get lv(){return LV},addCourse,needCourse,hasCourse,addCar2,needCar,XCAR,load,boot,useCourse,size,frame,shot,pose,fire,stat:()=>({tri:TRI}),get course(){return crs},at,proj,elev,PAINT,LOOK,get ok(){return ok},get err(){return err},get gl(){return gl}}})();
