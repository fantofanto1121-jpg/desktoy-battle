/* 前に開いたときのファイルを端末に置いておき、サーバーが眠っていても、すぐ開けるようにする。
   ページは、まずサーバーに聞く。2.5秒待っても返事がなければ、置いてある物を出す(新しい物は、届いたら次のために置きかえる)。
   ?v= の付いたファイルは、中身が変わると名前も変わるので、置いてある物をそのまま使う。通信(/api/、/ws)には、さわらない */
const C='gear-1',WAIT=2500;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);await self.clients.claim()})()));
const put=async(k,r)=>{try{const c=await caches.open(C);await c.put(k,r);const u=new URL(k,location.origin);if(u.searchParams.has('v'))for(const q of await c.keys()){const w=new URL(q.url);if(w.pathname===u.pathname&&w.search!==u.search)await c.delete(q)}}catch{}};   // 前の版は消す。入りきらなければ、置かないだけ
// 公開先が起きるまでの「準備中」の画面を、ゲームとまちがえて置かないように、サーバーの付けた印を見る
const mine=r=>r.ok&&r.headers.has('X-Gear');
async function page(e){const old=await caches.match('/',{cacheName:C}),net=fetch(e.request).then(r=>{if(mine(r))e.waitUntil(put('/',r.clone()));return r});e.waitUntil(net.catch(()=>{}));
 if(!old)return net;return Promise.race([net.then(r=>mine(r)||r.type==='opaqueredirect'?r:old,()=>old),new Promise(f=>setTimeout(()=>f(old),WAIT))])}
async function file(e){const k=e.request.url,h=await caches.match(k,{cacheName:C});if(h)return h;const r=await fetch(e.request);if(r.status===200&&!/text\/html/.test(r.headers.get('Content-Type')||''))e.waitUntil(put(k,r.clone()));return r}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin||q.headers.has('range'))return;
 if(q.mode==='navigate'){if(u.pathname==='/')e.respondWith(page(e));return}
 if(u.searchParams.has('v')&&/^\/(assets|common)\//.test(u.pathname))e.respondWith(file(e))});
