// フレンド。サーバーは「今つながっている人」だけを覚え、名簿は各自の端末に保存する。
// お互いの名簿に載っている相手にだけ、在席と部屋の番号を見せる。
'use strict';
const crypto=require('crypto');
// 自分の画像のアイコン。小さな JPEG だけを通す(画面の picOk と同じ決まり)
const picOk=s=>typeof s==='string'&&s.length<=12000&&/^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(s);
module.exports=({clean,codeOf,seatOf=()=>null})=>{
 const by=new Map();   // フレンドID -> 今つながっている人
 const ID=/^\d{4}-\d{4}$/;
 const mutual=(a,b)=>a.list.has(b.id)&&b.list.has(a.id),card=x=>({id:x.id,name:x.name,face:x.face});
 return{
  // 扱った通知なら true を返す。c はその人の情報を置く入れ物
  on(c,pid,m,send){const me=c.fr,now=Date.now();
   if(m.type==='frHello'){if(!ID.test(m.fid)||!/^\w{8,40}$/.test(m.uid))return true;const o=by.get(m.fid);if(o&&o.uid!==m.uid){send({type:'frTaken'});return true}
    if(me&&by.get(me.id)===me)by.delete(me.id);
    const face=typeof m.face==='number'?Math.max(0,Math.min(4,m.face|0)):String(m.face||'').replace(/[<>"&]/g,'').slice(0,6);
    const pic=picOk(m.pic)?m.pic:'';c.fr={pic,ph:pic&&crypto.createHash('sha1').update(pic).digest('hex').slice(0,10),sent:new Map(),id:m.fid,uid:m.uid,pid,name:clean(m.name),face,list:new Set((Array.isArray(m.list)?m.list:[]).filter(x=>ID.test(x)).slice(0,50)),asks:new Map(),send,at:0};by.set(m.fid,c.fr);return true}
   if(!/^fr/.test(m.type))return false;if(!me)return true;const to=ID.test(m.id)?by.get(m.id):null;
   switch(m.type){
    case'frList':send({type:'frList',on:[...me.list].map(i=>by.get(i)).filter(x=>x&&mutual(me,x)).map(x=>({...card(x),ph:x.ph,code:codeOf(x.pid)}))});break;
    // 画像は、おたがいにフレンドの人にだけ渡す
    case'frPic':if(to&&to.pic&&mutual(me,to)&&!(now-me.sent.get(to.id)<1000)){me.sent.set(to.id,now);send({type:'frPic',id:to.id,ph:to.ph,pic:to.pic})}break;
    case'frSeats':{const r=seatOf(pid);if(r)send({type:'frSeats',code:r.code,at:[...me.list].map(i=>by.get(i)).filter(x=>x&&r.at[x.pid]&&mutual(me,x)).map(x=>({seat:r.at[x.pid],id:x.id,ph:x.ph}))});break}
    case'frAsk':if(now-me.at<2000)return true;me.at=now;if(!to||to===me){send({type:'frSent',text:'そのIDの人は、今ゲームを開いていません'});break}
     if(to.list.has(me.id)){me.list.add(to.id);send({type:'frAdd',...card(to)});break}   // 相手の名簿に残っていれば、そのまま戻す
     if(me.list.size>=50){send({type:'frSent',text:'フレンドは50人までです'});break}
     me.asks.set(to.id,now);to.send({type:'frAsk',...card(me)});send({type:'frSent',text:'申請を送りました'});break;
    case'frYes':if(!to||!(now-to.asks.get(me.id)<120000)){send({type:'frSent',text:'申請の時間が切れました'});break}to.asks.delete(me.id);me.list.add(to.id);to.list.add(me.id);send({type:'frAdd',...card(to)});to.send({type:'frAdd',...card(me)});break;
    case'frDel':me.list.delete(m.id);if(to&&to.list.delete(me.id))to.send({type:'frDel',id:me.id});break;
    case'frInvite':{const code=codeOf(pid);if(!to||!mutual(me,to)||!code||now-me.at<1000){send({type:'frSent',text:'今は招待できません'});break}me.at=now;to.send({type:'frInvite',...card(me),code});send({type:'frSent',text:to.name+'さんを招待しました'});break}}
   return true},
  pals:(a,b)=>!!(a.fr&&b.fr&&mutual(a.fr,b.fr)),
  off(c){if(c.fr&&by.get(c.fr.id)===c.fr)by.delete(c.fr.id);c.fr=null}}};
