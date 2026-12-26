// フレンド。サーバーは「今つながっている人」だけを覚え、名簿は各自の端末に保存する。
// お互いの名簿に載っている相手にだけ、在席と部屋の番号を見せる。
'use strict';
const crypto=require('crypto');
// 自分の画像のアイコン。小さな JPEG だけを通す(画面の picOk と同じ決まり)
const keyOf=uid=>crypto.createHash('sha1').update('gd:'+uid).digest('hex').slice(0,16);   // ブロックの一覧に入れる印。もとの番号には戻せない
const picOk=s=>typeof s==='string'&&s.length<=12000&&/^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(s);
module.exports=({clean,codeOf,seatOf=()=>null})=>{
 const by=new Map();   // フレンドID -> 今つながっている人
 const ID=/^\d{4}-\d{4}$/;
 // 届け物。申請(ask)、申請が通った知らせ(add)、ことわった印(no)。相手がゲームを開いていなくても、1日のあいだ預かる。サーバーが休むと消える
 const box=new Map(),DAY=864e5,items=id=>{const l=(box.get(id)||[]).filter(x=>Date.now()-x.t<DAY);l.length?box.set(id,l):box.delete(id);return l};
 const drop=(id,from,k)=>{const l=items(id),x=l.find(x=>x.k===k&&x.id===from);if(x)box.set(id,l.filter(y=>y!==x));return x};
 const put=(id,x)=>{const l=items(id).filter(y=>!(y.k===x.k&&y.id===x.id));if(l.length>=20||!box.has(id)&&box.size>=3000)return false;l.push(x);box.set(id,l);return true};
 setInterval(()=>{for(const k of[...box.keys()])items(k)},36e5).unref();
 const join=(me,o,uid)=>{const to=by.get(o.id),t=Date.now();me.list.add(o.id);me.send({type:'frAdd',id:o.id,name:o.name,face:o.face});put(me.id,{k:'add',t,uid:me.uid,id:o.id,name:o.name,face:o.face});
  // 電源を切ったばかりの端末は、つながって見えても届かない。名簿に入ったと分かるまで、知らせを預かっておく
  put(o.id,{k:'add',t,uid,...card(me)});if(to&&to.uid===uid){to.list.add(me.id);to.send({type:'frAdd',...card(me)})}};
 // ブロック。印(k)かフレンドIDで覚える。cut は a が b をブロックしているか
 const cut=(a,b)=>!!(a&&b&&a.blk&&(a.blk.has(b.key||keyOf(b.uid))||a.blk.has(b.id)));
 const mutual=(a,b)=>a.list.has(b.id)&&b.list.has(a.id),card=x=>({id:x.id,name:x.name,face:x.face});
 return{
  // 扱った通知なら true を返す。c はその人の情報を置く入れ物
  on(c,pid,m,send){const me=c.fr,now=Date.now();
   if(m.type==='frHello'){if(!ID.test(m.fid)||!/^\w{8,40}$/.test(m.uid))return true;const o=by.get(m.fid);if(o&&o.uid!==m.uid){send({type:'frTaken'});return true}
    if(me&&by.get(me.id)===me)by.delete(me.id);
    const face=typeof m.face==='number'?Math.max(0,Math.min(4,m.face|0)):String(m.face||'').replace(/[<>"&]/g,'').slice(0,6);
    const pic=picOk(m.pic)?m.pic:'';c.fr={pic,ph:pic&&crypto.createHash('sha1').update(pic).digest('hex').slice(0,10),sent:new Map(),id:m.fid,uid:m.uid,pid,name:clean(m.name),face,list:new Set((Array.isArray(m.list)?m.list:[]).filter(x=>ID.test(x)).slice(0,50)),send,key:keyOf(m.uid),blk:new Set((Array.isArray(m.blk)?m.blk:[]).filter(x=>typeof x==='string'&&(ID.test(x)||/^[0-9a-f]{16}$/.test(x))).slice(0,200)),at:me&&me.id===m.fid?me.at:0};by.set(m.fid,c.fr);
    for(const x of items(m.fid)){if(x.k==='ask'&&cut(c.fr,x)){drop(m.fid,x.id,'ask');continue}if(x.k==='ask')send({type:'frAsk',id:x.id,name:x.name,face:x.face,t:x.t});else if(x.k==='add'&&x.uid===m.uid){if(c.fr.list.has(x.id)){drop(m.fid,x.id,'add');continue}c.fr.list.add(x.id);send({type:'frAdd',id:x.id,name:x.name,face:x.face})}}return true}
   if(!/^fr/.test(m.type))return false;if(!me)return true;const to=ID.test(m.id)?by.get(m.id):null;
   switch(m.type){
    case'frList':send({type:'frList',on:[...me.list].map(i=>by.get(i)).filter(x=>x&&mutual(me,x)).map(x=>({...card(x),ph:x.ph,code:codeOf(x.pid)}))});break;
    // 画像は、おたがいにフレンドの人にだけ渡す
    case'frPic':if(to&&to.pic&&mutual(me,to)&&!(now-me.sent.get(to.id)<1000)){me.sent.set(to.id,now);send({type:'frPic',id:to.id,ph:to.ph,pic:to.pic})}break;
    case'frSeats':{const r=seatOf(pid);if(r)send({type:'frSeats',code:r.code,at:[...me.list].map(i=>by.get(i)).filter(x=>x&&r.at[x.pid]&&mutual(me,x)).map(x=>({seat:r.at[x.pid],id:x.id,ph:x.ph}))});break}
    case'frAsk':if(now-me.at<2000)return true;me.at=now;if(!ID.test(m.id)||m.id===me.id)break;
     {const x=drop(me.id,m.id,'ask');if(x){join(me,x,x.uid);break}}   // 相手からも申請が来ていれば、すぐフレンドになる
     if(to&&cut(me,to)||me.blk.has(m.id)){send({type:'frSent',text:'ブロックした相手です。解除すると申請できます'});break}
     if(to&&cut(to,me)){send({type:'frSent',text:'申請を送りました'});break}   // ブロックされていることは知らせない
     if(to&&to.list.has(me.id)){me.list.add(to.id);send({type:'frAdd',...card(to)});break}   // 相手の名簿に残っていれば、そのまま戻す
     if(me.list.size>=50){send({type:'frSent',text:'フレンドは50人までです'});break}
     {const no=items(m.id).some(x=>x.k==='no'&&x.id===me.id);if(!no){if(!put(m.id,{k:'ask',t:now,uid:me.uid,...card(me)})){send({type:'frSent',text:'相手に届いている申請が多すぎます'});break}if(to)to.send({type:'frAsk',...card(me),t:now})}
      send({type:'frSent',text:to?'申請を送りました':'申請を送りました。相手がゲームを開くと届きます'});break}
    case'frYes':{const x=drop(me.id,m.id,'ask');if(!x){send({type:'frSent',text:'申請の時間が切れました'});break}if(me.list.size>=50){put(me.id,x);send({type:'frSent',text:'フレンドは50人までです'});break}join(me,x,x.uid);break}
    case'frNo':{const x=drop(me.id,m.id,'ask');if(x)put(me.id,{...x,k:'no',t:now});break}
    case'frUnb':if(typeof m.k==='string')me.blk.delete(m.k);if(typeof m.id==='string')me.blk.delete(m.id);break;
    case'frDel':drop(me.id,m.id,'add');drop(m.id,me.id,'add');me.list.delete(m.id);if(to&&to.list.delete(me.id))to.send({type:'frDel',id:me.id});break;
    case'frInvite':{const code=codeOf(pid);if(!to||!mutual(me,to)||!code||now-me.at<1000){send({type:'frSent',text:'今は招待できません'});break}me.at=now;to.send({type:'frInvite',...card(me),code});send({type:'frSent',text:to.name+'さんを招待しました'});break}}
   return true},
  // 名簿にのせている相手。つながっていなければ、ID だけで返す
  find:(me,id)=>me.list.has(id)?by.get(id)||{id,name:'',pic:''}:null,
  // 申請をくれた相手。通報とブロックで使う
  asked:(me,id)=>items(me.id).find(x=>x.k==='ask'&&x.id===id)||null,
  cut,keyOf,
  block(me,o){if(me.blk.size>=200)return false;const k=o.uid?keyOf(o.uid):'';if(k)me.blk.add(k);else me.blk.add(o.id);if(o.id){drop(me.id,o.id,'ask');drop(me.id,o.id,'add');drop(o.id,me.id,'add');me.list.delete(o.id);const to=by.get(o.id);if(to&&to.list.delete(me.id))to.send({type:'frDel',id:me.id})}return{k}},
  pals:(a,b)=>!!(a.fr&&b.fr&&mutual(a.fr,b.fr)),
  off(c){if(c.fr&&by.get(c.fr.id)===c.fr)by.delete(c.fr.id);c.fr=null}}};
