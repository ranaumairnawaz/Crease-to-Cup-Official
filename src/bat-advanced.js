






































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};




var SCHEMES=['normal','advanced','swipe'];
var ORDER=['normal','swipe','advanced'];
var SCHEME_LABELS={normal:'TAP',swipe:'SWIPE',advanced:'AIM'};
var SCHEME_NOTES={
normal:'LEG, OFF or BLOCK. Tap one as the ball arrives.',
swipe:'Swipe where you want it to go as the ball arrives. Tap to block.',
advanced:'Aim with the stick, pick a shot, press PLAY on time.'
};
var SCHEME_SHARED='Same leaderboards. Change it any time.';
var MODES=['defend','loft','cheeky'];
var CHEEKY=['sweep','reverse_sweep','scoop','ramp','charge'];
var NEW_KEY='tonk.advnew.v1';




var AI_LIVE=false;





var STANDINS={
sweep:'pull',
reverse_sweep:'cut',
scoop:'hook',
ramp:'cut',
charge:'loft_leg',

aim:{
straight:{ground:['drive_straight','punch'],loft:'loft_straight'},
cover:{ground:['drive_off','punch'],loft:'loft_off'},
point:{ground:['drive_off','cut'],loft:'loft_off'},
third_man:{ground:['cut','cut'],loft:'cut'},
behind:{ground:['cut','cut'],loft:'cut'},
fine_leg:{ground:['drive_leg','pull'],loft:'hook'},
square_leg:{ground:['drive_leg','pull'],loft:'loft_leg'},
midwicket:{ground:['drive_leg','pull'],loft:'loft_leg'}
},
defend:'defend'
};



var STROKE_ONLY={charge:true};



function clipFor(shot){
try{
var CL=TC.Characters&&TC.Characters.CLIPS;
if(CL&&shot&&Object.prototype.hasOwnProperty.call(CL,shot)&&CL[shot]){
var ev=CL[shot].events;
if(!STROKE_ONLY[shot]||(ev&&typeof ev.contact==='number'&&isFinite(ev.contact)))return shot;
}
}catch(e){}
return STANDINS[shot]||'defend';
}


var ZONES=[
{id:'straight',label:'STRAIGHT',lo: -12,hi:12,mid:0},
{id:'cover',label:'COVER',lo:12,hi:58,mid:38},
{id:'point',label:'POINT',lo:58,hi:104,mid:86},
{id:'third_man',label:'THIRD MAN',lo:104,hi:155,mid:132},
{id:'midwicket',label:'MIDWICKET',lo: -58,hi: -12,mid: -38},
{id:'square_leg',label:'SQUARE LEG',lo: -104,hi: -58,mid: -84},
{id:'fine_leg',label:'FINE LEG',lo: -155,hi: -104,mid: -132},
{id:'behind',label:'BEHIND',lo:155,hi:205,mid:180}
];

var TUNING={
dead:0.3,
noAim:0,
straight:12,


steer:{perfect:1,good:0.5,ok:0.2,edge:0},
noise:{perfect:2.5,good:7,ok:11,edge:0},



steerLoft:{perfect:1,good:0,ok:0,edge:0},
noiseLoft:{perfect:3,good:0,ok:0,edge:0},
maxFine:165,



stretch:{free:45,span:90,pace:0.35,k:{perfect:0,good:0.22,ok:0.45,edge:0.6}},

defend:{share:{perfect:0.55,good:0.35,ok:0.15,edge:0},max:40,clamp:75},
cheeky:{

bad:{perfect:0,good:0.09,ok:0.5,edge:0.8},
wrong:{perfect:0,good:0.62,ok:0.85,edge:0.94},
pow:1.3,

qLo:0.42,

arc:{sweep:[-168,-58,-105],reverse_sweep:[58,160,110],scoop:[158,202,180],ramp:[118,172,148],charge:[-30,30,0]},
straight:18,
gapWin:18,
noise:{perfect:3,good:9,ok:15,edge:18},


missShare:{sweep:0.45,reverse_sweep:0.42,scoop:0.38,ramp:0.3,charge:0.6},
lbwPad:0.55,
feeble:0.35,
gradeQ:{perfect:1,good:0.88,ok:0.75,edge:0.6},


scoop:[0.42,0.42,3],ramp:[0.45,0.4,3]
},

charge:{


miss:{yorker:0.8,short:0.15,spin:0.6,pace:0.35},


sky:0.45,skyShort:0.7,

bad:{perfect:0,good:0.17,ok:0.6,edge:0.85},
wrong:{perfect:0,good:0.75,ok:0.9,edge:0.95},





speed:[11,29.5],spread:0.9,el:[27,33],
gapFrom:30
}
};



var FIT={
sweep:{spin:[0.45,1.0,0.95,0.5,0.1],pace:[0.25,0.65,0.5,0.15,0.04]},
reverse_sweep:{spin:[0.35,0.92,0.9,0.45,0.1],pace:[0.12,0.35,0.3,0.12,0.04]},
scoop:{spin:[0.3,0.42,0.28,0.1,0.04],pace:[0.85,1.0,0.5,0.14,0.03]},
ramp:{spin:[0.05,0.1,0.15,0.22,0.1],pace:[0.04,0.14,0.5,1.0,0.62]},
charge:{spin:[0.3,1.0,0.95,0.3,0.08],medium:[0.15,0.9,0.55,0.12,0.04],pace:[0.05,0.3,0.2,0.05,0.02]}
};
var LEN_I={yorker:0,full:1,good:2,short:3,bouncer:4};
var NAMES={sweep:'Sweep',reverse_sweep:'Reverse Sweep',scoop:'Scoop',ramp:'Ramp',charge:'The Charge'};
var LABELS={sweep:'SWEEP',reverse_sweep:'REVERSE SWEEP',scoop:'SCOOP',ramp:'RAMP',charge:'THE CHARGE'};

var ADVICE={charge:'CHARGE'};


function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function rnd(rng){return typeof rng==='function'?rng():Math.random();}
function rrange(rng,a,b){return a+(b-a)*rnd(rng);}
function gauss(rng,m,sd){var u=1-rnd(rng),v=rnd(rng);return m+sd*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
function wrap(a){a=((a+180)%360+360)%360-180;return a;}
function merge(a,b){var o={},k;for(k in a)if(Object.prototype.hasOwnProperty.call(a,k))o[k]=a[k];for(k in b)if(Object.prototype.hasOwnProperty.call(b,k))o[k]=b[k];return o;}
function Sh(){return TC.Shots;}
function V(sp,th,el){
var P=TC.Physics;
if(P&&typeof P.velocityFromAngles==='function')return P.velocityFromAngles(sp,th,el);
var t=th*Math.PI/180,e=el*Math.PI/180,h=sp*Math.cos(e);
return{x:h*Math.sin(t),y:sp*Math.sin(e),z: -h*Math.cos(t)};
}
function bouncerH(){var S=Sh();return S&&S.TUNING?S.TUNING.bouncerHeight:1.25;}
function arrY(traj){return traj&&traj.arrival?traj.arrival.y:0.6;}

function lenOf(d,traj){
var L=d&&LEN_I[d.length]!==undefined?d.length:'good';
if(arrY(traj)>bouncerH()&&(L==='short'||L==='good'))L='bouncer';
return L;
}
function isSpin(d){return!!(d&&d.bowlerType==='spin');}
function contactPos(traj){
var a=traj.arrival,C=TC.Config;
return{x:a.x,y:Math.max(a.y,0.1),z:isFinite(a.z)?a.z:C&&typeof C.CONTACT_Z==='number'?C.CONTACT_Z:8.95};
}


function normScheme(v){return v==='advanced'||v==='swipe'?v:'normal';}





var NEW_SCHEME='advanced';
function newStart(o){
return o&&o.first===true&&o.fresh===true&&o.saves===true&&o.settings===false&&o.tester===false?NEW_SCHEME:null;
}
function schemeOf(settings){return normScheme(settings&&typeof settings==='object'?settings.batControls:null);}

function usesAim(scheme){var v=normScheme(scheme);return v==='advanced'||v==='swipe';}
function schemeLabel(scheme){return SCHEME_LABELS[normScheme(scheme)];}
function normMode(m){return MODES.indexOf(m)>=0?m:null;}


function aimFromStick(x,y,hand,view){
x=num(x,0);y=num(y,0);
var r=Math.sqrt(x*x+y*y);
if(!(r>=TUNING.dead))return null;
var phi=Math.atan2(x,y)*180/Math.PI;
return Math.round(fieldFromScreen(phi,hand,view)*10)/10;
}

function screenOf(theta,hand,view){return screenFromField(theta,hand,view);}






function fieldFromScreen(screen,hand,view){
if(screen===null||screen===undefined|| !isFinite(screen))return null;
return wrap((hand<0? -1:1)*(+screen+(view==='tv'?180:0)));
}

function screenFromField(theta,hand,view){
if(theta===null||theta===undefined|| !isFinite(theta))return null;
var s=(hand<0? -1:1)*theta;
return view==='tv'?wrap(s-180):s;
}
function zoneOf(theta){
if(theta===null||theta===undefined|| !isFinite(theta))return null;
var t=wrap(theta);
for(var i=0;i<ZONES.length-1;i++)if(t>=ZONES[i].lo&&t<=ZONES[i].hi)return ZONES[i];
return ZONES[ZONES.length-1];
}


function fitOf(shot,d,traj){
var F=FIT[shot];
if(!F|| !d)return 0;
var row=isSpin(d)?F.spin:F.medium&&d.bowlerType==='medium'?F.medium:F.pace;
var f=row[LEN_I[lenOf(d,traj)]];
var x=num(d.lineX,0);
if(shot==='sweep'&&x>0.9)f*=0.6;
if(shot==='reverse_sweep'&&x< -0.75)f*=0.6;
if(shot==='scoop'&&Math.abs(x)>0.7)f*=0.55;
if(shot==='ramp'&&x< -0.5)f*=0.5;
if(shot==='charge'&&Math.abs(x)>0.85)f*=0.65;
if(d.isWide)f*=0.7;
return Math.round(clamp(f,0,1)*1000)/1000;
}



function cheekyFor(aim,d,traj){
if(aim!==null&&aim!==undefined&&isFinite(aim)){
var a=wrap(aim);
if(Math.abs(a)>=155)return'scoop';
if(Math.abs(a)<=TUNING.cheeky.straight)return'charge';
return a>0?(isSpin(d)?'reverse_sweep':'ramp'):'sweep';
}
var best='sweep',bf= -1;
for(var i=0;i<CHEEKY.length;i++){var f=fitOf(CHEEKY[i],d,traj);if(f>bf+1e-9){bf=f;best=CHEEKY[i];}}
return best;
}

function cheekyLabel(aim,type){
if(aim===null||aim===undefined|| !isFinite(aim))return'CHEEKY';
var a=wrap(aim);
if(Math.abs(a)>=155)return LABELS.scoop;
if(Math.abs(a)<=TUNING.cheeky.straight)return LABELS.charge;
return a>0?(type==='spin'?LABELS.reverse_sweep:LABELS.ramp):LABELS.sweep;
}






function pressFor(aim,mode,d,traj){
var S=Sh();
if(mode==='defend')return{shot:'block',lofted:false};
var lofted=mode==='loft',shot;
if(aim===null||aim===undefined|| !isFinite(aim)){
var bp=S.bestPressFor(d,traj);
shot=bp.shot;
if(shot==='block'&&lofted)shot=num(d.lineX,0)>0.05?'off':'leg';
}else{
var a=wrap(aim);
if(a>TUNING.straight)shot='off';
else if(a< -TUNING.straight)shot='leg';
else{
var L=S.pressStroke('leg',d,traj,true,lofted),O=S.pressStroke('off',d,traj,true,lofted);
if(L.stroke==='straight'&&O.stroke!=='straight')shot='leg';
else if(O.stroke==='straight'&&L.stroke!=='straight')shot='off';
else if(L.stroke==='straight')shot=num(d.lineX,0)>0.02?'off':'leg';
else shot=L.compat>O.compat?'leg':'off';
}
}
return{shot:shot,lofted:lofted};
}


function aimedName(c,d,traj){
var th=c.launchAngles.theta,z=zoneOf(th),lk=lenOf(d,traj),short=lk==='short'||lk==='bouncer',L= !!c.lofted;
var spin=isSpin(d);
switch(z?z.id:'straight'){
case'straight':return L?(short?'Flat Bat':'Lofted Drive'):lk==='yorker'?'Dig Out':short?'Back-foot Drive':'Straight Drive';
case'cover':return L?(short?'Upper Cut':th<26?'Lofted Off Drive':'Lofted Cover Drive'):short?'Back-foot Punch':th<26?'Off Drive':'Cover Drive';
case'point':return short?(L?'Upper Cut':'Cut'):L?'Lofted Square Drive':lk==='yorker'?'Squeeze':'Square Drive';
case'third_man':return short?(L?'Upper Cut':'Late Cut'):L?'Upper Cut':'Steer';
case'behind':return th>0?'Late Dab':'Leg Glance';
case'fine_leg':return short?(L||lk==='bouncer'?'Hook':'Pull'):L?'Lofted Flick':'Leg Glance';
case'square_leg':return short?(lk==='bouncer'&&L?'Hook':'Pull'):L?(spin?'Slog Sweep':'Slog'):'Flick';
default:return short?'Pull':L?(th> -26?'Lofted On Drive':'Slog'):th> -26?'On Drive':'Clip';
}
}








var OWN={dab:'Steer / Late Dab',glance:'Leg Glance',upper_cut:'Upper Cut'};
function ownStroke(z,th,lofted,short){
switch(z){
case'third_man':return lofted?(short?'upper_cut':null):short?null:'dab';
case'point':case'cover':return lofted&&short?'upper_cut':null;
case'behind':return lofted?null:th>0?'dab':'glance';
case'fine_leg':return!lofted&& !short?'glance':null;
case'straight':return lofted&&short?'flat_six':null;
default:return null;
}
}
function ownClip(name){
try{
var CL=TC.Characters&&TC.Characters.CLIPS,k=CL&&name&&Object.prototype.hasOwnProperty.call(CL,name)?CL[name]:null;
return!!(k&&k.events&&typeof k.events.contact==='number'&&isFinite(k.events.contact));
}catch(e){return false;}
}





TUNING.upperCut={fine:125};
function upperCutFits(c,traj){
if(arrY(traj)>bouncerH())return true;
var aim=c.adv&&typeof c.adv.aim==='number'&&isFinite(c.adv.aim)?wrap(c.adv.aim):null;
return aim!==null&&aim>=TUNING.upperCut.fine;
}
function aimedAnim(c,d,traj){
var z=zoneOf(c.launchAngles.theta),s=STANDINS.aim[z?z.id:'straight']||STANDINS.aim.straight,lk=lenOf(d,traj);
var own=ownStroke(z?z.id:'straight',c.launchAngles.theta,!!c.lofted,lk==='short'||lk==='bouncer');
if(own==='upper_cut'&& !upperCutFits(c,traj))return z&&z.id==='cover'?s.loft:'cut';
if(own&&ownClip(own))return own;
if(c.lofted)return s.loft;
return s.ground[lk==='short'||lk==='bouncer'?1:0];
}


var WORDS={leg:'aim LEG SIDE',off:'aim OFF SIDE',block:'DEFEND',straight:'aim STRAIGHT',back:'DEFEND'};


function advAdvice(a,shot){
if(!a||typeof a!=='object')return a||null;
var out=merge(a,{});
if(a.better&&a.better.shot){
var w=WORDS[a.better.shot]||'aim it';
var reason=a.reason?String(a.reason).charAt(0).toUpperCase()+String(a.reason).slice(1):'';
var same= !!shot&&shot!=='block'&&(a.better.shot===shot||a.better.alt===shot);
if(same)w=a.better.lofted?'add LOFT':'keep it down';
out.text=(reason?reason+' - ':'')+w+(a.better.lofted&& !a.loftOn&& !same?' + LOFT':'');
}
return out;
}
function cheekyAdvice(shot,fit,d,traj){
if(fit>=0.45)return{ok:true,better:null,reason:null,text:null};
var lk=lenOf(d,traj),best=cheekyFor(null,d,traj),bf=fitOf(best,d,traj);
var why=lk==='bouncer'?'Bouncer':lk==='short'?'Short ball':lk==='yorker'?'Yorker':
shot==='charge'&&d.bowlerType==='fast'?'Real pace':isSpin(d)?'Spin':'Full ball';
var text=why+' - no '+(ADVICE[shot]||LABELS[shot])+(bf>=0.6&&best!==shot?'. '+(ADVICE[best]||LABELS[best])+' it':'');
return{ok:false,better:null,reason:why.toLowerCase(),text:text};
}





function fixedRng(){return 0.5;}
function probe(o){
return Sh().resolveContact(merge(o,{shot:'block',lofted:false,rng:fixedRng,field:undefined}));
}


function naturalAngle(c,d,traj){
if(c.lean)return c.lean<0? -18:20;
try{return Sh().shotInfo(c.stroke||c.shot,!!c.lofted,d,traj).angle;}catch(e){return c.launchAngles?c.launchAngles.theta:0;}
}
function setDir(c,th){
var a=c.launchAngles;
th=wrap(th);
c.launch=merge(c.launch,{vel:V(a.speed,th,a.elevation)});
c.launchAngles={theta:Math.round(th*100)/100,elevation:a.elevation,speed:a.speed};
}

function reachEdge(c,side,o,rng){
var traj=o.traj,d=o.delivery,vIn=traj.arrivalSpeed||num(d.speed,30)*0.85,pos=contactPos(traj),th,el,sp,type;
if(side>0){type='outside';th=rrange(rng,118,150);el=rrange(rng,-4,12);sp=vIn*rrange(rng,0.55,0.9);c.edgeKind='thick';c.thickEdge=true;}
else if(rnd(rng)<0.55){type='leading';th=rrange(rng,18,80);el=rrange(rng,14,38);sp=rrange(rng,10,18);c.edgeKind='leading';}
else{type='top';th= -rrange(rng,100,170);el=rrange(rng,50,74);sp=rrange(rng,11,19);c.edgeKind='top';}
c.edge=type;c.edgeCause='shot';c.why='aim';
c.connected=true;c.safe=false;c.quality=Math.round(rrange(rng,0.12,0.26)*1000)/1000;
c.launch={pos:pos,vel:V(sp,th,el)};
c.launchAngles={theta:th,elevation:el,speed:sp};
return c;
}
function resolveAimed(o,adv,rng){
var d=o.delivery,traj=o.traj,aim=adv.aim,mode=adv.mode;
var pr=pressFor(aim,mode,d,traj);

var c=Sh().resolveContact(merge(o,{shot:pr.shot,lofted:pr.lofted}));
var g=c.timing?c.timing.grade:null;
c.adv={scheme:'advanced',aim:aim,mode:mode,zone:aim===null?null:zoneOf(aim).id,press:pr.shot,steer:0};
if(c.advice)c.advice=advAdvice(c.advice,pr.shot);


if(aim!==null&&c.swingAndMiss&&c.anim==='miss'&&mode!=='defend'&&c.stroke!=='block'){
var am=aimedAnim({launchAngles:{theta:wrap(aim)},lofted: !!c.lofted,adv:c.adv},d,traj);
if(am)c.missClip=am;
}
if(aim===null|| !c.connected|| !c.launchAngles||(c.edge&&c.edge!=='none')|| !g)return c;
var a=c.launchAngles;
if(mode==='defend'||c.stroke==='block'){
var DF=TUNING.defend,ks=num(DF.share[g],0);
if(!(ks>0))return c;
var dd=clamp(wrap(aim-a.theta)*ks,-DF.max,DF.max);
setDir(c,clamp(a.theta+dd,-DF.clamp,DF.clamp));
c.adv.steer=Math.round(dd*10)/10;
return c;
}

var ST=TUNING.stretch,nat=naturalAngle(c,d,traj),stretch=Math.abs(wrap(aim-nat))-ST.free;
var pR=stretch>0&& !c.safe?num(ST.k[g],0)*clamp(stretch/ST.span,0,1)*(o.mods&&typeof o.mods.edgeMul==='number'?clamp(o.mods.edgeMul,0,2):1):0;
if(pR>0&&rnd(rng)<pR){
reachEdge(c,wrap(aim)>=0?1: -1,o,rng);
c.adv.reach=true;
return c;
}
var k=num((c.lofted?TUNING.steerLoft:TUNING.steer)[g],0);
if(!(k>0))return c;




var th0=c.gapKind?wrap(a.theta-num(c.loftGap,0)-num(c.groundGap,0)):a.theta;
var target=c.lofted?th0+wrap(aim-th0)*k:aim+(1-k)*wrap(th0-nat);


var reach=stretch>0?clamp(stretch/ST.span,0,1):0;
var th=th0+wrap(target-th0)*(1-0.85*reach)+gauss(rng,0,num((c.lofted?TUNING.noiseLoft:TUNING.noise)[g],0));
th=wrap(th);
if(Math.abs(th)>TUNING.maxFine)th=th>0?TUNING.maxFine: -TUNING.maxFine;
if(reach>0)c.launchAngles=merge(c.launchAngles,{speed:a.speed*(1-ST.pace*reach)});
setDir(c,th);



if(c.gapKind&&Sh().gapLean){
delete c.loftGap;delete c.groundGap;
var gl=Sh().gapLean(o,c);
if(gl!==0){
var th2=wrap(th+gl);
if(Math.abs(th2)>TUNING.maxFine)th2=th2>0?TUNING.maxFine: -TUNING.maxFine;
gl=wrap(th2-th);
if(gl!==0){
th=th2;setDir(c,th);
c[c.gapKind==='loft'?'loftGap':'groundGap']=Math.round(gl*100)/100;
}
}
}
c.adv.steer=Math.round(wrap(th-th0)*10)/10;
c.aimed=true;
c.shotName=aimedName(c,d,traj);
var an=aimedAnim(c,d,traj);
if(an&&c.anim!=='duck'&&c.anim!=='miss')c.anim=an;
return c;
}




function cheekyGap(o,th0,arc,minR){
var F=o.field,C=TC.Config;
if(!F|| !F.length)return th0;
var cz=C?C.CONTACT_Z:8.95,W=TUNING.cheeky.gapWin,best=th0,bs= -Infinity,rMin=num(minR,3);
var lo=Math.max(arc[0],th0-W),hi=Math.min(arc[1],th0+W);
for(var th=Math.ceil(lo);th<=hi;th+=1){
var m=Infinity;
for(var i=0;i<F.length;i++){
var f=F[i];
if(!f|| !isFinite(f.x)|| !isFinite(f.z))continue;
var dz=f.z-cz,r=Math.sqrt(f.x*f.x+dz*dz);
if(r<rMin)continue;
var fa=Math.atan2(f.x,-dz)*180/Math.PI,ad=Math.abs(wrap(th-fa));
var v=ad>=90?r:r*Math.sin(ad*Math.PI/180)-0.2*r-2;
if(v<m)m=v;
}
var sc=Math.min(m,8)-0.03*Math.abs(th-th0);
if(sc>bs){bs=sc;best=th;}
}
return best;
}
function arcAim(shot,aim){
var A=TUNING.cheeky.arc[shot];
if(aim===null||aim===undefined|| !isFinite(aim))return A[2];
var a=wrap(aim);
if(shot==='scoop'){if(a<0)a+=360;return clamp(a,A[0],A[1]);}
return clamp(a,A[0],A[1]);
}

function chargeSide(aim,d){
if(aim!==null&&aim!==undefined&&isFinite(aim)&&Math.abs(aim)>0.5)return aim>0?'off':'leg';
return num(d.lineX,0)>0.02?'off':'leg';
}

function chargeMissShare(d,traj){
var M=TUNING.charge.miss,lk=lenOf(d,traj);
return lk==='yorker'?M.yorker:lk==='short'||lk==='bouncer'?M.short:isSpin(d)?M.spin:M.pace;
}
function resolveCheeky(o,adv,rng){
var d=o.delivery,traj=o.traj,S=Sh();
var shot=cheekyFor(adv.aim,d,traj),fit=fitOf(shot,d,traj),charge=shot==='charge';
var pb=probe(o),tm=pb.timing||{grade:'miss',side:'late',deltaMs:o.deltaMs,quality:0},g=tm.grade;
var side=charge?chargeSide(adv.aim,d):shot==='sweep'||shot==='scoop'?'leg':'off';
var c={
connected:false,edge:'none',shot:side,lofted:shot==='scoop'||shot==='ramp'||charge,stroke:shot,cheeky:shot,
shotName:NAMES[shot],anim:clipFor(shot),timing:{grade:g,side:tm.side,deltaMs:o.deltaMs,quality:tm.quality},quality:0,
launch:null,launchT:traj.arrival.t,missOutcome:null,missT:null,freeHit: !!o.freeHit,compat:fit,
bouncer:arrY(traj)>bouncerH(),deliveryLine:d.line,deliveryLength:d.length,player:true
};
if(pb.format)c.format=pb.format;
if(pb.line)c.line=true;
var safeRule=o.safePerfect===true||o.safePerfect===false?o.safePerfect: !!o.heat;
c.perfect=g==='perfect';

c.safe= !!pb.safe||(c.perfect&&safeRule);
c.adv={scheme:'advanced',aim:adv.aim,mode:'cheeky',zone:adv.aim===null?null:zoneOf(adv.aim).id,press:side,shot:shot,fit:fit};
c.advice=cheekyAdvice(shot,fit,d,traj);
function miss(){
var m=S.missOutcomeFor(d,traj);
c.connected=false;S.swingMiss(c,traj);
c.missOutcome=m.outcome;c.missT=m.t;
if(charge){





if(m.outcome==='beaten'&&isSpin(d)){c.missOutcome='stumped';c.stumped=true;c.missT=traj.keeper?traj.keeper.t:traj.arrival.t;}
else if(m.outcome==='wide'&&isSpin(d)&& !o.freeHit&& !d.isNoBall){c.missOutcome='stumped';c.stumped=true;c.wide=true;c.missT=traj.keeper?traj.keeper.t:traj.arrival.t;}
else if(m.outcome==='lbw')c.missOutcome='pad_not_out';
}else if(m.outcome==='bowled'&&shot!=='ramp'&&(d.length==='yorker'||d.length==='full'||d.length==='good')&& !traj.pitchedOutsideLeg&&
rnd(rng)<TUNING.cheeky.lbwPad){c.missOutcome='lbw';c.padFirst=true;c.missT=traj.arrival.t;}
if(c.line)c.why='cheeky';
return c;
}
if(g==='miss'||g==='leave'|| !g)return miss();
var CK=TUNING.cheeky;
var edgeMul=o.mods&&typeof o.mods.edgeMul==='number'?clamp(o.mods.edgeMul,0,2):1;
var fc=pb.format&&S.formatCfg?S.formatCfg(pb.format):null;
var fk=fc&&fc.cfg&&typeof fc.cfg.edge==='number'?clamp(fc.cfg.edge,0.5,1.6):1;
var bad=num((charge?TUNING.charge.bad:CK.bad)[g],0),wrong=Math.max(bad,num((charge?TUNING.charge.wrong:CK.wrong)[g],0));
var pBad=c.safe?0:(bad+(wrong-bad)*Math.pow(1-fit,CK.pow))*edgeMul*fk;
c.launchT=traj.arrival.t+Math.max(0,num(o.deltaMs,0))/1000;
var pos=contactPos(traj),vIn=traj.arrivalSpeed||num(d.speed,30)*0.85,th,el,sp;
if(pBad>0&&rnd(rng)<clamp(pBad,0,0.97)){
c.why='cheeky';
if(rnd(rng)<(charge?chargeMissShare(d,traj):CK.missShare[shot]))return miss();

c.connected=true;c.quality=Math.round(rrange(rng,0.1,0.24)*1000)/1000;c.edgeCause='shot';

if(charge){


var lkC=lenOf(d,traj);
if(rnd(rng)<(lkC==='short'||lkC==='bouncer'?TUNING.charge.skyShort:TUNING.charge.sky)){c.edge='top';c.edgeKind='top';th=gauss(rng,0,24);el=rrange(rng,64,80);sp=rrange(rng,12,18);}
else{c.edge='leading';c.edgeKind='leading';th=(rnd(rng)<0.5? -1:1)*rrange(rng,12,34);el=rrange(rng,20,36);sp=rrange(rng,14,19.5);}
}else if(shot==='sweep'){c.edge='top';c.edgeKind='top';th= -rrange(rng,128,176);el=rrange(rng,60,80);sp=rrange(rng,8,14);}
else if(shot==='reverse_sweep'){c.edge='top';c.edgeKind='top';th=rrange(rng,118,172);el=rrange(rng,58,78);sp=rrange(rng,8,14);}
else if(shot==='scoop'){
if(rnd(rng)<0.55){c.edge='top';c.edgeKind='top';th=180+rrange(rng,-24,24);el=rrange(rng,58,80);sp=rrange(rng,9,15);}
else{c.edge='outside';c.edgeKind='glove';th=180+rrange(rng,-18,18);el=rrange(rng,12,34);sp=Math.max(7,vIn*rrange(rng,0.25,0.45));}
}else{
if(rnd(rng)<0.6){c.edge='outside';c.edgeKind='glove';th=rrange(rng,138,176);el=rrange(rng,16,40);sp=Math.max(8,vIn*rrange(rng,0.3,0.5));}
else{c.edge='top';c.edgeKind='top';th=rrange(rng,120,170);el=rrange(rng,50,72);sp=rrange(rng,10,17);}
}
if(c.edge==='top')c.anim=clipFor(shot);
c.launch={pos:pos,vel:V(sp,th,el)};
c.launchAngles={theta:wrap(th),elevation:el,speed:sp};
return c;
}

var Q=clamp(num(tm.quality,0)*num(CK.gradeQ[g],0.8)*(CK.qLo+(1-CK.qLo)*fit)*(1+gauss(rng,0,0.025)),0,1);
var A=CK.arc[shot],th0=arcAim(shot,adv.aim),CH=TUNING.charge;
if(c.perfect)th0=cheekyGap(o,th0,A,charge?CH.gapFrom:3);
th=clamp(th0+gauss(rng,0,num(CK.noise[g],12)),A[0],A[1]);
var pm=o.mods&&typeof o.mods.powerMul==='number'?clamp(o.mods.powerMul,0.5,1.5):1;
if(fit<CK.feeble){


if(charge){el=rrange(rng,4,14);sp=rrange(rng,8,14)*(0.7+0.3*Q);}
else{el=rrange(rng,-2,9);sp=rrange(rng,6,13)*(0.7+0.3*Q);}
c.feeble=true;
}else if(charge){


var lm=o.mods&&typeof o.mods.loftMul==='number'&&o.mods.loftMul>0?clamp(o.mods.loftMul,0.8,1.2):1;
el=rrange(rng,CH.el[0],CH.el[1])+(1-Q)*rrange(rng,0,10);
sp=(CH.speed[0]+CH.speed[1]*Q)*rrange(rng,CH.spread,1)*clamp(pm*lm,0.5,1.5);
}else if(shot==='sweep'){

el=rrange(rng,-1.5,3.5)+(g==='ok'||g==='edge'?(rnd(rng)<0.35?rrange(rng,8,22):rrange(rng,0,4)):0);
sp=(16+18*Q)*rrange(rng,0.88,1)*pm;
}else if(shot==='reverse_sweep'){
el=rrange(rng,-1.5,4)+(g==='ok'||g==='edge'?(rnd(rng)<0.35?rrange(rng,8,22):rrange(rng,0,4)):0);
sp=(15+17*Q)*rrange(rng,0.88,1)*pm;
}else if(shot==='scoop'){
el=rrange(rng,54,61)+(1-Q)*rrange(rng,0,9);
sp=(vIn*(CK.scoop[0]+CK.scoop[1]*Q)+CK.scoop[2]*Q)*pm;
}else{
el=rrange(rng,44,52)+(1-Q)*rrange(rng,0,9);
sp=(vIn*(CK.ramp[0]+CK.ramp[1]*Q)+CK.ramp[2]*Q)*pm;
}
if(shot==='scoop'||shot==='ramp'||charge){
var eye=o.eye&&typeof o.eye.powerMul==='number'?clamp(o.eye.powerMul,0.8,1.2):1;
sp*=eye;
}
th=wrap(th);
c.connected=true;c.quality=Math.round(Q*1000)/1000;
c.launch={pos:pos,vel:V(sp,th,el)};
c.launchAngles={theta:th,elevation:el,speed:sp};
var cd=o.conditions||d.cond;
if(cd&&typeof cd.outfield==='number'&&cd.outfield>0&&cd.outfield!==1)c.launch.outfield=cd.outfield;
if(shot==='sweep'&&Math.abs(th)>140)c.shotName='Paddle Sweep';
return c;
}


function resolve(o,adv){
o=o||{};
adv=adv||{};
var a={aim:adv.aim!==null&&adv.aim!==undefined&&isFinite(adv.aim)?wrap(+adv.aim):null,mode:normMode(adv.mode)};
var pressed=o.deltaMs!==null&&o.deltaMs!==undefined&&isFinite(o.deltaMs);
var rng=o.rng||Math.random;


o=merge(o,{advanced: !adv.tutorial});
if(!pressed){
var lv=Sh().resolveContact(merge(o,{shot:null,lofted:false}));
lv.adv={scheme:'advanced',aim:a.aim,mode:a.mode,zone:null,press:null,steer:0};
return lv;
}

var noAim=a.aim===null&&a.mode!=='defend';
if(noAim)a.aim=wrap(num(TUNING.noAim,0));
var c=a.mode==='cheeky'?resolveCheeky(o,a,rng):resolveAimed(o,a,rng);
if(noAim&&c&&c.adv)c.adv.noAim=true;
return c;
}



function chargeOpen(field){
if(!field|| !field.length)return true;
var C=TC.Config,cz=C?C.CONTACT_Z:8.95;
for(var i=0;i<field.length;i++){
var f=field[i];
if(!f|| !isFinite(f.x)|| !isFinite(f.z))continue;
var dz=f.z-cz;
if(Math.sqrt(f.x*f.x+dz*dz)>40&&Math.abs(Math.atan2(f.x,-dz)*180/Math.PI)<=25)return false;
}
return true;
}







function botPress(d,traj,rng,o){
o=o||{};
var S=Sh(),bp=S.bestPressFor(d,traj);
if(o.press==='leg'||o.press==='off'||o.press==='block')bp=merge(bp,{shot:o.press,leave:false});
if(bp.leave&& !o.play)return{aim:null,mode:null,leave:true};
if(o.wrong&&rnd(rng)<o.wrong){
var mm=[null,null,'defend','loft'];
return{aim:Math.round(rrange(rng,-170,170)),mode:mm[Math.floor(rnd(rng)*mm.length)],leave:false,misread:true};
}
if(o.cheeky>0){
var best=cheekyFor(null,d,traj),f=fitOf(best,d,traj);
if(f>=0.85&&rnd(rng)<o.cheeky){

if(best!=='charge'&&fitOf('charge',d,traj)>=0.85&&chargeOpen(o.field)&&rnd(rng)<0.5)best='charge';
var A=TUNING.cheeky.arc[best],ca=wrap(A[2]+gauss(rng,0,10));

if(cheekyFor(ca,d,traj)!==best)ca=A[2];
return{aim:ca,mode:'cheeky',leave:false,shot:best};
}
}
if(bp.shot==='block')return{aim:null,mode:'defend',leave:false};
var lofted= !!o.loft;
var info=S.shotInfo(S.pressStroke(bp.shot,d,traj,true,lofted).stroke,lofted,d,traj);
var th0=info.angle,aim=th0;
if(o.field&&o.field.length){
var best2=th0,bs= -Infinity,C=TC.Config,cz=C?C.CONTACT_Z:8.95;
var sgn=bp.shot==='off'?1: -1,lo=sgn>0?Math.max(8,th0-35):Math.max(-150,th0-35),hi=sgn>0?Math.min(150,th0+35):Math.min(-8,th0+35);
for(var th=Math.ceil(lo);th<=hi;th+=2){
var m=Infinity;
for(var i=0;i<o.field.length;i++){
var fl=o.field[i];if(!fl)continue;
var dz=fl.z-cz,r=Math.sqrt(fl.x*fl.x+dz*dz);
if(r<(lofted?12:3))continue;
if(!lofted&&r>40)continue;
var fa=Math.atan2(fl.x,-dz)*180/Math.PI,ad=Math.abs(wrap(th-fa));


var v=lofted?(r>40?ad:ad*2):ad>=90?r:r*Math.sin(ad*Math.PI/180);
if(v<m)m=v;
}
var sc=lofted?Math.min(m,30)-0.15*Math.abs(th-th0):Math.min(m,9)-0.04*Math.abs(th-th0);
if(sc>bs){bs=sc;best2=th;}
}
aim=best2;
}
aim=wrap(aim+gauss(rng,0,num(o.thumb,6)));

if(bp.shot==='off'&&aim<TUNING.straight+1&&Math.abs(th0)>TUNING.straight)aim=TUNING.straight+2;
if(bp.shot==='leg'&&aim> -TUNING.straight-1&&Math.abs(th0)>TUNING.straight)aim= -TUNING.straight-2;
return{aim:Math.round(aim*10)/10,mode:lofted?'loft':null,leave:false};
}












var TUTORIAL={
overs:2,wickets:3,target:20,tryTarget:9,tryWickets:3,
adv:[
{say:'AIM WITH THE STICK, THEN PLAY ON TIME',glow:['stick','play'],type:'spin',line:'off',length:'full'},
{say:'CREAM MARKER: A GOOD LENGTH. DEFEND ON, THEN PLAY',glow:['defend','play'],type:'spin',line:'middle',length:'good'},
{say:'LOFT ON, STICK AT A GAP. SIXES LIVE UP THERE',glow:['loft','stick'],type:'spin',line:'middle',length:'full'},
{say:'CHEEKY ON, STICK TO SQUARE LEG: THE SWEEP. TIME IT',glow:['cheeky','stick'],type:'spin',line:'leg',length:'full'},
{say:'CHEEKY, STICK TO POINT: THE REVERSE SWEEP. RISKY',glow:['cheeky','stick'],type:'spin',line:'off',length:'good'},
{say:'CHEEKY, STICK STRAIGHT UP: THE CHARGE. RISKY',glow:['cheeky','stick'],type:'spin',line:'off',length:'full'}
],
tryAdv:[
{say:'AIM WITH THE STICK, THEN PLAY AS IT ARRIVES',glow:['stick','play'],type:'medium',line:'off',length:'full'},
{say:'CREAM MARKER: A GOOD LENGTH. DEFEND ON, THEN PLAY',glow:['defend','play'],type:'medium',line:'middle',length:'good'},
{say:'LOFT ON, STICK AT A GAP. SIXES LIVE UP THERE',glow:['loft','stick'],type:'medium',line:'middle',length:'full'},
{say:'CHEEKY ON, STICK STRAIGHT DOWN: THE SCOOP. RISKY',glow:['cheeky','stick'],type:'medium',line:'middle',length:'full'},
{say:'CHEEKY, STICK TO SQUARE LEG: THE SWEEP. TIME IT',glow:['cheeky','stick'],type:'medium',line:'leg',length:'full'},
{say:'CHEEKY, STICK STRAIGHT UP: THE CHARGE. RISKY',glow:['cheeky','stick'],type:'medium',line:'off',length:'full'}
]
};


function tutorialStep(ball,practice,bowler){
var T=TUTORIAL,i=practice?ball:ball-T.overs*6+6;
var list=practice||(bowler&&bowler!=='spin')?T.tryAdv:T.adv;
if(!(i>=0)|| !list.length)return null;
return list[Math.min(i,list.length-1)];
}


function tutorialScheme(ball,practice){return practice?'advanced':'normal';}


function storeOf(s){return s||(TC.Util&&TC.Util.store)||null;}



var NEW_AGAIN_MS=7*86400000,NEW_MAX=2;
function newCardWanted(store,now){
var s=storeOf(store);
if(!s)return false;
var r=s.get(NEW_KEY,null);
if(!(r&&typeof r==='object'&&r.answer))return true;
if(r.answer!=='later')return false;
var n=typeof r.n==='number'?r.n:1,at=Date.parse(r.at||'');
var t=typeof now==='number'?now:Date.now();
return n<NEW_MAX&&isFinite(at)&&t-at>=NEW_AGAIN_MS;
}

function startedNew(store){
var s=storeOf(store),r=null;
try{r=s?s.get(NEW_KEY,null):null;}catch(e){r=null;}
return!!(r&&r.answer==='new');
}
function newCardMark(store,answer,now){
var s=storeOf(store),prev=s?s.get(NEW_KEY,null):null;
var a=answer==='try'||answer==='chose'||answer==='new'?answer:'later';
var rec={answer:a,at:new Date(typeof now==='number'?now:Date.now()).toISOString()};
if(a==='later')rec.n=(prev&&prev.answer==='later'?(typeof prev.n==='number'?prev.n:1):0)+1;
if(s)s.set(NEW_KEY,rec);
return rec;
}

TC.BatAdv={
SCHEMES:SCHEMES,ORDER:ORDER,SCHEME_LABELS:SCHEME_LABELS,SCHEME_NOTES:SCHEME_NOTES,SCHEME_SHARED:SCHEME_SHARED,
usesAim:usesAim,schemeLabel:schemeLabel,
MODES:MODES,CHEEKY:CHEEKY,ZONES:ZONES,STANDINS:STANDINS,TUNING:TUNING,FIT:FIT,
NAMES:NAMES,LABELS:LABELS,NEW_KEY:NEW_KEY,
AI_LIVE:AI_LIVE,
normScheme:normScheme,schemeOf:schemeOf,NEW_SCHEME:NEW_SCHEME,newStart:newStart,normMode:normMode,
aimFromStick:aimFromStick,screenOf:screenOf,zoneOf:zoneOf,clipFor:clipFor,
fieldFromScreen:fieldFromScreen,screenFromField:screenFromField,
cheekyFor:cheekyFor,cheekyLabel:cheekyLabel,fitOf:fitOf,pressFor:pressFor,
resolve:resolve,botPress:botPress,
TUTORIAL:TUTORIAL,tutorialStep:tutorialStep,tutorialScheme:tutorialScheme,
newCardWanted:newCardWanted,newCardMark:newCardMark,startedNew:startedNew,
OWN:OWN,ownStroke:ownStroke,
_aimedName:aimedName
};
})(typeof window!=='undefined'?window:globalThis);
