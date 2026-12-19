'use strict';
/* レースの背景と演出。drawRace から、地面 → 沿道 → 車の下 → 車の上 → 画面全体 の順に呼ばれる */
const Fx=(()=>{
const r0=Logic.rng(4242),CELL=844;
// 沿道の草花。1画面ぶんを決めておき、くり返して置く
const bits=[...Array(34)].map((_,i)=>{const left=i%2,x=left?4+r0()*82:304+r0()*84;return{x,y:r0()*CELL,n:['fl0','fl1','fl2','tuft','tuft','rock'][r0()*6|0],k:.75+r0()*.5}});
const BOARD=[['ミニレース','#E8403A','#FFFFFF'],['ミナ整備所','#19B3A0','#FFFFFF'],['ガレージ ハヤト','#FFC62E','#141A33'],['ミドリヶ丘','#24316A','#FFC62E'],['ソラ ドリンク','#FF7A1A','#FFFFFF']];
const BOARDS=[[90,0],[106,1],[230,2],[246,3],[330,4],[560,1],[576,2],[640,3],[660,0],[760,4],[1000,2],[1016,0],[1120,1]];   // コースの左、観客席のない所
const PINK={22:1,26:1,30:1};
function load(){
 const fl=(c,m)=>{let s='';for(const[x,y]of[[8,9],[18,6],[14,17],[25,15],[6,20]])s+=`<g transform="translate(${x} ${y})">`+[0,1,2,3,4].map(i=>C(+(3*Math.cos(i*1.257)).toFixed(2),+(3*Math.sin(i*1.257)).toFixed(2),2.1,c)).join('')+C(0,0,1.6,m)+'</g>';return E(16,15,15,11,'#4E9A3E','opacity=".45"')+s};
 sprite('fl0',32,28,fl('#FFFFFF','#FFC62E'));sprite('fl1',32,28,fl('#FFD84A','#E88A1A'));sprite('fl2',32,28,fl('#FF9DB5','#FFF3CE'));
 sprite('shell',32,28,E(13,17,9,5,'#000','opacity=".14"')+`<path d="M4 15 Q5 5 13 4 Q21 5 22 15 L13 19 Z" fill="#FFF1E4" ${st('#B07E62',1.4)}/>`+L('M13 18 V6 M13 18 L8 7 M13 18 L18 7','#E0A88C',1.2)+C(26,22,2,'#FFFDF6')+C(27,8,1.4,'#FFFDF6'));
 sprite('dry',32,28,E(15,22,10,4,'#000','opacity=".16"')+L('M14 22 q-5 -9 -10 -11 M15 22 q-2 -11 -4 -16 M16 22 q1 -11 5 -15 M17 22 q5 -8 10 -9','#8C6A2E',2));
 sprite('snowb',32,28,E(16,19,13,7,'#AFC3DC','opacity=".7"')+E(15,16,12,7,'#FFFFFF')+E(11,14,5,2.4,'#FFFFFF'));
 for(const r of[22,24,26,28,30,32]){const c=r*1.6,sh=(a,o)=>E(c+.35*r,c+.45*r,a*r,a*.76*r,'#1A1420',`opacity="${o}" filter="url(#b3)"`);let p='',q='';
  for(let i=0;i<8;i++){const a=i*45+12,l=r*(1.02+(i%2)*.14);p+=`<g transform="translate(${c} ${c}) rotate(${a})"><path d="M0 0 C${l*.3} ${-l*.34} ${l*.8} ${-l*.26} ${l} ${l*.08} C${l*.74} ${-l*.02} ${l*.5} ${l*.14} 0 ${l*.1} Z" fill="${i%2?'#5FA84E':'#479040'}" ${st('#235A28',1.5)}/><path d="M${l*.1} ${l*.01} Q${l*.5} ${-l*.16} ${l*.88} ${l*.02}" fill="none" stroke="#A6D67E" stroke-width="1.6" stroke-linecap="round"/></g>`}
  sprite('palm'+r,r*3.8,r*3.4,sh(1,.3)+p+C(c-3,c+2,r*.14,'#8A5A30',st('#4A2E16',1.2))+C(c+4,c-2,r*.13,'#A06A38',st('#4A2E16',1.2)));
  for(let i=0;i<4;i++){const z=r*(1-i*.235);let t='';for(let k=0;k<18;k++){const a=k*Math.PI/9+i*.2,w=k%2?z*.8:z;t+=(k?'L':'M')+(c+w*Math.cos(a)).toFixed(1)+' '+(c+w*Math.sin(a)).toFixed(1)}q+=`<path d="${t}Z" fill="${['#2E6A58','#3C7F6A','#E7F0F8','#FFFFFF'][i]}" ${i<3?st(i<2?'#1B4438':'#A9BFD8',1.3):''} stroke-linejoin="round"/>`}
  sprite('pine'+r,r*3.8,r*3.4,sh(1,.24)+q);
  sprite('cliff'+r,r*3.8,r*3.4,sh(1.05,.34)+`<path d="M${c-r} ${c+r*.3} L${c-r*.75} ${c-r*.6} L${c-r*.1} ${c-r*.95} L${c+r*.7} ${c-r*.6} L${c+r} ${c+r*.15} L${c+r*.5} ${c+r*.8} L${c-r*.4} ${c+r*.85} Z" fill="#A14F30" ${st('#4E2012',2)} stroke-linejoin="round"/><path d="M${c-r*.75} ${c-r*.6} L${c-r*.1} ${c-r*.95} L${c+r*.7} ${c-r*.6} L${c+r*.1} ${c-r*.12} Z" fill="#DA8A5E"/><path d="M${c-r*.75} ${c-r*.6} L${c+r*.1} ${c-r*.12} L${c-r*.4} ${c+r*.85} L${c-r} ${c+r*.3} Z" fill="#C26C43"/><path d="M${c-r*.6} ${c-r*.1} L${c-r*.1} ${c+r*.16} M${c-r*.65} ${c+r*.3} L${c-r*.25} ${c+r*.48}" ${st('#8A3F24',2)} stroke-linecap="round"/>`);
  let g='';for(let i=0;i<10;i++){const a=i*.628;g+=L(`M${c} ${c} L${(c+r*.62*Math.cos(a)).toFixed(1)} ${(c+r*.62*Math.sin(a)).toFixed(1)}`,'#2F6B3A',1.8)+C((c+r*.5*Math.cos(a+.3)).toFixed(1),(c+r*.5*Math.sin(a+.3)).toFixed(1),1,'#FFF3CE')}
  sprite('cact'+r,r*3.8,r*3.4,sh(.7,.3)+C(c,c,r*.66,'#4F9A52',st('#1F4A2A',2))+g+C(c,c,r*.2,'#FF8FA8',st('#A8466A',1.2))+C(c,c,r*.08,'#FFE08A'))}
 sprite('tuft',24,18,L('M6 16 q-3 -8 -5 -10 M8 16 q0 -10 1 -14 M11 16 q4 -8 8 -10','#3F7F35',2.2));
 sprite('rock',26,20,E(14,14,11,5,'#000','opacity=".22"')+`<path d="M3 14 Q3 5 11 4 Q21 2 23 12 Q22 16 13 16 Q4 17 3 14 Z" fill="#B9C0CF" ${st('#5E6780',1.5)}/>`+L('M8 8 Q11 6 15 6',WH,2,'opacity=".7"'));
 for(const r of[22,26,30]){const c=r*1.6;let b='';for(let i=0;i<16;i++){const a=i*2.4,q=r*.82*Math.sqrt((i+.5)/16);b+=C((c+q*Math.cos(a)).toFixed(1),(c+q*Math.sin(a)).toFixed(1),(r*.2).toFixed(1),i%3?'#FFD3DF':'#FF9DB8',`opacity="${i%2?.9:.65}"`)}
  sprite('pink'+r,r*3.8,r*3.4,E(c+.35*r,c+.45*r,1.05*r,.8*r,'#0E2A12','opacity=".38" filter="url(#b3)"')+C(c,c,r,'url(#p)',st('#A8466A',2))+b+C(c-.3*r,c-.32*r,.34*r,WH,'opacity=".35"'),'<radialGradient id="p" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFE0E8"/><stop offset=".6" stop-color="#FFB0C6"/><stop offset="1" stop-color="#D9709A"/></radialGradient>')}
 BOARD.forEach(([t,bg,f],i)=>sprite('bd'+i,26,124,R(6,6,18,116,3,'#000','opacity=".3" filter="url(#b3)"')+R(2,2,18,116,3,'#141A33')+R(2,2,14,116,3,bg,st('#141A33',1.5))+R(3.5,3.5,3,113,1.5,WH,'opacity=".35"')+`<text transform="translate(13.4 60) rotate(-90)" text-anchor="middle" font-size="11" font-weight="900" font-family="sans-serif" fill="${f}" ${t.length>6?'textLength="96" lengthAdjust="spacingAndGlyphs"':''}>${t}</text>`));
 // 観客席: 頭だけを2組に分け、交互にはねさせる
 for(const h of[0,1]){let s='';for(let r=0;r<6;r++)for(let i=0;i<7;i++)if((i+r)%2===h){const c=SC[+STANDC[r*7+i]],x=22+11*i,y=28+40*r+13.5+((i*7+r*3)%5)*.5;s+=C(x,y,4.4,'#FFDCC0',st('#5A3A2A',.8))+`<path d="M${x-4.6} ${y-.4} a4.6 4.6 0 0 1 9.2 0 Z" fill="${c}"/>`+(i%3===r%3?R(x+3.5,y-12,7,5,1,c,st('#2A2F3C',.6))+L(`M${x+3.5} ${y-12} V${y+3}`,'#E8ECF5',1.1):'')}sprite('hd'+h,112,284,s)}
 let g=R(10,30,212,16,4,'#000','opacity=".28" filter="url(#b4)"')+R(0,2,20,34,4,'#34468A',st('#0A0F24',2))+R(212,2,20,34,4,'#34468A',st('#0A0F24',2))+C(10,10,4,YE)+C(222,10,4,YE)+R(14,6,204,26,4,'#E8403A',st('#0A0F24',2))+R(16,8,200,7,2,WH,'opacity=".22"');
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){if((i+j)%2)g+=R(18+8*i,7.5+8*j,8,8,0,WH)+R(182+8*i,7.5+8*j,8,8,0,WH);else g+=R(18+8*i,7.5+8*j,8,8,0,'#0A0F24')+R(182+8*i,7.5+8*j,8,8,0,'#0A0F24')}
 sprite('gate',232,56,g+`<text x="116" y="25.5" text-anchor="middle" font-size="16" font-weight="900" font-family="sans-serif" fill="#fff" stroke="#7A1A08" stroke-width="3" paint-order="stroke" stroke-linejoin="round">スタート ・ ゴール</text>`);
 sprite('cloud',420,300,`<g filter="url(#q)">${E(200,150,130,70,'#0A1A2E')+E(120,170,70,44,'#0A1A2E')+E(280,130,80,50,'#0A1A2E')}</g>`,'<filter id="q" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="18"/></filter>',.5);
 sprite('puff',40,40,C(20,20,19,'url(#g)'),'<radialGradient id="g"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".55" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>');
 sprite('dust',40,40,C(20,20,19,'url(#g)'),'<radialGradient id="g"><stop offset="0" stop-color="#CDB48A" stop-opacity=".9"/><stop offset=".55" stop-color="#CDB48A" stop-opacity=".45"/><stop offset="1" stop-color="#CDB48A" stop-opacity="0"/></radialGradient>');
 sprite('light',390,844,R(0,0,390,844,0,'url(#s)')+R(0,0,390,844,0,'url(#v)'),`<linearGradient id="s" x1="0" y1="0" x2="1" y2=".9"><stop offset="0" stop-color="#FFF0C0" stop-opacity=".2"/><stop offset=".45" stop-color="#FFF0C0" stop-opacity="0"/><stop offset="1" stop-color="#1B2A66" stop-opacity=".16"/></linearGradient><radialGradient id="v" cx=".5" cy=".56" r=".72"><stop offset=".62" stop-color="#0A1030" stop-opacity="0"/><stop offset="1" stop-color="#0A1030" stop-opacity=".34"/></radialGradient>`,1)}
load();
const mod=(a,n)=>((a%n)+n)%n;
function puff(x,d,o={}){if(Rc.smoke.length<90)Rc.smoke.push({x,d,t:0,n:'puff',life:.6,r0:6,r1:20,vx:0,vy:0,a:.5,...o})}
return{
 // 路面の使いこまれた感じと、路肩の影
 road(c,band){if(Rc.race.course===1){const t=performance.now()*.001,w=k=>k+3*Math.sin(t*1.1+k);c.fillStyle='#F3E3B8';band(w(338),560);c.fill();c.fillStyle='#FFFFFF';band(w(344),560);c.fill();c.fillStyle='#8FD0DC';band(w(349),560);c.fill();c.fillStyle='#56AECB';band(w(361),560);c.fill()}c.fillStyle='rgba(10,14,30,.16)';band(112,121);c.fill();band(269,278);c.fill();c.fillStyle='rgba(255,255,255,.035)';band(146,176);c.fill();band(214,244);c.fill();c.fillStyle='rgba(10,14,30,.12)';band(88,100);c.fill();band(290,302);c.fill()},
 ground(c,v){for(let k=Math.floor(v.dB*PX/CELL)-1;k*CELL<v.dT*PX+CELL;k++){const y0=v.yOf((k+1)*CELL/PX);for(const b of bits){const y=y0+(k&1?CELL-b.y:b.y);if(y<v.top-30||y>v.bot+30)continue;const l=mod(v.myD+(CY-y)/PX,LAP);if(b.x<100&&STAND.some(s=>l>s-3&&l<s+35))continue;const w=bend(l),s=SP[[b.n,b.n==='rock'?'rock':'shell','rock'===b.n?'rock':'dry','snowb'][Rc.race.course]];if(s)c.drawImage(s.c,b.x+(b.x>200?Math.max(0,w):Math.min(0,w)),y,s.w*b.k,s.h*b.k)}}},
 crowd(x,y,t){const h=n=>-Math.abs(Math.sin(t/230+n*1.6))*(Rc.slow?5:2.4);spr('hd0',x,y+h(0));spr('hd1',x,y+h(1))},
 side(c,v){for(let lp=Math.floor(v.dB/LAP)-1;lp*LAP<v.dT+60;lp++){const b=lp*LAP;
   for(const[d,i]of BOARDS){const y=v.yOf(b+d+15);if(y<v.bot&&y>v.top-130&&!STAND.some(s=>d>s-16&&d<s+33))spr('bd'+(i===3&&Rc.race.course?0:i),74+Math.min(0,bend(d+7)),y)}
   for(let d=178;d<LAP;d+=52){if(BAR.some(([a,e])=>d>a-6&&d<e+6))continue;const y=v.yOf(b+d);if(y<v.top-40||y>v.bot+40)continue;const x=306+bend(d),f=v.time/260+d;c.strokeStyle='rgba(0,0,0,.22)';c.lineWidth=3;c.beginPath();c.moveTo(x+2,y+3);c.lineTo(x+20,y+12);c.stroke();c.strokeStyle='#EEF1F8';c.lineWidth=2.5;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-30);c.stroke();c.fillStyle=[RE,YE,TE,OR][(d/52|0)%4];c.beginPath();c.moveTo(x,y-30);for(let i=0;i<=6;i++)c.lineTo(x+i*4,y-30+Math.sin(f-i*.8)*i*.45);for(let i=6;i>=0;i--)c.lineTo(x+i*4,y-16+Math.sin(f-i*.8)*i*.45);c.closePath();c.fill();c.fillStyle='rgba(255,255,255,.25)';c.fillRect(x+2,y-29,3,13)}}},
 tree:(q,i)=>{const n=Rc.race.course;return n===1?'palm'+q:n===2?(i%3?'cliff':'cact')+q:n===3?'pine'+q:PINK[q]&&i%3===0?'pink'+q:'tree'+q},
 // 煙と土ぼこり。車より先に描く
 under(c,v,cars){if(!Rc.smoke)Rc.smoke=[];const t=v.time;
  for(const o of cars){const k=o.k,w=o.v,run=k.v>1,l=mod(o.d,LAP);if(o.y<v.top-60||o.y>v.bot+60)continue;
   if(v.tv>0&&v.tv<32&&t-(w.sm||0)>45){w.sm=t;for(const s of[-19,19])puff(o.x+s,o.d-5,{vx:s*.8,r1:26,a:.6,life:.8})}
   if(k.boost>0&&!w.wasB)for(let i=0;i<7;i++)puff(o.x+(i-3)*6,o.d-6,{vx:(i-3)*16,r1:24,a:.55});w.wasB=k.boost>0;
   if(run&&k.landTick>0&&w.land!==k.landTick){w.land=k.landTick;for(let i=0;i<10;i++){const a=i*.628;puff(o.x+Math.cos(a)*18,o.d,{n:'dust',vx:Math.cos(a)*46,vy:Math.sin(a)*46,r1:20,a:.75})}}
   if(run&&k.seg&&k.seg.type==='curve'&&t-(w.sm||0)>90){w.sm=t;const s=Math.sign(o.rot||1);puff(o.x-s*20,o.d-5,{n:'dust',vx:-s*18,r0:4,r1:15,a:.5})}}
  Rc.smoke=Rc.smoke.filter(p=>{p.t+=v.dt;const q=p.t/p.life;if(q>=1)return false;const r=p.r0+(p.r1-p.r0)*Math.sqrt(q),s=SP[p.n];if(s){c.globalAlpha=p.a*(1-q);c.drawImage(s.c,p.x+p.vx*p.t-r,v.yOf(p.d)+p.vy*p.t-r,r*2,r*2)}return true});c.globalAlpha=1},
 // 車より手前。門と雲の影
 over(c,v){for(let lp=Math.max(0,Math.floor(v.dB/LAP));lp*LAP<v.dT+30&&lp<=Rc.race.laps;lp++)spr('gate',79,v.yOf(lp*LAP+13)-28);
  const s=SP.cloud;if(s){c.globalAlpha=.13;const H=1500;for(const[x,y,k]of[[-120,0,1.2],[150,760,1]]){const Y=v.top-420+mod(y+v.myD*PX+v.time*.012,H);c.drawImage(s.c,x+((v.time*.006)%40),Y,s.w*k,s.h*k)}c.globalAlpha=1}},
 // 画面全体の光と、ブースト中の集中線
 screen(c,v){const s=SP.light,n=Rc.race.course;if(n===2){c.fillStyle='rgba(255,128,48,.08)';c.fillRect(0,0,390,844)}if(n===3){c.fillStyle='#FFFFFF';const m=v.myD*PX;for(let i=0;i<60;i++){const k=.35+(i%7)*.11,x=mod(i*67.3+Math.sin(v.time*.0007+i)*22+v.time*.012*k,400)-5,y=mod(i*113.7+v.time*.05*k+m*k*.5,860)-8;c.globalAlpha=.45+k*.4;c.beginPath();c.arc(x,y,1+k*2,0,7);c.fill()}c.globalAlpha=1}if(s)c.drawImage(s.c,0,0,390,844);const a=Rc.view[Rc.you].fl;if(a>.02){c.strokeStyle='#fff';c.lineCap='round';const z=v.time*.0012;for(let i=0;i<22;i++){const g=i*.2856+.1,q=mod(i*.37+z*(1+i%3*.4),1),r1=300+q*230,X=Math.cos(g),Y=Math.sin(g);c.globalAlpha=a*.34*(1-Math.abs(q-.5)*1.6);c.lineWidth=1.5+i%3;c.beginPath();c.moveTo(195+X*r1*.72,470+Y*r1);c.lineTo(195+X*(r1+60)*.72,470+Y*(r1+60));c.stroke()}c.globalAlpha=1}},
 // ブーストに火が入った瞬間のゆれ
 shake(){const t=performance.now()-(Rc.lastB||-9e9);if(t>260)return[0,0];const a=3.2*(1-t/260);return[Math.sin(t*.09)*a,Math.cos(t*.11)*a]}}})();
