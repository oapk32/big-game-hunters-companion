// Read literals from dev.html without evaluating downloaded game code.
module.exports=function loot(html){
  const names={oreCopper:'Copper',oreIron:'Iron',oreGold:'Gold',oreDiamond:'Diamond'}, rare=[], guides={}, ore={}, souls={horde:'zombie'};
  const pairs=(pattern,target)=>{
    const line=html.match(pattern)?.[1]||'';
    for(const [,key,value] of line.matchAll(/(\w+):\s*'([^']+)'/g)) target[key]=value;
  };
  pairs(/const HM=\{(hcAntenna:.*?)};/,names);
  pairs(/const NM = \{ (skTooth:.*?)};/,names);
  pairs(/const SOUL_OF = \{(.*?)};/,souls);
  const soulNames={zombie:'Grave Horde'};
  pairs(/const SOUL_NAME = \{(.*?)};/,soulNames);
  for(const [id,name] of Object.entries(soulNames)) names['soul_'+id]='Soul of Heroic '+name;
  const section=html.slice(html.indexOf('const CH = { shared:'),html.indexOf('for (const k in OWN)'));
  for(const [,id,name,bosses] of section.matchAll(/(r\w+): \{ name: ['"](.+?)['"], who: .*?of: \[(.*?)\]/g)){
    names[id]=name;
    for(const boss of bosses.match(/\w+/g)) rare.push({boss,id,shared:true});
  }
  for(const [,boss,id,name] of section.matchAll(/(\w+): \['(r\w+)'(?:, ['"](.+?)['"], )?/g)){
    if(name) names[id]=name;
    rare.push({boss,id});
  }
  for(const [,id,map,desc] of html.slice(html.indexOf("const BEAST_INFO")).matchAll(/(?:BEAST_INFO\.)?(\w{1,20})\s*[:=]\s*\{\s*map:\s*'((?:\\.|[^'\\])*)',\s*desc:\s*'((?:\\.|[^'\\])*)'/g)){
    guides[id]={map:map.replaceAll("\\'","'"),desc:desc.replaceAll("\\'","'")};
  }
  for(const [,body] of html.matchAll(/const ORE_MAP(?:_HEROIC|_MYTH)? = \{([^}]+)}/g)){
    for(const [,region,values] of body.matchAll(/(\w+): \[([\d, ]+)\]/g)) (ore[region]??=[]).push(values.split(',').map(Number));
  }
  return {names,rare,guides,ore,souls};
};

