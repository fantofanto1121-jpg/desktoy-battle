'use strict';
/* 走りの演出。ドリフトの煙と火花、ブーストの炎と衝撃波、着地、技、仕掛けに当たったときの飛び散り。
   car() が車ごとに粒を出し、draw() が描く。色は、焼けた金属の色(白、金、だいだい、赤)でそろえる */
const Fx=(()=>{
const R=Math.random,TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,MAX=760;
const HOT=[[1,.95,.86],[1,.86,.52],[1,.60,.16],[1,.30,.08]];   // ドリフトのたまり具合
let parts=[],ribs=new Map(),rings=[];
const reset=()=>{parts=[];ribs=new Map();rings=[]};
const emit=p=>{if(parts.length<MAX){p.t=0;parts.push(p)}};
// 粒の形: streak(尾を引く光) dot(点) puff(けむり)。ad は光として足す
const spark=(d,u,h,vd,vu,vh,c,z=.10,l=.4,g=14)=>emit({d,u,h,vd,vu,vh,g,z,l,c,a:1,st:1,ad:1,n:'dot'});
const smoke=(d,u,h,vd,vu,vh,c,z=.5,zg=2.6,l=.7,a=.4)=>emit({d,u,h,vd,vu,vh,g:0,z,zg,l,c,a,n:'puff',r:R()*6,rv:(R()-.5)*3});
const glow=(d,u,h,vd,vu,vh,c,z=.4,l=.22,a=.9)=>emit({d,u,h,vd,vu,vh,g:0,z,zg:-.6*z/l,l,c,a,ad:1,n:'puff',r:R()*6,rv:2});
const chip=(d,u,h,vd,vu,vh,c,z=.14,l=.8)=>emit({d,u,h,vd,vu,vh,g:15,z,l,c,a:1,st:1,n:'dot'});
const ring=(d,u,h,vd,r0,r1,l,c,a=.8,flat=0,w=.28)=>rings.push({d,u,h,vd,r0,r1,l,t:0,c,a,flat,w});
// 帯。同じ名前で呼びつづけると、つながって伸びる
function trail(key,d,u,h,o){let a=ribs.get(key);if(!a)ribs.set(key,a=[]);const L=a[a.length-1],n={d,u,h,t:0,...o};if(L&&!L.end&&Math.hypot(d-L.d,u-L.u)<.55)return;n.st=!L||L.end||L.t>.16||Math.hypot(d-L.d,u-L.u)>7;a.push(n)}
const cut=key=>{const a=ribs.get(key);if(a&&a.length)a[a.length-1].end=1};
// 仕掛けごとの、飛び散る物
const BURST={bale:(d,u,v)=>{for(let i=0;i<46;i++)chip(d+R()*2,u+(R()-.5)*2,.5+R()*1.8,v*.8+(R()-.3)*14,(R()-.5)*15,2+R()*8,i%3?[.90,.74,.36]:[.76,.58,.24],.10+R()*.12,.9);for(let i=0;i<10;i++)smoke(d+1,u+(R()-.5)*2,1,v*.7,(R()-.5)*7,1+R()*2,[.88,.76,.48],.8,3,.8,.5)},
 snow:(d,u,v)=>{for(let i=0;i<40;i++)chip(d+R()*2,u+(R()-.5)*2,.5+R()*1.8,v*.8+(R()-.3)*14,(R()-.5)*15,2+R()*8,[.95,.98,1],.12+R()*.16,.8);for(let i=0;i<16;i++)smoke(d+1,u+(R()-.5)*2,1,v*.75,(R()-.5)*9,1+R()*3,[1,1,1],.9,3.4,.8,.7)},
 tractor:(d,u,v)=>{BURST.bale(d,u,v*.4);for(let i=0;i<16;i++)spark(d+2,u,.8,v*.4+(R()-.5)*14,(R()-.5)*14,3+R()*6,HOT[2])},
 swing:(d,u,v)=>{for(let i=0;i<34;i++)spark(d+2,u+(R()-.5),1+R(),v*.4+(R()-.5)*18,(R()-.5)*18,2+R()*8,i%3?HOT[1]:HOT[2],.11,.6)},
 rock:(d,u,v)=>{for(let i=0;i<30;i++)chip(d+2,u+(R()-.5)*2,.6+R()*1.6,v*.4+(R()-.5)*14,(R()-.5)*14,2+R()*8,i%2?[.62,.58,.46]:[.44,.42,.34],.14+R()*.14,.8);for(let i=0;i<10;i++)smoke(d+2,u,1,v*.4,(R()-.5)*8,1.5,[.66,.60,.48],1,3,.8,.5)},
 jet:(d,u,v)=>{for(let i=0;i<22;i++)glow(d,u+(R()-.5)*1.6,.5+R(),v*.8+(R()-.5)*6,(R()-.5)*6,2+R()*5,i%2?HOT[2]:HOT[3],1.1,.5);for(let i=0;i<24;i++)spark(d,u,.6,v*.7+(R()-.5)*12,(R()-.5)*12,3+R()*8,HOT[2],.11,.7)},
 wave:(d,u,v)=>{for(let i=0;i<26;i++)chip(d+R()*2,u+1,.4+R(),v*.8+(R()-.5)*8,-2-R()*9,3+R()*6,[.86,.97,1],.08+R()*.12,.7);for(let i=0;i<12;i++)smoke(d+R()*2,u+.8,.6,v*.85,-2-R()*5,1.5+R()*2,[1,1,1],.7,2.6,.6,.55)},
 vortex:(d,u,v)=>{for(let i=0;i<26;i++){const a=i/26*TAU;smoke(d,u,.3,v*.9+Math.cos(a)*8,Math.sin(a)*8,1+R()*5,[.95,.76,.54],.7,2.6,.7,.55)}ring(d,u,.1,v*.9,1,6,.5,[1,.84,.62],.5,1)},
 gate:(d,u,v)=>{ring(d+1,u,1.5,v,1.2,4.4,.42,HOT[1],.8);for(let i=0;i<24;i++){const a=i/24*TAU;spark(d,u+Math.cos(a)*1.8,1.5+Math.sin(a)*1.8,v*.9,Math.cos(a)*5,Math.sin(a)*5,i%2?HOT[1]:HOT[2],.10,.55,3)}},
 green:(d,u,v)=>{ring(d+1,u,1.2,v,1.2,5,.45,[.36,1,.74],.6);for(let i=0;i<18;i++)spark(d,u+(R()-.5)*3,.3+R()*2,v*.8,(R()-.5)*6,2+R()*4,[.50,1,.80],.09,.5,5)},
 star:(d,u,v)=>{ring(d+1,u,1.2,v,.6,4.6,.5,HOT[1],.9);for(let i=0;i<38;i++){const a=R()*TAU,q=3+R()*8;spark(d,u,1.1,v*.92+(R()-.5)*8,Math.cos(a)*q,Math.sin(a)*q+2,i%3?HOT[1]:[1,1,.9],.12,.7,6)}},
 stream:(d,u,v)=>{for(let i=0;i<14;i++)chip(d,u+(R()-.5)*2,.4+R()*1.6,v*.85,(R()-.5)*7,1+R()*4,[1,.74,.82],.10,.8)}};
// 車1台ぶん。k は描く車、c は計算の車、v は見た目の覚え
function car(k,dt,r,myD,LK,me,gr){const ice=k.c.ice,nat=gr!=='road'&&gr!=='stone';const{c,v,d}=k,id=c.seat,L=c.dr?(c.dc>1.75?3:c.dc>1.05?2:c.dc>.5?1:0):0,cy=Math.cos(k.yaw),sy=Math.sin(k.yaw),V=c.v,now=r.tick;
 const ev=n=>{const t=c.e[n];if(t>0&&now-t>=0&&now-t<6&&Math.abs(t-(v.last[n]??-99))>6){v.last[n]=t;return true}return false},P=(x,z)=>[d-x*sy+z*cy,k.u+x*cy+z*sy],seen=d>myD-12&&d<myD+(me?99:80);
 if(v.ghost||!seen){for(const n of['w0','w2','t0','t2','g0','g2'])cut(id+n);return}
 v.em=(v.em||0)+dt;const em=v.em>.022,near=d<myD+45;if(em)v.em=0;const boost=c.boost>0,od=c.od>0;
 for(const s of[-1,1]){const[wd,wu]=P(s*.84,-1.25),[td,tu]=P(s*.62,-1.95),n=s+1;
  // タイヤ: けむり、火花、赤く焼けた線
  if(c.air<=0&&V>4){
   if((c.dr||c.spin>0)&&em&&V>12){const g=.80+R()*.18,w=LK.dust,q=ice?.75:.16;smoke(wd,wu,.22,V*.52,(c.dr?-c.dr*(1.5+R()*2.2):(R()-.5)*4),.7+R()*.9,[g+(w[0]-g)*q,g+(w[1]-g)*q,(g+.02)+(w[2]-g)*q],.42,3.1+L*.5,.62+R()*.25,near?.50+.05*L:.36);if(near&&R()<.5)smoke(wd-.6,wu,.5,V*.40,-c.dr*(2+R()*3),1.6+R(),[g,g,g],.8,4.2,.8,.20)}
   if(L){trail(id+'w'+n,wd,wu,.065,{c:HOT[L],w:.11+.045*L,l:.30+.14*L,a:.75,flat:1});if(em)for(let i=0;i<(near?1+L:1);i++)spark(wd,wu,.10,V*.66+R()*7,-c.dr*(1+R()*(5+2*L)),1.6+R()*(2.6+1.2*L),R()<.25?[1,1,.92]:HOT[L],.085+.018*L,.26+R()*.22)}else cut(id+'w'+n);
   // 舗装のない道では、土ぼこりや雪けむりが立つ。波に入ると水しぶき
   if(c.wet&&V>8&&em){for(let i=0;i<3;i++)chip(wd,wu,.1,V*.55,s*(1+R()*5),2+R()*4,[.86,.95,.98],.09+R()*.12,.55);smoke(wd,wu,.2,V*.55,s*(1+R()*3),1.6+R()*1.5,[.95,.98,1],.6,2.4,.5,.5)}else if(nat&&!c.off&&!c.mud&&V>16&&em&&R()<(near?.8:.45)){const w=LK.dust;smoke(wd-.4,wu,.14,V*.42,(R()-.5)*2.6,.7+R()*.9,[w[0]*.92,w[1]*.92,w[2]*.92],.45,3.0,.75,.16+.18*Math.min(1,V/55));if(near&&R()<.35)chip(wd,wu,.06,V*.5,(R()-.5)*4,1.6+R()*3,[w[0]*.7,w[1]*.7,w[2]*.7],.05+R()*.05,.45)}
   if((c.off||c.mud)&&V>8&&em)for(let i=0;i<2;i++)if(c.mud)chip(wd,wu,.1,V*.5,(R()-.5)*6,2+R()*4.5,LK.mudc,.12+R()*.14,.6);else smoke(wd,wu,.15,V*.5,(R()-.5)*4,1+R()*2,LK.dust,.5,2.4,.6,.5)}else cut(id+'w'+n);
  // ブースト: 後ろに残る光の帯と、火の粉
  if(boost){const q=od?1:.72;trail(id+'t'+n,td,tu,k.h+.60,{c:od?[1,.70,.24]:[1,.40,.12],w:od?.15:.09,l:od?.46:.30,a:.8*q});if(em){glow(td-.3,tu,k.h+.42,V*.94,(R()-.5)*1.2,(R()-.2)*1.2,od?[1,.62,.22]:[1,.46,.14],od?.62:.42,.20,.75);if(near&&R()<(od?1:.6))spark(td,tu,k.h+.40,V*.62+R()*8,(R()-.5)*(od?9:5),R()*(od?6:3.4),R()<.3?[1,.95,.75]:HOT[2],od?.11:.08,.34+R()*.3,7)}}else cut(id+'t'+n);
  // 技: つばさの先が引く光
  if(c.air>0&&c.trick){const a=k.roll,x=s*1.15,[gd,gu]=P(x*Math.cos(a),-1.5);trail(id+'g'+n,gd,gu,k.h+.75+x*Math.sin(a)*-1,{c:HOT[1],w:.10,l:.5,a:.9})}else cut(id+'g'+n)}
 // たまりが1段上がったとき
 if(L>(v.lv||0)){const[wd,wu]=P(0,-1.25);ring(wd,wu,.35,V*.96,.5,2.5+.4*L,.30,HOT[L],.85);for(let i=0;i<10+6*L;i++){const a=i/(10+6*L)*TAU;spark(wd,wu,.3,V*.86,Math.cos(a)*7,1.5+Math.abs(Math.sin(a))*6,HOT[L],.10,.36)}}v.lv=L;
 const[bd,bu]=P(0,-2.1);
 if(ev('drift')){const l=c.lv||1;ring(bd,bu,.75,V*.80,.5,2.8+l*.8,.36,HOT[l],.9);for(let i=0;i<10+10*l;i++)spark(bd,bu+(R()-.5)*1.6,.2+R()*.6,V*.45+R()*8,(R()-.5)*(9+3*l),1.5+R()*(3+l*1.6),R()<.3?[1,1,.9]:HOT[l],.11,.5);for(let i=0;i<8;i++)smoke(bd,bu+(R()-.5)*1.8,.3,V*.45,(R()-.5)*8,1+R(),[.96,.95,.93],.8,3.6,.6,.42)}
 const B=ev('od')?2:0,b1=ev('boost')||ev('dash');if(B||b1){const c0=B?HOT[2]:HOT[1];ring(bd,bu,.8,V*.72,.5,B?5.6:3.8,B?.50:.36,c0,1);ring(bd-.8,bu,.8,V*.60,.3,B?3.8:2.4,B?.44:.30,HOT[B?3:2],.8);if(B)ring(d,k.u,.10,V*.97,1,8,.55,HOT[2],.75,1,.5);for(let i=0;i<(B?54:24);i++){const a=R()*TAU,q=2+R()*(B?11:7);spark(bd,bu,.7,V*.45+R()*10,Math.cos(a)*q,Math.sin(a)*q*.7+1.5,R()<.3?[1,1,.88]:HOT[B?2+(i&1):2],B?.14:.10,.45+R()*.3,9)}for(let i=0;i<(B?16:8);i++)smoke(bd-.4,bu+(R()-.5)*1.6,.4,V*.42,(R()-.5)*7,.8+R()*1.5,[.93,.91,.89],.8,4,.65,.42)}
 if(ev('pad')||ev('slip')){ring(bd,bu,.8,V*.82,.6,3.3,.32,HOT[1],.7);for(let i=0;i<12;i++)spark(bd,bu+(R()-.5)*2,.2,V*.5+R()*8,(R()-.5)*8,1+R()*4,HOT[1],.09,.4)}
 if(ev('land')){const tr=c.boost>0;for(let i=0;i<26;i++){const a=i/26*TAU;smoke(d+Math.cos(a)*.8,k.u+Math.sin(a)*.8,.18,V*.82+Math.cos(a)*8,Math.sin(a)*9,.8+R(),[.6+LK.dust[0]*.4,.6+LK.dust[1]*.4,.6+LK.dust[2]*.4],.65,3.2,.6,.55)}ring(d,k.u,.09,V*.95,1,tr?6.4:4.4,.42,tr?HOT[1]:[.95,.94,.90],tr?.75:.35,1);for(let i=0;i<(tr?30:14);i++){const a=R()*TAU;spark(d,k.u,.12,V*.8+Math.cos(a)*9,Math.sin(a)*10,1.5+R()*5,HOT[tr?1+(i&1):1],.10,.45)}}
 if(ev('trick')){ring(d,k.u,k.h+.7,V,.8,3.6,.4,HOT[1],.8);for(let i=0;i<20;i++){const a=i/20*TAU;spark(d,k.u,k.h+.7,V*.96,Math.cos(a)*7,Math.sin(a)*7,i%2?HOT[1]:[1,1,.94],.10,.5,4)}}
 if(ev('bump'))for(let i=0;i<14;i++)spark(d+(R()-.5)*3,k.u+Math.sign(k.u||1)*.95,.3+R()*.5,V*.7+R()*8,(R()-.5)*8,1+R()*5,HOT[1+(i%2)],.09,.4);
 for(const n of['hit','smash'])if(ev(n)){ring(d+2,k.u,.9,V*.6,.6,n==='smash'?5:3.6,.36,n==='smash'?HOT[2]:[1,.96,.88],.85);for(let i=0;i<36;i++)spark(d+2,k.u,.7,V*.7+(R()-.4)*20,(R()-.5)*20,2+R()*9,i%3?HOT[1]:HOT[2],.12,.6);for(let i=0;i<10;i++)smoke(d+2,k.u+(R()-.5)*2,.7,V*.5,(R()-.5)*9,1+R()*2,[.55,.53,.52],.9,3.4,.8,.45)}
 const gt=c.e.gim;if(gt>0&&now-gt<6&&now>=gt){if(c.gk!==v.gk||gt-(v.gt||-99)>(c.gk==='wave'?8:c.gk==='stream'?6:20)){const f=BURST[c.gk];if(f&&(near||me))f(d,k.u,V);v.gk=c.gk;v.gt=gt}}else if(now-(v.gt||0)>30)v.gk='';
 // スリップストリーム: 前の車から流れてくる風
 if(c.slip>.1&&em&&near)for(const s of[-1,1])trail(id+'s'+s+((now/7|0)%3),d+3-((now%7)/7)*6,k.u+s*(1.25+.2*((now/7|0)%3)),.5+.35*((now/7|0)%3),{c:[.9,.95,1],w:.03,l:.3,a:.4*Math.min(1,c.slip)})}
// 地面に落ちる光
function dec(cars,myD,time,out){for(const k of cars){const c=k.c;if(k.v.ghost||k.d<myD-10||k.d>myD+110)continue;const fl=.86+.14*Math.sin(time*.05+c.seat*2);if(c.boost>0){const o=c.od>0;out.push([k.d-2.4,k.u,o?4.2:2.8,o?5.6:3.8,0,7,0,[1,o?.56:.46,.14,(o?.80:.55)*fl*cl(1-k.h*.3,0,1)]])}const L=k.v.lv;if(L&&c.dr)out.push([k.d-1.2,k.u,1.7+.3*L,1.9+.3*L,0,7,0,[...HOT[L],(.22+.16*L)*fl]])}return out}
const A=new Float32Array(12);
function draw(bill,quad,at,dt,F,bst,myD,u0,ts){
 for(const q of parts){q.t+=dt;q.d+=q.vd*dt;q.u+=q.vu*dt;q.h+=q.vh*dt;q.vh-=q.g*dt;if(q.h<.05&&q.g){q.h=.05;q.vh*=-.35}const s=1-dt*(q.st?1.6:2.4);q.vu*=s;q.vd*=1-dt*1.5;if(!q.g)q.vh*=s}parts=parts.filter(q=>q.t<q.l&&q.d>myD-14);
 const P=(i,d,u,h)=>{const o=at(d,u,h);A[i]=o[0];A[i+1]=o[1];A[i+2]=o[2]};
 // 帯
 for(const[key,a]of ribs){for(const p of a)p.t+=dt;while(a.length&&(a[0].t>a[0].l||a[0].d<myD-12))a.shift();if(!a.length){ribs.delete(key);continue}for(let i=1;i<a.length;i++){const p=a[i-1],q=a[i];if(q.st)continue;const e=(1-p.t/p.l+1-q.t/q.l)/2,w0=p.w*(1-.6*p.t/p.l),w1=q.w*(1-.6*q.t/q.l);for(const[m,al]of[[1,1],[2.6,.28]]){if(p.flat){P(0,p.d,p.u-w0*m,p.h);P(3,p.d,p.u+w0*m,p.h);P(6,q.d,q.u-w1*m,q.h);P(9,q.d,q.u+w1*m,q.h)}else{P(0,p.d,p.u-w0*m*.5,p.h-w0*m);P(3,p.d,p.u+w0*m*.5,p.h+w0*m);P(6,q.d,q.u-w1*m*.5,q.h-w1*m);P(9,q.d,q.u+w1*m*.5,q.h+w1*m)}quad(A,'one',p.c,-q.a*e*al)}}}
 // 衝撃波
 rings=rings.filter(q=>(q.t+=dt)<q.l);for(const q of rings){q.d+=q.vd*dt;const nr=cl((q.d-myD+5)/4,0,1);if(!nr)continue;const t=q.t/q.l,e=1-(1-t)**3,r=q.r0+(q.r1-q.r0)*e,N=26;for(const[w,al]of[[q.w*(1-t*.6),1],[q.w*3,.22]])for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU;[[a,r],[a,r-w],[b,r],[b,r-w]].forEach(([x,y],j)=>{const C=Math.cos(x)*y,S=Math.sin(x)*y;if(q.flat)P(j*3,q.d+S,q.u+C,q.h);else P(j*3,q.d,q.u+C,Math.max(.04,q.h+S))});quad(A,'one',q.c,-q.a*(1-t)*al*nr)}}
 // 粒
 for(const q of parts){const a=at(q.d,q.u,q.h),k=q.t/q.l,z=Math.max(.02,q.z+(q.zg||0)*q.t),sg=q.ad?-1:1;if(q.st){const w=q.z*.5,x=Math.cos(a[3])*w,y=-Math.sin(a[3])*w;A[0]=a[0]-x;A[1]=a[1]-w;A[2]=a[2]-y;A[3]=a[0]+x;A[4]=a[1]+w;A[5]=a[2]+y;const b=at(q.d-q.vd*.020,q.u-q.vu*.034,q.h-q.vh*.034);A[6]=b[0]-x;A[7]=b[1]-w;A[8]=b[2]-y;A[9]=b[0]+x;A[10]=b[1]+w;A[11]=b[2]+y;quad(A,'dot',q.c,sg*(1-k*k))}else bill(a[0],a[1],a[2],z*2,z*2,q.n,q.c,sg*q.a*(k<.08?k*12.5:1-(k-.08)/.92),false,(q.r||0)+(q.rv||0)*q.t)}
 // ブースト中、まわりを流れる風
 if(bst>.06)for(let i=0;i<26;i++){const a=i*2.39996,L=40,b=(i*17.3)%L,d=myD-6+(((b-myD*1.6-ts*30)%L)+L)%L,q=4.2+(i%5)*1.1,h=1.4+Math.sin(a)*q;if(h<.2||h>4.2)continue;const u=u0+Math.cos(a)*q,l=4+(i%4)*2;P(0,d,u-.02,h);P(3,d,u+.02,h+.03);P(6,d+l,u-.02,h);P(9,d+l,u+.02,h+.03);quad(A,'one',[1,.96,.88],-.34*bst)}}
return{car,dec,draw,reset,HOT,BURST,get n(){return parts.length}}})();
