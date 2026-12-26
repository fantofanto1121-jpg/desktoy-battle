// 会員のデータをサーバー(Firebase の Firestore)に保存する。追加パッケージは使わない。
// ログインは Firebase Authentication が受け持ち、パスワードはこのサーバーを通らない。
// 保存のたびに guard.js が前の記録とくらべ、遊んで増えるはずのない分を取りのぞく。
// 必要な環境変数: FIREBASE_SERVICE_ACCOUNT(サービスアカウントのJSON。秘密)、FIREBASE_API_KEY(ウェブAPIキー)
// あれば使う環境変数: ADMIN_MAIL(管理者にする会員のメールアドレス。カンマで区切って何人でも。先に会員登録をすませた物だけを書く)
'use strict';
const crypto=require('crypto'),zlib=require('zlib'),fs=require('fs'),path=require('path');
const b64=b=>Buffer.from(b).toString('base64url');
module.exports=({game,guard})=>{
 let sa=null;{const v=process.env.FIREBASE_SERVICE_ACCOUNT;if(v)try{sa=JSON.parse(v.trim()[0]==='{'?v:Buffer.from(v,'base64').toString('utf8'));if(!sa.project_id||!sa.client_email||!sa.private_key)throw 0}catch{sa=null;console.error('FIREBASE_SERVICE_ACCOUNT を読めません。サービスアカウントのJSONを、そのまま入れてください')}}
 const apiKey=(process.env.FIREBASE_API_KEY||'').trim(),on=!!(sa&&apiKey),T=/^http:\/\/localhost:\d+$/.test(process.env.FIREBASE_TEST_BASE||'')?process.env.FIREBASE_TEST_BASE:'';   // 手元の確認用
 const U={token:T?T+'/oauth':'https://oauth2.googleapis.com/token',certs:T?T+'/certs':'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com',fs:(T||'https://firestore.googleapis.com')+'/v1'};
 const get=(u,o)=>fetch(u,{...o,signal:AbortSignal.timeout(8000)}),err=(code,why)=>Object.assign(new Error(why),{code,why});
 let tk=null,tkEnd=0,tkJob=null;
 const access=()=>{if(tk&&Date.now()<tkEnd)return tk;return tkJob=tkJob||(async()=>{try{const t=Math.floor(Date.now()/1000),h=b64('{"alg":"RS256","typ":"JWT"}')+'.'+b64(JSON.stringify({iss:sa.client_email,scope:'https://www.googleapis.com/auth/datastore',aud:'https://oauth2.googleapis.com/token',iat:t,exp:t+3600})),j=h+'.'+crypto.sign('RSA-SHA256',Buffer.from(h),sa.private_key).toString('base64url');
  const r=await get(U.token,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:j})});if(!r.ok)throw err(503,'down');const o=await r.json();tk=o.access_token;tkEnd=Date.now()+(o.expires_in-120)*1000;return tk}finally{tkJob=null}})()};
 let certs={},certEnd=0;
 async function who(t){const p=String(t||'').split('.');if(p.length!==3)throw err(401,'login');let h,c;try{h=JSON.parse(Buffer.from(p[0],'base64url'));c=JSON.parse(Buffer.from(p[1],'base64url'))}catch{throw err(401,'login')}
  if(Date.now()>certEnd||!Object.hasOwn(certs,h.kid)&&Date.now()>certEnd-3000000){const r=await get(U.certs);if(!r.ok)throw err(503,'down');certs=await r.json();certEnd=Date.now()+3600000}
  const now=Date.now()/1000;if(h.alg!=='RS256'||!Object.hasOwn(certs,h.kid)||!crypto.verify('RSA-SHA256',Buffer.from(p[0]+'.'+p[1]),certs[h.kid],Buffer.from(p[2],'base64url')))throw err(401,'login');
  if(c.aud!==sa.project_id||c.iss!=='https://securetoken.google.com/'+sa.project_id||!(c.exp>now-30)||!(c.iat<now+300)||typeof c.sub!=='string'||!/^[\w-]{1,128}$/.test(c.sub))throw err(401,'login');return{u:c.sub,mail:typeof c.email==='string'?c.email.slice(0,254):''}}
 const boss=new Set((process.env.ADMIN_MAIL||'').toLowerCase().split(/[,\s]+/).filter(x=>x.includes('@'))),admin=w=>!!w.mail&&boss.has(w.mail.toLowerCase()),posts={};   // posts: ゲームごとに足す、ログインのいる通信
 const root=()=>`projects/${sa.project_id}/databases/(default)/documents`,doc=(u,g=game)=>`${root()}/saves/${g}_${u}`;
 const api=async(u,o={})=>get(U.fs+'/'+u,{...o,headers:{Authorization:'Bearer '+await access(),'Content-Type':'application/json'}});
 // データベースの画面で、だれの記録か分かるように、名前、メールアドレス(とレースのフレンドID)だけは圧縮しないで置く。
 // メールアドレスは、確かめたログインの印から取る。運営者がデータベースで見るためだけの物で、ゲームやほかの会員には送らない。
 // saves/ゲーム_会員番号 …… 記録の本体。name と id と mail は読める。d(中身)は圧縮したまま
 // names/名前_会員番号の先頭 …… 名前の一覧。名前を変えると、古いほうを消して作り直す
 const str=v=>({stringValue:String(v??'')}),tagOf=s=>({name:String(s.name||'').slice(0,20)||'名前なし',id:/^\d{4}-\d{4}$/.test(s.id)?s.id:''});
 const list=(u,n,g=game)=>`${root()}/names/${n.replace(/[\/\u0000-\u001f]/g,'-')}_${g}_${u.slice(0,8)}`;
 const listed=(u,k)=>({update:{name:list(u,k.name),fields:{name:str(k.name),id:str(k.id),mail:str(k.mail),game:str(game),uid:str(u)}}});
 const commit=writes=>api(`${root()}:commit`,{method:'POST',body:JSON.stringify({writes})});
 const cache=new Map(),lock=new Map();   // 会員 -> 最後に保存した記録
 async function load(u){if(cache.has(u))return cache.get(u);const r=await api(doc(u));let d=null;if(r.ok){const j=await r.json(),f=j.fields;d={state:JSON.parse(zlib.gunzipSync(Buffer.from(f.d.bytesValue,'base64'))),meta:JSON.parse(f.m.stringValue),rev:+f.rev.integerValue,t:+f.t.integerValue,ut:j.updateTime,tag:f.name?{name:f.name.stringValue,id:f.id?f.id.stringValue:'',mail:f.mail?f.mail.stringValue:''}:null}}else if(r.status!==404)throw err(503,'down');
  keep(u,d);return d}
 const keep=(u,d)=>{cache.delete(u);cache.set(u,d);if(cache.size>400)cache.delete(cache.keys().next().value)};
 async function store(u,d,was,mail){const o=was&&was.tag,k={...tagOf(d.state),mail:mail||o&&o.mail||''},w=[{update:{name:doc(u),fields:{name:str(k.name),id:str(k.id),mail:str(k.mail),d:{bytesValue:zlib.gzipSync(JSON.stringify(d.state)).toString('base64')},m:{stringValue:JSON.stringify(d.meta)},rev:{integerValue:String(d.rev)},t:{integerValue:String(d.t)}}},currentDocument:was?{updateTime:was.ut}:{exists:false}}];
  if(!o||o.name!==k.name||o.id!==k.id||o.mail!==k.mail){if(o&&o.name!==k.name)w.push({delete:list(u,o.name)});w.push(listed(u,k))}const r=await commit(w);
  if(!r.ok){cache.delete(u);if(r.status===409||r.status===400||r.status===404)throw err(409,'again');throw err(503,'down')}d.ut=(await r.json()).writeResults[0].updateTime;d.tag=k;keep(u,d)}
 // 前の形で保存した会員の記録に、名前を書き足す。1回だけ。中身と保存の番号は変えない
 async function addNames(){const mark=`${root()}/system/names_${game}`,m=await api(mark);if(m.ok)return;if(m.status!==404)throw err(503,'down');let pg='',n=0;
  do{const r=await api(`${root()}/saves?pageSize=50${pg&&'&pageToken='+encodeURIComponent(pg)}`);if(!r.ok)throw err(503,'down');const j=await r.json();pg=j.nextPageToken||'';
   for(const x of j.documents||[]){const u=x.name.split('/saves/')[1];if(!u.startsWith(game+'_')||x.fields.name)continue;const uid=u.slice(game.length+1);let k;try{k=tagOf(JSON.parse(zlib.gunzipSync(Buffer.from(x.fields.d.bytesValue,'base64'))))}catch{continue}
    const w=await commit([{update:{name:x.name,fields:{name:str(k.name),id:str(k.id)}},updateMask:{fieldPaths:['name','id']},currentDocument:{updateTime:x.updateTime}},listed(uid,k)]);if(w.ok){cache.delete(uid);n++}else if(w.status>=500)throw err(503,'down')}}while(pg);
  const w=await commit([{update:{name:mark,fields:{t:{integerValue:String(Date.now())}}}}]);if(!w.ok)throw err(503,'down');console.log('会員の名前を書き足しました',game,n)}
 if(on)setTimeout(()=>addNames().catch(e=>console.error('名前の書き足しは、次の起動でやり直します',e.message)),T?300:4000).unref();
 // 通報を保存する。reports/日時_相手の名前。返事は、保存できたかどうか
 async function report(o){if(!on)return false;try{const d=new Date(),j=new Date(+d+324e5).toISOString(),id=`${j.slice(0,10)}_${j.slice(11,16).replace(':','-')}_${String(o['相手の名前']).replace(/[\/\u0000-\u001f]/g,'-')}_${crypto.randomBytes(3).toString('hex')}`,fields={'日時':{timestampValue:d.toISOString()},'対応':str('まだ'),'ゲーム':str(game)};
  for(const k in o)fields[k]=str(o[k]);const r=await commit([{update:{name:`${root()}/reports/${id}`,fields},currentDocument:{exists:false}}]);return r.ok}catch{return false}}

 // 版が上がったコースは、前の版の一覧を rankingold/ゲーム_番号_v版 に写してから書きかえる(同じ1回の保存で行うので、写せなければ書きかえない)
 const oldB={};
 // ランキング。ranking/ゲーム_番号 …… 一覧(読める)と d(サーバーが使う中身)。版(v)がちがう記録は使わない
 async function boards(v){const r=await api(`${root()}/ranking?pageSize=100`);if(!r.ok)throw err(503,'down');const o={};for(const x of(await r.json()).documents||[]){const m=/\/ranking\/([a-z]+)_(\d+)$/.exec(x.name);if(!m||m[1]!==game)continue;const w=+x.fields.v.integerValue,n=typeof v==='function'?v(+m[2]):v;if(w===n){o[+m[2]]=JSON.parse(x.fields.d.stringValue);delete oldB[+m[2]]}else if(w<n)oldB[+m[2]]={v:w,fields:x.fields}}return o}
 async function board(i,name,v,l){const q=oldB[i];try{const r=await commit([...(q?[{update:{name:`${root()}/rankingold/${game}_${i}_v${q.v}`,fields:q.fields}}]:[]),{update:{name:`${root()}/ranking/${game}_${i}`,fields:{'コース':str(name),'一覧':str(l.slice(0,50).map((e,k)=>`${k+1}位 ${e.name} ${e.t.toFixed(2)}秒`).join('、')),v:{integerValue:String(v)},t:{integerValue:String(Date.now())},d:str(JSON.stringify(l))}}}]);if(r.ok&&q)delete oldB[i];return r.ok}catch{return false}}

 // 前の版の一覧(rankingold)からも、やめた人の記録を消す
 async function forget(uid){if(!on)return;let pg='';do{const r=await api(`${root()}/rankingold?pageSize=5${pg&&'&pageToken='+encodeURIComponent(pg)}`);if(!r.ok)throw err(503,'down');const j=await r.json();pg=j.nextPageToken||'';
   for(const x of j.documents||[]){if(!x.name.split('/rankingold/')[1].startsWith(game+'_')||!x.fields.d.stringValue.includes(uid))continue;const l=JSON.parse(x.fields.d.stringValue),k=l.filter(e=>e.uid!==uid);if(k.length===l.length)continue;
    const w=await commit([{update:{name:x.name,fields:{...x.fields,d:str(JSON.stringify(k)),'一覧':str(k.slice(0,50).map((e,i)=>`${i+1}位 ${e.name} ${e.t.toFixed(2)}秒`).join('、'))}},currentDocument:{updateTime:x.updateTime}}]);if(!w.ok)throw err(503,'down')}}while(pg)
  for(const i in oldB){const f=oldB[i].fields,l=JSON.parse(f.d.stringValue),k=l.filter(e=>e.uid!==uid);if(k.length!==l.length)oldB[i].fields={...f,d:str(JSON.stringify(k)),'一覧':str(k.slice(0,50).map((e,n)=>`${n+1}位 ${e.name} ${e.t.toFixed(2)}秒`).join('、'))}}}

 // 看板の画像。signs/ゲーム_番号。なければ元の絵
 async function signs(n){return Promise.all(Array.from({length:n},async(_,i)=>{const r=await api(`${root()}/signs/${game}_${i}`);if(r.status===404)return null;if(!r.ok)throw err(503,'down');return Buffer.from((await r.json()).fields.img.bytesValue,'base64')}))}
 async function sign(i,b,u){const name=`${root()}/signs/${game}_${i}`,r=await commit([b?{update:{name,fields:{img:{bytesValue:b.toString('base64')},'変えた会員':str(u),'日時':{timestampValue:new Date().toISOString()}}}}:{delete:name}]);if(!r.ok)throw err(503,'down')}

 // 同じ会員の保存は、順番に1つずつ
 const turn=(u,f)=>{const p=(lock.get(u)||Promise.resolve()).then(f,f);lock.set(u,p);p.catch(()=>{}).finally(()=>{if(lock.get(u)===p)lock.delete(u)});return p};
 async function act(p,m){const w0=await who(m.token),{u,mail}=w0;if(Object.hasOwn(posts,p))return turn(u,()=>posts[p](w0,m));return turn(u,async()=>{const now=Date.now();
  if(p==='/api/load'){cache.delete(u);const d=await load(u);return d?{rev:d.rev,t:d.t,sid:d.meta.sid,state:d.state}:{rev:0}}
  if(p==='/api/leave'){const del=[];let gone='';try{const d=await load(u);gone=d&&d.state.uid||''}catch{}for(const g of['race','cat']){const x=await api(doc(u,g));if(x.ok){const f=(await x.json()).fields;if(f.name)del.push({delete:list(u,f.name.stringValue,g)})}else if(x.status!==404)throw err(503,'down');del.push({delete:doc(u,g)})}
   const r=await commit(del);if(!r.ok)throw err(503,'down');cache.delete(u);if(gone&&handle.onLeave)handle.onLeave(gone);return{ok:1}}
  // 見た目だけの保存。ほかは、サーバーにある記録のまま
  if(m.look&&typeof m.look==='object'){cache.delete(u);const w=await load(u);if(!w)return{rev:0,why:'none'};if(now-w.t<2000)throw err(429,'wait');const st={...w.state};for(const k of['name','avatar','pic','picOn'])if(Object.hasOwn(st,k)&&Object.hasOwn(m.look,k))st[k]=m.look[k];const g=guard(w,st,now),d={state:g.state,meta:{...g.meta,sid:w.rev===m.rev&&/^\w{6,20}$/.test(m.sid)?m.sid:''},rev:w.rev+1,t:now};await store(u,d,w,mail);return{rev:d.rev,t:now}}
  let was=await load(u);if(!m.state||typeof m.state!=='object')throw err(400,'bad');const same=()=>was&&m.sid&&was.meta.sid===m.sid||(was?was.rev:0)===m.rev;   // 同じ端末なら、返事を受け取りそこねていても続けて保存できる
  if(!same()){cache.delete(u);was=await load(u);if(!same())return was?{why:'old',rev:was.rev,t:was.t,state:was.state}:{rev:0,why:'none'}}
  if(was&&now-was.t<2000)throw err(429,'wait');
  const g=guard(was,m.state,now),d={state:g.state,meta:{...g.meta,sid:/^\w{6,20}$/.test(m.sid)?m.sid:''},rev:(was?was.rev:0)+1,t:now};await store(u,d,was,mail);if(g.fixed.length)console.log('記録を直しました',game,g.fixed.join(' '));return g.fixed.length?{why:'fixed',rev:d.rev,t:now,state:g.state}:{rev:d.rev,t:now}})}
 const files={'/common/save.js':1,'/common/account.js':1};for(const k in files){const b=fs.readFileSync(path.join(__dirname,path.basename(k)));files[k]={b,gz:zlib.gzipSync(b),tag:'W/"'+crypto.createHash('sha1').update(b).digest('hex').slice(0,16)+'"'}}
 const hits=new Map();setInterval(()=>hits.clear(),60000).unref();
 // 扱ったら true を返す
 const handle=(q,s,p)=>{if(q.method==='GET'&&Object.hasOwn(files,p)){const f=files[p],h={'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-cache',ETag:f.tag,Vary:'Accept-Encoding','X-Content-Type-Options':'nosniff'};if(q.headers['if-none-match']===f.tag){s.writeHead(304,h);s.end();return true}const gz=/\bgzip\b/.test(q.headers['accept-encoding']||'');if(gz)h['Content-Encoding']='gzip';s.writeHead(200,h);s.end(gz?f.gz:f.b);return true}
  if(!p.startsWith('/api/'))return false;const out=(c,o)=>{if(s.headersSent)return;s.writeHead(c,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});s.end(JSON.stringify(o))};
  if(p==='/api/account'&&q.method==='GET'){out(200,on?{on:1,key:apiKey,...(T?{base:T}:{})}:{on:0});return true}
  if(q.method!=='POST'||!['/api/save','/api/load','/api/leave'].includes(p)&&!Object.hasOwn(posts,p)){out(404,{why:'none'});return true}
  if(!on){out(503,{why:'off'});return true}let o=null;try{o=q.headers.origin&&new URL(q.headers.origin).host}catch{o='?'}if(o&&o!==q.headers.host){out(403,{why:'origin'});return true}
  const ip=String(q.headers['x-forwarded-for']||q.socket.remoteAddress).split(',')[0],n=(hits.get(ip)||0)+1;hits.set(ip,n);if(n>120){out(429,{why:'wait'});return true}
  const a=[];let len=0;q.on('data',c=>{len+=c.length;if(len>600000){out(413,{why:'big'});q.destroy()}else a.push(c)});q.on('error',()=>{});q.on('end',async()=>{try{let m;try{m=JSON.parse(Buffer.concat(a).toString('utf8'))}catch{throw err(400,'bad')}out(200,await act(p,m))}catch(e){if(!e.code||typeof e.code!=='number'){console.error(e);out(500,{why:'down'})}else out(e.code,{why:e.why})}});return true};
 return Object.assign(handle,{report,boards,board,forget,signs,sign,admin,posts,on})};
