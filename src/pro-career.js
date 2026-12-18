


















































































































































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var U=TC.Util;
function PD(){return TC.ProData;}

var VERSION=1;
var STORAGE_KEY='tonk.pro.v1';
var BACKUP_KEY='tonk.pro.v1.bak';
var CORRUPT_KEY='tonk.pro.v1.corrupt';
var CODE_PREFIX='TONKPRO1';
var LOG_MAX=30,NEWS_MAX=110,FORM_WINDOW=5;



var WORLD_KEEP=24,NEED_KEEP=40,WORLD_CAP={debut:2,retire:3,'retire*':3,scout:2,selection:1,milestone:2,result:2,recalled:1},WORLD_CAP_ELSE=1;
var WORLD_BIG={series:1,status:1,nation:1,record:1,event:1};
var TEST_DRAW=0.18;


var TUNE={
xp:{fee:10,run:2.4,ball:0.4,four:1.5,six:2.5,fifty:35,hundred:90,wicket:30,threefor:25,fivefor:70,
maiden:12,econ:7,catch:10,win:12,potm:45,simulated:0.75,


runOut:12,direct:8,


rotate:0.6,gap:2,sweet:1.5,hard:2,

test:0.3,

cup:0.45,

testIntl:0.2,




runCap:150,runK:60,wktCap:190,wktK:4},





level:{base:96,step:20,cap:200,first:40},







schoolStart:{rounds:3,ease:10,topOrder:10,dash:0.3,easeBy:null},










dev:{par:3,k:0.1,lo:0.35,hi:1.4,n:24,min:4,
exp:{base:{batter:53,pace:59.4,spin:60.4,allrounder_pace:58.8,allrounder_spin:58.8},lv:{domestic:0,A:3,franchise: -4.4,international:0},slope:0.27},
lv:{domestic:0,A: -1,franchise: -6,international: -4},
role:{batter: -6,pace:0,spin:1,allrounder_pace:0,allrounder_spin:0},
age:[[23,1],[24,0.88],[25,0.76],[26,0.64],[27,0.52],[28,0.42],[29,0.34],[30,0.28],[99,0.22]],







curve:{ages:[15,17,19,21,23,25,27,29,31,33,35],
e:[1.0,1.0,0.94,0.82,0.64,0.5,0.38,0.26,0.15,0.08,0.05],
s:[0.9,0.9,0.86,0.79,0.69,0.6,0.5,0.39,0.25,0.13,0.07],
l:[0.76,0.76,0.74,0.71,0.67,0.62,0.56,0.47,0.35,0.19,0.08],
mul:1.05,great:{from:1.2,to:1.38,soften:0.4,age:25}},




simLift:{m:5,f:4}},
pointsPerLevel:8,allrounderPoints:10,
cost:[[90,4],[80,3],[70,2]],



spend:{weight:6,key:8,cost:2},



train:{per:45,seasonPts:8,logMax:12,maxSkillXp:60,maxXp:60},






select:{
callOvr:55,callForm:52,callAfter:3,
endCallOvr:54,endCallForm:45,
endCallOvrForm:46,endCallFormHigh:55,
intlMinMatches:20,
domOfferOvr:48,domOfferForm:50,domOfferAlways:56,
frOfferOvr:64,frOfferForm:50,frOfferAlways:68,
frReplOvr:62,frReplForm:60,
intlBase:60,intlSpread:14,selectForm:45,atourGap:5,atourForm:45,directGap:4,formEdge:0.12,




arBonus:3,recallForm:56,recallMatches:8,recallPerf:14,dropForm:40,dropMin:5,dropKeep:10,
dropAvg:{batter:35,pace:39,spin:39,allrounder_pace:41,allrounder_spin:41},







outN:12,outMin:6,outBase:59,outSpread:12,outA:4,recallOut:0,dropLift:12,dropRun:12,dropRunMin:10,


dropLiftW:10.5
},



fc:{suit:0.8,perf:0.6,regular:8,intl:12,bar:50},
testGate:{white:3,fc:3,fcPerf:40},



age:{from:32,late:35,pace:1.5,paceFast:2,paceLate:3,stam:1.5,stamLate:2.5,power:1,catching:1.5,timing:1.5,vsPace:1.5},











kind:{placement:'craft',temperament:'craft',accuracy:'craft',variation:'craft',movement:'reflex',
pace:'phys',stamina:'phys',power:'phys',catching:'phys',keeping:'phys',
timing:'reflex',vsPace:'reflex',vsSpin:'reflex'},
exp:{base:84,per:1.5,at:20},
decline:{group:{fast:{phys:30,reflex:36},medium:{phys:31,reflex:35},batter:{phys:32,reflex:34},spin:{phys:34,reflex:36}},
paceStep:[1.4,0.25],physStep:[0.8,0.35],reflexStep:[1.1,0.7],rating:0.5,
w:{pace:1,stamina:1,power:0.8,catching:0.7,keeping:0.6},coachFloor:0.75},






school:{age:15,start:2,domAge:17,strong:58,good:46},


loyal:{per:0.06,max:0.3,form:66,chance:0.5,pay:[1.0,1.25]}
};


function clone(o){return o===undefined?undefined:JSON.parse(JSON.stringify(o));}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function num(v,def){return typeof v==='number'&&isFinite(v)?v:def;}
function int(v,lo,hi,def){
if(typeof v!=='number'|| !isFinite(v))return def;
v=Math.round(v);
return v<lo?lo:v>hi?hi:v;
}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function hash(s){return U.hashString(String(s));}

function econPay(slot,v){var E=TC.ProEconomy;return E&&typeof E.payFor==='function'?E.payFor(slot,v):v;}
function rngFor(s){return U.makeRng(hash(s));}
function round1(v){return Math.round(v*10)/10;}
function round2(v){return Math.round(v*100)/100;}
function fill(tpl,vars){
return TC.tidy(String(tpl).replace(/\{(\w+)\}/g,function(m,k){return vars&&vars[k]!==undefined&&vars[k]!==null?String(vars[k]):m;}));
}
function ordinal(n){
var s=['th','st','nd','rd'],v=n%100;
return n+(s[(v-20)%10]||s[v]||s[0]);
}
function money(n){
n=Math.max(0,Math.round(num(n,0)));
if(n>=999500)return'T$'+(Math.round(n/1e5)/10)+'M';
if(n>=1e4)return'T$'+Math.round(n/1e3)+'k';
return'T$'+String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');
}
function mean(arr){if(!arr.length)return 0;var s=0;for(var i=0;i<arr.length;i++)s+=arr[i];return s/arr.length;}


var FALLBACK_LOOK={
skin:'#F1C9A5',height:1.0,build:'average',headShape:'round',hair:'sidepart',hairColor:'#3B2A1E',
brows:'thick',eyes:{size:1.0,lid:0.46,pupil:0.27,bloodshot:0,bags:0.3},
facialHair:'none',glasses:'none',mouth:'flat'
};
function nameMax(){return TC.CareerData&&TC.CareerData.CREATOR?TC.CareerData.CREATOR.nameMax:16;}
function cleanName(s){
if(typeof s!=='string')return'';
s=s.replace(/[\u0000-\u001f<>{}]/g,'').replace(/\s+/g,' ').trim();
return s.slice(0,nameMax()).trim();
}

var PARTICLES={van:1,von:1,de:1,du:1,da:1,di:1,der:1,den:1,del:1,della:1,le:1,la:1,ter:1,ten:1,dos:1,das:1,
al:1,el:1,bin:1,ibn:1,st:1};
function shortName(name){
var parts=String(name).trim().split(/\s+/),i=parts.length-1;
while(i>0&&PARTICLES[parts[i-1].toLowerCase()])i--;
var full=parts.slice(i).join(' ').toUpperCase();
if(full.length<=14)return full||'YOU';
return(parts[parts.length-1]||'YOU').toUpperCase().slice(0,14)||'YOU';
}

function handOf(v){return v==='L'?'L':'R';}



function proDifficulty(id){return id==='rookie'||id==='easy'||id==='hard'?id:'normal';}





var FOCUS_COOL=80;

function focusFor(p,difficulty){
var F=(TC.Config&&TC.Config.FOCUS)||{},d=proDifficulty(difficulty!==undefined?difficulty:p&&p.difficulty);
var row=F[d]||F.normal||{charges:2,scale:0.6};
var cool=p&&p.ratings&&num(p.ratings.temperament,0)>=FOCUS_COOL?1:0;
var n=Math.max(0,Math.round(num(row.charges,2)))+cool,sc=num(row.scale,0.6);
if(typeof row.max==='number'&&isFinite(row.max))n=Math.min(n,Math.max(0,Math.round(row.max)));
return{charges:n,scale:sc,bowl:{charges:n,scale:sc}};
}


function handsFor(seedStr,style){
var h=hash(seedStr+':hands'),a=(h%1000)/1000,b=((h>>>10)%1000)/1000;
var bat=a<0.3?'L':'R',share=style==='offspin'||style==='legspin'?0.25:0.2;
var p=bat==='L'?share+0.18:share-0.18*0.3/0.7;
return{bat:bat,arm:b<p?'L':'R'};
}

function realArm(rp){
if(rp&&(rp.arm==='L'||rp.arm==='R'))return rp.arm;
return rp&& /^(LF|LFM|LMF|LM|SLA|SLC)$/.test(rp.bowlType||'')?'L':'R';
}
function cleanAppearance(a){
var base=clone(TC.CareerData&&TC.CareerData.CREATOR?TC.CareerData.CREATOR.defaultLook:FALLBACK_LOOK);
if(!isObj(a)){

var f=null;
try{f=TC.Region&&typeof TC.Region.fallbackLook==='function'?TC.Region.fallbackLook():null;}catch(e){f=null;}
if(f&&f.skin)base.skin=f.skin;
if(f&&f.hairColor)base.hairColor=f.hairColor;
return base;
}
var out=clone(a);
if(!isObj(out.eyes))out.eyes=base.eyes;
else for(var k in base.eyes)if(typeof out.eyes[k]!=='number')out.eyes[k]=base.eyes[k];
for(var j in base)if(out[j]===undefined)out[j]=clone(base[j]);
return out;
}
function namePool(id){return PD().NAMES[id]||PD().NAMES.suburban;}
function randomName(rng,poolId,g){
var N=namePool(poolId);


if(g==='f'&&typeof PD().womensPool==='function'&&typeof PD().firstForW==='function'){
var V=PD().womensPool(N),f0=rng.pick(V.first),l0=rng.pick(V.last);
return PD().firstForW(V,l0,U.makeRng(hash(f0+' '+l0)||1))+' '+l0;
}
var first=rng.pick(N.first),last=rng.pick(N.last);

if(N.comm&&typeof PD().firstFor==='function')first=PD().firstFor(N,last,U.makeRng(hash(first+' '+last)||1));
else if(typeof PD().fixFirst==='function')first=PD().fixFirst(N.first,first,last);
return first+' '+last;
}
var LOOK={
hair:['bald','buzz','bowl','sidepart','long','bob','ponytail','mohawk','afro','mullet','curtains'],
hairW:[2,5,1,5,1,1,1,0.5,1.5,1,1],
brows:['thick','thin','angry','worried'],fh:['none','none','none','stubble','goatee','mustache','beard'],
gl:['none','none','none','none','none','square','round','shades'],build:['thin','average','average','stocky'],
head:['round','long','square'],mouth:['flat','flat','smirk','frown'],fhw:['cap','cap','sunhat','beanie']
};
var BROW_FOR={'#3B2A1E':'#2A1C12','#1A1A1A':'#121212','#B5532A':'#853A1B','#D8B26A':'#9C7A3C',
'#9C9C9C':'#6E6E6E','#5A3A22':'#3A2414'};

function genLook(rng,skinW,age,female){
var S=PD().SKIN,H=PD().HAIR,pairs=[];
for(var k in skinW)if(S[k])pairs.push([k,skinW[k]]);
var skinKey=pairs.length?rng.weighted(pairs):'fair';
var dark=skinKey==='brown'||skinKey==='deep'||skinKey==='olive';


var hc=dark?(rng()<0.8?H.black:H.dark)
:rng.weighted([[H.dark,3],[H.mid,3],[H.blond,2],[H.ginger,1],[H.black,1]]);
var hairPairs=LOOK.hair.map(function(h,i){return[h,LOOK.hairW[i]];});
var look={
skin:S[skinKey],height:round2(rng.range(0.94,1.08)),build:rng.pick(LOOK.build),headShape:rng.pick(LOOK.head),
hair:rng.weighted(hairPairs),hairColor:hc,brows:rng.pick(LOOK.brows),browColor:BROW_FOR[hc]||'#2A1C12',
eyes:{size:round2(rng.range(0.92,1.12)),lid:round2(rng.range(0.34,0.62)),pupil:round2(rng.range(0.23,0.31)),
bloodshot:round2(rng()<0.25?rng.range(0.2,0.6):0),bags:round2(rng.range(0.1,0.65))},
facialHair:rng.pick(LOOK.fh),glasses:rng.pick(LOOK.gl),mouth:rng.pick(LOOK.mouth)
};
if(rng()<0.45)look.fieldHeadwear=rng.pick(LOOK.fhw);


if(female)TC.WomenLook.apply(look,'gen:'+[look.skin,look.height,look.eyes.size,look.eyes.lid,look.eyes.pupil,look.hair,look.headShape].join('|'));
return look;
}


function roleOf(p){return PD().ROLES[roleId(p)]||PD().ROLES.batter;}



function isKeeper(p){return!!(p&&p.keeper===true&&p.role==='batter');}
function roleId(p){return isKeeper(p)?'keeper':p&&p.role!=='keeper'&&PD().ROLES[p.role]?p.role:'batter';}
function ratingKeysOf(p){return isKeeper(p)?PD().RATING_KEYS.concat(['keeping']):PD().RATING_KEYS;}
function styleOf(p){return PD().STYLES[p&&p.style]||PD().STYLES.medium;}
function bowls(role){return!!(PD().ROLES[role]&&PD().ROLES[role].bowls);}
function isAllrounder(role){return role==='allrounder_pace'||role==='allrounder_spin';}

function soRole(p){var r=roleId(p);return{bat:r!=='pace'&&r!=='spin',bowl:r==='pace'||r==='spin'||isAllrounder(r)};}
function ovrOf(ratings,role){
var w=(PD().ROLES[role]||PD().ROLES.batter).weights,s=0,tw=0;
for(var k in w){s+=w[k]*num(ratings[k],30);tw+=w[k];}
return Math.round(s/(tw||1));
}
function ovr(p){return p?ovrOf(p.ratings,roleId(p)):0;}



function formRatings(p){
var F=TC.ProForm;
if(F&&typeof F.effectiveSkills==='function'&&p&&p.formState&&p.formState.inj){try{return F.effectiveSkills(p);}catch(e){}}
return p.ratings;
}

function ovrNow(p){return p?ovrOf(formRatings(p),roleId(p)):0;}
var BAT_W={timing:0.22,power:0.18,placement:0.18,vsPace:0.16,vsSpin:0.16,temperament:0.1};
function batOvrOf(r){var s=0;for(var k in BAT_W)s+=BAT_W[k]*num(r[k],30);return s;}
function bowlOvrOf(r,style){
var spin=style==='offspin'||style==='legspin';
return spin?0.34*r.accuracy+0.3*r.movement+0.24*r.variation+0.06*r.pace+0.06*r.stamina
:0.3*r.accuracy+0.26*r.pace+0.24*r.movement+0.12*r.variation+0.08*r.stamina;
}
function batRatings(p){
var r=formRatings(p);
return{timing:r.timing,power:r.power,placement:r.placement,vsPace:r.vsPace,vsSpin:r.vsSpin,
temperament:r.temperament,catching:r.catching,form:p.form};
}
function bowlRatings(p){
var r=formRatings(p),st=styleOf(p);
return{accuracy:r.accuracy,pace:r.pace,movement:r.movement,variation:r.variation,stamina:r.stamina,
style:st.id,type:st.type,turn:st.turn,form:p.form};
}
function costFor(value){
for(var i=0;i<TUNE.cost.length;i++)if(value>=TUNE.cost[i][0])return TUNE.cost[i][1];
return 1;
}
function keyFromPath(path,p){
if(typeof path!=='string')return null;
var k=path.indexOf('.')>=0?path.split('.').pop():path;
return ratingKeysOf(p).indexOf(k)>=0?k:null;
}
function pointCost(p,path){var k=keyFromPath(path,p);return k?costFor(p.ratings[k]):null;}



function ageCapOf(p,k){var C=p&&p.ageCap;return C&&typeof C[k]==='number'?clamp(Math.round(C[k]),40,99):99;}

function kindOf(p,k){
if(k==='movement'&&styleOf(p).type==='spin')return'craft';
return TUNE.kind[k]||'phys';
}


function expCapOf(p,k){
if(!p||p.custom||kindOf(p,k)!=='craft')return 99;
var E=TUNE.exp;
return clamp(Math.floor(E.base+E.per*(num(p.age,18)-E.at)),40,99);
}

function styleCapOf(p,k){return clamp(Math.round(num(sk('styleCap',p,k,null,99),99)),40,99);}



function capOf(p,k){return Math.min(ageCapOf(p,k),expCapOf(p,k),styleCapOf(p,k));}

function capWhy(p,k){
var c=capOf(p,k);
if(c>=99)return null;
if(ageCapOf(p,k)===c)return'age';
if(expCapOf(p,k)===c)return'experience';
return'style';
}
function spendPoint(p,path){
var k=keyFromPath(path,p);
if(!p|| !k)return{error:'path'};
var v=p.ratings[k];
if(v>=capOf(p,k))return{error:'max',key:k,value:v,cap:capOf(p,k)};
var c=costFor(v);
if(p.points<c)return{error:'points',key:k,value:v,cost:c,points:p.points};
p.points-=c;
p.pointsSpent+=c;
p.ratings[k]=v+1;
legendSync(p);
return{ok:true,key:k,value:v+1,cost:c,points:p.points,ovr:ovr(p)};
}


function legendSync(p){
if(TC.Legend&&typeof TC.Legend.sync==='function'){try{TC.Legend.sync(p);}catch(e){}}
}

function legendEnsure(p){
if(TC.Legend&&typeof TC.Legend.ensure==='function'){try{TC.Legend.ensure(p);}catch(e){delete p.legend;}}
}











var FEEL_LABEL={timing:'TIMING',power:'POWER',placement:'PLACEMENT',vsPace:'V PACE',vsSpin:'V SPIN',temperament:'TEMPERAMENT',
accuracy:'ACCURACY',pace:'PACE',movement:'MOVEMENT',variation:'VARIATION',stamina:'STAMINA',catching:'CATCHING'};
function feelRatings(p,key,v){
var r={},src=p&&p.ratings?p.ratings:{};
PD().RATING_KEYS.forEach(function(k){r[k]=num(src[k],40);});
if(key)r[key]=clamp(Math.round(num(v,r[key])),0,99);
return r;
}
function batWin(p,r,type){
var S=TC.Sim,Sh=TC.Shots,M=TC.Match;
if(!S||typeof S.playerBatMods!=='function'|| !Sh||typeof Sh.windows!=='function'||typeof Sh.createHeat!=='function')return null;
var m=S.playerBatMods(r,type,50,null,'T20');
var w=Sh.windows(proDifficulty(p&&p.difficulty),m,{heat:Sh.createHeat('T20'),eye:M&&M.eyeFrom?M.eyeFrom(30):null});
return{m:m,w:w};
}


var carryBall=null;
function loftCarry(p,r){
var S=TC.Sim,Sh=TC.Shots,Ph=TC.Physics,Cf=TC.Config;
if(!S||typeof S.playerBatMods!=='function'|| !Sh||typeof Sh.resolveContact!=='function'|| !Ph||typeof Ph.hitProbe!=='function'||
typeof Ph.generateDelivery!=='function'|| !U.makeRng)return null;
if(!carryBall){
var d=Ph.generateDelivery('medium','normal',U.makeRng(20261016),{length:'full',line:'middle',lineX:0.02,allowExtras:false});
carryBall={d:d,traj:Ph.simulateDelivery(d)};
}
var m=S.playerBatMods(r,'medium',50,null,'T20');
var c=Sh.resolveContact({delivery:carryBall.d,traj:carryBall.traj,shot:'leg',lofted:true,deltaMs:0,difficultyId:proDifficulty(p&&p.difficulty),
rng:U.makeRng(7),mods:m,player:true});
if(!c|| !c.launch)return null;
var h=Ph.hitProbe(c.launch,{boundaryRadius:999,boardsRadius:999}),at=h&&(h.firstBounce||h.crowdLanding);
var z0=c.launch.pos.z,x0=c.launch.pos.x;
return at?Math.sqrt((at.x-x0)*(at.x-x0)+(at.z-z0)*(at.z-z0)):null;
}
function bowlFeel(p,r){
var B=TC.BowlMode,Cf=TC.Config;
if(!B||typeof B.feelOf!=='function'|| !B.TUNING|| !Cf|| !Cf.BOWLER_TYPES)return null;
var st=styleOf(p),type=st.type||'medium',f=B.feelOf(r)||{speed:1,groove:1,scatter:1,move:1,stamina:1},T=B.TUNING;
var cfg=Cf.BOWLER_TYPES[type]||Cf.BOWLER_TYPES.medium,spin=type==='spin';
return{
kmh:(cfg.speed[0]+(cfg.speed[1]-cfg.speed[0])*r.pace/99)*f.speed*3.6,
groove:(T.perfect[0]+(T.perfect[1]-T.perfect[0])*r.accuracy/99)*f.groove*1000,
move:(spin?T.spinK[0]+T.spinK[1]*r.movement/99:T.moveK[0]+T.moveK[1]*r.movement/99)*f.move,spin:spin,
overs:(2+7*r.stamina/99)/Math.max(0.5,f.stamina)
};
}
function f1(v){return(Math.round(v*10)/10).toFixed(1);}

var PLAIN_BY={little:0.02,lot:0.06};
function skillFeel(p,key,v){
if(!p|| !FEEL_LABEL[key])return null;
var r=feelRatings(p,key,v),val=r[key],out={key:key,v:val,num:null,unit:'',text:''};
try{
if(key==='timing'||key==='vsPace'||key==='vsSpin'){
var bw=batWin(p,r,key==='vsSpin'?'spin':'fast');
if(!bw)return null;
out.num=Math.round(bw.w.perfect*10)/10;out.unit='MS';out.good=Math.round(bw.w.good);out.goodX=bw.w.good;

out.text=key==='timing'?'EASIER PERFECT AND GOOD':'EASIER TIMING '+(key==='vsSpin'?'V SPIN':'V PACE');
}else if(key==='power'){
var c=loftCarry(p,r);
if(c===null)return null;
out.num=Math.round(c);out.unit='M';out.carry=c;out.text='A PERFECT LOFT CARRIES '+out.num+' M';
}else if(key==='placement'||key==='temperament'){
var b2=batWin(p,r,'fast');
if(!b2)return null;
if(key==='placement'){
out.num=Math.round(100*num(b2.m.goodGap,0));out.unit='%';out.numX=100*num(b2.m.goodGap,0);out.spread=b2.m.noiseMul;
out.text=out.num>0?'GOOD SHOTS '+out.num+'% INTO THE GAP':'TIGHTER SPREAD · GAPS AT 70';
}else{
out.num=Math.round(100*(1-num(b2.m.edgeMul,1)));out.unit='%';out.nerve= !!b2.m.nerve;out.numX=100*(1-num(b2.m.edgeMul,1));
out.text=(out.num>=0?out.num+'% FEWER EDGES': -out.num+'% MORE EDGES')+(b2.m.nerve?' · ICE COOL':' · ICE COOL AT 70');
}
}else if(key==='accuracy'||key==='pace'||key==='movement'||key==='stamina'){
var bf=bowlFeel(p,r);
if(!bf)return null;
if(key==='accuracy'){out.num=Math.round(bf.groove);out.unit='MS';out.numX=bf.groove;out.text='A WIDER GROOVE';}
else if(key==='pace'){out.num=Math.round(bf.kmh*10)/10;out.unit='KM/H';out.numX=bf.kmh;out.text='TOP SPEED '+Math.round(bf.kmh)+' KM/H';}
else if(key==='movement'){out.num=Math.round(bf.move*100)/100;out.unit='×';out.numX=bf.move;out.spin=bf.spin;
out.text=(val<34?'A LITTLE ':val<67?'SOME ':'BIG ')+(bf.spin?'TURN':'SWING AND SEAM');}
else{out.num=Math.round(bf.overs*10)/10;out.unit='OVERS';out.numX=bf.overs;out.text='FULL PACE FOR '+f1(bf.overs)+' OVERS';}
}else return null;
}catch(e){return null;}
return out;
}
function skillChange(p,key,from,to){
from=Math.round(num(from,0));to=Math.round(num(to,0));
if(!p|| !FEEL_LABEL[key]||to===from)return null;
var a=skillFeel(p,key,from),b=skillFeel(p,key,to);
if(!a|| !b||a.num===null||b.num===null)return null;
var up=to>from,line=null,d=b.num-a.num;
function sg(x,dp){var s=dp?(Math.round(Math.abs(x)*Math.pow(10,dp))/Math.pow(10,dp)).toFixed(dp):String(Math.round(Math.abs(x)));return(x<0?'\u2212':'+')+s;}


function sgd(x,dp){
var k=dp,m=Math.pow(10,k),ax=Math.abs(x);
while(k<3&&ax>0&&Math.round(ax*m)===0){k++;m=Math.pow(10,k);}
if(Math.round(ax*m)===0)return null;
return(x<0?'\u2212':'+')+(Math.round(ax*m)/m).toFixed(k);
}

function wholeOrTenth(xa,xb,lead,tail){
if(Math.round(xb)!==Math.round(xa))return lead+Math.round(xb)+tail+' ('+sg(Math.round(xb)-Math.round(xa))+')';
var t=sgd(xb-xa,1);
return t?lead+f1(xb)+tail+' ('+t+')':lead+Math.round(xb)+tail;
}
function withDelta(text,t){return t?text+' ('+t+')':text;}



function plainBy(xa,xb,lead,more,less,mid){
var dx=xb-xa;
if(!(Math.abs(dx)>1e-9))return null;
var rel=Math.abs(dx)/Math.max(1e-9,Math.abs(xa));
return lead+(rel<PLAIN_BY.little?'A LITTLE ':rel<PLAIN_BY.lot?'':'A LOT ')+(dx>0?more:less)+(rel>=PLAIN_BY.little&&rel<PLAIN_BY.lot&&mid?mid:'');
}
if(key==='timing'||key==='vsPace'||key==='vsSpin'){
var vs=key==='timing'?'':key==='vsSpin'?' V SPIN':' V PACE';

line=Math.abs(d)>=0.05?plainBy(a.num,b.num,'PERFECT'+vs+' ','EASIER','HARDER',' TO HIT')
:plainBy(num(a.goodX,a.good),num(b.goodX,b.good),'GOOD'+vs+' ','EASIER','HARDER',' TO HIT');
}else if(key==='power'){
line=withDelta('A PERFECT LOFT CARRIES '+b.num+' M',sgd(b.carry-a.carry,1));
}else if(key==='placement'){
line=b.num>0||a.num>0?wholeOrTenth(num(a.numX,a.num),num(b.numX,b.num),'GOOD SHOTS ','% INTO THE GAP'):plainBy(-num(a.spread,1),-num(b.spread,1),'SHOTS ','TIGHTER','LOOSER');
}else if(key==='temperament'){

line= !a.nerve&&b.nerve?'ICE COOL: NO LAST-OVER SQUEEZE ANY MORE'
:num(b.numX,b.num)<0?wholeOrTenth(-num(a.numX,a.num),-num(b.numX,b.num),'','% MORE EDGES'):wholeOrTenth(num(a.numX,a.num),num(b.numX,b.num),'','% FEWER EDGES');
}else if(key==='accuracy'){
line=plainBy(num(a.numX,a.num),num(b.numX,b.num),'THE GROOVE ','WIDER','NARROWER');
}else if(key==='pace'){
line=withDelta('TOP SPEED '+Math.round(b.num)+' KM/H',sgd(num(b.numX,b.num)-num(a.numX,a.num),1));
}else if(key==='movement'){
line=plainBy(num(a.numX,a.num),num(b.numX,b.num),'','MORE '+(b.spin?'TURN':'SWING'),'LESS '+(b.spin?'TURN':'SWING'));
}else if(key==='stamina'){
line=withDelta('FULL PACE FOR '+f1(b.num)+' OVERS',sgd(num(b.numX,b.num)-num(a.numX,a.num),1));
}
if(!line)return null;
return{key:key,from:from,to:to,up:up,line:line,text:FEEL_LABEL[key]+' '+to+': '+line};
}
function xpToNext(level){
if(level>=TUNE.level.cap)return 0;
if(Math.max(1,level)===1&&TUNE.level.first>0)return Math.round(TUNE.level.first);
return Math.round(TUNE.level.base+TUNE.level.step*(Math.max(1,level)-1));
}
function addXp(p,n){
var before=p.level,gained=0;
p.xp+=Math.max(0,Math.round(n));
if(p.dev&&typeof p.dev==='object')p.dev.xs=(p.dev.xs|0)+Math.max(0,Math.round(n));
while(p.level<TUNE.level.cap&&p.xp>=xpToNext(p.level)){
p.xp-=xpToNext(p.level);
p.level++;
var pts=isAllrounder(p.role)?TUNE.allrounderPoints:TUNE.pointsPerLevel;
p.points+=pts;
gained+=pts;
}
return{levelBefore:before,levelAfter:p.level,points:gained};
}


var sink=null;



var seenN=null;
function addNews(p,kind,text,tag){
var n={id:'n'+(++p.seq),season:p.season,match:p.stats.matches,kind:kind,tag:tag||kind,text:text,read:false};

if(READ_TAG[n.tag])n.read=true;
n.text=TC.tidy(n.text);
p.news.unshift(n);
trimNews(p);
if(sink)sink.push({kind:kind,tag:n.tag,text:text});
if(seenN)seenN.push(n);
return n;
}



var READ_TAG={signed:1,night:1,season:1};

function seenDone(){
var L=seenN;
seenN=null;
if(L)L.forEach(function(n){if(n&& !newsNeeds(n))n.read=true;});
}


function markSeen(p,since,tags){
var n=0;
if(!p|| !Array.isArray(p.news))return 0;
p.news.forEach(function(x){
var at=x&&typeof x.id==='string'?parseInt(x.id.slice(1),10):NaN;
if(!x||x.read|| !(at>since)||newsNeeds(x)||(tags&&tags.indexOf(x.tag)<0))return;
x.read=true;n++;
});
return n;
}


function forYou(p,n){return!!(n&& !n.read&&newsNeeds(n)&&num(n.season,0)>=num(p.season,1)-1);}
function newsForYou(p){return p&&Array.isArray(p.news)?p.news.filter(function(n){return forYou(p,n);}).length:0;}




function trimNews(p){
var L=p&&p.news,i,w;
if(!Array.isArray(L))return;
for(i=0,w=0;i<L.length;i++){
if(!L[i]||L[i].kind!=='world')continue;
if(++w>WORLD_KEEP){L.splice(i,1);i--;}
}
if(L.length<=NEWS_MAX)return;

var keep=[];
for(i=0,w=0;i<L.length;i++)keep.push(newsNeeds(L[i])&& ++w<=NEED_KEEP);
for(i=L.length-1;i>=0&&L.length>NEWS_MAX;i--)if(!keep[i])L.splice(i,1);
if(L.length>NEWS_MAX)L.length=NEWS_MAX;
}





var NEED_KIND={callup:1,dropped:1,select:1,home:1};
var NEED_TAG={offer:1,auto:1,heir:1,goal:1,injury:1,celebration:1,family:1,coach:1};
function newsNeeds(n){
if(!n||typeof n!=='object'||n.kind==='world')return false;
return!!((n.card&&typeof n.card==='object')||NEED_KIND[n.kind]||NEED_TAG[n.tag]);
}

function debutLine(p,levelName,teamName){
var w=String(levelName||'').toLowerCase(),an=w==='a side';
var out=pressLine(p,'debut',{level:an?'A-side':w,team:teamName});
return an?out.replace(/\ba A-side\b/,'an A-side'):out;
}
function pressLine(p,key,vars,salt){


var yNow= !!(p.cur&&p.cur.queue&&p.cur.queue[0]&&p.cur.queue[0].level==='u19');
var list=(schoolNow(p)&& !yNow&&PD().PRESS_LINES['sch_'+key])||PD().PRESS_LINES[key];
if(!list|| !list.length)return'';
var cl=p.contracts&&p.contracts.club?teamInfo(p.contracts.club.team):null;
var v={name:p.name,short:p.short,nation:nationOf(p).name,club:cl?cl.name:'Westville CC',clubShort:cl?cl.short:'Westville',
town:p.homeCity||nationOf(p).cities[0]};
for(var k in vars)v[k]=vars[k];
var h=hash(p.id+':'+key+':'+p.season+':'+p.stats.matches+':'+(salt||''));


var out=PD().FRESH&&PD().FRESH[key]&&PD().freshLine?fill(PD().freshLine(p,key,list,h),v)
:fill(PD().pickLine?PD().pickLine(p,key,list,h,v):list[h%list.length],v);

return TC.Pron&&out.indexOf('{own.')>=0?TC.Pron.fill(out,p,{own:p}):out;
}
function addMilestone(p,id,kind,text,extra){
for(var i=0;i<p.milestones.length;i++)if(p.milestones[i].id===id)return null;
var m={id:id,kind:kind,text:text,season:p.season,age:p.age,match:p.stats.matches};
if(extra)for(var k in extra)m[k]=extra[k];
p.milestones.push(m);
p.timeline.push({season:p.season,age:p.age,match:p.stats.matches,kind:'milestone',text:text});
return m;
}
function timelineAdd(p,kind,text){
p.timeline.push({season:p.season,age:p.age,match:p.stats.matches,kind:kind,text:TC.tidy(text)});
}

function schoolNow(p){return!!(p&&p.stage==='school');}


function Y(){var M=TC.ProU19;return M&&typeof M.season==='function'?M:null;}

function u19Edge(p){var M=Y();if(!M)return 0;try{return num(M.edge(p),0);}catch(e){return 0;}}


function tooYoung(p){return!!p&&(schoolNow(p)||(!p.custom&&num(p.age,18)<TUNE.school.domAge));}





var FR_AGE=17;
function frAge(p){var c=p&&isObj(p.challenge)?num(p.challenge.fr,0):0;return c>=15&&c<FR_AGE?c:FR_AGE;}

function frYoung(p,age){return num(age===undefined?(p&&p.age):age,18)<frAge(p);}


function PW(){return TC.ProPathway||null;}

function Fr(){return TC.ProFreedom||null;}

function Std(){return TC.ProStanding||null;}


function youngGate(p){return tooYoung(p)&& !(PW()&& !schoolNow(p)&&PW().fastPass(p));}


function nationOf(p){return PD().nation(p&&p.nation)||PD().NATIONS[0];}

function PLg(){var L=TC.ProLeagues;return L&&typeof L.tick==='function'?L:null;}
function lgComp(cid){var c=cid?PD().COMPETITIONS[cid]:null;return!!(c&&c.lg);}


function lgCupX(cid){var c=cid?PD().COMPETITIONS[cid]:null;return!!(c&&c.lg&& !c.xpFull);}

function atHome(info){return TC.GroundHomes?TC.GroundHomes.dress(info):info;}
function teamInfo(ref,p){
if(typeof ref!=='string'||ref.indexOf(':')<0)return null;
var kind=ref.slice(0,ref.indexOf(':')),id=ref.slice(ref.indexOf(':')+1),t,n;
if(kind==='club'){
t=PD().club(id);if(!t)return null;
return{ref:ref,kind:kind,id:id,name:t.name,short:t.short,code:t.code,kit:t.kit,strength:t.strength,
level:'club',nation:p?p.nation:null,ground:t.ground,city:null,stadium:t.stadium,blurb:t.blurb};
}
if(kind==='sch'){


t=PD().school?PD().school(id):null;if(!t)return null;
return{ref:ref,kind:kind,id:id,name:t.name,short:t.short,code:t.code,kit:t.kit,strength:SCHOOL_STRENGTH,
level:'school',nation:t.nation,ground:t.ground,city:null,stadium:t.stadium,blurb:t.blurb,tag:t.tag||null,
rival:t.rival?'sch:'+t.rival:null,local: !!t.local};
}
if(kind==='dom'){
t=PD().province(id);if(!t)return null;
var di={ref:ref,kind:kind,id:id,name:t.name,short:t.short,code:t.code,kit:t.kit,strength:t.strength,
level:'domestic',nation:t.nation,ground:t.ground,city:t.region,stadium:t.stadium};
return atHome(di);
}
if(kind==='tpl'){
t=PD().franchise(id);if(!t)return null;

var hn=t.nation?PD().nation(t.nation):null;
return atHome({ref:ref,kind:kind,id:id,name:t.name,short:t.short,code:t.code,kit:t.kit,strength:t.strength,
level:'franchise',nation:null,ground:t.ground,city:t.city||null,stadium:t.stadium,blurb:t.blurb,
host:hn?{code:hn.code,name:hn.name,city:t.city||hn.cities[0]}:null});
}
if(kind==='ofl'){
t=PD().overseas?PD().overseas(id):null;if(!t)return null;
var on=t.nation?PD().nation(t.nation):null;
return atHome({ref:ref,kind:kind,id:id,name:t.name,short:t.short,code:t.code,kit:t.kit,strength:t.strength,
level:'franchise',nation:null,ground:t.ground,city:t.city||null,stadium:t.stadium,blurb:t.blurb,
host:on?{code:on.code,name:on.name,city:t.city||on.cities[0]}:null});
}
if(kind==='lg'){
t=PD().leagueSide?PD().leagueSide(id):null;if(!t)return null;
var ln=t.nation?PD().nation(t.nation):null;
return atHome({ref:ref,kind:kind,id:id,name:t.name,short:t.short,code:t.code,kit:t.kit,strength:t.strength,
level:'franchise',nation:null,ground:t.ground,city:t.city||null,stadium:t.stadium,blurb:t.blurb,league:t.league||null,
host:ln?{code:ln.code,name:ln.name,city:t.city||ln.cities[0]}:null});
}
if(kind==='u19')return Y()?Y().teamInfo(id):null;
if(kind==='nat'||kind==='natA'){
n=PD().nation(id);if(!n)return null;
var a=kind==='natA';
return{ref:ref,kind:kind,id:id,name:n.name+(a?' A':''),short:n.short+(a?' A':''),
code:n.code+(a?'A':''),kit:n.kit,strength:a?Math.max(0.05,n.strength-0.25):n.strength,
level:'international',nation:n.code,ground:n.cities[0]+(a?' Cricket Club':' International Stadium'),
city:n.cities[0],stadium:a?'docks':'grand'};
}
return null;
}
var SCHOOL_STRENGTH=0.5;


function schoolSeedInfo(p,info){
var c=p&&p.cur&&p.cur.comps?p.cur.comps.sch:null,i=c&&Array.isArray(c.teams)?c.teams.indexOf(info.ref): -1;
if(i<0)return info;
var o={};
for(var k in info)o[k]=info[k];
o.ref='schslot:'+p.id+':'+i;
return o;
}

function teamMean(info){
if(!info)return 45;
var L=PD().LEVELS[info.level]||PD().LEVELS.club;
if(info.kind==='natA'){var n=PD().nation(info.id);return L.mean+L.spread*n.strength-7;}
return L.mean+L.spread*info.strength;
}

var SLOTS=[
{role:'batter'},{role:'batter'},{role:'batter'},{role:'batter'},{role:'batter',keeper:true},
{role:'allrounder_pace'},{role:'allrounder_spin'},{role:'pace'},{role:'spin'},{role:'pace'},{role:'pace'}
];
function namePoolFor(info,rng){
var n;
if(info.kind==='club'){
n=PD().nation(info.nation);
return n&&rng()<0.4?n.names:'suburban';
}
if(info.kind==='tpl'||info.kind==='ofl'){
n=rng.pick(PD().NATIONS);
return n.names;
}
if(info.kind==='lg'){
n=rng()<0.6&&info.host?PD().nation(info.host.code):rng.pick(PD().NATIONS);
return(n||PD().NATIONS[0]).names;
}
n=PD().nation(info.nation);
return n?n.names:'suburban';
}
function skinFor(info,rng,poolId){
if(poolId==='suburban')return{porcelain:2,fair:3,tan:2,olive:1,brown:1,deep:1};
var n=PD().nation(info.nation);
if(info.kind==='tpl'||info.kind==='ofl'||info.kind==='lg'|| !n){
for(var i=0;i<PD().NATIONS.length;i++)if(PD().NATIONS[i].names===poolId)return PD().NATIONS[i].skin;
}
return n?n.skin:{fair:1};
}
function aiPlayer(info,i,season,m,used,g){
var slot=SLOTS[i],role=slot.role;
var hs=hash(info.ref+'#'+i);
var tenure=3+hs%4,off=(hs>>>3)%tenure;
var gen=Math.floor((season+off)/tenure);
var seedStr=info.ref+'#'+i+'#'+gen;
var rng=rngFor(seedStr);
var poolId=namePoolFor(info,rng);
var name=randomName(rng,poolId,g),short=shortName(name),tries=0;
while(used[short]&&tries++ <8){name=randomName(rng,poolId,g);short=shortName(name);}


var isC=typeof PD().isComic==='function'?PD().isComic:null;
if(isC&&used['#comic']&&isC(name)){
var nrng=rngFor(seedStr+'#name');
for(var ct=0;ct<12;ct++){var nn=randomName(nrng,poolId,g),ns=shortName(nn);if(!isC(nn)&& !used[ns]){name=nn;short=ns;break;}}
}
if(used[short])short=name.charAt(0).toUpperCase()+' '+short;
used[short]=true;
if(isC&&isC(name))used['#comic']=true;
var age=info.level==='school'?15+(hs>>>6)%3:20+(hs>>>6)%11+((season+off)%tenure);
var talent=rng.normal(0,3);
var drift=((season+off)%tenure)*0.6;
var style;
if(role==='pace')style=rng()<0.55?'fast':'medium';
else if(role==='spin'||role==='allrounder_spin')style=rng()<0.55?'offspin':'legspin';
else if(role==='allrounder_pace')style=rng()<0.65?'medium':'fast';
else style=rng()<0.6?'medium':'offspin';
var r={},B=PD().BAT_KEYS,W=PD().BOWL_KEYS,k,j;
var batMean,bowlMean;
if(role==='batter'){batMean=m+talent+drift;bowlMean=m-22;}
else if(role==='pace'||role==='spin'){batMean=m-21+talent*0.5;bowlMean=m+talent+drift;}
else{batMean=m-3+talent+drift*0.7;bowlMean=m-3+talent+drift*0.7;}
for(j=0;j<B.length;j++){k=B[j];r[k]=batMean+rng.normal(0,3.5)-(k==='temperament'?4:0);}
for(j=0;j<W.length;j++){k=W[j];r[k]=bowlMean+rng.normal(0,3.5);}
if(role==='spin'||role==='allrounder_spin')r.pace=bowlMean-14+rng.normal(0,3);
if(role==='pace'&&style==='fast')r.pace+=4;
r.catching=m-6+rng.normal(0,6)+(slot.keeper?14:0);
for(k in r)r[k]=int(r[k],10,97,40);
var st=PD().STYLES[style];
var maxO=0;
var hands=handsFor(seedStr,style);

if(hands.arm==='L'&&(style==='offspin'||style==='legspin'))style=style==='offspin'?'legspin':'offspin';
var out={
id:'ai-'+hash(seedStr).toString(36),name:name,short:short,role:role,style:style,
bowl:bowls(role)?st.type:null,quota:maxO,ratings:r,age:age,
look:genLook(rng,skinFor(info,rng,poolId),age,!!(TC.Pron&&TC.Pron.female(name))),seed:hash(name),keeper: !!slot.keeper,
bat:hands.bat,arm:hands.arm
};
if(TC.Pron&&TC.Pron.g(name)==='f')out.g='f';
return out;
}
function squadQuotas(team,format){
var maxO=PD().FORMATS[format]?PD().FORMATS[format].maxOversPerBowler:4;
team.players.forEach(function(pl){
if(pl.isPlayer)return;
pl.quota=pl.role==='pace'||pl.role==='spin'?maxO:isAllrounder(pl.role)?Math.max(1,Math.round(maxO*0.75)):0;
});
}

function squad(p,ref,opts){
opts=opts||{};
var info=typeof ref==='string'?teamInfo(ref,p):ref;
if(!info)return null;
var season=opts.season||(p?p.season:1);
var format=opts.format||formatForLevel(info.level);
var m=teamMean(info),used={};
if(p&&opts.withPlayer)used[p.short]=true;


var yxi=info.kind==='u19'&&Y()&&p?Y().xi(p,info,format,used):null;
var wsq= !yxi&&p&&worldOn(p)&&info.kind!=='u19'?worldSquad(info,format,used):null;
var players=null;
if(yxi)players=yxi;
else if(wsq)players=wsq.players;
else if(info.kind==='nat'||info.kind==='natA'){
RD_W=womenOf(p)||FORCE_W?1:0;
try{players=realXI(info,format,season,m,used);}finally{RD_W=0;}
}
var real= !!players&& !wsq&& !yxi,world= !!wsq,youth= !!yxi;
var seedInfo=info.kind==='sch'?schoolSeedInfo(p,info):info;
if(!players){players=[];for(var i=0;i<11;i++)players.push(aiPlayer(seedInfo,i,season,m,used,womenOf(p)?'f':''));}
var team={id:info.code,ref:info.ref,name:info.name,short:info.short,kit:clone(info.kit),level:info.level,
strength:info.strength,players:players,captain:0,keeper:4};
if(real)team.real=true;
if(world){team.world=true;if(info.kind==='nat'||info.kind==='natA')team.real=true;}
if(youth){team.u19=true;team.nation=info.nation;}
if(info.host)team.host=clone(info.host);
var withPlayer=opts.withPlayer===undefined? !!(p&&isYourTeam(p,info.ref)): !!opts.withPlayer;
if(withPlayer&&p)(real||world||youth?insertPlayerReal:insertPlayer)(team,p,opts.position||5,opts.quota);


if(withPlayer&&p&&info.kind==='sch'&&p.cls&&TC.ProClass&&typeof TC.ProClass.dress==='function'){try{TC.ProClass.dress(p,team);}catch(eCl){}}
team.captain=hash(seedInfo.ref+':cap:'+season)%5;
if(team.players[team.captain].isPlayer)team.captain=(team.captain+1)%5;
if(real||world||youth)team.players.forEach(function(pl,idx){if(pl.realCaptain)team.captain=idx;});
team.players.forEach(function(pl,idx){
if(idx===team.captain)pl.captain=true;
if(pl.keeper)team.keeper=idx;
});
squadQuotas(team,format);
if(real||world||youth)realQuotas(team,format);
return team;
}






var WP=null;

var NO_WORLD=0;
function worldOn(p){
if(NO_WORLD)return false;
var Wd=TC.World;
p=p||WP;
return!!(p&&Wd&&typeof Wd.isActive==='function'&&Wd.isActive(p.id));
}




function worldBind(p){
var Wd=TC.World,w=null;
if(NO_WORLD|| !p|| !p.id|| !Wd||typeof Wd.ensure!=='function'||typeof Wd.current!=='function')return;
try{w=Wd.current();}catch(e){w=null;}
if(!w||w.career===p.id)return;
try{Wd.ensure(p);}catch(e){}
}
function worldBooked(p){try{if(typeof TC.World.booked==='function')TC.World.booked(p);}catch(e){}}
function worldSquad(info,format,used){
var sq=null;
try{sq=TC.World.squad(info.ref,format);}catch(e){sq=null;}
if(!sq|| !sq.players||sq.players.length!==11)return null;
sq.players.forEach(function(pl,i){
if(used[pl.short]){var alt=(pl.name.charAt(0)+' '+pl.short).toUpperCase();pl.short=used[alt]?alt+' '+(i+1):alt;}
used[pl.short]=true;
if(i===sq.captain)pl.realCaptain=true;
});
return sq;
}

function worldInfo(p){
var c=p.cur&&p.cur.comps;
if(!c)return null;

var ev=c.wc&&c.wc.type==='event'&&c.wc.t?c.wc.t.teams.map(function(r){return String(r).split(':')[1];}):null;
var out={season:p.season,nation:p.nation,wc: !!c.wc,evTeams:ev,layout:p.cur.order===2?2:1,
opps:{intl1:c.s1?c.s1.opp:null,intl2:c.s2?c.s2.opp:null,intl3:c.s3?c.s3.opp:null,test:c.s4?c.s4.opp:null}};

if(p.cur.xopp)out.opps.test2=p.cur.xopp;

if(c.wq&&c.wq.t&&Array.isArray(c.wq.t.teams))out.wqTeams=c.wq.t.teams.map(function(r){return String(r).split(':')[1];});


if(p.cur.tz)out.t2=1;
var cct=[];
['cc','cc2'].forEach(function(k){if(c[k]&&c[k].t&&Array.isArray(c[k].t.teams))cct=cct.concat(c[k].t.teams.map(function(r){return String(r).split(':')[1];}));});
if(cct.length)out.ccTeams=cct;
return out;
}
function worldSeason(p){drain(worldSeasonG(p));}
function*worldSeasonG(p){
if(!worldOn(p))return;
var Wd=TC.World;
try{if(typeof Wd.newSeasonG==='function')yield*Wd.newSeasonG(worldInfo(p));else Wd.newSeason(worldInfo(p));}catch(e){}
}
function worldAt(p,wid,offset){drain(worldAtG(p,wid,offset));}





function drain(g){var r=g.next();while(!r.done)r=g.next();return r.value;}
function*worldAtG(p,wid,offset){
if(!worldOn(p))return;
var Wd=TC.World;
try{if(typeof Wd.atG==='function')yield*Wd.atG(wid,offset);else Wd.at(wid,offset);}catch(e){}
}
function nowMs(){return typeof performance!=='undefined'&&performance.now?performance.now():Date.now();}


function runSliced(g,ms){
ms=ms>0?ms:8;
return new Promise(function(resolve,reject){
var ch=typeof MessageChannel==='function'?new MessageChannel():null;
var end=function(){if(ch){try{ch.port1.close();ch.port2.close();}catch(e){}}};
var step=function(){
var t0=nowMs(),r;
try{do{r=g.next();}while(!r.done&&nowMs()-t0<ms);}
catch(e){end();reject(e);return;}
if(r.done){end();resolve(r.value);return;}
if(ch)ch.port2.postMessage(0);else setTimeout(step,0);
};
if(ch)ch.port1.onmessage=step;
step();
});
}


function worldGame(comp,a,b,home,detail,days,ko){
if(!worldOn())return null;
var c=PD().COMPETITIONS[comp.compId==='atour'||comp.mode==='atour'?'atour':comp.compId]||{};
try{
return TC.World.playFixture({a:a,b:b,format:c.format||'T20',level:c.level||'domestic',comp:comp.compId,days:days||c.days,detail: !!detail,
key:WP.season+':'+comp.key+':'+a+':'+b+':'+(comp.played?comp.played.length:0)+':'+(comp.results?comp.results.length:0),home:home,
ko: !!ko,top:ko?topSide(comp,a,b):undefined});
}catch(e){return null;}
}



function logGame(comp,key,a,b,w,g,x){
var B=TC.ProBook,cur=WP&&WP.cur;
if(!cur|| !Array.isArray(cur.windows))return;
if(!cur.windows.some(function(y){return y&&y.comp===comp.key&&y.involved;}))return;

var id=lgBookId(WP,comp);
if(id&&g&&(g.lines||g.scores)&&worldOn(WP)&&typeof TC.World.leagueRecord==='function'){
try{TC.World.leagueRecord(id,lgMeta(WP,comp),{scores:g.scores||[],lines:g.lines||[],sides:[a,b]},{season:WP.season,dif:x&&x.dif?x.dif:null,mine: !!(x&&x.dif)});}catch(eR){}
}
if(!B||typeof B.logGame!=='function')return;
try{B.logGame(comp,key,a,b,w,g,x);}catch(e){}
}

function fxOffset(p,fx){
if(fx.ev)return fx.off|0;
var w=null;

p.cur.windows.forEach(function(x){if(x.id===fx.window&&(!w||w.comp!==fx.comp))w=x;});
var base=w&&w.rounds?w.rounds.length:3;


if(fx.ko)return base+({qf:0,q1:0,elim:0,semi:1,q2:1,final:2}[fx.ko]||0);
if(w&&w.rounds&&typeof fx.round==='number')return fx.round-w.rounds[0];
return typeof fx.round==='number'?fx.round:0;
}





function Cal(){return TC.ProCal||null;}
function calOrder(p){return p&&p.cur&&p.cur.order===2?2:1;}

function fxWeek(p,fx){
var C=Cal();
if(!C|| !p|| !p.cur|| !fx|| !fx.window)return null;
if(typeof fx.wk==='number')return fx.wk;
if(fx.oppName!==undefined){
var n=0;
for(var i=0;i<p.cur.played.length;i++){if(p.cur.played[i]===fx||p.cur.played[i].key===fx.key)break;if(p.cur.played[i].window===fx.window)n++;}
return C.fixtureWeek(fx.window,n,calOrder(p));
}
return C.fixtureWeek(fx.window,fxOffset(p,fx),calOrder(p));
}

function nthInWindow(p,fx){
var n=0,i;
for(i=0;i<p.cur.played.length;i++){if(p.cur.played[i].key===fx.key)return n;if(p.cur.played[i].window===fx.window)n++;}
for(i=0;i<p.cur.queue.length;i++){if(p.cur.queue[i].key===fx.key)return n;if(p.cur.queue[i].window===fx.window)n++;}
return n;
}
function firstOfSeason(p,fx){
var pl=p.cur.played;
return pl.length?pl[0].key===fx.key: !!(p.cur.queue[0]&&p.cur.queue[0].key===fx.key);
}

function testLikely(p){
var w=null;
if(fmtRetired(p,'TEST'))return false;
p.cur.windows.forEach(function(x){if(x.id==='test'&& !x.conv)w=x;});
if(!w|| !testWindow(p,w))return false;
if(w.status!=='pending')return!!w.involved;
if(p.intl.status!=='squad')return false;
return p.cur.order===2?testGate(p).ok:true;
}

function hostOf(p,fx){
var code=function(ref){var m= /^[A-Za-z]+:([A-Z]{3})$/.exec(String(ref||''));return m?m[1]:null;};
if(fx.compId==='tpl'||fx.compId==='ofl'||lgComp(fx.compId)){
var h=null;
try{var ti=teamInfo(fx.home?fx.team:fx.opp,p);h=ti&&ti.host?ti.host.code:null;}catch(e){h=null;}
return h||p.nation;
}
if(fx.level==='international'||fx.compId==='atour'||fx.compId==='aser'||fx.level==='u19')return fx.home?p.nation:code(fx.opp)||p.nation;
return p.nation;
}
function calCtx(p,fx,week){
var c={order:calOrder(p),win:fx.window,off:fxOffset(p,fx),week:week||null,format:fx.format,level:fx.level,host:hostOf(p,fx),
nth:nthInWindow(p,fx),first:firstOfSeason(p,fx),testLikely:testLikely(p),key:p.id+':'+fx.key};

var LWd=TC.LeagueWorld,lgId=lgComp(fx.compId)?fx.compId:null;
if(lgId&&c.nth===0&&LWd&&typeof LWd.defending==='function'){
try{var df=LWd.defending(p,lgId,p.season);if(df){c.defending=df.name;c.defYou=df.ref===(fx.team&&fx.team.ref?fx.team.ref:fx.team);}}catch(eD){}
}
return c;
}

function fixtureSpecial(p,fx){
var C=Cal();
if(!C|| !p|| !p.cur|| !fx||fx.ev||fx.level==='u19')return null;
try{return C.specialAt(calCtx(p,fx,fxWeek(p,fx)));}catch(e){return null;}
}


function natDuty(p,w){
if(p.intl&&p.intl.status==='squad')return true;
var C=Cal(),r=C?C.weekRange(w.id,calOrder(p)):null,busy=false;
(p.cur.windows||[]).forEach(function(x){
if(!x||x===w||x.left||x.id==='fc'||x.id==='dom1'||x.id==='ccup'||x.q)return;
var xr0=C?C.weekRange(x.id,calOrder(p)):null;
if(!(r&&xr0&&xr0[0]<=r[1]&&xr0[1]>=r[0]))return;

if(x.involved||(x.y&&x.status==='pending'&&Y()&&Y().likely(p,x)))busy=true;
});
return busy;
}

function windowLikely(p,w){
if(w.status!=='pending')return!!w.involved&& !w.left;
if(w.ret)return false;
if(w.y)return Y()?Y().likely(p,w):false;
if(w.conv){
var cc=p.cur.comps[w.comp];
return cc&&cc.type==='league'?(cc.compId==='ofl'?true: !!activeContract(p,'domestic')):p.intl.status==='squad';
}
if(w.id==='school')return true;
if(w.id==='club'||w.id==='ccup')return!activeContract(p,'domestic');
if(youngGate(p))return false;
if((w.id==='fc'||w.id==='dom1')&&PLg()&&PLg().busy(p,w))return false;
if(w.id==='dom1'||w.id==='dom2'||w.id==='fc')return!!activeContract(p,'domestic');
if(w.id==='odc'||w.id==='fcf')return!!activeContract(p,'domestic')&&p.intl.status!=='squad';
if(w.id==='atour')return!tooYoung(p)&&p.intl.status!=='squad'&& !!(PW()&&PW().aPick(p).mode);
if(w.id==='tpl')return!!activeContract(p,'franchise');
if(w.flg){var lc=p.cur.comps[w.comp];return!!(lc&&lc.you);}
if((w.id==='dom2'||w.id==='odc')&&PLg()&&PLg().busy(p,w))return false;
if(testWindow(p,w))return testLikely(p);
return p.intl.status==='squad';
}


function seasonSpecials(p){
var C=Cal(),out=[];
if(!C|| !p|| !p.cur||p.cur.ended)return out;
var cur=p.cur,seen={};
cur.queue.forEach(function(fx){
var s=fixtureSpecial(p,fx);
if(s){out.push({special:s,week:s.week,key:fx.key});seen[s.id+':'+s.week]=1;}
});
for(var i=cur.wi;i<cur.windows.length;i++){
var w=cur.windows[i],comp=cur.comps[w.comp];
if(!w|| !comp||comp.aside||(i===cur.wi&&w.status==='active')|| !windowLikely(p,w))continue;
var n=comp.type==='series'?(comp.games|0):w.rounds?w.rounds.length:0,c;
for(var g=0;g<n;g++){
var test=comp.compId==='test';
var intl=comp.type==='series',host=intl?(comp.home?p.nation:comp.opp):p.nation;
c={order:calOrder(p),win:w.id,off:g+(comp.off|0),format:test?'TEST':comp.compId==='odi'?'ODI':null,level:intl?'international':null,
host:comp.compId==='tpl'||comp.compId==='ofl'||lgComp(comp.compId)?null:host,
nth:g,first:false,testLikely:testLikely(p),key:p.id+':'+p.season+':'+w.id+':'+g};
var s=C.specialAt(c);
if(s&& !seen[s.id+':'+s.week]){out.push({special:s,week:s.week,key:null});seen[s.id+':'+s.week]=1;}
}
}
return out;
}

function calendarNow(p){
var C=Cal();
if(!C|| !p|| !p.cur)return null;
var fx=p.cur.queue[0],wk=fx?fxWeek(p,fx):null;
if(!wk)wk=p.cur.ended?C.SEASON_WEEKS:(function(){var l=p.cur.played[p.cur.played.length-1];return l?fxWeek(p,l):1;})()||1;
var d=C.dateOf(wk,0);
return{week:wk,date:d.label,mon:d.mon,month:d.month,season:p.cur.season};
}

function calendarInfo(p){
var C=Cal(),now=calendarNow(p);
if(!C|| !now)return null;
var nx=C.next(seasonSpecials(p),now.week),special=null;
if(nx){
var s=nx.special,q0=p.cur.queue[0],qi= -1;

p.cur.queue.forEach(function(q,i){if(qi<0&&nx.key&&q&&q.key===nx.key)qi=i;});
special={id:s.id,name:s.name,short:s.short,kicker:s.kicker||null,lg:s.lg||null,announce:s.announce,why:s.why,date:s.date,week:s.week,tone:s.tone,pink:s.pink,theme:s.theme,
here: !!(q0&&nx.key&&q0.key===nx.key),weeks:Math.max(0,s.week-now.week),away:qi};
}
return{now:now,next:special};
}

function worldAfter(p,fm,fx){
if(!worldOn(p))return;
try{
TC.World.touchCareer(p);
var R=TC.World,bestBat=null,bestBowl=null;


var ranks=fx.level==='international'&&typeof R.rankAll==='function'?R.rankAll(p.id):null;
if(ranks)['Test','ODI','T20I'].forEach(function(f){
var b=ranks[f]?ranks[f].bat:null,w=ranks[f]?ranks[f].bowl:null;
if(b&&b<=100&&(!bestBat||b<bestBat))bestBat=b;
if(w&&w<=100&&(!bestBowl||w<bestBowl))bestBowl=w;
});
if(fx.level==='international'){
if(bestBat){p.rank.bat.rank=bestBat;if(!p.rank.bat.best||bestBat<p.rank.bat.best)p.rank.bat.best=bestBat;}
if(bestBowl){p.rank.bowl.rank=bestBowl;if(!p.rank.bowl.best||bestBowl<p.rank.bowl.best)p.rank.bowl.best=bestBowl;}
}
worldNews(p);
}catch(e){}
}

function worldNews(p){


var since=num(p.worldSeen,0),n=0,had={};
(p.news||[]).forEach(function(x){if(x&&x.kind==='world')had[x.text]=1;});
var list=TC.World.news(since>0?since-1:0).filter(function(x){return x.abs>since||(x.abs===since&& !had[x.text]);});




var B=isObj(p.wsb)&&p.wsb.s===p.season&&isObj(p.wsb.k)?p.wsb:(p.wsb={s:p.season,k:{}});
list.slice().reverse().forEach(function(x){
p.worldSeen=Math.max(num(p.worldSeen,0),x.abs);
var who=x.ids&&x.ids.length?TC.World.player(x.ids[0]):null;
var own= !who||who.nation===p.nation||who.star;
if((x.kind==='retire'||x.kind==='debut'||x.kind==='selection')&& !own)return;

if(!WORLD_BIG[x.kind]){
var k=String(x.kind||'other')+(x.kind==='retire'&&who&&who.star?'*':''),cap=Object.prototype.hasOwnProperty.call(WORLD_CAP,k)?WORLD_CAP[k]:WORLD_CAP_ELSE;
if((B.k[k]|0)>=cap)return;
B.k[k]=(B.k[k]|0)+1;
}
addNews(p,'world',x.text,x.kind);
n++;
});

if(TC.ProFeed&&typeof TC.ProFeed.onWorld==='function'){try{TC.ProFeed.onWorld(p,list.filter(function(x){return x.kind==='record'||x.kind==='event'||x.kind==='retire'||x.kind==='status';}));}catch(e){}}
}




var RD_ID='rd-',ROSTER_KEY='tonk.roster.v1',ROSTER_PREFIX='TONKROSTER1',ROSTER_NAME_MAX=24;
var REAL_TOL=6,REAL_MAX_SHIFT=14;



function womenOf(p){
var Wd=TC.World;
return Wd&&typeof Wd.womens==='function'? !!Wd.womens(p): !!(p&&p.g==='f');
}


function careerTables(p){
if(p&&typeof PD().useWorld==='function')PD().useWorld(womenOf(p)?'f':'m');

if(p&&typeof PD().useClubs==='function')PD().useClubs(typeof p.lc==='string'?p.lc:null);

if(p&&typeof PD().useLeague==='function')PD().useLeague(p.nation);
}
var RD_W=0;
var FORCE_W=0;
function RD(){
var R=TC.RealData;
if(RD_W)R=R&&typeof R.women==='function'?R.women():null;
return R&&isObj(R.nations)&&typeof R.squad==='function'?R:null;
}
function realNation(code){
var R=RD(),n=R&&R.nations[code];
return n&&Array.isArray(n.players)&&n.players.length?n:null;
}
var realIdx={src:null,byId:null};


function realById(id){
var R=RD();
if(!R||id===null||id===undefined)return null;
id=String(id);

var RW= !RD_W&&TC.RealData&&typeof TC.RealData.womenReady==='function'&&TC.RealData.womenReady()?TC.RealData.women():null;
if(realIdx.src!==R||realIdx.w!==RW){
realIdx={src:R,w:RW,byId:{}};
[RW,R].forEach(function(S){
if(!S|| !isObj(S.nations))return;
Object.keys(S.nations).forEach(function(c){
var n=S.nations[c];
if(n&&Array.isArray(n.players))n.players.forEach(function(x){if(x&&x.id!==undefined&&x.id!==null)realIdx.byId[String(x.id)]={p:x,code:c};});
});
});
}
var B=realIdx.byId;
if(B[id])return B[id];
var bare=id.indexOf(RD_ID)===0?id.slice(RD_ID.length):id;
return B[bare]||B[RD_ID+bare]||null;
}

function realRowId(rid){rid=String(rid);return rid.indexOf(RD_ID)===0?rid:RD_ID+rid;}
function realRole(rp){
var spin=rp.bowl==='offspin'||rp.bowl==='legspin';
if(rp.role==='bowler')return spin?'spin':'pace';
if(rp.role==='allrounder')return spin?'allrounder_spin':'allrounder_pace';
return'batter';
}
function realStyle(rp,role){
var st=rp.bowl,spinRole=role==='spin'||role==='allrounder_spin';
if(PD().STYLES[st]&&(role==='batter'||(st==='offspin'||st==='legspin')===spinRole))return st;
return spinRole?'offspin':'medium';
}

function realRatings(rp,role){
var R=isObj(rp.ratings)?rp.ratings:{},b=isObj(R.bat)?R.bat:{},w=isObj(R.bowl)?R.bowl:{},f=isObj(R.field)?R.field:{};
var bd=role==='pace'||role==='spin'?30:50,wd=role==='batter'?28:50,r={},j,k;
for(j=0;j<PD().BAT_KEYS.length;j++){k=PD().BAT_KEYS[j];r[k]=int(num(b[k],num(R[k],bd)),10,99,bd);}
for(j=0;j<PD().BOWL_KEYS.length;j++){k=PD().BOWL_KEYS[j];r[k]=int(num(w[k],num(R[k],wd)),10,99,wd);}
r.catching=int(num(f.catching,num(R.catching,55)),10,99,55);
return r;
}
function mergeLook(into,src){
for(var k in src){
if(!Object.prototype.hasOwnProperty.call(src,k)||src[k]===undefined||src[k]===null)continue;
if(k==='eyes'&&isObj(src.eyes)){into.eyes=isObj(into.eyes)?into.eyes:{};for(var e in src.eyes)if(typeof src.eyes[e]==='number')into.eyes[e]=src.eyes[e];}
else into[k]=clone(src[k]);
}
if(src.hairColor&& !src.browColor)delete into.browColor;
return into;
}

function realLook(rp,code,ov){
var n=PD().nation(code);
var look=genLook(rngFor('rdlook:'+rp.id),n?n.skin:{fair:1},28);
if(isObj(rp.look)){

look.glasses='none';look.facialHair='none';delete look.fieldHeadwear;
mergeLook(look,rp.look);
}

if(rp.g==='f'){if(isObj(rp.look))TC.WomenLook.mark(look);else TC.WomenLook.apply(look,'rd:'+rp.id);}
if(ov&&isObj(ov.look))mergeLook(look,ov.look);
if(ov&&isObj(ov.look)&&TC.LookTags)TC.LookTags.fix(look,rp.g==='f'?'f':'m');
return look;
}
function realRow(rp,code){
var ov=rosterData().players[String(rp.id)]||null;
var role=realRole(rp),style=realStyle(rp,role),st=PD().STYLES[style];
var base=typeof rp.name==='string'&&rp.name.trim()?rp.name.trim():'Unknown Player';
var name=ov&&ov.name?ov.name:base;
var short=ov&&ov.name?(ov.short||shortName(name)):(typeof rp.short==='string'&&rp.short?rp.short.toUpperCase():shortName(name));
var row={
id:realRowId(rp.id),realId:String(rp.id),name:name,short:short,role:role,style:style,
bowl:bowls(role)?st.type:null,quota:0,ratings:realRatings(rp,role),look:realLook(rp,code,ov),
seed:hash('rd:'+rp.id),keeper:rp.role==='keeper',bat:rp.bat==='L'?'L':'R',arm:realArm(rp),nation:code,
star: !!rp.star,real:true,edited: !!ov,renamed: !!(ov&&ov.name),restyled: !!(ov&&ov.look)
};
if(rp.g==='f')row.g='f';
return row;
}
function realList(code,format){
var R=RD(),out=null;
if(!R|| !realNation(code))return null;
try{out=R.squad(code,realFmt(R,format));}catch(e){out=null;}
out=Array.isArray(out)?out.filter(function(x){return x&&x.id!==undefined&&x.id!==null;}):[];
return out.length>=11?out.slice(0,11):null;
}


function realFmt(R,format){
if(format==='TEST')return R&&Array.isArray(R.formats)&&R.formats.indexOf('TEST')>=0?'TEST':'ODI';
return format==='ODI'?'ODI':'T20';
}
function batOf(pl){return batOvrOf(pl.ratings);}
function bowlOf(pl){return bowlOvrOf(pl.ratings,pl.style);}

function worthOf(pl){
return pl.role==='batter'?batOf(pl):pl.role==='pace'||pl.role==='spin'?bowlOf(pl):(batOf(pl)+bowlOf(pl))/2+3;
}


function realASide(info,code,season,m,used){
var N=realNation(code),senior={},pool,out=[];
[realList(code,'T20'),realList(code,'ODI')].forEach(function(l){if(l)l.forEach(function(x){senior[String(x.id)]=true;});});
pool=N.players.filter(function(x){return x&&x.id!==undefined&&x.id!==null&& !senior[String(x.id)];})
.map(function(x){return realRow(x,code);});
if(!pool.length)return null;
for(var i=0;i<SLOTS.length;i++){
var slot=SLOTS[i],best= -1,bv= -Infinity;
for(var j=0;j<pool.length;j++){
var c=pool[j],v;
if(slot.keeper)v=c.keeper?1000+c.ratings.catching:c.role==='batter'?c.ratings.catching-40: -Infinity;
else if(c.keeper)v= -Infinity;
else v=c.role===slot.role?worthOf(c): -Infinity;
if(v>bv){bv=v;best=j;}
}
if(best>=0&&bv> -Infinity){
var pick=pool.splice(best,1)[0];
pick.keeper= !!slot.keeper;
out.push(pick);
}else out.push(aiPlayer(info,i,season,m,used,RD_W?'f':''));
}
return out;
}

function realTidy(players,m,used){
var keeper= -1,sum=0,n=0;
players.forEach(function(pl,i){
if(!pl.real)return;
if(used[pl.short]){var alt=(pl.name.charAt(0)+' '+pl.short).toUpperCase();pl.short=used[alt]?alt+' '+(i+1):alt;}
used[pl.short]=true;
if(pl.keeper){if(keeper<0)keeper=i;else pl.keeper=false;}
sum+=worthOf(pl);n++;
});
if(keeper<0){
var bc= -1;
players.forEach(function(pl,i){if(i<7&&pl.role==='batter'&&(keeper<0||pl.ratings.catching>bc)){bc=pl.ratings.catching;keeper=i;}});
if(keeper<0)keeper=4;
players[keeper].keeper=true;
}
if(!n)return;
var d=m-sum/n,shift=Math.abs(d)<=REAL_TOL?0:(d<0? -1:1)*Math.min(REAL_MAX_SHIFT,Math.abs(d)-REAL_TOL);
if(shift)players.forEach(function(pl){if(pl.real)for(var k in pl.ratings)pl.ratings[k]=int(pl.ratings[k]+shift,10,99,pl.ratings[k]);});
}
function realXI(info,format,season,m,used){
var code=info.id;
if(!realNation(code))return null;
var players;
if(info.kind==='nat'){
var list=realList(code,format),x=null,R=RD();
try{x=typeof R.xi==='function'?R.xi(code,realFmt(R,format)):null;}catch(e){x=null;}
players=list?list.map(function(rp){return realRow(rp,code);}):null;
if(players&&x){
if(typeof x.keeper==='number'&&players[x.keeper])players.forEach(function(pl,i){pl.keeper=i===x.keeper;});
if(typeof x.captain==='number'&&players[x.captain])players[x.captain].realCaptain=true;
}
}else players=realASide(info,code,season,m,used);
if(!players||players.length!==11)return null;
realTidy(players,m,used);
return players;
}
function roleGroup(role){return role==='batter'?'bat':role==='pace'?'pace':role==='spin'?'spin':'ar';}
var DROP_ORDER={bat:['bat','ar'],pace:['pace','ar','spin'],spin:['spin','ar','pace'],ar:['ar','pace','spin','bat']};

function insertPlayerReal(team,p,position,quota){
var pl=team.players,groups=DROP_ORDER[roleGroup(p.role)],drop= -1;
for(var g=0;g<groups.length&&drop<0;g++){
var best=Infinity;
for(var i=0;i<pl.length;i++){
if(pl[i].keeper||pl[i].isPlayer||roleGroup(pl[i].role)!==groups[g])continue;
var v=worthOf(pl[i]);
if(v<best){best=v;drop=i;}
}
}
if(drop<0)drop=pl.length-1;
if(isKeeper(p)){var kd=keeperSlot(pl);if(kd>=0)drop=kd;unKeep(pl);}
pl.splice(drop,1);
pl.splice(clamp((position||5)-1,0,10),0,playerRow(p,quota===undefined?defaultQuota(p):quota));
}

function realQuotas(team,format){
var F=PD().FORMATS[format]||PD().FORMATS.T20,total=0;
team.players.forEach(function(pl){total+=pl.quota||0;});
if(total>=F.overs)return;
var part=team.players.filter(function(pl){return!pl.isPlayer&& !pl.keeper&& !pl.quota;})
.sort(function(a,b){return bowlOf(b)-bowlOf(a);});
for(var i=0;i<part.length&&total<F.overs;i++){
var q=Math.min(F.maxOversPerBowler,F.overs-total);
part[i].quota=q;part[i].bowl=PD().STYLES[part[i].style].type;part[i].partTime=true;
total+=q;
}
}


function realSquad(code,format,g){
var t=null;
FORCE_W=g==='f'?1:0;
try{t=squad(null,'nat:'+String(code||'').toUpperCase(),{format:format==='ODI'?'ODI':'T20',withPlayer:false});}finally{FORCE_W=0;}
return t&&t.real?t:null;
}
function realPlayer(id){
var hit=realById(id);
return hit?{row:realRow(hit.p,hit.code),real:hit.p,nation:hit.code}:null;
}


var LOOK_KEYS=['skin','height','build','headShape','hair','hairColor','brows','browColor','facialHair','glasses',
'mouth','fieldHeadwear','hatColor'];
function cleanLookEdit(a){
if(!isObj(a))return null;
var out={},any=false;
LOOK_KEYS.forEach(function(k){
var v=a[k];
if(typeof v==='number'&&isFinite(v)){out[k]=round2(v);any=true;}
else if(typeof v==='string'&& /^[#A-Za-z0-9_-]{1,24}$/.test(v)){out[k]=v;any=true;}
});
if(isObj(a.eyes)){
var e={};
['size','lid','pupil','bloodshot','bags'].forEach(function(k){if(typeof a.eyes[k]==='number'&&isFinite(a.eyes[k]))e[k]=round2(a.eyes[k]);});
if(Object.keys(e).length){out.eyes=e;any=true;}
}
return any?out:null;
}
function rosterName(s){
if(typeof s!=='string')return'';
return s.replace(/[\u0000-\u001f<>{}]/g,'').replace(/\s+/g,' ').trim().slice(0,ROSTER_NAME_MAX).trim();
}
function cleanRoster(v){
var out={v:1,players:{}};
if(!isObj(v)|| !isObj(v.players))return out;
Object.keys(v.players).slice(0,2000).forEach(function(id){
var e=v.players[id],o={};
if(!isObj(e)|| !id)return;
var nm=rosterName(e.name);
if(nm){
o.name=nm;
var sh=typeof e.short==='string'?e.short.replace(/[^A-Za-z0-9 '.-]/g,'').trim().toUpperCase().slice(0,14):'';
o.short=sh||shortName(nm);
}
var lk=cleanLookEdit(e.look);
if(lk)o.look=lk;
if(o.name||o.look)out.players[String(id).slice(0,80)]=o;
});
return out;
}
var rosterMemo={raw:undefined,val:null};


function NPk(){var N=TC.NamePack;return N&&typeof N.data==='function'&&typeof N.cleanStore==='function'?N:null;}
function rosterData(){
if(NPk())return NPk().data();
var raw=rawGet(ROSTER_KEY);
if(rosterMemo.val&&raw===rosterMemo.raw)return rosterMemo.val;
var v=null;
try{v=raw?JSON.parse(raw):null;}catch(e){v=null;}
rosterMemo={raw:raw,val:cleanRoster(v)};
return rosterMemo.val;
}
function rosterWrite(v){
if(NPk()){
var N=NPk(),cur=N.data(),all={v:2,players:isObj(v)&&isObj(v.players)?v.players:{},teams:cur.teams,meta:cur.meta};
var okN=U.store.set(ROSTER_KEY,N.cleanStore(all));
rosterMemo={raw:undefined,val:null};
roster.rev++;
try{N.apply();}catch(e){}
return okN;
}
var ok=U.store.set(ROSTER_KEY,v);
rosterMemo={raw:undefined,val:null};
roster.rev++;
return ok;
}

function rosterKey(id){
id=String(id===undefined||id===null?'':id);
var hit=realById(id);
return hit?String(hit.p.id):id;
}
var roster={
KEY:ROSTER_KEY,NAME_MAX:ROSTER_NAME_MAX,rev:0,
all:function(){return clone(rosterData().players);},
get:function(id){var e=rosterData().players[rosterKey(id)];return e?clone(e):null;},
count:function(){return Object.keys(rosterData().players).length;},

set:function(id,patch){
var k=rosterKey(id);
if(!k|| !isObj(patch))return false;
var v=clone(rosterData()),e=v.players[k]||{};
if(patch.name!==undefined){
var nm=rosterName(patch.name),hit=realById(k);
if(!nm||(hit&&hit.p.name===nm)){delete e.name;delete e.short;}
else{e.name=nm;e.short=shortName(nm);}
}
if(patch.look!==undefined){var lk=cleanLookEdit(patch.look);if(lk)e.look=lk;else delete e.look;}
if(e.name||e.look)v.players[k]=e;else delete v.players[k];
return rosterWrite(v);
},
reset:function(id,what){
var k=rosterKey(id),v=clone(rosterData()),e=v.players[k];
if(!e)return true;
if(what==='name'){delete e.name;delete e.short;}else if(what==='look')delete e.look;else e=null;
if(e&&(e.name||e.look))v.players[k]=e;else delete v.players[k];
return rosterWrite(v);
},
resetAll:function(){return rosterWrite({v:1,players:{}});},
exportCode:function(){
var json=JSON.stringify(rosterData());
return ROSTER_PREFIX+'.'+b64Encode(utf8Encode(json))+'.'+checksum(json);
},
importCode:function(str){
if(typeof str!=='string'|| !str.trim())throw codeError('empty','Paste a roster code first.');
var parts=str.replace(/\s+/g,'').split('.');
if(parts.length!==3||parts[0]!==ROSTER_PREFIX)throw codeError('format',"That isn't a roster code.");
var json,obj;
try{json=utf8Decode(b64Decode(parts[1]));}catch(e){throw codeError('format','That roster code is damaged: it could not be decoded.');}
if(checksum(json)!==parts[2].toLowerCase())throw codeError('checksum','That roster code was changed or mistyped.');
try{obj=JSON.parse(json);}catch(e){throw codeError('json','That roster code is damaged: the data inside is unreadable.');}
if(!isObj(obj)|| !isObj(obj.players))throw codeError('invalid',"That code doesn't contain a roster.");
var v=cleanRoster(obj);
rosterWrite(v);
return{ok:true,count:Object.keys(v.players).length};
}
};

function ownW(s,p){return TC.Pron&&typeof s==='string'?TC.Pron.fill(s,null,{own:p||null}):s;}
function formatForLevel(level){return level==='club'||level==='school'?'T10':'T20';}
function playerRow(p,quota){
var st=styleOf(p);
var row={id:p.id,name:p.name,short:p.short,role:p.role,style:st.id,
bowl:bowls(p.role)||quota>0?st.type:null,quota:quota||0,ratings:clone(formRatings(p)),
look:clone(p.appearance),seed:hash(p.id),isPlayer:true,form:p.form,age:p.age,
bat:handOf(p.bat),arm:handOf(p.arm)};
if(p.g==='f')row.g='f';
if(isKeeper(p))row.keeper=true;
return row;
}


function keeperSlot(pl){
var drop= -1,best=Infinity,i;
for(i=0;i<pl.length;i++)if(pl[i].keeper&& !pl[i].isPlayer){drop=i;break;}
if(drop<0)for(i=0;i<Math.min(7,pl.length);i++){
if(pl[i].isPlayer||pl[i].role!=='batter')continue;
var v=batOvrOf(pl[i].ratings||{});
if(v<best){best=v;drop=i;}
}
return drop;
}
function unKeep(pl){pl.forEach(function(x){if(!x.isPlayer&&x.keeper)x.keeper=false;});}
function insertPlayer(team,p,position,quota){
var pl=team.players,drop= -1,best=Infinity,i;
var cand=p.role==='batter'?[0,1,2,3]:p.role==='pace'?[7,9,10]:p.role==='spin'?[8]
:p.role==='allrounder_pace'?[5]:[6];
for(i=0;i<cand.length;i++){
var r=pl[cand[i]].ratings,v=p.role==='batter'?batOvrOf(r):bowlOvrOf(r,pl[cand[i]].style);
if(v<best){best=v;drop=cand[i];}
}
if(isKeeper(p)){var kd=keeperSlot(pl);if(kd>=0)drop=kd;unKeep(pl);}
pl.splice(drop,1);
pl.splice(clamp((position||5)-1,0,10),0,playerRow(p,quota===undefined?defaultQuota(p):quota));
}
function defaultQuota(p){return bowls(p.role)?4:0;}


function activeContract(p,slot,season){
var c=p.contracts[slot];
if(!c)return null;
var s=season||p.season;
if(c.from>s)return null;
if(c.until!==null&&c.until!==undefined&&c.until<s)return null;
return c;
}
function domesticRef(p){var c=activeContract(p,'domestic');return c?c.team:'dom:'+p.home;}




function seasonContract(p,slot){
var c=activeContract(p,slot),k=p.contracts&&p.contracts[slot],w=k&&k.was,s=p.season;
if(c)return c;
return w&&num(w.from,s)<=s&&(w.until===null||w.until===undefined||num(w.until,s)>=s)?w:null;
}

function startClubRef(p){return p.startClub&&teamInfo(p.startClub)?p.startClub:'club:wcc';}
function isYourTeam(p,ref){
if(ref===p.contracts.club.team)return true;
var d=activeContract(p,'domestic'),f=activeContract(p,'franchise');
if(d&&d.team===ref)return true;
if(f&&f.team===ref)return true;
if(String(ref).indexOf('ofl:')===0)return!!(p.cur&&p.cur.comps&&p.cur.comps.xlofl&&p.cur.comps.xlofl.you===ref);
if(String(ref).indexOf('lg:')===0&&p.cur&&p.cur.comps){for(var lk in p.cur.comps)if(p.cur.comps[lk]&&p.cur.comps[lk].flg&&p.cur.comps[lk].you===ref)return true;return false;}
if(ref==='nat:'+p.nation)return p.intl.status==='squad';
return ref==='natA:'+p.nation&&p.intl.atourSeason===p.season;
}
function promiseFor(p,level){
var slot=level==='club'?'club':level==='domestic'||level==='A'?'domestic':level==='franchise'?'franchise':'central';
var c=activeContract(p,slot);
return c?c.promise:null;
}



function firstAtLevel(p,level){
var lines=p&&p.stats&&p.stats.lines,k;
if(!lines)return false;
for(k in lines)if(k.split('|')[1]===level&&lines[k]&&lines[k].m>0)return false;
return true;
}



function battingPosition(p,level,teamRef){
var pos=battingPositionBase(p,level,teamRef);


var ap=batAskPos(p,teamRef);
if(ap)return ap;
if(pos>4&&(p.role==='batter'||isAllrounder(p.role))&&firstAtLevel(p,level))pos=4;
return pos;
}

function battingPositionBase(p,level,teamRef,o){
var info=teamInfo(teamRef,p),m=teamMean(info);

var bat=batOvrOf(formRatings(p)),d=bat-m,form=o&&o.noForm?50:p.form,promise=o&&o.noPromise?null:promiseFor(p,level),pos;
if(p.role==='batter'){
pos=4;
if(d>=3)pos=3;
if(d>=8)pos=2;
if(d>=13)pos=1;
if(form>=72)pos--;else if(form<=28)pos++;
if(promise==='opener')pos=Math.min(pos,2);
else if(promise==='top_order')pos=clamp(pos,2,3);
else if(promise==='middle_order')pos=clamp(pos,4,5);
else if(promise==='finisher')pos=6;


else if(p.batOrder==='middle')pos=pos<=3?4:5;
else if(p.batOrder==='lower')pos=6;

var sa=xr('actPos',p,pos,'bat',null);
if(typeof sa==='number')pos=sa;
return clamp(pos,1,6);
}
if(isAllrounder(p.role)){
pos=7;
if(d>= -5)pos=6;
if(d>=2)pos=5;
if(form>=72)pos--;else if(form<=28)pos++;
if(promise==='batting_ar')pos=Math.min(pos,5);
else if(promise==='finisher')pos=6;
else if(promise==='bowling_ar')pos=Math.max(pos,7);
var sa2=xr('actPos',p,pos,'ar',null);
if(typeof sa2==='number')pos=sa2;
return clamp(pos,4,8);
}
pos=10;
if(d>= -12||form>=75)pos=9;
if(form<=25&&d< -12)pos=11;
return clamp(pos,9,11);
}
function bowlingQuota(p,level,format){
if(format==='TEST')return null;
var max=PD().FORMATS[format].maxOversPerBowler;
if(!bowls(p.role))return 0;


var promise=promiseFor(p,level);
if(p.role==='pace'||p.role==='spin'||promise==='bowling_ar'||promise==='death_bowler'||promise==='middle_overs')return max;
if(xr('actDeath',p,format,null,false))return max;
return clamp(SPELL.share[format]||Math.round(max*0.7),1,max);
}









var SPELL={share:{T10:1,T20:3,ODI:7}};

function bowlingOptions(team){
var me=null,others=[];
(team&&team.players||[]).forEach(function(pl){
if(pl.isPlayer){me=pl;return;}
if((pl.quota|0)>0&& !pl.partTime)others.push(pl);
});
others.sort(function(a,b){return bowlOf(b)-bowlOf(a);});
return{me:me,others:others};
}


function newBallOf(r,style){
r=r||{};
var st=PD().STYLES[style];
if(st&&st.type==='spin')return 0.55*(0.35*r.accuracy+0.35*r.movement+0.2*r.variation+0.05*r.pace+0.05*r.stamina);
return 0.4*r.movement+0.3*r.pace+0.3*r.accuracy;
}






function bowlingPlan(p,level,format,team,capc){
var F=PD().FORMATS[format];
if(!F||format==='TEST'|| !bowls(p.role))return null;
var max=F.maxOversPerBowler,o=bowlingOptions(team);
if(!o.me)return null;
var mine=bowlOvrOf(o.me.ratings||formRatings(p),o.me.style||styleOf(p).id);
var rank=1+o.others.filter(function(pl){return bowlOf(pl)>mine;}).length;
var promise=promiseFor(p,level);
var full=p.role==='pace'||p.role==='spin'||rank<=4||promise==='bowling_ar'||promise==='death_bowler'||promise==='middle_overs'||
!!xr('actDeath',p,format,null,false);
var overs=full?max:clamp(SPELL.share[format]||Math.round(max*0.7),1,max);

var self=capc&&capc.plan&&capc.plan.bowl?capc.plan.bowl.self||'auto':'auto',dq=format==='ODI'?2:1;
var expect=self==='more'?Math.min(max,overs+dq):self==='less'?Math.max(0,overs-dq):overs;

var nb=newBallOf(o.me.ratings||formRatings(p),o.me.style||styleOf(p).id);
var picks=capc&&capc.plan&&capc.plan.bowl&&Array.isArray(capc.plan.bowl.newBall)?capc.plan.bowl.newBall.map(String):[];
var nbRank=1+o.others.filter(function(pl){return picks.indexOf(String(pl.id))>=0||newBallOf(pl.ratings,pl.style)>nb;}).length;
var opens=picks.indexOf(String(p.id))>=0||(expect>=max&&nbRank<=2);

var when=capc&&capc.plan&&capc.plan.bowl&& /^(new|middle|death)$/.test(capc.plan.bowl.when||'')?capc.plan.bowl.when:null;
return{overs:overs,max:max,full:overs>=max,rank:rank,of:o.others.length+1,
role:when?(when==='new'?'opens':when):opens?'opens':expect>=max?'first change':'share',
show:expect>=max||expect<=1?String(Math.max(0,expect)):(expect-1)+'\u2013'+expect,
captain:self==='auto'?null:self,live:self==='auto',

more:self==='auto'&&expect<max&&format!=='T10'};
}


function applyPlan(p,fx,out,capc){
var mc=out.matchConfig,t=bowlingPlan(p,fx.level,fx.format,mc.teamA,capc);
if(!t)return;
var o=bowlingOptions(mc.teamA);
o.me.quota=t.overs;
if(mc.teamA.real||mc.teamA.world||mc.teamA.u19)realQuotas(mc.teamA,fx.format);
mc.playerQuota=t.overs;
mc.liveSpell=true;
out.bowlingQuota=t.overs;
out.spell={role:t.role,overs:t.show,full:t.full,rank:t.rank,of:t.of,captain:t.captain,live:t.live,more:t.more};
}


function spellLiveOf(fm){
if(!fm|| !Array.isArray(fm.innings)||fm.format==='TEST')return null;
var row=null;
fm.innings.forEach(function(inn){
(inn&&inn.bowlers||[]).forEach(function(b){if(!row&&(b.isPlayer||(b.player&&b.player.isPlayer)))row=b;});
});
if(!row|| !(row.oversBowled>0||row.balls>0))return null;
var L=row.live||{};
return{planned:typeof L.planned==='number'?L.planned:row.quota|0,bowled:row.oversBowled|0,max:fm.maxOversPerBowler||null,
events:Array.isArray(L.events)?L.events.slice(0,12).map(function(e){return{o:e.o,k:e.k,w:e.w|0,r:e.r|0};}):[]};
}


function roundRobin(teams,double){
var list=teams.slice(),n=list.length,rounds=[],r,i;
if(n%2){list.push(null);n++;}
for(r=0;r<n-1;r++){
var pairs=[];
for(i=0;i<n/2;i++){
var a=list[i],b=list[n-1-i];
if(a&&b)pairs.push(r%2?[b,a]:[a,b]);
}
rounds.push(pairs);
list.splice(1,0,list.pop());
}
if(double){
var back=rounds.map(function(ps){return ps.map(function(x){return[x[1],x[0]];});});
rounds=rounds.concat(back);
}
return rounds;
}
function newTable(teams){
var t={};

teams.forEach(function(id){t[id]={p:0,w:0,l:0,t:0,nr:0,pts:0,nrr:0,rf:0,bf:0,ra:0,bb:0};});
return t;
}

function tplSides(p){
var refs=PLg()?PLg().tplTeams(p,p.season):PD().FRANCHISES.map(function(f){return'tpl:'+f.id;});
var out=refs.map(function(r){return PD().franchise(String(r).split(':')[1]);}).filter(Boolean);
return out.length?out:PD().FRANCHISES;
}
function makeLeague(key,compId,teams,double,seed,tz){
var rng=U.makeRng(hash(seed+':'+key));
var order=teams.slice();
for(var i=order.length-1;i>0;i--){var j=Math.floor(rng()*(i+1));var x=order[i];order[i]=order[j];order[j]=x;}
var c=PD().COMPETITIONS[compId];
var comp={key:key,type:'league',compId:compId,teams:teams.slice(),schedule:roundRobin(order,double),
played:[],table:newTable(teams),ko:c.knockouts?{stages:c.knockouts.slice(),si:0,pairs:null,results:[],history:[]}:null,
champion:null,done:false};



if(tz&&Cmp()){
comp.tz=1;

if(compId==='fc'&&TC.Comp.fcPoints&&PD().fcPointsOn){var fi=teamInfo(teams[0]);if(fi&&PD().fcPointsOn(fi.nation))comp.fcp=1;}
var fmt=c.playoff||null,P=fmt?Cmp().playoff(fmt):null;
if(P)comp.ko={fmt:fmt,days:P.days,stages:playoffStages(fmt),si:0,pairs:null,ids:null,results:[],res:{},history:[]};

if(c.groups>1){
var gs=[],per=Math.ceil(order.length/c.groups);
for(var g=0;g<c.groups;g++)gs.push(order.slice(g*per,(g+1)*per));
comp.groups=gs;
var rr=gs.map(function(gt){return roundRobin(gt,false);}),sched=[];
for(var r=0;r<rr[0].length;r++)sched.push([].concat.apply([],rr.map(function(x){return x[r]||[];})));
comp.schedule=sched;
}
}
return comp;
}

function Cmp(){var C=TC.Comp;return C&&typeof C.playoff==='function'?C:null;}

function playoffStages(fmt){
var out=[];
(Cmp()?Cmp().PLAYOFFS[fmt]||[]:[]).forEach(function(x){if(out.indexOf(x.st)<0)out.push(x.st);});
return out;
}
function strengthOf(ref){var i=teamInfo(ref);return i?i.strength:0.5;}
function simWinner(a,b,rng,home){
var d=strengthOf(a)-strengthOf(b)+(home?0.04:0);
var pa=1/(1+Math.exp(-d*4));
var r=rng();
if(r<0.012)return null;
return r<pa?a:b;
}





function recordGame(table,a,b,winner,rrDiff,x){
var A=table[a],B=table[b];
if(!A|| !B)return;
var pp=x&&Array.isArray(x.pp)?x.pp:winner===a?[2,0]:winner===b?[0,2]:[1,1];
A.p++;B.p++;
if(x&&x.nr){A.nr=(A.nr|0)+1;B.nr=(B.nr|0)+1;A.pts++;B.pts++;return;}
A.pts+=pp[0];B.pts+=pp[1];
if(winner===a){A.w++;B.l++;}else if(winner===b){B.w++;A.l++;}else{A.t++;B.t++;}
if(x&&x.q>0&&Array.isArray(x.scores)&&x.scores.length&&typeof A.rf==='number'&&typeof B.rf==='number'){
x.scores.forEach(function(s){
var bat=s.side===a?A:s.side===b?B:null,bowl=bat===A?B:bat===B?A:null;
if(!bat)return;
var rr=Array.isArray(s.nrr)?s.nrr:null;
var balls=rr?num(rr[1],0):num(s.wk,0)>=10?num(s.q,0)||x.q:num(s.balls,0),sr=rr?num(rr[0],0):num(s.runs,0);
bat.rf+=sr;bat.bf+=balls;bowl.ra+=sr;bowl.bb+=balls;
});
A.nrr=netRate(A);B.nrr=netRate(B);
return;
}
var d=num(rrDiff,0);
var pa=A.p-(A.nr|0),pb=B.p-(B.nr|0);
A.nrr=round2((num(A.nrr,0)*(pa-1)+d)/Math.max(1,pa));
B.nrr=round2((num(B.nrr,0)*(pb-1)-d)/Math.max(1,pb));
}

function fcPts(comp,a,b,winner,scores,tied){
return comp.fcp&&TC.Comp&&TC.Comp.fcPoints?TC.Comp.fcPoints(a,b,{winner:winner,tied:tied,scores:scores}):undefined;
}
function netRate(r){
var f=r.bf>0?r.rf*6/r.bf:0,a=r.bb>0?r.ra*6/r.bb:0;
return r.bf>0||r.bb>0?round2(f-a):0;
}


function synthTotals(compId,a,b,margin){
var q=quotaOf(compId),c=PD().COMPETITIONS[compId],F=c?PD().FORMATS[c.format]:null;
if(!(q>0)|| !F)return null;
var ov=q/6,mg=num(margin,0);
return{q:q,scores:[{side:a,runs:Math.round((F.parEcon+mg/2)*ov),wk:5,balls:q},{side:b,runs:Math.round((F.parEcon-mg/2)*ov),wk:5,balls:q}]};
}

function quotaOf(compId){
var c=PD().COMPETITIONS[compId],F=c?PD().FORMATS[c.format]:null;
return F&&F.overs>0?F.overs*6:0;
}
function simGame(comp,a,b,rng,home,key){


var rmk= /^r(\d+)\./.exec(String(key||'')),rfmt=Array.isArray(comp.formats)&&rmk&&comp.formats[+rmk[1]]?comp.formats[+rmk[1]]:(PD().COMPETITIONS[comp.compId]||{}).format;
if(comp.tz&&Cmp()&&Cmp().washout(rng,{host:rainHost(home?a:b),week:compWeek(comp,key),format:rfmt})){
recordGame(comp.table,a,b,null,0,{nr:true});
if(key)logGame(comp,key,a,b,null,null,{nr:1});
comp.nrs=(comp.nrs|0)+1;
return null;
}
var wg=worldGame(comp,a,b,home,!!key);
if(wg){recordGame(comp.table,a,b,wg.winner,wg.winner===null?0:wg.winner===a?Math.abs(wg.rrd)||0.5: -(Math.abs(wg.rrd)||0.5),{q:quotaOf(comp.compId),scores:wg.sc||wg.scores,pp:fcPts(comp,a,b,wg.winner,wg.sc||wg.scores,wg.tied)});if(key)logGame(comp,key,a,b,wg.winner,wg);return wg.winner;}
var w=simWinner(a,b,rng,home),sxg=null;


if(w===null&&rfmt!=='TEST'){sxg=tieOf(comp,a,b,rng,{first:b});w=sxg.w;}
var margin=round2(rng.range(0.15,2.2));
if(sxg)margin=0;
recordGame(comp.table,a,b,w,w===a?margin:w===b? -margin:0,synthTotals(comp.compId,a,b,w===a?margin:w===b? -margin:0)||{pp:fcPts(comp,a,b,w,null,false)});
if(key)logGame(comp,key,a,b,w,null,sxg?{so:sxg.so?1:0,text:sxg.full}:undefined);
return w;
}
function standingsOf(comp,teams){
var list=(teams||comp.teams).map(function(id){var r=comp.table[id];return{ref:id,p:r.p,w:r.w,l:r.l,t:r.t,nr:r.nr|0,pts:r.pts,nrr:r.nrr};});


if(comp.tz&&Cmp()){
list.forEach(function(x){x.seed=comp.teams.indexOf(x.ref);});
Cmp().order(list);
list.forEach(function(x){delete x.seed;});
return list;
}
list.sort(function(x,y){return y.pts-x.pts||y.nrr-x.nrr||(hash(comp.key+x.ref)-hash(comp.key+y.ref));});
return list;
}


function placeOf(comp,n){
if(Array.isArray(comp.groups)&&comp.groups.length===2){
var g=comp.groups.map(function(gt){return standingsOf(comp,gt).map(function(s){return s.ref;});});
return[g[0][0],g[1][0],g[0][1],g[1][1]][n-1]||null;
}
var st=standingsOf(comp);
return st[n-1]?st[n-1].ref:null;
}

function compWeek(comp,key){
var m= /^r(\d+)\./.exec(String(key||'')),r=m? +m[1]:0,C=Cal(),cur=WP&&WP.cur,w=null;
if(!C|| !cur|| !Array.isArray(cur.windows))return 1;
cur.windows.forEach(function(x){if(x&&x.comp===comp.key&&Array.isArray(x.rounds)&&x.rounds.indexOf(r)>=0)w=x;});
return w?C.fixtureWeek(w.id,r-w.rounds[0],calOrder(WP))||1:1;
}

function rainHost(ref){
var i=teamInfo(ref,WP);
return i?(i.host&&i.host.code)||i.nation||(WP?WP.nation:null):WP?WP.nation:null;
}




function tieOf(comp,a,b,rng,o){
var C=TC.Comp,ia=teamInfo(a),ib=teamInfo(b),w;
o=o||{};
if(!C||typeof C.settle!=='function'){w=rng()<0.5?a:b;return{w:w,so:true,by:'so',n:1,text:'won the Super Over',full:'Match tied. '+teamInfo(w).name+' won the Super Over'};}
var s=C.settle(rng,{comp:comp?comp.compId:'',nation:tieNation(ia,ib),ko: !!o.ko,rain: !!o.rain,sa:strengthOf(a),sb:strengthOf(b),first:o.first===b?'b':'a',
wa:o.wa,wb:o.wb,top:o.ko&&topSide(comp,a,b)==='B'?'b':'a'});
w=s.w==='a'?a:s.w==='b'?b:null;
return{w:w,so:s.by==='so',by:s.by,n:s.n,text:C.howText(s),full:C.tieText(s,w?teamInfo(w).name:''),rounds:s.rounds};
}

function tieNation(ia,ib){return(ia&&ia.kind==='dom'&&ia.nation)||(ib&&ib.kind==='dom'&&ib.nation)||null;}

function topSide(comp,a,b){
if(!comp|| !comp.table||comp.type!=='league')return'A';
var st=standingsOf(comp),ia=99,ib=99;
st.forEach(function(r,i){if(r.ref===a)ia=i;else if(r.ref===b)ib=i;});
return ib<ia?'B':'A';
}

function simRound(comp,r,rng,skipPair){
if(comp.played[r])return;
comp.schedule[r].forEach(function(pair,i){if(i!==skipPair)simGame(comp,pair[0],pair[1],rng,true,'r'+r+'.'+i);});
comp.played[r]=true;
}
function leagueDone(comp){for(var r=0;r<comp.schedule.length;r++)if(!comp.played[r])return false;return true;}
function koPairs(comp){
var ko=comp.ko,stage=ko.stages[ko.si];
if(ko.fmt&&Cmp()){
var ids=(ko.days&&ko.days[ko.si])||[],place=function(n){return placeOf(comp,n);};
ko.ids=ids.slice();
return ids.map(function(id){var s=Cmp().sides(ko.fmt,id,place,ko.res);return[s[0],s[1]];});
}
if(ko.si>0){
var w=ko.results[ko.si-1];
var pairs=[];
for(var i=0;i+1<w.length;i+=2)pairs.push([w[i],w[i+1]]);
return pairs;
}
if(comp.type==='cup'){
var g=comp.groups.map(function(grp,gi){return standingsOf(comp,grp).map(function(s){return s.ref;});});
if(stage==='qf')return[[g[0][0],g[1][1]],[g[2][0],g[3][1]],[g[1][0],g[0][1]],[g[3][0],g[2][1]]];
return[[g[0][0],g[1][0]],[g[2][0],g[3][0]]];
}
var st=standingsOf(comp).map(function(s){return s.ref;});
if(stage==='semi')return[[st[0],st[3]],[st[1],st[2]]];
return[[st[0],st[1]]];
}

function koStageOf(comp,i){
var ko=comp.ko,id=ko.fmt&&ko.ids?ko.ids[i]:null,x=id&&Cmp()?Cmp().playoff(ko.fmt).m[id]:null;
return x?x.st:ko.stages[ko.si];
}
function koResolveStage(comp,rng,known){
var ko=comp.ko,pairs=ko.pairs,res=[];
if(ko.fmt&&Cmp()){koResolveDay(comp,rng,known);return;}
for(var i=0;i<pairs.length;i++){
if(known&&known[i]){res.push(known[i]);continue;}
var wk=worldGame(comp,pairs[i][0],pairs[i][1],false,true,undefined,true);
var w=wk?wk.winner:simWinner(pairs[i][0],pairs[i][1],rng,false),so= !w,sx=null;

if(!w){sx=tieOf(comp,pairs[i][0],pairs[i][1],rng,{ko:true,first:pairs[i][1]});w=sx.w||pairs[i][0];if(sx.so)koNews(comp,pairs[i][0],pairs[i][1],w,sx);}
logGame(comp,ko.stages[ko.si]+'.'+i,pairs[i][0],pairs[i][1],w,wk,so?{so:sx.so?1:0,text:sx.full}:null);
res.push(w);
}
ko.results[ko.si]=res;
ko.history.push({stage:ko.stages[ko.si],pairs:pairs,winners:res});
ko.si++;
ko.pairs=null;
if(ko.si>=ko.stages.length){comp.champion=res[0];comp.done=true;}
}



function koResolveDay(comp,rng,known){
var ko=comp.ko,pairs=ko.pairs||[],ids=ko.ids||[],res=[],st=[],c=PD().COMPETITIONS[comp.compId]||{};
var rule=Cmp().rule(comp.compId)||{};
for(var i=0;i<pairs.length;i++){
var a=pairs[i][0],b=pairs[i][1],k=known&&known[i],w=null,so=null,dr=false,wk=null,stw=koStageOf(comp,i),fl=null,tx=null;
if(k){w=typeof k==='string'?k:k.w;so=typeof k==='object'&&k.so?{n:k.so|0||1}:null;dr= !!(k&&k.dr);fl=k&&k.fi?{w:w,r:k.fi}:null;}
else{
wk=worldGame(comp,a,b,rule.draw==='top'?true:false,true,comp.compId==='fc'&&ko.fmt?FC_FINAL_DAYS:undefined,true);
w=wk?wk.winner:null;

var lvl= !!wk&&c.format==='TEST'&& !wk.winner&& !!wk.tied,drawn=wk? !!wk.drawn||lvl:c.format==='TEST'&&rng()<TEST_DRAW;
if(!wk&& !drawn)w=simWinner(a,b,rng,false);


if(!w&&drawn){
fl=comp.compId==='fc'?(wk?firstLead(wk.sc):{w:simWinner(a,b,rng,false),r:null}):null;
w=fl&&fl.w?fl.w:a;dr=true;
}
else if(!w){tx=tieOf(comp,a,b,rng,{ko:true,first:b});w=tx.w||a;so=tx.so?tx:null;}
}
ko.res[ids[i]||('m'+i)]={w:w,l:w===a?b:a,so:so?so.n||1:0,dr:dr?1:0,fi:fl&&fl.r?fl.r:undefined};

if(!k)logGame(comp,stw+'.'+i,a,b,w,wk,tx?{so:so?1:0,text:tx.full}:so||dr?{so:so?1:0,dr:dr?1:0,text:so?teamInfo(w).name+' '+so.text:dr?(comp.compId==='fc'&&fl?fcDrawText(WP,w,fl,lvl):'Match drawn: '+teamInfo(w).name+' take it, top of the table'):null}:null);
if(so&& !(known&&known[i]))koNews(comp,a,b,w,so);
res.push(w);st.push(stw);
}
ko.results[ko.si]=res;
ko.history.push({stage:st[0]||ko.stages[0],st:st,ids:ids.slice(),pairs:pairs,winners:res});
ko.si++;
ko.pairs=null;ko.ids=null;
if(ko.si>=ko.days.length){var f=ko.res.f||{};comp.champion=f.w||res[0];comp.runnerUp=f.l||null;comp.done=true;}
}

function koNews(comp,a,b,w,so){
var p=WP;
if(!p|| !p.cur)return;
var l=w===a?b:a,wi=teamInfo(w,p),li=teamInfo(l,p);
if(!wi|| !li)return;
try{addNews(p,'world',wi.name+' beat '+li.name+' in a Super Over'+(so.n>1?' (it took '+so.n+' of them)':'')+' in the '+compName(p,comp.key)+'.','result');}catch(e){}
}








function Tr(){var T=TC.Tourney;return T&&typeof T.create==='function'?T:null;}
function evWeeks(win,id){

if(id==='wcq')return[39,40];
if((id==='u19wc'||id==='u19q')&&Y())return Y().WEEKS[id==='u19wc'?'u19w':'u19q'].slice();
var W0=TC.World&&TC.World.WEEKS;return W0&&W0[win]?W0[win]:win==='tcf'?[41,41]:[42,47];
}
function rankedCodes(p,format){
if(worldOn(p)){
try{var r=TC.World.teamRankings(format);if(r&&r.length)return r.map(function(x){return x.code;});}catch(e){}
}
return PD().NATIONS.slice().sort(function(a,b){return b.strength-a.strength||(a.code<b.code? -1:1);}).map(function(n){return n.code;});
}
function makeEvent(p,d,season,key){


var Q=p.wcq&&p.wcq.s===season&&Array.isArray(p.wcq.qualified)&&p.wcq.qualified.length?p.wcq:null;


var R=Tr(),fl=null;
if(R&&d.fill&&typeof R.fillFor==='function'&&worldOn(p)){try{fl=R.fillFor(d,TC.World.events().history,season);}catch(eF){fl=null;}}
var q=R?R.qualify(d,rankedCodes(p,d.format),season,d.id==='odiwc'?Q:fl):null;
if(!q)return null;

var T=R.create(d.alt?d:d.id,{season:season,teams:q.teams,host:q.host,seed:hash(p.id+':ev:'+d.id+':'+season),weeks:evWeeks(d.window,d.id)});
var out=T?{key:key||(d.window==='tcf'?'tcf':d.id==='wcq'?'wq':'wc'),type:'event',compId:d.id,t:T,champion:null,done:false}:null;
if(out&&q.direct){out.direct=q.direct.slice();out.forHost=q.forHost||null;}
return out;
}

function makeTcFinal(p,comp){
var R=Tr(),tc=null;
if(!R|| !worldOn(p))return null;
try{tc=TC.World.testChampionship();}catch(e){tc=null;}
var fin=tc&&tc.finalists&&tc.finalists.length>=2?tc.finalists:null;
if(!fin)return null;

try{if(typeof TC.World.tcDrawn==='function')TC.World.tcDrawn(['nat:'+fin[0],'nat:'+fin[1]]);}catch(e){}
return R.create('tcfinal',{season:p.season,teams:['nat:'+fin[0],'nat:'+fin[1]],host:null,
seed:hash(p.id+':ev:tcfinal:'+p.season),weeks:evWeeks('tcf')});
}
function isEventComp(p,compId){
var hit=false,cs=p.cur&&p.cur.comps;
for(var k in cs)if(cs[k]&&cs[k].type==='event'&&cs[k].compId===compId)hit=true;
return hit;
}
function titleCase(s){
return String(s||'').toLowerCase().replace(/(^|[\s·-])([a-z])/g,function(m,a,b){return a+b.toUpperCase();})
.replace(/^The League/,'League').replace(/Semi-Final/,'Semi-final');
}
function eventFixture(p,w,comp,f){
var R=Tr(),T=comp.t,st=T.stages[f.s]||{},ko=st.kind==='ko'?st.id:null,base=evWeeks(w.id,comp.compId)[0];
return{key:p.season+':'+comp.key+':'+f.k,window:w.id,comp:comp.key,compId:comp.compId,level:comp.u19?'u19':'international',
format:T.format,team:w.team,opp:f.a===w.team?f.b:f.a,home: !!T.host&&T.host===p.nation,round:f.r,
group:f.g||null,ko:ko,stage:titleCase(R.label(T,f)),ev:comp.compId,tk:f.k,week:f.w,off:Math.max(0,f.w-base),dy:evDay(T,f)};
}





function evDay(T,f){
var days=[];
T.fx.forEach(function(x){if(x.w===f.w&&days.indexOf(x.day)<0)days.push(x.day);});
days.sort(function(a,b){return a-b;});
var i=Math.max(0,days.indexOf(f.day)),n=days.length;
return n<=4?Math.min(6,i*2):Math.min(6,Math.round(i*6/(n-1)));
}

function eventAdvance(p,w,comp){return drain(eventAdvanceG(p,w,comp));}
function*eventAdvanceG(p,w,comp){
var R=Tr(),T=comp.t;
if(!R|| !T||T.done)return false;
for(var guard=0;guard<160;guard++){
var list=R.ready(T);
if(!list.length)return false;
var f=list[0];
if(w.involved&& !w.left&&(f.a===w.team||f.b===w.team)){p.cur.queue.push(eventFixture(p,w,comp,f));return true;}
yield*worldAtG(p,w.id,Math.max(0,f.w-evWeeks(w.id,comp.compId)[0]));
eventSim(p,w,comp,f);
yield 0;
}
return false;
}

function eventSim(p,w,comp,f){
var R=Tr(),T=comp.t,wg=null;
if(comp.u19&&Y()){Y().simFixture(p,w,comp,f);return;}

if(p.cur&&p.cur.tz&&f.g&&Cmp()&&Cmp().washout(windowRng(p,w,'rain:'+f.k),{host:T.host,week:f.w,format:T.format})){
R.record(T,f.k,{winner:null,nr:true,scores:[],lines:[],text:'No result: rain'});
return;
}
if(worldOn()&& !comp.u19){
try{
var hh=T.host?'nat:'+T.host:null;
wg=TC.World.playFixture({a:f.a,b:f.b,format:T.format,level:'international',comp:comp.compId,days:5,detail:true,
home:hh&&f.a===hh?true:hh&&f.b===hh?'B':null,
noTC:comp.compId==='tcfinal',key:p.season+':'+comp.key+':'+f.k});
}catch(e){wg=null;}
}
if(wg){R.record(T,f.k,{winner:wg.winner,tied:wg.tied,drawn:wg.drawn,scores:wg.scores||[],lines:wg.lines||[],text:wg.text});return;}
var rng=windowRng(p,w,'ev:'+f.k),test=T.format==='TEST',drawn=test&&rng()<TEST_DRAW;
var win=drawn?null:simWinner(f.a,f.b,rng,false),par=T.format==='ODI'?265:test?330:158,Q=T.format==='ODI'?300:120;
var first=Math.round(par*rng.range(0.82,1.18)),second=win===f.b?first+1+Math.floor(rng()*6):win===f.a?Math.max(40,first-1-Math.floor(rng()*45)):first;
var sc=test?[]:[{side:f.a,runs:first,wk:Math.floor(rng.range(4,10)),balls:Q},{side:f.b,runs:second,wk:win===f.b?Math.floor(rng.range(2,8)):10,balls:win===f.b?Math.round(Q*rng.range(0.8,0.98)):Q}];
R.record(T,f.k,{winner:win,drawn:drawn,scores:sc,lines:[],text:win?teamInfo(win).name+' won':drawn?'Match drawn':'Match tied'});
}

function fmTourney(fm,fx){
var scores=[],lines=[],ct={},names={},codeA=String(fx.team).split(':')[1],codeB=String(fx.opp).split(':')[1];
var codeOf=function(side){return side==='A'?codeA:codeB;};
inningsList(fm).forEach(function(inn,i){
var bs=inn.battingSide||(i===0?(fm.battingFirst||'A'):(fm.battingFirst==='B'?'A':'B')),ws=bs==='A'?'B':'A';
scores.push({side:bs==='A'?fx.team:fx.opp,runs:inn.runs|0,wk:inn.wickets|0,balls:inn.balls|0});
(inn.batters||[]).forEach(function(b,j){
var id=rowId(b);
if(id===null)return;
var came=typeof inn.nextBatIdx==='number'?j<inn.nextBatIdx:false,batted=b.dnb===true?false:(b.batted===true||came||b.balls>0|| !!b.out);
if(!batted)return;
names[id]=b.name||(b.player&&b.player.name)||'';

lines.push([id,names[id],codeOf(bs),b.runs|0,b.balls|0,b.out?1:0,b.fours|0,b.sixes|0,0,0,0,0,1,(b.runs|0)>=100?ballsTo100(fm,i,id):0]);
var o=b.out;
if(o&&(o.how==='caught'||o.how==='caught_behind')&&o.fielderId!==undefined&&o.fielderId!==null)ct[o.fielderId]=(ct[o.fielderId]||0)+1;
});
(inn.bowlers||[]).forEach(function(wr){
var id=rowId(wr);
if(id===null|| !((wr.balls|0)>0||(wr.runs|0)>0))return;
names[id]=wr.name||(wr.player&&wr.player.name)||'';
lines.push([id,names[id],codeOf(ws),0,0,0,0,0,wr.wickets|0,wr.balls|0,wr.runs|0,0,0]);
});
});
['A','B'].forEach(function(s){
((fm.teams&&fm.teams[s]&&fm.teams[s].players)||[]).forEach(function(pl){
if(ct[pl.id])lines.push([pl.id,pl.name||names[pl.id]||'',codeOf(s),0,0,0,0,0,0,0,0,ct[pl.id],0]);
});
});
rainNrr(fm,scores);
return{scores:scores,lines:lines};
}



function rainNrr(fm,scores){
var R=fm&&fm.rain,i2=fm&&fm.innings?fm.innings[1]:null;
if(!R|| !R.done||R.kind!=='cut'|| !(R.lost>0)||scores.length<2)return;
var o1=(R.o1||R.full)*6,o2=(R.o2||R.full)*6;
scores[0].q=o1;scores[1].q=o2;
if(i2&&typeof i2.target==='number')scores[0].nrr=[i2.target-1,o2];
}

function ballsTo100(fm,ii,id){
var r=0,b=0,at=0;
(fm&&Array.isArray(fm.log)?fm.log:[]).forEach(function(e){
if(at|| !e||(e.i===undefined||e.i===null?0:e.i)!==ii||e.s!==id||e.t==='wide')return;
b++;
if(e.t!=='bye'&&e.t!=='legbye')r+=num(e.r,0);
if(r>=100)at=b;
});
return at;
}

function eventClose(p,w,comp){
var T=comp.t;
if(!T|| !T.done||comp.done)return;
comp.done=true;
comp.champion=T.champion;
if(comp.u19){if(Y())Y().eventClose(p,w,comp);return;}
var name=T.name,A=T.awards||{};
if(comp.compId==='wcq')wcqDone(p,w,comp);
else if(w.involved&&T.champion===w.team)champion(p,comp,w.team);

var mine='nat:'+p.nation,lastKo=null;
if(!w.involved&&p.intl.status!=='none'&&T.teams.indexOf(mine)>=0&&comp.compId!=='wcq')T.fx.forEach(function(f){if(f.res&&(f.a===mine||f.b===mine)&&(T.stages[f.s]||{}).kind==='ko')lastKo=f;});
if(lastKo){
var kst=T.stages[lastKo.s].id==='final'?'final':'semi-final',oi=teamInfo(lastKo.a===mine?lastKo.b:lastKo.a,p),oth=oi?oi.name:'the other lot';
var onlyFinal=T.stages.length===1;
addNews(p,'world',nationOf(p).name+(T.champion===mine?' win the '+name+', beating '+oth+(onlyFinal?'':' in the final')+ownW(', without {own.him}.',p)
:onlyFinal?' lose the '+name+' to '+oth+'.':' reach the '+kst+' of the '+name+' and lose to '+oth+'.')+ownW(' {own.He} watched from the sofa.',p),'event');
}
[['pot','Player of the Tournament'],['topBat','Leading run-scorer'],['topBowl','Leading wicket-taker']].forEach(function(x){
var a=A[x[0]];
if(!a||a.id!==p.id)return;
var id='ev:'+comp.compId+':'+x[0]+':'+p.season;
if(p.awards.some(function(y){return y.id===id;}))return;
p.awards.push({id:id,season:p.season,kind:'event',name:x[1]+' · '+name,text:a.line,comp:comp.compId,
shape:x[0]==='pot'?'star':'plaque',tier:x[0]==='pot'?'gold':'silver'});
addNews(p,'award',pressLine(p,'event_award',{award:x[1].toLowerCase(),comp:name},x[0]),'event');
timelineAdd(p,'award',x[1]+' at the '+name+' ('+a.line+')');
});
if(worldOn(p)){try{TC.World.eventDone(T);}catch(e){}}
else addNews(p,'world',teamInfo(T.champion,p).name+' win the '+name+', beating '+teamInfo(T.runnerUp,p).name+' in the final.','event');
}


function wcName(){var R=Tr(),d=R?R.def('odiwc'):null;return d?d.name:'World Cup';}

function wcqDone(p,w,comp){
var T=comp.t,fin=[T.champion,T.runnerUp].filter(Boolean).map(function(r){return String(r).split(':')[1];});
if(p.wcq&&p.wcq.s===p.season+1)p.wcq.qualified=fin.slice();
var vars={comp:T.name,wc:wcName(),nation:nationOf(p).name};
if(T.teams.indexOf('nat:'+p.nation)<0){
if(fin.length===2)addNews(p,'world',teamInfo('nat:'+fin[0],p).name+' and '+teamInfo('nat:'+fin[1],p).name+' come through the '+T.name+' to the '+wcName()+'.','event');
return;
}
if(fin.indexOf(p.nation)>=0){if(!comp.qn)wcqQualified(p,comp,!w.involved);return;}
addNews(p,w.involved?'press':'world',pressLine(p,'wcq_out',vars),'event');
if(w.involved)timelineAdd(p,'dropped',nationOf(p).name+' missed the '+wcName()+': out of the '+T.name);
}

function wcqQualified(p,comp,away){
comp.qn=true;
var vars={comp:comp.t?comp.t.name:'World Cup Qualifier',wc:wcName(),nation:nationOf(p).name};
addNews(p,away?'world':'milestone',pressLine(p,away?'wcq_qualified_away':'wcq_qualified',vars),'event');
if(!away)timelineAdd(p,'award','Qualified for the '+wcName()+' with '+nationOf(p).name);
if(TC.ProFeed&&typeof TC.ProFeed.onEvent==='function'){
try{TC.ProFeed.onEvent(p,{kind:'qualified',comp:wcName(),team:nationOf(p).name,teamRef:'nat:'+p.nation,away: !!away});}catch(e){}
}
}





function nextWorldCup(p){
var R=Tr();
if(!R|| !p|| !p.cur)return null;
careerTables(p);


var odi=nextWc(p,'odiwc'),t20=nextWc(p,'t20wc');
if(odi&& /^(qualifier|qualified|out)$/.test(odi.status)&&odi.season===p.season+1)return odi;
if(t20&&t20.here)return t20;
return odi||t20;
}

function fedBy(R,id){var D=R.DEFS||{};for(var k in D)if(D[k].qual&&D[k].qual.of===id)return true;return false;}
function nextWc(p,id){
var R=Tr(),mine=p.nation,natUp=nationOf(p).name.toUpperCase();
for(var s=p.season;s<=p.season+4;s++){
var d=R.forSeason(s).filter(function(x){return x.id===id;})[0];
if(!d)continue;
var here=s===p.season,st=null,rank=0,tail=null,longTail=null;
if(here){
var comp=p.cur.comps.wc;
if(!comp||comp.compId!==d.id||comp.done||(comp.t&&comp.t.done)||p.cur.ended)continue;
st=comp.t?(comp.t.teams.indexOf('nat:'+mine)>=0?'field':'dnq'):'field';
}else if(d.id==='t20wc'&&d.teams>=PD().NATION_CODES.length)st='field';
else if(d.id==='t20wc'&& !fedBy(R,d.id)){


var rk20=rankedCodes(p,d.format),fill=d.fill?d.fill.places:0;
rank=rk20.indexOf(mine)+1;


st=rank>0&&rank<=d.teams-fill?'course':fill?'t20q':'ranked';
}else{
var Q=p.wcq&&p.wcq.s===s?p.wcq:null,qc=p.cur.comps.wq;
if(Q&&Q.direct.indexOf(mine)>=0)st='field';
else if(Q&&Array.isArray(Q.qualified))st=Q.qualified.indexOf(mine)>=0?'qualified':Q.field.indexOf(mine)>=0?'out':'dnq';
else if(Q&&Q.field.indexOf(mine)>=0)st=qc&&qc.t&& !R.alive(qc.t,'nat:'+mine)?'out':qc&&qc.qn?'qualified':'qualifier';
else{
var ranked=rankedCodes(p,d.format),dq=R.directFor(d.id,ranked,s);
rank=ranked.indexOf(mine)+1;
st=dq&&dq.direct.indexOf(mine)>=0?'course':'qualify';
}
}
var name=d.id==='t20wc'?'T20 WORLD CUP':'WORLD CUP';

if(st==='field')tail='QUALIFIED';
else if(st==='course'){tail='ON TRACK';longTail='ON TRACK: IN ON THE RANKING ('+ordinal(rank).toUpperCase()+')';}
else if(st==='qualify'){tail=s-1===p.season+1?'QUALIFIER NEXT SEASON':'MUST QUALIFY';longTail=s-1===p.season+1?'QUALIFIER NEXT SEASON':natUp+' MUST QUALIFY';}
else if(st==='qualifier'){tail='QUALIFIER THIS SEASON';longTail=natUp+' MUST QUALIFY: THE QUALIFIER IS THIS SEASON';}
else if(st==='qualified')tail='QUALIFIED';
else if(st==='out'){tail='MISSED OUT';longTail='MISSED OUT IN THE QUALIFIER';}
else if(st==='ranked')tail='OUTSIDE THE TOP SIXTEEN';
else if(st==='t20q'){st='qualify';tail='MUST QUALIFY';longTail=natUp+' MUST QUALIFY';}
else tail='DID NOT QUALIFY';
var tone=st==='field'||st==='qualified'||st==='course'?'ok':st==='qualify'||st==='qualifier'||st==='ranked'?'warn':'bad';
return{id:d.id,name:d.name,season:s,here:here,status:st,rank:rank||null,tail:tail,tone:tone,title:name,
short:(d.id==='t20wc'?'T20 WC':'WORLD CUP')+' · S'+s,
text:(here?name+': THIS SEASON':'NEXT '+name+': SEASON '+s)+' · '+(longTail||tail)};
}
return null;
}


function events(p){
careerTables(p);
var R=Tr(),out=[];
if(!p|| !p.cur|| !R)return out;
var mine='nat:'+p.nation;
p.cur.windows.forEach(function(w,i){
var comp=p.cur.comps[w.comp];
if(!comp||comp.type!=='event')return;

if(comp.u19&& !w.involved&& !(Y()&&Y().eligible(p)))return;
var T=comp.t,d=R.def(comp.compId),me=comp.u19?'u19:'+p.nation:mine,qual=comp.compId==='wcq'||comp.compId==='u19q';
out.push({key:comp.key,window:w.id,id:comp.compId,name:d.name,short:d.short,format:d.format,season:p.season,
status:w.status==='done'?'done':i===p.cur.wi&&w.status==='active'?'live':'upcoming',
involved: !!w.involved,qualified:T?(qual&&T.teams.indexOf(me)<0?null:T.teams.indexOf(me)>=0):null,note:windowStatusText(p,w),
direct:qual&& !!T&&T.teams.indexOf(me)<0,
youth: !!comp.u19,mine:me,

trophy:R.trophy(comp.compId)||(qual?{name:'No trophy',shape:'ticket',metal:'silver',line:'The prize is a place at the '+(comp.u19?'Under-19 World Cup':wcName())+'.'}:null),
view:T?R.view(T,me):null});
});
return out;
}
function event(p,key){
var list=events(p);
for(var i=0;i<list.length;i++)if(list[i].key===key||list[i].id===key)return list[i];
return null;
}


function eventHistory(p){
careerTables(p);
var hist=[],R=Tr(),next=[];
if(p&&worldOn(p)){try{hist=TC.World.events().history;}catch(e){hist=[];}}
if(R&&p)for(var s=p.season+1;s<=p.season+3;s++)R.forSeason(s).forEach(function(d){next.push({id:d.id,name:d.name,season:s,format:d.format,trophy:d.trophy});});
return{history:hist,next:next};
}






function seasonAhead(p){
if(!p|| !p.stats|| !p.contracts)return null;
careerTables(p);
var s=num(p.season,1)+1,R=Tr(),opps=seriesOpponents(p,s),mine=p.nation;
var out={season:s,age:num(p.age,0)+1,events:[],series:[],contracts:[],ending:[],offers:Array.isArray(p.offers)?p.offers.length:0};


var Q=p.wcq&&p.wcq.s===s&&Array.isArray(p.wcq.qualified)&&p.wcq.qualified.length?p.wcq:null;

var ccNext= !!(R&&Cmp()&& !womenOf(p)&&R.forSeason(s).some(function(d){return!!d.region;}));
var pn=pathNext(p),offN=function(f){return fmtRetired(p,f)||pathOffId(pn,f);};
if(R)R.forSeason(s).forEach(function(d){
if(d.region&&(!ccNext||(R.cupOf&&R.cupOf(mine)!==d.id)))return;
var q=d.id==='tcfinal'?null:R.qualify(d,rankedCodes(p,d.format),s,d.id==='odiwc'?Q:null);
out.events.push({id:d.id,name:d.name,format:d.format,host:q?q.host:null,teams:d.teams,in:q?q.teams.indexOf('nat:'+mine)>=0:null,
ret:offN(d.format==='TEST'?'TEST':d.format==='ODI'?'ODI':'T20I')});
});
var list=[natTests(p,mine,s)?['test','TEST',opps[3],s%2===1]:['odi','ODI',opps[3],s%2===1],['odi','ODI',opps[1],false]];
if(!ccNext)list.push(['t20i','T20',opps[0],true]);
if(!(R&&R.mainFor(s))&& !isWorldCupSeason(s))list.push(['t20i','T20',opps[2],true]);

var conv=[];

var inQ=out.events.some(function(e){return e.id==='wcq'&&e.in;});
if(inQ)list=list.filter(function(x){return x[0]!=='odi';});
list.forEach(function(x){
var f=fmtCompFormat(x[0]),off=offN(f),pl=off&&(fmtRetired(p,f)||(p.intl&&p.intl.status==='squad'))?convPlan(p,f,x[0]==='test'?(womenOf(p)?1:3):3,offN):null;
if(!off)conv.push(x);
else if(pl)pl.forEach(function(y){conv.push([y[0],y[0]==='test'?'TEST':y[0]==='odi'?'ODI':'T20',x[2],x[3],f]);});
});
conv.forEach(function(x){var n=PD().nation(x[2]);if(n)out.series.push({compId:x[0],format:x[1],opp:x[2],oppName:n.name,home:x[3],conv:x[4]||null});});
['central','franchise','domestic','club'].forEach(function(slot){
var c=p.contracts[slot],info=c&&c.team?teamInfo(c.team,p):null,name=c?c.teamName||(info?info.name:''):'';
if(!c|| !c.team)return;
if(activeContract(p,slot,s))out.contracts.push({slot:slot,team:c.team,name:name,until:c.until===undefined?null:c.until});
else if(activeContract(p,slot))out.ending.push({slot:slot,team:c.team,name:name});
});
return out;
}


function seriesOpponents(p,season){
var others=PD().NATION_CODES.filter(function(c){return c!==p.nation;});
var rng=rngFor(p.id+':series:'+season),out=[];
while(out.length<3){var c=rng.pick(others);if(out.indexOf(c)<0)out.push(c);}



var mineT=natTests(p,p.nation,season),fit=others.filter(function(x){return out.indexOf(x)<0&&natTests(p,x,season)===mineT;});
if(!fit.length)fit=others.filter(function(x){return out.indexOf(x)<0;});
var c4=null;
for(var t=0;t<60&& !c4;t++){var y=rng.pick(others);if(fit.indexOf(y)>=0)c4=y;}
out.push(c4||fit[0]);
return out;
}


function natTests(p,code,season){
if(worldOn(p)&&typeof TC.World.hasTests==='function'){try{return!!TC.World.hasTests(code,season);}catch(e){}}
var n=PD().nation(code);
return!!(n&&n.testNation);
}

function testWindow(p,w){var c=w&&p.cur&&p.cur.comps?p.cur.comps[w.comp]:null;return!!(w&&w.id==='test'&&c&&c.compId==='test');}
function wcGroups(season){
var ns=PD().NATIONS.slice().sort(function(a,b){return b.strength-a.strength;});
var rng=rngFor('wc:'+season),pots=[];
for(var i=0;i<4;i++){
var pot=ns.slice(i*4,i*4+4).map(function(n){return'nat:'+n.code;});
for(var j=pot.length-1;j>0;j--){var k=Math.floor(rng()*(j+1));var x=pot[j];pot[j]=pot[k];pot[k]=x;}
pots.push(pot);
}
return[0,1,2,3].map(function(g){return[pots[0][g],pots[1][g],pots[2][g],pots[3][g]];});
}
function isWorldCupSeason(season){return season%2===0;}
function startSeason(p){drain(startSeasonG(p));}
function*startSeasonG(p){

careerTables(p);
var s=p.season,seed=p.id+':'+s;
var clubs=PD().CLUBS.map(function(c){return'club:'+c.id;});
var provs=nationOf(p).provinces.map(function(x){return'dom:'+x.id;});

var frs=PLg()?PLg().tplTeams(p,s):PD().FRANCHISES.map(function(f){return'tpl:'+f.id;});
var opps=seriesOpponents(p,s);



var tz= !!Cmp();
var comps={
spl:makeLeague('spl','spl',clubs,false,seed,tz),
nt20:makeLeague('nt20','nt20',provs,true,seed,tz),
tpl:makeLeague('tpl','tpl',frs,false,seed,tz),
s1:{key:'s1',type:'series',compId:'t20i',opp:opps[0],home:true,games:3,results:[],mode:null,done:false},
s2:{key:'s2',type:'series',compId:'odi',opp:opps[1],home:false,games:3,results:[],mode:null,done:false},


fc:fcOn(p)?makeLeague('fc','fc',provs,false,seed,tz):null,


s4:natTests(p,p.nation,s)?{key:'s4',type:'series',compId:'test',opp:opps[3],home:s%2===1,games:womenOf(p)?1:3,results:[],mode:null,done:false}
:{key:'s4',type:'series',compId:'odi',opp:opps[3],home:s%2===1,games:3,results:[],mode:null,done:false,assoc:true}
};


comps.tpl.schedule=comps.tpl.schedule.slice(0,num(PD().COMPETITIONS.tpl.rounds,7));
if(typeof p.tplTen!=='number'&&frs.some(function(r){var f=PD().franchise(String(r).split(':')[1]);return!!(f&&f.ten);}))p.tplTen=s;
if(comps.fc)comps.fc.schedule=comps.fc.schedule.slice(0,3);
else{
delete comps.fc;




comps.wdc=makeLeague('wdc','dcup',provs,true,seed,tz);
comps.wdc.schedule=comps.wdc.schedule.slice(0,8);
}



comps.ccup=makeLeague('ccup','ccup',clubs,false,seed,tz);
comps.ccup.schedule=comps.ccup.schedule.slice(0,5);


if(tz)comps.odc=makeLeague('odc','odc',provs,false,seed,tz);



var school=schoolNow(p);
if(school){
comps.sch=schoolLeague(p,seed);
delete comps.spl;
}

var R=Tr(),evDef=R?R.mainFor(s):null,ev=evDef?makeEvent(p,evDef,s):null;
if(ev)comps.wc=ev;
if(R&& !womenOf(p)&&R.forSeason(s).some(function(d){return d.id==='tcfinal';}))comps.tcf={key:'tcf',type:'event',compId:'tcfinal',t:null,champion:null,done:false};
var wc= !ev&&isWorldCupSeason(s);
if(ev){}else if(wc){
var groups=wcGroups(s),all=[];
groups.forEach(function(g){all=all.concat(g);});
comps.wc={key:'wc',type:'cup',compId:'t20wc',groups:groups,teams:all,table:newTable(all),
schedule:groups.map(function(g){return roundRobin(g,false);}),played:[],
ko:{stages:['qf','semi','final'],si:0,pairs:null,results:[],history:[]},champion:null,done:false};
}else{
comps.s3={key:'s3',type:'series',compId:'t20i',opp:opps[2],home:true,games:3,results:[],mode:null,done:false};
}





var qDef=R?R.forSeason(s).filter(function(d){return d.id==='wcq';})[0]:null,wq=qDef?makeEvent(p,qDef,s):null,inQ=false;
if(wq){
comps.wq=wq;
inQ=wq.t.teams.indexOf('nat:'+p.nation)>=0;
p.wcq={s:s+1,host:wq.forHost||null,direct:(wq.direct||[]).slice(),field:wq.t.teams.map(function(r){return String(r).split(':')[1];}),qualified:null};
if(inQ)delete comps.s2;
else if(p.wcq.field.indexOf(comps.s2.opp)>=0){
var free=PD().NATION_CODES.filter(function(c){return c!==p.nation&&p.wcq.field.indexOf(c)<0&&opps.indexOf(c)<0;});
if(!free.length)free=PD().NATION_CODES.filter(function(c){return c!==p.nation&&p.wcq.field.indexOf(c)<0;});
if(free.length)comps.s2.opp=free[hash(seed+':wqopp')%free.length];
}
}



var ccDefs=R&&tz?R.forSeason(s).filter(function(d){return!!d.region;}):[],ccMine=null,ccOther=null;
if(ccDefs.length&& !womenOf(p)){
var myCup=R.cupOf?R.cupOf(p.nation):null;
ccDefs.forEach(function(d){var e=makeEvent(p,d,s,d.id===myCup?'cc':'cc2');if(e){comps[e.key]=e;if(e.key==='cc')ccMine=e;else ccOther=e;}});
if(ccMine)delete comps.s1;
}




p.cur={
season:s,wi:0,queue:[],played:[],comps:comps,compStats:{},ended:false,review:null,order:2,tz:tz?1:undefined,
windows:[
school?{id:'school',comp:'sch',rounds:[0,1,2,3,4,5,6],ko:true,status:'pending',involved:null,left:false,games:0}
:{id:'club',comp:'spl',rounds:[0,1,2,3,4,5,6],ko:true,status:'pending',involved:null,left:false,games:0},
school?null:{id:'ccup',comp:'ccup',rounds:[0,1,2,3,4],ko:true,status:'pending',involved:null,left:false,games:0},
{id:'dom1',comp:'nt20',rounds:[0,1,2,3,4],ko:false,status:'pending',involved:null,left:false,games:0},

comps.fc?{id:'fc',comp:'fc',rounds:[0,1,2],ko:false,table:true,status:'pending',involved:null,left:false,games:0}
:comps.wdc?{id:'fc',comp:'wdc',rounds:[0,1,2,3,4,5,6,7],ko:true,status:'pending',involved:null,left:false,games:0}:null,
{id:'intl1',comp:ccMine?'cc':'s1',status:'pending',involved:null,mode:null,games:0},
ccOther?{id:'intl1',comp:'cc2',q:true,status:'pending',involved:null,mode:null,games:0}:null,
{id:'test',comp:'s4',status:'pending',involved:null,mode:null,games:0},

comps.odc?{id:'odc',comp:'odc',rounds:[0,1,2],ko:true,status:'pending',involved:null,left:false,games:0}:null,
{id:'dom2',comp:'nt20',rounds:[5,6,7,8,9],ko:true,status:'pending',involved:null,left:false,games:0},
{id:'tpl',comp:'tpl',rounds:[0,1,2,3,4,5,6],ko:true,status:'pending',involved:null,left:false,games:0},
{id:'intl2',comp:inQ?'wq':'s2',status:'pending',involved:null,mode:null,games:0},
wq&& !inQ?{id:'intl2',comp:'wq',q:true,status:'pending',involved:null,mode:null,games:0}:null,


tz&&comps.fc&&comps.fc.ko?{id:'fcf',comp:'fc',rounds:[],ko:true,table:true,status:'pending',involved:null,left:false,games:0}:null,
comps.tcf?{id:'tcf',comp:'tcf',status:'pending',involved:null,mode:null,games:0}:null,
wc||ev?{id:'wc',comp:'wc',status:'pending',involved:null,mode:null,games:0}
:{id:'intl3',comp:'s3',status:'pending',involved:null,mode:null,games:0}
].filter(Boolean)
};
if(PW()){try{PW().addA(p);}catch(eA){}}
if(PLg())PLg().windows(p);
fmtApply(p,true);


if(Y()){try{Y().season(p);}catch(eY){}}
yield*worldSeasonG(p);
if(Y()){try{Y().afterWorld(p);}catch(eY2){}}
yield*settleG(p);
}




function schoolLeague(p,seed){
var mine=p.contracts.club.team,info=teamInfo(mine,p),big=PD().schools(p.nation).map(function(x){return'sch:'+x.id;});
var opp=big.filter(function(r){return r!==mine;}).slice(0,7);
var formats=(PD().COMPETITIONS.sch.formats||[]).slice(),bigR=formats.indexOf('TEST');
var probe=makeLeague('sch','sch',['x0','x1','x2','x3','x4','x5','x6','x7'],false,seed),at= -1;
if(bigR>=0&&probe.schedule[bigR])probe.schedule[bigR].forEach(function(pr){if(pr[0]==='x0')at= +pr[1].slice(1);else if(pr[1]==='x0')at= +pr[0].slice(1);});
var rv=info&&info.rival&&opp.indexOf(info.rival)>=0?info.rival:null;
var rest=opp.filter(function(r){return r!==rv;}),teams=[mine];
for(var i=1;i<8;i++)teams.push(rv&&i===at?rv:rest.shift());
var comp=makeLeague('sch','sch',teams,false,seed,!!Cmp());
comp.formats=formats;
if(rv)comp.rival=rv;
return comp;
}
function windowRng(p,w,salt){return rngFor(p.id+':'+p.season+':'+w.id+':'+(salt||''));}
function yourTeamFor(p,comp,w){
if(comp.compId==='spl'||comp.compId==='sch'||comp.compId==='ccup')return p.contracts.club.team;
if(comp.compId==='nt20'||comp.compId==='fc'||comp.compId==='dcup'||comp.compId==='odc')return domesticRef(p);
if(comp.compId==='ofl')return comp.you||null;
if(comp.flg)return comp.you||null;
if(comp.compId==='tpl'){var f=activeContract(p,'franchise');return f?f.team:null;}
return(w&&w.mode==='atour'?'natA:':'nat:')+p.nation;
}
function leagueFixture(p,w,comp,r,pairIdx){
var pair=comp.schedule[r][pairIdx],you=w.team,home=pair[0]===you;
var c=PD().COMPETITIONS[comp.compId];

var fmt=Array.isArray(comp.formats)&&comp.formats[r]?comp.formats[r]:c.format;
var gl=Array.isArray(comp.groups)&&comp.groups.length>1?cupGroupOf(comp,you): -1;
return{key:p.season+':'+comp.key+':r'+r,window:w.id,comp:comp.key,compId:comp.compId,level:c.level,
format:fmt,team:you,opp:home?pair[1]:pair[0],home:home,round:r,pair:pairIdx,
ko:null,stage:comp.compId==='sch'&&fmt==='TEST'?'The Big Match':(gl>=0?'Group '+'ABCD'.charAt(gl)+' · ':'')+'Round '+(r+1)+' of '+comp.schedule.length};
}
function queueLeagueRounds(p,w,comp){
w.rounds.forEach(function(r){
if(comp.played[r])return;
for(var i=0;i<comp.schedule[r].length;i++){
var pr=comp.schedule[r][i];
if(pr[0]===w.team||pr[1]===w.team){p.cur.queue.push(leagueFixture(p,w,comp,r,i));return;}
}
});
}


function retiringNow(p){
var R=p&&p.stories&&p.stories.retire?p.stories.retire.plan:null;
return!!(R&&(R.mode==='series'||p.season>=num(R.season,99)));
}
function selectionFor(p,w){
var cw=p.cur.comps[w.comp];

var S=TUNE.select,I=p.intl,thr=intlThreshold(p),series=w.id!=='wc'&& !testWindow(p,w)&& !(cw&&(cw.type==='event'||cw.compId==='test'));


var o=selOvr(p)+storyEdge(p)+num(xr('edge',p,w,null,0),0)+(num(p.form,50)-50)*num(S.formEdge,0)+u19Edge(p)+pathEdge(p,w);


var Pw=PW(),aw= !!(p.cur&&p.cur.aw&&Pw);
if(aw){o+=Pw.aEdge(p);series=false;}
if(I.status==='squad')return'senior';
if(tooYoung(p))return null;
if(retiringNow(p))return null;
if(formOut(p))return null;
if(xr('gate',p,null,null,false))return null;
if(I.status==='dropped'){




if(xr('trailRecall',p,null,null,false)||
(aw?Pw.natCase(p).ok:I.sinceDrop>=S.recallMatches&&p.form>=S.recallForm&&o>=thr-2&&recallRuns(p)>=recallBar(p))){
I.status='squad';I.recalls++;I.recent=[];
I.recallDue=true;
addNews(p,'callup',pressLine(p,'recall',{comp:compName(p,w.comp),opp:oppName(p,w)}),'recall');
timelineAdd(p,'callup','Recalled to the '+nationOf(p).name+' squad');
return'senior';
}
return series&&p.form>=S.atourForm+6?'atour':null;
}


var exp=0;
for(var lk in p.stats.lines){var lv=lk.split('|')[1];if(lv==='domestic'||lv==='franchise'||lv==='A')exp+=p.stats.lines[lk].m;}
var out=seniorOutput(p);
if(aw?Pw.natCase(p).ok:o>=thr&&p.form>=S.selectForm&&(I.atours>=1||o>=thr+S.directGap)&&exp>=intlMin(p)&&
out.n>=S.outMin&&out.have>=outBar(p)){
I.status='squad';I.selectedSeason=p.season;
addNews(p,'callup',pressLine(p,'selected',{comp:compName(p,w.comp),opp:oppName(p,w)}),'selected');
timelineAdd(p,'callup','First national call-up: '+nationOf(p).name);
return'senior';
}
if(series&&o>=thr-S.atourGap&&p.form>=S.atourForm&&I.atourSeason!==p.season&&out.have>=outBar(p)-S.outA)return'atour';
return null;
}
function intlThreshold(p){return TUNE.select.intlBase+TUNE.select.intlSpread*nationOf(p).strength;}


function seniorOutput(p){return devOutput(p,TUNE.select.outN,false);}

function outBar(p){var S=TUNE.select;return round1(S.outBase+S.outSpread*nationOf(p).strength-(pathId(p)==='intl'&& !capped(p)?PATH.outEase:0));}


function recallBar(p){var S=TUNE.select;return Math.max((S.dropAvg[p.role]||35)+S.recallPerf,outBar(p)-S.recallOut+num(TUNE.dev.role[p.role],0));}



function dropBar(p){var S=TUNE.select,lift=p&&S.dropLiftW!=null&&womenOf(p)?S.dropLiftW:S.dropLift;return(S.dropAvg[p&&p.role]||35)+num(lift,0)+(p&&pathId(p)==='intl'?PATH.rush:0);}


function selOvr(p){return ovrNow(p)+(isAllrounder(p.role)?TUNE.select.arBonus:0);}


function recallRuns(p){
var I=p.intl,log=p.stats.log,list;
if(typeof I.dropAt==='number')list=log.filter(function(e){return e.n>I.dropAt&&e.level!=='international';});
else list=log.filter(function(e){return e.level!=='international';}).slice(-Math.max(1,I.sinceDrop|0));
return list.length?mean(list.map(function(e){return e.perf;})):0;
}

function formBandOf(f){f=num(f,50);return f>=75?'peak':f>=60?'hot':f>=40?'steady':f>=25?'cold':'slump';}
function formInjury(p){
var F=TC.ProForm;
if(!F||typeof F.injuryView!=='function'|| !p|| !p.formState|| !p.formState.inj)return null;
try{return F.injuryView(p);}catch(e){return null;}
}

function formOut(p){
var F=TC.ProForm;
if(!F||typeof F.absence!=='function'|| !p|| !p.formState|| !p.formState.inj)return null;
try{return F.absence(p)||null;}catch(e){return null;}
}




function playsThrough(p,fx,a){
return!!(a&&a.reason==='injury'&&bigKnockout(fx)&&a.injury&&a.injury.sev!=='serious');
}

function bigName(p,fx){
var comp=p.cur&&p.cur.comps[fx.comp],n=comp&&comp.t?comp.t.name:'World Cup';
return n+(/final$/i.test(n)?'':fx.ko==='final'?' final':' semi-final');
}


function absentFor(p,fx){
var a=formOut(p);
if(a&&playsThrough(p,fx,a))a=null;
if(a)return a;
var B=p&&p.intl?p.intl.bench:null;
if(B&&fx&&B.w===fx.window&&B.season===p.season)return{reason:'dropped',left:null,text:B.text||null,repl:B.repl||null};


var rs=sk('rested',p,fx,null,null);
if(rs)return rs;


return xr('rotated',p,fx,null,null);
}


function clubLg(p,id,c){
var D=PD(),L=(id==='spl'||id==='ccup')&&p&&typeof D.leagueNames==='function'?D.leagueNames(p.nation,womenOf(p)?'f':'m'):null;
return L?{name:id==='spl'?L.league:L.cup,short:id==='spl'?L.short:(c||{}).short,trophy:id==='spl'?L.trophy:L.cupTrophy}:c||{};
}


function fcLg(p){
var D=PD();
if(typeof D.fcNames==='function')return D.fcNames(p&&p.nation,p&&womenOf(p)?'f':'m');
return{name:nationOf(p).name+' First-Class Championship',short:'FC',trophy:(D.COMPETITIONS.fc||{}).trophy||'',since:0,line:'',own:false};
}


function fcOn(p){return!womenOf(p);}

var FC_FINAL_DAYS=5;
function fxDays(fx,c){return fx&&fx.compId==='fc'&&fx.ko?FC_FINAL_DAYS:(c&&c.days)||5;}

function fcRule(){return PD().FC_FINAL_RULE||'The final is five days. A draw goes to the side ahead on first innings.';}


function firstLead(sc){
if(!Array.isArray(sc)||sc.length<2|| !sc[0]|| !sc[1]||sc[0].side===sc[1].side)return null;
var a=num(sc[0].runs,0),b=num(sc[1].runs,0);
if(a===b)return null;
var w=a>b?sc[0]:sc[1],l=a>b?sc[1]:sc[0];
return{w:w.side,l:l.side,r:[Math.max(a,b),Math.min(a,b)]};
}

function fcDrawText(p,w,fl,tied){
var info=teamInfo(w,p);
return(tied?'Match tied. ':'Match drawn. ')+(info?info.name:'The leaders')+' win on first-innings lead'+(fl&&fl.r?' ('+fl.r[0]+' to '+fl.r[1]+')':'');
}







var FC_SEL={runs:50,wkts:4,strong:55,perM:60,wpM:3.5};

var FC_SEL_LINES={
match:['The selectors were at {at} for your {what}.','A selector watched your {what} at {at}.','Your {what} at {at} had the selectors in the stand.'],
strong:['The selectors noticed: {stat} in the {comp} this season.','The selectors have seen your {comp} season: {stat}.','{stat} in the {comp} this season. The selectors wrote it down.'],
quiet:['No call yet: {stat} in the {comp} this season. {sel} want more four-day {want}.','{stat} in the {comp} this season. No call yet: {sel} want more four-day {want}.',
'A quiet {comp}: {stat}. {sel} are waiting for more four-day {want}.'],
quietCap:['A quiet {comp}: {stat} this season.','{stat} in the {comp} this season. A quiet one.'],
mid:['{sel} have your four-day numbers: {stat} in the {comp} this season.','Your {comp} season: {stat}. {sel} have the numbers.','{stat} in the {comp} this season. {sel} have it on file.']
};

function testRegular(p){return!!(p&&p.intl&&p.intl.status==='squad'&&p.intl.caps&&p.intl.caps.Test);}

function fcSeen(p,kind){
var F=isObj(p.fcs)&&p.fcs.n===p.season?p.fcs:(p.fcs={n:p.season});
if(F[kind])return true;
F[kind]=1;
return false;
}

function fcBest(fig){
var o={runs:0,notOut:false,wkts:0,conc:0};
(fig&&fig.bats?fig.bats:[]).forEach(function(b){if((b.runs|0)>o.runs){o.runs=b.runs|0;o.notOut= !!b.notOut;}});
(fig&&fig.bowls?fig.bowls:[]).forEach(function(w){if((w.wkts|0)>o.wkts||((w.wkts|0)===o.wkts&&(w.runs|0)<o.conc)){o.wkts=w.wkts|0;o.conc=w.runs|0;}});
return o;
}
function fcSelectors(p,fx,fig){
if(!p|| !fx||fx.compId!=='fc'||fx.ko||fx.level!=='domestic'|| !fcOn(p))return null;
var b=fcBest(fig),bat=b.runs>=FC_SEL.runs,bowl=b.wkts>=FC_SEL.wkts;
if(!bat&& !bowl)return null;
var v=venueFor(p,fx),at=v&&v.name?String(v.name).split(', ')[0]:v&&v.city?v.city:'the ground';
at=at.replace(/^The /,'the ');
var what=bowl&&(!bat||b.wkts>=5&&b.runs<100)?b.wkts+' for '+b.conc:b.runs+(b.notOut?' not out':'');

if(fcSeen(p,'m')||testRegular(p))return null;
var L=FC_SEL_LINES.match,t=L[hash(p.id+':fcsel:'+p.season)%L.length];
return addNews(p,'note',t.replace('{at}',at).replace('{what}',what),'fcsel');
}

function fcSeason(p){
var o={m:0,runs:0,wkts:0,perf:0},ps=[];
(p.stats.log||[]).forEach(function(e){
if(!e||e.season!==p.season||e.comp!=='fc'||e.level!=='domestic'||e.stage==='final')return;
o.m++;ps.push(num(e.perf,0));
if(e.bat)o.runs+=(e.bat.inns?e.bat.inns.reduce(function(t,x){return t+(x[0]|0);},0):e.bat.runs|0);
if(e.bowl)o.wkts+=e.bowl.wkts|0;
});
o.perf=ps.length?round1(mean(ps)):0;
return o;
}

function fcSeasonLine(p,w){
if(!p|| !w||w.id!=='fc'|| !w.involved||w.left||w.ret|| !fcOn(p))return null;
var S=fcSeason(p);
if(!S.m||testRegular(p)||fcSeen(p,'s'))return null;
var tests=natTests(p,p.nation,p.season),capped= !!(p.intl&&p.intl.caps&&p.intl.caps.Test),name=fcLg(p).name;
var bats=p.role!=='pace'&&p.role!=='spin',bowls=p.role!=='batter'&&p.role!=='keeper';
var stat=(bats|| !bowls?S.runs+' run'+(S.runs===1?'':'s'):'')+(bats&&bowls?' and ':'')+(bowls?S.wkts+' wicket'+(S.wkts===1?'':'s'):'');
var sel=tests?'The Test selectors':'The selectors',t;
var big=(bats&&S.runs>=FC_SEL.perM*S.m)||(bowls&&S.wkts>=FC_SEL.wpM*S.m);
var k=S.perf>=FC_SEL.strong&&big?'strong':S.perf<TUNE.testGate.fcPerf?(capped?'quietCap':'quiet'):'mid',L=FC_SEL_LINES[k];
t=L[hash(p.id+':fcs:'+p.season)%L.length].replace('{stat}',stat).replace('{comp}',name).replace('{sel}',sel).replace('{want}',bats?'runs':'wickets');
if(k==='strong'&&tests&& !capped)t+=' Four-day cricket counts most for a Test place.';
return addNews(p,'note',t,'fcsel');
}

function fcTableLine(p,comp){
var L=fcLg(p),t=String(L.trophy||'');
t=t?t.charAt(0).toUpperCase()+t.slice(1)+'.':'';
return[t,L.since?'Played for since '+L.since+'.':'',L.line||'',comp&&comp.ko&&comp.ko.fmt?fcRule():''].filter(Boolean).join(' ');
}
function compName(p,key){
var comp=p.cur.comps[key];
if(!comp)return'';
var c=PD().COMPETITIONS[comp.compId];
if(comp.type==='event')return comp.t?comp.t.name:c.name;
if(comp.compId==='nt20')return nationOf(p).name+' T20 Championship';
if(comp.compId==='fc')return fcLg(p).name;
if(comp.compId==='sch'||comp.compId==='dcup'||comp.compId==='odc')return nationOf(p).name+' '+c.name;
if(comp.type==='series')return c.short+' series';
return clubLg(p,comp.compId,c).name;
}
function oppName(p,w){
var comp=p.cur.comps[w.comp];
if(!comp||comp.type!=='series')return'';
var n=PD().nation(comp.opp);
return n?n.name:'';
}





function fcCase(p){
var T=TUNE.fc,r=formRatings(p),info=teamInfo(domesticRef(p),p),m=teamMean(info);
var bat=0.35*num(r.temperament,40)+0.25*num(r.vsPace,40)+0.2*num(r.vsSpin,40)+0.2*num(r.timing,40);
var spin=styleOf(p).type==='spin';
var bowl=spin?0.35*num(r.accuracy,40)+0.3*num(r.movement,40)+0.15*num(r.variation,40)+0.2*num(r.stamina,40)
:0.35*num(r.accuracy,40)+0.3*num(r.stamina,40)+0.35*num(r.movement,40);
var suit=p.role==='batter'?bat:p.role==='pace'||p.role==='spin'?bowl:(bat+bowl)/2+3;
var t20=function(season){return p.stats.log.filter(function(e){return e.season===season&&e.level==='domestic'&&e.comp==='nt20';}).map(function(e){return e.perf;});};
var perfs=t20(p.season),n=perfs.length;
if(n<2)perfs=perfs.concat(t20(p.season-1));
var perf=perfs.length?mean(perfs):num(p.form,50);
var L=p.stats.lines[lineKey('TEST','domestic')],fcM=L?L.m:0,regular=fcM>=3,intl=p.intl.status==='squad';

var xb=num(xr('fcBonus',p,null,null,0),0),pfc=pathFc(p);
if(pfc)xb=pfc;
var score=50+T.suit*(suit-m)+T.perf*(perf-50)+(regular?T.regular:0)+(intl?T.intl:0)+xb;
var picked=score>=T.bar;
var why=picked?(xb>=50?'a red-ball season':intl?'an international':regular?'a regular':perf>=55?'the T20 runs and wickets':ownW('{own.his} four-day game',p))
:xb<= -50?'a white-ball season':perf<50?'not enough T20 runs and wickets yet':ownW('{own.his} four-day game needs work',p);
return{score:round1(score),bar:T.bar,picked:picked,suit:round1(suit),mean:round1(m),perf:round1(perf),n:n,regular:regular,intl:intl,why:why,rest:xb<= -50};
}

function pathNote(p){
var cur=p&&p.cur,out=null;
if(!cur||cur.order!==2)return null;
cur.windows.forEach(function(w){
if(w.status!=='done'||typeof w.at!=='number'||p.stats.matches-w.at>=3)return;
if(w.pick&& !w.pick.picked&& !w.pick.rest)out='First-class: not picked yet. The four-day side wants runs in the T20s.';
else if(w.gate)out='Tests: not yet. The selectors want '+w.gate+'. The Test cap is the one they make you wait for.';
});
return out;
}

function fcCapNumber(p){return 140+(p.season-1)*7+(hash(p.id+':fc')%5)+1;}


function testGate(p){
var T=TUNE.testGate,Ls=p.stats.lines,white=0;
['T20|international','ODI|international'].forEach(function(k){if(Ls[k])white+=Ls[k].m;});

var L=Ls[lineKey('TEST','domestic')],LA=Ls[lineKey('TEST','A')],fc=(L?L.m:0)+(LA?LA.m:0);
var fcPerf=mean(p.stats.log.filter(function(e){return(e.level==='domestic'||e.level==='A')&&e.format==='TEST';}).map(function(e){return e.perf;}));

var owe=fcOn(p)?pathFcOwed(p):0,noFc= !fcOn(p);
if(owe)return{ok:false,white:white,fc:fc,fcPerf:round1(fcPerf),why:owe+' more first-class '+(owe===1?'match':'matches')+' first',owed:owe};
if(p.intl.caps&&p.intl.caps.Test)return{ok:true,white:white,fc:fc,fcPerf:fcPerf,why:'capped'};

var wNeed=Math.max(0,T.white-num(xr('testRelief',p,null,null,0),0)-(pathId(p)==='red'?99:0));
var ok=white>=wNeed&&(noFc||(fc>=T.fc&&(!fcPerf||fcPerf>=T.fcPerf)));
var why=ok?'ready':white<wNeed?'white-ball caps first':fc<T.fc?'first-class cricket first':'first-class runs and wickets first';
return{ok:ok,white:white,fc:fc,fcPerf:round1(fcPerf),why:why};
}
function openWindow(p,w){
var comp=p.cur.comps[w.comp];
w.status='active';
if(w.ret){fmtShadow(p,w,comp);return;}

if(comp.aside){
if(PW())PW().openA(p,w,comp);else{w.mode=null;w.involved=false;w.team='natA:'+p.nation;}
if(w.involved)for(var ga=0;ga<comp.games;ga++)p.cur.queue.push(seriesFixture(p,w,comp,ga));
return;
}
if(comp.u19){if(Y())Y().open(p,w,comp);else{w.involved=false;w.team='u19:'+p.nation;}return;}
if(comp.type==='league'){
w.team=yourTeamFor(p,comp,w);
if(w.id==='school')w.involved=true;
else if(w.id==='club')w.involved= !activeContract(p,'domestic');
else if(comp.compId==='ccup')w.involved= !activeContract(p,'domestic');

else if(w.id==='fcf'){
var fw=null;
p.cur.windows.forEach(function(x){if(x&&x.id==='fc'&&x.comp===w.comp)fw=x;});
w.involved= !!(fw&&fw.involved&& !fw.left)&& !!activeContract(p,'domestic')&& !natDuty(p,w);
}


else if(comp.compId==='nt20')w.involved= !!activeContract(p,'domestic')&& !((w.id==='dom2'||w.id==='dom1')&&PLg()&&PLg().busy(p,w));
else if(comp.compId==='fc'){


w.involved= !!activeContract(p,'domestic')&& !(PLg()&&PLg().busy(p,w));

if(w.involved&&p.cur.order===2){
var fcc=fcCase(p);
if(retiringNow(p)&& !fcc.picked){fcc.picked=true;fcc.why='a farewell';}
w.pick={picked:fcc.picked,score:fcc.score,why:fcc.why};
if(fcc.rest)w.pick.rest=true;
w.involved=fcc.picked;
var dInfo=teamInfo(w.team,p);
if(fcc.picked&& !fcc.regular&& !(p.callupEver&&p.callupEver['domestic:FC'])){
emitCallup(p,{level:'domestic',format:'FC',team:w.team,teamName:dInfo.name,host:p.nation,squad:dInfo.name+' four-day side',
capNumber:fcCapNumber(p),hold:formOut(p)?{w:w.id,c:w.comp}:null});
addNews(p,'callup','Picked for the '+dInfo.name+' four-day side: first-class cap #'+fcCapNumber(p)+'. The whites have been ironed. By you.','fc');
timelineAdd(p,'callup','First-class call-up: '+dInfo.name);
}else if(!fcc.picked&&fcc.rest){
addNews(p,'note','No four-day cricket this season: the white-ball deal you chose. The '+dInfo.name+' four-day side starts without you, as agreed.','fc');
}else if(!fcc.picked){
addNews(p,'dropped','Not picked for the '+dInfo.name+' four-day side. The selector says the four-day side wants runs in the T20s first. He says it twice.','fc');
}
}
}

else if(comp.compId==='odc')w.involved= !!activeContract(p,'domestic')&& !youngGate(p)&& !natDuty(p,w)&& !(PLg()&&PLg().busy(p,w));
else if(comp.flg)w.involved= !!(PLg()&&PLg().open(p,w,comp));
else if(comp.compId==='dcup')w.involved= !!activeContract(p,'domestic')&& !youngGate(p);
else if(comp.compId==='ofl')w.involved= !!w.team;
else w.involved= !!activeContract(p,'franchise');
if(w.involved&&w.team)queueLeagueRounds(p,w,comp);
return;
}
if(comp.type==='series'){


if(comp.compId==='test'&&p.cur.order===2){
var tg=testGate(p);
if(!tg.ok){
if(firstTestNow(p,comp))firstTestDue(p,comp,false);
w.mode=null;comp.mode=null;w.involved=false;w.team=yourTeamFor(p,comp,w);
if(p.intl.status==='squad'){
w.gate=tg.why;
addNews(p,'dropped','Not in the Test squad yet: the selectors want '+tg.why+'. The Test cap is the one they make you wait for.','test');
}
return;
}
}
var ftNow=firstTestNow(p,comp);
w.mode=selectionFor(p,w);
if(w.mode==='senior'&&fmtGate(p,w,comp))w.mode=null;
if(w.mode==='senior'&&pathGate(p,w,comp))w.mode=null;
comp.mode=w.mode;
w.involved= !!w.mode;
w.team=yourTeamFor(p,comp,w);
if(ftNow)firstTestDue(p,comp,w.mode==='senior');
if(w.mode==='atour'){
p.intl.atours++;p.intl.atourSeason=p.season;
addNews(p,'callup',pressLine(p,'atour',{opp:PD().nation(comp.opp).name}),'atour');
timelineAdd(p,'callup',nationOf(p).name+' A tour: '+PD().nation(comp.opp).name);
}
if(w.mode==='senior')nationalCallup(p,w,comp);
if(w.involved)for(var g=0;g<comp.games;g++)p.cur.queue.push(seriesFixture(p,w,comp,g));
return;
}

if(comp.type==='event'){
w.team='nat:'+p.nation;
if(!comp.t&&comp.compId==='tcfinal')comp.t=makeTcFinal(p,comp);
var qual= !!(comp.t&&comp.t.teams.indexOf(w.team)>=0);
comp.qualified=qual;
var gated=qual&&comp.compId==='tcfinal'&&p.cur.order===2&& !testGate(p).ok;
if(gated&&p.intl.status==='squad')w.gate=testGate(p).why;
w.mode=qual&& !gated?selectionFor(p,w):null;
var kept=w.mode==='senior'&&(fmtGate(p,w,comp)||pathGate(p,w,comp));
if(kept)w.mode=null;
w.involved=qual&&w.mode==='senior';
if(w.involved)nationalCallup(p,w,comp);
else if(!kept&&qual&&comp.t&&p.intl.status!=='none'&&(comp.compId!=='tcfinal'||p.intl.caps.Test)){
addNews(p,'dropped',pressLine(p,'event_left_out',{comp:comp.t.name}),'event');
timelineAdd(p,'dropped','Left out of the '+nationOf(p).name+' '+comp.t.name+' squad');
try{if(TC.ProFeed&&TC.ProFeed.onEvent)TC.ProFeed.onEvent(p,{kind:'left_out',comp:comp.t.name});}catch(e){}
}
return;
}

w.mode=selectionFor(p,w);
if(w.mode==='senior'&&(fmtGate(p,w,comp)||pathGate(p,w,comp)))w.mode=null;
w.involved=w.mode==='senior';
w.team='nat:'+p.nation;
if(w.involved)nationalCallup(p,w,comp);
if(w.involved)queueCupGroup(p,w,comp);
}
function seriesFixture(p,w,comp,g){
if(comp.aside){
var af=PW()?PW().formatOf(comp,g):'ODI';
return{key:p.season+':'+comp.key+':g'+g,window:w.id,comp:comp.key,compId:'aser',level:'A',format:af,
team:'natA:'+p.nation,opp:'natA:'+comp.opp,home:comp.home,round:PW()?PW().planOf(comp,g).off:g,ko:null,
stage:PW()?PW().stageOf(comp,g):ordinal(g+1)+' match',gameNo:g};
}
var c=PD().COMPETITIONS[w.mode==='atour'?'atour':comp.compId];
var a=w.mode==='atour';
var fmtLabel=a?'unofficial T20':comp.compId==='odi'?'ODI':comp.compId==='test'?'Test':'T20I';
return{key:p.season+':'+comp.key+':g'+g,window:w.id,comp:comp.key,compId:a?'atour':comp.compId,
level:c.level,format:c.format,team:(a?'natA:':'nat:')+p.nation,opp:(a?'natA:':'nat:')+comp.opp,
home:comp.home,round:(comp.off|0)+g,ko:null,stage:ordinal(g+1)+' '+fmtLabel,gameNo:g};
}
function cupGroupOf(comp,ref){for(var g=0;g<comp.groups.length;g++)if(comp.groups[g].indexOf(ref)>=0)return g;return-1;}
function queueCupGroup(p,w,comp){
var g=cupGroupOf(comp,w.team);
comp.schedule[g].forEach(function(round,r){
round.forEach(function(pair,i){
if(pair[0]!==w.team&&pair[1]!==w.team)return;
p.cur.queue.push({key:p.season+':wc:g'+g+'r'+r,window:w.id,comp:'wc',compId:'t20wc',level:'international',
format:'T20',team:w.team,opp:pair[0]===w.team?pair[1]:pair[0],home:false,round:r,
group:g,pair:i,ko:null,stage:'Group '+'ABCD'.charAt(g)+' · Match '+(r+1)});
});
});
}
function cupRoundsDone(comp){return comp.played.length>=3&&comp.played[0]&&comp.played[1]&&comp.played[2];}
function simCupRound(comp,r,rng,skip){
if(comp.played[r])return;
comp.schedule.forEach(function(rounds,g){
rounds[r].forEach(function(pair,i){if(!(skip&&skip.g===g&&skip.i===i))simGame(comp,pair[0],pair[1],rng,false);});
});
comp.played[r]=true;
}

function advanceWindow(p,w){return drain(advanceWindowG(p,w));}
function*advanceWindowG(p,w){
var comp=p.cur.comps[w.comp],rng=windowRng(p,w,'adv'+(w.games||0));
if(comp.type==='event'){
if(yield*eventAdvanceG(p,w,comp))return true;
yield*worldAtG(p,w.id,99);
return false;
}
yield*worldAtG(p,w.id,99);
if(comp.aside){
while(comp.results.length<comp.games)comp.results.push({winner:PW()?PW().simGame(p,comp,comp.results.length,rng):'tie',you:false});
if(PW())PW().simOthers(p,comp,rng);
comp.done=true;
return false;
}

if(comp.u19){if(Y())Y().simSeries(p,w,comp);else comp.done=true;return false;}
if(comp.type==='series'){
while(comp.results.length<comp.games){
var side=w.mode==='atour'?'natA:':'nat:';
var wr=worldGame(comp,side+p.nation,side+comp.opp,comp.home?true:'B');
if(wr){comp.results.push({winner:wr.winner||(wr.drawn?'draw':'tie'),you:false});yield 0;continue;}
var drawn=comp.compId==='test'&&rng()<TEST_DRAW;
comp.results.push({winner:drawn?'draw':simWinner('nat:'+p.nation,'nat:'+comp.opp,rng,comp.home)||'tie',you:false});
}
comp.done=true;
return false;
}
if(comp.type==='league'){
(w.rounds||[]).forEach(function(r){simRound(comp,r,rng);});
if(!w.ko)return false;
if(!leagueDone(comp)){for(var r=0;r<comp.schedule.length;r++)simRound(comp,r,rng);}
}else{
for(var cr=0;cr<3;cr++)simCupRound(comp,cr,rng);
}
while(comp.ko&& !comp.done){
if(!comp.ko.pairs)comp.ko.pairs=koPairs(comp);
var mine= -1;
for(var i=0;i<comp.ko.pairs.length;i++)if(comp.ko.pairs[i][0]===w.team||comp.ko.pairs[i][1]===w.team)mine=i;
if(mine>=0&&w.involved&& !w.left){
var pr=comp.ko.pairs[mine],stage=comp.ko.fmt?koStageOf(comp,mine):comp.ko.stages[comp.ko.si];
var c=PD().COMPETITIONS[comp.compId];
p.cur.queue.push({key:p.season+':'+comp.key+':'+stage,window:w.id,comp:comp.key,compId:comp.compId,
level:c.level,format:c.format,team:w.team,opp:pr[0]===w.team?pr[1]:pr[0],
home:pr[0]===w.team,round:null,pair:mine,ko:stage,stage:PD().STAGE_NAMES[stage]||(Cmp()?Cmp().stageName(stage):stage)});
return true;
}
koResolveStage(comp,rng,null);
}
return false;
}
function closeWindow(p,w){
if(w.reopened){reclose(p,w);return;}
var comp=p.cur.comps[w.comp],S=TUNE.select,o=selOvr(p)+u19Edge(p);
w.status='done';
if((w.pick&& !w.pick.picked)||w.gate)w.at=p.stats.matches;




if(p.intl.bench&&p.intl.bench.w===w.id)p.intl.bench=null;

if(Array.isArray(p.callups))p.callups.forEach(function(c){if(c.hold&& !c.seen&&c.hold.c===w.comp&&c.hold.s===p.season)c.seen=true;});

if(comp.u19){if(comp.type==='event')eventClose(p,w,comp);else if(Y())Y().close(p,w,comp);return;}
var hurt= !!formOut(p);
if(w.id==='club'&& !hurt&& !activeContract(p,'domestic')&& !retiringNow(p)&& !tooYoung(p)&&((o>=S.endCallOvr&&p.form>=S.endCallForm)||(o>=S.endCallOvrForm&&seasonForm(p)>=S.endCallFormHigh)))domesticCallUp(p);

else if(w.id==='club'&&PW()&&PW().prodigyCall(p))domesticCallUp(p,'prodigy');

if(w.id==='dom2'&& !hurt&&w.involved&& !tooYoung(p)&& !frYoung(p)&& !activeContract(p,'franchise')&& !fmtOff(p,'TPL')&&PW()&&PW().draftCall(p)){
var dc=PW().draftContract(p),dfr=PD().franchise(dc.team.split(':')[1]);
p.contracts.franchise=dc;
PW().noteFast(p,'draft',dc.team);
emitCallup(p,{level:'franchise',format:null,team:dc.team,teamName:dc.teamName,host:dfr&&dfr.nation?dfr.nation:p.nation,squad:dc.teamName,fast:'draft'});
}

if(w.id==='dom2'&& !hurt&&w.involved&& !tooYoung(p)&& !frYoung(p)&& !activeContract(p,'franchise')&&o>=S.frReplOvr&&p.form>=S.frReplForm&& !retiringNow(p)&& !fmtOff(p,'TPL')&&(!PLg()||PLg().replacementOk(p))){
var frl=tplSides(p),f=frl[hash(p.id+':repl:'+p.season)%frl.length];
p.contracts.franchise={team:'tpl:'+f.id,teamName:f.name,level:'franchise',salary:econPay('franchise',40000+o*1000),
promise:'replacement',from:p.season,until:p.season,length:1,
perk:PD().PERKS[hash(p.id+f.id)%PD().PERKS.length]};
addNews(p,'callup',pressLine(p,'callup_franchise',{team:f.name,comp:'Premier T20 League'}),'franchise');
timelineAdd(p,'callup','Injury replacement call-up: '+f.name);
emitCallup(p,{level:'franchise',format:null,team:'tpl:'+f.id,teamName:f.name,host:f.nation||p.nation,squad:f.name});
}
if(comp.type==='event')eventClose(p,w,comp);
if((comp.type==='series'||comp.type==='cup'||comp.type==='event')&&w.mode==='senior')dropCheck(p);
if(comp.type==='series'&&comp.results.length){
var us=0,them=0,drawn=0;
comp.results.forEach(function(r){
if(r.winner==='nat:'+p.nation||r.winner==='natA:'+p.nation)us++;
else if(r.winner==='draw'||r.winner==='tie')drawn++;
else them++;
});
comp.summary={us:us,them:them,drawn:drawn};
}
if(comp.aside&&PW()){try{PW().closeA(p,w,comp);}catch(eA){}}
if(w.id==='fc'&& !hurt)fcSeasonLine(p,w);
if(comp.type==='league'&& !comp.ko&&w.table&& !comp.done){

var rngT=windowRng(p,w,'table');
for(var tr=0;tr<comp.schedule.length;tr++)simRound(comp,tr,rngT);
comp.champion=standingsOf(comp)[0].ref;
comp.done=true;
if(w.involved&& !w.left&&comp.champion===w.team)champion(p,comp,w.team);
}
if(comp.type==='league'&&w.ko&&comp.done&&w.involved&& !w.left&&comp.champion===w.team)champion(p,comp,w.team);
if(comp.type==='cup'&&comp.done&&w.involved&&comp.champion===w.team)champion(p,comp,w.team);
if(comp.type==='league'&&comp.done)leagueDone2(p,comp);
if(PLg())PLg().tick(p);
}


function leagueDone2(p,comp){
var B=TC.ProBook;
if(B&&typeof B.compDone==='function'){try{B.compDone(p,comp);}catch(e){}}
}
function champion(p,comp,team){
var info=teamInfo(team,p),c=PD().COMPETITIONS[comp.compId];
var name=comp.compId==='nt20'?nationOf(p).name+' T20 Championship':comp.compId==='fc'?fcLg(p).name
:comp.compId==='sch'||comp.compId==='dcup'||comp.compId==='odc'?nationOf(p).name+' '+c.name:clubLg(p,comp.compId,c).name;
var a={id:'champ:'+comp.compId+':'+p.season,season:p.season,kind:'team',name:name+' champions',
text:info.name+' won '+((comp.compId==='fc'?fcLg(p).trophy:clubLg(p,comp.compId,c).trophy)||name)+'.',comp:comp.compId,
side:info.name,code:info.code||null,title:comp.type==='event'&&comp.t&&comp.t.name?comp.t.name:name};
if(typeof team==='string')a.ref=team;

var ev=comp.type==='event'&&Tr()?Tr().trophy(comp.compId):null;
if(ev){a.shape=ev.shape;a.tier=ev.metal==='silver'?'silver':'gold';a.event=comp.compId;a.trophy=ev.name;}
p.awards.push(a);
addNews(p,'award',pressLine(p,ev?'event_champion':'champion',{team:info.name,comp:name}),'champion');
timelineAdd(p,'award','Won the '+name+' with '+info.name);
}

var DOM_W_LINE='{team} play the One-Day Cup, the T20 Championship and the T20 Cup. There is no four-day league in the women\'s domestic game: the national selectors pick from the white-ball cricket.';
function domesticCallUp(p,fast){
var call=Fr()?Fr().callRef(p):null;
if(call)p.home=call.split(':')[1];
var ref='dom:'+p.home,info=teamInfo(ref,p);
p.contracts.domestic={team:ref,teamName:info.name,level:'domestic',salary:econPay('domestic',8000),promise:'squad',
from:p.season,until:p.season,length:1,perk:'a tracksuit (previously owned)',since:p.season};

if(fast&&PW())PW().noteFast(p,fast,ref);
else{
addNews(p,'callup',pressLine(p,'callup_domestic',{team:info.name,comp:nationOf(p).name+' T20 Championship'}),'domestic');
if(!fcOn(p))addNews(p,'note',DOM_W_LINE.replace('{team}',info.name),'domestic');
timelineAdd(p,'callup','Called up by '+info.name);
}
emitCallup(p,{level:'domestic',format:null,team:ref,teamName:info.name,host:p.nation,squad:info.name,fast:fast||null});
}





var CALLUP_KEEP=24;
function emitCallup(p,o){
if(!Array.isArray(p.callups))p.callups=[];
if(!isObj(p.callupEver))p.callupEver={};
var everKey=o.level+':'+(o.format||'-');
var c={id:'cu'+(++p.seq),kind:'callup',level:o.level,format:o.format||null,team:o.team,teamName:o.teamName||teamInfo(o.team,p).name,
nation:p.nation,host:o.host||p.nation,squad:o.squad||o.teamName||'',firstEver: !p.callupEver[everKey],
season:p.season,seen:false};

if(!isObj(p.callupN))p.callupN={};
var nKey=o.level+(o.format==='TEST'?':TEST':'');
c.n=p.callupN[nKey]=(Number(p.callupN[nKey])||0)+1;


c.m=p.stats?num(p.stats.matches,0):0;
if(o.opp)c.opp=o.opp;
if(o.capNumber)c.capNumber=o.capNumber;
if(o.event)c.event=o.event;



c.recall= !!o.recall;
if(o.move)c.move=true;
if(o.fast)c.fast=o.fast;
if(o.lg){c.lg=o.lg;if(o.night)c.night=o.night;}
if(o.a)c.a=clone(o.a);
if(o.firstTest)c.firstTest=o.firstTest;
if(o.hold)c.hold={w:o.hold.w,c:o.hold.c,s:p.season};
xr('onCallup',p,c,null,c);
p.callupEver[everKey]=p.season;
p.callups.push(c);
if(TC.ProFeed&&typeof TC.ProFeed.onEvent==='function'){
try{TC.ProFeed.onEvent(p,{kind:'callup',level:c.level,team:c.teamName,teamRef:c.team,squad:c.squad,event:c.event||null,comp:c.event?c.event.name:'',recall:c.recall,fast:c.fast||null});}catch(e){}
}

while(p.callups.length>CALLUP_KEEP){
var i= -1;
for(var k=0;k<p.callups.length&&i<0;k++)if(p.callups[k].seen)i=k;
p.callups.splice(i<0?0:i,1);
}
return c;
}


function firstTestDue(p,comp,picked){
if(!isObj(p.flags))p.flags={};
if(p.flags.firstTestSeen)return;
p.flags.firstTestSeen=p.season;
if(picked){p.flags.firstTestFor=p.season;return;}
if(!Array.isArray(p.callups))p.callups=[];
var n=nationOf(p),opp=comp.opp?PD().nation(comp.opp):null;
p.callups.push({id:'cu'+(++p.seq),kind:'callup',level:'national',format:'TEST',team:'nat:'+p.nation,teamName:n.name,nation:p.nation,
host:comp.home===false&&comp.opp?comp.opp:p.nation,squad:n.name+' Test squad'+(opp?' v '+opp.name:''),firstEver:false,
season:p.season,seen:false,recall:false,notPicked:true,firstTest:firstTestInfo(p,comp)});
addNews(p,'world','HISTORY: '+n.name+' play their first-ever Test'+(opp?', against '+opp.name:'')+'. You are not in the XI. You are in the stands with a flag.','status');
}


function homeRefOf(p,fx){
if(!fx||fx.level!=='international')return null;
if(fx.ev||fx.compId==='tcfinal'){
var cs=p.cur&&p.cur.comps,T=cs&&cs[fx.comp]&&cs[fx.comp].t?cs[fx.comp].t:null;
return T&&T.host?'nat:'+T.host:null;
}
if(fx.comp==='wc')return null;
return fx.home?fx.team:fx.opp;
}




function pendingCallups(p){
var out=p&& !!formOut(p);
return p&&Array.isArray(p.callups)?p.callups.filter(function(c){return!c.seen&& !(c.hold&&out);}).map(clone):[];
}

function markCallupSeen(p,id){
var hit=false;
if(p&&Array.isArray(p.callups))p.callups.forEach(function(c){if(c.id===id&& !c.seen){c.seen=true;hit=true;}});
return hit;
}

function nationalCallup(p,w,comp){

var ev=comp.type==='event'&&comp.t?comp.t:null;
var fmt=ev?(ev.format==='TEST'?'TEST':ev.format==='ODI'?'ODI':'T20I'):comp.compId==='test'?'TEST':comp.compId==='odi'?'ODI':'T20I',wc=comp.type==='cup';
if(!isObj(p.intl.called))p.intl.called={};
var key=ev?ev.id+':'+p.season:wc?'WC'+p.season:fmt;
var recall= !!p.intl.recallDue;
p.intl.recallDue=false;
if(p.intl.called[key])return null;
p.intl.called[key]=p.season;
var n=nationOf(p),cf=fmt==='TEST'?'Test':fmt;
var opp=comp.opp?PD().nation(comp.opp):null;
var host=ev?ev.host||null:wc?PD().NATIONS[hash('wchost:'+p.season)%PD().NATIONS.length].code:comp.home===false&&comp.opp?comp.opp:p.nation;
if(ev){
addNews(p,'callup',pressLine(p,'event_squad',{comp:ev.name}),'event');
timelineAdd(p,'callup',nationOf(p).name+' '+ev.name+' squad');
}
var o={level:'national',format:fmt,team:'nat:'+p.nation,teamName:n.name,host:host||p.nation,
squad:ev?n.name+' '+ev.name+' squad':wc?n.name+' T20 World Cup squad':n.name+' '+(fmt==='TEST'?'Test':fmt)+' squad'+(opp?' v '+opp.name:''),
opp:comp.opp||null,capNumber:p.intl.caps[cf]?null:capNumber(p,cf),recall:recall};
if(fmt==='TEST'&&p.flags&&p.flags.firstTestFor===p.season&& !ev)o.firstTest=firstTestInfo(p,comp);

if(formOut(p)&& !o.firstTest)o.hold={w:w.id,c:w.comp};
if(ev){
var tro=Tr()?Tr().trophy(ev.id):null;
o.event={id:ev.id,name:ev.name,short:ev.short,host:ev.host||null,format:ev.format,trophy:tro?tro.name:null,shape:tro?tro.shape:null};
if(!ev.host)o.host=null;
}
var cu=emitCallup(p,o);



var wcN= /world cup/i.test(String(o.squad))&& !/qualifier/i.test(String(o.squad));
if(cu&& !cu.firstEver&& !cu.recall&& !cu.capNumber&& !cu.firstTest&& !cu.trail&& !cu.xnat&& !wcN)cu.rp=1;
chairman(p);
return cu;
}
var DROP_POOR=10;
function dropCheck(p){
var S=TUNE.select,I=p.intl,rec=I.recent.slice(-S.dropMin),bar=(S.dropAvg[p.role]||35)+(pathId(p)==='intl'?PATH.rush:0),long=I.recent.slice(-8);
if(I.status!=='squad'||rec.length<S.dropMin||retiringNow(p))return;




var run=I.recent.slice(-S.dropRun);
if(run.length>=S.dropRunMin&&mean(run)+storyEdge(p)*2<dropBar(p)){dropFromSquad(p,null);return;}


if(long.length>=6&&mean(long)>=bar+S.dropKeep)return;



var poor=long.length>=6&&mean(long)<bar-DROP_POOR;
if(mean(rec)+storyEdge(p)*2<bar&&(p.form<S.dropForm||poor))dropFromSquad(p,null);
}





function chairman(p){
if(!p|| !p.nation)return'';
if(!isObj(p.intl))return'';
var C=p.intl.chair;
if(isObj(C)&&C.c===p.nation&&typeof C.n==='string'&&C.n)return C.n;
var name='',Wd=TC.World,seed=hash('chair:'+p.id+':'+p.nation);
if(worldOn(p)&&typeof Wd.list==='function'){
try{
var rows=(Wd.list({status:'retired',nation:p.nation,format:'ODI',sort:'runs',limit:14}).rows||[]).filter(function(r){return r&&r.name&&num(r.age,0)>=40;});
if(rows.length>6)rows=rows.slice(4);
if(rows.length)name=rows[seed%rows.length].name;
}catch(e){name='';}
}
if(!name){careerTables(p);name=randomName(U.makeRng(seed||1),nationOf(p).names,'');}
p.intl.chair={c:p.nation,n:name};
return name;
}

function dropFacts(p,repl){
var log=p.stats&&Array.isArray(p.stats.log)?p.stats.log:[],f=null;
for(var i=log.length-1;i>=0&& !f;i--)if(log[i]&&log[i].level==='international'&&log[i].format)f=log[i].format;
f=f==='TEST'||f==='ODI'?f:'T20';
var r=repl||'';
if(!r){
try{
var t=squad(p,'nat:'+p.nation,{withPlayer:false,format:f}),kind=function(x){return x.keeper&&x.role==='batter'?'keep':x.role==='batter'?'bat':x.role==='pace'||x.role==='spin'?'bowl':'ar';};
var mine=kind(p),same=(t&&t.players||[]).filter(function(x){return x&& !x.isPlayer&&x.name&&kind(x)===mine;});
if(!same.length)same=(t&&t.players||[]).filter(function(x){return x&& !x.isPlayer&&x.name;});
if(same.length)r=same[hash(p.id+':drop:'+p.intl.drops)%same.length].name;
}catch(e){r='';}
}
return{f:f,r:r};
}

function dropFromSquad(p,o){
var I=p.intl;
I.status='dropped';I.drops++;I.sinceDrop=0;I.recent=[];I.droppedSeason=p.season;I.dropAt=p.stats.matches;
I.called={};

I.dropX=dropFacts(p,o&&o.repl?o.repl:'');
chairman(p);
if(pathId(p)==='intl'){p.form=clamp(num(p.form,50)+PATH.dropForm,0,100);addNews(p,'note','Pushed early, dropped early. The confidence takes a knock: form '+PATH.dropForm+'.','path');}
addNews(p,'dropped',o&&o.text?o.text:pressLine(p,'dropped',{}),'dropped');
timelineAdd(p,'dropped',o&&o.line?o.line:'Dropped by '+nationOf(p).name);
if(TC.ProCaptain&&typeof TC.ProCaptain.review==='function'){try{TC.ProCaptain.review(p,'dropped');}catch(e){}}
if(TC.ProFeed&&typeof TC.ProFeed.onEvent==='function'){try{TC.ProFeed.onEvent(p,{kind:'dropped'});}catch(e){}}
}

function settle(p){drain(settleG(p));}
function*settleG(p){
yield*settleWalkG(p);
if(p.cur&& !p.cur.ended)batSync(p);
}
function*settleWalkG(p){
var cur=p.cur,guard=0;
if(!cur||cur.ended)return;
while(!cur.queue.length&&guard++ <200){
var w=cur.windows[cur.wi];
if(!w){if(yield*koRescueG(p))continue;return;}
if(w.status==='pending'){openWindow(p,w);continue;}
if(w.status==='active'){
if(yield*advanceWindowG(p,w))continue;
closeWindow(p,w);
cur.wi++;
continue;
}
cur.wi++;
}
}







function koStillIn(comp,team){
var ko=comp.ko;
if(!ko||comp.done)return false;
if(ko.fmt&&Cmp())return Cmp().alive(ko.fmt,function(n){return placeOf(comp,n);},ko.res,team,leagueDone(comp));
if(ko.si>0)return(ko.results[ko.si-1]||[]).indexOf(team)>=0;
if(comp.type==='cup'? !cupRoundsDone(comp): !leagueDone(comp))return true;
return(ko.pairs||koPairs(comp)).some(function(pr){return pr[0]===team||pr[1]===team;});
}





function windowSurelyOut(p,w){
if(!p|| !p.cur|| !w||w.status!=='pending'||w.id!=='fcf'|| !Array.isArray(p.cur.windows))return false;
var fw=null,comp=p.cur.comps?p.cur.comps[w.comp]:null;
p.cur.windows.forEach(function(x){if(x&&x.id==='fc'&&x.comp===w.comp)fw=x;});
if(!fw||fw.status==='pending'|| !comp)return false;
if(!fw.involved||fw.left|| !fw.team)return true;
if(comp.done)return true;
return!!(comp.ko&&leagueDone(comp)&& !koStillIn(comp,fw.team));
}

function koAlive(p){
var cur=p&&p.cur,R=Tr(),out=[];
if(!cur||cur.ended|| !Array.isArray(cur.windows))return out;
cur.windows.forEach(function(w,i){
var comp=w?cur.comps[w.comp]:null;
if(!comp|| !w.involved||w.left|| !w.team||comp.done)return;
if(comp.type==='event'){if(R&&comp.t&& !comp.t.done&&R.alive(comp.t,w.team))out.push(i);return;}
if((comp.type==='league'&&w.ko)||comp.type==='cup'){if(koStillIn(comp,w.team))out.push(i);}
});
return out;
}


function*koRescueG(p){
var cur=p.cur,list=koAlive(p),keep=WP;
WP=p;
try{
for(var j=0;j<list.length;j++){
var i=list[j],w=cur.windows[i],back=cur.wi;
cur.wi=i;w.status='active';w.reopened=(w.reopened|0)+1;
if(yield*advanceWindowG(p,w))return true;
reclose(p,w);
cur.wi=back;
}
return false;
}finally{WP=keep;}
}

function reclose(p,w){
var comp=p.cur.comps[w.comp];
w.status='done';
if(comp.type==='event')eventClose(p,w,comp);
if(comp.type==='league'&&w.ko&&comp.done&&w.involved&& !w.left&&comp.champion===w.team)champion(p,comp,w.team);
if(comp.type==='cup'&&comp.done&&w.involved&&comp.champion===w.team)champion(p,comp,w.team);
if(comp.type==='league'&&comp.done)leagueDone2(p,comp);
}



function stageNews(p,fx){
var cur=p.cur,comp=cur&&cur.comps[fx.comp],R=Tr(),w=null;
if(!comp||comp.type==='series')return null;
cur.windows.forEach(function(x){if(x.id===fx.window)w=x;});
if(w&&w.left)return null;
var T=comp.type==='event'?comp.t:null;
if(comp.type==='event'? !(T&&R&&T.stages.some(function(s){return s.kind==='ko';})): !(comp.ko&&(comp.type==='cup'||(w&&w.ko))))return null;
var name=compName(p,fx.comp),nx=cur.queue[0];
var stageWord=function(ko){return ko==='final'?'final':ko==='qf'?'quarter-final':ko==='q1'?'Qualifier 1':ko==='q2'?'Qualifier 2':ko==='elim'?'Eliminator':'semi-final';};
if(nx&&nx.comp===fx.comp){
if(!nx.ko||nx.ko===fx.ko)return null;
var st=stageWord(nx.ko);

if(fx.ko==='q1'&&nx.ko==='q2')return{kind:'through',comp:name,stage:st,why:null,text:'Qualifier 1 lost, but the top two get a second chance: Qualifier 2 next in the '+name+'.'};
if(nx.ko==='q1'||nx.ko==='elim')return{kind:'through',comp:name,stage:st,why:null,text:'Into the playoffs of the '+name+': the '+st+' next.'};
return{kind:'through',comp:name,stage:st,why:null,text:(nx.ko==='final'?'Into the final of the ':'Through to the '+st+' of the ')+name+'.'};
}
var champ=T?T.champion:comp.champion,alive=T? !T.done&&R.alive(T,fx.team):koStillIn(comp,fx.team);
if(champ===fx.team||alive)return null;
var why=null;
if(fx.ko)why='lost the '+stageWord(fx.ko);
else if(T&&fx.group&&T.groups[fx.group]){
var G=T.groups[fx.group],rows=R.table(T,fx.group),me=null,cut=rows[(G.adv||2)-1];
rows.forEach(function(r){if(r.ref===fx.team)me=r;});
var gl=G.label==='THE LEAGUE'?'the league':titleCase(G.label).replace(/ · /g,' ');
if(me)why=ordinal(me.rank)+' in '+gl+(cut&&cut.ref!==fx.team&&cut.pts===me.pts?', on net run rate':'');
}else if(!T&&comp.table){
var teams=comp.type==='cup'?comp.groups[cupGroupOf(comp,fx.team)]:null,list=standingsOf(comp,teams||undefined),rank=0;
list.forEach(function(s,k){if(s.ref===fx.team)rank=k+1;});
if(rank)why=ordinal(rank)+(teams?' in the group':' in the table');
}
return{kind:'out',comp:name,stage:fx.ko?stageWord(fx.ko):null,why:why,text:'Out of the '+name+(why?': '+why:'')+'.'};
}

function noteExit(p,sn){
if(!sn||sn.kind!=='out'|| !p.cur||sn.told)return;
if(!Array.isArray(p.cur.exits))p.cur.exits=[];
p.cur.exits.push({comp:sn.comp,text:sn.text});
if(p.cur.exits.length>8)p.cur.exits.splice(0,p.cur.exits.length-8);
}




var RACE_B=null;
function raceOn(){var R=TC.ProRace;return R&&typeof R.qual==='function'?R:null;}
function raceBefore(p,fx){var R=raceOn();try{return R?R.qual(p,fx):null;}catch(e){return null;}}
function raceAfter(p,fx,prog){
var R=raceOn(),comp=p.cur&&p.cur.comps?p.cur.comps[fx.comp]:null,b=RACE_B;
RACE_B=null;
if(!R)return prog;
if(!prog){try{prog=R.after(p,fx,b)||null;}catch(e){prog=null;}}
else if(prog.kind==='out'&&comp&&comp.qx&& !fx.ko)prog.told=1;
return prog;
}
function raceElsewhere(p,fx){var R=raceOn();try{return R?R.elsewhere(p,fx):null;}catch(e){return null;}}






function venueMeta(id){
var V=TC.Stadium&&Array.isArray(TC.Stadium.VENUES)?TC.Stadium.VENUES:null,m=null;
if(V)V.forEach(function(v){if(v&&v.id===id)m=v;});
return m;
}
function groundName(id){var m=venueMeta(id),G=PD().HOME_GROUNDS;return m?m.name:(G&&G.names[id])||id;}

function homeGround(code,level,format,salt){
var G=PD().HOME_GROUNDS&&PD().HOME_GROUNDS[code];
if(!G)return null;
if(level==='international'&&TC.GroundHomes)G=TC.GroundHomes.nation(code)||G;
var pick=level==='international'?(format==='TEST'?G.test:G.intl):level==='club'?G.club:level==='school'?G.school:G.dom;
var leg=level==='international'&&TC.GroundHomes&&Array.isArray(pick)? /^(.*):g(\d+)$/.exec(salt):null;
if(leg)pick=TC.GroundHomes.tour(pick,leg[1],+leg[2]);
if(Array.isArray(pick))pick=pick.length?pick[hash(salt)%pick.length]:null;
if(pick&&TC.Stadium&&Array.isArray(TC.Stadium.VENUES)&& !venueMeta(pick))return null;
return pick||null;
}

function pitchAt(code,gid,format){return(TC.GroundHomes&&TC.GroundHomes.pitch(code,gid,format))||undefined;}

function bigGround(code){var N=TC.GroundHomes?TC.GroundHomes.nation(code):null;return N&&venueMeta(N.final)?N.final:null;}
function neutralGround(salt,format){
var G=PD().HOME_GROUNDS,list=(G&&G.neutralFinal)||['grand'];

if(format==='TEST')list=list.filter(function(id){return((G&&G.nightOnly)||[]).indexOf(id)<0;});
if(!list.length)list=['grand'];
var pick=list[hash(salt)%list.length];
return TC.Stadium&&Array.isArray(TC.Stadium.VENUES)&& !venueMeta(pick)?'grand':pick;
}
function withGround(v){
var m=venueMeta(v.stadium);
v.ground=m?{id:m.id,name:m.name,kind:m.kind||null,capacity:m.capacity||null,time:m.time||null,
pitch:m.pitch?clone(m.pitch):null,country:m.country||null,blurb:m.blurb||null}
:{id:v.stadium,name:groundName(v.stadium),kind:null,capacity:null,time:null,pitch:null,country:null,blurb:null};
return v;
}




function gCity(n,gid,city){
var its=TC.GroundHomes?TC.GroundHomes.city(gid):null;
if(its)return its;
if(!n|| !Array.isArray(n.cities)|| !n.cities.length|| !gid||gid==='grand'||gid==='docks'||gid==='westville')return city;
return n.cities[hash(n.code+':ground:'+gid)%n.cities.length];
}
function venueFor(p,fx){
var home=fx.home?teamInfo(fx.team,p):teamInfo(fx.opp,p),n,gid,half=hash(fx.key+':ground')%2===0;

if(fx.level==='u19'){
var yc=p.cur&&p.cur.comps[fx.comp],yT=yc&&yc.t,yh=PD().nation(yT&&yT.host?yT.host:String(home?home.ref:fx.team).split(':')[1])||nationOf(p);
var ycity=yh.cities[hash(fx.key)%yh.cities.length];
gid=homeGround(yh.code,fx.ko?'international':'domestic',fx.format,fx.key);
if(gid&&gid!=='grand'&&gid!=='docks'&&gid!=='westville'){ycity=gCity(yh,gid,ycity);return withGround({name:groundName(gid)+', '+ycity,city:ycity,stadium:gid,host:yh.code,neutral:yh.code!==p.nation,pitchOf:fx.ko?pitchAt(yh.code,gid,fx.format):undefined});}
return withGround({name:ycity+(fx.ko?' International Stadium':' Oval'),city:ycity,stadium:gid||(fx.ko?'grand':'docks'),host:yh.code,neutral:yh.code!==p.nation});
}
if(fx.ev){


var ec=p.cur&&p.cur.comps[fx.comp],T=ec&&ec.t,hn=T&&T.host?PD().nation(T.host):null;
if(!hn){
gid=neutralGround(fx.key,fx.format);
var nc=PD().NATIONS[hash(fx.key+':neutral')%PD().NATIONS.length],ncity=nc.cities[hash(fx.key)%nc.cities.length];
ncity=gCity(nc,gid,ncity);
return withGround({name:groundName(gid)+', '+ncity,city:ncity,stadium:gid,host:nc.code,neutral:true});
}
var ecity=hn.cities[hash(fx.key)%hn.cities.length];
gid=fx.ko==='final'?bigGround(hn.code)||homeGround(hn.code,'international',fx.format,hn.code+':final')||neutralGround(fx.key,fx.format)
:homeGround(hn.code,'international',fx.format,fx.key)||'grand';
ecity=gCity(hn,gid,ecity);
return withGround({name:(gid==='grand'?ecity+' International Stadium':groundName(gid)+', '+ecity),city:ecity,stadium:gid,host:hn.code,
neutral:hn.code!==p.nation,pitchOf:pitchAt(hn.code,gid,fx.format)});
}
if(fx.compId==='t20wc'){
var host=PD().NATIONS[hash('wchost:'+p.season)%PD().NATIONS.length];
var city=host.cities[hash(fx.key)%host.cities.length];
gid=fx.ko==='final'?neutralGround(fx.key,fx.format):homeGround(host.code,'international','T20',fx.key)||'grand';
city=gCity(host,gid,city);
return withGround({name:(gid==='grand'?city+' International Stadium':groundName(gid)+', '+city),city:city,stadium:gid,host:host.code,
neutral:fx.ko==='final',pitchOf:fx.ko==='final'?undefined:pitchAt(host.code,gid,'T20')});
}
if(home.kind==='nat'||home.kind==='natA'){
n=PD().nation(home.id);
var ct=n.cities[hash(fx.key)%n.cities.length];
if(home.kind==='natA')return withGround({name:ct+' Cricket Club',city:ct,stadium:homeGround(home.id,'domestic',fx.format,fx.key)||'docks'});
gid=homeGround(home.id,'international',fx.format,fx.key);
if(gid&&gid!=='grand'&&gid!=='docks'&&gid!=='westville'){ct=gCity(n,gid,ct);return withGround({name:groundName(gid)+', '+ct,city:ct,stadium:gid,host:TC.GroundHomes?TC.GroundHomes.country(gid,n.code)||undefined:undefined,pitchOf:pitchAt(n.code,gid,fx.format)});}
return withGround({name:ct+' International Stadium',city:ct,
stadium:gid||(fx.format==='T20'&&hash(fx.key+'n')%3===0?'docks':'grand')});
}


if(home.kind==='sch')return withGround({name:home.ground,city:null,stadium:homeGround(p.nation,'school',fx.format,fx.key)||homeGround(p.nation,'club',fx.format,fx.key)||home.stadium||'westville',school:true});
var fr=home.kind==='tpl'||home.kind==='ofl'||home.kind==='lg';
var nat=fr?(home.host?home.host.code:null):home.kind==='club'?p.nation:home.nation;
if(fx.ko==='final'&&fx.level!=='club'){

gid=fr?neutralGround(fx.key,fx.format):homeGround(nat,'domestic',fx.format,fx.key)||'grand';
return withGround({name:gid==='grand'?home.ground:groundName(gid)+(home.city?', '+home.city:''),city:home.city,stadium:gid,
host:home.host?home.host.code:null});
}

var own=TC.GroundHomes?TC.GroundHomes.at(home,fx.key,fx.format):null;
if(own)return withGround({name:groundName(own.id)+', '+own.city,city:own.city,stadium:own.id,host:TC.GroundHomes.country(own.id,home.host?home.host.code:home.nation)||(home.host?home.host.code:null),
pitchOf:TC.GroundHomes.fourDay(home,fx.format,half?homeGround(nat,'domestic',fx.format,fx.key):null)||undefined});
gid=half?homeGround(nat,home.kind==='club'?'club':'domestic',fx.format,fx.key):null;
if(gid)return withGround({name:groundName(gid)+(home.city?', '+home.city:''),city:home.city,stadium:gid,
host:home.host?home.host.code:null,homeOf:home.name});
if(fr)return withGround({name:home.ground+(home.city?', '+home.city:''),city:home.city,stadium:home.stadium,
host:home.host?home.host.code:null});
return withGround({name:home.ground,city:home.city,stadium:home.stadium});
}
function formatLabelOf(level,format){
if(level==='school')return format==='TEST'?'Big Match':format==='ODI'?'50-over':format;
if(level==='A')return format==='TEST'?'Four-day':format==='ODI'?'One-day':format;
if(level==='u19')return format==='TEST'?'Youth Test':'Youth ODI';
if(format==='TEST')return level==='international'?'Test':'First-class';
return level==='international'?(format==='T20'?'T20I':'ODI'):format;
}

function schoolStartFx(fx){return!!fx&&fx.compId==='sch'&&typeof fx.round==='number'&&fx.round>=0&&fx.round<TUNE.schoolStart.rounds;}




function schoolStart(p,fx,teamA,teamB,pos){
var T=TUNE.schoolStart;
if(!schoolStartFx(fx)|| !teamA|| !teamB)return false;
var by=Array.isArray(T.easeBy)&&typeof T.easeBy[fx.round]==='number'?T.easeBy[fx.round]:T.ease;
var low=function(r,k,by){if(r&&typeof r[k]==='number')r[k]=Math.max(10,Math.round(r[k]-by));};
(teamB.players||[]).forEach(function(pl){if(pl&&pl.ratings)Object.keys(pl.ratings).forEach(function(k){low(pl.ratings,k,by);});});
if(pos>1)(teamA.players||[]).slice(0,pos-1).forEach(function(pl){
if(!pl||pl.isPlayer||(p&&pl.id===p.id)|| !pl.ratings)return;
(PD().BAT_KEYS||[]).forEach(function(k){low(pl.ratings,k,T.topOrder);});
if(T.dash)pl.dash=T.dash;
});
teamB.eased=by;
return true;
}

function firstMatchOf(p){return!!(p&&p.stats)&&num(p.stats.matches,0)===0;}
function eventFor(p,fx){
var c=PD().COMPETITIONS[fx.compId],F=PD().FORMATS[fx.format],test=fx.format==='TEST';


var absent=absentFor(p,fx);
var pos=absent?null:battingPosition(p,fx.level,fx.team),quota=absent?0:bowlingQuota(p,fx.level,fx.format);
var teamA=squad(p,fx.team,{withPlayer: !absent,position:pos,quota:quota,format:fx.format});
var teamB=squad(p,fx.opp,{withPlayer:false,format:fx.format});
schoolStart(p,fx,teamA,teamB,absent?null:pos);
var venue=venueFor(p,fx),me=teamInfo(fx.team,p),opp=teamInfo(fx.opp,p);
var clk=clockFor(p,fx,venue);
var cname=fx.ev?c.name:fx.compId==='nt20'?nationOf(p).name+' T20 Championship'
:fx.compId==='atour'?nationOf(p).name+' A tour':fx.compId==='t20wc'?c.name
:fx.compId==='aser'?(fx.home?opp.name+' tour of '+me.name:me.name+' tour of '+opp.name)
:fx.compId==='fc'?fcLg(p).name
:fx.compId==='sch'||fx.compId==='dcup'||fx.compId==='odc'?nationOf(p).name+' '+c.name
:fx.level==='u19'?(fx.home?opp.name+' tour of '+nationOf(p).name:me.name+' tour of '+(PD().nation(opp.id)||nationOf(p)).name)+' · '+c.short
:c.level==='international'?(fx.home?opp.name+' tour of '+me.name:me.name+' tour of '+opp.name)+' · '+c.short
:clubLg(p,fx.compId,c).name;
var seed=hash(p.id+':'+fx.key)>>>0,capc=absent?null:captainCfg(p,fx),evi=eventInfo(p,fx);
var out={
key:fx.key,competition:{id:fx.compId,name:cname,short:clubLg(p,fx.compId,c).short},level:fx.level,format:fx.format,
formatLabel:formatLabelOf(fx.level,fx.format),days:test?fxDays(fx,c):null,
stage:fx.stage,round:fx.round,knockout:fx.ko,home:fx.home,window:fx.window,
team:me,opponent:opp,venue:venue,battingPosition:pos,bowlingQuota:quota,spell:null,
host:venue.host||(me.host?me.host.code:null),
title:(fx.home?me.name+' v '+opp.name:opp.name+' v '+me.name),
matchConfig:{
format:fx.format,overs:test?null:F.overs,maxOversPerBowler:test?null:F.maxOversPerBowler,teamA:teamA,teamB:teamB,
playerId:absent?null:p.id,seed:seed,venue:venue.stadium,venueName:venue.name,eventKey:fx.key,


home:typeof fx.home==='boolean'&& !fx.ev&&fx.comp!=='wc'&& !venue.neutral?(fx.home?'A':'B'):null,
pitch:venue.ground&&venue.ground.pitch?clone(venue.ground.pitch):null,
playerPosition:pos,playerQuota:quota,knockout:fx.ko||null,competition:fx.compId,level:fx.level,




soLive: !test&& !absent?soRole(p):null,tieSO: !test,


tie: !test&&TC.Comp&&TC.Comp.tieRule?{rule:TC.Comp.tieRule({comp:fx.compId,nation:tieNation(me,opp),ko: !!fx.ko,format:fx.format}),name:cname,
top:fx.ko?topSide(p.cur&&p.cur.comps?p.cur.comps[fx.comp]:null,fx.team,fx.opp):null}:null,
playerForm:p.form,days:test?fxDays(fx,c):undefined,

rival:absent?null:storyRival(p,teamB,fx),farewell:absent?false:storyFarewell(p,fx),

scout:absent?null:storyScout(p),

conditions:weatherFor(p,fx,venue,test?fxDays(fx,c):undefined,clk,fx.ev?null:fx.home?{host:teamA,visitors:teamB,name:me.name}:{host:teamB,visitors:teamA,name:opp.name}),


event:evi,
captain:capc,

difficulty:proDifficulty(p.difficulty)
},
event:evi?clone(evi):null,
captain: !!capc,

when:fixtureWhen(p,fx,clk),clock:clk
};


if(!test&&fx.level!=='school'&&TC.Rain&&TC.Rain.eligible({format:fx.format,level:fx.level})){
var rwk=null,Cm=TC.Comp;
try{rwk=fxWeek(p,fx);}catch(eW){rwk=null;}
out.matchConfig.rain={host:weatherCountry(p,fx,venue)||p.nation,month:Cm&&typeof Cm.monthOfWeek==='function'&&rwk?Cm.monthOfWeek(rwk):0};
}



var spc=fixtureSpecial(p,fx);
if(spc){out.special=spc;out.matchConfig.special=clone(spc);}

if(!absent&& !test&&xr('actDeath',p,fx.format,null,false))out.matchConfig.playerDeath=true;

if(out.matchConfig.conditions&& !absent)out.matchConfig.playerFam=famCount(p,out.matchConfig.conditions);

var pn=fx.level==='A'?'The national selectors watch the A tour: strong A cricket raises your case.':pathNote(p);
if(pn)out.note=pn;
if(fx.compId==='fc'&&fx.ko&& !out.note)out.note=fcRule();

var ta=batRow(p,fx.team);
if(batLive(ta)&& !absent){
out.batTrial={n:ta.trial.n+1,of:ta.trial.of,pos:ta.pos};
if(!out.note)out.note='A batting trial at '+(BAT.word[ta.want]||'the top')+': match '+(ta.trial.n+1)+' of '+ta.trial.of+'. Runs make it stick.';
}

var hurt= !absent?formOut(p):null;
if(hurt&&hurt.injury){out.through=true;out.note='Carrying a '+String(hurt.injury.label).toLowerCase()+ownW('. Strapped up, {own.he} plays: it is the ',p)+bigName(p,fx)+'.';}

if(absent){
out.absent=absent;
out.note=absent.reason==='injury'?'Out injured ('+String(absent.injury.label).toLowerCase()+'): '+(absent.left>1?'misses this one and '+(absent.left-1)+' more.':ownW('misses this one, then {own.he} is fit.',p))+' Rehab on the hub.'
:absent.reason==='rotated'||absent.reason==='rested'?absent.text
:'Not picked for the rest of this series: '+(absent.text||ownW('the selectors went with the man who replaced {own.him}.',p));
impactCfg(p,fx,out);
return finishEvent(p,out);
}

if(fx.sel&&fx.sel.key===fx.key)selApply(p,fx,out.matchConfig.teamA);

var tz=fx.toss&&fx.toss.key===fx.key?fx.toss:null;
if(tz){out.matchConfig.tossWinner=tz.winner;out.matchConfig.battingFirst=tz.battingFirst;out.toss=clone(tz);}




else if(!capc&&firstMatchOf(p)){out.matchConfig.tossWinner='A';out.matchConfig.battingFirst='A';out.firstBat=true;}
var np=applyOrder(p,fx,out.matchConfig.teamA);
if(np){out.matchConfig.playerPosition=np;out.battingPosition=np;}
impactCfg(p,fx,out);
var done=finishEvent(p,out);
applyPlan(p,fx,done,capc);
return done;
}








function benchFor(p,ref,format,xi){
var info=typeof ref==='string'?teamInfo(ref,p):ref,out=[],inXi={};
if(!info||info.kind==='sch'||info.kind==='u19')return out;
(xi||[]).forEach(function(pl){if(pl)inXi[pl.id]=1;});
var Wd=TC.World;
if(worldOn(p)&&typeof Wd.player==='function'){
var ids=[];
try{
if(info.kind==='nat')ids=(Wd.list({nation:info.id,status:'active',sort:'ovr',limit:60}).rows||[]).map(function(r){return r.id;});
else if(info.kind!=='natA')ids=Wd.roster(info.ref)||[];
}catch(e){ids=[];}
ids.forEach(function(id){
if(inXi[id])return;
var v=Wd.player(id);
if(!v||v.you||v.status!=='active'|| !v.ratings||(info.kind==='nat'&& !v.squad))return;
var st=PD().STYLES[v.style]||PD().STYLES.medium;
var row={id:id,name:v.name,short:v.short,role:v.role,style:st.id||v.style,bowl:bowls(v.role)?st.type:null,quota:0,ratings:clone(v.ratings),
look:v.look,seed:hash(id),keeper: !!v.keeper,bat:v.bat,arm:v.arm,age:v.age,form:v.form,nation:v.nation,world:true};
if(v.g==='f')row.g='f';
if(v.real){row.real=true;row.realId=v.realId;row.star= !!v.star;}
out.push(row);
});
return out;
}
if(info.kind==='nat'||info.kind==='natA')return out;
var season=p.season,m=teamMean(info),used={},bi={};
(xi||[]).forEach(function(pl){if(pl)used[pl.short]=true;});
for(var k in info)bi[k]=info[k];
bi.ref=info.ref+'~bench';
for(var i=0;i<SLOTS.length;i++){var r=aiPlayer(bi,i,season,m,used,womenOf(p)?'f':'');if(!inXi[r.id])out.push(r);}
return out;
}




var IMPACT_PLAY={on:true};
function impactCfg(p,fx,out){
var R=IRule(),mc=out&&out.matchConfig;
if(!R|| !IMPACT_PLAY.on|| !mc|| !mc.teamA|| !mc.teamB||fx.format!=='T20')return;
var g=womenOf(p)?'f':'';
var imp=R.applies({competition:fx.compId,g:g,format:fx.format,overs:mc.overs});
var des= !imp&&R.designated({competition:fx.compId,g:g,format:fx.format});
if(!imp&& !des)return;
var host=R.hostOf(fx.compId),cap=R.capOf(fx.compId),bench={},dz={},anyD=false;
var sides={A:[mc.teamA,fx.team],B:[mc.teamB,fx.opp]};
['A','B'].forEach(function(s){
var T=sides[s][0],rows;
try{rows=benchFor(p,sides[s][1],fx.format,T.players)||[];}catch(e){rows=[];}
var xi=T.players.map(function(pl){return R.rowOf(pl,{host:host});});
var osIn=xi.filter(function(r){return r.os;}).length;
var cand=rows.map(function(pl){var r=R.rowOf(pl,{host:host});r.pl=pl;return r;});
if(imp){bench[s]=R.pickBench(cand,{cap:cap,osInXi:osIn}).map(function(r){return clone(r.pl);});return;}
var d=R.desig(xi,cand,{cap:cap});
if(!d)return;
var bRow=null,fRow=null;
cand.forEach(function(r){if(r.id===d.bat)bRow=r.pl;if(r.id===d.field)fRow=r.pl;});
if(bRow&&fRow){dz[s]={outId:d.outId,batRow:clone(bRow),fieldRow:clone(fRow)};anyD=true;}
});
if(imp)mc.impact={cap:cap,host:host,bench:bench,protect:mc.playerId!==null&&mc.playerId!==undefined?[mc.playerId]:[]};
else if(anyD)mc.desig=dz;
if(imp||anyD)out.rule=imp?'impact':'desig';
if(imp)impactMe(p,fx,out,R);

if((imp||anyD)&& !out.note)out.note= !imp?R.WORDS.desigLine:out.impactMe==='bat'?R.WORDS.meDayBat:out.impactMe==='bowl'?R.WORDS.meDayBowl:R.WORDS.ruleLine;
}




function impactMe(p,fx,out,R){
var mc=out.matchConfig;
if(out.absent||out.captain||mc.playerId===null||mc.playerId===undefined)return;
var mrow=null,mpos= -1;
mc.teamA.players.forEach(function(pl,i){if(pl.isPlayer||pl.id===mc.playerId){mrow=pl;mpos=i;}});
var mrole=R.meRole(mrow,{quota:out.bowlingQuota,captain: !!(mrow&&mrow.captain)});
out.impactMe=null;
if(mrole&&rngFor(p.id+':'+fx.key+':impact-me')()<R.RULE.me){mc.impact.me={role:mrole,pos:mpos};out.impactMe=mrole;}
}

function selApply(p,fx,team){
var Sx=TC.ProSelect;
if(!Sx||typeof Sx.apply!=='function'|| !team|| !Array.isArray(team.players)|| !fx.sel.sw|| !fx.sel.sw.length)return;
try{
if(!Sx.apply(p,fx,team,benchFor(p,fx.team,fx.format,team.players)))return;
squadQuotas(team,fx.format);
if(team.real||team.world)realQuotas(team,fx.format);
}catch(e){}
}
function finishEvent(p,out){



out.matchConfig.playerMods=playerModsFor(p,out.matchConfig.teamA);
return out;
}





var MOD_LIM=[0.85,1.15],SIM_LIM=6;
function playerModsFor(p,team){
var out={bat:{},bowl:{},field:{},sim:{bat:0,bowl:0},src:{}},any=false;
[['economy',TC.ProEconomy],['form',TC.ProForm]].forEach(function(pv){
var M=pv[1],m=null;
if(!M||typeof M.matchMods!=='function')return;
try{m=M.matchMods(p);}catch(e){m=null;}
if(!isObj(m))return;
out.src[pv[0]]=clone(m);
['bat','bowl','field'].forEach(function(sec){
var s=m[sec];
if(!isObj(s))return;
for(var k in s){
var v=s[k];
if(typeof v!=='number'|| !isFinite(v)||v<=0||v===1)continue;
out[sec][k]=(out[sec][k]||1)*v;
any=true;
}
});
if(isObj(m.sim)){
out.sim.bat+=num(m.sim.bat,0);out.sim.bowl+=num(m.sim.bowl,0);
if(num(m.sim.bat,0)||num(m.sim.bowl,0))any=true;
}
});
['bat','bowl','field'].forEach(function(sec){for(var k in out[sec])out[sec][k]=Math.round(clamp(out[sec][k],MOD_LIM[0],MOD_LIM[1])*1e4)/1e4;});
out.sim.bat=round2(clamp(out.sim.bat,-SIM_LIM,SIM_LIM));out.sim.bowl=round2(clamp(out.sim.bowl,-SIM_LIM,SIM_LIM));
var row=null;
if(team&&Array.isArray(team.players))team.players.forEach(function(pl){if(pl&&(pl.isPlayer||pl.id===p.id))row=pl;});
if(row){
var R=row.ratings;
if(isObj(R)){
for(var bk in out.bowl)if(typeof R[bk]==='number')R[bk]=clamp(Math.round(R[bk]*out.bowl[bk]),1,99);
for(var fk in out.field)if(typeof R[fk]==='number')R[fk]=clamp(Math.round(R[fk]*out.field[fk]),1,99);
}
if(TC.ProEconomy&&typeof TC.ProEconomy.batLook==='function'){
try{var bl=TC.ProEconomy.batLook(p);if(bl)row.batKit=bl;}catch(e){}
}


if(TC.Legend&&typeof TC.Legend.matchCfg==='function'){try{var lgc=TC.Legend.matchCfg(p);if(lgc)row.legend=lgc;}catch(eL){}}

if(TC.ProEasier){var ez=TC.ProEasier.matchCfg(p);if(ez!==null)row.easier=ez;}
}
return any?out:null;
}





function eventInfo(p,fx){
if(!fx|| !fx.ev||fx.level==='u19')return null;
var comp=p.cur&&p.cur.comps[fx.comp],T=comp&&comp.t,R=Tr();
if(!T|| !R)return null;
var se=R.stadiumEvent(T,fx.tk),tro=R.trophy(T.id);
if(!se)return null;
return{kind:se.kind,final:se.final,stage:se.stage,nations:se.nations,teams:se.teams,title:se.title,
id:T.id,name:T.name,short:T.short,format:T.format,season:T.season,host:T.host||null,label:fx.stage,
semi:fx.ko==='semi',knockout: !!fx.ko,group:fx.group||null,tier:T.tier,
trophy:tro?{name:tro.name,shape:tro.shape,metal:tro.metal,accent:tro.accent}:null};
}





function trophyLift(p,fm,o){
o=o||{};
var fx=null,rep=o.report||null;
if(rep&&rep.event){
fx=rep.event;
if(!(rep.won&&fx.knockout==='final'))return null;
}else{
fx=p&&p.cur&&p.cur.queue[0];
var key=fm?(fm.eventKey||(fm.config&&fm.config.eventKey)):null;
if(!fx||(key&&key!==fx.key)||fx.ko!=='final'|| !fm|| !fm.result)return null;
var ext=extract(fm,p);
if(!ext.won)return null;
}
var side=fm&&fm.teams?sideOf(fm,p.id):'A',T=fm&&fm.teams?fm.teams[side]:null,cap=null;
if(T&&Array.isArray(T.players)){
T.players.forEach(function(pl,i){if(!cap&&(pl.captain||i===T.captain))cap=pl;});
}
var ev=fm&&fm.event?fm.event:(fx.ev?eventInfo(p,fx):null)||(rep&&rep.eventInfo)||null;
var info=teamInfo(fx.team&&fx.team.ref?fx.team.ref:fx.team,p)||{},cid=fx.compId||fx.competition,c=PD().COMPETITIONS[cid]||{};
var title=ev?ev.title.replace(/ FINAL$/,''):(cid==='nt20'?nationOf(p).name+' T20 Championship':cid==='fc'?fcLg(p).name:cid==='dcup'||cid==='odc'?nationOf(p).name+' '+c.name:clubLg(p,cid,c).name||'Champions').toUpperCase()+' CHAMPIONS';


var lgT= !ev&&c.lg&&TC.LeagueWorld&&typeof TC.LeagueWorld.trophy==='function'?TC.LeagueWorld.trophy(cid):null;


var sto=null,oppI=fx.opp?teamInfo(fx.opp,p):null;
try{
sto=TC.ProTitles&&typeof TC.ProTitles.story==='function'&&cid?TC.ProTitles.story(p,{comp:cid,season:p.season,winner:info.name||'',
opp:oppI?oppI.short:null,oppName:oppI?oppI.name:null}):null;
}catch(eS){sto=null;}
return{title:title,story:sto?sto.line:null,storyKind:sto?sto.kind:null,trophy:ev&&ev.trophy?ev.trophy.shape||null:lgT?lgT.shape:null,say:lgT&&lgT.say?lgT.say:null,event:ev?clone(ev):null,compId:cid||null,level:c.level||fx.level||null,
winner:{ref:info.ref||null,code:info.code||null,name:info.name||'',short:info.short||''},
captain:cap?{id:cap.id,name:cap.name,you: !!(cap.isPlayer||cap.id===p.id)}:null,
you:true,youCaptain: !!(cap&&(cap.isPlayer||cap.id===p.id)),season:p.season};
}

function captainCfg(p,fx){
var Cp=TC.ProCaptain;
if(!Cp||typeof Cp.matchConfig!=='function')return null;
try{return Cp.matchConfig(p,fx);}catch(e){return null;}
}

function applyOrder(p,fx,team){
var Cp=TC.ProCaptain;
if(!Cp||typeof Cp.applyOrder!=='function'|| !team)return null;
try{return Cp.applyOrder(p,fx,team)||null;}catch(e){return null;}
}

function weatherCountry(p,fx,venue){
if(venue&&venue.host)return venue.host;
var home=teamInfo(fx.home?fx.team:fx.opp,p);
if(home&&(home.kind==='tpl'||home.kind==='ofl'||home.kind==='lg'))return home.host?home.host.code:null;
return home&&home.nation?home.nation:p.nation;
}




function weatherFor(p,fx,venue,days,clock,hosts){
var Cd=TC.Conditions;
if(!Cd||typeof Cd.make!=='function')return null;
try{
return Cd.make({seed:hash(p.id+':'+fx.key+':sky')>>>0,venue:venue&&venue.ground?venue.ground:null,pitchOf:(venue&&venue.pitchOf)||null,
country:weatherCountry(p,fx,venue),format:fx.format,days:days,time:clock&&clock.time?clock.time:undefined,
host:hosts?hosts.host:null,visitors:hosts?hosts.visitors:null,hostName:hosts?hosts.name:null});
}catch(e){return null;}
}




var FAM_CAMP=2,FAM_MAX=99;
function famOf(cond){var Cd=TC.Conditions;try{return cond&&Cd&&typeof Cd.family==='function'?Cd.family(cond):null;}catch(e){return null;}}
function famCount(p,cond){var F=famOf(cond);return F&&p&&p.condFam&&typeof p.condFam==='object'?(p.condFam[F.id]|0):0;}
function famAdd(p,id,n){
if(!p||(id!=='seam'&&id!=='spin'&&id!=='pace'&&id!=='slow'))return 0;
if(!p.condFam||typeof p.condFam!=='object')p.condFam={};
p.condFam[id]=Math.min(FAM_MAX,(p.condFam[id]|0)+Math.max(0,n|0));
return p.condFam[id];
}
function famAfter(p,fm){var F=famOf(fm&&fm.conditions);if(F)famAdd(p,F.id,1);}







function clockFor(p,fx,venue){
var K=TC.Clock;
if(!K|| !p|| !fx|| !fx.format)return null;
try{
var c=PD().COMPETITIONS[fx.compId]||{};
return K.plan({format:fx.format,level:fx.level,compId:fx.compId,key:fx.key,special:fixtureSpecial(p,fx),
venue:venue&&venue.ground?venue.ground:venue?venue.stadium:null,country:weatherCountry(p,fx,venue),
days:fx.format==='TEST'?fxDays(fx,c):undefined});
}catch(e){return null;}
}

function fxMeta(fx){
if(fx.format)return{format:fx.format,level:fx.level,compId:fx.compId};
var c=fx.comp?PD().COMPETITIONS[fx.comp]:null;
return{format:c?c.format:null,level:c?c.level:null,compId:fx.comp||null};
}




function fixtureWhen(p,fx,clock){
var C=Cal(),K=TC.Clock;
if(!C|| !K|| !p|| !p.cur|| !fx)return null;
try{
var wk=fxWeek(p,fx);
if(!wk)return null;
var m=fxMeta(fx),season=p.cur.season||p.season;
var off=fixtureDay(p,fx,m,season);
var d=C.dateOf(wk,off),dw=K.dow(season,d.doy);
var out={week:wk,day:off,dow:dw,date:d.label,label:dw+' '+d.label,start:null,kind:null,word:null,ball:null};
if(clock){out.start=K.hhmm(clock.start);out.kind=clock.kind;out.word=clock.word;out.ball=clock.ball;}
out.line=K.line({dow:dw,date:d.label,plan:clock||null});
return out;
}catch(e){return null;}
}
function storyRival(p,teamB,fx){
var St=TC.ProStories;
if(!St||typeof St.rivalFor!=='function')return null;
try{return St.rivalFor(p,teamB,fx);}catch(e){return null;}
}
function storyScout(p){
var St=TC.ProStories,d=proDifficulty(p.difficulty);
if(!St||typeof St.scoutFor!=='function'||(d!=='normal'&&d!=='hard'))return null;
try{return St.scoutFor(p);}catch(e){return null;}
}
function storyFarewell(p,fx){
var St=TC.ProStories;
if(!St||typeof St.farewellFor!=='function')return false;
try{return!!St.farewellFor(p,fx);}catch(e){return false;}
}


function xr(fn,a,b,c,def){
var X=TC.ProXroads;
if(!X||typeof X[fn]!=='function')return def;
try{var r=X[fn](a,b,c);return r===undefined?def:r;}catch(e){return def;}
}


function sk(fn,a,b,c,def){
var X=TC.ProSkills;
if(!X||typeof X[fn]!=='function')return def;
try{var r=X[fn](a,b,c);return r===undefined?def:r;}catch(e){return def;}
}

function storyEdge(p){
var St=TC.ProStories,G=TC.ProGoals,g=0;

if(G&&typeof G.edge==='function'){try{g=num(G.edge(p),0);}catch(eG){g=0;}}
if(!St||typeof St.selectionEdge!=='function')return g;
try{return num(St.selectionEdge(p),0)+g;}catch(e){return g;}
}
function nextEvent(p){
if(!p|| !p.cur||p.retired||p.cur.ended)return null;
var fx=p.cur.queue[0];
return fx?eventFor(p,fx):null;
}


function rowId(row){
if(!row)return null;
if(row.player&&row.player.id!==undefined)return row.player.id;
return row.id!==undefined?row.id:row.playerId!==undefined?row.playerId:null;
}
function rowIsYou(row,pid){return!!row&&(rowId(row)===pid|| !!(row.player&&row.player.isPlayer)|| !!row.isPlayer);}
function inningsList(fm){
if(fm&&Array.isArray(fm.innings))return fm.innings.filter(function(x){return!!x;});
return[];
}
function sideOf(fm,pid){
var t=fm.teams||{};
var s,i;
for(s in{A:1,B:1}){
var pl=t[s]&&t[s].players;
if(pl)for(i=0;i<pl.length;i++)if(pl[i].id===pid||pl[i].isPlayer)return s;
}
var inns=inningsList(fm);
for(i=0;i<inns.length;i++){
var bs=inns[i].batters||[];
for(var j=0;j<bs.length;j++)if(rowIsYou(bs[j],pid))return inns[i].battingSide||(i===0?'A':'B');
}
return'A';
}
function winnerSide(fm){
var r=fm.result;
if(!r)return undefined;
var w=r.winner;
if(w==='A'||w==='B')return w;
if(w===null||w===undefined||w==='tie'||w==='none')return null;
var t=fm.teams||{};
var wid=typeof w==='object'?(w.id||w.ref):w;
if(t.A&&(t.A.id===wid||t.A.ref===wid))return'A';
if(t.B&&(t.B.id===wid||t.B.ref===wid))return'B';
return null;
}



function extract(fm,p){


if(fm&&fm.result&&fm.result.soDue&&TC.FullMatch&&typeof TC.FullMatch.soSettle==='function'){try{TC.FullMatch.soSettle(fm);}catch(eSo){}}
var pid=fm.playerId||p.id,side=sideOf(fm,pid),inns=inningsList(fm);
var batInn=null,bowlInn=null,i;
var you=null,youShort=p.short,bats=[],bowls=[],catches=0,pos=null;
var kp={st:0,kc:0,by:0,inns:0};
var tm=fm.teams&&fm.teams[side]&&fm.teams[side].players;
if(tm)for(i=0;i<tm.length;i++)if(tm[i].id===pid||tm[i].isPlayer){you=tm[i];youShort=tm[i].short||youShort;}
for(i=0;i<inns.length;i++){
var inn=inns[i];
var bSide=inn.battingSide||(i===0?(fm.battingFirst||'A'):(fm.battingFirst==='B'?'A':'B'));
if(bSide===side){
batInn=inn;
for(var j=0;inn.batters&&j<inn.batters.length;j++){
var b=inn.batters[j];
if(!rowIsYou(b,pid))continue;
pos=j+1;
var came=typeof inn.nextBatIdx==='number'?(j<inn.nextBatIdx):false;
var batted=b.dnb===true?false:(b.batted===true||came||b.balls>0|| !!b.out);
if(batted){
var gr=b.ground||{};
bats.push({runs:b.runs|0,balls:b.balls|0,fours:b.fours|0,sixes:b.sixes|0,notOut: !b.out,
how:b.out?(b.out.how||'out'):'not out',out:b.out?clone(b.out):null,position:pos,
sr:b.balls?round1(b.runs*100/b.balls):0,

rotations:b.rotations|0,
ground:{threads_gap:gr.threads_gap|0,sweetly_placed:gr.sweetly_placed|0,hard_running:gr.hard_running|0},
inningsNo:(inn.inningsNo|0)+1,declared: !!inn.declared});
}
}
}else{
bowlInn=inn;
(inn.bowlers||[]).forEach(function(w){
if(!rowIsYou(w,pid))return;
if((w.balls|0)>0||(w.runs|0)>0){
bowls.push({balls:w.balls|0,runs:w.runs|0,wkts:w.wickets|0,maidens:w.maidens|0,
wides:w.wides|0,noballs:w.noballs|0,overs:U.formatOvers(w.balls|0),
econ:w.balls?round2(w.runs*6/w.balls):0,inningsNo:(inn.inningsNo|0)+1});
}
});
(inn.batters||[]).forEach(function(bt){
var o=bt.out;
if(o&&o.how==='stumped'&&(o.fielderId===pid||(o.fielderId===undefined&&o.fielder&&o.fielder===youShort)))kp.st++;
if(!o||(o.how!=='caught'&&o.how!=='caught_behind'))return;
if(o.fielderId===pid||(o.fielder&&o.fielder===youShort)){catches++;if(o.how==='caught_behind'||o.wk)kp.kc++;}
});

if(isKeeper(p)&&keptIn(fm,side,pid)){kp.inns++;kp.by+=inn.extrasDetail?num(inn.extrasDetail.byes,0)|0:0;}
}
}
var ws=winnerSide(fm),ro=runOutsOf(fm,pid),pl=playedFieldOf(fm);
return{side:side,you:you,bat:batTotal(bats),bowl:bowlTotal(bowls),bats:bats,bowls:bowls,catches:catches,keep:kp,
drops:dropsOf(fm,pid),dropsPlayed:pl.drops,catchesPlayed:pl.catches,runOuts:ro.runOuts,directHits:ro.directHits,dives:ro.dives,position:pos,winner:ws,won:ws===side,
tied:ws===null&& !!fm.result&& !fm.result.noResult&& !fm.result.abandoned&& !fm.result.drawn,drawn: !!(fm.result&&fm.result.drawn),
noResult: !!(fm.result&&(fm.result.noResult||fm.result.abandoned)),
rainTie: !!(fm.result&&fm.result.rainTie),
tieStands: !!(fm.result&&fm.result.tieStands),
superOver: !!(fm.result&&fm.result.superOver&&ws&&(!fm.result.tieBy||fm.result.tieBy==='so')),soN:fm.superOver&&Array.isArray(fm.superOver.rounds)?fm.superOver.rounds.length:0,
batInn:batInn,bowlInn:bowlInn};
}


function keepOf(fm,p,ext){
var k=ext&&ext.keep;
if(!isKeeper(p)|| !k|| !k.inns)return null;
var out={inns:k.inns,byes:k.by,stumpings:k.st,catches:k.kc,missed:0,drops:ext.drops||0};
if(TC.Keeper&&typeof TC.Keeper.missedOf==='function'){try{out.missed=Math.max(0,TC.Keeper.missedOf(fm,p.id)|0);}catch(e){}}
return out;
}

function keptIn(fm,side,pid){
var t=fm.teams&&fm.teams[side],ps=t&&t.players;
if(!ps)return false;
if(typeof t.keeper==='number'&&ps[t.keeper])return rowIsYou(ps[t.keeper],pid);
for(var i=0;i<ps.length;i++)if(ps[i].keeper&&rowIsYou(ps[i],pid))return true;
return false;
}
function batText(b){return b.runs+(b.notOut?'*':'');}

function batTotal(list){
if(!list.length)return null;
if(list.length===1)return list[0];
var t={runs:0,balls:0,fours:0,sixes:0,rotations:0,ground:{threads_gap:0,sweetly_placed:0,hard_running:0}};
list.forEach(function(b){
t.runs+=b.runs;t.balls+=b.balls;t.fours+=b.fours;t.sixes+=b.sixes;t.rotations+=b.rotations;
for(var k in t.ground)t.ground[k]+=(b.ground&&b.ground[k])|0;
});
var last=list[list.length-1];
t.notOut=last.notOut;t.how=last.how;t.out=last.out;t.position=list[0].position;
t.sr=t.balls?round1(t.runs*100/t.balls):0;
t.innings=list;t.text=list.map(batText).join(' & ');
t.best=list.reduce(function(a,b){return b.runs>a.runs||(b.runs===a.runs&&b.notOut)?b:a;},list[0]);
return t;
}
function bowlTotal(list){
if(!list.length)return null;
if(list.length===1)return list[0];
var t={balls:0,runs:0,wkts:0,maidens:0,wides:0,noballs:0};
list.forEach(function(w){for(var k in t)t[k]+=w[k]|0;});
t.overs=U.formatOvers(t.balls);
t.econ=t.balls?round2(t.runs*6/t.balls):0;
t.innings=list;t.text=list.map(function(w){return w.wkts+'/'+w.runs;}).join(' & ');
t.best=list.reduce(function(a,w){return w.wkts>a.wkts||(w.wkts===a.wkts&&w.runs<a.runs)?w:a;},list[0]);
return t;
}



function dropsOf(fm,pid){
function n(v){return typeof v==='number'&&isFinite(v)&&v>=0?Math.round(v):null;}
var v=null,f;
if(TC.Sim&&typeof TC.Sim.playerFigures==='function'&&fm.teams&&fm.teams.A&&fm.teams.A.players&&Array.isArray(fm.log)&& !fm.quick){
try{f=TC.Sim.playerFigures(fm,pid);v=f&&f.fielding?n(f.fielding.drops):null;}catch(e){v=null;}
if(v!==null)return v;
}
inningsList(fm).forEach(function(inn){
var d=isObj(inn.playerField)?n(inn.playerField.drops):null;
if(d!==null)v=(v||0)+d;
});
if(v!==null)return v;
[fm.playerFielding,fm.fielding].forEach(function(o){
if(v!==null|| !isObj(o))return;
v=n(o.drops);
if(v===null&&isObj(o[pid]))v=n(o[pid].drops);
});
if(v===null)v=n(fm.drops);
if(v!==null)return v;
var c=0;
[fm.catchLog,fm.catchChances].forEach(function(list){
if(!Array.isArray(list))return;
list.forEach(function(e){
if(!isObj(e)|| !(e.toPlayer||(pid!==undefined&&(e.fielderId===pid||e.playerId===pid))))return;
if(e.dropped===true||e.caught===false)c++;
});
});
return c;
}



function playedFieldOf(fm){
var out={drops:0,catches:0};
inningsList(fm).forEach(function(inn){
var pf=isObj(inn.playerField)?inn.playerField:null;
if(!pf|| !Array.isArray(pf.log))return;
pf.log.forEach(function(e){
if(!isObj(e)||e.auto)return;
if(e.caught)out.catches++;else out.drops++;
});
});
return out;
}



function runOutsOf(fm,pid){
var out={runOuts:0,directHits:0,dives:{made:0,out:0}},FMx=TC.FullMatch;
if(!(FMx&&typeof FMx.playerFigures==='function'&&fm.teams&&fm.teams.A&&fm.teams.A.players&&Array.isArray(fm.log)&& !fm.quick))return out;
try{
var fg=FMx.playerFigures(fm,pid),f=fg.fielding||{},dv=fg.dives||{};
out.runOuts=Math.max(0,num(f.runOuts,0)|0);out.directHits=Math.max(0,num(f.directHits,0)|0);
out.dives={made:Math.max(0,num(dv.made,0)|0),out:Math.max(0,num(dv.out,0)|0)};
}catch(e){}
return out;
}
function oversOf(inn,F){
var b=inn.balls|0;
if((inn.wickets|0)>=10)b=F.overs*6;
return Math.max(1,b)/6;
}

function potmOf(fm){
var P=fm.potm;
if(!P&&fm.result&&fm.result.noResult&&fm.result.rain)return null;
if(P){
if(typeof P==='string')return{id:P,name:P,short:P};
var id=P.id!==undefined?P.id:P.player&&P.player.id!==undefined?P.player.id:P.playerId;
return{id:id,name:P.name||(P.player&&P.player.name)||'',short:P.short||(P.player&&P.player.short)||'',
isPlayer: !!(P.isPlayer||(P.player&&P.player.isPlayer)),why:P.why||''};
}
return computePotm(fm);
}
function computePotm(fm){
var F=PD().FORMATS[fm.format]||PD().FORMATS.T20,ws=winnerSide(fm),inns=inningsList(fm),scores={},meta={};
function add(row,v,side,kind,wv){
var id=rowId(row);
if(id===null)return;
var s=scores[id]||(scores[id]={bat:0,bowl:0,field:0,runs:0,wkts:0,wktsV:0,ct:0,balls:0,given:0});
s[kind]+=v;
if(kind==='bat')s.runs+=row.runs|0;
else if(kind==='bowl'){s.wkts+=row.wickets|0;s.wktsV+=wv;s.balls+=row.balls|0;s.given+=row.runs|0;}
else s.ct+=v/6;
if(!meta[id])meta[id]={id:id,name:row.name||(row.player&&row.player.name),short:row.short||(row.player&&row.player.short),
side:side,isPlayer: !!(row.isPlayer||(row.player&&row.player.isPlayer))};
}
inns.forEach(function(inn,i){
var bSide=inn.battingSide||(i===0?'A':'B'),fSide=bSide==='A'?'B':'A';
(inn.batters||[]).forEach(function(b){
if(!b.balls&& !b.runs)return;
var sr=b.balls?b.runs*100/b.balls:0;
add(b,b.runs*(0.7+0.3*Math.min(2,sr/F.sr))+(!b.out&&b.runs>=20?5:0),bSide,'bat');
});
(inn.bowlers||[]).forEach(function(w){
if(!w.balls)return;
var ov=w.balls/6,econ=w.runs/ov;
add(w,w.wickets*(fm.format==='T10'?12:16)+(F.parEcon-econ)*ov*1.5+(w.maidens|0)*4,fSide,'bowl',w.wickets*(fm.format==='T10'?12:16));
});
var fielders={};
(inn.batters||[]).forEach(function(b){
if(b.out&&(b.out.how==='caught'||b.out.how==='caught_behind')&&(b.out.fielderId||b.out.fielder)){
var key=b.out.fielderId||b.out.fielder;
fielders[key]=(fielders[key]||0)+1;
}
});
var team=fm.teams&&fm.teams[fSide];
if(team&&team.players)team.players.forEach(function(pl){
var n=(fielders[pl.id]||0)+(fielders[pl.short]||0);
if(n)add({id:pl.id,name:pl.name,short:pl.short,isPlayer:pl.isPlayer},n*6,fSide,'field');
});
});
var best=null,bestV= -Infinity;
for(var id in scores){
var sc=scores[id],hi=Math.max(sc.bat,sc.bowl),lo=Math.min(sc.bat,sc.bowl);

var v=(hi+0.6*Math.max(0,lo)+sc.field)*(meta[id].side===ws?1.25:1);

if(v>bestV){bestV=v;best=meta[id];}
}
if(!best)return null;

var B=scores[best.id],kb=B.bat>=B.bowl?1:0.6,kw=B.bat>=B.bowl?(B.bowl>0?0.6:0):1,FMw=TC.FullMatch,mr=0,mb=0;
inns.forEach(function(inn){mr+=num(inn.runs,0);mb+=num(inn.balls,0);});
return{id:best.id,name:best.name,short:best.short,isPlayer:best.isPlayer,
why: !FMw|| !FMw.potmWhy?'':FMw.potmWhy({runs:B.runs,runsV:B.bat*kb,wkts:B.wkts,wktsV:B.wktsV*kw,tightV:(B.bowl-B.wktsV)*kw,
ct:B.ct,ctV:B.field,balls:B.balls,given:B.given,rate:mb?mr*6/mb:0},ws?(best.side===ws?'won':'lost'):'')};
}


function newLine(){


return{m:0,bat:{inns:0,no:0,runs:0,bf:0,hs:0,hsNo:false,c100:0,c50:0,ducks:0,fours:0,sixes:0,c150:0,c200:0},
bowl:{inns:0,balls:0,maidens:0,runs:0,wkts:0,bbW:0,bbR:null,w3:0,w5:0,w10:0},ct:0,dr:0,won:0,
potm:0,drawn:0,ro:0,dh:0};
}



function seed150(p){
var lines=p.stats&&isObj(p.stats.lines)?p.stats.lines:{},cnt=p.book&&isObj(p.book.cnt)?p.book.cnt:{};
var byF={};
Object.keys(lines).forEach(function(k){var f=k.split('|')[0];(byF[f]=byF[f]||[]).push(lines[k]);});
var bookN=function(bands,f){return bands.reduce(function(s,b){return s+(isObj(cnt[b])?num(cnt[b][f],0)|0:0);},0);};
var B200=['200','250','300','400','500','600','700','800','900','1000'];
Object.keys(byF).forEach(function(f){
[[150,'c150',['150'].concat(B200)],[200,'c200',B200]].forEach(function(x){
var has=byF[f].filter(function(L){return isObj(L)&&isObj(L.bat)&&num(L.bat.hs,0)>=x[0];});
has.forEach(function(L){L.bat[x[1]]=Math.max(num(L.bat[x[1]],0)|0,1);});
if(has.length===1)has[0].bat[x[1]]=Math.max(has[0].bat[x[1]],Math.min(bookN(x[2],f),num(has[0].bat.c100,0)|0));
});
});
}
function catchPct(ct,dr){return ct+dr>0?round1(ct*100/(ct+dr)):null;}


function fieldView(L){
var f={m:L.m,catches:L.ct,drops:L.dr,chances:L.ct+L.dr,catchPct:catchPct(L.ct,L.dr),runOuts:L.ro||0,directHits:L.dh||0};
if(L.st||L.km||L.by){
f.stumpings=L.st||0;f.dismissals=L.ct+(L.st||0);f.kept=L.km||0;f.byes=L.by||0;
f.perKept=L.km?round2((L.ct+(L.st||0))/L.km):null;
}
return f;
}
function bookLine(L,fig,won,potm,drawn){
L.m++;
if(won)L.won++;
if(potm)L.potm++;
if(drawn)L.drawn=(L.drawn||0)+1;
L.ct+=fig.catches;
L.dr=(L.dr||0)+(fig.drops||0);
L.ro=(L.ro||0)+(fig.runOuts||0);L.dh=(L.dh||0)+(fig.directHits||0);

if(fig.stumpings)L.st=(L.st||0)+fig.stumpings;
if(fig.keep){L.km=(L.km||0)+1;L.by=(L.by||0)+(fig.keep.byes|0);}
var bats=fig.bats||(fig.bat?[fig.bat]:[]),bowls=fig.bowls||(fig.bowl?[fig.bowl]:[]);
bats.forEach(function(b){
L.bat.inns++;
if(b.notOut)L.bat.no++;
L.bat.runs+=b.runs;L.bat.bf+=b.balls;L.bat.fours+=b.fours;L.bat.sixes+=b.sixes;
if(b.runs>L.bat.hs||(b.runs===L.bat.hs&&b.notOut&& !L.bat.hsNo)){L.bat.hs=b.runs;L.bat.hsNo=b.notOut;}
if(b.runs>=100)L.bat.c100++;else if(b.runs>=50)L.bat.c50++;
if(b.runs>=150)L.bat.c150=(L.bat.c150||0)+1;
if(b.runs>=200)L.bat.c200=(L.bat.c200||0)+1;
if(b.runs===0&& !b.notOut)L.bat.ducks++;
});
var mw=0;
bowls.forEach(function(w){
L.bowl.inns++;
L.bowl.balls+=w.balls;L.bowl.runs+=w.runs;L.bowl.wkts+=w.wkts;L.bowl.maidens+=w.maidens;
if(L.bowl.bbR===null||w.wkts>L.bowl.bbW||(w.wkts===L.bowl.bbW&&w.runs<L.bowl.bbR)){L.bowl.bbW=w.wkts;L.bowl.bbR=w.runs;}
if(w.wkts>=5)L.bowl.w5++;else if(w.wkts>=3)L.bowl.w3++;
mw+=w.wkts;
});
if(mw>=10)L.bowl.w10=(L.bowl.w10||0)+1;
}
function mergeLine(into,L){
into.m+=L.m;into.ct+=L.ct;into.dr+=L.dr||0;into.won+=L.won;into.potm+=L.potm;into.drawn=(into.drawn||0)+(L.drawn||0);
into.ro=(into.ro||0)+(L.ro||0);into.dh=(into.dh||0)+(L.dh||0);
if(L.st||L.km||L.by){into.st=(into.st||0)+(L.st||0);into.km=(into.km||0)+(L.km||0);into.by=(into.by||0)+(L.by||0);}
var a=into.bat,b=L.bat;
a.inns+=b.inns;a.no+=b.no;a.runs+=b.runs;a.bf+=b.bf;a.fours+=b.fours;a.sixes+=b.sixes;
a.c100+=b.c100;a.c50+=b.c50;a.ducks+=b.ducks;
a.c150=(a.c150||0)+(b.c150||0);a.c200=(a.c200||0)+(b.c200||0);
if(b.inns&&(b.hs>a.hs||(b.hs===a.hs&&b.hsNo&& !a.hsNo))){a.hs=b.hs;a.hsNo=b.hsNo;}
var x=into.bowl,y=L.bowl;
x.inns+=y.inns;x.balls+=y.balls;x.runs+=y.runs;x.wkts+=y.wkts;x.maidens+=y.maidens;x.w3+=y.w3;x.w5+=y.w5;
x.w10=(x.w10||0)+(y.w10||0);
if(y.bbR!==null&&(x.bbR===null||y.bbW>x.bbW||(y.bbW===x.bbW&&y.bbR<x.bbR))){x.bbW=y.bbW;x.bbR=y.bbR;}
}
function lineKey(format,level){return format+'|'+level;}
function matchKey(key,f){
var parts=key.split('|');
return(!f.format||f.format===parts[0])&&(!f.level||f.level===parts[1]);
}
function battingView(L){
var b=L.bat,outs=b.inns-b.no;
return{m:L.m,inns:b.inns,no:b.no,runs:b.runs,hs:b.hs,hsNotOut:b.hsNo,hsText:b.inns?b.hs+(b.hsNo?'*':''):'-',
avg:outs>0?round2(b.runs/outs):null,avgText:outs>0?(b.runs/outs).toFixed(2):b.inns?'-':'-',
bf:b.bf,sr:b.bf?round2(b.runs*100/b.bf):null,h100:b.c100,h50:b.c50,ducks:b.ducks,fours:b.fours,sixes:b.sixes,
h150:b.c150||0,h200:b.c200||0};
}
function bowlingView(L){
var w=L.bowl;
return{m:L.m,inns:w.inns,balls:w.balls,overs:U.formatOvers(w.balls),maidens:w.maidens,runs:w.runs,wkts:w.wkts,
bbi:w.bbR===null?'-':w.bbW+'/'+w.bbR,bbW:w.bbW,bbR:w.bbR,
avg:w.wkts?round2(w.runs/w.wkts):null,econ:w.balls?round2(w.runs*6/w.balls):null,
sr:w.wkts?round1(w.balls/w.wkts):null,w3:w.w3,w5:w.w5,w10:w.w10||0};
}




function compLineKey(comp,format,level){return String(comp||'other')+'|'+format+'|'+level;}
function matchCompKey(key,f){
var x=key.split('|');
return(!f.comp||f.comp===x[0])&&(!f.format||f.format===x[1])&&(!f.level||f.level===x[2]);
}

function subLine(into,L){
var sub=function(o,q,keys){keys.forEach(function(k){o[k]=Math.max(0,num(o[k],0)-num(q[k],0));});};
sub(into,L,['m','ct','dr','won','potm','drawn','ro','dh']);
if(L.st||L.km||L.by)sub(into,L,['st','km','by']);
sub(into.bat,L.bat,['inns','no','runs','bf','fours','sixes','c100','c50','ducks','c150','c200']);
sub(into.bowl,L.bowl,['inns','balls','runs','wkts','maidens','w3','w5','w10']);
}

function logFig(e){
var b=isObj(e.bat)?e.bat:null,bats=[];
if(b&&Array.isArray(b.inns)&&b.inns.length>1)b.inns.forEach(function(x){bats.push({runs:num(x[0],0),balls:num(x[1],0),notOut: !!x[2],fours:0,sixes:0});});
else if(b)bats.push({runs:num(b.runs,0),balls:num(b.balls,0),notOut: !!b.notOut,fours:num(b.fours,0),sixes:num(b.sixes,0)});
if(b&&bats.length>1){bats[0].fours=num(b.fours,0);bats[0].sixes=num(b.sixes,0);}
var w=isObj(e.bowl)?e.bowl:null;
return{bats:bats,bowls:w?[{balls:num(w.balls,0),runs:num(w.runs,0),wkts:num(w.wkts,0),maidens:num(w.maidens,0)}]:[],
catches:num(e.catches,0),drops:num(e.drops,0),runOuts:num(e.ro,0),directHits:num(e.dh,0),stumpings:num(e.st,0)};
}


var KIND_RANK={league:0,series:1,cup:2,event:3};
function compsFor(format,level){
var C=PD().COMPETITIONS,out=[];
if(level==='A')return['atour'];
for(var id in C){
var c=C[id];
if(c.level!==level)continue;
if(c.format===format||(Array.isArray(c.formats)&&c.formats.indexOf(format)>=0))out.push(id);
}
out.sort(function(a,b){return(KIND_RANK[C[a].kind]|0)-(KIND_RANK[C[b].kind]|0);});
return out;
}



function splitByComp(lines,log){
var out={};
Object.keys(lines||{}).forEach(function(key){
var parts=key.split('|'),fmt=parts[0],lvl=parts[1],B=lines[key];
if(!isObj(B)|| !B.m)return;
var mine=log.filter(function(e){return e&&e.format===fmt&&e.level===lvl&&typeof e.comp==='string';});
var cands=compsFor(fmt,lvl);
mine.forEach(function(e){if(cands.indexOf(e.comp)<0)cands.push(e.comp);});
var main=cands[0]||'other',rest=clone(B);
if(cands.length>1){
var byComp={};
mine.forEach(function(e){
if(e.comp===main)return;
var L=byComp[e.comp]||(byComp[e.comp]=newLine());
bookLine(L,logFig(e),!!e.won,!!e.potm,!!e.drawn);
});
Object.keys(byComp).forEach(function(c){
var L=byComp[c];
if(L.m>rest.m)return;
subLine(rest,L);

if(L.bat.inns&&L.bat.hs===rest.bat.hs&&L.bat.hsNo===rest.bat.hsNo){
var hs=0,hsNo=false;
mine.forEach(function(e){if(e.comp!==main)return;logFig(e).bats.forEach(function(x){if(x.runs>hs||(x.runs===hs&&x.notOut)){hs=x.runs;hsNo=x.notOut;}});});
rest.bat.hs=hs;rest.bat.hsNo=hsNo;
}
if(L.bowl.bbR!==null&&L.bowl.bbW===rest.bowl.bbW&&L.bowl.bbR===rest.bowl.bbR){
var bw=0,br=null;
mine.forEach(function(e){if(e.comp!==main|| !isObj(e.bowl))return;if(br===null||e.bowl.wkts>bw||(e.bowl.wkts===bw&&e.bowl.runs<br)){bw=e.bowl.wkts;br=e.bowl.runs;}});
rest.bowl.bbW=bw;rest.bowl.bbR=br;
}
out[compLineKey(c,fmt,lvl)]=L;
});
}
out[compLineKey(main,fmt,lvl)]=rest;
});
return out;
}

function seedComps(p){
var S=p.stats,log=Array.isArray(S.log)?S.log:[];
S.cl=splitByComp(S.lines,log);
S.cs={};
Object.keys(S.seasons||{}).forEach(function(sn){
S.cs[sn]=splitByComp(S.seasons[sn],log.filter(function(e){return e&&String(e.season)===String(sn);}));
});
}
function compBook(p){
var S=p.stats;
if(!isObj(S.cl)|| !isObj(S.cs))seedComps(p);
return S;
}


var LEVEL_ORDER=['school','club','u19','domestic','A','franchise','international'];
var COMP_LABEL={sch:'SHIELD',ccup:'CLUB CUP',nt20:'NT20',fc:'FIRST-CLASS',tpl:'TPL',t20i:'T20I SERIES',odi:'ODI SERIES',
test:'TEST SERIES',atour:'A-TOUR',t20wc:'T20 WORLD CUP',odiwc:'WORLD CUP',champions:'CHAMPIONS CUP',tcfinal:'TC FINAL',
wcq:'WC QUALIFIER',dcup:'T20 CUP',ofl:'PASSPORT',u19odi:'YOUTH ODIS',u19test:'YOUTH TESTS',u19wc:'U19 WORLD CUP',
u19q:'U19 QUALIFIER'};
function statComps(p,filter){
filter=filter||{};
if(!p|| !p.stats)return[];
var S=compBook(p),C=PD().COMPETITIONS,by={},ids=Object.keys(C);
for(var k in S.cl){
var x=k.split('|');
if((filter.format&&filter.format!==x[1])||(filter.level&&filter.level!==x[2]))continue;
var o=by[x[0]]||(by[x[0]]={id:x[0],m:0,level:x[2]});
o.m+=num(S.cl[k].m,0);
}
return Object.keys(by).map(function(id){
var c=C[id]||null,o=by[id],name=c?c.name:'Other matches';
o.level=c?c.level:o.level;
o.name=name;
o.label=COMP_LABEL[id]||(c?String(c.short).toUpperCase():'OTHER');
return o;
}).filter(function(o){return o.m>0;}).sort(function(a,b){
return LEVEL_ORDER.indexOf(a.level)-LEVEL_ORDER.indexOf(b.level)||ids.indexOf(a.id)-ids.indexOf(b.id);
});
}
function stats(p,filter){
filter=filter||{};
var S=filter.comp?compBook(p):p.stats,total=newLine(),k,s;
var byComp= !!filter.comp,mk=byComp?matchCompKey:matchKey,seasonsOf=byComp?S.cs:S.seasons;
var src=filter.season?((byComp?S.cs:S.seasons)[filter.season]||{}):byComp?S.cl:S.lines;
for(k in src)if(mk(k,filter))mergeLine(total,src[k]);
var seasons=[];
var nums=Object.keys(seasonsOf).map(Number).sort(function(a,b){return a-b;});
nums.forEach(function(sn){
var L=newLine(),any=false;
for(var key in seasonsOf[sn])if(mk(key,filter)){mergeLine(L,seasonsOf[sn][key]);any=true;}
if(!any)return;
var h=null;
for(var i=0;i<p.history.length;i++)if(p.history[i].season===sn)h=p.history[i];
var bv=battingView(L),wv=bowlingView(L);
seasons.push({season:sn,age:h?h.age:sn===p.season?p.age:null,teams:h?h.teams:[],ovr:h?h.ovr:null,m:L.m,runs:bv.runs,
avg:bv.avg,sr:bv.sr,hsText:bv.hsText,h50:bv.h50,h100:bv.h100,wkts:wv.wkts,bowlAvg:wv.avg,
econ:wv.econ,bbi:wv.bbi,catches:L.ct,drops:L.dr,batting:bv,bowling:wv,
fielding:fieldView(L),stumpings:L.st||0});
});
var log=S.log.filter(function(e){
return(!filter.format||e.format===filter.format)&&(!filter.level||e.level===filter.level)&&
(!filter.season||e.season===filter.season)&&(!filter.comp||e.comp===filter.comp);
}).slice().reverse();
var batLog=log.filter(function(e){return e.bat;}).slice(0,10).reverse();
return{
filter:{format:filter.format||null,level:filter.level||null,season:filter.season||null,comp:filter.comp||null},
batting:battingView(total),bowling:bowlingView(total),
fielding:fieldView(total),
matches:total.m,won:total.won,potm:total.potm,drawn:total.drawn||0,
seasons:seasons,log:log,
charts:{
runsPerSeason:seasons.map(function(x){return{season:x.season,value:x.runs};}),
wicketsPerSeason:seasons.map(function(x){return{season:x.season,value:x.wkts};}),
form:formInnings(batLog),
formMeter:S.formSeries.slice(-20)
},
records:clone(p.records),milestones:clone(p.milestones)
};
}

function formInnings(batLog){
var pts=[];
batLog.forEach(function(e){
var inns=e.bat.inns;
if(Array.isArray(inns)&&inns.length>1)inns.forEach(function(x){pts.push({n:e.n,value:x[0],notOut: !!x[2],label:e.oppShort});});
else pts.push({n:e.n,value:e.bat.runs,notOut:e.bat.notOut,label:e.oppShort});
});
return pts.slice(-10);
}
function milestones(p){return clone(p.milestones);}
function timeline(p){return clone(p.timeline);}






var FORM_ECON={T10:30,T20:30,ODI:16};
function perfParts(fig,format,o){
var F=PD().FORMATS[format],bs=null,ws=null;
if(format==='TEST')return perfPartsTest(fig,F);
if(fig.bat){
var b=fig.bat;
bs=12+88*(1-Math.exp(-b.runs/(F.parRuns*1.4)));
if(b.balls>=6)bs+=clamp((b.runs*100/b.balls-F.parSR)/F.parSR*40,-12,12);
if(b.notOut&&b.runs>=10)bs+=5;
if(b.runs===0&& !b.notOut)bs=4;
bs=clamp(bs,0,100);
}
if(fig.bowl&&fig.bowl.balls>=6){
var w=fig.bowl,ov=w.balls/6,econ=w.runs/ov;
var share=Math.min(1,ov/F.maxOversPerBowler);
ws=26+w.wkts*16+(F.parEcon-econ)*6*(0.4+0.6*share)+w.maidens*4;
if(o&&o.form&&FORM_ECON[format])ws+=clamp((F.parEcon-econ)/F.parEcon*FORM_ECON[format]*share,-20,20);
ws=clamp(ws,0,100);
}
return{bat:bs,bowl:ws};
}


function perfPartsTest(fig,F){
var bs=null,ws=null,bats=fig.bats||(fig.bat?[fig.bat]:[]);
if(fig.bat){
var b=fig.bat;
bs=12+88*(1-Math.exp(-b.runs/(F.parRuns*1.4)));
if(bats.some(function(x){return x.runs>=100;}))bs+=6;
if(bats.every(function(x){return x.runs===0&& !x.notOut;}))bs=4;
bs=clamp(bs,0,100);
}
if(fig.bowl&&fig.bowl.balls>=36){
var w=fig.bowl,ov=w.balls/6,econ=w.runs/ov,share=Math.min(1,ov/F.maxOversPerBowler);
ws=24+w.wkts*9+(F.parEcon-econ)*5*(0.4+0.6*share)+Math.min(6,w.maidens)*1.5;
ws=clamp(ws,0,100);
}
return{bat:bs,bowl:ws};
}



function perfScore(role,fig,format,o){
var pp=perfParts(fig,format,o),b=pp.bat,w=pp.bowl,s;
var kp=o&&o.form&&fig.keep?fig.keep:null;
if(kp&&role==='batter'){
var kd=num(kp.catches,0)+num(kp.stumpings,0),kg=clamp(36+12*kd-8*(num(kp.drops,0)+num(kp.missed,0)),0,100);
s=b!==null?Math.max(b,kg)*0.65+Math.min(b,kg)*0.35+4:kg;
s+=Math.max(0,num(fig.catches,0)-num(kp.catches,0))*4+(fig.runOuts||0)*4+(fig.directHits||0)*2;
return{score:Math.round(clamp(s,0,100)),bat:b===null?null:Math.round(b),bowl:w===null?null:Math.round(w),keep:Math.round(kg)};
}
if(role==='batter')s=b!==null?b+(w!==null&&w>60?(w-60)*0.3:0):45;
else if(role==='pace'||role==='spin')s=w!==null?w+(b!==null&&b>45?(b-45)*0.35:0):45;
else if(b!==null&&w!==null)s=Math.max(b,w)*0.65+Math.min(b,w)*0.35+4;
else s=b!==null?b:w!==null?w:45;
s+=fig.catches*4+(fig.runOuts||0)*4+(fig.directHits||0)*2;
s+=(fig.stumpings||0)*4;
return{score:Math.round(clamp(s,0,100)),bat:b===null?null:Math.round(b),bowl:w===null?null:Math.round(w)};
}
var FORM_W=[0.32,0.24,0.18,0.14,0.12];
function formFrom(log){
var s=0;
for(var i=0;i<FORM_W.length;i++){
var v=log.length-1-i>=0?log[log.length-1-i]:50;
s+=FORM_W[i]*v;
}
return Math.round(clamp(s,0,100));
}

function runXp(r){var X=TUNE.xp;return X.runCap*(1-Math.exp(-Math.max(0,num(r,0))/X.runK));}
function wktXp(w){var X=TUNE.xp;return X.wktCap*(1-Math.exp(-Math.max(0,num(w,0))/X.wktK));}



var NEW_CUPS={odc:1,cce:1,ccw:1};
function devPerf(e,p){
var D=TUNE.dev;
if(!e||typeof e.perf!=='number'||typeof D.lv[e.level]!=='number')return null;
if(NEW_CUPS[e.comp])return null;
return e.perf+(e.simulated?simLiftOf(p):0)-D.lv[e.level]-num(D.role[p.role],0);
}

function simLiftOf(p){var L=TUNE.dev.simLift||{};return num(womenOf(p)?L.f:L.m,0);}


function devOutput(p,n,intl){
var log=p&&p.stats&&Array.isArray(p.stats.log)?p.stats.log:[],v=[];
for(var i=log.length-1;i>=0&&v.length<n;i--){
if(intl===false&&log[i]&&log[i].level==='international')continue;
var x=devPerf(log[i],p);
if(x!==null)v.push(x);
}
return{have:v.length?round1(mean(v)):0,n:v.length};
}


function devEdge(e,p){
var X=TUNE.dev.exp;
if(!e||typeof e.perf!=='number'||typeof e.d!=='number'||typeof X.lv[e.level]!=='number')return null;
if(NEW_CUPS[e.comp])return null;
return e.perf-num(X.base[p.role],56)-X.lv[e.level]-X.slope*e.d;
}

function devEdgeOf(p,n){
var log=p&&p.stats&&Array.isArray(p.stats.log)?p.stats.log:[],v=[];

for(var i=log.length-1;i>=0&&v.length<n;i--){if(log[i]&&log[i].simulated)continue;var x=devEdge(log[i],p);if(x!==null)v.push(x);}
return{have:v.length?round1(mean(v)):0,n:v.length};
}


function devPerfMul(p,fx){
var D=TUNE.dev;
if(!fx||typeof D.exp.lv[fx.level]!=='number')return 1;
var o=devEdgeOf(p,D.n);
if(o.n<D.min)return 1;
return round2(clamp(1+D.k*(o.have-D.par),D.lo,D.hi));
}

function devAgeMul(p){

var C=TUNE.dev.curve,a=num(p&&p.age,18),g=p&&p.dev&&C[p.dev.g]?p.dev.g:'s',row=C[g],A=C.ages,v=row[row.length-1];
if(a<=A[0])v=row[0];
else for(var i=1;i<A.length;i++)if(a<=A[i]){v=row[i-1]+(row[i]-row[i-1])*(a-A[i-1])/(A[i]-A[i-1]);break;}

var G=C.great;
if(a>=G.age&&v<1){
var D=TUNE.dev,o=devEdgeOf(p,D.n),pm=o.n>=D.min?clamp(1+D.k*(o.have-D.par),D.lo,D.hi):1;
var gg=clamp((pm-G.from)/(G.to-G.from),0,1);
if(gg>0)v=Math.pow(v,1-G.soften*gg);
}
return round2(v*C.mul);
}
function xpFor(p,fig,fx,won,isPotm,simulated){
var X=TUNE.xp,F=PD().FORMATS[fx.format],out=[],total=0,test=fx.format==='TEST';
function add(label,v){v=Math.round(v);if(v){out.push({label:label,amount:v});total+=v;}}
add('Match fee',X.fee);
if(fig.bat){
var b=fig.bat,bats=fig.bats||[b];


var rx=0;
bats.forEach(function(x){rx+=runXp(x.runs);});
add('Runs ('+(b.text||b.runs)+')',rx);
add('Balls faced',b.balls*X.ball);
add('Boundaries',b.fours*X.four+b.sixes*X.six);
var gd=b.ground||{};
add('Ground game',(b.rotations||0)*X.rotate+(gd.threads_gap||0)*X.gap+(gd.sweetly_placed||0)*X.sweet+
(gd.hard_running||0)*X.hard);
bats.forEach(function(x){if(x.runs>=100)add('Hundred',X.hundred);else if(x.runs>=50)add('Fifty',X.fifty);});
}
if(fig.bowl){
var w=fig.bowl,ov=w.balls/6,bowls=fig.bowls||[w];
var wx=0;
bowls.forEach(function(x){wx+=wktXp(x.wkts);});
add('Wickets ('+w.wkts+')',wx);
bowls.forEach(function(x){if(x.wkts>=5)add('Five-for',X.fivefor);else if(x.wkts>=3)add('Three-for',X.threefor);});
if(ov>=1)add('Economy',Math.max(-ov*2,(F.parEcon-w.runs/ov)*ov*X.econ*(test?0.25:1)));
add('Maidens',w.maidens*X.maiden);
}
add('Catches',fig.catches*X.catch);
add('Stumpings',(fig.stumpings||0)*X.catch);
add('Run outs',(fig.runOuts||0)*X.runOut);
add('Direct hits',(fig.directHits||0)*X.direct);
if(won)add('Win',X.win);
if(isPotm)add('Player of the Match',X.potm);


if(TC.ProEconomy&&typeof TC.ProEconomy.xpLines==='function'){
try{TC.ProEconomy.xpLines(p,out.slice(),fx).forEach(function(x){add(x.label,x.amount);});}catch(eE){}
}

var tx=fx.level==='international'?X.testIntl:X.test;
if(test&&total>0){var tm= -Math.round(total*(1-tx));out.push({label:(fx.level==='international'?'Test':fx.level==='school'?'Big Match':'First-class')+' match ×'+tx,amount:tm});total+=tm;}


var cupX=fx.compId==='odc'||fx.compId==='cce'||fx.compId==='ccw'||(fx.compId==='fc'&&fx.ko)||lgCupX(fx.compId)?num(X.cup,1):1;
if(cupX!==1&&total>0){var cm= -Math.round(total*(1-cupX));out.push({label:(fx.compId==='odc'?'One-Day Cup':fx.compId==='fc'?'Four-day final':'Continental cup')+' ×'+cupX,amount:cm});total+=cm;}
var mul=PD().LEVELS[fx.level].xpMul;
if(mul!==1&&total>0){var extra=Math.round(total*(mul-1));out.push({label:PD().LEVELS[fx.level].name+' level ×'+mul,amount:extra});total+=extra;}

var pm=devPerfMul(p,fx);
if(simulated)pm=Math.min(1,pm);
if(pm!==1&&total>0){var pa=Math.round(total*(pm-1));out.push({label:'Last '+devEdgeOf(p,TUNE.dev.n).n+' matches ×'+pm,amount:pa});total+=pa;}
var am=devAgeMul(p);
if(am!==1&&total>0){var aa=Math.round(total*(am-1));out.push({label:'Age '+p.age+' ×'+am,amount:aa});total+=aa;}
if(simulated&&total>0){var cut= -Math.round(total*(1-X.simulated));out.push({label:'Simulated match ×'+X.simulated,amount:cut});total+=cut;}
if(total<X.fee){out.push({label:'Minimum match fee',amount:X.fee-total});total=X.fee;}
return{gained:total,breakdown:out};
}


function rankFromPts(pts){return pts<250?null:Math.max(1,Math.round(5*Math.exp((800-pts)/100)));}
function updateRanking(p,perf,oppStrength){
var R=p.rank;
R.matches++;
var ramp=Math.min(1,R.matches/10),f=0.85+0.3*clamp(oppStrength,0,1);
function upd(slot,v){
if(v===null)return;
var target=clamp(200+v*8*f,0,1000);
slot.raw=slot.raw?slot.raw+(target-slot.raw)*0.15:target*0.9;
slot.pts=Math.round(slot.raw*ramp);
var before=slot.rank;
slot.rank=rankFromPts(slot.pts);
if(slot.rank&&(!slot.best||slot.rank<slot.best))slot.best=slot.rank;
return before;
}
var bb=upd(R.bat,perf.bat),wb=upd(R.bowl,perf.bowl);
[['bat','batter',bb],['bowl','bowler',wb]].forEach(function(x){
var slot=R[x[0]];
if(!slot.rank)return;
if(slot.rank<=10&&(!x[2]||x[2]>10)&& !p.flags['top10'+x[0]]){
p.flags['top10'+x[0]]=true;
addNews(p,'milestone',pressLine(p,'rank_top10',{discipline:x[1]}),'rank');
addMilestone(p,'rank10:'+x[0],'record','Top 10 in the world '+x[1]+' rankings');
}
if(slot.rank===1&& !p.flags['top1'+x[0]]){
p.flags['top1'+x[0]]=true;
addNews(p,'milestone',pressLine(p,'rank_top1',{discipline:x[1]}),'rank');
addMilestone(p,'rank1:'+x[0],'record','World number one '+x[1]);
}
});
}


function capLabel(format){return format==='ODI'?'ODI':format==='TEST'?'Test':'T20I';}
function capNumber(p,capFmt){
var base=nationOf(p).capsBase[capFmt];

if(capFmt==='Test'&& !base){
var ts=testSince(p);
if(ts)return p.season<=ts?firstTestCap(p):11+(p.season-ts)*2+(hash(p.id+capFmt)%3)+1;
}
if(typeof base!=='number')base=50;
return base+(p.season-1)*(capFmt==='ODI'?3:capFmt==='Test'?2:4)+(hash(p.id+capFmt)%3)+1;
}
function milestoneChecks(p,fig,fx,before,oppInfo){
var out=[],key=lineKey(fx.format,fx.level),L=p.stats.lines[key],T=p.stats.lines,vars;
var levelName=PD().LEVELS[fx.level].name,fmtName=fx.level==='international'?capLabel(fx.format):formatLabelOf(fx.level,fx.format);
var teamName=teamInfo(fx.team,p).name;
function ms(id,kind,text,extra){var m=addMilestone(p,id,kind,text,extra);if(m)out.push(m);return m;}

var yOne=fx.level!=='u19'||Object.keys(T).every(function(k){return k===key||k.split('|')[1]!=='u19'|| !(T[k]&&T[k].m);});
if(L.m===1&&fx.level!=='international'&&yOne){

var sch=fx.level==='school';
var m=ms('debut:'+(sch?'school':fx.level==='u19'?'u19':key),'debut',(sch?'First XI debut':fx.level==='u19'?'Under-19 debut':fmtName+' debut ('+levelName+')')+' for '+teamName+' v '+oppInfo.name,
{format:fx.format,level:fx.level});
if(m)addNews(p,'milestone',fx.level==='u19'?pressLine(p,'u19_debut',{team:teamName}):fx.format==='TEST'&& !sch?pressLine(p,'fc_debut',{team:teamName}):
debutLine(p,levelName,teamName),'debut');
}
if(fx.level==='international'){
var cf=capLabel(fx.format);
if(!p.intl.caps[cf]){
var n=capNumber(p,cf);
p.intl.caps[cf]={number:n,season:p.season,vs:oppInfo.name,matches:0};
ms('cap:'+cf,'cap',cf+' cap #'+n+' for '+nationOf(p).name+' v '+oppInfo.name,{format:fx.format,level:fx.level});
if(cf==='Test')addNews(p,'milestone',pressLine(p,nationOf(p).capsBase.Test||(testSince(p)&&testSince(p)!==p.season)?'test_cap':'first_test',{cap:n}),'cap');
else addNews(p,'milestone',pressLine(p,'cap',{format:cf,cap:n}),'cap');


if(num(p.age,18)<16&&ms('youngest:'+cf,'record','The youngest ever to play '+cf+' cricket for '+nationOf(p).name+', aged '+p.age,{format:fx.format,level:fx.level})){
addNews(p,'milestone','At '+p.age+', '+p.name+' is the youngest ever to play '+cf+' cricket for '+nationOf(p).name+'. The scorer checked the birth certificate twice. Then a third time, with a torch.','youngest');
}
}
p.intl.caps[cf].matches++;
var caps=0;
for(var ck in p.intl.caps)if(p.intl.caps[ck])caps+=p.intl.caps[ck].matches|0;
[25,50,100,150].forEach(function(c){if(caps===c)ms('caps:'+c,'career',c+' international caps');});
}
var tot=newLine();
for(var k in T)mergeLine(tot,T[k]);

var bats=fig.bats||(fig.bat?[fig.bat]:[]),bowls=fig.bowls||(fig.bowl?[fig.bowl]:[]);
var b=fig.bat?(fig.bat.best||fig.bat):null,w=fig.bowl?(fig.bowl.best||fig.bowl):null;
var n50=bats.filter(function(x){return x.runs>=50;}).length,n100=bats.filter(function(x){return x.runs>=100;}).length;
var n5=bowls.filter(function(x){return x.wkts>=5;}).length;
var first50=n50>0&&tot.bat.c50+tot.bat.c100-n50===0,first100=n100>0&&tot.bat.c100-n100===0;
vars={opp:oppInfo.name,runs:b?b.runs:0,balls:b?b.balls:0};
if(b&&first50&&b.runs<100)ms('first50','first','First fifty: '+b.runs+(b.notOut?'*':'')+' v '+oppInfo.name);
if(b&&first100)ms('first100','first','First hundred: '+b.runs+(b.notOut?'*':'')+' v '+oppInfo.name);
if(b&&first50&&b.runs>=100)ms('first50','first','First fifty (made it a hundred): '+b.runs+' v '+oppInfo.name);
if(w&&n5&&tot.bowl.w5-n5===0)ms('first5w','first','First five-for: '+w.wkts+'/'+w.runs+' v '+oppInfo.name);
if(fig.bowl&&fig.bowl.wkts>=1&&tot.bowl.wkts===fig.bowl.wkts)ms('firstwkt','first','First wicket, v '+oppInfo.name);
if(fx.format==='TEST'&&fx.level==='international'){
if(n100&& !(p.flags&&p.flags.testHundred)){p.flags.testHundred=true;ms('test100','first','First Test hundred: '+b.runs+(b.notOut?'*':'')+' v '+oppInfo.name);}
if(n5&& !(p.flags&&p.flags.testFive)){p.flags.testFive=true;ms('test5w','first','First Test five-for: '+w.wkts+'/'+w.runs+' v '+oppInfo.name);}
if(fig.bowl&&fig.bowl.wkts>=10)ms('test10w:'+fx.key,'record','Ten in a Test: '+fig.bowl.wkts+'/'+fig.bowl.runs+' v '+oppInfo.name);
}
[1000,2500,5000,10000].forEach(function(n){
if(before.runs<n&&tot.bat.runs>=n){ms('runs:'+n,'career',n+' career runs');
addNews(p,'milestone',pressLine(p,'runs1000',{n:n}),'runs');}
});
[50,100,200,300].forEach(function(n){
if(before.wkts<n&&tot.bowl.wkts>=n){ms('wkts:'+n,'career',n+' career wickets');
addNews(p,'milestone',pressLine(p,'wkts100',{n:n}),'wkts');}
});

var R=p.records;
if(b&&(!R.hs||b.runs>R.hs.runs||(b.runs===R.hs.runs&&b.notOut&& !R.hs.notOut))){
var firstHs= !R.hs;
R.hs={runs:b.runs,notOut:b.notOut,balls:b.balls,vs:oppInfo.name,season:p.season,format:fx.format,level:fx.level};
if(!firstHs&&b.runs>=30)out.push({id:'record:hs',kind:'record',text:'New career-best score: '+b.runs+(b.notOut?'*':'')});
}
if(w&&w.balls>0&&(!R.bbi||w.wkts>R.bbi.w||(w.wkts===R.bbi.w&&w.runs<R.bbi.r))){
var firstB= !R.bbi;
R.bbi={w:w.wkts,r:w.runs,vs:oppInfo.name,season:p.season,format:fx.format,level:fx.level};
if(!firstB&&w.wkts>=2)out.push({id:'record:bbi',kind:'record',text:'New best figures: '+w.wkts+'/'+w.runs});
}
if(b&&b.sixes>0&&(!R.sixes||b.sixes>R.sixes.n))R.sixes={n:b.sixes,vs:oppInfo.name,season:p.season};
return out;
}
function careerTotals(p){
var t=newLine();
for(var k in p.stats.lines)mergeLine(t,p.stats.lines[k]);
return{runs:t.bat.runs,wkts:t.bowl.wkts};
}
function recordFixtureResult(p,fx,ext,fm){
var comp=p.cur.comps[fx.comp],F=PD().FORMATS[fx.format];
var winnerRef=ext.won?fx.team:ext.winner===null?null:fx.opp;
var rng=rngFor(p.id+':'+fx.key+':res');


if(ext.winner===null&&(fx.ko||(fx.format!=='TEST'&& !ext.drawn))&& !ext.noResult&& !ext.rainTie&& !ext.tieStands){



var kp0=fx.ko&&comp&&comp.ko&&comp.type==='league'?(comp.ko.pairs||(comp.ko.pairs=koPairs(comp)))[fx.pair]||null:null;
if((ext.drawn||fx.format==='TEST')&&comp&&comp.ko&&comp.ko.fmt){
winnerRef=kp0?kp0[0]:fx.home?fx.team:fx.opp;ext.koDrawn=true;

var fl0=fx.compId==='fc'&&fm&&fm.innings?firstLead(fmTourney(fm,fx).scores):null;
if(fl0){winnerRef=fl0.w;ext.fil=fl0;}
}
else if(!ext.drawn){

var wl=wicketsLost(fm,ext),sxo=tieOf(comp&&comp.compId?comp:{compId:fx.compId},fx.team,fx.opp,rng,{ko: !!fx.ko,first:fx.opp,wa:wl[0],wb:wl[1]});
winnerRef=sxo.w||(fx.ko?fx.team:null);
if(sxo.so){ext.superOver=true;ext.soN=sxo.n;}else ext.tieText=sxo.full;
}else winnerRef=rng()<0.5?fx.team:fx.opp;
ext.won=winnerRef===fx.team;
}
var rrd=0;
if(ext.batInn&&ext.bowlInn&&fx.format!=='TEST')rrd=round2(ext.batInn.runs/oversOf(ext.batInn,F)-ext.bowlInn.runs/oversOf(ext.bowlInn,F));
if(comp.type==='series'){
comp.results.push({winner:winnerRef||(ext.drawn?'draw':'tie'),you:true});
return winnerRef;
}

var hx={m:playedIn(fm,p.id)?(p.stats.matches|0)+1:0,so:ext.superOver?1:0,dr:ext.drawn?1:0,text:resultText(fm,ext,fx,p)};
if(ext.koDrawn&&winnerRef)hx.text=fx.compId==='fc'&&ext.fil?fcDrawText(p,winnerRef,ext.fil,!ext.drawn):'Match drawn: '+teamInfo(winnerRef,p).name+' take the title, top of the table';
if(ext.koDrawn&&winnerRef&&fx.compId==='fc'&&ext.fil)addNews(p,'result','The '+fcLg(p).name+(ext.drawn?' final was drawn. ':' final was tied. ')+teamInfo(winnerRef,p).name+' win it on first-innings lead, '+ext.fil.r[0]+' to '+ext.fil.r[1]+'.','fc');
if(ext.dif&&hx.m)hx.dif=ext.dif;
if(comp.type==='event'){

var R=Tr(),tour=fmTourney(fm,fx);
if(R&&comp.t)R.record(comp.t,fx.tk,{winner:winnerRef,tied: !winnerRef&& !ext.drawn&& !ext.noResult,drawn: !!ext.drawn,so: !!ext.superOver,
nr: !!ext.noResult,
scores:tour.scores,lines:tour.lines,text:fm.result&&fm.result.text?fm.result.text:'',mine:true,m:hx.m,
dif:hx.dif||null});


if(R&&comp.t&&comp.u19&&hx.m&&Y()&&typeof Y().bookEvent==='function'){try{ext.evFalls=Y().bookEvent(p,comp,tour.lines,tour.scores,hx.dif||null);}catch(eY){ext.evFalls=null;}}
return winnerRef;
}
if(fx.ko){
var known=[];
known[fx.pair]=comp.ko.fmt?{w:winnerRef,so:ext.superOver?ext.soN||1:0,dr:ext.koDrawn||(ext.drawn&& !!winnerRef)?1:0,fi:ext.fil?ext.fil.r:undefined}:winnerRef;
if(!comp.ko.pairs)comp.ko.pairs=koPairs(comp);
var kp=comp.ko.pairs[fx.pair]||[fx.team,fx.opp];
logGame(comp,fx.ko+'.'+fx.pair,kp[0],kp[1],winnerRef,fmTourney(fm,fx),hx);
koResolveStage(comp,rng,known);
return winnerRef;
}
var home=fx.home?fx.team:fx.opp,away=fx.home?fx.opp:fx.team;
var tx=null;
if(ext.noResult)tx={nr:true};
else if(fm&&fm.innings){try{tx={q:quotaOf(comp.compId),scores:fmTourney(fm,fx).scores};}catch(eS){tx=null;}}
var mgn=winnerRef===null?0:(home===fx.team?rrd: -rrd);
if(!tx)tx=synthTotals(comp.compId,home,away,mgn)||{};
if(!tx.nr)tx.pp=fcPts(comp,home,away,winnerRef,tx.scores,!ext.drawn);
recordGame(comp.table,home,away,winnerRef,mgn,tx);
if(comp.type!=='cup')logGame(comp,'r'+fx.round+'.'+fx.pair,home,away,winnerRef,fmTourney(fm,fx),hx);
if(comp.type==='cup')simCupRound(comp,fx.round,rng,{g:fx.group,i:fx.pair});
else simRound(comp,fx.round,rng,fx.pair);
return winnerRef;
}

function wicketsLost(fm,ext){
var v=function(i){return i&&typeof i.wickets==='number'?i.wickets:undefined;};
return ext&&ext.batInn&&ext.bowlInn?[v(ext.batInn),v(ext.bowlInn)]:[undefined,undefined];
}
function resultText(fm,ext,fx,p){
if(ext&&ext.tieText)return ext.tieText;

if(ext&&ext.koDrawn&&ext.fil&&fx&&fx.compId==='fc')return fcDrawText(p,ext.won?fx.team:fx.opp,ext.fil,!ext.drawn);

if(fm.result&&typeof fm.result.text==='string'&&fm.result.text&& !(ext.superOver&& !/super over/i.test(fm.result.text)))return fm.result.text;
var me=teamInfo(fx.team,p).name,op=teamInfo(fx.opp,p).name;
if(ext.noResult)return'No result';
if(ext.winner===null)return'Match tied'+(ext.superOver?'. '+(ext.won?me:op)+' won the Super Over':'');
return(ext.won?me:op)+' won';
}


var RECORD_KEYS=160;
function tallyRecord(S,kind,key,fig){
if(!key|| !fig)return;

if(S.recFrom===undefined)S.recFrom=Math.max(0,(S.matches|0)-1);
var map=S[kind]||(S[kind]={});
var t=map[key];
if(!t){if(Object.keys(map).length>=RECORD_KEYS)return;t=map[key]=[0,0,0,0,0,0];}
t[0]++;
(fig.bats&&fig.bats.length?fig.bats:fig.bat?[fig.bat]:[]).forEach(function(b){t[1]++;if(b.notOut)t[2]++;t[3]+=b.runs|0;});
if(fig.bowl){t[4]+=fig.bowl.wkts|0;t[5]+=fig.bowl.runs|0;}
}


function recordAt(p,kind,key){
var map=p&&p.stats&&p.stats[kind==='vs'?'vs':'at'],t=map&&key?map[key]:null;
if(!t|| !t[0])return null;
var outs=t[1]-t[2];
return{m:t[0],inns:t[1],no:t[2],runs:t[3],avg:outs>0?Math.round(t[3]/outs*10)/10:null,wkts:t[4],
bAvg:t[4]>0?Math.round(t[5]/t[4]*10)/10:null};
}
function completeMatch(p,fm,opts){return drain(completeMatchG(p,fm,opts));}




function completeMatchAsync(p,fm,opts,o){
var g;
try{g=completeMatchG(p,fm,opts);}catch(e){return Promise.reject(e);}
return runSliced(g,o&&o.sliceMs);
}
var COMPLETING=null;
function busyError(){var e=new Error('A match is still being completed.');e.code='busy';return e;}
function*completeMatchG(p,fm,opts){
if(COMPLETING)throw busyError();
COMPLETING=p||{};
var rep;
try{rep=yield*completeMatchSteps(p,fm,opts);}finally{COMPLETING=null;}
emitEv('pro:match',p,fm,rep,opts||null);
return rep;
}
function*completeMatchSteps(p,fm,opts){
opts=opts||{};
if(!p|| !p.cur){var e0=new Error('No Pro Career in progress.');e0.code='no_career';throw e0;}
var fx=p.cur.queue[0];
if(!fx){var e1=new Error('There is no match to complete.');e1.code='no_event';throw e1;}
if(!fm|| !fm.result){var e2=new Error('The match is not finished.');e2.code='incomplete';throw e2;}
var key=fm.eventKey||(fm.config&&fm.config.eventKey)||(fm.meta&&fm.meta.eventKey);
if(key&&key!==fx.key){var e3=new Error('That match belongs to a different fixture.');e3.code='stale';throw e3;}
worldBind(p);
RACE_B=raceBefore(p,fx);
var backup=clone(p),world=worldOn(p),recs=[];
sink=[];
seenN=opts.seen?[]:null;
WP=p;



if(world)yield*worldAtG(p,fx.window,fxOffset(p,fx));
if(world)TC.World.begin();
try{


if(!playedIn(fm,p.id)){
if(world&&fx.level!=='school'&&fx.level!=='u19')TC.World.recordMatch(fm,{level:fx.level,key:fx.key,noTC:fx.compId==='tcfinal',home:homeRefOf(p,fx)});
var arep=yield*doAbsentG(p,fm,fx,opts);
if(TC.ProEconomy&&typeof TC.ProEconomy.afterAbsent==='function'){try{arep.money=TC.ProEconomy.afterAbsent(p,fm,{fx:fx,report:arep});}catch(eA){arep.money=null;}}
worldAfter(p,fm,fx);
if(world){TC.World.commit();worldBooked(p);}
arep.news=sink;
sink=null;
seenN=null;
WP=null;
return arep;
}
var recMark= -1;
if(world&&fx.level!=='school'&&fx.level!=='u19'){
recMark=typeof TC.World.recordMark==='function'?TC.World.recordMark():0;
TC.World.recordMatch(fm,{level:fx.level,key:fx.key,noTC:fx.compId==='tcfinal',home:homeRefOf(p,fx)});
}
var report=yield*doCompleteG(p,fm,fx,opts);


if(recMark>=0&&typeof TC.World.recordsSince==='function')recs=TC.World.recordsSince(recMark);
report.records=(Array.isArray(report.records)?report.records:[]).concat(recs);
recs.forEach(function(r){
if(!r.you)return;
addNews(p,'milestone',r.text.replace(/^RECORD: /,r.ev?'A TOURNAMENT RECORD: ':'A WORLD RECORD: '),'record');
timelineAdd(p,'record',r.text.replace(/^RECORD: /,''));
if(!Array.isArray(p.records.world))p.records.world=[];
p.records.world.push({season:p.season,fk:r.fk,key:r.key,text:r.text,match:p.stats.matches});
});

if(TC.ProCaptain&&typeof TC.ProCaptain.afterMatch==='function'){try{report.captain=TC.ProCaptain.afterMatch(p,fx,report);}catch(ec){report.captain=null;}}

if(Std()){
var dSim=Math.max(0,num(opts.simulatedOwnBalls,0)|0),dOwn=(report.yourBatting?report.yourBatting.balls|0:0)+(report.yourBowling?report.yourBowling.balls|0:0);
try{Std().afterMatch(p,fx,report,{simulated: !!opts.simulated||(dSim>0&&dSim*2>=Math.max(1,dOwn))});}catch(eSd){}
}
yield 0;


if(TC.Oddballs&&typeof TC.Oddballs.afterMatch==='function'){
try{report.odd=TC.Oddballs.afterMatch(p,fm,{fx:fx,report:report});var oddN=TC.Oddballs.worthNews(report.odd,p);if(oddN){addNews(p,'milestone',oddN.text,'record');report.oddNews=oddN;}}catch(eOd){report.odd=null;}
}
if(TC.ProFeed&&typeof TC.ProFeed.afterMatch==='function'){try{report.feed=TC.ProFeed.afterMatch(p,fm,{fx:fx,report:report});}catch(ef){report.feed=null;}}
yield 0;


if(TC.ProCare&&typeof TC.ProCare.afterMatch==='function'){try{report.care=TC.ProCare.afterMatch(p,fm,{fx:fx,report:report});}catch(eK){report.care=null;}}


if(TC.ProBook&&typeof TC.ProBook.afterMatch==='function'){try{report.book=TC.ProBook.afterMatch(p,fm,{fx:fx,report:report});}catch(eb){report.book=null;}}
yield 0;

if(TC.ProEasier)TC.ProEasier.afterMatch(p,fm);

if(TC.ProStats&&typeof TC.ProStats.afterMatch==='function'){try{TC.ProStats.afterMatch(p,fm,{fx:fx,report:report});}catch(eS){report.pstat=null;}}

if(TC.ProAsk&&typeof TC.ProAsk.afterMatch==='function'){try{TC.ProAsk.afterMatch(p,fm,{fx:fx,report:report});}catch(eAk){}}
famAfter(p,fm);
yield 0;


if(TC.ProEconomy&&typeof TC.ProEconomy.afterMatch==='function'){try{report.money=TC.ProEconomy.afterMatch(p,fm,{fx:fx,report:report});}catch(eM){report.money=null;}}


if(TC.ProXroads&&typeof TC.ProXroads.afterMatch==='function'){try{report.xroads=TC.ProXroads.afterMatch(p,fm,{fx:fx,report:report});}catch(eXr){report.xroads=null;}}



if(TC.ProTales&&typeof TC.ProTales.afterMatch==='function'){try{report.tale=TC.ProTales.afterMatch(p,fm,{fx:fx,report:report});}catch(eTl){report.tale=null;}}


if(TC.ProClass&&typeof TC.ProClass.afterMatch==='function'){try{report.cls=TC.ProClass.afterMatch(p,fm,{fx:fx,report:report});}catch(eCl){report.cls=null;}}
if(TC.ProSelect&&typeof TC.ProSelect.afterMatch==='function'){try{report.sel=TC.ProSelect.afterMatch(p,fx,report,fm);}catch(eSl){report.sel=null;}}


if(TC.ProGoals&&typeof TC.ProGoals.afterMatch==='function'){try{report.goals=TC.ProGoals.afterMatch(p,fm,{fx:fx,report:report});}catch(eGl){report.goals=null;}}


if(TC.Legend&&typeof TC.Legend.afterMatch==='function'){
var mSim=Math.max(0,num(opts.simulatedOwnBalls,0)|0),mOwn=(report.yourBatting?report.yourBatting.balls|0:0)+(report.yourBowling?report.yourBowling.balls|0:0);
try{report.mastery=TC.Legend.afterMatch(p,fm,{fx:fx,report:report,simulated: !!opts.simulated||(mSim>0&&mSim*2>=Math.max(1,mOwn))});}catch(eMs){report.mastery=null;}
}

if(TC.Nicknames){try{report.nick=TC.Nicknames.afterMatch(p,fm,{fx:fx,report:report,wagon:opts.wagon});}catch(eNk){report.nick=null;}}


if(TC.ProCoachNotes&&typeof TC.ProCoachNotes.afterMatch==='function'){
var cSim=Math.max(0,num(opts.simulatedOwnBalls,0)|0),cOwn=(report.yourBatting?report.yourBatting.balls|0:0)+(report.yourBowling?report.yourBowling.balls|0:0);
try{report.timing=TC.ProCoachNotes.afterMatch(p,fm,{fx:fx,report:report,simulated: !!opts.simulated||(cSim>0&&cSim*2>=Math.max(1,cOwn))});}catch(eCn){report.timing=null;}
}


if(TC.ProCoachNotes&&typeof TC.ProCoachNotes.catchNote==='function'){try{report.catchNote=TC.ProCoachNotes.catchNote(p,report);}catch(eCc){report.catchNote=null;}}

if(TC.ProHeir&&typeof TC.ProHeir.afterMatch==='function'){try{TC.ProHeir.afterMatch(p,fm,{fx:fx,report:report});}catch(eHr){}}


if(TC.ProFamily&&typeof TC.ProFamily.afterMatch==='function'){try{report.family=TC.ProFamily.afterMatch(p,fm,{fx:fx,report:report});}catch(eFm){report.family=null;}}


if(TC.GullyInvite&&typeof TC.GullyInvite.afterMatch==='function'){try{TC.GullyInvite.afterMatch(p,fm,{fx:fx,report:report});}catch(eGi){}}
worldAfter(p,fm,fx);
if(world){TC.World.commit();worldBooked(p);}
report.news=sink;
sink=null;
seenDone();
WP=null;
return report;
}catch(err){
sink=null;
seenN=null;
WP=null;
if(world){try{TC.World.abort();}catch(e){}}
for(var k in p)if(Object.prototype.hasOwnProperty.call(p,k))delete p[k];
for(var j in backup)p[j]=backup[j];
throw err;
}
}
function*doCompleteG(p,fm,fx,opts){
var ext=extract(fm,p),oppInfo=teamInfo(fx.opp,p),meInfo=teamInfo(fx.team,p);
var dOvr=TUNE.dev.exp.lv[fx.level]!==undefined?round1(selOvr(p)-teamMean(oppInfo)):undefined;
var fig={bat:ext.bat,bowl:ext.bowl,bats:ext.bats,bowls:ext.bowls,catches:ext.catches,drops:ext.drops||0,dropsPlayed:ext.dropsPlayed||0,catchesPlayed:ext.catchesPlayed||0,
runOuts:ext.runOuts||0,directHits:ext.directHits||0,dives:ext.dives||null,

stumpings:ext.keep?ext.keep.st:0,keep:keepOf(fm,p,ext)};
var formBefore=p.form,ovrBefore=ovr(p),before=careerTotals(p);
var P=potmOf(fm),isPotm= !!(P&&(P.id===p.id||P.isPlayer));

ext.dif=opts.simulated?null:proDifficulty(p.difficulty);
var winnerRef=recordFixtureResult(p,fx,ext,fm);

var qualNow=fx.ev==='wcq'&&fx.ko==='semi'&& !!winnerRef&&winnerRef===fx.team;
if(qualNow&&p.cur.comps[fx.comp]&& !p.cur.comps[fx.comp].qn)wcqQualified(p,p.cur.comps[fx.comp],false);
var won= !!(winnerRef&&winnerRef===fx.team),tied= !winnerRef&& !ext.drawn&& !ext.noResult,drawn= !winnerRef&& !!ext.drawn;
var simBalls=Math.max(0,num(opts.simulatedOwnBalls,0)|0);

var key=lineKey(fx.format,fx.level),S=p.stats;
if(!S.lines[key])S.lines[key]=newLine();
if(!S.seasons[p.season])S.seasons[p.season]={};
if(!S.seasons[p.season][key])S.seasons[p.season][key]=newLine();

compBook(p);
var cKey=compLineKey(fx.compId,fx.format,fx.level);
if(!S.cl[cKey])S.cl[cKey]=newLine();
if(!S.cs[p.season])S.cs[p.season]={};
if(!S.cs[p.season][cKey])S.cs[p.season][cKey]=newLine();
bookLine(S.lines[key],fig,won,isPotm,ext.drawn);
bookLine(S.seasons[p.season][key],fig,won,isPotm,ext.drawn);
bookLine(S.cl[cKey],fig,won,isPotm,ext.drawn);
bookLine(S.cs[p.season][cKey],fig,won,isPotm,ext.drawn);
S.matches++;
if(won)S.wins++;
if(isPotm)S.potm++;
S.simBalls+=simBalls;
var cs=p.cur.compStats[fx.compId]||(p.cur.compStats[fx.compId]={games:0,runs:0,wkts:0,balls:0,runsC:0,potm:0});
cs.games++;
if(fig.bat)cs.runs+=fig.bat.runs;
if(fig.bowl){cs.wkts+=fig.bowl.wkts;cs.balls+=fig.bowl.balls;cs.runsC+=fig.bowl.runs;}
if(isPotm)cs.potm++;

var perf=perfScore(p.role,fig,fx.format);
if(p.cur.comps[fx.comp]&&p.cur.comps[fx.comp].type==='series'){
var ss=p.cur.compStats['series:'+fx.comp]||(p.cur.compStats['series:'+fx.comp]={compId:fx.compId,games:0,perf:0,runs:0,wkts:0});
ss.games++;ss.perf+=perf.score;
if(fig.bat)ss.runs+=fig.bat.runs;
if(fig.bowl)ss.wkts+=fig.bowl.wkts;
}
p.formLog.push(perf.score);
if(p.formLog.length>FORM_WINDOW)p.formLog.splice(0,p.formLog.length-FORM_WINDOW);




var fperf=perfScore(p.role,fig,fx.format,{form:true});
var formFx=null,ownBalls=(fig.bat?fig.bat.balls|0:0)+(fig.bowl?fig.bowl.balls|0:0);
if(TC.ProForm&&typeof TC.ProForm.afterMatch==='function'){


formFx=TC.ProForm.afterMatch(p,{fx:fx,fig:fig,perf:fperf.score,simulated: !!opts.simulated||(simBalls>0&&simBalls*2>=Math.max(1,ownBalls)),
opp:oppInfo.name,farewell:storyFarewell(p,fx),

ask: !!(TC.ProSkipper&&fm&&TC.ProSkipper.formAsk(fm))});
}else p.form=formFrom(p.formLog);
S.formSeries.push(p.form);
if(S.formSeries.length>40)S.formSeries.splice(0,S.formSeries.length-40);

S.log.push({
n:S.matches,season:p.season,key:fx.key,format:fx.format,level:fx.level,comp:fx.compId,stage:fx.stage,
team:meInfo.short,opp:oppInfo.name,oppShort:oppInfo.short,won:won,tied:tied,drawn:drawn,potm:isPotm,
nr:ext.noResult?true:undefined,
bat:fig.bat?{runs:fig.bat.runs,balls:fig.bat.balls,notOut:fig.bat.notOut,fours:fig.bat.fours,sixes:fig.bat.sixes,
how:fig.bat.how,pos:fig.bat.position,text:fig.bat.text||null,
inns:fig.bats.length>1?fig.bats.map(function(x){return[x.runs,x.balls,x.notOut?1:0];}):null}:null,
bowl:fig.bowl?{balls:fig.bowl.balls,overs:fig.bowl.overs,maidens:fig.bowl.maidens,runs:fig.bowl.runs,wkts:fig.bowl.wkts}:null,
catches:fig.catches,drops:fig.drops,ro:fig.runOuts,dh:fig.directHits,perf:perf.score,d:dOvr,simBalls:simBalls,simulated: !!opts.simulated,
st:fig.stumpings||undefined,
dif:proDifficulty(p.difficulty),
fd:formFx?Math.round(p.form-formFx.formBefore):undefined,

fp:fperf.score!==perf.score?fperf.score:undefined,fz:formFx&&formFx.why&&typeof formFx.why.zs==='number'?formFx.why.zs:undefined
});
fcSelectors(p,fx,fig);
if(S.log.length>LOG_MAX)S.log.splice(0,S.log.length-LOG_MAX);


sk('afterMatch',p,{fx:fx,fig:fig,formFx:formFx},null,null);

var groundKey=null;
try{groundKey=venueFor(p,fx).name||null;}catch(eG){groundKey=null;}
tallyRecord(S,'at',groundKey,fig);
tallyRecord(S,'vs',oppInfo.name,fig);
batTrialAfter(p,fx,fig,ext.position);

var ms=milestoneChecks(p,fig,fx,before,oppInfo);
var fast=bookFastest(p,fm,fx,oppInfo);

var bb=fig.bat?(fig.bat.best||fig.bat):null,bw=fig.bowl?(fig.bowl.best||fig.bowl):null,testI=fx.format==='TEST'&&fx.level==='international';
var pv={opp:oppInfo.name,team:meInfo.name,runs:bb?bb.runs:0,balls:bb?bb.balls:0,level:fx.level,ground:groundKey,
wkts:bw?bw.wkts:0,figures:bw?bw.wkts+'/'+bw.runs:''};
var pressed=false;
if(bb&&bb.runs>=100){addNews(p,'milestone',pressLine(p,testI?'test_hundred':'hundred',pv),'hundred');pressed=true;}
else if(bb&&bb.runs>=50){addNews(p,'press',pressLine(p,'fifty',pv),'fifty');pressed=true;}
if(bw&&bw.wkts>=5){addNews(p,'milestone',pressLine(p,testI?'test_fivefor':'fivefor',pv),'fivefor');pressed=true;}
else if(bw&&bw.wkts>=3){addNews(p,'press',pressLine(p,'threefor',pv),'threefor');pressed=true;}
if(fig.bats.length&&fig.bats.every(function(x){return x.runs===0&& !x.notOut;})){addNews(p,'press',pressLine(p,'duck',pv),'duck');pressed=true;}
if(fx.format==='TEST'&& !pressed){
var dec=fig.bats.filter(function(x){return x.declared&&x.notOut&&x.runs>=20;})[0];
if(dec){addNews(p,'press',pressLine(p,'declared',{runs:dec.runs}),'declared');pressed=true;}
else if(ext.drawn&&fig.bats.length&&fig.bats[fig.bats.length-1].notOut&&fig.bats[fig.bats.length-1].balls>=60){
addNews(p,'press',pressLine(p,'saved_draw',pv),'draw');pressed=true;
}
}
if(isPotm){
addNews(p,'award',pressLine(p,'potm',pv),'potm');
p.awards.push({id:'potm:'+fx.key,season:p.season,kind:'potm',name:'Player of the Match',
text:meInfo.name+' v '+oppInfo.name+' ('+fx.stage+')',comp:fx.compId});
if(S.potm===1)addMilestone(p,'firstpotm','first','First Player of the Match award, v '+oppInfo.name);
}
if(!pressed&& !isPotm&&hash(p.id+fx.key+'press')%5===0)addNews(p,'press',pressLine(p,perf.score<25?'poor':'press',pv),'press');

var xp=xpFor(p,fig,fx,won,isPotm,!!opts.simulated);

var xm=num(xr('xpMul',p,null,null,1),1);
if(xm!==1&&xp.gained>0){var xa=Math.round(xp.gained*(xm-1));xp.gained+=xa;xp.breakdown.push({label:'Academy',amount:xa});}
var lv=addXp(p,xp.gained);

if(fx.level==='international'){
p.intl.recent.push(perf.score);
if(p.intl.recent.length>TUNE.select.dropRun)p.intl.recent.shift();
updateRanking(p,perf,oppInfo.strength);
}else if(p.intl.status==='dropped')p.intl.sinceDrop++;

var w=p.cur.windows[p.cur.wi];
w.games=(w.games||0)+1;
p.cur.played.push({key:fx.key,window:fx.window,wk:fxWeek(p,fx)||undefined,dy:fxDay(p,fx)||undefined,comp:fx.compId,ck:fx.comp,stage:fx.stage,opp:fx.opp,oppName:oppInfo.name,team:meInfo.short,
home:fx.home,won:won,tied:tied,drawn:drawn,nr:ext.noResult?true:undefined,result:resultText(fm,ext,fx,p),
you:{bat:fig.bat?(fig.bat.text||fig.bat.runs+(fig.bat.notOut?'*':''))+' ('+fig.bat.balls+')':null,
bowl:fig.bowl?(fig.bowl.text||fig.bowl.wkts+'/'+fig.bowl.runs)+' ('+fig.bowl.overs+')':null}});
p.cur.queue.shift();
var Sel=TUNE.select;
if(w.id==='club'&& !activeContract(p,'domestic')&&w.games>=Sel.callAfter&&p.cur.queue.length&& !retiringNow(p)&& !tooYoung(p)&&
selOvr(p)+u19Edge(p)>=Sel.callOvr&&p.form>=Sel.callForm&& !formOut(p)){
domesticCallUp(p);
w.left=true;
p.cur.queue=[];
}else if(w.id==='club'&&w.games>=Sel.callAfter&&p.cur.queue.length&&PW()&&PW().prodigyCall(p)){
domesticCallUp(p,'prodigy');
w.left=true;
p.cur.queue=[];
}
celebrationNews(p);
yield 0;
yield*settleG(p);
var next=nextEvent(p),prog=stageNews(p,fx);

var yo={perf:perf.score,yourBatting:fig.bat,yourBowling:fig.bowl,dif:ext.dif||null,evFalls:Array.isArray(ext.evFalls)?ext.evFalls:null};
if(fx.level==='u19'&&Y()){var yp=null;try{yp=Y().afterMatch(p,fx,fm,yo);}catch(eYm){yp=null;}if(yp)prog=yp;}
if(qualNow)prog={kind:'qualified',comp:compName(p,fx.comp),to:wcName(),stage:'final',why:null,text:nationOf(p).name+' have qualified for the '+wcName()+'.'};
prog=raceAfter(p,fx,prog);
noteExit(p,prog);
var rep={
progress:prog,
elsewhere:raceElsewhere(p,fx),

spellLive:spellLiveOf(fm),
event:{key:fx.key,competition:fx.compId,level:fx.level,format:fx.format,stage:fx.stage,knockout:fx.ko,
team:meInfo,opponent:oppInfo},
won:won,tied:tied,drawn:drawn,superOver: !!ext.superOver,result:resultText(fm,ext,fx,p),
nr: !!ext.noResult,rain:fm&&fm.result&&fm.result.rain?JSON.parse(JSON.stringify(fm.result.rain)):null,
yourBatting:fig.bat,yourBowling:fig.bowl,catches:fig.catches,drops:fig.drops,dropsPlayed:fig.dropsPlayed,catchesPlayed:fig.catchesPlayed,
runOuts:fig.runOuts,directHits:fig.directHits,dives:fig.dives,
catchPct:catchPct(fig.catches,fig.drops),
stumpings:fig.stumpings||0,keeping:fig.keep?clone(fig.keep):null,
potm:P?{id:P.id,name:P.name,short:P.short,isYou:isPotm,why:P.why||''}:null,
xp:{gained:xp.gained,breakdown:xp.breakdown,levelBefore:lv.levelBefore,levelAfter:lv.levelAfter,
xp:p.xp,toNext:xpToNext(p.level)},
skillPointsGained:lv.points,points:p.points,
formBefore:formBefore,formAfter:p.form,perf:perf.score,

formInfo:formFx?{band:formFx.band,entered:formFx.entered,injury:formFx.injury?{kind:formFx.injury.kind,label:formFx.injury.label,out:formFx.injury.total}:null,
cleared: !!formFx.cleared}:null,

skipper:TC.ProSkipper&&fm?TC.ProSkipper.reportOf(fm):null,
ovr:ovr(p),ovrBefore:ovrBefore,
milestones:ms,fastest:fast,news:[],seasonOver: !next,
records:Array.isArray(yo.records)?yo.records:[],

eventInfo:fx.ev?eventInfo(p,fx):null,trophy:null
};
if(won&&fx.ko==='final'&&fx.ev!=='wcq')rep.trophy=trophyLift(p,fm,{report:rep});
yield 0;


var St=TC.ProStories;
if(St&&typeof St.afterMatch==='function'){
rep.stories=St.afterMatch(p,fm,{fx:fx,report:rep,ext:ext,fig:fig,me:meInfo,opp:oppInfo,potm:P,isPotm:isPotm,
wagon:opts.wagon||null,simulated: !!opts.simulated,next:next});
}
return rep;
}



function playedIn(fm,pid){
var t=fm&&fm.teams?fm.teams:{};
for(var s in{A:1,B:1}){
var pl=t[s]&&t[s].players;
if(pl)for(var i=0;i<pl.length;i++)if(pl[i]&&(pl[i].id===pid||pl[i].isPlayer))return true;
}
return false;
}

function replacementOf(p,fx){
try{
var withP=squad(p,fx.team,{withPlayer:true,position:battingPosition(p,fx.level,fx.team),quota:bowlingQuota(p,fx.level,fx.format),format:fx.format});
var ids={},out=null;
withP.players.forEach(function(x){ids[x.id]=1;});
squad(p,fx.team,{withPlayer:false,format:fx.format}).players.forEach(function(x){if(!out&& !ids[x.id])out=x;});
return out;
}catch(e){return null;}
}

function figuresOf(fm,row){
var f2={},k;
for(k in fm)if(Object.prototype.hasOwnProperty.call(fm,k))f2[k]=fm[k];
f2.playerId=row.id;
return extract(f2,{id:row.id,short:row.short});
}



function*doAbsentG(p,fm,fx,opts){
var ext=extract(fm,p),oppInfo=teamInfo(fx.opp,p),meInfo=teamInfo(fx.team,p);
var ab=absentFor(p,fx)||{reason:'injury'};
var winnerRef=recordFixtureResult(p,fx,ext,fm);
var won= !!(winnerRef&&winnerRef===fx.team),tied= !winnerRef&& !ext.drawn&& !ext.noResult,drawn= !winnerRef&& !!ext.drawn;
var rr=replacementOf(p,fx),repl=null;
if(rr){
var rx=figuresOf(fm,rr),rfig={bat:rx.bat,bowl:rx.bowl,bats:rx.bats,bowls:rx.bowls,catches:rx.catches,drops:0};
var rperf=perfScore(rr.role||'batter',rfig,fx.format);
var line=[rx.bat?(rx.bat.text||rx.bat.runs+(rx.bat.notOut?'*':'')):null,
rx.bowl&&rx.bowl.balls?(rx.bowl.text||rx.bowl.wkts+'/'+rx.bowl.runs):null].filter(Boolean).join(', ')||'did not bat';
repl={id:rr.id,name:rr.name,short:rr.short,role:rr.role,perf:rperf.score,line:line};
}
p.cur.played.push({key:fx.key,window:fx.window,wk:fxWeek(p,fx)||undefined,dy:fxDay(p,fx)||undefined,comp:fx.compId,ck:fx.comp,stage:fx.stage,opp:fx.opp,oppName:oppInfo.name,team:meInfo.short,
home:fx.home,won:won,tied:tied,drawn:drawn,result:resultText(fm,ext,fx,p),
you:ab.reason==='injury'?'OUT INJURED':ab.reason==='rested'?'RESTED':'NOT PICKED',absent:ab.reason});
p.cur.queue.shift();
var F=TC.ProForm,tick=null;

if(bigKnockout(fx))addNews(p,'press','From the stands: '+meInfo.name+(won?' win the '+bigName(p,fx)+' against ':tied?' tie the '+bigName(p,fx)+' with ':' lose the '+bigName(p,fx)+' to ')+oppInfo.name+'.','stands');
if(ab.reason==='injury'&&F&&typeof F.afterAbsent==='function')tick=F.afterAbsent(p,{fx:fx,repl:repl,won:won});
if(ab.reason==='rested')sk('afterRest',p,fx,ab,null);


var sel=tick&&tick.sel?tick.sel:null;
if(sel&&p.intl.status==='squad'){


if(sel.kept)addNews(p,'callup','Fit, and straight back into the '+nationOf(p).name+' side'+(sel.why&& !/^straight back in$/i.test(sel.why)?': '+sel.why:'')+'.','recall');
else{
var rn=sel.repl?sel.repl.name:ownW('the man who replaced {own.him}',p);
dropFromSquad(p,{repl:sel.repl?sel.repl.name:'',text:'Fit again, but '+rn+' keeps the place in the '+nationOf(p).name+' side ('+sel.why+'). The way back: runs and wickets in the domestic game.',
line:ownW('Lost {own.his} ',p)+nationOf(p).name+' place after an injury'+(sel.repl?' to '+sel.repl.name:'')});
var nx=p.cur.queue[0];
if(nx&&nx.window===fx.window&&fx.level==='international')p.intl.bench={w:fx.window,season:p.season,text:rn+' kept the place',repl:sel.repl};
}
}
yield*settleG(p);
var next=nextEvent(p),prog=raceAfter(p,fx,stageNews(p,fx));
noteExit(p,prog);
return{
progress:prog,
elsewhere:raceElsewhere(p,fx),
absent:{reason:ab.reason,injury:tick?tick.injury:(ab.injury||null),left:tick?tick.left:null,back: !!(tick&&tick.back),sel:sel,repl:repl},
event:{key:fx.key,competition:fx.compId,level:fx.level,format:fx.format,stage:fx.stage,knockout:fx.ko,team:meInfo,opponent:oppInfo},
won:won,tied:tied,drawn:drawn,superOver: !!ext.superOver,result:resultText(fm,ext,fx,p),
yourBatting:null,yourBowling:null,catches:0,drops:0,runOuts:0,directHits:0,dives:null,catchPct:null,potm:null,
xp:{gained:0,breakdown:[],levelBefore:p.level,levelAfter:p.level,xp:p.xp,toNext:xpToNext(p.level)},
skillPointsGained:0,points:p.points,formBefore:p.form,formAfter:p.form,perf:null,formInfo:null,
ovr:ovr(p),ovrBefore:ovr(p),milestones:[],fastest:null,news:[],seasonOver: !next,
eventInfo:fx.ev?eventInfo(p,fx):null,trophy:null
};
}


function compLabel(p,compId){
if(compId==='nt20')return nationOf(p).name+' T20 Championship';
if(compId==='sch')return nationOf(p).name+' Schools Shield';
if(compId==='dcup')return nationOf(p).name+' T20 Cup';
if(compId==='fc')return fcLg(p).name;
if(compId==='atour'||compId==='aser')return nationOf(p).name+' A tour';
var c=PD().COMPETITIONS[compId];
return c.level==='international'&&c.kind==='series'?c.short+' series':clubLg(p,compId,c).name;
}




function leagueLinesKept(p,compId){
var comps=p.cur&&isObj(p.cur.comps)?p.cur.comps:{};
for(var k in comps){
var c=comps[k];
if(!isObj(c)||c.type!=='league'||c.compId!==compId)continue;
if(isObj(c.rec)&&(isObj(c.rec.ld)||isObj(c.rec.aw)))return true;
if(isObj(c.lg)&&isObj(c.lg.ag)&&Object.keys(c.lg.ag).length>=11)return true;
}
return false;
}

function leagueLeads(p){
return(p.awards||[]).filter(function(a){return isObj(a)&&a.kind==='tour'&&a.season===p.season&& /^tour:[^:]+:(topBat|topBowl):/.test(String(a.id||''));});
}


function hasLeadHonour(p,compId,kind,season){
var id='tour:'+compId+':'+kind+':'+season;
return(p.awards||[]).some(function(a){return isObj(a)&&a.id===id;});
}



function dedupeLeadAwards(p){
if(!Array.isArray(p.awards))return 0;
var gone=[];
p.awards=p.awards.filter(function(a){
var m=isObj(a)&&a.kind==='season'? /^(runs|wkts):([^:]+):(\d+)$/.exec(String(a.id||'')):null;
if(m&&hasLeadHonour(p,m[2],m[1]==='runs'?'topBat':'topBowl',Number(m[3]))){gone.push(a);return false;}
return true;
});
if(!gone.length)return 0;
gone.forEach(function(a){
var done=false;
if(Array.isArray(p.timeline))p.timeline=p.timeline.filter(function(t){if(!done&&isObj(t)&&t.kind==='award'&&t.season===a.season&&t.text===a.name){done=true;return false;}return true;});
var h=Array.isArray(p.history)?p.history.filter(function(x){return isObj(x)&&x.season===a.season&&Array.isArray(x.awards);})[0]:null;
if(h){var i=h.awards.indexOf(a.name);if(i>=0&&h.awards.indexOf(a.name,i+1)>=0)h.awards.splice(i,1);}
});
return gone.length;
}
function seasonAwards(p){
var out=[],rng=rngFor(p.id+':awards:'+p.season),cs=p.cur.compStats;
Object.keys(cs).forEach(function(compId){
if(compId.indexOf(':')>=0)return;
var s=cs[compId],c=PD().COMPETITIONS[compId],F=PD().FORMATS[c.format];
if(s.games<3||c.kind==='series')return;
if(isEventComp(p,compId))return;
if(leagueLinesKept(p,compId))return;

var games=compGames(p,compId);
var leadR=Math.round(games*F.leaderRuns*rng.range(0.95,1.3));
var leadW=Math.round(games*F.leaderWkts*rng.range(0.95,1.3));
var name=compLabel(p,compId);
if(s.runs>=leadR&&s.runs>0&& !hasLeadHonour(p,compId,'topBat',p.season))out.push({id:'runs:'+compId+':'+p.season,season:p.season,kind:'season',comp:compId,
name:'Leading run-scorer · '+name,text:s.runs+' runs',value:s.runs,line:pressLine(p,'award_runs',{comp:name,runs:s.runs})});
if(s.wkts>=leadW&&s.wkts>0&& !hasLeadHonour(p,compId,'topBowl',p.season))out.push({id:'wkts:'+compId+':'+p.season,season:p.season,kind:'season',comp:compId,
name:'Leading wicket-taker · '+name,text:s.wkts+' wickets',value:s.wkts,line:pressLine(p,'award_wkts',{comp:name,wkts:s.wkts})});
});

Object.keys(cs).forEach(function(k){
if(k.indexOf('series:')!==0)return;
var s=cs[k],comp=p.cur.comps[k.slice(7)];
if(!comp||s.games<comp.games|| !comp.summary||comp.summary.us<=comp.summary.them||s.perf/s.games<62)return;
var opp=PD().nation(comp.opp).name,label=compLabel(p,s.compId)+' v '+opp;
out.push({id:'pots:'+k+':'+p.season,season:p.season,kind:'season',comp:s.compId,name:'Player of the Series · '+label,
text:(s.runs?s.runs+' runs':'')+(s.runs&&s.wkts?', ':'')+(s.wkts?s.wkts+' wickets':'')||s.games+' matches',
value:Math.round(s.perf/s.games),line:pressLine(p,'award_series',{opp:opp,comp:label})});
});

var sl=p.stats.seasons[p.season]||{},perfs=p.stats.log.filter(function(e){return e.season===p.season;}).map(function(e){return e.perf;});
var m=0,intlM=0;
for(var k in sl){m+=sl[k].m;if(k.split('|')[1]==='international')intlM+=sl[k].m;}
var avgPerf=perfs.length?mean(perfs):0,levelOrder=PD().LEVELS[topLevel(p)].order;
if(intlM>=6&&avgPerf>=62)out.push({id:'coty:'+p.season,season:p.season,kind:'national',name:nationOf(p).name+' Cricketer of the Year',
text:intlM+' internationals',line:pressLine(p,'award_year',{})});
else if(p.age<=23&&levelOrder>=1&&m>=8&&avgPerf>=55&& !p.flags.emerging&&(p.flags.emerging=true))out.push(
{id:'emerging:'+p.season,season:p.season,kind:'national',
name:nationOf(p).name+' Emerging Player of the Year',text:m+' matches, age '+p.age,line:pressLine(p,'award_emerging',{})});
return out.concat(moreAwards(p,sl,avgPerf));
}




var MORE={field:{min:12,per:0.45},keep:{km:10,per:1.4},six:{min:25,per:1.0},steady:{inns:10,at:25,share:0.5},
tight:{balls:180,econ:7.2},senior:{age:31,m:10,perf:60},comeback:{m:8,perf:54},fans:{at:92,m:10},
lifetime:{age:34,matches:400,caps:100},gap:3};
function moreAwards(p,sl,avgPerf){
var T=newLine(),t20=newLine(),k,M=MORE,out=[],mt=mainTeamName(p),s=p.season;
for(k in sl){mergeLine(T,sl[k]);if(k.split('|')[0]==='T20')mergeLine(t20,sl[k]);}
if(T.m<6)return out;

var add=function(key,name,text,lines,rank){
var base=name.split(' · ')[0],last=(p.awards||[]).reduce(function(m,a){return a&&String(a.name||'').split(' · ')[0]===base?Math.max(m,num(a.season,0)):m;},0);
if(last&&s-last<M.gap)return;
out.push({id:key+':'+s,season:s,kind:'season',name:name,text:text,rank:rank,line:lines[hash(p.id+':'+key+':'+s)%lines.length]});
};
var log=(p.stats.log||[]).filter(function(e){return e.season===s&&e.bat;});
var ro=num(T.ro,0),ct=num(T.ct,0),st=num(T.st,0),km=num(T.km,0);

var caps=0,C=p.intl&&p.intl.caps||{};
['T20I','ODI','Test'].forEach(function(f){if(C[f])caps+=num(C[f].matches,0);});
if(p.age>=M.lifetime.age&& !p.flags.lifetime&&(p.stats.matches>=M.lifetime.matches||caps>=M.lifetime.caps)){
p.flags.lifetime=s;
out.push({id:'lifetime:'+s,season:s,kind:'national',name:nationOf(p).name+' Lifetime Achievement Award',text:p.stats.matches+' matches',rank:0,
line:'The '+nationOf(p).name+' Lifetime Achievement Award: '+p.stats.matches+' matches and '+s+' seasons. The citation is read out by your first coach.'});
}

var Fm=TC.ProForm,inj=p.formState&&Array.isArray(p.formState.log)?p.formState.log.filter(function(x){var t=Fm&&Fm.INJURIES?Fm.INJURIES[x.kind]:null;return t&&t.sev==='serious'&&(x.season===s||x.season===s-1);}):[];
if(inj.length&&T.m>=M.comeback.m&&avgPerf>=M.comeback.perf)add('comeback','Comeback Player of the Year',T.m+' matches after the injury',
['Comeback Player of the Year. Last season the physio\'s room, this season the honours board.','Comeback Player of the Year, after the injury. The physio gets a mention in the speech.'],1);

if(p.age>=M.senior.age&&T.m>=M.senior.m&&avgPerf>=M.senior.perf)add('senior','Senior Player of the Year · '+mt,T.m+' matches at '+p.age,
[poss(mt)+' Senior Player of the Year. The young players clap the loudest.','Senior Player of the Year at '+mt+', at '+p.age+'. The prize is a carriage clock, as it has been for fifty years.'],2);

var rel=p.stories&&p.stories.rel;
if(rel&&num(rel.fans,0)>=M.fans.at&&T.m>=M.fans.m)add('fans','Fans\' Player of the Year · '+mt,'voted by the members',
['The members of '+mt+' vote you their Fans\' Player of the Year. The trophy is handed over at the last home match.','Fans\' Player of the Year at '+mt+'. The voting slips were counted in the tea room.'],3);

if(isKeeper(p)&&km>=M.keep.km&&(ct+st)/km>=M.keep.per)add('keep','Wicketkeeper of the Season · '+mt,(ct+st)+' dismissals in '+km+' matches',
['Wicketkeeper of the Season: '+(ct+st)+' dismissals in '+km+' matches.',(ct+st)+' dismissals behind the stumps for '+mt+'. Wicketkeeper of the Season.'],4);
else if(!isKeeper(p)&&ct+ro>=Math.max(M.field.min,Math.round(T.m*M.field.per)))add('field','Fielder of the Season · '+mt,ct+' catches'+(ro?', '+ro+' run outs':''),
['Fielder of the Season: '+ct+' catches'+(ro?' and '+ro+' run outs':'')+' for '+mt+'.',poss(mt)+' Fielder of the Season, with '+ct+' catches. The fielding coach is very pleased.'],4);

if(T.bat.sixes>=Math.max(M.six.min,Math.round(T.m*M.six.per)))add('six','Six-Hitter of the Season · '+mt,T.bat.sixes+' sixes',
[T.bat.sixes+' sixes this season: the Six-Hitter of the Season award.','Six-Hitter of the Season: '+T.bat.sixes+' sixes. The groundstaff kept a count of the balls they had to fetch.'],5);
var good=log.filter(function(e){return e.bat.runs>=M.steady.at;}).length;
if(log.length>=M.steady.inns&&good/log.length>=M.steady.share)add('steady','Most Consistent Batter · '+mt,good+' scores of '+M.steady.at+'+ in '+log.length+' innings',
['Most Consistent Batter: '+good+' scores of '+M.steady.at+' or more in '+log.length+' innings.','The Most Consistent Batter award for '+good+' scores of '+M.steady.at+' or more. Not flashy, just there.'],6);

if(t20.bowl.balls>=M.tight.balls&&t20.bowl.runs*6/t20.bowl.balls<=M.tight.econ){
var ec=(Math.round(t20.bowl.runs*60/t20.bowl.balls)/10).toFixed(1);
add('tight','Most Economical Bowler · '+mt,'T20 economy '+ec,['Most Economical Bowler: '+ec+' an over in T20 cricket this season.','An economy rate of '+ec+' in T20 cricket. The Most Economical Bowler award.'],7);
}
out.sort(function(a,b){return a.rank-b.rank;});
var keep=out.filter(function(a){return a.kind==='national';}),rest=out.filter(function(a){return a.kind!=='national';}).slice(0,2);
return keep.concat(rest).map(function(a){delete a.rank;return a;});
}
function poss(n){return/s$/i.test(n)?n+'\'':n+'\'s';}

function mainTeamName(p){
var c=p.contracts||{},f=seasonContract(p,'franchise'),d=seasonContract(p,'domestic');
return f&&f.teamName?f.teamName:d&&d.teamName?d.teamName:c.club&&c.club.teamName?c.club.teamName:nationOf(p).name;
}

function againLine(p,a){
var base=String(a.name||'').split(' · ')[0],n=0;
if(!base||a.kind==='potm')return'';
(p.awards||[]).forEach(function(x){if(x&&String(x.name||'').split(' · ')[0]===base)n++;});
if(n<1)return'';
var W=['','','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
return' Your '+(W[n+1]||ordinal(n+1))+' '+base+(/award$/i.test(base)?'':' award')+'.';
}
function compGames(p,compId){
var n=0;
Object.keys(p.cur.comps).forEach(function(k){
var c=p.cur.comps[k];
if(c.type==='league'&&c.compId===compId)n=c.schedule.length+(c.ko?1:0);
else if(c.type==='cup'&&c.compId===compId)n=3+2;
else if(c.type==='event'&&c.compId===compId&&c.t)n=c.t.fx.filter(function(f){return f.a==='nat:'+p.nation||f.b==='nat:'+p.nation;}).length;
});
return Math.max(n,(p.cur.compStats[compId]||{}).games||0);
}
function topLevel(p){
if(schoolNow(p))return'school';
if(p.intl.status==='squad'&& !intlAllRetired(p))return'international';
if(activeContract(p,'franchise'))return'franchise';
if(activeContract(p,'domestic'))return'domestic';
return'club';
}
function seasonForm(p){
var perfs=p.stats.log.filter(function(e){return e.season===p.season;}).map(function(e){return e.perf;});
return perfs.length?Math.round(mean(perfs)):50;
}
function pickPromise(p,rng,preferred){
var act=xr('actPromise',p,null,null,null);
if(act)return act;
var list=PD().PROMISES[roleId(p)]||PD().PROMISES[p.role]||['squad'];

if(p.role==='batter'&&(p.batOrder==='middle'||p.batOrder==='lower'))list=[p.batOrder==='middle'?'middle_order':'finisher'];
if(preferred&&list.indexOf(preferred)>=0)return preferred;
return rng.pick(list);
}
function naturalPromise(p){
var act=xr('actPromise',p,null,null,null);
if(act)return act;
var o=batOvrOf(p.ratings);
if(p.role==='batter')return p.batOrder==='middle'?'middle_order':p.batOrder==='lower'?'finisher':o>=72?'opener':'top_order';
if(p.role==='pace')return p.ratings.variation>=60?'death_bowler':'new_ball';
if(p.role==='spin')return'middle_overs';
return o>=bowlOvrOf(p.ratings,p.style)?'batting_ar':'bowling_ar';
}
function makeOffer(p,slot,ref,salary,length,promise,rng,blurb){
var info=teamInfo(ref,p);
if(p.batWish)promise=batOffer(p,slot,ref,info,promise);
var o={id:'o'+(++p.seq),slot:slot,team:ref,teamName:info.name,short:info.short,kit:clone(info.kit),
host:info.host?clone(info.host):null,
level:info.level,salary:Math.round(salary*fanPull(p,info.level)/500)*500,length:length,promise:promise,
promiseText:PD().PROMISE_TEXT[promise]||promise,perk:rng.pick(PD().PERKS),season:p.season+1,
blurb:blurb||''};


if(TC.ProEconomy&&typeof TC.ProEconomy.onOffer==='function'){try{TC.ProEconomy.onOffer(p,o);}catch(eO){}}
return o;
}


function fanPull(p,level){
if(level!=='franchise'|| !p.stories|| !p.stories.rel)return 1;
return 1+(clamp(num(p.stories.rel.fans,30),0,100)-30)*0.0025;
}







function schoolOffers(p){
var T=TUNE.school,sf=seasonForm(p),rng=rngFor(p.id+':offers:'+p.season),offers=[],seen={};
var local=startClubRef(p),li=teamInfo(local,p),clubs=PD().CLUBS.slice().sort(function(a,b){return b.strength-a.strength||(a.id<b.id? -1:1);});
var band=sf>=T.strong?'strong':sf>=T.good?'good':'quiet';
var add=function(ref,blurb){if(seen[ref]|| !teamInfo(ref,p))return;seen[ref]=1;offers.push(makeOffer(p,'club',ref,0,1,'club',rng,blurb));};
var others=clubs.filter(function(c){return'club:'+c.id!==local;});
if(band==='strong'){
add('club:'+others[0].id,'Their scout watched the Big Match and wrote one word: your name. A strong side: you earn your place in the order.');
add('club:'+others[1].id,'Their captain rang the school office in person. A good side, and they want you in it this season.');
}else if(band==='good'){
var up=others.filter(function(c){return c.strength>li.strength;});
var pick=up.length?up[hash(p.id+':up')%up.length]:others[0];
add('club:'+pick.id,'Their scout saw two of your innings and stayed for tea. A step up: you will have to fight for the top four.');
}else{
var down=others.filter(function(c){return c.strength<li.strength;}),low=down.length?down[down.length-1]:others[others.length-1];
add('club:'+low.id,'They are short of players and they say so. You will bat in the top four and bowl when you like.');
}
add(local,li.name+', your local club. They have kept a peg in the changing room for you since you were twelve.');
if(band==='quiet')offers.reverse();
p.scout={band:band,form:sf,season:p.season};
return offers;
}


function raiseWords(was,now){
if(!(was>0)|| !(now>0))return'';
var r=now/was-1;
if(r>=1)return', on more than double the money';
return r>=0.05?', with a raise of '+Math.round(r*100)+'%':'';
}
function makeOffers(p){
if(schoolNow(p))return schoolOffers(p);
var S=TUNE.select,o=selOvr(p)+u19Edge(p),sf=seasonForm(p),rng=rngFor(p.id+':offers:'+p.season),offers=[],next=p.season+1;
var dom=activeContract(p,'domestic'),domNext=activeContract(p,'domestic',next);
var fr=activeContract(p,'franchise'),frNext=activeContract(p,'franchise',next);
var provs=nationOf(p).provinces;
if(!domNext){
if(!youngGate(p)&&(dom||domOfferOk(p))){
var homeRef=dom?dom.team:'dom:'+p.home,LY=TUNE.loyal,dBase=12000+o*450;






var tenure=dom?Math.max(1,p.season-num(dom.since,num(dom.from,p.season))+1):0;
var raise=dom?Math.min(LY.max,LY.per*tenure):0;
var capt= !!(dom&&p.captaincy&&p.captaincy.roles&&p.captaincy.roles.dom&&p.captaincy.roles.dom.team===homeRef);
var rivals= !dom?(o>=60?2:1)
:tenure>=2&&(devOutput(p,12,false).have>=LY.form||p.intl.status==='squad')&&rng()<LY.chance?(o>=60?2:1):0;
var seen={};
seen[homeRef]=true;
var stay=makeOffer(p,'domestic',homeRef,dBase*(1+raise),2,naturalPromise(p),rng,!dom?'Your home province. They know where you live.':'');


if(dom)stay.blurb='They would like you to stay'+raiseWords(num(dom.salary,0),stay.salary)+'.'+(capt?' The armband stays yours.':' They have said so twice.');
offers.push(stay);
for(var rv=0,tries=0;rv<rivals&&tries<40;tries++){
var pv=rng.pick(provs),ref='dom:'+pv.id;
if(seen[ref])continue;
seen[ref]=true;
rv++;
offers.push(makeOffer(p,'domestic',ref,dBase*(dom?rng.range(LY.pay[0],LY.pay[1]):rng.range(1.05,1.35)),rng.pick([1,2,3]),pickPromise(p,rng),rng,
dom?'A rival province. They watched your season, every ball of it. The drive is longer.':'A rival province. Better money, longer drive.'));
}
}else{
var home=startClubRef(p),hc=teamInfo(home,p);
offers.push(makeOffer(p,'club',home,0,1,'club',rng,hc.name+' would like you back. The pay is a meal voucher.'));
}
}
if(!frNext&&(dom||domNext)&& !fmtRetired(p,'TPL')){
var domForm=domesticForm(p),oF=o+(pathNext(p)==='white'?PATH.frBar:0);



var keep= !!(fr&&fr.promise!=='replacement'&&oF>=S.frOfferOvr-2&&PD().FRANCHISES.some(function(f){return'tpl:'+f.id===fr.team;}));
if(PLg()&&keep){
var kb=90000+Math.pow(Math.max(0,o-55),2)*2600;



rng();
var kf=0.8+0.5*(hash(p.id+':ret:'+fr.team)%1000)/1000;
offers.push(makeOffer(p,'franchise',fr.team,kb*kf,rng.pick([1,2,2,3]),pickPromise(p,rng,naturalPromise(p)),rng,'Retention offer. They kept your locker as it was.'));
}else if(!PLg()&&(oF>=S.frOfferAlways||(oF>=S.frOfferOvr&&domForm>=S.frOfferForm)||(fr&&fr.promise!=='replacement'&&oF>=S.frOfferOvr-2))){
var list=PD().FRANCHISES.slice().sort(function(a,b){return hash(p.id+p.season+a.id)-hash(p.id+p.season+b.id);});
var k=o>=72?3:2;
if(fr)list=[PD().franchise(fr.team.split(':')[1])].concat(list.filter(function(f){return'tpl:'+f.id!==fr.team;}));
for(var i=0;i<k;i++){
var base=90000+Math.pow(Math.max(0,o-55),2)*2600;
offers.push(makeOffer(p,'franchise','tpl:'+list[i].id,base*rng.range(0.8,1.3),rng.pick([1,2,2,3]),pickPromise(p,rng,i===0?naturalPromise(p):null),rng,
i===0&&fr?'Retention offer. They kept your locker as it was.':list[i].blurb));
}
}
}
if(p.intl.status==='squad'&&(p.intl.caps.T20I||p.intl.caps.ODI||(pathNext(p)==='red'&&p.intl.caps.Test))&& !activeContract(p,'central',next)&& !intlAllRetired(p)){
var nat=nationOf(p);


var CL=CENTRAL_LINES,cl=CL[hash(p.id+':central:'+p.season)%CL.length].replace('{chair}',chairman(p)||'The chairman of selectors');
offers.push(makeOffer(p,'central','nat:'+p.nation,(40000+nat.strength*260000)*(0.8+(o-60)/50),1,naturalPromise(p),rng,cl));
}
return offers;
}
var CENTRAL_LINES=[
'A national central contract. The paperwork is one page, in a very large envelope.',
'A national central contract, from {chair}, the chairman of selectors: "We want you fit and ready for every series."',
'A national central contract. The board pays you for the whole year, and the board decides when you rest.',
'A national central contract. {chair} rang to say it is coming: "You have earned it. Now keep it."',
'A national central contract: a year\'s pay from the board, a fitness test in the first week, and the national team\'s doctor on call.'
];



function domOfferOk(p){
var S=TUNE.select,o=selOvr(p)+u19Edge(p);
return!youngGate(p)&&(o>=S.domOfferAlways||(o>=S.domOfferOvr&&seasonForm(p)>=S.domOfferForm));
}
function domesticForm(p){
var perfs=p.stats.log.filter(function(e){return e.season===p.season&&e.level==='domestic';}).map(function(e){return e.perf;});
return perfs.length?Math.round(mean(perfs)):seasonForm(p);
}
function seasonSummary(p){
var st=stats(p,{season:p.season});
return{season:p.season,age:p.age,m:st.matches,runs:st.batting.runs,avg:st.batting.avg,sr:st.batting.sr,
hsText:st.batting.hsText,wkts:st.bowling.wkts,bowlAvg:st.bowling.avg,econ:st.bowling.econ,bbi:st.bowling.bbi,
catches:st.fielding.catches,potm:st.potm,won:st.won,ovr:ovr(p),form:p.form};
}
function teamsThisSeason(p){
var out=[],seen={};
p.cur.played.forEach(function(x){
if(x.team&& !seen[x.team]){seen[x.team]=true;out.push(x.team);}
});

return out;
}
function endSeason(p){
if(COMPLETING&&p&&p.cur)return{error:'busy'};
return drain(endSeasonG(p));
}

function endSeasonAsync(p,o){return stepAsync(endSeasonG,p,o);}
function advanceSeasonAsync(p,o){return stepAsync(advanceSeasonG,p,o);}
function stepAsync(G,p,o){
if(COMPLETING)return Promise.resolve({error:'busy'});
var g;
try{g=G(p);}catch(e){return Promise.reject(e);}
return runSliced((function*(){COMPLETING=p||{};try{return yield*g;}finally{COMPLETING=null;}})(),o&&o.sliceMs);
}
function*endSeasonG(p){
if(!p|| !p.cur)return{error:'no_career'};
if(p.cur.ended)return p.cur.review;
if(p.cur.queue.length)return{error:'in_progress'};

if(p.cur.wi>=p.cur.windows.length&&(yield*koRescueG(p)))return{error:'in_progress'};
if(worldOn(p)){
try{if(typeof TC.World.advanceToG==='function')yield*TC.World.advanceToG(TC.World.SEASON_WEEKS);else TC.World.advanceTo(TC.World.SEASON_WEEKS);TC.World.touchCareer(p);}catch(e){}
yield 0;
}
sink=[];


var natRev=null;
if(worldOn(p)&&typeof TC.World.seasonEnd==='function'){try{natRev=TC.World.seasonEnd();}catch(eN){natRev=null;}yield 0;}
if(worldOn(p)){try{worldNews(p);}catch(e){}}


if(natRev&&Array.isArray(natRev.news))natRev.news.forEach(function(x){
for(var i=0;i<Math.min(p.news.length,40);i++)if(p.news[i].text===x.text)return;
addNews(p,'world',x.text,'status');
});
var natMine=natRev&&natRev.mine&&natRev.mine.code===p.nation?clone(natRev.mine):null;
if(natMine)nationSeason(p,natMine);


if(TC.ProBook&&typeof TC.ProBook.archiveSeason==='function'){try{TC.ProBook.archiveSeason(p);}catch(eT){}}
var awards=seasonAwards(p);

awards.forEach(function(a){var ag=againLine(p,a);p.awards.push(a);addNews(p,'award',(a.line||a.name)+ag,'season');timelineAdd(p,'award',a.name);});

awards=leagueLeads(p).map(function(a){return clone(a);}).concat(awards);
var salary=0,pay=[];
['club','domestic','franchise','central'].forEach(function(slot){
var c=activeContract(p,slot);

if(c&&c.salary){var amt=Math.round(num(xr('pay',p,slot,c.salary,c.salary),c.salary));salary+=amt;pay.push({slot:slot,team:c.teamName,amount:amt});}
});

if(PLg())PLg().pay(p).forEach(function(x){salary+=x.amount;pay.push({slot:'league',team:x.team,amount:x.amount,lg:x.lg});});
p.earnings+=salary;


var xrEnd=xr('afterSeason',p,null,null,null);
var offers=makeOffers(p);
offers=xr('offers',p,offers,null,offers)||offers;
offers=sk('offers',p,offers,null,offers)||offers;
offers=pathOffers(p,offers);

var lgEnd=PLg()?PLg().endSeason(p):null;
if(lgEnd&&lgEnd.offers.length)offers=offers.concat(lgEnd.offers);
if(Fr())offers=Fr().offers(p,offers);
if(Std()){try{offers=Std().offers(p,offers)||offers;}catch(eSo){}}
p.offers=offers;
offers.forEach(function(o){
addNews(p,'offer',pressLine(p,'offer',{team:o.teamName,salary:money(o.salary),perk:o.perk},o.id),'offer');
});
var summary=seasonSummary(p);
var sel={status:p.intl.status,level:topLevel(p),ovr:ovr(p),form:p.form,
text:selectionText(p)};
p.history.push({season:p.season,age:p.age,ovr:ovr(p),level:topLevel(p),teams:teamsThisSeason(p),summary:summary,
awards:awards.map(function(a){return a.name;}),earnings:salary});
var review={season:p.season,awards:awards,offers:clone(offers),selection:sel,summary:summary,
earnings:{season:salary,total:p.earnings,lines:pay},news:sink,nation:natMine,xroads:xrEnd};


var bs0=batWishOn(p)?batSide(p):null,ba=bs0?batRow(p,bs0.team):null;
if(ba&&ba.trial&&ba.s!==p.season){ba=clone(ba);ba.trial=null;}
if(ba)review.batting={want:ba.want,label:BAT.label[ba.want],ans:ba.ans,trial:ba.trial?clone(ba.trial):null,
text:ba.trial?(ba.trial.done==='stuck'?'The batting trial at '+BAT.word[ba.want]+' stuck: '+ba.trial.runs+' runs in '+ba.trial.of+'.':ba.trial.done==='reverted'?'The batting trial at '+BAT.word[ba.want]+' ended: '+ba.trial.runs+' runs in '+ba.trial.of+', back down the order.':'The batting trial at '+BAT.word[ba.want]+' did not finish: '+ba.trial.n+' of '+ba.trial.of+' matches.')
:'You asked for '+BAT.label[ba.want].toLowerCase()+': '+(ba.ans==='yes'?'yes.':'no.')};
yield 0;

if(TC.ProStories&&typeof TC.ProStories.afterSeason==='function'){try{TC.ProStories.afterSeason(p,review);}catch(e){}}

if(TC.ProCare&&typeof TC.ProCare.afterSeason==='function'){try{review.coach=TC.ProCare.afterSeason(p,review);}catch(eC){review.coach=null;}}

if(TC.ProTales&&typeof TC.ProTales.afterSeason==='function'){try{review.tale=TC.ProTales.afterSeason(p);}catch(eTl){review.tale=null;}}

if(TC.ProClass&&typeof TC.ProClass.afterSeason==='function'){try{review.cls=TC.ProClass.afterSeason(p,review);}catch(eCl){review.cls=null;}}

if(TC.ProGoals&&typeof TC.ProGoals.afterSeason==='function'){try{review.goals=TC.ProGoals.afterSeason(p,review);}catch(eGl){review.goals=null;}}

if(TC.ProHeir&&typeof TC.ProHeir.afterSeason==='function'){try{review.heir=TC.ProHeir.afterSeason(p,review);}catch(eHr){review.heir=null;}}

if(TC.ProFamily&&typeof TC.ProFamily.afterSeason==='function'){try{review.family=TC.ProFamily.afterSeason(p,review);}catch(eFm){review.family=null;}}
yield 0;



if(TC.ProEconomy&&typeof TC.ProEconomy.afterSeason==='function'){try{review.money=TC.ProEconomy.afterSeason(p,review);}catch(eM){review.money=null;}}
sink=null;
p.cur.ended=true;
p.cur.review=review;
return review;
}


function nationSeason(p,m){
if(!m|| !m.granted)return;
if(!isObj(p.flags))p.flags={};
p.flags.testStatus=p.season+1;
addMilestone(p,'teststatus','record',nationOf(p).name+' granted Test status',{season:p.season});
}


function testSince(p){
var n=nationOf(p);
if(n.testNation|| !worldOn(p)||typeof TC.World.nations!=='function')return 0;
if(p.flags&&p.flags.testStatus)return p.flags.testStatus;
try{var rows=TC.World.nations();for(var i=0;i<rows.length;i++)if(rows[i].code===p.nation)return rows[i].earned?num(rows[i].since,0):0;}catch(e){}
return 0;
}

function firstTestNow(p,comp){
var ts=testSince(p);
return!!(ts&&ts===p.season&&comp&&comp.compId==='test'&& !(comp.results&&comp.results.length)&& !(p.flags&&p.flags.firstTestSeen));
}


function firstTestInfo(p,comp){
var tests=0;
PD().NATION_CODES.forEach(function(c){if(natTests(p,c,p.season))tests++;});
return{nation:p.nation,opp:comp.opp||null,n:tests,home:comp.home!==false,cap:firstTestCap(p)};
}
function firstTestCap(p){return 1+(hash(p.id+':firstTest')%11);}



function selBarOvr(p){
var thr=intlThreshold(p),Pw=PW(),S=TUNE.select;
try{
if(Pw&&typeof Pw.selO==='function'){
var need=num(p.intl&&p.intl.atours,0)>=1?thr:thr+num(S.directGap,0);
return need-(Pw.selO(p)-ovr(p));
}
}catch(e){}
return thr;
}
function selectionText(p){

if(schoolNow(p))return p.scout&&p.scout.band==='strong'?'The clubs have been watching, and they liked it. At sixteen, one of them signs you.':'The clubs have been watching. At sixteen, one of them signs you.';
if(tooYoung(p))return'Club cricket at sixteen. The province looks from seventeen.';
var I=p.intl,o=ovr(p),thr=Math.round(selBarOvr(p));
if(intlAllRetired(p))return'Retired from international cricket. Your province and the franchises have the diary now.';
if(I.status==='squad')return'In the '+nationOf(p).name+' squad.';
if(I.status==='dropped')return'Dropped by '+nationOf(p).name+'. Selectors want runs and wickets in the domestic game.';
if(o>=thr-6)return'On the selectors\' radar. OVR '+thr+'+ and good form gets a national call-up.';
return'Keep improving. The national selectors look at players rated '+thr+'+ (your OVR, out of 99).';
}
function acceptOffer(p,id){
var o=null,i;
for(i=0;i<p.offers.length;i++)if(p.offers[i].id===id)o=p.offers[i];
if(!o)return{error:'offer'};
var from=p.cur&&p.cur.ended?p.season+1:p.season;
if(/^lg:/.test(String(o.slot))){
var lr=PLg()?PLg().acceptRetention(p,o):{error:'offer'};
p.offers=p.offers.filter(function(x){return x.slot!==o.slot;});
return lr;
}
var c={team:o.team,teamName:o.teamName,level:o.level,salary:o.salary,promise:o.promise,from:from,
until:from+o.length-1,length:o.length,perk:o.perk};
var had=p.contracts[o.slot];

if(had&&o.slot!=='club'&&from>p.season&&num(had.from,0)<=p.season&&(had.until===null||had.until===undefined||num(had.until,0)>=p.season))
c.was={team:had.team,teamName:had.teamName,level:had.level,salary:had.salary,promise:had.promise,from:had.from,until:had.until};

if(o.slot==='domestic')c.since=had&&had.team===o.team?num(had.since,num(had.from,from)):from;
if(o.slot==='club'){c.until=null;p.contracts.club=c;}
else p.contracts[o.slot]=c;




var renewal= !!(had&&had.team===o.team&&num(had.until,0)>=from-1);
if(o.slot==='franchise'&& !renewal){
var fr=PD().franchise(String(o.team).split(':')[1]);
emitCallup(p,{level:'franchise',format:null,team:o.team,teamName:o.teamName,host:fr&&fr.nation?fr.nation:p.nation,squad:o.teamName});
}else if(o.slot==='domestic'&& !(p.callupEver&&p.callupEver['domestic:-'])){
emitCallup(p,{level:'domestic',format:null,team:o.team,teamName:o.teamName,host:p.nation,squad:o.teamName});
}else if(o.slot==='domestic'&& !(had&&had.team===o.team)){
emitCallup(p,{level:'domestic',format:null,team:o.team,teamName:o.teamName,host:p.nation,squad:o.teamName,move:true});
}
if(o.slot==='domestic')p.home=o.team.split(':')[1];
p.offers=p.offers.filter(function(x){return x.slot!==o.slot;});
addNews(p,'offer',pressLine(p,'signed',{team:o.teamName}),'signed');
if(TC.ProFeed&&typeof TC.ProFeed.onEvent==='function'&&o.slot!=='club'&& !(had&&had.team===o.team)){
try{TC.ProFeed.onEvent(p,{kind:'signed',team:o.teamName,teamRef:o.team,teamShort:o.short});}catch(e){}
}
timelineAdd(p,'contract','Signed with '+o.teamName+' ('+(o.promiseText||o.promise)+', '+o.length+' season'+(o.length>1?'s':'')+')');
if(p.cur&& !p.cur.ended)batSync(p);
return{ok:true,contract:clone(c)};
}
function ageing(p){
var changes=[],rng=rngFor(p.id+':age:'+p.season),r=p.ratings;

var ecoAge=(TC.ProEconomy&&typeof TC.ProEconomy.ageMul==='function')?clamp(num(TC.ProEconomy.ageMul(p),1),0.25,1):1;



ecoAge=Math.max(TUNE.decline.coachFloor,ecoAge)*fmtAgeMul(p);
var push=fmtPush(p);




var D=TUNE.decline,C=isObj(p.ageCap)?p.ageCap:(p.ageCap={}),G=D.group[declineGroup(p)];
ratingKeysOf(p).forEach(function(k){
var step=declineStep(p,k,p.age-push,G);
if(!(step>0))return;
step*=ecoAge;
C[k]=Math.round(Math.max(40,ageCapOf(p,k)-step)*10)/10;
var b=r[k],drop=D.rating*step,whole=Math.floor(drop),top=capOf(p,k);
if(rng()<drop-whole)whole++;
var v=Math.max(15,Math.min(top,r[k]-whole));
if(v>r[k])v=r[k];
if(v!==b){r[k]=v;changes.push({key:k,from:b,to:v,cap:v===top||undefined});}
});
return changes;
}

function ratingLabel(k){
var L=(PD().RATINGS||[]).concat(PD().KEEP_RATING?[PD().KEEP_RATING]:[]);
for(var i=0;i<L.length;i++)if(L[i].key===k)return L[i].name;
return String(k);
}


function declineGroup(p){
if(p.role==='pace')return styleOf(p).type==='fast'?'fast':'medium';
if(p.role==='spin')return'spin';
if(isAllrounder(p.role))return'medium';
return'batter';
}

function declineStep(p,k,age,G){
var D=TUNE.decline,kd=kindOf(p,k);
G=G||D.group[declineGroup(p)];
if(kd==='craft')return 0;
if(kd==='reflex'){if(age<G.reflex)return 0;return D.reflexStep[0]+D.reflexStep[1]*(age-G.reflex);}
if(age<G.phys)return 0;
var n=age-G.phys;
if(k==='pace'&&declineGroup(p)==='fast')return D.paceStep[0]*(1+D.paceStep[1]*n);
return num(D.w[k],0.5)*(D.physStep[0]+D.physStep[1]*n);
}
function advanceSeason(p){
if(COMPLETING&&p&&p.cur)return{error:'busy'};
return drain(advanceSeasonG(p));
}
function*advanceSeasonG(p){
if(!p|| !p.cur)return{error:'no_career'};
if(p.retired)return{error:'retired'};
if(!p.cur.ended){var r=yield*endSeasonG(p);if(r&&r.error)return r;}
WP=p;
sink=[];
var slots={};
p.offers.forEach(function(o){if(!slots[o.slot]&& !(Fr()&&Fr().agentSkips(p,o)))slots[o.slot]=o;});
for(var s in slots){
acceptOffer(p,slots[s].id);

addNews(p,'offer',PD().freshLine?fill(PD().freshLine(p,'agent_signed',null,hash(p.id+':agent:'+p.season+':'+s)),{team:slots[s].teamName})
:'Your agent signed the '+slots[s].teamName+' offer for you.','auto');
}
p.offers=[];
var wasSchool=schoolNow(p);
p.season++;
p.age++;
if(wasSchool)toClub(p);
var changes=ageing(p);


if(changes.length){
var aLine=PD().ageLine?PD().ageLine(p):pressLine(p,'ageing',{n:p.age});
if(aLine)addNews(p,'press',aLine,'age');
}


var took=changes.filter(function(c){return c.to<c.from;}).sort(function(a,b){return(b.from-b.to)-(a.from-a.to);}).slice(0,3);

var yTail=PD().freshLine?PD().freshLine(p,'years_tail',null,hash(p.id+':years:'+p.season)):'Points cannot buy those back: age has set a new ceiling.';
if(took.length)addNews(p,'note','THE YEARS: '+took.map(function(c){return ratingLabel(c.key).toUpperCase()+' '+c.from+' \u2192 '+c.to;}).join(', ')+'.'+(yTail?' '+yTail:''),'age');
sk('seasonTurn',p,{changes:changes,school:wasSchool},null,null);
if(p.age===36+fmtPush(p))addNews(p,'press',pressLine(p,'retire_hint',{}),'retire');

if(TC.ProForm&&typeof TC.ProForm.offSeason==='function'){try{TC.ProForm.offSeason(p);}catch(e){}}
if(p.intl)p.intl.bench=null;
['domestic','franchise','central'].forEach(function(slot){
var c=p.contracts[slot];
if(c&&c.until!==null&&c.until<p.season)p.contracts[slot]=null;
});


var turn=xr('seasonTurn',p,{school:wasSchool},null,null);
pathTurn(p);

if(TC.ProStories&&typeof TC.ProStories.bodyCall==='function'){try{TC.ProStories.bodyCall(p);}catch(eBd){}}
yield 0;
yield*startSeasonG(p);
if(worldOn(p)){try{TC.World.touchCareer(p);worldNews(p);}catch(e){}}

if(TC.ProCaptain&&typeof TC.ProCaptain.review==='function'){try{TC.ProCaptain.review(p,'season');}catch(e){}}

if(TC.ProClass&&typeof TC.ProClass.season==='function'){try{TC.ProClass.season(p);}catch(eCl){}}

if(TC.ProGoals&&typeof TC.ProGoals.seasonTurn==='function'){try{TC.ProGoals.seasonTurn(p);}catch(eGl){}}

if(TC.ProHeir&&typeof TC.ProHeir.seasonTurn==='function'){try{TC.ProHeir.seasonTurn(p);}catch(eHr){}}
var news=sink;
sink=null;
WP=null;
return{ok:true,season:p.season,age:p.age,changes:changes,news:news,turn:turn};
}


function toClub(p){
var c=p.contracts.club,info=c&&teamInfo(c.team,p);
if(!info||info.kind!=='club'){
var ref=startClubRef(p),ci=teamInfo(ref,p);
p.contracts.club={team:ref,teamName:ci.name,level:'club',salary:0,promise:'club',from:p.season,until:null,length:0,
perk:'a meal voucher and a key to the roller shed'};
info=ci;
}
delete p.stage;
p.startClub=p.contracts.club.team;
var sn=p.school&&p.school.name?p.school.name:'school';
timelineAdd(p,'start','Left '+sn+' for '+info.name+', aged '+p.age);
addNews(p,'press',pressLine(p,'welcome',{}),'welcome');




if(!Array.isArray(p.callups))p.callups=[];
if(!p.callups.some(function(x){return x&&x.level==='club';})){
p.callups.push({id:'cu-club',kind:'callup',level:'club',format:null,team:p.contracts.club.team,teamName:info.name,nation:p.nation,host:p.nation,
squad:info.name,firstEver:true,season:p.season,seen:false});
}
}
function canRetire(p){return!!p&&p.age>=30&& !p.retired;}
function retire(p){
if(!canRetire(p))return{error:'too_young'};
p.retired=true;
timelineAdd(p,'retired','Retired, aged '+p.age);
if(TC.ProCaptain&&typeof TC.ProCaptain.review==='function'){try{TC.ProCaptain.review(p,'retired');}catch(e){}}
return{ok:true};
}






































var FMT={
ids:['TEST','ODI','T20I','TPL'],intl:['TEST','ODI','T20I'],minAge:28,comebackForm:60,
ageMul:0.06,ageMulMin:0.76,push:[1,3],injury:0.05,injuryMin:0.85,backGap:2,backForm:52,

names:{TEST:['Test cricket','Tests','TEST CRICKET','Test'],ODI:['one-day internationals','ODIs','ODIS','ODI'],
T20I:['T20 internationals','T20Is','T20IS','T20I'],TPL:['franchise cricket','franchise cricket','FRANCHISE CRICKET','franchise'],
INTL:['international cricket','internationals','INTERNATIONAL CRICKET','national']},

weeks:{intl1:3,test:3,tpl:9,intl2:3,intl3:3,wc:6},first:{intl1:1,test:1,tpl:1}
};
function fmtState(p){return p&&isObj(p.fmts)&&isObj(p.fmts.ret)?p.fmts:null;}
function fmtEnsure(p){
var s=isObj(p.fmts)?p.fmts:(p.fmts={});
s.v=1;
if(!isObj(s.ret))s.ret={};
for(var k in s.ret){
if(FMT.ids.indexOf(k)<0|| !isObj(s.ret[k])){delete s.ret[k];continue;}
var fr0= !!s.ret[k].fr;
s.ret[k]={s:int(s.ret[k].s,1,200,num(p.season,1)),age:int(s.ret[k].age,15,60,num(p.age,28)),m:int(s.ret[k].m,0,1e7,0)};
if(fr0)s.ret[k].fr=true;
}
if(!(isObj(s.back)&&FMT.ids.indexOf(s.back.f)>=0))s.back=null;
else s.back={f:s.back.f,s:int(s.back.s,1,200,num(p.season,1)),age:int(s.back.age,15,60,num(p.age,28)),gate: !!s.back.gate,told:typeof s.back.told==='string'?s.back.told:undefined};
s.log=(Array.isArray(s.log)?s.log:[]).filter(function(x){return isObj(x)&&typeof x.f==='string'&&(x.k==='retire'||x.k==='back');}).slice(-24);
return s;
}
function fmtRetired(p,f){var s=fmtState(p);return!!(s&&s.ret[f]);}
function fmtCount(p){var s=fmtState(p),n=0;if(s)FMT.ids.forEach(function(f){if(s.ret[f])n++;});return n;}
function intlAllRetired(p){return fmtRetired(p,'TEST')&&fmtRetired(p,'ODI')&&fmtRetired(p,'T20I');}
function fmtAgeMul(p){return Math.max(FMT.ageMulMin,1-FMT.ageMul*fmtCount(p));}
function fmtPush(p){var n=fmtCount(p);return(n>=FMT.push[0]?1:0)+(n>=FMT.push[1]?1:0);}
function fmtInjuryMul(p){return Math.max(FMT.injuryMin,1-FMT.injury*fmtCount(p));}

function fmtOfComp(comp){
if(!comp)return null;
if(comp.type==='series')return comp.compId==='test'?'TEST':comp.compId==='odi'?'ODI':comp.compId==='t20i'?'T20I':null;
if(comp.type==='event'){
var c=PD().COMPETITIONS[comp.compId],F=comp.t&&comp.t.format?comp.t.format:c?c.format:null;
return F==='TEST'?'TEST':F==='ODI'?'ODI':F?'T20I':null;
}
if(comp.type==='cup')return'T20I';
return comp.compId==='tpl'?'TPL':null;
}
function fmtCompFormat(cid){return cid==='test'?'TEST':cid==='odi'?'ODI':'T20I';}
function andList(a){return a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0]||'';}

function fmtRest(p,R){
R=R||function(f){return fmtRetired(p,f);};
var kept=FMT.intl.filter(function(f){return!R(f);}).map(function(f){return FMT.names[f][1];});
if(kept.length===3)return R('TPL')?'international cricket':'international cricket and the TPL';
if(kept.length)return andList(kept);
return R('TPL')?'domestic cricket':'franchise and domestic cricket';
}


function convPlan(p,f,n,R){
R=R||function(x){return fmtRetired(p,x);};

var odi= !R('ODI'),t20= !R('T20I'),test= !R('TEST')&& !womenOf(p)&&natTests(p,p.nation,p.season)&& !!(p.cur&&p.cur.order!==2||testGate(p).ok);
n=Math.max(1,n|0);
if(f==='TEST')return odi&&t20?[['odi',Math.max(1,n-1)],['t20i',Math.max(1,n-1)]]:odi?[['odi',n]]:t20?[['t20i',n]]:null;
if(f==='ODI')return t20?[['t20i',n]]:test?[['test',n]]:null;
if(f==='T20I')return odi?[['odi',n]]:test?[['test',n]]:null;
return null;
}

function playedTpl(p){
var L=p.stats&&p.stats.lines?p.stats.lines[lineKey('T20','franchise')]:null,s=fmtState(p);
return!!(L&&L.m>0)|| !!activeContract(p,'franchise')|| !!(s&&s.ret.TPL&&s.ret.TPL.fr);
}

function fmtExtraOpp(p,season){
var opps=seriesOpponents(p,season),list=PD().NATION_CODES.filter(function(c){return c!==p.nation&&opps.indexOf(c)<0;});
return list.length?list[hash(p.id+':xopp:'+season)%list.length]:null;
}


function tplPlan(p,R){
R=R||function(x){return fmtRetired(p,x);};
if(!p.intl||p.intl.status!=='squad'||tooYoung(p))return null;
var wb=[];
if(!R('ODI'))wb.push('odi');
if(!R('T20I'))wb.push('t20i');
var opp=fmtExtraOpp(p,p.season);
if(!wb.length|| !opp)return null;
var plan=wb.length===2?[['odi',3],['t20i',3]]:[[wb[0],5]];
plan.opp=opp;plan.home=hash(p.id+':xhome:'+p.season)%2===0;
return plan;
}
function convSeries(p,w,plan,f,opp,home){
var cur=p.cur,out=[],off=0;
plan.forEach(function(x,j){
var key='x'+w.comp+j;
while(cur.comps[key])key+='b';
cur.comps[key]={key:key,type:'series',compId:x[0],opp:opp,home:home,games:x[1],off:off,results:[],mode:null,done:false,conv:f,of:w.comp};
out.push({id:w.id,comp:key,status:'pending',involved:null,mode:null,games:0,conv:f,of:w.comp});
off+=x[1];
});
return out;
}


function fmtFill(p,cid,wins,adds){
if(!wins.length)return;
var cur=p.cur,C=PD().COMPETITIONS[cid],koW=C&&C.knockouts?C.knockouts.length:0;
if(!C)return;
var caps=wins.map(function(w,i){var n=FMT.weeks[w.id]||3;return Math.max(0,i===wins.length-1?n-koW:n);});
var total=0;
caps.forEach(function(c){total+=c;});
var teams=cid==='ofl'?(PD().OVERSEAS||[]).map(function(o){return'ofl:'+o.id;}):nationOf(p).provinces.map(function(x){return'dom:'+x.id;});
var R=Math.min(total,2*(teams.length-1));
if(R<1||teams.length<4)return;
var key='xl'+cid;
while(cur.comps[key])key+='b';
var comp=makeLeague(key,cid,teams,R>teams.length-1,p.id+':'+p.season+':'+key,!!cur.tz);
comp.schedule=comp.schedule.slice(0,R);
comp.conv=true;
if(cid==='ofl')comp.you=teams[hash(p.id+':ofl:'+p.season)%teams.length];
cur.comps[key]=comp;
var r0=0,last=null;
wins.forEach(function(w,i){
var k=Math.min(caps[i],R-r0),rounds=[];
for(var j=0;j<k;j++)rounds.push(r0+j);
r0+=k;
if(!rounds.length&&i<wins.length-1)return;
var nw={id:w.id,comp:key,rounds:rounds,ko:false,status:'pending',involved:null,left:false,games:0,conv:w.ret,of:w.comp};
adds.push({w:w,list:[nw]});
last=nw;
});
if(last)last.ko= !!comp.ko;
}

function fmtApply(p,atStart){
var cur=p&&p.cur;
if(!cur||cur.ended||(!fmtCount(p)&& !pathOn(p))||schoolNow(p)|| !Array.isArray(cur.windows)|| !isObj(cur.comps))return 0;
var adds=[],fills={dcup:[],ofl:[]},n=0,R=function(x){return fmtOff(p,x);};
cur.windows.forEach(function(w,i){
var comp=w?cur.comps[w.comp]:null,f=fmtOfComp(comp);



if(!comp|| !f||w.q||w.status!=='pending'||w.conv||w.ret||i<cur.wi|| !fmtOff(p,f))return;
w.ret=f;
n++;


if(!fmtRetired(p,f)){
w.pth=1;
var pp=comp.type==='series'&&p.intl&&p.intl.status==='squad'?convPlan(p,f,comp.games||3,R):null;
if(pp)adds.push({w:w,list:convSeries(p,w,pp,f,comp.opp,comp.home).map(function(x){x.pth=1;return x;})});
return;
}
var plan=comp.type==='series'?convPlan(p,f,comp.games||3):f==='TPL'&&atStart&&playedTpl(p)?tplPlan(p):null;
if(plan){
if(plan.opp)cur.xopp=plan.opp;
adds.push({w:w,list:convSeries(p,w,plan,f,plan.opp||comp.opp,plan.opp?plan.home:comp.home)});
return;
}
var to=null;
if(f==='TPL')to=playedTpl(p)?'dcup':null;
else if(comp.compId!=='tcfinal'&&p.intl&&p.intl.status==='squad'&&FMT.weeks[w.id])to=FMT.first[w.id]||fmtRetired(p,'TPL')?'dcup':'ofl';
if(to)fills[to].push(w);
});
fmtFill(p,'dcup',fills.dcup,adds);
fmtFill(p,'ofl',fills.ofl,adds);
if(pathOn(p))pathCal(p,adds);

adds.forEach(function(a){
var at=cur.windows.indexOf(a.w);
if(at<0|| !a.list.length)return;
Array.prototype.splice.apply(cur.windows,[at,0].concat(a.list));
if(at<cur.wi)cur.wi+=a.list.length;
});
return n;
}


function fmtReplan(p){
var cur=p&&p.cur;
if(!cur||cur.ended|| !Array.isArray(cur.windows))return;
var started={},drop={};
cur.windows.forEach(function(w){if(w&&w.conv&&w.status!=='pending')started[w.comp]=1;});
cur.windows.forEach(function(w){
if(!w|| !w.conv||w.status!=='pending'||started[w.comp])return;
var c=cur.comps[w.comp];
if(c&&c.conv==='TPL'&&cur.xopp&&c.opp===cur.xopp&&fmtRetired(p,'TPL'))return;
drop[w.comp]=1;
});
var gone=0;
cur.windows=cur.windows.filter(function(w,i){var d= !!(w&&w.conv&&drop[w.comp]);if(d&&i<cur.wi)gone++;return!d;});
cur.wi-=gone;
Object.keys(drop).forEach(function(k){delete cur.comps[k];});

cur.windows.forEach(function(w){
if(!w|| !w.ret||w.status!=='pending')return;
if(!cur.windows.some(function(y){return y&&y.conv&&y.of===w.comp&&y.id===w.id;}))delete w.ret;
});
fmtApply(p,false);
}

function fmtMatches(p,f){
var L=p.stats&&p.stats.lines?p.stats.lines[f==='TPL'?lineKey('T20','franchise'):lineKey(f==='T20I'?'T20':f,'international')]:null;
return L?L.m|0:0;
}

function fmtNow(p,list){
var cur=p&&p.cur,w=cur&&cur.windows?cur.windows[cur.wi]:null,comp=w?cur.comps[w.comp]:null;
return!!(w&&w.status==='active'&&w.involved&&cur.queue.length&&list.indexOf(fmtOfComp(comp))>=0);
}


function fmtWhat(p,id,kind,R,finishing){
var out=[],nat=nationOf(p).name,list=id==='INTL'?FMT.intl:[id];
var plural=function(n,w){return n+' '+w+(n===1?'':'s');};
var planText=function(pl){return pl.map(function(x){return plural(x[1],x[0]==='odi'?'ODI':x[0]==='t20i'?'T20I':'Test');}).join(' and ');};
if(kind==='back'){
var f0=list[0];
if(f0==='TPL'){
out.push('The franchises decide: their offers come at the season\'s end, on your form and your OVR.');
out.push('The TPL weeks are franchise cricket again from your next contract.');
}else{
out.push('The selectors still decide: the next '+FMT.names[f0][3]+' squad picks you only if they would pick you now.');
out.push(FMT.names[f0][1]+' are back on your calendar from the next '+FMT.names[f0][3]+' series not yet under way.');
}
out.push('This is your one comeback. There is no second one.');
return out;
}
if(finishing)out.push('You finish the series you are playing in first.');
list.forEach(function(f){
if(f==='TPL'){
var tp=tplPlan(p,R);
out.push('The franchise lets you go: no TPL contract from now on.');
out.push(tp?'Its weeks: '+nat+' play a white-ball series there ('+planText(tp)+').':'Its weeks: the '+nat+' T20 Cup with your province.');
return;
}
if(id==='INTL')return;
var games=f==='TEST'?(womenOf(p)?1:3):3,pl=convPlan(p,f,games,R);
if(f==='TEST'&& !natTests(p,p.nation,p.season)){out.push(nat+' play no Tests yet. If they earn Test status, their Tests go on without you.');return;}
out.push(pl?'Your '+FMT.names[f][3]+' series become '+planText(pl)+', against the same side in the same weeks.'
:'Your '+FMT.names[f][3]+' series become league cricket: the '+nat+' T20 Cup, then the Passport League overseas.');
out.push(f==='TEST'?'Not in the Test Championship final.':f==='ODI'?'Not picked for the World Cup or the Champions Cup: franchise cricket in those weeks.'
:'Not picked for the T20 World Cup: franchise cricket in those weeks.');
});
if(id==='INTL'){
out.push('Every international window becomes league cricket: the '+nat+' T20 Cup with your province, then '+(R('TPL')?'more of it.':'the Passport League overseas.'));
out.push('No central contract, no World Cups.');
}
if(id!=='TPL'&&(id!=='TEST'||natTests(p,p.nation,p.season)))out.push(nat+(id==='INTL'?' play on':'\'s '+FMT.names[id][3]+' side plays on')+' without you: the results, the rankings and the records go on.');
out.push('Fewer days in the field: a little less injury risk, and the legs last a little longer.');
return out;
}

function fmtStatLine(p,id){
var t=newLine(),keys=id==='INTL'?['TEST|international','ODI|international','T20|international']:id==='TPL'?[lineKey('T20','franchise')]
:[lineKey(id==='T20I'?'T20':id,'international')];
keys.forEach(function(k){if(p.stats.lines[k])mergeLine(t,p.stats.lines[k]);});
if(!t.m)return'';
var word=id==='TEST'?'TEST':id==='ODI'?'ODI':id==='T20I'?'T20I':id==='TPL'?'MATCH':'INTERNATIONAL';
var fmtN=function(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');};
return t.m+' '+word+(t.m===1?'':id==='TPL'?'ES':'S')+' · '+fmtN(t.bat.runs)+' RUNS · '+t.bowl.wkts+' WKTS';
}
function fmtCard(p,kind,id,finishing){
var nm=FMT.names[id],D=PD().FORMAT_LINES||{},pool=(D[kind==='back'?'back':'quote']||{})[id]||[];
return{kind:kind,id:id,title:(kind==='back'?'BACK IN ':'RETIRING FROM ')+(kind==='back'&&id==='TEST'?'TEST CRICKET':nm[2]),
kicker:'PRESS CONFERENCE · AGE '+p.age,quote:pool.length?pool[hash(p.id+':'+kind+':'+id+':'+p.season)%pool.length]:'',
stat:fmtStatLine(p,id),lines:fmtWhat(p,id,kind,function(f){return fmtRetired(p,f);},finishing),age:p.age,season:p.season};
}

function fmtCan(p,id){
if(!p|| !p.stats)return{ok:false,why:'none',text:''};
if(FMT.ids.indexOf(id)<0&&id!=='INTL')return{ok:false,why:'id',text:''};
if(p.retired)return{ok:false,why:'retired',text:'Retired.'};
if(schoolNow(p)||num(p.age,0)<FMT.minAge)return{ok:false,why:'age',text:'From age '+FMT.minAge+'.'};
var list=(id==='INTL'?FMT.intl:[id]).filter(function(f){return!fmtRetired(p,f);});
if(!list.length)return{ok:false,why:'done',text:'Retired already.'};
return{ok:true,list:list,why:null,text:''};
}

function fmtBackCan(p,f){
var s=fmtState(p);
if(!p||p.retired)return{ok:false,why:'retired',text:'Retired.'};
if(FMT.ids.indexOf(f)<0|| !fmtRetired(p,f))return{ok:false,why:'not_retired',text:''};
if(s&&s.back)return{ok:false,why:'used',text:'Your one comeback is spent ('+FMT.names[s.back.f][1]+', season '+s.back.s+').'};
if(formOut(p))return{ok:false,why:'injured',text:'Fit first: the physio has the final word.'};
if(num(p.form,50)<FMT.comebackForm)return{ok:false,why:'form',text:'A comeback wants form: HOT ('+FMT.comebackForm+'+). Your form now: '+Math.round(num(p.form,50))+'.'};
return{ok:true,why:null,text:''};
}

function retireFormat(p,id){
var c=fmtCan(p,id);
if(!c.ok)return{error:c.why};
var s=fmtEnsure(p),finishing=fmtNow(p,c.list),nm=FMT.names[id],fr0=activeContract(p,'franchise');
c.list.forEach(function(f){
s.ret[f]={s:p.season,age:p.age,m:fmtMatches(p,f)};
if(f==='TPL'&&activeContract(p,'franchise'))s.ret[f].fr=true;
s.log.push({f:f,k:'retire',s:p.season,age:p.age});
});
if(c.list.indexOf('TPL')>=0){

var fr=p.contracts.franchise,tw=p.cur&&Array.isArray(p.cur.windows)?p.cur.windows.filter(function(w){return w&&w.comp==='tpl';})[0]:null;
if(fr&&tw&&tw.status==='done')fr.until=Math.min(num(fr.until,p.season),p.season);
else if(fr)p.contracts.franchise=null;
p.offers=(p.offers||[]).filter(function(o){return o.slot!=='franchise';});
}
if(intlAllRetired(p))p.offers=(p.offers||[]).filter(function(o){return o.slot!=='central';});
fmtReplan(p);
var rest=fmtRest(p);
addNews(p,'press',pressLine(p,'fmt_retire',{fmt:nm[0],fmtShort:nm[1],rest:rest,age:p.age}),'format');
timelineAdd(p,'format','Retired from '+(id==='TPL'?'the Premier T20 League':id==='INTL'?'international cricket':nm[1])+', aged '+p.age);

var side=id==='TPL'?(fr0?{team:fr0.teamName,teamRef:fr0.team}:{}):{team:nationOf(p).name,teamRef:'nat:'+p.nation};
if(TC.ProFeed&&typeof TC.ProFeed.onEvent==='function'){try{TC.ProFeed.onEvent(p,{kind:'fmt_retire',fmt:nm[1],fmtLong:nm[0],rest:rest,team:side.team,teamRef:side.teamRef});}catch(e){}}
if(TC.ProCaptain&&typeof TC.ProCaptain.review==='function'){try{TC.ProCaptain.review(p,'format');}catch(e){}}
return{ok:true,formats:c.list.slice(),card:fmtCard(p,'retire',id,finishing)};
}

function formatComeback(p,f){
var c=fmtBackCan(p,f);
if(!c.ok)return{error:c.why};
var s=fmtEnsure(p),nm=FMT.names[f];
delete s.ret[f];
s.back={f:f,s:p.season,age:p.age,gate:f!=='TPL'};
s.log.push({f:f,k:'back',s:p.season,age:p.age});
fmtReplan(p);
addNews(p,'press',pressLine(p,'fmt_comeback',{fmt:nm[0],fmtShort:nm[1],age:p.age}),'format');
timelineAdd(p,'comeback','Came out of '+(f==='TPL'?'franchise cricket':FMT.names[f][3])+' retirement, aged '+p.age);
if(TC.ProFeed&&typeof TC.ProFeed.onEvent==='function'){try{TC.ProFeed.onEvent(p,{kind:'fmt_comeback',fmt:nm[1],fmtLong:nm[0],rest:fmtRest(p),team:f==='TPL'?null:nationOf(p).name,teamRef:f==='TPL'?'':'nat:'+p.nation});}catch(e){}}
return{ok:true,card:fmtCard(p,'back',f,false)};
}

function fmtGate(p,w,comp){
var s=fmtState(p),B=s&&s.back,f=fmtOfComp(comp);
if(!B|| !B.gate||B.f!==f)return false;
var o=selOvr(p)+storyEdge(p)+(num(p.form,50)-50)*num(TUNE.select.formEdge,0),sq=FMT.names[f][3];
if(o>=intlThreshold(p)-FMT.backGap&&num(p.form,50)>=FMT.backForm&& !formOut(p)){
B.gate=false;
addNews(p,'callup',pressLine(p,'fmt_back_in',{fmtSquad:sq}),'format');
timelineAdd(p,'callup','Back in the '+nationOf(p).name+' '+sq+' squad: the comeback is on');
if(isObj(p.intl.called))delete p.intl.called[f==='TEST'?'TEST':f];
p.intl.recallDue=true;
return false;
}
var key=p.season+':'+w.id+':'+w.comp;
if(B.told!==key){B.told=key;addNews(p,'dropped',pressLine(p,'fmt_not_yet',{fmtSquad:sq}),'format');}
return true;
}

function fmtShadow(p,w,comp){
w.involved=false;w.mode=null;
if(comp.type==='league'){w.team=yourTeamFor(p,comp,w);return;}
w.team='nat:'+p.nation;
if(comp.type==='event'){
if(!comp.t&&comp.compId==='tcfinal')comp.t=makeTcFinal(p,comp);
comp.qualified= !!(comp.t&&comp.t.teams.indexOf(w.team)>=0);
}
}



function formatsView(p){
if(!p|| !p.stats)return null;
var s=fmtState(p),rows=[];
['TEST','ODI','T20I','INTL','TPL'].forEach(function(id){
var nm=FMT.names[id],c=fmtCan(p,id),list=id==='INTL'?FMT.intl:[id];
var R=function(f){return fmtRetired(p,f)||list.indexOf(f)>=0;};
var ret=id==='INTL'?(intlAllRetired(p)?{s:Math.max(s.ret.TEST.s,s.ret.ODI.s,s.ret.T20I.s),age:Math.max(s.ret.TEST.age,s.ret.ODI.age,s.ret.T20I.age)}:null)
:s&&s.ret[id]?{s:s.ret[id].s,age:s.ret[id].age}:null;
var b=id==='INTL'?{ok:false,why:'one',text:'A comeback is one format at a time.'}:fmtBackCan(p,id);
rows.push({id:id,name:nm[2],short:nm[1],long:nm[0],retired:ret,can:c.ok,why:c.why,text:c.text,
what:c.ok?fmtWhat(p,id,'retire',R,fmtNow(p,c.list)):[],stat:fmtStatLine(p,id),
back:{can:b.ok,why:b.why,text:b.text,what:b.ok?fmtWhat(p,id,'back',null,false):[]}});
});
var n=fmtCount(p);
return{open: !p.retired&& !schoolNow(p)&&num(p.age,0)>=FMT.minAge,age:p.age,minAge:FMT.minAge,comebackForm:FMT.comebackForm,form:Math.round(num(p.form,50)),
retired:n,back:s&&s.back?{f:s.back.f,s:s.back.s,age:s.back.age,name:FMT.names[s.back.f][1]}:null,rows:rows,
perks:{injury:Math.round((1-fmtInjuryMul(p))*100),push:fmtPush(p),decline:Math.round((1-fmtAgeMul(p))*100)},
profile:formatsProfile(p),rest:fmtRest(p)};
}
















var BAT={
range:{open:[1,2],top:[3,3],middle:[4,5],finisher:[6,7]},
label:{open:'OPEN THE BATTING',top:'TOP ORDER (3)',middle:'MIDDLE ORDER (4-5)',finisher:'FINISHER (6-7)',any:'WHEREVER THE TEAM NEEDS ME'},
word:{open:'the top',top:'number three',middle:'the middle order',finisher:'the death'},
name:{open:'OPEN THE BATTING',top:'TOP ORDER',middle:'MIDDLE ORDER',finisher:'FINISHER',any:'WHEREVER THE TEAM NEEDS ME'},
slots:{open:'BAT 1-2',top:'BAT 3',middle:'BAT 4-5',finisher:'BAT 6-7',any:'CLEARS AN ASK'},


need:{bat:{2:7,3:1,5: -9,7: -20},ar:{2:11,3:5,5:0,7: -7},bowl:{2:20,3:13,5:7,7: -1}},
trialGap:6,formK:0.12,trial:3,
free: /^(lg|ofl|natA):/,

bar:{T10:12,T20:22,ODI:28,TEST:30},finSr:{T10:160,T20:140,ODI:105,TEST:60}
};
var PROMISE_SLOT={opener:[1,2],top_order:[2,3],middle_order:[4,5],finisher:[6,6]};

var WISH_PROMISE={open:'opener',top:'top_order',middle:'middle_order',finisher:'finisher'};
function wishPromise(p,want){return isAllrounder(p.role)&&want!=='finisher'?'batting_ar':WISH_PROMISE[want];}
function batWishOn(p){var W=p&&p.batWish;return isObj(W)&&BAT.range[W.want]?W:null;}
function batRow(p,ref){var W=p&&p.batWish,r=isObj(W)&&isObj(W.sides)&&ref?W.sides[ref]:null;return isObj(r)?r:null;}
function batLive(r){return!!(r&&r.ans==='trial'&&r.trial&& !r.trial.done);}

function batAskPos(p,ref){
var r=batRow(p,ref);
return r&&r.pos&&(r.ans==='yes'||batLive(r))?r.pos:null;
}

function batSides(p){
var out=[],seen={},main=batSide(p);
if(!main)return out;
var add=function(lv,ref){var info=ref&& !seen[ref]?teamInfo(ref,p):null;if(info){seen[ref]=1;out.push({lv:lv,team:ref,info:info});}};
add(main.lv,main.team);
var f=activeContract(p,'franchise'),d=activeContract(p,'domestic');
if(f)add('franchise',f.team);
if(p.lg&&PLg()&&PLg().deals){try{PLg().deals(p).forEach(function(x){add('franchise',x.team);});}catch(e){}}
if(d)add('domestic',d.team);else add('club',p.contracts.club&&p.contracts.club.team);

if(p.intl&&p.intl.atourSeason===p.season)add('A','natA:'+p.nation);
var xl=p.cur&&p.cur.comps&&p.cur.comps.xlofl;
if(xl&&xl.you)add('franchise',xl.you);
return out;
}
function batSide(p){
var lv=topLevel(p);
if(lv==='school')return null;
var team=lv==='international'?'nat:'+p.nation:lv==='franchise'?(activeContract(p,'franchise')||{}).team:lv==='domestic'?domesticRef(p):p.contracts.club.team;
var info=team?teamInfo(team,p):null;
return info?{lv:lv,team:team,info:info}:null;
}
function batWho(lv){return lv==='international'?'THE NATIONAL COACH':lv==='franchise'?'THE FRANCHISE COACH':lv==='domestic'||lv==='A'?'THE HEAD COACH':'THE CLUB CAPTAIN';}
function batLevel(lv){return lv==='A'?'A side':(PD().LEVELS[lv]||{}).name||lv;}
function slotWord(n){return n===1||n===2?'opening':ordinal(n);}

function batSlotLabel(n){return n===1||n===2?'OPENING · NO. '+n:'AT NO. '+n;}

function batAskCan(p){
if(!p|| !p.stats|| !p.cur)return{ok:false,why:'none'};
if(p.retired)return{ok:false,why:'retired'};
var side=batSide(p);
if(!side)return{ok:false,why:'school'};
return{ok:true,why:null,side:side};
}

function batJudge(p,want,side,o){
var lv=side.lv,team=side.team,m=teamMean(side.info),bat=batOvrOf(formRatings(p)),d=bat-m,form=o&&o.noForm?50:num(p.form,50);
var score=d+(form-50)*BAT.formK,natural=battingPositionBase(p,lv,team,o),promise=o&&o.noPromise?null:promiseFor(p,lv),ps=PROMISE_SLOT[promise];
var kind=bowls(p.role)&& !isAllrounder(p.role)?'bowl':isAllrounder(p.role)?'ar':'bat';
var out={ans:'no',pos:null,natural:natural,why:null,bat:Math.round(bat),need:null,kind:kind};
if(want==='any'){out.ans='clear';out.why='any';return out;}
var r=BAT.range[want];
if(ps&&(ps[0]>r[1]||ps[1]<r[0])){out.why='contract';out.promise=promise;return out;}
if(natural>=r[0]&&natural<=r[1]){out.ans='yes';out.pos=natural;out.why='there';return out;}
if(natural<r[0]){out.ans='yes';out.pos=r[0];out.why='down';return out;}
var need=BAT.need[kind][r[1]];
out.need=Math.round(m+need);
out.pos=r[1];
if(score>=need){out.ans='yes';out.why='earned';}
else if(score>=need-BAT.trialGap){out.ans='trial';out.why='close';}
else{out.pos=null;out.why=kind==='bowl'&&r[1]<=5?'bowler':form<40?'cold':'short';}
return out;
}


function batAnswer(p,want,side,auto){
var J=batJudge(p,want,side,{noForm:auto,noPromise:BAT.free.test(side.team)});
if(J.why==='contract'){
var K=batJudge(p,want,side,{noForm:auto,noPromise:true});
if(K.ans==='yes'){K.rewrite=J.promise;return K;}
var c=activeContract(p,side.lv==='domestic'?'domestic':side.lv==='franchise'?'franchise':side.lv==='club'?'club':'central');
J.until=c&&typeof c.until==='number'?c.until:null;
return J;
}
var F=p.batWish&&isObj(p.batWish.fail)?p.batWish.fail[side.team]:null;
if(J.ans==='trial'&&F&&F[want]===p.season){J.ans='no';J.pos=null;J.why='tried';}
return J;
}
function batApply(p,side,want,J){
var W=p.batWish,r={lv:side.lv,want:want,ans:J.ans,pos:J.pos||null,why:J.why||null,s:p.season,at:p.stats.matches,trial:null};
if(J.ans==='no'){r.need=J.need;r.bat=J.bat;if(J.until)r.until=J.until;if(J.promise)r.promise=J.promise;}
if(J.ans==='trial')r.trial={n:0,of:BAT.trial,runs:0,balls:0,bar:0,done:null};
if(J.rewrite){var c=activeContract(p,side.lv==='domestic'?'domestic':'franchise');if(c&&c.team===side.team&&PROMISE_SLOT[c.promise]){r.was={p:c.promise,f:c.from};c.promise=wishPromise(p,want);r.was.n=c.promise;}}
W.sides[side.team]=r;
return r;
}

function batUnwrite(p,ref){
var r=batRow(p,ref),w=r&&r.was;
if(!isObj(w)|| !PROMISE_SLOT[w.p])return;
['domestic','franchise'].forEach(function(s){var c=p.contracts[s];if(c&&c.team===ref&&c.from===w.f&&c.promise===w.n)c.promise=w.p;});
delete r.was;
}
function batVerdict(J){return J.ans==='yes'?'yes':J.ans==='trial'?'a trial':J.ans==='clear'?'noted':'no';}

function batOffer(p,slot,ref,info,promise){
var W=batWishOn(p);
if(!W|| !info||(slot!=='domestic'&&slot!=='franchise')|| !(p.role==='batter'||isAllrounder(p.role)))return promise;
var r=batRow(p,ref);
if(r&&r.want===W.want&&r.ans==='yes')return wishPromise(p,W.want);
return batJudge(p,W.want,{lv:info.level,team:ref,info:info},{noPromise:true}).ans==='yes'?wishPromise(p,W.want):promise;
}
function batLine(p,J,want,side){
var nm=side.info.name,w=BAT.word[want]||'there',nat=slotWord(J.natural);
if(J.ans==='clear')return'"Wherever the team needs you. Music to my ears. You bat '+nat+' for now."';
if(J.why==='contract')return'"Your contract says '+String((PD().PROMISE_TEXT||{})[J.promise]||'where you bat').toLowerCase()+'. That is what '+nm+' are paying for. You stay there."';
if(J.why==='tried')return'"We tried you at '+w+' this season and the runs did not come. Our batters there are '+J.need+', you are '+J.bat+'. Get your batting up and ask again."';
if(J.why==='there')return'"You bat there already. I will take it as keenness. Keep it up."';
if(J.why==='down')return'"Lower down? Fine by me. The side could use you at '+w+'. You bat '+slotWord(J.pos)+'."';
if(J.why==='earned')return'"Yes. You have earned it: your batting is '+J.bat+', the best case in the side for '+w+'. You bat '+slotWord(J.pos)+'. Do not make me look silly."';
if(J.ans==='trial')return'"I will try you at '+w+' for the next '+BAT.trial+' matches. Make runs, and it is yours. If not, back to '+nat+'. No hard feelings. Some."';
if(J.why==='bowler')return'"You are in the side for your bowling. Bat where the bowlers bat, and enjoy the view."';
return'"Our batters at '+w+' are better than you right now: '+J.need+' to your '+J.bat+'.'+(J.why==='cold'?' And the form is cold.':'')+' Earn it at '+nat+'."';
}


function askBatting(p,want){
if(want!=='any'&& !BAT.range[want])return{error:'id'};
var c=batAskCan(p);
if(!c.ok)return{error:c.why};
var W=batWishEnsure(p),side=c.side,label=BAT.label[want].toLowerCase(),rows=[],main=null,cap=false;
if(!W)W=p.batWish={v:1,want:want,s:p.season,at:p.stats.matches,role:p.role,sides:{},fail:{}};
var again=W.want===want&&want!=='any';
if(!again){W.want=want;W.s=p.season;W.at=p.stats.matches;}
W.role=p.role;

if(!again)Object.keys(W.sides).forEach(function(k){if(!batLive(W.sides[k])){batUnwrite(p,k);delete W.sides[k];}});
batSides(p).forEach(function(sd){
var r=batRow(p,sd.team),J;
if(batLive(r)||(again&&r&&r.ans==='yes')){
J={ans:r.ans,pos:r.pos,why:batLive(r)&&r.want!==want?'finish':r.why||'stays',natural:battingPositionBase(p,sd.lv,sd.team)};
}else{
J=want==='any'?batJudge(p,want,sd):batAnswer(p,want,sd);
if(want!=='any')batApply(p,sd,want,J);
}
rows.push({team:sd.info.name,ref:sd.team,level:batLevel(sd.lv).toUpperCase(),ans:J.ans,why:J.why,slot:batSlotLabel(J.pos||J.natural),state:batState(p,sd,J)});
if(sd.team===side.team)main=J;
});
var J0=main,line=J0.why==='finish'?'"Your trial here comes first. Then we talk about '+(BAT.word[want]||'the rest')+'."':J0.why==='stays'?'"You have the spot already. Nothing to add."':batLine(p,J0,want,side);
var verdict=batVerdict(J0).toUpperCase();
addNews(p,'press',want==='any'?'You told your coaches: wherever the team needs you.':'You told your coaches where you want to bat: '+label+'. '+rows.map(function(r){return r.team+': '+batVerdict(r)+'.';}).join(' '),'batting');
var told=J0.ans==='yes'||J0.ans==='trial',fresh=told&&J0.why!=='there'&&J0.why!=='finish'&&J0.why!=='stays';
if(fresh&&W.told!==p.season){
W.told=p.season;
timelineAdd(p,'career',J0.ans==='trial'?'A batting trial at '+BAT.word[want]+' for '+side.info.name:'Moved to '+slotWord(J0.pos)+' for '+side.info.name+', on request');
batFeed(p,J0,side);
}
try{cap= !!(TC.ProCaptain&&p.captaincy&&p.captaincy.roles&&p.captaincy.roles[side.lv==='club'?'club':side.lv==='domestic'?'dom':side.lv==='franchise'?'tpl':'nat:white']);}catch(e){cap=false;}
var card={kind:'bat',ans:J0.ans,verdict:verdict,title:BAT.label[want],who:batWho(side.lv),team:side.info.name,level:((PD().LEVELS[side.lv]||{}).name||side.lv).toUpperCase(),
line:line,slot:batSlotLabel(J0.pos||J0.natural),sides:rows,
note:(J0.ans==='trial'?'The next '+BAT.trial+' matches for '+side.info.name+'. Runs make it stick.'
:J0.ans==='no'?(J0.why==='contract'?'The contract with '+side.info.name+' decides it'+(J0.until?' until the end of season '+J0.until:'')+'.':side.info.name+' will change the answer when your batting is good enough. The inbox tells you.')
:J0.ans==='yes'?'For '+side.info.name+', until you change it.'+(J0.rewrite?' The new spot is written into your contract.':''):'')+
(cap?' As captain, your own batting order (CAPTAINCY) still has the last word in a match.':'')};
return{ok:true,ans:J0.ans,card:card};
}
function batFeed(p,J,side){
if(!TC.ProFeed||typeof TC.ProFeed.onEvent!=='function')return;
try{TC.ProFeed.onEvent(p,{kind:J.ans==='trial'?'bat_trial':'bat_up',team:side.info.name,teamRef:side.team,slot:slotWord(J.pos)});}catch(e){}
}

function batState(p,side,r){
if(r.ans==='clear')return'WHEREVER THE TEAM NEEDS YOU';
if(r.ans==='trial')return r.trial?'TRIAL · MATCH '+Math.min(r.trial.n+1,r.trial.of)+' OF '+r.trial.of+(r.trial.n?' · '+r.trial.runs+(r.trial.runs===1?' RUN':' RUNS'):''):'A TRIAL OF '+BAT.trial+' MATCHES';
if(r.ans==='yes')return'YES';
if(r.why==='contract')return'NO · YOUR CONTRACT SAYS '+String((PD().PROMISE_TEXT||{})[r.promise]||'ANOTHER SPOT').toUpperCase()+(r.until?' TO SEASON '+r.until:'');
if(r.why==='bowler')return'NO · YOU ARE PICKED TO BOWL';
if(r.why==='tried')return'NO · THE TRIAL THIS SEASON DID NOT WORK';
return typeof r.need==='number'?'NO · THEY WANT BATTING '+r.need+', YOURS IS '+Math.round(batOvrOf(formRatings(p))):'NO';
}



function batTrialAfter(p,fx,fig,pos){
var a=batRow(p,fx.team),T=a&&a.trial,r=a&&BAT.range[a.want];
if(!batLive(a))return;
if(r&&typeof pos==='number'&&pos>0&&(pos<r[0]||pos>r[1]))return;
var runs=0,balls=0;
(fig.bats||[]).forEach(function(x){runs+=x.runs|0;balls+=x.balls|0;});
T.n++;T.runs+=runs;T.balls+=balls;T.bar+=BAT.bar[fx.format]||22;
if(T.n<T.of)return;
var sr=T.balls?T.runs*100/T.balls:0,fin=a.want==='finisher'&&T.balls>=12&&sr>=(BAT.finSr[fx.format]||140);
var stuck=T.runs>=T.bar*0.9||fin,nm=(teamInfo(fx.team,p)||{name:'the side'}).name,w=BAT.word[a.want]||'there';
T.done=stuck?'stuck':'reverted';
a.ans=stuck?'yes':'no';
if(!stuck){
a.pos=null;a.why='tried';
var W=p.batWish;if(!isObj(W.fail))W.fail={};
if(!isObj(W.fail[fx.team]))W.fail[fx.team]={};
W.fail[fx.team][a.want]=p.season;
}

if(p.batWish.want!==a.want){
delete p.batWish.sides[fx.team];
addNews(p,'press','Trial over at '+nm+': '+T.runs+' runs in '+T.of+' matches at '+w+'. You have changed your wish since, so the coach leaves it there.','batting');
return;
}
addNews(p,stuck?'milestone':'press',stuck?'Trial over at '+nm+': '+w+' is yours. '+T.runs+' runs in '+T.of+' matches. The coach gave a small nod. From this coach, that is a hug.'
:'Trial over at '+nm+': back to where you were. '+T.runs+' runs in '+T.of+' matches at '+w+'. Get your batting up and the coach will look again.','batting');
timelineAdd(p,'career',stuck?'The batting trial stuck: '+w+' for '+nm:'The batting trial at '+w+' for '+nm+' ended: back down the order');
if(TC.ProFeed&&typeof TC.ProFeed.onEvent==='function'){try{TC.ProFeed.onEvent(p,{kind:stuck?'bat_stuck':'bat_back',team:nm,teamRef:fx.team,runs:T.runs,slot:slotWord(BAT.range[a.want][1])});}catch(e){}}
}





function batSync(p){
var W=batWishEnsure(p),out=null;
if(!batWishOn(p)||p.retired|| !p.cur)return null;

if(W.role!==p.role){Object.keys(W.sides).forEach(function(k){batUnwrite(p,k);});W.role=p.role;W.sides={};W.fail={};}
batSides(p).forEach(function(side){
var r=batRow(p,side.team),J,nm=side.info.name,label=BAT.label[W.want].toLowerCase();
if(batLive(r)||(r&&r.want===W.want&&r.ans==='yes'))return;
var free=r&&r.why==='contract'&& !batBlocked(p,side,W.want);
if(!r||r.want!==W.want||free){
J=batAnswer(p,W.want,side);
batApply(p,side,W.want,J);
addNews(p,'press',(r?nm+' have answered your batting wish: ':'Your batting wish went with you to '+nm+': ')+label+'. The answer from '+batWho(side.lv).toLowerCase()+': '+batVerdict(J)+'. '+batLine(p,J,W.want,side),'batting');
}else{
J=batAnswer(p,W.want,side,true);
if(J.ans!=='yes')return;
batApply(p,side,W.want,J);
var who=batWho(side.lv).toLowerCase();
addNews(p,'milestone',who.charAt(0).toUpperCase()+who.slice(1)+' at '+nm+' has changed the answer to your batting wish: yes. You bat '+slotWord(J.pos)+' now.','batting');
}
if(J.ans!=='no'&&J.why!=='there')batFeed(p,J,side);
if(!out)out={moved:true,ans:J.ans,team:nm};
});

var keys=Object.keys(W.sides);
if(keys.length>10){
var now={};batSides(p).forEach(function(x){now[x.team]=1;});
keys.filter(function(k){return!now[k];}).sort(function(a,b){return num(W.sides[a].at,0)-num(W.sides[b].at,0);}).slice(0,keys.length-10).forEach(function(k){delete W.sides[k];});
}
return out;
}
function batBlocked(p,side,want){
var ps=PROMISE_SLOT[BAT.free.test(side.team)?'':promiseFor(p,side.lv)],r=BAT.range[want];
return!!(ps&&(ps[0]>r[1]||ps[1]<r[0]));
}


function batWishEnsure(p){
var a=p.batAsk,W=p.batWish;
if(W!==undefined&& !(isObj(W)&&W.v===1&&(W.want==='any'||BAT.range[W.want]))){delete p.batWish;W=undefined;}
if(W){
if(!isObj(W.sides))W.sides={};
if(!isObj(W.fail))W.fail={};
for(var k in W.sides){
var r=W.sides[k];
if(!isObj(r)|| !BAT.range[r.want]||['yes','trial','no'].indexOf(r.ans)<0||(r.ans==='trial'&& !(isObj(r.trial)&&typeof r.trial.n==='number'))||
(r.ans!=='no'&& !(r.pos>=1&&r.pos<=11)))delete W.sides[k];
}
}
if(a!==undefined){
delete p.batAsk;
if(!W&&isObj(a)&&a.s===p.season&&BAT.range[a.want]){
W=p.batWish={v:1,want:a.want,s:a.s,at:num(a.at,0),role:p.role,sides:{},fail:{}};
[a].concat(Array.isArray(a.past)?a.past:[]).forEach(function(x){
if(!isObj(x)||typeof x.team!=='string'||['yes','trial','no'].indexOf(x.ans)<0||W.sides[x.team])return;
var T=isObj(x.trial)&&typeof x.trial.n==='number'?clone(x.trial):null,back= !!(T&&T.done==='reverted');
if((x.ans==='trial'&& !T)||(x.ans!=='no'&& !(x.pos>=1&&x.pos<=11)))return;
W.sides[x.team]={lv:x.lv,want:a.want,ans:x.ans,pos:x.pos||null,why:back?'tried':x.why||null,s:a.s,at:num(a.at,0),trial:T};
if(back){W.fail[x.team]={};W.fail[x.team][a.want]=a.s;}
});
}
}
return W||null;
}

function batWishClear(p){
if(!p|| !batWishEnsure(p))return;
Object.keys(p.batWish.sides).forEach(function(k){batUnwrite(p,k);});
delete p.batWish;
}



function batPlanView(p){
if(!p|| !p.stats|| !p.cur)return null;
var c=batAskCan(p),side=c.side||batSide(p);
if(!side)return{open:false,why:c.why||'school',options:[],sides:[],wish:null,ask:null};
var W=batWishOn(p),list=batSides(p),a=W?batRow(p,side.team):null;
var natural=battingPositionBase(p,side.lv,side.team),now=battingPosition(p,side.lv,side.team);
var lvOf=batLevel;
return{open:c.ok,why:c.why,level:side.lv,levelName:lvOf(side.lv),team:side.info.name,natural:natural,now:now,who:batWho(side.lv),
wish:W?{want:W.want,label:BAT.label[W.want],name:BAT.name[W.want],s:W.s}:null,
sides:list.map(function(sd){
var r=batRow(p,sd.team);
return{ref:sd.team,name:sd.info.name,level:lvOf(sd.lv),who:batWho(sd.lv),now:battingPosition(p,sd.lv,sd.team),slot:batSlotLabel(battingPosition(p,sd.lv,sd.team)),
ans:r?r.ans:null,why:r?r.why:null,state:r?batState(p,sd,r):null,trial:r&&r.trial?clone(r.trial):null};
}),
ask:a?{want:a.want,label:BAT.label[a.want]||'',ans:a.ans,pos:a.pos||null,trial:a.trial?clone(a.trial):null,why:a.why,team:side.info.name}:null,
options:['open','top','middle','finisher','any'].map(function(id){
var o={id:id,label:BAT.label[id],name:BAT.name[id],slots:BAT.slots[id],on:W?W.want===id:false,yes:[],trial:[],no:[],wait:[],held:[]};
if(id!=='any'&&c.ok)list.forEach(function(sd){
var r=batRow(p,sd.team);
if(batLive(r)&&r.want!==id){o.wait.push(sd.info.name);return;}
var J=batLive(r)?r:batAnswer(p,id,sd);
o[J.ans].push(sd.info.name);
if(J.why==='contract')o.held.push(sd.info.name);
});
return o;
})};
}

function formatsProfile(p){
var s=fmtState(p),out=[];
if(!s)return out;
FMT.ids.forEach(function(f){if(s.ret[f])out.push({f:f,text:'RETIRED FROM '+(f==='TPL'?'FRANCHISE CRICKET':FMT.names[f][1].toUpperCase())+', AGED '+s.ret[f].age});});
if(s.back)out.push({f:s.back.f,back:true,text:'BACK IN '+(s.back.f==='TPL'?'FRANCHISE CRICKET':FMT.names[s.back.f][1].toUpperCase())+', AGED '+s.back.age});
var pv=p.cplan&&PATH.names[pathId(p)]&&pathId(p)!=='all'?pathId(p):null;
if(pv)out.push({f:'PATH',path:pv,text:'CAREER PLAN: '+PATH.names[pv][0]+' SINCE SEASON '+num(p.cplan.s,p.season)});
return out;
}



























var PATH={
ids:['all','white','red','intl'],minAge:20,
names:{all:['ALL FORMATS','every format'],white:['WHITE-BALL ONLY','white-ball cricket only'],red:['RED-BALL ONLY','red-ball cricket only'],
intl:['PUSH FOR INTERNATIONAL','the national side first']},
edge:{white:1.5,red:2,intl:2.5},intlMin:12,outEase:4,rush:5,dropForm: -8,frPay:{white:1.25,intl:0.8},frBar:3,centralPay:{red:1.3},
backFc:3,backWb:4,growTo:29,
grow:{white:{bat:['power','placement'],bowl:['variation','pace'],ar:['power','variation']},
red:{bat:['temperament','vsPace'],bowl:['accuracy','stamina'],ar:['temperament','accuracy']}},
oflRounds:5,fcRounds:5
};
function pathId(p){var P=p&&isObj(p.cplan)?p.cplan:null;return P&&PATH.ids.indexOf(P.id)>=0&& !(P.id==='red'&& !fcOn(p))?P.id:'all';}

function pathIds(p){return fcOn(p)?PATH.ids:PATH.ids.filter(function(k){return k!=='red';});}
function pathOn(p){return pathId(p)!=='all';}
function pathEnsure(p){
var P=isObj(p.cplan)?p.cplan:(p.cplan={});
P.v=1;
if(PATH.ids.indexOf(P.id)<0)P.id='all';
P.s=int(P.s,1,400,num(p.season,1));
P.next=PATH.ids.indexOf(P.next)>=0&&P.next!==P.id?P.next:null;
P.log=(Array.isArray(P.log)?P.log:[]).filter(function(x){return isObj(x)&&PATH.ids.indexOf(x.id)>=0;}).slice(-20);
var B=isObj(P.back)?P.back:{};
P.back={fc:typeof B.fc==='number'?B.fc:null,wb:typeof B.wb==='number'?B.wb:null};
return P;
}

function pathOff(p,f){return pathOffId(pathId(p),f);}
function pathOffId(id,f){return id==='white'?f==='TEST':id==='red'?(f==='ODI'||f==='T20I'||f==='TPL'):false;}

function pathNext(p){var P=p&&isObj(p.cplan)?p.cplan:null;return P&&PATH.ids.indexOf(P.next)>=0?P.next:pathId(p);}

function fmtOff(p,f){return fmtRetired(p,f)||pathOff(p,f);}
function pathKind(p){return isAllrounder(p.role)?'ar':bowls(p.role)?'bowl':'bat';}
function capped(p){var c=p.intl&&p.intl.caps;return!!(c&&(c.T20I||c.ODI||c.Test));}

function pathEdge(p,w){
var id=pathId(p);
if(id==='intl')return capped(p)&&p.intl.status==='squad'?0:PATH.edge.intl;
if(!w||(id!=='white'&&id!=='red'))return 0;
var comp=p.cur&&p.cur.comps?p.cur.comps[w.comp]:null,f=fmtOfComp(comp);
if(!f||f==='TPL')return 0;
return id==='white'?(f!=='TEST'?PATH.edge.white:0):(f==='TEST'?PATH.edge.red:0);
}

function intlMin(p){return pathId(p)==='intl'?PATH.intlMin:TUNE.select.intlMinMatches;}

function pathFc(p){var id=pathId(p);return id==='white'? -99:id==='red'?99:0;}

function pathSince(p,kind,s){
var n=0;
(p.stats&&Array.isArray(p.stats.log)?p.stats.log:[]).forEach(function(e){
if(!e||num(e.season,0)<s)return;
if(kind==='fc'?(e.format==='TEST'&&(e.level==='domestic'||e.level==='A')):(e.format!=='TEST'&&(e.level==='domestic'||e.level==='franchise'||e.level==='A')))n++;
});
return n;
}

function pathFcOwed(p){
var P=isObj(p.cplan)?p.cplan:null,s=P&&P.back?P.back.fc:null;
if(typeof s!=='number'||pathId(p)==='white')return 0;
var owed=Math.max(0,PATH.backFc-pathSince(p,'fc',s));
if(!owed)P.back.fc=null;
return owed;
}

function pathWbOwed(p){
var P=isObj(p.cplan)?p.cplan:null,s=P&&P.back?P.back.wb:null;
if(typeof s!=='number'||pathId(p)==='red')return 0;
var owed=Math.max(0,PATH.backWb-pathSince(p,'wb',s));
if(!owed)P.back.wb=null;
return owed;
}

function pathGate(p,w,comp){
var f=fmtOfComp(comp);
if(!f||f==='TEST'||f==='TPL')return false;
var owed=pathWbOwed(p);
if(!owed)return false;
var key=p.season+':'+w.id+':'+w.comp;
if(p.cplan.told!==key){p.cplan.told=key;addNews(p,'dropped','Not in the '+nationOf(p).name+' white-ball squad yet: the selectors want '+owed+' more white-ball '+(owed===1?'match':'matches')+' from you first, after the red-ball years.','path');}
w.gate=owed+' more white-ball '+(owed===1?'match':'matches')+' first';
return true;
}


function pathOffers(p,offers){
var id=pathNext(p);
if(id==='all')return offers;
var out=offers.filter(function(o){return!(id==='red'&&o.slot==='franchise');}),fr=0;
out=out.filter(function(o){if(o.slot!=='franchise'||id!=='intl')return true;fr++;return fr<=1;});
out.forEach(function(o){
var k=o.slot==='franchise'?PATH.frPay[id]:o.slot==='central'?PATH.centralPay[id]:null;
if(k)o.salary=Math.round(o.salary*k/500)*500;
});
return out;
}

function pathTurn(p){
if(!isObj(p.cplan))return null;
var P=pathEnsure(p),out=null;
if(P.next)out=pathStart(p,P.next);
var id=pathId(p);
if(id==='red'&&activeContract(p,'franchise')){
addNews(p,'note','Red-ball only: '+(p.contracts.franchise.teamName||'the franchise')+' let you go. The TPL weeks are four-day weeks now.','path');
p.contracts.franchise=null;
}
var G=PATH.grow[id];
if(G&&num(p.age,30)<=PATH.growTo&& !p.retired){
var keys=G[pathKind(p)],k=keys[num(p.season,0)%keys.length];
if(typeof p.ratings[k]==='number'&&p.ratings[k]<capOf(p,k)){
p.ratings[k]=Math.min(capOf(p,k),p.ratings[k]+1);
addNews(p,'note',PATH.names[id][0]+': a season of it shows. '+ratingLabel(k).toUpperCase()+' +1.','path');
}
}
return out;
}

function pathStart(p,id){
var P=pathEnsure(p),from=P.id;
if(from===id){P.next=null;return null;}
if(from==='white')P.back.fc=p.season;
if(from==='red')P.back.wb=p.season;
if(id==='white')P.back.fc=null;
if(id==='red')P.back.wb=null;
P.id=id;P.s=p.season;P.next=null;
P.log.push({id:id,s:p.season,age:p.age});
if(P.log.length>20)P.log=P.log.slice(-20);
timelineAdd(p,'career','Career plan: '+PATH.names[id][1]+', aged '+p.age);
return{id:id,from:from};
}

function pathCan(p){
if(!p|| !p.stats)return{ok:false,why:'none'};
if(p.retired)return{ok:false,why:'retired'};
if(schoolNow(p))return{ok:false,why:'school'};
if(num(p.age,0)<PATH.minAge)return{ok:false,why:'age'};
return{ok:true,why:null};
}

function pathFresh(p){
var cur=p&&p.cur;
return!!(cur&& !cur.ended&&cur.season===p.season&&Array.isArray(cur.played)&& !cur.played.length&&
!(p.stats&&Array.isArray(p.stats.log)&&p.stats.log.some(function(e){return e&&e.season===p.season;})));
}

function choosePath(p,id){
if(pathIds(p).indexOf(id)<0)return{error:'id'};
var c=pathCan(p);
if(!c.ok)return{error:c.why};
var P=pathEnsure(p);
if(P.id===id&& !P.next)return{error:'same'};
if(P.id===id){P.next=null;return{ok:true,now:false,cancelled:true,card:pathCard(p,id,false)};}
var now=pathFresh(p),from=P.id;
if(now){
pathUndo(p);
pathStart(p,id);
if(id==='red'&&activeContract(p,'franchise')){addNews(p,'note','Red-ball only: '+(p.contracts.franchise.teamName||'the franchise')+' let you go.','path');p.contracts.franchise=null;}
fmtApply(p,false);
try{settle(p);}catch(e){}
}else P.next=id;
addNews(p,'press','Your career plan: '+PATH.names[id][1]+(now?', from now.':', from next season.')+' '+(PATH_LINES[id]||''),'path');
if(TC.ProFeed&&typeof TC.ProFeed.onEvent==='function'){try{TC.ProFeed.onEvent(p,{kind:'press',text:'Career plan: '+PATH.names[id][1]+'.'});}catch(e){}}
return{ok:true,now:now,from:from,card:pathCard(p,id,now)};
}
var PATH_LINES={
all:'Every format on the table. The kit bag weighs a ton.',
white:'The coloured clothing is packed. The whites are in the loft.',
red:'The whites are ironed. The franchise phone goes to voicemail.',
intl:'The national selectors have your number. They are watching closely.'
};



function pathWhat(p,id){
var W=pathWhatFull(p,id);
W.brief=pathBrief(p,id);
return W;
}
function pathBrief(p,id){
var nat=nationOf(p).name,tests=natTests(p,p.nation,p.season);
if(id==='white')return{
gains:['White-ball selectors: +'+PATH.edge.white+' OVR','Franchise offers '+Math.round((PATH.frPay.white-1)*100)+'% richer','Power skills grow faster'],
costs:[!fcOn(p)?'No Tests':tests?'No four-day cricket, no Tests':'No four-day cricket'],
back:fcOn(p)?'Way back: '+PATH.backFc+' first-class matches':'Way back: nothing owed'};
if(id==='red')return{
gains:['A regular four-day place',tests?'Test selectors: +'+PATH.edge.red+' OVR':'The four-day game is '+nat+'\'s top','Red-ball skills grow faster'],
costs:['No franchise money','No white-ball internationals'],
back:'Way back: '+PATH.backWb+' white-ball matches'};
if(id==='intl')return{
gains:['National selectors: +'+PATH.edge.intl+' OVR','A first cap after '+PATH.intlMin+' matches, not '+TUNE.select.intlMinMatches],
costs:['Dropped sooner, and it hurts your form','One franchise offer at most'],
back:'Way back: nothing owed'};
return{gains:['Every format you are picked for'],costs:['No extra help from the selectors'],back:''};
}
function pathWhatFull(p,id){
var nat=nationOf(p).name,tests=natTests(p,p.nation,p.season);
if(id==='white')return{
gains:(fcOn(p)?['The Passport League overseas in the four-day weeks (with a provincial contract).']:[]).concat(['The white-ball selectors +'+PATH.edge.white+' OVR.','Franchise offers '+Math.round((PATH.frPay.white-1)*100)+'% richer and easier to get.','Power and white-ball skills: +1 a season (to '+PATH.growTo+').']),
costs:(fcOn(p)?['No four-day cricket: your province plays it without you.']:[]).concat([tests?'No Tests: '+nat+' play them without you.':nat+' play no Tests yet.']),
back:fcOn(p)?['Coming back: the Test selectors want '+PATH.backFc+' first-class matches first.']:['Coming back: nothing owed.']};
if(id==='red')return{
gains:['A regular place in the four-day side, with two more four-day rounds in the TPL weeks.',tests?'The Test selectors +'+PATH.edge.red+' OVR, no white-ball caps needed first.':nat+' play no Tests yet: the four-day game is the top.','A central contract on Test caps, '+Math.round((PATH.centralPay.red-1)*100)+'% richer.','Temperament and red-ball skills: +1 a season (to '+PATH.growTo+').'],
costs:['No Premier T20 League: no franchise money.','No ODIs, T20Is, World Cups or continental cups: '+nat+' play them without you.'],
back:['Coming back: the white-ball selectors want '+PATH.backWb+' white-ball matches first. The franchises call again at the season\'s end.']};
if(id==='intl')return{
gains:['The national and A selectors +'+PATH.edge.intl+' OVR and a lower bar on your domestic numbers while you are uncapped.','A first cap after '+PATH.intlMin+' domestic matches, not '+TUNE.select.intlMinMatches+'.'],
costs:['Picked early, judged harder: the drop bar is higher, and a drop costs form.','One franchise offer at most, '+Math.round((1-PATH.frPay.intl)*100)+'% less: the board keeps you for camps and A tours.'],
back:['Coming back: nothing owed. The drop bar is normal again.']};
return{gains:[fcOn(p)?'Every format: Tests, ODIs, T20Is, the TPL and the four-day game.':'Every format: Tests, ODIs, T20Is, the TPL, the one-day cup and the T20s.'],costs:['Nothing special from the selectors or the franchises.'],back:[]};
}
function pathCard(p,id,now){
var W=pathWhat(p,id);
return{kind:'path',id:id,title:PATH.names[id][0],kicker:'CAREER PLAN · AGE '+p.age,now: !!now,
when:now?'FROM NOW':'FROM SEASON '+(num(p.season,1)+1),quote:'"'+(PATH_LINES[id]||'')+'"',lines:W.gains.concat(W.costs)};
}


function pathView(p){
if(!p|| !p.stats)return null;
var c=pathCan(p),id=pathId(p),P=isObj(p.cplan)?p.cplan:null,nx=P&&P.next?P.next:null;
return{open:c.ok,why:c.why,minAge:PATH.minAge,age:p.age,id:id,name:PATH.names[id][0],since:P?P.s:null,next:nx,nextName:nx?PATH.names[nx][0]:null,
nextSeason:num(p.season,1)+1,fresh:pathFresh(p),owed:{fc:pathFcOwed(p),wb:pathWbOwed(p)},
options:pathIds(p).map(function(k){var W=pathWhat(p,k);return{id:k,name:PATH.names[k][0],sub:PATH.names[k][1],here:k===id,next:k===nx,gains:W.gains,costs:W.costs,back:W.back,brief:W.brief};})};
}

function pathUndo(p){
var cur=p&&p.cur;
if(!cur|| !Array.isArray(cur.windows))return;
var drop={};
cur.windows.forEach(function(w){if(w&&w.pth&&w.status==='pending'&&(w.conv||w.px)){if(w.conv)drop[w.comp]=1;}});
cur.windows=cur.windows.filter(function(w){return!(w&&w.pth&&w.status==='pending'&&(w.conv||w.px));});
Object.keys(drop).forEach(function(k){delete cur.comps[k];});
cur.windows.forEach(function(w){if(w&&w.pth&&w.ret&&w.status==='pending'){delete w.ret;delete w.pth;}});
var fc=cur.comps.fc;
if(fc&&fc.px){fc.schedule=fc.schedule.slice(0,3);delete fc.px;}
}


function pathCal(p,adds){
var cur=p.cur,id=pathId(p),dom= !!activeContract(p,'domestic')&& !youngGate(p);
if(id==='white'){
var first=null;
cur.windows.forEach(function(w,i){
var comp=w?cur.comps[w.comp]:null;
if(!comp||comp.compId!=='fc'||w.status!=='pending'||w.ret||i<cur.wi)return;
w.ret='FC';w.pth=1;
if(w.id==='fc'&& !first)first=w;
});
if(first&&dom&& !cur.windows.some(function(w){return w&&w.pth&&w.conv==='FC';})){
var teams=(PD().OVERSEAS||[]).map(function(o){return'ofl:'+o.id;});
if(teams.length>=4){
var key='xpofl';
while(cur.comps[key])key+='b';
var comp=makeLeague(key,'ofl',teams,false,p.id+':'+p.season+':'+key,!!cur.tz);
comp.schedule=comp.schedule.slice(0,Math.min(PATH.oflRounds,comp.schedule.length));
comp.conv=true;comp.pth=1;
comp.you=teams[hash(p.id+':ofl:'+p.season)%teams.length];
cur.comps[key]=comp;
adds.push({w:first,list:[{id:'fc',comp:key,rounds:comp.schedule.map(function(x,r){return r;}),ko: !!comp.ko,status:'pending',involved:null,left:false,games:0,conv:'FC',of:'fc',pth:1}]});
}
}
}
if(id==='red'){
var fc=cur.comps.fc,tw=null;
cur.windows.forEach(function(w,i){if(w&&w.id==='tpl'&&w.comp==='tpl'&&w.status==='pending'&&i>=cur.wi)tw=w;});
if(cur.tz&&fc&&tw&&dom&& !fc.px&&fc.schedule.length<PATH.fcRounds&& !cur.windows.some(function(w){return w&&w.px;})){
var full=makeLeague('fc','fc',fc.teams,false,p.id+':'+p.season,!!cur.tz).schedule;
if(full.length>fc.schedule.length&&fc.played.length<=fc.schedule.length){
var r0=fc.schedule.length,extra=full.slice(r0,PATH.fcRounds),rounds=[];
extra.forEach(function(x,j){rounds.push(r0+j);});
fc.schedule=fc.schedule.concat(extra);
fc.px=1;
adds.push({w:tw,list:[{id:'tpl',comp:'fc',rounds:rounds,ko:false,table:true,status:'pending',involved:null,left:false,games:0,pth:1,px:1}]});
}
}
}
}


function standings(p,compKey){
if(!p|| !p.cur)return[];
var parts=String(compKey).split(':'),comp=p.cur.comps[parts[0]];

if(comp&&comp.type==='event'){
var R=Tr(),T=comp.t;
if(!R|| !T)return[];
var gk=parts[1]&&T.groups[parts[1]]?parts[1]:T.stages[0].groups[0];
return gk?R.table(T,gk).filter(function(r){return!!r.ref;}).map(function(r){
var info=teamInfo(r.ref,p);
return{ref:r.ref,name:info.name,short:info.short,code:info.code,p:r.p,w:r.w,l:r.l,t:r.t,nr:r.nr|0,pts:r.pts,nrr:r.nrr,q:r.q,you:r.ref==='nat:'+p.nation};
}):[];
}
if(!comp|| !comp.table)return[];

var teams=comp.type==='cup'||(Array.isArray(comp.groups)&&parts[1])?comp.groups['ABCD'.indexOf(parts[1]||'A')]||comp.groups[0]:comp.teams;
var mine={};
p.cur.windows.forEach(function(w){if(w.comp===parts[0]&&w.team)mine[w.team]=true;});
return standingsOf(comp,teams).map(function(s){
var info=teamInfo(s.ref,p);
s.name=info.name;s.short=info.short;s.code=info.code;s.you= !!mine[s.ref];
return s;
});
}








function tables(p){
careerTables(p);
var out=[],seen={};
if(!p|| !p.cur|| !Array.isArray(p.cur.windows))return out;
var nextComp=p.cur.queue&&p.cur.queue[0]?p.cur.queue[0].comp:null;
var ADV={qf:8,semi:4,final:2};
p.cur.windows.forEach(function(w,i){
var comp=p.cur.comps[w.comp];
if(!comp||seen[w.comp])return;
var st=w.status==='done'?'done':i===p.cur.wi&&w.status==='active'?'current':'upcoming';
if(comp.type==='event'){
var me=comp.u19?'u19:'+p.nation:'nat:'+p.nation;
if(!comp.t||comp.t.teams.indexOf(me)<0||(!w.involved&& !(comp.u19?Y()&&Y().likely(p,w):p.intl.status==='squad')))return;
seen[w.comp]=1;
out.push({key:comp.key,compId:comp.compId,name:compName(p,w.comp),short:PD().COMPETITIONS[comp.compId].short,level:PD().COMPETITIONS[comp.compId].level,
format:PD().COMPETITIONS[comp.compId].format,kind:'event',status:st,mine:me,rows:[],next:nextComp===w.comp});
return;
}
if(!comp.table||(comp.type!=='league'&&comp.type!=='cup'))return;
var c=PD().COMPETITIONS[comp.compId],ref=w.team||yourTeamFor(p,comp,w);
if(!ref||(comp.type==='league'?comp.teams:[].concat.apply([],comp.groups)).indexOf(ref)<0)return;



var his=w.involved===true;
if(w.involved===null||w.involved===undefined){
if(comp.compId==='sch'||comp.compId==='spl')his=true;
else if(comp.compId==='ccup')his=windowLikely(p,w);
else if(comp.compId==='nt20'||comp.compId==='fc'||comp.compId==='dcup')his= !!activeContract(p,'domestic');
else if(comp.compId==='odc')his=windowLikely(p,w);
else if(comp.compId==='tpl')his= !!activeContract(p,'franchise');
else if(comp.compId==='ofl'||comp.flg)his=comp.you===ref;
}
if(!his)return;
seen[w.comp]=1;
var grouped=comp.type==='cup'||(comp.type==='league'&&Array.isArray(comp.groups)&&comp.groups.length>1);
var gi=grouped?cupGroupOf(comp,ref): -1;
var tkey=grouped?comp.key+':'+'ABCD'.charAt(Math.max(0,gi)):comp.key,rows=standings(p,tkey),pos=0;

var mk={},RC=raceOn();
try{mk=RC?RC.marks(p,tkey)||{}:{};}catch(eM){mk={};}
rows.forEach(function(r,k){r.rank=k+1;r.you=r.ref===ref;if(r.you)pos=k+1;r.mark=mk[r.ref]||'';});
var ko=comp.ko&&Array.isArray(comp.ko.stages)?comp.ko.stages.slice():[];
var rounds=comp.type==='league'&&Array.isArray(comp.schedule)?comp.schedule.length:0;
var played=comp.type==='league'&&Array.isArray(comp.played)?comp.played.filter(Boolean).length:0;
var fmtK=comp.ko&&comp.ko.fmt?comp.ko.fmt:null;
out.push({key:comp.key,compId:comp.compId,name:compName(p,w.comp),short:comp.compId==='fc'?fcLg(p).short:clubLg(p,comp.compId,c).short,level:c.level,format:comp.formats?'MIXED':c.format,
fcp:comp.fcp?1:0,
fcLine:comp.compId==='fc'?fcTableLine(p,comp):undefined,
kind:grouped?'group':'league',group:gi>=0?'ABCD'.charAt(gi):null,status:st,mine:ref,rows:rows,pos:pos,of:rows.length,
played:played,rounds:rounds,adv:grouped?2:fmtK&&Cmp()?Cmp().ADV[fmtK]||0:ADV[ko[0]]||0,ko:ko,done: !!comp.done,
champion:comp.champion?teamInfo(comp.champion,p).name:null,next:nextComp===w.comp,

playoff:fmtK?playoffView(p,comp,ref):null,rain:comp.nrs|0,
qual:nextComp===w.comp&& !comp.done?raceBefore(p,p.cur.queue[0]):null});
});
return out;
}

var PO_RULE={page:'The top two get two chances: Qualifier 1\'s winner goes to the final, its loser plays the Eliminator\'s winner.',
top3:'First place goes straight to the final; second plays third for the other place.',
semis:'The semi-finals, then the final.',final:'The top two meet in the final.'};
var PO_NOTE={q1:'Winner to the final · loser to Qualifier 2',elim:'Loser out',q2:'Winner to the final',semi:'Winner to the final',final:''};

function playoffView(p,comp,ref){
var C=Cmp(),ko=comp&&comp.ko;
if(!C|| !ko|| !ko.fmt)return null;
var P=C.playoff(ko.fmt),done=leagueDone(comp),grouped=Array.isArray(comp.groups)&&comp.groups.length===2,res=ko.res||{};
var place=function(n){return done?placeOf(comp,n):null;};
var word=function(src){
if(!src)return'TBC';
if(src[0]==='P')return grouped?['A1','B1','A2','B2'][src[1]-1]||'?':ordinal(src[1]).toUpperCase();
var m=P.m[src[1]];
return(src[0]==='W'?'WINNER ':'LOSER ')+(m?C.stageName(m.st).toUpperCase():'');
};
var matches=[];
P.days.forEach(function(ids,d){
ids.forEach(function(id){
var m=P.m[id],s=C.sides(ko.fmt,id,place,res),r=res[id]||null;
var nm=function(x){var i=x?teamInfo(x,p):null;return i?i.short||i.name:null;};
matches.push({id:id,st:m.st,name:C.stageName(m.st),day:d,a:s[0],b:s[1],aName:nm(s[0])||word(m.a),bName:nm(s[1])||word(m.b),
aSrc:word(m.a),bSrc:word(m.b),w:r?r.w:null,so:r&&r.so?r.so:0,dr: !!(r&&r.dr),fi:r&&r.fi?r.fi:null,you: !!ref&&(s[0]===ref||s[1]===ref),
note:PO_NOTE[m.st]||''});
});
});
return{fmt:ko.fmt,rule:PO_RULE[ko.fmt]||'',matches:matches,champion:comp.champion||null};
}






var STEP_UP={at:{rookie:100,easy:80,normal:50},n:5,snooze:2};
var DIFF_UP={rookie:'easy',easy:'normal',normal:'hard'};

function stepUp(p,o){
if(!p|| !p.stats|| !Array.isArray(p.stats.log)||p.retired||(o&&o.live))return null;
var from=proDifficulty(p.difficulty),to=DIFF_UP[from],at=STEP_UP.at[from];
if(!to|| !at)return null;
var su=isObj(p.stepUp)?p.stepUp:{};
if(num(su.until,0)>num(p.season,0))return null;

var mine=[];
for(var i=p.stats.log.length-1;i>=0&&mine.length<STEP_UP.n;i--){
var e=p.stats.log[i];
if(!e||e.simulated)continue;
var own=(e.bat?num(e.bat.balls,0):0)+(e.bowl?num(e.bowl.balls,0):0);
if(num(e.simBalls,0)*2>=Math.max(1,own))continue;
if(!e.bat)continue;
if(e.dif!==from||num(e.n,0)<=num(su.asked,0))return null;
mine.push(e);
}
if(mine.length<STEP_UP.n)return null;
if(num(mine[0].season,p.season)<p.season)return null;
var runs=0,outs=0,inns=0;
mine.forEach(function(e){
var ii=Array.isArray(e.bat.inns)&&e.bat.inns.length>1?e.bat.inns:[[e.bat.runs,e.bat.balls,e.bat.notOut?1:0]];
ii.forEach(function(x){inns++;runs+=num(x[0],0);if(!x[2])outs++;});
});
var avg=Math.round(runs/Math.max(1,outs));
if(avg<at)return null;
return{from:from,to:to,avg:avg,n:mine.length,inns:inns,runs:runs,outs:outs,at:at};
}


function stepUpAnswer(p,how){
var s=stepUp(p);
if(!p|| !s)return false;
var last=p.stats.log.length?num(p.stats.log[p.stats.log.length-1].n,0):0;
p.stepUp={asked:last,until:how==='try'?0:num(p.season,1)+STEP_UP.snooze,last:how==='try'?'try':'later',from:s.from,to:s.to};
if(how==='try'){p.difficulty=s.to;delete p.dlNote;}
return true;
}









var STEP_DOWN={under:{easy:15,normal:8,hard:8},n:5,pos:7,first:{normal:3,hard:3}};

function stepDownN(p,from){return num(p.season,1)<=1&&STEP_DOWN.first[from]?STEP_DOWN.first[from]:STEP_DOWN.n;}
var DIFF_DOWN={easy:'rookie',normal:'easy',hard:'normal'};

function stepDown(p,o){
if(!p|| !p.stats|| !Array.isArray(p.stats.log)||p.retired||(o&&o.live))return null;
var from=proDifficulty(p.difficulty),to=DIFF_DOWN[from],under=STEP_DOWN.under[from];
if(!to|| !under)return null;
var sd=isObj(p.stepDown)?p.stepDown:{};
if(sd.keep)return null;
var mine=[],need=stepDownN(p,from);
for(var i=p.stats.log.length-1;i>=0&&mine.length<need;i--){
var e=p.stats.log[i];
if(!e||e.simulated)continue;
var own=(e.bat?num(e.bat.balls,0):0)+(e.bowl?num(e.bowl.balls,0):0);
if(num(e.simBalls,0)*2>=Math.max(1,own))continue;
if(!e.bat)continue;
if(num(e.bat.pos,0)>STEP_DOWN.pos)continue;
if(e.dif!==from||num(e.n,0)<=num(sd.asked,0))return null;
mine.push(e);
}
if(mine.length<need)return null;


if(num(mine[0].season,p.season)<p.season)return null;
var runs=0,outs=0,inns=0;
mine.forEach(function(e){
var ii=Array.isArray(e.bat.inns)&&e.bat.inns.length>1?e.bat.inns:[[e.bat.runs,e.bat.balls,e.bat.notOut?1:0]];
ii.forEach(function(x){inns++;runs+=num(x[0],0);if(!x[2])outs++;});
});
if(!outs||runs/outs>=under)return null;
return{from:from,to:to,avg:Math.round(runs/outs),n:mine.length,inns:inns,runs:runs,outs:outs,under:under};
}


function stepDownAnswer(p,how){
var s=stepDown(p);
if(!p|| !s)return false;
var last=p.stats.log.length?num(p.stats.log[p.stats.log.length-1].n,0):0;
p.stepDown={asked:last,keep:how!=='try',last:how==='try'?'try':'keep',from:s.from,to:s.to};
if(how==='try'){p.difficulty=s.to;delete p.dlNote;}
return true;
}
function windowName(p,w){
var comp=p.cur.comps[w.comp];

if(w.conv&&comp&&comp.type==='league'){
var r=w.rounds||[];
return compName(p,w.comp)+(r.length?' · Rounds '+(r[0]+1)+(r.length>1?'\u2013'+(r[r.length-1]+1):''):'')+(w.ko?(r.length?' + ':' · ')+(comp.ko&&comp.ko.stages[0]==='semi'?'Finals':'Final'):'');
}
if(w.px)return fcLg(p).name+' · Rounds '+((w.rounds||[3])[0]+1)+'\u2013'+((w.rounds||[4])[(w.rounds||[4]).length-1]+1)+' · 4-day';
if(w.y&&comp&&Y())return Y().windowName(p,w,comp);
if(w.id==='school')return nationOf(p).name+' Schools Shield';
if(w.id==='club')return clubLg(p,'spl',PD().COMPETITIONS.spl).name;
if(w.id==='ccup')return clubLg(p,'ccup',PD().COMPETITIONS.ccup).name+' · Rounds 1\u20135 + Finals';
if(w.id==='dom1')return nationOf(p).name+' T20 Championship · Rounds 1\u20135';
if(w.id==='fc'&&comp&&comp.compId==='dcup')return compName(p,w.comp)+' · Rounds 1\u2013'+(w.rounds||[]).length+' + Final';
if(w.id==='fc')return fcLg(p).name+' · 4-day';
if(w.id==='fcf')return fcLg(p).name+' · The Final · 5-day';
if(w.id==='odc')return nationOf(p).name+' One-Day Cup · 50 overs · Groups + Finals';
if(w.id==='dom2')return nationOf(p).name+' T20 Championship · Rounds 6\u201310 + '+(comp&&comp.ko&&comp.ko.fmt==='top3'?'Playoffs':'Final');
if(w.id==='tpl')return'Premier T20 League';
if(comp&&comp.flg)return PD().COMPETITIONS[comp.compId].name;
if(comp&&comp.type==='event')return comp.t?comp.t.name:PD().COMPETITIONS[comp.compId].name;
if(w.id==='wc')return'T20 World Cup';
var opp=PD().nation(comp.opp).name,c=PD().COMPETITIONS[comp.compId];
if(comp.aside){
var fm=comp.formats||[],nO=fm.filter(function(f){return f==='ODI';}).length;
return(comp.home?opp+' A tour of '+nationOf(p).name:nationOf(p).name+' A tour of '+opp)+' · '+nO+' one-dayers + '+(fm.indexOf('TEST')>=0?'4-day':'T20');
}
return(comp.home?opp+' tour of '+nationOf(p).name:nationOf(p).name+' tour of '+opp)+' · '+c.short;
}
function windowStatusText(p,w){
if(w.y&&Y())return Y().statusText(p,w);

if(w.ret&&w.pth)return'Your plan: '+PATH.names[pathId(p)][1]+'. '+(w.ret==='TPL'?'The TPL goes on':w.ret==='FC'?'Your province play'+(w.status==='done'?'ed':'s'):nationOf(p).name+' play'+(w.status==='done'?'ed':''))+' without you';
if(w.ret)return'Retired from '+(w.ret==='TPL'?'the TPL':FMT.names[w.ret][1])+': '+(w.ret==='TPL'?'it goes on':nationOf(p).name+' play'+(w.status==='done'?'ed':''))+' without you';
if(w.conv&&w.status==='pending'){
var cc=p.cur.comps[w.comp];
if(cc&&cc.compId==='ofl')return'Signed: '+(teamInfo(cc.you,p)||{name:'an overseas side'}).name;
if(cc&&cc.compId==='dcup')return activeContract(p,'domestic')?'In the squad':'Needs a domestic call-up';
if(tooYoung(p))return'Not yet: the selectors want you 17 and over';
return p.intl.status==='squad'?'In the national squad':'Selection pending';
}
if(w.status==='pending'){
if(w.id==='school')return teamInfo(p.contracts.club.team,p).name;
if(w.id==='club'||w.id==='ccup')return activeContract(p,'domestic')?'Not playing: you are a domestic player':teamInfo(p.contracts.club.team,p).name;
if(w.id==='atour')return tooYoung(p)?'Not yet: the A side picks from 17':PW()&&PW().resWait&&PW().resWait(p)?'Not yet: still qualifying for '+nationOf(p).name:p.intl.status==='squad'?'The senior squad: no A tour unless the Test side waits'
:PW()&&PW().aPick(p).mode?'In line for the A squad':'A squad: picked on OVR, form and domestic cricket';
if(youngGate(p)||(tooYoung(p)&& !/^(dom1|dom2|fc)$/.test(w.id)))return'Not yet: the selectors want you 17 and over';
if(w.px)return activeContract(p,'domestic')?'Red-ball only: the four-day side':'Needs a domestic call-up';
if(w.id==='fc'&&p.cur.order===2&&w.comp==='fc')return activeContract(p,'domestic')?'Picked on T20 form and the four-day game':'Needs a domestic call-up';
if(w.id==='dom1'||w.id==='dom2'||w.id==='fc')return activeContract(p,'domestic')?'In the squad':'Needs a domestic call-up';
if(w.id==='tpl')return activeContract(p,'franchise')?'Contracted':'No franchise contract';
if(w.flg)return'Signed';
var ce=p.cur.comps[w.comp];
if(ce&&ce.compId==='wcq'&&ce.t&&ce.t.teams.indexOf('nat:'+p.nation)<0)return nationOf(p).name+': straight into the '+wcName();
if(ce&&ce.type==='event'&&ce.t&&ce.t.teams.indexOf('nat:'+p.nation)<0)return nationOf(p).name+' did not qualify';
if(ce&&ce.type==='event'&& !ce.t)return'The top two of the Test Championship';
return p.intl.status==='squad'?'In the national squad':'Selection pending';
}
if(w.left)return'Left mid-season';
var cx=p.cur.comps[w.comp];
if(cx&&cx.compId==='wcq'&&cx.qualified===false)return nationOf(p).name+': straight into the '+wcName();
if(cx&&cx.type==='event'&&cx.qualified===false)return nationOf(p).name+' did not qualify';
if(!w.involved&&w.pick&& !w.pick.picked)return'Not picked yet: the four-day side wants runs in the T20s';
if(!w.involved&&w.gate)return'Not in the Test squad yet: '+w.gate;
if(!w.involved&&w.why==='res')return'Not yet: still qualifying for '+nationOf(p).name;
if(!w.involved)return'Not involved';
if(w.mode==='atour'&&cx&&cx.aside)return nationOf(p).name+' A'+(w.why==='test'?': four-day cricket before the Test cap':w.why==='back'?': finding form after the drop':'');
if(w.mode==='atour')return nationOf(p).name+' A';
return w.status==='done'?'Played':'Playing';
}

function oppView(oi){return{name:oi.name,short:oi.short,kit:oi.kit,ref:oi.ref,kind:oi.kind,nation:oi.nation,level:oi.level,id:oi.code};}


function dateLabel(p,fx){
var w=TC.Clock?fixtureWhen(p,fx,null):null;
if(w)return w.date;
var C=Cal(),wk=C?fxWeek(p,fx):null;return wk?C.dateOf(wk,fxDay(p,fx)).label:'';
}


function rowWhen(p,fx,upcoming){
var clk=null;
if(upcoming&&fx.format){try{clk=clockFor(p,fx,venueFor(p,fx));}catch(e){clk=null;}}
var w=TC.Clock?fixtureWhen(p,fx,clk):null;
return w?{dow:w.dow,time:w.start||null,light:w.word||null}:{dow:null,time:null,light:null};
}



function fixtureDay(p,fx,m,season){
var fd=fxDay(p,fx),comp=p.cur.comps[fx.ck||fx.comp];
if(fd>0||fx.ev||(comp&&(comp.conv||comp.aside)))return fd;
var sp=fixtureSpecial(p,fx);
if(sp&&typeof sp.day==='number')return sp.day;
return TC.Clock.dayIn({season:season,format:m.format,level:m.level,compId:m.compId,key:fx.key,special: !!sp});
}


function fxDay(p,fx){
if(!fx|| !p|| !p.cur)return 0;
if(fx.oppName!==undefined||fx.ev)return fx.dy|0;
var comp=p.cur.comps[fx.comp],C=Cal(),r=C&&fx.window?C.weekRange(fx.window,calOrder(p)):null;
if(comp&&comp.aside&&typeof fx.gameNo==='number'&&PW())return PW().planOf(comp,fx.gameNo).day;
if(!comp|| !comp.conv|| !r)return 0;
var over=fxOffset(p,fx)-(r[1]-r[0]);
return over>0?Math.min(6,over*3):0;
}
function specialBrief(s){return s?{id:s.id,name:s.name,short:s.short,why:s.why,tone:s.tone,pink:s.pink,theme:s.theme,date:s.date}:null;}

function windowDates(p,w){var C=Cal();return C?C.rangeLabel(w.id,calOrder(p)):'';}

function aheadSpecials(p,w,specs){
var C=Cal(),r=C?C.weekRange(w.id,calOrder(p)):null;
if(!r)return[];
return specs.filter(function(x){return x.week>=r[0]&&x.week<=r[1];}).map(function(x){return specialBrief(x.special);});
}


function windowOver(p,w){
if(!p|| !p.cur|| !w)return false;
if(p.cur.ended)return true;
var C=Cal(),r=C?C.weekRange(w.id,calOrder(p)):null,now=calendarNow(p);
if(!r|| !now)return w.status==='done';
return now.week>r[1]||(w.status==='done'&&now.week>=r[1]);
}
function calendar(p){
if(!p|| !p.cur)return null;
var cur=p.cur,nextKey=cur.queue[0]?cur.queue[0].key:null,specs=seasonSpecials(p);
return{
season:cur.season,ended:cur.ended,now:calendarNow(p),
blocks:cur.windows.map(function(w,i){
var comp=cur.comps[w.comp];

if(w.y&& !w.involved&& !(Y()&&Y().eligible(p)))return null;
if(w.id==='ccup'&& !w.involved&& !windowLikely(p,w))return null;
if(w.comp==='cc2')return null;
if((w.id==='odc'||w.id==='fcf')&& !w.involved&& !windowLikely(p,w))return null;
var played=cur.played.filter(function(x){return x.window===w.id&&(!x.ck||x.ck===w.comp);}).map(function(x){
var oi=teamInfo(x.opp,p);

return{key:x.key,stage:x.stage,opponent:oppView(oi),home:x.home,date:dateLabel(p,x),special:specialBrief(fixtureSpecial(p,x)),
status:'done',won:x.won,tied:x.tied,drawn: !!x.drawn,result:x.result,you:x.you,dow:rowWhen(p,x,false).dow};
});
var upcoming=i===cur.wi?cur.queue.filter(function(fx){return!fx.comp||fx.comp===w.comp;}).map(function(fx){
var oi=teamInfo(fx.opp,p),rw=rowWhen(p,fx,true);
return{key:fx.key,stage:fx.stage,opponent:oppView(oi),home:fx.home,date:dateLabel(p,fx),special:specialBrief(fixtureSpecial(p,fx)),
status:fx.key===nextKey?'next':'upcoming',dow:rw.dow,time:rw.time,light:rw.light};
}):[];


var evMine=comp.u19?'u19:'+p.nation:'nat:'+p.nation,evLikely=comp.u19? !!(Y()&&Y().likely(p,w)):p.intl.status==='squad';
if(comp.type==='event'&&comp.t&&w.status!=='done'&&(w.involved||(w.status==='pending'&&evLikely&&comp.t.teams.indexOf(evMine)>=0))){
var R=Tr(),mine=evMine,queued={};
cur.queue.forEach(function(fx){if(fx.tk)queued[fx.tk]=1;});
if(R)comp.t.fx.forEach(function(f){
if(f.res||queued[f.k]|| !(f.a===mine||f.b===mine)|| !f.a|| !f.b)return;
upcoming.push({key:p.season+':'+comp.key+':'+f.k,stage:titleCase(R.label(comp.t,f)),opponent:oppView(teamInfo(f.a===mine?f.b:f.a,p)),
home:comp.t.host===p.nation,status:'upcoming'});
});
}
var c=PD().COMPETITIONS[comp.compId];
var st=w.status==='done'?'done':i===cur.wi&&w.status==='active'?'current':'upcoming';
var extra=null;
if(comp.type==='series'&&comp.summary)extra=nationOf(p).name+(comp.aside?' A ':' ')+comp.summary.us+'\u2013'+comp.summary.them+(comp.summary.drawn?' ('+comp.summary.drawn+' drawn)':'');


if(comp.champion&&(comp.type!=='league'||w.ko||w.table)&&windowOver(p,w))extra='Champions: '+teamInfo(comp.champion,p).name;

var ahead=i>cur.wi&&w.status!=='done'?aheadSpecials(p,w,specs):[];
return{id:w.id,comp:w.comp,name:windowName(p,w),level:comp.aside?'A':w.mode==='atour'?'domestic':c.level,format:comp.aside?'A tour':comp.type==='event'&&comp.t&&comp.t.format?comp.t.format:c.format,
status:st,involved:w.involved,note:windowStatusText(p,w),result:extra,when:windowDates(p,w),ahead:ahead,
fixtures:played.concat(upcoming),ret:w.ret||null,conv:w.conv||null,youth:w.y?true:undefined};
}).filter(Boolean)
};
}
function summary(p){
if(!p)return null;
var badges=[],c;
if(!seasonContract(p,'domestic')){c=teamInfo(p.contracts.club.team,p);badges.push({ref:c.ref,name:c.name,short:c.short,kit:c.kit,level:c.level==='school'?'school':'club'});}
['domestic','franchise'].forEach(function(slot){
var k=seasonContract(p,slot);
if(k){var i=teamInfo(k.team,p);badges.push({ref:i.ref,name:i.name,short:i.short,kit:i.kit,level:i.level,promise:PD().PROMISE_TEXT[k.promise]||'',host:i.host||null});}
});


try{
var fk=seasonContract(p,'franchise'),fRef=fk?fk.team:null;
if(TC.ProLeagues&&typeof TC.ProLeagues.deals==='function')TC.ProLeagues.deals(p).forEach(function(d){
if(!d|| !d.team||d.team===fRef||d.lg==='tpl')return;
var li=teamInfo(d.team,p);
if(li&&li.name)badges.push({ref:li.ref,name:li.name,short:li.short,kit:li.kit,level:'franchise',host:li.host||null,league:d.leagueName||null});
});
}catch(eLg){}
if(p.intl.status==='squad'&& !intlAllRetired(p)){var n=teamInfo('nat:'+p.nation,p);badges.push({ref:n.ref,name:n.name,short:n.short,kit:n.kit,level:'international'});}
var ev=nextEvent(p);
var unread=0;
p.news.forEach(function(x){if(!x.read)unread++;});
return{
name:p.name,short:p.short,role:p.role,roleName:roleOf(p).name,style:p.style,styleName:styleOf(p).name,
nation:{code:p.nation,name:nationOf(p).name,kit:nationOf(p).kit},age:p.age,season:p.season,
ovr:ovr(p),level:p.level,xp:p.xp,toNext:xpToNext(p.level),points:p.points,
form:p.form,formLabel:p.form>=75?'Peak':p.form>=60?'Hot':p.form>=40?'Steady':p.form>=25?'Cold':'Slump',

formBand:formBandOf(p.form),ovrNow:ovrNow(p),injury:formInjury(p),absent:ev? !!ev.absent:false,
tier:topLevel(p),badges:badges,intl:{status:p.intl.status,caps:clone(p.intl.caps)},
rank:{bat:p.rank.bat.rank,bowl:p.rank.bowl.rank,batBest:p.rank.bat.best,bowlBest:p.rank.bowl.best},
earnings:p.earnings,earningsText:money(p.earnings),offers:p.offers.length,unreadNews:unread,
next:ev?{key:ev.key,title:ev.title,competition:ev.competition.name,stage:ev.stage,format:ev.formatLabel,
level:ev.level,opponent:ev.opponent,venue:ev.venue,battingPosition:ev.battingPosition,bowlingQuota:ev.bowlingQuota}:null,
seasonOver: !ev&& !!p.cur&& !p.retired,seasonEnded: !!(p.cur&&p.cur.ended),canRetire:canRetire(p),retired: !!p.retired,

plans:{open: !p.retired&& !schoolNow(p)&&num(p.age,0)>=FMT.minAge,retired:FMT.ids.filter(function(f){return fmtRetired(p,f);})},

exits:p.cur&&Array.isArray(p.cur.exits)?clone(p.cur.exits):[]
};
}


function skillBat(pl,type){
var r=pl.ratings;
return 0.25*r.timing+0.2*r.power+0.2*r.placement+0.25*(type==='spin'?r.vsSpin:r.vsPace)+0.1*r.temperament;
}
function skillBowl(pl){return bowlOvrOf(pl.ratings,pl.style);}
var QS={avgK:45,srK:130,knee:8,slope:0.4};

function knee(d){var a=Math.abs(d);return a<=QS.knee?d:(d<0? -1:1)*(QS.knee+(a-QS.knee)*QS.slope);}

function qlog(ctx,inn,st,bwPl,runs,how){
var pid=ctx.fm.playerId,sid=st.player.id,bid=bwPl?bwPl.id:null;
if(sid!==pid&&bid!==pid)return;
ctx.fm.log.push({i:inn.inningsNo!==undefined?inn.inningsNo:ctx.fm.innings.length,s:sid,b:bid,r:runs,x:0,t:null,
w:how||null,out:how?sid:null,sim:true,ob:inn.balls-1});
}

function qlogWide(ctx,inn,st,bwPl){
var pid=ctx.fm.playerId,sid=st&&st.player?st.player.id:null,bid=bwPl?bwPl.id:null;
if(sid!==pid&&bid!==pid)return;
ctx.fm.log.push({i:inn.inningsNo!==undefined?inn.inningsNo:ctx.fm.innings.length,s:sid,b:bid,r:0,x:1,t:'wide',w:null,out:null,sim:true,ob:inn.balls});
}




var QS_LIVE={good:0.5,tight:0.75,dear:2,figs:1.35,others:1.3,otherBalls:24};
function qsLive(ctx,alloc,me,pick,runs,wkts,o){
var F=ctx.F,maxO=F.maxOversPerBowler,par=F.parEcon||8,L=me.row.live,R=(TC.Sim&&TC.Sim.LIVE)||QS_LIVE;
if(F.overs-(o+1)<=0)return;
var others=alloc.filter(function(a){return a!==me;}),d=null,row=me.row;
var econ=row.balls?row.runs*6/row.balls:0;
var moreFrom=function(){
others.forEach(function(a){if(a.left>0&&(!d||a.left>d.left||(a.left===d.left&&a.skill<d.skill)))d=a;});
if(d){d.left--;me.left++;}
return!!d;
};
if(pick===me){
if(wkts>=1||runs<=Math.max(2,Math.round(par*R.good))){
var ev='on',well=(row.wickets>=1&&econ<=par)||econ<=par*R.tight;
me.keep=o+2;
if(well&& !L.more&&row.oversBowled+me.left<maxO&&F.overs-(o+1)>1&&moreFrom()){L.more=true;ev='more';}
L.events.push({o:o+1,k:ev,w:wkts,r:runs});
}else if(wkts===0&&runs>=Math.round(par*R.dear)&&econ>=par*R.figs){
me.rest=o+4;me.keep= -1;
if(me.left>0){
others.forEach(function(a){if(a.row.oversBowled+a.left<maxO&&(!d||a.skill>d.skill))d=a;});
if(d){d.left++;me.left--;}
}
L.events.push({o:o+1,k:'off',w:wkts,r:runs});
}
return;
}
if(L.turned||row.oversBowled<1||row.oversBowled+me.left>=maxO||me.rest>=o)return;
var ob=0,orr=0,bestE=99,mine=row.balls?row.runs*6/row.balls:99;
others.forEach(function(a){ob+=a.row.balls;orr+=a.row.runs;if(a.row.balls>=6)bestE=Math.min(bestE,a.row.runs*6/a.row.balls);});
if(ob>=R.otherBalls&&orr*6/ob>=par*R.others&&mine<=par&&mine<=bestE){
others.forEach(function(a){if(a.left>0&&a.row.balls&&(!d||a.row.runs/a.row.balls>d.row.runs/d.row.balls))d=a;});
if(d){d.left--;me.left++;L.turned=true;me.keep=o+1;L.events.push({o:o+1,k:'turn',w:0,r:0});}
}
}



function qsKeeperMiss(inn,keeper,kind,rng){
var Kp=TC.Keeper,r=keeper.ratings||{},k=num(r.keeping,num(r.catching,50));
var p=Kp&&typeof Kp.quickMiss==='function'?Kp.quickMiss(kind,k):0;

var pf=inn.playerField||(inn.playerField={chances:0,catches:0,drops:0,stChances:0,stumpings:0,stMissed:0,log:[]});
var miss=rng()<p;
if(kind==='stump'){pf.stChances=(pf.stChances||0)+1;if(miss)pf.stMissed=(pf.stMissed||0)+1;else pf.stumpings=(pf.stumpings||0)+1;}
else{pf.chances=(pf.chances||0)+1;if(miss)pf.drops=(pf.drops||0)+1;else pf.catches=(pf.catches||0)+1;}
return miss;
}



function IRule(){return TC.ImpactRule||null;}
function qiRows(team,imp){
var R=IRule(),prot={};
(imp.protect||[]).forEach(function(id){prot[id]=1;});
return team.players.map(function(pl){return R.rowOf(pl,{host:imp.host,protect:prot});});
}
function qiBench(imp,side){return(imp.bench&&imp.bench[side])||[];}


function qiOrder(players,sub,outIdx,fixed){
var R=IRule(),me=fixed>=0?players[fixed]:null,rest=players.filter(function(pl,i){return i!==outIdx;});
var sb=R.batOf(sub.ratings||{}),at=rest.length;
for(var i=3;i<rest.length;i++)if(R.batOf(rest[i].ratings||{})<sb&&rest[i]!==me){at=i;break;}
rest.splice(at,0,sub);
if(me){var mi=rest.indexOf(me);if(mi!==fixed&&fixed<rest.length){rest.splice(mi,1);rest.splice(fixed,0,me);}}
return rest;
}
function qiSwap(fm,side,inId,outId,kind,why,inn){
var imp=fm.impact,T=fm.teams[side],bench=qiBench(imp,side),sub=null,oi= -1,pi= -1;
bench.forEach(function(pl){if(pl.id===inId)sub=pl;});
T.players.forEach(function(pl,i){if(pl.id===outId)oi=i;if(pl.isPlayer)pi=i;});
if(!sub||oi<0)return null;
var out=T.players[oi];
sub=clone(sub);sub.impact=true;sub.quota=0;if(out.keeper&&sub.keeper)sub.keeper=true;
if(kind==='bat')T.players=qiOrder(T.players,sub,oi,pi);
else{T.players=T.players.slice();T.players[oi]=sub;}
imp.bench[side]=bench.filter(function(pl){return pl.id!==inId;});
var e={side:side,inId:inId,outId:outId,inName:sub.name,outName:out.name,inShort:sub.short,outShort:out.short,
inn:inn?(inn.inningsNo!==undefined?inn.inningsNo:fm.innings.length):fm.innings.length,balls:inn&&why!=='break'?inn.balls:0,why:why,kind:kind};
e.over=TC.ImpactRule.overLabel(e.balls);
if(why==='break')e.brk='break';
imp.used[side]=e;
imp.log.push(e);
return e;
}

function qiRnd(fm,side,n){return rngFor((fm.seed||0)+':impact:'+side+':'+n)();}

function qiToss(fm,first){
var imp=fm.impact,R=IRule();
if(!imp)return;

var mine=null;
['A','B'].forEach(function(s){fm.teams[s].players.forEach(function(pl){if(pl.isPlayer)mine=s;});});
if(imp.me&&mine&&R.meSits(imp.me.role,mine===first)){
var MT=fm.teams[mine],mi= -1,x=null,best= -1e9,osN=qiRows(MT,imp).filter(function(r){return r.os;}).length;
MT.players.forEach(function(pl,i){if(pl.isPlayer)mi=i;});
qiBench(imp,mine).forEach(function(pl){
var r=R.rowOf(pl,{host:imp.host}),v=imp.me.role==='bat'?(r.bowls?r.bowl: -1e6):r.bat;
if(r.os&&osN>=imp.cap)return;
if(v>best){best=v;x=pl;}
});
if(mi>=0&&x&& !MT.players[mi].keeper){
var me=MT.players[mi],xc=clone(x);
if(imp.me.role==='bowl')MT.players=qiOrder(MT.players,xc,mi,-1);
else{MT.players=MT.players.slice();MT.players[mi]=xc;}
imp.bench[mine]=qiBench(imp,mine).filter(function(pl){return pl.id!==x.id;}).concat([me]);
imp.meSub={side:mine,xId:x.id,role:imp.me.role,pos:imp.me.pos>=0?imp.me.pos:mi};
if(mine===first)return;
}
}
if(imp.human===first)return;
var s=R.sheet(qiRows(fm.teams[first],imp),qiBench(imp,first).map(function(pl){return R.rowOf(pl,{host:imp.host});}),{cap:imp.cap});
if(!s)return;
var T=fm.teams[first],bench=qiBench(imp,first),sub=null,oi= -1,pi= -1;
bench.forEach(function(pl){if(pl.id===s.inId)sub=pl;});
T.players.forEach(function(pl,i){if(pl.id===s.outId)oi=i;if(pl.isPlayer)pi=i;});
var out=T.players[oi];
T.players=qiOrder(T.players,clone(sub),oi,pi);
imp.bench[first]=bench.filter(function(pl){return pl.id!==s.inId;}).concat([out]);
imp.sheet={side:first,inId:s.inId,outId:s.outId};
}

function qiBreak(fm,first){
var imp=fm.impact,R=IRule();
if(!imp)return;
var M=imp.meSub;
if(M&& !imp.used[M.side]){

var T=fm.teams[M.side],me=null,xi= -1;
qiBench(imp,M.side).forEach(function(pl){if(pl.isPlayer)me=pl;});
T.players.forEach(function(pl,i){if(pl.id===M.xId)xi=i;});
if(me&&xi>=0){
var x=T.players[xi],rest=T.players.filter(function(pl,i){return i!==xi;});
rest.splice(clamp(M.pos,0,rest.length),0,me);
T.players=rest;
imp.bench[M.side]=qiBench(imp,M.side).filter(function(pl){return pl!==me;});
var e={side:M.side,inId:me.id,outId:x.id,inName:me.name,outName:x.name,inShort:me.short,outShort:x.short,
inn:1,balls:0,over:'0.0',why:'break',kind:M.role,me:true,brk:'break'};
imp.used[M.side]=e;
imp.log.push(e);
}
}
[first,first==='A'?'B':'A'].forEach(function(side){
if(imp.used[side]||imp.human===side||(M&&M.side===side))return;
var kind=side===first?'bowl':'bat';
var c=R.choose(kind,qiRows(fm.teams[side],imp),qiBench(imp,side).map(function(pl){return R.rowOf(pl,{host:imp.host});}),{cap:imp.cap,rnd:qiRnd(fm,side,1)});
if(c)qiSwap(fm,side,c.inId,c.outId,kind,'break',fm.innings[0]);
});
}

function qiCollapse(ctx,inn,batT){
var fm=ctx.fm,imp=fm.impact,R=IRule(),side=inn.battingSide,C=R.RULE.collapse;
if(!imp||imp.used[side]||imp.human===side||inn.wickets<C.wickets||inn.balls>C.overs*6||inn.balls>=R.RULE.lastOver*6)return;
if(inn.nextBatIdx>=inn.batters.length||(imp.meSub&&imp.meSub.side===side))return;
var rows=qiRows(batT,imp),B=inn.batters;
rows.forEach(function(r){var k= -1;B.forEach(function(b,i){if(b.player.id===r.id)k=i;});r.can=k>=inn.nextBatIdx;});
var c=R.choose('bat',rows,qiBench(imp,side).map(function(pl){return R.rowOf(pl,{host:imp.host});}),{cap:imp.cap,rnd:qiRnd(fm,side,2)});
if(!c)return;
var e=qiSwap(fm,side,c.inId,c.outId,'bat','collapse',inn);
if(!e)return;
var sub=null,k= -1;
fm.teams[side].players.forEach(function(pl){if(pl.id===c.inId)sub=pl;});
B.forEach(function(b,i){if(b.player.id===c.outId)k=i;});
if(!sub||k<0)return;
var me0= -1;
B.forEach(function(b,i){if(b.player.isPlayer)me0=i;});
var meE=me0>=0?B[me0]:null;
B.splice(k,1);
B.splice(inn.nextBatIdx,0,{player:sub,name:sub.name,short:sub.short,runs:0,balls:0,fours:0,sixes:0,out:null,
rotations:0,twos:0,ground:{threads_gap:0,sweetly_placed:0,hard_running:0}});

var me1=meE?B.indexOf(meE): -1;
if(meE&&me1!==me0&&me0>=inn.nextBatIdx){B.splice(me1,1);B.splice(me0,0,meE);}
}

function qiDesigTeam(fm,side,batting){
var D=fm.desig&&fm.desig[side],T=fm.teams[side];
if(!D)return T;
var t={};
for(var k in T)t[k]=T[k];
var pi= -1,oi= -1;
T.players.forEach(function(pl,i){if(pl.id===D.outId)oi=i;if(pl.isPlayer)pi=i;});
if(oi<0)return T;
if(batting){var b=clone(D.batRow);b.bowl=null;b.quota=0;b.desig='bat';t.players=qiOrder(T.players,b,oi,pi);}
else{var f=clone(D.fieldRow);f.bowl=null;f.quota=0;f.desig='field';f.role='batter';t.players=T.players.slice();t.players[oi]=f;}
return t;
}
function qsInnings(ctx,batSide,target){
var fm=ctx.fm,F=ctx.F,rng=ctx.rng;
var batT=fm.teams[batSide],bowlT=fm.teams[batSide==='A'?'B':'A'];
if(fm.desig){batT=qiDesigTeam(fm,batSide,true);bowlT=qiDesigTeam(fm,batSide==='A'?'B':'A',false);}
var impA=fm.impact?1+IRule().RULE.agg:1;
var inn={battingSide:batSide,runs:0,wickets:0,balls:0,extras:0,target:target,thisOver:[],fallOfWickets:[],
strikerIdx:0,nonStrikerIdx:1,nextBatIdx:2,status:'in_progress',
batters:batT.players.map(function(pl){
return{player:pl,name:pl.name,short:pl.short,runs:0,balls:0,fours:0,sixes:0,out:null,
rotations:0,twos:0,ground:{threads_gap:0,sweetly_placed:0,hard_running:0}};
}),
bowlers:[]};

var maxO=F.maxOversPerBowler,left=F.overs,alloc=[];
var cands=bowlT.players.filter(function(pl){return pl.isPlayer?pl.quota>0:pl.quota>0|| !!pl.bowl;});
cands.sort(function(a,b){return(b.isPlayer?999:skillBowl(b))-(a.isPlayer?999:skillBowl(a));});
cands.forEach(function(pl){
var dq=ctx.self==='auto'?0:(ctx.self==='more'?1: -1)*(fm.format==='ODI'?2:1);
var q=Math.min(left,pl.isPlayer?clamp(pl.quota+dq,0,maxO):maxO);
if(q>0){alloc.push({pl:pl,left:q});left-=q;}
});
var extrasPool=bowlT.players.filter(function(pl){return!pl.bowl&& !pl.isPlayer&& !pl.keeper&& !pl.desig;});
for(var e=0;left>0&&e<extrasPool.length;e++){var q2=Math.min(left,maxO);alloc.push({pl:extrasPool[e],left:q2});left-=q2;}
alloc.forEach(function(a){
a.row={player:a.pl,name:a.pl.name,short:a.pl.short,type:PD().STYLES[a.pl.style]?PD().STYLES[a.pl.style].type:(a.pl.bowl||'medium'),
balls:0,runs:0,wickets:0,maidens:0,wides:0,noballs:0,oversBowled:0};
a.skill=skillBowl(a.pl);
a.edge=a.pl.isPlayer?ctx.boost+(ctx.form-50)*0.06+(ctx.simBowl||0):0;
a.acc=a.pl.ratings.accuracy+(a.pl.isPlayer?ctx.boost:0);
inn.bowlers.push(a.row);
});
var keeper=bowlT.players.filter(function(pl){return pl.keeper;})[0]||bowlT.players[4];
var prev=null,B=inn.batters,total=F.overs*6;

var meA=null,dthA=null;
alloc.forEach(function(a){if(a.pl.isPlayer)meA=a;});


if(meA&&ctx.death){dthA=meA;meA=null;}
if(meA&&ctx.live&&ctx.self==='auto')meA.row.live={planned:meA.left,events:[],turned:false};else meA=null;
var whA=null,whLast= -9,whSpell=0;
if(ctx.when&& !dthA)alloc.forEach(function(a){if(a.pl.isPlayer)whA=a;});
for(var o=0;o<F.overs;o++){
if(inn.wickets>=10||(target&&inn.runs>=target))break;
var pick=null;
var mine=whA?TC.FullMatch.myOver(ctx.when,{over:o,overs:F.overs,format:fm.format,left:whA.left,more: !!meA&& !meA.row.live.more&&whA.row.oversBowled+whA.left<F.maxOversPerBowler,
last:whLast,spell:whSpell,runs:inn.runs,wkts:inn.wickets,target:target}):0;
var held= !!dthA&&F.overs-o>2*dthA.left-1;
if(dthA&& !held&&dthA!==prev&&dthA.left>0)pick=dthA;
if(meA&&meA!==prev&&meA.left>0&&meA.keep>=o&&mine>=0)pick=meA;
if(mine>0&&whA!==prev)pick=whA;
if(!pick)alloc.forEach(function(a){if(a!==prev&&a.left>0&& !(a===dthA&&held)&& !(a===whA&&mine<0)&& !(a===meA&&meA.rest>=o)&&(!pick||a.left>pick.left||(a.left===pick.left&&a.skill>pick.skill)))pick=a;});
if(!pick)alloc.forEach(function(a){if(a!==prev&&a.left>0&&(!pick||a.left>pick.left||(a.left===pick.left&&a.skill>pick.skill)))pick=a;});
if(!pick)pick=prev;
prev=pick;
pick.left--;
if(pick===whA){whSpell=whLast===o-2?whSpell+1:1;whLast=o;}
var bw=pick.row,conceded=0,legal=0,spell=bw.oversBowled,w0=bw.wickets;
while(legal<6){
var pWide=clamp(0.03+(55-pick.acc)*0.0007,0.008,0.06);
if(rng()<pWide){inn.runs++;inn.extras++;bw.runs++;bw.wides++;conceded++;qlogWide(ctx,inn,B[inn.strikerIdx],pick.pl);if(target&&inn.runs>=target)break;continue;}
var st=B[inn.strikerIdx];
var you= !!st.player.isPlayer;
var bs=skillBat(st.player,bw.type);
var wsk=pick.skill-Math.max(0,spell-1)*(100-pick.pl.ratings.stamina)*0.02;
var diff=knee(bs-wsk)+(you?ctx.boost+(ctx.form-50)*0.06+(ctx.simBat||0):0)-pick.edge;

var avg=F.avg*Math.exp(diff/QS.avgK),sr=F.sr*Math.exp(diff/QS.srK);
var frac=inn.balls/total,a=1;
if(target){
var need=target-inn.runs,bl=total-inn.balls,rr=need*6/Math.max(1,bl),par=F.sr*6/100;
a=clamp(Math.pow(rr/par,0.7),0.7,1.8);
if(frac>0.8)a=Math.max(a,1.1);
}else a=frac<0.3?1.05:frac>0.8?1.3:0.95;
if(inn.wickets>=7&&a>1)a=1+(a-1)*0.6;
sr*=a;avg/=Math.pow(a,1.6);
if(impA!==1&& !you&& !pick.pl.isPlayer&& !(B[inn.nonStrikerIdx]&&B[inn.nonStrikerIdx].player.isPlayer))sr*=target?1+(impA-1)*IRule().RULE.chase:impA;
var q=clamp((sr/100)/avg,0.006,0.3),m=(sr/100)/(1-q);
legal++;inn.balls++;bw.balls++;st.balls++;
if(rng()<q){
inn.wickets++;
var how=rng.weighted(bw.type==='spin'?[['caught',50],['bowled',16],['lbw',15],['stumped',10],['run_out',9]]
:[['caught',58],['bowled',19],['lbw',14],['run_out',9]]);
var fielder=null,fid=null;
if(how==='caught'){
var rk=rng();
var f=rk<(bw.type==='spin'?0.1:0.24)?keeper:rk<0.3?pick.pl:null;
if(!f){
var pool=bowlT.players.filter(function(pl){return pl!==pick.pl&&pl!==keeper;});
var wts=pool.map(function(pl){return[pl,pl.isPlayer?Math.max(0.5,pl.ratings.catching/50):1];});
f=rng.weighted(wts);
}
fielder=f.short;fid=f.id;
}else if(how==='stumped'){fielder=keeper.short;fid=keeper.id;}
else if(how==='run_out'){var rf=rng.pick(bowlT.players);fielder=rf.short;fid=rf.id;}

if(keeper.isPlayer&&(how==='stumped'||(how==='caught'&&fid===keeper.id))&&qsKeeperMiss(inn,keeper,how==='stumped'?'stump':'catch',rng)){
inn.wickets--;
qlog(ctx,inn,st,pick.pl,0,null);
}else{
if(how!=='run_out')bw.wickets++;
st.out={how:how,bowler:bw.short,fielder:fielder,fielderId:fid};
if(how==='caught'&&fid===keeper.id)st.out.wk=true;
qlog(ctx,inn,st,pick.pl,0,how);
inn.fallOfWickets.push({wicket:inn.wickets,runs:inn.runs,batter:st.short,balls:inn.balls});
if(inn.wickets>=10||inn.nextBatIdx>=B.length){inn.wickets=Math.min(inn.wickets,10);break;}
if(fm.impact)qiCollapse(ctx,inn,batT);
inn.strikerIdx=inn.nextBatIdx++;
}
}else{
var power=st.player.ratings.power+(you?ctx.boost:0);
var Bn=0.57*m,sh=clamp(0.3+(power-50)/150,0.15,0.6);
var p6=Bn*sh/6,p4=Bn*(1-sh)/4,p2=0.07,p3=0.006,p1=Math.max(0.05,m-Bn-2*p2-3*p3);
var x=rng(),runs=0;
if(x<p6)runs=6;else if(x<p6+p4)runs=4;else if(x<p6+p4+p3)runs=3;
else if(x<p6+p4+p3+p2)runs=2;else if(x<p6+p4+p3+p2+p1)runs=1;
inn.runs+=runs;st.runs+=runs;bw.runs+=runs;conceded+=runs;
qlog(ctx,inn,st,pick.pl,runs,null);
if(runs===4)st.fours++;
if(runs===6)st.sixes++;


if(runs%2===1)st.rotations++;
if(runs===3)st.ground.hard_running++;
if(runs===2&&(++st.twos)%2===1)st.ground.sweetly_placed++;
if(runs===4&&st.fours%2===1)st.ground.threads_gap++;
if(runs%2===1){var t=inn.strikerIdx;inn.strikerIdx=inn.nonStrikerIdx;inn.nonStrikerIdx=t;}
}
if(target&&inn.runs>=target)break;
}
if(legal===6){bw.oversBowled++;if(conceded===0)bw.maidens++;if(meA)qsLive(ctx,alloc,meA,pick,conceded,bw.wickets-w0,o);}
var t2=inn.strikerIdx;inn.strikerIdx=inn.nonStrikerIdx;inn.nonStrikerIdx=t2;
}
inn.status='done';
return inn;
}


var QT={dayOvers:90,rain:[0.2,12,90],boundary:0.55,block:0.62,quick:1.55,wear:[1.04,1,0.9,0.78]};
function qtPick(alloc,prev,overIdx,ballOvers){
var best=null,bs= -Infinity;
alloc.forEach(function(a){
if(a===prev&&alloc.length>1)return;
var spin=a.row.type==='spin';
var s=a.skill/25-a.tired*(spin?0.12:0.3)+(a.pl.isPlayer?0.6:0)-(a.part?1.5:0);
if(!spin&&ballOvers<15)s+=0.6;else if(spin&&ballOvers>=10)s+=0.4;
if(s>bs){bs=s;best=a;}
});
return best||prev;
}


function qsTestInnings(ctx,batSide,target,lim){
var fm=ctx.fm,F=ctx.F,rng=ctx.rng;
var batT=fm.teams[batSide],bowlT=fm.teams[batSide==='A'?'B':'A'];
var inn={battingSide:batSide,runs:0,wickets:0,balls:0,extras:0,target:target,fallOfWickets:[],inningsNo:lim.idx,
strikerIdx:0,nonStrikerIdx:1,nextBatIdx:2,status:'in_progress',declared:false,followOn: !!lim.followOn,
batters:batT.players.map(function(pl){
return{player:pl,name:pl.name,short:pl.short,runs:0,balls:0,fours:0,sixes:0,out:null,
rotations:0,twos:0,ground:{threads_gap:0,sweetly_placed:0,hard_running:0}};
}),
bowlers:[]};
var pool=bowlT.players.filter(function(pl){return pl.isPlayer?pl.role!=='batter'||pl.quota>0: !!pl.bowl;});
pool.sort(function(a,b){return skillBowl(b)-skillBowl(a);});
var alloc=pool.slice(0,6).map(function(pl,i){
var row={player:pl,name:pl.name,short:pl.short,type:PD().STYLES[pl.style]?PD().STYLES[pl.style].type:(pl.bowl||'medium'),
balls:0,runs:0,wickets:0,maidens:0,wides:0,noballs:0,oversBowled:0};
inn.bowlers.push(row);
return{pl:pl,row:row,skill:skillBowl(pl),tired:0,part:i>=5&& !pl.isPlayer,
edge:pl.isPlayer?ctx.boost+(ctx.form-50)*0.06+(ctx.simBowl||0):0,acc:pl.ratings.accuracy+(pl.isPlayer?ctx.boost:0)};
});
var keeper=bowlT.players.filter(function(pl){return pl.keeper;})[0]||bowlT.players[4];
var B=inn.batters,prev=null,o=0,ballAt=0,lead0=lim.lead;
for(;o<lim.overs;o++){
if(inn.wickets>=10||(target&&inn.runs>=target))break;
if(o>0&&qtDeclare(inn,lim,lead0+inn.runs,lim.overs-o)){inn.declared=true;break;}
if(o-ballAt>=80)ballAt=o;
var pick=qtPick(alloc,prev,o,o-ballAt);
alloc.forEach(function(a){a.tired=Math.max(0,a.tired-(a===pick? -1:0.35));});
prev=pick;
var bw=pick.row,conceded=0,legal=0;
var lead=lead0+inn.runs,left=lim.overs-o,a=1;
if(lim.idx===2&& !lim.followOn&&lead>0)a=1+(QT.quick-1)*clamp(lead/qtWant(left),0,1)*clamp((420-left)/220,0.25,1);


if(lim.idx===2&&lim.followOn&&lead<0)a=0.8;
if(lim.idx===3&&target){
var rr=(target-inn.runs)/Math.max(1,left);
a=rr<=2.8?1:rr<=4.2&&10-inn.wickets>=6?1+0.15*(rr-2.8):QT.block;
if(left<=8&&rr<=9)a=1.8;
}
while(legal<6){
if(rng()<clamp(0.012+(55-pick.acc)*0.0003,0.004,0.03)){inn.runs++;inn.extras++;bw.runs++;bw.wides++;conceded++;qlogWide(ctx,inn,B[inn.strikerIdx],pick.pl);continue;}
var st=B[inn.strikerIdx],you= !!st.player.isPlayer;
var diff=knee(skillBat(st.player,bw.type)-pick.skill)+(you?ctx.boost+(ctx.form-50)*0.06+(ctx.simBat||0):0)-pick.edge;
var avg=F.avg*Math.exp(diff/QS.avgK),sr=F.sr*Math.exp(diff/QS.srK);
if(st.balls<15)avg*=0.8;
avg*=QT.wear[lim.idx];
if(inn.wickets>=7&&a<=1.05){sr*=1.15;avg*=0.9;}
sr*=a;avg/=Math.pow(a,1.6);
var q=clamp((sr/100)/avg,0.003,0.2),m=(sr/100)/(1-q);
legal++;inn.balls++;bw.balls++;st.balls++;
if(rng()<q){
inn.wickets++;
var how=rng.weighted(bw.type==='spin'?[['caught',50],['bowled',16],['lbw',20],['stumped',6],['run_out',4]]
:[['caught',60],['bowled',18],['lbw',18],['run_out',4]]);
var fielder=null,fid=null;
if(how==='caught'){
var rk=rng();
var f=rk<(bw.type==='spin'?0.12:0.3)?keeper:rk<0.35?pick.pl:null;
if(!f){var pool2=bowlT.players.filter(function(pl){return pl!==pick.pl&&pl!==keeper;});f=rng.pick(pool2);}
fielder=f.short;fid=f.id;
}else if(how==='stumped'){fielder=keeper.short;fid=keeper.id;}
else if(how==='run_out'){var rf=rng.pick(bowlT.players);fielder=rf.short;fid=rf.id;}

if(keeper.isPlayer&&(how==='stumped'||(how==='caught'&&fid===keeper.id))&&qsKeeperMiss(inn,keeper,how==='stumped'?'stump':'catch',rng)){
inn.wickets--;
qlog(ctx,inn,st,pick.pl,0,null);
continue;
}
if(how!=='run_out')bw.wickets++;
st.out={how:how,bowler:bw.short,fielder:fielder,fielderId:fid};
if(how==='caught'&&fid===keeper.id)st.out.wk=true;
qlog(ctx,inn,st,pick.pl,0,how);
inn.fallOfWickets.push({wicket:inn.wickets,runs:inn.runs,batter:st.short,balls:inn.balls});
if(inn.wickets>=10||inn.nextBatIdx>=B.length){inn.wickets=Math.min(inn.wickets,10);break;}
inn.strikerIdx=inn.nextBatIdx++;
}else{
var power=st.player.ratings.power+(you?ctx.boost:0);
var Bn=QT.boundary*m,sh=clamp(0.04+(power-50)/450,0.02,0.14);
var p6=Bn*sh/6,p4=Bn*(1-sh)/4,p2=0.05,p3=0.008,p1=Math.max(0.03,m-Bn-2*p2-3*p3);
var x=rng(),runs=0;
if(x<p6)runs=6;else if(x<p6+p4)runs=4;else if(x<p6+p4+p3)runs=3;
else if(x<p6+p4+p3+p2)runs=2;else if(x<p6+p4+p3+p2+p1)runs=1;
inn.runs+=runs;st.runs+=runs;bw.runs+=runs;conceded+=runs;
qlog(ctx,inn,st,pick.pl,runs,null);
if(runs===4)st.fours++;
if(runs===6)st.sixes++;
if(runs%2===1)st.rotations++;
if(runs===3)st.ground.hard_running++;
if(runs===2&&(++st.twos)%2===1)st.ground.sweetly_placed++;
if(runs===4&&st.fours%2===1)st.ground.threads_gap++;
if(runs%2===1){var t=inn.strikerIdx;inn.strikerIdx=inn.nonStrikerIdx;inn.nonStrikerIdx=t;}
}
if(target&&inn.runs>=target)break;
}
if(legal===6){bw.oversBowled++;if(conceded===0)bw.maidens++;}
var t2=inn.strikerIdx;inn.strikerIdx=inn.nonStrikerIdx;inn.nonStrikerIdx=t2;
}
inn.oversUsed=Math.ceil(inn.balls/6);
inn.timeUp=inn.wickets<10&& !inn.declared&& !(target&&inn.runs>=target)&&inn.oversUsed>=lim.overs;
inn.status='done';
return inn;
}
function qtWant(left){return clamp((left-2)*3.4-40,170,480);}
function qtDeclare(inn,lim,lead,left){
var full=lim.days*QT.dayOvers;
if(lim.idx===0)return inn.runs>=700||(inn.runs>=560&&inn.wickets>=6)||(inn.runs>=460&&left<full*0.56);
if(lim.idx===1)return lead>=260&&inn.runs>=480&&left<full*0.5;
if(lim.idx===2){
if(lim.followOn&&lead<160)return false;
if(lead>=520)return true;
return left-2>=18&&lead>=qtWant(left);
}
return false;
}
function qsTest(ctx,cfg){
var fm=ctx.fm,rng=ctx.rng,days=cfg.days===3||cfg.days===4?cfg.days:5;
var lost=0;
for(var d=0;d<days;d++)if(rng()<QT.rain[0])lost+=Math.round(QT.rain[1]+(QT.rain[2]-QT.rain[1])*Math.pow(rng(),1.4));
var left=days*QT.dayOvers-lost;
var toss=rng()<0.5?'A':'B',first=rng()<0.78?toss:(toss==='A'?'B':'A'),second=first==='A'?'B':'A';
fm.toss={winner:toss,battingFirst:first};
fm.battingFirst=first;
fm.days=days;
var runsOf=function(side){var s=0;fm.innings.forEach(function(x){if(x.battingSide===side)s+=x.runs;});return s;};
var order=[first,second],res=null,followOn=false;
for(var idx=0;idx<4&& !res;idx++){
var side=order[idx];
if(idx===2){
var lead1=fm.innings[0].runs-fm.innings[1].runs;

followOn= !fm.innings[1].declared&&lead1>=(days<=4?150:200)&&rng()<(lead1>=330?0.7:0.3+(left<0.45*days*QT.dayOvers?0.35:0));
side=followOn?second:first;
}
if(idx===3)side=fm.innings[2].battingSide===first?second:first;
if(idx>0)left-=2;
if(left<=0){res='draw';break;}
var lead=runsOf(side)-runsOf(side==='A'?'B':'A');
var target=idx===3? -lead+1:null;
var inn=qsTestInnings(ctx,side,target,{overs:left,idx:idx,lead:lead,days:days,followOn:idx===2&&followOn});
fm.innings.push(inn);
fm.current=idx;
left-=inn.oversUsed;
if(inn.timeUp||left<=0){if(!(idx===3&&inn.runs>=target))res='draw';}
if(idx===2&& !res){
var l3=runsOf(side)-runsOf(side==='A'?'B':'A');
if(l3<0)res={winner:side==='A'?'B':'A',innings:true,runs: -l3};
}
if(idx===3&& !res){
if(inn.runs>=target)res={winner:side,wickets:10-inn.wickets};
else if(inn.runs===target-1)res='tie';
else res={winner:side==='A'?'B':'A',runs:target-1-inn.runs};
}
}
fm.test={days:days,followOn:followOn};
if(res==='draw'|| !res)fm.result={winner:null,drawn:true,margin:null,text:'Match drawn'};
else if(res==='tie')fm.result={winner:null,tie:true,margin:'tie',text:'Match tied'};
else{
var name=fm.teams[res.winner].name,n;
if(res.innings){n=res.runs;fm.result={winner:res.winner,margin:{innings:true,runs:n},text:name+' won by an innings and '+n+' run'+(n===1?'':'s')};}
else if(res.wickets!==undefined){n=res.wickets;fm.result={winner:res.winner,margin:{wickets:n},text:name+' won by '+n+' wicket'+(n===1?'':'s')};}
else{n=res.runs;fm.result={winner:res.winner,margin:{runs:n},text:name+' won by '+n+' run'+(n===1?'':'s')};}
}
fm.potm=computePotm(fm);
return fm;
}
function quickSim(p,opts){
opts=opts||{};
var ev=opts.event||nextEvent(p);
if(!ev)return null;
var cfg=ev.matchConfig,F=PD().FORMATS[cfg.format];
var rng=typeof opts.rng==='function'?opts.rng:U.makeRng(((opts.seed!==undefined?opts.seed:cfg.seed)>>>0)||1);
var fm={format:cfg.format,overs:F.overs,maxOversPerBowler:F.maxOversPerBowler,innings:[],current:0,result:null,
potm:null,playerId:cfg.playerId,teams:{A:cfg.teamA,B:cfg.teamB},log:[],eventKey:cfg.eventKey,quick:true};
var ctx={fm:fm,F:F,rng:rng,boost:num(opts.boost,0),form:p.form};

var cb=cfg.captain&&cfg.captain.plan&&cfg.captain.plan.bowl?cfg.captain.plan.bowl:null;
ctx.self=cb&&(cb.self==='more'||cb.self==='less')?cb.self:'auto';
ctx.live= !!cfg.liveSpell;
ctx.when=cb&& /^(new|middle|death)$/.test(cb.when||'')?cb.when:null;
ctx.death= !!cfg.playerDeath;

var pmQ=cfg.playerMods&&cfg.playerMods.sim?cfg.playerMods.sim:null;
ctx.simBat=pmQ?num(pmQ.bat,0):0;ctx.simBowl=pmQ?num(pmQ.bowl,0):0;
if(cfg.format==='TEST')return qsTest(ctx,cfg);
var toss=rng()<0.5?'A':'B',first=rng()<0.55?toss:(toss==='A'?'B':'A'),second=first==='A'?'B':'A';
fm.toss={winner:toss,battingFirst:first};
fm.battingFirst=first;


if(cfg.impact&&IRule()&&IRule().applies({competition:cfg.competition,format:cfg.format})){
fm.teams={A:clone(cfg.teamA),B:clone(cfg.teamB)};
fm.seed=cfg.seed;
fm.impact={comp:'tpl',cap:num(cfg.impact.cap,4),host:cfg.impact.host||'IND',bench:clone(cfg.impact.bench||{}),protect:(cfg.impact.protect||[]).slice(),
used:{A:null,B:null},log:[],sheet:null,me:cfg.impact.me?clone(cfg.impact.me):null,meSub:null};
qiToss(fm,first);
}else if(cfg.desig&&IRule()&&IRule().designated({competition:cfg.competition,format:cfg.format})){
fm.desig=clone(cfg.desig);
}
var i1=qsInnings(ctx,first,null);
fm.innings.push(i1);
fm.current=1;
if(fm.impact)qiBreak(fm,first);
var i2=qsInnings(ctx,second,i1.runs+1);
fm.innings.push(i2);
var tA=fm.teams[first].name,tB=fm.teams[second].name;
if(i2.runs>i1.runs)fm.result={winner:second,margin:(10-i2.wickets)+' wickets',text:tB+' won by '+(10-i2.wickets)+' wicket'+(10-i2.wickets===1?'':'s')};
else if(i2.runs<i1.runs)fm.result={winner:first,margin:(i1.runs-i2.runs)+' runs',text:tA+' won by '+(i1.runs-i2.runs)+' run'+(i1.runs-i2.runs===1?'':'s')};
else fm.result={winner:null,tie:true,margin:'tie',text:'Match tied'};
fm.potm=computePotm(fm);
return fm;
}


function simSeason(p,opts){
opts=opts||{};
var out=[],guard=0,ev;
while((ev=nextEvent(p))&&guard++ <80){
var fm=quickSim(p,{event:ev,boost:opts.boost||0});
out.push(completeMatch(p,fm,{simulated:true}));
}
return out;
}






var SIM_TARGETS=['next','intl','ko','event','window','season'];

function simTargets(p){
var fx=p&&p.cur&& !p.cur.ended&&p.cur.queue[0];
if(!fx)return[];
var w=p.cur.windows[p.cur.wi],left=p.cur.windows.slice(p.cur.wi),intl=p.intl.status==='squad';
var evLeft=left.some(function(x){var c=p.cur.comps[x.comp];return c&&c.type==='event'&&x.status!=='done'&&(x.involved||(x.status==='pending'&&intl&&(!c.t||c.t.teams.indexOf('nat:'+p.nation)>=0)));});
var koLeft=left.some(function(x){var c=p.cur.comps[x.comp];return c&&(c.ko||c.type==='event'||c.type==='cup');});
var intlLeft=intl&&left.some(function(x){var c=p.cur.comps[x.comp];return c&&(c.type==='series'||c.type==='event')&&x.status!=='done';});
return[
{id:'next',label:'THIS MATCH',sub:'v '+teamInfo(fx.opp,p).name,ok:true},
{id:'intl',label:'MY NEXT INTERNATIONAL',sub:intl?'Sim the domestic matches in between':'Not in the national squad',ok:intlLeft&&fx.level!=='international'},
{id:'ko',label:'MY NEXT KNOCKOUT',sub:'Stop before a semi-final or final',ok:koLeft&& !fx.ko},
{id:'event',label:'MY NEXT TOURNAMENT MATCH',sub:'World Cups and friends',ok:evLeft&& !fx.ev},
winTarget(p,w),
{id:'season',label:'END OF THE SEASON',sub:'Then the awards and the offers',ok:true}
];
}



function winTarget(p,w){
var sub=windowName(p,w),wi=p.cur.wi,all=p.cur.windows,later=false,top=0;
all.forEach(function(x,i){
if(!x||x.comp!==w.comp)return;
if(i>wi&&x.status!=='done')later=true;
(x.rounds||[]).forEach(function(r){if(r+1>top)top=r+1;});
});
if(!later)return{id:'window',label:'END OF THIS COMPETITION',sub:sub,ok:true};
var m= /Rounds (\d+)\u2013(\d+)$/.exec(sub);
if(m&&top> +m[2])sub+=' of '+top;
return{id:'window',label:'END OF THESE ROUNDS',sub:sub,ok:true,part:true};
}

function bigKnockout(fx){return!!(fx&&fx.ev&&fx.ko);}

function simReached(p,target,startKey,startWindow){
var fx=p&&p.cur&& !p.cur.ended&&p.cur.queue[0];
if(!fx||p.retired)return true;
if(fx.key===startKey)return false;
if(target==='next')return true;


if(bigKnockout(fx))return true;
if(target==='intl')return fx.level==='international';
if(target==='ko')return!!fx.ko;
if(target==='event')return!!fx.ev;
if(target==='window')return fx.window!==startWindow;
return false;
}

function simTo(p,target,opts){
opts=opts||{};
var fx0=p.cur&&p.cur.queue[0],out={played:0,reports:[],stopped:null};
if(!fx0||SIM_TARGETS.indexOf(target)<0)return out;
var startKey=fx0.key,startWin=fx0.window;
for(var guard=0;guard<120;guard++){
if(simReached(p,target,startKey,startWin))break;
var ev=nextEvent(p);
if(!ev)break;
out.reports.push(completeMatch(p,quickSim(p,{event:ev,boost:opts.boost||0}),{simulated:true}));
out.played++;
}
out.stopped=p.cur&&p.cur.queue[0]&& !p.cur.ended?p.cur.queue[0].key:null;
return out;
}








function spendFocus(p){
var R=roleOf(p),w=R.weights||{},prim=R.primary||[],wref=0,keys=[],offs={},isKey={},groups={},i,k;
for(i=0;i<prim.length;i++){isKey[prim[i]]=true;wref=Math.max(wref,num(w[prim[i]],0));}
var use={batting:R.bats!=='tail',bowling: !!R.bowls,fielding:true};
PD().RATINGS.forEach(function(m){groups[m.key]=m.group;});
groups.keeping='fielding';
var RK=ratingKeysOf(p);
for(i=0;i<RK.length;i++){
k=RK[i];
if(!use[groups[k]]|| !(num(w[k],0)>0))continue;
keys.push(k);
offs[k]=TUNE.spend.weight*(Math.max(wref,w[k])/w[k]-1)+(isKey[k]?0:TUNE.spend.key);
}
return{keys:keys,offs:offs,isKey:isKey,w:w,groups:groups,use:use};
}

function spendOrder(p,F){
var r={},left=Math.max(0,Math.floor(num(p.points,0))),order=[],k,i;
for(k in p.ratings)r[k]=p.ratings[k];
for(var guard=0;guard<5000&&left>0;guard++){
var best=null,bn=Infinity;
for(i=0;i<F.keys.length;i++){
k=F.keys[i];
var v=num(r[k],0),c=costFor(v);
if(v>=capOf(p,k)||c>left)continue;
var need=v+F.offs[k]+TUNE.spend.cost*(c-1);
if(need<bn-1e-9||(Math.abs(need-bn)<1e-9&&F.w[k]>F.w[best])){bn=need;best=k;}
}
if(!best)break;
left-=costFor(r[best]);
r[best]=num(r[best],0)+1;
order.push(best);
}
var cheapest=null;
for(i=0;i<F.keys.length;i++){var vv=num(r[F.keys[i]],0);if(vv<capOf(p,F.keys[i]))cheapest=cheapest===null?costFor(vv):Math.min(cheapest,costFor(vv));}
return{order:order,r:r,left:left,need:cheapest};
}




function spendPlan(p){
var out={status:'none',role:p&&p.role,points:0,spent:0,left:0,need:null,steps:[],groups:[],ovr:{from:ovr(p),to:ovr(p)},sig:spendSig(p)};
if(!p|| !p.ratings)return out;
var F=spendFocus(p),pts=Math.max(0,Math.floor(num(p.points,0)));
out.points=out.left=pts;
['batting','bowling','fielding'].forEach(function(g){if(F.use[g])out.groups.push(g);});
if(p.retired){out.status='retired';return out;}
var o=spendOrder(p,F),by={};
out.need=o.need;
o.order.forEach(function(k,i){
if(!by[k]){by[k]={key:k,group:F.groups[k],from:p.ratings[k],to:p.ratings[k],n:0,cost:0,isKey: !!F.isKey[k],first:i};out.steps.push(by[k]);}
by[k].cost+=costFor(by[k].to);
by[k].to++;by[k].n++;
});
out.steps.sort(function(a,b){return b.n-a.n||F.w[b.key]-F.w[a.key]||a.first-b.first;});
out.steps.forEach(function(s){delete s.first;});
out.spent=pts-o.left;
out.left=o.left;
out.ovr.to=ovrOf(o.r,roleId(p));
out.status=out.steps.length?'ok': !pts?'none':o.need===null?'maxed':'short';
return out;
}



var BANK_LINE={
other:'Every skill your role uses is at its ceiling. Your other skills can still take points, but they barely move your OVR.',
experience:'Every skill your role uses is at its ceiling. Experience lifts a ceiling each season, and the points wait for that.',
style:'Every skill your role uses is at its ceiling. A re-tool of your playing style can lift some ceilings.',
none:'Every skill is at its ceiling, so the points have nothing to buy. Age only lowers ceilings.'
};




function pointsBank(p,plan){
var pts=p?Math.max(0,Math.floor(num(p.points,0))):0,out={points:pts,idle:false,why:null,line:null};
if(!pts|| !p|| !p.ratings)return out;
plan=plan||spendPlan(p);
if(p.retired||plan.status==='retired'){out.idle=true;return out;}
if(plan.status!=='maxed')return out;
out.idle=true;
var keys=ratingKeysOf(p),why='none',SK=TC.ProSkills,retool=false;
try{retool= !!(SK&&typeof SK.canRetool==='function'&&SK.canRetool(p));}catch(e){retool=false;}
keys.forEach(function(k){
var v=num(p.ratings[k],0),w=capWhy(p,k);
if(v<capOf(p,k))why='other';
else if(why!=='other'&&w==='experience')why='experience';
else if(why==='none'&&w==='style'&&retool)why='style';
});
out.why=why;
out.line=BANK_LINE[why];
return out;
}
function spendSig(p){
if(!p|| !p.ratings)return'';
return Math.floor(num(p.points,0))+':'+ratingKeysOf(p).map(function(k){return p.ratings[k];}).join(',');
}

function spendSnapshot(p){
var r={};
for(var k in p.ratings)r[k]=p.ratings[k];
return{points:p.points,pointsSpent:p.pointsSpent,ratings:r};
}


function spendAll(p){
var plan=spendPlan(p);
if(!plan.steps.length)return{error:plan.status,need:plan.need};
var before=spendSnapshot(p),o=spendOrder(p,spendFocus(p));
for(var i=0;i<o.order.length;i++){
var r=spendPoint(p,o.order[i]);
if(!r|| !r.ok)break;
}
return{ok:true,steps:plan.steps,spent:before.points-p.points,left:p.points,need:plan.need,
ovr:{from:plan.ovr.from,to:ovr(p)},undo:{before:before,after:spendSnapshot(p)}};
}


function undoSpend(p,undo){
var b=undo&&undo.before,a=undo&&undo.after;
if(!p|| !p.ratings|| !b|| !a|| !isObj(b.ratings)|| !isObj(a.ratings))return{error:'bad'};
if(p.points!==a.points)return{error:'stale'};
for(var k in a.ratings)if(p.ratings[k]!==a.ratings[k])return{error:'stale'};
for(var j in b.ratings)if(typeof b.ratings[j]==='number'&&isFinite(b.ratings[j]))p.ratings[j]=b.ratings[j];
p.points=Math.max(0,int(b.points,0,1e6,p.points));
if(typeof b.pointsSpent==='number')p.pointsSpent=Math.max(0,int(b.pointsSpent,0,1e6,p.pointsSpent));
return{ok:true,points:p.points,ovr:ovr(p)};
}

function autoSpend(p){
var r=spendAll(p);
return r.ok?r.steps.map(function(s){return{key:s.key,from:s.from,to:s.to};}):[];
}


function fastForward(p,seasons,opts){
opts=opts||{};
var n=Math.max(0,Math.min(30,seasons|0)),done=0;
for(var i=0;i<n&& !p.retired;i++){
if(opts.spend!==false)autoSpend(p);
simSeason(p,opts);
if(opts.spend!==false)autoSpend(p);
var r=endSeason(p);
if(r&&r.error)break;
advanceSeason(p);
done++;
}
return{seasons:done,season:p.season,age:p.age,ovr:ovr(p)};
}


function newPlayer(opts,createdAt){
opts=opts||{};
var t=typeof createdAt==='number'&&isFinite(createdAt)?createdAt:Date.now();
var role=PD().ROLES[opts.role]?opts.role:'batter',R=PD().ROLES[role];
var style=R.styles.indexOf(opts.style)>=0?opts.style:R.styles[0];
var nat=PD().nation(opts.nation)?opts.nation:(TC.Region&&TC.Region.nationOr?TC.Region.nationOr('NAM'):'NAM');
var rng0=U.makeRng(t>>>0);
var name=cleanName(opts.name)||randomName(rng0,PD().nation(nat).names,opts.g==='f'?'f':'');
var id='pro-'+hash(name+':'+t).toString(36);
var rng=rngFor(id+':start'),start=PD().START[role],ratings={};


var school= !!opts.school&& !!(PD().schools&&PD().SCHOOLS&&PD().SCHOOLS[nat]),dS=school?TUNE.school.start:0;
PD().RATING_KEYS.forEach(function(k){ratings[k]=int(start[k]+rng.int(-2,2)-dS,10,99,40);});
if(style==='fast'){ratings.pace+=2;ratings.accuracy-=2;}

var keeper=role==='keeper';
if(keeper){ratings.keeping=int(start.keeping+rng.int(-2,2)-dS,10,99,50);role='batter';}


var lc=PD().LOCAL_CLUBS&&PD().LOCAL_CLUBS[nat]?nat:null;
if(!NO_WORLD&&typeof PD().useClubs==='function')PD().useClubs(lc);
if(!NO_WORLD&&typeof PD().useLeague==='function')PD().useLeague(nat);
var provs=PD().nation(nat).provinces;

var club0=PD().CLUBS[hash(id+':club')%PD().CLUBS.length],cities=PD().nation(nat).cities;

var lg=isObj(opts.legacy)?opts.legacy:null;
if(lg&&typeof lg.startClub==='string'&&PD().club(lg.startClub.split(':')[1]))club0=PD().club(lg.startClub.split(':')[1]);
var p={
version:VERSION,kind:'pro',id:id,name:name,short:shortName(name),nation:nat,role:role,style:style,
bat:handOf(opts.bat),arm:handOf(opts.arm),
appearance:cleanAppearance(opts.appearance),createdAt:t,savedAt:null,
y0:new Date(t).getFullYear(),
age:school?TUNE.school.age:18,season:1,retired:false,ratings:ratings,
lg3:1,
xp:0,level:1,points:0,pointsSpent:0,form:50,formLog:[],
home:lg&&PD().province(lg.home)&&PD().province(lg.home).nation===nat?lg.home:provs[hash(id+':home')%provs.length].id,
homeCity:lg&&typeof lg.homeCity==='string'&&lg.homeCity?lg.homeCity:cities[hash(id+':city')%cities.length],startClub:'club:'+club0.id,
contracts:{club:{team:'club:'+club0.id,teamName:club0.name,level:'club',salary:0,promise:'club',from:1,until:null,
length:0,perk:'a meal voucher and a key to the roller shed'},domestic:null,franchise:null,central:null},
intl:{status:'none',caps:{T20I:null,ODI:null},atours:0,atourSeason:0,selectedSeason:0,drops:0,recalls:0,
sinceDrop:0,droppedSeason:0,recent:[]},
rank:{bat:{pts:0,raw:0,rank:null,best:null},bowl:{pts:0,raw:0,rank:null,best:null},matches:0},
stats:{lines:{},seasons:{},cl:{},cs:{},log:[],formSeries:[],matches:0,wins:0,potm:0,simBalls:0},
milestones:[],records:{},awards:[],news:[],offers:[],timeline:[],history:[],flags:{c150:true},
earnings:0,seq:0,cur:null,

shirt:shirtFor(id),celebration:null,celebsSeen:['celebrate_shrug']
};
p.difficulty=proDifficulty(opts.difficulty);
p.dl=1;
if(lc)p.lc=lc;
p.lgn=1;

if(typeof opts.born==='string'&&PD().nation(opts.born)&&opts.born!==nat)p.born=opts.born;
if(school){


var pick=PD().schoolPick?PD().schoolPick(nat):PD().schools(nat),want=typeof opts.school==='string'?opts.school.replace(/^sch:/,''):null;
var sc=null;
pick.forEach(function(x){if(x.id===want)sc=x;});
if(!sc)sc=pick[hash(id+':school')%pick.length];
p.stage='school';
p.school={ref:'sch:'+sc.id,name:sc.name};
p.contracts.club={team:'sch:'+sc.id,teamName:sc.name,level:'school',salary:0,promise:'school',from:1,until:null,length:0,
perk:'a first XI cap, slightly too big'};
}


if(opts.g==='f'||opts.g==='m')p.g=opts.g;
if(TC.LookTags)TC.LookTags.fix(p.appearance,p.g==='f'?'f':'m');

if(p.g==='f'&&PD().womensName){p.contracts.club.teamName=PD().womensName(p.contracts.club.teamName);if(p.school)p.school.name=PD().womensName(p.school.name);}
if(TC.Pron&& !NO_WORLD)TC.Pron.self(p);

if(role==='batter')p.batOrder=opts.batOrder==='middle'||opts.batOrder==='lower'?opts.batOrder:'top';

if(keeper){p.keeper=true;if(p.batOrder==='lower')p.batOrder='middle';}
sk('init',p,opts,null,null);
legendEnsure(p);
if(school)timelineAdd(p,'start','Into the '+p.school.name+' first XI ('+p.homeCity+'), aged '+p.age);
else timelineAdd(p,'start','Signed for '+p.contracts.club.teamName+' ('+p.homeCity+'), aged 18');
addNews(p,'press',pressLine(p,'welcome',{}),'welcome');
startSeason(p);
if(TC.ProStories&&typeof TC.ProStories.ensure==='function'){
TC.ProStories.ensure(p);
if(lg&&typeof TC.ProStories.applyLegacy==='function')TC.ProStories.applyLegacy(p,lg);
}

if(school&&TC.ProClass&&typeof TC.ProClass.ensure==='function'){try{TC.ProClass.ensure(p);}catch(eCl){delete p.cls;}}
p.titleMo={seen:[]};
return p;
}

function shirtFor(id){
var fav=[7,10,18,33,45,9,77,1,17,23,14,99,63,8,5,3,11,21,24,64],h=hash(id+':shirt');
return h%3?fav[h%fav.length]:1+(h>>>4)%98;
}














var CUSTOM_LEVELS=['school','club','domestic','franchise','international'];
var CUSTOM_FROM={domestic:'dom1',franchise:'tpl',international:'intl1'};
function createCustom(opts,createdAt){
opts=opts||{};
var age=int(opts.age,15,40,18),lv=CUSTOM_LEVELS.indexOf(opts.level)>=0?opts.level:'club';
if(lv==='school'&&age>18)lv='club';
var team=typeof opts.team==='string'?opts.team:'',o2={},k;
for(k in opts)if(Object.prototype.hasOwnProperty.call(opts,k))o2[k]=opts[k];
o2.school=lv==='school'?(team.indexOf('sch:')===0?team:true):false;
o2.legacy=null;
var p=newPlayer(o2,createdAt);
if(lv==='school'&& !p.school)lv='club';
p.age=age;
if(isObj(opts.ratings))ratingKeysOf(p).forEach(function(key){var v=opts.ratings[key];if(typeof v==='number'&&isFinite(v))p.ratings[key]=int(v,20,99,p.ratings[key]);});
delete p.legend;legendEnsure(p);
var o=ovr(p),nat=nationOf(p),side=null,di=null,fi=null;
if(!isObj(p.callupEver))p.callupEver={};
if(lv==='club'&&team.indexOf('club:')===0&&teamInfo(team,p)){
var ci=teamInfo(team,p);
p.contracts.club={team:ci.ref,teamName:ci.name,level:'club',salary:0,promise:'club',from:1,until:null,length:0,perk:'a meal voucher and a key to the roller shed'};
p.startClub=ci.ref;
}
if(lv==='domestic'||lv==='franchise'||lv==='international'){
di=lv==='domestic'&&team.indexOf('dom:')===0?teamInfo(team,p):null;
if(!di||di.nation!==p.nation)di=teamInfo('dom:'+p.home,p);
p.home=di.id;
p.contracts.domestic={team:di.ref,teamName:di.name,level:'domestic',salary:econPay('domestic',Math.round((12000+o*450)/500)*500),promise:naturalPromise(p),
from:1,until:2,length:2,perk:'a tracksuit with the name spelled right'};
if(lv==='domestic')emitCallup(p,{level:'domestic',format:null,team:di.ref,teamName:di.name,host:p.nation,squad:di.name});
else p.callupEver['domestic:-']=1;
}
if(lv==='franchise'){
fi=team.indexOf('tpl:')===0?teamInfo(team,p):null;
if(!fi)fi=teamInfo('tpl:'+PD().FRANCHISES[hash(p.id+':fr')%PD().FRANCHISES.length].id,p);
p.contracts.franchise={team:fi.ref,teamName:fi.name,level:'franchise',salary:econPay('franchise',Math.round((90000+Math.pow(Math.max(0,o-55),2)*2600)/500)*500),
promise:naturalPromise(p),from:1,until:2,length:2,perk:PD().PERKS[hash(p.id+fi.id)%PD().PERKS.length]};
emitCallup(p,{level:'franchise',format:null,team:fi.ref,teamName:fi.name,host:fi.host?fi.host.code:p.nation,squad:fi.name});
}
if(lv==='international'){p.intl.status='squad';p.intl.selectedSeason=1;}
side=lv==='international'?'nat:'+p.nation:lv==='franchise'?fi.ref:lv==='domestic'?di.ref:p.contracts.club.team;

p.timeline=p.timeline.filter(function(e){return e.kind!=='start';});
p.news=p.news.filter(function(n){return n.tag!=='welcome';});
var sn=teamInfo(side,p).name;
timelineAdd(p,'start',lv==='school'?'Into the '+sn+' first XI ('+p.homeCity+'), aged '+age:lv==='club'?'Signed for '+sn+' ('+p.homeCity+'), aged '+age
:lv==='international'?'Named in the '+nat.name+' squad, aged '+age:'Signed for '+sn+', aged '+age);
addNews(p,'press',lv==='school'||lv==='club'?pressLine(p,'welcome',{})
:lv==='international'?'The '+nat.name+' selectors have named '+p.name+' in the national squad, aged '+age+'. The chairman of selectors says the runs did the talking.'
:lv==='franchise'?sn+' have signed '+p.name+' for the Premier T20 League. The unveiling had a smoke machine. It set off the fire alarm.'
:sn+' have signed '+p.name+' for two seasons.','welcome');
p.custom={v:1,age:age,level:lv,team:side,at:p.createdAt};

startSeason(p);
var from=CUSTOM_FROM[lv],cur=p.cur,at= -1;
if(from)cur.windows.forEach(function(w,i){if(at<0&&w.id===from)at=i;});
if(at>cur.wi){
cur.queue=[];
for(var i=cur.wi;i<at;i++){
var w=cur.windows[i];
if(w.status==='done')continue;
w.status='active';w.involved=false;w.mode=null;w.custom='before';
if(!w.team)w.team=yourTeamFor(p,cur.comps[w.comp],w);
}
settle(p);
}
return p;
}


function looksLikePro(v){return isObj(v)&&v.kind==='pro'&&typeof v.name==='string'&&isObj(v.ratings);}

function keyWindow(c,key){
var b=String(key).split(':'),rd= /^r(\d+)$/.exec(b[2]||''),at= -1;
for(var i=0;i<c.windows.length;i++){
var w=c.windows[i];
if(w.comp!==b[1])continue;
at=i;
if(rd&&Array.isArray(w.rounds)&&w.rounds.indexOf(Number(rd[1]))>=0)return i;
}
return at;
}

function logAhead(c,fx,list){
var at=keyWindow(c,fx.key),done={};
c.played.forEach(function(x){if(isObj(x))done[x.key]=1;});
return at>=0&&list.some(function(e){return!done[e.key]&&keyWindow(c,e.key)>at;});
}


function resumeGap(p,fx){
var c=p.cur,win=simWinner(fx.team,fx.opp,rngFor(p.id+':'+fx.key+':gap'),!!fx.home)||fx.opp,fm={result:{}};
var ext={won:win===fx.team,winner:win,drawn:false};
var won=recordFixtureResult(p,fx,ext,fm)===fx.team,w=c.windows[c.wi];
if(w)w.games=(w.games||0)+1;
c.played.push({key:fx.key,window:fx.window,wk:fxWeek(p,fx)||undefined,dy:fxDay(p,fx)||undefined,comp:fx.compId,ck:fx.comp,stage:fx.stage,opp:fx.opp,
oppName:teamInfo(fx.opp,p).name,team:teamInfo(fx.team,p).short,home:fx.home,won:won,tied:false,drawn:false,result:resultText(fm,ext,fx,p),
you:{bat:null,bowl:null},rec:1});
c.queue.shift();
drain(settleG(p));
}








function resumeSeason(p){
var c=p&&p.cur,S=p&&p.stats;
if(!isObj(c)||c.ended||c.season!==p.season|| !Array.isArray(c.queue)|| !Array.isArray(c.played)|| !isObj(S)|| !Array.isArray(S.log))return 0;
var lines=isObj(S.seasons)?S.seasons[p.season]:null,booked=0,mine=0,k;
if(!isObj(lines))return 0;
for(k in lines)if(isObj(lines[k]))booked+=num(lines[k].m,0);
c.played.forEach(function(x){if(isObj(x)&& !x.absent)mine++;});
var gap=booked-mine;
if(gap<=0)return 0;



var last={},runs=[],run=null;
S.log.forEach(function(e){
if(!isObj(e)||e.season!==p.season||typeof e.key!=='string')return;
last[e.key]=e;
if(!run||run.has[e.key]){run={has:{},list:[]};runs.push(run);}
run.has[e.key]=1;run.list.push(e);
});
var best=null;
runs.forEach(function(r){if(!best||r.list.length>=best.list.length)best=r;});
if(best)best.list.forEach(function(e){last[e.key]=e;});

var had={};
['awards','timeline','news'].forEach(function(h){if(Array.isArray(p[h]))had[h]=p[h].slice();});
var n=0,keep=WP;
WP=null;
try{
while(n<gap&&n<200){
var fx=c.queue[0],e=fx?last[fx.key]:null;
if(!fx|| !isObj(c.comps[fx.comp]))break;
if(!e){
if(!best|| !logAhead(c,fx,best.list))break;
resumeGap(p,fx);
n++;
continue;
}
var ext={won: !!e.won,winner:e.won?fx.team:(e.tied||e.drawn)?null:fx.opp,drawn: !!e.drawn};
var fm={result:{}};
var winnerRef=recordFixtureResult(p,fx,ext,fm);
var won= !!(winnerRef&&winnerRef===fx.team),tied= !winnerRef&& !ext.drawn&& !ext.noResult,drawn= !winnerRef&& !!ext.drawn;
var b=isObj(e.bat)?e.bat:null,bw=isObj(e.bowl)?e.bowl:null;
var cs=c.compStats[fx.compId]||(c.compStats[fx.compId]={games:0,runs:0,wkts:0,balls:0,runsC:0,potm:0});
cs.games++;
if(b)cs.runs+=b.runs|0;
if(bw){cs.wkts+=bw.wkts|0;cs.balls+=bw.balls|0;cs.runsC+=bw.runs|0;}
if(e.potm)cs.potm++;
if(c.comps[fx.comp].type==='series'){
var ss=c.compStats['series:'+fx.comp]||(c.compStats['series:'+fx.comp]={compId:fx.compId,games:0,perf:0,runs:0,wkts:0});
ss.games++;ss.perf+=num(e.perf,0);
if(b)ss.runs+=b.runs|0;
if(bw)ss.wkts+=bw.wkts|0;
}
var w=c.windows[c.wi];
if(w)w.games=(w.games||0)+1;
c.played.push({key:fx.key,window:fx.window,wk:fxWeek(p,fx)||undefined,dy:fxDay(p,fx)||undefined,comp:fx.compId,ck:fx.comp,stage:fx.stage,opp:fx.opp,
oppName:teamInfo(fx.opp,p).name,team:teamInfo(fx.team,p).short,home:fx.home,won:won,tied:tied,drawn:drawn,result:resultText(fm,ext,fx,p),
you:{bat:b?(b.text||(b.runs|0)+(b.notOut?'*':''))+' ('+(b.balls|0)+')':null,
bowl:bw?(bw.wkts|0)+'/'+(bw.runs|0)+' ('+bw.overs+')':null},rec:1});
c.queue.shift();
drain(settleG(p));
n++;
}
}finally{WP=keep;}
if(n)for(var hk in had)p[hk]=had[hk];
if(n)c.rec=(c.rec|0)+n;
return n;
}

var MIGNOTES=null;
function errLine(e){
var m=String(e&&e.message!==undefined?(e.name?e.name+': ':'')+e.message:e).slice(0,90),at='';
try{var fr=String(e&&e.stack||'').split('\n')[1]||'';var mm= /at (\S+).*?([\w.-]+\.js):(\d+)/.exec(fr);if(mm)at=' @'+mm[1]+' '+mm[2]+':'+mm[3];}catch(e2){at='';}
return m+at;
}
function migNote(part,e){if(MIGNOTES)MIGNOTES.push(part+': '+errLine(e));}



function migrateSafe(v){
try{return{p:migrate(v),repaired:null};}catch(e){
var msg=errLine(e);
try{var c=clone(v);delete c.cur;return{p:migrate(c),repaired:'cur',err:msg};}
catch(e2){return{why:'migrate',err:msg+' / '+errLine(e2)};}
}
}
function migrate(input){
if(!looksLikePro(input))throw new Error('not a pro career');
var p=clone(input),D=PD();
var fresh;
NO_WORLD++;
try{
fresh=newPlayer({name:cleanName(p.name)||'Player',nation:p.nation,role:roleId(p)==='keeper'||p.role==='keeper'?'keeper':p.role,
style:p.style,appearance:p.appearance},num(p.createdAt,0));
}finally{NO_WORLD--;}
p.version=VERSION;


if(typeof p.tplTen!=='number'){
var tc0=isObj(p.cur)&&isObj(p.cur.comps)&&isObj(p.cur.comps.tpl)&&Array.isArray(p.cur.comps.tpl.teams)?p.cur.comps.tpl.teams:null;
var s0=isObj(p.cur)?num(p.cur.season,num(p.season,1)):num(p.season,1);
p.tplTen=tc0&&tc0.some(function(r){var f=D.franchise(String(r).split(':')[1]);return!!(f&&f.ten);})?s0:s0+1;
}


if(typeof p.lg3!=='number')p.lg3=(isObj(p.cur)?num(p.cur.season,num(p.season,1)):num(p.season,1))+1;

if(!(num(p.y0,0)>1900))p.y0=Math.max(2026,num(p.createdAt,0)>0?new Date(p.createdAt).getFullYear():2026);
p.name=cleanName(p.name)||fresh.name;
p.short=typeof p.short==='string'&&p.short?p.short:shortName(p.name);

if(p.role==='keeper'){p.role='batter';p.keeper=true;}
if(!D.ROLES[p.role])p.role='batter';
if(p.keeper!==undefined&& !(p.keeper===true&&p.role==='batter'))delete p.keeper;
if(D.ROLES[p.role].styles.indexOf(p.style)<0)p.style=D.ROLES[p.role].styles[0];
if(!D.nation(p.nation))p.nation='NAM';


if(p.lgn!==1){try{if(typeof D.renameLeagues==='function')D.renameLeagues(p,p.nation,womenOf(p)?'f':'m');}catch(e){}p.lgn=1;}
p.bat=handOf(p.bat);p.arm=handOf(p.arm);
p.difficulty=proDifficulty(p.difficulty);


if(p.dl!==1){p.dl=1;p.dlNote=1;}
if(typeof p.id!=='string'|| !p.id)p.id=fresh.id;
p.appearance=cleanAppearance(p.appearance);
var r=isObj(p.ratings)?p.ratings:{};
D.RATING_KEYS.forEach(function(k){r[k]=int(r[k],1,99,fresh.ratings[k]);});
if(isKeeper(p))r.keeping=int(r.keeping,1,99,num(fresh.ratings.keeping,50));else delete r.keeping;
p.ratings=r;
p.age=int(p.age,15,60,18);p.season=int(p.season,1,100,1);
p.xp=Math.max(0,num(p.xp,0));p.level=int(p.level,1,TUNE.level.cap,1);
p.points=Math.max(0,int(p.points,0,1e6,0));p.pointsSpent=Math.max(0,int(p.pointsSpent,0,1e6,0));
p.form=int(p.form,0,100,50);
p.formLog=Array.isArray(p.formLog)?p.formLog.filter(function(x){return typeof x==='number';}).slice(-FORM_WINDOW):[];


if(TC.ProForm&&typeof TC.ProForm.ensure==='function'){try{TC.ProForm.ensure(p);}catch(e){p.formState=null;}}
else if(p.formState!==undefined&& !isObj(p.formState))delete p.formState;
if(isObj(p.intl)&&p.intl.bench!==undefined&&p.intl.bench!==null&& !(isObj(p.intl.bench)&&typeof p.intl.bench.w==='string'))p.intl.bench=null;

if(p.ageCap!==undefined){
if(!isObj(p.ageCap))delete p.ageCap;
else for(var ak in p.ageCap)if(typeof p.ageCap[ak]!=='number'|| !isFinite(p.ageCap[ak])||ratingKeysOf(p).indexOf(ak)<0)delete p.ageCap[ak];else p.ageCap[ak]=clamp(p.ageCap[ak],40,99);
}
if(!D.province(p.home)||D.province(p.home).nation!==p.nation)p.home=fresh.home;
if(typeof p.homeCity!=='string'|| !p.homeCity)p.homeCity=D.nation(p.nation).cities[0];
if(typeof p.startClub!=='string'|| !teamInfo(p.startClub))p.startClub=isObj(p.contracts)&&isObj(p.contracts.club)&&teamInfo(p.contracts.club.team)?p.contracts.club.team:'club:wcc';
if(!isObj(p.contracts))p.contracts=fresh.contracts;
if(!isObj(p.contracts.club)|| !teamInfo(p.contracts.club.team))p.contracts.club=fresh.contracts.club;

if(p.school!==undefined&& !(isObj(p.school)&&typeof p.school.ref==='string'&&teamInfo(p.school.ref)))delete p.school;
if(p.stage!==undefined&& !(p.stage==='school'&&p.school))delete p.stage;
if(!p.stage&&String(p.contracts.club.team).indexOf('sch:')===0)p.contracts.club=fresh.contracts.club;
if(p.scout!==undefined&& !isObj(p.scout))delete p.scout;

if(p.custom!==undefined&& !isObj(p.custom))delete p.custom;

if(p.cheat!==undefined){if(p.cheat===true)p.cheat={v:1,lim:{}};if(!isObj(p.cheat))delete p.cheat;else{if(!isObj(p.cheat.lim))p.cheat.lim={};if(p.cheat.who!=='all')p.cheat.who='me';}}


if(p.born!==undefined&& !(typeof p.born==='string'&&D.nation(p.born)))delete p.born;
if(p.xr!==undefined){
if(!isObj(p.xr))delete p.xr;
else if(TC.ProXroads&&typeof TC.ProXroads.ensure==='function'){try{TC.ProXroads.ensure(p);}catch(eX){delete p.xr;}}
}
['domestic','franchise','central'].forEach(function(s){
var c=p.contracts[s];
if(c&&(!isObj(c)|| !teamInfo(c.team)||typeof c.from!=='number'))p.contracts[s]=null;
else if(c===undefined)p.contracts[s]=null;
});
if(!isObj(p.intl))p.intl=fresh.intl;
for(var ik in fresh.intl)if(p.intl[ik]===undefined)p.intl[ik]=clone(fresh.intl[ik]);
if(['none','squad','dropped'].indexOf(p.intl.status)<0)p.intl.status='none';
if(!isObj(p.intl.caps))p.intl.caps={T20I:null,ODI:null};
if(!Array.isArray(p.intl.recent))p.intl.recent=[];
if(!isObj(p.rank)|| !isObj(p.rank.bat)|| !isObj(p.rank.bowl))p.rank=fresh.rank;
if(!isObj(p.stats))p.stats=fresh.stats;
var st=p.stats;
if(!isObj(st.lines))st.lines={};
if(!isObj(st.seasons))st.seasons={};
if(!Array.isArray(st.log))st.log=[];
if(!Array.isArray(st.formSeries))st.formSeries=[];
['matches','wins','potm','simBalls'].forEach(function(k){st[k]=Math.max(0,int(st[k],0,1e7,0));});
function repairLine(L){var base=newLine();if(!isObj(L))return base;
['m','ct','dr','won','potm','drawn'].forEach(function(k){L[k]=int(L[k],0,1e7,0);});
['st','km','by'].forEach(function(k){if(L[k]!==undefined)L[k]=int(L[k],0,1e7,0);});
if(!isObj(L.bat))L.bat=base.bat;else for(var k1 in base.bat)if(typeof L.bat[k1]!==typeof base.bat[k1])L.bat[k1]=base.bat[k1];
if(!isObj(L.bowl))L.bowl=base.bowl;else for(var k2 in base.bowl)if(k2!=='bbR'&&typeof L.bowl[k2]!==typeof base.bowl[k2])L.bowl[k2]=base.bowl[k2];
if(L.bowl.bbR!==null&&typeof L.bowl.bbR!=='number')L.bowl.bbR=null;
return L;}
for(var lk in st.lines)st.lines[lk]=repairLine(st.lines[lk]);
for(var sn in st.seasons){if(!isObj(st.seasons[sn])){delete st.seasons[sn];continue;}for(var k3 in st.seasons[sn])st.seasons[sn][k3]=repairLine(st.seasons[sn][k3]);}
['milestones','awards','news','offers','timeline','history'].forEach(function(k){if(!Array.isArray(p[k]))p[k]=[];});
try{dedupeLeadAwards(p);}catch(eDa){}
if(!isObj(p.records))p.records={};
if(p.records.fastest!==undefined&& !isObj(p.records.fastest))delete p.records.fastest;
if(!isObj(p.flags))p.flags={};

if(!p.flags.c150){p.flags.c150=true;try{seed150(p);}catch(e150){}}

if(p.stepUp!==undefined&& !isObj(p.stepUp))delete p.stepUp;
if(p.stepDown!==undefined&& !isObj(p.stepDown))delete p.stepDown;
if(!isObj(st.cl)|| !isObj(st.cs)){try{seedComps(p);}catch(eCl){st.cl={};st.cs={};}}
for(var ck in st.cl)st.cl[ck]=repairLine(st.cl[ck]);
for(var cs in st.cs){if(!isObj(st.cs[cs])){delete st.cs[cs];continue;}for(var ck2 in st.cs[cs])st.cs[cs][ck2]=repairLine(st.cs[cs][ck2]);}

if(p.celebration!==null&&p.celebration!==undefined&& !(D.CELEBRATIONS||[]).some(function(c){return c.id===p.celebration;}))p.celebration=null;
if(!Array.isArray(p.celebsSeen))p.celebsSeen=['celebrate_shrug'];
if(p.legacy!==undefined&&(!isObj(p.legacy)||typeof p.legacy.name!=='string'))delete p.legacy;
if(p.training!==undefined){if(isObj(p.training)){try{trainingOf(p);}catch(e){delete p.training;}}else delete p.training;}
p.earnings=Math.max(0,num(p.earnings,0));
p.seq=Math.max(int(p.seq,0,1e9,0),p.news.length+p.offers.length);
p.retired= !!p.retired;
p.shirt=int(p.shirt,0,99,shirtFor(p.id));
var c=p.cur;








var cw0=isObj(c)&&Array.isArray(c.windows)?c.windows.filter(function(w){return!(isObj(w)&&(w.conv||w.q||w.y||w.id==='atour'||w.id==='ccup'||w.id==='odc'||w.id==='fcf'||w.px||w.flg));}).length:0;






var curOk=isObj(c)&&c.season===p.season&&Array.isArray(c.windows)&&cw0>=7&&Array.isArray(c.queue)&&
isObj(c.comps)&&Array.isArray(c.played)&&isObj(c.compStats)&&typeof c.wi==='number';
var curWhy=curOk?null: !isObj(c)?'none':c.season!==p.season?'season '+c.season+' of '+p.season:cw0<7?cw0+' windows':'its parts';

if(curOk&&TC.Tourney){try{for(var ck in c.comps){var cc=c.comps[ck];if(cc&&cc.type==='event'&&cc.t&& !TC.Tourney.valid(cc.t))curOk=false;}}catch(eTv){curOk=false;migNote('event',eTv);}}

if(curOk&& !c.windows.every(function(w){return isObj(w)&&isObj(c.comps[w.comp]);}))curOk=false;


if(p.fmts!==undefined){if(isObj(p.fmts)){try{fmtEnsure(p);}catch(eFm){delete p.fmts;migNote('fmts',eFm);}}else delete p.fmts;}
if(p.cplan!==undefined){if(isObj(p.cplan)){try{pathEnsure(p);}catch(eCp){delete p.cplan;migNote('cplan',eCp);}}else delete p.cplan;}


batWishEnsure(p);

if(p.wcq!==undefined&& !(isObj(p.wcq)&&typeof p.wcq.s==='number'&&Array.isArray(p.wcq.direct)&&(p.wcq.qualified===null||Array.isArray(p.wcq.qualified))))delete p.wcq;


if(PW()){try{PW().ensure(p);}catch(ePw){delete p.path;migNote('path',ePw);}}else if(p.path!==undefined&& !isObj(p.path))delete p.path;
if(curOk&&c.aw&& !(isObj(c.comps.sa)&&c.comps.sa.aside&&Array.isArray(c.comps.sa.formats)))curOk=false;

if(p.u19!==undefined){if(Y()){try{Y().ensure(p);}catch(eY){delete p.u19;}}}
if(curOk&& !p.u19&&c.windows.some(function(w){return isObj(w)&&w.y;}))curOk=false;

if(!curOk){if(isObj(c)&&c.season===p.season)migNote('season','started again ('+(curWhy||'an event or the youth game')+', '+(Array.isArray(c.played)?c.played.length:0)+' played)');startSeason(p);}

var resumed=0;
try{resumed=resumeSeason(p);}catch(eR){}
if(resumed)migNote('season',resumed+' matches put back from the log');

if(Y()&&typeof Y().replayFix==='function'){
try{if(Y().replayFix(p)){migNote('u19','a World Cup played again: left');drain(settleG(p));}}catch(eYf){migNote('u19',eYf);}
}

if(TC.ProStories&&typeof TC.ProStories.ensure==='function'){try{TC.ProStories.ensure(p);}catch(e){p.stories=null;}}

if(TC.ProCaptain&&typeof TC.ProCaptain.ensure==='function'){try{TC.ProCaptain.ensure(p);}catch(e){p.captaincy=null;}}
if(TC.ProFeed&&typeof TC.ProFeed.ensure==='function'){try{TC.ProFeed.ensure(p);}catch(e){p.feed=null;}}
if(TC.ProStats&&typeof TC.ProStats.ensure==='function'){try{TC.ProStats.ensure(p);}catch(e){delete p.pstat;}}


if(TC.ProClass&&typeof TC.ProClass.repair==='function'){try{TC.ProClass.repair(p);}catch(e){delete p.cls;}}
if(TC.ProSelect&&typeof TC.ProSelect.repair==='function'){try{TC.ProSelect.repair(p);}catch(e){delete p.selm;}}
if(p.records.world!==undefined&& !Array.isArray(p.records.world))delete p.records.world;


if(p.role==='batter'&&p.batOrder!=='top'&&p.batOrder!=='middle'&&p.batOrder!=='lower'){
p.batOrder=TC.Legend&&typeof TC.Legend.orderFrom==='function'?TC.Legend.orderFrom(p):'top';
}
if(isKeeper(p)&&p.batOrder==='lower')p.batOrder='middle';


sk('ensure',p,null,null,null);
legendEnsure(p);
if(p.g!=='f'&&p.g!=='m')delete p.g;


if(TC.LookTags){try{TC.LookTags.fix(p.appearance,p.g==='f'?'f':'m');}catch(eLt){migNote('look',eLt);}}
if(TC.Pron&& !NO_WORLD){try{TC.Pron.self(p);}catch(ePr){migNote('pron',ePr);}}
if(Fr()){try{Fr().migrate(p);}catch(eFr){delete p.free;migNote('free',eFr);}}
if(Std()){try{Std().migrate(p);}catch(eSm){delete p.std;migNote('std',eSm);}}
if(PLg()){try{PLg().migrate(p);}catch(eLg){delete p.lg;migNote('lg',eLg);}}
return p;
}



function storage(){try{var S=TC.Saves;return S&&typeof S.getItem==='function'?S:(root.localStorage||null);}catch(e){return null;}}
function rawGet(key){try{var s=storage();var v=s?s.getItem(key):null;return v===undefined?null:v;}catch(e){return null;}}
function rawSet(key,val){try{var s=storage();if(!s)return false;return s.setItem(key,val)!==false;}catch(e){return false;}}
function jsonGet(key,fallback){var raw=rawGet(key);if(!raw)return fallback;try{return JSON.parse(raw);}catch(e){return fallback;}}
function jsonSet(key,value){var t;try{t=JSON.stringify(value);}catch(e){return false;}return typeof t==='string'&&rawSet(key,t);}
function durable(){try{if(TC.Saves&&typeof TC.Saves.flush==='function')TC.Saves.flush();}catch(e){}}

function emitEv(name,a,b,c,d){try{if(TC.Events&&typeof TC.Events.emit==='function')TC.Events.emit(name,a,b,c,d);}catch(e){}}
function rawDel(key){try{var s=storage();if(s)s.removeItem(key);return!!s;}catch(e){return false;}}



function keepGone(v,why){try{var RB=TC.RecordBook;return!!(v&&RB&&typeof RB.keep==='function'&&RB.keep(storage(),v,why));}catch(e){return false;}}
var api=null;





var SLOT_KEY='tonk.pro.slot',SLOT_N=3;
var slotNow=(function(){var v=Number(rawGet(SLOT_KEY));return v>=1&&v<=SLOT_N?Math.floor(v):1;})();
function keysFor(n){
var b=n===1?STORAGE_KEY:STORAGE_KEY+'.s'+n;
return{main:b,bak:n===1?BACKUP_KEY:b+'.bak',corrupt:n===1?CORRUPT_KEY:b+'.corrupt',season:b+'.bak.s',prev:b+'.bak.p',
meta:b+'.meta',live:'tonk.pro.live.v1'+(n===1?'':'.s'+n),world:'tonk.world.v1'+(n===1?'':'.s'+n)};
}
function KK(){return keysFor(slotNow);}
function readMeta(k){try{var m=JSON.parse(rawGet(k.meta)||'null');return isObj(m)?m:{};}catch(e){return{};}}



function matchBetween(was,p){
if(!isObj(was)|| !isObj(p))return false;
if(num(p.stats&&p.stats.matches,0)>num(was.stats&&was.stats.matches,0))return true;
var pl=was.cur&&Array.isArray(was.cur.played)?was.cur.played.length:0,nl=p.cur&&Array.isArray(p.cur.played)?p.cur.played.length:0;
return was.season===p.season&&nl>pl;
}


var LASTSAVED={key:null,text:null,info:null};






var HW_KEY='tonk.pro.hw.v1';
function hwAll(){try{var ls=root.localStorage;var o=ls?JSON.parse(ls.getItem(HW_KEY)||'null'):null;return isObj(o)&&isObj(o.s)?o:{v:1,s:{}};}catch(e){return{v:1,s:{}};}}
function hwPut(o){try{var ls=root.localStorage;if(ls)ls.setItem(HW_KEY,JSON.stringify(o));}catch(e){}}
function hwOf(p){return[num(p.season,0),num(p.stats&&p.stats.matches,0),p.cur&&Array.isArray(p.cur.played)?p.cur.played.length:0];}
function hwMark(n,p){
if(!looksLikePro(p))return;
var o=hwAll(),q=hwOf(p),was=o.s[n];
if(was&&was.id===p.id&&was.season===q[0]&&was.m===q[1]&&was.pl===q[2])return;
o.s[n]={id:p.id,season:q[0],m:q[1],pl:q[2],at:num(p.savedAt,0)};
hwPut(o);
}
function hwDrop(n){var o=hwAll();if(o.s[n]){delete o.s[n];hwPut(o);}}

function hwBehind(n,p){
var was=hwAll().s[n];
if(!was|| !looksLikePro(p)||was.id!==p.id)return null;
var q=hwOf(p),m=[num(was.season,0),num(was.m,0),num(was.pl,0)];
for(var i=0;i<3;i++)if(q[i]!==m[i])return q[i]<m[i]?{matches:Math.max(0,m[1]-q[1]),seasons:Math.max(0,m[0]-q[0]),played:m[0]===q[0]?Math.max(0,m[2]-q[2]):0,at:num(was.at,0)}:null;
return null;
}
function hwCheck(p){
var b=hwBehind(slotNow,p);
if(!b)return;
api.lastLoadInfo.behind=b;
try{if(TC.ErrorLog&&typeof TC.ErrorLog.add==='function')TC.ErrorLog.add('Pro career loaded '+b.matches+' matches ('+b.seasons+' seasons) behind its last save'+(b.played?', its season\'s calendar '+b.played+' matches behind':'')+' (slot '+slotNow+', '+api.lastLoadInfo.status+')','saves');}catch(e){}
emitEv('pro:behind',{matches:b.matches,seasons:b.seasons,slot:slotNow,status:api.lastLoadInfo.status});
hwMark(slotNow,p);
}
function saveInfo(v){
return{kind:'pro',id:v.id,name:v.name,ratings:{},season:v.season,stats:{matches:num(v.stats&&v.stats.matches,0)},
cur:{played:new Array(v.cur&&Array.isArray(v.cur.played)?v.cur.played.length:0)}};
}
function save(p,opt){
if(!looksLikePro(p))return false;
if(COMPLETING&&COMPLETING===p)return false;
var k=KK(),prev=rawGet(k.main);



if(prev){
try{
var was=LASTSAVED.key===k.main&&LASTSAVED.text===prev?LASTSAVED.info:JSON.parse(prev);
if(looksLikePro(was)&&(matchBetween(was,p)|| !rawGet(k.bak)))rawSet(k.bak,prev);
if(looksLikePro(was)&&was.id!==p.id)keepGone(was===LASTSAVED.info?prev:was,'replaced');
}catch(e){}
}
p.savedAt=Date.now();
var text=null;
try{text=JSON.stringify(p);}catch(eS){text=null;}
var ok=typeof text==='string'&&rawSet(k.main,text);
if(ok){LASTSAVED.key=k.main;LASTSAVED.text=text;LASTSAVED.info=saveInfo(p);hwMark(slotNow,p);}

var m=readMeta(k);
if(ok&&m.season!==p.season){
var cur=rawGet(k.season);
if(cur&&m.season){rawSet(k.prev,cur);m.prevSeason=m.season;m.prevAt=m.seasonAt||null;}
if(rawSet(k.season,text)){m.season=p.season;m.seasonAt=p.savedAt;}
rawSet(k.meta,JSON.stringify(m));
durable();
}



if(opt&&opt.durable)durable();
if(ok)emitEv('pro:save',p);
return ok;
}












var BROKEN_TEXT='TONK:BROKEN-CHUNKS';

function readCareer(key){
var raw=rawGet(key);
if(raw===null||raw===undefined||raw==='')return{why:'none',raw:null};
if(raw===BROKEN_TEXT)return{why:'broken',raw:raw};
var v=null;
try{v=JSON.parse(raw);}catch(e){return{why:'parse',raw:raw};}
if(!looksLikePro(v))return{why:'shape',raw:raw};
return{v:v,raw:raw};
}
function progOf(v){return[num(v.season,0),num(v.stats&&v.stats.matches,0),v.cur&&Array.isArray(v.cur.played)?v.cur.played.length:0,num(v.savedAt,0)];}
function further(a,b){for(var i=0;i<4;i++)if(a[i]!==b[i])return a[i]>b[i];return false;}
var KEPT_SRC=[['last','bak'],['season','season'],['prev','prev'],['kept','corrupt']];

function copiesOf(k,why){
var out=[];
KEPT_SRC.forEach(function(x){
var c=readCareer(k[x[1]]);
if(!c.v){if(why&&c.why!=='none')why[x[0]]=c.why;return;}
var r=migrateSafe(c.v);
if(!r.p){if(why)why[x[0]]='migrate '+r.err;return;}
out.push({src:x[0],key:k[x[1]],v:c.v,p:r.p,prog:progOf(c.v),repaired:r.repaired});
});
return out;
}

function bestCopy(list,id){
var own=id?list.filter(function(c){return c.v.id===id;}):[];
if(!own.length&&list.length){var first=list[0].v.id;own=list.filter(function(c){return c.v.id===first;});}
var best=null;
own.forEach(function(c){if(!best||further(c.prog,best.prog))best=c;});
return best;
}


function keepAside(k,raw){
if(typeof raw!=='string'|| !raw)return;
var was=readCareer(k.corrupt),isCareer=false;
try{isCareer=looksLikePro(JSON.parse(raw));}catch(e){isCareer=false;}
if(was.v&& !isCareer)return;
if(was.raw!==raw)rawSet(k.corrupt,raw);
}
var SAID={};
function loadSay(info){
var sk=[info.slot,info.status,info.from,info.why,info.repaired].join('|');
if(SAID[sk])return;
SAID[sk]=true;
var line='Pro career load, slot '+info.slot+': '+info.status+(info.from?' from '+info.from:'')+(info.why?' (save '+info.why+(info.err?': '+info.err:'')+')':'')+
(info.repaired==='cur'?' without the season\'s calendar ('+info.err+')':'')+
(info.others?'; copies '+info.others:'')+(info.notes&&info.notes.length?'; repaired '+info.notes.join(', '):'');
try{if(TC.ErrorLog&&typeof TC.ErrorLog.add==='function')TC.ErrorLog.add(line.slice(0,300),'saves');}catch(e){}
emitEv('pro:loadfail',{slot:info.slot,status:info.status,from:info.from||null,why:info.why||null,err:info.err||null,notes:info.notes||null});
}




var LOSTWAS={};
function slotSig(k){
return['main','bak','season','prev','corrupt'].map(function(x){var t=rawGet(k[x]);return typeof t==='string'?t.length+':'+t.slice(0,24)+t.slice(-48):'-';}).join('|');
}
function loadSlot(n){
var k=keysFor(n),notes=[],main=readCareer(k.main),info,r=null;
if(!main.v&&LOSTWAS[n]&&LOSTWAS[n].sig===slotSig(k))return{p:null,info:LOSTWAS[n].info};
MIGNOTES=notes;
try{
if(main.v){
r=migrateSafe(main.v);
if(r.p){
info={status:'ok',slot:n};
if(r.repaired||notes.length){info.repaired=r.repaired||'parts';info.err=r.err||null;info.notes=notes.slice(0,6);loadSay(info);}
return{p:r.p,info:info};
}
}
var why=main.v?'migrate':main.why,err=main.v?r.err:null,hw=hwAll().s[n];
if(why==='none'){




var lone=null,kc=rawGet(k.corrupt)?readCareer(k.corrupt):null;
if(kc&&kc.v&&kc.v.id!==readMeta(k).keptNo){var kr=migrateSafe(kc.v);if(kr.p)lone={src:'kept',p:kr.p};}
if(!lone)return{p:null,info:{status:'none',slot:n}};
jsonSet(k.main,lone.p);durable();
info={status:'restored',from:lone.src,why:'none',corruptKey:k.corrupt,slot:n,season:lone.p.season,matches:num(lone.p.stats.matches,0)};
loadSay(info);
return{p:lone.p,info:info};
}
var whys={},list=copiesOf(k,whys),best=bestCopy(list,(main.v&&main.v.id)||(hw&&hw.id));
keepAside(k,main.raw);
var others=[];
for(var w in whys)others.push(w+' '+String(whys[w]).slice(0,60));
if(best){
jsonSet(k.main,best.p);
durable();
info={status:'restored',from:best.src,why:why,err:err,others:others.join(', ')||null,corruptKey:k.corrupt,slot:n,season:best.p.season,matches:num(best.p.stats.matches,0),notes:notes.slice(0,6)};
loadSay(info);
return{p:best.p,info:info};
}
info={status:'lost',why:why,err:err,others:others.join(', ')||null,corruptKey:k.corrupt,slot:n,notes:notes.slice(0,6)};
loadSay(info);
if(!main.v)LOSTWAS[n]={sig:slotSig(k),info:info};
return{p:null,info:info};
}finally{MIGNOTES=null;}
}


var LOADNOTE={};
function load(){
var r=loadSlot(slotNow);
api.lastLoadInfo=r.info;
if(r.info.status==='restored'||r.info.status==='lost'){LOADNOTE[slotNow]=r.info;api.loadFailed=true;}
if(r.p)hwCheck(r.p);
return r.p;
}

function takeLoadNote(){var i=LOADNOTE[slotNow]||null;delete LOADNOTE[slotNow];return i;}


function rescueSlots(){
var out=[];
for(var n=1;n<=SLOT_N;n++){
if(n===slotNow)continue;
try{
var k=keysFor(n),main=readCareer(k.main);
if(main.v||(main.why==='none'&& !rawGet(k.corrupt)))continue;
var r=loadSlot(n);
out.push({slot:n,status:r.info.status,from:r.info.from||null});
}catch(e){}
}
return out;
}

function freeSlot(n){
for(var f=1;f<=SLOT_N;f++){var kf=keysFor(f);if(f!==n&& !rawGet(kf.main)&& !rawGet(kf.bak)&& !rawGet(kf.corrupt)&& !rawGet(kf.season)&& !rawGet(kf.prev))return f;}
return 0;
}


function slotOfId(id,n){
if(typeof id!=='string'|| !id)return 0;
for(var f=1;f<=SLOT_N;f++){
if(f===n)continue;
var raw=rawGet(keysFor(f).main);
if(typeof raw!=='string'||raw.indexOf(id)<0)continue;
try{var v=JSON.parse(raw);if(v&&v.id===id)return f;}catch(e){}
}
return 0;
}




function kept(n){
n=n||slotNow;
if(!(n>=1&&n<=SLOT_N))return null;
var k=keysFor(n);
if(!rawGet(k.corrupt))return null;
var main=readCareer(k.main);
if(!main.v)return null;
var m=readMeta(k),here=progOf(main.v),best=null;

KEPT_SRC.forEach(function(x){
var c=readCareer(k[x[1]]);
if(!c.v||c.v.id===main.v.id||c.v.id===m.keptNo)return;
var prog=progOf(c.v);
if(!(prog[1]>here[1])||(best&& !further(prog,best.prog)))return;
if(slotOfId(c.v.id,n))return;
var r=migrateSafe(c.v);
if(r.p)best={src:x[0],v:c.v,p:r.p,prog:prog};
});
if(!best)return null;
return{slot:n,src:best.src,id:best.v.id,card:cardOf(best.p),matches:best.prog[1],season:best.prog[0],here:cardOf(main.v),free:freeSlot(n),p:best.p};
}





var SRC_KEY={last:'bak',season:'season',prev:'prev',kept:'corrupt'},COPY_LIST=['last','season','prev','kept'];



function copyAt(n,src){
if(!(n>=1&&n<=SLOT_N)|| !SRC_KEY[src])return null;
var k=keysFor(n),c=readCareer(k[SRC_KEY[src]]),main=readCareer(k.main);
if(!c.v||(!main.v&&main.why!=='none')||c.raw===main.raw)return null;
var other= !!main.v&&main.v.id!==c.v.id;
if(other&&slotOfId(c.v.id,n))return null;
var r=migrateSafe(c.v);
if(!r.p)return null;
var prog=progOf(c.v);
return{slot:n,src:src,id:c.v.id,card:cardOf(r.p),matches:prog[1],season:prog[0],here:main.v?cardOf(main.v):null,free:other?freeSlot(n):0,p:r.p};
}





function recover(n,src){
var c=src?copyAt(n,src):kept(n);
if(!c)return{error:'none'};
var k=keysFor(c.slot),m;
if(c.free){
if(!jsonSet(keysFor(c.free).main,c.p))return{error:'write'};
if(c.src==='kept'){m=readMeta(k);m.keptNo=c.id;rawSet(k.meta,JSON.stringify(m));}
useSlot(c.free);
hwMark(c.free,c.p);
durable();
return{ok:true,slot:c.free,moved:true,p:c.p,aside:null};
}
var cur=rawGet(k.main),curV=null,srcKey=k[SRC_KEY[c.src]],asideKey=null;
try{curV=cur?JSON.parse(cur):null;}catch(eP){curV=null;}
if(cur&& !looksLikePro(curV))return{error:'damaged'};
if(cur){
asideKey=c.src==='kept'|| !rawGet(k.corrupt)?k.corrupt:srcKey;
if(asideKey!==srcKey&& !rawSet(asideKey,cur))return{error:'write'};
}
if(!jsonSet(k.main,c.p))return{error:'write'};
if(cur&&asideKey===srcKey&& !rawSet(srcKey,cur)){rawSet(k.main,cur);return{error:'write'};}
if(cur){
if(!rawGet(k.bak))rawSet(k.bak,cur);


m=readMeta(k);
m.aside={id:curV.id,at:num(curV.savedAt,0)};
if(curV.id!==c.id){m.keptNo=curV.id;keepGone(cur,'restore');}
rawSet(k.meta,JSON.stringify(m));
}
hwMark(c.slot,c.p);
try{
var wr=JSON.parse(rawGet(k.world)||'null');
if(wr&&(wr.career!==c.p.id||num(wr.season,0)>c.p.season)){rawDel(k.world);if(c.slot===slotNow&&TC.World&&typeof TC.World.reset==='function')TC.World.reset();}
}catch(e3){rawDel(k.world);}
durable();
return{ok:true,slot:c.slot,moved:false,p:c.p,aside: !cur?null:asideKey===k.corrupt?'kept':c.src};
}

function keepNew(n){
var c=kept(n);
if(!c)return false;
var k=keysFor(c.slot),m=readMeta(k);
m.keptNo=c.id;
return rawSet(k.meta,JSON.stringify(m));
}


var PEEKED={};
function peekKey(key){
var raw=rawGet(key),was=PEEKED[key];
if(raw===null||raw===undefined||raw===''){delete PEEKED[key];return{raw:null,card:null,why:null};}
if(was&&was.raw===raw)return was;
var c=readCareer(key),card=null;
if(c.v){try{card=cardOf(c.v);}catch(e){card=null;}}
var out={raw:raw,card:card,why:card?null:(c.why==='none'?'shape':c.why)};
PEEKED[key]=out;
return out;
}





function copies(n){
n=Math.floor(Number(n));
if(!(n>=1&&n<=SLOT_N))return null;
var k=keysFor(n),m=readMeta(k),main=peekKey(k.main),seen=[main.raw],out=[];
COPY_LIST.forEach(function(x){
var c=peekKey(k[SRC_KEY[x]]);
if(c.raw===null||seen.indexOf(c.raw)>=0)return;
seen.push(c.raw);
var card=c.card,same= !!(card&&main.card&&card.id===main.card.id),elsewhere=card&&main.card&& !same?slotOfId(card.id,n):0;
out.push({src:x,card:card,why:c.why,same:same,elsewhere:elsewhere,
aside: !!(card&&isObj(m.aside)&&m.aside.id===card.id&&num(m.aside.at,-1)===num(card.savedAt,0)),
restore: !!card&& !elsewhere&& !main.why});
});
return{n:n,active:n===slotNow,now:main.card,nowWhy:main.why,copies:out};
}
function reset(){
var k=KK();

try{var kc=rawGet(k.corrupt)?readCareer(k.corrupt):null;if(kc&&kc.v){var m=readMeta(k);m.keptNo=kc.v.id;rawSet(k.meta,JSON.stringify(m));}}catch(eK){}
try{var s=storage();if(s){var prev=s.getItem(k.main);if(prev){keepGone(prev,'next');s.setItem(k.bak,prev);}s.removeItem(k.main);}hwDrop(slotNow);durable();return true;}
catch(e){return false;}
}

function slot(){return slotNow;}

function useSlot(n){
n=Math.floor(Number(n));
if(!(n>=1&&n<=SLOT_N))return false;
slotNow=n;
rawSet(SLOT_KEY,String(n));
if(TC.World&&typeof TC.World.useSlot==='function'){try{TC.World.useSlot(n);}catch(e){}}
return true;
}





function healSlot(){
try{
if(rawGet(keysFor(slotNow).main))return slotNow;
var best=0,at= -1;
for(var n=1;n<=SLOT_N;n++){
var raw=rawGet(keysFor(n).main);
if(!raw)continue;
var v=null;
try{v=JSON.parse(raw);}catch(e){v=null;}
var t=v&&typeof v.savedAt==='number'?v.savedAt:0;
if(t>at){at=t;best=n;}
}
if(best)useSlot(best);
}catch(e2){}
return slotNow;
}
function slotKey(kind,n){var k=keysFor(n||slotNow);return k[kind]||null;}
function cardOf(v){
if(!looksLikePro(v))return null;
var lv='club',o=0;
try{o=ovr(v);}catch(e){o=0;}
var c=v.contracts||{};
if(v.intl&&v.intl.status==='squad')lv='international';
else if(c.franchise&&num(c.franchise.until,0)>=v.season)lv='franchise';
else if(c.domestic&&num(c.domestic.until,0)>=v.season)lv='domestic';
var st=v.stats||{};
return{id:v.id,name:v.name,short:v.short,nation:v.nation,role:v.role,style:v.style,season:v.season,age:v.age,ovr:o,level:lv,
matches:st.matches|0,savedAt:v.savedAt||null,retired: !!v.retired,appearance:v.appearance||null,
custom:isObj(v.custom),
cheat:isObj(v.cheat)};
}


function slots(){
var out=[];
for(var n=1;n<=SLOT_N;n++){
var k=keysFor(n),raw=rawGet(k.main),v=null;
try{v=raw?JSON.parse(raw):null;}catch(e){v=null;}
var card=v?cardOf(v):null;
out.push({n:n,active:n===slotNow,empty: !raw,damaged: !!raw&& !card,card:card,backups:backups(n)});
}
return out;
}

function backups(n){
var k=keysFor(n||slotNow),m=readMeta(k),out=[];
[['last',k.bak,'BEFORE THE LAST MATCH'],['season',k.season,'START OF SEASON'],['prev',k.prev,'START OF SEASON']].forEach(function(b){
var raw=rawGet(b[1]);
if(!raw)return;
var v=null;
try{v=JSON.parse(raw);}catch(e){v=null;}
if(!looksLikePro(v))return;
out.push({id:b[0],label:b[0]==='last'?b[2]:b[2]+' '+v.season,season:v.season,savedAt:v.savedAt||(b[0]==='season'?m.seasonAt:m.prevAt)||null,
matches:v.stats?v.stats.matches|0:0,ovr:cardOf(v)?cardOf(v).ovr:0});
});
return out;
}



function restore(n,id){
n=n||slotNow;
if(!(n>=1&&n<=SLOT_N))return{error:'slot'};
var k=keysFor(n),src=id==='season'?k.season:id==='prev'?k.prev:k.bak,raw=rawGet(src);
if(!raw)return{error:'none'};
var v=null;
try{v=JSON.parse(raw);}catch(e){v=null;}
if(!looksLikePro(v))return{error:'bad'};
var p;
try{p=migrate(v);}catch(e2){return{error:'bad'};}
var cur=rawGet(k.main);
if(cur){
var curId=null;
try{curId=JSON.parse(cur).id;}catch(eC){curId=null;}
if(curId&&curId!==p.id)keepGone(cur,'restore');
rawSet(k.bak,cur);
}
jsonSet(k.main,p);
hwMark(n,p);

var world='kept';
try{
var wr=JSON.parse(rawGet(k.world)||'null');
if(wr&&(wr.career!==p.id||num(wr.season,0)>p.season)){
rawDel(k.world);world='fresh';
if(n===slotNow&&TC.World&&typeof TC.World.reset==='function')TC.World.reset();
}
}catch(e3){rawDel(k.world);world='fresh';}
durable();
return{ok:true,p:p,world:world};
}

function deleteSlot(n){
n=Math.floor(Number(n));
if(!(n>=1&&n<=SLOT_N))return false;
var k=keysFor(n);

var kept=keepGone(rawGet(k.main),'deleted')||keepGone(rawGet(k.bak),'deleted');
if(api)api.lastDeleteInfo={slot:n,kept:kept};

var bookIds=[];
if(TC.ProBook&&typeof TC.ProBook.forget==='function'){
['main','bak','season','prev'].forEach(function(x){
try{var v=JSON.parse(rawGet(k[x])||'null');if(v&&typeof v.id==='string'&&bookIds.indexOf(v.id)<0)bookIds.push(v.id);}catch(eB){}
});
}
['main','bak','corrupt','season','prev','meta','live','world'].forEach(function(x){rawDel(k[x]);});
hwDrop(n);
rawDel(k.world+'.bak');
if(n===slotNow&&TC.World&&typeof TC.World.reset==='function'){try{TC.World.reset();}catch(e){}}

if(bookIds.length){try{TC.ProBook.forget(bookIds);}catch(eB2){}}
durable();
return true;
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
var a=hash('tonk-pro:'+json),b=hash(json+':tonk-pro:'+json.length);
return('00000000'+a.toString(16)).slice(-8)+('00000000'+b.toString(16)).slice(-8);
}
function codeError(code,msg){var e=new Error(msg);e.code=code;return e;}
function exportCode(p){
var json=JSON.stringify(p);
return CODE_PREFIX+'.'+b64Encode(utf8Encode(json))+'.'+checksum(json);
}
function importCode(str){
if(typeof str!=='string'|| !str.trim())throw codeError('empty','Paste a save code first.');
var parts=str.replace(/\s+/g,'').split('.');
if(parts.length!==3||parts[0]!==CODE_PREFIX)throw codeError('format',"That isn't a Pro Career save code.");
var json;
try{json=utf8Decode(b64Decode(parts[1]));}catch(e){throw codeError('format','That save code is damaged: it could not be decoded.');}
if(checksum(json)!==parts[2].toLowerCase())throw codeError('checksum','That save code was changed or mistyped.');
var obj;
try{obj=JSON.parse(json);}catch(e){throw codeError('json','That save code is damaged: the data inside is unreadable.');}
if(!looksLikePro(obj))throw codeError('invalid',"That save code doesn't contain a Pro Career.");
if(typeof obj.version==='number'&&obj.version>VERSION)throw codeError('version','That save code is from a newer version of the game.');
try{return migrate(obj);}catch(e){throw codeError('invalid',"That save code doesn't contain a Pro Career.");}
}








function matchStakes(p,fm){
var fx=p&&p.cur&&Array.isArray(p.cur.queue)?p.cur.queue[0]:null;
if(!fx||p.cur.ended)return null;
var key=fm?(fm.eventKey||(fm.config&&fm.config.eventKey)||(fm.meta&&fm.meta.eventKey)):null;
if(key&&key!==fx.key)return null;
var L=p.stats.lines[lineKey(fx.format,fx.level)];
var out={key:fx.key,format:fx.format,level:fx.level,final:fx.ko==='final',semi:fx.ko==='semi',knockout: !!fx.ko,
series:null,cap:null,debut:fx.level==='school'?firstAtLevel(p,'school'): !L|| !L.m,farewell:false,rival:null};
if(fx.level==='international'){
var cf=capLabel(fx.format);
if(!p.intl.caps[cf])out.cap={format:cf,number:capNumber(p,cf)};
}
var comp=p.cur.comps[fx.comp];
if(comp&&comp.type==='series'&&comp.games>1&&Array.isArray(comp.results)){
var us=0,them=0,mine='nat:'+p.nation,mineA='natA:'+p.nation;
comp.results.forEach(function(r){
if(r.winner===mine||r.winner===mineA)us++;
else if(r.winner&&r.winner!=='draw'&&r.winner!=='tie')them++;
});

var left=comp.games-comp.results.length-1;
if(us+1>them+left&&us<=them+left+1){
var opp=PD().nation(comp.opp);
out.series={score:(us+1)+'\u2013'+them,opp:opp?opp.name:comp.opp,games:comp.games};
}
}
var St=TC.ProStories;
if(St&&typeof St.stakes==='function'){
try{var ex=St.stakes(p,fx);if(ex){out.farewell= !!ex.farewell;out.rival=ex.rival||null;}}catch(e){}
}


out.event=eventInfo(p,fx);
if(out.event){
var R=Tr(),T=comp&&comp.t;
out.event.alive= !!(R&&T&&R.alive(T,fx.team));
out.trophyLift=out.event.final;
}else out.trophyLift=fx.ko==='final';
out.captain=isCaptainFor(p,fx);
out.chase=recordChase(p,fx);

out.qual=raceBefore(p,fx);
return out;
}

function isCaptainFor(p,fx){
var Cp=TC.ProCaptain;
if(!Cp||typeof Cp.isCaptainFor!=='function')return false;
try{return!!Cp.isCaptainFor(p,fx);}catch(e){return false;}
}


function recordChase(p,fx){
if(!fx||fx.level!=='international'|| !worldOn(p)||typeof TC.World.recordFor!=='function')return null;
var fk=fx.format==='TEST'?'Test':fx.format==='ODI'?'ODI':'T20I',out={format:fk};
try{
['hs','f50','f100','six','bb'].forEach(function(k){
var r=TC.World.recordFor(fk,k);
out[k]=r?{value:r.value,v:r.v,x:r.x,holder:r.holder.name,you:r.you,year:r.year,vs:r.vsName||null}:null;
});
}catch(e){return null;}
var fst=fastest(p,fx.format,'international'),L=p.stats.lines[lineKey(fx.format,'international')];
out.yours={f50:fst.fifty?fst.fifty.balls:null,f100:fst.hundred?fst.hundred.balls:null,
hs:L&&L.bat.inns?L.bat.hs:null,bb:L&&L.bowl.bbR!==null?L.bowl.bbW+'/'+L.bowl.bbR:null};
return out;
}





var LG_BOOK={nt20:1,dcup:1,fc:1,tpl:0,ofl:0,odc:1,spl:1,ccup:1};
function lgBookId(p,comp){var c=comp&&comp.compId;return p&&c&&LG_BOOK[c]!==undefined?(LG_BOOK[c]?c+':'+p.nation:c):null;}
function lgMeta(p,comp){
var c=PD().COMPETITIONS[comp.compId]||{};
return{name:compName(p,comp.key),format:c.format||'T20',games:num(c.rounds,7)+(c.knockouts?c.knockouts.length:0)};
}

function recBookOf(p,comp){
if(!p|| !comp|| !TC.EventRecords)return null;
try{
if(comp.u19){var By=Y()&&typeof Y().eventBook==='function'?Y().eventBook(p,comp.compId):null;return By?{book:By,comp:comp,youth:true}:null;}
if(!worldOn(p)||typeof TC.World.eventBookRaw!=='function')return null;
if(comp.type==='event'){var R=Tr(),Be=TC.World.eventBookRaw(comp.compId,comp.t||(R?R.def(comp.compId):null));return Be?{book:Be,comp:comp}:null;}
var id=comp.type==='league'?lgBookId(p,comp):null,Bl=id?TC.World.eventBookRaw(id,lgMeta(p,comp)):null;
return Bl?{book:Bl,comp:comp,lg:id}:null;
}catch(e){return null;}
}

function edMe(p,rb){

var role=PD().ROLES[p.role]||{},me={r:0,w:0,x6:0,ct:0,m:0,bats:p.role!=='pace'&&p.role!=='spin',bowls: !!role.bowls};
var T=rb.comp&&rb.comp.t,E=rb.book&&rb.book.ed;
if(T&&T.ps&&Array.isArray(T.ps[p.id])){var x=T.ps[p.id];me.r=x[5]|0;me.w=x[13]|0;me.x6=x[10]|0;me.ct=x[18]|0;me.m=x[2]|0;}
else if(rb.lg&&E&&E.k===p.season&&E.p&&Array.isArray(E.p[p.id])){var y=E.p[p.id];me.r=y[2]|0;me.w=y[3]|0;me.x6=y[4]|0;me.ct=y[5]|0;me.m=1;}
if(rb.lg&&rb.comp&&Array.isArray(rb.comp.played))me.m=Math.max(me.m,(rb.comp.played||[]).filter(function(x){return x&&x.you;}).length);
var fx=p.cur&&p.cur.queue&&p.cur.queue[0],L=fx?p.stats.lines[lineKey(fx.format,fx.level)]:null;
if(L&&L.m>0)me.rate={r:L.bat.runs/L.m,w:L.bowl.wkts/L.m};
return me;
}


function edCtx(p,rb){
var comp=rb.comp,T=comp&&comp.t,out={left:null,lead:{r:false,w:false,x6:false},half:false};
if(T&&Array.isArray(T.fx)){
var R=Tr(),mine=null;
(p.cur.windows||[]).forEach(function(w){if(w.comp===comp.key&&w.team)mine=w.team;});
mine=mine||(comp.u19?'u19:':'nat:')+p.nation;
var left=0,played=0,stagesWith={};
T.fx.forEach(function(f){if(f.res)played++;if(f.a===mine||f.b===mine){stagesWith[f.s]=1;if(!f.res)left++;}});
var alive= !T.done&&(!R||R.alive(T,mine));
if(alive)T.stages.forEach(function(st,i){if(i>(R?R.stageNow(T):0)&& !stagesWith[i])left+=st.kind==='ko'?1:2;});
out.left=alive?left:0;
out.half=played*2>=T.fx.length;
[['r',5],['w',13],['x6',10]].forEach(function(x){
var top=null;
Object.keys(T.ps||{}).forEach(function(id){var v=T.ps[id][x[1]]|0;if(!top||v>top.v)top={id:id,v:v};});
out.lead[x[0]]= !!(top&&top.id===p.id&&top.v>0);
});
}else if(comp&&comp.type==='league'&&Array.isArray(comp.schedule)){
var done=Array.isArray(comp.played)?comp.played.length:0;
out.left=comp.done?0:Math.max(0,comp.schedule.length-done)+(comp.ko?(comp.ko.fmt&&comp.ko.days?comp.ko.days.length:comp.ko.stages.length):0);
out.half=done*2>=comp.schedule.length;
}
return out;
}
function bookWord(rb){return String(rb.book.sh||rb.book.nm||'').toUpperCase();}

function cardName(B,k){
var one=B&&B.lg?'A SEASON':'A TOURNAMENT';
return{hs:'HIGHEST SCORE',bb:'BEST BOWLING',tt:'HIGHEST TOTAL',f100:'FASTEST HUNDRED',er:'MOST RUNS IN '+one,ew:'MOST WICKETS IN '+one,
e6:'MOST SIXES IN '+one,ec:'MOST CATCHES IN '+one}[k]||'RECORD';
}


function recordChaseFor(p,fx){
fx=fx||(p&&p.cur&&Array.isArray(p.cur.queue)?p.cur.queue[0]:null);
var comp=fx&&p.cur&&p.cur.comps?p.cur.comps[fx.comp]:null,rb=recBookOf(p,comp);
if(!rb)return null;

var me=edMe(p,rb),rows=TC.EventRecords.chase(rb.book,me,edCtx(p,rb));
rows.forEach(function(r){r.holder=recHolder(r.rec);});
rows.sort(function(a,b){return(b.need<=0)-(a.need<=0)||b.pct-a.pct;});
return{id:rb.book.id,name:rb.book.nm,short:bookWord(rb),rows:rows,me:me};
}
function recHolder(e){
if(!e)return'';
if(e.id&&worldOn()&&TC.World.player){try{var pl=TC.World.player(e.id);if(pl&&pl.name)return pl.name;}catch(eP){}}
return e.n||'';
}



function eventRecords(p,key){
var comp=null,E=TC.EventRecords;
if(!p|| !E)return null;
if(p.cur&&p.cur.comps)Object.keys(p.cur.comps).forEach(function(k){var c=p.cur.comps[k];if(!comp&&c&&(c.key===key||c.compId===key)&&c.type!=='series')comp=c;});
var rb=comp?recBookOf(p,comp):null,view=null;
var you=function(id){return id===p.id;};
if(rb&&rb.youth)view=E.view(rb.book,{season:p.season,you:you,natName:function(c){var n=PD().nation(c);return(n?n.name:c)+' U19';}});
else if(rb&&worldOn(p))view=TC.World.eventBook(rb.book.id);
else if(key&&Y()&&typeof Y().eventBooks==='function'&& /^u19/.test(String(key)))Y().eventBooks(p).forEach(function(v){if(v.id===key)view=v;});
else if(key&&worldOn(p)&&typeof TC.World.eventBook==='function')view=TC.World.eventBook(LG_BOOK[key]?key+':'+p.nation:String(key));
if(!view)return null;
var watch=[];
if(rb&& !comp.done&& !(comp.t&&comp.t.done)){
var w=null;
(p.cur.windows||[]).forEach(function(x){if(x.comp===comp.key)w=x;});
if(w&&w.involved&& !w.left){
watch=E.chase(rb.book,edMe(p,rb),edCtx(p,rb));
watch.forEach(function(r){r.holder=recHolder(r.rec);});
watch.sort(function(a,b){return(b.need<=0)-(a.need<=0)||b.pct-a.pct;});
}
}
return{book:view,watch:watch};
}

function liveFigs(p,fm){
var FM=TC.FullMatch,inn=FM&&typeof FM.currentInnings==='function'?FM.currentInnings(fm):null,out={bat:null,bowl:null,r:0,w:0};
inningsList(fm).forEach(function(I){
(I.batters||[]).forEach(function(b){if(rowIsYou(b,p.id))out.r+=b.runs|0;});
(I.bowlers||[]).forEach(function(w){if(rowIsYou(w,p.id))out.w+=w.wickets|0;});
});
(inn&&inn.batters||[]).forEach(function(b){if(rowIsYou(b,p.id)&&(b.balls>0||b.runs>0))out.bat=b;});
(inn&&inn.bowlers||[]).forEach(function(w){if(rowIsYou(w,p.id)&&(w.balls|0)>0)out.bowl=w;});
return out;
}



function eventWatch(p,fm){
var fx=p&&p.cur&&Array.isArray(p.cur.queue)?p.cur.queue[0]:null;
if(!fx|| !fm||p.cur.ended)return null;
var key=fm.eventKey||(fm.config&&fm.config.eventKey)||(fm.meta&&fm.meta.eventKey)||null;
if(key&&key!==fx.key)return null;
var comp=p.cur.comps[fx.comp],rb=recBookOf(p,comp),lf=liveFigs(p,fm),cands=[],E=TC.EventRecords;
if(rb){
var B=rb.book,me=edMe(p,rb),word=bookWord(rb),bat=lf.bat,live=bat&& !bat.out;
var add=function(k,cur,base,target,extra){
var e=B.r[k];
if(!e)return;
var lab=E.longLabel(B,k),need=Math.max(1,e.v+1-cur);
cands.push({key:'ev.'+k,label:lab,record:e.v,runs:bat?bat.runs|0:0,balls:bat?bat.balls|0:0,need:extra&&extra.need?extra.need:need,
pct:extra&&extra.pct!==undefined?extra.pct:cur/Math.max(1,e.v),scope:word,
text:'RECORD WATCH: '+lab+', '+E.figure(k,e)+' ('+recHolder(e)+').',
card:{kicker:'RECORD WATCH · '+word,name:cardName(B,k),sub:'RECORD '+E.figure(k,e)+' · '+(recHolder(e)?shortName(recHolder(e)):upperName(natNameOf(e.c)))+' · '+E.yearOf(e.s,B.y0),
stat:extra&&extra.stat?extra.stat:'NEEDS '+need+' '+(need===1?'RUN':'RUNS')+' FOR THE RECORD'},
fall:{kind:k,target:e.v,x:e.x,base:base,scope:word,label:cardName(B,k),holder:recHolder(e)||natNameOf(e.c),value:E.figure(k,e),year:E.yearOf(e.s,B.y0),
ev:'the '+B.nm}});
};


var near=function(v){return Math.max(IN_REACH.runs,Math.ceil(v*IN_REACH.frac));};
if(live&&B.r.hs&&bat.runs>=50&&bat.runs<=B.r.hs.v&&B.r.hs.v+1-bat.runs<=near(B.r.hs.v))add('hs',bat.runs|0,0);
if(live&&B.r.f100&&bat.runs>=IN_REACH.f100&&bat.runs<100&&bat.balls>0&&(bat.balls|0)+(100-bat.runs)*bat.balls/bat.runs<B.r.f100.v){
add('f100',bat.runs|0,0,0,{need:100-(bat.runs|0),pct:(bat.runs|0)/100,stat:'NEEDS '+(100-(bat.runs|0))+' OFF '+Math.max(1,B.r.f100.v-1-(bat.balls|0))+(Math.max(1,B.r.f100.v-1-(bat.balls|0))===1?' BALL':' BALLS')+' FOR THE RECORD'});
}
var er=me.r+lf.r;
if(live&&B.r.er&&er<=B.r.er.v&&B.r.er.v+1-er<=IN_REACH.runs)add('er',er,me.r);
var bw=lf.bowl,ew=me.w+lf.w;
if(bw&&B.r.ew&&ew<=B.r.ew.v&&B.r.ew.v+1-ew<=IN_REACH.wkts){
var nw=B.r.ew.v+1-ew;
add('ew',ew,me.w,0,{need:nw,stat:'NEEDS '+nw+' '+(nw===1?'WICKET':'WICKETS')+' FOR THE RECORD'});
}
if(bw&&B.r.bb&&B.r.bb.v>=4&&(bw.wickets|0)>=B.r.bb.v&& !E.better('bb',{v:bw.wickets|0,x:bw.runs|0},B.r.bb)){
add('bb',bw.wickets|0,0,0,{need:1,pct:(bw.wickets|0)/B.r.bb.v,stat:'ONE MORE WICKET FOR THE RECORD'});
}
}

if(fx.level==='u19'&&p.u19&&p.u19.rb&&lf.bat&& !lf.bat.out){
var yk=fx.format==='TEST'?'ths':'hs',y=p.u19.rb[yk],yr=lf.bat.runs|0;
if(Array.isArray(y)&&yr>=50&&yr<=y[0]&&y[0]+1-yr<=Math.max(IN_REACH.runs,Math.ceil(y[0]*IN_REACH.frac))){
var ylab='HIGHEST SCORE · '+(yk==='ths'?'YOUTH TEST':'YOUTH ODI'),yneed=y[0]+1-yr;
cands.push({key:'u19.'+yk,label:ylab,record:y[0],runs:yr,balls:lf.bat.balls|0,need:yneed,pct:yr/Math.max(1,y[0]),scope:'UNDER-19',
text:'RECORD WATCH: '+ylab+', '+y[0]+' ('+y[2]+').',
card:{kicker:'RECORD WATCH · UNDER-19',name:ylab,sub:'RECORD '+y[0]+(y[1]?'*':'')+' · '+upperName(y[2]),stat:'NEEDS '+yneed+' '+(yneed===1?'RUN':'RUNS')+' FOR THE RECORD'},
fall:{kind:'hs',target:y[0],base:0,scope:'UNDER-19',label:ylab,holder:y[2],year:E.yearOf(y[5],p.y0),value:y[0]+(y[1]?'*':'')}});
}
}
if(!cands.length)return null;
cands.sort(function(a,b){return b.pct-a.pct||a.need-b.need;});
return cands[0];
}
function natNameOf(c){var n=c?PD().nation(c):null;return n?n.name:String(c||'');}


var IN_REACH={runs:20,frac:0.1,wkts:2,f100:60};



function recordFell(p,fm,w){
var F=w&&w.fall;
if(!F|| !fm||F.kind==='f100')return null;
var lf=liveFigs(p,fm),got=null,fig='';
if(F.kind==='hs'&&lf.bat&&(lf.bat.runs|0)>F.target){got=true;fig=(lf.bat.runs|0)+(lf.bat.out?'':'*')+' · '+(lf.bat.balls|0)+' BALLS';}
else if(F.kind==='er'&&F.base+lf.r>F.target){got=true;fig=(F.base+lf.r)+' RUNS';}
else if(F.kind==='ew'&&F.base+lf.w>F.target){got=true;fig=(F.base+lf.w)+' WICKETS';}
else if(F.kind==='bb'&&lf.bowl&&TC.EventRecords.better('bb',{v:lf.bowl.wickets|0,x:lf.bowl.runs|0},{v:F.target,x:F.x})){got=true;fig=(lf.bowl.wickets|0)+'/'+(lf.bowl.runs|0);}
if(!got)return null;

var ev=F.ev||(F.scope==='UNDER-19'?'a Youth '+(F.label.indexOf('TEST')>=0?'Test':'ODI'):'the '+recTitle(F.scope));
var lines={
hs:['That is a new record: the highest score in '+ev.replace(/^the /,'')+(F.scope==='UNDER-19'?'':' history')+'. '+F.holder+' made '+F.value+'.'],
er:['That is a new record: the most runs in a single '+ev.replace(/^the /,'')+'. '+F.holder+' had '+F.value+'.'],
ew:['That is a new record: the most wickets in a single '+ev.replace(/^the /,'')+'. '+F.holder+' had '+F.value+'.'],
bb:['That is a new record: the best figures in '+ev.replace(/^the /,'')+' history. '+F.holder+' took '+F.value+'.']
}[F.kind]||['That is a new record.'];
var line=lines[(lf.r+lf.w)%lines.length];
return{kicker:F.scope+' RECORD',name:F.label,sub:fig,stat:'PREVIOUS RECORD: '+F.value+' · '+shortName(F.holder)+(F.year?' · '+F.year:''),line:line,screen:F.scope+' RECORD',kind:F.kind};
}
function recTitle(s){return String(s||'').toLowerCase().replace(/(^|[\s-])([a-z])/g,function(m,a,b){return a+b.toUpperCase();}).replace(/\bU19\b/i,'Under-19');}



function recordWatch(p,fm){
var a=null,b=null;
try{a=worldWatch(p,fm);}catch(eA){a=null;}
try{b=eventWatch(p,fm);}catch(eB){b=null;}
if(!a|| !b)return a||b;
return b.pct>=(a.key==='hs'?a.runs/Math.max(1,a.record):a.runs/(a.key==='f50'?50:100))?b:a;
}
function worldWatch(p,fm){
if(!fm|| !TC.FullMatch||typeof TC.FullMatch.currentInnings!=='function')return null;
var inn=TC.FullMatch.currentInnings(fm),me=null;
(inn&&inn.batters||[]).forEach(function(b){if(rowIsYou(b,p.id)&& !b.out&&(b.balls>0||b.runs>0))me=b;});


if(!me||(me.runs|0)<30)return null;
var st=matchStakes(p,fm),ch=st&&st.chase;
if(!ch)return null;
var runs=me.runs|0,balls=me.balls|0,F=ch.format;
if(ch.f50&&runs<50&&balls>=6&&runs>=30&&balls+(50-runs)*balls/Math.max(1,runs)<ch.f50.v){
return{key:'f50',label:'FASTEST '+F+' FIFTY',record:ch.f50.v,runs:runs,balls:balls,need:50-runs,
text:'RECORD WATCH: '+runs+' off '+balls+'. The fastest '+F+' fifty took '+ch.f50.v+' balls ('+ch.f50.holder+', '+(ch.f50.vs?'v '+ch.f50.vs+' ':'')+ch.f50.year+').'};
}
if(ch.f100&&runs>=IN_REACH.f100&&runs<100&&balls+(100-runs)*balls/Math.max(1,runs)<ch.f100.v){
return{key:'f100',label:'FASTEST '+F+' HUNDRED',record:ch.f100.v,runs:runs,balls:balls,need:100-runs,
text:'RECORD WATCH: '+runs+' off '+balls+'. The fastest '+F+' hundred took '+ch.f100.v+' balls ('+ch.f100.holder+', '+(ch.f100.vs?'v '+ch.f100.vs+' ':'')+ch.f100.year+').'};
}
if(ch.hs&&runs>=100&&runs<=ch.hs.v&&ch.hs.v+1-runs<=Math.max(IN_REACH.runs,Math.ceil(ch.hs.v*IN_REACH.frac))){
return{key:'hs',label:'HIGHEST '+F+' SCORE',record:ch.hs.v,runs:runs,balls:balls,need:ch.hs.v+1-runs,
text:'RECORD WATCH: '+runs+'*. The highest '+F+' score is '+ch.hs.value+' ('+ch.hs.holder+', '+(ch.hs.vs?'v '+ch.hs.vs+' ':'')+ch.hs.year+'). '+(ch.hs.v+1-runs)+' more.'};
}
return null;
}


function fastMarks(fm,pid){
var by={},order=[];
(fm&&Array.isArray(fm.log)?fm.log:[]).forEach(function(e){
if(!e||e.s!==pid||e.t==='wide')return;
var k=e.i===undefined||e.i===null?0:e.i;
var o=by[k];
if(!o){o=by[k]={inn:k,runs:0,balls:0,b50:null,b100:null};order.push(k);}
o.balls++;
if(e.t!=='bye'&&e.t!=='legbye')o.runs+=num(e.r,0);
if(o.b50===null&&o.runs>=50)o.b50=o.balls;
if(o.b100===null&&o.runs>=100)o.b100=o.balls;
});
return order.map(function(k){return by[k];});
}

function bookFastest(p,fm,fx,oppInfo){
var marks=fastMarks(fm,fm.playerId||p.id),key=lineKey(fx.format,fx.level),out=[];
if(!marks.length)return out;
marks.forEach(function(m){
[[50,'f50',m.b50],[100,'f100',m.b100]].forEach(function(t){
if(t[2]===null)return;
var R=p.records.fastest||(p.records.fastest={}),slot=R[key]||(R[key]={}),prev=slot[t[1]];
if(!prev||t[2]<prev.balls){
slot[t[1]]={balls:t[2],vs:oppInfo.name,season:p.season,key:fx.key,format:fx.format,level:fx.level};
out.push({t:t[0],balls:t[2],prev:prev?prev.balls:null});
}
});
});
return out;
}


function fastest(p,format,level){
var R=p&&p.records&&p.records.fastest,out={fifty:null,hundred:null};
if(!R)return out;
Object.keys(R).forEach(function(k){
var f=k.split('|')[0],l=k.split('|')[1];
if(format&&f!==format)return;
if(level&&l!==level)return;
var s=R[k];
if(s.f50&&(!out.fifty||s.f50.balls<out.fifty.balls))out.fifty=clone(s.f50);
if(s.f100&&(!out.hundred||s.f100.balls<out.hundred.balls))out.hundred=clone(s.f100);
});
return out;
}


function celebrationUnlocked(p,need,id){

if(id&&TC.Legend&&typeof TC.Legend.celebration==='function'&&TC.Legend.celebration(p)===id)return true;
var ms={};
(p.milestones||[]).forEach(function(m){ms[m.id]=true;});
if(!need)return true;
if(need==='first')return!!(ms.first50||ms.firstwkt);
if(need==='big')return!!(ms.first100||ms.first5w);
if(need==='cap')return!!(p.intl&&p.intl.caps&&(p.intl.caps.T20I||p.intl.caps.ODI||p.intl.caps.Test));
if(need==='potm5')return num(p.stats&&p.stats.potm,0)>=5;
if(need==='trophy')return(p.awards||[]).some(function(a){return a&&a.kind==='team';});
return false;
}



var TRAIN_KEYS=['timing','power','placement','vsPace','vsSpin','temperament','catching'];


function trainKeys(p){return isKeeper(p)?TRAIN_KEYS.concat(['keeping']):TRAIN_KEYS;}
function netsDrills(){
var L=TC.Nets&&Array.isArray(TC.Nets.DRILLS)?TC.Nets.DRILLS:[];
if(!L.length)return L;
if(TC.CatchNets&&TC.CatchNets.DRILL)L=L.concat([TC.CatchNets.DRILL]);
return TC.KeeperNets&&TC.KeeperNets.DRILL?L.concat([TC.KeeperNets.DRILL]):L;
}
function drillMeta(id){var L=netsDrills();for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null;}
function skillOrder(skills){
var K=TRAIN_KEYS.concat(['keeping']);
return Object.keys(skills||{}).filter(function(k){return K.indexOf(k)>=0;})
.sort(function(a,b){return skills[b]-skills[a]||K.indexOf(a)-K.indexOf(b);});
}

function trainingOf(p){
var t=isObj(p.training)?p.training:(p.training={});
t.v=1;
if(!isObj(t.xp))t.xp={};
if(!isObj(t.gained))t.gained={};
trainKeys(p).forEach(function(k){t.xp[k]=Math.max(0,num(t.xp[k],0));t.gained[k]=int(t.gained[k],0,99,0);});
if(!isObj(t.best))t.best={};
for(var b in t.best)if(Object.prototype.hasOwnProperty.call(t.best,b))t.best[b]=int(t.best[b],0,3,0);
t.sessions=int(t.sessions,0,1e6,0);
if(!isObj(t.season)||t.season.s!==p.season)t.season={s:p.season,n:0,pts:0};
t.season.n=int(t.season.n,0,1e4,0);t.season.pts=int(t.season.pts,0,1e3,0);
if(typeof t.slot!=='string')t.slot=null;
if(!Array.isArray(t.log))t.log=[];
t.log=t.log.filter(isObj).slice(0,TUNE.train.logMax);
return t;
}

function trainSlot(p){
if(!p||p.retired)return null;
var fx=p.cur&&Array.isArray(p.cur.queue)?p.cur.queue[0]:null;
return fx&&fx.key?'m:'+fx.key:'off:'+p.season;
}
function trainNeed(p,k){return TUNE.train.per*costFor(num(p.ratings[k],40));}
function drillsFor(key){
return netsDrills().filter(function(d){return d.skills&&num(d.skills[key],0)>0;})
.sort(function(a,b){return b.skills[key]-a.skills[key];}).map(function(d){return d.id;});
}

function bankDrill(p,res){
if(!p|| !isObj(p.ratings))return{error:'bad'};
if(p.retired)return{error:'retired'};
if(!isObj(res)||typeof res.drill!=='string'|| !res.drill)return{error:'bad'};
var meta=drillMeta(res.drill);
if(netsDrills().length&& !meta)return{error:'bad'};
if(meta&&meta.keeper&& !isKeeper(p))return{error:'bad'};
var T=TUNE.train,t=trainingOf(p),stars=int(res.stars,0,3,0);
var best=Math.max(t.best[res.drill]||0,stars);
t.best[res.drill]=best;
var out={ok:true,banked:false,drill:res.drill,name:meta?meta.name:upperName(res.drill),stars:stars,best:best,
xp:0,level:null,skills:[],points:[],capped:false};
if(res.complete===false){out.reason='incomplete';return out;}


if((meta&&meta.practice)||res.practice){out.reason='practice';return out;}
var slot=trainSlot(p);
if(slot&&t.slot===slot){out.reason='today';return out;}
t.slot=slot;
t.sessions++;t.season.n++;
var xp=Math.round(clamp(num(res.xp,0),0,T.maxXp));
if(xp>0){out.level=addXp(p,xp);out.xp=xp;}
var sx=isObj(res.skillXp)?res.skillXp:{};

var drillM=1;
if(TC.ProEconomy&&typeof TC.ProEconomy.drillMul==='function'){try{drillM=clamp(num(TC.ProEconomy.drillMul(p),1),1,2);}catch(eD){drillM=1;}}
trainKeys(p).forEach(function(k){
var n=Math.round(clamp(num(sx[k],0),0,T.maxSkillXp)*drillM*clamp(num(sk('drillMul',p,k,null,1),1),0.5,1.5));
if(!n)return;
t.xp[k]+=n;
var need=trainNeed(p,k);

while(t.xp[k]>=need&&p.ratings[k]<Math.min(99,capOf(p,k))&&t.season.pts<T.seasonPts){
t.xp[k]-=need;
out.points.push({key:k,from:p.ratings[k],to:p.ratings[k]+1});
p.ratings[k]++;t.gained[k]++;t.season.pts++;
need=trainNeed(p,k);
}
if(p.ratings[k]>=capOf(p,k)&&t.xp[k]>need)t.xp[k]=need;
if(t.season.pts>=T.seasonPts&&t.xp[k]>=need){out.capped=true;t.xp[k]=need;}
out.skills.push({key:k,xp:n,need:need,have:t.xp[k]});
});
if(out.points.length)legendSync(p);
out.banked=true;
t.log.unshift({drill:res.drill,name:out.name,stars:stars,pct:Math.round(clamp(num(res.pct,0),0,1)*1000)/1000,
xp:xp,skills:out.skills.map(function(s){return[s.key,s.xp];}),points:out.points.map(function(q){return[q.key,q.to];}),
season:p.season,slot:slot});
t.log=t.log.slice(0,T.logMax);
if(out.points.length){
var RL={};
(PD().RATINGS||[]).forEach(function(r){RL[r.key]=r.name;});
addNews(p,'milestone','The nets pay off: '+out.points.map(function(q){return upperName(RL[q.key]||q.key)+' '+q.from+' \u2192 '+q.to;}).join(', ')+
'. The bowling machine has asked for a transfer.','nets');
}
out.season={n:t.season.n,pts:t.season.pts,cap:T.seasonPts};
return out;
}
function upperName(s){return String(s||'').replace(/_/g,' ').toUpperCase();}

function training(p){
if(!p|| !isObj(p.ratings))return null;
var t=trainingOf(p),slot=trainSlot(p),skills={};
trainKeys(p).forEach(function(k){
var need=trainNeed(p,k);
skills[k]={xp:t.xp[k],need:need,pct:Math.round(clamp(t.xp[k]/need,0,1)*1000)/1000,gained:t.gained[k]};
});
var capped=t.season.pts>=TUNE.train.seasonPts;
return{open: !!slot&&t.slot!==slot,reason: !slot?'retired':t.slot===slot?'today':null,capped:capped,slot:slot,sessions:t.sessions,season:{n:t.season.n,pts:t.season.pts,cap:TUNE.train.seasonPts},
skills:skills,

drills:netsDrills().filter(function(d){return!d.practice&&(!d.keeper||isKeeper(p));}).map(function(d){return{id:d.id,name:d.name,desc:d.desc,skills:skillOrder(d.skills),best:t.best[d.id]||0};}),
log:clone(t.log)};
}

function celebrations(p){
return(PD().CELEBRATIONS||[]).map(function(c){
return{id:c.id,name:c.name,line:ownW(c.line,p),how:c.how,unlocked: !!p&&celebrationUnlocked(p,c.need,c.id),equipped: !!p&&p.celebration===c.id};
});
}

function equipCelebration(p,id){
if(!p)return{error:'unknown'};
if(id===null||id===undefined||id===''){p.celebration=null;return{ok:true,id:null};}
var c=null;
(PD().CELEBRATIONS||[]).forEach(function(x){if(x.id===id)c=x;});
if(!c)return{error:'unknown'};
if(!celebrationUnlocked(p,c.need,c.id))return{error:'locked'};
p.celebration=c.id;
return{ok:true,id:c.id};
}

function celebrationNews(p){
if(!Array.isArray(p.celebsSeen))p.celebsSeen=['celebrate_shrug'];
(PD().CELEBRATIONS||[]).forEach(function(c){
if(p.celebsSeen.indexOf(c.id)>=0|| !celebrationUnlocked(p,c.need,c.id))return;
p.celebsSeen.push(c.id);
addNews(p,'milestone','New celebration: '+c.name+'. '+ownW(c.line,p)+' (Equip it in Skills \u2192 Celebrations.)','celebration');
if(!p.celebration)p.celebration=c.id;
});
}

api=TC.Pro={
VERSION:VERSION,STORAGE_KEY:STORAGE_KEY,BACKUP_KEY:BACKUP_KEY,CORRUPT_KEY:CORRUPT_KEY,TUNE:TUNE,
lastLoadInfo:{status:'none'},
load:load,save:save,flush:durable,reset:reset,migrate:migrate,exportCode:exportCode,importCode:importCode,looksLikePro:looksLikePro,
newPlayer:newPlayer,
createCustom:createCustom,CUSTOM_LEVELS:CUSTOM_LEVELS,

_newLine:newLine,_bookLine:bookLine,_seasonAwards:seasonAwards,
_table:{newTable:newTable,recordGame:recordGame,quotaOf:quotaOf},
frAge:frAge,frYoung:frYoung,
ovr:ovr,ovrOf:ovrOf,batRatings:batRatings,bowlRatings:bowlRatings,spendPoint:spendPoint,pointCost:pointCost,


roleId:roleId,isKeeper:isKeeper,ratingKeysOf:ratingKeysOf,
xpToNext:xpToNext,

skillFeel:skillFeel,skillChange:skillChange,

ovrNow:ovrNow,absentFor:function(p,fx){try{return absentFor(p,fx||(p&&p.cur?p.cur.queue[0]:null));}catch(e){return null;}},
formBand:formBandOf,

capOf:capOf,

pointsBank:pointsBank,BANK_LINE:BANK_LINE,



ageCapOf:ageCapOf,expCapOf:expCapOf,styleCapOf:styleCapOf,capWhy:capWhy,kindOf:kindOf,declineGroup:declineGroup,
declineStep:function(p,k,age){return declineStep(p,k,age);},costFor:costFor,ratingLabel:ratingLabel,_ageing:ageing,

replacementFor:function(p){
var fx=p&&p.cur?p.cur.queue[0]:null,r=fx?replacementOf(p,fx):null;
return r?{id:r.id,name:r.name,short:r.short,role:r.role}:null;
},
nextEvent:nextEvent,completeMatch:completeMatch,_impact:IMPACT_PLAY,impactCfg:impactCfg,famCount:famCount,famAdd:famAdd,FAM_CAMP:FAM_CAMP,quickSim:quickSim,simSeason:simSeason,fastForward:fastForward,
completeMatchAsync:completeMatchAsync,completing:function(){return!!COMPLETING;},runSliced:runSliced,
endSeasonAsync:endSeasonAsync,advanceSeasonAsync:advanceSeasonAsync,

difficulty:function(p){return proDifficulty(p&&p.difficulty);},
setDifficulty:function(p,id){if(!p||typeof p!=='object')return false;p.difficulty=proDifficulty(id);delete p.dlNote;return true;},



renameNote:function(p){
if(!p|| !p.dlNote)return null;
var id=proDifficulty(p.difficulty),D=TC.Diff;
return D&&D.OLD[id]?{id:id,now:D.name(id),was:D.OLD[id],same:id!=='easy'}:null;
},
doneRenameNote:function(p){if(p&&p.dlNote){delete p.dlNote;return true;}return false;},
focusFor:focusFor,FOCUS_COOL:FOCUS_COOL,
autoSpend:autoSpend,spendPlan:spendPlan,spendAll:spendAll,undoSpend:undoSpend,spendSnapshot:spendSnapshot,
computePotm:computePotm,extract:extract,xpFor:xpFor,

perfScore:perfScore,
endSeason:endSeason,acceptOffer:acceptOffer,advanceSeason:advanceSeason,

declineInfo:function(p,id){try{return Fr()?Fr().info(p,id):null;}catch(e){return null;}},
declineOffer:function(p,id){return COMPLETING?{error:'busy'}:Fr()?Fr().decline(p,id):{error:'none'};},
movePlan:function(p){try{return Fr()?Fr().move(p):null;}catch(e){return null;}},
askMove:function(p,ref){return COMPLETING?{error:'busy'}:Fr()?Fr().askMove(p,ref):{error:'none'};},
cancelMove:function(p){return COMPLETING?{error:'busy'}:Fr()?Fr().cancelMove(p):{error:'none'};},
canRetire:canRetire,retire:retire,


formats:function(p){try{return formatsView(p);}catch(e){return null;}},retireFormat:retireFormat,formatComeback:formatComeback,
formatRetired:function(p,f){return!!p&&fmtRetired(p,f);},formatsProfile:function(p){try{return formatsProfile(p);}catch(e){return[];}},

formatPush:function(p){return p?fmtPush(p):0;},formatInjuryMul:function(p){return p?fmtInjuryMul(p)*num(xr('injuryMul',p,null,null,1),1):1;},
formatRest:function(p){return p?fmtRest(p):'';},FMT:FMT,


paths:function(p){try{return pathView(p);}catch(e){return null;}},choosePath:choosePath,pathOf:function(p){return pathId(p);},
pathNext:function(p){return pathNext(p);},pathEdge:function(p,w){return p?pathEdge(p,w||null):0;},intlMin:function(p){return p?intlMin(p):TUNE.select.intlMinMatches;},
formatOff:function(p,f){return!!p&&fmtOff(p,f);},PATH:PATH,
_pathNow:function(p,id){var P=pathEnsure(p);P.next=null;pathUndo(p);pathStart(p,id);fmtApply(p,false);return pathId(p);},

askBatting:askBatting,batting:function(p){try{return batPlanView(p);}catch(e){return null;}},BAT:BAT,
batSync:function(p){try{return batSync(p);}catch(e){return null;}},
batSides:function(p){try{return batSides(p);}catch(e){return[];}},batWishClear:batWishClear,

pendingCallups:pendingCallups,markCallupSeen:markCallupSeen,

matchStakes:matchStakes,fastest:fastest,fastMarks:fastMarks,celebrations:celebrations,equipCelebration:equipCelebration,

bankDrill:bankDrill,training:training,drillsFor:drillsFor,

events:events,event:event,eventHistory:eventHistory,trophyLift:trophyLift,recordWatch:recordWatch,

recordChaseFor:recordChaseFor,eventRecords:eventRecords,recordFell:recordFell,

nextWorldCup:function(p){try{return nextWorldCup(p);}catch(e){return null;}},
seasonAhead:function(p){try{return seasonAhead(p);}catch(e){return null;}},

slot:slot,useSlot:useSlot,healSlot:healSlot,slots:slots,backups:backups,restore:restore,kept:kept,recover:recover,keepNew:keepNew,copies:copies,takeLoadNote:takeLoadNote,loadFailed:false,rescueSlots:rescueSlots,migrateSafe:migrateSafe,deleteSlot:deleteSlot,slotKey:slotKey,SLOTS:SLOT_N,
simTargets:simTargets,simReached:simReached,simTo:simTo,

koAlive:function(p){try{return koAlive(p);}catch(e){return[];}},bigKnockout:bigKnockout,

recordAt:recordAt,venueOf:function(p,fx){try{return venueFor(p,fx).name||null;}catch(e){return null;}},


captainPrompt:function(fm,ctx){var Cp=TC.ProCaptain;return Cp&&typeof Cp.prompt==='function'?Cp.prompt(fm,ctx):null;},
toss:function(p,call,choose){var Cp=TC.ProCaptain;return Cp?Cp.toss(p,call,choose):{error:'none'};},
setOrder:function(p,ids){var Cp=TC.ProCaptain;return Cp?Cp.setOrder(p,ids):{error:'none'};},
isCaptainFor:isCaptainFor,

_sel:{bench:function(p,ref,format,xi){try{return benchFor(p,ref,format,xi);}catch(e){return[];}}},
teamInfo:teamInfo,squad:squad,standings:standings,intlThreshold:intlThreshold,
windowSurelyOut:windowSurelyOut,

tables:tables,statComps:statComps,stepUp:stepUp,stepUpAnswer:stepUpAnswer,STEP_UP:STEP_UP,
stepDown:stepDown,stepDownAnswer:stepDownAnswer,STEP_DOWN:STEP_DOWN,_seedComps:seedComps,_recordGame:recordGame,

seniorOutput:seniorOutput,outBar:outBar,recallBar:recallBar,dropBar:dropBar,devOutput:devOutput,devEdgeOf:devEdgeOf,devPerfMul:devPerfMul,devAgeMul:devAgeMul,
stats:stats,milestones:milestones,timeline:timeline,calendar:calendar,summary:summary,
fixtureSpecial:fixtureSpecial,calendarInfo:calendarInfo,calendarNow:calendarNow,seasonSpecials:seasonSpecials,
battingPosition:battingPosition,bowlingQuota:bowlingQuota,money:money,

bowlingPlan:bowlingPlan,spellLiveOf:spellLiveOf,SPELL:SPELL,

addNews:function(p,kind,text,tag){return p&&Array.isArray(p.news)&&p.stats?addNews(p,kind,text,tag):null;},

trimNews:function(p){trimNews(p);},newsNeeds:newsNeeds,NEWS_MAX:NEWS_MAX,WORLD_KEEP:WORLD_KEEP,



newsForYou:newsForYou,seq:function(p){return p?num(p.seq,0):0;},seen:function(p,since,tags){return markSeen(p,since,tags);},
chairman:chairman,READ_TAG:READ_TAG,_ca:{dropFromSquad:dropFromSquad},
realSquad:realSquad,realPlayer:realPlayer,roster:roster,

nextU19:function(p){var M=Y();try{return M&&typeof M.next==='function'?M.next(p):null;}catch(e){return null;}},

_u19h:{
genLook:genLook,shortName:shortName,emitCallup:emitCallup,selOvr:selOvr,activeContract:activeContract,
formOut:function(p){return!!formOut(p);},worldOn:function(p){return worldOn(p);},
addNews:function(p,kind,text,tag){return addNews(p,kind,text,tag);},timelineAdd:timelineAdd,
tourneyLines:function(fm,fx){try{return fmTourney(fm,fx);}catch(e){return null;}}
},



_lg:{selOvr:selOvr,u19Edge:u19Edge,fanPull:fanPull,pathNext:pathNext,activeContract:activeContract,addNews:addNews,timelineAdd:timelineAdd,
emitCallup:emitCallup,econPay:econPay,fmtRetired:fmtRetired,intlAllRetired:intlAllRetired,tooYoung:tooYoung,schoolNow:schoolNow,frAge:frAge,frYoung:frYoung,
makeLeague:makeLeague,natDuty:natDuty,womenOf:womenOf,naturalPromise:naturalPromise},
_xr:{activeContract:activeContract,emitCallup:emitCallup,timelineAdd:timelineAdd,addMilestone:addMilestone,makeOffer:makeOffer,
naturalPromise:naturalPromise,selOvr:selOvr,legendSync:legendSync,legendEnsure:legendEnsure,natTests:natTests,tooYoung:tooYoung,

fcLg:fcLg,fcOn:fcOn,fxDays:fxDays,firstLead:firstLead,fcSelectors:fcSelectors,fcSeasonLine:fcSeasonLine,recordFixtureResult:recordFixtureResult,domesticCallUp:domesticCallUp,
fcCase:function(p){try{return fcCase(p);}catch(e){return null;}},retiringNow:retiringNow},


_pw:{selBarOvr:selBarOvr,evDay:evDay,venueFor:venueFor,weatherFor:weatherFor,raiseWords:raiseWords,seasonContract:seasonContract,windowOver:windowOver,gCity:gCity,selOvr:selOvr,storyEdge:storyEdge,intlThreshold:intlThreshold,seniorOutput:seniorOutput,outBar:outBar,recallBar:recallBar,teamInfo:teamInfo,teamMean:teamMean,activeContract:activeContract,
tooYoung:tooYoung,frAge:frAge,schoolNow:schoolNow,seasonForm:seasonForm,domesticForm:domesticForm,domOfferOk:domOfferOk,recallRuns:recallRuns,formOut:formOut,
retiringNow:retiringNow,intlAllRetired:intlAllRetired,fmtRetired:fmtRetired,nationOf:nationOf,addNews:addNews,timelineAdd:timelineAdd,
emitCallup:emitCallup,pressLine:pressLine,hash:hash,rngFor:rngFor,simWinner:simWinner,testGate:testGate,natTests:natTests,
womenOf:womenOf,lineKey:lineKey,settle:settle,
windowName:windowName,
windowLikely:windowLikely,

realSquad:function(p){
var R=TC.RealData;
if(womenOf(p))R=R&&typeof R.womenReady==='function'&&R.womenReady()&&typeof R.women==='function'?R.women():null;
try{return R&&typeof R.squad==='function'?R.squad(p.nation,'T20')||null:null;}catch(e){return null;}
},
nameFor:function(p,key){careerTables(p);return randomName(U.makeRng(hash(String(key))||1),nationOf(p).names,womenOf(p)?'f':'');},
shortName:shortName}
};
if(!TC.ProCareer)TC.ProCareer=api;
})(typeof window!=='undefined'?window:globalThis);
