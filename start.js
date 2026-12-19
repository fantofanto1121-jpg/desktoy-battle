// 公開用の入口。環境変数 APP が race ならミニレース、cat ならねこの庭を起動する
'use strict';
const dir={race:'パーツドラフト・ミニレース',cat:'みんなのねこの庭'}[process.env.APP];
if(!dir){console.error('環境変数 APP に race か cat を指定してください');process.exit(1)}
require('./'+dir+'/server.js');
