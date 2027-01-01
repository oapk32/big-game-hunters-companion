const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{load}=require('./refresh.cjs'),{engineFrom}=require('./extract.cjs');
const dir=path.join(__dirname,'docs'),src=path.join(__dirname,'public'),b=load();
fs.mkdirSync(dir,{recursive:true});
fs.cpSync(path.join(src,'media'),path.join(dir,'media'),{recursive:true});
for(const file of ['gear.js','icons.js','planner.html','planner.js'])fs.copyFileSync(path.join(src,file),path.join(dir,file));
const catalog={...b.catalog};
for(const key of ['fingerprints','warnings','history','delta'])delete catalog[key];
fs.writeFileSync(path.join(dir,'catalog.json'),JSON.stringify(catalog));
let html=fs.readFileSync(path.join(src,'index.html'),'utf8').replace('href="#dashboard"','href="#wiki"').replace(/\s*<button data-page="dashboard">.*?<\/button>/,'').replace('Local & read-only<br><small>Game files untouched</small>','Player portal<br><small>Read-only game data</small>').replace('Developer dashboard</span>','Hunter’s codex</span>').replace('↻ Refresh data','↻ Reload data');
fs.writeFileSync(path.join(dir,'index.html'),html);
fs.copyFileSync(path.join(src,'style.css'),path.join(dir,'style.css'));
fs.appendFileSync(path.join(dir,'style.css'),'\n@media(max-width:700px){.sidebar nav{grid-template-columns:repeat(2,minmax(0,1fr))}}\n');
let app=fs.readFileSync(path.join(src,'app.js'),'utf8');
const apiStart=app.indexOf('async function api('),gotoStart=app.indexOf('function goto(');
const client=`let statWorker, statSeq=0, pending=new Map();
async function api(url,body){
 if(url==='/api/catalog'){let r=await fetch('./catalog.json',{cache:'no-store'});if(!r.ok)throw Error('Catalog unavailable');return r.json()}
 if(url==='/api/stats'){if(!statWorker){statWorker=new Worker('./stats-worker.js');statWorker.onmessage=e=>{let p=pending.get(e.data.id);if(!p)return;pending.delete(e.data.id);e.data.error?p.reject(Error(e.data.error)):p.resolve(e.data.result)};statWorker.onerror=()=>{for(const p of pending.values())p.reject(Error('Stat worker failed'));pending.clear();statWorker.terminate();statWorker=null}}
 return new Promise((resolve,reject)=>{let id=++statSeq;pending.set(id,{resolve,reject});statWorker.postMessage({id,body})})}
 throw Error('Unsupported request');
}
`;
app=app.slice(0,apiStart)+client+app.slice(gotoStart);
app=app.replace("page='dashboard'","page='wiki'").replace("['dashboard','wiki','simulator','patches'].includes(p)?p:'dashboard'","['wiki','simulator','patches'].includes(p)?p:'wiki'").replace("{dashboard:'Developer dashboard',wiki:","{wiki:").replace("page==='dashboard'?dashboard():page==='wiki'?wiki():simulator()","page==='wiki'?wiki():simulator()").replace("location.hash.slice(1)||'dashboard'","location.hash.slice(1)||'wiki'").replace("Start server.cjs and use the local URL.","Reload the portal to try again.");
app=app.slice(0,app.indexOf('function dashboard('))+app.slice(app.indexOf('const art='));
const start=app.indexOf('async function status('),end=app.indexOf('document.addEventListener(',start);
if(start<0||end<0)throw Error('Static conversion boundaries missing');
app=app.slice(0,start)+`async function status(){if(D)setStatus('Source snapshot · '+D.meta.name+' · Updated '+new Date(D.meta.generatedAt).toLocaleDateString())}
async function refresh(){location.reload()}
`+app.slice(end);
fs.writeFileSync(path.join(dir,'app.js'),app);
const server=fs.readFileSync(path.join(__dirname,'server.cjs'),'utf8');
let safe=server.slice(server.indexOf('function safeInput('),server.indexOf('const server=http')).replace('bundle.catalog.classes','catalog.classes').replace('bundle.catalog.items','catalog.items');
const worker=b.engine+'\n'+safe+`
function projectStats(input){
 const p={cls:input.cls,level:input.level,talents:input.talents||{},equip:input.equip||{},rf:input.rf||{},pg:{},buffs:{}};
 const S=computeStats(p),abilities=[];
 for(const [key,I] of Object.entries(SLOT_INFO[p.cls]||{})){
  const lines=[];for(const [label,fn,type,suffix] of I.lines){try{const v=fn(S,p);if(Number.isFinite(v))lines.push({label,type,suffix:suffix||'',value:v,multiplier:type==='P'?S.physMul:type==='M'?S.spellMul:1})}catch{}}
  let cooldown=null;try{if(I.cd){const v=I.cd(S)*S.cdMul;if(Number.isFinite(v)&&v>0)cooldown=v}}catch{}
  abilities.push({key,lines,cooldown});
 }return {stats:S,abilities};
}
const catalog=`+JSON.stringify({classes:catalog.classes.map(({id,talents})=>({id,talents:talents.map(({id,max,tree,tier,cap,name})=>({id,max,tree,tier,cap,name}))})),items:catalog.items.map(({id,slot})=>({id,slot}))})+`;
self.onmessage=e=>{try{self.postMessage({id:e.data.id,result:projectStats(safeInput(e.data.body))})}catch(err){self.postMessage({id:e.data.id,error:err.message})}};
`;
fs.writeFileSync(path.join(dir,'stats-worker.js'),worker);fs.writeFileSync(path.join(dir,'.nojekyll'),'');
const result=engineFrom(b.engine);
let response;const context=vm.createContext({self:{postMessage:r=>response=r}});vm.runInContext(worker,context,{timeout:5000});
for(const cls of catalog.classes){const body={cls:cls.id,level:20};context.self.onmessage({data:{id:1,body}});assert(!response.error,response.error);assert.deepEqual(JSON.parse(JSON.stringify(response.result)),result(body));}
console.log('Public export: all '+catalog.classes.length+' browser-worker class calculations match local server.');


