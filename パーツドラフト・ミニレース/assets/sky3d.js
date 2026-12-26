'use strict';
/* レースの空。雲は、コースを読み込むときに1回だけ、光の通り方を計算して絵にしておく(走っている間は貼るだけ)。
   race3d.js が使う。ここには「どんな空か」の設定と、雲を作る計算だけを置く */
const Sky=(()=>{
/* コースごとの空気。
   b:[雲の底(km), 厚み(km), 多さ, こさ] s:[雲の大きさ, 横への伸び, うすい雲の多さ, かすみ] lit/shd:雲の日なたと日かげの色 und:下から照らす色
   gw:日の方向のかすみの色 gk:その強さ cs:[雲の影のこさ, 影の多さ(小さいほど多い)] cp:[木の高さ, 木かげのこさ] ms:[もやのこさ, 高さ, 厚み]
   gs/gh:暗い所と明るい所の色の寄せ方 st:あざやかさ bl:光のにじみ */
const A=[
 {o:[.62,.15],b:[1.25,1.5,0.46,60],s:[0.21,1,0.3,26],lit:[1,.99,.96],shd:[0.7,0.78,0.89],gw:[1,.95,.80],gk:.5,cs:[.46,.54],cp:[17,0.62],ms:[.14,-1,5],gs:[.97,1,1.05],gh:[1.03,1.01,.96],st:1.10,bl:.30},
 {b:[1.1,2.9,0.45,60],s:[0.135,1,0.5,40],lit:[1,.995,.97],shd:[0.68,0.79,0.91],gw:[1,.97,.86],gk:.45,cs:[.34,.60],cp:[13,0.34],ms:[.10,-2,4],gs:[.95,1,1.06],gh:[1.02,1.01,.98],ex:1.03,st:1.06,bl:.34},
 {b:[2,0.7,0.42,40],s:[0.22,0.55,0.7,36],lit:[1,.95,.86],shd:[0.86,0.74,0.7],gw:[1,.86,.60],gk:.6,cs:[.34,.60],cp:[5,0],ms:[.26,-2,7],gs:[1,.97,1.02],gh:[1.02,1,.95],ex:1.04,st:.98,bl:.34},
 {b:[1.0,1.6,0.72,34],s:[0.17,0.8,0.55,16],lit:[.93,.95,.98],shd:[0.62,0.68,0.76],gw:[1,.98,.95],gk:.2,cs:[.34,.54],cp:[15,0.45],ms:[.36,-1,8],gs:[.94,.99,1.07],gh:[1.02,1.01,.99],ex:.98,st:1.06,bl:.26},
 {b:[1.6,0.9,0.45,34],s:[0.2,0.8,0.6,26],lit:[1,.985,.97],shd:[0.82,0.82,0.91],gw:[1,.93,.86],gk:.5,cs:[.30,.58],cp:[17,0.62],ms:[.30,-2,7],gs:[1,.98,1.04],gh:[1.03,1,.98],st:1.08,bl:.32},
 {b:[1,4.6,0.47,64],s:[0.095,1,0.22,44],lit:[1,.995,.96],shd:[0.66,0.76,0.89],gw:[1,.96,.80],gk:.45,cs:[.46,.55],cp:[8,0],ms:[.12,-1,4],gs:[.95,1,1.04],gh:[1.04,1.01,.95],st:1.12,bl:.30},
 {b:[4,0.5,0.49,36],s:[0.36,0.8,0.55,60],lit:[1,.95,.86],shd:[0.84,0.73,0.72],gw:[1,.82,.54],gk:.7,cs:[.34,.58],cp:[18,0.62],ms:[.40,-3,10],gs:[1,.96,1.03],gh:[1.03,1,.94],st:1.0,bl:.36},
 {b:[2.4,0.75,0.48,36],s:[0.24,0.5,0.8,55],lit:[1,.70,.42],shd:[0.56,0.38,0.5],gw:[1,.72,.34],gk:.95,cs:[.24,.60],cp:[5,0],ms:[.30,-2,9],gs:[.97,.94,1.08],gh:[1.07,1,.90],st:1.12,bl:.46},
 {b:[1.4,1.2,0.41,54],s:[0.21,1,0.6,32],lit:[1,.99,.96],shd:[0.7,0.77,0.88],gw:[1,.95,.84],gk:.5,cs:[.36,.58],cp:[12,0.5],ms:[.10,-1,6],gs:[.96,1,1.05],gh:[1.03,1.01,.97],st:1.08,bl:.32},
 {b:[0.9,1.7,0.56,40],s:[0.19,0.8,0.2,20],lit:[.60,.42,.38],shd:[0.2,0.13,0.15],und:[.52,.15,.05],gw:[1,.52,.22],gk:.65,cs:[.30,.56],cp:[5,0],ms:[.42,-3,8],gs:[1.04,.95,1.0],gh:[1.07,1,.90],st:1.10,bl:.60},
 {b:[0.95,1.5,0.48,44],s:[0.2,0.9,0.5,20],lit:[1,.995,.94],shd:[0.7,0.8,0.82],gw:[1,.97,.74],gk:.55,cs:[.42,.54],cp:[23,0.66],ms:[.46,-3,9],gs:[.94,1.01,1.0],gh:[1.04,1.02,.92],ex:1.42,st:1.02,bl:.38},
 {b:[2.2,0.6,0.4,24],s:[0.2,0.6,0.5,28],lit:[.42,.50,.72],shd:[0.1,0.13,0.26],gw:[.42,.50,.74],gk:.5,cs:[.22,.58],cp:[14,0.4],ms:[.46,-2,8],gs:[.96,.98,1.06],gh:[1.02,1,.98],ex:1.3,st:1.04,bl:.62}];
/* ---------- もとになる、でこぼこの絵 ---------- */
const rnd=s=>()=>{s=Math.imul(s^s>>>15,s|1);s^=s+Math.imul(s^s>>>7,s|61);return((s^s>>>14)>>>0)/4294967296};
// くり返してもつぎ目の出ない、なめらかなでこぼこ(3次元)
function perlin(per,seed){const r=rnd(seed),n=per*per*per,g=new Float32Array(n*3);for(let i=0;i<n;i++){const z=r()*2-1,a=r()*6.2832,q=Math.sqrt(1-z*z);g[i*3]=q*Math.cos(a);g[i*3+1]=q*Math.sin(a);g[i*3+2]=z}const f=t=>t*t*t*(t*(t*6-15)+10);
 return(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=x-i,v=y-j,w=z-k,U=f(u),V=f(v),W=f(w);let s=0;for(let c=0;c<8;c++){const a=c&1,b=c>>1&1,e=c>>2,o=(((i+a)%per)+((j+b)%per)*per+((k+e)%per)*per*per)*3;s+=(g[o]*(u-a)+g[o+1]*(v-b)+g[o+2]*(w-e))*(a?U:1-U)*(b?V:1-V)*(e?W:1-W)}return s}}
// 丸いつぶの集まり。雲のもこもこになる
function cells(per,seed){const r=rnd(seed),n=per*per*per,p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=r();
 return(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let m=9;for(let c=-1;c<2;c++)for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const I=i+a,J=j+b,K=k+c,o=((I+per)%per+((J+per)%per)*per+((K+per)%per)*per*per)*3,dx=I+p[o]-x,dy=J+p[o+1]-y,dz=K+p[o+2]-z,d=dx*dx+dy*dy+dz*dz;if(d<m)m=d}return 1-Math.min(1,Math.sqrt(m))}}
let vol=null,flat=null;
// 重いので、Worker で先に作っておく(use)。間に合わなければ、ここで作る
const calc=()=>{noise();return{vol,flat}},useN=r=>{if(!vol){vol=r.vol;flat=r.flat}};
function noise(){if(vol)return;const N=64,d=new Uint8Array(N*N*N*4),p=[4,8,16].map((k,i)=>perlin(k,11+i)),w=[4,8,16,32].map((k,i)=>cells(k,31+i)),q=perlin(2,77),q2=perlin(4,78);let o=0;
 for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=(x+.5)/N,Y=(y+.5)/N,Z=(z+.5)/N,f=(g,k)=>g(X*k,Y*k,Z*k),w0=f(w[0],4),w1=f(w[1],8),w2=f(w[2],16),w3=f(w[3],32),pn=.5+.75*(f(p[0],4)+.5*f(p[1],8)+.25*f(p[2],16)),wf=w0*.62+w1*.26+w2*.12;
  d[o++]=255*Math.max(0,Math.min(1,pn*.42+wf*.72));d[o++]=255*(w1*.5+w2*.32+w3*.18);d[o++]=255*Math.max(0,Math.min(1,.5+.9*(f(q,2)+.5*f(q2,4))));d[o++]=255*Math.max(0,Math.min(1,pn))}
 vol={N,d};
 // 平らな方: 雲の影、もや、木もれ日に使う
 const M=256,e=new Uint8Array(M*M*4),a=[4,8,16,32,64].map((k,i)=>perlin(k,51+i)),b=[16,32].map((k,i)=>cells(k,61+i));o=0;for(let y=0;y<M;y++)for(let x=0;x<M;x++){const X=x/M,Y=y/M,f=(g,k,h=.37)=>g(X*k,Y*k,h),c=v=>255*Math.max(0,Math.min(1,v)),l=f(a[0],4),m=f(a[1],8),n=f(a[2],16),s=f(a[3],32),t=f(a[4],64);
  e[o++]=c(.5+.80*(l+.5*m+.25*n+.12*s));e[o++]=c(.5+.85*(m+.5*n+.3*s+.15*t));e[o++]=c(.5+.8*(s*.8+t*.8));e[o++]=c(f(b[0],16)*.65+f(b[1],32)*.45)}
 flat={M,d:e}}
/* ---------- 雲の計算 ---------- */
const FS=`in vec2 q;out vec4 o;precision highp sampler3D;uniform sampler3D tV;uniform vec4 uB,uS;uniform vec2 uO;uniform vec3 uLit,uShd,uUnd,uHor,uSunD;uniform float uNt,uAu;
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float dens(vec3 p,float h,float lo){vec3 a=p*uS.x*vec3(uS.y,1.,1.);a.xz+=uO;float cv=texture(tV,vec3(a.x*.31,.37,a.z*.31)).b*.75+texture(tV,vec3(a.x*.11,.81,a.z*.11)).b*.45-.10+.17*smoothstep(6.,16.,length(p.xz));float top=mix(.30,1.,smoothstep(.42,.80,cv));float pr=smoothstep(0.,.07,h)*(1.-smoothstep(top*.45,top,h));if(pr<=0.)return 0.;
 float b=texture(tV,a).r;float d=b*pr*(.55+.9*cv)-(1.-uB.z);if(d<=0.)return 0.;if(lo<.5){float g=texture(tV,a*3.3+vec3(.2,.5,.1)).g;d-=(1.-g)*.30;float g2=texture(tV,a*9.7).g;d-=(1.-g2)*.11;}return max(0.,d)*uB.w;}
void main(){float az=q.x*6.2831853,v=1.-q.y,el=1.5708*pow(v,1.4);vec3 r=vec3(sin(az)*cos(el),sin(el),cos(az)*cos(el));float s=r.y;const float R=500.;
 float t0=sqrt(R*R*s*s+2.*R*uB.x+uB.x*uB.x)-R*s,h1=uB.x+uB.y,t1=sqrt(R*R*s*s+2.*R*h1+h1*h1)-R*s;t1=min(t1,t0+26.);
 vec3 col=vec3(0.);float tr=1.;float big=max(.10,(t1-t0)/90.),sml=big*.2,jt=h2(gl_FragCoord.xy),dt=big,t=t0+big*jt;int em=0;float dep=0.,dw=0.;
 float mu=dot(r,uSunD);float ph=.75+.55*pow(max(0.,mu),5.)+1.2*pow(max(0.,mu),30.);vec3 L=normalize(vec3(uSunD.x,max(.22,uSunD.y),uSunD.z));
 for(int i=0;i<190;i++){if(t>t1)break;vec3 p=r*t;float H=p.y+dot(p.xz,p.xz)/(2.*R);float h=(H-uB.x)/uB.y;float d=h>0.&&h<1.?dens(p,h,0.):0.;if(d>.001&&dt>sml*1.5){t-=big*(1.-.2*jt);dt=sml;em=0;continue;}if(d<=.001){if(++em>7)dt=big;}else{em=0;{float od=0.,st=uB.y*.07;vec3 pl=p;for(int k=0;k<6;k++){pl+=L*st;float hl=(pl.y+dot(pl.xz,pl.xz)/(2.*R)-uB.x)/uB.y;if(hl>1.)break;od+=dens(pl,hl,k>2?1.:0.)*st;st*=1.55;}
   float be=max(exp(-od*.42),.42*exp(-od*.07));float pw=1.-exp(-d*1.1);float lt=clamp(be*mix(1.,pw,.30)*ph*1.22,0.,1.6);float am=.80+.20*h;vec3 c=mix(uShd*am,uLit,clamp(lt,0.,1.))+uLit*max(0.,lt-1.)*.35+uUnd*exp(-h*5.5)*(.4+.6*(1.-be));float a=1.-exp(-d*dt);col+=c*a*tr;dep+=t*a*tr;dw+=a*tr;tr*=1.-a;if(tr<.01)break;}}t+=dt;}
 float al=1.-tr;vec3 c=col/max(al,.001);float D=dw>0.?dep/dw:t0;float hz=exp(-max(0.,D-3.)/uS.w);c=mix(uHor,c,.25+.75*hz);al*=smoothstep(0.,.55,hz+.12);
 // 高い所のうすい雲
 {float ht=9.;float tc=sqrt(R*R*s*s+2.*R*ht+ht*ht)-R*s;vec2 p=(r*tc).xz*.030;vec2 wq=vec2(texture(tV,vec3(p*.6,.2)).b,texture(tV,vec3(p.yx*.6,.7)).b)-.5;p+=wq*.55;vec2 m=vec2(p.x*.9+p.y*.35,p.y*3.1-p.x*1.1);float n=texture(tV,vec3(m*.7,.15)).a*.55+texture(tV,vec3(m*1.9,.55)).a*.30+texture(tV,vec3(m*5.3,.85)).a*.15;float cv=texture(tV,vec3(p*.35,.9)).b;float a=smoothstep(.44,.86,n)*smoothstep(.36,.66,cv)*uS.z*exp(-tc/70.);a*=1.-.5*uNt;vec3 cc=mix(uLit,uHor,.22)*(.96+.25*pow(max(0.,mu),6.));float b=a*(1.-al);c=(c*al+cc*b)/max(.001,al+b);al+=b;}
 al*=smoothstep(.0,.03,el);c+=(h2(gl_FragCoord.yx+3.)-.5)/200.;vec3 au=vec3(0.);
 // オーロラ。波うつ幕を3まい重ねる
 if(uAu>0.){for(int i=0;i<3;i++){float f=float(i),b=.17+.15*f+.075*sin(az*(2.+f)+f*2.1)+.035*sin(az*(5.+f)+f*4.)+.018*sin(az*11.+f),h=el-b,w=texture(tV,vec3(q.x*4.+.02*sin(az*7.),f*.37,.3)).b,ry=texture(tV,vec3(q.x*(26.+f*9.),f*.31,.6)).b*.6+texture(tV,vec3(q.x*61.,f*.2,.1)).b*.4;
  float k=smoothstep(-.018,.02,h)*exp(-max(0.,h)*(4.6-f*.7))*smoothstep(.34,.62,w+.14*sin(az*(1.+f)+f*2.4))*(.35+1.1*smoothstep(.32,.68,ry));au+=mix(vec3(.10,.86,.48),mix(vec3(.16,.42,.80),vec3(.62,.24,.72),smoothstep(.18,.5,h)),smoothstep(.05,.26,h))*k*(.85-.16*f);}au*=uAu*(1.-al);}
 o=vec4(clamp(c,0.,1.)*al+au,al);}`;
const VS=`in vec2 p;out vec2 q;void main(){q=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
function p2(gl){noise();const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,flat.M,flat.M,0,gl.RGBA,gl.UNSIGNED_BYTE,flat.d);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);return t}
function p3(gl){noise();const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,vol.N,vol.N,vol.N,0,gl.RGBA,gl.UNSIGNED_BYTE,vol.d);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,k,gl.REPEAT);gl.bindTexture(gl.TEXTURE_3D,null);return t}
// コース i の雲を1枚の絵にする。横は1周、縦は地平線(下)から真上まで
function bake(gl,P,tri,tv,i,L){const a=A[i],w=Math.min(matchMedia('(pointer:coarse)').matches?4096:6144,gl.getParameter(gl.MAX_TEXTURE_SIZE)),h=w>>3,t=gl.createTexture(),f=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,5,gl.RGBA8,w,h);
 gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.viewport(0,0,w,h);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);const u=P.u;gl.useProgram(P.p);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindTexture(gl.TEXTURE_3D,tv);gl.uniform1i(u.tV,0);gl.uniform4fv(u.uB,a.b);gl.uniform4fv(u.uS,a.s);gl.uniform2fv(u.uO,a.o||[i*.37,i*.61+.2]);gl.uniform3fv(u.uLit,a.lit);gl.uniform3fv(u.uShd,a.shd);gl.uniform3fv(u.uUnd,a.und||[0,0,0]);gl.uniform3fv(u.uHor,L.hor);gl.uniform3fv(u.uSunD,L.dir);gl.uniform1f(u.uAu,a.au||0);gl.uniform1f(u.uNt,L.night||0);
 // 一度に全部だと重い端末が止まるので、帯に分けて描く
 gl.bindVertexArray(tri);gl.enable(gl.SCISSOR_TEST);for(let y=0;y<h;y+=64){gl.scissor(0,y,w,64);gl.drawArrays(gl.TRIANGLES,0,3);gl.flush()}gl.disable(gl.SCISSOR_TEST);gl.bindVertexArray(null);gl.bindTexture(gl.TEXTURE_3D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);
 gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
return{A,SH:[VS,FS],p2,p3,bake,calc,useN}})();

/* ---------- 足もとの草花の絵 ----------
   コースごとに、草4つと花4つをその場で描く。横4、縦2にならべる。g:[根もと,先,細い所の光] f:花の色 k:花の形 */
Sky.veg=(()=>{
const V=[
 {g:['#2E5A1C','#7DB43A','#B9DC6A'],f:['#FFFFFF','#F6C93A','#E5483C','#F6A8C4'],k:['daisy','daisy','poppy','daisy']},
 {g:['#7A7A3A','#B8B45E','#E6DC94'],f:['#F0508A','#FFFFFF','#F6A53A','#F0508A'],k:['poppy','daisy','poppy','daisy']},
 {g:['#8A5A28','#D0A050','#F0D08A'],f:['#F6C93A','#F0EAD0','#E87A3A','#F6C93A'],k:['dot','dot','poppy','dot']},
 {g:['#6E6A5A','#C9CCD0','#FFFFFF'],f:['#C8382C','#C8382C','#FFFFFF','#C8382C'],k:['berry','berry','dot','berry']},
 {g:['#356020','#86B848','#C4DC7A'],f:['#F6D63A','#F6D63A','#F4A0BC','#FFFFFF'],k:['rape','rape','daisy','daisy']},
 {g:['#3E6A1C','#9CC03E','#E0D070'],f:['#D8281E','#D8281E','#F08AB0','#F6F0F6'],k:['higan','higan','cosmos','cosmos']},
 {g:['#6E4A20','#C08A3C','#EBC878'],f:['#7A5AC0','#F2E6C8','#D8482A','#F2E6C8'],k:['rape','susuki','daisy','susuki']},
 {g:['#4A5630','#8A9A4E','#C8C27A'],f:['#F6D63A','#FFFFFF','#F6D63A','#FFFFFF'],k:['dot','dot','dot','dot']},
 null,
 {g:['#1E1618','#4A3430','#A8542A'],f:['#FF8A2A','#FF6A1A','#FFB04A','#FF8A2A'],k:['ember','ember','ember','ember']},
 {g:['#16401A','#4A9438','#9CD060'],f:['#F0602A','#E83A7A','#F6C02A','#F0602A'],k:['leaf','leaf','poppy','leaf']},
 {g:['#2E5038','#6A9468','#A8C890'],f:['#8A6AE0','#8A6AE0','#B89AF0','#FFF2B0'],k:['rape','rape','daisy','daisy']}];
const rg=s=>()=>{s=s*16807%2147483647;return s/2147483647};
Sky.V=V;return i=>{const v=V[i],c=document.createElement('canvas');c.width=1024;c.height=512;if(!v)return c;const x=c.getContext('2d'),r=rg(91+i*17);x.lineCap='round';
 for(let k=0;k<8;k++){const X=(k&3)*256,Y=(k>>2)*256;x.save();x.beginPath();x.rect(X+3,Y+3,250,253);x.clip();x.translate(X+128,Y+256);const fl=k>3,kind=fl?v.k[k-4]:'',n=fl?34:78,H=fl?135:226;
  // 葉。奥の暗い葉から、手前の明るい葉へ重ねる
  for(let j=0;j<n;j++){const q=j/n,b=(r()-.5)*(fl?96:120),le=(r()-.5)*2,h=H*(.42+.58*r())*(1-Math.abs(b)/170),tx=b+le*70*(h/H),w=(fl?5:6.5)*(.6+.6*r()),g=x.createLinearGradient(0,0,0,-h);g.addColorStop(0,v.g[0]);g.addColorStop(.62,q<.45?v.g[0]:v.g[1]);g.addColorStop(1,q<.6?v.g[1]:v.g[2]);x.fillStyle=g;x.beginPath();x.moveTo(b-w/2,4);x.quadraticCurveTo(b+le*8-w*.5,-h*.6,tx,-h);x.quadraticCurveTo(b+le*8+w*.6,-h*.55,b+w/2,4);x.fill()}
  if(kind==='leaf')for(let j=0;j<11;j++){const a=-Math.PI/2+(j/10-.5)*2.5+(r()-.5)*.2,L=110+r()*80;x.save();x.rotate(a);const g=x.createLinearGradient(0,-16,0,18);g.addColorStop(0,v.g[2]);g.addColorStop(.48,v.g[1]);g.addColorStop(.52,v.g[0]);g.addColorStop(1,v.g[1]);x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(L*.5,-24-r()*8,L,0);x.quadraticCurveTo(L*.5,24+r()*8,0,0);x.fill();x.restore()}
  if(fl){const m=kind==='rape'||kind==='susuki'?9:kind==='ember'?12:7;for(let j=0;j<m;j++){const a=(j/(m-1)-.5)*170+(r()-.5)*18,h=150+r()*80-Math.abs(a)*.35,bx=a*.35;x.strokeStyle=j%2?v.g[1]:v.g[0];x.lineWidth=3;x.beginPath();x.moveTo(bx,0);x.quadraticCurveTo(bx,-h*.6,a,-h);x.stroke();x.save();x.translate(a,-h);const C=v.f[k-4],s=13+r()*5,el=(px,py,ra,rb,ro,co)=>{x.fillStyle=co;x.beginPath();x.ellipse(px,py,ra,rb,ro,0,7);x.fill()};
   if(kind==='daisy'||kind==='cosmos'){const z=kind==='cosmos'?1.35:1;for(let i=0;i<9;i++){const t=i/9*6.283;el(Math.cos(t)*s*.62*z,Math.sin(t)*s*.52*z,s*.5*z,s*.26*z,t,i%2?C:C)}el(0,0,s*.34,s*.30,0,'#F2A81E')}
   else if(kind==='poppy'){for(let i=0;i<5;i++){const t=i/5*6.283-.3;x.globalAlpha=.95;el(Math.cos(t)*s*.55,Math.sin(t)*s*.42,s*.72,s*.60,t,C)}x.globalAlpha=1;el(0,0,s*.30,s*.26,0,'#3A2418')}
   else if(kind==='rape'){for(let i=0;i<16;i++){const q=i/16;el((r()-.5)*17*(1.1-q),-30+q*58+(r()-.5)*5,5.2,4.6,0,r()<.3?'#FFFFFF44':C);el((r()-.5)*17*(1.1-q),-30+q*58,4.4,4,0,C)}}
   else if(kind==='higan'){x.strokeStyle=C;for(let i=0;i<18;i++){const t=-Math.PI*(i/17)*1.1+.15;x.lineWidth=3.2;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(Math.cos(t)*20,Math.sin(t)*20,Math.cos(t)*26,Math.sin(t)*26-9);x.stroke()}x.lineWidth=1.4;for(let i=0;i<12;i++){const t=-Math.PI*(i/11);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(Math.cos(t)*30,Math.sin(t)*14,Math.cos(t)*34,-30-r()*8);x.stroke()}}
   else if(kind==='susuki'){const dr=a<0?-1:1;x.strokeStyle=C;x.lineWidth=2.6;for(let i=0;i<26;i++){const q=i/26,L=14+26*Math.sin(Math.PI*Math.min(1,.15+q*.9));x.beginPath();x.moveTo(dr*(-2+q*4),q*46-26);x.quadraticCurveTo(dr*L*.5,q*46-34-r()*6,dr*L,q*46-18+r()*9);x.stroke()}}
   else if(kind==='berry'){for(let i=0;i<5;i++)el((r()-.5)*22,(r()-.5)*20,5.5,5.5,0,C)}
   else if(kind==='ember'){const g=x.createRadialGradient(0,0,0,0,0,11);g.addColorStop(0,'#FFE08A');g.addColorStop(.4,C);g.addColorStop(1,'rgba(255,90,10,0)');x.fillStyle=g;x.fillRect(-11,-11,22,22)}
   else if(kind==='dot')el(0,0,6.5,6,0,C);
   x.restore()}}
  x.restore()}
 return c}})();
/* 鳥の群れ n:[1つの群れの数, 大きさ, 色, 羽の先の色, 高さ, 羽ばたきの速さ] と、けむりの色 */
Sky.BIRD=[[7,.75,[.20,.22,.27],[.14,.15,.19],17,7],[8,1.1,[.97,.97,.95],[.35,.38,.44],12,4.2],[4,1.9,[.30,.20,.15],[.18,.12,.10],34,1.6],[5,1.0,[.24,.27,.34],[.16,.18,.24],24,4],[8,.7,[.26,.24,.28],[.18,.17,.20],16,7.5],[6,1.5,[.98,.98,.97],[.90,.90,.90],13,3.2],[8,.95,[.20,.17,.18],[.13,.11,.12],20,5],[9,1.1,[.50,.38,.38],[.26,.18,.22],13,4.2],[9,.75,[.46,.49,.56],[.30,.32,.38],19,7],null,[6,1.0,[.86,.24,.16],[.16,.34,.62],17,5],null];
