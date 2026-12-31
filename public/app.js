'use strict';
let D, page='dashboard',wikiTab='classes',wikiSearch='',wikiSelected=null,wikiItemClass='hunter',wikiDiff='normal',sim={cls:'hunter',level:20,talents:{},equip:{},rf:{},duration:100,uptime:85,target:'dummy',difficulty:'normal',crit:true,rows:[],result:null},lastRequest=0;
const $=q=>document.querySelector(q),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),num=(x,d=0)=>x!=null&&Number.isFinite(+x)?Number(+x).toLocaleString('en-US',{maximumFractionDigits:d}):'—',pct=x=>num(100*x,1)+'%',fmt=x=>typeof x==='number'?num(x,2):String(x??'—'),title=x=>String(x||'').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/_/g,' ').replace(/^./,x=>x.toUpperCase()),clsName=c=>D.classes.find(x=>x.id===c)?.name||c,matName=k=>D.materials[k]||title(k),itemName=(i,c=wikiItemClass)=>typeof i.name==='string'?i.name:i.name?.[c]||Object.values(i.name||{})[0]||i.id, treeName=(c,i)=>c.trees[i]?.name||'Branch '+(i+1),metric=(label,v,note='')=>`<div class="metric"><div class="label">${esc(label)}</div><strong>${esc(v)}</strong><small>${esc(note)}</small></div>`,badge=(s,cl='')=>`<span class="badge ${cl}">${esc(s)}</span>`,hero=(tag,name,desc)=>`<section class="hero"><div><div class="eyebrow">${esc(tag)}</div><h1>${esc(name)}</h1><p>${esc(desc)}</p></div></section>`,panel=(name,body,extra='',cl='')=>`<section class="panel ${cl}"><div class="panel-head"><h2>${esc(name)}</h2>${extra}</div>${body}</section>`,table=(heads,rows)=>`<div class="table-wrap"><table><thead><tr>${heads.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,kv=obj=>`<dl class="kv">${Object.entries(obj).map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
async function api(url,body){const r=await fetch(url,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});let j=await r.json();if(!r.ok||j.error)throw Error(j.error||r.status);return j}
function goto(p){if(p==='paragon'){location.hash='paragon';openPlanner();return}page=['dashboard','wiki','simulator'].includes(p)?p:'dashboard';location.hash=page;render()}
function render(){if(!D)return;if(page!=='paragon'&&document.body.classList.contains('planning')&&document.getElementById('motion').title==='Pause gameplay')playback(true);document.body.classList.remove('planning');document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===page));$('#crumb').textContent={dashboard:'Developer dashboard',wiki:"Hunter's codex",simulator:'DPS laboratory'}[page];$('#build').textContent='BUILD '+D.meta.build;$('#view').innerHTML=page==='dashboard'?dashboard():page==='wiki'?wiki():simulator();if(page==='simulator')simRenderResult()}
function bar(label,value,max){return `<div class="bar-row"><span>${esc(label)}</span><div class="bar-rail"><div class="bar-fill" style="width:${Math.max(1,Math.min(100,100*value/(max||1)))}%"></div></div><strong>${num(value)}</strong></div>`}
function dashboard(){let b=[...D.bosses].sort((a,b)=>b.hp-a.hp).slice(0,9),delta=D.delta,coverage=D.classes.filter(c=>D.baselines[c.id]).length,changes=delta?.changed||[],code=delta?.codeChanges||[],hist=D.history||[{build:D.meta.build,name:D.meta.name,generatedAt:D.meta.generatedAt}];let diffRows=Object.entries(D.difficulty).map(([k,x])=>[badge(x.name,k),esc('×'+x.hp),esc('×'+x.dmg),esc('×'+x.part),esc('×'+x.xp)]);
return hero('COMMAND POST','Developer dashboard','Inspect the latest game build, compare data revisions and audit mechanics without touching the game.')+
`<div class="grid metrics">${metric('Hunter classes',D.classes.length,coverage+' stat profiles loaded')}${metric('Boss definitions',D.bosses.length,'Includes encounter-specific entries')}${metric('Equipment recipes',D.items.length,'Recognized crafting entries')}${metric('Champion techniques',D.champions.length,D.classes.reduce((a,x)=>a+x.talents.length,0)+' talents indexed')}</div>`+
`<div class="grid dashboard-grid">${panel('Current build',`<div class="detail-heading"><span class="token-icon big">✦</span><div><h2>${esc(D.meta.name)}</h2><p>${D.meta.commit?esc(D.meta.commit.slice(0,12))+' · ':''}Network v${esc(D.meta.net)}</p></div></div>${kv({'Source file':'dev.html','Source size':num(D.meta.size/1e6,2)+' MB','Snapshot':new Date(D.meta.generatedAt).toLocaleString(),'Extraction':D.meta.mode,'Stat profiles':coverage+'/'+D.classes.length})}<div class="strip"><a class="btn ghost small" href="${esc(D.meta.source?.startsWith('https://github.com/')?D.meta.source:'https://github.com/oapk32/big-game-hunters')}" target="_blank" rel="noopener">View source ↗</a><button class="btn small" data-go="wiki">Open codex</button></div>`,badge('READ ONLY'))}
${panel('Difficulty multipliers',table(['Tier','HP','Damage','Parts','XP'],diffRows)+`<p class="fine">Definition values, before boss-specific scaling and encounter rules.</p>`)}
${panel('Highest base boss health',`<div class="bars">${b.map(x=>bar(x.name,x.hp,b[0].hp)).join('')}</div><p class="fine">Normal definition HP, not a complete encounter health pool. Horde uses per-unit HP.</p>`,badge('RAW HP','blue'))}
${panel('Build monitor',`<div class="list">${hist.slice(0,6).map(h=>`<div class="list-row"><div><strong>${esc(h.name||'Build '+h.build)}</strong><br><small>${esc(new Date(h.generatedAt).toLocaleString())}</small></div>${badge('v'+h.build)}</div>`).join('')}</div><div class="notice ${delta?'':'ok'}">${delta?esc(delta.added.length+' added · '+delta.changed.length+' changed · '+delta.removed.length+' removed · '+code.length+' code fingerprints changed'):'Initial pinned snapshot. Subsequent refreshes produce a version comparison automatically.'}</div>`)}
${panel('Balance laboratory',`<p class="muted">Compare repeatable direct-damage actions at level 20 under a common uptime assumption. These are not full rotations.</p>${ranking()}<button class="btn small" data-go="simulator">Open DPS laboratory →</button>`,badge('ESTIMATED','warn'),'full')}
${panel('Extraction & mechanics review',`<div class="notice">The source projection does not execute the combat loop. Procs, pets, resource rotations, specializations, set effects, Paragon and runtime overrides may need additional adapters.</div><div class="list">${D.warnings.map(x=>`<div class="list-row"><span>${esc(x)}</span>${badge('REVIEW','warn')}</div>`).join('')||'<p class="fine">No extraction errors.</p>'}</div>${code.length?'<h3 class="section-title">Changed modules / functions</h3>'+table(['Type','Name','Status'],code.slice(0,80).map(x=>[esc(x.kind),esc(x.id),badge(x.status,'warn')])):''}${changes.length?'<h3 class="section-title">Changed indexed data</h3>'+table(['Category','Record','Fields / numerical change'],changes.slice(0,100).map(x=>[esc(x.category),esc(x.name),esc(x.details?.length?x.details.map(d=>d.field+': '+fmt(d.before)+' → '+fmt(d.after)).join(', '):x.fields.join(', '))])):''}`,badge('REVIEW QUEUE','warn'),'full')}</div>`}
const art={centipede:'Hell-Centipede',wyrm:'Dunes-v17',pyro:'Pyromaniac-v21',dknight:'Cavalry-v27'};
const video=$('#hunt');
function playback(play){
  const button=$('#motion');
  button.textContent=play?'Ⅱ':'▶';
  button.title=play?'Pause gameplay':'Play gameplay';
  button.setAttribute('aria-label',button.title);
  if(play) video.play().catch(()=>playback(false));
  else video.pause();
}
$('#motion').onclick=()=>playback(video.paused);
playback(!matchMedia('(prefers-reduced-motion: reduce)').matches);

function link(tab,id,name){
  return '<a class="xref" href="#wiki/'+encodeURIComponent(tab)+'/'+encodeURIComponent(id)+'">'+(['items','materials'].includes(tab)?icon(id):'')+esc(name)+'</a>';
}
function region(b){
  const map=D.loot?.guides[b.id]?.map||'';
  return D.maps.find(m=>map.startsWith(m.name))?.id||b.maps[0]||
    ({titan:'desert',wyrm:'desert',queen:'jungle',ape:'jungle',golem:'volcano',hound:'cave',witch:'cave',garg:'transyl',vamp:'transyl',horde:'swamp',gship:'frost',rime:'frost',centipede:'volcano',apex:'ocean',sknight:'ocean'})[b.id];
}
function mapLink(id){return link('maps',id,D.maps.find(m=>m.id===id)?.name||title(id))}
function bossLink(b){return link('bosses',b.id,b.name)}
function material(id){return link('materials',id,matName(id))}
function indexLoot(){
  const data=D.loot;
  const rows=[];
  for(const b of D.bosses){
    const add=(id,rule)=>rows.push({boss:b,id,rule});
    const drops=b.drops;
    add(drops.head,'First head break');
    add(drops.limb,'Limb break');
    add(drops.limb2,'Limb break · 50% bonus');
    add(drops.kill,'Kill · '+(['centipede','titan'].includes(b.id)?'100%':'66%'));
    if(!data)continue;
    if(data.souls[b.id])add('soul_'+data.souls[b.id],'Heroic+ · 1–3 souls');
    const map=region(b);
    if(map && !['ocean','town','arena'].includes(map)){
      D.materials['gem_'+map]=D.maps.find(m=>m.id===map).name+' Gem';
      add('gem_'+map,'Regional gem · Heroic 1% / Mythical 10%');
    }
    for(const r of data.rare.filter(r=>r.boss===b.id)){
      const factor=['spiderQ','spiderK','garg'].includes(b.id) ? 0.5 : 1;
      const rates=(r.shared?[1,1,5]:[1,3,10]).map(n=>n*factor+'%');
      add(r.id,'Rare · '+rates.join(' / '));
    }
  }
  return rows;
}
function sources(id){
  if(metals.includes(id))return table(['Mining region','Normal','Heroic','Mythical'],Object.entries(D.loot?.ore||{}).map(([m,r])=>[mapLink(m),...r.map(v=>v[metals.indexOf(id)]+'%')]));
  if(id==='meat')return ['bear','wolf'].map(m=>link('mobs',m,title(m))).join(' · ');
  const extra={zflesh:'Shambler · 8%',zbone:'Runner · 8%',zvial:'Plague doctor · 24%'}[id];
  const rows=loot.filter(r=>r.id===id).map(r=>[bossLink(r.boss),mapLink(region(r.boss)),r.rule]);
  if(extra)rows.push([link('bosses','horde','Grave Horde'),mapLink('swamp'),extra]);
  return table(['Hunt','Region','Base drop'],rows)+rateKey(id);
}
function rateKey(id){
  return D.loot?.rare.some(r=>r.id===id)?'<p class="fine">Rare rolls in Normal / Heroic / Mythical order.</p>':'';
}
function huntGuide(x){
  const info=D.loot?.guides[x.id];
  let out=art[x.id]?'<div class="still"><img alt="'+esc(x.label)+' gameplay" src="media/'+art[x.id]+'.jpg"></div>':'';
  if(info){
    const m=wikiTab==='bosses'?region(x):null;
    out+='<p>'+(m?mapLink(m)+esc(info.map.slice(info.map.split(' · ')[0].length)):esc(info.map))+'</p><p>'+esc(info.desc)+'</p>';
  }
  return out;
}
function archive(){
  return '<section class="banner"><span class="overline">BIG GAME HUNTERS</span><h1>Hunter’s Codex</h1><a class="feature" href="#wiki/bosses/centipede">Hell Centipede <span>◆</span> Volcano &nbsp; →</a></section>';
}
let loot=[];
function openPlanner(){
  page='paragon';
  document.getElementById('build').textContent='BUILD '+D.meta.build;
  video.pause();
  document.body.classList.add('planning');
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
  if(!$('#sky-frame'))$('#view').innerHTML='<iframe id="sky-frame" title="Paragon planner · v123" src="planner.html"></iframe>';
}
function route(){
  if(location.hash==='#paragon'){openPlanner();return}
  const [section,tab,id]=location.hash.slice(1).split('/');
  if(section==='wiki' && ['classes','bosses','materials','maps','mobs','items','champions','difficulty'].includes(tab)){
    wikiTab=tab;
    wikiSelected=id||null;
    wikiSearch='';
    page='wiki';
    render();
    document.querySelector('.entry.active')?.scrollIntoView({block:'nearest'});
    document.querySelector(id?'#wiki-detail':'.filters')?.scrollIntoView({block:'start'});
  }else if(section!==page||!$('#view').querySelector('.filters,.hero')){
    goto(location.hash.slice(1)||'dashboard');
  }
}

function wikiData(){switch(wikiTab){case 'classes':return D.classes.map(x=>({...x,label:x.name,sub:x.role}));case'bosses':return D.bosses.map(x=>({...x,label:x.name,sub:'Level '+x.level+' · '+num(x.hp)+' HP'}));case'items':return D.items.map(x=>({...x,label:itemName(x),sub:title(x.slot)+' · '+(D.sets[x.set]?.name||title(x.set))}));case'materials':{let keys=new Set([...Object.keys(D.materials),...D.items.flatMap(x=>Object.keys(x.cost||{})),...D.bosses.flatMap(x=>Object.values(x.drops||{}))]);return [...keys].map(id=>({id,label:matName(id),sub:'Material · '+D.items.filter(i=>i.cost?.[id]).length+' recipes'})).sort((a,b)=>a.label.localeCompare(b.label))}case'champions':return D.champions.map(x=>({...x,label:x.name,sub:clsName(x.cls)+' · '+x.key}));case'maps':return D.maps.map(x=>({...x,label:x.name||title(x.id),sub:x.kicker||title(x.theme)}));case'mobs':return D.mobs.map(x=>({...x,label:x.name||title(x.id),sub:'Small monster'}));default:return []}}
function wiki(){let options=[['classes','Classes'],['bosses','Bosses'],['items','Equipment & crafting'],['materials','Materials & loot'],['champions','Champion techniques'],['maps','Regions'],['mobs','Small monsters'],['difficulty','Difficulty']];let all=wikiData(),q=wikiSearch.toLowerCase(),items=all.filter(x=>[x.label,x.id,x.sub,x.desc,x.role,...(x.talents||[]).map(t=>t.name+" "+t.desc.join(" ")),...(x.slots||[]).map(t=>t.title),...Object.values(x.name&&typeof x.name==='object'?x.name:{})].filter(Boolean).join(' ').toLowerCase().includes(q));if(!items.find(x=>x.id===wikiSelected))wikiSelected=items[0]?.id;let selected=items.find(x=>x.id===wikiSelected);return archive()+
`<div class="filters"><div class="seg">${options.map(([id,n])=>`<button data-wiki-tab="${id}" class="${wikiTab===id?'active':''}">${n}</button>`).join('')}</div></div><div class="filters"><input type="search" id="wiki-search" placeholder="Search the codex…" value="${esc(wikiSearch)}" aria-label="Search codex"><span class="fine" id="wiki-count">${items.length} entries</span>${wikiTab==='items'?'<select id="wiki-class" aria-label="Equipment class">'+D.classes.map(c=>option(c.id,c.name,wikiItemClass)).join('')+'</select>':''}</div>`+(wikiTab==='difficulty'?panel('Difficulty reference',table(['Tier','Health','Part HP','Damage','Speed','Cooldown','Boss XP'],Object.entries(D.difficulty).map(([k,x])=>[badge(x.name,k),...['hp','part','dmg','speed','cd','xp'].map(f=>esc('×'+x[f]))]))+'<p class="fine">Raw source multipliers. Boss and multiplayer exceptions are not modeled here.</p>'):`<div class="grid wiki-layout"><div class="cards" id="wiki-list">${wikiList(items)}</div><section class="panel" id="wiki-detail">${selected?wikiDetail(selected):'<div class="empty">No entries found.</div>'}</section></div>`)}
function option(v,label,selected){return `<option value="${esc(v)}" ${String(v)===String(selected)?'selected':''}>${esc(label)}</option>`}
function wikiList(items){const ico={classes:'⚔',bosses:'◆',items:'▰',materials:'✦',champions:'★',maps:'⌖',mobs:'◇'}[wikiTab];return items.map(x=>`<a href="#wiki/${wikiTab}/${encodeURIComponent(x.id)}" class="entry ${x.id===wikiSelected?'active':''}" data-wiki-id="${esc(x.id)}"><span class="token-icon" style="color:${/^#[\da-f]{3,8}$/i.test(x.color||'')?x.color:'#e8c57d'}">${icon(x.id)||ico}</span><span class="entry-body"><em>${esc(x.label)}</em><p>${esc(x.sub)}</p></span><span class="muted">›</span></a>`).join('')||'<div class="empty">No matches.</div>'}
function detailHead(x,ico='✦'){return `<div class="detail-heading"><div class="token-icon big">${icon(x.id)||ico}</div><div><h2>${esc(x.label)}</h2><p>${esc(x.sub)}</p></div></div>`}
const drafts=new Map();
const gates=[0,3,5,8];
function talentBuild(c,edit){
  if(edit)return sim;
  if(!drafts.has(c.id)) drafts.set(c.id,{level:20,talents:{}});
  return drafts.get(c.id);
}
function used(build){return Object.values(build.talents).reduce((a,b)=>a+b,0)}
function invested(c,build,tree,tier=4){
  return c.talents.reduce((n,t)=>n+(t.tree===tree && t.tier<tier?build.talents[t.id]||0:0),0);
}
function lockReason(c,t,b){
  if(b.talents[t.id]>=t.max)return 'Max rank';
  if(used(b)>=b.level-1)return 'No free points';
  if(t.cap&&c.talents.some(q=>q.cap&&q.id!==t.id&&b.talents[q.id]))return 'One specialization only';
  if(invested(c,b,t.tree,t.tier)<gates[t.tier])return 'Requires '+gates[t.tier]+' '+treeName(c,t.tree)+' points';
  return '';
}
function talentNote(c,t,b){
  const n=b.talents[t.id]||0;
  const lines=[t.name+' · '+n+'/'+t.max];
  if(n)lines.push('Now · '+t.desc[n-1]);
  if(n<t.max)lines.push('Next · '+t.desc[n],lockReason(c,t,b));
  return lines.filter(Boolean).join('\n');
}
function talentTree(c,edit=false,selected){
  const b=talentBuild(c,edit);
  function node(t){
    const n=b.talents[t.id]||0;
    const note=esc(talentNote(c,t,b));
    const pips=Array.from({length:t.max},(_,i)=>'<i class="'+(i<n?'filled':'')+'"></i>').join('');
    return `<div class="pick"><button class="skill ${n?'chosen':''}" data-pick="${esc(t.id)}" data-note="${note}" aria-label="${note}" aria-disabled="${!!lockReason(c,t,b)}">${t.cap?'<small>SPEC</small>':''}${esc(t.name)}<span>${pips}</span></button>${n?'<button class="refund" aria-label="Refund '+esc(t.name)+'" data-refund="'+esc(t.id)+'">−</button>':''}</div>`;
  }
  const cols=c.trees.map((tree,i)=>{
    const rows=gates.map((gate,tier)=>{
      const list=c.talents.filter(t=>t.tree===i&&t.tier===tier);
      return '<div class="tier"><small>'+(gate?gate+' pts':'Base')+'</small><div>'+list.map(node).join('')+'</div></div>';
    });
    const color=gameArt.colors[c.id]?.[i]||'#e4bd70';
    return `<section style="--branch:${color}"><h3>${esc(tree.name)} · ${invested(c,b,i)}</h3>${rows.join('')}</section>`;
  }).join('');
  const current=c.talents.find(t=>t.id===selected)||c.talents[0];
  return `<div class="builder" data-class="${c.id}" data-edit="${edit}"><div class="strip"><b>${b.level-1-used(b)} points available</b><button class="btn small ghost" data-clear-tree>Reset talents</button></div><div class="branches">${cols}</div><div class="skill-note">${esc(talentNote(c,current,b))}</div>${edit?'':'<button class="btn" data-test-tree>Test in DPS laboratory →</button>'}</div>`;
}
function talentAction(button,refund=false){
  const root=button.closest('.builder');
  const c=D.classes.find(x=>x.id===root.dataset.class);
  const edit=root.dataset.edit==='true', b=talentBuild(c,edit);
  if(button.hasAttribute('data-test-tree')){
    if(sim.cls!==c.id){sim.equip={};sim.rf={}}
    Object.assign(sim,{cls:c.id,talents:{...b.talents},level:b.level,result:null,rows:[]});
    goto('simulator');window.scrollTo(0,0);calculate(true);return;
  }
  const id=button.dataset.pick||button.dataset.refund;
  const t=c.talents.find(t=>t.id===id);
  if(button.hasAttribute('data-clear-tree'))b.talents={};
  else if(refund||button.dataset.refund){
    if(!b.talents[id])return;
    if(!--b.talents[id])delete b.talents[id];
    for(const tier of [1,2,3])if(invested(c,b,t.tree,tier)<gates[tier]){
      for(const q of c.talents)if(q.tree===t.tree&&q.tier===tier)delete b.talents[q.id];
    }
  }else if(!lockReason(c,t,b))b.talents[id]=(b.talents[id]||0)+1;
  else{root.querySelector('.skill-note').textContent=button.dataset.note;return}
  const parent=root.parentElement;
  root.outerHTML=talentTree(c,edit,id);
  if(id)parent.querySelector('[data-pick="'+CSS.escape(id)+'"]')?.focus({preventScroll:true});
  if(edit)calculate(true);
}
for(const type of ['mouseover','focusin']) document.addEventListener(type,e=>{
  const button=e.target.closest?.('[data-note]');
  if(button)button.closest('.builder').querySelector('.skill-note').textContent=button.dataset.note;
});
document.addEventListener('contextmenu',e=>{
  const button=e.target.closest('[data-pick]');
  if(button){e.preventDefault();talentAction(button,true)}
});
function icon(id,cls=wikiItemClass){
  const key=gameArt.icons[id+':'+cls]??gameArt.icons[id];
  return key==null?'':'<img class="pixel" alt="" src="'+gameArt.canvases[key]+'">';
}
const metals=['oreCopper','oreIron','oreGold','oreDiamond'];
function deposits(id){
  const rows=D.loot?.ore[id];
  if(!rows)return '';
  return '<h3 class="section-title">Mining deposits</h3>'+table(['Ore','Normal','Heroic','Mythical'],metals.map((ore,i)=>[material(ore),...rows.map(row=>row[i]+'%')]));
}

function wikiDetail(x){let out=detailHead(x)+huntGuide(x);
if(wikiTab==='classes'){let s=D.baselines[x.id];out+=`<p>${esc(x.tips?.how||x.role)}</p>`+(s?kv({'Level 20 core HP':num(s.stats.maxHp),'Armor':fmt(s.stats.armor),'Move speed':fmt(s.stats.moveSpeed),'Physical multiplier':num(s.stats.physMul,3)+'×','Magic multiplier':num(s.stats.spellMul,3)+'×'}):'')+`<h3 class="section-title">Abilities & controls</h3><div class="section-grid">${x.slots.map(sl=>`<div class="tile"><span class="kbd">${esc(sl.key)}</span><p>${esc(sl.title||'Contextual ability')}</p>${s?.abilities.find(a=>a.key===sl.key)?.lines.filter(l=>l.type==='P'||l.type==='M').map(l=>`<p>${esc(l.label)}: <b>${num(l.value*l.multiplier,1)}</b> ${l.type==='P'?'physical':'magic'}${esc(l.suffix)}</p>`).join('')||''}</div>`).join('')}</div><h3 class="section-title">Talent branches</h3>${talentTree(x)}<h3 class="section-title">Champion techniques</h3><div class="section-grid">${D.champions.filter(c=>c.cls===x.id).map(c=>`<div class="tile"><h3>${link("champions",c.id,c.name)}</h3><p>${esc(c.desc)}</p><p>${esc(c.perk)}</p></div>`).join('')}</div><button class="btn" data-sim-class="${esc(x.id)}">Compare this class →</button>`;}
else if(wikiTab==='bosses'){const d=D.difficulty[wikiDiff]||{hp:1,part:1,dmg:1,xp:1};out+=`<div class="seg">${Object.keys(D.difficulty).map(k=>`<button data-wiki-diff="${k}" class="${wikiDiff===k?'active':''}">${esc(D.difficulty[k].name)}</button>`).join('')}</div>`+kv({'Definition HP':num(x.hp*d.hp),'Level range':x.levelRange?.join('–')||x.level,'Damage scale':num(x.damageMultiplier*d.dmg,3)+'×','Physical damage received':num(x.physical,2)+'×','Magic damage received':num(x.magic,2)+'×','Base reward XP':num(x.xp*d.xp),'Move speed':fmt(x.speed)})+`<h3 class="section-title">Breakable parts</h3>${table(['Part','HP'],Object.entries(x.parts||{}).map(([k,v])=>[esc(x.partNames?.[k]||title(k)),num(v*d.part)]))}<h3 class="section-title">Material drops</h3>${table(['Material','Base drop'],loot.filter(r=>r.boss.id===x.id).map(r=>[material(r.id),r.rule]))}<p class="fine">Rare rolls in Normal / Heroic / Mythical order. Outside the Colosseum, each prior drop has a 33% repeat roll on kill.</p><button class="btn" data-target="${esc(x.id)}">Use as DPS target →</button>`;}
else if(wikiTab==='items'){let stats=x.stats?.[wikiItemClass];out+=`<p>${esc(D.sets[x.set]?.desc||x.desc||'')}</p><h3 class="section-title">Crafting recipe</h3>${table(['Material','Required'],Object.entries(x.cost||{}).map(([k,v])=>[`${material(k)}`,num(v)]))}${Object.keys(x.cost).map(id=>`<h3 class="section-title">${material(id)}</h3>${sources(id)}`).join("")}<h3 class="section-title">Core stats · ${esc(clsName(wikiItemClass))}</h3>${stats?kv(Object.fromEntries(Object.entries(stats).map(([k,v])=>[title(k),['hp','armor','regen'].includes(k)?fmt(v):pct(v)]))):'<div class="notice">Runtime gear stats not extracted for this item.</div>'}<p class="fine">Rank 0; runtime-only gear effects and bonuses are excluded.</p>`;}
else if(wikiTab==='materials'){const items=D.items.filter(i=>i.cost?.[x.id]);out+='<h3 class="section-title">Sources</h3>'+sources(x.id)+`<h3 class="section-title">Used in ${items.length} recipes</h3>`+table(['Item','Amount'],items.map(i=>[link('items',i.id,itemName(i)),num(i.cost[x.id])]))}
else if(wikiTab==='champions'){out+=link("classes",x.cls,clsName(x.cls))+`<p>${esc(x.desc)}</p><div class="notice ok">${esc(x.perk||'Runtime technique; effect requires review.')}</div>${kv({'Class':clsName(x.cls),'Control':x.key,'Base ability':x.base})}<button class="btn ghost small" data-sim-class="${esc(x.cls)}">Open class simulator →</button>`;}
else if(wikiTab==='maps'){out+=deposits(x.id)+table(['Hunt','Location'],D.bosses.filter(b=>region(b)===x.id).map(b=>[bossLink(b),esc(D.loot?.guides[b.id]?.map||x.name)]))}
else{out+=kv(Object.fromEntries(Object.entries(x).filter(([k,v])=>typeof v==='number'||typeof v==='string').filter(([k])=>!['label','sub','id'].includes(k)).map(([k,v])=>[title(k),fmt(v)])));}
return out;}
function updateWikiSelection(){let q=wikiSearch.toLowerCase(),items=wikiData().filter(x=>[x.label,x.id,x.sub,x.desc,x.role,...(x.talents||[]).map(t=>t.name+" "+t.desc.join(" ")),...(x.slots||[]).map(t=>t.title),...Object.values(x.name&&typeof x.name==='object'?x.name:{})].filter(Boolean).join(' ').toLowerCase().includes(q));if(!items.find(x=>x.id===wikiSelected))wikiSelected=items[0]?.id;$('#wiki-count').textContent=items.length+' entries';$('#wiki-list')&&($('#wiki-list').innerHTML=wikiList(items));$('#wiki-detail')&&($('#wiki-detail').innerHTML=items.find(x=>x.id===wikiSelected)?wikiDetail(items.find(x=>x.id===wikiSelected)):'<div class="empty">No entries found.</div>')}
const AUTO={hunter:['LMB',0,'fireInterval'],barbar:['LMB',0,'autoInterval'],shaman:['LMB',0,'hammerInterval'],warlock:['LMB',0,'swordInterval'],rogue:['LMB',0,'daggerInterval'],alchemist:['LMB',0,'staffInterval'],elementalist:['LMB',0,'boltInterval'],paladin:['LMB',0,'hammerInterval'],fighter:['LMB',0,'fSpeed'],bard:['LMB',0,'songInt'],hexer:['RMB',0,'drainInt'],druid:['LMB',0,'staffInterval'],whunter:['LMB',0,'xbInterval'],dknight:['LMB',0,'flailInt'],tinker:['LMB',0,'gunInt'],wizard:['LMB',0,'boltCast'],trickster:['LMB',0,'stabInt'],samurai:['LMB',0,'slashInt'],necro:['LMB',0,'reapInt'],soldier:['LMB',0,'gunInt'],pyro:['LMB',0,'pyBoltCast']};
function actions(result){return (result?.abilities||[]).flatMap(a=>a.lines.map((l,i)=>({...l,key:a.key,id:a.key+':'+i,cooldown:a.cooldown})).filter(l=>['P','M'].includes(l.type)&&Number.isFinite(l.value)))}
function defaultAction(c,result){let p=AUTO[c],s=result?.stats||{},a=actions(result).find(x=>p&&x.key===p[0]&&x.id===p[0]+':'+p[1])||actions(result)[0];if(!a)return null;let interval=p?s[p[2]]:null, hits=1,note='Single quoted hit, excluding combo finishers and special effects.';if(c==='fighter'){interval=(D.meta.fighterJabDuration||0.24)*(s.fSpeed||1);note='Repeated jab only; combo finishers excluded.'}if(['tinker','soldier'].includes(c)&&s.mag){interval=(s.gunInt*s.mag+s.reloadT)/s.mag;if(c==='tinker'&&s.gun==='shotgun')hits=s.pellets||1;note='Reloads averaged over the magazine; assumes all selected pellets hit.'}if(c==='trickster'){hits=s.stabs||1;note='Stab series; clone, dice and bleed effects excluded.'}if(c==='hexer')note='Drain ticks only; curse and sigil damage excluded.';if(c==='wizard')note='Frost Bolt only; mana downtime must be represented by uptime.';return {id:a.id,interval:Number((interval||a.cooldown||1).toFixed(4)),hits,targets:1,share:100,note}}
function critFor(c,s){return {chance:Math.min(1,Math.max(0,c==='hunter'?(s.crit||0)+(s.gcrit||0):s.gcrit||0)),power:c==='hunter'?2+(s.critBonus||0):1.5+(s.critBonus||0)}}
function estimate(c,result,rows,opts){let s=result.stats,aa=actions(result),boss=D.bosses.find(b=>b.id===opts.target),duration=Math.max(1,+opts.duration||100),uptime=Math.max(0,Math.min(1,(+opts.uptime||0)/100)),crit=critFor(c,s);let entries=[],total=0,primary=0;for(let row of rows){let a=aa.find(x=>x.id===row.id);if(!a)continue;let interval=Math.max(.025,Number(row.interval)||1),hits=Math.max(0,Number(row.hits)||0),targets=Math.max(1,Number(row.targets)||1),share=Math.max(0,Math.min(1,Number(row.share??100)/100));let resistance=a.type==='P'?(s.striderPieces?1:boss?.physical??1):boss?.magic??1;if(a.type==='M'&&resistance<1)resistance=Math.min(1,resistance+(s.magPen||0));let expectedCrit=opts.crit&&!(a.suffix||'').includes('per s')?1+crit.chance*(crit.power-1):1,damage=a.value*a.multiplier*resistance*expectedCrit;let dps=damage*hits*uptime*share/interval;total+=dps*targets;primary+=dps;entries.push({label:a.label,key:a.key,dps:dps*targets,damage,hits,targets,interval,type:a.type,cooldown:a.cooldown,share:share*100})}let hp=boss?boss.hp*(D.difficulty[opts.difficulty]?.hp||1):null;return {total,primary,damage:total*duration,entries,crit,hp,ttk:hp&&primary>0?hp/primary:null,duration,uptime,allocation:rows.reduce((n,r)=>n+(+r.share||0),0)}}
function ranking(){let list=D.classes.map(c=>{let r=D.baselines[c.id],row=r&&defaultAction(c.id,r);return {name:c.name,id:c.id,dps:row?estimate(c.id,r,[row],{duration:100,uptime:85,target:'dummy',difficulty:'normal',crit:true}).total:0,note:row?.note||'No model'}}).sort((a,b)=>b.dps-a.dps),max=list[0]?.dps||1;return `<div class="bars">${list.slice(0,8).map(x=>`<div class="bar-row"><span>${esc(x.name)}</span><div class="bar-rail"><div class="bar-fill" style="width:${100*x.dps/max}%"></div></div><strong>${num(x.dps,1)}</strong></div>`).join('')}</div><p class="fine">Top 8 of 21 direct-action proxies; different classes' full rotations may rank differently.</p>`}
function simulator(){let c=D.classes.find(x=>x.id===sim.cls)||D.classes[0],sum=Object.values(sim.talents).reduce((a,b)=>a+b,0);return hero('BALANCE WORKBENCH','DPS laboratory','Build hunters, inspect source-derived hit values and compare controlled damage scenarios. Not a full game-engine combat replay.')+`<div class="grid sim-layout"><div class="grid">${panel('Hunter build',`<div class="form-grid"><label class="field"><b>Class</b><select id="sim-class">${D.classes.map(x=>option(x.id,x.name,c.id)).join('')}</select></label><label class="field"><b>Level</b><input id="sim-level" type="number" min="1" max="20" value="${sim.level}"></label></div><p class="fine">${esc(c.role)}</p><h3 class="section-title">Equipment</h3>${['head','chest','feet','weapon','trinket'].map(sl=>`<label class="gear-line"><span>${icon(sim.equip[sl],c.id)}${title(sl)}</span><select data-gear="${sl}">${option('','None',sim.equip[sl]||'')}${D.items.filter(i=>i.slot===sl).map(i=>option(i.id,itemName(i,c.id),sim.equip[sl])).join('')}</select><input aria-label="${sl} refinement rank" data-rank="${sl}" type="number" min="0" max="5" value="${sim.rf[sim.equip[sl]]||0}" ${sim.equip[sl]?'':'disabled'}></label>`).join('')}<div class="strip"><button class="btn ghost small" data-reset="gear">Clear gear</button><button class="btn small" id="recalc">Calculate build</button></div><h3 class="section-title">Talents</h3>${talentTree(c,true)}`,badge('CORE STATS'))}</div><div class="grid">${panel('Test conditions',`<div class="form-grid"><label class="field"><b>Duration (seconds)</b><input id="sim-duration" type="number" min="1" max="600" value="${sim.duration}"></label><label class="field"><b>Effective combat uptime (%)</b><input id="sim-uptime" type="number" min="0" max="100" value="${sim.uptime}"></label><label class="field"><b>Target</b><select id="sim-target">${option('dummy','Training dummy',sim.target)}${D.bosses.map(b=>option(b.id,b.name,sim.target)).join('')}</select></label><label class="field"><b>Difficulty (target HP)</b><select id="sim-diff">${Object.entries(D.difficulty).map(([k,v])=>option(k,v.name,sim.difficulty)).join('')}</select></label></div><label class="field" style="margin-top:10px;display:flex;align-items:center"><input id="sim-crit" type="checkbox" ${sim.crit?'checked':''}> Include approximate expected critical damage</label>`)}
<div id="sim-result"></div>
${panel('Compare all hunters',`<p class="fine">All 21 classes, level 20, no equipment or talents, 85% uptime, neutral target. A direct-action benchmark only.</p><div id="ranking">${allRanking()}</div>`,badge('NOT ROTATION DPS','warn'))}</div></div>`}
function allRanking(){let list=D.classes.map(c=>{let r=D.baselines[c.id],row=r&&defaultAction(c.id,r);return {name:c.name,id:c.id,row,dps:row?estimate(c.id,r,[row],{duration:100,uptime:85,target:'dummy',difficulty:'normal',crit:true}).total:null}}).sort((a,b)=>(b.dps??-1)-(a.dps??-1));return table(['Hunter','Modeled action','Interval','Hits','Est. DPS'],list.map(x=>[esc(x.name),esc(x.row?.id.split(':')[0]||'—'),num(x.row?.interval,3)+'s',num(x.row?.hits),`<strong>${num(x.dps,1)}</strong>`]))}
function simRenderResult(){const el=$('#sim-result');if(!el)return;let r=sim.result||D.baselines[sim.cls];if(!r){el.innerHTML=panel('Results','<div class="notice">No stat profile available for this class.</div>');return}if(!sim.rows.length){let a=defaultAction(sim.cls,r);if(a)sim.rows=[a]}const action=actions(r),calc=estimate(sim.cls,r,sim.rows,sim),s=r.stats;el.innerHTML=`<div class="grid sim-results">${metric('Est. total DPS',num(calc.total,1),'Across selected targets')}${metric('Total damage',num(calc.damage),calc.duration+' seconds')}${metric('Est. kill time',calc.ttk?num(calc.ttk,1)+'s':'—',calc.hp?num(calc.hp)+' base tier HP':'Select a boss target')}</div>`+
panel('Damage scenario',`<p class="fine">Each row models a single quoted hit/tick. Set the repeat interval, hits, targets and share of the active window. For overlapping DoTs or pets, independent full-time rows are allowed, but normal casts must share time.</p><div class="editor-row editor-label"><span>Source action</span><span>Every (s)</span><span>Hits</span><span>Targets</span><span></span></div>${sim.rows.map((row,i)=>`<div class="editor-row"><select aria-label="Damage action ${i+1}" data-row="${i}" data-field="id">${action.map(a=>option(a.id,a.key+' · '+a.label,row.id)).join('')}</select><input aria-label="Interval" data-row="${i}" data-field="interval" type="number" min="0.025" max="300" step="0.05" value="${row.interval}"><input aria-label="Hits per activation" data-row="${i}" data-field="hits" type="number" min="0" max="500" step="1" value="${row.hits}"><input aria-label="Targets" data-row="${i}" data-field="targets" type="number" min="1" max="30" value="${row.targets}"><button data-delete-row="${i}" title="Remove action">×</button></div><div class="strip fine" style="margin:0 0 12px 0"><label>Active-window share <input aria-label="Active window share percent" data-row="${i}" data-field="share" type="number" min="0" max="100" value="${row.share??100}" style="width:65px"> %</label><span>${esc(row.note||'Custom model; verify timing and hit count.')}</span></div>`).join('')}<div class="strip"><button class="btn small" id="add-action">+ Add action</button><button class="btn ghost small" id="reset-actions">Reset to basic action</button></div>${calc.allocation>100?'<div class="notice">Rows allocate more than 100% of active time. Valid only for genuinely overlapping effects; otherwise this overestimates DPS.</div>':''}${calc.entries.some(x=>x.cooldown&&x.interval+0.001<x.cooldown)?'<div class="notice">At least one repeat interval is shorter than its source cooldown. Check whether it represents a tick or a full cast.</div>':''}<h3 class="section-title">Damage contributions</h3>${table(['Action','Type','Expected/hit','DPS'],calc.entries.map(x=>[esc(x.label),x.type==='P'?'Physical':'Magic',num(x.damage,1),num(x.dps,1)]))}${kv({'Single-target DPS':num(calc.primary,1),'Effective crit chance':pct(calc.crit.chance),'Expected crit multiplier':num(calc.crit.power,2)+'×','Effective uptime':pct(calc.uptime)})}`,badge('ESTIMATE','warn'))+
panel('Source stat profile',kv({'HP':num(s.maxHp),'Armor':fmt(s.armor),'Move speed':fmt(s.moveSpeed),'Physical multiplier':num(s.physMul,3)+'×','Magic multiplier':num(s.spellMul,3)+'×','Cooldown multiplier':num(s.cdMul,3)+'×'})+
`<h3 class="section-title">Ability numbers</h3><div class="table-wrap scroll">${table(['Key','Component','Type','Value','Cooldown'],r.abilities.flatMap(a=>a.lines.map(l=>[esc(a.key),esc(l.label),esc(l.type==='P'?'Physical':l.type==='M'?'Magic':l.type==='H'?'Healing':'Utility'),num(l.value*l.multiplier,2)+esc(l.suffix),a.cooldown?num(a.cooldown,2)+'s':'—'])))}</div><div class="notice">Not included: real hitboxes, boss phases, movement, resource starvation, combo state, pets, champion techniques, Paragon, gems, talismans, procs and unrecognized runtime stat patches. For exact balance use the in-game training dummy to verify.</div>`,badge('SOURCE PROJECTION','blue'))}
async function calculate(reset=false){let token=++lastRequest;if(reset)sim.rows=[];try{let result=await api('/api/stats',{cls:sim.cls,level:sim.level,talents:sim.talents,equip:sim.equip,rf:sim.rf});if(token!==lastRequest)return;sim.result=result;sim.rows=sim.rows.filter(row=>actions(result).some(a=>a.id===row.id));if(!sim.rows.length){let p=defaultAction(sim.cls,result);if(p)sim.rows=[p]}if(page==='simulator')simRenderResult();setStatus('Build computed from source stat projection.')}catch(e){if(token!==lastRequest)return;$('#sim-result')&&($('#sim-result').innerHTML=panel('Build calculation failed',`<div class="notice">${esc(e.message)}. Previous source data is not changed.</div>`));setStatus(e.message,true)}}
function setStatus(t,error=false){$('#status').textContent=t;$('#status').classList.toggle('error',error)}
async function status(){try{const s=await api('/api/status');setStatus(s.busy?'Refreshing GitHub snapshot…':s.last?.error?'Refresh unavailable: '+s.last.error:(s.auto?'Auto refresh: every 5 minutes · ':'Offline mode · ')+(s.last?.message||''),!!s.last?.error);if(D&&s.sha256!==D.meta.sha256){D=await api('/api/catalog');loot=indexLoot();sim.result=null;sim.rows=[];render();if(page==='simulator')calculate(true)}}catch(e){setStatus('Local server unavailable: '+e.message,true)}}
async function refresh(){const btn=$('#refresh');btn.disabled=true;setStatus('Checking GitHub manifest…');try{let r=await api('/api/refresh',{});D=await api('/api/catalog');loot=indexLoot();sim.result=null;sim.rows=[];render();if(page==='simulator')calculate(true);setStatus(r.message||'Refreshed')}catch(e){setStatus(e.message,true)}finally{btn.disabled=false}}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;let d=b.dataset;
if(d.page||d.go){goto(d.page||d.go);window.scrollTo(0,0);return}
if(d.wikiTab){if(location.hash==='#wiki/'+d.wikiTab)route();else location.hash='wiki/'+d.wikiTab;return}

if(d.wikiDiff){wikiDiff=d.wikiDiff;updateWikiSelection();return}

if(d.simClass){sim.cls=d.simClass;sim.talents={...drafts.get(d.simClass)?.talents};sim.level=20;sim.equip={};sim.rf={};sim.rows=[];sim.result=null;goto('simulator');calculate(true);return}
if(d.target){sim.target=d.target;goto('simulator');window.scrollTo(0,0);return}
if(b.closest('.builder')){talentAction(b);return}
if(d.reset){if(d.reset==='gear'){sim.equip={};sim.rf={}}else sim.talents={};render();calculate(true);return}
if(d.deleteRow!==undefined){sim.rows.splice(+d.deleteRow,1);simRenderResult();return}
if(b.id==='recalc'){calculate(true);return}
if(b.id==='add-action'){let r=sim.result||D.baselines[sim.cls],a=actions(r).find(a=>!sim.rows.some(x=>x.id===a.id))||actions(r)[0];if(a)sim.rows.push({id:a.id,interval:a.cooldown||1,hits:1,targets:1,share:25});simRenderResult();return}
if(b.id==='reset-actions'){sim.rows=[];simRenderResult();return}
if(b.id==='refresh'){refresh();return}});
document.addEventListener('input',e=>{if(e.target.id==='wiki-search'){wikiSearch=e.target.value;updateWikiSelection()}});
document.addEventListener('change',e=>{let el=e.target,d=el.dataset,v=el.value;
if(el.id==='wiki-class'){wikiItemClass=v;render();return}
if(el.id==='sim-class'){sim.cls=v;sim.talents={};sim.equip={};sim.rf={};sim.result=null;sim.rows=[];render();calculate(true);return}
if(el.id==='sim-level'){sim.level=Math.max(1,Math.min(20,Math.floor(+v||1)));if(Object.values(sim.talents).reduce((a,b)=>a+b,0)>sim.level-1)sim.talents={};render();calculate(true);return}
if(d.gear){sim.equip[d.gear]=v;render();calculate(true);return}
if(d.rank){let id=sim.equip[d.rank];if(id)sim.rf[id]=Math.max(0,Math.min(5,Math.floor(+v||0)));calculate(true);return}
if(el.id==='sim-duration')sim.duration=Math.max(1,Math.min(600,+v||100));else if(el.id==='sim-uptime')sim.uptime=Math.max(0,Math.min(100,+v||0));else if(el.id==='sim-target')sim.target=v;else if(el.id==='sim-diff')sim.difficulty=v;else if(el.id==='sim-crit')sim.crit=el.checked;else if(d.row!==undefined){let row=sim.rows[+d.row];if(!row)return;row[d.field]=d.field==='id'?v:Number(v);if(d.field==='id'){let a=actions(sim.result||D.baselines[sim.cls]).find(a=>a.id===v);row.interval=a?.cooldown||1;row.note='Custom action; confirm repeat interval and hit count.'}}else return;simRenderResult()});
window.addEventListener('hashchange',()=>{if(D)route()});
(async()=>{try{D=await api('/api/catalog');loot=indexLoot();route();status();setInterval(status,12000)}catch(e){$('#view').innerHTML=`<div class="notice">Cannot load the companion database: ${esc(e.message)}. Start server.cjs and use the local URL.</div>`}})();


