/* 開発者モード。設定の見出しを続けて7回押すと開く。
   変えるのは自分の庭だけ。会員のサーバーの記録には入らない。友だちとルームを開いている間と、ほかの人の庭では使えない。 */
const Dev=(()=>{const K='nn_dev',B='nn_dev_bak';let s={};try{s=JSON.parse(localStorage.getItem(K))||{}}catch{}
 const keep=()=>{try{localStorage.setItem(K,JSON.stringify(s))}catch{}};
 const bak=()=>{try{return JSON.parse(localStorage.getItem(B))}catch{return null}};
 return{s,keep,bak,
  open(){s.on=1;saveNow();try{localStorage.setItem(B,JSON.stringify({t:Date.now(),d:Keep.raw('nn_save')}))}catch{}keep()},
  load(d){Net.stop();clearTimeout(saveT);const o=typeof d==='string'?Keep.open('nn_save',d)||Keep.legacy(d):d;if(!o){toast('控えを読めませんでした');Net.local();return}saveNow.off=true;Keep.write('nn_save',o);location.reload()}}})();
const devDayNow=()=>{window.devDay=Dev.s.on&&Dev.s.day||''};devDayNow();

function drawDev(){let y=8,b='';const g=ownG(),DK=['','day','eve','night'];
 const H=(t,n)=>{b+=T(22,y+14,t,15)+(n?T(370,y+13,n,10.5,MUTE,'end',{w:800}):'');y+=26};
 const box=rows=>{b+=panel(16,y,358,50*rows.length,18);rows.forEach(([lb,sub,f],i)=>{const cy=y+25+50*i;b+=T(32,cy+(sub?-1:5),lb,13.5)+(sub?T(32,cy+14,sub,10.5,MUTE,'start',{w:800}):'')+f(cy);if(i<rows.length-1)b+=R(32,y+50*(i+1),326,1,0,LINE)});y+=50*rows.length+18};
 const bt=(...l)=>cy=>{let x=362,o='';for(const[a,t,k]of l.slice().reverse()){const w=Math.max(54,tw(t,12.5)+24);x-=w;o+=btn(a==='none'?a:'dev:'+a,x,cy-16,w,30,t,k||'green',12.5);x-=8}return o};
 H('持ちもの');box([['にぼし',P.niboshi.toLocaleString('en-US'),bt(['nib:0','0にする','cream'],['nib:1000','+1,000'])],['金のにぼし',P.gold.toLocaleString('en-US'),bt(['gold:0','0にする','cream'],['gold:50','+50'])],['庭のレベル','Lv.'+g.level,bt(['lv:-1','-1','cream'],['lv:1','+1'],['lv:5','+5'])],['お店のもの','持っていない物が1つずつ入ります',bt(['items','すべて出す'])]]);
 H('ねこを呼ぶ','押すと、条件に関係なく来ます');const n=Logic.CATS.length,h=62*Math.ceil(n/6)+62;b+=panel(16,y,358,h,18);
 Logic.CATS.forEach((c,i)=>{const cx=52+57.2*(i%6),cy=y+34+62*(i/6|0);b+=`<g class="round" data-act="dev:call:${c.id}">`+R(cx-27,cy-28,54,60,0,WH,'opacity="0"')+avatar(c.breed,cx-22,cy-24,.44)+T(cx,cy+31,c.name,9.5,MUTE,'middle',{w:800,e:sq(c.name,9.5,52)})+'</g>'});
 b+=btn('dev:skip',32,y+h-50,158,36,'12時間すすめる','green',13.5)+btn('dev:home',200,y+h-50,158,36,'みんな帰す','cream',13.5);y+=h+18;
 H('集めるもの');box([['ずかん',`会ったねこ ${Logic.CATS.filter(c=>visitsOf(c.id)).length} / ${n}`,bt(['met','全員に会う'])],['ハートとたからもの',`たからもの ${treCount()} / ${n}`,bt(['heart','いっぱいにする'])],['ごほうびとおねがい','今日の分を、受け取る前に戻します',bt(['day','やり直す'])]]);
 H('表示');box([['時間帯','庭とホームの見た目だけが変わります',cy=>seg(362,cy-15,['自動','昼','夕','夜'],Math.max(0,DK.indexOf(Dev.s.day||'')),'dev:time')],['動きの速さを出す','画面の上に fps を表示',cy=>toggle(304,cy-16,Dev.s.fps,'dev:fps')]]);
 const k=Dev.bak(),d=k&&new Date(k.t);H('データ');box([['開発者モードを開く前',d?`${d.getMonth()+1}月${d.getDate()}日 ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')} のデータ`:'控えがありません',bt([k?'back':'none','元に戻す'])],['はじめから','名前、ID、友だち、設定は残ります',bt(['reset','最初に戻す','cream'])],['開発者モード',Acct.me?'会員の記録は、開く前の形に戻ります':'変えたデータはそのまま残ります',bt(['off','閉じる','cream'])]]);
 page('dev','開発者モード','tab:4',-1,104,y,b)}
DRAW.dev=drawDev;

const devAsk=(t,s,a,ok)=>modal('dev',316,200,T(195,364,t,18,INK,'middle')+T(195,392,s,12,MUTE,'middle',{w:800})+btn('close',44,430,145,50,'やめる','cream',17)+btn('dev:'+a,201,430,145,50,ok,'green',17));
// 自分の庭を書きかえて、画面に反映する
function devG(f,t){const r=Net.room;if(!r||Net.guest){toast('ルームを閉じてから使ってください');return}const me=r.owner(),now=Date.now();f(r,me,now);r.state(me,now);setTimeout(()=>{saveNow();if(cur==='dev')drawDev();badge()},30);if(t)toast(t)}
function devAct(a){const[k,v]=a.split(':'),n=+v;switch(k){
 case'tap':{const t=Date.now();devAct.n=t-(devAct.t||0)<1500?devAct.n+1:1;devAct.t=t;if(Dev.s.on)break;if(devAct.n>=7){devAct.n=0;if(!Net.room||Net.guest){toast('ルームを閉じてから開いてください');break}Dev.open();drawSettings();drawDev();show('dev');toast('開発者モードを開きました')}else if(devAct.n>=4)toast(`あと${7-devAct.n}回で開発者モード`);break}
 case'open':drawDev();show('dev');break;
 case'nib':devG((r,m)=>{m.wallet.niboshi=n?m.wallet.niboshi+n:0},'にぼしを変えました');break;
 case'gold':devG((r,m)=>{m.wallet.gold=n?m.wallet.gold+n:0},'金のにぼしを変えました');break;
 case'lv':devG(r=>{r.g.level=Math.max(1,Math.min(99,r.g.level+n));r.g.exp=0;toast('Lv.'+r.g.level+' にしました')});break;
 case'items':devG((r,m)=>{for(const i of Logic.ITEMS)if(!m.wallet.inventory[i.id])m.wallet.inventory[i.id]=1},'お店の物をすべて出しました');break;
 case'call':{const c=Logic.CB[v],r=Net.room;if(r&&!Net.guest&&r.g.visitors.some(x=>x.catId===v)){toast(catName(c)+'は、もう庭にいます');break}devG((r,m,now)=>r.arrive(c,now),catName(c)+'を呼びました');break}
 case'home':devG((r,m,now)=>{for(const x of[...r.g.visitors])r.goAway(x,now)},'みんな帰りました');break;
 case'skip':devG((r,m,now)=>{const g=r.g,H=12*3600e3;for(const x of g.visitors){x.at-=H;x.arr-=H;x.leaveAt-=H}for(const p of g.placed)p.placedAt-=H;for(const x of g.gifts)x.at-=H;g.simAt=now-H;g.nextRoll=g.simAt+60000;r.sim(now)},'12時間すすめました');break;
 case'met':devG((r,m,now)=>{for(const c of Logic.CATS){r.g.visits[c.id]=r.g.visits[c.id]||1;r.g.met[c.id]=r.g.met[c.id]||now}},'全員に会いました');break;
 case'heart':devG((r,m,now)=>{for(const c of Logic.CATS){r.g.visits[c.id]=Math.max(40,r.g.visits[c.id]||0);r.g.met[c.id]=r.g.met[c.id]||now}},'ハートをいっぱいにしました');break;
 case'day':P.box='';P.day={};saveNow();badge();drawDev();toast('今日の分をやり直せます');break;
 case'time':Dev.s.day=['','day','eve','night'][n];Dev.keep();devDayNow();daylight();drawDev();break;
 case'fps':Dev.s.fps=Dev.s.fps?0:1;Dev.keep();drawDev();break;
 case'back':devAsk('元のデータに戻しますか?','開いたあとに変えた分は消えます','backGo','戻す');break;
 case'backGo':{const b=Dev.bak();if(b&&b.d)Dev.load(b.d);break}
 case'reset':devAsk('最初に戻しますか?','庭、ねこ、持ちものが、はじめの状態になります','resetGo','戻す');break;
 case'resetGo':{const o={};for(const q of['id','uid','pid','name','avatarBreed','friends','settings'])o[q]=P[q];Dev.load(o);break}
 case'off':Dev.s.on=Dev.s.fps=0;Dev.s.day='';Dev.keep();devDayNow();daylight();drawSettings();show('settings');toast('開発者モードを閉じました');if(Acct.me)Acct.reload()}}
{const a0=act;act=a=>{if(a.startsWith('dev:'))devAct(a.slice(4));else a0(a)};
 const d0=drawSettings;drawSettings=()=>{d0();$('#settings svg').insertAdjacentHTML('beforeend',mv(`<g data-act="dev:tap">${R(124,48,142,50,0,WH,'opacity="0"')}</g>`,124,48,CX+4,2)+(Dev.s.on?mv(Rt(btn('dev:open',282,56,92,32,'開発者','cream',12.5)),282,56,CX+150,14):''))}}

/* fps */
{const e=document.createElement('div');e.id='devFps';e.style.cssText="position:absolute;left:160px;width:70px;top:22px;padding:3px 0;text-align:center;font:800 12px 'M PLUS Rounded 1c',sans-serif;color:#fff;background:rgba(59,46,28,.72);border-radius:9px;pointer-events:none;z-index:4000;display:none";$('#app').append(e);
 let n=0,t=performance.now();(function k(){n++;const q=performance.now();if(q-t>=500){const on=Dev.s.on&&Dev.s.fps;e.style.display=on?'block':'none';if(on)e.textContent=Math.round(n*1000/(q-t))+' fps';n=0;t=q}requestAnimationFrame(k)})()}
