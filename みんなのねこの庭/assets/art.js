'use strict';
/* 絵の一覧。3D で作って書き出した assets/art/ の画像を、名前と枠の大きさで呼び出す。
   絵は枠より少し大きく(m のぶんだけ外側まで)書き出してあり、影は別の画像になっている */
const ART_V='1',art=n=>`assets/art/${n}.webp?v=${ART_V}`;
const CAT_ID={'三毛':'mike','くろ':'kuro','しろ':'shiro','ハチワレ':'hachi','茶トラ':'chatora','サバトラ':'saba','さび':'sabi','キジトラ':'kiji','クリーム':'cream','ロシアンブルー':'blue','シャム':'siam','うしがら':'ushi','茶白':'chashiro','スコティッシュ':'fold','ベンガル':'bengal','アメショー':'ame','チンチラ':'chin','ラグドール':'rag','メインクーン':'maine','アビシニアン':'aby','パステル三毛':'pastel','オッドアイ':'odd','金色のねこ':'gold','星空のねこ':'star'};
const ITEM_ART={bed:1,kotatsu:1,tower:1,scratch:1,box:1,bowl:1,zabuton:1,pot:1,lantern:1,endai:1,furin:0,yarn:1,jarashi:1,fishtoy:1,bellball:1,can:1,katsuo:1};   // 1 は影の画像がある
const ART_M=20,IMG=(n,x,y,w,h,e='')=>`<image href="${art(n)}" x="${x}" y="${y}" width="${w}" height="${h}" ${e}/>`;
const ASSETS={},ART_DEFS='<clipPath id="ct"><rect x="8" y="26" width="144" height="108" rx="24"/></clipPath><clipPath id="stc"><rect x="11" y="11" width="108" height="104" rx="26"/></clipPath>';
{const M=ART_M,box=(n,w,h,sh)=>(sh?IMG(n+'_sh',-M,-M,w+2*M,h+2*M):'')+IMG(n,-M,-M,w+2*M,h+2*M);
 for(const i of Logic.ITEMS){const k={furniture:'家具/',tile:'庭タイル_上から/'}[i.type]||'おもちゃ_ごはん/';
  if(i.type==='tile'){ASSETS[k+i.name]=[160,160,`<rect x="8" y="34" width="144" height="108" rx="24" fill="#3B342D" opacity=".16"/><g clip-path="url(#ct)">${IMG('th_'+i.id.slice(5),-1,26,162,108,'preserveAspectRatio="xMidYMid slice"')}</g>`]}
  else ASSETS[k+i.name]=[i.w,i.h,box('i_'+i.id,i.w,i.h,ITEM_ART[i.id])+(i.id==='box'?IMG('i_box_front',-M,-M,i.w+2*M,i.h+2*M):'')]}
 for(const b in CAT_ID){const c=CAT_ID[b],g=(...a)=>a.map(n=>IMG(n,-24,-24,232,232)).join('');
  ASSETS['ねこ おすわり/'+b]=[184,184,g('sit_sh',...['tail','body','head'].map(k=>`sit_${c}_${k}`))];
  ASSETS['ねこ 香箱座り_おやすみ/'+b]=[200,152,IMG('loaf_sh',-24,-24,248,200)+IMG('loaf_'+c,-24,-24,248,200)];
  ASSETS['ねこアバター/'+b]=[110,110,IMG('face_'+c,5,5,100,100)]}
 ASSETS['通貨/にぼし']=[100,100,IMG('i_niboshi',2,2,96,96)];ASSETS['通貨/金のにぼし']=[100,100,IMG('i_niboshi_gold',2,2,96,96)];
 ASSETS['ごほうび']=[100,100,box('i_gift',100,100,1)];
 ASSETS['ロゴ/タイトルロゴ']=[360,180,IMG('logo',0,46,360,88.6)];
 // スタンプ: 白いふちのシールに、ねこと言葉をのせる
 const ST=(c,t,col,body)=>[130,130,`<rect x="7" y="11" width="116" height="114" rx="30" fill="#3B342D" opacity=".16"/><rect x="5" y="5" width="120" height="116" rx="32" fill="#FFFFFF"/><g clip-path="url(#stc)"><rect x="11" y="11" width="108" height="104" fill="${col}"/>${body}<rect x="11" y="88" width="108" height="30" fill="#FFFFFF" opacity=".92"/></g><text x="65" y="107.500" class="R" font-size="16" font-weight="900" fill="#3B342D" text-anchor="middle">${t}</text>`],
  hd=(c,k,x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${IMG(`sit_${c}_tail`,-24,-24,232,232)+IMG(`sit_${c}_body`,-24,-24,232,232)+IMG(`sit_${c}_${k}`,-24,-24,232,232)}</g>`;
 ASSETS['チャットスタンプ/よろしく']=ST('mike','よろしく','#F9DFC6',hd('mike','head',-10,4,.84));
 ASSETS['チャットスタンプ/ありがとう']=ST('shiro','ありがとう','#CFE0EC',hd('shiro','shut',-10,4,.84));
 ASSETS['チャットスタンプ/すごい']=ST('hachi','すごい','#F5E4AE',hd('hachi','head',-10,4,.84));
 ASSETS['チャットスタンプ/おやすみ']=ST('kuro','おやすみ','#CBD3EA',`<g transform="translate(-5 2) scale(.68)">${IMG('loaf_kuro',-24,-24,248,200)}</g>`)}
// 線のアイコン(24 の枠、線の太さ 1.8)
const ICONS={'庭':'M12 21v-8M12 13.500c-4.600 0-7.200-2.400-7.200-5.400C4.800 5 8 3 12 3s7.200 2 7.200 5.100c0 3-2.600 5.400-7.200 5.400ZM12 17l3.200-2.400M8.500 21h7','ずかん':'M12 6.500C10 5 7 4.500 3.500 4.800v13c3.500-.3 6.500.2 8.500 1.700 2-1.500 5-2 8.500-1.700v-13C17 4.500 14 5 12 6.500Zm0 0v13','ショップ':'M5.500 8.500h13l1 11.500h-15l1-11.500ZM8.500 11V7.500a3.500 3.500 0 0 1 7 0V11','フレンド':'M9 11.500a3.600 3.600 0 1 0 0-7.200 3.600 3.600 0 0 0 0 7.200ZM2.800 19.500c.4-3.500 2.900-5.300 6.200-5.300s5.800 1.800 6.200 5.300M15.500 4.700a3.400 3.400 0 0 1 0 6.500M18 14.700c1.900.7 3 2.300 3.200 4.800','設定':'M4 7h8.800M17.600 7H20M4 17h2.400M11.200 17H20M15.200 9.400a2.400 2.400 0 1 0 0-4.800 2.400 2.400 0 0 0 0 4.800ZM8.800 19.400a2.400 2.400 0 1 0 0-4.800 2.400 2.400 0 0 0 0 4.800Z','カメラ':'M4 8h3.500L9 5.500h6L16.500 8H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1ZM12 16.600a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7Z','もようがえ':'M5 19l.9-4L16 4.900a1.800 1.800 0 0 1 2.600 0l.5.5a1.800 1.800 0 0 1 0 2.600L9 18.100 5 19ZM14 7l3 3','回転':'M12 3.500v17M8.800 7.500 3.800 17h5V7.500ZM15.200 7.500l5 9.500h-5V7.500Z','しまう':'M4 13v6h16v-6M12 4v10M8 10.500l4 4 4-4','家具':'M5.800 11V7.300A2.300 2.300 0 0 1 8.100 5h7.800a2.300 2.300 0 0 1 2.300 2.300V11M4.700 10.800A1.700 1.700 0 0 1 6.600 12.500v2h10.800v-2a1.800 1.800 0 0 1 3.600 0V18H3v-5.500a1.700 1.700 0 0 1 1.700-1.700ZM6 18v2M18 18v2','ほし':'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM5 8.500c4 0 8.500 4 9 11M8.500 4.900c4.500 1 8.800 5.600 9.700 11.800M14 4.300c2.600 1.600 4.800 4.300 5.800 7.300','サウンド':'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500H4ZM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11','通知':'M6.200 16.500V11a5.800 5.800 0 0 1 11.600 0v5.500l1.500 1.700H4.700l1.500-1.700ZM10 20.800a2.200 2.200 0 0 0 4 0','戻る':'M14.500 5.500 8 12l6.500 6.500','閉じる':'M6.500 6.500l11 11M17.500 6.500l-11 11','プラス':'M12 5.500v13M5.500 12h13','チャット':'M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7l-4.500 4V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z'};
const PAW='M7.200 12.800c1.100-.3 1.600-1.700 1.200-3.100S6.800 7.400 5.700 7.700s-1.600 1.700-1.200 3.100 1.600 2.300 2.700 2ZM10 8.600c1.200-.1 2-1.500 1.800-3.100S10.500 2.700 9.300 2.900s-2 1.500-1.800 3 1.300 2.800 2.500 2.700ZM14 8.600c1.200.1 2.300-1.100 2.500-2.700s-.6-2.900-1.800-3-2.300 1-2.500 2.600.6 3 1.800 3.100ZM16.800 12.800c1.100.3 2.300-.6 2.700-2s-.1-2.800-1.200-3.100-2.300.6-2.700 2 .1 2.800 1.200 3.100ZM12 10.800c-2.800 0-6 4-6 6.500 0 1.700 1.200 2.600 2.600 2.600 1.300 0 2.200-.6 3.400-.6s2.100.6 3.400.6c1.400 0 2.600-.9 2.600-2.600 0-2.500-3.200-6.500-6-6.500Z';
// 先に読んでおく絵。ホームに出るものだけをローディング画面で待つ
const IMGS=new Map(),loadArt=n=>{let i=IMGS.get(n);if(!i){i=new Image();i.src=art(n);i.ok=i.decode().catch(()=>{});IMGS.set(n,i)}return i};
// ねこの絵は、会ったねこのぶんだけ先に読む。はじめて来るねこは、来たときに読む
const catArt=c=>['tail','body','head','shut'].map(k=>`sit_${c}_${k}`).concat('loaf_'+c,'walk_'+c,'face_'+c),preCat=c=>catArt(c).forEach(loadArt);
const metCats=()=>{const g=P.garden,on=new Set(['mike','kuro','shiro','chatora','saba',...Object.keys(g&&g.visits||{}),...(g&&g.visitors||[]).map(v=>v.catId)]);return Logic.CATS.map(c=>c.id).filter(id=>on.has(id))};
const ART_LATER=()=>['garden',bgN('garden'),'page',...metCats().flatMap(catArt),...Object.entries(ITEM_ART).flatMap(([k,s])=>s?['i_'+k,`i_${k}_sh`]:['i_'+k]),...Logic.CATS.map(c=>'card_'+c.id),'i_box_front','i_gift','i_gift_sh','loaf_sh','walk_sh','rims',...['grass','stone','gravel','flower','pond'].flatMap(k=>['t_'+k,'th_'+k])];
