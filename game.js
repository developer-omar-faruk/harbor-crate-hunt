"use strict";
/* ============================================================
   Harbor Crate Hunt — full game
   Inspect mystery crates, outbid rival personalities, reveal,
   collect or sell, repair, upgrade, grow your collection.
   Plain HTML/CSS/JS. Save in localStorage. No dependencies.
   ============================================================ */

/* ---------------- data ---------------- */
const RARITIES = ["common","rare","epic","legendary"];
const RARITY_LABEL = {common:"COMMON",rare:"RARE",epic:"EPIC",legendary:"LEGENDARY"};
const RARITY_VALUE = {common:[50,300],rare:[300,900],epic:[900,2500],legendary:[2500,8000]};

/* 60 items: 5 categories x 12. [name, rarity, icon] */
const ITEM_DEFS = [
  // Nautical
  ["Wooden Ship Wheel","rare","wheel","nautical"],["Brass Compass","rare","compass","nautical"],
  ["Sailor Telescope","epic","telescope","nautical"],["Anchor Charm","common","anchor","nautical"],
  ["Ship Lantern","common","lantern","nautical"],["Captain's Sextant","epic","sextant","nautical"],
  ["Model Sailboat","rare","boat","nautical"],["Harbor Bell","rare","bell","nautical"],
  ["Golden Anchor","legendary","anchor","nautical"],["Pirate Flag","common","flag","nautical"],
  ["Life Ring","common","ring","nautical"],["Admiral's Telescope","legendary","telescope","nautical"],
  // Treasure
  ["Gold Trophy","legendary","trophy","treasure"],["Jeweled Crown","legendary","crown","treasure"],
  ["Ruby Necklace","epic","gem","treasure"],["Emerald Ring","epic","ring","treasure"],
  ["Bag of Gold Coins","epic","coins","treasure"],["Pearl Strand","rare","pearl","treasure"],
  ["Silver Goblet","rare","goblet","treasure"],["Sapphire Brooch","epic","gem","treasure"],
  ["Diamond Tiara","legendary","crown","treasure"],["Bronze Medal","common","medal","treasure"],
  ["Crystal Orb","rare","orb","treasure"],["Treasure Chest Key","rare","key","treasure"],
  // Vintage
  ["Vintage Guitar","epic","guitar","vintage"],["Old Radio","rare","radio","vintage"],
  ["Film Camera","rare","camera","vintage"],["Pocket Watch","epic","watch","vintage"],
  ["Typewriter","rare","typewriter","vintage"],["Gramophone","epic","gramophone","vintage"],
  ["Antique Telephone","rare","phone","vintage"],["Brass Telescope Lamp","common","lantern","vintage"],
  ["Vinyl Record Player","rare","record","vintage"],["Old Movie Projector","epic","projector","vintage"],
  ["Collector Coin Album","common","coins","vintage"],["Golden Pocket Watch","legendary","watch","vintage"],
  // Cargo
  ["Power Drill","common","drill","cargo"],["Tool Chest","rare","toolbox","cargo"],
  ["Boat Engine Part","epic","gear","cargo"],["Cargo Crane Hook","common","hook","cargo"],
  ["Industrial Gear","common","gear","cargo"],["Welding Kit","rare","toolbox","cargo"],
  ["Solar Panel","epic","panel","cargo"],["Generator","epic","generator","cargo"],
  ["Diving Helmet","epic","helmet","cargo"],["Fishing Net Set","common","net","cargo"],
  ["Water Pump","rare","pump","cargo"],["Golden Propeller","legendary","propeller","cargo"],
  // Quirky
  ["Treasure Map","epic","map","quirky"],["Ship in a Bottle","rare","bottle","quirky"],
  ["Message in a Bottle","common","bottle","quirky"],["Lucky Horseshoe","common","horseshoe","quirky"],
  ["Crystal Skull","legendary","skull","quirky"],["Magic Eight Ball","common","orb","quirky"],
  ["Pirate Cutlass","epic","sword","quirky"],["Golden Parrot Statue","legendary","parrot","quirky"],
  ["Old Diving Boots","common","boot","quirky"],["Seagull Plush","common","bird","quirky"],
  ["Mermaid Statue","epic","statue","quirky"],["Kraken Figurine","rare","octopus","quirky"]
];
const ITEMS = ITEM_DEFS.map((d,i)=>({id:i,name:d[0],rarity:d[1],icon:d[2],cat:d[3]}));
const CATEGORIES = {nautical:"Nautical",treasure:"Treasure",vintage:"Vintage",cargo:"Cargo",quirky:"Quirky"};

const ROOMS = [
  {id:"dockside",name:"Dockside",icon:"⚓",type:"Classic Auction",entry:100,unlock:1,
   rivals:3,fakeRate:.10,mult:1,lootScale:.20,steps:[50,100,250],goingMs:2000,inspectSec:25,
   haul:"300 – 900",desc:"Friendly dock, gentle rivals. Learn the ropes."},
  {id:"fishmarket",name:"Fish Market",icon:"≋",type:"Timed Rush",entry:500,unlock:2,
   rivals:4,fakeRate:.16,mult:2.2,lootScale:.30,steps:[100,250,500],goingMs:1400,inspectSec:22,
   haul:"1,200 – 3,500",desc:"Fast countdown. Hesitate and you lose."},
  {id:"cargoyard",name:"Cargo Yard",icon:"▣",type:"Blind Crate",entry:2000,unlock:4,
   rivals:4,fakeRate:.24,mult:4.5,lootScale:.41,steps:[250,500,1000],goingMs:1800,inspectSec:20,blind:true,
   haul:"4,000 – 12,000",desc:"Fewer clues, sharper rivals, richer crates."},
  {id:"vault",name:"Captain's Vault",icon:"♛",type:"High Roller",entry:10000,unlock:7,
   rivals:5,fakeRate:.32,mult:10,lootScale:.58,steps:[500,1000,2500],goingMs:2000,inspectSec:20,
   haul:"20,000 – 60,000",desc:"The Rook himself bids here. Legends only."}
];

/* portrait index into the 3x2 character sheet */
const RIVALS = [
  {id:"mia", name:"MIA", title:"Your Rival", portrait:0, color:"#2196f3",
   capFactor:.78, pace:1.5, bluff:0, specialist:null, sniper:false,
   taunt:"Too slow, Captain!"},
  {id:"rex", name:"CAPTAIN REX", title:"Harbor Shark", portrait:1, color:"#e83a3a",
   capFactor:.85, pace:.9, bluff:.35, specialist:null, sniper:false,
   taunt:"That crate is MINE!"},
  {id:"tom", name:"OLD TOM", title:"Old Salt", portrait:2, color:"#07806f",
   capFactor:.62, pace:.55, bluff:0, specialist:null, sniper:false,
   taunt:"Not a coin more…"},
  {id:"zara", name:"ZARA", title:"Sharp Eye", portrait:3, color:"#8b3dff",
   capFactor:.8, pace:.85, bluff:0, specialist:["treasure","quirky"], sniper:false,
   taunt:"I know treasure when I smell it."},
  {id:"rook", name:"CAPTAIN ROOK", title:"Harbor Veteran", portrait:4, color:"#f06a00",
   capFactor:1.02, pace:.7, bluff:.15, specialist:null, sniper:true,
   taunt:"I always bid last."}
];

const UPGRADES = [
  {id:"flash",icon:"☀",name:"Better Flashlight",max:3,prices:[800,2000,5000],
   desc:"Bigger, clearer light while inspecting. Level 3 glows through anything."},
  {id:"clue",icon:"◎",name:"Extra Clue",max:1,prices:[1200],
   desc:"Reveal a 4th clue on every crate before you bid."},
  {id:"radar",icon:"≋",name:"Rival Radar",max:1,prices:[2500],
   desc:"See roughly how high each rival is willing to go."},
  {id:"appraisal",icon:"◉",name:"Appraisal Eye",max:1,prices:[3000],
   desc:"Spot fakes: fake items feel suspicious during inspection."}
];

const BADGES = [
  {id:"first-win",icon:"♛",name:"First Win",desc:"Win your first crate"},
  {id:"big-profit",icon:"★",name:"Big Profit",desc:"Earn 5,000+ profit in one crate"},
  {id:"collector-10",icon:"▣",name:"Collector",desc:"Own 10 different items"},
  {id:"collector-30",icon:"♛",name:"Master Collector",desc:"Own 30 different items"},
  {id:"set-complete",icon:"★",name:"Set Master",desc:"Complete a category set"},
  {id:"repair-pro",icon:"⚒",name:"Repair Pro",desc:"Repair 5 items"},
  {id:"streak-3",icon:"★",name:"On Fire",desc:"Win 3 crates in a row"},
  {id:"vault",icon:"⚷",name:"Vault Raider",desc:"Win a Captain's Vault crate"},
  {id:"level-5",icon:"✪",name:"Seasoned Captain",desc:"Reach level 5"},
  {id:"legendary",icon:"◆",name:"Legend Hunter",desc:"Collect a Legendary item"}
];

const EMOJI_AVATARS = ["🦜","⚓","🦀","🐙","🦈","🐚","🧭","🗺️","◆","♛","🏴‍☠️","🐳"];
const CRATE_HINTS = [
  ["Heavy seal, fresh paint","Something solid inside — or just well packed."],
  ["Rattles when nudged","Loose items. Could be treasure, could be junk."],
  ["Smells of cedar and salt","Old cargo. Old cargo hides old gold."],
  ["Gold wax stamp","A merchant paid extra to seal this one."],
  ["Scuffed corners, dock dust","Travelled far. Far-travelled crates surprise."],
  ["Faint ticking sound","A clock? A watch? Or a very patient crab."],
  ["Glitter in the wood grain","Something shiny leaked a little sparkle."],
  ["Extra rope, double knots","Whoever packed it did not want it opened."],
  ["Waterline stain at the base","It took a swim once. Contents may be damaged."],
  ["Feather stuck in the lid","Light contents — or a seagull's opinion."]
];
const CLUE_POOL = {
  heavy:["Heavy for its size","Dense, solid contents","⚖ WEIGHT"],
  light:["Surprisingly light","Hollow or lightweight contents","⚖ WEIGHT"],
  metal:["Metallic clink inside","Metal objects shifting","♪ SOUND"],
  shine:["Something glints in the dark","A polished or jeweled surface","✦ SHINE"],
  hollow:["Hollow knock","Empty space — or a fake's trick","♪ SOUND"],
  rich:["Rich cedar-and-gold smell","Expensive packing","❀ SMELL"],
  junk:["Dusty, musty smell","Probably old junk","❀ SMELL"],
  tick:["Faint ticking","Clockwork inside","♪ SOUND"]
};

/* ---------------- utils ---------------- */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const fmt = n => Math.round(n).toLocaleString("en-US");
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
let RNG = Math.random;
const rnd = (a,b)=>a+RNG()*(b-a);
const rndi = (a,b)=>Math.floor(rnd(a,b+1));
const pick = arr=>arr[Math.floor(RNG()*arr.length)];
function shuffle(arr){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(RNG()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const todayStr = ()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();};

/* ---------------- state ---------------- */
const SAVE_KEY = "harbor-crate-hunt-v2";
function defaultState(){
  return {
    v:2, coins:5000, level:1, xp:0,
    profile:{name:"Captain", avatarType:"char", avatar:5},
    collection:[],           // {uid,itemId,condition,value,fake}
    upgrades:{flash:0,clue:0,radar:0,appraisal:0},
    stats:{rounds:0,wins:0,losses:0,totalProfit:0,bestProfit:0,repairs:0,winStreak:0,bestStreak:0},
    badges:[], setsClaimed:[],
    daily:{date:"",claimed:false,questWins:0,questClaimed:false,streak:0,lastClaimDate:""},
    specialOrder:null, muted:false, tutorialDone:false, rescueUsedDate:""
  };
}
let S = defaultState();
function save(){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }catch(e){} }
function load(){
  try{
    const raw = localStorage.getItem(SAVE_KEY);
    if(raw){ const parsed = JSON.parse(raw); S = Object.assign(defaultState(), parsed);
      S.profile = Object.assign(defaultState().profile, parsed.profile||{});
      S.upgrades = Object.assign(defaultState().upgrades, parsed.upgrades||{});
      S.stats = Object.assign(defaultState().stats, parsed.stats||{});
      S.daily = Object.assign(defaultState().daily, parsed.daily||{});
    }
  }catch(e){}
  rollDaily();
}
function xpForLevel(l){ return 400 + (l-1)*350; }
function addXp(amount){
  S.xp += amount; let leveled=false;
  while(S.xp >= xpForLevel(S.level)){ S.xp -= xpForLevel(S.level); S.level++; leveled=true; }
  if(S.level>=5) earnBadge("level-5");
  return leveled;
}
function earnBadge(id){
  if(!S.badges.includes(id)){ S.badges.push(id);
    const b=BADGES.find(x=>x.id===id); if(b) toast("Badge earned: "+b.name+"!"); sfx("badge"); }
}
function rollDaily(){
  const t = todayStr();
  if(S.daily.date !== t){
    const y = new Date(Date.now()-864e5);
    const yStr = y.getFullYear()+"-"+(y.getMonth()+1)+"-"+y.getDate();
    if(S.daily.lastClaimDate !== yStr && S.daily.lastClaimDate !== t) S.daily.streak = 0;
    S.daily.date = t; S.daily.claimed = false; S.daily.questWins = 0; S.daily.questClaimed = false;
    S.specialOrder = makeSpecialOrder();
  }
  if(!S.specialOrder) S.specialOrder = makeSpecialOrder();
}
function makeSpecialOrder(){
  const pool = ITEMS.filter(i=>i.rarity==="rare"||i.rarity==="epic");
  const item = pick(pool);
  return {itemId:item.id, mult:1.8, date:todayStr()};
}
function rescueCheck(){
  if(S.coins < 200 && S.rescueUsedDate !== todayStr()){
    S.rescueUsedDate = todayStr(); S.coins += 1000;
    toast("Harbor rescue! +1,000 coins so the hunt never stops.");
    return true;
  }
  return false;
}

/* ---------------- crate generation (pure-ish, testable) ---------------- */
function genCrate(room){
  const count = rndi(3,5);
  const items = [];
  const used = new Set();
  const rarityRoll = ()=>{
    const r = RNG() - (room.mult-1)*0.022;
    if(r < .045) return "legendary";
    if(r < .20) return "epic";
    if(r < .52) return "rare";
    return "common";
  };
  for(let i=0;i<count;i++){
    let item, guard=0;
    do{
      const want = rarityRoll();
      const pool = ITEMS.filter(x=>x.rarity===want && !used.has(x.id));
      item = pool.length? pick(pool) : pick(ITEMS);
      guard++;
    }while(used.has(item.id) && guard<12);
    used.add(item.id);
    const [lo,hi] = RARITY_VALUE[item.rarity];
    const condition = rndi(35,100);
    const value = Math.max(10, Math.round(rnd(lo,hi) * room.mult * room.lootScale * (0.55 + condition/100*0.6) / 10)*10);
    items.push({itemId:item.id, condition, value, fake:false, decided:null});
  }
  // fake chance: replace one shiny item with a fake copy
  let hasFake = false;
  if(RNG() < room.fakeRate){
    const shiny = items.filter(x=>ITEMS[x.itemId].rarity!=="common");
    if(shiny.length){
      const f = pick(shiny); f.fake = true; f.value = Math.round(rnd(10,60)*room.mult*room.lootScale);
      hasFake = true;
    }
  }
  // occasional junk salvage so a loss is rarely total
  if(RNG() < .3){
    items.push({itemId:pick(ITEMS.filter(x=>x.rarity==="common")).id,
      condition:rndi(20,60), value:Math.round(rnd(30,120)*room.mult*room.lootScale), fake:false, decided:null, junk:true});
  }
  const totalValue = items.reduce((a,x)=>a+x.value,0);
  const clues = makeClues(items, hasFake, room);
  return {items, totalValue, clues, hint:pick(CRATE_HINTS)};
}
function makeClues(items, hasFake, room){
  const clues = [];
  const cats = items.map(x=>ITEMS[x.itemId].cat);
  const best = items.reduce((a,x)=>RARITIES.indexOf(ITEMS[x.itemId].rarity)>RARITIES.indexOf(ITEMS[a.itemId].rarity)?x:a, items[0]);
  if(best && (ITEMS[best.itemId].rarity==="epic"||ITEMS[best.itemId].rarity==="legendary"))
    clues.push(pick([CLUE_POOL.shine, CLUE_POOL.rich]));
  if(hasFake) clues.push(CLUE_POOL.hollow);
  if(cats.includes("cargo")||cats.includes("nautical")) clues.push(pick([CLUE_POOL.heavy,CLUE_POOL.metal]));
  if(cats.includes("vintage")) clues.push(pick([CLUE_POOL.tick,CLUE_POOL.metal]));
  if(items.every(x=>ITEMS[x.itemId].rarity==="common")) clues.push(CLUE_POOL.junk);
  clues.push(pick([CLUE_POOL.heavy,CLUE_POOL.light,CLUE_POOL.metal,CLUE_POOL.shine]));
  const uniq = [];
  for(const c of clues) if(!uniq.find(u=>u[0]===c[0])) uniq.push(c);
  const want = (room.blind?2:3) + (S.upgrades.clue?1:0);
  for(const c of shuffle(Object.values(CLUE_POOL))){
    if(uniq.length>=want) break;
    if(!uniq.find(u=>u[0]===c[0])) uniq.push(c);
  }
  return shuffle(uniq).slice(0, Math.min(want,4));
}
function rivalMaxBid(rival, crate, room){
  const cats = crate.items.map(x=>ITEMS[x.itemId].cat);
  let factor = rival.capFactor * (0.78 + room.mult*0.02);
  if(rival.specialist && cats.some(c=>rival.specialist.includes(c))) factor *= 1.55;
  if(rival.specialist && !cats.some(c=>rival.specialist.includes(c))) factor *= 0.72;
  const error = rnd(0.82,1.18);
  return Math.max(room.steps[0]*2, Math.round(crate.totalValue * factor * error / 10)*10);
}
function repairQuote(inst){
  const missing = 100 - inst.condition;
  const cost = Math.max(20, Math.round(inst.value * 0.13 * (missing/60)));
  const gainPct = 0.30 + (missing/100)*0.35;      // +30%..+65% at perfect
  return {cost, perfectValue: Math.round(inst.value*(1+gainPct))};
}
function applyRepair(inst, quality){ // quality 0..1 from timing game
  const q = repairQuote(inst);
  const valueGain = Math.round((q.perfectValue - inst.value) * quality);
  inst.value += valueGain;
  inst.condition = clamp(Math.round(inst.condition + (100-inst.condition)*quality), 0, 100);
  return {cost:q.cost, valueGain, newValue:inst.value, condition:inst.condition};
}

/* ---------------- item icon art (inline SVG) ---------------- */
const ICON_PATHS = {
  anchor:'<circle cx="50" cy="18" r="8"/><path d="M50 26v52M28 44h44M18 62c4 14 16 22 32 22s28-8 32-22M18 62l-4-12M18 62l12-3M82 62l4-12M82 62l-12-3"/>',
  compass:'<circle cx="50" cy="50" r="38"/><path d="M50 22l8 28-8 28-8-28z"/><circle cx="50" cy="50" r="5" fill="currentColor"/>',
  trophy:'<path d="M32 16h36v14c0 14-8 24-18 24S32 44 32 30zM32 22H18c0 14 6 20 16 22M68 22h14c0 14-6 20-16 22M50 54v12M36 84h28M42 66h16l3 18H39z"/>',
  crown:'<path d="M14 72l-4-38 24 16L50 22l16 28 24-16-4 38zM14 84h72"/>',
  gem:'<path d="M28 22h44l14 20L50 86 14 42zM14 42h72M28 22l22 20 22-20M50 42v44"/>',
  guitar:'<circle cx="38" cy="66" r="22"/><circle cx="38" cy="66" r="8"/><path d="M52 52L84 18M76 14l12 12-8 8-12-12z"/>',
  radio:'<rect x="14" y="38" width="72" height="44" rx="8"/><circle cx="36" cy="60" r="11"/><path d="M58 50h20M58 62h20M24 38L78 12"/>',
  camera:'<rect x="12" y="32" width="76" height="50" rx="9"/><circle cx="50" cy="57" r="16"/><path d="M34 32l7-12h18l7 12"/>',
  wheel:'<circle cx="50" cy="50" r="26"/><circle cx="50" cy="50" r="7"/><path d="M50 10v14M50 76v14M10 50h14M76 50h14M22 22l10 10M68 68l10 10M78 22L68 32M32 68L22 78"/>',
  telescope:'<path d="M18 66L66 26l10 12L30 76zM62 30l14-12 10 12-14 12M38 62l-8 24M48 56l10 24"/>',
  map:'<path d="M14 24l24-8 24 8 24-8v58l-24 8-24-8-24 8zM38 16v58M62 24v58"/><path d="M44 44l12 12M56 44L44 56"/>',
  bottle:'<path d="M42 12h16v16c8 6 12 12 12 22v30a8 8 0 0 1-8 8H38a8 8 0 0 1-8-8V50c0-10 4-16 12-22z"/><path d="M30 62c8-6 12 4 20-2s12 4 20-2"/>',
  key:'<circle cx="34" cy="34" r="18"/><path d="M47 47l36 36M70 70l12-12M60 60l9-9"/>',
  coins:'<circle cx="38" cy="62" r="24"/><circle cx="64" cy="38" r="24"/><path d="M64 26v24M56 32h13a6 6 0 0 1 0 12H58"/>',
  sword:'<path d="M24 76L72 20l12-8-4 16L34 82zM22 66l14 14M16 84l8-8"/>',
  lantern:'<path d="M38 14h24M50 14v10M34 30h32l6 44H28zM28 74h44M42 88h16"/><circle cx="50" cy="52" r="11"/>',
  boat:'<path d="M50 12v48M50 16l26 34H50M50 26L30 50h20M14 66h72l-10 18H26z"/>',
  bell:'<path d="M50 14a8 8 0 0 1 8 8c12 6 16 16 16 30l4 14H22l4-14c0-14 4-24 16-30a8 8 0 0 1 8-8zM40 80a10 10 0 0 0 20 0"/>',
  flag:'<path d="M24 90V12M24 16c14-8 24 6 38 0 8-3 14-2 18 2v26c-14 8-24-6-38 0-8 3-14 2-18-2"/>',
  ring:'<circle cx="50" cy="62" r="26"/><path d="M36 40l14-24 14 24-14 10z"/>',
  pearl:'<circle cx="50" cy="58" r="24"/><path d="M22 30c8 10 16 14 28 14s20-4 28-14M34 48a10 10 0 0 1 8-8"/>',
  goblet:'<path d="M28 14h44v16c0 16-10 26-22 26S28 46 28 30zM50 56v18M34 86h32M42 74h16l2 12H40z"/>',
  medal:'<circle cx="50" cy="62" r="24"/><path d="M36 44L24 12h18l8 18 8-18h18L64 44"/><path d="M50 48l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z"/>',
  orb:'<circle cx="50" cy="46" r="32"/><path d="M30 80h40M38 88h24M36 34a16 16 0 0 1 12-10"/>',
  watch:'<circle cx="50" cy="56" r="30"/><path d="M50 40v16l12 8M42 12h16M50 12v14"/>',
  typewriter:'<rect x="28" y="10" width="44" height="34"/><rect x="12" y="48" width="76" height="34" rx="8"/><path d="M24 62h52M30 74h40"/>',
  gramophone:'<path d="M24 18c20 0 34 10 34 26L34 58c-8-12-12-26-10-40zM34 58v18M18 88h52M26 76h36l4 12H22z"/>',
  phone:'<path d="M28 18h44v18H28zM22 84V44c0-5 4-8 8-8h40c4 0 8 3 8 8v40M36 58h4M48 58h4M60 58h4M36 70h4M48 70h4M60 70h4"/>',
  record:'<circle cx="44" cy="54" r="34"/><circle cx="44" cy="54" r="10"/><path d="M74 16l10 34"/>',
  projector:'<rect x="14" y="34" width="52" height="38" rx="7"/><circle cx="28" cy="24" r="12"/><circle cx="58" cy="24" r="12"/><path d="M66 44l22-8v34l-22-8"/>',
  drill:'<path d="M14 34h44l8 10-8 10H34v28H18V54H14zM66 44h22M78 38l10 6-10 6"/>',
  toolbox:'<rect x="12" y="38" width="76" height="44" rx="8"/><path d="M34 38v-8a8 8 0 0 1 8-8h16a8 8 0 0 1 8 8v8M12 56h76M42 52h16v12H42z"/>',
  gear:'<circle cx="50" cy="50" r="17"/><path d="M50 12v14M50 74v14M12 50h14M74 50h14M23 23l10 10M67 67l10 10M77 23L67 33M33 67L23 77"/>',
  hook:'<path d="M50 12v34c0 18-8 26-20 26-10 0-16-7-16-16 0-8 6-13 13-13M50 12l14 10M50 12L36 22"/>',
  panel:'<rect x="14" y="20" width="72" height="48"/><path d="M38 20v48M62 20v48M14 44h72M50 68v14M32 88h36"/>',
  generator:'<rect x="14" y="28" width="72" height="52" rx="9"/><path d="M54 38L38 58h14l-6 16 20-24H52z"/>',
  helmet:'<circle cx="50" cy="48" r="34"/><circle cx="50" cy="48" r="18"/><path d="M24 78h52M34 84h32"/>',
  net:'<path d="M16 20h68M22 20l8 58M42 20l3 58M62 20l-3 58M82 20l-8 58M18 42h68M22 62h60"/>',
  pump:'<rect x="24" y="36" width="44" height="44" rx="8"/><path d="M68 46h18v24M38 36V20h18M30 88h36"/>',
  propeller:'<circle cx="50" cy="50" r="9"/><path d="M50 41c-4-18 2-28 14-30 4 12-2 24-14 30M59 50c18-4 28 2 30 14-12 4-24-2-30-14M50 59c4 18-2 28-14 30-4-12 2-24 14-30M41 50c-18 4-28-2-30-14 12-4 24 2 30 14"/>',
  horseshoe:'<path d="M28 14v34a22 22 0 0 0 44 0V14M28 14h14v20M72 14H58v20"/>',
  skull:'<path d="M24 44a26 26 0 0 1 52 0c0 12-6 18-12 22v14H36V66c-6-4-12-10-12-22z"/><circle cx="39" cy="48" r="6" fill="currentColor"/><circle cx="61" cy="48" r="6" fill="currentColor"/><path d="M44 80v-8M56 80v-8"/>',
  parrot:'<path d="M38 84c-8-22 0-48 20-56 12-5 24 2 26 14-8 0-12 4-13 10 8 14 2 30-12 36z"/><circle cx="66" cy="34" r="3.5" fill="currentColor"/><path d="M38 84l-8 8M52 88l2 6"/>',
  boot:'<path d="M32 12h26v40l26 14v16H32zM32 82h52"/>',
  bird:'<path d="M20 62c14 4 30-2 38-16l20-14-8 20c6 16-4 32-22 34-12 2-24-8-28-24z"/><circle cx="66" cy="38" r="3.5" fill="currentColor"/><path d="M42 86l-4 8M56 86l2 8"/>',
  statue:'<path d="M50 12a12 12 0 1 1 0 24 12 12 0 0 1 0-24zM34 88c0-22 6-40 16-40s16 18 16 40M24 88h52"/>',
  octopus:'<path d="M24 52a26 26 0 0 1 52 0v8c-6 0-8 6-8 12M24 60c6 0 8 6 8 12M42 62c0 8-2 14-8 18M58 62c0 8 2 14 8 18"/><circle cx="40" cy="48" r="3.5" fill="currentColor"/><circle cx="60" cy="48" r="3.5" fill="currentColor"/>',
  sextant:'<path d="M24 20h52L50 84zM24 20a44 44 0 0 0 52 0M50 34v30M38 20l12 22 12-22"/>'
};
const ICON_COLORS = {common:"#7a8b9c",rare:"#1d7fd6",epic:"#9333ea",legendary:"#e08a00"};
function itemIcon(item, size){
  const p = ICON_PATHS[item.icon] || ICON_PATHS.anchor;
  return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 100 100" fill="none" stroke="'+
    ICON_COLORS[item.rarity]+'" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" '+
    'style="filter:drop-shadow(0 4px 3px rgba(0,0,0,.28))">'+p+'</svg>';
}
/* painted item sheet (4x3): trophy guitar radio crown / compass wheel telescope map / gem anchor lantern chest */
const ITEM_ART = {trophy:0,guitar:1,radio:2,crown:3,compass:4,wheel:5,telescope:6,map:7,gem:8,anchor:9,
  lantern:10,coins:11,sextant:4,boat:7,bell:10,flag:7,ring:8,pearl:8,goblet:0,medal:0,orb:8,key:11,
  camera:2,watch:4,typewriter:2,gramophone:2,phone:2,record:2,projector:2,drill:9,toolbox:11,gear:5,
  hook:9,panel:6,generator:10,helmet:10,net:7,pump:10,propeller:5,horseshoe:9,skull:8,parrot:8,
  boot:9,bird:8,statue:0,octopus:8,bottle:7,sword:9};
function itemArtPos(idx){ // zoomed crop: item fills the frame, navy margins trimmed
  const col=idx%4, row=Math.floor(idx/4);
  return ((0.175+1.35*col)/4.4*100)+"% "+((0.175+1.35*row)/3.05*100)+"%";
}
function itemArt(item){
  const assets = (typeof window!=="undefined" && window.ASSETS) || {};
  const idx = ITEM_ART[item.icon];
  if(assets.items && idx!==undefined){
    const hue = ((item.id*37)%5-2)*7;
    return '<div class="item-art" style="background-image:url('+assets.items+');background-size:540% 405%;background-position:'+
      itemArtPos(idx)+';filter:hue-rotate('+hue+'deg) drop-shadow(0 10px 12px rgba(0,0,0,.45))"></div>';
  }
  return '<div class="item-art" style="display:flex;align-items:center;justify-content:center">'+itemIcon(item,110)+'</div>';
}
function starsHtml(n,total){
  let h=""; for(let i=0;i<(total||5);i++) h += i<n ? "★" : '<span class="off">★</span>';
  return h;
}
function crateArt(seed, open){
  const hue = [0,-8,10,-16][seed%4];
  const lid = open
    ? '<g transform="rotate(-24 60 66)"><rect x="46" y="34" width="208" height="36" rx="7" fill="#a9743a" stroke="#5d3c17" stroke-width="6"/></g>'
      +'<ellipse cx="150" cy="84" rx="96" ry="24" fill="#3a2408"/><ellipse cx="150" cy="80" rx="80" ry="18" fill="#ffd94d" opacity=".9"/>'
    : '<rect x="42" y="52" width="216" height="42" rx="8" fill="#b07a3f" stroke="#5d3c17" stroke-width="6"/>'
      +'<rect x="42" y="52" width="216" height="13" fill="#c98d4b"/>';
  return '<svg class="crate-art" viewBox="0 0 300 240" style="filter:hue-rotate('+hue+'deg) drop-shadow(0 18px 22px rgba(0,0,0,.5))">'
    + lid
    + '<rect x="52" y="90" width="196" height="122" rx="8" fill="#9c6a34" stroke="#5d3c17" stroke-width="6"/>'
    + '<path d="M52 122h196M52 154h196M52 186h196" stroke="#7d5224" stroke-width="6"/>'
    + '<path d="M52 90l196 122M248 90L52 212" stroke="#8a5a2b" stroke-width="13" opacity=".85"/>'
    + '<rect x="52" y="90" width="196" height="122" rx="8" fill="none" stroke="#5d3c17" stroke-width="6"/>'
    + '<rect x="134" y="86" width="32" height="42" rx="6" fill="#c9d4e0" stroke="#5a6b7d" stroke-width="5"/>'
    + '<circle cx="150" cy="104" r="7" fill="#33475e"/><rect x="146" y="104" width="8" height="14" fill="#33475e"/>'
    + '<text x="150" y="168" text-anchor="middle" font-family="Trebuchet MS" font-size="17" font-weight="900" fill="#5d3c17" opacity=".75">HARBOR CRATE CO.</text>'
    + '</svg>';
}

/* ---------------- sound (synthesized SFX, no music file) ---------------- */
let audioCtx = null;
function sfx(kind){
  if(S.muted || typeof window==="undefined") return;
  try{
    audioCtx = audioCtx || new (window.AudioContext||window.webkitAudioContext)();
    const t = audioCtx.currentTime;
    const tone = (freq, dur, type, vol, when, slideTo)=>{
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type||"sine"; o.frequency.setValueAtTime(freq, t+(when||0));
      if(slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t+(when||0)+dur);
      g.gain.setValueAtTime(vol||.12, t+(when||0));
      g.gain.exponentialRampToValueAtTime(.0001, t+(when||0)+dur);
      o.connect(g).connect(audioCtx.destination); o.start(t+(when||0)); o.stop(t+(when||0)+dur+.02);
    };
    if(kind==="click") tone(660,.07,"triangle",.08);
    else if(kind==="bid") { tone(880,.09,"triangle",.12); tone(1320,.12,"triangle",.1,.06); }
    else if(kind==="rival") tone(440,.1,"square",.05,0,380);
    else if(kind==="gavel") { tone(180,.16,"square",.16,0,90); tone(1200,.05,"triangle",.06); }
    else if(kind==="sold") { tone(180,.2,"square",.18,0,80); tone(784,.22,"triangle",.12,.12); tone(1046,.3,"triangle",.12,.24); }
    else if(kind==="coin") { tone(1568,.1,"sine",.1); tone(2093,.18,"sine",.1,.07); }
    else if(kind==="reveal") { tone(1046,.16,"sine",.1); tone(1318,.16,"sine",.1,.1); tone(1568,.26,"sine",.11,.2); }
    else if(kind==="fake") tone(300,.3,"sawtooth",.07,0,140);
    else if(kind==="clue") tone(1175,.14,"sine",.09,0,1568);
    else if(kind==="badge") { tone(784,.15,"triangle",.11); tone(988,.15,"triangle",.11,.12); tone(1318,.3,"triangle",.11,.24); }
    else if(kind==="repair") { tone(520,.08,"square",.07); tone(700,.08,"square",.07,.09); tone(940,.14,"square",.07,.18); }
    else if(kind==="lose") tone(392,.35,"triangle",.1,0,262);
  }catch(e){}
}

/* ---------------- UI helpers ---------------- */
let toastTimer = null;
function toast(msg){
  const el = $("#toast"); if(!el) return;
  el.textContent = msg; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(()=>el.classList.remove("show"), 3200);
}
function coinFly(text, x, y){
  const stage = $("#stage"); if(!stage) return;
  const el = document.createElement("div"); el.className="coin-fly"; el.textContent=text;
  el.style.left=(x||640)+"px"; el.style.top=(y||300)+"px";
  stage.appendChild(el); setTimeout(()=>el.remove(),1150);
}
function sparkles(x,y,n){
  const stage=$("#stage"); if(!stage) return;
  for(let i=0;i<(n||14);i++){
    const el=document.createElement("div"); el.className="sparkle"; el.textContent="✦";
    el.style.left=x+"px"; el.style.top=y+"px";
    el.style.setProperty("--dx",(rnd(-190,190))+"px");
    el.style.setProperty("--dy",(rnd(-170,60))+"px");
    stage.appendChild(el); setTimeout(()=>el.remove(),1050);
  }
}
const BG_FOR = {home:"harbor",profile:"harbor",rooms:"betting",choose:"betting",
  inspect:"warehouse",betting:"betting",reveal:"betting",results:"harbor",
  collection:"collection",shop:"workshop",repair:"workshop",howto:"harbor"};
const BG_FALLBACK = {
  harbor:"linear-gradient(180deg,#123a7d 0%,#7a3b69 34%,#e8763a 52%,#0d4f8f 54%,#06264f 100%)",
  warehouse:"linear-gradient(180deg,#1a1208,#3a2812 55%,#140d05)",
  workshop:"linear-gradient(180deg,#2b1a0c,#54371a 55%,#1d1106)"};
let currentScreen = "home";
function showScreen(name){
  const prev = $("#screen-"+currentScreen), next = $("#screen-"+name);
  if(prev && prev!==next){ prev.classList.add("leaving"); prev.classList.remove("active");
    setTimeout(()=>prev.classList.remove("leaving"),360); }
  if(next) next.classList.add("active");
  currentScreen = name;
  const bgKey = BG_FOR[name]||"harbor";
  const layer = $("#bgLayer");
  const assets = (typeof window!=="undefined" && window.ASSETS) || {};
  if(assets[bgKey]) layer.style.backgroundImage = "url("+assets[bgKey]+")";
  else layer.style.backgroundImage = BG_FALLBACK[bgKey];
  layer.classList.toggle("dim", ["rooms","choose","profile","howto","results"].includes(name));
  const stage = $("#stage"); if(stage) stage.dataset.screen = name;
  renderTop();
}
function avatarStyle(el, profile){
  const assets = (typeof window!=="undefined" && window.ASSETS) || {};
  if(profile.avatarType==="emoji"){
    el.style.backgroundImage="none"; el.textContent = profile.avatar;
  }else if(assets.characters){
    const idx = clamp(profile.avatar,0,5);
    el.textContent = "";
    el.style.backgroundImage = "url("+assets.characters+")";
    el.style.backgroundSize = "300% 200%";
    el.style.backgroundPosition = ((idx%3)*50)+"% "+(Math.floor(idx/3)*100)+"%";
  }else{
    el.style.backgroundImage="none"; el.textContent = "⚓";
  }
}
function portraitStyle(idx){
  const assets = (typeof window!=="undefined" && window.ASSETS) || {};
  if(!assets.characters) return "";
  return 'background-image:url('+assets.characters+');background-size:300% 200%;background-position:'+
    ((idx%3)*50)+'% '+(Math.floor(idx/3)*100)+'%;';
}
function renderTop(){
  $("#coinBalance").textContent = fmt(S.coins);
  $("#topName").textContent = S.profile.name;
  $("#topLevel").textContent = "LEVEL "+S.level;
  $("#topXpFill").style.width = clamp(S.xp/xpForLevel(S.level)*100,0,100)+"%";
  const xt = $("#topXpText"); if(xt) xt.textContent = fmt(S.xp)+" / "+fmt(xpForLevel(S.level));
  const lb = $("#betLevelBadge"); if(lb) lb.innerHTML = "LEVEL<b>"+S.level+"</b><span>★</span>";
  const yc = $("#yourCoins"); if(yc) yc.textContent = fmt(S.coins);
  avatarStyle($("#topAvatar"), S.profile);
  $("#soundBtn").textContent = S.muted ? "✕" : "♪";
  const badge = $("#collectionBadge");
  const distinct = new Set(S.collection.map(c=>c.itemId)).size;
  badge.textContent = distinct; badge.classList.toggle("hidden", distinct===0);
}

/* ---------------- home / daily / profile ---------------- */

function paintStaticArt(){
  const assets = (typeof window!=="undefined" && window.ASSETS) || {};
  if(!assets.items) return;
  $$(".mc-art").forEach(el=>{
    el.style.backgroundImage = "url("+assets.items+")";
    el.style.backgroundSize = "540% 405%";
    el.style.backgroundPosition = itemArtPos(+el.dataset.art||11);
  });
  const lc = $("#logoCrate");
  if(lc){ lc.style.backgroundImage = "url("+assets.items+")";
    lc.style.backgroundSize = "540% 405%"; lc.style.backgroundPosition = itemArtPos(11); }
}
function renderHome(){
  rollDaily();
  paintStaticArt();
  const strip = $("#dailyStrip");
  const orderItem = ITEMS[S.specialOrder.itemId];
  let html = "";
  if(!S.daily.claimed)
    html += '<span class="daily-chip">★ Daily Crate ready! <button class="btn gold" data-action="claim-daily">CLAIM</button></span>';
  else
    html += '<span class="daily-chip">★ Daily claimed · streak '+S.daily.streak+' ★</span>';
  html += '<span class="daily-chip">◎ Quest: win 2 crates today ('+Math.min(S.daily.questWins,2)+'/2)'+
    (S.daily.questWins>=2 && !S.daily.questClaimed
      ? ' <button class="btn gold" data-action="claim-quest">+800</button>' : '')+'</span>';
  html += '<span class="daily-chip">✎ Order: '+orderItem.name+' pays x'+S.specialOrder.mult+'</span>';
  strip.innerHTML = html;
  renderTop();
}
function claimDaily(){
  rollDaily();
  if(S.daily.claimed){ toast("Daily crate already claimed. Come back tomorrow!"); return; }
  S.daily.claimed = true;
  S.daily.streak = (S.daily.streak||0) + 1;
  S.daily.lastClaimDate = todayStr();
  const reward = 400 + Math.min(S.daily.streak,7)*100 + S.level*25;
  S.coins += reward; addXp(30);
  sfx("coin"); coinFly("+"+fmt(reward), 640, 430); sparkles(640,450,16);
  toast("Daily Crate opened: +"+fmt(reward)+" coins! Streak "+S.daily.streak+" day(s).");
  save(); renderHome();
}
function claimQuest(){
  if(S.daily.questWins<2 || S.daily.questClaimed) return;
  S.daily.questClaimed = true; S.coins += 800; addXp(50);
  sfx("coin"); coinFly("+800",640,430);
  toast("Quest complete: +800 coins!");
  save(); renderHome();
}
function renderProfile(){
  avatarStyle($("#profileAvatar"), S.profile);
  $("#profileNameInput").value = S.profile.name;
  const distinct = new Set(S.collection.map(c=>c.itemId)).size;
  const collValue = S.collection.reduce((a,c)=>a+c.value,0);
  $("#profileStats").innerHTML =
    "Level <b>"+S.level+"</b> · XP <b>"+fmt(S.xp)+" / "+fmt(xpForLevel(S.level))+"</b><br>"+
    "Crates won <b>"+S.stats.wins+"</b> / "+S.stats.rounds+" · Best profit <b>"+fmt(S.stats.bestProfit)+"</b><br>"+
    "Collection <b>"+distinct+" / 60</b> items · worth <b>"+fmt(collValue)+"</b> coins";
  $("#charAvatarRow").innerHTML = [0,1,2,3,4,5].map(i=>
    '<button class="avatar-opt'+(S.profile.avatarType==="char"&&S.profile.avatar===i?" on":"")+
    '" style="'+portraitStyle(i)+'" data-action="pick-char-avatar" data-arg="'+i+'" title="Character '+(i+1)+'">'+
    ((typeof window!=="undefined"&&window.ASSETS&&window.ASSETS.characters)?"":"⚓")+'</button>').join("");
  $("#emojiAvatarRow").innerHTML = EMOJI_AVATARS.map(e=>
    '<button class="avatar-opt'+(S.profile.avatarType==="emoji"&&S.profile.avatar===e?" on":"")+
    '" data-action="pick-emoji-avatar" data-arg="'+e+'">'+e+'</button>').join("");
  $("#badgeRow").innerHTML = BADGES.map(b=>
    '<span class="badge-chip'+(S.badges.includes(b.id)?" earned":"")+'" title="'+b.desc+'">'+b.icon+" "+b.name+'</span>').join("");
  renderTop();
}

/* ---------------- rooms / round setup ---------------- */
let R = null; // active round
function newRound(room){
  return {room, crates:[genCrate(room),genCrate(room),genCrate(room)],
    crate:null, crateSeed:0, entryPaid:room.entry,
    bid:0, leader:null, rivals:[], goingStage:0, goingLeft:0,
    passed:false, over:false, log:[], inspectLeft:room.inspectSec,
    cluesFound:0, soldPrice:0, won:false, decidedCount:0, chain:0};
}

function renderRooms(){
  const assets = (typeof window!=="undefined" && window.ASSETS) || {};
  const ribbonCls = ["teal","orange","purple","purple"];
  const chipCls = ["teal","orange","purple","magenta"];
  const chipIco = ["⚒","◷","▣","◆"];
  const starN = [1,3,4,5];
  $("#roomGrid").innerHTML = ROOMS.map((room,i)=>{
    const locked = S.level < room.unlock;
    const afford = S.coins >= room.entry;
    const art = assets["room"+i] ? ' style="background-image:url('+assets["room"+i]+')"' : "";
    return '<div class="room-card'+(locked?" locked":"")+'">'
      +'<div class="room-ribbon '+ribbonCls[i]+'">'+(i===3?'<span class="crown-top">♛</span>':"")
      +room.name.toUpperCase()+'</div>'
      +'<div class="room-art"'+art+'>'
      +(locked?'<div class="lock-veil"><span class="lk">⚿</span><span class="lt">LOCKED</span>'
        +'<span class="lt2">REACH LEVEL '+room.unlock+'</span></div>':"")
      +'</div>'
      +'<div class="entry-pill"><span class="coin-ico sm">★</span>ENTRY<b>'+fmt(room.entry)+'</b></div>'
      +'<span class="type-chip '+chipCls[i]+'">'+chipIco[i]+" "+room.type.toUpperCase()+'</span>'
      +'<div class="room-level">LEVEL <span class="stars">'+starsHtml(starN[i])+'</span>'
      +'<span class="lvl-badge">'+room.unlock+'</span></div>'
      +'<div class="room-desc">'+room.desc+' Haul '+room.haul+' · '+room.rivals+' rivals</div>'
      +'<button class="btn room-enter '+(locked?"grey":afford?"green":"red")+'" data-action="enter-room" data-arg="'+room.id+'"'
      +(locked?" disabled":"")+'>'+(locked?"⚿ LOCKED":afford?"ENTER ›":"NEED "+fmt(room.entry))+'</button>'
      +'</div>';
  }).join("");
  renderTop();
}
function enterRoom(roomId, freeEntry){
  const room = ROOMS.find(r=>r.id===roomId);
  if(!room) return false;
  if(S.level < room.unlock){ toast("Reach level "+room.unlock+" to enter "+room.name+"."); return false; }
  rescueCheck();
  if(!freeEntry && S.coins < room.entry){
    toast("Not enough coins for the "+fmt(room.entry)+" entry fee.");
    sfx("lose"); return false;
  }
  if(!freeEntry) S.coins -= room.entry;
  const chain = R ? R.chain : 0;
  R = newRound(room); R.chain = chain;
  if(freeEntry) R.entryPaid = 0;
  save(); renderChoose(); showScreen("choose"); sfx("click");
  return true;
}
function renderChoose(){
  $("#chooseTitle").innerHTML = '<span class="t-white">'+R.room.name.toUpperCase()+'</span> <span class="t-gold">CRATES</span>';
  $("#chooseSub").textContent = R.room.type+" · entry paid "+fmt(R.entryPaid)+" · one of these hides the good stuff.";
  $("#crateRow").innerHTML = R.crates.map((c,i)=>
    '<div class="crate-pick" data-action="pick-crate" data-arg="'+i+'">'
    + crateArt(i+ (R.room.id.length))
    + '<div><span class="crate-hint">⚓ CRATE '+(i+1)+'<small>'+c.hint[0]+' — '+c.hint[1]+'</small></span></div></div>').join("");
  renderTop();
}
function pickCrate(i){
  R.crate = R.crates[i]; R.crateSeed = i + R.room.id.length;
  renderInspect(); showScreen("inspect"); startInspectTimer(); sfx("click");
}

/* ---------------- inspect ---------------- */
let inspectTimerId = null, flashPos = {x:280,y:200};
function flashRadius(){ return [120,150,185,225][S.upgrades.flash] || 120; }

function renderInspect(){
  $("#inspectTitle").innerHTML = '<span class="t-white">INSPECT</span><span class="t-gold">THE CRATE</span>';
  const spots = [[205,150],[330,125],[435,190],[250,275],[385,285],[320,205]];
  $("#faintLayer").innerHTML = R.crate.items.map((inst,i)=>{
    const item = ITEMS[inst.itemId]; const [x,y] = spots[i%spots.length];
    const suspicious = inst.fake && S.upgrades.appraisal;
    return '<div class="faint-item" data-fx="'+x+'" data-fy="'+y+'" style="left:'+x+'px;top:'+y+'px">'
      + itemArt(item)
      + (suspicious?'<div style="text-align:center;font-weight:900;color:#ff8a7a;font-size:15px;text-shadow:0 2px 0 #000">SUSPICIOUS?</div>':"")
      + '</div>';
  }).join("");
  $("#clueRow").innerHTML = R.crate.clues.map((c,i)=>{
    const parts = (c[2]||"✦ CLUE").split(" ");
    return '<div class="clue-slot" id="clue'+i+'"><span class="clue-ico">'+parts[0]+'</span>'
      +'<div><span class="clue-type">'+(parts.slice(1).join(" ")||"CLUE")+' · '+(i+1)+'</span>'
      +'???<small>shine your light…</small></div></div>';
  }).join("");
  R.cluesFound = 0;
  $("#inspectTimer").textContent = "0:"+String(R.inspectLeft).padStart(2,"0");
  const hint = $("#inspectHint");
  hint.innerHTML = "☝ Move the light<br>to peek inside";
  hint.classList.remove("hidden");
  moveFlash(300,200);
  renderTop();
}

function moveFlash(x,y){
  flashPos = {x,y};
  const r = flashRadius();
  const dark = $("#darkLayer"); if(!dark) return;
  dark.style.background = "radial-gradient(circle "+r+"px at "+(x+70)+"px "+(y+70)+
    "px, rgba(255,220,140,.58) 0%, rgba(255,185,75,.28) 48%, rgba(255,160,50,0) 72%)";
  $$("#faintLayer .faint-item").forEach(el=>{
    const dx = +el.dataset.fx - x, dy = +el.dataset.fy - y;
    const d = Math.sqrt(dx*dx+dy*dy);
    const cap = 0.56 + S.upgrades.flash*0.08;         // half-visible, never fully clear
    el.style.opacity = d < r ? String(clamp(cap*(1-d/r)+0.07,0,cap)) : "0";
  });
  if(R && currentScreen==="inspect" && R.cluesFound < R.crate.clues.length){
    const zones = [[140,120],[420,120],[280,300],[280,140]];
    const z = zones[R.cluesFound % zones.length];
    if(Math.abs(x-z[0])<95 && Math.abs(y-z[1])<85) revealClue();
  }
}
let clueCooldown = 0;
function revealClue(){
  if(Date.now() < clueCooldown) return;
  clueCooldown = Date.now() + 1400;
  const i = R.cluesFound; if(i >= R.crate.clues.length) return;
  const c = R.crate.clues[i];
  const el = $("#clue"+i);
  if(el){ el.classList.add("found");
    const parts = (c[2]||"✦ CLUE").split(" ");
    el.innerHTML = '<span class="clue-ico">'+parts[0]+'</span><div><span class="clue-type">'
      +(parts.slice(1).join(" ")||"CLUE")+'</span>'+c[0].toUpperCase()+"<small>"+c[1]+"</small></div>"; }
  R.cluesFound++; sfx("clue");
  if(R.cluesFound >= R.crate.clues.length)
    $("#inspectHint").innerHTML = "★ All clues found!<br>Ready to bid?";
}
function startInspectTimer(){
  stopInspectTimer();
  inspectTimerId = setInterval(()=>{
    if(currentScreen!=="inspect"){ stopInspectTimer(); return; }
    R.inspectLeft--;
    $("#inspectTimer").textContent = "0:"+String(Math.max(0,R.inspectLeft)).padStart(2,"0");
    if(R.inspectLeft<=5 && R.inspectLeft>0) sfx("click");
    if(R.inspectLeft<=0){ stopInspectTimer(); toast("Time! The auction begins!"); startBetting(); }
  },1000);
}
function stopInspectTimer(){ if(inspectTimerId){ clearInterval(inspectTimerId); inspectTimerId=null; } }

/* ---------------- live betting engine ---------------- */
let betTimerId = null;
function setupAuction(){
  const room = R.room;
  const roster = RIVALS.slice(0, room.rivals);
  R.rivals = roster.map(rv=>({
    def:rv, max:rivalMaxBid(rv,R.crate,room), lastBid:0, out:false,
    nextThink: rnd(500,1600)/rv.pace, entered:!rv.sniper
  }));
  R.bid = 0; R.leader = null; R.over = false; R.passed = false;
  R.goingStage = 0; R.goingLeft = room.goingMs; R.log = [];
  R.startedAt = Date.now();
  logBid("Auction open! Opening bid "+fmt(room.steps[0])+".");
}
function logBid(html){
  R.log.unshift(html); R.log = R.log.slice(0,6);
  const el = $("#bidLog"); if(el) el.innerHTML = R.log.join("<br>");
}
function minNextBid(){ return R.bid===0 ? R.room.steps[0] : R.bid + R.room.steps[0]; }
function placeBid(who, amount){
  if(R.over || amount <= R.bid) return false;
  R.bid = amount; R.leader = who;
  R.goingStage = 0; R.goingLeft = R.room.goingMs;   // countdown resets on every bid
  if(who==="you"){
    logBid("<b>You</b> bid <b>"+fmt(amount)+"</b>");
    sfx("bid");
    R.rivals.forEach(r=>{ if(!r.out) r.nextThink = Math.min(r.nextThink, rnd(450,1500)/r.def.pace); });
  }else{
    const r = R.rivals.find(x=>x.def.id===who);
    if(r){ r.lastBid = amount; logBid("<b>"+r.def.name+"</b> bids <b>"+fmt(amount)+"</b>"); }
    sfx("rival");
  }
  renderBetting();
  return true;
}
function playerBid(amount){
  if(R.over || R.passed) return;
  if(R.leader==="you"){ toast("You already lead. Let them sweat!"); return; }
  amount = Math.round(amount);
  if(amount < minNextBid()){ toast("Bid at least "+fmt(minNextBid())+"."); return; }
  if(amount > S.coins){ toast("You only have "+fmt(S.coins)+" coins."); sfx("lose"); return; }
  placeBid("you", amount);
  $("#betHint").classList.add("hidden");
}
function rivalThink(r, dt){
  if(r.out || R.over) return;
  if(!r.entered){
    // sniper waits until the going-twice stage or late auction
    if(R.goingStage>=1 || Date.now()-R.startedAt > 26000) r.entered = true;
    else return;
  }
  r.nextThink -= dt;
  if(r.nextThink > 0) return;
  r.nextThink = rnd(700,2100)/r.def.pace;
  if(R.leader === r.def.id) return;
  const step = R.room.steps[0];
  let target = minNextBid() + step * rndi(0,2);
  // bluffer: occasional scary jump, but never past his real cap for long
  if(r.def.bluff && RNG() < r.def.bluff) target = minNextBid() + step*rndi(4,8);
  if(target > r.max){
    if(minNextBid() <= r.max) target = minNextBid();
    else { r.out = true; logBid("<b>"+r.def.name+"</b> shakes his head and drops out."); renderBetting(); return; }
  }
  if(target > S.coins + R.bid && R.leader!=="you" && RNG()<.4) target = minNextBid(); // keep it winnable-ish
  placeBid(r.def.id, Math.min(target, r.max));
}
/* one engine tick; browser interval calls with dt=100, tests call directly */
function auctionTick(dt){
  if(!R || R.over) return;
  R.rivals.forEach(r=>rivalThink(r,dt));
  if(R.over) return;
  const anyoneCanBid = R.rivals.some(r=>!r.out && r.max >= minNextBid() && R.leader!==r.def.id);
  const playerCanBid = !R.passed && R.leader!=="you" && S.coins >= minNextBid();
  if(R.bid>0 && !anyoneCanBid && !playerCanBid){ finishAuction(); return; }
  if(R.bid===0){
    // nobody opened yet: rivals open quickly; if all pass, crate goes unsold to player cheap or lost
    if(R.rivals.every(r=>r.out)){ finishAuction(); return; }
    R.goingLeft -= dt;
    if(R.goingLeft<=0){ R.goingLeft = R.room.goingMs; }
    renderGoing();
    return;
  }
  R.goingLeft -= dt;
  if(R.goingLeft<=0){
    R.goingStage++;
    if(R.goingStage===1){ logBid("<b>Going once…</b>"); sfx("gavel"); }
    else if(R.goingStage===2){ logBid("<b>Going twice…</b>"); sfx("gavel"); }
    else { finishAuction(); return; }
    R.goingLeft = R.room.goingMs;
  }
  renderGoing();
}
function finishAuction(){
  if(R.over) return;
  R.over = true; stopBetTimer();
  R.won = R.leader==="you";
  R.soldPrice = R.won ? R.bid : 0;
  const gt = $("#goingText");
  if(gt){ gt.textContent = R.bid>0 ? "SOLD!" : "NO SALE"; gt.classList.add("sold"); }
  sfx(R.won ? "sold" : "lose");
  if(R.won){
    S.coins -= R.bid;
    logBid("<b>SOLD to you for "+fmt(R.bid)+"!</b>");
    sparkles(640,360,20);
  }else if(R.leader){
    const w = RIVALS.find(r=>r.id===R.leader);
    logBid("<b>SOLD to "+(w?w.name:"a rival")+" for "+fmt(R.bid)+".</b> Your bid money is safe.");
  }else{
    logBid("Nobody bid. The crate rolls back into the dark.");
  }
  renderBetting(); save();
  setTimeout(()=>{ if(R.won) renderReveal(); else renderResults(); }, 1500);
}
function startBetting(){
  stopInspectTimer();
  setupAuction();
  renderBettingScreen();
  showScreen("betting");
  stopBetTimer();
  betTimerId = setInterval(()=>auctionTick(100),100);
  if(!S.tutorialDone){
    const h=$("#betHint");
    h.textContent="Tap a bid button to raise. Watch the going once… twice… countdown!";
    h.classList.remove("hidden");
  }
}
function stopBetTimer(){ if(betTimerId){ clearInterval(betTimerId); betTimerId=null; } }

const RIVAL_ORDER = ["rex","mia","tom","zara","rook"];
const RIVAL_STARS = {mia:2,rex:3,tom:2,zara:3,rook:4};
const RIVAL_PADDLE = {rex:1,mia:2,tom:3,zara:4,rook:5};
function renderBettingScreen(){
  const roomWords = R.room.name.toUpperCase().split(" ");
  $("#bidRoomLabel").innerHTML = '<span class="t-white">'+roomWords.join(" ")+'</span>'
    +'<span class="t-gold">'+R.room.type.toUpperCase()+'</span>';
  const card = r=>{
    const d=r.def;
    return '<div class="rival-card" id="rival-'+d.id+'">'
      +'<div class="crown">♛<small>HIGHEST</small></div>'
      +'<div class="rival-bubble"><span class="coin-ico sm">★</span><span id="rbid-'+d.id+'">—</span></div>'
      +'<div class="rival-portrait" style="'+portraitStyle(d.portrait)+'"></div>'
      +'<div class="rival-paddle" style="background:linear-gradient(180deg,'+d.color+','+d.color+'cc)">'+RIVAL_PADDLE[d.id]+'</div>'
      +'<div class="rival-plate" style="background:linear-gradient(180deg,'+d.color+','+d.color+'b8)">'
      +'<h4>'+d.name+'</h4><div class="r-title">'+d.title+'</div>'
      +'<div class="stars">'+starsHtml(RIVAL_STARS[d.id]||3)+'</div></div>'
      +'<div class="r-state" id="rstate-'+d.id+'">WATCHING</div></div>';
  };
  const ordered = R.rivals.slice().sort((a,b)=>RIVAL_ORDER.indexOf(a.def.id)-RIVAL_ORDER.indexOf(b.def.id));
  const half = Math.ceil(ordered.length/2);
  const many = ordered.length>4 ? " many" : "";
  $("#rivalLeft").className = "rival-side left"+many;
  $("#rivalRight").className = "rival-side right"+many;
  $("#rivalLeft").innerHTML = ordered.slice(0,half).map(card).join("");
  $("#rivalRight").innerHTML = ordered.slice(half).map(card).join("");
  const steps = R.room.steps;
  $("#bidControls").innerHTML =
    '<div class="your-coins"><div class="yc-row"><span class="coin-ico lg">★</span><span id="yourCoins">'+fmt(S.coins)+'</span></div>'
    +'<small>YOUR COINS</small><button class="coin-plus" data-action="coin-plus" title="Get more coins">+</button></div>'
    +'<div class="bid-center"><div class="bid-steps">'
    + steps.map((s,i)=>'<button class="btn blue step-btn s'+(i+1)+'" data-action="bid-step" data-arg="'+s+'">+'+fmt(s)+'</button>').join("")
    +'</div><button class="btn green bid-main" data-action="bid-step" data-arg="'+steps[0]+'">⚒ BID<small id="bidBtnAmt">BID '+fmt(minNextBid())+'</small></button>'
    +'<div class="bid-extras"><span class="custom-bid"><input id="customBid" type="number" min="0" placeholder="Custom">'
    +'<button class="btn gold small" data-action="bid-custom">BID</button></span>'
    +'<button class="btn purple small" data-action="bid-allin">ALL IN</button></div></div>'
    +'<button class="btn red pass-btn" data-action="bid-pass">✕ PASS</button>';
  const radar = $("#radarNote");
  if(S.upgrades.radar){
    radar.classList.remove("hidden");
    radar.innerHTML = "≋ <b>Rival Radar</b><br>" + R.rivals.map(r=>
      r.def.name+": up to ~"+fmt(Math.round(r.max/100)*100)).join("<br>");
  } else radar.classList.add("hidden");
  $("#goingText").classList.remove("sold");
  renderBetting(); renderGoing();
}
function renderBetting(){
  if(!R) return;
  $("#currentBid").textContent = fmt(R.bid);
  const leaderEl = $("#bidLeader");
  if(R.leader==="you") leaderEl.textContent = "★ YOU LEAD ★";
  else if(R.leader){ const w=RIVALS.find(r=>r.id===R.leader); leaderEl.textContent = (w?w.name:"Rival")+" leads"; }
  else leaderEl.textContent = "Opening bid "+fmt(R.room.steps[0]);
  R.rivals.forEach(r=>{
    const cardEl = $("#rival-"+r.def.id); if(!cardEl) return;
    cardEl.classList.toggle("leading", R.leader===r.def.id);
    cardEl.classList.toggle("out", r.out);
    $("#rbid-"+r.def.id).textContent = r.lastBid? fmt(r.lastBid) : "—";
    $("#rstate-"+r.def.id).textContent = r.out? "OUT" :
      (R.leader===r.def.id? "HIGHEST BID" : (!r.entered? "WAITING…" : "WATCHING"));
  });
  const bb = $("#bidBtnAmt"); if(bb) bb.textContent = R.leader==="you" ? "YOU LEAD ★" : "BID "+fmt(minNextBid());
  renderTop();
}
function renderGoing(){
  if(!R) return;
  const fill = $("#goingFill"), text = $("#goingText");
  if(!fill) return;
  const total = R.room.goingMs*3;
  const left = R.bid===0 ? total : (3-R.goingStage-1)*R.room.goingMs + Math.max(0,R.goingLeft);
  fill.style.width = clamp(left/total*100,0,100)+"%";
  if(!R.over){
    text.textContent = R.bid===0 ? "" :
      R.goingStage===0 ? "" : R.goingStage===1 ? "GOING ONCE…" : "GOING TWICE…";
    const gt2 = $("#goingTime");
    if(gt2) gt2.textContent = "0:"+String(Math.max(0,Math.ceil(left/1000))).padStart(2,"0");
  }
}

/* ---------------- reveal / collect-or-sell / results ---------------- */
function sellPrice(inst){
  let p = inst.value;
  if(S.specialOrder && S.specialOrder.itemId===inst.itemId && !inst.fake)
    p = Math.round(p * S.specialOrder.mult);
  return p;
}

function renderReveal(){
  showScreen("reveal");
  R.decidedCount = 0;
  $("#revealTitle").innerHTML = '<span class="t-white">YOU WON THE</span><span class="t-gold">CRATE!</span>';
  const conf = $("#confetti");
  if(conf && !conf.children.length){
    const cols = ["#ff5a8a","#ffd94d","#2ea6ff","#5ee86e","#b45cff","#ff8a00"];
    let h=""; for(let i=0;i<46;i++)
      h += '<i style="left:'+(i*97%100)+'%;top:-20px;background:'+cols[i%6]
        +';animation-delay:'+((i*37)%30/10)+'s;animation-duration:'+(2.8+(i%5)*0.5)+'s"></i>';
    conf.innerHTML = h;
  }
  $("#revealRow").className = "reveal-row" + (R.crate.items.length>4 ? " many" : "");
  $("#revealRow").innerHTML = R.crate.items.map((inst,i)=>{
    const item = ITEMS[inst.itemId];
    const order = S.specialOrder && S.specialOrder.itemId===inst.itemId && !inst.fake;
    return '<div class="item-card r-'+item.rarity+' pop-in" id="reveal-'+i+'" style="animation-delay:'+(i*0.16)+'s">'
      +'<div class="rarity-ribbon '+item.rarity+'">'+(item.rarity==="legendary"?"♛ ":"")+RARITY_LABEL[item.rarity]+'</div>'
      +(inst.fake?'<div class="fake-stamp">FAKE</div>':"")
      +'<div class="i-art-wrap">'+itemArt(item)+'</div>'
      +'<h4>'+item.name.toUpperCase()+'</h4>'
      +'<span class="rarity-tag">'+RARITY_LABEL[item.rarity]+'</span>'
      +'<div class="i-cond">Condition '+inst.condition+'%'+(inst.junk?" · salvage":"")+'</div>'
      +'<div><span class="i-val"><span class="coin-ico sm">★</span>'+fmt(sellPrice(inst))+'</span></div>'
      +(order?'<div style="font-weight:900;color:#fff;font-size:14px;text-shadow:0 1px 0 #000">Special order x'+S.specialOrder.mult+'!</div>':"")
      +'<div class="i-actions">'
      +'<button class="btn blue" data-action="collect-item" data-arg="'+i+'">▣ COLLECT</button>'
      +'<button class="btn green" data-action="sell-item" data-arg="'+i+'">★ SELL</button>'
      +'</div></div>';
  }).join("");
  updateRevealSummary();
  R.crate.items.forEach((inst,i)=>{
    setTimeout(()=>{ sfx(inst.fake?"fake":"reveal");
      if(ITEMS[inst.itemId].rarity==="legendary") sparkles(300+i*180,330,18); }, 250+i*160);
  });
  $("#toResultsBtn").disabled = true;
  renderTop();
}

function updateRevealSummary(){
  const total = R.crate.items.reduce((a,x)=>a+sellPrice(x),0);
  const paid = R.soldPrice + R.entryPaid;
  const profit = total - paid;
  $("#revealSummary").innerHTML =
    '<div class="rs-row">YOU PAID<span class="rs-val">'+fmt(paid)+' <span class="coin-ico sm">★</span></span></div>'
    +'<div class="rs-row">TOTAL VALUE<span class="rs-val">'+fmt(total)+' <span class="coin-ico sm">★</span></span></div>'
    +'<div class="rs-row '+(profit>=0?"profit":"loss")+'">PROFIT<span class="rs-val">'
    +(profit>=0?"+":"")+fmt(profit)+' '+(profit>=0?"▲":"▼")+'</span></div>';
  const sb = $("#sellAllBtn");
  if(sb) sb.innerHTML = "★ SELL ALL<small>EARN "+fmt(total)+" COINS</small>";
}
function decideItem(i, how){
  const inst = R.crate.items[i];
  if(!inst || inst.decided) return;
  inst.decided = how; R.decidedCount++;
  const card = $("#reveal-"+i);
  if(how==="collect"){
    S.collection.push({uid:Date.now()+"-"+i+"-"+rndi(1000,9999), itemId:inst.itemId,
      condition:inst.condition, value:inst.value, fake:inst.fake});
    if(ITEMS[inst.itemId].rarity==="legendary" && !inst.fake) earnBadge("legendary");
    checkSets(); sfx("clue");
    if(card) card.insertAdjacentHTML("beforeend",'<div class="decided-tag">▣ COLLECTED</div>');
  }else{
    const price = sellPrice(inst);
    S.coins += price; R.soldBack = (R.soldBack||0) + price;
    sfx("coin"); coinFly("+"+fmt(price), 300+i*180, 380);
    if(card) card.insertAdjacentHTML("beforeend",'<div class="decided-tag" style="background:#b45309">SOLD +'+fmt(price)+'</div>');
  }
  if(card){ card.classList.add("decided");
    card.querySelectorAll("button").forEach(b=>b.disabled=true); }
  if(R.decidedCount >= R.crate.items.length) $("#toResultsBtn").disabled = false;
  save(); renderTop();
}
function checkSets(){
  for(const cat of Object.keys(CATEGORIES)){
    if(S.setsClaimed.includes(cat)) continue;
    const need = ITEMS.filter(i=>i.cat===cat).map(i=>i.id);
    const have = new Set(S.collection.filter(c=>!c.fake).map(c=>c.itemId));
    if(need.every(id=>have.has(id))){
      S.setsClaimed.push(cat); S.coins += 5000; addXp(200);
      earnBadge("set-complete");
      toast(CATEGORIES[cat]+" set complete! +5,000 coins bonus!");
      sfx("badge");
    }
  }
  const distinct = new Set(S.collection.map(c=>c.itemId)).size;
  if(distinct>=10) earnBadge("collector-10");
  if(distinct>=30) earnBadge("collector-30");
}
function renderResults(){
  showScreen("results");
  const soldBack = R.soldBack||0;
  const collectedValue = R.won ? R.crate.items.filter(x=>x.decided==="collect")
    .reduce((a,x)=>a+x.value,0) : 0;
  const profit = R.won ? (soldBack + collectedValue - R.soldPrice - R.entryPaid) : -R.entryPaid;
  S.stats.rounds++;
  if(R.won){
    S.stats.wins++; S.stats.winStreak++;
    S.stats.bestStreak = Math.max(S.stats.bestStreak,S.stats.winStreak);
    S.daily.questWins++;
    earnBadge("first-win");
    if(S.stats.winStreak>=3) earnBadge("streak-3");
    if(R.room.id==="vault") earnBadge("vault");
    if(profit>=5000) earnBadge("big-profit");
  }else{
    S.stats.losses++; S.stats.winStreak = 0;
  }
  S.stats.totalProfit += profit;
  S.stats.bestProfit = Math.max(S.stats.bestProfit, profit);
  const xpGain = R.won ? 60 + Math.max(0,Math.round(profit/120)) : 25;
  const leveled = addXp(xpGain);
  if(!S.tutorialDone) S.tutorialDone = true;
  rescueCheck(); save();
  $("#resultTitle").innerHTML = R.won
    ? '<span class="t-white">YOU</span> <span class="t-gold">'+(profit>=0?"WIN!":"WIN… BARELY")+'</span>'
    : '<span class="t-white">OUT</span><span class="t-gold">BID!</span>';
  const rp = $("#resultProfit");
  rp.textContent = (profit>=0?"+":"")+fmt(profit);
  rp.className = "r-profit "+(profit>=0?"pos":"neg");
  $("#resultLines").innerHTML =
    "Room <b>"+R.room.name+" · "+R.room.type+"</b><br>"+
    "Entry fee <b>-"+fmt(R.entryPaid)+"</b><br>"+
    (R.won ? "Winning bid <b>-"+fmt(R.soldPrice)+"</b><br>"+
             "Sold for <b>+"+fmt(soldBack)+"</b><br>"+
             "Collected value <b>+"+fmt(collectedValue)+"</b>"
           : "Your bid money <b>returned in full</b><br>Consolation XP <b>+"+xpGain+"</b>");
  $("#resultXp").innerHTML = "+"+xpGain+" XP"+(leveled?" · LEVEL UP! You are level "+S.level+"!":"")+
    '<span class="xpbar"><i style="width:'+clamp(S.xp/xpForLevel(S.level)*100,0,100)+'%"></i></span>'+
    (nextUnlockText() ? '<div style="margin-top:8px">'+nextUnlockText()+'</div>' : "");
  if(leveled){ sfx("badge"); sparkles(640,300,22); }
  renderTop();
}
function nextUnlockText(){
  const next = ROOMS.find(r=>S.level < r.unlock);
  return next ? "Next unlock: "+next.name+" at level "+next.unlock+" ("+next.type+")" : "All rooms unlocked. Legend status!";
}

/* ---------------- collection ---------------- */
let collectionFilter = "all";

function renderCollection(){
  const filters = [["all","⚓ ALL"],["legendary","♛ LEGENDARY"],["epic","◆ EPIC"],["rare","◆ RARE"],["common","◆ COMMON"]];
  const totalValue = S.collection.reduce((a,c)=>a+c.value,0);
  const distinct = new Set(S.collection.map(c=>c.itemId)).size;
  $("#collectionCount").innerHTML = "⚓ "+distinct+" / 60 ITEMS"
    +'<span class="xpbar"><i style="width:'+Math.round(distinct/60*100)+'%"></i></span>';
  $("#collectionFilters").innerHTML =
    filters.map(([k,label])=>'<button class="filter-chip f-'+k+(collectionFilter===k?" on":"")
      +'" data-action="collection-filter" data-arg="'+k+'">'+label+'</button>').join("");
  $("#collectionTotal").innerHTML = '<span class="coin-ico lg">★</span><span><small>TOTAL VALUE</small><b>'+fmt(totalValue)+'</b></span>';
  const owned = S.collection.filter(c=>collectionFilter==="all"||ITEMS[c.itemId].rarity===collectionFilter);
  let html = owned.map(c=>{
    const item = ITEMS[c.itemId];
    const order = S.specialOrder && S.specialOrder.itemId===c.itemId && !c.fake;
    return '<div class="item-card r-'+item.rarity+'">'
      +'<div class="rarity-ribbon '+item.rarity+'">'+RARITY_LABEL[item.rarity]+'</div>'
      +(c.fake?'<div class="fake-stamp" style="font-size:30px">FAKE</div>':"")
      +'<div class="i-art-wrap">'+itemArt(item)+'</div><h4>'+item.name.toUpperCase()+'</h4>'
      +'<div class="i-cond">Condition '+c.condition+'%'+(order?" · order x"+S.specialOrder.mult:"")+'</div>'
      +'<div><span class="i-val"><span class="coin-ico sm">★</span>'+fmt(sellPrice(c))+'</span></div>'
      +'<div class="i-actions"><button class="btn green" data-action="collection-sell" data-arg="'+c.uid+'">SELL</button></div></div>';
  }).join("");
  if(collectionFilter==="all"){
    const have = new Set(S.collection.map(c=>c.itemId));
    const fill = Math.max(0, 12-owned.length);
    const missing = ITEMS.filter(i=>!have.has(i.id)).slice(0, fill);
    html += missing.map(i=>'<div class="empty-slot"><span class="q">?</span>???'
      +'<small>'+CATEGORIES[i.cat]+' · '+RARITY_LABEL[i.rarity]+' · not found yet</small></div>').join("");
  }
  $("#collectionGrid").innerHTML = html ||
    '<div class="empty-slot" style="grid-column:1/-1"><span class="q">?</span>Nothing here yet — win a crate and collect its treasure!</div>';
  $("#setStrip").innerHTML = Object.keys(CATEGORIES).map(cat=>{
    const need = ITEMS.filter(i=>i.cat===cat).length;
    const have = new Set(S.collection.filter(c=>!c.fake&&ITEMS[c.itemId].cat===cat).map(c=>c.itemId)).size;
    const done = S.setsClaimed.includes(cat);
    return '<span class="set-chip'+(done?" done":"")+'">'+CATEGORIES[cat]+" "+have+"/"+need+(done?" · +5,000 claimed":"")+'</span>';
  }).join("");
  renderTop();
}
function collectionSell(uid){
  const idx = S.collection.findIndex(c=>c.uid===uid);
  if(idx<0) return;
  const inst = S.collection[idx];
  const price = sellPrice(inst);
  S.collection.splice(idx,1); S.coins += price;
  sfx("coin"); coinFly("+"+fmt(price),640,360);
  toast("Sold "+ITEMS[inst.itemId].name+" for "+fmt(price)+" coins.");
  save(); renderCollection();
}

/* ---------------- shop / repair ---------------- */

let selectedRepairUid = null;
const UPGRADE_ICO = {flash:"☀",clue:"◎",radar:"≋",appraisal:"◉"};
function renderShop(){
  const repairable = S.collection.filter(c=>c.condition<100 && !c.fake);
  if(!repairable.find(c=>c.uid===selectedRepairUid))
    selectedRepairUid = repairable.length ? repairable[0].uid : null;
  const sel = repairable.find(c=>c.uid===selectedRepairUid);
  if(sel){
    const item = ITEMS[sel.itemId]; const q = repairQuote(sel);
    $("#repairList").innerHTML =
      '<div class="repair-feature"><div class="i-art-wrap">'+itemArt(item)+'</div>'
      +'<h3>'+item.name.toUpperCase()+'</h3>'
      +'<div class="cond-row">CONDITION<span class="cond-bar"><i style="width:'+sel.condition+'%"></i></span>'
      +'<span class="cond-pct">'+sel.condition+'%</span></div>'
      +'<div class="now-after"><div class="now-box"><small>NOW</small><b>★ '+fmt(sel.value)+'</b></div>'
      +'<span class="now-arrow">➜</span>'
      +'<div class="after-box"><small>AFTER REPAIR</small><b>★ '+fmt(q.perfectValue)+'</b></div></div>'
      +'<div class="repair-picker">'+repairable.map(c=>{
          const it = ITEMS[c.itemId];
          return '<button class="pick-chip'+(c.uid===selectedRepairUid?" on":"")+'" data-action="pick-repair" data-arg="'+c.uid+'">'
            +itemArt(it)+it.name+'<small>'+c.condition+'% · ★'+fmt(c.value)+'</small></button>';
        }).join("")+'</div>'
      +'<button class="btn orange repair-go" data-action="start-repair" data-arg="'+sel.uid+'"'
      +(S.coins<q.cost?" disabled":"")+'>⚒ REPAIR — ★ '+fmt(q.cost)+'</button></div>';
  } else {
    $("#repairList").innerHTML = '<div class="empty-note">'+itemArt(ITEMS[24])
      +'<b>Nothing to repair</b><br>Collect damaged treasures from crates, then fix them here to raise their value.</div>';
  }
  $("#upgradeList").innerHTML = UPGRADES.map(u=>{
    const lvl = S.upgrades[u.id];
    const maxed = lvl>=u.max;
    const price = maxed?0:u.prices[lvl];
    return '<div class="shop-row"><span class="s-ico">'+UPGRADE_ICO[u.id]+'</span>'
      +'<div class="s-main"><h4>'+u.name.toUpperCase()+'</h4><p>'+u.desc+'</p>'
      +'<div class="stars">'+starsHtml(lvl, Math.max(u.max,3))+'</div></div>'
      +'<div class="s-side">'
      +(maxed?'':'<span class="price-pill"><span class="coin-ico sm">★</span>'+fmt(price)+'</span>')
      +'<button class="btn '+(maxed?"teal":"green")+' buy-btn" data-action="buy-upgrade" data-arg="'+u.id+'"'
      +(maxed||S.coins<price?" disabled":"")+'>'+(maxed?"OWNED":"BUY")+'</button></div></div>';
  }).join("");
  renderTop();
}
function buyUpgrade(id){
  const u = UPGRADES.find(x=>x.id===id); if(!u) return;
  const lvl = S.upgrades[id]; if(lvl>=u.max) return;
  const price = u.prices[lvl];
  if(S.coins<price){ toast("Not enough coins."); return; }
  S.coins -= price; S.upgrades[id]++;
  sfx("badge"); toast(u.name+" upgraded!"); sparkles(900,360,14);
  save(); renderShop();
}
let repairTarget = null, repairNeedlePos = 0, repairDir = 1, repairTimerId = null;
function startRepair(uid){
  const inst = S.collection.find(c=>c.uid===uid); if(!inst) return;
  const q = repairQuote(inst);
  if(S.coins<q.cost){ toast("Not enough coins to repair."); return; }
  repairTarget = inst;
  const item = ITEMS[inst.itemId];
  $("#repairStage").innerHTML =
    '<div class="i-art-wrap">'+itemArt(item)+'</div>'
    +'<h2>'+item.name.toUpperCase()+'</h2>'
    +'<div class="cond-row">CONDITION<span class="cond-bar"><i style="width:'+inst.condition+'%"></i></span>'
    +'<span class="cond-pct">'+inst.condition+'%</span></div>'
    +'<div class="now-after"><div class="now-box"><small>NOW</small><b>★ '+fmt(inst.value)+'</b></div>'
    +'<span class="now-arrow">➜</span>'
    +'<div class="after-box"><small>AFTER REPAIR</small><b>★ '+fmt(q.perfectValue)+'</b></div></div>'
    +'<div class="stop-label">STOP IN THE GREEN!</div>'
    +'<div class="timing-track"><div class="timing-needle" id="repairNeedle" style="left:0%"></div></div>';
  const hb = $("#repairHitBtn"); if(hb) hb.innerHTML = "⚒ REPAIR — ★ "+fmt(q.cost);
  showScreen("repair");
  repairNeedlePos = 0; repairDir = 1;
  stopRepairTimer();
  repairTimerId = setInterval(()=>{
    repairNeedlePos += repairDir*2.6;
    if(repairNeedlePos>=100){ repairNeedlePos=100; repairDir=-1; }
    if(repairNeedlePos<=0){ repairNeedlePos=0; repairDir=1; }
    const n = $("#repairNeedle"); if(n) n.style.left = repairNeedlePos+"%";
  },16);
}
function stopRepairTimer(){ if(repairTimerId){ clearInterval(repairTimerId); repairTimerId=null; } }
function hitRepair(){
  if(!repairTarget) return;
  stopRepairTimer();
  const dist = Math.abs(repairNeedlePos-50);       // green zone center
  const quality = clamp(1 - dist/50, 0.08, 1);
  const before = repairTarget.value;
  const res = applyRepair(repairTarget, quality);
  S.coins -= res.cost; S.stats.repairs++;
  if(S.stats.repairs>=5) earnBadge("repair-pro");
  addXp(20); sfx("repair"); sparkles(640,330,16);
  const label = quality>0.85?"PERFECT REPAIR!":quality>0.55?"Great repair!":"Rough repair…";
  toast(label+" "+ITEMS[repairTarget.itemId].name+": "+fmt(before)+" → "+fmt(res.newValue)+
    " coins (condition "+res.condition+"%).");
  repairTarget = null;
  save(); renderShop(); showScreen("shop");
}

/* ---------------- actions ---------------- */
const ACTIONS = {
  "play": ()=>{ sfx("click"); renderRooms(); showScreen("rooms"); },
  "open-rooms": ()=>{ sfx("click"); renderRooms(); showScreen("rooms"); },
  "open-collection": ()=>{ sfx("click"); renderCollection(); showScreen("collection"); },
  "open-shop": ()=>{ sfx("click"); renderShop(); showScreen("shop"); },
  "open-howto": ()=>{ sfx("click"); showScreen("howto"); },
  "open-profile": ()=>{ sfx("click"); renderProfile(); showScreen("profile"); },
  "go-home": ()=>{ stopInspectTimer(); stopBetTimer(); stopRepairTimer(); sfx("click"); renderHome(); showScreen("home"); },
  "coin-plus": ()=>{ toast("Win crates, claim the Daily Crate, or sell treasures to earn more coins!"); sfx("coin"); },
  "pick-repair": arg=>{ selectedRepairUid = arg; renderShop(); sfx("click"); },
  "collection-sell-all": ()=>{
    if(!S.collection.length){ toast("Your collection is empty."); return; }
    const total = S.collection.reduce((a,c)=>a+sellPrice(c),0);
    S.collection = []; S.coins += total; sfx("coin"); coinFly("+"+fmt(total),640,360);
    toast("Sold everything for "+fmt(total)+" coins!"); save(); renderCollection();
  },
  "toggle-sound": ()=>{ S.muted=!S.muted; save(); renderTop(); if(!S.muted) sfx("click");
    toast(S.muted?"Sound off":"Sound on"); },
  "claim-daily": claimDaily,
  "claim-quest": claimQuest,
  "save-name": ()=>{
    const v = $("#profileNameInput").value.trim().slice(0,16);
    if(v){ S.profile.name=v; save(); renderProfile(); toast("Name saved: "+v); sfx("click"); }
  },
  "pick-char-avatar": arg=>{ S.profile.avatarType="char"; S.profile.avatar=+arg; save(); renderProfile(); sfx("click"); },
  "pick-emoji-avatar": arg=>{ S.profile.avatarType="emoji"; S.profile.avatar=arg; save(); renderProfile(); sfx("click"); },
  "enter-room": arg=>enterRoom(arg),
  "quit-round": ()=>{ toast("Entry fee kept by the harbor. Choose wisely next time!"); renderRooms(); showScreen("rooms"); },
  "pick-crate": arg=>pickCrate(+arg),
  "start-betting": ()=>startBetting(),
  "bid-step": arg=>playerBid((R.bid||0)+ +arg),
  "bid-custom": ()=>{ const v=parseInt($("#customBid").value,10); if(v>0) playerBid(v); else toast("Type a bid amount first."); },
  "bid-allin": ()=>playerBid(S.coins),
  "bid-pass": ()=>{
    if(!R || R.over) return;
    R.passed = true; logBid("<b>You pass.</b> The rivals fight it out.");
    toast("You passed. No money lost."); sfx("click"); renderBetting();
  },
  "collect-item": arg=>decideItem(+arg,"collect"),
  "sell-item": arg=>decideItem(+arg,"sell"),
  "collect-all": ()=>{ R.crate.items.forEach((x,i)=>{ if(!x.decided) decideItem(i,"collect"); }); },
  "sell-all": ()=>{ R.crate.items.forEach((x,i)=>{ if(!x.decided) decideItem(i,"sell"); }); },
  "to-results": ()=>renderResults(),
  "next-crate": ()=>{
    if(!R) { renderRooms(); showScreen("rooms"); return; }
    R.chain++;
    if(S.coins < R.room.entry){
      rescueCheck();
      if(S.coins < R.room.entry){ toast("Not enough coins for another "+R.room.name+" crate."); renderRooms(); showScreen("rooms"); return; }
    }
    enterRoom(R.room.id);
  },
  "collection-filter": arg=>{ collectionFilter=arg; renderCollection(); sfx("click"); },
  "collection-sell": arg=>collectionSell(arg),
  "buy-upgrade": arg=>buyUpgrade(arg),
  "start-repair": arg=>startRepair(arg),
  "repair-hit": ()=>hitRepair(),
  "cancel-repair": ()=>{ stopRepairTimer(); repairTarget=null; renderShop(); showScreen("shop"); }
};

/* ---------------- fit / init ---------------- */
function fitStage(){
  const stage = $("#stage"); if(!stage) return;
  /* visualViewport tracks the truly visible area on phones (browser chrome
     showing/hiding, fullscreen); fall back to innerWidth/innerHeight. */
  const vv = window.visualViewport;
  const vw = (vv && vv.width) || window.innerWidth;
  const vh = (vv && vv.height) || window.innerHeight;
  /* keep UI clear of notches/home indicator via safe-area insets */
  let sat=0,sar=0,sab=0,sal=0;
  try{
    const cs = getComputedStyle(document.documentElement);
    sat = parseFloat(cs.getPropertyValue("--sat"))||0;
    sar = parseFloat(cs.getPropertyValue("--sar"))||0;
    sab = parseFloat(cs.getPropertyValue("--sab"))||0;
    sal = parseFloat(cs.getPropertyValue("--sal"))||0;
  }catch(e){}
  const availW = Math.max(1, vw-sal-sar), availH = Math.max(1, vh-sat-sab);
  const scale = Math.min(availW/1280, availH/720);
  stage.style.left = (sal+availW/2)+"px";
  stage.style.top = (sat+availH/2)+"px";
  stage.style.transform = "translate(-50%,-50%) scale("+scale+")";
  document.body.classList.toggle("portrait", vh > vw);
}
function init(){
  load();
  document.addEventListener("click", e=>{
    const el = e.target.closest("[data-action]");
    if(!el || el.disabled) return;
    const fn = ACTIONS[el.dataset.action];
    if(fn) fn(el.dataset.arg, el, e);
  });
  const crate = $("#inspectCrate");
  const onMove = e=>{
    const rect = crate.getBoundingClientRect();
    const scaleX = 560/rect.width, scaleY = 400/rect.height;
    const cx = (e.touches? e.touches[0].clientX : e.clientX);
    const cy = (e.touches? e.touches[0].clientY : e.clientY);
    moveFlash(clamp((cx-rect.left)*scaleX,0,560), clamp((cy-rect.top)*scaleY,0,400));
  };
  crate.addEventListener("mousemove", onMove);
  crate.addEventListener("touchmove", e=>{ e.preventDefault(); onMove(e); }, {passive:false});
  crate.addEventListener("touchstart", onMove, {passive:true});
  document.addEventListener("keydown", e=>{
    if(currentScreen==="betting" && (e.key===" "||e.key==="Enter")){
      e.preventDefault(); playerBid(minNextBid());
    }
    if(currentScreen==="repair" && e.key===" "){ e.preventDefault(); hitRepair(); }
  });
  window.addEventListener("resize", fitStage);
  window.addEventListener("orientationchange", ()=>{ fitStage(); setTimeout(fitStage,120); setTimeout(fitStage,400); });
  document.addEventListener("fullscreenchange", ()=>{ fitStage(); setTimeout(fitStage,120); });
  if(window.visualViewport) window.visualViewport.addEventListener("resize", fitStage);
  fitStage();
  renderHome();
  showScreen("home");
  if(rescueCheck()){ save(); renderHome(); }
  demoHook();
}
/* screenshot/demo hook: only activates with ?demo=1 (optionally &screen=name).
   Seeds a pretty mid-game state in memory only — never saves. */
function demoHook(){
  try{
    const q = new URLSearchParams(window.location.search);
    if(q.get("demo")!=="1") return;
    document.body.classList.add("demo");
    const screen = q.get("screen")||"home";
    S.coins = 12450; S.level = 5; S.xp = 1250;
    S.profile = {name:"Captain", avatarType:"char", avatar:5};
    S.upgrades = {flash:1,clue:0,radar:0,appraisal:0};
    S.daily.claimed = false;
    const mk = (itemId,condition,value)=>({uid:"demo-"+itemId,itemId,condition,value,fake:false});
    S.collection = [mk(12,92,2500),mk(24,45,700),mk(25,78,450),mk(0,88,600),
      mk(13,95,3000),mk(2,64,900),mk(1,81,550),mk(48,57,200)];
    S.badges = ["first-win","legendary"];
    const room = ROOMS[2];
    const seedRound = ()=>{
      R = newRound(room);
      R.crate = {items:[
        {itemId:12,condition:92,value:2500,fake:false,decided:null},
        {itemId:24,condition:45,value:1200,fake:false,decided:null},
        {itemId:25,condition:78,value:450,fake:false,decided:null}],
        totalValue:4150,
        clues:[CLUE_POOL.heavy,CLUE_POOL.metal,CLUE_POOL.shine],
        hint:CRATE_HINTS[0]};
      R.crateSeed = 3; R.entryPaid = 0; R.inspectLeft = 15;
    };
    if(screen==="home"){ renderHome(); showScreen("home"); }
    else if(screen==="rooms"){ renderRooms(); showScreen("rooms"); }
    else if(screen==="profile"){ renderProfile(); showScreen("profile"); }
    else if(screen==="collection"){ renderCollection(); showScreen("collection"); }
    else if(screen==="shop"||screen==="repair"){ selectedRepairUid = "demo-24"; renderShop(); showScreen("shop"); }
    else if(screen==="choose"){ seedRound(); R.entryPaid = room.entry; renderChoose(); showScreen("choose"); }
    else if(screen==="inspect"){
      seedRound(); renderInspect(); showScreen("inspect");
      R.crate.clues.forEach((c,i)=>{ clueCooldown = 0; revealClue(); });
      moveFlash(320,200);
    }
    else if(screen==="betting"){
      seedRound(); setupAuction();
      R.bid = 1250; R.leader = "rex"; R.goingStage = 1; R.goingLeft = 1400;
      const bids = {rex:1250,mia:1100,tom:950,zara:800};
      R.rivals.forEach(r=>{ r.lastBid = bids[r.def.id]||0; r.entered = true; });
      renderBettingScreen(); showScreen("betting"); renderGoing();
    }
    else if(screen==="reveal"){
      seedRound(); R.won = true; R.soldPrice = 1250; renderReveal();
    }
    else if(screen==="results"){
      seedRound(); R.won = true; R.soldPrice = 1250; R.soldBack = 4150;
      R.crate.items.forEach(x=>x.decided="sell"); renderResults();
    }
    else if(screen==="howto"){ showScreen("howto"); }
    else if(screen==="repairgame"){
      startRepair("demo-24"); stopRepairTimer();
      const n = $("#repairNeedle"); if(n) n.style.left = "54%";
    }
    renderTop();
  }catch(e){ /* demo hook must never break the game */ }
}
if(typeof document!=="undefined" && document.getElementById("stage")) init();

/* node test hooks (ignored in browser) */
if(typeof module!=="undefined" && module.exports){
  module.exports = {ITEMS,ROOMS,RIVALS,UPGRADES,BADGES,ACTIONS,
    genCrate,rivalMaxBid,repairQuote,applyRepair,defaultState,
    getState:()=>S,setState:s=>{S=s;},getRound:()=>R,setRound:r=>{R=r;},
    newRound,setupAuction,auctionTick,placeBid,playerBid,finishAuction,
    enterRoom,pickCrate,decideItem,sellPrice,addXp,xpForLevel,
    claimDaily,claimQuest,collectionSell,buyUpgrade,checkSets,rollDaily,
    setRng:f=>{RNG=f;},minNextBid};
}
