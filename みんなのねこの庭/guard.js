// 会員の記録の検査。前にサーバーへ保存した記録とくらべて、遊んで増えるはずのない分を取りのぞく。
// 目標や賞品の表は、画面のプログラムの /*@rules*/ から /*@end*/ までをそのまま使う。
'use strict';
const fs=require('fs'),path=require('path'),read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const RELEASE=Date.UTC(2026,11,18),DAY=864e5,dayOf=t=>Math.floor((t+9*36e5)/DAY);
// 回数では確かめられない分の、1日の上限。ごほうび50、おねがい250、友だちの庭でもらう分と、友だちが置いてくれた物の分600
const DAYN=900,DAYG=4,BANK=14*3600,VISIT=100,GIFT=20;
module.exports=Logic=>{
 const src=['assets/screens.js','assets/collect.js'].flatMap(f=>[...read(f).matchAll(/\/\*@rules\*\/([\s\S]*?)\/\*@end\*\//g)].map(m=>m[1])).join('\n');
 const defS=/const DEF=(\{.*\});/.exec(read('index.html'))[1],DEF=()=>new Function('return '+defS)();
 const make=new Function('Logic','P','ownG',src+';return{cleanSave,GOALS,PRIZE}'),rules=P=>make(Logic,P,()=>P.garden);
 const base=()=>({...DEF(),uid:'',garden:Logic.defaultGarden(RELEASE),friends:[],box:'',nick:{},goal:{},cnt:{},day:{}});
 const sum=o=>Object.values(o||{}).reduce((a,v)=>a+v,0),expAll=g=>{let s=g.exp;for(let i=1;i<g.level;i++)s+=Logic.need(i);return s};
 const pend=(g,k)=>g.gifts.reduce((a,x)=>a+x[k],0)+g.mail[k],things=s=>{const r={...s.inventory};for(const p of s.garden.placed)r[p.itemId]=(r[p.itemId]||0)+1;return r};
 return(was,inp,now)=>{const o=was?was.state:base(),fixed=[],no=w=>{if(!fixed.includes(w))fixed.push(w)},m=was?{...was.meta}:{bank:300,day:dayOf(RELEASE),n:DAYN,g:DAYG,cn:GIFT*4,cg:3,cx:60,v:1};
  if(!inp||typeof inp!=='object'||!inp.garden)return{state:o,meta:m,fixed:['形']};const n=rules(o).cleanSave(inp);if(!n)return{state:o,meta:m,fixed:['形']};const Q=rules(n),g=n.garden,og=o.garden;
  m.bank=Math.min(BANK,m.bank+Math.max(0,now-(was?was.t:RELEASE))/1000);const d=dayOf(now)-m.day;if(d>0){m.n=DAYN*Math.min(d,30)+Math.min(m.n,DAYN);m.g=DAYG*Math.min(d,30)+Math.min(m.g,DAYG);m.day=dayOf(now)}
  // ねこの来訪は、ならして100秒に1ぴきまで。閉じている間の分は14時間ぶんまでためておける
  let D=0;for(const c of Logic.CATS){const a=og.visits[c.id]||0;if((g.visits[c.id]||0)<a)g.visits[c.id]=a;D+=(g.visits[c.id]||0)-a}
  if(D*VISIT>m.bank+300){no('来訪');g.visits={...og.visits};D=0}m.bank=Math.max(0,m.bank-D*VISIT);
  m.cn+=GIFT*D;m.cg+=.3*D;m.cx+=10*D;
  {const x=expAll(g)-expAll(og);if(x>m.cx){no('レベル');g.level=og.level;g.exp=og.exp}else m.cx-=Math.max(0,x)}
  for(const k of['pet','photo','gift','place'])n.cnt[k]=Math.max(n.cnt[k]||0,o.cnt[k]||0);
  // 目標: 条件を満たした段まで
  let inN=0,inG=0;for(const x of Q.GOALS){const a=o.goal[x[0]]||0;let k=Math.max(n.goal[x[0]]||0,a);const v=x[4]();while(k>a&&v<x[3][k-1]){k--;no('目標')}if(k)n.goal[x[0]]=k;else delete n.goal[x[0]];for(let i=a;i<k;i++){inN+=Q.PRIZE[i][0];inG+=Q.PRIZE[i][1]}}
  // 増えた物は、買った分
  const A=things(o),B=things(n);let outN=0,outG=0;const got=[];for(const i of Logic.ITEMS){const x=(B[i.id]||0)-(A[i.id]||0);for(let j=0;j<x&&j<2000;j++)got.push(i);if(x>0)i.currency==='gold'?outG+=x*i.price:outN+=x*i.price}
  // 持っているお金に、まだ受け取っていないおみやげも足してくらべる
  const W=(s,k)=>s[k]+pend(s.garden,k),R=67.5,poolN=()=>m.n+m.cn,poolG=()=>m.g+Math.floor(m.cg),hN=()=>W(o,'niboshi')+inN-outN,hG=()=>W(o,'gold')+inG-outG;
  const drop=i=>{if(n.inventory[i.id]>0){if(!--n.inventory[i.id])delete n.inventory[i.id]}else{const j=g.placed.map(p=>p.itemId).lastIndexOf(i.id);if(j<0)return;const[p]=g.placed.splice(j,1);for(const v of g.visitors)if(v.uid===p.uid)v.uid=null}i.currency==='gold'?outG-=i.price:outN-=i.price};
  got.sort((a,b)=>b.price-a.price);while(got.length&&(hG()+poolG()<0||hN()+poolN()+Math.max(0,hG()+poolG())*R<0)){const gold=hG()+poolG()<0,j=got.findIndex(i=>(i.currency==='gold')===gold);no('物');drop(got.splice(j<0?0:j,1)[0])}
  const use=(need,ks)=>{need=Math.max(0,need);for(const k of ks){const x=Math.min(m[k],need);m[k]-=x;need-=x}},strip=k=>{for(const x of g.gifts)x[k]=0;g.mail[k]=0};
  if(W(n,'gold')>hG()+poolG()){no('金のにぼし');strip('gold');n.gold=Math.max(0,hG())}use(W(n,'gold')-hG(),['cg','g']);
  const spare=Math.max(0,hG()-W(n,'gold'))*R;if(W(n,'niboshi')>hN()+spare+poolN()+poolG()*R){no('にぼし');strip('niboshi');n.niboshi=Math.max(0,Math.floor(hN()+(fixed.includes('金のにぼし')?0:spare)))}
  {const c=W(n,'niboshi')-hN()-spare,e=Math.ceil(Math.max(0,c-poolN())/R);use(c,['cn','n']);use(e,['cg','g'])}
  m.cn=Math.min(m.cn,GIFT*20);m.cg=Math.min(m.cg,5);m.cx=Math.min(m.cx,200);
  return{state:n,meta:m,fixed}}};
