















































































































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var U=TC.Util;
function PD(){return TC.ProData;}
function MD(){return TC.ManagerData||{};}
function Wd(){var W=TC.World;return W&&typeof W.player==='function'?W:null;}
function SimM(){return TC.Sim;}
function FMx(){return TC.FullMatch;}

var VERSION=1,KIND='manager';
var KEY='tonk.mgr.v1',SLOT_KEY='tonk.mgr.slot',LIVE_KEY='tonk.mgr.live.v1',WORLD_KEY='tonk.world.v1.m',ENT_KEY='tonk.ent.v1';
var SLOT_N=3,LEVELS=[-2,-1,0,1,2],NEWS_MAX=80,FEED_MAX=120,LOG_MAX=90;




var TUNE={
agg:{



bat:{
T20:{'-2':{i: -0.26,loft:0.1,leave:1.2},'-1':{i: -0.12,loft:0.05},'1':{i:0.1,loft: -0.045,sigma:1.065},'2':{i:0.2,loft: -0.09,sigma:1.1}},
ODI:{'-2':{i: -0.21,loft:0.08,leave:1.2},'-1':{i: -0.1,loft:0.04},'1':{i:0.085,loft: -0.04,sigma:1.03},'2':{i:0.16,loft: -0.07,sigma:1.05}},
TEST:{'-2':{i: -0.09,loft:0.06,leave:1.3,sigma:0.96},'-1':{i: -0.05,loft:0.035,sigma:0.98},'1':{i:0.045,loft: -0.02},'2':{i:0.1,loft: -0.05,sigma:1.02}}
},






bowl:{
T20:{
'2':{rate:{accuracy: -5,pace:3},tilt:0.5,q:0.08,i:0.06,loft: -0.03,sigma:1.03},
'1':{rate:{accuracy: -2.5,pace:1.5},tilt:0.25,q:0.04,i:0.03,loft: -0.015,sigma:1.015},


'-1':{tilt:0.05,loft:0.06},
'-2':{tilt:0.35,q: -0.05,loft:0.09,sigma:0.975}
},
ODI:{
'2':{rate:{accuracy: -5,pace:3},tilt:0.5,q:0.08,i:0.07,loft: -0.035,sigma:1.02},
'1':{rate:{accuracy: -2.5,pace:1.5},tilt:0.25,q:0.04,i:0.025,loft: -0.015,sigma:1.015},
'-1':{tilt:0.2,loft:0.04},
'-2':{tilt:0.4,q: -0.06,loft:0.08,sigma:0.975}
},
TEST:{
'2':{rate:{accuracy: -4,pace:3,movement:8},tilt:0.5,q:0.12,i:0.035,loft: -0.025,sigma:1.05},
'1':{rate:{accuracy: -2,pace:1.5,movement:4},tilt:0.25,q:0.07,i:0.018,loft: -0.012,sigma:1.035},
'-1':{tilt:0.2,loft:0.035,sigma:0.98},
'-2':{tilt:0.45,q: -0.1,loft:0.05,sigma:0.93}
},
plan:{
'2':{full:0.1,york:0.03,bounce:0.04,good: -0.14,mid:0.12,off: -0.07,leg: -0.05,pace:0.02,wide:1.25,nb:1.4},
'1':{full:0.05,york:0.015,bounce:0.02,good: -0.07,mid:0.06,off: -0.035,leg: -0.025,pace:0.01,wide:1.12,nb:1.2},
'-1':{good:0.06,full: -0.05,short: -0.025,off:0.07,mid: -0.025,leg: -0.045,pace: -0.005},
'-2':{good:0.12,full: -0.1,short: -0.05,off:0.14,mid: -0.05,leg: -0.09,pace: -0.01,wide:1.1}
},
death:{
'2':{york:0.06,bounce:0.06,full:0.04,good: -0.1,mid:0.12,off: -0.07,leg: -0.05,pace:0.02,wide:1.25,nb:1.4},
'1':{york:0.03,bounce:0.03,full:0.02,good: -0.05,mid:0.06,off: -0.035,leg: -0.025,pace:0.01,wide:1.12,nb:1.2},
'-1':{york:0.05,off:0.06,full: -0.04,good: -0.02,leg: -0.04,mid: -0.02},
'-2':{york:0.1,off:0.12,full: -0.08,good: -0.04,leg: -0.08,mid: -0.04,wide:1.1}
}
}
},











sit:{danger:1,careI:[1,0.6],careMis:0.5,careSigma:0.3,pressI:0.3,freeSigma:0.6,freeI:0.02,dangerMis:0.03,midSigma:1,midMis:0.08,
newBalls:8,attackQ:0.09,attackMis:0.12,settleQ:0.05},






long:{on:true,saveRr:[5,7],saveWl:4,saveOvers:100,saveMis:[0.3,0.45],saveSigma:[0.12,0.2],saveRisk:0.15},





assist:{on:true,young:23,room:3,roomK:0.35,roomCap:3,old:34,oldK:1.5,expAge:31,exp:1},





board:{start:60,k:4,scale:7,heavy:1.5,reach:3,final:6,met:7,failed:6,rest:55,forget:0.15,sack:25,sackFirst:12,sackNow:5,minGames:6,warn:35,extend:72,
vote:30,voteN:4,voteNeed:2,voteBack:8},





money:{wage:[9000,520],conv:[58,95],star:1.3,cap:[430000,470000],fund:[45000,110000],fee:[0.9,0.12,0.6,-0.15],youth:7000,
club:{wage:0.35,cap:[110000,90000],fund:[12000,20000],salary:[15000,15000]},
fr:{wage:[60000,9000]}},
squad:{min:13,max:18,sellerMin:13,signings:3},
youth:{n:4,maxAge:19,minPot:40},











dyn:{
places:{club:[3,3,4,4,5],domestic:[4,6,8,10,12]},finds:[3,4,5,6,7],intakeAge:18,leaveAge:20,



trial:{q:[0.3,[0,0.06,0.14,0.26,0.42],0.08,800,0.04],mult:[2,0.25],max:0.88},
scout:{base:0.12,scout:0.06,net:0.04,capped:0.5,season:0.12,games:0.15,bias:6,width:[2,12]},
grow:1.6,single:1.5,roomScale:8,coach:[0.7,0.12],train:[0.85,0.075],ethic:[0.75,0.5],exp:[0.7,0.3],
intensity:{light:0.6,normal:1,hard:1.35},hardForm:6,lightForm:3,bloom:0.03,verdict:[4,1.5],



trainOut:0.5,trainSquad:2,
age:[[17,1.4],[19,1.25],[22,1],[25,0.75],[29,0.45],[32,0.25],[99,0.1]],
cost:{lv:[0,60000,120000,220000,360000],club:0.3},staffWage:{club:1000,domestic:2500},
second:{games:8,two:2,weeks:[10,12,14,16,20,24,26,28],par:[150,270],k:32,sd:0.18,wk:[6.5,8.5],balls:[120,480],
pos:[1.2,1.2,1.1,1,0.9,0.8,0.6,0.45,0.3,0.2,0.15],below:9,newsRuns:70,newsWkts:4}
},

rep:{start:20,champion:14,final:5,met:3,failed: -2,sacked: -12,franchise:42,national:66,decay:0.92,callup:2,cap:3,over:1.6},





load:{overs:30,weeks:2},



legacy:{matches:[50,100,250,500],wins:[50,100,250],sideMatches:[50,100,200],hof:{trophies:6,internationals:3,seasons:12,pct:0.55},
legend:{runs:1500,wkts:60},captain:10},
jobs:{startRep:{club:12,domestic:25,franchise:38,national:45},bar:{club:0,domestic:20,franchise:35,national:50},unknown:2,
divided:2.5,tierW:{club:0.6,domestic:1,franchise:1.2,national:1.5},






coachRep:{club:[8,25],domestic:[18,45],franchise:[32,65],national:[42,78]},coachOver:2,sack:[0.3,0.12,0.75],
retireAge:60,retire:0.3,clubOpen:2,midWeeks:[16,32],midDrop:2,midSack:0.6,shortlist:0.85,longShot:[0.05,0.55,0.05],
nerve:0.5,pass:0.3,ask:[0.45,250,0.2],withdraw:0.5,resign: -3},





div:{move:1,money:{cap:0.75,fund:0.75,salary:0.8},tierW:0.8,bar:12,startRep:18,champion:0.6,
rep:{up:4,down: -5},board:{up:5,down: -6}},








loyal:{trust:0.05,trustMax:0.3,longFrom:3,extendLong:4,sackRelief:1,sackReliefMax:5,hometown:0.75,stand:{seasons:5,honours:2},
fans:{start:20,season:6,over:2,title:10,up:12,down: -15,debut:3,sing:85,singRelief:6,gate:40000,gateFrom:40,club:0.3,
words:[[85,'THEY SING YOUR NAME'],[65,'DEVOTED'],[45,'BEHIND YOU'],[25,'WARMING'],[0,'WARY']]},
hof:{oneclub:10,climb:3}},






call:{bigger:1.04,salary:1.5,length:3,follow:3,followSeasons:3,stayFund:0.25,stayConf:8,stayYears:2,stayFans:12,acceptRep:2,people:2},



ruin:{salary:0.8,fund:25000,length:2,conf:50,sackFirst:8},





inj:{over:0.0015,tiredAt:0.6,tired:2,overuse:2.5,field:0.006,physio:1/12,penalty:8,worse:0.33,worseBy:[2,4],
kinds:[['niggle',4,1,1,false,false],['ankle',2,2,3,false,false],['finger',2,2,3,false,false],['hamstring',2,2,4,false,false],
['side',3,3,6,true,true],['back',2,2,5,true,true]]},










mor:{start:60,xi:1,win:1,big:2,fade:0.08,overlooked: -3,benched: -0.5,dropped: -4,armband:6,contract:8,signed:70,form:4,rats:3,
ask:25,askOut:3,talk:15,promise:20,promised:[3,4],kept:10,broken: -25,letFee:0.5,home:0.5,off:0.5,
words:[[80,'DELIGHTED'],[65,'HAPPY'],[45,'CONTENT'],[25,'UNSETTLED'],[0,'UNHAPPY']]},




weeks:{spl:1,splf:15,nt20a:1,fc:6,nt20b:24,nt20f:29,tpl:30,tplSemi:37,tplFinal:38,intl1:18,test:21,intl2:39,intl3:42,tcf:41,
odc:11,




cc:[14,20]},




cups:{odc:true,cc:true},
points:{T20:{w:2,t:1,l:0,nr:1},FC:{w:12,d:4,t:6,l:0}},
















auction:{
week:29,cycle:3,purse:10000000,
squad:{min:15,max:18,overseas:7},
roles:{WK:[1,2],BA:[4,5],AL:[2,4],FA:[4,5],SP:[1,2]},
retain:{max:4,overseas:2,slabs:[1500000,1150000,900000,700000],uncapped:300000,margin:1.25},
release:{keep:14,min:11,age:35,overpaid:0.55,chest:350000},
base:[200000,150000,100000,75000,50000,30000,20000],uncappedMax:50000,marqueeBase:150000,baseShare:0.3,minBase:20000,
inc:[[100000,10000],[500000,25000],[1000000,50000],[2000000,100000],[1e15,200000]],
price:{p0:40000,q0:60,b:0.21,c: -0.00275},
value:{form:0.12,age:[1.5,1,-1,-2.5,-4],room:0.08,star:3,capped:1.5},
record:{inns:6,balls:90,sr:128,avg:26,econ:7.9,w4:1.2},
need:{under:1.45,urgent:1.15,short:1.15,full:0.55,upgrade:0.85,gap:4},
scarcity:0.06,scarcityRange:[0.9,1.2],noise:0.07,entry:[0.75,0.5],capShare:[3.5,0.15,0.4],maxShare:0.3,plan:100000,
pool:{mega:1.6,mini:2.2,locals:20,localsMini:8,overseas:40,overseasMini:16,roleMin:2.5,maxAge:38,minW:58,minQ:64,scan:700,hostScan:36},
sets:{marquee:10,marqueeMini:4,size:8},
accel:{baseCut:0.4,nominate:3},
timer:{step:900,going:1200,human:3500},
feed:{big:1500000,steal:0.45,stealQ:75,unsoldQ:78},




persona:{mmn:'stars',rrr:'local',kno:'pace',jpu:'bargain',phv:'nerd',cfc:'loyal',hlr:'youth',dcl:'spin',
hbb:'stars',cdk:'pace',rpr:'bargain',bpb:'nerd',rdr:'loyal',gcg:'youth',app:'spin',
ppr:'local',gsw:'nerd'},


personas:{
stars:{cap:1.5,noise:1.2,star:1.5,uncapped:0.8,planMul:0.5},nerd:{cap:1,noise:0.15},
spin:{cap:1.1,noise:1,spin:1.5,pace:0.85,roles:{SP:[2,5]},want:6,save:350000},
pace:{cap:1.1,noise:1,pace:1.45,spin:0.85,roles:{FA:[5,8]},want:8,save:300000},
youth:{cap:1,noise:1,young:1.5,old:0.7,want:6,save:250000},local:{cap:1,noise:1,local:1.35,overseas:0.85,ownOverseas:4,want:13,save:150000},
bargain:{cap:0.75,noise:1,dear:0.75,uncapped:1.6},loyal:{cap:1.1,noise:1,own:1.5,want:5,save:300000},assistant:{cap:1,noise:0}
}
},










tac:{
pull:{len:0.12,line:0.1,slower:0.05,swing:0.2},dup:0.5,

hit:{yorker:[0.35,0.4],bouncer:[0.55,0.3],short:[0.7,0.2],good:[0.7,0.25],full:[0.75,0.2],fatigue:0.3,
miss:{yorker:['full'],bouncer:['short'],short:['short'],good:['full','short'],full:['full']}},
exec:{base:0.55,acc:0.6,fatigue:0.7,consistent:1.1,adaptive:0.95,surprise:0.9},
next:1.6,
fatigue:{over:[0.05,0.06],heat:0.6,spin:0.55,rest:0.07,session:0.15,night:0.4,acc:9,pace:4,vari:4,tired:0.6},
traits:{mis:0.22,sigma:0.08,leave:0.3,loose:0.15,conf:0.06,noise:0.35},
memory:{decay:0.85,read:0.06,readSigma:0.018,cap:6,surprise:1.15,groove:2.5,minBalls:6},
ai:{leak:12,pship:50,hold:2},





fit:{q:0.24,mis:0.4,sigma:0.1,assist:0.2,wickets:1.25,miss:{q: -0.02},field:{q:0.2,mis:0.3},weak: -0.15,set:15},
keep:{balls:150,overs:80,setup:6},ccGap:18,

obj:{wickets:{i:0.03,loft: -0.01},pressure:{i:0,loft:0.005},contain:{i: -0.005,loft:0.005},force:{i:0.04,loft: -0.015}}
}
};













TUNE.derby={fans:3,board:1,mood:2,fire:2,fireK:1.5,praiseK:0.5,barb: -2,objective:0.4,hof:5,wins:[5,15,30],log:24,left:4,classic:2,
war:{chance:{money:0.5,copy:0.4,mind:0.35,old:0.2},gap:4,k:{money:1.4,copy:1.3,mind:1.25,old:1.15},over:1.1,bluff:0.5},
auction:{own:{money:1.3,copy:1.15,mind:1.2,old:1},fresh:{money:1.15,copy:1.05,mind:1.1,old:0}},
poach:{after:4,chance:{money:0.5,mind:0.4,copy:0.3,old:0.15},no:65,head:45,noMood:2,headMood: -6,keepMood: -4,
fee:{money:1.25,mind:1,copy:1,old:1},minWorth:40}};










TUNE.fin={sponsor:[300000,60000],rep:900,div2:0.62,club:0.22,gate:[7000,16000],fc:0.6,final:2.5,clubGate:0.3,
prize:{nt20:[60000,35000,20000,10000,5000,0],fc:[50000,30000,15000,8000,4000,0],spl:[15000,9000,5000,3000,1000,0],
odc:[40000,20000,10000,0]},
finalWon:30000,cap:[470000,110000],capHire:1.15,capDown:0.85,sale:0.55,saleMin:50,saleAge:33,red:0.6,redMax:6,redEnd:6,keep:6};





TUNE.bar={title:1,final:0.4,poor: -0.6,fade:0.25,max:4,metK:0.15,failK:0.3,forgetK:0.06,champK:0.2,
words:['PATIENT','EXPECTANT','DEMANDING','TITLE OR BUST','EVERYTHING']};






TUNE.ai={roles:{keeper:[1,2],batter:[5,7],allrounder:[2,4],pace:[4,6],spin:[2,3]},size:[14,17],rebuild:3,moves:6,news:3,
ids:['youth','spin','pace','canny'],young:23,old:31};
(function(){
var T=TC.ManagerTune;
if(!T||typeof T!=='object')return;
(function merge(into,from){
for(var k in from){
if(!Object.prototype.hasOwnProperty.call(from,k))continue;
if(from[k]&&typeof from[k]==='object'&& !Array.isArray(from[k])&&into[k]&&typeof into[k]==='object')merge(into[k],from[k]);
else into[k]=from[k];
}
})(TUNE,T);
})();


function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function clone(o){return o===undefined?undefined:JSON.parse(JSON.stringify(o));}
function hash(s){return U.hashString(String(s));}
function rngFor(s){return U.makeRng(hash(s)||1);}
function r4(v){return Math.round(v*10000)/10000;}
function round1(v){return Math.round(v*10)/10;}
function round2(v){return Math.round(v*100)/100;}
function has(o,k){return Object.prototype.hasOwnProperty.call(o,k);}



function pron(t,vars){
if(!TC.Pron)return String(t);
var who=vars?(vars.pron!==undefined&&vars.pron!==null?vars.pron:vars.player):null;


if(String(t).indexOf('{')>=0&&TC.World&&typeof TC.World.isWomen==='function'&&TC.World.isWomen()){
if(who!==null&&who!==undefined&& !(isObj(who)&&(who.g==='f'||who.g==='m')))who='f';
if(vars){var r={};for(var k in vars)r[k]=vars[k];['batter','bowler','fielder','partner'].forEach(function(x){if(r[x]!==undefined&&r[x]!==null&& !(isObj(r[x])&&r[x].g))r[x]='f';});vars=r;}
}
return TC.Pron.fill(String(t),who,vars||null);
}
function fill(tpl,vars){
var miss=false;
var out=pron(tpl,vars).replace(/\{(\w+)\}/g,function(m,k){
if(vars&&vars[k]!==undefined&&vars[k]!==null&&vars[k]!=='')return String(vars[k]);
miss=true;return m;
});
return miss?null:out;
}

function line(list,vars,seed){
if(!list|| !list.length)return null;
var start=hash(seed)%list.length;
for(var i=0;i<list.length;i++){var t=fill(list[(start+i)%list.length],vars);if(t)return t;}
return null;
}




var RING_N=12,RING_KEYS=40;
function lineId(tpl){return((hash(tpl)>>>0)%1679616).toString(36);}
function ringOf(mgr,key){
var R=isObj(mgr.lineMem)?mgr.lineMem:(mgr.lineMem={});
if(Array.isArray(R[key]))return R[key];

var ks=Object.keys(R);
while(ks.length>=RING_KEYS)delete R[ks.shift()];
return(R[key]=[]);
}
function ringPut(mgr,key,id){
var r=ringOf(mgr,key),at=r.indexOf(id);
if(at>=0)r.splice(at,1);
r.push(id);
if(r.length>RING_N)r.splice(0,r.length-RING_N);
}

function fixLineMem(v){
var out={},n=0;
if(!isObj(v))return out;
for(var k in v){
if(!has(v,k)|| !Array.isArray(v[k])||n>=RING_KEYS)continue;
out[k]=v[k].filter(function(x){return typeof x==='string'&&x.length<=8;}).slice(-RING_N);
n++;
}
return out;
}



function freshPick(mgr,key,list,vars,seed,o){
if(!list|| !list.length)return null;
o=o||{};
var r=mgr?ringOf(mgr,key):[],start=hash(seed)%list.length,best=null,bestAt=1e9,pass,i;
for(pass=o.prefer?0:1;pass<2&& !(best&&bestAt<0);pass++){
for(i=0;i<list.length;i++){
var j=(start+i)%list.length,tpl=Array.isArray(list[j])?list[j][1]:list[j];
if(pass===0&& !o.prefer(tpl))continue;
var t=fill(tpl,vars||{});
if(!t||(o.reject&&o.reject(t)))continue;
var at=r.indexOf(lineId(tpl));
if(at<0){best={t:t,i:j,id:lineId(tpl)};bestAt= -1;break;}
if(pass===1&&at<bestAt){bestAt=at;best={t:t,i:j,id:lineId(tpl)};}
}
}
if(best&&mgr)ringPut(mgr,key,best.id);
return best;
}

function freshLine(mgr,key,list,vars,seed){var b=freshPick(mgr,key,list,vars,seed);return b?b.t:null;}
function money(n){
if(TC.Pro&&typeof TC.Pro.money==='function'){try{return TC.Pro.money(n);}catch(e){}}
n=Math.max(0,Math.round(num(n,0)));
if(n>=1e6)return'T$'+(Math.round(n/1e5)/10)+'M';
if(n>=1e4)return'T$'+Math.round(n/1e3)+'k';
return'T$'+String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');
}
function ordinal(n){var s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}
function err(code,msg){var e=new Error(msg||code);e.code=code;return e;}
function isLevel(v){return v=== -2||v=== -1||v===0||v===1||v===2;}
function fmtKey(format){return format==='TEST'?'TEST':format==='ODI'?'ODI':'T20';}
function surname(name){var p=String(name||'').trim().split(/\s+/);return p.length?p[p.length-1]:'Coach';}
function cleanName(s){return String(s||'').replace(/[^A-Za-z0-9 .'\-]/g,'').replace(/\s+/g,' ').trim().slice(0,24);}


function clubCall(name){
var C=api&&api.club,f=C&&C._hooks?C._hooks[name]:null;
if(typeof f!=='function')return null;
try{var v=f.apply(null,Array.prototype.slice.call(arguments,1));return v===undefined?null:v;}catch(e){return null;}
}


function charterCall(name){
var C=TC.ManagerCharter,f=C&&C.hooks?C.hooks[name]:null;
if(typeof f!=='function')return null;
try{var v=f.apply(null,Array.prototype.slice.call(arguments,1));return v===undefined?null:v;}catch(e){return null;}
}


function seasonCall(name){
var C=TC.ManagerSeason,f=C&&C.hooks?C.hooks[name]:null;
if(typeof f!=='function')return null;
try{var v=f.apply(null,Array.prototype.slice.call(arguments,1));return v===undefined?null:v;}catch(e){return null;}
}


function rivalCall(name){
var C=TC.ManagerRival,f=C&&C.hooks?C.hooks[name]:null;
if(typeof f!=='function')return null;
try{var v=f.apply(null,Array.prototype.slice.call(arguments,1));return v===undefined?null:v;}catch(e){return null;}
}



function chalCall(name){
var C=TC.ManagerChallenge,f=C&&C.hooks?C.hooks[name]:null;
if(typeof f!=='function')return null;
try{var v=f.apply(null,Array.prototype.slice.call(arguments,1));return v===undefined?null:v;}catch(e){return null;}
}


function storage(){try{var S=TC.Saves;return S&&typeof S.getItem==='function'?S:(root.localStorage||null);}catch(e){return null;}}
function rawGet(k){try{var s=storage();var v=s?s.getItem(k):null;return v===undefined?null:v;}catch(e){return null;}}
function rawSet(k,v){try{var s=storage();if(!s)return false;return s.setItem(k,v)!==false;}catch(e){return false;}}
function rawDel(k){try{var s=storage();if(s)s.removeItem(k);return!!s;}catch(e){return false;}}
function parse(raw){if(raw===null||raw===undefined)return undefined;try{return JSON.parse(raw);}catch(e){return undefined;}}

function keepGone(v,why){try{var RB=TC.RecordBook;return!!(v&&RB&&typeof RB.keep==='function'&&RB.keep(storage(),v,why));}catch(e){return false;}}
function lsGet(k){try{return root.localStorage?root.localStorage.getItem(k):null;}catch(e){return null;}}
function lsSet(k,v){try{if(root.localStorage){root.localStorage.setItem(k,v);return true;}}catch(e){}return false;}
function keysFor(n){
var sx=n===1?'':'.s'+n,b=KEY+sx;
return{main:b,bak:b+'.bak',season:b+'.bak.s',corrupt:b+'.corrupt',live:LIVE_KEY+sx,world:WORLD_KEY+n};
}
var slotNow=(function(){var v=Number(lsGet(SLOT_KEY));return v>=1&&v<=SLOT_N?Math.floor(v):1;})();


function savesLocked(){try{var S=TC.Saves;return!!(S&&typeof S.status==='function'&&S.status().careers===false);}catch(e){return false;}}


function entitlement(){
var E=TC.Entitlements;
if(E&&typeof E.has==='function'){try{if(E.has('manager'))return{owned:true,source:'store'};}catch(e){}}
var v=parse(lsGet(ENT_KEY));
if(isObj(v)&&v.manager===true)return{owned:true,source:v.source==='founders'?'founders':'local'};
if(TC.Params&&TC.Params.mgrUnlock==='1')return{owned:true,source:'dev'};
return{owned:false,source:null};
}
function isUnlocked(){return entitlement().owned;}
function lock(){var v=parse(lsGet(ENT_KEY));if(isObj(v)){delete v.manager;delete v.source;lsSet(ENT_KEY,JSON.stringify(v));}}







var WB={hook:false,prevKey:null};
function hasHook(){var W=Wd();return!!(W&&typeof W.useKey==='function');}
function worldOf(mgr){
var W=Wd(),w=W&&typeof W.current==='function'?W.current():null;
return w&&mgr&&w.career===mgr.id?w:null;
}
function adoptWorld(raw,mgr){
var W=Wd(),o=parse(raw);
if(!W|| !isObj(o)|| !isObj(o.P)||typeof o.v!=='number'||o.v<num(W.VERSION,1)||o.career!==mgr.id)return null;
if(typeof W._unpack!=='function'||typeof W.create!=='function')return null;
var w=W.create({careerId:o.career,nation:o.nation||mgr.nation,season:num(o.season,1),seed:o.seed,g:o.g==='f'?'f':undefined,lc:typeof o.lc==='string'?o.lc:undefined});
if(!w||w!==W.current())return null;
var k;
for(k in w)if(has(w,k))delete w[k];
for(k in o)if(has(o,k)&&k!=='P'&&k!=='packed')w[k]=o[k];
w.P={};
for(var id in o.P)if(has(o.P,id))w.P[id]=o.packed?W._unpack(o.P[id]):o.P[id];
w.dirty=false;
if(typeof W.natsUp==='function')W.natsUp();
return w;
}




function womenMgr(mgr){var W=Wd();return W&&typeof W.womens==='function'? !!W.womens(mgr): !!(mgr&&mgr.g==='f');}
function wsync(w){var W=Wd();try{if(w&&W&&typeof W.sync==='function')W.sync();}catch(e){}return w;}
function bindWorld(mgr,create){
var W=Wd();
if(!W|| !mgr)return null;
var w=worldOf(mgr);
if(w)return wsync(w);
var key=keysFor(mgr.slot||slotNow).world;
if(hasHook()){
if(!WB.hook){try{WB.prevKey=W.key();}catch(e){WB.prevKey=null;}}
W.useKey(key);WB.hook=true;
w=W.load();
if(w&&w.career===mgr.id)return wsync(w);
}else{
var raw=rawGet(key);
w=raw?adoptWorld(raw,mgr):null;
if(w)return wsync(w);
}
if(!create)return null;
w=W.create({careerId:mgr.id,nation:mgr.nation,season:mgr.season,seed:mgr.worldSeed,domestic:true,g:womenMgr(mgr)?'f':undefined,lc:typeof mgr.lc==='string'?mgr.lc:undefined});
w.dirty=true;
return w;
}


function carryWorld(o,mgr){
var cp={},k;
for(k in o)if(has(o,k))cp[k]=o[k];
cp.career=mgr.id;
return wsync(adoptWorld(JSON.stringify(cp),mgr));
}
function releaseWorld(){
var W=Wd();
if(WB.hook&&W&&WB.prevKey){try{W.useKey(WB.prevKey);}catch(e){}}
WB.hook=false;WB.prevKey=null;
}



function prepare(cb){
var R=TC.RealData,done=typeof cb==='function'?cb:function(){};
if(R&&typeof R.loadDomestic==='function'){try{R.loadDomestic(function(ok){done(!!ok);});return;}catch(e){}}
done(false);
}
function needsDomestic(){var W=Wd();try{return!!(W&&typeof W.needsDomestic==='function'&&W.needsDomestic());}catch(e){return false;}}
function saveWorld(mgr){
var W=Wd(),w=worldOf(mgr);
if(!W|| !w)return{ok:false,bytes:0};
if(WB.hook){try{return W.save();}catch(e){return{ok:false,bytes:0};}}
var key=keysFor(mgr.slot||slotNow).world,Sv=TC.Saves;


if(Sv&&typeof Sv.setLazy==='function'&&typeof Sv.mode==='function'&&Sv.mode()==='idb'){
var ok0=Sv.setLazy(key,function(){var t=JSON.stringify(W._serialize(w));w.dirty=false;return t;});
return{ok:ok0!==false,bytes:0,lazy:true};
}
var json;
try{json=JSON.stringify(W._serialize(w));}catch(e){return{ok:false,bytes:0};}
var ok=rawSet(key,json);
if(ok)w.dirty=false;
return{ok:ok,bytes:json.length};
}
function need(mgr){
if(!mgr||mgr.kind!==KIND)throw err('bad','not a manager career');
if(!worldOf(mgr)&& !bindWorld(mgr,false))throw err('world','the manager world is not loaded');
return worldOf(mgr);
}
function W0(){var W=Wd();return W?W.current():null;}




function teamEdited(info){
var w=info?W0():null,E=w&&w.ed&&w.ed.t?w.ed.t[info.ref]:null;
if(!E||typeof E!=='object')return info;
var out={},k;
for(k in info)if(has(info,k))out[k]=info[k];
if(E.n)out.name=String(E.n);
if(E.s)out.short=String(E.s);
if(E.c)out.code=String(E.c);
if(E.kit&&typeof E.kit==='object'){var kit={};for(k in info.kit||{})if(has(info.kit,k))kit[k]=info.kit[k];for(k in E.kit)if(has(E.kit,k)&&E.kit[k])kit[k]=E.kit[k];out.kit=kit;}
out.edited={name: !!E.n,kit: !!E.kit,was:info.name};
return out;
}
function teamInfo(ref){return teamEdited(teamInfo0(ref));}
function teamInfo0(ref){
ref=String(ref||'');
var i=ref.indexOf(':');
if(i<0)return null;
var kind=ref.slice(0,i),id=ref.slice(i+1),t,n;
if(kind==='dom'){
t=PD().province(id);if(!t)return null;
var di={ref:ref,kind:kind,id:id,name:t.name,short:t.short,code:t.code,kit:t.kit,strength:t.strength,level:'domestic',
nation:t.nation,ground:t.ground,stadium:t.stadium,city:t.region,second: !!t.second};
return TC.GroundHomes?TC.GroundHomes.dress(di):di;
}
if(kind==='tpl'){
t=PD().franchise(id);if(!t)return null;
var fi={ref:ref,kind:kind,id:id,name:t.name,short:t.short,code:t.code,kit:t.kit,strength:t.strength,level:'franchise',
nation:t.nation||null,ground:t.ground,stadium:t.stadium,city:t.city||null,host:t.nation||null};
return TC.GroundHomes?TC.GroundHomes.dress(fi):fi;
}
if(kind==='nat'){
n=PD().nation(id);if(!n)return null;
return{ref:ref,kind:kind,id:id,name:n.name,short:n.short,code:n.code,kit:n.kit,strength:n.strength,level:'international',
nation:n.code,ground:n.cities[0]+' International Stadium',stadium:'grand',city:n.cities[0]};
}
if(kind==='club'){
t=PD().club(id);if(!t)return null;
return{ref:ref,kind:kind,id:id,name:t.name,short:t.short,code:t.code,kit:t.kit,strength:t.strength,level:'club',
nation:null,ground:t.ground,stadium:t.stadium,city:null};
}
return null;
}
function pview(id){var W=Wd();try{return W?W.player(id):null;}catch(e){return null;}}
function recOf(id){var w=W0();return w&&w.P?w.P[id]||null:null;}
function activeId(id){var r=recOf(id);return!!r&& !r.x&& !r.pro&& !!r.q;}


var QUIT_BIT={T20:1,ODI:2,TEST:4};
function quitBits(id){var r=recOf(id);return r?(r.qf|0)&7:0;}
function quitFk(id,fk){return!!(quitBits(id)&(QUIT_BIT[fk]||0));}
function quitList(id){var q=quitBits(id),out=[];if(q&1)out.push('T20');if(q&2)out.push('ODI');if(q&4)out.push('TEST');return out;}

function rosterOf(ref){
var W=Wd();
if(W&&typeof W.roster==='function'){try{return(W.roster(ref)||[]).filter(activeId);}catch(e){}}
var w=W0();
return((w&&w.teams&&w.teams[ref])||[]).filter(activeId);
}


function moveTo(id,ref){
var W=Wd(),w=W0(),r=recOf(id);
if(!w|| !r|| !ref)return false;
if(W&&typeof W.transfer==='function'){try{var t=W.transfer(id,ref);return t===true|| !!(t&&t.ok);}catch(e){}}
if(r.t&&w.teams[r.t])w.teams[r.t]=w.teams[r.t].filter(function(x){return x!==id;});
(w.teams[ref]||(w.teams[ref]=[])).push(id);
r.t=ref;
if(r.lv&&ref.indexOf('dom:')===0&& !r.lv[0])r.lv[0]=w.season;
w.dirty=true;
return true;
}
var BAT_W={timing:0.22,power:0.18,placement:0.18,vsPace:0.16,vsSpin:0.16,temperament:0.1};
function batOvr(R){var s=0;for(var k in BAT_W)s+=BAT_W[k]*num(R&&R[k],30);return s;}
function bowlOvr(R,style){
var spin=style==='offspin'||style==='legspin';
R=R||{};
return spin?0.34*num(R.accuracy,30)+0.3*num(R.movement,30)+0.24*num(R.variation,30)+0.06*num(R.pace,30)+0.06*num(R.stamina,30)
:0.3*num(R.accuracy,30)+0.26*num(R.pace,30)+0.24*num(R.movement,30)+0.12*num(R.variation,30)+0.08*num(R.stamina,30);
}
function bowlsRole(role){return role==='pace'||role==='spin'||role==='allrounder_pace'||role==='allrounder_spin';}
function isAR(role){return role==='allrounder_pace'||role==='allrounder_spin';}
function isSpinRole(v){return v.role==='spin'||v.role==='allrounder_spin';}
function worthOf(v){return v?num(v.worth,Math.round(v.role==='batter'?batOvr(v.ratings):bowlsRole(v.role)&& !isAR(v.role)?bowlOvr(v.ratings,v.style):(batOvr(v.ratings)+bowlOvr(v.ratings,v.style))/2+3)):0;}
function stars(pot){return clamp(Math.round((num(pot,50)-45)/9),1,5);}


function wageFor(v,level){
var M=TUNE.money,w=worthOf(v);
var base=level==='franchise'?M.fr.wage[0]+M.fr.wage[1]*Math.max(0,w-40):M.wage[0]+M.wage[1]*Math.max(0,w-30);
if(level!=='franchise'&&M.conv){var cx=Math.max(0,w-M.conv[0]);base+=M.conv[1]*cx*cx;}
if(level==='club')base*=M.club.wage;
if(v&&v.star)base*=M.star;
return Math.round(base/500)*500;
}
function feeFor(v,level){
var F=TUNE.money.fee,w=worthOf(v),room=Math.max(0,num(v.potential,w)-w);
var k=F[0]+F[1]*room+(v.age<=23?F[2]:0)+(v.age>=32?F[3]:0);
return Math.max(1000,Math.round(wageFor(v,level)*Math.max(0.3,k)/1000)*1000);
}
function budgetFor(info,kind,div){
var M=TUNE.money,s=num(info&&info.strength,0.5);
if(kind==='franchise')return{cap:TUNE.auction.purse,fund:0};
if(kind==='national')return{cap:0,fund:0};
if(kind==='club'){var Cb=M.club;return{cap:Math.round((Cb.cap[0]+Cb.cap[1]*s)/5000)*5000,fund:Math.round((Cb.fund[0]+Cb.fund[1]*s)/1000)*1000};}


var dm={cap:divShare(div,TUNE.div.money.cap),fund:divShare(div,TUNE.div.money.fund)},FC=TUNE.fin.cap;

return{cap:Math.round((FC[0]+FC[1]*s)*dm.cap/10000)*10000,fund:Math.round((M.fund[0]+M.fund[1]*s)*dm.fund/5000)*5000};
}



var FIN_IN=['sponsor','gate','prize','sales'],FIN_OUT=['wages','fees','staff','works'];
function finOf(mgr,p){
if(!p|| !hasDyn(p))return null;
var f=p.fin;
if(!isObj(f)||f.s!==mgr.season){
var old=isObj(f)?f:null,hist=old&&Array.isArray(old.hist)?old.hist.filter(isObj):[];
if(old&&typeof old.s==='number'&&old.s<mgr.season)hist.push({s:old.s,in:finSum(old.in),out:finSum(old.out),bank:num(old.close,num(p.budget.fund,0))});
f=p.fin={s:mgr.season,in:{},out:{},red:0,g:0,open:num(p.budget.fund,0),hist:hist.slice(-TUNE.fin.keep)};
}
if(!isObj(f.in))f.in={};if(!isObj(f.out))f.out={};
return f;
}
function finSum(o){var s=0;for(var k in o)if(has(o,k))s+=num(o[k],0);return s;}
function finIn(mgr,p,key,v){var f=finOf(mgr,p);v=Math.round(num(v,0));if(!f|| !v)return 0;f.in[key]=num(f.in[key],0)+v;p.budget.fund=num(p.budget.fund,0)+v;return v;}
function finOut(mgr,p,key,v,paid){var f=finOf(mgr,p);v=Math.round(num(v,0));if(!f|| !v)return 0;f.out[key]=num(f.out[key],0)+v;if(!paid)p.budget.fund=num(p.budget.fund,0)-v;return v;}

function sponsorFor(mgr,p){
var F=TUNE.fin,info=teamInfo(p.ref)||{},s=num(info.strength,0.5);
var v=(F.sponsor[0]+F.sponsor[1]*s+F.rep*num(mgr.rep,0))*(p.kind==='club'?F.club:divShare(divLevel(mgr,p.ref),F.div2))*(1+trustOf(mgr,p));
return Math.round(v/1000)*1000;
}

function gateFor(mgr,p,fx){
var F=TUNE.fin,f=fansOf(mgr,p.ref),v=(F.gate[0]+F.gate[1]*f/100)*(fx&&fx.f==='TEST'?F.fc:1)*(fx&&fx.ko==='final'?F.final:1)*(p.kind==='club'?F.clubGate:1);
return Math.round(v/100)*100;
}

function seasonLeft(mgr,p){
var n=0,left=0;
(mgr.cur&&mgr.cur.fx?mgr.cur.fx:[]).forEach(function(f){var c=mgr.cur.comps[f.comp];if(!f.ko&&c&&c.type==='league'&&(f.a===p.ref||f.b===p.ref)){n++;if(!f.res)left++;}});
return n?left/n:1;
}

function finPayroll(mgr,p){return finOut(mgr,p,'wages',wageBill(mgr,p));}


function finMatch(mgr,p,fx){
var f=finOf(mgr,p);
if(!f)return null;
var out={gate:0,red:0};
if(fx.ko==='final'||(!fx.neutral&&fx.home===p.ref))out.gate=finIn(mgr,p,'gate',gateFor(mgr,p,fx));
if(num(p.budget.fund,0)<0&&num(f.red,0)<TUNE.fin.redMax){
var d=Math.min(TUNE.fin.red,TUNE.fin.redMax-num(f.red,0));
f.red=round1(num(f.red,0)+d);out.red=d;
p.board.confidence=clamp(round1(p.board.confidence-d),0,100);
if(!f.redSaid){f.redSaid=true;news(mgr,'warning',line((MD().FIN||{}).red,{team:p.name},mgr.id+':red:'+p.ref+mgr.season)||p.name+' are in the red. The board has noticed.');}
}
return out;
}

function finPrizes(mgr,p){
var F=TUNE.fin,total=0;
for(var k in mgr.cur.comps){
if(!has(mgr.cur.comps,k))continue;
var c=mgr.cur.comps[k];
if(c.type!=='league'||c.teams.indexOf(p.ref)<0)continue;
var tab=F.prize[c.compId]||F.prize.nt20,pos=0;
if(c.compId==='odc'){
var oPos=c.champion===p.ref?1:c.runnerUp===p.ref?2:mgr.cur.fx.some(function(f){return f.comp===k&&f.ko==='semi'&&(f.a===p.ref||f.b===p.ref);})?3:4;
total+=finIn(mgr,p,'prize',num(tab[oPos-1],0)*(p.kind==='club'?F.club:1));
continue;
}
standings(c).forEach(function(r){if(r.ref===p.ref)pos=r.pos;});
if(c.champion===p.ref)pos=1;else if(c.runnerUp===p.ref)pos=Math.min(pos||2,2);
var fin=c.champion===p.ref&&mgr.cur.fx.some(function(f){return f.comp===k&&f.ko==='final';});
var v=num(tab[pos-1],0)*(c.div===2?F.div2:1)+(fin?F.finalWon*(c.div===2?F.div2:1)*(p.kind==='club'?F.club:1):0);
total+=finIn(mgr,p,'prize',v);
}
return total;
}

function finView(mgr,p){
if(!p|| !hasDyn(p))return null;
var f=finOf(mgr,p),bill=wageBill(mgr,p),last=f.hist.length?f.hist[f.hist.length-1]:null,ins=[],outs=[];
FIN_IN.forEach(function(k){ins.push({key:k,v:num(f.in[k],0),text:money(num(f.in[k],0))});});
FIN_OUT.forEach(function(k){outs.push({key:k,v:num(f.out[k],0),text:money(num(f.out[k],0))});});
var bank=num(p.budget.fund,0),cap=num(p.budget.cap,0);
return{bank:bank,bankText:(bank<0?'\u2212':'')+money(Math.abs(bank)),red:bank<0,in:ins,out:outs,inTotal:finSum(f.in),outTotal:finSum(f.out),
net:finSum(f.in)-finSum(f.out),cap:cap,capText:money(cap),bill:bill,billText:money(bill),room:cap-bill,roomText:(cap-bill<0?'\u2212':'')+money(Math.abs(cap-bill)),
over:bill>cap,sponsorNext:sponsorFor(mgr,p),sponsorNextText:money(sponsorFor(mgr,p)),gateNext:gateFor(mgr,p,null),gateNextText:money(gateFor(mgr,p,null)),
last:last?{s:last.s,in:last.in,out:last.out,net:last.in-last.out,bank:last.bank}:null,season:mgr.season};
}


function salaryFor(info,kind,div){
var s=num(info&&info.strength,0.5),CS=TUNE.money.club.salary;
if(kind==='national')return 160000+Math.round(s*240000);
if(kind==='franchise')return 120000+Math.round(s*160000);
if(kind==='club')return CS[0]+Math.round(s*CS[1]);
return Math.round((40000+s*50000)*divShare(div,TUNE.div.money.salary));
}


var api=null;
function slot(){return slotNow;}
function useSlot(n){
n=Math.floor(Number(n));
if(!(n>=1&&n<=SLOT_N))return false;
slotNow=n;
lsSet(SLOT_KEY,String(n));
return true;
}


function healSlot(){
try{
if(rawGet(keysFor(slotNow).main)!==null)return slotNow;
var best=0,at= -1;
for(var n=1;n<=SLOT_N;n++){
var raw=rawGet(keysFor(n).main);
if(raw===null||raw===undefined||raw==='')continue;
var v=parse(raw),t=v&&typeof v.savedAt==='number'?v.savedAt:0;
if(t>at){at=t;best=n;}
}
if(best)useSlot(best);
}catch(e){}
return slotNow;
}
function looksLikeMgr(v){
return isObj(v)&&v.kind===KIND&&typeof v.id==='string'&&typeof v.nation==='string'&&Array.isArray(v.posts)&&typeof v.season==='number';
}

function migrate(o){
if(!looksLikeMgr(o))throw err('invalid','not a manager save');
if(typeof o.v!=='number'||o.v>VERSION)throw err('version','a save from a newer build');
if(!PD().nation(o.nation))throw err('invalid','unknown nation');
var m=o;



if(m.tplv!==1){
try{
var js=JSON.stringify(m);
(PD().FRANCHISES||[]).forEach(function(f){if(f.was)js=js.split('"tpl:'+f.was+'"').join('"tpl:'+f.id+'"');});
m=JSON.parse(js);
}catch(eT){m=o;}
m.tplv=1;
}
m.v=VERSION;

if(m.lgn!==1){try{if(typeof PD().renameLeagues==='function')PD().renameLeagues(m,m.nation,m.g==='f'?'f':'m');}catch(e){}m.lgn=1;}
m.season=Math.max(1,Math.floor(num(m.season,1)));
m.seq=Math.max(0,Math.floor(num(m.seq,0)));
m.seed=num(m.seed,hash(m.id))>>>0;
m.worldSeed=num(m.worldSeed,hash('mgr:world:'+m.seed))>>>0;
m.name=cleanName(m.name)||'D. Kettering';m.short=surname(m.name);
m.slot=m.slot>=1&&m.slot<=SLOT_N?m.slot:slotNow;
m.posts=m.posts.filter(function(p){return isObj(p)&&KINDS.indexOf(p.kind)>=0&& !!teamInfo(p.ref);});
m.posts.forEach(function(p){
p.board=isObj(p.board)?p.board:{};
p.board.confidence=clamp(num(p.board.confidence,TUNE.board.start),0,100);
p.board.objectives=Array.isArray(p.board.objectives)?p.board.objectives.filter(isObj):[];
p.budget=isObj(p.budget)?p.budget:budgetFor(teamInfo(p.ref),p.kind);
p.budget.cap=num(p.budget.cap,0);p.budget.fund=num(p.budget.fund,0);p.budget.signings=num(p.budget.signings,0);
p.since=num(p.since,1);p.until=num(p.until,m.season+1);
p.record=isObj(p.record)?p.record:{m:0,w:0,l:0,d:0,t:0};
p.auto= !!p.auto;
if(p.board.vote!==undefined&& !isObj(p.board.vote))delete p.board.vote;
});
m.contracts=isObj(m.contracts)?m.contracts:{};
m.tactics=isObj(m.tactics)?m.tactics:{};


if(m.homes!==undefined){
m.homes=isObj(m.homes)?m.homes:{};
for(var hk in m.homes)if(has(m.homes,hk)&&(typeof m.homes[hk]!=='string'|| !(TC.Grounds?TC.Grounds.isPremium(m.homes[hk]): /^[a-z]+$/.test(m.homes[hk]))))delete m.homes[hk];
}


if(m.prep!==undefined&& !(isObj(m.prep)&&typeof m.prep.k==='string'&&typeof m.prep.p==='string'&&(!TC.Pitch||TC.Pitch.PREPS[m.prep.p])))delete m.prep;

if(m.fields!==undefined)m.fields=MFd()?MFd().fix(m.fields):(Array.isArray(m.fields)?m.fields:[]);
for(var ref in m.tactics)if(has(m.tactics,ref))m.tactics[ref]=fixTactics(m.tactics[ref]);
m.posts.forEach(function(p){if(!m.tactics[p.ref])m.tactics[p.ref]=fixTactics(null);});
m.rep=clamp(num(m.rep,TUNE.rep.start),0,100);
m.record=isObj(m.record)?m.record:{m:0,w:0,l:0,d:0,t:0};
['m','w','l','d','t'].forEach(function(k){m.record[k]=Math.max(0,Math.floor(num(m.record[k],0)));});
m.trophies=Array.isArray(m.trophies)?m.trophies.filter(isObj):[];
m.history=Array.isArray(m.history)?m.history.filter(isObj):[];
m.news=Array.isArray(m.news)?m.news.filter(isObj).slice(0,NEWS_MAX):[];
m.feed=isObj(m.feed)?m.feed:{posts:[],seq:0};
m.feed.posts=Array.isArray(m.feed.posts)?m.feed.posts.filter(isObj).slice(0,FEED_MAX):[];
m.feed.seq=Math.max(0,Math.floor(num(m.feed.seq,0)));
if(m.lineMem!==undefined)m.lineMem=fixLineMem(m.lineMem);
seasonCall('fix',m);
rivalCall('fix',m);
chalCall('fix',m);
m.offers=Array.isArray(m.offers)?m.offers.filter(function(x){return isObj(x)&& !!teamInfo(x.ref);}):[];
m.youth=isObj(m.youth)?m.youth:{season:0,intake:[]};
m.dyn=fixDyn(m.dyn,m);
m.market=fixMarket(m.market);
m.legacy=fixLegacy(m.legacy);
m.book=fixBook(m.book,m);
m.youth.intake=Array.isArray(m.youth.intake)?m.youth.intake.filter(isObj):[];
m.over= !!m.over;

m.settings=isObj(m.settings)?m.settings:{};
m.settings.tactical=m.settings.tactical!==false;
m.settings.delegate=fixDelegate(m.settings.delegate);

m.tpl=isObj(m.tpl)?m.tpl:{book:{},last:null};
m.tpl.book=isObj(m.tpl.book)?m.tpl.book:{};
if(m.tpl.last!==null&& !isObj(m.tpl.last))m.tpl.last=null;

if(!isObj(m.cur)||m.cur.season!==m.season|| !isObj(m.cur.comps)|| !Array.isArray(m.cur.fx))throw err('invalid','no season');
m.cur.played=Array.isArray(m.cur.played)?m.cur.played:[];
m.cur.week=Math.max(0,num(m.cur.week,0));


m.div=fixDiv(m.div);
if(!m.div&&isObj(m.cur.comps.nt20)&& !m.cur.comps.nt20d2){m.cur.comps.nt20.div=1;if(isObj(m.cur.comps.fc))m.cur.comps.fc.div=1;}

m.inj=fixInj(m.inj);
m.mor=fixMor(m.mor);

var dz=fixDerby(m.derby);
if(dz)m.derby=dz;else delete m.derby;

if(m.story!==undefined){
if(!isObj(m.story))delete m.story;
else if(m.story.dec!==undefined&&m.story.dec!==null&& !(isObj(m.story.dec)&&Array.isArray(m.story.dec.log)))delete m.story.dec;
}
if(m.cur.pending&&(!isObj(m.cur.pending)||typeof m.cur.pending.k!=='string'))m.cur.pending=null;
dropStale(m);

if(m.cur.auction&& !auctionOk(m.cur.auction)){m.cur.auction=null;if(m.cur.pending&&m.cur.pending.kind==='auction')m.cur.pending=null;}
if(m.review!==null&& !isObj(m.review))m.review=null;
if(m.g!=='f'&&m.g!=='m')delete m.g;
if(TC.Pron)TC.Pron.boss(m);
return m;
}





function loadErr(e){
var m=String(e&&e.message!==undefined?(e.name?e.name+': ':'')+e.message:e).slice(0,90),at='';
try{var fr=String(e&&e.stack||'').split('\n')[1]||'';var mm= /at (\S+).*?([\w.-]+\.js):(\d+)/.exec(fr);if(mm)at=' @'+mm[1]+' '+mm[2]+':'+mm[3];}catch(e2){at='';}
return m+at;
}
function loadSay(info){
var line='Manager career load, slot '+info.slot+': '+info.status+(info.from?' from '+info.from:'')+' (save '+info.why+(info.err?': '+info.err:'')+')'+(info.others?'; copies '+info.others:'');
try{if(TC.ErrorLog&&typeof TC.ErrorLog.add==='function')TC.ErrorLog.add(line.slice(0,300),'saves');}catch(e){}
try{if(TC.Events&&typeof TC.Events.emit==='function')TC.Events.emit('mgr:loadfail',{slot:info.slot,status:info.status,from:info.from||null,why:info.why,err:info.err||null});}catch(e2){}
}
function keepAside(k,raw){
var was=parse(rawGet(k.corrupt));
if(looksLikeMgr(was)&& !looksLikeMgr(parse(raw)))return;
rawSet(k.corrupt,raw);
}
function load(){
if(savesLocked()){api.lastLoadInfo={status:'locked',slot:slotNow};return null;}
var k=keysFor(slotNow),raw=rawGet(k.main);
if(raw===null||raw===undefined){api.lastLoadInfo={status:'none',slot:slotNow};return null;}
var v=parse(raw),m=null,why='lost',said=raw==='TONK:BROKEN-CHUNKS'?'broken':v===undefined?'parse':'shape',err=null;
if(looksLikeMgr(v)){
try{m=migrate(v);}catch(e){m=null;why=e&&e.code==='version'?'newer':'lost';said='migrate';err=loadErr(e);}
}
if(m){
try{bindWorld(m,false);}catch(e){err=loadErr(e);}
if(worldOf(m)){api.lastLoadInfo={status:'ok',slot:slotNow};return m;}
why='world';said='world';
}
if(why==='newer'){api.lastLoadInfo={status:'newer',slot:slotNow};return null;}

keepAside(k,raw);
var others=[],from=null,got=null;
[['last',k.bak],['season',k.season]].forEach(function(x){
if(got)return;
var braw=rawGet(x[1]),b=parse(braw);
if(braw===null||braw===undefined)return;
if(!looksLikeMgr(b)){others.push(x[0]+' '+(braw==='TONK:BROKEN-CHUNKS'?'broken':b===undefined?'parse':'shape'));return;}
try{
var rb=migrate(b);
bindWorld(rb,false);
if(worldOf(rb)){got=rb;from=x[0];}else others.push(x[0]+' world');
}catch(e2){others.push(x[0]+' migrate '+loadErr(e2).slice(0,50));}
});
if(got){
rawSet(k.main,JSON.stringify(got));
api.lastLoadInfo={status:'restored',slot:slotNow,corruptKey:k.corrupt,from:from,why:said,err:err};
loadSay({slot:slotNow,status:'restored',from:from,why:said,err:err,others:others.join(', ')});
return got;
}
rawDel(k.main);
api.lastLoadInfo={status:why==='world'?'world':'lost',slot:slotNow,corruptKey:k.corrupt,why:said,err:err};
loadSay({slot:slotNow,status:api.lastLoadInfo.status,why:said,err:err,others:others.join(', ')});
return null;
}
var SAVEMARK=null;
function save(mgr){
if(!looksLikeMgr(mgr))return{ok:false,bytes:0};
if(savesLocked())return{ok:false,bytes:0,locked:true};
var k=keysFor(mgr.slot||slotNow),prev=rawGet(k.main),was=prev?parse(prev):null;
if(prev&&looksLikeMgr(was)){
rawSet(k.bak,prev);
if(was.id!==mgr.id)keepGone(was,'replaced');
}
mgr.savedAt=Date.now();
var world=saveWorld(mgr);
var json=JSON.stringify(mgr),ok=rawSet(k.main,json);
if(ok&&mgr.cur&&mgr.cur.week===0)rawSet(k.season,json);
var dropK=ok&&Object.prototype.hasOwnProperty.call(LIVE_DONE,k.live)?k.live:null,dropKey=dropK?LIVE_DONE[dropK]:null;
if(dropK)delete LIVE_DONE[dropK];


var mark=mgr.id+':'+(mgr.slot||slotNow)+':'+mgr.season+':'+(mgr.cur?mgr.cur.week:'')+':'+(mgr.record?mgr.record.m:'');
if(mark!==SAVEMARK){
SAVEMARK=mark;
try{if(TC.Saves&&typeof TC.Saves.flush==='function')TC.Saves.flush();}catch(e){}
}
if(dropK)liveDrop(dropK,dropKey);

if(ok){try{if(TC.Events&&typeof TC.Events.emit==='function')TC.Events.emit('mgr:save',mgr);}catch(eV){}}
return{ok:ok,bytes:json.length,world:world};
}
function remove(n){
var k=keysFor(n||slotNow),old=parse(rawGet(k.main));
var kept=false;
if(looksLikeMgr(old)){kept=keepGone(old,'deleted');bookForget(old);}
if(api)api.lastDeleteInfo={slot:n||slotNow,kept:kept};
[k.main,k.bak,k.season,k.live,k.world].forEach(rawDel);
return true;
}




function slotTeam(v,ref){
var P=PD(),m= /^(club|dom):(.+)$/.exec(String(ref||'')),lc=typeof v.lc==='string'?v.lc:null,name=null;
if(m&&m[1]==='club'&&P&&typeof P.clubBase==='function'){var b=P.clubBase(m[2],lc,v.g==='f'?'f':'m');name=b?b.name:null;}
else if(m&&m[1]==='dom'&&P&&typeof P.provBase==='function')name=P.provBase(m[2],lc);
if(!name){var t0=teamInfo0(ref);name=t0?t0.name:null;}
if(!name)return null;
if(m){try{var NP=TC.NamePack,pk=NP&&typeof NP.team==='function'?NP.team(ref):null;if(pk&&pk.name)name=String(pk.name);}catch(eP){}}
try{
var w=W0(),E=w&&w.career===v.id&&w.ed&&w.ed.t?w.ed.t[ref]:null;
if(E&&typeof E==='object'&&E.n)name=String(E.n);
}catch(e){}
return{name:name};
}

function slotCard(v){
if(!looksLikeMgr(v))return null;
var dom=null;
v.posts.forEach(function(p){if(!dom||p.kind==='domestic')dom=p;});
var ti=dom?slotTeam(v,dom.ref):null;
var card={id:v.id,name:v.name,nation:v.nation,season:v.season,team:ti?ti.name:null,posts:v.posts.length,
record:v.record||null,trophies:(v.trophies||[]).length,savedAt:v.savedAt||null,over: !!v.over};
if(v.s0)card.s0=v.s0;
if(v.retire&&typeof v.retire.pro==='string')card.pro=v.retire.pro;
return card;
}
function slots(){
var out=[];
for(var n=1;n<=SLOT_N;n++){
var card=slotCard(parse(rawGet(keysFor(n).main)));
out.push({n:n,active:n===slotNow,empty: !card&&rawGet(keysFor(n).main)===null,damaged: !card&&rawGet(keysFor(n).main)!==null,card:card});
}
return out;
}





function copies(n){
n=Math.floor(Number(n));
if(!(n>=1&&n<=SLOT_N))return null;
var k=keysFor(n),whyOf=function(raw,v){return raw==='TONK:BROKEN-CHUNKS'?'broken':v===undefined?'parse':'shape';};
var mainRaw=rawGet(k.main),mv=parse(mainRaw),now=slotCard(mv),seen=[mainRaw],out=[];
if(mainRaw==='')mainRaw=null;
[['last',k.bak],['season',k.season],['kept',k.corrupt]].forEach(function(x){
var raw=rawGet(x[1]);
if(raw===null||raw===undefined||raw===''||seen.indexOf(raw)>=0)return;
seen.push(raw);
var v=parse(raw),card=slotCard(v);
out.push({src:x[0],card:card,why:card?null:whyOf(raw,v),same: !!(card&&now&&card.id===now.id)});
});
return{n:n,active:n===slotNow,now:now,nowWhy:mainRaw!==null&&mainRaw!==undefined&& !now?whyOf(mainRaw,mv):null,copies:out};
}


function chairmanOf(ref){var C=MD().CHAIRMEN||['Mr D. Pettigrew'];return C[hash('chair:'+ref)%C.length];}


function expectFor(rank,n,div){
if(div===2)return rank<=TUNE.div.move?'Promotion':rank<=TUNE.div.move+1?'A promotion push':rank<=Math.ceil(n/2)?'The top half':'Off the bottom';
return rank<=1?'Win everything':rank<=2?'A final, at least':rank<=Math.ceil(n/2)?'The top half':div===1?'Stay up':'Stay out of trouble';
}

function teamsFor(nation){
var n=PD().nation(nation);
if(!n)return[];
var list=n.provinces.map(function(pv){return teamInfo('dom:'+pv.id);});
list.sort(function(a,b){return b.strength-a.strength||(a.ref<b.ref? -1:1);});
var dv=(n.second||[]).length?1:null;
return list.map(function(t,i){
var b=budgetFor(t,'domestic',dv);
return{ref:t.ref,id:t.id,name:t.name,short:t.short,code:t.code,kit:clone(t.kit),strength:t.strength,stars:clamp(Math.round(t.strength*6-1),1,5),
cap:b.cap,fund:b.fund,capText:money(b.cap),fundText:money(b.fund),expect:expectFor(i+1,list.length,dv),rank:i+1,div:dv,
ground:t.ground,chairman:chairmanOf(t.ref)};
});
}


function jobsFor(nation,g){

if(g!==undefined&&typeof PD().useWorld==='function')PD().useWorld(g==='f'?'f':'m');

if(typeof PD().useClubs==='function')PD().useClubs(PD().LOCAL_CLUBS&&PD().LOCAL_CLUBS[nation]?nation:null);
if(typeof PD().useLeague==='function')PD().useLeague(nation);
var n=PD().nation(nation);
if(!n)return null;
var card=function(ref,kind,rank,of,dv){
var t=teamInfo(ref),b=budgetFor(t,kind,dv);
return{ref:ref,kind:kind,name:t.name,short:t.short,kit:clone(t.kit),strength:t.strength,stars:clamp(Math.round(t.strength*6-1),1,5),rank:rank,div:dv||null,
rep:dv===2?TUNE.div.startRep:TUNE.jobs.startRep[kind],expect:expectFor(rank,of,dv),fund:b.fund,fundText:money(b.fund),ground:t.ground,chairman:chairmanOf(ref)};
};
var list=function(refs,kind,dv){var r=refs.slice().sort(function(a,b){return teamInfo(b).strength-teamInfo(a).strength||(a<b? -1:1);});return r.map(function(x,i){return card(x,kind,i+1,r.length,dv);});};
var two=(n.second||[]).map(function(pv){return'dom:'+pv.id;});
return{club:list(PD().CLUBS.map(function(c){return'club:'+c.id;}),'club'),domestic:list(n.provinces.map(function(pv){return'dom:'+pv.id;}),'domestic',two.length?1:null),
div2:list(two,'domestic',2),franchise:list(PD().FRANCHISES.map(function(f){return'tpl:'+f.id;}),'franchise'),national:[card('nat:'+n.code,'national',1,1)]};
}
function create(o){
o=o||{};
var W=Wd();
if(!W|| !SimM()|| !FMx())throw err('engine','TC.World, TC.Sim and TC.FullMatch are needed');
if(savesLocked())throw err('locked','the saves are not confirmed: restart to load them');
var n=PD().nation(String(o.nation||'').toUpperCase());
if(!n)throw err('nation','unknown nation');


var lc0=isObj(o.world)&&isObj(o.world.P)?(typeof o.world.lc==='string'?o.world.lc:null):(PD().LOCAL_CLUBS&&PD().LOCAL_CLUBS[n.code]?n.code:null);
if(typeof PD().useClubs==='function')PD().useClubs(lc0);
if(typeof PD().useLeague==='function')PD().useLeague(n.code);


var ref=String(o.team||''),start=o.start==='climb'?'climb':'any';
if(start==='climb'&&ref.indexOf('club:')!==0){
var cl=PD().CLUBS.slice().sort(function(a,b){return a.strength-b.strength||(a.id<b.id? -1:1);});
ref='club:'+cl[0].id;
}
if(ref.indexOf(':')<0)ref='dom:'+ref;
var info=teamInfo(ref),kind0=info?{club:'club',dom:'domestic',tpl:'franchise',nat:'national'}[info.kind]:null;
if(!info|| !kind0||(info.kind==='dom'&&info.nation!==n.code)||(info.kind==='nat'&&info.nation!==n.code))throw err('team','not a job for a coach from '+n.name);
var seed=(o.seed!==undefined&&o.seed!==null?Number(o.seed):hash(Date.now()+':'+Math.random()))>>>0;
var name=cleanName(o.name)||'D. Kettering',sl=o.slot>=1&&o.slot<=SLOT_N?Math.floor(o.slot):slotNow;


var carry=isObj(o.world)&&isObj(o.world.P)&&typeof o.world.v==='number'?o.world:null;
var s1=carry?Math.max(1,Math.floor(num(carry.season,0)))+1:1;
var mgr={
kind:KIND,v:VERSION,id:'mg'+seed.toString(36)+'s'+sl,slot:sl,start:start,
name:name,short:surname(name),nation:n.code,seed:seed,worldSeed:hash('mgr:world:'+seed)>>>0,
createdAt:num(o.createdAt,Date.now()),savedAt:null,season:s1,seq:0,
posts:[],contracts:{},tactics:{},rep:TUNE.rep.start,record:{m:0,w:0,l:0,d:0,t:0},
trophies:[],history:[],news:[],feed:{posts:[],seq:0},offers:[],youth:{season:0,intake:[]},cur:null,over:false,review:null,
tpl:{book:{},last:null},settings:{tactical:true},dyn:newDyn(),legacy:newLegacy(),book:null
};
mgr.book=newBook(mgr,0);
if(carry)mgr.s0=s1;
mgr.lgn=1;
mgr.tplv=1;
if(lc0)mgr.lc=lc0;


if(o.g==='f'||o.g==='m')mgr.g=o.g;
if(TC.Pron)TC.Pron.boss(mgr);


if(hasHook()){
if(!WB.hook){try{WB.prevKey=W.key();}catch(e){WB.prevKey=null;}}
W.useKey(keysFor(mgr.slot).world);WB.hook=true;
}
var w0=carry?carryWorld(carry,mgr):W.create({careerId:mgr.id,nation:n.code,season:1,seed:mgr.worldSeed,domestic:true,g:womenMgr(mgr)?'f':undefined,lc:lc0||undefined});
if(!w0)throw err('world','the world could not be built');
w0.dirty=true;

divInit(mgr);
sidesUp(mgr);


var cref=o.chal?chalCall('pre',mgr,o,ref):null,cinfo=cref&&cref!==ref?teamInfo(cref):null;
if(cinfo&&cinfo.kind===info.kind&&(cinfo.kind!=='dom'||cinfo.nation===n.code)){ref=cref;info=cinfo;}
mgr.rep=divisionOf(mgr,ref)===2?TUNE.div.startRep:num(TUNE.jobs.startRep[kind0],TUNE.rep.start);
hire(mgr,kind0,ref,{first:true});
if(o.chal)chalCall('hired',mgr,o,ref);
TIERSTART=ref;
try{planSeason(mgr);}finally{TIERSTART=null;}
youthIntake(mgr);
dynStart(mgr);
newMarket(mgr);
mgr.settings.delegate=fixDelegate(null);
var post=mgr.posts[0];
charterCall('create',mgr);
seasonCall('create',mgr);
news(mgr,'welcome',line(MD().WELCOME,{team:info.name,coach:mgr.short,ground:info.ground,chairman:post.chairman},mgr.id+':welcome')||('Welcome to '+info.name+'.'));
feedPost(mgr,'new_job',{team:info.name,coach:mgr.short,post:'head coach'});
return mgr;
}
function hire(mgr,kind,ref,o){
o=o||{};
var info=teamInfo(ref);
if(!info)return null;
var dv=kind==='domestic'?divLevel(mgr,ref):null;
var b=budgetFor(info,kind,dv),from=mgr.cur&&mgr.cur.ended?mgr.season+1:mgr.season;



if(kind==='domestic')mgr.posts.filter(function(x){return x.kind==='club';}).forEach(function(x){dynDrop(mgr,x.ref);mgr.history.push({season:mgr.season,kind:'left',post:'club',ref:x.ref,team:x.name,record:clone(x.record)});});
if(kind==='domestic')mgr.posts=mgr.posts.filter(function(x){return x.kind!=='club';});
var post={kind:kind,ref:ref,name:info.name,short:info.short,since:from,until:from+2,auto:false,salary:salaryFor(info,kind,dv),
chairman:chairmanOf(ref),board:{confidence:TUNE.board.start,objectives:[],statement:null,warned:false},
budget:{cap:b.cap,fund:b.fund,signings:0,spent:0},record:{m:0,w:0,l:0,d:0,t:0}};
mgr.posts=mgr.posts.filter(function(p){return p.kind!==kind;});
mgr.posts.push(post);
mgr.posts.sort(function(a,b){return KINDS.indexOf(a.kind)-KINDS.indexOf(b.kind);});

var J=TUNE.jobs,gap=Math.max(0,barOf(ref,kind,dv)-num(mgr.rep,0));
if(gap>0)post.board.confidence=clamp(round1(post.board.confidence-J.unknown*gap/10),30,100);

if(kind==='domestic'||kind==='club')rosterOf(ref).forEach(function(id){if(!mgr.contracts[id])mgr.contracts[id]=newContract(mgr,id,kind,true);});
else if(kind==='franchise')bookSync(mgr);


if(kind==='domestic'||kind==='club'){
post.budget.cap=Math.max(post.budget.cap,Math.round(wageBill(mgr,post)*TUNE.fin.capHire/10000)*10000);
var bill0=wageBill(mgr,post),sh0=mgr.cur&& !mgr.cur.ended?seasonLeft(mgr,post):1;
if(from===mgr.season&& !(mgr.cur&&mgr.cur.ended)){
finIn(mgr,post,'sponsor',Math.round(Math.max(sponsorFor(mgr,post),bill0)*sh0));
finOut(mgr,post,'wages',Math.round(bill0*sh0));
}
}
mgr.tactics[ref]=fixTactics(mgr.tactics[ref]||null);
formatsOf(post).forEach(function(fk){mgr.tactics[ref].xi[fk]=autoXI(mgr,ref,fk);});
if(hasDyn(post)&&mgr.dyn&&mgr.cur&& !mgr.cur.ended&& !o.first){dynPost(mgr,ref);secondPlan(mgr,ref);dynIntake(mgr,ref);}
if(!o.first){
news(mgr,'hired',line(MD().NEWS.hired,{coach:mgr.short,post:(MD().POSTS[kind]||{}).name||'coach',team:info.name},mgr.id+':hired:'+ref+mgr.season));
feedPost(mgr,'new_job',{team:info.name,coach:mgr.short,post:((MD().POSTS[kind]||{}).name||'coach').toLowerCase()});
}
return post;
}
function newContract(mgr,id,kind,start){
var v=pview(id);
return{until:mgr.season+(start?hash(mgr.id+':c:'+id)%3:1+hash(mgr.id+':c:'+id+mgr.season)%2),wage:wageFor(v,kind),since:mgr.season};
}
var KINDS=['club','domestic','franchise','national'];

function homeSide(p){return!!p&&(p.kind==='club'||p.kind==='domestic');}
function postsOf(mgr){return mgr.posts.slice();}
function postFor(mgr,ref){for(var i=0;i<mgr.posts.length;i++)if(mgr.posts[i].ref===ref)return mgr.posts[i];return null;}
function post(mgr,k){for(var i=0;i<mgr.posts.length;i++)if(mgr.posts[i].kind===k||mgr.posts[i].ref===k)return mgr.posts[i];return null;}
function formatsOf(post){return post.kind==='national'?['T20','ODI','TEST']:post.kind==='franchise'?['T20']:post.kind==='club'?['T10']:['T20','FC'];}
function formatKey(post,format){
if(format==='T10')return'T10';
if(!post)return fmtKey(format);
if(format==='TEST')return post.kind==='national'?'TEST':'FC';
if(format==='ODI')return'ODI';
return'T20';
}
function engineFormat(fk){return fk==='FC'||fk==='TEST'?'TEST':fk==='ODI'?'ODI':fk==='T10'?'T10':'T20';}









function domRefs(code){var n=PD().nation(code);return n?n.provinces.concat(n.second||[]).map(function(pv){return'dom:'+pv.id;}):[];}
function homeDiv(ref){var t=teamInfo(ref);return t&&t.kind==='dom'?(t.second?2:1):null;}



function fixDiv(d){
if(!isObj(d)|| !isObj(d.of))return null;
var out={v:2,code:String(d.code||''),since:Math.max(1,Math.floor(num(d.since,1))),of:{},fc:{},log:Array.isArray(d.log)?d.log.filter(isObj).slice(-40):[]};
for(var ref in d.of)if(has(d.of,ref)&&(d.of[ref]===1||d.of[ref]===2)&&teamInfo(ref))out.of[ref]=d.of[ref];
var src=isObj(d.fc)?d.fc:d.of;
for(var r2 in src)if(has(src,r2)&&(src[r2]===1||src[r2]===2)&&teamInfo(r2))out.fc[r2]=src[r2];
return out;
}


function divInit(mgr){
var n=PD().nation(mgr.nation);
if(!n|| !(n.second||[]).length)return null;
var D=mgr.div;
if(!isObj(D)|| !isObj(D.of)||D.code!==n.code)D=mgr.div={v:2,code:n.code,since:mgr.season,of:{},fc:{},log:[]};
if(!isObj(D.fc))D.fc={};
domRefs(n.code).forEach(function(ref){
if(D.of[ref]!==1&&D.of[ref]!==2)D.of[ref]=homeDiv(ref);
if(D.fc[ref]!==1&&D.fc[ref]!==2)D.fc[ref]=D.of[ref];
});
return D;
}

function sidesUp(mgr){
var W=Wd();
if(!W||typeof W.sides!=='function'|| !worldOf(mgr))return null;
try{return W.sides(domRefs(mgr.nation));}catch(e){return null;}
}


function divisionOf(mgr,ref,fmt){
var t=teamInfo(ref);
if(!t||t.kind!=='dom')return null;
var D=mgr&&mgr.div,m=isObj(D)?(fmt==='fc'&&isObj(D.fc)?D.fc:D.of):null;
if(isObj(m)&&(m[ref]===1||m[ref]===2))return m[ref];
if(isObj(D)&&isObj(D.of)&&(D.of[ref]===1||D.of[ref]===2))return D.of[ref];
return t.second?2:(PD().nation(t.nation)&&(PD().nation(t.nation).second||[]).length?1:null);
}


function divLevel(mgr,ref){
var a=divisionOf(mgr,ref),b=divisionOf(mgr,ref,'fc');
return a&&b?(a+b)/2:a||b||null;
}

function divShare(dv,full){var f=dv?clamp(dv-1,0,1):0;return 1-f*(1-full);}


function domComps(mgr,ref){
var cur=mgr.cur,out={t20:'nt20',fc:'fc',div:null,fcDiv:null};
if(!cur|| !cur.comps)return out;
for(var k in cur.comps){
if(!has(cur.comps,k))continue;
var c=cur.comps[k];
if(c.type!=='league'||c.teams.indexOf(ref)<0)continue;
if(c.compId==='nt20'){out.t20=k;out.div=c.div||null;}else if(c.compId==='fc'){out.fc=k;out.fcDiv=c.div||null;}
}
return out;
}

function barOf(ref,kind,dv){var b=num(TUNE.jobs.bar[kind],0);return kind==='domestic'&&dv>1?Math.round(b+(TUNE.div.bar-b)*clamp(dv-1,0,1)):b;}




function poolOf(mgr,ref,fk){
var p=postFor(mgr,ref);
if(!p||p.kind!=='national')return rosterOf(ref);
var code=ref.slice(4),w=W0(),N=w&&w.nat?w.nat[code]:null,ids=[],seen={};
var ok=function(id){return activeId(id)&&quitBits(id)!==7&& !(fk&&quitFk(id,fk));};
(N&&N.pool?N.pool:[]).forEach(function(id){if(!seen[id]&&ok(id)){seen[id]=1;ids.push(id);}});
var rest=[];
for(var id in w.P){var r=w.P[id];if(!seen[id]&&r.c===code&&r.q&&ok(id))rest.push(id);}
rest.sort(function(a,b){return worthOf(pview(b))-worthOf(pview(a))||(a<b? -1:1);});
rest.slice(0,12).forEach(function(id2){ids.push(id2);});
return ids;
}
function rowFor(mgr,id,ref){
var v=pview(id);
if(!v)return null;
var c=mgr?(String(ref||'').indexOf('tpl:')===0?bookContract(mgr,ref,id):mgr.contracts[id]):null,t=ref&&mgr?mgr.tactics[ref]:null,xi={};
var sc=mgr&&mgr.dyn?scoutReport(mgr,id):null;
if(t)for(var fk in t.xi)if(has(t.xi,fk))xi[fk]=t.xi[fk].indexOf(id)>=0;
return{id:id,name:v.name,short:v.short,role:v.role,style:v.style,bat:v.bat,arm:v.arm,age:v.age,ovr:worthOf(v),
bat10:Math.round(batOvr(v.ratings)),bowl10:Math.round(bowlOvr(v.ratings,v.style)),potential:null,stars:sc?sc.star:stars(v.potential),
scout:sc?{stars:sc.stars,confidence:sc.confidence,potential:sc.potential}:null,
form:v.form,keeper: !!v.keeper,star: !!v.star,real: !!v.real,nation:v.nation,team:v.team,teamName:v.teamName,franchise:v.franchiseName||null,
squadNat: !!v.squad,quit:quitList(id),contract:c?{until:c.until,wage:c.wage,wageText:money(c.wage),release: !!c.release,auction: !!c.auction,home: !!c.home}:null,xi:xi,look:v.look||null,
injury:injRow(injury(mgr,id)),
morale:mgr&&ref&&moodPost(postFor(mgr,ref))?moodRow(mgr,id,ref):null};
}
function squad(mgr,ref){
need(mgr);
var p=ref?postFor(mgr,ref):mgr.posts[0];
if(!p)return[];
var order={batter:0,allrounder_pace:1,allrounder_spin:1,pace:2,spin:2};
return poolOf(mgr,p.ref).map(function(id){return rowFor(mgr,id,p.ref);}).filter(Boolean).sort(function(a,b){
return(a.keeper?0.5:order[a.role])-(b.keeper?0.5:order[b.role])||b.ovr-a.ovr||(a.id<b.id? -1:1);
});
}
function player(mgr,id){
need(mgr);
var v=pview(id),W=Wd();
if(!v)return null;
var st={};
['T20','FC','T20I','ODI','Test'].forEach(function(f){var s=W.stats(id,f);if(s)st[f]=s;});
return{view:v,row:rowFor(mgr,id,mgr.posts[0]?mgr.posts[0].ref:null),stats:st};
}




function autoXI(mgr,ref,fk){
var all=poolOf(mgr,ref,fk),fit=all.filter(function(id){return!injury(mgr,id);});
var ids=fit.length>=11?fit:all,long=fk==='FC'||fk==='TEST',sc={},view={};
var hand=TUNE.assist.on&&hasDyn(postFor(mgr,ref));
ids.forEach(function(id){var v=pview(id);view[id]=v;sc[id]=worthOf(v)+0.1*(num(v.form,50)-50)+(hand?assistAdj(mgr,id,v).adj:0);});
var pool=ids.slice().sort(function(a,b){return sc[b]-sc[a]||(a<b? -1:1);}),xi=[];
function take(pred,n){for(var i=0;i<pool.length&&n>0;i++){var id=pool[i];if(xi.indexOf(id)<0&&pred(view[id])){xi.push(id);n--;}}}
take(function(v){return v.keeper;},1);
if(!xi.length)take(function(v){return v.role==='batter';},1);
var keeper=xi[0];
take(function(v){return v.role==='batter'&& !v.keeper;},long?5:4);
take(function(v){return isAR(v.role);},long?1:2);
take(function(v){return isSpinRole(v);},1);
take(function(v){return v.role==='pace';},3);
take(function(v){return bowlsRole(v.role);},11-xi.length);
take(function(){return true;},11-xi.length);
return orderXI(xi,keeper,view);
}


function assistAdj(mgr,id,v){
var A=TUNE.assist,out={adj:0,room:0,old:false,exp:false},age=num(v&&v.age,25);
if(age<=A.young){
var r=recOf(id),dp=null;
if(r){
var p=mgr.posts.filter(hasDyn)[0]||null;
dp=p?dynPost(mgr,p.ref):null;
var k=knowOf(mgr,id,dp),Sc=DY().scout,P=num(r.p,recWorth(r)),est=P+rngFor(mgr.id+':sb:'+id).normal(0,Sc.bias)*(1-k);
out.room=Math.max(0,est-recWorth(r));
if(out.room>A.room)out.adj+=Math.min(A.roomCap,(out.room-A.room)*A.roomK);
}
}
if(age>=A.old){out.old=true;out.adj-=A.oldK;}
var c=mgr.contracts?mgr.contracts[id]:null;
if(c&&age>=A.expAge&&num(c.until,99)<=mgr.season){out.exp=true;out.adj-=A.exp;}
return out;
}


function assistDiff(mgr,ref,fk,ids){
need(mgr);
if(!TUNE.assist.on|| !hasDyn(postFor(mgr,ref)))return[];
ids=(ids||xiFor(mgr,ref,fk)).slice();
var auto=autoXI(mgr,ref,fk),add=auto.filter(function(id){return ids.indexOf(id)<0;}),drop=ids.filter(function(id){return auto.indexOf(id)<0;});
var kind=function(v){return!v?'':v.keeper?'wk':v.role==='batter'?'bat':isAR(v.role)?'ar':'bowl';};
return add.map(function(id){
var v=pview(id),j= -1;
for(var i=0;i<drop.length&&j<0;i++)if(kind(pview(drop[i]))===kind(v))j=i;
if(j<0&&drop.length)j=0;
var out=j>=0?drop.splice(j,1)[0]:null,w=out?pview(out):null,a=assistAdj(mgr,id,v),b=w?assistAdj(mgr,out,w):null;
var gap=worthOf(v)-(w?worthOf(w):0),fg=num(v.form,50)-num(w&&w.form,50),why;
if(w&&injury(mgr,out))why=lastName(w)+' is injured';
else if(a.room>TUNE.assist.room&&gap<2)why=v.age+', and the scouts see more in him';
else if(b&&b.exp&&gap<2)why=lastName(w)+' is '+w.age+' and in the last year of his deal';
else if(b&&b.old&&gap<2)why=lastName(w)+' is '+w.age;
else if(gap>=1)why='the better player now';
else if(fg>=10)why='in better form';
else why='a better fit for the side';
return{id:id,out:out,text:'He would play '+lastName(v)+(w?' for '+lastName(w):'')+': '+why+'.'};
});
}
function orderXI(xi,keeper,view){
var order={batter:0,allrounder_pace:1,allrounder_spin:1,pace:2,spin:2},key={};
xi.forEach(function(id){var v=view[id]||pview(id);key[id]=(id===keeper?0.5:order[v.role])*1000-batOvr(v.ratings);});
return xi.slice().sort(function(a,b){return key[a]-key[b]||(a<b? -1:1);}).slice(0,11);
}




var ROLE_KEYS=['keeper','captain','twelfth'];
var FMT_WORD={T20:'T20 international',ODI:'one-day international',TEST:'Test',FC:'first-class'};
function storedRoles(mgr,ref,fk){var t=mgr.tactics[ref],r=t&&t.roles?t.roles[fk]:null;return isObj(r)?r:{};}
function capScore(v){return worthOf(v)+(num(v&&v.age,0)>28?3:0)+(v&&v.star?4:0);}
function autoKeeper(ids){
for(var i=0;i<ids.length;i++){var v=pview(ids[i]);if(v&&v.keeper)return ids[i];}
return ids.length?ids[Math.min(4,ids.length-1)]:null;
}
function autoCaptain(ids,keeper){
var best=null,bs= -Infinity;
ids.forEach(function(id){if(id===keeper)return;var s=capScore(pview(id));if(s>bs){bs=s;best=id;}});
return best||ids[0]||null;
}
function autoTwelfth(pool,ids){
var best=null,bs= -Infinity;
pool.forEach(function(id){
if(ids.indexOf(id)>=0)return;
var v=pview(id),s=v?worthOf(v)+0.1*(num(v.form,50)-50): -Infinity;
if(s>bs||(s===bs&&best!==null&&id<best)){bs=s;best=id;}
});
return best;
}

function resolveRoles(mgr,ref,fk,ids,roles,pool){
var st=storedRoles(mgr,ref,fk),out={set:{}};
pool=pool||poolOf(mgr,ref,fk);
ROLE_KEYS.forEach(function(k){
var v=isObj(roles)&&has(roles,k)?roles[k]:st[k];
v=v===null||v===undefined||v===''?null:String(v);
if(v&&(k==='twelfth'?ids.indexOf(v)>=0||pool.indexOf(v)<0:ids.indexOf(v)<0))v=null;
out[k]=v;out.set[k]= !!v;
});
if(!out.keeper)out.keeper=autoKeeper(ids);
if(!out.captain)out.captain=autoCaptain(ids,out.keeper);
if(!out.twelfth)out.twelfth=autoTwelfth(pool,ids);
return out;
}
function xiRoles(mgr,ref,fk){need(mgr);return resolveRoles(mgr,ref,fk,xiFor(mgr,ref,fk));}
function checkXI(mgr,ref,fk,ids,roles){
var A=MD().ASSISTANT||{},errors=[],warnings=[],pool=poolOf(mgr,ref),seen={},pf=postFor(mgr,ref),nat= !!(pf&&pf.kind==='national');
ids=Array.isArray(ids)?ids:[];
if(ids.length!==11)errors.push({code:'count',text:A.count||'Eleven players, please.'});
ids.forEach(function(id){
if(seen[id])errors.push({code:'dup',text:A.dup||'A player twice.',id:id});
seen[id]=1;
if(pool.indexOf(id)<0)errors.push({code:'unknown',text:A.unknown||'Not in the squad.',id:id});
else if(nat&&quitFk(id,fk)){var qv=pview(id);errors.push({code:'quit',text:fill(A.quit||'{player} has retired from {fmt} cricket.',{player:qv?qv.short:id,pron:qv,fmt:FMT_WORD[fk]||fk})||pron('{He} has retired from this format.',{pron:qv}),id:id});}
});

if(isObj(roles)){
var pick=function(k){return has(roles,k)&&roles[k]!==null&&roles[k]!==undefined&&roles[k]!==''?String(roles[k]):null;};
var kp=pick('keeper'),cp=pick('captain'),tw=pick('twelfth');
if(kp&&ids.indexOf(kp)<0)errors.push({code:'keeper',text:A.keeper_out||'The gloves go to someone in the XI. The pavilion is too far away.',id:kp});
if(cp&&ids.indexOf(cp)<0)errors.push({code:'captain',text:A.captain_out||'The armband goes to someone who is playing. It has been tried the other way.',id:cp});
if(tw&&(ids.indexOf(tw)>=0||pool.indexOf(tw)<0||(nat&&quitFk(tw,fk))))errors.push({code:'twelfth',text:A.twelfth_out||'The 12th man comes from the rest of the squad. He brings the drinks, not his bat.',id:tw});
}
if(errors.length)return{ok:false,errors:errors,warnings:warnings};
var vs=ids.map(pview),gloves=resolveRoles(mgr,ref,fk,ids,roles,pool).keeper,gi=ids.indexOf(gloves),gv=gi>=0?vs[gi]:null;
if(gv&& !gv.keeper)warnings.push({code:'keeper_part',text:fill(A.keeper_part||'{player} keeps wicket.',{player:gv.short,pron:gv})||'A batter keeps wicket.',id:gloves});
var bowlers=vs.filter(function(v){return bowlsRole(v.role);}).length,long=fk==='FC'||fk==='TEST';
if(bowlers<(long?4:5))warnings.push({code:'bowlers',text:fill(long?A.bowlers_fc:A.bowlers,{n:bowlers})||bowlers+' frontline bowlers.'});
if(!vs.some(isSpinRole))warnings.push({code:'spin',text:A.spin||'No spinner.'});
var bats=vs.filter(function(v){return v.role==='batter';}).length;
if(bats<(long?5:4))warnings.push({code:'batters',text:A.batters||'The batting is short.'});
ids.forEach(function(id,i){
var ov=workload(mgr,id);
if(ov>=TUNE.load.overs&&bowlsRole(vs[i].role))warnings.push({code:'workload',text:fill(A.workload||'{player}: {n} overs in a fortnight.',{player:vs[i].short,pron:vs[i],n:Math.round(ov)})||'A tired bowler.',id:id});
});
vs.forEach(function(v,i){if(num(v.form,50)<28)warnings.push({code:'form',text:fill(A.form||'{player} is out of form.',{player:v.short,pron:v})||'Out of form.',id:ids[i]});});

ids.forEach(function(id,i){
var J=injury(mgr,id),IWd=IW();
if(!J)return;
warnings.push({code:'injured',id:id,bat: !!J.bat,text:fill(J.bat?IWd.warnBat||'{player} can bat, not bowl.':IWd.warn||'{player} is injured.',{player:vs[i].short,pron:vs[i],kind:injWord(J),n:J.n,matches:mWord(J.n)})||vs[i].short+' is injured.'});
});

var MP=mgr&&isObj(mgr.mor)&&isObj(mgr.mor.p)?mgr.mor.p:null;
if(MP)pool.forEach(function(id){
var J=MP[id],v=J&&J.prom&&ids.indexOf(id)<0&& !injury(mgr,id)?pview(id):null;
if(!v)return;
warnings.push({code:'promise',id:id,text:fill(MW().warnPromise||'You promised {player} games: {got} of {need} so far, {left} {matches} to go.',{player:v.short,pron:v,got:J.prom.got,need:J.prom.need,left:J.prom.left,matches:mWord(J.prom.left)})||v.short+' was promised games.'});
});
return{ok:true,errors:errors,warnings:warnings};
}
function setXI(mgr,ref,fk,ids,roles){
need(mgr);
var p=postFor(mgr,ref);
if(!p)return{error:'post'};
if(formatsOf(p).indexOf(fk)<0)return{error:'format'};
var c=checkXI(mgr,ref,fk,ids,roles);
if(!c.ok)return{error:'invalid',errors:c.errors};
var t=mgr.tactics[ref],pool=poolOf(mgr,ref,fk);
t.xi[fk]=ids.slice();


t.roles=isObj(t.roles)?t.roles:{};
t.roles[fk]=keptRoles(storedRoles(mgr,ref,fk),roles,ids,pool);
return{ok:true,warnings:c.warnings,roles:resolveRoles(mgr,ref,fk,ids,null,pool)};
}

function keptRoles(st,roles,ids,pool){
var out={};
ROLE_KEYS.forEach(function(k){
var v=isObj(roles)&&has(roles,k)?roles[k]:st[k];
v=v===null||v===undefined||v===''?null:String(v);
if(v&& !(k==='twelfth'?ids.indexOf(v)<0&&pool.indexOf(v)>=0:ids.indexOf(v)>=0))v=null;
if(v)out[k]=v;
});
return out;
}


function xiFor(mgr,ref,fk){
var t=mgr.tactics[ref]||(mgr.tactics[ref]=fixTactics(null)),pool=poolOf(mgr,ref,fk);
var have=(t.xi[fk]||[]).filter(function(id,i,a){return pool.indexOf(id)>=0&&a.indexOf(id)===i;});
if(have.length===11)return have;
if(have.length){var tw=resolveRoles(mgr,ref,fk,have,null,pool).twelfth;if(tw&&have.indexOf(tw)<0)have.push(tw);}
var auto=autoXI(mgr,ref,fk);
for(var i=0;i<auto.length&&have.length<11;i++)if(have.indexOf(auto[i])<0)have.push(auto[i]);
t.xi[fk]=have.slice(0,11);
if(isObj(t.roles)&&t.roles[fk])t.roles[fk]=keptRoles(t.roles[fk],null,t.xi[fk],pool);
return t.xi[fk];
}


function freshPlan(){
var P=TC.ProCaptain&&TC.ProCaptain.PLAN?TC.ProCaptain.PLAN:null;
var base=P?clone(P):{toss:{T20:'auto',ODI:'auto',TEST:'auto',T10:'auto'},field:{pp:'auto',middle:'auto',death:'auto',test:'auto',tweak:[]},
bowl:{newBall:[],death:[],spin:'auto',self:'auto'},order:{policy:'auto',self:0},declare:'auto',review:'auto',followOn:'auto',prompts:true};
base.prompts=false;
return base;
}
var PLAN_OPTS={toss:['auto','bat','bowl'],field:['auto','attacking','standard','defensive'],fieldTest:['auto','test','test_old','attacking','standard','defensive'],
spin:['early','auto','late'],declare:['auto','attacking','safe'],review:['auto','bold','careful'],followOn:['auto','enforce','bat']};
function opts(){var O=TC.ProCaptain&&TC.ProCaptain.OPTIONS;return O||PLAN_OPTS;}
function fixPlan(pl){
var out=freshPlan(),O=opts();
if(!isObj(pl))return out;
var ok=function(v,list){return!!list&&list.indexOf(v)>=0;};
if(isObj(pl.toss))for(var f in out.toss)if(ok(pl.toss[f],O.toss))out.toss[f]=pl.toss[f];
if(isObj(pl.field)){
['pp','middle','death'].forEach(function(k){if(ok(pl.field[k],O.field))out.field[k]=pl.field[k];});
if(ok(pl.field.test,O.fieldTest))out.field.test=pl.field.test;
if(Array.isArray(pl.field.tweak)&&O.tweaks)out.field.tweak=pl.field.tweak.filter(function(x){return ok(x,O.tweaks);}).slice(0,2);
}
if(isObj(pl.bowl)){
['newBall','death'].forEach(function(k){if(Array.isArray(pl.bowl[k]))out.bowl[k]=pl.bowl[k].filter(function(x){return typeof x==='string'||typeof x==='number';}).map(String).slice(0,2);});
if(ok(pl.bowl.spin,O.spin))out.bowl.spin=pl.bowl.spin;
}
['declare','review','followOn'].forEach(function(k){if(ok(pl[k],O[k]))out[k]=pl[k];});
out.prompts=false;
return out;
}
function fixTactics(t){
t=isObj(t)?t:{};
var out={xi:{},plan:fixPlan(t.plan),bat:{def:0,ids:{}},bowl:{def:0,ids:{}},roles:{}};
if(isObj(t.xi))for(var fk in t.xi)if(has(t.xi,fk)&&Array.isArray(t.xi[fk]))out.xi[fk]=t.xi[fk].filter(function(x){return typeof x==='string';}).slice(0,11);

if(isObj(t.roles))for(var rf in t.roles){
if(!has(t.roles,rf)|| !isObj(t.roles[rf]))continue;
var R={};
ROLE_KEYS.forEach(function(k){var v=t.roles[rf][k];if(typeof v==='string'&&v)R[k]=v;});
out.roles[rf]=R;
}
['bat','bowl'].forEach(function(k){
var s=t[k];
if(!isObj(s))return;
if(isLevel(s.def))out[k].def=s.def;
if(isObj(s.ids))for(var id in s.ids)if(has(s.ids,id)&&isLevel(s.ids[id]))out[k].ids[id]=s.ids[id];
});

if(isObj(t.fields)){
var bf={};
FIELD_PHASES.forEach(function(k){if(typeof t.fields[k]==='string'&& /^[a-z0-9]{1,12}$/.test(t.fields[k]))bf[k]=t.fields[k];});
out.fields=bf;
}
return out;
}
function tactics(mgr,ref){
var p=ref?postFor(mgr,ref):mgr.posts[0];
return p?clone(mgr.tactics[p.ref]||fixTactics(null)):null;
}
function setTactic(mgr,ref,path,value){
var p=postFor(mgr,ref);
if(!p)return{error:'post'};
var t=mgr.tactics[ref]||(mgr.tactics[ref]=fixTactics(null)),parts=String(path||'').split('.');
if(parts[0]==='fields'){

if(FIELD_PHASES.indexOf(parts[1])<0)return{error:'path'};
if(value===null||value===undefined){if(t.fields)delete t.fields[parts[1]];return{ok:true};}
var sf=savedField(mgr,value),MFm=MFd();
if(!sf|| !MFm)return{error:'value'};
var ck=MFm.check(MFm.unpack(sf.p),MFm.rule({phase:parts[1],formats:formatsOf(p)}));
if(!ck.ok)return{error:'rules',errors:ck.errors,text:ck.errors[0].text};
var nf={},of=t.fields||{};
of[parts[1]]=sf.id;
FIELD_PHASES.forEach(function(k){if(of[k])nf[k]=of[k];});
t.fields=nf;
return{ok:true};
}
if(parts[0]==='bat'||parts[0]==='bowl'){
if(parts[1]==='def'){if(!isLevel(value))return{error:'level'};t[parts[0]].def=value;return{ok:true};}
if(!parts[1])return{error:'path'};
if(value===null||value===undefined){delete t[parts[0]].ids[parts[1]];return{ok:true};}
if(!isLevel(value))return{error:'level'};
t[parts[0]].ids[parts[1]]=value;
return{ok:true};
}
if(parts[0]==='plan'&&parts.length>=2){
var trial=clone(t.plan),o=trial;
for(var i=1;i<parts.length-1;i++){if(!isObj(o[parts[i]]))return{error:'path'};o=o[parts[i]];}
var leaf=parts[parts.length-1];
if(!has(o,leaf))return{error:'path'};
o[leaf]=value;
var fixed=fixPlan(trial);
if(JSON.stringify(getPath(fixed,parts.slice(1)))!==JSON.stringify(value))return{error:'value'};
t.plan=fixed;
return{ok:true,plan:clone(fixed)};
}
return{error:'path'};
}
function getPath(o,parts){for(var i=0;i<parts.length;i++){if(!o)return undefined;o=o[parts[i]];}return o;}


function roundRobin(teams,double){
var list=teams.slice(),n=list.length,rounds=[],r,i;
if(n%2){list.push(null);n++;}
for(r=0;r<n-1;r++){
var pairs=[];
for(i=0;i<n/2;i++){var a=list[i],b=list[n-1-i];if(a&&b)pairs.push(r%2?[b,a]:[a,b]);}
rounds.push(pairs);
list.splice(1,0,list.pop());
}
if(double)rounds=rounds.concat(rounds.map(function(ps){return ps.map(function(x){return[x[1],x[0]];});}));
return rounds;
}
function shuffled(list,rng){var a=list.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(rng()*(i+1)),x=a[i];a[i]=a[j];a[j]=x;}return a;}
function newRow(){return{p:0,w:0,l:0,t:0,d:0,nr:0,pts:0,rf:0,bf:0,ra:0,bb:0};}
function compName(mgr,comp){
var n=PD().nation(mgr.nation),c=PD().COMPETITIONS[comp.compId]||{};
var dv=comp.div?', Division '+comp.div:'';
if(comp.compId==='nt20')return n.name+' T20 Championship'+dv;
if(comp.compId==='fc')return n.name+' First-Class Championship'+dv;
if(comp.compId==='odc')return n.name+' One-Day Cup';
if(comp.type==='series')return(c.short||c.name||'Series')+' series v '+PD().nation(comp.opp).name;
if(comp.type==='event'){var R=TC.Tourney,d=R&&R.def?R.def(comp.compId):null;return d?d.name:c.name||'Event';}
return c.name||comp.key;
}


function natTests(code,season){
var W=Wd();
if(W&&typeof W.hasTests==='function'&&typeof W.isActive==='function'&&W.isActive()){try{return!!W.hasTests(code,season);}catch(e){}}
var n=PD().nation(code);
return!!(n&&n.testNation);
}
function seriesOpponents(mgr,season){
var others=PD().NATION_CODES.filter(function(c){return c!==mgr.nation;}),rng=rngFor(mgr.id+':series:'+season),out=[];
while(out.length<4){var c=others[Math.floor(rng()*others.length)];if(out.indexOf(c)<0)out.push(c);}


if(natTests(mgr.nation,season)&& !natTests(out[3],season)){
var tn=others.filter(function(x){return out.indexOf(x)<0&&natTests(x,season);});
if(tn.length)out[3]=tn[Math.floor(rng()*tn.length)%tn.length];
}


var cl=derbyOf('nat:'+mgr.nation),rc=cl?cl.ref.slice(4):null,at=rc?out.indexOf(rc): -1,plan=rc&&others.indexOf(rc)>=0?classicPlan(mgr,season):null;
if(plan&&plan.on){
if(at<0)out[plan.slot]=rc;else if(at!==plan.slot){out[at]=out[plan.slot];out[plan.slot]=rc;}
dbOf(mgr).cl={s:season,k:plan.k};
}else if(at>=0){
var spare=others.filter(function(c2){return c2!==rc&&out.indexOf(c2)<0;});
if(spare.length)out[at]=spare[Math.floor(rng()*spare.length)%spare.length];
}
return out;
}




function classicPlan(mgr,s){
var D=mgr.derby,C=D&&isObj(D.cl)&&num(D.cl.s,null)!==null?D.cl:null,last=Math.max(C?C.s:0,classicLast(mgr)),np=post(mgr,'national');
if(C&&C.s===s&&num(C.k,null)!==null){var k0=((Math.round(C.k)%3)+3)%3;return{on:true,k:k0,slot:[3,1,0][k0]};}
var on= !last||s-last>=TUNE.derby.classic|| !!(np&&np.ref==='nat:'+mgr.nation&&last<num(np.since,0));
var k=C&&num(C.k,null)!==null?((Math.round(C.k)+1)%3+3)%3:Math.floor((Math.max(1,s)-1)/Math.max(1,TUNE.derby.classic))%3;
return{on:on,k:k,slot:[3,1,0][k]};
}

function classicLast(mgr){
var nd=derbyOf('nat:'+mgr.nation),L=nd&&mgr.derby&&isObj(mgr.derby.log)?mgr.derby.log[pairKey('nat:'+mgr.nation,nd.ref)]:null,s=0;
(Array.isArray(L)?L:[]).forEach(function(e){if(Array.isArray(e)&&num(e[0],0)>s)s=num(e[0],0);});
return s;
}
function rankedCodes(format){
var W=Wd();
if(W&&typeof W.teamRankings==='function'){try{var r=W.teamRankings(format);if(r&&r.length)return r.map(function(x){return x.code;});}catch(e){}}
return PD().NATIONS.slice().sort(function(a,b){return b.strength-a.strength||(a.code<b.code? -1:1);}).map(function(n){return n.code;});
}
function worldWeeks(win){var W=Wd();return W&&W.WEEKS&&W.WEEKS[win]?W.WEEKS[win]:win==='tcf'?[41,41]:[42,47];}


function planSeason(mgr){
var s=mgr.season,nat=PD().nation(mgr.nation),K=TUNE.weeks,seed=mgr.id+':'+s;
var provs=nat.provinces.map(function(pv){return'dom:'+pv.id;}),frs=PD().FRANCHISES.map(function(f){return'tpl:'+f.id;});
var opps=seriesOpponents(mgr,s),comps={},fx=[],R0=TC.Tourney;



var CP=TC.Comp&&typeof TC.Comp.playoff==='function'?TC.Comp:null;
function league(key,compId,teams,dbl,rounds,weekOf,ko,format,level,days){
var sched=roundRobin(shuffled(teams,rngFor(seed+':'+key)),dbl);
if(rounds)sched=sched.slice(0,rounds);
var tb={};
teams.forEach(function(t){tb[t]=newRow();});
var fmtP=CP&&ko&&PD().COMPETITIONS[compId]&&(compId==='tpl'||compId==='nt20')?PD().COMPETITIONS[compId].playoff:null,P=fmtP?CP.playoff(fmtP):null;
comps[key]={key:key,type:'league',compId:compId,format:format,level:level,days:days||null,teams:teams.slice(),table:tb,
rounds:sched.length,ko:P?{fmt:fmtP,days:P.days,stages:P.days.map(function(d){return d[0];}),si:0,made:{},res:{}}:ko?{stages:ko.slice(),si:0,made:{}}:null,
champion:null,runnerUp:null,done:false};
if(CP)comps[key].tz=1;


if(compId==='fc'&&TC.Comp&&TC.Comp.fcPoints&&PD().fcPointsOn&&PD().fcPointsOn(nat.code))comps[key].fcp=1;
sched.forEach(function(pairs,r){
pairs.forEach(function(pr,i){
fx.push({k:key+':r'+r+':'+i,comp:key,r:r,w:weekOf(r),a:pr[0],b:pr[1],home:pr[0],f:format,l:level,d:days||null,ko:null,
stage:'Round '+(r+1)+' of '+sched.length,res:null});
});
});
}
league('spl','spl',PD().CLUBS.map(function(c){return'club:'+c.id;}),true,0,function(r){return K.spl+r;},['final'],'T10','club');



var D=divInit(mgr),all=domRefs(nat.code),inDiv=function(m,n){return all.filter(function(r){return m[r]===n;});};
var d1=D?inDiv(D.of,1):provs,d2=D?inDiv(D.of,2):[],f1=D?inDiv(D.fc,1):provs,f2=D?inDiv(D.fc,2):[];
if(D)sidesUp(mgr);
var t20wk=function(n){var half=(n%2?n:n-1);return function(r){return r<half?K.nt20a+r:K.nt20b+(r-half);};};
league('nt20','nt20',d1,true,0,t20wk(d1.length),['final'],'T20','domestic');


league('fc','fc',f1,false,0,function(r){return K.fc+r;},null,'TEST','domestic',4);
if(d2.length>=2){
comps.nt20.div=1;
league('nt20d2','nt20',d2,true,0,t20wk(d2.length),['final'],'T20','domestic');
comps.nt20d2.div=2;
}
if(f2.length>=2){
comps.fc.div=1;
league('fcd2','fc',f2,false,0,function(r){return K.fc+r;},null,'TEST','domestic',4);
comps.fcd2.div=2;
}

league('tpl','tpl',frs,false,num(PD().COMPETITIONS.tpl.rounds,7),function(r){return K.tpl+r;},['semi','final'],'T20','franchise');



if(CP&&TUNE.cups.odc&&all.length>=4){
var ot=shuffled(all,rngFor(seed+':odc')),half=Math.ceil(ot.length/2),gs=[ot.slice(0,half),ot.slice(half)];
var grr=gs.map(function(g){return roundRobin(g,false);}),nR=Math.max(grr[0].length,grr[1].length),Po=CP.playoff('semis'),otb={};
ot.forEach(function(t){otb[t]=newRow();});
comps.odc={key:'odc',type:'league',compId:'odc',format:'ODI',level:'domestic',days:null,teams:ot.slice(),groups:gs,table:otb,rounds:nR,
ko:{fmt:'semis',days:Po.days,stages:Po.days.map(function(d0){return d0[0];}),si:0,made:{},res:{}},champion:null,runnerUp:null,done:false,tz:1};
grr.forEach(function(rr,g){
rr.forEach(function(pairs,r){
pairs.forEach(function(pr,i){
fx.push({k:'odc:r'+r+':'+g+i,comp:'odc',r:r,w:K.odc+r,a:pr[0],b:pr[1],home:pr[0],f:'ODI',l:'domestic',d:null,ko:null,
stage:'Group '+'AB'.charAt(g)+' · Round '+(r+1)+' of '+rr.length,res:null});
});
});
});
}
function series(key,compId,opp,home,week){
var c=PD().COMPETITIONS[compId],games=compId==='test'?(womenMgr(mgr)?1:3):3,mine='nat:'+mgr.nation,them='nat:'+opp;
comps[key]={key:key,type:'series',compId:compId,opp:opp,home:home,games:games,results:[],format:c.format,done:false};
for(var g=0;g<games;g++){
fx.push({k:key+':g'+g,comp:key,r:g,w:week+g,a:home?mine:them,b:home?them:mine,home:home?mine:them,f:c.format,l:'international',
d:c.format==='TEST'?5:null,ko:null,stage:ordinal(g+1)+' '+(compId==='odi'?'ODI':compId==='test'?'Test':'T20I'),res:null});
}
}




var ccDefs=R0&&CP&&TUNE.cups.cc&& !womenMgr(mgr)&&typeof R0.forSeason==='function'?R0.forSeason(s).filter(function(d0){return!!d0.region;}):[],ccMine=null,ccTeams=[];
if(ccDefs.length){
var myCup=typeof R0.cupOf==='function'?R0.cupOf(mgr.nation):null;
ccDefs.forEach(function(d0){
if(d0.id!==myCup)return;
var cw=ccWide(mgr)?'wide':'tight';
var q0=R0.qualify(d0,rankedCodes(d0.format),s),T0=q0?R0.create(d0.alt?d0:d0.id,{season:s,teams:q0.teams,host:q0.host,seed:hash(mgr.id+':ev:'+d0.id+':'+s),weeks:ccWeeks(cw,d0.window)}):null;
if(!T0)return;
var key0='cont';
comps[key0]={key:key0,type:'event',compId:d0.id,t:T0,format:T0.format,champion:null,done:false,cw:cw};
ccTeams=ccTeams.concat(T0.teams.map(function(r0){return String(r0).split(':')[1];}));
if(key0==='cont')ccMine=comps[key0];
});
}
if(!ccMine)series('s1','t20i',opps[0],true,K.intl1);

series('s4',natTests(mgr.nation,s)&&natTests(opps[3],s)?'test':'odi',opps[3],s%2===1,K.test);
series('s2','odi',opps[1],false,K.intl2);

var R=R0,ev=null;
if(R&&typeof R.mainFor==='function'){

var d=R.mainFor(s),Wf=Wd(),fl=null;
if(d&&d.fill&&typeof R.fillFor==='function'&&Wf&&typeof Wf.events==='function'){try{fl=R.fillFor(d,Wf.events().history,s);}catch(eF){fl=null;}}
var q=d?R.qualify(d,rankedCodes(d.format),s,fl):null;
var T=q?R.create(d.id,{season:s,teams:q.teams,host:q.host,seed:hash(mgr.id+':ev:'+d.id+':'+s),weeks:worldWeeks(d.window)}):null;
if(T){ev=T;comps.wc={key:'wc',type:'event',compId:d.id,t:T,format:T.format,champion:null,done:false};}
if(!womenMgr(mgr)&&R.forSeason(s).some(function(x){return x.id==='tcfinal';}))comps.tcf={key:'tcf',type:'event',compId:'tcfinal',t:null,format:'TEST',week:K.tcf,champion:null,done:false};
}
if(!ev)series('s3','t20i',opps[2],true,K.intl3);
fx.sort(function(x,y){return x.w-y.w;});
mgr.cur={season:s,week:0,comps:comps,fx:fx,pending:null,done:false,ended:false,played:[],aggStats:{},pred:predictions(comps)};

var W=Wd();
if(W&&worldOf(mgr)){
var evTeams=ev?ev.teams.map(function(r){return String(r).split(':')[1];}):null;


W.newSeason({season:s,nation:mgr.nation,opps:{intl1:ccMine?null:opps[0],test:opps[3],intl2:opps[1],intl3:ev?null:opps[2]},wc: !!ev,evTeams:evTeams,layout:2,draft:false,
t2:CP?1:0,ccTeams:ccTeams.length?ccTeams:undefined});
}
mgr.posts.forEach(function(p){setObjectives(mgr,p);});
news(mgr,'season',line(MD().NEWS.season,{season:s},mgr.id+':season:'+s)||'Season '+s+'.');
return mgr.cur;
}


function ccWide(mgr){return!!post(mgr,'national')&& !mgr.posts.some(homeSide);}
function ccWeeks(cw,win){var K=TUNE.weeks.cc;return cw==='wide'&&Array.isArray(K)?K.slice():worldWeeks(win||'intl1');}



function ccFit(mgr){
var cur=mgr.cur,c=cur&& !cur.ended?cur.comps.cont:null,T=c&&c.t;
if(!T|| !c.cw||c.done|| !Array.isArray(T.fx)|| !T.fx.length)return false;
var want=ccWide(mgr)?'wide':'tight';
if(c.cw===want)return false;
var W2=ccWeeks(want),w0=W2[0],w1=W2[1],last=0;
if(want==='wide'&&(T.fx.some(function(f){return!!f.res;})||num(cur.week,0)>=w0))return false;
T.fx.forEach(function(f){last=Math.max(last,num(f.day,0));});
var span=Math.max(w0,w1-1);
T.fx.forEach(function(f){
if(f.res)return;
var d=num(f.day,0),w=d===last?w1:w0+(last<=1?0:Math.floor(d*(span-w0+1)/last));
f.w=Math.max(Math.min(w1,w),num(cur.week,0));
});
c.cw=want;
return true;
}

function predictions(comps){
var out={};
for(var k in comps){
if(!has(comps,k)||comps[k].type!=='league'||Array.isArray(comps[k].groups))continue;
var c=comps[k],r={};
c.teams.forEach(function(t){r[t]=squadRating(t);});
var list=c.teams.slice().sort(function(a,b){return r[b]-r[a]||(a<b? -1:1);}),m={};
list.forEach(function(t,i){m[t]=i+1;});
out[k]=m;
}
return out;
}
function fxByKey(cur,k){for(var i=0;i<cur.fx.length;i++)if(cur.fx[i].k===k)return cur.fx[i];return null;}
function isMine(mgr,fx){return!!(postFor(mgr,fx.a)||postFor(mgr,fx.b));}
function standings(comp){
var rows=Object.keys(comp.table).map(function(ref){
var r=comp.table[ref],nrr=(r.bf?r.rf*6/r.bf:0)-(r.bb?r.ra*6/r.bb:0);
return{ref:ref,p:r.p,w:r.w,l:r.l,t:r.t,d:r.d,nr:r.nr,pts:r.pts,nrr:round2(nrr)};
});


if(comp.tz&&TC.Comp&&typeof TC.Comp.order==='function'){
rows.forEach(function(r){r.seed=comp.teams.indexOf(r.ref);});
TC.Comp.order(rows);
rows.forEach(function(r,i){r.pos=i+1;delete r.seed;});
return rows;
}
rows.sort(function(a,b){return b.pts-a.pts||b.nrr-a.nrr||b.w-a.w||(hash(comp.key+a.ref)-hash(comp.key+b.ref));});
rows.forEach(function(r,i){r.pos=i+1;});
return rows;
}
function leagueDone(mgr,comp){return!mgr.cur.fx.some(function(f){return f.comp===comp.key&& !f.ko&& !f.res;});}

function settle(mgr){
var cur=mgr.cur,K=TUNE.weeks;
for(var key in cur.comps){
if(!has(cur.comps,key))continue;
var c=cur.comps[key];
if(c.done)continue;
if(c.type==='league'){
if(!leagueDone(mgr,c))continue;
if(!c.ko){var st=standings(c);c.champion=st[0].ref;c.runnerUp=st[1]?st[1].ref:null;c.done=true;champions(mgr,c);continue;}
if(c.ko.fmt&&TC.Comp){koDay(mgr,c);continue;}
var stage=c.ko.stages[c.ko.si];
if(!stage){c.done=true;continue;}
if(c.ko.made[stage]){
var kos=cur.fx.filter(function(f){return f.comp===key&&f.ko===stage;});
if(kos.every(function(f){return!!f.res;})){
c.ko.si++;
if(c.ko.si>=c.ko.stages.length){
var fin=kos[0];
c.champion=fin.res.w;c.runnerUp=fin.res.w===fin.a?fin.b:fin.a;c.done=true;champions(mgr,c);
}
}
continue;
}
var s2=standings(c),pairs,prev=c.ko.si>0?c.ko.stages[c.ko.si-1]:null;
if(prev){
var won=cur.fx.filter(function(f){return f.comp===key&&f.ko===prev;}).map(function(f){return f.res.w;});
pairs=[[won[0],won[1]]];
}else if(stage==='semi')pairs=[[s2[0].ref,s2[3].ref],[s2[1].ref,s2[2].ref]];
else pairs=[[s2[0].ref,s2[1].ref]];
var wk=c.compId==='nt20'?K.nt20f:key==='spl'?K.splf:stage==='semi'?K.tplSemi:K.tplFinal;
pairs.forEach(function(pr,i){
cur.fx.push({k:key+':'+stage+':'+i,comp:key,r:null,w:wk,a:pr[0],b:pr[1],home:stage==='final'?null:pr[0],f:c.format,l:c.level,d:null,ko:stage,
stage:(PD().STAGE_NAMES&&PD().STAGE_NAMES[stage])||stage,res:null,neutral:stage==='final'});
});
c.ko.made[stage]=true;
cur.fx.sort(function(x,y){return x.w-y.w;});
}else if(c.type==='series'){
if(c.results.length>=c.games){c.done=true;seriesDone(mgr,c);}
}else if(c.type==='event'){
if(c.t&&c.t.done&& !c.done)eventDone(mgr,c);
}
}
}




function koDay(mgr,c){
var cur=mgr.cur,K=TUNE.weeks,ko=c.ko,CP=TC.Comp,P=CP.playoff(ko.fmt),dkey='d'+ko.si;
if(!ko.res)ko.res={};
if(ko.si>=P.days.length){c.done=true;return;}
if(ko.made[dkey]){
var kos=cur.fx.filter(function(f){return f.comp===c.key&&f.kd===ko.si;});
if(!kos.every(function(f){return!!f.res;}))return;
kos.forEach(function(f){ko.res[f.kid]={w:f.res.w,l:f.res.w===f.a?f.b:f.a};});
ko.si++;
if(ko.si>=P.days.length){
var fin=ko.res.f||{};
c.champion=fin.w||null;c.runnerUp=fin.l||null;c.done=true;
if(c.champion)champions(mgr,c);
}
return;
}
var st=standings(c),place=function(n){return st[n-1]?st[n-1].ref:null;};

if(Array.isArray(c.groups)&&c.groups.length===2){
var gp=c.groups.map(function(g){return st.filter(function(r){return g.indexOf(r.ref)>=0;});});
place=function(n){var x=[gp[0][0],gp[1][0],gp[0][1],gp[1][1]][n-1];return x?x.ref:null;};
}
P.days[ko.si].forEach(function(id){
var m=P.m[id],sd=CP.sides(ko.fmt,id,place,ko.res);
var wk=c.compId==='nt20'?K.nt20f:c.compId==='odc'?odcKoWeek(cur,c)+(m.st==='final'?1:0):m.st==='q1'||m.st==='elim'?K.tplSemi:K.tplFinal;
cur.fx.push({k:c.key+':'+id,comp:c.key,r:null,w:wk,a:sd[0],b:sd[1],home:m.st==='final'?null:sd[0],f:c.format,l:c.level,d:null,
ko:m.st,kd:ko.si,kid:id,stage:(PD().STAGE_NAMES&&PD().STAGE_NAMES[m.st])||CP.stageName(m.st),res:null,neutral:m.st==='final'});
});
ko.made[dkey]=true;
cur.fx.sort(function(x,y){return x.w-y.w;});
}


function odcKoWeek(cur,c){
var last=0;
cur.fx.forEach(function(f){if(f.comp===c.key&& !f.ko&&num(f.w,0)>last)last=num(f.w,0);});
return last?last+1:num(TUNE.weeks.odc,1)+num(c.rounds,5);
}

function nextFx(mgr){
var cur=mgr.cur,best=null;
for(var i=0;i<cur.fx.length;i++){var f=cur.fx[i];if(!f.res&&f.a&&f.b){best=f;break;}}
var R=TC.Tourney;
for(var key in cur.comps){
if(!has(cur.comps,key))continue;
var c=cur.comps[key];
if(c.type!=='event'||c.done)continue;
if(!c.t&&c.compId==='tcfinal'){
var wk=num(c.week,41);
if(best&&best.w<wk)continue;
makeTcFinal(mgr,c);
if(!c.t){c.done=true;continue;}
}
if(!c.t|| !R)continue;
var list=R.ready(c.t);
if(!list.length)continue;
var e=list[0];
if(!best||e.w<best.w)best=eventFx(mgr,c,e);
}
return best;
}
function eventFx(mgr,c,f){
var R=TC.Tourney,T=c.t,st=T.stages[f.s]||{},ko=st.kind==='ko'?st.id:null;
return{k:'ev:'+c.key+':'+f.k,comp:c.key,ev:f.k,r:f.r,w:f.w,a:f.a,b:f.b,home:T.host?'nat:'+T.host:null,f:T.format,l:'international',
d:T.format==='TEST'?5:null,ko:ko,stage:R&&R.label?R.label(T,f):ko||'Group',res:null,neutral: !T.host||ko==='final'};
}
function makeTcFinal(mgr,c){
var R=TC.Tourney,W=Wd(),tc=null;
if(!R|| !W||typeof W.testChampionship!=='function')return;
try{tc=W.testChampionship();}catch(e){tc=null;}
var fin=tc&&tc.finalists&&tc.finalists.length>=2?tc.finalists:null;
if(!fin)return;

try{if(typeof W.tcDrawn==='function')W.tcDrawn(['nat:'+fin[0],'nat:'+fin[1]]);}catch(e){}
c.t=R.create('tcfinal',{season:mgr.season,teams:['nat:'+fin[0],'nat:'+fin[1]],host:null,seed:hash(mgr.id+':ev:tcfinal:'+mgr.season),weeks:worldWeeks('tcf')});
}
function worldTo(mgr,week){
var W=Wd();
if(!W|| !worldOf(mgr))return;
try{W.advanceTo(clamp(week,0,num(W.SEASON_WEEKS,47)));}catch(e){}
}

function advance(mgr){
var cur=mgr.cur;
if(!cur||cur.done)return null;
dropStale(mgr);
if(cur.pending){
if(cur.pending.kind!=='auction')return cur.pending;
if(cur.auction&&cur.auction.human&&postFor(mgr,cur.auction.human))return cur.pending;
cur.pending=null;
}
for(var guard=0;guard<3000;guard++){
settle(mgr);
var fx=nextFx(mgr);


if(auctionDue(mgr,fx)){
worldTo(mgr,AC().week);
cur.week=Math.max(cur.week,AC().week);
if(!cur.auction)cur.auction=openAuction(mgr);
if(cur.auction.human&&postFor(mgr,cur.auction.human)&& !postFor(mgr,cur.auction.human).auto){
cur.pending={k:'auction:'+mgr.season,kind:'auction',comp:'tpl',w:AC().week,a:null,b:null,f:'T20',stage:'Auction day'};
return cur.pending;
}
if(cur.auction.human&&postFor(mgr,cur.auction.human))cur.auction.auto=true;
auctionRunAll(mgr);
continue;
}
if(!fx){cur.done=true;worldTo(mgr,47);settle(mgr);secondUpTo(mgr,99);return null;}
worldTo(mgr,fx.w);
secondUpTo(mgr,fx.w);
marketMidSeason(mgr);
cur.week=Math.max(cur.week,fx.w);
if(isMine(mgr,fx)){
cur.pending=clone(fx);
try{derbyEve(mgr,cur.pending);}catch(e){}
try{beatsBefore(mgr,cur.pending);}catch(e){}
rivalCall('eve',mgr,cur.pending);

if(autoFx(mgr,fx)&& !autoBusy){autoBusy=true;try{simMatch(mgr);}finally{autoBusy=false;}continue;}
return cur.pending;
}
playBg(mgr,fx);
}
return null;
}




function dropStale(mgr){
var cur=mgr&&mgr.cur,pd=cur&&cur.pending;
if(!isObj(pd)||pd.kind==='auction'||isMine(mgr,pd))return false;
cur.pending=null;
return true;
}
var autoBusy=false;
function autoFx(mgr,fx){var p=postFor(mgr,fx.a)||postFor(mgr,fx.b);return!!(p&&p.auto);}

function setAuto(mgr,ref,on){
need(mgr);
var p=postFor(mgr,ref);
if(!p)return{error:'post'};
p.auto= !!on;
return{ok:true,auto:p.auto};
}
function compIdOf(mgr,fx){var c=mgr.cur.comps[fx.comp];return c?c.compId:fx.comp;}
function playBg(mgr,fx){
var W=Wd(),c=mgr.cur.comps[fx.comp],r=null;


if(c&&c.tz&&c.type==='league'&& !fx.ko&&TC.Comp&&TC.Comp.washout(rngFor(mgr.id+':rain:'+mgr.season+':'+fx.k),{host:mgr.nation,week:fx.w,format:fx.f})){
recordResult(mgr,fx,{winner:null,drawn:false,tied:false,scores:[],lines:[],text:'No result: rain',rrd:0},false);
return;
}
if(W&&worldOf(mgr)){
try{
r=W.playFixture({a:fx.a,b:fx.b,format:fx.f,level:fx.l,comp:c?c.compId:fx.comp,days:fx.d||(fx.f==='TEST'?5:undefined),
home:fx.neutral?null:fx.home===fx.a?true:fx.home===fx.b?'B':null,
key:mgr.id+':'+mgr.season+':'+fx.k,detail:true,noTC: !!(c&&c.compId==='tcfinal'),
ko: !!fx.ko,top:fx.ko?tieTop(c,fx.a,fx.b).toUpperCase():undefined});
}catch(e){r=null;}
}
if(!r)r=coinResult(mgr,fx);
var res0=recordResult(mgr,fx,{winner:r.winner||null,drawn: !!r.drawn,tied: !!r.tied,scores:r.scores||[],lines:r.lines||[],text:r.text||'',rrd:num(r.rrd,0),stands: !!r.tieBy},false);
try{derbyLog(mgr,fx,res0);}catch(e){}
try{if(TC.ManagerHistory)TC.ManagerHistory.bg(mgr,fx,r);}catch(e){}
seasonCall('bg',mgr,fx,r);
}
function coinResult(mgr,fx){
var rng=rngFor(mgr.id+':coin:'+mgr.season+':'+fx.k),a=teamInfo(fx.a),b=teamInfo(fx.b);
var d=num(a&&a.strength,0.5)-num(b&&b.strength,0.5),pa=1/(1+Math.exp(-d*4));
if(fx.f==='TEST'&&rng()<0.2)return{winner:null,drawn:true,text:'Match drawn'};

var w=rng()<pa?fx.a:fx.b,par=fx.f==='ODI'?265:fx.f==='TEST'?330:fx.f==='T10'?92:158,Q=fx.f==='ODI'?300:fx.f==='T10'?60:120;
var first=Math.round(par*(0.85+0.3*rng())),second=w===fx.b?first+2:Math.max(60,first-5-Math.floor(rng()*30));
return{winner:w,text:(w===fx.a?a:b).name+' won',scores:fx.f==='TEST'?[]:[{side:fx.a,runs:first,wk:6,balls:Q},{side:fx.b,runs:second,wk:w===fx.b?5:10,balls:w===fx.b?Q-6:Q}]};
}

function recordResult(mgr,fx,r,mine){
var cur=mgr.cur,c=cur.comps[fx.comp],winner=r.winner===fx.a||r.winner===fx.b?r.winner:null;
var res={w:winner,d: !!r.drawn&& !winner,t: !!r.tied&& !winner,tx:r.text||'',my: !!mine,
sc:(r.scores||[]).map(function(s){return[s.side,s.runs|0,s.wk|0,s.balls|0];})};
if(fx.ev){
var R=TC.Tourney;
if(R&&c&&c.t){try{R.record(c.t,fx.ev,{winner:winner,tied:res.t,drawn:res.d,scores:r.scores||[],lines:r.lines||[],text:res.tx,mine: !!mine});}catch(e){}}
if(mine)cur.fx.push(U.shallowMerge(clone(fx),{res:res}));
return res;
}
if(c&&c.type==='league'){try{ldBook(c,r.lines);}catch(eL){}}
var f=fxByKey(cur,fx.k);
if(!f)return res;
f.res=res;
if(!c)return res;
if(c.type==='league'&& !fx.ko){
var fmt=c.format==='TEST'?'FC':'T20',P=TUNE.points[fmt],A=c.table[fx.a],B=c.table[fx.b];
var pp=c.fcp?TC.Comp.fcPoints(fx.a,fx.b,{winner:winner,tied:res.t,nr: !winner&& !res.d&& !res.t,scores:r.scores}):null;


if(!winner&&res.t&&fmt==='T20'&& !r.stands)winner=tieInto(mgr,fx,c,res);
if(A&&B){
var a0=A.pts,b0=B.pts;
A.p++;B.p++;
if(winner===fx.a){A.w++;B.l++;A.pts+=P.w;B.pts+=P.l;}
else if(winner===fx.b){B.w++;A.l++;B.pts+=P.w;A.pts+=P.l;}
else if(res.d){A.d++;B.d++;A.pts+=P.d;B.pts+=P.d;}
else if(res.t||fmt==='FC'){A.t++;B.t++;A.pts+=P.t;B.pts+=P.t;}


else{A.nr=(A.nr||0)+1;B.nr=(B.nr||0)+1;A.pts+=P.nr;B.pts+=P.nr;}
if(pp){A.pts=a0+pp[0];B.pts=b0+pp[1];}
if(fmt==='T20'){
var Q=c.format==='T10'?60:c.format==='ODI'?300:120,sa=null,sb=null;
res.sc.forEach(function(x){if(x[0]===fx.a)sa=x;else if(x[0]===fx.b)sb=x;});


if(sa&&sb){
var ba=sa[2]>=10?Q:sa[3],bb=sb[2]>=10?Q:sb[3];
A.rf+=sa[1];A.bf+=ba;A.ra+=sb[1];A.bb+=bb;
B.rf+=sb[1];B.bf+=bb;B.ra+=sa[1];B.bb+=ba;
}
}
}
}else if(c.type==='league'&&fx.ko&& !winner){


tieInto(mgr,fx,c,res);
f.res=res;
}else if(c.type==='series'){
c.results.push({k:fx.k,winner:winner,drawn:res.d,tied:res.t,my: !!mine});
}
return res;
}


function tieInto(mgr,fx,c,res){
var CP=TC.Comp,a=teamInfo(fx.a)||{},b=teamInfo(fx.b)||{},wk={};
if(!CP||typeof CP.settle!=='function')return(res.w=hash(mgr.id+':ko:'+fx.k)%2?fx.a:fx.b);
res.sc.forEach(function(x){wk[x[0]]=x[2];});
var test=c.format==='TEST';
var s=CP.settle(rngFor(mgr.id+':so:'+mgr.season+':'+fx.k),{rule:test?'until':null,comp:c.compId,nation:a.kind==='dom'?a.nation:null,ko: !!fx.ko,
sa:num(a.strength,0.5),sb:num(b.strength,0.5),first:'b',wa:wk[fx.a],wb:wk[fx.b],top:fx.ko?tieTop(c,fx.a,fx.b):null});
res.w=s.w==='a'?fx.a:s.w==='b'?fx.b:null;
if(s.by==='so')res.so=s.n;
res.tx=CP.tieText(s,(s.w==='a'?a:b).name||'');
return res.w;
}

function tieTop(c,a,b){
var pa=99,pb=99;
if(c&&c.table)standings(c).forEach(function(r){if(r.ref===a)pa=r.pos;else if(r.ref===b)pb=r.pos;});
return pb<pa?'b':'a';
}
function champions(mgr,c){
var p=postFor(mgr,c.champion);
if(!p)return;
var name=compName(mgr,c),info=teamInfo(c.champion);
var tro={season:mgr.season,comp:c.compId,name:name,team:c.champion,teamName:info?info.name:c.champion,kind:c.type};
if(c.div)tro.div=c.div;
mgr.trophies.push(tro);
mgr.rep=clamp(mgr.rep+TUNE.rep.champion*num(TUNE.jobs.tierW[p.kind],1)*(c.div===2?TUNE.div.champion:1),0,100);
p.board.confidence=clamp(p.board.confidence+TUNE.board.final*Math.max(0.2,1-TUNE.bar.champK*barNow(p)),0,100);
news(mgr,'champions',freshLine(mgr,'n:champions',MD().NEWS.champions,{team:info.name,comp:name},mgr.id+':champ:'+c.key+mgr.season)||info.name+' win the '+name+'.');
feedPost(mgr,c.compId==='fc'?'champions_fc':'final_won',{team:info.name,comp:name,coach:mgr.short});
}
function seriesDone(mgr,c){
var us='nat:'+mgr.nation,w=0,l=0,d=0;
c.results.forEach(function(r){if(r.winner===us)w++;else if(r.winner)l++;else d++;});
c.summary={us:w,them:l,drawn:d};
if(postFor(mgr,us)&&w>l){c.champion=us;mgr.rep=clamp(mgr.rep+TUNE.rep.final,0,100);}
}
function eventDone(mgr,c){
var T=c.t,W=Wd();
c.done=true;
c.champion=T.champion||null;
if(W&&typeof W.eventDone==='function'){try{W.eventDone(T);}catch(e){}}
var p=c.champion?postFor(mgr,c.champion):null;
if(p)champions(mgr,{key:c.key,compId:c.compId,type:'event',champion:c.champion});
else if(c.champion)news(mgr,'world',(teamInfo(c.champion)||{}).name+' win the '+T.name+'.');
}




function squadRating(ref){
var ids=String(ref).indexOf('nat:')===0?(function(){var W=Wd(),sq=null;try{sq=W?W.squad(ref,'T20'):null;}catch(e){sq=null;}return sq?sq.players.map(function(p){return p.id;}):[];})():rosterOf(ref);
var w=ids.map(function(id){return worthOf(pview(id));}).sort(function(a,b){return b-a;}).slice(0,11);
return w.length?w.reduce(function(s,v){return s+v;},0)/w.length:45;
}
function xiRating(team){var s=0,n=0;(team.players||[]).forEach(function(p){var v=pview(p.id);if(v){s+=worthOf(v);n++;}});return n?s/n:45;}
function rankIn(teams,ref){
var r={};
teams.forEach(function(t){r[t]=squadRating(t);});
var list=teams.slice().sort(function(a,b){return r[b]-r[a]||(a<b? -1:1);});
return list.indexOf(ref)+1;
}





var TIERSTART=null;


function tierBand(teams,ref,div){
var list=arr(teams).slice().sort(function(a,b){return num((teamInfo(b)||{}).strength,0)-num((teamInfo(a)||{}).strength,0)||(a<b? -1:1);});
var rank=list.indexOf(ref)+1,n=list.length,half=Math.ceil(n/2),mv=TUNE.div.move;
if(rank<1||n<3)return null;
var word=expectFor(rank,n,div),rlo=rank,rhi=rank;
while(rlo>1&&expectFor(rlo-1,n,div)===word)rlo--;
while(rhi<n&&expectFor(rhi+1,n,div)===word)rhi++;
var low=Math.min(half+1,n-1),B={
'Win everything':[1,1],'A final, at least':[2,2],'Promotion':[1,mv],'A promotion push':[mv,mv+1],
'The top half':[Math.min(3,half),half],'Stay up':[Math.max(low,n-mv),n-1],'Stay out of trouble':[low,n-1],'Off the bottom':[low,n-1]
}[word]||[1,n-1];
return{rlo:rlo,rhi:rhi,plo:clamp(B[0],1,n-1),phi:clamp(Math.max(B[0],B[1]),1,n-1),word:word};
}
function setObjectives(mgr,p){
var cur=mgr.cur,O=MD().OBJECTIVES||{},list=[];
var first=TIERSTART!==null&&TIERSTART===p.ref;

var PO={odc_win:'Win the {comp}.',odc_semi:'Reach the {comp} semi-finals.',cc_win:'Win the {comp}.',cc_super4:'Reach the Super Four of the {comp}.'};
function add(id,kind,comp,target,weight,vars){
list.push({id:id,kind:kind,comp:comp,target:target,weight:weight,status:'open',text:fill(O[kind]||PO[kind]||kind,vars)||kind});
}
if(p.kind==='club'){
var sp=cur.comps.spl,cn=sp.teams.length,crk=rankIn(sp.teams,p.ref),cb=first?tierBand(sp.teams,p.ref,null):null;
var ct=crk<=2?1:clamp(crk-1,2,cn-1);
if(cb)ct=clamp(ct,cb.plo,cb.phi);
if(ct<=1)add('spl','spl_win','spl',1,1.2,{comp:compName(mgr,sp)});
else add('spl','spl_top','spl',ct,1,{n:ct,comp:compName(mgr,sp)});
add('youth','youth',null,21,0.3,{age:21});
}else if(p.kind==='domestic'){






var bar=Math.floor(barNow(p)),dc=domComps(mgr,p.ref),nt=cur.comps[dc.t20],fc=cur.comps[dc.fc],n=nt.teams.length,rk=rankIn(nt.teams,p.ref),tt=clamp(rk+1-bar,1,n-1),mv=TUNE.div.move;
var db=first?tierBand(nt.teams,p.ref,dc.div):null;
if(db){tt=clamp(tt,db.plo,db.phi);rk=clamp(rk,db.rlo,db.rhi);}
if(p.bailout&&p.since===mgr.season)add('t20','rebuild',dc.t20,n-1,1,{comp:compName(mgr,nt)});
else if(dc.div===2&&rk<=mv)add('t20','promote',dc.t20,mv,1.2,{comp:compName(mgr,nt)});
else if(rk<=1||tt<=1)add('t20',bar>=1?'t20_win':'t20_final',dc.t20,bar>=1?1:2,1.2,{comp:compName(mgr,nt)});
else if(dc.div===1&&tt>=n-mv)add('t20','stay_up',dc.t20,n-mv,1,{comp:compName(mgr,nt)});
else if(tt<=2&&bar>=1)add('t20','t20_final',dc.t20,2,1.1,{comp:compName(mgr,nt)});
else add('t20','t20_top',dc.t20,Math.max(2,tt),1,{n:Math.max(2,tt),comp:compName(mgr,nt)});


var fn=fc.teams.length,frk=rankIn(fc.teams,p.ref),ft=clamp(frk+1-bar,1,fn-1),fb=first?tierBand(fc.teams,p.ref,dc.fcDiv):null;
if(fb){ft=clamp(ft,fb.plo,fb.phi);frk=clamp(frk,fb.rlo,fb.rhi);}
if(dc.fcDiv===2&&frk<=mv)add('fc','promote',dc.fc,mv,0.9,{comp:compName(mgr,fc)});
else if(dc.fcDiv===1&&ft>=fn-mv)add('fc','stay_up',dc.fc,fn-mv,0.8,{comp:compName(mgr,fc)});
else if(ft<=1&&bar>=3)add('fc','fc_win',dc.fc,1,1,{comp:compName(mgr,fc)});
else add('fc','fc_top',dc.fc,Math.max(2,ft),0.9,{n:Math.max(2,ft),comp:compName(mgr,fc)});

var oc=cur.comps.odc;
if(oc&&oc.teams.indexOf(p.ref)>=0){
var ork=rankIn(oc.teams,p.ref),ob=first?tierBand(oc.teams,p.ref,null):null;
if(ob)ork=clamp(ork,ob.rlo,ob.rhi);
if(ork<=1+(bar>=2?1:0))add('odc','odc_win','odc',1,0.35,{comp:compName(mgr,oc)});
else if(ork<=Math.ceil(oc.teams.length/2)+bar)add('odc','odc_semi','odc',1,0.3,{comp:compName(mgr,oc)});
}

if(num(p.budget.fund,0)<0)add('books','books',null,0,0.6,{});
add('youth','youth',null,21,0.3,{age:21});
}else if(p.kind==='franchise'){
var tp=cur.comps.tpl,rk2=rankIn(tp.teams,p.ref),fb2=first?tierBand(tp.teams,p.ref,null):null;
if(fb2)rk2=clamp(rk2,fb2.rlo,fb2.rhi);
if(rk2<=2)add('tpl','tpl_win','tpl',1,1.2,{comp:compName(mgr,tp)});else add('tpl','tpl_top','tpl',4,1,{comp:compName(mgr,tp)});
}else{
var ser=Object.keys(cur.comps).filter(function(k){return cur.comps[k].type==='series';}).length;
var need=clamp(Math.round(ser*(0.35+0.4*num((teamInfo(p.ref)||{}).strength,0.5))),1,ser);
add('series','series',null,need,1,{n:need});
if(cur.comps.wc&&cur.comps.wc.t&&cur.comps.wc.t.teams.indexOf(p.ref)>=0)add('event','event','wc',1,1,{comp:cur.comps.wc.t.name});

var ccE=cur.comps.cont;
if(ccE&&ccE.t&&ccE.t.teams.indexOf(p.ref)>=0){
var crk=rankIn(ccE.t.teams,p.ref);
if(crk<=2)add('cont','cc_win','cont',1,0.7,{comp:ccE.t.name});
else if(crk<=5)add('cont','cc_super4','cont',1,0.6,{comp:ccE.t.name});
}
}

(Array.isArray(p.promises)&&p.since===mgr.season?p.promises:[]).forEach(function(pr){
var main=p.kind==='club'?'spl':p.kind==='domestic'?domComps(mgr,p.ref).t20:p.kind==='franchise'?'tpl':null,mc=main?cur.comps[main]:null;
if(pr==='title'&&mc)add('promise_title',mc.compId==='nt20'?'t20_win':main==='tpl'?'tpl_win':'spl_win',main,1,0.8,{comp:compName(mgr,mc)});
else if(pr==='academy'&&hasDyn(p))add('promise_academy','academy',null,1,0.6,{});
else if(pr==='finance')add('promise_finance','finance',null,Math.round(num(p.budget.fund,0)*0.5),0.5,{fund:money(Math.round(num(p.budget.fund,0)*0.5))});
});

var dob=null;
try{dob=derbyObjective(mgr,p);}catch(e){dob=null;}
if(dob)add('derby','derby',null,1,TUNE.derby.objective,dob);
p.board.objectives=list;
p.board.statement=boardLine(p.board.confidence);
}






function wantsOf(mgr,o){
var stand={kind:o.kind,ref:o.ref,since:mgr.season+1,promises:[],board:{confidence:TUNE.board.start,objectives:[],bar:0},
budget:{cap:0,fund:Math.max(0,num(o.fund,0)),signings:0,spent:0},record:{m:0,w:0,l:0,d:0,t:0}};
setObjectives(mgr,stand);
return arr(stand.board.objectives).filter(function(x){return x&&x.text&&x.kind!=='youth'&&x.kind!=='books';})
.sort(function(a,b){return num(b.weight,0)-num(a.weight,0);});
}


function wantsWord(mgr,o){
var w=null;
try{w=wantsOf(mgr,o)[0]||null;}catch(e){w=null;}
if(!w)return null;
var k=String(w.kind||'');
if(/_win$/.test(k))return'A title';
if(/_final$/.test(k))return'A final';
if(/_semi$/.test(k)||k==='tpl_top')return'A semi-final';
if(k==='cc_super4')return'The Super Four';
if(/_top$/.test(k))return'The top '+num(w.target,0);
if(k==='promote')return'Promotion';
if(k==='stay_up')return'Stay up';
if(k==='rebuild')return'Off the bottom';
return null;
}
function offerWants(mgr,o){
if(!mgr|| !o|| !o.ref|| !mgr.cur|| !mgr.cur.comps)return null;
var out={objectives:[],rank:0,of:0,comp:'',reason:null,was:null};
try{
out.objectives=wantsOf(mgr,o).slice(0,2).map(function(x){return x.text;});
}catch(e){out.objectives=[];}
try{
var main=o.kind==='club'?'spl':o.kind==='domestic'?domComps(mgr,o.ref).t20:o.kind==='franchise'?'tpl':null,c=main?mgr.cur.comps[main]:null;
if(c&&arr(c.teams).indexOf(o.ref)>=0){out.rank=rankIn(c.teams,o.ref);out.of=c.teams.length;out.comp=compName(mgr,c);}
}catch(e2){out.rank=0;}
var M=mgr.market,v=null;
if(M&&Array.isArray(M.vacancies))M.vacancies.forEach(function(x){if(x&&x.ref===o.ref&&(!v||num(x.season,0)>=num(v.season,0)))v=x;});
if(v){out.reason=v.reason||null;out.was=v.was||null;}




try{
if(o.kind==='club'||o.kind==='domestic'){
var bill=0,sp=sponsorFor(mgr,{kind:o.kind,ref:o.ref});
rosterOf(o.ref).forEach(function(id){var c=mgr.contracts[id];bill+=c?num(c.wage,0):wageFor(pview(id),o.kind);});
out.books={wages:bill,wagesText:money(bill),sponsor:sp,sponsorText:money(sp),red:bill>sp+Math.max(0,num(o.fund,0))};
}
}catch(eB){out.books=null;}


var keep=mgr.posts.filter(function(x){return x.kind!==o.kind&& !(o.kind==='domestic'&&x.kind==='club')&& !(o.kind==='club'&&x.kind==='domestic')&& !(o.call&&x.ref===o.from);});
if(keep.length){
var ld=0;
keep.forEach(function(x){ld+=x.auto?0.5:1;});
out.others={n:keep.length,names:keep.map(function(x){return x.name;}),cost:round1(TUNE.jobs.divided*ld),costEach:TUNE.jobs.divided};
}
return out.objectives.length||out.rank||out.reason||out.books||out.others?out:null;
}


function boardLine(conf,delta){var B=MD().BOARD||[];for(var i=0;i<B.length;i++)if(conf>=B[i][0])return(num(delta,0)<0&&B[i][2])||B[i][1];return'';}

function barNow(p){return p&&p.board?clamp(num(p.board.bar,0),0,TUNE.bar.max):0;}


function barSeason(mgr,p,fin,bar0){
var BR=TUNE.bar,d=0;
(fin||[]).forEach(function(f){
if(f.champion)d+=BR.title*(/d2$/.test(String(f.comp))?0.5:1);
else if(f.final)d+=BR.final;
else if(f.pos&&f.of&& /^nt20$|^spl$|^tpl$/.test(String(f.comp))&&f.pos>Math.ceil(f.of/2))d+=BR.poor;
});
var after=clamp(round1(bar0+d-(d<=0?BR.fade:0)),0,BR.max);
p.board.bar=after;
if(Math.floor(after)>Math.floor(bar0))news(mgr,'board',line((MD().BAR||{}).up,{team:p.name,aim:barWord(after).toLowerCase()},mgr.id+':bar:'+p.ref+mgr.season)||p.name+' expect more now.');
return{before:bar0,after:after,word:barWord(after),wordBefore:barWord(bar0),up:Math.floor(after)>Math.floor(bar0),down:Math.floor(after)<Math.floor(bar0)};
}
function barWord(b){var W=(MD().BAR||{}).words||TUNE.bar.words;return W[clamp(Math.floor(num(b,0)),0,W.length-1)];}
function evalObjectives(mgr,p){
var cur=mgr.cur,out=[];
p.board.objectives.forEach(function(o){
var met=false,c=o.comp?cur.comps[o.comp]:null;
if(o.kind==='t20_win'||o.kind==='fc_win'||o.kind==='tpl_win'||o.kind==='spl_win')met= !!c&&c.champion===p.ref;
else if(o.kind==='spl_top'){var sst=c?standings(c):[];sst.forEach(function(r){if(r.ref===p.ref&&r.pos<=o.target)met=true;});}
else if(o.kind==='t20_final')met= !!c&&(c.champion===p.ref||c.runnerUp===p.ref);
else if(o.kind==='t20_top'||o.kind==='fc_top'||o.kind==='promote'||o.kind==='stay_up'||o.kind==='rebuild'){var st=c?standings(c):[];st.forEach(function(r){if(r.ref===p.ref&&r.pos<=o.target)met=true;});}
else if(o.kind==='tpl_top')met= !!c&&cur.fx.some(function(f){return f.comp==='tpl'&&(f.ko==='semi'||f.ko==='q1'||f.ko==='elim')&&(f.a===p.ref||f.b===p.ref);});
else if(o.kind==='series'){var won=0;for(var k in cur.comps)if(cur.comps[k].type==='series'&&cur.comps[k].champion===p.ref)won++;met=won>=o.target;}
else if(o.kind==='event'){var T=c&&c.t;met= !!T&&T.fx.some(function(f){var s=T.stages[f.s];return s&&s.kind==='ko'&&(f.a===p.ref||f.b===p.ref);});}
else if(o.kind==='odc_win'||o.kind==='cc_win')met= !!c&&c.champion===p.ref;
else if(o.kind==='odc_semi')met= !!c&&cur.fx.some(function(f){return f.comp===o.comp&&f.ko&&(f.a===p.ref||f.b===p.ref);});
else if(o.kind==='cc_super4'){var T4=c&&c.t;met= !!T4&&T4.fx.some(function(f){return f.s>=1&&(f.a===p.ref||f.b===p.ref);});}
else if(o.kind==='youth')met= !!(p.youthDebut&&p.youthDebut===mgr.season);
else if(o.kind==='wages')met=wageBill(mgr,p)<=o.target;
else if(o.kind==='academy')met=Object.keys((mgr.dyn||{}).products||{}).some(function(id){var pr=mgr.dyn.products[id];return pr.debut&&pr.debut.season===mgr.season&&pr.ref===p.ref;});
else if(o.kind==='finance')met=num(p.budget.fund,0)>=o.target;
else if(o.kind==='books')met=num(p.budget.fund,0)>=0;
else if(o.kind==='derby'){var dr0=derbyOf(p.ref),dsr=dr0?derbySeasonRec(mgr,p.ref,dr0.ref,mgr.season):null;met= !!dsr&&dsr.w>dsr.l;}
o.status=met?'met':'failed';
out.push(clone(o));
});
return out;
}
function wageBill(mgr,p){
var s=0,fr=p.kind==='franchise';
rosterOf(p.ref).forEach(function(id){var c=fr?bookContract(mgr,p.ref,id):mgr.contracts[id];s+=c?c.wage:0;});
return s;
}

function bookContract(mgr,ref,id){
var B=mgr&&mgr.tpl&&mgr.tpl.book?mgr.tpl.book[ref]:null,b=B?B[id]:null;
return b?{until:b[1],wage:b[0],since:b[2],auction:true}:null;
}


function rowsOf(ids){
return ids.map(function(id){
var v=pview(id);
if(!v)return null;
var st=PD().STYLES[v.style]||PD().STYLES.medium;
return{id:id,name:v.name,short:v.short,role:v.role,style:v.style,bowl:bowlsRole(v.role)?st.type:null,quota:0,ratings:clone(v.ratings),
look:v.look||null,seed:hash(id),keeper: !!v.keeper,bat:v.bat,arm:v.arm,age:v.age,form:v.form,nation:v.nation,world:true,
real: !!v.real,star: !!v.star};
}).filter(Boolean);
}

function quotas(players,format){
var F=PD().FORMATS[format]||PD().FORMATS.T20,maxO=F.maxOversPerBowler,total=0;
players.forEach(function(pl){
pl.quota=pl.noBowl?0:pl.role==='pace'||pl.role==='spin'?maxO:isAR(pl.role)?Math.max(1,Math.round(maxO*0.75)):0;
total+=pl.quota;
});
if(format==='TEST'||total>=F.overs)return;
players.filter(function(pl){return!pl.keeper&& !pl.quota&& !pl.noBowl;}).sort(function(a,b){return bowlOvr(b.ratings,b.style)-bowlOvr(a.ratings,a.style);}).forEach(function(pl){
if(total>=F.overs)return;
var q=Math.min(maxO,F.overs-total);
pl.quota=q;pl.bowl=(PD().STYLES[pl.style]||PD().STYLES.medium).type;pl.partTime=true;total+=q;
});
}



function buildTeam(ref,ids,format,roles,hurt,mood){
var info=teamInfo(ref)||{name:ref,short:ref,code:ref,kit:{}};
var players=rowsOf(ids),at=function(id){for(var j=0;j<players.length;j++)if(id&&players[j].id===id)return j;return-1;};

if(isObj(mood))players.forEach(function(pl){
if(!has(mood,pl.id))return;
var n=moodForm(mood[pl.id]),R=pl.ratings||{};
if(!n)return;
pl.form=clamp(round1(num(pl.form,50)+n),0,100);
if(Math.abs(n)>=TUNE.mor.rats)for(var k in R)if(has(R,k))R[k]=clamp(num(R[k],30)+(n>0?1: -1),10,99);
});

if(isObj(hurt))players.forEach(function(pl){
var J=hurt[pl.id];
if(!J)return;
var R=pl.ratings||{};
for(var k in R)if(has(R,k))R[k]=clamp(num(R[k],30)-TUNE.inj.penalty,10,99);
pl.hurt=J.k;

if(J.bat){pl.noBowl=true;pl.bowl=null;pl.role='batter';}
});
var keeper=roles?at(roles.keeper): -1;
if(keeper>=0)players.forEach(function(pl,i){pl.keeper=i===keeper;});
else players.forEach(function(pl,i){if(pl.keeper&&keeper<0)keeper=i;else if(pl.keeper)pl.keeper=false;});
if(keeper<0&&players.length){keeper=Math.min(4,players.length-1);players[keeper].keeper=true;}
quotas(players,format);
var cap=roles?at(roles.captain): -1,best= -1;
if(cap<0){cap=0;players.forEach(function(pl,i){var v=capScore(pview(pl.id));if(i!==keeper&&v>best){best=v;cap=i;}});}
if(players[cap])players[cap].captain=true;
return{id:info.code,ref:ref,name:info.name,short:info.short,kit:clone(info.kit||{}),level:info.level,strength:info.strength,players:players,
keeper:keeper,captain:cap,world:true};
}
function oppTeam(ref,format){
var W=Wd(),sq=null;
try{sq=W?W.squad(ref,format==='TEST'?'TEST':format):null;}catch(e){sq=null;}
if(sq&&sq.players&&sq.players.length===11)return buildTeam(ref,sq.players.map(function(p){return p.id;}),format);
var info=teamInfo(ref)||{};
return SimM().makeTeam({id:info.code||'OPP',name:info.name,short:info.short,level:info.level||'domestic',strength:info.strength,seed:hash(ref)});
}
function venueMeta(id){
var V=TC.Stadium&&Array.isArray(TC.Stadium.VENUES)?TC.Stadium.VENUES:null,m=null;
if(V)V.forEach(function(v){if(v&&v.id===id)m=v;});
return m;
}
function groundName(id){var m=venueMeta(id),G=PD().HOME_GROUNDS;return m?m.name:(G&&G.names&&G.names[id])||id;}




function homeCan(mgr,ref){var p=postFor(mgr,ref);return!!p&&p.kind!=='national';}
function homeChoice(mgr,ref){
var id=mgr&&isObj(mgr.homes)?mgr.homes[ref]:null,Gr=TC.Grounds;
if(!id|| !Gr|| !Gr.isPremium(id)|| !homeCan(mgr,ref))return null;
if(TC.Stadium&&Array.isArray(TC.Stadium.VENUES)&& !venueMeta(id))return null;
return id;
}


function homeGroundView(mgr,ref){
need(mgr);
var p=ref?postFor(mgr,ref):null,Gr=TC.Grounds;
if(!p)p=mgr.posts.filter(function(x){return x.kind!=='national';})[0]||null;
if(!p)return{ref:null,can:false,own:null,chosen:null,active:null,held:false,options:[]};
var info=teamInfo(p.ref)||{},ownId=info.stadium||'docks',ch=homeChoice(mgr,p.ref);
var unlocked= !!(Gr&&Gr.unlocked());
var opts=(Gr?Gr.PREMIUM:[]).filter(function(id){return!TC.Stadium|| !Array.isArray(TC.Stadium.VENUES)|| !!venueMeta(id);}).map(function(id){
var m=venueMeta(id)||{};
return{id:id,name:m.name||groundName(id),short:m.short||m.name||id,blurb:m.blurb||'',time:m.time||'day',kind:m.kind||null,capacity:m.capacity||null,locked: !unlocked};
});
return{ref:p.ref,team:info.name||p.ref,can:homeCan(mgr,p.ref),own:{id:ownId,name:info.ground||groundName(ownId)},chosen:ch,
active:ch&&unlocked?ch:null,held: !!ch&& !unlocked,options:opts};
}

function setHomeGround(mgr,ref,id){
need(mgr);
if(!postFor(mgr,ref))return{error:'post'};
if(!homeCan(mgr,ref))return{error:'national'};
var Gr=TC.Grounds;
mgr.homes=isObj(mgr.homes)?mgr.homes:{};
if(id===null||id===undefined||id===''){delete mgr.homes[ref];return{ok:true,id:null};}
if(!Gr|| !Gr.isPremium(id)||(TC.Stadium&&Array.isArray(TC.Stadium.VENUES)&& !venueMeta(id)))return{error:'unknown'};
if(!Gr.unlocked())return{error:'locked'};
mgr.homes[ref]=id;
return{ok:true,id:id};
}


function venueFor(mgr,fx){
var G=PD().HOME_GROUNDS||{},home=teamInfo(fx.home||fx.a)||{},salt=mgr.id+':'+fx.k,id=null,name=null,own=TC.GroundHomes?TC.GroundHomes.at(home,salt,fx.f):null,abroad=null,laid=null;
var pickOf=function(v){return Array.isArray(v)?(v.length?v[hash(salt)%v.length]:null):v||null;};
if(fx.neutral){
var list=(G.neutralFinal||['grand']).filter(function(x){return fx.f!=='TEST'||(G.nightOnly||[]).indexOf(x)<0;});
id=list.length?list[hash(salt)%list.length]:'grand';
name=groundName(id);
}else if(homeChoice(mgr,fx.home||fx.a)&&TC.Grounds.allowed(homeChoice(mgr,fx.home||fx.a))){
id=homeChoice(mgr,fx.home||fx.a);name=groundName(id)+(home.city?', '+home.city:'');
}else if(home.kind==='nat'){
var Gn=(TC.GroundHomes&&TC.GroundHomes.nation(home.nation))||G[home.nation]||{};
var Gl=fx.f==='TEST'?Gn.test:Gn.intl,leg=TC.GroundHomes&&Array.isArray(Gl)? /^(.*):g(\d+)$/.exec(fx.k):null;
id=(leg?TC.GroundHomes.tour(Gl,mgr.id+':'+(mgr.cur?mgr.cur.season:mgr.season)+':'+leg[1],+leg[2]):pickOf(Gl))||'grand';
var its=TC.GroundHomes?TC.GroundHomes.city(id):null;
if(its){own={id:id,city:its};abroad=TC.GroundHomes.country(id,home.nation);laid=TC.GroundHomes.pitch(home.nation,id,fx.f);}
name=id==='grand'?home.ground:groundName(id)+', '+(its||home.city);
}else if(own){
id=own.id;name=groundName(id)+', '+own.city;
laid=TC.GroundHomes.fourDay(home,fx.f,G[home.nation]&&hash(salt+':g')%2===0?G[home.nation].dom:null);
}else if(home.kind==='dom'&&G[home.nation]&&G[home.nation].dom&&hash(salt+':g')%2===0){
id=G[home.nation].dom;name=groundName(id)+(home.city?', '+home.city:'');
}else{id=home.stadium||'docks';name=home.ground||groundName(id);}
if(TC.Stadium&&Array.isArray(TC.Stadium.VENUES)&& !venueMeta(id))id='grand';
var m=venueMeta(id);
return{stadium:id,name:name,pitchOf:laid||undefined,city:own&&id===own.id?own.city:home.city||null,host:abroad||(home.kind==='tpl'?home.host:home.nation||null),
ground:m?{id:m.id,name:m.name,kind:m.kind||null,capacity:m.capacity||null,time:m.time||null,pitch:m.pitch?clone(m.pitch):null,country:m.country||null}:{id:id,name:groundName(id)}};
}






function prepSides(mgr,fx){
var Pt=TC.Pitch;
if(!Pt|| !fx||fx.neutral)return null;
var mine=postFor(mgr,fx.a)?fx.a:fx.b,opp=mine===fx.a?fx.b:fx.a,home=fx.home||fx.a;
if(home===mine){
var k=isObj(mgr.prep)&&mgr.prep.k===fx.k&&Pt.PREPS[mgr.prep.p]?mgr.prep.p:null;
return k?{prep:k,prepBy:'home',hostName:(teamInfo(mine)||{}).name||null}:null;
}
if(home!==opp)return null;
var k2=null;
try{k2=Pt.aiPrep(oppTeam(opp,fx.f),oppTeam(mine,fx.f));}catch(e){k2=null;}
return k2?{prep:k2,prepBy:'ai',hostName:(teamInfo(opp)||{}).name||null}:null;
}


function prepInfo(mgr,fx){
var Pt=TC.Pitch;
if(!Pt|| !fx)return null;
var mine=postFor(mgr,fx.a)?fx.a:fx.b,p=postFor(mgr,mine),home= !fx.neutral&&(fx.home||fx.a)===mine,ps=prepSides(mgr,fx),books=hasDyn(p);
return{can:home,kind:ps?ps.prep:null,by:ps?ps.prepBy:null,books:books,team:ps?ps.hostName:null,
options:Pt.ORDER.map(function(k){var B=Pt.PREPS[k];return{k:k,word:B.word,short:B.short,line:B.line,cost:books?B.cost:0};})};
}

function setPrep(mgr,kind){
need(mgr);
var fx=advance(mgr),Pt=TC.Pitch;
if(!fx||fx.kind==='auction')return{error:'none'};
if(!Pt)return{error:'pitch'};
var mine=postFor(mgr,fx.a)?fx.a:fx.b;
if(fx.neutral||(fx.home||fx.a)!==mine)return{error:'away'};
if(kind&& !Pt.PREPS[kind])return{error:'kind'};
if(isObj(mgr.prep)&&mgr.prep.k===fx.k&&mgr.prep.paid)return{error:'made'};
if(kind)mgr.prep={k:fx.k,p:kind};else delete mgr.prep;
return{ok:true,prep:kind||null};
}
function weatherFor(mgr,fx,venue){
var Cd=TC.Conditions;
if(!Cd||typeof Cd.make!=='function')return null;
var ps=prepSides(mgr,fx);
try{return Cd.make({seed:hash(mgr.id+':'+fx.k+':sky')>>>0,venue:venue.ground||venue.stadium,pitchOf:venue.pitchOf||null,country:venue.host||mgr.nation,format:fx.f,days:fx.d||undefined,
prep:ps?ps.prep:null,prepBy:ps?ps.prepBy:null,hostName:ps?ps.hostName:null});}
catch(e){return null;}
}
function eventInfoFor(mgr,fx){
if(!fx.ev)return null;
var c=mgr.cur.comps[fx.comp],T=c&&c.t,R=TC.Tourney;
if(!T|| !R||typeof R.stadiumEvent!=='function')return null;
try{
var se=R.stadiumEvent(T,fx.ev),tro=R.trophy?R.trophy(T.id):null;
return se?{kind:se.kind,final:se.final,stage:se.stage,nations:se.nations,teams:se.teams,title:se.title,id:T.id,name:T.name,short:T.short,
format:T.format,season:T.season,host:T.host||null,label:fx.stage,knockout: !!fx.ko,tier:T.tier,
trophy:tro?{name:tro.name,shape:tro.shape,metal:tro.metal,accent:tro.accent}:null}:null;
}catch(e){return null;}
}
function fixtureView(mgr,fx){
if(!fx)return null;
if(fx.kind==='auction')return auctionCard(mgr);
var c=mgr.cur.comps[fx.comp],mine=postFor(mgr,fx.a)?fx.a:fx.b,opp=mine===fx.a?fx.b:fx.a,p=postFor(mgr,mine);
var ti=teamInfo(mine),oi=teamInfo(opp),v=venueFor(mgr,fx),dbx=null;
try{dbx=derbyFix(mgr,mine,opp,fx);}catch(e){dbx=null;}
return{key:fx.k,comp:fx.comp,compId:c?c.compId:null,competition:c?compName(mgr,c):fx.comp,division:c&&c.div?c.div:null,stage:fx.stage,week:fx.w,format:fx.f,
formatKey:formatKey(p,fx.f),level:fx.l,days:fx.d||null,knockout:fx.ko||null,home:(fx.home||fx.a)===mine,neutral: !!fx.neutral|| !!(fx.home&&fx.home!==fx.a&&fx.home!==fx.b),post:p?p.kind:null,
team:ti,opponent:oi,venue:v,title:(fx.home===opp?oi.name+' v '+ti.name:ti.name+' v '+oi.name),derby:dbx};
}
function nextFixture(mgr){need(mgr);return fixtureView(mgr,advance(mgr));}



function sideOdds(items){
var vs=items.filter(function(v){return v&&v.ratings;});
if(!vs.length)return null;
var bats=vs.map(function(v){return batOvr(v.ratings);}).sort(function(a,b){return b-a;}).slice(0,7);
var bowls=vs.filter(function(v){return bowlsRole(v.role);}).map(function(v){return{k:bowlOvr(v.ratings,v.style),spin:v.role==='spin'||v.role==='allrounder_spin'};})
.sort(function(a,b){return b.k-a.k;});
var avg=function(a){var s=0;a.forEach(function(x){s+=x;});return a.length?s/a.length:0;};
var kind=function(spin){return avg(bowls.filter(function(b){return b.spin===spin;}).slice(0,3).map(function(b){return b.k;}));};
return{bat:Math.round(avg(bats)),bowl:Math.round(avg(bowls.slice(0,5).map(function(b){return b.k;}))),
form:Math.round(avg(vs.map(function(v){return num(v.form,50);}))),spin:kind(true),pace:kind(false)};
}
function oddsFor(ids,oppPlayers,cond){
var me=sideOdds(ids.map(function(id){return pview(id);})),th=sideOdds(oppPlayers.map(function(pl){return pview(pl.id)||pl;}));
if(!me|| !th)return null;
var pr=cond&&cond.prof,lean='BAT',edge=0;
if(pr){
var sp=num(pr.spin,0),sm=Math.max(num(pr.seam,0),num(pr.moist,0)),pc=num(pr.pace,0);
if(sp>=0.65&&sp>=sm)lean='SPIN';else if(sm>=0.65)lean='SEAM';else if(pc>=0.75)lean='PACE';
}
if(lean==='SPIN')edge=me.spin-th.spin;else if(lean==='SEAM'||lean==='PACE')edge=me.pace-th.pace;else edge=(me.bat-th.bat)*0.5;
var gap=(th.bat+th.bowl)/2-(me.bat+me.bowl)/2;
return{you:{bat:me.bat,bowl:me.bowl,form:me.form},opp:{bat:th.bat,bowl:th.bowl,form:th.form},lean:lean,
leanEdge:edge>=3? -1:edge<= -3?1:0,verdict:gap>=3?1:gap<= -3? -1:0,gap:Math.round(gap)};
}

function nextOdds(mgr){
need(mgr);
var fx=advance(mgr);
if(!fx||fx.kind==='auction')return null;
try{
var v=fixtureView(mgr,fx),ids=xiFor(mgr,v.team.ref,v.formatKey);
return oddsFor(ids,oppTeam(v.opponent.ref,fx.f).players,null);
}catch(e){return null;}
}

function matchDay(mgr){
need(mgr);
var fx=advance(mgr);
if(!fx)return null;
if(fx.kind==='auction')return{fixture:null,auction:auctionCard(mgr)};
var v=fixtureView(mgr,fx),mine=v.team.ref,fk=v.formatKey,ids=xiFor(mgr,mine,fk),chk=checkXI(mgr,mine,fk,ids),R=resolveRoles(mgr,mine,fk,ids);
var Cd=TC.Conditions,cond=weatherFor(mgr,fx,v.venue),opp=oppTeam(v.opponent.ref,fx.f);
var threat=opp.players.slice().sort(function(a,b){return worthOf(pview(b.id))-worthOf(pview(a.id));}).slice(0,3)
.map(function(pl){return{id:pl.id,name:pl.name,short:pl.short,role:pl.role,ovr:worthOf(pview(pl.id))};});


var cap=opp.players[opp.captain]||null,tread=null,PC=TC.ProCaptain;
try{tread=PC&&typeof PC.tossRead==='function'&&cond?PC.tossRead({conditions:cond,format:fx.f,seed:hash(mgr.id+':'+mgr.season+':'+fx.k)>>>0}):null;}catch(e){tread=null;}
return{fixture:v,xi:ids.map(function(id){return rowFor(mgr,id,mine);}),check:chk,opponentXI:opp.players.map(function(pl){return{id:pl.id,name:pl.name,short:pl.short,role:pl.role,keeper: !!pl.keeper,captain: !!pl.captain};}),
conditions:cond?clone(cond):null,tossRead:tread,prep:prepInfo(mgr,fx),impact:(function(){try{return impactDay(mgr,fx,mine,fk,ids);}catch(e){return null;}})(),
oppCaptain:{captain:cap?{id:cap.id,name:cap.name,short:cap.short}:null,coach:oppCoach(mgr,v.opponent.ref)},
odds:(function(){try{return oddsFor(ids,opp.players,cond);}catch(e){return null;}})(),
threats:threat,weather:cond&&Cd&&Cd.describe?(function(){try{return Cd.describe(cond);}catch(e){return null;}})():null,
tactics:tactics(mgr,mine),table:tablePos(mgr,fx.comp,mine),

roles:{keeper:R.keeper,captain:R.captain,twelfth:R.twelfth,set:clone(R.set),twelfthRow:R.twelfth?rowFor(mgr,R.twelfth,mine):null}};
}
function tablePos(mgr,comp,ref){
var c=mgr.cur.comps[comp];
if(!c||c.type!=='league')return null;
var st=standings(c),out=null;
st.forEach(function(r){if(r.ref===ref)out={pos:r.pos,of:st.length,pts:r.pts,p:r.p};});
return out;
}


function dutyOf(id,week){var W=Wd();if(!W||typeof W.onDuty!=='function')return null;try{return W.onDuty(id,week)||null;}catch(e){return null;}}
function dutyXI(mgr,p,fk,ids,week){
if(!p||p.kind!=='franchise')return ids;
var away=ids.filter(function(id){return!!dutyOf(id,week);});
if(!away.length)return ids;
var cur=mgr.cur,noc=cur.noc||(cur.noc={}),keep=ids.filter(function(id){return away.indexOf(id)<0;});
var pool=poolOf(mgr,p.ref,fk).filter(function(id){return keep.indexOf(id)<0&&away.indexOf(id)<0&& !dutyOf(id,week);});
var tw=resolveRoles(mgr,p.ref,fk,keep,null,poolOf(mgr,p.ref,fk)).twelfth;
if(tw&&pool.indexOf(tw)>=0){keep.push(tw);pool.splice(pool.indexOf(tw),1);}
var sc=function(id){var v=pview(id);return v?worthOf(v)+0.1*(num(v.form,50)-50):0;};
pool.sort(function(a,b){return sc(b)-sc(a)||(a<b? -1:1);});
while(keep.length<11&&pool.length)keep.push(pool.shift());
away.forEach(function(id){
var d=dutyOf(id,week),v=pview(id),n=PD().nation(d.code);
if(noc[id]===d.to)return;
noc[id]=d.to;
news(mgr,'noc',line(MD().NEWS.noc,{player:v?v.name:id,nation:n?n.name:d.code,format:d.format==='Test'?'Test series':d.format+' series',week:d.to+1,team:p.name},mgr.id+':noc:'+id+':'+d.to));
});
return orderXI(keep.slice(0,11),null,{});
}

function tieCfg(mgr,fx,mine,opp){
var c=mgr.cur.comps[fx.comp],a=teamInfo(mine)||{};
if(fx.f==='TEST'|| !TC.Comp||typeof TC.Comp.tieRule!=='function')return null;
return{rule:TC.Comp.tieRule({comp:compIdOf(mgr,fx),nation:a.kind==='dom'?a.nation:null,ko: !!fx.ko,format:fx.f}),name:c?compName(mgr,c):'',
top:fx.ko&&c&&tieTop(c,mine,opp)==='b'?'B':'A'};
}
function startMatch(mgr,o){
need(mgr);
o=o||{};
var fx=advance(mgr);

if(fx&&fx.kind==='auction'){
if(o.auction!=='auto')throw err('auction','auction day first: TC.Manager.auction');
auctionAuto(mgr);
fx=advance(mgr);
}
if(!fx)return null;
var mine=postFor(mgr,fx.a)?fx.a:fx.b,opp=mine===fx.a?fx.b:fx.a,p=postFor(mgr,mine),fk=formatKey(p,fx.f);
if(delegated(mgr,'xi')||p.auto)mgr.tactics[mine].xi[fk]=keptPromises(mgr,mine,fk,autoXI(mgr,mine,fk));
var ids=dutyXI(mgr,p,fk,xiFor(mgr,mine,fk),fx.w),t=mgr.tactics[mine],venue=venueFor(mgr,fx),roles=resolveRoles(mgr,mine,fk,ids),hurt={};
ids.forEach(function(id){var J=injury(mgr,id);if(J)hurt[id]=J;});
var mood=null;
if(moodPost(p)){mood={};ids.forEach(function(id){mood[id]=moodNum(mgr,id);});}
var cfg={
format:fx.f,days:fx.d||undefined,teamA:buildTeam(mine,ids,fx.f,roles,hurt,mood),teamB:oppTeam(opp,fx.f),
seed:hash(mgr.id+':'+mgr.season+':'+fx.k)>>>0,venue:venue.stadium,venueName:venue.name,eventKey:fx.k,knockout:fx.ko||null,

home:fx.neutral?null:(fx.home||fx.a)===mine?'A':'B',


tieSO:fx.f!=='TEST',tie:tieCfg(mgr,fx,mine,opp),
competition:compIdOf(mgr,fx),level:fx.l,conditions:weatherFor(mgr,fx,venue),event:eventInfoFor(mgr,fx),
captain:{side:'A',id:null,name:mgr.short,plan:clone(t.plan),prompts:false}
};

if(isObj(mgr.prep)&&mgr.prep.k===fx.k&& !mgr.prep.paid&&TC.Pitch&&TC.Pitch.PREPS[mgr.prep.p]){
mgr.prep.paid=true;
if(hasDyn(p))finOut(mgr,p,'works',TC.Pitch.PREPS[mgr.prep.p].cost);
}
var tacOpt=mgr.settings&&mgr.settings.tactical===false?null:{know:knowFor(mgr,p)};
impactFor(mgr,cfg,mine,opp,ids,fk);
var mm=newMM(cfg,{key:fx.k,season:mgr.season,mgr:mgr.id,post:mine,opp:opp,fk:fk,tactics:t,tac:tacOpt});

var cfm=cfFrom(mgr.fields,t.fields);
if(cfm){mm.cf=cfm;syncHand(mm);}
mm.fx=clone(fx);
mm.roles={keeper:roles.keeper,captain:roles.captain,twelfth:roles.twelfth};
mm.debut={};


var DBs=isObj(mgr.debuts)?mgr.debuts:null;
ids.forEach(function(id){var r=recOf(id);if(r&&r.a<=21&& !(DBs&&has(DBs,id))&& !(r.S&&(r.S.T20||r.S.FC)))mm.debut[id]=true;});

try{var dst=derbyStart(mgr,mine,opp,fx);if(dst){mm.derby=dst;mm.fm.derby=dst;}}catch(e){}
seasonCall('start',mgr,mm,fx,p);
return mm;
}





function impactOn(mgr,compId,format){var IR=TC.ImpactRule;return!!IR&& !womenMgr(mgr)&&IR.applies({competition:compId,format:format});}

function benchFor(mgr,ref,fk,xi,format,ours){
var IR=TC.ImpactRule,host=IR.hostOf('tpl'),cap=IR.capOf('tpl'),inXi={};
xi.forEach(function(id){inXi[id]=1;});
var pool=(ours?poolOf(mgr,ref,fk):rosterOf(ref)).filter(function(id){return!inXi[id]&&activeId(id)&& !(ours&&injury(mgr,id));});
var rows=rowsOf(pool);
quotas(rows,format);
var osIn=rowsOf(xi).filter(function(r){return r.nation&&r.nation!==host;}).length;
var cand=rows.map(function(r){var c=IR.rowOf(r,{host:host});c.pl=r;return c;});
return IR.pickBench(cand,{cap:cap,osInXi:osIn}).map(function(c){return c.pl;});
}
function impactFor(mgr,cfg,mine,opp,ids,fk){
if(!impactOn(mgr,cfg.competition,cfg.format))return;
var IR=TC.ImpactRule;
cfg.impact={cap:IR.capOf('tpl'),host:IR.hostOf('tpl'),human:'A',
bench:{A:benchFor(mgr,mine,fk,ids,cfg.format,true),B:benchFor(mgr,opp,fk,cfg.teamB.players.map(function(pl){return pl.id;}),cfg.format,false)},
protect:[]};
}

function impactDay(mgr,fx,mine,fk,ids){
var c=mgr.cur.comps[fx.comp];
if(!impactOn(mgr,c?c.compId:fx.comp,fx.f))return null;
var IR=TC.ImpactRule,host=IR.hostOf('tpl');
var b=benchFor(mgr,mine,fk,ids,fx.f,true);
return{rule:IR.WORDS.rule,line:IR.WORDS.ruleLine,bench:b.map(function(r){return{id:r.id,name:r.name,short:r.short,role:r.role,overseas: !!(r.nation&&r.nation!==host)};})};
}

function newMM(cfg,meta){
meta=meta||{};
var fm=FMx().create(cfg);
batOnly(fm);

if(cfg.teamA&&cfg.teamA.ref)fm.teams.A.ref=cfg.teamA.ref;
if(cfg.teamB&&cfg.teamB.ref)fm.teams.B.ref=cfg.teamB.ref;
var t=meta.tactics||{bat:{def:0,ids:{}},bowl:{def:0,ids:{}},plan:cfg.captain?cfg.captain.plan:null};
var mm={v:1,key:meta.key||'friendly:'+cfg.seed,season:meta.season||null,mgr:meta.mgr||null,side:'A',post:meta.post||null,opp:meta.opp||null,fk:meta.fk||fmtKey(cfg.format),
fm:fm,agg:{bat:clone(t.bat.ids||{}),bowl:clone(t.bowl.ids||{}),defBat:isLevel(t.bat.def)?t.bat.def:0,defBowl:isLevel(t.bowl.def)?t.bowl.def:0},
human:null,humanBalls:0,log:[],usage:{bat:{},bowl:{}},calls:0,done:false};
if(meta.tac)mm.tac=newTac(isObj(meta.tac)?meta.tac:{});

var pref=t.plan&&t.plan.toss?t.plan.toss[cfg.format==='TEST'?'TEST':cfg.format]:null;
if(fm.toss&&fm.toss.winner===mm.side&&(pref==='bat'||pref==='bowl')&&fm.toss.decision!==pref)FMx().setToss(fm,{winner:mm.side,choice:pref});
hooksOf(mm);
return mm;
}



function batOnly(fm){
var out={},any=false;
['A','B'].forEach(function(s){
var T=fm&&fm.teams?fm.teams[s]:null;
(T&&Array.isArray(T.players)?T.players:[]).forEach(function(p){
if(p&&p.noBowl){p.bowl=null;p.partTime=false;out[p.id]=true;any=true;}
});
});
if(!any)return;
(fm&&Array.isArray(fm.innings)?fm.innings:[]).forEach(function(inn){
if(!inn||num(inn.balls,0)>0|| !Array.isArray(inn.bowlers))return;



var curE=inn.bowlers[inn.bowlerIdx],lastE=inn.bowlers[inn.lastBowlerIdx],cut=false;
for(var i=inn.bowlers.length-1;i>=0;i--){
var e=inn.bowlers[i];
if(e&&e.player&&out[e.player.id]&& !(e.target>0)&&inn.bowlers.length>2){inn.bowlers.splice(i,1);cut=true;}
}
if(!cut)return;
inn.lastBowlerIdx=lastE?inn.bowlers.indexOf(lastE): -1;
if(curE&&inn.bowlers.indexOf(curE)>=0)inn.bowlerIdx=inn.bowlers.indexOf(curE);
else{
inn.bowlerIdx= -1;
for(var j=0;j<inn.bowlers.length;j++)if(j!==inn.lastBowlerIdx&&num(inn.bowlers[j].target,0)>0&&FMx().chooseBowler(fm,j).ok)break;
if(inn.bowlerIdx<0)for(var k=0;k<inn.bowlers.length;k++)if(FMx().chooseBowler(fm,k).ok)break;
}
});
}
function hooksOf(mm){
if(!mm.__hooks)Object.defineProperty(mm,'__hooks',{value:{},enumerable:false,writable:true,configurable:true});
return mm.__hooks;
}
function on(mm,ev,fn){
var H=hooksOf(mm);
(H[ev]||(H[ev]=[])).push(fn);
return function(){var l=H[ev];if(l){var i=l.indexOf(fn);if(i>=0)l.splice(i,1);}};
}
function emit(mm,ev,a,b){
var l=hooksOf(mm)[ev];
if(!l)return;
l.slice().forEach(function(fn){try{fn(a,b);}catch(e){if(root.console)console.error('[TC.Manager] '+ev,e);}});
}

function friendly(o){
o=o||{};
if(!o.teamA|| !o.teamB)throw err('teams','teamA and teamB');
var plan=fixPlan(o.plan||null),agg=o.agg||{};
var t={plan:plan,bat:{def:isLevel(agg.bat)?agg.bat:0,ids:isObj(agg.batIds)?agg.batIds:{}},bowl:{def:isLevel(agg.bowl)?agg.bowl:0,ids:isObj(agg.bowlIds)?agg.bowlIds:{}}};
var cfg={format:o.format||'T20',days:o.days||undefined,teamA:o.teamA,teamB:o.teamB,seed:num(o.seed,1)>>>0,
battingFirst:o.battingFirst==='A'||o.battingFirst==='B'?o.battingFirst:undefined,knockout: !!o.knockout,
captain:o.captain===false?null:{side:'A',id:null,name:'Manager',plan:plan,prompts:false},venue:o.venue||null,conditions:o.conditions||null};
var mm=newMM(cfg,{key:o.key||'friendly:'+cfg.seed,tactics:t,fk:fmtKey(cfg.format),tac:o.tac?(isObj(o.tac)?o.tac:{}):null});

var cfm=o.fields?cfFrom(o.fields,o.book):null;
if(cfm){mm.cf=cfm;syncHand(mm);}
return mm;
}


function cur(mm){return FMx().currentInnings(mm.fm);}
function live(mm){var inn=cur(mm);return!!inn&& !mm.fm.result&&inn.status==='in_progress';}
function batLevel(mm,id){var v=mm.agg.bat[id];return isLevel(v)?v:mm.agg.defBat|0;}
function bowlLevel(mm,id){var v=mm.agg.bowl[id];return isLevel(v)?v:mm.agg.defBowl|0;}
function aggFmt(format){return format==='TEST'?'TEST':format==='ODI'?'ODI':'T20';}


function duelFor(fm,inn,add,extra,bowlerType,field){
var S=SimM(),T=S.TUNING,test=fm.format==='TEST',fr=0;
if(!test&&TC.Fielding&&typeof TC.Fielding.fieldIntent==='function'){
try{fr=TC.Fielding.fieldIntent(field||S.fieldFor(fm,bowlerType,inn,S.matchCtx(fm,inn))).intent*num(T.fieldRead,1);}catch(e){fr=0;}
}
var read=test?num(T.test.duelRead,0.5):num(T.duelRead,0.5);
var d={intent:r4((fr+add)/(read||0.5)),sigma:r4(num(extra&&extra.sigma,1)*(test?num(T.test.sigma,1):1))};
if(extra&&extra.loft)d.loft=extra.loft;
if(extra&&extra.leave&&extra.leave!==1)d.leave=extra.leave;
return d;
}


function nudgeOf(add,ex){
var n={intentAdd:r4(num(add,0))};
if(ex&&ex.loft)n.loft=r4(ex.loft);
if(ex&&typeof ex.leave==='number'&&ex.leave!==1)n.leave=r4(ex.leave);
if(ex&&typeof ex.sigma==='number'&&ex.sigma!==1)n.sigma=r4(ex.sigma);
if(ex&&typeof ex.mis==='number'&&ex.mis!==1)n.mis=r4(ex.mis);
return n;
}

function ballOpts(mm){
if(!live(mm))return null;
var fm=mm.fm,inn=cur(mm),F=aggFmt(fm.format);

if(mm.human&&(!FMx().humanBall||FMx().humanBall(fm)!==null))return{kind:null,level:0,human:true};
if(inn.battingSide===mm.side){
var st=FMx().striker(fm),lv=st&&st.player?batLevel(mm,st.player.id):0;
if(!lv)return{kind:'bat',level:0};
var A=aggSit(fm,inn,lv,TUNE.agg.bat[F][String(lv)]||{});
return{kind:'bat',level:lv,bat:nudgeOf(A.i,A)};
}
if(inn.bowlingSide===mm.side){
var b=FMx().currentBowler(fm),lb=b&&b.player?bowlLevel(mm,b.player.id):0;
return{kind:'bowl',level:lb,bowl:lb!==0};
}
return{kind:null,level:0};
}


function testBallPlan(fm,inn,plan){
var X=SimM().TUNING.test,ts=FMx().testState(fm,inn);
if(!X|| !ts)return;
var fresh=clamp(1-num(ts.ballOvers,0)/20,0,1),wear=num(ts.wear,0),o=plan.opts;
plan.quality=r4(clamp(plan.quality+X.baseQ,0,1));
if(plan.type==='spin'){o.moveMul=r4(o.moveMul*(1+X.wearTurn*wear));plan.quality=r4(clamp(plan.quality+X.wearQ[0]*wear,0,1));}
else{o.moveMul=r4(o.moveMul*(1+X.newSwing*fresh));plan.quality=r4(clamp(plan.quality+X.ballQ*fresh+X.wearQ[1]*wear,0,1));}
o.wideRate=r4(o.wideRate*0.45);
}

function rated(p,shift){
if(!p|| !shift)return p;
var q=U.shallowMerge({},p),R=U.shallowMerge({},p.ratings||{});
for(var k in shift)if(has(shift,k)&&typeof R[k]==='number')R[k]=clamp(R[k]+shift[k],1,99);
q.ratings=R;
return q;
}
function tiltPlan(plan,level,phase,k){
var P=(phase==='death'&&plan.type!=='spin'?TUNE.agg.bowl.death:TUNE.agg.bowl.plan)[String(level)];
if(!P|| !plan.opts|| !plan.opts.bias)return;
k=num(k,1);
var len=plan.opts.bias.length,ln=plan.opts.bias.line,spin=plan.type==='spin';
function add(o,key,v){if(v&&o&&has(o,key))o[key]=o[key]+v*k;}
add(len,'full',P.full);add(len,'good',P.good);add(len,'short',P.short);
if(!spin){add(len,'yorker',P.york);add(len,'bouncer',P.bounce);}
add(ln,'middle',P.mid);add(ln,'off',P.off);add(ln,'leg',P.leg);
[len,ln].forEach(function(o){
var s=0,k;
for(k in o)if(has(o,k)){if(!(o[k]>0.002))o[k]=0.002;s+=o[k];}
for(k in o)if(has(o,k))o[k]=r4(o[k]/s);
});
if(P.pace)plan.opts.speedScale=r4(plan.opts.speedScale*(1+P.pace*k));
if(P.wide)plan.opts.wideRate=r4(plan.opts.wideRate*(1+(P.wide-1)*k));
if(P.nb)plan.opts.noBallRate=r4(plan.opts.noBallRate*(1+(P.nb-1)*k));
plan.plan=level>0?'attack':'hold';
}

function planNext(mm){
var o=ballOpts(mm);
if(!o||o.human)return null;
if(tacOn(mm))return planNextTac(mm);
if(mm.cf||mm.fm.handField)syncHand(mm,null);
var S=SimM(),fm=mm.fm,inn=cur(mm),r=U.makeRng(fm.rngState),opts={prepare:false};
if(o.bat)opts.bat=o.bat;
else if(o.bowl){


var ctx=S.matchCtx(fm,inn),bw=FMx().currentBowler(fm),B=(TUNE.agg.bowl[aggFmt(fm.format)]||{})[String(o.level)]||{};
var plan=S.aiBowl({bowler:rated(bw.player,B.rate),matchCtx:ctx,rng:r});
if(fm.format==='TEST'&&fm.test)testBallPlan(fm,inn,plan);
tiltPlan(plan,o.level,ctx.phase,num(B.tilt,1));
if(B.q)plan.quality=r4(clamp(plan.quality+B.q,0,1));
var d=S.makeDelivery(plan,r);
opts.delivery=d;
if(B.i||B.loft||(B.sigma&&B.sigma!==1))opts.bat=nudgeOf(num(B.i,0),B);
}
var ball=S.planBall(fm,r,opts);
if(!ball)return null;
fm.rngState=r.seed();
ball.agg=o.kind&&o.level?{kind:o.kind,level:o.level}:null;
ball.at={inn:fm.current,deliveries:inn.deliveries,balls:inn.balls};
return ball;
}
function tickerText(br,wk){
if(wk)return'OUT';
if(br.boundary===6)return'SIX';
if(br.boundary===4)return'FOUR';
if(br.extrasType==='wide')return'WIDE';
if(br.extrasType==='noball')return'NO BALL'+(br.runs?' +'+br.runs:'');
if(br.byes)return br.byes+(br.byesType==='bye'?' BYE':' LEG BYE')+(br.byes===1?'':'S');
if(!br.runs)return'DOT';
return br.runs+(br.runs===1?' RUN':' RUNS');
}
function label(balls){return Math.floor(balls/6)+'.'+(balls%6+1);}


function shotStamp(ball){
var ch=ball&&ball.choice;
if(!ch)return null;
var c=ball.contact||{},d=ball.delivery||{};
return{m:ch.mode||(ch.shot?'drive':'leave'),l:ch.lofted?1:0,c:c.connected?1:0,e:c.edge&&c.edge!=='none'?c.edge:0,
mo:c.missOutcome||0,bt:d.bowlerType||null,b:c.bouncer?1:0,n:c.shotName||null};
}

function applyPlanned(mm,ball,o){
if(!ball|| !live(mm))return null;
var fm=mm.fm,inn=cur(mm),Ma=TC.Match;
if(ball.at&&(ball.at.inn!==fm.current||ball.at.deliveries!==inn.deliveries))return null;
var st=FMx().striker(fm),ns=FMx().nonStriker(fm),bw=FMx().currentBowler(fm);
if(ball.striker&&ball.striker!==st)return null;
var before={inn:fm.current,balls:inn.balls,runs:inn.runs,w:inn.wickets,fb:fm.balls|0};
var res=FMx().applyBall(fm,ball.ballResult,{sim:true});
var br=ball.ballResult,wk=inn.wickets>before.w;
var outBat=wk?(br.dismissal&&br.dismissal.how==='run_out'&&br.dismissal.nonStriker&&ns?ns:st):null;
var ev={
inn:before.inn,over:Math.floor(before.balls/6),ball:label(before.balls),batter:st.short,batterId:st.player.id,bowler:bw.short,bowlerId:bw.player.id,
runs:br.runs|0,extras:(br.extras|0)+(br.byes|0),extrasType:br.extrasType||(br.byes?br.byesType:null),boundary:br.boundary||null,
wicket:wk?{how:br.dismissal?br.dismissal.how:'out',batterId:outBat&&outBat.player?outBat.player.id:null,batter:outBat?outBat.short:null,
text:outBat&&Ma&&Ma.dismissalText?Ma.dismissalText(outBat.out):''}:null,
score:inn.runs+'/'+inn.wickets,text:tickerText(br,wk),events:res.events.slice(),agg:ball.agg||null,
ours:inn.battingSide===mm.side?'bat':'bowl',commentary:null,


kmh:ball.delivery&&ball.delivery.speed>0?Math.round(ball.delivery.speed*3.6):null,sh:shotStamp(ball)
};
var notable=wk|| !!br.boundary||res.events.indexOf('fifty')>=0||res.events.indexOf('hundred')>=0;
if(notable&& !(o&&o.commentary===false)&&TC.Commentary&&TC.Commentary.forBall){
try{
ev.commentary=TC.Commentary.forBall({contact:ball.contact,play:ball.play,ballResult:br,match:inn,events:res.events,
rng:rngFor(mm.key+':c:'+fm.balls),batter:st,bowler:bw,fielder:br.dismissal?br.dismissal.fielder:null,freeHit:ball.contact&&ball.contact.freeHit});
}catch(e){ev.commentary=null;}
}

var u=mm.usage[ev.ours],lv=String(ball.agg?ball.agg.level:0),ul=u[lv]||(u[lv]={balls:0,runs:0,wkts:0});
if(!br.extrasType)ul.balls++;
ul.runs+=(inn.runs-before.runs);if(wk)ul.wkts++;


var pv=parBall(fm,inn,before.balls,before.w),dv=(inn.runs-before.runs)-(br.extrasType?0:pv.r)-((wk?1:0)-(br.extrasType?0:pv.w))*pv.wv;
ul.net=r2(num(ul.net,0)+(ev.ours==='bat'?dv: -dv));

if(TC.ManagerStory&& !br.extrasType){
var UPh=mm.usage.ph||(mm.usage.ph={}),phK=ev.ours+':'+TC.ManagerStory.phaseOfOver(fm,Math.floor(before.balls/6)),uph=UPh[phK]||(UPh[phK]={});
uph[lv]=(uph[lv]|0)+1;
}
if(ball.tac&&ball.tac.ours&&(ball.tac.src==='his'||ball.tac.src==='batter')&&ball.tac.plan&&ball.tac.plan!=='stock'){
var UP=mm.usage.plans||(mm.usage.plans={}),up=UP[ball.tac.plan]||(UP[ball.tac.plan]={balls:0,runs:0,wkts:0,net:0,fit:0});
if(!br.extrasType)up.balls++;
up.runs+=inn.runs-before.runs;if(wk)up.wkts++;up.net=r2(up.net-dv);if(ball.tac.fit)up.fit++;
}
mm.last={launch:ball.contact&&ball.contact.launch?ball.contact.launch:null,ev:ev,fielders:ball.fielders||null};
if(ball.tac&&tacOn(mm)){ev.tac={plan:ball.tac.plan,src:ball.tac.src};tacAfter(mm,ball,ev,res,before,inn);}
if(mm.cf||fm.handField)syncHand(mm);
mm.log.push(ev);
if(mm.log.length>LOG_MAX)mm.log.splice(0,mm.log.length-LOG_MAX);
emit(mm,'ball',ev,ball);
if(wk)emit(mm,'wicket',ev);
if(res.events.indexOf('over_complete')>=0)emit(mm,'over',ev);
if(res.events.indexOf('innings_break')>=0||res.events.indexOf('innings_over')>=0)emit(mm,'innings',ev);
if(fm.result){mm.done=true;emit(mm,'end',fm.result);}
else if(res.events.indexOf('over_complete')>=0&&cur(mm)&&cur(mm).bowlingSide===mm.side)emit(mm,'call',{kind:'bowler'});
return ev;
}
function ballNow(mm,o){if(mm.human)return null;return applyPlanned(mm,planNext(mm),o);}
function until(mm,pred,max,o){
var out=[],cap=num(max,mm.fm.format==='TEST'?9000:4000);
while(out.length<cap&&live(mm)&& !mm.human){
if(typeof pred==='function'&&pred(mm))break;
var ev=ballNow(mm,o);
if(!ev)break;
out.push(ev);
}
return out;
}
function overNow(mm,o){
var out=[],startInn=mm.fm.current;
while(live(mm)&& !mm.human){
var ev=ballNow(mm,o);
if(!ev)break;
out.push(ev);
if(ev.events.indexOf('over_complete')>=0||mm.fm.current!==startInn||mm.fm.result)break;
if(out.length>60)break;
}
return out;
}
function inningsNow(mm,o){var i=mm.fm.current;return until(mm,function(m){return m.fm.current!==i;},null,o);}
function sessionNow(mm,o){
var FM=FMx(),p=FM.isTest(mm.fm)?FM.skipPredicate(mm.fm,'session'):null;
return p?until(mm,function(m){return p(m.fm);},null,o):overNow(mm,o);
}

function toEnd(mm,o){if(mm&&mm.fm&&mm.fm.impact)mm.fm.impact.human=null;return until(mm,null,null,o);}












var PLANS={



new_ball_swing:{types:'pace',obj:'wickets',len:{full:0.55,good:0.45},line:{off:0.8,middle:0.2},swing:0.15,slower: -0.03,
field:{preset:null,tweak:['slip2','gully']}},
short_ball_trap:{types:'pace',obj:'wickets',len:{short:0.5,bouncer:0.5},line:{middle:0.55,leg:0.3,off:0.15},slower: -0.02,
field:{preset:null,tweak:['deepSquareLeg','fineLeg']}},
spin_squeeze:{types:'spin',obj:'pressure',len:{good:0.75,full:0.25},line:{middle:0.6,off:0.4},slower:0.04,
field:{preset:null,tweak:[]}},
containment:{types:'any',obj:'contain',len:{good:0.7,short:0.15,full:0.15},line:{off:0.85,middle:0.15},
field:{preset:'defensive',tweak:[]}},
death_yorkers:{types:'pace',obj:'contain',len:{yorker:0.65,full:0.2,bouncer:0.15},line:{off:0.45,middle:0.55},slower:0.06,
field:{preset:null,tweak:['longOn','longOff']}},
tail_attack:{types:'any',obj:'wickets',len:{yorker:0.35,full:0.3,bouncer:0.35},lenSpin:{full:0.5,good:0.5},line:{middle:0.8,off:0.2},
field:{preset:null,tweak:['shortLeg','slip2']}}
};
var PLAN_IDS=['new_ball_swing','short_ball_trap','spin_squeeze','containment','death_yorkers','tail_attack'];


function OBJ(){return TUNE.tac.obj;}
var LEN_KEYS=['yorker','full','good','short','bouncer'],LINE_KEYS=['off','middle','leg'];
var VARS={pace:['stock','slower','yorker','bouncer','inswing','outswing'],spin:['stock','flight','arm','wrong']};

function tacOn(mm){return!!(mm&&mm.tac&&mm.tac.on);}
function newTac(o){
o=o||{};
return{v:1,on:true,know:clamp(num(o.know,0.3),0,0.9),plans:{def:null,bowlers:{},batters:{}},next:null,
fat:{},mem:{},seen:{},conf:{},balls:[],overs:[],bat:{},ai:{},ints:[],cur:null,pships:{}};
}
function fixTac(t){
if(!isObj(t))return null;
var n=newTac(t);
n.on=t.on!==false;
['fat','mem','seen','conf','bat','ai','pships'].forEach(function(k){if(isObj(t[k]))n[k]=t[k];});
['balls','overs','ints'].forEach(function(k){if(Array.isArray(t[k]))n[k]=t[k];});
if(isObj(t.plans)){
n.plans.def=t.plans.def||null;
if(isObj(t.plans.bowlers))n.plans.bowlers=t.plans.bowlers;
if(isObj(t.plans.batters))n.plans.batters=t.plans.batters;
}
n.next=isObj(t.next)?t.next:null;
n.cur=isObj(t.cur)?t.cur:null;
return n;
}

function planDef(p,type){
if(!p)return null;
var spin=type==='spin',P;
if(typeof p==='string'){
P=PLANS[p];
if(!P||(P.types==='spin'&& !spin)||(P.types==='pace'&&spin))return null;

var tl=spin&&P.lenSpin?P.lenSpin:P.len,slot=spin?'__dS':'__dP',c=P[slot];
if(c&&c.len===tl&&c.line===P.line&&c.field===P.field&&c.obj===P.obj&&c.slower===num(P.slower,0)&&c.swing===num(P.swing,0))return c;
c={id:p,obj:P.obj,len:tl,line:P.line,slower:num(P.slower,0),swing:num(P.swing,0),field:P.field,exec:'consistent',custom:false};
Object.defineProperty(P,slot,{value:c,enumerable:false,writable:true,configurable:true});
return c;
}
if(!isObj(p))return null;

if(typeof p.preset==='string'&&PLANS[p.preset]){
var base=planDef(p.preset,type);
if(!base)return null;
var cf=isObj(p.field)&&typeof p.field.custom==='string'?p.field.custom:null;
return{id:base.id,obj:base.obj,len:base.len,line:base.line,slower:base.slower,swing:base.swing,
field:cf?{preset:null,tweak:[],custom:cf}:base.field,exec:base.exec,custom:false};
}
var len={},line={};
if(p.length&&p.length!=='mixed'&&LEN_KEYS.indexOf(p.length)>=0&& !(spin&&(p.length==='bouncer'||p.length==='yorker')))len[p.length]=1;
else len=spin?{full:0.4,good:0.6}:{full:0.3,good:0.5,short:0.2};
if(p.line==='stumps')line.middle=1;else if(p.line==='leg')line.leg=1;else if(p.line==='wide')line.off=1;else if(p.line==='off'){line.off=0.8;line.middle=0.2;}
else line={off:0.6,middle:0.4};
var v=String(p.variation||'none'),slower=0,swing=0;
if(v==='slower'||v==='flight')slower=0.06;
else if(v==='swing')swing=0.2;
else if(v==='bouncer'&& !spin){len={short:0.4,bouncer:0.6};}
else if(v==='yorker'&& !spin){len={yorker:0.8,full:0.2};}
var f=isObj(p.field)&&typeof p.field.custom==='string'?{preset:null,tweak:[],custom:p.field.custom}:
isObj(p.field)?{preset:TC.Fielding&&TC.Fielding.PRESETS&&TC.Fielding.PRESETS[p.field.preset]?p.field.preset:null,
tweak:(Array.isArray(p.field.tweak)?p.field.tweak:[]).filter(function(x){return typeof x==='string';}).slice(0,2)}:null;
return{id:'custom',obj:OBJ()[p.objective]?p.objective:'pressure',len:len,line:line,slower:slower,swing:swing,field:f,
exec:p.execution==='adaptive'||p.execution==='surprise'?p.execution:'consistent',custom:true};
}




function choosePlan(mm,inn,bwE,stE,ctx,side,peek){
var S=SimM(),T=TUNE.tac.ai,spin=bwE&&bwE.type==='spin',ph=ctx.phase,bb=stE?num(stE.balls,0):20,test=mm.fm.format==='TEST';
if(!mm.__tail)Object.defineProperty(mm,'__tail',{value:{},enumerable:false,writable:true,configurable:true});
var tid=stE&&stE.player?String(stE.player.id):'-';
if(!has(mm.__tail,tid))mm.__tail[tid]= !!(stE&&stE.player&&typeof S.batSkill==='function'&&S.batSkill(stE.player)<num(S.TUNING.tailSkill,36)+8);
var tail=mm.__tail[tid];
var pick=null;
if(tail)pick='tail_attack';
else if(spin)pick='spin_squeeze';
else if(ph==='death')pick='death_yorkers';
else if(ph==='pp'||(test&&inn.test&&num(inn.test.ballOvers,99)<15))pick='new_ball_swing';
else if(bb<6)pick='short_ball_trap';
else if(inn.target&& !test){
var left=isFinite(inn.oversLimit)?inn.oversLimit*6-inn.balls:0,need=inn.target-inn.runs;
if(left>0&&need*6/left<6)pick='containment';
}

var mem=mm.tac.ai[side]||(peek?{}:(mm.tac.ai[side]={})),id=bwE&&bwE.player?bwE.player.id:'-';
var held=mem[id];
if(held&&held.until>inn.balls)return held.plan;
var lastOver=mm.tac.overs.length?mm.tac.overs[mm.tac.overs.length-1]:null,pship=inn.partnership?num(inn.partnership.runs,0):0;
var leaked=lastOver&&lastOver.inn===mm.fm.current&&lastOver.bw===id&&lastOver.runs>=(test?8:T.leak);
if((leaked||pship>=T.pship)&&pick){
var alt={new_ball_swing:'short_ball_trap',short_ball_trap:'containment',spin_squeeze:'containment',containment:spin?'spin_squeeze':'short_ball_trap',
death_yorkers:'short_ball_trap',tail_attack:'tail_attack'}[pick];
if(alt&&planDef(alt,bwE.type)){if(!peek)mem[id]={plan:alt,until:inn.balls+6*T.hold,why:leaked?'leak':'pship'};return alt;}
}
return pick;
}

function planNow(mm,inn,bwE,stE,ctx,peek){
var T=mm.tac,ours=inn.bowlingSide===mm.side,type=bwE?bwE.type:'medium',p=null,src='ai';
if(ours){
var bid=stE&&stE.player?stE.player.id:null,bwid=bwE&&bwE.player?bwE.player.id:null;
if(bid&&T.plans.batters[bid]&&planDef(T.plans.batters[bid],type)){p=T.plans.batters[bid];src='batter';}
else if(bwid&&T.plans.bowlers[bwid]&&planDef(T.plans.bowlers[bwid],type)){p=T.plans.bowlers[bwid];src='his';}
else if(T.plans.def&&planDef(T.plans.def,type)){p=T.plans.def;src='his';}
else{p=choosePlan(mm,inn,bwE,stE,ctx,inn.bowlingSide,peek);src='assist';}
}else p=choosePlan(mm,inn,bwE,stE,ctx,inn.bowlingSide,peek);
var def=planDef(p,type);
return{id:def?def.id:'stock',def:def,src:def?src:'stock'};
}

function fatOf(mm,id){return clamp(num(mm.tac.fat[id],0),0,1);}
function fatShift(f,type){
var F=TUNE.tac.fatigue;
if(!(f>0.02))return null;
var s={accuracy: -F.acc*f,variation: -F.vari*f};
if(type!=='spin')s.pace= -F.pace*f;
return s;
}
function addShift(a,b){
if(!a)return b;if(!b)return a;
var o={},k;
for(k in a)if(has(a,k))o[k]=a[k];
for(k in b)if(has(b,k))o[k]=num(o[k],0)+b[k];
return o;
}

function execK(p,f,mode){
var E=TUNE.tac.exec,r=p&&p.ratings?p.ratings:{};
return r4(clamp((E.base+E.acc*num(r.accuracy,50)/99)*(1-E.fatigue*f)*num(E[mode],1),0.05,1.6));
}

function pullPlan(plan,def,k,one,acc,f){
var P=TUNE.tac.pull,o=plan.opts;
if(!o|| !o.bias)return;
var spin=plan.type==='spin',len=o.bias.length,ln=o.bias.line;
var tl=def?def.len:null,tn=def?def.line:null,slower=def?def.slower:0,swing=def?def.swing:0,kk=k;
if(one){
kk=k*TUNE.tac.next;
if(one.length&&LEN_KEYS.indexOf(one.length)>=0&& !(spin&&(one.length==='yorker'||one.length==='bouncer'))){tl={};tl[one.length]=1;}
if(one.line==='stumps')tn={middle:1};else if(one.line==='leg')tn={leg:1};else if(one.line==='off'||one.line==='wide')tn={off:1};
var v=String(one.variation||'');
if(v==='slower'||v==='flight')slower=0.25;
else if(v==='yorker'&& !spin){tl={yorker:1};}
else if(v==='bouncer'&& !spin){tl={bouncer:1};}
else if(v==='inswing'||v==='outswing'||v==='swing')swing=0.3;
else if(v==='arm'||v==='wrong')plan.plan=v==='wrong'?'wrong_un':'arm';
if(v==='wrong'&&spin&&o.spinDir)o.spinDir= -o.spinDir;
}


var BB=SimM().BOWL_BAD,lo=clamp(num(plan.loose,0),0,0.9),bl=BB?BB.len[spin?'spin':'pace']:null;
blendDist(len,missOf(tl,acc,f,spin),clamp(P.len*kk,0,0.85),bl,bl?lo:0);
blendDist(ln,tn,clamp(P.line*kk,0,0.85),BB?BB.line:null,BB?lo*num(BB.lineShare,0.8):0);
if(slower)o.bias.slower=r4(clamp(o.bias.slower+P.slower*kk*(slower/0.05),0,0.5));
if(swing&& !spin)o.moveMul=r4(o.moveMul*(1+P.swing*kk*(swing/0.2)));
if(def&&def.id!=='stock')plan.plan=def.id;
}


function blendDist(dist,target,w,bad,L){
if(!dist|| !target)return;
var s=0,key;
for(key in target)if(has(target,key)&&has(dist,key))s+=target[key];
if(!(s>0))return;
for(key in dist){
if(!has(dist,key))continue;
var b=bad&&has(bad,key)?bad[key]*L:0,c=L<1?Math.max(0,dist[key]-b)/(1-L):dist[key];
dist[key]=b+(1-L)*(c*(1-w)+w*(has(target,key)?target[key]/s:0));
}
var t=0;
for(key in dist)if(has(dist,key)){if(!(dist[key]>0.002))dist[key]=0.002;t+=dist[key];}
for(key in dist)if(has(dist,key))dist[key]=r4(dist[key]/t);
}


function missOf(tl,acc,f,spin){
if(!tl)return tl;
var H=TUNE.tac.hit,out={},a=clamp(num(acc,50)/99,0,1),fv=num(f,0),key;
for(key in tl){
if(!has(tl,key))continue;
var h=H[key]||[0.85,0.1],p=clamp(h[0]+h[1]*a-H.fatigue*fv,0.2,0.98),miss=H.miss[key]||['full'];
putLen(out,spin,key,tl[key]*p);
for(var i=0;i<miss.length;i++)putLen(out,spin,miss[i],tl[key]*(1-p)/miss.length);
}
return out;
}
function putLen(out,spin,k2,v){if(spin&&(k2==='yorker'||k2==='bouncer'))k2=k2==='yorker'?'full':'short';out[k2]=num(out[k2],0)+v;}


function traitsOf(mm,p){
if(!mm.__tr)Object.defineProperty(mm,'__tr',{value:{},enumerable:false,writable:true,configurable:true});
var c=mm.__tr,id=String(p.id);
if(c[id])return c[id];
var R=p.ratings||{},N=TUNE.tac.traits.noise,sr=null,W=Wd();
var h=function(k){return(hash('trait:'+id+':'+k)%2001)/1000-1;};
if(W&&p.world!==false){try{var st=W.stats(id,'T20');if(st&&st.balls>=240&&st.sr)sr=st.sr;}catch(e){sr=null;}}
var t={
short:r4(clamp((num(R.vsPace,50)-55)/45+N*h('short'),-1,1)),
front:r4(clamp((num(R.timing,50)-55)/45+N*h('front'),-1,1)),
swing:r4(clamp(((num(R.vsPace,50)+num(R.temperament,50))/2-55)/45+N*h('swing'),-1,1)),
spin:r4(clamp((num(R.vsSpin,50)-55)/45+N*h('spin'),-1,1)),
off:r4(clamp((num(R.temperament,50)-55)/45-(sr?(sr-125)/60:0)+N*h('off'),-1,1))
};
c[id]=t;
return t;
}


function memW(m,key){
if(!m|| !m.k|| !m.k[key])return 0;
var e=m.k[key];
return e[0]*Math.pow(TUNE.tac.memory.decay,m.n-e[1]);
}
function memAdd(m,key){
var D=TUNE.tac.memory.decay,w=memW(m,key)+1;
m.g=Math.max(num(m.g,0)*D,w);
var e=m.k[key];
if(e){e[0]=r4(w);e[1]=m.n+1;}else m.k[key]=[r4(w),m.n+1];
m.n++;
}


var BK_LEN='yfgsb',BK_LINE='oml',BK_STR={};
function ballKey(d){
var t=d.bowlerType==='spin'?1:0,l=BK_LEN.indexOf(String(d.length||'g').charAt(0)),n=BK_LINE.indexOf(String(d.line||'o').charAt(0)),v=d.variation==='slower'?1:0;
if(l<0||n<0)return(t?'s':'p')+String(d.length||'g').charAt(0)+String(d.line||'o').charAt(0)+(v?'v':'');
var i=((t*5+l)*3+n)*2+v,k=BK_STR[i];
if(!k)k=BK_STR[i]=(t?'s':'p')+BK_LEN.charAt(l)+BK_LINE.charAt(n)+(v?'v':'');
return k;
}



function batSit(fm,inn){
if(inn&&fm.format==='TEST'&&TUNE.long.on)return longSit(fm,inn);
if(!inn||fm.format==='TEST'|| !isFinite(inn.oversLimit))return null;
var total=inn.oversLimit*6,left=Math.max(0,total-inn.balls),share=total?left/total:0,wk=inn.wickets|0;
var ph=FMx().phaseOf?FMx().phaseOf(fm,Math.floor(inn.balls/6)):'middle';
var need=inn.target?inn.target-inn.runs:null,rrr=need!==null&&left>0?need*6/left:null;
var DG=TUNE.sit.danger,danger=clamp(Math.max((wk-3)*(share>0.4?DG:0),(wk-5)*(share>0.2?DG:0)),0,1);
var comfort=rrr!==null?clamp((7.8-rrr)/2.5,0,1)*(wk>=3?1:0.5):0,press=rrr!==null?clamp((rrr-9.5)/3,0,1):0;
return{ph:ph,danger:danger,comfort:comfort,press:press,rrr:rrr};
}


function longSit(fm,inn){
var L=TUNE.long,F=FMx(),left=F&&typeof F.ballsLeft==='function'?num(F.ballsLeft(fm),0):0,wl=(inn.wicketsLimit||10)-(inn.wickets|0),save=0,rr=null;
if(left<=0||inn.status!=='in_progress')return{long:true,save:0,rr:null};
if(inn.inningsNo===3&&inn.target>0){
var need=inn.target-inn.runs;
rr=need>0?need*6/left:0;
if(need>0)save=Math.max(clamp((rr-L.saveRr[0])/Math.max(0.1,L.saveRr[1]-L.saveRr[0]),0,1),wl<=L.saveWl&&rr>3?1:0);
}else if(inn.inningsNo===2&&left/6<=L.saveOvers){
var lead=F.leadOf?num(F.leadOf(fm,inn.battingSide),0):0;
if(lead<0)save=1;
}
return{long:true,save:save,rr:rr};
}

function aggSit(fm,inn,lv,A){
var S=TUNE.sit,s=batSit(fm,inn),o={i:num(A.i,0),loft:num(A.loft,0),leave:num(A.leave,1),sigma:num(A.sigma,1),mis:1};
if(!s|| !lv)return o;
var k=Math.abs(lv);
if(s.long){
var L=TUNE.long;
if(!s.save)return o;
if(lv<0){o.mis*=1-L.saveMis[k-1]*s.save;o.sigma*=1-L.saveSigma[k-1]*s.save;}
else o.mis*=1+L.saveRisk*k*s.save;
return o;
}
if(lv<0){
var care=Math.max(s.danger,s.comfort),ci=(S.careI[k-1]!==undefined?S.careI[k-1]:S.careI[0])*care;
o.i*=1-ci+S.pressI*s.press;o.loft*=1-ci;
o.mis*=1-S.careMis*k*care;o.sigma*=1-S.careSigma*k*care;
}else{
var free=s.ph==='pp'||s.ph==='death'?1:0;
o.sigma=1+(o.sigma-1)*(1-S.freeSigma*free+S.midSigma*(1-free));
o.i+=S.freeI*k*free;
o.mis*=(1+S.dangerMis*k*s.danger)*(1+S.midMis*k*(1-free));
}
return o;
}
function isTail(mm,stE){
var S=SimM();
if(!mm.__tail)Object.defineProperty(mm,'__tail',{value:{},enumerable:false,writable:true,configurable:true});
var tid=stE&&stE.player?String(stE.player.id):'-';
if(!has(mm.__tail,tid))mm.__tail[tid]= !!(stE&&stE.player&&typeof S.batSkill==='function'&&S.batSkill(stE.player)<num(S.TUNING.tailSkill,36)+8);
return mm.__tail[tid];
}


function planFits(mm,id,inn,stE,bwE,ctx){
var F=TUNE.tac.fit,ph=ctx?ctx.phase:null,balls=stE?num(stE.balls,0):20,spin= !!bwE&&bwE.type==='spin';
var t=stE&&stE.player?traitsOf(mm,stE.player):{},test=mm.fm.format==='TEST';
var left=inn&&isFinite(inn.oversLimit)?inn.oversLimit*6-inn.balls:0,rrr=inn&&inn.target&&left>0?(inn.target-inn.runs)*6/left:null;
if(id==='new_ball_swing')return ph==='pp'||(test&&inn.test&&num(inn.test.ballOvers,99)<15)||num(t.swing,0)<=F.weak;
if(id==='short_ball_trap')return balls<6||num(t.short,0)<=F.weak;
if(id==='spin_squeeze')return spin&&(ph==='middle'||num(t.spin,0)<=F.weak);
if(id==='containment')return(rrr!==null&&rrr<7.5)||(balls>=F.set&& !isTail(mm,stE));
if(id==='death_yorkers')return ph==='death';
if(id==='tail_attack')return isTail(mm,stE);
return false;
}


function fieldFits(mm,preset,inn,stE,ctx){
var ph=ctx?ctx.phase:null,balls=stE?num(stE.balls,0):20;
var left=inn&&isFinite(inn.oversLimit)?inn.oversLimit*6-inn.balls:0,rrr=inn&&inn.target&&left>0?(inn.target-inn.runs)*6/left:null;
if(preset==='attacking')return balls<6||ph==='pp'||isTail(mm,stE);
if(preset==='defensive')return ph==='death'||(balls>=TUNE.tac.fit.set&& !isTail(mm,stE));
if(preset==='standard')return ph==='middle';
return false;
}

function hisField(fm,inn,ctx){
var c=fm.captain,cp=c&&c.plan&&c.side===inn.bowlingSide?c.plan:null,PR=TC.Fielding&&TC.Fielding.PRESETS;
if(!cp|| !PR)return null;
if(fm.capField&&fm.capField.inn===inn.inningsNo&&PR[fm.capField.preset])return fm.capField.preset;
var ph=ctx?ctx.phase:'middle',w=cp.field&&fm.format!=='TEST'?cp.field[ph==='pp'?'pp':ph==='death'?'death':'middle']:null;
return w&&w!=='auto'&&PR[w]?w:null;
}


function duelTac(mm,fm,inn,stE,d,P,lvBowl,B,key,fit){
var TT=TUNE.tac.traits,MR=TUNE.tac.memory,F=aggFmt(fm.format),ex={sigma:1,loft:0,leave:1,mis:1},add=0;
if(inn.battingSide===mm.side){
var lv=batLevel(mm,stE.player.id),A=lv?aggSit(fm,inn,lv,TUNE.agg.bat[F][String(lv)]||{}):null;
if(A){add+=A.i;ex.loft+=A.loft;ex.leave*=A.leave;ex.sigma*=A.sigma;ex.mis*=A.mis;}
}else if(lvBowl&&B){add+=num(B.i,0);ex.loft+=num(B.loft,0);ex.sigma*=num(B.sigma,1);}

if(fit){ex.mis*=1+fit.mis;ex.sigma*=1+fit.sigma;}
var ob=P.def?OBJ()[P.def.obj]:null;
if(ob){add+=ob.i;ex.loft+=ob.loft;}
var t=traitsOf(mm,stE.player),spin=d.bowlerType==='spin',lx=num(d.lineX,0);
var tv=spin?t.spin:d.length==='short'||d.length==='bouncer'?t.short:Math.abs(num(d.swing,0))>=1.2?t.swing:0;
if(tv){ex.mis*=1-TT.mis*tv;ex.sigma*=1-TT.sigma*tv;}
if(d.length==='yorker'||d.length==='full'||(d.length==='good'&&Math.abs(lx)<0.2)){tv=0.5*t.front;ex.mis*=1-TT.mis*tv;ex.sigma*=1-TT.sigma*tv;}
if(lx>0.2&&(d.length==='good'||d.length==='short')){ex.leave*=1+TT.leave*t.off;if(t.off<0)ex.mis*=1-TT.loose*t.off;}

var bid=String(stE.player.id),m=mm.tac.mem[bid],w=memW(m,key),seen=num(mm.tac.seen[bid],0);
var rd=Math.min(w,MR.cap),groove=m&&m.k?num(m.g,0):0;
ex.mis*=1-MR.read*rd;ex.sigma*=1-MR.readSigma*rd;

if(seen>=MR.minBalls&&groove>=MR.groove&&w<0.3)ex.mis*=MR.surprise;
var cf=clamp(num(mm.tac.conf[bid],0),-1,1);
ex.sigma*=1-TT.conf*cf;
ex.mis=clamp(ex.mis,0.5,1.6);ex.sigma=clamp(ex.sigma,0.7,1.4);
return nudgeOf(add,ex);
}



function planNextTac(mm){
var S=SimM(),FM=FMx(),fm=mm.fm,inn=cur(mm),r=U.makeRng(fm.rngState),T=mm.tac;
var ctx=S.matchCtx(fm,inn),bwE=FM.currentBowler(fm),stE=FM.striker(fm);
if(!bwE|| !bwE.player|| !stE|| !stE.player)return null;
var ours=inn.bowlingSide===mm.side,P=planNow(mm,inn,bwE,stE,ctx),bwid=String(bwE.player.id);
var one=ours&&T.next&&String(T.next.bowler)===bwid?T.next:null;
var f=fatOf(mm,bwid),lv=ours?bowlLevel(mm,bwid):0,B=lv?(TUNE.agg.bowl[aggFmt(fm.format)]||{})[String(lv)]||{}:null;

if(!mm.__rated)Object.defineProperty(mm,'__rated',{value:{},enumerable:false,writable:true,configurable:true});
var rc=mm.__rated[bwid],bowler=rc&&rc.f===f&&rc.lv===lv&&rc.src===bwE.player?rc.p:null;
if(!bowler){bowler=rated(bwE.player,addShift(B?B.rate:null,fatShift(f,bwE.type)));mm.__rated[bwid]={f:f,lv:lv,src:bwE.player,p:bowler};}
var plan=S.aiBowl({bowler:bowler,matchCtx:ctx,rng:r});
if(fm.format==='TEST'&&fm.test)testBallPlan(fm,inn,plan);
var mode=P.def?P.def.exec:'consistent';

var def=P.def;
if(def&&mode==='adaptive')def=adaptDef(mm,stE,def,plan.type);
if(def&&mode==='surprise'&&inn.balls%6===3)def=surpriseDef(def,plan.type);
var k=execK(bowler,f,mode);

if(def&& !one&&P.src!=='his'&&P.src!=='batter'&&dupOf(def.id,ctx,stE,bwE.type))k=r4(k*TUNE.tac.dup);
pullPlan(plan,def,k,one,bowler.ratings?bowler.ratings.accuracy:50,f);
if(lv){
tiltPlan(plan,lv,ctx.phase,num(B.tilt,1));
var bq=num(B.q,0),SS=TUNE.sit;

var atk=lv>0&&fm.format!=='TEST'&&(num(stE.balls,0)<SS.newBalls||isTail(mm,stE));
if(atk)bq+=SS.attackQ*lv;

if(lv<0&&fm.format!=='TEST'&&ctx.phase!=='death'&& !isTail(mm,stE))bq+=SS.settleQ*lv;
if(bq)plan.quality=r4(clamp(plan.quality+bq,0,1));
}

var FT=TUNE.tac.fit,fitK=0;
if(P.def&& !P.def.custom&& !one&&planFits(mm,P.def.id,inn,stE,bwE,ctx)){fitK=(P.src==='his'||P.src==='batter'?1:FT.assist)*(P.def.obj==='wickets'?num(FT.wickets,1):1);}
else if(ours&&P.def&&(P.src==='his'||P.src==='batter')&& !P.def.custom&& !one)plan.quality=r4(clamp(plan.quality+FT.miss.q,0,1));
var cf0=ours?hisField(fm,inn,ctx):null,ffit= !!cf0&&fieldFits(mm,cf0,inn,stE,ctx);
if(fitK)plan.quality=r4(clamp(plan.quality+FT.q*fitK,0,1));
if(ffit)plan.quality=r4(clamp(plan.quality+FT.field.q,0,1));
var fitN=fitK||ffit||atk?{mis:FT.mis*fitK+(ffit?FT.field.mis:0)+(atk?TUNE.sit.attackMis*lv:0),sigma:FT.sigma*fitK}:null;
var d=S.makeDelivery(plan,r);

var hand=mm.cf||fm.handField?syncHand(mm,P):null;
var pf= !hand&&P.def&&P.def.field?P.def.field:null,field=null;
if(pf&&(pf.preset||(pf.tweak&&pf.tweak.length))){

if(!mm.__fld)Object.defineProperty(mm,'__fld',{value:{f:null},enumerable:false,writable:true,configurable:true});
var fc=mm.__fld,ov=Math.floor(inn.balls/6);
if(!(fc.f&&fc.inn===fm.current&&fc.ov===ov&&fc.w===inn.wickets&&fc.bw===bwid&&fc.type===d.bowlerType&&fc.pf===pf)){
fc.inn=fm.current;fc.ov=ov;fc.w=inn.wickets;fc.bw=bwid;fc.type=d.bowlerType;fc.pf=pf;
fc.f=S.fieldFor(fm,d.bowlerType,inn,ctx,pf);
}
field=fc.f;
}
var bk=ballKey(d);
var opts={delivery:d,bat:duelTac(mm,fm,inn,stE,d,P,lv,B,bk,fitN),prepare:false,ctx:ctx};
if(field)opts.field=field;
var ball=S.planBall(fm,r,opts);
if(!ball)return null;
fm.rngState=r.seed();
ball.agg=lv?{kind:'bowl',level:lv}:inn.battingSide===mm.side&&batLevel(mm,stE.player.id)?{kind:'bat',level:batLevel(mm,stE.player.id)}:null;
ball.at={inn:fm.current,deliveries:inn.deliveries,balls:inn.balls};
ball.tac={plan:P.id,src:one?'one':P.src,want:one?oneWant(one,plan.type):def?wantOf(def):null,f:r4(f),k:k,one: !!one,ours:ours,bk:bk,
fit:fitK?1:0,ff:ffit?cf0:null};
return ball;
}


function dupOf(id,ctx,stE,type){
var ph=ctx.phase;
return(id==='death_yorkers'&&ph==='death')||(id==='new_ball_swing'&&ph==='pp')||(id==='spin_squeeze'&&type==='spin')||
(id==='short_ball_trap'&&stE&&num(stE.balls,20)<4);
}
function topKey(o){var b=null,bv= -1;for(var k in o)if(has(o,k)&&o[k]>bv){bv=o[k];b=k;}return b;}

function wantSet(o){
if(o&&o.__w)return o.__w;
var s=0,k,out=[];
for(k in o)if(has(o,k)&&k!=='__w')s+=o[k];
for(k in o)if(has(o,k)&&k!=='__w'&&o[k]>=0.2*s)out.push(k);
if(o)Object.defineProperty(o,'__w',{value:out,enumerable:false,writable:true,configurable:true});
return out;
}

function wantOf(def){
if(def.__want&&def.__want.len===def.len&&def.__want.line===def.line)return def.__want.w;
var w=[wantSet(def.len),wantSet(def.line)];
Object.defineProperty(def,'__want',{value:{len:def.len,line:def.line,w:w},enumerable:false,writable:true,configurable:true});
return w;
}
function oneWant(one,type){
var len=one.length?[one.length]:one.variation==='yorker'?['yorker']:one.variation==='bouncer'?['bouncer']:null;
var ln=one.line==='stumps'?['middle']:one.line==='leg'?['leg']:one.line==='off'||one.line==='wide'?['off']:null;
return[len,ln];
}
function adaptDef(mm,stE,def,type){
var m=mm.tac.mem[String(stE.player.id)],tl=topKey(def.len);
if(!m|| !tl)return def;
var pre=(type==='spin'?'s':'p')+tl.charAt(0),seen=0;
if(m.k)for(var k in m.k)if(has(m.k,k)&&k.indexOf(pre)===0)seen+=memW(m,k);
if(seen<3)return def;
var len={},n=0;
for(var key in def.len)if(has(def.len,key)){len[key]=key===tl?def.len[key]*0.6:def.len[key]+0.15;n++;}
if(n<2)len[type==='spin'?'full':'short']=0.4;
return{id:def.id,obj:def.obj,len:len,line:def.line,slower:def.slower+0.02,swing:def.swing,field:def.field,exec:def.exec,custom:def.custom};
}
function surpriseDef(def,type){
var tl=topKey(def.len),spin=type==='spin';
var flip=spin?(tl==='good'?{full:1}:{good:1}):(tl==='short'||tl==='bouncer'?{yorker:0.6,full:0.4}:{bouncer:0.7,short:0.3});
return{id:def.id,obj:def.obj,len:flip,line:def.line,slower:spin?0.06:def.slower,swing:def.swing,field:def.field,exec:def.exec,custom:def.custom};
}


function hitGeo(ball){
var c=ball.contact,p=ball.play,C=TC.Config,Sz=C&&C.POS&&C.POS.STRIKER?C.POS.STRIKER.z:8.95;
if(!c|| !c.connected|| !c.launch|| !c.launch.vel)return null;
var v=c.launch.vel,ang=Math.round(Math.atan2(v.x,-v.z)*180/Math.PI),dist=null;
if(p&&(p.result==='four'||p.result==='six'))dist=C?C.BOUNDARY_RADIUS:62;
else if(p&&p.catchBy&&p.chaser&&p.chaser.to)dist=Math.sqrt(p.chaser.to.x*p.chaser.to.x+(p.chaser.to.z-Sz)*(p.chaser.to.z-Sz));
else if(p&&p.collectPos)dist=Math.sqrt(p.collectPos.x*p.collectPos.x+(p.collectPos.z-Sz)*(p.collectPos.z-Sz));
return{dir:ang,dist:dist===null?null:Math.round(dist)};
}


function chanceOf(ball,wk){
var c=ball.contact||{},p=ball.play,ch=ball.choice||{};
if(wk)return null;
if(p&&p.dropped)return'drop';
if(p&&p.fellShort)return'edge_short';
if(c.missOutcome==='pad_not_out')return'lbw_appeal';
if(p&&p.misfield)return'misfield';
if(!c.connected&&c.missOutcome==='beaten'&&ch.shot)return'beaten';
if(c.connected&&c.edge&&c.edge!=='none')return'edge';
return null;
}
function fielderOf(mm,ball){
var p=ball.play,Ma=TC.Match,inn=cur(mm);
var ref=p?p.catchBy||p.chaser:null;
if(!ref|| !Ma||typeof Ma.fielderNameFor!=='function')return null;
var name=null;
try{name=Ma.fielderNameFor(inn,ref);}catch(e){name=null;}
return{name:name,label:p.fielderLabel||ref.label||null,act:p.catchBy?(p.result==='caught'?'catch':'drop'):p.misfield?'misfield':ref.action||'stop'};
}

function inWant(set,v){return!set||set.indexOf(v)>=0||(v==='bouncer'&&set.indexOf('short')>=0)||(v==='short'&&set.indexOf('bouncer')>=0);}


function tacAfter(mm,ball,ev,res,before,inn){
var T=mm.tac,K=TUNE.tac.keep,MR=TUNE.tac.memory,d=ball.delivery||{},br=ball.ballResult||{},tac=ball.tac||{};
var bid=String(ev.batterId),bw=String(ev.bowlerId),legal= !br.extrasType,wk= !!ev.wicket;

if(legal){
var m=T.mem[bid]||(T.mem[bid]={n:0,g:0,k:{}});
if(!m.k)m=T.mem[bid]={n:0,g:0,k:{}};
memAdd(m,tac.bk||ballKey(d));
T.seen[bid]=num(T.seen[bid],0)+1;
var cf=num(T.conf[bid],0),runs=br.runs|0;
cf+=runs>=4?0.08:runs>0?0.02: -0.01;
var chn=chanceOf(ball,wk);
if(chn==='beaten'||chn==='edge_short'||chn==='drop'||chn==='lbw_appeal')cf-=0.06;
T.conf[bid]=r4(clamp(cf,-1,1));
}
var chance=chanceOf(ball,wk),geo=hitGeo(ball),want=tac.want,got=[d.length||null,d.line||null,d.variation||'stock'];
var hit=want&&(want[0]||want[1])?inWant(want[0],got[0])&&inWant(want[1],got[1]):null;
ev.depth={shot:ball.choice?{type:ball.choice.shot||null,mode:ball.choice.mode,lofted: !!ball.choice.lofted,name:ball.contact?ball.contact.shotName||null:null}:null,
dir:geo?geo.dir:null,dist:geo?geo.dist:null,fielder:fielderOf(mm,ball),chance:chance,plan:tac.plan||'stock',src:tac.src||null,
want:want,got:got,hit:hit,fatigue:tac.f,ours: !!tac.ours};

T.balls.push({i:before.fb,inn:before.inn,o:ev.over,b:ev.ball,ours:tac.ours?1:0,bw:bw,bt:bid,plan:tac.plan||'stock',src:tac.src||null,
want:want,got:got,hit:hit,runs:(br.runs|0)+(br.extras|0)+(br.byes|0),x:br.extrasType||null,w:wk?1:0,how:wk?ev.wicket.how:null,
ch:chance,shot:ev.depth.shot?ev.depth.shot.type:null,dir:ev.depth.dir,dist:ev.depth.dist,f:tac.f});
if(T.balls.length>K.balls+30)T.balls.splice(0,T.balls.length-K.balls);

var bt=T.bat[bid]||(T.bat[bid]={plans:{},setup:[]}),pl=bt.plans[tac.plan||'stock']||(bt.plans[tac.plan||'stock']={balls:0,runs:0,outs:0,edges:0,beaten:0,leaves:0,shots:{}});
if(legal)pl.balls++;
pl.runs+=br.runs|0;
if(wk&&ev.wicket.batterId===ev.batterId)pl.outs++;
if(chance==='edge'||chance==='edge_short'||chance==='drop')pl.edges++;
if(chance==='beaten')pl.beaten++;
if(ball.choice&& !ball.choice.shot&&legal)pl.leaves++;
if(ev.depth.shot&&ev.depth.shot.type)pl.shots[ev.depth.shot.type]=(pl.shots[ev.depth.shot.type]|0)+1;
bt.setup.push({b:ev.ball,got:got,runs:br.runs|0,ch:chance,shot:ev.depth.shot?ev.depth.shot.type:null,plan:tac.plan||'stock'});
if(bt.setup.length>K.setup)bt.setup.shift();
if(wk){bt.out={b:ev.ball,how:ev.wicket.how,plan:tac.plan||'stock',setup:bt.setup.slice()};}

var o=T.cur;
if(!o||o.inn!==before.inn||o.over!==ev.over){
o=T.cur={inn:before.inn,over:ev.over,bw:bw,bowler:ev.bowler,plan:tac.plan||'stock',src:tac.src||null,ours:tac.ours?1:0,balls:0,runs:0,wkts:0,extras:0,
hit:0,aimed:0,chances:[],key:null,f0:tac.f,f1:tac.f,conf0:{},conf1:{}};
}
if(legal)o.balls++;
o.runs+=ev.runs+ev.extras;if(wk)o.wkts++;o.extras+=ev.extras;
if(hit!==null){o.aimed++;if(hit)o.hit++;}
if(chance)o.chances.push({b:ev.ball,kind:chance,batter:ev.batter});
var weight=wk?100:ev.boundary?10*ev.boundary:chance?5:0;
if(weight&&(!o.key||weight>o.key.weight))o.key={weight:weight,b:ev.ball,text:ev.text,batter:ev.batter,chance:chance,how:wk?ev.wicket.how:null};
if(!has(o.conf0,bid))o.conf0[bid]=num(T.conf[bid],0);
o.conf1[bid]=num(T.conf[bid],0);
var events=res.events||[],overDone=events.indexOf('over_complete')>=0||events.indexOf('innings_break')>=0||events.indexOf('innings_over')>=0|| !!mm.fm.result;
if(overDone)tacOverEnd(mm,o,inn,events);
tacInterrupts(mm,ev,ball,res,before,inn,chance);
if(T.next&&String(T.next.bowler)===bw&&ball.tac&&ball.tac.one)T.next=null;
}

function tacOverEnd(mm,o,inn,events){
var T=mm.tac,F=TUNE.tac.fatigue,fm=mm.fm,S=SimM();
var bowlSide=fm.teams[o.bowlSide||(inn?inn.bowlingSide:'B')];
var ctx=null;
try{ctx=S.matchCtx(fm,inn);}catch(e){ctx=null;}
var heat=ctx&&ctx.conditions?num(ctx.conditions.fatigue,1):1;
(bowlSide&&bowlSide.players?bowlSide.players:[]).forEach(function(p){
var id=String(p.id),f=num(T.fat[id],0);
if(id===o.bw){
var stam=p.ratings?num(p.ratings.stamina,50):50,spin=p.bowl==='spin'||p.style==='offspin'||p.style==='legspin';
f+=(F.over[0]+F.over[1]*(1-stam/99))*(spin?F.spin:1)*(1+F.heat*(heat-1));
}else f-=F.rest;
T.fat[id]=r4(clamp(f,0,1));
});
if(events.indexOf('session_end')>=0)for(var a in T.fat)if(has(T.fat,a))T.fat[a]=r4(Math.max(0,T.fat[a]-F.session));
if(events.indexOf('stumps')>=0)for(var b in T.fat)if(has(T.fat,b))T.fat[b]=r4(T.fat[b]*F.night);
o.f1=fatOf(mm,o.bw);
T.overs.push(o);
if(T.overs.length>TUNE.tac.keep.overs)T.overs.splice(0,T.overs.length-TUNE.tac.keep.overs);
T.cur=null;
if(o.ours&&o.f1>=F.tired&&o.f0<F.tired)pushInt(mm,'tiring',{bowler:o.bowler,bowlerId:o.bw,f:o.f1});
}

var INT_LEVEL={hundred:'crucial',close_call:'crucial',weather:'crucial',new_batter:'key',fifty:'key',tiring:'key',new_ball:'key',partnership:'key',phase:'all'};



function intLevel(kind,data,bowling){
if(kind==='close_call')return!bowling?'all':data&&data.kind==='drop'?'crucial':'key';
if(kind==='new_batter')return bowling?'key':'all';
return INT_LEVEL[kind]||'all';
}
function pushInt(mm,kind,data){
var T=mm.tac,L=(MD().TAC||{}).ints||{},inn=cur(mm),bowling= !!inn&&inn.bowlingSide===mm.side;

var S=(bowling?(MD().TAC||{}).suggest:(MD().TAC||{}).suggestBat||(MD().TAC||{}).suggest)||{};
var sg=S[kind]?suggestFor(mm,kind,data||{}):null;
if(sg)sg.text=pron(S[kind][1],data||{});
var it={kind:kind,level:intLevel(kind,data,bowling),over:cur(mm)?U.formatOvers(cur(mm).balls):null,data:data||{},text:line(L[kind],data||{},mm.key+':int:'+kind+':'+T.ints.length+':'+mm.fm.balls)||kind,
suggest:sg};
T.ints.push(it);
if(T.ints.length>20)T.ints.shift();
emit(mm,'interrupt',it);
}


function suggestFor(mm,kind,data){
var inn=cur(mm),FM=FMx(),fm=mm.fm,bowling= !!inn&&inn.bowlingSide===mm.side,bw=inn?FM.currentBowler(fm):null,spin= !!bw&&bw.type==='spin';
if(kind==='tiring'&&bowling){

var best=null,bf=2,test=FM.isTest(fm);
(inn.bowlers||[]).forEach(function(e,i){
if(!e|| !e.player||String(e.player.id)===String(data.bowlerId)||i===inn.lastBowlerIdx)return;
if(!test&&e.oversBowled>=Math.min(num(e.quota,fm.maxOversPerBowler),fm.maxOversPerBowler))return;
var f=fatOf(mm,String(e.player.id));if(f<bf){bf=f;best=e;}
});
return best?{action:'bowler',id:String(best.player.id),name:best.short||best.name}:{action:'none'};
}
if(!bowling&&inn){

if(kind==='phase'||kind==='weather'||kind==='new_ball')return{action:'none'};
if(kind==='close_call')return{action:'agg',kind:'bat',who:'striker',level: -1};
}
if(kind==='phase')return{action:'field',preset:data.to==='death'?'defensive':'standard'};
if(kind==='close_call')return{action:'none'};
if(!bowling&&inn){

var who=kind==='new_batter'?'striker':'striker';
return{action:'agg',kind:'bat',who:who,level:kind==='new_batter'? -1:kind==='fifty'||kind==='hundred'?1:0};
}
var plan=kind==='new_ball'||kind==='weather'?'new_ball_swing':kind==='new_batter'?(spin?'spin_squeeze':'short_ball_trap')
:kind==='partnership'?(spin?'spin_squeeze':'short_ball_trap'):kind==='fifty'||kind==='hundred'?'containment':null;
if(plan&&spin&&PLANS[plan].types==='pace')plan='spin_squeeze';
return plan?{action:'plan',plan:plan}:{action:'none'};
}


function applySuggestion(mm,it){
var s=it&&it.suggest?it.suggest:it;
if(!s|| !s.action)return{error:'suggest'};
if(s.action==='none')return{ok:true};
if(s.action==='plan')return setPlanTac(mm,'bowler',s.plan);
if(s.action==='bowler'){
var inn=cur(mm),idx= -1;
if(inn)(inn.bowlers||[]).forEach(function(e,i){if(e&&e.player&&String(e.player.id)===String(s.id))idx=i;});
return idx>=0?call(mm,'bowler',idx):{error:'bowler'};
}
if(s.action==='field')return call(mm,'field',s.preset);
if(s.action==='agg')return setAggression(mm,s.kind,s.who,s.level);
return{error:'action'};
}



function tacInterrupts(mm,ev,ball,res,before,inn,chance){
var events=res.events||[],fm=mm.fm,now=cur(mm),T=mm.tac;
if(ev.wicket&&now&&now.status==='in_progress'){var nb=FMx().striker(fm);pushInt(mm,'new_batter',{batter:nb?nb.short:'',ours:now.battingSide===mm.side});}
if(events.indexOf('fifty')>=0)pushInt(mm,'fifty',{batter:ev.batter});
if(events.indexOf('hundred')>=0)pushInt(mm,'hundred',{batter:ev.batter});
if(events.indexOf('new_ball')>=0)pushInt(mm,'new_ball',{});
if(events.indexOf('rain')>=0)pushInt(mm,'weather',{});
if(chance==='drop'||chance==='lbw_appeal'||chance==='edge_short'){
var cc=T.cc||(T.cc={}),bk=String(ev.batterId),at=fm.balls|0;
if(cc[bk]===undefined||at-cc[bk]>=TUNE.tac.ccGap){cc[bk]=at;pushInt(mm,'close_call',{batter:ev.batter,kind:chance});}
}
if(now&&now.partnership){
var pr=num(now.partnership.runs,0),key=pr>=50?fm.current+':'+num(now.wickets,0):null,last=key?num(T.pships[key],0):0;
if(pr>=100&&last<100){T.pships[key]=100;pushInt(mm,'partnership',{runs:100});}
else if(pr>=50&&last<50){T.pships[key]=50;pushInt(mm,'partnership',{runs:50});}
}
if(events.indexOf('over_complete')>=0&&now&& !FMx().isTest(fm)){
var ph0=TC.FullMatch.phaseOf?TC.FullMatch.phaseOf(fm,Math.floor(before.balls/6)):null,ph1=TC.FullMatch.phaseOf?TC.FullMatch.phaseOf(fm,Math.floor(now.balls/6)):null;
if(ph0&&ph1&&ph0!==ph1)pushInt(mm,'phase',{from:ph0,to:ph1});
}
}

function tacView(mm){
if(!tacOn(mm))return{on:false};
var fm=mm.fm,inn=cur(mm),S=SimM(),FM=FMx(),bwE=inn?FM.currentBowler(fm):null,stE=inn?FM.striker(fm):null,P=null,ctx=null;
if(inn&&live(mm)&&bwE&&stE){try{ctx=S.matchCtx(fm,inn);P=planNow(mm,inn,bwE,stE,ctx,true);}catch(e){P=null;}}
return{on:true,plan:P?planCard(P,bwE?bwE.type:null,mm):null,bowler:bwE?{id:bwE.player.id,name:bwE.short,type:bwE.type,fatigue:fatigueView(mm,bwE.player.id)}:null,
next:mm.tac.next?clone(mm.tac.next):null,manual:clone(mm.tac.plans),ours: !!(inn&&inn.bowlingSide===mm.side)};
}
function planCard(P,type,mm){
var M=(MD().TAC||{}).plans||{},w=M[P.id]||{},fl=P.def&&P.def.field?clone(P.def.field):null,men=null;

if(fl&&fl.custom&&mm&&mm.cf&&mm.cf.list[fl.custom]&&MFd()){fl.name=mm.cf.list[fl.custom].name;men=MFd().unpack(mm.cf.list[fl.custom].p);}
return{id:P.id,src:P.src,name:w.name||P.id,line:w.line||'',obj:P.def?P.def.obj:null,field:fl,
exec:P.def?P.def.exec:null,want:P.def?{length:wantSet(P.def.len),line:wantSet(P.def.line)}:null,type:type,notes:P.def?planNotes(P.def,type,men):[]};
}



function planNotes(def,type,men){
var N=(MD().TAC||{}).notes||{},out=[],tl=topKey(def.len),tw=def.field&&def.field.tweak?def.field.tweak:[],pre=def.field?def.field.preset:null;
var hasAny=function(ids){return ids.some(function(x){return tw.indexOf(x)>=0;})||(pre==='defensive'&&ids.indexOf('deepSquareLeg')>=0);};
var MF=MFd(),backLeg=false,slips=false,outN=0;
if(men&&MF)men.forEach(function(f){
var out1=MF.isOut(f.x,f.z),th=MF.angle(f.x,f.z);
if(out1)outN++;
if(out1&&th< -45)backLeg=true;
if(/^slip|^gully/.test(f.id)||(MF.zoneOf(f.x,f.z)==='close'&&th>100))slips=true;
});
if((tl==='short'||tl==='bouncer')&&(men? !backLeg: !hasAny(['deepSquareLeg','fineLeg','deepMidwicket'])))out.push(N.short_no_catchers||'Short, with nobody back on the leg side.');
if((tl==='full'||tl==='good')&&def.obj==='wickets'&&(men? !slips:pre!=='attacking'&&tw.indexOf('slip2')<0&&tw.indexOf('gully')<0))out.push(N.full_no_slips||'Pitched up for the edge, with nobody to catch it.');
if(def.obj==='contain'&&(men?outN<=1:pre==='attacking'))out.push(N.contain_attacking||'A containing plan with an attacking field.');
if(type==='spin'&&(tl==='yorker'||tl==='bouncer'))out.push(N.spin_pace||'A spinner bowling a quick\'s plan.');
return out;
}



function setPlanTac(mm,who,plan){
if(!tacOn(mm))return{error:'off'};
var T=mm.tac,FM=FMx(),fm=mm.fm;
if(plan!==null&&plan!==undefined&& !(typeof plan==='string'?PLANS[plan]:isObj(plan)))return{error:'plan'};

if(isObj(plan)&&isObj(plan.field)&&plan.field.custom!==undefined){
var MF=MFd(),cid=plan.field.custom,inn0=cur(mm);
if(!MF|| !mm.cf||typeof cid!=='string'|| !mm.cf.list[cid])return{error:'field'};
var ck=inn0?MF.check(MF.unpack(mm.cf.list[cid].p),ruleNow(mm,inn0)):{ok:true};
if(!ck.ok)return{error:'rules',text:ck.errors[0].text,errors:ck.errors};
}
var val=plan===null||plan===undefined?null:typeof plan==='string'?plan:clone(plan);
var out=setPlanIn(mm,T,FM,fm,who,val);
if(out&&out.ok)syncHand(mm);
return out;
}
function setPlanIn(mm,T,FM,fm,who,val){
if(who==='default'){T.plans.def=val;return{ok:true};}
if(isObj(who)&&who.batter!==undefined){
var bid=String(who.batter);
if(val===null)delete T.plans.batters[bid];else T.plans.batters[bid]=val;
return{ok:true};
}
var id=who==='bowler'?(FM.currentBowler(fm)&&FM.currentBowler(fm).player?String(FM.currentBowler(fm).player.id):null):who!==undefined&&who!==null?String(who):null;
if(!id)return{error:'who'};
var ours=false;
(fm.teams[mm.side].players||[]).forEach(function(p){if(String(p.id)===id)ours=true;});
if(!ours)return{error:'theirs'};
if(val===null)delete T.plans.bowlers[id];else T.plans.bowlers[id]=val;
return{ok:true};
}


function nextBall(mm,o){
if(!tacOn(mm))return{error:'off'};
var inn=cur(mm),FM=FMx(),bw=inn?FM.currentBowler(mm.fm):null;
if(!inn||inn.bowlingSide!==mm.side|| !bw|| !bw.player)return{error:'turn'};
o=isObj(o)?o:{};
var x={bowler:String(bw.player.id)};
if(typeof o.variation==='string')x.variation=o.variation;
if(typeof o.length==='string')x.length=o.length;
if(typeof o.line==='string')x.line=o.line;
if(!x.variation&& !x.length&& !x.line)return{error:'nothing'};
mm.tac.next=x;
return{ok:true,next:clone(x)};
}
function fatigueView(mm,id){
var f=fatOf(mm,String(id)),W=((MD().TAC||{}).fatigue)||['Fresh','Fine','Blowing','Tired','Out on {his} feet'];
return{value:r4(f),word:pron(W[Math.min(W.length-1,Math.floor(f*W.length))],{pron:fmPlayer(mm,id)}),tired:f>=TUNE.tac.fatigue.tired};
}

function fmPlayer(mm,id){
var p=null;
['A','B'].forEach(function(s){((mm.fm.teams[s]||{}).players||[]).forEach(function(x){if(!p&&String(x.id)===String(id))p=x;});});
return p;
}

function fatigueAll(mm,who){
if(!tacOn(mm))return who&&who!=='ours'&&who!=='theirs'?null:[];
if(who&&who!=='ours'&&who!=='theirs')return fatigueView(mm,who);
var inn=cur(mm),side=who==='ours'?mm.side:who==='theirs'?(mm.side==='A'?'B':'A'):inn?inn.bowlingSide:mm.side,out=[];
(mm.fm.teams[side].players||[]).forEach(function(p){if(p.bowl){var v=fatigueView(mm,p.id);v.id=p.id;v.name=p.short;v.type=p.bowl;out.push(v);}});
return out;
}


function scoutTac(mm,id){
if(!tacOn(mm))return null;
var p=null;
['A','B'].forEach(function(s){(mm.fm.teams[s].players||[]).forEach(function(x){if(String(x.id)===String(id))p=x;});});
if(!p)return null;
var t=traitsOf(mm,p),seen=num(mm.tac.seen[String(id)],0),know=clamp(mm.tac.know+0.5*Math.min(1,seen/30),0,0.95);
var conf=know>=0.7?'HIGH':know>=0.45?'FAIR':'GUESSWORK',W=((MD().TAC||{}).scout)||{};
var out={id:String(id),name:p.short||p.name,confidence:conf,traits:[]};
['short','front','swing','spin','off'].forEach(function(k){
var n=(hash((mm.key||'mm')+':scout:'+id+':'+k)%2001)/1000-1,est=clamp(t[k]+n*0.7*(1-know),-1,1);
var step=clamp(Math.round(est*2),-2,2),words=W[k]||[];
out.traits.push({trait:k,step:step,word:pron(words[step+2]||'',{pron:p})});
});
var cf=clamp(num(mm.tac.conf[String(id)],0),-1,1),cw=W.conf||[];
out.now={step:clamp(Math.round(cf*2),-2,2),word:cw[clamp(Math.round(cf*2),-2,2)+2]||''};
return out;
}



function overReport(mm,over){
if(!tacOn(mm))return null;
var O=mm.tac.overs,o=null;
if(typeof over==='number')O.forEach(function(x){if(x.over===over&&x.inn===mm.fm.current)o=x;});
else o=O.length?O[O.length-1]:null;
if(!o)return null;
var R=((MD().TAC||{}).report)||{},adh=o.aimed?o.hit/o.aimed:null;
var exec=adh===null?'none':adh>=0.66?'good':adh>=0.4?'mixed':'poor';
var conf=[];
for(var b in o.conf1)if(has(o.conf1,b)){var dv=r4(o.conf1[b]-num(o.conf0[b],0));if(Math.abs(dv)>=0.04)conf.push({id:b,delta:dv});}
var vars={bowler:o.bowler,hit:o.hit,of:o.aimed,runs:o.runs,wkts:o.wkts,plan:((((MD().TAC||{}).plans)||{})[o.plan]||{}).name||o.plan};
var lines=[];
var l1=line(R[o.wkts?'wicket':o.runs>=12?'expensive':o.runs<=3?'tight':'steady'],vars,mm.key+':or:'+o.inn+':'+o.over);
if(l1)lines.push(l1);
var l2=o.aimed?line(R['exec_'+exec],vars,mm.key+':oe:'+o.inn+':'+o.over):null;
if(l2)lines.push(l2);
return{inn:o.inn,over:o.over+1,bowler:o.bowler,bowlerId:o.bw,ours: !!o.ours,plan:o.plan,src:o.src,balls:o.balls,runs:o.runs,wickets:o.wkts,extras:o.extras,
adherence:{hit:o.hit,of:o.aimed,grade:exec},fatigue:{before:r4(o.f0),after:r4(o.f1)},confidence:conf,nearMisses:o.chances.slice(),
key:o.key?{ball:o.key.b,text:o.key.text,batter:o.key.batter,chance:o.key.chance,how:o.key.how}:null,lines:lines};
}





function analysis(mm){
var fm=mm.fm,A=(MD().TAC||{}).analysis||{},PN=((MD().TAC||{}).plans)||{};
var out={on:tacOn(mm),done: !!fm.result,plans:{ours:[],theirs:[]},turning:null,battles:{won:[],lost:[]},tired:[],lines:[]};
if(!tacOn(mm)){if(fm.result)out.lines.push(fm.result.text);return out;}
var T=mm.tac,agg={},them=fm.teams[mm.side==='A'?'B':'A'].players||[];
T.overs.forEach(function(o){
var k=(o.ours?'ours':'theirs')+':'+(o.plan||'stock');
var a=agg[k]||(agg[k]={side:o.ours?'ours':'theirs',plan:o.plan||'stock',overs:0,balls:0,runs:0,wkts:0,hit:0,aimed:0});
a.overs++;a.balls+=o.balls;a.runs+=o.runs;a.wkts+=o.wkts;a.hit+=o.hit;a.aimed+=o.aimed;
});
Object.keys(agg).sort().forEach(function(k){
var a=agg[k];
out.plans[a.side].push({plan:a.plan,name:(PN[a.plan]||{}).name||a.plan,overs:a.overs,rpo:a.balls?round2(a.runs*6/a.balls):null,wkts:a.wkts,landed:a.aimed?Math.round(a.hit*100/a.aimed):null});
});
['ours','theirs'].forEach(function(sd){out.plans[sd].sort(function(a,b){return b.overs-a.overs||(a.plan<b.plan? -1:1);});});

var tv=null;
T.overs.forEach(function(o){var v=o.wkts*15+o.runs;if(!tv||v>tv.v)tv={v:v,o:o};});
if(tv){
var o0=tv.o,tk=o0.wkts?(o0.ours?'turnWkt':'turnWktThem'):(o0.ours?'turnRunsUs':'turnRuns');
out.turning={inn:o0.inn,over:o0.over+1,bowler:o0.bowler,ours: !!o0.ours,runs:o0.runs,wkts:o0.wkts,plan:o0.plan,key:o0.key?clone(o0.key):null,
text:line(A[tk],{bowler:o0.bowler,runs:o0.runs,wkts:o0.wkts,over:o0.over+1},(mm.key||'mm')+':turn')||''};
}

for(var bid in T.bat){
if(!has(T.bat,bid))continue;
var nm=null;
them.forEach(function(p){if(String(p.id)===bid)nm=p.short||p.name;});
if(!nm)continue;
var b=T.bat[bid],balls=0,runs=0,outs=0,best=null;
for(var pk in b.plans)if(has(b.plans,pk)){var pl=b.plans[pk];balls+=pl.balls;runs+=pl.runs;outs+=pl.outs;if(pl.balls>=6&&(!best||pl.runs/pl.balls<best.r))best={plan:pk,r:pl.runs/pl.balls};}
if(balls<6)continue;
var row={id:bid,name:nm,balls:balls,runs:runs,outs:outs,sr:round1(runs*100/balls),plan:best?best.plan:null,planName:best?(PN[best.plan]||{}).name||best.plan:null,how:b.out?b.out.how:null};
if(outs&&runs*100/balls<120)out.battles.won.push(row);else if(runs>=30)out.battles.lost.push(row);
}
out.battles.won.sort(function(a,b){return b.balls-a.balls||(a.id<b.id? -1:1);});
out.battles.lost.sort(function(a,b){return b.runs-a.runs||(a.id<b.id? -1:1);});
out.battles.won=out.battles.won.slice(0,3);out.battles.lost=out.battles.lost.slice(0,3);

var tired={};
T.overs.forEach(function(o){if(o.ours&&o.f1>=TUNE.tac.fatigue.tired){var t0=tired[o.bw]||(tired[o.bw]={name:o.bowler,overs:0,runs:0});t0.overs++;t0.runs+=o.runs;}});
Object.keys(tired).sort().forEach(function(k){out.tired.push({id:k,name:tired[k].name,overs:tired[k].overs,runs:tired[k].runs});});

var top=out.plans.ours[0],seed=(mm.key||'mm')+':an:';
if(top&&top.landed!==null)out.lines.push(line(A[top.landed>=60?'execGood':top.landed>=40?'execMixed':'execPoor'],{plan:top.name,n:top.landed},seed+'e')||'');
if(out.battles.won[0])out.lines.push(line(A.battleWon,{player:out.battles.won[0].name,plan:out.battles.won[0].planName||'the plan'},seed+'w')||'');
if(out.battles.lost[0])out.lines.push(line(A.battleLost,{player:out.battles.lost[0].name,runs:out.battles.lost[0].runs},seed+'l')||'');
if(out.tired[0])out.lines.push(line(A.tired,{bowler:out.tired[0].name,overs:out.tired[0].overs},seed+'t')||'');
out.lines=out.lines.filter(Boolean);
return out;
}


var PAR_PH={T20:{pp:[0.98,0.035,8],middle:[0.93,0.04,7],death:[1.3,0.075,3.5]},
ODI:{pp:[0.92,0.022,16],middle:[0.92,0.026,13],death:[1.35,0.06,6]},TEST:{middle:[1,0.017,22]}};
function parBall(fm,inn,balls,wk){
var F=aggFmt(fm.format),P=PAR_PH[F]||PAR_PH.T20,ph=F==='TEST'?'middle':(FMx().phaseOf?FMx().phaseOf(fm,Math.floor(num(balls,0)/6)):'middle');
var row=P[ph]||P.middle,rpo=7.5;
try{rpo=num(FMx().parRpo?FMx().parRpo(fm,inn):7.5,7.5);}catch(e){rpo=F==='TEST'?3.2:F==='ODI'?5.3:7.5;}
var wv=row[2]*(num(wk,0)>=6?1.3:1);
return{r:rpo/6*row[0],w:row[1],wv:wv};
}
var VERDICT_TOL=4;
function verdictOf(worth){return worth>=VERDICT_TOL?'paid':worth<= -VERDICT_TOL?'cost':'even';}


function tacticsReport(mm,side){
var U=mm.usage||{},V=MD().VERDICT||{},PN=((MD().TAC||{}).plans)||{},out={sliders:[],plans:[],turning:null,line:null};
['bat','bowl'].forEach(function(kind){
var u=U[kind]||{},n0=u['0']&&u['0'].balls>=12?u['0']:null,per0=n0?num(n0.net,0)/n0.balls:0;
LEVELS.forEach(function(l){
var x=u[String(l)];
if(!x|| !x.balls)return;
var worth=l===0?0:Math.round(num(x.net,0)-per0*x.balls);
out.sliders.push({kind:kind,l:l,balls:x.balls,runs:x.runs,wkts:x.wkts,rpo:round1(x.runs*6/Math.max(1,x.balls)),worth:worth,verdict:l===0?'base':verdictOf(worth)});
});
});
var P=U.plans||{};
Object.keys(P).sort().forEach(function(id){
var x=P[id];if(!x.balls)return;
var worth=Math.round(num(x.net,0));
out.plans.push({id:id,name:(PN[id]||{}).name||id,balls:x.balls,overs:U0(x.balls),runs:x.runs,wkts:x.wkts,worth:worth,fit:x.balls?Math.round(x.fit*100/x.balls):0,verdict:verdictOf(worth)});
});
try{var an=analysis(mm);out.turning=an.turning?{text:an.turning.text,over:an.turning.over,ours:an.turning.ours,wkts:an.turning.wkts,runs:an.turning.runs}:null;}catch(e){out.turning=null;}

var best=null;
out.sliders.concat(out.plans).forEach(function(r){if(r.verdict!=='base'&&(!best||Math.abs(r.worth)>Math.abs(best.worth)))best=r;});
if(best&&best.verdict!=='even'){
var nm=best.name||((best.kind==='bat'?'BAT ':'BOWL ')+((((MD().AGG||{}).labels)||[])[best.l+2]||best.l));
out.line=fill((V.lines||{})[best.verdict+(best.name?'Plan':'')]||(best.verdict==='paid'?'{name} was worth about {n} runs.':'{name} cost about {n} runs.'),{name:nm,n:Math.abs(best.worth)})||null;
}
return out;
}
function U0(balls){return Math.floor(balls/6)+(balls%6?'.'+balls%6:'');}
function battle(mm,id){
if(!tacOn(mm))return null;
var b=mm.tac.bat[String(id)];
if(!b)return null;
var plans=[];
for(var k in b.plans)if(has(b.plans,k)){var p=b.plans[k];plans.push({plan:k,balls:p.balls,runs:p.runs,outs:p.outs,edges:p.edges,beaten:p.beaten,leaves:p.leaves,shots:clone(p.shots),sr:p.balls?round1(p.runs*100/p.balls):null});}
plans.sort(function(a,c){return c.balls-a.balls;});
return{id:String(id),plans:plans,setup:clone(b.setup),out:b.out?clone(b.out):null,confidence:r4(num(mm.tac.conf[String(id)],0))};
}
function interruptions(mm,o){
if(!tacOn(mm))return[];
var list=mm.tac.ints.slice();
if(o&&o.clear)mm.tac.ints=[];
return list;
}
function setTactical(mm,on){
if(on&& !mm.tac)mm.tac=newTac({});
else if(mm.tac)mm.tac.on= !!on;
if(mm.cf||mm.fm.handField)syncHand(mm);
return{ok:true,on:tacOn(mm)};
}

function knowFor(mgr,p){
var base=p&&p.kind==='national'?0.4:p&&p.kind==='franchise'?0.35:0.3,dp=hasDyn(p)?dynPost(mgr,p.ref):null;
return clamp(base+(dp?0.04*(staffStars(dp,'analyst')-1):0),0,0.9);
}




function setSetting(mgr,key,value){
mgr.settings=isObj(mgr.settings)?mgr.settings:{};
if(key==='tactical'){mgr.settings.tactical= !!value;return{ok:true,settings:clone(mgr.settings)};}
if(key==='delegate'){
if(!isObj(value))return{error:'value'};
var D0=fixDelegate(mgr.settings.delegate);
DELEGATE.forEach(function(k){if(has(value,k))D0[k]= !!value[k];});
mgr.settings.delegate=D0;
return{ok:true,settings:clone(mgr.settings)};
}
return{error:'key'};
}
var DELEGATE=['xi','academy','market'];
function fixDelegate(d){var o={};DELEGATE.forEach(function(k){o[k]= !!(isObj(d)&&d[k]);});return o;}
function delegated(mgr,k){return!!(mgr.settings&&mgr.settings.delegate&&mgr.settings.delegate[k]);}

function autoAcademy(mgr){
mgr.posts.forEach(function(p){
if(!hasDyn(p))return;
var I=intakeView(mgr,p.ref);
if(!I)return;
I.prospects.filter(function(x){return x.available;}).sort(function(a,b){return(b.stars[0]+b.stars[1])-(a.stars[0]+a.stars[1])||(a.id<b.id? -1:1);})
.forEach(function(x){recruit(mgr,p.ref,x.id);});
});
}


function aiRole(v){return v.keeper?'keeper':isAR(v.role)?'allrounder':v.role==='pace'||v.role==='spin'?v.role:'batter';}


function aiIdentity(ref){
var info=teamInfo(ref);
if(!info||info.kind!=='dom')return'canny';
var all=domRefs(info.nation).map(function(r){return{r:r,s:num((teamInfo(r)||{}).strength,0)};}).sort(function(a,b){return b.s-a.s||(a.r<b.r? -1:1);});
if(all.length>3&&(all[0].r===ref||all[1].r===ref))return'rich';
var ids=TUNE.ai.ids;
return ids[hash('ai:id:'+ref)%ids.length];
}
function aiRoles(idn){
var R=TUNE.ai.roles,out={};
for(var k in R)if(has(R,k))out[k]=R[k].slice();
if(idn==='spin'){out.spin[0]++;out.spin[1]++;}
if(idn==='pace'){out.pace[0]++;out.pace[1]++;}
return out;
}

function aiWant(idn,v){
var w=worthOf(v),A=TUNE.ai;
if(idn==='youth')return w+(v.age<=A.young?6:v.age>=A.old? -8:0);
if(idn==='canny')return w-Math.max(0,v.age-28)*1.2+(v.age<=24?2:0);
if(idn==='rich')return w+1;
return w-Math.max(0,v.age-32)*1.5;
}
function aiProfile(ref){
var ids=rosterOf(ref),by={keeper:[],batter:[],allrounder:[],pace:[],spin:[]},men=[];
ids.forEach(function(id){var v=pview(id);if(!v)return;var r=aiRole(v);by[r].push(id);men.push({id:id,v:v,role:r,w:worthOf(v)});});
var top=men.map(function(m){return m.w;}).sort(function(a,b){return b-a;}).slice(0,11);
return{ref:ref,ids:ids,by:by,men:men,n:ids.length,top11:top.length?top.reduce(function(s,x){return s+x;},0)/top.length:0,weak:top.length?top[top.length-1]:0};
}



function aiWindow(mgr){
var A=TUNE.ai,nat=mgr.nation,free='free:'+nat,w=W0(),moves=[];
if(!w|| !nat)return moves;
var refs=domRefs(nat).filter(function(r){return!postFor(mgr,r)&&rosterOf(r).length;});
if(!refs.length)return moves;
var P={},idn={};
refs.forEach(function(r){P[r]=aiProfile(r);idn[r]=aiIdentity(r);});
var hasFree= !!(w.teams&&w.teams[free]);
function poolOf(role,notRef){
var out=[];

if(hasFree)rosterOf(free).forEach(function(id){var v=pview(id);if(v&&aiRole(v)===role&&v.age>=19&&v.age<=36)out.push({id:id,v:v,from:free});});
refs.forEach(function(r){
if(r===notRef)return;
var pr=P[r],R=aiRoles(idn[r]);
if(pr.n<=A.size[0]||pr.by[role].length<=R[role][0])return;
pr.by[role].forEach(function(id){var v=pview(id);if(v)out.push({id:id,v:v,from:r});});
});
return out;
}
function move(id,from,to,kind){
if(moves.length>=A.moves*refs.length)return false;
if(clubCall('onLoan',mgr,id))return false;
if(!moveTo(id,to))return false;
var v=pview(id);
moves.push({id:id,name:v?v.name:id,w:v?worthOf(v):0,from:from,to:to,kind:kind});
[from,to].forEach(function(r){if(P[r])P[r]=aiProfile(r);});
return true;
}

refs.forEach(function(r){
var R=aiRoles(idn[r]);
for(var role in R){
if(!has(R,role))continue;
var guard=0;
while(P[r].by[role].length>R[role][1]&&P[r].n>A.size[0]&&guard++ <4){
var cand=P[r].by[role].map(function(id){return pview(id);}).filter(Boolean).sort(function(a,b){return aiWant(idn[r],a)-aiWant(idn[r],b)||(a.id<b.id? -1:1);})[0];
if(!cand)break;

var to=null,best=Infinity;
refs.forEach(function(o){if(o===r)return;var k=P[o].by[role].length-aiRoles(idn[o])[role][0];if(k<0&&P[o].n<A.size[1]&&k<best){best=k;to=o;}});
var dest=to||(hasFree?free:null);
if(!dest|| !move(cand.id,r,dest,to?'sold':'released'))break;
}
}
var g2=0;
while(P[r].n>A.size[1]&&hasFree&&g2++ <4){
var spare=P[r].men.filter(function(m){return P[r].by[m.role].length>aiRoles(idn[r])[m.role][0];}).sort(function(a,b){return aiWant(idn[r],a.v)-aiWant(idn[r],b.v);})[0];
if(!spare|| !move(spare.id,r,free,'released'))break;
}
});

refs.forEach(function(r){
var R=aiRoles(idn[r]),guard=0;
for(var role in R){
if(!has(R,role))continue;
while(P[r].by[role].length<R[role][0]&&P[r].n<A.size[1]&&guard++ <6){
var c=poolOf(role,r).sort(function(a,b){return aiWant(idn[r],b.v)-aiWant(idn[r],a.v)||(a.id<b.id? -1:1);})[0];
if(!c|| !move(c.id,c.from,r,'signed'))break;
}
}
var order=['batter','pace','allrounder','spin','keeper'],g3=0;
while(P[r].n<A.size[0]&&g3++ <4){
var need=order.filter(function(ro){return P[r].by[ro].length<R[ro][1];})[0]||'batter';
var c2=poolOf(need,r).sort(function(a,b){return aiWant(idn[r],b.v)-aiWant(idn[r],a.v);})[0];
if(!c2|| !move(c2.id,c2.from,r,'signed'))break;
}
});

var div1=refs.filter(function(r){return homeDiv(r)===1;}),mean=div1.length?div1.reduce(function(s,r){return s+P[r].top11;},0)/div1.length:0;
refs.forEach(function(r){
var R=aiRoles(idn[r]),buys=0;
if(idn[r]==='rich'&&P[r].n<A.size[1]){
var star=null;
refs.forEach(function(o){
if(o===r||idn[o]==='rich'||P[o].n<=A.size[0])return;
P[o].men.forEach(function(m){if(m.w>=P[r].weak+4&&m.v.age<=32&&P[o].by[m.role].length>aiRoles(idn[o])[m.role][0]&&P[r].by[m.role].length<R[m.role][1]&&(!star||m.w>star.w))star={id:m.id,w:m.w,from:o};});
});
if(star&&move(star.id,star.from,r,'bought'))buys++;
}
if(homeDiv(r)===1&&P[r].top11<mean-A.rebuild&&hasFree){
for(var k=0;k<2&&P[r].n<A.size[1];k++){
var weak=P[r].weak,pick=null;
rosterOf(free).forEach(function(id){var v=pview(id);if(v&&v.age>=19&&v.age<=33&&worthOf(v)>=weak+2&&P[r].by[aiRole(v)].length<R[aiRole(v)][1]&&(!pick||worthOf(v)>worthOf(pick)))pick=v;});
if(!pick|| !move(pick.id,free,r,'rebuild'))break;
}
}
});

var L=mgr.ai=isObj(mgr.ai)?mgr.ai:{};
L.s=mgr.season;L.moves=moves.slice(0,40).map(function(m){return{id:m.id,w:m.w,from:m.from,to:m.to,k:m.kind};});
moves.filter(function(m){return m.kind!=='released';}).sort(function(a,b){return b.w-a.w;}).slice(0,A.news).forEach(function(m){
var ti=teamInfo(m.to)||{},fi=teamInfo(m.from)||{};
news(mgr,'signing',line((MD().AI||{})[m.kind]||(MD().AI||{}).signed,{team:ti.name,from:isFreeRef(m.from)?'the free agents':fi.name||'',player:m.name,idn:idnWord(idn[m.to])},mgr.id+':ai:'+m.id+mgr.season)||
ti.name+' sign '+m.name+'.');
});
return moves;
}
function idnWord(idn){return((MD().AI||{}).ids||{})[idn]||idn;}


function saleOf(mgr,ref,v){
var info=teamInfo(ref);
if(!info||info.kind!=='dom')return{to:leastOther(mgr,ref),fee:0};
var role=aiRole(v),to=null,best=Infinity,F=TUNE.fin;
domRefs(info.nation).forEach(function(o){
if(o===ref||postFor(mgr,o))return;
var pr=aiProfile(o),R=aiRoles(aiIdentity(o)),k=(pr.by[role].length-R[role][1])*10+pr.n;
if(pr.n<TUNE.ai.size[1]&&k<best){best=k;to=o;}
});
var fee=to&&worthOf(v)>=F.saleMin&&v.age<F.saleAge?Math.round(feeFor(v,'domestic')*F.sale/500)*500:0;
return{to:to||leastOther(mgr,ref),fee:fee};
}

function autoMarket(mgr){
mgr.posts.forEach(function(p){
if(p.kind!=='domestic'&&p.kind!=='club')return;
for(var k=0;k<2;k++){
var xi=xiFor(mgr,p.ref,p.kind==='club'?'T10':'T20'),weak=Infinity;
xi.forEach(function(id){var v=pview(id);if(v)weak=Math.min(weak,worthOf(v));});
var cand=market(mgr,{ref:p.ref,n:40}).filter(function(r){return r.cost<=p.budget.fund&&wageBill(mgr,p)+r.wage<=p.budget.cap&&r.ovr>=weak+3;})[0];
var got=cand?sign(mgr,cand.id,{ref:p.ref}):null;

if(got&&got.war)got=got.war.can?sign(mgr,cand.id,{ref:p.ref,war:'outbid'}):null;
if(!got|| !got.ok)break;
}
});
}












var FIELD_PHASES=['pp','middle','death','test'];
function MFd(){return TC.ManagerFields||null;}
function savedField(mgr,id){
var L=mgr&&Array.isArray(mgr.fields)?mgr.fields:[];
for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];
return null;
}

function fieldsOf(mgr){
var MF=MFd(),L=mgr&&Array.isArray(mgr.fields)?mgr.fields:[];
return L.map(function(x){return{id:x.id,name:x.name,p:clone(x.p),brief:MF?MF.brief(MF.unpack(x.p)):''};});
}

function fieldIn(o){
var MF=MFd();
if(Array.isArray(o.p))return MF.unpack(o.p);
return MF.named((Array.isArray(o.field)?o.field:[]).map(function(f){return[num(f&&f.x,NaN),num(f&&f.z,NaN)];}));
}


function saveFieldMgr(mgr,o){
need(mgr);
var MF=MFd();
if(!MF)return{error:'engine',text:'The field editor is not here.'};
o=o||{};
var field=fieldIn(o),ck=MF.check(field,o.rule||MF.rule({}));
if(!ck.ok)return{error:'rules',text:ck.errors[0].text,errors:ck.errors};
var r=MF.save(mgr.fields||[],{name:o.name,field:field});
if(r.error)return r;
mgr.fields=r.list;
return{ok:true,id:r.id,replaced:r.replaced,name:MF.cleanName(o.name)};
}
function deleteFieldMgr(mgr,id){
need(mgr);
var MF=MFd();
if(!MF|| !savedField(mgr,id))return{error:'id'};
mgr.fields=MF.remove(mgr.fields,id);
for(var ref in mgr.tactics){
if(!has(mgr.tactics,ref)|| !mgr.tactics[ref]|| !isObj(mgr.tactics[ref].fields))continue;
var bf=mgr.tactics[ref].fields;
FIELD_PHASES.forEach(function(k){if(bf[k]===id)delete bf[k];});
}
return{ok:true};
}

function cfFrom(list,book){
var MF=MFd();
if(!MF)return null;
var L=MF.fix(list||[]);
if(!L.length)return null;
var c={v:1,list:{},book:{},now:null};
L.forEach(function(x){c.list[x.id]={name:x.name,p:x.p,t:x.t};});
if(isObj(book))FIELD_PHASES.forEach(function(k){if(typeof book[k]==='string'&&c.list[book[k]])c.book[k]=book[k];});
return c;
}

function fixCf(c){
var MF=MFd();
if(!isObj(c)|| !MF)return null;
var L=[];
if(isObj(c.list))for(var id in c.list)if(has(c.list,id)&&isObj(c.list[id]))L.push({id:id,name:c.list[id].name,p:c.list[id].p,t:c.list[id].t});
var out=cfFrom(L,c.book)||{v:1,list:{},book:{},now:null};
if(isObj(c.now)&&typeof c.now.id==='string'&&out.list[c.now.id]&&typeof c.now.inn==='number')out.now={inn:c.now.inn,id:c.now.id};
return out;
}


function ruleNow(mm,inn){
var MF=MFd(),fm=mm.fm,pp=null;
if(!MF)return null;
if(FMx().isTest(fm))return MF.rule({format:'TEST'});
try{pp=TC.Match.situation(inn).powerplay||null;}catch(e){pp=null;}
return MF.rule({format:fm.format,pp:pp});
}

function handPick(mm,inn,P){
var C=mm.cf,fm=mm.fm;
if(!C|| !inn||inn.bowlingSide!==mm.side)return null;
var pf=P&&P.def?P.def.field:null;
if(pf&&pf.custom)return C.list[pf.custom]?{id:pf.custom,src:'plan'}:null;
if(pf&&pf.preset)return null;
if(C.now&&C.now.inn===inn.inningsNo)return C.list[C.now.id]?{id:C.now.id,src:'sheet'}:null;
if(fm.capField&&fm.capField.inn===inn.inningsNo)return null;
var ph=FMx().isTest(fm)?'test':FMx().phaseOf(fm,Math.floor(inn.balls/6)),id=C.book[ph];
return id&&C.list[id]?{id:id,src:'book'}:null;
}



function syncHand(mm,P){
var fm=mm&&mm.fm;
if(!fm)return null;
var inn=cur(mm),pick=null;
if(mm.cf&&inn&&live(mm)&&inn.bowlingSide===mm.side){
if(P===undefined&&tacOn(mm)){
var FM=FMx(),bwE=FM.currentBowler(fm),stE=FM.striker(fm);
P=null;
if(bwE&&bwE.player&&stE&&stE.player){try{P=planNow(mm,inn,bwE,stE,SimM().matchCtx(fm,inn),true);}catch(e){P=null;}}
}
pick=handPick(mm,inn,P||null);
}
if(!pick){if(fm.handField)fm.handField=null;return null;}
var rec=mm.cf.list[pick.id],H=fm.handField,bw=FMx().currentBowler(fm),type=bw&&bw.type==='spin'?'spin':'pace';
if(H&&H.id===pick.id&&H.inn===inn.inningsNo&&H.side===mm.side&&H.src===pick.src&&H.__p===rec.p&&H.type===type)return H;

H=fm.handField={inn:inn.inningsNo,side:mm.side,id:pick.id,name:rec.name,src:pick.src,type:type,f:MFd().unpack(rec.p,type)};
Object.defineProperty(H,'__p',{value:rec.p,enumerable:false,writable:true,configurable:true});
return H;
}


function fieldCall(mm,choice){
var FM=FMx(),fm=mm.fm;
if(isObj(choice)&&choice.custom!==undefined){
var inn=cur(mm),C=mm.cf,MF=MFd();
if(!inn||fm.result)return{error:'not_now'};
if(inn.bowlingSide!==mm.side)return{error:'turn'};
if(!C|| !MF|| !C.list[choice.custom])return{error:'id'};
var ck=MF.check(MF.unpack(C.list[choice.custom].p),ruleNow(mm,inn));
if(!ck.ok)return{error:'rules',text:ck.errors[0].text,errors:ck.errors};
var r0=FM.setField(fm,null);
if(!r0|| !r0.ok)return r0||{error:'not_now'};
C.now={inn:inn.inningsNo,id:choice.custom};
return{ok:true,custom:choice.custom,name:C.list[choice.custom].name};
}
var r=FM.setField(fm,choice);
if(r&&r.ok&&mm.cf)mm.cf.now=null;
return r;
}


function fieldsMatch(mm){
var MF=MFd(),C=mm.cf,inn=cur(mm),R=inn&&MF?ruleNow(mm,inn):null,H=syncHand(mm),list=[];
var bw=inn?FMx().currentBowler(mm.fm):null,type=bw?bw.type:'medium';
if(C&&MF)for(var id in C.list){
if(!has(C.list,id))continue;
var fl=MF.unpack(C.list[id].p,type),ck=R?MF.check(fl,R):{ok:true,errors:[],out:0};
list.push({id:id,name:C.list[id].name,p:clone(C.list[id].p),brief:MF.brief(fl),ok:ck.ok,errors:ck.errors,out:ck.out});
}
return{list:list,now:C&&C.now&&inn&&C.now.inn===inn.inningsNo?C.now.id:null,inForce:H?{id:H.id,name:H.name,src:H.src}:null,
rule:R,book:C?clone(C.book):{}};
}

function fieldEditor(mm){
var MF=MFd(),fm=mm.fm,inn=cur(mm);
if(!MF|| !inn)return null;
var v=viewModel(mm),bw=FMx().currentBowler(fm),type=bw?bw.type:'medium',R=ruleNow(mm,inn),F=fieldsMatch(mm);
return{format:fm.format,test:FMx().isTest(fm),type:type,mirror: !!v.mirror,rule:R,ours:inn.bowlingSide===mm.side,
field:MF.named(v.fielders.map(function(f){return[f.x,f.z];}),type),players:v.fielders.map(function(f){return f.name||null;}),
keeper:v.keeper,bowler:v.bowler,striker:v.striker,presets:MF.presets({type:type,test:FMx().isTest(fm),maxOut:R?R.maxOut:null,
turn:type==='spin'&&bw&&bw.player&&SimM().spinDir&&SimM().spinDir(bw.player.style,bw.player.arm)*(v.mirror? -1:1)<0?'in':'away'}),
saved:F.list,inForce:F.inForce,now:F.now,preset:v.preset||null,custom:v.custom||null};
}


function saveFieldMatch(mm,o,mgr){
var MF=MFd();
if(!MF)return{error:'engine',text:'The field editor is not here.'};
o=o||{};
var inn=cur(mm),R=o.rule||(inn?ruleNow(mm,inn):MF.rule({})),field=fieldIn(o),r,ck=MF.check(field,R);
if(!ck.ok)return{error:'rules',text:ck.errors[0].text,errors:ck.errors};
var keep=mm.cf?{book:mm.cf.book,now:mm.cf.now}:{book:{},now:null};
if(mgr){
r=saveFieldMgr(mgr,{name:o.name,field:field,rule:R});
if(r.error)return r;
mm.cf=cfFrom(mgr.fields,keep.book)||{v:1,list:{},book:{},now:null};
}else{
var L=[];
if(mm.cf)for(var id in mm.cf.list)if(has(mm.cf.list,id))L.push({id:id,name:mm.cf.list[id].name,p:mm.cf.list[id].p,t:mm.cf.list[id].t});
r=MF.save(L,{name:o.name,field:field});
if(r.error)return r;
mm.cf=cfFrom(r.list,keep.book)||{v:1,list:{},book:{},now:null};
r={ok:true,id:r.id,replaced:r.replaced,name:MF.cleanName(o.name)};
}
if(keep.now&&mm.cf.list[keep.now.id])mm.cf.now=keep.now;
syncHand(mm);
return r;
}
function deleteFieldMatch(mm,id,mgr){
if(!mm.cf|| !mm.cf.list[id])return{error:'id'};
if(mgr)deleteFieldMgr(mgr,id);
delete mm.cf.list[id];
FIELD_PHASES.forEach(function(k){if(mm.cf.book[k]===id)delete mm.cf.book[k];});
if(mm.cf.now&&mm.cf.now.id===id)mm.cf.now=null;
syncHand(mm);
return{ok:true};
}




function setAggression(mm,kind,who,level){
if(!isLevel(level))return{error:'level'};
if(kind!=='bat'&&kind!=='bowl')return{error:'kind'};
if(who==='default'){if(kind==='bat')mm.agg.defBat=level;else mm.agg.defBowl=level;return{ok:true,id:null,level:level};}
var id=whoId(mm,who);
if(id===null)return{error:'who'};
var ours=false;
(mm.fm.teams[mm.side].players||[]).forEach(function(p){if(String(p.id)===id)ours=true;});
if(!ours)return{error:'theirs'};
mm.agg[kind][id]=level;
return{ok:true,id:id,level:level};
}
function whoId(mm,who){
var fm=mm.fm,FM=FMx(),e=null;
if(who==='striker')e=FM.striker(fm);else if(who==='nonStriker')e=FM.nonStriker(fm);else if(who==='bowler')e=FM.currentBowler(fm);
else if(who==='default')return null;
else if(who!==undefined&&who!==null&&who!=='')return String(who);
return e&&e.player?e.player.id:null;
}
function levelOf(mm,kind,who){var id=whoId(mm,who);return id===null?null:kind==='bowl'?bowlLevel(mm,id):batLevel(mm,id);}
function aggView(level){
var A=MD().AGG||{};
return{level:level,label:(A.labels||[])[level+2]||String(level),short:(A.short||[])[level+2]||String(level)};
}

function control(mm){
var fm=mm.fm,FM=FMx(),inn=cur(mm),on=live(mm),A=MD().AGG||{};
var batting= !!inn&&inn.battingSide===mm.side,out={mode: !on?'over':batting?'bat':'bowl',sliders:[],human:mm.human?clone(mm.human):null,
levels:LEVELS.map(aggView),test:FM.isTest(fm),result:fm.result?fm.result.text:null};
if(on&&batting){
[['striker',FM.striker(fm)],['nonStriker',FM.nonStriker(fm)]].forEach(function(x){
var e=x[1];
if(!e|| !e.player)return;
var lv=batLevel(mm,e.player.id),av=aggView(lv);
out.sliders.push({kind:'bat',who:x[0],id:e.player.id,name:e.name,short:e.short,runs:e.runs,balls:e.balls,level:lv,label:av.label,short2:av.short,
note:(A.bat||[])[lv+2]||''});
});
}else if(on){
var b=FM.currentBowler(fm);
if(b&&b.player){
var lb=bowlLevel(mm,b.player.id),ab=aggView(lb);
out.sliders.push({kind:'bowl',who:'bowler',id:b.player.id,name:b.name,short:b.short,type:b.type,figures:U.formatOvers(b.balls)+'-'+(b.maidens|0)+'-'+(b.runs|0)+'-'+(b.wickets|0),
level:lb,label:ab.label,short2:ab.short,note:(A.bowl||[])[lb+2]||''});
}
}
var betweenOvers=on&&inn.balls%6===0&& !(inn.thisOver&&inn.thisOver.length);
out.can={simBall:on&& !mm.human,simOver:on&& !mm.human,simInnings:on&& !mm.human,simMatch:on&& !mm.human,simSession:on&& !mm.human&&FM.isTest(fm),
playBat:on&& !mm.human,playBowl:on&& !mm.human,handBack: !!mm.human,bowler:on&& !batting&&betweenOvers,field:on&& !batting,
declare:on&&batting&&FM.isTest(fm)&&inn.inningsNo<3,nextBatter:on&&batting};
return out;
}

function info(mm){
var fm=mm.fm,FM=FMx(),inn=cur(mm),Ma=TC.Match;
if(!inn)return null;
var bt=fm.teams[inn.battingSide],bo=fm.teams[inn.bowlingSide],crr=round2(U.runRate(inn.runs,inn.balls));
var limited= !FM.isTest(fm)&&isFinite(inn.oversLimit),left=limited?inn.oversLimit*6-inn.balls:null;
var rrr=inn.target&&limited&&left>0?round2(Math.max(0,inn.target-inn.runs)*6/left):null;
var st=FM.striker(fm),ns=FM.nonStriker(fm),bw=FM.currentBowler(fm),pship=inn.partnership||{runs:0,balls:0};
var fow=inn.fallOfWickets&&inn.fallOfWickets.length?inn.fallOfWickets[inn.fallOfWickets.length-1]:null,lastOut=null;
if(fow)inn.batters.forEach(function(b){if(b.out&&(b.name===fow.batter||b.short===fow.batter))lastOut=b;});
var chase=Ma&&typeof Ma.chase==='function'?Ma.chase(inn):null;
var proj=null;
if(limited&& !inn.target&&inn.balls>=6){
var ovLeft=left/6;
proj={now:Math.round(inn.runs+crr*ovLeft),at:[6,8,10].map(function(r){return{rpo:r,runs:Math.round(inn.runs+r*ovLeft)};})};
}
return{
inningsNo:fm.current+1,batting:{side:inn.battingSide,name:bt.name,short:bt.short,ours:inn.battingSide===mm.side},bowling:{side:inn.bowlingSide,name:bo.name,short:bo.short},
runs:inn.runs,wickets:inn.wickets,overs:U.formatOvers(inn.balls),balls:inn.balls,oversLimit:limited?inn.oversLimit:null,crr:crr,rrr:rrr,target:inn.target||null,
chase:chase?chase.text:null,chaseShort:chase?chase.short:null,projected:proj,extras:inn.extras|0,
partnership:{runs:pship.runs|0,balls:pship.balls|0,a:st?{name:st.short,runs:st.runs,balls:st.balls}:null,b:ns?{name:ns.short,runs:ns.runs,balls:ns.balls}:null},
lastWicket:fow?{batter:fow.batter,runs:lastOut?lastOut.runs:null,balls:lastOut?lastOut.balls:null,how:lastOut&&Ma&&Ma.dismissalText?Ma.dismissalText(lastOut.out):null,
score:fow.runs+'/'+fow.wicket,over:U.formatOvers(fow.balls)}:null,
bowler:bw?{name:bw.short,figures:U.formatOvers(bw.balls)+'-'+(bw.maidens|0)+'-'+(bw.runs|0)+'-'+(bw.wickets|0),econ:round1(bw.balls?bw.runs*6/bw.balls:0),type:bw.type}:null,
test:FM.isTest(fm)&&inn.test?clone(inn.test):null,
innings:fm.innings.filter(Boolean).map(function(x){return{inningsNo:x.inningsNo+1,team:fm.teams[x.battingSide].short,runs:x.runs,wickets:x.wickets,overs:U.formatOvers(x.balls),declared: !!x.declared,current:x===inn};}),
toss:fm.toss?fm.toss.text:null,result:fm.result?fm.result.text:null,last:mm.log.slice(-6)
};
}


function viewModel(mm){
var C=TC.Config,fm=mm.fm,FM=FMx(),inn=cur(mm),S=SimM(),Fi=TC.Fielding,Ma=TC.Match;
var P=C?C.PITCH:null;
var out={boundary:C?C.BOUNDARY_RADIUS:62,ring:C?C.RING_RADIUS:27.4,
pitch:P?{width:P.WIDTH,strikerZ:P.STRIKER_STUMPS_Z,bowlerZ:P.BOWLER_STUMPS_Z,length:round2(P.STRIKER_STUMPS_Z-P.BOWLER_STUMPS_Z),
creases:[P.STRIKER_CREASE_Z,P.BOWLER_CREASE_Z]}:null,
umpires:C&&C.POS?[C.POS.UMPIRE_BOWLER_END,C.POS.UMPIRE_SQUARE_LEG].map(function(u){return{x:u.x,z:u.z};}):[],
fielders:[],mirror:false,striker:null,nonStriker:null,bowler:null,keeper:null,last:null};
if(!inn|| !S|| !Fi)return out;
var st=FM.striker(fm),bw=FM.currentBowler(fm);
out.mirror= !!(st&&st.player&&st.player.bat==='L');
var field=null,hand=mm.cf||fm.handField?syncHand(mm):null;
try{field=S.fieldFor(fm,bw?bw.type:'medium',inn,S.matchCtx(fm,inn));}catch(e){field=null;}

if(hand&&field&&field.custom)out.custom={id:hand.id,name:hand.name,src:hand.src,up:field.restricted|0};
var ps=Ma&&Ma.fieldingPlayers?Ma.fieldingPlayers(inn):[];
(field||[]).forEach(function(f,i){
var p=ps[i];
out.fielders.push({id:f.id,label:f.label,x:round2(f.x),z:round2(f.z),name:p?p.short||p.name:null,playerId:p?p.id:null,up: !!f.up});
});
out.preset=field?field.preset||null:null;
var kp=Fi.keeperPos?Fi.keeperPos(bw?bw.type:'medium'):null,kpl=Ma&&Ma.keeperPlayer?Ma.keeperPlayer(inn):null;
if(kp)out.keeper={x:round2(kp.x),z:round2(kp.z),name:kpl?kpl.short:null};
if(C&&C.POS){
out.striker={x:C.POS.STRIKER.x,z:C.POS.STRIKER.z,name:st?st.short:null,bat:st&&st.player?st.player.bat:'R'};
var ns=FM.nonStriker(fm),bp=Fi.DEFAULT_BOWLER_POS||C.POS.BOWLER_RELEASE;
out.nonStriker={x:C.POS.NON_STRIKER?C.POS.NON_STRIKER.x: -1.2,z:C.POS.NON_STRIKER?C.POS.NON_STRIKER.z:C.PITCH.BOWLER_STUMPS_Z,name:ns?ns.short:null};
out.bowler={x:bp?bp.x:0,z:bp?bp.z: -10,name:bw?bw.short:null,type:bw?bw.type:null};
}
out.last=lastPath(mm);
return out;
}
function lastPath(mm){
var L=mm.last;
if(!L|| !L.ev)return null;
var out={kind:L.ev.wicket?'wicket':L.ev.boundary===6?'six':L.ev.boundary===4?'four':L.ev.runs?'runs':'dot',runs:L.ev.runs,text:L.ev.text,points:null};
if(!L.launch|| !TC.Physics||typeof TC.Physics.simulateHit!=='function')return out;
if(L.path){out.points=L.path;return out;}
try{
var h=TC.Physics.simulateHit(L.launch),pts=[[round2(L.launch.pos.x),round2(L.launch.pos.z)]];
[h.firstBounce,h.boundary||h.crowdLanding||h.stop||h.rest].forEach(function(p){if(p&&isFinite(p.x)&&isFinite(p.z))pts.push([round2(p.x),round2(p.z)]);});
L.path=pts;
out.points=pts;
}catch(e){out.points=null;}
return out;
}

function calls(mm,kind){
var Cp=TC.ProCaptain;
if(!Cp||typeof Cp.prompt!=='function'|| !mm.fm.captain)return null;
try{return Cp.prompt(mm.fm,kind?{kind:kind}:{});}catch(e){return null;}
}
function call(mm,kind,choice){
var FM=FMx(),fm=mm.fm,r;
if(kind==='bowler')r=FM.chooseBowler(fm,choice);
else if(kind==='field')r=fieldCall(mm,choice);
else if(kind==='declare'){if(choice==='no')r={ok:true};else{var dc=FM.declare(fm);r=dc?{ok:true,events:dc.events}:{error:'not_now'};}}
else if(kind==='followon')r=FM.setFollowOn(fm,choice==='enforce'||choice===true);
else if(kind==='next')r=FM.setNextBatter(fm,choice)?{ok:true}:{error:'not_now'};
else return{error:'kind'};
if(r&&r.ok)mm.calls++;
if(r&&r.events&&fm.result){mm.done=true;emit(mm,'end',fm.result);}
if(mm.cf||fm.handField)syncHand(mm);
return r;
}

function tossCoin(mm){return hash(mm.key+':coin')%2?'heads':'tails';}

function toss(mm,callIt,choice){
var fm=mm.fm,coin=tossCoin(mm),won=callIt===coin,side=won?mm.side:(mm.side==='A'?'B':'A');
var ok=FMx().setToss(fm,{winner:side,call:callIt==='heads'||callIt==='tails'?callIt:undefined,choice:won&&(choice==='bat'||choice==='bowl')?choice:'auto'});
return{ok: !!ok,coin:coin,won:won,decision:fm.toss.decision,battingFirst:fm.battingFirst,text:fm.toss.text};
}

function handOver(mm,mode){
if(!live(mm))return{error:'not_now'};
if(mm.human)return{error:'already'};
mode=mode==='bowl'||mode==='both'?mode:'bat';
var inn=cur(mm);
mm.human={mode:mode,inn:mm.fm.current,balls:inn.balls,log:mm.fm.log.length};
mm.fm.human={side:mm.side,bat:mode!=='bowl',bowl:mode!=='bat'};
return{fm:mm.fm,side:mm.side,mode:mode,human:{side:mm.side,bat:mode!=='bowl',bowl:mode!=='bat'},
labels:{quit:'HAND BACK',restart:'SIM TO END'}};
}
function handBack(mm){
if(!mm.human)return{error:'not_now'};
var n=Math.max(0,mm.fm.log.length-num(mm.human.log,0));
mm.humanBalls=(mm.humanBalls|0)+n;
mm.human=null;
delete mm.fm.human;
if(mm.fm.result)mm.done=true;
return{ok:true,balls:n};
}


function sideOfRef(fm,ref){return fm.teams.A.ref===ref?'A':fm.teams.B.ref===ref?'B':null;}
function scoresOf(fm){
return fm.innings.filter(Boolean).map(function(inn){return{side:fm.teams[inn.battingSide].ref,runs:inn.runs,wk:inn.wickets,balls:inn.balls};});
}
function linesOf(fm){
var lines=[],ct={};
fm.innings.filter(Boolean).forEach(function(inn){
var bcode=(fm.teams[inn.battingSide].ref||'').split(':')[1],wcode=(fm.teams[inn.bowlingSide].ref||'').split(':')[1];
inn.batters.forEach(function(b,j){
var came=b.balls>0|| !!b.out||j<inn.nextBatIdx;
if(!came|| !b.player)return;
lines.push([b.player.id,b.name,bcode,b.runs|0,b.balls|0,b.out?1:0,b.fours|0,b.sixes|0,0,0,0,0,1]);
if(b.out&&(b.out.how==='caught'||b.out.how==='caught_behind')&&b.out.fielderId)ct[b.out.fielderId]=(ct[b.out.fielderId]||0)+1;
});
inn.bowlers.forEach(function(w){
if(!w.player|| !(w.balls>0||w.runs>0))return;
lines.push([w.player.id,w.name,wcode,0,0,0,0,0,w.wickets|0,w.balls|0,w.runs|0,0,0]);
});
});
['A','B'].forEach(function(s){fm.teams[s].players.forEach(function(pl){if(ct[pl.id])lines.push([pl.id,pl.name,(fm.teams[s].ref||'').split(':')[1],0,0,0,0,0,0,0,0,ct[pl.id],0]);});});
return lines;
}
var TIE_HOW={wickets:' on fewer wickets lost',overs:' on the score after six overs',five:' the Super Five',table:' the tie on the table'};
function marginText(fm,mineSide){
var r=fm.result;
if(!r)return'';
if(r.drawn)return'drew';
if(r.tied&& !r.winner)return'tied';
var m=r.margin||{},w=r.winner===mineSide;
if(r.tied)return(w?'won':'lost')+(TIE_HOW[r.tieBy]||' the Super Over');
var t=m.innings?'an innings and '+m.runs+' runs':m.runs!==undefined?m.runs+' run'+(m.runs===1?'':'s'):m.wickets!==undefined?m.wickets+' wicket'+(m.wickets===1?'':'s'):'';
return(w?'won by ':'lost by ')+t;
}





function MS(){return TC.ManagerStory||null;}
function arr(v){return Array.isArray(v)?v:[];}
function storyOf(mgr){
var s=isObj(mgr.story)?mgr.story:(mgr.story={v:1});
if(!isObj(s.avg))s.avg={};
if(!isObj(s.run))s.run={};
if(!isObj(s.beats))s.beats={};
return s;
}


function storyMatch(mgr,mm,fm,side,won,lost){
var S=MS();
if(!S)return null;
var st=storyOf(mgr),out={turn:null,tac:null};
try{out.turn=S.turning(fm,side,{won:won,lost:lost});}catch(e){out.turn=null;}
var ph=null;
try{ph=S.phases(fm,side);}catch(e){ph=null;}
if(ph){
var plan=(fm.captain&&fm.captain.plan)||((mgr.tactics[mm.post]||{}).plan)||null;
try{out.tac=S.tactics(ph,st.avg,S.calls(fm,side,plan,mm.usage,mm.agg));}catch(e){out.tac=null;}
S.book(st.avg,ph);
}
return out;
}



var DEC={at:2,follow:3,worked:1.2,failed:0.6};
function decWords(){var S=MS();return S&&S.WORDS?S.WORDS.dec||{}:{};}
function decOpen(mgr){var d=isObj(mgr.story)?mgr.story.dec:null;return d&&d.st==='open'?d:null;}
function decMake(mgr,p){
var st=storyOf(mgr);
if(!MS()||st.dec||mgr.season!==(mgr.s0||1)|| !p||p!==mgr.posts[0]||p.auto||delegated(mgr,'xi')||num(p.record&&p.record.m,0)!==DEC.at|| !mgr.cur)return null;
var nx=null;
mgr.cur.fx.forEach(function(f){if(!nx&& !f.res&&(f.a===p.ref||f.b===p.ref))nx=f;});
if(!nx)return null;
var fk=formatKey(p,nx.f),xi=xiFor(mgr,p.ref,fk),cs=mgr.cur.stats&&mgr.cur.stats[p.ref],bat=cs?cs.bat:{};
if(!xi||xi.length<11)return null;
var out=null;
xi.slice(0,2).forEach(function(id){
var q=bat[id];
if(!q|| !q[1])return;
if(!out||q[0]<out.r||(q[0]===out.r&&q[3]<out.b))out={id:id,r:q[0],i:q[1],b:q[3]};
});
if(!out)return null;
var bench=poolOf(mgr,p.ref,fk).filter(function(id){return xi.indexOf(id)<0&& !injury(mgr,id);}),inn=null,best= -1;
bench.forEach(function(id){
var v=pview(id);
if(!v)return;
var s=batOvr(v.ratings)+(v.role==='batter'?6:isAR(v.role)?2:0);
if(s>best){best=s;inn=id;}
});
if(!inn)return null;
var vo=pview(out.id),vi=pview(inn);
st.dec={s:mgr.season,ref:p.ref,fk:fk,out:out.id,'in':inn,st:'open',w:mgr.cur.week,r:out.r,i:out.i,at:DEC.at,log:[],
outOvr:Math.round(batOvr(vo&&vo.ratings)),inOvr:Math.round(batOvr(vi&&vi.ratings))};
news(mgr,'decision',fill(decWords().news||'',{out:vo?vo.name:out.id,pron:vo}));
return st.dec;
}

function decView(mgr){
var d=isObj(mgr.story)?mgr.story.dec:null;
if(!d)return null;
var D=decWords(),vo=pview(d.out),vi=pview(d['in']),on=vo?vo.name:d.out,inN=vi?vi.name:d['in'];
return{st:d.st,open:d.st==='open',ref:d.ref,team:(teamInfo(d.ref)||{}).name||'',out:{id:d.out,name:on,short:vo?vo.short:on,ovr:d.outOvr},
'in':{id:d['in'],name:inN,short:vi?vi.short:inN,ovr:d.inOvr},r:d.r,i:d.i,done: !!d.done,verdict:d.verdict||null,
text:fill(D.ask||'',{out:on,'in':inN,r:d.r,runs:d.r===1?'run':'runs',n:d.i,innings:d.i===1?'innings':'innings',inOvr:d.inOvr,outOvr:d.outOvr,pron:vo})||''};
}

function decide(mgr,choice){
need(mgr);
var d=decOpen(mgr),D=decWords();
if(!d)return{error:'none'};
if(choice!=='drop'&&choice!=='back')return{error:'choice'};
var p=postFor(mgr,d.ref);
if(!p)return{error:'post'};
var vo=pview(d.out),vi=pview(d['in']);
if(choice==='drop'){
var ids=xiFor(mgr,d.ref,d.fk).slice(),at=ids.indexOf(d.out);
if(ids.indexOf(d['in'])>=0)return{error:'xi',text:'He is already in the XI. Change it in SELECTION.'};
if(at>=0){
ids[at]=d['in'];
var r=setXI(mgr,d.ref,d.fk,ids);
if(!r||r.error)return{error:'xi',errors:r?r.errors:null,text:'That XI does not work. Change it in SELECTION.'};
}
}
d.st=choice;d.at=num(p.record.m,0);
return{ok:true,choice:choice,text:fill(choice==='drop'?D.dropDone:D.backDone,{out:vo?vo.short:d.out,'in':vi?vi.short:d['in'],pron:vo})||''};
}


function decMatch(mgr,p,fm,side){
var d=isObj(mgr.story)?mgr.story.dec:null;
if(!d||d.done||d.ref!==p.ref)return null;
if(d.st==='open'){
if(num(p.record.m,0)<=DEC.at)return null;
d.st='back';d.silent=true;d.at=num(p.record.m,0)-1;
}
if(num(p.record.m,0)<=num(d.at,DEC.at))return null;
var who=d.st==='drop'?d['in']:d.out,inXI=(fm.teams[side].players||[]).some(function(pl){return String(pl.id)===String(who);});
if(d.st==='drop'&& !inXI)return null;
var runs=0,balls=0,notOut=true,batted=0;
(FMx().scorecard(fm).innings||[]).forEach(function(inn){
if(inn.battingSide!==side)return;
inn.batting.forEach(function(x){if(String(x.id)===String(who)){runs+=x.runs|0;balls+=x.balls|0;batted++;if(!x.notOut)notOut=false;}});
});
d.log.push([runs,balls,batted&&notOut?1:0,batted,inXI?1:0]);
var tot=0,inns=0;
d.log.forEach(function(x){tot+=x[0];inns+=x[3];});
var v=pview(who),vo=pview(d.out),vi=pview(d['in']),D=decWords();
var row={st:d.st,silent: !!d.silent&&d.log.length===1,name:v?v.short:who,out:vo?vo.short:d.out,'in':vi?vi.short:d['in'],runs:runs,balls:balls,
notOut: !!(batted&&notOut),batted:batted,inXI:inXI,n:d.log.length,total:tot,inns:inns,verdict:null};
if(d.log.length>=DEC.follow){
var S=MS(),F=S?S.FMT[S.fmtOf(fm)]:null,par=(F?F.open:24)*inns;
d.verdict= !inns?'even':tot>=par*DEC.worked?'worked':tot<=par*DEC.failed?'failed':'even';
d.done=true;row.verdict=d.verdict;
var lineV=D[d.verdict==='worked'?'vWorked':d.verdict==='failed'?'vFailed':'vEven'];
news(mgr,'decision',fill(D.verdict||'',{out:vo?vo.name:d.out,line:lineV,who:v?v.name:who,r:tot,runs:tot===1?'run':'runs',i:inns,innings:'innings'}));
}
return row;
}

function beat(mgr,kind,key,text,until,hubText){
var st=storyOf(mgr),k=mgr.season+':'+key,pre=mgr.season+':';
if(!text||st.beats[k])return null;
for(var x in st.beats)if(has(st.beats,x)&&x.indexOf(pre)!==0)delete st.beats[x];
st.beats[k]=1;
var n=news(mgr,'beat',text);
st.hub={k:kind,t:hubText||text,until:until||null,s:mgr.season};
return n;
}
function bw(){var S=MS();return S&&S.WORDS?S.WORDS.beat||{}:{};}
function pts1(n){return n===1?'point':'points';}

function cutOf(mgr,p,c){
var t=0;
arr(p&&p.board?p.board.objectives:[]).forEach(function(o){if(o.comp===c.key)t=o.kind==='tpl_top'?4:o.kind==='t20_final'?2:num(o.target,0);});
if(t)return{t:t,board:true};
if(!c.ko)return{t:1,board:false};
var f=c.ko.fmt,st=arr(c.ko.stages);
return{t:f==='page'?4:f==='top3'?3:st[0]==='semi'?4:2,board:false};
}
function nm(ref){var t=teamInfo(ref)||{};return t.name||ref;}
function shortNm(ref){var t=teamInfo(ref)||{};return t.short||t.name||ref;}

function beatsAfter(mgr,p,fx,mine,lost){
if(!MS())return;
var st=storyOf(mgr),W=bw(),c=mgr.cur.comps[fx.comp];
st.run[mine]=lost?num(st.run[mine],0)+1:0;
var H=W.hub||{};
if(st.run[mine]===3)beat(mgr,'slump','slump:'+mine+':'+p.record.m,fill(W.slump,{n:'Three',chairman:p.chairman||'The chairman',c:Math.round(p.board.confidence)}),null,H.slump);
if(!c||c.type!=='league'||fx.ko||fx.ev||Array.isArray(c.groups))return;
var mineFx=mgr.cur.fx.filter(function(f){return f.comp===fx.comp&& !f.ko&&(f.a===mine||f.b===mine);});
var played=mineFx.filter(function(f){return!!f.res;}).length;
if(mineFx.length<6||played!==Math.floor(mineFx.length/2))return;
var rows=standings(c),row=null;
rows.forEach(function(r){if(r.ref===mine)row=r;});
if(!row)return;
var top=rows[0],second=rows[1],gap;
if(row.pos===1){var g0=second?row.pts-second.pts:0;gap=g0>0?fill(W.gapTop,{g:g0,points:pts1(g0)}):W.levelTop;}
else{var g1=top.pts-row.pts;gap=g1>0?fill(W.gapOff,{g:g1,points:pts1(g1)}):W.levelTop;}
var cut=cutOf(mgr,p,c),tail=cut.board?(row.pos<=cut.t?W.inPlace:fill(W.wants,{t:cut.t})):'';
beat(mgr,'half','half:'+fx.comp+':'+mine,fill(W.half,{comp:compName(mgr,c),team:nm(mine),pos:ordinal(row.pos),n:rows.length,pts:row.pts,points:pts1(row.pts),gap:gap})+tail,null,
fill(H.half,{pos:ordinal(row.pos),n:rows.length,gap:gap,comp:(H.comp||{})[c.compId]||'league'}));
}

function beatsBefore(mgr,fx){
if(!MS()|| !fx||fx.kind==='auction')return;
var W=bw(),H=W.hub||{},mine=postFor(mgr,fx.a)?fx.a:fx.b,opp=mine===fx.a?fx.b:fx.a,p=postFor(mgr,mine),c=mgr.cur.comps[fx.comp];
if(!p)return;
var dm=derbyFxOk(fx)?derbyOf(mine):null;
if(dm&&dm.ref===opp){
var dn=MS().title(dm.name);
var dv0={opp:nm(opp),name: /^the /i.test(dn)?dn:'the '+dn};
beat(mgr,'derby','derby:'+mine+':'+opp,fill(W.derby,dv0),fx.k,fill(H.derby,dv0));
}
if(!c||fx.ev)return;
if(c.compId==='odc'&& !fx.ko&&Array.isArray(c.groups)){
var gi= -1;
c.groups.forEach(function(g,i){if(g.indexOf(mine)>=0)gi=i;});
if(gi>=0){
var others=c.groups[gi].filter(function(r){return r!==mine;}).map(shortNm),list=others.length>1?others.slice(0,-1).join(', ')+' and '+others[others.length-1]:others.join('');
beat(mgr,'draw','draw:'+fx.comp,fill(W.drawGroup,{comp:compName(mgr,c),team:nm(mine),g:'AB'.charAt(gi),others:list}),fx.k,
fill(H.drawGroup,{comp:'One-Day Cup',g:'AB'.charAt(gi)}));
}
}
if(fx.ko){
var fin=fx.ko==='final';
var kv0={stage:fx.stage||'Knockout',team:shortNm(mine),opp:shortNm(opp),w:fx.w};
beat(mgr,fin?'final':'draw','ko:'+fx.k,fill(fin?W.final:W.drawKo,kv0),fx.k,fill(fin?H.final:H.drawKo,kv0));
return;
}
if(c.type!=='league'||Array.isArray(c.groups))return;
var left=mgr.cur.fx.filter(function(f){return f.comp===fx.comp&& !f.ko&& !f.res&&(f.a===mine||f.b===mine);});
if(left.length!==1||left[0].k!==fx.k)return;
var rows=standings(c),row=null,P=c.fcp?TC.Comp.FC_POINTS.max:TUNE.points[c.format==='TEST'?'FC':'T20'].w,stake=null;
rows.forEach(function(r){if(r.ref===mine)row=r;});
if(!row)return;
var tb=table(mgr,fx.comp),zr=null;
arr(tb).forEach(function(r){if(r.ref===mine)zr=r;});
var downs=arr(tb).filter(function(r){return r.zone==='down';});
var cut=cutOf(mgr,p,c);
if(zr&&zr.zone==='down')stake=fill(W.dDown,{pos:ordinal(row.pos)});
else if(downs.length&&row.pos===rows.length-downs.length&&row.pts-downs[0].pts<=P){var gs=row.pts-downs[0].pts;stake=fill(W.dSafe,{pos:ordinal(row.pos),g:gs,points:pts1(gs)});}
else if(row.pos===1&&cut.t===1){if(!rows[1]||rows[1].pts+P>=row.pts)stake=fill(W.dTop,{comp:compName(mgr,c)});}
else if(row.pos<=cut.t){var nx=rows[cut.t];if(nx&&nx.pts+P>=row.pts)stake=fill(W.dIn,{pos:ordinal(row.pos),t:cut.t,other:shortNm(nx.ref)});}
else{var ct=rows[cut.t-1],g=ct?ct.pts-row.pts:99;if(g<=P)stake=fill(W.dOut,{pos:ordinal(row.pos),g:g,points:pts1(g),t:cut.t});}
if(stake)beat(mgr,'decider','decider:'+fx.comp,fill(W.decider,{comp:compName(mgr,c),stake:stake}),fx.k,stake);
}

function beatView(mgr,fx){
var h0=isObj(mgr.story)?mgr.story.hub:null;
if(!h0||h0.s!==mgr.season)return null;
if(h0.until&&(!fx||fx.k!==h0.until))return null;
return{k:h0.k,kick:(bw().kick||{})[h0.k]||'',t:h0.t};
}


function ldBook(c,lines){
var S=MS();
if(!S|| !c)return;
if(c.ld===undefined){
var fresh=true;
for(var k in c.table)if(has(c.table,k)&&c.table[k]&&c.table[k].p)fresh=false;
c.ld=fresh?{}:null;
}
if(c.ld)S.tally(c.ld,lines);
}
function leadersView(mgr,key,n){
need(mgr);
var c=mgr.cur&&mgr.cur.comps[key],S=MS();
if(!c|| !S)return null;
n=n||5;
var mine=function(ref){return!!(ref&&postFor(mgr,ref));};
if(c.type==='event'){
var tv=table(mgr,key),L0=tv&&tv.leaders;
if(!L0)return null;
var ev=function(x){var v=pview(x.id);return{id:x.id,name:x.name||(v?v.name:x.id),short:v?v.short:x.name,team:'nat:'+x.code,teamShort:x.code,v:x.value,mine:mine('nat:'+x.code)};};
return{runs:arr(L0.runs).slice(0,n).map(ev),wkts:arr(L0.wkts).slice(0,n).map(ev)};
}
if(!c.ld)return null;
var L=S.leaders(c.ld,n),teamOfId={};
arr(c.teams).forEach(function(ref){rosterOf(ref).forEach(function(id){teamOfId[id]=ref;});});
var row=function(x){
var v=pview(x.id),ref=teamOfId[x.id]||(v?v.team:null),ti=ref?teamInfo(ref):null;
return{id:x.id,name:v?v.name:x.id,short:v?v.short:x.id,team:ref,teamShort:ti?ti.short||ti.name:'',v:x.v,i:x.i,mine:mine(ref)};
};
return{runs:L.runs.map(row),wkts:L.wkts.map(row)};
}
function storyApi(){
return{
decision:function(mgr){need(mgr);return decView(mgr);},decide:decide,leaders:leadersView,
beat:function(mgr){need(mgr);return beatView(mgr,mgr.cur?mgr.cur.pending:null);},
avg:function(mgr){need(mgr);return clone(storyOf(mgr).avg);}
};
}

function completeMatch(mgr,mm){
need(mgr);
if(!mm|| !mm.fm|| !mm.fm.result)return{error:'not_over'};
var fx=mgr.cur&&mgr.cur.pending;
if(!fx||fx.k!==mm.key)return{error:'stale'};
var fm=mm.fm,mine=mm.post,p=postFor(mgr,mine),side=sideOfRef(fm,mine)||mm.side,opp=side==='A'?'B':'A';
var res=fm.result,won=res.winner===side,lost= !!res.winner&& !won,drawn= !!res.drawn,tied= !res.winner&& !!res.tied;
var W=Wd(),c=mgr.cur.comps[fx.comp];

if(W){try{W.recordMatch(fm,{key:mgr.id+':'+mgr.season+':'+fx.k,comp:c?c.compId:fx.comp,level:fx.l,a:fm.teams.A.ref,b:fm.teams.B.ref,noTC: !!(c&&c.compId==='tcfinal'),
home:fx.neutral?null:fx.home||null});}catch(e){}}
var winnerRef=res.winner?fm.teams[res.winner].ref:null;
var resB=recordResult(mgr,fx,{winner:winnerRef,drawn:drawn,tied:tied,scores:scoresOf(fm),lines:linesOf(fm),text:res.text,stands: !!(res.tieStands||res.rainTie)},true);
try{derbyLog(mgr,fx,resB);}catch(e){}
productsDebut(mgr,fm,side,fx);
workloadBook(mgr,fm,side);
var hurtNow=[];
try{hurtNow=injMatch(mgr,mm,fm,side,mine,fx);}catch(e){hurtNow=[];}
var moodNow=[];
try{moodNow=morMatch(mgr,mm,fm,side,mine);}catch(e){moodNow=[];}
try{var apx=derbyPoach(mgr,p,fx);if(apx)moodNow.push(apx);}catch(e){}
var trained=[];
try{trained=hasDyn(p)?trainMatch(mgr,mine,fm,side):[];}catch(e){trained=[];}
var clubNow=clubCall('match',mgr,mine,hurtNow,fm,side);


var srec=mgr.cur.srec||(mgr.cur.srec={}),SR=srec[p.ref]||(srec[p.ref]={m:0,w:0,l:0,d:0,t:0});
[mgr.record,p.record,SR].forEach(function(R){R.m++;if(won)R.w++;else if(lost)R.l++;else if(drawn)R.d++;else R.t++;});

var storyNow=null,decNow=null;
try{if(isObj(mgr.story))mgr.story.hub=null;storyNow=storyMatch(mgr,mm,fm,side,won,lost);}catch(eS){storyNow=null;}
try{decNow=decMatch(mgr,p,fm,side);}catch(eD){decNow=null;}
legacyMatch(mgr,mm,fm,side,opp,won,lost,drawn,tied);
var bk=null;
try{bk=bookMatch(mgr,fm,side,opp,won,lost,drawn,fx,c,p);}catch(e){bk=null;}
try{if(TC.ManagerHistory)TC.ManagerHistory.match(mgr,mm,fm,side,fx,bk);}catch(e){}
var seasonNow=seasonCall('match',mgr,mm,fm,side,fx,bk,p);
var rivalNow=rivalCall('match',mgr,mm,fm,side,fx,p);
charterCall('match',mgr,fm,side,mine);
chalCall('match',mgr,fx,p,won,fm.teams[opp].ref);
var B=TUNE.board,mi=teamInfo(mine)||{},oi=teamInfo(fm.teams[opp].ref)||{},pw=1/(1+Math.exp(-(xiRating(fm.teams[side])-xiRating(fm.teams[opp]))/B.scale));
var before=p.board.confidence,d=B.k*((won?1:lost?0:0.5)-pw);
var m=res.margin||{},heavy= !!(m.innings||(m.runs!==undefined&&m.runs>=(fm.format==='TEST'?200:fm.format==='ODI'?100:40))||(m.wickets!==undefined&&m.wickets>=8));
if(heavy)d+=won?B.heavy: -B.heavy;
if(fx.ko==='final')d+=won?B.final:B.reach;
p.board.confidence=clamp(round1(before+d),0,100);
var finNow=null;
try{finNow=finMatch(mgr,p,fx);}catch(eF){finNow=null;}
p.board.statement=boardLine(p.board.confidence,p.board.confidence-before);
var dby=null;
try{dby=derbyMatch(mgr,fm,side,mine,fx,won,lost,p);}catch(e){dby=null;}


var V=p.board.vote;
if(V&&V.season===mgr.season&&V.left>0){
V.left--;V.pts+=won?1:drawn||tied?0.5:0;
if(V.pts>=B.voteNeed){V.left=0;V.done='survived';p.board.confidence=clamp(p.board.confidence+B.voteBack,0,100);news(mgr,'vote_survived',line(MD().NEWS.vote_survived,{coach:mgr.short,team:mi.name},mgr.id+':vs:'+mgr.season));}
else if(!V.left)V.done='failed';
}else if(p.board.confidence<B.vote&&(!V||V.season!==mgr.season)&&p.record.m>=2){
p.board.vote={season:mgr.season,left:B.voteN,pts:0,done:null};
news(mgr,'vote',line(MD().NEWS.vote,{coach:mgr.short,team:mi.name,n:B.voteN},mgr.id+':vt:'+mgr.season));
feedPost(mgr,'vote_of_confidence',{coach:mgr.short,team:mi.name});
}
if(p.board.confidence<B.warn&& !p.board.warned){p.board.warned=true;news(mgr,'warning',line(MD().NEWS.warning,{team:mi.name},mgr.id+':warn:'+mgr.season));feedPost(mgr,'board_worried',{team:mi.name,coach:mgr.short});}

var debuts=[];

var DBm=isObj(mgr.debuts)?mgr.debuts:(mgr.debuts={}),dbk=Object.keys(DBm);
if(dbk.length>800)dbk.sort(function(a,b){return DBm[a]-DBm[b];}).slice(0,dbk.length-800).forEach(function(k){delete DBm[k];});
fm.teams[side].players.forEach(function(pl){if(mm.debut&&mm.debut[pl.id]&& !has(DBm,pl.id)){debuts.push(pl);DBm[pl.id]=mgr.season;p.youthDebut=mgr.season;}});


if(p.record.m<=1)debuts=[];
debuts.slice(0,1).forEach(function(pl){feedPost(mgr,'youth_debut',{player:pl.short,pron:pl,team:mi.name});news(mgr,'debut',freshLine(mgr,'n:debut',MD().NEWS.debut,{player:pl.name,team:mi.name},mgr.id+':debut:'+pl.id));});
var vars={team:mi.name,opp:oi.name,margin:marginText(fm,side).replace(/^(won|lost) (by )?/,''),coach:mgr.short,comp:c?compName(mgr,c):'',score:null};
var ctxKey=feedContext(mm,fm,side,won,lost,drawn,tied,heavy,fx),memo=null;
if(ctxKey.score)vars.score=ctxKey.score;
try{memo=resultMemo(mgr,fm,side,opp,won,lost);}catch(eR){memo=null;}
if(memo&&memo.run>=3)vars[won?'streak':'slump']=numWord(memo.run);
feedPost(mgr,ctxKey.key,vars);
var marg=marginText(fm,side);
var resNews=news(mgr,'result',mi.name+' '+(marg||res.text.toLowerCase())+' against '+oi.name+(c?' ('+compName(mgr,c)+', '+fx.stage+')':'')+'.');
var FM=FMx(),sc=FM.scorecard(fm),feed3=mgr.feed.posts.slice(0,3).map(clone);

roundRest(mgr,fx);

try{if(resNews&&memo){var tail=resultTail(mgr,memo,fx,mine,vars,won,lost,drawn,tied);if(tail)resNews.t+=' '+tail;}}catch(eT2){}
var report={key:fx.k,fixture:fixtureView(mgr,fx),won:won,lost:lost,drawn:drawn,tied:tied,result:res.text,margin:marg,potm:fm.potm?clone(fm.potm):null,
scorecard:sc,board:{before:before,after:p.board.confidence,delta:round1(p.board.confidence-before),statement:p.board.statement},
table:tablePos(mgr,fx.comp,mine),usage:clone(mm.usage),humanBalls:mm.humanBalls|0,debuts:debuts.map(function(pl){return pl.id;}),
top:topOf(sc,side,fm),feed:feed3,book:bk,injuries:hurtNow,morale:moodNow,
training:trained.map(function(x){var v=pview(x.id);return{id:x.id,key:x.key,name:v?v.name:x.id};})};
if(dby)report.derby=dby;
if(seasonNow)report.season=seasonNow;
if(rivalNow)report.rival=rivalNow;
if(clubNow)report.club=clubNow;
if(finNow){finNow.bank=num(p.budget.fund,0);report.money=finNow;}
try{report.tactics=tacticsReport(mm,side);}catch(eT){report.tactics=null;}
if(storyNow||decNow)report.story={turn:storyNow?storyNow.turn:null,tac:storyNow?storyNow.tac:null,dec:decNow};
try{beatsAfter(mgr,p,fx,mine,lost);decMake(mgr,p);}catch(eB){}
mgr.cur.played.push({k:fx.k,w:won?'W':lost?'L':drawn?'D':'T',comp:fx.comp,opp:fm.teams[opp].ref,margin:marg,stage:fx.stage});
mgr.cur.pending=null;

if((p.board.confidence<=B.sackNow&&p.record.m>=B.minGames)||(p.board.vote&&p.board.vote.done==='failed'&&p.board.vote.season===mgr.season&& !p.board.vote.acted)){
if(p.board.vote&&p.board.vote.done==='failed')p.board.vote.acted=true;
report.sacked=sack(mgr,p,p.board.vote&&p.board.vote.done==='failed'?'vote':'now');

if(!mgr.posts.length){
var bo=bailoutFor(mgr);
if(bo){mgr.offers=mgr.offers.filter(function(x){return!x.bailout;}).concat([bo]);report.bailout=clone(bo);}
}
}
liveDone(mgr,fx.k);
settle(mgr);


try{if(TC.Events&&typeof TC.Events.emit==='function')TC.Events.emit('mgr:match',mgr,report,{side:side,pw:pw});}catch(eA){}
return report;
}


function roundRest(mgr,fx){
var cur=mgr.cur,c=cur&&fx?cur.comps[fx.comp]:null;
if(!c||c.type!=='league'||fx.ev)return;
for(var i=0;i<cur.fx.length;i++){
var f=cur.fx[i];
if(f.res|| !f.a|| !f.b||f.comp!==fx.comp||f.w!==fx.w||f.k===fx.k||isMine(mgr,f))continue;
playBg(mgr,f);
}
}

function workloadBook(mgr,fm,side){
var cur=mgr.cur,L=cur.load||(cur.load={}),wk=cur.week|0;
(FMx().scorecard(fm).innings||[]).forEach(function(inn){
if(inn.bowlingSide!==side)return;
inn.bowling.forEach(function(x){if(!x.id|| !x.balls)return;var a=L[x.id]||(L[x.id]=[]);a.push([wk,x.balls]);if(a.length>8)a.shift();});
});
}

function workload(mgr,id){
var cur=mgr.cur,a=cur&&cur.load?cur.load[id]:null,wk=cur?cur.week|0:0,b=0;
(a||[]).forEach(function(x){if(x[0]>=wk-TUNE.load.weeks+1)b+=x[1];});
return b/6;
}








function IW(){return(PG().inj)||{};}
function fixInj(o){
var out={v:1,p:{}};
if(!isObj(o)|| !isObj(o.p))return out;
for(var id in o.p)if(has(o.p,id)&&isObj(o.p[id])&&num(o.p[id].n,0)>0)out.p[id]=o.p[id];
return out;
}
function injOf(mgr){if(!isObj(mgr.inj)|| !isObj(mgr.inj.p))mgr.inj=fixInj(null);return mgr.inj;}
function injury(mgr,id){var I=mgr&&isObj(mgr.inj)&&isObj(mgr.inj.p)?mgr.inj.p[id]:null;return I&&I.n>0?I:null;}
function injWord(I){var K=IW().kinds||{};return K[I.k]||I.k;}
function injRow(I){return I?{kind:I.k,word:injWord(I),n:I.n,bat: !!I.bat,worse:I.worse|0}:null;}

function physioLv(mgr,ref){var p=postFor(mgr,ref),dp=p&&hasDyn(p)&&mgr.dyn&&mgr.dyn.posts?mgr.dyn.posts[ref]:null;return dp?facLevel(dp,'training'):1;}
function mWord(n){return n===1?'match':'matches';}


function injOut(mgr,ref,id){
var t=mgr.tactics[ref],came=[];
if(!t|| !isObj(t.xi))return came;
Object.keys(t.xi).forEach(function(fk){
var xi=t.xi[fk];
if(!Array.isArray(xi)||xi.indexOf(id)<0)return;
var at=xi.indexOf(id),keep=xi.filter(function(x){return x!==id;}),all=poolOf(mgr,ref,fk);
var pool=all.filter(function(x){return keep.indexOf(x)<0&&x!==id&& !injury(mgr,x);});
var tw=resolveRoles(mgr,ref,fk,keep,null,all).twelfth,sub=tw&&pool.indexOf(tw)>=0?tw:null;
if(!sub){var auto=autoXI(mgr,ref,fk);for(var i=0;i<auto.length&& !sub;i++)if(keep.indexOf(auto[i])<0&&pool.indexOf(auto[i])>=0)sub=auto[i];}
if(!sub&&pool.length)sub=pool[0];
if(sub)keep.splice(at,0,sub);
t.xi[fk]=keep;
if(isObj(t.roles)&&t.roles[fk])t.roles[fk]=keptRoles(t.roles[fk],null,keep,all);
if(sub&&came.indexOf(sub)<0)came.push(sub);

var J=mgr.inj&&mgr.inj.p?mgr.inj.p[id]:null;
if(J&&sub){if(!isObj(J.subs))J.subs={};J.subs[fk]=sub;}
});
return came;
}


function injBack(mgr,ref,id,J){
var t=mgr.tactics[ref],back=false;
if(!t|| !isObj(t.xi)|| !isObj(J.subs))return false;
Object.keys(J.subs).forEach(function(fk){
var xi=t.xi[fk],sub=J.subs[fk];
if(!Array.isArray(xi)||xi.indexOf(id)>=0||xi.indexOf(sub)<0||rosterOf(ref).indexOf(id)<0)return;
t.xi[fk]=xi.map(function(x){return x===sub?id:x;});
if(isObj(t.roles)&&t.roles[fk])t.roles[fk]=keptRoles(t.roles[fk],null,t.xi[fk],poolOf(mgr,ref,fk));
back=true;
});
return back;
}


function injMatch(mgr,mm,fm,side,ref,fx){
var T=TUNE.inj,I=injOf(mgr),W=IW(),rng=rngFor(mgr.id+':inj:'+mgr.season+':'+(fx?fx.k:mm.key)),out=[];
var ours=(fm.teams[side].players||[]).map(function(p){return String(p.id);}),sc=FMx().scorecard(fm),overs={},team=(teamInfo(ref)||{}).name||'';
(sc.innings||[]).forEach(function(inn){if(inn.bowlingSide===side)inn.bowling.forEach(function(x){if(x.id)overs[x.id]=(overs[x.id]||0)+num(x.balls,0)/6;});});
var say=function(key,id,extra){
var v=pview(id),vars={player:v?v.name:id,team:team};
for(var k in extra)if(has(extra,k))vars[k]=extra[k];

return freshLine(mgr,'n:inj:'+key,W[key],vars,mgr.id+':inj:'+key+':'+id+':'+mgr.season+':'+(mgr.cur?mgr.cur.week:0));
};
Object.keys(I.p).sort().forEach(function(id){
var J=I.p[id];
if(J.ref!==ref)return;
if(ours.indexOf(id)>=0&&rng()<T.worse){
var add=rng.int(T.worseBy[0],T.worseBy[1]);
J.n+=add;J.worse=(J.worse|0)+1;
news(mgr,'injury',say('worse',id,{n:J.n,matches:mWord(J.n),kind:injWord(J)})||(pview(id)||{}).name+': worse.');
out.push({id:id,name:(pview(id)||{}).name,kind:J.k,word:injWord(J),n:J.n,bat: !!J.bat,worse:add});
return;
}
J.n--;
if(J.n<=0){
delete I.p[id];
var home=injBack(mgr,ref,id,J);
news(mgr,'fit',(say('fit',id,{})||(pview(id)||{}).name+' is fit again.')+(home?' '+pron(W.back||'{He} is back in the XI.',{pron:pview(id)}):''));
out.push({id:id,name:(pview(id)||{}).name,fit:true,back:home});
}
});
ours.slice().sort().forEach(function(id){
if(I.p[id])return;
var o=num(overs[id],0),p=T.field;
if(o>0){
var mult=1;
if(mm.tac&&isObj(mm.tac.fat)&&num(mm.tac.fat[id],0)>=T.tiredAt)mult*=T.tired;
if(workload(mgr,id)>=TUNE.load.overs)mult*=T.overuse;
p+=T.over*o*mult;
}
if(rng()>=p)return;
var kinds=T.kinds.filter(function(k){return!k[5]||o>0;}),tot=0,kind=kinds[0];
kinds.forEach(function(k){tot+=k[1];});
var x=rng()*tot;
for(var i=0;i<kinds.length;i++){x-=kinds[i][1];if(x<=0){kind=kinds[i];break;}}
var n=Math.max(1,Math.round(rng.int(kind[2],kind[3])*(1-T.physio*(physioLv(mgr,ref)-1))));
var J0=I.p[id]={k:kind[0],n:n,n0:n,bat: !!kind[4],s:mgr.season,w:mgr.cur?mgr.cur.week:0,ref:ref};
var subs=injOut(mgr,ref,id),sv=subs.length?pview(subs[0]):null;
news(mgr,'injury',(say(J0.bat?'newsBat':'news',id,{n:n,matches:mWord(n),kind:injWord(J0)})||(pview(id)||{}).name+' is injured.')+
(sv?' '+(fill(W.replaced||'{sub} comes into the XI.',{sub:sv.name})||''):''));
out.push({id:id,name:(pview(id)||{}).name,kind:J0.k,word:injWord(J0),n:n,bat:J0.bat,subs:subs});
});
return out;
}

function injuredList(mgr,ref){
var I=injOf(mgr),out=[];
Object.keys(I.p).sort().forEach(function(id){var J=I.p[id],v=pview(id);if(J.n>0&&(!ref||J.ref===ref))out.push({id:id,name:v?v.name:id,short:v?v.short:id,ref:J.ref,kind:J.k,word:injWord(J),n:J.n,bat: !!J.bat});});
return out;
}










function MW(){return(PG().mor)||{};}
function fixMor(o){
var out={v:1,p:{},cap:{}};
if(!isObj(o))return out;
if(isObj(o.p))for(var id in o.p)if(has(o.p,id)&&isObj(o.p[id])&&isFinite(+o.p[id].m))out.p[id]=o.p[id];
if(isObj(o.cap))for(var k in o.cap)if(has(o.cap,k)&&typeof o.cap[k]==='string')out.cap[k]=o.cap[k];
return out;
}
function morOf(mgr){if(!isObj(mgr.mor)|| !isObj(mgr.mor.p)|| !isObj(mgr.mor.cap))mgr.mor=fixMor(mgr.mor);return mgr.mor;}
function moodRec(mgr,id){var P=morOf(mgr).p;return P[id]||(P[id]={m:TUNE.mor.start,out:0,xi:{}});}
function moodNum(mgr,id){var J=mgr&&isObj(mgr.mor)&&isObj(mgr.mor.p)?mgr.mor.p[id]:null;return J?clamp(num(J.m,TUNE.mor.start),0,100):TUNE.mor.start;}

function moodLv(m){var L=TUNE.mor.words;for(var i=0;i<L.length;i++)if(m>=L[i][0])return L.length-1-i;return 0;}
function moodWord(m){var L=TUNE.mor.words,k=L[L.length-1-moodLv(m)][1],W=MW().words||{};return W[k]||k;}

function moodForm(m){var T=TUNE.mor;return round1(clamp((num(m,T.start)-T.start)/40*T.form,-T.form,T.form));}
function moodPost(p){return!!p&&p.kind!=='national';}
function asksPost(p){return!!p&&(p.kind==='domestic'||p.kind==='club');}

function moodShift(mgr,id,d,ref){
var J=moodRec(mgr,id);
if(d<0&&ref&&homegrown(mgr,id,ref))d*=TUNE.mor.home;
J.m=clamp(round1(num(J.m,TUNE.mor.start)+d),0,100);
return J;
}

function postOfMan(mgr,id){for(var i=0;i<mgr.posts.length;i++){var p=mgr.posts[i];if(moodPost(p)&&rosterOf(p.ref).indexOf(id)>=0)return p;}return null;}

function moodRow(mgr,id,ref){
var J=mgr&&isObj(mgr.mor)&&isObj(mgr.mor.p)?mgr.mor.p[id]:null,m=moodNum(mgr,id);
return{m:Math.round(m),word:moodWord(m),lv:moodLv(m),ask:J&&J.ask?{n:J.ask.n|0,season:J.ask.s}:null,
promise:J&&J.prom?{need:J.prom.need,left:J.prom.left,got:J.prom.got}:null,talked: !!(J&&J.talk===mgr.season),
home: !!(ref&&homegrown(mgr,id,ref)),go: !!(J&&J.go)};
}
function moodSay(mgr,key,id,ref,extra,salt){
var v=pview(id),vars={player:v?v.name:id,team:(teamInfo(ref)||{}).name||''};
for(var k in extra)if(has(extra,k))vars[k]=extra[k];
return line(MW()[key],vars,mgr.id+':mor:'+key+':'+id+':'+mgr.season+':'+(salt||(mgr.cur?mgr.cur.week:0)));
}


function morMatch(mgr,mm,fm,side,ref){
var p=postFor(mgr,ref);
if(!moodPost(p))return[];
var T=TUNE.mor,M0=morOf(mgr),fk=mm.fk||formatKey(p,fm.format),out=[],wk=mgr.cur?mgr.cur.week:0;
var players=fm.teams[side].players||[],xi=players.map(function(pl){return String(pl.id);});
var won= !!(fm.result&&fm.result.winner===side),pool=poolOf(mgr,ref,fk),best=autoXI(mgr,ref,fk),runs={},wkts={};
(FMx().scorecard(fm).innings||[]).forEach(function(inn){
if(inn.battingSide===side)inn.batting.forEach(function(b){if(b.id)runs[b.id]=Math.max(runs[b.id]||0,num(b.runs,0));});
if(inn.bowlingSide===side)inn.bowling.forEach(function(x){if(x.id)wkts[x.id]=(wkts[x.id]||0)+num(x.wickets,0);});
});

var capNow=mm.roles&&mm.roles.captain?String(mm.roles.captain):null;
if(!capNow)players.forEach(function(pl){if(pl.captain)capNow=String(pl.id);});
var ck=ref+'|'+fk,capWas=M0.cap[ck]||null;
if(capNow&&capWas!==capNow){
if(capWas){moodShift(mgr,capNow,T.armband,ref);if(pool.indexOf(capWas)>=0&& !injury(mgr,capWas))moodShift(mgr,capWas,-T.armband,ref);}
M0.cap[ck]=capNow;
}
pool.forEach(function(id){
var J=moodRec(mgr,id),inXI=xi.indexOf(id)>=0,hurt= !inXI&& !!injury(mgr,id),name=(pview(id)||{}).name;
if(!isObj(J.xi))J.xi={};
if(inXI){
moodShift(mgr,id,T.xi+(won?T.win:0)+((runs[id]||0)>=50||(wkts[id]||0)>=3?T.big:0),ref);
J.out=0;J.xi[fk]=true;
}else if(!hurt){
moodShift(mgr,id,(best.indexOf(id)>=0?T.overlooked:T.benched)+(J.xi[fk]?T.dropped:0),ref);
J.out=(J.out|0)+1;J.xi[fk]=false;
}
if(J.m>T.start)J.m=round1(J.m-(J.m-T.start)*T.fade);

if(J.prom&& !hurt){
J.prom.left--;
if(inXI)J.prom.got++;
if(J.prom.got>=J.prom.need){
J.prom=null;moodShift(mgr,id,T.kept,ref);
var tk=moodSay(mgr,'kept',id,ref,{});
news(mgr,'morale',tk);out.push({id:id,name:name,k:'kept',text:tk});
}else if(J.prom.need-J.prom.got>J.prom.left){
J.prom=null;J.go=mgr.season;moodShift(mgr,id,T.broken,ref);
var tb=moodSay(mgr,'broken',id,ref,{});
news(mgr,'unhappy',tb);out.push({id:id,name:name,k:'broken',text:tb});
}
}


if(asksPost(p)&& !inXI&& !hurt&& !J.ask&& !J.prom&& !J.go&&J.m<T.ask&&(J.out|0)>=T.askOut&& !homegrown(mgr,id,ref)){
J.ask={s:mgr.season,w:wk,n:J.out|0};
var ta=moodSay(mgr,'ask',id,ref,{n:J.out|0,matches:mWord(J.out|0)});
news(mgr,'unhappy',ta);out.push({id:id,name:name,k:'ask',text:ta});
}
});
return out;
}


function keptPromises(mgr,ref,fk,ids){
var P=mgr&&isObj(mgr.mor)&&isObj(mgr.mor.p)?mgr.mor.p:null,xi=ids.slice(),swapped=false;
if(!P)return xi;
poolOf(mgr,ref,fk).forEach(function(id){
var J=P[id],v=J&&J.prom&&xi.indexOf(id)<0&& !injury(mgr,id)?pview(id):null;
if(!v)return;
var out= -1,low=Infinity,kind=function(w){return w.role==='batter'?'bat':isAR(w.role)?'ar':'bowl';};
xi.forEach(function(x,i){
var w=pview(x);
if(!w||w.keeper||kind(w)!==kind(v)||(P[x]&&P[x].prom))return;
if(worthOf(w)<low){low=worthOf(w);out=i;}
});
if(out>=0){xi[out]=id;swapped=true;}
});
return swapped?orderXI(xi,autoKeeper(xi),{}):xi;
}


function otherSide(mgr,ref){
var info=teamInfo(ref);
if(!info||info.kind!=='club')return leastOther(mgr,ref);
var best=null,bn=Infinity;
PD().CLUBS.forEach(function(c){var r='club:'+c.id;if(r===ref||postFor(mgr,r))return;var k=rosterOf(r).length;if(k<bn){bn=k;best=r;}});
return best;
}

function leftUs(mgr,ref,id){
delete mgr.contracts[id];
if(mgr.derby&&isObj(mgr.derby.ap))delete mgr.derby.ap[id];
var t=mgr.tactics[ref];
if(t)for(var fk in t.xi)if(has(t.xi,fk))t.xi[fk]=t.xi[fk].filter(function(x){return x!==id;});
delete morOf(mgr).p[id];
}
function moodFee(mgr,p,id){var v=pview(id);return v?Math.round(feeFor(v,p.kind)*(p.kind==='club'?0.25:1)*TUNE.mor.letFee/500)*500:0;}



function moodAnswer(mgr,id,what){
need(mgr);
var T=TUNE.mor,J=morOf(mgr).p[id],p=postOfMan(mgr,id),text=null;
if(!J|| !J.ask|| !p)return{error:'ask'};
var ref=p.ref;
if(what==='talk'){
if(J.talk===mgr.season)return{error:'talked'};
J.talk=mgr.season;J.ask=null;J.out=0;
moodShift(mgr,id,T.talk,ref);
text=moodSay(mgr,'talked',id,ref,{},'talk');
news(mgr,'morale',text);
return{ok:true,text:text,mood:moodRow(mgr,id,ref)};
}
if(what==='promise'){
J.ask=null;J.out=0;
J.prom={s:mgr.season,need:T.promised[0],left:T.promised[1],got:0};
moodShift(mgr,id,T.promise,ref);
text=moodSay(mgr,'promisedNews',id,ref,{need:T.promised[0],of:T.promised[1]},'prom');
news(mgr,'morale',text);
return{ok:true,text:text,mood:moodRow(mgr,id,ref)};
}
if(what==='go'){
if(rosterOf(ref).length<=TUNE.squad.min)return{error:'min'};
var to=otherSide(mgr,ref),v=pview(id),fee=moodFee(mgr,p,id);
if(!to|| !moveTo(id,to))return{error:'world'};
if(hasDyn(p))finIn(mgr,p,'sales',fee);else p.budget.fund+=fee;
leftUs(mgr,ref,id);
text=moodSay(mgr,'gone',id,ref,{to:(teamInfo(to)||{}).name||'another side',fee:money(fee)},'go');
news(mgr,'release',text);
feedPost(mgr,'release',{player:v?v.short:id,pron:v});
return{ok:true,text:text,to:to,fee:fee,feeText:money(fee)};
}
return{error:'what'};
}

function moodAsks(mgr){
var M0=morOf(mgr),out=[];
Object.keys(M0.p).sort().forEach(function(id){
var J=M0.p[id],p=J&&J.ask?postOfMan(mgr,id):null,v=p?pview(id):null;
if(!v)return;
var fee=moodFee(mgr,p,id);
out.push({id:id,name:v.name,short:v.short,ref:p.ref,team:p.name,n:J.ask.n|0,word:moodWord(J.m),lv:moodLv(J.m),talked:J.talk===mgr.season,
canGo:rosterOf(p.ref).length>TUNE.squad.min,fee:fee,feeText:money(fee)});
});
return out;
}



function moodSeasonEnd(mgr){
var T=TUNE.mor,M0=morOf(mgr),gone=[];
mgr.posts.forEach(function(p){
if(!asksPost(p))return;
rosterOf(p.ref).forEach(function(id){
var J=M0.p[id];
if(!J|| !(J.ask||J.go)||homegrown(mgr,id,p.ref)||rosterOf(p.ref).length<=TUNE.squad.min)return;
var to=otherSide(mgr,p.ref);
if(!to|| !moveTo(id,to))return;
var tl=moodSay(mgr,'left',id,p.ref,{to:(teamInfo(to)||{}).name||'another side'},'left');
leftUs(mgr,p.ref,id);
gone.push({id:id,why:'unhappy'});
news(mgr,'unhappy',tl);
});
});
for(var id in M0.p)if(has(M0.p,id)){
var J=M0.p[id];
J.m=round1(T.start+(num(J.m,T.start)-T.start)*T.off);
J.ask=null;J.prom=null;J.go=null;J.out=0;
}
return gone;
}

function moodTidy(mgr){
var M0=morOf(mgr),keep={};
mgr.posts.forEach(function(p){if(moodPost(p))rosterOf(p.ref).forEach(function(id){keep[id]=1;});});
for(var id in M0.p)if(has(M0.p,id)&& !keep[id])delete M0.p[id];
for(var k in M0.cap)if(has(M0.cap,k)&& !postFor(mgr,k.split('|')[0]))delete M0.cap[k];
}
function topOf(sc,side,fm){
var bat=null,bowl=null;
(sc.innings||[]).forEach(function(inn){
if(inn.battingSide===side)inn.batting.forEach(function(b){if(!bat||b.runs>bat.runs)bat={id:b.id,name:b.name,runs:b.runs,balls:b.balls,notOut:b.notOut};});
else inn.bowling.forEach(function(w){if(!bowl||w.wickets>bowl.wickets||(w.wickets===bowl.wickets&&w.runs<bowl.runs))bowl={id:w.id,name:w.name,wickets:w.wickets,runs:w.runs,overs:w.overs};});
});
return{bat:bat,bowl:bowl};
}
function feedContext(mm,fm,side,won,lost,drawn,tied,heavy,fx){
var ours=fm.innings.filter(function(x){return x&&x.battingSide===side;}),low=null;
ours.forEach(function(x){if(!low||x.runs<low.runs)low=x;});
var u=mm.usage.bat||{},agg=0,def=0,aggW=0;
for(var k in u)if(has(u,k)){if(+k>0){agg+=u[k].balls;aggW+=u[k].wkts;}else if(+k<0)def+=u[k].balls;}
if(fx.ko==='final')return{key:won?'final_won':'final_lost'};
if(drawn)return{key:'draw'};
if(tied)return{key:'tie'};
if(agg>=30)return{key:won?'aggro_paid':'aggro_failed'};
if(def>=60&&fm.format!=='TEST')return{key:'dour',score:low?low.runs+'/'+low.wickets:null};
if(lost&&low&&low.wickets>=10&&low.runs<(fm.format==='TEST'?150:fm.format==='ODI'?150:100))return{key:'collapse',score:low.runs+' all out'};
if(won&&fm.innings[1]&&fm.innings[1].battingSide===side&&fm.format!=='TEST')return{key:heavy?'big_win':'chase_won'};
return{key:won?(heavy?'big_win':'win'):(heavy?'big_loss':'loss')};
}




function resultMemo(mgr,fm,side,opp,won,lost){
var played=mgr.cur&&Array.isArray(mgr.cur.played)?mgr.cur.played:[],run=0,mark=won?'W':lost?'L':null;
if(mark){run=1;for(var i=played.length-1;i>=0&&played[i].w===mark;i--)run++;}
var ref=fm.teams[side].ref,oref=fm.teams[opp].ref,b=sideBook(mgr,ref),h=isObj(b.h2h)&&Array.isArray(b.h2h[oref])?b.h2h[oref]:[0,0,0,0];
var gname=String(fm.venueName||'').split(', ')[0].trim(),gFirst=false,visits=0;
if(gname){
var gv=isObj(b.gv)?b.gv:(b.gv={}),g=Array.isArray(gv[gname])?gv[gname]:null;
if(!g&&Object.keys(gv).length<40)g=gv[gname]=[0,0];
if(g){gFirst= !!won&&g[1]===0&&g[0]>=2;g[0]++;if(won)g[1]++;visits=g[0];}
}
return{run:run,w:h[0]|0,l:h[1]|0,d:h[2]|0,t:h[3]|0,played:(h[0]|0)+(h[1]|0)+(h[2]|0)+(h[3]|0),ground:gname,gFirst:gFirst,visits:visits};
}

var ORD_W=['zeroth','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth'];
function ordWord(n){return ORD_W[n]||ordinal(n);}


function resultTail(mgr,memo,fx,mine,vars,won,lost,drawn,tied){
var RT=MD().RESULT_TAIL;
if(!RT)return null;
var seed=mgr.id+':tail:'+mgr.season+':'+fx.k,v={coach:vars.coach,team:vars.team,opp:vars.opp},kind=null;
v.w=memo.w;v.l=memo.l;v.played=memo.played;v.ground=memo.ground;v.visits=memo.visits;
if(memo.gFirst){kind='ground';v.nth=ordWord(memo.visits);}
else if(won&&memo.w===1&&memo.l>=2&& !memo.d&& !memo.t){kind='h2hFirst';v.nth=ordWord(memo.played);}
else if((won||lost)&&memo.run>=3){kind=won?'streak':'slump';v.n=numWord(memo.run);v.N=capWord(v.n);v.nth=ordWord(memo.run);}
if(!kind){
var opts=[won?'win':lost?'loss':drawn?'draw':'tie'];

var tp=fx.ko?null:tablePos(mgr,fx.comp,mine),st=tp&&tp.p>=2?standings(mgr.cur.comps[fx.comp]):null;
if(st&&st.length>=3){
var gap=tp.pos===1?tp.pts-st[1].pts:st[0].pts-tp.pts;
if(gap>0){
opts.push(tp.pos===1?'top':'chase');
v.points=gap+' '+pts1(gap);v.pos=ordinal(tp.pos);
v.leader=(teamInfo(st[0].ref)||{}).name;v.second=(teamInfo(st[1].ref)||{}).name;
}
}
if(memo.played>=4){opts.push('h2h');v.nth=ordWord(memo.played);}
kind=opts[hash(seed+':k')%opts.length];
}
return freshLine(mgr,'r:'+kind,RT[kind],v,seed);
}
function simMatch(mgr,o){
o=o||{};
if(o.auction===undefined)o.auction='auto';
var mm=startMatch(mgr,o);
if(!mm)return null;
toEnd(mm,{commentary:false});
return completeMatch(mgr,mm);
}


function saveLive(mgr,mm){
if(!mgr|| !mm|| !mm.fm||savesLocked())return false;
var k=keysFor(mgr.slot||slotNow).live;
try{return rawSet(k,JSON.stringify({v:1,mgr:mgr.id,season:mgr.season,key:mm.key,at:Date.now(),mm:mm}));}catch(e){return false;}
}




function liveInfo(){
var k=keysFor(slotNow),o=parse(rawGet(k.live)),v=parse(rawGet(k.main));
if(!isObj(o)|| !isObj(o.mm)|| !isObj(o.mm.fm)|| !looksLikeMgr(v)||v.over||o.mgr!==v.id||o.season!==v.season)return null;
if(isObj(v.cur)&&Array.isArray(v.cur.played)&&v.cur.played.some(function(x){return x&&x.k===o.key;}))return null;
var fm=o.mm.fm,inn=Array.isArray(fm.innings)?fm.innings[fm.current|0]:null;
if(fm.result|| !isObj(inn)||(!(inn.balls>0)&& !((fm.current|0)>0)))return null;
var bt=isObj(fm.teams)?fm.teams[inn.battingSide]:null,nm=bt?String(bt.short||bt.name||'').toUpperCase():'';
return{career:v.id,name:v.name||null,season:v.season,key:o.key||null,at:num(o.at,0)||num(v.savedAt,0),
line:(nm?nm+' ':'')+(inn.runs|0)+'/'+(inn.wickets|0)+' ('+U.formatOvers(inn.balls|0)+')'};
}
function loadLive(mgr){
if(!mgr)return null;
var o=parse(rawGet(keysFor(mgr.slot||slotNow).live));
if(!isObj(o)||o.mgr!==mgr.id||o.season!==mgr.season|| !isObj(o.mm)|| !mgr.cur)return null;



if(!mgr.cur.pending){try{advance(mgr);}catch(e){}}
if(!mgr.cur.pending||mgr.cur.pending.k!==o.key)return null;
try{
var mm=o.mm,fm=FMx().restore(mm.fm);
if(!fm)return null;
mm.fm=fm;
mm.agg=isObj(mm.agg)?mm.agg:{bat:{},bowl:{},defBat:0,defBowl:0};
mm.agg.bat=isObj(mm.agg.bat)?mm.agg.bat:{};mm.agg.bowl=isObj(mm.agg.bowl)?mm.agg.bowl:{};
mm.log=Array.isArray(mm.log)?mm.log:[];mm.usage=isObj(mm.usage)?mm.usage:{bat:{},bowl:{}};
mm.tac=mm.tac?fixTac(mm.tac):null;

if(mm.cf!==undefined){var cfx=fixCf(mm.cf);if(cfx)mm.cf=cfx;else delete mm.cf;}
if(mm.cf||fm.handField)syncHand(mm);
mm.human=null;
hooksOf(mm);
return mm;
}catch(e){return null;}
}
function clearLive(mgr){if(mgr)rawDel(keysFor(mgr.slot||slotNow).live);}






var LIVE_DONE={};
function liveDone(mgr,key){if(!mgr)return;var lk=keysFor(mgr.slot||slotNow).live;(LIVE_DONE[lk]||(LIVE_DONE[lk]=[])).push(key||null);}
function liveDrop(lk,keys){
var go=function(){var o=parse(rawGet(lk));if(!isObj(o)||keys.indexOf(o.key)>=0||keys.indexOf(null)>=0)rawDel(lk);};
var S=TC.Saves;
if(!S||typeof S.flush!=='function'||storage()!==S){go();return;}
try{S.flush().then(function(r){if(!r||r.ok!==false)go();},function(){});}catch(e){go();}
}




function isFreeRef(ref){return String(ref||'').indexOf('free:')===0;}
function market(mgr,o){
need(mgr);
o=o||{};
var p=o.ref?postFor(mgr,o.ref):post(mgr,'domestic')||post(mgr,'club');
if(!p||(p.kind!=='domestic'&&p.kind!=='club'))return[];
var w=W0(),mine=rosterOf(p.ref),out=[],left=seasonLeft(mgr,p);
var refs=p.kind==='club'?PD().CLUBS.map(function(c){return'club:'+c.id;}):domRefs(mgr.nation);
if(w.teams['free:'+mgr.nation])refs.push('free:'+mgr.nation);
refs.forEach(function(ref){
if(ref===p.ref)return;
rosterOf(ref).forEach(function(id){
if(mine.indexOf(id)>=0)return;
if(clubCall('onLoan',mgr,id))return;
var wl=mgr.derby&&mgr.derby.war?mgr.derby.war[id]:null;
if(wl&&wl.st==='lost'&&wl.s===mgr.season&&wl.by===ref)return;
var v=pview(id);
if(!v||(o.role&&v.role!==o.role)||(o.maxAge&&v.age>o.maxAge))return;
var fee=isFreeRef(ref)?0:Math.round(feeFor(v,p.kind)*(p.kind==='club'?0.25:1)/500)*500;
if(o.maxFee&&fee>o.maxFee)return;
var row=rowFor(mgr,id,null);
row.fee=fee;row.feeText=money(fee);row.wage=wageFor(v,p.kind);row.wageText=money(row.wage);row.from=ref;row.free=isFreeRef(ref);

row.owe=Math.round(row.wage*left/500)*500;row.cost=fee+row.owe;row.costText=money(row.cost);
row.fromName=isFreeRef(ref)?'Free agent':(teamInfo(ref)||{}).name||ref;
out.push(row);
});
});
out.sort(function(a,b){return b.ovr-a.ovr||a.fee-b.fee||(a.id<b.id? -1:1);});
return out.slice(0,num(o.n,40));
}
function sign(mgr,id,o){
need(mgr);
o=o||{};
var p=o.ref?postFor(mgr,o.ref):post(mgr,'domestic')||post(mgr,'club');
if(p&&p.kind==='franchise')return{error:'auction'};
if(!p||(p.kind!=='domestic'&&p.kind!=='club'))return{error:'post'};
var v=pview(id),r=recOf(id);
if(!v|| !r|| !activeId(id))return{error:'player'};
var mine=rosterOf(p.ref);
if(mine.indexOf(id)>=0)return{error:'already'};
if(mine.length+num(clubCall('away',mgr,p.ref),0)>=TUNE.squad.max)return{error:'full'};

if(clubCall('onLoan',mgr,id))return{error:'loan'};
var cover=clubCall('coverFor',mgr,p.ref);
if(p.budget.signings>=TUNE.squad.signings&& !cover)return{error:'window'};
var from=r.t,free=isFreeRef(from),fee=free?0:Math.round(feeFor(v,p.kind)*(p.kind==='club'?0.25:1)/500)*500,wage=wageFor(v,p.kind);

var terms=o.terms||clubCall('terms',mgr,id,p.ref);
if(terms){fee=free?0:Math.max(0,Math.round(num(terms.fee,fee)));wage=Math.max(0,Math.round(num(terms.wage,wage)));}
if(from&& !free&&rosterOf(from).length<=TUNE.squad.sellerMin)return{error:'seller'};



var wr=null,owe=Math.round(wage*seasonLeft(mgr,p)/500)*500;
if(fee+owe<=p.budget.fund&&wageBill(mgr,p)+wage<=p.budget.cap){try{wr=warCheck(mgr,p,id,v,fee,from,o);}catch(e){wr=null;}}
if(wr&&wr.done)return wr.done;
if(wr)fee=wr.fee;
if(fee+owe>p.budget.fund)return{error:'fund',fee:fee,wages:owe};
if(wageBill(mgr,p)+wage>p.budget.cap)return{error:'cap',wage:wage};
if(!moveTo(id,p.ref))return{error:'world'};
if(wr)warWon(mgr,p,id,wr.war);
p.budget.fund-=fee;p.budget.spent=(p.budget.spent||0)+fee;
finOut(mgr,p,'fees',fee,true);finOut(mgr,p,'wages',owe);
if(cover)clubCall('coverUsed',mgr,p.ref,cover,id,'sign');else p.budget.signings++;
var len=terms?clamp(Math.floor(num(terms.len,3)),1,3):3;
mgr.contracts[id]={until:mgr.season+len-1,wage:wage,since:mgr.season};
clubCall('signed',mgr,id,p.ref);
charterCall('signed',mgr,id,p.ref);
morOf(mgr).p[id]={m:TUNE.mor.signed,out:0,xi:{}};
var fi=teamInfo(from)||{},ti=teamInfo(p.ref)||{};
news(mgr,'signing',line(MD().NEWS.signing,{team:ti.name,player:v.name,from:free?'the free agents':fi.name||'nowhere in particular',fee:money(fee)},mgr.id+':sign:'+id));
feedPost(mgr,'signing',{team:ti.name,player:v.short,pron:v,fee:money(fee)});
try{if(TC.Events&&typeof TC.Events.emit==='function')TC.Events.emit('mgr:sign',mgr,id);}catch(eA){}
return{ok:true,fee:fee,wage:wage,owe:owe,from:from};
}
function leastOther(mgr,ref){
var info=teamInfo(ref),refs=info&&info.kind==='dom'?domRefs(info.nation).filter(function(r){return rosterOf(r).length;}):PD().FRANCHISES.map(function(f){return'tpl:'+f.id;});
var best=null,bn=Infinity;
refs.forEach(function(r){if(r===ref||postFor(mgr,r))return;var k=rosterOf(r).length;if(k<bn){bn=k;best=r;}});
return best;
}
function release(mgr,id,o){
need(mgr);
o=o||{};
var p=o.ref?postFor(mgr,o.ref):post(mgr,'domestic');
if(p&&p.kind==='franchise')return{error:'auction'};
if(!p||p.kind!=='domestic')return{error:'post'};
var mine=rosterOf(p.ref);
if(mine.indexOf(id)<0)return{error:'player'};
if(clubCall('onLoan',mgr,id))return{error:'loan'};
if(mine.length<=TUNE.squad.min)return{error:'min'};

var v=pview(id),so=v&& !o.walk?saleOf(mgr,p.ref,v):{to:leastOther(mgr,p.ref),fee:0},to=so.to;
if(!to|| !moveTo(id,to))return{error:'world'};
delete mgr.contracts[id];
var t=mgr.tactics[p.ref];
if(t)for(var fk in t.xi)if(has(t.xi,fk))t.xi[fk]=t.xi[fk].filter(function(x){return x!==id;});
var ti=teamInfo(p.ref)||{};
if(so.fee)finIn(mgr,p,'sales',so.fee);
news(mgr,'release',so.fee?line((MD().AI||{}).sale,{team:ti.name,player:v?v.name:id,to:(teamInfo(to)||{}).name||'',fee:money(so.fee)},mgr.id+':sale:'+id)||ti.name+' sell '+(v?v.name:id)+'.'
:line(MD().NEWS.release,{team:ti.name,player:v?v.name:id},mgr.id+':rel:'+id));
feedPost(mgr,'release',{player:v?v.short:id,pron:v});
if(!o.walk)charterCall('released',mgr,id,p.ref);
return{ok:true,to:to,fee:so.fee};
}
function setContract(mgr,id,what){
var c=mgr.contracts[id];
if(!c)return{error:'player'};
if(what==='release')c.release=true;else if(what==='renew')delete c.release;else return{error:'what'};
return{ok:true};
}

function youthIntake(mgr){
var p=post(mgr,'domestic');
mgr.youth={season:mgr.season,intake:[]};
if(!p)return mgr.youth;
var w=W0(),mine=rosterOf(p.ref),Y=TUNE.youth,c=[];
for(var id in w.P){
var r=w.P[id];
if(r.x||r.pro|| !r.q||r.c!==mgr.nation||r.a>Y.maxAge||mine.indexOf(id)>=0||num(r.p,0)<Y.minPot)continue;
if(r.t&&r.t.indexOf('nat')===0)continue;
c.push(id);
}
var key=function(id){var r=w.P[id];return num(r.p,0)+(hash(mgr.id+':yi:'+mgr.season+':'+id)%7)-3;};
c.sort(function(a,b){return key(b)-key(a)||(a<b? -1:1);});
c.slice(0,Y.n).forEach(function(id){
var v=pview(id),st=stars(v.potential);
mgr.youth.intake.push({id:id,stars:st,line:line(MD().SCOUT,U.shallowMerge(scoutVars(st,v.role),{pron:v}),mgr.id+':scout:'+id)||'',signed:false});
});
return mgr.youth;
}
function roleWord(r){return{batter:'batter',pace:'quick',spin:'spinner',allrounder_pace:'all-rounder',allrounder_spin:'all-rounder'}[r]||'cricketer';}

function aWord(w,cap){var a= /^[aeiou]/i.test(String(w||''))?'an ':'a ';return(cap?a.charAt(0).toUpperCase()+a.slice(1):a)+w;}

function scoutVars(st,role){var w=roleWord(role);return{stars:st,starsText:st+(st===1?' star':' stars'),role:w,aRole:aWord(w),ARole:aWord(w,true)};}



function squadShape(mgr,ref){
var c={bat:0,keep:0,ar:0,bowl:0};
rosterOf(ref).forEach(function(id){
var v=pview(id);
if(!v|| !activeId(id))return;
if(v.keeper)c.keep++;
else if(v.role==='batter')c.bat++;
else if(v.role==='allrounder_pace'||v.role==='allrounder_spin')c.ar++;
else if(v.role==='pace'||v.role==='spin')c.bowl++;
});
var short=[];
if(c.keep<1)short.push('a wicketkeeper');
if(c.bat+Math.max(0,c.keep-1)<3)short.push('batters');
if(c.bowl+c.ar<5)short.push('bowlers');
if(!short.length)return null;
c.short=short;
return c;
}

function youth(mgr){
need(mgr);
var p=mgr.posts.filter(hasDyn)[0],I=p?intakeView(mgr,p.ref):null;
return{season:I?I.season:mgr.season,places:I?I.places:0,used:I?I.used:0,
intake:I?I.prospects.map(function(rep){var row=rowFor(mgr,rep.id,null);if(row){row.stars=rep.star;row.line=rep.line;row.signed=rep.signed;row.scout=rep;}return row;}).filter(Boolean):[]};
}

function signYouth(mgr,id){
need(mgr);
var p=mgr.posts.filter(hasDyn)[0];
return p?recruit(mgr,p.ref,id):{error:'post'};
}








var FOCUS={technique:['timing','placement'],power:['power'],pace:['vsPace'],spin:['vsSpin'],temperament:['temperament'],
accuracy:['accuracy'],fitness:['pace','stamina'],movement:['movement'],variations:['variation'],fielding:['catching']};
var FOCUS_IDS=['technique','power','pace','spin','temperament','accuracy','fitness','movement','variations','fielding'];
var INTENSITIES=['light','normal','hard'];
var FAC_IDS=['academy','training','scouting'];
var STAFF_ROLES=['coach','scout','analyst'];
function DY(){return TUNE.dyn;}
function DW(){return MD().DYN||{};}
function rkeys(){return PD().RATING_KEYS;}
function qIdx(k){return rkeys().indexOf(k);}
function qObj(r){var o={},K=rkeys();for(var i=0;i<K.length;i++)o[K[i]]=r.q[i];return o;}
function recWorth(r){var R=qObj(r);return r.r==='batter'?batOvr(R)+(r.k?1:0):r.r==='pace'||r.r==='spin'?bowlOvr(R,r.y):(batOvr(R)+bowlOvr(R,r.y))/2+3;}
function hasDyn(p){return!!p&&(p.kind==='domestic'||p.kind==='club');}
function acadRef(ref){return'acad:'+ref;}



function newDyn(){return{v:1,posts:{},plans:{},products:{},seen:{},report:null,seq:0,tp:{},tm:{},tn:{},tg:{},sw:null};}
function dynOf(mgr){
if(!isObj(mgr.dyn))mgr.dyn=newDyn();
var d=mgr.dyn;
['tp','tm','tn','tg'].forEach(function(k){if(!isObj(d[k]))d[k]={};});
return d;
}


function dynPost(mgr,ref){
var p=postFor(mgr,ref);
if(!hasDyn(p))return null;
var d=dynOf(mgr),dp=d.posts[ref];
if(!dp){
dp=d.posts[ref]={acad:[],fac:{academy:1,training:1,scouting:1},build:[],staff:{},market:null,intake:null,second:null};
var tk0={};
STAFF_ROLES.forEach(function(role){dp.staff[role]=makeStaff(mgr,p,role,p.kind==='club'||role==='analyst'?1:2,0,tk0);tk0[dp.staff[role].name]=1;});
}
return dp;
}
function fixDyn(d,m){
if(!isObj(d))return newDyn();
var n=newDyn();
n.seq=Math.max(0,Math.floor(num(d.seq,0)));
['plans','products','seen','tp','tm','tn','tg'].forEach(function(k){if(isObj(d[k]))n[k]=d[k];});
n.report=isObj(d.report)?d.report:null;
n.sw=isObj(d.sw)&&isObj(d.sw.w)?d.sw:null;
if(isObj(d.posts))for(var ref in d.posts){
if(!has(d.posts,ref)|| !isObj(d.posts[ref]))continue;
var x=d.posts[ref];
n.posts[ref]={acad:Array.isArray(x.acad)?x.acad.filter(function(id){return typeof id==='string';}):[],
fac:isObj(x.fac)?x.fac:{academy:1,training:1,scouting:1},build:Array.isArray(x.build)?x.build.filter(isObj):[],
staff:isObj(x.staff)?x.staff:{},market:isObj(x.market)?x.market:null,intake:isObj(x.intake)?x.intake:null,
second:isObj(x.second)?x.second:null};
FAC_IDS.forEach(function(f){n.posts[ref].fac[f]=clamp(Math.floor(num(n.posts[ref].fac[f],1)),1,5);});
}
return n;
}
function facLevel(dp,f){return dp?clamp(Math.floor(num(dp.fac[f],1)),1,5):1;}
function staffStars(dp,role){var s=dp&&dp.staff?dp.staff[role]:null;return s?clamp(Math.floor(num(s.stars,1)),1,5):1;}

function acadIds(mgr,ref){
var dp=dynPost(mgr,ref),A=acadRef(ref);
if(!dp)return[];
dp.acad=dp.acad.filter(function(id){var r=recOf(id);return!!r&&activeId(id)&&r.t===A;});
return dp.acad.slice();
}
function acadCap(p,dp){var C=DY().places[p.kind==='club'?'club':'domestic'];return C[facLevel(dp,'academy')-1];}

function acadJoin(id,ref){
var W=Wd(),w=W0(),r=recOf(id),A=acadRef(ref);
if(!w|| !r)return false;
if(W&&typeof W.academy==='function'){try{var t=W.academy(id,A);if(t===true||(t&&t.ok))return true;}catch(e){}}
if(r.t&&w.teams[r.t])w.teams[r.t]=w.teams[r.t].filter(function(x){return x!==id;});
if(r.fr&&w.teams[r.fr]){w.teams[r.fr]=w.teams[r.fr].filter(function(x){return x!==id;});delete r.fr;}
r.t=A;
w.dirty=true;
return true;
}

function acadLeave(mgr,id,ref){
var W=Wd(),r=recOf(id);
if(!r)return false;
if(W&&typeof W.academy==='function'){try{var t=W.academy(id,null);if(t===true||(t&&t.ok))return true;}catch(e){}}
var n=PD().nation(r.c||mgr.nation),provs=n?n.provinces.map(function(pv){return'dom:'+pv.id;}).filter(function(x){return x!==ref;}):[];
var best=null,bn=Infinity;
provs.forEach(function(x){var k=rosterOf(x).length;if(k<bn){bn=k;best=x;}});
return best?moveTo(id,best):false;
}


function staffWage(p,stars){return Math.round(DY().staffWage[p.kind==='club'?'club':'domestic']*stars/500)*500;}




function makeStaff(mgr,p,role,stars,k,taken){
var d=dynOf(mgr),w=W0(),rng=rngFor(mgr.id+':staff:'+p.ref+':'+role+':'+mgr.season+':'+k),W=DW();
d.seq=(d.seq|0)+1;
var pick=null,cands=[];
taken=taken||{};
if(w&&w.P)for(var id in w.P){var r=w.P[id];if(r.x&&r.c===mgr.nation&&r.n&&num(r.xs,0)>=mgr.season-8&&r.a<=58)cands.push(id);}
cands.sort();
if(cands.length&&rng()<0.6){
pick=cands[Math.floor(rng()*cands.length)];
for(var t=0;pick&&t<cands.length&&has(taken,(pview(pick)||{}).name||'');t++)pick=cands[(cands.indexOf(pick)+1)%cands.length];
if(pick&&has(taken,(pview(pick)||{}).name||''))pick=null;
}
var name,bio,B=W.staffBio||{};
if(pick){
var v=pview(pick),team=v&&v.teamName?v.teamName:(teamInfo(recOf(pick).t)||{}).name||PD().nation(mgr.nation).name;
name=v?v.name:'A. Former';
bio=fill(rng.pick(B.former||['A former {team} player.']),{team:team})||'A former player.';
}else{
var used=usedNames(mgr);
for(var tn in taken)if(has(taken,tn))used[tn]=1;
name=inventName(rng,used)||'D. Fennimore';
bio=rng.pick(B[role]||[W.staffFresh||'Keen.']);
}
return{id:'st'+d.seq,role:role,name:name,stars:clamp(Math.round(stars),1,5),wage:staffWage(p,stars),since:mgr.season,bio:bio,from:pick||null};
}

function staffMarketMake(mgr,p,dp){
var out={season:mgr.season,roles:{}},club=p.kind==='club',taken={};
STAFF_ROLES.forEach(function(role){var s0=dp.staff&&dp.staff[role];if(s0&&s0.name)taken[s0.name]=1;});
STAFF_ROLES.forEach(function(role){
var rng=rngFor(mgr.id+':smkt:'+p.ref+':'+role+':'+mgr.season);
out.roles[role]=[0,1,2].map(function(k){
var st=clamp(Math.round(1+mgr.rep/28+rng.range(-0.8,1.3)-(club?0.9:0)),1,5);
var c=makeStaff(mgr,p,role,st,10+k,taken);
taken[c.name]=1;
return c;
});
});
dp.market=out;
return out;
}
function staffView(dp,p){
var W=DW(),out={};
STAFF_ROLES.forEach(function(role){var s=dp.staff[role];out[role]=s?{id:s.id,role:role,title:(W.role||{})[role]||role,name:s.name,stars:s.stars,wage:s.wage,wageText:money(s.wage),since:s.since,bio:s.bio}:null;});
return out;
}
function staffBill(dp){var s=0;STAFF_ROLES.forEach(function(role){if(dp.staff[role])s+=num(dp.staff[role].wage,0);});return s;}
function facCost(p,f,to){var C=DY().cost;return Math.round(C.lv[to-1]*(p.kind==='club'?C.club:1)/1000)*1000;}




function knowOf(mgr,id,dp){
var S=DY().scout,d=dynOf(mgr),seen=d.seen[id]||null,v=pview(id),caps=0;
if(v&&v.caps)for(var f in v.caps)if(has(v.caps,f))caps+=num(v.caps[f],0);
var k=S.base+S.scout*staffStars(dp,'scout')+S.net*facLevel(dp,'scouting');
if(caps)k+=S.capped*Math.min(1,caps/20);
if(seen)k+=S.season*Math.min(3,num(seen.s,0))+S.games*Math.min(1,num(seen.g,0)/16);
return clamp(k,0,0.95);
}
function wordFor(list,v){var out='';(list||[]).forEach(function(x){if(v>=x[0])out=x[1];});return out;}
function confWord(k){return k>=0.85?'KNOWN':k>=0.6?'HIGH':k>=0.35?'FAIR':'GUESSWORK';}


function scoutReport(mgr,id,ref){
need(mgr);
var r=recOf(id),v=pview(id);
if(!r|| !v)return null;
var p=ref?postFor(mgr,ref):null;
if(!hasDyn(p))p=mgr.posts.filter(hasDyn)[0]||null;
var dp=p?dynPost(mgr,p.ref):null,k=knowOf(mgr,id,dp),S=DY().scout,W=DW();
var P=num(r.p,recWorth(r)),now=recWorth(r),bias=rngFor(mgr.id+':sb:'+id).normal(0,S.bias);
var est=P+bias*(1-k),hw=S.width[0]+S.width[1]*(1-k),lo=clamp(est-hw,20,99),hi=clamp(est+hw,20,99);
lo=Math.max(lo,Math.min(hi,now-1));
var nb=(rngFor(mgr.id+':nb:'+id).normal(0,4))*(1-k),nowW=wordFor(W.scoutNow,now+nb),conf=confWord(k);
var wide=k<0.5&&wordFor(W.scoutNow,now+nb+6)!==nowW?', maybe more':'';
var ethic=ethicOf(mgr,id),ew=k>=0.45?wordFor(W.ethic,ethic):null;
return{id:id,name:v.name,short:v.short,age:v.age,role:v.role,stars:[stars(lo),stars(hi)],star:stars((lo+hi)/2),
potential:pron(wordFor(W.scoutPot,(lo+hi)/2),{pron:v}),now:nowW+wide,confidence:conf,know:r2(k),
line:line((W.scoutLine||{})[conf],{pron:v},mgr.id+':sl:'+id+':'+conf)||'',ethic:ew};
}
function r2(v){return Math.round(v*100)/100;}

function ethicOf(mgr,id){return(hash('ethic:'+id)%1001)/1000;}





function dynIntake(mgr,ref){
var p=postFor(mgr,ref),dp=dynPost(mgr,ref),Wo=Wd(),w=W0(),T=DY();
if(!dp|| !w)return null;
var lvl=facLevel(dp,'scouting'),n=T.finds[lvl-1],seed=mgr.id+':intake:'+ref+':'+mgr.season,ids=[];
if(Wo&&typeof Wo.youth==='function'){


var S2=T.trial,q=clamp(S2.q[0]+S2.q[1][lvl-1]+S2.q[2]*(staffStars(dp,'scout')-1)+S2.q[4]*(facLevel(dp,'academy')-1)+mgr.rep/S2.q[3],0,num(S2.max,1));

for(var gi=0,want=Math.round(n*(S2.mult[0]+S2.mult[1]*(lvl-1)));ids.length<want&&gi<4;gi++){
try{ids=ids.concat(Wo.youth({nation:mgr.nation,n:Math.min(7,want-ids.length),ageMin:15,ageMax:17,quality:q,seed:hash(seed+(gi?':'+gi:'')),ref:acadRef(ref)+':trial'})||[]);}
catch(e){break;}
}
if(ids.length>n){
var accY=clamp(0.25+0.1*lvl+0.06*staffStars(dp,'scout'),0,0.95),rngY=rngFor(seed+':pick');
var rated=ids.map(function(id){var r=recOf(id);return[id,(r?num(r.p,0):0)+rngY.normal(0,12*(1-accY))];});
rated.sort(function(a,b){return b[1]-a[1]||(a[0]<b[0]? -1:1);});
rated.slice(n).forEach(function(x){if(typeof Wo.drop==='function'){try{Wo.drop(x[0]);}catch(e){}}});
ids=rated.slice(0,n).map(function(x){return x[0];});
}
}
if(!ids.length){


var mine={},cand=[],acc=clamp(0.25+0.1*lvl+0.06*staffStars(dp,'scout'),0,0.95),rng=rngFor(seed);
mgr.posts.forEach(function(q){rosterOf(q.ref).forEach(function(id){mine[id]=1;});});
for(var age=T.intakeAge;age<=T.intakeAge+3&&cand.length<n;age++){
cand=[];
for(var id in w.P){
var r=w.P[id];
if(r.x||r.pro|| !r.q||r.c!==mgr.nation||r.a>age||mine[id]||r.fr||r.rl)continue;
if(r.t&&(String(r.t).indexOf('acad:')===0||String(r.t).indexOf('nat')===0||String(r.t).indexOf('tpl:')===0))continue;
var N=w.nat&&w.nat[r.c];
if(N&&N.pool.indexOf(id)>=0)continue;
cand.push([id,num(r.p,0)-1.5*(r.a-16)+rng.normal(0,12*(1-acc))]);
}
}
cand.sort(function(a,b){return b[1]-a[1]||(a[0]<b[0]? -1:1);});
ids=cand.slice(0,n).map(function(c){return c[0];});
}
dp.intake={season:mgr.season,ids:ids,signed:[]};
return dp.intake;
}




function secondSide(mgr,ref){
var acad=acadIds(mgr,ref),t=mgr.tactics[ref],xi=t&&t.xi?(t.xi.T20||[]):[],spare=rosterOf(ref).filter(function(id){return xi.indexOf(id)<0;});
var w=W0(),score=function(id){return recWorth(w.P[id]);};
spare.sort(function(a,b){return score(b)-score(a)||(a<b? -1:1);});
var side=acad.slice(0,11),bowl=function(id){return bowlsRole(w.P[id].r);};
while(side.length<11&&spare.length){
var needB=side.filter(bowl).length<5&&side.length>=6,i=0;
if(needB)for(i=0;i<spare.length&& !bowl(spare[i]);i++);
if(i>=spare.length)i=0;
side.push(spare.splice(i,1)[0]);
}
var order={batter:0,allrounder_pace:1,allrounder_spin:1,pace:2,spin:2};
side.sort(function(a,b){var ra=w.P[a],rb=w.P[b];return(order[ra.r]-order[rb.r])||(batOvr(qObj(rb))-batOvr(qObj(ra)))||(a<b? -1:1);});
return side;
}

function secondInnings(bat,bowl,two,rng,target){
var T=DY().second,par=two?T.par[1]:T.par[0];
var B=0,n=0,Bo=0,m=0;
bat.slice(0,7).forEach(function(x){B+=x.bat;n++;});B/=Math.max(1,n);
var bw=bowl.slice().sort(function(a,b){return b.bowl-a.bowl;}).slice(0,5);
bw.forEach(function(x){Bo+=x.bowl;m++;});Bo/=Math.max(1,m);
var total=Math.round(par*Math.exp((B-Bo)/T.k)*Math.exp(rng.normal(0,T.sd)));
var wk=clamp(Math.round((two?T.wk[1]:T.wk[0])*Math.exp((Bo-B)/45)+rng.normal(0,1.5)),1,10);
var maxB=two?T.balls[1]:T.balls[0],balls=wk>=10?Math.round(maxB*rng.range(0.55,0.95)):maxB;
if(target&&total>=target){total=target+(rng()<0.4?rng.int(1,5):0);balls=Math.round(balls*rng.range(0.7,1));wk=Math.min(wk,9);}
var extras=Math.round(total*0.05),pw=T.pos,wsum=0,out={runs:total,wk:wk,balls:balls,bat:[],bowl:[]};
var batting=bat.slice(0,Math.min(11,wk+2));
var wts=batting.map(function(x,i){var v=Math.exp((x.bat-50)/12)*(pw[i]||0.1)*Math.exp(rng.normal(0,0.55));wsum+=v;return v;});
var left=total-extras;
batting.forEach(function(x,i){
var r=Math.max(0,Math.round(left*wts[i]/wsum)),sr=two?52+0.6*(x.bat-50):118+1.1*(x.bat-50);
out.bat.push([x.id||null,r,Math.max(1,Math.round(r*100/clamp(sr,30,190))),i<wk?1:0]);
});

var ov=Math.max(1,Math.round(balls/6)),q=bw.map(function(x){return Math.exp((x.bowl-50)/14);}),qs=0,ws=0,es=0;
q.forEach(function(v){qs+=v;});
var oversOf=bw.map(function(x,i){return two?Math.max(1,Math.round(ov*q[i]/qs)):Math.min(4,Math.max(1,Math.round(ov/bw.length)));});
var wv=bw.map(function(x,i){var v=q[i]*oversOf[i]*Math.exp(rng.normal(0,0.5));ws+=v;return v;});
var ev=bw.map(function(x,i){var v=oversOf[i]*Math.exp(-(x.bowl-50)/40)*Math.exp(rng.normal(0,0.25));es+=v;return v;});
var wleft=wk,rleft=total-extras;
bw.forEach(function(x,i){
var wi=i===bw.length-1?wleft:Math.min(wleft,Math.round(wk*wv[i]/ws)),ri=i===bw.length-1?rleft:Math.round((total-extras)*ev[i]/es);
wleft-=wi;rleft-=ri;
out.bowl.push([x.id||null,oversOf[i]*6,Math.max(0,ri),Math.max(0,wi)]);
});
return out;
}
function bookLine(book,id){return book[id]||(book[id]=[0,0,0,0,0,0,0,0,0,0,0,0]);}


function secondGame(mgr,ref,g){
var p=postFor(mgr,ref),dp=dynPost(mgr,ref),S=dp.second,T=DY().second,w=W0();
var opp=S.opps[g%S.opps.length],two=g>=T.games-T.two,rng=rngFor(mgr.id+':2nd:'+ref+':'+mgr.season+':'+g);
var side=secondSide(mgr,ref),oi=teamInfo(opp)||{},om=(p.kind==='club'?PD().LEVELS.club.mean+PD().LEVELS.club.spread*num(oi.strength,0.5):PD().LEVELS.domestic.mean+PD().LEVELS.domestic.spread*num(oi.strength,0.5))-T.below;
var ours=side.map(function(id){var R=qObj(w.P[id]);return{id:id,bat:batOvr(R),bowl:bowlsRole(w.P[id].r)?bowlOvr(R,w.P[id].y):20};});

while(ours.length<11)ours.push({id:null,bat:om-6,bowl:20});
var nb=ours.filter(function(x){return x.bowl>20;}).length;
for(var j=ours.length-1;j>=0&&nb<5;j--)if(ours[j].bowl<=20){ours[j]={id:null,bat:om-16,bowl:om+1+rng.normal(0,2)};nb++;}

var them=[];for(var i=0;i<11;i++)them.push({bat:om+(i<5?4:i<7? -3: -18)+rng.normal(0,3),bowl:om+(i<5? -15:i<7? -1:3)+rng.normal(0,3)});
var weBat=rng()<0.5,first=weBat?secondInnings(ours,them,two,rng):secondInnings(them,ours,two,rng);
var second=weBat?secondInnings(them,ours,two,rng,first.runs+1):secondInnings(ours,them,two,rng,first.runs+1);

var us=weBat?first:second,th=weBat?second:first,res;
if(us.runs>th.runs)res=two&&weBat&&th.wk<10?'D':'W';
else if(us.runs<th.runs)res=two&& !weBat&&us.wk<10?'D':'L';
else res='T';

var book=S.book,played={};
us.bat.forEach(function(x){if(!x[0])return;var L=bookLine(book,x[0]);played[x[0]]=1;L[1]++;L[3]+=x[1];L[4]+=x[2];if(!x[3])L[2]++;if(x[1]>L[5]||(x[1]===L[5]&& !x[3])){L[5]=x[1];L[6]=x[3]?0:1;}});
th.bowl.forEach(function(x){if(!x[0])return;var L=bookLine(book,x[0]);played[x[0]]=1;L[7]+=x[3];L[8]+=x[1];L[9]+=x[2];if(x[3]>L[10]||(x[3]===L[10]&&x[2]<L[11])){L[10]=x[3];L[11]=x[2];}});
side.forEach(function(id){bookLine(book,id)[0]++;var sn=dynOf(mgr).seen[id]||(dynOf(mgr).seen[id]={s:0,g:0});sn.g++;});
S.games.push({g:g,w:S.weeks[g],opp:opp,oppName:oi.name?oi.name+' 2nd XI':'2nd XI',two:two,res:res,us:[us.runs,us.wk],them:[th.runs,th.wk]});

var W=DW(),acad=acadIds(mgr,ref),best=null;
us.bat.forEach(function(x){if(x[0]&&acad.indexOf(x[0])>=0&&x[1]>=T.newsRuns&&(!best||x[1]>best.v))best={id:x[0],v:x[1],kind:'bat',b:x[2],no: !x[3]};});
th.bowl.forEach(function(x){if(x[0]&&acad.indexOf(x[0])>=0&&x[3]>=T.newsWkts&&(!best||x[3]*20>best.v))best={id:x[0],v:x[3]*20,w:x[3],kind:'bowl'};});
if(best){
var v=pview(best.id),vars={player:v?v.short:best.id,pron:v,age:v?v.age:'',opp:oi.name?TC.poss(oi.name)+' second XI':'a second XI',runs:best.kind==='bat'?best.v+(best.no?' not out':''):null,balls:best.b||null,wkts:best.w?best.w+' wickets':null};
news(mgr,'second',line(best.kind==='bat'?W.second.bat:W.second.bowl,vars,mgr.id+':2n:'+ref+mgr.season+':'+g));
}
return S.games[S.games.length-1];
}

function secondPlan(mgr,ref){
var p=postFor(mgr,ref),dp=dynPost(mgr,ref),T=DY().second;
var others=p.kind==='club'?PD().CLUBS.map(function(c){return'club:'+c.id;}):PD().nation(mgr.nation).provinces.map(function(pv){return'dom:'+pv.id;});
others=shuffled(others.filter(function(x){return x!==ref;}),rngFor(mgr.id+':2o:'+ref+':'+mgr.season));
dp.second={season:mgr.season,weeks:T.weeks.slice(0,T.games),opps:others,games:[],book:{}};
return dp.second;
}

function secondUpTo(mgr,week){
mgr.posts.forEach(function(p){
if(!hasDyn(p)||p.since>mgr.season)return;
var dp=dynPost(mgr,p.ref);
if(!dp.second||dp.second.season!==mgr.season)secondPlan(mgr,p.ref);
var S=dp.second;
while(S.games.length<S.weeks.length&&S.weeks[S.games.length]<=week)secondGame(mgr,p.ref,S.games.length);
});
}
function secondView(mgr,ref){
var dp=dynPost(mgr,ref);
if(!dp)return null;
var S=dp.second||{games:[],weeks:[],book:{},opps:[]},rows=[];
for(var id in S.book){
if(!has(S.book,id))continue;
var L=S.book[id],v=pview(id),outs=L[1]-L[2];
rows.push({id:id,name:v?v.name:id,short:v?v.short:id,academy:(dp.acad||[]).indexOf(id)>=0,m:L[0],inns:L[1],no:L[2],runs:L[3],balls:L[4],
hs:L[5]+(L[6]?'*':''),avg:outs>0?round1(L[3]/outs):null,sr:L[4]?round1(L[3]*100/L[4]):null,
wkts:L[7],overs:Math.floor(L[8]/6)+'.'+(L[8]%6),econ:L[8]?round2(L[9]*6/L[8]):null,bowlAvg:L[7]?round1(L[9]/L[7]):null,best:L[10]+'/'+L[11]});
}
rows.sort(function(a,b){return(b.runs+b.wkts*20)-(a.runs+a.wkts*20)||(a.id<b.id? -1:1);});
var wl={W:0,L:0,D:0,T:0};
S.games.forEach(function(gm){wl[gm.res]++;});
return{season:S.season||mgr.season,games:S.games.map(clone),fixtures:S.weeks.map(function(wk,i){var o=S.opps[i%Math.max(1,S.opps.length)];return{g:i,week:wk,opp:o,oppName:((teamInfo(o)||{}).name||'')+' 2nd XI',two:i>=DY().second.games-DY().second.two,played:i<S.games.length};}),
record:wl,book:rows};
}






var TRACKS=['bat','bowl','field','fit'];
var TRACK_FOCUS={bat:['technique','power','pace','spin','temperament'],bowl:['accuracy','movement','variations'],field:['fielding'],fit:['fitness']};
var FOCUS_TRACK={technique:'bat',power:'bat',pace:'bat',spin:'bat',temperament:'bat',accuracy:'bowl',movement:'bowl',variations:'bowl',fielding:'field',fitness:'fit'};
function weakestFocus(r,list){
var best=list[0],bv=Infinity;
list.forEach(function(f){var s=0;FOCUS[f].forEach(function(k){s+=num(r.q[qIdx(k)],50);});s/=FOCUS[f].length;if(s<bv){bv=s;best=f;}});
return best;
}

function autoFocus(r){
var cands=r.r==='batter'?['technique','power','pace','spin','temperament']:r.r==='pace'?['accuracy','fitness','movement','variations']:r.r==='spin'?['accuracy','movement','variations']
:r.r==='allrounder_spin'?['technique','spin','accuracy','variations']:['technique','pace','accuracy','movement'];
return weakestFocus(r,cands);
}

function planOf(mgr,id){
var d=dynOf(mgr),pl=d.plans[id],r=recOf(id);
if(isObj(pl)&&TRACKS.indexOf(pl.track)<0){

var tr0=FOCUS[pl.focus]?FOCUS_TRACK[pl.focus]:null;
if(!tr0||(r&&r.q&&pl.focus===autoFocus(r))){delete d.plans[id];pl=null;}else{pl=d.plans[id]={track:tr0};}
}
var tr=isObj(pl)?pl.track:null;
if(!r|| !r.q)return{track:tr,focus:tr?TRACK_FOCUS[tr][0]:'technique',intensity:'normal',set: !!tr};
return{track:tr,focus:tr?weakestFocus(r,TRACK_FOCUS[tr]):autoFocus(r),intensity:'normal',set: !!tr};
}


function setPlanDyn(mgr,id,o){
need(mgr);
o=isObj(o)?o:{};
if(o.clear||o.track===null){delete dynOf(mgr).plans[id];return{ok:true,plan:planOf(mgr,id)};}
var mine=ourIds(mgr);
if(!mine[id])return{error:'player'};
var tr=TRACKS.indexOf(o.track)>=0?o.track:o.track===undefined&&FOCUS[o.focus]?FOCUS_TRACK[o.focus]:null;
if(!tr)return{error:o.track!==undefined?'track':'focus'};
dynOf(mgr).plans[id]={track:tr};
return{ok:true,plan:planOf(mgr,id)};
}


function seasonGrowth(mgr,id,r,dp,pl,expF){
var T=DY(),keys=FOCUS[pl.focus],coach=staffStars(dp,'coach'),lv=facLevel(dp,'training');
var cap=num(r.p,recWorth(r))+(coach>=4?1:0)+(lv>=4?1:0),roomF=clamp((cap-recWorth(r))/T.roomScale,0,1.2);
return T.grow*(keys.length===1?T.single:1)*ageF(r.a)*(T.coach[0]+T.coach[1]*coach)*(T.train[0]+T.train[1]*(lv-1))*
(T.ethic[0]+T.ethic[1]*ethicOf(mgr,id))*expF*roomF;
}

function trainN(mgr,ref){
var d=dynOf(mgr),t=d.tn[ref];
if(t&&t.s===mgr.season)return t.n;
var n=0;
(mgr.cur?mgr.cur.fx:[]).forEach(function(f){if(f.a===ref||f.b===ref)n++;});
d.tn[ref]={s:mgr.season,n:Math.max(6,n)};
return d.tn[ref].n;
}

function trainStart(mgr,force){
var d=dynOf(mgr),w=W0();
if(!w||(!force&&d.sw&&d.sw.s===mgr.season))return;
var mine=ourIds(mgr),sw={s:mgr.season,w:{}};
for(var id in mine)if(has(mine,id)&&w.P[id]&&w.P[id].q)sw.w[id]=round1(recWorth(w.P[id]));
d.sw=sw;d.tm={};d.tg={};
}
var PARTS={van:1,von:1,de:1,du:1,da:1,der:1,den:1,le:1,la:1,ter:1,ten:1,al:1,el:1};

function lastName(v){
var w=String(v&&v.name||'').trim().split(/\s+/),i=w.length-1;
while(i>0&&PARTS[w[i-1].toLowerCase()])i--;
return w.slice(i).join(' ')||(v&&v.short)||'';
}


function trainMatch(mgr,ref,fm,side){
var p=postFor(mgr,ref),w=W0();
if(!hasDyn(p)|| !w)return[];
trainStart(mgr);
var d=dynOf(mgr),dp=dynPost(mgr,ref),T=DY(),out=[],n=trainN(mgr,ref);
var xi=(fm&&fm.teams&&fm.teams[side]?fm.teams[side].players:[]).map(function(pl){return String(pl.id);});
rosterOf(ref).slice().sort().forEach(function(id){
var r=w.P[id];
if(!r||r.x|| !r.q)return;
var pl=planOf(mgr,id),keys=FOCUS[pl.focus],played=xi.indexOf(id)>=0;
var g=seasonGrowth(mgr,id,r,dp,pl,played?T.exp[0]+T.exp[1]:T.exp[0]+T.exp[1]*T.trainOut)*T.trainSquad/n;
var tp=d.tp[id]||(d.tp[id]={});
d.tm[id]=(d.tm[id]|0)+1;
keys.forEach(function(k){
tp[k]=num(tp[k],0)+g;
var i=qIdx(k);
while(tp[k]>=1){
tp[k]-=1;
if(r.q[i]>=99){tp[k]=0;break;}
r.q[i]+=1;
d.tg[id]=(d.tg[id]|0)+1;
out.push({id:id,key:k});
}
tp[k]=round2(tp[k]);
});
r.pk=Math.round(Math.max(num(r.pk,0),recWorth(r)));
});
if(out.length){
w.dirty=true;

var KW=(DW().train||{}).keys||{},by=[],at={};
out.forEach(function(x){if(!at[x.id]){at[x.id]=[];by.push(x.id);}at[x.id].push('+1 '+(KW[x.key]||upperKey(x.key)));});
var bits=by.slice(0,3).map(function(id){return at[id].join(', ')+' for '+lastName(pview(id));});
news(mgr,'training',fill((DW().train||{}).news||'TRAINING: {list}.',{list:bits.join('; ')+(by.length>3?'; and '+(by.length-3)+' more':'')}));
}
return out;
}
function upperKey(k){return String(k).replace(/([A-Z])/g,' $1').toUpperCase();}

function ourIds(mgr){
var out={};
mgr.posts.forEach(function(p){if(!hasDyn(p))return;rosterOf(p.ref).forEach(function(id){out[id]=p.ref;});acadIds(mgr,p.ref).forEach(function(id){out[id]=p.ref;});});
return out;
}


function dynBefore(mgr){
secondUpTo(mgr,99);
var w=W0(),snap={season:mgr.season,rows:{}},mine=ourIds(mgr);
if(!w)return snap;
mgr.posts.forEach(function(p){
if(!hasDyn(p))return;
var dp=dynPost(mgr,p.ref),book=dp.second?dp.second.book:{};
acadIds(mgr,p.ref).forEach(function(id){var r=w.P[id],L=book[id];if(r&&L)r.g=(r.g|0)+L[0];});
});
for(var id in mine)if(has(mine,id)&&w.P[id]){var r=w.P[id];snap.rows[id]={ref:mine[id],worth:recWorth(r),age:r.a,g:r.g|0,acad:String(r.t).indexOf('acad:')===0};}
return snap;
}
function ageF(a){var A=DY().age;for(var i=0;i<A.length;i++)if(a<=A[i][0])return A[i][1];return A[A.length-1][1];}


function dynAfter(mgr,snap){
var w=W0(),d=dynOf(mgr),T=DY(),W=DW(),rows=[];
if(!w)return null;
for(var id in snap.rows){
if(!has(snap.rows,id))continue;
var s=snap.rows[id],r=w.P[id],p=postFor(mgr,s.ref);
if(!r||r.x|| !p)continue;
var dp=dynPost(mgr,s.ref),pl=planOf(mgr,id),keys=FOCUS[pl.focus],rng=rngFor(mgr.id+':grow:'+id+':'+mgr.season);
var coach=staffStars(dp,'coach'),expF=T.exp[0]+T.exp[1]*Math.min(1,s.g/14);
if(s.acad){


var g=seasonGrowth(mgr,id,r,dp,pl,expF);
keys.forEach(function(k){var i=qIdx(k);r.q[i]=Math.round(clamp(r.q[i]+g+rng.normal(0,0.35),10,99));});
}else{


var tn=d.tn[s.ref],n0=tn&&tn.s===snap.season?tn.n:0,share=n0?Math.max(0,1-(d.tm[id]|0)/n0):1;
if(share>0){
var g2=seasonGrowth(mgr,id,r,dp,pl,expF)*T.trainSquad*share,tp=d.tp[id]||(d.tp[id]={});
keys.forEach(function(k){
var i=qIdx(k);
tp[k]=num(tp[k],0)+g2;
while(tp[k]>=1){tp[k]-=1;if(r.q[i]>=99){tp[k]=0;break;}r.q[i]+=1;}
tp[k]=round2(tp[k]);
});
}
}

if(r.a<=22&&coach>=4&&rng()<T.bloom){r.p=Math.min(99,num(r.p,50)+rng.int(2,4));news(mgr,'bloomer',fill(W.bloomer||'{player}',{player:(pview(id)||{}).short||id}));}
r.pk=Math.round(Math.max(num(r.pk,0),recWorth(r)));
var sn=d.seen[id]||(d.seen[id]={s:0,g:0});
sn.s++;sn.g=Math.round(sn.g*0.5);


var b0=d.sw&&d.sw.s===snap.season&&typeof d.sw.w[id]==='number'?d.sw.w[id]:s.worth;


var after=recWorth(r),delta=after-b0,shown=Math.round(after)-Math.round(b0);
var verdict=shown>=T.verdict[0]?'flying':shown>=T.verdict[1]?'steady':shown> -T.verdict[1]?'stalled':'declining';
var v=pview(id),L=dp.second&&dp.second.book[id],bar=rosterOf(s.ref).map(function(x){return recWorth(w.P[x]);}).sort(function(a,b){return b-a;})[10]||0;
rows.push({id:id,name:v?v.name:id,short:v?v.short:id,age:r.a,post:s.ref,academy:s.acad,focus:pl.focus,focusName:(W.focus||{})[pl.focus]||pl.focus,intensity:'normal',
track:pl.track,trackName:pl.track?((W.train||{}).tracks||{})[pl.track]||pl.track:null,
before:Math.round(b0),after:Math.round(after),delta:round1(delta),verdict:verdict,verdictName:(W.verdict||{})[verdict]||verdict,
line:line((W.dev||{})[verdict],{player:v?v.short:id,pron:v,focus:((W.focus||{})[pl.focus]||pl.focus).toLowerCase()},mgr.id+':dv:'+id+mgr.season)||'',
second:L?{m:L[0],runs:L[3],wkts:L[7]}:null,ready:s.acad&&after>=bar,report:null});
}

mgr.posts.forEach(function(p){
if(!hasDyn(p))return;
acadIds(mgr,p.ref).forEach(function(id){
var r=w.P[id],pr=dynOf(mgr).products[id],yrs=pr?mgr.season-pr.joined:9;
if(r.a<T.leaveAge||(yrs<1&&r.a<T.leaveAge+2))return;
var row=rows.filter(function(x){return x.id===id;})[0];


var sq=rosterOf(p.ref).map(function(x){return recWorth(w.P[x]);}).sort(function(a,b){return b-a;}),bar15=sq.length<15?0:sq[14];
if(recWorth(r)>=bar15&&rosterOf(p.ref).length<TUNE.squad.max){promote(mgr,p.ref,id,true);if(row)row.outcome='promoted';}
else{var lg=letGo(mgr,p.ref,id,true);if(row)row.outcome=lg&&lg.stayed?'graduated':'aged_out';}
});
});

productsCheck(mgr);

mgr.posts.forEach(function(p){
if(!hasDyn(p))return;
var dp=dynPost(mgr,p.ref);
dp.build=dp.build.filter(function(b){if(b.ready<=mgr.season){dp.fac[b.fac]=Math.max(facLevel(dp,b.fac),b.to);return false;}return true;});
staffMarketMake(mgr,p,dp);
secondPlan(mgr,p.ref);
dynIntake(mgr,p.ref);
});
rows.sort(function(a,b){return(b.academy?1:0)-(a.academy?1:0)||b.delta-a.delta||(a.id<b.id? -1:1);});
rows.forEach(function(x){x.report=scoutReport(mgr,x.id,x.post);});
d.report={season:snap.season,rows:rows};

var mine=ourIds(mgr);
for(var tid in d.tp)if(has(d.tp,tid)&& !mine[tid])delete d.tp[tid];
trainStart(mgr,true);
return d.report;
}

function productsCheck(mgr){
var d=dynOf(mgr),W=Wd(),w=W0(),Wds=DW();
for(var id in d.products){
if(!has(d.products,id))continue;
var pr=d.products[id],r=recOf(id);
if(!r||r.x)continue;
var nat=PD().nation(r.c),team=(teamInfo(pr.ref)||{}).name||'',v=pview(id),nm=v?v.name:id;
if(!pr.called&&w&&w.nat&&w.nat[r.c]&&w.nat[r.c].pool.indexOf(id)>=0){
pr.called=mgr.season;
news(mgr,'callup',line(Wds.called,{player:nm,nation:nat?nat.name:r.c},mgr.id+':cu:'+id));
feedPost(mgr,'academy_callup',{player:v?v.short:id,pron:v,team:team,nation:nat?nat.name:r.c});
mgr.rep=clamp(mgr.rep+TUNE.rep.callup,0,100);
}
if(!pr.cap&&W){
var f0=null;
['T20I','ODI','Test'].forEach(function(f){var st=null;try{st=W.stats(id,f);}catch(e){st=null;}if(!f0&&st&&st.m>0)f0=f;});
if(f0){
pr.cap={season:mgr.season,format:f0};
news(mgr,'cap',line(Wds.cap,{player:nm,team:team,nation:nat?nat.name:r.c},mgr.id+':cap:'+id));
feedPost(mgr,'academy_cap',{player:v?v.short:id,pron:v,team:team,nation:nat?nat.name:r.c});
mgr.rep=clamp(mgr.rep+TUNE.rep.cap,0,100);
}
}
}
}

function productsDebut(mgr,fm,side,fx){
var d=dynOf(mgr),W=DW(),ti=teamInfo(fm.teams[side].ref)||{};
(fm.teams[side].players||[]).forEach(function(pl){
var pr=d.products[String(pl.id)];
var sn=d.seen[String(pl.id)];
if(sn)sn.g++;
if(!pr||pr.debut)return;
var v=pview(pl.id);
pr.debut={season:mgr.season,comp:fx.comp,team:fm.teams[side].ref,n:bookOf(mgr).n+1};
news(mgr,'academy_debut',line(W.debut,{player:v?v.name:pl.name,age:v?v.age:'',team:ti.name},mgr.id+':db:'+pl.id));
feedPost(mgr,'academy_debut',{player:v?v.short:pl.short,pron:v||pl,team:ti.name});
});
}


function academyView(mgr,ref){
need(mgr);
var p=ref?postFor(mgr,ref):mgr.posts.filter(hasDyn)[0];
if(!hasDyn(p))return null;
var dp=dynPost(mgr,p.ref),ids=acadIds(mgr,p.ref),S=dp.second,W=DW();
return{ref:p.ref,team:p.name,places:acadCap(p,dp),used:ids.length,
players:ids.map(function(id){
var row=rowFor(mgr,id,null),pl=planOf(mgr,id),L=S&&S.book[id];
if(!row)return null;
row.academy=true;row.scout=scoutReport(mgr,id,p.ref);row.stars=row.scout?row.scout.star:row.stars;
row.plan={track:pl.track,trackName:trackName(pl.track),focus:pl.focus,focusName:(W.focus||{})[pl.focus]||pl.focus,intensity:'normal',set:pl.set};
row.second=L?{m:L[0],runs:L[3],wkts:L[7],hs:L[5]+(L[6]?'*':'')}:null;
row.product=clone(dynOf(mgr).products[id]||null);
return row;
}).filter(Boolean)};
}
function intakeView(mgr,ref){
need(mgr);
var p=ref?postFor(mgr,ref):mgr.posts.filter(hasDyn)[0];
if(!hasDyn(p))return null;
var dp=dynPost(mgr,p.ref),I=dp.intake||{season:mgr.season,ids:[],signed:[]};


var usedL={},SL=DW().scoutLine||{};
return{ref:p.ref,season:I.season,places:acadCap(p,dp),used:acadIds(mgr,p.ref).length,
prospects:I.ids.map(function(id){
var rep=scoutReport(mgr,id,p.ref);if(!rep)return null;
var t=String((recOf(id)||{}).t||'');
rep.signed=(I.signed||[]).indexOf(id)>=0;
rep.available= !rep.signed&&activeId(id)&&(t.indexOf('acad:')!==0|| /:trial$/.test(t));
if(rep.line&&usedL[rep.line]){
var bank=SL[rep.confidence]||[],v=pview(id),alt=null;
for(var i=0;i<bank.length&& !alt;i++){var x=fill(bank[i],{pron:v});if(x&& !usedL[x])alt=x;}
if(alt)rep.line=alt;
}
if(rep.line)usedL[rep.line]=1;
return rep;
}).filter(Boolean)};
}

function recruit(mgr,ref,id){
need(mgr);
var p=postFor(mgr,ref),dp=dynPost(mgr,ref);
if(!dp)return{error:'post'};
var I=dp.intake;
if(!I||I.ids.indexOf(id)<0||(I.signed||[]).indexOf(id)>=0|| !activeId(id))return{error:'player'};
if(acadIds(mgr,ref).length>=acadCap(p,dp))return{error:'full'};
if(!acadJoin(id,ref))return{error:'world'};
dp.acad.push(id);
(I.signed||(I.signed=[])).push(id);
var v=pview(id);
dynOf(mgr).products[id]={ref:ref,joined:mgr.season,name:v?v.name:id,promoted:null,debut:null,called:null,cap:null};
var sn=dynOf(mgr).seen[id]||(dynOf(mgr).seen[id]={s:0,g:0});

news(mgr,'youth',freshLine(mgr,'recruit',DW().recruit,{player:v?v.name:id,age:v?v.age:'',team:p.name},mgr.id+':rc:'+id));
return{ok:true};
}

function letGo(mgr,ref,id,quiet){
var p=postFor(mgr,ref),dp=dynPost(mgr,ref);
if(!dp||acadIds(mgr,ref).indexOf(id)<0)return{error:'player'};
var v=pview(id);
acadLeave(mgr,id,ref);
dp.acad=dp.acad.filter(function(x){return x!==id;});
delete dynOf(mgr).plans[id];
var pr=dynOf(mgr).products[id];
if(pr&& !pr.promoted)delete dynOf(mgr).products[id];


if(rosterOf(ref).indexOf(id)>=0){
if(!mgr.contracts[id])mgr.contracts[id]={until:mgr.season+2,wage:TUNE.money.youth,since:mgr.season,youth:true};
news(mgr,'youth',line(DW().graduated||DW().agedOut,{player:v?v.name:id,pron:v||null},mgr.id+':lg:'+id+mgr.season));
return{ok:true,stayed:true};
}
news(mgr,'youth',line(quiet?DW().agedOut:DW().letGo,{player:v?v.name:id},mgr.id+':lg:'+id+mgr.season));
return{ok:true};
}

function promote(mgr,ref,id,quiet){
var p=postFor(mgr,ref),dp=dynPost(mgr,ref);
if(!dp||acadIds(mgr,ref).indexOf(id)<0)return{error:'player'};
if(rosterOf(ref).length>=TUNE.squad.max)return{error:'full'};
if(!moveTo(id,ref))return{error:'world'};
dp.acad=dp.acad.filter(function(x){return x!==id;});
mgr.contracts[id]={until:mgr.season+3,wage:TUNE.money.youth,since:mgr.season,youth:true};
var pr=dynOf(mgr).products[id],v=pview(id);
if(pr)pr.promoted=mgr.season;
news(mgr,'promoted',line(DW().promoted,{player:v?v.name:id,age:v?v.age:'',team:p.name},mgr.id+':pm:'+id));
if(!quiet)feedPost(mgr,'academy_promoted',{player:v?v.short:id,pron:v,team:p.name});
return{ok:true};
}
function productsView(mgr){
need(mgr);
var d=dynOf(mgr),out=[];
for(var id in d.products){
if(!has(d.products,id))continue;
var pr=d.products[id],v=pview(id),r=recOf(id);
out.push({id:id,name:v?v.name:pr.name,short:v?v.short:pr.name,age:v?v.age:null,from:pr.ref,fromName:(teamInfo(pr.ref)||{}).name||pr.ref,
joined:pr.joined,promoted:pr.promoted,debut:pr.debut?clone(pr.debut):null,called:pr.called,cap:pr.cap?clone(pr.cap):null,
team:v?v.teamName||null:null,retired: !!(r&&r.x),ovr:r&&r.q?Math.round(recWorth(r)):null});
}
out.sort(function(a,b){return(b.cap?2:b.debut?1:0)-(a.cap?2:a.debut?1:0)||a.joined-b.joined||(a.id<b.id? -1:1);});
return out;
}
function facilitiesView(mgr,ref){
need(mgr);
var p=ref?postFor(mgr,ref):mgr.posts.filter(hasDyn)[0];
if(!hasDyn(p))return null;
var dp=dynPost(mgr,p.ref),W=DW();
return{ref:p.ref,team:p.name,fund:p.budget.fund,fundText:money(p.budget.fund),
list:FAC_IDS.map(function(f){
var lv=facLevel(dp,f),b=dp.build.filter(function(x){return x.fac===f;})[0]||null,next=lv<5&& !b?facCost(p,f,lv+1):null;
return{id:f,name:(W.fac||{})[f]||f,level:lv,line:((W.facLine||{})[f]||[])[lv-1]||'',building:b?{to:b.to,ready:b.ready}:null,
next:next,nextText:next!==null?money(next):null,affordable:next!==null&&next<=p.budget.fund,
effect:f==='academy'?acadCap(p,dp)+' places':f==='training'?'×'+(DY().train[0]+DY().train[1]*(lv-1)).toFixed(2)+' development':DY().finds[lv-1]+' prospects a season'};
})};
}

function upgrade(mgr,ref,f){
need(mgr);
var p=postFor(mgr,ref),dp=dynPost(mgr,ref);
if(!dp)return{error:'post'};
if(FAC_IDS.indexOf(f)<0)return{error:'fac'};
var lv=facLevel(dp,f);
if(lv>=5)return{error:'max'};
if(dp.build.some(function(x){return x.fac===f;}))return{error:'building'};
var cost=facCost(p,f,lv+1);
if(cost>p.budget.fund)return{error:'fund',cost:cost};
p.budget.fund-=cost;p.budget.spent=(p.budget.spent||0)+cost;
finOut(mgr,p,'works',cost,true);
dp.build.push({fac:f,to:lv+1,ready:mgr.season+1,cost:cost});
news(mgr,'upgrade',fill(DW().upgrade||'',{team:p.name,fac:((DW().fac||{})[f]||f).toLowerCase(),level:lv+1}));
return{ok:true,cost:cost,ready:mgr.season+1};
}
function staffAll(mgr,ref){
need(mgr);
var p=ref?postFor(mgr,ref):mgr.posts.filter(hasDyn)[0];
if(!hasDyn(p))return null;
var dp=dynPost(mgr,p.ref);
return{ref:p.ref,team:p.name,staff:staffView(dp,p),bill:staffBill(dp),billText:money(staffBill(dp))};
}
function staffMarketView(mgr,ref){
need(mgr);
var p=ref?postFor(mgr,ref):mgr.posts.filter(hasDyn)[0];
if(!hasDyn(p))return null;
var dp=dynPost(mgr,p.ref),M=dp.market&&dp.market.season===mgr.season?dp.market:staffMarketMake(mgr,p,dp),W=DW(),out={};
STAFF_ROLES.forEach(function(role){out[role]=(M.roles[role]||[]).map(function(s){return{id:s.id,role:role,title:(W.role||{})[role]||role,name:s.name,stars:s.stars,wage:s.wage,wageText:money(s.wage),bio:s.bio};});});
return{ref:p.ref,season:M.season,roles:out};
}

function hireStaff(mgr,ref,role,sid){
need(mgr);
var p=postFor(mgr,ref),dp=dynPost(mgr,ref);
if(!dp||STAFF_ROLES.indexOf(role)<0)return{error:'post'};
var M=dp.market&&dp.market.season===mgr.season?dp.market:staffMarketMake(mgr,p,dp),c=null;
(M.roles[role]||[]).forEach(function(s){if(s.id===sid)c=s;});
if(!c)return{error:'staff'};
var s=clone(c);s.since=mgr.season;
dp.staff[role]=s;
M.roles[role]=M.roles[role].filter(function(x){return x.id!==sid;});
news(mgr,'staff',fill(DW().hired||'',{team:p.name,name:s.name,role:((DW().role||{})[role]||role).toLowerCase(),bio:s.bio}));
return{ok:true,staff:staffView(dp,p)[role]};
}

function dynStart(mgr){mgr.posts.forEach(function(p){if(hasDyn(p)){dynPost(mgr,p.ref);secondPlan(mgr,p.ref);dynIntake(mgr,p.ref);staffMarketMake(mgr,p,dynPost(mgr,p.ref));}});trainStart(mgr,true);}


function dynDrop(mgr,ref){
var d=mgr.dyn,dp=d&&d.posts?d.posts[ref]:null;
if(!dp)return;
acadIds(mgr,ref).forEach(function(id){acadLeave(mgr,id,ref);delete d.plans[id];var pr=d.products[id];if(pr&& !pr.promoted)delete d.products[id];});
delete d.posts[ref];
}
function devReport(mgr){need(mgr);var r=dynOf(mgr).report;return r?clone(r):null;}
function trackName(tr){return tr?((DW().train||{}).tracks||{})[tr]||upper(tr):(((DW().train||{}).auto)||'COACHES\' PICK');}
function upper(s){return String(s||'').toUpperCase();}


function plansView(mgr){
need(mgr);
var mine=ourIds(mgr),W=DW(),out=[];
for(var id in mine)if(has(mine,id)){
var pl=planOf(mgr,id),v=pview(id);
if(v)out.push({id:id,name:v.name,short:v.short,age:v.age,role:v.role,keeper: !!v.keeper,academy:String((recOf(id)||{}).t).indexOf('acad:')===0,post:mine[id],
track:pl.track,trackName:trackName(pl.track),focus:pl.focus,focusName:(W.focus||{})[pl.focus]||pl.focus,intensity:'normal',set:pl.set});
}
out.sort(function(a,b){return(b.academy?1:0)-(a.academy?1:0)||a.age-b.age||(a.id<b.id? -1:1);});
return{tracks:[null].concat(TRACKS).map(function(t){return{id:t,name:trackName(t)};}),focuses:FOCUS_IDS.map(function(f){return{id:f,name:(W.focus||{})[f]||f,keys:FOCUS[f].slice()};}),
intensities:[{id:'normal',name:(W.intensity||{}).normal||'NORMAL'}],players:out};
}




function trainingView(mgr,ref){
need(mgr);
var p=ref?postFor(mgr,ref):mgr.posts.filter(hasDyn)[0];
if(!hasDyn(p))return null;
var d=dynOf(mgr),W=DW(),FW=W.focus||{},F=facilitiesView(mgr,p.ref),ground=null,st=staffAll(mgr,p.ref),mk=staffMarketView(mgr,p.ref),total=0;
(F&&Array.isArray(F.list)?F.list:[]).forEach(function(f){if(f.id==='training')ground=f;});

if(ground){var Tt=DY().train;ground.rate=Math.round((Tt[0]+Tt[1]*(ground.level-1))*100);ground.rateMax=Math.round((Tt[0]+Tt[1]*4)*100);}
var order={batter:0,allrounder_pace:1,allrounder_spin:1,pace:2,spin:2};
var players=rosterOf(p.ref).map(function(id){
var r=recOf(id),v=pview(id);
if(!r|| !v|| !r.q)return null;
var pl=planOf(mgr,id),tp=d.tp[id]||{},near=0;
FOCUS[pl.focus].forEach(function(k){near=Math.max(near,num(tp[k],0));});
var opt=function(tr){var f=tr?weakestFocus(r,TRACK_FOCUS[tr]):autoFocus(r);return{track:tr,name:trackName(tr),focus:f,focusName:FW[f]||f};};
var gained=d.tg[id]|0;
total+=gained;
return{id:id,name:v.name,short:v.short,role:v.role,keeper: !!v.keeper,age:v.age,ovr:worthOf(v),track:pl.track,trackName:trackName(pl.track),set:pl.set,
focus:pl.focus,focusName:FW[pl.focus]||pl.focus,keys:FOCUS[pl.focus].slice(),next:round2(clamp(near,0,0.99)),gained:gained,
options:[opt(null)].concat(TRACKS.map(opt))};
}).filter(Boolean);
players.sort(function(a,b){return(a.keeper?0.5:order[a.role])-(b.keeper?0.5:order[b.role])||b.ovr-a.ovr||(a.id<b.id? -1:1);});
return{ref:p.ref,team:p.name,season:mgr.season,ground:ground,fund:p.budget.fund,fundText:money(p.budget.fund),
coach:st&&st.staff?st.staff.coach:null,coaches:mk&&mk.roles?mk.roles.coach||[]:[],gained:total,players:players,
tracks:[null].concat(TRACKS).map(function(t){return{id:t,name:trackName(t)};})};
}

function setTraining(mgr,id,track){return setPlanDyn(mgr,id,track?{track:track}:{clear:true});}


function trainOptions(mgr,id){
need(mgr);
var r=recOf(id),FW=DW().focus||{};
if(!r|| !r.q)return null;
var pl=planOf(mgr,id),opt=function(tr){var f=tr?weakestFocus(r,TRACK_FOCUS[tr]):autoFocus(r);return{track:tr,name:trackName(tr),focus:f,focusName:FW[f]||f};};
return{id:id,track:pl.track,trackName:trackName(pl.track),set:pl.set,focus:pl.focus,focusName:FW[pl.focus]||pl.focus,options:[opt(null)].concat(TRACKS.map(opt))};
}










var STYLES=['attacking','cautious','youth','pragmatic'];
function JW(){return MD().JOBS||{};}
function marketRefs(mgr){
var n=PD().nation(mgr.nation),out=[];
PD().CLUBS.forEach(function(c){out.push('club:'+c.id);});
n.provinces.forEach(function(pv){out.push('dom:'+pv.id);});
PD().FRANCHISES.forEach(function(f){out.push('tpl:'+f.id);});
out.push('nat:'+n.code);
(n.second||[]).forEach(function(pv){out.push('dom:'+pv.id);});
return out;
}
function kindOf(ref){var k=String(ref).split(':')[0];return{club:'club',dom:'domestic',tpl:'franchise',nat:'national'}[k]||null;}

function makeCoach(mgr,ref,k){
var M=mgr.market,kind=kindOf(ref),J=TUNE.jobs,rng=rngFor(mgr.id+':coach:'+ref+':'+mgr.season+':'+k),w=W0(),W=JW();
M.seq=(M.seq|0)+1;

var used=usedNames(mgr),name=null,cands=[];
if(w&&w.P)for(var id in w.P){var r=w.P[id];if(r.x&&r.n&&r.a>=36&&r.a<=64&&(kind==='franchise'||r.c===mgr.nation))cands.push(id);}
cands.sort();
if(cands.length&&rng()<0.5){var v=pview(cands[Math.floor(rng()*cands.length)]);name=v&& !used[v.name]?v.name:null;}
if(!name)name=inventName(rng,used)||'D. Fennimore';
var R=J.coachRep[kind]||[20,40];
return{id:'co'+M.seq,name:name,age:rng.int(38,58),rep:Math.round(rng.range(R[0],R[1])),style:STYLES[Math.floor(rng()*STYLES.length)],
since:mgr.season,seasons:0,w:0,l:0};
}

function usedNames(mgr){
var used={},M=mgr.market;
if(M&&M.coaches)for(var cr in M.coaches)if(has(M.coaches,cr))used[M.coaches[cr].name]=1;
if(mgr.dyn&&mgr.dyn.posts)for(var dr in mgr.dyn.posts)if(has(mgr.dyn.posts,dr))STAFF_ROLES.forEach(function(role){var st=mgr.dyn.posts[dr].staff[role];if(st)used[st.name]=1;});
if(mgr.derby&&isObj(mgr.derby.nc))for(var nr in mgr.derby.nc)if(has(mgr.derby.nc,nr)&&isObj(mgr.derby.nc[nr]))used[mgr.derby.nc[nr].name]=1;
return used;
}


function inventName(rng,used){
var W=DW(),I=W.staffInitials||'ABCDEFGHJKLMNPRSTW',S=W.staffSurnames||['Fennimore'],n=I.length*S.length,k0=Math.floor(rng()*n);

var sur={},taken={};
for(var u in used)if(has(used,u)){var un=nameNow(u);taken[un]=1;sur[un.split('. ').pop()]=1;}
for(var pass=0;pass<2;pass++)for(var k=0;k<n;k++){var x=(k0+k*7919)%n,sn=S[Math.floor(x/I.length)],nm=I.charAt(x%I.length)+'. '+sn;if(!taken[nm]&&(pass|| !sur[sn]))return nm;}
return null;
}




function swapSur(name,map){
var s=String(name),i=s.lastIndexOf('. '),sn=i<0?'':s.slice(i+2);
return sn&&has(map,sn)?s.slice(0,i+2)+map[sn]:s;
}
function nameNow(name){return swapSur(name,DW().staffRenamed||{});}
function nameKey(name){
var R=DW().staffRenamed||{},back={};
for(var o in R)if(has(R,o))back[R[o]]=o;
return swapSur(name,back);
}
function newMarket(mgr){
var M={v:1,seq:0,coaches:{},vacancies:[],apps:{},log:[]};
mgr.market=M;
marketRefs(mgr).forEach(function(ref,i){if(!postFor(mgr,ref))M.coaches[ref]=makeCoach(mgr,ref,i);});
clubChairs(mgr,true);
return M;
}

function clubChairs(mgr,quiet){
var M=marketOf(mgr),J=TUNE.jobs,open=M.vacancies.filter(function(v){return v.open&&v.kind==='club';}).length;
Object.keys(M.coaches).filter(function(r){return kindOf(r)==='club';}).sort(function(a,b){return M.coaches[b].age-M.coaches[a].age||(a<b? -1:1);}).forEach(function(r){
if(open<J.clubOpen){openVacancy(mgr,r,'retired',M.coaches[r],quiet);open++;}
});
}
function marketOf(mgr){if(!isObj(mgr.market)|| !isObj(mgr.market.coaches))newMarket(mgr);return mgr.market;}
function fixMarket(m){
if(!isObj(m))return null;
m.coaches=isObj(m.coaches)?m.coaches:{};m.vacancies=Array.isArray(m.vacancies)?m.vacancies.filter(isObj):[];
m.apps=isObj(m.apps)?m.apps:{};m.log=Array.isArray(m.log)?m.log.filter(isObj).slice(-60):[];m.seq=Math.max(0,Math.floor(num(m.seq,0)));
return m;
}
function vacancyOpen(mgr,ref){var M=marketOf(mgr);for(var i=0;i<M.vacancies.length;i++)if(M.vacancies[i].ref===ref&&M.vacancies[i].open)return M.vacancies[i];return null;}
function openVacancy(mgr,ref,reason,coach,quiet){
var M=marketOf(mgr);
if(vacancyOpen(mgr,ref)||postFor(mgr,ref))return null;
var vc={ref:ref,kind:kindOf(ref),season:mgr.season,week:mgr.cur?mgr.cur.week:0,reason:reason,open:true,was:coach?coach.name:null};
M.vacancies.push(vc);
delete M.coaches[ref];
var t=teamInfo(ref)||{},W=JW();
if(coach)M.log.push({s:mgr.season,w:vc.week,k:reason,ref:ref,name:coach.name});

if(W[reason]&& !quiet)news(mgr,'market',freshLine(mgr,'mk:'+reason,W[reason],{coach:coach?coach.name:'The coach',team:t.name},mgr.id+':mk:'+ref+':'+mgr.season+':'+reason));
return vc;
}


function marketSeasonEnd(mgr){
var M=marketOf(mgr),J=TUNE.jobs,cur=mgr.cur,rng=rngFor(mgr.id+':mkt:'+mgr.season);
var tier={club:0,domestic:1,franchise:2,national:3};
Object.keys(M.coaches).sort().forEach(function(ref){
var c=M.coaches[ref],kind=kindOf(ref),over=0,n=0;
if(cur&&cur.pred)for(var k in cur.comps){
if(!has(cur.comps,k)||cur.comps[k].type!=='league'||cur.comps[k].teams.indexOf(ref)<0|| !cur.pred[k])continue;
var st=standings(cur.comps[k]),pos=0;
st.forEach(function(r){if(r.ref===ref){pos=r.pos;c.w+=r.w;c.l+=r.l;}});
over+=cur.pred[k][ref]-pos;n++;
}
if(n){over/=n;c.rep=clamp(Math.round(c.rep+J.coachOver*over*num(J.tierW[kind],1)),1,99);}
c.seasons++;c.age++;
var p=over<= -2?clamp(J.sack[0]+J.sack[1]*(-over-2),0,J.sack[2]):0;
if(c.seasons<=1)p*=0.5;
if(rng()<p)openVacancy(mgr,ref,'sacked',c);
else if(c.age>=J.retireAge&&rng()<J.retire)openVacancy(mgr,ref,'retired',c);
});

for(var guard=0;guard<6;guard++){
var moved=false;
M.vacancies.filter(function(v){return v.open&&v.kind!=='club';}).sort(function(a,b){return tier[b.kind]-tier[a.kind];}).forEach(function(v){
if(!v.open||rng()<0.35)return;
var best=null;
Object.keys(M.coaches).forEach(function(ref){var c=M.coaches[ref];if(tier[kindOf(ref)]<tier[v.kind]&&c.rep>=J.bar[v.kind]&&(!best||c.rep>M.coaches[best].rep))best=ref;});
if(!best)return;
var c=M.coaches[best];
openVacancy(mgr,best,'poached',c);
v.open=false;v.filled={name:c.name,from:best};
M.coaches[v.ref]=c;c.since=mgr.season+1;c.seasons=0;
M.log.push({s:mgr.season,w:47,k:'appointed',ref:v.ref,name:c.name,from:best});
moved=true;
});
if(!moved)break;
}

var clubs=M.vacancies.filter(function(v){return v.open&&v.kind==='club';}).length;
Object.keys(M.coaches).filter(function(r){return kindOf(r)==='club';}).sort(function(a,b){return M.coaches[b].age-M.coaches[a].age||(a<b? -1:1);}).forEach(function(r){
if(clubs<J.clubOpen){openVacancy(mgr,r,'retired',M.coaches[r]);clubs++;}
});
}

function marketSeasonStart(mgr){
var M=marketOf(mgr);
var kept=0;
M.vacancies.forEach(function(v,i){
if(!v.open||postFor(mgr,v.ref))return;
if(v.kind==='club'&&kept<TUNE.jobs.clubOpen){kept++;v.season=mgr.season;return;}
M.coaches[v.ref]=makeCoach(mgr,v.ref,100+i);v.open=false;v.filled={name:M.coaches[v.ref].name};
});
M.vacancies=M.vacancies.filter(function(v){return v.open||v.season>=mgr.season-1;});
M.apps={};
marketRefs(mgr).forEach(function(ref,i){if(!postFor(mgr,ref)&& !M.coaches[ref]&& !vacancyOpen(mgr,ref))M.coaches[ref]=makeCoach(mgr,ref,200+i);});
clubChairs(mgr,true);
}

function marketMidSeason(mgr){
var M=marketOf(mgr),J=TUNE.jobs,cur=mgr.cur,look= -1;
if(!cur|| !cur.pred)return;
if(!isObj(M.mid)||M.mid.season!==mgr.season)M.mid={season:mgr.season,done:[]};
J.midWeeks.forEach(function(wk,i){if(look<0&&cur.week>=wk&&M.mid.done.indexOf(i)<0)look=i;});
if(look<0)return;
M.mid.done.push(look);
var worst=null,wv=0;
Object.keys(M.coaches).sort().forEach(function(ref){
for(var k in cur.comps){
if(!has(cur.comps,k)||cur.comps[k].type!=='league'||cur.comps[k].teams.indexOf(ref)<0|| !cur.pred[k])continue;
var pos=0;
standings(cur.comps[k]).forEach(function(r){if(r.ref===ref&&r.p>=4)pos=r.pos;});
var d=pos?pos-cur.pred[k][ref]:0;
if(d>=J.midDrop&&d>wv){wv=d;worst=ref;}
}
});
if(worst&&rngFor(mgr.id+':mid:'+mgr.season+':'+look)()<J.midSack)openVacancy(mgr,worst,'sacked',M.coaches[worst]);
}

function jobsView(mgr){
need(mgr);
var M=marketOf(mgr),J=TUNE.jobs,W=JW(),cur=mgr.cur;
return{rep:mgr.rep,repTier:mgr.rep>=70?'GLOBAL':mgr.rep>=35?'NATIONAL':'LOCAL',
vacancies:M.vacancies.filter(function(v){return v.open;}).map(function(v){
var t=teamInfo(v.ref),app=M.apps[v.ref],pred=null;
if(cur&&cur.pred)for(var k in cur.pred)if(has(cur.pred,k)&&cur.pred[k][v.ref]){pred=cur.pred[k][v.ref];break;}
var held=mgr.posts.some(function(p){return p.kind===v.kind;}),dv=v.kind==='domestic'?divLevel(mgr,v.ref):null,bar=barOf(v.ref,v.kind,dv);
var d20=v.kind==='domestic'?divisionOf(mgr,v.ref):null,dfc=v.kind==='domestic'?divisionOf(mgr,v.ref,'fc'):null;
return{ref:v.ref,kind:v.kind,team:t.name,short:t.short,kit:clone(t.kit),strength:t.strength,bar:bar,reason:v.reason,was:v.was,div:d20,divFc:dfc,
expect:(cur&&cur.comps?wantsWord(mgr,{ref:v.ref,kind:v.kind,fund:budgetFor(t,v.kind,dv).fund}):null)||
(pred?expectFor(pred,(cur.comps[Object.keys(cur.pred).filter(function(k){return cur.pred[k][v.ref];})[0]]||{teams:[1,2,3,4,5,6]}).teams.length,d20):null),
chance:v.kind==='club'||mgr.rep>=bar?'GOOD':mgr.rep>=bar-10?'OUTSIDE':'LONG SHOT',
held:held,status:app?app.state:null,fund:budgetFor(t,v.kind,dv).fund};
}),
coaches:Object.keys(M.coaches).sort().map(function(ref){var c=M.coaches[ref],t=teamInfo(ref)||{};return{ref:ref,kind:kindOf(ref),team:t.name,name:c.name,age:c.age,rep:c.rep,style:c.style,seasons:c.seasons,w:c.w,l:c.l};}),
log:M.log.slice(-20).reverse().map(function(x){return{season:x.s,week:x.w,kind:x.k,team:(teamInfo(x.ref)||{}).name,name:x.name};})};
}

function applyJob(mgr,ref){
need(mgr);
var M=marketOf(mgr),J=TUNE.jobs,v=vacancyOpen(mgr,ref);
if(!v)return{error:'vacancy'};
if(M.apps[ref])return{error:'applied'};
if(v.kind==='club'&&mgr.posts.some(homeSide))return{error:'club'};
if(mgr.posts.some(function(p){return p.kind===v.kind;}))return{error:'held'};
var gap=barOf(ref,v.kind,v.kind==='domestic'?divLevel(mgr,ref):null)-mgr.rep,rng=rngFor(mgr.id+':apply:'+ref+':'+mgr.season);
var pShort=v.kind==='club'||gap<=0?J.shortlist:Math.max(J.longShot[0],J.longShot[1]-J.longShot[2]*gap);
var ok=rng()<pShort;
var app=M.apps[ref]={state:ok?'interview':'rejected',q:[],a:[],promises:[]};
if(!ok){news(mgr,'market',line(JW().notShortlisted,{team:(teamInfo(ref)||{}).name},mgr.id+':ns:'+ref+mgr.season));return{ok:true,shortlisted:false};}
var Q=(MD().INTERVIEW||{}).questions||[],pool=Q.map(function(q,i){return i;});
pool=shuffled(pool,rng);
app.q=pool.slice(0,Math.min(3,pool.length));
return{ok:true,shortlisted:true,interview:interviewView(mgr,ref)};
}
function interviewView(mgr,ref){
var M=marketOf(mgr),app=M.apps[ref],Q=(MD().INTERVIEW||{}).questions||[],t=teamInfo(ref)||{};
if(!app)return null;
return{ref:ref,team:t.name,chairman:chairmanOf(ref),state:app.state,
questions:app.q.map(function(qi,i){var q=Q[qi];return{i:i,q:fill(q.q,{team:t.name})||q.q,answers:q.a.map(function(a){return fill(a.t,{team:t.name})||a.t;}),answered:app.a[i]!==undefined?app.a[i]:null};}),
verdict:app.verdict||null,offer:app.offer?clone(app.offer):null};
}

function answerJob(mgr,ref,i,k){
need(mgr);
var M=marketOf(mgr),app=M.apps[ref],Q=(MD().INTERVIEW||{}).questions||[],J=TUNE.jobs;
if(!app||app.state!=='interview')return{error:'interview'};
if(!(i>=0&&i<app.q.length)||app.a[i]!==undefined)return{error:'question'};
var q=Q[app.q[i]],a=q&&q.a[k];
if(!a)return{error:'answer'};
app.a[i]=k;
if(a.promise&&app.promises.indexOf(a.promise)<0)app.promises.push(a.promise);
if(app.a.filter(function(x){return x!==undefined;}).length<app.q.length)return{ok:true,next:i+1};

var v=vacancyOpen(mgr,ref),kind=kindOf(ref),dv=kind==='domestic'?divLevel(mgr,ref):null;
var score=(mgr.rep-barOf(ref,kind,dv))/10+rngFor(mgr.id+':iv:'+ref+mgr.season).normal(0,J.nerve);
app.a.forEach(function(ak,qi){var qq=Q[app.q[qi]];score+=num(qq.a[ak].impress,0)*(qq.a[ak].rep&&mgr.rep<35? -1:1);});
app.score=round2(score);
if(!v||score<J.pass){app.state='rejected';app.verdict=line(JW().rejected,{team:(teamInfo(ref)||{}).name},mgr.id+':rj:'+ref+mgr.season)||'They went another way.';return{ok:true,offered:false,verdict:app.verdict};}
var t=teamInfo(ref),b=budgetFor(t,kind,dv),salary=salaryFor(t,kind,dv);
var off={id:'j'+mgr.season+':'+ref,kind:kind,ref:ref,team:t.name,salary:salary,salaryText:money(salary),length:2,fund:b.fund,fundText:money(b.fund),
promises:app.promises.slice(),asks:0,text:line((MD().OFFER||{})[kind]||[JW().offer],{team:t.name},mgr.id+':jo:'+ref)||t.name+' want to talk to you.',market:true};
app.state='offered';app.offer=off;
mgr.offers=mgr.offers.filter(function(x){return x.ref!==ref;});
mgr.offers.push(clone(off));
return{ok:true,offered:true,offer:clone(off)};
}


function negotiate(mgr,offerId,ask){
need(mgr);
var o=null,J=TUNE.jobs;
mgr.offers.forEach(function(x){if(x.id===offerId)o=x;});
if(!o)return{error:'offer'};
if(['length','fund','salary'].indexOf(ask)<0)return{error:'ask'};
var rng=rngFor(mgr.id+':neg:'+offerId+':'+num(o.asks,0)),p=J.ask[0]+mgr.rep/J.ask[1]-J.ask[2]*num(o.asks,0),W=JW();
o.asks=num(o.asks,0)+1;
if(rng()<p){
if(ask==='length')o.length=Math.min(4,o.length+1);
else if(ask==='fund'){o.fund=Math.round(o.fund*1.25/1000)*1000;o.fundText=money(o.fund);}
else{o.salary=Math.round(o.salary*1.2/1000)*1000;o.salaryText=money(o.salary);}
return{ok:true,granted:true,withdrawn:false,offer:clone(o),line:line(W.granted,{team:o.team},mgr.id+':gr:'+offerId+o.asks)};
}
if(o.asks>=2&&rng()<J.withdraw){
mgr.offers=mgr.offers.filter(function(x){return x.id!==offerId;});
var app=marketOf(mgr).apps[o.ref];if(app){app.state='rejected';app.verdict=line(W.withdrawn,{team:o.team},mgr.id+':wd:'+offerId);}
return{ok:true,granted:false,withdrawn:true,line:app?app.verdict:null};
}
return{ok:true,granted:false,withdrawn:false,offer:clone(o),line:line(W.refused,{team:o.team},mgr.id+':rf:'+offerId+o.asks)};
}

function resign(mgr,ref){
need(mgr);
var p=postFor(mgr,ref);
if(!p)return{error:'post'};
dynDrop(mgr,ref);
mgr.posts=mgr.posts.filter(function(x){return x!==p;});
mgr.rep=clamp(mgr.rep+TUNE.jobs.resign,0,100);
mgr.history.push({season:mgr.season,kind:'resigned',post:p.kind,ref:ref,team:p.name,record:clone(p.record)});
news(mgr,'resigned',line(JW().resigned,{coach:mgr.short,team:p.name},mgr.id+':rs:'+ref+mgr.season));
openVacancy(mgr,ref,'resigned',null);
dropStale(mgr);
return{ok:true};
}





function LW(){return MD().LEGACY||{};}



function newLegacy(){return{v:1,seasons:[],sides:{},milestones:[],hof:null,ups:0,stays:0,calls:[],dbw:0,dbs:0};}
function legOf(mgr){if(!isObj(mgr.legacy))mgr.legacy=newLegacy();return mgr.legacy;}
function fixLegacy(l){
if(!isObj(l))return newLegacy();
var n=newLegacy();
n.seasons=Array.isArray(l.seasons)?l.seasons.filter(isObj).slice(-60):[];
n.sides=isObj(l.sides)?l.sides:{};
n.milestones=Array.isArray(l.milestones)?l.milestones.filter(isObj).slice(-80):[];
n.hof=isObj(l.hof)?l.hof:null;
n.ups=Math.max(0,Math.floor(num(l.ups,0)));n.stays=Math.max(0,Math.floor(num(l.stays,0)));
n.calls=Array.isArray(l.calls)?l.calls.filter(isObj).slice(-20):[];
n.dbw=Math.max(0,Math.floor(num(l.dbw,0)));n.dbs=Math.max(0,Math.floor(num(l.dbs,0)));
return n;
}
function sideBook(mgr,ref){
var L=legOf(mgr),b=L.sides[ref];
if(!b)b=L.sides[ref]={m:0,w:0,l:0,d:0,t:0,seasons:[],bat:{},bowl:{},hs:null,best:null,h2h:{},caps:{}};
return b;
}
function milestone(mgr,k,text,vars){
var L=legOf(mgr),t=line(LW()[k]||[text||k],vars||{},mgr.id+':ms:'+k+':'+mgr.season+':'+L.milestones.length);
if(!t)return;
L.milestones.push({s:mgr.season,w:mgr.cur?mgr.cur.week:0,k:k,t:t});
if(L.milestones.length>80)L.milestones.splice(0,L.milestones.length-80);
news(mgr,'milestone',t);
}


function legacyMatch(mgr,mm,fm,side,opp,won,lost,drawn,tied){
var ref=fm.teams[side].ref,b=sideBook(mgr,ref),sc=FMx().scorecard(fm),oref=fm.teams[opp].ref,oname=(teamInfo(oref)||{}).name||'';
b.m++;if(won)b.w++;else if(lost)b.l++;else if(drawn)b.d++;else b.t++;
if(b.seasons.indexOf(mgr.season)<0)b.seasons.push(mgr.season);
var h=b.h2h[oref]||(b.h2h[oref]=[0,0,0,0]);
h[won?0:lost?1:drawn?2:3]++;
if(mm.roles&&mm.roles.captain)b.caps[mm.roles.captain]=(b.caps[mm.roles.captain]|0)+1;


var cs=mgr.cur?(mgr.cur.stats||(mgr.cur.stats={})):{},sb=cs[ref]||(cs[ref]={m:0,bat:{},bowl:{}});
sb.m++;
(sc.innings||[]).forEach(function(inn){
if(inn.battingSide===side)inn.batting.forEach(function(x){
if(!x.id||(!x.balls&& !x.runs&&x.notOut&& !x.out))return;
var Q=sb.bat[x.id]||(sb.bat[x.id]=[0,0,0,0,0,0,0]);
Q[0]+=x.runs;Q[1]++;if(!x.notOut)Q[2]++;Q[3]+=x.balls|0;Q[4]+=x.fours|0;Q[5]+=x.sixes|0;Q[6]=Math.max(Q[6],x.runs);
var L=b.bat[x.id]||(b.bat[x.id]=[0,0,0,0,0,0,0,0]);
L[0]+=x.runs;L[1]++;if(!x.notOut)L[2]++;
L[5]=(L[5]|0)+(x.sixes|0);L[6]=(L[6]|0)+(x.runs>=100?1:0);L[7]=(L[7]|0)+(x.runs>=50&&x.runs<100?1:0);
if(x.runs>L[3]||(x.runs===L[3]&&x.notOut)){L[3]=x.runs;L[4]=x.notOut?1:0;}
if(!b.hs||x.runs>b.hs.runs)b.hs={runs:x.runs,no: !!x.notOut,id:x.id,name:x.name,s:mgr.season,vs:oname,f:fm.format};
});
else inn.bowling.forEach(function(x){
if(!x.id)return;
var Q2=sb.bowl[x.id]||(sb.bowl[x.id]=[0,0,0,0,0]);
Q2[0]+=x.wickets;Q2[1]+=x.balls;Q2[2]+=x.runs;
if(x.wickets>Q2[3]||(x.wickets===Q2[3]&&x.runs<Q2[4])){Q2[3]=x.wickets;Q2[4]=x.runs;}
var L=b.bowl[x.id]||(b.bowl[x.id]=[0,0,0,0,0,0]);
L[0]+=x.wickets;L[1]+=x.balls;L[2]+=x.runs;L[5]=(L[5]|0)+(x.wickets>=5?1:0);
if(x.wickets>L[3]||(x.wickets===L[3]&&x.runs<L[4])){L[3]=x.wickets;L[4]=x.runs;}
if(!b.best||x.wickets>b.best.w||(x.wickets===b.best.w&&x.runs<b.best.r))b.best={w:x.wickets,r:x.runs,id:x.id,name:x.name,s:mgr.season,vs:oname,f:fm.format};
});
});
var R=mgr.record,T=TUNE.legacy,team=(teamInfo(ref)||{}).name||'';
if(T.matches.indexOf(R.m)>=0)milestone(mgr,'matches',null,{n:R.m,coach:mgr.short});
if(won&&T.wins.indexOf(R.w)>=0)milestone(mgr,'wins',null,{n:R.w,coach:mgr.short});
if(T.sideMatches.indexOf(b.m)>=0)milestone(mgr,'sideMatches',null,{n:b.m,team:team,coach:mgr.short});
}

function legacySeason(mgr,out){
var L=legOf(mgr),d=mgr.dyn||{},prods=productsSummary(mgr);
L.seasons.push({s:mgr.season,rep:mgr.rep,record:clone(mgr.record),products:prods,
jobs:(out.posts||[]).map(function(r){return{ref:r.ref,kind:r.kind,team:r.team,verdict:r.verdict,finishes:(r.finishes||[]).map(function(f){return f.text+' · '+f.name;}),rec:clone(r.record),top:bkTop(mgr,r.ref)};}),
trophies:mgr.trophies.filter(function(t){return t.season===mgr.season;}).map(function(t){return t.name+' ('+t.teamName+')';})});
if(L.seasons.length>60)L.seasons.splice(0,L.seasons.length-60);
try{bookSeason(mgr,L.seasons[L.seasons.length-1]);}catch(e){}
var hof=hofCheck(mgr);
if(hof.inducted&& !L.hof){
L.hof={s:mgr.season,why:hof.why};
milestone(mgr,'hof',null,{coach:mgr.name,why:hof.whyText});
feedPost(mgr,'hall_of_fame',{coach:mgr.short});
}
}
function productsSummary(mgr){
var d=mgr.dyn&&mgr.dyn.products?mgr.dyn.products:{},n=0,first=0,intl=0;
for(var id in d)if(has(d,id)){n++;if(d[id].debut)first++;if(d[id].cap)intl++;}
return{n:n,firstTeam:first,internationals:intl};
}



function isWorldCupTrophy(t){
if(!isObj(t)||t.kind!=='event')return false;
if(t.comp==='t20wc'||t.comp==='odiwc')return true;
var nm=String(t.name||'');
return!t.comp&& /world cup/i.test(nm)&& !/qualifier|under-19|u19/i.test(nm);
}

function hofCheck(mgr){
var H=TUNE.legacy.hof,R=mgr.record,pct=R.m?(R.w+0.5*(R.d+R.t))/R.m:0,seasons=legOf(mgr).seasons.length,prods=productsSummary(mgr),W=LW();
var world=mgr.trophies.some(isWorldCupTrophy);

var LH=TUNE.loyal.hof,L0=legOf(mgr),one=0;
for(var sref in L0.sides)if(has(L0.sides,sref)&&isObj(L0.sides[sref])&&Array.isArray(L0.sides[sref].seasons))one=Math.max(one,L0.sides[sref].seasons.length);
var ups=Math.max(0,num(L0.ups,0));
var crit=[
{id:'trophies',have:mgr.trophies.length,need:H.trophies,met:mgr.trophies.length>=H.trophies},
{id:'internationals',have:prods.internationals,need:H.internationals,met:prods.internationals>=H.internationals},
{id:'worldcup',have:world?1:0,need:1,met:world},
{id:'longevity',have:seasons,need:H.seasons,pct:Math.round(pct*100),needPct:Math.round(H.pct*100),met:seasons>=H.seasons&&pct>=H.pct},
{id:'oneclub',have:one,need:LH.oneclub,met:one>=LH.oneclub},
{id:'climb',have:ups,need:LH.climb,met:ups>=LH.climb},

{id:'derby',have:L0.dbs|0,need:TUNE.derby.hof,met:(L0.dbs|0)>=TUNE.derby.hof}
];
var why=crit.filter(function(c){return c.met;}).map(function(c){return c.id;});
crit.forEach(function(c){c.text=((W.hofCrit||{})[c.id]||c.id);});
return{inducted:why.length>0,why:why,whyText:why.map(function(k){return((W.hofWhy||{})[k]||k);}).join(', '),criteria:crit};
}


function spellOf(mgr,p){return p?Math.max(1,mgr.season-Math.floor(num(p.since,mgr.season))+1):0;}


function fansOf(mgr,ref){
var b=sideBook(mgr,ref),F=TUNE.loyal.fans;
if(typeof b.fans!=='number'|| !isFinite(b.fans)){var p=postFor(mgr,ref);b.fans=clamp(F.start+F.season*Math.max(0,(p?spellOf(mgr,p):1)-1),0,60);}
return b.fans;
}
function fansWord(v){var Wd0=TUNE.loyal.fans.words;for(var i=0;i<Wd0.length;i++)if(v>=Wd0[i][0])return Wd0[i][1];return Wd0[Wd0.length-1][1];}

function trustOf(mgr,p){var L=TUNE.loyal;return p&&hasDyn(p)?Math.min(L.trustMax,L.trust*Math.max(0,mgr.season-Math.floor(num(p.since,mgr.season)))):0;}

function gateOf(mgr,p){
if(!p|| !hasDyn(p))return 0;
var F=TUNE.loyal.fans,f=fansOf(mgr,p.ref);
return f<=F.gateFrom?0:Math.round(F.gate*(f-F.gateFrom)/(100-F.gateFrom)*(p.kind==='club'?F.club:1)/1000)*1000;
}

function reliefOf(mgr,p){
var L=TUNE.loyal;
if(!p|| !hasDyn(p))return 0;
return Math.min(L.sackReliefMax,L.sackRelief*(spellOf(mgr,p)-1))+(fansOf(mgr,p.ref)>=L.fans.sing?L.fans.singRelief:0);
}

function homegrown(mgr,id,ref){var pr=mgr.dyn&&mgr.dyn.products?mgr.dyn.products[id]:null;return!!(pr&&pr.ref===ref&&pr.promoted);}

function honoursAt(mgr,ref){return mgr.trophies.filter(function(t){return t.team===ref;}).length+Math.max(0,num(sideBook(mgr,ref).ups,0));}


function loyaltySeason(mgr,p,o){
var L=TUNE.loyal,F=L.fans,b=sideBook(mgr,p.ref),before=fansOf(mgr,p.ref),d=F.season+F.over*num(o.over,0);
var titles=mgr.trophies.filter(function(t){return t.season===mgr.season&&t.team===p.ref;}).length,debuts=0,D0=mgr.dyn&&mgr.dyn.products?mgr.dyn.products:{};
for(var id in D0)if(has(D0,id)&&D0[id].debut&&D0[id].debut.season===mgr.season&&D0[id].debut.team===p.ref)debuts++;
var mvF=function(x){return x==='up'?F.up:x==='down'?F.down:0;};
d+=F.title*titles+F.debut*debuts+mvF(o.moved)+mvF(o.movedFc);
b.fans=clamp(Math.round(before+d),0,100);
var row={ref:p.ref,team:p.name,kind:p.kind,spell:spellOf(mgr,p),fans:b.fans,fansWord:fansWord(b.fans),fansBefore:before,fansWas:fansWord(before),stand:null};
if(fansWord(b.fans)!==fansWord(before)&&b.fans>before)news(mgr,'fans',line((((MD().PROG||{}).news||{}).fans||{})[fansWord(b.fans)],{team:p.name},mgr.id+':fans:'+p.ref+mgr.season));
if(!b.stand&&row.spell>=L.stand.seasons&&honoursAt(mgr,p.ref)>=L.stand.honours){
b.stand={s:mgr.season,name:'The '+mgr.short+' Stand'};
row.stand=clone(b.stand);
milestone(mgr,'stand',null,{team:p.name,coach:mgr.short,stand:b.stand.name});
feedPost(mgr,'stand',{team:p.name,coach:mgr.short,stand:b.stand.name});
}
return row;
}

function loyaltyView(mgr,p){
if(!p|| !hasDyn(p))return null;
var b=sideBook(mgr,p.ref),f=fansOf(mgr,p.ref);
return{spell:spellOf(mgr,p),fans:f,fansWord:fansWord(f),trust:round2(trustOf(mgr,p)),gate:gateOf(mgr,p),gateText:money(gateOf(mgr,p)),
stand:b.stand?clone(b.stand):null,ups:Math.max(0,num(b.ups,0)),relief:reliefOf(mgr,p),stays:Math.max(0,num(b.stays,0))};
}


function recordView(mgr){
need(mgr);
var R=mgr.record,L=legOf(mgr),pct=R.m?Math.round((R.w+0.5*(R.d+R.t))*1000/R.m)/10:null,hof=hofCheck(mgr);
return{name:mgr.name,matches:R.m,w:R.w,l:R.l,d:R.d,t:R.t,winPct:pct,rep:mgr.rep,repTier:mgr.rep>=70?'GLOBAL':mgr.rep>=35?'NATIONAL':'LOCAL',
seasons:L.seasons.length,trophies:mgr.trophies.map(clone),developed:productsSummary(mgr),
jobs:mgr.history.filter(function(h){return h.kind==='sacked'||h.kind==='resigned'||h.kind==='left';}).map(clone).concat(mgr.posts.map(function(p){return{kind:'now',post:p.kind,ref:p.ref,team:p.name,since:p.since,record:clone(p.record)};})),
timeline:L.seasons.map(clone),milestones:L.milestones.slice().reverse().map(clone),
hallOfFame:{inducted: !!L.hof,season:L.hof?L.hof.s:null,why:L.hof?L.hof.why:null,criteria:hof.criteria}};
}


function seasonView(mgr,ref){
need(mgr);
var p=ref?postFor(mgr,ref):mgr.posts[0],cs=mgr.cur&&mgr.cur.stats?mgr.cur.stats[p?p.ref:ref]:null;
if(!p&& !cs)return null;
var nm=function(id){var v=pview(id);return v?{id:id,name:v.name,short:v.short,role:v.role}:{id:id,name:id,short:id};};
var bat=[],bowl=[];
if(cs){
Object.keys(cs.bat).forEach(function(id){var Q=cs.bat[id],o=nm(id);o.runs=Q[0];o.inns=Q[1];o.avg=Q[2]?round1(Q[0]/Q[2]):null;o.sr=Q[3]?round1(Q[0]*100/Q[3]):null;o.fours=Q[4];o.sixes=Q[5];o.hs=Q[6];bat.push(o);});
Object.keys(cs.bowl).forEach(function(id){var Q=cs.bowl[id],o=nm(id);o.wkts=Q[0];o.overs=Math.floor(Q[1]/6)+'.'+(Q[1]%6);o.avg=Q[0]?round1(Q[2]/Q[0]):null;o.econ=Q[1]?round2(Q[2]*6/Q[1]):null;o.best=Q[3]+'/'+Q[4];if(Q[1])bowl.push(o);});
}
bat.sort(function(a,b){return b.runs-a.runs||(a.id<b.id? -1:1);});
bowl.sort(function(a,b){return b.wkts-a.wkts||(a.econ||99)-(b.econ||99)||(a.id<b.id? -1:1);});
return{ref:p?p.ref:ref,team:p?p.name:(teamInfo(ref)||{}).name,season:mgr.season,matches:cs?cs.m:0,bat:bat,bowl:bowl};
}
function historyView(mgr,ref){
need(mgr);
var L=legOf(mgr),b=L.sides[ref];
if(!b)return null;
var t=teamInfo(ref)||{},w=W0(),T=TUNE.legacy;
var nm=function(id){var v=pview(id);return v?{id:id,name:v.name,short:v.short,retired:v.status==='retired'}:{id:id,name:id,short:id,retired:true};};
var bat=Object.keys(b.bat).map(function(id){var x=b.bat[id],o=nm(id);o.runs=x[0];o.inns=x[1];o.avg=x[2]?round1(x[0]/x[2]):null;o.hs=x[3]+(x[4]?'*':'');return o;})
.sort(function(a,c){return c.runs-a.runs||(a.id<c.id? -1:1);});
var bowl=Object.keys(b.bowl).map(function(id){var x=b.bowl[id],o=nm(id);o.wkts=x[0];o.overs=Math.floor(x[1]/6)+'.'+(x[1]%6);o.avg=x[0]?round1(x[2]/x[0]):null;o.best=x[3]+'/'+x[4];return o;})
.sort(function(a,c){return c.wkts-a.wkts||(a.id<c.id? -1:1);});
var legends=[],seen={};
bat.concat(bowl).forEach(function(o){
if(seen[o.id]|| !o.retired)return;
var bb=b.bat[o.id],ww=b.bowl[o.id];
if((bb&&bb[0]>=T.legend.runs)||(ww&&ww[0]>=T.legend.wkts)){seen[o.id]=1;legends.push({id:o.id,name:o.name,runs:bb?bb[0]:0,wkts:ww?ww[0]:0});}
});
var caps=Object.keys(b.caps).filter(function(id){return b.caps[id]>=T.captain;}).map(function(id){var o=nm(id);o.matches=b.caps[id];return o;})
.sort(function(a,c){return c.matches-a.matches||(a.id<c.id? -1:1);});
var riv=Object.keys(b.h2h).map(function(o){var h=b.h2h[o];return{ref:o,team:(teamInfo(o)||{}).name||o,w:h[0],l:h[1],d:h[2],t:h[3],played:h[0]+h[1]+h[2]+h[3]};})
.sort(function(a,c){return c.played-a.played||(a.ref<c.ref? -1:1);});
return{ref:ref,team:t.name,seasons:b.seasons.slice(),m:b.m,w:b.w,l:b.l,d:b.d,t:b.t,

stand:b.stand?clone(b.stand):null,fans:typeof b.fans==='number'?b.fans:null,fansWord:typeof b.fans==='number'?fansWord(b.fans):null,
ups:b.ups|0,downs:b.downs|0,
honours:mgr.trophies.filter(function(x){return x.team===ref;}).map(function(x){return{season:x.season,name:x.name,comp:x.comp};}),
records:{runs:bat.slice(0,5),wkts:bowl.slice(0,5),hs:b.hs?clone(b.hs):null,best:b.best?clone(b.best):null},
legends:legends,captains:caps,rivalries:riv,derby:derbyHistory(mgr,ref)||riv[0]||null};
}


















function DBW(){return MD().DERBY||{};}
var DPAIR=null,DPERS=['mind','old','money','copy'];

function derbyTable(){
if(DPAIR)return DPAIR;
var D=DBW(),out={};
if(!D.dom)return out;
var put=function(a,b,name){out[a]={ref:b,name:name};out[b]={ref:a,name:name};};
for(var code in D.dom)if(has(D.dom,code))D.dom[code].forEach(function(x){put('dom:'+code+'-'+x[0],'dom:'+code+'-'+x[1],x[2]);});
(D.clubs||[]).forEach(function(x){put('club:'+x[0],'club:'+x[1],x[2]);});
(D.franchises||[]).forEach(function(x){put('tpl:'+x[0],'tpl:'+x[1],x[2]);});
var N=D.nations||{},C=D.classic||{};
for(var c in N)if(has(N,c))out['nat:'+c]={ref:'nat:'+N[c],name:C[[c,N[c]].sort().join('|')]||'THE OLD RIVALS'};
return(DPAIR=out);
}

function derbyOf(ref){var d=derbyTable()[String(ref||'')];return d&&teamInfo(d.ref)?d:null;}

function derbyOfPair(a,b){var x=derbyOf(a),y=derbyOf(b);return x&&x.ref===b?x:y&&y.ref===a?y:null;}


function derbyFxOk(fx){return!(fx&&((fx.ev!==undefined&&fx.ev!==null)|| /^ev:/.test(String(fx.k||''))));}
function pairKey(a,b){return a<b?a+'|'+b:b+'|'+a;}
function dbOf(mgr){if(!isObj(mgr.derby))mgr.derby={v:1,log:{},press:{},war:{},ap:{},nc:{},poach:{}};return mgr.derby;}

function fixDerby(d){
if(!isObj(d))return null;
d.v=1;
if(!isObj(d.log))d.log={};
for(var k in d.log)if(has(d.log,k)){if(!Array.isArray(d.log[k]))delete d.log[k];else if(d.log[k].some(function(e){return!Array.isArray(e)||e.length<4;}))d.log[k]=d.log[k].filter(function(e){return Array.isArray(e)&&e.length>=4;});}
['press','war','ap','nc','poach'].forEach(function(x){if(!isObj(d[x]))d[x]={};});
if(d.old!==undefined){if(!isObj(d.old))delete d.old;else for(var q in d.old)if(has(d.old,q)&& !(Array.isArray(d.old[q])&&d.old[q].length===3))delete d.old[q];}
if(d.cl!==undefined&& !(isObj(d.cl)&&num(d.cl.s,null)!==null&&num(d.cl.k,null)!==null))delete d.cl;
return d;
}
var NUM_W=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen',
'seventeen','eighteen','nineteen'],TENS_W=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function numWord(n){n=Math.max(0,Math.round(num(n,0)));return n<20?NUM_W[n]:n<100?TENS_W[Math.floor(n/10)]+(n%10?'-'+NUM_W[n%10]:''):String(n);}
function capWord(s){s=String(s||'');return s.charAt(0).toUpperCase()+s.slice(1);}

function sayName(n){
return String(n||'').split(' ').map(function(w,i){
if(/\d/.test(w)||(w.length<=2&&w!=='OF'))return w;
if(w==='THE'||((w==='AND'||w==='OF')&&i>0))return w.toLowerCase();
return w.toLowerCase().split('-').map(capWord).join('-');
}).join(' ');
}

function marginCode(tx){
var s=String(tx||''),m= /won by an innings and (\d+) runs?/i.exec(s);
if(m)return'i'+m[1];
m= /won by (\d+) (run|wicket)s?/i.exec(s);
if(m)return m[1]+(m[2].toLowerCase()==='run'?'r':'w');
return/won the (\w+ )?super over/i.test(s)?'so':'';
}

function marginWords(c){
var m= /^(i?)(\d+)([rw]?)$/.exec(String(c||''));
if(!m)return c==='so'?'the Super Over':'';
if(m[1])return'an innings and '+m[2];
return m[2]+' '+(m[3]==='w'?(m[2]==='1'?'wicket':'wickets'):(m[2]==='1'?'run':'runs'));
}
function marginOf(tx){return marginWords(marginCode(tx));}

function derbyFollowed(mgr,a,b){
if(postFor(mgr,a)||postFor(mgr,b))return true;
var nd=derbyOf('nat:'+mgr.nation);
return!!nd&&pairKey(a,b)===pairKey('nat:'+mgr.nation,nd.ref);
}


function derbyTrim(D,key,n){
var L=D.log[key];
if(!Array.isArray(L)||L.length<=n)return;
var O=isObj(D.old)?D.old:(D.old={}),o=Array.isArray(O[key])?O[key]:(O[key]=[0,0,0]);
L.splice(0,L.length-n).forEach(function(e){var i=e[1]===0||e[1]===1?e[1]:2;o[i]=(o[i]|0)+1;});
if(!L.length)delete D.log[key];
}


function derbyLog(mgr,fx,res){
if(!fx|| !res|| !fx.a|| !fx.b|| !derbyFxOk(fx)|| !derbyOfPair(fx.a,fx.b)|| !derbyFollowed(mgr,fx.a,fx.b))return;
var key=pairKey(fx.a,fx.b),first=key.split('|')[0],D=dbOf(mgr),L=D.log[key]||(D.log[key]=[]),c=mgr.cur&&mgr.cur.comps?mgr.cur.comps[fx.comp]:null;
var w=res.w===first?0:res.w?1:2,h=fx.neutral?2:(fx.home||fx.a)===first?0:1;
var k=c?(c.compId==='nt20'?'t20':c.compId==='fc'?'fc':c.compId==='spl'?'spl':c.compId==='tpl'?'tpl':'int'):'int';
L.push([mgr.season,w,h,fx.ko?k+':'+fx.ko:k,marginCode(res.tx),res.my?1:0]);
derbyTrim(D,key,TUNE.derby.log);
}


function derbyMatches(mgr,mine,opp){
var key=pairKey(mine,opp),L=mgr.derby&&mgr.derby.log?mgr.derby.log[key]:null,meFirst=key.split('|')[0]===mine;
return(L||[]).map(function(e){return{s:e[0],r:e[1]===2?'D':(e[1]===0)===meFirst?'W':'L',home:e[2]===2?null:(e[2]===0)===meFirst,k:e[3],m:marginWords(e[4]),me: !!e[5]};});
}

function derbyBooks(mine,opp){
var h=hash('books:'+pairKey(mine,opp)),club=String(mine).indexOf('club:')===0,nat=String(mine).indexOf('nat:')===0;
var p=(club?140:nat?70:60)+h%(club?120:60),a=teamInfo(mine)||{},b=teamInfo(opp)||{};
var edge=clamp((num(a.strength,0.5)-num(b.strength,0.5))*0.4,-0.15,0.15),d=Math.round(p*(0.08+((h>>>8)%10)/100));
var w=Math.round((p-d)*(0.5+edge+(((h>>>12)%11)-5)/100));
return{p:p,w:w,l:p-d-w,d:d};
}

function derbyAll(mgr,mine,opp){
var B=derbyBooks(mine,opp),key=pairKey(mine,opp),o=mgr.derby&&isObj(mgr.derby.old)?mgr.derby.old[key]:null;
if(Array.isArray(o)){var me=key.split('|')[0]===mine?0:1,ow=num(o[me],0),ol=num(o[1-me],0),od=num(o[2],0);B.p+=ow+ol+od;B.w+=ow;B.l+=ol;B.d+=od;}
derbyMatches(mgr,mine,opp).forEach(function(x){B.p++;if(x.r==='W')B.w++;else if(x.r==='L')B.l++;else B.d++;});
return B;
}

function derbyUnder(mgr,mine,opp){
var b=legOf(mgr).sides[mine],h=b&&isObj(b.h2h)&&Array.isArray(b.h2h[opp])?b.h2h[opp]:[0,0,0,0];
return{w:h[0]|0,l:h[1]|0,d:h[2]|0,t:h[3]|0,p:(h[0]|0)+(h[1]|0)+(h[2]|0)+(h[3]|0)};
}

function derbySeasonRec(mgr,mine,opp,s){
var o={w:0,l:0,d:0};
derbyMatches(mgr,mine,opp).forEach(function(x){if(x.s===s)o[x.r==='W'?'w':x.r==='L'?'l':'d']++;});
return o;
}


function derbyRights(mgr,mine,opp){
var X=derbyMatches(mgr,mine,opp),s=X.length?X[X.length-1].s:null,r=s!==null?derbySeasonRec(mgr,mine,opp,s):null;
return r&&r.w+r.l+r.d?{who:r.w>r.l?'yours':r.l>r.w?'theirs':'shared',s:s}:null;
}


function derbyFacts(mgr,mine,opp,o){
o=o||{};
var W=DBW(),L=W.lines||{},Sh=W.short||{},X=derbyMatches(mgr,mine,opp),s=mgr.season,out=[],oi=teamInfo(opp)||{};
var add=function(k,v,prio){
v.opp=oi.name;v.OPP=upper(oi.short||oi.name);
var t=line(L[k],v,mgr.id+':dbf:'+k+':'+s+':'+(o.key||''));
if(t)out.push({k:k,line:t,short:Sh[k]?fill(Sh[k],v):null,prio:prio});
};
var nv=function(n){return{n:numWord(n),Nw:capWord(numWord(n)),N:String(n)};};

if(!o.neutral&&typeof o.home==='boolean'){
var at=X.filter(function(x){return x.home===o.home;}),v=0;
for(var i=at.length-1;i>=0&&at[i].r!==(o.home?'L':'W');i--)v++;
if(v>=2)add(o.home?'here':'away',nv(v),v>=3?1:4);
}

var sw=0,sl=0;
for(var j=X.length-1;j>=0&&X[j].r==='W';j--)sw++;
for(var j2=X.length-1;j2>=0&&X[j2].r==='L';j2--)sl++;
if(sw>=2)add('streakUs',nv(sw),sw>=3?2:5);
if(sl>=2)add('streakThem',nv(sl),sl>=3?2:5);

var S=X.filter(function(x){return x.s===s;}),sr=derbySeasonRec(mgr,mine,opp,s);
if(S.length===1&&S[0].r!=='D'&&S[0].m)add(S[0].r==='W'?'firstUs':'firstThem',{m:S[0].m,M:upper(S[0].m)},3);
else if(S.length>=2&&sr.w===sr.l&&sr.w>0)add('level',{},3);

var last=X.length?X[X.length-1]:null,gap=String(mine).indexOf('nat:')===0?Math.max(1,TUNE.derby.classic):1;
if(last&&last.s>=s-gap&&(last.r==='D'||last.m))add(last.r==='W'?'lastWon':last.r==='L'?'lastLost':'lastDrawn',{m:last.m,M:upper(last.m)},6);
if(!derbyUnder(mgr,mine,opp).p)add('fresh',{},7);
var B=derbyAll(mgr,mine,opp);
add('books',{p:String(B.p),w:String(B.w),l:String(B.l),P:String(B.p),W:String(B.w),L:String(B.l)},9);
out.sort(function(a,b){return a.prio-b.prio;});
return out;
}

function rivalCoach(mgr,ref){
var d=derbyOf(ref);
if(!d)return null;
var c=null;
if(kindOf(d.ref)==='national'){
var D=dbOf(mgr),code=d.ref.slice(4);
c=D.nc[code];
if(!isObj(c)|| !c.name)c=D.nc[code]={name:inventName(rngFor(mgr.id+':nc:'+code),usedNames(mgr))||'D. Fennimore',since:mgr.season};
}else c=marketOf(mgr).coaches[d.ref]||null;
if(!c|| !c.name)return{ref:d.ref,vacant:true,name:null,persona:null};
var p=DPERS[hash('rival:'+nameKey(c.name))%DPERS.length],P=(DBW().personas||{})[p]||{};
return{ref:d.ref,name:c.name,persona:p,personaName:P.name||upper(p),line:P.line||'',since:c.since||null,vacant:false};
}
function coachView(co){return co&& !co.vacant?{name:co.name,persona:co.persona,personaName:co.personaName,line:co.line}:null;}



function oppCoach(mgr,ref){
if(!mgr|| !ref)return null;
var c=null;
try{
var mk=isObj(mgr.market)&&isObj(mgr.market.coaches)?mgr.market.coaches:null;
c=mk&&isObj(mk[ref])&&mk[ref].name?mk[ref]:null;
if(!c&&kindOf(ref)==='national'&&isObj(mgr.derby)&&isObj(mgr.derby.nc)){var n=mgr.derby.nc[String(ref).slice(4)];c=isObj(n)&&n.name?n:null;}
}catch(e){c=null;}
if(!c)return null;
var p=DPERS[hash('rival:'+nameKey(c.name))%DPERS.length],P=(DBW().personas||{})[p]||{};
return{name:c.name,persona:p,personaName:P.name||upper(p),line:P.line||''};
}
function pressKey(mgr,fxKey){return's'+mgr.season+':'+fxKey;}

function derbyFix(mgr,mine,opp,fx){
var d=derbyOf(mine);
if(!d||d.ref!==opp|| !derbyFxOk(fx))return null;
var neutral= !!fx.neutral,home=(fx.home||fx.a)===mine,facts=derbyFacts(mgr,mine,opp,{home:neutral?null:home,neutral:neutral,key:fx.k});
var P=mgr.derby&&mgr.derby.press?mgr.derby.press[pressKey(mgr,fx.k)]:null,A=DBW().answer||{},pv=P&&P.pid?pview(P.pid):null;

return{name:d.name,say:sayName(d.name),ref:opp,team:(teamInfo(opp)||{}).name,facts:facts.filter(function(f){return f.k!=='books';}).slice(0,2).map(function(f){return{k:f.k,line:f.line,short:f.short};}),
line:facts[0]?facts[0].line:null,short:facts[0]?facts[0].short:null,under:derbyUnder(mgr,mine,opp),all:derbyAll(mgr,mine,opp),
season:derbySeasonRec(mgr,mine,opp,mgr.season),rights:derbyRights(mgr,mine,opp),coach:coachView(rivalCoach(mgr,mine)),
press:P&& !P.none?{quote:P.t,by:P.by,answer:P.a||null,said:P.a?(A.said||{})[P.a]||null:null,barb:pv?pv.name:null}:null};
}


function derbyEve(mgr,fx){
if(!fx||fx.kind==='auction'|| !fx.a|| !fx.b|| !derbyFxOk(fx))return;
var mine=postFor(mgr,fx.a)?fx.a:fx.b,opp=mine===fx.a?fx.b:fx.a,p=postFor(mgr,mine),d=derbyOf(mine);
if(!p||p.auto|| !d||d.ref!==opp)return;
var D=dbOf(mgr),key=pressKey(mgr,fx.k);
if(D.press[key])return;
var co=rivalCoach(mgr,mine),W=DBW(),oi=teamInfo(opp)||{};
if(!co||co.vacant){D.press[key]={none:1};return;}

var pid=null;
if(moodPost(p)){var xi=xiFor(mgr,mine,formatKey(p,fx.f))||[];pid=xi.length?xi[hash(mgr.id+':barb:'+key)%Math.min(6,xi.length)]:null;}
var pv=pid?pview(pid):null,pool=(W.press||{})[co.persona]||[],vars={player:co.persona==='mind'&&pv?pv.short||pv.name:null,coach:mgr.short,team:p.name};

var t=null,barb=false,at0=hash(mgr.id+':press:'+key)%Math.max(1,pool.length);
for(var i=0;i<pool.length&& !t;i++){var tpl=pool[(at0+i)%pool.length];t=fill(tpl,vars);barb= !!t&&tpl.indexOf('{player}')>=0;}
t=t||'"No comment."';
if(barb)moodShift(mgr,pid,TUNE.derby.barb,mine);
D.press[key]={by:co.name,p:co.persona,t:t,pid:barb?pid:null,mine:mine,opp:opp,a:null};
news(mgr,'press',(fill(W.pressNews||'{rival} ({opp}): {quote}',{rival:co.name,opp:oi.name,quote:t})||t)+(barb?' '+(fill(W.barb||'',{player:pv.name})||''):''));
feedPost(mgr,'derby_week',{team:p.name,opp:oi.name});
}


function derbyAnswer(mgr,fxKey,a){
need(mgr);
var D=dbOf(mgr),P=D.press[pressKey(mgr,fxKey)],W=DBW().answer||{};
if(!P||P.none)return{error:'press'};
if(P.a)return{error:'answered'};
if(a!=='quiet'&&a!=='fire'&&a!=='praise')return{error:'what'};
var p=postFor(mgr,P.mine);
if(!p)return{error:'post'};
P.a=a;
if(a==='fire'&&moodPost(p)){
var fx=mgr.cur&&mgr.cur.pending&&mgr.cur.pending.k===fxKey?mgr.cur.pending:null;
(xiFor(mgr,P.mine,formatKey(p,fx?fx.f:formatsOf(p)[0]))||[]).forEach(function(id){moodShift(mgr,id,TUNE.derby.fire,P.mine);});
}
var text=line((W[a]||{}).news,{coach:mgr.short,rival:P.by,opp:(teamInfo(P.opp)||{}).name,team:p.name},mgr.id+':ans:'+fxKey+':'+mgr.season);
if(text)news(mgr,'press',text);
return{ok:true,a:a,said:(W.said||{})[a]||null,text:text||null};
}


function derbyMatch(mgr,fm,side,mine,fx,won,lost,p){
var opp=fm.teams[side==='A'?'B':'A'].ref,d=derbyOf(mine);
if(!d||d.ref!==opp|| !p|| !derbyFxOk(fx))return null;
var T=TUNE.derby,W=DBW(),P=mgr.derby&&mgr.derby.press?mgr.derby.press[pressKey(mgr,fx.k)]:null;
var mult=P&&P.a==='fire'?T.fireK:P&&P.a==='praise'?T.praiseK:1,r=won?1:lost? -1:0,oi=teamInfo(opp)||{},mi=teamInfo(mine)||{};

var bd=round1(r*T.board*mult);
if(bd){p.board.confidence=clamp(round1(p.board.confidence+bd),0,100);p.board.statement=boardLine(p.board.confidence,bd);}

var fans=null;
if(hasDyn(p)){
var b0=sideBook(mgr,mine),f0=fansOf(mgr,mine),fd=Math.round(r*T.fans*mult);
b0.fans=clamp(f0+fd,0,100);
fans={before:f0,after:b0.fans,d:b0.fans-f0,word:fansWord(b0.fans),was:fansWord(f0)};
if(fans.word!==fans.was&&fd>0)news(mgr,'fans',line((((PG().news||{}).fans)||{})[fans.word],{team:mi.name},mgr.id+':fans:'+mine+mgr.season+':'+fx.k));
}

var md=moodPost(p)?r*T.mood:0;
if(md)fm.teams[side].players.forEach(function(pl){moodShift(mgr,String(pl.id),md,mine);});

var bk=sideBook(mgr,mine),db=bk.dby||(bk.dby={w:0,l:0,d:0,run:0,best:0,fam:[],s:[]});
db[won?'w':lost?'l':'d']++;
db.run=won?Math.max(0,db.run|0)+1:lost?Math.min(0,db.run|0)-1:0;
db.best=Math.max(db.best|0,db.run);
var res=fm.result||{},m=res.margin||{},mt=marginOf(res.text);
if(won&&mt){
var kind=fx.ko==='final'?'final':m.innings||(m.runs!==undefined&&m.runs>=(fm.format==='TEST'?150:fm.format==='ODI'?100:40))||(m.wickets!==undefined&&m.wickets>=8)?'big'
:(m.runs!==undefined&&m.runs<=5)||(m.wickets!==undefined&&m.wickets<=2)?'close':null;
if(kind){
var v=(kind==='final'?1000:0)+(m.innings?400:m.runs!==undefined?m.runs:num(m.wickets,0)*15)+(kind==='close'?60:0);
var sc=scoresOf(fm).map(function(x){return x.runs+(x.wk>=10?'':'/'+x.wk);}).join(' · ');
(db.fam=Array.isArray(db.fam)?db.fam:[]).push({s:mgr.season,m:mt,sc:sc,k:kind,v:v,f:fm.format});
db.fam.sort(function(a,b){return b.v-a.v||b.s-a.s;});
if(db.fam.length>3)db.fam.length=3;
}
}

var L0=legOf(mgr);
if(won){L0.dbw=(L0.dbw|0)+1;if(T.wins.indexOf(L0.dbw)>=0)milestone(mgr,'derbyWins',null,{n:numWord(L0.dbw),Nw:capWord(numWord(L0.dbw)),coach:mgr.short});}

var rk=won?'won':lost?'lost':'drawn',text=freshLine(mgr,'n:dbr:'+rk,(W.result||{})[rk],{team:mi.name,opp:oi.name},mgr.id+':dbr:'+mgr.season+':'+fx.k)||'';
news(mgr,'derby',sayName(d.name).replace(/^the /,'The ')+': '+text);
feedPost(mgr,'derby_'+rk,{team:mi.name,opp:oi.name,coach:mgr.short});
var se=derbySeasonRec(mgr,mine,opp,mgr.season);
return{name:d.name,say:sayName(d.name),ref:opp,team:oi.name,won:won,lost:lost,drawn: !won&& !lost,line:text,
rights:derbyRights(mgr,mine,opp),season:se,under:derbyUnder(mgr,mine,opp),fans:fans,board:bd,mood:md,press:P&&P.a?P.a:null};
}

function derbyObjective(mgr,p){
var d=derbyOf(p.ref),cur=mgr.cur;
if(!d|| !cur|| !Array.isArray(cur.fx))return null;
var any=cur.fx.some(function(f){return!f.res&&((f.a===p.ref&&f.b===d.ref)||(f.b===p.ref&&f.a===d.ref));});
return any?{opp:(teamInfo(d.ref)||{}).name}:null;
}


function derbySeason(mgr,p){
var d=derbyOf(p.ref);
if(!d)return null;
var r=derbySeasonRec(mgr,p.ref,d.ref,mgr.season),oi=teamInfo(d.ref)||{},n=r.w+r.l+r.d;
var who= !n?null:r.w>r.l?'yours':r.l>r.w?'theirs':'shared',held=null;


if(!n&&kindOf(d.ref)==='national'){
var X0=derbyMatches(mgr,p.ref,d.ref),lm=X0.length?X0[X0.length-1]:null,rt=lm&&lm.s===mgr.season-1?derbyRights(mgr,p.ref,d.ref):null;
if(rt&&X0.some(function(x){return x.s===lm.s&&x.me;}))held=rt.who;
}
if((who||held)==='yours'){
var L0=legOf(mgr),db=sideBook(mgr,p.ref).dby||(sideBook(mgr,p.ref).dby={w:0,l:0,d:0,run:0,best:0,fam:[],s:[]});
L0.dbs=(L0.dbs|0)+1;
if(!Array.isArray(db.s))db.s=[];
if(db.s.indexOf(mgr.season)<0)db.s.push(mgr.season);
}
return{name:d.name,say:sayName(d.name),ref:d.ref,team:oi.name,w:r.w,l:r.l,d:r.d,rights:who||held,held: !who&& !!held};
}


function derbyHistory(mgr,ref){
var d=derbyOf(ref);
if(!d)return null;
var b=legOf(mgr).sides[ref],db=b&&isObj(b.dby)?b.dby:null,u=derbyUnder(mgr,ref,d.ref);
return{ref:d.ref,team:(teamInfo(d.ref)||{}).name,name:d.name,say:sayName(d.name),w:u.w,l:u.l,d:u.d,t:u.t,played:u.p,
all:derbyAll(mgr,ref,d.ref),rights:derbyRights(mgr,ref,d.ref),run:db?db.run|0:0,best:db?db.best|0:0,
seasons:db&&Array.isArray(db.s)?db.s.slice():[],famous:db&&Array.isArray(db.fam)?db.fam.map(clone):[],coach:coachView(rivalCoach(mgr,ref))};
}

function derbyStart(mgr,mine,opp,fx){
var v=derbyFix(mgr,mine,opp,fx);
if(!v)return null;
var X=derbyMatches(mgr,mine,opp),home= !fx.neutral&&(fx.home||fx.a)===mine,vis=0,sw=0,sl=0,i;
if(!fx.neutral){var at=X.filter(function(x){return x.home===home;});for(i=at.length-1;i>=0&&at[i].r!==(home?'L':'W');i--)vis++;}
for(i=X.length-1;i>=0&&X[i].r==='W';i--)sw++;
for(i=X.length-1;i>=0&&X[i].r==='L';i--)sl++;
var mi=teamInfo(mine)||{},oi=teamInfo(opp)||{};
return{name:v.name,say:v.say,team:mi.name,opp:v.team,teamS:mi.short||mi.name,oppS:oi.short||oi.name,line:v.line,short:v.short,
here:vis>=2?{n:vis,who:home?'opp':'team'}:null,streak:sw>=2?{n:sw,who:'team'}:sl>=2?{n:sl,who:'opp'}:null,

calm:(DBW().calm||[]).indexOf(pairKey(mine,opp))>=0};
}




function warCheck(mgr,p,id,v,fee,from,o){
var D=dbOf(mgr),W=DBW().war||{},T=TUNE.derby.war,wr=D.war[id];
if(!fee|| !p)return null;
if(wr&&wr.s!==mgr.season){delete D.war[id];wr=null;}
if(wr&&wr.st==='lost'&&from===wr.by)return{done:{error:'rival'}};
if(wr&&wr.st!=='open')return null;
var d=derbyOf(p.ref);
if(!wr){
if(!d||d.ref===from||kindOf(d.ref)!==p.kind||rosterOf(d.ref).length>=TUNE.squad.max)return null;
var co=rivalCoach(mgr,p.ref);
if(!co||co.vacant||worthOf(v)<squadRating(d.ref)-T.gap)return null;
var rng=rngFor(mgr.id+':war:'+mgr.season+':'+id);
if(rng()>=num(T.chance[co.persona],0)){D.war[id]={s:mgr.season,st:'none'};return null;}
var rf=Math.round(fee*num(T.k[co.persona],1.2)/500)*500,ours=Math.max(rf+500,Math.round(rf*T.over/500)*500);
wr=D.war[id]={s:mgr.season,ref:p.ref,by:d.ref,coach:co.name,p:co.persona,fee:rf,ours:ours,base:fee,st:'open',bl:co.persona==='mind'&&rng()<T.bluff?1:0};
news(mgr,'war',line(W.open,{opp:(teamInfo(d.ref)||{}).name,rival:co.name,player:v.name,fee:money(rf)},mgr.id+':war:'+id+mgr.season));
}
var oi=teamInfo(wr.by)||{},vars={opp:oi.name,rival:wr.coach,player:v.name,team:p.name,fee:money(wr.fee),extra:money(wr.ours-wr.base)};
if(o&&o.war==='outbid')return{fee:wr.ours,war:wr};
if(o&&o.war==='walk'){
var goes= !wr.bl&&rosterOf(wr.by).length<TUNE.squad.max&&moveTo(id,wr.by);
wr.st=goes?'lost':'bluff';
var tx=line(goes?W.lost:W.bluffWalk,vars,mgr.id+':warw:'+id+mgr.season);
news(mgr,'war',tx);
if(goes)feedPost(mgr,'war_lost',{opp:oi.name,player:v.short||v.name,pron:v});
return{done:{ok:false,walked:true,lost:goes,bluff: !goes,text:tx,to:goes?wr.by:null}};
}
return{done:{war:warView(mgr,p,id,wr)}};
}

function warView(mgr,p,id,wr){
var v=pview(id),oi=teamInfo(wr.by)||{},P=(DBW().personas||{})[wr.p]||{};
return{id:id,name:v?v.name:id,short:v?v.short:id,ref:p.ref,by:wr.by,team:oi.name,coach:wr.coach,persona:wr.p,personaName:P.name||null,
fee:wr.fee,feeText:money(wr.fee),ours:wr.ours,oursText:money(wr.ours),base:wr.base,baseText:money(wr.base),fund:p.budget.fund,can:wr.ours<=p.budget.fund};
}

function warWon(mgr,p,id,wr){
var v=pview(id),oi=teamInfo(wr.by)||{},W=DBW().war||{};
wr.st='won';
news(mgr,'war',line(wr.bl?W.bluffWon:W.won,{opp:oi.name,rival:wr.coach,player:v?v.name:id,team:p.name,extra:money(wr.ours-wr.base)},mgr.id+':warok:'+id+mgr.season));
feedPost(mgr,'war_won',{opp:oi.name,player:v?v.short||v.name:id,pron:v});
}



function derbyPoach(mgr,p,fx){
if(!asksPost(p)|| !mgr.cur)return null;
var T=TUNE.derby.poach,D=dbOf(mgr),cs=mgr.cur.stats&&mgr.cur.stats[p.ref];
if(num(D.poach.s,0)===mgr.season|| !cs||cs.m<T.after)return null;
var d=derbyOf(p.ref),co=d?rivalCoach(mgr,p.ref):null;
if(!d|| !co||co.vacant||kindOf(d.ref)!==p.kind||rosterOf(d.ref).length>=TUNE.squad.max)return null;
if(rngFor(mgr.id+':poach:'+mgr.season+':'+fx.k)()>=num(T.chance[co.persona],0))return null;
var best=null,bv= -Infinity,ms=mgr.mor&&isObj(mgr.mor.p)?mgr.mor.p:{};
rosterOf(p.ref).forEach(function(id){
var v=pview(id),J=ms[id];
if(!v||worthOf(v)<T.minWorth||homegrown(mgr,id,p.ref)||injury(mgr,id)||(J&&(J.ask||J.prom||J.go))||D.ap[id])return;
var sc=worthOf(v)+(TUNE.mor.start-moodNum(mgr,id))*0.6;
if(sc>bv||(sc===bv&&id<best)){bv=sc;best=id;}
});
if(!best)return null;
var v=pview(best),mood=moodNum(mgr,best),W=DBW().poach||{},oi=teamInfo(d.ref)||{};
var fee=Math.round(feeFor(v,p.kind)*(p.kind==='club'?0.25:1)*num(T.fee[co.persona],1)/500)*500;
var out=mood>=T.no?'no':mood>=T.head?'head':'go',vars={opp:oi.name,rival:co.name,player:v.name,fee:money(fee)};
D.poach={s:mgr.season,id:best,by:d.ref,out:out};
if(out==='no')moodShift(mgr,best,T.noMood,p.ref);
else if(out==='head')moodShift(mgr,best,T.headMood,p.ref);
else D.ap[best]={s:mgr.season,by:d.ref,fee:fee,ref:p.ref,coach:co.name};
var text=line(W[out],vars,mgr.id+':poach:'+best+mgr.season);
news(mgr,'poach',text);
if(out==='no')feedPost(mgr,'poach_no',{opp:oi.name,player:v.short||v.name,pron:v});
return{id:best,name:v.name,k:'approach',out:out,text:text};
}

function derbyApproaches(mgr){
var D=mgr.derby,out=[];
if(!D|| !isObj(D.ap))return out;
Object.keys(D.ap).sort().forEach(function(id){
var A=D.ap[id],p=A?postFor(mgr,A.ref):null,v=p&&rosterOf(A.ref).indexOf(id)>=0?pview(id):null;
if(!v||A.s!==mgr.season)return;
out.push({id:id,name:v.name,short:v.short,ref:A.ref,team:p.name,by:A.by,byName:(teamInfo(A.by)||{}).name,coach:A.coach||null,fee:A.fee,feeText:money(A.fee),
canSell:rosterOf(A.ref).length>TUNE.squad.min&&rosterOf(A.by).length<TUNE.squad.max});
});
return out;
}


function derbyApproach(mgr,id,what){
need(mgr);
var D=dbOf(mgr),A=D.ap[id],p=A?postFor(mgr,A.ref):null,W=DBW().poach||{};
if(!A|| !p||A.s!==mgr.season||rosterOf(A.ref).indexOf(id)<0)return{error:'approach'};
var v=pview(id),oi=teamInfo(A.by)||{},vars={opp:oi.name,rival:A.coach||'',player:v?v.name:id,fee:money(A.fee)},text;
if(what==='keep'){
delete D.ap[id];
moodShift(mgr,id,TUNE.derby.poach.keepMood,A.ref);
text=line(W.keep,vars,mgr.id+':keep:'+id+mgr.season);
news(mgr,'poach',text);
return{ok:true,text:text};
}
if(what!=='sell')return{error:'what'};
if(rosterOf(A.ref).length<=TUNE.squad.min)return{error:'min'};
if(rosterOf(A.by).length>=TUNE.squad.max)return{error:'full'};
if(!moveTo(id,A.by))return{error:'world'};
if(hasDyn(p))finIn(mgr,p,'sales',A.fee);else p.budget.fund+=A.fee;
leftUs(mgr,A.ref,id);
charterCall('sold',mgr,id,A.ref);
text=line(W.sell,vars,mgr.id+':sell:'+id+mgr.season);
news(mgr,'release',text);
feedPost(mgr,'poach_go',{opp:oi.name,player:v?v.short||v.name:id,pron:v});
return{ok:true,text:text,fee:A.fee,feeText:money(A.fee),to:A.by};
}


function derbySeasonEnd(mgr){
var D=mgr.derby,gone=[],W=DBW().poach||{};
if(!isObj(D))return gone;
Object.keys(D.ap||{}).sort().forEach(function(id){
var A=D.ap[id],p=A?postFor(mgr,A.ref):null;
delete D.ap[id];
if(!p||rosterOf(A.ref).indexOf(id)<0||rosterOf(A.ref).length<=TUNE.squad.min||rosterOf(A.by).length>=TUNE.squad.max)return;
if(!moveTo(id,A.by))return;
var v=pview(id),half=Math.round(A.fee/2/500)*500;
if(hasDyn(p))finIn(mgr,p,'sales',half);else p.budget.fund+=half;
leftUs(mgr,A.ref,id);
gone.push({id:id,why:'rival'});
news(mgr,'unhappy',line(W.gone,{opp:(teamInfo(A.by)||{}).name,player:v?v.name:id,fee:money(half)},mgr.id+':gone:'+id+mgr.season));
});
var keep=function(o,ok){for(var k in o)if(has(o,k)&& !ok(o[k],k))delete o[k];};
keep(D.press||{},function(P,k){return k.indexOf('s'+mgr.season+':')===0;});
keep(D.war||{},function(x){return x&&x.s===mgr.season;});

if(isObj(D.log))Object.keys(D.log).forEach(function(key){var ab=key.split('|');if(!derbyFollowed(mgr,ab[0],ab[1]))derbyTrim(D,key,TUNE.derby.left);});
return gone;
}

function auctionRival(mgr,A,fp){
if(!A|| !fp)return A;
var d=derbyOf(fp.ref),co=d?rivalCoach(mgr,fp.ref):null;
if(co&& !co.vacant&&kindOf(d.ref)==='franchise'){A.rival=d.ref;A.rp=co.persona;}
return A;
}


function aRivalMax(A,li,own){
var C=AC(),lot=A.lots[li],P=A.P[lot.id],T=A.teams[A.rival],X=TUNE.derby.auction;
if(!T|| !P||aBlock(A,A.rival,lot.id,lot.base))return 0;
var v=own>0?own*num(X.own[A.rp],1):aPrice(P.q)*num(X.fresh[A.rp],0);
v=Math.min(v,aLeft(T)-aReserve(T),C.maxShare*T.purse);
return v>=lot.base?Math.floor(v):0;
}

function aRivalLine(A,ev){
var L=A.cur;
if(!L|| !L.rw||ev.team!==A.rival||(ev.t!=='bid'&&ev.t!=='new'))return null;
if(L.hist.filter(function(x){return x[0]===A.rival;}).length!==1)return null;
var ti=teamInfo(ev.team)||{};
return line(((DBW().war||{}).auction),{team:ti.name,price:money(ev.price)},A.seed+':rival:'+ev.n);
}
var derbyApi={

of:function(ref){var d=derbyOf(ref);return d?{ref:d.ref,name:d.name,say:sayName(d.name)}:null;},
pair:function(a,b){var d=derbyOfPair(a,b);return d?{ref:d.ref,name:d.name}:null;},

history:function(mgr,ref){need(mgr);return derbyHistory(mgr,ref);},

coach:function(mgr,ref){need(mgr);return rivalCoach(mgr,ref);},
facts:function(mgr,mine,opp,o){need(mgr);return derbyFacts(mgr,mine,opp,o);},

answer:derbyAnswer,
approaches:function(mgr){need(mgr);return derbyApproaches(mgr);},
approach:derbyApproach,
war:function(mgr,id){need(mgr);var D=mgr.derby,wr=D&&D.war?D.war[id]:null,p=wr&&wr.st==='open'&&wr.s===mgr.season?postFor(mgr,wr.ref):null;return p?warView(mgr,p,id,wr):null;},
TABLE:function(){return clone(derbyTable());}
};














var BK={list:5,career:3,close:11,fresh:10,buys:5,bargain:150,keep:200};
var BK_M=['winR','winW','lossR','lossW','close','hi','lo','chase','def'],BK_P=['hs','bb','ps'],BK_ASC={close:1,lo:1,def:1};
var BK_BIG={winR:1,winW:1,lossR:1,lossW:1};
var BK_FMTS=['T10','T20','ODI','TEST'],BK_WHY={f:'final',j:'first',m:'milestone',p:'academy',h:'honours'};
var BK_STAGE={final:'Final',semi:'Semi-final',sf:'Semi-final',qf:'Quarter-final',eliminator:'Eliminator'};
var BK_ARCH=null,BK_SWEPT={};
function bkArch(){if(BK_ARCH)return BK_ARCH;var S=TC.Saves;return S&&S.archive&&typeof S.archive.put==='function'?S.archive:null;}

function bkId(m){return String(m.id)+'.'+Math.max(0,Math.floor(num(m.createdAt,0))).toString(36);}
function bkKey(mgr,k){return'mgr/'+bkId(mgr)+'/'+k;}
function newBook(mgr,played){
return{v:1,from:{s:mgr.season,m:played|0},n:0,sides:{},run:[0,0,0,0,0,0,0,0],keep:{},cards:[],drop:[],ss:[],
auc:{top:[],barg:[]},cur:{s:mgr.season,rows:[],buys:null}};
}
function bookOf(mgr){if(!isObj(mgr.book)||mgr.book.v!==1)mgr.book=newBook(mgr,mgr.record?mgr.record.m:0);return mgr.book;}
function bkArr(a){return Array.isArray(a)?a.filter(Array.isArray):[];}
function bkRunFix(R){return Array.isArray(R)&&R.length===8&&R.every(function(x){return typeof x==='number';})?R:[0,0,0,0,0,0,0,0];}

function fixBook(b,m){
if(!isObj(b)||b.v!==1)return newBook(m,m.record?m.record.m:0);
var n=newBook(m,0),top=Math.max(0,Math.floor(num(b.n,0)));
n.from=isObj(b.from)?{s:num(b.from.s,m.season),m:num(b.from.m,0)}:n.from;
n.n=top;
n.sides=isObj(b.sides)?b.sides:{};
Object.keys(n.sides).forEach(function(r){
var S=n.sides[r];
if(!isObj(S)){delete n.sides[r];return;}
S.k=kindOf(r);S.c=isObj(S.c)?S.c:{};S.f=isObj(S.f)?S.f:{};S.run=bkRunFix(S.run);
Object.keys(S.c).forEach(function(f){var q=S.c[f];if(!Array.isArray(q)||q.length!==5|| !q.every(function(x){return typeof x==='number';}))delete S.c[f];});
S.sb=isObj(S.sb)?{bat:bkArr(S.sb.bat),bowl:bkArr(S.sb.bowl)}:{bat:[],bowl:[]};
Object.keys(S.f).forEach(function(f){if(!isObj(S.f[f]))delete S.f[f];else Object.keys(S.f[f]).forEach(function(k){S.f[f][k]=bkArr(S.f[f][k]);});});
});
n.run=bkRunFix(b.run);
n.keep={};
if(isObj(b.keep))Object.keys(b.keep).forEach(function(k){var q=b.keep[k];if(Array.isArray(q)&&typeof q[0]==='string'&& +k>0)n.keep[k]=q;});
var ok=function(x){return typeof x==='number'&&x>0&&x<=top;};
n.cards=Array.isArray(b.cards)?b.cards.filter(ok):[];
n.drop=Array.isArray(b.drop)?b.drop.filter(ok):[];
n.ss=bkArr(b.ss);
n.auc=isObj(b.auc)?{top:bkArr(b.auc.top),barg:bkArr(b.auc.barg)}:n.auc;
if(isObj(b.cur)&&Array.isArray(b.cur.rows))n.cur={s:num(b.cur.s,m.season),rows:bkArr(b.cur.rows),buys:isObj(b.cur.buys)?b.cur.buys:null};
return n;
}
function bkSide(B,ref){return B.sides[ref]||(B.sides[ref]={k:kindOf(ref),c:{},f:{},run:[0,0,0,0,0,0,0,0],sb:{bat:[],bowl:[]}});}

function bkBetter(k,a,b){return BK_ASC[k]?a[0]<b[0]||(a[0]===b[0]&&a[1]<b[1]):a[0]>b[0]||(a[0]===b[0]&&a[1]<b[1]);}

function bkOffer(L,k,e,N){
N=N||BK.list;
var i=L.length;
while(i>0&&bkBetter(k,e,L[i-1]))i--;
if(i>=N)return-1;
L.splice(i,0,e);
if(L.length>N)L.length=N;
return i;
}

function bkRun(R,won,n,s){
if(!won){R[0]=0;return;}
if(!R[0]){R[1]=n;R[2]=s;}
R[0]++;
if(R[0]>R[3]){R[3]=R[0];R[4]=R[1];R[5]=n;R[6]=R[2];R[7]=s;}
}
function bkTot(inn){var t=inn.total;return t.runs+(t.allOut?'':'/'+t.wickets+(t.declared?'d':''));}
function bkName(id){var v=pview(id);return v?v.name:String(id);}

function bkCur(mgr,B){
if(B.cur.s===mgr.season)return B.cur;
var A=bkArch();
if(A&&B.cur.rows.length){try{A.put(bkKey(mgr,'s/'+B.cur.s),JSON.stringify({v:1,s:B.cur.s,rows:B.cur.rows}));}catch(e){}}
B.cur={s:mgr.season,rows:[],buys:null};
return B.cur;
}


function bkNeeded(B){
var need={},merged={};
Object.keys(B.keep).forEach(function(k){need[k]=1;});
Object.keys(B.sides).forEach(function(ref){
var S=B.sides[ref];
Object.keys(S.f).forEach(function(f){
Object.keys(S.f[f]).forEach(function(k){
var L=S.f[f][k];
if(L[0])need[L[0][1]]=1;
if(BK_BIG[k]){var M=merged[f+'|'+k]||(merged[f+'|'+k]=[]);L.forEach(function(e){bkOffer(M,k,e,BK.career);});}
});
});
});
Object.keys(merged).forEach(function(q){merged[q].forEach(function(e){need[e[1]]=1;});});
return need;
}

function bkCard(mgr,fm,fx,c,side,n){
var PB=TC.ProBook;
if(!PB||typeof PB.compact!=='function')return null;
try{
var card=PB.compact(null,fm,{fx:{format:fm.format,level:fx.l,compId:c?c.compId:null,stage:fx.stage,ko:fx.ko}},n);
var oi=teamInfo(fm.teams[side==='A'?'B':'A'].ref)||{};
card.id='m'+n;card.s=mgr.season;card.me=side;card.mgr=1;
if(oi.name)card.o=oi.name;
if(c)card.c=compName(mgr,c);
return card;
}catch(e){return null;}
}

function bookMatch(mgr,fm,side,opp,won,lost,drawn,fx,c,p){
var B=bookOf(mgr),A=bkArch();
bkCur(mgr,B);

if(B.drop.length){if(A)B.drop.forEach(function(x){try{A.remove(bkKey(mgr,'c/m'+x));}catch(e){}});B.drop=[];}
var n= ++B.n,s=mgr.season,ref=fm.teams[side].ref,oref=fm.teams[opp].ref,f=fm.format,res=fm.result,m=res.margin||{};
var sc=FMx().scorecard(fm),cid=c?c.compId:String(fx.comp||''),ko=fx.ko||null,S=bkSide(B,ref),F=S.f[f]||(S.f[f]={});
var r=won?'W':lost?'L':drawn?'D':'T';
var mt=marginText(fm,side);
var head=function(v){return[v,n,s,oref,cid,ko];};
var offer=function(k,e){bkOffer(F[k]||(F[k]=[]),k,e);};
var cnt=S.c[f]||(S.c[f]=[0,0,0,0,0]);
cnt[0]++;cnt[won?1:lost?2:drawn?3:4]++;
if(!B.ss.length||B.ss[B.ss.length-1][0]!==s)B.ss.push([s,n]);

var by=mt.replace(/^(won|lost) by /,''),left=m.balls>0?' ('+m.balls+' ball'+(m.balls===1?'':'s')+' left)':'';
if(res.winner&&m.runs!==undefined)offer(won?'winR':'lossR',head((m.innings?1000:0)+m.runs).concat([by]));
if(res.winner&&m.wickets!==undefined)offer(won?'winW':'lossW',head(m.wickets*1000+(m.balls|0)).concat([by+left]));
var cl=res.tied?0: !res.winner?null:m.wickets!==undefined?1+(m.wickets-1)*4+(f==='TEST'?0:Math.min(m.balls|0,24)/2)
:m.runs!==undefined&& !m.innings?1+m.runs*(f==='TEST'?0.34:f==='ODI'?0.5:1):null;
if(cl!==null&&cl<=BK.close)offer('close',head(round2(cl)).concat([res.tied&& !res.winner?'tied':mt+left,r]));
var inns=sc.innings||[],last=inns[inns.length-1]||null;
var ours=inns.filter(function(q){return q.battingSide===side;}),theirs=inns.filter(function(q){return q.battingSide===opp;});
ours.forEach(function(q){
var t=q.total,v=t.runs+(10-t.wickets)/100;
offer('hi',head(v).concat([t.text]));
var chased=q===last&&won&&m.wickets!==undefined;
if(!t.declared&&(t.allOut||(f!=='TEST'&&fm.overs&&t.balls>=fm.overs*6&& !chased)))offer('lo',head(v).concat([t.text]));
});
if(won&&m.wickets!==undefined&&last&&last.battingSide===side&&typeof last.target==='number')offer('chase',head(last.target).concat([last.total.text]));
if(won&&m.runs!==undefined&& !m.innings&&last&&last.battingSide===opp&&typeof last.target==='number')offer('def',head(last.target).concat([last.total.text]));

var PB=TC.ProBook;
ours.forEach(function(q){
q.batting.forEach(function(x){if(x.id&&(x.balls||x.runs))offer('hs',head(x.runs+(x.notOut?0.5:0)).concat([x.id,x.short||x.name,x.runs,x.balls|0,x.notOut?1:0]));});
var st=[];
try{st=PB&&typeof PB.stands==='function'?PB.stands(q):[];}catch(e){st=[];}
st.forEach(function(x){if(x.a&&x.b&&x.runs>0)offer('ps',head(x.runs).concat([x.a.id,x.a.short||x.a.name,x.b.id,x.b.short||x.b.name,x.balls|0,x.wicket,x.unbroken?1:0]));});
});
theirs.forEach(function(q){
q.bowling.forEach(function(x){if(x.id&&x.wickets>0)offer('bb',head(x.wickets*1000-x.runs).concat([x.id,x.short||x.name,x.wickets,x.runs,x.balls]));});
});
bkRun(S.run,won,n,s);bkRun(B.run,won,n,s);

var why={},d=mgr.dyn&&isObj(mgr.dyn.products)?mgr.dyn.products:{};
if(ko==='final')why.f=1;
if(p&&p.record.m===1)why.j=1;
if(TUNE.legacy.matches.indexOf(mgr.record.m)>=0)why.m=1;
(fm.teams[side].players||[]).forEach(function(pl){var pr=d[String(pl.id)];if(pr&&pr.debut&&pr.debut.n===n)why.p=1;});
ours.forEach(function(q){q.batting.forEach(function(x){var pr=d[String(x.id)];if(pr&&x.runs>=100&& !pr.h100){pr.h100={season:s,n:n,runs:x.runs,no:x.notOut?1:0,team:ref};why.p=1;}});});
theirs.forEach(function(q){q.bowling.forEach(function(x){var pr=d[String(x.id)];if(pr&&x.wickets>=5&& !pr.w5){pr.w5={season:s,n:n,w:x.wickets,r:x.runs,team:ref};why.p=1;}});});
try{if(TC.ManagerHistory&&TC.ManagerHistory.keepCard(fm))why.h=1;}catch(e){}
var wk=Object.keys(why).join('');
if(wk){
B.keep[n]=[wk,s,ref,oref,cid,ko,f,r,mt];
var ks=Object.keys(B.keep);
if(ks.length>BK.keep)ks.sort(function(a,b){return a-b;}).slice(0,ks.length-BK.keep).forEach(function(k){delete B.keep[k];});
}

var pm=fm.potm,row=[n,mgr.cur?mgr.cur.week|0:0,ref,oref,cid,ko,f,r,mt,ours.map(bkTot).join(' & ')+' v '+theirs.map(bkTot).join(' & ')];
if(isObj(pm)&&(pm.short||pm.name))row.push(String(pm.short||pm.name));
B.cur.rows.push(row);

var need=bkNeeded(B);
if(need[n]&&A){
var card=bkCard(mgr,fm,fx,c,side,n),put=false;
if(card){try{put=A.put(bkKey(mgr,'c/m'+n),JSON.stringify(card))!==false;}catch(e){put=false;}}
if(put)B.cards.push(n);
}
B.cards=B.cards.filter(function(x){if(need[x])return true;B.drop.push(x);return false;});
if(A){try{A.put(bkKey(mgr,'s/'+s),JSON.stringify({v:1,s:s,rows:B.cur.rows}));}catch(e){}}

var recs=[];
if(cnt[0]>=BK.fresh){
BK_M.concat(BK_P).forEach(function(k){
var L=F[k];
if(!L|| !L[0]||L[0][1]!==n)return;
var career=Object.keys(B.sides).every(function(r2){var X=B.sides[r2].f[f]&&B.sides[r2].f[f][k];return r2===ref|| !X|| !X[0]|| !bkBetter(k,X[0],L[0]);});
recs.push({list:k,scope:career?'career':'side',format:f});
});
}
return{id:'m'+n,kept:B.cards.indexOf(n)>=0,records:recs};
}

function bkTop(mgr,ref){
var Q=mgr.cur&&mgr.cur.stats?mgr.cur.stats[ref]:null,bat=null,bowl=null;
if(!Q)return null;
Object.keys(Q.bat).forEach(function(id){var x=Q.bat[id];if(x[0]>0&&(!bat||x[0]>bat[2]))bat=[id,bkName(id),x[0]];});
Object.keys(Q.bowl).forEach(function(id){var x=Q.bowl[id];if(x[0]>0&&(!bowl||x[0]>bowl[2]||(x[0]===bowl[2]&&x[2]<bowl[3])))bowl=[id,bkName(id),x[0],x[2]];});
if(bowl)bowl.length=3;
return{bat:bat,bowl:bowl};
}


function bookSeason(mgr,row){
var B=bookOf(mgr),cs=(mgr.cur&&mgr.cur.stats)||{},s=mgr.season,cur=bkCur(mgr,B),A=bkArch();
Object.keys(cs).forEach(function(ref){
var S=bkSide(B,ref),Q=cs[ref];
Object.keys(Q.bat||{}).forEach(function(id){var x=Q.bat[id];if(x[0]>0)bkOffer(S.sb.bat,'sb',[x[0],s,id,bkName(id),x[1],x[2]]);});
Object.keys(Q.bowl||{}).forEach(function(id){var x=Q.bowl[id];if(x[0]>0)bkOffer(S.sb.bowl,'sb',[x[0]*1000-x[2],s,id,bkName(id),x[0],x[2],x[1]]);});
});

var res={},all=[0,0,0,0,0];
cur.rows.forEach(function(x){var q=res[x[2]]||(res[x[2]]=[0,0,0,0,0]),i={W:1,L:2,D:3,T:4}[x[7]]||4;q[0]++;q[i]++;all[0]++;all[i]++;});
row.res=all;row.sides=res;

var bu=cur.buys;
if(bu&&Array.isArray(bu.list)&&bu.list.length){
var Q=cs[bu.ref]||{bat:{},bowl:{}},prev=B.auc.top.length?B.auc.top[0][0]:0,spend=0,best=null;
var list=bu.list.map(function(x){var bt=Q.bat[x[0]],bw=Q.bowl[x[0]];spend+=x[1];return{id:x[0],name:x[2],price:x[1],priceText:money(x[1]),runs:bt?bt[0]:0,wkts:bw?bw[0]:0};})
.sort(function(a,b){return b.price-a.price||(a.id<b.id? -1:1);});
list.forEach(function(x){
bkOffer(B.auc.top,'top',[x.price,s,x.id,x.name,bu.ref,x.runs,x.wkts]);
var v=x.runs+20*x.wkts;
if(v>=BK.bargain&&(!best||v/Math.max(1,x.price)>best.v))best={v:v/Math.max(1,x.price),x:x};
});
if(best)bkOffer(B.auc.barg,'barg',[round2(best.v*100000),s,best.x.id,best.x.name,bu.ref,best.x.price,best.x.runs,best.x.wkts]);
row.buys={ref:bu.ref,team:(teamInfo(bu.ref)||{}).name||bu.ref,n:list.length,spend:spend,spendText:money(spend),top:list.slice(0,BK.buys),
record:list[0].price>prev?list[0]:null,bargain:best?best.x:null};
}
if(A&&cur.rows.length){try{A.put(bkKey(mgr,'s/'+s),JSON.stringify({v:1,s:s,rows:cur.rows}));}catch(e){}}
}

function bookBuys(mgr,ref,mine){
var B=bookOf(mgr),cur=bkCur(mgr,B);
cur.buys={ref:ref,list:(mine||[]).map(function(x){return[x.id,x.price,x.name];})};
}


function bkComp(cid){
var C=PD().COMPETITIONS[cid];
if(C)return{short:C.short||C.name,name:C.name};
var R=TC.Tourney,d=null;
try{d=R&&typeof R.def==='function'?R.def(cid):null;}catch(e){d=null;}
return d?{short:d.short||d.name,name:d.name}:{short:String(cid||'').toUpperCase(),name:String(cid||'')};
}
function bkPl(id,nm){var v=pview(id);return{id:id,name:v?v.name:nm||String(id),short:v?v.short:nm||String(id),retired: !v||v.status==='retired'};}

function bkRow(k,e,ref,fmt,cards){
var ti=teamInfo(ref)||{},oi=teamInfo(e[3])||{},C=bkComp(e[4]);
var o={list:k,id:'m'+e[1],season:e[2],ref:ref,team:ti.name||ref,oppRef:e[3],opp:oi.name||e[3],comp:C.short,compName:C.name,
stage:e[5]?BK_STAGE[e[5]]||String(e[5]):null,format:fmt,card: !!cards[e[1]]};
if(k==='winR'||k==='lossR'){o.runs=e[0]%1000;o.innings=e[0]>=1000;o.text=e[6];}
else if(k==='winW'||k==='lossW'){o.wickets=Math.floor(e[0]/1000);o.balls=e[0]%1000;o.text=e[6];}
else if(k==='close'){o.text=e[6];o.result=e[7];}
else if(k==='hi'||k==='lo'){o.runs=Math.floor(e[0]);o.text=e[6];}
else if(k==='chase'||k==='def'){o.target=e[0];o.text=e[6];}
else if(k==='hs'){o.player=bkPl(e[6],e[7]);o.runs=e[8];o.balls=e[9];o.notOut= !!e[10];o.text=e[8]+(e[10]?'*':'');}
else if(k==='bb'){o.player=bkPl(e[6],e[7]);o.wickets=e[8];o.runs=e[9];o.balls=e[10];o.text=e[8]+'/'+e[9];}
else if(k==='ps'){o.players=[bkPl(e[6],e[7]),bkPl(e[8],e[9])];o.runs=e[0];o.balls=e[10];o.wicket=e[11];o.unbroken= !!e[12];o.text=e[0]+(e[12]?'*':'');}
return o;
}
function bkRunView(R){
if(!R|| !R[3])return{best:0,current:R?R[0]:0,from:null,to:null};
return{best:R[3],current:R[0],from:{id:'m'+R[4],season:R[6]},to:{id:'m'+R[5],season:R[7]}};
}

function bookView(mgr,o){
need(mgr);
o=o||{};
var B=bookOf(mgr),L=legOf(mgr),all={},cards={};
if(bkArch()&& !BK_SWEPT[bkId(mgr)]){BK_SWEPT[bkId(mgr)]=true;bookSweep(mgr);}
B.cards.forEach(function(x){cards[x]=1;});
Object.keys(B.sides).concat(Object.keys(L.sides)).forEach(function(r){all[r]=1;});
var sides=Object.keys(all).map(function(r){
var lb=L.sides[r],ti=teamInfo(r)||{};
return{ref:r,team:ti.name||r,short:ti.short||'',kind:kindOf(r),m:lb?lb.m:0,w:lb?lb.w:0,l:lb?lb.l:0,d:lb?lb.d:0,t:lb?lb.t:0,
seasons:lb?lb.seasons.slice():[],now: !!postFor(mgr,r)};
}).sort(function(a,b){return KINDS.indexOf(a.kind)-KINDS.indexOf(b.kind)||b.m-a.m||(a.ref<b.ref? -1:1);});
var scoped= !!(o.side||o.kind),refs=sides.filter(function(x){return(!o.side||x.ref===o.side)&&(!o.kind||x.kind===o.kind);}).map(function(x){return x.ref;});
var fc={};
refs.forEach(function(r){var S=B.sides[r];if(S)Object.keys(S.c).forEach(function(f){fc[f]=(fc[f]||0)+S.c[f][0];});});
var fmts=BK_FMTS.filter(function(f){return fc[f];}).map(function(f){return{fmt:f,matches:fc[f]};});
var fmt=o.fmt&&fc[o.fmt]?o.fmt:(fmts.slice().sort(function(a,b){return b.matches-a.matches;})[0]||{}).fmt||null;
var pick=function(k,N){
var out=[];
refs.forEach(function(r){var S=B.sides[r],X=S&&fmt&&S.f[fmt]?S.f[fmt][k]:null;if(X)X.forEach(function(e){out.push({e:e,ref:r});});});
out.sort(function(a,b){return bkBetter(k,a.e,b.e)? -1:bkBetter(k,b.e,a.e)?1:0;});
return out.slice(0,N||BK.list).map(function(x){return bkRow(k,x.e,x.ref,fmt,cards);});
};

var run=null;
if(!scoped)run=B.run;
else refs.forEach(function(r){var S=B.sides[r];if(S&&(!run||S.run[3]>run[3]))run=S.run;});
var matches={winsByRuns:pick('winR'),winsByWickets:pick('winW'),defeatsByRuns:pick('lossR'),defeatsByWickets:pick('lossW'),closest:pick('close'),
highest:pick('hi'),lowest:pick('lo'),chases:pick('chase'),defences:pick('def'),run:bkRunView(run)};

var bat={},bowl={};
refs.forEach(function(r){
var lb=L.sides[r];
if(!lb)return;
Object.keys(lb.bat).forEach(function(id){
var x=lb.bat[id],a=bat[id]||(bat[id]=[0,0,0,0,0,0,0,0]);
a[0]+=x[0];a[1]+=x[1];a[2]+=x[2];if(x[3]>a[3]||(x[3]===a[3]&&x[4])){a[3]=x[3];a[4]=x[4];}
a[5]+=x[5]|0;a[6]+=x[6]|0;a[7]+=x[7]|0;
});
Object.keys(lb.bowl).forEach(function(id){
var x=lb.bowl[id],a=bowl[id]||(bowl[id]=[0,0,0,0,0,0]);
a[0]+=x[0];a[1]+=x[1];a[2]+=x[2];if(x[3]>a[3]||(x[3]===a[3]&&x[4]<a[4])){a[3]=x[3];a[4]=x[4];}
a[5]+=x[5]|0;
});
});
var top=function(map,i){return Object.keys(map).filter(function(id){return map[id][i]>0;}).sort(function(a,b){return map[b][i]-map[a][i]||map[b][0]-map[a][0]||(a<b? -1:1);}).slice(0,BK.list);};
var brow=function(id){var x=bat[id],q=bkPl(id);q.runs=x[0];q.inns=x[1];q.avg=x[2]?round1(x[0]/x[2]):null;q.hs=x[3]+(x[4]?'*':'');q.sixes=x[5];q.hundreds=x[6];q.fifties=x[7];return q;};
var wrow=function(id){var x=bowl[id],q=bkPl(id);q.wkts=x[0];q.overs=Math.floor(x[1]/6)+'.'+(x[1]%6);q.avg=x[0]?round1(x[2]/x[0]):null;q.econ=x[1]?round2(x[2]*6/x[1]):null;q.best=x[3]+'/'+x[4];q.fiveFors=x[5];return q;};
var seasonBest=function(key){
var out=[];
refs.forEach(function(r){var S=B.sides[r];if(S)S.sb[key].forEach(function(e){out.push({e:e,ref:r});});});
out.sort(function(a,b){return bkBetter('sb',a.e,b.e)? -1:bkBetter('sb',b.e,a.e)?1:0;});
return out.slice(0,BK.list).map(function(x){
var e=x.e,q=bkPl(e[2],e[3]);
q.season=e[1];q.ref=x.ref;q.team=(teamInfo(x.ref)||{}).name||x.ref;
if(key==='bat'){q.runs=e[0];q.inns=e[4];q.avg=e[5]?round1(e[0]/e[5]):null;}else{q.wkts=e[4];q.runs=e[5];q.avg=round1(e[5]/e[4]);q.balls=e[6];}
return q;
});
};

var d=mgr.dyn&&isObj(mgr.dyn.products)?mgr.dyn.products:{},prods=[];
Object.keys(d).forEach(function(id){
var pr=d[id];
if(!isObj(pr)||(scoped&&refs.indexOf(pr.ref)<0)|| !(pr.debut||pr.cap||pr.h100||pr.w5))return;
var q=bkPl(id),at=function(x){return x&&x.n?{id:'m'+x.n,card: !!cards[x.n]}:{id:null,card:false};};
q.ref=pr.ref;q.team=(teamInfo(pr.ref)||{}).name||pr.ref;
q.debut=pr.debut?bkExt({season:pr.debut.season,team:(teamInfo(pr.debut.team)||{}).name||null},at(pr.debut)):null;
q.cap=pr.cap?{season:pr.cap.season,format:pr.cap.format}:null;
q.hundred=pr.h100?bkExt({season:pr.h100.season,runs:pr.h100.runs,notOut: !!pr.h100.no},at(pr.h100)):null;
q.fiveFor=pr.w5?bkExt({season:pr.w5.season,wkts:pr.w5.w,runs:pr.w5.r},at(pr.w5)):null;
prods.push(q);
});
prods.sort(function(a,b){return(a.debut?a.debut.season:99)-(b.debut?b.debut.season:99)||(a.id<b.id? -1:1);});
var players={runs:top(bat,0).map(brow),wkts:top(bowl,0).map(wrow),sixes:top(bat,5).map(brow),hundreds:top(bat,6).map(brow),fiveFors:top(bowl,5).map(wrow),
highest:pick('hs'),bowling:pick('bb'),partnerships:pick('ps'),seasonBat:seasonBest('bat'),seasonBowl:seasonBest('bowl'),products:prods};

var prevRec=null,seasons=[];
L.seasons.forEach(function(x){
var jobs=(x.jobs||[]).filter(function(j){return!scoped||refs.indexOf(j.ref)>=0;});
var rec=x.record||{},res=Array.isArray(x.res)?x.res:prevRec?[rec.m-prevRec.m,rec.w-prevRec.w,rec.l-prevRec.l,rec.d-prevRec.d,rec.t-prevRec.t]:null;
prevRec=rec;
if(scoped&& !jobs.length)return;
if(scoped){res=[0,0,0,0,0];refs.forEach(function(r){var q=x.sides&&x.sides[r];if(q)for(var i=0;i<5;i++)res[i]+=q[i];});if(!x.sides)res=null;}
var bu=x.buys&&(!scoped||refs.indexOf(x.buys.ref)>=0)?clone(x.buys):null;
seasons.push({season:x.s,rep:x.rep,results:res?{m:res[0],w:res[1],l:res[2],d:res[3],t:res[4]}:null,
trophies:mgr.trophies.filter(function(t){return t.season===x.s&&(!scoped||refs.indexOf(t.team)>=0);}).map(function(t){return{name:t.name,team:t.teamName,ref:t.team};}),
jobs:jobs.map(function(j){
var tp=j.top||null;
return{ref:j.ref,kind:j.kind,team:j.team,verdict:j.verdict,finishes:(j.finishes||[]).slice(),record:j.rec?clone(j.rec):null,
results:x.sides&&x.sides[j.ref]?{m:x.sides[j.ref][0],w:x.sides[j.ref][1],l:x.sides[j.ref][2],d:x.sides[j.ref][3],t:x.sides[j.ref][4]}:null,
topBat:tp&&tp.bat?bkExt(bkPl(tp.bat[0],tp.bat[1]),{runs:tp.bat[2]}):null,topBowl:tp&&tp.bowl?bkExt(bkPl(tp.bowl[0],tp.bowl[1]),{wkts:tp.bowl[2]}):null};
}),buys:bu});
});
seasons.reverse();
var auc={
records:B.auc.top.filter(function(e){return!scoped||refs.indexOf(e[4])>=0;}).map(function(e){var q=bkPl(e[2],e[3]);q.price=e[0];q.priceText=money(e[0]);q.season=e[1];q.team=(teamInfo(e[4])||{}).name||e[4];q.runs=e[5];q.wkts=e[6];return q;}),
bargains:B.auc.barg.filter(function(e){return!scoped||refs.indexOf(e[4])>=0;}).map(function(e){var q=bkPl(e[2],e[3]);q.value=e[0];q.season=e[1];q.team=(teamInfo(e[4])||{}).name||e[4];q.price=e[5];q.priceText=money(e[5]);q.runs=e[6];q.wkts=e[7];return q;})
};
return{scope:{side:o.side||null,kind:o.kind||null,fmt:fmt},sides:sides,fmts:fmts,from:{season:B.from.s,matches:B.from.m},matchesInBook:B.n,
matches:matches,players:players,seasons:seasons,auction:auc,kept:bkKept(mgr,B,refs,scoped,cards)};
}


function bkKept(mgr,B,refs,scoped,cards){
var at={},career={};
Object.keys(B.sides).forEach(function(ref){
var S=B.sides[ref];
Object.keys(S.f).forEach(function(f){
Object.keys(S.f[f]).forEach(function(k){
var Lk=S.f[f][k],M=BK_BIG[k]?career[f+'|'+k]||(career[f+'|'+k]=[]):null;
Lk.forEach(function(e,i){
if(M)bkOffer(M,k,e,BK.career);
if(!cards[e[1]])return;
var a=at[e[1]]||(at[e[1]]={ref:ref,f:f,e:e,lists:[]});
if(i===0&&a.lists.indexOf(k)<0)a.lists.push(k);
});
});
});
});
Object.keys(career).forEach(function(q){var k=q.split('|')[1];career[q].forEach(function(e){var a=at[e[1]];if(a&&a.lists.indexOf(k)<0)a.lists.push(k);});});
var out=[];
B.cards.forEach(function(n){
var kp=B.keep[n],a=at[n];
var ref=kp?kp[2]:a?a.ref:null;
if(!ref||(scoped&&refs.indexOf(ref)<0))return;
var e=kp?[0,n,kp[1],kp[3],kp[4],kp[5]]:a.e,row=bkRow('kept',e,ref,kp?kp[6]:a.f,cards);
row.why=(a&&a.lists.length?['record']:[]).concat(kp?kp[0].split('').map(function(ch){return BK_WHY[ch]||ch;}):[]);
row.lists=a?a.lists.slice():[];
if(kp){row.result=kp[7];row.text=kp[8];}
out.push(row);
});
return out.reverse();
}
function bkLine(x,s,cards){
var ti=teamInfo(x[2])||{},oi=teamInfo(x[3])||{},C=bkComp(x[4]);
return{id:'m'+x[0],n:x[0],season:s,week:x[1],ref:x[2],team:ti.name||x[2],oppRef:x[3],opp:oi.name||x[3],comp:C.short,compName:C.name,
stage:x[5]?BK_STAGE[x[5]]||String(x[5]):null,format:x[6],result:x[7],margin:x[8],score:x[9],potm:x[10]||null,card: !!cards[x[0]]};
}

function bookLines(mgr,s){
need(mgr);
var B=bookOf(mgr),cards={},A=bkArch();
B.cards.forEach(function(x){cards[x]=1;});
s=Math.floor(num(s,mgr.season));
if(B.cur.s===s)return Promise.resolve(B.cur.rows.map(function(x){return bkLine(x,s,cards);}));
if(!A||s>mgr.season)return Promise.resolve([]);
return A.get(bkKey(mgr,'s/'+s)).then(function(t){
var c=null;
try{c=typeof t==='string'?JSON.parse(t):null;}catch(e){c=null;}
return isObj(c)&&Array.isArray(c.rows)?c.rows.filter(Array.isArray).map(function(x){return bkLine(x,s,cards);}):[];
},function(){return[];});
}


function bookMatchView(mgr,id){
need(mgr);
var B=bookOf(mgr),n=typeof id==='number'?id:parseInt(String(id||'').replace(/^m/,''),10),A=bkArch();
if(!(n>0)||n>B.n)return Promise.resolve(null);
var s=null;
B.ss.forEach(function(x){if(x[1]<=n)s=x[0];});
if(s===null)return Promise.resolve(null);
var kept=B.cards.indexOf(n)>=0,kp=B.keep[n];
var why=kp?kp[0].split('').map(function(ch){return BK_WHY[ch]||ch;}):[];
return bookLines(mgr,s).then(function(rows){
var ln=null;
rows.forEach(function(x){if(x.n===n)ln=x;});
var out={id:'m'+n,season:s,line:ln,kept:false,card:null,why:why};
if(!kept|| !A)return out;
return A.get(bkKey(mgr,'c/m'+n)).then(function(t){
var card=null;
try{card=typeof t==='string'?JSON.parse(t):null;}catch(e){card=null;}
if(!isObj(card)|| !Array.isArray(card.i))return out;
card.cid=mgr.id;
var PB=TC.ProBook;
out.card=PB&&typeof PB.expand==='function'?PB.expand(card):null;
out.kept= !!out.card;
return out;
},function(){return out;});
});
}


function bookSweep(mgr){
var A=bkArch();
if(!A||typeof A.keys!=='function')return Promise.resolve({removed:0});

var live={},me=bkId(mgr),B=bookOf(mgr),mine={},sure= !savesLocked();
live[me]=1;
for(var i=1;i<=SLOT_N;i++){var raw=rawGet(keysFor(i).main),v=parse(raw);if(looksLikeMgr(v))live[bkId(v)]=1;else if(raw!==null&&raw!==undefined)sure=false;}
B.cards.concat(B.drop).forEach(function(x){mine['c/m'+x]=1;});
return A.keys('mgr/').then(function(list){
var removed=0;
list.forEach(function(k){
var parts=k.split('/'),who=parts[1],rest=parts.slice(2).join('/');
var gone=who===me?(parts[2]==='c'&& !mine[rest])||(parts[2]==='s'&&Number(parts[3])>mgr.season):sure&& !live[who];
if(gone){try{A.remove(k);removed++;}catch(e){}}
});
return{removed:removed};
},function(){return{removed:0};});
}

function bookForget(m){
var A=bkArch();
if(!A|| !m||typeof A.removePrefix!=='function')return Promise.resolve(0);
return A.removePrefix('mgr/'+bkId(m)+'/').then(function(k){return k;},function(){return 0;});
}

function bookSize(mgr){
var A=bkArch(),out={cards:0,seasons:0,bytes:0,cardBytes:0,save:JSON.stringify(bookOf(mgr)).length};
if(!A)return Promise.resolve(out);
return A.keys('mgr/'+bkId(mgr)+'/').then(function(list){
return Promise.all(list.map(function(k){
return A.get(k).then(function(t){
var b=typeof t==='string'?t.length:0;
out.bytes+=b;
if(k.split('/')[2]==='c'){out.cards++;out.cardBytes+=b;}else out.seasons++;
});
})).then(function(){return out;});
});
}
var bookApi=function(mgr,o){return bookView(mgr,o);};
bookApi.match=bookMatchView;bookApi.lines=bookLines;bookApi.sweep=bookSweep;bookApi.size=bookSize;
bookApi.forget=function(m){return bookForget(m);};
bookApi.LIM=BK;bookApi.LISTS={matches:BK_M.slice(),players:BK_P.slice()};
bookApi._useArchive=function(a){BK_ARCH=a||null;BK_SWEPT={};};

function bkExt(o,x){for(var k in x)if(has(x,k))o[k]=x[k];return o;}


function sack(mgr,p,when){
dynDrop(mgr,p.ref);
mgr.posts=mgr.posts.filter(function(x){return x!==p;});
mgr.rep=clamp(mgr.rep+TUNE.rep.sacked,0,100);
var ti=teamInfo(p.ref)||{};
news(mgr,'sacked',line(MD().NEWS.sacked,{coach:mgr.short,team:ti.name},mgr.id+':sack:'+p.ref+mgr.season));
feedPost(mgr,'sacked',{team:ti.name,coach:mgr.short});
mgr.history.push({season:mgr.season,kind:'sacked',post:p.kind,ref:p.ref,team:ti.name,when:when||'end',record:clone(p.record)});
dropStale(mgr);
if(mgr.market){var M=marketOf(mgr),nc=makeCoach(mgr,p.ref,300);nc.since=mgr.season;M.coaches[p.ref]=nc;M.log.push({s:mgr.season,w:mgr.cur?mgr.cur.week:0,k:'appointed',ref:p.ref,name:nc.name});}
return{ref:p.ref,kind:p.kind,team:ti.name,line:line(MD().SACKED,{},mgr.id+':sk:'+mgr.season)};
}




function divisionsEnd(mgr){
var cur=mgr.cur,D=mgr.div,c1=cur.comps.nt20,c2=cur.comps.nt20d2,k1=cur.comps.fc,k2=cur.comps.fcd2;
if(cur.divEnd)return cur.divEnd;
if(!isObj(D)|| !isObj(D.of)|| !c1|| !c2|| !c1.div)return null;
var mv=TUNE.div.move,s1=standings(c1),s2=standings(c2),PW=MD().PROG||{},NW=PW.news||{};
var down=s1.slice(Math.max(0,s1.length-mv)).map(function(r){return r.ref;}),up=s2.slice(0,mv).map(function(r){return r.ref;});
var row=function(ref){var t=teamInfo(ref)||{};return{ref:ref,team:t.name,short:t.short};};
var out={season:mgr.season,up:up.map(row),down:down.map(row),mine:[],fc:{up:[],down:[]}};
up.forEach(function(ref){D.of[ref]=1;});
down.forEach(function(ref){D.of[ref]=2;});

var fup=[],fdown=[];
if(k1&&k2&&k1.div&&isObj(D.fc)){
var t1=standings(k1),t2=standings(k2);
fdown=t1.slice(Math.max(0,t1.length-mv)).map(function(r){return r.ref;});fup=t2.slice(0,mv).map(function(r){return r.ref;});
fup.forEach(function(ref){D.fc[ref]=1;});
fdown.forEach(function(ref){D.fc[ref]=2;});
out.fc={up:fup.map(row),down:fdown.map(row)};
}
D.log.push({s:mgr.season,up:up.slice(),down:down.slice(),fc:{up:fup.slice(),down:fdown.slice()}});
if(D.log.length>40)D.log.splice(0,D.log.length-40);
[[up,'up','promoted','t20'],[down,'down','relegated','t20'],[fup,'up','promoted','fc'],[fdown,'down','relegated','fc']].forEach(function(g){
g[0].forEach(function(ref){
var t=teamInfo(ref)||{},mine= !!postFor(mgr,ref),fc=g[3]==='fc';
news(mgr,mine?g[2]:'world',line(NW[g[2]+(fc?'Fc':'')],{team:t.name},mgr.id+':'+g[1]+':'+g[3]+':'+ref+':'+mgr.season)||t.name+(g[1]==='up'?' go up to Division 1':' go down to Division 2')+(fc?' of the four-day Championship.':'.'));
if(!mine)return;
out.mine.push({ref:ref,team:t.name,moved:g[1],fmt:g[3]});
mgr.rep=clamp(round1(mgr.rep+TUNE.div.rep[g[1]]),0,100);
feedPost(mgr,g[2],{team:t.name,coach:mgr.short});


var bk=sideBook(mgr,ref),L0=legOf(mgr),pp=postFor(mgr,ref);
if(g[1]==='up'){
bk.ups=(bk.ups|0)+1;L0.ups=(L0.ups|0)+1;
if(pp&&pp.bailout&& !pp.rebuilt){pp.rebuilt=mgr.season;milestone(mgr,'rebuild',null,{coach:mgr.short,team:t.name});}
}else bk.downs=(bk.downs|0)+1;
});
});
cur.divEnd=out;
return out;
}

function divMoved(dv,ref,fmt){
var g=dv?(fmt==='fc'?dv.fc:dv):null;
if(!g)return null;
if((g.up||[]).some(function(x){return x.ref===ref;}))return'up';
return(g.down||[]).some(function(x){return x.ref===ref;})?'down':null;
}
function endSeason(mgr){
need(mgr);
if(!mgr.cur)return{error:'season'};
if(!mgr.cur.done){if(advance(mgr)|| !mgr.cur.done)return{error:'in_progress'};}
if(mgr.cur.ended&&mgr.review)return mgr.review;
var loansBack=clubCall('seasonEnd',mgr);
var B=TUNE.board,out={season:mgr.season,posts:[],offers:[],awards:[],expiring:[],sacked:[]};
if(loansBack)out.loans=loansBack;
var J=TUNE.jobs,load=0;


var Wn=Wd(),np0=post(mgr,'national');
if(Wn&&worldOf(mgr)&&typeof Wn.seasonEnd==='function'){
try{
if(typeof Wn.advanceTo==='function')Wn.advanceTo(num(Wn.SEASON_WEEKS,47));
var nr=Wn.seasonEnd({grow: !!(np0&&np0.ref==='nat:'+mgr.nation)});
if(nr&&Array.isArray(nr.news))nr.news.forEach(function(x){news(mgr,'world',x.text);});
out.nation=nr&&nr.mine?clone(nr.mine):null;
}catch(eN){out.nation=null;}
}
mgr.posts.forEach(function(x){load+=x.auto?0.5:1;});
out.expect=[];

out.divisions=divisionsEnd(mgr);
mgr.posts.slice().forEach(function(p){

var prize=0;
if(hasDyn(p)){try{prize=finPrizes(mgr,p);}catch(eP){prize=0;}}
var bar0=barNow(p),BR=TUNE.bar;
var objs=evalObjectives(mgr,p),before=p.board.confidence,d=(B.rest-before)*(B.forget+BR.forgetK*bar0);
var moved=divMoved(out.divisions,p.ref),movedFc=divMoved(out.divisions,p.ref,'fc');
[moved,movedFc].forEach(function(mvd){if(mvd)d+=mvd==='up'?TUNE.div.board.up:TUNE.div.board.down;});

objs.forEach(function(o){d+=o.status==='met'?B.met*o.weight*Math.max(0.3,1-BR.metK*bar0): -B.failed*o.weight*(1+BR.failK*bar0);mgr.rep=clamp(mgr.rep+(o.status==='met'?TUNE.rep.met:TUNE.rep.failed),0,100);});
if(hasDyn(p)&&num(p.budget.fund,0)<0)d-=TUNE.fin.redEnd;

var other=load-(p.auto?0.5:1);
if(other>0){d-=J.divided*other;p.board.divided=round1(J.divided*other);}else p.board.divided=0;


var ex=expectation(mgr,p),ov=0;
ex.forEach(function(e){ov+=e.over;out.expect.push(e);});
if(ex.length)mgr.rep=clamp(round1(mgr.rep+TUNE.rep.over*(ov/ex.length)*num(J.tierW[p.kind],1)),0,100);
p.board.confidence=clamp(round1(before+d),0,100);
p.board.statement=boardLine(p.board.confidence,p.board.confidence-before);


var bar=p.since===mgr.season?(p.bailout?TUNE.ruin.sackFirst:B.sackFirst):B.sack-reliefOf(mgr,p);
var fin=finishes(mgr,p),verdict=p.board.confidence<bar?'sacked':p.board.confidence>=B.extend?'extend':p.board.confidence<B.warn?'warning':'keep';
var dcx=p.kind==='domestic'?domComps(mgr,p.ref):null;
var row={kind:p.kind,ref:p.ref,team:p.name,objectives:objs,before:before,after:p.board.confidence,statement:p.board.statement,verdict:verdict,finishes:fin,record:clone(p.record),
moved:moved||null,div:dcx?dcx.div:null,divNext:dcx?divisionOf(mgr,p.ref):null,

movedFc:movedFc||null,divFc:dcx?dcx.fcDiv:null,divFcNext:dcx?divisionOf(mgr,p.ref,'fc'):null};
try{row.derby=derbySeason(mgr,p);}catch(e){row.derby=null;}

row.bar=barSeason(mgr,p,fin,bar0);
if(hasDyn(p)){var fv=finOf(mgr,p);fv.close=num(p.budget.fund,0);row.money={prize:prize,bank:fv.close,net:finSum(fv.in)-finSum(fv.out),in:finSum(fv.in),out:finSum(fv.out)};}

if(hasDyn(p)){row.loyalty=loyaltySeason(mgr,p,{over:ex.length?ov/ex.length:0,moved:moved,movedFc:movedFc});if(row.loyalty.stand)out.stand={ref:p.ref,team:p.name,name:row.loyalty.stand.name};}
if(verdict==='sacked'){row.sack=sack(mgr,p,'end');out.sacked.push(p.ref);}
else if(verdict==='extend'&&p.until<=mgr.season+1){
p.until=mgr.season+(hasDyn(p)&&spellOf(mgr,p)>=TUNE.loyal.longFrom?TUNE.loyal.extendLong:3);
news(mgr,'extend',line(MD().NEWS.extend,{team:p.name,n:p.until},mgr.id+':ext:'+p.ref+mgr.season));
feedPost(mgr,'board_backs',{team:p.name,coach:mgr.short});
row.extended=true;
}
if(verdict!=='sacked'&& !row.extended)row.extended=false;


try{
var dvx=out.divisions;
(fin||[]).forEach(function(f){
var cc=mgr.cur.comps[f.comp];
if(!dvx|| !f.champion|| !cc||cc.div!==2)return;
var fcK=cc.compId==='fc',mv=fcK?movedFc:moved;
if(mv==='up')return;
var ups=arr(fcK?(dvx.fc||{}).up:dvx.up).map(function(x){return x.team;}).filter(Boolean);
if(ups.length)(row.notUp||(row.notUp=[])).push({comp:f.name,fc:fcK,up:ups});
});
}catch(eU){}
if(mgr.cur.srec&&isObj(mgr.cur.srec[p.ref]))row.seasonRecord=clone(mgr.cur.srec[p.ref]);
try{reviewWords(mgr,p,row);}catch(eW){}
out.posts.push(row);
mgr.history.push({season:mgr.season,kind:'season',post:p.kind,ref:p.ref,team:p.name,finishes:fin,confidence:p.board.confidence,verdict:verdict,record:clone(p.record)});
});

var champ=mgr.trophies.filter(function(t){return t.season===mgr.season;});
if(champ.length)out.awards.push({id:'manager',name:(MD().AWARDS||{}).manager||'Manager of the Season',text:champ.map(function(t){return t.name;}).join(' · ')});


mgr.posts.forEach(function(p){
if(p.kind!=='domestic')return;
rosterOf(p.ref).forEach(function(id){var c=mgr.contracts[id];if(c&&c.until<=mgr.season)out.expiring.push({id:id,name:(pview(id)||{}).name,wage:c.wage,release: !!c.release,post:p.ref});});
});
if(out.expiring.length)news(mgr,'expiring',line(MD().NEWS.expiring,{n:out.expiring.length},mgr.id+':exp:'+mgr.season));
try{if(TC.ManagerHistory)TC.ManagerHistory.season(mgr,out);}catch(e){}
charterCall('season',mgr,out);
marketSeasonEnd(mgr);
out.vacancies=marketOf(mgr).vacancies.filter(function(v){return v.open;}).length;
mgr.offers=makeOffers(mgr,out);
out.offers=mgr.offers.map(clone);

mgr.offers.forEach(function(o){if(o.call)out.call=clone(o);if(o.bailout)out.bailout=clone(o);});
mgr.rep=clamp(round1(mgr.rep*TUNE.rep.decay+(1-TUNE.rep.decay)*TUNE.rep.start),0,100);
out.rep=mgr.rep;
var dom=post(mgr,'domestic');
feedPost(mgr,'season_end',{season:mgr.season,team:dom?dom.name:(mgr.posts[0]||{}).name,pos:dom&&out.posts[0]&&out.posts[0].finishes[0]?out.posts[0].finishes[0].text:'a season'});
legacySeason(mgr,out);
rivalCall('end',mgr,out);



mgr.cur.ended=true;
var chv=chalCall('season',mgr,out);
if(chv)out.chal=chv;
mgr.review=out;
return out;
}

function expectation(mgr,p){
var cur=mgr.cur,out=[];
if(!cur|| !cur.pred)return out;
for(var k in cur.comps){
if(!has(cur.comps,k))continue;
var c=cur.comps[k];
if(c.type!=='league'||c.teams.indexOf(p.ref)<0|| !cur.pred[k]|| !cur.pred[k][p.ref])continue;
var pos=0;
standings(c).forEach(function(r){if(r.ref===p.ref)pos=r.pos;});
if(c.champion===p.ref)pos=1;else if(c.runnerUp===p.ref)pos=Math.min(pos,2);
out.push({comp:k,name:compName(mgr,c),ref:p.ref,predicted:cur.pred[k][p.ref],actual:pos,over:cur.pred[k][p.ref]-pos});
}
return out;
}



function reviewWords(mgr,p,row){
var RW=MD().REVIEW_WORDS;
if(!RW)return;
var seed=mgr.id+':rvw:'+p.ref+':'+mgr.season,dlt=num(row.after,0)-num(row.before,0),V=RW.verdict,Bw=RW.board;
var vk=row.verdict==='extend'?(row.extended?'extend':dlt>=0?'keepUp':'keepDown'):row.verdict==='keep'?(dlt>=3?'keepUp':dlt<= -3?'keepDown':'keep'):row.verdict;
row.verdictLine=line(V[vk]||V.keep,{until:p.until},seed+':v');
var champ=null;
(row.finishes||[]).forEach(function(f){if(!champ&&f.champion)champ=f;});
var objs=row.objectives||[],missed=objs.filter(function(o){return o.status!=='met';}).length,bk;
var vars={trophy:champ?champ.name:'',missed:missed,of:objs.length};
if(row.moved==='down'||row.movedFc==='down')bk='relegated';
else if(champ)bk='champion';
else if(row.moved==='up'||row.movedFc==='up')bk='promoted';
else if(objs.length&& !missed)bk='met';
else if(objs.length&&missed===objs.length)bk='failedAll';
else if(missed)bk='failed';
else bk=dlt>=3?'up':dlt<= -3?'down':'flat';
row.statement=line(Bw[bk],vars,seed+':b')||row.statement;
}
function finishes(mgr,p){
var out=[],cur=mgr.cur;
for(var k in cur.comps){
if(!has(cur.comps,k))continue;
var c=cur.comps[k];
if(c.type==='league'&&c.teams.indexOf(p.ref)>=0){
var st=standings(c),pos=0;
st.forEach(function(r){if(r.ref===p.ref)pos=r.pos;});
var champ=c.champion===p.ref,fin=c.runnerUp===p.ref;
out.push({comp:k,name:compName(mgr,c),pos:pos,of:st.length,champion:champ,final:fin||champ,
text:champ?'Champions':fin?'Runners-up':ordinal(pos)+' of '+st.length});
}else if(c.type==='series'&&'nat:'+mgr.nation===p.ref&&c.summary){
out.push({comp:k,name:compName(mgr,c),text:c.summary.us+'-'+c.summary.them+(c.summary.drawn?' ('+c.summary.drawn+' drawn)':''),champion:c.champion===p.ref});
}else if(c.type==='event'&&c.t&&c.t.teams.indexOf(p.ref)>=0){
out.push({comp:k,name:c.t.name,text:c.champion===p.ref?'Champions':c.t.runnerUp===p.ref?'Runners-up':'Out',champion:c.champion===p.ref});
}
}
return out;
}




function PG(){return MD().PROG||{};}



function followersOf(mgr,ref){
var C=TUNE.call,ids=rosterOf(ref),out=[];
ids.forEach(function(id){
var c=mgr.contracts[id],v=pview(id);
if(!v)return;

var home=homegrown(mgr,id,ref),long= !!(c&&mgr.season-num(c.since,mgr.season)+1>=C.followSeasons)&&moodNum(mgr,id)>=TUNE.mor.words[1][0];
if(home||long)out.push({id:id,worth:worthOf(v),home:home});
});
out.sort(function(a,b){return(b.home?1:0)-(a.home?1:0)||b.worth-a.worth||(a.id<b.id? -1:1);});
return out.slice(0,Math.max(0,Math.min(C.follow,ids.length-TUNE.squad.min))).map(function(x){return x.id;});
}


function callFor(mgr,rv){
var C=TUNE.call,p=post(mgr,'domestic');
if(!p||num(p.since,mgr.season)>=mgr.season)return null;
var L=legOf(mgr),last=L.calls.length?L.calls[L.calls.length-1]:null;
if(last&&last.answer==='stay'&&last.s>=mgr.season-1)return null;
var moved=divMoved(rv&&rv.divisions,p.ref)==='up'||divMoved(rv&&rv.divisions,p.ref,'fc')==='up'?'up':null,cur=mgr.cur;
var titled=mgr.trophies.some(function(t){return t.season===mgr.season&&t.team===p.ref&&t.div!==2;});
var final=cur.fx.some(function(f){return f.ko==='final'&&f.res&&f.res.w===p.ref;});
var why=moved==='up'?'promotion':titled?'title':final?'final':null;
if(!why)return null;
var me=teamInfo(p.ref),best=null;
domRefs(mgr.nation).forEach(function(ref){
var t=teamInfo(ref);
if(ref===p.ref||divisionOf(mgr,ref)!==1|| !t||t.strength<me.strength*C.bigger)return;
if(!best||t.strength>best.strength||(t.strength===best.strength&&ref<best.ref))best=t;
});
if(!best)return null;
var b=budgetFor(best,'domestic',1),sal=Math.round(Math.max(p.salary,salaryFor(best,'domestic',1))*C.salary/1000)*1000,W=PG().call||{};

b.fund=Math.max(b.fund,Math.round(Math.max(0,num(p.budget.fund,0))*C.bigger*1.2/5000)*5000);
var vars={team:best.name,big:best.name,coach:mgr.short,mine:p.name};
return{id:'call'+mgr.season+':'+best.ref,kind:'domestic',ref:best.ref,team:best.name,salary:sal,salaryText:money(sal),length:C.length,
fund:b.fund,fundText:money(b.fund),call:true,why:why,from:p.ref,fromTeam:p.name,followers:followersOf(mgr,p.ref),
text:line(W.letter,vars,mgr.id+':call:'+mgr.season)||best.name+' want you.',chairman:chairmanOf(best.ref),
quote:line(W.quote,vars,mgr.id+':callq:'+mgr.season)||''};
}


function bailoutFor(mgr){
var R=TUNE.ruin,cur=mgr.cur,sackedNow={},lastKind=null;
mgr.history.forEach(function(h){if(h.kind==='sacked'&&h.season===mgr.season){sackedNow[h.ref]=1;lastKind=h.post;}});
var club=lastKind==='club',key=club?'spl':'nt20d2',c=cur&&cur.comps?cur.comps[key]:null,list=[];
if(c&&c.type==='league')list=standings(c).map(function(r){return r.ref;}).reverse();
else if(club)list=PD().CLUBS.slice().sort(function(a,b){return a.strength-b.strength||(a.id<b.id? -1:1);}).map(function(x){return'club:'+x.id;});
else list=domRefs(mgr.nation).filter(function(r){return divisionOf(mgr,r)===2;}).sort(function(a,b){return teamInfo(a).strength-teamInfo(b).strength||(a<b? -1:1);});
var ref=null;
list.forEach(function(r){if(!ref&& !sackedNow[r]&& !postFor(mgr,r))ref=r;});
if(!ref)return null;
var t=teamInfo(ref),kind=club?'club':'domestic',sal=Math.round(salaryFor(t,kind,club?null:2)*R.salary/1000)*1000,W=PG().bail||{};
var vars={team:t.name,coach:mgr.short};
return{id:'bail'+mgr.season+':'+(cur?cur.week:0)+':'+ref,kind:kind,ref:ref,team:t.name,salary:sal,salaryText:money(sal),length:R.length,
fund:R.fund,fundText:money(R.fund),bailout:true,text:line(W.letter,vars,mgr.id+':bail:'+mgr.season+':'+ref)||'We heard. We are worse. Interested?',
chairman:chairmanOf(ref)};
}


function leavePost(mgr,p,why){
dynDrop(mgr,p.ref);
mgr.posts=mgr.posts.filter(function(x){return x!==p;});
mgr.history.push({season:mgr.season,kind:'left',post:p.kind,ref:p.ref,team:p.name,why:why||null,record:clone(p.record)});
dropStale(mgr);
if(mgr.market){var M=marketOf(mgr),nc=makeCoach(mgr,p.ref,400);nc.since=mgr.season+1;M.coaches[p.ref]=nc;M.log.push({s:mgr.season,w:mgr.cur?mgr.cur.week:0,k:'appointed',ref:p.ref,name:nc.name});}
}



function stayOffer(mgr,id,quiet){
need(mgr);
var o=null,C=TUNE.call;
mgr.offers.forEach(function(x){if(x.id===id)o=x;});
if(!o|| !o.call)return{error:'offer'};
mgr.offers=mgr.offers.filter(function(x){return x!==o;});
var p=postFor(mgr,o.from);
if(!p)return{error:'post'};
var b=budgetFor(teamInfo(p.ref),p.kind,divLevel(mgr,p.ref)),bk=sideBook(mgr,p.ref),L=legOf(mgr);
p.bonusFund=num(p.bonusFund,0)+Math.round(b.fund*C.stayFund/1000)*1000;
p.board.confidence=clamp(round1(p.board.confidence+C.stayConf),0,100);
p.board.statement=boardLine(p.board.confidence);
p.until=Math.max(p.until,mgr.season+1)+C.stayYears;
bk.fans=clamp(fansOf(mgr,p.ref)+C.stayFans,0,100);
bk.stays=(bk.stays|0)+1;L.stays=(L.stays|0)+1;
L.calls.push({s:mgr.season,ref:o.ref,big:o.team,from:p.ref,answer:'stay'});
if(L.calls.length>20)L.calls.splice(0,L.calls.length-20);
mgr.history.push({season:mgr.season,kind:'stayed',post:p.kind,ref:p.ref,team:p.name,big:o.team});
var vars={coach:mgr.short,team:p.name,big:o.team};
news(mgr,'stayed',line((PG().call||{}).stayed,vars,mgr.id+':stay:'+mgr.season)||'You turned down '+o.team+'. You stayed with '+p.name+'.');
if(!quiet)feedPost(mgr,'stayed',vars);
if(L.stays===C.people)milestone(mgr,'people',null,vars);
return{ok:true,post:clone(p),bonus:p.bonusFund};
}
function makeOffers(mgr,rv){
var R=TUNE.rep,out=[],rng=rngFor(mgr.id+':offers:'+mgr.season),n=PD().nation(mgr.nation),O=MD().OFFER||{};
function offer(kind,ref,salary,length){
var info=teamInfo(ref);
out.push({id:'o'+mgr.season+':'+kind+':'+ref,kind:kind,ref:ref,team:info.name,salary:Math.round(salary/1000)*1000,salaryText:money(salary),length:length,
text:line(O[kind],{team:info.name},mgr.id+':of:'+ref+mgr.season)||info.name+' want to talk to you.'});
}
var dom=post(mgr,'domestic');

var call=dom?callFor(mgr,rv):null;
if(call)out.push(call);
if(!mgr.posts.length){var bo=bailoutFor(mgr);if(bo)out.push(bo);}
else if(!dom){

var clubOnly=mgr.posts.every(function(x){return x.kind==='club';});
var provs=(clubOnly?domRefs(mgr.nation).filter(function(r){return divisionOf(mgr,r)===2;}):n.provinces.map(function(pv){return'dom:'+pv.id;}))
.filter(function(r){return!mgr.history.some(function(h){return h.kind==='sacked'&&h.ref===r&&h.season===mgr.season;});});
if(!provs.length)provs=n.provinces.map(function(pv){return'dom:'+pv.id;});
provs.sort(function(a,b){return teamInfo(a).strength-teamInfo(b).strength||(a<b? -1:1);});
provs.slice(0,2).forEach(function(r){offer('domestic',r,salaryFor(teamInfo(r),'domestic',divLevel(mgr,r)),2);});
}
if(!post(mgr,'franchise')&&mgr.rep>=R.franchise&&mgr.posts.length){
var frs=PD().FRANCHISES.slice().sort(function(a,b){return hash(mgr.id+mgr.season+a.id)-hash(mgr.id+mgr.season+b.id);});
frs.slice(0,mgr.rep>=R.franchise+15?2:1).forEach(function(f){offer('franchise','tpl:'+f.id,120000+f.strength*160000*(0.8+rng()*0.4),2);});
}
if(!post(mgr,'national')&&mgr.rep>=R.national&&mgr.posts.length)offer('national','nat:'+mgr.nation,160000+n.strength*240000,2);
if(out.length)news(mgr,'offer',line(MD().NEWS.offer,{team:out[0].team},mgr.id+':off:'+mgr.season));
return out;
}
function acceptOffer(mgr,id){
need(mgr);
var o=null;
mgr.offers.forEach(function(x){if(x.id===id)o=x;});
if(!o)return{error:'offer'};

var old=o.call?postFor(mgr,o.from):null,follow=[];
if(o.call&& !old)return{error:'post'};
if(old){
var room=TUNE.squad.max-rosterOf(o.ref).length;
follow=(o.followers||[]).filter(function(id){return rosterOf(o.from).indexOf(id)>=0&&activeId(id);}).slice(0,Math.max(0,room));
leavePost(mgr,old,'call');
}
if(mgr.posts.some(function(p0){return p0.kind===o.kind;}))return{error:'held'};
if(o.kind==='club'&&mgr.posts.some(homeSide))return{error:'club'};
var p=hire(mgr,o.kind,o.ref,{});
p.salary=o.salary;p.until=p.since+o.length;
if(o.market||o.call||o.bailout){p.budget.fund=num(o.fund,p.budget.fund);p.promises=(o.promises||[]).slice();}

if(o.bailout){p.bailout=true;p.board.confidence=TUNE.ruin.conf;feedPost(mgr,'bailout',{team:o.team,coach:mgr.short});}
if(old){
var L=legOf(mgr),vars={coach:mgr.short,team:old.name,big:o.team};
L.calls.push({s:mgr.season,ref:o.ref,big:o.team,from:old.ref,answer:'accept'});
if(L.calls.length>20)L.calls.splice(0,L.calls.length-20);
mgr.rep=clamp(round1(mgr.rep+TUNE.call.acceptRep),0,100);
follow.forEach(function(id){
if(!moveTo(id,o.ref))return;
var v=pview(id);
news(mgr,'followed',line((PG().call||{}).followed,{player:v?v.name:id,team:o.team,coach:mgr.short},mgr.id+':fol:'+id)||(v?v.name:id)+' follows you to '+o.team+'.');
});
feedPost(mgr,'left_us',vars);
p.followed=follow.slice();
}
mgr.offers=mgr.offers.filter(function(x){return x.kind!==o.kind;});
if(mgr.market){var M=marketOf(mgr),v=vacancyOpen(mgr,o.ref);if(v){v.open=false;v.filled={name:mgr.name,you:true};}delete M.coaches[o.ref];if(M.apps[o.ref])M.apps[o.ref].state='hired';}
if(mgr.cur&& !mgr.cur.ended)setObjectives(mgr,p);
dropStale(mgr);
ccFit(mgr);
return{ok:true,post:clone(p),followed:follow};
}
function declineOffer(mgr,id){

var c=null;
mgr.offers.forEach(function(x){if(x.id===id&&x.call)c=x;});
if(c)return stayOffer(mgr,id,false);
var n=mgr.offers.length;
mgr.offers=mgr.offers.filter(function(x){return x.id!==id;});
return mgr.offers.length<n?{ok:true}:{error:'offer'};
}
function advanceSeason(mgr){
need(mgr);
var rev0=mgr.review;
if(!mgr.cur|| !mgr.cur.ended)return{error:'season'};

if(!mgr.posts.length)return{error:'unemployed',vacancies:marketOf(mgr).vacancies.filter(function(v){return v.open;}).length};

mgr.offers.filter(function(o){return o.call;}).forEach(function(o){stayOffer(mgr,o.id,true);});
clubCall('advance',mgr);
injOf(mgr).p={};
var snap=dynBefore(mgr);
var before={};
mgr.posts.forEach(function(p){if(p.kind!=='national')before[p.ref]=rosterOf(p.ref);});

var dGone=[];
try{dGone=derbySeasonEnd(mgr);}catch(e){dGone=[];}
var gone=dGone.concat(moodSeasonEnd(mgr)),arrived=[];


mgr.posts.forEach(function(p){
if(p.kind!=='domestic')return;
rosterOf(p.ref).forEach(function(id){
var c=mgr.contracts[id];
if(!c||c.until>mgr.season)return;
if(c.release&&rosterOf(p.ref).length>TUNE.squad.min){var r=release(mgr,id,{ref:p.ref});if(r.ok)gone.push({id:id,why:'released'});return;}

var hw=homegrown(mgr,id,p.ref),wg=wageFor(pview(id),p.kind);
var wNew=hw?Math.round(wg*TUNE.loyal.hometown/500)*500:wg,lenNew=1+hash(mgr.id+':rn:'+id+mgr.season)%2;


var RT=clubCall('renewal',mgr,id,p.ref,wNew,lenNew);
if(RT&&RT.walk&&rosterOf(p.ref).length>TUNE.squad.min){var rw=release(mgr,id,{ref:p.ref,walk: !RT.you});if(rw.ok){gone.push({id:id,why:'walked'});return;}}
if(RT&& !RT.walk){wNew=Math.max(0,Math.round(num(RT.wage,wNew)));lenNew=clamp(Math.floor(num(RT.len,lenNew)),1,3);}
mgr.contracts[id]={until:mgr.season+lenNew,wage:wNew,since:c.since};
if(hw)mgr.contracts[id].home=true;
moodShift(mgr,id,TUNE.mor.contract,p.ref);
});
});
mgr.history=mgr.history.slice(-60);
mgr.season++;
marketSeasonStart(mgr);
mgr.review=null;
mgr.offers=[];
mgr.posts.forEach(function(p){
var b=budgetFor(teamInfo(p.ref),p.kind,p.kind==='domestic'?divLevel(mgr,p.ref):null),dp=hasDyn(p)&&mgr.dyn?mgr.dyn.posts[p.ref]:null;

if(hasDyn(p)){


var down=divMoved(rev0&&rev0.divisions,p.ref)==='down';
p.budget={cap:Math.max(b.cap,Math.round(num(p.budget.cap,0)*(down?TUNE.fin.capDown:1)/10000)*10000),fund:num(p.budget.fund,0),signings:0,spent:0};
finOf(mgr,p);
finIn(mgr,p,'sponsor',sponsorFor(mgr,p)+num(p.bonusFund,0));
finIn(mgr,p,'gate',gateOf(mgr,p));
if(dp)finOut(mgr,p,'staff',staffBill(dp));
}else p.budget={cap:b.cap,fund:Math.max(0,Math.round(b.fund*(1+trustOf(mgr,p)))+gateOf(mgr,p)+num(p.bonusFund,0)+Math.round(num(p.budget.fund,0)*0.25)-(dp?staffBill(dp):0)),signings:0,spent:0};
delete p.bonusFund;
p.board.warned=false;p.youthDebut=null;
});
planSeason(mgr);
bookSync(mgr);
mgr.posts.forEach(function(p){
if(p.kind==='national')return;
var fr=p.kind==='franchise',now=rosterOf(p.ref),was=before[p.ref]||[];
was.forEach(function(id){
if(now.indexOf(id)>=0)return;
var r=recOf(id),v=pview(id),ti=teamInfo(p.ref)||{};
if(gone.some(function(g){return g.id===id;}))return;
if(r&&r.x){gone.push({id:id,why:'retired'});news(mgr,'retire',freshLine(mgr,'n:retire',MD().NEWS.retire,{player:v?v.name:id,team:ti.name},mgr.id+':ret:'+id));}
else gone.push({id:id,why:'moved'});
if(!fr)delete mgr.contracts[id];
});
now.forEach(function(id){
if(was.indexOf(id)>=0||(!fr&&mgr.contracts[id]))return;
var v=pview(id),ti=teamInfo(p.ref)||{};
if(!fr)mgr.contracts[id]=newContract(mgr,id,p.kind,false);
arrived.push({id:id,name:v?v.name:id,age:v?v.age:null});
news(mgr,'arrival',freshLine(mgr,'n:arrival',MD().NEWS.arrival,{player:v?v.name:id,age:v?v.age:'',team:ti.name},mgr.id+':arr:'+id));
});
formatsOf(p).forEach(function(fk){xiFor(mgr,p.ref,fk);});
if(hasDyn(p))finPayroll(mgr,p);
});



for(var id in mgr.contracts)if(has(mgr.contracts,id)&& !mgr.posts.some(function(p){return(p.kind==='domestic'||p.kind==='club')&&rosterOf(p.ref).indexOf(id)>=0;}))delete mgr.contracts[id];
var aiMoves=[];
try{aiMoves=aiWindow(mgr);}catch(eA){aiMoves=[];}
moodTidy(mgr);
youthIntake(mgr);
var dev=dynAfter(mgr,snap);
if(delegated(mgr,'academy'))autoAcademy(mgr);
if(delegated(mgr,'market'))autoMarket(mgr);
clubCall('newSeason',mgr);
charterCall('advance',mgr);
var dpost=post(mgr,'domestic'),dcomp=dpost?mgr.cur.comps[domComps(mgr,dpost.ref).t20]:null;
feedPost(mgr,'season_start',{season:mgr.season,comp:dcomp?compName(mgr,dcomp):'season'});
bkCur(mgr,bookOf(mgr));
seasonCall('advance',mgr);
rivalCall('advance',mgr);
return{ok:true,season:mgr.season,departures:gone,arrivals:arrived,intake:youth(mgr).intake.length,report:dev?dev.rows.length:0,ai:aiMoves.length};
}


function news(mgr,kind,text){
if(!text)return null;
mgr.seq=(mgr.seq|0)+1;
var n={id:'n'+mgr.seq,s:mgr.season,w:mgr.cur?mgr.cur.week:0,k:kind,t:text,read:false};
mgr.news.unshift(n);
if(mgr.news.length>NEWS_MAX)mgr.news.length=NEWS_MAX;
return n;
}
function voiceOf(id){
var V=TC.ProFeed&&TC.ProFeed.VOICES?TC.ProFeed.VOICES:null;
var v=(V&&V[id])||(MD().VOICES||{})[id]||null;
return v?{id:id,handle:v.handle,name:v.name,kind:v.kind,color:v.color,verified: !!v.verified}:{id:id,handle:'@'+id,name:id,kind:'fan',color:'#888888'};
}
function feedPost(mgr,ctx,vars){
var pool=(MD().FEED||{})[ctx];
if(!pool|| !pool.length)return null;
var F=mgr.feed,seed=mgr.id+':feed:'+ctx+':'+F.seq,recent=F.posts.slice(0,20);


var got=freshPick(mgr,'f:'+ctx,pool,vars||{},seed,{
reject:function(t){return recent.some(function(p){return p.t===t;});},
prefer:function(tpl){return/\{(streak|slump)\}/.test(tpl);}
});
if(!got)return null;
var pick=pool[got.i],text=got.t;
F.seq++;
var post0={id:'f'+F.seq,s:mgr.season,w:mgr.cur?mgr.cur.week:0,h:pick[0],t:text,k:ctx,likes:3+hash(seed+':l')%(40+Math.round(mgr.rep*4))};
F.posts.unshift(post0);
if(F.posts.length>FEED_MAX)F.posts.length=FEED_MAX;
return post0;
}
function feed(mgr,o){
o=o||{};
return mgr.feed.posts.slice(num(o.offset,0),num(o.offset,0)+num(o.limit,30)).map(function(p){
return{id:p.id,voice:voiceOf(p.h),text:p.t,likes:p.likes,when:'S'+p.s+' · W'+p.w,context:p.k};
});
}
function newsList(mgr,o){o=o||{};return mgr.news.slice(0,num(o.limit,40)).map(clone);}





function titleFacts(mgr,rep){
var fx=rep&&rep.fixture,ref=fx&&fx.team?fx.team.ref:null;
if(!mgr|| !fx|| !ref|| !Array.isArray(mgr.trophies))return null;
var season=mgr.season,cid=fx.compId||null;
var isThis=function(t){return t&&t.season===season&&t.team===ref&&(!cid||t.comp===cid);};
var others=mgr.trophies.filter(function(t){return t&& !isThis(t)&&num(t.season,0)<=season;});
var had=function(s){return mgr.trophies.some(function(t){return t&&t.season===s&&t.team===ref&&(!cid||t.comp===cid);});};
var run=had(season-1)?(had(season-2)?3:2):0,last=null;
others.forEach(function(t){if(last===null||t.season>last)last=t.season;});
var w=0,l=0,d=0;
if(fx.comp)try{
fixtures(mgr,{mine:true,comp:fx.comp}).forEach(function(f){
if(!f.result||(f.a!==ref&&f.b!==ref))return;
if(f.result.winner===ref)w++;else if(f.result.winner)l++;else d++;
});
}catch(e){w=l=d=0;}
var p=postFor(mgr,ref);
return{n:others.length+1,first: !others.length,run:run,drought:last!==null&&season-last>=3?season-last:0,w:w,l:l,d:d,
chairman:p&&p.chairman?String(p.chairman):null,team:fx.team&&fx.team.name?String(fx.team.name):''};
}


function board(mgr,ref){
var p=ref?postFor(mgr,ref):mgr.posts[0];
if(!p)return null;
return{kind:p.kind,ref:p.ref,team:p.name,chairman:p.chairman,confidence:p.board.confidence,statement:p.board.statement||boardLine(p.board.confidence),
objectives:clone(p.board.objectives),until:p.until,salary:p.salary,salaryText:money(p.salary),
budget:{cap:p.budget.cap,capText:money(p.budget.cap),fund:p.budget.fund,fundText:money(p.budget.fund),wages:p.kind==='national'?0:wageBill(mgr,p),
wagesText:money(p.kind==='national'?0:wageBill(mgr,p)),signings:p.budget.signings,signingsMax:TUNE.squad.signings},


auto: !!p.auto,vote:p.board.vote?clone(p.board.vote):null,divided:num(p.board.divided,0),attention:attentionOf(mgr,p),


div:p.kind==='domestic'?divisionOf(mgr,p.ref):null,divFc:p.kind==='domestic'?divisionOf(mgr,p.ref,'fc'):null,

loyalty:loyaltyView(mgr,p),bailout: !!p.bailout,

money:finView(mgr,p),bar:{level:barNow(p),word:barWord(barNow(p)),max:TUNE.bar.max,line:barLine(p)}};
}
function barLine(p){var L=(MD().BAR||{}).lines||[];return L[clamp(Math.floor(barNow(p)),0,L.length-1)]||'';}
function table(mgr,key){
var c=mgr.cur&&mgr.cur.comps[key];
if(!c)return null;
if(c.type==='league'&&Array.isArray(c.groups)){
var gst=standings(c),kos=mgr.cur.fx.filter(function(f){return f.comp===key&&f.ko;});
return{groups:c.groups.map(function(g,gi){
var rows=gst.filter(function(r){return g.indexOf(r.ref)>=0;});
return{key:'g'+'AB'.charAt(gi),label:'GROUP '+'AB'.charAt(gi),rows:rows.map(function(r,i){var ti=teamInfo(r.ref)||{};return{ref:r.ref,name:ti.name,short:ti.short,rank:i+1,p:r.p,w:r.w,l:r.l,pts:r.pts,nrr:r.nrr,you: !!postFor(mgr,r.ref)};})};
}),knockouts:kos.length?[{label:'THE SEMI-FINALS AND THE FINAL',matches:kos.map(function(f){var a=teamInfo(f.a)||{},b=teamInfo(f.b)||{};
return{aShort:a.short,aName:a.name,bShort:b.short,bName:b.name,played: !!f.res,text:f.res?f.res.tx:'',week:f.w};})}]:[],
done: !!c.done,championName:c.champion?(teamInfo(c.champion)||{}).name:null};
}
if(c.type==='league'){


var two= !!(c.div&&((c.compId==='nt20'&&mgr.cur.comps.nt20d2)||(c.compId==='fc'&&mgr.cur.comps.fcd2))),mv=TUNE.div.move,st=standings(c);
return st.map(function(r){
var ti=teamInfo(r.ref)||{};r.name=ti.name;r.short=ti.short;r.mine= !!postFor(mgr,r.ref);
r.zone=two?(c.div===2&&r.pos<=mv?'up':c.div===1&&r.pos>st.length-mv?'down':null):null;
return r;
});
}
if(c.type==='event'&&c.t&&TC.Tourney&&TC.Tourney.view){try{return TC.Tourney.view(c.t,postFor(mgr,'nat:'+mgr.nation)?'nat:'+mgr.nation:null);}catch(e){return null;}}
if(c.type==='series')return{opp:c.opp,games:c.games,results:clone(c.results),summary:c.summary||null};
return null;
}
function competitions(mgr){
if(!mgr.cur)return[];
return Object.keys(mgr.cur.comps).map(function(k){
var c=mgr.cur.comps[k],mine=c.type==='league'?c.teams.some(function(r){return!!postFor(mgr,r);}):c.type==='series'? !!postFor(mgr,'nat:'+mgr.nation)
: !!(c.t&&c.t.teams.some(function(r){return!!postFor(mgr,r);}));
return{key:k,type:c.type,compId:c.compId,name:compName(mgr,c),format:c.format,mine:mine,done: !!c.done,champion:c.champion||null,div:c.div||null,fcp:c.fcp?1:0,
playoff:c.ko&&c.ko.fmt?c.ko.fmt:null};
});
}
function fixtures(mgr,o){
o=o||{};
if(!mgr.cur)return[];
return mgr.cur.fx.concat(eventFxList(mgr)).filter(function(f){return!o.mine||isMine(mgr,f);}).filter(function(f){return!o.comp||f.comp===o.comp;}).map(function(f){
var a=teamInfo(f.a)||{},b=teamInfo(f.b)||{};

var my=postFor(mgr,f.a)?f.a:postFor(mgr,f.b)?f.b:null,dm= !derbyFxOk(f)?null:my?derbyOf(my):derbyOfPair(f.a,f.b);
if(my&&dm&&dm.ref!==(my===f.a?f.b:f.a))dm=null;

return{key:f.k,comp:f.comp,week:f.w,stage:f.stage,format:f.f,a:f.a,b:f.b,aName:a.name,bName:b.name,mine:isMine(mgr,f),ko:f.ko||null,
home:f.home||f.a,neutral: !!f.neutral|| !!(f.home&&f.home!==f.a&&f.home!==f.b),
result:f.res?{winner:f.res.w,drawn:f.res.d,tied:f.res.t,text:f.res.tx}:null,derby:dm?dm.name:null};
});
}


function eventFxList(mgr){
var out=[],cur=mgr.cur,R=TC.Tourney;
if(!R)return out;
Object.keys(cur.comps).forEach(function(k){
var c=cur.comps[k];
if(c.type!=='event'|| !c.t|| !c.t.teams.some(function(r){return!!postFor(mgr,r);}))return;
c.t.fx.forEach(function(f){
if(f.res|| !f.a|| !f.b)return;
var e=eventFx(mgr,c,f);
if(!cur.fx.some(function(x){return x.k===e.k;}))out.push(e);
});
});
return out;
}



function divisionsView(mgr){
need(mgr);
var D=mgr.div;
var side=function(ref){var t=teamInfo(ref)||{};return{ref:ref,team:t.name,short:t.short,kit:clone(t.kit||{}),mine: !!postFor(mgr,ref)};};
var of=function(n,fmt){return domRefs(mgr.nation).filter(function(r){return divisionOf(mgr,r,fmt)===n;}).map(side);};
return{since:isObj(D)?D.since:null,move:TUNE.div.move,d1:of(1),d2:of(2),fc:{d1:of(1,'fc'),d2:of(2,'fc')},
log:(isObj(D)?D.log:[]).slice().reverse().map(function(x){var f=isObj(x.fc)?x.fc:{};return{season:x.s,up:(x.up||[]).map(side),down:(x.down||[]).map(side),fc:{up:(f.up||[]).map(side),down:(f.down||[]).map(side)}};}),
last:mgr.cur&&mgr.cur.divEnd?clone(mgr.cur.divEnd):null};
}

function attentionOf(mgr,p){
var load=0;
mgr.posts.forEach(function(x){load+=x.auto?0.5:1;});
var other=Math.max(0,load-(p.auto?0.5:1));
return{jobs:mgr.posts.length,cost:round1(TUNE.jobs.divided*other)};
}
function summary(mgr){
need(mgr);


var phone=null;
if(!mgr.posts.length&&mgr.cur&& !mgr.cur.ended)mgr.offers.forEach(function(o){if(o.bailout)phone=o;});
var fx=mgr.cur&& !mgr.cur.done&& !phone?advance(mgr):null;
return{id:mgr.id,name:mgr.name,nation:mgr.nation,season:mgr.season,week:mgr.cur?mgr.cur.week:0,rep:mgr.rep,record:clone(mgr.record),
posts:mgr.posts.map(function(p){return board(mgr,p.ref);}),next:fixtureView(mgr,fx),seasonOver: !!(mgr.cur&&mgr.cur.done),ended: !!(mgr.cur&&mgr.cur.ended),
offers:mgr.offers.map(clone),trophies:mgr.trophies.map(clone),unreadNews:mgr.news.filter(function(n){return!n.read&&num(n.s,0)>=mgr.season;}).length,
form:mgr.cur?mgr.cur.played.slice(-5).map(function(x){return x.w;}):[],youth:youth(mgr).intake.filter(function(y){return!y.signed&&y.scout&&y.scout.available;}).length,over: !!mgr.over,

auction:fx&&fx.kind==='auction'?auctionCard(mgr):null,auctionDone:mgr.cur&&mgr.cur.auctionDone?clone(mgr.cur.auctionDone):null,
phone:phone?clone(phone):null,

injured:fx&&fx.kind!=='auction'?injuredList(mgr,postFor(mgr,fx.a)?fx.a:fx.b):[],

shape:fx&&fx.kind!=='auction'&&hasDyn(postFor(mgr,fx.a)||postFor(mgr,fx.b))?squadShape(mgr,postFor(mgr,fx.a)?fx.a:fx.b):null,

asks:moodAsks(mgr).map(function(a){return{id:a.id,name:a.name,short:a.short,team:a.team};}),

approaches:derbyApproaches(mgr).map(function(a){return{id:a.id,name:a.name,short:a.short,team:a.team,byName:a.byName};}),

decision:decOpen(mgr)?decView(mgr):null,beat:beatView(mgr,fx&&fx.kind!=='auction'?fx:null)};
}






function seasonStory(mgr){
need(mgr);
var rv=mgr.review;
if(!rv|| !Array.isArray(rv.posts)|| !rv.posts.length)return null;
var rank={club:0,domestic:1,franchise:2,national:3},row=rv.posts.slice().sort(function(a,b){return rank[a.kind]-rank[b.kind];})[0];
var ti=teamInfo(row.ref)||{},sv=null;
try{sv=seasonView(mgr,row.ref);}catch(e){sv=null;}
var bat=sv&&sv.bat[0]?{name:sv.bat[0].name,runs:sv.bat[0].runs}:null,bowl=sv&&sv.bowl[0]?{name:sv.bowl[0].name,wkts:sv.bowl[0].wkts}:null;
var W=(PG().story)||{},lines=[],rec=row.record||{};
if(row.moved==='up')lines.push(W.up||'Promoted to Division 1.');
else if(row.moved==='down')lines.push(W.down||'Relegated to Division 2.');
if(row.movedFc==='up')lines.push(W.upFc||'Promoted to Division 1 of the four-day Championship.');
else if(row.movedFc==='down')lines.push(W.downFc||'Relegated to Division 2 of the four-day Championship.');
mgr.trophies.filter(function(t){return t.season===rv.season&&t.team===row.ref;}).forEach(function(t){lines.push((W.won||'Won the {comp}.').replace('{comp}',t.name));});
var D0=mgr.dyn&&mgr.dyn.products?mgr.dyn.products:{};
for(var id in D0)if(has(D0,id)&&D0[id].debut&&D0[id].debut.season===rv.season&&D0[id].debut.team===row.ref){var v=pview(id);lines.push(pron(W.debut||'{player} made {his} debut from the academy.',{pron:v}).replace('{player}',v?v.name:D0[id].name));break;}
var VW=W.verdict||{};
lines.push(VW[row.verdict]||'The board: '+row.verdict+'.');
if(row.loyalty)lines.push((W.fans||'The fans: {word}.').replace('{word}',String(row.loyalty.fansWord).toLowerCase()));

var dy=row.derby;
if(dy&&dy.rights&& !dy.held)lines.push(capWord(dy.say)+': '+(dy.rights==='yours'?'won, ':dy.rights==='theirs'?'lost, ':'level, ')+Math.max(dy.w,dy.l)+'-'+Math.min(dy.w,dy.l)+(dy.d?', '+dy.d+' drawn':'')+'.');
var stay=row.verdict!=='sacked'&&mgr.posts.some(function(p){return p.ref===row.ref;});

var split=row.divNext&&row.divFcNext&&row.divNext!==row.divFcNext;
var next= !stay?(W.nextMarket||'Next season: the job market.')
:split?(W.nextSplit||'Next season: {team} in Division {div} of the T20 and Division {fc} of the four-day game.').replace('{team}',ti.name||row.team).replace('{div}',row.divNext).replace('{fc}',row.divFcNext)
:row.divNext?(W.nextDiv||'Next season: {team} in Division {div}.').replace('{team}',ti.name||row.team).replace('{div}',row.divNext):(W.next||'Next season: more of the same, only better.');
var SHORT={nt20:'T20',fc:'four-day',tpl:'TPL'};
return{season:rv.season,ref:row.ref,team:ti.name||row.team,kind:row.kind,division:row.div||null,divNext:row.divNext||null,divFc:row.divFc||null,divFcNext:row.divFcNext||null,
finishes:(row.finishes||[]).map(function(f){var c=mgr.cur&&mgr.cur.comps[f.comp];return f.text+' · '+(c&&SHORT[c.compId]?SHORT[c.compId]+(c.div?', Division '+c.div:''):f.name);}),
record:{w:num(rec.w,0),l:num(rec.l,0),d:num(rec.d,0),t:num(rec.t,0)},
topBat:bat,topBowl:bowl,lines:lines,next:next};
}


function simSeason(mgr,o){
o=o||{};
var out=[];
for(var guard=0;guard<220;guard++){
var mm=startMatch(mgr,{auction:'auto'});
if(!mm)break;
if(isLevel(o.bat))mm.agg.defBat=o.bat;
if(isLevel(o.bowl))mm.agg.defBowl=o.bowl;
toEnd(mm,{commentary:false});
var r=completeMatch(mgr,mm);
if(r&&r.error)break;
out.push(r);
}
return out;
}














var CATS=['WK','BA','AL','FA','SP'];
var A_SOUND={bid:'paddle','new':'paddle',going1:'tick',going2:'tick',sold:'hammer',unsold:'thud',round:'bell',done:'bell'};
function AC(){return TUNE.auction;}
function frRefs(){return PD().FRANCHISES.map(function(f){return'tpl:'+f.id;});}


function aRefs(A){
var F=frRefs();
if(!A|| !isObj(A.teams))return F;
var out=F.filter(function(r){return!!A.teams[r];});
Object.keys(A.teams).forEach(function(r){if(out.indexOf(r)<0)out.push(r);});
return out;
}

function tplRefs(mgr){
var c=mgr&&mgr.cur&&mgr.cur.comps?mgr.cur.comps.tpl:null;
return c&&Array.isArray(c.teams)&&c.teams.length?c.teams.slice():frRefs();
}
function hostOf(ref){var f=PD().franchise(String(ref).slice(4));return f?f.nation:null;}
function personaOf(ref){return AC().persona[String(ref).slice(4)]||'nerd';}
function isMega(season){return(Math.max(1,season)-1)%AC().cycle===0;}
function nextMega(season){var c=AC().cycle;return season+c-((Math.max(1,season)-1)%c);}
function catOf(v){return v.keeper?'WK':v.role==='batter'?'BA':isAR(v.role)?'AL':v.role==='spin'?'SP':'FA';}
function rawCat(r){return r.k?'WK':r.r==='batter'?'BA':r.r==='allrounder_pace'||r.r==='allrounder_spin'?'AL':r.r==='spin'?'SP':'FA';}
var RKI=null;

function rawWorth(r){
if(!RKI){RKI={};PD().RATING_KEYS.forEach(function(k,i){RKI[k]=i;});}
var K=RKI,q=r.q||[],sp=r.y==='offspin'||r.y==='legspin';
var b=0.22*q[K.timing]+0.18*q[K.power]+0.18*q[K.placement]+0.16*q[K.vsPace]+0.16*q[K.vsSpin]+0.1*q[K.temperament];
var w=sp?0.34*q[K.accuracy]+0.3*q[K.movement]+0.24*q[K.variation]+0.06*q[K.pace]+0.06*q[K.stamina]
:0.3*q[K.accuracy]+0.26*q[K.pace]+0.24*q[K.movement]+0.12*q[K.variation]+0.08*q[K.stamina];
var v=r.r==='batter'?b+(r.k?1:0):r.r==='pace'||r.r==='spin'?w:(b+w)/2+3;
return isFinite(v)?v:0;
}

function aPrice(q){var C=AC().price,d=Math.min(num(q,0)-C.q0,C.c<0? -C.b/(2*C.c):1e9);return C.p0*Math.exp(C.b*d+C.c*d*d);}
function aInc(price){var I=AC().inc;for(var i=0;i<I.length;i++)if(price<I[i][0])return I[i][1];return I[I.length-1][1];}
function aBase(q,capped){
var C=AC(),m=aPrice(q)*C.baseShare,b=C.base[C.base.length-1];
for(var i=0;i<C.base.length;i++)if(C.base[i]<=m){b=C.base[i];break;}
return capped?b:Math.min(b,C.uncappedMax);
}


function recScore(id,cat){
var W=Wd(),R=AC().record,s={inns:0,no:0,runs:0,balls:0,bBalls:0,bRuns:0,wkts:0};
if(!W||typeof W.stats!=='function')return 0;
['T20','T20I'].forEach(function(f){var x=null;try{x=W.stats(id,f);}catch(e){x=null;}if(x)for(var k in s)if(has(s,k))s[k]+=num(x[k],0);});
var bat=0,bowl=0,wb=0,ww=0;
if(cat!=='FA'&&cat!=='SP'&&s.inns>=R.inns&&s.balls>0){
var avg=s.runs/Math.max(1,s.inns-s.no),sr=s.runs*100/s.balls;
bat=clamp((sr-R.sr)/7,-3,3)+clamp((avg-R.avg)/7,-2,2);wb=Math.min(1,s.inns/25);
}
if(cat!=='BA'&&cat!=='WK'&&s.bBalls>=R.balls){
var econ=s.bRuns*6/s.bBalls,w4=s.wkts*24/s.bBalls;
bowl=clamp((R.econ-econ)*1.1,-3,3)+clamp((w4-R.w4)*2.5,-2,2);ww=Math.min(1,s.bBalls/600);
}
return round1(cat==='AL'?0.6*(bat*wb+bowl*ww):cat==='FA'||cat==='SP'?bowl*ww:bat*wb);
}



function aRow(id){
var v=pview(id);
if(!v|| !v.ratings||v.status==='retired')return null;
var V=AC().value,cat=catOf(v),w=worthOf(v),age=num(v.age,27),form=num(v.form,50),rec=recScore(id,cat);
var capped= !!v.squad|| !!(v.caps&&(v.caps.T20I||v.caps.ODI||v.caps.Test));
var ageA=age<=21?V.age[0]:age<=25?V.age[1]:age<=30?0:age<=32?V.age[2]:age<=34?V.age[3]:V.age[4];
var room=age<=24?Math.max(0,num(v.potential,w)-w)*V.room:0;
var q=w+V.form*(form-50)+rec+ageA+room+(v.star?V.star:0)+(capped?V.capped:0);
var qn=w+2*V.form*(form-50)+2*rec+ageA+room;
return{q:round1(q),qn:round1(qn),c:cat,n:v.nation,a:age,w:Math.round(w),fo:form,
f:(v.star?1:0)|(capped?2:0)|(v.role==='allrounder_spin'?4:0)|(v.role==='allrounder_pace'?8:0),b:aBase(q,capped)};
}


function aTeamNew(purse){return{purse:purse,spent:0,ids:[],ov:0,n:{WK:0,BA:0,AL:0,FA:0,SP:0},price:{},prev:[]};}
function aAdd(A,ref,id,price){
var T=A.teams[ref],P=A.P[id];
if(!T)return false;
for(var r in A.teams)if(has(A.teams,r)&&A.teams[r].ids.indexOf(id)>=0)return false;
T.ids.push(id);T.price[id]=price;T.spent+=price;
if(P){T.n[P.c]=(T.n[P.c]|0)+1;if(P.n!==hostOf(ref))T.ov++;}
return true;
}
function aLeft(T){return T.purse-T.spent;}

function aReserve(T){var C=AC();return Math.max(0,C.squad.min-T.ids.length-1)*C.minBase;}
function aMiss(T){var R=AC().roles,m=0;CATS.forEach(function(c){m+=Math.max(0,R[c][0]-(T.n[c]|0));});return m;}


function aBlock(A,ref,id,price){
var C=AC(),T=A.teams[ref],P=A.P[id];
if(!T|| !P)return'player';
if(T.ids.indexOf(id)>=0)return'already';
var slots=C.squad.max-T.ids.length;
if(slots<=0)return'squad';
if(P.n!==hostOf(ref)&&T.ov>=C.squad.overseas)return'overseas';
if(aMiss(T)>=slots&&(T.n[P.c]|0)>=C.roles[P.c][0])return'roles';
if(price>aLeft(T)-aReserve(T))return'purse';
return null;
}


function aLoves(pers,A,ref,id){
var P=A.P[id];
if(!P)return false;
if(pers==='spin')return P.c==='SP'|| !!(P.f&4);
if(pers==='pace')return P.c==='FA'|| !!(P.f&8);
if(pers==='youth')return P.a<=23;
if(pers==='local')return P.n===hostOf(ref);
if(pers==='stars')return!!(P.f&1)||P.q>=80;
if(pers==='bargain')return!(P.f&2);
if(pers==='loyal')return!!A.teams[ref]&&A.teams[ref].prev.indexOf(id)>=0;
return false;
}

function aPersona(pers,A,ref,id){
var X=AC().personas[pers]||{},P=A.P[id],spin=P.c==='SP'|| !!(P.f&4),pace=P.c==='FA'|| !!(P.f&8),m=1;
if(pers==='stars')m=(P.f&1)||P.q>=80?X.star:(P.f&2)?1:X.uncapped;
else if(pers==='spin')m=spin?X.spin:pace?X.pace:1;
else if(pers==='pace')m=pace?X.pace:spin?X.spin:1;
else if(pers==='youth')m=P.a<=23?X.young:P.a>=31?X.old:1;
else if(pers==='local')m=P.n===hostOf(ref)?X.local:X.overseas;
else if(pers==='bargain')m=aPrice(P.q)>500000?X.dear:(P.f&2)?1:X.uncapped;
else if(pers==='loyal')m=A.teams[ref]&&A.teams[ref].prev.indexOf(id)>=0?X.own:1;
return num(m,1);
}



function aNeed(A,ref,id){
var C=AC(),N=C.need,T=A.teams[ref],P=A.P[id],X=C.personas[ref===A.human?'assistant':personaOf(ref)]||{};
var R=(X.roles&&X.roles[P.c])||C.roles[P.c],have=T.n[P.c]|0;
var slots=C.squad.max-T.ids.length,miss=aMiss(T);
if(slots<=0)return 0;
if(have<R[0])return N.under*(miss>=slots-1?N.urgent:1);
if(miss>=slots)return 0;
if(have<R[1])return N.short;
var best=0;
T.ids.forEach(function(x){var Q=A.P[x];if(Q&&Q.c===P.c&&Q.q>best)best=Q.q;});
return P.q>=best+N.gap?N.upgrade:N.full;
}

function aScarcity(A,li){
var C=AC(),lot=A.lots[li],P=A.P[lot.id],supply=0,demand=0;
for(var j=li+1;j<A.lots.length;j++){var o=A.lots[j];if(o.st==='q'&&o.r===lot.r){var Q=A.P[o.id];if(Q&&Q.c===P.c&&Q.q>=P.q-3)supply++;}}
for(var ref in A.teams)if(has(A.teams,ref))demand+=Math.max(0,C.roles[P.c][1]-(A.teams[ref].n[P.c]|0));
return clamp(1+C.scarcity*Math.log(Math.max(0.25,demand)/Math.max(1,supply)),C.scarcityRange[0],C.scarcityRange[1]);
}

function aValue(A,ref,li,sc){
var C=AC(),lot=A.lots[li],id=lot.id,T=A.teams[ref],P=A.P[id];
var pers=ref===A.human?'assistant':personaOf(ref),X=C.personas[pers]||{};
if(!T|| !P||aBlock(A,ref,id,lot.base))return 0;
var need=aNeed(A,ref,id);
if(!need)return 0;
var v=aPrice(pers==='nerd'||pers==='assistant'?P.qn:P.q)*aPersona(pers,A,ref,id)*need*sc;
if(X.ownOverseas&&P.n!==hostOf(ref)&&T.ov>=X.ownOverseas)v*=0.4;
var u=(hash(A.seed+':v:'+ref+':'+id+':'+lot.r)%10007)/10007;
v*=1+(u*2-1)*C.noise*num(X.noise,1);
if(lot.r===2&&T.ids.length<C.squad.min)v=Math.max(v,lot.base);
var slots=C.squad.max-T.ids.length,left=aLeft(T);

left-=C.plan*num(X.planMul,1)*Math.max(0,C.squad.min-T.ids.length-1);

if(X.want&&X.save&& !aLoves(pers,A,ref,id)){
var loved=0;
T.ids.forEach(function(x){if(aLoves(pers,A,ref,x))loved++;});
left-=X.save*Math.max(0,Math.min(X.want-loved,slots-1));
}
v=Math.min(v,left*clamp(C.capShare[0]/Math.max(1,slots),C.capShare[1],C.capShare[2])*num(X.cap,1),left-aReserve(T),C.maxShare*T.purse);
return v>=lot.base?Math.floor(v):0;
}

function aHumanMax(A,li){
var lot=A.lots[li],me=A.human,T=me?A.teams[me]:null;
if(!T)return 0;
var v=A.auto?aValue(A,me,li,aScarcity(A,li)):0,t=A.targets?num(A.targets[lot.id],0):0;
if(t>0&& !aBlock(A,me,lot.id,lot.base))v=Math.max(v,Math.min(t,aLeft(T)-aReserve(T)));
return v>=lot.base?Math.floor(v):0;
}
function aTaken(A){var t={};for(var ref in A.teams)if(has(A.teams,ref))A.teams[ref].ids.forEach(function(id){t[id]=ref;});return t;}
function aLatest(A){var m={};A.lots.forEach(function(lot){m[lot.id]=lot;});return m;}


function aEst(A,ref,id,pers){var P=A.P[id];return aPrice(pers==='nerd'||pers==='assistant'?P.qn:P.q)*aPersona(pers,A,ref,id);}

function aRetainPick(A,ref,pers){
var C=AC(),R=C.retain,T=A.teams[ref],host=hostOf(ref),est={},out=[],ov=0,capped=0;
var on=T.prev.filter(function(id){return A.P[id]&&A.P[id].a<=C.pool.maxAge;});
on.forEach(function(id){est[id]=aEst(A,ref,id,pers)*R.margin;});
on.sort(function(a,b){return est[b]-est[a]||(a<b? -1:1);});
for(var i=0;i<on.length&&out.length<R.max;i++){
var id=on[i],P=A.P[id],isOv=P.n!==host,isCap= !!(P.f&2),price=isCap?R.slabs[capped]:R.uncapped;
if((isOv&&ov>=R.overseas)||price===undefined||est[id]<price)continue;
out.push([id,price]);
if(isOv)ov++;
if(isCap)capped++;
}
return out;
}




function aKeepPick(A,ref,book,pers){
var C=AC(),K=C.release,B=(book&&book[ref])||{},T=A.teams[ref],host=hostOf(ref),rows=[],out=[],ov=0,spent=0;
T.prev.forEach(function(id){
var P=A.P[id];
if(!P)return;
var sal=B[id]?num(B[id][0],P.b):P.b,val=aEst(A,ref,id,pers);
if(val<K.overpaid*sal||(P.a>=K.age&&val<sal))return;
rows.push({id:id,sal:sal,val:val,ov:P.n!==host});
});
rows.sort(function(a,b){return b.val-a.val||(a.id<b.id? -1:1);});
rows.forEach(function(x){
if(out.length>=K.keep||(x.ov&&ov>=C.squad.overseas)||spent+x.sal>C.purse-C.minBase*Math.max(0,C.squad.min-out.length-1))return;
out.push([x.id,x.sal]);spent+=x.sal;
if(x.ov)ov++;
});
var ratio={},val={};
rows.forEach(function(x){ratio[x.id]=x.val/Math.max(1,x.sal);val[x.id]=x.val;});
while(out.length>K.min&&C.purse-spent<K.chest*(C.squad.max-out.length)){
var worst=0;
for(var i=1;i<out.length;i++)if(ratio[out[i][0]]<ratio[out[worst][0]]||(ratio[out[i][0]]===ratio[out[worst][0]]&&out[i][0]<out[worst][0]))worst=i;
spent-=out[worst][1];
out.splice(worst,1);
}
return aRoleRoom(A,out,val);
}


function aRoleRoom(A,out,val){
var C=AC(),R=C.roles;
for(var g=0;g<20;g++){
var n={WK:0,BA:0,AL:0,FA:0,SP:0},miss=0;
out.forEach(function(k){n[A.P[k[0]].c]++;});
CATS.forEach(function(c){miss+=Math.max(0,R[c][0]-n[c]);});
if(miss<=C.squad.max-out.length)break;
var worst= -1;
out.forEach(function(k,i){var c=A.P[k[0]].c;if(n[c]>R[c][0]&&(worst<0||num(val[k[0]],0)<num(val[out[worst][0]],0)))worst=i;});
if(worst<0)break;
out.splice(worst,1);
}
return out;
}



function aCreate(o){
o=o||{};
var C=AC(),season=Math.max(1,Math.floor(num(o.season,1))),kind=o.kind==='mega'||o.kind==='mini'?o.kind:isMega(season)?'mega':'mini';
var A={v:1,season:season,kind:kind,seed:num(o.seed,hash('auction:'+season))>>>0,phase:'pre',human:o.human||null,auto:false,
targets:{},nom:[],teams:{},P:{},lots:[],li: -1,cur:null,round:1,seq:0,log:[],pre:{},sug:null,sal:{},feedN:{}};
var book=isObj(o.book)?o.book:{};
(Array.isArray(o.refs)&&o.refs.length?o.refs:frRefs()).forEach(function(ref){
var T=A.teams[ref]=aTeamNew(C.purse);
rosterOf(ref).forEach(function(id){if(!A.P[id]){var P=aRow(id);if(P)A.P[id]=P;}if(A.P[id])T.prev.push(id);});
});
aRefs(A).forEach(function(ref){
var pers=ref===A.human?'assistant':personaOf(ref);
A.pre[ref]=kind==='mega'?aRetainPick(A,ref,pers):aKeepPick(A,ref,book,pers);
if(ref!==A.human)A.pre[ref].forEach(function(k){aAdd(A,ref,k[0],k[1]);});
});
if(A.human&&A.teams[A.human]){
A.sug=clone(A.pre[A.human]);
var B=book[A.human]||{};
A.teams[A.human].prev.forEach(function(id){A.sal[id]=B[id]?num(B[id][0],A.P[id].b):A.P[id].b;});
}else{A.human=null;aConfirm(A);}
return A;
}


function aRetain(A,ids){
var C=AC(),R=C.retain;
if(!A.human||A.phase!=='pre')return{error:'phase'};
if(A.kind!=='mega')return{error:'kind'};
ids=(Array.isArray(ids)?ids:[]).filter(function(id,i,a){return a.indexOf(id)===i;});
if(ids.length>R.max)return{error:'count'};
var T=A.teams[A.human],host=hostOf(A.human),out=[],ov=0,capped=0,cost=0;
for(var i=0;i<ids.length;i++){
var id=ids[i],P=A.P[id];
if(!P||T.prev.indexOf(id)<0)return{error:'player',id:id};
if(P.n!==host&& ++ov>R.overseas)return{error:'overseas'};
var price=(P.f&2)?R.slabs[capped++]:R.uncapped;
out.push([id,price]);cost+=price;
}
A.pre[A.human]=out;
return{ok:true,cost:cost,costText:money(cost),left:C.purse-cost,leftText:money(C.purse-cost)};
}



function aRelease(A,ids){
var C=AC();
if(!A.human||A.phase!=='pre')return{error:'phase'};
if(A.kind!=='mini')return{error:'kind'};
ids=Array.isArray(ids)?ids:[];
var T=A.teams[A.human],host=hostOf(A.human),out=[],ov=0,cost=0;
for(var i=0;i<ids.length;i++)if(T.prev.indexOf(ids[i])<0)return{error:'player',id:ids[i]};
T.prev.forEach(function(id){if(ids.indexOf(id)>=0)return;out.push([id,A.sal[id]]);cost+=A.sal[id];if(A.P[id].n!==host)ov++;});
if(out.length>C.squad.max)return{error:'squad'};
if(ov>C.squad.overseas)return{error:'overseas'};
var n={WK:0,BA:0,AL:0,FA:0,SP:0},miss=0;
out.forEach(function(k){n[A.P[k[0]].c]++;});
CATS.forEach(function(c){miss+=Math.max(0,C.roles[c][0]-n[c]);});
if(miss>C.squad.max-out.length)return{error:'roles'};
if(cost>C.purse-C.minBase*Math.max(0,C.squad.min-out.length))return{error:'purse'};
A.pre[A.human]=out;
return{ok:true,kept:out.length,cost:cost,costText:money(cost),left:C.purse-cost,leftText:money(C.purse-cost)};
}

function aConfirm(A){
if(A.phase!=='pre')return false;
if(A.human)(A.pre[A.human]||[]).forEach(function(k){aAdd(A,A.human,k[0],k[1]);});
aPool(A);
A.phase='live';
return true;
}



function aCandidates(A,rows){
var C=AC().pool,w=W0(),own={},hosts={},all=[],per={},top=0,out=[];
aRefs(A).forEach(function(ref){hosts[hostOf(ref)]=(hosts[hostOf(ref)]|0)+1;A.teams[ref].prev.forEach(function(id){own[id]=1;});A.teams[ref].ids.forEach(function(id){own[id]=1;});});
for(var id in w.P){
if(!has(w.P,id)||own[id])continue;
var r=w.P[id];
if(r.x||r.pro|| !r.q||num(r.a,99)>C.maxAge||(r.t&&String(r.t).indexOf('club:')===0))continue;
all.push([id,rawWorth(r),r.c]);
}
all.sort(function(a,b){return b[1]-a[1]||(a[0]<b[0]? -1:1);});
all.forEach(function(x){
var isTop=x[1]>=C.minW&&top<C.scan,local=hosts[x[2]]&&(per[x[2]]|0)<C.hostScan*hosts[x[2]];
if(!isTop&& !local)return;
if(isTop)top++;
if(hosts[x[2]])per[x[2]]=(per[x[2]]|0)+1;
var P=rows[x[0]]||aRow(x[0]);
if(P){rows[x[0]]=P;out.push(x[0]);}
});
out.sort(function(a,b){return rows[b].q-rows[a].q||(a<b? -1:1);});
return out;
}


function aPool(A){
var C=AC(),PO=C.pool,mega=A.kind==='mega',own=aTaken(A),chosen=[],seen={},rows={},slots=0,hosts={};
aRefs(A).forEach(function(ref){slots+=Math.max(0,C.squad.max-A.teams[ref].ids.length);hosts[hostOf(ref)]=1;});
var target=Math.round(slots*(mega?PO.mega:PO.mini));
var add=function(id){if(seen[id]||own[id])return;var P=A.P[id]||rows[id];if(!P)return;A.P[id]=P;seen[id]=1;chosen.push(id);};
aRefs(A).forEach(function(ref){A.teams[ref].prev.forEach(function(id){if(A.P[id]&&A.P[id].a<=PO.maxAge&&A.P[id].q>=PO.minQ)add(id);});});
var cand=aCandidates(A,rows),i;
aRefs(A).forEach(function(ref){
var h=hostOf(ref),nh=aRefs(A).filter(function(r){return hostOf(r)===h;}).length,want=(mega?PO.locals:PO.localsMini)*nh,k=chosen.filter(function(id){return A.P[id].n===h;}).length;
for(i=0;i<cand.length&&k<want;i++)if(!seen[cand[i]]&&rows[cand[i]].n===h){add(cand[i]);k++;}
});
var k2=0,wantO=mega?PO.overseas:PO.overseasMini;
for(i=0;i<cand.length&&k2<wantO;i++)if(!seen[cand[i]]&& !hosts[rows[cand[i]].n]){add(cand[i]);k2++;}
['WK','SP'].forEach(function(cat){
var want=Math.ceil(PO.roleMin*aRefs(A).length*(mega?1:0.5)),have=chosen.filter(function(id){return A.P[id].c===cat;}).length;
for(var j=0;j<cand.length&&have<want;j++)if(!seen[cand[j]]&&rows[cand[j]].c===cat){add(cand[j]);have++;}
});
for(i=0;i<cand.length&&chosen.length<target;i++)add(cand[i]);
aSets(A,chosen);
}



function aSets(A,ids){
var C=AC(),S=C.sets,rng=rngFor(A.seed+':sets'),groups={},sets=[];
var rows=ids.slice().sort(function(a,b){return A.P[b].q-A.P[a].q||(a<b? -1:1);});
var mq=rows.filter(function(id){return A.P[id].f&2;}).slice(0,A.kind==='mega'?S.marquee:S.marqueeMini);
rows.forEach(function(id){if(mq.indexOf(id)>=0)return;var P=A.P[id],code=(P.f&2?'':'U')+P.c;(groups[code]||(groups[code]=[])).push(id);});
if(mq.length)sets.push({code:'MARQUEE',ids:mq});
[['BA','AL','WK','FA','SP'],['UBA','UAL','UWK','UFA','USP']].forEach(function(order){
for(var k=0;k<60;k++){
var any=false;
order.forEach(function(code){var part=(groups[code]||[]).slice(k*S.size,(k+1)*S.size);if(part.length){any=true;sets.push({code:code+(k+1),ids:part});}});
if(!any)break;
}
});
sets.forEach(function(s){
shuffled(s.ids,rng).forEach(function(id){
A.lots.push({id:id,set:s.code,base:s.code==='MARQUEE'?Math.max(A.P[id].b,C.marqueeBase):A.P[id].b,st:'q',r:1,to:null,price:0,bids:0});
});
});
}



function aOpen(A,li){
var C=AC(),lot=A.lots[li],sc=aScarcity(A,li),max={},order=[],key={};
aRefs(A).forEach(function(ref){if(ref===A.human)return;var m=aValue(A,ref,li,sc);if(m>0){max[ref]=m;order.push(ref);}});

var rw=false;
if(A.rival&&A.human&&A.rival!==A.human&&A.targets&&A.targets[lot.id]){var rv=aRivalMax(A,li,max[A.rival]||0);if(rv>num(max[A.rival],0)){if(!max[A.rival])order.push(A.rival);max[A.rival]=rv;rw=true;}}
order.forEach(function(ref){var u=(hash(A.seed+':o:'+ref+':'+lot.id+':'+lot.r)%10007)/10007;key[ref]=max[ref]*(C.entry[0]+C.entry[1]*u);});
order.sort(function(a,b){return key[b]-key[a]||(a<b? -1:1);});
A.li=li;
A.cur={i:li,price:0,holder:null,max:max,order:order,active:[],out:[],going:0,bids:0,hist:[],auto:false,hmax:0,done:false};
if(rw)A.cur.rw=true;
return aEv(A,'open',null,lot.base);
}
function aPeek(A){for(var i=A.li+1;i<A.lots.length;i++)if(A.lots[i].st==='q')return i;return-1;}
function aMaxOf(A,L,ref){return ref===A.human?(L.auto?L.hmax:0):num(L.max[ref],0);}
function aCan(A,L,ref,price){return aMaxOf(A,L,ref)>=price&& !aBlock(A,ref,A.lots[L.i].id,price);}
function aWhy(A,L,ref,next){var b=aBlock(A,ref,A.lots[L.i].id,next);return b==='purse'?'purse':b?'rules':'value';}



function aStep(A){
if(A.phase!=='live'&&A.phase!=='accel')return null;
var L=A.cur;
if(!L||L.done)return aNextLot(A);
var lot=A.lots[L.i],next=L.holder?L.price+aInc(L.price):lot.base,i,r;
for(i=0;i<L.active.length;i++){
r=L.active[i];
if(r!==L.holder&& !aCan(A,L,r,next)){L.active.splice(i,1);L.out.push(r);return aEv(A,'out',r,L.price,{why:aWhy(A,L,r,next)});}
}
var bidder=null,fresh=false;
for(i=0;i<L.active.length&& !bidder;i++){r=L.active[i];if(r!==L.holder&&aCan(A,L,r,next))bidder=r;}
if(!bidder){
var cands=L.order.slice();
if(L.auto&&A.human&&L.hmax>0)cands.push(A.human);
for(i=0;i<cands.length&& !bidder;i++){r=cands[i];if(r!==L.holder&&L.active.indexOf(r)<0&&L.out.indexOf(r)<0&&aCan(A,L,r,next)){bidder=r;fresh=true;}}
}
if(bidder){
if(fresh)L.active.push(bidder);
L.price=next;L.holder=bidder;L.bids++;L.going=0;
L.hist.push([bidder,next]);
if(L.hist.length>8)L.hist.shift();
return aEv(A,fresh&&L.bids>1?'new':'bid',bidder,next);
}
if(L.going<2){L.going++;return aEv(A,L.going===1?'going1':'going2',L.holder,L.holder?L.price:lot.base);}
return aHammer(A);
}


function aBid(A){
var L=A.cur;
if(!A.human|| !L||L.done||(A.phase!=='live'&&A.phase!=='accel'))return{error:'closed'};
if(L.holder===A.human)return{error:'holder'};
var lot=A.lots[L.i],next=L.holder?L.price+aInc(L.price):lot.base,why=aBlock(A,A.human,lot.id,next);
if(why)return{error:why,price:next,priceText:money(next)};
L.price=next;L.holder=A.human;L.bids++;L.going=0;L.mine=true;
L.hist.push([A.human,next]);
if(L.hist.length>8)L.hist.shift();
return aEv(A,'bid',A.human,next);
}
function aHammer(A){
var L=A.cur,lot=A.lots[L.i],war=[];
L.done=true;
lot.bids=L.bids;
L.hist.forEach(function(h){if(war.indexOf(h[0])<0)war.push(h[0]);});
L.out.forEach(function(r){if(war.indexOf(r)<0)war.push(r);});
if(war.length>=2)lot.war=war.slice(0,4);
if(L.holder){lot.st='sold';lot.to=L.holder;lot.price=L.price;aAdd(A,L.holder,lot.id,L.price);return aEv(A,'sold',L.holder,L.price);}
lot.st='unsold';
return aEv(A,'unsold',null,lot.base);
}
function aNextLot(A){
A.cur=null;
var i=aPeek(A);
if(i>=0)return aOpen(A,i);
return A.round===1?aAccelerate(A):aOffice(A);
}
function aAccBase(A,id){var C=AC();return Math.max(C.minBase,Math.round(A.P[id].b*C.accel.baseCut/5000)*5000);}


function aAccelerate(A){
var C=AC(),last=aLatest(A),unsold=[],nom={};
for(var id in last)if(has(last,id)&&last[id].st==='unsold')unsold.push(id);
unsold.sort(function(a,b){return A.P[b].q-A.P[a].q||(a<b? -1:1);});
aRefs(A).forEach(function(ref){
if(ref===A.human&& !A.auto)return;
var T=A.teams[ref],want=Math.max(C.accel.nominate,C.squad.min-T.ids.length+1),k=0;
unsold.forEach(function(x){if(k<want&& !aBlock(A,ref,x,aAccBase(A,x))&&aNeed(A,ref,x)>0){nom[x]=1;k++;}});
});
(A.nom||[]).forEach(function(x){if(last[x]&&last[x].st==='unsold')nom[x]=1;});
var ids=unsold.filter(function(x){return nom[x];});
A.round=2;A.phase='accel';
ids.forEach(function(x){A.lots.push({id:x,set:'ACC',base:aAccBase(A,x),st:'q',r:2,to:null,price:0,bids:0});});
return aEv(A,'round',null,0,{count:ids.length});
}


function aOffice(A){
var C=AC(),signed=0;
aRefs(A).forEach(function(ref){
var T=A.teams[ref];
for(var g=0;g<30&&T.ids.length<C.squad.max&&(T.ids.length<C.squad.min||aMiss(T)>0);g++){
var cats=CATS.filter(function(c){return(T.n[c]|0)<C.roles[c][0];}),id=aOfficePick(A,ref,cats);
if(!id)break;
var price=Math.max(0,Math.min(C.minBase,aLeft(T)));
A.lots.push({id:id,set:'OFFICE',base:price,st:'sold',r:3,to:ref,price:price,bids:0});
aAdd(A,ref,id,price);
signed++;
}
});
A.phase='done';A.cur=null;
return aEv(A,'done',null,0,{office:signed});
}
function aOfficePick(A,ref,cats){
var C=AC(),own=aTaken(A),last=aLatest(A),host=hostOf(ref),best=null,bk= -Infinity,id;
var consider=function(x){
if(own[x])return;
var P=A.P[x];
if(!P||(cats.length&&cats.indexOf(P.c)<0)||aBlock(A,ref,x,0))return;
var k=P.q+(P.n===host?2:0);
if(k>bk){bk=k;best=x;}
};
for(id in last)if(has(last,id)&&last[id].st==='unsold')consider(id);
if(best)return best;
var w=W0(),cand=[],localsOnly=A.teams[ref].ov>=C.squad.overseas;
for(id in w.P){
if(!has(w.P,id)||own[id])continue;
var r=w.P[id];
if(r.x||r.pro|| !r.q||r.fr||(r.t&&(String(r.t).indexOf('tpl:')===0||String(r.t).indexOf('club:')===0))||num(r.a,99)>C.pool.maxAge)continue;
if((cats.length&&cats.indexOf(rawCat(r))<0)||(localsOnly&&r.c!==host))continue;
cand.push([id,rawWorth(r)+(r.c===host?2:0)]);
}
cand.sort(function(a,b){return b[1]-a[1]||(a[0]<b[0]? -1:1);});
for(var i=0;i<cand.length&&i<60&& !best;i++){
if(!A.P[cand[i][0]]){var P2=aRow(cand[i][0]);if(!P2)continue;A.P[cand[i][0]]=P2;}
consider(cand[i][0]);
}
return best;
}
function aEv(A,t,ref,price,extra){
var L=A.cur,li=L?L.i:A.li,lot=li>=0&&t!=='round'&&t!=='done'?A.lots[li]:null;
A.seq=(A.seq|0)+1;
var ev={t:t,n:A.seq,lot:lot?li:null,id:lot?lot.id:null,team:ref||null,price:price||0,priceText:money(price||0),sound:A_SOUND[t]||null};
if(extra)for(var k in extra)if(has(extra,k))ev[k]=extra[k];
ev.line=aLine(A,ev);
if(t==='sold'&&price>=AC().feed.big)ev.aside=aLine(A,ev,'big');
A.log.push([t,ev.lot,ref||null,price||0]);
if(A.log.length>40)A.log.shift();
if(aTape&&aTape.A===A&&lot&&aTape.ev.length<8000)aTapeEv(A,ev,lot);
return ev;
}



var aTape=null,aLastTape=null;
function aTapeEv(A,ev,lot){
var P=A.P[lot.id]||{},e={t:ev.t,lot:ev.lot,id:ev.id,team:ev.team,price:ev.price,line:ev.line||null};
if(ev.aside)e.aside=ev.aside;
if(ev.t==='open'){e.base=lot.base;e.set=aSetName(lot.set);e.ovr=P.w;e.capped= !!(P.f&2);}
aTape.ev.push(e);
}
function aTapeStart(A){
aTape={A:A,season:A.season,kind:A.kind,human:A.human||null,ev:[],
teams:aRefs(A).map(function(ref){var T=A.teams[ref],ti=teamInfo(ref)||{};return{ref:ref,name:ti.name||ref,short:ti.short||ti.name||ref,code:ti.code||null,kit:clone(ti.kit||{}),left:T?aLeft(T):0};})};

var L=A.cur;
if(L&& !L.done&&A.lots[L.i]){
var lot=A.lots[L.i],P=A.P[lot.id]||{};
aTape.ev.push({t:'open',lot:L.i,id:lot.id,team:null,price:lot.base,line:null,base:lot.base,set:aSetName(lot.set),ovr:P.w,capped: !!(P.f&2)});
(L.hist||[]).forEach(function(hx){aTape.ev.push({t:'bid',lot:L.i,id:lot.id,team:hx[0],price:hx[1],line:null});});
}
}
function aTapeEnd(){var t=aTape;aTape=null;if(t){delete t.A;aLastTape=t;}return t;}

function aLine(A,ev,force){
if(!force&&A.rival&&A.cur&&A.cur.rw){var rl=aRivalLine(A,ev);if(rl)return rl;}
var Ls=(MD().AUCTION||{}).lines||{},lot=ev.lot!==null&&ev.lot!==undefined?A.lots[ev.lot]:null,v=lot?pview(lot.id):null,L=A.cur;
var ti=ev.team?teamInfo(ev.team):null,other=null;
if(L&&L.hist)for(var i=L.hist.length-1;i>=0&& !other;i--)if(L.hist[i][0]!==ev.team)other=L.hist[i][0];
var oi=other?teamInfo(other):null,nat=v?PD().nation(v.nation):null;
var rw=v?roleWord(v.role):null,cnt=ev.count!==undefined?ev.count:null;
var vars={player:v?v.name:null,role:rw,aRole:rw?aWord(rw):null,ARole:rw?aWord(rw,true):null,nation:nat?nat.name:null,team:ti?ti.name:null,
other:oi?oi.name:null,price:money(ev.price),base:lot?money(lot.base):null,n:lot?ev.lot+1:null,count:cnt,
lots:cnt===null?null:cnt+(cnt===1?' lot':' lots')};
var key=force||(ev.t==='bid'?(L&&L.bids>=6&&other?'war':'bid'):ev.t==='going1'||ev.t==='going2'?'going'
:ev.t==='out'?(ev.why==='purse'?'outPurse':ev.team&&ev.team!==A.human&&personaOf(ev.team)==='nerd'?'outNerd':'out')
:ev.t==='round'&& !cnt?'roundNone':ev.t);
var list=Ls[key];
if(!list|| !list.length)return null;
if(key==='going')return fill(list[ev.t==='going1'?0:1],vars)||fill(list[list.length-1],vars);
return line(list,vars,A.seed+':'+key+':'+ev.n);
}


function aResolve(A,out){
var L=A.cur,evs=[];
if(!L||L.done)return evs;
if(!L.auto){L.auto=true;L.hmax=out?0:aHumanMax(A,L.i);}
else if(out)L.hmax=0;
for(var g=0;g<1000&&A.cur===L&& !L.done;g++)evs.push(aStep(A));
return evs;
}

function aRun(A,onEv){
if(A.phase==='pre')aConfirm(A);
for(var g=0;g<20000&&(A.phase==='live'||A.phase==='accel');g++){
if(A.cur&& !A.cur.done){aResolve(A).forEach(function(ev){if(onEv)onEv(ev);});continue;}
var ev=aStep(A);
if(onEv&&ev)onEv(ev);
}
return A;
}


function dropFromTeam(w,ref,id){if(ref&&w.teams[ref])w.teams[ref]=w.teams[ref].filter(function(x){return x!==id;});}
function provinceOf(code){
var n=PD().nation(code),best=null,bn=Infinity;
if(!n|| !n.provinces.length)return null;
n.provinces.forEach(function(pv){var k=rosterOf('dom:'+pv.id).length;if(k<bn){bn=k;best='dom:'+pv.id;}});
return best;
}



function frJoin(id,ref){
var W=Wd(),w=W0(),r=recOf(id);
if(!w|| !r)return false;
if(W&&typeof W.franchise==='function'){try{var x=W.franchise(id,ref);if(x===true||(x&&x.ok))return true;}catch(e){}}
var own=r.t&&String(r.t).indexOf('tpl:')===0?r.t:null;
if(own===ref||r.fr===ref)return true;
if(r.fr){dropFromTeam(w,r.fr,id);delete r.fr;}
if(own){var pv=provinceOf(r.c);if(!pv|| !moveTo(id,pv)){dropFromTeam(w,own,id);r.t=null;}}
var L=w.teams[ref]||(w.teams[ref]=[]);
if(L.indexOf(id)<0)L.push(id);
r.fr=ref;
if(r.lv&& !r.lv[1])r.lv[1]=w.season;
w.dirty=true;
return true;
}


function frLeave(id,ref){
var W=Wd(),w=W0(),r=recOf(id);
if(!w|| !r)return false;
if(W&&typeof W.franchise==='function'){try{var x=W.franchise(id,null);if(x===true||(x&&x.ok))return true;}catch(e){}}
if(r.fr===ref){dropFromTeam(w,ref,id);delete r.fr;}
else if(r.t===ref){var to=provinceOf(r.c);if(!to|| !moveTo(id,to)){dropFromTeam(w,ref,id);r.t=null;}}
else dropFromTeam(w,ref,id);
w.dirty=true;
return true;
}


function aApply(A,book){
var season=A.season,until=nextMega(season)-1,buyer={},old=clone(book||{});
aRefs(A).forEach(function(ref){A.teams[ref].ids.forEach(function(id){buyer[id]=ref;});});
aRefs(A).forEach(function(ref){A.teams[ref].ids.forEach(function(id){if(rosterOf(ref).indexOf(id)<0)frJoin(id,ref);});});
aRefs(A).forEach(function(ref){rosterOf(ref).forEach(function(id){if(buyer[id]!==ref)frLeave(id,ref);});});
aRefs(A).forEach(function(ref){
var T=A.teams[ref],B=book[ref]={},O=old[ref]||{};
T.ids.forEach(function(id){var o=O[id];B[id]=A.kind==='mini'&&Array.isArray(o)&&o[0]===T.price[id]?o:[T.price[id],until,season];});
});
A.phase='applied';
var w=W0();
if(w)w.dirty=true;
return aSummary(A);
}
function aSummary(A){
var C=AC(),last=aLatest(A),sold=[],unsold=[],spend=0,office=0,steal=null,big=null;
A.lots.forEach(function(lot){if(lot.st==='sold'&&last[lot.id]===lot){if(lot.r===3)office++;else{sold.push(lot);spend+=lot.price;}}});
for(var id in last)if(has(last,id)&&last[id].st==='unsold')unsold.push(id);
sold.sort(function(a,b){return b.price-a.price||(a.id<b.id? -1:1);});
var row=function(lot){
var v=pview(lot.id),ti=teamInfo(lot.to)||{},P=A.P[lot.id]||{};
return{id:lot.id,name:v?v.name:lot.id,short:v?v.short:'',role:v?v.role:null,team:lot.to,teamName:ti.name||null,price:lot.price,priceText:money(lot.price),
base:lot.base,set:aSetName(lot.set),q:P.q,ovr:P.w,bids:lot.bids|0,war:lot.war||null};
};
sold.forEach(function(lot){var P=A.P[lot.id];if(P&&P.q>=C.feed.stealQ){var k=lot.price/aPrice(P.q);if(!steal||k<steal.k)steal={lot:lot,k:k};}});
unsold.forEach(function(x){var P=A.P[x];if(P&&(!big||P.q>A.P[big].q))big=x;});
var teams={};
aRefs(A).forEach(function(ref){var T=A.teams[ref];teams[ref]={spent:T.spent,left:aLeft(T),size:T.ids.length,overseas:T.ov,n:clone(T.n),kept:(A.pre[ref]||[]).length};});
return{season:A.season,kind:A.kind,sold:sold.length,unsold:unsold.length,office:office,spend:spend,spendText:money(spend),
top:sold.slice(0,10).map(row),steal:steal&&steal.k<=C.feed.steal?row(steal.lot):null,
unsoldBig:big?{id:big,name:(pview(big)||{}).name||big,q:A.P[big].q}:null,teams:teams,human:A.human,
mine:A.human?sold.filter(function(l){return l.to===A.human;}).map(row):[],
retained:(function(){var o={};aRefs(A).forEach(function(ref){o[ref]=(A.pre[ref]||[]).map(function(k){return k[0];});});return o;})()};
}


function aSetName(code){
var m= /^([A-Z]+)(\d*)$/.exec(String(code||'')),base=m?m[1]:String(code||''),k=m&&m[2]? +m[2]:0,S=(MD().AUCTION||{}).sets||{};
var name=S[base]||base;
return k>1?name+' '+k:name;
}
function aTeamCard(A,ref){
var C=AC(),T=A.teams[ref],info=teamInfo(ref)||{},pers=ref===A.human?'manager':personaOf(ref),PS=((MD().AUCTION||{}).personas||{})[pers]||{};
var left=aLeft(T),maxBid=Math.max(0,left-aReserve(T));
return{ref:ref,name:info.name,short:info.short,code:info.code,kit:clone(info.kit||{}),host:hostOf(ref),mine:ref===A.human,rival: !!A.rival&&ref===A.rival?A.rp||true:false,
persona:{id:pers,name:PS.name||pers,line:PS.line||''},purse:T.purse,spent:T.spent,left:left,leftText:money(left),maxBid:maxBid,maxBidText:money(maxBid),
squad:T.ids.length,squadMin:C.squad.min,squadMax:C.squad.max,overseas:T.ov,overseasMax:C.squad.overseas,roles:clone(T.n),
needs:CATS.filter(function(c){return(T.n[c]|0)<C.roles[c][1];}).map(function(c){return{cat:c,have:T.n[c]|0,want:C.roles[c][1],must:(T.n[c]|0)<C.roles[c][0]};})};
}
function aPlayerCard(A,id,viewer){
var v=pview(id),P=A.P[id]||{},W=Wd(),st=null;
if(!v)return null;
try{st=W?W.stats(id,'T20'):null;}catch(e){st=null;}
var est=Math.round(aPrice(num(P.qn,50))/5000)*5000;
return{id:id,name:v.name,short:v.short,role:v.role,roleWord:roleWord(v.role),cat:P.c||catOf(v),nation:v.nation,nationName:(PD().nation(v.nation)||{}).name||v.nation,
age:v.age,ovr:worthOf(v),form:v.form,star: !!v.star,real: !!v.real,capped: !!(P.f&2),keeper: !!v.keeper,look:v.look||null,
overseas:viewer?v.nation!==hostOf(viewer):null,team:v.team,teamName:v.teamName,franchise:v.franchiseName||null,
t20:st?{m:st.m,runs:st.runs,avg:st.avg,sr:st.sr,wkts:st.wkts,econ:st.econ}:null,
base:P.b,baseText:money(P.b),estimate:est,estimateText:money(est)};
}
function aTargetRows(A){
var last=aLatest(A);
return Object.keys(A.targets||{}).map(function(id){
var v=pview(id),l=last[id];
return{id:id,name:v?v.name:id,max:A.targets[id],maxText:money(A.targets[id]),status:l?(l.st==='q'?'waiting':l.st):'none',to:l?l.to||null:null,price:l?l.price||0:0};
});
}
function aPreView(A){
var C=AC(),me=A.human,T=A.teams[me],chosen={},sug={},cost=0;
(A.pre[me]||[]).forEach(function(k){chosen[k[0]]=k[1];cost+=k[1];});
(A.sug||[]).forEach(function(k){sug[k[0]]=k[1];});
return{kind:A.kind,slabs:clone(C.retain.slabs),uncapped:C.retain.uncapped,max:A.kind==='mega'?C.retain.max:C.squad.max,
overseasMax:A.kind==='mega'?C.retain.overseas:C.squad.overseas,cost:cost,costText:money(cost),left:C.purse-cost,leftText:money(C.purse-cost),
squad:T.prev.map(function(id){
var c=aPlayerCard(A,id,me);
if(!c)return null;
c.keep=has(chosen,id);c.price=has(chosen,id)?chosen[id]:null;c.priceText=has(chosen,id)?money(chosen[id]):null;
c.salary=A.sal[id]||null;c.salaryText=A.sal[id]?money(A.sal[id]):null;c.suggested=has(sug,id);
return c;
}).filter(Boolean)};
}



function aView(A){
var C=AC(),L=A.cur,lot=L?A.lots[L.i]:null,me=A.human,all=0,done=0;
A.lots.forEach(function(x){if(x.r<3){all++;if(x.st!=='q')done++;}});
var out={season:A.season,kind:A.kind,phase:A.phase,round:A.round,auto: !!A.auto,purse:C.purse,purseText:money(C.purse),
rules:{min:C.squad.min,max:C.squad.max,overseas:C.squad.overseas,retain:C.retain.max,retainOverseas:C.retain.overseas,roles:clone(C.roles)},
timer:clone(C.timer),teams:aRefs(A).map(function(ref){return aTeamCard(A,ref);}),my:me?aTeamCard(A,me):null,
progress:{lots:all,done:done},lot:null,upcoming:[],targets:aTargetRows(A),pre:A.phase==='pre'&&me?aPreView(A):null,
log:A.log.slice(-8).map(function(x){return{t:x[0],lot:x[1],team:x[2],price:x[3],priceText:money(x[3])};})};
if(lot){
var next=L.holder?L.price+aInc(L.price):lot.base,why= !me?'none':L.done?'closed':L.holder===me?'holder':aBlock(A,me,lot.id,next),hi=L.holder?teamInfo(L.holder)||{}:null;
out.lot={index:L.i,number:L.i+1,set:aSetName(lot.set),setCode:lot.set,round:lot.r,player:aPlayerCard(A,lot.id,me),base:lot.base,baseText:money(lot.base),
price:L.price,priceText:money(L.price),holder:hi?{ref:L.holder,name:hi.name,short:hi.short,mine:L.holder===me}:null,
next:next,nextText:money(next),going:L.going,bids:L.bids,done:L.done,status:lot.st,soldTo:lot.to||null,target:me?A.targets[lot.id]||null:null,
paddles:aRefs(A).map(function(ref){
var info=teamInfo(ref)||{};
return{ref:ref,short:info.short,code:info.code,kit:clone(info.kit||{}),mine:ref===me,rival: !!A.rival&&ref===A.rival,
state:L.holder===ref?'holder':L.active.indexOf(ref)>=0?'in':L.out.indexOf(ref)>=0?'out':L.max[ref]?'keen':'idle'};
}),
canBid:{ok: !why,why:why||null}};
}
for(var i=(L?L.i:A.li)+1,k=0;i<A.lots.length&&k<5;i++){
if(A.lots[i].st!=='q')continue;
var v=pview(A.lots[i].id);
out.upcoming.push({id:A.lots[i].id,name:v?v.name:A.lots[i].id,role:v?v.role:null,set:aSetName(A.lots[i].set),base:A.lots[i].base,baseText:money(A.lots[i].base),target: !!(me&&A.targets[A.lots[i].id])});
k++;
}
return out;
}

function aPoolRows(A,o){
o=o||{};
var last=aLatest(A),me=A.human,out=[];
A.lots.forEach(function(lot,i){
if(last[lot.id]!==lot||(o.status&&lot.st!==o.status))return;
var P=A.P[lot.id]||{};
if(o.cat&&P.c!==o.cat)return;
var v=pview(lot.id);
out.push({lot:i,number:i+1,id:lot.id,name:v?v.name:lot.id,short:v?v.short:'',role:v?v.role:null,cat:P.c,nation:P.n,age:P.a,ovr:P.w,form:P.fo,
capped: !!(P.f&2),star: !!(P.f&1),overseas:me?P.n!==hostOf(me):null,set:aSetName(lot.set),round:lot.r,base:lot.base,baseText:money(lot.base),
estimate:Math.round(aPrice(num(P.qn,50))/5000)*5000,estimateText:money(Math.round(aPrice(num(P.qn,50))/5000)*5000),
status:lot.st==='q'?'waiting':lot.st,to:lot.to||null,price:lot.price||0,priceText:lot.price?money(lot.price):null,target:me?A.targets[lot.id]||null:null});
});
return out;
}


function auctionOk(A){return isObj(A)&&A.v===1&&isObj(A.teams)&&Array.isArray(A.lots)&&isObj(A.P)&&typeof A.phase==='string'&&typeof A.season==='number';}
function auctionDue(mgr,fx){var c=mgr.cur;return!!(fx&&c&&c.comps&&c.comps.tpl&& !c.auctionDone&&fx.w>AC().week);}
function openAuction(mgr){
var fp=post(mgr,'franchise'),tpl=mgr.tpl||(mgr.tpl={book:{},last:null});
var A=aCreate({season:mgr.season,seed:hash(mgr.id+':auction:'+mgr.season),human:fp&&fp.since<=mgr.season?fp.ref:null,book:tpl.book,refs:tplRefs(mgr)});
return A&&A.human?auctionRival(mgr,A,fp):A;
}

function auctionCard(mgr){
var A=mgr.cur&&mgr.cur.auction,tp=mgr.cur&&mgr.cur.comps?mgr.cur.comps.tpl:null;
if(!A|| !auctionOk(A))return null;
var fp=A.human?postFor(mgr,A.human):null;
return{kind:'auction',key:'auction:'+mgr.season,week:AC().week,title:'Auction day',auction:A.kind,stage:A.kind==='mega'?'The mega auction':'The mini auction',
competition:tp?compName(mgr,tp):'Premier T20 League',phase:A.phase,team:A.human?teamInfo(A.human):null,post:fp?fp.kind:null,
purse:AC().purse,purseText:money(AC().purse),left:A.human?aLeft(A.teams[A.human]):null,format:'T20',formatKey:'T20'};
}
function mA(mgr){need(mgr);if(mgr.__preview)return mgr.__preview;var A=mgr.cur&&mgr.cur.auction;return A&&auctionOk(A)&&A.phase!=='applied'?A:null;}




function auctionPreview(mgr){
need(mgr);
var fp=post(mgr,'franchise'),human=fp?fp.ref:frRefs()[0];
var A=aCreate({season:mgr.season,kind:'mega',seed:hash(mgr.id+':preview:'+mgr.season),human:human,book:mgr.tpl?mgr.tpl.book:{},refs:tplRefs(mgr)});
aConfirm(A);
var mq=A.lots.filter(function(l){return l.set==='MARQUEE';});
A.lots=(mq.length>=8?mq:A.lots).slice(0,10);
A.preview=true;
Object.defineProperty(mgr,'__preview',{value:A,enumerable:false,writable:true,configurable:true});
var v=aView(A);v.preview=true;
return v;
}
function endPreview(mgr){if(mgr&&mgr.__preview){mgr.__preview=null;return{ok:true};}return{ok:true,none:true};}

function aReact(mgr,A,ev){
if(A&&A.preview)return;
if(!ev||(ev.t!=='sold'&&ev.t!=='unsold')||ev.lot===null)return;
var C=AC().feed,lot=A.lots[ev.lot],P=A.P[lot.id],v=pview(lot.id),ti=ev.team?teamInfo(ev.team):null,F=A.feedN||(A.feedN={});
if(!P|| !v)return;
var vars={player:v.short||v.name,pron:v,team:ti?ti.name:null,price:money(ev.price),base:money(lot.base),coach:mgr.short};
if(ev.t==='sold'&&ev.price>=C.big&&(F.big|0)<2){F.big=(F.big|0)+1;ev.feed=feedPost(mgr,'auction_big',vars);}
else if(ev.t==='sold'&&P.q>=C.stealQ&&ev.price<=C.steal*aPrice(P.q)&& !F.steal&&lot.r<3){F.steal=1;ev.feed=feedPost(mgr,'auction_steal',vars);}
else if(ev.t==='unsold'&&P.q>=C.unsoldQ&& !F.unsold&&lot.r===1){F.unsold=1;ev.feed=feedPost(mgr,'auction_unsold',vars);}
}
function aOn(mgr,A){return function(ev){aReact(mgr,A,ev);};}

function auctionRunAll(mgr){
var A=mgr.cur&&mgr.cur.auction;
if(!A)return null;
if(A.human&& !postFor(mgr,A.human))A.auto=true;
aTapeStart(A);
try{aRun(A,aOn(mgr,A));}finally{aTapeEnd();}
return auctionFinish(mgr);
}

function auctionAuto(mgr){var A=mgr.cur&&mgr.cur.auction;if(!A)return null;A.auto=true;return auctionRunAll(mgr);}


function auctionFinish(mgr){
var cur=mgr.cur,A=cur&&cur.auction;
if(!A)return cur&&cur.auctionDone&&mgr.tpl&&mgr.tpl.last?clone(mgr.tpl.last):{error:'none'};
if(A.phase!=='done')return{error:'live'};
var tpl=mgr.tpl||(mgr.tpl={book:{},last:null}),N=MD().NEWS||{},last=aLatest(A);
var sum=aApply(A,tpl.book),fp=A.human?postFor(mgr,A.human):null,ti=fp?teamInfo(fp.ref)||{}:null;
if(fp){
mgr.tactics[fp.ref]=fixTactics(mgr.tactics[fp.ref]||null);
mgr.tactics[fp.ref].xi.T20=autoXI(mgr,fp.ref,'T20');
setObjectives(mgr,fp);
}
var top=sum.top[0];
if(top)news(mgr,'auction',line(N.auction,{n:sum.sold,price:sum.spendText,player:top.name,team:top.teamName},mgr.id+':auc:'+mgr.season));
if(fp&&sum.mine.length){
var spent=0;
sum.mine.forEach(function(x){spent+=x.price;});
news(mgr,'auction',line(N.auction_mine,{n:sum.mine.length,price:money(spent),player:sum.mine[0].name},mgr.id+':aucm:'+mgr.season));
feedPost(mgr,'auction_mine',{team:ti.name,player:sum.mine[0].short,price:sum.mine[0].priceText,coach:mgr.short,n:sum.mine.length});
}

var dom=post(mgr,'domestic');
if(dom){
rosterOf(dom.ref).map(function(id){return last[id];}).filter(function(l){return l&&l.st==='sold'&&l.r<3&&l.to!==(fp&&fp.ref);})
.sort(function(a,b){return b.price-a.price||(a.id<b.id? -1:1);}).slice(0,3).forEach(function(l){
var v=pview(l.id),t=teamInfo(l.to)||{};
news(mgr,'auction',line(N.auction_ours,{player:v?v.name:l.id,team:t.name,price:money(l.price)},mgr.id+':auco:'+l.id+mgr.season));
});
}
tpl.last=sum;
if(fp&&sum.mine.length){try{bookBuys(mgr,fp.ref,sum.mine);}catch(e){}}
cur.auctionDone={season:sum.season,kind:sum.kind,sold:sum.sold,unsold:sum.unsold,spend:sum.spend,spendText:sum.spendText,top:sum.top.slice(0,3),mine:sum.mine.slice(0,5)};
cur.auction=null;
if(cur.pending&&cur.pending.kind==='auction')cur.pending=null;
return clone(sum);
}


function bookSync(mgr){
var tpl=mgr.tpl||(mgr.tpl={book:{},last:null}),until=nextMega(mgr.season)-1;
frRefs().forEach(function(ref){
var B=tpl.book[ref]||(tpl.book[ref]={}),keep={};
rosterOf(ref).forEach(function(id){keep[id]=1;if(!Array.isArray(B[id])){var P=aRow(id);B[id]=[P?P.b:AC().minBase,until,mgr.season];}});
for(var id in B)if(has(B,id)&& !keep[id])delete B[id];
});
}
var auctionApi={

due:function(mgr){var A=mgr&&mgr.cur&&mgr.cur.auction;return!!(A&&auctionOk(A)&&A.human&&A.phase!=='applied'&&postFor(mgr,A.human));},
card:function(mgr){return mgr&&mgr.cur?auctionCard(mgr):null;},
view:function(mgr){var A=mA(mgr);if(!A)return null;var v=aView(A);if(A.preview)v.preview=true;return v;},
pool:function(mgr,o){var A=mA(mgr);return A?aPoolRows(A,o):[];},
suggest:function(mgr){var A=mA(mgr);return A&&A.human?{kind:A.kind,ids:(A.sug||[]).map(function(k){return k[0];})}:null;},
retain:function(mgr,ids){var A=mA(mgr);return A?aRetain(A,ids):{error:'none'};},
release:function(mgr,ids){var A=mA(mgr);return A?aRelease(A,ids):{error:'none'};},
confirm:function(mgr){var A=mA(mgr);if(!A)return{error:'none'};return aConfirm(A)?{ok:true,lots:A.lots.length}:{error:'phase'};},
step:function(mgr){var A=mA(mgr);if(!A)return null;var ev=aStep(A);aReact(mgr,A,ev);return ev;},
bid:function(mgr){var A=mA(mgr);return A?aBid(A):{error:'none'};},

pass:function(mgr){var A=mA(mgr);if(!A|| !A.cur||A.cur.done)return[];var evs=aResolve(A,true);evs.forEach(aOn(mgr,A));return evs;},

simLot:function(mgr){var A=mA(mgr);if(!A|| !A.cur||A.cur.done)return[];var evs=aResolve(A,false);evs.forEach(aOn(mgr,A));return evs;},


simTo:function(mgr){
var A=mA(mgr);
if(!A)return{error:'none'};
if(A.phase==='pre')aConfirm(A);
var n=0,on=aOn(mgr,A);
for(var g=0;g<5000&&(A.phase==='live'||A.phase==='accel');g++){
if(A.cur&& !A.cur.done){var evs=aResolve(A,false);evs.forEach(on);n+=evs.length;continue;}
var nx=aPeek(A),target=nx>=0&&A.targets[A.lots[nx].id];
var ev=aStep(A);
n++;
on(ev);
if(target&&ev&&ev.t==='open')return{stopped:'target',events:n,open:ev};
if(ev&&ev.t==='round'&&A.human&& !A.auto)return{stopped:'round',events:n,round:ev};
}
return{stopped:'done',events:n};
},

simRest:function(mgr,o){
var A=mA(mgr);
if(!A)return{error:'none'};
if(o&&o.autopick!==undefined)A.auto= !!o.autopick;
if(!mgr.__preview)aTapeStart(A);
try{aRun(A,aOn(mgr,A));}finally{if(aTape&&aTape.A===A)aTapeEnd();}
return{ok:true,phase:A.phase,view:aView(A)};
},
autopick:function(mgr,on){var A=mA(mgr);if(!A)return{error:'none'};A.auto= !!on;return{ok:true,auto:A.auto};},

target:function(mgr,id,max){
var A=mA(mgr);
if(!A|| !A.human)return{error:'none'};
if(max===null){delete A.targets[id];return{ok:true,max:null};}
var last=aLatest(A)[id];
if(!last||last.st!=='q')return{error:'player'};
var m=Math.max(last.base,Math.round(num(max,aPrice(A.P[id].qn)*1.15)/5000)*5000);
A.targets[id]=m;
return{ok:true,max:m,maxText:money(m)};
},
targets:function(mgr){var A=mA(mgr);return A?aTargetRows(A):[];},

nominate:function(mgr,ids){
var A=mA(mgr);
if(!A|| !A.human)return{error:'none'};
var last=aLatest(A),added=0;
(Array.isArray(ids)?ids:[]).forEach(function(id){
if(!last[id]||last[id].st!=='unsold'||A.nom.indexOf(id)>=0)return;
A.nom.push(id);
if(A.round===2){A.lots.push({id:id,set:'ACC',base:aAccBase(A,id),st:'q',r:2,to:null,price:0,bids:0});}
added++;
});
return{ok:true,added:added};
},
finish:function(mgr){need(mgr);if(mgr.__preview)return{error:'preview'};return auctionFinish(mgr);},
preview:auctionPreview,endPreview:endPreview,

results:function(mgr){return mgr&&mgr.tpl&&mgr.tpl.last?clone(mgr.tpl.last):null;},



tape:function(mgr){var t=aLastTape;return t&&mgr&&(!mgr.season||t.season===mgr.season)?t:null;},

engine:{create:aCreate,run:aRun,step:aStep,bid:aBid,resolve:aResolve,retain:aRetain,release:aRelease,confirm:aConfirm,apply:aApply,
view:aView,pool:aPoolRows,summary:aSummary,row:aRow,price:aPrice,base:aBase,inc:aInc,value:aValue,block:aBlock,isMega:isMega,nextMega:nextMega}
};

api={
VERSION:VERSION,KEY:KEY,LEVELS:LEVELS,TUNE:TUNE,lastLoadInfo:null,

entitlement:entitlement,isUnlocked:isUnlocked,lock:lock,

slot:slot,useSlot:useSlot,healSlot:healSlot,slots:slots,copies:copies,load:load,save:save,migrate:migrate,remove:remove,keys:keysFor,savesLocked:savesLocked,
bindWorld:bindWorld,releaseWorld:releaseWorld,saveWorld:saveWorld,worldHook:hasHook,prepare:prepare,needsDomestic:needsDomestic,
saveLive:saveLive,loadLive:loadLive,clearLive:clearLive,
liveInfo:liveInfo,

teamsFor:teamsFor,create:create,summary:summary,posts:postsOf,post:post,teamInfo:teamInfo,offerWants:offerWants,

squad:squad,player:player,release:release,setContract:setContract,market:market,sign:sign,youth:youth,signYouth:signYouth,


book:bookApi,
legacy:{record:recordView,history:historyView,season:seasonView,hallOfFame:function(mgr){need(mgr);var L=legOf(mgr),h=hofCheck(mgr);return{inducted: !!L.hof,season:L.hof?L.hof.s:null,why:L.hof?L.hof.why:null,criteria:h.criteria};}},
jobsFor:jobsFor,setAuto:setAuto,jobs:jobsView,apply:applyJob,interview:function(mgr,ref){need(mgr);return interviewView(mgr,ref);},
answer:answerJob,negotiate:negotiate,resign:resign,predictions:function(mgr){need(mgr);return mgr.cur&&mgr.cur.pred?clone(mgr.cur.pred):null;},
expectation:function(mgr,ref){need(mgr);var p=postFor(mgr,ref)||mgr.posts[0];return p?expectation(mgr,p):[];},

homeGround:homeGroundView,setHomeGround:setHomeGround,

dynasty:{academy:academyView,intake:intakeView,recruit:recruit,letGo:function(mgr,ref,id){need(mgr);return letGo(mgr,ref,id,false);},
promote:function(mgr,ref,id){need(mgr);return promote(mgr,ref,id,false);},plans:plansView,setPlan:setPlanDyn,report:devReport,
scout:scoutReport,secondXI:function(mgr,ref){need(mgr);return secondView(mgr,ref||(mgr.posts.filter(hasDyn)[0]||{}).ref);},

training:trainingView,setTraining:function(mgr,id,track){return setTraining(mgr,id,track);},trainOptions:trainOptions,TRACKS:TRACKS,
products:productsView,facilities:facilitiesView,upgrade:upgrade,staff:staffAll,staffMarket:staffMarketView,hireStaff:hireStaff,
FOCUS:FOCUS,FOCUS_IDS:FOCUS_IDS},

formatKey:formatKey,formats:formatsOf,autoXI:autoXI,assistDiff:assistDiff,checkXI:checkXI,setXI:setXI,xi:xiFor,xiRoles:xiRoles,tactics:tactics,setTactic:setTactic,

fields:function(mgr){need(mgr);return fieldsOf(mgr);},saveField:saveFieldMgr,deleteField:deleteFieldMgr,

divisions:divisionsView,divisionOf:function(mgr,ref,fmt){return divisionOf(mgr,ref,fmt);},seasonStory:seasonStory,

stay:function(mgr,id){return stayOffer(mgr,id,false);},

injuries:function(mgr,ref){need(mgr);return injuredList(mgr,ref);},

morale:{of:function(mgr,id){need(mgr);var p=postOfMan(mgr,id);return moodRow(mgr,id,p?p.ref:null);},
asks:function(mgr){need(mgr);return moodAsks(mgr);},answer:moodAnswer,form:moodForm},

derby:derbyApi,


story:storyApi(),

oppCoach:function(mgr,ref){return oppCoach(mgr,ref);},

nextFixture:nextFixture,matchDay:matchDay,nextOdds:nextOdds,setPrep:setPrep,prepInfo:function(mgr){need(mgr);var fx=advance(mgr);return fx&&fx.kind!=='auction'?prepInfo(mgr,fx):null;},fixtures:fixtures,table:table,competitions:competitions,endSeason:endSeason,
acceptOffer:acceptOffer,declineOffer:declineOffer,advanceSeason:advanceSeason,board:board,feed:feed,news:newsList,simSeason:simSeason,

startMatch:startMatch,completeMatch:completeMatch,simMatch:simMatch,

auction:auctionApi,
match:{
create:friendly,ball:ballNow,over:overNow,innings:inningsNow,session:sessionNow,toEnd:toEnd,until:until,
plan:planNext,apply:applyPlanned,setAggression:setAggression,level:levelOf,info:info,control:control,view:viewModel,
calls:calls,call:call,toss:toss,tossCoin:tossCoin,handOver:handOver,handBack:handBack,on:on,ballOpts:ballOpts,
scorecard:function(mm){return FMx().scorecard(mm.fm);},hud:function(mm){return live(mm)||mm.fm.result?FMx().hud(mm.fm):null;},
usage:function(mm){return clone(mm.usage);},

tactical:tacView,setTactical:setTactical,presets:function(){return PLAN_IDS.map(function(id){var w=(((MD().TAC||{}).plans)||{})[id]||{};return{id:id,name:w.name||id,line:w.line||'',when:w.when||'',types:PLANS[id].types,obj:PLANS[id].obj,field:clone(PLANS[id].field)};});},
setPlan:setPlanTac,nextBall:nextBall,fatigue:fatigueAll,scout:scoutTac,overReport:overReport,
overs:function(mm){return tacOn(mm)?mm.tac.overs.map(function(o){return overReport(mm,o.over);}).filter(Boolean):[];},
battle:battle,interruptions:interruptions,applySuggestion:applySuggestion,analysis:analysis,

fields:fieldsMatch,fieldEditor:fieldEditor,saveField:saveFieldMatch,deleteField:deleteFieldMatch,fieldRule:function(mm){var i=cur(mm);return i?ruleNow(mm,i):null;}
},
settings:function(mgr){return clone(mgr.settings||{tactical:true});},setSetting:setSetting,
titleFacts:titleFacts,
workload:function(mgr,id){need(mgr);return round1(workload(mgr,id));},
PLANS:PLANS,


_bal:{batSit:batSit,aggSit:aggSit,planFits:planFits,fieldFits:fieldFits,parBall:parBall,tacticsReport:tacticsReport,finView:finView,sponsorFor:sponsorFor,
aiWindow:aiWindow,aiRole:aiRole,aiIdentity:aiIdentity,aiRoles:aiRoles,barNow:barNow,barWord:barWord,saleOf:saleOf},

_story:{storyOf:storyOf,beat:beat,beatsAfter:beatsAfter,beatsBefore:beatsBefore,decMake:decMake,decMatch:decMatch,ldBook:ldBook,DEC:DEC},
_fresh:{pick:freshPick,line:freshLine,fix:fixLineMem,RING_N:RING_N},
_tiltPlan:tiltPlan,_duelFor:duelFor,_wageFor:wageFor,_feeFor:feeFor,_rosterOf:rosterOf,_advance:advance,_standings:standings,_fixtureView:fixtureView,_venueFor:venueFor,_weatherFor:weatherFor,_recordResult:recordResult,

_buildTeam:function(ref,ids,format,roles){return buildTeam(ref,ids,format,roles||null);},

_injure:function(mgr,id,o){o=o||{};var p=mgr.posts[0],ref=o.ref||(p&&p.ref);injOf(mgr).p[id]={k:o.k||'hamstring',n:num(o.n,2),n0:num(o.n,2),bat: !!o.bat,s:mgr.season,w:mgr.cur?mgr.cur.week:0,ref:ref};return injOut(mgr,ref,id);},


_x:{need:need,W0:W0,pview:pview,recOf:recOf,activeId:activeId,rosterOf:rosterOf,moveTo:moveTo,teamInfo:teamInfo,teamInfo0:teamInfo0,postFor:postFor,post:post,
hasDyn:hasDyn,formatsOf:formatsOf,wageFor:wageFor,feeFor:feeFor,worthOf:worthOf,stars:stars,money:money,hash:hash,nameKey:nameKey,rngFor:rngFor,clamp:clamp,num:num,
isObj:isObj,clone:clone,has:has,round1:round1,news:news,feedPost:feedPost,line:line,fill:fill,pron:pron,morOf:morOf,moodNum:moodNum,moodShift:moodShift,
moodWord:moodWord,homegrown:homegrown,injury:injury,injOf:injOf,injOut:injOut,autoXI:autoXI,xiFor:xiFor,isFreeRef:isFreeRef,domRefs:domRefs,
wageBill:wageBill,acadIds:acadIds,academyView:academyView,promote:promote,divisionOf:divisionOf,rowFor:rowFor,recWorth:recWorth,surname:surname,
cleanName:cleanName,secondView:function(mgr,ref){return secondView(mgr,ref);},TUNE:TUNE,tierBand:tierBand,boardLine:boardLine,expectFor:expectFor,
rankIn:rankIn,domComps:domComps,compName:compName,BK:BK,
derbyOf:derbyOf,poolOf:poolOf,delegated:delegated,
oweFor:function(mgr,p,wage){return Math.round(num(wage,0)*seasonLeft(mgr,p)/500)*500;},

squadShape:squadShape,wantsWord:wantsWord,reviewWords:reviewWords,letGo:letGo,openVacancy:openVacancy,resultTail:resultTail,
staffMarketMake:staffMarketMake,dynPost:dynPost,dropStale:dropStale,makeStaff:makeStaff}
};
TC.Manager=api;
})(typeof window!=='undefined'?window:globalThis);
