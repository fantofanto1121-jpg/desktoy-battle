'use strict';
/* ガレージ、ショップ、ランキング、週末グランプリ、メール、フレンド、データ引き継ぎ、利用規約の画面。
   部品(R, C, T, btn など)と保存データ P は index.html のものを使う。 */

/* ---------- 中身のデータ ---------- */
/*@rules*/
const REAL_D={
 ae86:{base:1040,coin:9000,d:'白と黒の2トーン。持ち上がるライトと軽い体で、峠の下りを得意にした1980年代のクーペ。'},
 r34:{base:1180,coin:22000,d:'まるい4つのテールランプと大きな羽。4つのタイヤで路面をつかむ、日本を代表するスポーツカー。'},
 fd3s:{base:1170,coin:20000,d:'どこにも角のない、流れるような形。小さくて軽いロータリーエンジンを積んでいた。'},
 nsx:{base:1180,coin:22000,d:'運転席を前に置いた低い体と黒い屋根。横いっぱいに光るテールランプが目じるし。'},
 p911:{base:1200,gem:260,d:'まるいライトと、くじらの尾のような羽。エンジンをうしろに積むので、出だしがとても強い。'},
 f40:{base:1300,gem:480,d:'赤い体と、箱のような大きな羽。重さをけずり、速さだけを考えて作られた1台。'},
 countach:{base:1280,gem:440,d:'くさびをそのまま車にしたような形。地面に近い、線と面だけでできたスーパーカー。'},
 mustang:{base:1160,coin:18000,d:'長い鼻と白い2本線。大きなエンジンの音をひびかせて、まっすぐな道を走る。'},
 mini:{base:1010,coin:5000,d:'手のひらにのりそうな大きさに、4人が乗れる。すみに置いたタイヤで、くるくる曲がる。'},
 beetle:{base:1000,coin:4500,d:'かぶと虫そっくりの丸い体。世界じゅうで2千万台より多く作られた。'},
 jimny:{base:1050,coin:10000,d:'四角い体と大きなタイヤ。雪道も山道も、小さな体でぐいぐい登っていく。'},
 bus:{base:1010,coin:10000,d:'丸い顔と2色の体。荷物も友だちもたくさん乗せて、のんびり旅に出よう。'},
 s360:{base:950,coin:3000,d:'てんとう虫と呼ばれた小さな丸い車。家族みんなで乗れる車を、日本じゅうに広めた。'},
 fiat500:{base:960,coin:3500,d:'布の屋根をくるくる開けて走る、イタリアの小さな車。せまい石だたみの道が大の得意。'},
 carry:{base:940,coin:3000,d:'畑でも工事でも大かつやくの軽トラック。四角い荷台に、なんでも積んで走る。'},
 wagonr:{base:970,coin:3500,d:'背の高い箱のような形で、小さいのに中は広びろ。毎日の買いものから遠出まで、たよれる1台。'},
 prius:{base:1000,coin:5000,d:'エンジンとモーターの両方で走る車。しずかに、少ない燃料で、どこまでも走っていく。'},
 roadster:{base:1060,coin:9500,d:'ぱちっと持ち上がるまるいライト。軽い体で曲がる楽しさを、世界じゅうに思い出させた。'},
 s15:{base:1080,coin:12000,d:'するどいライトとなめらかな横顔。うしろのタイヤをすべらせて走る人たちのあこがれ。'},
 ek9:{base:1070,coin:11000,d:'小さな体に、よく回るエンジンと赤い座席。きびきび走る、街のレーシングカー。'},
 supra:{base:1210,coin:24000,d:'虹のように高い羽と、まるいライトの列。長い直線でどこまでものびる、力じまんのクーペ。'},
 gc8:{base:1200,coin:23000,d:'青い体に金色のホイール。雪も砂利道もけって走った、ラリーの王者の記念モデル。'},
 gt40:{base:1320,gem:520,d:'地面から屋根まで、たった1メートルほど。空色にオレンジの帯で、24時間レースを勝ちぬいた。'},
 t2000gt:{base:1290,gem:460,d:'長い鼻と、流れるような屋根の線。ほんの少ししか作られなかった、日本の宝物のような車。'},
 mcf1:{base:1380,ga:1,d:'運転席は、まん中に1つだけ。屋根の口から空気を吸って、市販車の速さの記録をぬりかえた伝説の1台。'},
 m787b:{base:1360,ga:1,d:'4つのローターが、かん高い声でさけぶ。オレンジと緑の服で、24時間レースを日本の車で初めて制した。'},
 veyron:{base:1370,ga:1,d:'16個の気筒と4つのターボで、時速400キロの先へ。まゆのような丸い体に、とほうもない力をつめこんだ。'}};
const CARS=[
 {k:'オレンジ_ウェッジ',n:'オレンジ・ウェッジ',r:'R',base:1000,d:'低くとがった鼻先が目じるし。まっすぐな道がよく似合う、ハヤトの最初の1台。'},
 {k:'ティール_スプリンター',n:'ティール・スプリンター',r:'N',base:980,d:'出だしの軽さが自慢のクーペ。黄色いラインは整備士ミナの手描き。'},
 {k:'イエロー_ボックス',n:'イエロー・ボックス',r:'N',base:960,d:'四角い背中に工具をいっぱい積めるワゴン。ぬかるみでもへっちゃらな顔。'},
 {k:'ブルー_アロー',n:'ブルー・アロー',r:'SR',base:1120,coin:18000,d:'大きな羽で風を切る青い矢。夜のサーキットでいちばん絵になる。'},
 {k:'レッド_コメット',n:'レッド・コメット',r:'SSR',base:1260,gem:450,d:'まるい屋根の赤い名車。ガレージの奥で、ずっと出番を待っていた。'},
 // 実在の車をモデルにした車。名前は index.html の Logic.REAL にある
 ...Logic.REAL.map(([k,,n,,r,hid])=>({k,n,r,...(hid?{hid}:{}),...REAL_D[k]}))];
// 見せる順番。レア度の低いほうから
const CORD=CARS.map((_,i)=>i).sort((a,b)=>Logic.RO.indexOf(CARS[a].r)-Logic.RO.indexOf(CARS[b].r)||CARS[a].base-CARS[b].base);
// 隠しカー(hid)は、持っている人のガレージにだけならべる
const cord=()=>CORD.filter(i=>!CARS[i].hid||P.cars.includes(i));
// 並び順は保存データと通信で使うので、変えずに後ろへ足す。un は実績でもらえるもの
// r はくじでのレア度。ga は、くじだけで出る品
const FLAMES=[{n:'ツインファイア'},{n:'ロケット',coin:4000,r:'R'},{n:'ミントスモーク',coin:4000,r:'N'},{n:'さくら吹雪',gem:80,r:'SR'},{n:'スターダスト',gem:120,r:'SR'},{n:'スパーク',un:'NとRだけで5勝'},{n:'いなずま',un:'PERFECT 150回'},{n:'にじのリボン',un:'メダル16枚'},
 ...[['ブルーガス','N'],['くろけむり','N'],['すなけむり','N'],['スチーム','R'],['もみじ','R'],['バックファイア','R'],['アフターバーナー','SR'],['こなゆき','SR'],['ひのこ','R'],['銅のほのお','SR'],['ドラッグファイア','SSR'],['きんぱく','SSR']].map(([n,r])=>({n,r,ga:1}))];
const RINGS=[{n:'スチール'},{n:'チェッカー',coin:2500,r:'N'},{n:'ウッド',coin:2500,r:'N'},{n:'しばふ',gem:50,r:'R'},{n:'カーペット',coin:6000,r:'R'},{n:'ゴールド',un:'図鑑40種類'},
 ...[['コンクリート','N'],['アスファルト','N'],['れんが','R'],['たたみ','R'],['しま鋼板','R'],['枯山水','SR'],['大理石','SR'],['カーボン','SR'],['黒うるし','SSR'],['こおり','SSR']].map(([n,r])=>({n,r,ga:1}))];
const PACKS=[{coin:1500,gem:50},{coin:5000,gem:150},{coin:12000,gem:320}];
const RANKS=[{id:'bronze',n:'ブロンズ',p:0},{id:'silver',n:'シルバー',p:600,coin:1000,gem:20},{id:'gold',n:'ゴールド',p:1800,coin:2000,gem:40},{id:'platinum',n:'プラチナ',p:4000,coin:5000,gem:100}];
// 1位から4位までの増減。上のランクほど、上がりにくく下がりやすい
const RPT=[[30,10,-5,-15],[25,8,-10,-20],[20,5,-12,-25],[15,0,-15,-30]],NEWC={N:50,R:100,SR:200,SSR:500},RARS=['N','R','SR','SSR'];
/* 勝ち上がり戦。lv は1回戦、準決勝、決勝のCPUの強さ、c はコース。ごほうびは、はじめて優勝したときだけ */
const CUPS=[{n:'ルーキー杯',lv:[0,0,1],c:[0,1,5],coin:500},{n:'ストリート杯',lv:[0,1,1],c:[2,7,4],coin:1000},{n:'ハーベスト杯',lv:[0,1,1],c:[13,24,14],coin:1200},
 {n:'サーキット杯',lv:[1,1,2],c:[8,3,10],coin:2000,gem:10},{n:'シーサイド杯',lv:[1,1,2],c:[12,25,15],coin:2000,gem:10},{n:'フォレスト杯',lv:[1,1,2],c:[18,27,22],coin:2500,gem:10},
 {n:'マスター杯',lv:[1,2,2],c:[6,11,9],coin:3000,gem:20},{n:'デザート杯',lv:[1,2,2],c:[17,26,16],coin:3000,gem:20},{n:'フェスタ杯',lv:[2,2,2],c:[19,31,23],coin:3500,gem:20},
 {n:'ハイランド杯',lv:[2,2,3],c:[21,30,20],coin:4000,gem:30},{n:'メトロ杯',lv:[2,3,3],c:[29,8,28],coin:4500,gem:30},{n:'レジェンド杯',lv:[3,3,3],c:[1,9,3],coin:5000,gem:40}];
const cupSk=id=>.3+.045*id;
// 回ごとの組。0 が自分で、いつも最初の組にいる。log は自分の組の着順。ほかの組は、種と強さで決まる
function cupTree(c){const r=Logic.rng(c.s>>>0),a=[];for(let i=1;i<16;i++)a.splice(Math.floor(r()*(a.length+1)),0,i);a.unshift(0);let g=[0,4,8,12].map(i=>a.slice(i,i+4));const out=[g];
 for(let k=0;k<2&&k<c.log.length;k++){const w=g.map((q,j)=>{const z=q.map(id=>[id,cupSk(id)+r()*.6]);return(j?z.sort((x,y)=>y[1]-x[1]).map(x=>x[0]):c.log[k]).slice(0,2)});g=[];for(let j=0;j<w.length;j+=2)g.push([...w[j],...w[j+1]]);out.push(g);if(!g[0].includes(0))break}return out}
// まだ続くなら null、優勝なら 0、負けたら 1
function cupEnd(c){for(const[k,l]of c.log.entries()){const p=l.indexOf(0);if(k===2)return p?1:0;if(p>1)return 1}return null}
/* ガチャ。当たりは、記録の中の種(s)と回数(n)だけで決まる。サーバーも同じ計算をするので、書きかえても当たりは選べない。
   当たるのは、ブーストの演出とホームの台と、SSR の隠しカー。h は、隠しカーが入る前に引いた回数で、そこまでは隠しカーなしで数える。o は、車が当たる形だったころに引いた回数で、そこまでは車で数える(gaOld)
   p は SSR が出ていない回数。10回ごとに SR 以上、40回つづけて出なければ、つぎは必ず SSR */
const GA={gem:30,ten:270,rate:[.50,.35,.12,.03],pity:40,dup:{N:150,R:400,SR:1500,SSR:6000}},gaPool=(q,h=1)=>[['flames',FLAMES],['rings',RINGS],['cars',h?CARS:[]]].flatMap(([k,l])=>l.map((c,i)=>({k,i,r:c.r,x:k==='cars'&&!c.hid})).filter(c=>c.r===RARS[q]&&!c.x)),gaOld=q=>CARS.map((c,i)=>({k:'cars',i,r:c.r})).filter(c=>c.i>2&&!CARS[c.i].hid&&c.r===RARS[q]);
const gaCost=k=>Math.floor(k/10)*GA.ten+k%10*GA.gem;
function gaRoll(g){const r=Logic.rng((g.s^Math.imul(g.n+1,0x9E3779B1))>>>0),u=r();let q=u<.03?3:u<.15?2:u<.50?1:0;if(g.n%10===9&&q<2)q=2;if(g.p>=GA.pity-1)q=3;const l=g.n<g.o?gaOld(q):gaPool(q,!(g.n<g.h)),x=l[Math.floor(r()*l.length)];return{k:x.k,i:x.i,q,g:{s:g.s,n:g.n+1,p:q===3?0:g.p+1,o:g.o||0,h:g.h||0}}}
/*@end*/
const PART_D={body_ae86:'曲がることにかけては一級品。カーブの多いコースで光る。',body_r34:'最高速、加速、曲がりがそろった万能ボディ。',body_fd3s:'軽くてするどい。安定だけは低いので、部品でおぎなおう。',body_nsx:'どこでも速い、くせのないバランス型。',body_p911:'出だしの加速がとても高い。カーブの押さえは部品で。',body_f40:'最高速と加速がどちらも高い。曲がりは低め。',body_countach:'長い直線で前に出る。カーブでは早めに準備を。',body_mustang:'出だしの加速がとても高い、直線の主役。',body_mini:'小さい体でよく曲がり、出だしも軽い。最高速は低め。',body_beetle:'加速、曲がり、安定がそろい、はじめてでも走らせやすい。',body_jimny:'安定がとても高く、加速もいい。ぬかるみに強い。',body_s360:'出だしが軽い小さな車。安定は低めなので、部品でおぎなおう。',body_fiat500:'加速と曲がりがそろう。小さくてよく曲がる。',body_carry:'加速と安定が高め。カーブの押さえは部品で。',body_wagonr:'加速と安定がそろった、あつかいやすいボディ。',body_prius:'安定と曲がりが高い。落ち着いて走りたい人に。',body_roadster:'加速と曲がりがどちらも高い。カーブの多いコースで光る。',body_s15:'曲がりが高く、最高速もある。安定だけは低い。',body_ek9:'最高速、加速、曲がりがそろった元気なボディ。',body_supra:'最高速がとても高い。カーブが少ないコースの主役。',body_gc8:'弱点がない。加速がよく、ぬかるみでもくずれない。',body_gt40:'最高速と加速がどちらも高く、安定もある。',body_t2000gt:'最高速も曲がりも高い。どのコースでも速い。',body_mcf1:'最高速がとびぬけて高く、曲がりも得意。安定だけは低め。',body_m787b:'最高速と加速が高く、軽い。カーブでもよくねばる。',body_veyron:'最高速と加速がとても高い、重い車。カーブは早めに準備を。',
 body_bus:'安定がいちばん高い。ぶつかってもゆれない、どっしり型。',
 body_arrow:'最高速と加速が高い、まっすぐ型。カーブの押さえは部品で。',body_comet:'数字に弱いところがない、まとまった1台。',
 body_wedge:'最高速が高いボディ。長い直線で差をつける。',body_sprinter:'加速が高く、弱点の少ないボディ。迷ったらこれ。',body_box:'安定がとても高いボディ。ぬかるみとジャンプの着地に強い。',
 tire_normal:'細かいみぞの、すなおなタイヤ。安定が上がる。',tire_offroad:'深いみぞの、ごつごつしたタイヤ。曲がりが上がる。',tire_slick:'みぞのない競技用。最高速と曲がりが上がる。',
 eng_hyper:'スイッチを入れた瞬間から全力。加速が大きく上がる。',eng_turbo:'加速と最高速を、ほどよく上げる。',eng_v8:'最高速が大きく上がるかわりに、安定が1下がる。',
 wing_low:'空気をすべらせて最高速を上げる。カーブの押さえは10秒ごと。',wing_high:'車体を路面に押しつけて曲がる。カーブの押さえは8秒ごと。',wing_double:'2枚の羽で安定も大きく上がる。カーブの押さえは6秒ごと。'};

// 車のレア度は1つだけなので、図鑑の印もその1つにそろえる
/*@rules*/
function bodyCol(c){for(const p of Logic.PARTS)if(p.r)c[p.id]=c[p.id]?1<<RARS.indexOf(p.r):0}
/*@end*/
/* 足りない項目を足す。前の版で保存したデータもそのまま使える */
{const r4=()=>String(crypto.getRandomValues(new Uint32Array(1))[0]%9000+1000),D0={car:0,cars:[0,1,2],paint:{},flame:0,flames:[0],ring:0,rings:[0],best:[],stat:{races:0,wins:0,gp:0},rp:0,gp:null,friends:[],box:'',mails:null};
 for(const k in D0)if(P[k]===undefined)P[k]=D0[k];
 if(!Array.isArray(P.blocks))P.blocks=[];
 if(!P.uid){P.uid=[...crypto.getRandomValues(new Uint32Array(3))].map(x=>x.toString(36)).join('');if(P.id==='4827-1903')P.id=r4()+'-'+r4()}
 P.newId=()=>{P.id=r4()+'-'+r4();save()};
 if(!P.col){P.col={};for(const p of Logic.PARTS)P.col[p.id]=p.slot==='body'&&!Logic.garage().includes(p.id)?0:3}   // N=1 R=2 SR=4 SSR=8
 for(const p of Logic.PARTS){if(!(P.col[p.id]>=0))P.col[p.id]=0;if(P.use&&!(P.use[p.id]>=0))P.use[p.id]=0}   // あとから増えたパーツ
 bodyCol(P.col);
 if(!P.mails)P.mails=[
  {id:1,ic:'ホーム',t:'ようこそ、ガレージへ',b:'はじめまして、整備士のミナです。あなたの車は、下の「ガレージ」でいつでも選べます。4つのパーツを選んで、仲間と回して、いちばん速い1台を作ってください。',read:0},
  {id:2,ic:'ゴール旗',t:'週末グランプリのご案内',b:'毎週 金曜 10:00 から日曜の夜まで、3レースの合計点できそう大会を開きます。2位までに入ると、SRパーツを図鑑に登録できます。出場は1回の週末に3回までです。',read:0},
  {id:3,ic:'ガレージ',t:'パーツ図鑑ができました',b:'レースで使ったパーツは、レアごとに図鑑へ登録されます。はじめて登録したときは、レアに合わせたコインが届きます。ぜんぶ集まるのを楽しみにしています。',read:0}];
 save()}
delete DEF.newId;

// レースで使えるボディ。ガレージで手に入れた車と同じ
const myBodies=()=>P.cars.map(i=>Room.LOOKS[i]&&Room.LOOKS[i].body).filter(b=>Logic.BY[b]);
/*@rules*/
const COLP=Logic.PARTS.filter(p=>!p.hid),COLM=COLP.reduce((a,p)=>a+(p.r?1:4),0),colN=()=>COLP.reduce((a,p)=>a+[1,2,4,8].filter(b=>P.col[p.id]&b).length,0);
const power=c=>CARS[c].base+10*colN();
const rankOf=p=>RANKS.filter(r=>p>=r.p).pop(),rpOf=p=>RPT[RANKS.indexOf(rankOf(p))];
/*@end*/
// ランクは3段ずつに分ける。プラチナの上は500ポイントごとに星が増える
const rankName=p=>{const r=rankOf(p),n=RANKS[RANKS.indexOf(r)+1];return n?r.n+' '+['III','II','I'][Math.min(2,Math.floor((p-r.p)/(n.p-r.p)*3))]:r.n+(p>=r.p+500?' 星'+Math.floor((p-r.p)/500):'')};
const unread=()=>P.mails.filter(m=>!m.read).length;
function addMail(m){P.mails.unshift({id:Date.now()+Math.random(),...m});P.mails=P.mails.slice(0,30);save()}
const part=(id,r)=>({partId:id,rarity:r});
function learn(id,r){const b=1<<RARS.indexOf(r);if(P.col[id]&b)return 0;P.col[id]|=b;P.coins+=NEWC[r];return NEWC[r]}

/* ---------- 部品 ---------- */
const NG='、。」)!?ーっゃゅょ・';
function wrap(s,z,max){const out=[];for(const ln of String(s).split('\n')){let l='';for(const c of ln){if(tw(l+c,z)>max&&!NG.includes(c)&&!(/\w/.test(c)&&/\w$/.test(l))){out.push(l);l=c}else l+=c}out.push(l)}return out}
const para=(x,y,s,z,max,f=NL,lh=Math.round(z*1.6),a='start',w=800)=>wrap(s,z,max).map((l,i)=>T(x,y+i*lh,l,z,f,a,{w})).join('');
const sbtn=(act,x,y,w,h,s,kind,z=13,ic='')=>{const iw=ic?18:0,tx=x+w/2+iw/2,sw=tw(s,z);return`<g class="btn${/^none/.test(act)?' off':''}" data-act="${act}">`+`<g class="face">`+slab(x,y,w,h,kind)+(ic?at('通貨/'+ic,tx-sw/2-21,y+h/2-9,.28):'')+T(tx,y+h/2+z*.36,s,z,inkOf(kind),'middle')+'</g></g>'};
const prize=(x,y,m,z=13)=>{let s='',p=x;for(const[k,ic]of[['coin','コイン'],['gem','ジェム']])if(m[k]){const t=fmt(m[k]);s+=at('通貨/'+ic,p,y-z*.5-8,.25)+T(p+19,y,t,z,k==='coin'?YE:'#FFFFFF');p+=19+tw(t,z)+12}return s};
const prizeW=(m,z=13)=>['coin','gem'].reduce((a,k)=>a+(m[k]?31+tw(fmt(m[k]),z):0),0)-12;
const empty=(y,t,s)=>icon('タイマー',165,y,.94,'#6A7077','#3A3F45')+T(195,y+90,t,15,WH,'middle')+para(195,y+114,s,11.5,270,NL,18,'middle');
const payW=c=>c.gem?['ジェム',c.gem,'gems']:['コイン',c.coin,'coins'];
// 紙ふぶき
function confetti(n=46,y0=300){const c=[OR,YE,TE,RE,WH,'#5B86F5'],box=document.createElement('div');box.className='conf';$('#app').append(box);
 for(let i=0;i<n;i++){const e=document.createElement('i'),a=Math.random()*6.28,v=60+Math.random()*150,x=195+Math.cos(a)*v,y=y0+Math.sin(a)*v*.8-60,w=5+Math.random()*6;e.style.cssText=`width:${w}px;height:${w*(i%3?.5:1)}px;background:${c[i%6]};border-radius:${i%4?1:9}px`;box.append(e);
  e.animate([{transform:`translate(195px,${y0}px) rotate(0)`,opacity:1},{transform:`translate(${x}px,${y}px) rotate(${a*200}deg)`,opacity:1,offset:.35,easing:'ease-in'},{transform:`translate(${x+(Math.random()-.5)*70}px,${y+330}px) rotate(${a*600}deg)`,opacity:0}],{duration:1700+Math.random()*900,easing:'cubic-bezier(.1,.7,.3,1)',fill:'both'})}
 setTimeout(()=>box.remove(),2800)}
function layer(id){let e=$('#'+id);if(!e){e=document.createElement('div');e.id=id;e.className='scr';$('#flash').before(e)}return e}
// 横に余裕のある画面では、中身を2列に並べる。字が小さくなりすぎる画面では1列のまま。2列の右は、左から D2 だけ右
const D2=374,duo=back=>LS&&(RX-4-(back?LX:CX+4))/(390+D2)*KP>=.84;
// 上の帯と下のタブは動かず、間だけがたてに動く画面。bw は中身の幅(2列なら 390+D2)
function page(id,title,back,tab,top,H,body,head='',bg=bgOf(HC),foot='',bw=390){const e=layer(id),o=$('.scroll',e),s=o&&e._top===top&&e._k===head?o.scrollTop:0,bot=tab>=0?86:0;e._top=top;e._k=head;
 const x0=tab>=0?CX+4:LX,x1=RX-4-(foot?236:0);   // 横向き: 左の帯と右のボタンのあいだ
 const z=LS?Math.min(1.24,(x1-x0)/bw):1+EX/242,t=LS?54:top,h=LS?VH-54:844-top-bot-(foot?84:0),l=LS?(x0+x1)/2-bw/2*z:195-195*z;   // 広い画面では、中身を大きくして幅を使う
 const hd=LS?G((back?LX-14:CX-14),-50,1,T(back?66:22,82,title,23,WH))+G(RX-380,-50,1,head):T((back?66:22)-EX,82,title,25,WH)+head;
 e.innerHTML=svg(bg)+`<div class="scroll" style="top:${t}px;height:${h}px;left:${l}px;width:${bw*z}px"><div style="height:${H*z}px;overflow:hidden"><div class="zin" style="position:relative;width:${bw}px;height:${H}px;transform-origin:0 0;transform:scale(${z})"><svg width="${bw}" height="${H}" viewBox="0 0 ${bw} ${H}">${body}</svg></div></div></div>`+`<svg class="full thru" viewBox="0 0 390 ${VH}">${(back?backBtn(back):'')+hd+foot+(tab>=0?tabbar(tab):'')}</svg>`;if(s)$('.scroll',e).scrollTop=s}
// 画面の下に止めておくボタン。横向きでは右下に置く
const footBtn=(a,s)=>LS?btn(a,RX-226,VH-72,220,52,s,'primary',17):btn(a,16-EX*.5,a==='taGo'?768:764,358+EX,52,s,'primary',20);
const money=()=>{const g=fmtS(P.gems),c=fmtS(P.coins),w=s=>40+tw(s,14);const gx=374+EX-w(g),cx0=gx-8-w(c);return[[cx0,'コイン',c],[gx,'ジェム',g]].map(([x,ic,s])=>glass(x,58,w(s),30)+at('通貨/'+ic,x-2,57,.5)+T(x+31,78,s,14)).join('')};
const bigSeg=(y,opts,sel,act)=>{const W=LS?Math.min(300,RX-CX-340):346+EX*1.6,X=LS?CX+136-(RX-380):195-W/2,w=W/opts.length;if(LS)y=58;return RR(X+.5,y+.5,W-1,37,5,'url(#trk)',st(WH,1,.17))+RR(X+3+w*sel-(sel?3:0),y+3,w-3,32,3,'url(#seg)')+opts.map((o,i)=>`<g data-act="${act}:${i}">`+R(X+w*i,y,w,38,0,'#000','opacity="0"')+T(X+w*(i+.5),y+24,o,14,i===sel?WH:NL,'middle',{e:sq(o,14,w-10)})+'</g>').join('')};
const rarChip=(x,y,r)=>chip(x,y,r,'rv-'+r);
function gotModal(title,name,r,art,sub=''){const[a,b]=RAR[r]||[ORL,OR];modal(236,360,`<clipPath id="gotC">${R(24,236,342,360,22,WH)}</clipPath><g clip-path="url(#gotC)">${E(195,396,130,96,b,'opacity=".35" filter="url(#b40)"')}</g>`+T(195,284,title,20,WH,'middle',{D:1,s:DK,sw:4})+`<g class="pop">${art}</g>`+T(195,500,name,17,WH,'middle')+(sub?T(195,521,sub,11.5,NL,'middle',{w:800}):'')+btn('close',44,534,302,46,'とじる','primary',18));confetti();Snd.play('goal');vib([20,40,20])}
const carArt=(i,x,y,s)=>{const g=at('マシン_横から/'+CARS[i].k,x,y,s);return s>.3?g.replace('assets/pic/','assets/pic/h_'):g};   // 大きく見せるときは、細かい絵(h_)を使う

/* ---------- ガレージ ---------- */
let gTab=0,gCar=P.car;
// 車の列を、指で左右に送る
const gRow={x:0,min:0,max:0};
{let h=null;addEventListener('pointerdown',e=>{if(!h&&e.target.closest&&e.target.closest('[data-row]'))h={id:e.pointerId,x:rx(e),x0:gRow.x,m:0}});
 addEventListener('pointermove',e=>{if(!h||e.pointerId!==h.id)return;const d=rx(e)-h.x;h.m=Math.max(h.m,Math.abs(d));if(h.m>8){if(press){press.classList.remove('down');press=null}gRow.x=Math.max(gRow.min,Math.min(gRow.max,h.x0+d));const g=$('#gRowIn');if(g)g.setAttribute('transform',`translate(${gRow.x} 0)`)}});
 for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(h&&e.pointerId===h.id)h=null})}
function drawGarage(){if(Paint.on&&gTab===0)return Paint.draw();const head=bigSeg(102,['マシン','パーツ図鑑','レーサー'],gTab,'gTab');
 if(gTab===0){const c=CARS[gCar],own=P.cars.includes(gCar),use=P.car===gCar,[ic,pr]=payW(c);const e=layer('garage');e._k='';
  Room.show(gCar);const X0=16-EX,W0=358+2*EX,q=LS?Math.min(.96,(RX-CX)*.52/358):1,U=b=>mv(b,374,516,RX-6,66+OY*.6,q),cc=LS?(CX+RX-6-358*q)/2:195;drawGarage.cc=cc;
  let b=Room.back(gCar)+(LS?R(-800,-ST,1990,120+ST,0,'url(#shT)')+R(cc+110,-ST,900,VH+ST,0,'url(#shR)')+R(-800,250,1990,300,0,'url(#shB)'):R(-800,0,1990,190,0,'url(#shT)')+R(-800,380,1990,464,0,'url(#shB)'))+`<rect data-spin="1" x="${-OX}" y="${LS?60:150}" width="${390+2*OX}" height="280" fill="#000" opacity="0"/>`
   +(own?'':`<g${LS?` transform="translate(${cc-195} ${OY-118})"`:''}>${glass(124,404,142,30)}${icon('ロック',134,409,.31,YE,DK)}${T(160,424,'まだ持っていません',11.5,WH,'start',{e:sq('まだ持っていません',11.5,96)})}</g>`)
   +mv(Lf(`<g class="round" data-act="gMove:-1">${C(34,300,30,'#000','opacity="0"')}${cir(34,300,22)}${L('M38 291 L29 300 L38 309',WH,3.5)}</g>`,.7),34,300,CX+30,186+OY)+mv(Rt(`<g class="round" data-act="gMove:1">${C(356,300,30,'#000','opacity="0"')}${cir(356,300,22)}${L('M352 291 L361 300 L352 309',WH,3.5)}</g>`,.7),356,300,2*cc-CX-30,186+OY);
  const CW=74,W1=LS?RX-CX:390+2*EX,A0=LS?CX-6:-EX,CO=cord(),gx=A0+Math.max(W1-16-CW*CO.length,Math.min(14,W1/2-CW*(CO.indexOf(gCar)+.5)));
  b+=`<g id="gRow" data-row="1"${LS?' transform="translate(0 '+(OY*2-118)+')"':''}><rect x="${-OX}" y="440" width="${390+2*OX}" height="72" fill="#000" opacity="0"/><g id="gRowIn" transform="translate(${gx} 0)">`+CO.map((i,j)=>{const x=CW*j,on=i===gCar,o=P.cars.includes(i);return`<g class="round" data-act="gCar:${i}">`+RR(x,448,68,56,4,on?'#3A2A10':'url(#pn)',`fill-opacity="${on?.9:.8}" `+(on?st(OR,2.5):st(WH,1,.15)))+`<g opacity="${o?1:.5}">${carArt(i,x+2,456,.2)}</g>`+R(x+8,494,52,5,2.5,`url(#rv-${CARS[i].r})`)+(P.car===i?C(x+60,455,8.5,TE,st(WH,1.5))+icon('チェック',x+54.5,449.5,.17):o?'':icon('ロック',x+51,451,.24,YE,DK))+'</g>'}).join('')+'</g></g>';gRow.x=gx;gRow.min=A0+W1-16-CW*CO.length;gRow.max=A0+14;
  let u=panel(X0,516,W0,142)+Lf(rarChip(30,530,c.r)+T(34+tw(c.r,11)+20,546,c.n,17,WH,'start',{e:sq(c.n,17,200+EX)}))+T(358+EX,546,'総合 '+fmt(power(gCar)),13.5,YE,'end')+para(30-EX,573,c.d,12.5,330+2*EX,'#D6D8DB',20)+R(30-EX,620,330+2*EX,1,0,WH,'opacity=".12"')+T(30-EX,642,'走る性能は、レースのたびにドラフトで決まります',11,'#B4B8BD','start',{w:800});
  u+=own?btn('paint',X0,676,112,56,'色を変える','navy',15)+(use?btn('none',X0+120,676,W0-120,56,'ホームに飾っています','ghost',16):btn('gUse',X0+120,676,W0-120,56,'この車をホームに飾る','primary',17)):btn('buy:car:'+gCar,X0,676,W0,56,`${fmt(pr)} ${ic}で手に入れる`,'yellow',18);
  b+=U(u);e.innerHTML=svg(b+(LS?G(CX-14,-50,1,T(22,82,'ガレージ',23,WH))+G(RX-380,-50,1,money()+head):T(22-EX,82,'ガレージ',25,WH)+money()+head)+tabbar(0));return}
 if(gTab===1){const two=duo(0),n=two?6:3,w=two?732:358;let y=8,b=panel(16,y,w,58,18)+T(32,y+25,'あつめたパーツ',13)+T(w,y+25,`${colN()} / ${COLM}`,14,YE,'end',{D:1})+R(32,y+36,w-32,10,5,DK)+R(32,y+36,Math.max(10,(w-32)*colN()/COLM),10,5,'url(#st)');y+=84;
  Logic.SLOTS.forEach((s,i)=>{b+=T(22,y+10,SLOTN[i],14,WH,'start',{D:1});y+=22;Logic.PARTS.filter(p=>p.slot===s&&(!p.hid||myBodies().includes(p.id))).sort((a,b)=>RARS.indexOf(a.r)-RARS.indexOf(b.r)).forEach((p,j)=>{const m=P.col[p.id],r=p.r||RARS[31-Math.clz32(m)]||'N',x=16+(two?123.6:122)*(j%n);if(j&&j%n===0)y+=158;b+=`<g class="round" data-act="part:${p.id}">`+R(x,y+4,114,146,18,'#000','opacity=".35"')+R(x,y,114,146,18,`url(#ra-${r})`)+R(x+4,y+4,106,138,15,`url(#rb-${r})`)+E(x+57,y+46,56,36,WH,'opacity=".1" filter="url(#b10)"')+fit(`パーツ ${CAT[s]}/${p.name}`,x+15,y+6,84)+R(x+8,y+8,52,20,8.5,'#0B0D0F','opacity=".72"')+T(x+34,y+22,'熟練 '+mlv(p.id),11.5,mlv(p.id)>=5?YE:WH,'middle')+T(x+57,y+106,p.name,13.5,WH,'middle',{e:sq(p.name,13,96)})+(p.r?R(x+10,y+115,94,20,7.5,m?`url(#rv-${r})`:DK,m?st('#000',.8):st(WH,.8,.15))+T(x+57,y+129.5,m?r:r+' ・ 未使用',m?12.5:11.5,m?WH:'#B9BEC4','middle',{D:m?1:0}):RARS.map((q,k)=>{const on=m>>k&1;return R(x+10+24*k,y+115,22,20,7.5,on?`url(#rv-${q})`:DK,on?st('#000',.8):st(WH,.8,.15))+T(x+21+24*k,y+129.5,q,q.length>2?10:11.5,on?WH:'#7E848B','middle',{D:1})}).join(''))+'</g>'});y+=170});
  return page('garage','ガレージ','',0,150,y+4,b,money()+head,undefined,'',two?390+D2:390)}
 const s=P.stat,cell=(x,y,l,v)=>panel(x,y,104,62)+T(x+52,y+24,l,10.5,NL,'middle',{w:800})+T(x+52,y+48,v,17,WH,'middle',{D:1,e:sq(v,17,92)});
 const two=duo(0);let b=panel(16,8,358,two?288:196)+(two?'<g transform="translate(0 34)">':'<g>')+E(195,158,70,12,'#000','opacity=".4" filter="url(#b4)"')+avatar(myFace(),131,22,1.06)+T(195,170,P.name,18,WH,'middle')+T(195,191,titleOf()||'称号なし',12,titleOf()?YE:NL,'middle')+sbtn('edit',300,22,60,30,'編集','navy',13)+sbtn('titles',300,160,60,30,'称号','navy',13)+'</g>¶'
  +T(22,236,'アイコンをえらぶ',14,WH,'start',{D:1})+[0,1,2,3,4,5].map(i=>{const on=i===(P.picOn&&P.pic?5:P.avatar),x=16+60.4*i;return`<g class="round" data-act="av2:${i}">`+R(x,250,56,66,15,on?'#26282B':DK,on?st(OR,2.5):st(WH,1,.14))+(i===5?faceTile(x+3,257,.42,on):avatar(i,x+3,257,.42))+'</g>'}).join('')
  +T(22,360,'これまでの記録',14,WH,'start',{D:1})+cell(22,374,'レース',fmt(s.races))+cell(143,374,'1位',fmt(s.wins))+cell(264,374,'グランプリ優勝',fmt(s.gp))+cell(22,446,'勝率',s.races?Math.round(100*s.wins/s.races)+'%':'-')+cell(143,446,'メダル',medalN()+' / '+4*MEDT.length)+cell(264,446,'ランク',rankName(P.rp));
 {const[l,r]=b.split('¶');b=l+(two?G(D2,-213,1,r):r)}
 page('garage','ガレージ','',0,150,two?306:530,b,money()+head,undefined,'',two?390+D2:390)}
function partModal(id){const p=Logic.BY[id],m=P.col[id];let r=p.r||partModal.r;if(!p.r&&!(m>>RARS.indexOf(r)&1))r=RARS[31-Math.clz32(m)];partModal.r=r;partModal.id=id;const e=Logic.effect(part(id,r));
 const use=P.use[id]||0,lv=mlv(id),nx=MLV[lv];modal(158,500,T(186,312,`熟練度 ${lv}`,12.5,lv>=5?YE:WH)+T(344,312,nx?`あと${nx-use}回`:'最大',10.5,NL,'end',{w:800})+gbar(186,319,158,nx?(use-(MLV[lv-1]||0))/(nx-(MLV[lv-1]||0)):1,7)+R(40,174,130,150,18,`url(#ra-${r})`)+R(44,178,122,142,15,`url(#rb-${r})`)+fit(`パーツ ${CAT[p.slot]}/${p.name}`,48,190,114)+T(186,200,CAT[p.slot],12,NL)+T(186,226,p.name,18,WH,'start',{e:sq(p.name,18,150)})+para(186,250,PART_D[id],11,152,'#C9CCD0',15)
  +(p.r?T(44,362,'この車のレア度',13)+R(192,340,152,34,17,`url(#rv-${r})`)+T(268,362,r,15,WH,'middle',{D:1,s:RAR[r][1],sw:3}):RARS.map((q,k)=>{const on=m>>k&1,x=44+77*k;return`<g data-act="${on?'pRar:'+q:'none'}">`+R(x,340,71,34,17,on?`url(#rv-${q})`:DK,q===r?st(WH,2.5):st(WH,1,.14))+T(x+35.5,362,on?q:'未登録',on?14:10.5,on?WH:NL,'middle',on?{D:1,s:RAR[q][1],sw:3}:{})+'</g>'}).join(''))
  +Logic.STATS.map((k,i)=>{const y=402+34*i,v=e[k],max=p.base?10:5;return T(44,y+8,Logic.STAT_NAME[k],13)+R(112,y-2,186,11,5.5,DK)+(v?R(112,y-2,Math.max(11,186*Math.abs(v)/max),11,5.5,v<0?'#FF8E84':p.base?'url(#st)':PL):'')+T(344,y+9,p.base?v:v>0?'+'+v:v,15,v<0?'#FF8E84':v?p.base?WH:PL:NL,'end')}).join('')
  +T(195,556,p.base?'ボディの数字が、車の土台になります':p.slot==='wing'?`カーブで車を押さえる力は、使ったあと${Logic.WING_CD[id]}秒で戻ります`:'レアが高いほど、長所も短所も大きくなります',10.5,NL,'middle',{w:800})+btn('close',44,584,302,50,'とじる','navy')+closeX(158))}

/* ---------- ショップ ---------- */
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const boxArt=(x,y,s)=>G(x,y,s,img('i_crate',0,0,100,100));
let shopR=0;
const rarSeg=(y,sel,act,f)=>RARS.map((q,i)=>{const x=16+90.7*i,on=i===sel,[a,n]=f(q);return`<g class="round" data-act="${act}:${i}">`+RR(x,y,86,44,4,on?'url(#stpS)':'url(#trk)',st(WH,1,on?.34:.16))+(on?R(x+3,y+40.5,80,3,0,`url(#rv-${q})`):'')+T(x+43,y+20,q,15,on?WH:NL,'middle',{D:1,...(on?{s:RAR[q][1],sw:3}:{})})+T(x+43,y+36,`${a} / ${n}`,10,on?WH:NL,'middle',{w:800})+'</g>'}).join('');
function drawShop(){const w2=duo(0),EN=w2?D2:0;let y=10,b='';const H=(t,s,e=EN)=>{b+=T(22,y+14,t,15,WH,'start',{D:1})+(s?T(370+e,y+13,s,10.5,NL,'end',{w:800}):'');y+=28},got=P.box===today();
 b+=panel(16,y,358,104)+`<g class="${got?'':'wob'}" style="transform-origin:70px ${y+90}px">${boxArt(26,y+6,.9,got)}</g>`+T(128,y+32,'きょうの無料ボックス',17,WH,'start',{D:1})+prize(128,y+57,{coin:300,gem:5},14)+(got?T(128,y+84,'また明日、開けられます',12,WH,'start',{w:800}):sbtn('box',128,y+67,150,28,'開ける','yellow',14));y+=122;
 if(w2)b+=G(D2,-122,1,G(0,0,1,gaBanner(y-4)));else{b+=gaBanner(y);y+=128}
 H('車','レア度が高いほど、走る力も少し高くなります');b+=rarSeg(y,shopR,'shopR',q=>{const l=CORD.filter(i=>!CARS[i].hid&&CARS[i].r===q);return[l.filter(i=>P.cars.includes(i)).length,l.length]});y+=56;const cn=w2?4:2;CORD.filter(i=>!CARS[i].hid&&CARS[i].r===RARS[shopR]&&i>2).forEach((i,j)=>{if(j&&j%cn===0)y+=180;const c=CARS[i],x=16+183*(j%cn)+(w2?j%cn*4:0),own=P.cars.includes(i),[ic,pr]=payW(c);b+=R(x,y+5,175,166,20,'#000','opacity=".35"')+R(x,y,175,166,20,`url(#ra-${c.r})`)+R(x+4,y+4,167,158,17,`url(#rb-${c.r})`)+E(x+87,y+60,74,36,WH,'opacity=".12" filter="url(#b10)"')+E(x+87,y+88,72,11,'#000','opacity=".35"')+carArt(i,x+9,y+18,.49)+rarChip(x+12,y+12,c.r)+T(x+87,y+114,c.n,14,WH,'middle',{e:sq(c.n,14,158)})+(own?sbtn('gSee:'+i,x+20,y+124,135,30,'ガレージで見る','navy',12.5):sbtn('buy:car:'+i,x+20,y+124,135,30,fmt(pr),'primary',15,ic))});y+=188;
 // くじだけで出る品は、当てたあとにここへ並ぶ
 const shown=(k,l)=>l.map((_,i)=>i).filter(i=>!l[i].ga||P[k].includes(i)),D1=[],state=(kind,own,use,f,i,x,y,w)=>{const[ic,pr]=payW(f);return use===i?R(x,y,w,26,13,'#26282B',st(OR,1.5))+T(x+w/2,y+17.5,'使用中',12,ORL,'middle'):own.includes(i)?sbtn(`use:${kind}:${i}`,x,y,w,26,'使う','teal',12.5):f.un?R(x,y,w,26,13,DK,st('#3A3F45',1))+T(x+w/2,y+17,f.un,10,NL,'middle',{e:sq(f.un,10,w-10)}):sbtn(`buy:${kind}:${i}`,x,y,w,26,fmt(pr),'primary',12.5,ic)};
 H('ブーストの演出','レース中、相手の画面にも映ります');const fn=w2?8:4,rn=w2?6:3,fs=shown('flames',FLAMES),rs=shown('rings',RINGS);fs.forEach((i,j)=>{const f=FLAMES[i],x=16+(w2?92.2:90.7)*(j%fn),cy=y+176*(j/fn|0);b+=R(x,cy+4,86,168,16,'#000','opacity=".3"')+R(x,cy,86,168,16,'url(#cfi)',P.flame===i?st(OR,2.5):st(WH,1,.14))+T(x+43,cy+131,f.n,11,WH,'middle',{e:sq(f.n,11,78)})+state('flame',P.flames,P.flame,f,i,x+5,cy+138,76);D1.push([i,x+5,cy+5,76,112])});y+=176*Math.ceil(fs.length/fn)+14;
 H('ホームの台','ホーム、ガレージ、ドラフトで車をのせます');rs.forEach((i,j)=>{const f=RINGS[i],x=16+(w2?123.4:121)*(j%rn),cy=y+132*(j/rn|0);b+=R(x,cy+4,115,124,18,'#000','opacity=".3"')+R(x,cy,115,124,18,'url(#cfi)',P.ring===i?st(OR,2.5):st(WH,1,.14))+stageArt(x+57.5,cy+42,48,17,i)+T(x+57,cy+84,f.n,12,WH,'middle')+state('ring',P.rings,P.ring,f,i,x+10,cy+92,95)});y+=132*Math.ceil(rs.length/rn)+14;
 const yP=y;H('ジェムをコインに','',0);PACKS.forEach((p,i)=>{const x=16+121*i;b+=R(x,y+4,115,132,18,'#000','opacity=".3"')+R(x,y,115,132,18,'url(#cfi)',st(WH,1,.14))+[...Array(i+1)].map((_,k)=>at('通貨/コイン',x+38+(k-i/2)*22-5,y+14+(k%2?10:0),.72)).join('')+T(x+57,y+86,fmt(p.coin),16,YE,'middle',{D:1})+sbtn('buy:pack:'+i,x+12,y+96,91,26,p.gem,'teal',13.5,'ジェム')});y+=154;
 const bP=b;if(w2){b='';y=yP}drawShop.gem=y;H('ジェムの集めかた','',0);const ways=[['タイマー','きょうの無料ボックスを開ける','5'],['操作','レベルが1つあがる','10'],['ゴール旗','週末グランプリで優勝する','30'],['ランキング','新しいランクにあがる','20〜100']];b+=panel(16,y,358,46*ways.length,20);ways.forEach(([ic,t,n],i)=>{const c=y+23+46*i;b+=R(30,c-15,30,30,9,['#E8403A',TE,'#3F6DF0','#D9930C'][i])+icon(ic,33,c-12,.375,WH,'none')+T(72,c+5,t,13)+at('通貨/ジェム',344-tw(n,13)-22,c-9,.28)+T(356,c+5,n,13,'#FFFFFF','end')+(i<3?R(72,y+46*(i+1),286,1,0,WH,'opacity=".08"'):'')});y+=46*ways.length+24;if(w2)b=bP+G(D2,0,1,b);
 b+=T(195+EN/2,y,'このゲームに、現金で買うものはありません',11.5,NL,'middle',{w:800});page('shop','ショップ','',1,108,y+22,b,money(),undefined,'',390+EN);for(const d of D1)demo($('#shop .zin'),...d)}
function buyModal(kind,i){const L0={car:CARS,flame:FLAMES,ring:RINGS,pack:PACKS}[kind],c=L0[i];if(!c)return;const[ic,pr,key]=payW(kind==='pack'?{gem:c.gem}:c),nm=kind==='pack'?fmt(c.coin)+' コイン':kind==='car'?c.n:kind==='flame'?c.n:c.n+'の台',lack=P[key]<pr;buyModal.go=()=>{if(P[key]<pr)return;P[key]-=pr;if(kind==='pack')P.coins+=c.coin;else{P[kind+'s'].push(i);P[kind]=i;if(kind==='car')gCar=i}save();sendProfile();refresh();gotModal('手に入れました',nm,c.r||'R',art,kind==='car'?'さっそくホームに飾りました':kind==='pack'?'':'さっそく使っています');if(kind==='flame')demo($('#mp'),i,135,322,120,150,1.35)};if(c.un||c.ga||kind!=='pack'&&P[kind+'s'].includes(i))return;
 const art=kind==='car'?carArt(i,67,310,.8):kind==='flame'?'':kind==='ring'?stageArt(195,386,104,34,i):at('通貨/コイン',147,338,1.5);
 modal(236,360,T(195,284,lack?ic+'が足りません':'手に入れますか?',20,WH,'middle',{D:1})+art+T(195,480,nm,16,WH,'middle')+at('通貨/'+ic,195-tw(fmt(pr),18)/2-26,489,.36)+T(195+10,508,fmt(pr),18,lack?'#FF8E84':ic==='コイン'?YE:'#FFFFFF','middle')+(lack?btn('close',44,526,145,50,'とじる','navy')+btn(ic==='ジェム'?'shop:gem':'earn',201,526,145,50,ic==='ジェム'?'集めかた':'目標で集める','primary',16):btn('close',44,526,145,50,'やめる','navy')+btn('buyGo',201,526,145,50,'決定','primary'))+closeX(236));if(kind==='flame')demo($('#mp'),i,135,302,120,158,1.35)}

/* ---------- ランキング ---------- */
let rTab=0,board=null,rC=0;
// 右に止めておく欄。いま見ているコース(写真を押すと一覧)、左右の送り、1位の走り、試走
const cSide=g=>{const N=Logic.COURSES.length,x=RX-226,k=Logic.COURSES[rC],a=(d,X)=>`<g class="btn" data-act="rC:${(rC+d+N)%N}"><g class="face">`+slab(X,150,106,40,'navy')+L(`M${X+53-5*d} 161L${X+53+5*d} 170L${X+53-5*d} 179`,WH,4)+'</g></g>';
 return`<g class="round" data-act="rCs"><clipPath id="rcS">${R(x,60,220,82,0,WH)}</clipPath><g clip-path="url(#rcS)">${img('course'+rC,x,46,220,110)}${R(x,60,220,82,0,DK,'opacity=".42"')}</g>`+RR(x+.5,60.5,219,81,3,'none','stroke="url(#pe)" stroke-width="1.4"')+T(x+110,100,k.name,19,WH,'middle',{D:1,e:sq(k.name,19,200)})+T(x+110,122,`${rC+1} / ${N}　押すと一覧`,11.5,WH,'middle',{w:800})+'</g>'+a(-1,x)+a(1,x+114)
  +(g?btn('topGo:'+rC,x,200,220,46,'1位の走りと走る','primary',16)+btn('topSee:'+rC,x,254,220,42,'観戦する','navy',15):'')+btn('rankTa:'+rC,x,g?304:200,220,g?42:46,'このコースの試走へ',g?'navy':'primary',15)};
function drawRank(){const head=bigSeg(102,['みんな','自己ベスト','ランク'],rTab,'rTab')+(rTab===2?'':T(370+EX,82,'試走の1周タイム',12,NL,'end',{w:800}));let b='',y=8,foot='';
 if(rTab===0){const l=board||[];if(!l.length&&loadBoard.w){b=empty(60,'読み込んでいます','みんなのタイムを取りに行っています。');y=320}
  else if(!l.length){b=empty(60,board?'このコースの記録は、まだありません':'サーバーにつながっていません',board?'試走を完走すると、あなたのいちばん速いタイムがここに載ります。':'つながると、みんなのタイムが見られます。')+(board?'':btn('reBoard',60,LS?190:240,270,LS?46:54,'もう一度つなぐ','navy',18));y=320}
  else{b+=T(195,y+9,'行を押すと、その走りと走れます。観戦もできます',11,WH,'middle',{w:800});y+=18;l.forEach((r,i)=>{b+=r.b?`<g opacity=".5">${rowOf(y,i+1,0,'ブロック中',ftime(r.t),false,r.p,i).replace(/ data-act="[^"]*"/,'')}</g>`:rowOf(y,i+1,r.avatar,r.name,ftime(r.t),r.me,r.p,i);y+=41});if(!l.some(r=>r.me)){if(loadBoard.mine){const o=taRec(rC),m=loadBoard.mine,p=o.p&&Math.abs(o.t-m.t)<.005?Logic.SLOTS.map(s=>o.p[s][0]):undefined;rkModal.me={...m,name:'あなた',me:true,p};b+=rowOf(y,m.rank,0,'あなた',ftime(m.t),true,p,-1);y+=41}else{b+=T(195,y+16,'試走を完走すると、あなたも載ります',11,NL,'middle',{w:800});y+=28}}b+=T(195,y+14,'1人につき、いちばん速い記録だけが載ります',10.5,NL,'middle',{w:800});y+=30}}
 if(rTab===1){Logic.COURSES.forEach((k,i)=>{const r=taRec(i),q=P.best.find(x=>x.c===i),m=taMed(i),body=r.t&&r.p?Room.LOOKS.findIndex(l=>l.body===r.p.body[0]):-1;b+=`<g class="round" data-act="rankTa:${i}"><clipPath id="rk${i}">${R(16,y,92,58,0,WH)}</clipPath>`+panel(16,y,358,58)+`<g clip-path="url(#rk${i})">${img('course'+i,4,y,116,58)}</g>`+T(118,y+24,k.name,14,WH,'start',{e:sq(k.name,14,88)})+[0,1,2,3].map(j=>C(123+13*j,y+41,4,j<m?MEDC[j][0]:'#3A3F45')).join('')+(body>=0?carArt(body,210,y+10,.2):'')+T(362,y+27,r.t?ftime(r.t):'まだ走っていません',r.t?18:11.5,r.t?YE:NL,'end',r.t?{D:1}:{})+T(362,y+46,q?'3周のレース '+ftime(q.t):'',10.5,NL,'end',{w:800})+'</g>';y+=64});b+=T(195,y+12,'押すと、そのコースの試走へ進みます',11,NL,'middle',{w:800});y+=24}
 if(!rTab){const g=!!(board&&board.length);if(g)Top.pre(rC);foot=cSide(g)}
 if(rTab===2){const r=rankOf(P.rp),i=RANKS.indexOf(r),n=RANKS[i+1];b+=''+`<g class="emb">${at('ランクエンブレム/'+r.n,117,12,1.3)}</g>`+T(195,208,rankName(P.rp),21,WH,'middle',{D:1})+T(195,226,fmt(P.rp)+' ポイント',12,YE,'middle')+R(44,234,302,14,7,DK)+R(44,234,Math.max(14,302*(n?(P.rp-r.p)/(n.p-r.p):1)),14,7,'url(#bo)')+T(195,266,n?`${n.n}まで あと ${fmt(n.p-P.rp)}`:'いちばん上のランクです',12,NL,'middle',{w:800});
  b+=panel(16,282,358,66,18)+T(32,306,r.n+'ランクでの、ランクマッチの増減',12.5)+rpOf(P.rp).map((v,k)=>T(32+84*k,332,`${k+1}位 `,12,NL,'start',{w:800})+T(60+84*k,332,(v>0?'+':'')+v,13,v>0?PL:'#FF8E84')).join('');y=364;
  for(let k=3;k>=0;k--){const q=RANKS[k],on=k===i;b+=RR(16.5,y+.5,357,65,4,on?'url(#sel)':'url(#pn)',on?st(OR,1.6):'stroke="url(#pe)"')+`<g opacity="${k<=i?1:.45}">${at('ランクエンブレム/'+q.n,28,y+5,.43)}</g>`+T(94,y+29,q.n,15)+T(94,y+49,fmt(q.p)+' ポイントから',11,NL,'start',{w:800})+(q.gem?prize(356-prizeW(q),y+39,q):T(356,y+39,'はじまり',12,NL,'end'));y+=74}}
 page('ranking','ランキング','',3,150,y+10,b,head,undefined,foot)}
// ランキングの人が使ったパーツ。レア度は出さない。持っていない隠しカーは、名前も姿も伏せる
const rkP=(id,x,y,z)=>{const p=Logic.BY[id];return!p?'':p.hid&&!myBodies().includes(id)?T(x+z/2,y+z*.76,'？',z*.7,NL,'middle',{D:1}):fit(partKey({partId:id}),x,y,z)},rkN=id=>{const p=Logic.BY[id];return p.hid&&!myBodies().includes(id)?'ひみつの車':p.name};
const rkRow=(p,x,y,z=26,g=4)=>p?p.map((id,i)=>R(x+(z+g)*i,y,z,z,5,'#565E68','fill-opacity=".8"')+rkP(id,x+(z+g)*i+1,y+1,z-2)).join(''):'';
// 一覧の人の走り。自分の記録で一覧の外なら、この端末に残っている走りを使う
const rkOwn=r=>{const o=taRec(rC);return r.me&&o.t&&o.p&&o.v===Logic.VER(rC)&&Math.abs(o.t-r.t)<.005?{course:rC,mine:1,t:o.t,name:P.name,avatar:P.avatar,p:Logic.SLOTS.map(s=>[...o.p[s]]),i:o.i||[]}:null};
function rkRun(see){const r=rkModal.r;if(!r)return;const o=rkOwn(r);closeModal();if(!o){taTop(rC,see,r);return}if(see)taSee(o,cur);else{P.taC=rC;taStart(o)}}
function rkModal(i){const r=i<0?rkModal.me:(board||[])[i];if(!r)return;rkModal.r=r;const n=i<0?r.rank:i+1,can=r.r||rkOwn(r);if(can){if(r.p)R3.needCar(r.p[0]).catch(()=>{});if(!rkOwn(r))Top.get(rC,r)}modal(246,r.p?can?348:316:236,avatar(r.me?myFace():r.avatar,44,262,.42)+T(106,284,`${n}位　${r.name}`,17,WH,'start',{D:1,e:sq(`${n}位　${r.name}`,17,196)})+T(106,308,ftime(r.t),17,YE,'start',{D:1})
  +(r.p?r.p.map((id,k)=>{const x=36+162*(k&1),y=332+84*(k>>1);return glass(x,y,156,76)+R(x+6,y+8,60,60,6,'#4A515A')+rkP(id,x+8,y+10,56)+T(x+72,y+30,SLOTN[k],10.5,NL,'start',{w:800})+T(x+72,y+50,rkN(id),13,WH,'start',{e:sq(rkN(id),13,78)})}).join('')+T(195,518,Logic.COURSES[rC].name+'で使ったパーツ',11,NL,'middle',{w:800})+(can?btn('rkGo',36,532,196,48,'この走りと走る','primary',17)+btn('rkSee',240,532,114,48,'観戦する','navy',15):T(195,543,'走りは、まだ届いていません。本人が次に遊ぶと走れます',11,NL,'middle',{w:800}))
   :T(195,366,'前の記録なので、パーツが残っていません',13,WH,'middle')+T(195,390,'この人が次にゲームを開くと、出るようになります',11,NL,'middle',{w:800}))+(r.p?'':btn('close',44,412,302,50,'とじる','navy'))+(r.me||!Net.ws?'':`<g data-act="rkRep">`+R(214,288,132,34,0,WH,'opacity="0"')+T(342,308,'通報・ブロック',11,NL,'end',{w:800})+'</g>')+closeX(246))}
const rowOf=(y,n,av,nm,v,me,p,k)=>`<g class="round" data-act="rkP:${k}">`+RR(16.5,y+.5,357,37,3,me?'url(#me)':'url(#pn)',me?st(OR,1,.7):'stroke="url(#pe)"')+T(40,y+26,n,n>99?13:17,n<4?['#FFC629','#DDE3EA','#E09A5C'][n-1]:NL,'middle',{D:1})+avatar(me?myFace():av,59,y+3,.27)+T(98,y+25,nm,14,WH,'start',{e:sq(nm,14,p?80:150)})+rkRow(p,186,y+6)+T(364,y+25,v,14.5,YE,'end',{D:1})+'</g>';
// 試走の記録を送る。タイムではなくマシンと操作を送り、サーバーが走りを計算しなおして載せる
// 送った時刻を覚える。サーバーに残っていなければ、一覧を開いたときにもう一度送る。開発者モードでも、手で走った記録は載る(自動運転は dev.js が残さない)
const taSent=new Map(),taOld=k=>Date.now()-(taSent.get(k)||0)>5000;
function taPost(c,quiet){const r=P.ta[c],k=c+':'+(r&&r.t);if(!r||!r.t||r.v!==Logic.VER(c)||!r.p||!taOld(k)||!Net.ws||Net.ws.readyState!==1)return false;taSent.set(k,Date.now());Net.raw({type:'taPost',uid:P.uid,course:c,quiet:quiet?1:0,p:Logic.SLOTS.map(s=>[r.p[s][0],r.p[s][1]]),i:r.i||[],pc:P.paint[r.p.body[0]]});return true}
// 前に出した記録のうち、サーバーにないものを順番に送る
function taSync(my){let n=0;for(let c=0;c<Logic.COURSES.length;c++){const r=P.ta[c];if(r&&r.t&&r.v===Logic.VER(c)&&!(my[c]!=null&&my[c]<=r.t+.004)&&taOld(c+':'+r.t))setTimeout(()=>taPost(c,1),1700*n++)}}
async function loadBoard(){loadBoard.w=1;const ok=await Net.connect(9000);if(ok)Net.raw({type:'board',uid:P.uid,course:rC});else{loadBoard.w=0;board=null;if(cur==='ranking')drawRank()}}

/* ---------- 週末グランプリ。金曜 10:00 から日曜の終わりまで ---------- */
function gpTime(now=Date.now()){const d=new Date(now);d.setHours(10,0,0,0);d.setDate(d.getDate()-(d.getDay()+2)%7);let s=+d,e=s+62*36e5;const open=now>=s&&now<e;if(now>=e){d.setDate(d.getDate()+7);s=+d}const left=open?e-now:s-now,D=Math.floor(left/864e5),h=Math.floor(left%864e5/36e5),m=Math.floor(left%36e5/6e4),key=new Date(open?e-62*36e5:s);
 return{open,key:key.getFullYear()+'-'+(key.getMonth()+1)+'-'+key.getDate(),left:D?`${D}日 ${h}時間`:h?`${h}時間 ${m}分`:`${Math.max(1,m)}分`}}
function gpState(){const t=gpTime();if(!P.gp||P.gp.key!==t.key)P.gp={key:t.key,runs:0,race:0,pts:{},log:[],best:0};return{...t,g:P.gp}}
const gpText=()=>{if(!P.stat.races)return['はじめてのレースへ','やさしい相手と、4つのパーツを選んで走ります'];const t=gpTime();return t.open?['週末グランプリ 開催中',`残り ${t.left} ・ 上位でSRパーツ獲得`]:['週末グランプリ 開催前',`金曜 10:00 から ・ あと ${t.left}`]};
const gpCourse=k=>(hashS(gpTime().key)+k)%Logic.COURSES.length;
const GPN=['予選1','予選2','決勝'],GPT=[10,6,3,1],GPR=[{coin:1500,gem:30,sr:1},{coin:800,sr:1},{coin:500},{coin:200}];
const cupArt=(x,y,s)=>G(x,y,s,img('i_cup',-4,0,128,128));
function drawGp(){const{open,left,g}=gpState(),me=[...gpTable()],mid=g.race>0,full=g.runs>=3&&!mid;
 const hx=LS?(LX+RX-370)/2:195;   // 横向き: 左に大会名とボタン、右に成績と賞品
 let b=`<clipPath id="gpH">${R(-800,-90,1990,1200,0,WH)}</clipPath><g clip-path="url(#gpH)">${R(-800,-90,1990,1200,0,'#0B0D0F','fill-opacity=".34"')}</g>`+cupArt(124,100,1.18)+T(195,296,'週末グランプリ',34,WH,'middle',{D:1})
  +T(195,327,open?`残り ${left}`:`開催まで ${left}`,13,YE,'middle');const hero=b;b='';
 b+=panel(16-EX,356,358+2*EX,188)+T(32-EX,382,mid?'とちゅうの成績':'きょうの相手',14,WH,'start',{D:1})+T(358+EX,382,`出場 ${Math.min(3,g.runs+(mid?1:0))} / 3 回`,12,NL,'end',{w:800});
 me.forEach((r,i)=>{const y=394+36*i;b+=RR(28.5-EX,y+.5,333+2*EX,31,3,r.n===''?'url(#me)':WH,r.n===''?st(OR,1,.55):`fill-opacity=".055" ${st(WH,1,.08)}`)+Lf(T(44,y+22,mid?i+1:'-',14,mid&&i===0?YE:NL,'middle',{D:1})+avatar(r.a,58,y+2,.23)+T(94,y+21,r.n||'あなた',13))+[0,1,2].map(k=>{const p=g.log[k];return T(214+32*k+EX*(.2+.25*k),y+21,p?GPT[p[r.k]]:'・',12,NL,'middle',{w:800})}).join('')+T(350+EX,y+21,r.p+'点',14,YE,'end',{D:1})});
 b+=panel(16-EX,556,358+2*EX,96)+GPR.map((r,i)=>{const x=28+86*i+(i-1.5)*EX*.45;return T(x+38,578,i+1+'位',13,i?WH:YE,'middle',{D:1})+(r.sr?R(x+24,585,28,28,8,'url(#ra-SR)')+R(x+26,587,24,24,6,'url(#rb-SR)')+T(x+38,603,'SR',10,WH,'middle',{D:1}):'')+T(x+38,r.sr?627:606,fmt(r.coin),12,YE,'middle')+(r.gem?T(x+38,643,'ジェム '+r.gem,11.5,'#FFFFFF','middle'):T(x+38,r.sr?641:622,'コイン',11,NL,'middle',{w:800}))}).join('');
 b+=T(195,672,'3レースの合計点で順位が決まります。1位10点、2位6点、3位3点、4位1点',10.5,NL,'middle',{w:800});const tbl=b;b='';
 b+=!open&&!mid?btn('none',16-EX,690,358+2*EX,60,'金曜 10:00 からエントリーできます','ghost',18):full?btn('none',16-EX,690,358+2*EX,60,'今週の出場は終わりました','ghost',18):btn('gpGo',16-EX,690,358+2*EX,60,GPN[g.race]+'を走る','primary',24,Logic.COURSES[gpCourse(g.race)].name+(g.race===0?' ・ 相手はCPUの3人':''));
 if(!full&&(open||mid))b+=Lf(T(20-EX,667,'CPUの強さ',13))+seg(374+EX,646,Logic.LEVELS.map(l=>l.n),S.cpu,'cpu');
 const e=layer('gp');e.innerHTML=svg(bgOf(HC)+(LS?mv(hero,195,100,hx,22+OY*.8,.92)+mv(b,195,690,hx,300+OY*1.1,Math.min(.95,(RX-LX-390)/358))+mv(tbl,374,356,RX-4,30+OY,1.02):hero+tbl+b)+backBtn('tab:2'))}
const GPM=[{k:'me',n:'',a:0},{k:'b2',n:'ミナ',a:2},{k:'b0',n:'ケン',a:0},{k:'b3',n:'ソラ',a:3}];
function gpTable(){const g=gpState().g,last=g.log[g.log.length-1];return GPM.map(m=>({...m,a:m.k==='me'?myFace():m.a,p:g.log.reduce((a,l)=>a+GPT[l[m.k]],0)})).sort((a,b)=>b.p-a.p||(last?last[a.k]-last[b.k]:0))}
function gpScore(order){const g=gpState().g,l={};order.forEach((c,i)=>{const v=Rc.view[c.seat];l[c.seat===Rc.you?'me':'b'+v.avatar]=i});g.log.push(l);g.race++;save()}
function gpEnd(){const g=gpState().g;if(g.race<3)return false;const t=gpTable(),r=t.findIndex(x=>x.k==='me'),w={...GPR[r]};P.coins+=w.coin;P.gems+=w.gem||0;let art=at('通貨/コイン',147,338,1.5),name=fmt(w.coin)+' コイン',rar=['SR','SR','R','N'][r],sub=w.gem?`ジェムも ${w.gem} 届きました`:'';
 if(w.sr){const pool=['SR','SSR'].flatMap(q=>Logic.PARTS.filter(p=>(p.slot!=='body'||myBodies().includes(p.id))&&(!p.r||p.r===q)&&!(P.col[p.id]>>RARS.indexOf(q)&1)).map(p=>[p,q])),best=pool.filter(x=>x[1]==='SR'),a=best.length?best:pool;if(a.length){const[p,q]=a[Math.random()*a.length|0];learn(p.id,q);rar=q;art=R(135,304,120,164,18,`url(#ra-${q})`)+R(139,308,112,156,15,`url(#rb-${q})`)+fit(`パーツ ${CAT[p.slot]}/${p.name}`,143,328,104)+rarChip(147,314,q)+T(195,452,p.name,14,WH,'middle',{e:sq(p.name,14,100)});name='パーツ図鑑に登録しました';sub=`${fmt(w.coin+NEWC[q])} コイン${w.gem?` と ${w.gem} ジェム`:''}も届きました`}else{P.coins+=1000;name=fmt(w.coin+1000)+' コイン'}}
 if(!r){P.stat.gp++;add('gp')}Object.assign(g,{runs:g.runs+1,race:0,log:[],best:g.best?Math.min(g.best,r+1):r+1});save();drawGp();setTimeout(()=>gotModal(`総合 ${r+1}位`,name,rar,art,sub),420);return true}

/* ---------- メール ---------- */
function drawMail(){const w2=duo(1);let y=8,b='',k=0;const n=P.mails.filter(m=>!m.got&&(m.coin||m.gem)).length;if(!P.mails.length){b=empty(80,'メールはありません','お知らせやごほうびが届くと、ここに入ります。');y=260}
 for(const m of P.mails){const gift=m.coin||m.gem;b+=`<g class="round" data-act="mail:${m.id}"${w2&&k%2?` transform="translate(${D2} 0)"`:''}>`+`<g${m.read?' opacity=".78"':''}>${panel(16,y,358,72)}</g>`+icon(m.ic||'メール',37,y+21,.47,m.read?'#9BA0A6':WH,m.read?'#565B62':OR)+T(86,y+30,m.t,14.5,m.read?'#C9CCD0':WH,'start',{e:sq(m.t,14.5,240)})+(gift?m.got?T(86,y+54,'受け取りずみ',11.5,NL,'start',{w:800}):prize(86,y+55,m):T(86,y+54,'お知らせ',11.5,NL,'start',{w:800}))+(m.read?'':C(361,y+13,4.5,RE))+L(`M346 ${y+30} L352 ${y+36} L346 ${y+42}`,NL,2.5)+'</g>';if(!w2||k%2||k===P.mails.length-1)y+=84;k++}
 page('mail','メール','tab:2',-1,104,y+10,b,T(370+EX,80,`${P.mails.length} / 30`,12,NL,'end',{w:800}),bgOf(HC),n?footBtn('mailAll',`まとめて受け取る(${n})`):'',w2&&P.mails.length?390+D2:390)}
function mailModal(id){const m=P.mails.find(m=>m.id==id);if(!m)return;m.read=1;save();const l=wrap(m.b,13,296),g=!m.got&&(m.coin||m.gem),h=96+l.length*22+(g?58:0)+74,y=Math.round((844-h)/2);drawMail();
 modal(y,h,T(44,y+42,m.t,17,WH,'start',{e:sq(m.t,17,262)})+R(44,y+56,302,1,0,WH,'opacity=".15"')+l.map((s,i)=>T(44,y+84+22*i,s,13,'#D6D8DB','start',{w:800})).join('')+(g?R(44,y+h-128,302,42,14,DK)+prize(195-prizeW(m,17)/2,y+h-101,m,17):'')+btn(g?'mailGet:'+m.id:'close',44,y+h-72,302,50,g?'受け取る':'とじる',g?'primary':'navy')+closeX(y))}
function mailGet(ms){let c=0,g=0;for(const m of ms)if(!m.got&&(m.coin||m.gem)){m.got=1;m.read=1;c+=m.coin||0;g+=m.gem||0}P.coins+=c;P.gems+=g;save();drawMail();const a=[c&&fmt(c)+' コイン',g&&fmt(g)+' ジェム'].filter(Boolean).join(' と ');gotModal('受け取りました',a,'SR',c&&g?at('通貨/コイン',110,346,1.3)+at('通貨/ジェム',200,346,1.3):at('通貨/'+(c?'コイン':'ジェム'),147,338,1.5))}

/* ---------- フレンド ---------- */
const CPU=[{id:'cpu2',name:'ミナ',face:2,cpu:1},{id:'cpu0',name:'ケン',face:0,cpu:1},{id:'cpu3',name:'ソラ',face:3,cpu:1}];
const Fr={on:new Map(),timer:0,
 // 画面にもどったとき。眠っている間に切れた通信をつなぎ直し、その間に届いた物をすぐ受け取る
 wake(ms){this.next=0;if(ms>15000&&!G0.room&&!CR.live()&&Net.ws){const w=Net.ws;Net.ws=null;try{w.close()}catch{}}else if(G0.room||CR.live()){Net.probe(2500);if(!Net.room)Net.raw({type:'sync'})}this.poll()},
 hello(){Net.raw({type:'frHello',fid:P.id,uid:P.uid,name:P.name,face:P.avatar,pic:P.picOn?P.pic:'',list:P.friends.map(f=>f.id),blk:P.blocks.flatMap(b=>[b.k,b.i]).filter(Boolean)});
  // 上位なのに走りがサーバーに残っていない記録があれば、送りなおす(返事は board で届く)
  if(!this.sync&&Object.values(P.ta).some(r=>r&&r.t)){this.sync=1;setTimeout(()=>Net.raw({type:'board',uid:P.uid,course:rC}),2500)}},
 async poll(){if(document.hidden||cur==='race'||cur==='draft'||Date.now()<(this.next||0))return;if(await Net.connect())Net.raw({type:'frList'});else{this.next=Date.now()+(cur==='friends'?7000:60000);if(this.on.size){this.on.clear();this.paint()}}},
 paint(){if(cur==='friends')drawFriends();if(cur==='home')drawFrRow()},
 msg(m){switch(m.type){
  case'frList':{const k=JSON.stringify([...this.on.values()]);this.on=new Map(m.on.map(f=>[f.id,f]));for(const f of m.on){const p=P.friends.find(x=>x.id===f.id);if(p&&(p.name!==f.name||p.face!==f.face)){p.name=f.name;p.face=f.face;save()}}let gone=false;for(const f of m.on)if(wantFace(f.id,f.ph))gone=true;if(gone||k!==JSON.stringify(m.on))this.paint();break}
  case'frPic':case'frSeats':faceMsg(m);break;
  case'frTaken':if(!P.friends.length){P.newId();this.hello();this.paint()}break;
  case'frAsk':if(!P.friends.some(f=>f.id===m.id))Note.add({k:'ask',id:m.id,name:m.name,face:m.face,t:m.t?m.t-Net.off:Date.now()});break;
  case'frAdd':Note.drop('ask',m.id);if(!P.friends.some(f=>f.id===m.id))P.friends.push({id:m.id,name:m.name,face:m.face});save();toast(m.name+'さんとフレンドになりました');Snd.play('perfect');this.poll();this.paint();break;
  case'frDel':P.friends=P.friends.filter(f=>f.id!==m.id);this.on.delete(m.id);save();this.paint();break;
  case'frBlk':if(!P.blocks.some(b=>m.k?b.k===m.k:b.i===m.id)){P.blocks.unshift({k:m.k||'',i:m.id||'',n:m.name});P.blocks=P.blocks.slice(0,100)}if(m.id){P.friends=P.friends.filter(f=>f.id!==m.id);this.on.delete(m.id);Note.drop('ask',m.id);Note.drop('inv',m.id)}save();toast(m.name+'さんをブロックしました');Rep.gone();break;
  case'frInvite':Note.add({k:'inv',id:m.id,name:m.name,face:m.face,code:m.code,t:Date.now()});break;
  case'frSent':toast(m.text);break;
  case'boardMe':if(m.rank&&!m.quiet)toast(`${Logic.COURSES[m.course].name}の みんなのランキングで ${m.rank}位`);if(cur==='ranking'&&!rTab&&m.course===rC)loadBoard();break;
  case'boardTop':Top.got(m);break;
  case'board':taSync(m.my||[]);if((m.course|0)!==rC)break;loadBoard.w=0;board=m.list;loadBoard.mine=m.mine;if(cur==='ranking')drawRank();break}}};
/* 申請と招待の通知。画面の上に帯を出し、答えるまで一覧に残す。
   レース中とドラフト中は、じゃまにならない小さな帯で知らせるだけにして、終わってからボタンのある帯を出す */
const Note={l:[],now:null,to:0,
 all(){const t=Date.now();return this.l=this.l.filter(n=>t-n.t<(n.k==='inv'?6e5:864e5))},
 busy(){return cur==='race'||cur==='draft'},
 add(n){const o=this.l.find(x=>x.k===n.k&&x.id===n.id);if(o&&n.k==='ask'){Object.assign(o,n);return}if(o)this.drop(n.k,n.id);this.l.unshift(n);this.l=this.l.slice(0,30);Fr.paint();if(this.now&&!this.now.small)return;this.show(n)},
 drop(k,id){this.l=this.l.filter(n=>!(n.k===k&&n.id===id));if(this.now&&this.now.n.k===k&&this.now.n.id===id)this.hide();Fr.paint()},
 show(n){if(S.notice===false)return;if(cur==='friends'){n.seen=1;Snd.play('decide');return}   // フレンドの画面では、一覧に出るだけでよい
  const small=this.busy(),e=$('#note'),w=small?250:374,x=(390-w)/2;n.told=1;if(!small)n.seen=1;this.now={n,small};clearTimeout(this.to);
  e.innerHTML=`<svg class="full" viewBox="0 0 390 80" style="height:80px;overflow:visible">`+(small?RR(x+.5,52.5,w-1,39,5,'url(#pn)','stroke="url(#pe)"')+avatar(friendFace(n),x+9,55,.28)+T(x+50,69,n.name+'さん',12.5,WH,'start',{e:sq(n.name+'さん',12.5,190)})+T(x+50,85,n.k==='inv'?'ルームへの招待が届きました':'フレンド申請が届きました',10.5,NL,'start',{w:800})
   :`<g data-act="none">`+RR(x+.5,6.5,w-1,63,5,'url(#panel)','stroke="url(#pe)"')+R(x+5,6.5,w-10,1,0,'url(#hl)')+'</g>'+avatar(friendFace(n),x+12,13,.42)+T(x+70,34,n.name+'さん',14.5,WH,'start',{e:sq(n.name+'さん',14.5,132)})+T(x+70,54,n.k==='inv'?`ルーム ${n.code} に招待`:'フレンド申請',11.5,NL,'start',{w:800})
    +(n.k==='inv'?sbtn('noteX',x+212,17,70,42,'あとで','navy',13)+sbtn('frJoin:'+n.code,x+290,17,76,42,'参加する','primary',13.5):sbtn('frNo:'+n.id,x+212,17,70,42,'ことわる','navy',13)+sbtn('frYes:'+n.id,x+290,17,76,42,'なる','primary',14)))+'</svg>';
  e.classList.toggle('small',small);e.classList.add('on');Snd.play(small?'tap':'decide');vib(small?20:[30,40,30]);this.to=setTimeout(()=>this.hide(),small?3500:9000)},
 hide(){clearTimeout(this.to);this.now=null;$('#note').classList.remove('on');this.to=setTimeout(()=>this.next(),500)},
 // まだボタンつきで見せていない物を、1つずつ出す
 next(){if(this.now&&!this.now.small||this.busy())return;const n=this.all().find(n=>!n.seen);if(n)this.show(n)}};
/* 通報。レースの結果、ルーム、フレンドの画面から開く。相手をえらび、理由をえらぶと送る */
const Rep={get on(){return!!$('#mp [data-act="repX"]')},WHY:['いやな名前','いやな画像','ずる・書きかえ','わざとじゃまをした','そのほか'],to:null,
 race(){return cur==='race'&&!!Rc},
 l(){const r=this.race();if(Net.room||!G0.room)return[];return(r?Rc.race.machines.filter(m=>m.seat!==Rc.you):G0.room.seats.filter(s=>s.seat!==G0.you)).map(s=>({seat:s.seat,name:s.name,avatar:s.avatar}))},
 can(){return this.l().length>0},
 open(){const l=this.l();if(!l.length)return;invitePick.on=true;if(l.length===1){this.pick(l[0]);return}const h=150+58*l.length+20,y=Math.round((844-h)/2);
  modal(y,h,T(195,y+40,'だれのことですか',18,WH,'middle',{D:1})+l.map((s,i)=>`<g class="round" data-act="repP:${s.seat}">`+R(44,y+62+58*i,302,50,0,WH,`fill-opacity=".08" ${st(WH,1,.14)}`)+avatar(seatFace(s.seat,s.avatar),52,y+68+58*i,.31)+T(98,y+93+58*i,s.name,14)+T(334,y+93+58*i,'›',18,NL,'end')+'</g>').join('')+btn('repX',44,y+h-70,302,50,'やめる','navy')+closeX(y,'repX'))},
 // 相手をえらんだあと。通報か、ブロックか
 pick(s){invitePick.on=true;this.to=s;const h=262,y=Math.round((844-h)/2);modal(y,h,T(195,y+40,s.name+'さん',18,WH,'middle',{D:1,e:sq(s.name+'さん',18,240)})+btn('repR',44,y+62,302,54,'通報する','navy',17,'理由をえらんで、運営者に知らせます')+btn('repB',44,y+124,302,54,'ブロックする','navy',17,'同じルームに入らないようにします')+btn('repX',44,y+h-70,302,50,'やめる','primary',16)+closeX(y,'repX'))},
 ban(){const s=this.to;if(!s)return;const h=236,y=Math.round((844-h)/2);modal(y,h,T(44,y+42,s.name+'さんをブロックしますか?',16,WH,'start',{e:sq(s.name+'さんをブロックしますか?',16,250)})+para(44,y+72,'同じルームには入らなくなり、申請と招待も届きません。フレンドのときは外れます。ランキングでは名前をかくします。相手には知らせません。フレンドの画面でいつでも解除できます。',12.5,302,NL,20)+btn('repX',44,y+h-70,145,52,'やめる','navy')+btn('repY',201,y+h-70,145,52,'ブロックする','primary',16)+closeX(y,'repX'))},
 key(s){return s.rk?{rk:s.rk}:s.id?{id:s.id,name:s.name}:{seat:s.seat,name:s.name,race:this.race()}},
 block(){const s=this.to;if(!s)return;const m={type:'block',...this.key(s)};this.end();Net.connect().then(ok=>ok?Net.raw(m):toast('サーバーにつながっていません'))},
 // ブロックが通ったあと。その人と同じルームにいたら出る。レースの結果を見ている間は、見おわるまで待つ
 gone(){const r=G0.room;if(cur==='ranking'&&!rTab)loadBoard();if(cur==='friends')drawFriends();if(!r||Net.room)return;this.bl=r.code;if(r.phase==='lobby'&&!this.race()){goHome();closeModal()}},
 bl:'',
 list(){const l=P.blocks,h=146+Math.max(1,l.length)*52,y=Math.max(20,Math.round((844-h)/2));modal(y,h,T(195,y+40,'ブロックした相手',18,WH,'middle',{D:1})+(l.length?l.map((b,i)=>R(44,y+62+52*i,302,44,0,WH,`fill-opacity=".08" ${st(WH,1,.14)}`)+T(58,y+89+52*i,b.n||'プレイヤー',14.5)+sbtn('blkX:'+i,262,y+67+52*i,76,34,'解除','navy',13)).join(''):T(195,y+92,'いません',13,NL,'middle'))+btn('close',44,y+h-66,302,50,'とじる','primary',16)+closeX(y))},
 why(){const s=this.to;if(!s)return;const h=382,y=Math.round((844-h)/2);modal(y,h,T(195,y+38,s.name+'さんを通報',17,WH,'middle',{e:sq(s.name+'さんを通報',17,240)})+T(195,y+60,'理由をえらぶと、運営者に送ります',11,NL,'middle',{w:800})+this.WHY.map((w,i)=>btn('repW:'+i,44,y+74+48*i,302,42,w,'navy',15)).join('')+btn('repX',44,y+h-60,302,46,'やめる','primary',16)+closeX(y,'repX'))},
 send(i){const s=this.to;if(!s)return;const m={type:'report',why:i,...this.key(s)};this.end();Net.connect().then(ok=>ok?Net.raw(m):toast('サーバーにつながっていません'))},
 // もとの画面にもどす
 end(){closeModal();this.to=null;invitePick.on=false;if(this.race()&&Rc.rw)resultModal();else if(G0.room&&G0.room.phase==='lobby'&&!this.race())lobby();else closeModal()}};
const onlineOf=()=>[...CPU,...P.friends.filter(f=>Fr.on.has(f.id))];
const frRow=()=>{const l=onlineOf().filter(f=>!f.cpu),n=l.length,a=n?l.slice(0,3):[],tx=n?34+28*a.length:22;return`<g data-act="friends">`+R(14,698,270,38,0,'#000','opacity="0"')+a.map((f,i)=>avatar(friendFace(f),16+28*i,703,.21)).join('')+(n?C(tx-10,716,4,PL):'')+(k=>k?T(tx,720,'申請・招待が届いています',12,YE,'start')+`<g class="badge">`+C(274,716,9,RE)+T(274,720.5,Math.min(9,k),11,WH,'middle')+'</g>':T(tx,720,n?`フレンド ${n}人がオンライン`:P.friends.length?`フレンド ${P.friends.length}人(今はオフライン)`:'フレンドと走る',12,WH,'start',{w:800}))(Note.all().length)+'</g>'};
const drawFrRow=()=>{const e=$('#hFr');if(e)e.innerHTML=frRow()};
function drawFriends(){const keep=$('#fid')?$('#fid').value:'';let y=8,b=panel(16,y,358,78)+avatar(myFace(),28,y+11,.47)+T(96,y+33,P.name,16)+T(96,y+57,'ID',11,NL,'start',{w:800})+T(114,y+58,P.id,16,YE,'start',{D:1})+sbtn('copyId',278,y+23,80,32,'コピー','navy',13);y+=98;
 {const l=Note.all();if(l.length){b+=T(22,y+12,`届いている申請・招待 ${l.length}件`,14,YE,'start',{D:1})+T(374,y+12,'名前を押すと、通報とブロック',10.5,NL,'end',{w:800});y+=26;for(const n of l){b+=R(16,y,358,58,0,WH,`fill-opacity=".09" ${st(YE,1,.5)}`)+`<g data-act="repF:${n.id}">`+R(16,y,186,58,0,WH,'opacity="0"')+avatar(friendFace(n),26,y+8,.35)+T(80,y+27,n.name,14.5,WH,'start',{e:sq(n.name,14.5,118)})+T(80,y+45,n.k==='inv'?`ルーム ${n.code} に招待`:'フレンド申請',11,NL,'start',{w:800})+'</g>'+(n.k==='inv'?sbtn('invNo:'+n.id,206,y+10,74,38,'消す','navy',13)+sbtn('frJoin:'+n.code,288,y+10,78,38,'参加する','primary',13):sbtn('frNo:'+n.id,206,y+10,74,38,'ことわる','navy',13)+sbtn('frYes:'+n.id,288,y+10,78,38,'なる','primary',13));y+=66}y+=10}}
 b+=T(22,y+12,'IDでさがす',14,WH,'start',{D:1})+sbtn('frAsk',290,y+24,84,40,'申請する','primary',14);const iy=y+24;y+=90;
 const w2=duo(1),yL=y,bL=b;if(w2){y=8;b=''}
 const list=[...P.friends].sort((a,c)=>Fr.on.has(c.id)-Fr.on.has(a.id)),row=(f,on,sub)=>{b+=R(16,y,358,58,16,WH,`fill-opacity="${on?.09:.04}" ${st(WH,1,.14)}`)+`<g opacity="${on?1:.5}">${avatar(friendFace(f),26,y+8,.35)}</g>`+C(62,y+46,6,on?PL:'#5E6780',st('#15181B',2))+T(80,y+27,f.name,14.5,on?WH:NL)+T(80,y+45,sub,11,on&&!f.cpu?PL:NL,'start',{w:800})+(on?sbtn('frInv:'+f.id,284,y+14,78,30,f.cpu?'走る':'招待','teal',13):'')+(f.cpu?'':`<g class="round" data-act="frMenu:${f.id}">${R(on?250:330,y+14,30,30,10,'#000','opacity="0"')}${[0,1,2].map(i=>C((on?265:345)-7+7*i,y+29,2.2,NL)).join('')}</g>`);y+=66};
 b+=T(22,y+12,`フレンド ${P.friends.length}人`,14,WH,'start',{D:1});y+=26;if(!list.length){b+=R(16,y,358,66,16,DK,`fill-opacity=".5" ${st('#3A3F45',1.5)} stroke-dasharray="6 5"`)+T(195,y+29,'まだいません',13,NL,'middle')+T(195,y+49,'相手のIDを入れると、申請を送れます',11,NL,'middle',{w:800});y+=80}
 for(const f of list){const o=Fr.on.get(f.id);row(f,!!o,o?o.code?`ルーム ${o.code} にいます`:'オンライン':'オフライン')}
 y+=10;b+=T(22,y+12,'練習相手',14,WH,'start',{D:1})+T(370,y+12,'いつでも走れるCPUです',10.5,NL,'end',{w:800});y+=26;for(const f of CPU)row(f,true,['いつもの整備士','赤いヘルメットの常連','マイペースな新人'][CPU.indexOf(f)]);
 b+=sbtn('blkL',16,y+4,358,40,'ブロックした相手 '+P.blocks.length+'人','navy',13.5);y+=52;
 if(w2){b=bL+G(D2,0,1,b);y=Math.max(y,yL)}page('friends','フレンド','tab:2',-1,104,y+30,b,'',undefined,'',w2?390+D2:390);const i=document.createElement('input');i.id='fid';i.className='inp';i.inputMode='numeric';i.maxLength=9;i.placeholder='0000-0000';i.value=keep;i.style.cssText=`left:16px;top:${iy}px;width:264px;height:42px`;i.setAttribute('aria-label','フレンドのID');i.oninput=()=>{const d=i.value.replace(/\D/g,'').slice(0,8);i.value=d.length>4?d.slice(0,4)+'-'+d.slice(4):d};$('#friends .zin').append(i);field(i,'フレンドのID(8けたの数字)')}
async function frInvite(id){if(/^cpu/.test(id)){start('match');return}if(!G0.room||G0.room.phase!=='lobby'){Fr.want=id;start('create');return}Net.raw({type:'frInvite',id})}
function invitePick(){const l=P.friends.filter(f=>Fr.on.has(f.id)).slice(0,5),lk=Inv.can(),h=(l.length?120+58*l.length+70:lk?200:260)+(lk?64:0),y=Math.round((844-h)/2);invitePick.on=true;Fr.poll();modal(y,h,T(195,y+42,'フレンドを招待',18,WH,'middle',{D:1})+(l.length?l.map((f,i)=>R(44,y+66+58*i,302,50,14,WH,`fill-opacity=".08" ${st(WH,1,.14)}`)+avatar(friendFace(f),52,y+72+58*i,.31)+T(98,y+97+58*i,f.name,14)+sbtn('frInv:'+f.id,262,y+75+58*i,74,30,'招待','teal')).join(''):T(195,y+100,'オンラインのフレンドがいません',14,WH,'middle')+(lk?'':para(195,y+126,'ルームの番号を伝えれば、フレンドでなくても参加できます。',12,270,NL,20,'middle')))+(lk?lineBtn(44,y+h-134,145,52,'LINEで招待',18)+btn('invCopy',201,y+h-134,145,52,'リンクをコピー','teal',16):'')+btn('pickBack',44,y+h-70,302,50,'もどる','navy')+closeX(y,'pickBack'))}

/* ---------- データ引き継ぎ ---------- */
const b64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),unb64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
const KEYS=['id','uid','name','nameT','avatar','pic','picOn','level','exp','coins','gems','settings','car','cars','flame','flames','ring','rings','best','stat','rp','gp','friends','box','mails','col','cnt','ta','taP','taC','md','mw','ach','title','use','seen','top','ga','tn','paint','blocks'];
const pickSave=()=>{const o={};for(const k of KEYS)o[k]=P[k];o.rank=P.rank;return o},codeBase=()=>{const o=pickSave();delete o.pic;return'MR2.'+Keep.seal('mr_move',o).slice(3)};
// 引き継ぎコード。アイコンの画像は、後ろに「.P字数.画像」で付ける。コードが長くなりすぎないように、画像を小さく作りなおす
let codePic={of:'',pic:''};
async function makeCodePic(){const of=P.pic;if(codePic.of===of)return;let pic='';if(of)try{const i=new Image();i.src='data:image/jpeg;base64,'+of;await i.decode();const max=Math.max(2600,Math.min(6000,9400-codeBase().length)),c=document.createElement('canvas');
 if(of.length<=max)pic=of;else for(const n of[192,160,128,96,64]){c.width=c.height=n;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,n,n);for(const q of[.85,.75,.65]){const s=c.toDataURL('image/jpeg',q).split(',')[1]||'';if(s.length<=max&&picOk(s)){pic=s;break}}if(pic)break}}catch{}codePic={of,pic}}
const exportCode=()=>{const p=codePic.of===P.pic?codePic.pic.replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_'):'';return codeBase()+(p?`.P${p.length}.${p}`:'')};
function importCode(s){s=String(s).replace(/\s/g,'');const m=/^MR2\.([\w-]+\.[\w-]{24})(?:\.(.*))?$/.exec(s),o=m&&Keep.open('mr_move','K1.'+m[1]);if(!o)return null;
 const x=/^P(\d+)\.([\w-]+)$/.exec(m[2]||'');let p=x&&+x[1]===x[2].length?x[2].replace(/-/g,'+').replace(/_/g,'/'):'';if(p)p+='='.repeat((4-p.length%4)%4);const old=o.picOn===undefined,r=cleanSave({...o,pic:p});if(!r)return null;
 if(old){delete r.pic;delete r.picOn}   // 前の版のコードには画像の印がないので、この端末の画像を残す
 importCode.cut=!old&&!!o.picOn&&!r.pic;return r}
/*@rules*/
// 名前を変えられるのは30日に1回。nameT は最後に変えた時刻(0 はまだ)。会員はサーバーの guard.js でも確かめる
const NAMEW=30*864e5,nameNext=o=>o.nameT?o.nameT+NAMEW:0;
// 自分の画像のアイコン。小さな JPEG だけを通す(サーバーの friends.js も同じ決まり)
const picOk=s=>typeof s==='string'&&s.length<=12000&&/^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(s);
// 受け取った記録を、決まった形と範囲にそろえる。サーバーの検査(guard.js)も同じものを使う
function cleanSave(o){
 const n=(v,a,b,d)=>Number.isFinite(v)?Math.max(a,Math.min(b,Math.round(v))):d,ids=(v,len)=>[...new Set([0,...(Array.isArray(v)?v:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<len)])],str=(v,l)=>String(v??'').slice(0,l);
 try{const r={id:/^\d{4}-\d{4}$/.test(o.id)?o.id:P.id,uid:/^\w{8,40}$/.test(o.uid)?o.uid:P.uid,name:str(o.name,8)||'ハヤト',nameT:n(o.nameT,0,1e13,0),avatar:n(o.avatar,0,4,1),pic:picOk(o.pic)?o.pic:'',picOn:o.picOn&&picOk(o.pic)?1:0,level:n(o.level,0,999,0),exp:n(o.exp,0,99999,0),coins:n(o.coins,0,1e8,0),gems:n(o.gems,0,1e6,0),rp:n(o.rp,0,99999,0),box:str(o.box,12),cars:ids([1,2,...(o.cars||[])],CARS.length),flames:ids(o.flames,FLAMES.length),rings:ids(o.rings,RINGS.length)};
  r.car=r.cars.includes(o.car)?o.car:0;r.flame=r.flames.includes(o.flame)?o.flame:0;r.ring=r.rings.includes(o.ring)?o.ring:0;r.rank=rankOf(r.rp).id;r.paint=Logic.painted(o.paint);r.blocks=(Array.isArray(o.blocks)?o.blocks:[]).map(b=>({k:/^[0-9a-f]{16}$/.test(b&&b.k)?b.k:'',i:/^\d{4}-\d{4}$/.test(b&&b.i)?b.i:'',n:str(b&&b.n,8)})).filter(b=>b.k||b.i).slice(0,100);r.col={};for(const p of Logic.PARTS)r.col[p.id]=n(o.col&&o.col[p.id],0,15,0);bodyCol(r.col);r.stat={races:n(o.stat?.races,0,1e6,0),wins:n(o.stat?.wins,0,1e6,0),gp:n(o.stat?.gp,0,1e6,0)};
  const okp=q=>Logic.SLOTS.every(s=>q&&Array.isArray(q[s])&&Logic.BY[q[s][0]]&&RARS.includes(q[s][1]));r.best=(Array.isArray(o.best)?o.best:[]).filter(x=>x&&x.t>0&&okp(x.p)).slice(0,40).map(x=>({c:n(x.c,0,Logic.COURSES.length-1,0),t:+x.t,r:n(x.r,1,4,1),d:str(x.d,12),p:x.p}));r.friends=(Array.isArray(o.friends)?o.friends:[]).filter(f=>f&&/^\d{4}-\d{4}$/.test(f.id)).slice(0,50).map(f=>({id:f.id,name:str(f.name,8),face:n(f.face,0,4,0)}));
  r.mails=(Array.isArray(o.mails)?o.mails:[]).filter(m=>m&&Number.isFinite(m.id)).slice(0,30).map(m=>({id:m.id,ic:ASSETS['UIアイコン/'+m.ic]?m.ic:'メール',t:str(m.t,30),b:str(m.b,300),coin:n(m.coin,0,1e5,0),gem:n(m.gem,0,1e4,0),read:m.read?1:0,got:m.got?1:0}));const a=o.settings||{},S0=DEF.settings;r.settings={};for(const k in S0)r.settings[k]=typeof a[k]===typeof S0[k]&&(typeof S0[k]!=='string'||/^[a-z]{1,12}$/.test(a[k]))?a[k]:S0[k];r.top=n(o.top,0,99999,0);{const g=o.gp;r.gp=g&&typeof g==='object'?{key:str(g.key,20),runs:n(g.runs,0,9,0),race:n(g.race,0,3,0),pts:{},best:n(g.best,0,4,0),log:(Array.isArray(g.log)?g.log:[]).slice(0,3).map(l=>Object.fromEntries(['me','b0','b1','b2','b3','b4'].filter(k=>l&&Number.isFinite(l[k])).map(k=>[k,n(l[k],0,3,0)])))}:null}
  r.cnt={};for(const k of CNT)r.cnt[k]=n(o.cnt&&o.cnt[k],0,1e7,0);r.use={};for(const p of Logic.PARTS)r.use[p.id]=n(o.use&&o.use[p.id],0,1e6,0);r.ach={};for(const a of ACH)r.ach[a.id]=n(o.ach&&o.ach[a.id],0,a.n.length,0);r.title=/^[a-z0-9]+:\d$/.test(o.title)?o.title:'';r.seen=1;{const w=o.tn||{},g=w.cur;r.tn={won:n(w.won,0,CUPS.length,0),cur:null};if(g&&Number.isInteger(g.s)&&g.s>=0&&g.s<2**32&&CUPS[g.k]&&g.k<=r.tn.won&&Array.isArray(g.log)&&g.log.length<4){const log=[];for(const l of g.log){const t=cupTree({s:g.s,log})[log.length],q=t&&t[0];if(!q||!q.includes(0)||!Array.isArray(l)||l.length!==4||!q.every(i=>l.includes(i)))break;log.push(l.map(Number))}r.tn.cur={k:g.k,s:g.s,log}}}{const g=o.ga;r.ga=g&&Number.isInteger(g.s)&&g.s>=0&&g.s<2**32&&g.n>=0?{s:g.s,n:n(g.n,0,1e6,0),p:n(g.p,0,GA.pity-1,0),o:Math.min(n(g.n,0,1e6,0),n(g.o??g.n,0,1e6,0)),h:Math.min(n(g.n,0,1e6,0),n(g.h??g.n,0,1e6,0))}:P.ga?{...P.ga}:null}r.taC=n(o.taC,0,Logic.COURSES.length-1,0);r.taP=okp(o.taP)?Object.fromEntries(Logic.SLOTS.map(s=>[s,[o.taP[s][0],o.taP[s][1]]])):null;r.ta={};
  for(let i=0;i<Logic.COURSES.length;i++){const x=o.ta&&o.ta[i];if(x&&!x.t&&x.m)r.ta[i]={m:n(x.m,0,4,0)};else if(x&&x.t>0&&okp(x.p))r.ta[i]={t:+x.t,m:n(x.m,0,4,0),...(x.v>=5&&x.v<=999?{v:x.v|0}:{}),p:Object.fromEntries(Logic.SLOTS.map(s=>[s,[x.p[s][0],x.p[s][1]]])),i:(Array.isArray(x.i)?x.i:[]).filter(q=>Array.isArray(q)&&q.length<4&&q.every(Number.isFinite)).slice(0,900)}}
  for(const k of['md','mw']){const x=o[k];r[k]=x&&x.base&&Array.isArray(x.got)?{key:str(x.key,16),base:Object.fromEntries(CNT.map(c=>[c,n(x.base[c],0,1e7,0)])),got:x.got.filter(q=>[0,1,2,9].includes(q))}:null}
  return r}catch(e){return null}}
/*@end*/
async function copy(s,msg){let ok=false;try{await navigator.clipboard.writeText(s);ok=true}catch{const t=document.createElement('textarea');t.value=s;t.style.cssText='position:fixed;opacity:0';document.body.append(t);t.select();try{ok=document.execCommand('copy')}catch{}t.remove()}toast(ok?msg:'コピーできませんでした。長押しで選んでください')}
const hm=t=>{const d=new Date(t);return`${d.getMonth()+1}月${d.getDate()}日 ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`};
function memPanel(y){const m=Acct.me,h=152;return panel(16,y,358,h)+(m?T(32,y+30,m.out?'もう一度ログインしてください':'会員',15,m.out?YE:WH)+T(358,y+30,m.email,12,NL,'end',{w:800,e:sq(m.email,12,m.out?110:270)})+para(32,y+54,Dev.s.on?'開発者モードの間は、サーバーに保存しません。閉じると、サーバーの記録に戻ります。':m.at?'最後にサーバーへ保存した時刻  '+hm(m.at)+'\n1分ごとと、ゲームを閉じるときに自動で保存します。':'まだサーバーに保存していません。',11.5,326,NL,18)+(m.out?btn('mem:in',32,y+92,326,46,'ログイン','primary',17):btn('memNow',32,y+92,104,44,'今すぐ保存','teal',13.5)+btn('memOut',143,y+92,104,44,'ログアウト','navy',13.5)+btn('mem:del',254,y+92,104,44,'会員をやめる','navy',13.5))
 :T(32,y+30,'会員登録',15)+para(32,y+54,Acct.ready&&!Acct.on?'ただいま準備中です。今の記録は、この端末に自動で保存しています。':'記録をサーバーに自動で保存して、ほかの端末でも続きから遊べます。登録しなくても、この端末には自動で保存します。',11.5,326,NL,18)+(Acct.on?btn('mem:up',32,y+92,158,46,'会員登録','primary',17)+btn('mem:in',200,y+92,158,46,'ログイン','navy',17):btn('none',32,y+92,326,46,'準備中','ghost',17)))}
function drawMove(){const y0=164,b=memPanel(0)+G(0,y0,1,panel(16,8,358,262)+T(32,38,'この端末のデータを持ち出す',15)+para(32,62,'下のコードをコピーして、新しい端末のこの画面に貼りつけてください。コードを知っている人は誰でもデータを読み込めるので、ほかの人には見せないでください。',11.5,326,NL,18)+btn('moveCopy',32,208,326,46,'コードをコピー','primary',18)
 +panel(16,288,358,236)+T(32,318,'ほかの端末のデータを読み込む',15)+btn('moveLoad',32,460,326,46,'読み込む','teal',18)+T(195,548,'読み込むと、この端末の今のデータは置きかわります',11,NL,'middle',{w:800})+btn('delPage',32,566,326,44,'データを消すページを開く','navy',14));
 page('move','会員登録とデータ','tab:4',-1,104,640+y0,b);const box=$('#move .zin');const a=(top,id,ro,ph)=>{const t=document.createElement('textarea');t.id=id;t.className='inp area';t.readOnly=ro;t.placeholder=ph;t.spellcheck=false;t.setAttribute('aria-label',ph||'引き継ぎコード');t.style.cssText=`left:32px;top:${top}px;width:326px;height:${ro?66:106}px`;box.append(t);return t};a(132+y0,'mvOut',true,'').value=exportCode();makeCodePic().then(()=>{const t=$('#mvOut');if(t&&P.pic)t.value=exportCode()});field(a(336+y0,'mvIn',false,'ここにコードを貼りつける'),'引き継ぎコードを貼りつけてください')}

/* ---------- 利用規約・プライバシー ---------- */
const LEGAL=[['利用規約','h'],['このゲームについて','t'],['ギアドラフトは、無料で遊べるゲームです。会員登録をしなくても、ゲストで遊べます。現金で買うものはなく、コインとジェムはゲームの中だけで使えます。現金や物との交換はできません。'],
 ['お願い','t'],['ほかの人がいやな気持ちになる名前を使わないでください。名前を変えられるのは、30日に1回です。プログラムを書きかえて対戦のじゃまをしたり、サーバーに大量の通信を送ったりしないでください。'],
 ['変更と終了','t'],['内容を変えたり、サービスを休んだり終えたりすることがあります。データが消えたときに元に戻すことはできないので、大切なデータは、会員登録をするか、「会員登録とデータ」のコードを控えておいてください。書きかえた記録は、元に戻すことがあります。'],
 ['通報','t'],['いやな名前や画像、ずるをする人がいたら、レースの結果、ルーム、フレンド、ランキングの画面にある「通報・ブロック」から知らせてください。相手の名前、フレンドID、アイコンの画像、理由、場所と、通報した人の名前とフレンドIDを、運営者が読むためにFirestoreに保存します。通報したことは、相手には知らせません。'],
 ['ブロック','t'],['「通報・ブロック」から、相手をブロックできます。同じルームに入らなくなり、申請と招待も届かなくなり、ランキングでは名前をかくします。相手には知らせません。フレンドの画面の「ブロックした相手」で、いつでも解除できます。'],
 ['使っている素材','t'],['観客の人物は、Microsoft Rocketbox(Copyright (c) 2020 Microsoft、MIT License)の3Dデータから作りました。'],
 ['プライバシー','h'],['端末に保存するもの','t'],['名前、レーサーの絵、アイコンにした画像、レベル、持ちもの、記録、設定、フレンドとブロックした相手の一覧。会員でない人の記録は、お使いのブラウザの中だけに保存します。ブラウザのデータを消すと、いっしょに消えます。'],
 ['会員登録をしたとき','t'],['メールアドレスとパスワードは、GoogleのFirebaseが預かります。このゲームの運営者にパスワードは見えません。メールアドレスは、問い合わせや通報に対応するために、名前といっしょにFirestoreにも保存し、運営者が見ることがあります。ほかのプレイヤーには見せません。名前、アイコンにした画像、レベル、持ちもの、記録、設定、フレンドとブロックした相手の一覧は、GoogleのFirestoreに保存し、運営者が見ることがあります。'],
 ['データの削除','t'],['設定の「会員登録とデータ」にある「会員をやめる」を押すと、登録とサーバーの記録を消します。ゲームを開かずに、'+location.host+'/delete のページからも消せます。ゲストの方の、端末の記録とランキングの記録も、このページで消せます。通報の記録は、対応のために残します。'],
 ['サーバーに送るもの','t'],['オンラインで遊ぶときに、名前、レーサーの絵、フレンドID、選んだコースとパーツ、ハンドルとブーストの操作を送ります。会員は、ゲームの記録も自動で送ります。対戦相手とフレンドに見えるのは、このうち名前、絵、順位、タイムです。対戦が終わると、サーバーから消えます。'],
 ['アイコンにした画像','t'],['切りぬいて小さくした画像だけを使い、元の写真は送りません。オンラインの間、おたがいにフレンドになっている人にだけ見せます。ほかの対戦相手とランキングには、えらんだレーサーの絵が出ます。ほかの人の写真や、人がいやな気持ちになる画像は使わないでください。'],
 ['ランキング','t'],['試走を完走すると、名前、絵、コースごとのいちばん速いタイムが「みんな」のランキングに載り、Firestoreに保存されます。確かめるために、使ったマシンと操作も送ります。会員をやめるか、上の削除のページで消すと、ランキングからも消えます。'],
 ['使っていないもの','t'],['広告、行動の追跡、クッキー、位置情報、カメラ、マイクは使っていません。文字の表示にGoogle Fontsを、会員の記録にFirebaseを、公開にRenderを使っており、接続元の情報がそれぞれに伝わります。'],
 ['お子さまへ','t'],['13さいより下の人は、会員登録をおうちの人にしてもらってください。名前には、本名や学校の名前を入れないでください。チャットの機能はありません。']];
function drawLegal(){let y=14,b='';for(const[s,k]of LEGAL){if(k==='h'){y+=10;b+=R(16,y,358,40,12,'url(#rb)',st(WH,1,.15))+T(32,y+27,s,17,WH,'start',{D:1});y+=64}else if(k==='t'){b+=T(24,y+1,s,14.5,YE);y+=24}else{const l=wrap(s,12.5,338);b+=l.map((x,i)=>T(24,y+i*21,x,12.5,'#D6D8DB','start',{w:800})).join('');y+=l.length*21+16}}page('legal','規約とプライバシー','tab:4',-1,104,y+30,b)}

/* ---------- レースのあと ---------- */
function afterRace(rank){const out=[],me=Rc.view[Rc.you],fin=Rc.race.cars.find(c=>c.seat===Rc.you).fin;P.stat.races++;if(rank===1)P.stat.wins++;
 let bonus=0,n=0;for(const s of Logic.SLOTS){const c=me.parts[s],v=c?learn(c.partId,c.rarity):0;if(v){bonus+=v;n++}}if(n)out.push(`新しいパーツ ${n}つ +${bonus}`);const cn=Rc.race.course;
 if(fin){const d=new Date(),was=P.best.filter(b=>b.c===cn)[0];P.best.push({c:cn,t:fin,r:rank,d:`${d.getMonth()+1}月${d.getDate()}日`,p:Object.fromEntries(Logic.SLOTS.map(s=>[s,[me.parts[s].partId,me.parts[s].rarity]]))});P.best.sort((a,b)=>a.t-b.t);P.best=P.best.filter((b,i)=>P.best.slice(0,i).filter(x=>x.c===b.c).length<1);if(was&&fin<was.t)out.unshift('自己ベスト更新')}
 if(G0.last==='rank'){const a=rankOf(P.rp),an=rankName(P.rp),v=rpOf(P.rp)[rank-1];P.rp=Math.max(0,P.rp+v);const b=rankOf(P.rp);P.rank=b.id;out.push(v>0&&rankName(P.rp)!==an?rankName(P.rp)+' にあがりました':`ランク ${v>0?'+':''}${v}`);if(b.p>a.p&&!(P.top>=b.p)){addMail({ic:'ランキング',t:b.n+'ランクになりました',b:`おめでとうございます。${b.n}ランクに上がりました。ごほうびを受け取ってください。`,coin:b.coin,gem:b.gem})}P.top=Math.max(P.top||0,a.p,b.p)}
 if(G0.last==='gp'||G0.last==='cup'){const r=new Logic.Race(Rc.race.machines,Rc.race.course,Rc.race.laps,Rc.race.seed);for(const i of Rc.race.inputs)r.addInput({...i});while(!r.done()&&r.tick<12000)r.step();if(G0.last==='gp')gpScore(r.order());else out.unshift(Cup.score(r.order()))}
 if(rank===1)setTimeout(()=>confetti(60,260),200);out.push(...countRace(rank));return out}

/* ---------- 操作 ---------- */
const DRAW={garage:drawGarage,shop:drawShop,ranking:drawRank,gp:drawGp,mail:drawMail,friends:drawFriends,move:drawMove,legal:drawLegal};
const refresh=()=>{if(DRAW[cur])DRAW[cur]();else if(cur==='home')drawHome()};
function go(id,dir=1){Paint.close();DRAW[id]();show(id,dir);tabPop()}
const sendProfile=()=>{Net.raw({type:'profile',name:P.name,avatar:P.avatar,flame:P.flame,cars:myBodies(),paint:P.paint});Fr.hello();lookSave()};
// 名前やアイコンを変えたら、1分を待たずに会員の記録へ保存する
const myLook=()=>({name:P.name,avatar:P.avatar,pic:P.pic,picOn:P.picOn});let lookT=0,lookWas=JSON.stringify(myLook());
function lookSave(){const s=JSON.stringify(myLook());if(s===lookWas)return;lookWas=s;clearTimeout(lookT);lookT=setTimeout(()=>{if(!Acct.me)return;if(Dev.s.on)Acct.look(myLook());else Acct.sync(true)},500)}
function goTab(i){const T0=['garage','shop','home','ranking','settings'],id=T0[i],from=T0.indexOf(cur);if(cur===id)return;if(i===2){drawHome();show('home',-1);tabPop();return}if(i===4){drawSettings();show('settings',cur==='move'||cur==='legal'?-1:1);tabPop();return}if(i===0)gCar=P.car;if(i===3)loadBoard();go(id,from>=0&&i<from?-1:1)}
function actMore(k,v){if(actDepth(k,v))return;switch(k){
 case'shopR':shopR=+v;drawShop();break;case'gTab':gTab=+v;drawGarage();break;case'gCar':gCar=+v;drawGarage();Room.bump=1.2;break;
 case'gMove':{const l=cord();actMore('gCar',l[(l.indexOf(gCar)+ +v+l.length)%l.length])};break;case'paint':case'ptK':case'ptF':case'ptSw':case'ptBase':case'ptOk':case'ptNo':Paint.act(k,v);break;case'gUse':P.car=gCar;save();drawGarage();toast('ホームに飾りました');break;case'gSee':gCar=+v;gTab=0;go('garage',-1);break;
 case'av2':if(+v===5){if(!P.pic||P.picOn){Face.open();break}P.picOn=1}else{P.avatar=+v;P.picOn=0}save();sendProfile();drawGarage();break;case'part':partModal.r='SSR';partModal(v);break;case'pRar':partModal.r=v;partModal(partModal.id);break;
 case'box':if(P.box!==today()){P.box=today();P.coins+=300;P.gems+=5;save();drawShop();gotModal('無料ボックス','300 コイン と 5 ジェム','SR',boxArt(140,328,1.1,true),'また明日、開けてください')}break;
 case'buy':{const[a,i]=v.split(':');buyModal(a,+i);break}case'buyGo':buyModal.go();break;case'use':{const[a,i]=v.split(':');P[a]=+i;save();sendProfile();drawShop();break}
 case'shop':closeModal();if(cur!=='shop')go('shop',1);$('#shop .scroll').scrollTo({top:(v==='gem'?drawShop.gem-10:v==='coin'?drawShop.gem-200:0)*(1+EX/242),behavior:'smooth'});break;
 case'rCs':courseModal('rank');break;case'rC':if($('#modal').classList.contains('on'))closeModal();rC=+v;board=rTab?board:[];loadBoard();drawRank();if($('#ranking .scroll'))$('#ranking .scroll').scrollTop=0;break;case'rTab':rTab=+v;if(!rTab)loadBoard();drawRank();break;case'reBoard':loadBoard();break;case'rkP':rkModal(+v);break;case'rkGo':rkRun();break;case'rkSee':rkRun(1);break;
 case'cup':cupK=-1;go('ladder');break;case'cupK':cupK=+v;drawCup();break;case'cupGo':Cup.go(v);break;case'cupNo':toast('前のカップで優勝すると開きます');break;case'cupNext':Cup.next();break;case'rankTa':P.taC=+v;save();go('ta');break;case'rank':start('rank');break;
 case'gp':go('gp');break;case'gpGo':start('gp');break;case'gpNext':goHome('gp');gpEnd();break;
 case'mails':go('mail');break;case'mail':mailModal(v);break;case'mailGet':mailGet(P.mails.filter(m=>m.id==v));break;case'mailAll':mailGet(P.mails);break;
 case'friends':go('friends');Fr.poll();break;case'copyId':copy(P.id,'IDをコピーしました');break;
 case'frAsk':{const id=$('#fid').value;if(!/^\d{4}-\d{4}$/.test(id))toast('8けたのIDを入れてください');else if(id===P.id)toast('自分のIDです');else if(P.friends.some(f=>f.id===id))toast('もうフレンドです');else Net.connect().then(ok=>ok?Net.raw({type:'frAsk',id}):toast('サーバーにつながっていません'));break}
 case'frYes':case'frNo':Note.drop('ask',v);Net.connect().then(ok=>ok?Net.raw({type:k,id:v}):toast('サーバーにつながっていません'));break;case'noteX':Note.hide();break;case'invNo':Note.drop('inv',v);break;
 case'frJoin':{const n=Note.l.find(n=>n.k==='inv'&&n.code===v);if(n)Note.drop('inv',n.id);closeModal();start('join',{code:v});break}case'frInv':frInvite(v);break;
 case'frMenu':{const f=P.friends.find(f=>f.id===v);if(f)modal(290,262,avatar(friendFace(f),161,306,.57)+T(195,398,f.name+'さん',16,WH,'middle',{e:sq(f.name+'さん',16,300)})+btn('frOut:'+v,44,416,145,48,'フレンドから外す','navy',14)+btn('repF:'+v,201,416,145,48,'通報・ブロック','navy',14)+btn('close',44,476,302,52,'もどる','primary'));break}
 case'frOut':{const f=P.friends.find(f=>f.id===v);if(f)modal(310,216,avatar(friendFace(f),161,326,.57)+T(195,420,f.name+'さんをフレンドから外しますか?',14,WH,'middle',{e:sq(f.name+'さんをフレンドから外しますか?',14,300)})+btn('close',44,444,145,52,'やめる','primary')+btn('frDel:'+v,201,444,145,52,'外す','navy'));break}
 case'gacha':go('gacha');break;case'ga':if(P.gems<gaCost(+v))lackModal();else if(+v===10)modal(296,220,T(195,340,'ジェムを270使って、10回引きますか',16,WH,'middle',{D:1})+T(195,370,`のこりは ${fmt(P.gems-270)} ジェムになります`,12,NL,'middle',{w:800})+btn('close',44,436,145,52,'やめる','navy')+btn('gaDo:10',201,436,145,52,'引く','primary')+closeX(296));else Gacha.draw(1);break;case'gaDo':Gacha.draw(+v);break;case'gaNext':Gacha.next();break;case'gaAll':Gacha.all();break;case'gaEnd':Gacha.close();break;
 case'rep':Rep.open();break;case'repP':{const s=Rep.l().find(s=>s.seat===+v);if(s)Rep.pick(s);break}case'repF':{const f=P.friends.find(f=>f.id===v)||Note.l.find(n=>n.id===v);if(f)Rep.pick({id:f.id,name:f.name});break}case'repR':Rep.why();break;case'repB':Rep.ban();break;case'repY':Rep.block();break;case'rkRep':{const r=rkModal.r;if(r)Rep.pick({name:r.name,rk:{c:rC,t:r.t,name:r.name}});break}case'blkL':Rep.list();break;case'blkX':{const b=P.blocks[+v];if(!b)break;P.blocks.splice(+v,1);save();Net.raw({type:'frUnb',k:b.k,id:b.i});if(cur==='friends')drawFriends();Rep.list();toast((b.n||'相手')+'さんの解除をしました');break}case'repW':Rep.send(+v);break;case'repX':Rep.end();break;
 case'frDel':closeModal();Net.raw({type:'frDel',id:v});P.friends=P.friends.filter(f=>f.id!==v);Fr.on.delete(v);save();drawFriends();break;
 case'invite':invitePick();break;case'invLine':Inv.line();break;case'invCopy':Inv.copy();break;case'invGo':Inv.join();break;case'invX':Inv.end();closeModal();break;case'pickBack':invitePick.on=false;if(G0.room)lobby();else closeModal();break;
 case'move':go('move');break;case'legal':go('legal');break;case'delPage':window.open('/delete','_blank','noopener');break;case'moveCopy':copy(exportCode(),'コードをコピーしました');break;
 case'moveLoad':{const r=importCode($('#mvIn').value);if(!r){toast('コードが正しくないようです');break}actMore.data=r;modal(290,250,avatar(r.picOn?r.pic:r.avatar,161,306,.57)+T(195,402,`${r.name}  Lv.${r.level}`,17,WH,'middle')+T(195,426,importCode.cut?'アイコンの画像は読めませんでした。ほかは読みこめます':'このデータに置きかえますか?',12.5,importCode.cut?YE:NL,'middle',{w:800})+btn('close',44,456,145,52,'やめる','navy')+btn('moveGo',201,456,145,52,'置きかえる','primary'));break}
 case'moveGo':Object.assign(P,actMore.data);save();location.reload();break;case'mem':Acct.open(v);break;case'memOut':Acct.out();break;case'memNow':Acct.sync(true).then(ok=>{toast(ok?'保存しました':'保存できませんでした');drawMove()});break}}
Acct.init({state:pickSave,adopt(o){const r=cleanSave(o);if(!r)return;Object.assign(P,r);save();save.off=true;location.reload()},safe:()=>cur!=='race'&&cur!=='draft'&&!G0.room,paused:()=>!!Dev.s.on||!!save.off,toast,changed(){if(cur==='move'&&!document.getElementById('mem'))drawMove()},first:'mr_first',guest:1,legal:LEGAL,shown(){const e=document.getElementById('load');return!e||e.classList.contains('out')},art:'<img src="'+av('assets/icon/logo.webp')+'" alt="ギアドラフト"><img class="car" src="'+av('assets/pic/lineup.webp')+'" alt=""><b>'+(Inv.now?'ゲストのままでも、招待された<br>ルームに入れます':'登録すると記録が自動で保存され、<br>ほかの端末でも続きから遊べます')+'</b>',
 about:o=>`${o.name}  Lv.${o.level}  コイン ${fmt(o.coins)}`,
 theme:{shade:'rgba(8,9,11,.9)',gate:'linear-gradient(rgba(16,18,20,.38),rgba(16,18,20,.88)),url(assets/pic/bg0.webp) center/cover #101214',card:'#1C1F23',ink:'#FFFFFF',mute:'#A9ADB3',line:'#3A3F45',field:'#0B0D0F',main:'#FFC629',mainInk:'#111315',r:0,sub:'#3A3F45',subInk:'#FFFFFF',bad:'#E8403A',link:'#FFC62E',font:"'Noto Sans JP',sans-serif"}});
setInterval(()=>Fr.poll(),8000);
setInterval(()=>{if(cur==='home'){const[a,b]=gpText(),e=$('#gpA'),f=$('#gpB');if(e&&e.textContent!==a)e.textContent=a;if(f&&f.textContent!==b)f.textContent=b}if(cur==='gp'&&!$('#modal').classList.contains('on'))drawGp()},30000);
