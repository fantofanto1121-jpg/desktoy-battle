// ギアドラフトのサーバー。起動: node server.js (ポートは環境変数 PORT、初期値 8106)
// 追加パッケージは不要。対戦ルールは index.html の <script id="logic"> をそのまま使う。
'use strict';
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),zlib=require('zlib');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
// 公開先のCPUはとても弱く、読み込みのたびに圧縮すると、対戦の通信まで止まる。
// そこで (1) 圧縮は前もって gz.js でしておき(gz/ に、元の中身の印を名前にして置く)、(2) 名前に印(?v=)を付けて、端末に長くおぼえてもらう
const AV={};{const w=d=>{for(const e of fs.readdirSync(path.join(__dirname,d),{withFileTypes:true})){const q=d+'/'+e.name;if(e.isDirectory())w(q);else AV[q]=crypto.createHash('sha1').update(fs.readFileSync(path.join(__dirname,q))).digest('hex').slice(0,12)}};w('assets');for(const f of['save.js','account.js'])AV['../common/'+f]=crypto.createHash('sha1').update(fs.readFileSync(path.join(__dirname,'../common',f))).digest('hex').slice(0,12)}
// 大きいファイルは、プログラムの準備を待たずに、開いたらすぐ読みはじめる。HC は index.html のホームのコースと同じ決め方
const EARLY=`(()=>{const n=${(()=>{try{return new Function(html.match(/<script id="logic">([\s\S]*?)<\/script>/)[1]+';return Logic')().COURSES.length}catch{return 1}})()},i=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)%n,c='assets/course/',l=['assets/race3d_data.js','assets/atlas'+(matchMedia('(pointer:coarse)').matches?'_s':'')+'.js'].concat(i<4?[c+'m'+i+'.js']:[c+'c'+i+'.js'],i>11?[c+'w'+i+'.js']:[]);for(const p of l)if(ASV[p]){const e=document.createElement('link');e.rel='preload';e.as='script';e.href=p+'?v='+ASV[p];document.head.append(e)}})()`;
const page0=html.replace(/(src|href)="((?:assets|\.\.\/common)\/[\w\/.-]+\.(?:js|webp))"/g,(a,k,p)=>AV[p]?`${k}="${p}?v=${AV[p]}"`:a).replace('<head>',()=>'<head><script>window.ASV='+JSON.stringify(Object.fromEntries(Object.entries(AV).filter(([p])=>/\.js$|\/(pic|snd|ph)\/|icon\/logo\./.test(p)&&/^[\w\/.-]+$/.test(p)&&!p.startsWith('..'))))+';'+EARLY+'</script>');
const BLD=crypto.createHash('sha1').update(page0).digest('hex').slice(0,12),page=page0.replace('window.ASV=',()=>`window.BLD='${BLD}';window.ASV=`);   // ページの印。開いている画面が古いかどうかを見分ける
const Logic=new Function(html.match(/<script id="logic">([\s\S]*?)<\/script>/)[1]+';return Logic')();
const PORT=+process.env.PORT||8106;
const friends=require('./friends.js')({clean:s=>clean(s),codeOf:pid=>{const c=clients.get(pid),r=c&&c.room;return r&&r.mode==='private'&&r.phase==='lobby'&&r.seats.length<r.maxPlayers?r.code:null},seatOf:pid=>{const c=clients.get(pid),R=c&&c.room,r=R&&(R.heatOf(pid)||R);return r?{code:r.code,at:Object.fromEntries(r.seats.filter(s=>!s.left).map(s=>[s.playerId,s.seat]))}:null}});
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.webmanifest':'application/manifest+json; charset=utf-8','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav'};
const cache=new Map();   // 起動中に変わらないので、圧縮した結果を持っておく
const members=require('../common/members.js')({game:'race',guard:require('./guard.js')(Logic)});
// 規約、プライバシー、データの削除。ゲームを開かなくても読める(アプリの審査でも使う)
const pages=(()=>{const src=fs.readFileSync(path.join(__dirname,'assets/screens.js'),'utf8'),L=new Function('location','return '+/const LEGAL=(\[[\s\S]*?\]);\nfunction drawLegal/.exec(src)[1])({host:'parts-draft-minirace.onrender.com'}),e=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])),cut=L.findIndex(([s,k])=>k==='h'&&s==='プライバシー'),del=fs.readFileSync(path.join(__dirname,'delete.html'),'utf8'),css=/<style>[\s\S]*?<\/style>/.exec(del)[0];
 const doc=(t,l)=>`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${t} | ギアドラフト</title>${css}</head><body><main><img src="/assets/icon/logo.webp" alt="ギアドラフト GEAR DRAFT"><h1>${t}</h1>${l.map(([s,k])=>k==='h'?'':k==='t'?`<h2 style="margin-top:22px">${e(s)}</h2>`:`<p>${e(s)}</p>`).join('')}<p style="margin-top:28px"><a href="/terms">利用規約</a>　<a href="/privacy">プライバシー</a>　<a href="/delete">アカウントとデータの削除</a>　<a href="/">ゲームを開く</a></p></main></body></html>`;
 const o={'/terms':doc('利用規約',L.slice(0,cut)),'/privacy':doc('プライバシー',L.slice(cut)),'/delete':del};for(const k in o)o[k]=Buffer.from(o[k]);return o})();
// ゲストの記録を消す。uid は、その端末とサーバーしか知らない番号
const fg=new Map();setInterval(()=>fg.clear(),6e4).unref();
function extra(q,s,p){if(p==='/sw.js'&&q.method==='GET'){s.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Content-Length':SW.length});s.end(SW);return true}
 p=p.replace(/(.)\/$/,'$1');if(Object.hasOwn(pages,p)&&(q.method==='GET'||q.method==='HEAD')){s.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','X-Frame-Options':'SAMEORIGIN','Referrer-Policy':'no-referrer','Content-Length':pages[p].length});s.end(q.method==='HEAD'?undefined:pages[p]);return true}
 if(p!=='/api/forget'||q.method!=='POST')return false;const out=(c,o)=>{if(s.headersSent)return;s.writeHead(c,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});s.end(JSON.stringify(o))};
 let o=null;try{o=q.headers.origin&&new URL(q.headers.origin).host}catch{o='?'}if(o&&o!==q.headers.host){out(403,{why:'origin'});return true}const ip=String(q.headers['x-forwarded-for']||q.socket.remoteAddress).split(',')[0],n=(fg.get(ip)||0)+1;fg.set(ip,n);if(n>10){out(429,{why:'wait'});return true}
 let b='';q.on('data',d=>{b+=d;if(b.length>500)q.destroy()});q.on('error',()=>{});q.on('end',()=>{let u='';try{u=JSON.parse(b).uid}catch{}if(!/^\w{8,40}$/.test(u))return out(400,{why:'bad'});ranks.drop(u);members.forget(u).then(()=>out(200,{ok:1}),()=>out(503,{why:'down'}))});return true}
const SW=fs.readFileSync(path.join(__dirname,'sw.js'));
const signs=require('./signs.js')({members});   // コースの看板の画像
const server=http.createServer((q,s)=>{{let p='';try{p=new URL(q.url,'http://x').pathname}catch{}if(extra(q,s,p)||signs(q,s,p)||members(q,s,p))return}if(q.method!=='GET'&&q.method!=='HEAD'){s.writeHead(405);return s.end()}let p;try{p=decodeURIComponent(new URL(q.url,'http://x').pathname)}catch{s.writeHead(400);return s.end()}
 if(p==='/healthz'){s.writeHead(200,{'Content-Type':'text/plain'});return s.end('ok')}
 if(p==='/')p='/index.html';const f=path.normalize(path.join(__dirname,p));
 if(p!=='/index.html'&&!f.startsWith(path.join(__dirname,'assets')+path.sep)){s.writeHead(404);return s.end()}
 let ver='';try{ver=new URL(q.url,'http://x').searchParams.get('v')||''}catch{}
 const out=c=>{const gz=c.gz&&/\bgzip\b/.test(q.headers['accept-encoding']||''),h={'Content-Type':TYPES[path.extname(f)]||'application/octet-stream','Cache-Control':ver&&ver===c.v?'public, max-age=31536000, immutable':'no-cache','ETag':c.tag,'Vary':'Accept-Encoding','X-Content-Type-Options':'nosniff','X-Frame-Options':'SAMEORIGIN','Referrer-Policy':'no-referrer'};
  if(q.headers['if-none-match']===c.tag){s.writeHead(304,h);return s.end()}if(gz)h['Content-Encoding']='gzip';const b=gz?c.gz:c.b;h['Content-Length']=b.length;if(p==='/index.html')h['X-Gear']=BLD;s.writeHead(200,h);s.end(q.method==='HEAD'?undefined:b)};
 let iv=false;if(p==='/index.html')try{iv=/^\d{4}[a-z0-9]{6}$/.test(new URL(q.url,'http://x').searchParams.get('room')||'')}catch{}const ck=f+(iv?'?room':'');   // 招待リンクは、LINE などに出る題と説明をかえる
 if(cache.has(ck))return out(cache.get(ck));
 if(/qa-report/.test(p)){s.writeHead(404);return s.end()}// 作業用の記録。遊ぶ人には見せない
 fs.readFile(f,(e,b)=>{if(e){s.writeHead(404);return s.end()}if(p==='/index.html')b=Buffer.from(page);if(iv)b=Buffer.from(b.toString('utf8').replace(/(og:title" content=")[^"]*/,'$1ギアドラフトのルームに招待されました').replace(/(og:description" content=")[^"]*/,'$1押すと、そのままルームに入れます。アプリを入れなくても遊べます。'));const c={b,tag:'W/"'+crypto.createHash('sha1').update(b).digest('hex').slice(0,16)+'"',v:AV[p.slice(1)],gz:null};if(/\.(html|js|svg|webmanifest)$/.test(f))try{c.gz=fs.readFileSync(path.join(__dirname,'gz',c.v+'.gz'))}catch{c.gz=zlib.gzipSync(b,{level:p==='/index.html'?6:1})};cache.set(ck,c);out(c)})});

// WebSocket の最小実装(テキストのみ、1通 16KB まで)
function accept(req,sock,onText,onClose){
 const key=req.headers['sec-websocket-key'];if(!key)return sock.destroy();
 sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');sock.setNoDelay(true);
 let buf=Buffer.alloc(0),closed=false,alive=true,part=null;   // part: 分けて届いた通信の、ここまでの分
 const frame=(op,b)=>{const n=b.length;let h;if(n<126)h=Buffer.from([0x80|op,n]);else if(n<65536)h=Buffer.from([0x80|op,126,n>>8,n&255]);else{h=Buffer.alloc(10);h[0]=0x80|op;h[1]=127;h.writeBigUInt64BE(BigInt(n),2)}return Buffer.concat([h,b])};
 const end=()=>{if(!closed){closed=true;clearInterval(iv);sock.destroy();onClose()}};
 const iv=setInterval(()=>{if(!alive)return end();alive=false;sock.write(frame(9,Buffer.alloc(0)))},15000);
 sock.on('data',d=>{buf=Buffer.concat([buf,d]);for(;;){if(closed||buf.length<2)return;const op=buf[0]&15;let n=buf[1]&127,o=2;
  const fin=buf[0]&128;if(!(buf[1]&128)||!fin&&op>2||n===127)return end();if(n===126){if(buf.length<4)return;n=buf.readUInt16BE(2);o=4}if(n>16384)return end();if(buf.length<o+4+n)return;
  const m=buf.subarray(o,o+4),b=Buffer.from(buf.subarray(o+4,o+4+n));for(let i=0;i<n;i++)b[i]^=m[i&3];buf=buf.subarray(o+4+n);alive=true;
  if(op===8)return end();if(op===9)sock.write(frame(10,b));
  // 公開先の中継が、4KBをこえる通信を分けて送ってくる。最後まで集めてから読む
  if(op===1||op===2){if(part)return end();if(fin){if(op===1)onText(b.toString('utf8'))}else part={op,l:[b],n}}
  else if(op===0){if(!part||(part.n+=n)>16384)return end();part.l.push(b);if(fin){const q=part;part=null;if(q.op===1)onText(Buffer.concat(q.l).toString('utf8'))}}}});
 sock.on('close',end);sock.on('error',end);
 return{send:o=>{if(!closed)sock.write(frame(1,Buffer.from(JSON.stringify(o))))},end}}

const rooms=new Map(),clients=new Map();   // 番号 -> 部屋、pid -> {conn, room}
const send=(pid,m)=>{const c=clients.get(pid);if(c&&c.conn)c.conn.send(m)};
function newRoom(mode,maxPlayers,lv){let code;do code=String(crypto.randomInt(1000,10000));while(rooms.has(code));const r=new Logic.Room({code,key:mode==='private'?Array.from(crypto.randomBytes(6),b=>(b%36).toString(36)).join(''):'',seed:crypto.randomInt(2**31),mode,maxPlayers,lv,lazy:true,send,now:Date.now()});rooms.set(code,r);return r}
const clean=s=>String(s||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,8)||'プレイヤー';
// みんなのランキング(試走の1周のタイム)
const ranks=require('./ranks.js')({Logic,members});members.onLeave=uid=>{ranks.drop(uid);members.forget(uid).catch(e=>console.error('前の版の記録を消せませんでした',e.message))};
// 通報。相手がだれかはサーバーが調べ、送る側の言うことは信じない。同じ相手へは1日1回、1人1時間に5回まで
const WHY=['いやな名前','いやな画像','ずる・書きかえ','わざとじゃまをした','そのほか'],seen=new Map(),told=new Map();setInterval(()=>{const t=Date.now();for(const[k,v]of told)if(t-v>864e5)told.delete(k)},36e5).unref();
// 通報とブロックの相手を、サーバーが調べる。フレンドか申請をくれた人(id)、ランキングの人(rk)、同じ部屋の人(seat)
function whom(me,pid,m){const room=me.room&&(me.room.heatOf(pid)||me.room),no={err:'相手が見つかりません'};
 if(m.id!==undefined){const f=me.fr&&typeof m.id==='string'&&(friends.asked(me.fr,m.id)||friends.find(me.fr,m.id));return f?{to:{id:f.id,uid:f.uid||'',name:f.name||clean(m.name),pic:f.pic||''},at:'フレンド'}:no}
 if(m.rk){const c=m.rk.c|0,u=typeof m.rk.t==='number'&&typeof m.rk.name==='string'?ranks.who(c,m.rk.t,m.rk.name):null;if(!u)return no;if(me.fr&&u===me.fr.uid)return{err:'自分の記録です'};return{to:{id:'',uid:u,name:m.rk.name,pic:''},at:'ランキング '+Logic.COURSES[c].name}}
 const s=room&&((m.race&&room.past)||room.seats).find(s=>s.seat===m.seat&&s.name===m.name&&s.playerId!==pid);if(!s)return no;if(s.playerId.startsWith('bot_'))return{err:'この相手はCPUです',bot:1};const c=clients.get(s.playerId),f=c&&c.fr||seen.get(s.playerId)||{};return{to:{id:f.id||'',uid:f.uid||'',name:s.name,pic:f.pic||''},at:`ルーム ${room.code} ${Logic.COURSES[room.course].name}`}}
// ブロック。一覧は本人の端末と会員の記録に残し、つなぐたびに受け取る。相手には知らせない
function block(me,pid,m,now){const say=text=>send(pid,{type:'frSent',text,now});if(!me.fr)return say('サーバーにつながっていません');const w=whom(me,pid,m);if(w.err)return say(w.err);const t=w.to;if(!t.uid&&!t.id)return say('相手が見つかりません');const mine=t.id&&(m.id!==undefined||me.fr.list.has(t.id)),r=friends.block(me.fr,t);if(!r)return say('ブロックできる人数をこえています');
 send(pid,{type:'frBlk',k:r.k,id:mine?t.id:'',name:t.name,now})}
async function report(me,pid,m,now){const say=text=>send(pid,{type:'frSent',text,now}),why=WHY[m.why|0];if(!why||me.rep)return;const w=whom(me,pid,m);if(w.err)return say(w.err);const{to,at}=w;
 const by=me.fr?me.fr.uid:pid,key=by+'>'+(to.id||to.name);if(told.has(key))return say('この相手への通報は、もう受け付けています');let n=0;for(const[k,v]of told)if(now-v<36e5&&k.startsWith(by+'>'))n++;if(n>=5||told.size>5000)return say('通報は、少し時間をあけてから送ってください');
 me.rep=1;told.set(key,now);const ok=await members.report({'理由':why,'相手の名前':to.name,'相手のフレンドID':to.id,'相手の画像':to.pic?'data:image/jpeg;base64,'+to.pic:'','通報した人の名前':me.name,'通報した人のフレンドID':me.fr?me.fr.id:'','場所':at});me.rep=0;
 if(!ok)told.delete(key);say(ok?'通報を受け付けました。ありがとうございます':'今は通報を送れません。時間をおいて、もう一度送ってください')}
// 同時接続は全体で500、1つの接続から1秒に60通まで。別サイトのページからの接続は受けない
let online=0;
server.on('upgrade',(req,sock)=>{let pid=null,me=null,quota=60,qt=Date.now();sock.on('error',()=>{});
 let origin=null;try{origin=req.headers.origin&&new URL(req.headers.origin).host}catch{origin='?'}
 if(online>=500||rooms.size>=300||origin&&origin!==req.headers.host)return sock.destroy();online++;sock.once('close',()=>online--);
 const conn=accept(req,sock,text=>{const t=Date.now();quota=Math.min(60,quota+(t-qt)*.06);qt=t;if(--quota<0)return;let m;try{m=JSON.parse(text)}catch{return}try{handle(m)}catch(e){console.error(e)}},()=>{if(me&&me.conn===conn){me.conn=null;friends.off(me);if(me.room)me.room.offline(pid,Date.now());else clients.delete(pid)}});
 const own=m=>{if(Array.isArray(m.cars))me.cars=Logic.garage(m.cars);if(m.paint)me.paint=Logic.painted(m.paint)};
 const look=m=>{me.avatar=Math.max(0,Math.min(4,m.avatar|0));me.flame=Math.max(0,Math.min(19,m.flame|0));own(m)};
 const handle=m=>{if(!m||typeof m!=='object')return;const now=Date.now();
  if(m.type==='t'){conn.send({type:'t',c:+m.c||0,now});return}
  if(m.type==='hello'){if(pid||!/^p_\w{1,40}$/.test(m.pid))return;pid=m.pid;me=clients.get(pid)||{room:null};const old=me.conn;me.conn=conn;if(old){old.send({type:'moved',dup:1,now});setTimeout(old.end,300)}me.name=clean(m.name);look(m);clients.set(pid,me);
   const had=me.room&&rooms.get(me.room.code)===me.room&&me.room.of(pid);conn.send({type:'welcome',room:had?1:0,b:BLD,now});if(me.room&&!(had&&me.room.rejoin(pid,now)))me.room=null;return}
  if(!pid||me.conn!==conn)return;
  if(m.type==='frHello'&&/^\w{8,40}$/.test(m.uid))me.acc=m.uid;   // 同じ人かどうかを見分ける印。ほかの人には送らない
  if(friends.on(me,pid,m,x=>conn.send({...x,now:Date.now()}))){if(me.fr&&m.type==='frHello'){seen.delete(pid);seen.set(pid,{id:me.fr.id,uid:me.fr.uid});if(seen.size>2000)seen.delete(seen.keys().next().value)}return}
  if(m.type==='report'){report(me,pid,m,now).catch(e=>console.error(e));return}
  if(m.type==='block'){if(now-(me.bt||0)<600)return;me.bt=now;block(me,pid,m,now);return}
  if(m.type==='profile'){me.name=clean(m.name);look(m);return}
  const hide=u=>!!me.fr&&friends.cut(me.fr,{uid:u});
  if(m.type==='board'){me.uid=/^\w{8,40}$/.test(m.uid)?m.uid:null;const k=Math.max(0,Math.min(Logic.COURSES.length-1,m.course|0));if(me.uid)ranks.rename(me.uid,me.name,me.avatar);conn.send({type:'board',course:k,...ranks.top(me.uid,k,hide),now});return}
  if(m.type==='boardTop'){if(now-(me.tt||0)<300)return;me.tt=now;const one=typeof m.t==='number'&&typeof m.name==='string';conn.send({type:'boardTop',course:m.course,...(one?{q:m.t+m.name.slice(0,40)}:{}),...(one?ranks.best(m.course,m.t,m.name):ranks.best(m.course,undefined,undefined,hide)),now});return}
  if(m.type==='taPost'){if(!/^\w{8,40}$/.test(m.uid)||now-(me.ta||0)<1200)return;me.ta=now;const r=ranks.post(m.uid,me.name,me.avatar,m.course,m.p,m.i,m.pc);if(r)conn.send({type:'boardMe',course:m.course,quiet:m.quiet?1:0,...r,now});return}
  // 1人が持てる席は1つ。同じ人が別の画面(別のタブ、LINE の中とブラウザなど)で席を持っていれば、その席を引きつぐ
  const same=r=>{if(!me.acc)return null;for(const[id,c]of clients)if(id!==pid&&c.acc===me.acc&&c.room===r&&r.of(id)&&!r.of(id).left)return id;return null};
  const out=(id,go)=>{const c=clients.get(id),r=c.room;c.room=null;if(go)r.leave(id,now);if(c.conn)c.conn.send({type:'moved',now});else clients.delete(id)};
  const take=r=>{if(me.room&&me.room!==r)me.room.leave(pid,now);const id=same(r);if(!id||!r.move(id,pid))return false;if(r.past)for(const s of r.past)if(s.playerId===id)s.playerId=pid;me.room=r;out(id);r.rejoin(pid,now);return true};
  // 部屋に、ブロックした相手(1)か、自分をブロックした相手(2)がいるか
  const bar=r=>{let n=0;if(me.fr)for(const s of r.seats){if(s.left||s.playerId===pid)continue;const c=clients.get(s.playerId),f=c&&(c.fr||seen.get(s.playerId));if(!f||f===me.fr)continue;if(friends.cut(me.fr,f))return 1;if(friends.cut(f,me.fr))n=2}return n};
  const enter=r=>{if(r&&!r.closed){if(r===me.room&&r.of(pid)&&!r.of(pid).left)return r.state(now);if(same(r)&&take(r))return}
   if(!r||r.closed||r.phase!=='lobby'||r.seats.length>=r.maxPlayers)return conn.send({type:'error',text:'そのルームには入れません',now});   // 入れないときは、今いる部屋から出さない
   const br=bar(r);if(br)return conn.send({type:'error',text:br===1?'ブロックした相手がいるルームです':'そのルームには入れません',now});
   if(me.room)me.room.leave(pid,now);me.room=null;if(me.acc)for(const[id,c]of clients)if(id!==pid&&c.acc===me.acc&&c.room&&c.room.phase==='lobby')out(id,1);
   if(r.join({playerId:pid,name:me.name,avatar:me.avatar,flame:me.flame,cars:me.cars,paint:me.paint},now))me.room=r;else conn.send({type:'error',text:'そのルームには入れません',now})};
  const seated=()=>me.room&&me.room.of(pid)&&!me.room.of(pid).left;
  if(m.type==='sync'){if(!seated())conn.send({type:'welcome',room:0,now});else if(!me.room.cup)me.room.state(now,me.room.of(pid));return}
  if(m.type==='leave'&&m.code!==undefined&&me.room&&me.room.code!==m.code)return;   // 前の部屋を出る知らせが、おくれて届いた
  // 結果を見ている間に通信が切れて、席がなくなった人の「もう一度」
  if(m.type==='again'&&!seated()){const r=rooms.get(String(m.code));if(!r||r.closed||!r.key||r.key!==m.key)return conn.send({type:'error',inv:'gone',text:'そのルームには入れません',now});if(r.phase==='result')r.back({},now);return enter(r)}
  if(/^(createRoom|joinRoom|quickMatch)$/.test(m.type))own(m);
  if(m.type==='createRoom')enter(newRoom('private',Math.max(2,Math.min(4,m.maxPlayers|0||4)),Logic.level(m.lv)));
  else if(m.type==='joinRoom'&&m.key!==undefined){   // 招待リンク。入れないときは、今いる部屋から出さずに、わけだけ返す
   const r=rooms.get(String(m.code)),no=!r||r.closed||!r.key||r.key!==m.key?'gone':r.of(pid)||same(r)?'':r.phase!=='lobby'?'busy':r.seats.length>=r.maxPlayers?'full':['','blk','gone'][bar(r)];
   if(no)conn.send({type:'error',inv:no,text:'そのルームには入れません',now});else enter(r)}
  else if(m.type==='joinRoom')enter(rooms.get(String(m.code)));
  else if(m.type==='quickMatch'){const k=[0,1,2,3].includes(m.rank)?m.rank:-1;enter([...rooms.values()].find(r=>r.mode==='match'&&(r.rank??-1)===k&&r.phase==='lobby'&&!r.next&&!r.closed&&r.seats.length<4&&!bar(r))||(k<0?Object.assign(newRoom('match',4,Logic.level(m.lv)),{wait:9000}):Object.assign(newRoom('match',4,k),{rank:k,wait:12000})))}   // ランクマッチは、同じランクの部屋だけに入る。いなければ、ランクに合わせた強さのCPUと走る
  else if(me.room){me.room.on(pid,m,now);if(m.type==='leave'||!me.room.of(pid))me.room=null}}});
setInterval(()=>{const now=Date.now();for(const[k,r]of rooms){
 // 1つの部屋の失敗で、ほかの部屋まで止めない。同じ部屋で続くときは、その部屋だけをとじる
 try{r.update(now);r.bad=0}catch(e){if(!r.bad)console.error('部屋',k,e);if((r.bad=(r.bad||0)+1)>30){r.closed=true;for(const[id,c]of clients)if(c.room===r)send(id,{type:'welcome',room:0,now})}}
 if(r.phase==='result'&&!r.scored){r.scored=true;r.past=r.seats.map(s=>({seat:s.seat,name:s.name,playerId:s.playerId}))}if(r.closed||r.phase==='lobby'&&now-Math.max(r.born,r.joinAt||0)>1800000){rooms.delete(k);for(const[id,c]of clients)if(c.room===r){c.room=null;if(!c.conn)clients.delete(id)}}}},33);
// 思わぬ失敗があっても、走っている人を落とさない。起動できなかったときだけ終わる
process.on('uncaughtException',e=>{console.error('思わぬ失敗',e);if(!server.listening)process.exit(1)});process.on('unhandledRejection',e=>console.error('思わぬ失敗',e));
server.listen(PORT,()=>console.log('起動しました  http://localhost:'+PORT));
