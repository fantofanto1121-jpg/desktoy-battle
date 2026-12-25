'use strict';
/* ルームで遊ぶ勝ち上がり戦の画面。進み方は index.html の Logic.Room(cupStart から cupStep)が決め、ここは見せるだけ。
   d: サーバーから届いた今の表。g[回][組] = 入っている人の番号、log[回][組] = ゴールした順、at = 次が始まる時刻 */
const CR={on:false,d:null,iv:0,gift:0,
 live(){return this.on&&!!this.d&&this.d.end===null},
 off(){this.on=false;this.d=null;clearInterval(this.iv);this.iv=0},
 eye(){return this.on&&cur==='cupr'},
 msg(m){const was=this.d;this.d=m;if(!this.on){this.on=true;invitePick.on=false;this.fest=0;if(cur!=='race'&&cur!=='draft'){closeModal();this.show(1)}}
  R3.needCourse(m.c[m.r]).catch(()=>{});if(!this.iv)this.iv=setInterval(()=>this.tick(),250);
  if(cur==='cupr'){this.draw();if(m.end!==null&&(!was||was.end===null))this.win()}},
 show(dir){if(!this.on){goHome();return}Rc=Rp=null;closeModal();this.draw();show('cupr',dir);if(this.d.end!==null&&!this.fest)this.win()},
 win(){this.fest=1;if(this.d.end===this.d.me){confetti(70,260);Snd.play('perfect')}},
 // 自分は今、どの組にいるか(いなければ -1)。out: もう負けたか
 at(r=this.d.r){return this.d.g[r]?this.d.g[r].findIndex(l=>l.includes(this.d.me)):-1},
 get out(){return this.at()<0},
 next(){Net.send({type:'cupNext'})},
 watch(h){Net.send({type:'watch',h,on:1});toast('レースが始まると、画面が切りかわります')},
 end(){this.off();again()},
 left(){return Math.max(0,Math.ceil((this.d.at-Net.now())/1000))},
 tick(){if(!this.on||cur!=='cupr'||!this.d.at)return;const t=$('#crT');if(t)t.textContent=this.left()},
 name(id){return id===this.d.me?'あなた':this.d.ent[id][0]},
 face(id){return id===this.d.me?myFace():this.d.ent[id][1]},
 // ロビーの席。16人ぶんを小さくならべる
 seats(r){let b='';for(let i=0;i<16;i++){const s=r.seats[i],x=44+76.6*(i%4),y=330+46*(i>>2),me=s&&s.seat===G0.you;b+=R(x,y,72,42,0,WH,`fill-opacity="${me?.12:.06}" ${st(WH,1,.14)}`)+(s?avatar(seatFace(s.seat,s.avatar),x+3,y+5,.25)+(s.ready?R(x,y+39,72,3,0,YE):'')+T(x+38,y+25,me?'あなた':s.name,10,s.ready?WH:NL,'start',{e:sq(me?'あなた':s.name,10,31)}):Net.room?'':`<g data-act="invite">${R(x,y,72,42,0,WH,'opacity="0"')}${T(x+36,y+26,'+',16,'#6A7077','middle')}</g>`)}return b},
 draw(){const d=this.d,e=d.end,n=d.r,my=this.at(),run=!!d.on;let b='',y=8;
  b+=panel(16,y,358,254,0);const X=[26,150,264],Y=[[27,83,139,195],[55,167],[111]],W=100;
  CUPR.forEach((r,i)=>b+=T(X[i]+(i?W/2-14:W/2),y+20,r,11.5,i===n&&e===null?YE:NL,'middle'));
  // 組と組をむすぶ線。自分の通った道だけ黄色
  for(let r=0;r<2;r++)Y[r].forEach((v,j)=>{const x=X[r]+(r?86:W),x2=X[r+1],y1=y+v+26,y2=y+Y[r+1][j>>1]+26,m=(x+x2)/2,on=d.g[r+1]&&d.g[r][j].includes(d.me)&&d.g[r+1][j>>1].includes(d.me);b+=L(`M${x} ${y1} H${m} V${y2} H${x2}`,on?YE:'#565B62',on?2.5:1.5)});
  for(let r=0;r<3;r++)Y[r].forEach((v,j)=>{const g=d.g[r]&&d.g[r][j],w=r?86:W,log=d.log[r]&&d.log[r][j],now=r===n&&e===null&&run&&d.live[j],mine=g&&g.includes(d.me);b+=R(X[r],y+v,w,52,0,'#0E1012','fill-opacity=".9" '+st(mine?YE:now?WH:'#565B62',mine?2:1));
   for(let i=0;i<4;i++){const yy=y+v+1+12.5*i;if(!g){b+=T(X[r]+w/2,yy+11,'?',10,'#5E646B','middle');continue}const id=(log||g)[i],out=log&&(r===2?i>0:i>1),me=id===d.me;b+=`<g opacity="${out?.38:1}">${avatar(this.face(id),X[r]+4,yy+.5,.1)}${T(X[r]+20,yy+11,this.name(id),9.5,me?YE:d.ent[id][2]?WH:'#C3C7CC','start',{e:sq(this.name(id),9.5,w-(log?40:26))})}${log?T(X[r]+w-5,yy+11,i+1,9.5,i<(r===2?1:2)?YE:NL,'end'):''}</g>`}});
  b+=`<g opacity="${e===null?.45:1}">${cupArt(291,y+172,.36)}</g>`+(e!==null?T(314,y+240,this.name(e)+' 優勝',12.5,YE,'middle',{e:sq(this.name(e)+' 優勝',12.5,96)}):'');y+=262;
  // 右: つぎの組とボタン
  const c=d.c[n],W2=LS?220:358,x=LS?RX-226:16,y0=LS?56+OY*1.2:y,watch=run&&(my<0||d.log[n][my])&&d.live.some(v=>v),h=watch?d.live.findIndex(v=>v):-1;
  const t1=e!==null?(e===d.me?'優勝しました':this.name(e)+'が優勝しました'):run?(my<0?'観戦できます':d.log[n][my]?'ほかの組を待っています':'まもなく始まります'):my<0?'ここまでです':CUPR[n]+'の組が決まりました';
  let s=`<clipPath id="crC">${R(x,y0,W2,60,0,WH)}</clipPath><g clip-path="url(#crC)">${img('course'+c,x,y0-(W2/2-60)/2,W2,W2/2)}${R(x,y0,W2,60,0,DK,'fill-opacity=".62"')}</g>`+RR(x+.5,y0+.5,W2-1,59,3,'none','stroke="url(#pe)" stroke-width="1.2"')+T(x+14,y0+26,CUPR[n]+'  '+Logic.COURSES[c].name,15,WH,'start',{D:1,e:sq(CUPR[n]+'  '+Logic.COURSES[c].name,15,W2-24)})+T(x+14,y0+46,t1,11.5,WH,'start',{e:sq(t1,11.5,W2-24)});
  if(e===null&&my>=0)(d.log[n][my]||d.g[n][my]).forEach((id,i)=>{const yy=y0+66+40*i;s+=RR(x+.5,yy+.5,W2-1,36,3,id===d.me?'url(#me)':'url(#pn)',id===d.me?st(OR,1,.6):'stroke="url(#pe)"')+avatar(this.face(id),x+10,yy+2.5,.255)+T(x+52,yy+23.5,this.name(id),13.5,WH,'start',{e:sq(this.name(id),13.5,W2-110)})+T(x+W2-11,yy+23,d.log[n][my]?i+1+'位':d.ent[id][2]?'':'CPU',12,d.log[n][my]&&i<2?YE:NL,'end')});
  else if(e===null)s+=para(x,y0+88,'おつかれさまでした。残った人の走りを見るか、このまま結果を待てます。',12.5,W2,'#D3D6DA',20);
  else s+=para(x,y0+88,'もう一度押すと、同じルームにもどります。',12.5,W2,'#D3D6DA',20);
  const head=e===null&&d.at?T(370+EX,80,'つぎまで',12,NL,'end',{e:'dx="-26"'})+`<text id="crT" x="${370+EX}" y="81" text-anchor="end" font-size="19" fill="${YE}" font-weight="900">${this.left()}</text>`:'';
  const foot=e!==null?footBtn('crEnd','ルームにもどる'):watch?footBtn('crWatch:'+h,'観戦する'):d.at&&my>=0?footBtn(d.nx?'none':'crNext',d.nx?'ほかの人を待っています':CUPR[n]+'へ進む'):'';
  if(!LS)y+=270;page('cupr','勝ち上がり戦','crQuit',-1,104,y,b+(LS?'':s),head,bgOf(c),(LS?s:'')+foot)}};
DRAW.cupr=()=>CR.draw();
