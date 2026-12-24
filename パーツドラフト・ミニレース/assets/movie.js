'use strict';
/* 隠しカーが当たったときのムービー。ホームのコースの立体をそのまま使い、レースをしている車の群れを、
   影だけの車がごぼう抜きしていく。さいごに影がはじけて、車のほんとうの姿が見える。
   play(車の番号, おわり) で始める。押すと、はじける所まで進む。車が届かないときは、おわり(false) をすぐに呼ぶ */
document.head.insertAdjacentHTML('beforeend','<style>#app.mv #gl{z-index:24}#app.mv #gaV{background:none}#gaV .mvB{transition:opacity .28s linear}#gaV .mvT{animation:gaT 420ms ease-out both}</style>');
const Movie=(()=>{
 // 場面ごとの長さ(秒)。0 群れの前、1 影のうしろ、2 道ばた、3 影の前、4 はじける
 const LEN=[2.1,2.5,1.7,1.9],RIV=['supra','r34','nsx','f40','p911','countach'],VP=50,VH_=118;
 // 群れのならび。[先頭からの遅れ, 横の位置]
 const PACK=[[0,-2.5],[8,-2.8],[21,2.6],[29,2.4],[42,-2.5],[51,-2.7],[64,2.7],[72,2.5]];
 let M=null;
 // ジャンプ台、ぬかるみ、トンネルのない、いちばんまっすぐな所をさがす
 function place(c){const g=Logic.COURSES[c].segments;let best=80,bs=1e9;for(let a=60;a<=940;a+=10){let s=0;for(let d=a-70;d<=a+190;d+=10){const t=Logic.segAt(d,c).type;s+=Math.abs(Logic.curv(d,c))*100+(t==='jump'||t==='mud'?40:0)+(World.inTun(d)?40:0)}if(s<bs){bs=s;best=a}}return best}
 // さいごの場面の場所。カーブと、道の仕掛けのない所
 function spot(c){const th=Logic.COURSES[c].things;let best=60,bs=1e9;for(let a=40;a<=1120;a+=10){let s=Math.abs(a-60)*.004;for(let d=a-20;d<=a+30;d+=10)s+=Math.abs(Logic.curv(d,c))*60+(/jump|mud|boostPad/.test(Logic.segAt(d,c).type)?40:0)+(World.inTun(d)?40:0);for(const p of[...th.pads,...th.ramps,...th.mud])if(p.d<a+34&&(p.e||p.d+20)>a-24)s+=40;if(s<bs){bs=s;best=a}}return best}
 const cl=(v,a,b)=>v<a?a:v>b?b:v,sm=Logic.smooth,mix=(a,b,t)=>a+(b-a)*t;
 // 影の車の横の位置。追いこす相手のいない側へ、なめらかに切り返す。x は群れの先頭からの前後
 const lane=x=>{let a=PACK[PACK.length-1],b=PACK[PACK.length-1];for(let i=PACK.length-1;i>=0;i--){if(-PACK[i][0]>=x){b=PACK[i];break}a=PACK[i];b=[PACK[i][0],PACK[i][1]]}const u=q=>-Math.sign(q[1])*1.75,x0=-a[0],x1=-b[0];if(a===b||x1<=x0)return x>0?u(PACK[0])*(1-sm(x/26)):u(a);return mix(u(a),u(b),sm((x-x0-3)/(x1-x0-6)))};
 const mk=(body,color,seat)=>({c:{seat,ice:0,v:VP,dr:0,dc:0,boost:0,od:0,off:0,mud:0,cut:0,spin:0,air:0,vy:0,lx:0,slip:0,lv:0,wet:0,e:{},trick:0,imp:0},v:{last:{},flame:0,trail:[],ghost:0},body:'body_'+body,tire:body==='arrow'?'tire_slick':'tire_normal',wing:null,color,spin:seat*2,pu:0});
 function play(i,end){const k=CARS[i].k,my=M={i,k,end,st:-1,t:0,ph:0,wait:performance.now(),last:0,tick:1,shk:0,passed:0};
  if(!R3.ok){M=null;end(false);return}
  $('#app').classList.add('mv');Snd.bgm('');Fx.reset&&Fx.reset();
  const all=Promise.all([k,...RIV].map(n=>R3.needCar(n))),late=new Promise((_,e)=>setTimeout(e,7000));
  Promise.race([all,late]).then(()=>{if(M!==my)return;if(!R3.ok||R3.gl.isContextLost()){stop();end(false);return}if(R3.course!==HC)R3.useCourse(HC);M.hero=mk(k,0,9);M.hero.v.flame=P.flame;M.riv=PACK.map((_,j)=>mk(RIV[j%RIV.length],j%5,j));M.hero.c.seat=20;M.at=place(HC);M.sp=spot(HC);cutTo(0)}).catch(()=>{if(M===my){stop();end(false)}})}
 function stop(){if(!M)return;M=null;$('#app').classList.remove('mv');Fx.reset&&Fx.reset();Snd.fly(null);Snd.bgm('home')}
 function cutTo(n){M.st=n;M.t=0;M.ph=0;if(n!==4)Fx.reset&&Fx.reset();const b=$('#gaV .mvB');if(b){b.style.transition='none';b.style.opacity=n===4?0:.9;b.getBoundingClientRect();b.style.transition='';b.style.opacity=0}
  if(n===1){Snd.play('od');vib([20,30,40])}if(n===3)Snd.play('boost');
  if(n===4){Snd.play('od',{g:.9});vib([40,40,90]);M.pop=1}}
 const skip=()=>{if(M&&M.st<4)if(M.hero)cutTo(4)};
 // 車を1台置く。s は秒あたりの進み、du は横の動き
 function put(o,d,u,v,dt){const C=HC,h=Logic.ground(d,u,C)-R3.elev(d),du=dt>0?cl((u-o.pu)/dt,-16,16):0;o.pu=u;o.du=mix(o.du||0,du,1-Math.exp(-14*dt));o.spin+=v*dt/.38;o.c.v=v;o.c.lx=o.du;const t=performance.now()/1000;
  return{d,u,h,bh:0,yaw:Math.atan2(o.du,Math.max(20,v))*1.35,sus:Math.sin(t*41+o.c.seat*2)*.008*cl(v/40,0,1),bp:o.c.boost?.016:0,bl:-o.du*.0055,pitch:Math.atan2(Logic.elev(d+1.5,C)-Logic.elev(d-1.5,C),3),roll:0,body:o.body,tire:o.tire,wing:o.wing,color:o.color,spin:o.spin,steer:cl(o.du*.05,-.6,.6),al:1,br:0,c:o.c,v:o.v}}
 // 前照灯のまぶしさ。こちらを向いているほど強く、遠くでも点で見える
 function glare(bill,k,cam,S){if(k.dk<.5||S===1)return;const J=R3.pose(k);for(const s of[-1,1]){const o=J.w(s*.62,.58,1.95),x=cam[0]-o[0],y=cam[1]-o[1],z=cam[2]-o[2],l=Math.hypot(x,y,z),f=(x*J.f[0]+y*J.f[1]+z*J.f[2])/l;if(f<=.2)continue;const a=((f-.2)/.8)**1.6*k.dk,w=.10+l*.020;bill(o[0]+x/l*.3,o[1]+y/l*.3,o[2]+z/l*.3,w*3.4,w*3.4,'dot',[1,.93,.80],-.30*a*Math.min(1,l/16),false,0);bill(o[0]+x/l*.32,o[1]+y/l*.32,o[2]+z/l*.32,w*1.1,w*1.1,'dot',[1,.98,.94],-(.35+.65*Math.min(1,l/16))*a,false,0)}}
 function frame(){const now=performance.now();if(!M||M.st<0)return;let dt=Math.min(.05,(now-(M.last||now))/1000);M.last=now;const S=M.st;
  // はじけた直後は、時間がゆっくり進む
  let sp=1;if(S===4)sp=mix(.10,.34,sm((M.t-.5)/2));M.t+=dt;const T=M.t,st=dt*sp;M.ph+=st;M.tick+=st*30;const t=M.ph,H=M.hero,hc=H.c;
  if(S<4&&T>=LEN[S]){cutTo(S+1);return}
  let lead,hx,hv=VH_,cam,look,fov=50,roll=0,blur=0,my,dk=1,ex=1,sway=1;const A=M.at,E=(d,u,h)=>{const q=R3.at(d,u,Logic.ground(d,u,HC)-R3.elev(d)+h);return[q[0],q[1],q[2]]};
  hc.boost=S===0?0:1;hc.od=S===1&&T>.25||S===2||S===3?1:0;
  if(S===0){lead=A+VP*t;hx=-196+(VH_-VP)*t*.96}
  else if(S===1){lead=A+VP*t;hx=-92+(VH_-VP)*t*(.60+.07*t);hv=VP+(VH_-VP)*(.60+.14*t)}
  else if(S===2){lead=A+22+VP*(t-.55);hx=-62+(VH_+10-VP)*t}
  else if(S===3){lead=A+VP*t;hx=-3+(VH_-VP)*t*.80}
  else{lead=M.sp-300;hv=t<1.6?46*(1-sm(t/1.6))+.0:0;M.hd=(M.hd||0)+hv*st;hx=300+M.hd;hc.boost=T<.5?1:0;hc.od=0}
  const hd=lead+hx,hu=S===4?0:S===0?-.4:S===3?1.5*(1-sm(t/1.2))-.2:lane(hx),cars=[];
  const hk=put(H,hd,hu,S===4?hv:hv,st||1e-4);
  if(S===4){const p=sm((T-.16)/.42);dk=1-p;ex=1+.55*(R3.LOOK[HC].night||0)*sm(T/.5)+.75*Math.exp(-Math.max(0,T-.2)*3.2)*sm(T/.2);hk.yaw=0}
  hk.dk=dk;cars.push(hk);
  if(S<4)M.riv.forEach((o,j)=>{const[b,u0]=PACK[j],d=lead-b+Math.sin(now*.0011+j*2)*1.1,u=u0+Math.sin(now*.0016+j*1.7)*.28;cars.push(put(o,d,u,VP,st||1e-4));
   // 追いぬいた瞬間
   const r=hd-d;if(o.r<0&&r>=0){Snd.play('near',{g:.95,pan:Math.sign(u-hu),r:.92+.05*(j%3)});M.shk=Math.max(M.shk,.5);if(S===1)vib(14)}o.r=r});else for(const o of M.riv)o.r=0;
  M.shk=Math.max(0,M.shk-dt*2.4);const n1=Math.sin(now*.071)*Math.cos(now*.043+1),n2=Math.sin(now*.089+2)*Math.cos(now*.037);
  if(S===0){const d=lead+13.5-3.5*sm(t/2);cam=E(d,.55,1.02);look=E(lead-22,-.1,.9);fov=mix(34,26,sm(t/2));my=lead-84;blur=.05}
  else if(S===1){const q=sm(t/.5);cam=E(hd-mix(9.0,6.5,q),hu*.55,mix(2.6,1.55,q));look=E(hd+18,hu*.35,.9);fov=mix(58,78,sm(t/.9));roll=-H.du*.006;blur=mix(.08,.24,q);my=hd-8}
  else if(S===2){const D=A+34,s=hd-D;cam=E(D,6.7,.62);const f=sm((s+46)/50),z=[lead-14,.3,.8],w=[hd+1,hu,.65],q=E(mix(z[0],w[0],f),mix(z[1],w[1],f),mix(z[2],w[2],f));look=q;fov=mix(44,54,f);const near=Math.exp(-((s/14)**2));M.shk=Math.max(M.shk,near*1.1);blur=.02+.10*near;my=Math.min(D,hd)-26}
  else if(S===3){const a=sm(t/1.9);cam=E(hd+mix(7.6,6.0,a),hu+mix(3.1,2.3,a),mix(.62,.85,a));look=E(hd-mix(3.2,1.4,a),hu-.2,.72);fov=mix(52,46,a);roll=.03;blur=.05;my=hd-40}
  else{const a=2.52+.16*Math.sin(T*.32)+.5*Math.exp(-T*1.7),q=R3.at(hd,hu).slice(),yw=q[3]+Math.PI+a,dd=mix(7.4,8.8,sm(T/1.8)),gy=Logic.ground(hd,hu,HC)-R3.elev(hd);cam=[q[0]+Math.sin(yw)*dd,q[1]+gy+mix(.75,1.35,sm(T/1.8)),q[2]+Math.cos(yw)*dd];look=[q[0],q[1]+gy+.35,q[2]];fov=34;my=hd-14;if(M.pop&&T>.2){M.pop=0;Fx.husk(hk);M.end&&M.end(true)}}
  const k=M.shk*.085;cam[0]+=n1*k;cam[1]=cam[1]+n2*k*.7;look[1]+=n1*k*.6;
  const LK=R3.LOOK[HC],gr=Logic.surf(hd,HC),r={tick:M.tick};
  for(const c of cars)Fx.car(c,st,r,my,LK,c===hk,gr);
  for(const c of cars){const o=R3.at(c.d,c.u,0),q=Math.hypot(o[0]-cam[0],o[2]-cam[2]);c.lod=q>110?2:q>(R3.lv<2?26:40)?1:0}
  R3.size(390+2*OX,VH+ST,Rq);
  R3.frame({t:now/1000,camD:my+8,gim:[],dec:Fx.dec(cars,my,now,[]),cam:{pos:cam,look,roll,fov},laps:1,tick:0,cars,got:()=>true,skids:[],blur,flash:S===4?.09*Math.exp(-(((T-.2)/.09)**2)):0,ex,wet:0,center:[195,VH*.45],parts:(bill,quad,at,puff)=>{glare(bill,hk,cam,S);return Fx.draw(bill,quad,at,puff,st,hv,S===4?0:1,my,hu,now/1000)}});
  // 音: 影の車のエンジン。近づくと大きく、高く
  const dist=S===0?-hx+13:S===2?Math.abs(hd-(A+34)):4,ap=S===2?(hd<A+34?1:-1):S===0?1:0;
  Snd.fly({id:M.k,r:(S===4?.30+.35*Math.exp(-T*1.2):.72+.26*sm(T/(LEN[S]||1)))*(1+.13*ap),g:S===4?.55*Math.exp(-T*.35)+.12:cl(1.15/(1+(dist/20)**1.4),.06,1),w:S===4?.05:S===1?.8:.45,b:S===4?0:cl(1.2/(1+(dist/14)**1.4),0,1),p:S===0||S===2?.5/(1+dist/40):S===1?.35:.2})}
 return{play,stop,skip,get on(){return!!M},get st(){return M?M.st:-1},frame(){try{frame()}catch(e){const f=M&&M.end,s=M?M.pop!==0:0;console.error(e);stop();if(f&&s)f(false)}}}})();
