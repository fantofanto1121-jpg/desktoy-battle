/* 自分の画像のアイコン。えらんだ写真を丸く切りぬき、192x192 の小さな JPEG に作りなおして P.pic に入れる(場所などの情報は残らない)。
   見えるのは自分と、おたがいにフレンドになっている人だけ。ほかの人には、えらんだレーサーが出る */
const myFace=()=>P.picOn&&P.pic?P.pic:P.avatar;
const FACE=new Map();   // フレンドのID -> {ph:絵の番号, pic}
const friendFace=f=>{const x=FACE.get(f.id);return x&&x.pic||f.face};
const seatFace=(seat,av)=>{if(seat===G0.you)return myFace();const s=G0.fs;if(!s||Net.room||!G0.room||G0.room.code!==s.code)return av;const x=FACE.get(s.at[seat]);return x&&x.pic||av};
// 番号が変わったフレンドの絵だけを、サーバーからもらう
function wantFace(id,ph){const x=FACE.get(id);if(!ph){if(x)FACE.delete(id);return!!x}if(!x||x.ph!==ph){FACE.set(id,{ph,pic:x?x.pic:''});Net.raw({type:'frPic',id})}return false}
function faceMsg(m){if(m.type==='frPic'){if(picOk(m.pic)){FACE.set(m.id,{ph:m.ph,pic:m.pic});facePaint()}return}
 const s={code:m.code,at:{}};for(const x of m.at){s.at[x.seat]=x.id;wantFace(x.id,x.ph)}G0.fs=s;facePaint()}
function facePaint(){const r=G0.room;if(r&&r.phase==='lobby'&&!invitePick.on)lobby();else if(r&&cur==='draft'&&r.phase==='draft'){D.pkey='';drawPlayers()}else if(!r)Fr.paint()}
function askSeats(r){if(Net.room)return;const k=r.code+':'+r.seats.map(s=>s.seat+s.name+s.online).join();if(k!==askSeats.k){askSeats.k=k;Net.raw({type:'frSeats'})}}
// レーサーの横に出す、自分の画像のわく
const faceTile=(x,y,k,on)=>P.pic?avatar(P.pic,x,y,k):G(x,y,k,C(60,60,56,'#0E1430',st(on?OR:'#5A6CB0',3)+' stroke-dasharray="9 7"')+L('M60 34 V66 M44 50 H76',WH,7,'stroke-linecap="round"')+T(60,94,'画像',21,WH,'middle'));

const Face=(()=>{const N=192,V=440;let box=null,src=null,z=1,cx0=0,cy0=0,done=null;const pts=new Map();
 const css=`#face{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(6,9,24,.88);font-family:'M PLUS Rounded 1c','Noto Sans CJK JP',sans-serif;font-weight:800;color:#fff;touch-action:none}
#face .w{display:flex;gap:22px;align-items:center;background:#1B2658;border:1.5px solid rgba(255,255,255,.16);border-radius:22px;padding:18px 22px;max-width:calc(100vw - 24px);max-height:calc(100dvh - 12px);box-sizing:border-box}
#face canvas{width:min(220px,62dvh);height:min(220px,62dvh);border-radius:50%;background:#0A0F24;box-shadow:0 0 0 4px #F3F5FC;cursor:grab;touch-action:none;flex:none}
#face .c{width:262px;display:flex;flex-direction:column;gap:9px}#face h2{margin:0;font-size:19px}#face p{margin:0;font-size:11.5px;line-height:1.55;color:#A6B2D8}
#face button,#face label.b{font:inherit;font-size:15px;height:44px;border:0;border-radius:13px;color:#fff;background:#34468A;display:flex;align-items:center;justify-content:center;cursor:pointer;flex:1;position:relative;overflow:hidden}
#face label.b input{position:absolute;inset:0;opacity:0;font-size:60px;cursor:pointer}#face .ok{background:#FF7A1A}#face button:disabled{opacity:.4}#face .r{display:flex;gap:9px}#face input[type=range]{width:100%;height:30px;margin:0;accent-color:#FF7A1A;touch-action:pan-x}#face label.b:focus-within,#face button:focus-visible{outline:3px solid #FFC62E}`;
 const q=s=>box.querySelector(s),fitK=()=>V/Math.min(src.width,src.height);
 const keep=()=>{const k=fitK()*z,a=src.width*k/2,b=src.height*k/2,m=V/2;cx0=Math.max(m-a,Math.min(a-m,cx0));cy0=Math.max(m-b,Math.min(b-m,cy0))};
 const paint=(c,n)=>{const x=c.getContext('2d'),f=n/V;x.fillStyle='#17204A';x.fillRect(0,0,n,n);if(!src)return;const k=fitK()*z*f;x.imageSmoothingQuality='high';x.drawImage(src,n/2+cx0*f-src.width*k/2,n/2+cy0*f-src.height*k/2,src.width*k,src.height*k)};
 const show=()=>{const c=q('canvas');if(src)keep();paint(c,V);q('.ok').disabled=!src;q('input[type=range]').disabled=!src;q('input[type=range]').value=z*100;q('.t').textContent=src||P.pic?'別の画像':'画像をえらぶ'};
 const zoom=v=>{const o=z;z=Math.max(1,Math.min(5,v));cx0*=z/o;cy0*=z/o;show()};
 // 大きな写真は、先に小さくしてから使う
 async function load(f){if(!f)return;const u=URL.createObjectURL(f);try{const i=new Image();i.src=u;await i.decode();const w=i.naturalWidth,h=i.naturalHeight;if(!w||!h)throw 0;const k=Math.min(1,1400/Math.min(w,h),3000/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));c.getContext('2d').drawImage(i,0,0,c.width,c.height);if(!box)return;src=c;z=1;cx0=cy0=0;show()}catch{toast('この画像は読みこめませんでした')}finally{URL.revokeObjectURL(u)}}
 function make(){const c=document.createElement('canvas');c.width=c.height=N;paint(c,N);for(let k=.9;k>.2;k-=.08){const s=c.toDataURL('image/jpeg',k).split(',')[1]||'';if(picOk(s))return s}return''}
 const set=(pic,on)=>{P.pic=pic;P.picOn=on;save();sendProfile();const f=done;close();if(f)f();else refresh()};
 function close(){if(box)box.remove();box=src=done=null;pts.clear();removeEventListener('keydown',esc,true)}
 function esc(e){if(e.key==='Escape'){e.stopPropagation();close()}}
 function open(f){close();done=f;if(!open.css){open.css=document.createElement('style');open.css.textContent=css;document.head.append(open.css)}
  box=document.createElement('div');box.id='face';box.setAttribute('role','dialog');box.setAttribute('aria-label','自分の画像をアイコンにする');
  box.innerHTML=`<div class="w"><canvas width="${V}" height="${V}"></canvas><div class="c"><h2>自分の画像</h2><p>指で動かして、位置を合わせてください。画像は、あなたとフレンドにだけ見えます。</p><input type="range" min="100" max="500" value="100" aria-label="大きさ"><div class="r"><label class="b"><span class="t"></span><input type="file" accept="image/*" aria-label="画像をえらぶ"></label>${P.pic?'<button type="button" class="del">消す</button>':''}</div><div class="r"><button type="button" class="no">やめる</button><button type="button" class="ok">これにする</button></div></div></div>`;
  document.body.append(box);addEventListener('keydown',esc,true);
  q('input[type=file]').onchange=e=>{load(e.target.files[0]);e.target.value=''};q('input[type=range]').oninput=e=>zoom(e.target.value/100);q('.no').onclick=close;if(P.pic)q('.del').onclick=()=>{set('',0);toast('画像を消しました')};
  q('.ok').onclick=()=>{const s=make();if(!s){toast('この画像は使えませんでした');return}set(s,1);toast('アイコンを変えました')};
  const c=q('canvas');let gap=0;const dist=()=>{const[a,b]=[...pts.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
  c.onpointerdown=e=>{try{c.setPointerCapture(e.pointerId)}catch{}pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2)gap=dist()};
  c.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p||!src)return;const k=V/c.getBoundingClientRect().width/pts.size;cx0+=(e.clientX-p[0])*k;cy0+=(e.clientY-p[1])*k;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const d=dist();if(gap>8)zoom(z*d/gap);gap=d}show()};
  c.onpointerup=c.onpointercancel=e=>pts.delete(e.pointerId);c.addEventListener('wheel',e=>{e.preventDefault();if(src)zoom(z*Math.exp(-e.deltaY*.0015))},{passive:false});
  if(P.pic){const i=new Image();i.onload=()=>{if(box&&!src){const x=q('canvas').getContext('2d');x.drawImage(i,0,0,V,V)}};i.src='data:image/jpeg;base64,'+P.pic}show()}
 return{open,close,load}})();
