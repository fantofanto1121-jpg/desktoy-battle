/* 開発者モード。サーバーが管理者と認めた会員だけが、設定の見出しを続けて7回押すと開ける。
   管理者でなくなったときや、前に開いたままの端末では、自動で閉じる。手元のファイルを直に開いたときだけは、確かめずに開ける。
   変えるのはこの端末の保存データだけ。会員のサーバーの記録には入らない。オンラインの対戦とランキングには手を出さない。 */
const Dev=(()=>{const K='mr_dev',B='mr_dev_bak';let s={};try{s=JSON.parse(localStorage.getItem(K))||{}}catch{}
 const keep=()=>{try{localStorage.setItem(K,JSON.stringify(s))}catch{}};
 const bak=()=>{try{return JSON.parse(localStorage.getItem(B))}catch{return null}};
 return{s,keep,bak,get ok(){return location.protocol==='file:'||Adm.on},get on(){return!!s.on&&this.ok},
  open(){s.on=1;try{localStorage.setItem(B,JSON.stringify({t:Date.now(),d:Keep.seal('mr_player',P)}))}catch{}keep()},
  load(d){const o=typeof d==='string'?Keep.open('mr_player',d)||Keep.legacy(d):d;if(!o){toast('控えを読めませんでした');return}save.off=true;Keep.write('mr_player',o);location.reload()},
  local:()=>!!Net.room||G0.last==='ta'}})();

function drawDev(){let y=8,b='';
 const H=(t,n)=>{b+=T(22,y+14,t,15,WH,'start',{D:1})+(n?T(370,y+13,n,10.5,NL,'end',{w:800}):'');y+=26};
 const box=rows=>{b+=panel(16,y,358,50*rows.length,18);rows.forEach(([lb,sub,f],i)=>{const cy=y+25+50*i;b+=T(32,cy+(sub?-1:5),lb,13.5)+(sub?T(32,cy+14,sub,10.5,NL,'start',{w:800}):'')+f(cy);if(i<rows.length-1)b+=R(32,y+50*(i+1),326,1,0,WH,'opacity=".08"')});y+=50*rows.length+18};
 const bt=(...l)=>cy=>{let x=362,o='';for(const[a,t,k]of l.slice().reverse()){const w=Math.max(54,tw(t,12.5)+22);x-=w;o+=sbtn('dev:'+a,x,cy-16,w,30,t,k||'teal',12.5);x-=8}return o};
 const tg=k=>cy=>toggle(304,cy-16,Dev.s[k],'dev:tg:'+k);
 H('持ちもの');box([['コイン',fmt(P.coins),bt(['coin:0','0にする','navy'],['coin:10000','+10,000'])],['ジェム',fmt(P.gems),bt(['gem:0','0にする','navy'],['gem:1000','+1,000'])],['レベル','Lv.'+P.level,bt(['lv:-1','-1','navy'],['lv:1','+1'],['lv:10','+10'])],['ランク',`${rankName(P.rp)}  ${P.rp}`,bt(['rp:-200','-200','navy'],['rp:200','+200'])]]);
 H('集めるもの');box([['車、演出、台',`${P.cars.filter(i=>!CARS[i].hid).length+P.flames.length+P.rings.length} / ${CARS.filter(c=>!c.hid).length+FLAMES.length+RINGS.length}`,bt(['all','すべて出す'])],['隠しカーのムービー','見るだけで、手には入りません',bt(['mv:0','1'],['mv:1','2'],['mv:2','3'])],['隠しカー',P.cars.some(i=>CARS[i].hid)?'持っています。試走の「ボディ」で選べます':'出すと、試走やレースで試せます',bt(['hid','3台出す'])],['パーツ図鑑',`${colN()} / ${COLM}`,bt(['col','すべて埋める'])],['無料ボックスとミッション','受け取る前に戻します',bt(['day','やり直す'])]]);
 H('レース','コンピューターが相手です');const cx=43*(Math.ceil(Logic.COURSES.length/3)-4);b+=panel(16,y,358,242+cx,18);Logic.COURSES.forEach((c,i)=>{const x=28+112.5*(i%3),cy=y+13+43*(i/3|0);b+=sbtn('dev:race:'+i,x,cy,108,36,c.name,'primary',12)});y+=cx;
 b+=R(32,y+190,326,1,0,WH,'opacity=".08"')+T(32,y+214,'自動運転',13.5)+T(32,y+229,'パーツ選びも自動。オンラインでは動きません',10.5,NL,'start',{w:800})+tg('auto')(y+215);y+=260;
 H('表示');box([['動きの速さを出す','画面の上に fps を表示',tg('fps')]]);
 const er=Crash.list();if(er.length){H('不具合の記録','この端末だけに残ります');box(er.slice(0,6).map(e=>{const d=new Date(e.t);return[`${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')} ${e.k}`,esc(e.m.slice(0,44)),()=>'']}))}
 const k=Dev.bak(),d=k&&new Date(k.t);H('データ');box([['開発者モードを開く前',d?`${d.getMonth()+1}月${d.getDate()}日 ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')} のデータ`:'控えがありません',bt([k?'back':'none','元に戻す','primary'])],['はじめから','名前、ID、フレンド、設定は残ります',bt(['reset','最初に戻す','navy'])],['開発者モード',Acct.me?'会員の記録は、開く前の形に戻ります':'変えたデータはそのまま残ります',bt(['off','閉じる','navy'])]]);
 page('dev','開発者モード','tab:4',-1,104,y,b)}
DRAW.dev=drawDev;

const devAsk=(t,s,a,ok)=>modal(316,200,T(195,364,t,18,WH,'middle',{D:1})+T(195,392,s,12,NL,'middle',{w:800})+btn('close',44,424,145,52,'やめる','navy')+btn('dev:'+a,201,424,145,52,ok,'primary'));
function devAct(a){if(!Dev.ok)return;const[k,v]=a.split(':'),n=+v,done=t=>{save();drawDev();toast(t)};switch(k){
 case'tap':{const t=Date.now();devAct.n=t-(devAct.t||0)<1500?devAct.n+1:1;devAct.t=t;if(Dev.s.on)break;if(devAct.n>=7){devAct.n=0;Dev.open();drawSettings();drawDev();show('dev',1);toast('開発者モードを開きました')}else if(devAct.n>=4)toast(`あと${7-devAct.n}回で開発者モード`);break}
 case'open':drawDev();show('dev',1);break;
 case'coin':P.coins=n?P.coins+n:0;done('コインを変えました');break;
 case'gem':P.gems=n?P.gems+n:0;done('ジェムを変えました');break;
 case'lv':P.level=Math.max(0,Math.min(999,P.level+n));P.exp=0;done('Lv.'+P.level+' にしました');break;
 case'rp':P.rp=Math.max(0,P.rp+n);P.rank=rankOf(P.rp).id;done(rankName(P.rp)+' にしました');break;
 case'mv':Gacha.l=[{k:'cars',i:CARS.findIndex(c=>c.hid)+n,q:3,coin:0,demo:1}];Gacha.k=0;Gacha.open();break;
 case'all':P.cars=[...new Set([...P.cars,...CARS.map((_,i)=>i).filter(i=>!CARS[i].hid)])];P.flames=FLAMES.map((_,i)=>i);P.rings=RINGS.map((_,i)=>i);done('車、演出、台をすべて出しました');break;
 case'hid':P.cars=[...new Set([...P.cars,...CARS.map((_,i)=>i).filter(i=>CARS[i].hid)])];done('隠しカーを3台出しました');break;
 case'col':for(const p of Logic.PARTS)P.col[p.id]=15;bodyCol(P.col);done('パーツ図鑑をすべて埋めました');break;
 case'day':P.box='';P.md=P.mw=null;done('今日の分をやり直せます');break;
 case'race':G0.last='dev';devAct.c=n;invitePick.on=false;Net.drop&&Net.drop();Net.local({mode:'match',botJoin:200,course:n});break;
 case'tg':{Dev.s[v]=Dev.s[v]?0:1;Dev.keep();const g=$(`[data-act="dev:tg:${v}"]`);$('.tgOn',g).style.opacity=Dev.s[v]?1:0;$('.knob',g).style.transform=`translateX(${Dev.s[v]?26:0}px)`;break}
 case'back':devAsk('元のデータに戻しますか?','開いたあとに変えた分は消えます','backGo','戻す');break;
 case'backGo':{const b=Dev.bak();if(b)Dev.load(b.d);break}
 case'reset':devAsk('最初に戻しますか?','コイン、車、記録が、はじめの状態になります','resetGo','戻す');break;
 case'resetGo':{const o={};for(const q of['id','uid','name','avatar','pic','picOn','friends','settings'])o[q]=P[q];Dev.load(o);break}
 case'off':Dev.s.on=Dev.s.auto=Dev.s.fps=0;Dev.keep();drawSettings();show('settings',-1);toast('開発者モードを閉じました');devLeft()}}
// 会員は、開発者モードで変えた分をサーバーの記録に戻す
function devLeft(){if(Acct.me)Acct.look(myLook()).then(()=>Acct.reload())}   // 名前とアイコンは、開発者モードの間に変えたものを残す
{const a0=act;act=a=>{if(a.startsWith('dev:'))devAct(a.slice(4));else if(a==='again'&&G0.last==='dev'){const c=devAct.c;goHome();setTimeout(()=>devAct('race:'+c),300)}else a0(a)};
 const d0=drawSettings;drawSettings=()=>{d0();$('#settings svg').insertAdjacentHTML('beforeend',mv(Lf(`<g data-act="dev:tap">${R(62,50,76,44,0,'#000','opacity="0"')}</g>`),66,50,CX+12,4)+(Dev.on?mv(Rt(sbtn('dev:open',258,60,116,32,'開発者モード','navy',12.5)),258,60,CX+90,14):''));};
 // 自動運転で走ったタイムは、自己ベストに残さない
 const f0=taFinish;taFinish=()=>{if(Rc.devAuto)setTimeout(()=>{if(cur==='race'){goHome('ta');toast('自動運転の記録は残りません')}},600);else f0()}}

// 管理者と確かめられるまでは、開いたままの印があっても何も動かない。ちがうと分かったら閉じて、会員はサーバーの記録に戻す
function devGate(){if(!Dev.s.on||Dev.ok||!Acct.ready)return;if(Acct.me&&!Adm.no){Adm.check();return}
 Dev.s.on=Dev.s.auto=Dev.s.fps=0;Dev.keep();if(cur==='dev'){drawSettings();show('settings',-1)}else if(cur==='settings')drawSettings();devLeft()}
setInterval(devGate,1000);

/* 自動運転と自動のパーツ選び。1人用のレースと試走でだけ動く */
setInterval(()=>{if(Dev.on&&G0.last==='dev'&&Net.room&&Net.room.phase==='draft')for(const q of Net.room.seats)if(q.bot&&q.botAt>Date.now()+500)q.botAt=Date.now()+500;   // 相手を待たずに進める
 if(!Dev.on||!Dev.s.auto||!Dev.local())return;
 if(cur==='draft'){if(G0.room&&G0.room.phase==='draft'&&!D.sent&&!D.busy&&D.hand&&D.hand.length){if(!D.sel)selectCard(D.hand[0].uid);else decide()}return}
 if(cur!=='race'||!Rc||Rc.shown||Rc.race.tick<1)return;const r=Rc.race,k=myCar();if(!k||k.fin!==null)return;Rc.devAuto=1;
 const m={...k,e:{...k.e},skill:.9},q=Object.create(r);let f=0;q.fire=()=>{f=1};r.drive.call(q,m,r.tick-r.tick%12+((12-Rc.you*2)%6+6)%6,Logic.curv(m.dist,r.course));k.tx=m.tx;steer(m.st);if(f)boost()},60);

/* fps */
{const e=document.createElement('div');e.id='devFps';e.style.cssText="position:absolute;left:160px;width:70px;top:22px;padding:3px 0;text-align:center;font:800 12px 'M PLUS Rounded 1c',sans-serif;color:#fff;background:rgba(10,15,36,.72);border-radius:9px;pointer-events:none;z-index:4000;display:none";$('#app').append(e);
 let n=0,t=performance.now();(function k(){n++;const q=performance.now();if(q-t>=500){const on=Dev.on&&Dev.s.fps;e.style.display=on?'block':'none';if(on)e.textContent=Math.round(n*1000/(q-t))+' fps';n=0;t=q}requestAnimationFrame(k)})()}
