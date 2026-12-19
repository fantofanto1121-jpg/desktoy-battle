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
function demoFrame(t){for(const o of demos){if(!o.e.isConnected){demos.delete(o);continue}if(t-o.last<30)continue;o.last=t;const c=o.e.getContext('2d'),{w,h,k}=o;c.setTransform(DPR,0,0,DPR,0,0);c.fillStyle='#4A505F';c.fillRect(0,0,w,h);const s=(t*.16)%34;c.fillStyle='rgba(255,255,255,.05)';c.fillRect(w*.2,0,w*.14,h);c.fillRect(w*.66,0,w*.14,h);c.fillStyle='#E9ECF3';for(let y=-34+s;y<h;y+=34){c.fillRect(4,y,2.5,20);c.fillRect(w-6.5,y,2.5,20)}
  c.save();c.translate(w/2,h*.36);c.scale(k*.62,k*.62);c.save();c.translate(0,43);FlameFx(c,o.i,.96+.04*Math.sin(t*.01),t);c.restore();const im=(n,x,y,z)=>{const q=SP[n];if(q)c.drawImage(q.c,x,y,q.w*z,q.h*z)};im('shadow',-36,-57,.78);im('car'+([1,2,3,1,0][P.car]||0),-28,-49,.78);c.restore()}}

/* ---------- 車をのせる台。ふちと天板を塗り分けて、素材の違いで見せる ---------- */
const STAGE=[['#8E99B3','#4B556E','#2B3247'],['#F3F4F8','#A4ABBC','#4A5063'],['#C9935A','#8A5A30','#55341A'],['#8CBF6A','#8B6A45','#553C24'],['#B5473F','#7A2A28','#451615'],['#E8C66A','#B08428','#664A10']];
function stageArt(x,y,rx,ry,n){const[a,b,d]=STAGE[n]||STAGE[0],h=ry*.42,k=rx/160,id='sg'+Math.round(x)+'_'+Math.round(y)+'_'+n;let t='';const P0=(ax,r)=>[(x+rx*r*Math.cos(ax)).toFixed(1),(y+ry*r*Math.sin(ax)).toFixed(1)];
 if(n===0){for(const r of[.82,.5])t+=E(x,y,rx*r,ry*r,'none',st('#5C6782',1.4*k+.3));for(let i=0;i<12;i++){const[p,q]=P0(i*Math.PI/6,.91);t+=E(p,q,2.6*k+.3,1.5*k+.2,'#3C4560')+E(p,q-.5*k,1.7*k,.9*k,'#C9D1E3')}t+=`<path d="M${x-rx*.8} ${y-ry*.25} Q${x-rx*.2} ${y-ry*.95} ${x+rx*.45} ${y-ry*.68}" fill="none" stroke="#fff" stroke-width="${3*k}" opacity=".3" stroke-linecap="round"/>`}
 if(n===1)for(let j=0;j<4;j++)for(let i=0;i<24;i++)if((i+j)%2){const r0=1-j*.24,r1=1-(j+1)*.24,a0=i*Math.PI/12,a1=a0+Math.PI/12;t+=`<polygon points="${P0(a0,r0)} ${P0(a1,r0)} ${P0(a1,Math.max(0,r1))} ${P0(a0,Math.max(0,r1))}" fill="#2A3044"/>`}
 if(n===2){for(let i=-4;i<5;i++){const yy=y+i*ry/4.5;t+=L(`M${x-rx} ${yy} H${x+rx}`,'#8A5A30',1.6*k+.2)+L(`M${x-rx} ${yy+1.6*k} H${x+rx}`,'#E3B27C',.8*k+.1,'opacity=".7"')}for(let i=0;i<9;i++){const px=x-rx*.8+i*rx*.2,yy=y+((i*5)%8-4)*ry/4.5;t+=L(`M${px} ${yy} v${ry/4.5}`,'#8A5A30',1.6*k+.2)}}
 if(n===3){for(let i=0;i<46;i++){const r=.12+.82*((i*37)%46)/46,[p,q]=P0(i*2.4,r);t+=`<path d="M${p} ${q} l${-2.4*k} ${-6*k} M${p} ${q} l${.4*k} ${-8*k} M${p} ${q} l${3*k} ${-5.4*k}" ${st(i%3?'#5F9A45':'#B5DE93',1.5*k+.2)} stroke-linecap="round"/>`+(i%6===0?C(p,+q-8*k,2.6*k+.3,['#FFFFFF','#FFD766','#FFB3C6'][i/6%3|0],st('#5A3E2B',.5*k)):'')}}
 if(n===4){t+=E(x,y,rx*.86,ry*.86,'none',st('#E8C66A',3.2*k+.3))+E(x,y,rx*.78,ry*.78,'none',st('#E8C66A',1*k+.2));for(let i=0;i<16;i++){const[p,q]=P0(i*Math.PI/8,.62);t+=`<path d="M${p} ${q-3.4*k} l${5*k} ${3.4*k} l${-5*k} ${3.4*k} l${-5*k} ${-3.4*k} Z" fill="#D67A62"/>`}}
 if(n===5){for(let i=0;i<16;i++){const[p,q]=P0(i*Math.PI/8,1),[u,v]=P0(i*Math.PI/8+.19,1);t+=`<polygon points="${x},${y} ${p},${q} ${u},${v}" fill="#FFF0B8" opacity=".55"/>`}t+=E(x,y,rx*.84,ry*.84,'none',st('#9A701C',1.8*k+.2))+E(x,y,rx*.3,ry*.3,'#D9AE48',st('#9A701C',1.2*k+.2))}
 let side='';for(let i=1;i<(n===2?22:n===3?0:16);i++){const ax=i*Math.PI/(n===2?22:16),p=x+rx*Math.cos(ax),q=y+ry*Math.sin(ax);side+=L(`M${p.toFixed(1)} ${q.toFixed(1)} v${h.toFixed(1)}`,d,1.3*k+.2,'opacity=".7"')}
 return E(x,y+h+ry*.18,rx*1.07,ry*1.04,'#000','opacity=".34"')+`<path d="M${x-rx} ${y} V${y+h} A${rx} ${ry} 0 0 0 ${x+rx} ${y+h} V${y} Z" fill="${b}" ${st('#0A0F24',1.6*k+.3)}/>`+side+`<path d="M${x-rx*.96} ${y+h*.55+ry*.28} A${rx} ${ry} 0 0 0 ${x-rx*.2} ${y+h*.5+ry*.98}" fill="none" stroke="#fff" stroke-width="${2.4*k}" opacity=".22" stroke-linecap="round"/>`+`<clipPath id="${id}">${E(x,y,rx-.5,ry-.4,WH)}</clipPath>`+E(x,y,rx,ry,a)+`<g clip-path="url(#${id})">${t}${E(x,y-ry*.25,rx*.75,ry*.55,WH,'opacity=".13"')}</g>`+E(x,y,rx,ry,'none',st('#0A0F24',1.6*k+.3))+E(x,y,rx*.975,ry*.95,'none',st(WH,1.1*k+.2,.45))}

/* ---------- 数えもの。ミッションと実績は、ここの数字だけを見る ---------- */
const CNT=['race','win','top2','match','boost','perfect','ta','gp','humble','newpart','drift','trick','smash','win0','win1','win2','win3'];
{const D0={cnt:{},ta:{},taP:null,taC:0,md:null,mw:null,ach:{},title:'',use:{},seen:0};for(const k in D0)if(P[k]===undefined)P[k]=D0[k];
 for(const k of CNT)if(!P.cnt[k])P.cnt[k]={race:P.stat.races,win:P.stat.wins,gp:P.stat.gp}[k]||0;
 for(const b of P.best){if(b.c===undefined)b.c=0;if(b.old===undefined&&!b.v2)b.v2=1}
 // 走り方が新しくなったので、前の走りのタイムは消す(メダルと順位の数は残す)
 if(!P.v3){P.v3=1;P.best=[];for(const k in P.ta){delete P.ta[k].t;delete P.ta[k].p;delete P.ta[k].i}if(P.seen)addMail({ic:'ガレージ',t:'レースが新しくなりました',b:'自分でハンドルを切って走るようになりました。左右になぞって曲がり、カーブでドリフト、ジャンプ台で技を決めてゲージをためます。走り方が変わったので、前のタイムの記録は消えています。メダルはそのまま残っています。',coin:500,gem:20})}
 if(!P.seen){P.seen=1;addMail({ic:'ガレージ',t:'新しい遊びが増えました',b:'コースが4つになりました。走るコースによって、速いパーツが変わります。ホームの「試走」では1人でタイムに挑戦でき、メダルがもらえます。「目標」には毎日のミッションと実績があります。',coin:500,gem:20})}save()}
const add=(k,n=1)=>P.cnt[k]=(P.cnt[k]||0)+n;
const MLV=[1,3,6,10,15,21,28,36,45,55],mlv=id=>MLV.filter(n=>(P.use[id]||0)>=n).length;
const medalN=()=>Object.values(P.ta).reduce((a,v)=>a+(v.m||0),0);
const winMin=()=>Math.min(...[0,1,2,3].map(i=>P.cnt['win'+i]||0));
const spec=p=>({partId:p[0],rarity:p[1],q:0});

/* ---------- ミッション。日付から決まるので、全員が同じ内容になる ---------- */
const MD=[['race',2,'レースを2回完走する'],['race',3,'レースを3回完走する'],['top2',1,'レースで2位までに入る'],['win',1,'レースで1位になる'],['perfect',3,'PERFECTを3回出す'],['perfect',5,'PERFECTを5回出す'],['boost',15,'ブーストを15回使う'],['drift',12,'ドリフトを12回決める'],['trick',4,'ジャンプの技を4回決める'],['smash',3,'フルパワーで3回はじき飛ばす'],['ta',2,'試走を2回走る'],['match',2,'ランダムマッチで2回走る']];
const MW=[['race',12,'レースを12回完走する'],['win',4,'レースで4回1位になる'],['perfect',25,'PERFECTを25回出す'],['drift',70,'ドリフトを70回決める'],['trick',25,'ジャンプの技を25回決める'],['ta',8,'試走を8回走る'],['top2',8,'2位までに8回入る']];
const weekKey=()=>{const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);return'w'+d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const hashS=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
function pickM(list,key,n){const r=Logic.rng(hashS(key)),a=[...list],out=[];while(out.length<n){const m=a.splice(Math.floor(r()*a.length),1)[0];if(!out.some(o=>o[0]===m[0]))out.push(m)}return out}
function missions(w){const k=w?'mw':'md',key=w?weekKey():today();if(!P[k]||P[k].key!==key){P[k]={key,base:{...P.cnt},got:[]};save()}const s=P[k];return pickM(w?MW:MD,key,3).map(([c,n,t],i)=>({t,n,v:Math.max(0,Math.min(n,(P.cnt[c]||0)-(s.base[c]||0))),got:s.got.includes(i),rw:w?{coin:1500,gem:10}:{coin:300}}))}
const allRw=w=>w?{coin:3000,gem:40}:{gem:10};

/* ---------- 実績。最後の段で称号がもらえる ---------- */
const ACH=[
 {id:'race',ic:'タイマー',t:'完走した回数',f:()=>P.cnt.race,n:[10,50,200],ti:['走り屋','ベテラン','鉄人']},
 {id:'win',ic:'王冠',t:'1位になった回数',f:()=>P.cnt.win,n:[5,25,100],ti:['期待の新人','エース','伝説のレーサー']},
 {id:'all',ic:'ゴール旗',t:'4つのコースすべてで1位',f:winMin,n:[1,5,20],ti:['旅するレーサー','コース職人','四冠王'],s:'回ずつ'},
 {id:'perfect',ic:'操作',t:'PERFECTを出した回数',f:()=>P.cnt.perfect,n:[20,150,600],ti:['タイミング上手','精密機械','神の親指'],un:[1,'flame',6]},
 {id:'humble',ic:'チェック',t:'NとRのパーツだけで1位',f:()=>P.cnt.humble,n:[1,5,20],ti:['目利き','隠れた実力者','無印の王'],un:[1,'flame',5]},
 {id:'medal',ic:'ランキング',t:'試走でとったメダル',f:medalN,n:[4,10,16],ti:['挑戦者','タイムハンター','最速の証'],un:[2,'flame',7]},
 {id:'col',ic:'ガレージ',t:'図鑑にのせたパーツ',f:colN,n:[30,40,48],ti:['収集家','パーツ博士','図鑑の主'],un:[1,'ring',5]},
 {id:'mast',ic:'アカウント',t:'熟練度5以上のパーツ',f:()=>Logic.PARTS.filter(p=>mlv(p.id)>=5).length,n:[1,5,12],ti:['こだわり派','万能工具','整備の達人']},
 {id:'gp',ic:'ショップ',t:'週末グランプリの優勝',f:()=>P.cnt.gp,n:[1,5,20],ti:['週末の主役','カップの常連','グランプリ王']}];
const ACR=[{coin:500},{coin:1500,gem:20},{coin:4000,gem:60}];
const canClaim=()=>[0,1].reduce((a,w)=>{const m=missions(w),g=P[w?'mw':'md'].got;return a+m.filter(x=>!x.got&&x.v>=x.n).length+(g.length===3?1:0)},0)+ACH.reduce((a,x)=>a+((P.ach[x.id]||0)<x.n.length&&x.f()>=x.n[P.ach[x.id]||0]?1:0),0);
let mTab=0;const gbar=(x,y,w,p,h=9)=>R(x,y,w,h,h/2,DK)+(p>0?R(x,y,Math.max(h,w*Math.min(1,p)),h,h/2,'url(#st)'):'');
function drawGoal(){const head=bigSeg(102,['きょう','今週','実績'],mTab,'mTab');let y=8,b='';
 if(mTab<2){const l=missions(mTab),s=P[mTab?'mw':'md'],done=s.got.length;b+=T(22,y+12,mTab?'月曜の0時に新しくなります':'毎日0時に新しくなります',11.5,NL,'start',{w:800});y+=26;
  l.forEach((m,i)=>{const ok=m.v>=m.n;b+=panel(16,y,358,88,18)+T(32,y+29,m.t,15,m.got?NL:WH)+gbar(32,y+42,m.got?326:206,m.v/m.n,10)+T(32,y+74,`${m.v} / ${m.n}`,12,NL,'start',{w:800})+(m.got?T(358,y+30,'受け取りずみ',12,PL,'end'):prize(358-prizeW(m.rw),y+30,m.rw)+(ok?sbtn(`mGet:${mTab}:${i}`,250,y+44,108,32,'受け取る','primary',13.5):sbtn('none',250,y+44,108,32,'挑戦中','ghost',13)));y+=98});
  const all=done>=3,got=s.got.includes(9);b+=R(16,y+4,358,92,20,'#000','opacity=".35"')+R(16,y,358,92,20,'#5B4214',st('#E8C66A',2))+cupArt(30,y+12,.55)+T(112,y+32,'3つとも達成',16)+prize(112,y+60,allRw(mTab),14)+(got||done>3?T(358,y+52,'受け取りずみ',12,YE,'end'):all?sbtn(`mGet:${mTab}:9`,246,y+30,112,36,'受け取る','primary',14):T(358,y+52,`${done} / 3`,20,YE,'end',{D:1}));y+=118}
 else{b+=T(22,y+12,'称号は、ガレージの「レーサー」で付けかえられます',11.5,NL,'start',{w:800});y+=26;for(const a of ACH){const k=P.ach[a.id]||0,v=a.f(),max=k>=a.n.length,n=a.n[Math.min(k,a.n.length-1)],ok=!max&&v>=n,un=a.un&&a.un[0]===k?(a.un[1]==='flame'?FLAMES:RINGS)[a.un[2]].n:'';
   b+=panel(16,y,358,104,18)+C(48,y+36,20,max?'#8A6418':'#2B3870',st(max?'#E8C66A':WH,1.5,max?1:.2))+icon(a.ic,34,y+22,.44,WH,'none')+T(80,y+28,a.t,14)+T(80,y+47,max?`称号「${a.ti[2]}」まで達成`:`称号「${a.ti[k]}」`+(un?` と「${un}」`:''),11.5,max?PL:ORL,'start',{e:sq(`称号「${a.ti[Math.min(k,2)]}」`+(un?` と「${un}」`:''),11.5,max?270:190)})+[0,1,2].map(i=>C(322+16*i,y+24,5.5,i<k?'#E8C66A':DK,st(i<k?'#8A6418':'#4C5FA8',1.5))).join('')+gbar(32,y+66,max?326:212,v/n,10)+T(32,y+94,`${fmt(v)} / ${fmt(n)}${a.s||''}`,11.5,NL,'start',{w:800})+(max?'':ok?sbtn('aGet:'+a.id,256,y+60,102,32,'受け取る','primary',13.5):prize(358-prizeW(ACR[k],12),y+75,ACR[k],12));y+=114}}
 page('goal','目標','tab:2',-1,150,y+16,b,head)}
function mGet(w,i){const l=missions(w),s=P[w?'mw':'md'];let r;if(i===9){if(s.got.length!==3)return;r=allRw(w)}else{const m=l[i];if(!m||m.got||m.v<m.n)return;r=m.rw}s.got.push(i);payOut(r,'ミッション達成')}
function payOut(r,t,nm='',art=''){P.coins+=r.coin||0;P.gems+=r.gem||0;save();refresh();const s=[r.coin&&fmt(r.coin)+' コイン',r.gem&&fmt(r.gem)+' ジェム'].filter(Boolean).join(' と ');gotModal(t,nm||s,'SR',art||(r.coin&&r.gem?at('通貨/コイン',110,346,1.3)+at('通貨/ジェム',200,346,1.3):at('通貨/'+(r.coin?'コイン':'ジェム'),147,338,1.5)),nm?s:'')}
function aGet(id){const a=ACH.find(a=>a.id===id),k=P.ach[id]||0;if(!a||k>=a.n.length||a.f()<a.n[k])return;P.ach[id]=k+1;if(!P.title)P.title=id+':'+k;let x='';if(a.un&&a.un[0]===k){const[,t,i]=a.un;if(!P[t+'s'].includes(i))P[t+'s'].push(i);x=` と「${(t==='flame'?FLAMES:RINGS)[i].n}」`}payOut(ACR[k],'実績達成',`称号「${a.ti[k]}」${x}`,cupArt(129,318,1.1))}
const titleOf=()=>{const[a,k]=(P.title||'').split(':'),x=ACH.find(q=>q.id===a);return x&&(P.ach[a]||0)>k?x.ti[k]:''};
const myTitles=()=>ACH.flatMap(a=>a.ti.slice(0,P.ach[a.id]||0).map((t,k)=>[a.id+':'+k,t]));
function titleModal(){const l=[['','なし'],...myTitles()],rows=Math.ceil(l.length/2),h=Math.min(640,150+rows*46),y=Math.round((844-h)/2);modal(y,h,T(195,y+40,'称号をえらぶ',19,WH,'middle',{D:1})+l.map(([k,t],i)=>{const x=40+156*(i%2),yy=y+62+(Math.min(46,(h-150)/rows))*(i>>1),on=P.title===k;return`<g class="round" data-act="tSet:${k}">`+R(x,yy,154,Math.min(38,(h-150)/rows-5),12,on?'url(#seg)':DK,st(WH,1,on?.5:.14))+T(x+77,yy+Math.min(38,(h-150)/rows-5)/2+5,t,13,WH,'middle',{e:sq(t,13,140)})+'</g>'}).join('')+btn('close',44,y+h-68,302,46,'とじる','navy')+closeX(y))}

/* ---------- 試走(タイムアタック)。1周だけ、自分の記録を相手に走る ---------- */
const MEDT=[[27.5,25,23.2,21.8],[28,25.8,23.8,22.3],[27,24.8,23.4,22.2],[28,25.5,23.2,21.6]],MEDN=['ブロンズ','シルバー','ゴールド','プラチナ'],MEDC=[['#D9925A','#8A4F22'],['#D3DAE6','#76819A'],['#F2C84B','#94690F'],['#BFE9E4','#4F8F8C']],MEDR=[{coin:300},{coin:600},{coin:1000,gem:10},{coin:2000,gem:30}];
const medal=(x,y,s,i,on=true)=>G(x,y,s,`<path d="M-11 -22 L-3 -4 L3 -4 L11 -22 L4 -22 L0 -13 L-4 -22 Z" fill="${on?'#B5473F':'#34468A'}" ${st('#0A0F24',1.4)}/>`+C(0,6,13,on?MEDC[i][0]:'#1B2550',st(on?MEDC[i][1]:'#34468A',2.4))+(on?C(0,6,9,'none',st(MEDC[i][1],1.2))+`<path d="M0 0 l1.9 3.8 4.2 .6 -3 3 .7 4.2 -3.8 -2 -3.8 2 .7 -4.2 -3 -3 4.2 -.6 Z" fill="${MEDC[i][1]}"/>`+`<path d="M-8 1 Q-6 -4 -1 -5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".75"/>`:T(0,11,'?',12,'#4C5FA8','middle')));
const owned=id=>RARS.filter((q,i)=>P.col[id]>>i&1);
if(!P.taP||!Logic.SLOTS.every(s=>P.taP[s]&&Logic.BY[P.taP[s][0]]))P.taP={body:['body_sprinter','N'],tire:['tire_normal','N'],engine:['eng_turbo','N'],wing:['wing_low','N']};
const COLC=[['#6DB35A','#3F7F35'],['#E9CF95','#4FA3C4'],['#C9764A','#7E3A22'],['#E8EFF8','#8FA9CB']];
// コースの小さな地図
const mapArt=(i,x,y,s,w=5)=>G(x,y,s,L(MAPS[i],'#1B2446',w+3)+L(MAPS[i],WH,w*.5));
const segBar=(i,x,y,w)=>{let p=x,s='';for(const g of Logic.COURSES[i].segments){const q=w*g.length/Logic.LAP;s+=R(p.toFixed(1),y,(q+.4).toFixed(1),10,0,{curve:'#E0705A',mud:i===3?'#DCE8F5':'#8A6238',jump:'#9AA3B8',boostPad:'#F2B93C'}[g.type]||'#4C5FA8');p+=q}return`<clipPath id="sb${i}${Math.round(x)}${Math.round(y)}">${R(x,y,w,10,5,WH)}</clipPath><g clip-path="url(#sb${i}${Math.round(x)}${Math.round(y)})">${s}</g>`};
const segKey=(x,y,i)=>[['カーブ','#E0705A'],[i===3?'雪だまり':'ぬかるみ',i===3?'#DCE8F5':'#8A6238'],['ジャンプ','#9AA3B8'],['加速床','#F2B93C']].map(([t,c],k)=>R(x+80*k,y-8,9,9,2.5,c)+T(x+13+80*k,y,t,10.5,NL,'start',{w:800})).join('');
const taRec=()=>P.ta[P.taC]||{m:0};
function drawTa(){const c=P.taC,C0=Logic.COURSES[c],r=taRec(),m=Object.fromEntries(Logic.SLOTS.map(s=>[s,spec(P.taP[s])])),z=Logic.stats(m);let y=8,b='';
 for(let i=0;i<4;i++){const x=16+90.7*i,on=i===c,k=(P.ta[i]||{}).m||0;b+=`<g class="round" data-act="taC:${i}">`+R(x,y+3,84,92,16,'#000','opacity=".3"')+R(x,y,84,92,16,COLC[i][0],st(on?OR:'#0A0F24',on?3.5:1.5))+R(x+4,y+60,76,28,11,'#0A0F24','opacity=".72"')+mapArt(i,x+42-320*.42,y+33-102*.42,.42,11)+T(x+42,y+72,Logic.COURSES[i].name,10,WH,'middle',{e:sq(Logic.COURSES[i].name,10,70)})+[0,1,2,3].map(j=>C(x+24+12*j,y+80.5,3.6,j<k?MEDC[j][0]:'#34468A')).join('')+'</g>'}y+=106;
 b+=panel(16,y,358,182,20)+T(32,y+28,C0.name,18,WH,'start',{D:1})+T(358,y+27,C0.hint,11.5,NL,'end',{w:800})+segBar(c,32,y+40,326)+segKey(32,y+66,c);
 MEDN.forEach((n,i)=>{const x=72+82*i;b+=medal(x,y+100,.95,i,i<(r.m||0))+T(x,y+136,ftime(MEDT[c][i]),12,i<(r.m||0)?WH:NL,'middle')});b+=T(32,y+166,'自己ベスト',12,NL,'start',{w:800})+T(358,y+168,r.t?ftime(r.t):'まだ走っていません',r.t?19:13,r.t?YE:NL,'end',r.t?{D:1}:{});y+=198;
 b+=T(22,y+10,'走るマシン',14,WH,'start',{D:1})+T(370,y+10,'図鑑にあるパーツから選べます',11,NL,'end',{w:800});y+=22;
 Logic.SLOTS.forEach((s,i)=>{const[id,q]=P.taP[s],x=16+90.7*i;b+=`<g class="round" data-act="taS:${s}">`+R(x,y+3,84,108,16,'#000','opacity=".3"')+R(x,y,84,108,16,'url(#cfr)')+R(x+3.5,y+3.5,77,101,12.5,'url(#cfi)')+fit(partKey({partId:id}),x+10,y+5,64)+T(x+42,y+83,Logic.BY[id].name,10.5,WH,'middle',{e:sq(Logic.BY[id].name,10.5,72)})+T(x+42,y+98,s==='body'?'変える':q+' ・ 変える',9.5,ORL,'middle')+'</g>'});y+=124;
 b+=panel(16,y,358,62,16)+Logic.STATS.map((k,i)=>{const x=32+84*i;return T(x,y+22,Logic.STAT_NAME[k],10.5,NL,'start',{w:800})+T(x+68,y+23,z[k],13,WH,'end',{D:1})+gbar(x,y+34,68,z[k]/10,9)}).join('');y+=76;
 page('ta','試走','tab:2',-1,104,y,b,T(370+EX,80,`メダル ${medalN()} / 16`,12.5,YE,'end'),bgS,btn('taGo',16-EX*.5,768,358+EX,52,r.t?'自分の記録と走る':'1周走る','primary',20))}
let taPick={};
function taModal(slot){const ps=Logic.PARTS.filter(p=>p.slot===slot),now=P.taP[slot];let b=T(195,166,CAT[slot]+'をえらぶ',19,WH,'middle',{D:1}),y=186;for(const p of ps){const qs=slot==='body'?['N']:owned(p.id);b+=R(40,y,310,136,16,now[0]===p.id?OR:WH,`fill-opacity="${now[0]===p.id?.16:.05}" ${st(now[0]===p.id?OR:WH,1.5,now[0]===p.id?1:.14)}`)+fit(partKey({partId:p.id}),46,y+10,76)+T(84,y+104,p.name,11,WH,'middle',{e:sq(p.name,11,76)})+T(84,y+122,'熟練 '+mlv(p.id),10,NL,'middle',{w:800});
   if(slot==='body'){const e=Logic.effect(spec([p.id,'N']));b+=Logic.STATS.map((k,i)=>T(138+96*(i%2),y+46+30*(i>>1),`${Logic.STAT_NAME[k]} ${e[k]}`,13)).join('')+`<g data-act="taSet:${p.id}:N">${R(40,y,310,136,16,WH,'opacity="0"')}</g>`}
   else qs.forEach((q,i)=>{const e=Logic.effect(spec([p.id,q])),on=now[0]===p.id&&now[1]===q,yy=y+6+31*i;b+=`<g class="round" data-act="taSet:${p.id}:${q}">`+R(130,yy,214,28,9,on?'url(#seg)':DK,st(WH,1,on?.5:.14))+T(140,yy+19,q,12,on?WH:NL,'start',{D:1})+T(336,yy+19,Logic.STATS.filter(k=>e[k]).map(k=>SHORT[k]+(e[k]>0?'+':'')+e[k]).join('  '),12,WH,'end')+'</g>'});y+=142}
 modal(128,y-60,b+btn('close',44,y+10,302,48,'とじる','navy')+closeX(128))}
const KD=['boost','steer','dash'];
function taStart(){const c=P.taC,r=taRec(),me={seat:1,name:P.name,avatar:P.avatar,flame:P.flame,color:1,bot:false,parts:Object.fromEntries(Logic.SLOTS.map(s=>[s,spec(P.taP[s])]))},ms=[me],inputs=[];if(r.t&&r.p){ms.push({seat:2,name:'自己ベスト',avatar:P.avatar,flame:P.flame,color:2,ghost:true,bot:false,parts:Object.fromEntries(Logic.SLOTS.map(s=>[s,spec(r.p[s])]))});for(const[t,k,v]of r.i||[])inputs.push({seat:2,tick:t,kind:KD[k],...(k?{val:v}:{})})}
 Net.stop();G0.room=null;G0.last='ta';G0.you=1;raceStart({startAt:Net.now()+3600,machines:ms,inputs,course:c,laps:1})}
function taFinish(){const c=Rc.race.course,me=Rc.race.cars.find(k=>k.seat===1),r=P.ta[c]||{m:0},was=r.t,m0=r.m||0,m=MEDT[c].filter(t=>me.fin<=t).length,better=!was||me.fin<was;add('ta');add('boost',me.fires);add('perfect',me.pads);add('drift',me.drifts);add('trick',me.tricks);add('smash',me.smash);if(better){r.t=me.fin;r.p=P.taP&&Object.fromEntries(Logic.SLOTS.map(s=>[s,[...P.taP[s]]]));r.i=Rc.race.inputs.filter(i=>i.seat===1&&KD.includes(i.kind)).map(i=>i.kind==='boost'?[i.tick,0]:[i.tick,KD.indexOf(i.kind),i.val]).slice(0,900)}
 const rw={coin:40,gem:0};for(let i=m0;i<m;i++){rw.coin+=MEDR[i].coin;rw.gem+=MEDR[i].gem||0}r.m=Math.max(m0,m);P.ta[c]=r;P.coins+=rw.coin;P.gems+=rw.gem;save();const nx=MEDT[c][m],df=was?me.fin-was:0;
 modal(206,422,T(195,250,Logic.COURSES[c].name,14,NL,'middle',{w:800})+T(195,306,ftime(me.fin),42,'url(#rank)','middle',{D:1,s:DK,sw:5})+T(195,334,was?(df<0?`自己ベストを ${(-df).toFixed(2)}秒 更新`:`自己ベストまで ${df.toFixed(2)}秒`):'はじめての記録です',13,df<0||!was?PL:NL,'middle')+[0,1,2,3].map(i=>`<g${i>=m0&&i<m?' class="pop"':''}>${medal(96+66*i,386,1.35,i,i<r.m)}</g>`).join('')+T(195,444,nx?`${MEDN[m]}まで あと ${(me.fin-nx).toFixed(2)}秒`:'いちばん上のメダルです',12.5,m>m0?YE:NL,'middle')+R(44,458,302,40,13,DK)+prize(195-prizeW(rw,16)/2,484,rw,16)+btn('taGo',44,512,302,50,'もう一度走る','primary',19)+btn('taBack',44,572,302,42,'マシンを変える','navy',16));if(m>m0){confetti(50,300);Snd.play('perfect')}}

/* ---------- レースのあとに数える ---------- */
function countRace(rank){const me=Rc.race.cars.find(c=>c.seat===Rc.you),pt=Rc.view[Rc.you].parts,out=[];add('race');add('boost',me.fires);add('perfect',me.pads);add('drift',me.drifts);add('trick',me.tricks);add('smash',me.smash);if(rank<=2)add('top2');if(G0.last==='match')add('match');if(rank===1){add('win');add('win'+Rc.race.course);if(Logic.SLOTS.every(s=>s==='body'||RARS.indexOf(pt[s].rarity)<2))add('humble')}
 let up=0,c=0;for(const s of Logic.SLOTS){const id=pt[s].partId,a=mlv(id);P.use[id]=(P.use[id]||0)+1;const b=mlv(id);if(b>a){up++;c+=100*b}}if(up){P.coins+=c;out.push(`熟練度アップ +${c}`)}return out}
// 順位の下で、使ったパーツのレアを明かす
const reveal=(y)=>T(44,y+12,'パーツの正体',12,NL,'start',{w:800})+Logic.SLOTS.map((s,i)=>{const p=Rc.view[Rc.you].parts[s],r=p.rarity,x=128+56*i;return`<g class="pop" style="animation-delay:${.25+.22*i}s">`+R(x,y-12,50,44,11,`url(#ra-${r})`)+R(x+2.5,y-9.5,45,39,9,`url(#rb-${r})`)+fit(partKey(p),x+3,y-12,36)+R(x+21,y+17,30,17,8.5,`url(#rv-${r})`,st('#0A0F24',1))+T(x+36,y+29.5,r,9.5,WH,'middle',{D:1})+'</g>'}).join('');

Object.assign(DRAW,{goal:drawGoal,ta:drawTa});
function actDepth(k,v){switch(k){
 case'goal':go('goal');return true;case'mTab':mTab=+v;drawGoal();return true;case'mGet':{const[w,i]=v.split(':');mGet(+w,+i);return true}case'aGet':aGet(v);return true;
 case'titles':titleModal();return true;case'tSet':P.title=v;save();closeModal();drawGarage();return true;
 case'ta':go('ta');return true;case'taC':P.taC=+v;save();drawTa();return true;case'taS':taModal(v);return true;case'taSet':{const[id,q]=v.split(':');P.taP[Logic.BY[id].slot]=[id,q];save();closeModal();drawTa();return true}
 case'taGo':taStart();return true;case'taBack':goHome('ta');return true}return false}
