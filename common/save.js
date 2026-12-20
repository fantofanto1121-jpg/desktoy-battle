'use strict';
/* 2つのゲームで共通の、端末への保存。
   中身は数字が読めない形にして、印(SHA-256)を付ける。1文字でも書きかえると印が合わなくなり、ひとつ前の正しい記録に戻す。
   端末の中だけの仕組みなので、プログラムを読んで作りこまれた書きかえまでは止められない。会員のデータはサーバーが確かめる(members.js と guard.js)。 */
const Keep=(()=>{
 const K=new Uint32Array(64),H0=new Uint32Array(8);{let n=0;const f=v=>(v-Math.floor(v))*4294967296|0;for(let c=2;n<64;c++){let p=true;for(let i=2;i*i<=c;i++)if(c%i===0){p=false;break}if(p){if(n<8)H0[n]=f(Math.sqrt(c));K[n++]=f(Math.cbrt(c))}}}
 function sha(b){const l=b.length,n=(l+72>>6)<<6,m=new Uint8Array(n),v=new DataView(m.buffer),h=Uint32Array.from(H0),w=new Uint32Array(64);m.set(b);m[l]=128;v.setUint32(n-8,Math.floor(l/536870912));v.setUint32(n-4,l<<3);
  for(let o=0;o<n;o+=64){for(let i=0;i<16;i++)w[i]=v.getUint32(o+i*4);for(let i=16;i<64;i++){const a=w[i-15],e=w[i-2];w[i]=w[i-16]+((a>>>7|a<<25)^(a>>>18|a<<14)^a>>>3)+w[i-7]+((e>>>17|e<<15)^(e>>>19|e<<13)^e>>>10)}
   let[a,b1,c,d,e,f,g,q]=h;for(let i=0;i<64;i++){const t=q+((e>>>6|e<<26)^(e>>>11|e<<21)^(e>>>25|e<<7))+(e&f^~e&g)+K[i]+w[i]|0,u=((a>>>2|a<<30)^(a>>>13|a<<19)^(a>>>22|a<<10))+(a&b1^a&c^b1&c)|0;q=g;g=f;f=e;e=d+t|0;d=c;c=b1;b1=a;a=t+u|0}
   h[0]+=a;h[1]+=b1;h[2]+=c;h[3]+=d;h[4]+=e;h[5]+=f;h[6]+=g;h[7]+=q}
  const r=new Uint8Array(32),x=new DataView(r.buffer);for(let i=0;i<8;i++)x.setUint32(i*4,h[i]);return r}
 const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true}),cat=(...a)=>{const r=new Uint8Array(a.reduce((s,x)=>s+x.length,0));let o=0;for(const x of a){r.set(x,o);o+=x.length}return r};
 const b64=u=>{let r='';for(let i=0;i<u.length;i+=8190)r+=btoa(String.fromCharCode(...u.subarray(i,i+8190)));return r.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 const key=n=>sha(enc.encode('niwa-race/'+n+'/7b1e5d0c93')),mac=(k,b)=>sha(cat(k,sha(cat(k,b)))).subarray(0,18);
 const mix=(k,salt,b)=>{let s=new DataView(sha(cat(k,salt)).buffer).getUint32(0)|1;const r=new Uint8Array(b.length);for(let i=0;i<b.length;i++){s^=s<<13;s^=s>>>17;s^=s<<5;r[i]=b[i]^s&255}return r};
 // n は保存の名前。ほかの名前で作ったものは開けない
 const seal=(n,o)=>{const k=key(n),salt=crypto.getRandomValues(new Uint8Array(6)),b=cat(salt,mix(k,salt,enc.encode(JSON.stringify(o))));return'K1.'+b64(b)+'.'+b64(mac(k,b))};
 const open=(n,s)=>{try{const m=/^K1\.([\w-]+)\.([\w-]{24})$/.exec(s);if(!m)return null;const k=key(n),b=un(m[1]);if(b64(mac(k,b))!==m[2])return null;return JSON.parse(dec.decode(mix(k,b.subarray(0,6),b.subarray(6))))}catch{return null}};
 const ls={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch{return false}},del(k){try{localStorage.removeItem(k)}catch{}}};
 const OLD=Date.UTC(2027,2,31),last={};let bad=false,at=0;
 // 前の版の、印のない記録。2027年3月末までは受け取って、新しい形に直す
 const legacy=s=>{if(Date.now()>OLD||!s||s[0]!=='{')return null;try{return JSON.parse(s)}catch{return null}};
 return{seal,open,legacy,raw:k=>ls.get(k+'_k'),
  get bad(){return bad},get at(){return at},
  read(k){const a=ls.get(k+'_k');if(a===null&&ls.get(k+'_k2')===null)return legacy(ls.get(k));const r=open(k,a)||open(k,ls.get(k+'_k2'));if(!open(k,a))bad=true;return r},
  write(k,o){const s=seal(k,o);if(!ls.set(k+'_k',s)){ls.del(k+'_k2');if(!ls.set(k+'_k',s))return false}const t=Date.now();at=t;if(!(t-last[k]<60000)){last[k]=t;ls.set(k+'_k2',s)}ls.del(k);return true}}
})();
