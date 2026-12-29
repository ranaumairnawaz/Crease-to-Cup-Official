











































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var U=TC.Util;

var VERSION=1;
var STORAGE_KEY='tonk.career.v1';
var BACKUP_KEY='tonk.career.v1.bak';
var CORRUPT_KEY='tonk.career.v1.corrupt';
var CODE_PREFIX='TONK1';
var ATTR_IDS=['timing','power','placement','nerve','running','focus'];
var SLOT_IDS=['bat','helmet','headwear','glasses','trail','celebration','hair','hairColor','facialHair'];
var TIERS=['easy','medium','hard'];
var MAX_STATS={innings_runs:true,perfect_streak:true,rotate_streak:true};

function D(){return TC.CareerData;}
function E(){return TC.CareerData.ECONOMY;}


function clone(o){return o===undefined?undefined:JSON.parse(JSON.stringify(o));}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function num(v,def){return typeof v==='number'&&isFinite(v)?v:def;}
function int(v,lo,hi,def){
if(typeof v!=='number'|| !isFinite(v))return def;
v=Math.round(v);
return v<lo?lo:v>hi?hi:v;
}
function hash(s){return U.hashString(String(s));}
function rngFrom(r,fallbackSeed){
if(typeof r==='function')return r;
if(typeof r==='number')return U.makeRng(r>>>0);
return U.makeRng(fallbackSeed>>>0);
}
function count(arr){var n=0;for(var i=0;i<arr.length;i++)if(arr[i])n++;return n;}
function findBy(list,key,val){for(var i=0;i<list.length;i++)if(list[i][key]===val)return list[i];return null;}
function titleCase(s){
return String(s||'').toLowerCase().replace(/(^|[\s\-'])([a-z])/g,function(m,a,b){return a+b.toUpperCase();});
}

var events=TC.createEmitter?TC.createEmitter():{on:function(){},off:function(){},emit:function(){}};


var nowFn=function(){return Date.now();};
function setNow(fn){
if(typeof fn==='number'){var fixed=fn;nowFn=function(){return fixed;};}
else nowFn=typeof fn==='function'?fn:function(){return Date.now();};
}
function now(){return+nowFn();}

function useFakeDate(s){
if(!isDate(s))return false;
var base=new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10),12,0,0).getTime(),start=Date.now();
nowFn=function(){return base+(Date.now()-start);};
return true;
}
function pad2(n){return(n<10?'0':'')+n;}

function dateStr(ms){
var d=new Date(ms===undefined||ms===null?now():ms);
return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());
}
function isDate(s){return typeof s==='string'&& /^\d{4}-\d{2}-\d{2}$/.test(s);}
function dayNum(s){
var y= +s.slice(0,4),m= +s.slice(5,7),d= +s.slice(8,10);
return Math.round(Date.UTC(y,m-1,d)/86400000);
}
function daysBetween(a,b){return dayNum(b)-dayNum(a);}

function weekId(s){return Math.floor((dayNum(s)+3)/7);}
function dateSeed(s){return parseInt(s.replace(/-/g,''),10);}
function addDays(s,n){
var t=(dayNum(s)+n)*86400000,d=new Date(t);
return d.getUTCFullYear()+'-'+pad2(d.getUTCMonth()+1)+'-'+pad2(d.getUTCDate());
}
function profileDay(profile){
var d=profile&&isObj(profile.daily)?profile.daily.date:null;
return isDate(d)?d:null;
}







function rulesDay(profile){return profileDay(profile)||dateStr();}


function item(id){return D().itemById(id);}





var poolCache={};
function bagPool(rarity,stock){
stock=typeof stock==='number'?stock:D().LEAGUES.length-1;
var key=rarity+':'+stock;
if(!poolCache[key]){
poolCache[key]=D().ITEMS.filter(function(it){return it.rarity===rarity&& !it.exclusive&&(it.league|0)<=stock;});
}
return poolCache[key];
}
function stockOf(profile){return profile&&isObj(profile.career)?highestUnlocked(profile):0;}

function dropPool(profile,rarity){
var st=stockOf(profile),R=rarity?[rarity]:D().RARITIES,out=[];
R.forEach(function(r){bagPool(r,st).forEach(function(it){out.push(it.id);});});
return out;
}

function itemStock(profile,itemId){
var it=item(itemId);
if(!it)return null;
var lg=it.league|0,L=D().LEAGUES[lg];
return{droppable: !it.exclusive,available: !it.exclusive&&lg<=stockOf(profile),league:lg,leagueName:L?L.name:null};
}
function owns(profile,id){return!!(profile.inventory&&profile.inventory[id]);}


function randomName(rng){
var r=rngFrom(rng,now());
var N=D().NAMES;
return N.first[Math.floor(r()*N.first.length)]+' '+N.last[Math.floor(r()*N.last.length)];
}
function cleanName(s){
if(typeof s!=='string')return'';
s=s.replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim();
return s.slice(0,D().CREATOR.nameMax).trim();
}
function shortName(name){
var parts=String(name).trim().split(/\s+/);
return parts[parts.length-1].toUpperCase().slice(0,14)||'YOU';
}
function handOf(v){return v==='L'?'L':'R';}

function setHands(profile,bat,arm){
if(!isObj(profile))return false;
var b=bat===undefined?handOf(profile.bat):handOf(bat),a=arm===undefined?handOf(profile.arm):handOf(arm);
var changed=profile.bat!==b||profile.arm!==a;
profile.bat=b;profile.arm=a;
return changed;
}


function regionLook(base){
var f=null;
try{f=root.TC&&root.TC.Region&&typeof root.TC.Region.fallbackLook==='function'?root.TC.Region.fallbackLook():null;}catch(e){f=null;}
if(f&&f.skin)base.skin=f.skin;
if(f&&f.hairColor)base.hairColor=f.hairColor;
return base;
}

function cleanAppearance(a){
var base=clone(D().CREATOR.defaultLook);
if(!isObj(a))return regionLook(base);
var out=clone(a);
if(!isObj(out.eyes))out.eyes=base.eyes;
else for(var k in base.eyes)if(typeof out.eyes[k]!=='number')out.eyes[k]=base.eyes[k];
var lr=D().CREATOR.lid;
out.eyes.lid=Math.max(lr[0],Math.min(lr[1],out.eyes.lid));
for(var j in base)if(out[j]===undefined)out[j]=clone(base[j]);
return out;
}



function effectiveAppearance(profile){
var a=cleanAppearance(profile&&profile.appearance);
if(!profile)return a;
var eq=profile.equipped||{};
function lookOf(slot){var it=eq[slot]?item(eq[slot]):null;return it&&owns(profile,it.id)?it:null;}
var hairIt=lookOf('hair'),dyeIt=lookOf('hairColor'),fhIt=lookOf('facialHair'),glIt=lookOf('glasses');
var hwIt=lookOf('headwear'),hmIt=lookOf('helmet')||item(D().STARTER.helmet),batIt=lookOf('bat')||item(D().STARTER.bat);
var trIt=lookOf('trail')||item(D().STARTER.trail);

var LT=TC.LookTags,gt=profile.g==='f'?'f':'m';
if(LT&&hairIt&& !LT.allows(gt,'hair',hairIt.look.hair))hairIt=null;
if(LT&&fhIt&& !LT.allows(gt,'facialHair',fhIt.look.facialHair))fhIt=null;
if(hairIt){a.hair=hairIt.look.hair;if(hairIt.look.hairColor)a.hairColor=hairIt.look.hairColor;}
if(dyeIt)a.hairColor=dyeIt.look.hairColor;
if(hairIt||dyeIt)delete a.browColor;
if(fhIt){a.facialHair=fhIt.look.facialHair;if(fhIt.look.facialHairColor)a.facialHairColor=fhIt.look.facialHairColor;}
if(glIt){a.glasses=glIt.look.glasses;a.glassesColor=glIt.look.glassesColor;}
if(hwIt){a.fieldHeadwear=hwIt.look.fieldHeadwear;a.hatColor=hwIt.look.hatColor;}
if(hmIt){a.helmetColor=hmIt.look.helmetColor;a.helmetPattern=hmIt.look.helmetPattern;a.helmetAccent=hmIt.look.helmetAccent;}
if(batIt){
var pt=polishTier(profile,batIt.id);
a.bat={id:batIt.id,blade:batIt.bat.blade,grip:batIt.bat.grip,sticker:batIt.bat.sticker,polish:pt,sheen:polishSheen(pt)};
}
if(trIt)a.trail={id:trIt.id,color:trIt.trail.color,style:trIt.trail.style};
if(LT)LT.fix(a,gt);
return a;
}


function defaultStats(){
var keys=['sixes','fours','runs','balls','perfects','lofted','matches','wins','careerMatches','careerWins',
'quickMatches','trialMatches','onFireCount','bagsOpened','bestScore','mostSixesInnings','hatTrickSixes',
'sixSixes','perfectOvers','sixOffBouncer','bowledByYorker','teaBreak','superOverWins','starsEarned',
'rivalsBeaten','leaguesWon','leaguesThreeStar','challengesClaimed','achievementsClaimed','loginWeeks',
'loginClaims','trialsCompleted','trialStreakBest','groundedWins','coinsEarned','coinsSpent','xpEarned',
'daysPlayed','longestOnFire','polishes','showcasesBought','groundRuns','groundFours','zones','rotateBest'];
var s={};
keys.forEach(function(k){s[k]=0;});
return s;
}
function newProfile(opts,createdAt){
opts=opts||{};
var t=typeof createdAt==='number'&&isFinite(createdAt)?createdAt:now();
var name=cleanName(opts.name)||randomName(U.makeRng(t>>>0));
var S=D().STARTER;
var p={
version:VERSION,
name:name,
appearance:cleanAppearance(opts.appearance),

bat:handOf(opts.bat),arm:handOf(opts.arm),
level:1,xp:0,totalXp:0,skillPoints:0,
attrs:{timing:0,power:0,placement:0,nerve:0,running:0,focus:0},
coins:0,
bags:{basic:0,pro:0,legend:0},
inventory:{},
equipped:{bat:S.bat,helmet:S.helmet,headwear:null,glasses:null,trail:S.trail,celebration:null,
hair:null,hairColor:null,facialHair:null},
career:{leagueIdx:0,fixtureProgress:{},tables:{},trophies:{}},
daily:{
date:null,loginDay:0,lastClaimDate:null,loginPending:false,pendingDay:0,saverWeek:null,saverUsed:false,
challenges:[],rerolled:false,weekly:null,


trial:{date:null,best:null,completed:false,attempts:0,streak:0,lastCompletedDate:null,lastStreak:0},
shop:null,
showcase:null
},
stats:defaultStats(),
achievements:{},
records:{highestScore:0,mostSixes:0,longestOnFire:0,bestChase:0,trialBest:0},
pity:{sinceLegendary:0},
polish:{},
respecUsed:false,
createdAt:t,
seed:hash(name+':'+t),
session:null
};
p.inventory[S.bat]=true;p.inventory[S.helmet]=true;p.inventory[S.trail]=true;


if(opts.g==='f'||opts.g==='m')p.g=opts.g;
lookFix(p);
return p;
}




function lookFix(p){
var LT=TC.LookTags;
if(!LT|| !isObj(p))return p;
var gt=p.g==='f'?'f':'m';
if(isObj(p.appearance))LT.fix(p.appearance,gt);
var eq=isObj(p.equipped)?p.equipped:null;
if(eq)['hair','facialHair'].forEach(function(slot){
var it=eq[slot]?item(eq[slot]):null;
if(it&&it.look&& !LT.allows(gt,slot,it.look[slot]))eq[slot]=null;
});
return p;
}



function fillDefaults(obj,defs){
if(!isObj(obj))return clone(defs);
for(var k in defs){
if(!Object.prototype.hasOwnProperty.call(defs,k))continue;
var dv=defs[k],ov=obj[k];
if(ov===undefined){obj[k]=clone(dv);continue;}
if(dv===null)continue;
if(Array.isArray(dv)){if(!Array.isArray(ov))obj[k]=clone(dv);continue;}
if(isObj(dv)){obj[k]=fillDefaults(ov,dv);continue;}
if(typeof ov!==typeof dv)obj[k]=clone(dv);
}
return obj;
}





function migrate(input){
if(!isObj(input))throw new Error('Not a career save.');
var p=clone(input);
var v=typeof p.version==='number'?p.version:0;
if(v<1){
if(!p.appearance&&isObj(p.look))p.appearance=p.look;
if(p.level===undefined&&typeof p.lvl==='number')p.level=p.lvl;
var invList=Array.isArray(p.inventory)?p.inventory:Array.isArray(p.items)?p.items:null;
if(invList){var inv={};invList.forEach(function(id){if(typeof id==='string')inv[id]=true;});p.inventory=inv;}
if(isObj(p.career)&&isObj(p.career.fixtureProgress)){
Object.keys(p.career.fixtureProgress).forEach(function(fid){
var fp=p.career.fixtureProgress[fid];
if(typeof fp==='number'){
var n=Math.max(0,Math.min(3,Math.round(fp)));
p.career.fixtureProgress[fid]={won:n>0,stars:[n>0,n>1,n>2],best:{runs:0,balls:0},attempts:n>0?1:0};
}
});
}
}
var created=typeof p.createdAt==='number'&&isFinite(p.createdAt)?p.createdAt:now();
var base=newProfile({name:typeof p.name==='string'?p.name:'',appearance:p.appearance},created);
var out=fillDefaults(p,base);

out.name=cleanName(out.name)||base.name;
out.appearance=cleanAppearance(out.appearance);
out.bat=handOf(out.bat);out.arm=handOf(out.arm);
out.level=int(out.level,1,E().levelCap,1);
out.xp=Math.max(0,num(out.xp,0));
if(out.level>=E().levelCap)out.xp=0;
else if(out.xp>=xpToNext(out.level))out.xp=xpToNext(out.level)-1;
out.totalXp=Math.max(0,num(out.totalXp,0));
out.skillPoints=int(out.skillPoints,0,999,0);
out.coins=int(out.coins,0,1e9,0);
ATTR_IDS.forEach(function(a){out.attrs[a]=int(out.attrs[a],0,E().attrMaxRank,0);});
['basic','pro','legend'].forEach(function(b){out.bags[b]=int(out.bags[b],0,999,0);});
var cleanInv={};
Object.keys(out.inventory).forEach(function(id){if(item(id)&&out.inventory[id])cleanInv[id]=true;});
var S=D().STARTER;
cleanInv[S.bat]=true;cleanInv[S.helmet]=true;cleanInv[S.trail]=true;
out.inventory=cleanInv;
SLOT_IDS.forEach(function(slot){
var id=out.equipped[slot],it=id?item(id):null;
if(!it||it.type!==D().SLOTS[slot]|| !cleanInv[id])out.equipped[slot]=S[slot]||null;
});
var fp={};
Object.keys(out.career.fixtureProgress).forEach(function(fid){
var e=out.career.fixtureProgress[fid];
if(!D().fixtureById(fid)|| !isObj(e))return;
var st=Array.isArray(e.stars)?e.stars:[];
fp[fid]={won: !!e.won,stars:[!!st[0],!!st[1],!!st[2]],
best:isObj(e.best)?{runs:int(e.best.runs,0,9999,0),balls:int(e.best.balls,0,9999,0)}:{runs:0,balls:0},
attempts:int(e.attempts,0,1e6,0),firstWinAttempt:int(e.firstWinAttempt,0,1e6,0),tabled: !!e.tabled,
abandons:int(e.abandons,0,1e6,0),lossStreak:int(e.lossStreak,0,1e6,0)};
if(fp[fid].stars[0])fp[fid].won=true;
});
out.career.fixtureProgress=fp;
Object.keys(out.stats).forEach(function(k){out.stats[k]=Math.max(0,num(out.stats[k],0));});
out.pity.sinceLegendary=int(out.pity.sinceLegendary,0,D().PITY_BAGS-1,0);
var pol={};
Object.keys(isObj(out.polish)?out.polish:{}).forEach(function(id){
var it=item(id),t=int(out.polish[id],0,D().POLISH.tiers.length,0);
if(it&&it.type==='bat'&&t>0)pol[id]=t;
});
out.polish=pol;
sanitiseDaily(out);
sanitiseAchievements(out);
sanitiseLeagueExtras(out);
out.session=null;
out.version=VERSION;
out.career.leagueIdx=highestUnlocked(out);
if(out.g!=='f'&&out.g!=='m')delete out.g;
lookFix(out);
return out;
}



var CHALLENGE_TIERS=['easy','medium','hard','weekly'];
var TABLE_NUMS=['p','w','l','t','pts','rf','bf','ra','bb'];
function isChallenge(c){
return isObj(c)&&typeof c.id==='string'&&typeof c.tpl==='string'&&typeof c.stat==='string'&&
CHALLENGE_TIERS.indexOf(c.tier)>=0&&typeof c.n==='number'&&isFinite(c.n)&&c.n>0;
}
function cleanChallenge(c){
var r=isObj(c.reward)?c.reward:{},tpl=findBy(D().CHALLENGE_TEMPLATES,'id',c.tpl);
if(typeof c.text!=='string')c.text=tpl?tpl.text.replace('{n}',c.n):'';
c.done= !!c.done;
c.claimed=c.done&& !!c.claimed;
c.progress=c.done?c.n:Math.max(0,Math.min(c.n,num(c.progress,0)));
c.reward={coins:int(r.coins,0,1e6,0),xp:int(r.xp,0,1e7,0),bag:typeof r.bag==='string'&&D().BAGS[r.bag]?r.bag:null};
return c;
}
function sanitiseDaily(out){
var d=out.daily;
if(d.date!==null&& !isDate(d.date))d.date=null;
if(d.lastClaimDate!==null&& !isDate(d.lastClaimDate))d.lastClaimDate=null;
if(d.saverWeek!==null&& !(typeof d.saverWeek==='number'&&isFinite(d.saverWeek)))d.saverWeek=null;
d.loginDay=int(d.loginDay,0,7,0);
d.pendingDay=int(d.pendingDay,0,7,0);

var list=Array.isArray(d.challenges)?d.challenges:[];
var kept=list.filter(isChallenge).map(cleanChallenge);
if(kept.length!==list.length&&d.date){
var fresh=dailyChallengesFor(d.date);
scaleRewards(fresh,out.level);
kept=fresh.map(function(c){return findBy(kept,'id',c.id)||findBy(kept,'id',c.id+':r')||c;});
}
d.challenges=kept;
if(d.weekly!==null){
if(isChallenge(d.weekly)&&typeof d.weekly.week==='number'&&isFinite(d.weekly.week))cleanChallenge(d.weekly);
else{
d.weekly=d.date?weeklyChallengeFor(d.date):null;
if(d.weekly)scaleRewards([d.weekly],out.level);
}
}
var tr=d.trial;
if(tr.date!==null&& !isDate(tr.date))tr.date=null;
if(tr.lastCompletedDate!==null&& !isDate(tr.lastCompletedDate))tr.lastCompletedDate=null;
tr.best=typeof tr.best==='number'&&isFinite(tr.best)?Math.max(0,tr.best):
isObj(tr.best)&&typeof tr.best.runs==='number'&&isFinite(tr.best.runs)?Math.max(0,tr.best.runs):null;
tr.attempts=int(tr.attempts,0,1e6,0);
tr.streak=int(tr.streak,0,1e6,0);
tr.lastStreak=tr.lastCompletedDate?Math.max(int(tr.lastStreak,0,1e6,0),tr.streak):0;
var sh=d.shop;
if(sh!==null&& !(isObj(sh)&&isDate(sh.date)&&Array.isArray(sh.items)&&
sh.items.every(function(id){return typeof id==='string'&& !!item(id);})))d.shop=null;
var sc=d.showcase;
if(sc!==null&& !(isObj(sc)&&typeof sc.week==='number'&&isFinite(sc.week)&&
(sc.itemId===null||(typeof sc.itemId==='string'&& !!item(sc.itemId)))))d.showcase=null;
else if(sc){sc.bought= !!sc.bought&& !!sc.itemId;sc.price=int(sc.price,0,1e6,0);}
}
function sanitiseAchievements(out){
var src=out.achievements,clean={};
D().ACHIEVEMENTS.forEach(function(a){
var v=src[a.id];
if(!isObj(v))return;
var claimed= !!v.claimed;
clean[a.id]={progress:Math.max(0,Math.min(a.goal,num(v.progress,0))),unlocked: !!v.unlocked||claimed,claimed:claimed};
});
out.achievements=clean;
}
function sanitiseLeagueExtras(out){
var c=out.career,tables={},trophies={};
D().LEAGUES.forEach(function(L){
var t=c.tables[L.id];
if(Array.isArray(t)&&t.length===L.clubs.length+1&&
t.every(function(r){return isObj(r)&&typeof r.id==='string'&&typeof r.name==='string';})){
t.forEach(function(r){TABLE_NUMS.forEach(function(k){r[k]=Math.max(0,num(r[k],0));});r.you= !!r.you;});
tables[L.id]=t;
}
var tr=c.trophies[L.id];
if(isObj(tr)&&typeof tr.name==='string')trophies[L.id]={name:tr.name,date:isDate(tr.date)?tr.date:null};
});
c.tables=tables;
c.trophies=trophies;
}


function storage(){try{return root.localStorage||null;}catch(e){return null;}}
function rawGet(key){try{var s=storage();return s?s.getItem(key):null;}catch(e){return null;}}
function rawSet(key,val){try{var s=storage();if(s)s.setItem(key,val);return!!s;}catch(e){return false;}}
var lastLoadInfo={status:'none'};

function looksLikeProfile(v){
return isObj(v)&&typeof v.name==='string'&&(isObj(v.stats)||typeof v.level==='number'||typeof v.lvl==='number');
}

function save(profile){
if(!isObj(profile))return false;
var prev=rawGet(STORAGE_KEY);
if(prev){

try{if(looksLikeProfile(JSON.parse(prev)))rawSet(BACKUP_KEY,prev);}catch(e){}
}
var data=clone(profile);
data.session=null;
data.savedAt=now();
return U.store.set(STORAGE_KEY,data);
}

function load(){

var MISSING={},loadWhy=null;
var say=function(status){
try{if(TC.ErrorLog&&typeof TC.ErrorLog.add==='function')TC.ErrorLog.add(('Career load: '+status+' (save '+loadWhy+')').slice(0,300),'saves');}catch(e){}
try{if(TC.Events&&typeof TC.Events.emit==='function')TC.Events.emit('career:loadfail',{status:status,why:loadWhy});}catch(e2){}
};
var v=U.store.get(STORAGE_KEY,MISSING);
if(v!==MISSING&&looksLikeProfile(v)){
try{var p=migrate(v);lastLoadInfo={status:'ok'};return p;}catch(e){loadWhy='migrate: '+String(e&&e.message!==undefined?e.message:e).slice(0,90);}
}
var raw=rawGet(STORAGE_KEY);
if(raw===null||raw===undefined){lastLoadInfo={status:'none'};return null;}
if(!loadWhy)loadWhy=raw==='TONK:BROKEN-CHUNKS'?'broken':v===MISSING?'parse':'shape';


rawSet(CORRUPT_KEY,raw);
var b=U.store.get(BACKUP_KEY,MISSING);
if(b!==MISSING&&looksLikeProfile(b)){
try{
var restored=migrate(b);
U.store.set(STORAGE_KEY,restored);
lastLoadInfo={status:'restored',corruptKey:CORRUPT_KEY};
say('restored');
return restored;
}catch(e2){}
}
lastLoadInfo={status:'lost',corruptKey:CORRUPT_KEY};
say('lost');
return null;
}


var B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function utf8Encode(str){
var out=[];
for(var i=0;i<str.length;i++){
var c=str.charCodeAt(i);
if(c>=0xD800&&c<=0xDBFF&&i+1<str.length){
var c2=str.charCodeAt(i+1);
if(c2>=0xDC00&&c2<=0xDFFF){c=0x10000+((c-0xD800)<<10)+(c2-0xDC00);i++;}
}
if(c<0x80)out.push(c);
else if(c<0x800)out.push(0xC0|(c>>6),0x80|(c&63));
else if(c<0x10000)out.push(0xE0|(c>>12),0x80|((c>>6)&63),0x80|(c&63));
else out.push(0xF0|(c>>18),0x80|((c>>12)&63),0x80|((c>>6)&63),0x80|(c&63));
}
return out;
}
function utf8Decode(bytes){
var s='',i=0;
while(i<bytes.length){
var b=bytes[i++],c;
if(b<0x80)c=b;
else if(b>=0xC0&&b<0xE0)c=((b&31)<<6)|(bytes[i++]&63);
else if(b>=0xE0&&b<0xF0)c=((b&15)<<12)|((bytes[i++]&63)<<6)|(bytes[i++]&63);
else if(b>=0xF0)c=((b&7)<<18)|((bytes[i++]&63)<<12)|((bytes[i++]&63)<<6)|(bytes[i++]&63);
else throw new Error('utf8');
if(c>0xFFFF){c-=0x10000;s+=String.fromCharCode(0xD800+(c>>10),0xDC00+(c&1023));}
else s+=String.fromCharCode(c);
}
return s;
}
function b64Encode(bytes){
var out='';
for(var i=0;i<bytes.length;i+=3){
var n=(bytes[i]<<16)|((bytes[i+1]||0)<<8)|(bytes[i+2]||0);
out+=B64[(n>>18)&63]+B64[(n>>12)&63]+(i+1<bytes.length?B64[(n>>6)&63]:'=')+(i+2<bytes.length?B64[n&63]:'=');
}
return out;
}
function b64Decode(s){
if(!/^[A-Za-z0-9+/]*={0,2}$/.test(s)||s.length%4!==0)throw new Error('base64');
var out=[];
for(var i=0;i<s.length;i+=4){
var a=B64.indexOf(s[i]),b=B64.indexOf(s[i+1]),c=s[i+2]==='='?0:B64.indexOf(s[i+2]),d=s[i+3]==='='?0:B64.indexOf(s[i+3]);
if(a<0||b<0||c<0||d<0)throw new Error('base64');
var n=(a<<18)|(b<<12)|(c<<6)|d;
out.push((n>>16)&255);
if(s[i+2]!=='=')out.push((n>>8)&255);
if(s[i+3]!=='=')out.push(n&255);
}
return out;
}
function checksum(json){
var a=hash('tonk-save:'+json),b=hash(json+':tonk-save:'+json.length);
return('00000000'+a.toString(16)).slice(-8)+('00000000'+b.toString(16)).slice(-8);
}
function codeError(code,msg){var e=new Error(msg);e.code=code;return e;}

function exportCode(profile){
var data=clone(profile);
data.session=null;
var json=JSON.stringify(data);
return CODE_PREFIX+'.'+b64Encode(utf8Encode(json))+'.'+checksum(json);
}
function importCode(str){
if(typeof str!=='string'|| !str.trim())throw codeError('empty','Paste a save code first.');
var s=str.replace(/\s+/g,'');
var parts=s.split('.');
if(parts.length!==3||parts[0]!==CODE_PREFIX)throw codeError('format',"That isn't a Matchday Cricket save code.");
var json;
try{json=utf8Decode(b64Decode(parts[1]));}catch(e){throw codeError('format','That save code is damaged: it could not be decoded.');}
if(checksum(json)!==parts[2].toLowerCase())throw codeError('checksum','That save code was changed or mistyped.');
var obj;
try{obj=JSON.parse(json);}catch(e){throw codeError('json','That save code is damaged: the data inside is unreadable.');}
if(!looksLikeProfile(obj))throw codeError('invalid',"That save code doesn't contain a career.");
if(typeof obj.version==='number'&&obj.version>VERSION)throw codeError('version','That save code is from a newer version of the game.');
try{return migrate(obj);}catch(e){throw codeError('invalid',"That save code doesn't contain a career.");}
}


function xpToNext(level){
if(level>=E().levelCap)return 0;
return Math.round(120+45*Math.pow(Math.max(0,level-1),1.3));
}
function trackRewardFor(level){
var t=findBy(D().TRACK,'level',level);
return t?clone(t.reward):null;
}
function bagName(id){var b=D().BAGS[id];return b?b.name:id;}
function describeReward(r){
if(!r)return'';
var parts=[];
if(r.coins)parts.push(r.coins+' coins');
if(r.bag)parts.push(bagName(r.bag));
if(r.item){var it=item(r.item);parts.push(it?it.name+' ('+D().RARITY[it.rarity].label+')':r.item);}
if(r.xp)parts.push(r.xp+' XP');
return parts.join(' + ');
}
function grantCoins(profile,amount,source){
amount=Math.round(amount);
if(!amount)return 0;
profile.coins=Math.max(0,profile.coins+amount);
if(amount>0)profile.stats.coinsEarned+=amount;
events.emit('coins',{amount:amount,total:profile.coins,source:source||null});
return amount;
}

function grantReward(profile,r,source){
var res={coins:0,bag:null,item:null,duplicate:false,levelUps:[]};
if(!r)return res;
if(r.coins)res.coins+=grantCoins(profile,r.coins,source);
if(r.bag&&D().BAGS[r.bag]){profile.bags[r.bag]=(profile.bags[r.bag]||0)+1;res.bag=r.bag;}
if(r.item&&item(r.item)){
res.item=r.item;
if(owns(profile,r.item)){
res.duplicate=true;
res.coins+=grantCoins(profile,D().RARITY[item(r.item).rarity].dupeCoins,'duplicate');
}else profile.inventory[r.item]=true;
}
if(r.xp)res.levelUps=addXp(profile,r.xp).levelUps;
return res;
}

function addXp(profile,amount){
amount=Math.max(0,Math.round(amount||0));
var from={level:profile.level,xp:profile.xp,need:xpToNext(profile.level)};
var levelUps=[];
profile.totalXp+=amount;
profile.stats.xpEarned+=amount;
if(profile.level<E().levelCap)profile.xp+=amount;
while(profile.level<E().levelCap&&profile.xp>=xpToNext(profile.level)){
profile.xp-=xpToNext(profile.level);
profile.level++;
profile.skillPoints++;
var reward=trackRewardFor(profile.level);
var res=grantReward(profile,reward,'track');
var lu={level:profile.level,reward:reward,label:describeReward(reward),duplicate:res.duplicate,coins:res.coins};
levelUps.push(lu);
events.emit('levelup',lu);
}
if(profile.level>=E().levelCap)profile.xp=0;
if(amount)events.emit('xp',{amount:amount,level:profile.level,xp:profile.xp});
return{gained:amount,from:from,to:{level:profile.level,xp:profile.xp,need:xpToNext(profile.level)},levelUps:levelUps};
}

function trackAhead(profile,n){
n=n||3;
var out=[];
for(var lv=profile.level+1;lv<=E().levelCap&&out.length<n;lv++){
var r=trackRewardFor(lv);
out.push({level:lv,reward:r,label:describeReward(r),owned: !!(r&&r.item&&owns(profile,r.item))});
}
return out;
}


function gearBonus(profile){
var b={timing:0,power:0,placement:0,nerve:0,running:0,focus:0};
var eq=profile.equipped||{};
SLOT_IDS.forEach(function(slot){
var it=eq[slot]?item(eq[slot]):null;
if(!it|| !owns(profile,it.id)|| !it.bat|| !it.bat.bonus)return;
ATTR_IDS.forEach(function(a){b[a]+=it.bat.bonus[a]||0;});
});
return b;
}
function effectiveRanks(profile){
var g=gearBonus(profile),r={};
ATTR_IDS.forEach(function(a){r[a]=Math.min(E().effectiveRankCap,(profile.attrs[a]||0)+g[a]);});
return r;
}

var PER_RANK={timing:0.035,power:0.012,placement:0.05,catches:0.02,nerve:0.05,running:0.025,nerveCalmAt:6,
eyeGrowth:0.025};





function focusFor(rank){
var F=D().FOCUS,r=Math.max(0,Math.min(F.maxRank,Math.floor(num(rank,0))));
var charges=F.charges;
for(var i=0;i<F.chargeRanks.length;i++)if(r>=F.chargeRanks[i])charges++;
var scale=F.scale0+(F.scaleMax-F.scale0)*r/F.maxRank;
return{charges:Math.min(F.maxCharges,charges),scale:Math.round(scale*1000)/1000};
}
function matchMods(profile){
var r=effectiveRanks(profile);
var eq=profile.equipped||{};
var batIt=item(eq.bat)||item(D().STARTER.bat),trIt=item(eq.trail)||item(D().STARTER.trail);
var celIt=eq.celebration?item(eq.celebration):null;
var K=PER_RANK;
return{
timingScale:1+K.timing*r.timing,
powerMul:1+K.power*r.power,
noiseMul:1-K.placement*r.placement,
catchMul:1-K.catches*r.placement,
edgeMul:1-K.nerve*r.nerve,
runTimeMul:1-K.running*r.running,
nerve:r.nerve>=K.nerveCalmAt,
eyeGrowth:Math.min(1.3,1+K.eyeGrowth*r.nerve),
focus:focusFor(r.focus),
ranks:r,
trail:trIt?{id:trIt.id,color:trIt.trail.color,style:trIt.trail.style}:null,
celebration:celIt?celIt.celebration:null,
bat:batIt?{id:batIt.id,blade:batIt.bat.blade,grip:batIt.bat.grip,sticker:batIt.bat.sticker,bonus:clone(batIt.bat.bonus),
polish:polishTier(profile,batIt.id),sheen:polishSheen(polishTier(profile,batIt.id))}:null
};
}
function rankCost(nextRank){return nextRank<=5?1:2;}
function spendSkillPoint(profile,attr){
if(ATTR_IDS.indexOf(attr)<0)return{error:'attr'};
var r=profile.attrs[attr]||0;
if(r>=E().attrMaxRank)return{error:'max'};
var cost=rankCost(r+1);
if(profile.skillPoints<cost)return{error:'points',need:cost};
profile.skillPoints-=cost;
profile.attrs[attr]=r+1;
return{ok:true,rank:r+1,cost:cost};
}
function pointsSpent(profile){
var s=0;
ATTR_IDS.forEach(function(a){for(var k=1;k<=(profile.attrs[a]||0);k++)s+=rankCost(k);});
return s;
}

function respec(profile){
var spent=pointsSpent(profile);
if(!spent)return{error:'nothing'};
var cost=profile.respecUsed?E().respecCost:0;
if(profile.coins<cost)return{error:'coins',need:cost-profile.coins};
if(cost){profile.coins-=cost;profile.stats.coinsSpent+=cost;events.emit('coins',{amount: -cost,total:profile.coins,source:'respec'});}
ATTR_IDS.forEach(function(a){profile.attrs[a]=0;});
profile.skillPoints+=spent;
profile.respecUsed=true;
return{ok:true,refunded:spent,cost:cost};
}
function pctText(x){
var v=Math.round(x*1000)/10;
return(v%1?v.toFixed(1):String(v))+'%';
}


function attrEffect(id,rank){
var K=PER_RANK,r=Math.max(0,Math.min(E().effectiveRankCap,Math.floor(num(rank,0))));
if(id==='focus'){
var f=focusFor(r);
return f.charges+(f.charges===1?' charge':' charges')+' a match · slow-mo '+f.scale+'×';
}
if(ATTR_IDS.indexOf(id)<0)return'';
if(!r)return'No bonus yet';
switch(id){
case'timing':return'+'+pctText(K.timing*r)+' timing windows';
case'power':return'+'+pctText(K.power*r)+' exit speed';
case'placement':return'\u2212'+pctText(K.placement*r)+' wayward · \u2212'+pctText(K.catches*r)+' catches';
case'nerve':return'\u2212'+pctText(K.nerve*r)+' edges'+(r>=K.nerveCalmAt?' · no last-over squeeze':'');
default:return'\u2212'+pctText(K.running*r)+' run time';
}
}



function attrInfo(profile){
var g=gearBonus(profile),r=effectiveRanks(profile),cap=E().effectiveRankCap;
return D().ATTRS.map(function(a){
var rank=profile.attrs[a.id]||0,maxed=rank>=E().attrMaxRank;
var nextEff=Math.min(cap,rank+1+g[a.id]);
var info={id:a.id,name:a.name,per:a.per,icon:a.icon,rank:rank,bonus:g[a.id],effective:r[a.id],
nextCost:maxed?null:rankCost(rank+1),max:E().attrMaxRank,
effect:attrEffect(a.id,r[a.id]),nextEffect:maxed?null:attrEffect(a.id,nextEff)};
if(a.id==='focus'){info.focus=focusFor(r.focus);info.nextFocus=maxed?null:focusFor(nextEff);}
return info;
});
}


var teamCache={};
function clubById(L,id){
var c=L?findBy(L.clubs,'id',id):null;
if(c)return c;
var Ls=D().LEAGUES;
for(var i=0;i<Ls.length;i++){c=findBy(Ls[i].clubs,'id',id);if(c)return c;}
return null;
}

function clubTeam(L,clubId){
var club=clubById(L,clubId);
if(!club)club={id:clubId,name:String(clubId),short:String(clubId)};
if(club.team&&TC.Data&&TC.Data.hasTeam&&TC.Data.hasTeam(club.team))return TC.Data.getTeam(club.team);
if(teamCache[club.id])return teamCache[club.id];
var rng=U.makeRng(hash('club:'+club.id));
var N=D().NAMES,used={};
var bowl=[null,null,null,null,null,null,'medium','spin','medium','fast','fast'];
var players=[];
var surs={},comicIn=false,isC=TC.ProData&&typeof TC.ProData.isComic==='function'?TC.ProData.isComic:null;
for(var i=0;i<11;i++){
var name,guard=0;
do{name=N.first[Math.floor(rng()*N.first.length)]+' '+N.last[Math.floor(rng()*N.last.length)];}while(used[name]&&guard++ <50);


var sur0=name.slice(name.indexOf(' ')+1);
if(surs[sur0]||(comicIn&&isC&&isC(sur0))){
var nr=U.makeRng(hash('club-name:'+club.id+':'+i)),f0=name.slice(0,name.indexOf(' '));
for(var q=0;q<40;q++){
var s1=N.last[Math.floor(nr()*N.last.length)];
if(!surs[s1]&& !(comicIn&&isC&&isC(s1))&& !used[f0+' '+s1]){name=f0+' '+s1;break;}
}
}
used[name]=true;
surs[name.slice(name.indexOf(' ')+1)]=true;
if(isC&&isC(name))comicIn=true;

var hh=hash('hand:'+name+':'+club.id),lb=hh%100<30,la=(hh>>>8)%100<(bowl[i]==='spin'?25:20);
players.push({name:name,short:shortName(name),bowl:bowl[i],look:{},seed:hash(name+':'+club.id),
bat:lb?'L':'R',arm:bowl[i]&&la?'L':'R'});
if(TC.Pron&&TC.Pron.g(name)==='f')players[i].g='f';
}
var kit=clone(club.kit)||{shirt:'#6E6E6E',trousers:'#EFE6D2',accent:'#C8F03C',helmet:'#2A2D35',cap:'#6E6E6E'};
var team={id:club.id,name:club.name,short:club.short,kit:kit,players:players,captain:0,keeper:5,generated:true};
teamCache[club.id]=team;
return team;
}

function playerTeam(profile){
var C=D().CLUB;
var base=TC.Data&&TC.Data.getTeam?TC.Data.getTeam(C.team):clubTeam(null,C.id);
var me={name:profile.name,short:shortName(profile.name),bowl:null,look:effectiveAppearance(profile),
seed:hash(profile.name+':'+profile.createdAt),isPlayer:true,bat:handOf(profile.bat),arm:handOf(profile.arm)};
if(profile.g==='f')me.g='f';
var players=base.players.slice();
players[0]=me;
return{id:base.id,name:base.name,short:base.short,blurb:base.blurb,kit:base.kit,players:players,
captain:0,keeper:typeof base.keeper==='number'&&base.keeper>0?base.keeper:players.length-1,isPlayerTeam:true};
}
function rivalPlayer(L,profile){
var r=L.rival;
return{name:r.name,short:r.short||shortName(r.name),bowl:r.type,look:clone(r.look),seed:hash('rival:'+r.name),
bat:handOf(r.bat),arm:handOf(r.arm),
rival:true,tag:r.tag,taunts:r.taunts.map(function(t){return ownText(t,profile);}),leagueId:L.id};
}

function ownText(t,profile){return TC.Pron&&typeof t==='string'?TC.Pron.fill(t,null,{own:profile||'m'}):t;}


function fixtureInfo(id){return D().fixtureById(id);}
function progressOf(profile,fid){
var fp=profile.career.fixtureProgress;
if(!fp[fid])fp[fid]={won:false,stars:[false,false,false],best:{runs:0,balls:0},attempts:0,firstWinAttempt:0,tabled:false,abandons:0,lossStreak:0};
return fp[fid];
}
function peekProgress(profile,fid){
return profile.career.fixtureProgress[fid]||{won:false,stars:[false,false,false],best:{runs:0,balls:0},attempts:0,firstWinAttempt:0,abandons:0,lossStreak:0};
}


function abandonFixture(profile,fixtureId){
var info=fixtureInfo(fixtureId);
if(!info)return{error:'fixture'};
var pr=progressOf(profile,info.fixture.id);
pr.abandons=(pr.abandons|0)+1;
return{ok:true,abandons:pr.abandons};
}









function assistFor(profile,fixtureId){
var info=fixtureInfo(fixtureId);
if(!profile|| !isObj(profile.career)|| !info)return null;
var A=D().ASSIST,losses=peekProgress(profile,info.fixture.id).lossStreak|0;
if(losses<A.after)return null;
var steps=Math.min(A.quips.length,losses-A.after+1);
var bonus=Math.min(A.cap,Math.round(A.step*steps*1000)/1000);
var pct=Math.round(bonus*100);
var catchBonus=Math.round(bonus*num(A.catchShare,0)*1000)/1000;
return{timingBonus:bonus,catchBonus:catchBonus,losses:losses,pct:pct,
label:'Coach: +'+pct+'% timing'+(catchBonus>0?', fewer catches':'')+' after '+losses+' tough losses',
short:'COACH +'+pct+'%',
quip:A.quips[steps-1]};
}

function fixtureConfig(profile,fixtureId){
var info=fixtureInfo(fixtureId);
if(!info)return null;
var L=info.league,f=info.fixture;
var pk=peekProgress(profile,f.id),attempts=pk.attempts,abandons=pk.abandons|0;
var rival=f.kind==='rival'?rivalPlayer(L,profile):null;
var opp=clubById(L,f.opponent);
var mods=matchMods(profile),assist=assistFor(profile,f.id);
if(assist){
mods.timingScale=Math.round(mods.timingScale*(1+assist.timingBonus)*1e6)/1e6;
if(assist.catchBonus>0)mods.catchMul=Math.round(mods.catchMul*(1-assist.catchBonus)*1e6)/1e6;
}
return{
mode:'chase',
overs:f.overs,
wickets:f.wickets,
target:f.target!==undefined?f.target:null,
sixesTarget:f.sixesTarget||undefined,
battingTeam:playerTeam(profile),
bowlingTeam:clubTeam(L,f.opponent),
difficultyId:L.difficultyId||'normal',

seed:hash(profile.seed+':'+f.id+':'+attempts+(abandons?':a'+abandons:'')),
objectives:clone(f.stars),
onFireEnabled:true,
rival:rival,
bowlerBias:rival?clone(L.rival.deliveryBias):null,
speedScale:L.speedScale,
final:f.kind==='final',
mods:mods,
assist:assist,
venue:f.venue||L.venue,
title:f.title,
blurb:f.blurb,
tier:L.tier,
careerMode:'career',
fixture:{id:f.id,kind:f.kind,title:f.title,blurb:f.blurb,leagueId:L.id,leagueIdx:info.leagueIdx,
leagueName:L.name,tier:L.tier,idx:info.idx,opponent:f.opponent,opponentName:opp?opp.name:f.opponent,
attempts:attempts}
};
}



function dailyTrialConfig(profile,date){
date=profileDay(profile)||(isDate(date)?date:dateStr());
var rng=U.makeRng(hash('tonk-trial:'+dateSeed(date)));
var T=D().TRIALS,Ls=D().LEAGUES;
var tpl=T[Math.floor(rng()*T.length)];
var L=Ls[Math.floor(rng()*Ls.length)];
var balls=tpl.overs*6;
var wickets=rng.int(tpl.wickets[0],tpl.wickets[1]);
var target=null,sixesTarget;
if(tpl.kind==='sixes')sixesTarget=rng.int(tpl.sixes[0],tpl.sixes[1]);
else if(tpl.kind==='thriller')target=rng.int(tpl.target[0],tpl.target[1]);
else target=Math.round(balls*rng.range(tpl.rate[0],tpl.rate[1]));
var r=L.rival;
var head=tpl.text.replace('{target}',target).replace('{balls}',balls).replace('{sixes}',sixesTarget);
var title=head+' vs '+r.name+' ('+r.tag+')';
var objective=tpl.kind==='sixes'?{type:'sixes',n:sixesTarget,label:'Hit '+sixesTarget+' sixes'}:
{type:'win',label:'Score '+target+' off '+balls+(wickets===1?', one life':'')};
return{
mode:'chase',overs:tpl.overs,wickets:wickets,target:target,sixesTarget:sixesTarget,
battingTeam:profile?playerTeam(profile):null,
bowlingTeam:clubTeam(L,r.team),
difficultyId:'normal',
seed:dateSeed(date),
objectives:[objective],
onFireEnabled:true,
rival:rivalPlayer(L,profile),
bowlerBias:clone(r.deliveryBias),
speedScale:Math.min(1,L.speedScale),
final:false,
mods:profile?matchMods(profile):null,
venue:L.venue,
title:title,
blurb:ownText(r.taunts[Math.floor(rng()*r.taunts.length)],profile),
careerMode:'trial',
date:date,
trial:{id:tpl.id,kind:tpl.kind,leagueId:L.id}
};
}


function liveOf(ms,extra){
var ls=TC.Match&&TC.Match.liveStats&&ms&&ms.live?TC.Match.liveStats(ms):{
runs:ms?ms.runs:0,wickets:ms?ms.wickets:0,balls:ms?ms.balls:0,
ballsRemaining:ms&&isFinite(ms.oversLimit)?Math.max(0,ms.oversLimit*6-ms.balls):null,
batRuns:ms?ms.runs-(ms.extras||0):0,perfects:ms&&ms.stats?ms.stats.perfect:0,maxPerfectStreak:0,
sixes:ms&&ms.stats?ms.stats.sixes:0,fours:ms&&ms.stats?ms.stats.fours:0,
boundaryRuns:ms&&ms.stats?ms.stats.sixes*6+ms.stats.fours*4:0,lofted:0,dotsLastOver:null,
maxSixStreak:0,bouncerSixes:0,perfectOvers:0,sixesInOverMax:0,fireBatRuns:0,fireFours:0,fireSixes:0,
fireSpells:0,longestFire:0,faced:ms?ms.balls:0,status:ms?ms.status:null,
groundRuns:0,maxRotateStreak:0,groundFours:0,maxEye:0,zones:0,bestRhythm:0,
callouts:{threads_gap:0,sweetly_placed:0,hard_running:0},
rhythmUnits:{runs:0,fours:0,sixes:0}
};
if(isObj(extra))for(var k in extra)if(Object.prototype.hasOwnProperty.call(extra,k)&&extra[k]!==undefined)ls[k]=extra[k];
return ls;
}
function checkObjective(o,won,ls){
var n=o.n||0;
switch(o.type){
case'win':return won;
case'balls_spare':return won&&(ls.ballsRemaining||0)>=n;
case'sixes':return ls.sixes>=n;
case'max_wickets':return ls.wickets<=n;
case'perfects':return ls.perfects>=n;
case'no_dots_last_over':return ls.dotsLastOver===0&&ls.faced>0;
case'boundary_runs':return ls.boundaryRuns>=n;
case'no_loft':return ls.lofted===0&&ls.faced>0;
case'score':return ls.runs>=n;
case'ground_runs':return(ls.groundRuns||0)>=n;
case'rotate_streak':return(ls.maxRotateStreak||0)>=n;
case'ground_fours':return(ls.groundFours||0)>=n;
case'in_the_zone':return(ls.zones||0)>=Math.max(1,n);
default:return false;
}
}

function evaluateObjectives(objectives,matchState,liveStats){
var ls=liveOf(matchState,liveStats),won= !!matchState&&matchState.status==='won';
return(objectives||[]).map(function(o){return!!checkObjective(o,won,ls);});
}

function objectiveStatus(objectives,matchState,liveStats){
var ls=liveOf(matchState,liveStats),st=matchState?matchState.status:'in_progress';
var over=st!=='in_progress',won=st==='won';
return(objectives||[]).map(function(o){
var n=o.n||0,done=false,failed=false,progress=null;
switch(o.type){
case'win':done=won;failed=over&& !won;break;
case'balls_spare':done=won&&ls.ballsRemaining>=n;failed=(over&& !done)||(ls.ballsRemaining!==null&&ls.ballsRemaining<n);break;
case'sixes':done=ls.sixes>=n;failed=over&& !done;progress=Math.min(ls.sixes,n)+'/'+n;break;
case'max_wickets':failed=ls.wickets>n;done=over&& !failed;progress=ls.wickets+'/'+n;break;
case'perfects':done=ls.perfects>=n;failed=over&& !done;progress=Math.min(ls.perfects,n)+'/'+n;break;
case'no_dots_last_over':{
var inFinal=matchState&&isFinite(matchState.oversLimit)&&matchState.balls>=(matchState.oversLimit-1)*6&&st==='in_progress';
if(over){done=ls.dotsLastOver===0&&ls.faced>0;failed= !done;}
else if(inFinal)failed=ls.dotsThisOver>0;
break;
}
case'boundary_runs':done=ls.boundaryRuns>=n;failed=over&& !done;progress=Math.min(ls.boundaryRuns,n)+'/'+n;break;
case'no_loft':failed=ls.lofted>0;done=over&& !failed&&ls.faced>0;break;
case'score':done=ls.runs>=n;failed=over&& !done;progress=Math.min(ls.runs,n)+'/'+n;break;
case'ground_runs':done=(ls.groundRuns||0)>=n;failed=over&& !done;progress=Math.min(ls.groundRuns||0,n)+'/'+n;break;
case'rotate_streak':done=(ls.maxRotateStreak||0)>=n;failed=over&& !done;progress=Math.min(ls.maxRotateStreak||0,n)+'/'+n;break;
case'ground_fours':done=(ls.groundFours||0)>=n;failed=over&& !done;progress=Math.min(ls.groundFours||0,n)+'/'+n;break;
case'in_the_zone':done=(ls.zones||0)>=Math.max(1,n);failed=over&& !done;
if(n>1)progress=Math.min(ls.zones||0,n)+'/'+n;
break;
}
if(over&& !won&&o.type!=='win'){failed=true;done=false;}
return{type:o.type,label:o.label,done:done,failed:failed,progress:progress};
});
}



function scaledXp(base,level){
var k=E().rewardXpPerLevel||0;
return Math.round(base*(1+k*Math.max(0,(level||1)-1))/10)*10;
}
function scaleRewards(list,level){
list.forEach(function(c){if(c&&c.reward&& !c.claimed)c.reward.xp=scaledXp(templateXp(c.tpl),level);});
}
function templateXp(tplId){var t=findBy(D().CHALLENGE_TEMPLATES,'id',tplId);return t?t.xp:0;}
function templatesOf(tier){return D().CHALLENGE_TEMPLATES.filter(function(t){return t.tier===tier;});}
function makeChallenge(tpl,rng,id){
var lo=tpl.n[0],hi=tpl.n[1],step=tpl.step||1;
var n=lo+step*Math.floor(rng()*(Math.floor((hi-lo)/step)+1));
return{id:id,tpl:tpl.id,tier:tpl.tier,text:tpl.text.replace('{n}',n),stat:tpl.stat,n:n,progress:0,
done:false,claimed:false,reward:{coins:tpl.coins,xp:tpl.xp,bag:tpl.bag||null}};
}


function rollTier(tier,rng,alt,id){
var pool=templatesOf(tier);
var classic=pool.filter(function(t){return!t.ground;}),ground=pool.filter(function(t){return!!t.ground;});
var c=makeChallenge(classic[Math.floor(rng()*classic.length)],rng,id);
if(ground.length&&alt()<ground.length/pool.length)c=makeChallenge(ground[Math.floor(alt()*ground.length)],alt,id);
return c;
}
function dailyChallengesFor(date){
var rng=U.makeRng(hash('tonk-daily:'+dateSeed(date))),alt=U.makeRng(hash('tonk-daily-ground:'+dateSeed(date)));
return TIERS.map(function(tier,slot){return rollTier(tier,rng,alt,date+':'+slot);});
}
function weeklyChallengeFor(date){
var wk=weekId(date);
var c=rollTier('weekly',U.makeRng(hash('tonk-weekly:'+wk)),U.makeRng(hash('tonk-weekly-ground:'+wk)),'week:'+wk);
c.week=wk;
return c;
}


function rollDaily(profile,t){
var d=profile.daily;
var today=dateStr(t);
if(d.date&&today<=d.date)return{newDay:false,backwards:today<d.date,date:d.date};
d.date=today;

var nextDay,saverUsed=false;
if(!d.lastClaimDate)nextDay=1;
else{
var gap=daysBetween(d.lastClaimDate,today);
if(gap===1)nextDay=d.loginDay%7+1;
else if(gap===2&&d.saverWeek!==weekId(today)){nextDay=d.loginDay%7+1;d.saverWeek=weekId(today);saverUsed=true;}
else nextDay=1;
}
d.loginPending=true;
d.pendingDay=nextDay;
d.saverUsed=saverUsed;
d.challenges=dailyChallengesFor(today);
d.rerolled=false;
if(!d.weekly||d.weekly.week!==weekId(today))d.weekly=weeklyChallengeFor(today);
scaleRewards(d.challenges.concat([d.weekly]),profile.level);
var tr=d.trial;
if(tr.lastCompletedDate&&daysBetween(tr.lastCompletedDate,today)>1)tr.streak=0;
tr.date=today;tr.best=null;tr.completed=false;tr.attempts=0;
profile.stats.daysPlayed++;
return{newDay:true,backwards:false,saverUsed:saverUsed,date:today};
}
function loginRewardFor(day){
var r=D().LOGIN_CALENDAR[Math.max(1,Math.min(7,day))-1];
var out={day:r.day};
if(r.coins)out.coins=r.coins;
if(r.bag)out.bag=r.bag;
out.label=describeReward(out);
return out;
}

function tick(profile,t){
var r=rollDaily(profile,typeof t==='number'?t:now());
var d=profile.daily;
return{loginReward:d.loginPending?loginRewardFor(d.pendingDay):null,newDay:r.newDay,date:d.date,
day:d.loginPending?d.pendingDay:d.loginDay,saverUsed:r.newDay?r.saverUsed:false,clockBackwards: !!r.backwards};
}
function claimLogin(profile){
var d=profile.daily;
if(!d.loginPending|| !d.date)return null;
if(d.lastClaimDate&&d.date<=d.lastClaimDate){d.loginPending=false;return null;}
var reward=loginRewardFor(d.pendingDay||1);
grantReward(profile,reward,'login');
d.loginDay=reward.day;
d.lastClaimDate=d.date;
d.loginPending=false;
profile.stats.loginClaims++;
if(reward.day===7)profile.stats.loginWeeks++;
reward.achievements=checkAchievements(profile);
return reward;
}
function allChallenges(profile){
var d=profile.daily,list=(Array.isArray(d.challenges)?d.challenges:[]).filter(isObj);
if(isObj(d.weekly))list.push(d.weekly);
return list;
}
function bump(profile,stat,value,out){
if(!value)return;
allChallenges(profile).forEach(function(c){
if(!c||c.stat!==stat||c.done)return;
c.progress=MAX_STATS[stat]?Math.max(c.progress,value):c.progress+value;
if(c.progress>=c.n){
c.progress=c.n;c.done=true;
var e={kind:'challenge',id:c.id,text:c.text,tier:c.tier,reward:clone(c.reward)};
out.push(e);
events.emit('challenge',e);
}
});
}
function claimChallenge(profile,id){
var c=findBy(allChallenges(profile),'id',id);
if(!c)return{error:'missing'};
if(!c.done)return{error:'not_done'};
if(c.claimed)return{error:'claimed'};
c.claimed=true;
var rw=isObj(c.reward)?c.reward:{};
var res=grantReward(profile,{coins:rw.coins,bag:rw.bag,xp:rw.xp},'challenge');
profile.stats.challengesClaimed++;
return{ok:true,coins:rw.coins||0,xp:rw.xp||0,bag:rw.bag||null,levelUps:res.levelUps,achievements:checkAchievements(profile)};
}

function rerollChallenge(profile,id){
var d=profile.daily;
if(d.rerolled)return{error:'used'};
var idx= -1;
for(var i=0;i<d.challenges.length;i++)if(d.challenges[i]&&d.challenges[i].id===id)idx=i;
if(idx<0)return{error:'missing'};
var cur=d.challenges[idx];
if(cur.done||cur.claimed)return{error:'done'};
var pool=templatesOf(cur.tier).filter(function(t){return t.id!==cur.tpl;});
if(!pool.length)return{error:'missing'};
var rng=U.makeRng(hash('tonk-reroll:'+d.date+':'+idx));
var next=makeChallenge(pool[Math.floor(rng()*pool.length)],rng,d.date+':'+idx+':r');
next.reward.xp=scaledXp(next.reward.xp,profile.level);
d.challenges[idx]=next;
d.rerolled=true;
return{ok:true,challenge:clone(next)};
}


function statValue(profile,stat){
if(stat==='level')return profile.level;
if(stat==='itemsOwned')return Object.keys(profile.inventory).length;
if(stat==='batsOwned')return Object.keys(profile.inventory).filter(function(id){var it=item(id);return it&&it.type==='bat';}).length;
if(stat==='showroomBats'){
var max=D().POLISH.tiers.length,pol=isObj(profile.polish)?profile.polish:{};
return Object.keys(pol).filter(function(id){return pol[id]>=max;}).length;
}
return profile.stats[stat]||0;
}
function checkAchievements(profile){
var out=[];
D().ACHIEVEMENTS.forEach(function(a){
var st=profile.achievements[a.id];
var v=statValue(profile,a.stat);
if(!isObj(st)){if(!v)return;st=profile.achievements[a.id]={progress:0,unlocked:false,claimed:false};}
st.progress=Math.min(v,a.goal);
if(!st.unlocked&&v>=a.goal){
st.unlocked=true;
var e={kind:'achievement',id:a.id,name:a.name,desc:a.desc,icon:a.icon,coins:a.coins,xp:a.xp};
out.push(e);
events.emit('achievement',e);
}
});
if(profile.session)profile.session.completed=profile.session.completed.concat(out);
return out;
}
function claimAchievement(profile,id){
var a=findBy(D().ACHIEVEMENTS,'id',id),st=profile.achievements[id];
if(!a|| !isObj(st))return{error:'missing'};
if(!st.unlocked)return{error:'locked'};
if(st.claimed)return{error:'claimed'};
st.claimed=true;
profile.stats.achievementsClaimed++;
var res=grantReward(profile,{coins:a.coins,xp:a.xp},'achievement');
return{ok:true,coins:a.coins,xp:a.xp,levelUps:res.levelUps,achievements:checkAchievements(profile)};
}


function newSession(data){
data=data||{};
return{mode:data.mode||'quick',fixtureId:data.fixtureId||null,balls:0,legal:0,runs:0,score:0,
sixStreak:0,perfectStreak:0,over: -1,overSixes:0,overPerfects:0,netsDotRun:0,rotateStreak:0,completed:[]};
}
function sessionOf(profile,data){
if(!profile.session)profile.session=newSession(data);
return profile.session;
}
function trackBall(profile,b){
var out=[];
var s=sessionOf(profile,b),st=profile.stats;
s.balls++;
var wide= !!b.wide||b.extrasType==='wide';
var legal=b.legal!==false&& !wide&&b.extrasType!=='noball';
if(!wide){
var runs=Math.max(0,b.runs|0);
st.runs+=runs;s.runs+=runs;
if(legal){st.balls++;s.legal++;}
if(typeof b.over==='number'&&b.over!==s.over){s.over=b.over;s.overSixes=0;s.overPerfects=0;}
if(b.boundary===6){
st.sixes++;s.sixStreak++;s.overSixes++;
if(s.sixStreak===3){st.hatTrickSixes++;bump(profile,'hat_trick_sixes',1,out);}
if(s.overSixes===6)st.sixSixes++;
if(b.bouncer){st.sixOffBouncer++;bump(profile,'six_bouncer',1,out);}
}else s.sixStreak=0;
if(b.boundary===4)st.fours++;
if(b.lofted)st.lofted++;
if(b.perfect){
st.perfects++;s.perfectStreak++;s.overPerfects++;
if(s.overPerfects===6)st.perfectOvers++;
}else if(b.grade&&b.grade!=='leave')s.perfectStreak=0;
if(b.dismissal==='bowled'&&b.yorker)st.bowledByYorker++;
if(b.matchMode==='nets'&&legal){
s.netsDotRun=runs===0?s.netsDotRun+1:0;
if(s.netsDotRun>=6&& !st.teaBreak)st.teaBreak=1;
}
bump(profile,'sixes',b.boundary===6?1:0,out);
bump(profile,'fours',b.boundary===4?1:0,out);
bump(profile,'boundaries',b.boundary?1:0,out);
bump(profile,'runs',runs,out);
bump(profile,'perfects',b.perfect?1:0,out);
bump(profile,'perfect_streak',s.perfectStreak,out);

var ground=b.boundary?0:runs;
st.groundRuns=(st.groundRuns||0)+ground;
bump(profile,'ground_runs',ground,out);
if(b.callout==='threads_gap'){st.groundFours=(st.groundFours||0)+1;bump(profile,'ground_fours',1,out);}
if(legal){
s.rotateStreak=b.rotated?(s.rotateStreak||0)+1:0;
if(s.rotateStreak>(st.rotateBest||0))st.rotateBest=s.rotateStreak;
bump(profile,'rotate_streak',s.rotateStreak,out);
}
if(b.zone){st.zones=(st.zones||0)+1;bump(profile,'zones',1,out);}
}
var score=typeof b.score==='number'?b.score:s.runs;
s.score=score;
bump(profile,'innings_runs',score,out);
if(b.events&&b.events.indexOf('on_fire')>=0){st.onFireCount++;bump(profile,'on_fire',1,out);}
var ach=checkAchievements(profile);
s.completed=s.completed.concat(out);
return out.concat(ach);
}
function trackMatchEnd(profile,m){
var out=[],st=profile.stats;
st.matches++;
if(m.mode==='career')st.careerMatches++;
else if(m.mode==='trial')st.trialMatches++;
else st.quickMatches++;
if(m.won)st.wins++;
if(m.won&&m.mode==='career')st.careerWins++;
if((m.runs||0)>st.bestScore)st.bestScore=m.runs;
if((m.sixes||0)>st.mostSixesInnings)st.mostSixesInnings=m.sixes;
if((m.longestFire||0)>st.longestOnFire)st.longestOnFire=m.longestFire;
if(m.won&&m.superOver)st.superOverWins++;
var grounded=m.won&&m.lofted===0&&(m.faced||0)>0;
if(grounded&&m.mode==='career')st.groundedWins++;
bump(profile,'matches',1,out);
bump(profile,'wins',m.won?1:0,out);
bump(profile,'career_wins',m.won&&m.mode==='career'?1:0,out);
bump(profile,'superover_wins',m.won&&m.superOver?1:0,out);
bump(profile,'three_star_wins',m.threeStars?1:0,out);
bump(profile,'grounded_wins',grounded?1:0,out);
bump(profile,'stars',m.newStars||0,out);
bump(profile,'innings_runs',m.runs||0,out);
if(profile.session)profile.session.completed=profile.session.completed.concat(out);
return out.concat(checkAchievements(profile));
}







function trackEvent(profile,evt,data){
rollDaily(profile,now());
data=data||{};
if(evt==='match_start'){profile.session=newSession(data);return[];}
if(evt==='ball')return trackBall(profile,data);
if(evt==='match_end')return trackMatchEnd(profile,data);
return[];
}

function ballEventFrom(state,br,contact,delivery,mode){
br=br||{};
var lb=state&&state.lastBall&&state.lastBall.result===br?state.lastBall:(state&&state.lastBall)||{};
var wide=br.extrasType==='wide';
var legal=br.legal!==false&& !br.extrasType;
var balls=state?state.balls:0;
var over=legal?Math.floor((balls-1)/6):Math.floor(balls/6);
var length=br.length||(delivery?delivery.length:null);
return{
mode:mode||null,matchMode:state?state.mode:null,
runs:wide?0:(br.runs|0),boundary:br.boundary||null,
perfect:br.timingGrade==='perfect',grade:br.timingGrade||null,
onFire: !!lb.onFire,bouncer: !!(br.bouncer||(contact&&contact.bouncer)),yorker:length==='yorker',
dismissal:lb.out&&br.dismissal?br.dismissal.how:null,
lofted: !!br.lofted,legal:legal,wide:wide,extrasType:br.extrasType||null,
over:over,ballInOver:legal?((balls-1)%6)+1:balls%6,
score:state?state.runs:0,events:lb.events?lb.events.slice():[],

callout:lb.callout||null,
rotated:legal&& !lb.out&& !br.boundary&&((br.runs|0)%2===1),
zone: !!(lb.detail&&lb.detail.eye_level&&lb.detail.eye_level.up&&lb.detail.eye_level.level===3),
rhythmMult:typeof lb.rhythmMult==='number'?lb.rhythmMult:1
};
}

function coinsForBall(b,mode){
b=b||{};
var c=E().coins,runs=b.wide?0:Math.max(0,b.runs|0);
var base=runs*c.run+(b.boundary===4?c.four:0)+(b.boundary===6?c.six:0);

var rm=Math.min(2,Math.max(1,num(b.rhythmMult,1)));
var v=base*rm+(b.onFire?base:0)+calloutValue(c,b.callout);
return mode==='quick'?v*E().quickRate:v;
}

function calloutValue(tab,kind){
var t=tab&&tab.callout;
return kind&&t&&Object.prototype.hasOwnProperty.call(t,kind)?num(t[kind],0):0;
}


function fixtureStars(profile,f){var p=profile.career.fixtureProgress[f.id];return p?count(p.stars):0;}
function leagueRaw(profile,i){
var L=D().LEAGUES[i],fp=profile.career.fixtureProgress;
var stars=0,allRegularWon=true,finalWon=false;
L.fixtures.forEach(function(f){
var p=fp[f.id];
stars+=p?count(p.stars):0;
if(f.kind==='final')finalWon= !!(p&&p.won);
else if(!(p&&p.won))allRegularWon=false;
});
var maxStars=L.fixtures.length*3;
var need=Math.ceil(maxStars*L.unlockStarPct-1e-9);
return{L:L,stars:stars,maxStars:maxStars,need:need,finalUnlocked:allRegularWon,won:finalWon,gate:stars>=need};
}
function leagueUnlockedList(profile){
var out=[],Ls=D().LEAGUES;
for(var i=0;i<Ls.length;i++){
if(i===0){out.push(true);continue;}
var prev=leagueRaw(profile,i-1);
out.push(out[i-1]&&prev.won&&prev.gate);
}
return out;
}
function highestUnlocked(profile){
var u=leagueUnlockedList(profile),h=0;
for(var i=0;i<u.length;i++)if(u[i])h=i;
return h;
}
function leagueStatus(profile,i){
var Ls=D().LEAGUES;
if(!(i>=0&&i<Ls.length))return null;
var raw=leagueRaw(profile,i),L=raw.L;
var unlocked=leagueUnlockedList(profile)[i];
var prevWon=true;
var fixtures=L.fixtures.map(function(f,j){
var p=peekProgress(profile,f.id);
var fu=unlocked&&(f.kind==='final'?raw.finalUnlocked:(j===0||prevWon));
if(f.kind!=='final')prevWon= !!p.won;
return{id:f.id,kind:f.kind,title:f.title,blurb:f.blurb,unlocked:fu,won: !!p.won,stars:p.stars.slice(),
starCount:count(p.stars),best:clone(p.best),attempts:p.attempts,objectives:f.stars.map(function(o){return o.label;})};
});
return{id:L.id,name:L.name,tier:L.tier,venue:L.venue,overs:L.overs,unlocked:unlocked,stars:raw.stars,
maxStars:raw.maxStars,starsNeeded:raw.need,starGateMet:raw.gate,finalUnlocked:unlocked&&raw.finalUnlocked,
won:raw.won,complete:raw.won&&raw.gate,table:sortedTable(profile,L),fixtures:fixtures,
rival:{name:L.rival.name,tag:L.rival.tag,type:L.rival.type,look:clone(L.rival.look),item:L.rival.item,
beaten:fixtures.some(function(f){return f.kind==='rival'&&f.won;})},
rewards:clone(L.rewards),trophy:profile.career.trophies[L.id]||null};
}

function continueTarget(profile){
var li=highestUnlocked(profile),st=leagueStatus(profile,li);
for(var i=0;i<st.fixtures.length;i++){
var f=st.fixtures[i];
if(f.unlocked&& !f.won)return{leagueIdx:li,fixtureId:f.id,reason:f.kind==='final'?'final':'next'};
}
var best=null;
st.fixtures.forEach(function(f){if(f.starCount<3&&(!best||f.starCount<best.starCount))best=f;});
var lastLeague=li===D().LEAGUES.length-1;
if(!st.starGateMet&&best&& !lastLeague)return{leagueIdx:li,fixtureId:best.id,reason:'stars',starsNeeded:st.starsNeeded-st.stars};
return{leagueIdx:li,fixtureId:best?best.id:st.fixtures[st.fixtures.length-1].id,reason:'done'};
}


function tableRow(id,name,short,you){
return{id:id,name:name,short:short,you: !!you,p:0,w:0,l:0,t:0,pts:0,rf:0,bf:0,ra:0,bb:0};
}
function blankTable(L){
var C=D().CLUB;
return[tableRow('YOU',C.name,C.short,true)].concat(L.clubs.map(function(c){return tableRow(c.id,c.name,c.short,false);}));
}
function ensureTable(profile,L){
var t=profile.career.tables[L.id];
if(Array.isArray(t)&&t.length===L.clubs.length+1)return t;
t=profile.career.tables[L.id]=blankTable(L);
return t;
}
function nrrOf(r){return(r.bf?r.rf/(r.bf/6):0)-(r.bb?r.ra/(r.bb/6):0);}
function sortedTable(profile,L){
var t=profile.career.tables[L.id];
var rows=(Array.isArray(t)&&t.length===L.clubs.length+1?t:blankTable(L)).map(function(r){
var o=clone(r);o.nrr=Math.round(nrrOf(r)*1000)/1000;return o;
});
rows.sort(function(a,b){return b.pts-a.pts||b.nrr-a.nrr||(a.you? -1:b.you?1:a.name<b.name? -1:1);});
rows.forEach(function(r,i){r.pos=i+1;});
return rows;
}
function result(rowA,rowB,aRuns,aBalls,bRuns,bBalls){
rowA.p++;rowB.p++;
rowA.rf+=aRuns;rowA.bf+=aBalls;rowA.ra+=bRuns;rowA.bb+=bBalls;
rowB.rf+=bRuns;rowB.bf+=bBalls;rowB.ra+=aRuns;rowB.bb+=aBalls;
if(aRuns>bRuns){rowA.w++;rowA.pts+=2;rowB.l++;}
else if(bRuns>aRuns){rowB.w++;rowB.pts+=2;rowA.l++;}
else{rowA.t++;rowB.t++;rowA.pts++;rowB.pts++;}
}

function recordTableRound(profile,L,f,ms){
var rows=ensureTable(profile,L);
var rng=U.makeRng(hash(profile.seed+':table:'+f.id));
var me=findBy(rows,'id','YOU'),opp=findBy(rows,'id',f.opponent);
var full=f.overs*6;
var allOut=isFinite(ms.wicketsLimit)&&ms.wickets>=ms.wicketsLimit;
var myBalls=allOut?full:Math.max(1,ms.balls);
var won=ms.status==='won';
var oppRuns=ms.target!==null&&ms.target!==undefined?ms.target-1:
(won?Math.max(0,ms.runs-1-rng.int(0,6)):ms.runs+1+rng.int(0,6));
if(opp&&me){
var myRuns=won&&oppRuns>=ms.runs?oppRuns+1:ms.runs;
if(!won&&ms.status!=='tied'&&myRuns>=oppRuns)oppRuns=myRuns+1;
if(ms.status==='tied')oppRuns=myRuns;
result(me,opp,myRuns,myBalls,oppRuns,full);
}
var others=rows.filter(function(r){return!r.you&&(!opp||r.id!==opp.id);});
for(var i=others.length-1;i>0;i--){var j=Math.floor(rng()*(i+1));var tmp=others[i];others[i]=others[j];others[j]=tmp;}
for(var k=0;k+1<others.length;k+=2){
var ov=L.overs*6;
var aR=Math.round(ov*rng.range(1.25,2.05)),bR=Math.round(ov*rng.range(1.25,2.05));
var bBalls=bR>aR?Math.max(6,Math.round(ov*rng.range(0.7,1))):ov;
result(others[k],others[k+1],aR,ov,bR,bBalls);
}
}


function nearMissLine(ms,attempts){
if(!ms||(ms.status!=='lost'&&ms.status!=='tied'))return null;
var NM=D().NEAR_MISS,n,list;
if(ms.goal&&ms.stats.sixes<ms.goal.sixes){
n=ms.goal.sixes-ms.stats.sixes;
if(n>1)return null;
list=NM.sixes;
return list[(attempts+n)%list.length].replace('{n}',n===1?'One six':n+' sixes');
}
if(ms.target===null||ms.target===undefined)return null;
n=ms.target-ms.runs;
if(n<=0||n>Math.max(5,Math.round(ms.target*0.12)))return null;
list=NM.runs;
return list[(attempts+n)%list.length].replace('{n}',n+(n===1?' run':' runs'));
}

function winCoins(tier){var c=E().coins;return c.win+(c.winPerTier||0)*Math.max(0,tier-1);}
function starCoins(tier){var c=E().coins;return c.star+(c.starPerTier||0)*Math.max(0,tier-1);}

function restoreProfile(profile,snap){
Object.keys(profile).forEach(function(k){if(!Object.prototype.hasOwnProperty.call(snap,k))delete profile[k];});
Object.keys(snap).forEach(function(k){profile[k]=snap[k];});
}


function completeMatch(profile,ctx){
var snap=clone(profile);
try{return applyMatch(profile,ctx);}catch(e){restoreProfile(profile,snap);throw e;}
}
function applyMatch(profile,ctx){
ctx=ctx||{};
var ms=ctx.matchState;
if(!ms)throw new Error('TC.Career.completeMatch needs ctx.matchState');
rollDaily(profile,now());
var mode=ctx.mode==='career'||ctx.mode==='trial'?ctx.mode:'quick';
var EC=E(),cz=EC.coins,xz=EC.xp;
var ls=liveOf(ms,ctx.liveStats);
var won=ms.status==='won';
var info=null,L=null,f=null,tier=1;
if(mode==='career'){
info=fixtureInfo(ctx.fixtureId);
if(!info)throw new Error('TC.Career.completeMatch: unknown fixture '+ctx.fixtureId);
L=info.league;f=info.fixture;tier=L.tier;
}
var unlockedBefore=leagueUnlockedList(profile);
var s=sessionOf(profile,{mode:mode,fixtureId:ctx.fixtureId});
var st=profile.stats;
var carry=[];


if(!s.balls){
st.runs+=ls.batRuns;st.balls+=ls.balls;st.sixes+=ls.sixes;st.fours+=ls.fours;
st.perfects+=ls.perfects;st.lofted+=ls.lofted;st.onFireCount+=ls.fireSpells||0;
if(ls.maxSixStreak>=3)st.hatTrickSixes++;
if(ls.sixesInOverMax>=6)st.sixSixes++;
st.perfectOvers+=ls.perfectOvers||0;
st.sixOffBouncer+=ls.bouncerSixes||0;
bump(profile,'sixes',ls.sixes,carry);bump(profile,'fours',ls.fours,carry);
bump(profile,'boundaries',ls.sixes+ls.fours,carry);bump(profile,'runs',ls.batRuns,carry);
bump(profile,'perfects',ls.perfects,carry);bump(profile,'perfect_streak',ls.maxPerfectStreak,carry);
bump(profile,'on_fire',ls.fireSpells||0,carry);bump(profile,'six_bouncer',ls.bouncerSixes||0,carry);
bump(profile,'hat_trick_sixes',ls.maxSixStreak>=3?1:0,carry);
st.groundRuns=(st.groundRuns||0)+(ls.groundRuns||0);st.groundFours=(st.groundFours||0)+(ls.groundFours||0);
st.zones=(st.zones||0)+(ls.zones||0);
if((ls.maxRotateStreak||0)>(st.rotateBest||0))st.rotateBest=ls.maxRotateStreak;
bump(profile,'ground_runs',ls.groundRuns||0,carry);bump(profile,'ground_fours',ls.groundFours||0,carry);
bump(profile,'zones',ls.zones||0,carry);bump(profile,'rotate_streak',ls.maxRotateStreak||0,carry);
s.completed=s.completed.concat(carry);
}


var stars=[false,false,false],newStars=[false,false,false],firstWin=false,prog=null;
if(f){
prog=progressOf(profile,f.id);
prog.attempts++;
var ev=evaluateObjectives(f.stars,ms,ls);
for(var i=0;i<3;i++){
stars[i]=won&& !!ev[i];
newStars[i]=stars[i]&& !prog.stars[i];
if(stars[i])prog.stars[i]=true;
}
firstWin=won&& !prog.won;
if(won){prog.won=true;if(!prog.firstWinAttempt)prog.firstWinAttempt=prog.attempts;}
prog.lossStreak=won?0:(prog.lossStreak|0)+1;
if(ms.runs>prog.best.runs||(won&&(!prog.best.balls||ms.balls<prog.best.balls)))prog.best={runs:ms.runs,balls:ms.balls};
}
var nNew=count(newStars);
st.starsEarned+=nNew;




var rate=mode==='quick'?EC.quickRate:1;
var coinLines=[];
function cl(label,amount){amount=Math.round(amount*rate);if(amount)coinLines.push({label:label,amount:amount});return amount;}
cl('Runs',ls.batRuns*cz.run);
cl('Fours',ls.fours*cz.four);
cl('Sixes',ls.sixes*cz.six);
cl('ON FIRE ×2',ls.fireBatRuns*cz.run+ls.fireFours*cz.four+ls.fireSixes*cz.six);

var ru=ls.rhythmUnits||{},co=ls.callouts||{};
cl('Rhythm bonus',num(ru.runs,0)*cz.run+num(ru.fours,0)*cz.four+num(ru.sixes,0)*cz.six);
function groundOf(tab){
return(co.threads_gap||0)*calloutValue(tab,'threads_gap')+(co.sweetly_placed||0)*calloutValue(tab,'sweetly_placed')+
(co.hard_running||0)*calloutValue(tab,'hard_running');
}
cl('Ground game',groundOf(cz));
if(won&&mode!=='trial')cl('Win',winCoins(tier));
if(nNew)cl('New star'+(nNew>1?'s ×'+nNew:''),nNew*starCoins(tier));



var xpLines=[];
function xl(label,amount){amount=Math.round(amount*rate);if(amount)xpLines.push({label:label,amount:amount});return amount;}
xl('Runs',ls.batRuns*xz.run);
xl('Fours',ls.fours*xz.four);
xl('Sixes',ls.sixes*xz.six);
xl('Perfect timing',ls.perfects*xz.perfect);

xl('Rhythm bonus',num(ru.runs,0)*xz.run);
xl('Ground game',groundOf(xz));
if(won&&mode!=='trial')xl('Win',xz.win*tier);
if(nNew)xl('New star'+(nNew>1?'s ×'+nNew:''),nNew*xz.star);





var trialInfo=null;
if(mode==='trial'){
var tr=profile.daily.trial,today=rulesDay(profile);
var tday=isDate(ctx.date)?ctx.date:isDate(ms.date)?ms.date:today;
if(tday>today)tday=today;
var forToday=tday===today,bookable=forToday||tday===addDays(today,-1);
var sc=ms.goal?ms.stats.sixes:ms.runs;
if(forToday){
tr.attempts++;
if(tr.best===null||sc>tr.best)tr.best=sc;
}
if(ms.runs>profile.records.trialBest)profile.records.trialBest=ms.runs;
var already=forToday?tr.completed: !!tr.lastCompletedDate&&tr.lastCompletedDate>=tday;
if(won&&bookable&& !already&&(!tr.lastCompletedDate||tday>tr.lastCompletedDate)){
var prevStreak=tr.lastCompletedDate&&daysBetween(tr.lastCompletedDate,tday)===1?Math.max(tr.lastStreak||0,tr.streak):0;
if(forToday)tr.completed=true;
tr.streak=prevStreak+1;
tr.lastStreak=tr.streak;
tr.lastCompletedDate=tday;
st.trialsCompleted++;
if(tr.streak>st.trialStreakBest)st.trialStreakBest=tr.streak;
var TR=D().TRIAL_REWARD;
coinLines.push({label:forToday?'Daily Trial':"Yesterday's Trial",amount:TR.coins,trial:true});
var streakBonus=TR.streakCoins*Math.min(TR.streakCap,tr.streak);
if(streakBonus)coinLines.push({label:'Trial streak ×'+tr.streak,amount:streakBonus,trial:true});
xpLines.push({label:forToday?'Daily Trial':"Yesterday's Trial",amount:scaledXp(TR.xp,profile.level)});
bump(profile,'trial_complete',1,s.completed);
trialInfo={completed:true,first:true,streak:tr.streak,best:forToday?tr.best:sc,date:tday,late: !forToday,expired:false};
}else{
trialInfo={completed:forToday?tr.completed:already,first:false,streak:tr.streak,best:forToday?tr.best:sc,
date:tday,late: !forToday,expired: !bookable};
}
}

var coinTotal=0,xpTotal=0,trialCoins=0;
coinLines.forEach(function(l){coinTotal+=l.amount;if(l.trial)trialCoins+=l.amount;});
xpLines.forEach(function(l){xpTotal+=l.amount;});
grantCoins(profile,coinTotal-trialCoins,'match');
if(trialCoins)grantCoins(profile,trialCoins,'trial');
var xpRes=addXp(profile,xpTotal);


var unlocks={nextFixture:null,league:null,rivalItem:null,rivalItemDuplicate:null,final:false,trophy:null,leagueReward:null,hint:null};
if(f){
if(prog.attempts===1&&f.kind!=='final'&& !prog.tabled){recordTableRound(profile,L,f,ms);prog.tabled=true;}
if(firstWin&&f.kind==='rival'&&L.rival.item){
var rr=grantReward(profile,{item:L.rival.item},'rival');
st.rivalsBeaten++;
unlocks.rivalItem=L.rival.item;
unlocks.rivalItemDuplicate=rr.duplicate?{coins:rr.coins}:null;
}
if(firstWin&&f.kind==='final'){
var lr=grantReward(profile,L.rewards,'league');
profile.career.trophies[L.id]={name:L.rewards.trophy,date:rulesDay(profile)};
st['won_'+L.id]=1;
st.leaguesWon++;
unlocks.trophy=L.rewards.trophy;
unlocks.leagueReward={bag:L.rewards.bag||null,coins:L.rewards.coins||0,item:L.rewards.item||null,duplicate:lr.duplicate};
}
if(!st['stars3_'+L.id]&&L.fixtures.every(function(x){return fixtureStars(profile,x)===3;})){
st['stars3_'+L.id]=1;
st.leaguesThreeStar++;
}
if(firstWin&&info.idx+1<L.fixtures.length){
var nf=L.fixtures[info.idx+1];
unlocks.nextFixture=nf.id;
if(nf.kind==='final')unlocks.final=true;
}
}
var unlockedAfter=leagueUnlockedList(profile);
for(var li=0;li<unlockedAfter.length;li++){
if(unlockedAfter[li]&& !unlockedBefore[li]){
var NL=D().LEAGUES[li];
unlocks.league=NL.id;
if(!unlocks.nextFixture)unlocks.nextFixture=NL.fixtures[0].id;
}
}
profile.career.leagueIdx=highestUnlocked(profile);
if(L){
var raw=leagueRaw(profile,info.leagueIdx),nextL=D().LEAGUES[info.leagueIdx+1];
if(nextL&& !unlockedAfter[info.leagueIdx+1]){
if(raw.won&& !raw.gate)unlocks.hint=(raw.need-raw.stars)+' more \u2605 to unlock the '+nextL.name;
else if(!raw.won&&raw.finalUnlocked)unlocks.hint='Win '+L.fixtures[L.fixtures.length-1].title+' to unlock the '+nextL.name;
}
}


var newRecords=[];
function rec(key,label,v){if(v>(profile.records[key]||0)){profile.records[key]=v;newRecords.push({key:key,label:label,value:v});}}
rec('highestScore','Highest score',ms.runs);
rec('mostSixes','Most sixes in an innings',ls.sixes);
rec('longestOnFire','Longest ON FIRE (balls)',ls.longestFire||0);
if(won&&ms.target)rec('bestChase','Best chase',ms.target);
trackMatchEnd(profile,{mode:mode,won:won,runs:ms.runs,sixes:ls.sixes,lofted:ls.lofted,faced:ls.faced,
superOver:ms.mode==='superover',threeStars: !!f&&won&&count(stars)===3,
newStars:nNew,longestFire:ls.longestFire||0});




var done=s.completed||[],pendingCoins=0;
function pendingEntry(e){
var o=clone(e),claimed;
if(e.kind==='challenge'){var c=findBy(allChallenges(profile),'id',e.id);claimed= !!(c&&c.claimed);o.claimIn='challenges';}
else{var a=profile.achievements[e.id];claimed= !!(isObj(a)&&a.claimed);o.claimIn='achievements';}
o.pending= !claimed;
if(o.pending)pendingCoins+=e.kind==='challenge'?((e.reward&&e.reward.coins)||0):(e.coins||0);
return o;
}
var challengesDone=done.filter(function(e){return e.kind==='challenge';}).map(pendingEntry);
var achievementsDone=done.filter(function(e){return e.kind==='achievement';}).map(pendingEntry);
var rewards={
mode:mode,fixtureId:f?f.id:null,won:won,tied:ms.status==='tied',
stars:stars,newStars:newStars,
coins:{total:coinTotal,breakdown:coinLines,pending:pendingCoins},
xp:{gained:xpRes.gained,from:xpRes.from,to:xpRes.to,levelUps:xpRes.levelUps,breakdown:xpLines},
challengesCompleted:challengesDone,
achievementsUnlocked:achievementsDone,
unlocks:unlocks,
nearMiss:won?null:nearMissLine(ms,prog?prog.attempts:0),
records:newRecords,
trial:trialInfo,
attempts:prog?prog.attempts:null,
firstWin:firstWin
};
profile.session=null;
return rewards;
}


function rollRarity(odds,rng){
var R=D().RARITIES,x=rng(),acc=0,i;
for(i=0;i<R.length;i++){acc+=odds[R[i]]||0;if(x<acc)return R[i];}
for(i=R.length-1;i>=0;i--)if((odds[R[i]]||0)>0)return R[i];
return'common';
}

function rollBag(bagId,rng,sinceLegendary){
var bag=D().BAGS[bagId],R=D().RARITIES;
if(!bag)return null;
var out=[];
for(var i=0;i<bag.count;i++)out.push(rollRarity(bag.odds,rng));
if(bag.guarantee){
var gi=R.indexOf(bag.guarantee);
if(!out.some(function(r){return R.indexOf(r)>=gi;}))out[out.length-1]=bag.guarantee;
}
var pity=false;
if(bag.pity&&out.indexOf('legendary')<0&&(sinceLegendary|0)+1>=D().PITY_BAGS){out[out.length-1]='legendary';pity=true;}
return{rarities:out,pity:pity};
}


function pickItem(rarity,rng,exclude,stock){
var R=D().RARITIES,ri=R.indexOf(rarity),pool=[];
while(ri>=0&& !(pool=bagPool(R[ri],stock)).length)ri--;
var cands=pool.filter(function(it){return!exclude[it.id];});
if(!cands.length)cands=pool;
var fw=stock>0?(D().NEW_STOCK_WEIGHT||1):1,total=0,i;
for(i=0;i<cands.length;i++)total+=(cands[i].league|0)===stock?fw:1;
var x=rng()*total;
for(i=0;i<cands.length;i++){x-=(cands[i].league|0)===stock?fw:1;if(x<0)return cands[i];}
return cands[cands.length-1];
}

function openBag(profile,bagId,rng){
var bag=D().BAGS[bagId];
if(!bag)return{error:'bag'};
var free=(profile.bags[bagId]||0)>0;
if(!free&&profile.coins<bag.price)return{error:'coins',need:bag.price-profile.coins};
if(free)profile.bags[bagId]--;
else{
profile.coins-=bag.price;
profile.stats.coinsSpent+=bag.price;
events.emit('coins',{amount: -bag.price,total:profile.coins,source:'bag'});
}
var r=rngFrom(rng,hash(profile.seed+':bag:'+profile.stats.bagsOpened));
var roll=rollBag(bagId,r,profile.pity.sinceLegendary),stock=stockOf(profile);
var picked={},items=[],dupeCoins=0;
roll.rarities.forEach(function(rar){
var it=pickItem(rar,r,picked,stock);
picked[it.id]=true;
var dup=owns(profile,it.id),coins=0;
if(dup)coins=D().RARITY[it.rarity].dupeCoins;
else profile.inventory[it.id]=true;
dupeCoins+=coins;
items.push({item:clone(it),id:it.id,rarity:it.rarity,duplicate:dup,coins:coins});
});
if(dupeCoins)grantCoins(profile,dupeCoins,'duplicate');
var gotLegendary=items.some(function(x){return x.rarity==='legendary';});
if(bag.pity)profile.pity.sinceLegendary=gotLegendary?0:profile.pity.sinceLegendary+1;
profile.stats.bagsOpened++;
return{bag:bagId,free:free,items:items,coinsSpent:free?0:bag.price,dupeCoins:dupeCoins,pity:roll.pity,
achievements:checkAchievements(profile)};
}





function shopToday(profile,date){
date=profileDay(profile)||(isDate(date)?date:dateStr());
var sh=profile.daily.shop;
if(sh&&sh.date===date&&Array.isArray(sh.items))return sh.items.slice();
var rng=U.makeRng(hash('tonk-shop:'+dateSeed(date)));
var slots=['common','common','rare',rng()<0.2?'legendary':'epic'];
var picked={},items=[];
slots.forEach(function(rar){
var pool=bagPool(rar,stockOf(profile)).slice();
for(var i=pool.length-1;i>0;i--){var j=Math.floor(rng()*(i+1));var t=pool[i];pool[i]=pool[j];pool[j]=t;}
var choice=null;
for(var k=0;k<pool.length&& !choice;k++)if(!picked[pool[k].id]&& !owns(profile,pool[k].id))choice=pool[k];
for(k=0;k<pool.length&& !choice;k++)if(!picked[pool[k].id])choice=pool[k];
if(choice){picked[choice.id]=true;items.push(choice.id);}
});
profile.daily.shop={date:date,items:items};
return items.slice();
}
function priceOf(itemId){var it=item(itemId);return it?D().RARITY[it.rarity].price:null;}
function buy(profile,itemId){
var it=item(itemId);
if(!it)return{error:'item'};
if(owns(profile,itemId))return{error:'owned'};
if(shopToday(profile).indexOf(itemId)<0)return{error:'unavailable'};
var price=priceOf(itemId);
if(profile.coins<price)return{error:'coins',need:price-profile.coins};
profile.coins-=price;
profile.stats.coinsSpent+=price;
profile.inventory[itemId]=true;
events.emit('coins',{amount: -price,total:profile.coins,source:'shop'});
return{ok:true,item:clone(it),price:price,achievements:checkAchievements(profile)};
}

function polishTier(profile,batId){
var v=profile&&isObj(profile.polish)?profile.polish[batId]:0;
return typeof v==='number'&&v>0?Math.min(v|0,D().POLISH.tiers.length):0;
}
function polishSheen(tier){var t=D().POLISH.tiers[tier-1];return t?t.sheen:0;}

function polishCost(batId,tier){
var it=item(batId),P=D().POLISH,t=P.tiers[tier-1];
if(!it||it.type!=='bat'|| !t)return null;
return Math.round(t.cost*(P.rarityMul[it.rarity]||1)/10)*10;
}

function polishInfo(profile,batId){
var it=item(batId);
if(!it||it.type!=='bat')return null;
var P=D().POLISH,tier=polishTier(profile,batId),cur=tier?P.tiers[tier-1]:null,nx=P.tiers[tier]||null;
return{batId:batId,owned: !!profile&&owns(profile,batId),tier:tier,maxTier:P.tiers.length,
name:cur?cur.name:null,desc:cur?cur.desc:null,sheen:cur?cur.sheen:0,
next:nx?{tier:nx.tier,name:nx.name,desc:nx.desc,cost:polishCost(batId,nx.tier)}:null};
}


function polishBat(profile,batId){
var info=polishInfo(profile,batId);
if(!info)return{error:'item'};
if(!info.owned)return{error:'owned'};
if(!info.next)return{error:'max'};
var cost=info.next.cost;
if(profile.coins<cost)return{error:'coins',need:cost-profile.coins};
profile.coins-=cost;
profile.stats.coinsSpent+=cost;
if(!isObj(profile.polish))profile.polish={};
profile.polish[batId]=info.next.tier;
profile.stats.polishes=(profile.stats.polishes||0)+1;
events.emit('coins',{amount: -cost,total:profile.coins,source:'polish'});
return{ok:true,batId:batId,tier:info.next.tier,name:info.next.name,sheen:polishSheen(info.next.tier),cost:cost,
achievements:checkAchievements(profile)};
}
function showcaseView(sc){
var it=item(sc.itemId);
return{itemId:sc.itemId,item:clone(it),rarity:it.rarity,price:sc.price,week:sc.week,sold: !!sc.bought,
blurb:D().SHOWCASE.blurb};
}






function showcase(profile,date){
date=profileDay(profile)||(isDate(date)?date:dateStr());
var wk=weekId(date),SC=D().SHOWCASE,d=profile.daily;
var cached=isObj(d.showcase)&&d.showcase.week===wk?d.showcase:null;
if(cached&&cached.itemId&&(cached.bought|| !owns(profile,cached.itemId)))return showcaseView(cached);
var rng=U.makeRng(hash('tonk-showcase:'+wk));
function firstUnowned(rarity){
var pool=bagPool(rarity,stockOf(profile)).slice();
for(var i=pool.length-1;i>0;i--){var j=Math.floor(rng()*(i+1));var t=pool[i];pool[i]=pool[j];pool[j]=t;}
for(var k=0;k<pool.length;k++)if(!owns(profile,pool[k].id))return pool[k];
return null;
}
var it=firstUnowned(SC.rarity),price=SC.price;
if(!it){it=firstUnowned(SC.fallbackRarity);price=SC.fallbackPrice;}
d.showcase={week:wk,itemId:it?it.id:null,price:it?price:0,bought:false};
return it?showcaseView(d.showcase):null;
}

function buyShowcase(profile){
var sc=showcase(profile);
if(!sc)return{error:'none'};
if(sc.sold)return{error:'sold'};
if(owns(profile,sc.itemId))return{error:'owned'};
if(profile.coins<sc.price)return{error:'coins',need:sc.price-profile.coins};
profile.coins-=sc.price;
profile.stats.coinsSpent+=sc.price;
profile.inventory[sc.itemId]=true;
profile.daily.showcase.bought=true;
profile.stats.showcasesBought=(profile.stats.showcasesBought||0)+1;
events.emit('coins',{amount: -sc.price,total:profile.coins,source:'showcase'});
return{ok:true,item:clone(item(sc.itemId)),itemId:sc.itemId,price:sc.price,achievements:checkAchievements(profile)};
}

function equip(profile,slot,itemId){
if(SLOT_IDS.indexOf(slot)<0)return{error:'slot'};
if(itemId===null||itemId===undefined||itemId===''){
profile.equipped[slot]=D().STARTER[slot]||null;
return{ok:true,slot:slot,itemId:profile.equipped[slot]};
}
var it=item(itemId);
if(!it)return{error:'item'};
if(it.type!==D().SLOTS[slot])return{error:'slot'};
if(!owns(profile,itemId))return{error:'owned'};
if(TC.LookTags&&it.look&&(slot==='hair'||slot==='facialHair')&& !TC.LookTags.allows(profile.g==='f'?'f':'m',slot,it.look[slot]))return{error:'slot'};
profile.equipped[slot]=itemId;
return{ok:true,slot:slot,itemId:itemId};
}

TC.Career={
VERSION:VERSION,
STORAGE_KEY:STORAGE_KEY,
BACKUP_KEY:BACKUP_KEY,
CORRUPT_KEY:CORRUPT_KEY,
events:events,

setNow:setNow,useFakeDate:useFakeDate,now:now,dateStr:dateStr,rulesDay:rulesDay,daysBetween:daysBetween,weekId:weekId,addDays:addDays,

newProfile:newProfile,setHands:setHands,migrate:migrate,load:load,save:save,exportCode:exportCode,importCode:importCode,looksLikeProfile:looksLikeProfile,
get lastLoadInfo(){return lastLoadInfo;},
randomName:randomName,cleanName:cleanName,

matchMods:matchMods,fixtureConfig:fixtureConfig,assistFor:assistFor,abandonFixture:abandonFixture,dailyTrialConfig:dailyTrialConfig,
clubTeam:function(leagueIdOrIdx,clubId){
var L=typeof leagueIdOrIdx==='number'?D().LEAGUES[leagueIdOrIdx]:D().leagueById(leagueIdOrIdx);
return clubTeam(L,clubId);
},
playerTeam:playerTeam,rivalPlayer:function(leagueIdx,profile){return rivalPlayer(D().LEAGUES[leagueIdx],profile);},
trackEvent:trackEvent,ballEventFrom:ballEventFrom,completeMatch:completeMatch,coinsForBall:coinsForBall,
evaluateObjectives:evaluateObjectives,objectiveStatus:objectiveStatus,

xpToNext:xpToNext,addXp:addXp,trackAhead:trackAhead,describeReward:describeReward,
leagueStatus:leagueStatus,continueTarget:continueTarget,highestUnlocked:highestUnlocked,
effectiveRanks:effectiveRanks,attrInfo:attrInfo,attrEffect:attrEffect,focusFor:focusFor,ATTR_IDS:ATTR_IDS.slice(),
spendSkillPoint:spendSkillPoint,respec:respec,

openBag:openBag,rollBag:rollBag,shopToday:shopToday,priceOf:priceOf,buy:buy,equip:equip,
polishInfo:polishInfo,polishCost:polishCost,polishBat:polishBat,showcase:showcase,buyShowcase:buyShowcase,
dropPool:dropPool,itemStock:itemStock,

tick:tick,claimLogin:claimLogin,claimChallenge:claimChallenge,rerollChallenge:rerollChallenge,
claimAchievement:claimAchievement,checkAchievements:checkAchievements,dailyChallengesFor:dailyChallengesFor,
weeklyChallengeFor:weeklyChallengeFor,statValue:statValue,

effectiveAppearance:effectiveAppearance
};
})(typeof window!=='undefined'?window:globalThis);
