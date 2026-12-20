'use strict';
/* あつめる要素: 新しい猫の紹介、たからもの、もくひょう、きょうのおねがい、ねこの呼び名。部品は index.html と screens.js のものを使う */
Object.assign(CAT_D,{
 sabi:['ひかえめな観察上手','まだら模様が落ち葉にとけこむ。気づくと、となりに座っている。'],kiji:['むかしながらの庭の主','土のにおいがする場所が好き。知らない音には、だれより先に耳が動く。'],cream:['いつも眠たいのんびり屋','声も歩き方もふわふわ。ベッドに乗ったら、夕方まで起きない。'],
 blue:['礼儀ただしい紳士','ざぶとんの真ん中にきちんと座る。なでると、小さくのどを鳴らす。'],siam:['おしゃべりな美人さん','顔と手足だけ色がこい。話しかけると、かならず返事をしてくれる。'],ushi:['食べるのが大好き','牛のようなもようが目印。まぐろ缶を開ける音で、どこからでも現れる。'],
 chashiro:['だれとでも友だちになる子','はじめての庭でも、すぐにおなかを見せる。箱はだれかと分けて入る。'],fold:['まんまる顔のいやし系','折れた耳がトレードマーク。ごはんの前で、じっと順番を待っている。'],bengal:['小さな冒険家','ヒョウのような毛なみ。高い所から高い所へ、ひと跳びで渡る。'],
 ame:['いたずら好きな元気者','銀色のしま模様。鈴ボールを追いかけて、庭を三周はする。'],chin:['わたあめのようなお姫さま','長い毛のお手入れは毎朝かかさない。静かな石灯籠のそばが定位置。'],rag:['だっこが好きな大きな子','力がぬけて、ぬいぐるみのようになる。こたつでは、しっぽだけ外に出す。'],
 maine:['やさしい森の王さま','ふさふさの大きな体で、縁台をひとりじめ。小さいねこには、すぐゆずる。'],aby:['足のはやい探検家','夕日のような色の毛。じゃらしの先を、一度も見失ったことがない。'],pastel:['花の好きな夢見る子','うすい三毛もよう。花だんのふちを、ぐるりと歩くのが日課。'],
 odd:['ふたつの色の目をもつ子','片方は空、もう片方は夕日の色。会えた日は、いいことがあると言われている。'],gold:['福をはこぶねこ','池にうつるすがたが、お日さまのように光る。かつおぶしには目がない。'],star:['夜だけ現れるふしぎなねこ','毛なみに星がまたたいている。灯籠の明かりを目じるしに、空からおりてくる。']});

/* ---------- たからもの: ハートが4つになるとくれる ---------- */
/*@rules*/const TRE_AT=20;/*@end*/const TRE={mike:['金の鈴','首輪に付けていた、いちばんの宝物。ふると、すんだ音がする。'],kuro:['夜色の羽根','塀の上でひろった羽根。光にあてると、青く光って見える。'],shiro:['白い椿','雪の日に、そっと置いていった花。ふしぎと枯れない。'],hachi:['大きなまつぼっくり','いちばん高い木の、てっぺんから落としてきたもの。'],chatora:['ふたごのどんぐり','食べようとして、あきらめたらしい。少し歯形がある。'],saba:['青い貝がら','耳にあてると、波の音がする。海まで行ってきたのかもしれない。'],
 sabi:['まっかなもみじ','自分の毛なみと、いちばん近い色を選んできた。'],kiji:['竹とんぼ','むかし、この庭で遊んだ子がくれたもの。今でもよく飛ぶ。'],cream:['みっつのビー玉','眠くなるまで、ころがして遊んでいた。'],blue:['青いボタン','どこかの上着から取れたもの。持ち主を、ずっと探している。'],siam:['青い石の指輪','「似合うでしょ」と言っているような顔で、置いていった。'],ushi:['牛乳びん','中身はもちろん、もう飲んだあと。'],
 chashiro:['食べかけのどら焼き','半分こしようと思って、とっておいてくれた。'],fold:['四つ葉のクローバー','はちに植えて、大事に運んできた。耳より葉っぱのほうが立派。'],bengal:['太陽のこはく','何万年も前の葉っぱが入っている。冒険のおみやげ。'],ame:['ブリキの車','ねじをまくと、カタカタ走る。追いかけるのも、乗るのも好き。'],chin:['さくら色の香水びん','ふたをあけると、春の庭のにおいがする。'],rag:['空色のリボン','ほどけても、ほどけても、むすんでほしいと持ってくる。'],
 maine:['木の実のリース','森の仲間が作ってくれたもの。玄関にぴったり。'],aby:['古いかぎ','どの扉のかぎなのか、まだだれも知らない。'],pastel:['こんぺいとう','雨あがりの虹を、ひとつぶずつ集めたような色。'],odd:['二色の砂時計','上と下で砂の色がちがう。ながめていると、時間を忘れる。'],gold:['福の小判','そばに置くと、にぼしに困らないという言い伝えがある。'],star:['星のかけら','夜になると、ほんのり光る。流れ星の落とし物。']};
/*@rules*/
const visitsOf=id=>((ownG().visits||{})[id]||0),hasTre=id=>visitsOf(id)>=TRE_AT,treCount=()=>Logic.CATS.filter(c=>hasTre(c.id)).length;
/*@end*/
const treImg=(id,x,y,s,e='')=>IMG('tr_'+id,x-.2*s,y-.2*s,1.4*s,1.4*s,e);
const catName=c=>(P.nick&&P.nick[c.id])||c.name;
const RARE=['','めずらしい','まぼろし'],RCOL=['','#4E86B5','#C2892B'];

/* ---------- もくひょう ---------- */
{const o=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};P.nick=o(P.nick);P.goal=o(P.goal);P.cnt=o(P.cnt);P.day=o(P.day)}
/*@rules*/
const sumV=o=>Object.values(o||{}).reduce((a,n)=>a+n,0);
const GOALS=[
 ['met','会ったねこ','肉球',[8,16,24],()=>Logic.CATS.filter(c=>visitsOf(c.id)).length,'ひき'],
 ['heart','なかよしハートの合計','ほし',[15,50,120],()=>Logic.CATS.reduce((a,c)=>a+hearts(visitsOf(c.id)),0),'こ'],
 ['tre','もらったたからもの','ずかん',[3,10,24],treCount,'こ'],
 ['come','ねこが遊びに来た回数','庭',[100,500,2000],()=>sumV(ownG().visits),'回'],
 ['lv','庭のレベル','庭',[10,20,40],()=>ownG().level,'Lv'],
 ['furn','そろえた家具','家具',[6,9,11],()=>Logic.ITEMS.filter(i=>i.type==='furniture'&&((P.inventory[i.id]||0)||ownG().placed.some(p=>p.itemId===i.id))).length,'種類'],
 ['tile','庭にしいたタイル','庭',[10,30,60],()=>ownG().placed.filter(Logic.isTile).length,'まい'],
 ['pet','ねこをなでた回数','肉球',[30,150,500],()=>P.cnt.pet||0,'回'],
 ['gift','受け取ったおみやげ','ショップ',[20,100,400],()=>P.cnt.gift||0,'こ'],
 ['photo','撮った写真','カメラ',[5,20,50],()=>P.cnt.photo||0,'まい']];
const PRIZE=[[100,0],[250,2],[500,8]];
const DAILY=[['pet','ねこを5回なでる',5,'pet'],['photo','写真を1まい撮る',1,'photo'],['gift','おみやげを3こ受け取る',3,'gift'],['place','庭に物を2つ置く',2,'place'],['come','ねこが4回遊びに来る',4,'come'],['pet2','ねこを10回なでる',10,'pet']];
const DAY_PRIZE=[50,0];
/*@end*/
function dayNow(){const d=today();if(P.day.d!==d)P.day={d,c:{},got:[],v0:sumV(ownG().visits),all:0};if(!P.day.c)P.day.c={};if(!Array.isArray(P.day.got))P.day.got=[];return P.day}
function dayList(){let h=7;for(const c of today())h=(h*31+c.charCodeAt(0))>>>0;const l=DAILY.slice(),o=[];while(o.length<3){h=(h*1103515245+12345)>>>0;const x=l.splice((h>>>8)%l.length,1)[0];if(!o.some(q=>q[3]===x[3]))o.push(x)}return o}
const dayVal=k=>k==='come'?Math.max(0,sumV(ownG().visits)-(dayNow().v0||0)):dayNow().c[k]||0;
function tallyUp(k,n=1){P.cnt[k]=Math.min(1e6,(P.cnt[k]||0)+n);const d=dayNow();d.c[k]=(d.c[k]||0)+n;save();badge()}
const goalTier=g=>Math.max(0,Math.min(3,P.goal[g[0]]|0)),goalReady=g=>goalTier(g)<3&&g[4]()>=g[3][goalTier(g)];
const dayReady=x=>!dayNow().got.includes(x[0])&&dayVal(x[3])>=x[2],ready=()=>{if(!V.g&&!P.garden)return 0;return GOALS.filter(goalReady).length+dayList().filter(dayReady).length+(dayNow().got.length>=3&&!P.day.all?1:0)};
// 受け取れるものがあるときの赤い点
let bKey=-1;function badge(){const n=ready();if(n===bKey)return;bKey=n;if(cur==='home')homeUi();if(cur==='garden')drawDock()}
setInterval(()=>{if(V.g&&!document.hidden)badge()},4000);
const prizeS=(x,y,[n,g],z=13)=>{let s=fishS('niboshi',x,y-17,.24)+T(x+27,y,String(n),z),w=27+tw(String(n),z)+10;if(g)s+=fishS('gold',x+w,y-17,.24)+T(x+w+27,y,String(g),z);return s};
const canGet=()=>V.me&&V.me.owner;   // にぼしを受け取れるのは自分の庭にいるとき
function getPrize([n,g],name){Net.send({type:'prize',niboshi:n,gold:g});Snd.play('gift');gotModal(name,'にぼし '+n+(g?`  金のにぼし ${g}`:''),fishS(g?'gold':'niboshi',137,344,1.16),'これからも、ゆっくり楽しんでください')}
function claimGoal(id){const g=GOALS.find(x=>x[0]===id);if(!g||!goalReady(g))return;if(!canGet()){toast('自分の庭に戻ってから受け取れます');return}const t=goalTier(g);P.goal[id]=t+1;save();getPrize(PRIZE[t],g[1]);badge();drawBook()}
function claimDay(id){const d=dayNow();if(!canGet()){toast('自分の庭に戻ってから受け取れます');return}if(id==='all'){if(d.got.length<3||d.all)return;d.all=1;save();getPrize([100,2],'きょうのおねがい、ぜんぶ完了')}else{const x=dayList().find(q=>q[0]===id);if(!x||!dayReady(x))return;d.got.push(id);save();getPrize(DAY_PRIZE,x[1])}badge();drawBook()}
function goalTab(y){let b='';const d=dayNow(),L3=dayList();b+=T(22,y+12,'きょうのおねがい',15)+T(370,y+12,'あすの0時に変わります',11,MUTE,'end',{w:800});y+=22;const h=58*3+50;b+=SW(16,y+3,358,h,20)+R(16,y,358,h,20,PAPER);
 L3.forEach((x,i)=>{const cy=y+58*i,v=Math.min(x[2],dayVal(x[3])),got=d.got.includes(x[0]),ok=dayReady(x);b+=T(34,cy+26,x[1],14,got?MUTE:INK)+bar(34,cy+36,150,9,v/x[2])+T(194,cy+45,`${v} / ${x[2]}`,11,MUTE,'start',{w:800})+(got?T(356,cy+36,'受け取りました',11.5,MUTE,'end',{w:800}):ok?sbtn('dayGet:'+x[0],270,cy+14,88,32,'うけとる','green',13):prizeS(296,cy+37,DAY_PRIZE))+`<path d="M34 ${cy+58} H356" fill="none" stroke="${LINE}"/>`});
 {const cy=y+174,ok=d.got.length>=3&&!d.all;b+=T(34,cy+31,'3つとも終わらせる',13.5,d.all?MUTE:INK)+(d.all?T(356,cy+31,'受け取りました',11.5,MUTE,'end',{w:800}):ok?sbtn('dayGet:all',270,cy+9,88,32,'うけとる','green',13):prizeS(252,cy+31,[100,2]))}
 y+=h+28;b+=T(22,y+6,'庭のもくひょう',15)+T(370,y+6,`${GOALS.reduce((a,g)=>a+goalTier(g),0)} / ${GOALS.length*3}`,13,GRND,'end');y+=18;
 const l=GOALS.slice().sort((a,b)=>goalReady(b)-goalReady(a)||(goalTier(a)===3)-(goalTier(b)===3));
 let y1=0,b1='';for(const g of l){if(TB&&g===l[3]){y1=y;b1=b;b='';y=10}const t=goalTier(g),done=t===3,to=g[3][Math.min(2,t)],v=g[4](),ok=goalReady(g);b+=SW(16,y+3,358,76,18)+R(16,y,358,76,18,PAPER,ok?st('#6E9B57',2.5):'')+C(46,y+38,20,done?'#F3DFA8':CREAM)+icon(g[2],34.6,y+26.6,.475,done?'#A8751F':GRND)+T(78,y+27,g[1],14,INK,'start',{e:sq(g[1],14,166)})+[0,1,2].map(k=>C(258+13*k,y+22,4.5,k<t?'#D9A63A':GROOVE)).join('')+bar(78,y+37,170,10,done?1:v/to)+T(78,y+64,done?`${fmt(v)}${g[5]}、ぜんぶ達成`:`${fmt(Math.min(v,to))} / ${fmt(to)}${g[5]}`,11.5,MUTE,'start',{w:800})+(done?T(358,y+60,'達成',13,'#A8751F','end'):ok?sbtn('goalGet:'+g[0],270,y+36,90,32,'うけとる','green',13):prizeS(g[3]&&PRIZE[t][1]?258:300,y+62,PRIZE[t],12));y+=86}
 if(TB)return[b1+G(374,0,1,b),Math.max(y,y1)];return[b,y]}

/* ---------- たからもの ---------- */
function treTab(y){const n=treCount();const R1=WW-32,[n3,x3]=cols(122,114);let b=panel(16,y,R1,56)+treImg('mike',26,y+9,38)+T(72,y+25,'もらったたからもの',13)+T(R1,y+25,`${n} / ${Logic.CATS.length}`,15,GRND,'end')+bar(72,y+34,R1-72,11,n/Logic.CATS.length);y+=72;b+=T(22,y+8,'ハートが4つになったねこが、ひとつずつ持ってきてくれます',11.5,MUTE,'start',{w:800});y+=22;
 Logic.CATS.forEach((c,i)=>{const x=x3(i),cy=y+138*(i/n3|0),ok=hasTre(c.id),v=visitsOf(c.id);b+=`<g class="round" data-act="tre:${c.id}">`+SW(x,cy+4,114,128,18)+R(x,cy,114,128,18,ok?PAPER:'#F1ECE1',st(ok?OL:EDGE,ok?2.5:1.5))+(ok?R(x+7,cy+7,100,84,13,'#F8ECD0')+treImg(c.id,x+19,cy+11,76)+T(x+57,cy+111,TRE[c.id][0],11.5,INK,'middle',{e:sq(TRE[c.id][0],11.5,102)}):`<g opacity=".2" filter="url(#sil)">${treImg(c.id,x+19,cy+11,76)}</g>`+T(x+57,cy+111,v?`あと${TRE_AT-v}回`:'？',11.5,MUTE,'middle',{w:800}))+(v?avatar(c.breed,x+82,cy-7,.31):'')+'</g>'});return[b,y+138*Math.ceil(Logic.CATS.length/n3)+6]}
function treModal(id){const c=Logic.CB[id],v=visitsOf(id),y=212;if(!hasTre(id)){toast(v?`${catName(c)}があと${TRE_AT-v}回遊びに来ると、もらえます`:'まだ会っていないねこのたからものです');return}
 modal('tre',y,400,R(44,y+20,302,182,18,'#F8ECD0')+treImg(id,119,y+32,152)+T(195,y+234,TRE[id][0],20,INK,'middle')+para(195,y+260,TRE[id][1],12.5,280,INK,21,'middle')+avatar(c.breed,58,y+296,.36)+T(106,y+321,`${catName(c)}にもらいました`,13,MUTE,'start',{w:800})+btn('close',44,y+342,302,42,'とじる','green',16)+closeX(y))}

/* ---------- ねこの呼び名 ---------- */
function nickModal(id){const c=Logic.CB[id];let n=catName(c);modal('nick',270,250,T(195,308,'呼び名をつける',20,INK,'middle')+T(195,332,'8文字まで。空にすると、もとの名前に戻ります',11.5,MUTE,'middle',{w:800})+btn('cat:'+id,44,440,145,50,'やめる','cream',17)+btn('nickOk:'+id,201,440,145,50,'決定','green',18)+closeX(270));const i=document.createElement('input');i.id='nm';i.maxLength=8;i.value=n;i.style.top='362px';i.setAttribute('aria-label','呼び名');i.oninput=()=>nickModal.v=i.value;nickModal.v=n;$('#mp').append(i)}
function nickOk(id){const c=Logic.CB[id],n=String(nickModal.v||'').replace(/[<>&"\u0000-\u001f]/g,'').trim().slice(0,8);if(n&&n!==c.name)P.nick[id]=n;else delete P.nick[id];save();if(V.g){for(const[k,e]of els.cats)if(k===id){e.remove();els.cats.delete(k)}syncGarden()}drawBook();catModal(id)}

/* ---------- 来訪のお知らせ ---------- */
function catNews(id,n){const c=Logic.CB[id];preCat(id);if(!canGet())return S.notifyVisit&&toast(c.name+'が遊びに来ました');
 if(n===TRE_AT){toast(`${catName(c)}から「${TRE[id][0]}」をもらいました`);Snd.play('gift')}else if(n===1){toast(`はじめまして、${c.name}です`);Snd.play('gift')}else if(S.notifyVisit)toast(catName(c)+'が遊びに来ました');badge();if(cur==='book')drawBook()}
// 引き継ぎで使う、あつめた記録の確かめ
/*@rules*/
function cleanCollect(o){const n=(v,m)=>Number.isFinite(+v)?Math.max(0,Math.min(m,Math.round(+v))):0,r={nick:{},goal:{},cnt:{},day:{}},q=k=>o&&o[k]&&typeof o[k]==='object'?o[k]:{};for(const c of Logic.CATS){const v=q('nick')[c.id];if(typeof v==='string'){const s=v.replace(/[<>&"\u0000-\u001f]/g,'').trim().slice(0,8);if(s)r.nick[c.id]=s}}
 for(const g of GOALS){const v=n(q('goal')[g[0]],3);if(v)r.goal[g[0]]=v}for(const k of['pet','photo','gift','place']){const v=n(q('cnt')[k],1e6);if(v)r.cnt[k]=v}
 const d=q('day');if(/^\d{4}-\d{1,2}-\d{1,2}$/.test(d.d)){r.day={d:d.d,c:{},got:(Array.isArray(d.got)?d.got:[]).filter(x=>DAILY.some(y=>y[0]===x)).slice(0,3),v0:n(d.v0,1e7),all:d.all?1:0};for(const k of['pet','photo','gift','place'])r.day.c[k]=n(q('day').c&&d.c[k],1e5)}return r}
/*@end*/
{const m=/^[^<>&"]{1,8}$/;for(const k in P.nick)if(!CAT_D[k]||typeof P.nick[k]!=='string'||!m.test(P.nick[k]))delete P.nick[k]}
