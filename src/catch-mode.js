









































































(function(TC){
'use strict';
var CM=TC.CatchMode={};
var U=TC.Util,C=TC.Config;

var TUNING={
showMax:2.6,
approach:[1.7,2.5],
introS:0.55,
ringS:1.2,
ringGrow:92,



win:{base:175,diff:0.55,rateLo:0.72,rateHi:0.56,pressure:0.22,min:55,max:240,ceil:260},


lateGrace:0.12,
perfect:0.4,
dive:{show:1.45,deadline:0.42,reach:1.45,winMul:0.9},
run:{set:0.9,deadline:0.3,pxMin:110,pxMax:240,lambda:9},













rope:{secure:0.36,stopS:0.12,debounce:0.3,ringS:0.16,safeHold:0.3,spillHold:0.42,lookRate:0.22,lookS:0.95,
onto:0.3,ontoV:1.5,camSide:5.2,camY:1.45,camBlend:0.3,lookSide:2.3,lookY:0.5,
zone:{base:0.4,diff:0.5,rateLo:0.8,rateHi:0.4,pressure:0.2,min:0.17,max:0.44}},
slowmo:{rate:0.28,sec:0.85},
verdictS:0.3,
holdS:1.35,greatHoldS:1.9,dropHoldS:1.5,
camBack:[7.2,8.4],camHeight:2.3,camMaxR:61
};

var LINES={


caught:['Safe hands. Never in doubt.','Taken. {He} will mention this at dinner.',
'Caught, textbook style.','Held. {He} tosses it back like {he} does this for a living.'],
great:['What a catch. {He} is already practising the interview.','Screamer. {His} mum will have that framed.'],
dropped:['Dropped. The ball and {his} hands never really clicked.','Down it goes. The crowd groans in harmony.',
'Spilled. {He} studies {his} palms for answers.','Grassed. The bowler stares into the middle distance.'],
early:['Hands went early. The ball went through them.'],
late:['A fraction late. It hit the hands and fell out.'],
missed:['{He} never went for it. Onto the grass.'],
wrong_way:['Dived the wrong way. Committed, at least.'],
short:['Ran hard. Arrived second.'],
rope:['Caught it. Also caught the rope.','A clean catch. A boot on the rope. The umpire was very sure.',
'{He} held it. {His} boot held the rope.'],
spilled:['Stopped before {he} had it. The jolt shook it loose.','Pulled up too soon. The ball kept going.']
};

var S={active:false};
var BURST_MS=420;
var MX=1;

function clamp(v,a,b){return v<a?a:v>b?b:v;}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function r3(v){return Math.round(v*1000)/1000;}
function now(){return U&&U.now?U.now():Date.now();}
function smooth(a,b,x){var t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);}
function pick(list,salt){return list[Math.abs(Math.floor(salt))%list.length];}
function sfx(name,o){try{if(TC.Audio&&(!TC.Audio.has||TC.Audio.has(name)))TC.Audio.play(name,o);}catch(e){}}

function buzz(ms){try{if(TC.Input&&typeof TC.Input.vibrate==='function')TC.Input.vibrate(ms);}catch(e){}}
function UI(){return TC.CatchUI||null;}
function ui(fn){var u=UI();if(u&&typeof u[fn]==='function'){try{return u[fn].apply(u,Array.prototype.slice.call(arguments,1));}catch(e){report(e);}}return undefined;}
function report(e){try{if(TC.Game&&TC.Game.reportError)TC.Game.reportError(e,'catch');else if(window.console)console.error(e);}catch(e2){}}


function windowFor(ch){
var W=TUNING.win;
var d=clamp(num(ch&&ch.difficulty,0.4),0,1),r=clamp(num(ch&&ch.catching,50),0,99),p=clamp(num(ch&&ch.pressure,0),0,1);





var cw=clamp(num(ch&&ch.catchWin,1),0.8,1.6),kw=num(ch&&ch.keepWin,null);
if(kw!==null)kw=clamp(cw>1?Math.max(kw,cw):kw,0.7,1.45);
var w=clamp(W.base*(1-W.diff*d)*(W.rateLo+W.rateHi*r/99)*(1-W.pressure*p)*(kw!==null?kw:1),W.min,W.max);
if(kw===null)w=Math.min(w*cw,Math.max(W.ceil,w));
return Math.round(Math.round(w)*clamp(num(ch&&ch.legendWin,1),1,1.6)*sticky());
}

function sticky(){
var Ph=TC.Physics,r=null;
try{r=Ph&&typeof Ph.rules==='function'?Ph.rules():null;}catch(e){r=null;}
return r&&r.sticky>0&&r.sticky!==1?clamp(r.sticky,0.25,5):1;
}
CM.sticky=sticky;
CM.windowFor=windowFor;


function judge(d,win){
if(!isFinite(d))return null;
if(Math.abs(d)<=win)return{caught:true,quality:Math.abs(d)<=win*TUNING.perfect?'perfect':'good'};
return d< -win?{caught:false,quality:'early'}:null;
}
CM.judge=judge;




function clockAt(f,t){
var real=num(f.real,0),tt=num(t,real),rate=f.rate||1;
if(tt<real&&isFinite(f.prevReal)&&isFinite(f.prevMt)&&tt>=f.prevReal)return f.prevMt+(tt-f.prevReal)/1000*(f.prevRate||rate);
return f.mt+(tt-real)/1000*rate;
}
CM.clockAt=clockAt;

function missAt(mtCatch,win){return mtCatch+win/1000+TUNING.lateGrace;}
CM.missAt=missAt;








var CUE={ticks:[0.9,0.6,0.3],tickMs:10,beatS:0.12,line:'PRESS CATCH WHEN THE RINGS MEET',tapLine:'TAP WHEN THE RINGS MEET'};

function whole(){var F=TC.FieldButton;return!F||F.whole();}
function cueLine(){return whole()?CUE.tapLine:CUE.line;}





var DIVE_PRESS={again:0.3};
CM.DIVE_PRESS=DIVE_PRESS;
CM.CUE=CUE;

function cue(mtCatch,win){
var w=num(win,0)/1000;
return{ringFrom:mtCatch-TUNING.ringS,beat:mtCatch,open:mtCatch-w,close:mtCatch+w,
ticks:CUE.ticks.map(function(k){return mtCatch-k;})};
}
CM.cue=cue;

function ringR(tau,core){
var T=TUNING;
return tau>=0?core+T.ringGrow*clamp(tau/T.ringS,0,1):core*Math.max(0.55,1+tau/0.35);
}
CM.ringR=ringR;

function bandFor(core,win){var w=num(win,0)/1000;return[ringR(-w,core),ringR(w,core)];}
CM.bandFor=bandFor;
















var GUIDE={swipeAt:0.3,dragAt:1.1,lead:0.12,snap:0.002,pulseS:3,heldRate:0.0001,
swipeLine:'SWIPE THE WAY THE ARROW POINTS',diveLine:'YOU DIVE THE WAY THE ARROW POINTS',dragLine:'SLIDE THE WAY THE DOTS GO',tapWord:'PRESS HERE'};
CM.GUIDE=GUIDE;


function guideRate(rem,dt){
rem=num(rem,0);
if(!(rem>GUIDE.snap))return 0;
var r=Math.min(1,rem/GUIDE.lead);
if(num(dt,0)>0)r=Math.min(r,0.8*rem/dt);
return Math.max(0,r);
}
CM.guideRate=guideRate;



function guidePoint(st){
var g=st&&st.guide,r=st&&st.run;
if(g&&r)return g.stop&&r.plantT===null&&r.result===null?r.t0+(r.plan.secure+r.plan.last)/2:null;
if(!g||st.verdict)return null;
if(st.kind==='dive'&& !st.dived)return g.swipe?st.mtCatch-TUNING.dive.show+GUIDE.swipeAt:null;
if(st.kind==='running'&& !st.set)return g.drag?st.mtCatch-GUIDE.dragAt:null;
if(g.tap&&st.set)return st.mtCatch;
return null;
}
CM.guidePoint=guidePoint;



function guideFor(ch,auto){
if(!ch||auto)return null;
var dive=ch.kind==='dive',F=TC.FieldButton,kind=dive?'dive':ch.kind==='running'?'run':ch.kind==='boundary'?'rope':'catch';
if(ch.guide&&typeof ch.guide==='object'){
return{swipe:dive&& !!ch.guide.swipe,tap: !!ch.guide.tap,hand: !!(ch.guide.tap||ch.guide.hand),lesson:true,first:false};
}
if(ch.practice||ch.demo||ch.toPlayer===false|| !F||typeof F.seen!=='function')return null;
if(F.seen('catch')&&F.seen(kind))return null;
return{swipe:dive,drag:kind==='run',stop:kind==='rope',tap:true,hand:true,lesson:false,first:true};
}

function learned(id){if(S.guide&&TC.FieldButton&&TC.FieldButton.mark)TC.FieldButton.mark(id);}
CM.guideFor=guideFor;

function ropeZone(ch){
var Z=TUNING.rope.zone;
var d=clamp(num(ch&&ch.difficulty,0.4),0,1),r=clamp(num(ch&&ch.catching,50),0,99),p=clamp(num(ch&&ch.pressure,0),0,1);
return clamp(Z.base*(1-Z.diff*d)*(Z.rateLo+Z.rateHi*r/99)*(1-Z.pressure*p),Z.min,Z.max)*clamp(num(ch&&ch.legendZone,1),1,1.4)*Math.sqrt(sticky());
}

function ropeLine(){return TC.Fielding&&TC.Fielding.ropeLine?TC.Fielding.ropeLine():C.BOUNDARY_RADIUS-0.28;}
function bootReach(){return TC.Fielding&&TC.Fielding.ROPE_RULE?TC.Fielding.ROPE_RULE.boot:0.18;}

function ropePlan(ch,feet,dir){
var R=TUNING.rope,line=ropeLine(),boot=bootReach();
var fx=num(feet&&feet.x,0),fz=num(feet&&feet.z,60),fr=Math.sqrt(fx*fx+fz*fz)||1;
var dx=dir&&isFinite(dir.x)?dir.x:fx/fr,dz=dir&&isFinite(dir.z)?dir.z:fz/fr,dl=Math.sqrt(dx*dx+dz*dz)||1;
dx/=dl;dz/=dl;

var bx=fx+dx*boot,bz=fz+dz*boot,q=bx*dx+bz*dz,m=bx*bx+bz*bz;
var gap=Math.max(0.05,-q+Math.sqrt(Math.max(0,q*q-m+line*line)));
var zone=ropeZone(ch),secure=R.secure,last=secure+zone,cross=last+R.stopS,v=gap/cross;
return{secure:secure,last:last,cross:cross,zone:zone,gap:gap,v:v,stop:v*R.stopS,dir:{x:dx,z:dz},line:line,
frac:[secure/cross,last/cross]};
}
CM.ropePlan=ropePlan;


CM.eyeFor=function(ch,aspect,vw,vh){
var P=planFor(ch,0);
return{eye:chooseEye(P,ch,aspect>0?aspect:0.45,vw,vh),at:P.at,from:P.from,
early:P.hit.sample(P.t0+0.35*(P.catchT-P.t0),{x:0,y:0,z:0}),late:P.hit.sample(Math.max(P.t0,P.catchT-0.8),{x:0,y:0,z:0})};
};
CM.TUNING=TUNING;
CM.LINES=LINES;






var OF_KEY='tonk.catch.coach.v1';




var OF_LINE='WATCH IT CLOSE IN · PRESS AS THEY MEET, NOT AFTER';
function ofLine(){return OF_LINE;}

CM.outfieldCoach=function(peek){
var st=U&&U.store?U.store:null;
if(!st||st.get(OF_KEY,false))return null;
if(!peek)st.set(OF_KEY,true);
return ofLine();
};
CM.outfieldCoachReset=function(){try{if(U&&U.store)U.store.set(OF_KEY,false);}catch(e){}};
CM.OUTFIELD_COACH=OF_LINE;
CM.OUTFIELD_KEY=OF_KEY;

function levelOf(ch){
var d=num(ch.difficulty,0.4);
if(d<0.25)return{text:'SITTER',tone:'easy'};
if(d<0.45)return{text:'REGULATION',tone:''};
if(d<0.65)return{text:'SHARP CHANCE',tone:'hard'};
return{text:'HALF-CHANCE',tone:'wild'};
}


function isPaused(){
if(S.userPaused)return true;
try{if(TC.Game&&typeof TC.Game.isPaused==='function'&&TC.Game.isPaused())return true;}catch(e){}
return typeof document!=='undefined'&& !!document.hidden;
}
function aspectOf(W){
var el=W.renderer&&W.renderer.domElement;
var w=el?el.clientWidth:window.innerWidth,h=el?el.clientHeight:window.innerHeight;
return w>0&&h>0?w/h:1;
}

var _pv=null;
function toScreen(W,x,y,z){
var cam=W.camera;
if(!cam||typeof THREE==='undefined')return null;
if(!_pv)_pv=new THREE.Vector3();
cam.updateMatrixWorld();
_pv.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);
var depth= -_pv.z;
if(depth<=0.05)return null;
_pv.set(x,y,z).project(cam);
var el=W.renderer&&W.renderer.domElement;
var rect=el&&el.getBoundingClientRect?el.getBoundingClientRect():{left:0,top:0,width:window.innerWidth,height:window.innerHeight};
var ppm=(rect.height/2)/(Math.tan((cam.fov||50)*Math.PI/360)*depth);
return{x:rect.left+(_pv.x+1)/2*rect.width,y:rect.top+(1-_pv.y)/2*rect.height,depth:depth,ppm:ppm};
}

function findChar(W,ch){
if(W.playerChar)return{c:W.playerChar,temp:false};
if(typeof W.getCharacterFor==='function'){
try{var c=W.getCharacterFor(ch.fielder?ch.fielder.id:null);if(c)return{c:c,temp:false};}catch(e){report(e);}
}
if(!W.scene||(!TC.Characters&&typeof W.standIn!=='function'))return null;
try{



var tmp=(typeof W.standIn==='function'&&ch.fielder&&W.standIn(ch.fielder.id,S.keeper?'keeper':'fielder'))||TC.Characters.create(S.look||null,{role:S.keeper?'keeper':'fielder',quality:'low'});
W.scene.add(tmp.root);
return{c:tmp,temp:true};
}catch(e2){report(e2);return null;}
}


function feetModel(to,at){
var Fi=TC.Fielding;
if(Fi&&typeof Fi.feetAt==='function'){var f=Fi.feetAt(to.x,to.z,at.x,at.y,at.z);return{x:f.x,z:f.z};}
return{x:to.x,z:to.z};
}






var ASIDE_M=2.5;
function stepAside(W){
var list=W&&W.fielders,out=[];
if(!list|| !list.length)return;
var segs=[[S.from,S.to],[S.to,S.at]];
if(S.kind==='dive'&&S.diveFrom)segs.push([S.diveFrom,S.at]);
if(S.stay){
var reach=S.stay.gap+1.2,f=feetModel(S.to,S.at);
segs.push([f,{x:f.x+S.stay.dir.x*reach,z:f.z+S.stay.dir.z*reach}]);
}
for(var i=0;i<list.length;i++){
var e=list[i],ch=e&&e.ch;
if(!ch|| !ch.root||ch===S.fc||ch===W.playerChar)continue;
var x=ch.root.position.x,z=ch.root.position.z,near=false;
for(var k=0;k<segs.length&& !near;k++)if(segDist(x,z,segs[k][0],segs[k][1])<ASIDE_M)near=true;
if(!near)continue;
out.push({ch:ch,want:ch.wantVisible,vis:ch.root.visible});
ch.wantVisible=false;ch.root.visible=false;
}
S.aside=out.length?out:null;
}
function stepBack(){
var list=S.aside;
S.aside=null;
if(!list)return;
for(var i=0;i<list.length;i++){
var a=list[i];
try{a.ch.wantVisible=a.want;a.ch.root.visible=a.vis;}catch(e){report(e);}
}
}

function inFrame(E,box,p,vf,hf){
var dx=p.x-E.x,dy=p.y-E.y,dz=p.z-E.z;
var yw=Math.atan2(dx,dz)-box.yaw;
while(yw>Math.PI)yw-=2*Math.PI;
while(yw< -Math.PI)yw+=2*Math.PI;
var pt=Math.atan2(dy,Math.sqrt(dx*dx+dz*dz))-box.pitch;
return Math.abs(yw)<=hf*0.46&&Math.abs(pt)<=vf*0.46;
}

function segDist(x,z,a,b){
var vx=b.x-a.x,vz=b.z-a.z,l2=vx*vx+vz*vz;
var t=l2>1e-6?clamp(((x-a.x)*vx+(z-a.z)*vz)/l2,0,1):0;
var dx=x-(a.x+vx*t),dz=z-(a.z+vz*t);
return Math.sqrt(dx*dx+dz*dz);
}







function underButton(E,box,vf,hf,z,vw,vh,pts){
var bad=0;
for(var i=0;i<pts.length;i++){
var p=pts[i][0],dx=p.x-E.x,dz=p.z-E.z,yw=Math.atan2(dx,dz)-box.yaw;
while(yw>Math.PI)yw-=2*Math.PI;
while(yw< -Math.PI)yw+=2*Math.PI;
if(Math.abs(yw)>1.4)continue;
var x=vw*(0.5-Math.tan(yw)/(2*Math.tan(hf/2)));
var y=vh*(0.5-Math.tan(Math.atan2(p.y-E.y,Math.sqrt(dx*dx+dz*dz))-box.pitch)/(2*Math.tan(vf/2)));
if(pts[i][3]){x=clamp(x,24,vw-24);y=clamp(y,24,vh-24);}
if((x-z.x)*(x-z.x)+(y-z.y)*(y-z.y)<(z.r+pts[i][1])*(z.r+pts[i][1]))bad+=pts[i][2];
}
return bad;
}
function chooseEye(P,ch,aspect,vw,vh){
var btn=TC.FieldButton&&TC.FieldButton.zone&&vw>0&&vh>0?TC.FieldButton.zone(vw,vh):null;
var T=TUNING,CD=TC.CameraDirector,b=ch.ball,dir=b.dir||{x:0,z: -1};
var at=P.at,from=P.from,focus={x:(from.x+at.x)/2,z:(from.z+at.z)/2};
var late=P.hit.sample(Math.max(P.t0,P.catchT-0.8),{x:0,y:0,z:0});
var early=P.hit.sample(P.t0+0.35*(P.catchT-P.t0),{x:0,y:0,z:0});
var pts=[at,{x:from.x,y:1.25,z:from.z}],extra=[late];

var seen=[1.3,0.8,0.3].map(function(dt){return P.hit.sample(Math.max(P.t0,P.catchT-dt),{x:0,y:0,z:0});});
seen.push(early);
var fr=CD&&CD.framingFor?CD.framingFor('catch',aspect):null;
var keep=[[at,40,30],[late,10,20],[{x:at.x,y:1,z:at.z},14,12],[{x:from.x,y:1,z:from.z},14,12],[{x:from.x,y:0.1,z:from.z},8,8]];
if(P.kind==='running')keep.push([{x:at.x,y:0,z:at.z},20,14,true]);
var best=null,bestS= -Infinity,turn=btn?7.5:15;
for(var ai=0;ai<360/turn;ai++){
var a=ai*turn*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
var ux=dir.x*ca-dir.z*sa,uz=dir.x*sa+dir.z*ca;

for(var bi=0;bi<5;bi++){
var back=[7.5,10,13,17,21][bi],ey=[2.4,2.4,3.2,4.6,6.2][bi];
var ex=focus.x+ux*back,ez=focus.z+uz*back;
if(Math.sqrt(ex*ex+ez*ez)>T.camMaxR||segDist(ex,ez,from,at)<3)continue;
var sc=9*ca-0.35*back,E={x:ex,y:ey,z:ez};
if(fr&&CD.catchBox){
var box=CD.catchBox(E,pts,extra,aspect);
sc-=0.5*Math.max(box.all,fr.fov)+(box.vfov>fr.fovMax?4*(box.vfov-fr.fovMax):0);
var vf=clamp(box.vfov,fr.fov,fr.fovMax)*Math.PI/180,hf=2*Math.atan(Math.tan(vf/2)*aspect);
for(var si=0;si<seen.length;si++)if(inFrame(E,box,seen[si],vf,hf))sc+=si===3?6:12;
if(btn)sc-=underButton(E,box,vf,hf,btn,vw,vh,keep);
}
if(P.kind==='dive'&&P.diveN)sc-=25*Math.abs(-ux*P.diveN.x-uz*P.diveN.z);

var vx=focus.x-ex,vz=focus.z-ez,bx=early.x-ex,bz=early.z-ez;
var vl=Math.sqrt(vx*vx+vz*vz)||1,bl=Math.sqrt(bx*bx+bz*bz)||1;
var cosB=(vx*bx+vz*bz)/(vl*bl);
if(cosB<0.35)sc-=12*(0.35-cosB);
if(sc>bestS){bestS=sc;best={x:ex,y:ey,z:ez};}
}
}
if(!best){
var fl=Math.sqrt(focus.x*focus.x+focus.z*focus.z)||1;
best={x:focus.x-focus.x/fl*9,y:T.camHeight,z:focus.z-focus.z/fl*9};
}
return best;
}


CM.isActive=function(){return!!S.active;};
CM.pause=function(){if(S.active)S.userPaused=true;};
CM.resume=function(){if(S.active)S.userPaused=false;};
CM.state=function(){
if(!S.active)return{active:false,last:S.last||null};
var run=S.run,P=run?run.plan:S.stay,rp=S.fc?S.fc.root.position:S.pos;
return{active:true,kind:S.kind,step:S.step,mt: +S.mt.toFixed(3),mtCatch: +S.mtCatch.toFixed(3),windowMs:S.win,
verdict:S.verdict,paused:isPaused(),dived: !!S.dived,set: !!S.set,progress: +(S.prog||0).toFixed(2),

stay:P?{secure:r3(P.secure),last:r3(P.last),cross:r3(P.cross),zone:r3(P.zone),gap:r3(P.gap),line:r3(P.line),
t:run?r3(S.mt-run.t0):null,v:run?r3(run.v):r3(P.v),s:run?r3(run.s):0,lineS:run?r3(run.lineS):null,
plantT:run&&run.plantT!==null?r3(run.plantT):null,result:run?run.result:null,phase:run?run.phase:null,
fixGap:run?run.fixGap:null,look: !!S.footLook,
rootR:rp?r3(Math.sqrt(rp.x*rp.x+rp.z*rp.z)):null}:null,
aside:S.aside?S.aside.length:0,

guide:S.guide?{step:guideStep(),held: !!S.guideHeld,side:S.screenSide||null,lesson: !!S.guide.lesson,first: !!S.guide.first}:null};
};
CM.cancel=function(){if(S.active)finish(true);};


CM.hold=function(on){if(S.active)S.held= !!on;return!!S.held;};


CM.autoplay=function(a){
if(S.active)S.auto=a||null;
if(S.active&&S.auto&&S.guide&&S.guide.first){guideOff();S.guide=null;S.guideHeld=null;}
return S.active?S.auto:null;
};

CM.debug=function(){
if(!S.active)return null;
var W0=S.W||{},cam=W0.camera,dir=null;
function r2(v){return v?{x:Math.round(v.x*100)/100,y:Math.round(v.y*100)/100,z:Math.round(v.z*100)/100}:null;}
if(cam&&typeof THREE!=='undefined'){var d=new THREE.Vector3();cam.getWorldDirection(d);dir=r2(d);}
return{eye:r2(S.eye),at:r2(S.at),chest:r2(S.chest),from:S.from,to:S.to,ball:r2(S.ballPos),t0:S.t0,catchT:S.catchT,
cam:cam?{pos:r2(cam.position),dir:dir,fov:Math.round(cam.fov)}:null,mode:W0.director?W0.director.mode:null,
ballVisible: !!(W0.ball&&W0.ball.object&&W0.ball.object.visible),fielder: !!S.fc,temp: !!S.tempChar,
fcPos:S.fc?r2(S.fc.root.position):null,fcVisible:S.fc? !!S.fc.root.visible:null,
frontBoot:r2(frontBoot()),lookBoot:S.footLook?r2(S.footLook.boot):null};
};




function mirrorChance(ch,m){
if(m!== -1|| !ch|| !ch.ball)return ch;
var own=Object.prototype.hasOwnProperty,k;
var mx=function(v){
if(!v||typeof v!=='object')return v;
var o={};
for(var q in v)if(own.call(v,q))o[q]=v[q];
if(typeof o.x==='number')o.x= -o.x;
return o;
};
var b=ch.ball,nb={},out={};
for(k in b)if(own.call(b,k))nb[k]=b[k];
if(b.launch)nb.launch={pos:mx(b.launch.pos),vel:mx(b.launch.vel)};
['catch','from','to','dir','dive','boundary'].forEach(function(q){if(nb[q]&&typeof nb[q]==='object')nb[q]=mx(nb[q]);});
for(k in ch)if(own.call(ch,k))out[k]=ch[k];
out.ball=nb;
out.side=ch.side==='L'?'R':ch.side==='R'?'L':ch.side;
out.mirrored=true;
return out;
}

CM.play=function(o){
o=o||{};
if(S.active)finish(true);
var ch=o.chance,done=typeof o.onDone==='function'?o.onDone:null;
var W=o.world||null;
if(!W&&TC.Game&&typeof TC.Game.world==='function'){try{W=TC.Game.world();}catch(e){report(e);W=null;}}
MX=o.mirror=== -1||o.mirror===1?o.mirror:(W&&W.mirror=== -1? -1:1);
ch=mirrorChance(ch,MX);
var ok= !!(ch&&ch.ball&&ch.ball.launch&&ch.ball.catch&&W&&W.camera&&TC.Physics&&typeof THREE!=='undefined');
if(!ok){
if(done)setTimeout(function(){done({caught:null,quality:'auto',auto:true,kind:ch?ch.kind:null});},0);
return false;
}
try{start(ch,W,done,o);}catch(e){
report(e);
cleanup();
if(done)setTimeout(function(){done({caught:null,quality:'auto',auto:true,kind:ch.kind});},0);
return false;
}
return true;
};



function planFor(ch,fromT){
var T=TUNING,b=ch.ball,P={};
P.kind=ch.kind==='dive'||ch.kind==='running'||ch.kind==='boundary'?ch.kind:'regular';
P.hit=TC.Physics.simulateHit(b.launch);
P.catchT=num(b.catchT,1);
P.t0=clamp(Math.max(num(fromT,0),P.catchT-T.showMax),0,Math.max(0,P.catchT-0.9));
P.approach=clamp(P.catchT-P.t0,T.approach[0],T.approach[1]);
P.flightRate=(P.catchT-P.t0)/P.approach;
P.at={x:b.catch.x,y:clamp(b.catch.y,0.25,2.8),z:b.catch.z};
P.from={x:b.from.x,z:b.from.z};
P.to={x:b.to.x,z:b.to.z};





if((P.kind==='regular'||P.kind==='dive')&&(ch.keeper||(ch.fielder&&ch.fielder.index=== -1))&&TC.Keeper&&typeof TC.Keeper.takeT==='function'){
var kt=TC.Keeper.takeT(P.hit,P.catchT,P.to,null,P.kind==='dive');
if(kt>P.catchT){
var kq=P.hit.sample(kt,{x:0,y:0,z:0});
P.flightRate=(kt-P.t0)/P.approach;
P.catchT=kt;
P.at={x:kq.x,y:clamp(kq.y,0.25,2.8),z:kq.z};
}
}


if(P.kind==='boundary'){
var sx=P.at.x-P.to.x,sz=P.at.z-P.to.z,sl=Math.sqrt(sx*sx+sz*sz);
if(sl>1.25)P.to={x:P.at.x-sx/sl*1.25,z:P.at.z-sz/sl*1.25};
}

if(P.kind==='dive'){
var nx=P.at.x-P.to.x,nz=P.at.z-P.to.z,nl=Math.sqrt(nx*nx+nz*nz);
if(nl<0.3){
var fx=MX*C.POS.STRIKER.x-P.at.x,fz=C.POS.STRIKER.z-P.at.z,fl=Math.sqrt(fx*fx+fz*fz)||1;
var sgn=ch.side==='L'? -1:1;
nx= -fz/fl*sgn;nz=fx/fl*sgn;nl=1;
}
P.diveN={x:nx/nl,z:nz/nl};
P.diveFrom={x:P.at.x-P.diveN.x*T.dive.reach,z:P.at.z-P.diveN.z*T.dive.reach};
}
return P;
}





function owns(on){
try{if(typeof document!=='undefined'&&document.documentElement)document.documentElement.classList.toggle('tc-catch-owns',!!on);}catch(e){}
}
CM._owns=owns;

function start(ch,W,done,o){
var T=TUNING,b=ch.ball;
owns(true);
var auto=o.auto===true?autoPick(ch):o.auto||null;
S={active:true,ch:ch,W:W,onDone:done,look:o.look||null,userPaused:false,auto:auto,restoreCam: !!o.restoreCamera,
kind:ch.kind==='dive'||ch.kind==='running'||ch.kind==='boundary'?ch.kind:'regular',
mt:0,lastReal:now(),rate:1,step:'intro',verdict:null,quality:null,deltaMs:null,lateMs:null,
dived:false,set:ch.kind!=='running',prog:0,progT:0,swipe:null,drag:null,rope:false,
stay:null,run:null,footLook:null,spill:null,aside:null,slowRate:TUNING.slowmo.rate,
catchShown:false,resultShown:false,doneAt:null,slowUntil: -1,clips:{},salt:Math.floor(num(b.catchT,1)*997+num(b.run,0)*31),
lastTap:0,keeper: !!(ch.keeper||(ch.fielder&&ch.fielder.index=== -1)),coach:null,ticked:0,
insets:readInsets()};

S.guide=o.guide===false&& !ch.guide?null:guideFor(ch,auto);

if(!ch.lesson){

if(S.keeper&&TC.Keeper&&typeof TC.Keeper.coach==='function'&& !S.auto){try{S.coach=TC.Keeper.coach('catch');}catch(eK){S.coach=null;}}

else if(!S.keeper&& !S.auto){try{S.ofCoach=CM.outfieldCoach();}catch(eO){S.ofCoach=null;}}
}
try{if(TC.Game&&typeof TC.Game.lastUserSkip==='function')S.lastTap=TC.Game.lastUserSkip()||0;}catch(e){S.lastTap=0;}
var P=planFor(ch,o.fromT);
for(var key in P)if(Object.prototype.hasOwnProperty.call(P,key))S[key]=P[key];
S.mtCatch=T.introS+S.approach;
S.win=windowFor(ch)*(S.kind==='dive'?T.dive.winMul:1);
S.ringFrom=S.mtCatch-T.ringS;

if(S.kind==='boundary')S.stay=ropePlan(ch,feetModel(S.to,S.at),null);

var fc=findChar(W,ch);
S.fc=fc?fc.c:null;S.tempChar=fc?fc.temp:false;
stepAside(W);
S.pos={x:S.from.x,z:S.from.z};
if(S.fc){
var c=S.fc;
c.wantVisible=true;c.root.visible=true;
try{c.stopMoving();}catch(e){}
c.root.position.set(S.pos.x,0,S.pos.z);
c.faceTowards(MX*C.POS.STRIKER.x,C.POS.STRIKER.z,true);
c.play(S.keeper?'keeper_crouch':'field_ready',{fade:0});
c.setHeldBall(false);
c.setExpression('neutral');
S.lookV=new THREE.Vector3();
c.lookAt(S.lookV);
}

S.ballPos={x:0,y:0,z:0};
S.hit.sample(S.t0,S.ballPos);
if(W.ball){
try{W.ball.setVisible(true);W.ball.setPosition(S.ballPos.x,S.ballPos.y,S.ballPos.z);if(W.ball.resetTrail)W.ball.resetTrail();}catch(e){report(e);}
}

S.eye=chooseEye(S,ch,aspectOf(W),window.innerWidth,window.innerHeight);
S.prevCam=W.director?{mode:W.director.mode,opts:W.director.opts}:null;
S.chest={x:S.pos.x,y:1.25,z:S.pos.z};
S.keyPts=[S.at,S.chest];S.extraPts=[S.ballPos];
if(W.director&&typeof W.director.setMode==='function'){
W.director.setMode('catch',{eye:S.eye,points:function(){return S.keyPts;},extra:function(){return S.extraPts;}},0);
}else manualCamera();

var lv=levelOf(ch);
ui('setHandlers',{press:onPress,down:onDown,move:onMove,up:onUp,key:onKey});
ui('open',{kind:S.kind,tag:S.keeper?'EDGE!':'CHANCE!',where:S.keeper?'BEHIND THE STUMPS':(ch.fielder&&ch.fielder.label?ch.fielder.label:''),level:lv.text,levelTone:lv.tone});
ui('prompt',introText(),introKicker(),'');
drawButton();
sfx('crowd_ooh',{intensity:0.5});
S.raf=requestAnimationFrame(tick);
}

function introText(){
return S.kind==='dive'?'GET READY TO DIVE':S.kind==='running'?'DRAG TO THE BALL':S.kind==='boundary'?'ON THE ROPE':'EYES ON IT';
}


function introKicker(){
if(S.coach&&S.kind!=='dive'&&S.kind!=='running')return S.coach;
if(S.ofCoach&&S.kind==='regular')return S.ofCoach;
return S.kind==='dive'?(whole()?'SWIPE THE WAY IT GOES':'PRESS DIVE WHEN THE ARROW SHOWS'):S.kind==='running'?'GET UNDER IT':S.kind==='boundary'?'CATCH IT, STAY INSIDE':cueLine();
}


function manualCamera(){
var cam=S.W.camera;
cam.position.set(S.eye.x,S.eye.y,S.eye.z);
if(S.footLook){var b=S.footLook.boot;cam.lookAt(b.x,0.3,b.z);return;}
cam.lookAt((S.at.x+S.chest.x+S.ballPos.x)/3,(S.at.y+S.chest.y+S.ballPos.y)/3,(S.at.z+S.chest.z+S.ballPos.z)/3);
}


function tick(){
if(!S.active)return;
S.raf=requestAnimationFrame(tick);
var t=now();
var dt=Math.min(0.05,Math.max(0,(t-S.lastReal)/1000));

S.prevReal=S.lastReal;S.prevMt=S.mt;S.prevRate=S.rate||1;
S.lastReal=t;
var paused=isPaused();
ui('paused',paused);
S.worldRate=1;
if(paused||S.held){if(paused&&S.guide)guideOff();S.prevReal=NaN;return;}
S.rate=S.mt<S.slowUntil?S.slowRate:1;

var gp=S.guide?guidePoint(S):null;
if(gp!==null){
var gr=guideRate(gp-S.mt,dt);
if(gr<=0){
if(!S.guideHeld)S.guideHeld={at:t};
S.worldRate=0;
if(S.kind==='running'&& !S.set)heldRun(dt);
S.rate=GUIDE.heldRate;
try{guideDraw(t);}catch(eH){report(eH);}
return;
}
S.rate*=gr;S.worldRate=gr;
}
S.guideHeld=null;
S.mt+=dt*S.rate;
try{step(dt);}catch(e){report(e);finish(false);}
}

function heldRun(dt){
var go=S.progT-S.prog>0.01;
S.rate=1;S.worldRate=go?1:0;
try{
moveFielder(dt);
if(go&&S.tempChar&&S.fc)S.fc.update(dt);
drawUI(dt);
}catch(e){report(e);}
}


CM.worldRate=function(){return S.active&&S.guide&&typeof S.worldRate==='number'?S.worldRate:1;};

function mtAt(t){return clockAt({mt:S.mt,real:S.lastReal,rate:S.rate,prevMt:S.prevMt,prevReal:S.prevReal,prevRate:S.prevRate},t);}

function flightT(mt){return S.t0+Math.max(0,mt-TUNING.introS)*S.flightRate;}

function step(dt){
var T=TUNING,mt=S.mt;
if(S.step==='intro'&&mt>=T.introS){S.step='fly';ui('prompt',S.kind==='dive'?'WAIT FOR IT':S.kind==='running'?'DRAG TO THE BALL':'WAIT FOR IT',introKicker(),'');}


if(S.spill)spillBall(mt);
else if(S.verdict&&(S.verdict.caught||S.run)&&mt>=S.mtCatch){
if(W().ball){try{W().ball.setVisible(false);}catch(e){}}
}else{
S.hit.sample(flightT(mt),S.ballPos);
if(!S.verdict&&mt>=S.mtCatch)palmBall(mt);
if(W().ball){try{W().ball.setPosition(S.ballPos.x,S.ballPos.y,S.ballPos.z);}catch(e){}}
}
if(S.lookV)S.lookV.set(S.ballPos.x,S.ballPos.y,S.ballPos.z);
if(!W().director)manualCamera();
if(S.auto)autoInput(mt);
moveFielder(dt);
finishCatch(dt);



if(S.tempChar&&S.fc){try{S.fc.update(S.catchShown?dt:dt*S.rate);}catch(e){}}

if(!S.verdict){
if(S.kind==='dive'&& !S.dived&&mt>=S.mtCatch-T.dive.deadline)decide(false,'late');
else if(S.kind==='running'&& !S.set&&mt>=S.mtCatch-T.run.deadline)decide(false,'short');
else if(mt>missAt(S.mtCatch,S.win))decide(false,'missed');
}

if(!S.verdict&& !S.auto&&countIn(S,mt))buzz(CUE.tickMs);

if(S.verdict&& !S.catchShown&&mt>=S.mtCatch)catchMoment();

if(S.run){if(!S.resultShown)stepRun(mt);}
else if(S.catchShown&& !S.resultShown&&mt>=S.catchAt+(S.verdict.great?T.slowmo.sec*T.slowmo.rate+0.1:T.verdictS))showResult();
if(S.resultShown&&mt>=S.doneAt){finish(false);return;}
drawUI(dt);
drawButton();
}



function palmBall(mt){
if(!S.fc|| !(S.clips.action||S.diveStarted))return;
S.palm=true;
try{var hp=S.fc.getHandWorldPosition('R');if(hp){S.ballPos.x=hp.x;S.ballPos.y=hp.y;S.ballPos.z=hp.z;}}catch(e){}
}
function W(){return S.W||{};}




function countIn(st,mt){
var n=CUE.ticks.length,fire=false;
while(st.ticked<n&&mt>=st.mtCatch-CUE.ticks[st.ticked]){
st.ticked++;
if(st.set&&(st.kind!=='dive'||st.dived))fire=true;
}
return fire;
}
CM._countIn=countIn;


function faceBall(instant){if(S.fc)S.fc.faceTowards(S.ballPos.x,S.ballPos.z,!!instant);}


var KEEP_CLIP={field_ready:'keeper_crouch',catch_high:'keeper_catch',catch_low:'keeper_catch'};
function playClip(name,o){
if(!S.fc)return;
if(S.keeper&&KEEP_CLIP[name])name=KEEP_CLIP[name];
if(S.clips.cur===name&& !(o&&o.force))return;
S.clips.cur=name;
try{S.fc.play(name,o||{fade:0.12});}catch(e){report(e);}
}
function goTowards(tx,tz,speed,dt){
var dx=tx-S.pos.x,dz=tz-S.pos.z,d=Math.sqrt(dx*dx+dz*dz);
if(d<0.02)return false;
var stepM=Math.min(d,speed*dt*S.rate);
S.pos.x+=dx/d*stepM;S.pos.z+=dz/d*stepM;
if(S.fc)S.fc.faceTowards(tx,tz,false);
return true;
}
function moveFielder(dt){
var T=TUNING,mt=S.mt,moving=false;
if(!S.catchShown&& !S.diveStarted){
if(S.kind==='running'){

var k=1-Math.exp(-T.run.lambda*dt*S.rate);
var p0=S.prog;
S.prog+=(S.progT-S.prog)*k;
S.pos.x=S.from.x+(S.to.x-S.from.x)*S.prog;
S.pos.z=S.from.z+(S.to.z-S.from.z)*S.prog;
moving=S.prog-p0>0.0015;
if(moving&&S.fc)S.fc.faceTowards(S.to.x,S.to.z,false);
}else if(mt>=TUNING.introS*0.6){
var tgt=S.kind==='dive'?S.diveFrom:S.to;
var left=Math.max(0.3,S.mtCatch-(S.kind==='dive'?0.75:0.55)-mt);
var d=Math.sqrt((tgt.x-S.pos.x)*(tgt.x-S.pos.x)+(tgt.z-S.pos.z)*(tgt.z-S.pos.z));
moving=goTowards(tgt.x,tgt.z,clamp(d/left,1.5,8),dt);
}
}

if(S.chest){
var rp=S.fc&&S.diveStarted?S.fc.root.position:S.pos;
S.chest.x=rp.x;S.chest.z=rp.z;
}
if(S.fc){



if(!S.diveStarted&& !S.clips.action)S.fc.root.position.set(S.pos.x,0,S.pos.z);
if(!S.catchShown&& !S.diveStarted&& !S.clips.action){
if(moving)playClip('run',{loop:true,fade:0.15,speed:1.1});
else{playClip('field_ready',{fade:0.2});faceBall(false);}
}
}

if(S.fc&& !S.clips.action&& !S.diveStarted&&S.verdict!==null&&S.verdict.early&& !S.catchShown)actionClip();
if(S.fc&& !S.clips.action&& !S.diveStarted&&mt>=S.mtCatch-clipLead()&&S.set&&S.kind!=='dive')actionClip();
if(S.kind==='dive'&&S.dived&& !S.diveStarted&&mt>=S.mtCatch-0.34)startDive(0);
}





var FINISH={clip:'cel_fist_pump',fade:0.26,FROM:{catch_high:0.78,catch_low:0.72,keeper_catch:0.5,dive:1.0},dive:0.36,
EASE:0.32};
function finishCatch(dt){
if(!S.fc|| !S.catchShown|| !S.verdict.caught)return;
if(S.verdict.great&& !S.stay&& !S.resultShown){
S.sinceCatch=(S.sinceCatch||0)+dt;
var sm=TUNING.slowmo,k=clamp((S.sinceCatch-(sm.sec+0.1-FINISH.EASE))/FINISH.EASE,0,1);
try{if(S.fc._state)S.fc._state.speed=sm.rate+(1-sm.rate)*k*k*(3-2*k);}catch(e){}
}
if(!S.celWait)return;
var cl=S.fc.getClip?S.fc.getClip():null,from=FINISH.FROM[cl];
if(from!==undefined&&S.fc.getClipTime()<from)return;
S.celWait=false;
playClip(FINISH.clip,{fade:cl==='dive'?FINISH.dive:FINISH.fade,force:true});
}
function clipLead(){return S.keeper?0.16:S.at.y>1.35?0.34:0.3;}
function actionClip(){
S.clips.action=true;


var fx=S.at.x-S.pos.x,fz=S.at.z-S.pos.z;
if(fx*fx+fz*fz<0.0625)faceBall(true);
else if(S.fc)S.fc.faceTowards(S.at.x,S.at.z,true);

playClip(S.at.y>1.35?'catch_high':'catch_low',{fade:0.08,force:true,speed:S.rate<1?S.rate:1,reach:S.at,
reachBall:S.W&&S.W.ball?S.W.ball.position:null});
}
function startDive(skip){
S.diveStarted=true;
var n=S.diveWrong?{x: -S.diveN.x,z: -S.diveN.z}:S.diveN;
if(S.fc){
S.pos={x:S.diveFrom.x,z:S.diveFrom.z};
S.fc.root.position.set(S.pos.x,0,S.pos.z);
S.fc.faceTowards(S.pos.x+n.x,S.pos.z+n.z,true);
playClip('dive',{fade:0.06,force:true,time:Math.max(0,skip||0),reach:S.diveWrong?null:S.at,
reachBall:S.W&&S.W.ball?S.W.ball.position:null});
}
sfx('whoosh',{volume:0.6});
}


function ringLive(mt){return mt>=S.ringFrom&&S.set&&(S.kind!=='dive'||S.dived);}
function tapAt(mt){


if(S.verdict&&S.quality==='missed'&&S.lateMs===null&& !S.run&&(S.doneAt===null||mt<S.doneAt)){
S.lateMs=(mt-S.mtCatch)*1000;

if(S.resultShown){ui('read',readOut());ui('line',TC.Pron?TC.Pron.fill(pick(LINES.late,S.salt),S.ch&&S.ch.fielder):pick(LINES.late,S.salt));}
}
if(S.verdict||S.step==='intro')return;
if(!ringLive(mt))return;
var d=(mt-S.mtCatch)*1000,j=judge(d,S.win);
if(j&& !j.caught&&S.guide&&S.guide.first)return;
if(j&& !j.caught&&S.kind==='dive'&& !whole()&&mt-S.divedAt<DIVE_PRESS.again)return;
if(j){decide(j.caught,j.quality,d);if(j.quality==='early')S.verdict.early=true;if(j.caught)learned('catch');}
else if(d>S.win&&S.lateMs===null)S.lateMs=d;

if(S.verdict)S.lastTap=Math.max(S.lastTap||0,now());
}

function swipe(dir,mt,own){
if(S.kind!=='dive'||S.dived||S.verdict||S.step==='intro')return;
if(mt<S.mtCatch-TUNING.dive.show)return;
var want=S.screenSide||S.ch.side||'R';
if(dir!==want&&((S.guide&&S.guide.first)||(!whole()&& !own)))return;
if(dir===want)learned('dive');
S.dived=true;S.divedAt=mt;
if(dir!==want){S.diveWrong=true;decide(false,'wrong_way');}
else sfx('ui_tap',{volume:0.4});
}

function divePress(mt){swipe(S.screenSide||S.ch.side||'R',mt);}



function onDown(x,y,t){
if(!S.active)return;
if(whole()){onPress(x,y,t);return;}
if(S.verdict||S.run){if(S.resultShown)tapAt(mtAt(t));return;}
if(S.kind==='dive'&& !S.dived)S.swipe={x:x,y:y,t:t};
else if(S.kind==='running'&& !S.set)S.drag={x:x,y:y,base:S.progT};
}
function onPress(x,y,t){
if(!S.active)return;


var prev=S.lastTap;
S.lastTap=isFinite(t)&&t>0?t:now();


if(S.run){if(!(prev&&S.lastTap-prev<TUNING.rope.debounce*1000))plant(mtAt(t));return;}
if(prev&&S.lastTap-prev<BURST_MS&& !S.attempted)return;
S.attempted=true;
var mt=mtAt(t);
if(S.kind==='dive'&& !S.dived){if(whole())S.swipe={x:x,y:y,t:t};else divePress(mt);return;}
if(S.kind==='running'&& !S.set){S.drag={x:x,y:y,base:S.progT};return;}
tapAt(mt);
}
function onMove(x,y,t){
if(!S.active)return;
if(S.swipe){
var dx=x-S.swipe.x,dy=y-S.swipe.y;
if(Math.abs(dx)>34&&Math.abs(dx)>1.15*Math.abs(dy)){S.swipe=null;swipe(dx>0?'R':'L',mtAt(t));}
return;
}
if(S.drag&& !S.set&& !S.verdict)dragTo(x,y);
}


function dragTo(x,y){
var g=S.dragGuide;
if(!g)return;
var box=glassBox();
if(!(S.drag.len>0))S.drag.len=dragLen(S.drag.x,S.drag.y,g,S.drag.base,box);
var st=dragStep(S.drag,x,y,g,box);
S.progT=st.prog;
if(st.edge||S.progT>=TUNING.run.set)setInPosition();
}
function onUp(x,y,t){
if(!S.active)return;
if(S.swipe){
var dx=x-S.swipe.x,dy=y-S.swipe.y;
S.swipe=null;
if(Math.abs(dx)>22&&Math.abs(dx)>Math.abs(dy))swipe(dx>0?'R':'L',mtAt(t));
return;
}

if(S.drag&& !S.set&& !S.verdict&&isFinite(x)&&isFinite(y))dragTo(x,y);
S.drag=null;
}
function onKey(name,t){
if(!S.active)return;
var mt=mtAt(t);
if(name==='tap'){
if(S.run){
var prev=S.lastTap;
S.lastTap=now();
if(!(prev&&S.lastTap-prev<TUNING.rope.debounce*1000))plant(mt);
return;
}
if(S.kind==='dive'&& !S.dived&& !whole())divePress(mt);else tapAt(mt);
}else if(name==='left'||name==='right'){
if(S.kind==='dive'&& !whole())divePress(mt);
else if(S.kind==='dive')swipe(name==='left'?'L':'R',mt);
else if(S.kind==='running')runKey();
}else if(S.kind==='running')runKey();
}









function dragLen(x,y,g,base,box){
var b=box||glassBox(),m=10;
var tx=g.ux>1e-3?(b.r-m-x)/g.ux:g.ux< -1e-3?(b.l+m-x)/g.ux:Infinity;
var ty=g.uy>1e-3?(b.b-m-y)/g.uy:g.uy< -1e-3?(b.t+m-y)/g.uy:Infinity;
var room=Math.max(0,Math.min(tx,ty)),need=Math.max(0.05,TUNING.run.set-(base||0));
return Math.max(28,Math.min(g.len,room*0.85/need));
}
CM._dragLen=dragLen;



var EDGE={px:18,dot:0.5,along:24,toward:12};




function dragStep(drag,x,y,g,box){
var cx=clamp(num(x,drag.x),box.l,box.r),cy=clamp(num(y,drag.y),box.t,box.b);
var mx=cx-drag.x,my=cy-drag.y,alongPx=mx*g.ux+my*g.uy,ml=Math.sqrt(mx*mx+my*my);
var prog=clamp((drag.base||0)+alongPx/Math.max(1,drag.len||1),0,1),E=EDGE,edge=false;
if(alongPx>=E.along&&alongPx>=E.dot*ml){
edge=(cx<=box.l+E.px&& -mx>=E.toward)||(cx>=box.r-E.px&&mx>=E.toward)||
(cy<=box.t+E.px&& -my>=E.toward)||(cy>=box.b-E.px&&my>=E.toward);
}
return{prog:edge?1:prog,edge:edge};
}
CM._dragStep=dragStep;


function readInsets(){
var ins={top:0,right:0,bottom:0,left:0};
try{
var d=window.document;
if(!d|| !d.body||typeof window.getComputedStyle!=='function')return ins;
var p=d.createElement('div');
p.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;'+
'padding:var(--sat, env(safe-area-inset-top, 0px)) var(--sar, env(safe-area-inset-right, 0px)) var(--sab, env(safe-area-inset-bottom, 0px)) var(--sal, env(safe-area-inset-left, 0px))';
d.body.appendChild(p);
var cs=window.getComputedStyle(p);
ins={top:parseFloat(cs.paddingTop)||0,right:parseFloat(cs.paddingRight)||0,bottom:parseFloat(cs.paddingBottom)||0,left:parseFloat(cs.paddingLeft)||0};
d.body.removeChild(p);
}catch(e){}
try{
var n=TC.Native&&typeof TC.Native.safeInsets==='function'?TC.Native.safeInsets():null;
if(n)['top','right','bottom','left'].forEach(function(k){ins[k]=Math.max(ins[k],num(n[k],0));});
}catch(e2){}
return ins;
}

function glassBox(ins){
var vw=window.innerWidth||400,vh=window.innerHeight||800,i=ins||S.insets||{};
var l=Math.max(0,num(i.left,0)),r=vw-Math.max(0,num(i.right,0)),t=Math.max(0,num(i.top,0)),b=vh-Math.max(0,num(i.bottom,0));
if(r-l<vw/2){l=0;r=vw;}
if(b-t<vh/2){t=0;b=vh;}
return{l:l,t:t,r:r,b:b};
}
CM._glassBox=glassBox;


function onGlass(pt,r,box){
var B=box||glassBox();
var x0=B.l+r+8,x1=B.r-r-8,y0=B.t+0.45*r+8,y1=B.b-0.45*r-8;
return{x:x1>x0?clamp(pt.x,x0,x1):(B.l+B.r)/2,y:y1>y0?clamp(pt.y,y0,y1):(B.t+B.b)/2,ppm:pt.ppm,depth:pt.depth};
}
CM._onGlass=onGlass;


function ringOnGlass(pt,core,box){
var B=box||glassBox(),m=core+6;
return{x:B.r-B.l>2*m?clamp(pt.x,B.l+m,B.r-m):(B.l+B.r)/2,y:B.b-B.t>2*m?clamp(pt.y,B.t+m,B.b-m):(B.t+B.b)/2};
}
CM._ringOnGlass=ringOnGlass;
function runKey(){
if(S.set||S.verdict)return;
S.progT=clamp(S.progT+0.34,0,1);
if(S.progT>=TUNING.run.set)setInPosition();
}
function setInPosition(){
if(S.set)return;
S.set=true;S.progT=1;S.drag=null;
learned('run');
sfx('ui_tap',{volume:0.4});
}


function decide(caught,quality,deltaMs){
if(S.verdict)return;
var ch=S.ch;
var great=caught&&(num(ch.difficulty,0)>=0.5||S.kind==='dive'||S.kind==='boundary'||
(S.kind==='running'&&num(ch.ball.run,0)>=12)||(quality==='perfect'&&num(ch.difficulty,0)>=0.35));
S.verdict={caught: !!caught,great: !!great,early:false};
S.quality=quality;
S.deltaMs=typeof deltaMs==='number'?Math.round(deltaMs):null;
if(caught)buzz(18);
}
function catchMoment(){
var W0=W(),v=S.verdict;
S.catchShown=true;
S.extraPts=[];
S.catchAt=S.mt;
S.step='verdict';
var hand={x:S.at.x,y:S.at.y,z:S.at.z};
if(v.caught){
if(S.fc){S.fc.setHeldBall(true);try{var hp=S.fc.getHandWorldPosition('R');if(hp)hand={x:hp.x,y:hp.y,z:hp.z};}catch(e){}}
if(W0.ball){try{W0.ball.setVisible(false);}catch(e2){}}
var fx=W0.fx||TC.FX;
if(fx&&fx.catchPuff&&typeof THREE!=='undefined'){try{fx.catchPuff(new THREE.Vector3(hand.x,hand.y,hand.z));}catch(e3){}}
sfx('catch',{volume:1});


if(v.great&& !S.stay){
S.slowUntil=S.mt+TUNING.slowmo.sec*TUNING.slowmo.rate;S.slowRate=TUNING.slowmo.rate;
if(W0.director&&W0.director.punch){try{W0.director.punch(0.06,0.5);}catch(e4){}}
if(S.fc){try{S.fc._state&&(S.fc._state.speed=TUNING.slowmo.rate);}catch(e5){}}
buzz([20,40,30]);
}
if(S.kind!=='boundary')cheer();
if(S.stay)startRun();
}else{
if(S.palm){

var rp=S.fc?S.fc.root.position:S.pos,px=S.ballPos.x-rp.x,pz=S.ballPos.z-rp.z,pl=Math.sqrt(px*px+pz*pz)||1;
S.spill={t0:S.mt,from:{x:S.ballPos.x,y:S.ballPos.y,z:S.ballPos.z},dx:px/pl,dz:pz/pl};
}
sfx('crowd_groan',{intensity:0.85});
}
}
function cheer(){sfx('crowd_cheer',{intensity:S.verdict.great?1:0.75});}






function startRun(){
var P=S.stay;
S.run={t0:S.mtCatch,plan:P,v:P.v,baseT:0,baseS:0,s:0,lineS:P.gap,fixT:null,fixGap:null,
plantT:null,result:null,resultT:null,touchT:null,touchS:0,phase:'hold'};
S.extraPts=[];
ropeCam();
}

function onRopeLine(rp,dist,side){
var R0=C.BOUNDARY_RADIUS,a=Math.atan2(rp.x,rp.z)+side*dist/R0;
return{x:Math.sin(a)*R0,z:Math.cos(a)*R0};
}

function ropeSide(rp){
var cam=W().camera;
if(!cam)return 1;
var a0=Math.atan2(rp.x,rp.z),a1=Math.atan2(cam.position.x,cam.position.z),da=a1-a0;
while(da>Math.PI)da-=2*Math.PI;
while(da< -Math.PI)da+=2*Math.PI;
return da>=0?1: -1;
}



function ropeCam(){
var R=TUNING.rope,W0=W(),P=S.run.plan,rp=S.fc?S.fc.root.position:S.pos;
var at=onRopeLine(rp,R.camSide,ropeSide(rp));
var eye={x:at.x,y:R.camY,z:at.z};
var ahead=P.gap+bootReach()+0.6;
S.ropeAhead={x:rp.x+P.dir.x*ahead,y:0.15,z:rp.z+P.dir.z*ahead};
S.keyPts=[S.chest,S.ropeAhead];
S.eye=eye;
if(W0.director&&typeof W0.director.setMode==='function'){
try{W0.director.setMode('catch',{eye:eye,points:function(){return S.keyPts;},extra:function(){return S.extraPts;}},R.camBlend);}catch(e){report(e);}
}
}

function runS(run,t){
var R=TUNING.rope;
if(run.touchT!==null)return run.touchS+Math.min(R.onto,Math.max(run.v,R.ontoV)*Math.max(0,t-run.touchT));
var tc=run.plantT!==null?Math.min(t,run.plantT):t;
var s=run.baseS+run.v*Math.max(0,tc-run.baseT);
if(run.plantT!==null){var tau=clamp(t-run.plantT,0,2*R.stopS);s+=run.v*(tau-tau*tau/(4*R.stopS));}
return s;
}

function gaugeP(run,t){
var R=TUNING.rope,P=run.plan;
if(run.touchT!==null)return 1;
var tc=run.plantT!==null?Math.min(t,run.plantT):t,g=tc;
if(run.plantT!==null){var tau=clamp(t-run.plantT,0,2*R.stopS);g+=tau-tau*tau/(4*R.stopS);}
return clamp(g/P.cross,0,1);
}

function reachSettled(){
var R=S.fc?S.fc._reach:null;
return!R|| !R.st|| !!R.kept;
}

function fixRun(t){
var run=S.run,P=run.plan,rp=S.fc.root.position,boot=bootReach();
var bx=rp.x+P.dir.x*boot,bz=rp.z+P.dir.z*boot,q=bx*P.dir.x+bz*P.dir.z,m=bx*bx+bz*bz;
var gap= -q+Math.sqrt(Math.max(0,q*q-m+P.line*P.line)),left=P.cross-t;
run.fixT=t;run.fixGap=Math.round(gap*1000)/1000;
if(left>0.05&&gap>0.02){run.baseS=run.s;run.baseT=t;run.v=gap/left;run.lineS=run.s+gap;}
}
function runClipSpeed(v){return clamp(0.32+v*0.17,0.4,1.05);}
function stepRun(mt){
var R=TUNING.rope,run=S.run,P=run.plan,t=mt-run.t0;
if(t<0)return;
if(run.fixT===null&&run.plantT===null&&run.touchT===null&&S.fc&&t>=0.08&&reachSettled())fixRun(t);

var s=runS(run,t),ds=s-run.s;
run.s=s;
if(S.fc){
var rp=S.fc.root.position;
if(ds!==0){rp.x+=P.dir.x*ds;rp.z+=P.dir.z*ds;}
S.pos.x=rp.x;S.pos.z=rp.z;
}else{S.pos.x+=P.dir.x*ds;S.pos.z+=P.dir.z*ds;}

if(!S.footLook){
var ahead=run.lineS-run.s+bootReach()+0.6;
S.ropeAhead=S.ropeAhead||{x:0,y:0.15,z:0};
S.ropeAhead.x=S.pos.x+P.dir.x*ahead;S.ropeAhead.z=S.pos.z+P.dir.z*ahead;
S.keyPts=[S.chest,S.ropeAhead];
}

if(run.phase==='hold'&&run.plantT===null&&run.result===null&&t>=P.secure){
run.phase='carry';
if(S.fc){
S.fc.faceTowards(S.pos.x+P.dir.x,S.pos.z+P.dir.z,false);
if(run.v>=0.45)playClip('run',{loop:true,speed:runClipSpeed(run.v),fade:0.18,force:true});
else playClip('field_ready',{fade:0.2,force:true});
}
}

if(run.result===null){
if(run.plantT!==null&&run.plantT<=P.last+1e-3){
if(t>=run.plantT+2*R.stopS){run.result='safe';run.resultT=t;}
}else if(s>=run.lineS-1e-4||(run.plantT===null&&t>=P.cross))touchRope(t,s);
}
if(S.footLook)footLookFrame();
if(run.result==='safe'&&t>=run.resultT+R.safeHold)showResult();
else if(run.result==='spill'&&t>=run.resultT+R.spillHold)showResult();
else if(run.result==='over'&&t>=run.resultT+R.lookS*R.lookRate)showResult();
}

function plant(mtTap){
var run=S.run;
if(!run||run.plantT!==null||run.result!==null)return;
var t=mtTap-run.t0;
if(t<0)return;
if(t<run.plan.secure&&S.guide&&S.guide.stop)return;
if(t>=run.plan.secure&&t<=run.plan.last+1e-3)learned('rope');
run.plantT=t;
run.phase='stop';
if(S.fc)playClip('field_ready',{fade:0.1,force:true});
if(t<run.plan.secure){spillNow(t);return;}
sfx('ui_tap',{volume:0.5});
if(t<=run.plan.last+1e-3)buzz(14);
}

function spillNow(t){
var run=S.run,P=run.plan;
run.result='spill';run.resultT=t;
S.verdict.caught=false;S.verdict.great=false;S.quality='spilled';
var from={x:S.at.x,y:S.at.y,z:S.at.z};
if(S.fc){
try{var hp=S.fc.getHandWorldPosition('R');if(hp)from={x:hp.x,y:hp.y,z:hp.z};}catch(e){}
S.fc.setHeldBall(false);
}
S.spill={t0:S.mt,from:from,dx:P.dir.x,dz:P.dir.z};
sfx('crowd_groan',{intensity:0.85});
}

function spillBall(mt){
var sp=S.spill,u=clamp((mt-sp.t0)/0.45,0,1);
S.ballPos.x=sp.from.x+sp.dx*0.9*u;S.ballPos.z=sp.from.z+sp.dz*0.9*u;
S.ballPos.y=Math.max(C.BALL_RADIUS,sp.from.y+(C.BALL_RADIUS-sp.from.y)*u+2*u*(1-u));
var B=W().ball;
if(B){try{B.setVisible(true);B.setPosition(S.ballPos.x,S.ballPos.y,S.ballPos.z);}catch(e){}}
}

function touchRope(t,s){
var run=S.run;
run.result='over';run.resultT=t;run.touchT=t;run.touchS=s;
S.rope=true;S.verdict.caught=false;S.verdict.great=false;S.quality='rope';

if(S.fc)playClip('field_ready',{fade:0.08,force:true});
startFootLook();
}

function startFootLook(){
var R=TUNING.rope,W0=W(),P=S.run.plan,rp=S.fc?S.fc.root.position:S.pos;
S.slowRate=R.lookRate;
S.slowUntil=S.mt+R.lookS*R.lookRate+0.05;
if(S.fc){try{if(S.fc._state)S.fc._state.speed=R.lookRate;}catch(e){}}

var bx=rp.x+P.dir.x*(bootReach()+R.onto),bz=rp.z+P.dir.z*(bootReach()+R.onto);
var at=onRopeLine(rp,R.lookSide,ropeSide(rp));
var eye={x:at.x,y:R.lookY,z:at.z};
S.footLook={eye:eye,boot:{x:bx,y:0.06,z:bz},knee:{x:rp.x,y:0.6,z:rp.z},rope:{x:bx,y:0.06,z:bz}};
S.eye=eye;
S.keyPts=[S.footLook.boot,S.footLook.knee];S.extraPts=[];
if(W0.director&&typeof W0.director.setMode==='function'){
try{W0.director.setMode('catch',{eye:eye,points:function(){return S.keyPts;},extra:function(){return S.extraPts;}},0);}catch(e2){report(e2);}
}
sfx('crowd_groan',{intensity:0.95});
buzz([30,60,30]);
}
var _fv=null;

function footLookFrame(){
var L=S.footLook,rp=S.fc?S.fc.root.position:S.pos,P=S.run.plan;
L.knee.x=rp.x;L.knee.z=rp.z;
L.boot.x=rp.x+P.dir.x*bootReach();L.boot.z=rp.z+P.dir.z*bootReach();
}

function frontBoot(){
var J=S.fc&&S.fc.J;
if(!J|| !J.footL|| !J.footR||typeof THREE==='undefined')return null;
if(!_fv)_fv=[new THREE.Vector3(),new THREE.Vector3()];
try{
J.footL.getWorldPosition(_fv[0]);J.footR.getWorldPosition(_fv[1]);
var a=_fv[0],b=_fv[1];
return a.x*a.x+a.z*a.z>=b.x*b.x+b.z*b.z?a:b;
}catch(e){return null;}
}


function greatLine(){

var f=S.ch&&S.ch.fielder,at=S.keeper?'behind the stumps':f&&f.label&& !S.ch.practice?'at '+String(f.label).toLowerCase():'';
if(!at)return pick(LINES.great,S.salt);
var how=S.kind==='dive'?'A full-length dive':S.kind==='running'?'On the run':S.kind==='boundary'?'On the rope':'Held';
return how+' '+at+'.';
}







var READ_WORDS={perfect:'PERFECT',early:'A BIT EARLY',late:'A BIT LATE',none:'NO PRESS',wrong_way:'WRONG WAY',
short:'NOT THERE IN TIME',dive:'TOO LATE TO DIVE',rope:'NEVER STOPPED'};
CM.READ_WORDS=READ_WORDS;
function wordsOnly(text){return{side:'none',ms:0,band:null,word:text,text:text,pct:50,zone:[50,50]};}


function readFor(o){
var R=TC.TimingRead;
if(!R|| !o)return null;
var q=o.quality,win=num(o.win,120),run=o.run,r;
if(run){

if(run.result==='safe'||(o.caught&&run.plantT===null&& !run.result)){if(typeof o.deltaMs!=='number')return null;run=null;}
else if(run.plantT===null)return wordsOnly(READ_WORDS.rope);
else return R.read(run.plantT*1000,run.secure*1000,run.last*1000);
}
if(o.caught){
if(typeof o.deltaMs!=='number')return null;
r=R.read(o.deltaMs,-win,win);
if(r)r.text=q==='perfect'?READ_WORDS.perfect:o.deltaMs<0?READ_WORDS.early:READ_WORDS.late;
return r;
}
if(q==='wrong_way')return wordsOnly(READ_WORDS.wrong_way);
if(q==='short')return wordsOnly(READ_WORDS.short);
if(q==='late'&&o.kind==='dive')return wordsOnly(READ_WORDS.dive);
var d=q==='early'?o.deltaMs:q==='missed'?o.lateMs:null;
return typeof d==='number'?R.read(d,-win,win):wordsOnly(READ_WORDS.none);
}
CM.readFor=readFor;
function readOut(){
if(!S.verdict)return null;
var run=S.run;
return readFor({caught: !!S.verdict.caught&& !S.rope,quality:S.quality,kind:S.kind,win:S.win,deltaMs:S.deltaMs,lateMs:S.lateMs,
run:run?{plantT:run.plantT,result:run.result,secure:run.plan.secure,last:run.plan.last}:null});
}

function dropKey(){return S.quality==='missed'&&typeof S.lateMs==='number'?'late':S.quality;}
function showResult(){
var v=S.verdict,T=TUNING;
S.resultShown=true;
S.step='result';
if(v.caught&&S.kind==='boundary'){
cheer();

var W0=W();
if(W0.director&&W0.director.punch){try{W0.director.punch(0.05,0.45);}catch(e0){}}
buzz([20,40,30]);
}
var tone,title,line;
if(v.caught){
tone='lime';
title=v.great?'WHAT A CATCH!':S.keeper?'CAUGHT BEHIND!':'CAUGHT!';
line=v.great?greatLine():pick(S.keeper&&TC.Keeper?TC.Keeper.LINES.caught:LINES.caught,S.salt);
}else if(S.keeper&&TC.Keeper&& !S.rope&&S.quality!=='spilled'){

var kk=dropKey();
tone='red';title='DROPPED!';line=pick(kk==='early'||kk==='late'?LINES[kk]:TC.Keeper.LINES.dropped,S.salt);
}else if(S.rope){
tone='amber';title='SIX!';line=pick(LINES.rope,S.salt);
}else if(S.quality==='spilled'){
tone='red';title='DROPPED!';line=pick(LINES.spilled,S.salt);
}else{
tone='red';title='DROPPED!';
line=pick(LINES[dropKey()]||LINES.dropped,S.salt);
}
if(TC.Pron)line=TC.Pron.fill(line,S.ch&&S.ch.fielder);
ui('result',{tone:tone,title:title,line:line,great:v.great,read:readOut()});
if(S.fc){
try{if(S.fc._state&&S.fc._state.speed<1)S.fc._state.speed=1;}catch(e){}
if(v.caught){S.fc.setExpression('happy');S.celWait=true;}
else{

S.fc.setExpression('sad');if(!S.rope)S.fc.setHeldBall(false);playClip('dejected',{fade:0.25,force:true});
}
}
S.doneAt=S.mt+(v.caught?(v.great?T.greatHoldS:T.holdS):T.dropHoldS);
}




function drawButton(){
var F=TC.FieldButton;
if(!F)return;
if(S.resultShown){F.set(null);return;}
if(S.run){
var run=S.run,t=S.mt-run.t0,his=run.plantT===null&&run.result===null;
F.set('STOP',his&&t>=run.plan.secure?'lit':'ready');
}else if(S.kind==='dive'&& !S.dived)F.set('DIVE',!S.verdict&&S.step==='fly'&&S.mt>=S.mtCatch-TUNING.dive.show?'lit':'ready');
else F.set('CATCH',!S.verdict&&S.step==='fly'&&ringLive(S.mt)?'lit':'ready');
}


function drawUI(dt){
var W0=W(),T=TUNING,mt=S.mt;
if(!UI()||S.resultShown)return;
var bs=toScreen(W0,S.ballPos.x,S.ballPos.y,S.ballPos.z),hs0=toScreen(W0,S.at.x,S.at.y,S.at.z);


var vw=window.innerWidth||400,vh=window.innerHeight||800;
var onScr= !!bs&&bs.x>=0&&bs.x<=vw&&bs.y>=0&&bs.y<=vh;



var spot=mt<S.ringFrom&&S.kind!=='running'&& !S.verdict;
var tgt=onScr&& !spot?bs:hs0;
if(tgt){
if(!S.ringPos)S.ringPos={x:tgt.x,y:tgt.y,ppm:tgt.ppm};
else{
var kr=1-Math.exp(-16*Math.max(0,dt||0));
S.ringPos.x+=(tgt.x-S.ringPos.x)*kr;S.ringPos.y+=(tgt.y-S.ringPos.y)*kr;S.ringPos.ppm+=(tgt.ppm-S.ringPos.ppm)*kr;
}
}
var core=S.ringPos?clamp(0.24*S.ringPos.ppm,18,34):22;


var rp=S.ringPos?ringOnGlass(S.ringPos,core):null;




var band=bandFor(core,S.win);
if(rp)S.ringXY={x:rp.x,y:rp.y,r:Math.max(core,band[1])};
if(!S.verdict||(S.verdict&& !S.catchShown)){
if(rp&&spot)ui('ring',{on:true,x:rp.x,y:rp.y,r:core+T.ringGrow,core:core,band:band,state:'spot'});
else if(rp&&mt>=S.ringFrom&&(S.kind!=='dive'||S.dived||mt>=S.mtCatch-T.dive.show)){
var tau=S.mtCatch-mt;
var st=S.verdict?(S.verdict.caught?'hit':'miss'):'wait';
var beat= !S.verdict&&tau<=0&&tau> -CUE.beatS;
ui('ring',{on:true,x:rp.x,y:rp.y,r:ringR(tau,core),core:core,band:band,beat:beat,state:st});
}else ui('ring',{on:false});
}else if(S.catchShown){

var hs=toScreen(W0,S.at.x,S.at.y,S.at.z);
if(hs)hs=ringOnGlass(hs,core);
if(hs&&(!S.run||mt-S.run.t0<T.rope.ringS))ui('ring',{on:true,x:hs.x,y:hs.y,r:core,core:core,band:band,state:S.verdict.caught||S.run?'hit':'miss'});
else ui('ring',{on:false});
}

if(S.kind==='dive'){
var showArrow= !S.dived&& !S.verdict&&mt>=S.mtCatch-T.dive.show;
if(showArrow||(S.dived&& !S.catchShown&&mt<S.divedAt+0.3)){
var fs=toScreen(W0,S.pos.x,1.1,S.pos.z),ds=toScreen(W0,S.at.x,S.at.y,S.at.z),ff=toScreen(W0,S.pos.x,0,S.pos.z);
if(fs&&ds){
if(!S.screenSide)S.screenSide=ds.x>=fs.x?'R':'L';

var vw=window.innerWidth||400,vh=window.innerHeight||800;


var tall=Math.min(56,Math.max(34,0.11*Math.min(vw,vh)));

var ax=clamp(fs.x+(S.screenSide==='R'?96: -96),66,vw-66),ay=clamp((ff||fs).y+8,120,vh-136-tall-promptUp(vw,vh));
ui('arrow',{on:true,side:S.screenSide,x:ax,y:ay,state:S.dived?(S.diveWrong?'bad':'ok'):'ask'});
S.arrowXY={x:ax,y:ay};
}
}else ui('arrow',{on:false});
}

if(S.kind==='running'&& !S.catchShown){
var ms=toScreen(W0,S.at.x,0.02,S.at.z),ps=toScreen(W0,S.pos.x,0.02,S.pos.z);
if(ms){
var mr=clamp(0.9*ms.ppm,18,60);
ms=onGlass(ms,mr);
ui('marker',{on:true,x:ms.x,y:ms.y,r:mr,state:S.set?'set':S.prog>0.5?'near':'far'});
}else ui('marker',{on:false});
if(!S.set&&ms&&ps){
var f0=toScreen(W0,S.from.x,0.02,S.from.z)||ps;
if(!S.dragGuide|| !S.drag){
var gx=ms.x-f0.x,gy=ms.y-f0.y,gl=Math.sqrt(gx*gx+gy*gy);
if(gl<1){gx=1;gy=0;gl=1;}
S.dragGuide={ux:gx/gl,uy:gy/gl,len:clamp(gl,T.run.pxMin,T.run.pxMax)};
}
S.dragXY={x:ps.x,y:ps.y};
ui('drag',{on:true,x0:f0.x,y0:f0.y,x1:ms.x,y1:ms.y,progress:S.prog});
}else ui('drag',{on:false});
}

if(S.run)drawRun(W0,mt);

var gw=S.guide&& !S.verdict&&S.step==='fly'?guideWords():null;
if(S.run){}
else if(S.verdict)ui('prompt','','','');
else if(gw)ui('prompt',gw[0],gw[1],gw[2]);
else if(S.step==='fly'){
if(S.kind==='dive'&& !S.dived)ui('prompt',mt>=S.mtCatch-T.dive.show?(whole()?'SWIPE ':'DIVE ')+(S.screenSide==='L'?'\u2190':'\u2192'):'WAIT FOR IT',mt>=S.mtCatch-T.dive.show?'':introKicker(),mt>=S.mtCatch-T.dive.show?(whole()?'warn':'go'):'');
else if(S.kind==='running'&& !S.set)ui('prompt','DRAG TO THE BALL','',S.prog>0.05?'go':'warn');




else if(mt>=S.ringFrom)ui('prompt','WAIT FOR IT',S.ofCoach||cueLine(),'');
else ui('prompt','WAIT FOR IT',S.dived||S.set?'':introKicker(),'');
}
if(S.guide)guideDraw(now());
}




function guideStep(){
var g=S.guide,r=S.run;
if(g&&r)return g.stop&& !S.resultShown&&r.plantT===null&&r.result===null&&S.mt-r.t0>=r.plan.secure?'stop':null;
if(!g||S.verdict||S.step!=='fly')return null;
if(S.kind==='dive'&& !S.dived)return g.swipe&&S.mt>=S.mtCatch-TUNING.dive.show?(whole()?'swipe':'dive'):null;
if(S.kind==='running'&& !S.set)return g.drag?'drag':null;
return g.hand&&S.set&&S.mt>=S.ringFrom?'tap':null;
}

function guideWords(){
var st=guideStep();
if(st==='swipe')return['SWIPE '+(S.screenSide==='L'?'\u2190':'\u2192'),GUIDE.swipeLine,'warn'];
if(st==='dive')return S.guideHeld?[GUIDE.tapWord,GUIDE.diveLine,'go']:['DIVE '+(S.screenSide==='L'?'\u2190':'\u2192'),GUIDE.diveLine,'go'];
if(st==='drag')return['DRAG TO THE BALL',GUIDE.dragLine,S.prog>0.05?'go':'warn'];
if(st==='stop')return S.guideHeld?[GUIDE.tapWord,'PRESS BEFORE THE ROPE','go']:null;
if(st==='tap')return S.guideHeld?[GUIDE.tapWord,cueLine(),'go']:['WAIT FOR IT',cueLine(),''];
return null;
}

function promptUp(vw,vh){
var F=TC.FieldButton,r=F&&vh>vw?F.rect():null;
return r?Math.max(0,r.bottom-r.top-12):0;
}

function boxAt(x,y,r){
return{getBoundingClientRect:function(){return{left:x-r,top:y-r,right:x+r,bottom:y+r,width:2*r,height:2*r};}};
}

function guideDraw(t){
var FF=TC.FirstFive,st=guideStep();
if(!FF||typeof FF.ghost!=='function')return;
if(S.guideHeld){
var gw=guideWords();
if(gw)ui('prompt',gw[0],gw[1],gw[2]);
}
if(st==='swipe'&&S.arrowXY){
var a=S.arrowXY,sg=S.screenSide==='L'? -1:1,len=112;


var ae=typeof document!=='undefined'&&document.querySelector?document.querySelector('.tcc-arrow'):null;
var ab=ae&&ae.getBoundingClientRect?ae.getBoundingClientRect():null;
var gy=ab&&ab.height>0?Math.max(a.y+46,ab.bottom+30):a.y+46;

var pe=ae?document.querySelector('.tcc-prompt-in'):null,pb=pe&&pe.getBoundingClientRect?pe.getBoundingClientRect():null;
if(pb&&pb.width>0&&pb.top>a.y&&pb.left<a.x+len&&pb.right>a.x-len)gy=Math.min(gy,pb.top-26);
FF.ghost({x:a.x-sg*len/2,y:Math.min(gy,(window.innerHeight||800)-30),phi:90*sg,len:len});
}else if(st==='drag'&&S.guideHeld&&S.dragXY&&S.dragGuide&& !S.drag){
var dg=S.dragGuide;
FF.ghost({x:S.dragXY.x,y:Math.min(S.dragXY.y,(window.innerHeight||800)-34),phi:Math.atan2(dg.ux,-dg.uy)*180/Math.PI,len:clamp(dg.len,60,140)});
}else if(FF.ghostOn&&FF.ghostOn())FF.unghost();
var held=S.guideHeld,pulse=held?'h'+Math.floor(Math.max(0,num(t,0)-held.at)/(GUIDE.pulseS*1000)):'c';

if(!whole()){
if((st==='tap'&&(held|| !S.guide.first))||((st==='stop'||st==='dive')&&held))TC.FieldButton.point(pulse);else TC.FieldButton.unpoint();
return;
}
if(st==='tap'&&S.ringXY){
var r=S.ringXY;
S.guideSide=handSide(r,S.guideSide);
FF.point(boxAt(r.x,r.y,r.r),{side:S.guideSide,round:true,pulse:pulse});
}else{
S.guideSide=null;
if(FF.pointOn&&FF.pointOn())FF.unpoint();
}
}



function handSide(r,keep){
var d=typeof document!=='undefined'&&document.querySelectorAll?document:null,vw=window.innerWidth||400,vh=window.innerHeight||800,reach=66;
var els=d?d.querySelectorAll('.tcc-tag-in, .tcc-skip-note, .tcc-skip-btn, .tcc-prompt-in'):[],bs=[];
for(var i=0;i<els.length;i++){var b=els[i].getBoundingClientRect?els[i].getBoundingClientRect():null;if(b&&b.width>0&&b.height>0)bs.push(b);}
function fits(side){
var l,tp,rt,bt;
if(side==='above'){l=r.x-26;rt=r.x+26;tp=r.y-r.r-reach;bt=r.y-r.r;}
else if(side==='right'){l=r.x+r.r;rt=l+reach;tp=r.y-26;bt=r.y+26;}
else if(side==='left'){rt=r.x-r.r;l=rt-reach;tp=r.y-26;bt=r.y+26;}
else{l=r.x-26;rt=r.x+26;tp=r.y+r.r;bt=tp+reach;}
if(l<4||tp<4||rt>vw-4||bt>vh-4)return false;
for(var j=0;j<bs.length;j++)if(!(rt<bs[j].left||l>bs[j].right||bt<bs[j].top||tp>bs[j].bottom))return false;
return true;
}
if(keep&&fits(keep))return keep;
if(fits('above'))return'above';
if(fits('right'))return'right';
if(fits('left'))return'left';
if(fits('below'))return'below';
return keep||'above';
}
function guideOff(){
var FF=TC.FirstFive;
if(!FF)return;
try{if(FF.ghostOn&&FF.ghostOn())FF.unghost();if(FF.pointOn&&FF.pointOn())FF.unpoint();}catch(e){report(e);}
}



function drawRun(W0,mt){
var run=S.run,P=run.plan,t=Math.max(0,mt-run.t0);
var st=run.result==='over'?'over':run.result==='spill'?'spill':run.result==='safe'?'safe'
:run.plantT!==null?(run.plantT<=P.last+1e-3?'safe':'late'):t<P.secure?'hold':t<=P.last?'go':'late';
ui('rope',{on:true,frac:P.frac,p:gaugeP(run,t),state:st});
var KICK=whole()?'TAP BEFORE THE ROPE':'PRESS BEFORE THE ROPE';
if(st==='hold')ui('prompt','STEADY','BALL IN FIRST','');
else if(st==='go')ui('prompt','STOP!',KICK,'go');
else if(st==='late')ui('prompt',run.plantT!==null?'TOO LATE':'STOP!',KICK,'bad');
else if(st==='safe')ui('prompt','SAFE!','','go');
else if(st==='spill')ui('prompt','TOO SOON','','bad');
else ui('prompt','FOOT ON THE ROPE','','bad');
if(S.footLook){
var b=S.footLook.boot,bs=toScreen(W0,b.x,0.04,b.z);
if(bs)ui('marker',{on:true,x:bs.x,y:bs.y,r:clamp(0.42*bs.ppm,22,64),state:'rope'});
else ui('marker',{on:false});
}
}


function cleanup(){
var W0=S.W||{};
owns(false);
if(S.guide)guideOff();
if(S.raf){try{cancelAnimationFrame(S.raf);}catch(e){}}
ui('close',false);
if(W0.ball){try{W0.ball.setVisible(false);}catch(e2){}}
if(S.fc){
try{
if(S.fc._state&&S.fc._state.speed<1)S.fc._state.speed=1;
S.fc.lookAt(null);
S.fc.setHeldBall(false);
S.fc.setExpression('neutral');
if(S.tempChar){if(S.fc.root.parent)S.fc.root.parent.remove(S.fc.root);S.fc.dispose();}
}catch(e3){report(e3);}
}
stepBack();
if(S.restoreCam&&W0.director&&S.prevCam&&typeof W0.director.setMode==='function'){
var m=S.prevCam.mode;
try{W0.director.setMode(m&&m!=='catch'&&m!=='follow'&&m!=='wicket'&&m!=='umpire'?m:'batting',m==='preview'||m==='menu'||m==='result'||m==='bowling'||m==='intro'?S.prevCam.opts:null,0);}catch(e4){report(e4);}
}
S.active=false;
}



function tryEvent(res){
var ch=S.ch||{},off=typeof res.deltaMs==='number'?res.deltaMs:typeof res.lateMs==='number'?res.lateMs:null;
return{kind:S.keeper?'keeper':res.kind,result:res.quality,caught: !!res.caught,offsetMs:off,winMs:res.windowMs,
level:levelOf(ch).text.toLowerCase().replace(/[^a-z]+/g,'_'),source:ch.practice?'nets':'match'};
}
CM._tryEvent=function(res,s){var keep=S;S=s;try{return tryEvent(res);}finally{S=keep;}};
function finish(silent){
if(!S.active)return;
var v=S.verdict||{caught:false,great:false};
var run=S.run,P=run?run.plan:null;
var res={caught: !!v.caught,quality:S.quality||'missed',great: !!v.great,rope: !!S.rope,kind:S.kind,
windowMs:Math.round(S.win),deltaMs:S.deltaMs,
lateMs:typeof S.lateMs==='number'?Math.round(S.lateMs):null,

stay:run?{zone:[r3(P.secure),r3(P.last)],cross:r3(P.cross),plantS:run.plantT!==null?r3(run.plantT):null,
result:run.result||null}:null};
var done=S.onDone,ev= !silent&& !S.auto&&S.ch&& !S.ch.demo?tryEvent(res):null;
cleanup();
S={active:false,last:res};
if(ev){try{if(TC.Events&&typeof TC.Events.emit==='function')TC.Events.emit('catch:try',ev);}catch(eE){}}
if(!silent&&done){try{done(res);}catch(e){report(e);}}
}



function autoPick(ch){
var p=clamp(0.5+0.42*num(ch.catching,50)/99-0.45*num(ch.difficulty,0.4),0.1,0.95);
var h=Math.abs(Math.sin(num(ch.ball&&ch.ball.catchT,1)*12.9898+num(ch.difficulty,0.4)*78.233)*43758.5453)%1;
return h<p?'catch':'drop';
}
function autoInput(mt){
var a=S.auto,T=TUNING;
if(!a)return;

if(S.run){
var run=S.run,P=run.plan,t=mt-run.t0;
if(run.plantT===null&&run.result===null){
if((a==='catch'||a==='perfect'||a===true)&&t>=(P.secure+P.last)/2)plant(mt);
else if(a==='spill'&&t>=P.secure/2)plant(mt);
}
return;
}
if(S.verdict)return;
var good=a==='catch'||a==='perfect'||a==='rope'||a==='spill';
if(S.kind==='dive'&& !S.dived&&mt>=S.mtCatch-T.dive.show+0.35)swipe(good?(S.screenSide||S.ch.side||'R'):(S.screenSide==='L'?'R':'L'),mt,true);
if(S.kind==='running'&& !S.set&&mt>=T.introS+0.15){
S.progT=clamp(S.progT+0.03,0,1);
if(S.progT>=T.run.set&&good)setInPosition();
if(!good)S.progT=Math.min(S.progT,0.6);
}
if(!S.verdict&&ringLive(mt)){
var lead=a==='drop'?S.win/1000+0.12:a==='perfect'?0:S.win*0.6/1000;
if(mt>=S.mtCatch-lead)tapAt(mt);
}
}



function fakeChance(kind,rating){
var Ph=TC.Physics,S0=C.POS.STRIKER,Fi=TC.Fielding;
kind=kind==='dive'||kind==='running'||kind==='boundary'?kind:'regular';
var spec={regular:{theta: -52,r:27,elev:42,y:1.55},dive:{theta:64,r:24,elev:14,y:0.9},
running:{theta: -38,r:45,elev:50,y:1.2},boundary:{theta:14,r:59.4,elev:34,y:1.9}}[kind];
var d=U.dirFromAngleDeg(spec.theta);
var dist=spec.r;
if(kind==='boundary'){

var bq=S0.x*d.x+S0.z*d.z,cq=S0.x*S0.x+S0.z*S0.z-60*60;
dist= -bq+Math.sqrt(bq*bq-cq);
}
var e=spec.elev*Math.PI/180;
function shoot(v){
var launch={pos:{x:S0.x+0.3,y:1.0,z:S0.z-0.6},vel:{x:d.x*v*Math.cos(e),y:v*Math.sin(e),z:d.z*v*Math.cos(e)}};
var hit=Ph.simulateHit(launch),p={x:0,y:0,z:0},prev=null;
var apexT=hit.apex?hit.apex.t:0;
for(var t=apexT;t<8;t+=0.005){
hit.sample(t,p);
if(p.y<=spec.y){
var h=Math.sqrt((p.x-launch.pos.x)*(p.x-launch.pos.x)+(p.z-launch.pos.z)*(p.z-launch.pos.z));
return{launch:launch,hit:hit,t:t,at:{x:p.x,y:p.y,z:p.z},h:h};
}
prev=t;
}
return{launch:launch,hit:hit,t:prev||1,at:{x:p.x,y:p.y,z:p.z},h:999};
}
var lo=6,hi=48,best=null;
for(var i=0;i<26;i++){
var mid=(lo+hi)/2,s=shoot(mid);
best=s;
if(s.h<dist)lo=mid;else hi=mid;
}
var at=best.at,tC=best.t;

var fx=S0.x-at.x,fz=S0.z-at.z,fl=Math.sqrt(fx*fx+fz*fz)||1;
var rx= -fz/fl,rz=fx/fl;
var side=kind==='dive'?'R':kind==='running'?'L':null;
var from,to;
if(kind==='regular'){from={x:at.x+rx*1.6,z:at.z+rz*1.6};to={x:at.x+rx*0.5,z:at.z+rz*0.5};}
else if(kind==='dive'){from={x:at.x-rx*4.6,z:at.z-rz*4.6};to={x:at.x-rx*2.4,z:at.z-rz*2.4};}
else if(kind==='running'){from={x:at.x+rx*13,z:at.z+rz*13};to={x:at.x+rx*0.8,z:at.z+rz*0.8};}
else{var rr=Math.sqrt(at.x*at.x+at.z*at.z)||1;from={x:at.x-at.x/rr*3.2,z:at.z-at.z/rr*3.2};to={x:at.x-at.x/rr*0.6,z:at.z-at.z/rr*0.6};}
var run=Math.sqrt((to.x-from.x)*(to.x-from.x)+(to.z-from.z)*(to.z-from.z));
var ll=Math.sqrt((at.x-best.launch.pos.x)*(at.x-best.launch.pos.x)+(at.z-best.launch.pos.z)*(at.z-best.launch.pos.z))||1;
var pos={regular:'midwicket',dive:'cover',running:'deepMidwicket',boundary:'longOff'}[kind];
var label=Fi&&Fi.POSITIONS&&Fi.POSITIONS[pos]?Fi.POSITIONS[pos]().label:pos;
return{
toPlayer:true,kind:kind,side:side,difficulty:{regular:0.3,dive:0.62,running:0.5,boundary:0.55}[kind],pressure:0.2,
catching:num(rating,70),engine:'caught',demo:true,
fielder:{id:null,short:'YOU',name:'You',index:0,position:pos,label:label},
ball:{launch:best.launch,catchT:tC,catch:at,from:from,to:to,run:run,speed:18,apexY:best.hit.apex?best.hit.apex.y:at.y,
apexT:best.hit.apex?best.hit.apex.t:null,boundary:kind==='boundary',dive:kind==='dive',
dir:{x:(at.x-best.launch.pos.x)/ll,z:(at.z-best.launch.pos.z)/ll}}
};
}
CM.fakeChance=fakeChance;


function realChance(kind){
var fm=TC.Game&&TC.Game.fullMatch?TC.Game.fullMatch():null;
if(!fm|| !TC.FullMatch|| !TC.Sim)return null;
var copy=TC.FullMatch.restore(JSON.stringify(fm));
for(var n=0;n<60&&copy&& !copy.result;n++){
var res=TC.Sim.simUntil(copy,null,null,{catches:true,commentary:false});
if(!res.paused)break;
var c=res.ball.catchChance;
if(!kind||c.kind===kind)return c;
TC.Sim.applyCatchResult(copy,res.ball,null,{commentary:false});
}
return null;
}

CM.demo=function(o){
o=o||{};
var chance=o.chance||(o.fake?null:realChance(o.kind))||fakeChance(o.kind,o.rating);
if(o.guide)chance.demo=false;
var fm=TC.Game&&TC.Game.fullMatch?TC.Game.fullMatch():null,look=null;
if(fm&&chance.fielder&&chance.fielder.id!==null){
['A','B'].forEach(function(s){(fm.teams[s].players||[]).forEach(function(p){if(p.id===chance.fielder.id&&p.look)look=p.look;});});
}
var started=CM.play({chance:chance,guide: !!o.guide,world:o.world,look:look,auto:o.auto||null,restoreCamera:true,onDone:function(r){
CM.lastDemo=r;
if(window.console)console.log('[CatchMode.demo] '+chance.kind+' (difficulty '+chance.difficulty+', window ±'+r.windowMs+' ms): '+
(r.caught?'CAUGHT':'DROPPED')+' · '+r.quality+(r.great?' · great':'')+(r.rope?' · over the rope':''));
if(typeof o.onDone==='function')o.onDone(r);
}});
return{started:started,kind:chance.kind,difficulty:chance.difficulty,windowMs:windowFor(chance),real: !chance.demo,
catchT:chance.ball.catchT,where:chance.fielder?chance.fielder.label:null};
};
})(window.TC=window.TC||{});
