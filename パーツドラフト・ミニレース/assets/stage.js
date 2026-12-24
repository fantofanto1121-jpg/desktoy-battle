'use strict';
/* コースごとの仕掛けを描く。どこにあるかは index.html の Logic.gimAt が決める。ここは見た目だけ */
const GIM=(()=>{
const L=Logic,LAP=L.LAP,cl=(v,a,b)=>v<a?a:v>b?b:v,sm=L.smooth,TAU=Math.PI*2;
// 見えている所の仕掛けを、周ごとに数える
const each=(ci,D,far,f)=>L.GIM[ci].forEach((g,i)=>{const n=Math.floor((D-40)/LAP);for(let l=n;l<n+3;l++){const d=g.d+l*LAP,e=(g.e||g.d)+l*LAP;if(e>D-14&&d<D+far)f(g,i,l*LAP)}});
const out=(d,u)=>World.lift(d,u)-R3.at(d,u)[1];
// 立体で描く物の一覧と、地面の影や明かり
function list(ci,t,D,race){const o=[],dec=[],seed=race?race.seed:0,gone=race&&race.gone||{};each(ci,D,ci===10||ci===7?520:430,(g,i,b)=>{const d=b+g.d,a=L.gimAt(g,i,t,ci,seed);if(!a)return;switch(g.k){
 case'roll':{const z=gone['g'+i+'_'+a.n];if(z&&z.tick<=t)break;const up=Math.abs(a.x)>L.wall(d,ci)+2?Math.max(0,out(d,a.x)):0;if(L.VEH[g.n]){o.push({n:g.n,d,u:a.x,h:up+Math.sin(t*1.3)*.015,yaw:a.s*Math.PI/2});dec.push([d,a.x+.2,2.6,1.5,0,0,.5,[.01,.015,.04,.6]])}else{const R=g.n==='bale'?1.3:1.4;o.push({n:g.n,d,u:a.x,h:up+R+a.h,roll:-a.x/R});dec.push([d,a.x+.2+a.h*.2,1.5,1.5,0,0,.3,[.01,.015,.04,.6-.18*a.h]])}break}
 case'rock':{if(a.y<0)break;const q=b+a.d,up=Math.abs(a.x)>L.wall(q,ci)+2?Math.max(0,out(q,a.x)):0;o.push({n:'rock',d:q,u:a.x,h:2.25+a.h+up,pitch:-a.y/2.3});dec.push([q,a.x+.3+a.h*.2,2.9,2.9,0,0,.3,[.01,.015,.04,cl(.7-.05*a.h,0,.7)]]);break}
 }});
 // くじら。沖で、ときどきはねる
 if(ci===1)for(const[q,u,p]of[[470,74,0],[945,70,240],[200,82,110]]){const f=((t+p)%420)/75;if(f<1)for(let l=Math.floor(D/LAP);l<Math.floor(D/LAP)+2;l++){const d=l*LAP+q;if(d>D-30&&d<D+420)o.push({n:'whale',d:d+f*16-8,u,h:World.TH[1].wy-R3.at(d,0)[1]-3.5+13*4*f*(1-f),pitch:(f-.5)*1.9,roll:f*.5,k:1.25})}}
 return{o,dec}}
const A=new Float32Array(12),Q=(quad,a,b,c,d,n,col,al)=>{A.set(a);A.set(b,3);A.set(c,6);A.set(d,9);quad(A,n,col,al)},P=(at,d,u,h)=>{const o=at(d,u,h);return[o[0],o[1],o[2]]};
// けむりや水しぶきなど、1枚の絵を重ねて描く物。こさがマイナスの物は、光として足す
function parts(bill,quad,at,ci,t,D,ts,race){const seed=race?race.seed:0;each(ci,D,ci===4?200:340,(g,i,b)=>{const a=L.gimAt(g,i,t,ci,seed);if(!a)return;const d0=b+g.d;switch(g.k){
 case'rock':{if(a.y<0)break;const d=b+a.d;for(let j=0;j<12;j++){const q=(j/12+ts*1.2)%1,p=at(d-1-q*4,a.x+Math.sin(j*2.3)*1.9,.25+q*1.3);bill(p[0],p[1],p[2],1.1+q*2.2,1+q*1.7,'puff',[.62,.56,.42],a.h<.6?.50*(1-q):0,false,j)}break}
 case'roll':if(g.n==='ptrain')break;if(g.n==='tug'&&ci!==29)break;if(L.VEH[g.n])for(let j=0;j<8;j++){const q=(j/8+ts*.9)%1,p=at(d0+Math.sin(j*3)*.6,a.x-a.s*(1.5+q*3),.2+q);bill(p[0],p[1],p[2],.8+q*1.6,.8+q*1.2,'puff',[.64,.50,.34],.36*(1-q),false,j)}
  else if(a.h<.35)for(let j=0;j<6;j++){const q=(j/6+ts*2)%1,p=at(d0+Math.sin(j*3),a.x-a.s*(.6+q*2),.15+q*.7);bill(p[0],p[1],p[2],.7+q*1.3,.6+q,'puff',g.n==='snow'?[1,1,1]:[.86,.72,.40],.5*(1-q),false,j)}}});
 // 火山に舞う火の粉
 if(ci===9)for(let j=0;j<46;j++){const B=150,d=D-5+((j*37.7-D)%B+B)%B,h=(j*.37+ts*.16)%1,p=at(d,Math.sin(j*5.3)*15+Math.sin(ts+j)*.8,h*11);bill(p[0],p[1],p[2],.13,.13,'dot',[1,.5,.12],-(1-h)*.9)}}
// 自分の車に起きたことを、言葉にする。[文字, 小さい文字, 良いことか]
const SAY={tractor:['トラクター!','',0],tug:['けん引車!','',0],ptrain:['おとぎ列車!','',0],rock:['大岩!','',0]};
return{list,parts,SAY}})();
