// コースの看板の画像。5枚あり、全コースの道ばたに並ぶ。変えられるのは、環境変数 ADMIN_MAIL に書いた会員だけ。
// GET /api/signs …… 今の画像の番号の一覧(空なら元の絵)   GET /api/sign/番号.jpg …… 画像   POST /api/signs …… 変える(管理者だけ)
'use strict';
const crypto=require('crypto'),N=5,W=800,H=160,MAX=200000;
const no=(code,why)=>Object.assign(new Error(why),{code,why});
// JPEG で、看板と同じ大きさかを確かめる
function size(b){if(b.length<100||b[0]!==255||b[1]!==216||b[2]!==255||b[b.length-2]!==255||b[b.length-1]!==217)return null;let i=2;while(i+9<b.length){if(b[i]!==255)return null;const m=b[i+1];if(m===255){i++;continue}if(m>=192&&m<=194)return[b.readUInt16BE(i+7),b.readUInt16BE(i+5)];if(m===218||m===217)return null;i+=2+b.readUInt16BE(i+2)}return null}
module.exports=({members})=>{
 const l=Array.from({length:N},()=>({h:'',b:null}));let ready=!members.on;
 const put=(i,b)=>{l[i]=b?{h:crypto.createHash('sha1').update(b).digest('hex').slice(0,16),b}:{h:'',b:null}},list=()=>l.map(x=>x.h);
 async function load(n=0){try{const d=await members.signs(N);d.forEach((b,i)=>put(i,b));ready=true}catch(e){console.error('看板の画像を読めません',e.message);setTimeout(()=>load(n+1),Math.min(300,5*2**n)*1000).unref()}}
 if(members.on)load();
 members.posts['/api/signs']=async(user,m)=>{if(!members.admin(user))throw no(403,'admin');if(!ready)throw no(503,'down');if(m.i===undefined)return{admin:1,l:list()};
  if(!Number.isInteger(m.i)||m.i<0||m.i>=N||typeof m.img!=='string'||m.img.length>MAX*1.4)throw no(400,'bad');let b=null;
  if(m.img){b=Buffer.from(m.img,'base64');const s=b.length<=MAX&&size(b);if(!s||s[0]!==W||s[1]!==H)throw no(400,'bad')}
  await members.sign(m.i,b,user.u);put(m.i,b);console.log('看板を変えました',m.i+1,b?b.length:'元の絵');return{admin:1,l:list()}};
 // 扱ったら true を返す
 return(q,s,p)=>{if(q.method!=='GET'||!p.startsWith('/api/sign'))return false;
  if(p==='/api/signs'){s.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});s.end(JSON.stringify(ready?{l:list()}:{wait:1}));return true}
  const m=/^\/api\/sign\/([0-9a-f]{16})\.jpg$/.exec(p),x=m&&l.find(x=>x.h===m[1]);if(!x){s.writeHead(404);s.end();return true}
  s.writeHead(200,{'Content-Type':'image/jpeg','Content-Length':x.b.length,'Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'"});s.end(x.b);return true}};
