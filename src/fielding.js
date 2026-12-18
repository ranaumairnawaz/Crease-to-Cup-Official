


































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var C=TC.Config,U=TC.Util;
var S=C.POS.STRIKER,F=C.FIELDER,RUN=C.RUNNING;
var ROPE=C.BOUNDARY_RADIUS;

var TUNING={
closeReaction:0.08,
closeSpeed:3.2,
closeRadius:8.5,
groundMaxY:1.1,
catchMinY:0.15,
ropeCatchMaxY:2.4,
ropeCatchBand:3.0,
catchStationary:0.93,catchStretch:0.62,catchDive:0.45,
fastCatchPenalty:0.014,
runCatchFree:6,
runCatchPenalty:0.02,
closeCatch:0.8,closeDive:0.45,


frontFree:9,frontSpan:16,frontMin:0.12,
frontPushEl:9,frontPush:0.15,





frontGround:11,frontGone:9,



cordonDownEl:0.5,cordonDown:0.12,


cordonR:12,cordonNear:3.5,cordonT:1.5,


quickT:0.6,quickT0:0.2,quickMin:0.3,
diveStop:0.7,
diveStopSpeed:0.013,
diveStopStretch:0.25,
diveOnlyIfSaves:0.6,
dropFumbleS:0.9,
dropFullP:0.85,
minDropShare:0.3,
diveDropShare:0.35,
shortPickupS:0.45,
diveRecoverS:0.8,
runningPickupS:0.1,
runningPickupMax:0.4,
throwArc:0.12,
throwArcPerM:0.004,
bowlerReaction:0.5,
bowlerSpeedScale:0.75,
bowlerReach:0.5,bowlerDiveReach:1.0,
leapY:2.35,
leapPenalty:0.18,
ropePenalty:0.1,


safeShortR:4.5,

saveReach:2.2,saveSprint:1.15,saveLateS:0.15,saveLateP:0.6,

relayR:18,relayP:0.4,parryBack:[4,8],saveRecoverS:1.1,relayGatherS:0.6,



ringBeatR:40,






tryEvT:0.34,tryLeapY:1.7,tryDive:1.9,tryLeap:0.5,tryMiss:0.45,tryRopeIn:1.2,



walkInM:10
};
var DEFAULT_BOWLER_POS={x:0.6,z: -6.2};
























var ROPE_RULE={line:0.28,boot:0.18,arm:0.36,lean:[0.6,0.32,1.0],shoulder:1.45,highDy:0.3,lowDy: -0.5,
dive:0.3,brake:6,secure:0.3,plant:6,plantBoot:0.45};












var ROPE_REACH={BY:[0.2,0.4,0.6,0.8,1,1.2,1.35,1.36,1.45,1.5,1.55,1.6,1.65,1.7,1.8,2,2.3,2.6,3],HD:[0,0.2,0.4,0.6,0.8,1.0,1.2,1.4],A:[0,15,30,45,60,75,90,120,180],
LOW:6,PAD:0.01,
CM:''+
'39,39,39,39,39,39,39,39,39;39,39,43,44,42,38,31,24,21;40,39,43,44,42,38,31,24,21;40,40,43,44,42,38,31,24,21;47,46,47,46,43,38,31,24,21;65,63,62,56,47,38,31,24,21;85,81,78,69,55,38,31,24,21;96,92,87,76,61,41,31,24,21|'+
'40,39,39,39,39,39,39,39,39;39,39,43,44,42,38,31,24,21;40,39,43,44,42,38,31,24,21;40,40,43,44,42,38,31,24,21;52,51,51,49,43,38,31,24,21;71,68,66,60,49,38,31,24,21;90,87,82,72,58,39,31,24,21;96,92,87,77,61,42,31,24,21|'+
'41,41,41,41,41,41,41,41,41;41,41,45,45,43,38,31,24,21;41,41,45,45,43,38,31,24,21;46,45,47,47,43,38,31,24,21;64,61,61,56,48,38,31,24,21;76,72,70,64,53,39,31,24,21;91,86,82,74,60,42,31,24,21;91,87,83,75,61,43,31,24,21|'+
'41,41,41,41,41,41,41,41,41;41,41,45,45,43,38,31,24,21;41,41,45,45,43,38,31,24,21;41,41,45,45,43,38,31,24,21;64,61,61,56,49,38,31,24,21;73,69,68,63,53,40,31,24,21;73,70,69,64,54,41,31,24,21;73,70,70,65,55,42,31,24,21|'+
'41,41,41,41,41,41,41,41,41;41,41,45,45,43,38,31,24,21;41,41,45,45,43,38,31,24,21;41,41,45,45,43,38,31,24,21;64,61,61,56,49,38,31,24,21;73,69,68,63,53,40,31,24,21;73,70,69,64,54,41,31,24,21;73,70,70,65,55,42,31,24,21|'+
'41,41,41,41,41,41,41,41,41;41,41,45,45,43,38,31,24,21;41,41,45,45,43,38,31,24,21;41,41,45,45,43,38,31,24,21;64,61,61,56,49,38,31,24,21;73,69,68,63,53,40,31,24,21;73,70,69,64,54,41,31,24,21;73,70,70,65,55,42,31,24,21|'+
'41,41,41,41,41,41,41,41,41;41,41,45,45,43,38,31,24,21;41,41,45,45,43,38,31,24,21;41,41,45,45,43,38,31,24,21;64,61,61,56,49,38,31,24,21;73,69,68,63,53,40,31,24,21;73,70,69,64,54,41,31,24,21;73,70,70,65,55,42,31,24,21|'+
'32,21,21,21,21,21,21,21,21;21,27,32,34,34,32,28,28,22;32,27,32,34,34,32,28,28,22;52,55,54,50,43,32,28,28,22;52,56,55,52,44,34,28,28,22;52,56,56,53,45,35,28,28,22;53,56,57,53,46,36,28,28,22;53,57,57,54,47,37,28,28,22|'+
'32,21,21,21,21,21,21,21,21;21,27,32,34,34,32,28,28,22;32,27,32,34,34,32,28,28,22;52,55,54,50,43,32,28,28,22;52,56,55,52,44,34,28,28,22;52,56,56,53,45,35,28,28,22;53,56,57,53,46,36,28,28,22;53,57,57,54,47,37,28,28,22|'+
'32,21,21,21,21,21,21,21,21;21,27,32,34,34,32,28,28,22;32,27,32,34,34,32,28,28,22;52,55,54,50,43,32,28,28,22;52,56,55,52,44,34,28,28,22;52,56,56,53,45,35,28,28,22;53,56,57,53,46,36,28,28,22;53,57,57,54,47,37,28,28,22|'+
'32,21,21,21,21,21,21,21,21;21,27,32,34,34,32,28,28,22;32,27,32,34,34,32,28,28,22;52,55,54,50,43,32,28,28,22;52,56,55,52,44,34,28,28,22;52,56,56,53,45,35,28,28,22;53,56,57,53,46,36,28,28,22;53,57,57,54,47,37,28,28,22|'+
'32,21,21,21,21,21,21,21,21;21,27,32,34,34,32,28,28,22;32,27,32,34,34,32,28,28,22;52,55,54,50,43,32,28,28,22;52,56,55,52,44,34,28,28,22;52,56,56,53,45,35,28,28,22;53,56,57,53,46,36,28,28,22;53,57,57,54,47,37,28,28,22|'+
'32,21,21,21,21,21,21,21,21;21,27,32,34,34,32,28,28,22;32,27,32,34,34,32,28,28,22;52,55,54,50,43,32,28,28,22;52,56,55,52,44,34,28,28,22;52,56,56,53,45,35,28,28,22;53,56,57,53,46,36,28,28,22;53,57,57,54,47,37,28,28,22|'+
'32,21,21,21,21,21,21,21,21;21,27,32,34,34,32,28,28,22;32,27,32,34,34,32,28,28,22;54,57,56,51,43,33,28,28,22;73,75,72,64,51,36,28,28,22;93,94,88,77,60,40,28,28,22;113,113,105,90,70,45,28,28,22;120,120,112,96,74,47,28,28,22|'+
'32,21,21,21,21,21,21,21,21;21,27,32,34,34,32,28,28,22;35,39,41,40,37,32,28,28,22;54,57,56,51,43,33,28,28,22;73,75,72,64,51,36,28,28,22;93,94,88,77,60,40,28,28,22;113,113,105,90,70,45,28,28,22;120,120,112,96,74,47,28,28,22|'+
'32,21,21,21,21,21,21,21,21;21,27,32,34,34,32,28,28,22;35,39,41,40,37,32,28,28,22;54,57,56,51,43,33,28,28,22;73,75,72,64,51,36,28,28,22;93,94,88,77,60,40,28,28,22;113,113,105,90,70,45,28,28,22;120,120,112,96,74,47,28,28,22|'+
'32,21,21,21,21,21,21,21,21;21,27,32,34,34,32,28,28,22;35,39,41,40,37,32,28,28,22;54,57,56,51,43,33,28,28,22;73,75,72,64,51,36,28,28,22;93,94,88,77,60,40,28,28,22;113,113,105,90,70,45,28,28,22;120,120,112,96,74,47,28,28,22|'+
'32,21,21,21,21,21,21,21,21;21,27,32,34,34,32,28,28,22;35,39,41,40,37,32,28,28,22;54,57,56,51,43,33,28,28,22;73,75,72,64,51,36,28,28,22;93,94,88,77,60,40,28,28,22;113,113,105,90,70,45,28,28,22;120,120,112,96,74,47,28,28,22|'+
'32,21,21,21,21,21,21,21,21;21,27,32,34,34,32,28,28,22;35,39,41,40,37,32,28,28,22;54,57,56,51,43,33,28,28,22;73,75,72,64,51,36,28,28,22;93,94,88,77,60,40,28,28,22;113,113,105,90,70,45,28,28,22;120,120,112,96,74,47,28,28,22'};
var RR_T=null,RR_OLD=false;
function rrTable(){
if(RR_T)return RR_T;
RR_T=ROPE_REACH.CM.split('|').map(function(r){return r.split(';').map(function(c){return c.split(',').map(Number);});});
return RR_T;
}

function rrPair(arr,v,lo,hi){
if(!(v>arr[lo]))return[lo,lo];
if(v>=arr[hi])return[hi,hi];
for(var i=lo;i<hi;i++)if(v<=arr[i+1])return v===arr[i+1]?[i+1,i+1]:[i,i+1];
return[hi,hi];
}


function bootExt(by,hd,aDeg){
var T=rrTable(),R=ROPE_REACH,high=by>1.35;
var pb=rrPair(R.BY,by,high?R.LOW+1:0,high?R.BY.length-1:R.LOW);
var ph=rrPair(R.HD,hd,0,R.HD.length-1),pa=rrPair(R.A,aDeg,0,R.A.length-1),m=0;
for(var i=0;i<2;i++)for(var j=0;j<2;j++)for(var k=0;k<2;k++){
var c=T[pb[i]][ph[j]][pa[k]];
if(c>m)m=c;
}
return m/100+R.PAD;
}

function shoeOut(sx,sz,b){
var sr=Math.sqrt(sx*sx+sz*sz),hx=b.x-sx,hz=b.z-sz,hd=Math.sqrt(hx*hx+hz*hz),a=0;
if(hd>1e-6&&sr>1e-6)a=Math.acos(clamp((hx*sx+hz*sz)/(hd*sr),-1,1))*180/Math.PI;
return sr+bootExt(b.y,hd,a);
}


function shoeIn(sx,sz,b){
if(RR_OLD){var f=feetAt(sx,sz,b.x,b.y,b.z);return bootsIn(f.x,f.z);}
return shoeOut(sx,sz,b)<=ropeLine();
}

function ropeLine(){return ROPE-ROPE_RULE.line;}

function leanCap(y){
var dy=y-ROPE_RULE.shoulder;
return dy>ROPE_RULE.highDy?ROPE_RULE.lean[2]:dy<ROPE_RULE.lowDy?ROPE_RULE.lean[0]:ROPE_RULE.lean[1];
}


function feetAt(sx,sz,bx,by,bz){
var hx=bx-sx,hz=bz-sz,hd=Math.sqrt(hx*hx+hz*hz);
var ux=hd>1e-6?hx/hd:0,uz=hd>1e-6?hz/hd:0;
var lean=clamp(hd-ROPE_RULE.arm,0,leanCap(by));
var x=sx+ux*lean,z=sz+uz*lean;
return{x:x,z:z,r:Math.sqrt(x*x+z*z),ux:ux,uz:uz,lean:lean};
}

function bootsIn(x,z){return Math.sqrt(x*x+z*z)+ROPE_RULE.boot<=ropeLine();}






function legalStance(b,rho,s0){
var br=Math.sqrt(b.x*b.x+b.z*b.z);
if(br<1e-6||rho<1e-6)return null;
if(!RR_OLD)return legalStanceDrawn(b,rho,s0,br);
var k=rho-clamp(rho-ROPE_RULE.arm,0,leanCap(b.y));
var L=ropeLine()-ROPE_RULE.boot-0.01;

var c=(br*br+k*k-L*L)/(2*k*br);
if(c>1)return null;
var inx= -b.x/br,inz= -b.z/br;
var vx=s0.x-b.x,vz=s0.z-b.z,vl=Math.sqrt(vx*vx+vz*vz);
if(vl<1e-6){vx=inx;vz=inz;}else{vx/=vl;vz/=vl;}
var cos0=vx*inx+vz*inz;
if(cos0>=c)return{x:b.x+vx*rho,z:b.z+vz*rho};
var phi=Math.acos(clamp(c,-1,1)),side=inx*vz-inz*vx>=0?1: -1;
var cs=Math.cos(phi),sn=Math.sin(phi)*side;
var wx=inx*cs-inz*sn,wz=inx*sn+inz*cs;
return{x:b.x+wx*rho,z:b.z+wz*rho};
}



function legalStanceDrawn(b,rho,s0,br){
var inx= -b.x/br,inz= -b.z/br;
var vx=s0.x-b.x,vz=s0.z-b.z,vl=Math.sqrt(vx*vx+vz*vz);
if(vl<1e-6){vx=inx;vz=inz;}else{vx/=vl;vz/=vl;}
var phi=Math.acos(clamp(vx*inx+vz*inz,-1,1)),side=inx*vz-inz*vx>=0?1: -1,step=Math.PI/180;
for(;;){
var cs=Math.cos(phi),sn=Math.sin(phi)*side;
var x=b.x+(inx*cs-inz*sn)*rho,z=b.z+(inx*sn+inz*cs)*rho;
if(shoeIn(x,z,b))return{x:x,z:z};
if(phi<=0)return null;
phi=phi>step?phi-step:0;
}
}






function ropeStance(ev){
var opp=ev.opp,ag=ev.ag;
if(Math.sqrt(opp.x*opp.x+opp.z*opp.z)<ROPE-TUNING.ropeCatchBand-1.5)return true;
var reach=opp.reach!==undefined?opp.reach:F.CATCH_REACH;
var s0=towards(ag,opp,Math.max(0,opp.dist-reach));
if(ev.dive){

var dx=opp.x-s0.x,dz=opp.z-s0.z,dl=Math.sqrt(dx*dx+dz*dz)||1;
var lx=opp.x+dx/dl*ROPE_RULE.dive,lz=opp.z+dz/dl*ROPE_RULE.dive;
return Math.sqrt(lx*lx+lz*lz)<=ropeLine();
}
if(shoeIn(s0.x,s0.z,opp))return true;
var st=legalStance(opp,Math.min(reach,opp.dist),s0);

if(!st||U.dist2(ag.x,ag.z,st.x,st.z)>opp.slack+opp.dist-reach+1e-6)return false;
ev.stance=st;
return true;
}







function ropeFor(ev,chaser){
var opp=ev.opp,ag=ev.ag,to=chaser&&chaser.to?chaser.to:{x:ag.x,z:ag.z};
var f=ev.dive?{x:opp.x,z:opp.z}:feetAt(to.x,to.z,opp.x,opp.y,opp.z);
var runD=U.dist2(ag.x,ag.z,to.x,to.z),v=0,dx=0,dz=0;
if(runD>0.05&& !ev.dive){
dx=(to.x-ag.x)/runD;dz=(to.z-ag.z)/runD;
var sp=Math.max(0.1,opp.speed),acc=opp.acc>0?opp.acc:Infinity;
var tRun=moveTime(runD,sp,acc),vA=acc<Infinity?Math.min(sp,acc*tRun):sp;

var slackT=opp.t-(opp.react+tRun);
v=Math.max(0,vA-Math.sqrt(2*ROPE_RULE.brake*vA*Math.max(0,slackT)));
}
var s=v*ROPE_RULE.secure+v*v/(2*ROPE_RULE.plant);
var sx=f.x+dx*s,sz=f.z+dz*s,bootR=v>0.5?ROPE_RULE.plantBoot:ROPE_RULE.boot;
var bx=sx+dx*bootR,bz=sz+dz*bootR;
return{feet:{x:r3(f.x),z:r3(f.z)},dir:{x:r3(dx),z:r3(dz)},v:r3(v),stop:{x:r3(sx),z:r3(sz)},
t1:r3(opp.t+(v>0?ROPE_RULE.secure+v/ROPE_RULE.plant:0)),
relay:v>0&&Math.sqrt(bx*bx+bz*bz)>ropeLine()};
}


function atAngle(theta,r){
var d=U.dirFromAngleDeg(theta);
return{x:S.x+d.x*r,z:S.z+d.z*r};
}

function deep(theta,margin){
var d=U.dirFromAngleDeg(theta);
var rr=ROPE-margin;
var b=S.x*d.x+S.z*d.z;
var cc=S.x*S.x+S.z*S.z-rr*rr;
var r= -b+Math.sqrt(b*b-cc);
return{x:S.x+d.x*r,z:S.z+d.z*r};
}
function F9(id,label,p){return{id:id,label:label,x:Math.round(p.x*100)/100,z:Math.round(p.z*100)/100};}

var POSITIONS={
slip:function(){return F9('slip','Slip',{x:1.25,z:13.75});},
slip2:function(){return F9('slip2','Second Slip',{x:2.25,z:13.35});},
shortLeg:function(){return F9('shortLeg','Short Leg',atAngle(-78,4.2));},
gully:function(){return F9('gully','Gully',atAngle(122,9.5));},
point:function(){return F9('point','Point',atAngle(98,24));},
cover:function(){return F9('cover','Cover',atAngle(62,25));},
midOff:function(){return F9('midOff','Mid-off',atAngle(22,25));},
midOn:function(){return F9('midOn','Mid-on',atAngle(-22,25));},
midwicket:function(){return F9('midwicket','Midwicket',atAngle(-55,25));},
squareLeg:function(){return F9('squareLeg','Square Leg',atAngle(-95,22));},
fineLeg:function(){return F9('fineLeg','Fine Leg',deep(-152,4.5));},
thirdMan:function(){return F9('thirdMan','Third Man',deep(142,4.5));},
deepPoint:function(){return F9('deepPoint','Deep Point',deep(100,4));},
deepCover:function(){return F9('deepCover','Deep Cover',deep(40,3));},
longOff:function(){return F9('longOff','Long-off',deep(14,4));},
longOn:function(){return F9('longOn','Long-on',deep(-14,4));},
deepMidwicket:function(){return F9('deepMidwicket','Deep Midwicket',deep(-40,3));},
deepSquareLeg:function(){return F9('deepSquareLeg','Deep Square Leg',deep(-80,3));}
};
function build(ids){return ids.map(function(id){return POSITIONS[id]();});}

var PRESETS={
standard:build(['slip','point','cover','midOff','midOn','midwicket','deepCover','deepMidwicket','deepSquareLeg']),
attacking:build(['slip','gully','point','cover','midOff','midOn','midwicket','squareLeg','deepCover']),
defensive:build(['cover','midOff','midwicket','thirdMan','deepCover','longOff','longOn','deepMidwicket','deepSquareLeg']),

test:build(['slip','slip2','gully','point','cover','midOff','midOn','squareLeg','fineLeg']),
test_old:build(['slip','gully','point','cover','midOff','midOn','midwicket','fineLeg','deepPoint'])
};




var NEAR={
extraCover:function(){return F9('extraCover','Extra Cover',atAngle(42,25));},
backwardPoint:function(){return F9('backwardPoint','Backward Point',atAngle(116,21));},
shortThirdMan:function(){return F9('shortThirdMan','Short Third Man',atAngle(140,16));},
shortFineLeg:function(){return F9('shortFineLeg','Short Fine Leg',atAngle(-152,15));},
deepBackwardSquare:function(){return F9('deepBackwardSquare','Deep Backward Square Leg',deep(-112,3));}
};
function ready(ids){return ids.map(function(id){return(POSITIONS[id]||NEAR[id])();});}
var READY={
newball:ready(['slip','slip2','gully','cover','midOff','midOn','midwicket','fineLeg','deepCover']),
ppfield:ready(['slip','point','cover','midOff','midOn','midwicket','shortFineLeg','deepCover','deepSquareLeg']),
stdpace:ready(['backwardPoint','cover','midOff','midwicket','thirdMan','deepCover','longOn','deepMidwicket','deepSquareLeg']),
stdspin:ready(['backwardPoint','cover','midOff','midwicket','deepCover','longOff','longOn','deepMidwicket','deepBackwardSquare']),
stdspin_in:ready(['midwicket','cover','midOff','midOn','deepCover','longOff','longOn','deepMidwicket','deepBackwardSquare']),
deathfield:ready(['shortThirdMan','cover','midOff','midOn','deepCover','longOff','longOn','deepMidwicket','deepSquareLeg'])
};
function fieldOf(key){return Object.prototype.hasOwnProperty.call(PRESETS,key)?PRESETS[key]:Object.prototype.hasOwnProperty.call(READY,key)?READY[key]:null;}





var NAMES={
standard:['STANDARD','STANDARD PACE','STANDARD SPIN'],
attacking:['SLIPS IN','SLIPS IN','SLIPS IN'],
defensive:['ON THE ROPE','ON THE ROPE','ON THE ROPE'],
test:['SLIP CORDON','SLIP CORDON','CLOSE CATCHERS'],
test_old:['OLD BALL','OLD BALL','OLD BALL'],
custom:['YOUR OWN','YOUR OWN','YOUR OWN'],
newball:['NEW BALL','NEW BALL','NEW BALL'],
ppfield:['POWERPLAY','POWERPLAY','POWERPLAY'],
stdpace:['STANDARD PACE','STANDARD PACE','STANDARD PACE'],
stdspin:['STANDARD SPIN','STANDARD SPIN','STANDARD SPIN'],
stdspin_in:['STANDARD SPIN','STANDARD SPIN','STANDARD SPIN'],
deathfield:['DEATH OVERS','DEATH OVERS','DEATH OVERS']
};

function nameOf(key,bowlerType){
var n=Object.prototype.hasOwnProperty.call(NAMES,key)?NAMES[key]:null;
return n?n[!bowlerType?0: /spin$/.test(bowlerType)?2:1]:'';
}

function keeperPos(bowlerType){
var k=bowlerType==='spin'?C.POS.KEEPER_UP:C.POS.KEEPER_BACK;
return{x:k.x,z:k.z};
}


function formatCfg(id){
var FM=C.FORMATS;
if(!FM||typeof id!=='string')return null;
var k=id.toUpperCase();
if(k==='T10')k='T20';
return Object.prototype.hasOwnProperty.call(FM,k)?{key:k,cfg:FM[k]}:null;
}
function presetFor(bowlerType,s){
if(!s)return'standard';
if(s.preset&&fieldOf(s.preset))return s.preset;

var fc=formatCfg(s.format);
if(fc&&fc.cfg.field){
var fk=fc.cfg.field[s.phase]||fc.cfg.field.middle;
if(fk&&PRESETS[fk])return fk;
}
var mode=s.mode;
if(mode==='nets')return'standard';
var diff=C.DIFFICULTY[s.difficultyId]||C.DIFFICULTY.normal;
if(s.sixesNeeded>0&&s.ballsLeft!==0)return'defensive';
var runsNeeded=s.runsNeeded,ballsLeft=s.ballsLeft;
if(runsNeeded===undefined&&s.target!==undefined&&s.target!==null&&s.runs!==undefined)runsNeeded=s.target-s.runs;
if(ballsLeft===undefined&&s.oversLimit!==undefined&&isFinite(s.oversLimit)&&s.balls!==undefined)ballsLeft=s.oversLimit*6-s.balls;
if(runsNeeded===undefined||runsNeeded===null|| !ballsLeft|| !isFinite(ballsLeft))return'standard';
var need=runsNeeded/Math.max(1,ballsLeft);


var rate=typeof diff.fieldRate==='number'&&diff.fieldRate>0?diff.fieldRate:diff.targetRate;
if(need>rate*1.25||(runsNeeded>=6&&ballsLeft<=3))return'defensive';
if(need<rate*0.7)return'attacking';
return'standard';
}





var POWERPLAY={
off:false,
T20:[[0.3,2,'P1','POWERPLAY'],[1,5,'P2',null]],
ODI:[[0.2,2,'P1','POWERPLAY 1'],[0.8,4,'P2','POWERPLAY 2'],[1,5,'P3','POWERPLAY 3']],
legBehind:2,

keep:{
pace:['deepMidwicket','longOn','deepSquareLeg','thirdMan','fineLeg','deepCover','deepPoint','longOff'],
spin:['longOn','deepMidwicket','longOff','deepSquareLeg','deepCover','deepPoint','thirdMan','fineLeg']
},

upInside:3,
UP_LABEL:{thirdMan:'Short Third Man',fineLeg:'Short Fine Leg',deepPoint:'Point',deepCover:'Cover',longOff:'Mid-off',
longOn:'Mid-on',deepMidwicket:'Midwicket',deepSquareLeg:'Square Leg'},

intent:{pivot:2.5,k:0.03,loftK:0.12,loftRange:[0.6,1.3],front:0.03}
};
var UP_AT=27.4-POWERPLAY.upInside;

function isOut(f){return U.outsideRing(f.x,f.z);}

function outsideRing(fielders){
var n=0;
for(var i=0;fielders&&i<fielders.length;i++)if(isOut(fielders[i]))n++;
return n;
}



function powerplay(format,balls,oversLimit){
var f=typeof format==='string'?format.toUpperCase():'T20';
if(f==='HUNDRED'){
var bh=Math.max(0,balls|0),totH=100;
if(bh<25)return{id:'P1',label:'POWERPLAY',maxOut:2,from:0,to:25,overs:'1-25B',ballsLeft:Math.max(0,25-bh),powerplay:true};
return{id:'P2',label:null,maxOut:5,from:25,to:totH,overs:'26-100B',ballsLeft:Math.max(0,totH-bh),powerplay:false};
}
if(f==='TEST'|| !(oversLimit>0)|| !isFinite(oversLimit))return null;


if(oversLimit<=1)return{id:'P2',label:null,maxOut:5,from:0,to:6,overs:'1-1',ballsLeft:Math.max(0,6-Math.max(0,balls|0)),powerplay:false};
var tab=POWERPLAY[f==='ODI'?'ODI':'T20'],total=Math.round(oversLimit*6),b=Math.max(0,balls|0),from=0;
for(var i=0;i<tab.length;i++){
var to=i===tab.length-1?total:Math.max(from+1,Math.round(tab[i][0]*total));
if(b<to||i===tab.length-1){

var whole=from%6===0&&to%6===0;
var ovt=whole?(from/6+1)+'-'+(to/6):U.formatOvers(from+1)+'-'+U.formatOvers(to);
return{id:tab[i][2],label:tab[i][3],maxOut:tab[i][1],from:from,to:to,
overs:ovt,ballsLeft:Math.max(0,to-b),powerplay:tab[i][2]==='P1'};
}
from=to;
}
return null;
}


function onRay(theta,rr){
var d=U.dirFromAngleDeg(theta),b=S.x*d.x+S.z*d.z,cc=S.x*S.x+S.z*S.z-rr*rr;
var r= -b+Math.sqrt(Math.max(0,b*b-cc));
return{x:Math.round((S.x+d.x*r)*100)/100,z:Math.round((S.z+d.z*r)*100)/100};
}






function restrict(fielders,maxOut,bowlerType){
if(!fielders|| !fielders.length|| !(maxOut>=0)||POWERPLAY.off)return fielders;
var outs=[],i,behind=[];
for(i=0;i<fielders.length;i++){
var f=fielders[i];
if(isOut(f))outs.push(i);
var th=U.fieldAngleDeg(f.x,f.z);
if(th< -90&&th> -181&&Math.sqrt((f.x-S.x)*(f.x-S.x)+(f.z-S.z)*(f.z-S.z))>3)behind.push(i);
}
var excess=outs.length-maxOut,legExcess=behind.length-POWERPLAY.legBehind;
if(excess<=0&&legExcess<=0){if(fielders.maxOut===undefined)fielders.maxOut=maxOut;return fielders;}
var out=[];
for(i=0;i<fielders.length;i++){
var g=fielders[i],c={id:g.id,label:g.label,x:g.x,z:g.z};
if(g.from)c.from=g.from;
if(g.rival)c.rival=true;
out.push(c);
}
var order=POWERPLAY.keep[bowlerType==='spin'?'spin':'pace'];

var rank=function(idx){var k=order.indexOf(out[idx].id);return k<0?99:k;};
var moved=0;
if(excess>0){
outs.sort(function(a,b){return rank(b)-rank(a)||b-a;});
for(var k=0;k<excess&&k<outs.length;k++){
var o=out[outs[k]],p=onRay(U.fieldAngleDeg(o.x,o.z),UP_AT);
o.from=o.from||o.id;o.label=POWERPLAY.UP_LABEL[o.id]||(o.label+' (up)');o.id=o.id+'Up';o.x=p.x;o.z=p.z;o.up=true;
moved++;
}
}
if(legExcess>0){

behind.sort(function(a,b){return U.fieldAngleDeg(out[b].x,out[b].z)-U.fieldAngleDeg(out[a].x,out[a].z);});
for(var q=0;q<legExcess;q++){
var m=out[behind[q]],r0=Math.sqrt((m.x-S.x)*(m.x-S.x)+(m.z-S.z)*(m.z-S.z));
var dd=U.dirFromAngleDeg(-84);
m.from=m.from||m.id;m.x=Math.round((S.x+dd.x*r0)*100)/100;m.z=Math.round((S.z+dd.z*r0)*100)/100;m.moved='leg_rule';
moved++;
}
}
out.preset=fielders.preset;
if(fielders.adapted!==undefined)out.adapted=fielders.adapted;
out.maxOut=maxOut;
out.restricted=moved;
return out;
}



function fieldIntent(fielders){
var I=POWERPLAY.intent,n=outsideRing(fielders),close=0,front=0;
for(var i=0;fielders&&i<fielders.length;i++){
var dd=U.dist2(fielders[i].x,fielders[i].z,S.x,S.z);
if(dd<TUNING.closeRadius+4)close++;
if(dd<TUNING.closeRadius&&fielders[i].z<C.PITCH.STRIKER_STUMPS_Z-0.5)front++;
}
var dv=I.pivot-n;
return{out:n,close:close,front:front,intent:Math.round((I.k*dv+num0(I.front)*front)*1000)/1000,
loft:Math.round(clamp(1+I.loftK*dv,I.loftRange[0],I.loftRange[1])*1000)/1000};
}

function fieldFor(bowlerType,matchSituation){
var key=presetFor(bowlerType,matchSituation);
var src=fieldOf(key),isReady= !Object.prototype.hasOwnProperty.call(PRESETS,key);
var out=src.map(function(f){return{id:f.id,label:f.label,x:f.x,z:f.z};});
if(bowlerType==='spin'){
for(var i=0;i<out.length;i++){
var f=out[i];
if(f.id==='slip'){f.x=0.95;f.z=11.6;continue;}
if(isReady)continue;
if(f.id==='slip2'){var sl=POSITIONS.shortLeg();f.id=sl.id;f.label=sl.label;f.x=sl.x;f.z=sl.z;continue;}
if(f.id==='gully'){var g=atAngle(112,7);f.x=g.x;f.z=g.z;continue;}
if(f.id==='fineLeg'&&key==='standard'){
var lo=POSITIONS.longOn();f.id=lo.id;f.label=lo.label;f.x=lo.x;f.z=lo.z;continue;
}

var dx=f.x-S.x,dz=f.z-S.z,r=Math.sqrt(dx*dx+dz*dz);
if(r>15&&r<30){var k=(r-2)/r;f.x=S.x+dx*k;f.z=S.z+dz*k;}
}
}
out.preset=key;


var pp=matchSituation&&matchSituation.powerplay;
if(pp&&typeof pp.maxOut==='number'){
out=restrict(out,pp.maxOut,bowlerType);
out.powerplay=pp.id||null;
}
return out;
}




function runsForTime(tBack,runMul){
var m=typeof runMul==='number'&&runMul>0?runMul:1;
var first=m===1?RUN.FIRST_RUN_S:RUN.FIRST_RUN_S*m,next=m===1?RUN.NEXT_RUN_S:RUN.NEXT_RUN_S*m;
var n=0;
for(var k=1;k<=RUN.MAX_RUNS;k++){
if(first+next*(k-1)+RUN.SAFETY_S<=tBack)n=k;
}
return n;
}
function runTimesFor(n,runMul){
var m=typeof runMul==='number'&&runMul>0?runMul:1;
var first=m===1?RUN.FIRST_RUN_S:RUN.FIRST_RUN_S*m,next=m===1?RUN.NEXT_RUN_S:RUN.NEXT_RUN_S*m;
var out=[];
for(var k=1;k<=n;k++){
out.push({startT:k===1?0.3:first+next*(k-2),
endT:first+next*(k-1)});
}
return out;
}


function rnd(rng){return typeof rng==='function'?rng():Math.random();}
function num0(v){return typeof v==='number'&&isFinite(v)?v:0;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function ballSpeedAt(hit,i){
var s=hit.samples,n=s.length/4;
var a=Math.max(0,i-1),b=Math.min(n-1,i+1);
if(b===a)return 0;
var dt=s[b*4]-s[a*4];if(dt<=0)return 0;
var dx=s[b*4+1]-s[a*4+1],dy=s[b*4+2]-s[a*4+2],dz=s[b*4+3]-s[a*4+3];
return Math.sqrt(dx*dx+dy*dy+dz*dz)/dt;
}






function moveDist(t,v,a){
if(!(t>0))return 0;
if(!(a<Infinity))return v*t;
var ta=v/a;
return t<ta?0.5*a*t*t:v*(t-ta/2);
}

function moveTime(d,v,a){
if(!(d>0))return 0;
if(!(a<Infinity))return d/v;
var ta=v/a,da=0.5*v*ta;
return d<da?Math.sqrt(2*d/a):ta+(d-da)/v;
}







var PREP_R=new Float64Array(2048);
function scanPrep(hit){
var s=hit.samples,n=s.length/4;
var bT=hit.boundary?hit.boundary.t:Infinity;
if(PREP_R.length<n)PREP_R=new Float64Array(Math.max(n,PREP_R.length*2));
var r=PREP_R,cap=n,maxStep=0,maxDt=0;
for(var i=0;i<n;i++){
var x=s[i*4+1],z=s[i*4+3];
r[i]=Math.sqrt(x*x+z*z);
if(i>0){
var dx=x-s[i*4-3],dz=z-s[i*4-1],st=Math.sqrt(dx*dx+dz*dz),dt=s[i*4]-s[i*4-4];
if(st>maxStep)maxStep=st;
if(dt>maxDt)maxDt=dt;
if(cap===n&&(s[i*4]>bT||r[i]>=ROPE-0.2))cap=i;
}
}
return{r:r,cap:cap,maxStep:maxStep,maxDt:maxDt,flat:false,spMul:1};
}

function scanAgent(ag,hit,skill,prep){
var s=hit.samples,n=s.length/4;
prep=prep||scanPrep(hit);
var fbT=hit.firstBounce?hit.firstBounce.t:Infinity;
var reactC=ag.close?TUNING.closeReaction:ag.isBowler?TUNING.bowlerReaction:F.REACTION_S;
var reactG=ag.isBowler?TUNING.bowlerReaction:F.REACTION_S*(ag.close?0.6:1);
var spC=(ag.close?TUNING.closeSpeed:F.SPEED)*skill*(ag.isBowler?TUNING.bowlerSpeedScale:1);
var spG=F.SPEED*skill*(ag.isBowler?TUNING.bowlerSpeedScale:1);

if(prep.spMul!==1&&prep.spMul>0){spC*=prep.spMul;spG*=prep.spMul;}

var accC=ag.close?Infinity:F.ACCEL*skill,accG=ag.close&& !ag.front?Infinity:F.ACCEL*skill;


var reachG=ag.close?F.CATCH_REACH:ag.isBowler?TUNING.bowlerReach:F.REACH;
var diveG=ag.close?F.CATCH_DIVE_REACH:ag.isBowler?TUNING.bowlerDiveReach:F.DIVE_REACH;
var catchMax=F.CATCH_HEIGHT_MAX;
var ropeBandR=ROPE-TUNING.ropeCatchBand;
var normal=null,dive=null;


var rr=prep.r,cap=prep.cap;
var vmax=Math.max(spC,spG),reachMax=Math.max(F.CATCH_REACH,F.CATCH_DIVE_REACH,reachG,diveG);
var reactMin=Math.min(reactC,reactG),closing=prep.maxStep+vmax*prep.maxDt;
for(var i=1;i<cap;i++){
var t=s[i*4],x=s[i*4+1],y=s[i*4+2],z=s[i*4+3];
var r=rr[i];
if(closing>0){
var gx=x-ag.x,gz=z-ag.z;
var gap=Math.sqrt(gx*gx+gz*gz)-reachMax-vmax*Math.max(0,t-reactMin);
if(gap>0){
var k=Math.floor(gap/closing);
if(k>1){i+=k-1;continue;}
}
}

if(ag.close&&z<ag.behindZ)continue;
var airborne=t<fbT&&y>TUNING.catchMinY;
var kind;
if(airborne){
if(ag.front&&prep.flat)continue;
var maxY=r>ropeBandR?TUNING.ropeCatchMaxY:catchMax;
if(y>=maxY)continue;
kind='catch';
}else{
if(y>TUNING.groundMaxY)continue;

if(ag.front&&ballSpeedAt(hit,i)>=TUNING.frontGround)continue;
kind='ground';
}
var isC=kind==='catch';
var react=isC?reactC:reactG;
if(t<react)continue;
var sp=isC?spC:spG,acc=isC?accC:accG;
var reach=isC?F.CATCH_REACH:reachG,diveReach=isC?F.CATCH_DIVE_REACH:diveG;
var avail=moveDist(t-react,sp,acc);
var dx=x-ag.x,dz=z-ag.z;
var dist=Math.sqrt(dx*dx+dz*dz);
if(dist-reach<=avail){
normal={t:t,i:i,x:x,y:y,z:z,kind:kind,slack:avail-(dist-reach),dist:dist,react:react,speed:sp,
acc:acc,reach:reach};
break;
}
if(!dive&&dist-diveReach<=avail){
dive={t:t,i:i,x:x,y:y,z:z,kind:kind,slack:avail-(dist-diveReach),dist:dist,react:react,speed:sp,
acc:acc,reach:diveReach,stretch:clamp((dist-avail-reach)/Math.max(0.1,diveReach-reach),0,1)};
}
}
if(!normal&& !hit.boundary){

var rest=hit.rest||hit.stop;
var dxr=rest.x-ag.x,dzr=rest.z-ag.z;
var dr=Math.sqrt(dxr*dxr+dzr*dzr);
var tr=reactG+moveTime(Math.max(0,dr-reachG),spG,accG);
var tEnd=Math.max(rest.t,tr);
normal={t:tEnd,i:n-1,x:rest.x,y:C.BALL_RADIUS,z:rest.z,kind:'ground',slack:0,dist:dr,react:reactG,speed:spG,
acc:accG,reach:reachG,stationary:true};
}

if(dive&&normal&&normal.t-dive.t<TUNING.diveOnlyIfSaves)dive=null;
return{normal:normal,dive:dive};
}

function catchProbability(ag,opp,ballSpeed,skill,contact){
var p;
if(ag.close){
p=opp.dive?TUNING.closeDive:TUNING.closeCatch;
if(ballSpeed>28)p-=(ballSpeed-28)*0.008;

if(ag.z<C.PITCH.STRIKER_STUMPS_Z-0.5){
if(ballSpeed>TUNING.frontFree)p*=clamp(1-(ballSpeed-TUNING.frontFree)/TUNING.frontSpan,TUNING.frontMin,1);

var la=contact&&contact.launchAngles;
if(contact&&(!contact.edge||contact.edge==='none')&&la&&la.elevation<TUNING.frontPushEl)p*=TUNING.frontPush;
}else if(contact&&contact.line&&(!contact.edge||contact.edge==='none'||contact.why==='fine')&&ag.z>C.PITCH.STRIKER_STUMPS_Z&&
contact.launchAngles&&contact.launchAngles.elevation<=TUNING.cordonDownEl){


p*=TUNING.cordonDown;
}
}else{
if(opp.dive)p=TUNING.catchDive;
else p=TUNING.catchStretch+(TUNING.catchStationary-TUNING.catchStretch)*clamp(opp.slack/3,0,1);
var run=Math.max(0,(opp.dist||0)-F.CATCH_REACH);
if(run>TUNING.runCatchFree)p-=(run-TUNING.runCatchFree)*TUNING.runCatchPenalty;
if(ballSpeed>18)p-=(ballSpeed-18)*TUNING.fastCatchPenalty;


if(contact&&contact.line&&opp.t<TUNING.quickT)p*=clamp((opp.t-TUNING.quickT0)/(TUNING.quickT-TUNING.quickT0),TUNING.quickMin,1);
}
if(opp.y<0.35)p-=0.07;
if(opp.y>TUNING.leapY)p-=TUNING.leapPenalty;
if(opp.r>ROPE-TUNING.ropeCatchBand)p-=TUNING.ropePenalty;
if(contact&&contact.edge==='top'&& !ag.close)p+=0.02;
p=1-(1-p)/skill;
return clamp(p,0.05,0.97);
}

function towards(from,to,dist){
var dx=to.x-from.x,dz=to.z-from.z,d=Math.sqrt(dx*dx+dz*dz);
if(d<1e-6||dist>=d)return{x:to.x,z:to.z};
return{x:from.x+dx/d*dist,z:from.z+dz/d*dist};
}


function makeThrow(from,collectT,extraGather){
var strikerEnd={x:0.15,y:1.0,z:C.PITCH.STRIKER_STUMPS_Z+0.3};
var bowlerEnd={x: -0.1,y:1.0,z:C.PITCH.BOWLER_STUMPS_Z-0.3};
var ds=U.dist2(from.x,from.z,strikerEnd.x,strikerEnd.z);
var db=U.dist2(from.x,from.z,bowlerEnd.x,bowlerEnd.z);
var toEnd=ds<=db?'striker':'bowler';
var to=toEnd==='striker'?strikerEnd:bowlerEnd;
var d=Math.min(ds,db);
var startT=collectT+F.GATHER_S+(extraGather>0?extraGather:0);
if(d<4)return{throwObj:null,backT:startT,toEnd:toEnd};
var arriveT=startT+d/F.THROW_SPEED+TUNING.throwArc+TUNING.throwArcPerM*d;
return{
throwObj:{from:{x:from.x,y:1.9,z:from.z},to:{x:to.x,y:to.y,z:to.z},startT:startT,arriveT:arriveT,toEnd:toEnd},
backT:arriveT,toEnd:toEnd
};
}

function nearbyMoves(agents,target,excludeIndex){
var list=[];
for(var i=0;i<agents.length;i++){
var a=agents[i];
if(a.index<0||a.index===excludeIndex)continue;
var d=U.dist2(a.x,a.z,target.x,target.z);
if(d<34)list.push({a:a,d:d});
}
list.sort(function(p,q){return p.d-q.d;});
var out=[];
for(var j=0;j<list.length&&out.length<2;j++){
var f=list[j].a,frac=j===0?0.55:0.4;
out.push({index:f.index,to:{x:f.x+(target.x-f.x)*frac,z:f.z+(target.z-f.z)*frac}});
}
return out;
}


function r3(v){return Math.round(v*1000)/1000;}
function r3pt(p){return{t:r3(p.t),x:r3(p.x),y:r3(p.y),z:r3(p.z)};}

function landsNear(hit,opp){
var fb=hit.firstBounce;
if(!fb)return false;
return U.dist2(fb.x,fb.z,opp.x,opp.z)<=TUNING.safeShortR;
}

function ropePoint(hit){
var s=hit.samples,n=s.length/4,b=hit.boundary,lim=ROPE-0.5;
for(var i=1;i<n;i++){
var t=s[i*4];
if(t>b.t)break;
var x=s[i*4+1],z=s[i*4+3];
if(x*x+z*z>=lim*lim)return{t:t,x:x,y:s[i*4+2],z:z};
}
return{t:b.t,x:b.x,y:b.y,z:b.z};
}








function trySave(hit,agents,hs,rng,skill,runMul,play){
var b=hit.boundary,at=ropePoint(hit);
if(at.y>TUNING.leapY+1.0)return null;
var sp=F.SPEED*skill*TUNING.saveSprint,acc=F.ACCEL*skill,best=null;

var onRope= !!hs.field;
for(var i=0;i<agents.length;i++){
var ag=agents[i];
if(ag.index<0)continue;
if(onRope&&(ag.up|| !U.outsideRing(ag.x,ag.z)))continue;
var dd=Math.max(0,U.dist2(ag.x,ag.z,at.x,at.z)-TUNING.saveReach);
var slack=at.t-(F.REACTION_S+moveTime(dd,sp,acc));
if(slack>= -TUNING.saveLateS&&(!best||slack>best.slack))best={ag:ag,slack:slack};
}
if(!best)return null;
var who=best.ag,fielder={index:who.index,id:who.id,label:who.label};
var would=b.onFull?6:4,kind=b.onFull?'boundary':'dive',mate=null;
if(b.onFull){
var md=Infinity;
for(var j=0;j<agents.length;j++){
var a2=agents[j];
if(a2.index<0||a2===who)continue;
var dj=U.dist2(a2.x,a2.z,at.x,at.z);
if(dj<TUNING.relayR&&dj<md){md=dj;mate=a2;}
}
if(mate&&rnd(rng)<TUNING.relayP)kind='relay';else mate=null;
}


var pS=hs.field?clamp(hs.p*(0.55+0.45*skill)*(best.slack<0?TUNING.saveLateP:1),0,0.95):hs.p;
if(rnd(rng)>=pS)return{missed:{kind:kind,fielder:fielder,would:would,at:r3pt(at)}};
var runs=rnd(rng)<hs.twoP?2:1;

var r=Math.sqrt(at.x*at.x+at.z*at.z)||1;
var back=TUNING.parryBack[0]+(TUNING.parryBack[1]-TUNING.parryBack[0])*rnd(rng);
var drop=mate?towards(at,mate,Math.min(9,0.7*U.dist2(at.x,at.z,mate.x,mate.z)))
:{x:at.x-at.x/r*back,z:at.z-at.z/r*back};
var gatherer=mate||who;
var gatherT=at.t+(mate?TUNING.relayGatherS:TUNING.saveRecoverS);
var th=makeThrow(drop,gatherT);
play.result='runs';
play.runs=runs;
play.runTimes=runTimesFor(runs,runMul);
play.collectT=gatherT;
play.collectPos={x:r3(drop.x),z:r3(drop.z)};
play.ballEndT=gatherT;
play.throw=th.throwObj;
play.endT=Math.max(th.backT,play.runTimes[runs-1].endT)+0.5;
var dTo=U.dist2(who.x,who.z,at.x,at.z);
play.chaser={index:who.index,from:{x:who.x,z:who.z},to:towards(who,at,Math.max(0,dTo-0.6)),startT:F.REACTION_S,
arriveT:r3(at.t),action:kind==='dive'?'save_dive':'save_leap'};
play.fielderLabel=who.label;
play.fielderMoves=mate?[{index:mate.index,to:{x:r3(drop.x),z:r3(drop.z)}}]:nearbyMoves(agents,drop,who.index).slice(0,1);
play.save={
kind:kind,fielder:fielder,runs:runs,would:would,at:r3pt(at),
drop:{x:r3(drop.x),z:r3(drop.z)},
gather:{index:gatherer.index,id:gatherer.id,label:gatherer.label,t:r3(gatherT)},
relay:mate?{index:mate.index,id:mate.id,label:mate.label}:null
};
return{saved:true};
}


var DEEP_FOR={
midOn:['longOn','deepMidwicket'],midOff:['longOff','deepCover'],midwicket:['deepMidwicket','longOn','deepSquareLeg'],
cover:['deepCover','longOff','deepPoint'],slip2:['longOff','longOn'],shortLeg:['deepMidwicket','deepSquareLeg'],
squareLeg:['deepSquareLeg','deepMidwicket'],extraCover:['longOff','deepCover'],backwardPoint:['deepPoint','thirdMan'],point:['deepPoint','deepCover','thirdMan'],gully:['thirdMan','deepPoint'],
slip:['thirdMan','longOff']
};
var BACK_ORDER=['midOn','midOff','midwicket','cover','extraCover','slip2','shortLeg','squareLeg','point','backwardPoint','gully','slip'];











var NEVER_PLAN={slip:1,keeper:1,bowler:1};

function isLegBehind(f){
var th=U.fieldAngleDeg(f.x,f.z);
return th< -90&&th> -181&&Math.sqrt((f.x-S.x)*(f.x-S.x)+(f.z-S.z)*(f.z-S.z))>3;
}
function legBehind(list){var n=0;for(var i=0;list&&i<list.length;i++)if(isLegBehind(list[i]))n++;return n;}



var WANT={named:10,cover:13,margin:3.5,
names:[[-135,'Fine Leg'],[-100,'Deep Backward Square'],[-75,'Deep Square Leg'],[-20,'Deep Midwicket'],[0,'Long-on'],
[20,'Long-off'],[75,'Deep Cover'],[115,'Deep Point'],[135,'Deep Backward Point'],[181,'Third Man']]};
var DEEP_IDS=['fineLeg','thirdMan','deepPoint','deepCover','longOff','longOn','deepMidwicket','deepSquareLeg'];
function deepAt(ang,have){
var a=((ang+180)%360+360)%360-180,best=null,bd=WANT.named;
for(var i=0;i<DEEP_IDS.length;i++){
var P=POSITIONS[DEEP_IDS[i]](),g=angGap(U.fieldAngleDeg(P.x,P.z),a);
if(g<=bd&& !(have&&have[P.id])){bd=g;best=P;}
}
if(best)return best;
var label='Deep Fielder';
for(var k=0;k<WANT.names.length;k++)if(a<=WANT.names[k][0]){label=WANT.names[k][1];break;}
return F9('deepAt'+Math.round(a),label,deep(a,WANT.margin));
}
function angGap(a,b){var d=Math.abs(a-b)%360;return d>180?360-d:d;}
function wantField(out,want,maxOut,have){
var moves=[];
for(var w=0;w<want.length;w++){
var W=want[w];
if(!W|| !Array.isArray(W.deep))continue;
var covered=false,target=null,q,aimed=typeof W.ang==='number'&&isFinite(W.ang);

if(aimed){for(q=0;q<out.length;q++)if(isOut(out[q])&& !out[q].up&&angGap(U.fieldAngleDeg(out[q].x,out[q].z),W.ang)<=WANT.cover)covered=true;}
else for(q=0;q<out.length;q++)if(out[q].id===W.deep[0]&& !out[q].plan)covered=true;
if(covered)continue;


var legFull=legBehind(out)>=POWERPLAY.legBehind,spot=null,ta=0,onlyBehind=false;
var canBehind=out.some(function(g){return isLegBehind(g)&& !NEVER_PLAN[g.id]&& !g.plan&& !g.up;});
var cands=aimed?[deepAt(W.ang,have)]:[];
for(q=0;q<W.deep.length;q++)if(POSITIONS[W.deep[q]]&& !have[W.deep[q]])cands.push(POSITIONS[W.deep[q]]());
for(q=0;q<cands.length&& !target;q++){
var sp=cands[q],behindSp=isLegBehind(sp);
if(behindSp&&legFull&& !canBehind)continue;
target=sp.id;spot=sp;ta=U.fieldAngleDeg(sp.x,sp.z);onlyBehind=behindSp&&legFull;
}
if(!target)continue;
var roomy=typeof maxOut!=='number'||outsideRing(out)<maxOut;
var best= -1,bd=Infinity;
for(q=0;q<out.length;q++){
var f=out[q];
if(NEVER_PLAN[f.id]||f.plan||f.up)continue;
if(onlyBehind&& !isLegBehind(f))continue;
var outF=isOut(f);
if(!onlyBehind&&(roomy?outF: !outF))continue;
if(onlyBehind&& !roomy&& !outF)continue;
var a=U.fieldAngleDeg(f.x,f.z);

var d=roomy?angGap(a,ta): -angGap(a,ta)-want.reduce(function(t,x){
if(x&&typeof x.ang==='number'&&isFinite(x.ang))return t+angGap(a,x.ang);
var sp=x&&x.deep&&POSITIONS[x.deep[0]]?POSITIONS[x.deep[0]]():null;return t+(sp?angGap(a,U.fieldAngleDeg(sp.x,sp.z)):0);},0)*0.25;
if(d<bd){bd=d;best=q;}
}
if(best<0)continue;
var from=out[best].id;
out[best]={id:spot.id,label:spot.label,x:spot.x,z:spot.z,from:from,plan:W.plan||'move',sec:W.sec};
have[target]=true;
moves.push({sec:W.sec,id:spot.id,label:spot.label,plan:W.plan||null,from:from});
}
return moves;
}
function adaptField(fielders,hints){
var n=hints&&typeof hints.fieldBack==='number'?Math.max(0,Math.min(5,Math.round(hints.fieldBack))):0;
var want=hints&&Array.isArray(hints.want)&&hints.want.length?hints.want:null;
if(!fielders|| !fielders.length||(!n&& !want))return fielders;
var out=[],have={},i;
for(i=0;i<fielders.length;i++){
var f=fielders[i];
var cp={id:f.id,label:f.label,x:f.x,z:f.z};
if(f.up){cp.up=true;cp.from=f.from;}
out.push(cp);
have[f.id]=true;
if(f.up&&f.from)have[f.from]=true;
}
var planMoves=want?wantField(out,want,fielders.maxOut,have):[];

if(typeof fielders.maxOut==='number')n=Math.min(n,Math.max(0,fielders.maxOut-outsideRing(out)));
if(!n&& !planMoves.length)return fielders;
var moved=0;
for(var k=0;k<BACK_ORDER.length&&moved<n;k++){
var id=BACK_ORDER[k],opts=DEEP_FOR[id],deepId=null;
for(i=0;i<out.length&&out[i].id!==id;i++){}

var lb=legBehind(out),fromBehind=i<out.length&&isLegBehind(out[i]);
for(var q=0;q<opts.length;q++){
if(have[opts[q]])continue;
if(lb>=POWERPLAY.legBehind&& !fromBehind&&isLegBehind(POSITIONS[opts[q]]()))continue;
deepId=opts[q];break;
}
if(!deepId)continue;
for(i=0;i<out.length;i++){
if(out[i].id!==id)continue;
var p=POSITIONS[deepId]();
out[i]={id:p.id,label:p.label,x:p.x,z:p.z,from:id};
have[deepId]=true;
moved++;
break;
}
}
out.preset=fielders.preset;
['cover','coverAng','planPhase','planMode','planWhy'].forEach(function(k){if(fielders[k]!==undefined)out[k]=fielders[k];});
out.adapted=moved;
if(planMoves.length)out.planMoves=planMoves;
if(typeof fielders.maxOut==='number')out.maxOut=fielders.maxOut;
if(fielders.powerplay!==undefined)out.powerplay=fielders.powerplay;
return out;
}









function tryMiss(play,ev){
var ag=ev.ag,opp=ev.opp,T=TUNING;
if(ag.isBowler)return;
var L=play.tries||(play.tries=[]);
for(var i=0;i<L.length;i++)if(L[i].index===ag.index)return;
var leap=opp.y>T.tryLeapY;
var ball={x:opp.x,z:opp.z},d=U.dist2(ag.x,ag.z,ball.x,ball.z);
var to=towards(ag,ball,Math.max(0,d-(leap?T.tryLeap:T.tryDive)));
var tr=Math.sqrt(to.x*to.x+to.z*to.z),lim=ROPE-T.tryRopeIn;
if(tr>lim){to.x*=lim/tr;to.z*=lim/tr;}
var hand=leap?{x:opp.x,y:Math.max(1.6,opp.y-T.tryMiss),z:opp.z}:towards(ball,to,T.tryMiss);
if(!leap)hand.y=Math.max(0.2,Math.min(opp.y,1.2));
var arrive=opp.t-T.tryEvT;
L.push({index:ag.index,id:ag.id,label:ag.label,kind:leap?'leap':'dive',from:{x:r3(ag.x),z:r3(ag.z)},
to:{x:r3(to.x),z:r3(to.z)},startT:r3(Math.max(0,Math.min(opp.react,arrive-0.05))),t:r3(opp.t),
hand:{x:r3(hand.x),y:r3(hand.y),z:r3(hand.z)}});
}
function isTrier(play,idx){
for(var i=0;play.tries&&i<play.tries.length;i++)if(play.tries[i].index===idx)return true;
return false;
}
function diveMiss(play,ev,kind){
(play.dives||(play.dives=[])).push({index:ev.ag.index,id:ev.ag.id,label:ev.ag.label,kind:kind,t:r3(ev.opp.t),
x:r3(ev.opp.x),z:r3(ev.opp.z)});
}




function cordonFor(agents,hit){
var s=hit.samples,n=s.length/4,out=null,near2=TUNING.cordonNear*TUNING.cordonNear;
for(var a=0;a<agents.length;a++){
var ag=agents[a];
if(ag.isBowler||U.dist2(ag.x,ag.z,S.x,S.z)>TUNING.cordonR)continue;
var best=Infinity,bi= -1;
for(var i=1;i<n;i++){
if(s[i*4]>TUNING.cordonT)break;
var dx=s[i*4+1]-ag.x,dz=s[i*4+3]-ag.z,dd=dx*dx+dz*dz;
if(dd<best){best=dd;bi=i;}
}
if(bi<0||best>near2)continue;
var k=bi*4;
(out||(out=[])).push({index:ag.index,id:ag.id,label:ag.label,t:r3(s[k]),x:r3(s[k+1]),y:r3(s[k+2]),z:r3(s[k+3]),
d:r3(Math.sqrt(best))});
}
if(out)out.sort(function(p,q){return p.t-q.t;});
return out;
}
var lastAgents=null;






function resolvePlay(o){
var play=playCore(o),c=o.contact;


if(play.tries){
var chI=play.chaser?play.chaser.index: -99;
play.tries=play.tries.filter(function(t){return t.index!==chI;});
if(!play.tries.length)delete play.tries;
else if(play.fielderMoves)play.fielderMoves=play.fielderMoves.filter(function(m){return!isTrier(play,m.index);});
}
if(c&&c.edge&&c.edge!=='none'&&lastAgents&&o.hit&&o.hit.samples){
var cd=cordonFor(lastAgents,o.hit);
if(cd)play.cordon=cd;
}
lastAgents=null;
return play;
}
function playCore(o){
var hit=o.hit,contact=o.contact||null,rng=o.rng||Math.random;
var diff=C.DIFFICULTY[o.difficultyId]||C.DIFFICULTY.normal;
var skill=diff.fieldSkill;
var mods=o.mods||null;

if(mods&&typeof mods.skillMul==='number'&&mods.skillMul>0&&mods.skillMul!==1)skill*=clamp(mods.skillMul,0.8,1.25);
var catchMul=mods&&typeof mods.catchMul==='number'?clamp(mods.catchMul,0.3,1.5):1;
var runMul=mods&&typeof mods.runTimeMul==='number'?clamp(mods.runTimeMul,0.5,1.5):1;


var fmc=contact&&contact.format?formatCfg(contact.format):null;
if(fmc&&typeof fmc.cfg.catchMul==='number'&&fmc.cfg.catchMul>0)catchMul=clamp(catchMul*fmc.cfg.catchMul,0.3,1.5);
if(fmc&&typeof fmc.cfg.runMul==='number'&&fmc.cfg.runMul>0)runMul=clamp(runMul*fmc.cfg.runMul,0.5,1.5);
var fielders=o.fielders||PRESETS.standard;
var keeper=o.keeper||keeperPos('fast');
var bowlerPos=o.bowlerPos||DEFAULT_BOWLER_POS;
var freeHit= !!o.freeHit;

var safe= !!(contact&&contact.safe);
var heatSave=contact&&contact.heatSave&&contact.heatSave.armed?contact.heatSave:null;



var red=(o.format||(contact&&contact.format))==='TEST',anyFront=false;
var agents=[];
for(var i=0;i<fielders.length;i++){
var f=fielders[i];
var close=U.dist2(f.x,f.z,S.x,S.z)<TUNING.closeRadius;


agents.push({index:i,id:f.id,label:f.label,x:f.x,z:f.z,close:close,
behindZ:close&&f.z>C.PITCH.STRIKER_STUMPS_Z?C.PITCH.STRIKER_STUMPS_Z+0.25: -Infinity,isBowler:false,
front:close&&f.z<C.PITCH.STRIKER_STUMPS_Z-0.5,up: !!f.up});
if(agents[i].front)anyFront=true;
}
agents.push({index: -1,id:'keeper',label:'Keeper',x:keeper.x,z:keeper.z,close:true,
behindZ:C.PITCH.STRIKER_STUMPS_Z+0.25,isBowler:false,front:false,up:false});
agents.push({index: -2,id:'bowler',label:'Bowler',x:bowlerPos.x,z:bowlerPos.z,close:false,behindZ: -Infinity,isBowler:true,front:false,up:false});




var beat=contact&&typeof contact.ringBeat==='number'?contact.ringBeat: -1,bPath=beat>=0?num0(contact.ringPath):0,
goodOne=beat>=0&& !!contact.ringGood;
function ringDot(ev){
var ag=ev.ag,op=ev.opp;
if(ag.index=== -1||ag.up||U.dist2(ag.x,ag.z,S.x,S.z)>TUNING.ringBeatR)return false;
var moved=Math.max(0,(op.dist||0)-(op.reach!==undefined?op.reach:F.REACH));
var extra= !ev.dive&& !op.stationary?Math.min(TUNING.runningPickupMax,moved*TUNING.runningPickupS):0;
if(runsForTime(makeThrow({x:op.x,z:op.z},op.t+(ev.dive?TUNING.diveRecoverS:0),extra).backT,runMul)>0)return false;
if(!(bPath>0)||ag.isBowler)return true;

var s=hit.samples,iMax=Math.min(op.i,s.length/4-1);
for(var q=0;q<=iMax;q++){var ex=s[q*4+1]-ag.x,ez=s[q*4+3]-ag.z;if(ex*ex+ez*ez<=bPath*bPath)return false;}
return true;
}

function ringOne(ev){
finishGround(ev,ev.opp.t+(ev.dive?TUNING.diveRecoverS:0),ev.dive?'dive_stop':'pickup');
play.runs=1;play.runTimes=runTimesFor(1,runMul);play.throw=null;
play.endT=Math.max(play.collectT+0.6,play.runTimes[0].endT+0.5);
play.ringSingle=true;
return play;
}
lastAgents=agents;


var events=[];
var prep=scanPrep(hit);


var cheatF=contact&&contact.cheatField?contact.cheatField:null;
if(cheatF&&cheatF.speed>0)prep.spMul=clamp(cheatF.speed,0.2,2);

var cheatR=TC.Physics&&typeof TC.Physics.rules==='function'?TC.Physics.rules():null,gloves= !!(cheatR&&cheatR.keepers>0);



if(anyFront&& !red){
var lv=contact&&contact.launch&&contact.launch.vel,la0=contact&&contact.launchAngles;
prep.flat= !!(lv&&la0&&(!contact.edge||contact.edge==='none')&&la0.elevation<TUNING.frontPushEl&&
Math.sqrt(lv.x*lv.x+lv.y*lv.y+lv.z*lv.z)>=TUNING.frontFree);
}
for(var a=0;a<agents.length;a++){
var sc=scanAgent(agents[a],hit,skill,prep);
if(sc.dive)events.push({ag:agents[a],opp:sc.dive,dive:true});
if(sc.normal)events.push({ag:agents[a],opp:sc.normal,dive:false});
}
events.sort(function(p,q){return p.opp.t-q.opp.t||(p.dive?1:0)-(q.dive?1:0);});

var excluded={};
var play={
result:'runs',runs:0,dropped:false,chaser:null,catchT:null,collectT:null,throw:null,
ballEndT:0,runTimes:[],endT:0,fielderMoves:[],

how:null,catchBy:null,freeHit:freeHit,boundaryCatch:false,misfield:false,fellShort:false,fielderLabel:null,
collectPos:null
};

function chaserFor(ev,action,endT){
var ag=ev.ag,opp=ev.opp;
var reach=opp.reach!==undefined?opp.reach:(ev.dive?F.DIVE_REACH:F.REACH);
var runDist=Math.max(0,opp.dist-reach);
var to=towards(ag,opp,runDist);

if(ev.stance){to={x:ev.stance.x,z:ev.stance.z};runDist=U.dist2(ag.x,ag.z,to.x,to.z);}
var arrive=opp.react+moveTime(runDist,Math.max(0.1,opp.speed),opp.acc>0?opp.acc:Infinity);
return{index:ag.index,from:{x:ag.x,z:ag.z},to:to,startT:opp.react,
arriveT:Math.min(endT,Math.max(opp.react,arrive)),action:action};
}

function finishGround(ev,collectT,action){
var opp=ev.opp;
var pos={x:opp.x,z:opp.z};

var moved=Math.max(0,(opp.dist||0)-(opp.reach!==undefined?opp.reach:F.REACH));
var extra=action==='pickup'&& !opp.stationary?Math.min(TUNING.runningPickupMax,moved*TUNING.runningPickupS):0;
var th=makeThrow(pos,collectT,extra);
var tBack=th.backT;
var runs=runsForTime(tBack,runMul);
play.collectT=collectT;
play.collectPos=pos;
play.throw=th.throwObj;
play.ballEndT=collectT;
play.runs=runs;
play.runTimes=runTimesFor(runs,runMul);
var lastRun=runs>0?play.runTimes[runs-1].endT:0;
play.endT=Math.max(tBack,lastRun)+0.5;
play.chaser=chaserFor(ev,action,collectT);
play.fielderLabel=ev.ag.label;
play.fielderMoves=nearbyMoves(agents,pos,ev.ag.index);
return play;
}

var tLimit=hit.boundary?hit.boundary.t:Infinity;
for(var e=0;e<events.length;e++){
var ev=events[e];
if(excluded[ev.ag.index])continue;
if(ev.opp.t>tLimit)break;
var opp=ev.opp;
if(opp.kind==='catch'&&safe){


if(!ev.dive&&landsNear(hit,opp)&& !(ev.ag.front&&ballSpeedAt(hit,opp.i)>=TUNING.frontGone)){
play.fellShort=true;
finishGround({ag:ev.ag,opp:{t:opp.t,x:opp.x,y:C.BALL_RADIUS,z:opp.z,dist:opp.dist,react:opp.react,
speed:opp.speed},dive:false},opp.t+TUNING.shortPickupS,'pickup');

if(ev.ag.index>=0&&play.chaser)play.chaser.action='dive_stop';
return play;
}
excluded[ev.ag.index]=true;


if(!(red&&ev.ag.front&&ballSpeedAt(hit,opp.i)>=TUNING.frontGone))tryMiss(play,ev);
continue;
}


if(opp.kind==='catch'&& !ropeStance(ev)){
excluded[ev.ag.index]=true;
tryMiss(play,ev);
continue;
}
if(opp.kind==='catch'){
var sp=ballSpeedAt(hit,opp.i);
var p=catchProbability(ev.ag,{slack:opp.slack,y:opp.y,dive:ev.dive,dist:opp.dist,t:opp.t,
r:Math.sqrt(opp.x*opp.x+opp.z*opp.z)},sp,skill,contact);
if(catchMul!==1)p=clamp(p*catchMul,0.02,0.97);
if(gloves)p=clamp(1-(1-p)*0.25,0,0.98);
var pHand=p;
if(cheatF&&cheatF.held>=0&&cheatF.held!==1)p=clamp(p*cheatF.held,0,0.97);
if(rnd(rng)<p){
play.result='caught';
play.catchT=opp.t;
play.collectT=opp.t;
play.collectPos={x:opp.x,z:opp.z};
play.ballEndT=opp.t;
play.chaser=chaserFor(ev,ev.dive?'dive_catch':'catch',opp.t);
play.how=ev.ag.index=== -1?'caught_behind':'caught';
play.catchBy={index:ev.ag.index,id:ev.ag.id,label:ev.ag.label};
play.fielderLabel=ev.ag.label;
play.boundaryCatch=Math.sqrt(opp.x*opp.x+opp.z*opp.z)>ROPE-TUNING.ropeCatchBand;
if(play.boundaryCatch&&ev.ag.index>=0)play.rope=ropeFor(ev,play.chaser);
play.fielderMoves=nearbyMoves(agents,{x:opp.x,z:opp.z},ev.ag.index);
if(freeHit){

var thF=makeThrow({x:opp.x,z:opp.z},opp.t);
play.throw=thF.throwObj;
play.runs=runsForTime(thF.backT,runMul);
play.runTimes=runTimesFor(play.runs,runMul);
var lr=play.runs>0?play.runTimes[play.runs-1].endT:0;
play.endT=Math.max(thF.backT,lr)+0.5;
}else{
play.runs=0;
play.endT=opp.t+1.6;
}
return play;
}

if(ev.ag.front&&sp>=TUNING.frontGone){excluded[ev.ag.index]=true;continue;}




if(cheatF&&cheatF.bound>1&&hit.boundary&&rnd(rng)<1-1/cheatF.bound){excluded[ev.ag.index]=true;diveMiss(play,ev,'catch');continue;}
var pDrop=ev.dive?TUNING.diveDropShare:clamp(pHand/TUNING.dropFullP,TUNING.minDropShare,1);
if(rnd(rng)<pDrop){
play.dropped=true;
play.catchT=opp.t;
play.fielderLabel=ev.ag.label;
var evDrop={ag:ev.ag,opp:{t:opp.t,x:opp.x+(rnd(rng)-0.5)*1.2,y:C.BALL_RADIUS,z:opp.z+(rnd(rng)-0.5)*1.2,
dist:opp.dist,react:opp.react,speed:opp.speed},dive:ev.dive};
finishGround(evDrop,opp.t+TUNING.dropFumbleS+(ev.dive?0.35:0),ev.dive?'dive_catch':'catch');
play.catchBy={index:ev.ag.index,id:ev.ag.id,label:ev.ag.label};
return play;
}
if(!ev.dive){

var evShort={ag:ev.ag,opp:{t:opp.t,x:opp.x,y:C.BALL_RADIUS,z:opp.z,dist:opp.dist,react:opp.react,speed:opp.speed},dive:false};
play.fellShort=true;
return finishGround(evShort,opp.t+TUNING.shortPickupS,'pickup');
}
excluded[ev.ag.index]=true;
diveMiss(play,ev,'catch');
continue;
}



if(cheatF&&cheatF.bound>1&&hit.boundary&&rnd(rng)<1-1/cheatF.bound){excluded[ev.ag.index]=true;diveMiss(play,ev,'stop');continue;}
if(beat>=0&& !(goodOne&&ev.dive)&&ringDot(ev)){
if(beat>=1||(beat>0&&rnd(rng)<beat)){excluded[ev.ag.index]=true;diveMiss(play,ev,'stop');continue;}
return ringOne(ev);
}
if(ev.dive){
var sp2=ballSpeedAt(hit,opp.i);
var pStop=clamp((TUNING.diveStop-Math.max(0,sp2-12)*TUNING.diveStopSpeed-(opp.stretch||0)*TUNING.diveStopStretch)*
(0.6+0.4*skill),0.1,0.9);

if(rnd(rng)<pStop)return goodOne&&ringDot(ev)?ringOne(ev):finishGround(ev,opp.t+TUNING.diveRecoverS,'dive_stop');
play.misfield=true;
excluded[ev.ag.index]=true;
diveMiss(play,ev,'stop');
continue;
}
return finishGround(ev,opp.t,'pickup');
}


var b=hit.boundary;
if(b&&heatSave){

var sv=trySave(hit,agents,heatSave,rng,skill,runMul,play);
if(sv&&sv.saved)return play;
if(sv&&sv.missed)play.saveMissed=sv.missed;
}
if(b){
play.result=b.onFull?'six':'four';
play.runs=b.onFull?6:4;
play.ballEndT=b.t;
play.endT=b.t+1.2;

var best=null,bestD=Infinity;
for(var q=0;q<agents.length;q++){
if(agents[q].index<0||isTrier(play,agents[q].index))continue;
var dq=U.dist2(agents[q].x,agents[q].z,b.x,b.z);
if(dq<bestD){bestD=dq;best=agents[q];}
}
if(best&&bestD<32){
var runFor=Math.max(0,b.t-F.REACTION_S)*F.SPEED*skill;
var to=towards(best,b,Math.min(bestD,runFor+2));
play.chaser={index:best.index,from:{x:best.x,z:best.z},to:to,startT:F.REACTION_S,
arriveT:F.REACTION_S+U.dist2(best.x,best.z,to.x,to.z)/(F.SPEED*skill),action:'boundary_chase'};
play.fielderLabel=best.label;
}
play.fielderMoves=nearbyMoves(agents,b,best?best.index: -99).slice(0,1);
return play;
}

play.endT=(hit.stop?hit.stop.t:1)+1;
play.ballEndT=play.endT-1;
return play;
}












function throwTaker(play){
var th=play&&play.throw;
if(!th|| !th.from|| !th.to)return'none';
var own=th.toEnd==='striker'? -1: -2;
var by=play.save&&play.save.gather?play.save.gather.index:play.chaser?play.chaser.index:null;
if(by!==own)return own=== -1?'keeper':'bowler';
return U.dist2(th.from.x,th.from.z,th.to.x,th.to.z)<=TUNING.walkInM?'self':'backup';
}











var BACKUP={go:0.4,jog:5.5,run:7,early:0.3};
function backupFor(play,fielders,bowlerPos,keeper){
if(throwTaker(play)!=='backup')return null;
var th=play.throw,busy={},drift={},i;
for(i=0;play.fielderMoves&&i<play.fielderMoves.length;i++)drift[play.fielderMoves[i].index]=true;
var lists=[play.tries,play.dives,play.cordon];
for(var l=0;l<lists.length;l++)for(i=0;lists[l]&&i<lists[l].length;i++)busy[lists[l][i].index]=true;
var startT=(play.chaser?num0(play.chaser.startT):0)+BACKUP.go;
var avail=Math.max(0.2,th.arriveT-BACKUP.early-startT);
var best= -99,bd=Infinity,any= -99,ad=Infinity,dr= -99,dd=Infinity;
for(i=0;fielders&&i<fielders.length;i++){
var f=fielders[i];
if(!f||busy[i])continue;
var d=U.dist2(f.x,f.z,th.to.x,th.to.z);
if(drift[i]){if(d<=BACKUP.jog*avail&&d<dd){dd=d;dr=i;}continue;}
if(d<ad){ad=d;any=i;}
if(d<=BACKUP.jog*avail&&d<bd){bd=d;best=i;}
}
if(best=== -99&&dr!== -99){best=dr;bd=dd;}
if(best=== -99){

var o=th.toEnd==='striker'?(bowlerPos||DEFAULT_BOWLER_POS):(keeper||keeperPos('fast'));
var od=U.dist2(o.x,o.z,th.to.x,th.to.z);
if(od<ad){best=th.toEnd==='striker'? -2: -1;bd=od;}else{best=any;bd=ad;}
}
return{index:best,end:th.toEnd,to:{x:th.to.x,z:th.to.z},startT:r3(startT),speed:r3(clamp(bd/avail,BACKUP.jog,BACKUP.run))};
}












var KEEP={on:true,tol:0.3,maxMid:1,mem:12};
var KEEPS=[];
function keepMem(inn){
for(var i=0;i<KEEPS.length;i++)if(KEEPS[i].inn===inn)return KEEPS[i];
var m={inn:inn,prev:null,cur:null};
KEEPS.push(m);
if(KEEPS.length>KEEP.mem)KEEPS.shift();
return m;
}
function boundariesOf(inn){
var n=0,b=inn&&inn.batters;
for(var i=0;b&&i<b.length;i++)if(b[i])n+=(b[i].fours|0)+(b[i].sixes|0);
return n;
}

function sameField(a,b){
if(!a|| !b||a.length!==b.length)return false;
for(var i=0;i<a.length;i++){
if(!a[i]|| !b[i]||Math.abs(a[i].x-b[i].x)>KEEP.tol||Math.abs(a[i].z-b[i].z)>KEEP.tol)return false;
}
return true;
}
var KEEP_PROPS=['preset','cover','coverAng','planPhase','planMode','planWhy','maxOut','powerplay','restricted','adapted','custom'];
function copyField(f){
var out=[],i,k;
for(i=0;i<f.length;i++){
var c={},g=f[i];
for(k in g)if(Object.prototype.hasOwnProperty.call(g,k))c[k]=g[k];
out.push(c);
}
for(i=0;i<KEEP_PROPS.length;i++)if(f[KEEP_PROPS[i]]!==undefined)out[KEEP_PROPS[i]]=f[KEEP_PROPS[i]];
return out;
}
function keep(inn,want,o){
if(!KEEP.on|| !inn|| !want|| !want.length||typeof inn!=='object')return want;
var Ma=TC.Match,m=keepMem(inn),d=inn.deliveries|0,balls=inn.balls|0;
var s=m.cur&&m.cur.d===d?m.prev:m.cur;
var pp=null;
try{var sit=Ma&&Ma.situation?Ma.situation(inn):null;pp=sit&&sit.powerplay?sit.powerplay:null;}catch(e){pp=null;}
var c={d:d,over:Math.floor(balls/6),slot:balls%6,wk:inn.wickets|0,bnd:boundariesOf(inn),
phase:pp?(pp.id||'')+':'+pp.maxOut:'',bowler:Ma&&Ma.currentBowler?Ma.currentBowler(inn):null,
own:o&&o.own!==undefined&&o.own!==null?String(o.own):''};
var why=null,capped=false;
if(!s|| !s.field)why='start';
else if(s.over!==c.over||s.bowler!==c.bowler)why='over';
else if(s.own!==c.own)why='own';
else if(c.wk>s.wk)why='wicket';
else if(s.phase!==c.phase)why='limits';
else if(c.bnd>s.bnd){why='boundary';capped=true;}
else if(c.slot===5){why='last';capped=true;}
var mid= !!s&&s.over===c.over&&s.bowler===c.bowler;
var changes=mid?s.changes:0,lastD=mid?s.lastD: -9;
var field=want,changed=false,kept=false;
if(s&&s.field&& !sameField(want,s.field)){
if(why&& !(capped&&(changes>=KEEP.maxMid||lastD===s.d)))changed=true;
else if(typeof want.maxOut==='number'&&outsideRing(s.field)>want.maxOut){changed=true;why='limits';}
else{field=copyField(s.field);kept=true;}
if(changed&&mid){if(capped)changes++;lastD=d;}
}else if(!s|| !s.field)changed=true;
m.prev=s;
m.cur={d:d,over:c.over,bowler:c.bowler,own:c.own,wk:c.wk,bnd:c.bnd,phase:c.phase,planPhase:field.planPhase||null,field:copyField(field),
changes:changes,lastD:lastD,why:changed?why:kept?'kept':null,changed:changed};
return field;
}
















var PLAN={on:true,
defend:1.35,calm:1.15,attack:0.6,
newBall:0.33,
newPP:12,newT20:24,newOdi:6,newTest:9,
sector:30,hits:2,covers:2,hitsTest:3,coversTest:1};
function planMem(inn){return inn.capMem||(inn.capMem={pace:null,spin:null});}
function isNew(q,n){return typeof q.fresh==='number'&&q.fresh<n;}
function newTest(q){return q.newer<PLAN.newTest;}
function planMode(q,was){
if(q.so)return'defend';
if(q.test)return q.quick?'defend':q.phase==='pp'||newTest(q)||q.left<=3?'attack':'normal';
if(typeof q.ratio==='number'){

if(q.phase!=='pp'&&q.ratio>(was==='defend'?PLAN.calm:PLAN.defend))return'defend';
if(q.ratio<PLAN.attack&&q.left<=4)return'attack';
}
if(q.odi&&q.phase==='middle'&&isNew(q,PLAN.newOdi))return'attack';
if(q.phase==='pp'&&q.ppAt>=PLAN.newBall&&isNew(q,PLAN.newPP))return'attack';
if(!q.odi&&q.phase==='middle'&&isNew(q,PLAN.newT20))return'slip';
return'normal';
}

function newMan(q){
if(q.so||(q.phase==='pp'&&(q.test||q.ppAt<PLAN.newBall)))return false;
return q.test? !q.quick&&newTest(q):q.phase==='pp'?isNew(q,PLAN.newPP):q.phase==='middle'&&isNew(q,q.odi?PLAN.newOdi:PLAN.newT20);
}
function planKey(q,mode){
var spin=q.type==='spin',std=spin?(q.turn==='in'?'stdspin_in':'stdspin'):'stdpace';
if(q.test)return mode==='defend'?'defensive':mode==='attack'?'test':'test_old';
if(q.so)return'defensive';
if(mode==='attack'&&q.phase!=='death')return'attacking';
if(q.phase==='death')return spin?std:'deathfield';
if(mode==='defend')return spin?std:'defensive';

if((q.odi&&q.phase==='middle')||mode==='slip')return'standard';
if(q.phase==='pp')return spin?std:q.ppAt<PLAN.newBall?'attacking':'ppfield';
return std;
}
function plan(inn,q){
var m=planMem(inn),kind=q.type==='spin'?'spin':'pace',r=m[kind];
var over=Math.floor((inn.balls|0)/6),wk=inn.wickets|0;
var ph=q.phase+(q.phase==='pp'&& !q.test&&q.ppAt<PLAN.newBall?':new':'');
var same= !!r&&r.wk===wk&&r.phase===ph;

if(!same){
var held=r&&r.over===over?r.covers:[];
r=m[kind]={test: !!q.test,over: -1,wk:wk,phase:ph,turn:q.turn,mode:r?r.mode:null,why:null,hits:[],covers:held,gone:held.length>0,next:null};
}

if(r.over!==over){
r.over=over;r.mode=planMode(q,r.mode);r.why=newMan(q)?'batter':null;
if(same&&r.gone){r.covers=[];r.gone=false;}
if(typeof r.next==='number'){r.covers.unshift(r.next);r.next=null;if(r.covers.length>(r.test?PLAN.coversTest:PLAN.covers))r.covers.pop();}
}
return{key:planKey({type:q.type,phase:q.phase,turn:r.turn,ppAt:q.ppAt,test:q.test,so:q.so,odi:q.odi,left:q.left},r.mode),mode:r.mode,phase:ph,covers:r.covers.slice(),why:r.why};
}


function noteHit(inn,ang){
if(!inn||typeof ang!=='number'|| !isFinite(ang))return;
var bw=TC.Match&&TC.Match.currentBowler?TC.Match.currentBowler(inn):null,r=planMem(inn)[bw&&bw.type==='spin'?'spin':'pace'];
if(!r||r.wk!==(inn.wickets|0))return;
var near=0,want=r.test?PLAN.hitsTest:PLAN.hits;
if(!(r.test?PLAN.coversTest:PLAN.covers))return;
if(typeof r.next==='number'){r.hits.push(ang);return;}
for(var i=r.hits.length-1;i>=0;i--){
if(angGap(r.hits[i],ang)>PLAN.sector|| ++near<want-1)continue;
var at=Math.round(r.hits[i]+(((ang-r.hits[i]+540)%360)-180)/2);
r.hits=[];
for(var j=0;j<r.covers.length;j++)if(angGap(r.covers[j],at)<=PLAN.sector)return;
r.next=at;
return;
}
r.hits.push(ang);
}
function coverAt(field,angs){
if(!field|| !angs|| !angs.length)return field;
var out=[],have={};
field.forEach(function(f){
var c={};
for(var k in f)if(Object.prototype.hasOwnProperty.call(f,k))c[k]=f[k];
out.push(c);have[f.id]=true;if(f.up&&f.from)have[f.from]=true;
});
var mv=wantField(out,angs.map(function(a){return{sec:a,ang:a,deep:[],plan:'cover'};}),typeof field.maxOut==='number'?field.maxOut:6,have);
if(!mv.length)return field;
out.forEach(function(f){if(f.plan==='cover'){delete f.plan;delete f.sec;f.cover=true;}});
out.preset=field.preset;
if(field.maxOut!==undefined)out.maxOut=field.maxOut;
if(field.powerplay!==undefined)out.powerplay=field.powerplay;
if(field.restricted!==undefined)out.restricted=field.restricted;
out.cover=mv[0].label;
out.coverAng=mv[0].sec;
return out;
}

var IN_LINE={ppfield:1,test_old:1,deathfield:1};
function lineName(f,type){var n=nameOf(f.preset,type);return n&&IN_LINE[f.preset]===1?n+' FIELD':n;}
var CLOSE=[['slip2','second slip'],['shortLeg','short leg'],['gully','gully'],['slip','slip']];


function whyLine(inn){
var m=null,i;
for(i=0;i<KEEPS.length;i++)if(KEEPS[i].inn===inn)m=KEEPS[i];
var c=m&&m.cur,p=m&&m.said;
if(!c|| !c.field|| !p)return'';
var f=c.field,type=c.bowler?c.bowler.type||'medium':'medium',kind=type==='spin'?'spin':'pace',nm=lineName(f,type),was=p.phase,out='';
if(f.cover&&p.covers.indexOf(f.coverAng)<0)return(f.maxOut===undefined?'Three boundaries in one place. A man goes to ':'Two boundaries in one place. A man goes to ')+f.cover.toUpperCase()+'.';
if(!nm|| !f.planPhase)return'';
if(f.planWhy==='batter'&&(c.wk>p.wk||p.why!=='batter'))return f.planMode==='slip'&& !p.ids.slip?'They put a slip in for the new batter.':'New batter in: '+nm+'.';
if(f.preset==='defensive'&& !p.heard.rope)return'They want to stop the boundaries: '+nm+'.';
if(f.planMode==='attack'&& !f.planWhy&& !/^pp/.test(f.planPhase)&& !p.heard.last)return'They want the last wickets: '+nm+'.';

if(p.kind===kind)for(i=0;i<CLOSE.length&& !out;i++)if(p.ids[CLOSE[i][0]]&& !f.some(function(g){return g.id===CLOSE[i][0];}))out=CLOSE[i][1];
if(was&&f.planPhase!==was){
if(f.planPhase==='death')return'The last overs: '+nm+'.';
if(/^pp/.test(was)&&f.planPhase==='middle')return f.maxOut!==undefined?'The powerplay is over: '+nm+'.':out?'The ball is older, so they take the '+out+' out.':'The ball is older: '+nm+'.';
if(was==='pp:new'&&out)return'They take the '+out+' out.';
}
if(p.why==='batter'&& !f.planWhy&&out)return'The new batter has settled, so they take the '+out+' out.';
if(p.kind!==kind&& !p.heard[kind+' '+nm])return(kind==='spin'?'A spinner is bowling: ':'A seamer is bowling: ')+nm+'.';
return'';
}

function saidField(inn){
for(var i=0;i<KEEPS.length;i++)if(KEEPS[i].inn===inn&&KEEPS[i].cur){
var c=KEEPS[i].cur,f=c.field,was=KEEPS[i].said,type=c.bowler?c.bowler.type||'medium':'medium',kind=type==='spin'?'spin':'pace';
var old=was?was.covers:[],heard=was?was.heard:{},ids={};
if(f.cover)old=old.concat(f.coverAng).slice(-8);
f.forEach(function(g){ids[g.id]=true;});
heard[kind+' '+lineName(f,type)]=true;
if(f.preset==='defensive')heard.rope=true;
if(f.planMode==='attack'&& !f.planWhy&& !/^pp/.test(f.planPhase||''))heard.last=true;
KEEPS[i].said={phase:c.planPhase,wk:c.wk,kind:kind,covers:old,why:f.planWhy,ids:ids,heard:heard};
}
}

function keepLast(inn){
for(var i=0;i<KEEPS.length;i++)if(KEEPS[i].inn===inn&&KEEPS[i].cur){
var q=KEEPS[i].cur;
return{d:q.d,over:q.over,why:q.why,changed:q.changed,changes:q.changes};
}
return null;
}

TC.Fielding={
PRESETS:PRESETS,READY:READY,PLAN:PLAN,
plan:plan,planKey:planKey,planMode:planMode,noteHit:noteHit,coverAt:coverAt,whyLine:whyLine,saidField:saidField,
NAMES:NAMES,nameOf:nameOf,
POSITIONS:POSITIONS,
fieldFor:fieldFor,
keeperPos:keeperPos,
resolvePlay:resolvePlay,
throwTaker:throwTaker,backupFor:backupFor,
presetFor:presetFor,
adaptField:adaptField,WANT:WANT,deepAt:deepAt,

keep:keep,keepLast:keepLast,sameField:sameField,KEEP:KEEP,

powerplay:powerplay,
restrict:restrict,
outsideRing:outsideRing,
fieldIntent:fieldIntent,
POWERPLAY:POWERPLAY,
formatCfg:formatCfg,
runsForTime:runsForTime,
runTimesFor:runTimesFor,
DEFAULT_BOWLER_POS:DEFAULT_BOWLER_POS,
TUNING:TUNING,


ROPE_RULE:ROPE_RULE,
ropeLine:ropeLine,
feetAt:feetAt,
bootsIn:bootsIn,


ROPE_REACH:ROPE_REACH,bootExt:bootExt,shoeOut:shoeOut,shoeIn:shoeIn,
_oldBoots:function(on){RR_OLD= !!on;return RR_OLD;},
legalStance:legalStance,


ropeStance:ropeStance
};
})(typeof window!=='undefined'?window:globalThis);
