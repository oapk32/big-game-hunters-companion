const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{load,compare}=require('./refresh.cjs'),{engineFrom}=require('./extract.cjs');const b=load(),D=b.catalog,run=engineFrom(b.engine);
assert(D.classes.length>=21);assert(D.bosses.length>=23);assert(D.items.length>=110);assert(D.champions.some(x=>x.id==='heavy'));assert(D.champions.some(x=>x.id==='light'));assert.equal(D.difficulty.heroic.hp,2.5);
for(const c of D.classes){const r=run({cls:c.id,level:20});assert(Number.isFinite(r.stats.maxHp),c.id);assert(r.abilities.length,c.id);assert(r.abilities.some(a=>a.lines.some(l=>l.type==='P'||l.type==='M')),c.id);assert.equal(r.stats.maxHp,D.baselines[c.id].stats.maxHp)}
const a=run({cls:'hunter',level:20}),t=run({cls:'hunter',level:20,talents:{tension:3},equip:{weapon:'hideWeapon'},rf:{hideWeapon:3}});assert(t.stats.arrowDmg>a.stats.arrowDmg);assert(t.stats.physMul>a.stats.physMul);
const delta=compare(D,D);assert.equal(delta.added.length+delta.removed.length+delta.changed.length+delta.codeChanges.length,0);
let fake={pause(){},setAttribute(){},innerHTML:'',textContent:'',classList:{toggle(){}}};const doc={querySelector:()=>fake,querySelectorAll:()=>[],addEventListener:()=>{}};const src=fs.readFileSync(__dirname+'/public/app.js','utf8').replace(/\(async\(\)=>\{try\{D=await api\('\/api\/catalog'\)[\s\S]*$/,'');
const context=vm.createContext({matchMedia:()=>({matches:true}),document:doc,window:{addEventListener(){}},location:{hash:''},console,fetch:()=>{throw Error('not expected')},setInterval:()=>{},DTEST:D});
vm.runInContext(fs.readFileSync(__dirname+'/public/icons.js','utf8')+src+'\nD=DTEST;loot=indexLoot();globalThis.dashboardHTML=dashboard();globalThis.wikiHTML=wiki();globalThis.simHTML=simulator();globalThis.estimates=D.classes.map(c=>{let r=D.baselines[c.id], row=defaultAction(c.id,r);return estimate(c.id,r,[row],{duration:100,uptime:85,target:"dummy",crit:true}).total});',context);
assert(context.dashboardHTML.includes('Developer dashboard'));assert(context.wikiHTML.includes('Hunter'));assert(context.simHTML.includes('DPS laboratory'));assert(context.estimates.every(x=>Number.isFinite(x)&&x>0));
for(const tab of ['classes','bosses','items','materials','champions','maps','mobs','difficulty'])vm.runInContext(`wikiTab='${tab}';wikiSearch='';wikiSelected=null;let __temp=wiki();if(!__temp.includes('codex'))throw Error('wiki failed');`.replace('let __temp','var __temp'),context)
console.log('PASS: 21 core stat profiles, talent/gear changes, identical-version diff, all wiki views, dashboard and simulator rendering, DPS calculations.');

for(const [region,tiers] of Object.entries(D.loot.ore)){
 assert.equal(tiers.length,3,region);
 for(const weights of tiers){
  assert.equal(weights.length,4,region);
  assert.equal(weights.reduce((a,b)=>a+b),100,region);
 }
}
assert(vm.runInContext('D.classes.every(c=>D.items.every(i=>icon(i.id,c.id))) && Object.keys(D.materials).every(k=>icon(k))',context));
assert(vm.runInContext('D.classes.every(c=>c.talents.every(t=>!t.desc.includes("Description requires review")))',context));
