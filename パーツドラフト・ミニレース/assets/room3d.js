'use strict';
/* ホーム、ガレージ、ドラフトのうしろに見せる、台にのった立体の車。
   レースと同じ R3 で描く。なぞると車が回る。立体を描けない端末では、写真と絵で代わりを見せる */
const Room=(()=>{
 // ショップの並びと同じ順。車の形と色
 const LOOKS=[['body_wedge','tire_normal','wing_low',1],['body_sprinter','tire_normal','wing_low',2],['body_box','tire_normal',null,3],['body_arrow','tire_slick','wing_high',4],['body_comet','tire_normal',null,0],...Logic.REAL.map(([k])=>['body_'+k,k==='jimny'?'tire_offroad':'tire_normal',null,0])].map(([body,tire,wing,color])=>({body,tire,wing,color}));
 const YAW=Math.PI-.72;
 let yaw=YAW,vy=0,hold=null,last=0,raf=0,list=[],view=null,y0=0,car=0,opening=false;
 // 画面ごとの、車を置く場所(390x844 の座標)とカメラまでの距離
 const spot=()=>{if(LS){   // 横向き: 高さ400 の座標
   if(cur==='home')return drawHome.tall?{x:drawHome.cc,y:VH*.37,dist:11.4+OY*.05,h:2.8,c:HC,cfg:Paint.look(LOOKS[P.car]),ring:P.ring}:{x:drawHome.cc,y:232+OY,dist:11.6+OY*.085,h:2.8,c:HC,cfg:Paint.look(LOOKS[P.car]),ring:P.ring};
   if(cur==='garage'&&gTab===0&&Paint.on)return{x:Paint.cc,y:214+OY,dist:11.6+OY*.085,h:2.6,c:HC,cfg:Paint.look(LOOKS[car]),ring:P.ring};
   if(cur==='garage'&&gTab===0)return{x:drawGarage.cc,y:200+OY,dist:12.2+OY*.085,h:2.6,c:HC,cfg:Paint.look(LOOKS[car]),ring:P.ring}}
  if(cur==='home')return{x:195,y:356,dist:11.9,h:2.75,c:HC,cfg:Paint.look(LOOKS[P.car]),ring:P.ring};
  if(cur==='garage'&&gTab===0)return{x:195,y:318,dist:11.4,h:2.35,c:HC,cfg:Paint.look(LOOKS[car]),ring:P.ring};
  if(cur==='draft'&&G0.room){const m=withSel(),b=m.body,me=G0.room.seats.find(s=>s.seat===G0.you)||{};return{x:LS?LX+104:117-EX*.5,y:LS?232+OY:318,dist:LS?16+OY*.085:18.6,h:LS?3.7:4.2,c:G0.room.course,cfg:b?{body:b.partId,tire:m.tire?m.tire.partId:'tire_normal',wing:m.wing?m.wing.partId:null,color:me.color||0,pc:Paint.pc(P.paint[b.partId])}:null,ring:P.ring}}
  return null};
 const R0={bump:0,LOOKS,
  show(i){car=i;if(R3.ok)R3.needCar(LOOKS[i].body).then(()=>{for(const j of[i+1,i-1])if(car===i&&LOOKS[j]&&!Logic.BY[LOOKS[j].body]?.hid)R3.needCar(LOOKS[j].body).catch(()=>{})}).catch(()=>{})},
  // 立体が使えないときに見せる、写真と絵
  back(i=P.car){return R3.ok?'':img('course'+HC,-800,-75,1990,995,'preserveAspectRatio="none"')+(cur==='draft'?'':stageArt(195,396,168,0,P.ring)+carArt(i,37,262,.99))},
  // 絵を撮ったあとに、すぐ描きなおす(画面が一瞬きえないように)
  now(){last=0;R0.frame()},
  open(){if(R3.boot($('#gl'))){R3.useCourse(HC);if(DRAW[cur]||cur==='home')refresh();if(cur)caps(cur)}},
  frame(){if(!R3.ok)return;const now=performance.now(),s=spot();
   // 重い端末では、描く細かさを下げる
   if(raf){list.push(now-raf);if(list.length>=80){const m=list.sort((a,b)=>a-b)[40];list=[];if(s&&m<400)tune(m,27)}}raf=now;
   if(!s){view=null;return}const fast=hold||Math.abs(vy)>.3||R0.bump>0||y0||!view||view.mv;if(!fast&&now-last<30)return;
   const dt=Math.min(.1,(now-last)/1000);last=now;if(R3.course!==s.c){if(R3.fit(s.c))R3.useCourse(s.c);else if(R0.w!==s.c){R0.w=s.c;R3.ready(s.c).catch(()=>{}).finally(()=>{R0.w=-1;if(spot()&&spot().c===s.c&&R3.course!==s.c)R3.useCourse(s.c)})}}
   if(!hold){vy*=Math.exp(-dt*2.6);yaw+=(vy+.22)*dt}
   if(R0.bump>0){y0=.001;R0.v=2.6*R0.bump;R0.bump=0}if(y0){R0.v-=15*dt;y0+=R0.v*dt;if(y0<=0){if(R0.v<-1.1){y0=.001;R0.v*=-.32}else y0=0}}
   if(view&&view.H!==VH+ST)view=null;const k=view?1-Math.exp(-dt*9):1,v=view||(view={H:VH+ST});let mv=0;for(const q of['x','y','dist','h']){const a=v[q]===undefined?s[q]:v[q];v[q]=a+(s[q]-a)*k;if(Math.abs(v[q]-s[q])>.02)mv=1}v.mv=mv;
   // 道をまたぐ広告が近くにあるコースでは、ロゴと重ならないように、広告を通りすぎた所に台を置く
   const bg=World.boardsAt.find(q=>q[0]==='bgan'&&q[1]<150),D0=bg?bg[1]+(s.c===17||s.c===21?46:20):25.5,w=390+2*OX,g=R3.at(D0,0).slice(),p=R3.at(D0-v.dist,0).slice(0,3);p[1]=g[1]+v.h;
   R3.size(w,VH+ST,Rq);
   R3.frame({t:now/1000,camD:D0-v.dist+10,laps:1,cam:{pos:p,look:[g[0],g[1]+.95,g[2]],roll:0,fov:LS?32:59.5,sh:[(v.x-195)/(w/2),1-(v.y+ST)/((VH+ST)/2)]},carts:[],got:()=>true,skids:[],blur:0,ring:{d:D0,u:0,n:s.ring,a:yaw,car:s.cfg?1-Math.min(.7,y0):0},
    cars:s.cfg?[{d:D0,u:0,h:.345+y0,yaw,pitch:0,roll:0,spin:0,steer:-.45,al:1,br:0,...s.cfg}]:[],parts:()=>{}})}};
 addEventListener('pointerdown',e=>{if(!R3.ok||hold||!e.target.closest||!e.target.closest('[data-spin]'))return;hold={id:e.pointerId,x:rx(e),t:performance.now(),sum:0};vy=0});
 addEventListener('pointermove',e=>{if(!hold||e.pointerId!==hold.id)return;const x=rx(e),d=x-hold.x,t=performance.now(),dt=Math.max(8,t-hold.t)/1000;hold.x=x;hold.t=t;hold.sum+=Math.abs(d);yaw-=d*.0105;vy+=(-d*.0105/dt-vy)*.4;
  if(hold.sum>8&&press){press.classList.remove('down');press=null}});   // 回したときは、押したことにしない
 for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(hold&&e.pointerId===hold.id){if(performance.now()-hold.t>90)vy=0;vy=Math.max(-9,Math.min(9,vy));hold=null}});
 return R0})();
