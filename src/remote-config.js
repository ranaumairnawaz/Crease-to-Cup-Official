




























(function(root){
'use strict';
var TC=root.TC=root.TC||{};


var KEYS=[

{key:'tickets_refill_min',type:'int',def:60,min:10,max:120,at:'src/store.js REFILL_MS',
desc:'Career match tickets: minutes per ticket. Under his hand, one comes back free every this many minutes (a full hand of three: three times it).'},
{key:'games_refill_min',type:'int',def:30,min:10,max:60,at:'src/store.js GAMES_REFILL',
desc:'Play Now games: minutes until the free games come back after he runs out.'},
{key:'ad_gap_s',type:'int',def:30,min:15,max:120,at:'src/store.js AD_GAP',
desc:'Rewarded adverts: seconds between the end of one advert and the offer of the next.'},

{key:'wall_grace',type:'int',def:1,min:0,max:3,at:'src/store.js WALL_GRACE',
desc:'Free career matches an install gets, each when out of tickets straight after a loss (the report says so; 0: off).'},

{key:'review_on',type:'bool',def:true,at:'src/review.js ENABLED',kill:true,
desc:'KILL SWITCH: Google Play\'s in-app rating card may be asked for (false: never).'},
{key:'review_min_age_days',type:'int',def:3,min:1,max:30,at:'src/review.js RULE.minAgeDays',
desc:'In-app review: the player is at least this many days old.'},
{key:'review_min_days',type:'int',def:3,min:1,max:15,at:'src/review.js RULE.minDays',
desc:'In-app review: he has played on at least this many different days.'},
{key:'review_min_matches',type:'int',def:8,min:3,max:40,at:'src/review.js RULE.minMatches',
desc:'In-app review: he has played at least this many matches (simulated ones do not count).'},
{key:'review_gap_days',type:'int',def:30,min:30,max:180,at:'src/review.js RULE.gapDays',
desc:'In-app review: days at least between two asks.'},
{key:'review_year_cap',type:'int',def:3,min:1,max:3,at:'src/review.js RULE.yearCap',
desc:'In-app review: asks at most in any 365 days (3 is also Apple\'s and Google\'s ceiling).'},

{key:'clip_it_on',type:'bool',def:true,at:'src/game.js clipOn()',kill:true,
desc:'KILL SWITCH: CLIP IT is offered after a big moment (false: never, and its Settings row hides).'},
{key:'tv_camera_on',type:'bool',def:true,at:'src/game.js camStyleWanted()',kill:true,
desc:'KILL SWITCH: the TV BROADCAST camera (false: Settings hides the CAMERA choice and everyone plays CLASSIC; '
+'his saved choice is kept for when it comes back).'},
{key:'stall_report_on',type:'bool',def:true,at:'src/bugreport.js onStall()',kill:true,
desc:'KILL SWITCH: a main-thread stall over 5 s is sent to Crashlytics (once a session; false: kept in the bug file only).'},


{key:'diff_gentle_timing',type:'num',def:1.4,min:1.2,max:1.6,at:'src/core.js DIFFICULTY.rookie.timingScale',
desc:'GENTLE: the batting timing windows x this (wider = easier).'},
{key:'diff_tidy_timing',type:'num',def:1.05,min:0.95,max:1.2,at:'src/core.js DIFFICULTY.easy.timingScale',
desc:'TIDY: the batting timing windows x this (wider = easier). The TIDY leaderboards play on it.'},
{key:'diff_fiery_timing',type:'num',def:1.0,min:0.9,max:1.1,at:'src/core.js DIFFICULTY.normal.timingScale',
desc:'FIERY: the batting timing windows x this (wider = easier). The FIERY leaderboards and the Cap Tour play on it.'},


{key:'diff_gentle_catch',type:'num',def:1.4,min:1.0,max:1.6,at:'src/core.js DIFFICULTY.rookie.catchWin',
desc:'GENTLE: the catching tap window x this (wider = kinder; 1 = the window before 8 Nov).'},
{key:'diff_tidy_catch',type:'num',def:1.3,min:1.0,max:1.5,at:'src/core.js DIFFICULTY.easy.catchWin',
desc:'TIDY: the catching tap window x this (wider = kinder; 1 = the window before 8 Nov).'},
{key:'diff_fiery_catch',type:'num',def:1.12,min:0.95,max:1.3,at:'src/core.js DIFFICULTY.normal.catchWin',
desc:'FIERY: the catching tap window x this (wider = kinder; 1 = the window before 8 Nov).'},

{key:'drinks_on',type:'bool',def:true,at:'src/drinks.js ON',kill:true,
desc:'KILL SWITCH: the DRINKS BREAK (its card and its advert between overs of a long match; false: never).'},

{key:'drinks_gentle_balls',type:'int',def:24,min:12,max:300,at:'src/drinks.js EVERY.rookie',
desc:'DRINKS BREAK on GENTLE: a break each time his own balls in a match pass a multiple of this.'},
{key:'drinks_tidy_balls',type:'int',def:48,min:12,max:300,at:'src/drinks.js EVERY.easy',
desc:'DRINKS BREAK on TIDY: a break each time his own balls in a match pass a multiple of this.'},
{key:'drinks_fiery_balls',type:'int',def:72,min:12,max:300,at:'src/drinks.js EVERY.normal',
desc:'DRINKS BREAK on FIERY: a break each time his own balls in a match pass a multiple of this.'},
{key:'drinks_brutal_balls',type:'int',def:96,min:12,max:300,at:'src/drinks.js EVERY.hard',
desc:'DRINKS BREAK on BRUTAL: a break each time his own balls in a match pass a multiple of this.'},
{key:'drinks_gap_min',type:'int',def:6,min:5,max:120,at:'src/drinks.js GAP_MS',
desc:'DRINKS BREAK: minutes at least since the last break, the last post-match advert and any rewarded advert (a break due sooner is skipped).'},
{key:'drinks_grace_matches',type:'int',def:3,min:1,max:50,at:'src/drinks.js GRACE',
desc:'DRINKS BREAK: none in a player\'s first this many matches on the phone.'},

{key:'drinks_pnp_balls',type:'int',def:30,min:12,max:300,at:'src/drinks.js PNP.balls',
desc:'DRINKS BREAK in PASS & PLAY: a break at the end of every this many balls of each innings (30 = overs 5, 10, 15; 300 = none).'},
{key:'drinks_pnp_gap_min',type:'int',def:2,min:1,max:120,at:'src/drinks.js PNP.gapMs',
desc:'DRINKS BREAK in PASS & PLAY: minutes at least since any advert (a break due sooner is skipped).'},

{key:'drinks_wait_load_overs',type:'int',def:0,min:0,max:6,at:'src/drinks.js WAIT_LOAD',
desc:'DRINKS BREAK: a break due while its advert is still loading waits up to this many more clean over ends for it (0: skipped).'},
{key:'ads_inter_hour_cap',type:'int',def:0,min:0,max:12,at:'src/ad-ledger.js HOUR_CAP',
desc:'NON-REWARDED ADVERTS (drinks break, post-match): at most this many cards in any 60 minutes (0: no cap; rewarded never capped).'},


{key:'postad_on',type:'bool',def:true,at:'src/postmatch-ad.js ON',kill:true,
desc:'KILL SWITCH: THE POST-MATCH ADVERT (its card and its advert as he taps on from a result; false: never).'},
{key:'postad_first_match',type:'int',def:4,min:2,max:50,at:'src/postmatch-ad.js FIRST',
desc:'POST-MATCH ADVERT: never before this match of his on the phone (his first matches have none).'},
{key:'postad_every',type:'int',def:2,min:1,max:20,at:'src/postmatch-ad.js EVERY',
desc:'POST-MATCH ADVERT: at most every this many of his matches (2: every second match at most).'},
{key:'postad_gap_min',type:'int',def:5,min:5,max:120,at:'src/postmatch-ad.js GAP_MS',
desc:'POST-MATCH ADVERT: never within this many minutes of any advert (a drinks break, a rewarded one, the last post-match one).'},
{key:'postad_min_secs',type:'int',def:180,min:0,max:1800,at:'src/postmatch-ad.js MIN_MS',
desc:'POST-MATCH ADVERT: never after less than this many seconds of play, unless the match had a big moment.'},
{key:'postad_big_runs',type:'int',def:50,min:10,max:300,at:'src/postmatch-ad.js BIG.runs',
desc:'POST-MATCH ADVERT: his runs in the match that make a big moment (waives the minimum play time).'},
{key:'postad_big_wkts',type:'int',def:3,min:1,max:10,at:'src/postmatch-ad.js BIG.wkts',
desc:'POST-MATCH ADVERT: his wickets in the match that make a big moment (a hat-trick always does).'},
{key:'postad_win_counts',type:'bool',def:true,at:'src/postmatch-ad.js BIG.won',
desc:'POST-MATCH ADVERT: a match won is a big moment (waives the minimum play time; false: it does not).'},

{key:'coins_on',type:'bool',def:true,at:'src/coins.js ON',kill:true,
desc:'KILL SWITCH: COINS and THE STUMP SHOP (false: nothing earned, the shop and the coin lines hidden, the classic stumps drawn; what he owns is kept).'},
{key:'coins_mission',type:'int',def:10,min:0,max:200,at:'src/coins.js RATES.mission',
desc:'COINS: a daily mission done (not the one that completes the day\'s three).'},
{key:'coins_mission_last',type:'int',def:20,min:0,max:400,at:'src/coins.js RATES.last',
desc:'COINS: the daily mission that completes the day\'s three.'},
{key:'coins_open',type:'int',def:10,min:0,max:200,at:'src/coins.js RATES.open',
desc:'COINS: the day\'s first open (the daily reward).'},
{key:'coins_welcome',type:'int',def:60,min:0,max:1000,at:'src/coins.js RATES.welcome',
desc:'COINS: the welcome back after daily_away_days or more days away (instead of the day\'s first open).'},
{key:'daily_away_days',type:'int',def:7,min:2,max:30,at:'src/daily.js AWAY_DAYS',
desc:'DAILY LOOP: days away before the welcome back (and its coins) replaces the day\'s first open. 7 since 12 Nov; at 3, opening every third day paid more than playing daily.'},

{key:'streak_restore_ads',type:'int',def:2,min:1,max:3,at:'src/daily.js restoreAds()',
desc:'DAILY LOOP: rewarded adverts to watch to restore a broken missions streak (the first counts as one; progress kept for the restore window; the Full Game restores free).'},

{key:'mgr_season_ads',type:'int',def:3,min:1,max:10,at:'src/store.js MGR_ADS',
desc:'MANAGER CAREER: rewarded adverts that open each season past the free first one (progress kept; the Manager Career or the bundle: none).'},

{key:'ad_skip_coins',type:'int',def:1000,min:100,max:100000,at:'src/store.js SKIP_COINS',
desc:'ADVERT SKIP: the coins any advert can be skipped for (the drinks break, the post-match advert, a rewarded advert: its reward without it; never the Full Game).'},
{key:'coins_streak3',type:'int',def:20,min:0,max:1000,at:'src/coins.js RATES.s3',
desc:'COINS: a streak day\'s bonus on day 3 of each 7-day cycle (10, 17 ...).'},
{key:'coins_streak5',type:'int',def:30,min:0,max:1000,at:'src/coins.js RATES.s5',
desc:'COINS: a streak day\'s bonus on day 5 of each 7-day cycle (12, 19 ...).'},
{key:'coins_streak7',type:'int',def:100,min:0,max:2000,at:'src/coins.js RATES.s7',
desc:'COINS: a streak day\'s bonus on day 7 of each 7-day cycle (14, 21 ...).'},
{key:'coins_price_plain',type:'int',def:150,min:10,max:5000,at:'src/coins.js PRICES.plain',
desc:'THE STUMP SHOP: a PLAIN design\'s price in coins (CLUB NAVY, LIME, SCARLET).'},
{key:'coins_price_styled',type:'int',def:500,min:10,max:20000,at:'src/coins.js PRICES.styled',
desc:'THE STUMP SHOP: a STYLED design\'s price in coins (HOOPS, WALNUT).'},
{key:'coins_price_glow',type:'int',def:1500,min:10,max:50000,at:'src/coins.js PRICES.glow',
desc:'THE STUMP SHOP: a GLOW design\'s price in coins (NEON, LASER).'},
{key:'coins_price_legend',type:'int',def:4000,min:10,max:100000,at:'src/coins.js PRICES.legend',
desc:'THE STUMP SHOP: a LEGENDARY design\'s price in coins (FLAME, GOLD).'},

{key:'coins_price_helmet_fun',type:'int',def:1000,min:10,max:50000,at:'src/coins.js PRICES.fun',
desc:'THE HELMET SHOP: a FUN helmet\'s price in coins (WATERMELON, TRAFFIC CONE, SHARK).'},
{key:'coins_price_helmet_silly',type:'int',def:2500,min:10,max:100000,at:'src/coins.js PRICES.silly',
desc:'THE HELMET SHOP: a SILLY helmet\'s price in coins (TEAPOT, ASTRONAUT, DINOSAUR).'},
{key:'coins_price_helmet_legend',type:'int',def:5000,min:10,max:200000,at:'src/coins.js PRICES.hlegend',
desc:'THE HELMET SHOP: a LEGENDARY helmet\'s price in coins (RUBBER DUCK, GOLDEN CROWN).'},

{key:'coins_double_on',type:'bool',def:true,at:'src/coins.js DOUBLE.on',kill:true,
desc:'KILL SWITCH: DOUBLE TODAY\'S COINS, one rewarded advert a day that pays the coins he earned that day again (false: never offered).'},
{key:'coins_double_cap',type:'int',def:0,min:0,max:5000,at:'src/coins.js DOUBLE.cap',
desc:'DOUBLE TODAY\'S COINS: the most one double pays (0: no cap, the whole day\'s coins again).'},

{key:'coins_quick_cap',type:'int',def:30,min:0,max:500,at:'src/coins.js QUICK.cap',
desc:'QUICK PLAY COINS: the most Quick Play and the daily tries pay in a day (0: none).'}
];
var BY={};
for(var i=0;i<KEYS.length;i++)BY[KEYS[i].key]=KEYS[i];



var TEXTS=[
{key:'weeks_schedule',max:16000,at:'src/scenario-weeks.js TC.ScenarioWeeks',
desc:'THIS WEEK\'s real-calendar scenarios: a JSON schedule (docs/REMOTE_CONFIG.md). Unset: the built-in schedule. Any bad entry: the built-in one.'},

{key:'career_challenges',max:12000,at:'src/pro-challenges.js TC.ProChallenge',
desc:'CAREER CHALLENGES added to the built-in seven: {"v":1,"challenges":[...]} (docs/REMOTE_CONFIG.md). Unset: the built-in list. Any bad entry: the built-in list alone.'},

{key:'seasons_dates',max:2000,at:'src/seasons.js TC.Seasons',
desc:'THE SEASONS\' dates: {"v":1,"summer-tests":{"from":"12-03","to":"01-31"}} or {"v":1,"summer-tests":{"off":true}} (docs/REMOTE_CONFIG.md). Unset or any bad value: the built-in dates.'},

{key:'how_to_bat_url',max:200,at:'src/learn-find.js TC.LearnFind',
desc:'LEARN TO BAT: the batting video\'s YouTube link (https://www.youtube.com/... or https://youtu.be/...). Unset or not a YouTube https link: no WATCH: HOW TO BAT (VIDEO) row.'}
];
var TBY={};
for(i=0;i<TEXTS.length;i++)TBY[TEXTS[i].key]=TEXTS[i];


var INT_RE= /^-?\d{1,9}$/,NUM_RE= /^-?\d{1,9}(\.\d{1,9})?$/;

function check(key,raw){
var K=BY[key];
if(!K)return{ok:false,why:'unknown'};
var v;
if(K.type==='bool'){
if(raw===true||raw==='true')v=true;
else if(raw===false||raw==='false')v=false;
else return{ok:false,why:'type'};
return{ok:true,value:v};
}
if(typeof raw==='number'){
if(!isFinite(raw))return{ok:false,why:'type'};
v=raw;
}else if(typeof raw==='string'){
var s=raw.replace(/^\s+|\s+$/g,'');
if(!(K.type==='int'?INT_RE:NUM_RE).test(s))return{ok:false,why:'type'};
v=Number(s);
}else return{ok:false,why:'type'};
if(K.type==='int'&&Math.floor(v)!==v)return{ok:false,why:'type'};
if(v<K.min||v>K.max)return{ok:false,why:'range'};
return{ok:true,value:v};
}


var ACTIVE={},TEXT={},REJECTED=[],SOURCE='none';
(function load(){
var N=root.TonkNative,raw=null;
if(!N||typeof N.remoteConfig!=='function')return;
try{raw=N.remoteConfig();}catch(e){raw=null;}
if(typeof raw!=='string'|| !raw||raw.length>64000)return;
var o=null;
try{o=JSON.parse(raw);}catch(e){o=null;}
if(!o||typeof o!=='object'||Object.prototype.toString.call(o)!=='[object Object]')return;
SOURCE='app';
for(var k in o){
if(!Object.prototype.hasOwnProperty.call(o,k))continue;
if(TBY[k]){
if(typeof o[k]==='string'&&o[k].length<=TBY[k].max)TEXT[k]=o[k];
else REJECTED.push({key:k,why:typeof o[k]==='string'?'range':'type'});
continue;
}
var r=check(k,o[k]);
if(r.ok)ACTIVE[k]=r.value;
else REJECTED.push({key:String(k).slice(0,40),why:r.why});
}
})();

function has(k){return Object.prototype.hasOwnProperty.call(ACTIVE,k);}

function get(key,fallback){
if(has(key))return ACTIVE[key];
if(arguments.length>1)return fallback;
return BY[key]?BY[key].def:undefined;
}
function values(){var o={};for(var j=0;j<KEYS.length;j++)o[KEYS[j].key]=get(KEYS[j].key);return o;}
function nonDefault(){
var o={};
for(var j=0;j<KEYS.length;j++){var K=KEYS[j];if(has(K.key)&&ACTIVE[K.key]!==K.def)o[K.key]=ACTIVE[K.key];}
return o;
}
function fnv(s){var h=0x811c9dc5;for(var j=0;j<s.length;j++){h^=s.charCodeAt(j);h=(h+((h<<1)+(h<<4)+(h<<7)+(h<<8)+(h<<24)))>>>0;}return h>>>0;}


function verOf(nd){
var ks=Object.keys(nd).sort();
if(!ks.length)return'base';
var s=ks.map(function(k){return k+'='+String(nd[k]);}).join('&');
return'r'+('00000'+(fnv(s)&0xffffff).toString(16)).slice(-6);
}
var VER=verOf(nonDefault());

TC.Remote={
get:get,

on:function(key){return get(key,BY[key]?BY[key].def:true)!==false;},
values:values,
nonDefault:nonDefault,
ver:function(){return VER;},
rejected:function(){return REJECTED.slice();},
source:function(){return SOURCE;},
KEYS:KEYS.map(function(K){var c={};for(var p in K)if(Object.prototype.hasOwnProperty.call(K,p))c[p]=K[p];return c;}),
byKey:function(key){return BY[key]||null;},

text:function(key){return TBY[key]&&Object.prototype.hasOwnProperty.call(TEXT,key)?TEXT[key]:null;},
TEXTS:TEXTS.map(function(T){return{key:T.key,max:T.max,at:T.at,desc:T.desc};}),
check:check,
verOf:verOf
};
})(typeof window!=='undefined'?window:globalThis);
