var TEMPG=null,JOKER=()=>0,pgStatsInto=()=>0, rollCdF=()=>0, rollCnt=()=>0, pc=v=>Math.round(v*100)+"%";
var clamp = (v, a, b) => v < a ? a : v > b ? b : v;
var TILE = 16;
var ARENA_R = 20;
var LEASH = (ARENA_R + 5) * TILE;
var ROLL_CD = 0;
var ROLL_COST = 33;
var CD = { poison: 12, rain: 15, fire: 9, command: 10, axe: 8, charge: 6, dash: 5, spin: 7, sunder: 12, totem: 8, spirit: 14, burst: 9, swipe: 11, flask: 10, stealth: 18, step: 12, missile: 3, aura: 16, speed: 12 };
var CLASSES = ['hunter', 'barbar', 'shaman', 'warlock', 'rogue', 'alchemist', 'elementalist', 'paladin', 'fighter', 'bard', 'hexer', 'druid', 'whunter', 'dknight', 'tinker', 'wizard', 'trickster', 'samurai', 'necro', 'soldier','pyro'];
var CASTERS = new Set(['pyro','shaman', 'warlock', 'alchemist', 'elementalist', 'bard', 'hexer', 'wizard']);
var T_LV = p => 1 + 0.045 * ((p.level || 1) - 1);
var TRINKETS = {
  titanTrinket:{soul:'titan',name:'Heart of the Dreadstrider',role:'Acid · use',cd:45,desc:'Direct hits have a 40% chance to add Acid (up to 20 per enemy, once per 0.3 s). Use to rupture all your marks within 320 range for 100 magic damage per stack. Refine for a shorter cooldown.'},
  ogreTrinket: { soul: 'ogre', name: 'Trinket of the Ogre', role: 'Tank · use', cd: 50, desc: 'Use: slam the ground and swell into a hulking ogre for 8 s – 50% less damage taken, no knock-back or interrupts.' },
  spiderTrinket: { soul: 'spider', name: 'Trinket of the Spider', role: 'Damage · proc', desc: 'Your hits have a 25% chance to hatch a brood of spiderlings on the target that poison it for 3 s and halve healing (one brood at a time).' },
  frogTrinket: { soul: 'frog', name: 'Trinket of the Frog', role: 'Mobility · use', cd: 12, desc: 'Use: a huge leap toward the cursor – invulnerable in the air, the landing splash hurts and slows monsters.' },
  turtleTrinket: { soul: 'turtle', name: 'Trinket of the Tortoise', role: 'Tank · proc', desc: 'When you are hit, 30% chance (every 12 s at most) to raise an arcane shell that absorbs 25% of your health for 6 s and pulses arcane damage when it fades.' },
  houndTrinket: { soul: 'hound', name: 'Trinket of the Hound', role: 'Damage · use', cd: 40, desc: 'Use: hellfire frenzy for 12 s – +40% damage and every hit sets the monster ablaze.' },
  wyrmTrinket: { soul: 'wyrm', name: 'Trinket of the Serpent', role: 'Mobility · passive', desc: '+15% movement speed. After every roll your next hit within 2.5 s deals up to double damage and bursts the sand around the target.' },
  apeTrinket: { soul: 'ape', name: 'Trinket of the Ape', role: 'Auto-attack · proc', desc: 'Every 10th hit you land triggers a primal ground pound at the target – it deals 120% of that hit as physical damage to everything around it.' },
  gargTrinket: { soul: 'garg', name: 'Trinket of the Gargoyle', role: 'Tank · use', cd: 45, desc: 'Use: turn to stone for 2.5 s – immune to everything – then explode in a storm of stone shards.' },
  wereTrinket: { soul: 'were', name: 'Trinket of the Werewolf', role: 'Damage · passive', desc: 'Blood moon: up to +40% damage the lower your health is, and below 40% health 1% of all damage you deal heals you.' },
  witchTrinket: { soul: 'witch', name: 'Trinket of the Witch', role: 'Magic · use', cd: 35, desc: 'Use: three wailing spirits circle you for 10 s and hurl magic bolts at nearby monsters.' },
  vampTrinket: { soul: 'vamp', name: 'Trinket of the Vampire', role: 'Magic · proc', desc: 'Magic hits have a 20% chance to release a swarm of blood bats on the target (magic damage, heals you 3%). All magic damage heals you for 0.1%.' },
  golemTrinket: { soul: 'golem', name: 'Trinket of the Golem', role: 'Damage / tank · use', cd: 40, desc: 'Use: your core goes molten – five lava geysers erupt around you over 2.5 s and you take 25% less damage meanwhile.' },
  beeTrinket: { soul: 'bee', name: 'Trinket of the Queen Bee', role: 'Pet · passive', desc: 'A royal Queen Bee flies at your side and stings what you fight. Your bees deal 50% more damage.' },
  pirateTrinket: { soul: 'pirate', name: 'Trinket of the Corsair', role: 'Damage · proc', desc: 'Your hits have a 12% chance (every 4 s at most) to drop a ship\'s cannon beside you. It lights its fuse and fires two cannonballs at the monster – heavy physical damage that bursts around the target.' },
  rimeTrinket: { soul: 'rime', name: 'Trinket of the Ice Queen', role: 'Magic · proc', desc: 'Magic hits have a 40% chance to stack Frostbite on the monster (once per 0.3 s). At 6 stacks the frost bursts in an ice explosion – big magic damage around it and a short slow.' },
  dragonTrinket: { soul: 'dragon', name: 'Trinket of the Dragon', role: 'Magic · use', cd: 30, desc: 'Use: breathe a cone of dragon fire where you aim for 2.5 s – massive fire damage that sets everything ablaze.' },
  scourgeTrinket: { soul: 'centipede', name: 'Trinket of the Centipede', role: 'Damage · proc', get desc() { return SCTRK.desc(); } }, // v76: frost/99zzzzzr_scourgetrk.js
};
var POTION_MAX = 5;
var PY_TALENTS=[
 [
  ['pyYield','High Yield',3,r=>'Sunbomb and Caldera deal '+9*r+'% more damage.'],
  ['pyWide','Blast Radius',3,r=>'Sunbomb and Caldera reach '+10*r+'% farther.'],
  ['pyFault','Fault Line',2,r=>'Caldera recharges '+r+' s faster.'],
  ['pyCore','Epicenter',1,()=>'Targets in the inner half of an explosion take 12% extra damage.'],
  ['pyShrap','Firestorm',1,()=>'Sunbomb hits cut 1 s from Caldera, once per cast.'],
  ['pyEcho','Aftershock',1,()=>'Specialization. Caldera erupts again after 0.65 s for 65% damage.']
 ],[
  ['pyLucky','Sparks',3,r=>'Ember Bolt gains +'+r*5+'% chance to prime an instant Sunbomb.'],
  ['pyQuick','Kindling',3,r=>'Reduce cast times by '+r*6+'%.'],
  ['pyReset','Jackpot',2,r=>'Bolt hits have a '+r*15+'% chance to cut 2 s from Q, E and R.'],
  ['pyBank','Fire Keeper',1,()=>'Store two instant Sunbombs. They last 9 s.'],
  ['pyRush','Flare Up',1,()=>'Entering Wildfire primes an instant Sunbomb.'],
  ['pyChain','Chain Reaction',1,()=>'Specialization. Instant Sunbombs have a 40% chance to refund a charge. A refund cannot trigger another refund.']
 ],[
  ['pyHeat','White Heat',3,r=>'Cinderbrand deals '+24*r+'% more damage.'],
  ['pyLong','Slow Fuse',3,r=>'Cinderbrand burns for '+r+' extra seconds.'],
  ['pyFocus','Stoke',2,r=>'Bolt hits add '+5*r+'% burn damage to your brand, up to 5 Stoke charges.'],
  ['pyHunt','Searing Mark',1,()=>'Ember Bolt deals 40% extra damage to your branded target.'],
  ['pyFinish','Ashes',1,()=>'Cinderbrand deals 50% extra damage below 35% health.'],
  ['pyInferno','Living Furnace',1,()=>'Specialization. Cinderbrand burns three times a second, rising to five during Wildfire.']
 ]
].flatMap((a,tree)=>a.map(([id,name,max,desc],i)=>({id,name,max,desc,tree,tier:[0,0,1,1,2,3][i],cls:'pyro',cap:i===5})));
var PY_DMG=.85;
function pyStats(base,t,lv,level){
 const haste=1-.06*t('pyQuick'),area=1+.1*t('pyWide'),heat=lv*(1+.09*t('pyYield'));
 return {...base,maxHp:Math.round(105+4.5*(level-1)),moveSpeed:90,reach:22,
  pyBolt:53*lv*PY_DMG,pyBoltCast:.62*haste,pyBlast:170*heat*PY_DMG,pyBlastCast:1.6*haste,pyBlastR:30*area,pyBlastCd:2,
  pyNova:154*heat*PY_DMG,pyNovaR:56*area,pyNovaCd:10-t('pyFault'),pyDot:31*lv*(1+.24*t('pyHeat'))*PY_DMG,pyDur:7+t('pyLong'),pyDotCd:12,
  pyPulse:20*lv*PY_DMG,pyFormCd:42,pyChance:.22+.05*t('pyLucky'),pyReset:.15*t('pyReset'),pyBank:t('pyBank'),
  pyCore:t('pyCore'),pyShrap:t('pyShrap'),pyEcho:t('pyEcho'),pyRush:t('pyRush'),pyChain:t('pyChain'),
  pyFocus:.05*t('pyFocus'),pyHunt:t('pyHunt'),pyFinish:t('pyFinish'),pyInferno:t('pyInferno')};
}
var FIELD_TREES=[
 {name:'Vanguard',desc:'Sustained fire, sprinting and combat rolls.',color:'var(--reed)'},
 {name:'Hazmat',desc:'Toxic gas, incendiaries and drone support.',color:'var(--water)'},
 {name:'Fire Control',desc:'Air support and heavy orbital ordnance.',color:'var(--ember)'}
];
var FIELD_TALENTS=[
 [
 ['sdLoad','Hot Loads',3,r=>'Rifle damage +'+r*9+'%.'],
 ['sdStride','Long Stride',3,r=>'Sprint costs '+r*12+'% less stamina.'],
 ['sdMag','Box Magazine',2,r=>'Carry '+r*4+' more rounds per magazine.'],
 ['sdSlide','Combat Reload',1,()=> 'Rolling loads up to 6 rounds, even during a reload.'],
 ['sdPierce','Through and Through',1,()=> 'Every third shot can pierce one extra enemy.'],
 ['sdSalvo','Overdrive',1,()=> 'Every sixth rifle round fires two extra rounds in a tight fan at 70% damage each. No extra ammo cost.']
 ],[
 ['sdFuel','Fuel Cell',3,r=>'Drone duration +'+r+' s.'],
 ['sdChem','Fragmentation',3,r=>'Grenade damage +'+r*12+'% and radius +'+r*6+'%.'],
 ['sdGas','Toxic Canister',2,r=>'Grenades leave gas for 3 s. Poison deals '+(r*8)+' magic damage per second at level 1 and lasts 2 s after leaving.'],
 ['sdFlame','Fire Trail',1,()=> 'Airstrikes ignite enemies for 4 s at 14 magic damage per second at level 1.'],
 ['sdFlare','Catalyst',1,()=> 'Drone shots deal 40% extra damage against burning or poisoned enemies.'],
 ['sdTwin','Wingmates',1,()=> 'Deploy a second drone. Both deal 85% damage and can focus the same target.']
 ],[
 ['sdBlast','High Explosive',3,r=>'Airstrike and orbital damage +'+r*10+'%.'],
 ['sdRadio','Shortwave',3,r=>'Airstrike and orbital cooldowns reduced by '+r*6+'%.'],
 ['sdGrid','Wide Sweep',2,r=>'Airstrike hits '+(3+r)+' positions along its flight path.'],
 ['sdQuick','Fast Lock',1,()=> 'Airstrike and orbital warnings are 25% shorter.'],
 ['sdEcho','Aftershock',1,()=> 'A smaller orbital hits the same spot 0.65 s later for 35% damage.'],
 ['sdHeavy','500 kg Bomb',1,()=> 'Replace the orbital with a 500 kg bomb. Double damage, a 78-unit radius and a longer fuse. Base cooldown becomes 28 s.']
 ]
].flatMap((a,tree)=>a.map(([id,name,max,desc],i)=>({id,name,max,desc,tree,tier:[0,0,1,1,2,3][i],cls:'soldier',cap:i===5})));
function fieldStats(base,t,lv,level){
 const support=lv*(.8+.2*clamp((level-1)/19,0,1));
 const power=support*(1+.1*t('sdBlast')),radio=1-.06*t('sdRadio'),heavy=!!t('sdHeavy');
 return {...base,maxHp:Math.round(115+4.5*(level-1)),moveSpeed:92,reach:24,
   gunDmg:13*lv*(1+.09*t('sdLoad')),gunInt:.115,gunRange:262,mag:18+4*t('sdMag'),reloadT:1.45,
   sprintDrain:22*(1-.12*t('sdStride')),fragDmg:93*support*(1+.12*t('sdChem')),fragR:38*(1+.06*t('sdChem')),fragCd:6,
   droneDmg:16*support*(t('sdTwin')?.85:1),droneDur:7+t('sdFuel'),droneCd:19,droneRange:184,
   gasDps:8*lv*t('sdGas'),flameDps:14*lv*t('sdFlame'),
   airDmg:74*power,airN:3+t('sdGrid'),airCd:13*radio,
   orbitalDmg:(heavy?560:280)*power,orbitalR:heavy?78:39,orbitalCd:(heavy?28:20)*radio,
   sdDelay:t('sdQuick')?.75:1,sdHeavy:heavy,sdEcho:!!t('sdEcho')};
}
var TREES = {
  hunter: [
    { name: 'Marksman', desc: 'Bow, critical hits and breaking body parts.', color: 'var(--reed)' },
    { name: 'Beastmaster', desc: 'Falcon, marks and teamwork with it.', color: 'var(--water)' },
    { name: 'Saboteur', desc: 'Poison, arrow rain and fire.', color: 'var(--poison)' },
  ],
  barbar: [
    { name: 'Berserker', desc: 'Rage, frenzy and surviving in the thick of it.', color: 'var(--ember)' },
    { name: 'Warrior', desc: 'Heavy blows, charged strike and breaking bones.', color: 'var(--reed)' },
    { name: 'Thrower', desc: 'Thrown axe, lunge and spin.', color: 'var(--water)' },
  ],
  shaman: [
    { name: 'Stormcaller', desc: 'Chain lightning, earth rift and the power of the storm.', color: 'var(--storm)' },
    { name: 'Totem Keeper', desc: 'Thunder totems that guard the battlefield.', color: 'var(--reed)' },
    { name: 'Wolf Spirit', desc: 'Wolf form, quick bites and leaps.', color: 'var(--water)' },
  ],
  warlock: [
    { name: 'Dark Hand', desc: 'Demonic hand, dark swipe and life drain.', color: 'var(--blood)' },
    { name: 'Hellfire', desc: 'Flame spirits and fire burst.', color: 'var(--ember)' },
    { name: 'Enchanted Blade', desc: 'Sword, combo and magic in the edge.', color: 'var(--storm)' },
  ],
  rogue: [
    { name: 'Poisons', desc: 'Poison flasks, bleeding and contagion.', color: 'var(--poison)' },
    { name: 'Shadow', desc: 'Stealth, shadowstep and ambush.', color: 'var(--storm)' },
    { name: 'Blades', desc: 'Daggers, throwing knives and weak spots.', color: 'var(--reed)' },
  ],
  alchemist: [
    { name: 'Potions', desc: 'Healing potions on the ground and how well they heal.', color: 'var(--blood)' },
    { name: 'Arcana', desc: 'Arcane missiles, channeling and breaking parts.', color: 'var(--storm)' },
    { name: 'Alchemy', desc: 'Aura of Might, Haste Potion and the staff.', color: 'var(--reed)' },
  ],
  elementalist: [
    { name: 'Fire', desc: 'Fireball, burning and the flaming ground.', color: 'var(--ember)' },
    { name: 'Water', desc: 'Water stream, healing splash and soaking.', color: 'var(--water)' },
    { name: 'Earth', desc: 'Boulder, stone skin and the Elemental Blast.', color: 'var(--reed)' },
  ],
  paladin: [
    { name: 'Crusader', desc: 'Hammer combo, ground slam and Judgement.', color: 'var(--reed)' },
    { name: 'Bulwark', desc: 'Shield block, armor and endurance.', color: 'var(--water)' },
    { name: 'Light', desc: 'Justice from the sky, light burst and the wings.', color: 'var(--ember)' },
  ],
  fighter: [
    { name: 'Boxing', desc: 'Punches, footwork and new punching combos.', color: 'var(--blood)' },
    { name: 'Muay Thai', desc: 'Kicks, teep, low kicks and kicking combos.', color: 'var(--ember)' },
    { name: 'Counter Puncher', desc: 'Parry timing, counters and toughness.', color: 'var(--water)' },
  ],
  bard: [
    { name: 'Ballads', desc: 'Stronger, wider and smarter songs.', color: 'var(--reed)' },
    { name: 'Virtuoso', desc: 'The chord beam, the wandering note and the combos.', color: 'var(--water)' },
    { name: 'Showman', desc: 'The encore, the stage and staying alive.', color: 'var(--ember)' },
  ],
  hexer: [
    { name: 'Affliction', desc: 'Stronger, longer and nastier curses.', color: 'var(--water)' },
    { name: 'Destruction', desc: 'Chaos Bolt and the Shadow Orb.', color: 'var(--ember)' },
    { name: 'Void Pact', desc: 'The drain, the portals and staying alive.', color: 'var(--reed)' },
  ],
  druid: [
    { name: 'Guardian', desc: 'The bear: tougher, harder, longer.', color: 'var(--ember)' },
    { name: 'Feral', desc: 'The wolf: claws, leaps and bleeding.', color: 'var(--water)' },
    { name: 'Sky & Grove', desc: 'The eagle, the staff and nature itself.', color: 'var(--reed)' },
  ],
  whunter: [
    { name: 'Marksman', desc: 'The crossbow and the Strafe.', color: 'var(--water)' },
    { name: 'Duelist', desc: 'The rapier and the leap.', color: 'var(--ember)' },
    { name: 'Hunter\'s Kit', desc: 'Traps and staying alive.', color: 'var(--reed)' },
  ],
  dknight: [
    { name: 'Dread', desc: 'The flail.', color: 'var(--ember)' },
    { name: 'Necromancy', desc: 'Dark fire and the bone skull.', color: 'var(--water)' },
    { name: 'Apocalypse', desc: 'The dark horse and staying alive.', color: 'var(--reed)' },
  ],
  pyro:[{name:'Cataclysm',desc:'Larger explosions and a second eruption.',color:'#ff6a42'},{name:'Flashpoint',desc:'Rapid casts, instant chains and cooldown resets.',color:'#ffbd40'},{name:'Slow Burn',desc:'Stoke a single brand into a raging fire.',color:'#ef5369'}],
  soldier: FIELD_TREES,
  tinker: [
    { name: 'Gunsmith', desc: 'Rifle, shotgun and the sniper shot.', color: 'var(--ember)' },
    { name: 'Engineer', desc: 'Spare parts and turrets.', color: 'var(--water)' },
    { name: 'Demolition', desc: 'The mine, the wrench and staying alive.', color: 'var(--reed)' },
  ],
  wizard: [
    { name: 'Frost', desc: 'The frost bolt.', color: 'var(--water)' },
    { name: 'Arcane', desc: 'Icicles, Evocation and mana.', color: 'var(--storm)' },
    { name: 'Winter', desc: 'Remorseless Winter, Ice Block and staying alive.', color: 'var(--reed)' },
  ],
  necro: [
    { name: 'Legion', desc: 'More skeletons, cheaper and stronger.', color: 'var(--storm)' },
    { name: 'Flesh', desc: 'The abomination.', color: 'var(--reed)' },
    { name: 'Death', desc: 'Power from your skeletons – living and dead.', color: 'var(--ember)' },
  ],
  samurai: [
    { name: 'Edge', desc: 'The combo, sharpness and critical hits.', color: 'var(--ember)' },
    { name: 'Spirit', desc: 'Spirit, the thrust, Fade Slash and the Iai.', color: 'var(--storm)' },
    { name: 'Guard', desc: 'Disarm, the whetstone and staying alive.', color: 'var(--reed)' },
  ],
  trickster: [
    { name: 'Blades', desc: 'Dagger bursts and the spectral dagger.', color: 'var(--ember)' },
    { name: 'Illusions', desc: 'Clones, shatters and swaps.', color: 'var(--storm)' },
    { name: 'Fortune', desc: 'The dice and staying alive.', color: 'var(--reed)' },
  ],
};
var TIER_REQ = [0, 3, 5, 8];
var TALENTS = [
  { cls: 'hunter', id: 'tension', tree: 0, tier: 0, max: 3, name: 'Taut String', desc: r => `+${8 * r}% arrow and spread damage.` },
  { cls: 'hunter', id: 'quick', tree: 0, tier: 0, max: 3, name: 'Quick Fingers', desc: r => `+${8 * r}% fire rate.` },
  { cls: 'hunter', id: 'eye', tree: 0, tier: 1, max: 2, name: 'Eagle Eye', desc: r => `+${7 * r}% chance for a critical hit (×2).` },
  { cls: 'hunter', id: 'fan', tree: 0, tier: 1, max: 2, name: 'Fan', desc: r => `Spread fires ${r} more arrow${r > 1 ? 's' : ''} and recharges ${10 * r}% faster.` },
  { cls: 'hunter', id: 'weak', tree: 0, tier: 2, max: 2, name: 'Weak Spot Hunter', desc: r => `Body parts break ${20 * r}% faster.` },
  { cls: 'hunter', id: 'charged', tree: 0, tier: 3, max: 1, cap: true, name: 'Charged Shot', desc: () => 'Specialization. Hold the left button for 0.8 s to charge a heavy piercing arrow for 400% damage. A head hit breaks it twice as fast. The left button no longer fires on its own.' },
  { cls: 'hunter', id: 'keen', tree: 1, tier: 0, max: 3, name: 'Keen Falcon', desc: r => `The falcon attacks ${15 * r}% more often.` },
  { cls: 'hunter', id: 'talons', tree: 1, tier: 0, max: 3, name: 'Sharp Talons', desc: r => `+${50 * r}% falcon damage.` },
  { cls: 'hunter', id: 'longmark', tree: 1, tier: 1, max: 2, name: 'Lasting Mark', desc: r => `The falcon's mark lasts ${r} s longer.` },
  { cls: 'hunter', id: 'deepmark', tree: 1, tier: 1, max: 2, name: 'Deep Mark', desc: r => `A marked part takes ×${(2 + 0.25 * r).toFixed(2)} damage from you. Friends stay at ×1.5.` },
  { cls: 'hunter', id: 'bond', tree: 1, tier: 2, max: 2, name: "Hunter's Bond", desc: r => `While any enemy is marked by the falcon you get +${10 * r}% move speed and fire rate.` },
  { cls: 'hunter', id: 'command', tree: 1, tier: 3, max: 1, cap: true, name: 'On My Command', desc: () => 'Specialization. C sends the falcon at the enemy nearest the cursor (on a boss, at a specific body part). 10 s cooldown.' },
  { cls: 'hunter', id: 'venom', tree: 2, tier: 0, max: 3, name: 'Stronger Venom', desc: r => `+${25 * r}% poison damage and +${r} s duration.` },
  { cls: 'hunter', id: 'storm', tree: 2, tier: 0, max: 3, name: 'Dense Rain', desc: r => `Arrow Rain: +${15 * r}% damage and +${8 * r}% area.` },
  { cls: 'hunter', id: 'hands', tree: 2, tier: 1, max: 2, name: 'Quick Hands', desc: r => `Spells recharge ${10 * r}% faster.` },
  { cls: 'hunter', id: 'sulfur', tree: 2, tier: 1, max: 2, name: 'Sulfur Powder', desc: r => `Fire Shot: +${20 * r}% damage and +${15 * r}% explosion.` },
  { cls: 'hunter', id: 'contagion', tree: 2, tier: 2, max: 2, name: 'Contagion', desc: r => `Poisoned enemies take ${8 * r}% more damage from all sources.` },
  { cls: 'hunter', id: 'napalm', tree: 2, tier: 3, max: 1, cap: true, name: 'Napalm', desc: () => 'Specialization. Fire Shot sets the ground ablaze for 4 s (burns every enemy in it, bosses mostly in the legs) and detonates remaining poison for 150%.' },

  { cls: 'barbar', id: 'bloodlust', tree: 0, tier: 0, max: 3, name: 'Bloodlust', desc: r => `Rage builds ${15 * r}% faster.` },
  { cls: 'barbar', id: 'fury', tree: 0, tier: 0, max: 3, name: 'Long Fury', desc: r => `Frenzy lasts ${(0.5 * r).toFixed(1)} s longer.` },
  { cls: 'barbar', id: 'blades', tree: 0, tier: 1, max: 2, name: 'Whirling Blades', desc: r => `During frenzy +${15 * r}% extra attack speed.` },
  { cls: 'barbar', id: 'thick', tree: 0, tier: 1, max: 2, name: 'Thick Skin', desc: r => `You take ${7 * r}% less damage.` },
  { cls: 'barbar', id: 'leech', tree: 0, tier: 2, max: 2, name: 'Leech', desc: r => `During frenzy every hit heals you for ${0.5 * r}% health.` },
  { cls: 'barbar', id: 'unstoppable', tree: 0, tier: 3, max: 1, cap: true, name: 'Unstoppable', desc: () => 'Specialization. During frenzy hits do not knock you back or stop you, you take 25% less damage and starting a frenzy resets Spin.' },
  { cls: 'barbar', id: 'heavy', tree: 1, tier: 0, max: 3, name: 'Heavy Axe', desc: r => `+${8 * r}% attack and charged strike damage.` },
  { cls: 'barbar', id: 'crusher', tree: 1, tier: 0, max: 3, name: 'Bone Crusher', desc: r => `Body parts break ${15 * r}% faster.` },
  { cls: 'barbar', id: 'windup', tree: 1, tier: 1, max: 2, name: 'Quick Windup', desc: r => `The charged strike charges ${15 * r}% faster.` },
  { cls: 'barbar', id: 'combo', tree: 1, tier: 1, max: 2, name: 'Triple Blow', desc: r => `The third combo hit deals +${25 * r}% damage.` },
  { cls: 'barbar', id: 'exec', tree: 1, tier: 2, max: 2, name: 'Executioner', desc: r => `+${15 * r}% damage against enemies that are down or stunned.` },
  { cls: 'barbar', id: 'quake', tree: 1, tier: 3, max: 1, cap: true, name: 'Earthquake', desc: () => 'Specialization. A fully charged strike sends a shockwave forward (110 range) that hits every enemy in it and briefly stops bosses.' },
  { cls: 'barbar', id: 'sharp', tree: 2, tier: 0, max: 3, name: 'Sharp Axe', desc: r => `Thrown axe: +${20 * r}% damage.` },
  { cls: 'barbar', id: 'agile', tree: 2, tier: 0, max: 3, name: 'Agility', desc: r => `Lunge: −${10 * r}% cooldown and +${10 * r}% distance.` },
  { cls: 'barbar', id: 'boomer', tree: 2, tier: 1, max: 2, name: 'Boomerang', desc: r => r === 1 ? 'The axe returns and hits again for 50%.' : 'The axe returns and hits again for 100%.' },
  { cls: 'barbar', id: 'bleed', tree: 2, tier: 1, max: 2, name: 'Bleeding', desc: r => `The axe causes bleeding: ${10 * r} damage per second for 4 s.` },
  { cls: 'barbar', id: 'cutter', tree: 2, tier: 2, max: 2, name: 'Butcher', desc: r => `Lunge deals ${100 * r}% more, Spin ${15 * r}% more.` },
  { cls: 'shaman', id: 'volt', tree: 0, tier: 0, max: 3, name: 'Voltage', desc: r => `Chain Lightning: +${15 * r}% damage.` },
  { cls: 'shaman', id: 'arc', tree: 0, tier: 0, max: 3, name: 'Arc', desc: r => `Lightning bounces deal ${50 * r}% more.` },
  { cls: 'shaman', id: 'quickcast', tree: 0, tier: 1, max: 2, name: 'Quick Casting', desc: r => `Lightning cast/channel time −${20 * r}%; cooldown −${10 * r}%.` },
  { cls: 'shaman', id: 'rift', tree: 0, tier: 1, max: 2, name: 'Deeper Rift', desc: r => `Rift: +${20 * r}% damage and head bonus ×${(1.6 + 0.2 * r).toFixed(1)}.` },
  { cls: 'shaman', id: 'overload', tree: 0, tier: 2, max: 2, name: 'Overload', desc: r => `${15 * r}% chance to fire a second bolt. Thunderlord: +50% bolt damage on the first pulse on proc.` },
  { cls: 'shaman', id: 'stormcall', tree: 0, tier: 3, max: 1, cap: true, name: 'Storm Lord', desc: () => 'Specialization. Lightning bounces 4× (across body parts on a boss, otherwise to other enemies) and every third cast is instant (Thunderlord: twice as fast).' },
  { cls: 'shaman', id: 'totemdmg', tree: 1, tier: 0, max: 3, name: 'Charged Totems', desc: r => `Totems deal ${40 * r}% more.` },
  { cls: 'shaman', id: 'totemlife', tree: 1, tier: 0, max: 3, name: 'Deep Roots', desc: r => `Totems last ${8 * r} s longer and have ${10 * r}% more range.` },
  { cls: 'shaman', id: 'twototem', tree: 1, tier: 1, max: 2, name: 'Totem Circle', desc: r => `You can have ${1 + r} totems at once.` },
  { cls: 'shaman', id: 'tremor', tree: 1, tier: 1, max: 2, name: 'Tremors', desc: r => `All enemies in totem range are ${6 * r}% slower.` },
  { cls: 'shaman', id: 'ward', tree: 1, tier: 2, max: 2, name: 'Ancestral Ward', desc: r => `Near your totem you take ${8 * r}% less damage.` },
  { cls: 'shaman', id: 'ancestors', tree: 1, tier: 3, max: 1, cap: true, name: 'Voice of the Ancestors', desc: () => 'Specialization. Every totem casts Chain Lightning for 50% every 4 s.' },
  { cls: 'shaman', id: 'fangs', tree: 2, tier: 0, max: 3, name: 'Sharp Fangs', desc: r => `Bites deal ${12 * r}% more.` },
  { cls: 'shaman', id: 'swift', tree: 2, tier: 0, max: 3, name: 'Steppe Runner', desc: r => `${6 * r}% faster in wolf form and the wolf leap costs ${20 * r}% less stamina.` },
  { cls: 'shaman', id: 'pounce', tree: 2, tier: 1, max: 2, name: 'Wolf Leap', desc: r => `The leap deals ${100 * r}% more and recharges ${(0.3 * r).toFixed(1)} s faster.` },
  { cls: 'shaman', id: 'frost', tree: 2, tier: 1, max: 2, name: 'Frost Endurance', desc: r => `The Frost Spirit heals ${5 * r}% more health.` },
  { cls: 'shaman', id: 'hunger', tree: 2, tier: 2, max: 2, name: 'Pack Hunger', desc: r => `Every bite heals you for ${(0.5 * r).toFixed(1)}% health.` },
  { cls: 'shaman', id: 'alpha', tree: 2, tier: 3, max: 1, cap: true, name: 'Alpha', desc: () => 'Specialization. Every third bite deals double and a leap hit resets it instantly.' },
  { cls: 'warlock', id: 'grip', tree: 0, tier: 0, max: 3, name: 'Crushing Grip', desc: r => `Dark Hand strike: +${15 * r}% damage.` },
  { cls: 'warlock', id: 'siphon', tree: 0, tier: 0, max: 3, name: 'Siphon', desc: r => `The Dark Hand heals you for ${(0.8 + 0.6 * r).toFixed(1)}% health on hit (instead of 0.8%).` },
  { cls: 'warlock', id: 'reach', tree: 0, tier: 1, max: 2, name: 'Long Claws', desc: r => `Dark Swipe (R): +${15 * r}% reach and +${10 * r}% damage.` },
  { cls: 'warlock', id: 'tear', tree: 0, tier: 1, max: 2, name: 'Tearing', desc: r => `Body parts break ${20 * r}% faster.` },
  { cls: 'warlock', id: 'shadowcd', tree: 0, tier: 2, max: 2, name: 'Quick Shadow', desc: r => `The Dark Hand recharges ${15 * r}% faster.` },
  { cls: 'warlock', id: 'devour', tree: 0, tier: 3, max: 1, cap: true, name: 'Dark Palm', desc: () => 'Specialization. Dark Swipe strikes a second time after 0.6 s for 60% and the second hit heals you for 4% health.' },
  { cls: 'warlock', id: 'kindle', tree: 1, tier: 0, max: 3, name: 'Hot Embers', desc: r => `Flame Spirits: +${15 * r}% damage.` },
  { cls: 'warlock', id: 'blaze', tree: 1, tier: 0, max: 3, name: 'Blaze', desc: r => `Flame Burst: +${15 * r}% damage and +${8 * r}% area.` },
  { cls: 'warlock', id: 'wisps', tree: 1, tier: 1, max: 2, name: 'Extra Spirit', desc: r => `Flame Spirit summons ${3 + r} fireballs instead of 3.` },
  { cls: 'warlock', id: 'burn', tree: 1, tier: 1, max: 2, name: 'Scorch', desc: r => `Flame Burst ignites targets: ${12 * r} damage per second for 4 s.` },
  { cls: 'warlock', id: 'pyre', tree: 1, tier: 2, max: 2, name: 'Pyre', desc: r => `Flame Spirit, Flame Burst and Dark Swipe recharge ${10 * r}% faster.` },
  { cls: 'warlock', id: 'inferno', tree: 1, tier: 3, max: 1, cap: true, name: 'Inferno', desc: () => 'Specialization. Every fireball explodes on hit and also hits nearby enemies for 40%.' },
  { cls: 'warlock', id: 'edge', tree: 2, tier: 0, max: 3, name: 'Keen Edge', desc: r => `+${8 * r}% sword damage.` },
  { cls: 'warlock', id: 'haste', tree: 2, tier: 0, max: 3, name: 'Blade Dance', desc: r => `+${8 * r}% sword attack speed.` },
  { cls: 'warlock', id: 'enchant', tree: 2, tier: 1, max: 2, name: 'Enchantment', desc: r => `Every slash adds ${4 * r} magic damage (scales with level).` },
  { cls: 'warlock', id: 'dskin', tree: 2, tier: 1, max: 2, name: 'Demon Skin', desc: r => `You take ${6 * r}% less damage.` },
  { cls: 'warlock', id: 'leechb', tree: 2, tier: 2, max: 2, name: 'Bloody Sword', desc: r => `Every sword hit heals you for ${(0.4 * r).toFixed(1)}% health.` },
  { cls: 'warlock', id: 'soulblade', tree: 2, tier: 3, max: 1, cap: true, name: 'Soul Blade', desc: () => 'Specialization. The third combo slash sends a dark wave forward that passes through enemies for 60% of sword damage as magic.' },
  { cls: 'rogue', id: 'toxin', tree: 0, tier: 0, max: 3, name: 'Serrated Edge', desc: r => `Dagger bleeding: +${20 * r}% damage per second.` },
  { cls: 'rogue', id: 'flask', tree: 0, tier: 0, max: 3, name: 'Stronger Mix', desc: r => `Poison flask: +${15 * r}% damage and +${15 * r}% cloud area.` },
  { cls: 'rogue', id: 'virulent', tree: 0, tier: 1, max: 2, name: 'Virulence', desc: r => `Poisoned or bleeding enemies take ${6 * r}% more from you.` },
  { cls: 'rogue', id: 'lingering', tree: 0, tier: 1, max: 2, name: 'Lingering Cloud', desc: r => `The poison cloud lasts ${(1.5 * r).toFixed(1)} s longer.` },
  { cls: 'rogue', id: 'quickflask', tree: 0, tier: 2, max: 2, name: 'Quick Hand', desc: r => `The flask recharges ${15 * r}% faster.` },
  { cls: 'rogue', id: 'plague', tree: 0, tier: 3, max: 1, cap: true, name: 'Plague', desc: () => 'Specialization. Throwing knives poison the target (flask poison for 3 s) and a dagger hit inside a poison cloud extends it by 0.5 s.' },
  { cls: 'rogue', id: 'ambush', tree: 1, tier: 0, max: 3, name: 'Ambush', desc: r => `The first hit from stealth or after a shadowstep deals ${25 * r}% more.` },
  { cls: 'rogue', id: 'shroud', tree: 1, tier: 0, max: 3, name: 'Deep Shadow', desc: r => `Stealth lasts ${r} s longer.` },
  { cls: 'rogue', id: 'stepcd', tree: 1, tier: 1, max: 2, name: 'Quick Step', desc: r => `Shadowstep recharges ${15 * r}% faster.` },
  { cls: 'rogue', id: 'evasion', tree: 1, tier: 1, max: 2, name: 'Evasion', desc: r => `Rolls cost ${15 * r}% less stamina and stamina regenerates ${10 * r}% faster.` },
  { cls: 'rogue', id: 'vanish', tree: 1, tier: 2, max: 2, name: 'Vanish', desc: r => `Stealth recharges ${15 * r}% faster.` },
  { cls: 'rogue', id: 'assassinate', tree: 1, tier: 3, max: 1, cap: true, name: 'Assassinate', desc: () => 'Specialization. Shadowstep stabs right away for 300% dagger damage, applies bleeding and refills all throwing knives.' },
  { cls: 'rogue', id: 'sharp2', tree: 2, tier: 0, max: 3, name: 'Honed Daggers', desc: r => `+${8 * r}% dagger and knife damage.` },
  { cls: 'rogue', id: 'swiftk', tree: 2, tier: 0, max: 3, name: 'Quick Reload', desc: r => `Throwing knives recharge ${15 * r}% faster.` },
  { cls: 'rogue', id: 'moreknives', tree: 2, tier: 1, max: 2, name: 'Full Belt', desc: r => `You can carry ${3 + r} throwing knives instead of 3.` },
  { cls: 'rogue', id: 'flurry', tree: 2, tier: 1, max: 2, name: 'Dagger Flurry', desc: r => `+${10 * r}% dagger attack speed.` },
  { cls: 'rogue', id: 'weakpts', tree: 2, tier: 2, max: 2, name: 'Weak Spots', desc: r => `Body parts break ${20 * r}% faster.` },
  { cls: 'rogue', id: 'kfan', tree: 2, tier: 3, max: 1, cap: true, name: 'Knife Fan', desc: () => 'Specialization. Every throw fires three knives in a fan (70% each).' },
  { cls: 'alchemist', id: 'potency', tree: 0, tier: 0, max: 3, name: 'Potency', desc: r => `Healing potions heal ${20 * r}% more.` },
  { cls: 'alchemist', id: 'brew', tree: 0, tier: 0, max: 3, name: 'Quick Brew', desc: r => `Healing potion charges recharge ${10 * r}% faster.` },
  { cls: 'alchemist', id: 'satchel', tree: 0, tier: 1, max: 2, name: 'Satchel', desc: r => `+${r} potion charge and +${r} potion on the ground at once.` },
  { cls: 'alchemist', id: 'tonic', tree: 0, tier: 1, max: 2, name: 'Tonic', desc: r => `While a potion heals you, you move ${5 * r}% faster.` },
  { cls: 'alchemist', id: 'splash', tree: 0, tier: 2, max: 2, name: 'Splash', desc: r => `Picking up a potion instantly heals ${3 * r}% health on top of the regeneration.` },
  { cls: 'alchemist', id: 'elixir', tree: 0, tier: 3, max: 1, cap: true, name: 'Elixir of Life', desc: () => 'Specialization. A potion also cures poison and healing reduction, and while it heals you take 20% less damage.' },
  { cls: 'alchemist', id: 'arcane', tree: 1, tier: 0, max: 3, name: 'Arcane Power', desc: r => `Arcane missiles deal ${12 * r}% more damage.` },
  { cls: 'alchemist', id: 'focus', tree: 1, tier: 0, max: 3, name: 'Focus', desc: r => `Missiles are channeled ${8 * r}% faster.` },
  { cls: 'alchemist', id: 'extra', tree: 1, tier: 1, max: 2, name: 'Extra Missile', desc: r => `One channel fires ${5 + r} missiles instead of 5.` },
  { cls: 'alchemist', id: 'amcd', tree: 1, tier: 1, max: 2, name: 'Arcane Flow', desc: r => `Arcane missiles recharge ${12 * r}% faster.` },
  { cls: 'alchemist', id: 'shatter', tree: 1, tier: 2, max: 2, name: 'Shatter', desc: r => `Body parts break ${20 * r}% faster.` },
  { cls: 'alchemist', id: 'barrage', tree: 1, tier: 3, max: 1, cap: true, name: 'Arcane Barrage', desc: () => 'Specialization. You can walk at 55% speed while channeling and every missile has a 20% chance to fire one more.' },
  { cls: 'alchemist', id: 'might', tree: 2, tier: 0, max: 3, name: 'Might', desc: r => `Aura of Might gives ${25 * r}% more bonus damage.` },
  { cls: 'alchemist', id: 'wide', tree: 2, tier: 0, max: 3, name: 'Wide Aura', desc: r => `Aura: +${12 * r}% radius and +${r} s duration.` },
  { cls: 'alchemist', id: 'staffm', tree: 2, tier: 1, max: 2, name: 'Heavy Staff', desc: r => `Staff deals ${15 * r}% more damage.` },
  { cls: 'alchemist', id: 'haste', tree: 2, tier: 1, max: 2, name: 'Strong Brew', desc: r => `Haste Potion lasts ${r} s longer and refunds ${(1 + 0.5 * r).toFixed(1)} s of cooldown instead of 1 s.` },
  { cls: 'alchemist', id: 'mixer', tree: 2, tier: 2, max: 2, name: 'Mixer', desc: r => `Aura of Might recharges ${15 * r}% faster.` },
  { cls: 'alchemist', id: 'rally', tree: 2, tier: 3, max: 1, cap: true, name: 'Battle Elixir', desc: () => 'Specialization. Haste Potion also speeds up allies in your aura and extends an active aura by 3 s.' },
  { cls: 'elementalist', id: 'ignite', tree: 0, tier: 0, max: 3, name: 'Ignite', desc: r => `Fireball and its burn deal ${15 * r}% more.` },
  { cls: 'elementalist', id: 'kindling', tree: 0, tier: 0, max: 1, name: 'Kindling', desc: () => 'Fire bolts (left click) also set the target on fire.' },
  { cls: 'elementalist', id: 'wildfire', tree: 0, tier: 1, max: 2, name: 'Wildfire', desc: r => `Flaming ground: +${20 * r}% damage and +${15 * r}% area.` },
  { cls: 'elementalist', id: 'fcd', tree: 0, tier: 1, max: 2, name: 'Hot Hands', desc: r => `Fire spells recharge ${12 * r}% faster.` },
  { cls: 'elementalist', id: 'pyro', tree: 0, tier: 2, max: 2, name: 'Pyromania', desc: r => `Elemental bolts deal ${10 * r}% more.` },
  { cls: 'elementalist', id: 'meteor', tree: 0, tier: 3, max: 1, cap: true, name: 'Meteor', desc: () => 'Specialization. Elemental Blast deals 40% more and leaves the ground burning.' },
  { cls: 'elementalist', id: 'torrent', tree: 1, tier: 0, max: 3, name: 'Torrent', desc: r => `Water stream deals ${15 * r}% more.` },
  { cls: 'elementalist', id: 'spring', tree: 1, tier: 0, max: 3, name: 'Spring', desc: r => `Healing splash heals ${30 * r}% more.` },
  { cls: 'elementalist', id: 'tide', tree: 1, tier: 1, max: 2, name: 'Tide', desc: r => `Water stream lasts ${0.5 * r} s longer and reaches ${10 * r}% farther.` },
  { cls: 'elementalist', id: 'soak', tree: 1, tier: 1, max: 2, name: 'Deep Soak', desc: r => `Soaked enemies take ${12 + 4 * r}% more damage (instead of 12%).` },
  { cls: 'elementalist', id: 'wcd', tree: 1, tier: 2, max: 2, name: 'Flow', desc: r => `Water spells recharge ${12 * r}% faster.` },
  { cls: 'elementalist', id: 'drench', tree: 1, tier: 3, max: 1, cap: true, name: 'Drench', desc: () => 'Specialization. The water stream soaks everything it hits and the splash heals twice as much.' },
  { cls: 'elementalist', id: 'granite', tree: 2, tier: 0, max: 3, name: 'Granite', desc: r => `Boulder deals ${15 * r}% more.` },
  { cls: 'elementalist', id: 'bulwark', tree: 2, tier: 0, max: 3, name: 'Bulwark', desc: r => `Stone skin absorbs ${20 * r}% more.` },
  { cls: 'elementalist', id: 'quickstone', tree: 2, tier: 1, max: 2, name: 'Quick Stone', desc: r => `The boulder throw charges ${15 * r}% faster.` },
  { cls: 'elementalist', id: 'ecd', tree: 2, tier: 1, max: 2, name: 'Bedrock', desc: r => `Earth spells recharge ${12 * r}% faster.` },
  { cls: 'elementalist', id: 'focusb', tree: 2, tier: 2, max: 2, name: 'Focus', desc: r => `Elemental Blast casts ${15 * r}% faster.` },
  { cls: 'elementalist', id: 'avalanche', tree: 2, tier: 3, max: 1, cap: true, name: 'Avalanche', desc: () => 'Specialization. Boulders break body parts twice as fast and stone skin lasts 2 s longer.' },
  { cls: 'paladin', id: 'pmight', tree: 0, tier: 0, max: 3, name: 'Might', desc: r => `+${8 * r}% hammer damage.` },
  { cls: 'paladin', id: 'zeal', tree: 0, tier: 0, max: 3, name: 'Zeal', desc: r => `+${8 * r}% attack speed.` },
  { cls: 'paladin', id: 'pquake', tree: 0, tier: 1, max: 2, name: 'Tremor', desc: r => `Ground slam: +${15 * r}% damage and area.` },
  { cls: 'paladin', id: 'toss', tree: 0, tier: 1, max: 2, name: 'Verdict', desc: r => r === 1 ? 'Judgement deals 30% more and reaches farther.' : 'Judgement deals 60% more, reaches farther and strikes every enemy in its line.' },
  { cls: 'paladin', id: 'pshatter', tree: 0, tier: 2, max: 2, name: 'Shatter', desc: r => `Body parts break ${20 * r}% faster.` },
  { cls: 'paladin', id: 'judgement', tree: 0, tier: 3, max: 1, cap: true, name: 'Judgement', desc: () => 'Specialization. The ground slam also releases holy light and Judgement, the third combo hit, deals 25% more.' },
  { cls: 'paladin', id: 'stalwart', tree: 1, tier: 0, max: 3, name: 'Stalwart', desc: r => `Block reduces ${70 + 4 * r}% damage (instead of 70%).` },
  { cls: 'paladin', id: 'endure', tree: 1, tier: 0, max: 3, name: 'Endurance', desc: r => `Blocking drains ${20 * r}% less stamina.` },
  { cls: 'paladin', id: 'plate', tree: 1, tier: 1, max: 2, name: 'Heavy Plate', desc: r => `You take ${6 * r}% less damage.` },
  { cls: 'paladin', id: 'faith', tree: 1, tier: 1, max: 2, name: 'Faith', desc: r => `Every blocked hit heals you for ${r}% health.` },
  { cls: 'paladin', id: 'steadfast', tree: 1, tier: 2, max: 2, name: 'Steadfast', desc: r => `+${15 * r} health and blocking stops all knockback.` },
  { cls: 'paladin', id: 'guard', tree: 1, tier: 3, max: 1, cap: true, name: 'Divine Guard', desc: () => `Specialization. Every blocked hit charges your shield, up to ${GUARD.max} times. When you lower it, light bursts out around you and deals Light burst's damage once for every charge (every ${GUARD.cd} s at most). The first 1.5 s of every block cost no stamina and you can block tornadoes.` },
  { cls: 'paladin', id: 'pjust', tree: 2, tier: 0, max: 3, name: 'Righteous', desc: r => `Justice deals ${15 * r}% more.` },
  { cls: 'paladin', id: 'radiance', tree: 2, tier: 0, max: 3, name: 'Radiance', desc: r => `Light burst: +${15 * r}% damage and area.` },
  { cls: 'paladin', id: 'mercy', tree: 2, tier: 1, max: 2, name: 'Mercy', desc: r => `Light burst heals ${50 * r}% more.` },
  { cls: 'paladin', id: 'devotion', tree: 2, tier: 1, max: 2, name: 'Devotion', desc: r => `Justice and Light burst recharge ${10 * r}% faster.` },
  { cls: 'paladin', id: 'seraph', tree: 2, tier: 2, max: 2, name: 'Seraph', desc: r => `Wings last ${2 * r} s longer and recharge ${10 * r} s faster.` },
  { cls: 'paladin', id: 'ascension', tree: 2, tier: 3, max: 1, cap: true, name: 'Ascension', desc: () => 'Specialization. While the wings are active Justice and Light burst recharge twice as fast and every Justice hit heals you for 1% health.' },
  { cls: 'fighter', id: 'fasthands', tree: 0, tier: 0, max: 3, name: 'Fast Hands', desc: r => `+${8 * r}% punch damage.` },
  { cls: 'fighter', id: 'footwork', tree: 0, tier: 0, max: 3, name: 'Footwork', desc: r => `You have ${(0.15 * r).toFixed(2)} s longer to continue a combo.` },
  { cls: 'fighter', id: 'dbl12', tree: 0, tier: 1, max: 1, name: 'Double One-Two', desc: () => 'Unlocks the combo 1-2-1-2 (×2.0).' },
  { cls: 'fighter', id: 'bodyshots', tree: 0, tier: 1, max: 2, name: 'Body Shots', desc: r => `Combo finishers break limbs ${25 * r}% faster.` },
  { cls: 'fighter', id: 'pull', tree: 0, tier: 2, max: 1, name: 'Pull Counter', desc: () => 'Unlocks the combo 2-1-2 (×1.9).' },
  { cls: 'fighter', id: 'mgun', tree: 0, tier: 3, max: 1, cap: true, name: 'Machine Gun', desc: () => 'Specialization. Unlocks 1-1-2-1-2 (×2.6) and all attacks are 10% faster.' },
  { cls: 'fighter', id: 'shin', tree: 1, tier: 0, max: 3, name: 'Shin Conditioning', desc: r => `+${10 * r}% kick damage.` },
  { cls: 'fighter', id: 'clinch', tree: 1, tier: 0, max: 3, name: 'Clinch', desc: r => `The teep pushes harder and a teep finisher has a ${20 * r}% chance to stagger a boss.` },
  { cls: 'fighter', id: 'ck', tree: 1, tier: 1, max: 1, name: 'Cross-Kick', desc: () => 'Unlocks the combo 2-4 (×1.7).' },
  { cls: 'fighter', id: 'lowkick', tree: 1, tier: 1, max: 2, name: 'Low Kicks', desc: r => `Kicks break limbs ${20 * r}% faster.` },
  { cls: 'fighter', id: 'otk', tree: 1, tier: 2, max: 1, name: 'One-Two-Kick', desc: () => 'Unlocks the classic 1-2-4 (×2.1).' },
  { cls: 'fighter', id: 'eight', tree: 1, tier: 3, max: 1, cap: true, name: 'Eight Limbs', desc: () => 'Specialization. Unlocks 1-2-3-4 (×2.8), which knocks a boss down for 2 s.' },
  { cls: 'fighter', id: 'timing', tree: 2, tier: 0, max: 3, name: 'Timing', desc: r => `The perfect parry window is ${40 * r} ms longer.` },
  { cls: 'fighter', id: 'ironchin', tree: 2, tier: 0, max: 3, name: 'Iron Chin', desc: r => `You take ${6 * r}% less damage and a perfect parry heals you for ${[0, 3, 5, 8][r]}% of your health.` },
  { cls: 'fighter', id: 'riposte', tree: 2, tier: 1, max: 2, name: 'Riposte', desc: r => `Counters deal ${35 * r}% more.` },
  { cls: 'fighter', id: 'slip', tree: 2, tier: 1, max: 2, name: 'Slip', desc: r => `Parry recharges ${15 * r}% faster.` },
  { cls: 'fighter', id: 'ccross', tree: 2, tier: 2, max: 1, name: 'Counter Cross', desc: () => 'For 2.5 s after a perfect parry your next cross (2) deals double damage.' },
  { cls: 'fighter', id: 'perfect', tree: 2, tier: 3, max: 1, cap: true, name: 'Perfect Counter', desc: () => 'Specialization. A perfect parry counters twice and fully restores your stamina.' },
  { cls: 'bard', id: 'loud', tree: 0, tier: 0, max: 3, name: 'Loud Strings', desc: r => `Song of Discord deals ${20 * r}% more.` },
  { cls: 'bard', id: 'reso', tree: 0, tier: 0, max: 3, name: 'Resonance', desc: r => `Song of Discord reaches ${12 * r}% further.` },
  { cls: 'bard', id: 'anthem', tree: 0, tier: 1, max: 2, name: 'Battle Anthem', desc: r => `Battle Hymn gives +${4 * r}% more damage.` },
  { cls: 'bard', id: 'lull', tree: 0, tier: 1, max: 2, name: 'Lullaby', desc: r => `Monsters hit by Song of Discord are ${10 * r}% slower.` },
  { cls: 'bard', id: 'chorus', tree: 0, tier: 2, max: 1, name: 'Chorus', desc: () => 'Both songs slowly heal allies around you (1% of health per second).' },
  { cls: 'bard', id: 'crescendo', tree: 0, tier: 3, max: 1, cap: true, name: 'Crescendo', desc: () => 'Specialization. The longer you keep a song going, the stronger it gets: up to double after 4 s.' },
  { cls: 'bard', id: 'piercing', tree: 1, tier: 0, max: 3, name: 'Piercing Chord', desc: r => `The chord beam deals ${15 * r}% more.` },
  { cls: 'bard', id: 'tempo', tree: 1, tier: 0, max: 3, name: 'Tempo', desc: r => `Chord and note recharge ${10 * r}% faster.` },
  { cls: 'bard', id: 'improv', tree: 1, tier: 1, max: 1, name: 'Improvisation', desc: () => 'You have 1 s longer to play a combo.' },
  { cls: 'bard', id: 'fortissimo', tree: 1, tier: 1, max: 2, name: 'Fortissimo', desc: r => `The wandering note heals and hurts ${25 * r}% more.` },
  { cls: 'bard', id: 'echo', tree: 1, tier: 2, max: 1, name: 'Echo', desc: () => 'The chord beam echoes: a second beam fires right after it for 60% damage.' },
  { cls: 'bard', id: 'maestro', tree: 1, tier: 3, max: 1, cap: true, name: 'Maestro', desc: () => 'Specialization. Combos are four notes long, but the beam and the note are twice as strong.' },
  { cls: 'bard', id: 'stage', tree: 2, tier: 0, max: 3, name: 'Stage Presence', desc: r => `+${8 * r} health.` },
  { cls: 'bard', id: 'applause', tree: 2, tier: 0, max: 3, name: 'Applause', desc: r => `Encore recharges ${10 * r}% faster.` },
  { cls: 'bard', id: 'spot', tree: 2, tier: 1, max: 2, name: 'Spotlight', desc: r => `Awe lasts ${(0.5 * r).toFixed(1)} s longer. Metal Concert damage +${8 * r}%.` },
  { cls: 'bard', id: 'lightfeet', tree: 2, tier: 1, max: 2, name: 'Light Feet', desc: r => `+${5 * r}% move speed and playing a song no longer slows you.` },
  { cls: 'bard', id: 'ovation', tree: 2, tier: 2, max: 1, name: 'Standing Ovation', desc: () => 'Encore heals every player for 30% of their health.' },
  { cls: 'bard', id: 'rockstar', tree: 2, tier: 3, max: 1, cap: true, name: 'Rock Star', desc: () => 'Specialization. During the encore every player deals 30% more damage and your songs are three times stronger.' },
  { cls: 'hexer', id: 'malice', tree: 0, tier: 0, max: 3, name: 'Malice', desc: r => `Your curse deals ${20 * r}% more.` },
  { cls: 'hexer', id: 'linger', tree: 0, tier: 0, max: 3, name: 'Lingering Hex', desc: r => `Your curse lasts ${2 * r} s longer.` },
  { cls: 'hexer', id: 'weakness', tree: 0, tier: 1, max: 2, name: 'Weakness', desc: r => `The cursed body part takes ${6 * r}% more damage from everyone.` },
  { cls: 'hexer', id: 'plague', tree: 0, tier: 1, max: 1, name: 'Quick Hex', desc: () => 'Optional shortcut: you only need to mark half of the body parts to curse.' },
  { cls: 'hexer', id: 'siphon', tree: 0, tier: 2, max: 1, name: 'Soul Siphon', desc: () => 'Curse damage heals you for 10% of what it deals.' },
  { cls: 'hexer', id: 'contagion', tree: 0, tier: 3, max: 1, cap: true, name: 'Contagion', desc: () => 'Specialization. Your curse is 30% stronger, and when it ends on a boss it jumps to another body part for 6 more seconds.' },
  { cls: 'hexer', id: 'ruin', tree: 1, tier: 0, max: 3, name: 'Ruin', desc: r => `Chaos Bolt deals ${12 * r}% more.` },
  { cls: 'hexer', id: 'quickcast', tree: 1, tier: 0, max: 3, name: 'Dark Haste', desc: r => `Chaos Bolt casts ${(0.2 * r).toFixed(1)} s faster.` },
  { cls: 'hexer', id: 'orbmaster', tree: 1, tier: 1, max: 2, name: 'Void Orb', desc: r => `Shadow Orb deals ${20 * r}% more and flies ${15 * r}% faster.` },
  { cls: 'hexer', id: 'backdraft', tree: 1, tier: 1, max: 2, name: 'Backdraft', desc: r => `Draining the cursed part shortens Chaos Bolt ${25 * r}% more.` },
  { cls: 'hexer', id: 'conflag', tree: 1, tier: 2, max: 1, name: 'Fel Fire', desc: () => 'Chaos Bolt leaves fel fire on the ground for 5 s.' },
  { cls: 'hexer', id: 'havoc', tree: 1, tier: 3, max: 1, cap: true, name: 'Havoc', desc: () => 'Specialization. Chaos Bolt recharges 20% faster and jumps to a second monster for 60% damage.' },
  { cls: 'hexer', id: 'pact', tree: 2, tier: 0, max: 3, name: 'Dark Pact', desc: r => `+${8 * r} health.` },
  { cls: 'hexer', id: 'hunger', tree: 2, tier: 0, max: 3, name: 'Hunger', desc: r => `The drain reaches full power ${15 * r}% sooner.` },
  { cls: 'hexer', id: 'leech', tree: 2, tier: 1, max: 2, name: 'Leech', desc: r => `The drain heals you for ${4 * r}% of its damage.` },
  { cls: 'hexer', id: 'blink', tree: 2, tier: 1, max: 2, name: 'Rift Walker', desc: r => `Portals recharge ${r} s faster.` },
  { cls: 'hexer', id: 'mend', tree: 2, tier: 2, max: 1, name: 'Mending Rift', desc: () => 'Anyone who steps through your portal is healed for 10% of their health.' },
  { cls: 'hexer', id: 'gateway', tree: 2, tier: 3, max: 1, cap: true, name: 'Gateway', desc: () => 'Specialization. Stepping through your portal releases a void blast and the traveller deals 15% more damage for 4 s.' },
  { cls: 'druid', id: 'thickhide', tree: 0, tier: 0, max: 3, name: 'Thick Hide', desc: r => `The bear's shield is ${10 * r}% of your health bigger.` },
  { cls: 'druid', id: 'maul', tree: 0, tier: 0, max: 3, name: 'Maul', desc: r => `Bear claws deal ${15 * r}% more.` },
  { cls: 'druid', id: 'quake', tree: 0, tier: 1, max: 2, name: 'Quake', desc: r => `The ground slam is ${15 * r}% wider and slows monsters more.` },
  { cls: 'druid', id: 'endure', tree: 0, tier: 1, max: 2, name: 'Endurance', desc: r => `Bear form lasts ${3 * r} s longer.` },
  { cls: 'druid', id: 'regrow', tree: 0, tier: 2, max: 1, name: 'Regrowth', desc: () => 'In bear form you regenerate 1.5% of your health per second.' },
  { cls: 'druid', id: 'titan', tree: 0, tier: 3, max: 1, cap: true, name: 'Ursine Titan', desc: () => 'Specialization. In bear form you have +5 armor, and the ground slam breaks legs twice as fast.' },
  { cls: 'druid', id: 'fangs', tree: 1, tier: 0, max: 3, name: 'Fangs', desc: r => `Wolf claws deal ${15 * r}% more.` },
  { cls: 'druid', id: 'pounce', tree: 1, tier: 0, max: 3, name: 'Pounce', desc: r => `The wolf leap deals ${25 * r}% more.` },
  { cls: 'druid', id: 'rend', tree: 1, tier: 1, max: 2, name: 'Deep Wounds', desc: r => `Rend makes monsters bleed ${25 * r}% more.` },
  { cls: 'druid', id: 'pack', tree: 1, tier: 1, max: 2, name: 'Pack Runner', desc: r => `Wolf form is ${6 * r}% faster and lasts ${2 * r} s longer.` },
  { cls: 'druid', id: 'frenzy', tree: 1, tier: 2, max: 1, name: 'Wild Frenzy', desc: () => 'Wolf claws give back 2 nature per hit, so the wolf can stay longer.' },
  { cls: 'druid', id: 'alpha', tree: 1, tier: 3, max: 1, cap: true, name: 'Alpha', desc: () => 'Specialization. A leap that hits resets its cooldown, and bleeding monsters take 15% more from your claws.' },
  { cls: 'druid', id: 'channel', tree: 2, tier: 0, max: 3, name: 'Wellspring', desc: r => `The nature channel fills your bar ${20 * r}% faster.` },
  { cls: 'druid', id: 'oak', tree: 2, tier: 0, max: 3, name: 'Oaken Staff', desc: r => `Staff hits deal ${15 * r}% more and give ${r} more nature.` },
  { cls: 'druid', id: 'talon', tree: 2, tier: 1, max: 2, name: 'Talons', desc: r => `Eagle dives deal ${20 * r}% more.` },
  { cls: 'druid', id: 'grip', tree: 2, tier: 1, max: 2, name: 'Iron Grip', desc: r => `The eagle stays latched ${(0.5 * r).toFixed(1)} s longer and deals ${15 * r}% more.` },
  { cls: 'druid', id: 'renewal', tree: 2, tier: 2, max: 1, name: 'Renewal', desc: () => 'Every shapeshift heals you for 10% of your health.' },
  { cls: 'druid', id: 'skylord', tree: 2, tier: 3, max: 1, cap: true, name: 'Sky Lord', desc: () => 'Specialization. Eagle form costs 20 less nature and lasts 4 s longer.' },
  { cls: 'whunter', id: 'quarrel', tree: 0, tier: 0, max: 3, name: 'Silver Quarrels', desc: r => `Crossbow bolts deal ${15 * r}% more.` },
  { cls: 'whunter', id: 'reload', tree: 0, tier: 0, max: 3, name: 'Quick Reload', desc: r => `You shoot ${10 * r}% faster.` },
  { cls: 'whunter', id: 'range', tree: 0, tier: 1, max: 2, name: 'Long Stock', desc: r => `Crossbow range +${20 * r}%.` },
  { cls: 'whunter', id: 'pierce', tree: 0, tier: 1, max: 1, name: 'Piercing Bolts', desc: () => 'Bolts fly through the first monster they hit.' },
  { cls: 'whunter', id: 'silver', tree: 0, tier: 2, max: 1, name: 'Blessed Silver', desc: () => 'Bolts deal 20% more to slowed or cursed monsters.' },
  { cls: 'whunter', id: 'strafemaster', tree: 0, tier: 3, max: 1, cap: true, name: 'Hail of Bolts', desc: () => 'Specialization. Strafe lasts 2 s longer, shoots 30% faster and recharges 25% sooner.' },
  { cls: 'whunter', id: 'fencer', tree: 1, tier: 0, max: 3, name: 'Fencer', desc: r => `The rapier thrust deals ${15 * r}% more.` },
  { cls: 'whunter', id: 'riposte', tree: 1, tier: 0, max: 3, name: 'Riposte', desc: r => `You thrust ${10 * r}% faster.` },
  { cls: 'whunter', id: 'flurry', tree: 1, tier: 1, max: 2, name: 'Flurry', desc: r => `The leap's slashes deal ${20 * r}% more.` },
  { cls: 'whunter', id: 'evade', tree: 1, tier: 1, max: 2, name: 'Evasion', desc: r => `The leap recharges ${(1.5 * r).toFixed(1)} s sooner.` },
  { cls: 'whunter', id: 'bleedblade', tree: 1, tier: 2, max: 1, name: 'Serrated Blade', desc: () => 'Rapier thrusts make monsters bleed.' },
  { cls: 'whunter', id: 'executioner', tree: 1, tier: 3, max: 1, cap: true, name: 'Executioner', desc: () => 'Specialization. Thrusts deal 50% more to monsters below 30% health and the leap slashes five times.' },
  { cls: 'whunter', id: 'steeljaw', tree: 2, tier: 0, max: 3, name: 'Steel Jaws', desc: r => `Traps deal ${20 * r}% more.` },
  { cls: 'whunter', id: 'tough', tree: 2, tier: 0, max: 3, name: 'Hardened', desc: r => `+${8 * r} health.` },
  { cls: 'whunter', id: 'snare', tree: 2, tier: 1, max: 2, name: 'Barbed Snare', desc: r => `Trapped monsters stay slowed ${r} s longer.` },
  { cls: 'whunter', id: 'quicktrap', tree: 2, tier: 1, max: 2, name: 'Spare Traps', desc: r => `Traps recharge ${15 * r}% faster${r >= 2 ? ' and you can set three' : ''}.` },
  { cls: 'whunter', id: 'holywater', tree: 2, tier: 2, max: 1, name: 'Holy Water', desc: () => 'Every snapped trap heals you for 10% of your health.' },
  { cls: 'whunter', id: 'monsterbane', tree: 2, tier: 3, max: 1, cap: true, name: 'Monsterbane', desc: () => 'Specialization. Traps break legs twice as fast and freeze small monsters in place.' },
  { cls: 'necro', id: 'nlbones', tree: 0, tier: 0, max: 3, name: 'Bone Collector', desc: r => `Raising a skeleton costs ${3 * r} fewer souls.` },
  { cls: 'necro', id: 'nlarmy', tree: 0, tier: 0, max: 2, name: 'Grave Discipline', desc: r => `Skeletons deal ${15 * r}% more damage and have ${15 * r}% more health.` },
  { cls: 'necro', id: 'nlhorde', tree: 0, tier: 1, max: 2, name: 'Rattling Horde', desc: r => `${20 * r}% chance to raise two skeletons at once.` },
  { cls: 'necro', id: 'nlarch', tree: 0, tier: 1, max: 1, name: 'Bone Archers', desc: () => 'Every third skeleton rises with a bow and shoots from range.' },
  { cls: 'necro', id: 'nlcall', tree: 0, tier: 2, max: 1, name: 'Reaver\'s Call', desc: () => 'Every enemy Soul Reaver hits is marked for 4 s: your undead switch to it and attack 30% faster.' },
  { cls: 'necro', id: 'nllegion', tree: 0, tier: 3, max: 1, cap: true, name: 'Endless Legion', desc: () => 'Specialization. Every summon raises two skeletons and they last 50% longer.' },
  { cls: 'necro', id: 'nfhp', tree: 1, tier: 0, max: 3, name: 'Thick Hide', desc: r => `The abomination has ${20 * r}% more health.` },
  { cls: 'necro', id: 'nfdmg', tree: 1, tier: 0, max: 2, name: 'Butcher', desc: r => `The abomination hits ${15 * r}% harder.` },
  { cls: 'necro', id: 'nfstitch', tree: 1, tier: 1, max: 1, name: 'Quick Stitching', desc: () => 'An abomination needs only two skeletons.' },
  { cls: 'necro', id: 'nfrot', tree: 1, tier: 1, max: 1, name: 'Rot', desc: () => 'The abomination poisons nearby enemies every half second for 1 s (up to two stacks).' },
  { cls: 'necro', id: 'nfburst', tree: 1, tier: 2, max: 1, name: 'Bloated Corpse', desc: () => 'When the abomination dies or falls apart it bursts in a poisonous explosion.' },
  { cls: 'necro', id: 'nftitan', tree: 1, tier: 3, max: 1, cap: true, name: 'Flesh Titan', desc: () => 'Specialization. The abomination grows huge: +40% health and damage, lasts 50% longer and knocks regular monsters away.' },
  { cls: 'necro', id: 'ndbone', tree: 2, tier: 0, max: 3, name: 'Bone Armor', desc: r => `You take ${(1.2 * r).toFixed(1)}% less damage for every living skeleton (up to 10).` },
  { cls: 'necro', id: 'ndreaver', tree: 2, tier: 0, max: 2, name: 'Hungering Blade', desc: r => `Soul Reaver deals ${15 * r}% more and the returning blade pulls ${3 * r} extra souls from each enemy it hits.` },
  { cls: 'necro', id: 'nddeath', tree: 2, tier: 1, max: 2, name: 'Death Toll', desc: r => `Every skeleton that dies gives you ${5 * r} souls.` },
  { cls: 'necro', id: 'ndsiphon', tree: 2, tier: 1, max: 1, name: 'Soul Siphon', desc: () => 'Every skeleton that dies heals you for 3% health.' },
  { cls: 'necro', id: 'ndexpl', tree: 2, tier: 2, max: 1, name: 'Corpse Explosion', desc: () => 'Dying skeletons burst, hurting monsters around them.' },
  { cls: 'necro', id: 'ndbound', tree: 2, tier: 3, max: 1, cap: true, name: 'Deathbound', desc: () => 'Specialization. Every skeleton death gives +8% damage for 6 s (up to 5 stacks) and Forsaken Ground also heals.' },
  { cls: 'samurai', id: 'smhone', tree: 0, tier: 0, max: 3, name: 'Honed Edge', desc: r => `Every sharpness stage lasts ${20 * r}% longer.` },
  { cls: 'samurai', id: 'smiron', tree: 0, tier: 0, max: 3, name: 'Iron Wrist', desc: r => `The combo deals ${12 * r}% more.` },
  { cls: 'samurai', id: 'smkeen', tree: 0, tier: 1, max: 2, name: 'Keen Eye', desc: r => `+${6 * r}% critical hit chance.` },
  { cls: 'samurai', id: 'smmind', tree: 0, tier: 1, max: 1, name: 'Mind\'s Eye', desc: () => 'Your blade never bounces off armor, however dull.' },
  { cls: 'samurai', id: 'smsmith', tree: 0, tier: 2, max: 1, name: 'Master Smith', desc: () => 'Your blade gains one more sharpness stage.' },
  { cls: 'samurai', id: 'smrazor', tree: 0, tier: 3, max: 1, cap: true, name: 'Razor\'s Edge', desc: () => 'Specialization. Sharpness dulls half as fast and critical hits deal 40% more.' },
  { cls: 'samurai', id: 'smspirit', tree: 1, tier: 0, max: 3, name: 'Fighting Spirit', desc: r => `Spirit fills ${20 * r}% faster.` },
  { cls: 'samurai', id: 'smfade', tree: 1, tier: 0, max: 2, name: 'Fade Step', desc: r => `Fade Slash recharges ${1.2 * r} s faster and deals ${15 * r}% more.` },
  { cls: 'samurai', id: 'smreach', tree: 1, tier: 1, max: 2, name: 'Long Reach', desc: r => `Spirit Thrust reaches ${20 * r}% farther and deals ${15 * r}% more.` },
  { cls: 'samurai', id: 'smhelm', tree: 1, tier: 1, max: 1, name: 'Helm Breaker', desc: () => 'The Iai gains twice as much from the spirit level it spends.' },
  { cls: 'samurai', id: 'smflow', tree: 1, tier: 2, max: 1, name: 'Flowing Strikes', desc: () => 'An Iai chained right after a combo finisher, a thrust, Fade Slash or Disarm recharges 40% faster.' },
  { cls: 'samurai', id: 'smiai', tree: 1, tier: 3, max: 1, cap: true, name: 'Iai Master', desc: () => 'Specialization. After the blade clicks home, a second cut follows.' },
  { cls: 'samurai', id: 'smhp', tree: 2, tier: 0, max: 3, name: 'Iron Body', desc: r => `+${10 * r} health.` },
  { cls: 'samurai', id: 'smfore', tree: 2, tier: 0, max: 2, name: 'Foresight', desc: r => `The Disarm stance lasts ${0.12 * r} s longer.` },
  { cls: 'samurai', id: 'smnerve', tree: 2, tier: 1, max: 1, name: 'Steel Nerve', desc: () => 'Disarm blocks 80% of the hit instead of 50%.' },
  { cls: 'samurai', id: 'smripo', tree: 2, tier: 1, max: 2, name: 'Riposte', desc: r => `The Disarm counter deals ${25 * r}% more.` },
  { cls: 'samurai', id: 'smwhet', tree: 2, tier: 2, max: 1, name: 'Quick Whetstone', desc: () => 'Sharpening takes half the time.' },
  { cls: 'samurai', id: 'smperfect', tree: 2, tier: 3, max: 1, cap: true, name: 'Perfect Disarm', desc: () => 'Specialization. A successful Disarm recharges the Iai and makes bosses stagger.' },
  { cls: 'trickster', id: 'trsharp', tree: 0, tier: 0, max: 3, name: 'Sharp Edges', desc: r => `Dagger stabs deal ${15 * r}% more.` },
  { cls: 'trickster', id: 'trquick', tree: 0, tier: 0, max: 3, name: 'Quick Hands', desc: r => `Stab bursts come ${10 * r}% faster.` },
  { cls: 'trickster', id: 'trbleed', tree: 0, tier: 1, max: 1, name: 'Serrated', desc: () => 'Stabs make monsters bleed.' },
  { cls: 'trickster', id: 'trcruel', tree: 0, tier: 1, max: 2, name: 'Cruel Fortune', desc: r => `Critical hits deal ${25 * r}% more.` },
  { cls: 'trickster', id: 'trfour', tree: 0, tier: 2, max: 1, name: 'Fourth Cut', desc: () => 'Each burst has four stabs.' },
  { cls: 'trickster', id: 'trtwin', tree: 0, tier: 3, max: 1, cap: true, name: 'Twin Fang', desc: () => 'Specialization. The spectral dagger is thrown twice and pierces further.' },
  { cls: 'trickster', id: 'trmore', tree: 1, tier: 0, max: 1, name: 'Hall of Mirrors', desc: () => 'One more clone at a time.' },
  { cls: 'trickster', id: 'trlife', tree: 1, tier: 0, max: 2, name: 'Lasting Illusion', desc: r => `Clones last ${4 * r} s longer.` },
  { cls: 'trickster', id: 'trshat', tree: 1, tier: 1, max: 3, name: 'Shatter', desc: r => `Clones that are hit explode for ${25 * r}% more.` },
  { cls: 'trickster', id: 'trmimic', tree: 1, tier: 1, max: 2, name: 'Perfect Mimic', desc: r => `Clone daggers deal ${15 * r}% more.` },
  { cls: 'trickster', id: 'trswap', tree: 1, tier: 2, max: 1, name: 'Sleight', desc: () => 'Swapping recharges 30% faster.' },
  { cls: 'trickster', id: 'trmirror', tree: 1, tier: 3, max: 1, cap: true, name: 'Mirror Image', desc: () => 'Specialization. Swapping leaves a new clone where you stood.' },
  { cls: 'trickster', id: 'trhp', tree: 2, tier: 0, max: 3, name: 'Light Feet', desc: r => `+${10 * r} health.` },
  { cls: 'trickster', id: 'trlong', tree: 2, tier: 0, max: 2, name: 'Lucky Streak', desc: r => `Dice buffs last ${3 * r} s longer.` },
  { cls: 'trickster', id: 'trloaded', tree: 2, tier: 1, max: 1, name: 'Loaded Dice', desc: () => 'A roll of 1 or 2 is rerolled once.' },
  { cls: 'trickster', id: 'trauto', tree: 2, tier: 1, max: 1, name: 'Restless Hands', desc: () => 'The automatic roll comes every 14 s instead of 20 s.' },
  { cls: 'trickster', id: 'trsix', tree: 2, tier: 2, max: 1, name: 'Six Sense', desc: () => 'Rolling a 6 resets the spectral dagger and the clone.' },
  { cls: 'trickster', id: 'trjack', tree: 2, tier: 3, max: 1, cap: true, name: 'Jackpot', desc: () => 'Specialization. Every pip on the dice also gives +2% damage.' },
  { cls: 'wizard', id: 'wzbite', tree: 0, tier: 0, max: 3, name: 'Biting Cold', desc: r => `Frost bolts deal ${15 * r}% more.` },
  { cls: 'wizard', id: 'wzquick', tree: 0, tier: 0, max: 3, name: 'Quick Frost', desc: r => `Frost bolts cast ${10 * r}% faster.` },
  { cls: 'wizard', id: 'wzchill', tree: 0, tier: 1, max: 2, name: 'Deep Chill', desc: r => `Frost bolts slow ${15 * r}% more.` },
  { cls: 'wizard', id: 'wzshatter', tree: 0, tier: 1, max: 1, name: 'Shatter', desc: () => 'Frozen monsters take 30% more from your ice.' },
  { cls: 'wizard', id: 'wzsplit', tree: 0, tier: 2, max: 1, name: 'Splinters', desc: () => 'A frost bolt splits into two shards on impact.' },
  { cls: 'wizard', id: 'wzbrain', tree: 0, tier: 3, max: 1, cap: true, name: 'Brain Freeze', desc: () => 'Specialization. Every third frost bolt is instant, costs no mana and deals double damage.' },
  { cls: 'wizard', id: 'wzmore', tree: 1, tier: 0, max: 2, name: 'More Icicles', desc: r => `Flurry conjures ${r} more icicle${r > 1 ? 's' : ''}.` },
  { cls: 'wizard', id: 'wzflurry', tree: 1, tier: 0, max: 3, name: 'Sharper Ice', desc: r => `Icicles deal ${15 * r}% more.` },
  { cls: 'wizard', id: 'wztide', tree: 1, tier: 1, max: 2, name: 'Mana Tide', desc: r => `Evocation restores ${20 * r}% more mana.` },
  { cls: 'wizard', id: 'wzres', tree: 1, tier: 1, max: 2, name: 'Deep Reservoir', desc: r => `+${25 * r} maximum mana.` },
  { cls: 'wizard', id: 'wzstorm', tree: 1, tier: 2, max: 1, name: 'Arctic Focus', desc: () => 'While you evocate you take 30% less damage and heal 2% health per second.' },
  { cls: 'wizard', id: 'wzglacial', tree: 1, tier: 3, max: 1, cap: true, name: 'Glacial Spike', desc: () => 'Specialization. Flurry ends with a huge spike that deals 3× damage and freezes.' },
  { cls: 'wizard', id: 'wzhp', tree: 2, tier: 0, max: 3, name: 'Frost Skin', desc: r => `+${10 * r} health.` },
  { cls: 'wizard', id: 'wzcold', tree: 2, tier: 0, max: 1, name: 'Permafrost', desc: () => 'Ice Block recharges 20% faster and Blink costs 30% less mana.' },
  { cls: 'wizard', id: 'wzwide', tree: 2, tier: 1, max: 2, name: 'Wider Winter', desc: r => `Remorseless Winter is ${15 * r}% wider.` },
  { cls: 'wizard', id: 'wzlong', tree: 2, tier: 1, max: 1, name: 'Endless Winter', desc: () => 'Remorseless Winter lasts 3 s longer.' },
  { cls: 'wizard', id: 'wzease', tree: 2, tier: 2, max: 1, name: 'Quick Incantation', desc: () => 'Flurry and Remorseless Winter cast 25% faster and cost 25% less mana.' },
  { cls: 'wizard', id: 'wzsnap', tree: 2, tier: 3, max: 1, cap: true, name: 'Cold Snap', desc: () => 'Specialization. Ice Block resets Flurry and Remorseless Winter and refills your mana.' },
  ...PY_TALENTS,
  ...FIELD_TALENTS,
  { cls: 'tinker', id: 'tkcal', tree: 0, tier: 0, max: 3, name: 'Caliber', desc: r => `Guns deal ${15 * r}% more.` },
  { cls: 'tinker', id: 'tkquick', tree: 0, tier: 0, max: 3, name: 'Quick Hands', desc: r => `You reload ${12 * r}% faster.` },
  { cls: 'tinker', id: 'tkmag', tree: 0, tier: 1, max: 2, name: 'Extended Magazine', desc: r => `+${2 * r} rifle rounds or +${r} shotgun shells.` },
  { cls: 'tinker', id: 'tkpierce', tree: 0, tier: 1, max: 1, name: 'Hollow Points', desc: () => 'Bullets and pellets go through one monster.' },
  { cls: 'tinker', id: 'tkeye', tree: 0, tier: 2, max: 1, name: 'Deadeye', desc: () => 'The sniper shot deals 40% more and aims 30% faster.' },
  { cls: 'tinker', id: 'tklast', tree: 0, tier: 3, max: 1, cap: true, name: 'Last Round', desc: () => 'Specialization. The last round in the magazine deals triple damage.' },
  { cls: 'tinker', id: 'tkscav', tree: 1, tier: 0, max: 3, name: 'Scavenger', desc: r => `The wrench knocks out spare parts ${15 * r}% more often.` },
  { cls: 'tinker', id: 'tkeff', tree: 1, tier: 0, max: 2, name: 'Efficient Design', desc: r => `Turrets need ${r} spare part${r > 1 ? 's' : ''} less.` },
  { cls: 'tinker', id: 'tkheavy', tree: 1, tier: 1, max: 2, name: 'Heavy Turret', desc: r => `Turrets deal ${25 * r}% more.` },
  { cls: 'tinker', id: 'tklong', tree: 1, tier: 1, max: 2, name: 'Sturdy Frame', desc: r => `Turrets last ${6 * r} s longer.` },
  { cls: 'tinker', id: 'tkdouble', tree: 1, tier: 2, max: 1, name: 'Second Blueprint', desc: () => 'You can have two turrets at once.' },
  { cls: 'tinker', id: 'tkflak', tree: 1, tier: 3, max: 1, cap: true, name: 'Flak Tower', desc: () => 'Specialization. Turret shots explode and hit monsters nearby – on a big monster the blast also hits 2 more body parts for 30% damage each.' },
  { cls: 'tinker', id: 'tkboom', tree: 2, tier: 0, max: 3, name: 'Bigger Boom', desc: r => `The mine deals ${20 * r}% more.` },
  { cls: 'tinker', id: 'tkplate', tree: 2, tier: 0, max: 3, name: 'Riveted Apron', desc: r => `+${10 * r} health.` },
  { cls: 'tinker', id: 'tkradius', tree: 2, tier: 1, max: 2, name: 'Shaped Charge', desc: r => `The mine explodes ${25 * r}% wider.` },
  { cls: 'tinker', id: 'tkwrench', tree: 2, tier: 1, max: 1, name: 'Big Wrench', desc: () => 'The wrench deals 30% more and stuns small monsters.' },
  { cls: 'tinker', id: 'tkrocket', tree: 2, tier: 2, max: 1, name: 'Rocket Jump', desc: () => 'Your own mine throws you further and you cannot be hit while flying.' },
  { cls: 'tinker', id: 'tkcluster', tree: 2, tier: 3, max: 1, cap: true, name: 'Cluster Mine', desc: () => 'Specialization. The mine splits into three small mines that blow up right after.' },
  { cls: 'dknight', id: 'heavy', tree: 0, tier: 0, max: 3, name: 'Heavy Flail', desc: r => `Flail swings deal ${15 * r}% more.` },
  { cls: 'dknight', id: 'momentum', tree: 0, tier: 0, max: 3, name: 'Momentum', desc: r => `You swing ${8 * r}% faster.` },
  { cls: 'dknight', id: 'crusher', tree: 0, tier: 1, max: 2, name: 'Bone Crusher', desc: r => `Flail swings break body parts ${20 * r}% faster.` },
  { cls: 'dknight', id: 'cleave', tree: 0, tier: 1, max: 1, name: 'Wide Arc', desc: () => 'Flail swings hit every monster in the arc.' },
  { cls: 'dknight', id: 'vigor', tree: 0, tier: 2, max: 1, name: 'Dark Vigor', desc: () => 'The Reaping Whirl heals you for 10% of its damage.' },
  { cls: 'dknight', id: 'ruin', tree: 0, tier: 3, max: 1, cap: true, name: 'Ruin', desc: () => 'Specialization. Every fourth swing leaves dark fire on the ground.' },
  { cls: 'dknight', id: 'pyre', tree: 1, tier: 0, max: 3, name: 'Black Pyre', desc: r => `Dark fire and the slam deal ${20 * r}% more.` },
  { cls: 'dknight', id: 'quick', tree: 1, tier: 0, max: 3, name: 'Grim Haste', desc: r => `The slam and the skull recharge ${12 * r}% faster.` },
  { cls: 'dknight', id: 'skulls', tree: 1, tier: 1, max: 2, name: 'Bone Lord', desc: r => `The skull deals ${20 * r}% more and flies ${r} s longer.` },
  { cls: 'dknight', id: 'twin', tree: 1, tier: 1, max: 1, name: 'Twin Skulls', desc: () => 'You throw two skulls at once.' },
  { cls: 'dknight', id: 'grip', tree: 1, tier: 2, max: 1, name: 'Grave Grip', desc: () => 'Dark fire slows monsters by 30%.' },
  { cls: 'dknight', id: 'legion', tree: 1, tier: 3, max: 1, cap: true, name: 'Legion', desc: () => 'Specialization. The skull explodes when it fades and the dark fire is twice as big.' },
  { cls: 'dknight', id: 'plate', tree: 2, tier: 0, max: 3, name: 'Black Plate', desc: r => `+${10 * r} health.` },
  { cls: 'dknight', id: 'rider', tree: 2, tier: 0, max: 3, name: 'Rider', desc: r => `Apocalypse stays ${2 * r} s longer.` },
  { cls: 'dknight', id: 'trample', tree: 2, tier: 1, max: 2, name: 'Trample', desc: r => `The horse tramples monsters it runs into (${25 * r} damage).` },
  { cls: 'dknight', id: 'barding', tree: 2, tier: 1, max: 2, name: 'Barding', desc: r => `The mounted shield is ${10 * r}% of your health bigger.` },
  { cls: 'dknight', id: 'unholy', tree: 2, tier: 2, max: 1, name: 'Unholy Charge', desc: () => 'While mounted you deal 15% more damage.' },
  { cls: 'dknight', id: 'horseman', tree: 2, tier: 3, max: 1, cap: true, name: 'Horseman', desc: () => 'Specialization. Apocalypse recharges 30% faster and the horse is even faster.' },
  { cls: 'barbar', id: 'twinaxe', tree: 2, tier: 3, max: 1, cap: true, name: 'Twin Axes', desc: () => 'Specialization. Q throws two axes in a fan and every axe hit resets Lunge.' },
];
var ARMOR_SET = { titan:[6,8,5], bee: [2, 3, 1], hide: [1, 2, 1], fang: [1, 2, 1], silk: [1, 1, 1], turtle: [2, 4, 2], hell: [2, 3, 1], frog: [1, 2, 1], wyrm: [2, 3, 2], ape: [2, 4, 2], garg: [3, 5, 2], lyc: [3, 4, 2], witch: [2, 3, 1], vamp: [3, 4, 2], golem: [4, 7, 3], dragon: [5, 7, 4], corsair: [4, 6, 3], rime: [3, 6, 3] };
var armorOf = id => { if(id==='titanWeapon')return 3; if (!id) return 0; const A = ARMOR_SET[setOf(id)]; if (!A) return 0; return /Helm$/.test(id) ? A[0] : /Chest$/.test(id) ? A[1] : /Boots$/.test(id) ? A[2] : 0; };
function gearStats(id, cls) { const g0 = gearStats0(id, cls) || {}, a = armorOf(id); if(cls==='pyro'&&id!=='titanWeapon'&&g0.phys)return {...g0,phys:0,spell:(g0.spell||0)+g0.phys,armor:a||0}; return a ? { ...g0, armor: a } : g0; }
function gearStats0(id, cls) {
  const cast = CASTERS.has(cls);
  switch (id) {
    case 'titanHelm': return {aspd:.03,cdr:.03,move:-.01};
    case 'titanChest': return {hp:32,aspd:.02,cdr:.02,move:-.025};
    case 'titanBoots': return {aspd:.04,cdr:.01,move:-.015};
    case 'titanWeapon': return {aspd:.06,cdr:.04,phys:.20,hp:25,venomEdge:.10};
    // zlobr: fyzické poškození na zbraních, jinak zdraví
    case 'hideHelm': return { hp: 8 };
    case 'hideChest': return { hp: 14 };
    case 'hideWeapon': return { phys: 0.10 };
    case 'fangHelm': return { hp: 14 };
    case 'fangChest': return { hp: 20 };
    case 'fangWeapon': return { phys: 0.15 };
    // pavouci: rychlost útoku, kritické zásahy a pohyb
    case 'silkHelm': return { crit: 0.03, move: 0.04 };
    case 'silkChest': return { aspd: 0.07, move: 0.06, crit: 0.03 };
    case 'silkWeapon': return { aspd: 0.14, crit: 0.06 };
    // želva: magické poškození, fyzickým postavám zdraví a kratší přebíjení
    // drak: nejsilnější set – kritické zásahy, pohyb a poškození
    case 'wyrmHelm': return { crit: 0.05, move: 0.06, hp: 14 };
    case 'wyrmChest': return { crit: 0.04, move: 0.05, hp: 25 };
    case 'wyrmWeapon': return { dmg: 0.15, crit: 0.07 };
    case 'turtleHelm': return cast ? { spell: 0.07, hp: 8 } : { hp: 14, cdr: 0.04 };
    case 'turtleChest': return cast ? { spell: 0.09, hp: 8 } : { hp: 14, cdr: 0.07 };
    case 'turtleWeapon': return cast ? { spell: 0.17 } : { phys: 0.08, cdr: 0.10 };
    // pekelný pes: zapalující zbraně, zbroj vrací poškození
    case 'hellHelm': return { hp: 10, dmg: 0.03, thorns: 0.5 };
    case 'hellChest': return { hp: 16, dmg: 0.04, thorns: 0.5 };
    case 'hellWeapon': return { dmg: 0.08, ignite: 0.2 };
    // žába: výdrž (víc kotoulů) a jed
    case 'frogHelm': return { hp: 10, stam: 0.15 };
    case 'frogChest': return { hp: 14, dr: 0.04, stam: 0.15 };
    case 'frogBoots': return { move: 0.05, stam: 0.2 };
    case 'frogWeapon': return { dmg: 0.07, venom: 0.2 };
    // orangutan: silnější verze zlobra – zdraví a fyzická síla
    case 'apeHelm': return { hp: 18, phys: 0.03 };
    case 'apeChest': return { hp: 26, dr: 0.03 };
    case 'apeBoots': return { hp: 14, move: 0.04 };
    case 'apeWeapon': return cast ? { spell: 0.13, dmg: 0.05 } : { phys: 0.2, dmg: 0.03 };
    // vlkodlak: nejlepší set ve hře – poškození, kritické zásahy a krádež života
    case 'lycHelm': return { hp: 20, crit: 0.06, aspd: 0.06 };
    case 'lycChest': return { hp: 30, dr: 0.04, crit: 0.04, lifesteal: 0.01 };
    case 'lycBoots': return { hp: 16, move: 0.07, aspd: 0.05 };
    case 'lycWeapon': return { dmg: 0.12, crit: 0.08, aspd: 0.1 };
    // upír: krádež života (jen z fyzického poškození)
    case 'vampHelm': return { hp: 18, dmg: 0.04, lifesteal: 0.015 / 3 }; // v111: a third of the old life steal on all four
    case 'vampChest': return { hp: 28, dr: 0.03, lifesteal: 0.02 / 3 };
    case 'vampBoots': return { hp: 14, move: 0.07, lifesteal: 0.01 / 3 };
    case 'vampWeapon': return { dmg: 0.15, lifesteal: 0.03 / 3 };
    // gargoyly: odolnost a trny
    case 'golemHelm': return { hp: 28, dr: 0.05 };
    case 'golemChest': return { hp: 48, dr: 0.08, thorns: 0.2 };
    case 'golemBoots': return { hp: 22, move: 0.06, dr: 0.03 };
    case 'golemWeapon': return { dmg: 0.18, crit: 0.04, ignite: 0.12 };
    case 'dragonHelm': return { hp: 34, dmg: 0.06, crit: 0.04 };
    case 'dragonChest': return { hp: 58, dr: 0.09, thorns: 0.15 };
    case 'dragonBoots': return { hp: 26, move: 0.1, cdr: 0.04 };
    case 'dragonWeapon': return { dmg: 0.24, crit: 0.06, ignite: 0.2 };
    // kapitán Kajmet: fyzické poškození, hlavně kritické zásahy a rychlost útoku
    case 'corsairHelm': return { hp: 24, crit: 0.06, aspd: 0.06, phys: 0.04 };
    case 'corsairChest': return { hp: 42, dr: 0.06, crit: 0.05, phys: 0.05 };
    case 'corsairBoots': return { hp: 20, move: 0.07, aspd: 0.06 };
    case 'corsairWeapon': return { phys: 0.2, crit: 0.07, aspd: 0.1 };
    // ledová královna: magické poškození, kratší cooldowny a zdraví; zbraň i trochu kritů
    case 'rimeHelm': return { hp: 26, spell: 0.08, cdr: 0.04 };
    case 'rimeChest': return { hp: 44, spell: 0.05, cdr: 0.03 };
    case 'rimeBoots': return { hp: 22, move: 0.07, cdr: 0.03 };
    case 'rimeWeapon': return { spell: 0.18, dmg: 0.06, cdr: 0.05 };
    case 'witchHelm': return { hp: 18, spell: 0.08, cdr: 0.05 };
    case 'witchChest': return { hp: 30, dr: 0.04, spell: 0.06, cdr: 0.03 };
    case 'witchBoots': return { hp: 14, move: 0.08, cdr: 0.03 };
    case 'witchWeapon': return { dmg: 0.13, spell: 0.08, crit: 0.04 };
    case 'gargHelm': return { hp: 24, dr: 0.04, thorns: 0.1 };
    case 'gargChest': return { hp: 36, dr: 0.06, thorns: 0.15 };
    case 'gargBoots': return { hp: 18, move: 0.05, dr: 0.03 };
    case 'gargWeapon': return { dmg: 0.13, crit: 0.04, thorns: 0.1 };
    // včelí set: trocha poškození a zdraví, hlavně včely (ty se refinem nemění)
    case 'beeHelm': return { hp: 12, dmg: 0.03 };
    case 'beeChest': return { hp: 20, dmg: 0.05 };
    case 'beeBoots': return { hp: 8, dmg: 0.02 };
    case 'beeWeapon': return { dmg: 0.15 };
    // boty – každý set
    case 'hideBoots': return { hp: 8, move: 0.03 };
    case 'fangBoots': return { hp: 12, move: 0.03 };
    case 'silkBoots': return { move: 0.07, aspd: 0.04 };
    case 'turtleBoots': return cast ? { spell: 0.05, move: 0.04 } : { hp: 10, cdr: 0.04, move: 0.02 };
    case 'wyrmBoots': return { move: 0.07, crit: 0.03, hp: 10 };
    case 'hellBoots': return { hp: 10, move: 0.05, dmg: 0.03 };
  }
  return {};
}
var HP_UP = 1.05;
var HP_REGEN = 1;
var itemHp = g => g && g.hp ? { ...g, hp: Math.round(g.hp * HP_UP * 10) / 10 } : g;
function computeStats(p) {
  const S = baseStats(p), G = { armor: 0, hp: 0, move: 0, aspd: 0, dr: 0, spell: 0, phys: 0, crit: 0, critPower:0, venomEdge:0, cdr: 0, dmg: 0, thorns: 0, ignite: 0, stam: 0, venom: 0, lifesteal: 0, regen: 0, echo: 0 };
  for (const id of Object.values(p.equip || {})) { const g = refinedGearStats(id, p.cls, p.rf?.[id]); for (const k in g) G[k] = (G[k] || 0) + g[k]; }
  if (TEMPG) { const q = TEMPG(p); for (const k in q) G[k] = (G[k] || 0) + q[k]; }
  S.striderPieces=STRIDER_IDS.reduce((n,id,i)=>n+(p.equip?.[STRIDER_SLOTS[i]]===id?1:0),0);
  S.striderFirePieces=p.cls==='pyro'?S.striderPieces-(p.equip?.weapon==='titanWeapon'?1:0):0;
  const pgHp = p.level >= 20 ? pgStatsInto(p, G) : 0;
  S.maxHp += CLS_HPL[p.cls] ? CLS_HPL[p.cls] * (p.level - 1) : 0; // v88: bonus zdraví za level podle role
  S.maxHp = Math.round((S.maxHp * HP_UP + G.hp) * (1 + (pgHp || 0))); S.moveSpeed *= 1 + G.move; S.dmgTaken *= 1 - G.dr; S.spellMul = (1 + G.spell) * (1 + G.dmg); S.physMul = (1 + G.phys) * (1 + G.dmg); S.gcrit = G.crit; S.cdMul *= 1 - G.cdr;
  S.critBonus=(S.critBonus||0)+G.critPower; S.venomEdge=G.venomEdge;
  S.hpRegen = HP_REGEN + G.regen; S.echo = G.echo; // v72: see frost/99zzyf_seastats.js
  const a = 1 + G.aspd;
  if (p.cls === 'barbar') S.autoInterval /= a;
  else if (p.cls === 'warlock') S.swordInterval /= a;
  else if (p.cls === 'rogue') { S.daggerInterval /= a; S.knifeRe /= a; }
  else if (p.cls === 'alchemist') { S.staffInterval /= a; S.missileInt /= a; }
  else if (p.cls === 'elementalist') S.boltInterval /= a;
  else if (p.cls === 'paladin') S.hammerInterval /= a;
  else if (p.cls === 'fighter') S.fSpeed /= a;
  else if (p.cls === 'bard') S.songInt /= a;
  else if (p.cls === 'hexer') S.drainInt /= a;
  else if (p.cls === 'druid') { S.staffInterval /= a; S.bearInt /= a; S.wolfInt /= a; }
  else if (p.cls === 'whunter') { S.xbInterval /= a; S.thrustInterval /= a; S.strafeRate /= a; }
  else if (p.cls === 'dknight') { S.flailInt /= a; S.spinInt /= a; }
  else if (p.cls === 'wizard') { S.boltCast /= a; S.flurryCast /= a; S.winterCast /= a; S.rollCost = 0; }
  else if (p.cls === 'trickster') { S.stabInt /= a; }
  else if (p.cls === 'necro') { S.reapInt /= a; S.skInt /= a; S.abInt /= a; }
  else if (p.cls === 'samurai') { S.slashInt /= a; S.gcrit = (S.gcrit || 0) + S.baseCrit; }
  else if(p.cls==='pyro'){S.pyBoltCast/=a;S.pyBlastCast/=a;}
  else if(p.cls==='soldier'){ S.gunInt/=a; S.reloadT/=Math.sqrt(a); }
  else if (p.cls === 'tinker') { S.gunInt /= a; S.wrenchInt /= a; S.reloadT /= Math.sqrt(a); }
  else if (p.cls === 'shaman') { S.hammerInterval /= a; S.biteInterval /= a; }
  else S.fireInterval /= a;
  { const gn = Object.values(p.equip || {}).filter(id => /^golem/.test(id)).length; if (gn + (gn && JOKER(p)) >= 4) G.thorns += 0.2; }
  { const dn = Object.values(p.equip || {}).filter(id => /^dragon/.test(id)).length; if (dn + (dn && JOKER(p)) >= 4) { S.dragonHeart = true; S.physMul *= 1.12; S.spellMul *= 1.12; G.ignite += 0.15; } }
  S.armor = G.armor + (MELEE_CLS.has(p.cls) ? 1 : 0) + clsLvlArmor(p); // v88: melee +1 armor od základu; v38: + armor at level 10 and 20 by role
  S.thorns = G.thorns; S.ignite = G.ignite; S.igniteDps = 10 * (1 + 0.1 * (p.level - 1)); S.venom = G.venom; S.stamRegen *= 1 + G.stam; S.lifesteal = G.lifesteal;
  { const k = { barbar: 1.13, dknight: 1.1, shaman: 1.08, druid: 1.06 }[p.cls]; if (k) { S.physMul *= k; S.spellMul *= k; } }
  S.gear = G;
  S.magPen = p.equip && p.equip.weapon === 'rimeWeapon' ? 0.1 : 0; // v97: zbraň z Draminky ignoruje až 10 % magické odolnosti
  return S;
}
var CDR_CAP = 0.66;
var MELEE_CLS = new Set(['barbar', 'rogue', 'paladin', 'fighter', 'dknight', 'samurai']);
var clsLvlArmor = p => { const per = CLS_HPL[p.cls] || 1; return ((p.level || 1) >= 10 ? per : 0) + ((p.level || 1) >= 20 ? per : 0); };
var CLS_HPL = { pyro:1,  barbar: 3, rogue: 3, paladin: 3, fighter: 3, dknight: 3, samurai: 3, shaman: 2, warlock: 2, druid: 2, trickster: 2, hunter: 1, alchemist: 1, elementalist: 1, bard: 1, hexer: 1, whunter: 1, soldier: 1, tinker: 1, wizard: 1, necro: 1 };
function baseStats(p) {
  const t = k => p.talents[k] || 0, lv = 1 + 0.045 * (p.level - 1);
  const base = { potions: 3, rollCd: ROLL_CD, cdMul: 1, partMul: 1, dmgTaken: 1, rollCost: ROLL_COST, stamRegen: 1, lungeCost: ROLL_COST };
  if (p.cls === 'necro') {
    const hpL = 1 + 0.06 * (p.level - 1), titan = t('nftitan') > 0;
    return {
      ...base, maxHp: Math.round(112 + 5.25 * (p.level - 1)), moveSpeed: 90, reach: 30,
      reapDmg: 30 * lv, reapInt: 0.78, reapCast: 0.2, reapReach: 36, reapArc: 1.0, soulHit: 10, rvDmg: 32 * lv * (1 + 0.15 * t('ndreaver')), rvCd: 6, rvRange: 150, rvSoul: 2, rvSoulBack: 3 * t('ndreaver'), call: t('nlcall') > 0,
      skCost: 26 - 3 * t('nlbones'), sumCd: 0.6, skHp: 55 * hpL * (1 + 0.15 * t('nlarmy')), skDmg: 8 * lv * (1 + 0.15 * t('nlarmy')), skInt: 0.95, skSpeed: 78, skLife: 30 * (t('nllegion') ? 1.5 : 1),
      horde: 0.2 * t('nlhorde'), archers: t('nlarch') > 0, arDmg: 9 * lv * (1 + 0.15 * t('nlarmy')), arInt: 1.5, legion: t('nllegion') > 0,
      abNeed: t('nfstitch') ? 2 : 3, abCd: 18, abHp: 380 * hpL * (1 + 0.2 * t('nfhp')) * (titan ? 1.4 : 1), abDmg: 30 * lv * (1 + 0.15 * t('nfdmg')) * (titan ? 1.4 : 1), abInt: 1.2, abSpeed: 104, abLife: 40 * (titan ? 1.5 : 1),
      abRot: t('nfrot') ? 7 * lv : 0, abBurst: t('nfburst') > 0, abBurstDmg: 120 * lv, titan, abDr: 0,
      fgCd: 16, fgDur: 7, fgR: 46, fgRange: 150, fgBoost: 0.25, fgHeal: t('ndbound') ? 0.02 : 0,
      boneDr: 0.012 * t('ndbone'), graveDmg: 0, deathSouls: 5 * t('nddeath'), siphon: t('ndsiphon') ? 0.03 : 0, corpseX: t('ndexpl') > 0, corpseDmg: 36 * lv, bound: t('ndbound') > 0,
    };
  }
  if (p.cls === 'samurai') {
    return {
      ...base, maxHp: Math.round(118 + 5.25 * (p.level - 1) + 10 * t('smhp')), moveSpeed: 94, reach: 28,
      slashDmg: 33 * lv * (1 + 0.12 * t('smiron')), slashInt: 0.6, slashReach: 30, baseCrit: 0.15 + 0.06 * t('smkeen'), critBonus: t('smrazor') ? 0.4 : 0,
      sharpTiers: Math.min(7, (SAM_SHARP[setOf((p.equip || {}).weapon)] || 4) + t('smsmith')), sharpPer: Math.round(32 * (1 + 0.2 * t('smhone')) * (t('smrazor') ? 2 : 1)), mindsEye: t('smmind') > 0,
      lungeDmg: 80 * lv * (1 + 0.15 * t('smreach')), lungeCd: 3.5, lungeDist: 64 * (1 + 0.2 * t('smreach')),
      fadeDmg: 72 * lv * (1 + 0.15 * t('smfade')), fadeCd: 6.5 - 1.2 * t('smfade'), fadeDist: 92,
      parryWin: 0.42 + 0.12 * t('smfore'), parryCd: 7, parryRed: t('smnerve') ? 0.8 : 0.5, counterDmg: 150 * lv * (1 + 0.25 * t('smripo')), perfect: t('smperfect') > 0,
      iaiDmg: 280 * lv, iaiCd: 15, helm: t('smhelm') > 0, flow: t('smflow') > 0, iaiDouble: t('smiai') > 0,
      spiritGain: 5 * (1 + 0.2 * t('smspirit')), whetTime: t('smwhet') ? 0.8 : 1.6,
    };
  }
  if (p.cls === 'trickster') {
    return {
      ...base, maxHp: Math.round(110 + 4.5 * (p.level - 1) + 10 * t('trhp')), moveSpeed: 98, reach: 22,
      stabDmg: 25 * lv * (1 + 0.15 * t('trsharp')), stabs: t('trfour') ? 4 : 3, stabGap: 0.085, stabInt: 0.62 * (1 - 0.1 * t('trquick')), stabReach: 24, bleed: t('trbleed') > 0, critBonus: 0.25 * t('trcruel'),
      qDmg: 85 * lv, qCd: 4, qRange: 230, qPierce: t('trtwin') ? 2 : 1, twin: t('trtwin') > 0,
      maxClones: 2 + t('trmore'), cloneLife: 14 + 4 * t('trlife'), cloneCd: 8, cloneSpeed: 46, mimic: 0.5 * (1 + 0.15 * t('trmimic')), shatterDmg: 80 * lv * (1 + 0.25 * t('trshat')), shatterR: 42,
      swapCd: 18 * (t('trswap') ? 0.7 : 1), mirror: t('trmirror') > 0,
      diceCd: 14, diceDur: 10 + 3 * t('trlong'), autoDice: t('trauto') ? 14 : 20, loaded: t('trloaded') > 0, lucky6: t('trsix') > 0, jackpot: t('trjack') > 0,
    };
  }
  if (p.cls === 'wizard') {
    const ez = t('wzease') ? 0.75 : 1;
    return {
      ...base, maxHp: Math.round(105 + 4.5 * (p.level - 1) + 10 * t('wzhp')), moveSpeed: 88, reach: 20,
      boltDmg: 60.8 * lv * (1 + 0.15 * t('wzbite')), boltCast: 0.75 * (1 - 0.1 * t('wzquick')), boltSlow: 0.3 + 0.15 * t('wzchill'), shatter: t('wzshatter') > 0, split: t('wzsplit') > 0, brain: t('wzbrain') > 0,
      icicles: 6 + t('wzmore'), icicleDmg: 52 * lv * (1 + 0.15 * t('wzflurry')), flurryCd: 7, glacial: t('wzglacial') > 0,
      winterDur: 8 + 3 * t('wzlong'), winterR: 72 * (1 + 0.15 * t('wzwide')), winterDmg: 26 * lv, winterCd: 20, flurryCast: 0.975 * ez, winterCast: 1.2 * ez,
      blockDur: 3, blockHeal: 0.07, blockCd: 30 * (t('wzcold') ? 0.8 : 1), novaDmg: 100 * lv, novaR: 86, barrier: t('wzbarrier') > 0, coldSnap: t('wzsnap') > 0,
      maxMana: 100 + 25 * t('wzres'), manaRegen: 4 + 2 * t('xward'), boltMana: 7, flurryMana: Math.round(28 * ez), winterMana: Math.round(36 * ez), blinkMana: Math.round(25 * (t('wzcold') ? 0.7 : 1)),
      evoMana: 34 * (1 + 0.2 * t('wztide')), evoDr: t('wzstorm') ? 0.3 : 0, evoHeal: t('wzstorm') ? 0.02 : 0,
    };
  }
  if(p.cls==='pyro')return pyStats(base,t,lv,p.level);
  if(p.cls==='soldier')return fieldStats(base,t,lv,p.level);
  if (p.cls === 'tinker') {
    const sg = TK_GUN_TYPE[setOf((p.equip || {}).weapon)] === 'shotgun';
    return {
      ...base, maxHp: Math.round(115 + 4.5 * (p.level - 1) + 10 * t('tkplate')), moveSpeed: 92, reach: 24,
      gun: sg ? 'shotgun' : 'rifle', gunDmg: (sg ? 15 : 50) * lv * (1 + 0.15 * t('tkcal')), gunInt: sg ? 0.72 : 0.42, gunRange: sg ? 140 : 250, pellets: 6, spread: 0.5, mag: sg ? 4 + t('tkmag') : 6 + 2 * t('tkmag'), reloadT: 1.5 * (1 - 0.12 * t('tkquick')), pierce: t('tkpierce') > 0, lastRound: t('tklast') > 0,
      snipeDmg: 230 * lv * (1 + 0.15 * t('tkcal')) * (t('tkeye') ? 1.4 : 1), snipeAim: 0.9 * (t('tkeye') ? 0.7 : 1), snipeCd: 9,
      wrenchDmg: 34 * lv * (t('tkwrench') ? 1.3 : 1), wrenchInt: 0.55, wrenchReach: 24, wstun: t('tkwrench') > 0, partChance: 0.4 * (1 + 0.15 * t('tkscav')), partsMax: 12,
      turretNeed: Math.max(2, 4 - t('tkeff')), turretLife: 22 + 6 * t('tklong'), turretDmg: 14.3 * lv * (1 + 0.25 * t('tkheavy')), turretInt: 0.4, turretR: 210, turretMax: t('tkdouble') ? 2 : 1, turretCd: 12, flak: t('tkflak') > 0,
      mineDmg: 110 * lv * (1 + 0.2 * t('tkboom')), mineR: 50 * (1 + 0.25 * t('tkradius')), mineCd: 7, rocket: t('tkrocket') > 0, cluster: t('tkcluster') > 0,
    };
  }
  if (p.cls === 'dknight') {
    return {
      ...base, maxHp: Math.round(140 + 5.25 * (p.level - 1) + 10 * t('plate')), moveSpeed: 86, reach: 28, dmgTaken: 0.92,
      flailDmg: 44 * lv * (1 + 0.15 * t('heavy')), flailInt: 0.66 * (1 - 0.08 * t('momentum')), flailReach: 30, crusher: 1 + 0.2 * t('crusher'), cleave: t('cleave') > 0, ruin: t('ruin') > 0,
      spinDmg: 15 * lv, spinInt: 0.28, spinR: 42, vigor: t('vigor') ? 0.1 : 0, reapDmg: 62 * lv * (1 + 0.15 * t('heavy')), reapR: 58, reapCd: 4,
      slamDmg: 60 * lv * (1 + 0.2 * t('pyre')), slamR: 26, slamCd: 5 * (1 - 0.12 * t('quick')), dfireR: 16 * (t('legion') ? 1.6 : 1), dfireDur: 2.4, dfireDmg: 10 * lv * (1 + 0.2 * t('pyre')), dfireSlow: t('grip') ? 0.3 : 0,
      skullDmg: 36 * lv * (1 + 0.2 * t('skulls')), skullLife: 2.6 + t('skulls'), skullCd: 8 * (1 - 0.12 * t('quick')), twin: t('twin') > 0, legion: t('legion') > 0,
      apocCd: 67.5 * (t('horseman') ? 0.7 : 1), mountDur: 12 + 2 * t('rider'), mountShield: 0.3 + 0.1 * t('barding'), mountSpeed: 1.45 + (t('horseman') ? 0.15 : 0), trample: t('trample') ? 25 * t('trample') * lv : 0, unholy: t('unholy') > 0,
    };
  }
  if (p.cls === 'whunter') {
    return {
      ...base, maxHp: Math.round(115 + 4.5 * (p.level - 1) + 8 * t('tough')), moveSpeed: 90, reach: 26,
      boltDmg: 33 * lv * (1 + 0.15 * t('quarrel')), xbInterval: 0.55 * (1 - 0.1 * t('reload')), xbRange: 150 * (1 + 0.2 * t('range')), pierce: t('pierce') > 0, silver: t('silver') > 0,
      thrustDmg: 55 * lv * (1 + 0.15 * t('fencer')), thrustInterval: 0.7 * (1 - 0.1 * t('riposte')), thrustReach: 30, bleedBlade: t('bleedblade') > 0, exec: t('executioner') > 0,
      trapDmg: 150 * lv * (1 + 0.2 * t('steeljaw')), trapSlow: 0.6, trapSlowDur: 4 + t('snare'), trapCd: 10 * (1 - 0.15 * t('quicktrap')), traps: t('quicktrap') >= 2 ? 3 : 2, trapHeal: t('holywater') ? 0.1 : 0, trapPart: t('monsterbane') ? 2 : 1,
      leapDmg: 42 * lv * (1 + 0.2 * t('flurry')), leapHits: t('executioner') ? 5 : 3, leapCd: 9 - 1.5 * t('evade'), leapDist: 120,
      strafeDur: 4 + (t('strafemaster') ? 2 : 0), strafeRate: 0.09 * (t('strafemaster') ? 0.7 : 1), strafeDmg: 19 * lv * (1 + 0.15 * t('quarrel')), strafeCd: 36 * (t('strafemaster') ? 0.75 : 1), strafeR: 230,
    };
  }
  if (p.cls === 'druid') {
    return {
      ...base, maxHp: Math.round(120 + 4.5 * (p.level - 1)), moveSpeed: 88, reach: 22,
      staffDmg: 28 * lv * (1 + 0.15 * t('oak')), staffInterval: 0.55, staffNat: 8 + t('oak'),
      chanDmg: 2.4 * lv, chanNat: 17 * (1 + 0.2 * t('channel')), chanR: 150,
      bearCost: 40, bearDur: 14 + 3 * t('endure'), bearShield: 0.3 + 0.1 * t('thickhide'), bearDmg: 64 * lv * (1 + 0.15 * t('maul')), bearInt: 0.7, bearReach: 27,
      slamDmg: 85 * lv, slamR: 54 * (1 + 0.15 * t('quake')), slamCd: 4, slamSlow: 0.3 + 0.1 * t('quake'), slamPart: t('titan') ? 2 : 1, bearRegen: t('regrow') ? 0.015 : 0, bearHeal: 0, bearArmor: t('titan') ? 5 : 0, // v106: Ursine Titan = +5 armor v medvědovi (místo léčení 25 %)
      wolfCost: 30, wolfDur: 14 + 2 * t('pack'), wolfSpeed: 1.25 + 0.06 * t('pack'), wolfDmg: 22 * lv * (1 + 0.15 * t('fangs')), wolfInt: 0.27, wolfNat: t('frenzy') ? 2 : 0,
      dashDist: 84, dashDmg: 40 * lv * (1 + 0.25 * t('pounce')), lungeCd: 1.1, lungeCost: ROLL_COST * 0.8, alpha: t('alpha') > 0,
      rendDmg: 30 * lv, bleedDps: 16 * lv * (1 + 0.25 * t('rend')), bleedDur: 6, rendCd: 3.5,
      eagleCost: 50 - (t('skylord') ? 20 : 0), eagleDur: 10 + (t('skylord') ? 4 : 0), eagleSpeed: 1.3, diveDmg: 40 * lv * (1 + 0.2 * t('talon')), diveCd: 0.5, diveDist: 76,
      latchDur: 2.5 + 0.5 * t('grip'), latchDps: 75 * lv * (1 + 0.15 * t('grip')), latchCd: 6, renewal: t('renewal') > 0,
    };
  }
  if (p.cls === 'hexer') {
    return {
      ...base, maxHp: Math.round(105 + 4.5 * (p.level - 1) + 8 * t('pact')), moveSpeed: 86, reach: 20,
      markDmg: 8 * lv, curseDps: 28 * lv * (1 + 0.2 * t('malice')) * (t('contagion') ? 1.3 : 1), curseDur: 10 + 2 * t('linger'), curseWeak: 0.06 * t('weakness'), plague: t('plague') > 0, siphon: t('siphon') ? 0.1 : 0, curseJump: t('contagion') > 0,
      drainDmg: 4.6 * lv, drainInt: 0.15, drainR: 175, rampT: 3 * (1 - 0.15 * t('hunger')), drainLeech: 0.04 * t('leech'),
      chaosDmg: 450 * lv * (1 + 0.12 * t('ruin')), chaosCast: 2.0 - 0.2 * t('quickcast'), chaosCd: 30 * (t('havoc') ? 0.8 : 1), chaosRed: 0.22 * (1 + 0.25 * t('backdraft')), conflag: t('conflag') > 0, havoc: t('havoc') > 0,
      orbDmg: 95 * lv * (1 + 0.2 * t('orbmaster')), orbCd: 6, orbSpeed: 85 * (1 + 0.15 * t('orbmaster')),
      portalCd: 5 - t('blink'), portalHeal: t('mend') ? 0.1 : 0, gateway: t('gateway') > 0,
    };
  }
  if (p.cls === 'bard') {
    const aw = 4.5 + 0.5 * t('spot');
    return {
      ...base, maxHp: Math.round(125 + 4.5 * (p.level - 1) + 8 * t('stage')), moveSpeed: 90 * (1 + 0.05 * t('lightfeet')), reach: 20,
      songDmg: 12 * lv * (1 + 0.2 * t('loud')), songInt: 0.5, songR: 80 * (1 + 0.12 * t('reso')), songMove: t('lightfeet') ? 1 : 0.75,
      hymnAmt: 0.10 + 0.04 * t('anthem'), hymnR: 100, lull: 0.1 * t('lull'), chorus: t('chorus') > 0, crescendo: t('crescendo') > 0,
      concertDmg: 420 * lv * (1 + 0.08 * t('spot')), beamDmg: 165 * lv * (1 + 0.15 * t('piercing')), beamLen: 270, beamCd: 4.5 * (1 - 0.1 * t('tempo')), noteCd: 7 * (1 - 0.1 * t('tempo')), comboWin: 2.6 + t('improv'),
      noteDmg: 45 * lv * (1 + 0.25 * t('fortissimo')), noteHeal: 0.18 * (1 + 0.25 * t('fortissimo')), chordEcho: t('echo') > 0, /* v94: was called echo, and the echo of the Apex set (S.echo = G.echo) overwrote it since v72 */ maestro: t('maestro') > 0,
      encoreCd: 75 * (1 - 0.1 * t('applause')), encDur: aw, aweDur: aw, standing: t('ovation') > 0, rockstar: t('rockstar') > 0,
    };
  }
  if (p.cls === 'fighter') {
    const pu = 1 + 0.08 * t('fasthands'), ki = 1 + 0.1 * t('shin');
    return {
      ...base, maxHp: Math.round(135 + 5.25 * (p.level - 1)), moveSpeed: 92, reach: 28,
      jabDmg: 19 * lv * pu, crossDmg: 31 * lv * pu, teepDmg: 29.5 * lv * ki, kickDmg: 46 * lv * ki,
      fSpeed: t('mgun') ? 0.9 : 1, fWindow: 0.75 + 0.15 * t('footwork'), teepCd: 0.9, kickCd: 1.45,
      limbMul: 2.2 * (1 + 0.25 * t('bodyshots')), lowKick: 1 + 0.2 * t('lowkick'), teepPush: 18 + 6 * t('clinch'), clinch: 0.2 * t('clinch'), eightDown: t('eight') > 0,
      parryDur: 0.38, parryPerf: 0.16 + 0.04 * t('timing'), parryCd: 4.5 * (1 - 0.15 * t('slip')), counterDmg: 95 * lv * (1 + 0.35 * t('riposte')), ccross: t('ccross') > 0, perfectCounter: t('perfect') > 0,
      dmgTaken: 1 - 0.06 * t('ironchin'), parryHeal: [0, 0.03, 0.05, 0.08][t('ironchin')] || 0,
    };
  }
  if (p.cls === 'paladin') {
    const hd = 40 * lv * (1 + 0.08 * t('pmight')), dv = 1 - 0.1 * t('devotion');
    return {
      ...base, maxHp: Math.round(145 + 6 * (p.level - 1) + 15 * t('steadfast')), moveSpeed: 84, reach: 24,
      hammerDmg: hd, hammerInterval: 0.5 / (1 + 0.08 * t('zeal')), slamDmg: hd * 1.3 * (1 + 0.15 * t('pquake')), slamR: 28 * (1 + 0.15 * t('pquake')),
      throwDmg: hd * 1.6 * (1 + 0.3 * t('toss')) * (t('judgement') ? 1.25 : 1), throwLife: 0.38 + 0.08 * t('toss'), pierceThrow: t('toss') >= 2, judgement: t('judgement') > 0, partMul: 1 + 0.2 * t('pshatter'),
      blockDr: 0.70 + 0.04 * t('stalwart'), blockDrain: 13.5 * (1 - 0.2 * t('endure')), blockCost: 10.5 * (1 - 0.2 * t('endure')) /* v96: 75 % → 70 %, stamina ×1.5 */, faith: 0.01 * t('faith'), steadfast: t('steadfast') > 0, guard: t('guard') > 0, dmgTaken: 1 - 0.06 * t('plate'),
      justiceDmg: 170 * lv * (1 + 0.15 * t('pjust')), justiceR: 26, justiceRange: 150, justiceCd: 11 * dv, headMul: 1.7,
      lightDmg: 70 * lv * (1 + 0.15 * t('radiance')), lightR: 50 * (1 + 0.15 * t('radiance')), lightHeal: 0.03 * (1 + 0.5 * t('mercy')), lightCd: 8 * dv,
      wingsDur: 10 + 2 * t('seraph'), wingsCd: 90 - 10 * t('seraph'), wingsAuto: 1.15, wingsFinal: 1.4, ascension: t('ascension') > 0,
    };
  }
  if (p.cls === 'elementalist') {
    const fc = 1 - 0.12 * t('fcd'), wc = 1 - 0.12 * t('wcd'), ec = 1 - 0.12 * t('ecd');
    return {
      ...base, maxHp: Math.round(105 + 4.5 * (p.level - 1)), moveSpeed: 86,
      boltDmg: 21 * lv * (1 + 0.1 * t('pyro')), boltInterval: 0.5, kindling: t('kindling') > 0,
      fireballDmg: 78 * lv * (1 + 0.15 * t('ignite')), fireballBurn: 12 * lv * (1 + 0.15 * t('ignite')), fireballCd: 5 * fc,
      groundDmg: 10 * lv * (1 + 0.2 * t('wildfire')), groundR: 34 * (1 + 0.15 * t('wildfire')), groundDur: 4, groundCd: 10 * fc,
      streamDmg: 10 * lv * (1 + 0.15 * t('torrent')), streamDur: 2.4 + 0.5 * t('tide'), streamLen: 140 * (1 + 0.1 * t('tide')), streamCd: 6 * wc, drench: t('drench') > 0,
      splashHeal: 0.04 * (1 + 0.3 * t('spring')) * (t('drench') ? 2 : 1), soakDur: 5, soakMul: 0.12 + 0.04 * t('soak'), splashCd: 10 * wc,
      boulderDmg: 150 * lv * (1 + 0.15 * t('granite')), boulderCast: 0.9 * (1 - 0.15 * t('quickstone')), boulderCd: 8 * ec, boulderR: 30,
      shieldPct: 0.18 * (1 + 0.2 * t('bulwark')), shieldDur: 3 + (t('avalanche') ? 2 : 0), shieldCd: 12 * ec, avalanche: t('avalanche') > 0,
      blastDmg: 230 * lv * (t('meteor') ? 1.4 : 1), blastCast: 1.2 * (1 - 0.15 * t('focusb')), meteor: t('meteor') > 0,
    };
  }
  if (p.cls === 'alchemist') return {
    ...base, maxHp: Math.round(110 + 4.5 * (p.level - 1)), moveSpeed: 86,
    staffDmg: 34 * lv * (1 + 0.15 * t('staffm')), staffInterval: 0.6, reach: 22,
    missileDmg: 50 * lv * (1 + 0.12 * t('arcane')), missileInt: 0.24 * (1 - 0.08 * t('focus')), missiles: 5 + t('extra'), missileCd: CD.missile * (1 - 0.12 * t('amcd')), barrage: t('barrage') > 0, partMul: 1 + 0.2 * t('shatter'),
    potCharges: 2 + t('satchel'), potMax: 2 + t('satchel'), potRe: 16 * (1 - 0.1 * t('brew')), hotPct: 0.12 * (1 + 0.2 * t('potency')), hotDur: 6, splash: 0.03 * t('splash'), potSpeed: t('tonic') > 0 ? 0.05 * t('tonic') : 0, elixir: t('elixir') > 0,
    auraBonus: Math.round(4 * lv * (1 + 0.25 * t('might'))), auraR: 80 * (1 + 0.12 * t('wide')), auraDur: 8 + t('wide'), auraCd: CD.aura * (1 - 0.15 * t('mixer')),
    speedDur: 3 + t('haste'), speedCd: CD.speed, refund: 1 + 0.5 * t('haste'), rally: t('rally') > 0,
  };
  if (p.cls === 'rogue') return {
    ...base, maxHp: Math.round(115 + 4.5 * (p.level - 1)), moveSpeed: 92,
    daggerDmg: 21 * lv * (1 + 0.08 * t('sharp2')), daggerInterval: 0.28 / (1 + 0.1 * t('flurry')), daggerDot: 11 * lv * (1 + 0.2 * t('toxin')), reach: 20,
    knifeDmg: 36 * lv * (1 + 0.08 * t('sharp2')), knifeMax: 3 + t('moreknives'), knifeRe: 2.0 * (1 - 0.15 * t('swiftk')), kfan: t('kfan') > 0,
    flaskDmg: 75 * lv * (1 + 0.15 * t('flask')), flaskDps: 24 * lv * (1 + 0.15 * t('flask')), flaskR: 46 * (1 + 0.15 * t('flask')), flaskDur: 5 + 1.5 * t('lingering'), flaskCd: CD.flask * (1 - 0.15 * t('quickflask')), plague: t('plague') > 0,
    virulent: 0.06 * t('virulent'), ambush: 0.25 * t('ambush'), stealthDur: 5 + t('shroud'), stealthCd: CD.stealth * (1 - 0.15 * t('vanish')),
    stepCd: CD.step * (1 - 0.15 * t('stepcd')), stepRange: 240, assassinate: t('assassinate') > 0, partMul: 1 + 0.2 * t('weakpts'),
    rollCost: ROLL_COST * (1 - 0.15 * t('evasion')), stamRegen: 1 + 0.1 * t('evasion'),
  };
  if (p.cls === 'shaman') return {
    ...base, maxHp: Math.round(125 + 5.25 * (p.level - 1)), moveSpeed: 86,
    hammerDmg: 50 * lv, hammerInterval: 0.72, reach: 22,
    biteDmg: 26 * lv * (1 + 0.12 * t('fangs')), biteInterval: 0.36, biteReach: 18, wolfSpeed: 1.2 * (1 + 0.06 * t('swift')), hunger: 0.005 * t('hunger'), alpha: t('alpha') > 0,
    dashDist: 80, dashDmg: 14 * lv * (1 + t('pounce')), lungeCd: 1.2 - 0.3 * t('pounce'), lungeCost: ROLL_COST * (1 - 0.2 * t('swift')),
    boltDmg: 111.4 * lv * (1 + 0.15 * t('volt')), bounceMul: 0.3 * (1 + 0.5 * t('arc')), bounces: t('stormcall') ? 4 : 2, castTime: 0.7 * (1 - 0.2 * t('quickcast')), boltCd: 6 * (1 - 0.1 * t('quickcast')), overload: 0.15 * t('overload'), stormcall: t('stormcall') > 0, // v106: boltDmg −5 % (117,3 → 111,4)
    sunderDmg: 170 * lv * (1 + 0.2 * t('rift')), headMul: 1.6 + 0.2 * t('rift'), sunderLen: 130,
    totemDmg: 10.8 * lv * (1 + 0.4 * t('totemdmg')), totemLife: 25 + 8 * t('totemlife'), totemR: 55 * (1 + 0.1 * t('totemlife')), totemMax: 1 + t('twototem'), totemCd: 8, tremor: 0.06 * t('tremor'), ward: 0.08 * t('ward'), ancestors: t('ancestors') > 0,
    frostHeal: 0.08 + 0.05 * t('frost'),
  };
  if (p.cls === 'warlock') return {
    ...base, maxHp: Math.round(115 + 5.25 * (p.level - 1)), moveSpeed: 86,
    swordDmg: 32 * lv * (1 + 0.08 * t('edge')), swordInterval: 0.52 / (1 + 0.08 * t('haste')), reach: 22, enchant: 4 * t('enchant') * lv, bladeLeech: 0.004 * t('leechb'), soulblade: t('soulblade') > 0,
    handDmg: 62 * lv * (1 + 0.15 * t('grip')), handHeal: 0.008 + 0.006 * t('siphon'), handCd: 3.5 * (1 - 0.15 * t('shadowcd')), partMul: 1 + 0.2 * t('tear'),
    swipeDmg: 135 * lv * (1 + 0.1 * t('reach')), swipeR: 90 * (1 + 0.15 * t('reach')), devour: t('devour') > 0,
    spiritDmg: 30 * lv * (1 + 0.15 * t('kindle')), orbs: 3 + t('wisps'), inferno: t('inferno') > 0,
    burstDmg: 100 * lv * (1 + 0.15 * t('blaze')), burstR: 62 * (1 + 0.08 * t('blaze')), burstBurn: 12 * t('burn') * lv,
    cdMul: 1 - 0.1 * t('pyre'), dmgTaken: 1 - 0.06 * t('dskin'),
  };
  if (p.cls === 'barbar') return {
    ...base, maxHp: Math.round(150 + 6 * (p.level - 1)), moveSpeed: 86,
    autoDmg: 50 * lv * (1 + 0.08 * t('heavy')), autoInterval: 0.58, reach: 32, comboMul: 1.6 + 0.25 * t('combo'),
    partMul: 1 + 0.15 * t('crusher'), dmgTaken: 1 - 0.07 * t('thick'),
    rageGain: 1 + 0.15 * t('bloodlust'), frenzyDur: 3 + 0.5 * t('fury'), frenzySpeed: 1.5 + 0.15 * t('blades'), leech: 0.005 * t('leech'), unstoppable: t('unstoppable') > 0,
    chargeTime: 1.1 * (1 - 0.15 * t('windup')), chargeMin: 50 * lv * (1 + 0.08 * t('heavy')), chargeMax: 280 * lv * (1 + 0.08 * t('heavy')), exec: 0.15 * t('exec'), quake: t('quake') > 0,
    axeDmg: 70 * lv * (1 + 0.2 * t('sharp')), boomer: t('boomer'), bleedDps: 10 * t('bleed'), twin: t('twinaxe') > 0,
    dashCd: CD.dash * (1 - 0.1 * t('agile')), dashDist: 92 * (1 + 0.1 * t('agile')), dashDmg: 25 * lv * (1 + t('cutter')),
    spinDmg: 20 * lv * (1 + 0.15 * t('cutter')), spinR: 36,
  };
  return {
    ...base, maxHp: Math.round(100 + 4.5 * (p.level - 1)), moveSpeed: 88,
    arrowDmg: 24 * lv * (1 + 0.08 * t('tension')), fireInterval: 0.64 / (1 + 0.08 * t('quick')), crit: 0.05 + 0.07 * t('eye'),
    spreadN: 5 + t('fan'), spreadDmg: 12 * lv * (1 + 0.08 * t('tension')), spreadCd: 1.6 * (1 - 0.1 * t('fan')),
    partMul: 1 + 0.2 * t('weak'), charged: t('charged') > 0,
    falconInt: 1 / (1 + 0.15 * t('keen')), falconDmg: 40 * lv * (1 + 0.5 * t('talons')), markDur: 3 + t('longmark'), markMult: 2 + 0.25 * t('deepmark'), bond: 0.1 * t('bond'), command: t('command') > 0,
    poisonDps: 14 * lv * (1 + 0.25 * t('venom')), poisonDur: 8 + t('venom'),
    rainDmg: 20 * lv * (1 + 0.15 * t('storm')), rainR: 38 * (1 + 0.08 * t('storm')), rainDur: 2.4,
    cdMul: 1 - 0.1 * t('hands'), fireDmg: 80 * lv * (1 + 0.2 * t('sulfur')), fireR: 30 * (1 + 0.15 * t('sulfur')), fireRecoil: 300,
    contagion: 0.08 * t('contagion'), napalm: t('napalm') > 0,
  };
}
var CLASS_NAME = { pyro:'Pyromaniac',  hunter: 'Hunter', barbar: 'Barbarian', shaman: 'Shaman', warlock: 'Darkmage', rogue: 'Assassin', alchemist: 'Alchemist', elementalist: 'Elementalist', paladin: 'Paladin', fighter: 'Fighter', bard: 'Bard', hexer: 'Warlock', druid: 'Druid', whunter: 'Witch Hunter', dknight: 'Dark Knight', soldier:'Soldier of Democracy', tinker: 'Tinker', wizard: 'Winter Wizard', trickster: 'Trickster', samurai: 'Samurai', necro: 'Necromancer' };
var PG_MAX_LV = 100;
var FMOVE = {
  1: { name: 'Jab', dur: 0.24, hit: 0.08, reach: 30, arc: 0.8, dmg: 'jabDmg', kick: false },
  2: { name: 'Cross', dur: 0.34, hit: 0.12, reach: 33, arc: 0.85, dmg: 'crossDmg', kick: false, lunge: 60 },
  3: { name: 'Teep', dur: 0.4, hit: 0.16, reach: 42, arc: 0.7, dmg: 'teepDmg', kick: true, push: 1 },
  4: { name: 'Roundhouse', dur: 0.5, hit: 0.22, reach: 41, arc: Math.PI, dmg: 'kickDmg', kick: true, cleave: true },
};
var COMBOS = {
  '12': { name: 'One-Two', mult: 1.4 },
  '112': { name: 'Double Jab Cross', mult: 1.6 },
  '121': { name: 'Jab-Cross-Jab', mult: 1.8 },
  '14': { name: 'Jab-Kick', mult: 1.6 },
  '23': { name: 'Cross-Teep', mult: 1.6 },
  '1212': { name: 'Double One-Two', mult: 2.0, tal: 'dbl12' },
  '212': { name: 'Pull Counter', mult: 1.9, tal: 'pull' },
  '11212': { name: 'Machine Gun', mult: 2.6, tal: 'mgun' },
  '24': { name: 'Cross-Kick', mult: 1.7, tal: 'ck' },
  '124': { name: 'One-Two-Kick', mult: 2.1, tal: 'otk' },
  '1234': { name: 'Eight Limbs', mult: 2.8, tal: 'eight' },
};
var TK_GUN_TYPE = { golem: 'shotgun', dragon: 'shotgun', witch: 'rifle', base: 'rifle', hide: 'shotgun', fang: 'rifle', turtle: 'shotgun', silk: 'rifle', hell: 'shotgun', frog: 'rifle', wyrm: 'rifle', ape: 'shotgun', lyc: 'rifle', vamp: 'shotgun', garg: 'shotgun' };
var SAM_SHARP = { base: 4, hide: 4, fang: 4, silk: 4, turtle: 5, hell: 5, frog: 5, wyrm: 6, ape: 6, garg: 6, lyc: 6, witch: 6, vamp: 6, golem: 7, dragon: 7 };
var DIFF = {
  normal: { name: 'Normal', hp: 1, part: 1, dmg: 1, speed: 1, cd: 1, xp: 1, mobXp: 1 },
  heroic: { name: 'Heroic', hp: 2.5, part: 2.5, dmg: 2.5, speed: 1.2, cd: 1.5, xp: 3, mobXp: 1 },
  mythic: { name: 'Mythical', hp: 3.5, part: 3.5, dmg: 3, speed: 1.4, cd: 1.7, xp: 5, mobXp: 1 }, // v86: small monsters give the same everywhere; the zombies of the Horde use the xp row (MOB_DEF.z*.xpRow)
};
var AB = (lines, cd) => ({ lines, cd });
var SLOT_INFO = {
  hunter: { LMB: AB([['Arrow', S => S.arrowDmg, 'P'], ['Shot every', S => S.fireInterval, 'X', ' s']]), RMB: AB([['Each arrow of the fan', S => S.spreadDmg, 'P']], S => S.spreadCd), Q: AB([['Poison Arrow', S => S.arrowDmg*1.2, 'M'], ['Poison per stack', S => S.poisonDps, 'M', ' per s']], () => CD.poison), E: AB([['Rain, per hit', S => S.rainDmg, 'P']], () => CD.rain), R: AB([['Fire Shot', S => S.fireDmg, 'M'], ['Burn per stack', S=>S.fireDmg*.12,'M',' per s']], () => CD.fire), C: AB([['Falcon strike', S => S.falconDmg, 'P']], () => CD.command) },
  barbar: { LMB: AB([['Axe strike', S => S.autoDmg, 'P'], ['3rd hit', S => S.autoDmg * S.comboMul, 'P']]), RMB: AB([['Spin, per hit', S => S.spinDmg, 'P']], () => CD.spin), Q: AB([['Axe throw', S => S.axeDmg, 'P'], ['Bleed per stack', (S,p)=>S.bleedDps*(1+.045*(p.level-1)), 'P',' per s']], () => CD.axe), E: AB([['Lunge', S => S.dashDmg, 'P']], S => S.dashCd), R: AB([['Charge time', S => S.chargeTime, 'X', ' s']], () => CD.charge) },
  shaman: { LMB: AB([['Hammer', S => S.hammerDmg, 'P'], ['Wolf bite', S => S.biteDmg, 'P']]), RMB: AB([['Totem zap', S => S.totemDmg, 'M']], S => S.totemCd), Q: AB([['Chain Lightning', S => S.boltDmg, 'M'], ['Each bounce', S => S.boltDmg * S.bounceMul, 'M']], S => S.boltCd), R: AB([['Rift', S => S.sunderDmg, 'M'], ['On the head ×', S => S.headMul, 'X']], () => CD.sunder), E: AB([['Wolf leap', S => S.dashDmg, 'P']]) },
  warlock: { LMB: AB([['Sword slash', S => S.swordDmg, 'P']]), RMB: AB([['Dark Hand', S => S.handDmg, 'P'], ['Heal per hit', S => S.handHeal, 'H']], S => S.handCd), Q: AB([['Flame Spirit', S => S.spiritDmg, 'M']], () => CD.spirit), E: AB([['Flame Burst', S => S.burstDmg, 'M']], () => CD.burst), R: AB([['Dark Swipe', S => S.swipeDmg, 'P']], () => CD.swipe) },
  rogue: { LMB: AB([['Dagger stab', S => S.daggerDmg, 'P'], ['Bleed per stack', S=>S.daggerDot,'P',' per s']]), RMB: AB([['Throwing knife', S => S.knifeDmg, 'P'], ['Poison per stack', S=>S.plague?S.flaskDps:0,'M',' per s']]), Q: AB([['Flask burst', S => S.flaskDmg, 'M'], ['Poison per stack', S => S.flaskDps, 'M', ' per s']], S => S.flaskCd), E: AB([], S => S.stealthCd), R: AB([], S => S.stepCd) },
  alchemist: { LMB: AB([['Staff strike', S => S.staffDmg, 'P']]), RMB: AB([['Each missile', S => S.missileDmg, 'M'], ['Missile every', S => S.missileInt, 'X', ' s']], S => S.missileCd), Q: AB([], S => S.flaskCd), E: AB([], S => S.auraCd), R: AB([], S => S.speedCd) },
  elementalist: { LMB: AB([['Elemental bolt', S => S.boltDmg, 'M']]), RMB: AB([['Fireball', S => S.fireballDmg, 'M'], ['Burn per stack', S=>S.fireballBurn,'M',' per s'], ['Water stream, per tick', S => S.streamDmg, 'M'], ['Boulder', S => S.boulderDmg, 'P']], S => S.fireballCd), E: AB([['Flaming ground', S => S.groundDmg, 'M', ' per tick'], ['Healing splash', S => S.splashHeal, 'H']], S => S.groundCd), R: AB([['Elemental Blast', S => S.blastDmg, 'M']]) },
  paladin: { LMB: AB([['Hammer swing', S => S.hammerDmg, 'P'], ['Ground slam', S => S.slamDmg, 'P'], ['Judgement', S => S.throwDmg, 'P']]), Q: AB([['Justice', S => S.justiceDmg, 'P'], ['On the head ×', S => S.headMul, 'X']], S => S.justiceCd), E: AB([['Light burst', S => S.lightDmg, 'M'], ['Heal per hit', S => S.lightHeal, 'H']], S => S.lightCd), R: AB([], S => S.wingsCd) },
  fighter: { LMB: AB([['Jab', S => S.jabDmg, 'P']]), RMB: AB([['Cross', S => S.crossDmg, 'P']]), Q: AB([['Teep', S => S.teepDmg, 'P']], S => S.teepCd), E: AB([['Roundhouse', S => S.kickDmg, 'P'], ['Against limbs ×', S => S.limbMul, 'X']], S => S.kickCd), R: AB([['Counter', S => S.counterDmg, 'P']], S => S.parryCd) },
  bard: { LMB: AB([['Song of Discord, per tick', S => S.songDmg, 'M']]), Q: AB([['Piercing Chord', S => S.beamDmg, 'M']], S => S.beamCd), E: AB([['Wandering Note', S => S.noteDmg, 'M'], ['Heal', S => S.noteHeal, 'H']], S => S.noteCd), R: AB([], S => S.encoreCd) },
  hexer: { LMB: AB([['Hex mark', S => S.markDmg, 'M'], ['Curse', S => S.curseDps, 'M', ' per s']]), RMB: AB([['Drain, per tick', S => S.drainDmg, 'M'], ['Tick every', S => S.drainInt, 'X', ' s']]), Q: AB([['Shadow Orb', S => S.orbDmg, 'M']], S => S.orbCd), E: AB([['Portal heal', S => S.portalHeal, 'H']], S => S.portalCd), R: AB([['Chaos Bolt', S => S.chaosDmg, 'M']], S => S.chaosCd) },
  druid: { LMB: AB([['Staff', S => S.staffDmg, 'P'], ['Bear claws', S => S.bearDmg, 'P'], ['Wolf claws', S => S.wolfDmg, 'P'], ['Eagle dive', S => S.diveDmg, 'P']]), RMB: AB([['Bear slam', S => S.slamDmg, 'P'], ['Wolf rend bleed per stack', S => S.bleedDps, 'P', ' per s'], ['Eagle latch', S => S.latchDps, 'P', ' per s']], S => S.slamCd), Q: AB([['Bear heal', S => S.bearHeal, 'H']]) },
  whunter: { LMB: AB([['Crossbow bolt', S => S.boltDmg, 'P']]), RMB: AB([['Rapier thrust', S => S.thrustDmg, 'P'], ['Bleed per stack', S=>S.bleedBlade?S.thrustDmg*.15:0,'P',' per s']]), Q: AB([['Silver trap', S => S.trapDmg, 'P'], ['Trap heal', S => S.trapHeal, 'H']], S => S.trapCd), E: AB([['Leap, per slash', S => S.leapDmg, 'P']], S => S.leapCd), R: AB([['Strafe bolt', S => S.strafeDmg, 'P']], S => S.strafeCd) },
  dknight: { LMB: AB([['Flail swing', S => S.flailDmg, 'P']]), RMB: AB([['Reaping Whirl, per hit', S => S.reapDmg, 'P']], S => S.reapCd), Q: AB([['Slam', S => S.slamDmg, 'P'], ['Dark fire, per tick', S => S.dfireDmg, 'M']], S => S.slamCd), E: AB([['Skull', S => S.skullDmg, 'M']], S => S.skullCd), R: AB([], S => S.apocCd) },
  pyro:{
    LMB:AB([['Bolt',S=>S.pyBolt,'M'],['Cast',S=>S.pyBoltCast,'X',' s'],['Instant chance',S=>Math.round(S.pyChance*100),'X','%']]),
    RMB:AB([['Blast',S=>S.pyBlast,'M'],['Cast',S=>S.pyBlastCast,'X',' s'],['Radius',S=>S.pyBlastR,'X','']],S=>S.pyBlastCd),
    Q:AB([['Eruption',S=>S.pyNova,'M'],['Radius',S=>S.pyNovaR,'X','']],S=>S.pyNovaCd),
    E:AB([['Burn per stack / s',S=>S.pyDot*(S.pyInferno?1.5:1),'M'],['Duration',S=>S.pyDur,'X',' s']],S=>S.pyDotCd),
    R:AB([['Aura / s',S=>S.pyPulse,'M']],S=>S.pyFormCd)
  },
  soldier: {
    LMB:AB([['Round',S=>S.gunDmg,'P'],['Magazine',S=>S.mag,'X',' rounds'],['Reload',S=>S.reloadT,'X',' s']]),
    RMB:AB([['Blast',S=>S.fragDmg,'P'],['Poison per stack / s',S=>S.gasDps,'M']],S=>S.fragCd),
    Q:AB([['Round',S=>S.droneDmg,'P'],['Flight',S=>S.droneDur,'X',' s']],S=>S.droneCd),
    E:AB([['Per bomb',S=>S.airDmg,'P'],['Bombs',S=>S.airN,'X',''],['Burn per stack / s',S=>S.flameDps,'M']],S=>S.airCd),
    R:AB([['Impact',S=>S.orbitalDmg,'P'],['Aftershock',S=>S.sdEcho?S.orbitalDmg*.35:0,'P']],S=>S.orbitalCd),
    SHIFT:AB([['Stamina / s',S=>S.sprintDrain,'X','']])
  },
  tinker: { LMB: AB([['Gun round', S => S.gunDmg, 'P'], ['Shot every', S => S.gunInt, 'X', ' s']]), RMB: AB([['Wrench', S => S.wrenchDmg, 'P']]), Q: AB([['Sniper shot', S => S.snipeDmg, 'P']], S => S.snipeCd), E: AB([['Turret round', S => S.turretDmg, 'P']], S => S.turretCd), R: AB([['Mine', S => S.mineDmg, 'P']], S => S.mineCd) },
  wizard: { LMB: AB([['Frost Bolt', S => S.boltDmg, 'M']]), Q: AB([['Each icicle', S => S.icicleDmg, 'M']], S => S.flurryCd), E: AB([['Winter, per tick', S => S.winterDmg, 'M']], S => S.winterCd), R: AB([['Frost nova', S => S.novaDmg, 'M'], ['Heal while frozen', S => S.blockHeal, 'H']], S => S.blockCd), RMB: AB([['Mana per second', S => S.evoMana, 'X'], ['Heal per second', S => S.evoHeal, 'H']]) },
  trickster: { LMB: AB([['Each stab', S => S.stabDmg, 'P'], ['Bleed per stack', S=>S.bleed?S.stabDmg*.3:0,'P',' per s']]), Q: AB([['Spectral Dagger', S => S.qDmg, 'M']], S => S.qCd), E: AB([], S => S.diceCd), R: AB([['Clone shatter', S => S.shatterDmg, 'M']], S => S.cloneCd), C: AB([], S => S.swapCd) },
  samurai: { LMB: AB([['Each slash', S => S.slashDmg, 'P'], ['Crit chance', S => (S.gcrit || 0) * 100, 'X', ' %']]), RMB: AB([['Spirit Thrust', S => S.lungeDmg, 'P']], S => S.lungeCd), Q: AB([['Fade Slash', S => S.fadeDmg, 'P']], S => S.fadeCd), E: AB([['Counter', S => S.counterDmg, 'P'], ['Damage blocked', S => S.parryRed * 100, 'X', ' %']], S => S.parryCd), R: AB([['Iai', S => S.iaiDmg, 'P']], S => S.iaiCd) },
  necro: { LMB: AB([['Reap', S => S.reapDmg, 'P'], ['Souls per hit', S => S.soulHit, 'X']]), RMB: AB([['Out and back, each', S => S.rvDmg, 'M']], S => S.rvCd), Q: AB([['Skeleton hit', S => S.skDmg, 'P'], ['Skeleton health', S => S.skHp, 'X']], S => S.sumCd), E: AB([['Damage boost', S => S.fgBoost * 100, 'X', ' %'], ['Heal per second', S => S.fgHeal, 'H']], S => S.fgCd), R: AB([['Abomination hit', S => S.abDmg, 'P'], ['Abomination health', S => S.abHp, 'X']], S => S.abCd) },
};
var REFINE_STEPS = [
  null,
  { ore: { oreCopper: 2, oreIron: 1 } },
  { ore: { oreIron: 2 } },
  { ore: { oreGold: 2 }, souls: 1 },
  { ore: { oreDiamond: 1 }, souls: 2 },
  { ore: { oreDiamond: 2 }, souls: 3 },
];
var REFINE_POWER = [0, 1, 1.95, 2.95, 4, 5];
var REFINE_RATE = { echo: 0.03, crit: 0.065, cdr: 0.075, dr: 0.07, move: 0.08, lifesteal: 0.08, thorns: 0.025 };
var REFINE_MAX = REFINE_STEPS.length - 1;
var FLAT_STATS = new Set(['hp', 'armor', 'regen']);
var refineGrade = n => clamp(Math.floor(Number(n) || 0), 0, REFINE_MAX);
function refineG(base, rank) {
  const level = refineGrade(rank);
  if (!level || !base) return base;
  const g = { ...base };
  for (const [stat, value] of Object.entries(base)) {
    if (!value || typeof value !== 'number') continue;
    const bonus = stat === 'hp' ? level : stat === 'regen' ? 0.2 * level : stat === 'armor' ? 0.15 * REFINE_POWER[level]
      : Math.min(0.01, Math.abs(value) * (REFINE_RATE[stat] ?? 0.1)) * REFINE_POWER[level];
    g[stat] = Number((value + bonus).toFixed(5));
  }
  return g;
}
function refinedGearStats(id, cls, rank) {
  const T = TRINKETS[id], level = refineGrade(rank);
  if(id==='titanTrinket')return {};
  if (!T || !level) return itemHp(refineG(gearStats(id, cls), level));
  // Trinkets gain a small stat that matches their role. Their unique effects use existing values.
  const stat = { Tank: 'dr', Mobility: 'move', Magic: 'spell', Pet: 'dmg', Melee: 'phys' }[T.role.split(' · ')[0]] || 'dmg';
  return { [stat]: 0.0015 * REFINE_POWER[level] };
}
var setOf = id => id ? id.replace(/(Helm|Chest|Boots|Weapon)$/, '') : 'base';
var CLASS_COLOR = { pyro:'#ff6726',  hunter: '#5f9a3a', barbar: '#c8562c', shaman: '#4a8ad8', warlock: '#a0305a', rogue: '#6a4a8a', alchemist: '#c8a040', elementalist: '#3a9ab0', paladin: '#e8c860', fighter: '#c8323a', bard: '#c86ad8', hexer: '#5aff6a', druid: '#8ab85a', whunter: '#b8bcc8', dknight: '#8a2a3a', soldier:'#ffc84d', tinker: '#c8903a', wizard: '#9ad8ff', trickster: '#b06aff', samurai: '#e05a4a', necro: '#5ae0d0' };
var TRINKET_SOULS = 5;
var NET_V = 166;
var GEM_OF = { swamp: 'gem_swamp', cave: 'gem_cave', desert: 'gem_desert', jungle: 'gem_jungle', transyl: 'gem_transyl', volcano: 'gem_volcano', frost: 'gem_frost' };
var GEM_KEYS = Object.values(GEM_OF);
var HORDE = { leash: Math.round(LEASH * 1.4), wake: 210, normal: [90, 40], heroic: [110, 50], combatMul: 1.1, cap: 16, capExtra: 8, every: 0.45, dropChance: 0.08, healR: 64, healPct: 0.15, resetT: 6 };
var ZITEMS = [
  { id: 'zombieHelm', slot: 'head', name: 'Rotting Skullcap', g: { hp: -10, dmg: 0.10, aspd: 0.05 }, cost: { zflesh: 4, zbone: 2 } },
  { id: 'zombieChest', slot: 'chest', name: 'Stitched Corpse Coat', g: { hp: 60, cdr: -0.05, move: -0.15 }, x: { heal: 0.15 }, cost: { zflesh: 6, zvial: 1 } },
  { id: 'zombieBoots', slot: 'feet', name: 'Zombie Runner\'s Legs', g: { hp: -20, move: 0.30, aspd: 0.15 }, cost: { zbone: 4, zflesh: 2 } },
  { id: 'zombieWeapon', slot: 'weapon', name: 'Gravedigger\'s Hook', g: { aspd: 0.15 }, x: { bleed: 0.2 }, cost: { zbone: 4, zvial: 2 } },
];
var ZEXTRA = {};
var HEX_V43 = 1.25;
var CLS_DMG_V42 = { pyro: 0.88, warlock: 1.10, necro: 1.05, whunter: 1.07, druid: 1.03, soldier: 1.03, barbar: 1.05, hunter: 1.05, trickster: 1.07, samurai: 1.04 * 0.94, wizard: 1.07, hexer: 1.05 * 1.10, elementalist: 1.05 };
var VOLLEY = { HITS: 11, get DUR(){return this.HITS*this.WAVE}, DELAY: 0.45, CMD: 0.5, SIDE: 1.5, WAVE: 0.3, N: 16, FLIGHT: 0.75, DIST: 330, Z0: 90 };
var SHAMC = { wolf: { pct: 0.25, r: 26, n: 3, gap: 38, gapMeteor: 70 }, rift: { dur: 3, tick: 0.5, perSec: 0.5, w: 26, open: 0.26, cool: 0.9 } };
var SPELL = {
 pot: { base: 16, plain: 1, champ: 3 },                                             // seconds one Healing Potion needs, what v94 adds without and with the champion technique
 wave: { n: 3, pct: 0.66, cd: 2, side: 30, speed: 300, tMin: 0.26, tMax: 0.62 },            // one missile becomes n, each deals pct of it; side: how far the outer ones swing out
 ray: { dur: 2.5, tick: 0.2, pct: 0.2, turn: 1.35, slow: 0.2, stopAfter: 0.5, echo: 0.6, lag: 0.25, w: 7 } // turn: radians per second the ray can follow the cursor
};
var WEIGHT_N = { heavy: { size: 1.25, reach: 0.25, dmg: 0.15, hp: 0.15, slow: 0.1, hit: 0.25, roll: 0.25 }, light: { step: 0.25, max: 3 } };
var STRIDER_IDS=['titanHelm','titanChest','titanBoots','titanWeapon'];
var STRIDER_SLOTS=['head','chest','feet','weapon'];
var companionGearOverrides={"sknHelm":{"hp":34,"phys":0.06,"crit":0.05,"aspd":0.05},"sknChest":{"hp":60,"phys":0.07,"crit":0.03,"dr":0.09,"regen":3},"sknBoots":{"hp":28,"phys":0.03,"aspd":0.06,"move":0.1},"sknWeapon":{"phys":0.22,"crit":0.07,"aspd":0.08},"apxHelm":{"hp":34,"spell":0.08,"dmg":0.04,"crit":0.05,"aspd":0.04,"cdr":0.05},"apxChest":{"hp":60,"spell":0.09,"crit":0.03,"cdr":0.04,"dr":0.09,"regen":3},"apxBoots":{"hp":28,"spell":0.05,"cdr":0.05,"move":0.1},"apxWeapon":{"spell":0.1,"dmg":0.14,"crit":0.05,"aspd":0.06,"cdr":0.05,"echo":0.12},"zombieHelm":{"hp":-10,"dmg":0.1,"aspd":0.05},"zombieChest":{"hp":60,"cdr":-0.05,"move":-0.15},"zombieBoots":{"hp":-20,"move":0.3,"aspd":0.15},"zombieWeapon":{"aspd":0.15}}; var _coreGear=gearStats0; gearStats0=function(id,cls){return companionGearOverrides[id]||_coreGear(id,cls)};
var _coreCompute=computeStats; computeStats=function(p){const S=_coreCompute(p),k=CLS_DMG_V42[p.cls];if(k){S.physMul*=k;S.spellMul*=k}if(S.cdMul<1-CDR_CAP)S.cdMul=1-CDR_CAP;return S};
var _coreBase=baseStats;baseStats=function(p){const S=_coreBase(p);if(p.cls==="pyro"&&S.pyBlast)S.pyBlast*=0.95;if(p.cls==="tinker"){if(S.turretDmg)S.turretDmg*=1.03*1.05;if(p.talents.tkscav)S.partChance=1;}if(p.cls==="hexer"&&S.drainDmg){const lv=S.drainDmg/4.6;S.markDmg=0;S.sigilDps=4*lv*HEX_V43;S.sigilBurst=22*lv*HEX_V43;S.reapDmg=40*lv*HEX_V43;S.reapPer=2;S.curseDps*=HEX_V43}return S};
function safeInput(o){let cls=catalog.classes.find(c=>c.id===o.cls);if(!cls)throw Error('Unknown class');let level=Math.min(20,Math.max(1,Math.floor(Number(o.level)||1))),talents={},equip={},rf={};for(const t of cls.talents){const n=Math.max(0,Math.min(t.max,Math.floor(Number(o.talents?.[t.id])||0)));if(n)talents[t.id]=n}const sum=Object.values(talents).reduce((a,b)=>a+b,0);if(sum>level-1)throw Error('Talent points exceed level limit');if(cls.talents.filter(t=>t.cap&&talents[t.id]).length>1)throw Error('Only one specialization is allowed');for(const t of cls.talents.filter(t=>talents[t.id])){const prev=cls.talents.filter(q=>q.tree===t.tree&&q.id!==t.id&&q.tier<t.tier).reduce((a,q)=>a+(talents[q.id]||0),0);if(prev<[0,3,5,8][t.tier])throw Error('Talent tier requirements not met: '+t.name)}
 for(const slot of ['head','chest','feet','weapon','trinket']){const i=catalog.items.find(x=>x.id===o.equip?.[slot]&&x.slot===slot);if(i){equip[slot]=i.id;rf[i.id]=Math.max(0,Math.min(5,Math.floor(Number(o.rf?.[i.id])||0)))}}
 return {cls:cls.id,level,talents,equip,rf};
}

function projectStats(input){
 const p={cls:input.cls,level:input.level,talents:input.talents||{},equip:input.equip||{},rf:input.rf||{},pg:{},buffs:{}};
 const S=computeStats(p),abilities=[];
 for(const [key,I] of Object.entries(SLOT_INFO[p.cls]||{})){
  const lines=[];for(const [label,fn,type,suffix] of I.lines){try{const v=fn(S,p);if(Number.isFinite(v))lines.push({label,type,suffix:suffix||'',value:v,multiplier:type==='P'?S.physMul:type==='M'?S.spellMul:1})}catch{}}
  let cooldown=null;try{if(I.cd){const v=I.cd(S)*S.cdMul;if(Number.isFinite(v)&&v>0)cooldown=v}}catch{}
  abilities.push({key,lines,cooldown});
 }return {stats:S,abilities};
}
const catalog={"classes":[{"id":"hunter","talents":[{"id":"tension","max":3,"tree":0,"tier":0,"cap":false,"name":"Taut String"},{"id":"quick","max":3,"tree":0,"tier":0,"cap":false,"name":"Quick Fingers"},{"id":"eye","max":2,"tree":0,"tier":1,"cap":false,"name":"Eagle Eye"},{"id":"fan","max":2,"tree":0,"tier":1,"cap":false,"name":"Fan"},{"id":"weak","max":2,"tree":0,"tier":2,"cap":false,"name":"Weak Spot Hunter"},{"id":"charged","max":1,"tree":0,"tier":3,"cap":true,"name":"Charged Shot"},{"id":"keen","max":3,"tree":1,"tier":0,"cap":false,"name":"Keen Falcon"},{"id":"talons","max":3,"tree":1,"tier":0,"cap":false,"name":"Sharp Talons"},{"id":"longmark","max":2,"tree":1,"tier":1,"cap":false,"name":"Lasting Mark"},{"id":"deepmark","max":2,"tree":1,"tier":1,"cap":false,"name":"Deep Mark"},{"id":"bond","max":2,"tree":1,"tier":2,"cap":false,"name":"Hunter's Bond"},{"id":"command","max":1,"tree":1,"tier":3,"cap":true,"name":"On My Command"},{"id":"venom","max":3,"tree":2,"tier":0,"cap":false,"name":"Stronger Venom"},{"id":"storm","max":3,"tree":2,"tier":0,"cap":false,"name":"Dense Rain"},{"id":"hands","max":2,"tree":2,"tier":1,"cap":false,"name":"Quick Hands"},{"id":"sulfur","max":2,"tree":2,"tier":1,"cap":false,"name":"Sulfur Powder"},{"id":"contagion","max":2,"tree":2,"tier":2,"cap":false,"name":"Contagion"},{"id":"napalm","max":1,"tree":2,"tier":3,"cap":true,"name":"Napalm"}]},{"id":"barbar","talents":[{"id":"bloodlust","max":3,"tree":0,"tier":0,"cap":false,"name":"Bloodlust"},{"id":"fury","max":3,"tree":0,"tier":0,"cap":false,"name":"Long Fury"},{"id":"blades","max":2,"tree":0,"tier":1,"cap":false,"name":"Whirling Blades"},{"id":"thick","max":2,"tree":0,"tier":1,"cap":false,"name":"Thick Skin"},{"id":"leech","max":2,"tree":0,"tier":2,"cap":false,"name":"Leech"},{"id":"unstoppable","max":1,"tree":0,"tier":3,"cap":true,"name":"Unstoppable"},{"id":"heavy","max":3,"tree":1,"tier":0,"cap":false,"name":"Heavy Axe"},{"id":"crusher","max":3,"tree":1,"tier":0,"cap":false,"name":"Bone Crusher"},{"id":"windup","max":2,"tree":1,"tier":1,"cap":false,"name":"Quick Windup"},{"id":"combo","max":2,"tree":1,"tier":1,"cap":false,"name":"Triple Blow"},{"id":"exec","max":2,"tree":1,"tier":2,"cap":false,"name":"Executioner"},{"id":"quake","max":1,"tree":1,"tier":3,"cap":true,"name":"Earthquake"},{"id":"sharp","max":3,"tree":2,"tier":0,"cap":false,"name":"Sharp Axe"},{"id":"agile","max":3,"tree":2,"tier":0,"cap":false,"name":"Agility"},{"id":"boomer","max":2,"tree":2,"tier":1,"cap":false,"name":"Boomerang"},{"id":"bleed","max":2,"tree":2,"tier":1,"cap":false,"name":"Bleeding"},{"id":"cutter","max":2,"tree":2,"tier":2,"cap":false,"name":"Butcher"},{"id":"twinaxe","max":1,"tree":2,"tier":3,"cap":true,"name":"Twin Axes"}]},{"id":"shaman","talents":[{"id":"volt","max":3,"tree":0,"tier":0,"cap":false,"name":"Voltage"},{"id":"arc","max":3,"tree":0,"tier":0,"cap":false,"name":"Arc"},{"id":"quickcast","max":2,"tree":0,"tier":1,"cap":false,"name":"Quick Casting"},{"id":"rift","max":2,"tree":0,"tier":1,"cap":false,"name":"Deeper Rift"},{"id":"overload","max":2,"tree":0,"tier":2,"cap":false,"name":"Overload"},{"id":"stormcall","max":1,"tree":0,"tier":3,"cap":true,"name":"Storm Lord"},{"id":"totemdmg","max":3,"tree":1,"tier":0,"cap":false,"name":"Charged Totems"},{"id":"totemlife","max":3,"tree":1,"tier":0,"cap":false,"name":"Deep Roots"},{"id":"twototem","max":2,"tree":1,"tier":1,"cap":false,"name":"Totem Circle"},{"id":"tremor","max":2,"tree":1,"tier":1,"cap":false,"name":"Tremors"},{"id":"ward","max":2,"tree":1,"tier":2,"cap":false,"name":"Ancestral Ward"},{"id":"ancestors","max":1,"tree":1,"tier":3,"cap":true,"name":"Voice of the Ancestors"},{"id":"fangs","max":3,"tree":2,"tier":0,"cap":false,"name":"Sharp Fangs"},{"id":"swift","max":3,"tree":2,"tier":0,"cap":false,"name":"Steppe Runner"},{"id":"pounce","max":2,"tree":2,"tier":1,"cap":false,"name":"Wolf Leap"},{"id":"frost","max":2,"tree":2,"tier":1,"cap":false,"name":"Frost Endurance"},{"id":"hunger","max":2,"tree":2,"tier":2,"cap":false,"name":"Pack Hunger"},{"id":"alpha","max":1,"tree":2,"tier":3,"cap":true,"name":"Alpha"}]},{"id":"warlock","talents":[{"id":"grip","max":3,"tree":0,"tier":0,"cap":false,"name":"Crushing Grip"},{"id":"siphon","max":3,"tree":0,"tier":0,"cap":false,"name":"Siphon"},{"id":"reach","max":2,"tree":0,"tier":1,"cap":false,"name":"Long Claws"},{"id":"tear","max":2,"tree":0,"tier":1,"cap":false,"name":"Tearing"},{"id":"shadowcd","max":2,"tree":0,"tier":2,"cap":false,"name":"Quick Shadow"},{"id":"devour","max":1,"tree":0,"tier":3,"cap":true,"name":"Dark Palm"},{"id":"kindle","max":3,"tree":1,"tier":0,"cap":false,"name":"Hot Embers"},{"id":"blaze","max":3,"tree":1,"tier":0,"cap":false,"name":"Blaze"},{"id":"wisps","max":2,"tree":1,"tier":1,"cap":false,"name":"Extra Spirit"},{"id":"burn","max":2,"tree":1,"tier":1,"cap":false,"name":"Scorch"},{"id":"pyre","max":2,"tree":1,"tier":2,"cap":false,"name":"Pyre"},{"id":"inferno","max":1,"tree":1,"tier":3,"cap":true,"name":"Inferno"},{"id":"edge","max":3,"tree":2,"tier":0,"cap":false,"name":"Keen Edge"},{"id":"haste","max":3,"tree":2,"tier":0,"cap":false,"name":"Blade Dance"},{"id":"enchant","max":2,"tree":2,"tier":1,"cap":false,"name":"Enchantment"},{"id":"dskin","max":2,"tree":2,"tier":1,"cap":false,"name":"Demon Skin"},{"id":"leechb","max":2,"tree":2,"tier":2,"cap":false,"name":"Bloody Sword"},{"id":"soulblade","max":1,"tree":2,"tier":3,"cap":true,"name":"Soul Blade"}]},{"id":"rogue","talents":[{"id":"toxin","max":3,"tree":0,"tier":0,"cap":false,"name":"Serrated Edge"},{"id":"flask","max":3,"tree":0,"tier":0,"cap":false,"name":"Stronger Mix"},{"id":"virulent","max":2,"tree":0,"tier":1,"cap":false,"name":"Virulence"},{"id":"lingering","max":2,"tree":0,"tier":1,"cap":false,"name":"Lingering Cloud"},{"id":"quickflask","max":2,"tree":0,"tier":2,"cap":false,"name":"Quick Hand"},{"id":"plague","max":1,"tree":0,"tier":3,"cap":true,"name":"Plague"},{"id":"ambush","max":3,"tree":1,"tier":0,"cap":false,"name":"Ambush"},{"id":"shroud","max":3,"tree":1,"tier":0,"cap":false,"name":"Deep Shadow"},{"id":"stepcd","max":2,"tree":1,"tier":1,"cap":false,"name":"Quick Step"},{"id":"evasion","max":2,"tree":1,"tier":1,"cap":false,"name":"Evasion"},{"id":"vanish","max":2,"tree":1,"tier":2,"cap":false,"name":"Vanish"},{"id":"assassinate","max":1,"tree":1,"tier":3,"cap":true,"name":"Assassinate"},{"id":"sharp2","max":3,"tree":2,"tier":0,"cap":false,"name":"Honed Daggers"},{"id":"swiftk","max":3,"tree":2,"tier":0,"cap":false,"name":"Quick Reload"},{"id":"moreknives","max":2,"tree":2,"tier":1,"cap":false,"name":"Full Belt"},{"id":"flurry","max":2,"tree":2,"tier":1,"cap":false,"name":"Dagger Flurry"},{"id":"weakpts","max":2,"tree":2,"tier":2,"cap":false,"name":"Weak Spots"},{"id":"kfan","max":1,"tree":2,"tier":3,"cap":true,"name":"Knife Fan"}]},{"id":"alchemist","talents":[{"id":"potency","max":3,"tree":0,"tier":0,"cap":false,"name":"Potency"},{"id":"brew","max":3,"tree":0,"tier":0,"cap":false,"name":"Quick Brew"},{"id":"satchel","max":2,"tree":0,"tier":1,"cap":false,"name":"Satchel"},{"id":"tonic","max":2,"tree":0,"tier":1,"cap":false,"name":"Tonic"},{"id":"splash","max":2,"tree":0,"tier":2,"cap":false,"name":"Splash"},{"id":"elixir","max":1,"tree":0,"tier":3,"cap":true,"name":"Elixir of Life"},{"id":"arcane","max":3,"tree":1,"tier":0,"cap":false,"name":"Arcane Power"},{"id":"focus","max":3,"tree":1,"tier":0,"cap":false,"name":"Focus"},{"id":"extra","max":2,"tree":1,"tier":1,"cap":false,"name":"Extra Missile"},{"id":"amcd","max":2,"tree":1,"tier":1,"cap":false,"name":"Arcane Flow"},{"id":"shatter","max":2,"tree":1,"tier":2,"cap":false,"name":"Shatter"},{"id":"barrage","max":1,"tree":1,"tier":3,"cap":true,"name":"Arcane Barrage"},{"id":"might","max":3,"tree":2,"tier":0,"cap":false,"name":"Might"},{"id":"wide","max":3,"tree":2,"tier":0,"cap":false,"name":"Wide Aura"},{"id":"staffm","max":2,"tree":2,"tier":1,"cap":false,"name":"Heavy Staff"},{"id":"haste","max":2,"tree":2,"tier":1,"cap":false,"name":"Strong Brew"},{"id":"mixer","max":2,"tree":2,"tier":2,"cap":false,"name":"Mixer"},{"id":"rally","max":1,"tree":2,"tier":3,"cap":true,"name":"Battle Elixir"}]},{"id":"elementalist","talents":[{"id":"ignite","max":3,"tree":0,"tier":0,"cap":false,"name":"Ignite"},{"id":"kindling","max":1,"tree":0,"tier":0,"cap":false,"name":"Kindling"},{"id":"wildfire","max":2,"tree":0,"tier":1,"cap":false,"name":"Wildfire"},{"id":"fcd","max":2,"tree":0,"tier":1,"cap":false,"name":"Hot Hands"},{"id":"pyro","max":2,"tree":0,"tier":2,"cap":false,"name":"Pyromania"},{"id":"meteor","max":1,"tree":0,"tier":3,"cap":true,"name":"Meteor"},{"id":"torrent","max":3,"tree":1,"tier":0,"cap":false,"name":"Torrent"},{"id":"spring","max":3,"tree":1,"tier":0,"cap":false,"name":"Spring"},{"id":"tide","max":2,"tree":1,"tier":1,"cap":false,"name":"Tide"},{"id":"soak","max":2,"tree":1,"tier":1,"cap":false,"name":"Deep Soak"},{"id":"wcd","max":2,"tree":1,"tier":2,"cap":false,"name":"Flow"},{"id":"drench","max":1,"tree":1,"tier":3,"cap":true,"name":"Drench"},{"id":"granite","max":3,"tree":2,"tier":0,"cap":false,"name":"Granite"},{"id":"bulwark","max":3,"tree":2,"tier":0,"cap":false,"name":"Bulwark"},{"id":"quickstone","max":2,"tree":2,"tier":1,"cap":false,"name":"Quick Stone"},{"id":"ecd","max":2,"tree":2,"tier":1,"cap":false,"name":"Bedrock"},{"id":"focusb","max":2,"tree":2,"tier":2,"cap":false,"name":"Focus"},{"id":"avalanche","max":1,"tree":2,"tier":3,"cap":true,"name":"Avalanche"},{"id":"xweave","max":1,"tree":0,"tier":1,"cap":false,"name":"Elemental Weave"},{"id":"xfanned","max":1,"tree":0,"tier":2,"cap":false,"name":"Fanned Flames"}]},{"id":"paladin","talents":[{"id":"pmight","max":3,"tree":0,"tier":0,"cap":false,"name":"Might"},{"id":"zeal","max":3,"tree":0,"tier":0,"cap":false,"name":"Zeal"},{"id":"pquake","max":2,"tree":0,"tier":1,"cap":false,"name":"Tremor"},{"id":"toss","max":2,"tree":0,"tier":1,"cap":false,"name":"Verdict"},{"id":"pshatter","max":2,"tree":0,"tier":2,"cap":false,"name":"Shatter"},{"id":"judgement","max":1,"tree":0,"tier":3,"cap":true,"name":"Judgement"},{"id":"stalwart","max":3,"tree":1,"tier":0,"cap":false,"name":"Stalwart"},{"id":"endure","max":3,"tree":1,"tier":0,"cap":false,"name":"Endurance"},{"id":"plate","max":2,"tree":1,"tier":1,"cap":false,"name":"Heavy Plate"},{"id":"faith","max":2,"tree":1,"tier":1,"cap":false,"name":"Faith"},{"id":"steadfast","max":2,"tree":1,"tier":2,"cap":false,"name":"Steadfast"},{"id":"guard","max":1,"tree":1,"tier":3,"cap":true,"name":"Divine Guard"},{"id":"pjust","max":3,"tree":2,"tier":0,"cap":false,"name":"Righteous"},{"id":"radiance","max":3,"tree":2,"tier":0,"cap":false,"name":"Radiance"},{"id":"mercy","max":2,"tree":2,"tier":1,"cap":false,"name":"Mercy"},{"id":"devotion","max":2,"tree":2,"tier":1,"cap":false,"name":"Devotion"},{"id":"seraph","max":2,"tree":2,"tier":2,"cap":false,"name":"Seraph"},{"id":"ascension","max":1,"tree":2,"tier":3,"cap":true,"name":"Ascension"}]},{"id":"fighter","talents":[{"id":"fasthands","max":3,"tree":0,"tier":0,"cap":false,"name":"Fast Hands"},{"id":"footwork","max":3,"tree":0,"tier":0,"cap":false,"name":"Footwork"},{"id":"dbl12","max":1,"tree":0,"tier":1,"cap":false,"name":"Double One-Two"},{"id":"bodyshots","max":2,"tree":0,"tier":1,"cap":false,"name":"Body Shots"},{"id":"pull","max":1,"tree":0,"tier":2,"cap":false,"name":"Pull Counter"},{"id":"mgun","max":1,"tree":0,"tier":3,"cap":true,"name":"Machine Gun"},{"id":"shin","max":3,"tree":1,"tier":0,"cap":false,"name":"Shin Conditioning"},{"id":"clinch","max":3,"tree":1,"tier":0,"cap":false,"name":"Clinch"},{"id":"ck","max":1,"tree":1,"tier":1,"cap":false,"name":"Cross-Kick"},{"id":"lowkick","max":2,"tree":1,"tier":1,"cap":false,"name":"Low Kicks"},{"id":"otk","max":1,"tree":1,"tier":2,"cap":false,"name":"One-Two-Kick"},{"id":"eight","max":1,"tree":1,"tier":3,"cap":true,"name":"Eight Limbs"},{"id":"timing","max":3,"tree":2,"tier":0,"cap":false,"name":"Timing"},{"id":"ironchin","max":3,"tree":2,"tier":0,"cap":false,"name":"Iron Chin"},{"id":"riposte","max":2,"tree":2,"tier":1,"cap":false,"name":"Riposte"},{"id":"slip","max":2,"tree":2,"tier":1,"cap":false,"name":"Slip"},{"id":"ccross","max":1,"tree":2,"tier":2,"cap":false,"name":"Counter Cross"},{"id":"perfect","max":1,"tree":2,"tier":3,"cap":true,"name":"Perfect Counter"},{"id":"xcombo","max":1,"tree":0,"tier":1,"cap":false,"name":"Combination Puncher"},{"id":"xbob","max":1,"tree":0,"tier":2,"cap":false,"name":"Bob and Weave"},{"id":"xteep","max":1,"tree":1,"tier":1,"cap":false,"name":"Clinch Knee"},{"id":"xthai","max":1,"tree":1,"tier":2,"cap":false,"name":"Thai Clinch"},{"id":"xrope","max":1,"tree":2,"tier":2,"cap":false,"name":"Rope-a-Dope"}]},{"id":"bard","talents":[{"id":"loud","max":3,"tree":0,"tier":0,"cap":false,"name":"Loud Strings"},{"id":"reso","max":3,"tree":0,"tier":0,"cap":false,"name":"Resonance"},{"id":"anthem","max":2,"tree":0,"tier":1,"cap":false,"name":"Battle Anthem"},{"id":"lull","max":2,"tree":0,"tier":1,"cap":false,"name":"Lullaby"},{"id":"chorus","max":1,"tree":0,"tier":2,"cap":false,"name":"Chorus"},{"id":"crescendo","max":1,"tree":0,"tier":3,"cap":true,"name":"Crescendo"},{"id":"piercing","max":3,"tree":1,"tier":0,"cap":false,"name":"Piercing Chord"},{"id":"tempo","max":3,"tree":1,"tier":0,"cap":false,"name":"Tempo"},{"id":"improv","max":1,"tree":1,"tier":1,"cap":false,"name":"Improvisation"},{"id":"fortissimo","max":2,"tree":1,"tier":1,"cap":false,"name":"Fortissimo"},{"id":"echo","max":1,"tree":1,"tier":2,"cap":false,"name":"Echo"},{"id":"maestro","max":1,"tree":1,"tier":3,"cap":true,"name":"Maestro"},{"id":"stage","max":3,"tree":2,"tier":0,"cap":false,"name":"Stage Presence"},{"id":"applause","max":3,"tree":2,"tier":0,"cap":false,"name":"Applause"},{"id":"spot","max":2,"tree":2,"tier":1,"cap":false,"name":"Spotlight"},{"id":"lightfeet","max":2,"tree":2,"tier":1,"cap":false,"name":"Light Feet"},{"id":"ovation","max":1,"tree":2,"tier":2,"cap":false,"name":"Standing Ovation"},{"id":"rockstar","max":1,"tree":2,"tier":3,"cap":true,"name":"Rock Star"},{"id":"xlinger","max":1,"tree":0,"tier":2,"cap":false,"name":"Lingering Chord"},{"id":"xpitch","max":1,"tree":1,"tier":1,"cap":false,"name":"Perfect Pitch"},{"id":"xfinale","max":1,"tree":1,"tier":2,"cap":false,"name":"Grand Finale"},{"id":"xshow","max":1,"tree":2,"tier":2,"cap":false,"name":"Showstopper"}]},{"id":"hexer","talents":[{"id":"malice","max":3,"tree":0,"tier":0,"cap":false,"name":"Malice"},{"id":"linger","max":3,"tree":0,"tier":0,"cap":false,"name":"Lingering Hex"},{"id":"weakness","max":2,"tree":0,"tier":1,"cap":false,"name":"Weakness"},{"id":"plague","max":1,"tree":0,"tier":1,"cap":false,"name":"Quick Hex"},{"id":"siphon","max":1,"tree":0,"tier":2,"cap":false,"name":"Soul Siphon"},{"id":"contagion","max":1,"tree":0,"tier":3,"cap":true,"name":"Contagion"},{"id":"ruin","max":3,"tree":1,"tier":0,"cap":false,"name":"Ruin"},{"id":"quickcast","max":3,"tree":1,"tier":0,"cap":false,"name":"Dark Haste"},{"id":"orbmaster","max":2,"tree":1,"tier":1,"cap":false,"name":"Void Orb"},{"id":"backdraft","max":2,"tree":1,"tier":1,"cap":false,"name":"Backdraft"},{"id":"conflag","max":1,"tree":1,"tier":2,"cap":false,"name":"Fel Fire"},{"id":"havoc","max":1,"tree":1,"tier":3,"cap":true,"name":"Havoc"},{"id":"pact","max":3,"tree":2,"tier":0,"cap":false,"name":"Dark Pact"},{"id":"hunger","max":3,"tree":2,"tier":0,"cap":false,"name":"Hunger"},{"id":"leech","max":2,"tree":2,"tier":1,"cap":false,"name":"Leech"},{"id":"blink","max":2,"tree":2,"tier":1,"cap":false,"name":"Rift Walker"},{"id":"mend","max":1,"tree":2,"tier":2,"cap":false,"name":"Mending Rift"},{"id":"gateway","max":1,"tree":2,"tier":3,"cap":true,"name":"Gateway"},{"id":"xdoom","max":1,"tree":0,"tier":1,"cap":false,"name":"Creeping Doom"},{"id":"xwither","max":1,"tree":0,"tier":2,"cap":false,"name":"Withering Touch"},{"id":"xtheory","max":1,"tree":1,"tier":2,"cap":false,"name":"Chaos Theory"},{"id":"xvoid","max":1,"tree":2,"tier":2,"cap":false,"name":"Void Step"}]},{"id":"druid","talents":[{"id":"thickhide","max":3,"tree":0,"tier":0,"cap":false,"name":"Thick Hide"},{"id":"maul","max":3,"tree":0,"tier":0,"cap":false,"name":"Maul"},{"id":"quake","max":2,"tree":0,"tier":1,"cap":false,"name":"Quake"},{"id":"endure","max":2,"tree":0,"tier":1,"cap":false,"name":"Endurance"},{"id":"regrow","max":1,"tree":0,"tier":2,"cap":false,"name":"Regrowth"},{"id":"titan","max":1,"tree":0,"tier":3,"cap":true,"name":"Ursine Titan"},{"id":"fangs","max":3,"tree":1,"tier":0,"cap":false,"name":"Fangs"},{"id":"pounce","max":3,"tree":1,"tier":0,"cap":false,"name":"Pounce"},{"id":"rend","max":2,"tree":1,"tier":1,"cap":false,"name":"Deep Wounds"},{"id":"pack","max":2,"tree":1,"tier":1,"cap":false,"name":"Pack Runner"},{"id":"frenzy","max":1,"tree":1,"tier":2,"cap":false,"name":"Wild Frenzy"},{"id":"alpha","max":1,"tree":1,"tier":3,"cap":true,"name":"Alpha"},{"id":"channel","max":3,"tree":2,"tier":0,"cap":false,"name":"Wellspring"},{"id":"oak","max":3,"tree":2,"tier":0,"cap":false,"name":"Oaken Staff"},{"id":"talon","max":2,"tree":2,"tier":1,"cap":false,"name":"Talons"},{"id":"grip","max":2,"tree":2,"tier":1,"cap":false,"name":"Iron Grip"},{"id":"renewal","max":1,"tree":2,"tier":2,"cap":false,"name":"Renewal"},{"id":"skylord","max":1,"tree":2,"tier":3,"cap":true,"name":"Sky Lord"},{"id":"xunyield","max":1,"tree":0,"tier":2,"cap":false,"name":"Unyielding"},{"id":"xscent","max":1,"tree":1,"tier":2,"cap":false,"name":"Blood Scent"},{"id":"xthermal","max":1,"tree":2,"tier":2,"cap":false,"name":"Thermals"}]},{"id":"whunter","talents":[{"id":"quarrel","max":3,"tree":0,"tier":0,"cap":false,"name":"Silver Quarrels"},{"id":"reload","max":3,"tree":0,"tier":0,"cap":false,"name":"Quick Reload"},{"id":"range","max":2,"tree":0,"tier":1,"cap":false,"name":"Long Stock"},{"id":"pierce","max":1,"tree":0,"tier":1,"cap":false,"name":"Piercing Bolts"},{"id":"silver","max":1,"tree":0,"tier":2,"cap":false,"name":"Blessed Silver"},{"id":"strafemaster","max":1,"tree":0,"tier":3,"cap":true,"name":"Hail of Bolts"},{"id":"fencer","max":3,"tree":1,"tier":0,"cap":false,"name":"Fencer"},{"id":"riposte","max":3,"tree":1,"tier":0,"cap":false,"name":"Riposte"},{"id":"flurry","max":2,"tree":1,"tier":1,"cap":false,"name":"Flurry"},{"id":"evade","max":2,"tree":1,"tier":1,"cap":false,"name":"Evasion"},{"id":"bleedblade","max":1,"tree":1,"tier":2,"cap":false,"name":"Serrated Blade"},{"id":"executioner","max":1,"tree":1,"tier":3,"cap":true,"name":"Executioner"},{"id":"steeljaw","max":3,"tree":2,"tier":0,"cap":false,"name":"Steel Jaws"},{"id":"tough","max":3,"tree":2,"tier":0,"cap":false,"name":"Hardened"},{"id":"snare","max":2,"tree":2,"tier":1,"cap":false,"name":"Barbed Snare"},{"id":"quicktrap","max":2,"tree":2,"tier":1,"cap":false,"name":"Spare Traps"},{"id":"holywater","max":1,"tree":2,"tier":2,"cap":false,"name":"Holy Water"},{"id":"monsterbane","max":1,"tree":2,"tier":3,"cap":true,"name":"Monsterbane"},{"id":"xsteady","max":1,"tree":0,"tier":1,"cap":false,"name":"Steady Aim"},{"id":"xmomentum","max":1,"tree":0,"tier":2,"cap":false,"name":"Hunter's Momentum"},{"id":"xfleche","max":1,"tree":1,"tier":2,"cap":false,"name":"Flèche"},{"id":"xbait","max":1,"tree":2,"tier":2,"cap":false,"name":"Baited Ground"}]},{"id":"dknight","talents":[{"id":"heavy","max":3,"tree":0,"tier":0,"cap":false,"name":"Heavy Flail"},{"id":"momentum","max":3,"tree":0,"tier":0,"cap":false,"name":"Momentum"},{"id":"crusher","max":2,"tree":0,"tier":1,"cap":false,"name":"Bone Crusher"},{"id":"cleave","max":1,"tree":0,"tier":1,"cap":false,"name":"Wide Arc"},{"id":"vigor","max":1,"tree":0,"tier":2,"cap":false,"name":"Dark Vigor"},{"id":"ruin","max":1,"tree":0,"tier":3,"cap":true,"name":"Ruin"},{"id":"pyre","max":3,"tree":1,"tier":0,"cap":false,"name":"Black Pyre"},{"id":"quick","max":3,"tree":1,"tier":0,"cap":false,"name":"Grim Haste"},{"id":"skulls","max":2,"tree":1,"tier":1,"cap":false,"name":"Bone Lord"},{"id":"twin","max":1,"tree":1,"tier":1,"cap":false,"name":"Twin Skulls"},{"id":"grip","max":1,"tree":1,"tier":2,"cap":false,"name":"Grave Grip"},{"id":"legion","max":1,"tree":1,"tier":3,"cap":true,"name":"Legion"},{"id":"plate","max":3,"tree":2,"tier":0,"cap":false,"name":"Black Plate"},{"id":"rider","max":3,"tree":2,"tier":0,"cap":false,"name":"Rider"},{"id":"trample","max":2,"tree":2,"tier":1,"cap":false,"name":"Trample"},{"id":"barding","max":2,"tree":2,"tier":1,"cap":false,"name":"Barding"},{"id":"unholy","max":1,"tree":2,"tier":2,"cap":false,"name":"Unholy Charge"},{"id":"horseman","max":1,"tree":2,"tier":3,"cap":true,"name":"Horseman"},{"id":"xterror","max":1,"tree":0,"tier":1,"cap":false,"name":"Terror"},{"id":"xwhirl","max":1,"tree":0,"tier":2,"cap":false,"name":"Dread Momentum"},{"id":"xsoulfire","max":1,"tree":1,"tier":1,"cap":false,"name":"Soul Fire"},{"id":"xbone","max":1,"tree":1,"tier":2,"cap":false,"name":"Bone Shield"},{"id":"xhooves","max":1,"tree":2,"tier":2,"cap":false,"name":"Thunderous Hooves"}]},{"id":"tinker","talents":[{"id":"tkcal","max":3,"tree":0,"tier":0,"cap":false,"name":"Caliber"},{"id":"tkquick","max":3,"tree":0,"tier":0,"cap":false,"name":"Quick Hands"},{"id":"tkmag","max":2,"tree":0,"tier":1,"cap":false,"name":"Extended Magazine"},{"id":"tkpierce","max":1,"tree":0,"tier":1,"cap":false,"name":"Hollow Points"},{"id":"tkeye","max":1,"tree":0,"tier":2,"cap":false,"name":"Deadeye"},{"id":"tklast","max":1,"tree":0,"tier":3,"cap":true,"name":"Last Round"},{"id":"tkscav","max":1,"tree":1,"tier":0,"cap":false,"name":"Scavenger"},{"id":"tkeff","max":2,"tree":1,"tier":0,"cap":false,"name":"Efficient Design"},{"id":"tkheavy","max":2,"tree":1,"tier":1,"cap":false,"name":"Heavy Turret"},{"id":"tklong","max":2,"tree":1,"tier":1,"cap":false,"name":"Sturdy Frame"},{"id":"tkdouble","max":1,"tree":1,"tier":2,"cap":false,"name":"Second Blueprint"},{"id":"tkflak","max":1,"tree":1,"tier":3,"cap":true,"name":"Flak Tower"},{"id":"tkboom","max":3,"tree":2,"tier":0,"cap":false,"name":"Bigger Boom"},{"id":"tkplate","max":3,"tree":2,"tier":0,"cap":false,"name":"Riveted Apron"},{"id":"tkradius","max":2,"tree":2,"tier":1,"cap":false,"name":"Shaped Charge"},{"id":"tkwrench","max":1,"tree":2,"tier":1,"cap":false,"name":"Big Wrench"},{"id":"tkrocket","max":1,"tree":2,"tier":2,"cap":false,"name":"Rocket Jump"},{"id":"tkcluster","max":1,"tree":2,"tier":3,"cap":true,"name":"Cluster Mine"},{"id":"xhands","max":1,"tree":0,"tier":1,"cap":false,"name":"Steady Hands"},{"id":"xrhythm","max":1,"tree":0,"tier":2,"cap":false,"name":"Reload Rhythm"},{"id":"xscrap","max":1,"tree":1,"tier":0,"cap":false,"name":"Scrap Armor"},{"id":"xrepair","max":1,"tree":1,"tier":1,"cap":false,"name":"Field Repairs"},{"id":"xsalvage","max":1,"tree":1,"tier":2,"cap":false,"name":"Salvage"},{"id":"xdeploy","max":1,"tree":1,"tier":2,"cap":false,"name":"Rapid Deployment"},{"id":"xblast","max":1,"tree":2,"tier":1,"cap":false,"name":"Blast Shield"},{"id":"xdet","max":1,"tree":2,"tier":2,"cap":false,"name":"Chain Detonation"}]},{"id":"wizard","talents":[{"id":"wzbite","max":3,"tree":0,"tier":0,"cap":false,"name":"Biting Cold"},{"id":"wzquick","max":3,"tree":0,"tier":0,"cap":false,"name":"Quick Frost"},{"id":"wzchill","max":2,"tree":0,"tier":1,"cap":false,"name":"Deep Chill"},{"id":"wzshatter","max":1,"tree":0,"tier":1,"cap":false,"name":"Shatter"},{"id":"wzsplit","max":1,"tree":0,"tier":2,"cap":false,"name":"Splinters"},{"id":"wzbrain","max":1,"tree":0,"tier":3,"cap":true,"name":"Brain Freeze"},{"id":"wzmore","max":3,"tree":1,"tier":0,"cap":false,"name":"More Icicles"},{"id":"wzflurry","max":3,"tree":1,"tier":0,"cap":false,"name":"Sharper Ice"},{"id":"wztide","max":2,"tree":1,"tier":1,"cap":false,"name":"Mana Tide"},{"id":"wzres","max":2,"tree":1,"tier":1,"cap":false,"name":"Deep Reservoir"},{"id":"wzstorm","max":1,"tree":1,"tier":2,"cap":false,"name":"Arctic Focus"},{"id":"wzglacial","max":1,"tree":1,"tier":3,"cap":true,"name":"Glacial Spike"},{"id":"wzhp","max":3,"tree":2,"tier":0,"cap":false,"name":"Frost Skin"},{"id":"wzcold","max":1,"tree":2,"tier":0,"cap":false,"name":"Permafrost"},{"id":"wzwide","max":2,"tree":2,"tier":1,"cap":false,"name":"Wider Winter"},{"id":"wzlong","max":1,"tree":2,"tier":1,"cap":false,"name":"Endless Winter"},{"id":"wzease","max":1,"tree":2,"tier":2,"cap":false,"name":"Quick Incantation"},{"id":"wzsnap","max":1,"tree":2,"tier":3,"cap":true,"name":"Cold Snap"},{"id":"xdeep","max":1,"tree":0,"tier":1,"cap":false,"name":"Deep Freeze"},{"id":"xsnap","max":1,"tree":0,"tier":2,"cap":false,"name":"Icy Momentum"},{"id":"xcharge","max":1,"tree":1,"tier":2,"cap":false,"name":"Arcane Charge"},{"id":"xrime","max":1,"tree":2,"tier":0,"cap":false,"name":"Rime Coat"},{"id":"xsnowfall","max":1,"tree":2,"tier":1,"cap":false,"name":"Snowfall"},{"id":"xgrasp","max":1,"tree":2,"tier":2,"cap":false,"name":"Winter's Grasp"},{"id":"xward","max":1,"tree":2,"tier":2,"cap":false,"name":"Glacial Ward"}]},{"id":"trickster","talents":[{"id":"trsharp","max":3,"tree":0,"tier":0,"cap":false,"name":"Sharp Edges"},{"id":"trquick","max":3,"tree":0,"tier":0,"cap":false,"name":"Quick Hands"},{"id":"trbleed","max":1,"tree":0,"tier":1,"cap":false,"name":"Serrated"},{"id":"trcruel","max":2,"tree":0,"tier":1,"cap":false,"name":"Cruel Fortune"},{"id":"trfour","max":1,"tree":0,"tier":2,"cap":false,"name":"Fourth Cut"},{"id":"trtwin","max":1,"tree":0,"tier":3,"cap":true,"name":"Twin Fang"},{"id":"trmore","max":1,"tree":1,"tier":0,"cap":false,"name":"Hall of Mirrors"},{"id":"trlife","max":3,"tree":1,"tier":0,"cap":false,"name":"Lasting Illusion"},{"id":"trshat","max":3,"tree":1,"tier":1,"cap":false,"name":"Shatter"},{"id":"trmimic","max":2,"tree":1,"tier":1,"cap":false,"name":"Perfect Mimic"},{"id":"trswap","max":1,"tree":1,"tier":2,"cap":false,"name":"Sleight"},{"id":"trmirror","max":1,"tree":1,"tier":3,"cap":true,"name":"Mirror Image"},{"id":"trhp","max":3,"tree":2,"tier":0,"cap":false,"name":"Light Feet"},{"id":"trlong","max":3,"tree":2,"tier":0,"cap":false,"name":"Lucky Streak"},{"id":"trloaded","max":1,"tree":2,"tier":1,"cap":false,"name":"Loaded Dice"},{"id":"trauto","max":1,"tree":2,"tier":1,"cap":false,"name":"Restless Hands"},{"id":"trsix","max":1,"tree":2,"tier":2,"cap":false,"name":"Six Sense"},{"id":"trjack","max":1,"tree":2,"tier":3,"cap":true,"name":"Jackpot"},{"id":"xback","max":1,"tree":0,"tier":1,"cap":false,"name":"Backstab"},{"id":"xcuts","max":1,"tree":0,"tier":2,"cap":false,"name":"Thousand Cuts"},{"id":"xsmoke","max":1,"tree":1,"tier":1,"cap":false,"name":"Smoke and Mirrors"},{"id":"xphantom","max":1,"tree":1,"tier":2,"cap":false,"name":"Phantom Swap"},{"id":"xcoin","max":1,"tree":2,"tier":0,"cap":false,"name":"Coin Flip"},{"id":"xroller","max":1,"tree":2,"tier":1,"cap":false,"name":"High Roller"},{"id":"xsnake","max":1,"tree":2,"tier":2,"cap":false,"name":"Snake Eyes"}]},{"id":"samurai","talents":[{"id":"smhone","max":3,"tree":0,"tier":0,"cap":false,"name":"Honed Edge"},{"id":"smiron","max":3,"tree":0,"tier":0,"cap":false,"name":"Iron Wrist"},{"id":"smkeen","max":2,"tree":0,"tier":1,"cap":false,"name":"Keen Eye"},{"id":"smmind","max":1,"tree":0,"tier":1,"cap":false,"name":"Mind's Eye"},{"id":"smsmith","max":1,"tree":0,"tier":2,"cap":false,"name":"Master Smith"},{"id":"smrazor","max":1,"tree":0,"tier":3,"cap":true,"name":"Razor's Edge"},{"id":"smspirit","max":3,"tree":1,"tier":0,"cap":false,"name":"Fighting Spirit"},{"id":"smfade","max":2,"tree":1,"tier":0,"cap":false,"name":"Fade Step"},{"id":"smreach","max":2,"tree":1,"tier":1,"cap":false,"name":"Long Reach"},{"id":"smhelm","max":1,"tree":1,"tier":1,"cap":false,"name":"Helm Breaker"},{"id":"smflow","max":1,"tree":1,"tier":2,"cap":false,"name":"Flowing Strikes"},{"id":"smiai","max":1,"tree":1,"tier":3,"cap":true,"name":"Iai Master"},{"id":"smhp","max":3,"tree":2,"tier":0,"cap":false,"name":"Iron Body"},{"id":"smfore","max":3,"tree":2,"tier":0,"cap":false,"name":"Foresight"},{"id":"smnerve","max":1,"tree":2,"tier":1,"cap":false,"name":"Steel Nerve"},{"id":"smripo","max":2,"tree":2,"tier":1,"cap":false,"name":"Riposte"},{"id":"smwhet","max":1,"tree":2,"tier":2,"cap":false,"name":"Quick Whetstone"},{"id":"smperfect","max":1,"tree":2,"tier":3,"cap":true,"name":"Perfect Disarm"},{"id":"xkeen","max":1,"tree":0,"tier":1,"cap":false,"name":"Mirror Polish"},{"id":"xclean","max":1,"tree":0,"tier":2,"cap":false,"name":"Clean Cut"},{"id":"xbreath","max":1,"tree":1,"tier":0,"cap":false,"name":"Breath of Wind"},{"id":"xsurge","max":1,"tree":1,"tier":1,"cap":false,"name":"Spirit Surge"},{"id":"xghost","max":1,"tree":1,"tier":2,"cap":false,"name":"Ghost Step"},{"id":"xunshaken","max":1,"tree":2,"tier":1,"cap":false,"name":"Unshaken"},{"id":"xstance","max":1,"tree":2,"tier":2,"cap":false,"name":"Counter Stance"}]},{"id":"necro","talents":[{"id":"nlbones","max":3,"tree":0,"tier":0,"cap":false,"name":"Bone Collector"},{"id":"nlarmy","max":3,"tree":0,"tier":0,"cap":false,"name":"Grave Discipline"},{"id":"nlhorde","max":2,"tree":0,"tier":1,"cap":false,"name":"Rattling Horde"},{"id":"nlarch","max":1,"tree":0,"tier":1,"cap":false,"name":"Bone Archers"},{"id":"nlcall","max":1,"tree":0,"tier":2,"cap":false,"name":"Reaver's Call"},{"id":"nllegion","max":1,"tree":0,"tier":3,"cap":true,"name":"Endless Legion"},{"id":"nfhp","max":3,"tree":1,"tier":0,"cap":false,"name":"Thick Hide"},{"id":"nfdmg","max":3,"tree":1,"tier":0,"cap":false,"name":"Butcher"},{"id":"nfstitch","max":1,"tree":1,"tier":1,"cap":false,"name":"Quick Stitching"},{"id":"nfrot","max":1,"tree":1,"tier":1,"cap":false,"name":"Rot"},{"id":"nfburst","max":1,"tree":1,"tier":2,"cap":false,"name":"Bloated Corpse"},{"id":"nftitan","max":1,"tree":1,"tier":3,"cap":true,"name":"Flesh Titan"},{"id":"ndbone","max":3,"tree":2,"tier":0,"cap":false,"name":"Bone Armor"},{"id":"ndreaver","max":3,"tree":2,"tier":0,"cap":false,"name":"Hungering Blade"},{"id":"nddeath","max":2,"tree":2,"tier":1,"cap":false,"name":"Death Toll"},{"id":"ndsiphon","max":1,"tree":2,"tier":1,"cap":false,"name":"Soul Siphon"},{"id":"ndexpl","max":1,"tree":2,"tier":2,"cap":false,"name":"Corpse Explosion"},{"id":"ndbound","max":1,"tree":2,"tier":3,"cap":true,"name":"Deathbound"},{"id":"xfeast","max":1,"tree":0,"tier":1,"cap":false,"name":"Grave Feast"},{"id":"xcommand","max":1,"tree":0,"tier":2,"cap":false,"name":"Commander"},{"id":"xstitched","max":1,"tree":1,"tier":0,"cap":false,"name":"Stitched Hide"},{"id":"xgorge","max":1,"tree":1,"tier":1,"cap":false,"name":"Gorge"},{"id":"xpatch","max":1,"tree":1,"tier":2,"cap":false,"name":"Patchwork"},{"id":"xdoor","max":1,"tree":2,"tier":1,"cap":false,"name":"Death's Door"},{"id":"xtithe","max":1,"tree":2,"tier":2,"cap":false,"name":"Reaper's Tithe"}]},{"id":"soldier","talents":[{"id":"sdLoad","max":3,"tree":0,"tier":0,"cap":false,"name":"Hot Loads"},{"id":"sdStride","max":3,"tree":0,"tier":0,"cap":false,"name":"Long Stride"},{"id":"sdMag","max":2,"tree":0,"tier":1,"cap":false,"name":"Box Magazine"},{"id":"sdSlide","max":1,"tree":0,"tier":1,"cap":false,"name":"Combat Reload"},{"id":"sdPierce","max":1,"tree":0,"tier":2,"cap":false,"name":"Through and Through"},{"id":"sdSalvo","max":1,"tree":0,"tier":3,"cap":true,"name":"Overdrive"},{"id":"sdFuel","max":3,"tree":1,"tier":0,"cap":false,"name":"Fuel Cell"},{"id":"sdChem","max":3,"tree":1,"tier":0,"cap":false,"name":"Fragmentation"},{"id":"sdGas","max":2,"tree":1,"tier":1,"cap":false,"name":"Toxic Canister"},{"id":"sdFlame","max":1,"tree":1,"tier":1,"cap":false,"name":"Fire Trail"},{"id":"sdFlare","max":1,"tree":1,"tier":2,"cap":false,"name":"Catalyst"},{"id":"sdTwin","max":1,"tree":1,"tier":3,"cap":true,"name":"Wingmates"},{"id":"sdBlast","max":3,"tree":2,"tier":0,"cap":false,"name":"High Explosive"},{"id":"sdRadio","max":3,"tree":2,"tier":0,"cap":false,"name":"Shortwave"},{"id":"sdGrid","max":2,"tree":2,"tier":1,"cap":false,"name":"Wide Sweep"},{"id":"sdQuick","max":1,"tree":2,"tier":1,"cap":false,"name":"Fast Lock"},{"id":"sdEcho","max":1,"tree":2,"tier":2,"cap":false,"name":"Aftershock"},{"id":"sdHeavy","max":1,"tree":2,"tier":3,"cap":true,"name":"500 kg Bomb"},{"id":"xbreach","max":1,"tree":0,"tier":1,"cap":false,"name":"Breach"},{"id":"xhold","max":1,"tree":0,"tier":2,"cap":false,"name":"Hold the Line"},{"id":"xchain","max":1,"tree":1,"tier":1,"cap":false,"name":"Chain Reaction"},{"id":"xcontam","max":1,"tree":1,"tier":2,"cap":false,"name":"Contamination"},{"id":"xclose","max":1,"tree":2,"tier":1,"cap":false,"name":"Danger Close"},{"id":"xuplink","max":1,"tree":2,"tier":2,"cap":false,"name":"Drone Uplink"}]},{"id":"pyro","talents":[{"id":"pyYield","max":3,"tree":0,"tier":0,"cap":false,"name":"High Yield"},{"id":"pyWide","max":3,"tree":0,"tier":0,"cap":false,"name":"Blast Radius"},{"id":"pyFault","max":2,"tree":0,"tier":1,"cap":false,"name":"Fault Line"},{"id":"pyCore","max":1,"tree":0,"tier":1,"cap":false,"name":"Epicenter"},{"id":"pyShrap","max":1,"tree":0,"tier":2,"cap":false,"name":"Firestorm"},{"id":"pyEcho","max":1,"tree":0,"tier":3,"cap":true,"name":"Aftershock"},{"id":"pyLucky","max":3,"tree":1,"tier":0,"cap":false,"name":"Sparks"},{"id":"pyQuick","max":3,"tree":1,"tier":0,"cap":false,"name":"Kindling"},{"id":"pyReset","max":2,"tree":1,"tier":1,"cap":false,"name":"Jackpot"},{"id":"pyBank","max":1,"tree":1,"tier":1,"cap":false,"name":"Fire Keeper"},{"id":"pyRush","max":1,"tree":1,"tier":2,"cap":false,"name":"Flare Up"},{"id":"pyChain","max":1,"tree":1,"tier":3,"cap":true,"name":"Chain Reaction"},{"id":"pyHeat","max":3,"tree":2,"tier":0,"cap":false,"name":"White Heat"},{"id":"pyLong","max":3,"tree":2,"tier":0,"cap":false,"name":"Slow Fuse"},{"id":"pyFocus","max":2,"tree":2,"tier":1,"cap":false,"name":"Stoke"},{"id":"pyHunt","max":1,"tree":2,"tier":1,"cap":false,"name":"Searing Mark"},{"id":"pyFinish","max":1,"tree":2,"tier":2,"cap":false,"name":"Ashes"},{"id":"pyInferno","max":1,"tree":2,"tier":3,"cap":true,"name":"Living Furnace"},{"id":"xseismic","max":1,"tree":0,"tier":1,"cap":false,"name":"Seismic"},{"id":"xbranded","max":1,"tree":0,"tier":2,"cap":false,"name":"Marked for Ash"},{"id":"xflashover","max":1,"tree":1,"tier":1,"cap":false,"name":"Flashover"},{"id":"xfeet","max":1,"tree":1,"tier":2,"cap":false,"name":"Kindled Feet"},{"id":"xpatient","max":1,"tree":2,"tier":1,"cap":false,"name":"Patient Flame"},{"id":"xashen","max":1,"tree":2,"tier":2,"cap":false,"name":"Ashen Ward"}]}],"items":[{"id":"hideHelm","slot":"head"},{"id":"hideChest","slot":"chest"},{"id":"hideWeapon","slot":"weapon"},{"id":"fangHelm","slot":"head"},{"id":"fangChest","slot":"chest"},{"id":"fangWeapon","slot":"weapon"},{"id":"silkHelm","slot":"head"},{"id":"silkChest","slot":"chest"},{"id":"turtleHelm","slot":"head"},{"id":"turtleChest","slot":"chest"},{"id":"turtleWeapon","slot":"weapon"},{"id":"silkWeapon","slot":"weapon"},{"id":"wyrmHelm","slot":"head"},{"id":"wyrmChest","slot":"chest"},{"id":"hellHelm","slot":"head"},{"id":"hellChest","slot":"chest"},{"id":"hellWeapon","slot":"weapon"},{"id":"frogHelm","slot":"head"},{"id":"frogChest","slot":"chest"},{"id":"frogBoots","slot":"feet"},{"id":"frogWeapon","slot":"weapon"},{"id":"apeHelm","slot":"head"},{"id":"apeChest","slot":"chest"},{"id":"apeBoots","slot":"feet"},{"id":"apeWeapon","slot":"weapon"},{"id":"witchHelm","slot":"head"},{"id":"witchChest","slot":"chest"},{"id":"witchBoots","slot":"feet"},{"id":"witchWeapon","slot":"weapon"},{"id":"golemHelm","slot":"head"},{"id":"golemChest","slot":"chest"},{"id":"golemBoots","slot":"feet"},{"id":"golemWeapon","slot":"weapon"},{"id":"dragonHelm","slot":"head"},{"id":"dragonChest","slot":"chest"},{"id":"dragonBoots","slot":"feet"},{"id":"dragonWeapon","slot":"weapon"},{"id":"gargHelm","slot":"head"},{"id":"gargChest","slot":"chest"},{"id":"gargBoots","slot":"feet"},{"id":"gargWeapon","slot":"weapon"},{"id":"vampHelm","slot":"head"},{"id":"vampChest","slot":"chest"},{"id":"vampBoots","slot":"feet"},{"id":"vampWeapon","slot":"weapon"},{"id":"lycHelm","slot":"head"},{"id":"lycChest","slot":"chest"},{"id":"lycBoots","slot":"feet"},{"id":"lycWeapon","slot":"weapon"},{"id":"hideBoots","slot":"feet"},{"id":"fangBoots","slot":"feet"},{"id":"silkBoots","slot":"feet"},{"id":"turtleBoots","slot":"feet"},{"id":"wyrmBoots","slot":"feet"},{"id":"hellBoots","slot":"feet"},{"id":"beeHelm","slot":"head"},{"id":"beeChest","slot":"chest"},{"id":"beeBoots","slot":"feet"},{"id":"beeWeapon","slot":"weapon"},{"id":"wyrmWeapon","slot":"weapon"},{"id":"corsairHelm","slot":"head"},{"id":"corsairChest","slot":"chest"},{"id":"corsairBoots","slot":"feet"},{"id":"corsairWeapon","slot":"weapon"},{"id":"rimeHelm","slot":"head"},{"id":"rimeChest","slot":"chest"},{"id":"rimeBoots","slot":"feet"},{"id":"rimeWeapon","slot":"weapon"},{"id":"titanHelm","slot":"head"},{"id":"titanChest","slot":"chest"},{"id":"titanBoots","slot":"feet"},{"id":"titanWeapon","slot":"weapon"},{"id":"conquerorHelm","slot":"head"},{"id":"zombieTrinket","slot":"trinket"},{"id":"scourgeHelm","slot":"head"},{"id":"scourgeChest","slot":"chest"},{"id":"scourgeBoots","slot":"feet"},{"id":"scourgeWeapon","slot":"weapon"},{"id":"titanTrinket","slot":"trinket"},{"id":"ogreTrinket","slot":"trinket"},{"id":"spiderTrinket","slot":"trinket"},{"id":"frogTrinket","slot":"trinket"},{"id":"turtleTrinket","slot":"trinket"},{"id":"houndTrinket","slot":"trinket"},{"id":"wyrmTrinket","slot":"trinket"},{"id":"apeTrinket","slot":"trinket"},{"id":"gargTrinket","slot":"trinket"},{"id":"wereTrinket","slot":"trinket"},{"id":"witchTrinket","slot":"trinket"},{"id":"vampTrinket","slot":"trinket"},{"id":"golemTrinket","slot":"trinket"},{"id":"beeTrinket","slot":"trinket"},{"id":"pirateTrinket","slot":"trinket"},{"id":"rimeTrinket","slot":"trinket"},{"id":"dragonTrinket","slot":"trinket"},{"id":"scourgeTrinket","slot":"trinket"},{"id":"lgdTrinket","slot":"trinket"},{"id":"zombieHelm","slot":"head"},{"id":"zombieChest","slot":"chest"},{"id":"zombieBoots","slot":"feet"},{"id":"zombieWeapon","slot":"weapon"},{"id":"sknHelm","slot":"head"},{"id":"sknChest","slot":"chest"},{"id":"sknBoots","slot":"feet"},{"id":"sknWeapon","slot":"weapon"},{"id":"sknTrinket","slot":"trinket"},{"id":"apxHelm","slot":"head"},{"id":"apxChest","slot":"chest"},{"id":"apxBoots","slot":"feet"},{"id":"apxWeapon","slot":"weapon"},{"id":"apxTrinket","slot":"trinket"},{"id":"lgdHelm","slot":"head"},{"id":"lgdChest","slot":"chest"},{"id":"lgdBoots","slot":"feet"},{"id":"lgdWeapon","slot":"weapon"}]};
self.onmessage=e=>{try{self.postMessage({id:e.data.id,result:projectStats(safeInput(e.data.body))})}catch(err){self.postMessage({id:e.data.id,error:err.message})}};
