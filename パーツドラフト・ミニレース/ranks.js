// みんなのランキング。試走の1周のタイムを、1人につきコースごとに1つ(いちばん速い記録)だけ残す。
// 端末からはタイムではなく、マシンと操作が届く。サーバーが同じ走りを計算しなおして、出たタイムを載せるので、数字の書きかえはきかない。
'use strict';
const KEEP=50;   // 走りそのもの(マシンと操作)を残す順位。一覧に載る人ぜんぶ。だれの走りとも走れて、観戦できる
const ROOM=9e5;  // 1コースの保存の大きさの上限(データベースは1つ1MBまで)。こえそうなら、下の順位から走りを外す
const MAX=200;   // 走りの版は Logic.VER(コース)。版がちがう記録は載せない
module.exports=({Logic,members})=>{
 const N=Logic.COURSES.length,B=Logic.COURSES.map(()=>new Map()),dirty=new Set(),gone=new Set();let ready=!members.on,to=null;
 const sorted=c=>[...B[c]].sort((a,b)=>a[1].t-b[1].t);
 const put=(c,uid,e)=>{const o=B[c].get(uid);if(o&&o.t<=e.t){if(o.t!==e.t)return false;let up=false;if(!o.p&&e.p){o.p=e.p;up=true}if(!o.r&&e.r&&high(uid,c)){o.r=e.r;up=true}return up}B[c].set(uid,e);let a=sorted(c);if(a.length>MAX){a=a.slice(0,MAX);B[c].clear();for(const[k,v]of a)B[c].set(k,v)}for(const[,v]of a.slice(KEEP))delete v.r;return B[c].has(uid)};
 const high=(uid,c)=>sorted(c).slice(0,KEEP).some(([k])=>k===uid);
 // 使ったパーツ(p)が残っていない人と、上位なのに走りが残っていない人(どちらも、残すようにする前の記録)。端末に、もう一度送ってもらう
 const lack=(uid,c)=>{const e=B[c].get(uid);return!!e&&(!e.p||!e.r&&high(uid,c))};
 // パーツの名前だけ。レア度は一覧に出さないので、入れない
 const ids=p=>p.map(q=>q[0]);
 const mark=(c,ms=3000)=>{dirty.add(c);if(!to){to=setTimeout(flush,ms);to.unref()}};
 // 保存する前に、今の保存分を読んで合わせる。サーバーが入れかわる間に、もう1台が足した記録を消さないため
 async function merge(){const d=await members.boards(Logic.VER);for(const c in d)if(B[c])for(const{uid,t,name,avatar,r,p}of d[c])if(!gone.has(uid)){const e={t,name,avatar},q=p||r&&ids(r.p);if(q)e.p=q;if(r)e.r=r;put(+c,uid,e)}}
 async function flush(){clearTimeout(to);to=null;if(!members.on||!ready)return;if(dirty.size)try{await merge()}catch{}for(const c of[...dirty]){dirty.delete(c);const l=sorted(c).map(([uid,e])=>({uid,...e}));let z=l.reduce((a,e)=>a+Buffer.byteLength(JSON.stringify(e))+1,0);for(let i=l.length-1;z>ROOM&&i>0;i--)if(l[i].r){z-=JSON.stringify(l[i].r).length+5;delete l[i].r}if(!await members.board(c,Logic.COURSES[c].name,Logic.VER(c),l))mark(c,30000)}}
 // 保存してある記録を読む。読めるまでは保存しない(空の一覧で消してしまわないため)
 async function load(n=0){try{await merge();ready=true;if(!n)setTimeout(()=>merge().catch(()=>{}),90000).unref();if(dirty.size)mark([...dirty][0],500)}catch(e){console.error('ランキングを読めません',e.message);setTimeout(()=>load(n+1),Math.min(300,5*2**n)*1000).unref()}}
 if(members.on)load();
 process.once('SIGTERM',()=>flush().finally(()=>process.exit(0)));
 // 走りを計算しなおす。おかしな形なら null
 function run(c,p,list){if(!Array.isArray(p)||p.length!==Logic.SLOTS.length||!Array.isArray(list)||list.length>900)return null;const parts={};
  for(const[i,s]of Logic.SLOTS.entries()){const q=p[i],b=Array.isArray(q)&&typeof q[0]==='string'&&Object.hasOwn(Logic.BY,q[0])?Logic.BY[q[0]]:null;if(!b||b.slot!==s||!Logic.RO.includes(q[1]))return null;parts[s]={partId:q[0],rarity:b.r||q[1],q:0}}
  const K=['boost','steer','dash','mode'],inputs=[];for(const q of list){if(!Array.isArray(q)||!Number.isInteger(q[0])||q[0]<0||q[0]>20000||!K[q[1]])return null;const i={seat:1,tick:q[0],kind:K[q[1]]};if(q[1]){if(!Number.isInteger(q[2])||Math.abs(q[2])>100)return null;i.val=q[2]}inputs.push(i)}
  const r=new Logic.Race([{seat:1,bot:false,parts}],c,1);r.inputs=inputs.sort((a,b)=>a.tick-b.tick);const end=Logic.TPS*150;while(!r.done()&&r.tick<end)r.step();return r.cars[0].fin}
 const ok=c=>Number.isInteger(c)&&c>=0&&c<N,place=(uid,c)=>{const l=sorted(c),i=l.findIndex(([k])=>k===uid);return i<0?null:{rank:i+1,n:l.length,t:l[i][1].t}};
 return{
  post(uid,name,avatar,c,p,list,pc){if(!ok(c))return null;gone.delete(uid);const t=run(c,p,list);if(t===null)return null;if(put(c,uid,{t,name,avatar,p:ids(p),r:{p:p.map(q=>[q[0],q[1]]),i:list.map(q=>q[1]?[q[0],q[1],q[2]]:[q[0],0]),...(k=>k?{c:k}:{})(Logic.painted({[p[0][0]]:pc})[p[0][0]])}}))mark(c);return place(uid,c)},
  // hide(会員の番号): 見る人がブロックした相手なら、名前と絵を出さない
  top(uid,c,hide=()=>false){return{list:sorted(c).slice(0,50).map(([k,v])=>k!==uid&&hide(k)?{t:v.t,name:'',avatar:0,me:false,b:1,p:v.p,r:0}:({t:v.t,name:v.name,avatar:v.avatar,me:k===uid,p:v.p,r:v.r?1:0})),mine:place(uid,c),my:B.map((b,i)=>lack(uid,i)?null:b.get(uid)?.t??null)}},
  // 走りを1つ。t(一覧に出したタイム)と name がなければ1位。まだ残っていなければ no:1、記録がなければ no:2
  who(c,t,name){if(!ok(c))return null;const e=sorted(c).find(([,e])=>e.t===t&&e.name===name);return e?e[0]:null},
  best(c,t,name,hide=()=>false){if(!ok(c))return{no:2};const l=sorted(c),k=t===undefined?0:l.findIndex(([,e])=>e.t===t&&e.name===name),e=l[k]&&l[k][1];return!e?{no:2}:e.r?{rank:k+1,t:e.t,...(hide(l[k][0])?{name:'ブロック中',avatar:0}:{name:e.name,avatar:e.avatar}),...e.r}:{no:1}},
  // 名前や絵を変えたら、載っている記録にもうつす
  rename(uid,name,avatar){B.forEach((b,c)=>{const e=b.get(uid);if(e&&(e.name!==name||e.avatar!==avatar)){e.name=name;e.avatar=avatar;mark(c)}})},
  drop(uid){gone.add(uid);B.forEach((b,c)=>{if(b.delete(uid))mark(c,200)})},flush}};
