'use strict';
/* 画面とは別の所(Worker)で動く計算。コースの組み立てと、雲のもとの絵をここで作る。
   画面の側は止まらずに動き続ける。使えない端末では、race3d.js が画面の側で同じ計算をする */
let has=new Set();
onmessage=e=>{const m=e.data;try{
 if(m.noise){importScripts(m.noise);const r=Sky.calc();postMessage({k:'noise',r},[r.vol.d.buffer,r.flat.d.buffer]);close();return}
 if(m.logic){self.Logic=new Function(m.logic+';return Logic')();importScripts(m.world);return}
 if(m.js&&!has.has(m.js)){importScripts(m.js);has.add(m.js)}
 const d=World.make(m.i,m.uv,m.uv2,m.look,m.lt),s=World.save(),B=new Set(),eat=o=>{for(const k in o||{}){let v=o[k];if(!ArrayBuffer.isView(v))continue;if(v.byteLength<v.buffer.byteLength)v=o[k]=v.slice();B.add(v.buffer)}};   // 余分にとった分は切りおとして渡す
 for(const o of[d.road,d.grd,d.cutg,d.rail,d.water,d.dec,...d.spr,d.prop,d.dynm,d.finm,s.g,s.CG])eat(o);
 postMessage({k:'course',id:m.id,d,s},[...B])}catch(x){postMessage({k:'err',id:m.id,e:String(x&&x.message||x)})}};
