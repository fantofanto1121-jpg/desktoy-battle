// 会員の記録の検査。前にサーバーへ保存した記録とくらべて、遊んで増えるはずのない分を取りのぞく。
// 値段や賞品の表は、画面のプログラムの /*@rules*/ から /*@end*/ までをそのまま使う。
'use strict';
const fs=require('fs'),path=require('path'),read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const RELEASE=Date.UTC(2026,11,18),DAY=864e5,dayOf=t=>Math.floor((t+9*36e5)/DAY),weekOf=t=>Math.floor((t+9*36e5-4*DAY)/(7*DAY));
// 回数では確かめられない分の上限。日ごと: 無料ボックス300、ミッション900。週ごと: ミッション7500、グランプリ7500。はじめ: ランクの賞品
const DAYC=1700,DAYG=20,WEEKC=15500,WEEKG=170,LIFEC=8000,LIFEG=160,RACE_S=45,TA_S=17,BANK=30*3600;
module.exports=Logic=>{
 const src=['assets/screens.js','assets/depth.js'].flatMap(f=>[...read(f).matchAll(/\/\*@rules\*\/([\s\S]*?)\/\*@end\*\//g)].map(m=>m[1])).join('\n');
 const defS=/const DEF=(\{.*\});/.exec(read('index.html'))[1],DEF=()=>new Function('return '+defS)();
 const ASSETS=new Proxy({},{get:(_,k)=>/^UIアイコン\/[^\s<>"'&]{1,12}$/.test(String(k))});
 const make=new Function('Logic','P','DEF','ASSETS',src+';return{cleanSave,CUPS,GA,gaCost,gaRoll,CARS,FLAMES,RINGS,NEWC,RARS,CNT,ACH,ACR,nameNext,MEDT,MEDR,MLV,mlv,bodyCol,rankOf}');
 const rules=P=>make(Logic,P,DEF(),ASSETS),big=(a,b)=>Math.max(a||0,b||0),sum=o=>Object.values(o).reduce((a,v)=>a+v,0);
 // 2026年12月20日より前は、レベル24、ゴールド、12450コインで始まっていた。その記録で登録する人は、1月末まで前のはじまりから数える
 const OLD={level:24,exp:640,coins:12450,gems:320,rp:1180,top:1000},OLDEND=Date.UTC(2027,0,31);
 const base=(old)=>{const d=DEF(),P={...d,uid:'',car:0,cars:[0,1,2],flame:0,flames:[0],ring:0,rings:[0],best:[],stat:{races:0,wins:0,gp:0},rp:0,gp:null,friends:[],box:'',mails:[],col:{},cnt:{},ta:{},use:{},ach:{},md:null,mw:null,title:'',taC:0,taP:null,top:0,...(old?OLD:{})};for(const p of Logic.PARTS)P.col[p.id]=p.slot==='body'&&!Logic.garage().includes(p.id)?0:3;rules(P).bodyCol(P.col);return P};
 const expAll=(lv,e)=>{let s=e;for(let i=0;i<lv;i++)s+=Logic.need(i);return s};
 return(was,inp,now)=>{const old=!was&&now<OLDEND&&inp&&inp.level>=24,o=was?was.state:base(old),R=rules(o),fixed=[],no=w=>{if(!fixed.includes(w))fixed.push(w)},m=was?{...was.meta}:{bank:60,day:dayOf(RELEASE),week:weekOf(RELEASE),c:0,g:0,wc:0,wg:0,lc:old?11000:LIFEC,lg:old?270:LIFEG,v:1};
  const n=R.cleanSave(inp);if(!n)return{state:o,meta:m,fixed:['形']};const Q=rules(n),t0=was?was.t:RELEASE;
  // 名前は30日に1回。時刻はサーバーの時計で決める(端末との時計のずれは1時間まで見のがす)
  if(!was)n.nameT=Math.min(n.nameT,now);else if(n.name===o.name)n.nameT=o.nameT||0;else if(now<R.nameNext(o)-36e5){no('名前');n.name=o.name;n.nameT=o.nameT}else n.nameT=now;
  // 遊べた時間の貯金。レースと試走の回数は、この時間の分まで
  m.bank=Math.min(BANK,m.bank+Math.max(0,now-t0)/1000);const d=dayOf(now)-m.day,w=weekOf(now)-m.week;
  if(d>0){m.c=DAYC*Math.min(d,30)+Math.min(m.c,DAYC);m.g=DAYG*Math.min(d,30)+Math.min(m.g,DAYG);m.day=dayOf(now)}else if(!was){m.c=DAYC;m.g=DAYG}if(w>0){m.wc=WEEKC*Math.min(w,5);m.wg=WEEKG*Math.min(w,5);m.week=weekOf(now)}else if(!was){m.wc=WEEKC;m.wg=WEEKG}
  // 減らない記録
  for(const k of R.CNT)n.cnt[k]=big(n.cnt[k],o.cnt[k]);for(const p of Logic.PARTS)n.use[p.id]=big(n.use[p.id],o.use[p.id]);for(const a of R.ACH)n.ach[a.id]=big(n.ach[a.id],o.ach[a.id]);
  for(const p of Logic.PARTS)n.col[p.id]|=o.col[p.id]||0;for(const k of['cars','flames','rings'])n[k]=[...new Set([...o[k],...n[k]])];n.top=big(n.top,o.top);for(const k in o.ta){const a=n.ta[k];if(!a)n.ta[k]=o.ta[k];else a.m=big(a.m,o.ta[k].m)}
  const D=k=>n.cnt[k]-(o.cnt[k]||0);let r=D('race'),a=D('ta'),cost=r*RACE_S+a*TA_S;
  const back=(...ks)=>{for(const k of ks)n[k]=o[k]};
  if(cost>m.bank+RACE_S){no('回数');back('cnt','use','ach','col','cars','flames','rings','ta','best','stat','level','exp','rp','top','coins','gems','title','rank','car','flame','ring','ga','tn');return{state:n,meta:m,fixed}}
  m.bank=Math.max(0,m.bank-cost);
  // 1回ごとの数の上限
  const cap=(k,x)=>{const top=(o.cnt[k]||0)+x;if(n.cnt[k]>top){n.cnt[k]=top;no(k)}};cap('win',r);cap('top2',r);cap('match',r);cap('humble',r);cap('gp',Math.ceil(r/3)+1);for(const k of['boost','perfect','drift','trick','smash'])cap(k,(r*3+a)*40);
  if(sum(Object.fromEntries(Logic.COURSES.map((_,i)=>[i,D('win'+i)])))>r){no('コース');Logic.COURSES.forEach((_,i)=>n.cnt['win'+i]=o.cnt['win'+i]||0)}
  if(sum(n.use)-sum(o.use)>r*4){no('熟練度');n.use=o.use}n.stat={races:Math.min(big(n.stat.races,o.stat.races),n.cnt.race),wins:Math.min(big(n.stat.wins,o.stat.wins),n.cnt.win),gp:Math.min(big(n.stat.gp,o.stat.gp),n.cnt.gp)};
  // 試走のメダルは、そのタイムで走ったときだけ
  for(const k in n.ta){const x=n.ta[k],om=o.ta[k]&&o.ta[k].m||0;if(x.m>om){const ok=x.t>=R.MEDT[k][3]-2.6&&a>0?R.MEDT[k].filter(t=>x.t<=t).length:was?0:n.cnt.ta>0&&!x.t?x.m:0;if(ok<x.m){no('メダル');x.m=Math.max(om,ok)}}}
  // 図鑑: レースで使った4つまで。持っていない車のボディは載らない
  {let c=0;for(const p of Logic.PARTS)for(const b of[1,2,4,8])if(n.col[p.id]&b&&!((o.col[p.id]||0)&b))c++;if(c>r*4+Math.ceil(r/3)+1){no('図鑑');n.col={...o.col}}}
  // 実績: 条件を満たした段まで
  for(const x of R.ACH){const v=Q.ACH.find(q=>q.id===x.id);let k=n.ach[x.id];while(k>(o.ach[x.id]||0)&&v.f()<v.n[k-1])k--;if(k<n.ach[x.id]){no('実績');n.ach[x.id]=k}}
  for(const[k,L]of[['flames',R.FLAMES],['rings',R.RINGS]])n[k]=n[k].filter(i=>{if(o[k].includes(i)||!L[i].un)return true;const ok=R.ACH.some(x=>x.un&&x.un[1]+'s'===k&&x.un[2]===i&&n.ach[x.id]>x.un[0]);if(!ok)no('賞品');return ok});
  // レベルとランク
  if(expAll(n.level,n.exp)>expAll(o.level,o.exp)+120*r){no('レベル');n.level=o.level;n.exp=o.exp+70*r;while(n.exp>=Logic.need(n.level)){n.exp-=Logic.need(n.level);n.level++}}
  if(n.rp>o.rp+30*D('match')){no('ランク');n.rp=o.rp+10*D('match')}n.rank=R.rankOf(n.rp).id;n.top=Math.min(n.top,big(o.top,R.rankOf(big(o.rp,n.rp)).p+30*D('match')));
  // お金: 増えてよい分 - 使った分
  let inC=300*r+40*a,inG=10*Math.max(0,n.level-o.level),outC=0,outG=0;
  for(const p of Logic.PARTS){for(let i=0;i<4;i++)if(n.col[p.id]>>i&1&&!((o.col[p.id]||0)>>i&1))inC+=R.NEWC[R.RARS[i]];const lv=u=>R.MLV.filter(v=>(u||0)>=v).length;for(let i=lv(o.use[p.id])+1;i<=lv(n.use[p.id]);i++)inC+=100*i}
  for(const k in n.ta)for(let i=o.ta[k]&&o.ta[k].m||0;i<(n.ta[k].m||0);i++){inC+=R.MEDR[i].coin;inG+=R.MEDR[i].gem||0}
  for(const x of R.ACH)for(let i=o.ach[x.id]||0;i<n.ach[x.id];i++){inC+=R.ACR[i].coin;inG+=R.ACR[i].gem||0}
  // 勝ち上がり戦: 優勝するには、そのぶんの1位が要る
  {const ow=o.tn?o.tn.won:0;n.tn.won=big(n.tn.won,ow);if(n.tn.won-ow>D('win')){no('勝ち上がり');n.tn.won=ow+Math.max(0,D('win'))}for(let i=ow;i<n.tn.won;i++){inC+=R.CUPS[i].coin;inG+=R.CUPS[i].gem||0}}
  const poolC=()=>m.c+m.wc+m.lc,poolG=()=>m.g+m.wg+m.lg,got=[],free={cars:new Set(),flames:new Set(),rings:new Set()};
  // ガチャ: 前の続きから同じ回数だけ引きなおし、当たった品と、かぶったときのコインを決める。
  // o は車が当たる形だったころの回数。まだ記録にない人からは、2027年1月末まで受け取り、そのあとは変えられない
  {const og=o.ga,ng=n.ga;if(!ng)n.ga=og||null;else{const s=og?og.s:ng.s,k=ng.n-(og?og.n:0),cost=k>0?R.gaCost(k):0;const go=og&&og.o!==undefined?og.o:now<OLDEND?Math.max(og?og.n:0,Math.min(ng.n,ng.o)):og?og.n:0;// h は隠しカーが入る前に引いた回数。決め方は o と同じ
   const gh=og&&og.h!==undefined?og.h:now<OLDEND?Math.max(og?og.n:0,Math.min(ng.n,ng.h??ng.n)):og?og.n:0;let g={...(og||{s,n:0,p:0}),o:go,h:gh};
   if(k<0||k>2000||cost>o.gems+inG+poolG())no('ガチャ');else{for(let i=0;i<k;i++){const x=R.gaRoll(g),f=free[x.k];g=x.g;if(o[x.k].includes(x.i)||f.has(x.i))inC+=R.GA.dup[R.RARS[x.q]];else f.add(x.i)}outG+=cost;for(const q in free)n[q]=[...new Set([...n[q],...free[q]])]}n.ga=g}}
  for(const[k,L]of[['cars',R.CARS],['flames',R.FLAMES],['rings',R.RINGS]])for(const i of n[k])if(!o[k].includes(i)){const c=L[i];if(c.un||free[k].has(i))continue;if(c.ga){no('ガチャの品');n[k]=n[k].filter(v=>v!==i);continue}outC+=c.coin||0;outG+=c.gem||0;got.push([k,i,c])}
  const left=()=>{const g=o.gems+inG+poolG()-outG,c=o.coins+inC+poolC()-outC;return[c+Math.max(0,g)*37.5,g]};
  while(got.length&&(left()[0]<0||left()[1]<0)){const g=left()[1]<0,j=got.findIndex(x=>g?x[2].gem:x[2].coin);const[k,i,c]=got.splice(j<0?0:j,1)[0];no('買いもの');n[k]=n[k].filter(v=>v!==i);outC-=c.coin||0;outG-=c.gem||0}
  // ジェムはコインに替えられる(いちばん得な替え方で 1 につき 37.5)。上限をこえた分は、確かめられた額まで戻す
  const use=(need,ks)=>{need=Math.max(0,need);for(const k of ks){const x=Math.min(m[k],need);m[k]-=x;need-=x}},hardG=o.gems+inG-outG,hardC=o.coins+inC-outC;
  if(n.gems>hardG+poolG()){no('ジェム');n.gems=Math.max(0,hardG)}use(n.gems-hardG,['g','wg','lg']);
  const spare=Math.max(0,hardG-n.gems)*37.5;if(n.coins>hardC+spare+poolC()+poolG()*37.5){no('コイン');n.coins=Math.max(0,Math.floor(hardC+(fixed.includes('ジェム')?0:spare)))}
  {const c=n.coins-hardC-spare,g=Math.ceil(Math.max(0,c-poolC())/37.5);use(c,['c','wc','lc']);use(g,['g','wg','lg'])}
  if(!n.cars.includes(n.car))n.car=0;if(!n.flames.includes(n.flame))n.flame=0;if(!n.rings.includes(n.ring))n.ring=0;
  // まだ受け取っていないメールの賞品は、決まった額まで
  for(const x of n.mails)if(!x.got&&(x.coin>5000||x.gem>100)){no('メール');x.coin=Math.min(x.coin,5000);x.gem=Math.min(x.gem,100)}
  return{state:n,meta:m,fixed}}};
