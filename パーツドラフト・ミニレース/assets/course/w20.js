/* 20 オーロラ氷原。夜の雪と氷、観測の基地、明かりのともる小屋。近道は、氷河の大きな割れ目を、2回とびこえる */
World.add(20,k=>{const{sm,mixn,n2,rg,K,H,dk,mixc,box,cyl,ball,bar,face,sub,gable,win,door,bud,lump,fine,put,plant,fly,gt,on,step,okS,stones,rock,cp,gp,ca,cy,yw,sheet,PRO,SHARE,NLT}=k,IC='#A8D0EC',IC2='#5E9CCC',SN='#E6EEF8',GL='#FFD48A';
// 氷のかたまり。とがった柱の集まり
K.iceb=(r,o={})=>{const S=o.s||1,n=3+(r()*3|0);// 割れて押し上げられた氷のかたまり。平らな割れ口と、上につもった雪
 for(let i=0;i<n;i++){const a0=r()*6.283,q=i?(1.0+r()*1.1)*S:0,h=(i?.7+r()*1.3:2.0+r()*1.1)*S,w=(i?.7+r()*.6:1.15+r()*.5)*S,x=Math.cos(a0)*q,z=Math.sin(a0)*q,lx=(r()-.5)*.5,lz=(r()-.5)*.5,sx=(r()-.5)*.8,sz=(r()-.5)*.8,P=[];const m=5+(r()*2|0);for(let k_=0;k_<m;k_++)P.push([(k_+(r()-.5)*.55)/m*6.283,w*(.62+r()*.42),-.12+r()*.5]);
  const N=k.LT<.7?14:22,L=k.LT<.7?4:6,R=(a,t)=>{let b=w*1.5;for(const[A,D,T]of P){const c=Math.cos(a-A);if(c>.12)b=Math.min(b,D*(1-T*t)/c)}return b*(1+.05*n2(a*2.3+i*5,t*4))},G=[];
  for(let j=0;j<=L+2;j++){const t=Math.min(1,j/L),e=j<=L?1:j===L+1?.86:0,A=[];for(let g=0;g<=N;g++){const a=g/N*6.283,b=R(a%6.283,t)*e,X=Math.cos(a)*b,Z=Math.sin(a)*b;A.push([x+X+lx*h*t,-.35+(h+.35)*t+(sx*X+sz*Z)*t*.55+(j>L?.07*S:0),z+Z+lz*h*t])}G.push(A)}
  sheet(G,1,(j,g)=>j>L?dk(SN,1):mixc(IC2,'#D6ECF8',Math.max(0,Math.min(1,.12+.62*j/L+.42*n2(g*.7+i*3,j*.8)))),16,(j,g)=>j===0?.62:j>L?1:.84+.16*j/L)}
 ball(0,-.28,0,2.5*S,.55*S,2.3*S,SN,{n:14,k:6});for(let i=0;i<3;i++){const a=r()*6.283;sub(Math.cos(a)*2.1*S,0,Math.sin(a)*2*S,r()*6,()=>lump((.2+r()*.25)*S,v=>mixc(IC2,'#E4F2FA',Math.min(1,.5+(v-.6)*.9)),{n:8,k:6,b:.26,s:2}))}};
// 雪のブロックを積んだ家。入り口から明かりがもれる
K.iglu=()=>{ball(0,-.1,0,2.7,2.5,2.7,SN,{half:1,n:20,k:8});fine(()=>{for(let j=1;j<5;j++){const y=j*.5,q=Math.sqrt(Math.max(0,1-(y/2.4)**2))*2.72;for(let i=0;i<20;i++){const a=i/20*6.283,b=a+.314;bar([Math.cos(a)*q,y,Math.sin(a)*q],[Math.cos(b)*q,y,Math.sin(b)*q],.022,'#A8BCD4',{n:3});if((i+j)%2){const y2=y+.5,q2=Math.sqrt(Math.max(0,1-(y2/2.4)**2))*2.72;bar([Math.cos(a)*q,y,Math.sin(a)*q],[Math.cos(a)*q2,y2,Math.sin(a)*q2],.022,'#A8BCD4',{n:3})}}}});for(let i=0;i<7;i++){const a=i/7*3.1416,b=(i+1)/7*3.1416,f=(t,e,z)=>[Math.cos(t)*e,Math.sin(t)*e*1.15,z];face(f(a,1.15,3.6),f(b,1.15,3.6),f(a,1.15,2.0),f(b,1.15,2.0),SN);face(f(a,.82,3.62),f(b,.82,3.62),f(a,1.15,3.6),f(b,1.15,3.6),'#C8D8EA')}ball(0,0,3.3,.80,.92,.05,GL,{mt:3,n:14,k:8,half:1})};
// 丸太の小屋。雪の屋根、明るい窓
K.hytte=r=>{const w=6.8,c=['#6E4630','#7E2E26','#4A4038'][r()*3|0];box(0,-.6,0,w+.4,1.0,6,'#7E8898',{mt:8});box(0,.4,0,w,2.8,5.6,c,{mt:6,no:'tu'});gable(3.2,w,5.6,2.7,SN,{wall:c,wm:6,ov:.7,mt:0,t:.34});for(const x of[-2,2]){box(x,1.2,2.83,1.4,1.2,.04,GL,{mt:3});box(x,1.2,2.86,.08,1.2,.05,SN);box(x,1.76,2.86,1.4,.08,.05,SN);for(const q of[-.74,.74])box(x+q,1.15,2.86,.1,1.3,.07,SN)}box(0,3.9,2.83,.8,.8,.04,GL,{mt:3});door(0,2.8,1,2,'#3A2A22',{fr:SN});sub(w/2,0,0,Math.PI/2,()=>{box(0,1.2,.03,1.4,1.2,.04,GL,{mt:3});box(0,1.2,.06,.08,1.2,.05,SN)});k.chim(-1.8,4.6,-.6,1.5,'#6A6A70');box(-1.8,6.5,-.6,1.0,.2,.8,SN)};
// 観測の基地。脚の上の赤い箱、丸いアンテナ
K.isbase=()=>{const ST='#8A94A4',R='#B23628',DK_='#3A4454';for(const x of[-7.6,-2.8,2.8,7.6])for(const z of[-1.7,1.7]){bar([x,-1,z],[x,2.0,z],.15,ST,{n:8,mt:1});box(x,-.3,z,.7,.4,.7,'#6A7484')}for(const z of[-1.7,1.7])for(const x of[-7.6,2.8])bar([x,.2,z],[x+4.8,1.9,z],.05,ST,{n:4,mt:1});
  for(let i=0;i<3;i++){const x=-5.6+i*5.6,c=i===1?'#D8DEE8':R;box(x,1.72,0,5.3,.32,4.7,DK_,{mt:1});box(x,2,0,5.2,3,4.6,c,{mt:9});for(const e of[-1,1])for(const z of[-1,1])box(x+e*2.56,2,z*2.27,.18,3.02,.18,dk(c,.7),{mt:1});box(x,4.9,0,5.5,.2,4.9,DK_,{mt:1});box(x,5.1,0,5.34,.16,4.74,SN);ball(x,5.2,0,2.5,.24,2.2,SN,{half:1,n:18,k:5});
    // 窓は、わくと、まん中のさん
    for(const z of[-1,1])for(const q of[-1.4,0,1.4]){if(i===1&&z>0&&q===0)continue;box(x+q,3.12,z*2.32,1.14,1.16,.1,'#2C343F');box(x+q,3.2,z*2.36,.96,1.0,.06,GL,{mt:3});box(x+q,3.2,z*2.40,.05,1.0,.04,'#2C343F');box(x+q,3.02,z*2.4,1.24,.09,.2,SN)}
    if(i<2)box(x+2.8,2.2,0,.6,2.5,3.4,DK_,{mt:9})}
  // 入口: 戸、ひさしの明かり、台と階段と手すり
  box(0,2.05,2.33,1.24,2.3,.1,'#2C343F');box(0,2.08,2.38,1.04,2.16,.08,'#C8762A',{mt:1});box(0,3.4,2.43,.4,.44,.03,GL,{mt:3});bar([.36,3,2.44],[.36,3.3,2.44],.03,ST,{n:4});box(0,4.45,2.7,1.7,.1,.9,DK_,{mt:1});box(0,4.36,2.62,.5,.08,.16,GL,{mt:3});
  box(0,1.86,3.05,2.2,.12,1.4,ST,{mt:1});for(let i=0;i<8;i++)box(0,1.62-i*.3,3.9+i*.32,1.6,.08,.34,ST,{mt:1});for(const s of[-.86,.86]){bar([s,2.9,3.7],[s,.75,6.1],.04,ST,{n:4});bar([s,1.9,3.7],[s,2.9,3.7],.04,ST,{n:4});bar([s,-.3,6.1],[s,.75,6.1],.04,ST,{n:4});bar([s,1.86,3.7],[s,-.45,6.2],.06,DK_,{n:4})}
  // 屋根の上: レーダーの丸いおおい、通気筒、風速計の柱
  cyl(5.6,5.2,0,.9,.75,.9,ST,{n:14,mt:1});ball(5.6,7.6,0,1.9,1.9,1.9,'#EEF2F8',{n:20,k:14});
  for(const[x,z]of[[-1.4,-1],[1.3,-1.2],[-4.4,-1.2]]){cyl(x,5.1,z,.17,.17,.9,ST,{n:8,mt:1});cyl(x,6,z,.32,.06,.22,DK_,{n:8,mt:1})}
  bar([-6.6,5,0],[-6.6,12,0],.07,'#C8D0DC',{n:5});for(const y of[7,8.6,10.2])bar([-7.4,y,0],[-5.8,y,0],.03,'#C8D0DC',{n:4});for(const e of[[-9,0,3.2],[-9,0,-3.2],[-4.2,4.9,0]])bar([-6.6,10.6,0],e,.015,'#5A6474',{n:3});ball(-6.6,12.1,0,.13,.13,.13,'#FF5A3A',{mt:3,n:8,k:5})};
// となかい
K.tonak=k.BEAST.rein;
// 氷をくみ上げた門。中に明かり
K.icegate=(r,c)=>{const R=c.R,n=17,H_=8.6,pt=(t,k)=>{const a=t*Math.PI,q=Math.max(0,Math.sin(a));return[Math.cos(a)*(R+.6+k*1.9),(t<=0||t>=1?-1.2:Math.pow(q,.62)*(H_-.4+k*1.7))]};
 const Q=(a,b,e,f,o,col)=>{const u=[0,1,2].map(i=>a[i]-b[i]),v=[0,1,2].map(i=>e[i]-a[i]),N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(N[0]*o[0]+N[1]*o[1]+N[2]*o[2]<0)face(b,a,f,e,col,16);else face(a,b,e,f,col,16)};
 // 切り出した氷を、すき間なく積んだアーチ。1つずつ、厚みと色を少し変える
 for(let i=0;i<n;i++){const z=1.05+.16*Math.sin(i*4.7),o=1+.09*Math.sin(i*2.9),col=mixc(IC2,'#EAF6FF',.5+.4*Math.sin(i*3.3)),A=pt(i/n,0),B=pt((i+1)/n,0),C=pt(i/n,o),D=pt((i+1)/n,o),f=(p,s)=>[p[0],p[1],s*z],m=[(A[0]+B[0]+C[0]+D[0])/4,(A[1]+B[1]+C[1]+D[1])/4],w=(p,q)=>[(p[0]+q[0])/2-m[0],(p[1]+q[1])/2-m[1],0];
  for(const s of[-1,1])Q(f(A,s),f(B,s),f(C,s),f(D,s),[0,0,s],col);Q(f(A,1),f(A,-1),f(B,1),f(B,-1),w(A,B),dk(col,.86));Q(f(C,1),f(C,-1),f(D,1),f(D,-1),w(C,D),mixc(col,SN,.6));Q(f(A,1),f(A,-1),f(C,1),f(C,-1),w(A,C),dk(col,.9));Q(f(B,1),f(B,-1),f(D,1),f(D,-1),w(B,D),dk(col,.9))}
 // 上につもった雪と、あしもとの灯り
 for(let i=4;i<n-3;i++){const p=pt((i+.0)/n,1.04);ball(p[0],p[1]-.05,0,1.05,.30,1.05,SN,{n:10,k:6})}
 for(const s of[-1,1]){for(const[x,z,a]of[[2.0,1.2,.9],[.9,1.5,.6],[2.7,-.9,1.0]])ball(s*(R+x),-.1,z,a*1.5,a*.8,a*1.3,SN,{n:12,k:7});bar([s*(R+.5),4.4,1.2],[s*(R+.1),4.4,1.5],.04,'#3A3A40',{n:4});box(s*(R+.1),3.66,1.5,.34,.5,.34,GL,{mt:3});box(s*(R+.1),4.16,1.5,.44,.10,.44,'#3A3A40')}};
NLT.hytte=[3,3.6];NLT.iglu=[1,3];NLT.isbase=[3.5,6];SHARE.hytte=6;SHARE.iceb=8;PRO.add('iceb');
return{th:{el:[0],wy:-99,low:['pine','rock3'],tree:['pine','pine1','pine'],dn:[.12,.22,.28,.4],far:.5,
 hill:(x,z,D,U,b)=>{const q=sm((D-13)/50),f=sm((D-70)/210);return b+q*(2+3.6*n2(x/60,z/60))+f*(14+38*rg(x/170,z/170))}},vg:[.10,0,.2,.6],xf:{stand:[[8,60]],stk:'stake'},pn:[478,1277],
look:{cls:3,night:1,top:[.020,.045,.13],hor:[.13,.26,.38],cloud:[.12,.18,.30],sun:[.42,.54,.76],amb:[.33,.42,.60],side:[.78,.86,.98],kerb:[[.16,.42,.58],[.92,.95,.98]],rock:[.34,.52,.70],ice:1,dark:.30,dir:[-.44,.46,.70],w:[[.60,.80,.94],[.26,.50,.70]],air:[[.95,1,1],.06,.7,.25],dust:[.86,.92,1],mudc:[.50,.58,.68],tint:[.70,.80,.98],cm:[4,5.6,0,0],flag:['#2E6A94','#E6EEF8','#4FB89A','#E6EEF8']},
sky:{b:[2.2,.5,.30,24],s:[.2,.6,.5,28],lit:[.36,.46,.66],shd:[.08,.12,.24],gw:[.36,.50,.70],gk:.4,cs:[.22,.58],cp:[14,.2],ms:[.30,-2,8],gs:[.95,.99,1.07],gh:[1,1.02,1],ex:1.3,st:1.08,bl:.62,au:1.0},vc:{g:['#8A9AAA','#C8D4E0','#F0F4FA'],f:['#FFFFFF'],k:['dot']},bird:null,
sc:({r})=>{for(const[d,u]of[[130,30],[176,-30],[212,30],[430,-31],[476,31],[520,-30],[1060,30],[1100,-30],[1140,31],[1178,-30]])put(d,u,'hytte',{rad:5});for(const[d,u]of[[300,40],[640,-42],[1030,-44]])put(d,u,'isbase',{rad:8});for(let i=0;i<16;i++)put(90+i*70,(i&1?-1:1)*(19+r()*8),'iglu',{rad:3});for(let i=0;i<64;i++)put(74+r()*1120,(r()<.5?-1:1)*(17+r()*r()*40),'iceb',{rad:2,s:.6+r()*.9});for(let i=0;i<30;i++)put(80+r()*1110,(r()<.5?-1:1)*(18+r()*24),'tonak',{rad:1,yaw:r()*6});for(let d=70;d<1194;d+=24)put(d,(d/24|0)%2?13.9:-13.9,'torch',{rad:.3});for(let d=82;d<1194;d+=48)put(d,(d/48|0)%2?-14.2:14.2,'lamp2',{rad:.3});gt(230,'icegate');gt(480,'icegate');for(let i=0;i<12;i++)put(100+i*92,(i&1?1:-1)*(15+r()*3),'snowman',{rad:.8})},
cut:{flat:1,cs:{c1:'#C8DCF0',f:['#B8D0E8','#F0F6FC'],rp:'#5A6A7A'},trees:['pine','pine1'],cw:[.16,17,14],clr:({s,o,f,r,n})=>s>40&&s<n-34&&(f<13+r||s>76&&s<110||s>152&&s<186),wood:d=>d>76&&d<110||d>152&&d<186,
 h:({s,o,f,h,e0,nw,nz,n})=>{const w=1.6*n2(o/7,3)+.8*n2(o/2.6,9),v=f<5.6?0:w*sm((f-5.6)/4),g=(a,b)=>sm((s-a-v)/.9)*sm((b+v-s)/.9)*(1-sm((f-30-2*nz)/5)),q=Math.max(g(82,103.5),g(158,179.5)),d0=(1.2+1.6*nw)*sm((f-10)/14)*e0;return f<5.4?h:mixn(Math.max(h,0)*(1-sm((f-5.4)/7))+d0,-9.5-3*nw,q)},
 side(r,o,E){const C=k.CC;for(const[a,b]of[[82,103.5],[158,179.5]])for(const e of[a,b])E(e,d=>{for(const S of[-1,1])for(let i=0;i<3;i++){const x=S*(7+i*6+r()*3);if(okS(d,x))[-2.8,2.8].every(e_=>okS(d+(e===a?-2.4:2.6),x+e_))&&on(o,d+(e===a?-2.4:2.6),x,()=>K.iceb(r,{s:.32+r()*.45}),r()*6)}
   // 割れ目の青い氷のかべ
   const n=64,m=7,G=[],w=e===a?1:-1,X=i=>-36+i*72/n,ed=Array.from({length:n+1},(_,i)=>{const x=X(i),y0=gp(o,e-w*3,x)[1];let d=e-w*2.4;while(Math.abs(d-e)<5.5&&gp(o,d,x)[1]>y0-2.2)d+=w*.3;return[d,y0,Math.abs(d-e)>=5.5]});
   // となりの列と急にずれないよう、前に出ている方へなめらかにつなぐ。落ちこみのない所は地面の下へ
   const eD=ed.map(([d,,no])=>no?e-w*2.4:d),D2=eD.map((_,i)=>{let q=-1e9;for(let z=-6;z<=6;z++){const v=eD[Math.max(0,Math.min(n,i+z))];q=Math.max(q,v*w-Math.abs(z)*.42)}return q*w}),dn=ed.map((_,i)=>{let c=0;for(let z=-1;z<=1;z++)c+=ed[Math.max(0,Math.min(n,i+z))][2]?1:0;return c/3});
   for(let j=-1;j<=m;j++){const t=Math.max(0,j)/m,mid=x=>1-sm((Math.abs(x)-5.2)/.9);G.push(ed.map(([d1,y0],i)=>{const d=j<0?eD[i]:D2[i],x=X(i),q=(.5+n2(x/2.1+e,t*2.6))*1.7+n2(x/.9,t*5+e)*.35,dd=j<0?-3.6-.7*n2(x/1.9,e):.75+t*1.6+1.5*sm(t*2.2)+Math.max(0,q)*Math.min(1,t*4),p=ca(o,d+w*dd,x),g=j<0?gp(o,d-w*(3.6+.7*n2(x/1.9,e)),x)[1]:j<1?Math.max(gp(o,eD[i]-w*2.6,x)[1],gp(o,eD[i]-w*1.2,x)[1]):0;return[p[0],j<0?g-.03-.3*mid(x)-1.2*dn[i]:j===0?g+.07-.42*mid(x)-1.2*dn[i]:y0-t*9.6+.35*n2(x/1.7,j*1.9)-1.2*dn[i],p[2]]}))}
   sheet(G,e===a?-1:1,(j,i)=>mixc('#CFE8F8','#1C4C80',Math.min(1,Math.max(0,(j-1)/m*.9+.35*n2(i*.5,j*.8+e)))),16,(j)=>1-.5*Math.max(0,j-1)/m);
   // ふちの後ろの、下りはじめる地面をおおう雪
   const S_=[8.2,6.2,4.2,2.6,1.3,-.5].map((q,j)=>ed.map(([,y0],i)=>{const x=X(i),z=q+(j<3?1.1*n2(x/2.7,e+j):0),D_=j>4?D2[i]+w*.62:eD[i]-w*z,p=ca(o,D_,x);let g=gp(o,D_,x)[1];if(j)for(const c of[-1.4,0,1.4])g=Math.max(g,gp(o,D_-w*1.2,x+c)[1]);if(j>2)g=Math.max(g,gp(o,eD[i]-w*2.6,x)[1]-(j-3)*.10);const md=1-sm((Math.abs(x)-6.2)/1.6);return[p[0],g+(j?.12+.06*n2(x/1.3,j*3):-.12)-(j>3?1.5:.9)*md-1.2*dn[i],p[2]]}));
   sheet(S_,e===a?-1:1,()=>dk('#E9F1FA',1),0,1)});
   // 割れ目の底。くだけた氷
   for(const[a,b]of[[82,103.5],[158,179.5]])E(a+10,()=>{const F=[],N=26,yf=Math.min(gp(o,(a+b)/2,0)[1],ca(o,(a+b)/2,0)[1]);for(let j=0;j<=14;j++){const d=mixn(a-.3,b+.3,j/14),R=[];for(let i=0;i<=N;i++){const x=-27+i*54/N,p=ca(o,d,x);R.push([p[0],yf+1.05+1.0*Math.max(0,n2(x/2.3+a,d/2.1))+.5*n2(x/.9,d/.9)+(j===0||j===14?3.4:j===1||j===13?1.7:0),p[2]])}F.push(R)}sheet(F,1,(j,i)=>mixc('#1E4E80','#8FC0E2',.35+.5*n2(i*.7,j*.6+a)),16,.55)});
  stones(r,o,'#D4E2F0',.16,8);step(o,16,d=>{if(d>56&&d<C.e-50&&!(d>76&&d<110||d>152&&d<186))for(const S of[-1,1])[-2.8,2.8].every(e_=>okS(d,S*8.6+e_))&&on(o,d,S*8.6,()=>K.iceb(r,{s:.35+r()*.4}),r()*6)});E(130,d=>on(o,d,14,()=>K.iglu()))}},
}});
