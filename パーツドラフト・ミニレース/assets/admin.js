/* 管理者パネル。サーバーが管理者と認めた会員にだけ、設定の画面に入り口が出る。画像を変えるたびに、サーバーがもう一度確かめる */
const Signs=(()=>{const N=5;let l=Array(N).fill(''),t=0,job=null;
 const one=h=>h?new Promise((y,n)=>{const i=new Image();i.onload=()=>y(i);i.onerror=n;i.src='/api/sign/'+h+'.jpg'}):null;
 async function use(a){if(!Array.isArray(a)||a.length!==N||a.join()===l.join())return;const im=await Promise.all(a.map(one));l=a.slice();R3.signs(im)}
 // 開いたときと、もどってきたときに、新しい画像があるかを見る
 function sync(){if(!/^http/.test(location.protocol)||job||Date.now()-t<60000)return;t=Date.now();job=fetch('/api/signs').then(r=>r.json()).then(o=>{if(o.wait)t=Date.now()-45000;return use(o.l)}).catch(()=>{}).finally(()=>job=null)}
 sync();setInterval(()=>{if(!document.hidden&&cur!=='race')sync()},20000);
 return{N,use,get l(){return l}}})();

const Adm=(()=>{let ok='',ng='',asked='';
 const why=e=>e.status===403?'管理者だけが変えられます':e.status===400?'この画像は使えませんでした':'サーバーにつながりませんでした。もう一度ためしてください';
 return{get on(){return!!Acct.me&&ok===Acct.me.uid},get no(){return!!Acct.me&&ng===Acct.me.uid},   // no: 管理者ではないと、サーバーが答えた
  async check(){const u=Acct.me&&Acct.me.uid;if(!u||asked===u)return;asked=u;try{await Acct.call('signs',{});ok=u;if(cur==='settings')drawSettings()}catch(e){if(e.status===403)ng=u;else setTimeout(()=>{if(asked===u)asked=''},15000)}},
  async set(i,img){try{const r=await Acct.call('signs',{i,img});await Signs.use(r.l);return true}catch(e){toast(why(e));return false}}}})();

function drawAdm(){let y=8,b=T(22,y+14,'コースの看板',15,WH,'start',{D:1})+T(370,y+13,'遊んでいる全員に見えます',10.5,NL,'end',{w:800});y+=26;
 for(let i=0;i<Signs.N;i++){const on=!!Signs.l[i];b+=panel(16,y,358,126,18)+`<image href="${R3.signArt(i)}" x="32" y="${y+12}" width="326" height="65.2"/>`+T(32,y+106,'看板'+(i+1),14)+T(80,y+105,on?'自分の画像':'元の絵',10.5,NL,'start',{w:800})
  +(on?sbtn('adm:del:'+i,146,y+86,96,30,'元の絵に戻す','navy',12):'')+sbtn('adm:pick:'+i,250,y+86,108,30,'画像を変える','teal',12.5);y+=136}
 page('adm','管理者パネル','tab:4',-1,104,y,b)}
DRAW.adm=drawAdm;

/* 画像をえらんで、看板の横長の形に合わせる */
const SignEd=(()=>{const W0=800,H0=160,BG=['#FFFFFF','#111315','#D8362F','#F5BC2B','#178F81','#24316A'];let box=null,src=null,z=1,cx=0,cy=0,bg=BG[0],n=0,busy=false;const pts=new Map();
 const css=`#sgn{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(8,9,11,.88);font-family:'Noto Sans JP',sans-serif;font-weight:800;color:#fff;touch-action:none}
#sgn .w{width:min(680px,calc(100vw - 24px));max-height:calc(100dvh - 12px);overflow:auto;box-sizing:border-box;background:#1C1F23;border:1.5px solid rgba(255,255,255,.16);padding:16px 20px;display:flex;flex-direction:column;gap:11px}
#sgn canvas{width:100%;aspect-ratio:5;background:#0B0D0F;box-shadow:0 0 0 2px #FFCC00;cursor:grab;touch-action:none;display:block}#sgn h2{margin:0;font-size:19px}#sgn p{margin:0;font-size:11.5px;line-height:1.55;color:#A9ADB3}
#sgn .r{display:flex;gap:9px;align-items:center}#sgn button,#sgn label.b{font:inherit;font-size:15px;height:44px;border:0;border-radius:0;color:#fff;background:#3A3F45;display:flex;align-items:center;justify-content:center;cursor:pointer;flex:1;position:relative;overflow:hidden}
#sgn label.b input{position:absolute;inset:0;opacity:0;font-size:60px;cursor:pointer}#sgn .ok{background:#FFCC00;color:#111315}#sgn button:disabled{opacity:.4}#sgn .c{flex:none;width:34px;height:34px;border:2px solid rgba(255,255,255,.3)}#sgn .c.on{border-color:#FFCC00;box-shadow:0 0 0 2px #FFCC00}
#sgn input[type=range]{flex:1;min-width:0;height:34px;margin:0;accent-color:#FFCC00;touch-action:pan-x}#sgn label.b:focus-within,#sgn button:focus-visible{outline:3px solid #FFC62E}`;
 const q=s=>box.querySelector(s),fit=()=>Math.min(W0/src.width,H0/src.height),fill=()=>Math.max(W0/src.width,H0/src.height)/fit(),top=()=>fill()*3;
 const lim=(v,a,m)=>{const d=Math.abs(a-m);return Math.max(-d,Math.min(d,v))};
 function paint(){const c=q('canvas'),x=c.getContext('2d');x.fillStyle=src?bg:'#0B0D0F';x.fillRect(0,0,W0,H0);if(!src)return;const k=fit()*z,w=src.width*k,h=src.height*k;cx=lim(cx,w/2,W0/2);cy=lim(cy,h/2,H0/2);x.imageSmoothingQuality='high';x.drawImage(src,W0/2+cx-w/2,H0/2+cy-h/2,w,h)}
 const show=()=>{paint();for(const e of box.querySelectorAll('.ok,.all,.full,input[type=range]'))e.disabled=!src||busy;q('input[type=range]').value=src?Math.log(z)/Math.log(top())*1000:0;q('.t').textContent=src?'別の画像':'画像をえらぶ';box.querySelectorAll('.c').forEach(e=>e.classList.toggle('on',e.dataset.c===bg))};
 const zoom=v=>{const o=z;z=Math.max(1,Math.min(top(),v));cx*=z/o;cy*=z/o;show()};
 async function load(f){if(!f)return;const u=URL.createObjectURL(f);try{const i=new Image();i.src=u;await i.decode();const w=i.naturalWidth,h=i.naturalHeight;if(!w||!h)throw 0;const k=Math.min(1,3000/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));c.getContext('2d').drawImage(i,0,0,c.width,c.height);if(!box)return;src=c;z=1;cx=cy=0;show()}catch{toast('この画像は読みこめませんでした')}finally{URL.revokeObjectURL(u)}}
 async function send(){if(busy||!src)return;busy=true;show();const c=q('canvas');let s='';for(let k=.92;k>.2;k-=.08){s=c.toDataURL('image/jpeg',k).split(',')[1]||'';if(s.length<250000)break}const b=box,ok=await Adm.set(n,s);busy=false;if(box!==b)return;if(ok){close();if(cur==='adm')drawAdm();toast('看板を変えました')}else show()}
 function close(){if(box)box.remove();box=src=null;busy=false;pts.clear();removeEventListener('keydown',esc,true)}
 function esc(e){if(e.key==='Escape'){e.stopPropagation();close()}}
 function open(i){close();n=i;bg=BG[0];if(!open.css){open.css=document.createElement('style');open.css.textContent=css;document.head.append(open.css)}
  box=document.createElement('div');box.id='sgn';box.setAttribute('role','dialog');box.setAttribute('aria-label','看板の画像');
  box.innerHTML=`<div class="w"><h2>看板${i+1}の画像</h2><canvas width="${W0}" height="${H0}"></canvas><p>指で動かして、位置を合わせてください。横長の画像がきれいに入ります。遊んでいる全員に見えます。</p><div class="r"><input type="range" min="0" max="1000" value="0" aria-label="大きさ">${BG.map((c,k)=>`<button type="button" class="c" data-c="${c}" style="background:${c}" aria-label="余白の色${k+1}"></button>`).join('')}</div><div class="r"><label class="b"><span class="t"></span><input type="file" accept="image/*" aria-label="画像をえらぶ"></label><button type="button" class="all">全体を入れる</button><button type="button" class="full">いっぱいに広げる</button></div><div class="r"><button type="button" class="no">やめる</button><button type="button" class="ok">これを貼る</button></div></div>`;
  document.body.append(box);addEventListener('keydown',esc,true);q('input[type=file]').onchange=e=>{load(e.target.files[0]);e.target.value=''};q('input[type=range]').oninput=e=>zoom(Math.pow(top(),e.target.value/1000));
  q('.no').onclick=close;q('.ok').onclick=send;q('.all').onclick=()=>{cx=cy=0;zoom(1)};q('.full').onclick=()=>{cx=cy=0;zoom(fill())};for(const e of box.querySelectorAll('.c'))e.onclick=()=>{bg=e.dataset.c;show()};
  const c=q('canvas');let gap=0;const dist=()=>{const[a,b]=[...pts.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
  c.onpointerdown=e=>{try{c.setPointerCapture(e.pointerId)}catch{}pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2)gap=dist()};
  c.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p||!src||busy)return;const k=W0/c.getBoundingClientRect().width/pts.size;cx+=(e.clientX-p[0])*k;cy+=(e.clientY-p[1])*k;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const d=dist();if(gap>8)zoom(z*d/gap);gap=d}show()};
  c.onpointerup=c.onpointercancel=e=>pts.delete(e.pointerId);c.addEventListener('wheel',e=>{e.preventDefault();if(src&&!busy)zoom(z*Math.exp(-e.deltaY*.0015))},{passive:false});show()}
 return{open,close,load}})();

function admAct(a){const[k,v]=a.split(':'),i=+v;if(!Adm.on)return;switch(k){
 case'open':drawAdm();show('adm',1);break;
 case'pick':SignEd.open(i);break;
 case'del':modal(316,200,T(195,364,'元の絵に戻しますか?',18,WH,'middle',{D:1})+T(195,392,`看板${i+1}の画像は、消えます`,12,NL,'middle',{w:800})+btn('close',44,424,145,52,'やめる','navy')+btn('adm:delGo:'+i,201,424,145,52,'戻す','primary'));break;
 case'delGo':closeModal();Adm.set(i,'').then(ok=>{if(ok){if(cur==='adm')drawAdm();toast('元の絵に戻しました')}});break}}
{const a0=act;act=a=>a.startsWith('adm:')?admAct(a.slice(4)):a0(a);
 const d0=drawSettings;drawSettings=()=>{d0();Adm.check();if(Adm.on)$('#settings svg').insertAdjacentHTML('beforeend',mv(Rt(sbtn('adm:open',134,60,116,32,'管理者パネル','navy',12.5)),134,60,CX+(Dev.on?214:90),14))}}
