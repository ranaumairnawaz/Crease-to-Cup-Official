















































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};


function rc(key,d){var R=TC.Remote;return R&&typeof R.get==='function'?R.get(key,d):d;}
var ON=rc('coins_on',true)!==false;
var RATES={
mission:rc('coins_mission',10),last:rc('coins_mission_last',20),open:rc('coins_open',10),welcome:rc('coins_welcome',60),
s3:rc('coins_streak3',20),s5:rc('coins_streak5',30),s7:rc('coins_streak7',100)
};
var PRICES={plain:rc('coins_price_plain',150),styled:rc('coins_price_styled',500),glow:rc('coins_price_glow',1500),legend:rc('coins_price_legend',4000),

fun:rc('coins_price_helmet_fun',1000),silly:rc('coins_price_helmet_silly',2500),hlegend:rc('coins_price_helmet_legend',5000)};

var FULL_DAY=Math.max(1,RATES.mission*2+RATES.last+RATES.open);

var DOUBLE={on:rc('coins_double_on',true)!==false,cap:rc('coins_double_cap',0)};

var QUICK={cap:rc('coins_quick_cap',30)};







function quickWorth(f){
f=f||{};
var k=f.kind,ov=Math.max(0,Math.floor(Number(f.overs)||0)),base=0,win=0,feat=0;
if(k==='daily'){base=2;feat=Math.max(0,Math.min(3,Math.floor(Number(f.stars)||0)));}
else if(k==='dsmash'){base=2;feat=f.medal==='gold'?3:f.medal==='silver'?2:f.medal==='bronze'?1:0;}
else if(k==='chase'||k==='batbowl'||k==='superover'){
base=Math.floor(Math.max(0,Number(f.balls)||0)/10);
if(f.won)win=k==='superover'?1:k==='batbowl'?(ov>=3?3:2):ov<=2?1:ov<=5?3:4;
feat=k==='chase'&&f.fifty?3:k==='batbowl'&&f.allOut?1:0;
}
return{n:base+win+feat,base:base,win:win,feat:feat};
}
var KEY='tonk.coins.v1',DAY_MS=86400000,KEEP_DAYS=40,SET_BACK_DAYS=2,MAX_BAL=9999999;
var SLOTS={bat:1,bowl:1,field:1,career:1};
var RELEASE= !!root.TC_RELEASE;


var TIERS=[
{id:'free',name:'CLASSIC'},
{id:'plain',name:'PLAIN'},
{id:'styled',name:'STYLED'},
{id:'glow',name:'GLOW'},
{id:'legend',name:'LEGENDARY'},
{id:'exclusive',name:'EXCLUSIVE'},

{id:'fun',name:'FUN'},
{id:'silly',name:'SILLY'},
{id:'hlegend',name:'LEGENDARY'}
];
var HELMET_TIERS=['free','fun','silly','hlegend'];
var HELMET_CLASSIC='helmet_classic';
var TIER_NAME={};
TIERS.forEach(function(t){TIER_NAME[t.id]=t.name;});

var ITEMS=[
{id:'classic',name:'CLASSIC',tier:'free',line:'Cream wood, navy and red bands. The ground\'s own.'},
{id:'navy',name:'CLUB NAVY',tier:'plain',line:'Navy wood with cream bands.'},
{id:'lime',name:'LIME',tier:'plain',line:'Easy to pick out from the far end.'},
{id:'scarlet',name:'SCARLET',tier:'plain',line:'A bright red target for every bowler.'},
{id:'sky',name:'SKY BLUE',tier:'plain',fresh:true,line:'Sky blue wood with white bands.'},
{id:'hoops',name:'HOOPS',tier:'styled',line:'Red and cream hoops, top to bottom.'},
{id:'walnut',name:'WALNUT',tier:'styled',line:'Dark walnut grain with brass bands.'},
{id:'candy',name:'CANDY CANE',tier:'styled',fresh:true,line:'Red and white, twisted all the way up.'},
{id:'neon',name:'NEON',tier:'glow',line:'Pink tube light. Best at a night game.'},
{id:'laser',name:'LASER',tier:'glow',line:'Cyan beams, and the bails glow too.'},
{id:'violet',name:'ULTRAVIOLET',tier:'glow',fresh:true,line:'Purple tube light that hums at night.'},
{id:'flame',name:'FLAME',tier:'legend',line:'Fire colours that flicker all match.'},
{id:'gold',name:'GOLD',tier:'legend',line:'Polished gold that catches the light.'},
{id:'aurora',name:'AURORA',tier:'legend',fresh:true,line:'Green at the foot, purple at the top. It glows.'},

{id:'dayone',name:'DAY ONE',tier:'exclusive',grant:'prereg',line:'For the players who signed up before launch.'},


{id:HELMET_CLASSIC,kind:'helmet',name:'CLASSIC',tier:'free',line:'Your team\'s own helmet. Never out of style.'},
{id:'helmet_melon',kind:'helmet',name:'WATERMELON',tier:'fun',line:'Striped rind, a red peak, the seeds and all.'},
{id:'helmet_cone',kind:'helmet',name:'TRAFFIC CONE',tier:'fun',line:'Orange, white bands, a cone on top. Watch your step.'},
{id:'helmet_shark',kind:'helmet',name:'SHARK',tier:'fun',line:'Grey, a fin on top and teeth on the peak.'},

{id:'helmet_bee',kind:'helmet',name:'BUMBLEBEE',tier:'fun',fresh:true,line:'Yellow and black hoops, two feelers and little wings.'},
{id:'helmet_prop',kind:'helmet',name:'PROPELLER',tier:'fun',fresh:true,line:'Four bright quarters and a propeller on top.'},
{id:'helmet_teapot',kind:'helmet',name:'TEAPOT',tier:'silly',line:'A lid knob on top and a spout at the side.'},
{id:'helmet_astro',kind:'helmet',name:'ASTRONAUT',tier:'silly',line:'Space white with a gold visor. One small step.'},
{id:'helmet_dino',kind:'helmet',name:'DINOSAUR',tier:'silly',line:'Green, with a row of spikes down the back.'},
{id:'helmet_viking',kind:'helmet',name:'VIKING',tier:'silly',fresh:true,line:'Steel grey, a studded band and two big horns.'},
{id:'helmet_duck',kind:'helmet',name:'RUBBER DUCK',tier:'hlegend',line:'Yellow, an orange beak and two eyes. Quack.'},
{id:'helmet_crown',kind:'helmet',name:'GOLDEN CROWN',tier:'hlegend',line:'Gold, with a crown on top. Bat like a king.'},
{id:'helmet_unicorn',kind:'helmet',name:'UNICORN',tier:'hlegend',fresh:true,line:'White, a gold horn and a rainbow mane.'}
];






var LOCKER=[

{id:'helmet_e_fifty',kind:'helmet',name:'FIRST FIFTY',group:'bat',finish:'STRIPE',line:'Navy, one white stripe front to back.'},
{id:'helmet_e_ton',kind:'helmet',name:'FIRST HUNDRED',group:'bat',finish:'TWIN STRIPE',line:'Maroon with two silver stripes.'},
{id:'helmet_e_tons10',kind:'helmet',name:'TEN TONS',group:'bat',finish:'CHROME',line:'Polished chrome with a navy band.'},
{id:'helmet_e_double',kind:'helmet',name:'DOUBLE HUNDRED',group:'bat',finish:'CARBON',line:'Carbon weave with a red stripe.'},
{id:'helmet_e_triple',kind:'helmet',name:'TRIPLE HUNDRED',group:'bat',finish:'GOLD',line:'Gold, with three white stars across the front.'},
{id:'helmet_e_sixes',kind:'helmet',name:'SIX HITTER',group:'bat',finish:'FLAMES',line:'Black with flames up the sides.'},
{id:'helmet_e_10k',kind:'helmet',name:'TEN THOUSAND',group:'bat',finish:'SILVER',line:'Silver with blue pinstripes.'},
{id:'stumps_e_tons25',name:'TWENTY-FIVE TONS',group:'bat',finish:'CHROME',line:'Chrome with navy bands.'},
{id:'stumps_e_150',name:'BIG HUNDRED',group:'bat',finish:'HOOPS',line:'Sky blue and white hoops.'},
{id:'stumps_e_power',name:'POWER',group:'bat',finish:'SPIRAL',line:'Red and black, twisted like a barber\'s pole.'},
{id:'stumps_e_1000',name:'THOUSAND-RUN SEASON',group:'bat',finish:'RINGS',line:'Bottle green with a lime ring near the top.'},

{id:'helmet_e_1000',kind:'helmet',name:'FIRST THOUSAND',group:'bat',finish:'DIAMONDS',line:'Green with navy diamonds.'},
{id:'stumps_e_carry',name:'CARRIED THE BAT',group:'bat',finish:'DIPPED',line:'Cream wood dipped in navy at the foot.'},

{id:'stumps_e_fivefor',name:'FIVE-FOR',group:'bowl',finish:'RINGS',line:'White with five red rings, one a wicket.'},
{id:'stumps_e_100w',name:'HUNDRED WICKETS',group:'bowl',finish:'BANDS',line:'Maroon with silver bands.'},
{id:'helmet_e_300w',kind:'helmet',name:'THREE HUNDRED WICKETS',group:'bowl',finish:'CHROME',line:'Forest green with chrome hoops.'},
{id:'stumps_e_hattrick',name:'HAT-TRICK',group:'bowl',finish:'RINGS',line:'Three thick red rings, one a wicket.'},
{id:'helmet_e_hats3',kind:'helmet',name:'THREE HAT-TRICKS',group:'bowl',finish:'STARS',line:'Red, with three white stars across the front.'},
{id:'helmet_e_ten',kind:'helmet',name:'TEN IN A MATCH',group:'bowl',finish:'SASH',line:'Purple with a white sash.'},
{id:'stumps_e_bowled3',name:'KNOCKED OVER',group:'bowl',finish:'STRIPES',line:'Cream and navy stripes down the wood.'},
{id:'helmet_e_50w',kind:'helmet',name:'FIFTY WICKETS',group:'bowl',finish:'BRONZE',line:'Bronze with a navy band.'},
{id:'helmet_e_allround',kind:'helmet',name:'ALL-ROUNDER',group:'bowl',finish:'LIGHTNING',line:'Black with a yellow lightning bolt down each side.'},

{id:'helmet_e_keeper',kind:'helmet',name:'HUNDRED BEHIND',group:'field',finish:'QUARTERS',line:'Orange and black quarters.'},
{id:'stumps_e_catches',name:'SAFE HANDS',group:'field',finish:'HOOPS',line:'Glove orange with white hoops.'},
{id:'stumps_e_direct',name:'DIRECT HITS',group:'field',finish:'CHROME',line:'Steel blue chrome, the bails bright.'},
{id:'helmet_e_ct50',kind:'helmet',name:'FIFTY CATCHES',group:'field',finish:'SPOTS',line:'Red with white spots.'},

{id:'helmet_e_cap',kind:'helmet',name:'CAPPED',group:'career',finish:'TEAM',line:'Your team\'s own colours with a white star.'},
{id:'helmet_e_caps50',kind:'helmet',name:'FIFTY CAPS',group:'career',finish:'SILVER',line:'Navy with a silver band and a star.'},
{id:'helmet_e_caps100',kind:'helmet',name:'HUNDRED CAPS',group:'career',finish:'GOLD',line:'Gold with a navy band and a gold star.'},
{id:'helmet_e_captain',kind:'helmet',name:'THE CAPTAIN',group:'career',finish:'BADGE',line:'White with a big C on the front.'},
{id:'helmet_e_wc',kind:'helmet',name:'WORLD CHAMPION',group:'career',finish:'STAR',line:'Royal blue with one big star.'},
{id:'helmet_e_no1',kind:'helmet',name:'NUMBER ONE',group:'career',finish:'CROWN',line:'Purple with a silver crown on top.'},
{id:'helmet_e_hof',kind:'helmet',name:'HALL OF FAME',group:'career',finish:'HALO',line:'Black with a silver halo over it.'},
{id:'stumps_e_pots',name:'SERIES MAN',group:'career',finish:'STRIPES',line:'Navy with silver stripes down the wood.'},
{id:'stumps_e_rival',name:'RIVAL BEATEN',group:'career',finish:'HALVES',line:'Half red, half blue. You won.'},
{id:'stumps_e_rivallost',name:'RIVALRY LOST',group:'career',finish:'FADED',line:'Faded grey wood with a black ring.'},

{id:'helmet_e_mgr10',kind:'helmet',name:'TEN SEASONS',group:'mgr',finish:'TWEED',line:'Brown tweed, like the manager\'s coat.'},
{id:'stumps_e_mgr100',name:'HUNDRED WINS',group:'mgr',finish:'BRONZE',line:'Bronze from top to bottom.'},
{id:'helmet_e_mgr50',kind:'helmet',name:'WINNING HABIT',group:'mgr',finish:'HALVES',line:'Navy and sky blue halves.'},
{id:'stumps_e_title',name:'CHAMPIONS',group:'mgr',finish:'SILVER',line:'Silver with sky blue hoops.'},
{id:'stumps_e_promo',name:'GOING UP',group:'mgr',finish:'SPIRAL',line:'Green and white, spiralling up.'},
{id:'helmet_e_mgrdbl',kind:'helmet',name:'THE DOUBLE',group:'mgr',finish:'CHEVRONS',line:'Claret and cream chevrons.'},
{id:'helmet_e_unbeaten',kind:'helmet',name:'THE INVINCIBLES',group:'mgr',finish:'GOLD',line:'Gold with a black band round it.'},
{id:'stumps_e_academy',name:'HOME GROWN',group:'mgr',finish:'STRIPES',line:'Green and cream stripes down the wood.'},

{id:'helmet_e_streak30',kind:'helmet',name:'THIRTY DAYS',group:'modes',finish:'SUNRISE',line:'Orange at the rim, yellow at the top.'},
{id:'stumps_e_stars',name:'FULL MARKS',group:'modes',finish:'CHECKS',line:'Black and white checks.'},
{id:'helmet_e_smash',kind:'helmet',name:'BRUTAL SMASH',group:'modes',finish:'FLAMES',line:'Black with pink flames.'},
{id:'stumps_e_cup',name:'CUP WINNERS',group:'modes',finish:'RINGS',line:'Royal blue with three white rings.'},
{id:'stumps_e_long6',name:'120 METRES',group:'modes',finish:'GLOW',line:'Lime green that glows.'},
{id:'stumps_e_pnp',name:'PASS AND PLAY',group:'modes',finish:'RAINBOW',line:'Every colour, bottom to top.'},
{id:'stumps_e_streak7',name:'SEVEN DAYS',group:'modes',finish:'RINGS',line:'Cream with seven thin orange rings.'},
{id:'stumps_e_100m',name:'HUNDRED METRES',group:'modes',finish:'ZIGZAG',line:'Sky blue and navy zigzags.'},

{id:'helmet_cheater',kind:'helmet',name:'CHEATER',group:'joke',finish:'STRIPES',grant:'cheat',line:'Black and white prison stripes. You know what you did.'},
{id:'stumps_cheater',name:'CHEATER',group:'joke',finish:'STRIPES',grant:'cheat',line:'Prison stripes on every stump. You know what you did.'},
{id:'stumps_e_duck',name:'DUCK',group:'joke',finish:'DUCK',line:'Duck yellow with an orange tip.'},
{id:'stumps_e_hitwkt',name:'HIT WICKET',group:'joke',finish:'CRACKED',line:'Cream wood with a crack down it.'},
{id:'helmet_e_leave',kind:'helmet',name:'WELL LEFT',group:'joke',finish:'PLAIN',line:'Plain grey. Nothing to see here.'},

{id:'helmet_c_lasttour',kind:'helmet',name:'ONE LAST TOUR',group:'challenge',finish:'BAND',line:'Charcoal with an amber band and a star.'},
{id:'stumps_c_eleven',name:'NUMBER ELEVEN',group:'challenge',finish:'RINGS',line:'Cream wood with two navy rings at the foot: one, one.'},
{id:'stumps_c_recall',name:'RECALLED',group:'challenge',finish:'FADE',line:'Grey at the foot, red at the top: back in the side.'},
{id:'stumps_c_province',name:'PROVINCE PRO',group:'challenge',finish:'STRIPES',line:'Bottle green with cream stripes down the wood.'},
{id:'helmet_c_skipper',kind:'helmet',name:'SKIPPER',group:'challenge',finish:'BADGE',line:'Royal blue with a white stripe and a C.'},
{id:'stumps_c_late',name:'LATE STARTER',group:'challenge',finish:'DUSK',line:'Dusk colours, bottom to top: you started late.'},
{id:'helmet_c_wonder',kind:'helmet',name:'WONDERKID',group:'challenge',finish:'STRIPES',line:'White with twin lime stripes.'},

{id:'helmet_c_prodigy',kind:'helmet',name:'CHOSEN PRODIGY',group:'challenge',finish:'STRIPE',line:'Black with a gold stripe and a gold peak.'},

{id:'helmet_s_tests',kind:'helmet',name:'TEST SWEATER',group:'season',finish:'SWEATER',line:'Cream, with the maroon and navy bands of a Test sweater.'}
];
LOCKER.forEach(function(it){if(!it.grant)it.grant='earned';it.tier=it.grant==='cheat'?'joke':'earned';it.locker=true;});
TIERS.push({id:'earned',name:'EARNED'},{id:'joke',name:'JOKE'});
TIER_NAME.earned='EARNED';TIER_NAME.joke='JOKE';
var LOCKER_GROUPS=[
{id:'bat',name:'PRO BATTING'},{id:'bowl',name:'PRO BOWLING'},{id:'field',name:'KEEPING AND FIELDING'},
{id:'career',name:'PRO CAREER'},{id:'mgr',name:'MANAGER CAREER'},{id:'modes',name:'QUICK PLAY AND MODES'},
{id:'challenge',name:'CAREER CHALLENGES'},{id:'season',name:'SEASONS'},{id:'joke',name:'THE JOKE ONES'}
];
function kindOfItem(it){return it&&it.kind==='helmet'?'helmet':'stumps';}


function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function num(v,d){v=Number(v);return isFinite(v)?v:d;}
function int(v,d,lo,hi){v=Math.floor(num(v,d));return Math.max(lo,Math.min(hi,v));}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function parse(s){if(typeof s!=='string'|| !s)return null;try{return JSON.parse(s);}catch(e){return null;}}
function isDay(d){return typeof d==='number'&&isFinite(d)&&Math.floor(d)===d&&d>=0&&d<1e6;}


function create(opts){
opts=opts||{};
var clock=typeof opts.now==='function'?opts.now:function(){return Date.now();};
var on=opts.on!==undefined?opts.on!==false:ON;
var R=opts.rates||RATES,PR=opts.prices||PRICES,DB=opts.double||DOUBLE,QK=opts.quick||QUICK,LIST=opts.items||ITEMS,FULL=Math.max(1,R.mission*2+R.last+R.open);
var BY={},LK=opts.locker||LOCKER;
LIST.forEach(function(it){BY[it.id]=it;});
LK.forEach(function(it){BY[it.id]=it;});
var listeners=[],S=null;

function saves(){var Sv=opts.saves!==undefined?opts.saves:TC.Saves;return Sv&&typeof Sv.getItem==='function'?Sv:null;}
function events(){var E=opts.events!==undefined?opts.events:TC.Events;return E&&typeof E.emit==='function'?E:null;}
function emit(what){listeners.slice().forEach(function(fn){try{fn({t:'change',what:what});}catch(e){}});}
function tell(name,o){var E=events();if(E){try{E.emit(name,o);}catch(e){}}}


function savesReady(){
var Sv=saves();
if(!Sv||typeof Sv.status!=='function')return true;
var st=null;
try{st=Sv.status();}catch(e){st=null;}
return!st||st.phase==='ready'||st.mode==='idb'||st.mode==='ls';
}


function tzOff(ms){return typeof opts.tzMin==='number'?opts.tzMin:new Date(ms).getTimezoneOffset();}
function dayOf(ms){return Math.floor((ms-tzOff(ms)*60000)/DAY_MS);}
function today(now){
var t=num(now,num(clock(),0)),d=dayOf(t),s=st();

if(s&&s.hd>d&&s.hd-d<=SET_BACK_DAYS)d=s.hd;
return d;
}


function fresh(){return{v:1,bal:0,got:0,spent:0,own:{},eq:'classic',heq:HELMET_CLASSIC,goal:null,seen:{},hd: -1,first: -1,d:{}};}

function isFree(id){return has(BY,id)&&BY[id].tier==='free';}
function isKind(id,kind){return has(BY,id)&&kindOfItem(BY[id])===kind;}
function classicOf(kind){return kind==='helmet'?HELMET_CLASSIC:'classic';}
function clean(o){
var n=fresh();
if(!isObj(o))return n;
n.bal=int(o.bal,0,0,MAX_BAL);n.got=int(o.got,0,0,1e9);n.spent=int(o.spent,0,0,1e9);
if(isObj(o.own))for(var k in o.own)if(has(o.own,k)&&has(BY,k)&&BY[k].tier!=='free')n.own[k]=int(o.own[k],0,0,1e6);
n.eq=typeof o.eq==='string'&&isKind(o.eq,'stumps')&&(o.eq==='classic'||has(n.own,o.eq))?o.eq:'classic';

n.heq=typeof o.heq==='string'&&isKind(o.heq,'helmet')&&(isFree(o.heq)||has(n.own,o.heq))?o.heq:HELMET_CLASSIC;
n.goal=typeof o.goal==='string'&&has(BY,o.goal)&&BY[o.goal].tier!=='free'&& !BY[o.goal].grant&& !has(n.own,o.goal)?o.goal:null;
if(isObj(o.seen))for(var s in o.seen)if(has(o.seen,s)&&has(BY,s))n.seen[s]=1;
n.hd=int(o.hd,-1,-1,1e6);n.first=int(o.first,-1,-1,1e6);
if(isObj(o.d)){
for(var dk in o.d){
if(!has(o.d,dk)|| !/^\d{1,6}$/.test(dk)|| !isObj(o.d[dk]))continue;
var row={},any=false;
for(var kk in o.d[dk])if(has(o.d[dk],kk)&& /^(o|s|x|qp|m:(bat|bowl|field|career))$/.test(kk)){row[kk]=int(o.d[dk][kk],0,0,1e5);any=true;}
if(any)n.d[dk]=row;
}
}
return n;
}
function load(){
var Sv=saves(),a=null;
try{a=parse(Sv?Sv.getItem(KEY):null);}catch(e){a=null;}
S=clean(a);
S.q=isObj(a)?int(a.q,0,0,1e9):0;
return S;
}
function st(){if(!S){if(!savesReady())return null;load();}return S;}
function save(){
var s=st();
if(!s)return false;
s.q=(s.q||0)+1;
var Sv=saves();
try{if(Sv)return Sv.setItem(KEY,JSON.stringify(s))!==false;}catch(e){}
return false;
}

function prune(s){for(var k in s.d)if(has(s.d,k)&&Number(k)<s.hd-KEEP_DAYS)delete s.d[k];}


function bonusAt(k){
k=Math.floor(num(k,0));
if(k<1)return 0;
var pos=((k-1)%7)+1;
return pos===3?R.s3:pos===5?R.s5:pos===7?R.s7:0;
}
function worth(source,o){
if(!on)return 0;
o=o||{};
if(source==='mission')return o.last?R.last:R.mission;
if(source==='open')return R.open;
if(source==='welcome')return R.welcome;
if(source==='streak')return bonusAt(o.n);
if(source==='double')return doubleWorth(o.day);
if(source==='quick')return quickLeft(o.day,Math.floor(num(o.n,0)));
return 0;
}

function doubleWorth(day){
var s=st(),row=s&&isDay(day)?s.d[String(day)]:null,t=0;
if(!on|| !DB.on|| !row||has(row,'x'))return 0;
for(var k in row)if(has(row,k)&&k!=='x')t+=row[k];
var cap=Math.floor(num(DB.cap,0));
return cap>0?Math.min(cap,t):t;
}

function quickCap(){return Math.max(0,Math.floor(num(QK.cap,30)));}
function quickDay(day){var s=st(),row=s&&isDay(day)?s.d[String(day)]:null;return row&&has(row,'qp')?row.qp:0;}
function quickLeft(day,n){return on?Math.max(0,Math.min(Math.max(0,n),quickCap()-quickDay(day))):0;}

function quickToday(day){if(!isDay(day))day=today();var n=quickDay(day),c=quickCap();return{n:n,cap:c,capped:c>0?n>=c:true};}

function keyOf(source,o){
if(source==='open'||source==='welcome')return'o';
if(source==='streak')return's';
if(source==='double')return'x';
if(source==='quick')return'qp';
if(source==='mission')return o&&typeof o.slot==='string'&&has(SLOTS,o.slot)?'m:'+o.slot:null;
return null;
}
function earn(source,o){
o=o||{};
if(!on)return{ok:false,why:'off'};
if(source!=='mission'&&source!=='open'&&source!=='welcome'&&source!=='streak'&&source!=='double'&&source!=='quick')return{ok:false,why:'source'};
var s=st();
if(!s)return{ok:false,why:'loading'};
var day=o.day;
if(!isDay(day))return{ok:false,why:'day'};
var key=keyOf(source,o);
if(!key)return{ok:false,why:'slot'};

var repaired=false;
var row=s.d[String(day)];

if(source==='double'){if(!row)return{ok:false,why:'none'};}
else if(day<s.hd){if(s.hd-day<=SET_BACK_DAYS)return{ok:false,why:'clock'};repaired=true;}

var quick=source==='quick';
if(!quick&&row&&has(row,key))return{ok:false,why:'paid'};
var n=int(worth(source,o),0,0,1e5);
if(quick&& !(n>0))return{ok:false,why:o.n>0?'cap':'none',qp:quickToday(day)};
if(!(n>0))return{ok:false,why:'none'};
var from=s.bal;
s.bal=Math.min(MAX_BAL,s.bal+n);
s.got+=n;
if(!row)row=s.d[String(day)]={};
row[key]=quick?(row[key]||0)+n:n;
s.hd=repaired?day:Math.max(s.hd,day);
if(s.first<0||day<s.first)s.first=day;
prune(s);
save();
emit('earn');
tell('coins:earned',{source:source,n:n,bal:s.bal});
if(quick)return{ok:true,n:n,bal:s.bal,from:from,asked:Math.floor(num(o.n,0)),qp:quickToday(day)};
return{ok:true,n:n,bal:s.bal,from:from};
}
function paid(day,key){var s=st(),row=s&&s.d[String(day)];return row&&has(row,key)?row[key]:0;}
function earnedOn(day){var s=st(),row=s&&s.d[String(day)],t=0;if(row)for(var k in row)if(has(row,k))t+=row[k];return t;}


function rate(now){
var s=st(),d=today(now),t=0,n=0;
if(!s||s.first<0)return FULL;
for(var i=0;i<7;i++){var e=earnedOn(d-i);if(e>0){t+=e;n++;}}
return n>=3?Math.max(1,Math.round(t/n)):FULL;
}
function daysTo(need,now){need=Math.max(0,num(need,0));return need<=0?0:Math.ceil(need/rate(now));}
function nextBonus(sk){
sk=sk||{};
var n=int(sk.n,0,0,1e5),done=sk.doneToday===true,alive=sk.alive!==false&&n>0;
var start=done||alive?n+1:1,off=done?1:0;
for(var k=start;k<start+7;k++){var b=bonusAt(k);if(b>0&&on)return{day:k,n:b,inDays:k-start+off};}
return null;
}


function priceOf(id){var it=BY[id];if(!it||it.tier==='free'||it.grant)return 0;return int(PR[it.tier],0,0,1e7);}
function owns(id){var s=st();return isFree(id)|| !!(s&&has(s.own,id));}
function slotOf(s,kind){return s?(kind==='helmet'?s.heq:s.eq):classicOf(kind);}
function itemView(it,s){
var price=priceOf(it.id),owned=it.tier==='free'|| !!(s&&has(s.own,it.id)),kind=kindOfItem(it);
return{id:it.id,kind:kind,name:it.name,tier:it.tier,tierName:TIER_NAME[it.tier]||'',price:price,line:it.line,owned:owned,
equipped:slotOf(s,kind)===it.id,goal: !!(s&&s.goal===it.id),afford: !owned&& !it.grant&& !!s&&s.bal>=price,
isNew:(!!it.fresh||(!!it.grant&&owned))&& !(s&&has(s.seen,it.id)),exclusive: !!it.grant,locked: !!it.grant&& !owned};
}

function items(kind){
var s=st(),k=kind==='helmet'||kind==='all'?kind:'stumps';
return LIST.filter(function(it){return k==='all'||kindOfItem(it)===k;}).map(function(it){return itemView(it,s);});
}
function item(id){return has(BY,id)?itemView(BY[id],st()):null;}

function locker(kind){
var s=st();
return LK.filter(function(it){return kind!=='helmet'&&kind!=='stumps'?true:kindOfItem(it)===kind;}).map(function(it){
var v=itemView(it,s);
v.group=it.group;v.finish=it.finish;v.locker=true;v.joke=it.grant==='cheat';
return v;
});
}
function buy(id){
if(!on)return{ok:false,why:'off'};
var s=st();
if(!s)return{ok:false,why:'loading'};
var it=BY[id];
if(!it)return{ok:false,why:'unknown'};
if(it.tier==='free')return{ok:false,why:'free'};
if(it.grant)return{ok:false,why:'exclusive'};
if(has(s.own,id))return{ok:false,why:'owned'};
var price=priceOf(id);
if(s.bal<price)return{ok:false,why:'short',need:price-s.bal};
s.bal-=price;
s.spent+=price;
var d=today();
s.own[id]=Math.max(0,d);
if(kindOfItem(it)==='helmet')s.heq=id;else s.eq=id;
if(s.goal===id)s.goal=null;
s.seen[id]=1;
save();
emit('buy');
tell('coins:spent',{item:id,n:price,bal:s.bal});
tell('coins:bought',{item:id,tier:it.tier,price:price,bal:s.bal,days:s.first>=0?Math.max(0,d-s.first):0});
return{ok:true,bal:s.bal,item:itemView(it,s)};
}



function spend(what,n){
if(!on)return{ok:false,why:'off'};
var s=st();
if(!s)return{ok:false,why:'loading'};
if(what!=='adskip')return{ok:false,why:'what'};
n=Math.floor(num(n,0));
if(!(n>0)||n>MAX_BAL)return{ok:false,why:'amount'};
if(s.bal<n)return{ok:false,why:'short',need:n-s.bal};
s.bal-=n;
s.spent+=n;
save();
emit('spend');
tell('coins:spent',{item:what,n:n,bal:s.bal});
return{ok:true,bal:s.bal,n:n};
}
function equip(id){
var s=st();
if(!s)return{ok:false,why:'loading'};
if(!has(BY,id))return{ok:false,why:'unknown'};
if(!owns(id))return{ok:false,why:'locked'};
if(kindOfItem(BY[id])==='helmet'){if(s.heq!==id){s.heq=id;save();emit('equip');}}
else if(s.eq!==id){s.eq=id;save();emit('equip');}
return{ok:true};
}

function equipped(kind){
var s=st(),k=kind==='helmet'?'helmet':'stumps',id=slotOf(s,k);
if(!on|| !s)return classicOf(k);
return isKind(id,k)&&owns(id)?id:classicOf(k);
}
function setGoal(id){
var s=st();
if(!s)return{ok:false,why:'loading'};
if(id===null||id===undefined){if(s.goal!==null){s.goal=null;save();emit('goal');}return{ok:true};}
if(!has(BY,id))return{ok:false,why:'unknown'};
if(BY[id].tier==='free'||has(s.own,id))return{ok:false,why:'owned'};
if(BY[id].grant)return{ok:false,why:'exclusive'};
if(s.goal!==id){s.goal=id;save();emit('goal');}
return{ok:true};
}
function goal(now){
var s=st();
if(!on|| !s|| !s.goal|| !has(BY,s.goal)||has(s.own,s.goal))return null;
var it=BY[s.goal],price=priceOf(it.id),need=Math.max(0,price-s.bal);
return{id:it.id,name:it.name,tier:it.tier,price:price,bal:s.bal,need:need,pct:price>0?Math.min(1,s.bal/price):1,days:daysTo(need,now)};
}


function grantItem(id,reason){
var s=st();
if(!s)return{ok:false,why:'loading'};
var it=BY[id];
if(!it|| !it.grant)return{ok:false,why:'unknown'};
if(reason!==it.grant)return{ok:false,why:'reason'};
if(has(s.own,id))return{ok:false,why:'owned'};
s.own[id]=Math.max(0,today());
delete s.seen[id];
save();
emit('grant');
tell('coins:granted',{item:id,reason:reason});
return{ok:true,item:itemView(it,s)};
}
function markSeen(ids){
var s=st();
if(!s)return;
var list=Array.isArray(ids)?ids:LIST.concat(LK).map(function(it){return it.id;}),changed=false;
list.forEach(function(id){if(has(BY,id)&&(BY[id].fresh||(BY[id].grant&&has(s.own,id)))&& !has(s.seen,id)){s.seen[id]=1;changed=true;}});
if(changed){save();emit('seen');}
}
function view(now){
var s=st(),d=today(now);
if(!s)return{on:on,ready:false,bal:0,got:0,spent:0,today:0,rate:FULL,eq:'classic',heq:HELMET_CLASSIC,goal:null,owned:[],first: -1};
return{on:on,ready:true,bal:s.bal,got:s.got,spent:s.spent,today:earnedOn(d),rate:rate(now),eq:equipped(),heq:equipped('helmet'),goal:goal(now),
owned:Object.keys(s.own),first:s.first};
}

return{
ON:on,RATES:R,PRICES:PR,DOUBLE:DB,QUICK:QK,quickWorth:quickWorth,quickToday:quickToday,TIERS:TIERS,HELMET_TIERS:HELMET_TIERS,HELMET_CLASSIC:HELMET_CLASSIC,ITEMS:LIST,FULL_DAY:FULL,KEY:KEY,KEEP_DAYS:KEEP_DAYS,SLOTS:Object.keys(SLOTS),
on:function(){return on;},
ready:function(){return!!st();},
balance:function(){var s=st();return s?s.bal:0;},
view:view,earn:earn,worth:worth,bonusAt:bonusAt,nextBonus:nextBonus,paid:paid,earnedOn:earnedOn,rate:rate,daysTo:daysTo,
items:items,item:item,locker:locker,LOCKER:LK,LOCKER_GROUPS:LOCKER_GROUPS,priceOf:priceOf,owns:owns,buy:buy,spend:spend,grantItem:grantItem,
kindOf:function(id){return has(BY,id)?kindOfItem(BY[id]):null;},
exclusive:function(id){return has(BY,id)&&BY[id].grant?BY[id].grant:null;},equip:equip,equipped:equipped,setGoal:setGoal,goal:goal,markSeen:markSeen,
today:today,dayOf:dayOf,
listen:function(fn){if(typeof fn!=='function')return function(){};listeners.push(fn);return function(){var i=listeners.indexOf(fn);if(i>=0)listeners.splice(i,1);};},
reload:function(){S=null;st();emit('reload');},
_state:function(){var s=st();return s?JSON.parse(JSON.stringify(s)):null;},

_set:function(o){
if(RELEASE&& !root.__oa&& !opts.qa)return'SKIP: never in a release build';
o=o||{};
var s=st();
if(!s)return'SKIP: the saves are not loaded';
if(o.reset){S=fresh();S.q=s.q||0;s=S;}
if(o.bal!==undefined)s.bal=int(o.bal,0,0,MAX_BAL);
if(Array.isArray(o.own)){s.own={};o.own.forEach(function(id){if(has(BY,id)&&BY[id].tier!=='free')s.own[id]=Math.max(0,today());});}
if(o.eq!==undefined)s.eq=isKind(o.eq,'stumps')&&owns(o.eq)?o.eq:'classic';
if(o.heq!==undefined)s.heq=isKind(o.heq,'helmet')&&owns(o.heq)?o.heq:HELMET_CLASSIC;
if(o.goal!==undefined)s.goal=o.goal&&has(BY,o.goal)&& !has(s.own,o.goal)&&BY[o.goal].tier!=='free'&& !BY[o.goal].grant?o.goal:null;
if(o.first!==undefined)s.first=int(o.first,-1,-1,1e6);
save();
emit('reload');
return'ok';
}
};
}

var C=create({});
C.create=create;
TC.Coins=C;
})(typeof window!=='undefined'?window:globalThis);
