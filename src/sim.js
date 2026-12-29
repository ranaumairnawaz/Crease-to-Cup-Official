

























































































































































































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var C=TC.Config,U=TC.Util;





var FORMATS={
T10:{overs:10,maxPerBowler:2,pp:2,death:2,spell:2,parRpo:11.2},
HUNDRED:{overs:20,ballsPerInnings:100,ballsPerSet:5,endChangeBalls:10,maxPerBowler:4,maxBallsPerBowler:20,pp:5,ppBalls:25,death:4,spell:2,parRpo:9.2},
T20:{overs:20,maxPerBowler:4,pp:6,death:5,spell:3,parRpo:8.6},
ODI:{overs:50,maxPerBowler:10,pp:10,death:10,spell:5,parRpo:5.8},



TEST:{overs:0,maxPerBowler:0,pp:12,death:0,spell:6,parRpo:3.3,days:5,dayOvers:90,sessionOvers:30,
newBall:80,followOn:200,followOn4:150,breakOvers:2}
};
function isHundredFmt(fm){return!!fm&&fm.format==='HUNDRED';}
function bpoFmt(fm){return isHundredFmt(fm)?5:6;}
function totalBallsFmt(fm,inn){
var ov=(inn&&isFinite(inn.oversLimit)?inn.oversLimit:(fm&&fm.overs)||0);
return isHundredFmt(fm)?100:ov*6;
}
function isTest(fm){return!!fm&&fm.format==='TEST';}


var PAR={bat:0.011,bowl:0.003,batAt:73.5,bowlAt:77};

var LEVELS={club:44,domestic:57,franchise:66,international:74};

var TUNING={








player:{sigma:{T20:1.05,HUNDRED:1.02,ODI:1.2,TEST:1.45},diff:{rookie:0.8,easy:1,normal:1,hard:1.15},bowlAcc:{T20:1,HUNDRED:1,ODI:0.92,TEST:0.95}},
setBalls:14,
sigmaMax:68,
sigmaMin:38,
sigmaTs:0.5,
sigmaQ:[0.78,0.5],
newSigma:0.3,
formSigma:0.004,
loftSigma:1.55,defSigma:0.85,misSigma:1.12,chaseWideSigma:1.25,
pressureSigma:0.25,
slowerEarly:38,

knuckle:{early:1.3,sigma:1.06,seen:0.3},



newBalls:{knUnlock:55,kn:{pp:[0.003,0.008],middle:[0.008,0.025],death:[0.03,0.08]},knFromSlower:1,
wbUnlock:20,wb:[0.02,0.05],wbSeam:2,wbPhase:{pp:1.5,middle:1,death:0.25}},
paceLate:10,
misBase:0.1,
misNew:0.6,
shoulderArms:0.06,
leaveX:0.22,
leaveIntent:0.66,leaveK:1.35,leaveMax:0.8,
chaseWideIntent:0.72,chaseWideK:1.1,
swayIntent:0.55,swayK:1.3,
defIntent:0.52,defK:1.5,defGood:0.18,defLoose:0.3,defMax:0.85,
loftStart:0.3,loftK:0.95,loftMax:0.85,loftHard:0.3,loftSetMin:0.45,


loftHardIntent:[0.8,1.5],
slogPower:1,
slogIntent:0.78,slogK:1.6,




eyeSigma:[1.08,1.03,1,0.98],eyeIntent:[-0.05,-0.02,0,0.015],


eyeEngine:0,
defPower:0.52,rotPower:[0.72,0.88],attackPower:1.0,
defUppish:0.12,rotUppish:0.55,driveUppish:0.85,
driveBase: -0.05,driveK:0.55,driveLoose:0.45,
freeHitIntent:0.9,


fieldRead:1,


duelRead:0.5,
looseSigma:0.7,
looseIntent:0.3,
fineAngle:104,
fineCtl:[0.3,0.55],

runRiskS:0.6,
runGo:0.05,
runSafe:[0.82,0.62],
runSafeMax:0.82,
legBye:0.36,
legByeLeg:0.14,
lbwShare:0.38,
lbwLeave:0.45,
bye:{fast:0.008,medium:0.006,spin:0.012},
stumpK:0.6,

runKind:8,



fineLegSwap:false,




intentFirst:{
T10:[0.86,0.68,0.76,0.92,1],
HUNDRED:[0.72,0.56,0.66,0.92,1],
T20:[0.6,0.44,0.56,0.9,1],
ODI:[0.34,0.24,0.36,0.6,0.9]
},
wicketIntent:0.075,
newBatIntent:0.12,
chaseK:0.4,
tailSkill:36,

test:{
intent:0.13,
newBat:0.08,
bigTotal:[420,0.08],
quick:0.34,
tail:0.12,
stumps:0.05,
chaseRr:[2.6,3.4],
chaseK:0.12,
block:0.04,
ballQ:0.09,
wearQ:[0.14,0.06],
wearTurn:0.6,
uneven:0.2,
rain:[0.22,18,90],
newSwing:0.25,
pinkQ:{twilight:0.05,night:0.03},
pinkSigma:{twilight:1.6,night:1.35},
baseQ:0.05,
runTime:1.08,
uppish:0.6,
leaveX:0.16,


fieldRead:0,duelRead:0.5,
sigma:1.16

},



















cheat:{
kmh0:175,
D:19.05,L:0.2,gamma:2.5,fade:0.3,Lm:0.3,


line0:{pace:0.35,spin:0.92},angle0:{pace:6.7,spin:14.5},rise0:{pace:15,spin:21},
bat:0.108,lineW:{pace:2,spin:4},angleW:15,riseW:15,
miss:[0.2,0.25],
moveEdge:0.4,
jab:0.25,
edgeMul:2.5,



noReact:0.9,reactPow:3
}
};


function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function lerp(a,b,t){return a+(b-a)*t;}
function r4(v){return Math.round(v*10000)/10000;}
function r1(v){return Math.round(v*10)/10;}
function rnd(rng){return typeof rng==='function'?rng():Math.random();}
function gauss(rng,mean,sd){
var u=1-rnd(rng),v=rnd(rng);
return mean+sd*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);
}
function mixSeed(seed,a,b){
var h=(seed>>>0)^Math.imul((a+1)>>>0,0x9E3779B1);
h=Math.imul(h^(h>>>15),0x85EBCA6B)^Math.imul((b+7)>>>0,0xC2B2AE35);
return(h^(h>>>13))>>>0;
}
function styleType(style){
if(style==='fast'||style==='medium'||style==='spin')return style;
if(style==='offspin'||style==='legspin')return'spin';
return'medium';
}


function spinDirOf(style,arm){return(style==='legspin'?1:style==='offspin'? -1:0)*(arm==='L'? -1:1);}
var RATING_KEYS=['timing','power','placement','vsPace','vsSpin','temperament',
'accuracy','pace','movement','variation','stamina','catching'];

function ratingsOf(p){
var src=p&&p.ratings?p.ratings:(p||{});
var out={};
for(var i=0;i<RATING_KEYS.length;i++)out[RATING_KEYS[i]]=clamp(num(src[RATING_KEYS[i]],40),0,99);
return out;
}
function batSkill(r){
r=r&&r.timing===undefined&&r.ratings?r.ratings:r;
r=ratingsOf(r);
return 0.3*r.timing+0.2*r.power+0.1*r.placement+0.15*r.vsPace+0.15*r.vsSpin+0.1*r.temperament;
}
function bowlSkill(r,type){
r=ratingsOf(r);
if(type==='spin')return 0.35*r.accuracy+0.35*r.movement+0.2*r.variation+0.05*r.pace+0.05*r.stamina;
return 0.33*r.accuracy+0.27*r.pace+0.25*r.movement+0.1*r.variation+0.05*r.stamina;
}
function formOf(p,d){return clamp(num(p&&p.form,d===undefined?50:d),0,100);}
function normDist(o){
var s=0,k,out={};
for(k in o)if(Object.prototype.hasOwnProperty.call(o,k)&&o[k]>0)s+=o[k];
for(k in o)if(Object.prototype.hasOwnProperty.call(o,k)&&o[k]>0)out[k]=r4(o[k]/s);
return out;
}







var PM_KEYS=['timingScale','powerMul','noiseMul','catchMul','edgeMul','perfectScale','loftMul','runTimeMul'],PM_LIM=[0.85,1.15];
function batMods(batRatings,bowlerType,form,extra){
var r=ratingsOf(batRatings);
var vs=bowlerType==='spin'?r.vsSpin:r.vsPace;
var f=clamp(num(form,50),0,100);
var ts=0.8+(clamp(r.timing,0,99)-30)*(0.55/65);
ts=clamp(ts,0.68,1.42)*(1+(vs-50)/500)*(1+(f-50)/1000);
var m={
timingScale:r4(ts),
powerMul:r4(clamp(0.9+0.002*r.power,0.9,1.1)),
noiseMul:r4(clamp(1.25-0.005*r.placement,0.75,1.25)),
catchMul:r4(clamp(1.1-0.002*r.placement,0.88,1.1)),
edgeMul:r4(clamp(1.15-0.003*r.temperament,0.85,1.15)),
runTimeMul:1,
nerve:r.temperament>=70
};
if(extra&&typeof extra==='object'){
for(var i=0;i<PM_KEYS.length;i++){
var x=extra[PM_KEYS[i]];
if(typeof x==='number'&&isFinite(x)&&x>0&&x!==1)m[PM_KEYS[i]]=r4(num(m[PM_KEYS[i]],1)*clamp(x,PM_LIM[0],PM_LIM[1]));
}
}
return m;
}
















var FEEL={from:70,mix:0.65,perfect:0.0047,perfectMax:1.4,loft:0.0006,gap:0.008,gapMax:0.6,edge:0.002,
fmt:{TEST:0.5}};

function feelAbove(r){
var v=clamp(num(r,0),0,99);
return 2*clamp(v-70,0,10)+3*clamp(v-80,0,10)+4*clamp(v-90,0,9);
}




function playerBatMods(batRatings,bowlerType,form,extra,format){
var m=batMods(batRatings,bowlerType,form,extra),r=ratingsOf(batRatings),F=FEEL;
var vs=bowlerType==='spin'?r.vsSpin:r.vsPace,fk=num(F.fmt[String(format||'').toUpperCase()],1);
m.perfectScale=r4(num(m.perfectScale,1)*Math.min(F.perfectMax,1+F.perfect*fk*feelAbove(F.mix*r.timing+(1-F.mix)*vs)));
m.loftMul=r4(num(m.loftMul,1)*(1+F.loft*feelAbove(r.power)));
m.goodGap=r4(Math.min(F.gapMax,F.gap*feelAbove(r.placement)));
m.edgeMul=r4(m.edgeMul*(1-F.edge*fk*feelAbove(r.temperament)));

return TC.Cheat&&typeof TC.Cheat.batMods==='function'?TC.Cheat.batMods(m):m;
}

function playerModsOf(o){
if(!o||typeof o!=='object')return null;
var out={bat:{},bowl:{},field:{},sim:{bat:0,bowl:0}};
['bat','bowl','field'].forEach(function(sec){
var s=o[sec];
if(!s||typeof s!=='object')return;
for(var k in s)if(typeof s[k]==='number'&&isFinite(s[k])&&s[k]>0)out[sec][k]=r4(clamp(s[k],0.5,1.5));
});
if(o.sim&&typeof o.sim==='object'){out.sim.bat=clamp(num(o.sim.bat,0),-10,10);out.sim.bowl=clamp(num(o.sim.bowl,0),-10,10);}
return out;
}


var LEN_Q={yorker:0.85,full:0.38,good:0.8,short:0.32,bouncer:0.6};
var LINE_Q={wide_off:0.1,off:0.8,middle:0.62,leg:0.28,wide_leg:0.05};

function deliveryQuality(d,traj){
if(!d)return 0.5;
if(typeof d.quality==='number')return clamp(d.quality,0,1);
return physicalQuality(d,traj);
}
function physicalQuality(d){
var L=num(LEN_Q[d.length],0.5),li=num(LINE_Q[d.line],0.5);
var spin=d.bowlerType==='spin';
var mv=spin?clamp(Math.abs(num(d.turn,0))/2.2,0,1):clamp(Math.abs(num(d.swing,0))/2.4,0,1);
var pace=spin?0.5:clamp((num(d.speed,33)-29)/12,0,1);
var q=0.35*L+0.25*li+0.2*mv+0.2*pace;
if(d.variation==='slower')q+=0.06;
else if(d.variation==='knuckle')q+=0.07;
else if(d.variation==='wobble')q+=0.02;
return clamp(q,0,1);
}


function otherShot(best,d,traj,rng){
var Sh=TC.Shots,opts=[],total=0;
for(var i=0;i<Sh.TYPES.length;i++){
var s=Sh.TYPES[i];
if(s===best)continue;
var w=0.15+Sh.compatibility(s,false,d,traj);
opts.push([s,w]);total+=w;
}
var x=rnd(rng)*total;
for(var j=0;j<opts.length;j++){x-=opts[j][1];if(x<=0)return opts[j][0];}
return opts[opts.length-1][0];
}




var DUEL_KEYS=[['sigmaMax','sigma'],['sigmaMin','sigma'],['misBase','mis'],['shoulderArms','shoulder'],['slowerEarly','early'],
['paceLate','late'],['leaveMax','leave'],['swayK','sway'],['loftSigma','loftSigma'],['looseIntent','looseIntent']];


var DUEL_T=null;
function duelTuning(dl){
if(!dl||typeof dl!=='object')return TUNING;
var T=DUEL_T||(DUEL_T={}),k;
for(k in TUNING)T[k]=TUNING[k];
for(var i=0;i<DUEL_KEYS.length;i++){
var p=DUEL_KEYS[i],v=num(dl[p[1]],1);
k=p[0];
if(v===1||typeof T[k]!=='number')continue;
T[k]=k==='shoulderArms'?Math.min(0.6,T[k]*v):k==='leaveMax'?clamp(T[k]*v,0,0.95):T[k]*v;
}
if(typeof dl.loft==='number'&&dl.loft)T.loftStart=clamp(T.loftStart+dl.loft,0,0.9);
return T;
}

function playerSigma(ctx){
var P=TUNING.player,f=ctx&&ctx.format==='TEST'?'TEST':ctx&&ctx.format==='ODI'?'ODI':'T20';
return num(P.sigma[f],1)*num(P.diff[ctx&&ctx.playerDifficulty],1);
}







var CHEEKY_AI={minFit:0.6,sigma:0.62,sigmaTest:1,thumb:8,
cover:[10,45],
aim:{dab:124,glance: -136}};
function aiCheekyFit(k,d,traj){
var BA=TC.BatAdv,x=num(d&&d.lineX,0),L=d?d.length:'good';
var fullGood=L==='full'||L==='good';
if(k==='dab')return fullGood&&x>0.04&&x<0.55?(d.bowlerType==='spin'?0.75:1):0;
if(k==='glance')return fullGood&&x<0.02&&x> -0.5?1:0;
return BA&&typeof BA.fitOf==='function'?BA.fitOf(k,d,traj):0;
}
function aiCheekyClip(k){
var BA=TC.BatAdv,CL=TC.Characters&&TC.Characters.CLIPS;
if(!CL)return true;
var ev=Object.prototype.hasOwnProperty.call(CL,k)&&CL[k]?CL[k].events:null;
return!!(ev&&typeof ev.contact==='number'&&isFinite(ev.contact))&&(k==='dab'||k==='glance'|| !BA||BA.clipFor(k)===k);
}

function aiCheeky(ck,d,traj,rng){
var BA=TC.BatAdv;
if(!BA|| !d|| !(num(ck.p,0)>0)|| !(rnd(rng)<ck.p))return null;
var mix=ck.mix||{},opts=[],tot=0,k;
for(k in mix){
if(!Object.prototype.hasOwnProperty.call(mix,k)|| !(mix[k]>0))continue;
var f=aiCheekyFit(k,d,traj);
if(f<CHEEKY_AI.minFit|| !aiCheekyClip(k))continue;
opts.push([k,mix[k]*f]);tot+=mix[k]*f;
}
if(!opts.length)return null;
var u=rnd(rng)*tot,pick=opts[opts.length-1][0];
for(var i=0;i<opts.length;i++){u-=opts[i][1];if(u<=0){pick=opts[i][0];break;}}
var A=CHEEKY_AI.aim[pick],cheeky=A===undefined;
var arc=cheeky&&BA.TUNING&&BA.TUNING.cheeky&&BA.TUNING.cheeky.arc?BA.TUNING.cheeky.arc[pick]:null;
var aim=(cheeky?(arc?arc[2]:0):A)+gauss(rng,0,CHEEKY_AI.thumb);
if(cheeky&&BA.cheekyFor(aim,d,traj)!==pick&&arc)aim=arc[2];


if(ck.close&&ck.close.length){
var lo=arc?arc[0]:aim-20,hi=arc?arc[1]:aim+20,best=null,bc= -1;
for(var th=lo;th<=hi;th+=3){
var m=99;
for(var j=0;j<ck.close.length;j++){
var cm=ck.close[j],dd=Math.abs(((th-num(cm.a,0)+540)%360)-180);
var room=dd-clamp(num(ck.clear,110)/Math.max(1,num(cm.r,10)),CHEEKY_AI.cover[0],CHEEKY_AI.cover[1]);
if(room<m)m=room;
}
var sc=m-0.1*Math.abs(th-aim);
if(m>=0&&sc>bc&&(!cheeky||BA.cheekyFor(th,d,traj)===pick)){bc=sc;best=th;}
}
if(best===null)return null;
aim=best;
}
return{shot:pick,aim:Math.round(aim*10)/10,mode:cheeky?'cheeky':null};
}
function smooth01(x){x=clamp(x,0,1);return x*x*(3-2*x);}


function ballFeel(d,traj){
var K=TUNING.cheat,av=traj.arrivalVel,vz=av?Math.max(1,Math.abs(av.z)):1,dev=0;
if(typeof traj.sample==='function'){
var ta=traj.arrival.t,tc=Math.max(0,ta-K.Lm),e=0.002,tb=traj.bounce?traj.bounce.t: -1;
if(Math.abs(tb-tc)<2*e&&tb+2*e<ta)tc=tb+2*e;
var p0=traj.sample(Math.max(0,tc-e)),p1=traj.sample(tc+e);
dev=Math.abs(traj.arrival.x-((p0.x+p1.x)/2+(p1.x-p0.x)/(2*e)*(ta-tc)));
}
return{kmh:num(d.speed,0)*3.6,dev:dev,
angle:av?Math.atan(Math.abs(av.x)/vz)*180/Math.PI:0,
rise:av?Math.atan(av.y/vz)*180/Math.PI:0};
}


function hurry(d,traj){
if(!d|| !d.cheat|| !traj|| !traj.arrival)return null;
var K=TUNING.cheat,v=num(d.speed,0),v0=K.kmh0/3.6,pace=0,line=0,angle=0,rise=0;
if(v>v0){
var look0=K.D/v0-K.L,look=Math.max(0,K.D/v-K.L);
pace=(1-Math.pow(look/look0,K.gamma))*smooth01((1-look/look0)/K.fade);
}
if(d.bentMove||d.bentBounce){
var f=ballFeel(d,traj),kd=d.bowlerType==='spin'?'spin':'pace';
if(d.bentMove){
line=smooth01((f.dev-K.line0[kd])/(K.bat*K.lineW[kd]));
angle=smooth01((f.angle-K.angle0[kd])/K.angleW);
}
if(d.bentBounce)rise=smooth01((f.rise-K.rise0[kd])/K.riseW);
}
var h=1-(1-pace)*(1-line)*(1-angle)*(1-rise);
return h>0?{h:r4(h),pace:r4(pace),line:r4(line),angle:r4(angle),rise:r4(rise)}:null;
}
function aiBat(o){
o=o||{};
var T=o.duel?duelTuning(o.duel):TUNING,Sh=TC.Shots;
var d=o.delivery,traj=o.traj,rng=o.rng||Math.random;
var b=o.batter||{},r=ratingsOf(b);
var ctx=o.matchCtx||{};
var intent=clamp(num(o.intent,0.5),0,1);


var fTest=ctx.format==='TEST';
var fRead=o.duel&&typeof o.duel.intent==='number'?o.duel.intent*(fTest?T.test.duelRead:T.duelRead):
o.field&&typeof o.field.intent==='number'?o.field.intent*(fTest?T.test.fieldRead:T.fieldRead):0;

if(fRead&& !(d&&d.loose))intent=clamp(intent+fRead,0,1);


var nd=o.nudge||null,loftStart=T.loftStart,leaveMax=T.leaveMax,ndSigma=1,ndMis=1,ndPower=1,ndRun=1;
if(nd){
if(typeof nd.intentAdd==='number'&&nd.intentAdd)intent=clamp(intent+nd.intentAdd,0,1);
if(typeof nd.loft==='number'&&nd.loft)loftStart=clamp(loftStart+nd.loft,0,0.9);
if(typeof nd.leave==='number'&&nd.leave!==1)leaveMax=clamp(T.leaveMax*nd.leave,0,0.95);
if(typeof nd.sigma==='number'&&nd.sigma>0)ndSigma=nd.sigma;
if(typeof nd.mis==='number'&&nd.mis>0)ndMis=nd.mis;

if(typeof nd.power==='number'&&nd.power>0)ndPower=nd.power;
if(typeof nd.run==='number'&&nd.run>0)ndRun=nd.run;
}
var eyeLv=ctx.eye&&typeof ctx.eye.level==='number'?clamp(Math.round(ctx.eye.level),0,3): -1;
if(eyeLv>=0)intent=clamp(intent+T.eyeIntent[eyeLv],0,1);
if(ctx.freeHit)intent=Math.max(intent,T.freeHitIntent);

if(d&&d.loose)intent=clamp(intent+T.looseIntent,0,1);

var rivalBat= !!(ctx.rival&&ctx.rival.mode==='bat'),rbp=rivalBat&&ctx.rival.plan?ctx.rival.plan:null;
if(rivalBat)intent=clamp(intent+num(rbp&&rbp.intent,RIVAL.intent),0,1);



if(rbp&&d&&d.length){
if(Array.isArray(rbp.wary)&&rbp.wary.indexOf(d.length)>=0)intent=clamp(intent-RIVAL.wary,0,1);
if(Array.isArray(rbp.feast)&&rbp.feast.indexOf(d.length)>=0)intent=clamp(intent+RIVAL.feast,0,1);
}
if(rbp&&typeof rbp.loft==='number')loftStart=clamp(loftStart-clamp(rbp.loft,0,0.2),0,0.9);
var type=d.bowlerType;
var vs=type==='spin'?r.vsSpin:r.vsPace;
var form=formOf(b,num(ctx.batterForm,50));
var read=clamp((0.45*r.timing+0.4*vs+0.15*r.temperament)/99*(rivalBat?clamp(num(rbp&&rbp.read,RIVAL.read),1,1.12):1),0.05,1);




var cdn=ctx.conditions,pinkSig=1,tr=ctx.tour;
if(cdn&& !o.duel){
if(tr&&(tr.id==='spin'?type==='spin':tr.id!=='slow'&&type!=='spin'))read=clamp(read+TOUR.tilt*tr.k*(vs-(r.vsPace+r.vsSpin)/2)/99,0.05,1);
if(tr&&tr.away)read=clamp(read*(1-TOUR.pen*tr.k*(1-clamp(num(b.isPlayer?tr.fam:null,TOUR.aiFam)/TOUR.full,0,1))),0.05,1);
var lb=type!=='spin'&&cdn.ball?cdn.ball.phase:null;
if(lb&&T.test.pinkSigma[lb])pinkSig=T.test.pinkSigma[lb];
}
var set=clamp(num(ctx.batterBalls,T.setBalls)/T.setBalls,0,1);
var q=deliveryQuality(d,traj);
var best=Sh.bestShotFor(d,traj);
var y=traj&&traj.arrival?traj.arrival.y:0.6;
var bouncer=y>Sh.TUNING.bouncerHeight;

var mods=batMods(r,type,form,b.isPlayer&&ctx.playerMods?ctx.playerMods.bat:null);

var testBat=ctx.format==='TEST';
if(testBat)mods.runTimeMul=T.test.runTime;
var res={shot:null,lofted:false,deltaMs:null,mode:'leave',misread:false,intent:intent,mods:mods,quality:r4(q)};
if(ndRun!==1)res.runK=ndRun;

function timing(scale){
var sigma=lerp(T.sigmaMax,T.sigmaMin,read)*Math.pow(mods.timingScale,T.sigmaTs)*(T.sigmaQ[0]+T.sigmaQ[1]*q)*
(1+T.newSigma*(1-set))*(1-(form-50)*T.formSigma)*scale*(testBat&& !o.duel?T.test.sigma:1);
if(b.isPlayer&&T.player)sigma*=playerSigma(ctx);
if(ctx.pressure&& !mods.nerve)sigma*=1+T.pressureSigma*(1-r.temperament/99);
if(eyeLv>=0)sigma*=T.eyeSigma[eyeLv];
if(d.loose)sigma*=T.looseSigma;
if(ndSigma!==1)sigma*=ndSigma;
if(pinkSig!==1)sigma*=pinkSig;
var knSeen=d.variation==='knuckle'&&d.knuckleSeen>0;
if(d.variation==='knuckle'&& !knSeen)sigma*=T.knuckle.sigma;
var bias=0;
if(d.variation==='slower')bias-=T.slowerEarly*(1.1-read);
else if(d.variation==='knuckle')bias-=T.slowerEarly*T.knuckle.early*(knSeen?T.knuckle.seen:1)*(1.1-read);
if(type!=='spin')bias+=T.paceLate*clamp((num(d.speed,34)-34)/6,-1,1)*(1.1-read);
return Math.round((bias+gauss(rng,0,sigma))*10)/10;
}
function power(mul,up){
res.mods=U.shallowMerge({},mods,{powerMul:r4(clamp(mods.powerMul*mul*ndPower,0.5,1.5)),uppishMul:up});
}




var hz=d&&d.cheat&& !b.isPlayer?hurry(d,traj):null;
function beaten(){
if(!hz|| !(rnd(rng)<hz.h))return res;

var K=T.cheat,W=Sh.windows('normal',res.mods,{pressure:ctx.pressure}),u=rnd(rng);
var mv=hz.line+hz.angle+hz.rise,wMove=mv>0?mv/(mv+hz.pace):0;
var pm=(K.miss[0]+K.miss[1]*hz.h)*(1-K.moveEdge*wMove);
var nr=Math.pow(hz.pace,K.reactPow),jab=K.jab*(1-nr);
pm+=(K.noReact-pm)*nr;
res.hurry=hz.h;
if(res.adv){delete res.adv;delete res.cheeky;}
if(u<pm){res.beaten='miss';res.deltaMs=r1(W.edge*(1.15+0.6*rnd(rng)));}
else if(u<pm+jab){
res.beaten='jab';res.mode='defend';res.lofted=false;
res.deltaMs=r1(W.good+(W.edge-W.good)*rnd(rng));
power(T.defPower,T.defUppish);
}else{

res.beaten='edge';res.deltaMs=r1(W.ok+(W.edge-W.ok)*(0.5+0.5*rnd(rng)));
res.mods=U.shallowMerge({},res.mods,{edgeMul:r4(num(res.mods.edgeMul,1)*K.edgeMul)});
}
return res;
}


var wideScale=1;
if(best.leave){
if(!(intent>T.chaseWideIntent&&rnd(rng)<(intent-T.chaseWideIntent)*T.chaseWideK))return res;
wideScale=T.chaseWideSigma;
}

var channel= !best.leave&& !traj.hitsStumps&& !traj.padHit&&num(d.lineX,0)>(testBat?T.test.leaveX:T.leaveX)&&
(d.length==='good'||d.length==='short'||(testBat&&d.length==='full'))&& !bouncer;
if(channel&&rnd(rng)<clamp((T.leaveIntent-intent)*T.leaveK,0,leaveMax)*(0.55+0.45*read))return res;

if(bouncer&&best.shot!=='back'&&rnd(rng)<clamp((T.swayIntent-intent)*T.swayK,0,0.85)){
res.shot='back';res.mode='defend';res.deltaMs=timing(1);
power(T.defPower,T.defUppish);
return beaten();
}

var shot=best.shot,lofted=false;


var slog=Math.max(0,intent-(d.loose?T.looseIntent:0)-T.loftHardIntent[0]);
var pMis=T.misBase*(1.2-read)*(0.5+q)*(1+T.misNew*(1-set))*ndMis*(rbp&&typeof rbp.mis==='number'?clamp(rbp.mis,0.7,1):1);
if(rnd(rng)<pMis){
res.misread=true;
if(traj.hitsStumps&&rnd(rng)<T.shoulderArms)return res;
shot=otherShot(best.shot,d,traj,rng);
}


var goodBall=(d.length==='good'||d.length==='yorker')&&(d.line==='off'||d.line==='middle');
var pDef=clamp((T.defIntent-intent)*T.defK+(goodBall?T.defGood*(0.5+q):0)-
(best.lofted?T.defLoose:0),0,T.defMax);
var mode;
if(shot!=='back'|| !bouncer){
if(rnd(rng)<pDef)mode='defend';
else{
var pLoft=clamp((intent-loftStart)*T.loftK,0,T.loftMax)*(best.lofted?1:T.loftHard+T.loftHardIntent[1]*slog)*
(0.55+0.9*r.power/99)*(T.loftSetMin+(1-T.loftSetMin)*set);
if(d.length==='yorker')pLoft*=0.4;
if(rnd(rng)<pLoft){
lofted=true;mode='attack';

if(!best.lofted&&intent>T.slogIntent&&rnd(rng)<(intent-T.slogIntent)*T.slogK)shot='leg';
}else{
var pDrive=clamp(T.driveBase+T.driveK*intent+(best.lofted?T.driveLoose:0),0,0.95);
mode=rnd(rng)<pDrive?'drive':'rotate';
}
}
}else mode='defend';




var adv=nd&&nd.cheeky&&mode!=='defend'&& !res.misread&& !(wideScale!==1)?aiCheeky(nd.cheeky,d,traj,rng):null;
if(adv){lofted=false;mode='cheeky';res.adv={aim:adv.aim,mode:adv.mode};res.cheeky=adv.shot;}
res.shot=shot;res.lofted=lofted;res.mode=mode;
var sc=wideScale*(lofted?T.loftSigma:1)*(mode==='defend'?T.defSigma:1)*(res.misread?T.misSigma:1)*(adv?(testBat?CHEEKY_AI.sigmaTest:CHEEKY_AI.sigma):1);
res.deltaMs=timing(sc);


if(!lofted&& !adv&&res.deltaMs!==null){
var dpm=Sh.TUNING.degPerMs;
var info=Sh.shotInfo(shot,false,d,traj);
if(Math.abs(info.angle)>T.fineAngle&&shot==='off'&&
Sh.compatibility('back',false,d,traj)>=Sh.compatibility(shot,false,d,traj)-0.15&&
rnd(rng)<T.fineCtl[0]+T.fineCtl[1]*r.placement/99){
shot=res.shot='back';
info=Sh.shotInfo(shot,false,d,traj);
}
var shift=clamp(dpm*res.deltaMs,-Sh.TUNING.maxShift,Sh.TUNING.maxShift);
var theta=info.angle+shift;
if(Math.abs(theta)>T.fineAngle&&Math.abs(info.angle)<T.fineAngle&&
rnd(rng)<T.fineCtl[0]+T.fineCtl[1]*r.placement/99){
var aim=(theta>0?1: -1)*(T.fineAngle-4)-info.angle;
var nd=aim/dpm+gauss(rng,0,6);
if((nd>0)===(res.deltaMs>0))res.deltaMs=Math.round(nd*10)/10;
}
}
if(mode==='defend')power(T.defPower,T.defUppish);
else if(mode==='rotate')power(lerp(T.rotPower[0],T.rotPower[1],intent),T.rotUppish);
else if(mode==='drive'||mode==='cheeky')power(T.attackPower,T.driveUppish);
else power(T.attackPower*(1+T.slogPower*slog),1);

if(testBat&& !lofted)res.mods.uppishMul=r4(res.mods.uppishMul*T.test.uppish);
return beaten();
}


var BASE_LEN={
pace:{yorker:0.06,full:0.24,good:0.5,short:0.13,bouncer:0.07},
spin:{yorker:0.03,full:0.36,good:0.52,short:0.09}
};
var BASE_LINE={pace:{off:0.56,middle:0.28,leg:0.16},spin:{off:0.42,middle:0.4,leg:0.18}};
var BAD_LEN={pace:{full:0.42,short:0.44,bouncer:0.08,yorker:0.06},spin:{full:0.5,short:0.5}};
var BAD_LINE={off:0.3,leg:0.7};

function aiBowl(o){
o=o||{};
var bw=o.bowler||{},ctx=o.matchCtx||{},rng=o.rng||Math.random;
var r=ratingsOf(bw);
var style=bw.style||(bw.bowl==='spin'?'offspin':bw.bowl)||'medium';
var type=styleType(style);
var acc=r.accuracy/99,pace=r.pace/99,move=r.movement/99,vari=r.variation/99,stam=r.stamina/99;

if(bw.isPlayer&&TUNING.player&&TUNING.player.bowlAcc)acc*=num(TUNING.player.bowlAcc[ctx.format==='TEST'?'TEST':ctx.format==='ODI'?'ODI':'T20'],1);
var k=type==='spin'?'spin':'pace';
var len=U.shallowMerge({},BASE_LEN[k]),line=U.shallowMerge({},BASE_LINE[k]);
var slower=type==='spin'?0.08+0.08*vari:0.06+0.1*vari;
var phase=ctx.phase||'middle';
var plan='stock';

if(phase==='death'){
plan='death';
if(type!=='spin'){
len.yorker+=0.14+0.16*vari;len.full+=0.04;len.good-=0.16;len.short+=0.02;len.bouncer+=0.03;
slower=0.12+0.24*vari;
line.off+=0.08;line.leg-=0.06;
}else{len.full+=0.08;len.good+=0.02;len.short-=0.04;line.middle+=0.1;}
}else if(phase==='pp'){
plan='new_ball';
if(type!=='spin'){len.full+=0.06*(0.5+move);len.good+=0.04;line.off+=0.1;line.leg-=0.08;}
}
if(num(ctx.batterBalls,20)<4&&type!=='spin'&&phase!=='death'){
plan='new_batter';
len.bouncer+=0.05+0.05*pace;len.good+=0.06;line.off+=0.06;
}


var NB=TUNING.newBalls,knuckle=0,wobble=0;
if(type!=='spin'){
if(r.variation>=NB.knUnlock){
var KP=NB.kn[phase]||NB.kn.middle;
knuckle=KP[0]+(KP[1]-KP[0])*clamp((r.variation-NB.knUnlock)/(99-NB.knUnlock),0,1);
if(phase==='death')slower=Math.max(0,slower-knuckle*NB.knFromSlower);
}
if(r.variation>=NB.wbUnlock){
var smv=ctx.conditions&&typeof ctx.conditions.seam==='number'?clamp(ctx.conditions.seam,0.6,1.5):1;
wobble=(NB.wb[0]+NB.wb[1]*move)*Math.pow(smv,NB.wbSeam)*num(NB.wbPhase[phase],1);
}
}






var rvp=ctx.rival&&ctx.rival.plan&&(ctx.rival.mode==='bowl'||ctx.rival.mode==='field')?ctx.rival.plan:null,accK=1;
if(rvp&&rvp.len&&typeof rvp.len==='object'){
var rk=ctx.rival.mode==='field'?0.5:1,lk;
for(lk in rvp.len)if(len[lk]!==undefined)len[lk]=Math.max(0,len[lk]+num(rvp.len[lk],0)*rk);
if(rvp.line&&typeof rvp.line==='object')for(lk in rvp.line)if(line[lk]!==undefined)line[lk]=Math.max(0,line[lk]+num(rvp.line[lk],0)*rk);
if(ctx.rival.mode==='bowl'){
if(rvp.cut&&typeof rvp.cut==='object')for(lk in rvp.cut)if(len[lk]!==undefined)len[lk]*=clamp(num(rvp.cut[lk],1),0,1);
if(typeof rvp.slower==='number')slower=clamp(slower+rvp.slower,0,0.45);
if(typeof rvp.acc==='number')accK=clamp(rvp.acc,0.85,1.15);
}
plan=ctx.rival.mode==='field'?'trap':'rival';
}else if(rvp&&ctx.rival.mode==='bowl'&&rvp.target){
var rv=rvp.target;
if(rv.length&&len[rv.length]!==undefined)len[rv.length]+=RIVAL.target[0];
if(rv.length==='short'&&len.bouncer!==undefined)len.bouncer+=RIVAL.target[0]*0.35;
if(rv.line&&line[rv.line]!==undefined)line[rv.line]+=RIVAL.target[1];
plan='rival';
}
if(type==='spin'){

var weak=ctx.batterRatings?clamp((60-num(ctx.batterRatings.vsSpin,50))/60,0,1):0;
line.middle+=0.08+0.12*weak;line.leg-=0.06;
}

if(accK!==1)acc=clamp(acc*accK,0,1);
var loose=clamp(0.62*(1-acc)-0.04,0.03,0.55);
var badL=BAD_LEN[k],lenOut={},lineOut={},key;
len=normDist(len);line=normDist(line);
for(key in len)lenOut[key]=len[key]*(1-loose);
for(key in badL)lenOut[key]=(lenOut[key]||0)+badL[key]*loose;
for(key in line)lineOut[key]=line[key]*(1-loose*0.8);
for(key in BAD_LINE)lineOut[key]=(lineOut[key]||0)+BAD_LINE[key]*loose*0.8;


var speedScale=type==='fast'?0.9+0.12*pace:type==='medium'?0.93+0.1*pace:0.94+0.09*pace;
var spellOvers=num(ctx.bowlerSpell,1),fresh=2+6*stam;
if(spellOvers>fresh)speedScale*=1-Math.min(0.06,0.01*(spellOvers-fresh));
var opts={
speedScale:r4(speedScale),
moveMul:r4(0.55+0.9*move),
bias:{length:normDist(lenOut),line:normDist(lineOut),slower:r4(clamp(slower,0,0.45))},
wideRate:r4((type==='spin'?0.007+0.024*(1-acc):0.013+0.04*(1-acc))*(phase==='death'?1.25:1)),
noBallRate:r4(type==='spin'?0.001+0.004*(1-acc):0.003+0.012*(1-acc))
};

if(typeof ctx.umpWide==='number'&&ctx.umpWide!==1)opts.wideRate=r4(opts.wideRate*ctx.umpWide);

if(knuckle>0)opts.bias.knuckle=r4(clamp(knuckle,0,0.2));
if(wobble>0)opts.bias.wobble=r4(clamp(wobble,0,0.3));

if(ctx.conditions)opts.conditions=ctx.conditions;
var dir=spinDirOf(style,bw.arm);
if(type==='spin'){
if(!dir)dir=rnd(rng)<0.6? -1:1;
if(rnd(rng)<0.03+0.1*vari){dir= -dir;plan='wrong_un';}
opts.spinDir=dir;
}


var out={type:type,opts:opts,quality:r4(bowlSkill(r,type)/99),plan:plan,style:style,loose:r4(loose)};


if(ctx.test&&ctx.test.wear>0&&typeof ctx.seed==='number'){
out.uneven=[ctx.test.wear,mixSeed(ctx.seed>>>0,800+num(ctx.inningsNo,0),num(ctx.balls,0)*7+num(ctx.runs,0))];

if(ctx.conditions&&typeof ctx.conditions.unevenShare==='number')out.uneven.push(ctx.conditions.unevenShare);
}
return out;
}


function makeDelivery(plan,rng,difficultyId){
var d=TC.Physics.generateDelivery(plan.type,difficultyId||'normal',rng,plan.opts);
var skill=num(plan.quality,0.5);
d.quality=r4(clamp(0.5*skill+0.5*physicalQuality(d),0,1));
d.plan=plan.plan||'stock';
if(plan.uneven&&typeof d.bounceSurprise!=='number'){
var w=num(plan.uneven[0],0),x=plan.uneven[1]>>>0;
if((x&0xffff)/65536<(typeof plan.uneven[2]==='number'?plan.uneven[2]:TUNING.test.uneven)*w)d.bounceSurprise=r4((((x>>>16)&0xff)<140? -1:1)*(0.08+0.24*((x>>>24)&0xff)/255)*(0.6+0.4*w));
}
return d;
}

















var FOCUS_BALL={
w:{pace:{pp:[0.45,0.2,0.35],middle:[0.45,0.2,0.35],death:[0.35,0.45,0.2]},
spin:{pp:[0.62,0.38,0],middle:[0.62,0.38,0],death:[0.5,0.5,0]}},
slot:{dist:[2.0,2.9],line:[-0.06,0.24]},
fulltoss:{beyond:[0.4,2.6],line:[-0.06,0.22],height:[0.5,0.92]},
shortwide:{dist:[7.6,8.7],line:[0.42,0.66]},
spinShort:{dist:[7.4,8.2],line:[0.42,0.62]},
move:0.35
};
var FOCUS_KINDS=['slot','fulltoss','shortwide'];





function focusBall(plan,rng,difficultyId,o){
o=o||{};
plan=plan||{};
var P=TC.Physics,PZ=C.PITCH.STRIKER_STUMPS_Z,F=FOCUS_BALL;
var type=plan.type==='fast'||plan.type==='medium'||plan.type==='spin'?plan.type:'medium';
var k=type==='spin'?'spin':'pace',ph=o.phase==='death'||o.phase==='pp'?o.phase:'middle';
var wt=F.w[k][ph]||F.w[k].middle,kind=FOCUS_KINDS.indexOf(o.kind)>=0?o.kind:null,u=rnd(rng);
if(!kind)kind=u<wt[0]?'slot':u<wt[0]+wt[1]?'fulltoss':'shortwide';
var po=plan.opts||{};
var base={speedScale:num(po.speedScale,1),moveMul:num(po.moveMul,1)*F.move,allowExtras:false,isWide:false,
isNoBall:false,variation:'stock'};
if(po.spinDir)base.spinDir=po.spinDir;
if(po.conditions)base.conditions=po.conditions;

var rel=o.release&&isFinite(o.release.x)?o.release:null;
function keepRelease(dd){
if(!rel)return dd;
dd.release={x:rel.x,y:num(rel.y,dd.release.y),z:num(rel.z,dd.release.z)};
delete dd.vel0;
P.solveDelivery(dd);
return dd;
}
var d=null;
if(kind==='fulltoss'){


var line=lerp(F.fulltoss.line[0],F.fulltoss.line[1],rnd(rng)),want=lerp(F.fulltoss.height[0],F.fulltoss.height[1],rnd(rng));
var lo=F.fulltoss.beyond[0],hi=F.fulltoss.beyond[1],beyond=lerp(lo,hi,0.5),seed=Math.floor(rnd(rng)*4294967295);
for(var i=0;i<8;i++){
d=keepRelease(P.generateDelivery(type,difficultyId||'normal',U.makeRng(mixSeed(seed,31,0)),
U.shallowMerge({},base,{lineX:line,bounceZ:PZ+beyond,length:'full',swing:0,turn:0,keepLow:false})));
var tr=P.simulateDelivery(d),y=tr.arrival?tr.arrival.y:want;
if(Math.abs(y-want)<0.04)break;
if(y>want)hi=beyond;else lo=beyond;
beyond=(lo+hi)/2;
}
d.fullToss=true;
}else{
var S=kind==='slot'?F.slot:type==='spin'?F.spinShort:F.shortwide;
var dist=lerp(S.dist[0],S.dist[1],rnd(rng)),lx=lerp(S.line[0],S.line[1],rnd(rng));
d=keepRelease(P.generateDelivery(type,difficultyId||'normal',rng,U.shallowMerge({},base,{lineX:lx,bounceZ:PZ-dist})));
}
d.isWide=false;d.isNoBall=false;
d.quality=r4(clamp(0.5*num(plan.quality,0.5)*0.4+0.12,0,1));
d.plan=plan.plan||'stock';
d.focusBall=kind;
return d;
}


var VARIATIONS={
pace:{
stock:{len:5.4,speed:1.0,swing:0,quality:0},
yorker:{len:1.1,speed:1.02,swing:0,quality:0.06},
bouncer:{len:10.3,speed:1.02,swing:0,quality:0.04},
slower:{len:4.6,speed:0.8,swing:0,quality:0.08,slower:true},
inswing:{len:4.2,speed:0.98,swing: -1,quality:0.05},
outswing:{len:4.2,speed:0.98,swing:1,quality:0.05}
},
spin:{
stock:{len:4.6,speed:1.0,turn:1,quality:0},
arm:{len:4.8,speed:1.08,turn:0.12,quality:0.05},
wrong:{len:4.6,speed:0.98,turn:1,flip:true,quality:0.1},
flight:{len:3.4,speed:0.88,turn:1.2,quality:0.04}
}
};


var PLAYER_BOWL={
sdX:[0.3,0.06],sdL:[1.8,0.35],missX:3.0,missL:3.0,
looseBase:0.15,looseMiss:1.8,bigMiss:0.6,looseMax:0.8,slot:[1.9,2.7],looseLen:[1.8,1.8],padsShare:0.45,pads:[0.22,0.25],
qSkill:0.45,qBall:0.45,qRelease:0.3,relMid:0.8,qVar:[0.4,0.6],qBase: -0.03,pace:[0.86,0.14]
};
function playerBowl(o){
o=o||{};
var P=TC.Physics,PITCH=C.PITCH,rng=o.rng||Math.random;
var bw=o.bowler||{},r=ratingsOf(bw);
var style=o.style||bw.style||'medium';
var type=styleType(style);
var k=type==='spin'?'spin':'pace';
var vname=o.variation==='doosra'||o.variation==='googly'?'wrong':
o.variation==='slower_ball'?'slower':o.variation;
var V=VARIATIONS[k][vname]||VARIATIONS[k].stock;
if(!VARIATIONS[k][vname])vname='stock';
var acc=r.accuracy/99,pace=r.pace/99,move=r.movement/99,stam=r.stamina/99;
var rel=clamp(num(o.release,1),0,1);
var miss=1-rel;
var tgt=o.target||{};
var lineX=num(tgt.lineX,0.22);
var dist=tgt.bounceZ!==undefined?PITCH.STRIKER_STUMPS_Z-num(tgt.bounceZ,0):V.len;

var sdX=lerp(PLAYER_BOWL.sdX[0],PLAYER_BOWL.sdX[1],acc)*(1+PLAYER_BOWL.missX*miss);
var sdL=lerp(PLAYER_BOWL.sdL[0],PLAYER_BOWL.sdL[1],acc)*(1+PLAYER_BOWL.missL*miss);
var side=o.releaseSide==='early'? -1:o.releaseSide==='late'?1:0;
lineX+=gauss(rng,0,sdX)-side*miss*0.12;
dist+=gauss(rng,0,sdL)+side*miss*1.4;


var PB=PLAYER_BOWL;
var loose=miss>PB.bigMiss;
if(rnd(rng)<clamp(PB.looseBase*(1-acc)+PB.looseMiss*miss,0,PB.looseMax)){
loose=true;
var ld=side||(rnd(rng)<0.5? -1:1);
if(ld<0&&dist<PB.slot[1])dist=PB.slot[0]+rnd(rng)*(PB.slot[1]-PB.slot[0]);
else dist+=ld*(PB.looseLen[0]+rnd(rng)*PB.looseLen[1]);
if(rnd(rng)<PB.padsShare)lineX-=PB.pads[0]+rnd(rng)*PB.pads[1];
}
dist=clamp(dist,0.55,11.4);
var isNoBall=miss>0.75&&rnd(rng)<(miss-0.75)*1.6;

var cfg=C.BOWLER_TYPES[type];
var fatigue=1-Math.min(0.07,0.012*Math.max(0,num(o.overIndex,0)-(2+7*stam)));
var speed=lerp(cfg.speed[0],cfg.speed[1],pace)*(PLAYER_BOWL.pace[0]+PLAYER_BOWL.pace[1]*rel)*fatigue*V.speed;
var swing,turn,spinDir;
if(type==='spin'){
spinDir=spinDirOf(style,o.arm||bw.arm)|| -1;
if(V.flip)spinDir= -spinDir;
swing=(rnd(rng)<0.5? -1:1)*rnd(rng)*cfg.swing*0.5;
}else{
var mag=cfg.swing*(0.25+0.75*move)*(0.7+0.3*rel);
swing=V.swing?V.swing*mag:(rnd(rng)<0.5? -1:1)*mag*rnd(rng)*0.6;
}
var opts={
lineX:lineX,bounceZ:PITCH.STRIKER_STUMPS_Z-dist,speed:speed,swing:swing,
variation:V.slower?'slower':'stock',isNoBall:isNoBall,allowExtras:false,
moveMul:r4((0.5+0.9*move)*(V.turn!==undefined?V.turn:1)),
mine:true
};
if(type==='spin')opts.spinDir=spinDir;
var d=P.generateDelivery(type,'normal',rng,opts);
if(type==='spin'&&V.turn!==undefined&&V.turn<0.5)d.variation='arm';

var skill=bowlSkill(r,type)/99;
d.quality=r4(clamp(PB.qSkill*skill+PB.qBall*physicalQuality(d)+PB.qRelease*(rel-PB.relMid)+
V.quality*(PB.qVar[0]+PB.qVar[1]*r.variation/99)+PB.qBase,0,1));
d.plan=vname;
d.playerBowled=true;
if(loose&& !d.isWide)d.loose=true;
return d;
}


var FIRST=['Dale','Rory','Kyle','Wes','Brent','Jono','Marco','Sid','Deon','Theo','Aiden','Gus','Hamish',
'Imran','Rashid','Kobus','Neil','Owen','Pieter','Ravi','Stu','Tariq','Vinnie','Zane'];


var LAST=['Pretorius','Munro','Kader','Okafor','Fletcher','Naidoo','Botha','Sandhu','Walsh','Moyo',
'Van Wyk','Hendricks','Price','Doyle','Mahlangu','Rahman','Taylor','Pillay','Dube','Carver',
'Liebenberg','Nkosi','Abernethy','Sharma','Kruger','Du Toit'];
var XI_ROLES=['batter','batter','batter','batter','batter','allrounder_pace','allrounder_spin','pace','spin','pace','pace'];



var HANDS={bat:0.3,pace:0.2,spin:0.25,sameSide:0.18};
function handsFor(h,style){
var a=((h>>>0)%10007)/10007,b=((Math.imul(h^0x5bd1e995,0x27d4eb2d)>>>0)%10009)/10009;
var bat=a<HANDS.bat?'L':'R';
var share=styleType(style)==='spin'?HANDS.spin:HANDS.pace;

var t=HANDS.sameSide,p=bat==='L'?share+t:share-t*HANDS.bat/(1-HANDS.bat);
return{bat:bat,arm:b<p?'L':'R'};
}
function handOf(v){return v==='L'?'L':'R';}



function styleByTurn(style,arm){
if(arm!=='L')return style;
return style==='offspin'?'legspin':style==='legspin'?'offspin':style;
}
var ROLE_SHAPE={

batter:[4,1,2,3,1,2,-28,-34,-32,-36,-20,2],
keeper:[0,-2,2,1,1,1,-60,-60,-60,-60,-60,12],
allrounder_pace:[-7,-4,-8,-8,-9,-6,-3,-1,-3,-6,0,1],
allrounder_spin:[-7,-6,-6,-9,-6,-6,-3,-22,-2,-3,0,1],
pace:[-28,-22,-30,-30,-32,-26,3,6,3,-2,3,-2],
spin:[-27,-26,-28,-32,-28,-24,4,-18,5,3,2,-2]
};
function makeTeam(o){
o=o||{};
var rng=U.makeRng(num(o.seed,U.hashString(String(o.id||'XI'))));
var base=num(o.ovr,num(LEVELS[o.level],LEVELS.domestic)+(num(o.strength,0.5)-0.5)*14);
var id=o.id||'XI',usedLast={};
var players=XI_ROLES.map(function(role,i){
var shape=ROLE_SHAPE[i===4?'keeper':role]||ROLE_SHAPE.batter;
var rt={};
var pb=base+gauss(rng,0,3);
RATING_KEYS.forEach(function(key,j){
var v=pb+shape[j]+gauss(rng,0,4.5);
if(i===4&&j>=6&&j<=10)v=20+gauss(rng,0,4);
rt[key]=Math.round(clamp(v,12,97));
});
var style=role==='pace'?(rng()<0.7?'fast':'medium'):role==='spin'?(rng()<0.55?'offspin':'legspin'):
role==='allrounder_pace'?'medium':role==='allrounder_spin'?(rng()<0.6?'offspin':'legspin'):'medium';
var first=FIRST[Math.floor(rng()*FIRST.length)],li=Math.floor(rng()*LAST.length);


for(var lq=0;lq<LAST.length&&usedLast[LAST[(li+lq)%LAST.length]];lq++){}
var last=LAST[(li+lq)%LAST.length];
usedLast[last]=1;
var hands=handsFor(U.hashString(id+':hands:'+i),style);
return{id:id+'-'+(i+1),name:first+' '+last,short:last.toUpperCase().replace(/\s+/g,' '),
role:role,ratings:rt,style:styleByTurn(style,hands.arm),keeper:i===4,seed:U.hashString(id+first+last+i),
bat:hands.bat,arm:hands.arm};
});
return{id:id,name:o.name||id,short:o.short||id,kit:o.kit||{},level:o.level||null,keeper:4,players:players};
}


function isBowlingRole(role){return role==='pace'||role==='spin'||role==='allrounder_pace'||role==='allrounder_spin';}

var PARTICLES={van:1,von:1,de:1,du:1,da:1,di:1,der:1,den:1,del:1,della:1,le:1,la:1,ter:1,ten:1,dos:1,das:1,
al:1,el:1,bin:1,ibn:1,st:1};
function shortOf(name){
var s=String(name||'Player').trim().split(/\s+/),i=s.length-1;
while(i>0&&PARTICLES[s[i-1].toLowerCase()])i--;
var full=s.slice(i).join(' ').toUpperCase();
return full.length<=14?full:s[s.length-1].toUpperCase();
}

function prepTeam(t,side){
t=t||makeTeam({id:side==='A'?'HOME':'AWAY'});
var src=(t.players||[]).slice(0,11);
var players=src.map(function(p,i){
var q=U.shallowMerge({},p);
q.id=p.id!==undefined&&p.id!==null?p.id:(t.id||side)+'-'+(i+1);
q.name=p.name||'Player '+(i+1);
q.short=p.short||shortOf(q.name);
q.role=p.role||'batter';
q.ratings=ratingsOf(p);
if(p.ratings&&typeof p.ratings.keeping==='number'&&isFinite(p.ratings.keeping))q.ratings.keeping=clamp(p.ratings.keeping,0,99);
q.style=p.style||(q.role==='spin'||q.role==='allrounder_spin'?'offspin':q.role==='pace'?'fast':'medium');
q.bat=handOf(p.bat);
q.arm=handOf(p.arm);
q.bowl=null;
q.order=i+1;
q.quotaCap=typeof p.quota==='number'&&p.quota>=0?Math.round(p.quota):null;
if(q.seed===undefined)q.seed=U.hashString(String(q.id)+q.name);
return q;
});

var keeper=typeof t.keeper==='number'&&players[t.keeper]?t.keeper: -1;
if(keeper<0)players.forEach(function(p,i){if(keeper<0&&(p.keeper===true||p.role==='keeper'))keeper=i;});
if(keeper<0){
var bestC= -1;
players.forEach(function(p,i){
if(i>6||isBowlingRole(p.role)||p.isPlayer)return;
if(p.ratings.catching>bestC){bestC=p.ratings.catching;keeper=i;}
});
}
if(keeper<0)keeper=Math.min(4,players.length-1);

var opts=0;
players.forEach(function(p,i){
var explicit=src[i]&&src[i].bowl&&C.BOWLER_TYPES[src[i].bowl];
if(i!==keeper&&(isBowlingRole(p.role)||explicit)){p.bowl=explicit&& !isBowlingRole(p.role)?src[i].bowl:styleType(p.style);opts++;}
});
if(opts<7){
var part=players.filter(function(p,i){return i!==keeper&& !p.bowl;});
part.sort(function(a,b){
if(!!a.isPlayer!== !!b.isPlayer)return a.isPlayer?1: -1;
return bowlSkill(b.ratings,styleType(b.style))-bowlSkill(a.ratings,styleType(a.style));
});
for(var j=0;j<part.length&&opts<7;j++){part[j].bowl=styleType(part[j].style);part[j].partTime=true;opts++;}
}


var out={id:t.id||side,name:t.name||t.id||side,short:t.short||t.id||side,kit:t.kit||{},
level:t.level||null,keeper:keeper,players:players};
if(t.ref)out.ref=t.ref;
return out;
}






function apartNames(A,B,pid){
var key=function(s){return String(s||'').toUpperCase().replace(/^[A-Z]\.? (?=\S)/,'');};
var all=A.players.concat(B.players),n={},taken={};
all.forEach(function(p){var k=key(p.short);n[k]=(n[k]||0)+1;taken[String(p.short).toUpperCase()]=1;});
all.forEach(function(p){
var sh=String(p.short||''),first=String(p.name||'').trim().split(/\s+/)[0]||'';
if(p.isPlayer||(pid!==null&&p.id===pid)||n[key(sh)]<2||key(sh)!==sh.toUpperCase()||first.length<2)return;
var alt=(first.charAt(0)+' '+sh).toUpperCase();
if(taken[alt]&&(first+' '+sh).length<=14)alt=(first+' '+sh).toUpperCase();
if(taken[alt])return;
taken[alt]=1;
p.short=alt;
});
}
function other(side){return side==='A'?'B':'A';}

function bowlFirstP(format){return format==='TEST'?0.22:format==='ODI'?0.42:0.62;}




function bowlFirstFor(format,cond){
var PC=TC.ProCaptain;
if(!cond||typeof cond!=='object'|| !cond.prof|| !PC||typeof PC.tossScore!=='function'||typeof PC.tossP!=='function')return bowlFirstP(format);
try{return clamp(PC.tossP(PC.tossScore(cond,format)),0.05,0.95);}catch(e){return bowlFirstP(format);}
}

function placePlayer(team,id,pos){
var ps=team.players,at= -1;
for(var i=0;i<ps.length;i++)if(ps[i].id===id)at=i;
var to=clamp(Math.round(pos)-1,0,ps.length-1);
if(at<0||at===to)return;
var keeperP=ps[team.keeper];
var p=ps.splice(at,1)[0];
ps.splice(to,0,p);
ps.forEach(function(q,k){q.order=k+1;});
team.keeper=ps.indexOf(keeperP);
}

function create(cfg){
cfg=cfg||{};
var format=FORMATS[cfg.format]?cfg.format:'T20';
var F=FORMATS[format];
var seed=(cfg.seed!==undefined?cfg.seed:Math.floor(Math.random()*4294967295))>>>0;
var A=prepTeam(cfg.teamA,'A'),B=prepTeam(cfg.teamB,'B');
var pid=cfg.playerId!==undefined?cfg.playerId:null;
apartNames(A,B,pid);
if(TC.Pron)TC.Pron.note(A,B);
if(pid!==null&&typeof cfg.playerPosition==='number'){placePlayer(A,pid,cfg.playerPosition);placePlayer(B,pid,cfg.playerPosition);}
var pOvers=typeof cfg.playerOvers==='number'?cfg.playerOvers:typeof cfg.playerQuota==='number'?cfg.playerQuota:null;
var trng=U.makeRng(mixSeed(seed,1,0));
var test=format==='TEST';
var tossWinner=cfg.tossWinner==='A'||cfg.tossWinner==='B'?cfg.tossWinner:(trng()<0.5?'A':'B');
var battingFirst=cfg.battingFirst==='A'||cfg.battingFirst==='B'?cfg.battingFirst:null;
if(!battingFirst){

var bowlFirst=trng()<bowlFirstFor(format,cfg.conditions);
battingFirst=bowlFirst?other(tossWinner):tossWinner;
}
var decision=battingFirst===tossWinner?'bat':'bowl';
var teams={A:A,B:B};
var fm={
format:format,overs:test?null:F.overs,maxOversPerBowler:test?null:F.maxPerBowler,
innings:test?[null,null,null,null]:[null,null],current:0,result:null,potm:null,
playerId:pid,
teams:teams,
toss:{winner:tossWinner,decision:decision,
text:teams[tossWinner].name+' won the toss and chose to '+(decision==='bat'?'bat':'bowl')},
battingFirst:battingFirst,
venue:cfg.venue||null,venueName:cfg.venueName||null,level:cfg.level||A.level||B.level||null,

home:cfg.home==='A'||cfg.home==='B'?cfg.home:null,
competition:cfg.competition||null,eventKey:cfg.eventKey||null,
seed:seed,rngState:mixSeed(seed,2,0),status:'in_progress',
knockout: !!cfg.knockout,


tieSO: !!cfg.tieSO&&cfg.format!=='TEST',


tie:cfg.tie&&typeof cfg.tie==='object'&&cfg.tie.rule?{rule:String(cfg.tie.rule),name:cfg.tie.name?String(cfg.tie.name):'',top:cfg.tie.top==='B'?'B':'A'}:null,


soLive:cfg.soLive&&typeof cfg.soLive==='object'?{bat: !!cfg.soLive.bat,bowl: !!cfg.soLive.bowl}:null,
playerOvers:pOvers!==null?Math.max(0,Math.round(pOvers)):null,
liveSpell: !!cfg.liveSpell,
playerDeath: !!cfg.playerDeath&&format!=='TEST',
playerForm:clamp(num(cfg.playerForm,50),0,100),

playerFam:typeof cfg.playerFam==='number'&&isFinite(cfg.playerFam)?Math.max(0,Math.round(cfg.playerFam)):null,
quotas:cfg.quotas&&typeof cfg.quotas==='object'?U.shallowMerge({},cfg.quotas):null,
superOver:null,balls:0,log:[],

rival:cfg.rival&&typeof cfg.rival==='object'&&cfg.rival.id!==undefined?JSON.parse(JSON.stringify(cfg.rival)):null,
farewell: !!cfg.farewell,


scout:cfg.scout&&typeof cfg.scout==='object'?JSON.parse(JSON.stringify(cfg.scout)):null,

conditions:cfg.conditions&&typeof cfg.conditions==='object'?JSON.parse(JSON.stringify(cfg.conditions)):null,


event:cfg.event&&typeof cfg.event==='object'?JSON.parse(JSON.stringify(cfg.event)):null,
captain:cfg.captain&&typeof cfg.captain==='object'&&(cfg.captain.side==='A'||cfg.captain.side==='B')?JSON.parse(JSON.stringify(cfg.captain)):null,

special:cfg.special&&typeof cfg.special==='object'&&cfg.special.id?JSON.parse(JSON.stringify(cfg.special)):null,

playerMods:playerModsOf(cfg.playerMods),


difficulty:TC.Diff?TC.Diff.norm(cfg.difficulty):cfg.difficulty==='easy'||cfg.difficulty==='hard'?cfg.difficulty:'normal'
};
if(test){

fm.days=cfg.days===3||cfg.days===4?cfg.days:5;
fm.test={days:fm.days,day:1,session:1,ballsToday:0,lost:0,played:0,followOn:false,drawn:false,
breaks:[],weather:[]};
testDawn(fm,null);
}

var cut=Math.floor(num(cfg.overs,0));
if(!test&&cut>=1&&cut<F.overs){fm.overs=cut;fm.maxOversPerBowler=Math.max(1,Math.ceil(cut/5));}

var wk=Math.floor(num(cfg.wickets,0));
if(!test&&wk>=2&&wk<10)fm.wickets=wk;

if(!test&&cfg.so>0){fm.so=cfg.so|0;fm.wickets=2;fm.overs=1;fm.maxOversPerBowler=1;if(cfg.soOf)fm.soOf=String(cfg.soOf);if(cfg.soBalls>0&&cfg.soBalls<6)fm.soBalls=cfg.soBalls|0;}


if(cfg.cameras===true||cfg.cameras===false)fm.cams=cfg.cameras;


if(!test&&cfg.rain&&typeof cfg.rain==='object'&&TC.Rain&& !fm.so&&
TC.Rain.eligible({format:format,level:fm.level,overs:fm.overs})){
var rp=cfg.rain.plan&&typeof cfg.rain.plan==='object'?cfg.rain.plan
:TC.Rain.plan(seed,{format:format,level:fm.level,overs:fm.overs,knockout:fm.knockout,host:cfg.rain.host,month:cfg.rain.month,
sky:fm.conditions?fm.conditions.sky:null});
if(rp&&(rp.kind==='cut'||rp.kind==='called'||rp.kind==='wash')){
fm.rain={kind:fm.knockout?'cut':rp.kind,inn:rp.inn===1?1:0,at:Math.max(1,rp.at|0),lost:Math.max(0,rp.lost|0)||(fm.knockout?4:0),
full:fm.overs,done:false,r1:100,r2:100,last:null};
}
}


if(cfg.impact)impSetup(fm,cfg);
if(cfg.desig)desigSetup(fm,cfg);
if(fm.impact&&pid!==null&&typeof cfg.playerPosition==='number')placePlayer(fm.teams[battingFirst],pid,cfg.playerPosition);
fm.innings[0]=startInnings(fm,0,battingFirst,null);
return fm;
}









function hasReviews(fm){
if(!fm)return true;
if(fm.cams===true||fm.cams===false)return fm.cams;
var M=TC.Match;
if(M&&typeof M.camerasAt==='function')return M.camerasAt(fm.level,fm.venue);
return!(fm.level==='school'||fm.level==='club');
}

function startInnings(fm,idx,side,target){
if(fm.desig){desigSet(fm,side,true);desigSet(fm,other(side),false);}
var bat=fm.teams[side],bowl=fm.teams[other(side)],test=isTest(fm);
var inn=TC.Match.create({mode:'chase',format:test?'TEST':undefined,overs:test?Infinity:fm.overs,wickets:fm.wickets>0?fm.wickets:10,
target:target===null?undefined:target,
battingTeam:bat,bowlingTeam:bowl,difficultyId:'normal',
seed:mixSeed(fm.seed,10+idx,0),onFireEnabled:false,
conditions:fm.conditions||undefined,inningsNo:idx,drs:hasReviews(fm)});
if(target===null)inn.target=null;
inn.battingSide=side;
inn.bowlingSide=other(side);
inn.inningsNo=idx;
inn.format=fm.format;
if(fm.so){inn.so=fm.so;if(fm.soBalls)inn.oversLimit=fm.soBalls/6;}
inn.overBowlers=[];
if(test){
inn.ballAt=0;
inn.declared=false;
inn.followOn= !!(fm.test&&fm.test.followOn&&idx===2);
testPlan(fm,inn);
}else planBowling(fm,inn);
inn.bowlers.forEach(function(b){b.partial=false;});
inn.bowlerIdx= -1;
inn.bowlerIdx=test?testPick(fm,inn,0):captainPick(fm,inn,0);
if(inn.bowlerIdx>=0)inn.bowlers[inn.bowlerIdx].partial=true;
inn.lastBowlerIdx= -1;
if(test)inn.test=testState(fm,inn);
return inn;
}


function isPlayer(fm,p){return!!p&&((fm.playerId!==null&&p.id===fm.playerId)||(fm.playerId===null&&p.isPlayer));}
function isPlayerId(fm,id){
var hit=false;
['A','B'].forEach(function(s){(fm.teams[s].players||[]).forEach(function(p){if(p.id===id&&isPlayer(fm,p))hit=true;});});
return hit;
}
function phaseOf(fm,overIdx){
var F=FORMATS[fm.format];
if(isTest(fm))return'middle';
if(overIdx<F.pp)return'pp';
if(overIdx>=fm.overs-F.death)return'death';
return'middle';
}
function playerQuota(fm,p){
var maxO=fm.maxOversPerBowler;
if(fm.playerOvers!==null)return Math.min(maxO,fm.playerOvers);
var role=p.role;
if(role==='pace'||role==='spin')return maxO;
if(role==='allrounder_pace'||role==='allrounder_spin'){
return clamp(Math.round(maxO*(0.5+0.5*fm.playerForm/100)),1,maxO);
}
return 0;
}

var DEATH_ROLE=0.5;
function planBowling(fm,inn){
var F=FORMATS[fm.format],N=fm.overs,maxO=fm.maxOversPerBowler;
var bw=inn.bowlers;
bw.forEach(function(e){
var p=e.player,r=p.ratings||ratingsOf(p);
e.id=p.id;
e.style=p.style;
e.dots=0;
e.skill=r4(bowlSkill(r,e.type)/99);
e.newBall=r4(e.type==='spin'?0.55*e.skill:(0.4*r.movement+0.3*r.pace+0.3*r.accuracy)/99);
e.deathSkill=r4(e.type==='spin'?0.7*e.skill:(0.4*r.accuracy+0.35*r.variation+0.25*r.pace)/99);
e.quota=maxO;
if(typeof p.quotaCap==='number')e.quota=clamp(p.quotaCap,0,maxO);
if(fm.quotas&&fm.quotas[p.id]!==undefined)e.quota=clamp(Math.round(num(fm.quotas[p.id],maxO)),0,maxO);
if(isPlayer(fm,p)){
e.quota=playerQuota(fm,p);e.isPlayer=true;

var cps=capPlan(fm,inn.bowlingSide),dq=CAPT.selfOvers[fm.format]||1;
if(cps&&cps.bowl&&cps.bowl.self!=='auto'&&isBowlingRole(p.role))e.quota=clamp(e.quota+(cps.bowl.self==='more'?dq: -dq),0,maxO);

if(fm.playerDeath)e.deathSkill=r4(e.deathSkill+DEATH_ROLE);
}
e.target=0;e.alloc={pp:0,middle:0,death:0};e.used={pp:0,middle:0,death:0};
e.lastOver= -9;e.spell=0;
});

var order=bw.slice().sort(function(a,b){
if(!!a.isPlayer!== !!b.isPlayer)return a.isPlayer? -1:1;
if(!!a.player.partTime!== !!b.player.partTime)return a.player.partTime?1: -1;
return b.skill-a.skill;
});
var left=N;
order.forEach(function(e){var t=Math.min(e.quota,left);e.target=t;left-=t;});


order.forEach(function(e){
if(left<=0||e.quota>=maxO)return;
var more=Math.min(maxO-e.quota,left);
e.quota+=more;e.target+=more;left-=more;
});
var guard=0;
while(left>0&&guard++ <500){
var grew=false;
for(var i=0;i<order.length&&left>0;i++){
if(order[i].isPlayer)continue;
order[i].quota++;order[i].target++;left--;grew=true;
}
if(!grew){order[0].quota++;order[0].target++;left--;}
}

var prng=U.makeRng(mixSeed(fm.seed,60+inn.inningsNo,0));
var spare=order.filter(function(e){return e.target===0&&e.quota>0&& !e.isPlayer;});
var P6={T10:0.35,HUNDRED:0.5,T20:0.55,ODI:0.8};
function shareOut(to,overs){
var from=order.filter(function(e){return e.target>1&& !e.isPlayer&&e!==to;}).reverse();
for(var k=0;k<from.length&&overs>0;k++){
var give=Math.min(overs,from[k].target-1,to.quota-to.target,fm.format==='ODI'?2:1);
if(give>0){from[k].target-=give;to.target+=give;overs-=give;}
}
}
if(spare.length&&prng()<(P6[fm.format]||0.5)){
shareOut(spare[0],fm.format==='ODI'?2+Math.floor(prng()*4):1+(prng()<0.4?1:0));
if(fm.format==='ODI'&&spare.length>1&&prng()<0.3)shareOut(spare[1],1+Math.floor(prng()*2));
}

function allocate(phase,overs,cap,key){
var list=bw.filter(function(e){return e.target>0;}).sort(function(a,b){
if(!!a.player.partTime!== !!b.player.partTime)return a.player.partTime?1: -1;
return b[key]-a[key];
});
var need=overs,pass=0;
while(need>0&&pass++ <4){
for(var j=0;j<list.length&&need>0;j++){
var e=list[j];
var room=e.target-e.alloc.pp-e.alloc.middle-e.alloc.death;
var give=Math.min(pass===1?cap:1,room,need);
if(pass>1&&e.alloc[phase]>=cap+pass-1)give=0;
if(give>0){e.alloc[phase]+=give;need-=give;}
}
}
}
allocate('death',F.death,Math.max(1,Math.ceil(F.death/2.5)),'deathSkill');
allocate('pp',F.pp,Math.max(1,Math.round(F.pp*0.4)),'newBall');
bw.forEach(function(e){e.alloc.middle=Math.max(0,e.target-e.alloc.pp-e.alloc.death);});
}


function feasible(rem,n,last){
if(n<=0)return true;
var s=0;
for(var i=0;i<rem.length;i++)s+=Math.min(rem[i],i===last?Math.floor(n/2):Math.ceil(n/2));
return s>=n;
}









var CAPT={newBall:2.5,death:2.5,spin:0.9,selfOvers:{T10:1,HUNDRED:1,T20:1,ODI:2}};
var MATCHUP={away:0.3,weak:0.3,fresh:0.25,test:0.8,gap:6};
function capPlan(fm,side){var c=fm&&fm.captain;return c&&c.plan&&c.side===side?c.plan:null;}










var LIVE={good:0.5,tight:0.75,dear:2,figs:1.35,others:1.3,otherBalls:24,on:2.5,off: -4,offFor:4,owed:5};
function liveSpell(fm,inn,bowlerIdx,overIdx){
if(!fm|| !inn|| !fm.liveSpell||isTest(fm)||fm.playerId===null||fm.playerId===undefined)return null;
var bw=inn.bowlers,mi= -1,i;
for(i=0;i<bw.length;i++)if(bw[i].isPlayer)mi=i;
if(mi<0)return null;
var cps=capPlan(fm,inn.bowlingSide);
if(cps&&((cps.bowl&&cps.bowl.self&&cps.bowl.self!=='auto')||fm.capManual))return null;
if(fm.human&&fm.human.bowl&&fm.human.side===inn.bowlingSide)return null;
var me=bw[mi],maxO=fm.maxOversPerBowler,par=parRpo(fm,inn),left=fm.overs-Math.floor(inn.balls/6),ev=null;
var L=me.live||(me.live={planned:me.quota,events:[],r0:0,w0:0,turned:false,more:false});
if(bowlerIdx===mi){
var r=me.runs-L.r0,w=me.wickets-L.w0,econ=me.balls?me.runs*6/me.balls:0;
L.r0=me.runs;L.w0=me.wickets;
if(w>=1||r<=Math.max(2,Math.round(par*LIVE.good))){
me.liveS=LIVE.on;me.liveUntil=overIdx+2;ev='on';
var well=(me.wickets>=1&&econ<=par)||econ<=par*LIVE.tight,mw=cps&&cps.bowl?cps.bowl.when:null;
if(well&& !L.more&&mw!=='new'&&mw!=='middle'&&me.quota<maxO&&left>1){

var ph=phaseOf(fm,Math.min(fm.overs-1,overIdx+2));
L.more=true;me.quota++;me.target=Math.max(me.target,me.quota);me.alloc[ph]=(me.alloc[ph]|0)+1;
me.liveUntil=overIdx+3;ev='more';
}
}else if(w===0&&r>=Math.round(par*LIVE.dear)&&econ>=par*LIVE.figs){
var others=0,cut=Math.max(me.oversBowled,me.quota-1);
for(i=0;i<bw.length;i++)if(i!==mi)others+=Math.max(0,bw[i].quota-bw[i].oversBowled);


var remAfter=[];
for(i=0;i<bw.length;i++)remAfter.push(Math.max(0,(i===mi?cut:bw[i].quota)-bw[i].oversBowled));
if(cut<me.quota&&others+(cut-me.oversBowled)>=left&&feasible(remAfter,left,mi)){me.quota=cut;me.target=Math.min(me.target,cut);}
me.liveS=LIVE.off;me.liveUntil=overIdx+LIVE.offFor;
ev='off';
}
if(ev)L.events.push({o:overIdx+1,k:ev,w:w,r:r});
return ev;
}
if(L.turned||me.oversBowled<1||me.quota>=maxO||left<=0||(me.liveS<0&&overIdx<=num(me.liveUntil,-1)))return null;
var ob=0,orr=0,bestE=99,mine=me.balls?me.runs*6/me.balls:99;
for(i=0;i<bw.length;i++){
if(i===mi)continue;
ob+=bw[i].balls;orr+=bw[i].runs;
if(bw[i].balls>=6)bestE=Math.min(bestE,bw[i].runs*6/bw[i].balls);
}
if(ob>=LIVE.otherBalls&&orr*6/ob>=par*LIVE.others&&mine<=par&&mine<=bestE){
var ph2=phaseOf(fm,Math.min(fm.overs-1,overIdx+1));
L.turned=true;me.quota++;me.target=Math.max(me.target,me.quota);me.alloc[ph2]=(me.alloc[ph2]|0)+1;
me.liveS=LIVE.on;me.liveUntil=overIdx+2;
L.events.push({o:overIdx+1,k:'turn',w:0,r:0});
return'turn';
}
return null;
}
function capBonus(fm,inn,e,phase){
var pl=capPlan(fm,inn.bowlingSide),B=pl&&pl.bowl;
if(!B)return 0;
var id=e.player?String(e.player.id):'',s=0;
if(phase==='pp'&&B.newBall&&B.newBall.indexOf(id)>=0)s+=CAPT.newBall;
if(phase==='death'&&B.death&&B.death.indexOf(id)>=0)s+=CAPT.death;
if(e.type==='spin'&&B.spin==='early'&&phase!=='death')s+=CAPT.spin;
if(e.type==='spin'&&B.spin==='late'&&phase==='pp')s-=CAPT.spin*2;
return s;
}







var WHEN={want:20,spell:5,rest:8,tail:1.2};



function myOver(w,o){
var F=FORMATS[o.format];
if(!F|| !F.death|| !(o.left>0))return 0;
if(w==='new')return o.over<F.pp?1:0;
if(w==='middle'){
if(o.over<F.pp)return-1;
if(o.over>=o.overs-F.death)return 0;
return o.overs>25&&o.spell>=WHEN.spell&&o.over-o.last<WHEN.rest? -1:1;
}
if(w==='death'){
var end=o.wkts>=6?Math.min(o.overs,o.over+Math.ceil((10-o.wkts)*WHEN.tail)):o.overs;
if(o.target&&o.over>0&&o.runs>0)end=Math.min(end,o.over+Math.ceil((o.target-o.runs)*o.over/o.runs));
return o.over<end-(2*(o.left+(o.more?1:0))-1)? -1:1;
}
return 0;
}
function whenBonus(fm,inn,e,overIdx){
var pl=e.isPlayer?capPlan(fm,inn.bowlingSide):null,w=pl&&pl.bowl?pl.bowl.when:null;
if(!w||w==='auto')return 0;
return WHEN.want*myOver(w,{over:overIdx,overs:fm.overs,format:fm.format,left:e.target-e.oversBowled,
more: !!fm.liveSpell&& !fm.capManual&&e.quota<fm.maxOversPerBowler&& !(e.live&&e.live.more),last:num(e.lastOver,-9),spell:e.spell|0,runs:inn.runs,wkts:inn.wickets,target:inn.target});
}
function matchupBonus(fm,inn,e,phase){
var st=TC.Match.striker(inn),b=st&&st.player;
if(!b)return 0;
var r=b.ratings||{},s=0,style=e.style||(e.player&&e.player.style),spin=e.type==='spin';

if(spin&&spinDirOf(style,e.player&&e.player.arm)*(b.bat==='L'? -1:1)>0)s+=MATCHUP.away;
var vp=num(r.vsPace,50),vs=num(r.vsSpin,50);
if(spin?vs<vp-MATCHUP.gap:vp<vs-MATCHUP.gap)s+=MATCHUP.weak;
if(!spin&&phase!=='death'&&(st.balls|0)<6)s+=MATCHUP.fresh*num(e.newBall,0.5);
return s;
}





var PITCH_PREF={test:3,white:3,spin:1.5,bounce:1.5,pace:3};
function pitchPref(fm,inn,e,k){
var L=liveConditions(fm,inn),Q=PITCH_PREF;
if(!L|| !L.prof)return 0;
if(e.type==='spin')return k*Q.spin*(num(L.prof.grip,1)-1);
return k*((num(L.prof.seam,1)-1)+Q.bounce*(num(L.bounce,1)-1)+Q.pace*(num(L.pace,1)-1));
}




var STRIKE={bonus:9};
function strikeCall(fm,inn){
var Sh=TC.Shots,bt=inn.batters||[],ids=[inn.strikerIdx,inn.nonStrikerIdx];
if(!Sh||typeof Sh.heatHints!=='function')return false;
for(var k=0;k<ids.length;k++){
var b=bt[ids[k]];
if(!b||b.out|| !b.heat||typeof b.heat!=='object')continue;
var hh=null;
try{hh=Sh.heatHints(b.heat);}catch(e){hh=null;}
if(hh&&hh.strike)return true;
}
return false;
}
function captainPick(fm,inn,overIdx){
var bw=inn.bowlers,n=bw.length;
if(!n)return-1;
var star= -1;
if(strikeCall(fm,inn)){
for(var si=0;si<n;si++)if(bw[si].quota-bw[si].oversBowled>0&& !bw[si].isPlayer&&(star<0||bw[si].skill>bw[star].skill))star=si;
}
var prev=inn.bowlerIdx;
var F=FORMATS[fm.format];
var R=fm.overs-overIdx;
var phase=phaseOf(fm,overIdx);
var rng=U.makeRng(mixSeed(fm.seed,100+inn.inningsNo,overIdx));
var rem=bw.map(function(e){return Math.max(0,e.quota-e.oversBowled);});
var par=parRpo(fm,inn);
function candidates(strict){
var out=[];
for(var i=0;i<n;i++){
if(i===prev&&n>1)continue;
if(strict>=1&&rem[i]<=0)continue;
if(strict>=2){
rem[i]--;
var ok=feasible(rem,R-1,i);
rem[i]++;
if(!ok)continue;
}
out.push(i);
}
return out;
}
var cands=candidates(2);
if(!cands.length)cands=candidates(1);
if(!cands.length)cands=candidates(0);
if(!cands.length)return prev>=0?prev:0;
var best= -1,bestS= -Infinity;
for(var c=0;c<cands.length;c++){
var i=cands[c],e=bw[i];
var s=0;
if(e.alloc[phase]-e.used[phase]>0)s+=3;
var tLeft=e.target-e.oversBowled;
s+=tLeft>0?1+0.15*tLeft: -3;
var deathLeft=e.alloc.death-e.used.death;
if(phase!=='death'&&deathLeft>0&&rem[i]<=deathLeft)s-=6;
if(e.lastOver===overIdx-2)s+=e.spell<F.spell?0.8: -1.2;
s+=e.skill*1.2;
if(e.balls>=12)s-=Math.max(0,e.runs*6/e.balls-par)*0.12;
s+=e.wickets*0.25;
s+=capBonus(fm,inn,e,phase)+matchupBonus(fm,inn,e,phase);
if(overIdx<=1){
var isFrontPace=e.type!=='spin'&& !(e.player&&e.player.partTime)&&/^(RF|RFM|LF|LFM|LMF|RMF|fast)/i.test(String(e.style||e.player&&e.player.style||''));
if(isFrontPace)s+=4.2;
else if(e.type!=='spin'&& !(e.player&&e.player.partTime))s+=2.2;
else if(e.type==='spin')s-=2.8;
}
if(e.isPlayer)s+=whenBonus(fm,inn,e,overIdx);
if(phase!=='death')s+=pitchPref(fm,inn,e,PITCH_PREF.white);
if(e.isPlayer&&e.live){
if(e.liveS&&overIdx<=num(e.liveUntil,-1))s+=e.liveS;
var owed=e.target-e.oversBowled;
if(owed>0&&owed*2>=R&& !(e.liveS<0&&overIdx<=num(e.liveUntil,-1)))s+=LIVE.owed;
}
if(i===star)s+=STRIKE.bonus;
s+=rng()*0.35;
if(s>bestS){bestS=s;best=i;}
}
var pick=bw[best];
if(star>=0&&best===star&&pick.lastOver!==overIdx-2)inn.strikeBack={over:overIdx,idx:best,back:pick.oversBowled>0};
pick.used[phase]++;
pick.prevLast=pick.lastOver;pick.prevSpell=pick.spell;
pick.spell=pick.lastOver===overIdx-2?pick.spell+1:1;
pick.lastOver=overIdx;
return best;
}

function teamBat(team){
var s=0,n=0;
team.players.slice(0,7).forEach(function(p){s+=batSkill(p.ratings);n++;});
return n?s/n:50;
}
function teamBowl(team){
var list=team.players.filter(function(p){return!!p.bowl;}).map(function(p){return bowlSkill(p.ratings,p.bowl);});
list.sort(function(a,b){return b-a;});
list=list.slice(0,5);
var s=0;list.forEach(function(v){s+=v;});
return list.length?s/list.length:50;
}

function parRpo(fm,inn){
if(inn.parRpo)return inn.parRpo;
var F=FORMATS[fm.format];
var bat=teamBat(fm.teams[inn.battingSide]),bowl=teamBowl(fm.teams[inn.bowlingSide]);
inn.parRpo=r1(F.parRpo*clamp(1+PAR.bat*(bat-PAR.batAt)-PAR.bowl*(bowl-PAR.bowlAt),0.55,1.35));
return inn.parRpo;
}






function dayBalls(){return FORMATS.TEST.dayOvers*6;}

function testBallsLeft(fm){
var T=fm&&fm.test;
if(!T)return 0;
if(T.drawn||T.day>T.days)return 0;
return Math.max(0,dayBalls()-T.ballsToday-T.lost)+Math.max(0,T.days-T.day)*dayBalls();
}

function wearOf(fm){
var T=fm&&fm.test;
if(!T)return 0;
var t=(Math.min(T.day,T.days)-1+Math.min(1,(T.ballsToday+T.lost)/dayBalls()))/T.days;


var c=fm.conditions,Cd=TC.Conditions,on=c&&c.prof&&Cd&&typeof Cd.onset==='function'?Cd.onset(c):0.4;
return r4(clamp((t-on)/(1-on),0,1));
}
function ballOversOf(inn){return Math.floor(Math.max(0,inn.balls-num(inn.ballAt,0))/6);}
function sideRuns(fm,side){
var s=0;
fm.innings.forEach(function(inn){if(inn&&inn.battingSide===side)s+=inn.runs;});
return s;
}

function leadOf(fm,side){return sideRuns(fm,side)-sideRuns(fm,other(side));}
var SESSION_NAMES=['MORNING','AFTERNOON','EVENING'];






function testState(fm,inn){
var T=fm.test,F=FORMATS.TEST;
var lead=leadOf(fm,inn.battingSide);
var four=inn.inningsNo===3&&inn.target!==null&&inn.target!==undefined;
var need=four?Math.max(0,inn.target-inn.runs):null;
var day=Math.min(T.day,T.days),ballOvers=ballOversOf(inn);
return{
day:day,session:T.session,oversToday:Math.floor(T.ballsToday/6),inningsNo:inn.inningsNo+1,lead:lead,
declared: !!inn.declared,followOn: !!inn.followOn,
days:T.days,ballsToday:T.ballsToday,sessionName:SESSION_NAMES[T.session-1]||'EVENING',
label:'DAY '+day+' · SESSION '+T.session+' · '+(four?'NEED '+need:
lead>0?'LEAD '+lead:lead<0?'TRAIL '+(-lead):'LEVEL'),
target:four?inn.target:null,need:need,oversLeft:Math.floor(testBallsLeft(fm)/6),
dayOversLeft:Math.max(0,Math.ceil((dayBalls()-T.ballsToday-T.lost)/6)),
ballOvers:ballOvers,newBallIn:Math.max(0,F.newBall-ballOvers),wear:wearOf(fm),drawn: !!T.drawn
};
}

function testPlan(fm,inn){
inn.sessionOver=0;
inn.bowlers.forEach(function(e){
var p=e.player,r=p.ratings||ratingsOf(p);
e.id=p.id;
e.style=p.style;
e.dots=0;
e.skill=r4(bowlSkill(r,e.type)/99);
e.newBall=r4(e.type==='spin'?0.4*e.skill:(0.4*r.movement+0.3*r.pace+0.3*r.accuracy)/99);
e.deathSkill=e.skill;
e.stam=r4(num(r.stamina,50)/99);
e.quota=999;e.target=0;
e.alloc={pp:0,middle:0,death:0};e.used={pp:0,middle:0,death:0};
e.lastOver= -9;e.spell=0;e.today=0;
if(isPlayer(fm,p))e.isPlayer=true;
});
}


function testPick(fm,inn,overIdx){
var bw=inn.bowlers,n=bw.length;
if(!n)return-1;
var prev=inn.bowlerIdx;
var rng=U.makeRng(mixSeed(fm.seed,100+inn.inningsNo,overIdx));
var ballOvers=ballOversOf(inn),wear=wearOf(fm),par=parRpo(fm,inn),from=num(inn.sessionOver,0);
var best= -1,bestS= -Infinity;
for(var i=0;i<n;i++){
if(i===prev&&n>1)continue;
var e=bw[i],spin=e.type==='spin',stam=num(e.stam,0.5),s=e.skill*4;
if(!spin)s+=ballOvers<15?e.newBall*2.4+(ballOvers<6&& !(e.player&&e.player.partTime)?2.2:0):ballOvers>50? -0.15:0;
else s+=(ballOvers<8? -2.8:0.2)+wear*1.5;
var cont=e.lastOver===overIdx-2&&e.lastOver>=from;
var spellMax=spin?9+Math.round(10*stam):4+Math.round(4*stam);
if(cont)s+=e.spell<spellMax?1.7: -3.2;
else if(!spin&&e.lastOver>=from&&overIdx-e.lastOver<3+1.5*e.spell)s-=1.6;
if(e.today>=(spin?34:17+Math.round(8*stam)))s-=4;
s-=0.03*e.today;
if(e.player.partTime)s-=1.5;
if(e.isPlayer)s+=e.player.role==='pace'||e.player.role==='spin'?0.5:isBowlingRole(e.player.role)?0.25:0;
if(e.balls>=60)s-=clamp(e.runs*6/e.balls-par*1.3,0,3)*0.3;
s+=e.wickets*0.12+rng()*0.6;
s+=pitchPref(fm,inn,e,PITCH_PREF.test);
s+=capBonus(fm,inn,e,ballOvers<12?'pp':'middle')+matchupBonus(fm,inn,e,'middle')*MATCHUP.test;
if(s>bestS){bestS=s;best=i;}
}
if(best<0)return prev>=0?prev:0;
var pick=bw[best];
pick.prevLast=pick.lastOver;pick.prevSpell=pick.spell;
pick.spell=pick.lastOver===overIdx-2&&pick.lastOver>=from?pick.spell+1:1;
pick.lastOver=overIdx;
pick.today=(pick.today||0)+1;
return best;
}

function shouldDeclare(fm,inn){
if(inn.inningsNo>=3||inn.status!=='in_progress')return false;

var cpd=capPlan(fm,inn.battingSide);
if(cpd&&fm.capManual)return false;
var k=cpd&&cpd.declare==='attacking'?0.85:cpd&&cpd.declare==='safe'?1.15:1;
var T=fm.test,left=testBallsLeft(fm)/6,lead=leadOf(fm,inn.battingSide),full=T.days*FORMATS.TEST.dayOvers;
if(inn.inningsNo===0){
if(inn.runs>=700*k||(inn.runs>=560*k&&inn.wickets>=6))return true;
return inn.runs>=460*k&&left<full*0.56;
}
if(inn.inningsNo===1)return lead>=260*k&&inn.runs>=480*k&&left<full*0.5;
if(inn.followOn&&lead<160)return false;
if(lead>=520*k)return true;
var bowlOvers=left-FORMATS.TEST.breakOvers;
if(bowlOvers<18)return false;
return lead>=declareLead(fm,inn,bowlOvers)*k;
}


function declareLead(fm,inn,bowlOvers){
var oppBat=teamBat(fm.teams[other(inn.battingSide)]);
return clamp(bowlOvers*3.4-40,170,480)*clamp(1+0.008*(oppBat-PAR.batAt),0.88,1.12)*(1-0.06*wearOf(fm));
}

function declareAdvice(fm){
var inn=currentInnings(fm);
if(!isTest(fm)|| !inn||fm.result||inn.inningsNo>=3||inn.status!=='in_progress')return null;
var T=fm.test,left=testBallsLeft(fm)/6,lead=leadOf(fm,inn.battingSide),bowlOvers=left-FORMATS.TEST.breakOvers;
var want=inn.inningsNo===2?Math.round(declareLead(fm,inn,Math.max(18,bowlOvers))):inn.inningsNo===1?260:460;
var have=inn.inningsNo===0?inn.runs:lead;
var keep=fm.capManual;
fm.capManual=false;
var yes=shouldDeclare(fm,inn);
fm.capManual=keep;
var ask=have>=want*0.85&&(inn.inningsNo!==2||bowlOvers>=18)&& !(inn.followOn&&lead<160);
var line=yes?'Your vice-captain would declare now: '+Math.max(0,Math.round(bowlOvers))+' overs to bowl them out.'
:have>=want*0.85?'Your vice-captain would bat on a little, to '+want+(inn.inningsNo===0?'.':' ahead.'):'';
return{ask:ask,declare:yes,want:want,have:have,oversLeft:Math.max(0,Math.round(left)),line:line};
}

function enforceFollowOn(fm){
var i1=fm.innings[0],i2=fm.innings[1],F=FORMATS.TEST;
var lead=i1.runs-i2.runs,need=fm.days<=4?F.followOn4:F.followOn;
if(lead<need||i2.declared)return false;

var cpf=capPlan(fm,i1.battingSide);
if(cpf&&cpf.followOn==='enforce')return true;
if(cpf&&cpf.followOn==='bat')return false;
var left=testBallsLeft(fm)/6;

var p=lead>=330?0.7:0.3+(left<0.45*fm.days*F.dayOvers?0.35:0);
return U.makeRng(mixSeed(fm.seed,41,0))()<p;
}


function testBreakKind(fm,was){
var K=TC.Clock,b=null;
try{b=K&&K.breakOf?K.breakOf(K.forMatch?K.forMatch(fm):null,was):null;}catch(e){b=null;}
return b?b.kind:was===1?'lunch':'tea';
}

function testClock(fm,inn,legal,check,events){
var T=fm.test,S=FORMATS.TEST.sessionOvers*6;
if(legal){T.ballsToday++;T.played++;}
if(!check)return;
var used=T.ballsToday+T.lost;
if(used>=dayBalls()){testStumps(fm,inn,events);return;}
var was=T.session;
while(T.session<3&&used>=S*T.session)T.session++;
if(T.session!==was){
events.push('session_end');
T.breaks.push({day:T.day,session:was,inn:inn.inningsNo,score:inn.runs+'/'+inn.wickets,kind:testBreakKind(fm,was)});
var cur=currentInnings(fm);
if(cur)cur.sessionOver=Math.floor(cur.balls/6);
}
}

function testDawn(fm,events){
var T=fm.test,R=TUNING.test.rain;
while(T.day<=T.days){
var rng=U.makeRng(mixSeed(fm.seed,900,T.day));
if(rng()<R[0]){
var overs=Math.round(R[1]+(R[2]-R[1])*Math.pow(rng(),1.4));
T.lost+=overs*6;
T.weather=T.weather||[];
T.weather.push({day:T.day,overs:Math.min(overs,FORMATS.TEST.dayOvers)});
if(events)events.push('rain');
}
if(T.lost<dayBalls())break;
T.breaks.push({day:T.day,session:3,inn:fm.current,score:null,kind:'washout'});
T.day++;T.ballsToday=0;T.lost=0;
}
if(T.day>T.days){T.drawn=true;return;}
var S=FORMATS.TEST.sessionOvers*6;
T.session=1;
while(T.session<3&&T.lost>=S*T.session)T.session++;
}
function testStumps(fm,inn,events){
var T=fm.test;
T.breaks.push({day:T.day,session:3,inn:inn.inningsNo,score:inn.runs+'/'+inn.wickets,kind:'stumps'});
T.day++;T.session=1;T.ballsToday=0;T.lost=0;
events.push('stumps');
if(T.day<=T.days)testDawn(fm,events);
var cur=currentInnings(fm);
if(cur){
cur.sessionOver=Math.floor(cur.balls/6);
cur.bowlers.forEach(function(e){e.today=0;});
}
if(T.day>T.days)T.drawn=true;
}
function declareInnings(inn,events){
inn.declared=true;
inn.status='complete';
if(inn.bowlerIdx>=0&&inn.bowlers[inn.bowlerIdx])inn.bowlers[inn.bowlerIdx].partial=false;
events.push('declaration');
events.push('innings_over');
}


function testNext(fm,inn,events){
var T=fm.test,idx=inn.inningsNo,s1=fm.innings[0].battingSide,next=null,side=null,target=null;
if(idx===0){next=1;side=other(s1);}
else if(idx===1){
T.followOn=enforceFollowOn(fm);
if(T.followOn)events.push('follow_on');
next=2;side=T.followOn?other(s1):s1;
}else if(idx===2){
var lead3=leadOf(fm,inn.battingSide);
if(lead3<0){testResult(fm,'innings',other(inn.battingSide),-lead3);events.push('match_over');return;}
next=3;side=other(inn.battingSide);target=lead3+1;
}else{testFourth(fm);events.push('match_over');return;}

if(!T.drawn){T.lost+=FORMATS.TEST.breakOvers*6;testClock(fm,inn,false,true,events);}
if(T.drawn){testResult(fm,'draw');events.push('match_over');return;}
fm.innings[next]=startInnings(fm,next,side,target);
fm.current=next;
events.push('innings_break');
}
function testFourth(fm){
var i4=fm.innings[3],s4=i4.battingSide;
if(i4.runs>=i4.target)testResult(fm,'wickets',s4,i4.wicketsLimit-i4.wickets);
else if(i4.wickets>=i4.wicketsLimit||i4.status==='lost'||i4.status==='tied'){
if(i4.runs===i4.target-1)testResult(fm,'tie');
else testResult(fm,'runs',other(s4),i4.target-1-i4.runs);
}else testResult(fm,'draw');
}
function testResult(fm,how,winner,n){
var res;
if(how==='draw')res={winner:null,loser:null,tied:false,drawn:true,margin:null,text:'Match drawn'};
else if(how==='tie')res={winner:null,loser:null,tied:true,drawn:false,margin:null,text:'Match tied'};
else{
var name=fm.teams[winner].name;
res={winner:winner,loser:other(winner),tied:false,drawn:false,
margin:how==='wickets'?{wickets:n}:how==='innings'?{innings:true,runs:n}:{runs:n},
text:how==='wickets'?name+' won by '+plural(n,'wicket'):
how==='innings'?name+' won by an innings and '+plural(n,'run'):name+' won by '+plural(n,'run')};
}
res.day=Math.min(fm.test.day,fm.test.days);
fm.result=res;
fm.status='complete';
var cur=currentInnings(fm);
if(cur&&cur.status==='in_progress'){
cur.status='complete';
cur.timeUp=how==='draw';
if(cur.bowlerIdx>=0&&cur.bowlers[cur.bowlerIdx])cur.bowlers[cur.bowlerIdx].partial=false;
}
fm.potm=playerOfTheMatch(fm);
}

function testAfterBall(fm,inn,events,bowlerIdx,overIdx,legal){
var overDone=events.indexOf('over_complete')>=0,over=events.indexOf('innings_over')>=0;
if(overDone)inn.overBowlers[overIdx]=bowlerIdx;
testClock(fm,inn,legal,overDone||over,events);
if(!over&&fm.test.drawn){

inn.timeUp=true;
events.push('innings_over');
testResult(fm,'draw');
events.push('match_over');
inn.test=testState(fm,inn);
return{events:events};
}
if(!over&&overDone){
if(ballOversOf(inn)>=FORMATS.TEST.newBall){inn.ballAt=inn.balls;events.push('new_ball');}
if(shouldDeclare(fm,inn)){declareInnings(inn,events);over=true;}
}
if(!over&&events.indexOf('new_bowler')>=0){
inn.bowlers.forEach(function(b){b.partial=false;});
inn.bowlerIdx=bowlerIdx;
var next=testPick(fm,inn,Math.floor(inn.balls/6));
inn.bowlerIdx=next;
inn.lastBowlerIdx=bowlerIdx;
if(next>=0)inn.bowlers[next].partial=true;
}
if(over){
var nb=events.indexOf('new_bowler');
if(nb>=0)events.splice(nb,1);
testNext(fm,inn,events);
}
inn.test=testState(fm,inn);
var cur=currentInnings(fm);
if(cur&&cur!==inn)cur.test=testState(fm,cur);
return{events:events};
}


function testIntent(fm,inn){
var T=TUNING.test,st=TC.Match.striker(inn);
var skill=st&&st.player?batSkill(st.player.ratings):50;
var base=T.intent,idx=inn.inningsNo,lead=leadOf(fm,inn.battingSide),left=testBallsLeft(fm)/6;
if(idx<=1)base+=T.bigTotal[1]*clamp((inn.runs-T.bigTotal[0])/150,0,1);
if(idx===2&& !inn.followOn&&lead>0){
var want=clamp((left-FORMATS.TEST.breakOvers)*3.4-40,170,480);
base+=T.quick*clamp(lead/want,0,1)*clamp((420-left)/220,0.25,1);
}
if(idx===2&&inn.followOn&&lead<0)base-=0.04;
if(idx===3&&inn.target){
var need=inn.target-inn.runs,rr=need/Math.max(1,left),wl=inn.wicketsLimit-inn.wickets;
if(rr<=T.chaseRr[0])base+=0.02;
else if(rr<=6&&(wl>=5||rr<=T.chaseRr[1]))base+=T.chaseK*(rr-T.chaseRr[0]);
else base=T.block;
if(wl<=3&&rr>T.chaseRr[1]&&left>10)base=T.block;
if(left<=10&&need<=left*9&&wl>=2)base=Math.max(base,0.7);
}
if(st&&st.balls<20)base-=T.newBat*(1-st.balls/20);
if(skill<TUNING.tailSkill)base+=T.tail;
if(fm.test&&dayBalls()-fm.test.ballsToday-fm.test.lost<=18)base-=T.stumps;
return r4(clamp(base,0.04,0.95));
}

function testBallPlan(fm,inn,plan){
var T=TUNING.test,fresh=clamp(1-ballOversOf(inn)/20,0,1),wear=wearOf(fm),o=plan.opts;
plan.quality=r4(clamp(plan.quality+T.baseQ,0,1));
if(plan.type==='spin'){
o.moveMul=r4(o.moveMul*(1+T.wearTurn*wear));
plan.quality=r4(clamp(plan.quality+T.wearQ[0]*wear,0,1));
}else{
o.moveMul=r4(o.moveMul*(1+T.newSwing*fresh));

var lb=o.conditions&&o.conditions.ball,pq=lb&&T.pinkQ[lb.phase]?T.pinkQ[lb.phase]:0;
plan.quality=r4(clamp(plan.quality+T.ballQ*fresh+T.wearQ[1]*wear+pq,0,1));
}
o.wideRate=r4(o.wideRate*0.45);
return plan;
}


function skipPredicate(fm,kind){
if(!isTest(fm)|| !fm.test)return null;
var day=fm.test.day,session=fm.test.session,idx=fm.current;
if(kind==='session')return function(f){return!!f.result||f.current!==idx||f.test.day!==day||f.test.session!==session;};
if(kind==='stumps'||kind==='day')return function(f){return!!f.result||f.current!==idx||f.test.day!==day;};
if(kind==='innings')return function(f){return!!f.result||f.current!==idx;};
return null;
}















var STOPS={closeBalls:12,rrMax:12,rrMin:3,inHand:2};
function stopFacts(fm){
var inn=currentInnings(fm),pid=fm?fm.playerId:null;
if(!inn||fm.result||inn.status!=='in_progress'||pid===null||pid===undefined)return null;
var side=null;
['A','B'].forEach(function(k){((fm.teams[k]||{}).players||[]).forEach(function(p){if(p&&p.id===pid)side=k;});});
if(!side)return null;
var batting=inn.battingSide===side,test=isTest(fm),me=null,R=fm.rival,rivalIn=false;
var crease=function(i){return i===inn.strikerIdx||i===inn.nonStrikerIdx;};
inn.batters.forEach(function(b,i){
if(!b|| !b.player)return;
if(b.player.id===pid)me={b:b,i:i};
if(!batting&&R&&R.id!==undefined&&R.id!==null&&b.player.id===R.id&& !b.out&&crease(i))rivalIn=true;
});
var bw=null;
inn.bowlers.forEach(function(b){if(!bw&&b&&b.player&&b.player.id===pid)bw=b;});
var bowlingNow= !batting&&isPlayerBowling(fm);
var done=bw?Math.floor(num(bw.balls,0)/6):0,quota=bw?num(bw.target,num(bw.quota,0)):0;

var due= !batting&&(bowlingNow||(!!bw&&(test?num(bw.balls,0)>0:quota>done)));
var limited= !test&&isFinite(inn.oversLimit),ballsLeft=limited?totalBallsFmt(fm,inn)-inn.balls:null;
var need=inn.target!==null&&inn.target!==undefined?inn.target-inn.runs:null;
var inHand=isFinite(inn.wicketsLimit)?inn.wicketsLimit-inn.wickets:10-inn.wickets;
var mineIn=batting&& !!me&& !me.b.out&&crease(me.i);
var close=limited&&need!==null&&need>0&&ballsLeft>0&&ballsLeft<=STOPS.closeBalls&&inHand>=STOPS.inHand&&
need*6/ballsLeft<=STOPS.rrMax&&need*6/ballsLeft>=STOPS.rrMin&&(mineIn||due);

var hat=false;
if(bowlingNow&&Array.isArray(fm.log)){
var got=0,seen=0;
for(var j=fm.log.length-1;j>=0&&seen<2;j--){
var e=fm.log[j];
if(!e||e.i!==inn.inningsNo)break;
if(e.b!==pid||e.t==='wide'||e.t==='noball')continue;
seen++;
if(e.w&&e.w!=='run_out'&& !/retired/.test(String(e.w))&&e.out===e.s)got++;
}
hat=got===2;
}
var runs=me?me.b.runs|0:0,short=limited&&inn.oversLimit<=20;
return{batting:batting,mineIn:mineIn,runs:runs,short:short,due:due,rivalIn:rivalIn,close:close,need:need,ballsLeft:ballsLeft,
overStart:inn.balls%bpoFmt(fm)===0,hat:hat,rival:R||null,inn:fm.current};
}
function stopOn(id,x){
if(!x)return false;
if(id==='forties')return x.short&&x.mineIn&&x.runs>=40&&x.runs<50;
if(id==='nineties')return x.mineIn&&x.runs>=90&&x.runs<100;
if(id==='close')return x.close;
if(id==='rival')return x.rivalIn&&x.due;
if(id==='hattrick')return x.hat;
return false;
}
var STOP_IDS=['hattrick','nineties','forties','close','rival'];
function stopCaption(id,x){
var surname=function(n){var s=String(n||'').trim().split(/\s+/);return s[s.length-1].replace(/^[A-Z]\.$/,'')||String(n||'');};
if(id==='forties'||id==='nineties')return{id:id,kicker:id==='forties'?'FIFTY IN SIGHT':'HUNDRED IN SIGHT',text:'ON '+x.runs+'. PLAY IT?',own:true};
if(id==='close')return{id:id,kicker:x.ballsLeft<=6?'THE LAST OVER':'THE LAST 2 OVERS',text:x.need+' OFF '+x.ballsLeft+'. PLAY IT?',own:x.batting};
if(id==='rival')return{id:id,kicker:'YOUR RIVAL',text:String(surname(x.rival&&(x.rival.name||x.rival.short))).toUpperCase()+' IS IN. PLAY IT?',own:false};
if(id==='hattrick')return{id:id,kicker:'HAT-TRICK BALL',text:'2 IN 2. PLAY IT?',own:false};
return null;
}
function momentStops(fm,asked){
var mem=asked&&typeof asked==='object'?asked:{};
if(mem.inn!==fm.current|| !mem.ids||typeof mem.ids!=='object'){mem.inn=fm.current;mem.ids={};}
var x0=stopFacts(fm),was={};
STOP_IDS.forEach(function(id){was[id]=stopOn(id,x0);});
return{
asked:mem,
facts:stopFacts,
check:function(f){
var x=stopFacts(f);
if(!x)return null;
if(mem.inn!==f.current){mem.inn=f.current;mem.ids={};STOP_IDS.forEach(function(id){was[id]=false;});}
var hit=null;
for(var i=0;i<STOP_IDS.length;i++){
var id=STOP_IDS[i],on=stopOn(id,x);

if(!hit&&on&& !was[id]&& !mem.ids[id]&&(id!=='close'||x.overStart))hit=id;
if(id!=='close'||x.overStart|| !on)was[id]=on;
}
if(!hit)return null;
mem.ids[hit]=true;
return stopCaption(hit,x);
}
};
}

function declare(fm){
var inn=currentInnings(fm);
if(!isTest(fm)|| !inn||fm.result||inn.status!=='in_progress'||inn.inningsNo>=3)return null;
var events=[];
declareInnings(inn,events);
testNext(fm,inn,events);
inn.test=testState(fm,inn);
var cur=currentInnings(fm);
if(cur&&cur!==inn)cur.test=testState(fm,cur);
return{events:events};
}




function chooseBowler(fm,idx){
var inn=currentInnings(fm);
var bpoS=bpoFmt(fm);
if(!inn||fm.result||inn.status!=='in_progress'||inn.balls%bpoS!==0||(inn.thisOver&&inn.thisOver.length))return{error:'not_now'};
var e=inn.bowlers[idx];
if(!e)return{error:'bowler'};
if(idx===inn.lastBowlerIdx&&inn.bowlers.length>1&& !isHundredFmt(fm))return{error:'twice'};
if(!isTest(fm)&&e.oversBowled>=Math.min(num(e.quota,fm.maxOversPerBowler),fm.maxOversPerBowler))return{error:'quota'};
var cur=inn.bowlerIdx,overIdx=Math.floor(inn.balls/bpoS),phase=isTest(fm)?'middle':phaseOf(fm,overIdx);
if(cur===idx)return{ok:true,idx:idx};
var c0=cur>=0?inn.bowlers[cur]:null;
if(c0){
c0.partial=false;
if(c0.used&&c0.used[phase]>0)c0.used[phase]--;
if(c0.lastOver===overIdx){c0.lastOver=num(c0.prevLast,-9);c0.spell=Math.max(0,num(c0.prevSpell,0));}
if(isTest(fm)&&c0.today)c0.today--;
}
if(e.used)e.used[phase]=(e.used[phase]||0)+1;
e.prevLast=e.lastOver;e.prevSpell=e.spell;
e.spell=e.lastOver===overIdx-2?(e.spell||0)+1:1;
e.lastOver=overIdx;
if(isTest(fm))e.today=(e.today||0)+1;
inn.bowlerIdx=idx;
e.partial=true;
fm.capCalls=(fm.capCalls||0)+1;
return{ok:true,idx:idx};
}


function setField(fm,preset){
var inn=currentInnings(fm),PR=TC.Fielding&&TC.Fielding.PRESETS;
if(!inn||fm.result)return{error:'not_now'};
fm.capField=preset&&preset!=='auto'&&PR&&PR[preset]?{inn:inn.inningsNo,preset:preset}:null;
return{ok:true,preset:fm.capField?preset:null};
}

function setManual(fm,on){if(fm)fm.capManual= !!on;return!!(fm&&fm.capManual);}


function followOnChoice(fm){
if(!isTest(fm)||fm.result||fm.current!==2)return null;
var i1=fm.innings[0],i2=fm.innings[1],i3=fm.innings[2],F=FORMATS.TEST;
if(!i1|| !i2|| !i3||i3.balls>0||i3.deliveries>0||i2.declared)return null;
var lead=i1.runs-i2.runs,need=fm.days<=4?F.followOn4:F.followOn;
if(lead<need)return null;
var left=Math.round(testBallsLeft(fm)/6);
return{side:i1.battingSide,lead:lead,enforce: !!fm.test.followOn,oversLeft:left,
line:left<0.45*fm.days*F.dayOvers?'Time is short. Your vice-captain would enforce it.':lead>=330?'A huge lead. Your vice-captain would enforce it.':'The bowlers are tired. Your vice-captain might bat again.'};
}

function setFollowOn(fm,enforce){
var ch=followOnChoice(fm);
if(!ch)return{error:'not_now'};
enforce= !!enforce;
if(enforce=== !!fm.test.followOn)return{ok:true,followOn:enforce};
var s1=fm.innings[0].battingSide;
fm.test.followOn=enforce;
fm.innings[2]=startInnings(fm,2,enforce?other(s1):s1,null);
fm.innings[2].test=testState(fm,fm.innings[2]);
return{ok:true,followOn:enforce};
}




function sideNamed(fm,w){
if(w==='A'||w==='B')return w;
if(w&&typeof w==='object')w=w.id;
if(w===undefined||w===null||w==='')return null;
var k=String(w),ia=fm.teams.A.id,ib=fm.teams.B.id;
var a=ia!==undefined&&ia!==null&&String(ia)===k,b=ib!==undefined&&ib!==null&&String(ib)===k;
return a===b?null:a?'A':'B';
}


function tossChoice(fm,winner){
var cp=capPlan(fm,winner),pref=cp&&cp.toss?cp.toss[fm.format]:null;
if(pref==='bat'||pref==='bowl')return pref;
return U.makeRng(mixSeed(fm.seed,1,0))()<bowlFirstFor(fm.format,fm.conditions)?'bowl':'bat';
}












function setToss(fm,t){
if(!fm|| !fm.teams|| !fm.teams.A|| !fm.teams.B|| !Array.isArray(fm.innings)|| !t||typeof t!=='object')return false;
var inn=fm.innings[0];
if(fm.result||fm.status==='complete'||num(fm.current,0)!==0||num(fm.balls,0)>0)return false;
if(inn&&(num(inn.deliveries,0)>0||num(inn.balls,0)>0||inn.status!=='in_progress'))return false;
for(var i=1;i<fm.innings.length;i++)if(fm.innings[i])return false;
var winner=sideNamed(fm,t.winner);
var call=t.call===undefined||t.call===null?null:t.call==='heads'||t.call==='tails'?t.call:'';
var ch=t.choice!==undefined&&t.choice!==null?t.choice:t.decision;
var decision=ch==='bat'?'bat':ch==='bowl'||ch==='field'?'bowl':
(ch===undefined||ch===null||ch==='auto')&&winner?tossChoice(fm,winner):null;
if(!winner||call===''|| !decision)return false;
var bf=decision==='bat'?winner:other(winner);
fm.toss={winner:winner,decision:decision,text:fm.teams[winner].name+' won the toss and chose to '+decision};
if(call)fm.toss.call=call;
fm.battingFirst=bf;
if(inn&&inn.battingSide===bf)return true;
fm.innings[0]=null;
fm.current=0;
fm.rngState=mixSeed(fm.seed,2,0);
if(fm.impact){
impToss(fm);
if(fm.playerId!==null&&fm.playerId!==undefined&&typeof fm.impact.pos==='number')placePlayer(fm.teams[bf],fm.playerId,fm.impact.pos);
}
var fresh=startInnings(fm,0,bf,null);
if(inn&&typeof inn==='object'){
Object.keys(inn).forEach(function(k){if(!Object.prototype.hasOwnProperty.call(fresh,k))delete inn[k];});
Object.keys(fresh).forEach(function(k){inn[k]=fresh[k];});
fm.innings[0]=inn;
}else fm.innings[0]=fresh;
if(fm.capField&&fm.capField.inn===0)fm.capField=null;
return true;
}








function setNextBatter(fm,idx){
var inn=currentInnings(fm);
if(!inn||fm.result||inn.status!=='in_progress'|| !Array.isArray(inn.batters))return false;
var list=inn.batters,next=inn.nextBatIdx;
if(typeof idx!=='number'||idx!==Math.floor(idx)||typeof next!=='number'||idx<next||idx>=list.length)return false;
var b=list[idx];
if(!b||b.out||b.balls>0||idx===inn.strikerIdx||idx===inn.nonStrikerIdx)return false;
if(idx===next)return true;
list.splice(idx,1);
list.splice(next,0,b);
fm.capCalls=(fm.capCalls||0)+1;
return true;
}













var IMPACT_SALT=71;
function IRu(){return TC.ImpactRule||null;}
function impPrep(rows,side){
var list=(rows||[]).filter(function(r){return r&&typeof r==='object';});
if(!list.length)return[];
return prepTeam({id:'BENCH-'+side,players:list},side).players.map(function(q){
q.bowl=isBowlingRole(q.role)?styleType(q.style):null;q.partTime=false;q.quotaCap=null;q.order=0;
return q;
});
}
function impProtect(fm,side){
var m={},imp=fm.impact;
((imp&&imp.protect)||[]).forEach(function(id){m[id]=1;});
if(fm.playerId!==null&&fm.playerId!==undefined)m[fm.playerId]=1;
if(fm.captain&&fm.captain.side===side&&fm.captain.id!==null&&fm.captain.id!==undefined)m[fm.captain.id]=1;
return m;
}
function impRows(fm,side,list){
var R=IRu(),host=fm.impact?fm.impact.host:null,prot=impProtect(fm,side);
return list.map(function(p){var r=R.rowOf(p,{host:host,protect:prot});if(isPlayer(fm,p))r.protect=true;return r;});
}
function impKeeperFix(T,keeperP){var k=T.players.indexOf(keeperP);T.keeper=k>=0?k:T.keeper;T.players.forEach(function(q,i){q.order=i+1;});}


function impOrder(fm,T,sub,outIdx){
var R=IRu(),ps=T.players,keeperP=ps[T.keeper],me= -1;
ps.forEach(function(q,i){if(isPlayer(fm,q))me=i;});
var meP=me>=0&&me!==outIdx?ps[me]:null,rest=ps.filter(function(q,i){return i!==outIdx;});
var sb=R.batOf(sub.ratings),at=rest.length;
for(var i=3;i<rest.length;i++)if(rest[i]!==meP&&R.batOf(rest[i].ratings)<sb){at=i;break;}
rest.splice(at,0,sub);
if(meP){var mi=rest.indexOf(meP);if(mi!==me){rest.splice(mi,1);rest.splice(Math.min(me,rest.length),0,meP);}}
T.players=rest;
impKeeperFix(T,keeperP===ps[outIdx]?sub:keeperP);
}
function impSetup(fm,cfg){
var R=IRu(),c=cfg.impact;
if(!R|| !c||typeof c!=='object'||fm.so||isTest(fm))return;
if(!R.applies({competition:cfg.competition,format:fm.format,overs:fm.overs,g:cfg.g}))return;
fm.impact={v:1,cap:num(c.cap,4),host:c.host||'IND',human:c.human==='A'||c.human==='B'?c.human:null,
bench:{A:impPrep(c.bench&&c.bench.A,'A'),B:impPrep(c.bench&&c.bench.B,'B')},
protect:Array.isArray(c.protect)?c.protect.slice():[],used:{A:null,B:null},log:[],sheet:null,xi0:null,
pos:typeof cfg.playerPosition==='number'?cfg.playerPosition:null};


if(c.me&&(c.me.role==='bat'||c.me.role==='bowl')&&fm.playerId!==null&&fm.playerId!==undefined)fm.impact.me={role:c.me.role,pos:num(c.me.pos,-1)};

var taken={};
['A','B'].forEach(function(sd){fm.teams[sd].players.forEach(function(q){taken[String(q.short).toUpperCase()]=1;});});
['A','B'].forEach(function(sd){
fm.impact.bench[sd].forEach(function(q){
var sh=String(q.short||'').toUpperCase(),first=String(q.name||'').trim().split(/\s+/)[0]||'';
if(taken[sh]&&first.length>1&& !taken[(first.charAt(0)+' '+sh).toUpperCase()])q.short=(first.charAt(0)+' '+sh).toUpperCase();
taken[String(q.short).toUpperCase()]=1;
});
});
impToss(fm);
}
function sideOfPlayer(fm){
var out=null;
['A','B'].forEach(function(s){(fm.teams[s].players||[]).forEach(function(q){if(isPlayer(fm,q))out=s;});});
return out;
}

function impToss(fm){
var imp=fm.impact,R=IRu();
if(!imp|| !R)return;
if(imp.xi0){
['A','B'].forEach(function(s){fm.teams[s].players=imp.xi0[s].players;fm.teams[s].keeper=imp.xi0[s].keeper;imp.bench[s]=imp.xi0[s].bench;});
imp.xi0=null;imp.sheet=null;imp.meSub=null;
}
var first=fm.battingFirst;
if(!first)return;
var keep0=function(){
if(imp.xi0)return;
imp.xi0={};
['A','B'].forEach(function(x){imp.xi0[x]={players:fm.teams[x].players.slice(),keeper:fm.teams[x].keeper,bench:imp.bench[x].slice()};});
};



var mine=imp.me?sideOfPlayer(fm):null;
if(mine&&R.meSits(imp.me.role,mine===first)){
var MT=fm.teams[mine],mi= -1,x=null,best= -1e9;
MT.players.forEach(function(q,i){if(isPlayer(fm,q))mi=i;});
imp.bench[mine].forEach(function(q){
var r=R.rowOf(q,{host:imp.host}),v=imp.me.role==='bat'?(r.bowls?r.bowl: -1e6):r.bat;
if(r.os&&MT.players.filter(function(y){return R.rowOf(y,{host:imp.host}).os;}).length>=imp.cap)return;
if(v>best){best=v;x=q;}
});
if(mi>=0&&x&&mi!==MT.keeper){
keep0();
var me=MT.players[mi];
if(imp.me.role==='bowl')impOrder(fm,MT,x,mi);
else{var kp=MT.players[MT.keeper];MT.players[mi]=x;impKeeperFix(MT,kp);}
imp.bench[mine]=imp.bench[mine].filter(function(q){return q!==x;}).concat([me]);
imp.meSub={side:mine,xId:x.id,xName:x.name,role:imp.me.role,pos:imp.me.pos>=0?imp.me.pos:mi};
if(mine===first)return;
}
}
if(imp.human===first)return;
var T=fm.teams[first],s=R.sheet(impRows(fm,first,T.players),impRows(fm,first,imp.bench[first]),{cap:imp.cap});
if(!s)return;
keep0();
var oi= -1,sub=null;
T.players.forEach(function(q,i){if(q.id===s.outId)oi=i;});
imp.bench[first].forEach(function(q){if(q.id===s.inId)sub=q;});
if(oi<0|| !sub){imp.xi0=null;return;}
var out=T.players[oi];
impOrder(fm,T,sub,oi);
imp.bench[first]=imp.bench[first].filter(function(q){return q!==sub;}).concat([out]);
imp.sheet={side:first,inId:sub.id,outId:out.id,inName:sub.name,outName:out.name};
}

function impWindow(fm,side){
var imp=fm&&fm.impact,R=IRu();
if(!imp|| !R)return{ok:false,reason:'NO IMPACT PLAYER IN THIS MATCH'};
if(fm.result||fm.status==='complete')return{ok:false,reason:'THE MATCH IS OVER'};
if(imp.used[side])return{ok:false,reason:'USED'};
var inn=currentInnings(fm);
if(!inn||inn.status!=='in_progress')return{ok:true,at:'break'};
if(num(inn.oversLimit,20)<R.RULE.minOvers)return{ok:false,reason:'SHORTENED MATCH · NONE'};
if(!inn.balls&& !inn.deliveries)return{ok:true,at:fm.current>0?'break':'start'};
if(inn.battingSide!==side)return{ok:false,reason:'BOWLING SIDE · AT THE INNINGS BREAK'};
if(inn.balls>=R.RULE.lastOver*6)return{ok:false,reason:'TOO LATE · BEFORE THE 14TH OVER'};
var lb=inn.lastBall||{};
if(inn.balls%6===0&&(!inn.thisOver|| !inn.thisOver.length))return{ok:true,at:'over'};
if(lb.out)return{ok:true,at:'wicket'};
return{ok:false,reason:'AT THE END OF THE OVER OR A WICKET'};
}

function impLegal(fm,side,inId,outId){
var w=impWindow(fm,side);
if(!w.ok)return w;
var imp=fm.impact,T=fm.teams[side],inn=currentInnings(fm),out=null,sub=null,oi= -1;
T.players.forEach(function(q,i){if(String(q.id)===String(outId)){out=q;oi=i;}});
imp.bench[side].forEach(function(q){if(String(q.id)===String(inId))sub=q;});
if(!out)return{ok:false,reason:'NOT IN THE XI'};
if(!sub)return{ok:false,reason:'NOT ON THE BENCH'};
if(isPlayer(fm,out)||impProtect(fm,side)[out.id]||out.captain===true)return{ok:false,reason:isPlayer(fm,out)?'YOU STAY ON':'THE CAPTAIN STAYS ON'};
if(oi===T.keeper&& !(sub.keeper===true||sub.role==='keeper'))return{ok:false,reason:'KEEPER · ONLY A KEEPER CAN COME IN'};
var R=IRu(),osIn=0;
T.players.forEach(function(q){if(q!==out&&R.rowOf(q,{host:imp.host}).os)osIn++;});
if(R.rowOf(sub,{host:imp.host}).os&&osIn>=imp.cap)return{ok:false,reason:'OVERSEAS · '+(imp.cap===4?'FOUR':String(imp.cap))+' IN THE XI'};
if(inn&&inn.status==='in_progress'&&inn.battingSide===side&&(inn.balls||inn.deliveries)){
var st=TC.Match.striker(inn),ns=TC.Match.nonStriker(inn);
if((st&&st.player===out)||(ns&&ns.player===out))return{ok:false,reason:'AT THE CREASE'};
}
return{ok:true,at:w.at};
}
function batEntryFor(q,like){
var e=JSON.parse(JSON.stringify(like||{}));
for(var k in e)if(typeof e[k]==='number')e[k]=0;
e.player=q;e.name=q.name;e.short=q.short;e.out=null;
e.runs=0;e.balls=0;e.fours=0;e.sixes=0;
if(e.eye)e.eye={value:0,level:0};
if(e.ground)e.ground={threads_gap:0,sweetly_placed:0,hard_running:0};
delete e.retired;
return e;
}

function impactApply(fm,side,inId,outId,why){
var lg=impLegal(fm,side,inId,outId);
if(!lg.ok)return null;
var imp=fm.impact,T=fm.teams[side],inn=currentInnings(fm),oi= -1,sub=null;
T.players.forEach(function(q,i){if(String(q.id)===String(outId))oi=i;});
imp.bench[side].forEach(function(q){if(String(q.id)===String(inId))sub=q;});
var out=T.players[oi],live=inn&&inn.status==='in_progress';
var fresh=live&& !inn.balls&& !inn.deliveries;
var batNow=live&&inn.battingSide===side,bowlNow=live&&inn.bowlingSide===side;


var batsNext=batNow||(!live&& !!fm.innings[fm.current]&&fm.innings[fm.current].bowlingSide===side);
var kind=batsNext?'bat':'bowl';
sub.impact=true;
imp.bench[side]=imp.bench[side].filter(function(q){return q!==sub;});
var keeperP=T.players[T.keeper];
if(kind==='bat'&& !(batNow&& !fresh))impOrder(fm,T,sub,oi);
else{T.players[oi]=sub;impKeeperFix(T,keeperP===out?sub:keeperP);}
if(batNow){
var k= -1;
inn.batters.forEach(function(b,i){if(b.player===out)k=i;});
if(fresh){
var byP={};
inn.batters.forEach(function(b){byP[String(b.player&&b.player.id)]=b;});
inn.batters=T.players.map(function(q){return byP[String(q.id)]||batEntryFor(q,inn.batters[0]);});
}else if(k>=inn.nextBatIdx&&k!==inn.strikerIdx&&k!==inn.nonStrikerIdx){
var e=batEntryFor(sub,inn.batters[k]),me0= -1;
inn.batters.forEach(function(b,i){if(b.player&&isPlayer(fm,b.player))me0=i;});
var meE=me0>=0?inn.batters[me0]:null;
inn.batters.splice(k,1);
inn.batters.splice(inn.nextBatIdx,0,e);

var me1=meE?inn.batters.indexOf(meE): -1;
if(meE&&me1!==me0&&me0>=inn.nextBatIdx){inn.batters.splice(me1,1);inn.batters.splice(me0,0,meE);}
}
inn.battingTeam=T;
}else if(bowlNow&&fresh){
var bw=inn.bowlers.filter(function(b){return b.player!==out;});
if(sub.bowl)bw.push({player:sub,name:sub.name,short:sub.short,type:sub.bowl,balls:0,runs:0,wickets:0,oversBowled:0,partial:false,maidens:0,wides:0,noballs:0});
inn.bowlers=bw;
inn.bowlingTeam=T;
inn.overBowlers=[];
planBowling(fm,inn);
inn.bowlers.forEach(function(b){b.partial=false;});
inn.bowlerIdx= -1;
inn.bowlerIdx=captainPick(fm,inn,0);
if(inn.bowlerIdx>=0)inn.bowlers[inn.bowlerIdx].partial=true;
inn.lastBowlerIdx= -1;
}
var ix= !live?fm.current+(fm.innings[fm.current]&&fm.innings[fm.current].status!=='in_progress'?1:0):fm.current;
var balls=live?inn.balls:0;
var entry={side:side,inId:sub.id,outId:out.id,inName:sub.name,outName:out.name,inShort:sub.short,outShort:out.short,
inn:ix,balls:balls,over:IRu().overLabel(balls),why:why||'manager',kind:kind,seen:false};
if(!balls)entry.brk=ix>0?'break':'start';
imp.used[side]=entry;
imp.log.push(entry);
return entry;
}



function impNudge(fm,inn,st,bw,nd){
var R=IRu();
if(!R|| !st|| !st.player||isPlayer(fm,st.player)||(bw&&isPlayer(fm,bw.player))||inn.mode==='superover')return nd;
var nsI=TC.Match.nonStriker(inn);
if(nsI&&nsI.player&&isPlayer(fm,nsI.player))return nd;
var f=inn.target!==null&&inn.target!==undefined?R.RULE.chase:1,o={};
if(nd)for(var k in nd)if(Object.prototype.hasOwnProperty.call(nd,k))o[k]=nd[k];
o.intentAdd=num(o.intentAdd,0)+R.RULE.intent*f;
o.power=num(o.power,1)*(1+R.RULE.power*f);
return o;
}
function impRnd(fm,side,n){return U.makeRng(mixSeed(fm.seed,IMPACT_SALT,(side==='A'?1:2)*10+n))();}

function impBreak(fm,inn0){
var imp=fm.impact,R=IRu();
if(!imp|| !R)return;
var first=inn0.battingSide;
if(imp.meSub&& !imp.used[imp.meSub.side])impMeIn(fm);
[first,other(first)].forEach(function(side){
if(imp.used[side]||imp.human===side||(imp.meSub&&imp.meSub.side===side))return;
var kind=side===first?'bowl':'bat';
var c=R.choose(kind,impRows(fm,side,fm.teams[side].players),impRows(fm,side,imp.bench[side]),{cap:imp.cap,rnd:impRnd(fm,side,1)});
if(c)impactApply(fm,side,c.inId,c.outId,'break');
});
}


function impMeIn(fm){
var imp=fm.impact,M=imp&&imp.meSub;
if(!M||imp.used[M.side])return null;
var T=fm.teams[M.side],me=null,xi= -1;
imp.bench[M.side].forEach(function(q){if(isPlayer(fm,q))me=q;});
T.players.forEach(function(q,i){if(q.id===M.xId)xi=i;});
if(!me)return null;
if(xi<0){var w= -1,wb=1e9;T.players.forEach(function(q,i){var b=IRu().batOf(q.ratings);if(i!==T.keeper&&b<wb){wb=b;w=i;}});xi=w;}
var x=T.players[xi],kp=T.players[T.keeper];
var rest=T.players.filter(function(q,i){return i!==xi;});
rest.splice(clamp(M.pos,0,rest.length),0,me);
T.players=rest;
impKeeperFix(T,kp);
imp.bench[M.side]=imp.bench[M.side].filter(function(q){return q!==me;});
me.impact=true;
var entry={side:M.side,inId:me.id,outId:x.id,inName:me.name,outName:x.name,inShort:me.short,outShort:x.short,
inn:1,balls:0,over:'0.0',why:'break',kind:M.role,me:true,brk:'break',seen:false};
imp.used[M.side]=entry;
imp.log.push(entry);
return entry;
}

function impWicket(fm,inn){
var imp=fm.impact,R=IRu(),side=inn.battingSide,C=R&&R.RULE.collapse;
if(!imp|| !R||imp.used[side]||imp.human===side||inn.status!=='in_progress')return;
if(imp.meSub&&imp.meSub.side===side)return;
if(inn.wickets<C.wickets||inn.balls>C.overs*6||inn.nextBatIdx>=inn.batters.length)return;
var rows=impRows(fm,side,fm.teams[side].players);
rows.forEach(function(r){var k= -1;inn.batters.forEach(function(b,i){if(b.player&&b.player.id===r.id)k=i;});r.can=k>=inn.nextBatIdx;});
var c=R.choose('bat',rows,impRows(fm,side,imp.bench[side]),{cap:imp.cap,rnd:impRnd(fm,side,2)});
if(c)impactApply(fm,side,c.inId,c.outId,'collapse');
}

function impactSuggest(fm,side){
var imp=fm&&fm.impact,R=IRu();
if(!imp|| !R|| !impWindow(fm,side).ok)return null;
var inn=currentInnings(fm),live=inn&&inn.status==='in_progress'&&(inn.balls||inn.deliveries);
var bowlNext=inn&&inn.status==='in_progress'?inn.bowlingSide===side:fm.innings[0]&&fm.innings[0].battingSide===side;
var rows=impRows(fm,side,fm.teams[side].players);
if(live)rows.forEach(function(r){var k= -1;inn.batters.forEach(function(b,i){if(b.player&&b.player.id===r.id)k=i;});r.can=k>=inn.nextBatIdx||(k>=0&& !!inn.batters[k].out);});
var bench=impRows(fm,side,imp.bench[side]),kind=bowlNext&& !live?'bowl':'bat';
var c=R.choose(kind,rows,bench,{cap:imp.cap});
if(c)return c;


if(kind==='bowl')return R.choose('bowl',rows,bench,{cap:imp.cap,margin: -1e9});
return R.choose('bowl',rows,bench,{cap:imp.cap,margin:0});
}

function impactLines(fm){
var imp=fm&&fm.impact,R=IRu();
if(!imp|| !R)return[];
return imp.log.map(function(e){
var t=fm.teams[e.side]||{};
var v={'in':String(e.inShort||e.inName).toUpperCase(),out:String(e.outShort||e.outName).toUpperCase(),over:e.over};
return{side:e.side,team:t.name||'',inName:e.inName,outName:e.outName,inShort:e.inShort,outShort:e.outShort,over:e.over,why:e.why,inn:e.inn,
brk:e.brk||null,text:R.fill(e.brk==='break'?R.WORDS.cardBreak:e.brk==='start'?R.WORDS.cardStart:R.WORDS.card,v)};
});
}

function desigSetup(fm,cfg){
var R=IRu(),c=cfg.desig;
if(!R|| !c||typeof c!=='object'||fm.so||isTest(fm)|| !R.designated({competition:cfg.competition,format:fm.format,g:cfg.g}))return;
var out={},any=false;
['A','B'].forEach(function(s){
var d=c[s],T=fm.teams[s];
if(!d|| !d.batRow|| !d.fieldRow)return;
var slot= -1;
T.players.forEach(function(q,i){if(String(q.id)===String(d.outId))slot=i;});
if(slot<0||slot===T.keeper||isPlayer(fm,T.players[slot]))return;
var two=impPrep([d.batRow,d.fieldRow],s);
if(two.length<2)return;
two.forEach(function(q){q.bowl=null;});
two[0].desig='bat';two[1].desig='field';
out[s]={slot:slot,outId:T.players[slot].id,outName:T.players[slot].name,bat:two[0],field:two[1]};
any=true;
});
if(any)fm.desig=out;
}
function desigSet(fm,side,batting){
var D=fm.desig&&fm.desig[side],T=fm.teams[side];
if(!D|| !T)return;
var q=batting?D.bat:D.field;
q.order=D.slot+1;
T.players[D.slot]=q;
}
function desigLines(fm){
var R=IRu(),out=[];
if(!fm|| !fm.desig|| !R)return out;
['A','B'].forEach(function(s){
var D=fm.desig[s];
if(!D)return;
out.push({side:s,team:(fm.teams[s]||{}).name||'',bat:D.bat.name,field:D.field.name,outName:D.outName,
text:R.fill(R.WORDS.desigCard,{bat:String(D.bat.short||D.bat.name).toUpperCase(),field:String(D.field.short||D.field.name).toUpperCase()})});
});
return out;
}





function qaImpact(fm,o){
o=o||{};
var R=IRu(),inn=fm&&fm.innings?fm.innings[0]:null;
if(!R|| !fm||fm.result||num(fm.balls,0)>0||fm.current!==0)return false;
var bench={},nation=function(T,os){(T.players||[]).forEach(function(q,i){if(!q.nation)q.nation=i<os?'AUS':'IND';});};
['A','B'].forEach(function(sd){
var T=fm.teams[sd],B=makeTeam({id:String(T.id||sd)+'-BENCH',level:fm.level||'franchise',strength:0.62,seed:U.hashString(String(T.id)+':bench')});
nation(T,3);nation(B,2);
var rows=B.players.map(function(q){var r=R.rowOf(q,{host:'IND'});r.pl=q;return r;});
bench[sd]=R.pickBench(rows,{cap:4,osInXi:3}).map(function(r){return r.pl;});
});
if(o.desig){
var d={};
['A','B'].forEach(function(sd){
var xi=fm.teams[sd].players.map(function(q){return R.rowOf(q,{host:'IND'});}),c=bench[sd].map(function(q){var r=R.rowOf(q,{host:'IND'});r.pl=q;return r;});
var x=R.desig(xi,c,{cap:3,margin:0});
if(!x)return;
var pick=function(id){var f=null;bench[sd].forEach(function(q){if(q.id===id)f=q;});return f;};
d[sd]={outId:x.outId,batRow:JSON.parse(JSON.stringify(pick(x.bat))),fieldRow:JSON.parse(JSON.stringify(pick(x.field)))};
});
fm.competition='bbf';
desigSetup(fm,{desig:d,competition:'bbf'});
}else{
fm.competition='tpl';
var pos= -1;
fm.teams.A.players.forEach(function(q,i){if(isPlayer(fm,q))pos=i;});
impSetup(fm,{competition:'tpl',impact:{cap:4,host:'IND',bench:{A:bench.A.map(function(q){return JSON.parse(JSON.stringify(q));}),B:bench.B.map(function(q){return JSON.parse(JSON.stringify(q));})},
protect:[],human:o.human||null,me:o.me?{role:o.me,pos:pos}:null},playerPosition:pos>=0?pos+1:undefined});
}
var fresh=startInnings(fm,0,fm.battingFirst,null);
if(inn&&typeof inn==='object'){
Object.keys(inn).forEach(function(k){if(!Object.prototype.hasOwnProperty.call(fresh,k))delete inn[k];});
Object.keys(fresh).forEach(function(k){inn[k]=fresh[k];});
fm.innings[0]=inn;
}else fm.innings[0]=fresh;
return!!(fm.impact||fm.desig);
}



function restore(o){
var fm=typeof o==='string'?JSON.parse(o):o;
if(!fm|| !fm.teams|| !fm.innings)return null;
var byId={A:{},B:{}};
['A','B'].forEach(function(s){
(fm.teams[s].players||[]).forEach(function(p){
byId[s][String(p.id)]=p;
p.bat=handOf(p.bat);p.arm=handOf(p.arm);
});
});
var test=isTest(fm);
if(test&&Array.isArray(fm.innings))while(fm.innings.length<4)fm.innings.push(null);
fm.innings.forEach(function(inn){
if(!inn)return;

if(test&&(inn.oversLimit===null||inn.oversLimit===undefined||inn.oversLimit==='Infinity'))inn.oversLimit=Infinity;
inn.battingTeam=fm.teams[inn.battingSide];
inn.bowlingTeam=fm.teams[inn.bowlingSide];
inn.batters.forEach(function(b){if(b.player)b.player=byId[inn.battingSide][String(b.player.id)]||b.player;});
inn.bowlers.forEach(function(b){if(b.player)b.player=byId[inn.bowlingSide][String(b.player.id)]||b.player;});
if(inn.focus&&inn.focus.charges===null)inn.focus.charges=Infinity;

if(!hasReviews(fm)&& !inn.drsOff){
inn.drsOff=true;
if(inn.drs&&typeof inn.drs==='object'){
inn.drs.on=false;inn.drs.max=0;
if(inn.drs.batting)inn.drs.batting.left=0;
if(inn.drs.fielding)inn.drs.fielding.left=0;
}
}
if(mendOrder(inn))fm.orderMended=(fm.orderMended|0)+1;
});
return fm;
}






function mendOrder(inn){
if(!inn||inn.status!=='in_progress'|| !Array.isArray(inn.batters)||inn.batters.length<2)return false;
var L=inn.batters,nb=Math.max(0,Math.min(L.length,inn.nextBatIdx|0));
var s=L[inn.strikerIdx]||null,n=L[inn.nonStrikerIdx]||null,batted=[],yet=[];
if(s&&s.out)s=null;
if(n&&(n.out||n===s))n=null;
L.forEach(function(b,i){if(!b)return;if(b===s||b===n||i<nb||b.out||b.balls>0)batted.push(b);else yet.push(b);});
var take=function(){
for(var i=0;i<batted.length;i++)if(!batted[i].out&&batted[i]!==s&&batted[i]!==n)return batted[i];
var y=yet.shift();
if(y)batted.push(y);
return y||null;
};
if(!s)s=take();
if(!n)n=take();
if(!s|| !n)return false;
var order=batted.concat(yet),si=order.indexOf(s),ni=order.indexOf(n);
if(order.length===L.length&&si===inn.strikerIdx&&ni===inn.nonStrikerIdx&&batted.length===inn.nextBatIdx&&
order.every(function(b,i){return b===L[i];}))return false;
L.splice.apply(L,[0,L.length].concat(order));
inn.strikerIdx=si;inn.nonStrikerIdx=ni;inn.nextBatIdx=batted.length;
return true;
}


function currentInnings(fm){return fm&&fm.innings?fm.innings[fm.current]||null:null;}
function striker(fm){var i=currentInnings(fm);return i?TC.Match.striker(i):null;}
function nonStriker(fm){var i=currentInnings(fm);return i?TC.Match.nonStriker(i):null;}
function currentBowler(fm){var i=currentInnings(fm);return i?TC.Match.currentBowler(i):null;}
function isOver(fm){return!fm|| !!fm.result;}
function isPlayerOnStrike(fm){var s=striker(fm);return!isOver(fm)&& !!s&&isPlayer(fm,s.player);}
function isPlayerBowling(fm){var b=currentBowler(fm);return!isOver(fm)&& !!b&&isPlayer(fm,b.player);}
function isPlayerBatting(fm){
if(isOver(fm))return false;
var s=striker(fm),n=nonStriker(fm);
return(!!s&&isPlayer(fm,s.player))||(!!n&&isPlayer(fm,n.player));
}

function hud(fm){
var inn=currentInnings(fm);
var h=TC.Match.hud(inn);
var first=fm.innings[0];
h.format=fm.format;
h.inningsNo=fm.current+1;
h.battingSide=inn.battingSide;
h.teamName=fm.teams[inn.battingSide].short;
h.bowlingTeamName=fm.teams[inn.bowlingSide].short;
h.firstInnings=fm.current===1?{runs:first.runs,wickets:first.wickets,oversText:U.formatOvers(first.balls)}:null;
h.playerOnStrike=isPlayerOnStrike(fm);
h.playerBowling=isPlayerBowling(fm);
h.result=fm.result?fm.result.text:null;
if(isTest(fm)){

h.test=inn.test||(fm.test?testState(fm,inn):null);
h.firstInnings=null;
h.innings=fm.innings.filter(function(x){return!!x;}).map(function(x){
return{inningsNo:x.inningsNo+1,side:x.battingSide,team:fm.teams[x.battingSide].short,runs:x.runs,wickets:x.wickets,
declared: !!x.declared,followOn: !!x.followOn,current:x===inn};
});
}
return h;
}


var PASS_EVENTS={won:0,lost:0,tied:0};
function applyBall(fm,br,meta){
var inn=currentInnings(fm);
if(!inn||fm.result||inn.status!=='in_progress')return{events:[]};
br=br||{};
var st=TC.Match.striker(inn),ns=TC.Match.nonStriker(inn),bw=TC.Match.currentBowler(inn);
var ballText=ballLabel(inn.balls);


if(br.boundary&&typeof br.ang==='number'&& !(st&&isPlayer(fm,st.player))&&TC.Fielding&&TC.Fielding.noteHit)TC.Fielding.noteHit(inn,br.ang);
var runsBefore=inn.runs,wBefore=inn.wickets;
var bowlerIdx=inn.bowlerIdx,overIdx=Math.floor(inn.balls/6);
var kBefore=inn.deliveries|0,bwWBefore=bw?bw.wickets|0:0;
var res=TC.Match.applyBall(inn,br);



if(fm.bowlMode&&TC.BowlMode&&typeof TC.BowlMode.settle==='function'){
try{TC.BowlMode.settle(fm,kBefore,br,inn.wickets>wBefore,!!bw&&(bw.wickets|0)>bwWBefore);}catch(eS){}
}
var events=res.events.filter(function(e){return!(e in PASS_EVENTS);});
var lb=inn.lastBall||{};
fm.balls++;
if(fm.impact&&fm.impact.xi0)fm.impact.xi0=null;
if(bw&&lb.legal&&inn.runs-runsBefore-(lb.byes||0)===0)bw.dots=(bw.dots||0)+1;
var outId=null;
if(inn.wickets>wBefore){
var d=br.dismissal||{};
var outE=d.how==='run_out'&&d.nonStriker?ns:st;
outId=outE&&outE.player?outE.player.id:null;
}
var entry={i:inn.inningsNo,ball:ballText,s:st&&st.player?st.player.id:null,b:bw&&bw.player?bw.player.id:null,
r:lb.runs||0,x:(lb.extras||0)+(lb.byes||0),t:lb.extrasType||(lb.byes?(br.byesType==='bye'?'bye':'legbye'):null),
w:inn.wickets>wBefore?(br.dismissal&&br.dismissal.how)||'out':null,out:outId,
sim: !!(meta&&meta.sim)};


if(fm.playerId!==null&&fm.playerId!==undefined){
if(br.wagon&&entry.s===fm.playerId){entry.a=br.wagon.a;entry.d=br.wagon.d;}
if(br.pitchAt&&entry.b===fm.playerId){entry.px=br.pitchAt.x;entry.pd=br.pitchAt.d;}
if(typeof br.lenTo==='number'&&entry.s===fm.playerId)entry.ln=br.lenTo;
}


if(fm.po&&fm.po.id&&fm.po.ix===fm.current&&entry.s!==null&&String(fm.po.pid)===String(entry.s))entry.po=fm.po.id;

var pch=br.playerChance;
if(pch){
var took= !!pch.caught&&inn.wickets>wBefore;
var pf=playerFieldOf(fm,inn);
pf.chances++;
if(took)pf.catches++;else pf.drops++;
pf.log.push({ball:ballText,caught:took,kind:pch.kind||null,difficulty:num(pch.difficulty,null),
quality:pch.quality||null,auto: !!pch.auto,rope: !!pch.rope,
batter:st?st.short:null,batterId:st&&st.player?st.player.id:null,runs:inn.runs-runsBefore});
entry.ch=took?'c':'d';
}


var pro=br.playerRunOut;
if(pro){
var roOut= !pro.made&&inn.wickets>wBefore;
if(pro.role==='batter')entry.dv=roOut?'o':'m';
else{
var pf2=playerFieldOf(fm,inn);
pf2.roChances=(pf2.roChances||0)+1;
if(roOut){pf2.runOuts=(pf2.runOuts||0)+1;if(pro.direct)pf2.directHits=(pf2.directHits||0)+1;}
(pf2.roLog||(pf2.roLog=[])).push({ball:ballText,runOut:roOut,role:pro.role,direct: !!pro.direct,auto: !!pro.auto,quality:pro.quality||null,
margin:pro.margin,end:pro.end||null,overthrows:pro.overthrows||0,runs:inn.runs-runsBefore});
entry.ro=roOut?'o':'m';
}
}

var pst=br.playerStump;
if(pst){
var stOut= !!pst.made&&inn.wickets>wBefore,pf3=playerFieldOf(fm,inn);
pf3.stChances=(pf3.stChances||0)+1;
if(stOut)pf3.stumpings=(pf3.stumpings||0)+1;else pf3.stMissed=(pf3.stMissed||0)+1;
(pf3.stLog||(pf3.stLog=[])).push({ball:ballText,made:stOut,auto: !!pst.auto,quality:pst.quality||null,deltaMs:isFinite(pst.deltaMs)?pst.deltaMs:null,
difficulty:num(pst.difficulty,null),batter:st?st.short:null,batterId:st&&st.player?st.player.id:null});
entry.st=stOut?'o':'m';
}
if(isTest(fm)){


var pid=fm.playerId;
if(!entry.sim||entry.ch||entry.ro||entry.dv||entry.st||entry.po||(pid!==null&&(entry.s===pid||entry.b===pid||entry.out===pid)))fm.log.push(entry);
else fm.logSkipped=(fm.logSkipped||0)+1;
return testAfterBall(fm,inn,events,bowlerIdx,overIdx,!!lb.legal);
}
fm.log.push(entry);
if(events.indexOf('over_complete')>=0){inn.overBowlers[overIdx]=bowlerIdx;liveSpell(fm,inn,bowlerIdx,overIdx);}

if(fm.rain&& !fm.rain.done&&events.indexOf('over_complete')>=0&&events.indexOf('innings_over')<0&&inn.status==='in_progress'&&
rainBreak(fm,inn,events)==='over')return{events:events};
if(events.indexOf('new_bowler')>=0){

inn.bowlers.forEach(function(b){b.partial=false;});
inn.bowlerIdx=bowlerIdx;
var next=captainPick(fm,inn,Math.floor(inn.balls/6));
inn.bowlerIdx=next;
inn.lastBowlerIdx=bowlerIdx;
if(next>=0)inn.bowlers[next].partial=true;
}

if(fm.impact&&inn.wickets>wBefore&&events.indexOf('innings_over')<0&&inn.status==='in_progress')impWicket(fm,inn);
if(events.indexOf('innings_over')>=0){
if(fm.current===0){
if(fm.impact)impBreak(fm,inn);
fm.innings[1]=startInnings(fm,1,other(inn.battingSide),fm.rain?rainSecond(fm,inn):inn.runs+1);
fm.current=1;
events.push('innings_break');
}else{
finishMatch(fm);
events.push('match_over');
}
}
return{events:events};
}


function playerFieldOf(fm,inn){
if(!inn.playerField){
var home=playerFieldPosition(fm);
inn.playerField={position:home?home.id:null,label:home?home.label:null,chances:0,catches:0,drops:0,log:[],
roChances:0,runOuts:0,directHits:0,roLog:[]};
}
return inn.playerField;
}


function plural(n,w){return n+' '+w+(n===1?'':'s');}
function finishMatch(fm){
var i1=fm.innings[0],i2=fm.innings[1];
var s1=i1.battingSide,s2=i2.battingSide;
var res,rv=rainRevised(fm);
if(i2.runs>=i2.target){
var wk=i2.wicketsLimit-i2.wickets,bl=(fm.soBalls||fm.overs*6)-i2.balls;
res={winner:s2,loser:s1,tied:false,margin:{wickets:wk,balls:bl},
text:fm.teams[s2].name+' won by '+plural(wk,'wicket')+(rv?' (revised target)':bl>0?' ('+plural(bl,'ball')+' left)':'')};
}else if(i2.runs===i2.target-1){
res={winner:null,loser:null,tied:true,margin:null,text:'Match tied'};




var soOn=(fm.knockout||fm.tieSO)&& !isTest(fm),rule=soRule(fm,rv),cb=soOn&& !fm.so&&rule==='wickets'?tieCount(fm):null;
if(soOn&&rule==='none'&& !fm.so){res.tieStands=true;res.tieBy='none';}
else if(cb){
res.winner=cb.w;res.loser=other(cb.w);res.tieBy=cb.by;
res.text='Match tied. '+fm.teams[cb.w].name+' '+cb.how;
}else if(soOn&&fm.so&&fm.so>=soMax(rule))res.text=soName(rule)+' tied';
else if(soOn&&(fm.soLive||fm.so)){
res.soDue=true;
res.text=fm.so?soName(rule)+' tied. Another '+soName(rule):'Match tied. A '+soName(rule)+' decides it';
}else if(soOn)soBook(fm,res,superOver(fm,rule));
}else{

var rm=rv?i2.target-1-i2.runs:i1.runs-i2.runs;
res={winner:s1,loser:s2,tied:false,margin:{runs:rm},text:fm.teams[s1].name+' won by '+plural(rm,'run')+(rv?' (revised target)':'')};
}
if(rv)res.rain=rv;
fm.result=res;
fm.status='complete';
fm.potm=playerOfTheMatch(fm);
}










function rainRevised(fm){
var R=fm&&fm.rain;
return R&&R.done&&R.last&&R.kind==='cut'&&R.lost>0?{lost:R.lost,o1:R.o1||R.full,o2:R.o2||R.full}:null;
}

function rainSecond(fm,inn){
var R=fm.rain,Rn=TC.Rain,N=fm.overs,M=Rn?Rn.MIN[fm.format]||1:1;
if(!Rn)return inn.runs+1;
if(!R.done&&R.inn===0){

var at=Math.max(1,R.at-Math.ceil(inn.balls/6));
R.inn=1;
R.at=R.kind==='wash'?Math.min(at,M-1):R.kind==='called'?Math.max(M,Math.min(at,N-1)):Math.min(at,N-2);
}
R.o1=R.o1||R.full;
R.o2=N;
R.r2=Math.round(Rn.res(fm.format,N*6,0)*10)/10;
R.g=Math.round(parRpo(fm,inn)*R.full);
return Rn.target(inn.runs,R.r1,R.r2,R.g);
}


function rainCut(fm,inn,n){
var maxO=TC.Rain.quota(fm.format,n),bw=inn.bowlers,left=n-Math.floor(inn.balls/6),room=0;
fm.overs=n;fm.maxOversPerBowler=maxO;inn.oversLimit=n;
bw.forEach(function(e){
e.quota=Math.max(num(e.oversBowled,0),Math.min(num(e.quota,maxO),maxO));
e.target=Math.min(num(e.target,0),e.quota);
room+=Math.max(0,e.quota-num(e.oversBowled,0));
});
var order=bw.slice().sort(function(a,b){return(b.skill||0)-(a.skill||0);}),guard=0;
while(room<left&&guard++ <200){
var grew=false;
for(var i=0;i<order.length&&room<left;i++){
var e=order[i];
if(e.isPlayer||e.quota>=maxO||(order[i].player&&order[i].player.noBowl))continue;
e.quota++;room++;grew=true;
}
if(!grew)break;
}
}

function rainBreak(fm,inn,events){
var R=fm.rain,Rn=TC.Rain;
if(!Rn||fm.current!==R.inn||inn.balls!==R.at*6||isTest(fm))return null;
var F=fm.format,M=Rn.MIN[F]||1,L=inn.oversLimit,k=R.at,w=inn.wickets,s1=fm.innings[0].runs;
R.done=true;
var x={kind:R.kind,inn:fm.current,at:k,w:w,runs:inn.runs,lost:0,overs:L,target:null,par:null,ended:false,seen:false};
if(R.kind==='cut'){
var lost=Math.min(R.lost,L-Math.max(M,fm.current===0?k:k+1));
if(lost<1){R.lost=0;return null;}
var n=L-lost,gone=Rn.res(F,(L-k)*6,w)-Rn.res(F,(n-k)*6,w);
R.lost=lost;x.lost=lost;x.overs=n;
rainCut(fm,inn,n);
if(fm.current===0){
R.r1=Math.round((100-gone)*10)/10;R.o1=n;
if(n<=k){
x.ended=true;
inn.status='complete';
if(inn.bowlerIdx>=0&&inn.bowlers[inn.bowlerIdx])inn.bowlers[inn.bowlerIdx].partial=false;
events.push('innings_over');
}
}else{
R.r2=Math.round((R.r2-gone)*10)/10;R.o2=n;
inn.target=Rn.target(s1,R.r1,R.r2,R.g);
x.target=inn.target;
if(inn.runs>=inn.target){
inn.status='won';
events.push('innings_over');
}
}
R.last=x;
events.push('rain');
return'break';
}
R.last=x;
events.push('rain');
var i2=fm.current===1?inn:null,s2=inn.battingSide,sF=inn.bowlingSide,res;
if(R.kind==='called'&&i2&&k>=M){

var par=Rn.parOf(s1,R.r1,R.r2-Rn.res(F,(L-k)*6,w),R.g);
x.par=par;
if(inn.runs>par){
var wk=inn.wicketsLimit-w;
res={winner:s2,loser:sF,tied:false,margin:{wickets:wk,balls:L*6-inn.balls},text:fm.teams[s2].name+' won by '+plural(wk,'wicket')+' (revised target)'};
inn.status='won';
}else if(inn.runs===par){

res={winner:null,loser:null,tied:true,margin:null,rainTie:true,text:'Match tied (revised target)'};
inn.status='tied';
}else{
var rm=par-inn.runs;
res={winner:sF,loser:s2,tied:false,margin:{runs:rm},text:fm.teams[sF].name+' won by '+plural(rm,'run')+' (revised target)'};
inn.status='lost';
}
res.rain={par:par,called:true,at:k};
fm.result=res;
fm.status='complete';
fm.potm=playerOfTheMatch(fm);
}else{

x.kind='wash';
inn.status='complete';
fm.result={winner:null,loser:null,tied:false,noResult:true,margin:null,rain:{wash:true,inn:fm.current,at:k},text:'No result: rain'};
fm.status='complete';
fm.potm=null;
}
if(inn.bowlerIdx>=0&&inn.bowlers[inn.bowlerIdx])inn.bowlers[inn.bowlerIdx].partial=false;
events.push('match_over');
return'over';
}




var SO_MAX=20;
var SO_ORD=['','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
function soHow(n,rule){return'the '+(n>1?(SO_ORD[n-1]||n+'th')+' ':'')+soName(rule);}


function soRule(fm,rained){
var k=fm.tie&&fm.tie.rule?fm.tie.rule:'until';
return k==='wickets'&&(rained===undefined?rainRevised(fm):rained)?'until':k;
}
function soName(rule){return rule==='five'?'Super Five':'Super Over';}
function soMax(rule){return rule==='once'?1:rule==='five'?2:SO_MAX;}

function tieCount(fm){
var C=TC.Comp,i1=fm.innings[0],i2=fm.innings[1];
if(!C||typeof C.countBack!=='function')return null;
var ov=function(inn){
var L=(inn.overLog||[]).slice(0,6).map(function(x){return x[0];});
while(L.length<6)L.push(inn.runs);
return L;
};
var x=C.countBack({wa:i1.wickets,wb:i2.wickets,oa:ov(i1),ob:ov(i2)});
return x?{w:x.w==='a'?i1.battingSide:i2.battingSide,by:x.by,how:C.howText(x)}:null;
}


function soBars(past){
var out={A:[],B:[]},bowl={A:null,B:null};
(past||[]).forEach(function(x,i){
['A','B'].forEach(function(s){
if(x&&x.out&&x.out[s])out[s]=out[s].concat(x.out[s]);
if(i===past.length-1&&x&&x.bowl)bowl[s]=x.bowl[s];
});
});
return{out:out,bowl:bowl};
}
function soSkill(p){var r=ratingsOf(p);return r.accuracy+r.variation;}


function soThree(players,barred){
var by=function(p,q){return batSkill(q.ratings)-batSkill(p.ratings);};
var ok=players.filter(function(p){return barred.indexOf(p.id)<0;}).sort(by);
return ok.length>=3?ok.slice(0,3):ok.concat(players.filter(function(p){return barred.indexOf(p.id)>=0;}).sort(by)).slice(0,3);
}

function soRow(a,b){
var row={first:a.battingSide,r:{first:{side:a.battingSide,runs:a.runs,wickets:a.wickets},second:{side:other(a.battingSide),runs:b?b.runs:0,wickets:b?b.wickets:0}},
out:{A:[],B:[]},bowl:{A:null,B:null}};
[a,b].forEach(function(inn){
if(!inn)return;
inn.batters.forEach(function(x){if(x.out&&x.player)row.out[inn.battingSide].push(x.player.id);});
inn.bowlers.forEach(function(x){if(x.player&&(x.balls>0||x.runs>0))row.bowl[other(inn.battingSide)]=x.player.id;});
});
return row;
}
function superOver(fm,rule){
var rounds=[],winner=null,past=(fm.soPast||[]).slice(),n0=past.length;
rule=rule||soRule(fm);
past.forEach(function(x){rounds.push(x.r);});
var first=n0?other(past[n0-1].first):fm.innings[1].battingSide;
for(var round=n0;round<soMax(rule)&& !winner;round++){
var bars=soBars(past),len=rule==='five'?5:6;
var a=soInnings(fm,first,null,round*2,bars,len),b=soInnings(fm,other(first),a.runs+1,round*2+1,bars,len);
var row=soRow(a,b);
past.push(row);
rounds.push(row.r);
if(b.runs>a.runs)winner=other(first);else if(b.runs<a.runs)winner=first;
first=other(first);
}
return soEndOf(fm,rule,rounds,winner);
}

function soEndOf(fm,rule,rounds,winner){
var last=rounds[rounds.length-1],how=soHow(rounds.length,rule),by=rule==='five'?'five':'so';
var nums=' ('+last.first.runs+'/'+last.first.wickets+' v '+last.second.runs+'/'+last.second.wickets+')';
if(!winner&&rule==='five'){winner=fm.tie&&fm.tie.top==='B'?'B':'A';by='table';}
else if(!winner&&rule==='once')return{winner:null,by:'so1',rounds:rounds,how:'',did:'',text:'The Super Over was tied too'+nums};
else if(!winner){
var bc={A:0,B:0};
fm.innings.forEach(function(inn){if(inn)bc[inn.battingSide]+=inn.stats.fours+inn.stats.sixes;});
winner=bc.A===bc.B?fm.innings[0].battingSide:(bc.A>bc.B?'A':'B');
how='the boundary count';
}
var did=by==='table'?'won as the side higher in the table':'won '+how;
return{winner:winner,by:by,rounds:rounds,how:how,did:did,text:fm.teams[winner].name+' '+did+nums};
}

function soBook(fm,r,so){
fm.superOver=so;
delete r.soDue;
r.tied=true;r.tieBy=so.by;
r.superOver=so.played?{text:so.text,played:true}:{text:so.text};
if(so.winner){
r.winner=so.winner;r.loser=other(so.winner);
r.text='Match tied. '+fm.teams[so.winner].name+' '+so.did;
}else{
r.winner=null;r.loser=null;r.tieStands=true;
r.text='Match tied. The Super Over was tied too';
}
return fm;
}








function soMatch(fm,n,prev){
if(!fm|| !fm.result|| !fm.result.soDue|| !fm.innings[1])return null;
var past=prev&&prev.length?prev:fm.soPast||[],bars=soBars(past),rule=soRule(fm);
n=n>0?n|0:past.length+1;
var lastFirst=past.length?past[past.length-1].first:null;
var batFirst=lastFirst?other(lastFirst):fm.innings[1].battingSide;
var pid=fm.playerId,role=fm.soLive||{bat:true,bowl:false},bar={bat:false,bowl:false};
var teams={},quotas={};
['A','B'].forEach(function(s){
var T=JSON.parse(JSON.stringify(fm.teams[s])),ps=T.players||[],mine=pid!==null&&ps.some(function(q){return q.id===pid;});
var keeperP=ps[T.keeper],three=soThree(ps,bars.out[s]);
if(mine){
var me=ps.filter(function(q){return q.id===pid;})[0],others=ps.filter(function(q){return q.id!==pid;});
bar.bat= !!role.bat&&bars.out[s].indexOf(pid)>=0;
bar.bowl= !!role.bowl&&bars.bowl[s]===pid;
role={bat: !!role.bat&& !bar.bat,bowl: !!role.bowl&& !bar.bowl};
three=soThree(others,bars.out[s]);
if(role.bat)three=[me].concat(three.slice(0,2));
}
var rest=ps.filter(function(q){return three.indexOf(q)<0;});
T.players=three.concat(rest);
T.players.forEach(function(q,k){q.order=k+1;});
T.keeper=Math.max(0,T.players.indexOf(keeperP));

var bowlers=T.players.filter(function(q){return(!!q.bowl||isBowlingRole(q.role))&&q.id!==bars.bowl[s];}).sort(function(p,q){return soSkill(q)-soSkill(p);});
var him=mine&&role.bowl?T.players.filter(function(q){return q.id===pid&&(!!q.bowl||isBowlingRole(q.role));})[0]:null;
var pick=him||bowlers[0]||T.players[10]||T.players[T.players.length-1];
T.players.forEach(function(q){if(q!==pick)quotas[q.id]=0;});
quotas[pick.id]=1;
teams[s]=T;
});
var so=create({format:fm.format,teamA:teams.A,teamB:teams.B,playerId:pid,battingFirst:batFirst,tossWinner:batFirst,
venue:fm.venue,venueName:fm.venueName,level:fm.level,competition:fm.competition,eventKey:fm.eventKey,
knockout:true,soLive:fm.soLive?role:null,quotas:quotas,playerOvers:role.bowl?1:0,playerForm:fm.playerForm,
tie:{rule:rule,name:fm.tie?fm.tie.name:'',top:fm.tie?fm.tie.top:'A'},soBalls:rule==='five'?5:0,
conditions:fm.conditions,event:fm.event,special:fm.special,playerMods:fm.playerMods,difficulty:fm.difficulty,
seed:mixSeed(fm.seed,500+n,0),so:n,soOf:fm.eventKey||'',cameras:fm.cams});
if(bar.bat||bar.bowl)so.soBar=bar;
so.toss.text=fm.teams[batFirst].name+' bat first in '+soHow(n,rule);
return so;
}


function soNote(fm,so){
if(!fm|| !fm.result|| !fm.result.soDue|| !so|| !so.innings|| !so.innings[0])return false;
var L=fm.soPast||(fm.soPast=[]);
if(so.so>0)L.length=Math.min(L.length,so.so-1);
L.push(soRow(so.innings[0],so.innings[1]));
return!!(so.result&&so.result.soDue)&&L.length<soMax(soRule(fm));
}


function soCard(fm,so){
var rule=soRule(fm),C=TC.Comp,n=so&&so.so?so.so:1,b=so&&so.soBar;
return{rule:rule,name:soName(rule),n:n,ord:n>1?SO_ORD[n-1]||n+'th':'',balls:rule==='five'?5:6,
line:C&&C.tieLine?C.tieLine(rule,fm.tie?fm.tie.name:''):'',
bar: !b?'':b.bat&&b.bowl?'You were out in an earlier one and bowled the last one, so you only field in this one.'
:b.bat?'You were out in an earlier one. You can\'t bat in this one.':'You bowled the last one. Someone else bowls this one.'};
}


function soApply(fm,list){
if(!fm|| !fm.result|| !Array.isArray(list)|| !list.length)return fm;
var last=list[list.length-1],w=last&&last.result?last.result.winner:null,rule=soRule(fm);
if(w!=='A'&&w!=='B'){if(!last|| !last.result||last.result.soDue)return fm;w=null;}
var rows=fm.soPast&&fm.soPast.length>=list.length?fm.soPast:list.map(function(s){return soRow(s.innings[0],s.innings[1]);});
var so=soEndOf(fm,rule,rows.map(function(x){return x.r;}),w);
so.played=true;
soBook(fm,fm.result,so);
delete fm.soPast;
fm.potm=playerOfTheMatch(fm);
return fm;
}

function soSettle(fm){
if(!fm|| !fm.result|| !fm.result.soDue|| !fm.innings[1])return fm;
soBook(fm,fm.result,superOver(fm));
delete fm.soPast;
fm.potm=playerOfTheMatch(fm);
return fm;
}
function soInnings(fm,side,target,salt,bars,len){
var bat=fm.teams[side],bowl=fm.teams[other(side)];
var batters=soThree(bat.players,bars?bars.out[side]:[]),off=bars?bars.bowl[other(side)]:null;
var bowlers=bowl.players.filter(function(p){return!!p.bowl&&(off===null||p.id!==off);}).sort(function(p,q){return soSkill(q)-soSkill(p);});
var soBat={id:bat.id,name:bat.name,short:bat.short,kit:bat.kit,keeper:bat.keeper,players:batters};
var inn=TC.Match.create({mode:'superover',overs:1,wickets:2,target:target===null?undefined:target,
battingTeam:soBat,bowlingTeam:bowl,rival:bowlers[0]||bowl.players[10],
seed:mixSeed(fm.seed,300+salt,0),onFireEnabled:false,drs:hasReviews(fm)});
if(target===null)inn.target=null;
if(len&&len<6)inn.oversLimit=len/6;
inn.battingSide=side;inn.bowlingSide=other(side);inn.inningsNo=2+salt;inn.format=fm.format;
var rng=U.makeRng(mixSeed(fm.seed,400+salt,0));
var guard=0;
while(inn.status==='in_progress'&&guard++ <40){
var ball=playBall(fm,inn,rng,{phase:'death',superOver:true});
TC.Match.applyBall(inn,ball.ballResult);
}
return inn;
}





function potmWhy(d,side){
var L=[],all=0;
function add(n,v,one,many){
if(!(v>0)|| !(n>0))return;
all+=v;L.push({v:v,i:L.length,t:many?n+' '+(n===1?one:many):one});
}

add(d.runs,d.runsV,'RUN','RUNS');
add(d.wkts,num0(d.wktsV)+Math.min(0,num0(d.tightV)),'WICKET','WICKETS');
if(d.balls>0&&d.given*6/d.balls<d.rate)add(1,d.tightV,'TIGHT BOWLING');
add(d.ct,d.ctV,'CATCH','CATCHES');add(d.st,d.stV,'STUMPING','STUMPINGS');add(d.ro,d.roV,'RUN OUT','RUN OUTS');
L.sort(function(a,b){return b.v-a.v||a.i-b.i;});
L=L.filter(function(x,i){return i<3&&(!i||x.v>=all*0.15);}).map(function(x){return x.t;});
if(!L.length)return'';
if(side)L.push(side==='won'?'ON THE WINNING SIDE':'EVEN IN A LOSS');
return whyText(L);
}

function whyText(L){
return['WHY: '+L[0]].concat(L.slice(1)).map(function(t){return t.length<26?t.replace(/ /g,'\u00a0'):t;}).join('\u00a0· ');
}
function num0(v){return typeof v==='number'&&isFinite(v)?v:0;}


function chaseWhy(bat,best,rows,won){
var t='',same;
if(!best)return'';
if(bat){
if(!(best.runs>0))return'';
same=rows.filter(function(b){return b&&b!==best&&b.runs===best.runs;});
t=(same.length?'JOINT MOST':'MOST')+' RUNS IN THE CHASE';
}else{
if(!(best.balls>0))return'';
same=rows.filter(function(b){return b&&b!==best&&b.balls>0&&b.wickets===best.wickets;});
if(best.wickets>0)t=(same.length?'JOINT MOST':'MOST')+' WICKETS IN THE CHASE';
else t=(same.some(function(b){return b.runs===best.runs;})?'JOINT FEWEST':'FEWEST')+' RUNS GIVEN AWAY IN THE CHASE';
}
return whyText(won?[t,'ON THE WINNING SIDE']:[t]);
}

function playerOfTheMatch(fm){
var score={},lines={},why={};

function note(side,p,k,n,v){
if(!p)return;
var w=why[side+'|'+p.id]||(why[side+'|'+p.id]={});
if(n!==null)w[k]=(w[k]||0)+n;
w[k+'V']=(w[k+'V']||0)+v;
}
function add(side,p,v,txt){
if(!p)return;
var k=side+'|'+p.id;
score[k]=(score[k]||0)+v;
if(txt)lines[k]=lines[k]?lines[k]+' & '+txt:txt;
}
var matchSR=0,mb=0,mr=0;
fm.innings.forEach(function(inn){if(inn){mr+=inn.runs;mb+=inn.balls;}});
matchSR=mb?mr*100/mb:100;
fm.innings.forEach(function(inn){
if(!inn)return;
var par=parRpo(fm,inn);
inn.batters.forEach(function(b){
if(!b.balls&& !b.out)return;
var sr=b.balls?b.runs*100/b.balls:0;
var v=b.runs*(1+clamp((sr-matchSR)/300,-0.3,0.4));
if(b.runs>=50)v+=8;
if(b.runs>=100)v+=15;
if(!b.out&&b.runs>=20&&inn.inningsNo===(isTest(fm)?3:1)&&fm.result&&fm.result.winner===inn.battingSide)v+=6;
add(inn.battingSide,b.player,v,b.runs+(b.out?'':'*')+' ('+b.balls+')');
note(inn.battingSide,b.player,'runs',b.runs,v);
});
inn.bowlers.forEach(function(w){
if(!w.balls)return;
var econ=w.runs*6/w.balls;
var v=w.wickets*22+(w.wickets>=3?8:0)+(w.wickets>=5?15:0)+
(w.balls>=12?(par-econ)*(w.balls/6)*(isTest(fm)?0.5:fm.format==='ODI'?1.2:2):0);
add(inn.bowlingSide,w.player,v,w.wickets+'-'+w.runs);
var wv=w.wickets*22+(w.wickets>=3?8:0)+(w.wickets>=5?15:0);
note(inn.bowlingSide,w.player,'wkts',w.wickets,wv);note(inn.bowlingSide,w.player,'tight',null,v-wv);
note(inn.bowlingSide,w.player,'balls',w.balls,0);note(inn.bowlingSide,w.player,'given',w.runs,0);
});
inn.batters.forEach(function(b){
var o=b.out;
if(!o|| !o.fielderId)return;
var fp=null;
fm.teams[inn.bowlingSide].players.forEach(function(p){if(p.id===o.fielderId)fp=p;});
if(fp)add(inn.bowlingSide,fp,o.how==='run_out'?8:5,null);
if(fp)note(inn.bowlingSide,fp,o.how==='run_out'?'ro':o.how==='stumped'?'st':'ct',1,o.how==='run_out'?8:5);
});
});
var win=fm.result&&fm.result.winner;
var best=null;
Object.keys(score).forEach(function(k){
var side=k.split('|')[0];
var v=score[k]*(win?(side===win?1.25:0.8):1);
if(!best||v>best.v)best={k:k,v:v,side:side};
});
if(!best)return null;
var id=best.k.slice(2),pl=null;
fm.teams[best.side].players.forEach(function(p){if(String(p.id)===id)pl=p;});
if(!pl)return null;
var wy=why[best.k]||{};
wy.rate=matchSR*6/100;
return{id:pl.id,side:best.side,name:pl.name,short:pl.short,line:lines[best.k]||'',score:Math.round(best.v),
why:potmWhy(wy,win?(best.side===win?'won':'lost'):'')};
}


function dismissalText(out){return TC.Match.dismissalText(out);}
function scorecard(fm){
var innings=fm.innings.filter(Boolean).map(function(inn){
var team=fm.teams[inn.battingSide];
var batting=[],dnb=[];
inn.batters.forEach(function(b,i){
var batted=b.balls>0|| !!b.out||(inn.status==='in_progress'&&(i===inn.strikerIdx||i===inn.nonStrikerIdx))||
(inn.status!=='in_progress'&&i<inn.nextBatIdx);
var p=b.player||{};
if(!batted){dnb.push({id:p.id,name:b.name,short:b.short,isPlayer:isPlayer(fm,p),sub: !!p.impact});return;}
batting.push({id:p.id,name:b.name,short:b.short,position:i+1,runs:b.runs,balls:b.balls,fours:b.fours,
sixes:b.sixes,sr:b.balls?r1(b.runs*100/b.balls):0,notOut: !b.out,how:dismissalText(b.out),
out:b.out?{how:b.out.how,bowlerId:b.out.bowlerId||null,fielderId:b.out.fielderId||null}:null,
isPlayer:isPlayer(fm,p),sub: !!p.impact,desig:p.desig||null,
atCrease:inn.status==='in_progress'&&(i===inn.strikerIdx||i===inn.nonStrikerIdx),
onStrike:inn.status==='in_progress'&&i===inn.strikerIdx});
});
var bowling=[];
inn.bowlers.forEach(function(w){
if(!w.balls&& !w.runs)return;
bowling.push({id:w.player.id,name:w.name,short:w.short,type:w.type,style:w.style,overs:U.formatOvers(w.balls),
balls:w.balls,maidens:w.maidens,runs:w.runs,wickets:w.wickets,econ:r1(w.runs*6/Math.max(1,w.balls)),
wides:w.wides,noballs:w.noballs,dots:w.dots||0,isPlayer:isPlayer(fm,w.player),sub: !!(w.player&&w.player.impact)});
});
var ex=inn.extrasDetail;
var extras={byes:ex.byes||0,legbyes:ex.legbyes||0,wides:ex.wides||0,noballs:ex.noballs||0,pen:ex.pen||0,total:inn.extras};
var allOut=inn.wickets>=inn.wicketsLimit;
var total={runs:inn.runs,wickets:inn.wickets,balls:inn.balls,overs:U.formatOvers(inn.balls),
rr:r1(U.runRate(inn.runs,inn.balls)),allOut:allOut,
text:inn.runs+(allOut?' all out':'/'+inn.wickets+(inn.declared?' dec':''))+' ('+U.formatOvers(inn.balls)+' ov)'};
if(inn.declared)total.declared=true;
var fow=inn.fallOfWickets.map(function(f){return{wicket:f.wicket,runs:f.runs,batter:f.batter,over:U.formatOvers(f.balls)};});
var pf=inn.playerField;

var sideInns=1;
if(isTest(fm))for(var q=0;q<inn.inningsNo;q++)if(fm.innings[q]&&fm.innings[q].battingSide===inn.battingSide)sideInns++;
return{inningsNo:inn.inningsNo+1,battingSide:inn.battingSide,bowlingSide:inn.bowlingSide,sideInnings:sideInns,
declared: !!inn.declared,followOn: !!inn.followOn,timeUp: !!inn.timeUp,
team:{id:team.id,name:team.name,short:team.short},batting:batting,didNotBat:dnb,bowling:bowling,
extras:extras,total:total,fow:fow,target:inn.target,

playerFielding:pf?{position:pf.position,label:pf.label,chances:pf.chances,catches:pf.catches,drops:pf.drops,
runOuts:pf.runOuts||0,directHits:pf.directHits||0}:null};
});
return{
format:fm.format,venue:fm.venue,toss:fm.toss,days:fm.days||null,
teams:{A:{id:fm.teams.A.id,name:fm.teams.A.name,short:fm.teams.A.short},
B:{id:fm.teams.B.id,name:fm.teams.B.name,short:fm.teams.B.short}},
innings:innings,result:fm.result,potm:fm.potm,superOver:fm.superOver,
impact:impactLines(fm),desig:desigLines(fm),
test:isTest(fm)&&fm.test?{days:fm.test.days,day:Math.min(fm.test.day,fm.test.days),followOn: !!fm.test.followOn,
drawn: !!(fm.result&&fm.result.drawn),breaks:(fm.test.breaks||[]).slice()}:null,
playerFielding:playerFielding(fm)
};
}

function playerFielding(fm){
var home=playerFieldPosition(fm);
var out={position:home?home.id:null,label:home?home.label:null,chances:0,catches:0,drops:0,pct:null,log:[],
roChances:0,runOuts:0,directHits:0,roLog:[]};
fm.innings.forEach(function(inn){
var pf=inn&&inn.playerField;
if(!pf)return;
out.chances+=pf.chances;out.catches+=pf.catches;out.drops+=pf.drops;
pf.log.forEach(function(e){out.log.push(U.shallowMerge({inn:inn.inningsNo},e));});

out.roChances+=pf.roChances||0;out.runOuts+=pf.runOuts||0;out.directHits+=pf.directHits||0;
(pf.roLog||[]).forEach(function(e){out.roLog.push(U.shallowMerge({inn:inn.inningsNo},e));});

if(pf.stChances){
out.stChances=(out.stChances||0)+pf.stChances;out.stumpings=(out.stumpings||0)+(pf.stumpings||0);
out.stMissed=(out.stMissed||0)+(pf.stMissed||0);
(pf.stLog||[]).forEach(function(e){(out.stLog||(out.stLog=[])).push(U.shallowMerge({inn:inn.inningsNo},e));});
}
});
if(out.chances)out.pct=Math.round(out.catches*100/out.chances);
return out;
}

function playerFigures(fm,playerId){
var id=playerId!==undefined?playerId:fm.playerId;
var out={batting:null,bowling:null,fielding:{catches:0,stumpings:0,runOuts:0,drops:0,chances:0,directHits:0},
simulated:{batBalls:0,bowlBalls:0},side:null,won:false,potm: !!(fm.potm&&fm.potm.id===id)};
if(isPlayerId(fm,id)){
var pfd=playerFielding(fm);
out.fielding.drops=pfd.drops;out.fielding.chances=pfd.chances;


out.fielding.directHits=pfd.directHits;
pfd.roLog.forEach(function(e){if(e.runOut&&e.role==='receiver')out.fielding.runOuts++;});
}
['A','B'].forEach(function(s){fm.teams[s].players.forEach(function(p){if(p.id===id)out.side=s;});});

out.battingInnings=[];
out.bowlingInnings=[];
fm.innings.forEach(function(inn){
if(!inn)return;
inn.batters.forEach(function(b,i){
if(b.player.id===id&&(b.balls>0||b.out||i<inn.nextBatIdx)){
out.batting={runs:b.runs,balls:b.balls,fours:b.fours,sixes:b.sixes,out: !!b.out,how:b.out?b.out.how:null,
text:dismissalText(b.out),position:i+1,format:fm.format,inningsNo:inn.inningsNo+1};
out.battingInnings.push(out.batting);
}
if(b.out&&b.out.fielderId===id&&inn.bowlingSide===out.side){
if(b.out.how==='caught'||b.out.how==='caught_behind')out.fielding.catches++;
else if(b.out.how==='stumped')out.fielding.stumpings++;
else if(b.out.how==='run_out')out.fielding.runOuts++;
}
});
inn.bowlers.forEach(function(w){
if(w.player.id===id&&(w.balls>0||w.runs>0)){
out.bowling={balls:w.balls,overs:U.formatOvers(w.balls),maidens:w.maidens,runs:w.runs,wickets:w.wickets,
wides:w.wides,noballs:w.noballs,dots:w.dots||0,inningsNo:inn.inningsNo+1};
out.bowlingInnings.push(out.bowling);
}
});
});

out.dives={made:0,out:0};
var mine=isPlayerId(fm,id);
fm.log.forEach(function(e){
if(mine&&e.dv){if(e.dv==='m')out.dives.made++;else out.dives.out++;}
if(!e.sim)return;
if(e.s===id)out.simulated.batBalls++;
if(e.b===id)out.simulated.bowlBalls++;
});
out.won= !!(fm.result&&fm.result.winner&&fm.result.winner===out.side);
out.drawn= !!(fm.result&&fm.result.drawn);
return out;
}





function playerIdle(fm,playerId){
var id=playerId!==undefined?playerId:fm&&fm.playerId;
if(!fm|| !fm.result||fm.result.soDue||fm.result.superOver||fm.superOver||id===null||id===undefined|| !isPlayerId(fm,id))return false;
var f=playerFigures(fm,id),d=f.fielding,pf=playerFielding(fm),i;
for(i=0;i<f.battingInnings.length;i++)if((f.battingInnings[i].balls|0)>0)return false;
if(f.bowlingInnings.length||f.simulated.batBalls||f.simulated.bowlBalls)return false;
if(d.catches||d.stumpings||d.runOuts||d.drops||d.chances||d.directHits||pf.roChances||f.dives.made||f.dives.out)return false;
return true;
}


function matchCtx(fm,innOverride,extra){
var inn=innOverride||currentInnings(fm);
var st=TC.Match.striker(inn),bw=TC.Match.currentBowler(inn);
var bpoC=bpoFmt(fm);
var overIdx=Math.floor(inn.balls/bpoC);
var ballsLeft=totalBallsFmt(fm,inn)-inn.balls;
var rn=inn.target!==null&&inn.target!==undefined?Math.max(0,inn.target-inn.runs):null;
var ctx={
format:fm.format,inningsNo:inn.inningsNo,overs:inn.oversLimit,overIndex:overIdx,ballInOver:inn.balls%bpoC,
phase:(extra&&extra.phase)||(fm.so?'death':phaseOf(fm,overIdx)),balls:inn.balls,ballsLeft:ballsLeft,runs:inn.runs,
wickets:inn.wickets,wicketsLeft:inn.wicketsLimit-inn.wickets,target:inn.target,runsNeeded:rn,
rrr:rn!==null&&ballsLeft>0?r1(rn*6/ballsLeft):null,crr:r1(U.runRate(inn.runs,inn.balls)),
parRpo:inn.mode==='superover'?FORMATS.T20.parRpo*1.4:parRpo(fm,inn),
batterBalls:st?st.balls:0,batterRuns:st?st.runs:0,
batterRatings:st&&st.player?st.player.ratings:null,batterForm:st&&st.player?formOf(st.player):50,
bowlerRatings:bw&&bw.player?bw.player.ratings:null,bowlerSpell:bw?(bw.spell||1):1,
partnership:inn.partnership?inn.partnership.runs:0,
freeHit: !!inn.freeHit,pressure:TC.Match.pressure(inn),superOver: !!(extra&&extra.superOver)|| !!fm.so,
eye:TC.Match.eyeInfo?TC.Match.eyeInfo(inn):null,
rival:fm.rival?rivalNow(fm,inn):null,
seed:fm.seed,
conditions:fm.conditions?liveConditions(fm,inn):null,

tour:fm.conditions?tourOf(fm,inn):null,
playerMods:fm.playerMods||null,
playerDifficulty:fm.difficulty||'normal'
};
if(isTest(fm)&&fm.test&& !ctx.superOver){


var bo=ballOversOf(inn),bl=testBallsLeft(fm);
ctx.phase=(extra&&extra.phase)||(bo<FORMATS.TEST.pp?'pp':'middle');
ctx.overs=null;
ctx.ballsLeft=bl;
ctx.rrr=rn!==null&&bl>0?r1(rn*6/bl):null;
ctx.test={ballOvers:bo,wear:wearOf(fm),day:fm.test.day,session:fm.test.session,lead:leadOf(fm,inn.battingSide)};
}
ctx.umpWide=TC.Rare&&typeof TC.Rare.wideK==='function'?TC.Rare.wideK(fm):1;
return ctx;
}





var TOUR={full:5,aiFam:2,pen:0.03,tilt:0.45};
var TOUR_AT={cond:null,fam:null};
function tourOf(fm,inn){
var cd=fm.conditions,Cd=TC.Conditions;
if(!cd|| !Cd||typeof Cd.family!=='function')return null;
if(TOUR_AT.cond!==cd){TOUR_AT.cond=cd;TOUR_AT.fam=Cd.family(cd);}
var F=TOUR_AT.fam;
if(!F)return null;
var t=inn&&fm.teams?fm.teams[inn.battingSide]:null;
var away= !!(cd.host&&t&&t.id!==undefined&&String(t.id)!==String(cd.host));
return{id:F.id,k:F.k,away:away,fam:typeof fm.playerFam==='number'?fm.playerFam:null};
}


var COND_AT={cond:null,inn: -1,over: -1,day: -1,wear: -1,live:null};
function liveConditions(fm,inn){
var cd=fm&&fm.conditions,Cd=TC.Conditions;
if(!cd||typeof cd!=='object'|| !Cd||typeof Cd.at!=='function'|| !inn)return null;
var test=isTest(fm)&& !!fm.test,day=test?num(fm.test.day,1):0,wear=test?Math.round(wearOf(fm)*20):0;
var ino=num(inn.inningsNo,0),over=Math.floor(num(inn.balls,0)/6),K=COND_AT;
if(K.cond===cd&&K.inn===ino&&K.over===over&&K.day===day&&K.wear===wear)return K.live;
var live=null;

var bo=test?ballOversOf(inn):fm.format==='ODI'?Math.floor(over/2):over;
try{
live=Cd.at(cd,{innings:ino,balls:over*6,oversLimit:inn.oversLimit,day:test?day:undefined,wear:test?wear/20:undefined,
dayFrac:test?clamp((num(fm.test.ballsToday,0)+num(fm.test.lost,0))/dayBalls(),0,1):undefined,ballOvers:bo});
}catch(e){live=null;}
K.cond=cd;K.inn=ino;K.over=over;K.day=day;K.wear=wear;K.live=live;
return live;
}

function intentFor(fm,innOverride,ctxIn){
var T=TUNING;
var inn=innOverride||currentInnings(fm);
var ctx=ctxIn||matchCtx(fm,inn);
if(ctx.superOver)return 0.95;
if(isTest(fm)&&fm.test)return testIntent(fm,inn);
var st=TC.Match.striker(inn);
var fmt=FORMATS[fm.format]?fm.format:'T20';
var F=FORMATS[fmt],curve=T.intentFirst[fmt];
var total=inn.oversLimit*6,prog=inn.balls/total;
var ppEnd=F.pp*6/total,deathStart=(inn.oversLimit-F.death)*6/total;
var base;
if(prog<ppEnd)base=curve[0];
else if(prog<deathStart)base=lerp(curve[1],curve[2],(prog-ppEnd)/Math.max(1e-6,deathStart-ppEnd));
else base=lerp(curve[3],curve[4],(prog-deathStart)/Math.max(1e-6,1-deathStart));

var parW=prog*(fmt==='ODI'?6.5:fmt==='T20'?6.5:6);
var excess=inn.wickets-parW;
base-=clamp(excess,-2,5)*T.wicketIntent*(1-0.6*clamp((prog-deathStart)/0.1,0,1));

if(ctx.runsNeeded!==null&&ctx.ballsLeft>0){
var ratio=(ctx.runsNeeded*6/ctx.ballsLeft)/Math.max(1,ctx.parRpo);
var chase=base+T.chaseK*(ratio-1);
if(ratio>1.6)chase+=0.1*(ratio-1.6);

if(ratio<1)chase=Math.max(chase,base-0.2,0.25);

var wl=ctx.wicketsLeft;
if(wl<=3&&ratio<1.3)chase-=0.06*(4-wl);
base=chase;
}
var skill=st&&st.player?batSkill(st.player.ratings):50;
if(st&&st.balls<8)base-=T.newBatIntent*(1-st.balls/8)*(prog<deathStart?1:0.3);
if(skill<T.tailSkill&&prog>=deathStart-0.1)base=Math.max(base,fmt==='ODI'?0.6:0.8);


if(st&&st.player&&typeof st.player.dash==='number'&&isFinite(st.player.dash))base+=clamp(st.player.dash,-0.5,0.5);
return r4(clamp(base,0.08,0.98));
}



function freshOf(inn){var w=inn.fallOfWickets,l=w&&w.length?w[w.length-1]:null;return l&&typeof l.balls==='number'?Math.max(0,inn.balls-l.balls):null;}
function planFor(fm,inn,ctx,type){
var Fi=TC.Fielding,t=isTest(fm)&& !!fm.test;
if(!Fi||typeof Fi.plan!=='function'|| !Fi.PLAN.on||ctx.superOver)return null;


if(isPlayerBowling(fm))return null;
var bw=TC.Match.currentBowler(inn),st=TC.Match.striker(inn),so= !!fm.so,spin=type==='spin';
var dir=spin&&bw&&bw.player?spinDirOf(bw.player.style,bw.player.arm)*(st&&st.player&&st.player.bat==='L'? -1:1):0;
var rate=ctx.runsNeeded!==null&&ctx.ballsLeft>0?ctx.runsNeeded*6/ctx.ballsLeft:null,F=FORMATS[fm.format]||FORMATS.T20;


var law=t?null:TC.Match.situation(inn).powerplay,ph=ctx.phase,ppOvers=F.pp;
if(law){if(law.id==='P1'){ph='pp';ppOvers=law.to/6;}else if(ph==='pp')ph='middle';}
return Fi.plan(inn,{
type:type,phase:so?'death':ph,so:so,test:t,odi:fm.format==='ODI',turn:dir<0?'in':dir>0?'away':null,
ratio:rate===null?null:rate/Math.max(1,ctx.parRpo),left:ctx.wicketsLeft,fresh:freshOf(inn),newer:Math.min(st?st.balls:99,TC.Match.nonStriker(inn)?TC.Match.nonStriker(inn).balls:99),
ppAt:ctx.overIndex/Math.max(1,ppOvers),
quick:t&&((rate!==null&&rate>4.2)||(inn.inningsNo===2&& !inn.followOn&& !!ctx.test&&ctx.test.lead>220))
});
}
function fieldPresetFor(fm,inn,ctx,type){
var phase=ctx.phase;
if(ctx.superOver)return'defensive';

var cpf=capPlan(fm,inn.bowlingSide),PR=TC.Fielding&&TC.Fielding.PRESETS;
if(cpf&&PR){
if(fm.capField&&fm.capField.inn===inn.inningsNo&&PR[fm.capField.preset])return fm.capField.preset;
var wantF=cpf.field?(isTest(fm)?cpf.field.test:cpf.field[phase==='pp'?'pp':phase==='death'?'death':'middle']):null;
if(wantF&&wantF!=='auto'&&PR[wantF])return wantF;
}
var pl=planFor(fm,inn,ctx,type);
if(pl)return pl.key;
if(isTest(fm)&&fm.test){


if(ctx.runsNeeded!==null&&ctx.ballsLeft>0&&ctx.runsNeeded*6/ctx.ballsLeft>4.2)return'defensive';
if(inn.inningsNo===2&& !inn.followOn&&ctx.test&&ctx.test.lead>220)return'defensive';
var Fi=TC.Fielding,tp=null;
if(Fi&&typeof Fi.presetFor==='function'){
try{tp=Fi.presetFor(null,{format:'TEST',phase:phase==='pp'||ctx.batterBalls<12||ctx.wicketsLeft<=3?'pp':'middle'});}catch(e){tp=null;}
}
if(tp&&Fi.PRESETS&&Fi.PRESETS[tp])return tp;
return phase==='pp'||ctx.batterBalls<12||ctx.wicketsLeft<=3?'attacking':'standard';
}
if(ctx.runsNeeded!==null&&ctx.ballsLeft>0){
var ratio=(ctx.runsNeeded*6/ctx.ballsLeft)/Math.max(1,ctx.parRpo);
if(ratio>1.35&&phase!=='pp')return'defensive';
if(ratio<0.6&&ctx.wicketsLeft<=4)return'attacking';
}
if(phase==='pp')return'attacking';
if(phase==='death')return'defensive';
if(ctx.batterBalls<3&&fm.format==='ODI')return'attacking';
return'standard';
}









var RIVAL={target:[0.34,0.3],intent:0.12,read:1.06,wary:0.1,feast:0.12};

var LEN_IX={yorker:0,full:1,good:2,short:3,bouncer:4};



function rivalNow(fm,inn){
var R=fm&&fm.rival,pid=fm?fm.playerId:null;
if(!R||pid===null||pid===undefined|| !inn)return null;
var st=TC.Match.striker(inn),bw=TC.Match.currentBowler(inn);
var sid=st&&st.player?st.player.id:null,bid=bw&&bw.player?bw.player.id:null;
var mode=bid===R.id&&sid===pid?'bowl':sid===R.id&&bid===pid?'bat':null;
if(!mode&&R.captain&&sid===pid&&bid!==null&&inn.bowlingTeam&&Array.isArray(inn.bowlingTeam.players)&&
inn.bowlingTeam.players.some(function(pl){return pl&&pl.id===R.id;}))mode='field';
return mode?{mode:mode,id:R.id,name:R.name,short:R.short,kind:R.kind,plan:R.plan||null}:null;
}


function rivalField(field,tweaks){
var P=TC.Fielding&&TC.Fielding.POSITIONS,S=C.POS.STRIKER;
if(!P)return field;
var out=field.map(function(f){
var c={id:f.id,label:f.label,x:f.x,z:f.z};
if(f.from)c.from=f.from;
if(f.up)c.up=true;
if(f.moved)c.moved=f.moved;
return c;
}),moved={};
out.preset=field.preset;
if(field.maxOut!==undefined)out.maxOut=field.maxOut;
if(field.powerplay!==undefined)out.powerplay=field.powerplay;
var ang=function(f){return U.fieldAngleDeg(f.x,f.z);};
var gap=function(a,b){var d=Math.abs(a-b)%360;return d>180?360-d:d;};

out.forEach(function(f,i){for(var w=0;w<2&&w<tweaks.length;w++)if(tweaks[w]&&tweaks[w].id===f.id)moved[i]=true;});
tweaks.slice(0,2).forEach(function(t){
if(!t|| !P[t.id]||out.some(function(f){return f.id===t.id;}))return;
var spot=P[t.id](),a=ang(spot),catcher= /slip|gully|shortLeg/.test(t.id),best= -1,bd=Infinity;
out.forEach(function(f,i){
if(moved[i]||(f.id==='slip'&& !catcher))return;
var d=gap(ang(f),a)+(U.dist2(f.x,f.z,S.x,S.z)>30===U.dist2(spot.x,spot.z,S.x,S.z)>30?0:25);
if(d<bd){bd=d;best=i;}
});
if(best<0)return;
moved[best]=true;
out[best]={id:spot.id,label:spot.label,x:spot.x,z:spot.z,rival:true};
});
return out;
}

function ropeDist(deg){
var d=U.dirFromAngleDeg(deg),S=C.POS.STRIKER,R=C.BOUNDARY_RADIUS;
var b=S.x*d.x+S.z*d.z,cc=S.x*S.x+S.z*S.z-R*R;
return-b+Math.sqrt(Math.max(0,b*b-cc));
}



function stampPlayerBall(fm,st,bw,br,traj,play,hit,d){
var pid=fm.playerId;
if(pid===null||pid===undefined|| !br)return;
if(bw&&bw.player&&bw.player.id===pid&&traj&&traj.bounce){
br.pitchAt={x:Math.round(traj.bounce.x*100)/100,d:Math.round((C.PITCH.STRIKER_STUMPS_Z-traj.bounce.z)*100)/100};
}


if(d&&st&&st.player&&st.player.id===pid&& !(bw&&bw.player&&bw.player.id===pid)&&LEN_IX[d.length]!==undefined)br.lenTo=LEN_IX[d.length];
if(st&&st.player&&st.player.id===pid&&hit&&br.runs>0&& !br.extrasType){
var end=br.boundary?(hit.boundary||hit.crowdLanding):((play&&play.collectPos)||hit.stop||hit.rest||hit.firstBounce);
if(end&&isFinite(end.x)&&isFinite(end.z)){
var a=U.fieldAngleDeg(end.x,end.z),S=C.POS.STRIKER;
br.wagon={a:r1(a),d:br.boundary?1:Math.round(clamp(U.dist2(S.x,S.z,end.x,end.z)/Math.max(1,ropeDist(a)),0.04,1)*100)/100};
}
}
}



function handFieldFor(fm,inn,type){
var H=fm.handField;
if(!H|| !inn||H.inn!==inn.inningsNo||H.side!==inn.bowlingSide|| !Array.isArray(H.f)||H.f.length!==9)return null;
var out=[];
for(var i=0;i<9;i++){
var f=H.f[i];
if(!f|| !isFinite(f.x)|| !isFinite(f.z))return null;
out.push({id:f.id,label:f.label,x:f.x,z:f.z});
}
out.preset='custom';
var pp=TC.Match.situation(inn).powerplay;
if(pp&&typeof pp.maxOut==='number'&&TC.Fielding&&typeof TC.Fielding.restrict==='function'){
out=TC.Fielding.restrict(out,pp.maxOut,type);
out.powerplay=pp.id||null;
}
out.custom=H.id||null;
return out;
}

function fieldFor(fm,bowlerType,innOverride,ctxIn,preset){
var inn=innOverride||currentInnings(fm);
var ctx=ctxIn||matchCtx(fm,inn);
var bw=TC.Match.currentBowler(inn);
var type=bowlerType||(bw?bw.type:'medium');



if(Array.isArray(preset))return preset;


if(!preset&&fm.handField){var hf=handFieldFor(fm,inn,type);if(hf)return hf;}
var pobj=preset&&typeof preset==='object'?preset:null;
if(pobj)preset=pobj.preset;
var sit=TC.Match.situation(inn);
var asked= !!(preset&&TC.Fielding.PRESETS&&TC.Fielding.PRESETS[preset]);
sit.preset=asked?preset:fieldPresetFor(fm,inn,ctx,type);
var field=TC.Fielding.fieldFor(type,sit);


var pl=asked|| /[^|]/.test(ownSig(fm,inn))?null:planFor(fm,inn,ctx,type);
if(pl&&pl.key===sit.preset){
field=TC.Fielding.coverAt(field,pl.covers);
field.planPhase=pl.phase;field.planMode=pl.mode;field.planWhy=pl.why;
}

var rv=ctx.rival&&(ctx.rival.mode==='bowl'||ctx.rival.mode==='field')&&ctx.rival.plan?ctx.rival.plan.field:null;

var cpt=capPlan(fm,inn.bowlingSide),tw=pobj?(Array.isArray(pobj.tweak)?pobj.tweak:null):cpt&&cpt.field&&Array.isArray(cpt.field.tweak)?cpt.field.tweak:null;
if(!rv&&tw&&tw.length){
field=rivalField(field,tw.map(function(id){return{id:id};}));
field.forEach(function(f){if(f.rival){delete f.rival;f.tweak=true;}});
if(sit.powerplay&&typeof sit.powerplay.maxOut==='number'&&typeof TC.Fielding.restrict==='function')field=TC.Fielding.restrict(field,sit.powerplay.maxOut,type);
}
if(rv&&rv.length){
field=rivalField(field,rv);

if(sit.powerplay&&typeof sit.powerplay.maxOut==='number'&&typeof TC.Fielding.restrict==='function'){
field=TC.Fielding.restrict(field,sit.powerplay.maxOut,type);
}
}
return placeCareerFielder(fm,inn,field);
}


function ownSig(fm,inn){
if(!fm|| !inn)return'';
var cf=fm.capField,cp=capPlan(fm,inn.bowlingSide),H=fm.handField,s='';
if(cf&&cf.inn===inn.inningsNo)s+=cf.preset||'';
if(cp&&cp.field&&Array.isArray(cp.field.tweak))s+='|'+cp.field.tweak.join(',');
if(H&&H.inn===inn.inningsNo&&H.side===inn.bowlingSide&&Array.isArray(H.f)){
var h=0;
for(var i=0;i<H.f.length;i++)if(H.f[i])h=(h*31+Math.round(H.f[i].x*10)*7+Math.round(H.f[i].z*10))|0;
s+='|'+(H.id||'')+':'+h;
}
return s;
}


function keepField(fm,want,innIn){
var inn=innIn||currentInnings(fm),Fi=TC.Fielding;
if(!inn|| !want|| !Fi||typeof Fi.keep!=='function')return want;
return Fi.keep(inn,want,{own:ownSig(fm,inn)});
}


function captainField(fm,bowlerType,o){
var inn=currentInnings(fm);
if(!inn)return null;
var want=fieldFor(fm,bowlerType,inn);
if(o&&o.hints&&TC.Fielding&&typeof TC.Fielding.adaptField==='function')want=TC.Fielding.adaptField(want,o.hints)||want;
return keepField(fm,want,inn);
}







var HOME={
ring:['point','cover','midwicket','midOff','midOn','squareLeg'],
deep:['deepMidwicket','deepCover','deepSquareLeg','longOn','longOff','deepPoint'],
fine:['thirdMan','fineLeg','deepSquareLeg','squareLeg','deepPoint','deepMidwicket']
};
var POS_LABEL={point:'Point',cover:'Cover',midwicket:'Midwicket',midOff:'Mid-off',midOn:'Mid-on',
squareLeg:'Square Leg',deepMidwicket:'Deep Midwicket',longOn:'Long-on',deepCover:'Deep Cover',
longOff:'Long-off',deepSquareLeg:'Deep Square Leg',deepPoint:'Deep Point',thirdMan:'Third Man',
fineLeg:'Fine Leg',slip:'Slip',gully:'Gully',keeper:'Wicketkeeper',bowler:'Bowler'};


function fieldHome(p,seed){
if(!p)return null;

if(p.isPlayer&&p.keeper)return{id:'keeper',label:POS_LABEL.keeper,zone:'keeper',line:'Keeping wicket · behind the stumps'};
var role=p.role||'batter';
var h=U.makeRng(mixSeed((seed>>>0)||1,500,U.hashString(String(p.id))));
var a=h(),b=h(),zone;
if(role==='pace'||role==='spin')zone='fine';
else if(role==='allrounder_pace')zone=a<0.5?'deep':a<0.78?'fine':'ring';
else if(role==='allrounder_spin')zone=a<0.55?'ring':'deep';
else zone=a<0.5?'ring':'deep';
var id=zone==='fine'?(TUNING.fineLegSwap?(b<0.55?'fineLeg':'thirdMan'):'deepSquareLeg'):HOME[zone][Math.floor(b*3)];
var label=POS_LABEL[id]||id;
var line=zone==='fine'?(TUNING.fineLegSwap?label+' · third man at the death':'Deep square leg · third man at the death'):
label+(zone==='ring'?' · in the ring':' · in the deep');
return{id:id,label:label,zone:zone,line:line};
}


function careerFielder(fm,inn){
var ps=inn&&inn.bowlingTeam&&inn.bowlingTeam.players,p=null;
if(!ps)return null;
for(var i=0;i<ps.length&& !p;i++)if(isPlayer(fm,ps[i]))p=ps[i];
if(!p)return null;
var bw=TC.Match.currentBowler(inn);
if(bw&&bw.player===p)return{p:p,idx: -2};
if(TC.Match.keeperPlayer(inn)===p)return{p:p,idx: -1};
var k=TC.Match.fieldingPlayers(inn).indexOf(p);
return k>=0?{p:p,idx:k}:null;
}
function posIndex(field,id){
for(var i=0;i<field.length;i++)if(field[i].id===id)return i;
return-1;
}

var SPOT_KEYS=['id','label','x','z','from','up','moved','rival'];
function placeCareerFielder(fm,inn,field){
var me=field&&field.length?careerFielder(fm,inn):null;
if(!me||me.idx<0||me.idx>=field.length)return field;
var home=fieldHome(me.p,fm.seed),j= -1,w;
var order=home.zone==='fine'?HOME.fine:[home.id].concat(HOME[home.zone],home.zone==='ring'?HOME.deep:HOME.ring);

if(home.zone==='fine'){j=posIndex(field,'thirdMan');if(j<0)j=posIndex(field,'fineLeg');}
if(j<0&&home.zone==='fine'&&TUNING.fineLegSwap){
var v=posIndex(field,'deepSquareLeg');
if(v<0)v=posIndex(field,'squareLeg');
if(v>=0&&TC.Fielding.POSITIONS&&TC.Fielding.POSITIONS.fineLeg){
var fl=TC.Fielding.POSITIONS.fineLeg();
field[v].id=fl.id;field[v].label=fl.label;field[v].x=fl.x;field[v].z=fl.z;
j=v;
}
}
for(w=0;w<order.length&&j<0;w++)j=posIndex(field,order[w]);
for(w=0;w<HOME.deep.length&&j<0;w++)j=posIndex(field,HOME.deep[w]);
if(j<0||j===me.idx)return field;
var a=field[j],b=field[me.idx];
for(var s=0;s<SPOT_KEYS.length;s++){
var k=SPOT_KEYS[s],t=a[k];
if(b[k]===undefined)delete a[k];else a[k]=b[k];
if(t===undefined)delete b[k];else b[k]=t;
}
return field;
}

function playerFieldPosition(fm){
var p=null;
['A','B'].forEach(function(s){(fm.teams[s].players||[]).forEach(function(q){if(!p&&isPlayer(fm,q))p=q;});});
return p?fieldHome(p,fm.seed):null;
}


function fielderIdFor(inn,who){
if(!who)return null;
var idx=typeof who==='number'?who:who.index;
var p=null;
if(idx=== -2){var b=TC.Match.currentBowler(inn);p=b?b.player:null;}
else if(idx=== -1)p=TC.Match.keeperPlayer(inn);
else p=TC.Match.fieldingPlayers(inn)[idx]||null;
return p&&p.id!==undefined?p.id:null;
}
function catchMulFor(inn){
var ps=TC.Match.fieldingPlayers(inn),s=0;
ps.forEach(function(p){s+=num(p.ratings&&p.ratings.catching,50);});
var avg=ps.length?s/ps.length:50;
return clamp(0.7+avg*0.005,0.8,1.15);
}


function aiEye(e){
if(!e||typeof e.level!=='number')return undefined;
var k=TUNING.eyeEngine;
if(!(k>0))return undefined;
function mix(v){return 1+(num(v,1)-1)*k;}
return{value:e.value,level:e.level,label:e.label,timingMul:r4(mix(e.timingMul)),powerMul:r4(mix(e.powerMul)),
edgeMul:r4(mix(e.edgeMul)),loftRisk:r4(num(e.loftRisk,0)*k)};
}



function recRng(rng){
var vals=[];
function r(){var v=rnd(rng);vals.push(v);return v;}
r.vals=vals;
return r;
}

function scriptRng(vals,seed){
var i=0,side=U.makeRng(seed);
return function(){return i<vals.length?vals[i++]:side();};
}
function xyz(v){return{x:r4(v.x),y:r4(v.y),z:r4(v.z)};}


function catchWinFor(fm){
var D=C.DIFFICULTY,id=TC.Diff?TC.Diff.norm(fm&&fm.difficulty):'normal',row=D&&D[id];
return r4(clamp(num(row&&row.catchWin,1),0.8,1.6));
}






function catchChanceFor(fm,inn,me,ci,d,contact,play,ctx){
var cb=play.catchBy,how=null;
if(play.result==='caught'&&cb&&cb.index===me.idx)how='caught';
else if(play.dropped&&cb&&cb.index===me.idx)how='dropped';
else if(play.fellShort&&play.chaser&&play.chaser.index===me.idx)how='short';
if(!how)return null;
var vals=ci.pin.rng.vals,n=vals.length;
var at=how==='caught'?n-1:how==='dropped'?n-4:n-2;
if(at<0)return null;
var seed=mixSeed(fm.seed,700+inn.inningsNo,inn.deliveries);
function replay(tail){
return TC.Fielding.resolvePlay(U.shallowMerge({},ci.pin,{rng:scriptRng(vals.slice(0,at).concat(tail),seed)}));
}
var cp=how==='caught'?play:replay([0]);
var dp=how==='dropped'?play:replay([0.999999,0]);
if(cp.result!=='caught'|| !cp.catchBy||cp.catchBy.index!==me.idx|| !dp.dropped)return null;
var Ma=TC.Match,S=C.POS.STRIKER,hit=ci.hit,T=TUNING;
var chs=cp.chaser||{},tC=num(cp.catchT,1);
var pc=hit.sample(tC,{}),pa=hit.sample(Math.max(0,tC-0.04),{});
var from=chs.from||{x:pc.x,z:pc.z},to=chs.to||{x:pc.x,z:pc.z};
var speed=Math.sqrt((pc.x-pa.x)*(pc.x-pa.x)+(pc.y-pa.y)*(pc.y-pa.y)+(pc.z-pa.z)*(pc.z-pa.z))/Math.max(0.005,Math.min(0.04,tC));
var run=U.dist2(from.x,from.z,to.x,to.z);
var dive=chs.action==='dive_catch',boundary= !!cp.boundaryCatch;
var kind=boundary?'boundary':dive?'dive':run>T.runKind?'running':'regular';

var fx=S.x-from.x,fz=S.z-from.z,fl=Math.sqrt(fx*fx+fz*fz)||1;
var lat=((pc.x-from.x)* -fz+(pc.z-from.z)*fx)/fl;
var side=kind==='regular'?null:lat>=0?'R':'L';
var apexY=hit.apex?hit.apex.y:pc.y;
var diff=0.1+clamp((speed-14)*0.02,0,0.28)+(dive?0.24:0)+clamp((run-3)*0.022,0,0.3)+
(pc.y<0.55?0.1:0)+(pc.y>2.3?0.12:0)+(apexY>26?0.06:0)+(boundary?0.1:0)+
(me.idx=== -1? -0.06:me.idx=== -2?0.08:0);

var pr=(ctx.pressure?0.45:0)+(fm.knockout?0.3:0)+(ctx.phase==='death'?0.15:0);
if(ctx.runsNeeded!==null&&ctx.ballsLeft>0&&ctx.ballsLeft<=36){
var rq=ctx.runsNeeded*6/ctx.ballsLeft/Math.max(1,ctx.parRpo);
if(rq>0.75&&rq<1.6)pr+=0.15;
}
var fname=me.p.short||shortOf(me.p.name);
var brC=Ma.ballResultFor(d,contact,cp,fname);
if(brC.dismissal)brC.dismissal.fielderId=me.p.id;
var brD=Ma.ballResultFor(d,contact,dp,null);
if(Ma.calloutFor){brC.callout=Ma.calloutFor(brC);brD.callout=Ma.calloutFor(brD);}
var st=Ma.striker(inn),bw=Ma.currentBowler(inn);
var pos=me.idx=== -1?'keeper':me.idx=== -2?'bowler':(ci.pin.fielders[me.idx]||{}).id||null;
var dx=pc.x-hit.launch.pos.x,dz=pc.z-hit.launch.pos.z,dl=Math.sqrt(dx*dx+dz*dz)||1;
var chOut={
toPlayer:true,kind:kind,side:side,difficulty:r4(clamp(diff,0.05,0.95)),pressure:r4(clamp(pr,0,1)),
catching:ratingsOf(me.p).catching,engine:how,
catchWin:catchWinFor(fm),
fielder:{id:me.p.id,name:me.p.name,short:fname,index:me.idx,position:pos,label:POS_LABEL[pos]||pos},
batter:st?{id:st.player.id,short:st.short,bat:st.player.bat==='L'?'L':'R'}:null,
bowler:bw?{id:bw.player.id,short:bw.short,arm:bw.player.arm==='L'?'L':'R'}:null,
at:{inn:inn.inningsNo,deliveries:inn.deliveries,ball:ballLabel(inn.balls)},


ball:{launch:{pos:xyz(hit.launch.pos),vel:xyz(hit.launch.vel)},catchT:r4(tC),catch:xyz(pc),
from:{x:r4(from.x),z:r4(from.z)},to:{x:r4(to.x),z:r4(to.z)},run:r1(run),speed:r1(speed),
apexY:r4(apexY),apexT:hit.apex?r4(hit.apex.t):null,boundary:boundary,dive:dive,
dir:{x:r4(dx/dl),z:r4(dz/dl)}},
outcomes:{caught:{ballResult:brC,play:cp},dropped:{ballResult:brD,play:dp}}
};

if(me.idx=== -1&&TC.Keeper&&typeof TC.Keeper.catchFor==='function')TC.Keeper.catchFor(chOut,fm,inn);
return chOut;
}









function runOutChanceFor(fm,inn,me,d,play,br,ro,ctx){
var Ma=TC.Match,st=Ma.striker(inn),ns=Ma.nonStriker(inn),bw=Ma.currentBowler(inn);
var atRisk=ro.dm.nonStriker?ns:st,partner=ro.dm.nonStriker?st:ns,role=null,ch=play.chaser||null;
if(atRisk&&atRisk.player&&isPlayer(fm,atRisk.player))role='batter';
else if(me&&ch&&ch.index===me.idx)role='chaser';
else if(me&&((ro.toEnd==='bowler'&&me.idx=== -2)||(ro.toEnd==='striker'&&me.idx=== -1)))role='receiver';
if(!role)return null;
var brMade=JSON.parse(JSON.stringify(br)),brOut=JSON.parse(JSON.stringify(br));
brMade.dismissal=null;brMade.runs=ro.n+1;
brOut.dismissal=U.shallowMerge({},ro.dm);brOut.runs=ro.n;
if(Ma.calloutFor){brMade.callout=Ma.calloutFor(brMade);brOut.callout=Ma.calloutFor(brOut);}
var meP=role==='batter'?atRisk.player:me.p,rr=ratingsOf(meP);
var thr=ch?{index:ch.index,id:fielderIdFor(inn,ch),short:Ma.fielderNameFor(inn,ch)}:null;
var rcv=ro.toEnd==='bowler'?(bw?{index: -2,id:bw.player.id,short:bw.short}:null)
:(Ma.keeperPlayer(inn)?{index: -1,id:Ma.keeperPlayer(inn).id,short:shortOf(Ma.keeperPlayer(inn).name)}:null);
var pr=(ctx.pressure?0.45:0)+(fm.knockout?0.3:0)+(ctx.phase==='death'?0.15:0);
var th=play.throw||null,cp=play.collectPos||null;

var kRole=role==='receiver'&&me&&me.idx=== -1&&meP.ratings&&typeof meP.ratings.keeping==='number';
var roOut={
toPlayer:true,kind:'runout',role:role,engine:ro.made?'made':'out',
deficit:r4(ro.deficit),pSafe:r4(ro.pSafe),n:ro.n,toEnd:ro.toEnd,nonStriker: !!ro.dm.nonStriker,direct: !th,
pressure:r4(clamp(pr,0,1)),rating:role==='batter'?rr.timing:rr.catching,
me:{id:meP.id,short:meP.short||shortOf(meP.name),index:role==='batter'?null:me.idx},
thrower:thr,receiver:rcv,
batter:atRisk?{id:atRisk.player.id,short:atRisk.short,striker: !ro.dm.nonStriker}:null,
partner:partner?{id:partner.player.id,short:partner.short}:null,
bowler:bw?{id:bw.player.id,short:bw.short}:null,
at:{inn:inn.inningsNo,deliveries:inn.deliveries,ball:ballLabel(inn.balls)},
scene:{collectT:isFinite(play.collectT)?r4(play.collectT):null,collectPos:cp?{x:r4(cp.x),z:r4(cp.z)}:null,
tBack:r4(ro.tBack),throw:th?{from:xyz(th.from),to:xyz(th.to),startT:r4(th.startT),arriveT:r4(th.arriveT),toEnd:th.toEnd}:null,
runTimes:(play.runTimes||[]).map(function(t){return{startT:r4(t.startT),endT:r4(t.endT)};}),endT:r4(num(play.endT,0))},
outcomes:{made:{ballResult:brMade},out:{ballResult:brOut}}
};
if(kRole){roOut.rating=Math.round(clamp(meP.ratings.keeping,0,99));roOut.keeper=true;if(TC.Keeper)roOut.keepWin=TC.Keeper.diffScale(fm.difficulty);}

if(role!=='batter'&&TC.Nicknames){var nkT=TC.Nicknames.handK(meP,'throw');if(nkT!==1)roOut.keepWin=r4(num(roOut.keepWin,1)*nkT);}
return roOut;
}



var KN_OVER={inn:null,over: -1,at:[]};
function knuckleSeen(inn,d){
var over=Math.floor(num(inn.balls,0)/6),at=num(inn.deliveries,0),K=KN_OVER,n=0,i;
if(K.inn!==inn||K.over!==over){K.inn=inn;K.over=over;K.at=[];}
for(i=0;i<K.at.length;i++)if(K.at[i]<at)n++;
if(K.at.indexOf(at)<0)K.at.push(at);
return n;
}

function playBall(fm,inn,rng,extra){
var Ph=TC.Physics,Sh=TC.Shots,Fi=TC.Fielding,Ma=TC.Match,T=TUNING;
var st=Ma.striker(inn),bw=Ma.currentBowler(inn);


var batNd=extra&&extra.bat?extra.bat:fm.po&&TC.ProPartner?TC.ProPartner.nudge(fm,inn,st):null;


if(fm.home&&TC.SmallRules&&typeof TC.SmallRules.homeNudge==='function')batNd=TC.SmallRules.mergeNudge(batNd,TC.SmallRules.homeNudge(fm,inn,st,bw,extra));
if(fm.impact)batNd=impNudge(fm,inn,st,bw,batNd);

var ctx=extra&&extra.ctx?extra.ctx:matchCtx(fm,inn,extra);


var d=extra&&extra.delivery?extra.delivery:null;
var plan=d?{type:d.bowlerType,plan:d.plan||'stock',quality:d.quality,player:true}:aiBowl({bowler:bw.player,matchCtx:ctx,rng:rng});
if(!d&&isTest(fm)&&fm.test&& !(extra&&extra.superOver))testBallPlan(fm,inn,plan);

if(!d&&bw&&typeof Ph.rules==='function'&&Ph.rules()&&isPlayer(fm,bw.player))plan.opts=U.shallowMerge({},plan.opts||{},{mine:true});
if(!d)d=makeDelivery(plan,rng);
if(d.variation==='knuckle')d.knuckleSeen=knuckleSeen(inn,d);


if(extra&&extra.prepare&&TC.Game&&typeof TC.Game.prepareDelivery==='function')TC.Game.prepareDelivery(d);
var traj=Ph.simulateDelivery(d);
var intent=intentFor(fm,inn,ctx);





var CR=typeof Ph.rules==='function'?Ph.rules():null,cAll= !!(CR&&CR.who==='all');
var hisBall= !!(CR&&(cAll||(bw&&isPlayer(fm,bw.player)))),hisBat= !!(CR&&(cAll||(st&&isPlayer(fm,st.player))));
var aiPerf=cAll&&CR.perfect>0&&CR.perfect!==1&& !(st&&isPlayer(fm,st.player))?Math.max(0.25,Math.min(3,CR.perfect)):0;
var cwk=CR?(hisBall&&CR.wkt>=0?CR.wkt:1)*(hisBat&&CR.mywkt>=0?CR.mywkt:1):1;
if(hisBall&&CR.aggro>=0&&CR.aggro!==1)intent=clamp(intent*CR.aggro,0,1);




var field=extra&&extra.field?fieldFor(fm,d.bowlerType,inn,ctx,extra.field):keepField(fm,fieldFor(fm,d.bowlerType,inn,ctx,null),inn);
var fread= !(extra&&extra.duel)&&typeof Fi.fieldIntent==='function'?Fi.fieldIntent(field):null;


var choice=extra&&extra.choice?extra.choice:
aiBat({delivery:d,traj:traj,batter:st.player,intent:intent,matchCtx:ctx,rng:rng,
duel:extra&&extra.duel?extra.duel:null,field:fread,nudge:batNd});
var mods=choice.mods;
if(aiPerf)mods=U.shallowMerge({},mods,{cheatPerfect:aiPerf});



if(cwk<1)mods=U.shallowMerge({},mods,{cheatWk:cwk});
var rolls=cwk>1?1+Math.floor(cwk-1)+(rnd(rng)<(cwk-1)%1?1:0):1;
var freeHit= !!inn.freeHit;

var me=extra&&extra.superOver?null:careerFielder(fm,inn);
var contact,play,fielders,fname,fid,hitRef,ci,br;
for(var roll=0;roll<rolls;roll++){
if(roll>0&& !(extra&&extra.choice)){
choice=aiBat({delivery:d,traj:traj,batter:st.player,intent:intent,matchCtx:ctx,rng:rng,
duel:extra&&extra.duel?extra.duel:null,field:fread,nudge:batNd});
mods=choice.mods;
if(aiPerf)mods=U.shallowMerge({},mods,{cheatPerfect:aiPerf});
}
var cin={delivery:d,traj:traj,shot:choice.shot,lofted:choice.lofted,deltaMs:choice.deltaMs,
difficultyId:'normal',rng:rng,freeHit:freeHit,mods:mods,pressure:ctx.pressure,eye:aiEye(ctx.eye)};

if(choice.adv&&TC.BatAdv&&typeof TC.BatAdv.resolve==='function'){

contact=TC.BatAdv.resolve(cin,choice.adv);
if(contact)contact.aiShot=choice.cheeky||null;
}else contact=Sh.resolveContact(cin);
play=null;fielders=null;fname=null;fid=null;hitRef=null;ci=null;
if(contact.connected&&contact.launch){
var hit=Ph.simulateHit(contact.launch);
hitRef=hit;
fielders=field;


var fk=extra&&extra.fieldK?extra.fieldK:null,cmul=mods.catchMul*catchMulFor(inn);
if(fk&&typeof fk.catchMul==='number')cmul*=fk.catchMul;
var fmods=U.shallowMerge({},mods,{catchMul:r4(clamp(cmul,0.3,1.5))});
if(fk&&typeof fk.skill==='number'&&fk.skill!==1)fmods.skillMul=fk.skill;
var pin={hit:hit,contact:contact,fielders:fielders,keeper:Fi.keeperPos(d.bowlerType),bowlerPos:Fi.DEFAULT_BOWLER_POS,
difficultyId:'normal',rng:me?recRng(rng):rng,freeHit:freeHit,mods:fmods,format:fm.format};
play=Fi.resolvePlay(pin);
if(play.catchBy){fname=Ma.fielderNameFor(inn,play.catchBy);fid=fielderIdFor(inn,play.catchBy);}
if(me&& !freeHit&& !d.isNoBall)ci={pin:pin,hit:hit};
}
var chance=ci?catchChanceFor(fm,inn,me,ci,d,contact,play,ctx):null;
br=Ma.ballResultFor(d,contact,play,fname);
if(br.dismissal)break;
}
if(br.dismissal&&fid!==null)br.dismissal.fielderId=fid;



if(chance&&chance.keeperPast){chance=null;if(play)play=U.shallowMerge({},play,{dropped:false,keeperPast:true});}
if(chance&&chance.keeper&&chance.engineOwn&&chance.engine!==chance.engineOwn){
var kOut=chance.outcomes[chance.engine==='caught'?'caught':'dropped'];
br=JSON.parse(JSON.stringify(kOut.ballResult));play=kOut.play;
}
var legalBall= !br.extrasType;

if(!contact.connected&& !br.dismissal&&legalBall){
var mo=contact.missOutcome;
if(mo==='pad_not_out'&&rnd(rng)<T.legBye){br.byes=rnd(rng)<0.85?1:2;br.byesType='legbye';}
else if(mo==='beaten'&&(d.line==='leg'||d.line==='wide_leg')&&rnd(rng)<T.legByeLeg){br.byes=1;br.byesType='legbye';}
else if(mo==='beaten'){
if(d.bowlerType==='spin'&&choice.shot&& !freeHit&&rnd(rng)<T.stumpK*Math.max(0,choice.intent-0.5)*cwk){
var kp=Ma.keeperPlayer(inn);
br.dismissal={how:'stumped',fielder:kp?kp.short:null,fielderId:kp?kp.id:null};
}else if(rnd(rng)<(T.bye[d.bowlerType]||0.008)){br.byes=rnd(rng)<0.7?1:4;br.byesType='bye';}
}
}



if(me&&me.idx=== -1&& !contact.connected&&contact.missOutcome==='beaten'&&d.bowlerType==='spin'&&choice.shot&& !freeHit&&legalBall&&
TC.Keeper&&typeof TC.Keeper.extraStump==='function'){
var xs=TC.Keeper.extraStump({fm:fm,inn:inn,me:me,br:br,intent:choice.intent});
if(xs)br=xs;
}
var stChance=me&&me.idx=== -1&&br.dismissal&&br.dismissal.how==='stumped'&&TC.Keeper&&typeof TC.Keeper.stumpChance==='function'
?TC.Keeper.stumpChance({fm:fm,inn:inn,me:me,br:br,d:d,ctx:ctx}):null;
if(stChance){
br=JSON.parse(JSON.stringify(stChance.outcomes[stChance.engine==='stumped'?'stumped':'missed'].ballResult));
br.playerStump={made:stChance.engine==='stumped',auto:true,difficulty:stChance.difficulty,quality:null};
}

if(br.dismissal&&br.dismissal.how==='bowled'&& !contact.connected&&contact.edge==='none'&&
(d.length==='yorker'||d.length==='full'||d.length==='good')&& !traj.pitchedOutsideLeg&&
rnd(rng)<(choice.shot?T.lbwShare:T.lbwLeave)){
br.dismissal.how='lbw';br.dismissal.padFirst=true;
}

var roRun=null;
if(play&&play.result==='runs'&& !br.dismissal&&play.runs<C.RUNNING.MAX_RUNS){
var RUN=C.RUNNING,n=play.runs;
var tBack=play.throw?play.throw.arriveT:num(play.collectT,0)+C.FIELDER.GATHER_S;
var deficit=RUN.FIRST_RUN_S+RUN.NEXT_RUN_S*n+RUN.SAFETY_S-tBack;
if(deficit>0&&deficit<T.runRiskS&&rnd(rng)<T.runGo*(0.3+choice.intent)*num(choice.runK,1)*(1-deficit/T.runRiskS)){


var pSafe=clamp(T.runSafe[0]-T.runSafe[1]*deficit,0.08,T.runSafeMax),uRun=rnd(rng);
var toEnd=play.throw?play.throw.toEnd:'striker';
var strikerOut=(toEnd==='bowler')===(n%2===0);
var thrower=play.chaser||null;
var dmRO={how:'run_out',fielder:thrower?Ma.fielderNameFor(inn,thrower):null,
fielderId:thrower?fielderIdFor(inn,thrower):null,nonStriker: !strikerOut};
if(dmRO.nonStriker&& !Ma.nonStriker(inn))dmRO.nonStriker=false;


if(CR){
var victim=dmRO.nonStriker?Ma.nonStriker(inn):st,rk=CR.runout>=0?CR.runout:1;
if(hisBall&&CR.wkt>=0)rk*=CR.wkt;
if(victim&&(cAll||isPlayer(fm,victim.player))&&CR.mywkt>=0)rk*=CR.mywkt;
if(rk!==1)pSafe=1-clamp((1-pSafe)*rk,0,1);
}
var made=uRun<pSafe;
if(made)br.runs=n+1;else br.dismissal=dmRO;
roRun={n:n,deficit:deficit,pSafe:pSafe,made:made,toEnd:toEnd,tBack:tBack,dm:dmRO};
}
}

if(Ma.calloutFor)br.callout=Ma.calloutFor(br);



var roChance=roRun&& !chance?runOutChanceFor(fm,inn,me,d,play,br,roRun,ctx):null;

if(roChance)br.playerRunOut={made:roRun.made,role:roChance.role,auto:true,direct:false,quality:null,margin:null,end:roRun.toEnd,overthrows:0};

if(chance)br.playerChance={caught:chance.engine==='caught',kind:chance.kind,difficulty:chance.difficulty,auto:true};
if(chance&&chance.keeper)br.playerChance.keeper=true;
stampPlayerBall(fm,st,bw,br,traj,play,hitRef,d);
if(br.boundary&&hitRef&& !br.extrasType){
var bEnd=hitRef.boundary||hitRef.crowdLanding;
if(bEnd&&isFinite(bEnd.x)&&isFinite(bEnd.z))br.ang=Math.round(U.fieldAngleDeg(bEnd.x,bEnd.z));
}

if(roChance){stampPlayerBall(fm,st,bw,roChance.outcomes.made.ballResult,traj,play,hitRef,d);stampPlayerBall(fm,st,bw,roChance.outcomes.out.ballResult,traj,play,hitRef,d);}
return{delivery:d,traj:traj,contact:contact,play:play,ballResult:br,striker:st,bowler:bw,
choice:choice,plan:plan,fielders:fielders,ctx:ctx,catchChance:chance,runOutChance:roChance,stumpChance:stChance};
}


function ballLabel(balls){return Math.floor(balls/6)+'.'+(balls%6+1);}
function takeRng(fm,rng){return rng||U.makeRng(fm.rngState);}
function commentaryFor(fm,inn,ball,events,st,bw){
var Co=TC.Commentary;
if(!Co|| !Co.forBall)return null;
var fname=ball.ballResult.dismissal?ball.ballResult.dismissal.fielder:null;
try{
return Co.forBall({contact:ball.contact,play:ball.play,ballResult:ball.ballResult,match:inn,events:events,
rng:U.makeRng(mixSeed(fm.seed,900+inn.inningsNo,fm.balls)),batter:st,bowler:bw,
fielder:fname,freeHit:ball.contact.freeHit});
}catch(e){return null;}
}

function simBall(fm,rng,opts){
opts=opts||{};
var inn=currentInnings(fm);
if(!inn||fm.result||inn.status!=='in_progress')return null;
var own= !rng;
var r=takeRng(fm,rng);
var ball=playBall(fm,inn,r,null);
var st=ball.striker,bw=ball.bowler;
var rare=rareBefore(fm,inn,ball,false);
var res=applyBall(fm,ball.ballResult,{sim:true});
var tmo=rareAfter(fm,inn,ball,res.events,false);
if(own)fm.rngState=r.seed();
ball.events=res.events;
ball.commentary=opts.commentary===false?null:commentaryFor(fm,inn,ball,res.events,st,bw);
if(rare&&rare.line&&opts.commentary!==false)ball.commentary=rare.line;
if(tmo){ball.timedOut=tmo;if(opts.commentary!==false)ball.commentary=(ball.commentary?ball.commentary+' ':'')+tmo.line;}
delete ball.ctx;
return ball;
}



















function planBall(fm,rng,opts){
var inn=currentInnings(fm);
if(!inn||fm.result||inn.status!=='in_progress')return null;
var own= !rng;
var r=takeRng(fm,rng);


var ex={prepare: !(opts&&opts.prepare===false)};
if(opts&&opts.delivery)ex.delivery=opts.delivery;
if(opts&&opts.duel)ex.duel=opts.duel;
if(opts&&opts.field)ex.field=opts.field;
if(opts&&opts.bat)ex.bat=opts.bat;
if(opts&&opts.ctx)ex.ctx=opts.ctx;
if(opts&&opts.choice)ex.choice=opts.choice;
if(opts&&opts.fieldK)ex.fieldK=opts.fieldK;
var ball=playBall(fm,inn,r,ex);
if(own)fm.rngState=r.seed();
return ball;
}

function tickerText(br,events,wicket){
if(wicket)return'OUT';
if(br.boundary===6)return'SIX';
if(br.boundary===4)return'FOUR';
if(br.extrasType==='wide')return'WIDE';
if(br.extrasType==='noball')return'NO BALL'+(br.runs?' +'+br.runs:'');
if(br.byes)return(br.byes)+(br.byesType==='bye'?' BYE':' LEG BYE')+(br.byes===1?'':'S');
if(!br.runs)return'DOT';
return br.runs+(br.runs===1?' RUN':' RUNS');
}


function applyStep(fm,inn,ball,comm,own){
var st=TC.Match.striker(inn),bw=TC.Match.currentBowler(inn),ns=TC.Match.nonStriker(inn);
var ballsBefore=inn.balls,wBefore=inn.wickets;


var rare=rareBefore(fm,inn,ball,own);
var res=applyBall(fm,ball.ballResult,own?undefined:{sim:true});
var tmo=rareAfter(fm,inn,ball,res.events,own);
var br=ball.ballResult;
var wk=inn.wickets>wBefore;
var outBat=wk?(br.dismissal&&br.dismissal.how==='run_out'&&br.dismissal.nonStriker&&ns?ns:st):null;
var notable=wk|| !!br.boundary||res.events.indexOf('fifty')>=0||res.events.indexOf('hundred')>=0;
var ev={
inn:inn.inningsNo,over:Math.floor(ballsBefore/6),ball:ballLabel(ballsBefore),
batter:st.short,batterId:st.player.id,bowler:bw.short,bowlerId:bw.player.id,
runs:br.runs,extras:(br.extras||0)+(br.byes||0),extrasType:br.extrasType||(br.byes?br.byesType:null),
boundary:br.boundary||null,
wicket:wk?{how:br.dismissal.how,batterId:outBat&&outBat.player?outBat.player.id:null,
batter:outBat?outBat.short:null,text:outBat?dismissalText(outBat.out):''}:null,
score:inn.runs+'/'+inn.wickets,text:tickerText(br,res.events,wk),events:res.events,
commentary:comm===false||(!notable&&comm!==true)?null:commentaryFor(fm,inn,ball,res.events,st,bw)
};
rareEvent(ev,rare,tmo,comm);

if(res.events.indexOf('rain')>=0&&fm.rain&&TC.Rain&& !isTest(fm)){
ev.rain=TC.Rain.plate(fm);
if(comm!==false)ev.commentary=TC.Rain.line(fm);
}
return ev;
}


function rareBefore(fm,inn,ball,own){
if(own)return null;
var r=null;
if(TC.Rare&&typeof TC.Rare.simBall==='function'){try{r=TC.Rare.simBall(fm,inn,ball);}catch(e){r=null;}}

if(!r&&TC.SmallRules&&typeof TC.SmallRules.penaltyBall==='function'){try{r=TC.SmallRules.penaltyBall(fm,inn,ball);}catch(e2){r=null;}}
return r;
}
function rareAfter(fm,inn,ball,events,own){
if(own|| !TC.Rare||typeof TC.Rare.afterApply!=='function')return null;
try{return TC.Rare.afterApply(fm,inn,ball,events);}catch(e){return null;}
}

function rareEvent(ev,rare,tmo,comm){
if(rare&&rare.kind==='front_foot'){ev.frontFoot=true;ev.text='NO BALL · NOT OUT';}
if(rare&&(rare.kind==='helmet'||rare.kind==='fake')){ev.penalty={kind:rare.kind,via:rare.via||null,runs:rare.runs};ev.text='PENALTY · '+rare.runs+' RUNS';ev.extras+=rare.runs;}
if(rare&&rare.line&&comm!==false)ev.commentary=rare.line;
if(tmo){
ev.timedOut={batter:tmo.batter,batterId:tmo.batterId};
if(comm!==false)ev.commentary=(ev.commentary?ev.commentary+' ':'')+tmo.line;
}
}
function stopHere(fm,predicate){
if(fm.result)return true;
var inn=currentInnings(fm);
if(!inn||inn.status!=='in_progress')return true;
return typeof predicate==='function'&& !!predicate(fm);
}


function pausedAt(out,ball,kind){
out.paused=kind||'catch';
out.ball=ball;
out.events=out;
return out;
}


function pauseKindOf(ball,catches,runOuts){
if(ball.catchChance&&catches)return'catch';
if(ball.runOutChance&&runOuts)return'runout';
return null;
}
function heldChance(ball){return ball.catchChance||ball.runOutChance;}






function simUntil(fm,predicate,rng,opts){
opts=opts||{};
var out=[];
var own= !rng;
var r=takeRng(fm,rng);
var cap=num(opts.maxBalls,isTest(fm)?9000:4000);
while(out.length<cap&& !stopHere(fm,predicate)){
var inn=currentInnings(fm),before=own?r.seed():null;
var ball=playBall(fm,inn,r,null),pk=pauseKindOf(ball,opts.catches===true,opts.runOuts===true);
if(pk){
var hc=heldChance(ball);
if(own){hc.rngBefore=before;hc.rngAfter=r.seed();fm.rngState=before;}
return pausedAt(out,ball,pk);
}
out.push(applyStep(fm,inn,ball,opts.commentary));
}
if(own)fm.rngState=r.seed();
return out;
}











function simUntilAsync(fm,predicate,opts){
opts=opts||{};
var slice=num(opts.sliceMs,8),cap=num(opts.maxBalls,isTest(fm)?9000:4000),all=[];
var pause=opts.catches!==false,pauseRO=opts.runOuts===true,heldKind=null;
var sched=typeof opts.schedule==='function'?opts.schedule:
typeof root.requestAnimationFrame==='function'?function(fn){root.requestAnimationFrame(fn);}:
function(fn){setTimeout(fn,0);};
var clock=typeof U.now==='function'?U.now:function(){return Date.now();};
return new Promise(function(resolve,reject){
function run(){
try{
var r=U.makeRng(fm.rngState),t0=clock(),chunk=[],held=null;
while(all.length+chunk.length<cap&& !stopHere(fm,predicate)){
var inn=currentInnings(fm),before=r.seed();
var ball=playBall(fm,inn,r,null),pk=pauseKindOf(ball,pause,pauseRO);
if(pk){
var hc=heldChance(ball);
hc.rngBefore=before;hc.rngAfter=r.seed();
held=ball;heldKind=pk;
try{Object.defineProperty(ball,'simFm',{value:fm,configurable:true});}catch(eF){}
break;
}
chunk.push(applyStep(fm,inn,ball,opts.commentary));
if(clock()-t0>=slice)break;
}
fm.rngState=held?heldChance(held).rngBefore:r.seed();
for(var i=0;i<chunk.length;i++)all.push(chunk[i]);
if(chunk.length&&typeof opts.onProgress==='function')opts.onProgress(chunk,fm);
if(held)resolve(pausedAt(all,held,heldKind));
else if(all.length>=cap||stopHere(fm,predicate))resolve(all);else sched(run);
}catch(e){reject(e);}
}
run();
});
}













function applyCatchResult(fm,ball,result,opts){
var ch=ball&&ball.catchChance;
var inn=currentInnings(fm);
if(!ch|| !ch.outcomes|| !inn||fm.result||inn.status!=='in_progress')return null;
if(ch.at&&(ch.at.inn!==inn.inningsNo||ch.at.deliveries!==inn.deliveries))return null;
var r=result!==null&&typeof result==='object'?result:{caught:result};
var auto=r.caught===null||r.caught===undefined;
var took=auto?ch.engine==='caught': !!r.caught;
var out=took?ch.outcomes.caught:ch.outcomes.dropped;
var br=JSON.parse(JSON.stringify(out.ballResult));
var rope= !took&& !!r.rope;
if(rope){
br.runs=6;br.boundary=6;br.dismissal=null;br.byes=0;br.byesType=null;
if(TC.Match.calloutFor)br.callout=TC.Match.calloutFor(br);
}
br.playerChance={caught:took,kind:ch.kind,difficulty:ch.difficulty,auto:auto,quality:r.quality||null,rope:rope};
if(ch.keeper)br.playerChance.keeper=true;
if(typeof ch.rngAfter==='number'&&fm.rngState===ch.rngBefore)fm.rngState=ch.rngAfter;


var cpl=ch.outcomes.caught.play;
var play=rope&&cpl?U.shallowMerge({},cpl,{result:'six',runs:6,how:null,dropped:false,
rope:U.shallowMerge({},cpl.rope||{},{six:true})}):out.play;
var ev=applyStep(fm,inn,{contact:ball.contact,play:play,ballResult:br},opts&&opts.commentary!==undefined?opts.commentary:true,!!(opts&&opts.own));
ev.catch={caught:took,kind:ch.kind,difficulty:ch.difficulty,quality:r.quality||null,auto:auto,rope:rope};
ev.ballResult=br;
ev.play=play;
return ev;
}













function applyRunOutResult(fm,ball,result,opts){
var ch=ball&&ball.runOutChance;
var inn=currentInnings(fm);
if(!ch|| !ch.outcomes|| !inn||fm.result||inn.status!=='in_progress')return null;
if(ch.at&&(ch.at.inn!==inn.inningsNo||ch.at.deliveries!==inn.deliveries))return null;
var r=result!==null&&typeof result==='object'?result:{made:result};
var auto=r.made===null||r.made===undefined;
var made=auto?ch.engine==='made': !!r.made;
var br=JSON.parse(JSON.stringify((made?ch.outcomes.made:ch.outcomes.out).ballResult));
var over=made&& !auto?clamp(Math.round(num(r.overthrows,0)),0,2):0;
if(over>0){br.runs+=over;br.overthrows=over;if(TC.Match.calloutFor)br.callout=TC.Match.calloutFor(br);}
br.playerRunOut={made:made,role:ch.role,auto:auto,direct: !made&& !auto&& !!r.direct,quality:r.quality||null,
margin:isFinite(r.margin)?Math.round(r.margin*100)/100:null,end:r.end||ch.toEnd,overthrows:over};
if(typeof ch.rngAfter==='number'&&fm.rngState===ch.rngBefore)fm.rngState=ch.rngAfter;
var ev=applyStep(fm,inn,{contact:ball.contact,play:ball.play,ballResult:br},opts&&opts.commentary!==undefined?opts.commentary:true,!!(opts&&opts.own));
ev.runOut={made:made,role:ch.role,auto:auto,direct:br.playerRunOut.direct,margin:br.playerRunOut.margin};
ev.ballResult=br;
ev.play=ball.play;
return ev;
}








function applyStumpResult(fm,ball,result,opts){
var ch=ball&&ball.stumpChance;
var inn=currentInnings(fm);
if(!ch|| !ch.outcomes|| !inn||fm.result||inn.status!=='in_progress')return null;
if(ch.at&&(ch.at.inn!==inn.inningsNo||ch.at.deliveries!==inn.deliveries))return null;
var r=result!==null&&typeof result==='object'?result:{made:result};
var auto=r.made===null||r.made===undefined;
var made=auto?ch.engine==='stumped': !!r.made;
var br=JSON.parse(JSON.stringify((made?ch.outcomes.stumped:ch.outcomes.missed).ballResult));
br.playerStump={made:made,auto:auto,difficulty:ch.difficulty,quality:r.quality||null,deltaMs:isFinite(r.deltaMs)?Math.round(r.deltaMs):null};
var ev=applyStep(fm,inn,{contact:ball.contact,play:ball.play,ballResult:br},opts&&opts.commentary!==undefined?opts.commentary:true,!!(opts&&opts.own));
ev.stump={made:made,auto:auto,quality:br.playerStump.quality};
ev.ballResult=br;
return ev;
}

TC.Sim={
batMods:batMods,

playerBatMods:playerBatMods,feelAbove:feelAbove,FEEL:FEEL,
aiBat:aiBat,CHEEKY_AI:CHEEKY_AI,aiCheeky:aiCheeky,
hurry:hurry,ballFeel:ballFeel,
aiBowl:aiBowl,
makeDelivery:makeDelivery,
focusBall:focusBall,FOCUS_BALL:FOCUS_BALL,
playerBowl:playerBowl,
simBall:simBall,
planBall:planBall,
simUntil:simUntil,
simUntilAsync:simUntilAsync,

liveSpell:liveSpell,
LIVE:LIVE,
applyCatchResult:applyCatchResult,
catchWinFor:catchWinFor,
applyRunOutResult:applyRunOutResult,
applyStumpResult:applyStumpResult,
fieldHome:fieldHome,
intentFor:intentFor,
matchCtx:matchCtx,
fieldFor:fieldFor,captainField:captainField,keepField:keepField,ownSig:ownSig,
makeTeam:makeTeam,
deliveryQuality:deliveryQuality,
bowlSkill:bowlSkill,
batSkill:batSkill,
ratingsOf:ratingsOf,
styleType:styleType,
spinDir:spinDirOf,
styleByTurn:styleByTurn,
FORMATS:FORMATS,
LEVELS:LEVELS,
VARIATIONS:VARIATIONS,
TUNING:TUNING,

BOWL_BAD:{len:BAD_LEN,line:BAD_LINE,lineShare:0.8},

RIVAL:RIVAL,
rival:function(fm){return fm&&fm.rival?fm.rival:null;},
rivalActive:function(fm,inn){return fm&&fm.rival?rivalNow(fm,inn||currentInnings(fm)):null;},
rivalField:rivalField,

lenIndex:function(len){return LEN_IX[len]!==undefined?LEN_IX[len]:null;},

conditions:function(fm,inn){return fm?liveConditions(fm,inn||currentInnings(fm)):null;}
};

TC.FullMatch={
create:create,
potmWhy:potmWhy,chaseWhy:chaseWhy,


impactWindow:impWindow,impactLegal:impLegal,impactApply:impactApply,impactSuggest:impactSuggest,impactLines:impactLines,desigLines:desigLines,
qaImpact:qaImpact,
restore:restore,


soMatch:soMatch,soApply:soApply,soSettle:soSettle,
myOver:myOver,

soNote:soNote,soCard:soCard,soRule:function(fm){return soRule(fm);},soMax:function(fm){return soMax(soRule(fm));},
applyBall:applyBall,
currentInnings:currentInnings,
striker:striker,
nonStriker:nonStriker,
currentBowler:currentBowler,
isPlayerOnStrike:isPlayerOnStrike,
isPlayerBowling:isPlayerBowling,
isPlayerBatting:isPlayerBatting,
isOver:isOver,
hud:hud,
scorecard:scorecard,
playerFigures:playerFigures,
playerIdle:playerIdle,
parRpo:parRpo,
phaseOf:phaseOf,
playerFieldPosition:playerFieldPosition,
playerFielding:playerFielding,

isTest:isTest,
testState:function(fm,inn){inn=inn||currentInnings(fm);return isTest(fm)&&fm.test&&inn?testState(fm,inn):null;},
skipPredicate:skipPredicate,
momentStops:momentStops,
declare:declare,
leadOf:function(fm,side){return leadOf(fm,side);},
ballsLeft:function(fm){return isTest(fm)?testBallsLeft(fm):null;},

captain:function(fm){return fm&&fm.captain?fm.captain:null;},
chooseBowler:chooseBowler,setField:setField,setFollowOn:setFollowOn,followOnChoice:followOnChoice,
setManual:setManual,declareAdvice:declareAdvice,

setToss:setToss,setNextBatter:setNextBatter,

event:function(fm){return fm&&fm.event?fm.event:null;},





humanBall:function(fm){
var h=fm&&fm.human,inn=h?currentInnings(fm):null;
if(!h|| !inn||fm.result||inn.status==='complete')return null;
if((h.all||inn.battingSide===h.side)&&h.bat)return'bat';
if(inn.bowlingSide===h.side&&h.bowl)return'bowl';
return null;
}
};
})(typeof window!=='undefined'?window:globalThis);
