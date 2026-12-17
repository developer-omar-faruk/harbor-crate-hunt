// DOM-stub flow tests for Harbor Crate Hunt (visual rebuild must keep logic working)
const fs = require("fs");
const DIR = process.env.HOME + "/workspace/goals/game-02-second-browser-game-concept/files/harbor-crate-hunt-game/";
function makeEl(){
  const el = { style:{setProperty(){}}, dataset:{}, children:[], textContent:"", innerHTML:"", value:"", disabled:false,
    classList:{ _s:new Set(), add(c){this._s.add(c)}, remove(c){this._s.delete(c)},
      toggle(c,f){ f?this._s.add(c):this._s.delete(c) }, contains(c){return this._s.has(c)} },
    querySelectorAll:()=>[], querySelector:()=>makeEl(), closest:()=>null,
    insertAdjacentHTML(){}, appendChild(){}, remove(){}, addEventListener(){},
    getBoundingClientRect:()=>({left:0,top:0,width:560,height:400}),
    setProperty(){}, focus(){} };
  return el;
}
const els = {};
global.document = {
  querySelector: s => els[s] || (els[s]=makeEl()),
  querySelectorAll: () => [],
  getElementById: () => null,           // prevent init()
  createElement: () => makeEl(),
  addEventListener(){}, body: makeEl(),
};
global.window = { innerWidth:1280, innerHeight:720, addEventListener(){}, location:{search:""} };
const store = {};
global.localStorage = { getItem:k=>store[k]||null, setItem:(k,v)=>{store[k]=v}, removeItem:k=>{delete store[k]} };

const G = require(DIR+"game.js");
let pass=0, fail=0;
const t = (name, cond) => { cond ? pass++ : (fail++, console.log("FAIL:", name)); };

// data
t("60 items", G.ITEMS.length===60);
t("5 categories x12", ["vehicles","computers","phones","audio","cameras"].every(c=>G.ITEMS.filter(i=>i.cat===c).length===12));
t("4 rooms", G.ROOMS.length===4);
t("5 rivals", G.RIVALS.length===5);
t("4 upgrades", G.UPGRADES.length===4);
t("10 badges", G.BADGES.length===10);

// every data-action in HTML + JS templates has a handler
const src = fs.readFileSync(DIR+"index.html","utf8") + fs.readFileSync(DIR+"game.js","utf8");
const actions = [...new Set([...src.matchAll(/data-action="([a-z-]+)"/g)].map(m=>m[1]))];
t("all data-actions handled ("+actions.length+")", actions.every(a=>typeof G.ACTIONS[a]==="function"));
t("save key unchanged", src.includes('"harbor-crate-hunt-v3"'));
t("no external urls", !/https?:\/\//.test(fs.readFileSync(DIR+"index.html","utf8")+fs.readFileSync(DIR+"styles.css","utf8")));

// crate generation across rooms
let countsOk=true, cluesOk=true, valuesOk=true;
for(const room of G.ROOMS) for(let i=0;i<120;i++){
  const c = G.genCrate(room);
  if(c.items.length<3||c.items.length>6) countsOk=false;
  if(c.clues.length<2||c.clues.length>4) cluesOk=false;
  if(c.totalValue!==c.items.reduce((a,x)=>a+x.value,0)) valuesOk=false;
  if(c.items.some(x=>x.condition<20||x.condition>100)) valuesOk=false;
}
t("crate item counts 3-6", countsOk);
t("clue counts 2-4", cluesOk);
t("crate values consistent", valuesOk);

// full round: enter -> pick -> auction -> win -> reveal decide
let S = G.defaultState(); S.coins=20000; S.level=5; G.setState(S);
t("enter room", G.enterRoom("dockside")===true);
t("entry fee deducted", G.getState().coins===19900);
G.pickCrate(0);
let R = G.getRound();
t("crate picked", !!R.crate && R.crate.items.length>=3);
G.setupAuction();
t("rivals seated", R.rivals.length===3);
t("rival max bids positive", R.rivals.every(r=>r.max>0));
G.playerBid(50);
t("player leads", R.leader==="you" && R.bid===50);
G.playerBid(60);
t("cannot outbid self", R.bid===50);
for(let i=0;i<400 && !R.over;i++) G.auctionTick(100);
t("auction finishes", R.over===true);
t("sold price set if won", !R.won || R.soldPrice===R.bid);

// force a win + reveal decisions
S = G.defaultState(); S.coins=20000; S.level=5; G.setState(S);
G.enterRoom("dockside"); G.pickCrate(1); R = G.getRound();
G.setupAuction(); R.rivals.forEach(r=>{r.max=10; r.out=true;});
G.playerBid(100);
for(let i=0;i<200 && !R.over;i++) G.auctionTick(100);
t("forced win", R.won===true);
const coinsAfterWin = G.getState().coins;
G.decideItem(0,"collect");
t("collect adds to collection", G.getState().collection.length===1);
G.decideItem(1,"sell");
t("sell adds coins", G.getState().coins>coinsAfterWin);
const decidedBefore = R.decidedCount;
G.decideItem(1,"sell");
t("double-decide blocked", R.decidedCount===decidedBefore);
G.ACTIONS["collect-all"]();
t("collect-all decides rest", R.decidedCount===R.crate.items.length);

// pass path
S = G.defaultState(); S.coins=20000; G.setState(S);
G.enterRoom("dockside"); G.pickCrate(2); R=G.getRound(); G.setupAuction();
G.ACTIONS["bid-pass"]();
t("pass flag", R.passed===true);
for(let i=0;i<600 && !R.over;i++) G.auctionTick(100);
t("auction ends after pass", R.over===true && R.won===false);
t("pass keeps coins (entry only)", G.getState().coins===19900);

// locked room + insufficient coins
S = G.defaultState(); G.setState(S);
t("vault locked at level1", G.enterRoom("vault")===false);
S.coins=50; const _d=new Date(); S.rescueUsedDate=_d.getFullYear()+"-"+(_d.getMonth()+1)+"-"+_d.getDate(); t("cannot afford entry", G.enterRoom("dockside")===false);

// repair math
const inst = {itemId:24, condition:45, value:700, fake:false};
const q = G.repairQuote(inst);
t("repair quote sane", q.cost>0 && q.perfectValue>700);
const res = G.applyRepair(inst, 1);
t("perfect repair raises value+condition", res.newValue===q.perfectValue && inst.condition===100);
const inst2 = {itemId:24, condition:45, value:700, fake:false};
G.applyRepair(inst2, 0.1);
t("rough repair small gain", inst2.value>700 && inst2.value<q.perfectValue);

// upgrades / daily / quest / collection sell / sell-all
S = G.defaultState(); S.coins=10000; G.setState(S);
G.buyUpgrade("flash");
t("buy upgrade", S.upgrades.flash===1 && S.coins===9200);
G.rollDaily();
const c0=S.coins; G.claimDaily();
t("daily claim pays", S.coins>c0 && S.daily.claimed===true);
const c1=S.coins; G.claimDaily();
t("daily double-claim blocked", S.coins===c1);
S.daily.questWins=2; G.claimQuest();
t("quest pays 800", S.coins===c1+800);
S.collection=[{uid:"a",itemId:12,condition:90,value:2500,fake:false},{uid:"b",itemId:25,condition:80,value:450,fake:false}];
G.collectionSell("a");
t("collection sell", S.collection.length===1);
const c2=S.coins; G.ACTIONS["collection-sell-all"]();
t("collection sell-all", S.collection.length===0 && S.coins>c2);

// xp / levels / sets
S = G.defaultState(); G.setState(S);
t("xp curve", G.xpForLevel(1)===400 && G.xpForLevel(5)===1800);
G.addXp(500);
t("level up", S.level===2);
S.collection = G.ITEMS.filter(i=>i.cat==="vehicles").map(i=>({uid:"u"+i.id,itemId:i.id,condition:90,value:100,fake:false}));
const c3=S.coins; G.checkSets();
t("set bonus +5000", S.coins===c3+5000 && S.setsClaimed.includes("vehicles"));

// all-in / custom bid guards
S = G.defaultState(); S.coins=300; G.setState(S);
G.enterRoom("dockside"); G.pickCrate(0); R=G.getRound(); G.setupAuction();
G.playerBid(99999);
t("overbid blocked", R.bid===0);
G.ACTIONS["bid-allin"]();
t("all-in bids remaining coins", R.bid===200 && R.leader==="you");

// save round-trip shape
t("default state shape", (()=>{const d=G.defaultState();
  return d.v===2 && d.coins===5000 && Array.isArray(d.collection) && d.profile.avatar===5;})());

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail?1:0);
