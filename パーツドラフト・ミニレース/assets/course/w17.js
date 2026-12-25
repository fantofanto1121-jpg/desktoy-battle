/* 17 アカシア草原。金色の草と、かさの形のアカシア。ぞうやきりんのいる水場。近道は、水のひいた川ぞこの道 */
World.add(17,k=>{const{BEAST,blades,sm,mixn,n2,rg,K,H,dk,mixc,box,cyl,ball,bar,face,sub,gable,win,door,bud,lump,fine,put,plant,fly,gt,on,step,okS,stones,rock,brush,cp,PRO,SHARE,THATCH}=k,WD='#7A5A3A',TH_='#B0905A',MD='#A8714A';
const leg=(x,z,h,a,b,c)=>{bar([x,0,z],[x,h,z],a,c,{n:8});cyl(x,0,z,a*1.25,a*1.1,.16,dk(c,.6),{n:8})};
// ぞう
K.eleph=BEAST.eleph;
// きりん
K.giraf=BEAST.giraf;
// しまうま
K.zebra=BEAST.zebra;
SHARE.eleph=5;SHARE.giraf=5;SHARE.zebra=5;
// 土のかべの丸い家。とがった草の屋根
K.rond=r=>{const R=2.5+r()*.6,c=dk(MD,.92+r()*.2);cyl(0,-.6,0,R+.1,R,2.9,c,{n:20});for(let i=0;i<4;i++)cyl(0,2.1+i*.72,0,(R+.75)*(1-i*.24),(R+.75)*(1-(i+1)*.24)+.12,.80,dk(TH_,.86+.06*i+r()*.06),{n:20,mt:6});cyl(0,4.95,0,.25,.1,.5,dk(TH_,.8),{n:8});sub(0,0,0,0,()=>{box(0,-.2,R-.02,1.1,2.1,.12,'#3E2A1E');for(const x of[-.62,.62])box(x,-.2,R,.14,2.2,.18,WD,{mt:6})});fine(()=>{for(let i=0;i<18;i++){const a=i/18*6.283;if(Math.abs(Math.sin(a)-1)<.15)continue;const p=[Math.cos(a)*(R+.03),1.2,Math.sin(a)*(R+.03)];ball(p[0],p[1]+(i&1)*.24,p[2],.13,.13,.13,i&1?'#E8D8B8':'#6E3A24',{n:6,k:4})}})};
// 木の上の見はり小屋、または宿
K.lodge=r=>{for(const x of[-3,0,3])for(const z of[-2.4,2.4])bar([x,-1,z],[x,3,z],.17,WD,{n:6,mt:6});box(0,3,0,8,.2,7,'#9A7A50',{mt:6});box(0,3.2,-.6,6,2.5,4.4,'#C0A070',{mt:6,no:'tu'});k.hip(5.7,6,4.6,2.6,2.6,TH_,{ov:1.1,mt:6});for(const x of[-1.8,1.8])win(x,3.9,1.6,1.3,1.2,WD);sub(0,3.2,0,0,()=>door(0,1.6,1.1,2.0,WD));k.railing(-4,4,3.2,3.4,WD);for(let i=0;i<9;i++)box(3.2,2.7-i*.33,3.8+i*.36,1.4,.1,.4,'#9A7A50',{mt:6})};
// 白あり塚
K.termt=r=>{const h=1.6+r()*2;for(let i=0;i<5;i++){const a=r()*6,q=i?.5*r()+.2:0;cyl(Math.cos(a)*q,-.3,Math.sin(a)*q,.62-i*.05,.13,h*(i?.45+r()*.4:1),dk('#9E5E38',.85+r()*.25),{n:8})}};
// 草原を見てまわる車
K.jeep=r=>{const c='#A89A6E';box(0,.55,0,1.8,.7,4.2,c,{mt:1});box(0,1.25,1.2,1.7,.25,1.6,dk(c,.95),{mt:1});for(const s of[-1,1])for(const z of[-1.3,1.35])k.wheel(s*.85,.45,z,s,.45);for(const x of[-.8,.8])for(const z of[-1.9,.4])bar([x,1.2,z],[x,2.3,z],.045,'#3A3A32',{n:5});box(0,2.3,-.75,1.9,.09,2.6,'#C8BC90');for(const z of[-1.5,-.4]){box(0,1.1,z,1.5,.5,.4,'#5A4A34');for(const x of[-.4,.4]){ball(x,1.75,z+.1,.2,.3,.17,['#C8B890','#6E7A4E','#A85A3A'][r()*3|0],{n:8,k:5});ball(x,2.1,z+.1,.13,.15,.13,'#A8744E',{n:8,k:5})}}cyl(0,1.0,-2.2,.38,.38,.2,'#22201C',{n:12})};
// 保護区の門。丸太と草の屋根、角のかざり
K.savg=(r,c)=>{const R=c.R;for(const s of[-1,1]){for(const[x,z]of[[.4,-1],[.4,1],[2.4,-1],[2.4,1]])bar([s*(R+x),-1,z],[s*(R+x),6.6,z],.24,WD,{n:8,mt:6});box(s*(R+1.4),-.6,0,3,2.4,2.8,'#A88A66',{mt:8})}for(const z of[-1,1]){bar([-R-2.8,6.5,z],[R+2.8,6.5,z],.25,WD,{n:8,mt:6});bar([-R-2.8,5.2,z],[R+2.8,5.2,z],.18,WD,{n:8,mt:6})}for(let x=-R;x<=R;x+=1.4)for(const z of[-1,1])bar([x,5.2,z],[x+.7,6.5,z],.08,WD,{n:5});gable(6.8,R*2+5.6,2.6,1.8,TH_,{wall:WD,wm:6,ov:.8,mt:6});for(const z of[-1.35,1.35]){ball(0,5.5,z,.42,.6,.2,'#E8DCC0',{n:12,k:7});for(const s of[-1,1]){bar([s*.3,5.8,z],[s*1.3,6.2,z],.12,'#CDBB94',{n:6});bar([s*1.3,6.2,z],[s*1.5,7.0,z],.07,'#CDBB94',{n:6})}}};
return{th:{el:[0],wy:-99,low:['tuftg','tuftg','tuftg','bush1','rocko'],tree:['acacia','tuftg','tuftg','tuftg','bush1'],dn:[.95,.30,.70,.45],far:.22,
 hill:(x,z,D,U,b)=>{const q=sm((D-13)/60),f=sm((D-130)/240);return b+q*(1.2+2.6*n2(x/80,z/80))+f*(8+22*rg(x/260,z/260))}},vg:[1.3,.05,1.1,1.3],xf:{stand:[[8,60]]},pn:[588,1882],
look:{top:[.20,.44,.76],hor:[.94,.86,.70],sun:[1.20,1.00,.74],amb:[.56,.54,.54],side:[.66,.52,.24],kerb:[[.72,.36,.16],[.94,.90,.80]],rock:[.62,.46,.32],dir:[-.60,.42,.44],w:[[.42,.48,.36],[.22,.28,.24]],air:[[1,.86,.56],.05,.8,.3],dust:[.78,.52,.32],mudc:[.44,.26,.16],dt:[.47,.34,.23],tar:[.44,.40,.36],gp:[5,1,0,9],ga:[.52,.40,.20],gb:[.62,.54,.28],cm:[0,0,0,0],flag:['#B8582E','#F0E2C0','#4E6A3E','#D8A23A']},
sky:{b:[1.6,1.1,.40,46],s:[.2,1,.45,34],lit:[1,.96,.88],shd:[.72,.70,.76],gw:[1,.88,.60],gk:.75,cs:[.34,.58],cp:[7,.3],ms:[.14,-1,6],gs:[.99,.99,1],gh:[1.05,1.01,.90],st:1.10,bl:.36},vc:{g:['#8A6E2A','#C4A04A','#ECD48A'],f:['#D8582E','#F0C040'],k:['dot','susuki']},bird:[10,1.1,[.30,.24,.20],[.16,.13,.12],26,3.4],
sc:({r})=>{const herd=(n,N,a,b,f)=>{for(let i=0;i<N;i++){const d=a+r()*(b-a),s=r()<.5?-1:1;put(d,s*(18+r()*f),n,{rad:1.4,yaw:r()*6,k:.8+r()*.3})}};herd('eleph',14,240,460,26);herd('giraf',16,120,520,34);herd('zebra',30,100,540,30);herd('giraf',10,880,1180,34);herd('zebra',26,880,1190,28);herd('eleph',8,960,1160,30);for(const[a,b,u]of[[74,120,26],[880,960,-27],[1100,1190,28]])for(let d=a;d<b;d+=9){put(d,u+r()*3,'rond',{rad:3});if(r()<.7)put(d+4,u*1.35+r()*5,'rond',{rad:3})}for(const[d,u]of[[200,34],[500,-36],[1020,36]])put(d,u,'lodge',{rad:5});for(let i=0;i<40;i++)put(80+r()*1110,(r()<.5?-1:1)*(16+r()*24),'termt',{rad:.9});for(const[d,u]of[[160,18],[330,-19],[470,19],[930,18],[1060,-19]])put(d,u,'jeep',{rad:2.2,yaw:1.2+r()});for(let i=0;i<26;i++)plant(80+i*43,(r()<.5?-1:1)*(17+r()*9),'acacia',1.0+r()*.4);gt(500,'savg');for(let d=880;d<960;d+=3)put(d,-16,'fence',{rad:.2,along:1,yaw:Math.PI/2,c:WD});fly('balloon',300,-110,44);fly('balloon',420,100,36);fly('balloon',1080,-90,52)},
cut:{flat:0,trees:['acacia','bush1'],cw:[.10,17,14],cs:{c1:'#8E6A48',rp:WD},clr:({s,f,r,n})=>s>40&&s<n-36&&f<15+r,
 h:({f,dn,e0,nw,nz,s,o})=>dn*(1-sm((f-8.4-2.4*nw-.8*nz)/4.2))+(.5+1.2*nw)*sm((f-12)/12)*e0+dn*.13*sm((f-4)/2)*(1-sm((f-8)/2)),
 // 川ぞこの坂にそって流れる、くるぶしほどの浅い水。両はしは底より下げて、岸に自然に消えるようにする
 pool:({pool,E,hf})=>pool(86,154,56*hf,-15,15,30,s=>E(s,Logic.lerpT(Logic.CUT[17].Y,s)-.14)+.28*sm((s-91)/12)*(1-sm((s-137)/12)),s=>.30),
 spr:({r,K,p})=>{for(let d=36;d<K.n-34;d+=1.7)for(const S of[-1,1])for(let j=0;j<3;j++)if(r()<.75)p(d+r(),S*(12.4+j*2.6+r()*2),r()<.86?'tuftg':'bush1',.9+r()*.6);for(let i=0;i<11;i++)p(50+i*18+r()*8,(i&1?-1:1)*(15+r()*5),'acacia',1+r()*.3)},
 side(r,o,E){stones(r,o,'#8E6E50',.30,6.8);step(o,4,d=>{for(const S of[-1,1]){if(r()<.35&&okS(d,S*10)&&d>60&&d<k.CC.e-60)on(o,d,S*(9.6+r()),()=>{blades(r,12,.9,'#A08C54',.3)})}});
  E(76,d=>on(o,d,7.6,()=>{bar([-2.2,.3,-.6],[2.0,.55,.9],.30,'#8E7A5E',{n:9,mt:6});bar([1.2,.5,.6],[1.8,1.5,1.6],.13,'#8E7A5E',{n:6,mt:6});bar([.2,.4,.2],[.1,1.2,-.9],.10,'#8E7A5E',{n:6,mt:6})}));E(172,d=>on(o,d,-7.8,()=>{bar([-1.8,.25,1],[1.6,.4,-1.4],.27,'#84705A',{n:9,mt:6});bar([-1,.3,.6],[-1.6,1.2,.1],.10,'#84705A',{n:6,mt:6})}));
  for(const[q,x,n]of[[104,-15,'eleph'],[112,-18,'eleph'],[128,16,'zebra'],[133,17.5,'zebra'],[138,-17,'giraf'],[196,18,'giraf'],[70,-17,'zebra']])E(q,d=>on(o,d,x,()=>K[n](r),x>0?-Math.PI/2:Math.PI/2));
  step(o,1,d=>{if(d>90&&d<150&&r()<.5)for(const S of[-1,1])if(okS(d,S*9))on(o,d,S*(8.6+r()*1.8),()=>{blades(r,16,1.35,'#8E8C4C',.34)})})}},
}});
