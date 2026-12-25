'use strict';
/* 走りの演出。マフラーの炎、タイヤの煙、土ぼこり、火花、着地。
   car() が車ごとに粒と炎を出し、draw() が描く。炎と粒の出る所は、R3.pose() で車体と同じ姿勢から求めるので、跳んでも傾いてもずれない。
   煙は日の光と影を受ける(race3d.js の smk)、炎は立体(flm)。輪や帯のような、絵にかいた線は使わない */
const Fx=(()=>{
const R=Math.random,TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,MAX=620;
const HOT=[[1,.95,.86],[1,.86,.52],[1,.60,.16],[1,.30,.08]];
let parts=[],ribs=new Map(),fl=[],heat=null;
const reset=()=>{parts=[];ribs=new Map();fl=[];heat=null};
let HB=0;   // 近道の床の高さ。粒は、この高さで地面に当たる
const emit=p=>{if(parts.length<MAX){p.t=0;p.fl=HB;parts.push(p)}};
// 火花: 細く、白から赤へ冷えて消える。地面ではねる
const spark=(d,u,h,vd,vu,vh,l=.45,z=.016,c=null)=>emit({k:0,d,u,h,vd,vu,vh,g:9.8,z:z*1.35,l:l*(.6+R()*.8),c});
// 煙: z ははじめの半径、zg は1秒にふくらむ量
const smoke=(d,u,h,vd,vu,vh,c,z=.3,zg=1.8,l=.9,a=.5)=>emit({k:1,d,u,h,vd,vu,vh,g:0,z,zg,l:l*(.8+R()*.4),c,a,s:R()*9,r:R()*6,rv:(R()-.5)*1.6});
// 土や石のかけら
const chip=(d,u,h,vd,vu,vh,c,z=.05,l=.8)=>emit({k:2,d,u,h,vd,vu,vh,g:12,z,l,c,r:R()*6,rv:(R()-.5)*22});
// うすい筋(つばさの先の水蒸気、前の車の風)
function trail(key,d,u,h,o){let a=ribs.get(key);if(!a)ribs.set(key,a=[]);const L=a[a.length-1],n={d,u,h,t:0,...o};if(L&&!L.end&&Math.hypot(d-L.d,u-L.u)<.55)return;n.st=!L||L.end||L.t>.16||Math.hypot(d-L.d,u-L.u)>7;a.push(n)}
const cut=key=>{const a=ribs.get(key);if(a&&a.length)a[a.length-1].end=1};
// 仕掛けごとの、飛び散る物
const BURST={tractor:(d,u,v)=>{for(let i=0;i<46;i++)chip(d+R()*2,u+(R()-.5)*2,.5+R()*1.8,v*.7+(R()-.3)*14,(R()-.5)*13,2+R()*6,i%3?[.80,.64,.32]:[.62,.48,.22],.03+R()*.05,1);for(let i=0;i<12;i++)smoke(d+1,u+(R()-.5)*2,.8,v*.5,(R()-.5)*6,.8+R()*1.6,[.74,.64,.44],.6,2.6,.9,.5);for(let i=0;i<14;i++)spark(d+2,u,.7,v*.4+(R()-.5)*12,(R()-.5)*12,2+R()*5)},
 rock:(d,u,v)=>{for(let i=0;i<34;i++)chip(d+2,u+(R()-.5)*2,.4+R()*1.6,v*.4+(R()-.5)*13,(R()-.5)*13,2+R()*6,i%2?[.50,.47,.38]:[.34,.32,.27],.04+R()*.09,1);for(let i=0;i<14;i++)smoke(d+2,u+(R()-.5),.8,v*.35,(R()-.5)*7,1+R(),[.60,.55,.46],.7,2.8,1,.6)}};
BURST.tug=BURST.ptrain=(d,u,v)=>{for(let i=0;i<30;i++)spark(d+2,u+(R()-.5)*2,.6+R(),v*.45+(R()-.5)*14,(R()-.5)*13,2+R()*6);for(let i=0;i<16;i++)chip(d+1,u+(R()-.5)*2,.5+R(),v*.6+(R()-.4)*12,(R()-.5)*11,2+R()*4,i%2?[.62,.60,.56]:[.20,.21,.24],.03+R()*.05,1)};
/* ブーストの演出。c: [芯, 中ほど, 外がわ, 口もと]、L 長さ、R 太さ、dia しま、blue 口もとの色の短さ、ほかは足す物 */
const ST=[
 {c:[[1,.93,.70],[1,.52,.13],[.74,.13,.02],[.28,.40,1]],k:1,L:1,R:1,dia:.25,blue:8},
 {c:[[.95,.95,.96],[.52,.62,.86],[.17,.22,.46],[.58,.70,.95]],k:.62,L:1.35,R:.92,dia:1.3,blue:3},
 {c:[[.93,1,.92],[.44,.74,.56],[.10,.30,.22],[.48,.78,.70]],k:.8,L:.95,R:1,dia:.1,blue:6,sm:[.76,.88,.82]},
 {c:[[1,.94,.90],[1,.56,.58],[.70,.18,.28],[.72,.48,.86]],k:.85,L:1,R:1,dia:.15,blue:7,petal:[[1,.80,.86],[.98,.68,.76]]},
 {c:[[1,.95,.76],[1,.70,.24],[.66,.30,.03],[1,.82,.50]],k:.8,L:1.05,R:.95,dia:.4,blue:9,glit:1},
 {c:[[1,.95,.80],[1,.62,.22],[.74,.20,.03],[.9,.8,.7]],k:1,L:.7,R:.9,dia:0,blue:9,shower:1},
 {c:[[.96,.96,1],[.58,.58,.88],[.20,.19,.44],[.68,.70,.95]],k:.62,L:.95,R:.9,dia:.5,blue:5,arc:1},
 {c:[[.90,.98,.62],[1,.62,.18],[.70,.12,.12],[.26,.42,.92]],k:.72,L:1.3,R:1,dia:0,blue:2.6},
 // ここから、くじで出る演出。sm 煙の色、sa [太さ, ふくらみ, 長さ, こさ]、petal 舞う物の色、pz 大きさ、pn 量、sh 光り方、emb 火の粉の量、grit 砂つぶ、pop 息つぎ、up 上へ立つ強さ
 {c:[[.80,.90,1],[.20,.42,.95],[.04,.11,.46],[.24,.46,1]],k:.62,L:.85,R:.85,dia:.3,blue:2},
 {c:[[1,.80,.46],[.86,.34,.07],[.36,.09,.02],[.5,.4,.4]],k:.45,L:.55,R:.9,dia:0,blue:9,sm:[.13,.125,.13],sa:[.24,2.5,.95,.52]},
 {c:[[1,.90,.66],[1,.54,.16],[.66,.18,.03],[.6,.5,.5]],k:.7,L:.7,R:.9,dia:0,blue:9,sm:[.72,.58,.39],sa:[.24,2.5,.95,.42],grit:[.66,.50,.30]},
 {c:[[1,.94,.88],[.66,.55,.52],[.24,.20,.22],[.5,.55,.7]],k:.3,L:.7,R:.9,dia:0,blue:6,sm:[.95,.96,.97],sa:[.24,3.1,1.15,.56]},
 {c:[[1,.92,.68],[1,.50,.14],[.72,.14,.03],[.5,.4,.6]],k:.9,L:1,R:1,dia:.1,blue:8,petal:[[.80,.17,.07],[.93,.46,.10],[.90,.68,.17],[.62,.10,.07]],pz:.082,pn:1.7},
 {c:[[1,.94,.74],[1,.56,.14],[.78,.16,.02],[.40,.45,.9]],k:1.25,L:1.05,R:1.5,dia:0,blue:7,pop:1,sm:[.30,.29,.29],sa:[.20,2,.6,.16]},
 {c:[[1,.96,.95],[.62,.50,.98],[.22,.17,.60],[1,.70,.42]],k:.8,L:1.65,R:.95,dia:2.3,blue:4},
 {c:[[.96,.98,1],[.56,.68,.84],[.18,.26,.42],[.5,.62,.9]],k:.55,L:.9,R:.95,dia:.1,blue:4,sm:[.90,.94,.98],sa:[.18,2.3,.8,.22],petal:[[.97,.98,1],[.90,.94,.99]],pz:.026,pn:1.6},
 {c:[[1,.84,.52],[1,.40,.08],[.56,.09,.01],[.8,.4,.2]],k:.75,L:.85,R:1.05,dia:0,blue:9,emb:1.6},
 {c:[[.93,1,.88],[.24,.72,.40],[.03,.30,.20],[.24,.50,.88]],k:.78,L:1.15,R:1,dia:.2,blue:3.2},
 {c:[[1,.93,.70],[1,.50,.11],[.70,.12,.01],[1,.72,.36]],k:1.15,L:1.55,R:1.75,dia:.2,blue:9,up:.16,emb:1.1,sm:[.20,.19,.19],sa:[.30,2.6,.8,.22]},
 {c:[[1,.96,.82],[1,.72,.30],[.62,.32,.05],[1,.80,.48]],k:.85,L:1.15,R:1,dia:.3,blue:8,petal:[[1,.78,.30],[.96,.68,.20],[1,.86,.46]],pz:.054,pn:2.2,sh:1}];
// 車1台ぶん。k は描く車、c は計算の車、v は見た目の覚え
function car(k,dt,r,myD,LK,me,gr){const{c,v,d}=k,id=c.seat,ice=c.ice,nat=gr!=='road'&&gr!=='stone'&&gr!=='wet',wetR=gr==='wet',snowy=gr==='snow',grip=c.ab>.35,V=c.v,now=r.tick,LOW=R3.lv<1;
 const L=c.dr?(c.dc>1.75?3:c.dc>1.05?2:c.dc>.5?1:0):0,seen=d>myD-12&&d<myD+(me?99:80),boost=c.boost>0;
 v.fx=boost?Math.min(1,(v.fx||0)+dt/.07):Math.max(0,(v.fx||0)-dt/.16);v.pw=(v.pw||0)+((c.od>0?1:0)-(v.pw||0))*(1-Math.exp(-9*dt));v.fb=Math.max(0,(v.fb||0)-dt/.38);v.ld=Math.max(0,(v.ld||0)-dt);
 const ev=n=>{const t=c.e[n];if(t>0&&now-t>=0&&now-t<6&&Math.abs(t-(v.last[n]??-99))>6){v.last[n]=t;return true}return false};
 if(v.ghost||!seen){for(const n of['g0','g2'])cut(id+n);return}
 HB=k.bh||0;const J=R3.pose(k),near=d<myD+45;v.em=(v.em||0)+dt;const em=v.em>(LOW?.034:.020);if(em)v.em=0;
 const day=[.86,.86,.87],mixc=(a,b,q)=>[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q,a[2]+(b[2]-a[2])*q],dust=nat||c.off||c.cut?LK.dust:wetR?[.84,.88,.92]:[.66,.64,.62];
 /* 炎 */
 if(fl.length>40)fl=[];   // 描画が止まっている間に、たまらないように
 const S=ST[v.flame|0]||ST[0],[px,py,pz]=J.pipe,one=px<.12;
 if(v.fx>.01){const t=performance.now()/1000,pk=S.pop?.45+.85*Math.max(0,Math.sin(t*23+id*2)*.7+Math.sin(t*37+id)*.45):1,fk=(.90+.07*Math.sin(t*61+id*3)+.05*Math.sin(t*97+id))*(.5+.5*pk),ln=(1.75+1.55*v.pw)*S.L*(.35+.65*v.fx)*(1+.75*v.fb)*fk,rad=(.105+.035*v.pw)*S.R*(one?1.25:1)*(1+.35*v.fb);
  // 空気は、車の向きではなく、進む向きの反対へ流れる。炎の先は、そちらへ曲がる
  const sn=Math.sin(J.yw),cs=Math.cos(J.yw),vx=sn*V+cs*(c.lx||0),vz=cs*V-sn*(c.lx||0),vy=c.air>0?c.vy:V*Math.tan(k.pitch),q=1/Math.max(8,Math.hypot(vx,vy,vz)),W=[-vx*q,-vy*q,-vz*q],dt3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],bend=[cl(dt3(W,J.r)*.6,-.45,.45),cl(dt3(W,J.u)*.6+.03+(S.up||0),-.35,.42)];
  const b=[-J.f[0],-J.f[1],-J.f[2]],g=c.air>0?-1e4:J.w(0,0,pz)[1]-.35;
  for(const s of one?[0]:[-1,1]){const o=J.w(px*s,py,pz+.05);fl.push({o,r:J.r,u:J.u,b,L:ln*(1+.05*Math.sin(t*73+s*2)),R:rad,k:(7.2+1.2*v.pw+4*v.fb)*S.k*pk*v.fx,dia:S.dia+1.1*v.pw,c:S.c,blue:S.blue*(1-.45*v.pw),bend,seed:id*.37+s*.21,g,ma:3+2*v.pw,z:d});
   if(em&&near){const[qd,qu,qh]=J.road(px*s,py,pz-.25);
    if(R()<.35+.5*v.pw)spark(qd,qu,qh,V*.72+R()*6,(R()-.5)*3.2,(R()-.3)*2.6,.30,.012);
    if(S.shower)for(let i=0;i<3;i++)spark(qd,qu,qh,V*.62+R()*10,(R()-.5)*6,R()*3.4,.42,.013);
    // ほかの車の煙は、うしろの人の前をふさがないように、うすくする
    if(S.sm){const[z,zg,l,a]=S.sa||[.20,2.0,.75,.34];smoke(qd-.4,qu,qh,V*.62,(R()-.5)*1.4,.5+R()*.6,S.sm,z,zg,l,me?a:Math.min(a,.34))}else if(v.pw>.3&&R()<.5)smoke(qd-1.2,qu,qh,V*.45,(R()-.5)*1.4,.6+R()*.5,[.34,.33,.33],.24,1.7,.6,.16);
    if(S.petal)for(let i=(S.pn||.7)*(LOW?.6:1);R()<i;i--)emit({k:3,d:qd-.3,u:qu,h:qh,vd:V*.66+R()*4,vu:(R()-.5)*4,vh:.6+R()*2,g:1.6,z:(S.pz||.05)*(1+R()*.5),l:1.1,c:S.petal[R()*S.petal.length|0],sh:S.sh,r:R()*6,rv:(R()-.5)*14});
    // 火の粉: 軽いので落ちずに、流されながら上がる
    if(S.emb)for(let i=S.emb*(LOW?.6:1);R()<i;i--)emit({k:0,d:qd-R(),u:qu,h:qh,vd:V*.60+R()*V*.16,vu:(R()-.5)*3.4,vh:.5+R()*2.6,g:-.6,z:.011+R()*.010,l:.5+R()*.7,c:R()<.4?[1,.66,.24]:[1,.42,.10]});
    if(S.grit)for(let i=0;i<2;i++)chip(qd-R(),qu,qh,V*.6+R()*5,(R()-.5)*4,.6+R()*2.4,S.grit,.010+R()*.018,.6);
    if(S.glit)for(let i=0;i<2;i++)spark(qd-R(),qu,qh,V*.74+R()*3,(R()-.5)*2.6,(R()-.3)*2,.75,.014,[1,.86,.46])}
   if(S.arc&&near){let a=o;for(let i=1;i<5;i++){const e=J.w(px*s+(R()-.5)*.15*i*.6,Math.max(.12,py+(R()-.5)*.16*i*.6),pz-i*.17*(1+v.pw*.5));fl.arc=fl.arc||[];fl.arc.push([a,e,v.fx]);a=e}}}
  if(me){const h=J.w(0,py+.12,pz-ln*.7);heat=[...h,.55*v.fx*(1+.8*v.pw)]}}
 /* タイヤ */
 const wh=(s,z)=>J.road(s*.80,.04,z);
 for(const s of[-1,1]){const n=s+1;
  if(c.air<=0&&V>4&&em){const[wd,wu]=wh(s,-1.30),bk=R()*V*.02;
   if((c.dr||c.spin>0)&&V>12){const col=ice?mixc(day,LK.dust,.8):nat?mixc(day,LK.dust,.7):day,a=(near?.54:.36)+.05*L;for(let i=0;i<(near&&!LOW?2:1);i++)smoke(wd-bk-i*.35,wu+(R()-.5)*.2,HB+.14,V*(.40+R()*.14),(c.dr?-c.dr*(.8+R()*1.8):(R()-.5)*4),.35+R()*.7,col,.24,2.1+.35*L,.95+R()*.35,a)}
   // ためた力の強さは、火花の量と明るさで見せる
   if(L&&near)for(let i=0;i<2+3*L;i++)spark(wd,wu,HB+.03,V*(.55+R()*.35),-c.dr*(.6+R()*(3+1.5*L)),.8+R()*(1.6+.9*L),.30+.07*L,.011+.003*L);
   if(c.wet&&V>8){for(let i=0;i<4;i++)chip(wd,wu,HB+.08,V*.55,s*(1+R()*4),1.6+R()*3,[.80,.88,.92],.018+R()*.03,.6);smoke(wd,wu,HB+.14,V*.5,s*(1+R()*2.4),1.2+R(),[.92,.95,.97],.3,2,.5,.42)}
   // ぬれた道: タイヤがまき上げる水けむりと、しずく。車のうしろに、白い幕がのびる
   else if(wetR&&!c.off&&V>12){const q=Math.min(1,V/55);smoke(wd-.5-bk,wu,HB+.14,V*(.50+R()*.12),s*(.2+R()*1.2),.8+R()*1.3*q,[.82,.86,.90],.22,2.5,.85,(me?.16:.12)+.20*q);if(near)for(let i=0;i<(LOW?1:3);i++)chip(wd,wu,HB+.06,V*.58,s*(.2+R()*2.6),1.1+R()*3.2*q,[.80,.86,.92],.007+R()*.013,.5)}
   else if(nat&&!c.off&&!c.mud&&V>16&&R()<(near?.95:.5)){if(near&&!LOW&&(grip||c.dr))for(let i=0;i<3;i++)chip(wd,wu,HB+.05,V*.52,(R()-.5)*3.4,1.6+R()*3.6,LK.dust.map(v=>v*(snowy?.96:.5)),.012+R()*.030,.7);smoke(wd-.4-bk,wu,HB+.12,V*.34,(R()-.5)*1.8,.35+R()*.6,LK.dust,.30,2.0,1.1,.14+.20*Math.min(1,V/55));if(near&&R()<.4)chip(wd,wu,HB+.05,V*.5,(R()-.5)*3,1+R()*2.4,LK.dust.map(v=>v*(snowy?.95:.55)),.012+R()*.022,.5)}
   if((c.off||c.mud||c.cut)&&V>8)for(let i=0;i<2;i++){if(c.mud)chip(wd,wu,HB+.08,V*.5,(R()-.5)*5,1.6+R()*3.6,LK.mudc,.025+R()*.05,.7);else smoke(wd-bk,wu,HB+.14,V*.42,(R()-.5)*3,.7+R()*1.2,LK.dust,.34,2.2,.9,.42);if(!c.mud&&near&&R()<.6)chip(wd,wu,HB+.05,V*.5,(R()-.5)*4,1.4+R()*3,LK.dust.map(v=>v*.5),.015+R()*.03,.6)}}
  // 着地: 4つのタイヤから、ふまれた地面のほこりが出る。車といっしょには動かず、その場に残って広がる
  if(v.ld>0&&em&&c.air<=0)for(const z of[1.25,-1.30]){const[wd,wu]=wh(s,z),q=v.ld/.17;for(let i=0;i<(LOW?1:2);i++)smoke(wd-R()*V*.02,wu+s*.1,HB+.12,V*(.30+R()*.22),s*(1.2+R()*3.4),.35+R()*.8,dust,.26,2.5,1.0,(.30+.26*q)*(nat?1.25:.85))}
  // 技: つばさの先にできる、うすい水蒸気
  if(near&&!LOW&&(c.air>0&&c.trick||c.air<=0&&grip&&!nat&&V>40&&!c.cut)){const[gd,gu,gh]=J.road(s*.86,1.0,-1.7);trail(id+'g'+n,gd,gu,gh,{c:[.95,.97,1],w:.035,l:.42,a:.34})}else cut(id+'g'+n)}
 /* 一度だけのこと */
 const B=ev('od'),b1=ev('boost')||ev('dash');
 if(B||b1){v.fb=B?1:.75;if(c.air<=0)for(const s of[-1,1]){const[wd,wu]=wh(s,-1.30);for(let i=0;i<(B?9:6);i++)smoke(wd-R()*1.2,wu,HB+.14,V*(.25+R()*.3),(R()-.5)*2.6+s*.8,.4+R()*.7,nat?LK.dust:day,.26,2.4,.95,.46)}const[qd,qu,qh]=J.road(0,py,pz-.2);for(let i=0;i<(B?40:20);i++)spark(qd,qu+(R()-.5)*px*2,qh,V*.55+R()*12,(R()-.5)*(B?9:6),(R()-.25)*(B?5:3.4),B?.55:.42,B?.018:.014)}
 if(ev('drift')){v.fb=Math.max(v.fb,.35+.15*(c.lv||1));for(const s of[-1,1]){const[wd,wu]=wh(s,-1.30);for(let i=0;i<5;i++)smoke(wd-R(),wu,HB+.14,V*(.3+R()*.25),(R()-.5)*4,.4+R()*.8,nat?LK.dust:day,.28,2.5,1,.46);for(let i=0;i<4+5*(c.lv||1);i++)spark(wd,wu,HB+.05,V*.55+R()*10,(R()-.5)*8,.8+R()*(2+(c.lv||1)),.45,.015)}}
 if(ev('pad')||ev('slip'))v.fb=Math.max(v.fb,.6);
 if(ev('land')){const hard=cl(c.imp/9,.35,1);v.ld=.17*hard+.03;
  // 底が道をこすって出る火花。舗装した道だけ
  if(!nat&&!ice)for(const z of[1.55,-1.75]){const[bd,bu]=J.road(0,.05,z);for(let i=0;i<(LOW?9:18)*hard;i++)spark(bd,bu+(R()-.5)*1.2,HB+.03,V*(.55+R()*.4),(R()-.5)*5,.4+R()*2.6*hard,.5,.015)}else for(const s of[-1,1]){const[wd,wu]=wh(s,-1.3);for(let i=0;i<8;i++)chip(wd,wu,HB+.06,V*.55,(R()-.5)*7,1.5+R()*3.5,LK.dust.map(v=>v*.6),.02+R()*.04,.8)}}
 if(ev('bump')){const s=Math.sign(k.u||1);for(let i=0;i<26;i++)spark(d+(R()-.5)*3.4,k.u+s*.95,k.h+.3+R()*.4,V*(.55+R()*.4),-s*R()*5,.3+R()*3.4,.5,.015)}
 for(const n of['hit','smash'])if(ev(n)){for(let i=0;i<44;i++)spark(d+2,k.u+(R()-.5),k.h+.5+R()*.4,V*.7+(R()-.4)*18,(R()-.5)*15,1+R()*6,.65,.018);for(let i=0;i<22;i++)chip(d+2,k.u+(R()-.5)*1.4,.5+R()*.6,V*.6+(R()-.4)*13,(R()-.5)*11,1.5+R()*5,i%3?[.10,.10,.11]:[.62,.64,.66],.02+R()*.05,1);for(let i=0;i<9;i++)smoke(d+2,k.u+(R()-.5)*1.6,.5,V*.42,(R()-.5)*5,.8+R()*1.2,[.42,.41,.40],.45,2.4,1,.42)}
 const gt=c.e.gim;if(gt>0&&now-gt<6&&now>=gt){if(c.gk!==v.gk||gt-(v.gt||-99)>20){const f=BURST[c.gk];if(f&&(near||me))f(d,k.u,V);v.gk=c.gk;v.gt=gt}}else if(now-(v.gt||0)>30)v.gk='';
 // スリップストリーム: 前の車から流れてくる風
 if(c.slip>.1&&em&&near)for(const s of[-1,1])trail(id+'s'+s+((now/7|0)%3),d+3-((now%7)/7)*6,k.u+s*(1.25+.2*((now/7|0)%3)),.5+.35*((now/7|0)%3),{c:[.95,.97,1],w:.02,l:.3,a:.22*Math.min(1,c.slip)})}
// 炎が道を照らす光。昼は弱く、夜は強い
function dec(cars,myD,time,out){const nt=R3.LOOK[R3.course].night||0;for(const k of cars){const c=k.c,v=k.v,q=v.fx||0;if(v.ghost||q<.02||k.d<myD-10||k.d>myD+110)continue;const s=(ST[v.flame|0]||ST[0]).c[1],f=.88+.08*Math.sin(time*.061+c.seat*2)+.04*Math.sin(time*.097),w=1.7+.9*v.pw;out.push([k.d-2.6-.5*v.pw,k.u,w,w*1.55,k.yaw,7,0,[s[0],s[1],s[2],(.24+.16*v.pw+.45*nt)*q*f*cl(1-(k.h-(k.bh||0))*.55,0,1)],1,k.bh||0])}return out}
const A=new Float32Array(12);
function draw(bill,quad,at,puff,dt,F,bst,myD,u0,ts){const LK=R3.LOOK[R3.course],lit=LK.amb.map((v,i)=>Math.min(1.15,v*.75+LK.sun[i]*.45));
 for(const q of parts){q.t+=dt;q.d+=q.vd*dt;q.u+=q.vu*dt;q.h+=q.vh*dt;q.vh-=q.g*dt;if(q.h<.02+q.fl&&q.g){q.h=.02+q.fl;q.vh*=-.32;q.vd*=.86}if(q.k===1){const s=Math.exp(-2.6*dt);q.vu*=s;q.vd*=Math.exp(-2.2*dt);q.vh*=Math.exp(-1.4*dt)}else{q.vu*=1-dt*.8;q.vd*=1-dt*(q.k===3?1.6:.7)}}parts=parts.filter(q=>q.t<q.l&&q.d>myD-12);
 const P=(i,d,u,h)=>{const o=at(d,u,h);A[i]=o[0];A[i+1]=o[1];A[i+2]=o[2]};
 for(const[key,a]of ribs){for(const p of a)p.t+=dt;while(a.length&&(a[0].t>a[0].l||a[0].d<myD-12))a.shift();if(!a.length){ribs.delete(key);continue}for(let i=1;i<a.length;i++){const p=a[i-1],q=a[i];if(q.st)continue;const e=(1-p.t/p.l+1-q.t/q.l)/2,w0=p.w*(1+1.6*p.t/p.l),w1=q.w*(1+1.6*q.t/q.l);for(const[m,al]of[[1,.6],[2.2,.4]]){P(0,p.d,p.u-w0*m*.5,p.h-w0*m);P(3,p.d,p.u+w0*m*.5,p.h+w0*m);P(6,q.d,q.u-w1*m*.5,q.h-w1*m);P(9,q.d,q.u+w1*m*.5,q.h+w1*m);quad(A,'one',p.c.map((v,i)=>v*lit[i]),q.a*e*al)}}}
 // 煙は遠い方から重ねる
 const sm=parts.filter(q=>q.k===1).sort((a,b)=>b.d-a.d);for(const q of sm){const a=at(q.d,q.u,q.h),t=q.t/q.l,z=q.z+q.zg*q.t*(1-.32*t);puff(a[0],a[1]+z*.35,a[2],z,q.c,q.a*Math.min(1,t*9)*(1-t)**1.25,t,q.s,q.r+q.rv*q.t,a[1]-q.h+q.fl)}
 // 線。a から b まで。遠くでも、消えずに見える細さを残す
 const seg=(a,b,yw,w,c,al)=>{const x=Math.cos(yw)*w,y=-Math.sin(yw)*w;A[0]=a[0]-x;A[1]=a[1]-w;A[2]=a[2]-y;A[3]=a[0]+x;A[4]=a[1]+w;A[5]=a[2]+y;A[6]=b[0]-x;A[7]=b[1]-w;A[8]=b[2]-y;A[9]=b[0]+x;A[10]=b[1]+w;A[11]=b[2]+y;quad(A,'dot',c,al)};
 for(const q of parts){if(q.k===1)continue;const a=at(q.d,q.u,q.h),yw=a[3],k=q.t/q.l,x=a[0],y=a[1],z=a[2],mw=Math.max(q.z,(q.d-myD+9)*.0011);
  if(q.k===0){const e=[x,y,z],b=at(q.d-(q.vd-F*.86)*.020-.03,q.u-q.vu*.020,Math.max(.01+q.fl,q.h-q.vh*.020)),c=q.c||(k<.3?[1,.94-.5*k,.74-1.3*k]:[1,.79-.75*(k-.3),Math.max(.02,.35-.7*(k-.3))]);seg(e,b,yw,mw*(1.5-.7*k),c,-(1-k*k)*(q.c?.65+.35*Math.sin(q.t*60+q.d):1))}
  else{const c=Math.cos(q.r+q.rv*q.t)*mw,s=Math.sin(q.r+q.rv*q.t)*mw,rx=Math.cos(yw),rz=-Math.sin(yw),j=q.k===3?.55:.8;A.set([x-rx*c,y-s,z-rz*c,x+rx*s*j,y-c*j,z+rz*s*j,x-rx*s*j,y+c*j,z-rz*s*j,x+rx*c,y+s,z+rz*c]);const e=q.sh?.55+1.1*Math.abs(Math.sin(q.r+q.rv*q.t*1.3)):1;quad(A,'one',[q.c[0]*lit[0]*e,q.c[1]*lit[1]*e,q.c[2]*lit[2]*e],k<.75?1:(1-k)*4)}}
 // いなずま: 口のまわりを走る、細い放電
 for(const[a,b,q]of fl.arc||[]){seg(a,b,ts,.010,[.96,.97,1],-q);seg(a,b,ts,.035,[.45,.47,.85],-.30*q)}
 // 口もとの光
 for(const f of fl){const g=.34*Math.min(1,f.k/9);bill(f.o[0]+f.b[0]*.1,f.o[1]+f.b[1]*.1,f.o[2]+f.b[2]*.1,f.R*9,f.R*9,'dot',f.c[1],-g,false,0)}
 const out={fl:fl.sort((a,b)=>b.z-a.z),heat};fl=[];heat=null;return out}
// 隠しカーの影がはがれる。黒いすすが、車体の形のまま浮いて、後ろへ流れて消える
function husk(k){const J=R3.pose(k),LOW=R3.lv<1;for(let i=0;i<(LOW?22:44);i++){const s=R()<.5?-1:1,[d,u,h]=J.road(s*(.35+R()*.6),.25+R()*.75,(R()-.5)*4.2);smoke(d,u,h,-3-R()*7,s*(1+R()*3.2),.5+R()*2.2,[.035,.037,.042],.16,1.5,.8,.62)}
 for(let i=0;i<(LOW?50:120);i++){const s=R()<.5?-1:1,[d,u,h]=J.road(s*(.3+R()*.65),.2+R()*.9,(R()-.5)*4.3);emit({k:2,d,u,h,vd:-2-R()*11,vu:s*(1+R()*5),vh:.8+R()*4.2,g:3.2,z:.012+R()*.034,l:.9,c:[.03,.032,.036],r:R()*6,rv:(R()-.5)*18})}}
// その場で空回りするタイヤの煙。n は量
function burn(k,dt,n=1){const J=R3.pose(k),LOW=R3.lv<1;k.v.bn=(k.v.bn||0)+dt*n*(LOW?34:70);while(k.v.bn>=1){k.v.bn--;const s=R()<.5?-1:1,[d,u,h]=J.road(s*.80,.06,-1.30);smoke(d+(R()-.5)*.5,u+(R()-.5)*.4,HB+.14,(R()-.5)*3-1.2,s*(.4+R()*2.2),.35+R()*1.1,[.84,.84,.85],.30,1.9,1.5,.5)}}
return{car,dec,draw,reset,husk,burn,ST,get n(){return parts.length}}})();
