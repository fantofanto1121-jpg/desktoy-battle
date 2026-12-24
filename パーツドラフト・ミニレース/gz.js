// 公開する前に流す: node gz.js  assets の js を前もって圧縮して gz/ に置く。中身が変わった物だけを作り、使わなくなった物(このスクリプトが作った .gz)は消す
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),zlib=require('zlib'),D=path.join(__dirname,'gz'),use=new Set();let made=0,size=0;
fs.mkdirSync(D,{recursive:true});
const w=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const q=path.join(d,e.name);if(e.isDirectory()){w(q);continue}if(!/\.(js|svg|webmanifest)$/.test(q))continue;
 const b=fs.readFileSync(q),n=crypto.createHash('sha1').update(b).digest('hex').slice(0,12)+'.gz',f=path.join(D,n);use.add(n);if(!fs.existsSync(f)){fs.writeFileSync(f,zlib.gzipSync(b,{level:9}));made++}size+=fs.statSync(f).size}};
w(path.join(__dirname,'assets'));let gone=0;for(const n of fs.readdirSync(D))if(/^[0-9a-f]{12}\.gz$/.test(n)&&!use.has(n)){fs.unlinkSync(path.join(D,n));gone++}
console.log(`圧縮 ${use.size}個 ${(size/1e6).toFixed(1)}MB  新しく ${made}  消した ${gone}`);
