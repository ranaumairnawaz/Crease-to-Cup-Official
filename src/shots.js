






































































































































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var C=TC.Config;

var TYPES=['leg','off','straight','back'];

var PRESSES=['leg','off','block'];
var STROKES=['leg','off','straight','back','block'];
var LENGTH_IDX={yorker:0,full:1,good:2,short:3,bouncer:4};
var LINE_IDX={wide_off:0,off:1,middle:2,leg:3,wide_leg:4};

var TUNING={
degPerMs:0.45,
maxShift:75,
dirNoise:4,

gradeQ:{perfect:0.95,good:0.78,ok:0.64,edge:0.42},


edgeBandP:[0.18,0.5],



FAIL:{perfect:0.18,good:0.22,ok:0.28,edge:0.3},
FAIL_POW:2.2,


ACROSS:{perfect:0.22,good:0.28,ok:0.34,edge:0.4},
acrossMissShare:0.75,
loftSpeed:[38.5,58,14],
groundSpeed:[33,45,8],
groundSpread:[0.68,1],
compatWeight:0.3,
compatNoise:12,
compatUppish:0.45,
loftElevation:34,
bouncerHeight:1.25,
duckHeight:1.75,
playedOnShare:0.2,
skyShare:0.22,
thickEdgeShare:0.7,
pressureScale:0.9,
onFirePerfect:1.15,








advTiming:{rookie:1,easy:0.985,normal:0.975,hard:0.965},











tapTiming:{perfect:{rookie:1,easy:1,normal:1,hard:1},good:{rookie:1,easy:0.98,normal:0.97,hard:0.98}},
eyeMistimeQ:0.58,





safePerfect:false,
wideYorkerSliceQ:0.95,





block:{power:0.3,fail:0.4,edge:0.35,band:0.5,edgeSpeed:0.55,shift:0.4},



















shortBall:{land:[4,9],landFine:[1.8,3.2],fineFrom:102,ground:0.15,landOk:0.6,shift:0.6,cutAim:0,pace:1.06,finePace:1.1,loftClear:[28,40],good:0.15,ok:0.85,headY:1.45,
hookY:1.9,hook:{good:0.3,ok:1},topShort:{el:[-50,-30],sp:[6,10]}},







gap:{ringR:40,cover:0.2,reach:2,ringCap:8,need:0.5,aimK:0.03,window:40,straight:8,side:140,shift:0.3,
k:{T20:1,ODI:0.6,TEST:0},




beat:{T20:1,ODI:0,TEST:0},path:{T20:1.5,ODI:6,TEST: -1}},










loftGap:{window:6,step:0.5,need:1.5,cap:6,aimK:0.08,k:1,sq:0.5},







groundGap:{window:3,step:0.5,need:0,k:1,ring:6},








press:{legAim:[-6,-38],offAim:[9,42],straightQ:[0.935,0.95],goodLen:1,offStump:0.17,straight:{len:1,x:0.25,aim:[-4,4]}},







goodLoft:{q:{T20:0.5,ODI:0.6,TEST:1},sky:{T20:0.6,ODI:0.7,TEST:1}},


sensible:{good:{T20:0.4,ODI:0.4,TEST:1},ok:{T20:0.8,ODI:0.8,TEST:1},line:{T20:0.8,ODI:0.8,TEST:1},fit:0.8},




loose:{power:{T20:1,ODI:1,TEST:0},loftQ:{T20:1,ODI:1,TEST:0}},

eyeLoftRisk:{T20:0.5,ODI:0.5,TEST:1},



focus:{T20:{from:15,age:0.006,shot:0.007,min:0.4,leave:0.004,defend:0.004},
ODI:{from:25,age:0.005,shot:0.006,min:0.4,leave:0.004,defend:0.004}},


heatScore:{T20:{from:35,span:50,max:0.75},ODI:{from:40,span:70,max:0.8},TEST:null},




strike:{T20:{runs:30,hot:0.5,back:5},ODI:{runs:45,hot:0.5,back:5},TEST:null},







realism:{rookie:0.3,easy:0.95,normal:1,hard:1},



line:{
off:false,
react:0.22,
swingReact:0.3,
see:0.12,
seenMin:0.3,
spinRead:0.84,
driftK:0.5,
spinLate:0.75,
m0:0.05,
zMax:2.6,
pow:1.45,


base:{perfect:0.01,good:0.03,ok:0.045,edge:0.065},
cap:0.5,
kMax:5,
skillK:0.5,

away:{straight:1,off:1,back:0.75,leg:0.95,block:0.6},
into:{straight:1,off:1.05,back:0.8,leg:0.4,block:0.65},
cutAway:0.75,
corridor:[-0.12,0.5],
padsAway:0.35,wideOff:0.75,downLeg:0.45,
channel:[0.02,0.4,1.35],gate:[-0.15,0.2,1.1],
len:{yorker:0.55,full:1,good:1.12,short:0.85,bouncer:0.6},
frontShort:1.2,
loft:1.25,

beatK:[0.7,2.6],beatShare:[0.14,0.62],
thinZ:1.05,
thinShare:[0.3,0.8],


playedOn:0.26,batPad:{spin:0.32,pace:0.12,defence:1.6},


lbwPad:0.38,lbwBy:20,

bounceK:0.45,

hurry:1.0,


miscueKeep:0.45,bandKeep:0.62,failKeep:0.9,




fineOff:126,fineLeg: -140,fineQ:0.72,fineBy:16,
crossShift:0.6,
cutDown:2.5,
cutAim:0,


heat:{T20:1.25,ODI:1.4,TEST:2.0}
},


test:{


newBall:[0.95,22],late:0.3,




goodLen:[2.4,7.4],corridor:[-0.13,0.45],
attack:{good:0.0075,ok:0.013,edge:0.018},attackLoft:4,attackBeat:0.3,



focusFrom:60,focusAge:0.0015,focusShot:0.01,focusMin:0.45,focusLeave:0.005,focusDefend:0.004,focusBreak:0.25,

newSwing:0.25,wearTurn:0.6,ballLife:20,


pressureDots:6,
weak:{
channel:{line:{off:1.5},length:{good:1.35}},
stumps:{line:{middle:1.4},length:{full:1.25,good:1.15}},
short:{length:{short:1.45,bouncer:1.6}},
full:{length:{yorker:1.6,full:1.3},line:{middle:1.2}}
}
}
};

function testOf(heat){return heat&&heat.format==='TEST'?TUNING.test:null;}

function wbFocus(heat){
if(!heat||heat.format==='TEST'|| !TUNING.focus)return null;
var W=TUNING.focus[heat.format];
return W&&typeof W==='object'&&typeof W.from==='number'?W:null;
}

function focusOf(heat){
if(!heat||typeof heat.focus!=='number')return 1;
var T=testOf(heat),W=T?null:wbFocus(heat);
return T?clamp(heat.focus,T.focusMin,1):W?clamp(heat.focus,num(W.min,0.5),1):1;
}

function newBallK(heat){
var T=testOf(heat),bo=heat&&heat.tc&&typeof heat.tc.ballOvers==='number'?heat.tc.ballOvers:null;
if(!T||bo===null)return 1;
return T.newBall[0]+(1-T.newBall[0])*clamp(bo/T.newBall[1],0,1);
}

function goodBall(d,info){
var T=TUNING.test,dist=C.PITCH.STRIKER_STUMPS_Z-num(d.bounceZ,0),x=num(d.lineX,0);
if(d.fullToss||info.bouncer||d.isWide)return false;
return dist>=T.goodLen[0]&&dist<=T.goodLen[1]&&x>=T.corridor[0]&&x<=T.corridor[1];
}


var COMPAT={
straight:[
[0.2,0.55,0.62,0.45,0.12],
[0.3,0.92,1.0,0.92,0.22],
[0.25,0.78,0.88,0.62,0.18],
[0.1,0.3,0.3,0.25,0.08],
[0.05,0.12,0.12,0.1,0.05]
],
off:[
[0.42,0.52,0.3,0.14,0.05],
[0.72,1.0,0.76,0.34,0.1],
[0.82,0.96,0.7,0.3,0.08],
[0.9,1.0,0.64,0.3,0.1],
[0.62,0.72,0.45,0.2,0.08]
],
leg:[
[0.05,0.24,0.56,0.72,0.6],
[0.06,0.42,0.86,1.0,0.82],
[0.06,0.36,0.82,0.96,0.78],
[0.14,0.55,0.95,1.0,0.82],
[0.1,0.45,0.86,0.95,0.72]
],
back:[
[0.15,0.3,0.3,0.25,0.1],
[0.3,0.55,0.56,0.5,0.25],
[0.56,0.86,0.86,0.76,0.3],
[0.62,0.92,0.92,0.82,0.36],
[1.0,1.0,1.0,1.0,1.0]
],


block:[
[0.4,0.62,0.66,0.6,0.35],
[0.55,0.9,0.94,0.88,0.5],
[0.6,0.92,0.95,0.9,0.5],
[0.6,0.9,0.92,0.86,0.5],
[1.0,1.0,1.0,1.0,1.0]
]
};

var LOFT_MOD={
straight:[0.6,1.0,0.9,0.6,0.5],
off:[0.6,0.97,0.9,0.85,0.92],
leg:[0.6,1.0,0.9,1.0,1.0],
back:[0.45,0.8,0.85,0.8,1.0],
block:[1,1,1,1,1]
};

var LOFT_Q={
straight:[0.8,1.0,0.925,0.85,0.8],
off:[0.8,0.98,0.925,0.95,0.95],
leg:[0.8,1.0,0.925,1.0,1.0],
back:[0.75,0.9,0.93,0.92,1.0],
block:[1,1,1,1,1]
};



var FLAT_STRAIGHT=0.6;
var ANGLE={
straight:[
[14,9,-2,-8,-14],[16,10,-2,-9,-16],[18,11,-2,-9,-18],[22,10,2,-6,-16],[25,12,5,-5,-15]
],
off:[
[80,78,74,68,56],
[78,41,38,35,30],
[80,42,39,35,30],
[120,117,84,78,70],
[128,125,118,108,98]
],
leg:[
[-22,-26,-38,-40,-60],
[-20,-26,-39,-41,-124],
[-24,-30,-40,-80,-122],
[-52,-64,-80,-84,-120],
[-80,-92,-120,-124,-130]
],
back:[
[14,6,0,-6,-14],[20,12,4,-4,-12],[78,40,38,30,-10],[112,42,38,30,-10],[0,0,0,0,0]
],

block:[
[10,6,0,-6,-10],[14,10,4,-6,-12],[22,16,6,-8,-16],[30,22,10,-12,-22],[0,0,0,0,0]
]
};


function rnd(rng){return typeof rng==='function'?rng():Math.random();}
function rrange(rng,a,b){return a+(b-a)*rnd(rng);}
function gauss(rng,mean,sd){
var u=1-rnd(rng),v=rnd(rng);
return mean+sd*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);
}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}

function realismOf(id){return num(TUNING.realism&&TUNING.realism[id],1);}

function byFormat(v,key,d){return typeof v==='number'?v:v&&typeof v==='object'?num(v[key],d):d;}
function diffCfg(id){return C.DIFFICULTY[id]||C.DIFFICULTY.normal;}
function lenIdx(d){var i=LENGTH_IDX[d.length];return i===undefined?2:i;}
function lineIdx(d){
if(d.wideYorker)return 0;
var i=LINE_IDX[d.line];
if(i!==undefined)return i;
var x=d.lineX||0;
return x>0.9?0:x>0.125?1:x>= -0.125?2:x> -0.75?3:4;
}
function arrivalY(traj){return traj&&traj.arrival?traj.arrival.y:0.6;}

function eyeOf(e){
if(!e||typeof e!=='object')return null;
function n(v,d,lo,hi){return typeof v==='number'&&isFinite(v)?clamp(v,lo,hi):d;}
return{timingMul:n(e.timingMul,1,0.5,2),powerMul:n(e.powerMul,1,0.5,1.5),edgeMul:n(e.edgeMul,1,0,2),
loftRisk:n(e.loftRisk,0,0,1)};
}

function scaleEye(e,k){
if(!e|| !k)return e;
function sc(v,f){return typeof f==='number'&&isFinite(f)?1+(v-1)*f:v;}
return{timingMul:sc(e.timingMul,k.timing),powerMul:sc(e.powerMul,k.power),edgeMul:Math.max(0,sc(e.edgeMul,k.edge)),
loftRisk:e.loftRisk};
}

function formatCfg(id){
var F=C.FORMATS;
if(!F||typeof id!=='string')return null;
var k=id.toUpperCase();
if(k==='T10')k='T20';
return Object.prototype.hasOwnProperty.call(F,k)?{key:k,cfg:F[k]}:null;
}

function formatId(f){var fc=formatCfg(f);return fc?fc.key:'T20';}




function advTimingK(id,which){
var A=(which?(TUNING.tapTiming||{})[which]:TUNING.advTiming)||{};
return clamp(num(A[C.DIFFICULTY&&C.DIFFICULTY[id]?id:'normal'],1),0.5,1);
}








function windows(difficultyId,mods,ctx){
var base=diffCfg(difficultyId).timingScale,s=base,T=C.TIMING;
if(mods&&typeof mods.timingScale==='number'&&mods.timingScale>0)s*=mods.timingScale;
if(ctx&&ctx.pressure&& !(mods&&mods.nerve))s*=TUNING.pressureScale;

var F=ctx?formatCfg(ctx.heat&&typeof ctx.heat==='object'?ctx.heat.format:ctx.format):null;
var eye=eyeOf(ctx&&ctx.eye);
if(eye&&F&& !ctx.eyeScaled)eye=scaleEye(eye,F.cfg.eye);
if(eye)s*=eye.timingMul;

var hz=ctx&&ctx.heat&&typeof ctx.heat==='object'?ctx.heat:null,RL=realismOf(difficultyId),fk=focusOf(hz);
if(fk!==1&&RL!==1)fk=1-(1-fk)*RL;
if(fk!==1)s*=fk;

var w={perfect:T.PERFECT*s/(mods&&mods.easeW>1?mods.easeW:1),good:T.GOOD*s,ok:T.OK*s,edge:T.EDGE*s};
if(ctx&&ctx.onFire)w.perfect=Math.min(w.perfect*TUNING.onFirePerfect,w.good*0.9);


if(F&&typeof F.cfg.perfect==='number'&&F.cfg.perfect>0){
var cap=T.PERFECT*base*F.cfg.perfect;


var psc=mods&&typeof mods.perfectScale==='number'&&mods.perfectScale>0?clamp(mods.perfectScale,0.5,1.6):1;
if(psc!==1){cap*=psc;w.pscale=psc;}
var lv=ctx.heat&&typeof ctx.heat==='object'&&typeof ctx.heat.level==='number'?clamp(ctx.heat.level,0,1):0;

var sqK=lv>0&&F.cfg.heat&& !heatRetired(ctx.heat)?1-num(F.cfg.heat.squeeze,0)*lv*RL:1;
cap*=sqK;

if(hz)cap*=newBallK(hz)*fk;

if(ctx.onFire)cap*=num(F.cfg.fire,1);


var p0=sqK<1&&sqK>0?Math.min(w.perfect,cap/sqK):0;
w.perfect=Math.min(w.perfect,cap);
if(p0>w.perfect+1e-9)w.p0=p0;
}


var TL=testOf(hz);
if(TL&&ctx.late>0){var lk=1-TL.late*Math.min(1,ctx.late/2);w.perfect*=lk;if(w.p0)w.p0*=lk;}


var ak=ctx&&ctx.advanced?advTimingK(difficultyId):1;
if(ak!==1){w.perfect*=ak;w.good*=ak;if(w.p0)w.p0*=ak;}
if(ctx&&ctx.tap&& !ctx.advanced){
var tp=advTimingK(difficultyId,'perfect'),tg=advTimingK(difficultyId,'good');
if(tp!==1){w.perfect*=tp;if(w.p0)w.p0*=tp;}
if(tg!==1)w.good*=tg;
}

if(mods&&mods.okGood&&w.ok>w.good)w.good=w.ok;
if(mods&&mods.cheatPerfect>0&&mods.cheatPerfect!==1){w.perfect=Math.min(w.perfect*mods.cheatPerfect,w.good*0.95);w.pscale=(w.pscale||1)*mods.cheatPerfect;}
return w;
}


function gradeTiming(deltaMs,w){
w=w||windows('normal');
var a=Math.abs(deltaMs);
var grade,q;
var GQ=TUNING.gradeQ;
function lin(q0,q1,a0,a1){return q0+(q1-q0)*(a1>a0?(a-a0)/(a1-a0):1);}
if(a<=w.perfect){grade='perfect';q=lin(1,GQ.perfect,0,w.perfect);}
else if(a<=w.good){grade='good';q=lin(GQ.perfect,GQ.good,w.perfect,w.good);}
else if(a<=w.ok){grade='ok';q=lin(GQ.good,GQ.ok,w.good,w.ok);}
else if(a<=w.edge){grade='edge';q=lin(GQ.ok,GQ.edge,w.ok,w.edge);}
else{grade='miss';q=0;}
var side=grade==='perfect'?'on':(deltaMs<0?'early':'late');
return{grade:grade,side:side,quality:q};
}


var TIMING_BAND={perfect:null,good:'touch',ok:'plain',edge:'plain',miss:'way',too_early:'way'};
var BAND_WORD={touch:'A TOUCH ',plain:'',way:'WAY TOO '};
function timingBand(grade){var b=TIMING_BAND[String(grade||'').toLowerCase()];return b===undefined?null:b;}
function timingWords(grade,d){
var side=typeof d==='number'?(d<0?'early':d>0?'late':'on'):String(d||'').toLowerCase();
var b=timingBand(grade);
if(!b||(side!=='early'&&side!=='late'))return'DEAD ON';
return BAND_WORD[b]+side.toUpperCase();
}












var METER={p:10,g:22,o:33,e:42,over:1.25,pK:[0.85,1.25]};
function meterPos(deltaMs,w){
w=w||windows('normal');
var d=num(deltaMs,0),a=Math.abs(d),M=METER,x;
var P=typeof w.pscale==='number'&&w.pscale>0&&w.pscale!==1?Math.round(M.p*clamp(Math.sqrt(w.pscale),M.pK[0],M.pK[1])*10)/10:M.p;
function seg(a0,a1,z0,z1){return z0+(z1-z0)*(a1>a0?clamp((a-a0)/(a1-a0),0,1):1);}
if(a<=w.perfect)x=seg(0,w.perfect,0,P);
else if(a<=w.good)x=seg(w.perfect,w.good,P,M.g);
else if(a<=w.ok)x=seg(w.good,w.ok,M.g,M.o);
else if(a<=w.edge)x=seg(w.ok,w.edge,M.o,M.e);
else x=seg(w.edge,w.edge*M.over,M.e,50);
return{pct:50+(d<0? -x:x),zones:{p:P,g:M.g,o:M.o,e:M.e}};
}






function gapAim(o,sgn,aim0){
var F=o.field,GP=TUNING.gap;
if(!F|| !F.length|| !sgn)return null;
var cz=C.CONTACT_Z,ring=[],deep=[];
function add(x,z){
var dz=z-cz,r=Math.sqrt(x*x+dz*dz);
if(!(r>3))return;
(r<=GP.ringR?ring:deep).push({th:Math.atan2(x,-dz)*180/Math.PI,r:r});
}
for(var i=0;i<F.length;i++)if(F[i]&&isFinite(F[i].x)&&isFinite(F[i].z))add(+F[i].x,+F[i].z);
var bp=o.bowlerPos||(TC.Fielding&&TC.Fielding.DEFAULT_BOWLER_POS);
if(bp&&isFinite(bp.x)&&isFinite(bp.z))add(+bp.x,+bp.z);
function clear(list,th){
var m=Infinity;
for(var j=0;j<list.length;j++){
var a=Math.abs(TC.Util.wrapAngleDeg(th-list[j].th)),r=list[j].r;
var v=(a>=90?r:r*Math.sin(a*Math.PI/180))-GP.cover*r-GP.reach;
if(v<m)m=v;
}
return m;
}
var lo=sgn>0?Math.max(GP.straight,aim0-GP.window):Math.max(-GP.side,aim0-GP.window);
var hi=sgn>0?Math.min(GP.side,aim0+GP.window):Math.min(-GP.straight,aim0+GP.window);
if(!(hi>=lo))return null;


var best=null,bs= -Infinity;
for(var th=Math.ceil(lo);th<=hi;th+=1){
var rc=Math.min(clear(ring,th),GP.ringCap),sc=(rc>=GP.need?100:rc)-GP.aimK*Math.abs(th-aim0);
if(sc>bs){bs=sc;best=th;}
}
return best;
}






function loftGapMargin(field,px,pz,lx,lz,avail){
var m=Infinity;
for(var i=0;i<field.length;i++){
var f=field[i];
if(!f|| !isFinite(f.x)|| !isFinite(f.z))continue;
var dx=lx-f.x,dz=lz-f.z,v=Math.sqrt(dx*dx+dz*dz)-avail;
if(v<m)m=v;
}
return m;
}
function loftGap(field,pos,sp,theta,el,difficultyId){
var LG=TUNING.loftGap,Ph=TC.Physics;
if(!LG|| !(LG.k>0)|| !field|| !field.length|| !Ph||typeof Ph.hitProbe!=='function'|| !(sp>0))return 0;
var hp=Ph.hitProbe({pos:pos,vel:Ph.velocityFromAngles(sp,theta,el)});
var land=hp.firstBounce,b=hp.boundary;
if(b&&(!land||b.t<=land.t)){

var FT=TC.Fielding&&TC.Fielding.TUNING;
if(!(b.y<(FT?FT.ropeCatchMaxY:2.4)))return 0;
land=b;
}
if(!land|| !(land.t>0))return 0;
var FL=C.FIELDER,D=C.DIFFICULTY[difficultyId]||C.DIFFICULTY.normal,sk=D&&D.fieldSkill>0?D.fieldSkill:1;
var v=FL.SPEED*sk,a=FL.ACCEL*sk,t=Math.max(0,land.t-FL.REACTION_S),ta=v/a;
var avail=FL.CATCH_REACH+(t<ta?0.5*a*t*t:v*(t-ta/2));
var px=pos.x,pz=pos.z,rx=land.x-px,rz=land.z-pz;
var m0=loftGapMargin(field,px,pz,land.x,land.z,avail);
if(m0>=LG.need)return 0;
var best=0,bs=Math.min(m0,LG.cap);
for(var dd= -LG.window;dd<=LG.window+1e-9;dd+=LG.step){
if(Math.abs(dd)<1e-9)continue;
var r=dd*Math.PI/180,cs=Math.cos(r),sn=Math.sin(r);

var lx=px+rx*cs-rz*sn,lz=pz+rx*sn+rz*cs;
var sc=Math.min(loftGapMargin(field,px,pz,lx,lz,avail),LG.cap)-LG.aimK*Math.abs(dd);
if(sc>bs+1e-9){bs=sc;best=dd;}
}
return best*LG.k;
}









function groundGapMargin(men,s,px,pz,dd,mv,lim){
var r=dd*Math.PI/180,cs=Math.cos(r),sn=Math.sin(r),n=s.length/4,rope2=mv.rope*mv.rope,m=Infinity,end= -1;
var lim2=lim>0?lim*lim:Infinity;
for(var i=1;i<n;i++){
var dx=s[i*4+1]-px,dz=s[i*4+3]-pz,x=px+dx*cs-dz*sn,z=pz+dx*sn+dz*cs;
if(x*x+z*z>=rope2||dx*dx+dz*dz>=lim2){end=i;break;}
var t=s[i*4];
if(s[i*4+2]>mv.maxY||t<=mv.react)continue;
var tt=t-mv.react,run=tt<mv.ta?0.5*mv.a*tt*tt:mv.v*(tt-mv.ta/2);
for(var j=0;j<men.length;j++){
if(men[j].d>lim)continue;
var fx=x-men[j].x,fz=z-men[j].z,v=Math.sqrt(fx*fx+fz*fz)-mv.reach-run;
if(v<m)m=v;
}
}
return end<0? -Infinity:m;
}


function groundFirstStop(men,s,px,pz,mv,need){
var n=s.length/4,rope2=mv.rope*mv.rope;
for(var i=1;i<n;i++){
var x=s[i*4+1],z=s[i*4+3];
if(x*x+z*z>=rope2)return-1;
var t=s[i*4];
if(s[i*4+2]>mv.maxY||t<=mv.react)continue;
var tt=t-mv.react,run=tt<mv.ta?0.5*mv.a*tt*tt:mv.v*(tt-mv.ta/2),best= -1,bv=need;
for(var j=0;j<men.length;j++){
var fx=x-men[j].x,fz=z-men[j].z,v=Math.sqrt(fx*fx+fz*fz)-mv.reach-run;
if(v<bv){bv=v;best=j;}
}
if(best>=0)return men[best].d;
}
return-1;
}


function groundGap(o,pos,sp,theta,el,difficultyId){
var GG=TUNING.groundGap,Ph=TC.Physics,F=o.field;
if(!GG|| !(GG.k>0)|| !F|| !F.length|| !Ph||typeof Ph.simulateHit!=='function'|| !(sp>0))return 0;
var men=[];
var bp=o.bowlerPos||(TC.Fielding&&TC.Fielding.DEFAULT_BOWLER_POS);
for(var i=0;i<=F.length;i++){
var f=i<F.length?F[i]:bp;
if(f&&isFinite(f.x)&&isFinite(f.z))men.push({x: +f.x,z: +f.z,d:Math.sqrt((f.x-pos.x)*(f.x-pos.x)+(f.z-pos.z)*(f.z-pos.z))});
}
if(!men.length)return 0;
var hit=Ph.simulateHit({pos:pos,vel:Ph.velocityFromAngles(sp,theta,el)});
if(!hit|| !hit.samples||(hit.boundary&&hit.boundary.onFull))return 0;
var FL=C.FIELDER,D=C.DIFFICULTY[difficultyId]||C.DIFFICULTY.normal,sk=D&&D.fieldSkill>0?D.fieldSkill:1;
var FT=TC.Fielding&&TC.Fielding.TUNING;
var mv={v:FL.SPEED*sk,a:FL.ACCEL*sk,react:FL.REACTION_S,reach:FL.DIVE_REACH,maxY:FT&&FT.groundMaxY>0?FT.groundMaxY:1.1,
rope:C.BOUNDARY_RADIUS};
mv.ta=mv.v/mv.a;
var d1=groundFirstStop(men,hit.samples,pos.x,pos.z,mv,GG.need);
if(d1<0)return 0;
var lim=d1+num(GG.ring,6);
for(var dd=GG.step;dd<=GG.window+1e-9;dd+=GG.step){
var mp=groundGapMargin(men,hit.samples,pos.x,pos.z,dd,mv,lim),mm=groundGapMargin(men,hit.samples,pos.x,pos.z,-dd,mv,lim);
if(mp>=GG.need||mm>=GG.need)return(mp>=mm?dd: -dd)*GG.k;
}
return 0;
}






function gapLean(o,c){
var la=c&&c.launchAngles,L=c&&c.launch;
if(!o|| !la|| !L|| !L.pos|| !c.gapKind|| !o.field)return 0;
var di=o.difficultyId||(o.delivery&&o.delivery.difficultyId);
if(c.gapKind==='loft')return loftGap(o.field,L.pos,la.speed,la.theta,la.elevation,di)*num(c.gapShare,1);
if(c.gapKind==='ground')return groundGap(o,L.pos,la.speed,la.theta,la.elevation,di);
return 0;
}


function compatibility(shot,lofted,d,traj){
var tab=COMPAT[shot];if(!tab)return 0;
var li=lenIdx(d),ci=lineIdx(d);
var y=arrivalY(traj);
var bouncer=y>TUNING.bouncerHeight;
if(bouncer&&li<4)li=4;
var c=tab[li][ci];
var duck=shot==='back'||shot==='block';
if(lofted&&shot!=='block')c*=LOFT_MOD[shot][li];
if(bouncer&& !lofted&& !duck)c*=0.55;
if(bouncer&&y>TUNING.duckHeight&& !duck)c*=0.6;
return clamp(c,0,1);
}








function playerOn(o,heat){
if(o.player===true||o.player===false)return o.player;
return o.safePerfect===true|| !!heat;
}



function pressAtStumps(press,d,traj,lofted){
var ci=lineIdx(d);
if(ci===2)return true;
if(press!=='leg'||ci!==1||d.wideYorker||lofted)return false;
return!!(traj&&traj.hitsStumps)||num(d.lineX,1)<=TUNING.press.offStump;
}







function pressStroke(press,d,traj,player,lofted){
if(press==='block')return{stroke:'block',lean:0,compat:compatibility('block',false,d,traj)};
var c0=compatibility(press,false,d,traj);
if(!player||(press!=='leg'&&press!=='off'))return{stroke:press,lean:0,compat:c0};
var li=lenIdx(d),bouncer=arrivalY(traj)>TUNING.bouncerHeight;
var out={stroke:press,lean:0,compat:c0};
if(bouncer)return out;
if(li<=2&&pressAtStumps(press,d,traj,lofted)){
var sc=compatibility('straight',false,d,traj);
if(sc>out.compat){out.stroke='straight';out.lean=press==='leg'? -1:1;out.compat=sc;}
}
if(press==='off'&&li===3&&lineIdx(d)>=2){
var bk=compatibility('back',false,d,traj);
if(bk>out.compat){out.stroke='back';out.lean=0;out.compat=bk;}
}
return out;
}


function looseBall(d,traj){
if(!d||d.isWide)return false;
if(d.fullToss)return true;
var x=num(d.lineX,0),L=d.length,y=arrivalY(traj);
if(y>TUNING.bouncerHeight)return false;
if(L==='full')return x>0.3||x< -0.2;
if(L==='short')return y<0.95||x>0.35;
if(L==='good')return x>0.55||x< -0.3;
return false;
}

function pressCompat(press,lofted,d,traj,player){
if(press==='block')return compatibility('block',false,d,traj);
var ps=pressStroke(press,d,traj,player!==false,lofted);
return compatibility(ps.stroke,!!lofted,d,traj);
}


function driveAim(lean,tq,li){
var P=TUNING.press,aim=lean<0?P.legAim:P.offAim;
var s=clamp((tq-P.straightQ[0])/Math.max(1e-6,P.straightQ[1]-P.straightQ[0]),0,1);
if(li===2)s*=P.goodLen;
else if(li>2)s=0;
return aim[1]+(aim[0]-aim[1])*s;
}


function driveName(lean,lofted,theta,L){
var straightish=Math.abs(theta)<13;
if(L==='yorker'&& !lofted)return{name:'Dig Out',anim:'drive_straight'};

if(straightish&&lofted&&(L==='short'||L==='bouncer'))return{name:'Flat Bat',anim:'flat_six'};
if(straightish)return lofted?{name:'Lofted Drive',anim:'loft_straight'}:{name:'Straight Drive',anim:'drive_straight'};
if(lean<0)return lofted?{name:'Lofted On Drive',anim:'loft_leg'}:{name:'On Drive',anim:'drive_leg'};
return lofted?{name:'Lofted Off Drive',anim:'loft_off'}:{name:'Off Drive',anim:'drive_off'};
}


function shotInfo(shot,lofted,d,traj){
var li=lenIdx(d),ci=lineIdx(d);
var y=arrivalY(traj);
var bouncer=y>TUNING.bouncerHeight;
var spin=d.bowlerType==='spin';
var L=bouncer?'bouncer':d.length;
var name,anim,power=1;
if(shot==='straight'){
if(L==='yorker'&& !lofted){name='Dig Out';anim='drive_straight';power=0.5;}
else if(lofted&&(L==='short'||L==='bouncer')){name='Flat Bat';anim='flat_six';power=1.0;}
else if(lofted){name='Lofted Drive';anim='loft_straight';power=1.0;}
else{name='Straight Drive';anim='drive_straight';power=1.0;}
}else if(shot==='off'){
if(L==='short'||L==='bouncer'){
if(lofted||L==='bouncer'){name='Upper Cut';power=0.92;}else{name='Cut';power=0.96;}
anim='cut';
}else if(L==='yorker'&& !lofted){name='Squeeze';anim='drive_off';power=0.6;}
else if(lofted){name='Lofted Cover Drive';anim='loft_off';power=0.97;}
else{name=ci===0?'Square Drive':'Cover Drive';anim='drive_off';power=0.97;}
}else if(shot==='leg'){
if(L==='bouncer'){name='Hook';anim='hook';power=0.98;}
else if(L==='short'){name='Pull';anim=lofted?'loft_pull':'pull';power=1.0;}
else if(lofted){
if(spin&&L!=='yorker'){name='Slog Sweep';anim='slog_sweep';power=1.0;}

else if(L==='good'){name='Slog';anim='loft_leg';power=0.98;}
else{name='Lofted Flick';anim='loft_flick';power=0.98;}
}else if(L==='good'){name='Clip';anim='drive_leg';power=0.92;}
else{name='Flick';anim='drive_leg';power=0.9;}
}else if(shot==='block'){
name=L==='yorker'?'Dig Out':L==='full'?'Forward Defence':L==='good'?'Block':'Back-foot Defence';
anim='defend';power=TUNING.block.power;
}else{

if(lofted&&(L==='short'||L==='bouncer')){name='Flat Bat';anim='flat_six';power=0.9;}
else if(lofted&&L!=='yorker'){name='Lofted Punch';anim='loft_straight';power=0.9;}
else if(L==='yorker'){name='Dig Out';anim='defend';power=0.45;}
else if(L==='full'){name='Block';anim='defend';power=0.36;}
else{name='Back-foot Punch';anim='punch';power=0.82;}
}
var tab=ANGLE[shot]||ANGLE.straight;
var angle=tab[bouncer?4:li][ci];
if(shot==='leg'&&lofted&&spin&&L!=='yorker'&&L!=='short'&&L!=='bouncer')angle-=18;
if(shot==='back'&&li===4)angle=20;


if(anim==='flat_six')angle=Math.round(angle*FLAT_STRAIGHT);
return{name:name,anim:anim,angle:angle,power:power,bouncer:bouncer,lengthKey:L};
}





function acrossTheLine(shot,d,traj){
if(!traj|| !traj.hitsStumps||arrivalY(traj)>TUNING.bouncerHeight)return false;
var li=lenIdx(d),ci=lineIdx(d);
if(li>2)return false;
if(shot==='leg')return ci<=1;
if(shot==='off')return ci>=3||(ci===2&&li<=1);
return false;
}



function missOutcomeFor(d,traj){
if(traj.padHit&&traj.hitsStumps&& !traj.pitchedOutsideLeg)return{outcome:'lbw',t:traj.padHit.t};
if(traj.padHit)return{outcome:'pad_not_out',t:traj.padHit.t};
if(traj.hitsStumps)return{outcome:'bowled',t:traj.atStumps.t};
if(d.isWide||Math.abs(d.lineX)>0.9)return{outcome:'wide',t:traj.keeper.t};
return{outcome:'beaten',t:traj.keeper.t};
}

function baseContact(o,timing){
var d=o.delivery,traj=o.traj;
return{
connected:false,edge:'none',
shot:o.shot||null,lofted: !!o.lofted,
shotName:'Leave',anim:'leave',
timing:timing,quality:0,
launch:null,launchT:traj.arrival.t,
missOutcome:null,missT:null,
freeHit: !!o.freeHit,
compat:0,
bouncer:arrivalY(traj)>TUNING.bouncerHeight,
deliveryLine:d.line,deliveryLength:d.length,
deliveryType:d.bowlerType||null
};
}

function applyMiss(c,d,traj){
var m=missOutcomeFor(d,traj);
c.connected=false;
c.missOutcome=m.outcome;
c.missT=m.t;
c.launch=null;
return c;
}


function swingMiss(c,traj){
if(c.anim&&c.anim!=='miss'&&c.anim!=='duck'&&c.anim!=='leave')c.missClip=c.anim;

if(c.shotName==='On Drive'&&c.missClip==='drive_leg')c.missClip='drive_on';
if(c.shotName==='Lofted On Drive'&&c.missClip==='loft_leg')c.missClip='loft_on';
c.anim='miss';c.launchT=traj.arrival.t;c.swingAndMiss=true;
return c;
}


function edgeTypeFor(shot,side,d,traj,lofted,rng){
var y=arrivalY(traj);
var ci=lineIdx(d);
var short=y>0.95||d.length==='short'||d.length==='bouncer';
var r=rnd(rng);
if(short&&(shot==='leg'||shot==='straight'||(lofted&&shot!=='off')))return r<0.8?'top':'inside';
if(shot==='leg'){
if(ci<=1)return r<0.6?'leading':'outside';
return side==='early'?(r<0.6?'leading':'inside'):(r<0.7?'inside':'leading');
}
if(shot==='off'){
if(ci>=3)return r<0.75?'inside':'top';
if(ci===2)return side==='late'?(r<0.55?'outside':'inside'):(r<0.6?'inside':'outside');
return side==='early'?(r<0.4?'inside':'outside'):'outside';
}
if(shot==='straight'){
if(side==='late')return r<0.65?'outside':'inside';
return r<0.55?'inside':'leading';
}

if(side==='late')return r<0.65?'outside':'inside';
return r<0.6?'inside':'outside';
}

function contactPoint(traj){
var a=traj.arrival;
return{x:a.x,y:Math.max(a.y,0.1),z:isFinite(a.z)?a.z:C.CONTACT_Z};
}






function applyEdge(c,type,info,o,rng,eo){
var d=o.delivery,traj=o.traj;
var V=TC.Physics.velocityFromAngles;
var vIn=traj.arrivalSpeed||d.speed*0.85;
var pos=contactPoint(traj);
var theta,el,sp;
c.edge=type;
c.quality=0.12+0.12*rnd(rng);
if(eo){c.edgeKind=eo.kind||type;c.edgeCause=eo.cause||null;}
if(eo&&(eo.kind==='bat_pad'||eo.kind==='glove'))return lineLaunch(c,eo.kind,d,traj,pos,vIn,rng);
var poP=eo&&typeof eo.playedOn==='number'?eo.playedOn:TUNING.playedOnShare;
if(type==='inside'&&Math.abs(d.lineX)<=0.3&&rnd(rng)<poP){
if(eo)c.edgeKind='played_on';

var tx=clamp(d.lineX*0.5,-0.1,0.1),ty=0.3,tz=C.PITCH.STRIKER_STUMPS_Z;
var dx=tx-pos.x,dy=ty-pos.y,dz=tz-pos.z;
var dist=Math.sqrt(dx*dx+dy*dy+dz*dz);
sp=rrange(rng,6,10);
c.connected=false;
c.missOutcome='played_on';
c.launch={pos:pos,vel:{x:dx/dist*sp,y:dy/dist*sp,z:dz/dist*sp}};
c.missT=c.launchT+dist/sp;
return c;
}
var thick=(type==='outside'||type==='inside')&&
(eo&&typeof eo.thick==='boolean'?eo.thick:rnd(rng)<TUNING.thickEdgeShare);
c.thickEdge=thick;
if(eo&&(type==='outside'||type==='inside'))c.edgeKind=thick?'thick':'thin';
if(eo&&(type==='outside'||type==='inside')){


if(type==='outside'){
if(thick){theta=rrange(rng,118,148);el=rrange(rng,-5,11);sp=vIn*rrange(rng,0.6,0.95);}
else{theta=rrange(rng,146,175);el=rrange(rng,-6,9);sp=vIn*rrange(rng,0.55,0.85);}
}else if(thick){theta= -rrange(rng,118,150);el=rrange(rng,-8,6);sp=vIn*rrange(rng,0.45,0.75);}
else{theta= -rrange(rng,150,178);el=rrange(rng,-18,4);sp=vIn*rrange(rng,0.3,0.6);}
}else if(type==='outside'){
if(thick){theta=rrange(rng,116,146);el=rrange(rng,-7,7);sp=vIn*rrange(rng,0.7,1.0);}
else{theta=rrange(rng,140,175);el=rrange(rng,-14,8);sp=vIn*rrange(rng,0.5,0.9);}
}else if(type==='inside'){
if(thick){theta= -rrange(rng,118,150);el=rrange(rng,-9,3);sp=vIn*rrange(rng,0.5,0.8);}
else{theta= -rrange(rng,145,178);el=rrange(rng,-26,-2);sp=vIn*rrange(rng,0.25,0.55);}
}else if(type==='top'){
theta=info.angle< -60? -rrange(rng,110,175):info.angle+gauss(rng,0,38);
el=rrange(rng,50,76);sp=rrange(rng,12,22);
}else{
theta=rrange(rng,18,80);el=rrange(rng,12,38);sp=rrange(rng,10,18);
}

if(c.stroke==='block'&&(type==='outside'||type==='inside'))sp*=TUNING.block.edgeSpeed;
c.connected=true;
c.launch={pos:pos,vel:V(sp,theta,el)};
c.launchAngles={theta:theta,elevation:el,speed:sp};
return c;
}


function groundEdge(c,traj,rng){
var SBL=TUNING.shortBall,a=c.launchAngles,off=c.edge==='outside';
var th=off?clamp(Math.abs(a.theta),112,142): -clamp(Math.abs(a.theta),112,145);
var el= -Math.atan2(Math.max(0,contactPoint(traj).y-SBL.ground),rrange(rng,SBL.landFine[0],SBL.landFine[1]))*180/Math.PI;
var sp=Math.max(a.speed,(traj.arrivalSpeed||25)*0.55);
c.thickEdge=true;
if(c.edgeKind==='thin'||c.edgeKind==='thick'|| !c.edgeKind)c.edgeKind='thick';
c.launch={pos:c.launch.pos,vel:TC.Physics.velocityFromAngles(sp,th,el)};
c.launchAngles={theta:th,elevation:el,speed:sp};
return c;
}


function shortTop(c,rng){
var T=TUNING.shortBall.topShort,a=c.launchAngles,el=rrange(rng,T.el[0],T.el[1]),sp=rrange(rng,T.sp[0],T.sp[1]);
c.topShort=true;
c.launch={pos:c.launch.pos,vel:TC.Physics.velocityFromAngles(sp,a.theta,el)};
c.launchAngles={theta:a.theta,elevation:el,speed:sp};
return c;
}


function lineLaunch(c,kind,d,traj,pos,vIn,rng){
var theta,el,sp;
if(kind==='bat_pad'){
c.edge='inside';
theta=rnd(rng)<0.72? -rrange(rng,52,112):rrange(rng,58,104);
el=rrange(rng,22,52);sp=rrange(rng,4,8.5);
pos={x:pos.x-0.12,y:Math.max(0.35,Math.min(0.7,pos.y)),z:pos.z+0.25};
}else{
c.edge=rnd(rng)<0.74?'outside':'inside';
theta=c.edge==='outside'?rrange(rng,120,174): -rrange(rng,122,172);
el=rrange(rng,10,36);sp=Math.max(6,vIn*rrange(rng,0.22,0.42));
pos={x:pos.x,y:Math.max(pos.y,0.95),z:pos.z};
}
c.thickEdge=false;
c.connected=true;
c.launch={pos:pos,vel:TC.Physics.velocityFromAngles(sp,theta,el)};
c.launchAngles={theta:theta,elevation:el,speed:sp};
return c;
}




function lineOn(o,heat){
if(o.lateEdges===true||o.lateEdges===false)return o.lateEdges;
if(TUNING.line.off)return false;
return!!(heat||(o.delivery&&typeof o.delivery.quality==='number'));
}










function lateMovement(d,traj){
var L=TUNING.line,out={x:0,y:0,swing:0,seam:0,z:0,dir:null,cause:null};
if(!d|| !traj|| !traj.arrival)return out;
var a=num(d.swing,0),v=num(d.turn,0),spin=d.bowlerType==='spin';
var ta=traj.arrival.t,tb=traj.bounce?traj.bounce.t:ta,tc=ta-L.react,h=num(d.bounceH,0.88);
var sw,se=0;
if(d.fullToss|| !(tb<ta-1e-3)){
var tf=Math.min(L.swingReact,ta);
sw=0.5*a*tf*tf;
}else{
var after=ta-tb,tl=clamp(tb-(ta-L.swingReact),0,tb);
sw=0.5*a*tl*tl+a*tl*h*after;
var vis=clamp(1-Math.max(0,tc-tb)/L.see,L.seenMin,1);


var ex=typeof d.expectTurn==='number'&&isFinite(d.expectTurn)?d.expectTurn:spin?v*L.spinRead:0;
var vl=v-ex;
se=vl*after*vis*(spin?L.spinLate:1);
}
if(spin)sw*=L.driftK;
var x=sw+se;
out.x=x;out.swing=sw;out.seam=se;
out.y=typeof d.bounceSurprise==='number'&&isFinite(d.bounceSurprise)?clamp(d.bounceSurprise,-0.4,0.4):0;
out.z=Math.min(L.zMax,Math.abs(x)/L.m0);
out.dir=Math.abs(x)<0.004?null:x>0?'away':'in';
out.cause= !out.dir?null:spin?'spin':Math.abs(sw)>=Math.abs(se)?'swing':'seam';
return out;
}


function lineExposure(shot,lofted,traj,lm,info){
var L=TUNING.line;
if(!lm.dir)return 0;
var bx=traj.arrival.x,lk=info.bouncer?'bouncer':info.lengthKey;
var shortB=lk==='short'||lk==='bouncer',k;
if(lm.dir==='away'){
k=num(L.away[shot],0.9);
if(shot==='off'&&shortB)k*=L.cutAway;
if(bx<L.corridor[0])k*=L.padsAway;
else if(bx>L.corridor[1])k*=L.wideOff;
else if(bx>=L.channel[0]&&bx<=L.channel[1])k*=L.channel[2];
}else{
k=num(L.into[shot],0.9);
if(bx>L.corridor[1]+0.2)k*=0.7;
else if(bx<L.corridor[0]-0.1)k*=L.downLeg;
else if(bx>=L.gate[0]&&bx<=L.gate[1])k*=L.gate[2];
}
k*=num(L.len[lk],1);
if(shortB&&shot==='straight')k*=L.frontShort;
if(lofted)k*=L.loft;
return k;
}





function lineCheck(c,o,lm,info,grade,edgeMul,DF,fk,rng){

var L=TUNING.line,traj=o.traj,d=o.delivery,shot=c.stroke||o.shot;
var zx=lm.z*lineExposure(shot,!!c.lofted,traj,lm,info);
var lk=info.bouncer?'bouncer':info.lengthKey;

var zy=Math.abs(lm.y)/0.1*L.bounceK*(lm.y>0?(lk==='yorker'||lk==='full'?0.4:1):(lk==='short'||lk==='bouncer'?0.5:1));

var zh=0;
if(shot==='leg'&&(lk==='short'||lk==='bouncer')){
var vs=num(traj.arrivalSpeed,num(d.speed,30))/34;
zh=L.hurry*vs*vs*clamp((traj.arrival.y-0.9)/0.5,0,1.6);
}
var z=Math.min(L.zMax,Math.sqrt(zx*zx+zy*zy+zh*zh));
if(!(z>0.02))return null;
var ts=o.mods&&typeof o.mods.timingScale==='number'&&o.mods.timingScale>0?o.mods.timingScale:1;
var p=num(L.base[grade],0)*Math.pow(z,L.pow)*edgeMul*Math.pow(1/ts,L.skillK)*fk*
(DF?num(DF.edge,1):1)*clamp(num(d.lineK,1),0.3,L.kMax);
if(!(p>0)||rnd(rng)>=Math.min(L.cap,p))return null;
var comp=zh>=zx&&zh>=zy?'hurry':zy>zx?'bounce':'line';
c.late={x:Math.round(lm.x*1000)/1000,y:Math.round(lm.y*1000)/1000,z:Math.round(z*100)/100,
cause:comp==='hurry'?'pace':comp==='bounce'?'bounce':lm.cause};
if(comp==='hurry')return applyEdge(c,'top',info,o,rng,{kind:'top',cause:'pace'});
if(comp==='bounce'&&lm.y>0){
if(shot==='leg')return applyEdge(c,'top',info,o,rng,{kind:'top',cause:'bounce'});
return applyEdge(c,'outside',info,o,rng,{kind:'glove',cause:'bounce'});
}
var beatF=clamp((z-L.beatK[0])/(L.beatK[1]-L.beatK[0]),0,1);
if(comp==='bounce'||rnd(rng)<L.beatShare[0]+(L.beatShare[1]-L.beatShare[0])*beatF){

c.beaten=comp==='bounce'?'under':lm.dir==='away'?'outside':'inside';
swingMiss(c,traj);
return applyMiss(c,d,traj);
}
var thinF=clamp((z-0.5)/Math.max(0.1,2*L.thinZ-0.5),0,1);
var thin=rnd(rng)<L.thinShare[0]+(L.thinShare[1]-L.thinShare[0])*thinF;
if(lm.dir==='away'){

if(shot==='leg'&&rnd(rng)<0.5)return applyEdge(c,'leading',info,o,rng,{kind:'leading',cause:lm.cause});
return applyEdge(c,'outside',info,o,rng,{thick: !thin,cause:lm.cause});
}

var bp=(d.bowlerType==='spin'?L.batPad.spin:L.batPad.pace)*(shot==='back'||shot==='block'||DF?L.batPad.defence:1);
if(shot!=='leg'&&lk!=='short'&&lk!=='bouncer'&&rnd(rng)<bp){
return applyEdge(c,'inside',info,o,rng,{kind:'bat_pad',cause:lm.cause});
}
return applyEdge(c,'inside',info,o,rng,{thick: !thin,cause:lm.cause,playedOn:L.playedOn});
}
























function cheatRules(o){
var Ph=TC.Physics,r=Ph&&typeof Ph.rules==='function'?Ph.rules():null;
return r&&o&&(o.player||r.who==='all')?r:null;
}

function cheatAll(){var Ph=TC.Physics;return Ph&&typeof Ph.rules==='function'?Ph.rules():null;}
function cheatBat(o,bat){
var m=o.mods||{},nm={},k,no={};
for(k in m)if(Object.prototype.hasOwnProperty.call(m,k))nm[k]=m[k];
nm.timingScale=(typeof m.timingScale==='number'&&m.timingScale>0?m.timingScale:1)*Math.sqrt(bat);
nm.edgeMul=(typeof m.edgeMul==='number'?m.edgeMul:1)/bat;
for(k in o)if(Object.prototype.hasOwnProperty.call(o,k))no[k]=o[k];
no.mods=nm;
return no;
}


function cheatWk(o,cr){

if(cr&&o.player)return(cr.mywkt>=0?cr.mywkt:1)*(cr.who==='all'&&cr.wkt>=0?cr.wkt:1);
var m=o&&o.mods;
return m&&typeof m.cheatWk==='number'&&m.cheatWk>=0?m.cheatWk:1;
}

function wicketish(c){
var m=c.missOutcome;
return c.connected? !!(c.edge&&c.edge!=='none'):(m==='bowled'||m==='lbw'||m==='played_on'||m==='stumped');
}

function cheatErr(o,k){
var m=o.mods||{},nm={},n,no={};
for(n in m)if(Object.prototype.hasOwnProperty.call(m,n))nm[n]=m[n];
nm.cheatErr=k;
for(n in o)if(Object.prototype.hasOwnProperty.call(o,n))no[n]=o[n];
no.mods=nm;
return no;
}
function resolveContact(o){
var cr=cheatRules(o),ca=cheatAll();
if(cr&&cr.bat>0&&cr.bat!==1)o=cheatBat(o,cr.bat);




var wk=ca?cheatWk(o,cr):1,ek=ca&&ca.edge>=0?ca.edge:1;
if(ca&&ek!==1)o=cheatErr(o,ek);
var c=resolveCore(o);
if(cr&&o.player&&wk>1&& !wicketish(c)){
var more=Math.floor(wk-1)+(rnd(o.rng||Math.random)<(wk-1)%1?1:0);
for(var ri=0;ri<more&& !wicketish(c);ri++){var c2=resolveCore(o);if(wicketish(c2)){c=c2;c.cheat=true;}}
}
var d=o.delivery,traj=o.traj;



if(o.heat&&c.missOutcome==='bowled'&& !c.connected&&(!c.edge||c.edge==='none')&&c.shot&& !c.perfect&&
(d.length==='yorker'||d.length==='full'||d.length==='good')&& !traj.pitchedOutsideLeg&&
typeof o.deltaMs==='number'&&o.deltaMs<=TUNING.line.lbwBy&&rnd(o.rng||Math.random)<TUNING.line.lbwPad){
c.missOutcome='lbw';c.padFirst=true;c.missT=traj.arrival.t;
}



if(c.sbGround&&c.connected&&c.launchAngles&&(c.edge==='outside'||c.edge==='inside')&&
c.edgeKind!=='played_on'&&c.edgeKind!=='bat_pad'&&c.edgeKind!=='glove')groundEdge(c,traj,o.rng||Math.random);

if(c.sbTopShort&&c.connected&&c.launchAngles&&c.edge==='top')shortTop(c,o.rng||Math.random);
var pressed=o.deltaMs!==null&&o.deltaMs!==undefined&&STROKES.indexOf(o.shot)>=0;

var pl=playerOn(o,o.heat);
c.compat=pressed?compatibility(c.stroke||o.shot,!!c.lofted,d,traj):0;
c.advice=adviceFor(d,traj,pressed?o.shot:null,pressed&& !!c.lofted,pl);


var cd=o.conditions||d.cond;
if(cd&&c.launch&&typeof cd.outfield==='number'&&cd.outfield>0&&cd.outfield!==1)c.launch.outfield=cd.outfield;
if(cr&&c.connected&&c.launch&&c.launch.vel&&cr.power>0&&cr.power!==1){
var v=c.launch.vel;
c.launch.vel={x:v.x*cr.power,y:v.y*cr.power,z:v.z*cr.power};
if(c.launchAngles)c.launchAngles.speed*=cr.power;
c.cheat=true;
}


var ur=cheatAll();
if(ur&&ur.umpire>0&& !c.connected&&c.missOutcome==='pad_not_out'){c.missOutcome='lbw';c.cheat=true;}
else if(ur&&ur.umpire<0&& !c.connected&&c.missOutcome==='lbw'){c.missOutcome='pad_not_out';c.padFirst=false;c.cheat=true;}


if(cr&&c.connected&&c.launch&&cr.outfield>0&&cr.outfield!==1){
c.launch.outfield=(c.launch.outfield>0?c.launch.outfield:1)*cr.outfield;
c.cheat=true;
}


var wmo=c.missOutcome;
if(ca&&wk<1&& !c.connected&&(wmo==='bowled'||wmo==='lbw'||wmo==='played_on'||wmo==='stumped')&&rnd(o.rng||Math.random)>=wk){
c.missOutcome=wmo==='stumped'?'beaten':'pad_not_out';c.padFirst=false;c.cheat=true;c.cheatSaved=true;
}


var hk=(cr&&cr.held>=0?cr.held:1)*wk,fs=cr&&cr.fielders>0?cr.fielders:1;
var good= !!(cr&&c.connected&&(!c.edge||c.edge==='none')&&c.timing&&(c.timing.grade==='perfect'||c.timing.grade==='good'));
var bk=good&&cr.bound>=0?cr.bound:1;
if(ca&&c.connected&&(hk!==1||fs!==1||bk>1)){
c.cheatField={held:hk,speed:fs};
if(bk>1)c.cheatField.bound=bk;
c.cheat=true;
}
if(bk<1){
var hs0=c.heatSave&&c.heatSave.armed?c.heatSave:null;
c.heatSave={armed:true,p:1-(1-(hs0?hs0.p:0))*bk,twoP:hs0?hs0.twoP:0.3,streak:hs0?hs0.streak:0,cheat:true};
c.cheat=true;
}
return c;
}

function resolveCore(o){
var d=o.delivery,traj=o.traj,rng=o.rng||Math.random;
var shot=o.shot,lofted= !!o.lofted;
var mods=o.mods||null;

var heat=heatOf(o.heat);
var fc=heat?formatCfg(heat.format):null,F=fc?fc.cfg:null;
var eye=eyeOf(o.eye);
if(eye&&F)eye=scaleEye(eye,F.eye);

var TT=testOf(heat),lmT=TT&&lineOn(o,heat)?lateMovement(d,traj):null;
var w=o.windows||windows(o.difficultyId||d.difficultyId,mods,
(o.pressure||o.onFire||eye||F||o.advanced||o.tap)?{pressure: !!o.pressure,onFire: !!o.onFire,eye:eye,heat:heat,eyeScaled: !!F,late:lmT?lmT.z:0,advanced: !!o.advanced,tap: !!o.tap&& !o.advanced}:null);
var edgeMul=mods&&typeof mods.edgeMul==='number'?clamp(mods.edgeMul,0,2):1;
var noiseMul=mods&&typeof mods.noiseMul==='number'?clamp(mods.noiseMul,0,2):1;
var powerMul=mods&&typeof mods.powerMul==='number'?clamp(mods.powerMul,0.5,1.5):1;
var loftPowerMul=powerMul;
if(eye){edgeMul=clamp(edgeMul*eye.edgeMul,0,2);loftPowerMul=clamp(powerMul*eye.powerMul,0.5,1.5);}

if(mods&&typeof mods.loftMul==='number'&&mods.loftMul>0&&mods.loftMul!==1)loftPowerMul=clamp(loftPowerMul*clamp(mods.loftMul,0.8,1.2),0.5,1.5);
if(F){

var disc=clamp(+heat.discipline||0,0,1);
edgeMul=clamp(edgeMul*num(F.edge,1)*(1-num(F.leave&&F.leave.edge,0)*disc),0,2);
}

if(mods&&typeof mods.cheatErr==='number'&&mods.cheatErr>=0&&mods.cheatErr!==1&&cheatAll())edgeMul=clamp(edgeMul*mods.cheatErr,0,10);
var upMul=mods&&typeof mods.uppishMul==='number'?clamp(mods.uppishMul,0,1.5):1;
var delta=o.deltaMs;
var pressed=delta!==null&&delta!==undefined&&STROKES.indexOf(shot)>=0;

var safeRule=o.safePerfect===true||o.safePerfect===false?o.safePerfect: !!(heat||TUNING.safePerfect);

var LN=lineOn(o,heat)?TUNING.line:null;
var RL=F?realismOf(o.difficultyId||d.difficultyId):1;
var fk=LN&&fc?num(LN.heat[fc.key],1)*RL:1;

if(!pressed){
var cl=baseContact(o,{grade:'leave',side:'on',deltaMs:null,quality:0});
cl.shot=null;cl.lofted=false;
if(arrivalY(traj)>1.35){cl.shotName='Duck';cl.anim='duck';}
if(fc)cl.format=fc.key;
return applyMiss(cl,d,traj);
}

var tg=gradeTiming(delta,w);
var timing={grade:tg.grade,side:tg.side,deltaMs:delta,quality:tg.quality};
var c=baseContact(o,timing);
if(LN)c.line=true;
if(lmT)c.lateZ=Math.round(lmT.z*1000)/1000;


var player=playerOn(o,heat);
var ps=pressStroke(shot,d,traj,player,lofted),stroke=ps.stroke,lean=ps.lean;





var SDV=TUNING.press.straight,sDrive=false,pro=player&&o.pro===true;
if(pro&&SDV&&tg.grade==='perfect'&& !lofted&&(shot==='leg'||shot==='off')&&lenIdx(d)===SDV.len&&
Math.abs(num(d.lineX,1))<=SDV.x&& !d.wideYorker&&arrivalY(traj)<=TUNING.bouncerHeight&&
fc&&byFormat(TUNING.gap.k,fc.key,1)>0){stroke='straight';lean=shot==='leg'? -1:1;sDrive=true;}
var BLK=stroke==='block'?TUNING.block:null;
if(BLK)lofted=false;
c.stroke=stroke;c.lofted=lofted;
if(lean)c.lean=lean;
if(player)c.player=true;
var info=shotInfo(stroke,lofted,d,traj);
var perfect=tg.grade==='perfect';
c.perfect=perfect;

c.safe=(perfect||(tg.grade==='good'&& !!diffCfg(o.difficultyId||d.difficultyId).safeGood&&player))&&safeRule;
if(fc)c.format=fc.key;
c.shotName=info.name;c.anim=info.anim;
c.launchT=traj.arrival.t+Math.max(0,delta)/1000;


if((stroke==='back'||BLK)&&info.bouncer){
c.shotName='Duck';c.anim='duck';
c.launchT=traj.arrival.t;
applyMiss(c,d,traj);
if(c.missOutcome==='bowled'||c.missOutcome==='lbw'||c.missOutcome==='pad_not_out')c.missOutcome='beaten';
c.missT=traj.keeper.t;
return c;
}

if(tg.grade==='miss'){
swingMiss(c,traj);
if(LN)c.why='timing';
return applyMiss(c,d,traj);
}

var compat=compatibility(stroke,lofted,d,traj);
var groundCompat=lofted?compatibility(stroke,false,d,traj):compat;



if(player&& !lofted&&(stroke==='off'||stroke==='leg'||stroke==='back')&&arrivalY(traj)>TUNING.bouncerHeight&&
arrivalY(traj)<=TUNING.shortBall.headY&&(d.length==='short'||d.length==='bouncer')&&COMPAT[stroke]){
compat=groundCompat=Math.max(compat,COMPAT[stroke][3][lineIdx(d)]);
}

var hookHigh= !!(player&& !lofted&&stroke==='leg'&&arrivalY(traj)>TUNING.shortBall.headY&&arrivalY(traj)<=TUNING.shortBall.hookY&&
(d.length==='short'||d.length==='bouncer'));
if(hookHigh)compat=groundCompat=Math.max(compat,COMPAT.leg[4][lineIdx(d)]);



var cutHigh= !!(player&& !lofted&&stroke==='off'&&arrivalY(traj)>TUNING.shortBall.headY&&arrivalY(traj)<=TUNING.shortBall.hookY&&
(d.length==='short'||d.length==='bouncer'));
if(cutHigh)compat=groundCompat=Math.max(compat,COMPAT.off[3][lineIdx(d)]);
var bad=1-groundCompat;

var putAway= !!(player&&fc&&(tg.grade==='perfect'||tg.grade==='good')&&groundCompat>=TUNING.sensible.fit&&looseBall(d,traj));
if(putAway)c.loose=true;
c.compat=compat;


var defence= !!(F&&F.defence&& !lofted&& !info.bouncer&&
(BLK||(stroke==='back'&&shot==='back'&&info.lengthKey!=='yorker')));
var DF=defence?F.defence:null;
var lm=LN?(lmT||lateMovement(d,traj)):null;


var SBL=player&& !lofted&& !BLK&&(stroke==='off'||stroke==='leg'||stroke==='back')&&
(info.lengthKey==='short'||info.lengthKey==='bouncer')&&groundCompat>=TUNING.sensible.fit?TUNING.shortBall:null;

var PULL= !!(player&& !lofted&& !BLK&&stroke==='leg'&&(info.lengthKey==='short'||info.lengthKey==='bouncer')&&
arrivalY(traj)<=TUNING.shortBall.hookY);
var SBD=SBL||(PULL?TUNING.shortBall:null),gg=tg.grade==='perfect'||tg.grade==='good';
var sbK= !SBL?1:arrivalY(traj)<=SBL.headY?(gg?SBL.good:tg.grade==='ok'?SBL.ok:1):
hookHigh||cutHigh?(gg?SBL.hook.good:tg.grade==='ok'?SBL.hook.ok:1):1;
if(SBD&&tg.grade!=='edge')c.sbGround=true;

if(PULL&&(gg||(tg.grade==='ok'&&SBL&& !hookHigh)))c.sbTopShort=true;


if(!c.safe){

if(acrossTheLine(stroke,d,traj)){
if(rnd(rng)<(TUNING.ACROSS[tg.grade]||0)*edgeMul){
if(rnd(rng)<TUNING.acrossMissShare){
swingMiss(c,traj);c.acrossTheLine=true;
if(LN)c.why='across';
return applyMiss(c,d,traj);
}
if(LN)c.why='across';
return applyEdge(c,rnd(rng)<0.7?'inside':'leading',info,o,rng);
}
}

var pFail=(TUNING.FAIL[tg.grade]||0)*Math.pow(1-compat,TUNING.FAIL_POW)*edgeMul*(DF?num(DF.fail,1):1)*
(LN?LN.failKeep:1)*(BLK?BLK.fail:1);
if(rnd(rng)<pFail){
var missShare=(stroke==='back'||BLK)&&d.length==='yorker'?0.75:
(stroke==='leg'&&lineIdx(d)<=1)?0.4:
(stroke==='off'&&lineIdx(d)>=2)?0.5:0.35;
if(LN)c.why='shot';
if(rnd(rng)<missShare){
swingMiss(c,traj);
return applyMiss(c,d,traj);
}
var side=tg.side==='on'?(rnd(rng)<0.5?'early':'late'):tg.side;
return applyEdge(c,edgeTypeFor(stroke,side,d,traj,lofted,rng),info,o,rng);
}



if(F&&F.miscue&&(tg.grade==='good'||tg.grade==='ok')){
var pMis=num(F.miscue[tg.grade],0)*RL*edgeMul*(0.5+(1-compat))*(DF?num(DF.edge,1):1)*sbK*
(LN&& !lofted?LN.miscueKeep:1)*(BLK?BLK.edge:1)*
(groundCompat>=TUNING.sensible.fit?byFormat(tg.grade==='good'?TUNING.sensible.good:TUNING.sensible.ok,fc.key,1):1);
if(pMis>0&&rnd(rng)<pMis){
var mside=tg.side==='on'?(rnd(rng)<0.5?'early':'late'):tg.side;
if(LN)c.why='miscue';
return applyEdge(c,edgeTypeFor(stroke,mside,d,traj,lofted,rng),info,o,rng);
}
}

if(tg.grade==='edge'){
var band=w.edge>w.ok?clamp((Math.abs(delta)-w.ok)/(w.edge-w.ok),0,1):1;
var pEdge=(TUNING.edgeBandP[0]+(TUNING.edgeBandP[1]-TUNING.edgeBandP[0])*band)*edgeMul*(DF?num(DF.edge,1):1)*
(LN?LN.bandKeep:1)*(BLK?BLK.band:1);
if(rnd(rng)<pEdge){if(LN)c.why='band';return applyEdge(c,edgeTypeFor(stroke,tg.side,d,traj,lofted,rng),info,o,rng);}
}


if(TT&& !DF&&(tg.grade==='good'||tg.grade==='ok'||tg.grade==='edge')&&goodBall(d,info)){
var pA=num(TT.attack[tg.grade],0)*RL*(lofted?TT.attackLoft:1)*edgeMul;
if(pA>0&&rnd(rng)<pA){
c.why='discipline';
if(traj.hitsStumps&&rnd(rng)<TT.attackBeat){
swingMiss(c,traj);c.beaten='inside';
return applyMiss(c,d,traj);
}
var aw=d.lineX>0.05||(lm&&lm.dir==='away');
return applyEdge(c,aw?'outside':'inside',info,o,rng,{thick:rnd(rng)<0.55,cause:'discipline',
playedOn:aw?0:TUNING.line.playedOn});
}
}

if(LN){
var lfk=(player&&fc&&tg.grade==='good'&&groundCompat>=TUNING.sensible.fit?fk*byFormat(TUNING.sensible.line,fc.key,1):fk)*sbK;
var lc=lineCheck(c,o,lm,info,tg.grade,edgeMul,DF,lfk,rng);
if(lc){lc.why='line';return lc;}
}
}

if(lm&&lm.dir)c.late={x:Math.round(lm.x*1000)/1000,y:Math.round(lm.y*1000)/1000,z:Math.round(lm.z*100)/100,cause:lm.cause};


var eyeLR=eye?eye.loftRisk*(player&&fc?byFormat(TUNING.eyeLoftRisk,fc.key,1)*RL:1):0;
var eyeMis= !!(lofted&&eye&&eye.loftRisk>0&&rnd(rng)<eyeLR);

var cw=TUNING.compatWeight;
var loftQ=lofted?LOFT_Q[stroke][info.bouncer?4:lenIdx(d)]:1;

var sliceWide= !!(lofted&&d.wideYorker&&stroke==='off'&&perfect);
if(sliceWide)loftQ=TUNING.wideYorkerSliceQ;




var GL=TUNING.goodLoft,goodLoft=tg.grade==='good',glK=mods&&typeof mods.goodLoft==='number'?1-clamp(mods.goodLoft,0,1):1;
if(lofted&&F){
if(!perfect)loftQ*=1-(1-num(F.loftQ,1))*RL*(goodLoft?byFormat(GL.q,fc.key,1)*glK:1)*(putAway?1-byFormat(TUNING.loose.loftQ,fc.key,0):1);
if(F.loftLen)loftQ*=num(F.loftLen[info.bouncer?'bouncer':(d.wideYorker?'wideYorker':info.lengthKey)],1);
}
var Q=clamp(tg.quality*(1-cw*bad)*loftQ*(1+gauss(rng,0,0.03)),0,1);
if(eyeMis){Q=Math.min(Q,TUNING.eyeMistimeQ);c.eyeMistime=true;}
var shift=clamp(TUNING.degPerMs*delta,-TUNING.maxShift,TUNING.maxShift);


if(LN&& !lofted&&(stroke==='off'||stroke==='leg')&&(info.bouncer||info.lengthKey==='short'||info.lengthKey==='bouncer'))shift*=LN.crossShift;
if(SBL&&(stroke==='off'||stroke==='leg'))shift*=SBL.shift;

var aimAdj=LN&&stroke==='off'&& !lofted&&(info.bouncer||info.lengthKey==='short')?LN.cutAim:0;
if(SBL&&stroke==='off')aimAdj+=SBL.cutAim;

var aim=sDrive?SDV.aim[lean<0?0:1]:lean?driveAim(lean,tg.quality,lenIdx(d)):info.angle;



var gapOn= !!(player&&perfect&& !lofted&& !BLK&& !defence&&o.field&& !sDrive);
if(sDrive)shift*=TUNING.gap.shift;
if(gapOn){
var ga=gapAim(o,lean?lean:aim+aimAdj<0? -1:1,aim+aimAdj),gk=fc?byFormat(TUNING.gap.k,fc.key,1):1;
if(ga!==null&&gk>0){aim+=(ga-aimAdj-aim)*gk;shift*=1-(1-TUNING.gap.shift)*gk;c.gap=true;}
}


var gGap=mods&&typeof mods.goodGap==='number'?clamp(mods.goodGap,0,1):0;
if(gGap>0&&player&&tg.grade==='good'&& !lofted&& !BLK&& !defence&&o.field&& !sDrive){
var th0=aim+aimAdj+shift,ga2=gapAim(o,th0<0? -1:1,th0),gk2=(fc?byFormat(TUNING.gap.k,fc.key,1):1)*gGap;
if(ga2!==null&&gk2>0&&Math.abs(ga2-th0)>1){aim+=(ga2-th0)*gk2;c.gap=true;}
}



var rPath=fc?byFormat(TUNING.gap.path,fc.key,-1): -1;
if(pro&&perfect&& !lofted&& !BLK&& !defence&&rPath>=0){c.ringBeat=fc?byFormat(TUNING.gap.beat,fc.key,1):1;c.ringPath=rPath;}

else if(pro&&mods&&mods.goodRun>0&&tg.grade==='good'&& !lofted&& !BLK&& !defence&&rPath>=0&&rnd(rng)<mods.goodRun){c.ringBeat=0;c.ringPath=rPath;c.ringGood=true;}
if(BLK)shift*=TUNING.block.shift;
var theta=aim+aimAdj+shift+gauss(rng,0,(TUNING.dirNoise+10*(1-Q)+TUNING.compatNoise*bad)*noiseMul);
var el,sp;
if(lofted){
sp=Math.max(TUNING.loftSpeed[2],TUNING.loftSpeed[0]-TUNING.loftSpeed[1]*(1-Q))*info.power*loftPowerMul;
el=TUNING.loftElevation+gauss(rng,0,2.5);
var mis=1-Q;
if(mis>0.1){

if(rnd(rng)<(F&& !perfect?num(F.sky,TUNING.skyShare)*(goodLoft?byFormat(GL.sky,fc.key,1)*glK:1):TUNING.skyShare))el+=mis*rrange(rng,30,55);
else el=Math.max(2,el-mis*rrange(rng,40,70));
}
if(info.bouncer)el-=4;
el=clamp(el,12,72);
if(sliceWide)el=rrange(rng,18,28);
else if(info.lengthKey==='yorker')el=rrange(rng,-5,9);


else if(player&&(stroke==='off'||stroke==='leg')&&(tg.grade==='perfect'||tg.grade==='good')&&
(info.lengthKey==='short'||info.lengthKey==='bouncer')&&Math.abs(TC.Util.wrapAngleDeg(theta))>TUNING.shortBall.fineFrom){
el=Math.max(el,rrange(rng,TUNING.shortBall.loftClear[0],TUNING.shortBall.loftClear[1]));
}
}else{


sp=Math.max(TUNING.groundSpeed[2],TUNING.groundSpeed[0]-TUNING.groundSpeed[1]*(1-Q))*
rrange(rng,TUNING.groundSpread[0],TUNING.groundSpread[1])*info.power*powerMul;

if(F)sp*=(1-(1-num(F.groundPower,1))*RL*(putAway?1-byFormat(TUNING.loose.power,fc.key,0):1))*(DF&& !BLK?num(DF.power,1):1);

if(SBL&&(tg.grade==='perfect'||tg.grade==='good'))sp*=SBL.pace*(Math.abs(TC.Util.wrapAngleDeg(theta))>SBL.fineFrom?SBL.finePace:1);
el=rrange(rng,-3,2.5)+(1-Q)*(rnd(rng)<0.3?rrange(rng,8,20):rrange(rng,0,5))*upMul;
if(upMul<1)el-=4*(1-upMul);
if(rnd(rng)<TUNING.compatUppish*bad*upMul)el+=rrange(rng,8,22);
if(info.bouncer)el+=6;

if(LN&&stroke==='off'&&(info.bouncer||info.lengthKey==='short'))el-=LN.cutDown;
if(info.name==='Block'||info.name==='Dig Out')el=Math.min(el,2);
if(defence||BLK)el=Math.min(el,1);


if(SBD&&tg.grade!=='edge'){

var LR=Math.abs(TC.Util.wrapAngleDeg(theta))>SBD.fineFrom?SBD.landFine:SBD.land;
var kd= -Math.atan2(Math.max(0,contactPoint(traj).y-SBD.ground),rrange(rng,LR[0],LR[1]))*180/Math.PI;
var kf=tg.grade==='ok'?SBD.landOk:1;
el=Math.min(el,el+(kd-el)*kf);
}
}


var sqPerfect= !perfect&&tg.grade==='good'&&typeof w.p0==='number'&&Math.abs(delta)<=w.p0;

if(lofted&&(perfect||sqPerfect)&&player&&o.field&& !BLK&&(sliceWide||info.lengthKey!=='yorker')){
var lgs=perfect?1:num(TUNING.loftGap.sq,0);
if(TUNING.loftGap.k>0){c.gapKind='loft';c.gapShare=lgs;}
var lgd=loftGap(o.field,contactPoint(traj),sp,theta,el,o.difficultyId||d.difficultyId)*lgs;
if(lgd!==0){theta+=lgd;c.loftGap=Math.round(lgd*100)/100;}
}

if(!lofted&&perfect&&player&&o.field&& !BLK&& !defence&&TUNING.groundGap&&TUNING.groundGap.k>0){
c.gapKind='ground';c.gapShare=1;
var ggd=groundGap(o,contactPoint(traj),sp,theta,el,o.difficultyId||d.difficultyId);
if(ggd!==0){theta+=ggd;c.groundGap=Math.round(ggd*100)/100;}
}
theta=TC.Util.wrapAngleDeg(theta);
c.connected=true;
c.quality=Q;
c.launch={pos:contactPoint(traj),vel:TC.Physics.velocityFromAngles(sp,theta,el)};
c.launchAngles={theta:theta,elevation:el,speed:sp};
if(defence||BLK)c.defence=true;

if(lean){var dn=driveName(lean,lofted,theta,info.lengthKey);c.shotName=dn.name;c.anim=dn.anim;}


if(LN&& !lofted&& !perfect&&Q<LN.fineQ){
if(theta>LN.fineOff&&theta-aim>LN.fineBy){c.edge='outside';c.thickEdge=true;c.edgeKind='thick';c.edgeCause='timing';c.why='fine';}
else if(theta<LN.fineLeg&&aim-theta>LN.fineBy){c.edge='inside';c.thickEdge=true;c.edgeKind='thick';c.edgeCause='timing';c.why='fine';}
}


if(heat&&lofted&& !LEVERS.off&&careerHeat(heat))armSave(c,heat,F);
return c;
}






function createHeat(format,opts){


var o=opts&&typeof opts==='object'?opts:null;
var mind=o&&TC.Mind&&typeof TC.Mind.create==='function'?TC.Mind.create(format,o.diff,o.scout||null):null;
return{v:1,format:formatId(format),mind:mind,diff:o&&typeof o.diff==='string'?o.diff:null,balls:0,runs:0,fours:0,sixes:0,recent:[],streak:0,bestStreak:0,
perfectLofts:0,saves:0,saveMisses:0,lastSave: -999,discipline:0,leaves:0,defended:0,fieldBack:0,level:0,

focus:1,dots:0,weakN:{channel:0,stumps:0,short:0,full:0},weak:null,tc:null};
}

function heatOf(h){
if(!h||typeof h!=='object')return null;
h.format=formatId(h.format);
if(!Array.isArray(h.recent))h.recent=[];
if(typeof h.lastSave!=='number'|| !isFinite(h.lastSave))h.lastSave= -999;
var keys=['balls','runs','fours','sixes','streak','bestStreak','perfectLofts','saves','saveMisses','discipline',
'leaves','defended','fieldBack','level'];
for(var i=0;i<keys.length;i++)if(typeof h[keys[i]]!=='number'|| !isFinite(h[keys[i]]))h[keys[i]]=0;
if(typeof h.focus!=='number'|| !isFinite(h.focus))h.focus=1;
if(typeof h.dots!=='number'|| !isFinite(h.dots))h.dots=0;
if(!h.weakN||typeof h.weakN!=='object')h.weakN={channel:0,stumps:0,short:0,full:0};
return h;
}







function heatTest(heat,ts){
var h=heatOf(heat),T=testOf(h),ev=[];
if(!h|| !T|| !ts||typeof ts!=='object')return ev;
var prev=h.tc,day=num(ts.day,prev?prev.day:1),session=num(ts.session,prev?prev.session:1);
if(prev&&day!==prev.day){h.focus=1;ev.push('new_day');}
else if(prev&&session!==prev.session){h.focus=Math.min(1,h.focus+T.focusBreak*(1-h.focus));ev.push('break');}
h.tc={day:day,session:session,ballOvers:num(ts.ballOvers,prev?prev.ballOvers:0),wear:clamp(num(ts.wear,0),0,1)};
if(typeof ts.weak==='string'&&T.weak[ts.weak])h.weak=ts.weak;
return ev;
}

function weakOf(h){
if(h.weak&&TUNING.test.weak[h.weak])return h.weak;
var best='channel',n=1;
for(var k in h.weakN)if(Object.prototype.hasOwnProperty.call(h.weakN,k)&&h.weakN[k]>n){n=h.weakN[k];best=k;}
return best;
}

function zoneTested(line,length){
if(length==='short'||length==='bouncer')return'short';
if(length==='yorker')return'full';
if(line==='middle'||line==='leg')return'stumps';
if(line==='off'||line==='wide_off')return length==='full'?'full':'channel';
return null;
}
function heatCfg(h){return formatCfg(h.format).cfg;}







var RETIRE_WITH_MIND=false;


var LEVERS={off:false};


function careerHeat(h){return!!(h&&typeof h==='object'&&typeof h.diff==='string');}
function heatRetired(heat){return RETIRE_WITH_MIND&& !!(heat&&typeof heat==='object'&&heat.mind);}

function recentSR(heat){
var h=heatOf(heat);
if(!h)return null;
var H=heatCfg(h).heat,n=h.recent.length;
if(n<num(H.minBalls,6))return null;
var r=0;
for(var i=0;i<n;i++)r+=h.recent[i];
return Math.round(1000*r/n)/10;
}







function heatHints(heat){
var h=heatOf(heat);
if(!h)return null;
var H=heatCfg(h).heat,sr=recentSR(h);
var hot=sr===null?0:clamp((sr-H.hotSR)/Math.max(1,H.maxSR-H.hotSR),0,1);
var streakOn=h.streak>=num(H.streakBack,2);

var HS=TUNING.heatScore?TUNING.heatScore[h.format]:null;
var big=HS&&typeof HS.from==='number'?clamp((h.runs-HS.from)/Math.max(1,num(HS.span,50)),0,1)*num(HS.max,1):0;
var level=Math.max(hot,streakOn?0.5:0,big);


var M0=h.mind;
if(M0&&typeof M0.hold==='number'&&M0.plan&&(M0.plan.pace||M0.plan.spin))level=Math.max(level,M0.hold);
var back=Math.round(num(H.fieldBack,3)*Math.max(hot,streakOn?0.67:0,big));

var SK=TUNING.strike&& !LEVERS.off&&careerHeat(h)?TUNING.strike[h.format]:null;
var strike= !!(SK&&(h.runs>=num(SK.runs,1e9)||hot>=num(SK.hot,2)));
if(strike)back=Math.max(back,num(SK.back,5));
var adapt=null,plan='stock';
if(level>0){
adapt={length:{yorker:1+num(H.yorker,0)*level,bouncer:1+num(H.bouncer,0)*level,
full:Math.max(0.2,1+num(H.full,0)*level)},
slower:num(H.slower,0)*level,wideYorkers:num(H.wideYorker,0)*level};
var wy=adapt.wideYorkers,by=num(H.bouncer,0)*0.1*level,sl=adapt.slower;
plan=wy>=by&&wy>=sl&&wy>0?'wide_yorkers':by>=sl&&by>0?'bouncers':sl>0?'slower':'stock';
}

var T=testOf(h),pressure= !!(T&&h.dots>=T.pressureDots),weak=T?weakOf(h):null;
if(pressure){
var wz=T.weak[weak];
adapt=adapt||{length:{},line:{}};
if(!adapt.line)adapt.line={};
for(var a in wz.length)if(Object.prototype.hasOwnProperty.call(wz.length,a))adapt.length[a]=num(adapt.length[a],1)*wz.length[a];
if(wz.line)for(var b in wz.line)if(Object.prototype.hasOwnProperty.call(wz.line,b))adapt.line[b]=num(adapt.line[b],1)*wz.line[b];
if(level===0)plan='pressure';
}

var want=h.mind&&TC.Mind?TC.Mind.want(h.mind):null;
return{format:h.format,level:Math.round(level*1000)/1000,recentSR:sr,streak:h.streak,
strike:strike,fieldBack:back,adapt:adapt,plan:plan,want:want&&want.length?want:null,
discipline:Math.round(h.discipline*1000)/1000,

focus:Math.round(focusOf(h)*1000)/1000,dots:h.dots,pressure:pressure,weak:weak};
}




function deliveryOpts(heat,opts,ctx){
var h=heatOf(heat);
if(!h)return opts;
var o={},k;
if(opts&&typeof opts==='object')for(k in opts)if(Object.prototype.hasOwnProperty.call(opts,k))o[k]=opts[k];
o.format=h.format;
var hints=heatHints(h);
if(hints&&hints.adapt)o.adapt=hints.adapt;


if(h.mind&&TC.Mind&&typeof TC.Mind.adapt==='function'){
var cx=ctx&&typeof ctx==='object'?ctx:{};
var ty=cx.type?(cx.type==='spin'?'spin':'pace'):(o.spinDir!==undefined&&o.spinDir!==null?'spin':'pace');
var pa=TC.Mind.adapt(h.mind,ty,cx.phase,cx.skill);
if(pa){
o.adapt=mergeAdapt(o.adapt,pa);

if(typeof pa.speedMul==='number'&&pa.speedMul>0&&pa.speedMul!==1)o.speedScale=Math.round(num(o.speedScale,1)*pa.speedMul*10000)/10000;
}
}


var T=testOf(h);
if(T&&h.tc){
var mm=typeof o.moveMul==='number'&&o.moveMul>0?o.moveMul:1;
var spin=o.spinDir!==undefined&&o.spinDir!==null;
o.moveMul=Math.round(mm*(spin?1+T.wearTurn*h.tc.wear:1+T.newSwing*clamp(1-h.tc.ballOvers/T.ballLife,0,1))*10000)/10000;
}
return o;
}

function mergeAdapt(a,b){
var out={length:{},line:{}},k,src=[a,b];
for(var i=0;i<2;i++){
var x=src[i];
if(!x)continue;
if(x.length)for(k in x.length)if(Object.prototype.hasOwnProperty.call(x.length,k))out.length[k]=num(out.length[k],1)*x.length[k];
if(x.line)for(k in x.line)if(Object.prototype.hasOwnProperty.call(x.line,k))out.line[k]=num(out.line[k],1)*x.line[k];
if(typeof x.slower==='number')out.slower=num(out.slower,0)+x.slower;
if(typeof x.wideYorkers==='number')out.wideYorkers=num(out.wideYorkers,0)+x.wideYorkers;
if(typeof x.knuckle==='number')out.knuckle=num(out.knuckle,0)+x.knuckle;
if(typeof x.wobble==='number')out.wobble=num(out.wobble,0)+x.wobble;
if(x.plan)out.plan=x.plan;
}
return out;
}


function mindEvents(heat){var h=heatOf(heat);return h&&h.mind&&Array.isArray(h.mind.ev)?h.mind.ev:[];}
function mindBrief(heat){var h=heatOf(heat);return h&&h.mind&&TC.Mind?TC.Mind.brief(h.mind):null;}
function mindSummary(heat){var h=heatOf(heat);return h&&h.mind&&TC.Mind?TC.Mind.summary(h.mind):null;}








function heatUpdate(heat,contact,play,br){
var h=heatOf(heat),ev=[];
if(!h)return ev;
if(br&&br.extrasType==='wide')return ev;
var F=heatCfg(h),H=F.heat,L=F.leave||{};
var before=heatHints(h).fieldBack;
var c=contact||{},runs=br?Math.max(0,br.runs|0):0;

if(c.ringGood&&play&&play.ringSingle)runs=0;
h.balls++;h.runs+=runs;
h.recent.push(runs);
while(h.recent.length>num(H.window,12))h.recent.shift();
if(br&&br.boundary===6)h.sixes++;
if(br&&br.boundary===4)h.fours++;
var edged= !!(c.edge&&c.edge!=='none');
var perfectLoft= !!(c.perfect&&c.lofted&&c.connected&& !edged);
if(play&&play.save){h.saves++;h.streak=0;h.lastSave=h.balls;ev.push('save');}
else{
if(play&&play.saveMissed){h.saveMisses++;h.lastSave=h.balls;ev.push('save_missed');}
if(perfectLoft){
h.streak++;h.perfectLofts++;
if(h.streak>h.bestStreak)h.bestStreak=h.streak;
if(h.streak===num(H.streak,3))ev.push('streak');
}else h.streak=0;
}

var out= !!(br&&br.dismissal);
var grade=c.timing?c.timing.grade:null;
var left= !c.shot&&grade==='leave'&& !out&&c.anim!=='duck';
var goodLeave=left&&c.missOutcome!=='bowled'&&c.missOutcome!=='lbw';
var solid= !out&&c.defence&&c.connected&& !edged&&(grade==='perfect'||grade==='good')&&runs<=1;
var d0=h.discipline;
if(goodLeave){h.leaves++;h.discipline=Math.min(1,h.discipline+num(L.gain,0));}
else if(solid){h.defended++;h.discipline=Math.min(1,h.discipline+num(L.defend,0));}
else if(c.lofted||edged||c.swingAndMiss)h.discipline=Math.max(0,h.discipline-2*num(L.decay,0));
else h.discipline=Math.max(0,h.discipline-num(L.decay,0));
if(h.format==='TEST'){
if(d0<0.5&&h.discipline>=0.5)ev.push('discipline');
if(!out&&h.balls%100===0)ev.push('vigil');

var TT=TUNING.test,f0=h.focus;
if(h.balls>TT.focusFrom){
h.focus-=TT.focusAge;
if(c.shot&& !c.defence&&c.anim!=='duck')h.focus-=TT.focusShot;
}
if(goodLeave)h.focus+=TT.focusLeave;
else if(solid)h.focus+=TT.focusDefend;
h.focus=Math.round(clamp(h.focus,TT.focusMin,1)*10000)/10000;
if(f0>0.9&&h.focus<=0.9)ev.push('tiring');

var p0=h.dots>=TT.pressureDots;
h.dots=runs===0&& !(br&&br.byes)?h.dots+1:0;
if(!p0&&h.dots>=TT.pressureDots)ev.push('pressure');
var falseShot=edged||(c.shot&& !c.connected&&c.anim!=='duck')||grade==='ok'||grade==='edge';
var z=falseShot?zoneTested(c.deliveryLine,c.deliveryLength):null;
if(z)h.weakN[z]=(h.weakN[z]||0)+1;
}else{


var WF=wbFocus(h);
if(WF){
var g0=typeof h.focus==='number'?h.focus:1;
if(h.balls>WF.from){
h.focus=g0-num(WF.age,0);
if(c.shot&& !c.defence&&c.anim!=='duck')h.focus-=num(WF.shot,0);
}else h.focus=g0;
if(goodLeave)h.focus+=num(WF.leave,0);
else if(solid)h.focus+=num(WF.defend,0);
h.focus=Math.round(clamp(h.focus,num(WF.min,0.5),1)*10000)/10000;
if(g0>0.9&&h.focus<=0.9)ev.push('tiring');
}
}


if(h.mind&&TC.Mind&&typeof TC.Mind.after==='function'){
var fs=edged||(c.shot&& !c.connected&&c.anim!=='duck')||grade==='ok'||grade==='edge';
var ang=c.connected&&runs>0&&c.launchAngles&&isFinite(c.launchAngles.theta)?c.launchAngles.theta:null;
var mev=TC.Mind.after(h.mind,{runs:runs,boundary:br?br.boundary||null:null,angle:ang,length:c.deliveryLength,
line:c.deliveryLine,type:c.deliveryType==='spin'?'spin':'pace',out:out,falseShot: !!fs,
shot:c.connected&& !c.defence?c.shotName||null:null,lofted: !!(c.lofted&&c.connected)});
h.mind.ev=mev;
var live=h.mind.plan&&(h.mind.plan.pace||h.mind.plan.spin);
if(!live)h.mind.hold=null;
else if(typeof h.mind.hold!=='number')h.mind.hold=clamp(num(h.level,0),0,1);
for(var mi=0;mi<mev.length;mi++){
var mk=mev[mi].k==='move'?'field_move':mev[mi].k==='plan'?'plan':mev[mi].k==='beaten'?'plan_beaten':null;
if(mk&&ev.indexOf(mk)<0)ev.push(mk);
}
}
var hints=heatHints(h);
h.level=hints.level;
h.fieldBack=hints.fieldBack;
if(hints.fieldBack>before)ev.push('field_back');
return ev;
}







function armSave(c,heat,F){
var H=F&&F.heat;
if(!H|| !(num(H.saveP,0)>0)|| !c.connected||(c.edge&&c.edge!=='none')|| !c.launch)return;
c.heatSave={armed:true,field:true,p:clamp(num(H.saveP,0.6),0,1),twoP:clamp(num(H.twoP,0.3),0,1)};
}


function bestShotFor(d,traj){
var y=arrivalY(traj);
var ci=lineIdx(d);
var wide=d.isWide||Math.abs(d.lineX)>0.9;
if(y>TUNING.bouncerHeight){
if(y>TUNING.duckHeight)return{shot:'back',lofted:false,leave:false};
if(ci>=2)return{shot:'leg',lofted:true,leave:false};
if(y<1.6)return{shot:'off',lofted:true,leave:wide};
return{shot:'back',lofted:false,leave:false};
}
var best=null,bestC= -1;
for(var i=0;i<TYPES.length;i++){
var c=compatibility(TYPES[i],false,d,traj);
if(c>bestC+1e-9){bestC=c;best=TYPES[i];}
}
var loftC=compatibility(best,true,d,traj);
var lofted=d.length!=='yorker'&&loftC>=0.8&&best!=='back';
return{shot:best,lofted:lofted,leave:wide,compat:bestC};
}







function bestPressFor(d,traj,opts){
opts=opts||{};
var y=arrivalY(traj),ci=lineIdx(d),wide=isWideBall(d);
if(y>TUNING.bouncerHeight){
if(y>TUNING.duckHeight)return{shot:'block',lofted:false,leave:false,alt:null,stroke:'block',compat:1};
if(ci>=2)return{shot:'leg',lofted:true,leave:false,alt:null,stroke:'leg',compat:compatibility('leg',true,d,traj)};
if(y<1.6)return{shot:'off',lofted:true,leave:wide,alt:null,stroke:'off',compat:compatibility('off',true,d,traj)};
return{shot:'block',lofted:false,leave:false,alt:null,stroke:'block',compat:1};
}
var L=pressStroke('leg',d,traj,true),O=pressStroke('off',d,traj,true),pick,alt=null;
if(Math.abs(L.compat-O.compat)<0.02){
pick=opts.prefer==='leg'||opts.prefer==='off'?opts.prefer
:typeof opts.rng==='function'?(opts.rng()<0.5?'leg':'off'):num(d.lineX,0)>0.02?'off':'leg';
alt=pick==='leg'?'off':'leg';
}else pick=L.compat>O.compat?'leg':'off';
var ps=pick==='leg'?L:O;
var loftC=compatibility(ps.stroke,true,d,traj);

var lofted=d.length!=='yorker'&&loftC>=0.8&&ps.stroke!=='back'&&(d.length!=='good'||looseBall(d,traj));
return{shot:pick,lofted:lofted,leave:wide,alt:alt,stroke:ps.stroke,compat:ps.compat};
}





function toPress(stroke,d,traj,rng){
if(stroke==='leg'||stroke==='off'||stroke==='block')return stroke;
if(!d|| !traj)return stroke==='back'?'block':'off';
if(stroke==='straight'){
var L=pressStroke('leg',d,traj,true),O=pressStroke('off',d,traj,true);
if(L.stroke==='straight'&&O.stroke!=='straight')return'leg';
if(O.stroke==='straight'&&L.stroke!=='straight')return'off';
if(typeof rng==='function')return rng()<0.5?'leg':'off';
return num(d.lineX,0)>0.02?'off':'leg';
}
if(stroke==='back'){
if(arrivalY(traj)>TUNING.bouncerHeight)return'block';
return pressStroke('off',d,traj,true).stroke==='back'?'off':'block';
}
return null;
}


var ADVICE={
ok:0.7,
margin:0.12
};
var SHOT_LABEL={leg:'LEG',off:'OFF',straight:'STRAIGHT',back:'BACK',block:'BLOCK'};

var PRESS_LABEL={leg:'LEG',off:'OFF',block:'BLOCK'};

function pressLabel(shot,lofted,alt){
var w=alt&&PRESS_LABEL[alt]&&alt!==shot?'LEG or OFF':PRESS_LABEL[shot]||SHOT_LABEL[shot]||String(shot||'').toUpperCase();
return w+(lofted&&shot!=='block'?' + LOFT':'');
}
var REASON_TEXT={'outside off':'Outside off','on the stumps':'On the stumps','down leg':'Down leg',
'short ball':'Short ball','full ball':'Full ball',bouncer:'Bouncer',wide:'Wide',yorker:'Yorker',
'good length':'Good length'};
function isWideBall(d){return!!d.isWide||Math.abs(d.lineX||0)>0.9;}
function shotLabel(shot,lofted){return SHOT_LABEL[shot]+(lofted?' + LOFT':'');}





function adviceReason(d,traj,shot){
if(isWideBall(d))return'wide';
if(arrivalY(traj)>TUNING.bouncerHeight)return'bouncer';
var len=d.length;
if(len==='yorker')return'yorker';
var short=len==='short'||len==='bouncer';
if(short&&(shot===null||shot==='straight'||shot==='back'||shot==='block'))return'short ball';
var ci=lineIdx(d);
if(ci<=1)return'outside off';
if(ci>=3)return'down leg';
return len==='full'?'full ball':short?'short ball':'on the stumps';
}


















function adviceFor(d,traj,shot,lofted,player){
if(player===false||shot==='straight'||shot==='back')return adviceForStrokes(d,traj,shot,lofted);
var played=PRESSES.indexOf(shot)>=0;
lofted=played&&shot!=='block'&& !!lofted;
var reason=adviceReason(d,traj,played?shot:null);
var head=REASON_TEXT[reason];
var rec=bestPressFor(d,traj);
var bouncer=arrivalY(traj)>TUNING.bouncerHeight;
function out(ok,better,text){return{ok:ok,better:better,reason:reason,text:text};}
function rb(lft){return rec.alt?{shot:rec.shot,lofted:lft,alt:rec.alt}:{shot:rec.shot,lofted:lft};}

if(!played){
var m=traj?missOutcomeFor(d,traj).outcome:'beaten';
if(m!=='bowled'&&m!=='lbw'){
return out(true,null,reason==='wide'?'Wide - good leave':bouncer?'Bouncer - good leave':head+' - safe leave');
}

if(reason==='outside off'||reason==='down leg'||reason==='full ball'){reason='on the stumps';head=REASON_TEXT[reason];}
if(reason==='yorker')return out(false,{shot:'block',lofted:false},head+' - try BLOCK');
var bl=bouncer?rec.lofted:false;
return out(false,rb(bl),head+' - try '+pressLabel(rec.shot,bl,rec.alt));
}

var pc=pressCompat(shot,lofted,d,traj,true);
if(bouncer&&shot==='block')return out(true,null,head+' - good duck');

if(lofted&& !bouncer&&reason!=='wide'&&d.length==='good'&& !looseBall(d,traj)){
reason='good length';head=REASON_TEXT[reason];
var gk=pressCompat(shot,false,d,traj,true)>=ADVICE.ok?shot:rec.shot;
return out(false,gk===shot?{shot:shot,lofted:false}:rb(false),head+(gk===shot?' - keep it down':' - try '+pressLabel(gk,false,gk===rec.shot?rec.alt:null)));
}
if(reason==='wide'){
return pc>=ADVICE.ok?out(true,null,'Wide - '+PRESS_LABEL[shot]+', if you must'):out(false,null,'Wide - leave it');
}
var recC=pressCompat(rec.shot,rec.lofted,d,traj,true);
if(pc>=ADVICE.ok||pc>=recC-ADVICE.margin){
return out(true,null,head+' - '+PRESS_LABEL[shot]+(shot===rec.shot||shot===rec.alt?', good call':' will do'));
}
if(bouncer&&rec.shot==='block')return out(false,{shot:'block',lofted:false},'Bouncer - BLOCK to duck');
if(reason==='yorker'&&lofted)return out(false,rb(false),head+' - keep it down');
var betterLofted=pressCompat(rec.shot,lofted,d,traj,true)>=ADVICE.ok?lofted:rec.lofted;
var better=rb(betterLofted);
if(better.shot===shot||better.alt===shot)return out(false,better,head+(betterLofted?' - add LOFT':' - keep it down'));
var tip=out(false,better,head+' - try '+pressLabel(better.shot,betterLofted&& !lofted,better.alt));
if(lofted&&betterLofted)tip.loftOn=true;
return tip;
}

function adviceForStrokes(d,traj,shot,lofted){
var played=TYPES.indexOf(shot)>=0;
lofted=played&& !!lofted;
var reason=adviceReason(d,traj,played?shot:null);
var head=REASON_TEXT[reason];
var rec=bestShotFor(d,traj);
var bouncer=arrivalY(traj)>TUNING.bouncerHeight;
function out(ok,better,text){return{ok:ok,better:better,reason:reason,text:text};}

if(!played){
var m=traj?missOutcomeFor(d,traj).outcome:'beaten';
if(m!=='bowled'&&m!=='lbw'){
return out(true,null,reason==='wide'?'Wide - good leave':bouncer?'Bouncer - good leave':head+' - safe leave');
}

if(reason==='outside off'||reason==='down leg'||reason==='full ball'){reason='on the stumps';head=REASON_TEXT[reason];}
var bl=bouncer?rec.lofted:false;
return out(false,{shot:rec.shot,lofted:bl},head+' - try '+shotLabel(rec.shot,bl));
}

var pc=compatibility(shot,lofted,d,traj);
if(bouncer&&shot==='back')return out(true,null,head+' - good duck');
if(reason==='wide'){
return pc>=ADVICE.ok?out(true,null,'Wide - '+SHOT_LABEL[shot]+', if you must'):out(false,null,'Wide - leave it');
}
var recC=compatibility(rec.shot,rec.lofted,d,traj);
if(pc>=ADVICE.ok||pc>=recC-ADVICE.margin){
return out(true,null,head+' - '+SHOT_LABEL[shot]+(shot===rec.shot?', good call':' will do'));
}
if(bouncer&&rec.shot==='back')return out(false,{shot:'back',lofted:false},'Bouncer - try BACK to duck');
var betterLofted=compatibility(rec.shot,lofted,d,traj)>=ADVICE.ok?lofted:rec.lofted;
var better={shot:rec.shot,lofted:betterLofted};
if(better.shot===shot)return out(false,better,head+(betterLofted?' - add LOFT':' - keep it down'));
return out(false,better,head+' - try '+shotLabel(better.shot,betterLofted));
}





var NETS={

zones:[['fine_leg',-180,-135],['square_leg',-135,-70],['midwicket',-70,-30],['straight',-30,30],['cover',30,70],
['point',70,115],['third_man',115,181]],
zoneLabel:{fine_leg:'FINE LEG',square_leg:'SQUARE LEG',midwicket:'MIDWICKET',straight:'STRAIGHT',cover:'COVER',
point:'POINT',third_man:'THIRD MAN'},
timing:{perfect:4,good:3,ok:1.5,edge:0.5,miss:0},
shot:{best:3,fine:2,wrong:0},
place:{target:3,gap:2,dot:1,none:0},
leave:{good:10,played:4,bad:0},
ballStars:[2.5,5,8],
drillStars:[0.45,0.62,0.8],
xp:[5,15,30,45],
skillXp:40,
lines:{off:{off:70,wide_off:15,middle:15},middle:{middle:70,off:15,leg:15},leg:{leg:70,middle:30},
mixed:{off:45,middle:30,leg:25}},
lengths:{mixed:{full:35,good:40,short:18,yorker:7},death:{yorker:55,full:25,good:10,short:10}},


forShot:{off:{line:'off',length:{full:50,good:25,short:25}},leg:{line:'leg',length:{full:40,short:40,good:20}},
block:{line:'middle',length:{good:45,short:25,full:20,yorker:10}}},
legacyShot:{straight:null,back:'block'}
};
var DRILLS=[
{id:'cover_drive',name:'THE COVER DRIVE',desc:'Full outside off. OFF along the ground into the covers.',bowler:'medium',line:'off',length:'full',
shot:'off',lofted:false,zone:['cover','point'],goal:'place',balls:12,skills:{placement:0.5,timing:0.3,vsPace:0.2}},
{id:'pull',name:'THE PULL',desc:'Short at the body. LEG, rolled down in front of square.',bowler:'fast',line:'middle',length:'short',
shot:'leg',zone:['midwicket','square_leg'],goal:'place',balls:12,skills:{vsPace:0.5,power:0.25,timing:0.25}},
{id:'leave',name:'LEAVE IT',desc:'In the channel outside off: let it go. Block or drive the straight ones.',bowler:'fast',line:'channel',length:'good',
goal:'leave',balls:12,skills:{temperament:0.7,vsPace:0.3}},
{id:'yorkers',name:'DIG OUT YORKERS',desc:'At the toes. BLOCK, bat down early, survive.',bowler:'fast',line:'middle',length:'yorker',
shot:'block',goal:'survive',balls:12,skills:{vsPace:0.4,timing:0.4,temperament:0.2}},
{id:'sweep',name:'SWEEP THE SPINNER',desc:'Spin on the stumps. LEG, along the ground behind square.',bowler:'spin',line:'middle',length:'full',
shot:'leg',lofted:false,zone:['square_leg','fine_leg','midwicket'],goal:'place',balls:12,skills:{vsSpin:0.6,placement:0.2,timing:0.2}},
{id:'rotate',name:'ROTATE THE STRIKE',desc:'Good length, mixed bowling. Ones and twos, nothing in the air.',bowler:'mixed',line:'mixed',length:'good',
goal:'rotate',balls:12,skills:{placement:0.6,temperament:0.2,timing:0.2}},
{id:'range',name:'RANGE HITTING',desc:'In the slot. LOFT it. Every six counts.',bowler:'medium',line:'middle',length:'full',
lofted:true,goal:'six',balls:12,skills:{power:0.7,timing:0.3}},
{id:'death',name:'THE DEATH',desc:'Yorkers, wide yorkers and slower balls. Find the rope anyway.',bowler:'fast',line:'mixed',length:'death',
goal:'boundary',balls:12,skills:{power:0.3,placement:0.4,timing:0.3}},
{id:'defence',name:'THE DEAD BAT',desc:'Good length on the stumps. BLOCK, soft hands, no edges.',bowler:'mixed',line:'middle',length:'good',
shot:'block',lofted:false,goal:'defend',balls:12,skills:{temperament:0.5,timing:0.3,vsPace:0.1,vsSpin:0.1}},



{id:'plan',name:'FACE THE PLAN',desc:'What their analysts plan for you: the corridor, the short ball at the body, the yorker. Practice only: no skill points.',
bowler:'fast',line:'plan',length:'plan',goal:'survive',balls:12,practice:true,skills:{}}
];


var PLAN_NETS={
corridor:{lineX:[0.2,0.42],length:{good:70,full:15,short:15}},
short:{line:{middle:60,leg:40},length:{short:45,bouncer:55}},
yorkers:{line:{middle:75,off:25},length:{yorker:75,full:25}},
wideyorker:{lineX:[0.5,0.8],length:{yorker:85,full:15}},
stumps:{line:{middle:70,leg:30},length:{full:55,good:45},spin:true},
wideoff:{lineX:[0.3,0.6],length:{good:65,full:35},spin:true}
};
var PLAN_MIX=['corridor','corridor','corridor','corridor','short','yorkers'];

function netsShot(s){
if(typeof s!=='string')return null;
if(Object.prototype.hasOwnProperty.call(NETS.legacyShot,s))return NETS.legacyShot[s];
return PRESSES.indexOf(s)>=0?s:null;
}





var BOOK_SEAM={fast:0.35,medium:0.42};
function netsBook(b){
if(!b||typeof b!=='object')return null;
var o={id:typeof b.id==='string'?b.id:null,name:typeof b.name==='string'?b.name:null};
if(b.swing==='away'||b.swing==='in')o.swing=b.swing;
if(b.seam==='away'||b.seam==='in')o.seam=b.seam;
if(b.spin==='away'||b.spin==='in'||b.spin==='none')o.spin=b.spin;
if(b.variation==='slower'||b.variation==='knuckle'||b.variation==='wobble')o.variation=b.variation;
return o;
}
function bookOpts(b,type,o){
var BT=C.BOWLER_TYPES||{},spin=type==='spin';
if(!spin&&b.variation)o.variation=b.variation;
if(!spin&&b.swing)o.swing=(b.swing==='away'?1: -1)*0.85*((BT[type]&&BT[type].swing)||2);
if(!spin&&b.seam)o.turn=(b.seam==='away'?1: -1)*(BOOK_SEAM[type]||BOOK_SEAM.medium);
if(spin&&b.spin==='none')o.turn=0;
else if(spin&&b.spin)o.spinDir=b.spin==='away'?1: -1;
return o;
}
function drillOf(id){for(var i=0;i<DRILLS.length;i++)if(DRILLS[i].id===id)return DRILLS[i];return null;}
function zoneOf(theta){
var t=TC.Util.wrapAngleDeg(theta);
for(var i=0;i<NETS.zones.length;i++)if(t>=NETS.zones[i][1]&&t<NETS.zones[i][2])return NETS.zones[i][0];
return'third_man';
}

function netsRng(ns){return TC.Util.makeRng(((ns.seed>>>0)^Math.imul((ns.ball|0)+7,0x9E3779B1))>>>0);}
function pickKey(rng,w){
var t=0,k;
for(k in w)if(Object.prototype.hasOwnProperty.call(w,k))t+=w[k];
var x=rng()*t;
for(k in w)if(Object.prototype.hasOwnProperty.call(w,k)){x-=w[k];if(x<=0)return k;}
return k;
}
var Nets={
TUNING:NETS,
DRILLS:DRILLS,
PLAN_NETS:PLAN_NETS,
drill:drillOf,
zoneOf:zoneOf,

shotOf:netsShot,







create:function(cfg){
cfg=cfg||{};
var dr=cfg.drill?drillOf(cfg.drill):null;
var shot=netsShot(cfg.shot)||(dr&&dr.shot?dr.shot:null);
return{mode:'nets2',v:1,seed:(cfg.seed!==undefined?cfg.seed:Math.floor(Math.random()*4294967295))>>>0,
difficultyId:C.DIFFICULTY[cfg.difficultyId]?cfg.difficultyId:'normal',drill:dr?dr.id:null,
bowler:cfg.bowler||(dr?dr.bowler:'mixed'),line:cfg.line||(dr?dr.line:shot?'auto':'mixed'),
length:cfg.length||(dr?dr.length:shot?'auto':'mixed'),variation:cfg.variation||'stock',shot:shot,
lofted:dr&&typeof dr.lofted==='boolean'?dr.lofted:typeof cfg.lofted==='boolean'?cfg.lofted:null,
balls:dr?dr.balls:cfg.balls>0?Math.round(cfg.balls):Infinity,
ball:0,points:0,max:0,streak:0,bestStreak:0,perfect:0,played:0,shotOk:0,outs:0,runs:0,sixes:0,fours:0,
byShot:{},log:[],
plan:dr&&dr.line==='plan'?(PLAN_NETS[cfg.plan]?cfg.plan:'mix'):null,
book: !dr?netsBook(cfg.book):null};
},

next:function(ns){
var rng=netsRng(ns),types=['fast','medium','spin'];
var type=types.indexOf(ns.bowler)>=0?ns.bowler:types[(ns.ball+Math.floor(rng()*3))%3];
var o={allowExtras:false},lenW,ln=ns.line;

if(ln==='plan'){
var pid=ns.plan&&PLAN_NETS[ns.plan]?ns.plan:PLAN_MIX[(ns.ball|0)%PLAN_MIX.length],PN=PLAN_NETS[pid];
var pty=PN.spin?'spin':type==='spin'?'fast':type;
if(PN.lineX)o.lineX=PN.lineX[0]+(PN.lineX[1]-PN.lineX[0])*rng();else o.line=pickKey(rng,PN.line);
o.length=pickKey(rng,PN.length);
if(pty==='spin'&&(o.length==='bouncer'||o.length==='yorker'))o.length=o.length==='yorker'?'full':'short';
return{type:pty,difficultyId:ns.difficultyId,opts:o,plan:pid};
}
var fs=ns.shot?NETS.forShot[netsShot(ns.shot)]||null:null;
if(ln==='auto')ln=fs?fs.line:'mixed';
if(ln==='channel'){

if(rng()<0.7){o.lineX=0.24+0.2*rng();o.keepLow=false;}else o.line='middle';
}else if(ln==='wide_off'||ln==='off'||ln==='middle'||ln==='leg'){
o.line=NETS.lines[ln]?pickKey(rng,NETS.lines[ln]):ln;
if(ln==='wide_off')o.line='off',o.lineX=0.42+0.3*rng();
}else o.line=pickKey(rng,NETS.lines.mixed);
if(ns.length==='auto')lenW=fs?fs.length:NETS.lengths.mixed;
else if(ns.length==='mixed'||ns.length==='death')lenW=NETS.lengths[ns.length];
if(lenW)o.length=pickKey(rng,lenW);
else o.length=LENGTH_IDX[ns.length]!==undefined?ns.length:'good';
if(ns.length==='death'){
if(o.length==='yorker'&&type!=='spin'&&rng()<0.35){o.line='off';o.lineX=0.5+0.3*rng();}
if(type!=='spin'&&rng()<0.3)o.variation='slower';
}
if(type==='spin'&&(o.length==='bouncer'||o.length==='yorker'))o.length=o.length==='yorker'?'full':'short';
if(ns.variation==='slower')o.variation='slower';
else if(ns.variation==='mixed'&&rng()<0.25)o.variation='slower';
if(ns.book)bookOpts(ns.book,type,o);
if(o.lineX!==undefined)delete o.line;
return{type:type,difficultyId:ns.difficultyId,opts:o};
},






score:function(ns,r){
r=r||{};
var d=r.delivery,tr=r.traj,c=r.contact||{},play=r.play||null,br=r.br||null;
if(!d|| !tr)return null;
var dr=ns.drill?drillOf(ns.drill):null,goal=dr?dr.goal:null;

var best=bestPressFor(d,tr),mo=missOutcomeFor(d,tr).outcome,hitting=mo==='bowled'||mo==='lbw';
var pressed= !!(c.shot&&c.timing&&c.timing.grade&&c.timing.grade!=='leave');
var out= !!(br?br.dismissal:(c.missOutcome==='bowled'||c.missOutcome==='lbw'||c.missOutcome==='played_on'||(play&&play.result==='caught')));

var leaveIdeal=best.leave||((!dr||goal==='leave')&& !hitting&&d.lineX>0.2&&(d.length==='good'||d.length==='short'));
var dShot=dr&&dr.shot?netsShot(dr.shot):null;
var ideal={shot:leaveIdeal?null:best.shot,alt:leaveIdeal?null:best.alt||null,
lofted: !leaveIdeal&&(dr&&typeof dr.lofted==='boolean'?dr.lofted: !!best.lofted),leave:leaveIdeal};
if(!leaveIdeal&&dShot&&pressCompat(dShot,!!ideal.lofted,d,tr,true)>=ADVICE.ok){ideal.shot=dShot;ideal.alt=null;}
if(ideal.shot==='block')ideal.lofted=false;
ideal.label=ideal.leave?'LEAVE':pressLabel(ideal.shot,ideal.lofted,ideal.alt);
var fb={n:ns.ball+1,ideal:ideal,played:pressed?{shot:c.shot,lofted: !!c.lofted,label:pressLabel(c.shot,!!c.lofted)}:null,
shotOk:null,timing:null,placement:null,out:out,points:0,stars:0,lines:[],drill:null};
var P=NETS,pts=0;
if(!pressed){
fb.shotOk=hitting?'leave_bad':'leave_ok';
pts=hitting?P.leave.bad:goal==='leave'||leaveIdeal?P.leave.good:6;
fb.lines.push(hitting?'That was hitting. Block it or drive it.':leaveIdeal?'Good leave.':'Left it. A run was there.');
}else{
var tg=c.timing,comp=pressCompat(c.shot,!!c.lofted,d,tr,true),recC=pressCompat(best.shot,!!best.lofted,d,tr,true);
var ok=c.shot===ideal.shot||(ideal.alt&&c.shot===ideal.alt)?'best':comp>=ADVICE.ok||comp>=recC-ADVICE.margin?'fine':'wrong';
if(dShot&&netsShot(c.shot)!==dShot&& !leaveIdeal)ok='wrong';
if(dr&&typeof dr.lofted==='boolean'&& !!c.lofted!==dr.lofted&&ok!=='wrong')ok='fine';
if(leaveIdeal&&goal==='leave')ok='wrong';
fb.shotOk=ok;
var ms=Math.round(Math.abs(tg.deltaMs||0));

fb.timing={grade:tg.grade,deltaMs:tg.deltaMs,ms:ms,side:tg.side,
text:tg.grade==='perfect'?'PERFECT':tg.grade.toUpperCase()+' · '+timingWords(tg.grade,tg.deltaMs<0?'early':'late')};
pts+=P.timing[tg.grade]||0;
pts+=P.shot[ok]||0;
var la=c.launchAngles,runs=br?(br.runs|0):play?(play.runs|0):0;
var boundary=br?br.boundary:play?(play.result==='six'?6:play.result==='four'?4:null):null;
if(c.connected&&la&&(!c.edge||c.edge==='none')){
var z=zoneOf(la.theta),tgt= !!(dr&&dr.zone&&dr.zone.indexOf(z)>=0);
var gap=runs>0|| !!boundary;
fb.placement={theta:Math.round(la.theta),zone:z,label:NETS.zoneLabel[z],runs:runs,boundary:boundary,gap:gap,target:tgt};
pts+=tgt?P.place.target:gap?P.place.gap:P.place.dot;
}

if(goal==='survive')pts+=c.connected&&(!c.edge||c.edge==='none')?3:0;
else if(goal==='rotate')pts+= !boundary&&runs>=1&&runs<=3&& !c.lofted?3:c.lofted? -2:0;
else if(goal==='six')pts=boundary===6?10:boundary===4?Math.max(pts,6):pts;
else if(goal==='boundary')pts+=boundary?4:0;
else if(goal==='defend')pts+=(c.shot==='block'||c.shot==='back')&&c.connected&&(!c.edge||c.edge==='none')&& !c.lofted?3:0;
else if(goal==='leave')pts=hitting?pts:P.leave.played;
if(c.edge&&c.edge!=='none'){pts=Math.min(pts,3);fb.lines.push(c.edgeKind==='thin'?'Feathered it. Soft hands.':'Edged. Play it later, under your eyes.');}
if(!c.connected&& !out&&c.timing.grade==='miss')fb.lines.push('Missed it: '+(tg.deltaMs<0?'way too early.':'way too late.'));
if(ok==='wrong')fb.lines.push('That ball: '+ideal.label+'.');
else if(tg.grade!=='perfect'&&tg.grade!=='miss')fb.lines.push(tg.deltaMs<0?'A touch early: wait for it.':'A touch late: pick it up sooner.');
if(fb.placement)fb.lines.push(fb.placement.target?'Right where you wanted it: '+fb.placement.label+'.':
boundary?(boundary===6?'SIX':'FOUR')+' through '+fb.placement.label+'.':
runs?runs+' through '+fb.placement.label+'.':'Straight to a fielder at '+fb.placement.label+'.');
}
if(out){pts=0;fb.lines.unshift(c.missOutcome==='bowled'||c.missOutcome==='played_on'?'Bowled. Off stump is somewhere behind the keeper.':c.missOutcome==='lbw'?'Plumb LBW.':'Caught.');}
pts=Math.max(0,Math.min(10,Math.round(pts*10)/10));
fb.points=pts;
fb.stars=pts>=P.ballStars[2]?3:pts>=P.ballStars[1]?2:pts>=P.ballStars[0]?1:0;
fb.lines=fb.lines.slice(0,3);

ns.ball++;ns.points=Math.round((ns.points+pts)*10)/10;ns.max+=10;
if(pressed){ns.played++;if(c.timing.grade==='perfect')ns.perfect++;if(fb.shotOk==='best'||fb.shotOk==='fine')ns.shotOk++;}
else if(fb.shotOk==='leave_ok')ns.shotOk++;
if(out)ns.outs++;
if(fb.stars>=2){ns.streak++;if(ns.streak>ns.bestStreak)ns.bestStreak=ns.streak;}else ns.streak=0;
if(fb.placement){ns.runs+=fb.placement.runs;if(fb.placement.boundary===6)ns.sixes++;if(fb.placement.boundary===4)ns.fours++;}
var key=pressed?c.shot+(c.lofted?'^':''):'leave',bs=ns.byShot[key]||(ns.byShot[key]={n:0,points:0,perfect:0});
bs.n++;bs.points=Math.round((bs.points+pts)*10)/10;if(pressed&&c.timing.grade==='perfect')bs.perfect++;
ns.log.push({n:fb.n,ideal:ideal.label,played:fb.played?fb.played.label:'LEAVE',grade:pressed?c.timing.grade:'leave',pts:pts,
zone:fb.placement?fb.placement.zone:null,out:out});
if(ns.log.length>60)ns.log.shift();
if(isFinite(ns.balls))fb.drill={done:ns.ball,of:ns.balls,points:ns.points,max:ns.balls*10};
return fb;
},
isOver:function(ns){return isFinite(ns.balls)&&ns.ball>=ns.balls;},

summary:function(ns){
var pct=ns.max?ns.points/ns.max:0;
var grade=pct>=0.85?'A+':pct>=0.75?'A':pct>=0.62?'B':pct>=0.5?'C':pct>=0.38?'D':'E';
var tips=[];
var perf=ns.played?ns.perfect/ns.played:0,shotP=ns.ball?ns.shotOk/ns.ball:0;
if(shotP<0.7)tips.push('Read the length first: the shot follows the ball.');
if(perf<0.35&&ns.played>=4)tips.push('Timing: let it come to you; the lime ring is late, not early.');
if(ns.outs>=Math.max(2,ns.ball/6))tips.push('Too many out. Leave the ones that miss.');
if(!tips.length)tips.push('Good session. The bowling machine needs a lie-down.');
return{balls:ns.ball,points:ns.points,max:ns.max,pct:Math.round(pct*1000)/1000,perfectPct:Math.round(perf*100),
shotPct:Math.round(shotP*100),outs:ns.outs,bestStreak:ns.bestStreak,runs:ns.runs,sixes:ns.sixes,fours:ns.fours,
byShot:ns.byShot,grade:grade,tips:tips};
},





drillResult:function(ns){
var dr=ns&&ns.drill?drillOf(ns.drill):null;
if(!dr)return null;
var max=dr.balls*10,pct=Math.min(1,ns.points/max),S=NETS.drillStars;
var stars=ns.ball<dr.balls?0:pct>=S[2]?3:pct>=S[1]?2:pct>=S[0]?1:0;
var sx={},tot=NETS.skillXp*pct;
for(var k in dr.skills)if(Object.prototype.hasOwnProperty.call(dr.skills,k))sx[k]=Math.round(tot*dr.skills[k]);
return{drill:dr.id,name:dr.name,balls:ns.ball,score:ns.points,max:max,pct:Math.round(pct*1000)/1000,stars:stars,
passed:stars>=1,xp:dr.practice?0:NETS.xp[stars],skillXp:sx,complete:ns.ball>=dr.balls,practice: !!dr.practice};
}
};
TC.Nets=Nets;


var WHY_LEN={yorker:'a yorker',full:'a full ball',good:'a good-length ball',short:'a short ball',bouncer:'a bouncer'};
var WHY_LINE={wide_off:'well outside off',off:'outside off',middle:'on middle stump',leg:'on leg stump',wide_leg:'down the leg side'};



var WHY_SPOT={wide_off:'well outside off',outside_off:'outside off',off_stump:'on off stump',middle:'on middle stump',
leg_stump:'on leg stump',down_leg:'down the leg side',wide_leg:'down the leg side'};

function whyLine(c,d){
var PH=TC.Physics;
if(d&&typeof d.lineX==='number'&&isFinite(d.lineX)&&PH&&PH.lineSpot)return WHY_SPOT[PH.lineSpot(d.lineX,!!d.isWide)];
return WHY_LINE[c.deliveryLine];
}








function whyOut(c,how,pos,who,head,d){
if(!c)return'';
how=String(how||'');
if(how==='run_out')return'Short of the crease going for the run.';

if(head&&head.say&&how!=='retired'&&how!=='obstructing')return head.say+(head.wait?' '+head.wait:'');
if(how==='stumped')return TC.Pron?TC.Pron.fill('Out of {his} ground when the keeper broke the stumps.',who):'Out of his ground when the keeper broke the stumps.';
if(how==='hit_wicket')return TC.Pron?TC.Pron.fill('{He} broke {his} own stumps.',who):'He broke his own stumps.';
var t=c.timing||{},g=t.grade,pressed= !!(c.shot&&g&&g!=='leave');
var len=WHY_LEN[c.deliveryLength],ln=whyLine(c,d);
var ball=len?len+(ln?' '+ln:''):ln?'a ball '+ln:'the ball';
var where=pos?String(pos).toLowerCase():'',keeper=where==='keeper',bowler=where==='bowler',edged= !!(c.edge&&c.edge!=='none');
var lead= !pressed?'No shot to ':t.side==='early'?(g==='miss'?'Far too early on ':'Early on '):t.side==='late'?(g==='miss'?'Far too late on ':'Late on '):'Timed it on ';
var end;
if(how==='lbw')end='hit on the pad in front of the stumps.';
else if(how==='played_on'||c.missOutcome==='played_on')end='played on to the stumps.';
else if(how==='bowled')end=pressed?'missed it and was bowled.':'bowled.';
else if(how==='caught_behind'||(/caught/.test(how)&&keeper))end='edged to the keeper.';
else if(/caught/.test(how)){
var top=c.edge==='top'||c.edge==='leading';
if(bowler)end='caught back to the bowler.';
else if(edged)end=where?(top?'top-edged to ':'edged to ')+where+'.':(top?'top-edged and caught.':'edged and caught.');
else end=where?(c.lofted?'lofted to ':'caught at ')+where+'.':'caught.';
}else end='out.';
return lead+ball+': '+end;
}





var TOOK_BALL={outswing:'outswinger',inswing:'inswinger',offcutter:'off-cutter',legcutter:'leg-cutter',slower:'slower ball',
yorker:'yorker',wideyorker:'wide yorker',bouncer:'bouncer',flight:'flighted ball',arm:'arm ball',
quicker:'quicker one',carrom:'carrom ball',googly:'googly',wrong:'googly',topspin:'top-spinner',flipper:'flipper'};
var TOOK_LEN={yorker:'yorker',full:'full ball',good:'good-length ball',short:'short ball',bouncer:'bouncer'};
var TOOK_CAUSE={swing:'it swung late',seam:'it seamed off the pitch',spin:'it turned past the bat',bounce:'it climbed on {him}',
pace:'it was too quick for {him}'};
var TOOK_SHOT=[[/pull/i,'pull'],[/hook/i,'hook'],[/sweep/i,'sweep'],[/cut/i,'cut'],[/flick|glance|clip/i,'flick'],
[/block|defen/i,'push'],[/slog|heave/i,'slog'],[/drive/i,'drive']];
function tookShot(c){
var n=String(c&&c.shotName||'');
for(var i=0;i<TOOK_SHOT.length;i++)if(TOOK_SHOT[i][0].test(n))return TOOK_SHOT[i][1];
return c&&c.lofted?'big shot':'shot';
}






function whyTook(c,how,pos,who,variation,setup,d){
if(!c)return'';
how=String(how||'');
if(how==='run_out'||how==='retired'||how==='obstructing')return'';
var ln=whyLine(c,d);
var ball=TOOK_BALL[variation]||TOOK_LEN[c.deliveryLength]||'ball';

var head=setup&&setup.lead?setup.lead+': ':'Your '+ball+(ln&&ball!=='wide yorker'?' '+ln:'')+': ';
var t=c.timing||{},g=t.grade,pressed= !!(c.shot&&g&&g!=='leave');
var where=pos?String(pos).toLowerCase():'',keeper=where==='keeper'||how==='caught_behind',bowler=where==='bowler'||how==='caught_and_bowled';
var edged= !!(c.edge&&c.edge!=='none'),shot=tookShot(c);
var cause=TOOK_CAUSE[c.edgeCause||(c.late&&c.late.cause)]||'';
var when=t.side==='early'?'early':t.side==='late'?'late':'';
var tail;
if(how==='stumped')tail='{he} came down the track, missed it, and the keeper had the bails off.';
else if(how==='hit_wicket')tail='{he} went back too far and knocked {his} own stumps.';
else if(how==='lbw')tail= !pressed?'{he} offered no shot and was hit in front.':cause?cause+', past the bat and onto the pad in front.':
when?'{he} was '+when+' on the '+shot+' and was hit in front.':'it beat the bat and hit {him} in front.';
else if(how==='played_on'||c.missOutcome==='played_on')tail='{he} dragged it onto {his} own stumps.';
else if(how==='bowled')tail= !pressed?'{he} left it, and it hit the stumps.':c.beaten==='inside'?'it came back between bat and pad.':
cause?cause+' and beat the bat.':c.beaten==='under'?'it kept low, under the bat.':
when?'{he} was '+when+' on the '+shot+' and missed it.':'it beat the bat and hit the stumps.';
else if(/caught/.test(how)){
var to=keeper?'to the keeper':bowler?'back to you':where?'to '+where:'';
if(edged&&cause)tail=cause+' and {he} edged it'+(to?' '+to:'')+'.';
else if(edged)tail=(when?'{he} was '+when+' on the '+shot+' and edged it':'{he} edged the '+shot)+(to?' '+to:'')+'.';
else if(bowler)tail='{he} hit it straight back to you.';
else if(c.lofted)tail='{he} went for the '+shot+(when?', '+when+' on it,':'')+' and was caught'+(where?' at '+where:'')+'.';
else tail=(when?'{he} was '+when+' on the '+shot+' and':'{he} played the '+shot+' and')+' was caught'+(where?' at '+where:'')+'.';
}else return'';
var s=head+tail;
return TC.Pron?TC.Pron.fill(s,who):s.replace(/\{he\}/g,'he').replace(/\{him\}/g,'him').replace(/\{his\}/g,'his');
}







var SETUP_WAIT={swing:'You were waiting for the away one.',shortfull:'You were waiting for another short one.',
bump:'You were waiting for another short one.',channel:'You were waiting for another one outside off.',
death:'You were waiting for another yorker.',flight:'You were waiting for another slow one.',
arm:'You were waiting for it to turn.'};
var SETUP_TRAP={indipper:'Two away, then one back in',away:'Two in, then one away',pushback:'Short, short, then the full one',
changeup:'Two quick ones, then one off the pace',hurry:'Two slow ones, then the quick one',
straight:'Two left alone, then one at the stumps',bait:'Two left alone, then one pitched up',
noturn:'Two that turned, then one that went straight on',wrongway:'Two that turned, then one the other way',
quickone:'Flight, flight, then the quicker one',weak:'Three at {his} weak spot'};




function setupHead(src){
if(!src)return null;
if(src.plan&&SETUP_WAIT[src.plan]){
var OP=TC.OverPlan,say=OP&&typeof OP.setUp==='function'?OP.setUp(src.plan,{wy: !!src.wy}):null;
return say?{say:say,wait:SETUP_WAIT[src.plan],plan:src.plan}:null;
}
if(src.trap&&SETUP_TRAP[src.trap])return{lead:SETUP_TRAP[src.trap],trap:src.trap};
return null;
}

TC.Shots={
whyOut:whyOut,
whyTook:whyTook,
setupHead:setupHead,
SETUP_WAIT:SETUP_WAIT,
SETUP_TRAP:SETUP_TRAP,
TYPES:TYPES,


PRESSES:PRESSES,
STROKES:STROKES,
PRESS_LABEL:PRESS_LABEL,
bestPressFor:bestPressFor,
toPress:toPress,
pressLabel:pressLabel,
pressStroke:function(press,d,traj,player,lofted){return pressStroke(press,d,traj,player!==false,!!lofted);},
pressCompat:pressCompat,
adviceForStrokes:adviceForStrokes,
windows:windows,
gradeTiming:gradeTiming,timingBand:timingBand,timingWords:timingWords,
meterPos:meterPos,
METER:METER,
resolveContact:resolveContact,
loftGap:loftGap,
groundGap:groundGap,
gapLean:gapLean,
bestShotFor:bestShotFor,
adviceFor:adviceFor,
ADVICE:ADVICE,
compatibility:compatibility,
shotInfo:shotInfo,
missOutcomeFor:missOutcomeFor,
swingMiss:swingMiss,
acrossTheLine:acrossTheLine,
TUNING:TUNING,

createHeat:createHeat,
heatTest:heatTest,
heatUpdate:heatUpdate,
heatHints:heatHints,
mindEvents:mindEvents,mindBrief:mindBrief,mindSummary:mindSummary,mergeAdapt:mergeAdapt,heatRetired:heatRetired,LEVERS:LEVERS,
deliveryOpts:deliveryOpts,
recentSR:recentSR,
formatCfg:formatCfg,
formatId:formatId,
COMPAT:COMPAT,
LOFT_MOD:LOFT_MOD,
LOFT_Q:LOFT_Q,
ANGLE:ANGLE,

lateMovement:lateMovement,
lineExposure:lineExposure,
lineOn:function(o){return lineOn(o||{},heatOf(o&&o.heat));}
};
})(typeof window!=='undefined'?window:globalThis);
