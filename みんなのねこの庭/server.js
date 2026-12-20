// みんなのねこの庭のサーバー。起動: node server.js (ポートは環境変数 PORT、初期値 8107)
// 追加パッケージは不要。庭のルールは index.html の <script id="logic"> をそのまま使う。
'use strict';
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),zlib=require('zlib');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const Logic=new Function(html.match(/<script id="logic">([\s\S]*?)<\/script>/)[1]+';return Logic')();
const PORT=+process.env.PORT||8107;
const friends=require('./friends.js')({clean:s=>clean(s),codeOf:pid=>{const c=clients.get(pid),r=c&&c.room,o=r&&!r.closed&&r.owner();return o&&o.pid===pid&&r.g.visibility!=='secret'&&r.members.length<4?r.g.roomCode:null}});
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json; charset=utf-8','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav'};
const cache=new Map();   // 起動中に変わらないので、圧縮した結果を持っておく
const members=require('../common/members.js')({game:'cat',guard:require('./guard.js')(Logic)});
const server=http.createServer((q,s)=>{{let p='';try{p=new URL(q.url,'http://x').pathname}catch{}if(members(q,s,p))return}if(q.method!=='GET'&&q.method!=='HEAD'){s.writeHead(405);return s.end()}let p;try{p=decodeURIComponent(new URL(q.url,'http://x').pathname)}catch{s.writeHead(400);return s.end()}
 if(p==='/healthz'){s.writeHead(200,{'Content-Type':'text/plain'});return s.end('ok')}
 if(p==='/')p='/index.html';const f=path.normalize(path.join(__dirname,p));
 if(p!=='/index.html'&&!f.startsWith(path.join(__dirname,'assets')+path.sep)){s.writeHead(404);return s.end()}
 const out=c=>{const gz=c.gz&&/\bgzip\b/.test(q.headers['accept-encoding']||''),h={'Content-Type':TYPES[path.extname(f)]||'application/octet-stream','Cache-Control':/[?&]v=\d/.test(q.url)?'public, max-age=31536000, immutable':'no-cache','ETag':c.tag,'Vary':'Accept-Encoding','X-Content-Type-Options':'nosniff','X-Frame-Options':'SAMEORIGIN','Referrer-Policy':'no-referrer'};
  if(q.headers['if-none-match']===c.tag){s.writeHead(304,h);return s.end()}if(gz)h['Content-Encoding']='gzip';const b=gz?c.gz:c.b;h['Content-Length']=b.length;s.writeHead(200,h);s.end(q.method==='HEAD'?undefined:b)};
 if(cache.has(f))return out(cache.get(f));
 fs.readFile(f,(e,b)=>{if(e){s.writeHead(404);return s.end()}const c={b,tag:'W/"'+crypto.createHash('sha1').update(b).digest('hex').slice(0,16)+'"',gz:/\.(html|js|svg|webmanifest)$/.test(f)?zlib.gzipSync(b):null};cache.set(f,c);out(c)})});

// WebSocket の最小実装(テキストのみ、1通 60KB まで)
function accept(req,sock,onText,onClose){
 const key=req.headers['sec-websocket-key'];if(!key)return sock.destroy();
 sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');sock.setNoDelay(true);
 let buf=Buffer.alloc(0),closed=false,alive=true;
 const frame=(op,b)=>{const n=b.length;let h;if(n<126)h=Buffer.from([0x80|op,n]);else if(n<65536)h=Buffer.from([0x80|op,126,n>>8,n&255]);else{h=Buffer.alloc(10);h[0]=0x80|op;h[1]=127;h.writeBigUInt64BE(BigInt(n),2)}return Buffer.concat([h,b])};
 const end=()=>{if(!closed){closed=true;clearInterval(iv);sock.destroy();onClose()}};
 const iv=setInterval(()=>{if(!alive)return end();alive=false;sock.write(frame(9,Buffer.alloc(0)))},15000);
 sock.on('data',d=>{buf=Buffer.concat([buf,d]);for(;;){if(closed||buf.length<2)return;const op=buf[0]&15;let n=buf[1]&127,o=2;
  if(!(buf[1]&128)||!(buf[0]&128)||n===127)return end();if(n===126){if(buf.length<4)return;n=buf.readUInt16BE(2);o=4}if(n>60000)return end();if(buf.length<o+4+n)return;
  const m=buf.subarray(o,o+4),b=Buffer.from(buf.subarray(o+4,o+4+n));for(let i=0;i<n;i++)b[i]^=m[i&3];buf=buf.subarray(o+4+n);alive=true;
  if(op===8)return end();if(op===9)sock.write(frame(10,b));if(op===1)onText(b.toString('utf8'))}});
 sock.on('close',end);sock.on('error',end);
 return{send:o=>{if(!closed)sock.write(frame(1,Buffer.from(JSON.stringify(o))))},end}}

const rooms=new Map(),clients=new Map();   // 番号 -> 庭、pid -> {conn, room}
const send=(pid,m)=>{const c=clients.get(pid);if(c&&c.conn)c.conn.send(m)};
const clean=s=>String(s||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,8)||'ゲスト';
const who=(pid,c)=>({pid,name:c.name,breed:c.breed,wallet:c.wallet});
function newRoom(pid,c,garden){let code;do code=String(crypto.randomInt(1000,10000));while(rooms.has(code));const now=Date.now(),r=new Logic.Garden({garden,now,send});r.g.roomCode=code;rooms.set(code,r);c.room=r;const m=r.add({...who(pid,c),owner:true},now);r.state(m,now);
 r.onAdmit=(p,t)=>{const k=clients.get(p.pid);if(!k||!k.conn||k.want!==r)return;k.want=null;if(r.join(who(p.pid,k),t)==='ok')k.room=r};
 r.onRefuse=(p,t)=>{const k=clients.get(p.pid);if(k&&k.want===r){k.want=null;send(p.pid,{type:'error',text:'今は庭に入れません',now:t})}};return r}
// 同時接続は全体で500、1つの接続から1秒に60通まで。別サイトのページからの接続は受けない
let online=0;
server.on('upgrade',(req,sock)=>{let pid=null,me=null,quota=60,qt=Date.now();sock.on('error',()=>{});
 let origin=null;try{origin=req.headers.origin&&new URL(req.headers.origin).host}catch{origin='?'}
 if(online>=500||rooms.size>=300||origin&&origin!==req.headers.host)return sock.destroy();online++;sock.once('close',()=>online--);
 const conn=accept(req,sock,text=>{const t=Date.now();quota=Math.min(60,quota+(t-qt)*.06);qt=t;if(--quota<0)return;let m;try{m=JSON.parse(text)}catch{return}try{handle(m)}catch(e){console.error(e)}},()=>{if(me&&me.conn===conn){me.conn=null;friends.off(me);me.want=null;if(me.room)me.room.offline(pid,Date.now());else clients.delete(pid)}});
 const handle=m=>{if(!m||typeof m!=='object')return;const now=Date.now();
  if(m.type==='hello'){if(pid||!/^p_\w{1,40}$/.test(m.pid))return;pid=m.pid;me=clients.get(pid)||{room:null,want:null};const old=me.conn;me.conn=conn;if(old){old.send({type:'kicked'});old.end()}
   const live=me.room&&!me.room.closed&&rooms.get(me.room.g.roomCode)===me.room&&me.room.of(pid);if(!live){me.room=null;me.wallet=Logic.cleanWallet(m.wallet)}me.name=clean(m.name);me.breed=Logic.BREEDS.includes(m.breed)?m.breed:'三毛';clients.set(pid,me);if(live)me.room.rejoin(pid,now);return}
  if(!pid||me.conn!==conn)return;
  if(friends.on(me,pid,m,x=>conn.send({...x,now:Date.now()})))return;
  if((m.type==='createRoom'||m.type==='joinRoom')&&!me.room&&m.wallet)me.wallet=Logic.cleanWallet(m.wallet);
  if(m.type==='resume'){if(!me.room)conn.send({type:'noRoom',now})}
  else if(m.type==='createRoom'){if(me.room)me.room.leave(pid,now);me.want=null;newRoom(pid,me,m.garden)}
  else if(m.type==='joinRoom'){const r=rooms.get(String(m.code));if(r&&r===me.room)return;
   if(r&&!r.closed){const o=r.owner(),h=o&&clients.get(o.pid);if(h&&friends.pals(h,me)&&!r.g.friends.includes(pid))r.g.friends.push(pid)}   // フレンドどうしは、返事を待たずに入れる
   const a=r?r.join(who(pid,me),now):'no';if(a==='no')conn.send({type:'error',text:'そのルームには入れません',now});else{if(me.room)me.room.leave(pid,now);me.room=a==='ok'?r:null;me.want=a==='wait'?r:null;if(a==='wait')conn.send({type:'wait',now})}}
  else if(me.room){if(m.type==='view')return;if(m.type==='profile'){m.name=me.name=clean(m.name)}me.room.on(pid,m,now);if(m.type==='leave')me.room=null}}});
setInterval(()=>{const now=Date.now();for(const[k,r]of rooms){r.update(now);if(r.closed){rooms.delete(k);for(const[id,c]of clients)if(c.room===r){c.room=null;if(!c.conn)clients.delete(id)}}}},200);
server.listen(PORT,()=>console.log('起動しました  http://localhost:'+PORT));
