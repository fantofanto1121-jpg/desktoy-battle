'use strict';
/* 隠しカーが当たったときのムービー。車ごとに、コースも、場面の組み立ても、影のはがれ方もちがう。
   mcf1   ミヤコ高速の夜。空から始まり、切れ目のない1つの映像のまま、群れをぬって先頭へ。走ったまま影がはがれる
   m787b  ヒバリ飛行場。中継のように、場所の決まったカメラを次々に切りかえる。ゴールの線をこえて影がはがれる
   veyron オリーブ岬。置いていかれた1台が、止まった所から追いかける。真上から見せて、さいごは半回転して止まり、煙の中から出てくる
   play(車の番号, おわり) で始める。押すと、はじける所まで進む。車が届かないときは、おわり(false) をすぐに呼ぶ */
document.head.insertAdjacentHTML('beforeend','<style>#app.mv #gl{z-index:24}#app.mv #gaV{background:none}#gaV .mvB{transition:opacity .28s linear}#gaV .mvT{animation:gaT 420ms ease-out both}</style>');
const Movie=(()=>{
 const RIV=['supra','r34','nsx','f40','p911','countach'],LAP=Logic.LAP;
 // 群れのならび。[先頭からの遅れ, 横の位置]
 const PACK=[[0,-2.5],[8,-2.8],[21,2.6],[29,2.4],[42,-2.5],[51,-2.7],[64,2.7],[72,2.5]];
 let M=null;
 const cl=(v,a,b)=>v<a?a:v>b?b:v,sm=Logic.smooth,mix=(a,b,t)=>a+(b-a)*t,exp=Math.exp;
 // 群れを走らせる場所。a-b から a+f まで、ジャンプ台、ぬかるみ、トンネルがなく、なるべくまっすぐな所
 function place(c,b,f,lo=b+10,hi=LAP-f-20){let best=lo,bs=1e9;for(let a=lo;a<=hi;a+=10){let s=0;for(let d=a-b;d<=a+f;d+=10){const t=Logic.segAt(d,c).type;s+=Math.abs(Logic.curv(d,c))*100+(t==='jump'||t==='mud'?40:0)+(World.inTun(d)?40:0)}if(s<bs){bs=s;best=a}}return best}
 // さいごの場面の場所。道の仕掛けも近くにない所
 function spot(c){const th=Logic.COURSES[c].things;let best=60,bs=1e9;for(let a=60;a<=1100;a+=10){let s=0;for(let d=a-40;d<=a+40;d+=10)s+=Math.abs(Logic.curv(d,c))*60+(/jump|mud|boostPad/.test(Logic.segAt(d,c).type)?40:0)+(World.inTun(d)?40:0);for(const p of[...th.pads,...th.ramps,...th.mud])if(p.d<a+44&&(p.e||p.d+20)>a-44)s+=40;if(s<bs){bs=s;best=a}}return best}
 // 影の車の横の位置。追いこす相手のいない側へ、なめらかに切り返す。x は群れの先頭からの前後
 const lane=x=>{let a=PACK[PACK.length-1],b=a;for(let i=PACK.length-1;i>=0;i--){if(-PACK[i][0]>=x){b=PACK[i];break}a=b=PACK[i]}const u=q=>-Math.sign(q[1])*1.75,x0=-a[0],x1=-b[0];if(x1<=x0)return x>0?u(PACK[0])*(1-sm(x/26)):u(a);return mix(u(a),u(b),sm((x-x0-3)/(x1-x0-6)))};
 const E=(d,u,h)=>{const q=R3.at(d,u,Logic.ground(d,u,M.co)-R3.elev(d)+h);return[q[0],q[1],q[2]]};
 const sumV=(v,t)=>{let s=0;for(let a=0;a<t;a+=.02)s+=v(a)*Math.min(.02,t-a);return s};
 // 車のまわりを回るカメラ。a は車の向きからの角度(0 が真後ろ、π が正面)
 const orbit=(d,u,yaw,a,r,h,lh=.35)=>{const q=R3.at(d,u).slice(),y=q[3]+yaw+Math.PI+a,g=Logic.ground(d,u,M.co)-R3.elev(d);return{cam:[q[0]+Math.sin(y)*r,q[1]+g+h,q[2]+Math.cos(y)*r],look:[q[0],q[1]+g+lh,q[2]]}};
 const m3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));

 /* ---------- 1本ずつの組み立て ----------
    場面 {n 長さ, sp 時間の速さ, go(t 場面の中の時間)}。go が返す物: hd hu hv 影の車、lead v 群れ、cam look fov roll blur、od 強い炎。
    さいごの場面は、T が pop 秒になると影がはがれる */
 // マクラーレン F1: 切れ目のない1つの映像
 const F1={T:6.4,vh:t=>t<6.4?46+mix(72,25,sm((t-.8)/.9))+46*sm((t-4.9)/.8):117*(1-sm((t-6.4)/2.6)),vl:t=>46*(1-sm((t-6.4)/2.2))};
 function one(t){const lead=M.A+sumV(F1.vl,t),hd=M.A-178+sumV(F1.vh,t),hx=hd-lead,hu=t<6?lane(hx):0,hv=F1.vh(t);
  // カメラの通り道: 空の上 → 影のうしろ → 道のはし(間を、ほかの車が横切る) → 前へ回りこむ
  const K=[[0,()=>[[lead-98,3,17],[lead-28,0,0],46]],[1.15,()=>[[lead-88,2,13],[lead-30,0,0],50]],[2.0,()=>[[hd-7.2,hu*.6,1.7],[hd+16,hu*.4,.8],72]],[3.0,()=>[[hd-6.6,hu*.6,1.35],[hd+16,hu*.4,.8],74]],[3.9,()=>[[hd-1.2,6.3,.85],[hd+.6,hu,.65],62]],[4.7,()=>[[hd+1.6,6.2,.8],[hd+.2,hu,.65],58]],[5.7,()=>[[hd+7.6,2.3,.75],[hd-.6,hu,.6],46]],[7.4,()=>[[hd+7.4,-2.7,.95],[hd-.2,0,.45],38]],[1e3,()=>[[hd+7.4,-2.7,.95],[hd-.2,0,.45],38]]];
  let i=0;while(t>=K[i+1][0])i++;const a=K[i][1](),b=K[i+1][1](),q=sm((t-K[i][0])/(K[i+1][0]-K[i][0])),p=m3(a[0],b[0],q),l=m3(a[1],b[1],q);
  return{lead,v:F1.vl(t),hd,hu,hv,cam:E(...p),look:E(...l),fov:mix(a[2],b[2],q),blur:t<1.3?.03:t<6.4?.05+.15*sm((t-1.3)/.6)*(1-.6*sm((t-3.2)/.6)):0,roll:t>1.6&&t<3.4?-(M.hero.du||0)*.006:0,od:t>1.7&&t<6.4,boost:t<7}}
 const FILM={
 mcf1:{c:28,at:()=>place(28,185,470),shots:[{n:F1.T,go:one},{pop:.55,sp:T=>mix(.16,.42,sm((T-.8)/1.6)),keep:1,go:t=>one(F1.T+t)}]},
 m787b:{c:21,at:()=>place(21,190,170),shots:[
  // 遠くから望遠で。群れのうしろに、灯火が見えてくる
  {n:1.7,go(t){const lead=M.A+50*t,hd=lead-150+62*t;return{lead,v:50,hd,hu:-.2,hv:112,cam:E(M.A+152,1.1,2.3),look:E(lead-30,0,.7),fov:mix(8.5,7,sm(t/1.7)),blur:0}}},
  // 道のはしの地面。目の前を、2台ぬきながら通る
  {n:1.15,go(t){const hd=M.A+20+116*(t-.72),lead=M.A+20+18+50*(t-.72),n=exp(-(((t-.72)/.13)**2));return{lead,v:50,hd,hu:lane(hd-lead),hv:116,cam:E(M.A+24,-5.6,.38),look:E(mix(lead-26,hd+1,sm((t-.1)/.5)),mix(0,-1,sm(t/.7)),.6),fov:62,blur:.03+.1*n,shk:n*1.3,roll:-.05}}},
  // 追いぬかれる車の屋根から、うしろを見る
  {n:1.55,go(t){const lead=M.A+40+50*t,hd=lead-62+58*t,x=PACK[2];return{lead,v:50,hd,hu:lane(hd-lead),hv:108,cam:E(lead-x[0]+.2,x[1]*.98,1.62),look:E(lead-x[0]-14,mix(.6,-1.6,sm((t-.35)/.5)),.55),fov:66,blur:.07,shk:.25}}},
  // 道の上の高い所から、まっすぐ見おろす
  {n:1.15,go(t){const D=M.A+70,hd=D+116*(t-.5),lead=D+12+50*(t-.5);return{lead,v:50,hd,hu:lane(hd-lead),hv:116,cam:E(D-9,.4,10.5),look:E(D+mix(-14,30,sm((t-.12)/.75)),0,0),fov:58,blur:.02,shk:.7*exp(-(((t-.5)/.14)**2))}}},
  // 後ろのタイヤのわき。炎と、消えていく車
  {n:1.25,go(t){const lead=M.A+60+50*t,hd=lead-14+56*t,hu=lane(hd-lead);return{lead,v:50,hd,hu,hv:112,cam:E(hd-3.9,hu+1.75,.52),look:E(hd+5,hu+.55,.62),fov:70,blur:.17,shk:.35}}},
  // ゴールの線をこえる
  {pop:.62,sp:T=>mix(.20,.36,sm((T-.6)/1.6)),go(t,T){const v=t0=>40*(1-sm(t0/1.5)),hd=LAP-7+sumV(v,t);return{hd,hu:-.6,hv:v(t),fov:mix(40,33,sm(T/1.6)),od:t<.12,boost:t<.3,...orbit(hd,-.6,0,-(1.35+1.15*sm(T/2.4)+.1*Math.sin(T*.3)),mix(6.2,8.4,sm(T/2)),mix(.6,1.3,sm(T/2.4)))}}}]},
 veyron:{c:12,at:()=>place(12,120,330),shots:[
  // 置いていかれた1台。群れは、もう先へ行っている
  {n:1.7,go(t){return{lead:M.A+16+13*t+11*t*t,v:13+22*t,hd:M.A-70,hu:1.2,hv:0,lamp:0,cam:E(M.A-70-mix(5.6,4.9,t/1.7),-1.5,.55),look:E(M.A-50,1.1,.95),fov:48,blur:0,boost:0,eng:.16}}},
  // 灯がともる
  {n:1.35,go(t){const on=t<.38?0:t<.44?.8:t<.52?.15:1;return{lead:M.A+95+45*t,v:45,hd:M.A-70,hu:1.2,hv:0,lamp:on,cam:E(M.A-70+mix(5.4,4.4,t/1.35),1.2-mix(1.4,.9,t/1.35),.62),look:E(M.A-70,1.2,.62),fov:40,blur:0,boost:0,eng:t<.55?.18:.18+.5*Math.abs(Math.sin((t-.55)*8)),shk:t>.6?.25:0}}},
  // タイヤを鳴らして、とび出す
  {n:1.5,go(t){const v=a=>a<.42?1.5:cl((a-.42)*78,0,96),hd=M.A-70+sumV(v,t);return{lead:M.A+150+48*t,v:48,hd,hu:1.2,hv:v(t),smoke:t<.8,spinV:t<.42?46:0,cam:E(M.A-59.5,-1.9,.5),look:E(mix(M.A-70,hd+1,sm((t-.5)/.35)),1.2,.7),fov:mix(44,40,sm((t-.7)/.7)),blur:.02,boost:t>.42,od:t>.5,shk:t<1?.55:.2,eng:.6+.4*sm(t)}}},
  // 真上から。1列の群れを、黒い影がぬっていく
  {n:2.5,go(t){const lead=M.A+100+48*t,hx=-104+58*t,hd=lead+hx,c0=mix(lead-52,hd+4,sm((t-.55)/1.1));return{lead,v:48,hd,hu:lane(hx),hv:106,cam:E(c0-5,0,mix(40,27,sm(t/2.3))),look:E(c0+1.5,0,0),fov:50,blur:0,od:1,flat:1}}},
  // カメラを追いこして半回転。煙を上げて止まる
  {n:1.55,go(t){const v=a=>52*(1-sm(a/1.5)),hd=M.sp-26+sumV(v,t);return{hd,hu:mix(-1.9,-.4,sm(t/1.3)),hv:v(t),yaw:Math.PI*sm((t-.42)/.95),smoke:t>.34,brk:1,cam:E(M.sp+2.6,1.5,.75),look:E(Math.max(hd,M.sp-16),-.9,.55),fov:mix(56,46,sm(t/1.4)),blur:.03,boost:0,shk:.5*exp(-(((t-.55)/.25)**2)),eng:.35+.3*(1-t/1.5)}}},
  // 煙の中から
  {pop:.75,sp:T=>mix(.55,.8,sm(T)),go(t,T){const hd=M.sp-26+M.dv;return{hd,hu:-.4,hv:0,yaw:Math.PI,fog:T<.62,boost:0,fov:mix(44,34,sm(T/2)),eng:.17,...orbit(hd,-.4,Math.PI,Math.PI-.62*sm((T-.5)/2.2)-.1*Math.sin(T*.3),mix(7.0,8.6,sm((T-.4)/2)),mix(.7,1.3,sm((T-.4)/2)))}}}]}};

 const mk=(body,color,seat)=>({c:{seat,ice:0,v:0,dr:0,dc:0,boost:0,od:0,off:0,mud:0,cut:0,spin:0,air:0,vy:0,lx:0,slip:0,lv:0,wet:0,e:{},trick:0,imp:0},v:{last:{},flame:0,trail:[],ghost:0},body:'body_'+body,tire:'tire_normal',wing:null,color,spin:seat*2,pu:null});
 const wait=(ms,v)=>new Promise(r=>setTimeout(()=>r(v),ms));
 function play(i,end){const k=CARS[i].k,F=FILM[k]||FILM.mcf1,my=M={i,k,F,end,st:-1,t:0,ph:0,last:0,tick:1,shk:0,pop:1};
  if(!R3.ok){M=null;end(false);return}
  $('#app').classList.add('mv');Snd.bgm('');Fx.reset();
  // コースが間に合わないときは、ホームのコースで見せる
  const cars=Promise.race([Promise.all([k,...RIV].map(n=>R3.needCar(n))).then(()=>1),wait(8000,0)]),co=Promise.race([R3.needCourse(F.c).then(()=>F.c,()=>HC),wait(6000,HC)]);
  Promise.all([cars,co]).then(([ok,c])=>{if(M!==my)return;if(!ok||!R3.ok||R3.gl.isContextLost()){stop();end(false);return}
   if(R3.course!==c&&R3.useCourse(c)===false){c=HC;R3.useCourse(c)}M.co=c;M.hero=mk(k,0,20);M.hero.v.flame=P.flame;M.riv=PACK.map((_,j)=>mk(RIV[j%RIV.length],j%5,j));M.A=c===F.c?F.at():place(c,185,330);M.sp=spot(c);M.dv=sumV(a=>52*(1-sm(a/1.5)),1.55);cutTo(0)}).catch(()=>{if(M===my){stop();end(false)}})}
 function stop(){if(!M)return;M=null;$('#app').classList.remove('mv');Fx.reset();Snd.fly(null);Snd.bgm('home')}
 const lastN=()=>M.F.shots.length-1;
 function cutTo(n,skip){const s=M.F.shots[n],keep=s.keep&&!skip;M.st=n;M.t=0;M.ph=0;M.ds=null;if(!keep){if(!(n===lastN()&&M.F.c===12&&!skip))Fx.reset();for(const o of[M.hero,...M.riv]){o.pu=null;o.r=null;o.du=0}
   const b=$('#gaV .mvB');if(b){b.style.transition='none';b.style.opacity=n?.35:1;b.getBoundingClientRect();b.style.transition='';b.style.opacity=0}}
  M.od=0;if(n===lastN())vib([40,40,90])}
 const skip=()=>{if(M&&M.hero&&M.st<lastN())cutTo(lastN(),1)};
 // 車を1台置く
 function put(o,d,u,v,dt,wv=v){const C=M.co,h=Logic.ground(d,u,C)-R3.elev(d);if(o.pu===null)o.pu=u;const du=dt>1e-3?cl((u-o.pu)/dt,-16,16):o.du||0;o.pu=u;o.du=mix(o.du||0,du,1-exp(-14*dt));o.spin+=wv*dt/.38;o.c.v=v;o.c.lx=o.du;const t=performance.now()/1000;
  return{d,u,h,bh:0,yaw:Math.atan2(o.du,Math.max(20,v))*1.35,sus:Math.sin(t*41+o.c.seat*2)*.008*cl(v/40,0,1),bp:o.c.boost?.016:0,bl:-o.du*.0055,pitch:Math.atan2(Logic.elev(d+1.5,C)-Logic.elev(d-1.5,C),3),roll:0,body:o.body,tire:o.tire,wing:o.wing,color:o.color,spin:o.spin,steer:cl(o.du*.05,-.6,.6),al:1,br:0,c:o.c,v:o.v}}
 // 前照灯のまぶしさ。こちらを向いているほど強く、遠くでも点で見える
 function glare(bill,k,cam,g,fov){if(k.dk<.5||g<=0)return;const J=R3.pose(k),z=fov/50;for(const s of[-1,1]){const o=J.w(s*.62,.58,1.95),x=cam[0]-o[0],y=cam[1]-o[1],w0=cam[2]-o[2],l=Math.hypot(x,y,w0),f=(x*J.f[0]+y*J.f[1]+w0*J.f[2])/l;if(f<=.2)continue;const a=((f-.2)/.8)**1.6*k.dk*g,w=.10+l*z*.020;bill(o[0]+x/l*.3,o[1]+y/l*.3,o[2]+w0/l*.3,w*3.4,w*3.4,'dot',[1,.93,.80],-.30*a*Math.min(1,l/16),false,0);bill(o[0]+x/l*.32,o[1]+y/l*.32,o[2]+w0/l*.32,w*1.1,w*1.1,'dot',[1,.98,.94],-(.35+.65*Math.min(1,l/16))*a,false,0)}}
 function frame(){const now=performance.now();if(!M)return;if(M.st<0){Snd.fly({id:M.k,r:.17+.02*Math.sin(now*.004),g:.35,w:0,b:0,p:0});return}   // 読み込むあいだは、暗い中でエンジンだけが聞こえる
  const dt=Math.min(.05,(now-(M.last||now))/1000);M.last=now;let s=M.F.shots[M.st];
  M.t+=dt;if(s.n&&M.t>=s.n){const x=M.t-s.n;cutTo(M.st+1);s=M.F.shots[M.st];M.t=x}
  const T=M.t,st=dt*(s.sp?s.sp(T):1),end=!!s.pop;M.ph+=st;M.tick+=st*30;const t=s.sp?M.ph:T,H=M.hero,hc=H.c,q=s.go(t,T),{hd,hu,hv}=q,cam=q.cam,look=q.look,fov=q.fov;
  hc.od=q.od??!end?1:0;hc.boost=q.boost??1?1:0;if(hc.od&&!M.od){Snd.play(M.st?'boost':'od');vib([20,30,40])}M.od=hc.od;
  const cars=[],hk=put(H,hd,hu,hv,st,q.spinV||hv);if(q.yaw!==undefined){hk.yaw=q.yaw;hk.steer=-.5*(q.brk||0)}else if(end&&M.F.c!==28)hk.yaw=0;hk.br=q.brk||0;
  let dk=1,ex=1;if(end){const p=T-s.pop;dk=1-sm((p+.04)/.42);ex=1+.55*(R3.LOOK[M.co].night||0)*sm(T/.5)+.75*exp(-Math.max(0,p)*3.2)*sm(T/s.pop)}hk.dk=dk;cars.push(hk);
  if(q.lead!==undefined)M.riv.forEach((o,j)=>{const[b,u0]=PACK[j],d=q.lead-b+Math.sin(now*.0011+j*2)*.9,u=u0+Math.sin(now*.0016+j*1.7)*.25;if(d<4)return;cars.push(put(o,d,u,q.v,st));
   // 追いぬいた瞬間
   const r=hd-d;if(o.r!==null&&o.r<0&&r>=0){Snd.play('near',{g:.95,pan:Math.sign(u-hu),r:.92+.05*(j%3)});if(!q.flat)M.shk=Math.max(M.shk,.5);vib(14)}o.r=r});
  M.shk=Math.max(M.shk-dt*2.4,q.shk||0,0);const Q_=calm(),k=M.shk*.085*fov/50*Q_.sh,n1=Math.sin(now*.071)*Math.cos(now*.043+1),n2=Math.sin(now*.089+2)*Math.cos(now*.037);cam[0]+=n1*k;cam[1]+=n2*k*.7;look[1]+=n1*k*.6;
  if(q.smoke||q.fog)Fx.burn(hk,st,q.fog?.6:1);if(end&&M.pop&&T>=s.pop){M.pop=0;Fx.husk(hk);Snd.play('od',{g:.9});M.end&&M.end(true)}
  // 描く範囲は、カメラの前の、いちばん手前の道のりから
  const L=R3.LOOK[M.co],gr=Logic.surf(hd,M.co),r={tick:M.tick};let my=1e9;{let b=1e9;for(let d=hd-260;d<=hd+260;d+=6){const o=R3.at(d,0),x=(o[0]-cam[0])**2+(o[2]-cam[2])**2;if(x<b){b=x;my=d}}const f=R3.at(my,0),fx=Math.sin(f[3])*(look[0]-cam[0])+Math.cos(f[3])*(look[2]-cam[2]);my-=fx<0?95:12}
  for(const c of cars){Fx.car(c,st,r,my,L,c===hk,gr);const o=R3.at(c.d,c.u,0),z=Math.hypot(o[0]-cam[0],o[2]-cam[2])*fov/50;c.lod=z>110?2:z>(R3.lv<2?26:40)?1:0}
  R3.size(390+2*OX,VH+ST,Rq);
  R3.frame({t:now/1000,camD:my+8,gim:[],dec:Fx.dec(cars,my,now,[]),cam:{pos:cam,look,roll:(q.roll||0)*Q_.ro,fov},laps:1,tick:0,cars,got:()=>true,skids:[],blur:(q.blur||0)*Q_.bl,flash:end?.09*Q_.fl*exp(-(((T-s.pop)/.09)**2)):0,ex,wet:0,center:[195,VH*.45],parts:(bill,quad,at,puff)=>{glare(bill,hk,cam,q.lamp??1,fov);return Fx.draw(bill,quad,at,puff,st,hv,end?0:1,my,hu,now/1000)}});
  // 音: 影の車のエンジン。カメラに近いほど大きく、近づくあいだは高い
  const o=R3.at(hd,hu),ds=Math.hypot(o[0]-cam[0],o[2]-cam[2])*Math.min(1,fov/40+.15),ap=M.ds===null||dt<=0?0:cl((M.ds-ds)/dt/110,-1,1);M.ds=ds;M.ap=mix(M.ap||0,ap,1-exp(-18*dt));
  Snd.fly({id:M.k,r:(q.eng??(end?.30+.4*cl(hv/90,0,1):.72+.26*sm(t/(s.n||1))))*(1+.13*M.ap),g:cl(1.15/(1+(ds/20)**1.4),.06,1)*(end?.35+.5*exp(-T*.4):1),w:hv>50?.6:.05,b:hc.boost?cl(1.2/(1+(ds/14)**1.4),0,1):0,p:q.lead===undefined?0:.35/(1+Math.abs(hd-q.lead)/60)})}
 // 引いた中に隠しカーがあれば、順番が来る前に読んでおく
 const pre=l=>{if(R3.ok)for(const x of l)if(x.k==='cars'){const k=CARS[x.i].k;R3.needCourse((FILM[k]||FILM.mcf1).c).catch(()=>{});for(const n of[k,...RIV])R3.needCar(n).catch(()=>{})}};
 return{pre,play,stop,skip,FILM,get on(){return!!M},get st(){return M?M.st:-1},get last(){return!!M&&M.st===lastN()},frame(){try{frame()}catch(e){const f=M&&M.end,p=M&&M.pop;console.error(e);stop();if(f&&p)f(false)}}}})();
