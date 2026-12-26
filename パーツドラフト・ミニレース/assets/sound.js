'use strict';
/* 音。本物の録音(CC0)から切り出した assets/snd/*.mp3 を使う。届く前や、読めなかったときは、ここで計算した音で代わりをする。
   エンジン: 本物の車の録音を回転数ごとの短い繰り返しに組みなおした物。踏んでいる時と、離した時の2組。
   路面、風、タイヤ、まわりの音は、繰り返しを速さと場所で混ぜる。どの録音のどこを使ったかは、手元の 3D素材/実写素材/音 と au/*.py。
   曲は OfflineAudioContext で一度だけ書き出す */
const Snd=(()=>{
const SR=32000,TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,buf={},A=(s)=>new Float32Array(Math.round(s*SR));
/*SX*/const SX={"e_i4":{"i4:01":[0.25,1.26081],"i4:11":[1.71081,1.21756],"i4:21":[3.12838,1.2265],"i4:31":[4.55488,1.24169],"i4:00":[5.99656,1.26081],"i4:10":[7.45737,1.21756],"i4:20":[8.87494,1.2265],"i4:30":[10.30144,1.24169]},"e_b4":{"b4:01":[0.25,1.166],"b4:11":[1.616,1.21263],"b4:21":[3.02862,1.26319],"b4:31":[4.49181,1.22487],"b4:00":[5.91669,1.166],"b4:10":[7.28269,1.21263],"b4:20":[8.69531,1.26319],"b4:30":[10.1585,1.22487]},"e_i6":{"i6:01":[0.25,1.29231],"i6:11":[1.74231,1.248],"i6:21":[3.19031,1.25713],"i6:31":[4.64744,1.23638],"i6:00":[6.08381,1.29231],"i6:10":[7.57613,1.248],"i6:20":[9.02412,1.25713],"i6:30":[10.48125,1.23638]},"e_v6":{"v6:01":[0.25,1.23075],"v6:11":[1.68075,1.28],"v6:21":[3.16075,1.25169],"v6:31":[4.61244,1.24675],"v6:00":[6.05919,1.23075],"v6:10":[7.48994,1.28],"v6:20":[8.96994,1.25169],"v6:30":[10.42163,1.24675]},"e_f6":{"f6:01":[0.25,1.166],"f6:11":[1.616,1.21263],"f6:21":[3.02862,1.26319],"f6:31":[4.49181,1.22487],"f6:00":[5.91669,1.166],"f6:10":[7.28269,1.21263],"f6:20":[8.69531,1.26319],"f6:30":[10.1585,1.22487]},"e_v8":{"v8:01":[0.25,1.34269],"v8:11":[1.79269,1.28],"v8:21":[3.27269,1.24675],"v8:31":[4.71944,1.23419],"v8:00":[6.15362,1.34269],"v8:10":[7.69631,1.28],"v8:20":[9.17631,1.24675],"v8:30":[10.62306,1.23419]},"e_f8":{"f8:01":[0.25,1.20213],"f8:11":[1.65213,1.25025],"f8:21":[3.10237,1.22256],"f8:31":[4.52494,1.25156],"f8:00":[5.9765,1.20213],"f8:10":[7.37863,1.25025],"f8:20":[8.82888,1.22256],"f8:30":[10.25144,1.25156]},"e_v12":{"v12:01":[0.25,1.23075],"v12:11":[1.68075,1.28],"v12:21":[3.16075,1.25169],"v12:31":[4.61244,1.24675],"v12:00":[6.05919,1.23075],"v12:10":[7.48994,1.28],"v12:20":[8.96994,1.25169],"v12:30":[10.42163,1.24675]},"e_rot":{"rot:01":[0.25,1.31281],"rot:11":[1.76281,1.28],"rot:21":[3.24281,1.21906],"rot:31":[4.66188,1.22831],"rot:00":[6.09019,1.31281],"rot:10":[7.603,1.28],"rot:20":[9.083,1.21906],"rot:30":[10.50206,1.22831]},"e_k3":{"k3:01":[0.25,1.23075],"k3:11":[1.68075,1.28],"k3:21":[3.16075,1.25169],"k3:31":[4.61244,1.24675],"k3:00":[6.05919,1.23075],"k3:10":[7.48994,1.28],"k3:20":[8.96994,1.25169],"k3:30":[10.42163,1.24675]},"e_k2":{"k2:01":[0.25,1.34269],"k2:11":[1.79269,1.28],"k2:21":[3.27269,1.24675],"k2:31":[4.71944,1.23419],"k2:00":[6.15362,1.34269],"k2:10":[7.69631,1.28],"k2:20":[9.17631,1.24675],"k2:30":[10.62306,1.23419]},"e_a4":{"a4:01":[0.25,1.27319],"a4:11":[1.72319,1.19175],"a4:21":[3.11494,1.26106],"a4:31":[4.576,1.25394],"a4:00":[6.02994,1.27319],"a4:10":[7.50312,1.19175],"a4:20":[8.89488,1.26106],"a4:30":[10.35594,1.25394]},"e_hy":{"hy:01":[0.25,1.31869],"hy:11":[1.76869,1.23431],"hy:21":[3.203,1.2245],"hy:31":[4.6275,1.24675],"hy:00":[6.07425,1.31869],"hy:10":[7.59294,1.23431],"hy:20":[9.02725,1.2245],"hy:30":[10.45175,1.24675]},"loop":{"~road":[0.25,2.55],"~gravel":[3.0,2.55],"~snow":[5.75,2.85],"~stone":[8.8,2.155],"~sand":[11.155,2.55],"~ice":[13.905,2.85],"~wet":[16.955,1.65],"~wind":[18.805,3.6],"~squeal":[22.605,1.65],"~roar":[24.455,2.25],"~shake":[26.905,1.6],"~crowd":[28.705,4.4]},"one":{"tap":[0.15,0.09],"card":[0.29,0.13],"decide":[0.47,0.22],"boost":[0.74,1.05],"od":[1.84,1.7],"pad":[3.59,0.42],"turbo1":[4.06,0.61],"turbo2":[4.72,0.78],"turbo3":[5.55,0.94997],"splash":[6.54997,1.7],"sheet":[8.29997,1.0],"step":[9.34997,0.275],"bite":[9.67497,0.45],"ping0":[10.17497,0.12],"ping1":[10.34497,0.13],"ping2":[10.52497,0.13],"whoosh":[10.70497,0.36],"near":[11.11497,0.62],"jump":[11.78497,0.5],"trick":[12.33497,0.46],"land":[12.84497,0.42],"smash":[13.31497,1.9],"bump":[15.26497,0.46],"skid":[15.77497,0.95],"blow":[16.77497,0.42],"pop":[17.24497,0.14],"shift":[17.43497,0.1],"cheer":[17.58497,3.4]},"a_birds":{"~birds":[0.25,11.0]},"a_sea":{"~sea":[0.25,17.5]},"a_wind":{"~awind":[0.25,12.0]},"a_field":{"~field":[0.25,6.8]},"a_night":{"~night":[0.25,10.5]},"a_city":{"~city":[0.25,11.0]},"a_rain":{"~rain":[0.25,6.8]},"a_lava":{"~lava":[0.25,11.0]},"a_jungle":{"~jungle":[0.25,12.0]}};/*SX*/
/* 録音のまとまりを読む。頭の小さな音(0.02秒の所)で、端末ごとのずれを直してから切り分け、buf と eng に入れる */
const RS={},SK={};for(const f in SX)for(const k in SX[f])SK[k]=f;
const rec=f=>{if(!SX[f]||RS[f]||!X||typeof fetch!=='function')return;const st=RS[f]={t:Date.now(),d:0},u='assets/snd/'+f+'.mp3';
 fetch(typeof av==='function'?av(u):u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,n)=>{const p=X.decodeAudioData(b,y,n);if(p&&p.catch)p.catch(n)})).then(B=>{const D=B.getChannelData(0),q=B.sampleRate;let m=0,at=0;for(let i=0,e=Math.min(D.length,q*.12|0);i<e;i++){const v=Math.abs(D[i]);if(v>m){m=v;at=i}}const o=m>.15?at/q-.02:0;
  for(const k in SX[f]){const[s,l]=SX[f][k],i0=Math.max(0,Math.round((s+o)*q)),n=Math.min(D.length-i0,Math.round(l*q)),c=X.createBuffer(1,n,q);c.copyToChannel(k.includes(':')?crisp(D.slice(i0,i0+n),q):D.subarray(i0,i0+n),0);(k.includes(':')?eng:buf)[k]=c}st.d=1}).catch(()=>{st.d=2;setTimeout(()=>{if(RS[f]===st)delete RS[f]},20000)})};
// エンジンの録音は、2.5kHz より上がほとんど無く、こもって聞こえる。爆発の波の形から、金属のびりつき(倍音)と排気のざらつきを作って足す。くり返しのつなぎ目が残らないように、2周まわす
const crisp=(a,sr)=>{const n=a.length,o=new Float32Array(n),K=f=>1-Math.exp(-TAU*f/sr),h1=K(420),h2=K(2300),h3=K(2300),l1=K(9500),ev_=K(900);let e=0;for(const v of a)e+=v*v;e=Math.sqrt(e/n)||1;const g=1.5/e;let a1=0,b1=0,b2=0,c1=0,c2=0,z1=0,z2=0,en=0,s=7;const nz=new Float32Array(n);for(let i=0;i<n;i++){s=s*16807%2147483647;nz[i]=s/1073741823.5-1}
 for(let r=0;r<2;r++)for(let i=0;i<n;i++){const x=a[i]*g;a1+=(x-a1)*h1;const y=x-a1,t=Math.tanh(y*2.6+.5)-.46+.35*Math.abs(y)/(1+Math.abs(y));b1+=(t-b1)*h2;let u=t-b1;b2+=(u-b2)*h2;u-=b2;en+=(Math.max(0,x)-en)*ev_;const w=nz[i]*en*en*.30;c1+=(w-c1)*h3;let q=w-c1;c2+=(q-c2)*h3;q-=c2;z1+=(u+q-z1)*l1;z2+=(z1-z2)*l1;if(r)o[i]=a[i]+z2*e*1.35}return o};
// 使える状態か。待ちすぎたら、計算した音で始める
const rdy=f=>!f||!SX[f]||RS[f]&&(RS[f].d>0||Date.now()-RS[f].t>5000);
let X=null,out,sfx,mus,rev,revG,en=null,fy=null,cur=null,song=null,last=0;
/* ---------- 計算の道具 ---------- */
const RN=Logic.rng(77),rnd=()=>RN()*2-1;
// 双2次フィルタ。k: lp hp bp pk。loop なら2周まわして、つなぎ目をなくす
function fil(a,k,f,q=.7,g=0,loop=false){const w=TAU*Math.min(f,SR*.47)/SR,c=Math.cos(w),s=Math.sin(w)/(2*q),G=10**(g/40);let b0,b1,b2,a0=1+s,a1=-2*c,a2=1-s;
 if(k==='lp'){b1=1-c;b0=b2=b1/2}else if(k==='hp'){b1=-1-c;b0=b2=-b1/2}else if(k==='bp'){b0=s;b1=0;b2=-s}else{b0=1+s*G;b1=a1;b2=1-s*G;a0=1+s/G;a2=1-s/G}
 b0/=a0;b1/=a0;b2/=a0;a1/=a0;a2/=a0;let z1=0,z2=0;const n=a.length;if(loop)for(let i=0;i<n;i++){const x=a[i],y=b0*x+z1;z1=b1*x-a1*y+z2;z2=b2*x-a2*y}
 for(let i=0;i<n;i++){const x=a[i],y=b0*x+z1;z1=b1*x-a1*y+z2;z2=b2*x-a2*y;a[i]=y}return a}
const noise=s=>{const a=A(s);for(let i=0;i<a.length;i++)a[i]=rnd();return a};
const env=(a,f)=>{for(let i=0;i<a.length;i++)a[i]*=f(i/SR);return a};
const mix=(a,b,g=1,t=0)=>{const o=Math.round(t*SR);for(let i=0;i<b.length&&i+o<a.length;i++)a[i+o]+=b[i]*g;return a};
const ring=(a,t,ms,g=1)=>{const o=Math.round(t*SR);for(const[f,d,k]of ms){const w=TAU*f/SR,e=Math.exp(-1/(d*SR)),n=Math.min(a.length-o,d*7*SR|0);let v=k*g;for(let i=0;i<n;i++){a[o+i]+=Math.sin(w*i)*v*Math.min(1,i/12);v*=e}}return a};
const rms=(a,r)=>{let s=0,m=0;for(const v of a)s+=v*v;s=r/Math.sqrt(s/a.length||1);for(let i=0;i<a.length;i++){a[i]*=s;m=Math.max(m,Math.abs(a[i]))}if(m>.98)for(let i=0;i<a.length;i++)a[i]=Math.tanh(a[i]*1.1)/1.1;return a};
const peak=(a,p)=>{let m=0;for(const v of a)m=Math.max(m,Math.abs(v));for(let i=0;i<a.length;i++)a[i]*=p/(m||1);const n=Math.min(200,a.length);for(let i=0;i<n;i++)a[a.length-1-i]*=i/n;return a};
// 頭とおしりを混ぜて、切れ目のない繰り返しにする
const loopy=(a,s=.25)=>{const n=Math.round(s*SR),L=a.length-n,b=a.slice(0,L);for(let i=0;i<n;i++){const k=i/n;b[i]=a[i]*Math.sqrt(k)+a[L+i]*Math.sqrt(1-k)}return b};
const toB=a=>{const b=X.createBuffer(1,a.length,SR);b.copyToChannel(a,0);return b};
/* ---------- エンジン ---------- */
const ev=(n,o=0)=>Array.from({length:n},(_,i)=>i*720/n+o);
// f 燃焼の角度、w それぞれの強さ、d 排気管の長さ(m)、t 燃焼の長さ(ms)、b 体の鳴り、n ざらつき、max 回転の上限、tb ターボ、dr ひずみ
const EN={
 i4:{f:ev(4),w:[1,.90,.96,.88],d:[1.05,1.12],t:1.5,b:[[180,5],[620,6],[1500,5]],n:.30,max:8200,dr:1.7},
 b4:{f:[0,205,360,565],w:[1,.62,.95,.58],d:[1.5,2.2],t:2.1,b:[[95,7],[260,6],[700,3]],n:.28,max:7600,tb:1,dr:1.8},
 i6:{f:ev(6),w:[1,.94,.98,.92,.97,.95],d:[1.4,1.5],t:1.5,b:[[140,5],[430,6],[1150,6]],n:.24,max:8000,tb:1,dr:1.8},
 v6:{f:ev(6),w:[1,.80,.97,.82,.99,.79],d:[1.1,1.25],t:1.3,b:[[170,4],[560,6],[1700,6]],n:.26,max:8400,dr:1.7},
 f6:{f:ev(6),w:[1,.86,.93,1,.84,.94],d:[.8,.86],t:1.4,b:[[210,6],[760,7],[1350,5]],n:.42,max:7600,tb:1,dr:2},
 v8:{f:ev(8),w:[1,.55,1,.95,.55,1,.58,.52],d:[1.8,2.1],t:2.4,b:[[85,8],[190,6],[520,4]],n:.24,max:6600,dr:2.1},
 f8:{f:ev(8),w:[1,.92,.97,.93,.99,.91,.96,.94],d:[.95,1.0],t:1.1,b:[[230,4],[820,6],[2100,6]],n:.26,max:8600,tb:1,dr:1.9},
 v12:{f:ev(12),w:[1,.95,.98,.94,.99,.96,.97,.93,1,.95,.98,.94],d:[1.0,1.06],t:1,b:[[200,4],[690,6],[1800,7]],n:.22,max:8400,dr:1.7},
 rot:{f:ev(4),w:[1,.74,.95,.70],d:[1.25,1.3],t:.9,b:[[150,5],[900,8],[2300,7]],n:.36,max:9000,tb:1,dr:2.5},
 k3:{f:ev(3),w:[1,.86,.94],d:[.8,.9],t:1.6,b:[[240,6],[780,6],[1600,3]],n:.34,max:8400,dr:1.6},
 k2:{f:[0,360],w:[1,.88],d:[.6,.65],t:2,b:[[210,7],[540,6],[1300,4]],n:.44,max:6600,dr:1.7},
 a4:{f:ev(4),w:[1,.84,.92,.80],d:[.7,.8],t:2.1,b:[[160,7],[470,6],[1250,6]],n:.52,max:5800,dr:1.6},
 hy:{f:ev(4),w:[1,.95,.98,.94],d:[1.6,1.65],t:2.2,b:[[120,4],[360,3]],n:.16,max:5600,dr:1.1,mo:1}};
const CAR={wedge:'i6',sprinter:'i4',box:'b4',arrow:'f8',comet:'v12',ae86:'i4',r34:'i6',fd3s:'rot',nsx:'v6',p911:'f6',f40:'f8',countach:'v12',mustang:'v8',mini:'i4',beetle:'a4',jimny:'k3',bus:'a4',s360:'k2',fiat500:'k2',carry:'k3',wagonr:'k3',prius:'hy',roadster:'i4',s15:'i4',ek9:'i4',supra:'i6',gc8:'b4',gt40:'v8',t2000gt:'i6',mcf1:'v12',m787b:'rot',veyron:'v12'};
const TURBO={s15:1,r34:1,supra:1,veyron:1},NA={t2000gt:1,wedge:0,mcf1:1,m787b:1};
const PT=[1300,2500,4200,6600];
function burn(y,rpm,on){const T=EN[y],cyc=120/rpm*SR,N=Math.max(4,Math.round(.62*SR/cyc)),L=Math.round(N*cyc),P=L/N,x=new Float32Array(L),z=new Float32Array(L),tau=T.t*(on?1:.72)*SR/1000*(1300/rpm)**.35,at=.00022*SR*(on?1:2.2),r=Logic.rng(rpm+T.f.length*7+(on?1:0));
 for(let k=0;k<N;k++)T.f.forEach((a,c)=>{const t0=(k+a/720)*P,g=T.w[c]*(1+(r()-.5)*(on?.10:.34))*(on?1:.55),M=Math.min(L,tau*7|0),s=Math.ceil(t0);for(let i=0;i<M;i++){const u=i+s-t0,e=(1-Math.exp(-u/at))*Math.exp(-u/tau),j=(s+i)%L,q=(r()*2-1);(c&1?z:x)[j]+=g*e*(1+q*T.n*(on?.9:.6))}});
 // 排気管: 行って返る波。左右で長さをかえる
 const pipe=(a,m,g)=>{let me=0;for(const v of a)me+=v;me/=L;const D=Math.max(4,Math.round(2*m/480*SR)),ln=new Float32Array(D),o=new Float32Array(L);let p=0,lp=0;for(let pass=0;pass<2;pass++)for(let i=0;i<L;i++){lp+=(ln[p]-lp)*.52;const v=a[i]-me-g*lp;ln[p]=v;p=(p+1)%D;o[i]=v+lp*.35}return o};
 const a=pipe(x,T.d[0],.62),b=pipe(z,T.d[1],.62),o=new Float32Array(L);for(let i=0;i<L;i++)o[i]=a[i]+b[i]*.94;
 for(const[f,g]of T.b)fil(o,'pk',f,1.1,on?g:g*.6,true);fil(o,'hp',38,.7,0,true);
 // 吸気と、機械の音
 const s=new Float32Array(L);for(let i=0;i<L;i++)s[i]=r()*2-1;fil(s,'bp',on?1350:2300,.8,0,true);rms(o,.30);rms(s,.30);const od=T.f.length/2;for(let i=0;i<L;i++){const am=.55+.45*Math.cos(TAU*od*2*i/P);o[i]=o[i]+s[i]*T.n*(on?.42:.20)*am+(.012*Math.sin(TAU*Math.round(N*13.5)*i/L)+.008*Math.sin(TAU*Math.round(N*21)*i/L))}
 for(let i=0;i<L;i++)o[i]=Math.tanh(o[i]*T.dr*(on?1.25:.7));fil(o,'lp',on?6800:2600,.7,0,true);return rms(o,on?.26:.15)}
const eng={},engB=(y,i,on)=>eng[y+':'+i+(on?1:0)]||(eng[y+':'+i+(on?1:0)]=toB(burn(y,PT[i]*EN[y].max/8000,on))),NP={setTargetAtTime(){},value:0},NO={s:{playbackRate:NP},g:{gain:NP}};
/* ---------- くり返しの音 ---------- */
const grains=(a,n,fn)=>{for(let i=0;i<n;i++)fn(RN()*(a.length/SR-.1));return a};
const LOOP={
 road(){const a=fil(noise(2.25),'lp',1500,.6),b=fil(noise(2.25),'bp',210,1.1);mix(a,b,1.3);mix(a,fil(noise(2.25),'bp',3400,.7),.12);return rms(loopy(a),.2)},
 gravel(){const a=fil(noise(2.25),'bp',620,.5);env(a,t=>.6+.4*Math.sin(t*41)*Math.sin(t*17.3));grains(a,520,t=>ring(a,t,[[1100+RN()*3200,.0014+RN()*.004,.5+RN()]],.7+RN()*.9));grains(a,60,t=>ring(a,t,[[170+RN()*260,.012,1]],.7));return rms(loopy(a),.2)},
 snow(){const a=fil(noise(2.25),'lp',900,.6),b=fil(noise(2.25),'bp',2500,1.2);env(b,t=>Math.max(0,Math.sin(t*83)*Math.sin(t*29.7))**2);mix(a,b,.8);grains(a,140,t=>ring(a,t,[[420+RN()*500,.006,1]],.35));return rms(loopy(a),.18)},
 stone(){const a=fil(noise(2.25),'lp',1100,.6);for(let i=0;i<52;i++)ring(a,i*.0431+RN()*.004,[[118+RN()*40,.014,1.3],[640+RN()*300,.004,.6]],1);return rms(loopy(a),.2)},
 // 砂: 細かいつぶが、いっせいにこすれる。やわらかい
 sand(){const a=fil(noise(2.25),'bp',1500,.45);mix(a,fil(noise(2.25),'lp',420,.7),.9);env(a,t=>.78+.22*Math.sin(t*33)*Math.sin(t*12.7));grains(a,240,t=>ring(a,t,[[2600+RN()*2600,.001+RN()*.002,.35]],.6));return rms(loopy(a),.18)},
 // 深いみぞのタイヤが、かたい道をたたくうなり
 knob(){const n=2.2,a=A(n);for(let i=0;i<a.length;i++){const t=i/SR;a[i]=(Math.sin(TAU*150*t)+.55*Math.sin(TAU*300*t+.6)+.28*Math.sin(TAU*450*t))*(.7+.3*Math.sin(TAU*10*t))}mix(a,fil(noise(n),'bp',300,1.4),.8);return rms(loopy(a,.2),.15)},
 ice(){const a=fil(noise(2.25),'bp',4200,1.2);mix(a,fil(noise(2.25),'bp',1500,3),.7);mix(a,fil(noise(2.25),'lp',300,.7),.5);return rms(loopy(a),.14)},
 wet(){const a=fil(noise(2.25),'hp',1700,.6);env(a,t=>.75+.25*Math.sin(t*23.1));mix(a,fil(noise(2.25),'lp',500,.7),.7);grains(a,190,t=>{const f=700+RN()*2200;ring(a,t,[[f,.006,.6]],.6)});return rms(loopy(a),.2)},
 wind(){const a=fil(noise(3.4),'bp',480,.45);env(a,t=>.72+.28*Math.sin(t*3.7)*Math.sin(t*2.3+1));mix(a,fil(noise(3.4),'bp',1900,.8),.22);return rms(loopy(a,.4),.2)},
 // タイヤの鳴き。ゴムがくっついては、すべる、ふぞろいな震え
 squeal(){const n=2.3,a=A(n);let p=0,w=0,g=0;for(let i=0;i<a.length;i++){w+=(rnd()*.9-w)*.0025;g+=(rnd()-g)*.012;p+=TAU*(870+w*2600+g*420)/SR;a[i]=(Math.sin(p)+.55*Math.sin(2*p+.4)+.32*Math.sin(3*p)+.14*Math.sin(5.02*p))*(.62+g*2.6)}mix(a,fil(noise(n),'bp',1500,.8),.9);return rms(loopy(fil(a,'lp',5200)),.2)},
 roar(){const a=fil(noise(2.3),'lp',760,.7);mix(a,fil(noise(2.3),'bp',130,1.6),1.9);mix(a,fil(noise(2.3),'bp',2600,.6),.24);env(a,t=>.8+.2*Math.sin(t*187)*Math.sin(t*31));for(let i=0;i<a.length;i++)a[i]=Math.tanh(a[i]*2.4);return rms(loopy(a),.22)},
 shake(){const a=A(2.25);for(let i=0;i<34;i++)ring(a,i*.066+RN()*.014,[[58+RN()*22,.03,1.6],[210+RN()*120,.012,.5],[1900+RN()*1500,.004,.12]],.6+RN()*.6);return rms(loopy(a,.1),.18)},
 crowd(){const a=A(3.9);for(let v=0;v<24;v++){const f0=150+RN()*230,t0=RN()*3.4,d=.35+RN()*1.1;let p=0;const o=Math.round(t0*SR),n=Math.round(d*SR),F=[600+RN()*500,1100+RN()*900],b=A(d);for(let i=0;i<n;i++){const k=i/n;p+=f0*(1+.25*Math.sin(k*3.1))*(1+rnd()*.01)/SR;b[i]=((p%1)*2-1+rnd()*.35)*Math.sin(Math.PI*k)}const c=fil(b.slice(),'bp',F[0],3);mix(c,fil(b,'bp',F[1],4),.7);for(let i=0;i<n;i++)a[(o+i)%a.length]+=c[i]}mix(a,fil(noise(3.9),'bp',1300,.6),.35);return rms(loopy(a,.5),.16)}};
const chirp=(a,t,f0,f1,d,g)=>{let p=0;const o=Math.round(t*SR),n=Math.round(d*SR);for(let i=0;i<n;i++){const k=i/n;p+=TAU*(f0+(f1-f0)*k+Math.sin(k*40)*120)/SR;const j=(o+i)%a.length;a[j]+=Math.sin(p)*Math.sin(Math.PI*k)*g}};
const AMB={
 birds(){const a=fil(noise(7),'bp',900,.4);env(a,t=>.10+.04*Math.sin(t*1.8));for(let k=0;k<11;k++){const t=RN()*6.4,f=2600+RN()*1900,n=2+RN()*5|0;for(let i=0;i<n;i++)chirp(a,t+i*.11,f+RN()*500,f*(RN()<.5?.8:1.2),.07,.09+RN()*.10)}return rms(loopy(a,.6),.05)},
 sea(){const a=fil(noise(9),'lp',900,.5),b=fil(noise(9),'hp',1600,.5);env(a,t=>.35+.65*Math.sin(t*.72)**4);env(b,t=>.5*Math.sin(t*.72-.4)**6);mix(a,b);for(let k=0;k<3;k++){const t=1+k*2.6;for(let i=0;i<3;i++)chirp(a,t+i*.28,1500,1050,.2,.10)}return rms(loopy(a,.9),.075)},
 awind(){const a=fil(noise(8),'bp',360,.9),b=fil(noise(8),'bp',820,3);env(a,t=>.6+.4*Math.sin(t*.9)*Math.sin(t*.37+1));env(b,t=>.5*Math.max(0,Math.sin(t*.8+2)));mix(a,b);return rms(loopy(a,.9),.075)},
 field(){const a=fil(noise(7),'bp',1100,.4);env(a,()=>.10);const c=fil(noise(7),'bp',4700,5);env(c,t=>(.55+.45*Math.sin(t*TAU*21))*(.5+.5*Math.sin(t*.9)));mix(a,c,.9);return rms(loopy(a,.7),.045)},
 night(){const a=A(7);for(const[f,r,p]of[[4300,2.3,0],[3850,1.7,.5],[4750,2.9,.2]])for(let t=p;t<6.6;t+=1/r)for(let i=0;i<4;i++)chirp(a,t+i*.032,f,f,.024,.18);mix(a,fil(noise(7),'lp',500,.6),.10);return rms(loopy(a,.4),.04)},
 city(){const a=fil(noise(7),'lp',260,.6);mix(a,fil(noise(7),'bp',800,.5),.18);for(let k=0;k<2;k++)ring(a,1.5+k*3.1,[[392,.16,.10],[494,.16,.09]]);return rms(loopy(a,.7),.08)},
 // 雨。屋根や道をたたくつぶと、遠くのざわめき
 rain(){const a=fil(noise(7),'hp',2600,.5);mix(a,fil(noise(7),'bp',900,.5),.5);env(a,t=>.85+.15*Math.sin(t*.9)*Math.sin(t*2.1));grains(a,900,t=>ring(a,t,[[1200+RN()*3800,.0016+RN()*.003,.8]],.5+RN()));mix(a,fil(noise(7),'lp',240,.6),.5);return rms(loopy(a,.7),.085)},
 lava(){const a=fil(noise(7),'lp',130,.8);env(a,t=>.6+.4*Math.sin(t*1.7)*Math.sin(t*.6));for(let k=0;k<26;k++){const t=RN()*6.6;ring(a,t,[[70+RN()*70,.05,.30],[180+RN()*160,.02,.12]])}mix(a,fil(noise(7),'bp',2300,.6),.03);return rms(loopy(a,.7),.09)},
 jungle(){const a=fil(noise(7),'bp',5200,3);env(a,t=>.10*(.6+.4*Math.sin(t*TAU*13)));for(let k=0;k<9;k++){const t=RN()*6.2,f=900+RN()*2400;for(let i=0;i<3;i++)chirp(a,t+i*.16,f,f*1.35,.12,.08+RN()*.08)}return rms(loopy(a,.6),.05)}};
const AM=['birds','sea','awind','awind','birds','field','birds','sea','city','lava','jungle','night','sea','field','birds','sea','awind','field','birds','night','awind','awind','birds','birds','field','jungle','awind','birds','rain','city','awind','birds'];
const loopB=k=>buf['~'+k]||(buf['~'+k]=toB((LOOP[k]||AMB[k])()));
/* ---------- 一度だけの音 ---------- */
const METAL=[[318,.10,1],[517,.08,.8],[866,.07,.7],[1290,.05,.6],[2210,.035,.4],[3470,.025,.3]];
// ぶつかった金属のくしゃっとした音。s 大きさ
function crash(s){const a=A(.35+s*1.0),n=30+s*110|0;ring(a,0,[[46,.10+.06*s,2.2*s],[82,.07,1.8]]);mix(a,env(fil(noise(.3),'lp',1500+900*s),t=>Math.exp(-t/(.03+.05*s))),2.4);
 for(let i=0;i<n;i++){const t=(RN()**2.4)*(.12+.42*s),k=.8+RN()*.6;ring(a,t,METAL.map(([f,d,g])=>[f*k,d*(.25+.4*RN()),g*.32]),(1-t)*(.4+RN()))}
 if(s>.6)for(let i=0;i<34;i++)ring(a,.10+RN()*.75,[[3600+RN()*4200,.012+RN()*.02,.20]],1-RN()*.6);return a}
const bell=(a,t,f,g=1,d=.5)=>ring(a,t,[[f,d,.8],[f*2,d*.5,.24],[f*3.01,d*.22,.14],[f*5.4,d*.06,.12]],g);
const ONE={
 tap(){const a=A(.09);ring(a,0,[[1750,.006,.5],[2900,.003,.35],[260,.014,.6]]);return peak(a,.26)},
 card(){const a=env(fil(noise(.16),'bp',3300,.7),t=>Math.exp(-(((t-.045)/.028)**2)));ring(a,.085,[[900,.006,.5],[300,.012,.5]]);return peak(a,.34)},
 decide(){const a=A(.55);ring(a,0,[[1500,.005,.4],[190,.03,.7]]);bell(a,.01,587,.7,.13);bell(a,.085,880,.8,.2);return peak(a,.36)},
 count(){const a=A(.42);ring(a,0,[[620,.10,1],[1240,.06,.25],[1860,.03,.14],[95,.03,.6]]);return peak(a,.5)},
 go(){const a=A(1.0);ring(a,0,[[930,.26,1],[1860,.16,.28],[2790,.07,.14],[80,.07,1]]);return peak(a,.6)},
 // 点火: 息をすって、どんと押される
 boost(){const a=A(1.25);ring(a,.015,[[52,.12,2.6],[96,.06,1.4]]);mix(a,env(fil(noise(1.2),'lp',900),t=>(1-Math.exp(-t/.012))*Math.exp(-t/.26)),2.6);mix(a,env(fil(noise(1.2),'bp',2700,.6),t=>(1-Math.exp(-t/.05))*Math.exp(-t/.16)),1.0);for(let i=0;i<9;i++)ring(a,.03+RN()*.28,[[150+RN()*160,.012,1]],.6);for(let i=0;i<a.length;i++)a[i]=Math.tanh(a[i]*1.5);return peak(a,.8)},
 od(){const a=A(2.0);ring(a,.02,[[40,.24,3.2],[74,.12,2]]);mix(a,env(fil(noise(2),'lp',760),t=>(1-Math.exp(-t/.01))*Math.exp(-t/.52)),3);mix(a,env(fil(noise(2),'bp',2300,.5),t=>(1-Math.exp(-t/.06))*Math.exp(-t/.30)),1.2);for(let i=0;i<24;i++)ring(a,.03+RN()*.7,[[120+RN()*200,.016,1.2]],.7);for(let i=0;i<a.length;i++)a[i]=Math.tanh(a[i]*1.7);return peak(a,.9)},
 pad(){const a=A(.7),n=fil(noise(.7),'bp',900,.6);env(n,t=>Math.exp(-(((t-.13)/.12)**2)));mix(a,n,2);ring(a,.02,[[66,.09,1.5]]);mix(a,env(fil(noise(.7),'hp',2600),t=>.5*Math.exp(-(((t-.16)/.09)**2))));return peak(a,.55)},
 // たまった力をはなす。排気のはじける音が、段で増える
 turbo(k){const a=A(.45+.2*k);for(let i=0;i<k+1;i++){const t=i*.055+RN()*.012;ring(a,t,[[88,.03,1.6],[230,.018,1.1],[610,.008,.7]]);mix(a,env(fil(noise(.12),'lp',2600),x=>Math.exp(-x/.014)),1.6,t)}mix(a,env(fil(noise(.4+.2*k),'lp',800+150*k),t=>(1-Math.exp(-t/.02))*Math.exp(-t/(.07+.06*k))),1.5+.3*k,.02);for(let i=0;i<a.length;i++)a[i]=Math.tanh(a[i]*1.4);return peak(a,.5+.1*k)},
 turbo1:()=>ONE.turbo(1),turbo2:()=>ONE.turbo(2),turbo3:()=>ONE.turbo(3),
 splash(){const a=env(fil(noise(1.5),'lp',1700,.6),t=>(1-Math.exp(-t/.008))*Math.exp(-t/.17));mix(a,env(fil(noise(1.5),'hp',2400),t=>(1-Math.exp(-t/.05))*Math.exp(-t/.34)),.55);ring(a,0,[[70,.06,1.4]]);for(let i=0;i<70;i++){const t=.12+RN()*1.1,f=500+RN()*1700;chirp(a,t*.98,f,f*1.7,.018+RN()*.02,.10*(1.3-t))}return peak(a,.75)},
 // 水の幕へ入る
 sheet(){const a=env(fil(noise(.9),'hp',1300,.5),t=>(1-Math.exp(-t/.03))*Math.exp(-t/.22));mix(a,env(fil(noise(.9),'lp',600),t=>(1-Math.exp(-t/.01))*Math.exp(-t/.10)),1.1);for(let i=0;i<26;i++){const t=.06+RN()*.6,f=600+RN()*1600;chirp(a,t,f,f*1.5,.016,.07)}return peak(a,.5)},
 // 地面が変わる段。前とうしろのタイヤが、続けて越える
 step(){const a=A(.42);for(const[t,g]of[[0,1],[.055,.8]]){ring(a,t,[[62,.035,1.8],[118,.022,1],[330,.010,.5]],g);mix(a,env(fil(noise(.2),'lp',900),x=>Math.exp(-x/.018)),1.3*g,t)}ring(a,.07,[[900,.012,.2],[1700,.008,.15]]);return peak(a,.55)},
 // 地面をとらえた手ごたえ: 低い押しと、太くなる吸気
 bite(){const a=A(.8);let p=0;for(let i=0;i<.5*SR;i++){const t=i/SR;p+=TAU*(58+46*Math.min(1,t/.16))/SR;a[i]+=(Math.sin(p)+.4*Math.sin(2*p))*(1-Math.exp(-t/.02))*Math.exp(-t/.13)*1.3}mix(a,env(fil(noise(.8),'bp',760,.8),t=>(1-Math.exp(-t/.05))*Math.exp(-t/.15)),1.5);mix(a,env(fil(noise(.8),'bp',2100,1),t=>(1-Math.exp(-t/.08))*Math.exp(-t/.10)),.5);for(let i=0;i<a.length;i++)a[i]=Math.tanh(a[i]*1.3);return peak(a,.5)},
 // 小石が、床下に当たる
 ping(k=0){const a=A(.12),f=[1450,2100,980][k];ring(a,0,[[f,.012,.8],[f*2.3,.006,.4],[260,.016,.9]]);if(k)ring(a,.028,[[f*1.2,.008,.4]]);return peak(a,.30)},
 ping0:()=>ONE.ping(0),ping1:()=>ONE.ping(1),ping2:()=>ONE.ping(2),
 whoosh(){const n=.62,a=noise(n);let lp=0,l2=0;for(let i=0;i<a.length;i++){const t=i/SR,k=(t-.24)/.10,f=420+1700/(1+Math.exp((t-.25)*26)),c=1-Math.exp(-TAU*f/SR);lp+=(a[i]-lp)*c;l2+=(lp-l2)*c;a[i]=(lp-l2*.6)*Math.exp(-k*k*(t<.24?.8:.35))}return peak(a,.6)},
 near:()=>ONE.whoosh(),
 jump(){const a=env(fil(noise(.55),'bp',700,.6),t=>Math.exp(-(((t-.14)/.12)**2)));ring(a,.0,[[74,.05,1.4],[168,.03,.7]]);ring(a,.05,[[410,.02,.3],[930,.014,.2]]);return peak(a,.5)},
 trick(){const a=noise(.6);fil(a,'bp',1100,.7);env(a,t=>(.35+.65*Math.sin(t*TAU*4.2)**2)*Math.exp(-(((t-.24)/.18)**2)));return peak(a,.36)},
 // 着地: 底づきの重い音、ばねの音、タイヤのひと鳴き、車体のがたつき
 land(){const a=A(.75);let p=0;for(let i=0;i<.4*SR;i++){const t=i/SR;p+=TAU*(36+46*Math.exp(-t/.035))/SR;a[i]+=Math.sin(p)*Math.exp(-t/.085)*2.4}mix(a,env(fil(noise(.2),'lp',620),t=>Math.exp(-t/.026)),3);mix(a,env(fil(noise(.2),'bp',1250,2),t=>(1-Math.exp(-t/.004))*Math.exp(-t/.045)),.9,.012);ring(a,.02,[[148,.05,.8],[236,.04,.5]]);for(let i=0;i<13;i++)ring(a,.03+RN()*.25,[[900+RN()*2600,.007,.30]],1-RN()*.5);ring(a,.19,[[92,.05,.7]]);return peak(a,.85)},
 smash:()=>peak(crash(1),.95),bump(){const a=crash(.28);mix(a,env(fil(noise(.4),'bp',2100,1.1),t=>(1-Math.exp(-t/.01))*Math.exp(-t/.08)),1.1);return peak(a,.62)},
 skid(){const s=LOOP.squeal().slice(0,SR*1.0|0);return peak(env(s,t=>Math.min(1,t/.03)*Math.exp(-t/.34)),.5)},
 blow(){const a=noise(.42);let l=0;for(let i=0;i<a.length;i++){const t=i/SR,c=1-Math.exp(-TAU*(1300+3600*Math.exp(-t/.07))/SR);l+=(a[i]-l)*c;a[i]=(a[i]-l)*.5+l*.5;a[i]*=(1-Math.exp(-t/.006))*Math.exp(-t/.095)*(.8+.2*Math.sin(t*TAU*31))}fil(a,'hp',900);return peak(a,.30)},
 pop(){const a=A(.16);ring(a,0,[[105,.018,1.3],[260,.012,1],[720,.005,.6]]);mix(a,env(fil(noise(.1),'lp',2800),t=>Math.exp(-t/.010)),1.6);return peak(a,.5)},
 shift(){const a=A(.1);ring(a,0,[[190,.012,1],[1400,.004,.4],[3100,.003,.2]]);return peak(a,.22)},
 nut(){const a=A(.4);ring(a,0,[[2093,.07,1],[3370,.055,.6],[5240,.035,.45],[7600,.02,.3]]);ring(a,.032,[[2093*1.26,.05,.5],[4310,.03,.25]]);return peak(a,.26)},
 full(){const a=A(.8);mix(a,env(fil(noise(.3),'hp',3200),t=>(1-Math.exp(-t/.02))*Math.exp(-t/.06)),.5);bell(a,.04,659,.7,.16);bell(a,.12,988,.8,.26);return peak(a,.36)},
 pass(){const a=A(.7);bell(a,0,659,.8,.12);bell(a,.075,880,1,.22);return peak(a,.36)},
 perfect(){const a=A(1.2);bell(a,0,784,.8,.2);bell(a,.06,988,.8,.24);bell(a,.12,1319,.9,.36);ring(a,0,[[130,.05,.6]]);return peak(a,.42)},
 goal(){const a=A(2.4);[[0,392],[.13,523],[.26,659],[.39,784]].forEach(([t,f])=>{bell(a,t,f,.8,.35);bell(a,t,f/2,.5,.4)});[523,659,784,1047].forEach(f=>bell(a,.62,f,.7,.7));ring(a,.62,[[65,.14,1.6]]);return peak(a,.55)},
 // 1位でゴール。goal より長く、上がりきって終わる。fin は、ほかの順位の短い合図
 win(){const a=A(3.2);[[0,523],[.12,523],[.24,523],[.36,659],[.60,587],[.74,784]].forEach(([t,f])=>{bell(a,t,f,.8,.30);bell(a,t,f/2,.55,.36);bell(a,t,f*1.5,.25,.2)});[523,659,784,1047,1319].forEach((f,i)=>bell(a,1.0+i*.018,f,.66,.95));bell(a,1.0,131,.9,.9);ring(a,.36,[[70,.10,1.1]]);ring(a,1.0,[[62,.18,2]]);mix(a,env(fil(noise(1.4),'hp',5200),t=>(1-Math.exp(-t/.004))*Math.exp(-t/.30)),.45,1.0);return peak(a,.58)},
 fin(){const a=A(1.5);bell(a,0,392,.8,.28);bell(a,.15,523,.9,.55);bell(a,.15,330,.5,.5);ring(a,.15,[[65,.10,1]]);return peak(a,.46)},
 cheer(){const c=LOOP.crowd();const a=c.slice(0,3.3*SR|0);return peak(env(a,t=>Math.min(1,t/.35)*Math.min(1,Math.max(0,3.3-t)/1.8)),.5)}};
const oneB=n=>buf[n]||(buf[n]=toB(ONE[n]()));
/* ---------- 曲 ---------- */
const hz=m=>440*2**((m-69)/12);
/* bpm 速さ、ch 4小節の和音(根音と種類)、ld ふし([16分の位置, 音, 長さ])、dr 太鼓の型 */
const SONG={
 home:{bpm:96,bars:8,ch:[[45,'m9'],[50,'9'],[43,'M9'],[48,'M9'],[41,'M9'],[43,'9'],[45,'m9'],[45,'m9']],k:'x..x..x.x..x..x.',s:'....x.......x...',h:'x.xxx.xxx.xxx.xx',soft:1,ld:[[0,76,3],[4,79,2],[7,81,5],[14,79,2],[16,74,6],[24,76,2],[27,72,5],[36,71,3],[40,74,2],[43,79,5],[52,76,8],[64,77,3],[68,76,2],[71,72,5],[80,74,3],[84,77,2],[87,81,5],[96,79,3],[100,76,2],[103,72,9]]},
 a:{bpm:152,bars:16,ch:[[40,'5'],[40,'5'],[43,'5'],[45,'5'],[40,'5'],[40,'5'],[48,'5'],[47,'5']],k:'x..x..x.x..x.xx.',s:'....x.......x..x',h:'x.x.x.x.x.x.x.x.',ld:[[0,76,4],[4,79,2],[6,81,6],[14,83,2],[16,81,3],[19,79,3],[22,76,8],[32,79,4],[36,81,2],[38,83,6],[46,86,2],[48,83,3],[51,81,3],[54,79,8],[64,88,6],[70,86,4],[74,83,6],[80,81,3],[83,83,3],[86,79,8],[96,79,4],[100,83,4],[104,84,6],[112,83,3],[115,78,3],[118,75,9]]},
 b:{bpm:138,bars:16,ch:[[38,'m'],[38,'m'],[46,'M'],[48,'M'],[38,'m'],[41,'M'],[43,'m'],[45,'M']],k:'x.....x...x..x..',s:'....x..x.x..x...',h:'xxx.xxx.xxx.xxxx',ld:[[0,74,3],[3,77,3],[6,81,6],[14,79,2],[16,77,3],[19,76,3],[22,74,8],[32,74,3],[35,77,3],[38,82,6],[46,81,2],[48,79,6],[54,76,8],[64,81,6],[72,86,6],[80,84,3],[83,81,3],[86,77,8],[96,79,3],[99,82,3],[102,86,6],[112,85,6],[118,81,9]]},
 c:{bpm:160,bars:16,ch:[[45,'m'],[41,'M'],[48,'M'],[43,'M'],[45,'m'],[41,'M'],[43,'M'],[40,'M']],k:'x...x...x...x...',s:'....x.......x...',h:'..x...x...x...x.',ld:[[0,81,6],[6,79,2],[8,76,6],[16,77,6],[22,76,2],[24,72,6],[32,79,6],[38,77,2],[40,76,6],[48,74,4],[52,76,4],[56,79,6],[64,84,6],[70,83,2],[72,81,6],[80,84,4],[84,81,4],[88,77,6],[96,83,6],[102,81,2],[104,79,6],[112,80,4],[116,83,4],[120,88,8]]},
 // d 夜の街と星空、e 和の景色(五音の節)、f 明るい海と里
 d:{bpm:128,bars:16,ch:[[42,'m'],[38,'M'],[45,'M'],[40,'M'],[42,'m'],[38,'M'],[45,'M'],[40,'M']],k:'x..x..x...x.x...',s:'....x.......x...',h:'x.xxx.xxx.xxx.xx',ld:[[0,78,6],[6,76,2],[8,73,8],[16,74,6],[22,76,2],[24,78,8],[32,81,6],[38,80,2],[40,76,8],[48,80,4],[52,78,4],[56,76,8],[64,85,6],[70,83,2],[72,81,8],[80,81,4],[84,78,4],[88,86,8],[96,85,6],[102,83,2],[104,81,8],[112,80,4],[116,83,4],[120,80,8]]},
 e:{bpm:144,bars:16,ch:[[38,'5'],[38,'5'],[41,'M'],[48,'M'],[38,'5'],[43,'m'],[45,'5'],[45,'5']],k:'x..x....x.x.....',s:'....x.......x.xx',h:'x.x.x.x.x.x.x.x.',ld:[[0,86,3],[3,84,3],[6,81,6],[14,79,2],[16,81,4],[20,79,2],[22,77,2],[24,74,8],[32,77,3],[35,79,3],[38,81,6],[46,84,2],[48,79,4],[52,84,4],[56,79,8],[64,86,6],[70,89,2],[72,86,4],[76,84,4],[80,86,4],[84,82,4],[88,79,8],[96,81,3],[99,84,3],[102,81,6],[110,79,2],[112,76,4],[116,79,4],[120,81,8]]},
 f:{bpm:148,bars:16,ch:[[43,'M'],[38,'M'],[40,'m'],[48,'M'],[43,'M'],[38,'M'],[48,'M'],[38,'M']],k:'x...x..xx...x.x.',s:'....x.......x...',h:'x.x.x.x.x.x.x.xx',ld:[[0,83,4],[4,81,2],[6,79,6],[14,81,2],[16,81,6],[22,78,2],[24,74,8],[32,76,4],[36,79,4],[40,83,8],[48,84,4],[52,83,2],[54,79,2],[56,76,8],[64,86,6],[70,83,2],[72,79,6],[78,81,2],[80,81,4],[84,86,4],[88,78,8],[96,79,4],[100,84,4],[104,88,6],[110,86,2],[112,86,6],[118,84,2],[120,81,8]]}};
const CHD={5:[0,7,12],m:[0,7,12,15],M:[0,7,12,16],m9:[0,10,15,19,22],9:[0,10,16,21,26],M9:[0,11,16,19,23]};
const RACE='afbcefebcbadfaecbaeedcfbacafdbaf'.split(''),songs={};
async function render(k){const S=SONG[k],st=60/S.bpm/4,L=S.bars*16*st,TL=2,O=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!O)return null;const o=new O(2,Math.ceil((L+TL)*SR),SR),G=(v,d)=>{const g=o.createGain();g.gain.value=v;g.connect(d);return g},F=(t,f,q,d)=>{const b=o.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;b.connect(d);return b},pan=(v,d)=>{if(!o.createStereoPanner)return d;const p=o.createStereoPanner();p.pan.value=v;p.connect(d);return p};
 const M=G(1,o.destination),drum=G(S.soft?.55:.8,M),pump=G(1,M),dl=o.createDelay(1),fb=o.createGain();dl.delayTime.value=st*3;fb.gain.value=.32;dl.connect(fb).connect(dl);dl.connect(G(.28,M));
 const nb=o.createBuffer(1,SR,SR);nb.copyToChannel(noise(1),0);const ns=(t,d,g,type,f,to)=>{const s=o.createBufferSource(),v=o.createGain();s.buffer=nb;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(F(type,f,.8,v));v.connect(to);s.start(t,RN()*.4,d+.02)};
 const osc=(ty,f,t,d,g,to,a=.006,det=0)=>{const s=o.createOscillator(),v=o.createGain();s.type=ty;s.frequency.value=f;s.detune.value=det;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+a);v.gain.setValueAtTime(g,t+Math.max(a,d*.6));v.gain.linearRampToValueAtTime(0,t+d);s.connect(v).connect(to);s.start(t);s.stop(t+d+.02);return s};
 const kick=t=>{const s=o.createOscillator(),v=o.createGain();s.frequency.setValueAtTime(155,t);s.frequency.exponentialRampToValueAtTime(46,t+.09);v.gain.setValueAtTime(.95,t);v.gain.exponentialRampToValueAtTime(.001,t+.30);s.connect(v).connect(drum);s.start(t);s.stop(t+.32);ns(t,.018,.35,'highpass',2500,drum);pump.gain.setValueAtTime(S.soft?.8:.55,t);pump.gain.linearRampToValueAtTime(1,t+st*2.6)};
 const snare=t=>{ns(t,.17,.55,'bandpass',2100,drum);ns(t,.11,.30,'highpass',4200,drum);osc('triangle',196,t,.10,.42,drum,.001)};
 // ギターの音: のこぎり波をひずませ、箱の鳴りを通す
 const cab=F('lowpass',4300,.8,pump),mid=o.createBiquadFilter();mid.type='peaking';mid.frequency.value=900;mid.gain.value=5;mid.connect(cab);const ws=o.createWaveShaper(),cv=new Float32Array(1024);for(let i=0;i<1024;i++)cv[i]=Math.tanh((i/512-1)*7);ws.curve=cv;const wg=G(.20,mid);ws.connect(wg);const gt=G(.5,ws);
 const bs=F('lowpass',S.soft?420:900,2,pump),ldF=F('lowpass',S.soft?2600:4200,.9,pump),ld=G(1,ldF);ld.connect(dl);
 for(let b=0;b<S.bars;b++){const c=S.ch[b%S.ch.length],n=CHD[c[1]],t0=b*16*st,full=S.soft||b>=(S.bars>8?2:0),fill=b%8===7;
  for(let i=0;i<16;i++){const t=t0+i*st+(S.soft&&i&1?st*.22:0);if(S.k[i]==='x'&&(full||i%8===0))kick(t);if(S.s[i]==='x'&&full||fill&&i>11)snare(t);if(S.h[i]==='x')ns(t,i%4===2?.09:.035,(i%4===2?.20:.12)*(S.soft?.7:1),'highpass',7600,drum)}
  if(!b||b%8===0)ns(t0,1.3,.30,'highpass',5200,drum);
  for(let i=0;i<16;i+=S.soft?1:2){if(S.soft&&S.k[i]!=='x')continue;const r=c[0]-12+(c[0]<43?12:0)+(!S.soft&&i%8===6?12:0),t=t0+i*st;osc('sawtooth',hz(r),t,st*(S.soft?2.4:1.7),.30,bs);osc('sine',hz(r),t,st*(S.soft?2.4:1.7),.34,pump)}
  if(S.soft){for(const i of[0,6,10])n.slice(1).forEach((q,j)=>{osc('triangle',hz(c[0]+12+q),t0+i*st+j*.008,st*(i?2:5),.085,pan(j%2?.4:-.4,pump),.01);osc('sine',hz(c[0]+24+q),t0+i*st,st*2,.022,pump,.004)})}
  else{const pat=k==='c'?[0,3,6,8,11,14]:k==='b'?[0,6,10]:[0,2,3,6,8,10,11,14];for(const i of pat){const ln=k==='b'?st*4:st*1.6;for(const q of[0,7,12])for(const d of[-7,7])osc('sawtooth',hz(c[0]+q),t0+i*st,ln,.16,gt,.003,d)}
   if(b>=S.bars/2)n.forEach((q,j)=>osc('sawtooth',hz(c[0]+24+q),t0,16*st,.018,pan(j%2?.6:-.6,pump),.2,j*4-6))}}
 for(let rep=0;rep<S.bars/8;rep++){if(!S.soft&&rep===0)continue;for(const[i,m,d]of S.ld){const t=(rep*128+i)*st,g=S.soft?.10:.115;const a=osc(S.soft?'triangle':'sawtooth',hz(m),t,d*st*.95,g,ld,.012),b=osc(S.soft?'sine':'square',hz(m),t,d*st*.95,g*.5,ld,.012,6);if(d>3){const v=o.createOscillator(),q=o.createGain();v.frequency.value=5.6;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(11,t+d*st);v.connect(q);q.connect(a.detune);q.connect(b.detune);v.start(t);v.stop(t+d*st)}}}
 // うち込みの前半は、ふしの代わりに、短いくり返し
 if(!S.soft)for(let b=0;b<8;b++){const c=S.ch[b%S.ch.length],n=CHD[c[1]];for(let i=0;i<16;i+=1)if('x.xx.xx.x.xx.x.x'[i]==='x')osc('square',hz(c[0]+24+n[(i*5+b)%n.length]),(b*16+i)*st,st*.8,.030,ld,.003)}
 const r=await o.startRendering(),N=Math.round(L*SR),out=X.createBuffer(2,N,SR);let m=0,sq=0;for(let c=0;c<2;c++){const s=r.getChannelData(c),d=s.slice(0,N);for(let i=N;i<s.length;i++)d[i-N]+=s[i];for(const v of d){m=Math.max(m,Math.abs(v));sq+=v*v}out.copyToChannel(d,c)}const g=.13/Math.sqrt(sq/(2*N)),q=Math.min(g,.9/m);for(let c=0;c<2;c++){const d=out.getChannelData(c);for(let i=0;i<N;i++)d[i]*=q}return out}
const need=k=>songs[k]||(songs[k]=render(k).catch(()=>null));
/* ---------- 鳴らす ---------- */
const D={
get ctx(){return X},
init(){if(!X){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{X=new C({latencyHint:'interactive'})}catch(e){return}
  const c=X.createDynamicsCompressor();c.threshold.value=-10;c.knee.value=8;c.ratio.value=4;c.attack.value=.010;c.release.value=.14;c.connect(X.destination);out=X.createGain();out.connect(c);sfx=X.createGain();mus=X.createGain();this.dk=X.createGain();{const h=X.createBiquadFilter();h.type='highshelf';h.frequency.value=3800;h.gain.value=3.5;sfx.connect(h).connect(out)}mus.connect(this.dk).connect(out);
  // トンネルや谷のひびき
  const n=Math.round(X.sampleRate*1.1),ir=X.createBuffer(2,n,X.sampleRate);for(let q=0;q<2;q++){const d=ir.getChannelData(q);let l=0;for(let i=0;i<n;i++){const t=i/X.sampleRate;l+=(rnd()-l)*(.85*Math.exp(-t*2.0)+.12);d[i]=l*Math.exp(-t/.26)*(t<.012?.2:1)}for(const[t,g]of[[.013,.8],[.021,-.6],[.034,.5],[.047,-.4]])d[Math.round((t+q*.0017)*X.sampleRate)]+=g}rev=X.createConvolver();rev.buffer=ir;revG=X.createGain();revG.gain.value=0;revG.connect(rev).connect(out);sfx.connect(revG);
  this.vol();document.addEventListener('visibilitychange',()=>{if(document.hidden)X.suspend().catch(()=>{});else X.resume().catch(()=>{})});
  // 使う音を、すき間の時間に少しずつ作っておく
  for(const f of['one','loop'])rec(f);
  const has=k=>SK[k]&&!(RS[SK[k]]&&RS[SK[k]].d===2);const q=['crowd','roar','wind','road','squeal'].map(n=>()=>has('~'+n)||loopB(n)).concat(['tap','card','decide','count','go','boost','land','bump','smash','near','jump','nut','turbo1','turbo2','turbo3','pass','perfect','full','od','pad','splash','sheet','step','bite','ping0','ping1','ping2','trick','skid','blow','pop','shift','goal','win','fin','cheer'].map(n=>()=>has(n)||oneB(n)),['road','gravel','snow','stone','ice','wet','sand','knob','wind','squeal','roar','shake','crowd'].map(n=>()=>has('~'+n)||loopB(n)));const k=()=>{const f=q.shift();if(!f)return;if(cur!=='race')f();else q.push(f);setTimeout(k,cur==='race'?900:45)};setTimeout(k,500);
  const w=cur;cur=null;this.bgm(w)}
 if(X.state!=='running')X.resume().catch(()=>{})},
vol(){if(X){mus.gain.setTargetAtTime(S.bgm*.85,X.currentTime,.03);sfx.gain.setTargetAtTime(S.se*1.15,X.currentTime,.03)}if(this.el)this.el.volume=S.bgm},
play(n,o={}){const F=FILES[n];if(F){const a=new Audio(F);a.volume=S.se;a.play().catch(()=>{});return}if(!X||!ONE[n]||X.state==='closed')return;const t=X.currentTime+(o.t||0),s=X.createBufferSource(),v=X.createGain();s.buffer=oneB(n);let r=o.r||1;
  if(n==='nut'){const k=this.nk=t-(this.nt0||0)<.7?Math.min(11,(this.nk||0)+1):0;this.nt0=t;r=2**([0,2,4,5,7,9,11,12,14,16,17,19][k]/24)}else if(!/^(tap|count|go|decide|perfect|pass|full|goal|win|fin)$/.test(n))r*=.95+Math.random()*.10;
  s.playbackRate.value=r;v.gain.value=(o.g??1)*({boost:.65,od:.8}[n]||1);if(o.lp){const f=X.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;s.connect(f).connect(v)}else s.connect(v);
  if(o.pan!==undefined&&X.createStereoPanner){const p=X.createStereoPanner();p.pan.setValueAtTime(cl(o.pan,-1,1)*.25,t);p.pan.linearRampToValueAtTime(cl(o.pan,-1,1),t+.3);v.connect(p).connect(sfx)}else v.connect(sfx);s.start(t);
  // 大きな音のときは、曲を一瞬だけ下げる
  const d={smash:.35,od:.5,land:.75,boost:.7,goal:.6,win:.35,fin:.7}[n];if(d){const g=this.dk.gain;g.cancelScheduledValues(t);g.setTargetAtTime(d,t,.015);g.setTargetAtTime(1,t+.22,.28)}
  if(n==='goal')this.play('cheer',{t:.15,g:.9})},
/* 走っている間、ずっと鳴る音。c 自分の車、tv 時間 */
drive(c,tv=0){if(!X)return;const t=X.currentTime;if(!c){if(en){const e=en;en=null;e.m.gain.setTargetAtTime(0,t,.07);revG.gain.setTargetAtTime(0,t,.1);setTimeout(()=>{for(const s of e.src)try{s.stop()}catch(x){}e.m.disconnect()},600)}return}
 if(t-last<.028)return;const dt=Math.min(.1,t-last||.03);last=t;const CI=Rc.race.course;if(en&&en.rc!==Rc){this.drive(null);last=0;return}
 const lp=(k,g0=0,to)=>{const s=X.createBufferSource(),g=X.createGain();s.buffer=typeof k==='string'?loopB(k):k;s.loop=true;g.gain.value=g0;s.connect(g).connect(to);s.start(t,Math.random()*s.buffer.duration);en.src.push(s);return{s,g}};
 if(!en){const P=Rc.view[Rc.you].parts,id=(P.body.partId||'').slice(5),eg=P.engine&&P.engine.partId;let y=CAR[id]||'i4';if(eg==='eng_v8'&&!['v12','f8','v8'].includes(y))y='v8';const T=EN[y];en={rc:Rc,src:[],T,tb:!NA[id]&&(T.tb||TURBO[id]||eg==='eng_turbo')?1:0,mo:T.mo||eg==='eng_hyper'?1:0,rpm:950,ld:0,g:0,sh:0,sp:0,v0:c.v,ax:0};
  const m=en.m=X.createGain();m.connect(sfx);en.lp=X.createBiquadFilter();en.lp.type='lowpass';en.lp.frequency.value=5000;en.eg=X.createGain();en.eg.gain.value=0;en.lp.connect(en.eg).connect(m);
  for(const f of['one','loop','e_'+y,SK['~'+AM[CI]]])rec(f);
  const J=en.job=[],add=(f,g)=>{g.f=f;J.push(g)},late=(k,f,n)=>{en[k]=NO;add(SK['~'+(n||k)],()=>{en[k]=f()})};en.o=PT.map(p=>({r:p*T.max/8000,on:NO,off:NO}));for(const i of[1,0,2,3])for(const on of[true,false])add('e_'+y,()=>{en.o[i][on?'on':'off']=lp(engB(y,i,on),0,en.lp)});
  en.wf=X.createBiquadFilter();en.wf.type='lowpass';en.wf.frequency.value=900;en.wf.connect(m);for(const k of['road','wind','roar','squeal','shake','wet','crowd'])late(k,()=>lp(k,0,k==='wind'?en.wf:m));const sf=new Set(Logic.SURFS(CI));if(CI===3||CI===5)sf.add('ice');for(const k of['gravel','snow','stone','ice','sand'])if(k==='gravel'||sf.has(k))late(k,()=>lp(k,0,m));en.tr=P.tire&&P.tire.partId?P.tire.partId[5]:'n';if(en.tr==='o')late('knob',()=>lp('knob',0,m));late('am',()=>lp(AM[CI],0,m),AM[CI]);
  // 過給と、モーターのうなり
  const tone=ty=>{const s=X.createOscillator(),g=X.createGain();s.type=ty;g.gain.value=0;s.connect(g).connect(m);s.start();en.src.push(s);return{s,g}};if(en.tb)en.tw=tone('sine');if(en.mo)en.mw=tone('triangle');
  // ほかの車。1台に1つ、向きと近さで変える
  en.riv=Rc.race.cars.filter(q=>q.seat!==c.seat&&!Rc.view[q.seat].ghost).map(q=>{const p=X.createStereoPanner?X.createStereoPanner():X.createGain(),f=X.createBiquadFilter();f.type='lowpass';f.frequency.value=1500;f.connect(p).connect(m);const V=Rc.view[q.seat].parts,e2=V.engine&&V.engine.partId==='eng_v8'?'v8':CAR[(V.body.partId||'').slice(5)]||'i4';const o={q,p,f,l:NO};rec('e_'+e2);add('e_'+e2,()=>{o.l=lp(engB(e2,2,true),0,f)});return o})}
 if(en.job.length){const i=en.job.findIndex(j=>rdy(j.f));if(i>=0)en.job.splice(i,1)[0]()}
 const e=en,T=e.T,set=(p,v,k=.05)=>p.setTargetAtTime(v,t,k),v=c.v,fly=c.air>0,bo=c.boost>0,od=c.od>0,fin=c.fin!==null;
 /* 変速 */
 const TOP=[0,11,19,28,37,45,53,67];if(!e.g)e.g=1;e.ax+=((v-e.v0)/dt-e.ax)*Math.min(1,dt*9);e.v0=v;let on=!fin&&!(c.spin>0)&&(bo||e.ax>-7)?1:0;
 let tr;if(tv<0){const w=-tv/30;tr=w<3.2?.34+.20*Math.max(0,Math.sin(w*5.2))**2:.12+.45*Math.max(0,Math.sin(w*2.6))**6;on=tr>.3?1:0}
 else{if(e.sh<=0){if(e.g<7&&v>TOP[e.g]*.965&&!fly){e.g++;e.sh=.13;this.play('shift',{g:.7});if(e.tb&&e.ld>.6)this.play('blow',{g:.8,r:1.05});else if(e.ld>.7&&e.g>2&&Math.random()<.6)this.play('pop',{g:.55,t:.05})}else if(e.g>1&&v<TOP[e.g-1]*.86){e.g--;e.sh=.07}}
  tr=Math.max(.13,v/TOP[e.g])*(c.dr?1.035:1)+(fly?.10*Math.min(1,c.airT*3):0);if(e.g===1)tr=Math.max(tr,.42*(on?1:.4))}
 e.sh=Math.max(0,e.sh-dt);const cutg=e.sh>.04?0:1;e.ld+=((on&&cutg?1:0)-e.ld)*Math.min(1,dt*(cutg?14:34));const lim=tr>1.03?1.0+.03*Math.sin(t*95):tr,goal=Math.max(900,lim*T.max);e.rpm+=(goal-e.rpm)*Math.min(1,dt*(fly?7:e.g===1?10:17));const R=e.rpm;
 for(let i=0;i<4;i++){const a=e.o[i],lo=i?e.o[i-1].r:0,hi=i<3?e.o[i+1].r:1e9;let w=R<=a.r?(i?cl((R-lo)/(a.r-lo),0,1):1):(i<3?cl((hi-R)/(hi-a.r),0,1):1);w=Math.sin(w*Math.PI/2);const q=R/a.r;set(a.on.s.playbackRate,q,.018);set(a.off.s.playbackRate,q,.018);set(a.on.g.gain,w*Math.sqrt(e.ld),.02);set(a.off.g.gain,w*Math.sqrt(1-e.ld),.02)}
 const rf=R/T.max;set(e.lp.frequency,2600+11500*rf*(.35+.65*e.ld)+(bo?2500:0)+(c.ab>0?1700*Math.min(1,c.ab):0),.05);if(fin&&!e.end){e.end=1;e.m.gain.setTargetAtTime(0,t,.75)}   // ゴールのあとは、2秒ほどで静かになる。結果の画面では鳴らさない
 set(e.eg.gain,(fin?.18:.46)*(.60+.40*rf)*(T.mo?.45:1)*(e.sh>.04?.6:1),.03);
 if(e.tw){e.sp+=((e.ld>.6&&rf>.35?rf:0)-e.sp)*Math.min(1,dt*(e.ld>.6?2.6:9));set(e.tw.s.frequency,3200+5200*e.sp,.05);set(e.tw.g.gain,.014*e.sp**2,.05)}if(e.mw){set(e.mw.s.frequency,240+v*31,.05);set(e.mw.g.gain,.030*Math.min(1,v/25)*(.4+.6*e.ld),.06)}
 /* 路面 */
 const vf=Math.min(1.25,v/58),G=fly?0:1,sf=c.cut?'rough':Logic.surf(c.dist,CI),L=((c.dist%1200)+1200)%1200,nat=sf==='dirt'||sf==='sand'||sf==='rough'||c.off||c.mud,w={road:0,gravel:0,snow:0,stone:0,ice:0,sand:0};
 if(c.ice)w.ice=.34;else if(sf==='snow'||c.cut&&CI===3)w.snow=.36;else if(sf==='stone')w.stone=.34;else if(sf==='sand'&&!c.mud)w.sand=.36;else if(sf==='wet'&&!c.off)w.road=.10;else if(nat&&!(c.cut&&Logic.CUT[CI].v))w.gravel=.30;else w.road=.17;
 for(const k in w)if(e[k]){set(e[k].g.gain,w[k]*G*vf**1.4,.05);set(e[k].s.playbackRate,.55+.6*vf,.08)}
 set(e.wet.g.gain,c.wet?.7*G*Math.min(1,vf*1.3):sf==='wet'&&!c.off?.40*G*vf**1.3:0,.05);set(e.wet.s.playbackRate,sf==='wet'?.85+.45*vf:1,.08);if(e.knob){set(e.knob.g.gain,(sf==='road'||sf==='wet'||sf==='stone')&&!c.off?.20*G*Math.min(1,vf*1.2):0,.06);set(e.knob.s.playbackRate,.35+1.5*vf,.05)}
 if(G&&v>18&&(sf==='dirt'||c.off&&nat)&&Math.random()<dt*vf*(c.dr?9:4))this.play('ping'+(Math.random()*3|0),{g:.25+.5*Math.random(),r:.8+Math.random()*.5,pan:Math.random()*1.4-.7});set(e.shake.g.gain,G*(c.off||c.mud?.5:c.cut&&nat?.28:0)*Math.min(1,vf*1.2),.05);set(e.shake.s.playbackRate,.6+.7*vf,.08);
 const sl=G*(c.dr?.32+.10*Math.min(2,c.dc||0):c.spin>0?.55:0)*Math.min(1,v/22);set(e.squeal.g.gain,nat||c.ice||sf==='snow'?0:sl,.035);set(e.squeal.s.playbackRate,.88+.10*(c.dc||0)*.6+.05*Math.sin(t*7.3)+.10*vf,.05);if(sl&&(nat||sf==='snow')){const q=e[sf==='snow'&&e.snow?'snow':'gravel'];set(q.g.gain,.75*vf+.15,.03);set(q.s.playbackRate,1.0+.35*vf,.05)}
 /* 風と、ブーストの燃える音 */
 set(e.wind.g.gain,(.03+.26*vf**2)*(fly?1.25:1)*(bo?1.2:1)*(c.slip>.2?.6:1),.08);set(e.wf.frequency,900+5200*vf,.1);set(e.wind.s.playbackRate,.7+.5*vf,.1);
 set(e.roar.g.gain,bo&&!fin?od?.38:.23:0,bo?.03:.12);set(e.roar.s.playbackRate,od?.86:1.05,.05);
 /* まわり。観客席の前では歓声が通りすぎる */
 set(e.am.g.gain,.9*(1-.65*vf),.2);let cr=0;for(const[a,b]of World.stands||[]){const x=L<a?a-L:L>b?L-b:0;cr=Math.max(cr,Math.exp(-x/26))}set(e.crowd.g.gain,(tv<0?.45:.5*cr)+(fin?.35:0),.12);
 const inn=c.cut?World.roof(c.dist)<50:World.inTun(c.dist);e.in=(e.in||0)+((inn?1:0)-(e.in||0))*Math.min(1,dt*8);set(revG.gain,([.05,.03,.16,.05,.04,.03,.05,.07,.12,.08,.07,.04][CI]??.05)*(R3.lv<1?0:1)+.55*e.in,.05);
 /* ほかの車。近いほど大きく、すれちがうと音の高さが変わる */
 const me=Rc.view[Rc.you],my=Rc.last?Rc.last[0]:null;for(const o of e.riv){const V=Rc.view[o.q.seat],Q=Rc.cl&&Rc.cl.find(x=>x.seat===o.q.seat)||o.q,dd=(V.d??Q.dist)-(me.d??c.dist),du=Math.abs(V.u-me.u)>500?14:V.u-me.u,r=Math.hypot(dd,du),g=r<90?.42/(1+(r/7)**1.5)*Math.min(1,(90-r)/30):0,cs=(c.v-Q.v)*Math.sign(dd),k=Q.v/62;set(o.l.g.gain,g,.06);if(g>.002){let j=1;while(j<7&&Q.v>TOP[j]*.96)j++;set(o.l.s.playbackRate,cl((Q.v/TOP[j])*1.85,.35,2)*cl(1+cs/170,.85,1.18),.05);set(o.f.frequency,dd<0?2600:7000,.08);if(o.p.pan)set(o.p.pan,cl(du/Math.max(5,r)*1.1,-1,1),.05)}
  if(o.dd!==undefined&&o.dd*dd<0&&Math.abs(c.v-o.q.v)>5&&Math.abs(du)<8)this.play('near',{g:cl(Math.abs(c.v-o.q.v)/30,.2,.7),pan:Math.sign(du)});o.dd=dd}
 // 一般の車とすれちがう風
 for(const q of Rc.carts||[]){const dd=q[1]-(me.d??c.dist),k=q[0],p=(e.cp=e.cp||{})[k];if(p>0&&dd<=0&&Math.abs(q[2]-me.u)<9)this.play('near',{g:cl(1.05-Math.abs(q[2]-me.u)/11,.2,.9)*Math.min(1,v/45),pan:Math.sign(q[2]-me.u)*.9,r:.9+v/300});e.cp[k]=dd}},
/* 隠しカーのムービーの音。o: {id 車, r 回転(0〜1.2), g 大きさ, w 風, b 燃える音, p まわりの車}。null で止める */
fly(o){if(!X)return;const t=X.currentTime;if(!o){if(fy){const e=fy;fy=null;e.m.gain.setTargetAtTime(0,t,.10);setTimeout(()=>{for(const s of e.src)try{s.stop()}catch(x){}e.m.disconnect()},700)}return}
 if(!fy){const y=CAR[o.id]||'v12',T=EN[y],e=fy={T,src:[],m:X.createGain(),l:{},job:[]};e.m.connect(sfx);const lp=b=>{const s=X.createBufferSource(),g=X.createGain();s.buffer=b;s.loop=true;g.gain.value=0;s.connect(g).connect(e.m);s.start(t);e.src.push(s);return{s,g}};
  for(const f of['loop','e_'+y,'e_f6'])rec(f);for(const[f,g]of[['e_'+y,()=>e.l.hi=lp(engB(y,3,true))],['e_'+y,()=>e.l.lo=lp(engB(y,2,true))],['e_f6',()=>e.l.p=lp(engB('f6',2,true))],[SK['~wind'],()=>e.l.w=lp(loopB('wind'))],[SK['~roar'],()=>e.l.b=lp(loopB('roar'))]]){g.f=f;e.job.push(g)}}
 const e=fy,l=e.l;if(e.job.length){const i=e.job.findIndex(j=>rdy(j.f));if(i>=0)e.job.splice(i,1)[0]()}const R=o.r*e.T.max,a=PT[2]*e.T.max/8000,b=PT[3]*e.T.max/8000,k=cl((R-a)/(b-a),0,1),S=(q,g,r)=>{if(!q)return;q.g.gain.setTargetAtTime(g,t,.04);q.s.playbackRate.setTargetAtTime(r,t,.04)};
 S(l.hi,.62*o.g*Math.sin(k*Math.PI/2),R/b);S(l.lo,.62*o.g*Math.cos(k*Math.PI/2),R/a);S(l.p,.30*o.p,1.02+.03*Math.sin(t*3));S(l.w,.30*o.w,1.1);S(l.b,.36*o.b,.95)},
bgm(n){if(cur===n)return;cur=n;if(this.el){this.el.pause();this.el=null}const f=FILES[n==='race'?'bgmRace':'bgmHome'];if(n&&f){this.el=new Audio(f);this.el.loop=true;this.el.volume=S.bgm;this.el.play().catch(()=>{});return}if(!X)return;
 if(song){const s=song;song=null;s.g.gain.setTargetAtTime(0,X.currentTime,.18);setTimeout(()=>{try{s.s.stop()}catch(e){}s.g.disconnect()},1200)}if(!n)return;const k=n==='race'?RACE[typeof Rc!=='undefined'&&Rc?Rc.race.course:0]||'a':'home';
 // 曲を持ちすぎないように、使っていないレースの曲は手ばなす
 for(const q in songs)if(q!==k&&q!=='home')delete songs[q];
 need(k).then(b=>{if(!b||cur!==n||song)return;const s=X.createBufferSource(),g=X.createGain();s.buffer=b;s.loop=true;g.gain.value=0;g.gain.setTargetAtTime(1,X.currentTime,n==='race'?.05:.4);s.connect(g).connect(mus);s.start();song={s,g}})},
// 最後の1周は、曲を少しだけ速くする
hurry(on){if(song&&X&&cur==='race')song.s.playbackRate.setTargetAtTime(on?1.07:1,X.currentTime,.25)},
// 試験用
_:{burn,ONE,LOOP,AMB,EN,CAR,render,SR,get en(){return en},get out(){return out}}};
return D})();
