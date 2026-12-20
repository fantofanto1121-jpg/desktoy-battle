'use strict';
/* 走っているときの表示。ななめの板、金属のメーター、押しこむブーストボタンでそろえる。
   左上: 順位、周回とタイム、前の車との差 / 右上: コースの地図 / 下: 速度メーター、ハンドル、ブースト
   index.html のレースの画面から呼ぶ。座標は index.html と同じ(横 660 以上、高さ VH) */
const HUD=(()=>{
 const SL=.26;   // 板のかたむき。高さ 1 につき横へずれる幅
 const rad=(id,s,e='cx=".5" cy=".5" r=".5"')=>`<radialGradient id="${id}" ${e}>${s.map(([o,c,p])=>`<stop offset="${o}" stop-color="${c}"${p!=null?` stop-opacity="${p}"`:''}/>`).join('')}</radialGradient>`;
 const DEFS=`<defs><pattern id="huC" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0h3v3h-3zM3 3h3v3h-3z" fill="#fff" opacity=".045"/><path d="M3 0h3v3h-3zM0 3h3v3h-3z" fill="#000" opacity=".16"/></pattern>
${lg('huP',[[0,'#1C2233',.94],[1,'#0B0E17',.90]])}${lg('huQ',[[0,'#2A3144',.92],[1,'#171C2A',.90]])}${lg('huM',[[0,'#F6F8FC'],[.28,'#9AA4B6'],[.5,'#4D5568'],[.72,'#B7C0CF'],[1,'#39404F']])}${lg('huO',[[0,'#FFB347'],[.55,'#FF7A1A'],[1,'#D94E08']])}
${lg('hu1',[[0,'#FFF6CF'],[.45,'#FFD257'],[.52,'#E39A12'],[1,'#FFC93C']])}${lg('hu2',[[0,'#FFFFFF'],[.45,'#D5DCE8'],[.52,'#8E9AB0'],[1,'#DCE3EE']])}${lg('hu3',[[0,'#FFE3C9'],[.45,'#E79A5F'],[.52,'#A85A24'],[1,'#E09257']])}${lg('hu4',[[0,'#E6EAF2'],[.5,'#A9B2C4'],[.54,'#6C768B'],[1,'#A3ADC0']])}
${rad('huD',[[0,'#232B3D',.96],[.7,'#0E121D',.95],[1,'#05070C',.96]])}${rad('huS',[[.72,'#000',.5],[1,'#000',0]])}${rad('huB',[[0,'#FFC064'],[.42,'#FF8420'],[.8,'#E85A0A'],[1,'#A93A02']],'cx=".42" cy=".28" r=".82"')}${rad('huF',[[0,'#FFE9A6'],[.38,'#FFB02A'],[.75,'#F0440F'],[1,'#9E1A06']],'cx=".42" cy=".28" r=".82"')}${rad('huK',[[0,'#3A4256'],[1,'#12161F']])}</defs>`;
 // 数字とアルファベットは細身のななめの字。日本語は、丸ゴシックをかたむける
 const N=(x,y,s,z,f=WH,a='start',o={})=>`<text x="${x}" y="${y}" class="K" font-size="${z}" fill="${f}" text-anchor="${a}" ${o.s?`stroke="${o.s}" stroke-width="${o.sw}" stroke-linejoin="round" paint-order="stroke"`:''} ${o.id?`id="${o.id}"`:''} ${o.e||''}>${s}</text>`;
 const J=(x,y,s,z,f=WH,a='start',o={})=>`<g transform="translate(${x} ${y}) skewX(-12)">${T(0,0,s,z,f,a,o)}</g>`;
 // 左の端から出る板(右の辺がななめ)と、そのふち
 const plate=(x0,x1,y,h,f)=>{const d=`M${x0} ${y}H${x1}L${x1-h*SL} ${y+h}H${x0}Z`;return`<path d="${d}" fill="url(#${f})"/><path d="${d}" fill="url(#huC)"/>`};
 const slash=(x,y,h,w,f)=>`<path d="M${x} ${y}h${w}l${-h*SL} ${h}h${-w}Z" fill="${f}"/>`;
 const pol=(r,a)=>[r*Math.cos(a*Math.PI/180),r*Math.sin(a*Math.PI/180)].map(v=>+v.toFixed(2));
 const A0=142,A1=398,VMAX=450,ang=v=>A0+(A1-A0)*cl(v/VMAX,0,1);
 const bx=()=>S.boostButton==='left'?LX+94:RX-94,by=()=>VH-92,mx=()=>S.boostButton==='left'?RX-86:LX+86,my=()=>VH-82;

 function map(){const x=RX-74,y=72,k=1.18,d=MAPS[Rc.race.course],e=390+OX+2,p=mapPts[0],q=mapPts[8],a=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI;
  return`<path d="M${RX-146} ${-ST}H${e}V142H${RX-146-(142+ST)*SL}Z" fill="url(#huP)" opacity=".72"/><path d="M${RX-146} ${-ST}H${e}V142H${RX-146-(142+ST)*SL}Z" fill="url(#huC)"/>`+slash(RX-153,-ST,142+ST,5,'url(#huO)')
   +G(x-316.5*k-6,y-102*k,k,L(d,'#000',15,'opacity=".55"')+L(d,'#F4F6FB',10)+L(d,'#4A5368',6.4)+`<g transform="translate(${p[0]} ${p[1]}) rotate(${a})">${[0,1,2,3].map(i=>R(-3+(i&1)*3,-6+i*3,3,3,0,WH)+R(-(i&1)*3,-6+i*3,3,3,0,'#111')).join('')}</g>`
   +[...Rc.order].reverse().map(v=>`<g id="hm${v.seat}">${v.seat===Rc.you?`<path d="M12 0L-7 6.4L-4 0L-7 -6.4Z" fill="${DOTC[v.color]}" ${st(WH,2.4)} stroke-linejoin="round" transform="scale(1.15)"/>`:C(0,0,5.6,DOTC[v.color],st('#0A0D15',2))}</g>`).join(''))}
 function meter(){let g='';for(let v=0;v<=VMAX;v+=25){const b=v%100===0,a=ang(v),[x0,y0]=pol(64,a),[x1,y1]=pol(b?52:58,a);g+=L(`M${x0} ${y0}L${x1} ${y1}`,v>=350?'#FF5A3C':b?WH:'#8E98AD',b?3:1.6)}
  const arcD=(r,a,b)=>{const p=pol(r,a),q=pol(r,b);return`M${p} A${r} ${r} 0 ${b-a>180?1:0} 1 ${q}`};
  return G(mx(),my(),1,C(0,4,82,'url(#huS)')+C(0,0,74,'url(#huD)')+C(0,0,74,'url(#huC)')+C(0,0,74,'none',st('url(#huM)',4.5))+C(0,0,70.5,'none',st('#05070C',2.5))
   +`<path d="${arcD(64,ang(350),A1)}" fill="none" stroke="#B3261A" stroke-width="5"/><path id="huA" d="${arcD(64,A0,A1)}" fill="none" stroke="url(#huO)" stroke-width="6" pathLength="100" stroke-dasharray="0 200"/>`+g
   +`<g id="huN"><path d="M42 -3.6L68 -1.2V1.2L42 3.6Z" fill="#FF3B24" ${st(WH,1)}/></g>`
   +N(-3,17,'0',52,WH,'middle',{id:'hV'})+N(-2,42,'km/h',17,'#B9C3D8','middle'))}
 function button(){let g='';for(let i=0;i<5;i++){const a=-216+i*50.6,b=a+46;g+=`<path id="gg${i}" d="${arc(0,0,70,a,b)}" fill="none" stroke="#2B3245" stroke-width="12"/><path id="gf${i}" d="${arc(0,0,70,a,b)}" fill="none" stroke="url(#huO)" stroke-width="12" pathLength="100" stroke-dasharray="0 100"/><path d="${arc(0,0,74.5,a,b)}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.6"/>`}
  const chev=(y,o)=>`<path d="M0 ${y}L25 ${y+19}V${y+31}L0 ${y+13}L-25 ${y+31}V${y+19}Z" fill="#fff" opacity="${o}"/>`;
  return G(bx(),by(),1,C(0,5,92,'url(#huS)')+C(0,0,82,'url(#huD)')+C(0,0,82,'url(#huC)')+C(0,0,82,'none',st('url(#huM)',4))+g
   +`<g id="huR" class="huR">${[0,1,2,3,4,5,6,7].map(i=>`<path d="M-7 -85L0 -96L7 -85Z" fill="#FFC23A" transform="rotate(${i*45+22})"/>`).join('')}</g>`
   +`<g id="hB" class="btn" data-act="boost">`+C(0,0,60,'#05070C')+C(0,3,57,'#7A2A02')+`<g class="face bface">`+C(0,-2,56,'url(#huB)',`id="huBf"`)+C(0,-2,53.5,'none',st('#FFE2B0',1.8,.75))+C(0,-2,47,'none',st('#7A2A02',1.6,.5))+`<path d="M-44 -21A49 49 0 0 1 44 -21A64 64 0 0 0 -44 -21Z" fill="#fff" opacity=".26"/><g id="huV">${chev(-39,1)+chev(-22,.72)}</g>`
   +N(-2,32,'BOOST',26,WH,'middle',{s:'#7A2A02',sw:5,id:'hBt'})+C(0,-2,56,'#0A0D15','id="huOff" opacity="0" pointer-events="none"')+'</g></g>')}
 function wheel(){const x=S.boostButton==='left'?RX-212:LX+212,y=VH-50;return`<g id="hPad" style="opacity:0;transition:opacity 160ms" pointer-events="none">`+G(x,y,1,C(0,2,44,'url(#huS)')+`<path d="${arc(0,0,44,-150,-30)}" fill="none" stroke="#0A0D15" stroke-opacity=".7" stroke-width="5"/><path d="M0 -50L5 -41H-5Z" fill="#FF7A1A"/>`
   +`<g id="hKnob">`+C(0,0,31,'none',st('#05070C',13))+C(0,0,31,'none',st('#3A4256',9))+C(0,0,34,'none',st('#9BA6BA',1.4,.8))+`<path d="M-29 -4H29V5L9 9L5 29H-5L-9 9L-29 5Z" fill="url(#huK)" ${st('#05070C',2)}/>`+R(-4,-36,8,10,1.5,'#FF7A1A')+C(0,2,8,'url(#huO)',st('#05070C',1.6))+'</g>')+'</g>'}
 function draw(){const x0=-OX-2,X=LX+12,n=Rc.order.length,W=LX+206;Rc.hud={};Rc.full=undefined;Rc.huLow=undefined;Rc.needle=0;
  $('#hud').innerHTML=svg(DEFS
   +plate(x0,W+ST*SL,-ST,92+ST,'huP')+slash(W+6+ST*SL,-ST,92+ST,6,'url(#huO)')+slash(W+17+ST*SL,-ST,92+ST,2.5,WH)
   +`<g class="box" id="hRankG">`+N(X,82,'1',104,'url(#hu1)','start',{s:'#05070C',sw:7,id:'hRank'})+'</g>'+J(X+74,48,'位',32,WH)+N(X+70,81,`/ ${n}`,32,'#9FAAC2')
   +plate(x0,W-29,96,34,'huQ')+slash(W-25,96,34,4,'#FF7A1A')+N(X,120,'LAP',17,'#FFB15C')+N(X+35,121,'1/'+Rc.race.laps,25,WH,'start',{id:'hLap'})+N(W-45,121,'0:00.0',26,WH,'end',{id:'hTime'})
   +`<g id="hGap" style="opacity:0">`+plate(x0,W-39,134,28,'huP')+`<path id="huG" d="M${X} 153l6 -11l6 11Z" fill="#FFC62E"/>`+T(X+19,154,'',16,'#DCE3F2','start',{id:'hGapN'})+N(W-53,155,'',21,WH,'end',{id:'hGapT'})+'</g>'
   +map()+meter()+wheel()+button()+`<g id="hTip" style="opacity:0;transition:opacity 220ms" pointer-events="none"></g>`)}
 // 案内。左右の板のあいだに入る幅で折り返す
 function tip(s){const a=LX+215,b=RX-165,w0=b-a,z=16,m=w0-22,cut=[...s].flatMap((c,i)=>'、。'.includes(c)&&i<s.length-1?[[s.slice(0,i+1),s.slice(i+1)]]:[]).map(t=>[Math.max(tw(t[0],z),tw(t[1],z)),t]).sort((x,y)=>x[0]-y[0])[0],l=tw(s,z)<=m-10?[s]:cut&&cut[0]<=m?cut[1]:wrap(s,z,m-14),w=Math.min(w0,Math.max(...l.map(t=>tw(t,z)))+44),h=16+23*l.length,x=(a+b)/2-w/2,k=h*SL;
  const d=`M${x+k} 10H${x+w}L${x+w-k} ${10+h}H${x}Z`;$('#hTip').innerHTML=`<path d="${d}" fill="url(#huP)"/><path d="${d}" fill="url(#huC)"/>`+slash(x+k,10,h,5,'url(#huO)')+l.map((t,i)=>T(x+w/2+3,34+23*i,t,z,WH,'middle')).join('')}
 // 1コマごと
 function tick(me,rank,dt){const v=me.v*6.1;Rc.needle=ease(Rc.needle||0,v,14,dt);const a=ang(Rc.needle+(v>60?Math.sin(performance.now()*.05)*1.6:0));
  setA('huN','transform',`rotate(${a.toFixed(1)})`);setA('huA','stroke-dasharray',(100*cl(Rc.needle/VMAX,0,1)).toFixed(1)+' 200');setA('hRank','fill',`url(#hu${Math.min(4,rank)})`);
  const low=me.gauge<1&&me.air<=0;if(low!==Rc.huLow){Rc.huLow=low;setA('huOff','opacity',low?.5:0)}}
 function full(on){for(let i=0;i<5;i++)$('#gf'+i).setAttribute('stroke',on?'#FF4A1C':'url(#huO)');$('#huBf').setAttribute('fill',on?'url(#huF)':'url(#huB)');$('#hBt').textContent=on?'MAX':'BOOST';$('#hBt').setAttribute('font-size',on?34:26);$('#huR').classList.toggle('on',on)}

 /* ---------- 立体の上に重ねる字 ---------- */
 const JF="'M PLUS Rounded 1c','Noto Sans CJK JP',sans-serif",F=(z,s)=>/[^\x20-\x7e]/.test(s)?`900 ${z}px ${JF}`:`italic 800 ${z*1.22}px 'Barlow Condensed',${JF}`;
 const para=(c,x,y,w,h)=>{const k=h*SL/2;c.beginPath();c.moveTo(x-w/2+k,y-h/2);c.lineTo(x+w/2+k,y-h/2);c.lineTo(x+w/2-k,y+h/2);c.lineTo(x-w/2-k,y+h/2);c.closePath()};
 // かたむけた字。日本語だけ横へたおす
 const text=(c,s,x,y,z,fill,sw,max=330)=>{const j=/[^\x20-\x7e]/.test(s);c.save();c.translate(x,y);if(j)c.transform(1,0,-.2,1,0,0);c.textAlign='center';c.font=F(z,s);const w=c.measureText(s).width;if(w>max)c.scale(max/w,1);if(sw){c.strokeStyle='#070A12';c.lineWidth=sw;c.strokeText(s,0,z*.36)}c.fillStyle=fill;c.fillText(s,0,z*.36);c.restore();return Math.min(w,max)};
 const shade=(c,z,a,b)=>{const g=c.createLinearGradient(0,-z*.5,0,z*.5);g.addColorStop(0,a);g.addColorStop(.52,a);g.addColorStop(.56,b);g.addColorStop(1,b);return g};
 const mixTo={[YE]:['#FFF1B8','#FFC62E'],[WH]:['#FFFFFF','#C9D2E4'],[ORL]:['#FFE0B8','#FF8A2B'],[NL]:['#DCE3F2','#9AA6C2']};
 function pops(c,dt){Rc.pop=Rc.pop.filter(p=>(p.t+=dt)<(p.big?1.5:1.05));{const p=Rc.pop[Rc.pop.length-1];if(!p)return;const end=p.big?1.5:1.05,z=p.big?37:33,e=1-(1-cl(p.t/.18,0,1))**3,o=cl((p.t-end+.2)/.2,0,1),a=1-o,x=195-(1-e)*150+o*o*170,y=122;
   c.save();c.globalAlpha=a;c.font=F(z,p.s);const w=Math.min(225,c.measureText(p.s).width),W=w+50,H=z*1.36,m=mixTo[p.color]||[WH,p.color];
   c.save();c.translate(x,y);let g=c.createLinearGradient(-W/2,0,W/2,0);g.addColorStop(0,'rgba(9,12,20,.35)');g.addColorStop(.2,'rgba(9,12,20,.88)');g.addColorStop(.8,'rgba(9,12,20,.88)');g.addColorStop(1,'rgba(9,12,20,.35)');para(c,0,0,W,H);c.fillStyle=g;c.fill();
   c.fillStyle=p.color===WH?'#FF7A1A':m[1];para(c,-W/2-5,0,7,H);c.fill();para(c,W/2+5,0,7,H);c.fill();c.globalAlpha=a*.6;para(c,-W/2-16,0,4,H);c.fill();para(c,W/2+16,0,4,H);c.fill();c.globalAlpha=a;
   text(c,p.s,0,0,z,shade(c,z,...m),5,225);c.restore();
   if(p.sub){const zs=17.5;c.font=F(zs,p.sub);const ws=Math.min(300,c.measureText(p.sub).width)+34;para(c,x-H*SL/2-14*SL,y+H/2+17,ws,28);c.fillStyle='#FF7A1A';c.fill();text(c,p.sub,x-H*SL/2-14*SL,y+H/2+17,zs,'#FFFFFF',0,300)}c.restore()}}
 // 合図。信号の灯が1つずつつき、GO で青になる
 function count(c,tv){const s=tv/Logic.TPS;if(s<=-3||s>=1)return;const n=Math.floor(s+3),p=s+3-n,k=p<.18?1.5-.5*(1-(1-p/.18)**3):1,a=p>.8?(1-p)/.2:1,go=n===3,la=go?a:1;
  c.save();c.globalAlpha=la;c.translate(195,112);para(c,0,0,206,58);c.fillStyle='rgba(9,12,20,.92)';c.fill();c.strokeStyle='#8D97AA';c.lineWidth=2;c.stroke();for(let i=0;i<3;i++){const x=(i-1)*62,on=go||i<=n;c.beginPath();c.arc(x,0,21,0,7);c.fillStyle='#05070C';c.fill();const g=c.createRadialGradient(x-5,-7,2,x,0,18),q=on?go?['#E9FFE6','#46C95A','#0F6B22']:['#FFE0D2','#F03A20','#7C1006']:['#3B2A2C','#2A1A1D','#170D0F'];q.forEach((v,j)=>g.addColorStop(j/2,v));c.beginPath();c.arc(x,0,17.5,0,7);c.fillStyle=g;c.fill()}c.restore();
  c.save();c.globalAlpha=cl(a,0,1);c.translate(195,go?196:194);c.scale(k,k);text(c,go?'GO!':String(3-n),0,0,go?88:84,go?shade(c,88,'#FFC870','#FF7A1A'):shade(c,84,'#FFFFFF','#B9C4D8'),11);c.restore();
  if(s<0&&!Rc.dashed){const e=1-p;c.save();c.globalAlpha=.9*p;c.strokeStyle=n===2?YE:WH;c.lineWidth=4.5;c.beginPath();c.arc(bx(),by(),84+e*70,0,7);c.stroke();c.restore()}}
 // 名札。色の板に順位、黒い板に名前
 function tag(c,o,rank){const{v,w,a,x,y}=o,z=15.5,nw=tw(v.label,z)+20,W=nw+26;c.save();c.globalAlpha=a*.96;c.translate(x,y);c.scale(w,w);
  para(c,0,-17,W,25);c.fillStyle='rgba(9,12,20,.88)';c.fill();c.save();c.clip();para(c,-W/2+11,-17,28,25);c.fillStyle=v.ghost?'#7C879C':DOTC[v.color];c.fill();c.restore();c.beginPath();c.moveTo(-6,-4);c.lineTo(6,-4);c.lineTo(-1,4);c.closePath();c.fillStyle='rgba(9,12,20,.88)';c.fill();
  c.textAlign='center';if(!v.ghost){c.font=`italic 800 22px 'Barlow Condensed',${JF}`;c.fillStyle=v.color===3||v.color===1?'#1A1206':WH;c.fillText(rank,-W/2+12,-9.5)}c.font=`900 ${z}px ${JF}`;c.fillStyle=WH;c.fillText(v.label,14,-11.4);c.restore()}
 const tagW=v=>tw(v.label,15.5)+52;
 // うしろの車
 function rear(c,x,color){const Y=VH-12;c.strokeStyle='#070A12';c.lineWidth=3.5;c.lineJoin='round';for(const[y,f]of[[Y-11,WH],[Y,color]]){c.beginPath();c.moveTo(x-20,y);c.lineTo(x,y-15);c.lineTo(x+20,y);c.lineTo(x+20,y-8);c.lineTo(x,y-23);c.lineTo(x-20,y-8);c.closePath();c.stroke();c.fillStyle=f;c.fill()}}
 // ドリフトと風よけのたまり具合
 function charge(c,g,me){const L=me.dc>1.75?3:me.dc>1.05?2:me.dc>.5?1:0,y=g[1]+40,w=[[0,.5],[.5,1.05],[1.05,1.75]],col=['#E9ECF5','#FFE0A0','#FFAE2B','#F4501F'][L];para(c,g[0],y,178,22);c.fillStyle='rgba(9,12,20,.82)';c.fill();
  for(let i=0;i<3;i++){const x=g[0]-56+i*56,p=me.dr?cl((me.dc-w[i][0])/(w[i][1]-w[i][0]),0,1):cl(me.slip/.9*3-i,0,1);para(c,x,y,50,12);c.fillStyle='#343C50';c.fill();if(p>0){const W=Math.max(4,50*p);para(c,x-25+W/2,y,W,12);c.fillStyle=me.dr?col:'#BFE0FF';c.fill()}}
  text(c,me.dr?['ドリフト','ドリフト','いいぞ','最高!'][L]:'風よけ',g[0]-4,y+25,17,WH,4.5)}
 return{draw,tip,tick,full,pops,count,tag,tagW,rear,charge}})();
const drawHud=HUD.draw,tipBox=HUD.tip;
