'use strict';
/* 勝ち上がり戦。CPU15人と、1回戦(16人)、準決勝(8人)、決勝(4人)を走る1人用のトレーニング。
   カップの中身と、だれが勝ち上がるかの計算は screens.js の CUPS と cupTree */
const CUPR=['1回戦','準決勝','決勝'],CUPN=Logic.CPUN;
const tn=()=>P.tn||(P.tn={won:0,cur:null});
let cupK=-1;
const cupFace=id=>id?(id*3+2)%5:myFace(),cupName=id=>id?CUPN[id]:P.name;
const Cup={
 cur(){const c=tn().cur;return c&&c.k===cupK?c:null},
 go(force){const c=tn().cur,live=c&&cupEnd(c)===null;if(live&&c.k!==cupK&&!force){modal(286,240,T(195,332,CUPS[c.k].n+'の とちゅうです',18,WH,'middle',{D:1})+para(195,364,'ここで始めると、とちゅうの成績は消えます。',12.5,300,NL,20,'middle')+btn('close',44,446,145,52,'やめる','navy')+btn('cupGo:1',201,446,145,52,'始める','primary')+closeX(286));return}
  closeModal();if(!live||c.k!==cupK){tn().cur={k:cupK,s:crypto.getRandomValues(new Uint32Array(1))[0],log:[]};save()}start('cup')},
 race(){const c=tn().cur;if(!c||cupEnd(c)!==null){go('ladder',-1);return}const n=c.log.length,g=cupTree(c)[n][0],q=CUPS[c.k];Net.local({mode:'match',lv:q.lv[n],course:q.c[n]});const r=Net.room;for(const id of g)if(id)r.addSeat({playerId:'bot_c'+id,name:CUPN[id],avatar:cupFace(id),flame:id%5,bot:true,skill:cupSk(id)});r.state(Date.now())},
 // order: ゴールした順の席。席1が自分、2からは組の並び
 score(order){const c=tn().cur,n=c.log.length,ids=cupTree(c)[n][0].filter(i=>i),l=order.map(k=>k.seat===Rc.you?0:ids[k.seat-2]);c.log.push(l);const e=cupEnd(c);
  if(e===null)return CUPR[n+1]+'に進出';if(e)return n===2?l[1]===0?'準優勝':'決勝で敗退':CUPR[n]+'で敗退';
  const q=CUPS[c.k];if(c.k===tn().won){tn().won++;P.coins+=q.coin;P.gems+=q.gem||0;Cup.gift=q}else Cup.gift=null;return q.n+' 優勝'},
 next(){const c=tn().cur;goHome('ladder');const e=c&&cupEnd(c);if(e===0){const q=CUPS[c.k],g=Cup.gift;Cup.gift=null;setTimeout(()=>gotModal('優勝',q.n,'SSR',cupArt(135,316,1),g?`${fmt(g.coin)} コイン${g.gem?` と ${g.gem} ジェム`:''}が届きました`:''),420)}}};
function drawCup(){const w=tn().won;if(cupK<0)cupK=tn().cur&&cupEnd(tn().cur)===null?tn().cur.k:Math.min(w,CUPS.length-1);const q=CUPS[cupK],c=Cup.cur(),lock=cupK>w;let y=8,b='';
 // カップの一覧。横に余裕があれば表の左に2列、なければ表の上に2段
 const wide=LS&&(RX-244-LX)/572>=.95,tw_=wide?86:57,th=wide?46:43;let tabs='';
 CUPS.forEach((k,i)=>{const x=16+(tw_+3)*(wide?i%2:i%6),yy=y+(th+3)*(wide?i>>1:Math.floor(i/6)),on=i===cupK,no=i>w,s=wide?.19:.17;tabs+=`<g class="round" data-act="cupK:${i}">`+RR(x+.5,yy+.5,tw_-1,th-1,4,on?'url(#stpS)':'url(#pn)','stroke="url(#pe)"')+(on?R(x+3,yy+th-2.6,tw_-6,2.6,0,YE):'')+`<g opacity="${no?.3:1}">${cupArt(x+tw_/2-12*s/.19,yy+5,s)}</g>`+(no?icon('ロック',x+tw_-19,yy+7,.17,'#9BA1A8',DK):i<w?T(x+tw_-5,yy+17,'済',11,YE,'end'):'')+T(x+tw_/2,yy+th-5,k.n,10.5,no?NL:WH,'middle',{e:sq(k.n,10.5,tw_-6)})+'</g>'});b+=tabs;if(!wide)y+=2*(th+3)+2;const b0=b;b='';
 // 勝ち上がり表。4人の組を箱で並べ、右へ進む
 b+=panel(16,y,358,292,0);const t=c?cupTree(c):cupTree({k:cupK,s:7,log:[]}),n=c?c.log.length:0,e=c?cupEnd(c):null,X=[30,150,254],Y=[[34,98,162,226],[66,194],[130]];
 CUPR.forEach((r,i)=>b+=T(X[i]+29,y+22,r,11.5,i===n&&e===null?YE:NL,'middle'));
 for(let r=0;r<2;r++)Y[r].forEach((v,j)=>{const x=X[r]+58,y1=y+v+28,x2=X[r+1],y2=y+Y[r+1][j>>1]+28,m=(x+x2)/2,on=j===0&&n>r&&(e===null||c.log.length>r+1);b+=L(`M${x} ${y1} H${m} V${y2} H${x2}`,on?YE:'#565B62',on?2.5:1.5)});
 b+=L(`M312 ${y+158} H330`,e===0?YE:'#565B62',e===0?2.5:1.5)+`<g opacity="${e===0?1:.45}">${cupArt(326,y+138,.32)}</g>`;
 for(let r=0;r<3;r++)Y[r].forEach((v,j)=>{const g=t[r]&&t[r][j],my=j===0&&(r===0||!!g&&g.includes(0)),now=my&&r===n&&e===null;b+=RR(X[r],y+v,58,56,4,'url(#trk)',st(now?YE:WH,now?2:1,now?1:.22));for(let i=0;i<4;i++){const x=X[r]+3+27*(i%2),yy=y+v+2.5+26*(i>>1);if(!g){b+=T(x+12.5,yy+18,'?',12,'#7C828A','middle');continue}const id=g[i],up=t[r+1]?t[r+1].some(z=>z.includes(id)):r===2&&n===3?id===c.log[2][0]:true;b+=`<g opacity="${up?1:.28}">${avatar(cupFace(id),x,yy,.205)}</g>`+(id===0?R(x,yy,25,25,0,'none',st(YE,2)):'')}});y+=304;
 // つぎの組。横向きでは右のボタンの上、縦向きでは表の下に置く
 const r=e===null?n:Math.min(2,n-1),g=t[r][0],k=q.c[r],ord=e===null?g:c.log[r],ph=OY*1.2,gift=`${cupK<w?'優勝ずみ ':'はじめて優勝すると '}${fmt(q.coin)} コイン${q.gem?`、${q.gem} ジェム`:''}`;
 const next=(x,y,W,one)=>{let s=`<clipPath id="cupC">${R(x,y,W,60,0,WH)}</clipPath><g clip-path="url(#cupC)">${img('course'+k,x,y-(W/2-60)/2,W,W/2)}${R(x,y,W,60,0,DK,'fill-opacity=".62"')}</g>`+RR(x+.5,y+.5,W-1,59,3,'none','stroke="url(#pe)" stroke-width="1.2"')+T(x+14,y+26,CUPR[r]+'  '+Logic.COURSES[k].name,15.5,WH,'start',{D:1})+T(x+14,y+46,(r===2?'1位で優勝':'2位までに入ると進めます')+' ・ CPUは'+Logic.LEVELS[q.lv[r]].n,11.5,WH,'start',{e:sq((r===2?'1位で優勝':'2位までに入ると進めます')+' ・ CPUは'+Logic.LEVELS[q.lv[r]].n,11.5,W-24)});y+=66;const w2=one?W:(W-4)/2,h=one?37:40;
  ord.forEach((id,i)=>{const X=one?x:x+(w2+4)*(i%2),Y=y+(h+3)*(one?i:i>>1);s+=RR(X+.5,Y+.5,w2-1,h-1,3,id?'url(#pn)':'url(#me)',id?'stroke="url(#pe)"':st(OR,1,.6))+avatar(cupFace(id),X+10,Y+(h-32)/2,.255)+T(X+52,Y+h/2+5,id?cupName(id):'あなた',13.5)+(e===null?'':T(X+w2-11,Y+h/2+5,i+1+'位',13,i>1?NL:YE,'end'))});return s+T(x+W/2,y+(h+3)*(one?4:2)+13,gift,11.5,cupK<w?NL:YE,'middle',{e:sq(gift,11.5,W)})};
 const side=LS?next(RX-226,56+ph,220,true):'';if(!LS){b+=next(16,y,358);y+=190}
 page('ladder','勝ち上がり戦','tab:2',-1,104,wide?y+2:y+4,b0+G(wide?182:0,0,1,b),T(370+EX,80,`優勝 ${w} / ${CUPS.length}`,12.5,YE,'end'),bgOf(k),side+(lock?btn('cupNo',RX-226,VH-72,220,52,'前のカップで優勝すると開きます','navy',13):footBtn('cupGo',e!==null&&c?(e===0?'もう一度はじめから':'1回戦からやり直す'):n?CUPR[n]+'を走る':'1回戦を走る')),wide?572:390)}
DRAW.ladder=drawCup;
