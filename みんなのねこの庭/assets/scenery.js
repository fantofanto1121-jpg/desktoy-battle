'use strict';
/* 庭とホームの景色。花、木もれ日、水のつや、ちょう、花びら、太陽と月。
   動かない物は地面の絵に足し、動く物は小さな部品に分けて軽くしている */
const Nature=(()=>{
const bloom=(x,y,s,c,m='#FFE08A')=>G(x,y,s,L('M0 0 q2 8 0 16','#4E8A45',2.4)+D('M0 11 q7 -6 9 1 q-6 4 -9 -1 z',LEAF,st('#3F7F3A',1))+[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-4.6" rx="3.1" ry="4.4" transform="rotate(${a})" fill="${c}" ${st(INK,1.1)}/>`).join('')+C(0,0,2.5,m,st(INK,1)));
const bush=(x,y,s,c)=>G(x,y,s,E(0,9,25,6,INK,'opacity=".16"')+[[-13,0,11],[13,1,11],[0,-6,14]].map(([a,b,r])=>C(a,b,r,'url(#hd1)',st(INK,2))).join('')+R(-22,2,44,8,4,'#5E9A4E')+[[-14,-3],[-4,-11],[7,-6],[15,0],[1,2]].map(([a,b],i)=>C(a,b,3.1,c[i%c.length],st(INK,1.1))+C(a,b,1,'#FFE08A')).join(''));
const clover=(x,y)=>`<g opacity=".75">`+[[0,0],[7,3],[-6,4],[3,8]].map(([a,b])=>[0,120,240].map(r=>`<circle cx="${x+a}" cy="${y+b-2}" r="2" transform="rotate(${r} ${x+a} ${y+b})" fill="#6FA95A"/>`).join('')).join('')+'</g>';
const FL=['#FFFFFF','#FFB8C8','#FFD76A','#C9B8F2'];
// 庭の地面
function ground(){const s=$('#ground svg');let b='';
 for(const[x,y,a,c]of[[70,250,64,34],[210,232,46,24],[130,380,52,26],[330,470,58,30],[70,500,40,22],[240,560,66,30]])b+=E(x,y,a,c,'#FFF9D2',`opacity=".26" transform="rotate(-18 ${x} ${y})" filter="url(#b6)"`);
 for(let i=0;i<14;i++){const x=-10+30*i;b+=L(`M${x-12} 146 q5 -9 13 -10`,'#CFECB4',2.4,'opacity=".75"')+(i%3===1?C(x+8,154,3.6,FL[i%4],st(INK,1.2))+C(x+8,154,1.2,'#FFE08A')+C(x-7,158,3,FL[(i+1)%4],st(INK,1.1)):'')}
 for(let i=0;i<11;i++){const x=-10+36*i;b+=L(`M${x-14} 120 q6 -11 16 -12`,'#B9DE9C',2.2,'opacity=".6"')}
 for(const[x,y,k]of[[22,210,0],[150,222,1],[8,330,2],[118,300,3],[200,396,1],[356,392,0],[20,470,3],[112,470,0],[300,560,2],[352,612,1],[214,620,3],[150,600,2]])b+=bloom(x,y,.62,FL[k])+bloom(x+11,y+6,.48,FL[(k+1)%4]);
 for(const[x,y]of[[60,300],[190,270],[240,400],[96,430],[330,520],[40,630],[270,620],[170,350]])b+=clover(x,y);
 for(const[x,y]of[[128,262],[222,352],[60,566],[348,560]])b+=E(x+1,y+3,7,3,INK,'opacity=".16"')+D(`M${x-7} ${y+2} q0 -8 7 -8 q8 0 7 7 q-1 3 -7 3 q-7 0 -7 -2 z`,'url(#stn)',st(INK,1.5));
 b+=bush(372,246,.8,['#FFB8C8','#FF9AA8'])+bush(196,340,.62,['#FFFFFF','#FFD76A'])+bush(388,372,.72,['#C9B8F2','#FFFFFF']);
 // 池のつやと、ふちのかげ
 b+=`<clipPath id="pdC">${E(290,300,74.5,36.5,WH)}</clipPath><g clip-path="url(#pdC)">${E(290,282,84,34,'none','stroke="#2F6F8A" stroke-width="16" opacity=".25"')}${E(268,322,44,10,WH,'opacity=".2"')}${D('M226 300 q18 -22 48 -25 q-26 10 -34 30 z',WH,'opacity=".28"')}</g>`;
 for(const[x,h]of[[362,30],[368,38],[375,27]])b+=L(`M${x} 334 q-2 -${h/2} 1 -${h}`,'#5E9A4E',2.8)+R(x-1.8,334-h-9,5.6,13,2.8,'#A8703F',st(INK,1.3));
 s.insertAdjacentHTML('beforeend',b);
 $('#pond').insertAdjacentHTML('beforeend',G(248,312,.72,D('M0 0 L14 -3 A15 8 0 1 1 13 4 Z','#8CC474',st(INK,1.8)))+`<g class="glint">${D('M330 306 l2 -5 2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 z',WH,'opacity=".9"')}</g><g class="glint g2">${D('M268 288 l1.6 -4 1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 z',WH,'opacity=".9"')}</g>`)}
// ちょう: 羽だけを動かし、行き先は少しずつ変える
function butterfly(host,c,box,z){const d=document.createElement('div');d.className='ab thru fly';d.style.zIndex=z;const w=`<path d="M0 0 C4 -13 17 -14 15 -4 C14 2 6 3 0 1 C7 3 12 9 7 12 C3 14 0 7 0 2 Z" fill="${c}" ${st(INK,1.5)}/><circle cx="10" cy="-5" r="2" fill="#fff" opacity=".8"/>`;
 d.innerHTML=`<svg width="40" height="34" viewBox="-20 -17 40 34" style="left:-20px;top:-17px"><g class="wing">${w}</g><g transform="scale(-1 1)"><g class="wing">${w}</g></g><path d="M0 -6 V7 M0 -6 q-2 -5 -5 -6 M0 -6 q2 -5 5 -6" fill="none" ${st(INK,2)}/></svg>`;host.append(d);
 let x=rnd(box[0],box[1]),y=rnd(box[2],box[3]);const step=()=>{if(!d.isConnected)return;const on=host.classList.contains('on')&&!document.hidden&&!host.classList.contains('night');d.style.visibility=host.classList.contains('night')?'hidden':'';if(!on){setTimeout(step,1500);return}
  const nx=Math.max(box[0],Math.min(box[1],x+rnd(-90,90))),ny=Math.max(box[2],Math.min(box[3],y+rnd(-70,70))),mx=(x+nx)/2+rnd(-30,30),my=Math.min(y,ny)-rnd(8,34),r=nx>x?14:-14;
  d.animate([{transform:`translate(${x}px,${y}px) rotate(${r}deg)`},{transform:`translate(${mx}px,${my}px) rotate(${r*.4}deg)`},{transform:`translate(${nx}px,${ny}px) rotate(0)`}],{duration:rnd(2200,3600),easing:'ease-in-out',fill:'forwards'}).onfinish=()=>setTimeout(step,Math.random()<.35?rnd(1200,2800):0);x=nx;y=ny};step()}
// 風にのる花びら
function drift(host,n,y0,y1,z){const b=document.createElement('div');b.className='petf thru';b.style.zIndex=z;b.style.top=y0+'px';b.style.height=y1-y0+'px';let s='';for(let i=0;i<n;i++){const t=rnd(9,15);s+=`<i style="left:${rnd(0,400)|0}px;background:${['#FFC9D4','#FFE3EA','#FFB8C8'][i%3]};width:${7+i%3*2}px;height:${6+i%3*2}px;--x:${-rnd(60,170)|0}px;--h:${y1-y0+20}px;animation-duration:${t.toFixed(1)}s;animation-delay:${(-rnd(0,15)).toFixed(1)}s"></i>`}b.innerHTML=s;host.append(b)}
// 風でゆれる草花
function sway(host,x,y,s,c,z){const d=document.createElement('div');d.className='ab thru swy';d.style.cssText=`transform:translate(${x}px,${y}px);z-index:${z}`;d.innerHTML=`<svg width="40" height="40" viewBox="-20 -36 40 40" style="animation-delay:${-rnd(0,3).toFixed(2)}s">${L('M-8 2 q-3 -12 -8 -17 M-3 2 q0 -15 -2 -22 M4 2 q1 -13 4 -19 M9 2 q4 -9 9 -12','#5E9A4E',2.8)}${bloom(-2,-22,s,c)}${bloom(8,-18,s*.8,c)}</svg>`;host.append(d)}
function garden(){ground();const h=$('#garden');butterfly(h,'#FFD76A',[30,330,190,560],1150);butterfly(h,'#F7B7AE',[40,350,220,600],1150);drift(h,9,96,652,1140);}
function home(){const h=$('#home'),[sky,,front]=$('#home .lay').children;
 let rays='';for(let i=0;i<10;i++){const a=i*Math.PI/5;rays+=`<path d="M${(40+46*Math.cos(a)).toFixed(1)} ${(176+46*Math.sin(a)).toFixed(1)} L${(40+58*Math.cos(a)).toFixed(1)} ${(176+58*Math.sin(a)).toFixed(1)}" ${st('#FFE29A',5)}/>`}
 sky.insertAdjacentHTML('beforeend',`<g class="dayO">${C(40,176,80,'#FFF3C4','opacity=".5" filter="url(#b20)"')}<g class="sunr">${rays}</g>${C(40,176,33,'#FFE9A8',st('#F2C25B',2.5))}${E(30,166,10,7,WH,'opacity=".55" transform="rotate(-30 30 166)"')}</g><g class="nightO">${R(0,0,390,330,0,'url(#nsky)')}${[...Array(26)].map((_,i)=>C((i*83+17)%390,(i*47+30)%220+6,1+i%3*.5,'#FFF6D6',`opacity="${.5+i%4*.14}"`)).join('')}${C(330,168,60,'#FFF6C8','opacity=".28" filter="url(#b20)"')}${C(330,168,26,'#FFF6D6',st('#E8D79A',2))}${C(322,160,5,'#EFE2B0')}${C(338,174,7,'#EFE2B0')}${C(326,180,3,'#EFE2B0')}</g>`
  +D('M0 290 L46 228 L84 262 L140 196 L196 262 L236 232 L300 286 L390 240 V330 H0 Z','#B9D9D2','opacity=".75"')+D('M140 196 L122 217 L133 213 L141 221 L150 211 L160 219 Z',WH,'opacity=".85"'));
 // かきねの朝顔と、芝生の花
 let b='';const vine='M6 300 q18 -14 34 0 t34 -2 t34 4 t34 -4 t30 2';b+=L(vine,'#4E8A45',3);for(const[x,y,c]of[[16,294,'#8FA7F0'],[44,302,'#F7B7D4'],[76,292,'#B9A2F0'],[108,304,'#8FA7F0'],[140,294,'#F7B7D4']])b+=D(`M${x+6} ${y+6} q12 -7 14 5 q-9 7 -14 -5 z`,LEAF,st('#3F7F3A',1.3))+C(x,y,7.5,c,st(INK,1.6))+[0,72,144,216,288].map(a=>`<path d="M${x} ${y} L${(x+6*Math.cos(a/57.3)).toFixed(1)} ${(y+6*Math.sin(a/57.3)).toFixed(1)}" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`).join('')+C(x,y,2,'#FFF3C4');
 for(const[x,y,k]of[[112,408,0],[176,380,1],[262,376,2],[284,428,3],[232,458,0],[352,436,1],[146,438,2],[96,366,3]])b+=bloom(x,y,.7,FL[k])+bloom(x+12,y+5,.54,FL[(k+1)%4]);
 b+=`<g opacity=".4">${E(200,400,90,16,'#FFF9D2','filter="url(#b6)"')}</g>`;front.insertAdjacentHTML('beforeend',b);
 const ui=$('#hBub');const wrap=document.createElement('div');wrap.className='full thru';ui.before(wrap);wrap.classList.add('natH');
 drift(wrap,8,110,590,0);const host=h;butterfly(host,'#FFD76A',[40,350,250,440],0)}
return{garden,home}})();
