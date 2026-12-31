const fs=require('node:fs'),path=require('node:path'),{extract,engineFrom,digest}=require('./extract.cjs');
const DATA=path.join(__dirname,'data'),BUNDLE=path.join(DATA,'bundle.json'),RAW='https://raw.githubusercontent.com/oapk32/big-game-hunters/main/';
function load(){if(fs.existsSync(BUNDLE))return JSON.parse(fs.readFileSync(BUNDLE,'utf8'));return {catalog:JSON.parse(fs.readFileSync(path.join(DATA,'catalog.json'),'utf8')),engine:fs.readFileSync(path.join(DATA,'engine.js'),'utf8')}}
function compare(old,next){
 const delta={from:old.meta.build,to:next.meta.build,added:[],removed:[],changed:[],codeChanges:[]};
 for(const k of ['classes','bosses','mobs','items','champions','maps']){const a=new Map((old[k]||[]).map(x=>[x.id,x])),b=new Map((next[k]||[]).map(x=>[x.id,x]));
 for(const [id,x] of b){if(!a.has(id))delta.added.push({category:k,id,name:typeof x.name==='string'?x.name:id});else if(JSON.stringify(a.get(id))!==JSON.stringify(x)){const y=a.get(id);const fields=Object.keys(x).filter(f=>JSON.stringify(y[f])!==JSON.stringify(x[f]));delta.changed.push({category:k,id,name:typeof x.name==='string'?x.name:id,fields,details:fields.filter(f=>typeof x[f]==='number'&&typeof y[f]==='number').map(f=>({field:f,before:y[f],after:x[f]}))})}}
 for(const [id,x] of a)if(!b.has(id))delta.removed.push({category:k,id,name:typeof x.name==='string'?x.name:id});}
 for(const kind of ['functions','sections']){const a=old.fingerprints?.[kind]||{},b=next.fingerprints?.[kind]||{};for(const id of Object.keys(b))if(a[id]!==b[id])delta.codeChanges.push({kind,id,status:a[id]?'changed':'new'});for(const id in a)if(!(id in b))delta.codeChanges.push({kind,id,status:'removed'})}
 for(const cls of next.classes){const a=old.baselines?.[cls.id]?.stats||{},b=next.baselines?.[cls.id]?.stats||{};const keys=Object.keys(b).filter(k=>typeof a[k]==='number'&&typeof b[k]==='number'&&Math.abs(a[k]-b[k])>1e-8);if(keys.length)delta.changed.push({category:'level 20 stats',id:cls.id,name:cls.name,fields:keys,details:keys.map(k=>({field:k,before:a[k],after:b[k]}))});}
 return delta;
}
async function get(url){const res=await fetch(url,{headers:{'Cache-Control':'no-cache','User-Agent':'BGH-Companion/1.0'},signal:AbortSignal.timeout(60000)});if(!res.ok)throw Error('GitHub returned '+res.status);return res;}
async function refresh(force=false,localFile=null){
 const old=load();let meta,html;
 if(localFile){html=fs.readFileSync(localFile,'utf8');const title=html.match(/<title>(.*?)<\/title>/i)?.[1]||'',m=title.match(/v(\d+)/i);if(!m)throw Error('Cannot identify build from title');meta={build:Number(m[1]),name:title.replace('Big Game Hunters · ',''),sha256:digest(html),size:Buffer.byteLength(html),source:'Local game source'};}
 else{const manifest=await (await get(RAW+'build.json')).json();if(!force&&Array.isArray(old.catalog.loot?.ore?.swamp?.[0])&&manifest.sha256===old.catalog.meta.sha256)return {changed:false,build:old.catalog.meta.build,message:'Already up to date'};const bytes=Buffer.from(await (await get(RAW+'dev.html')).arrayBuffer());if(bytes.length!==manifest.size||digest(bytes)!==manifest.sha256)throw Error('Build manifest and game file do not match yet; retry after next GitHub update. Previous snapshot kept.');html=bytes.toString('utf8');meta={...manifest,source:'https://github.com/oapk32/big-game-hunters/blob/main/dev.html'};try{const r=await (await get('https://api.github.com/repos/oapk32/big-game-hunters/commits?path=dev.html&per_page=1')).json();meta.commit=r[0]?.sha;meta.commitMessage=r[0]?.commit?.message;meta.commitDate=r[0]?.commit?.committer?.date}catch{}}
 const next=extract(html,meta);
 next.catalog.loot=require('./loot.cjs')(html);
 Object.assign(next.catalog.materials,next.catalog.loot.names);
 const stats=engineFrom(next.engine);next.catalog.baselines={};const failures=[];for(const c of next.catalog.classes){try{const p=stats({cls:c.id,level:20});if(!Number.isFinite(p.stats.maxHp)||!p.abilities.length)throw Error('invalid stat result');next.catalog.baselines[c.id]=p}catch(e){failures.push(c.id+': '+e.message)}}if(failures.length)throw Error('Stat validation failed; previous data retained: '+failures.join('; '));
 next.catalog.delta=compare(old.catalog,next.catalog);next.catalog.history=[{build:meta.build,name:meta.name,generatedAt:next.catalog.meta.generatedAt,changed:next.catalog.delta.changed.length,added:next.catalog.delta.added.length},...(old.catalog.history||[{build:old.catalog.meta.build,name:old.catalog.meta.name,generatedAt:old.catalog.meta.generatedAt}])].filter((x,i,a)=>a.findIndex(y=>y.build===x.build)===i).slice(0,20);
 if(next.catalog.meta.build<old.catalog.meta.build&&!localFile)throw Error('Older build received; refusing downgrade');
 fs.mkdirSync(DATA,{recursive:true});fs.writeFileSync(BUNDLE+'.tmp',JSON.stringify(next));fs.renameSync(BUNDLE+'.tmp',BUNDLE);return {changed:true,build:meta.build,message:'Snapshot updated',delta:next.catalog.delta};
}
if(require.main===module)refresh(process.argv.includes('--force'),process.argv.includes('--file')?process.argv[process.argv.indexOf('--file')+1]:null).then(console.log).catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={load,refresh,compare};

