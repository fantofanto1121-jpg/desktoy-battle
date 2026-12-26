'use strict';
/* 車の色を変える。ガレージの「色を変える」で開く。
   P.paint={車体の名前:'rrggbb'+ツヤ(0 ソリッド、1 メタリック、2 マット)+'rrggbb'(ライン)}。形は Logic.painted が確かめる。
   色は見た目だけで、速さには関係しない。対戦の相手には、レースに出した車の分だけが届く(machines の pc) */
const Paint=(()=>{
 const FIN=['ソリッド','メタリック','マット'],FME=[.04,.5,-.25];
 // 画面では明るさの差が強く出るので、見本の色と同じに見えるように合わせた式
 const GA=1.7,KA=.86;
 // よくある車の色
 const SW=['f4f4f0','b9bec4','5b6168','0d0e10','c3161c','6e1016','e0681c','f0b90f','e6d9b5','5a3a26','97a83a','1f6b3a','12382a','1c7f80','7fb4d6','1c4fa8','14264d','4a2a66'];
 // 白いラインや2色目がある車。ほかの車では「ライン」を出さない
 const LINE=['bus','mini','mustang','arrow','wedge','sprinter'];
 const lin=h=>[0,2,4].map(i=>(parseInt(h.slice(i,i+2),16)/255)**GA*KA),hex=c=>c.map(v=>Math.round(255*Math.max(0,Math.min(1,v))).toString(16).padStart(2,'0')).join('');
 const toHsv=h=>{const[r,g,b]=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255),v=Math.max(r,g,b),d=v-Math.min(r,g,b),u=!d?0:v===r?((g-b)/d+6)%6:v===g?(b-r)/d+2:(r-g)/d+4;return[u/6,v?d/v:0,v]};
 const toHex=([h,s,v])=>hex([5,3,1].map(n=>{const k=(n+h*6)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))}));
 const memo=new Map();
 // 描くための形にする。c 車体、me ツヤ、l ライン
 const pc=s=>{if(!s)return;let q=memo.get(s);if(!q){if(memo.size>200)memo.clear();memo.set(s,q={c:lin(s),me:FME[+s[6]],l:lin(s.slice(7))})}return q};
 // その車の、はじめの色
 const base=i=>{const l=Room.LOOKS[i],x=R3.XCAR[l.body.slice(5)]||{},c=x.c||R3.PAINT[l.color];return hex(c.map(v=>(v/KA)**(1/GA)))+(x.m>=.3?1:x.m<0?2:0)+(x.l?hex(x.l.map(v=>(v/KA)**(1/GA))):'ffffff')};
 const name=b=>b.slice(5);
 let ed=null;   // 選んでいるところ {i,b,k:0 車体 1 ライン,f:ツヤ,c:[[色あい,あざやかさ,明るさ],[..]]}
 const str=()=>toHex(ed.c[0])+ed.f+toHex(ed.c[1]);
 const load=s=>{ed.f=+s[6];ed.c=[toHsv(s.slice(0,6)),toHsv(s.slice(7))]};
 const RB=[['h','色あい'],['s','あざやかさ'],['v','明るさ']];
 // つまみの下に見せる、色の帯
 const ramp=k=>{const[h,s,v]=ed.c[ed.k];return k===0?[0,1,2,3,4,5,6].map(j=>toHex([j/6%1,Math.min(.82,Math.max(.35,s)),Math.min(.86,Math.max(.45,v))])):k===1?[0,1,2,3,4].map(j=>toHex([h,j/4,Math.max(.25,v)])):[0,1,2,3,4].map(j=>toHex([h,s,j/4]))};
 const stops=k=>ramp(k).map((c,j,a)=>`<stop offset="${j/(a.length-1)}" stop-color="#${c}"/>`).join('');
 const band=(k,y)=>{const x=104,w=232,v=ed.c[ed.k][k];return T(16,y+4.5,RB[k][1],12.5,'#D6D8DB')+`<linearGradient id="pg${k}">${stops(k)}</linearGradient><g data-slider="@${k}" data-x="${x}" data-y="${y}" data-w="${w}">`+R(x-14,y-16,w+28,32,0,'#000','opacity="0"')+RR(x-7,y-6.5,w+14,13,4,`url(#pg${k})`,st(WH,1,.28))+`<rect class="sf" width="0" height="0"/><g class="sp" transform="translate(${x+w*v} ${y})"><g class="sknob">`+RR(-7,-10.5,14,22,4,'#000','opacity=".4"')+RR(-7,-11.5,14,22,4,'url(#mS)',st(WH,.8,.9))+R(-.7,-6.5,1.4,12,0,'#7D858E')+'</g></g></g>'};
 const near=(a,b)=>[0,2,4].every(i=>Math.abs(parseInt(a.slice(i,i+2),16)-parseInt(b.slice(i,i+2),16))<=2);
 const swats=y=>{const now=toHex(ed.c[ed.k]);return SW.map((c,j)=>{const x=16+36.4*(j%9),Y=y+34*(j/9|0),on=near(c,now);return`<g class="round" data-act="ptSw:${j}">`+R(x-3,Y-3,36.4,34,0,'#000','opacity="0"')+RR(x,Y,30,28,4,'#'+c,on?st(OR,2.5):st(WH,1,.30))+R(x+3,Y+1.5,24,1.2,0,WH,'opacity=".25"')+'</g>'}).join('')};
 function draw(){const e=layer('garage'),c=CARS[ed.i],has=LINE.includes(name(ed.b)),H=332;e._k='';if(!has)ed.k=0;
  const q=LS?Math.min(1.1,(RX-LX)*.5/358,(VH-70)/H):1,X=LS?RX-6-358*q:16,Y=LS?Math.max(62,(VH+54-H*q)/2):VH-H-16;draw.cc=LS?(LX+X)/2:195;
  const u=panel(0,0,358,H)+T(16,30,c.n,15,WH,'start',{e:sq(c.n,15,has?180:326)})+(has?seg(344,8,['車体','ライン'],ed.k,'ptK'):'')
   +R(16,48,326,1,0,WH,'opacity=".12"')+swats(60)+band(0,150)+band(1,184)+band(2,218)+T(16,257,'ツヤ',12.5,'#D6D8DB')+seg(344,236,FIN,ed.f,'ptF')
   +btn('ptBase',14,280,112,42,'もとの色','navy',14)+btn('ptOk',134,280,210,42,'この色にする','primary',17);
  e.innerHTML=svg((LS?R(-800,-ST,1990,120+ST,0,'url(#shT)')+R(X-110,-ST,900,VH+ST,0,'url(#shR)'):R(-800,0,1990,190,0,'url(#shT)'))+`<rect data-spin="1" x="${LS?LX:-OX}" y="60" width="${LS?X-LX-10:390+2*OX}" height="${LS?VH-60:Y-70}" fill="#000" opacity="0"/>`
   +G(X,Y,q,u)+backBtn('ptNo')+(LS?G(LX-14,-50,1,T(66,82,'色を変える',23,WH)):T(66-EX,82,'色を変える',25,WH)))}
 // 車の絵(写真)も、選んだ色で撮りなおす。ガレージの列、ショップ、ドラフトのカードで使う
 const orig={},done={};let busy=false,again=false;
 const keys=i=>['マシン_横から/'+CARS[i].k,'パーツ ボディ/'+Logic.BY[Room.LOOKS[i].body].name].filter(k=>ASSETS[k]);
 const swap=(i,u)=>{for(const k of keys(i)){const a=ASSETS[k],o=orig[k]||(orig[k]=a[2]);ASSETS[k]=[a[0],a[1],u?o.replace(/href="[^"]*"/,`href="${u}"`):o]}};
 async function snap(i,s){const l=Room.LOOKS[i],D=300,g=R3.at(D,0).slice(),p=R3.at(D-13,0,0).slice();
  const c=R3.shot({w:1170,h:806,cars:[{d:D,u:0,h:0,yaw:Math.PI-1.02,pitch:0,roll:0,...l,pc:pc(s),spin:.4,steer:-.5}],cam:{pos:[p[0],g[1]+1.9,p[2]],look:[g[0],g[1]+.8,g[2]],fov:17}});Room.now();
  const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let x0=c.width,x1=0,y0=c.height,y1=0;for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x+=2)if(d[(y*c.width+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<=x0)return null;
  const o=document.createElement('canvas');o.width=640;o.height=320;const x=o.getContext('2d'),w=x1-x0+2,h=y1-y0+2,k=Math.min(612/w,292/h),W=w*k,Hh=h*k;x.imageSmoothingQuality='high';
  x.save();x.translate(320,306-W*.02);x.scale(1,Math.max(14,W*.061)/(W*.47));const r=x.createRadialGradient(0,0,0,0,0,W*.49);r.addColorStop(0,'rgba(6,9,24,.59)');r.addColorStop(.6,'rgba(6,9,24,.44)');r.addColorStop(1,'rgba(6,9,24,0)');x.fillStyle=r;x.fillRect(-W/2,-W/2,W,W);x.restore();
  x.drawImage(c,x0,y0,w,h,(640-W)/2,306-Hh,W,Hh);return new Promise(z=>o.toBlob(b=>z(b&&URL.createObjectURL(b)),'image/webp',.88))}
 async function pics(){if(busy){again=true;return}busy=true;let ch=false;try{for(let i=0;i<Room.LOOKS.length;i++){const b=Room.LOOKS[i].body,s=P.cars.includes(i)&&P.paint[b]||'';if((done[b]?.s||'')===s)continue;
    if(s){await R3.needCar(name(b));for(let n=0;cur==='race'||ed||R3.course<0;n++){if(n>600)return;await new Promise(y=>setTimeout(y,1000))}if((P.paint[b]||'')!==s){again=true;continue}const u=await snap(i,s);if(!u)continue;swap(i,u);if(done[b])URL.revokeObjectURL(done[b].u);done[b]={s,u}}
    else{swap(i,null);URL.revokeObjectURL(done[b].u);delete done[b]}ch=true}}catch{}finally{busy=false}
  if(ch&&!ed&&(cur==='shop'||cur==='garage'))refresh();if(again){again=false;pics()}}
 return{pc,pics,draw,get on(){return!!ed},get cc(){return draw.cc},
  // いま見せる色。選んでいる間は、選んでいる色
  look(l){return{...l,pc:pc(ed&&ed.b===l.body?str():P.paint[l.body])}},
  open(i){const b=Room.LOOKS[i].body;ed={i,b,k:0};load(P.paint[b]||base(i));Room.show(i);draw()},
  close(){ed=null},
  slide(k,v){ed.c[ed.k][k]=k===0?Math.min(v,.9999):v;for(const j of[0,1,2]){const g=$('#pg'+j);if(g)g.innerHTML=stops(j)}},
  slid(){draw()},
  act(k,v){if(k==='paint'){this.open(gCar);return}if(!ed)return;
   if(k==='ptNo'){ed=null;drawGarage()}
   else if(k==='ptK'){ed.k=+v;draw()}
   else if(k==='ptF'){ed.f=+v;draw()}
   else if(k==='ptSw'){ed.c[ed.k]=toHsv(SW[v]);draw()}
   else if(k==='ptBase'){load(base(ed.i));draw()}
   else if(k==='ptOk'){const s=str(),b=ed.b,s0=same(ed.i),was=P.paint[b]||s0;ed=null;if(s===was){drawGarage();return}if(s===s0)delete P.paint[b];else P.paint[b]=s;save();sendProfile();drawGarage();Room.bump=1.2;toast(P.paint[b]?'色を変えました':'もとの色にもどしました');pics()}}};
 // はじめの色と同じなら、変えていないことにする(はじめの色は、金属のこさが車ごとに少しちがう)
 function same(i){const s=base(i);return toHex(toHsv(s.slice(0,6)))+s[6]+toHex(toHsv(s.slice(7)))}
})();
