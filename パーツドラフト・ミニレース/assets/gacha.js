'use strict';
/* ガレージくじ。ジェムで引くと、シャッターが上がって、ブーストの演出かホームの台が出てくる。
   隠しカーのときだけは、シャッターのかわりに movie.js のムービーを見せる。
   当たりの決め方と確率は screens.js の GA と gaRoll(サーバーの guard.js も同じ物を使う) */
const gaNow=()=>P.ga||(P.ga={s:crypto.getRandomValues(new Uint32Array(1))[0],n:0,p:0,o:0,h:0});
const GAK={cars:CARS,flames:FLAMES,rings:RINGS},gaN=x=>GAK[x.k][x.i].n+(x.k==='rings'?'の台':''),gaT=x=>x.k==='cars'?'隠しカー':x.k==='rings'?'ホームの台':'ブーストの演出';
const gaS=x=>x.demo?'見本のムービーです。車はまだ手に入っていません':x.k==='cars'?'隠しカーです。ガレージ、試走、レースのドラフトに入りました':gaT(x)+'です。ショップで付けかえられます';
const GAL=['#D8DEE8','#7FB2F5','#F5C93A','#FF6A4D'];   // 出てくる品を照らす光の色(N, R, SR, SSR)
// シャッター。羽板を並べる。y は下のはし
const shutter=(x,y,w,h,k)=>{let s='';for(let i=0;i<h;i+=13)s+=R(x,y+i,w,13,0,`url(#gaS${k})`)+R(x,y+i+12,w,1,0,'#0A0B0D');return s+R(x,y+h-9,w,9,0,'#24282D')+R(x,y+h-9,w,1.5,0,'#8C939C')+R(x+w/2-26,y+h-7,52,4,2,'#0E1012')};
const gaDefs=(c,k)=>`<defs><radialGradient id="gaB${k}" cx=".5" cy=".52" r=".75"><stop offset="0" stop-color="#E4E7EA"/><stop offset=".55" stop-color="#AEB5BC"/><stop offset="1" stop-color="#6B737C"/></radialGradient><linearGradient id="gaS${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A929C"/><stop offset=".25" stop-color="#6B737D"/><stop offset=".8" stop-color="#474D55"/><stop offset="1" stop-color="#2C3136"/></linearGradient><linearGradient id="gaW${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14171A"/><stop offset=".62" stop-color="#2B3036"/><stop offset="1" stop-color="#1A1D21"/></linearGradient><radialGradient id="gaL${k}" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset=".35" stop-color="${c}" stop-opacity=".42"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><linearGradient id="gaF${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".42"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>`;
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
  for(let i=0;i<k;i++){const x=gaRoll(c),own=P[x.k];c=x.g;let coin=0;if(own.includes(x.i)){coin=GA.dup[RARS[x.q]];P.coins+=coin}else{own.push(x.i);fresh.push(x)}this.l.push({k:x.k,i:x.i,q:x.q,coin})}
  P.ga=c;save();if(fresh.length)sendProfile();closeModal();this.k=0;this.open()},
 // 1つずつ見せる。うしろの絵、炎の見本(canvas)、シャッターと文字の順に重ねる
 open(){const x=this.l[this.k];if(!this.k)Movie.pre(this.l);if(x.k==='cars'&&!this.no){this.movie(x);return}this.no=0;const nm=gaN(x),rr=RARS[x.q],n=this.l.length,cy=VH/2-22,y0=cy-105,col=GAL[x.q],t=x.q===3?1950:1050;let e=$('#gaV');if(!e){e=document.createElement('div');e.id='gaV';$('#modal').after(e)}
  clearTimeout(this.to);e.className='q'+x.q;e.style.setProperty('--t',t+'ms');
  e.innerHTML=`<svg class="full" viewBox="0 0 390 ${VH}">`+gaDefs(col,'v')+R(-800,-90,1990,VH+180,0,'url(#gaWv)')+[...Array(9)].map((_,i)=>R(-800,y0-70+i*42,1990,1,0,'#000','opacity=".28"')).join('')
   +R(-800,cy+105,1990,VH,0,'#15181B')+R(-800,cy+105,1990,1.5,0,'#4A5058')
   +`<clipPath id="gaC">${R(5,y0,380,210,0,WH)}</clipPath><g clip-path="url(#gaC)">`+R(5,y0,380,210,0,'#0C0E10')+R(5,y0,380,150,0,'#1B1F23')+[...Array(7)].map((_,i)=>R(5+i*63,y0,1.5,150,0,'#000','opacity=".4"')).join('')+R(5,y0,380,210,0,'url(#gaLv)')+R(5,cy+45,380,60,0,'#101316','opacity=".72"')+R(5,cy+45,380,60,0,'url(#gaFv)')
   +(x.k==='rings'?E(195,cy+58,150,20,'#000','opacity=".7" filter="url(#b10)"')+stageArt(195,cy+8,146,0,x.i):x.k==='cars'?carArt(x.i,35,cy-78,1):'')+'</g></svg><canvas class="gaF"></canvas>'
   +`<svg class="full" viewBox="0 0 390 ${VH}"><g clip-path="url(#gaC)">`+`<g class="dk">${R(5,y0,380,210,0,'#000')}</g><g class="sh">${shutter(5,y0-2,380,212,'v')}</g></g>`
   +R(-5,y0-12,400,12,0,'#33383E')+R(-5,y0-12,400,1.5,0,'#767E88')+R(-5,y0,10,210,0,'#2A2F34')+R(385,y0,10,210,0,'#2A2F34')
   +[-1,0,1].map(i=>R(181+i*40,y0-29,28,11,2,'#0B0D0F',st('#4A5058',1))+`<g class="lp" style="animation-delay:${(i+1)*130}ms">${R(184+i*40,y0-26,22,5,1,col)}${E(195+i*40,y0-23,26,9,col,'opacity=".35" filter="url(#b10)"')}</g>`).join('')
   +`<g class="tx">`+rarChip(195-tw(nm,20)/2-tw(rr,11)/2-22,cy+118,rr)+T(195+tw(rr,11)/2+6,cy+136,nm,20,WH,'middle',{D:1})+(x.coin?T(195,cy+158,`持っている${gaT(x)}なので、${fmt(x.coin)} コインになりました`,12,YE,'middle'):T(195,cy+158,gaS(x),12,'#FFFFFF','middle'))+'</g>'
   +(n>1?T(RX-10,24,`${this.k+1} / ${n}`,13,WH,'end'):'')+(n>1?`<g data-act="gaAll">`+R(RX-96,VH-48,96,44,0,'#000','opacity="0"')+T(RX-10,VH-20,'まとめて見る ›',13,YE,'end')+'</g>':'')
   +`<g data-act="gaNext">`+R(-800,-90,1990,VH+30,0,'#000','opacity="0"')+'</g>'+'</svg>';
  // 「まとめて見る」は、全体を押す所より手前に置く
  if(x.k==='flames')flameShow($('.gaF',e),x.i,5,y0,380,210);
  const s=e.lastElementChild,a=$('[data-act="gaAll"]',e);if(a)s.append(a);
  this.ready=0;Snd.play('count');this.to=setTimeout(()=>this.lit(),t)},
 lit(){if(this.ready)return;this.ready=1;clearTimeout(this.to);const x=this.l[this.k];Snd.play(x.q===3?'goal':x.q===2?'perfect':'land');vib(x.q>1?[30,40,60]:15);if(x.q>1&&!x.coin)confetti(x.q===3?70:36,VH/2)},
 // 隠しカー。ムービーがはじけたら、名前を下に出す
 movie(x){const nm=gaN(x),n=this.l.length;let e=$('#gaV');if(!e){e=document.createElement('div');e.id='gaV';$('#modal').after(e)}clearTimeout(this.to);this.ready=0;e.className='';
  const all=n>1?T(RX-10,24,`${this.k+1} / ${n}`,13,WH,'end')+`<g data-act="gaAll">`+R(RX-96,VH-48,96,44,0,'#000','opacity="0"')+T(RX-10,VH-20,'まとめて見る ›',13,YE,'end')+'</g>':'';
  e.innerHTML=`<svg class="full" viewBox="0 0 390 ${VH}"><g class="mvB">${R(-800,-90,1990,VH+180,0,'#000')}</g>`+R(-800,-ST,1990,ST+26,0,'#000')+R(-800,VH-26,1990,60,0,'#000')+`<g data-act="gaNext">`+R(-800,-90,1990,VH+180,0,'#000','opacity="0"')+'</g><g class="nm"></g></svg>';
  Movie.play(x.i,ok=>{if(!$('#gaV')||this.l[this.k]!==x)return;if(!ok){this.no=1;this.open();return}this.ready=1;Snd.play('goal');vib([30,40,60]);const Y=VH-92,g=$('#gaV .nm');
   g.innerHTML=`<g class="mvT"><linearGradient id="mvG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".82"/></linearGradient><g style="pointer-events:none">${R(-800,Y-34,1990,130,0,'url(#mvG)')}`+rarChip(195-tw(nm,24)/2-tw('SSR',11)/2-24,Y+5,'SSR')+T(195+tw('SSR',11)/2+6,Y+26,nm,24,WH,'middle',{D:1})+T(195,Y+48,x.coin?`持っている隠しカーなので、${fmt(x.coin)} コインになりました`:gaS(x),12.5,x.coin?YE:'#FFFFFF','middle')+'</g></g>'+all})},
 next(){if(Movie.on&&!this.ready){Movie.skip();return}Movie.stop();if(!this.ready){$('#gaV').classList.add('done');this.lit();return}if(++this.k<this.l.length)this.open();else if(this.l.length>1)this.all();else this.close()},
 all(){Movie.stop();clearTimeout(this.to);{const j=this.l.findIndex((x,i)=>i>this.k&&x.k==='cars');if(j>0){this.k=j;this.open();return}}   // まだ見ていない隠しカーは、とばさずに見せる
  $('#gaV')?.remove();const l=this.l,co=l.reduce((a,x)=>a+x.coin,0);
  modal(40,372,T(195,78,'出てきたもの',19,WH,'middle',{D:1})+l.map((x,j)=>{const nm=gaN(x),rr=RARS[x.q],w=116,X=-114+124*(j%5),Y=96+112*(j/5|0);return R(X,Y,w,104,0,`url(#ra-${rr})`)+R(X+2.5,Y+2.5,w-5,99,0,`url(#rb-${rr})`)+(x.k==='rings'?stageArt(X+w/2,Y+48,47,0,x.i):x.k==='cars'?carArt(x.i,X+6,Y+25,.325):'')+rarChip(X+6,Y+7,rr)+(x.coin?'':R(X+w-38,Y+7,31,15,0,YE)+T(X+w-22.5,Y+18.5,'NEW',10,'#111315','middle'))+T(X+w/2,Y+89,nm,11,WH,'middle',{e:sq(nm,11,w-12)})+(x.coin?T(X+w/2,Y+100,'+'+fmt(x.coin),10,YE,'middle'):'')}).join('')+(co?T(195,338,`持っていた物の分は、合わせて ${fmt(co)} コインになりました`,12,YE,'middle'):'')+btn('gaEnd',95,350,200,48,'とじる','primary',18),true,660);
  l.forEach((x,j)=>{if(x.k==='flames')demo($('#mp'),x.i,-114+124*(j%5)+38,96+112*(j/5|0)+5,40,70,1)});
  if(l.some(x=>x.q>1&&!x.coin))confetti();Snd.play('perfect')},
 close(){Movie.stop();clearTimeout(this.to);$('#gaV')?.remove();closeModal();refresh()}};
// 炎の見本。暗いガレージで、車のうしろから炎を出す。炎の光が床を照らす
function flameShow(e,i,x,y,w,h){e.width=w*DPR;e.height=h*DPR;e.style.cssText=`position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;pointer-events:none`;
 demos.add({e,i,w,h,on:1,last:0,draw(o,t){const c=e.getContext('2d'),S=Fx.ST[i],car=pic(P.car<5?'back'+P.car:'b_'+CARS[P.car].k),g=S.c[1].map(v=>v*255|0),f=.86+.09*Math.sin(t*.031)+.05*Math.sin(t*.053);c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,w,h);if(!car)return;const z=148,X=w/2,Y=h*.40;
  c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.ellipse(X,Y+z*.40,z*.52,z*.10,0,0,7);c.fill();
  c.save();c.globalCompositeOperation='lighter';for(const[a,b,r,q]of[[X,Y+z*.62,190,.42],[X,Y+z*.40,90,.34]]){const G=c.createRadialGradient(0,0,0,0,0,r);G.addColorStop(0,`rgba(${g},${q*f*Math.min(1,S.k*1.2)})`);G.addColorStop(1,`rgba(${g},0)`);c.save();c.translate(a,b);c.scale(1,.42);c.fillStyle=G;c.fillRect(-r,-r,r*2,r*2);c.restore()}c.restore();
  c.drawImage(car,X-z/2,Y-z/2+Math.sin(t*.05)*.4,z,z);c.save();c.translate(X,Y+z*.35);c.scale(z/64,z/64*.72);FlameFx(c,i,.94+.05*Math.sin(t*.01),t);c.restore()}})}
function lackModal(){modal(266,300,T(195,316,'ジェムが足りません',19,WH,'middle',{D:1})+at('通貨/ジェム',162,336,1)+para(195,424,'無料ボックス、レベルアップ、試走のメダル、ミッションなどで集まります。',12.5,290,NL,20,'middle')+btn('close',44,494,145,50,'とじる','navy',16)+btn('shop:gem',201,494,145,50,'集めかた','primary',16)+closeX(266))}
// ショップの入口
function gaBanner(y){const g=gaNow();return`<g class="round" data-act="gacha">`+gaDefs('#F5C93A','s')+`<clipPath id="gaB">${R(16,y,358,112,0,WH)}</clipPath><g clip-path="url(#gaB)">`+R(16,y,358,112,0,'#15181B')+R(150,y,224,112,0,'url(#gaLs)')+stageArt(262,y+70,84,0,15)+'<filter id="gaKB"><feColorMatrix type="matrix" values="0 0 0 0 .012  0 0 0 0 .013  0 0 0 0 .016  0 0 0 1 0"/></filter>'+E(262,y+44,96,34,'#FFF3CF','opacity=".6" filter="url(#b10)"')+`<g filter="url(#gaKB)">${carArt(29,182,y+12,.5)}</g>`+shutter(150,y-84,224,112,'s')+'</g>'+RR(16.5,y+.5,357,111,4,'none','stroke="url(#pe)"')+T(32,y+38,'ガレージくじ',18,WH,'start',{D:1})+T(32,y+60,'演出、台、隠しカー',12,NL,'start',{w:800})+T(32,y+92,`SSRまで あと${GA.pity-g.p}回以内`,12,YE)+L(`M356 ${y+92} L362 ${y+98} L356 ${y+104}`,WH,3)+'</g>'}
function drawGacha(){const w2=duo(1),g=gaNow(),sr=10-g.n%10,D1=[];let y=8,b=gaDefs('#F5C93A','g')+'<filter id="gaK"><feColorMatrix type="matrix" values="0 0 0 0 .012  0 0 0 0 .013  0 0 0 0 .016  0 0 0 1 0"/></filter>';   // gaK: 引くまでは影だけ

 b+=`<clipPath id="gaP">${R(16,y,358,170,0,WH)}</clipPath><g clip-path="url(#gaP)">`+R(16,y,358,170,0,'#1B1F23')+R(16,y,358,170,0,'url(#gaLg)')+R(16,y+128,358,42,0,'#101316','opacity=".7"')+[[14,84,72,64],[11,306,72,64],[15,195,96,96]].map(([i,x,dy,s])=>stageArt(x,y+dy,s,0,i)).join('')+E(195,y+62,118,44,'#FFF3CF','opacity=".62" filter="url(#b10)"')+`<g filter="url(#gaK)">${carArt(29,95,y+24,.62)}</g>`+shutter(16,y-138,358,170,'g')+'</g>'
  +T(195,y+160,`あと${GA.pity-g.p}回以内に、SSRが必ず出ます`,13,WH,'middle',{s:DK,sw:4});y+=184;
 b+=btn('ga:1',16,y,172,56,'1回引く','navy',18,`ジェム ${GA.gem}`)+btn('ga:10',202,y,172,56,'10回引く','primary',18,`ジェム ${GA.ten}`);y+=72;
 const yL=y,bL=b;if(w2){y=8;b=''}
 b+=panel(16,y,358,112,0)+T(32,y+26,'1回ごとに出る確率',14,WH,'start',{D:1})+T(358,y+26,'SR以上の保証は あと'+sr+'回',11.5,YE,'end')+RARS.map((r,i)=>rarChip(32+84*i,y+40,r)+T(32+84*i,y+80,Math.round(GA.rate[i]*100)+'%',17,WH,'start',{D:1})).join('')+T(32,y+101,'10回ごとに1回はSR以上。保証も入れた平均は N 44%、R 31%、SR 20%、SSR 4%',9.6,NL,'start',{w:800,e:sq('10回ごとに1回はSR以上。保証も入れた平均は N 44%、R 31%、SR 20%、SSR 4%',9.6,326)});y+=126;
 b+=panel(16,y,358,66,0)+T(32,y+26,'持っている物が出たとき',13)+T(32,y+50,RARS.map(r=>r+' '+fmt(GA.dup[r])).join('   ')+' コイン',12.5,YE);y+=84;if(w2){b=bL+G(D2,0,1,b);y=Math.max(y,yL)+6}
 const EN=w2?D2:0,cn=w2?8:4;
 for(let q=3;q>=0;q--){const l=gaPool(q);b+=rarChip(16,y,RARS[q])+T(58,y+13,`${l.filter(c=>P[c.k].includes(c.i)).length} / ${l.length} 個`,12,NL)+T(374+EN,y+13,`1個につき ${(GA.rate[q]*100/l.length).toFixed(2)}%(保証なしのとき)`,11,NL,'end',{w:800});y+=24;l.forEach((c,j)=>{const x=16+(w2?92.4:91)*(j%cn),Y=y+112*(j/cn|0),own=P[c.k].includes(c.i),nm=c.k==='cars'&&!own?'？？？':gaN(c);b+=R(x,Y,85,106,0,`url(#rb-${RARS[q]})`)+(c.k==='rings'?stageArt(x+42.5,Y+48,38,0,c.i):c.k==='cars'?own?carArt(c.i,x+2.5,Y+34,.25):R(x+3,Y+3,79,81,0,'url(#gaBg)')+`<g filter="url(#gaK)">${carArt(c.i,x+2.5,Y+30,.25)}</g>`:'')+T(x+42.5,Y+99,nm,11,WH,'middle',{e:sq(nm,11,79)})+(own?R(x+53,Y+4,29,14,0,'#0B0D0F','opacity=".85"')+T(x+67.5,Y+15,'所持',10.5,YE,'middle'):'');if(c.k==='flames')D1.push([c.i,x+5,Y+5,own?48:75,80])});y+=112*Math.ceil(l.length/cn)+12}
 b+=T(195+EN/2,y+8,'ジェムは遊んで集めるもので、現金では買えません',11,NL,'middle',{w:800});page('gacha','ガレージくじ','tab:1',-1,104,y+30,b,money(),undefined,'',390+EN);for(const d of D1)demo($('#gacha .zin'),...d)}
DRAW.gacha=drawGacha;
