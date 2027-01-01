// Offline helper. Only use with a trusted game file. No saves, network access or game changes.
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const D=require('./data/catalog.json');
const source=fs.readFileSync(process.argv[2],'utf8');
if(!source.includes('v'+String(D.meta.build).replace(/^v/,'')+' dev'))throw Error('Mismatched companion source');
const expose=()=>{window.exportGear=({ids,classes})=>{
 const rarities=TALS.RAR.map(({name,col},r)=>({name,col,gold:TALS.GOLD[r],icon:TALDROP.SPR[r].toDataURL()}));
 const stats=TALS.KEYS.map(k=>[k,TALS.line(k,TALS.D[k][0]),TALS.line(k,TALS.D[k][1])]);
 const odds=TALS.RANK.flatMap(pair=>pair.split(' ').map(id=>[id,...['normal','heroic','mythic'].map(d=>TALS.odds(id,d).map(c=>Number((100*c*(['spiderQ','spiderK','garg'].includes(id)?.5:1)).toFixed(4))))]));
 const pieces={};
 for(const id of ids){
   const data={},unique={};
   for(const cls of classes){
     const key=JSON.stringify(gearStats(id,cls)||{});
     (unique[key]??=[]).push(cls);
   }
   for(const [key,list] of Object.entries(unique)){
     const stat=JSON.parse(key);
     if(list.length===classes.length)data.all=stat;
     else for(const cls of list)data[cls]=stat;
   }
   pieces[id]={stats:data,desc:TRINKETS[id]?.desc};
 }
 return {rarities,stats,odds,pieces};
}};
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage();
 await p.routeWebSocket('**/*',ws=>ws.close());
 await p.route('**/*',r=>r.request().url()==='http://localhost/'?r.fulfill({contentType:'text/html',body:source.replace('let booted = false;',()=> '('+expose+')();let booted = false;')}):r.abort());
 await p.goto('http://localhost/');
 const data=await p.evaluate(arg=>window.exportGear(arg),{ids:D.items.map(i=>i.id),classes:D.classes.map(c=>c.id)});
 if(data.rarities.length!==5||data.stats.length<60||data.odds.length<20)throw Error('Incomplete equipment snapshot');
 fs.writeFileSync(path.join(__dirname,'public/gear.js'),'const gearBook='+JSON.stringify({build:D.meta.build,...data})+';\n');
 console.log(data.stats.length,data.pieces.ogreTrinket,data.pieces.scourgeWeapon.stats.all,data.stats[17]);
 }finally{await b.close()}
})();
