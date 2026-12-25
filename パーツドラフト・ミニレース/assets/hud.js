'use strict';
/* 走っているときの表示。板や枠を置かず、白い細長い数字を景色の上にじかに重ねる。
   色は白が基本で、黄は「今使える物」と1位、赤は回しすぎと注意だけ。
   左上: 順位、周回、タイム、前の車との差 / 右上: コースの線 / 下: 速度、ハンドル、ブースト
   index.html のレースの画面から呼ぶ。座標は index.html と同じ(横 660 以上、高さ VH) */
const HUD=(()=>{
 const DIM='#D3D6DA',RED='#F0402F',HOT='#FF5A1F',SHO='stroke="#000" stroke-opacity=".34" stroke-linejoin="round" paint-order="stroke"';
 const DEFS=`<defs>${lg('huT',[[0,'#000',.30],[1,'#000',0]])}<radialGradient id="huS" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".36"/><stop offset=".72" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>`;
 // 数字とアルファベット。影の代わりに、うすい黒のふちを付ける
 const N=(x,y,s,z,f=WH,a='start',o={})=>`<text x="${x}" y="${y}" class="${o.c||'K'}" font-size="${z}" fill="${f}" text-anchor="${a}" ${SHO} stroke-width="${o.sw??3}" ${o.id?`id="${o.id}"`:''} ${o.e||''}>${s}</text>`;
 const pol=(r,a)=>[r*Math.cos(a*Math.PI/180),r*Math.sin(a*Math.PI/180)].map(v=>+v.toFixed(2));
 const arcD=(r,a,b)=>{const p=pol(r,a),q=pol(r,b);return`M${p} A${r} ${r} 0 ${b-a>180?1:0} 1 ${q}`};
 const A0=138,A1=402,VMAX=480,VRED=400,ang=v=>A0+(A1-A0)*cl(v/VMAX,0,1);
 const left=()=>S.boostButton==='left',bx=()=>left()?LX+82:RX-82,by=()=>VH-82,mx=()=>left()?RX-84:LX+84,my=()=>VH-78;

 // 地図。自分の車はいつも同じ所にいて、進む向きが上。道のほうが流れるので、周が変わっても途切れない
 const MW=148,MH=136,MX=74,MY=102,MK=.17,MD=2.5;
 const map=()=>`<canvas id="hMap" width="${MW*MD}" height="${MH*MD}" style="position:absolute;left:${RX-MW-2}px;top:${2}px;width:${MW}px;height:${MH}px;pointer-events:none"></canvas>`;
 function mapDraw(pos,now){if(Rc.mapAt&&now-Rc.mapAt<30)return;Rc.mapAt=now;const c=Rc.mapC&&Rc.mapC.isConnected?Rc.mapC:Rc.mapC=$('#hMap');if(!c)return;const x=c.getContext('2d'),r=Rc.race,you=Rc.you,u=s=>Rc.view[s].u||0,d0=pos[you],[X,Y,H]=mapAt(d0,u(you));
  const co=Math.cos(-H-Math.PI/2)*MK,si=Math.sin(-H-Math.PI/2)*MK,to=(p)=>[MX+(p[0]-X)*co-(p[1]-Y)*si,MY+(p[0]-X)*si+(p[1]-Y)*co];
  x.setTransform(MD,0,0,MD,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,MW,MH);x.lineJoin='round';x.lineCap='butt';
  const a=Math.max(-MPRE+4,d0-330),b=Math.min(r.total+MPRE-4,d0+760);x.beginPath();for(let d=a;;d+=8){const e=Math.min(d,b),q=to(mapAt(e));d===a?x.moveTo(...q):x.lineTo(...q);if(e>=b)break}
  x.strokeStyle='rgba(10,12,16,.55)';x.lineWidth=8.5;x.stroke();x.strokeStyle='#FFFFFF';x.lineWidth=4.6;x.stroke();
  // 周の変わり目は細い線、ゴールは市松
  for(let l=0;l<=r.laps;l++){const d=l*LAP;if(d<a||d>b)continue;const p=mapAt(d),q=to(p),t=p[2]-H-Math.PI/2;x.save();x.translate(...q);x.rotate(t);if(l<r.laps){x.fillStyle='#111315';x.fillRect(-3,-8,6,16);x.fillStyle='#FFFFFF';x.fillRect(-1.2,-8,2.4,16)}else{x.fillStyle='#111315';x.fillRect(-4,-10,8,20);x.fillStyle='#FFFFFF';for(let i=0;i<10;i++)x.fillRect(i%2?0:-4,-10+i*2*1,4,2)}x.restore()}
  // 端は、自然に消えていく
  x.globalCompositeOperation='destination-in';const g=x.createRadialGradient(MX,68,46,MX,68,74);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,MW,MH);x.globalCompositeOperation='source-over';
  // 相手。地図より先や後ろの車は、道の見える端に小さく出す
  for(const v of[...Rc.order].reverse()){if(v.seat===you)continue;let d=pos[v.seat],far=false,q=to(mapAt(d,u(v.seat)));const s=Math.sign(d-d0)||1,out=q=>Math.hypot(q[0]-MX,q[1]-68)>62;if(Math.abs(d-d0)>800||out(q)){far=true;let e=0;while(e<800&&!out(to(mapAt(d0+s*(e+6)))))e+=6;q=to(mapAt(d0+s*e))}
   x.globalAlpha=far?.75:1;x.beginPath();x.arc(q[0],q[1],far?3.4:4.3,0,7);x.fillStyle=DOTC[v.color];x.fill();x.lineWidth=1.6;x.strokeStyle='#111315';x.stroke()}
  x.globalAlpha=1;x.beginPath();x.moveTo(MX,MY-9.5);x.lineTo(MX+6.8,MY+6.5);x.lineTo(MX,MY+3);x.lineTo(MX-6.8,MY+6.5);x.closePath();x.fillStyle=YE;x.fill();x.lineWidth=1.8;x.strokeStyle='#111315';x.stroke()}
 function meter(){let g='';for(let v=0;v<=VMAX;v+=40){const a=ang(v),[x0,y0]=pol(62,a),[x1,y1]=pol(v%80===0?54:58,a);g+=L(`M${x0} ${y0}L${x1} ${y1}`,v>=VRED?RED:WH,v%80===0?2.2:1.2,'opacity=".9"')}
  return G(mx(),my(),1,C(0,0,92,'url(#huS)')+`<path d="${arcD(66,A0,ang(VRED))}" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="3"/><path d="${arcD(66,ang(VRED)+1.5,A1)}" fill="none" stroke="${RED}" stroke-width="3"/><path id="huA" d="${arcD(66,A0,A1)}" fill="none" stroke="#fff" stroke-width="5.5" pathLength="100" stroke-dasharray="0 200"/>`+g
   +N(0,16,'0',56,WH,'middle',{id:'hV',sw:2})+N(0,38,'km/h',15,DIM,'middle',{c:'N',sw:2}))}
 // ブースト。ふちの5つの目もりがたまる量。1つでもたまれば、まん中が黄になって押せる
 const BOT='<path d="M-12 -7C-12 -16 -6 -18 -5.5 -23H5.5C6 -18 12 -16 12 -7V20a5 5 0 0 1 -5 5H-7a5 5 0 0 1 -5 -5Z"/><rect x="-6" y="-31" width="12" height="5"/>';
 function button(){let g='';for(let i=0;i<5;i++){const a=-216+i*50.6,b=a+46;g+=`<path id="gg${i}" d="${arc(0,0,67,a,b)}" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="5"/><path id="gf${i}" d="${arc(0,0,67,a,b)}" fill="none" stroke="${YE}" stroke-width="7" pathLength="100" stroke-dasharray="0 100"/>`}
  return G(bx(),by(),1,C(0,0,90,'url(#huS)')+g+`<g id="hB" class="btn" data-act="boost">`+C(0,0,74,'#000','opacity="0"')+`<g class="face bface">`+C(0,3,56,'#000','opacity=".40"')+C(0,1.6,56,'#7A4A02')+C(0,-1,55.5,'url(#mY)','id="huBf"')+C(0,-1,52,'none','stroke="#fff" stroke-opacity=".38" stroke-width="1.4"')+C(0,0,56,'#101214','id="huOff" opacity="0"')+`<g id="huI" fill="#111315" transform="translate(0 -7) scale(1.12)">${BOT}<path id="huZ" d="M3 -9L-6 5H-.5L-3 16L6.5 1H1Z" fill="${YE}"/></g>`+`<text id="hBt" x="0" y="43" class="K" font-size="17" fill="#111315" text-anchor="middle">BOOST</text>`+'</g></g>')}
 // ハンドル。指を置くと出て、左右になぞった分だけ、白いつまみが動く
 function wheel(){const x=left()?RX-272:LX+272,y=VH-42;return`<g id="hPad" style="opacity:0;transition:opacity 180ms" pointer-events="none">`+`<rect x="${x-96}" y="${y-28}" width="192" height="56" rx="28" fill="#101214" fill-opacity=".46" ${st(WH,1.6,.5)}/>`+L(`M${x-79} ${y}l10 -9M${x-79} ${y}l10 9M${x+79} ${y}l-10 -9M${x+79} ${y}l-10 9`,WH,3.2,'opacity=".85"')+`<g id="hKnob">${C(x,y,22,WH,'opacity=".95"')+C(x,y,14,'#D3D6DA')}</g></g>`}
 const PX_=()=>RX-MW-34;   // 一時停止のボタン。地図の左
 function draw(){const X=LX+14,n=Rc.order.length,ta=n===1||G0.last==='ta';Rc.hud={};Rc.full=undefined;Rc.huLow=undefined;Rc.huK='';Rc.needle=0;Rc.huR=0;
  $('#hud').style.opacity=Rc.shown?0:1;$('#hud').classList.toggle('eye',!!Rc.watch);$('#hud').innerHTML=svg(DEFS+R(-OX-2,-ST,390+2*OX+4,ST+118,0,'url(#huT)')
   +`<g class="box" id="hRankG">`+N(X-3,72,'1',88,WH,'start',{id:'hRank',sw:4})+'</g>'+N(X+44,72,'/'+n,34,DIM,'start')
   +N(X+90,38,'LAP',14,DIM,'start',{c:'N',sw:2})+N(X+116,39,'1/'+Rc.race.laps,24,WH,'start',{id:'hLap'})+N(X+90,71,'0:00.0',31,WH,'start',{id:'hTime'})
   +`<g id="hGap" style="opacity:0"><g id="huG" style="transform-box:fill-box;transform-origin:center">${L(`M${X+1} 96l6 -7l6 7`,YE,2.6)}</g>`+T(X+19,98,'',14,WH,'start',{id:'hGapN',s:1,sw:2.5})+N(X+176,99,'',21,WH,'end',{id:'hGapT'})+'</g>'
   +meter()+`<g id="hAb" style="opacity:0;transition:opacity 160ms" pointer-events="none">`+R(mx()-62,my()-116,124,22,0,'#0B0D0F','fill-opacity=".58"')+R(mx()-62,my()-116,3,22,0,YE,'id="hAbL"')+T(mx()+2,my()-100.4,'',13,WH,'middle',{id:'hAbT'})+'</g>'+wheel()+button()+(!Rc.watch||G0.last==='ta'?`<g id="hPause" class="btn" data-act="pause">`+C(PX_(),40,34,'#000','opacity="0"')+`<g class="face">`+C(PX_(),40,23,'#101214','fill-opacity=".52" '+st(WH,1.6,.55))+R(PX_()-8.5,30,6,20,0,WH)+R(PX_()+2.5,30,6,20,0,WH)+'</g></g>'+N(195,212,'',104,WH,'middle',{id:'hCnt',sw:6}):'')+`<g id="hTip" style="opacity:0;transition:opacity 220ms" pointer-events="none"></g>`)+map()}
 // 案内。画面の下のまん中に、黒い帯で出す
 function tip(s,z=15){const a=LX+215,b=Math.min(RX-165,PX_()-32),w0=b-a,m=w0-22,cut=[...s].flatMap((c,i)=>'、。'.includes(c)&&i<s.length-1?[[s.slice(0,i+1),s.slice(i+1)]]:[]).map(t=>[Math.max(tw(t[0],z),tw(t[1],z)),t]).sort((x,y)=>x[0]-y[0])[0],l=z>12&&tw(s,z)>m-10&&cut&&cut[0]>m?0:tw(s,z)<=m-10?[s]:cut&&cut[0]<=m?cut[1]:wrap(s,z,m-14),w=!l?0:Math.min(w0,Math.max(...l.map(t=>tw(t,z)))+30),h=l?13+21*l.length:0,x=(a+b)/2-w/2;if(!l)return tip(s,z-1);
  $('#hTip').innerHTML=R(x,10,w,h,0,'#0B0D0F','fill-opacity=".72"')+R(x,10,3,h,0,YE)+l.map((t,i)=>T(x+w/2+1.5,31+21*i,t,z,WH,'middle')).join('')}
 // 1コマごと
 function tick(me,rank,dt){const v=me.v*6.1;Rc.needle=ease(Rc.needle||0,v,14,dt);const a=Rc.needle+(v>60?Math.sin(performance.now()*.05)*1.4:0);
  setA('huA','stroke-dasharray',(100*cl(a/VMAX,0,1)).toFixed(1)+' 200');const red=v>VRED;if(red!==Rc.huR){Rc.huR=red;setA('huA','stroke',red?RED:WH)}
  setA('hRank','fill',rank===1?YE:WH);if($('#hPause'))setS('hPause','display',me.fin===null?'':'none');
  {const a=me.ab>.3?1:me.ab<-.3?-1:0,k=a?a+abKey(me):'';if(k!==Rc.huK){Rc.huK=k;setS('hAb','opacity',a?1:0);if(a){const s=TN(abKey(me))+(a>0?' 得意':' 苦手');setT('hAbT',s);setA('hAbT','font-size',Math.min(13,13*112/tw(s,13)));setA('hAbT','fill',a>0?YE:'#FF9B90');setA('hAbL','fill',a>0?YE:'#FF9B90')}}}
  const low=me.gauge<1&&me.air<=0;if(low!==Rc.huLow){Rc.huLow=low;setA('huOff','opacity',low?.62:0);setA('huI','fill',low?'#C9CCD0':'#111315');setA('huZ','fill',low?'#33373C':Rc.full?HOT:YE);setA('hBt','fill',low?'#C9CCD0':'#111315')}}
 function full(on){for(let i=0;i<5;i++)$('#gf'+i).setAttribute('stroke',on?HOT:YE);$('#huBf').setAttribute('fill',on?'url(#mH)':'url(#mY)');$('#huZ').setAttribute('fill',on?HOT:YE);$('#hBt').textContent=on?'MAX':'BOOST';$('#hBt').setAttribute('font-size',on?21:17)}

 /* ---------- 立体の上に重ねる字 ---------- */
 const JF="'Noto Sans JP',sans-serif",F=(z,s)=>/[^\x20-\x7e]/.test(s)?`900 ${z}px 'Barlow Condensed',${JF}`:`italic 800 ${z*1.22}px 'Barlow Condensed',${JF}`;
 // かたむけた字。日本語だけ横へたおす
 const text=(c,s,x,y,z,fill,sw=4,max=330)=>{const j=/[^\x20-\x7e]/.test(s);c.save();c.translate(x,y);if(j)c.transform(1,0,-.18,1,0,0);c.textAlign='center';c.lineJoin='round';c.font=F(z,s);const w=c.measureText(s).width;if(w>max)c.scale(max/w,1);if(sw){c.strokeStyle='rgba(0,0,0,.36)';c.lineWidth=sw;c.strokeText(s,0,z*.36)}c.fillStyle=fill;c.fillText(s,0,z*.36);c.restore();return Math.min(w,max)};
 // 出ている文字の場所。重なる名札は、文字が消えるまで引っこめる
 let popR=null;
 const at=(c,x,y)=>{const m=c.getTransform();return[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]};
 function pops(c,dt){popR=null;Rc.pop=Rc.pop.filter(p=>(p.t+=dt)<(p.big?1.5:1.05));const p=Rc.pop[Rc.pop.length-1];if(!p)return;const end=p.big?1.5:1.05,z=p.big?42:32,e=1-(1-cl(p.t/.16,0,1))**3,o=cl((p.t-end+.18)/.18,0,1);
  c.save();c.globalAlpha=e*(1-o);const x=195+(1-e)*60-o*40,y=112;const w=text(c,p.s,x,y,z,p.color===NL?DIM:p.color,5,300);
  c.fillStyle=p.color===WH?YE:p.color;c.fillRect(x-w/2-6,y+z*.60,w*e,3);if(p.sub)text(c,p.sub,x-6,y+z*.60+17,16.5,WH,3.5,300);if(o<.5)popR=[...at(c,x-w/2-8,y-z*.5),...at(c,x+w/2+8,y+z*.60+(p.sub?26:5))];c.restore()}
 // 合図。赤い灯が1つずつつき、GO で緑になる
 function count(c,tv){const s=tv/Logic.TPS;if(s<=-3||s>=1)return;const n=Math.floor(s+3),p=s+3-n,k=p<.18?1.35-.35*(1-(1-p/.18)**3):1,a=p>.8?(1-p)/.2:1,go=n===3;
  c.save();c.globalAlpha=go?a:1;c.fillStyle='rgba(11,13,15,.80)';c.fillRect(195-78,72,156,42);for(let i=0;i<3;i++){c.beginPath();c.arc(195+(i-1)*46,93,14,0,7);c.fillStyle=go?'#35C46A':i<=n?RED:'#33373C';c.fill()}c.restore();
  c.save();c.globalAlpha=cl(a,0,1);c.translate(195,176);c.scale(k,k);text(c,go?'GO!':String(3-n),0,0,go?92:96,go?YE:WH,7);c.restore();
  if(s<0&&!Rc.dashed){const e=1-p;c.save();c.globalAlpha=.9*p;c.strokeStyle=n===2?YE:WH;c.lineWidth=3;c.beginPath();c.arc(bx(),by(),76+e*70,0,7);c.stroke();c.restore()}}
 // 名札。順位と名前だけの小さな札。左のはしの色が、地図の点の色
 function tag(c,o,rank){const{v,w,a,x,y}=o,z=13.5,W=tagW(v)-12,L0=-W/2;c.save();c.translate(x,y);c.scale(w,w);{const[p0,q0]=at(c,L0,-27),[p1,q1]=at(c,L0+W,-2),h=popR&&p1>popR[0]&&p0<popR[2]&&q1>popR[1]&&q0<popR[3];v.th=(v.th||0)+((h?1:0)-(v.th||0))*.25}c.globalAlpha=a*.94*(1-v.th);c.fillStyle='rgba(11,13,15,.70)';c.fillRect(L0,-27,W,20);c.fillStyle=v.ghost?'#A9ADB3':DOTC[v.color];c.fillRect(L0,-27,4,20);c.beginPath();c.moveTo(-4,-7);c.lineTo(4,-7);c.lineTo(0,-2);c.closePath();c.fillStyle='rgba(11,13,15,.70)';c.fill();
  let tx=L0+10;c.textAlign='left';if(!v.ghost){c.font=`italic 800 18px 'Barlow Condensed',${JF}`;c.fillStyle=rank===1?YE:WH;c.fillText(rank,tx,-11);tx+=14}c.font=`700 ${z}px ${JF}`;c.fillStyle=WH;c.fillText(v.label,tx,-12);c.restore()}
 const tagW=v=>tw(v.label,13.5)+(v.ghost?30:44);
 // うしろの車。画面の下のはしに、近づいてくる側を矢じりで示す
 function rear(c,x,color){const Y=VH-8;c.lineJoin='round';c.beginPath();c.moveTo(x-15,Y);c.lineTo(x,Y-17);c.lineTo(x+15,Y);c.lineTo(x,Y-6);c.closePath();c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=4;c.stroke();c.fillStyle=color;c.fill()}
 // ドリフトと風よけのたまり具合
 function charge(c,g,me){const L=me.dc>1.75?3:me.dc>1.05?2:me.dc>.5?1:0,y=g[1]+38,w=[[0,.5],[.5,1.05],[1.05,1.75]],col=[WH,WH,YE,HOT][L];
  for(let i=0;i<3;i++){const x=g[0]-73+i*50,p=me.dr?cl((me.dc-w[i][0])/(w[i][1]-w[i][0]),0,1):cl(me.slip/.9*3-i,0,1);c.fillStyle='rgba(0,0,0,.45)';c.fillRect(x-1,y-1,48,7);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(x,y,46,5);if(p>0){c.fillStyle=me.dr?col:WH;c.fillRect(x,y,46*p,5)}}
  text(c,me.dr?['ドリフト','ドリフト','いいぞ','最高'][L]:'風よけ',g[0],y+19,14,me.dr?col:WH,3)}
 // スタート前。車を見せている間、コースの名前だけを左下に出す
 function intro(c,tv){if(tv>-91||Rc.watch)return;const n=Rc.iv0??(Rc.iv0=tv),a=Math.min(cl((tv-n)/9,0,1),cl((-91-tv)/7,0,1)),e=1-(1-cl((tv-n)/14,0,1))**3,C=Logic.COURSES[Rc.race.course],x=LX+22-(1-e)*26,y=VH-64;c.save();c.globalAlpha=a;c.textAlign='left';c.lineJoin='round';c.fillStyle=YE;c.fillRect(x,y-32,4,56*e);const t=(s,z,yy,f)=>{c.font=F(z,s);c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=4;c.strokeText(s,x+16,yy);c.fillStyle=f;c.fillText(s,x+16,yy)};t(C.name,34,y,WH);t(terrOf(Rc.race.course)+(Rc.race.laps>1?'  ・  '+Rc.race.laps+'周':''),14,y+22,'#E4E7EA');c.restore()}
 return{draw,intro,map:mapDraw,tip,tick,full,pops,count,tag,tagW,rear,charge}})();
const drawHud=HUD.draw,tipBox=HUD.tip;
