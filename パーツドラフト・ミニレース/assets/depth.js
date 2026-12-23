'use strict';
/* ブーストの演出、ホームの台、タイムアタック、ミッション、実績と称号、パーツの熟練度。
   screens.js のあとに読み込む。部品と保存データ P は index.html のものを使う */

/* ---------- ブーストの演出。レース中とショップの見本が同じ関数で描く ---------- */
// 原点は車の後ろの中央。y が大きいほど後ろ。p は強さ 0〜1、t はミリ秒
const FlameFx=(()=>{
 const fr=v=>v-Math.floor(v),wob=(t,k)=>.93+.07*Math.sin(t*.041+k*2.1)*Math.cos(t*.023+k);
 const tongue=(c,x,w,l,bend)=>{c.beginPath();c.moveTo(x-w,0);c.bezierCurveTo(x-w*1.5,l*.28,x-w*.7+bend*.4,l*.62,x+bend,l);c.bezierCurveTo(x+w*.7+bend*.4,l*.62,x+w*1.5,l*.28,x+w,0);c.closePath()};
 const grad=(c,l,s)=>{const g=c.createLinearGradient(0,0,0,l);s.forEach(([o,v])=>g.addColorStop(o,v));return g};
 const star=(c,x,y,r,a)=>{c.beginPath();for(let i=0;i<10;i++){const q=a+i*Math.PI/5,z=i%2?r*.48:r;c.lineTo(x+z*Math.sin(q),y-z*Math.cos(q))}c.closePath()};
 const petal=(c,x,y,r,a)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(1,.62);c.beginPath();c.moveTo(0,-r);c.bezierCurveTo(r*1.2,-r*.5,r*.9,r,0,r*.8);c.bezierCurveTo(-r*.9,r,-r*1.2,-r*.5,0,-r);c.closePath();c.restore()};
 // 流れていく粒。n個、長さl、f(x,y,進みぐあい,番号)
 const flow=(t,n,l,sp,wide,f)=>{for(let i=0;i<n;i++){const h=fr(Math.sin(i*91.7+3)*437.5),k=fr(t*sp+i/n),x=(h-.5)*wide*(.35+k);f(x,k*l,k,i,h)}};
 const jets=(c,t,p,out,mid,core,l=66)=>{for(const s of[-9,9]){const q=p*wob(t,s),b=Math.sin(t*.018+s)*2.2;tongue(c,s,7.5,l*q,b);c.fillStyle=grad(c,l*q,out);c.fill();tongue(c,s,5,l*.68*q,b*.7);c.fillStyle=grad(c,l*.68*q,mid);c.fill();tongue(c,s,2.7,l*.4*q,b*.4);c.fillStyle=core;c.fill()}};
 const L0=[
  // 炎
  (c,p,t)=>{jets(c,t,p,[[0,'#F2641C'],[.55,'rgba(224,58,30,.95)'],[1,'rgba(180,30,20,0)']],[[0,'#FFC23A'],[.7,'#FF9420'],[1,'rgba(255,130,30,0)']],'#FFF3C8');flow(t,6,74*p,.0021,30,(x,y,k,i)=>{c.globalAlpha=(1-k)*.9;c.fillStyle=i%2?'#FFB02E':'#F2641C';c.beginPath();c.arc(x,y+10,2.1*(1-k)+.5,0,7);c.fill()})},
  // ロケット: 太い1本と、縞になった芯
  (c,p,t)=>{const l=84*p*wob(t,1);tongue(c,0,13,l,0);c.fillStyle=grad(c,l,[[0,'#6FA0D8'],[.5,'rgba(62,106,178,.9)'],[1,'rgba(40,70,140,0)']]);c.fill();tongue(c,0,8.5,l*.8,0);c.fillStyle=grad(c,l*.8,[[0,'#E6F1FB'],[.6,'#A9CBEE'],[1,'rgba(150,190,235,0)']]);c.fill();c.fillStyle='#FFFFFF';for(let i=0;i<4;i++){const y=8+i*13*p+Math.sin(t*.03)*1.2,r=5.2-i*1.05;c.globalAlpha=.95-i*.17;c.beginPath();c.moveTo(0,y-r*1.3);c.lineTo(r,y);c.lineTo(0,y+r*1.3);c.lineTo(-r,y);c.closePath();c.fill()}},
  // ミントのけむり
  (c,p,t)=>{const a=[];flow(t,13,88*p,.00135,30,(x,y,k,i)=>a.push([x,y,k,i]));a.sort((u,v)=>v[2]-u[2]);for(const[x,y,k]of a){c.globalAlpha=Math.min(1,(1-k)*1.5);const r=4.5+k*11;c.fillStyle='#7FB8A8';c.beginPath();c.arc(x,y+3,r+1.3,0,7);c.fill()}for(const[x,y,k]of a){c.globalAlpha=Math.min(1,(1-k)*1.5);const r=4.5+k*11;c.fillStyle=k<.5?'#E9F8F1':'#CDEBDF';c.beginPath();c.arc(x,y+3,r,0,7);c.fill();c.fillStyle='#FFFFFF';c.beginPath();c.arc(x-r*.28,y+3-r*.3,r*.42,0,7);c.fill()}},
  // さくら
  (c,p,t)=>{tongue(c,0,11,56*p*wob(t,2),0);c.fillStyle=grad(c,56*p,[[0,'rgba(255,240,245,.95)'],[1,'rgba(255,190,210,0)']]);c.fill();flow(t,17,92*p,.00115,46,(x,y,k,i,h)=>{c.globalAlpha=Math.min(1,(1-k)*2);petal(c,x+Math.sin(t*.006+i)*4,y+6,5.4-k*1.4,t*.005*(h>.5?1:-1)+i);c.fillStyle=['#FFC3D4','#FFE1EA','#F59AB5'][i%3];c.fill();c.strokeStyle='rgba(176,74,108,.55)';c.lineWidth=.8;c.stroke()})},
  // 星くず
  (c,p,t)=>{tongue(c,0,10,64*p*wob(t,3),0);c.fillStyle=grad(c,64*p,[[0,'rgba(255,236,170,.95)'],[1,'rgba(230,170,60,0)']]);c.fill();flow(t,12,92*p,.0012,42,(x,y,k,i)=>{c.globalAlpha=Math.min(1,(1-k)*2);star(c,x,y+7,(i%3?4.4:6.6)*(1-k*.4),t*.004+i);c.fillStyle=i%2?'#FFD75A':'#FFF1BD';c.fill();c.strokeStyle='#A8720F';c.lineWidth=.9;c.stroke()})},
  // 火花
  (c,p,t)=>{for(const s of[-10,10]){tongue(c,s,4.5,22*p*wob(t,s),0);c.fillStyle='#FFE7A6';c.fill()}c.lineCap='round';flow(t,26,86*p,.0034,62,(x,y,k,i)=>{const s=i%2?10:-10;c.globalAlpha=1-k;c.strokeStyle=['#FFF3CE','#FFC24A','#F0842A'][i%3];c.lineWidth=2.1*(1-k)+.5;c.beginPath();c.moveTo(s*(1-k*.4)+x,y);c.lineTo(s*(1-k*.4)+x*1.16,y+9*(1-k)+3);c.stroke()})},
  // いなずま
  (c,p,t)=>{const f=Math.floor(t/70);c.lineJoin='round';c.lineCap='round';for(const s of[-9,9]){const r=Logic.rng(f*7+s+99);c.beginPath();c.moveTo(s,0);let y=0,x=s;while(y<74*p){y+=9+r()*7;x=s+(r()-.5)*17*(.5+y/74);c.lineTo(x,y)}c.strokeStyle='#5A4A9A';c.lineWidth=6.5;c.globalAlpha=.85;c.stroke();c.strokeStyle='#FFE36A';c.lineWidth=3.4;c.globalAlpha=1;c.stroke();c.strokeStyle='#FFFDF0';c.lineWidth=1.2;c.stroke()}},
  // にじのリボン
  (c,p,t)=>{const K=['#D9544A','#EE9440','#F2CE58','#69B274','#5A93CC','#8C74B8'],l=86*p;K.forEach((k,i)=>{const x0=-12.5+i*5;c.beginPath();for(let y=0;y<=l;y+=4){const x=x0*(1-y/l*.25)+Math.sin(y*.075-t*.011)*4.5*(y/l);y?c.lineTo(x,y):c.moveTo(x,y)}c.strokeStyle=k;c.lineWidth=5.4;c.lineCap='butt';const g=c.createLinearGradient(0,0,0,l);g.addColorStop(0,k);g.addColorStop(.7,k);g.addColorStop(1,k+'00');c.strokeStyle=g;c.stroke()})}];
 return(c,i,p,t)=>{c.save();(L0[i]||L0[0])(c,p,t);c.restore()}})();
// ショップの見本。走っている車を小さな画面に描く
const demos=window.demos2=new Set();
function demo(host,i,x,y,w,h,k=1){const e=document.createElement('canvas');e.width=w*DPR;e.height=h*DPR;e.className='demo';e.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;host.append(e);demos.add({e,i,w,h,k,last:0})}
// 道は24コマのくり返し(road.webp)。車は、今ホームに飾っている車のうしろ姿
const PIC={};const pic=n=>{if(!PIC[n]){PIC[n]=new Image();PIC[n].src=`assets/pic/${n}.webp`}return PIC[n].complete&&PIC[n].naturalWidth?PIC[n]:null};
function demoFrame(t){for(const o of demos){if(!o.e.isConnected){demos.delete(o);continue}if(t-o.last<30)continue;o.last=t;const c=o.e.getContext('2d'),{w,h}=o,rd=pic('road'),car=pic(P.car<5?'back'+P.car:'b_'+CARS[P.car].k);c.setTransform(DPR,0,0,DPR,0,0);c.fillStyle='#3F444F';c.fillRect(0,0,w,h);
  const k=Math.max(w/152,h/224),sw=152*k,sh=224*k;if(rd)c.drawImage(rd,Math.floor(t*.024+o.i*5)%24*152,0,152,224,(w-sw)/2,(h-sh)/2,sw,sh);if(!car)continue;
  const z=sw*.72,x=w/2+Math.sin(t*.0017+o.i)*1.2,y=h/2-sh*.07+Math.sin(t*.045+o.i)*.35;c.fillStyle='rgba(5,8,20,.5)';c.beginPath();c.ellipse(x,y+z*.40,z*.50,z*.085,0,0,7);c.fill();c.drawImage(car,x-z/2,y-z/2,z,z);
  c.save();c.translate(x,y+z*.35);c.scale(z/64,z/64*.80);FlameFx(c,o.i,.94+.05*Math.sin(t*.01),t);c.restore()}}

/* ---------- 車をのせる台 ---------- */
const stageArt=(x,y,rx,ry,n)=>img('ring'+n,x-rx*1.03,y-rx*.50,rx*2.06,rx*1.1);

/* ---------- 数えもの。ミッションと実績は、ここの数字だけを見る ---------- */
/*@rules*/
const CNT=['race','win','top2','match','boost','perfect','ta','gp','humble','newpart','drift','trick','smash',...Logic.COURSES.map((_,i)=>'win'+i)];
/*@end*/
{const D0={cnt:{},ta:{},taP:null,taC:0,md:null,mw:null,ach:{},title:'',use:{},seen:0};for(const k in D0)if(P[k]===undefined)P[k]=D0[k];
 for(const k of CNT)if(!P.cnt[k])P.cnt[k]={race:P.stat.races,win:P.stat.wins,gp:P.stat.gp}[k]||0;
 for(const b of P.best){if(b.c===undefined)b.c=0;if(b.old===undefined&&!b.v2)b.v2=1}
 // 走り方が新しくなったので、前の走りのタイムは消す(メダルと順位の数は残す)
 if(!P.v3){P.v3=1;P.best=[];for(const k in P.ta){delete P.ta[k].t;delete P.ta[k].p;delete P.ta[k].i}if(P.seen)addMail({ic:'ガレージ',t:'レースが新しくなりました',b:'自分でハンドルを切って走るようになりました。左右になぞって曲がり、カーブでドリフト、ジャンプ台で技を決めてゲージをためます。走り方が変わったので、前のタイムの記録は消えています。メダルはそのまま残っています。',coin:500,gem:20})}
 // コースと車の動きが変わり、目安のタイムもきびしくしたので、試走のタイムは取り直し
 if(!P.v5){P.v5=1;if(Object.values(P.ta).some(r=>r.t))addMail({ic:'タイマー',t:'試走のメダルがきびしくなりました',b:'コースと車の動きを作り直し、メダルの目安タイムも決め直しました。試走の記録とメダルの表示は取り直しになります。受け取ったごほうびと実績は、そのまま残っています。'})}
 if(!P.seen){P.seen=1;addMail({ic:'ガレージ',t:'新しい遊びが増えました',b:'コースは12あります。走るコースによって、速いパーツが変わります。ホームの「試走」では1人でタイムに挑戦でき、メダルがもらえます。「目標」には毎日のミッションと実績があります。'})}save()}
const add=(k,n=1)=>P.cnt[k]=(P.cnt[k]||0)+n;
/*@rules*/
const MLV=[1,3,6,10,15,21,28,36,45,55],mlv=id=>MLV.filter(n=>(P.use[id]||0)>=n).length;
const medalN=()=>Object.values(P.ta).reduce((a,v)=>a+(v.m||0),0);
const winK=k=>Logic.COURSES.map((_,i)=>P.cnt['win'+i]||0).sort((a,b)=>b-a)[k-1],winMin=()=>winK(4);   // 多い順に k 番目のコースの1位の数
/*@end*/
const spec=p=>({partId:p[0],rarity:Logic.BY[p[0]].r||p[1],q:0});

/* ---------- ミッション。日付から決まるので、全員が同じ内容になる ---------- */
const MD=[['race',2,'レースを2回完走する'],['race',3,'レースを3回完走する'],['top2',1,'レースで2位までに入る'],['win',1,'レースで1位になる'],['perfect',3,'PERFECTを3回出す'],['perfect',5,'PERFECTを5回出す'],['boost',15,'ブーストを15回使う'],['drift',12,'ドリフトを12回決める'],['trick',4,'ジャンプの技を4回決める'],['smash',3,'フルパワーで3回はじき飛ばす'],['ta',2,'試走を2回走る'],['match',2,'ランダムマッチで2回走る']];
const MW=[['race',12,'レースを12回完走する'],['win',4,'レースで4回1位になる'],['perfect',25,'PERFECTを25回出す'],['drift',70,'ドリフトを70回決める'],['trick',25,'ジャンプの技を25回決める'],['ta',8,'試走を8回走る'],['top2',8,'2位までに8回入る']];
const weekKey=()=>{const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);return'w'+d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const hashS=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
function pickM(list,key,n){const r=Logic.rng(hashS(key)),a=[...list],out=[];while(out.length<n){const m=a.splice(Math.floor(r()*a.length),1)[0];if(!out.some(o=>o[0]===m[0]))out.push(m)}return out}
function missions(w){const k=w?'mw':'md',key=w?weekKey():today();if(!P[k]||P[k].key!==key){P[k]={key,base:{...P.cnt},got:[]};save()}const s=P[k];return pickM(w?MW:MD,key,3).map(([c,n,t],i)=>({t,n,v:Math.max(0,Math.min(n,(P.cnt[c]||0)-(s.base[c]||0))),got:s.got.includes(i),rw:w?{coin:1500,gem:10}:{coin:300}}))}
const allRw=w=>w?{coin:3000,gem:40}:{gem:10};

/* ---------- 実績。最後の段で称号がもらえる ---------- */
/*@rules*/
const ACH=[
 {id:'race',ic:'タイマー',t:'完走した回数',f:()=>P.cnt.race,n:[10,50,200],ti:['走り屋','ベテラン','鉄人']},
 {id:'win',ic:'王冠',t:'1位になった回数',f:()=>P.cnt.win,n:[5,25,100],ti:['期待の新人','エース','伝説のレーサー']},
 {id:'all',ic:'ゴール旗',t:'ちがう4つのコースで1位',f:winMin,n:[1,5,20],ti:['旅するレーサー','コース職人','四冠王'],s:'回ずつ'},
 {id:'all12',ic:'ゴール旗',t:'12のコースすべてで1位',f:()=>winK(12),n:[1,3,10],ti:['日本一周','コースの達人','全制覇'],s:'回ずつ'},
 {id:'perfect',ic:'操作',t:'PERFECTを出した回数',f:()=>P.cnt.perfect,n:[20,150,600],ti:['タイミング上手','精密機械','神の親指'],un:[1,'flame',6]},
 {id:'humble',ic:'チェック',t:'NとRのパーツだけで1位',f:()=>P.cnt.humble,n:[1,5,20],ti:['目利き','隠れた実力者','無印の王'],un:[1,'flame',5]},
 {id:'medal',ic:'ランキング',t:'試走でとったメダル',f:medalN,n:[4,10,16],ti:['挑戦者','タイムハンター','最速の証'],un:[2,'flame',7]},
 {id:'medal2',ic:'ランキング',t:'12のコースでとったメダル',f:medalN,n:[24,36,48],ti:['メダル集め','スピードマスター','全コース最速']},
 {id:'col',ic:'ガレージ',t:'図鑑にのせたパーツ',f:colN,n:[30,45,COLM],ti:['収集家','パーツ博士','図鑑の主'],un:[1,'ring',5]},
 {id:'cars',ic:'ガレージ',t:'ガレージに集めた車',f:()=>P.cars.length,n:[6,14,CARS.length],ti:['車好き','目のこえた収集家','伝説のガレージ']},
 {id:'mast',ic:'アカウント',t:'熟練度5以上のパーツ',f:()=>Logic.PARTS.filter(p=>mlv(p.id)>=5).length,n:[1,5,12],ti:['こだわり派','万能工具','整備の達人']},
 {id:'gp',ic:'ショップ',t:'週末グランプリの優勝',f:()=>P.cnt.gp,n:[1,5,20],ti:['週末の主役','カップの常連','グランプリ王']}];
const ACR=[{coin:500},{coin:1500,gem:20},{coin:4000,gem:60}];
/*@end*/
const canClaim=()=>[0,1].reduce((a,w)=>{const m=missions(w),g=P[w?'mw':'md'].got;return a+m.filter(x=>!x.got&&x.v>=x.n).length+(g.length===3?1:0)},0)+ACH.reduce((a,x)=>a+((P.ach[x.id]||0)<x.n.length&&x.f()>=x.n[P.ach[x.id]||0]?1:0),0);
let mTab=0;const gbar=(x,y,w,p,h=9)=>R(x,y,w,h,h/2,WH,'opacity=".16"')+(p>0?R(x,y,Math.max(h,w*Math.min(1,p)),h,h/2,'url(#st)'):'');
function drawGoal(){const head=bigSeg(102,['きょう','今週','実績'],mTab,'mTab');let y=8,b='';
 if(mTab<2){const l=missions(mTab),s=P[mTab?'mw':'md'],done=s.got.length;b+=T(22,y+12,mTab?'月曜の0時に新しくなります':'毎日0時に新しくなります',11.5,NL,'start',{w:800});y+=26;
  l.forEach((m,i)=>{const ok=m.v>=m.n;b+=panel(16,y,358,88,18)+T(32,y+29,m.t,15,m.got?NL:WH)+gbar(32,y+42,m.got?326:206,m.v/m.n,10)+T(32,y+74,`${m.v} / ${m.n}`,12,NL,'start',{w:800})+(m.got?T(358,y+30,'受け取りずみ',12,PL,'end'):prize(358-prizeW(m.rw),y+30,m.rw)+(ok?sbtn(`mGet:${mTab}:${i}`,250,y+44,108,32,'受け取る','primary',13.5):sbtn('none',250,y+44,108,32,'挑戦中','ghost',13)));y+=98});
  const all=done>=3,got=s.got.includes(9);b+=R(16,y+4,358,92,20,'#000','opacity=".35"')+R(16,y,358,92,20,'#1C1F23',st('#FFCC00',1.5))+cupArt(30,y+12,.55)+T(112,y+32,'3つとも達成',16)+prize(112,y+60,allRw(mTab),14)+(got||done>3?T(358,y+52,'受け取りずみ',12,YE,'end'):all?sbtn(`mGet:${mTab}:9`,246,y+30,112,36,'受け取る','primary',14):T(358,y+52,`${done} / 3`,20,YE,'end',{D:1}));y+=118}
 else{b+=T(22,y+12,'称号は、ガレージの「レーサー」で付けかえられます',11.5,NL,'start',{w:800});y+=26;for(const a of ACH){const k=P.ach[a.id]||0,v=a.f(),max=k>=a.n.length,n=a.n[Math.min(k,a.n.length-1)],ok=!max&&v>=n,un=a.un&&a.un[0]===k?(a.un[1]==='flame'?FLAMES:RINGS)[a.un[2]].n:'';
   b+=panel(16,y,358,104,18)+C(48,y+36,20,max?'#8A6418':'#4A4F56',st(max?'#FFCC00':WH,1.5,max?1:.2))+icon(a.ic,34,y+22,.44,WH,'none')+T(80,y+28,a.t,14)+T(80,y+47,max?`称号「${a.ti[2]}」まで達成`:`称号「${a.ti[k]}」`+(un?` と「${un}」`:''),11.5,max?PL:ORL,'start',{e:sq(`称号「${a.ti[Math.min(k,2)]}」`+(un?` と「${un}」`:''),11.5,max?270:190)})+[0,1,2].map(i=>C(322+16*i,y+24,5.5,i<k?'#FFCC00':DK,st(i<k?'#8A6418':'#6A7077',1.5))).join('')+gbar(32,y+66,max?326:212,v/n,10)+T(32,y+94,`${fmt(v)} / ${fmt(n)}${a.s||''}`,11.5,NL,'start',{w:800})+(max?'':ok?sbtn('aGet:'+a.id,256,y+60,102,32,'受け取る','primary',13.5):prize(358-prizeW(ACR[k],12),y+75,ACR[k],12));y+=114}}
 page('goal','目標','tab:2',-1,150,y+16,b,head)}
function mGet(w,i){const l=missions(w),s=P[w?'mw':'md'];let r;if(i===9){if(s.got.length!==3)return;r=allRw(w)}else{const m=l[i];if(!m||m.got||m.v<m.n)return;r=m.rw}s.got.push(i);payOut(r,'ミッション達成')}
function payOut(r,t,nm='',art=''){P.coins+=r.coin||0;P.gems+=r.gem||0;save();refresh();const s=[r.coin&&fmt(r.coin)+' コイン',r.gem&&fmt(r.gem)+' ジェム'].filter(Boolean).join(' と ');gotModal(t,nm||s,'SR',art||(r.coin&&r.gem?at('通貨/コイン',110,346,1.3)+at('通貨/ジェム',200,346,1.3):at('通貨/'+(r.coin?'コイン':'ジェム'),147,338,1.5)),nm?s:'')}
function aGet(id){const a=ACH.find(a=>a.id===id),k=P.ach[id]||0;if(!a||k>=a.n.length||a.f()<a.n[k])return;P.ach[id]=k+1;if(!P.title)P.title=id+':'+k;let x='';if(a.un&&a.un[0]===k){const[,t,i]=a.un;if(!P[t+'s'].includes(i))P[t+'s'].push(i);x=` と「${(t==='flame'?FLAMES:RINGS)[i].n}」`}payOut(ACR[k],'実績達成',`称号「${a.ti[k]}」${x}`,cupArt(129,318,1.1))}
const titleOf=()=>{const[a,k]=(P.title||'').split(':'),x=ACH.find(q=>q.id===a);return x&&(P.ach[a]||0)>k?x.ti[k]:''};
const myTitles=()=>ACH.flatMap(a=>a.ti.slice(0,P.ach[a.id]||0).map((t,k)=>[a.id+':'+k,t]));
function titleModal(){const l=[['','なし'],...myTitles()],rows=Math.ceil(l.length/2),h=Math.min(640,150+rows*46),y=Math.round((844-h)/2);modal(y,h,T(195,y+40,'称号をえらぶ',19,WH,'middle',{D:1})+l.map(([k,t],i)=>{const x=40+156*(i%2),yy=y+62+(Math.min(46,(h-150)/rows))*(i>>1),on=P.title===k;return`<g class="round" data-act="tSet:${k}">`+R(x,yy,154,Math.min(38,(h-150)/rows-5),12,on?'url(#seg)':DK,st(WH,1,on?.5:.14))+T(x+77,yy+Math.min(38,(h-150)/rows-5)/2+5,t,13,on?INK:WH,'middle',{e:sq(t,13,140)})+'</g>'}).join('')+btn('close',44,y+h-68,302,46,'とじる','navy')+closeX(y))}

/* ---------- 試走(タイムアタック)。1周だけ、自分の記録を相手に走る ---------- */
/*@rules*/
// 1周の目安。何万回も走らせて見つけた限界のタイムの、およそ 1.06〜1.12 倍がプラチナ(試験の道具は opt.cjs)
const MEDT=[[23.6,21.4,19.8,18.6],[26.6,24.0,22.3,20.9],[23.4,21.2,19.7,18.5],[24.1,21.8,20.2,19.0],[24.9,22.5,20.9,19.6],[23.9,21.7,20.1,18.8],[24.7,22.3,20.7,19.4],[23.7,21.5,19.9,18.7],[24.0,21.7,20.1,18.9],[24.0,21.8,20.1,18.9],[25.0,22.7,21.0,19.7],[24.3,22.0,20.3,19.1]],MEDN=['ブロンズ','シルバー','ゴールド','プラチナ'],MEDC=[['#D9925A','#8A4F22'],['#D3DAE6','#76819A'],['#F2C84B','#94690F'],['#BFE9E4','#4F8F8C']],MEDR=[{coin:300},{coin:600},{coin:1000,gem:10},{coin:2000,gem:30}];
/*@end*/
const medal=(x,y,s,i,on=true)=>G(x,y,s,`<path d="M-11 -22 L-3 -4 L3 -4 L11 -22 L4 -22 L0 -13 L-4 -22 Z" fill="${on?'#B5473F':'#3A3F45'}" ${st('#0B0D0F',1.4)}/>`+C(0,6,13,on?MEDC[i][0]:'#17191C',st(on?MEDC[i][1]:'#3A3F45',2.4))+(on?C(0,6,9,'none',st(MEDC[i][1],1.2))+`<path d="M0 0 l1.9 3.8 4.2 .6 -3 3 .7 4.2 -3.8 -2 -3.8 2 .7 -4.2 -3 -3 4.2 -.6 Z" fill="${MEDC[i][1]}"/>`+`<path d="M-8 1 Q-6 -4 -1 -5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".75"/>`:T(0,11,'?',12,'#6A7077','middle')));
const owned=id=>RARS.filter((q,i)=>P.col[id]>>i&1);
if(!P.taP||!Logic.SLOTS.every(s=>P.taP[s]&&Logic.BY[P.taP[s][0]]))P.taP={body:['body_sprinter','N'],tire:['tire_normal','N'],engine:['eng_turbo','N'],wing:['wing_low','N']};
// コースの小さな地図を、写真の上に重ねて使う
// コースの小さな地図
const mapArt=(i,x,y,s,w=5)=>G(x,y,s,L(MAPS[i],'#0B0D0F',w+3)+L(MAPS[i],WH,w*.5));
const mudOf=i=>i===3?['雪だまり','#DCE8F5']:i===9?['溶岩','#F2703A']:['ぬかるみ','#8A6238'];
const segBar=(i,x,y,w)=>{let p=x,s='';for(const g of Logic.COURSES[i].segments){const q=w*g.length/Logic.LAP;s+=R(p.toFixed(1),y,(q+.4).toFixed(1),10,0,{curve:'#E0705A',mud:mudOf(i)[1],jump:'#9AA3B8',boostPad:'#F2B93C'}[g.type]||'#6A7077');p+=q}return`<clipPath id="sb${i}${Math.round(x)}${Math.round(y)}">${R(x,y,w,10,5,WH)}</clipPath><g clip-path="url(#sb${i}${Math.round(x)}${Math.round(y)})">${s}</g>`};
const segKey=(x,y,i)=>[['カーブ','#E0705A'],mudOf(i),['ジャンプ','#9AA3B8'],['加速床','#F2B93C']].map(([t,c],k)=>R(x+80*k,y-8,9,9,2.5,c)+T(x+13+80*k,y,t,10.5,NL,'start',{w:800})).join('');
// 走り方が変わる前の記録(v が 5 でない物)は使わない。m は、ごほうびを受け取ったメダルの数
const taRec=(c=P.taC)=>{const r=P.ta[c];return r&&r.v===5?r:{m:r?r.m||0:0}},taMed=c=>{const r=taRec(c);return r.t?MEDT[c].filter(t=>r.t<=t).length:0};
// 試走で走れるのも、持っている車だけ
function taOwn(){if(!myBodies().includes(P.taP.body[0])){P.taP.body=['body_sprinter','N'];save()}}
function drawTa(){taOwn();const c=P.taC,C0=Logic.COURSES[c],r=taRec(),m=Object.fromEntries(Logic.SLOTS.map(s=>[s,spec(P.taP[s])])),z=Logic.stats(m);let y=8,b='';
 R3.needCourse(c).catch(()=>{});
 Logic.COURSES.forEach((_,i)=>{const x=16+90.7*(i%4),yy=y+84*(i>>2),k=taMed(i);b+=courseCard(i,x,yy,84,76,i===c,'taC:'+i,'tc',mapArt(i,x+42-320*.30,yy+23-102*.30,.30,11)+[0,1,2,3].map(j=>C(x+24+12*j,yy+69.5,3,j<k?MEDC[j][0]:'#3A3F45')).join(''))});y+=262;
 b+=panel(16,y,358,182,20)+T(32,y+28,C0.name,18,WH,'start',{D:1})+T(358,y+27,C0.hint,11.5,NL,'end',{w:800})+segBar(c,32,y+40,326)+segKey(32,y+66,c);
 MEDN.forEach((n,i)=>{const x=72+82*i;b+=medal(x,y+100,.95,i,i<taMed(c))+T(x,y+136,ftime(MEDT[c][i]),12,i<taMed(c)?WH:NL,'middle')});b+=T(32,y+166,'自己ベスト',12,NL,'start',{w:800})+T(358,y+168,r.t?ftime(r.t):'まだ走っていません',r.t?19:13,r.t?YE:NL,'end',r.t?{D:1}:{});y+=198;
 b+=T(22,y+10,'走るマシン',14,WH,'start',{D:1})+T(370,y+10,'持っている車と、図鑑のパーツから選べます',11,NL,'end',{w:800});y+=22;
 Logic.SLOTS.forEach((s,i)=>{const[id,q]=P.taP[s],x=16+90.7*i;b+=`<g class="round" data-act="taS:${s}">`+R(x,y+3,84,108,16,'#000','opacity=".3"')+R(x,y,84,108,16,'url(#cfr)')+R(x+3.5,y+3.5,77,101,12.5,'url(#cfi)')+fit(partKey({partId:id}),x+10,y+5,64)+T(x+42,y+83,Logic.BY[id].name,10.5,WH,'middle',{e:sq(Logic.BY[id].name,10.5,72)})+T(x+42,y+98,s==='body'?'変える':q+' ・ 変える',9.5,ORL,'middle')+'</g>'});y+=124;
 b+=panel(16,y,358,62,16)+Logic.STATS.map((k,i)=>{const x=32+84*i;return T(x,y+22,Logic.STAT_NAME[k],10.5,NL,'start',{w:800})+T(x+68,y+23,z[k],13,WH,'end',{D:1})+gbar(x,y+34,68,z[k]/10,9)}).join('');y+=76;
 page('ta','試走','tab:2',-1,104,y,b,T(370+EX,80,`メダル ${MEDT.reduce((a,_,i)=>a+taMed(i),0)} / ${4*MEDT.length}`,12.5,YE,'end'),bgOf(c),footBtn('taGo',r.t?'自分の記録と走る':'1周走る'))}
let taR=null;
// 横いっぱいの窓。写真つきの大きい札を、1回で押す
const TX=-121,TW=632;
function taBody(){const ps=Logic.PARTS.filter(p=>p.slot==='body'),now=P.taP.body[0],my=myBodies(),W=120,H=136;if(taR===null)taR=RARS.indexOf(Logic.BY[now].r);let b=T(TX,104,'ボディをえらぶ',20,WH,'start',{D:1})+G(66,72,1,`<g transform="translate(-16 0)">${rarSeg(0,taR,'taR',q=>{const l=ps.filter(p=>p.r===q);return[l.filter(p=>my.includes(p.id)).length,l.length]})}</g>`);
 ps.filter(p=>p.r===RARS[taR]).forEach((p,i)=>{const x=TX+(W+8)*(i%5),y=130+(H+8)*(i/5|0),on=p.id===now,o=my.includes(p.id);b+=`<g class="round" data-act="${o?'taSet:'+p.id+':N':'taLock:'+p.id}">`+R(x,y,W,H,14,on?OR:WH,`fill-opacity="${on?.2:.06}" ${st(on?OR:WH,on?2.5:1,on?1:.14)}`)+`<g opacity="${o?1:.42}">`+fit(partKey({partId:p.id}),x+12,y-6,96)+T(x+W/2,y+90,p.name,12.5,WH,'middle',{e:sq(p.name,12.5,110)})+Logic.STATS.map((k,j)=>T(x+18+28*j,y+107,SHORT[k][0],9.5,NL,'middle',{w:800})+T(x+18+28*j,y+124,p.base[k],14,p.base[k]>=7?YE:WH,'middle',{D:1})).join('')+'</g>'+(o?'':icon('ロック',x+94,y+6,.34,YE,DK))+'</g>'});
 modal(60,364,b+G(170,0,1,closeX(60)),undefined,670)}
function taModal(slot){if(slot==='body')return taBody();const ps=Logic.PARTS.filter(p=>p.slot===slot),now=P.taP[slot],W=204,n=Math.max(...ps.map(p=>owned(p.id).length)),H=86+52*n,h=70+H+18;let b=T(195,104,CAT[slot]+'をえらぶ',20,WH,'middle',{D:1});
 ps.forEach((p,j)=>{const x=TX+(W+10)*j,y=130,cur=now[0]===p.id;b+=R(x,y,W,H,16,cur?OR:WH,`fill-opacity="${cur?.16:.05}" ${st(cur?OR:WH,1.5,cur?1:.14)}`)+fit(partKey({partId:p.id}),x+10,y+4,76)+T(x+94,y+38,p.name,14,WH,'start',{e:sq(p.name,14,100)})+T(x+94,y+58,'熟練 '+mlv(p.id),11.5,NL,'start',{w:800});
  owned(p.id).forEach((q,i)=>{const e=Logic.effect(spec([p.id,q])),on=cur&&now[1]===q,yy=y+80+52*i,s=Logic.STATS.filter(k=>e[k]).map(k=>SHORT[k]+(e[k]>0?'+':'')+e[k]).join('  ');b+=`<g class="round" data-act="taSet:${p.id}:${q}">`+R(x+8,yy,W-16,46,12,on?'url(#seg)':DK,st(WH,1,on?.5:.14))+T(x+18,yy+28.5,q,13.5,on?INK:NL,'start',{D:1})+T(x+W-18,yy+29,s,13,on?INK:WH,'end',{e:sq(s,13,W-88)})+'</g>'})});
 modal(60,h,b+G(170,0,1,closeX(60)),undefined,670)}
const KD=['boost','steer','dash'];
function taStart(){taOwn();const c=P.taC,r=taRec(),me={seat:1,name:P.name,avatar:P.avatar,flame:P.flame,color:1,bot:false,parts:Object.fromEntries(Logic.SLOTS.map(s=>[s,spec(P.taP[s])]))},ms=[me],inputs=[];if(r.t&&r.p&&r.v===5){ms.push({seat:2,name:'自己ベスト',avatar:P.avatar,flame:P.flame,color:2,ghost:true,bot:false,parts:Object.fromEntries(Logic.SLOTS.map(s=>[s,spec(r.p[s])]))});for(const[t,k,v]of r.i||[])inputs.push({seat:2,tick:t,kind:KD[k],...(k?{val:v}:{})})}
 Net.stop();G0.room=null;G0.last='ta';G0.you=1;raceStart({startAt:Net.now()+3600,machines:ms,inputs,course:c,laps:1})}
function taFinish(){const c=Rc.race.course,me=Rc.race.cars.find(k=>k.seat===1),r=P.ta[c]||{m:0},was=r.v===5?r.t:0,m0=r.m||0,m=MEDT[c].filter(t=>me.fin<=t).length,better=!was||me.fin<was||r.v!==5;add('ta');add('boost',me.fires);add('perfect',me.pads);add('drift',me.drifts);add('trick',me.tricks);add('smash',me.smash);if(better){r.t=me.fin;r.v=5;r.p=P.taP&&Object.fromEntries(Logic.SLOTS.map(s=>[s,[...P.taP[s]]]));r.i=Rc.race.inputs.filter(i=>i.seat===1&&KD.includes(i.kind)).map(i=>i.kind==='boost'?[i.tick,0]:[i.tick,KD.indexOf(i.kind),i.val]).slice(0,900)}
 const rw={coin:40,gem:0};for(let i=m0;i<m;i++){rw.coin+=MEDR[i].coin;rw.gem+=MEDR[i].gem||0}r.m=Math.max(m0,m);P.ta[c]=r;P.coins+=rw.coin;P.gems+=rw.gem;save();const nx=MEDT[c][m],df=was?me.fin-was:0;
 modal(206,422,T(195,250,Logic.COURSES[c].name,14,NL,'middle',{w:800})+T(195,306,ftime(me.fin),42,'#FFCC00','middle',{D:1,s:DK,sw:5})+T(195,334,was?(df<0?`自己ベストを ${(-df).toFixed(2)}秒 更新`:`自己ベストまで ${df.toFixed(2)}秒`):'はじめての記録です',13,df<0||!was?PL:NL,'middle')+[0,1,2,3].map(i=>`<g${i<m?' class="pop"':''}>${medal(96+66*i,386,1.35,i,i<taMed(c))}</g>`).join('')+T(195,444,nx?`${MEDN[m]}まで あと ${(me.fin-nx).toFixed(2)}秒`:'いちばん上のメダルです',12.5,m>m0?YE:NL,'middle')+R(44,458,302,40,13,DK)+prize(195-prizeW(rw,16)/2,484,rw,16)+btn('taGo',44,512,302,50,'もう一度走る','primary',19)+btn('taBack',44,572,302,42,'マシンを変える','navy',16));if(m>m0){confetti(50,300);Snd.play('perfect')}}

/* ---------- レースのあとに数える ---------- */
function countRace(rank){const me=Rc.race.cars.find(c=>c.seat===Rc.you),pt=Rc.view[Rc.you].parts,out=[];add('race');add('boost',me.fires);add('perfect',me.pads);add('drift',me.drifts);add('trick',me.tricks);add('smash',me.smash);if(rank<=2)add('top2');if(G0.last==='match')add('match');if(rank===1){add('win');add('win'+Rc.race.course);if(Logic.SLOTS.every(s=>s==='body'||RARS.indexOf(pt[s].rarity)<2))add('humble')}
 let up=0,c=0;for(const s of Logic.SLOTS){const id=pt[s].partId,a=mlv(id);P.use[id]=(P.use[id]||0)+1;const b=mlv(id);if(b>a){up++;c+=100*b}}if(up){P.coins+=c;out.push(`熟練度アップ +${c}`)}return out}
// 順位の下で、使ったパーツのレアを明かす
const reveal=(y)=>T(44,y+12,'パーツの正体',12,NL,'start',{w:800})+Logic.SLOTS.map((s,i)=>{const p=Rc.view[Rc.you].parts[s],r=p.rarity,x=128+56*i;return`<g class="pop" style="animation-delay:${.25+.22*i}s">`+R(x,y-12,50,44,11,`url(#ra-${r})`)+R(x+2.5,y-9.5,45,39,9,`url(#rb-${r})`)+fit(partKey(p),x+3,y-12,36)+R(x+21,y+17,30,17,8.5,`url(#rv-${r})`,st('#0B0D0F',1))+T(x+36,y+29.5,r,9.5,WH,'middle',{D:1})+'</g>'}).join('');

Object.assign(DRAW,{goal:drawGoal,ta:drawTa});
function actDepth(k,v){switch(k){
 case'goal':go('goal');return true;case'mTab':mTab=+v;drawGoal();return true;case'mGet':{const[w,i]=v.split(':');mGet(+w,+i);return true}case'aGet':aGet(v);return true;
 case'titles':titleModal();return true;case'tSet':P.title=v;save();closeModal();drawGarage();return true;
 case'ta':go('ta');return true;case'taC':P.taC=+v;save();drawTa();return true;case'taR':taR=+v;taBody();return true;case'taS':taR=null;taModal(v);return true;case'taLock':closeModal();gTab=0;goTab(0);act('gCar:'+Room.LOOKS.findIndex(l=>l.body===v));toast('この車は、まだ持っていません');return true;
 case'taSet':{const[id,q]=v.split(':');if(Logic.BY[id].slot==='body'&&!myBodies().includes(id))return true;P.taP[Logic.BY[id].slot]=[id,q];save();closeModal();drawTa();return true}
 case'taGo':taStart();return true;case'taBack':goHome('ta');return true}return false}
