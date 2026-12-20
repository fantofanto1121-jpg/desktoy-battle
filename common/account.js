'use strict';
/* 会員登録、ログイン、会員のデータの自動保存。2つのゲームで共通。
   使い方: Acct.init({key, state, adopt, safe, paused, toast, theme, changed})  画面の部品は自分で持つ */
const Acct=(()=>{
 let C=null,conf=null,tok='',tokEnd=0,sent='',busy=null,wait=null,timer=0,fails=0,hand=false;const N='acct';let me=null;
 const keep=()=>{if(me)Keep.write(N,me);else for(const k of['_k','_k2'])try{localStorage.removeItem(N+k)}catch{}if(C)C.changed()};
 const J=async(u,o)=>{const r=await fetch(u,{...o,signal:AbortSignal.timeout?AbortSignal.timeout(12000):undefined}),j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.error&&j.error.message||j.why||'down'),{status:r.status});return j};
 const ID=p=>(conf.base?conf.base+'/identity':'https://identitytoolkit.googleapis.com')+'/v1/accounts:'+p+'?key='+encodeURIComponent(conf.key);
 const id=(p,b)=>J(ID(p),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
 const post=(p,b,more)=>J('/api/'+p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b),...more});
 async function config(){if(conf&&conf.on)return conf;if(!/^http/.test(location.protocol))return conf={on:0};try{conf=await J('/api/account')}catch{conf={on:0,off:1}}return conf}
 async function token(){if(tok&&Date.now()<tokEnd)return tok;await config();if(!conf.on)throw new Error('off');let r;try{r=await J((conf.base?conf.base+'/token':'https://securetoken.googleapis.com/v1/token')+'?key='+encodeURIComponent(conf.key),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:me.rt})})}catch(e){if(e.status===400){me.out=1;keep()}throw e}
  tok=r.id_token;tokEnd=Date.now()+(+r.expires_in-120)*1000;if(r.refresh_token!==me.rt){me.rt=r.refresh_token;keep()}return tok}
 const took=r=>{tok=r.idToken;tokEnd=Date.now()+(+r.expiresIn-120)*1000;return{rt:r.refreshToken,uid:r.localId,email:r.email,rev:0,at:0,sid:Math.random().toString(36).slice(2,12)+'x0000'.slice(0,4)}};
 const take=(r,msg)=>{wait={r,msg};apply()};
 // サーバーの記録に置きかえる。レース中などは、終わるまで待つ
 function apply(){if(!wait||!C.safe())return;const{r,msg}=wait;wait=null;me.rev=r.rev;me.at=r.t;keep();try{sessionStorage.setItem('acct_msg',msg)}catch{}C.adopt(r.state)}
 function sync(now){if(!me||me.out||wait||!hand&&!now||C.paused()||conf&&!conf.on&&!conf.off)return Promise.resolve(false);if(busy)return busy;const o=C.state(),s=JSON.stringify(o,(k,v)=>k==='simAt'||k==='nextRoll'?0:v);if(s===sent&&!now&&Date.now()-me.at<600000)return Promise.resolve(true);const u=me;
  return busy=(async()=>{try{const token0=await token(),body={token:token0,rev:me.rev,sid:me.sid,state:o},big=JSON.stringify(body).length>60000,r=await post('save',body,{keepalive:document.hidden&&!big});if(me!==u)return false;fails=0;
    if(r.state)take(r,r.why==='old'?'ほかの端末で遊んだ記録を読み込みました':'記録が合わない所があったので、サーバーの記録に直しました');else if(r.why==='none'){me.rev=0;keep();setTimeout(()=>sync(true),3000)}else{sent=s;me.rev=r.rev;me.at=r.t;keep()}return true}
   catch(e){fails++;if(e.status===401){tok='';if(fails>3&&me){me.out=1;keep()}}else if(e.status===429)setTimeout(()=>sync(true),2500);return false}finally{busy=null;C.changed()}})()}
 const WORDS=[[/EMAIL_EXISTS/,'このメールアドレスは、もう登録されています。「ログイン」を使ってください'],[/INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND|USER_NOT_FOUND/,'メールアドレスかパスワードがちがいます'],[/INVALID_EMAIL|MISSING_EMAIL/,'メールアドレスの形が正しくありません'],[/WEAK_PASSWORD|PASSWORD_DOES/,'もっと長いパスワードにしてください'],[/TOO_MANY/,'何度も試したため、しばらく使えません。時間をおいてください'],[/USER_DISABLED/,'この会員は使えなくなっています'],[/OPERATION_NOT|PASSWORD_LOGIN_DISABLED|CONFIGURATION_NOT/,'会員登録の設定が終わっていません']];
 const say=e=>(WORDS.find(w=>w[0].test(e.message))||[0,'うまくつながりませんでした。もう一度お試しください'])[1];

 /* 打ちこむ窓。縮めていない大きさで、画面の上のほうに出す */
 let box=null;
 function close(){if(box){if(document.activeElement)document.activeElement.blur();box.remove();box=null}}
 function css(){if(document.getElementById('memCss'))return;const t=C.theme,s=document.createElement('style');s.id='memCss';s.textContent=`
#mem{position:fixed;inset:0;z-index:7500;overflow-y:auto;background:${t.shade};padding:max(10px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) 14px max(14px,env(safe-area-inset-left));font:700 15px/1.6 ${t.font};color:${t.ink};touch-action:pan-y}
#mem form{box-sizing:border-box;max-width:480px;margin:0 auto;background:${t.card};border-radius:22px;padding:18px 20px 16px;box-shadow:0 8px 24px rgba(0,0,0,.25)}
#mem h2{font-size:20px;margin:0 0 4px;font-weight:inherit}
#mem p{font-size:13px;color:${t.mute};margin:0 0 10px}
#mem label{display:block;font-size:13px;margin:6px 2px 3px}
#mem input{box-sizing:border-box;width:100%;height:46px;border-radius:13px;border:2px solid ${t.line};background:${t.field};color:${t.ink};padding:0 14px;font:inherit;font-size:17px;outline:none;user-select:text;-webkit-user-select:text;touch-action:auto}
#mem input:focus{border-color:${t.main}}
#mem .er{min-height:22px;font-size:13px;color:${t.bad};margin:6px 2px}
#mem .rw{display:flex;gap:10px}
#mem button{flex:1;height:48px;border:0;border-radius:24px;font:inherit;font-size:16px;cursor:pointer;background:${t.main};color:${t.mainInk}}
#mem button.sub{background:${t.sub};color:${t.subInk}}
#mem button.bad{background:${t.bad};color:#fff}
#mem button.ln{display:block;width:100%;height:40px;margin-top:4px;background:none;color:${t.link};font-size:13.5px;text-decoration:underline}
#mem button:disabled{opacity:.55}`;document.head.append(s)}
 const FORM={up:['会員登録','登録すると、ゲームの記録がサーバーに自動で保存され、ほかの端末でも続きから遊べます。',1,1,'登録する'],in:['ログイン','登録したメールアドレスとパスワードを入れてください。',1,1,'ログイン'],re:['パスワードを忘れたとき','登録したメールアドレスに、新しいパスワードを決めるためのメールを送ります。',1,0,'メールを送る'],del:['会員をやめる','会員の登録と、サーバーにある2つのゲームの記録を消します。元には戻せません。この端末の記録は残ります。',0,1,'消してやめる']};
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 async function open(k){css();close();const F=FORM[k],b=box=document.createElement('div');b.id='mem';
  b.innerHTML=`<form novalidate><h2>${F[0]}</h2><p>${F[1]}</p>${F[2]?`<label for="memE">メールアドレス</label><input id="memE" type="email" name="email" autocomplete="${k==='up'?'email':'username'}" autocapitalize="none" spellcheck="false">`:`<input type="email" name="email" autocomplete="username" value="${esc(me&&me.email||'')}" hidden>`}${F[3]?`<label for="memP">パスワード${k==='up'?'(8文字以上)':''}</label><input id="memP" type="password" name="password" autocomplete="${k==='up'?'new-password':'current-password'}">`:''}<div class="er" role="alert"></div>${k==='up'?'<p>13さいより下の人は、おうちの人に登録してもらってください。メールアドレスとパスワードは、GoogleのFirebaseが預かります。</p>':''}<div class="rw"><button type="button" class="sub" data-x="close">やめる</button><button class="${k==='del'?'bad':''}">${F[4]}</button></div>${k==='up'?'<button type="button" class="ln" data-x="in">もう会員の人はこちら</button>':k==='in'?'<button type="button" class="ln" data-x="re">パスワードを忘れたとき</button>':''}</form>`;
  document.body.append(b);for(const n of['pointerdown','pointerup','touchstart','touchend','click','keydown'])b.addEventListener(n,e=>e.stopPropagation());const er=b.querySelector('.er'),go=b.querySelector('.rw button:last-child'),E=b.querySelector('#memE'),W=b.querySelector('#memP');
  b.onclick=e=>{const x=e.target.dataset&&e.target.dataset.x;if(x==='close')close();else if(x)open(x)};(E||W).focus();
  b.querySelector('form').onsubmit=async e=>{e.preventDefault();if(go.disabled)return;er.textContent='';const email=E?E.value.trim():'',password=W?W.value:'';if(E&&!/^\S+@\S+\.\S+$/.test(email)){er.textContent='メールアドレスを入れてください';return}if(W&&password.length<(k==='up'?8:1)){er.textContent=k==='up'?'パスワードは8文字以上にしてください':'パスワードを入れてください';return}
   go.disabled=true;try{await config();if(!conf.on){er.textContent='会員登録は、まだ準備中です';return}
    if(k==='re'){await id('sendOobCode',{requestType:'PASSWORD_RESET',email}).catch(e=>{if(!/NOT_FOUND/.test(e.message))throw e});close();C.toast('メールを送りました');return}
    if(k==='del'){const r=await id('signInWithPassword',{email:me.email,password,returnSecureToken:true});await post('leave',{token:r.idToken});await id('delete',{idToken:r.idToken});me=null;tok='';keep();close();C.toast('会員をやめました');return}
    const r=await id(k==='up'?'signUp':'signInWithPassword',{email,password,returnSecureToken:true}),m=took(r);if(!m.email)m.email=email;const had=k==='in'?await post('load',{token:r.idToken}):{rev:0};if(box!==b)return;
    if(had.state){ask(m,had);return}me=m;sent='';keep();close();const ok=await sync(true);C.toast(ok?(k==='up'?'会員登録ができました':'ログインしました'):'ログインしました。記録はあとで保存します')}
   catch(e){er.textContent=say(e)}finally{go.disabled=false}}}
 // サーバーに記録があるときは、置きかえてよいか確かめる
 function ask(m,had){const d=new Date(had.t),f=box.querySelector('form');f.innerHTML=`<h2>サーバーの記録があります</h2><p>${esc(C.about(had.state))}<br>最後の保存 ${d.getMonth()+1}月${d.getDate()}日 ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}</p><p>この記録で続けます。この端末の今の記録は置きかわります。</p><div class="rw"><button type="button" class="sub" data-x="close">やめる</button><button>この記録で続ける</button></div>`;
  f.onsubmit=e=>{e.preventDefault();me=m;close();take(had,'会員の記録を読み込みました')}}
 // 開いたとき: ほかの端末で進んだ記録があれば、そちらを読む。この端末が書くのは、さわってから(2台を開いたままでも取り合わない)
 async function start(){const u=me;try{const r=await post('load',{token:await token()});if(me===u&&r.state&&r.rev!==u.rev&&r.sid!==u.sid)take(r,'ほかの端末で遊んだ記録を読み込みました')}catch{}}
 // サーバーの記録を読みなおす
 async function reload(){if(!me)return;try{const r=await post('load',{token:await token()});if(r.state)take(r,'会員の記録に戻しました')}catch{}}
 // 名前やアイコンなど、見た目だけを保存する(開発者モードの間も使う)。ほかの記録は、サーバーにあるまま
 let looked='';
 async function look(o,n=0){const s=JSON.stringify(o),u=me;if(!u||u.out||s===looked)return;try{const r=await post('save',{token:await token(),rev:u.rev,sid:u.sid,look:o});if(me!==u)return;looked=s;if(r.rev===u.rev+1){u.rev=r.rev;u.at=r.t;keep()}}catch(e){if(e.status===429&&n<3){await new Promise(f=>setTimeout(f,2300));return look(o,n+1)}}}
 return{open,close,sync,reload,look,config,get me(){return me},get on(){return!!(conf&&conf.on)},get ready(){return!!conf},
  out(){sync(true).then(()=>{me=null;tok='';sent='';keep();C.toast('ログアウトしました')})},
  init(c){C=c;me=Keep.read(N);if(me&&(!me.rt||!me.uid))me=null;let m=null;try{m=sessionStorage.getItem('acct_msg');sessionStorage.removeItem('acct_msg')}catch{}if(Keep.bad)m='保存データが書きかえられていたため、前の記録に戻しました';if(m)setTimeout(()=>C.toast(m),1800);
   config().then(()=>{C.changed();if(me)start()});addEventListener('pointerdown',()=>{hand=true},true);setInterval(()=>{apply();if(!document.hidden&&Date.now()-timer>60000){timer=Date.now();sync()}},2000);addEventListener('online',()=>sync());addEventListener('pagehide',()=>sync());document.addEventListener('visibilitychange',()=>{if(document.hidden)sync();else if(me&&!me.out&&!busy&&!C.paused())start()})}}})();   // もどってきたときも、ほかの端末で進んだ記録を読む
