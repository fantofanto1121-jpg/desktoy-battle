'use strict';
/* コースごとの仕掛けを描く。どこにあるかは index.html の Logic.gimAt が決める。ここは見た目だけ */
const GIM=(()=>{
const L=Logic,LAP=L.LAP,cl=(v,a,b)=>v<a?a:v>b?b:v,sm=L.smooth,TAU=Math.PI*2;
// 見えている所の仕掛けを、周ごとに数える
const each=(ci,D,far,f)=>L.GIM[ci].forEach((g,i)=>{const n=Math.floor((D-40)/LAP);for(let l=n;l<n+3;l++){const d=g.d+l*LAP,e=(g.e||g.d)+l*LAP;if(e>D-14&&d<D+far)f(g,i,l*LAP)}});
const out=(d,u)=>World.lift(d,u)-R3.at(d,u)[1];
// 立体で描く物の一覧と、地面の影や明かり
function list(ci,t,D,race){const o=[],dec=[],seed=race?race.seed:0,gone=race&&race.gone||{};each(ci,D,ci===10||ci===7?520:430,(g,i,b)=>{const d=b+g.d,a=L.gimAt(g,i,t,ci,seed);if(!a)return;switch(g.k){
 case'roll':{const z=gone['g'+i+'_'+a.n];if(z&&z.tick<=t)break;const up=Math.abs(a.x)>L.wall(d,ci)+2?Math.max(0,out(d,a.x)):0;if(g.n==='tractor'){o.push({n:'tractor',d,u:a.x,h:up+Math.sin(t*1.3)*.015,yaw:a.s*Math.PI/2});dec.push([d,a.x+.2,2.6,1.5,0,0,.5,[.01,.015,.04,.6]])}else{const R=g.n==='bale'?1.3:1.4;o.push({n:g.n,d,u:a.x,h:up+R+a.h,roll:-a.x/R});dec.push([d,a.x+.2+a.h*.2,1.5,1.5,0,0,.3,[.01,.015,.04,.6-.18*a.h]])}break}
 case'swing':{const v=L.gimAt(g,i,t+3,ci,seed).x-a.x;o.push({n:'cont',d,u:a.x,h:.45,roll:cl(-v*.10,-.12,.12)});dec.push([d,a.x+.3,1.8,3.8,0,0,.5,[.01,.015,.04,.62]]);break}
 case'signal':{o.push({n:['lamG','lamY','lamR'][a.c],d:d-.40,u:[-2,0,2][a.c],h:7.38});const c=[[.10,.75,.5],[.85,.6,.12],[.85,.16,.12]][a.c];dec.push([d-3,0,7,6,0,7,0,[...c,a.c===0?.55:.30]]);break}
 case'rock':{if(a.y<0)break;const q=b+a.d,up=Math.abs(a.x)>L.wall(q,ci)+2?Math.max(0,out(q,a.x)):0;o.push({n:'rock',d:q,u:a.x,h:2.25+a.h+up,pitch:-a.y/2.3});dec.push([q,a.x+.3+a.h*.2,2.9,2.9,0,0,.3,[.01,.015,.04,cl(.7-.05*a.h,0,.7)]]);break}
 case'star':{if(!a.on&&a.f>=18||race&&race.taken&&race.taken[i+'_'+a.n])break;const y=1.25+a.h+(a.h?0:Math.sin(t*.12+i)*.12),k=a.f>140?cl((160-a.f)/18,0,1):1;o.push({n:'star',d,u:a.x,h:y,yaw:t*.09,k:k*1.15});dec.push([d,a.x,2.6,2.6,0,7,0,[1,.78,.34,.75*k]]);break}
 case'jet':{const c=a.warn?a.f/.42*.5:a.on?1:.12,H=L.half(g.d,ci)/8;dec.push([d,a.x,1.5,1.5,0,0,.6,[.03,.02,.02,.85]],[d,a.x,1.25+c,1.25+c,0,7,0,[1.5,.50,.08,.45+c*1.1]]);[-5,0,5].forEach((x,j)=>{if(j!==a.l)dec.push([d,x*H,1.4,1.4,0,0,.6,[.03,.02,.02,.8]],[d,x*H,.9,.9,0,7,0,[1.2,.36,.05,.35]])});break}
 case'stream':// 地面の、花びらの帯
  for(let q=Math.max(g.d,D-b-6);q<Math.min(g.e,D-b+190);q+=7){const u=L.streamX(q,t,ci),v=L.streamX(q+1,t,ci),f=sm((q-g.d)/14)*sm((g.e-q)/14);dec.push([b+q,u,2.7,5.2,-Math.atan(v-u),7,0,[1,.52,.66,.42*f]])}}});
 // くじら。沖で、ときどきはねる
 if(ci===1)for(const[q,u,p]of[[470,74,0],[945,70,240],[200,82,110]]){const f=((t+p)%420)/75;if(f<1)for(let l=Math.floor(D/LAP);l<Math.floor(D/LAP)+2;l++){const d=l*LAP+q;if(d>D-30&&d<D+420)o.push({n:'whale',d:d+f*16-8,u,h:World.TH[1].wy-R3.at(d,0)[1]-3.5+13*4*f*(1-f),pitch:(f-.5)*1.9,roll:f*.5,k:1.25})}}
 return{o,dec}}
const A=new Float32Array(12),Q=(quad,a,b,c,d,n,col,al)=>{A.set(a);A.set(b,3);A.set(c,6);A.set(d,9);quad(A,n,col,al)},P=(at,d,u,h)=>{const o=at(d,u,h);return[o[0],o[1],o[2]]};
// 波の形と色。[横, 高さ, 赤, 緑, 青, こさ] を、なめらかにつないでおく
const WV=(()=>{const K=[[8,.03,.30,.66,.70,.55],[5.2,.24,.12,.47,.55,.85],[3.2,.56,.10,.45,.55,.95],[1.7,.86,.20,.60,.66,.95],[.6,1,.66,.92,.93,.97],[-.4,.97,.94,1,1,.97],[-1.15,.76,.58,.90,.92,.95],[-1.0,.40,.22,.64,.70,.95],[-.5,.06,.14,.50,.58,.95]],o=[];for(let i=0;i<K.length-1;i++)for(let f=0;f<1;f+=.5){const a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(K.length-1,i+2)];o.push(b.map((v,k)=>k<2?.5*(2*v+(c[k]-a[k])*f+(2*a[k]-5*v+4*c[k]-d[k])*f*f+(3*v-a[k]-3*c[k]+d[k])*f*f*f):v+(c[k]-v)*f))}o.push(K[K.length-1]);return o})();
// けむりや水しぶきなど、1枚の絵を重ねて描く物。こさがマイナスの物は、光として足す
function parts(bill,quad,at,ci,t,D,ts,race){const seed=race?race.seed:0;each(ci,D,ci===4?200:340,(g,i,b)=>{const a=L.gimAt(g,i,t,ci,seed);if(!a)return;const d0=b+g.d;switch(g.k){
 case'wave':{const len=g.e-g.d,n=Math.round(len/3);if(a.warn){// 引いていく水ぎわ
   for(let j=0;j<n;j+=2){const d=d0+j*3,p=at(d,L.wall(d,ci)+.2-Math.sin(ts*3+j)*.5,.35);bill(p[0],p[1],p[2],3.4,1.5,'puff',[1,1,1],.5*sm(a.u/1.2),false,j)}break}
  if(!a.p)break;const h=q=>2.7*a.p*sm(Math.min(q,len-q)/20)*(1+.14*Math.sin(q*.31+ts*2)+.07*Math.sin(q*.83-ts*3)),w=q=>Math.sin(q*.13+ts)*.7+Math.sin(q*.41-ts*1.7)*.25,H0=[],U0=[];for(let j=0;j<=n;j++){H0.push(h(j*3));U0.push(w(j*3))}
  for(let j=n-1;j>=0;j--){const d=d0+j*3,W=L.wall(d,ci)+3;if(d<D-8||d>D+190)continue;const far=d>D+90,K=far?2:1;// うしろに残る水
   if(a.x+6<W)Q(quad,P(at,d,a.x+5+U0[j],.07),P(at,d,W,.07),P(at,d+3,a.x+5+U0[j+1],.07),P(at,d+3,W,.07),'one',[.50,.80,.84],.42*a.p);
   for(let k=0;k<WV.length-1;k+=K){const p=WV[k],q=WV[k+K]||WV[WV.length-1],v=.93+.07*Math.sin(j*1.7+k*2.3+ts*4);Q(quad,P(at,d,a.x+p[0]+U0[j],p[1]*H0[j]+.04),P(at,d,a.x+q[0]+U0[j],q[1]*H0[j]+.04),P(at,d+3,a.x+p[0]+U0[j+1],p[1]*H0[j+1]+.04),P(at,d+3,a.x+q[0]+U0[j+1],q[1]*H0[j+1]+.04),'one',[p[2]*v,p[3]*v,p[4]*v],p[5])}
   // 波がしらの泡と、こぼれるしぶき
   for(let k=0;k<(far?1:3);k++){const q=(ts*1.6+j*.37+k*.333)%1,r=d+((j*1.31+k)%3),p=at(r,a.x-.5-q*2.4+U0[j],H0[j]*(1.0-q*q)+.15);bill(p[0],p[1],p[2],1.5+q*1.3,1.1+q,'puff',[1,1,1],.9*(1-q*q)*a.p,false,j*2+k)}
   if(j%2===0){const p=at(d,a.x-1.5+U0[j],.3);bill(p[0],p[1],p[2],3,1.3,'puff',[.96,1,1],.75*a.p,false,j+ts)}
   if(!far&&j%2){const p=at(d+1,a.x+2.2+Math.sin(j*2.7)*1.2+U0[j],H0[j]*.80+.1);bill(p[0],p[1],p[2],1.8,.5,'puff',[.9,1,1],.45*a.p,false,j)}}break}
 case'vortex':{const d=d0+a.y;for(let j=0;j<96;j++){const h=(j/96+ts*.20)%1,an=-ts*(9-h*3.5)+h*17+(j%3)*2.094,r=.8+h*h*3.9+.15*Math.sin(j*3),p=at(d+Math.sin(an)*r,a.x+Math.cos(an)*r+Math.sin(ts*1.7+h*4)*h*1.2,h*13+.2),s=1.9+h*3.6;bill(p[0],p[1],p[2],s,s*.8,'puff',j%3?[.80,.54,.35]:[.95,.76,.54],.88*(1-h*.8)*(h<.04?h*25:1)*(h>.8?(1-h)*5:1),false,an)}
  for(let j=0;j<18;j++){const h=(j*.137+ts*.35)%1,an=-ts*9+j*1.9,r=1.1+h*3.6,p=at(d+Math.sin(an)*r,a.x+Math.cos(an)*r,h*8+.3);bill(p[0],p[1],p[2],.16,.16,'dot',[.45,.26,.15],1-h)}break}
 case'jet':{const d=d0;if(a.warn)for(let j=0;j<10;j++){const h=(j*.1+ts*1.3)%1,p=at(d+Math.sin(j*2.1)*.7,a.x+Math.cos(j*2.1)*.7,h*2.2*a.f/.42);bill(p[0],p[1],p[2],.22,.22,'dot',[1,.6,.16],-(1-h))}
  else if(a.on){const f=(a.f-.42)/.53,pw=sm(f*6)*sm((1-f)*4);for(let j=0;j<40;j++){const h=(j/40+ts*1.5)%1,s=(.9+h*2.2)*(.7+.3*pw),p=at(d+Math.sin(j*4.1+ts*9)*.25*(1+h*2),a.x+Math.cos(j*3.3+ts*8)*.28*(1+h*2),h*9.5*pw+.1),c=h<.35?[1.1,.86,.40]:h<.7?[1,.46,.10]:[.20,.12,.10];bill(p[0],p[1],p[2],s*1.9,s*2.1,'puff',c,h<.7?-(1.05-h)*pw:(1-h)*1.2*pw,false,j+ts*2)}for(let j=0;j<16;j++){const h=(j*.0625+ts*.9)%1,an=j*2.4,p=at(d+Math.sin(an)*h*3.4,a.x+Math.cos(an)*h*3.4,pw*(7+j%4)*h*(1.5-h)+.3);bill(p[0],p[1],p[2],.22,.22,'dot',[1,.62,.20],-pw*(1.1-h))}}break}
 case'stream':{const B=g.e-g.d;for(let j=0;j<150;j++){const q=((j*47.3+ts*46)%B+B)%B,d=d0+q;if(d<D-6||d>D+150)continue;const f=sm(q/16)*sm((B-q)/16),u=L.streamX(g.d+q,t,ci)+Math.sin(j*2.7+ts*2.2)*(1.4+(j%5)*.25),h=.25+((j*.71)%1)*2.6+Math.sin(ts*3+j)*.3,p=P(at,d,u,h),s=.09+(j%3)*.035,e=P(at,d+.5+(j%4)*.22,u,h);Q(quad,[p[0]-s,p[1],p[2]],[p[0]+s,p[1]+s*.6,p[2]],[e[0]-s,e[1]+s,e[2]],[e[0]+s,e[1]+s*1.6,e[2]],'dot',j%4?[1,.70,.80]:[1,.92,.95],f)}
  for(let j=0;j<7;j++){const q=((j*B/7+ts*60)%B+B)%B,d=d0+q;if(d<D||d>D+140)continue;const f=sm(q/20)*sm((B-q)/20),o=((j*.37)%1-.5)*3.6,h=.5+(j%3)*.6;for(let m=0;m<5;m++){const x=q+m*3,u=L.streamX(g.d+x,t,ci)+o,v=L.streamX(g.d+x+3,t,ci)+o;Q(quad,P(at,d0+x,u-.05,h),P(at,d0+x,u+.05,h+.02),P(at,d0+x+3,v-.05,h),P(at,d0+x+3,v+.05,h+.02),'one',[1,.94,.96],.34*f*Math.sin((m+.5)/5*Math.PI))}}break}
 case'star':{if(race&&race.taken&&race.taken[i+'_'+a.n])break;const d=d0;if(a.f<22)for(let m=0;m<9;m++){const p=at(d+m*.55,a.x+m*.9,1.25+a.h+m*1.7);bill(p[0],p[1],p[2],1.7-m*.16,1.7-m*.16,'dot',[1,.86,.50],-(.8-m*.085))}
  else if(a.on){const q=(a.f-22)/12;if(q<1)for(let m=0;m<14;m++){const an=m/14*TAU,p=at(d+Math.sin(an)*q*3.4,a.x+Math.cos(an)*q*3.4,.3+q);bill(p[0],p[1],p[2],.5,.5,'dot',[1,.88,.55],-(1-q))}const p=at(d,a.x,1.25);bill(p[0],p[1],p[2],4.4,4.4,'dot',[1,.72,.28],-.30);for(let m=0;m<6;m++){const h=(m/6+ts*.5)%1,p=at(d+Math.sin(m*2+ts)*.8,a.x+Math.cos(m*2+ts)*.8,h*3.2);bill(p[0],p[1],p[2],.18,.18,'dot',[1,.95,.75],-(1-h))}}break}
 case'rock':{if(a.y<0)break;const d=b+a.d;for(let j=0;j<12;j++){const q=(j/12+ts*1.2)%1,p=at(d-1-q*4,a.x+Math.sin(j*2.3)*1.9,.25+q*1.3);bill(p[0],p[1],p[2],1.1+q*2.2,1+q*1.7,'puff',[.62,.56,.42],a.h<.6?.50*(1-q):0,false,j)}break}
 case'swing':{const p=at(d0,a.x,14.9);bill(p[0],p[1],p[2],1.8,1.8,'dot',[1,.55,.2],-.5*(Math.sin(ts*8)>0?1:.1));break}
 case'roll':if(g.n==='tractor')for(let j=0;j<8;j++){const q=(j/8+ts*.9)%1,p=at(d0+Math.sin(j*3)*.6,a.x-a.s*(1.5+q*3),.2+q);bill(p[0],p[1],p[2],.8+q*1.6,.8+q*1.2,'puff',[.64,.50,.34],.36*(1-q),false,j)}
  else if(a.h<.35)for(let j=0;j<6;j++){const q=(j/6+ts*2)%1,p=at(d0+Math.sin(j*3),a.x-a.s*(.6+q*2),.15+q*.7);bill(p[0],p[1],p[2],.7+q*1.3,.6+q,'puff',g.n==='snow'?[1,1,1]:[.86,.72,.40],.5*(1-q),false,j)}}});
 // 火山に舞う火の粉
 if(ci===9)for(let j=0;j<46;j++){const B=150,d=D-5+((j*37.7-D)%B+B)%B,h=(j*.37+ts*.16)%1,p=at(d,Math.sin(j*5.3)*15+Math.sin(ts+j)*.8,h*11);bill(p[0],p[1],p[2],.13,.13,'dot',[1,.5,.12],-(1-h)*.9)}}
// 自分の車に起きたことを、言葉にする。[文字, 小さい文字, 良いことか]
const SAY={bale:['干し草!','',0],snow:['雪玉!','',0],tractor:['トラクター!','',0],swing:['つり荷!','',0],jet:['火柱!','',0],rock:['大岩!','',0],wave:['高波!','波がひくまで、左へ流される',0],vortex:['つむじ風!','空中でボタンを押すと、技',1],gate:['鳥居くぐり!','',1],green:['青信号!','',1],red:['赤信号','',0],star:['流れ星!','',1],stream:['花風にのった!','帯の中は速い',1]};
return{list,parts,SAY}})();
