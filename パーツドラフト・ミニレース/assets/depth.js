'use strict';
/* ブーストの演出、ホームの台、タイムアタック、ミッション、実績と称号、パーツの熟練度。
   screens.js のあとに読み込む。部品と保存データ P は index.html のものを使う */

/* ---------- ブーストの演出の見本 ---------- */
// 炎は、レース中と同じ立体の計算(R3.fire)で10コマ作って、くり返す。1回の描画で1コマだけ作るので、開いたときに重くならない
// 原点は車の後ろの中央。y が大きいほど後ろ。p は強さ 0〜1、t はミリ秒
const FlameFx=(()=>{const N=10,W_=72,H_=96,C=[];let made=0;const fr=v=>v-Math.floor(v);
 const get=(i,t)=>{const a=C[i]||(C[i]=[]);if(a.length<N&&made!==t){made=t;const S=Fx.ST[i],q=a.length,o=R3.fire([-1,1].map(s=>({o:[s*.20,0,0],r:[1,0,0],u:[0,1,0],b:[0,0,-1],L:2.3*Math.min(1.45,S.L)*(1+.05*Math.sin(q*2+s))*(S.pop?.55+.5*Math.abs(Math.sin(q*1.26)):1),R:.12*Math.min(1.2,S.R),k:8*S.k*(S.pop?.5+.8*Math.abs(Math.sin(q*1.26)):1),dia:S.dia+.3,c:S.c,blue:S.blue,bend:[0,.03+(S.up||0)],seed:s*.21+i*.3,g:-1e4,ma:3})),q*.043+i,W_,H_);if(o)a.push(o)}return a.length?a[Math.floor(t/45)%a.length]:null};
 // 流れていく粒。n こ、f(横, 進みぐあい, 番号)
 const flow=(t,n,sp,f)=>{for(let i=0;i<n;i++)f(fr(Math.sin(i*91.7+3)*437.5)-.5,fr(t*sp+i/n),i)};
 return(c,i,p,t)=>{const S=Fx.ST[i]||Fx.ST[0],g=get(Fx.ST[i]?i:0,t);c.save();
  if(S.sm)flow(t,12,.0011,(x,k,j)=>{const r=5+k*13,y=16+k*66,X=(j%2?7:-7)+x*16*k,q=c.createRadialGradient(X-r*.2,y-r*.25,0,X,y,r),a=(S.sa?Math.min(.8,S.sa[3]*1.6):.42)*(1-k),m=S.sm.map(v=>Math.min(255,v*268)|0);q.addColorStop(0,`rgba(${m},${a})`);q.addColorStop(1,`rgba(${m.map(v=>v*.7|0)},0)`);c.fillStyle=q;c.fillRect(X-r,y-r,r*2,r*2)});
  if(g){c.globalCompositeOperation='lighter';c.globalAlpha=p;c.imageSmoothingQuality='high';c.drawImage(g,-27,2,54,72);c.globalAlpha=1}
  if(S.petal){c.globalCompositeOperation='source-over';const z=(S.pz||.05)/.05;flow(t,14*(S.pn||.7)/.7|0,.0010,(x,k,j)=>{c.save();c.globalAlpha=Math.min(1,(1-k)*2);c.translate((j%2?7:-7)+x*44*(.2+k),10+k*78);c.rotate(t*.004*(x>0?1:-1)+j);c.scale(1,.5);const e=S.sh?.6+.6*Math.abs(Math.sin(t*.006+j*2)):.94;c.fillStyle=`rgb(${S.petal[j%S.petal.length].map(v=>Math.min(255,v*255*e)|0)})`;c.beginPath();c.arc(0,0,2.2*z,0,7);c.fill();c.restore()})}
  if(S.emb||S.grit)flow(t,S.grit?16:14*S.emb|0,.0012,(x,k,j)=>{c.globalAlpha=(1-k)*.95;c.fillStyle=S.grit?'#B08A58':j%3?'#FF8A2E':'#FFC46A';c.beginPath();c.arc((j%2?7:-7)+x*48*(.15+k),6+k*76-(S.emb?k*k*14:0),.55+.4*(j%3)/2,0,7);c.fill()});c.globalAlpha=1;
  if(S.shower||S.glit){c.lineCap='round';flow(t,S.shower?26:14,S.shower?.003:.0014,(x,k,j)=>{const X=(j%2?7:-7)+x*52*k,y=6+k*80;c.globalAlpha=(1-k)*(S.glit?.55+.45*Math.sin(t*.03+j):1);c.strokeStyle=k<.35?'#FFF0C4':k<.7?'#FFB84E':'#D9682A';c.lineWidth=.9;c.beginPath();c.moveTo(X,y);c.lineTo(X+x*3,y+(S.shower?6:2.5)*(1-k)+1);c.stroke()})}
  if(S.arc){const r=Logic.rng(Math.floor(t/60)*7+99);c.strokeStyle='#DDE0FF';c.lineWidth=.8;for(const s of[-7,7]){c.globalAlpha=.7;c.beginPath();c.moveTo(s,8);let y=8;while(y<44){y+=6+r()*6;c.lineTo(s+(r()-.5)*(6+y*.3),y)}c.stroke()}}
  c.restore()}})();
// ショップの見本。走っている車を小さな画面に描く
const demos=window.demos2=new Set();
function demo(host,i,x,y,w,h,k=1){const e=document.createElement('canvas');e.width=w*DPR;e.height=h*DPR;e.className='demo';e.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;host.append(e);const o={e,i,w,h,k,last:0,on:1};demos.add(o);if(demoIO){e._o=o;demoIO.observe(e)}}
// 画面に見えていない見本は描かない
const demoIO=window.IntersectionObserver?new IntersectionObserver(l=>{for(const x of l)x.target._o.on=x.isIntersecting},{rootMargin:'60px'}):null;
// 道は24コマのくり返し(road.webp)。車は、今ホームに飾っている車のうしろ姿
const PIC={};const pic=n=>{if(!PIC[n]){PIC[n]=new Image();PIC[n].src=av(`assets/pic/${n}.webp`)}return PIC[n].complete&&PIC[n].naturalWidth?PIC[n]:null};
function demoFrame(t){for(const o of demos){if(!o.e.isConnected){demos.delete(o);demoIO?.unobserve(o.e);continue}if(!o.on||t-o.last<30)continue;if(o.draw){o.last=t;o.draw(o,t);continue}o.last=t;const c=o.e.getContext('2d'),{w,h}=o,rd=pic('road'),car=pic(P.car<5?'back'+P.car:'b_'+CARS[P.car].k);c.setTransform(DPR,0,0,DPR,0,0);c.fillStyle='#3F444F';c.fillRect(0,0,w,h);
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
 if(!P.seen){P.seen=1;addMail({ic:'ガレージ',t:'新しい遊びが増えました',b:'コースは32あります。走るコースによって、速いパーツが変わります。ホームの「試走」では1人でタイムに挑戦でき、メダルがもらえます。「目標」には毎日のミッションと実績があります。'})}save()}
const add=(k,n=1)=>P.cnt[k]=(P.cnt[k]||0)+n;
/*@rules*/
const MLV=[1,3,6,10,15,21,28,36,45,55],mlv=id=>MLV.filter(n=>(P.use[id]||0)>=n).length;
const medalN=()=>Object.values(P.ta).reduce((a,v)=>a+(v.m||0),0);
const winK=k=>Logic.COURSES.map((_,i)=>P.cnt['win'+i]||0).sort((a,b)=>b-a)[k-1],winMin=()=>winK(4);   // 多い順に k 番目のコースの1位の数
/*@end*/
const spec=p=>({partId:p[0],rarity:Logic.BY[p[0]].r||p[1],q:0});

/* ---------- ミッション。日付から決まるので、全員が同じ内容になる ---------- */
const MD=[['race',2,'レースを2回完走する'],['race',3,'レースを3回完走する'],['top2',1,'レースで2位までに入る'],['win',1,'レースで1位になる'],['perfect',3,'PERFECTを3回出す'],['perfect',5,'PERFECTを5回出す'],['boost',15,'ブーストを15回使う'],['drift',12,'ドリフトを12回決める'],['trick',4,'ジャンプの技を4回決める'],['smash',3,'フルパワーで3回はじき飛ばす'],['ta',2,'試走を2回走る'],['match',2,'ランクマッチかランダムマッチで2回走る']];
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
 {id:'all12',ic:'ゴール旗',t:'ちがう12のコースで1位',f:()=>winK(12),n:[1,3,10],ti:['日本一周','コースの達人','全制覇'],s:'回ずつ'},
 {id:'all32',ic:'ゴール旗',t:'32のコースすべてで1位',f:()=>winK(32),n:[1,2,4],ti:['世界一周','道の支配者','生ける伝説'],s:'回ずつ'},
 {id:'cup',ic:'王冠',t:'勝ち上がり戦で優勝したカップ',f:()=>P.tn?P.tn.won:0,n:[3,7,12],ti:['挑戦者の星','カップハンター','無敗の王者']},
 {id:'perfect',ic:'操作',t:'PERFECTを出した回数',f:()=>P.cnt.perfect,n:[20,150,600],ti:['タイミング上手','精密機械','神の親指'],un:[1,'flame',6]},
 {id:'humble',ic:'チェック',t:'NとRのパーツだけで1位',f:()=>P.cnt.humble,n:[1,5,20],ti:['目利き','隠れた実力者','無印の王'],un:[1,'flame',5]},
 {id:'medal',ic:'ランキング',t:'試走でとったメダル',f:medalN,n:[4,10,16],ti:['挑戦者','タイムハンター','最速の証'],un:[2,'flame',7]},
 {id:'medal2',ic:'ランキング',t:'たくさんのコースでとったメダル',f:medalN,n:[24,36,48],ti:['メダル集め','スピードマスター','全コース最速']},
 {id:'medal3',ic:'ランキング',t:'すべてのコースでとったメダル',f:medalN,n:[64,96,128],ti:['メダルの山','コースレコード','時をこえる者']},
 {id:'col',ic:'ガレージ',t:'図鑑にのせたパーツ',f:colN,n:[30,45,COLM],ti:['収集家','パーツ博士','図鑑の主'],un:[1,'ring',5]},
 {id:'cars',ic:'ガレージ',t:'ガレージに集めた車',f:()=>P.cars.filter(i=>!CARS[i].hid).length,n:[6,14,CARS.filter(c=>!c.hid).length],ti:['車好き','目のこえた収集家','伝説のガレージ']},
 {id:'mast',ic:'アカウント',t:'熟練度5以上のパーツ',f:()=>Logic.PARTS.filter(p=>mlv(p.id)>=5).length,n:[1,5,12],ti:['こだわり派','万能工具','整備の達人']},
 {id:'gp',ic:'ショップ',t:'週末グランプリの優勝',f:()=>P.cnt.gp,n:[1,5,20],ti:['週末の主役','カップの常連','グランプリ王']}];
const ACR=[{coin:500},{coin:1500,gem:20},{coin:4000,gem:60}];
/*@end*/
const canClaim=()=>[0,1].reduce((a,w)=>{const m=missions(w),g=P[w?'mw':'md'].got;return a+m.filter(x=>!x.got&&x.v>=x.n).length+(g.length===3?1:0)},0)+ACH.reduce((a,x)=>a+((P.ach[x.id]||0)<x.n.length&&x.f()>=x.n[P.ach[x.id]||0]?1:0),0);
let mTab=0;const gbar=(x,y,w,p,h=9)=>RR(x+.5,y+.5,w-1,h-1,h/2-.5,'url(#trk)',st(WH,1,.18))+(p>0?RR(x+1.5,y+1.5,Math.max(h,(w-3)*Math.min(1,p)),h-3,h/2-1.5,'url(#st)'):'');
function drawGoal(){const head=bigSeg(102,['きょう','今週','実績'],mTab,'mTab');const w2=duo(1),at2=(k,s)=>G(w2&&k%2?D2:0,0,1,s);let y=8,b='',k2=0;
 if(mTab<2){const l=missions(mTab),s=P[mTab?'mw':'md'],done=s.got.length;b+=T(22,y+12,mTab?'月曜の0時に新しくなります':'毎日0時に新しくなります',11.5,NL,'start',{w:800});y+=26;
  l.forEach((m,i)=>{const ok=m.v>=m.n;b+=at2(i,panel(16,y,358,88,18)+T(32,y+29,m.t,15,m.got?NL:WH)+gbar(32,y+42,m.got?326:206,m.v/m.n,10)+T(32,y+74,`${m.v} / ${m.n}`,12,NL,'start',{w:800})+(m.got?T(358,y+30,'受け取りずみ',12,PL,'end'):prize(358-prizeW(m.rw),y+30,m.rw)+(ok?sbtn(`mGet:${mTab}:${i}`,250,y+44,108,32,'受け取る','primary',13.5):sbtn('none',250,y+44,108,32,'挑戦中','ghost',13))));if(!w2||i%2)y+=98});
  const all=done>=3,got=s.got.includes(9);b+=at2(l.length,panel(16,y,358,92)+RR(16.5,y+.5,357,91,4,'none',st('#FFC629',1,.55))+cupArt(30,y+12,.55)+T(112,y+32,'3つとも達成',16)+prize(112,y+60,allRw(mTab),14)+(got||done>3?T(358,y+52,'受け取りずみ',12,YE,'end'):all?sbtn(`mGet:${mTab}:9`,246,y+30,112,36,'受け取る','primary',14):T(358,y+52,`${done} / 3`,20,YE,'end',{D:1})));y+=118}
 else{b+=T(22,y+12,'称号は、ガレージの「レーサー」で付けかえられます',11.5,NL,'start',{w:800});y+=26;for(const a of ACH){const k=P.ach[a.id]||0,v=a.f(),max=k>=a.n.length,n=a.n[Math.min(k,a.n.length-1)],ok=!max&&v>=n,un=a.un&&a.un[0]===k?(a.un[1]==='flame'?FLAMES:RINGS)[a.un[2]].n:'';
   b+=at2(k2,panel(16,y,358,104,18)+C(48,y+36,20,max?'#8A6418':'#4A4F56',st(max?'#FFC629':WH,1.5,max?1:.2))+icon(a.ic,34,y+22,.44,WH,'none')+T(80,y+28,a.t,14)+T(80,y+47,max?`称号「${a.ti[2]}」まで達成`:`称号「${a.ti[k]}」`+(un?` と「${un}」`:''),11.5,max?PL:ORL,'start',{e:sq(`称号「${a.ti[Math.min(k,2)]}」`+(un?` と「${un}」`:''),11.5,max?270:190)})+[0,1,2].map(i=>C(322+16*i,y+24,5.5,i<k?'#FFC629':DK,st(i<k?'#8A6418':'#6A7077',1.5))).join('')+gbar(32,y+66,max?326:212,v/n,10)+T(32,y+94,`${fmt(v)} / ${fmt(n)}${a.s||''}`,11.5,NL,'start',{w:800})+(max?'':ok?sbtn('aGet:'+a.id,256,y+60,102,32,'受け取る','primary',13.5):prize(358-prizeW(ACR[k],12),y+75,ACR[k],12)));if(!w2||k2%2||k2===ACH.length-1)y+=114;k2++}}
 page('goal','目標','tab:2',-1,150,y+16,b,head,undefined,'',w2?390+D2:390)}
function mGet(w,i){const l=missions(w),s=P[w?'mw':'md'];let r;if(i===9){if(s.got.length!==3)return;r=allRw(w)}else{const m=l[i];if(!m||m.got||m.v<m.n)return;r=m.rw}s.got.push(i);payOut(r,'ミッション達成')}
function payOut(r,t,nm='',art=''){P.coins+=r.coin||0;P.gems+=r.gem||0;save();refresh();const s=[r.coin&&fmt(r.coin)+' コイン',r.gem&&fmt(r.gem)+' ジェム'].filter(Boolean).join(' と ');gotModal(t,nm||s,'SR',art||(r.coin&&r.gem?at('通貨/コイン',110,346,1.3)+at('通貨/ジェム',200,346,1.3):at('通貨/'+(r.coin?'コイン':'ジェム'),147,338,1.5)),nm?s:'')}
function aGet(id){const a=ACH.find(a=>a.id===id),k=P.ach[id]||0;if(!a||k>=a.n.length||a.f()<a.n[k])return;P.ach[id]=k+1;if(!P.title)P.title=id+':'+k;let x='';if(a.un&&a.un[0]===k){const[,t,i]=a.un;if(!P[t+'s'].includes(i))P[t+'s'].push(i);x=` と「${(t==='flame'?FLAMES:RINGS)[i].n}」`}payOut(ACR[k],'実績達成',`称号「${a.ti[k]}」${x}`,cupArt(129,318,1.1))}
const titleOf=()=>{const[a,k]=(P.title||'').split(':'),x=ACH.find(q=>q.id===a);return x&&(P.ach[a]||0)>k?x.ti[k]:''};
const myTitles=()=>ACH.flatMap(a=>a.ti.slice(0,P.ach[a.id]||0).map((t,k)=>[a.id+':'+k,t]));
function titleModal(){const l=[['','なし'],...myTitles()],w=l.length>12,n=w?4:2,rows=Math.ceil(l.length/n),rh=Math.min(46,470/rows),h=150+Math.round(rows*rh),y=Math.round((844-h)/2),X=w?-121:40,W=w?152:154,g=w?8:2;modal(y,h,T(195,y+40,'称号をえらぶ',19,WH,'middle',{D:1})+l.map(([k,t],i)=>{const x=X+(W+g)*(i%n),yy=y+62+rh*(i/n|0),on=P.title===k;return`<g class="round" data-act="tSet:${k}">`+R(x,yy,W,rh-6,12,on?'url(#seg)':DK,st(WH,1,on?.5:.14))+T(x+W/2,yy+(rh-6)/2+5,t,13,WH,'middle',{e:sq(t,13,W-14)})+'</g>'}).join('')+btn('close',44,y+h-68,302,46,'とじる','navy')+G(w?170:0,0,1,closeX(y)),undefined,w?670:undefined)}

/* ---------- 試走(タイムアタック)。1周だけ、自分の記録を相手に走る ---------- */
/*@rules*/
// 1周の目安。何万回も走らせて見つけた限界のタイムの、およそ 1.06〜1.12 倍がプラチナ(試験の道具は opt.cjs)
const MEDT=[[25.2,22.8,21.1,19.9],[25.6,23.2,21.5,20.2],[25.7,23.3,21.6,20.3],[26.0,23.6,21.9,20.6],[24.3,22.0,20.4,19.2],[25.2,22.8,21.1,19.9],[24.5,22.2,20.6,19.4],[24.4,22.1,20.5,19.3],[24.6,22.3,20.7,19.5],[24.9,22.6,20.9,19.7],[24.8,22.5,20.9,19.6],[24.2,21.9,20.3,19.1],[24.1,21.8,20.2,19],[24.6,22.3,20.6,19.5],[25,22.6,20.9,19.7],[24.6,22.3,20.6,19.4],[24.1,21.9,20.2,19.1],[24,21.7,20.1,18.9],[24.9,22.5,20.8,19.6],[24.3,22,20.4,19.2],[24.7,22.4,20.7,19.5],[23.7,21.5,19.9,18.7],[25.2,22.8,21.1,19.9],[24.6,22.2,20.6,19.4],[25.5,23.1,21.3,20.1],[24.2,21.9,20.2,19.1],[24.9,22.6,20.9,19.7],[24.8,22.5,20.8,19.6],[24.7,22.4,20.7,19.5],[24.9,22.5,20.8,19.7],[25,22.7,21,19.8],[24.6,22.2,20.6,19.4]],MEDN=['ブロンズ','シルバー','ゴールド','プラチナ'],MEDC=[['#D9925A','#8A4F22'],['#D3DAE6','#76819A'],['#F2C84B','#94690F'],['#BFE9E4','#4F8F8C']],MEDR=[{coin:300},{coin:600},{coin:1000,gem:10},{coin:2000,gem:30}];
/*@end*/
const medal=(x,y,s,i,on=true)=>G(x,y,s,`<path d="M-11 -22 L-3 -4 L3 -4 L11 -22 L4 -22 L0 -13 L-4 -22 Z" fill="${on?'#B5473F':'#3A3F45'}" ${st('#0B0D0F',1.4)}/>`+C(0,6,13,on?MEDC[i][0]:'#17191C',st(on?MEDC[i][1]:'#3A3F45',2.4))+(on?C(0,6,9,'none',st(MEDC[i][1],1.2))+`<path d="M0 0 l1.9 3.8 4.2 .6 -3 3 .7 4.2 -3.8 -2 -3.8 2 .7 -4.2 -3 -3 4.2 -.6 Z" fill="${MEDC[i][1]}"/>`+`<path d="M-8 1 Q-6 -4 -1 -5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".75"/>`:T(0,11,'?',12,'#6A7077','middle')));
const owned=id=>RARS.filter((q,i)=>P.col[id]>>i&1);
if(!P.taP||!Logic.SLOTS.every(s=>P.taP[s]&&Logic.BY[P.taP[s][0]]))P.taP={body:['body_sprinter','N'],tire:['tire_normal','N'],engine:['eng_turbo','N'],wing:['wing_low','N']};
// コースの小さな地図を、写真の上に重ねて使う
// コースの小さな地図
const mapArt=(i,x,y,s,w=5)=>G(x,y,s,L(MAPS[i],'#0B0D0F',w+3)+L(MAPS[i],WH,w*.5));
const mudOf=i=>i===3?['雪だまり','#DCE8F5']:i===9?['溶岩','#F2703A']:['ぬかるみ','#8A6238'];
const segBar=(i,x,y,w)=>{let p=x,s='';for(const g of Logic.COURSES[i].segments){const q=w*g.length/Logic.LAP;s+=R(p.toFixed(1),y,(q+.4).toFixed(1),10,0,{curve:'#E0705A',mud:mudOf(i)[1],jump:'#9AA3B8',boostPad:'#F2B93C'}[g.type]||'#6A7077');p+=q}return`<clipPath id="sb${i}${Math.round(x)}${Math.round(y)}">${R(x,y,w,10,5,WH)}</clipPath><g clip-path="url(#sb${i}${Math.round(x)}${Math.round(y)})">${s}</g>`};
// 版の印(v)が消えた記録は、残してある操作で走りを計算しなおし、同じタイムになれば今の記録として使う。ならなければ前の記録(v:5)
function taFix(c){const r=P.ta[c];if(!r||!r.t||r.v||!r.p)return;let t=0;try{const q=new Logic.Race([{seat:1,bot:false,parts:Object.fromEntries(Logic.SLOTS.map(s=>[s,spec(r.p[s])]))}],c,1);q.inputs=(r.i||[]).map(([t,k,v])=>({seat:1,tick:t,kind:KD[k],...(k?{val:v}:{})}));while(!q.done()&&q.tick<Logic.TPS*150)q.step();t=q.cars[0].fin}catch{}r.v=Math.abs(t-r.t)<.005?Logic.VER(c):5}
setTimeout(function f(c=0){if(c>=Logic.COURSES.length)return;if(cur!=='race')taFix(c);setTimeout(f,40,c+1)},1500);
// 走り方が変わる前の記録(v がちがう物)のタイムは使わない。m は、取ったメダルの数。タイムが使えなくなっても、メダルは残す
const taRec=(c=P.taC)=>{taFix(c);const r=P.ta[c];return r&&r.v===Logic.VER(c)?r:{m:r?r.m||0:0}},taMed=c=>{const r=taRec(c);return Math.max(r.m||0,r.t?MEDT[c].filter(t=>r.t<=t).length:0)};
// 試走で走れるのも、持っている車だけ
function taOwn(){if(!myBodies().includes(P.taP.body[0])){P.taP.body=['body_sprinter','N'];save()}}
// コースの一覧だけを上下に送る。下の走るマシンと走る力、右の記録と走るボタンは、いつも見えている。
// 画面の広さ(横 LX〜RX、縦 VH)から、札の大きさを決める
function drawTa(){taOwn();const c=P.taC;Top.pre(c);const C0=Logic.COURSES[c],r=taRec(),z=Logic.stats(Object.fromEntries(Logic.SLOTS.map(s=>[s,spec(P.taP[s])]))),N=Logic.COURSES.length;
 R3.needCourse(c).catch(()=>{});let b='';
 const X0=LX+2,W=RX-230-10-X0,Y0=52,YB=VH-12,cn=4,rn=Math.ceil(N/cn),g=7,sh=Math.min(78,58+(VH-400)*.2),gy=YB-28-g-sh-8,cw=(W-g*(cn-1))/cn,ch=cw*.60,LH=(ch+g)*rn-g+20;let l='';
 Logic.COURSES.forEach((k,i)=>{const x=(cw+g)*(i%cn),y=10+(ch+g)*(i/cn|0),on=i===c,n=taMed(i),ih=Math.max(ch,cw/2),q=Math.min(14,cw*.105);l+=`<g class="round" data-act="taC:${i}"><clipPath id="tc${i}">${R(x,y,cw,ch,8,WH)}</clipPath><g clip-path="url(#tc${i})">${img('course'+i,x+cw/2-ih,y+(ch-ih)/2,ih*2,ih)}${R(x,y+ch-22,cw,22,0,'#0B0D0F','opacity=".72"')}${n?R(x+cw-50,y,50,16,0,'#0B0D0F','opacity=".72"'):''}</g>`+RR(x,y,cw,ch,3,'none',st(on?OR:WH,on?2.4:1,on?1:.25))+T(x+cw/2,y+ch-6.5,k.name,q,on?YE:WH,'middle',{e:sq(k.name,q,cw-7)})+(n?[0,1,2,3].map(j=>C(x+cw-41+11*j,y+8,3.8,j<n?MEDC[j][0]:'#3A3F45')).join(''):'')+'</g>'});
 // 走るマシン。押すと変えられる
 const sw=(W-g*3)/4;Logic.SLOTS.forEach((s,i)=>{const[id,q]=P.taP[s],x=X0+(sw+g)*i,a=Math.min(sh-8,sw*.46),tx=x+a+9,m=sw-a-14;b+=`<g class="round" data-act="taS:${s}">`+R(x,gy+8,sw,sh,10,'url(#cfr)')+R(x+2.5,gy+10.5,sw-5,sh-5,8,'url(#cfi)')+fit(partKey({partId:id}),x+5,gy+8+(sh-a)/2,a)+T(tx,gy+8+sh/2-12,CAT[s],10.8,NL,'start',{w:800,e:sq(CAT[s],10.8,m)})+T(tx,gy+8+sh/2+3,Logic.BY[id].name,12,WH,'start',{e:sq(Logic.BY[id].name,12,m)})+T(tx,gy+8+sh/2+19,s==='body'?'変える':q+' ・ 変える',10.8,ORL,'start',{e:s==='body'?'':sq(q+' ・ 変える',10.8,m)})+'</g>'});
 b+=glass(X0,YB-28,W,28)+Logic.STATS.map((k,i)=>{const x=X0+W/4*i+8,w=W/4-16;return T(x,YB-10,Logic.STAT_NAME[k],11,NL,'start',{w:800})+(w>95?gbar(x+49,YB-18,w-49-22,z[k]/10,8):'')+T(x+w,YB-9,z[k],12.5,WH,'end',{D:1})}).join('');
 // 右: 選んだコース
 const x=RX-230,w=224,y=Y0,h=YB-102-y,p=h-122,o=y+p,iw=Math.max(w,p*2);
 b+=`<clipPath id="tsC">${R(x,y,w,h,0,WH)}</clipPath><g clip-path="url(#tsC)">${img('course'+c,x+w/2-iw/2,y+(p-iw/2)/2,iw,iw/2)}${R(x,o-46,w,46,0,'url(#shB)')}${R(x,o,w,122,0,'#0E1012','fill-opacity=".94"')}</g>`+RR(x+.5,y+.5,w-1,h-1,3,'none','stroke="url(#pe)" stroke-width="1.2"')+mapArt(c,x+w-40-320*.42,y+38-102*.42,.42,9)
  +T(x+12,o-10,C0.name,19,WH,'start',{D:1})+T(x+12,o+16,C0.hint,11.5,'#D3D6DA','start',{w:800,e:sq(C0.hint,11.5,w-24)})+segBar(c,x+12,o+24,w-24)+[['カーブ','#E0705A'],mudOf(c),['ジャンプ','#9AA3B8'],['加速床','#F2B93C']].map(([t,f],k)=>R(x+12+[0,46,102,158][k],o+39,7,7,2,f)+T(x+21+[0,46,102,158][k],o+46.5,t,10.4,NL,'start',{w:800})).join('')
  +T(x+12,o+67,'自己ベスト',11,NL,'start',{w:800})+T(x+w-12,o+69,r.t?ftime(r.t):'まだ走っていません',r.t?17:12,r.t?YE:NL,'end',r.t?{D:1}:{})
  +MEDN.map((n,i)=>medal(x+34+52*i,o+91,.62,i,i<taMed(c))+T(x+34+52*i,o+115,ftime(MEDT[c][i],1),11,i<taMed(c)?WH:NL,'middle')).join('')
  +btn('topGo:'+c,x,YB-96,w-84,42,'1位の走りと走る','navy',14)+btn('topSee:'+c,x+w-78,YB-96,78,42,'観戦','navy',15)+btn('taGo',x,YB-48,w-78,48,S.best&&r.t?'自分の記録と走る':'1周走る','primary',S.best&&r.t?14.5:17)
  // 自己ベストの走り(うすい車)を出すかどうか
  +`<g class="round" data-act="taBest">`+slab(x+w-72,YB-48,72,48,'navy')+T(x+w-36,YB-33,'自己ベスト',10,WH,'middle',{w:800})+RR(x+w-55,YB-26,38,17,5,S.best?'url(#mY)':'url(#trk)',st(S.best?'#8A5A04':WH,1,.35))+RR(x+w-(S.best?34:53),YB-24,15,13,3.5,'url(#mS)')+'</g>';
 const L0=$('#ta .taL'),at0=cur==='ta'&&L0?L0.scrollTop:Math.max(0,(ch+g)*((c/cn|0)-1));
 page('ta','試走','tab:2',-1,104,10,'',T(370+EX,80,`メダル ${MEDT.reduce((a,_,i)=>a+taMed(i),0)} / ${4*MEDT.length}`,12.5,YE,'end'),bgOf(c),b);
 $('#ta').insertAdjacentHTML('beforeend',`<div class="scroll taL" style="left:${X0}px;top:${Y0-8}px;width:${W}px;height:${gy-Y0+12}px"><svg width="${W}" height="${LH}" viewBox="0 0 ${W} ${LH}" style="display:block">${l}</svg></div>`);$('#ta .taL').scrollTop=at0}
let taR=null;
// 横いっぱいの窓。写真つきの大きい札を、1回で押す
const TX=-121,TW=632;
function taBody(){const my=myBodies(),ps=Logic.PARTS.filter(p=>p.slot==='body'&&(!p.hid||my.includes(p.id))),now=P.taP.body[0],W=120,H=136;if(taR===null)taR=RARS.indexOf(Logic.BY[now].r);let b=T(TX,104,'ボディをえらぶ',20,WH,'start',{D:1})+G(66,72,1,`<g transform="translate(-16 0)">${rarSeg(0,taR,'taR',q=>{const l=ps.filter(p=>p.r===q);return[l.filter(p=>my.includes(p.id)).length,l.length]})}</g>`);
 ps.filter(p=>p.r===RARS[taR]).forEach((p,i)=>{const x=TX+(W+8)*(i%5),y=130+(H+8)*(i/5|0),on=p.id===now,o=my.includes(p.id);b+=`<g class="round" data-act="${o?'taSet:'+p.id+':N':'taLock:'+p.id}">`+RR(x+.5,y+.5,W-1,H-1,4,on?'url(#sel)':'url(#pn)',on?st(OR,1.8):'stroke="url(#pe)"')+`<g opacity="${o?1:.42}">`+fit(partKey({partId:p.id}),x+12,y-6,96)+T(x+W/2,y+90,p.name,12.5,WH,'middle',{e:sq(p.name,12.5,110)})+Logic.STATS.map((k,j)=>T(x+18+28*j,y+107,SHORT[k][0],9.5,NL,'middle',{w:800})+T(x+18+28*j,y+124,p.base[k],14,p.base[k]>=7?YE:WH,'middle',{D:1})).join('')+'</g>'+(o?'':icon('ロック',x+94,y+6,.34,YE,DK))+'</g>'});
 modal(60,364,b+G(170,0,1,closeX(60)),undefined,670)}
function taModal(slot){if(slot==='body')return taBody();const ps=Logic.PARTS.filter(p=>p.slot===slot),now=P.taP[slot],W=204,n=Math.max(...ps.map(p=>owned(p.id).length)),H=86+52*n,h=70+H+18;let b=T(195,104,CAT[slot]+'をえらぶ',20,WH,'middle',{D:1});
 ps.forEach((p,j)=>{const x=TX+(W+10)*j,y=130,cur=now[0]===p.id;b+=R(x,y,W,H,16,cur?OR:WH,`fill-opacity="${cur?.16:.05}" ${st(cur?OR:WH,1.5,cur?1:.14)}`)+fit(partKey({partId:p.id}),x+10,y+4,76)+T(x+94,y+38,p.name,14,WH,'start',{e:sq(p.name,14,100)})+T(x+94,y+58,'熟練 '+mlv(p.id),11.5,NL,'start',{w:800});
  owned(p.id).forEach((q,i)=>{const e=Logic.effect(spec([p.id,q])),on=cur&&now[1]===q,yy=y+80+52*i,s=Logic.STATS.filter(k=>e[k]).map(k=>SHORT[k]+(e[k]>0?'+':'')+e[k]).join('  ');b+=`<g class="round" data-act="taSet:${p.id}:${q}">`+R(x+8,yy,W-16,46,12,on?'url(#seg)':DK,st(WH,1,on?.5:.14))+T(x+18,yy+28.5,q,13.5,on?WH:NL,'start',{D:1})+T(x+W-18,yy+29,s,13,WH,'end',{e:sq(s,13,W-88)})+'</g>'})});
 modal(60,h,b+G(170,0,1,closeX(60)),undefined,670)}
const KD=['boost','steer','dash','mode'];
/* 試走の一時停止。時計ごと止めるので、タイムも自己ベストの車も進まない。つづけるときは 3 から数えてから動きだす */
const inRun=()=>cur==='race'&&Rc&&!Rc.shown&&!Rc.slow&&!(Rc.watch&&G0.last!=='ta')&&myCar().fin===null,canHold=()=>inRun()&&(G0.last==='ta'||!!Net.room);
// ほかの人と走るレースは止められないので、車を走らせたまま窓を出す
const QUIT=()=>G0.last==='rank'?`コインと経験値はもらえません。ランクは4位と同じ ${rpOf(P.rp)[3]} になります。`:G0.last==='cup'?'カップの成績は残ります。この回を、もう一度はじめから走れます。':G0.last==='gp'?'グランプリの成績は残ります。この回を、もう一度はじめから走れます。':'コインと経験値はもらえません。'+(Net.room?'':'残りはCPUが走ります。');
function runMenu(){const on=!!Net.room;modal(286,250,T(195,330,on?'一時停止':'レース中',24,WH,'middle',{D:1})+T(195,354,Logic.COURSES[Rc.race.course].name+(on?'':' ・ レースは進んでいます'),13,NL,'middle',{w:800})+btn(on?'taRes':'close',44,382,302,58,'つづける','primary',19)+btn('runQuit',44,456,302,48,'レースをやめる','navy',16))}
function quitAsk(){modal(286,250,T(195,330,'レースをやめますか',20,WH,'middle',{D:1})+para(195,360,QUIT(),13,300,'#D3D6DA',20,'middle')+btn(Net.room?'taRes':'close',44,452,145,52,'走りつづける','primary',15)+btn('runEnd',201,452,145,52,'やめる','navy',17))}
function quitGo(){if(!Rc)return;if(G0.last==='rank'){P.rp=Math.max(0,P.rp+rpOf(P.rp)[3]);P.rank=rankOf(P.rp).id;save()}const to={cup:'ladder',gp:'gp'}[G0.last];goHome(CR.live()?'home':to)}
function taPause(){if(!canHold()||Rc.hold&&!Rc.hold.go)return;Net.freeze();Rc.hold={go:0,n:0,draw:0};ptr.id=null;steer(0);if($('#hPad'))$('#hPad').style.opacity=0;setT('hCnt','');if(Net.room){runMenu();return}const c=Rc.race.course,r=P.ta[c]||{},t=Math.max(0,Rc.tv||0)/Logic.TPS,b=r.t&&r.v===Logic.VER(c),q=G0.top,see=G0.see;
 modal(262,330,T(195,304,'一時停止',24,WH,'middle',{D:1})+T(195,328,Logic.COURSES[c].name,13,NL,'middle',{w:800})+T(b||q?120:195,362,'いまのタイム',11.5,NL,'middle',{w:800})+T(b||q?120:195,388,ftime(t),23,WH,'middle',{D:1})+(b||q?T(270,362,q&&!q.mine?topW(q)+'のタイム':'自己ベスト',11.5,NL,'middle',{w:800})+T(270,388,ftime(q?q.t:r.t),23,YE,'middle',{D:1}):'')
  +btn('taRes',44,410,302,52,'つづける','primary',19)+btn(see?'reSee':q?'reGo':'taGo',44,474,302,44,see?'最初から見る':'最初から走る','navy',16)+btn(see?'seeEnd':'taBack',44,530,302,44,see?'観戦をやめる':'試走をやめる','navy',16))}
const openPause=()=>{if(canHold())taPause();else if(inRun())runMenu()};
function taResume(){const h=Rc&&Rc.hold;if(!h||h.go)return;closeModal();h.go=performance.now();if((Rc.tv||0)<0)h.go-=9e3;if(keys.ArrowLeft||keys.ArrowRight||keys.KeyA||keys.KeyD)keySteer()}
// 止まっている間の1コマ。まだ止めておくなら true
function holdFrame(pn){const h=Rc.hold;if(h.draw&&Rc.last){h.draw=0;const[p,me,tv,f]=Rc.last;drawRace(p,me,0,tv,f);Rc.needle=me.v*6.1;setT('hV',Math.round(me.v*6.1));for(let i=0;i<5;i++)setA('gf'+i,'stroke-dasharray',Math.round(100*cl(Rc.gauge-i,0,1))+' 100');HUD.tick(me,Rc.rank||1,0);HUD.map(p,pn);setT('hTime',ftime(Math.max(0,tv)/Logic.TPS,1))}Snd.drive(null);
 if(!h.go){if(!$('#modal').classList.contains('on'))taResume();return true}
 const n=3-Math.floor((pn-h.go)/700);if(n>0){if(n!==h.n){h.n=n;setT('hCnt',n);Snd.play('count')}return true}
 setT('hCnt','');Rc.hold=null;if(Net.room)Net.thaw();else if(Rc.tv!==undefined)Rc.startAt=Net.now()-(Rc.tv+Rc.lag)/Logic.TPS*1000;return false}
document.addEventListener('visibilitychange',()=>{if(document.hidden){taPause();Net.freeze()}else if(Rc&&Rc.hold)Rc.hold.draw=1;else Net.thaw()});
addEventListener('keydown',e=>{if(e.repeat||cur!=='race'||!Rc||e.code!=='Escape'&&e.code!=='KeyP')return;if(Rc.hold&&!Rc.hold.go)taResume();else openPause()});
// 1位の走りと走る。走りはサーバーからもらう。一時停止から走りなおすときは、もう受け取った物を使う
// 1位の走りは、一度とどいたら少しの間おぼえておく。コースを選んで止まったら、押す前に取り寄せておく
const Top={m:{},w:{},
 has(c){const o=this.m[c];return o&&Date.now()-o.at<(o.m.no?15e3:12e4)?o.m:null},
 // e: 一覧の1人ぶん(t と name)。なければ1位
 id:(c,e)=>e?c+'_'+e.t+e.name:c,
 got(m){const c=m.q?(m.course|0)+'_'+m.q:m.course|0;this.m[c]={m,at:Date.now()};const y=this.w[c];if(y)y(m)},
 q:Promise.resolve(),
 get(n,e){const c=this.id(n,e),h=this.has(c);if(h)return Promise.resolve(h);if(this.w[c])return this.w[c].p;
  let y;const p=new Promise(r=>y=r),end=m=>{if(this.w[c]===end){delete this.w[c];y(m)}};end.p=p;this.w[c]=end;
  // サーバーは続けて届いた頼みを捨てるので、間をあけて1つずつ送る
  this.q=this.q.then(async()=>{if(await Net.connect(9000)){Net.raw({type:'boardTop',course:n,...(e?{t:e.t,name:e.name}:{})});setTimeout(()=>end(null),6000);await new Promise(r=>setTimeout(r,380))}else end(null)}).catch(()=>end(null));return p},
 pre(c){if(this.pc===c&&this.has(c))return;clearTimeout(this.t);const ok=()=>cur==='ta'?P.taC===c:cur==='ranking'&&!rTab&&rC===c;
  this.t=setTimeout(async()=>{if(!ok()||document.hidden)return;this.pc=c;R3.ready(c).catch(()=>{});for(const n of TRAF[c])R3.needCar(n).catch(()=>{});const m=await this.get(c);if(m&&m.p&&ok())R3.needCar(m.p[0][0]).catch(()=>{})},700)}};
// だれの走りか。画面に出す名前
const topW=q=>q.mine?'自分の記録':(q.rank||1)+'位',topN=q=>q.mine?'自分の記録':`${q.rank||1}位 ${q.name}`;
// いま使っている走りで、もう一度
function taAgain(see){const q=G0.top;if(!q)return;if(see)taSee(q,'race');else{P.taC=q.course;taStart(q)}}
async function taTop(c,see,e){if(no3())return;if(taTop.w)return;const from=cur,on=Rc,old=!e&&G0.top&&G0.top.course===c&&!G0.top.mine&&(G0.top.rank||1)===1?G0.top:null;let m=null;
 if(!m){taTop.w=1;if(!Top.has(Top.id(c,e)))toast('走りを読み込んでいます');m=await Top.get(c,e);taTop.w=0;if(cur!==from||Rc!==on)return;
  if(m&&m.no){toast(m.no===2?e?'この記録は、新しい記録に変わりました':'このコースの記録は、まだありません':`${e?'この人':'1位'}の走りが、まだ届いていません。本人が次に遊ぶと走れます`);return}m=m||old}
 if(!m||m.course!==c||!m.p){toast('サーバーにつながりません。少し待ってから、もう一度押してください');return}if(see)taSee(m,from);else{P.taC=c;taStart(m)}}
// 1位の走りを、走らずに見る。記録、メダル、コインは動かない
function taSee(top,from){if(from!=='race')G0.from=from;G0.top=top;G0.see=1;const ms=[{seat:1,name:topN(top),avatar:top.avatar,flame:0,color:2,pc:top.c,bot:false,parts:Object.fromEntries(Logic.SLOTS.map((s,i)=>[s,spec(top.p[i])]))}],inputs=top.i.map(([t,k,v])=>({seat:1,tick:t,kind:KD[k],...(k?{val:v}:{})}));
 Net.stop();G0.room=null;G0.last='ta';G0.you=1;raceStart({startAt:Net.now()+3600,machines:ms,inputs,course:top.course,laps:1,watch:1});toast(`${topN(top)} の走りを観戦します`)}
function taSeen(){const q=G0.top,c=q.course;modal(236,346,T(195,280,Logic.COURSES[c].name,14,NL,'middle',{w:800})+T(195,308,topN(q),17,WH,'middle',{D:1,e:sq(topN(q),17,300)})+T(195,356,ftime(q.t),40,'#FFC629','middle',{D:1,s:DK,sw:5})+btn('reGo',44,384,302,52,'この走りと走る','primary',19)+btn('reSee',44,448,302,46,'もう一度見る','navy',16)+btn('seeEnd',44,506,302,46,'もどる','navy',16))}
function taStart(top=null){if(no3())return;G0.top=top;G0.see=0;taOwn();const c=P.taC,r=taRec(),me={seat:1,name:P.name,avatar:P.avatar,flame:P.flame,color:1,pc:P.paint[P.taP.body[0]],bot:false,parts:Object.fromEntries(Logic.SLOTS.map(s=>[s,spec(P.taP[s])]))},ms=[me],inputs=[];if(top){ms.push({seat:2,name:topN(top),avatar:top.avatar,flame:0,color:2,pc:top.c,ghost:true,bot:false,parts:Object.fromEntries(Logic.SLOTS.map((s,i)=>[s,spec(top.p[i])]))});for(const[t,k,v]of top.i)inputs.push({seat:2,tick:t,kind:KD[k],...(k?{val:v}:{})})}
 else if(S.best&&r.t&&r.p&&r.v===Logic.VER(c)){ms.push({seat:2,name:'自己ベスト',avatar:P.avatar,flame:P.flame,color:2,pc:P.paint[r.p.body[0]],ghost:true,bot:false,parts:Object.fromEntries(Logic.SLOTS.map(s=>[s,spec(r.p[s])]))});for(const[t,k,v]of r.i||[])inputs.push({seat:2,tick:t,kind:KD[k],...(k?{val:v}:{})})}
 Net.stop();G0.room=null;G0.last='ta';G0.you=1;raceStart({startAt:Net.now()+3600,machines:ms,inputs,course:c,laps:1})}
function taFinish(){const c=Rc.race.course,me=Rc.race.cars.find(k=>k.seat===1),r=P.ta[c]||{m:0},was=r.v===Logic.VER(c)?r.t:0,m0=r.m||0,m=MEDT[c].filter(t=>me.fin<=t).length,better=!was||me.fin<was||r.v!==Logic.VER(c);add('ta');add('boost',me.fires);add('perfect',me.pads);add('drift',me.drifts);add('trick',me.tricks);add('smash',me.smash);if(better){r.t=me.fin;r.v=Logic.VER(c);r.p=P.taP&&Object.fromEntries(Logic.SLOTS.map(s=>[s,[...P.taP[s]]]));r.i=Rc.race.inputs.filter(i=>i.seat===1&&KD.includes(i.kind)).map(i=>i.kind==='boost'?[i.tick,0]:[i.tick,KD.indexOf(i.kind),i.val]).slice(0,900)}
 const rw={coin:40,gem:0};for(let i=m0;i<m;i++){rw.coin+=MEDR[i].coin;rw.gem+=MEDR[i].gem||0}r.m=Math.max(m0,m);P.ta[c]=r;P.coins+=rw.coin;P.gems+=rw.gem;save();if(better)Net.connect(9000).then(ok=>{if(ok)taPost(c)});const nx=MEDT[c][m],df=was?me.fin-was:0,q=G0.top,dt=q?me.fin-q.t:0;
 modal(206,422,T(195,250,Logic.COURSES[c].name,14,NL,'middle',{w:800})+T(195,306,ftime(me.fin),42,'#FFC629','middle',{D:1,s:DK,sw:5})+T(195,334,q?(Math.abs(dt)<.005?topW(q)+'と同じタイムです':dt<0?`${topW(q)}の走りに ${(-dt).toFixed(2)}秒 勝ちました`:`${topW(q)}まで あと ${dt.toFixed(2)}秒`)+(was&&df<0?'　自己ベスト更新':''):was?(df<0?`自己ベストを ${(-df).toFixed(2)}秒 更新`:`自己ベストまで ${df.toFixed(2)}秒`):'はじめての記録です',13,(q?dt<0:df<0||!was)?PL:NL,'middle')+[0,1,2,3].map(i=>`<g${i<m?' class="pop"':''}>${medal(96+66*i,386,1.35,i,i<taMed(c))}</g>`).join('')+T(195,444,nx?`${MEDN[m]}まで あと ${(me.fin-nx).toFixed(2)}秒`:'いちばん上のメダルです',12.5,m>m0?YE:NL,'middle')+R(44,458,302,40,13,DK)+prize(195-prizeW(rw,16)/2,484,rw,16)+btn(q?'reGo':'taGo',44,512,302,50,'もう一度走る','primary',19)+btn('taBack',44,572,302,42,'マシンを変える','navy',16));if(m>m0){confetti(50,300);Snd.play('perfect')}}

/* ---------- レースのあとに数える ---------- */
function countRace(rank){const me=Rc.race.cars.find(c=>c.seat===Rc.you),pt=Rc.view[Rc.you].parts,out=[];add('race');add('boost',me.fires);add('perfect',me.pads);add('drift',me.drifts);add('trick',me.tricks);add('smash',me.smash);if(rank<=2)add('top2');if(G0.last==='match'||G0.last==='rank')add('match');if(rank===1){add('win');add('win'+Rc.race.course);if(Logic.SLOTS.every(s=>s==='body'||RARS.indexOf(pt[s].rarity)<2))add('humble')}
 let up=0,c=0;for(const s of Logic.SLOTS){const id=pt[s].partId,a=mlv(id);P.use[id]=(P.use[id]||0)+1;const b=mlv(id);if(b>a){up++;c+=100*b}}if(up){P.coins+=c;out.push(`熟練度アップ +${c}`)}return out}
// 順位の下で、使ったパーツのレアを明かす
const reveal=(y)=>T(44,y+12,'パーツの正体',12,NL,'start',{w:800})+Logic.SLOTS.map((s,i)=>{const p=Rc.view[Rc.you].parts[s],r=p.rarity,x=128+56*i;return`<g class="pop" style="animation-delay:${.25+.22*i}s">`+R(x,y-12,50,44,11,`url(#ra-${r})`)+R(x+2.5,y-9.5,45,39,9,`url(#rb-${r})`)+fit(partKey(p),x+3,y-12,36)+R(x+21,y+17,30,17,8.5,`url(#rv-${r})`,st('#0B0D0F',1))+T(x+36,y+29.5,r,9.5,WH,'middle',{D:1})+'</g>'}).join('');

Object.assign(DRAW,{goal:drawGoal,ta:drawTa});
function actDepth(k,v){switch(k){
 case'goal':go('goal');return true;case'earn':closeModal();mTab=0;go('goal');return true;case'mTab':mTab=+v;drawGoal();return true;case'mGet':{const[w,i]=v.split(':');mGet(+w,+i);return true}case'aGet':aGet(v);return true;
 case'titles':titleModal();return true;case'tSet':P.title=v;save();closeModal();drawGarage();return true;
 case'ta':go('ta');return true;case'taC':P.taC=+v;save();drawTa();return true;case'taR':taR=+v;taBody();return true;case'taS':taR=null;taModal(v);return true;case'taLock':closeModal();gTab=0;goTab(0);act('gCar:'+Room.LOOKS.findIndex(l=>l.body===v));toast('この車は、まだ持っていません');return true;
 case'taSet':{const[id,q]=v.split(':');if(Logic.BY[id].slot==='body'&&!myBodies().includes(id))return true;P.taP[Logic.BY[id].slot]=[id,q];save();closeModal();drawTa();return true}
 case'pause':openPause();return true;case'runQuit':quitAsk();return true;case'runEnd':quitGo();return true;case'taRes':taResume();return true;case'taGo':taStart();return true;case'taBest':S.best=!S.best;save();drawTa();toast(S.best?'自己ベストの車を出します':'自己ベストの車を出しません');return true;case'topGo':taTop(+v);return true;case'topSee':taTop(+v,1);return true;case'reGo':taAgain();return true;case'reSee':taAgain(1);return true;case'seeEnd':{const f=G0.from||'ta';G0.see=0;if(f==='ranking'){goHome();goTab(3)}else goHome('ta');return true}case'taBack':goHome('ta');return true}return false}
/* 画面の中を、キーボードの矢印とコントローラーで動く。黄色い枠が、いま選んでいるボタン。決定は Enter か A、もどるは Esc か B */
const Pick={on:0,a:'',r:null,el:null,box:null,
 live(){return cur&&(cur!=='race'||Rc&&Rc.shown||$('#modal').classList.contains('on'))&&!ask.on&&!document.querySelector('#mem,#face')&&!/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName)},
 // 見えている大きさ。切り抜いた絵は、はみ出した分まで数えられてしまうので、四角だけで測る
 rc(e){if(!e.querySelector('[clip-path]'))return e.getBoundingClientRect();let l=1e9,t=1e9,r=-1e9,b=-1e9;for(const q of e.querySelectorAll('rect')){if(q.closest('clipPath,defs'))continue;const c=q.getBoundingClientRect();if(!c.width)continue;l=Math.min(l,c.left);t=Math.min(t,c.top);r=Math.max(r,c.right);b=Math.max(b,c.bottom)}return r>l?{left:l,top:t,right:r,bottom:b,width:r-l,height:b-t}:e.getBoundingClientRect()},
 // 押せるボタンだけを集める。ほかの物の下にかくれているボタンは入れない。たてに動く所は、画面の外の分も入れる
 list(){const W=innerWidth,H=innerHeight,ok=new Map(),seen=c=>{if(!ok.has(c)){const r=c.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);ok.set(c,!!t&&c.contains(t))}return ok.get(c)};
  return[...document.querySelectorAll('[data-act]')].filter(e=>!/^(none|boost)/.test(e.dataset.act)).map(e=>({e,r:this.rc(e)})).filter(({e,r})=>{if(r.width<8||r.height<8||e.dataset.spin)return false;const x=r.left+r.width/2,y=r.top+r.height/2;if(x>0&&x<W&&y>0&&y<H&&[[0,0],[.3,.3],[-.3,-.3]].some(([a,b])=>hitAt(x+a*r.width,y+b*r.height)===e))return true;const c=e.closest('.scroll');return!!c&&x>0&&x<W&&seen(c)&&(()=>{const q=c.getBoundingClientRect();return y<q.top+20||y>q.bottom-20})()})},
 set(o){this.on=1;this.el=o.e;this.a=o.e.dataset.act;const c=o.e.closest('.scroll');if(c){const q=c.getBoundingClientRect(),r=o.r;if(r.top<q.top+8||r.bottom>q.bottom-12)c.scrollTop+=(r.top+r.height/2-q.top-q.height/2)*(c.clientHeight/q.height||1)}this.r=this.rc(o.e);if(!this.box){this.box=document.createElement('div');this.box.style.cssText='position:fixed;z-index:90;pointer-events:none;border:3px solid #FFCC00;box-shadow:0 0 0 2px rgba(11,13,15,.75);box-sizing:border-box';document.body.append(this.box)}this.box.style.display='block';if(!this.raf)this.raf=requestAnimationFrame(()=>this.follow())},
 follow(){this.raf=0;if(!this.on)return;if(!this.live()){this.box.style.display='none';this.raf=requestAnimationFrame(()=>this.follow());return}
  if(!this.el||!this.el.isConnected||!this.el.getBoundingClientRect().width){const n=performance.now();if(n-(this.t||0)>90){this.t=n;const l=this.list(),s=l.find(o=>o.e.dataset.act===this.a)||this.first(l);if(s)this.set(s);else this.box.style.display='none'}}
  else{const r=this.r=this.rc(this.el),b=this.box.style;b.display='block';b.left=r.left-5+'px';b.top=r.top-5+'px';b.width=r.width+10+'px';b.height=r.height+10+'px'}
  if(!this.raf)this.raf=requestAnimationFrame(()=>this.follow())},
 first(l){const h=cur==='home'&&l.find(o=>o.e.dataset.act===(P.stat.races?'match':'first')&&!o.e.closest('#mp'));if(h&&!$('#modal').classList.contains('on'))return h;const k=cur==='draft'&&l.find(o=>/^card/.test(o.e.dataset.act));if(k)return k;const b=l.filter(o=>o.e.classList.contains('btn')&&!o.e.classList.contains('off')),A=o=>o.r.width*o.r.height;return(b.length?b:l).sort((p,q)=>A(q)-A(p))[0]},
 off(){this.on=0;if(this.box)this.box.style.display='none'},
 move(x,y){if(!this.live())return;const l=this.list(),c=this.on&&l.find(o=>o.e===this.el);if(!c){const f=this.first(l);if(f){this.set(f);Snd.play('tap',{g:.5})}return}
  const a=c.r,mx=a.left+a.width/2,my=a.top+a.height/2;let best=null,bs=1e9;for(const o of l){if(o===c)continue;const r=o.r,dx=r.left+r.width/2-mx,dy=r.top+r.height/2-my,f=dx*x+dy*y;if(f<4)continue;
   const gap=x?Math.max(0,Math.max(r.top-a.bottom,a.top-r.bottom)):Math.max(0,Math.max(r.left-a.right,a.left-r.right)),ed=x?(x>0?r.left-a.right:a.left-r.right):(y>0?r.top-a.bottom:a.top-r.bottom);if(ed<-Math.min(x?r.width:r.height,x?a.width:a.height)*.6)continue;const s=Math.max(0,ed)+gap*3+Math.abs(x?dy:dx)*.35;if(s<bs){bs=s;best=o}}
  if(best){this.set(best);Snd.play('tap',{g:.5})}},
 ok(){if(!this.live())return;const l=this.list(),c=this.on&&l.find(o=>o.e===this.el);if(!c){this.move(0,1);return}let a=c.e.dataset.act;if(D.sel&&cur==='draft'&&a==='card:'+D.sel.uid)a='decide';if(!/^(card|decide)/.test(a))Snd.play(/^(create|match|rank$|cupGo|ready|again)/.test(a)?'decide':'tap');act(a)},
 back(){if(!this.live())return false;const m=$('#modal').classList.contains('on'),b=[...(m?$('#mp'):$('#'+cur)).querySelectorAll('[data-b]')].pop();if(b){Snd.play('tap');act(b.dataset.act);return true}if(!m&&/^(garage|shop|ranking|settings)$/.test(cur)){act('tab:2');return true}return false}};
addEventListener('pointerdown',()=>Pick.off(),true);
addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code];if(!d&&!/^(Enter|NumpadEnter|Space|Escape)$/.test(e.code)||!Pick.live())return;if(d){Snd.init();e.preventDefault();Pick.move(...d)}else if(e.repeat)return;else if(e.code==='Escape'){if(cur!=='race')Pick.back()}else{Snd.init();e.preventDefault();Pick.ok()}});
/* ゲームコントローラー。左スティックか十字キーでハンドル、A か右トリガーでブースト、メニューボタンで一時停止。ほかの画面では、枠を動かして選ぶ */
{let on=0,was={},st=0,dir='',at=0;const E=(p,i)=>{const b=p.buttons[i],v=!!b&&(b.pressed||b.value>.5),e=v&&!was[i];was[i]=v;return e};
 const poll=()=>{const p=[...navigator.getGamepads()].find(p=>p&&p.connected);if(!p){on=0;if(st){st=0;if(cur==='race'&&Rc)steer(0)}return}requestAnimationFrame(poll);
  const x=p.axes[0]||0,y=p.axes[1]||0,d=v=>!!p.buttons[v]&&p.buttons[v].pressed,a=Math.abs(x)<.12?0:Math.sign(x)*Math.min(1,(Math.abs(x)-.12)/.82)**1.25,s=d(15)?100:d(14)?-100:Math.round(a*10)*10,A=E(p,0),B=E(p,1),go=[E(p,5),E(p,7)].some(Boolean)||A,menu=E(p,9);
  if(go||menu||s)inBy='pad';
  if(Pick.live()){if(st){st=0;if(Rc)steer(0)}const k=d(14)||x<-.6?'-1,0':d(15)||x>.6?'1,0':d(12)||y<-.6?'0,-1':d(13)||y>.6?'0,1':'',n=performance.now();if(k&&(k!==dir||n>at)){at=n+(k!==dir?380:130);Pick.move(...k.split(',').map(Number))}dir=k;
   if(menu&&cur==='race'&&Rc&&Rc.hold&&!Rc.hold.go)taResume();else if(A)Pick.ok();else if(B&&!(cur==='race'&&Rc&&Rc.shown)&&!(cur==='race'&&Rc.hold))Pick.back();return}
  dir='';if(cur!=='race'||!Rc){st=0;return}
  if(s!==st){st=s;steer(s)}if(go){Snd.init();boost()}if(menu)openPause()};
 const start=()=>{if(!on){on=1;requestAnimationFrame(poll)}};addEventListener('gamepadconnected',()=>{start();toast('コントローラーがつながりました')});if(navigator.getGamepads&&[...navigator.getGamepads()].some(Boolean))start()}
/* Android の「戻る」。ページから出てしまわないように、レース中は一時停止、ほかの画面では1つ前へもどる。ホームでは、2回つづけて押すと終わる */
if(/Android/.test(navigator.userAgent)){let n=0,skip=0,lt=0;const top=()=>{while(n<3){n++;history.pushState({gd:n},'')}};addEventListener('pointerup',()=>setTimeout(top,0),true);
 addEventListener('popstate',()=>{if(skip){skip=0;return}n=Math.max(0,n-1);if(performance.now()-lt<250)return;lt=performance.now();
  if(ask.on){$('#ask .ln button[type=button]').click();return}const m=$('#modal').classList.contains('on');
  if(cur==='race'&&Rc&&!Rc.shown&&!m){openPause();return}if(cur==='race'&&Rc&&Rc.hold&&!Rc.hold.go){taResume();return}
  if(Pick.back()||cur!=='home'||m)return;toast('もう一度「戻る」を押すと終わります');if(n){skip=1;history.go(-n);n=0}})}
/* 走っている間、パーツを選んでいる間、ルームで待っている間は、画面が暗くならないようにする */
if(navigator.wakeLock){let l=null,b=0;setInterval(()=>{const on=!document.hidden&&(cur==='race'||cur==='draft'||!!G0.room);if(on&&!l&&!b){b=1;navigator.wakeLock.request('screen').then(k=>{l=k;k.addEventListener('release',()=>{l=null})}).catch(()=>{}).finally(()=>{b=0})}else if(!on&&l)l.release()},2500)}
