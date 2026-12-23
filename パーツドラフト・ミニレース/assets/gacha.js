'use strict';
/* ガレージくじ。ジェムで引くと、シャッターが上がって車が出てくる。
   当たりの決め方と確率は screens.js の GA と gaRoll(サーバーの guard.js も同じ物を使う) */
const gaNow=()=>P.ga||(P.ga={s:crypto.getRandomValues(new Uint32Array(1))[0],n:0,p:0});
const GAL=['#D8DEE8','#7FB2F5','#F5C93A','#FF6A4D'];   // 出てくる車を照らす光の色(N, R, SR, SSR)
// シャッター。羽板を並べる。y は下のはし
const shutter=(x,y,w,h,k)=>{let s='';for(let i=0;i<h;i+=13)s+=R(x,y+i,w,13,0,`url(#gaS${k})`)+R(x,y+i+12,w,1,0,'#0A0B0D');return s+R(x,y+h-9,w,9,0,'#24282D')+R(x,y+h-9,w,1.5,0,'#8C939C')+R(x+w/2-26,y+h-7,52,4,2,'#0E1012')};
const gaDefs=(c,k)=>`<defs><linearGradient id="gaS${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A929C"/><stop offset=".25" stop-color="#6B737D"/><stop offset=".8" stop-color="#474D55"/><stop offset="1" stop-color="#2C3136"/></linearGradient><linearGradient id="gaW${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14171A"/><stop offset=".62" stop-color="#2B3036"/><stop offset="1" stop-color="#1A1D21"/></linearGradient><radialGradient id="gaL${k}" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset=".35" stop-color="${c}" stop-opacity=".42"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><linearGradient id="gaF${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".42"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>`;
document.head.insertAdjacentHTML('beforeend',`<style>#gaV{position:absolute;inset:0;z-index:25;cursor:pointer}#gaV svg{overflow:visible}
#gaV .sh{animation:gaUp 900ms 620ms cubic-bezier(.5,0,.2,1) both}#gaV.q3 .sh{animation:gaUp3 1900ms 620ms cubic-bezier(.5,0,.2,1) both}
@keyframes gaUp{0%{transform:none}12%{transform:translateY(-7px)}20%{transform:translateY(-5px)}100%{transform:translateY(-222px)}}
@keyframes gaUp3{0%{transform:none}9%{transform:translateY(-26px)}13%{transform:translateY(-21px)}42%{transform:translateY(-24px)}46%{transform:translateY(-19px)}52%{transform:translateY(-24px)}100%{transform:translateY(-222px)}}
#gaV .lp{animation:gaB 200ms steps(2) 3 both}@keyframes gaB{0%{opacity:.15}100%{opacity:1}}
#gaV .dk{animation:gaD 520ms var(--t) ease-out both}@keyframes gaD{from{opacity:.93}to{opacity:0}}
#gaV .cr{animation:gaC 700ms var(--t) cubic-bezier(.2,.8,.2,1) both}@keyframes gaC{from{transform:translateX(26px)}to{transform:none}}
#gaV .tx{animation:gaT 320ms calc(var(--t) + 260ms) ease-out both}@keyframes gaT{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
#gaV.done *{animation-duration:1ms!important;animation-delay:0ms!important}</style>`);
const Gacha={l:[],k:0,ready:0,
 draw(k){const g=gaNow(),cost=gaCost(k);if(P.gems<cost){lackModal();return}P.gems-=cost;this.l=[];let c=P.ga;const fresh=[];
  for(let i=0;i<k;i++){const x=gaRoll(c);c=x.g;const dup=P.cars.includes(x.i);let coin=0;if(dup){coin=GA.dup[RARS[x.q]];P.coins+=coin}else{P.cars.push(x.i);fresh.push(x.i)}this.l.push({i:x.i,q:x.q,coin})}
  P.ga=c;save();if(fresh.length)sendProfile();closeModal();this.k=0;this.open()},
 // 1台ずつ見せる
 open(){const x=this.l[this.k],c=CARS[x.i],n=this.l.length,cy=VH/2-22,y0=cy-105,col=GAL[x.q],t=x.q===3?1950:1050;let e=$('#gaV');if(!e){e=document.createElement('div');e.id='gaV';$('#modal').after(e)}
  clearTimeout(this.to);e.className='q'+x.q;e.style.setProperty('--t',t+'ms');
  e.innerHTML=`<svg class="full" viewBox="0 0 390 ${VH}">`+gaDefs(col,'v')+R(-800,-90,1990,VH+180,0,'url(#gaWv)')+[...Array(9)].map((_,i)=>R(-800,y0-70+i*42,1990,1,0,'#000','opacity=".28"')).join('')
   +R(-800,cy+105,1990,VH,0,'#15181B')+R(-800,cy+105,1990,1.5,0,'#4A5058')
   +`<clipPath id="gaC">${R(5,y0,380,210,0,WH)}</clipPath><g clip-path="url(#gaC)">`+R(5,y0,380,210,0,'#0C0E10')+R(5,y0,380,150,0,'#1B1F23')+[...Array(7)].map((_,i)=>R(5+i*63,y0,1.5,150,0,'#000','opacity=".4"')).join('')+R(5,y0,380,210,0,'url(#gaLv)')+R(5,cy+45,380,60,0,'#101316','opacity=".72"')+R(5,cy+45,380,60,0,'url(#gaFv)')
   +`<g class="cr">`+E(195,cy+74,146,13,'#000','opacity=".62" filter="url(#b10)"')+carArt(x.i,30,cy-74,1.03)+`<g class="dk">${carArt(x.i,30,cy-74,1.03).replace('<g ','<g style="filter:brightness(0)" ')}</g></g><g class="sh">${shutter(5,y0-2,380,212,'v')}</g></g>`
   +R(-5,y0-12,400,12,0,'#33383E')+R(-5,y0-12,400,1.5,0,'#767E88')+R(-5,y0,10,210,0,'#2A2F34')+R(385,y0,10,210,0,'#2A2F34')
   +[-1,0,1].map(i=>R(181+i*40,y0-29,28,11,2,'#0B0D0F',st('#4A5058',1))+`<g class="lp" style="animation-delay:${(i+1)*130}ms">${R(184+i*40,y0-26,22,5,1,col)}${E(195+i*40,y0-23,26,9,col,'opacity=".35" filter="url(#b10)"')}</g>`).join('')
   +`<g class="tx">`+rarChip(195-tw(c.n,20)/2-tw(c.r,11)/2-22,cy+118,c.r)+T(195+tw(c.r,11)/2+6,cy+136,c.n,20,WH,'middle',{D:1})+(x.coin?T(195,cy+158,`持っている車なので、${fmt(x.coin)} コインになりました`,12,YE,'middle'):T(195,cy+158,'ガレージに加わりました',12,'#FFFFFF','middle'))+'</g>'
   +(n>1?T(RX-10,24,`${this.k+1} / ${n}`,13,WH,'end'):'')+(n>1?`<g data-act="gaAll">`+R(RX-96,VH-48,96,44,0,'#000','opacity="0"')+T(RX-10,VH-20,'まとめて見る ›',13,YE,'end')+'</g>':'')
   +`<g data-act="gaNext">`+R(-800,-90,1990,VH+30,0,'#000','opacity="0"')+'</g>'+'</svg>';
  // 「まとめて見る」は、全体を押す所より手前に置く
  const s=$('svg',e),a=$('[data-act="gaAll"]',e);if(a)s.append(a);
  this.ready=0;Snd.play('count');this.to=setTimeout(()=>this.lit(),t)},
 lit(){if(this.ready)return;this.ready=1;clearTimeout(this.to);const x=this.l[this.k];Snd.play(x.q===3?'goal':x.q===2?'perfect':'land');vib(x.q>1?[30,40,60]:15);if(x.q>1&&!x.coin)confetti(x.q===3?70:36,VH/2)},
 next(){if(!this.ready){$('#gaV').classList.add('done');this.lit();return}if(++this.k<this.l.length)this.open();else if(this.l.length>1)this.all();else this.close()},
 all(){clearTimeout(this.to);$('#gaV')?.remove();const l=this.l,co=l.reduce((a,x)=>a+x.coin,0);
  modal(40,372,T(195,78,'出てきた車',19,WH,'middle',{D:1})+l.map((x,j)=>{const c=CARS[x.i],w=116,X=-114+124*(j%5),Y=96+112*(j/5|0);return R(X,Y,w,104,0,`url(#ra-${c.r})`)+R(X+2.5,Y+2.5,w-5,99,0,`url(#rb-${c.r})`)+carArt(x.i,X+6,Y+22,.325)+rarChip(X+6,Y+7,c.r)+(x.coin?'':R(X+w-38,Y+7,31,15,0,YE)+T(X+w-22.5,Y+18.5,'NEW',10,'#111315','middle'))+T(X+w/2,Y+88,c.n,11,WH,'middle',{e:sq(c.n,11,w-12)})+(x.coin?T(X+w/2,Y+100,'+'+fmt(x.coin),10,YE,'middle'):'')}).join('')+(co?T(195,338,`持っていた車の分は、合わせて ${fmt(co)} コインになりました`,12,YE,'middle'):'')+btn('gaEnd',95,350,200,48,'とじる','primary',18),true,660);
  if(l.some(x=>x.q>1&&!x.coin))confetti();Snd.play('perfect')},
 close(){clearTimeout(this.to);$('#gaV')?.remove();closeModal();refresh()}};
function lackModal(){modal(266,300,T(195,316,'ジェムが足りません',19,WH,'middle',{D:1})+at('通貨/ジェム',162,336,1)+para(195,424,'無料ボックス、レベルアップ、試走のメダル、ミッションなどで集まります。',12.5,290,NL,20,'middle')+btn('close',44,494,145,50,'とじる','navy',16)+btn('shop:gem',201,494,145,50,'集めかた','primary',16)+closeX(266))}
// ショップの入口
function gaBanner(y){const g=gaNow();return`<g class="round" data-act="gacha">`+gaDefs('#F5C93A','s')+`<clipPath id="gaB">${R(16,y,358,112,0,WH)}</clipPath><g clip-path="url(#gaB)">`+R(16,y,358,112,0,'#15181B')+R(150,y,224,112,0,'url(#gaLs)')+carArt(4,168,y+10,.62)+shutter(150,y-84,224,112,'s')+'</g>'+R(16,y,3,112,0,YE)+T(32,y+38,'ガレージくじ',18,WH,'start',{D:1})+T(32,y+60,'ジェムで車が当たる',12,NL,'start',{w:800})+T(32,y+92,`SSRまで あと${GA.pity-g.p}回以内`,12,YE)+L(`M356 ${y+92} L362 ${y+98} L356 ${y+104}`,WH,3)+'</g>'}
function drawGacha(){const g=gaNow(),sr=10-g.n%10;let y=8,b=gaDefs('#F5C93A','g');
 b+=`<clipPath id="gaP">${R(16,y,358,170,0,WH)}</clipPath><g clip-path="url(#gaP)">`+R(16,y,358,170,0,'#1B1F23')+R(16,y,358,170,0,'url(#gaLg)')+R(16,y+128,358,42,0,'#101316','opacity=".7"')+[[15,26,34,.5],[25,206,34,.5],[16,96,42,.62]].map(([i,x,dy,s])=>carArt(CARS[i]?i:4,x,y+dy,s)).join('')+shutter(16,y-138,358,170,'g')+'</g>'
  +T(195,y+160,`あと${GA.pity-g.p}回以内に、SSRが必ず出ます`,13,WH,'middle',{s:DK,sw:4});y+=184;
 b+=btn('ga:1',16,y,172,56,'1回引く','navy',18,`ジェム ${GA.gem}`)+btn('ga:10',202,y,172,56,'10回引く','primary',18,`ジェム ${GA.ten}`);y+=72;
 b+=panel(16,y,358,112,0)+T(32,y+26,'1回ごとに出る確率',14,WH,'start',{D:1})+T(358,y+26,'SR以上の保証は あと'+sr+'回',11.5,YE,'end')+RARS.map((r,i)=>rarChip(32+84*i,y+40,r)+T(32+84*i,y+80,Math.round(GA.rate[i]*100)+'%',17,WH,'start',{D:1})).join('')+T(32,y+101,'10回ごとに1回はSR以上。保証も入れた平均は N 44%、R 31%、SR 20%、SSR 4%',9.6,NL,'start',{w:800,e:sq('10回ごとに1回はSR以上。保証も入れた平均は N 44%、R 31%、SR 20%、SSR 4%',9.6,326)});y+=126;
 b+=panel(16,y,358,66,0)+T(32,y+26,'持っている車が出たとき',13)+T(32,y+50,RARS.map(r=>r+' '+fmt(GA.dup[r])).join('   ')+' コイン',12.5,YE);y+=84;
 for(let q=3;q>=0;q--){const l=gaPool(q);b+=rarChip(16,y,RARS[q])+T(58,y+13,`${l.filter(i=>P.cars.includes(i)).length} / ${l.length} 台`,12,NL)+T(374,y+13,`1台につき ${(GA.rate[q]*100/l.length).toFixed(2)}%(保証なしのとき)`,11,NL,'end',{w:800});y+=24;l.forEach((i,j)=>{const x=16+91*(j%4),Y=y+76*(j/4|0),own=P.cars.includes(i);b+=R(x,Y,85,70,0,`url(#rb-${RARS[q]})`)+`<g opacity="${own?1:.55}">${carArt(i,x+4,Y+10,.24)}</g>`+T(x+42.5,Y+62,CARS[i].n,9.5,WH,'middle',{e:sq(CARS[i].n,9.5,78)})+(own?R(x+55,Y+4,26,13,0,'#0B0D0F','opacity=".8"')+T(x+68,Y+14,'所持',9,YE,'middle'):'')});y+=76*Math.ceil(l.length/4)+12}
 b+=T(195,y+8,'ジェムは遊んで集めるもので、現金では買えません',11,NL,'middle',{w:800});page('gacha','ガレージくじ','tab:1',-1,104,y+30,b,money())}
DRAW.gacha=drawGacha;
