







































(function(TC){
'use strict';
var RM=TC.RunOutMode={};
var U=TC.Util,C=TC.Config;

var TUNING={
introS:0.55,
ringS:0.95,
ringGrow:92,

win:{pickup:185,take:150,dive:140,rateLo:0.74,rateHi:0.52,pressure:0.18,min:70,max:230},
perfect:{pickup:0.4,take:0.22,dive:0.25},
slope:{pickup:0.45,take:0.55,dive:0.55},
endS:1.6,
lateS:0.22,
meter:{sweepS:1.0,direct:0.075,relay:0.25,wildOver:0.36},





par:{chaser:0.28,receiver:[0.5,0.85],batter:[0.55,0.72],cap:0.97},
cmPerQ:1.1,
fine:0.4,
throwV:26,
relayS:0.16,
runV:6.4,
diveReach:3.1,

slow:{pickup:0.42,take:0.42,dive:0.5,frozen:0.03},
tv:{cut:0.25,check:0.75,hold:1.7,tapS:0.45},





tvLens:{dist:12,eyeY:0.7,lookYP:1.5,lookYL:0.95,out:0.2,inside:1.7,fovP:31,fov:13.5,


ed:20,eh:7.5,ex:1.25,lx:0.55,ez:1.2,ey:0.75,efov:12},
timeoutS:45
};

var LINES={
out:['Short of {his} ground. Short of excuses too.','Run out. {He} will be thinking about that one in the shower.',
'Gone. The bails had places to be.','Out. {His} bat arrived a moment after the news.'],
direct:['Direct hit. {He} would like that recorded somewhere permanent.','One stump to aim at. {He} used it.',
'Direct hit. The non-striker\'s end would like a word.','Straight down the stumps. {He} shrugs like it is routine.'],
notout:['In. By a whisker. The whisker is relieved.','Not out. {He} made {his} ground and then made a face.',
'Safe. The bowler studies the clouds.','In by a coat of paint.'],
wild:['Wild. The ball went on a little holiday.','Missed everything. The gloves, the stumps, the point.'],
fumble:['Fumbled. The ball had other plans.','The pickup did not happen. Neither did the run-out.'],
made:['{He} dived. {He} made it. {He} will tell you about it.','In. Full stretch. Grass stains earned.'],
short:['Dived. Landed. Short. The crease was not impressed.','Run out. The dive was lovely. The timing less so.'],
dropped:['The throw came. The gloves did not.'],
wrong:['Wrong end. The other batter was the story.','A lovely throw, to the wrong end.']
};

var S={active:false};
var SET={often:'all',autoDive:false,loaded:false};
var STORE_KEY='tonk.runout.v1';
var BURST_MS=420;
var MX=1;
var QA=null;

function clamp(v,a,b){return v<a?a:v>b?b:v;}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function now(){return U&&U.now?U.now():Date.now();}
function pick(list,salt){return list[Math.abs(Math.floor(salt))%list.length];}
function sfx(name,o){try{if(TC.Audio&&(!TC.Audio.has||TC.Audio.has(name)))TC.Audio.play(name,o);}catch(e){}}

function buzz(ms){try{if(TC.Input&&typeof TC.Input.vibrate==='function')TC.Input.vibrate(ms);}catch(e){}}
function report(e){try{if(TC.Game&&TC.Game.reportError)TC.Game.reportError(e,'runout');else if(window.console)console.error(e);}catch(e2){}}


function loadSet(){
if(SET.loaded)return;
SET.loaded=true;
try{
var raw=window.localStorage&&window.localStorage.getItem(STORE_KEY),o=raw?JSON.parse(raw):null;
if(o&&(o.often==='all'||o.often==='big'||o.often==='never'))SET.often=o.often;
if(o&&typeof o.autoDive==='boolean')SET.autoDive=o.autoDive;
}catch(e){}
}
function saveSet(){try{if(window.localStorage)window.localStorage.setItem(STORE_KEY,JSON.stringify({often:SET.often,autoDive:SET.autoDive}));}catch(e){}}
RM.often=function(){loadSet();return SET.often;};
RM.setOften=function(v){loadSet();if(v==='all'||v==='big'||v==='never'){SET.often=v;saveSet();}return SET.often;};
RM.autoDive=function(){loadSet();return SET.autoDive;};
RM.setAutoDive=function(on){loadSet();SET.autoDive= !!on;saveSet();return SET.autoDive;};


RM.wants=function(ch){
loadSet();
if(!ch|| !ch.role)return false;
if(ch.role==='batter'&&SET.autoDive)return false;
if(SET.often==='never')return false;
if(SET.often==='big')return num(ch.pressure,0)>=0.25;
return true;
};




function windowFor(ch,kind){
var W=TUNING.win,base=W[kind]||W.pickup;
var r=clamp(num(ch&&ch.rating,50),0,99),p=clamp(num(ch&&ch.pressure,0),0,1);

return clamp(base*(W.rateLo+W.rateHi*r/99)*(1-W.pressure*p)*clamp(num(ch&&ch.keepWin,1),0.7,1.45),W.min,W.max);
}

function ringQ(d,win,kind){
if(d===null||d===undefined|| !isFinite(d))return{q:0,grade:'none'};
var a=Math.abs(d),P=TUNING.perfect[kind]||0.4,k=TUNING.slope[kind]||0.45;


if(a<=win*P)return{q:1,qf:1+TUNING.fine*(1-a/(win*P)),grade:'perfect'};
if(a<=win)return{q:1-k*(a/win-P)/(1-P),qf:1-k*(a/win-P)/(1-P),grade:'good'};
return{q:0,grade:d<0?'early':'late'};
}

function meterAt(x){
var M=TUNING.meter;
if(x===null||x===undefined|| !isFinite(x))return{zone:'relay',q:0.3,off:null,late:true};
var off=Math.abs(x-0.5);
if(off<=M.direct)return{zone:'direct',q:1-0.1*off/M.direct,off:off};
if(off<=M.relay)return{zone:'relay',q:0.78-0.4*(off-M.direct)/(M.relay-M.direct),off:off};
return{zone:'wild',q:0,off:off};
}





function verdict(ch,inp){
var pS=clamp(num(ch.pSafe,0.5),0.05,0.95),P=TUNING.par,K=TUNING.cmPerQ,out={direct:false,wild:false,overthrows:0};
inp=inp||{};
if(ch.role==='batter'){
var dv=ringQ(inp.dive,windowFor(ch,'dive'),'dive');
var thrB=Math.min(P.cap,P.batter[0]+(1-pS)*P.batter[1]);
out.q=dv.q;out.par=thrB;out.quality=dv.grade==='none'?'none':dv.grade==='early'||dv.grade==='late'?dv.grade:'dive';
out.made=dv.q>=thrB;
out.margin= -((dv.qf||dv.q)-thrB)*K;
return finishV(out);
}
if(ch.role==='receiver'){
var tk=ringQ(inp.take,windowFor(ch,'take'),'take');
var q=tk.grade==='early'||tk.grade==='late'?0.18:tk.q;
var thrR=Math.min(P.cap,P.receiver[0]+P.receiver[1]*pS);
out.q=q;out.par=thrR;out.quality=tk.grade==='none'?'miss':tk.grade==='early'||tk.grade==='late'?'juggle':'take';
out.made=q<thrR;
out.margin=((tk.qf&&q===tk.q?tk.qf:q)-thrR)*K;
return finishV(out);
}

var pk=ringQ(inp.pickup,windowFor(ch,'pickup'),'pickup');
if(pk.q<=0){out.made=true;out.q=0;out.par=pS+P.chaser;out.margin= -1.2;out.quality='fumble';return finishV(out);}
var mt=meterAt(inp.meter);
if(mt.zone==='wild'){
out.made=true;out.q=0;out.par=pS+P.chaser;out.wild=true;out.quality='wild';
out.overthrows=mt.off>TUNING.meter.wildOver?1:0;
out.margin= -1.5;
return finishV(out);
}
var right= !inp.end||inp.end===ch.toEnd;
var qq=(0.3*pk.q+0.7*mt.q)*(right?1:0.45),qqf=(0.3*(pk.qf||pk.q)+0.7*mt.q)*(right?1:0.45);
var thrC=Math.min(P.cap,pS+P.chaser);
out.q=qq;out.par=thrC;out.direct=mt.zone==='direct';out.quality=mt.zone+(right?'':'_wrong');

out.made= !right||qq<thrC;
out.margin=right?(qqf-thrC)*K:Math.min(-0.6,(qq-thrC)*K-0.6);
return finishV(out);
}
function finishV(o){
o.margin=Math.round(clamp(o.margin,-2.5,2.5)*100)/100;

if(!o.made&&o.margin<0.01)o.margin=0.01;
if(o.made&&o.margin> -0.01)o.margin= -0.01;
return o;
}


var UIX=null;
function el(tag,cls,parent,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;if(parent)parent.appendChild(e);return e;}
function buildUI(){
if(UIX||typeof document==='undefined')return UIX;
var host=document.getElementById('app')||document.body;
var root=el('div','tro',host);
root.setAttribute('aria-live','polite');
var X={root:root};
X.touch=el('div','tro-touch',root);

X.ring=el('div','tro-ring',root);
X.ringSc=el('div','tro-ring-sc',X.ring);el('div','tro-ring-core',X.ringSc);
X.ringOut=el('div','tro-ring-sc',X.ring);el('div','tro-ring-outer',X.ringOut);

X.tag=el('div','tro-tag',root);
var ti=el('div','tro-tag-in',X.tag);
X.tagK=el('span','tro-tag-k',ti,'RUN OUT CHANCE!');
X.tagSub=el('span','tro-tag-sub',ti,'');
X.tagRun=el('span','tro-tag-run',X.tagSub,'');X.tagWho=el('span','tro-tag-who tc-name',X.tagSub,'');X.tagEnd=el('span','tro-tag-end',X.tagSub,'');

X.skip=el('button','tro-skip',root,'SKIP \u203a');
X.skip.type='button';

X.ends=el('div','tro-ends',root);
X.end={};
['L','R'].forEach(function(k){
var b=el('button','tro-end tro-end--'+k,X.ends);
b.type='button';
var t=el('span','tro-end-t',b,''),n=el('span','tro-end-n tc-name',b,''),d=el('span','tro-end-d',b,''),f=el('span','tro-end-f',b,'FURTHER OUT');
X.end[k]={b:b,t:t,n:n,d:d,f:f,key:null};
});

X.meter=el('div','tro-meter',root);
var mtk=el('div','tro-meter-track',X.meter);
X.mWildL=el('i','tro-meter-seg tro-meter-wild',mtk);X.mRelay=el('i','tro-meter-seg tro-meter-relay',mtk);
X.mDirect=el('i','tro-meter-seg tro-meter-direct',mtk);
X.mRun=el('div','tro-meter-run',mtk);el('i','tro-meter-needle',X.mRun);
var ml=el('div','tro-meter-lbl',X.meter);
el('b','tro-meter-l1',ml,'GOLD: DIRECT HIT');el('span','tro-meter-l2',ml,'LIME: TO THE GLOVES');

X.prompt=el('div','tro-prompt',root);
var pi=el('div','tro-prompt-in',X.prompt);
X.promptK=el('span','tro-prompt-k',pi,'');X.promptT=el('b','tro-prompt-t',pi,'');

if(TC.TimingRead){X.promptR=TC.TimingRead.chip(null);pi.insertBefore(X.promptR,X.promptK);}

X.tv=el('div','tro-tv',root);
var tvi=el('div','tro-tv-in',X.tv);
X.tvK=el('span','tro-tv-k',tvi,'TV UMPIRE');X.tvC=el('span','tro-tv-c',tvi,'CHECKING');
X.res=el('div','tro-result',root);
X.banner=el('div','tro-banner',X.res);X.bannerT=el('b','tro-banner-t',X.banner,'');
X.margin=el('div','tro-margin',X.res,'');X.sub=el('div','tro-sub',X.res,'');

function down(ev){
if(!S.active)return;
if(ev.target===X.skip||(X.skip.contains&&X.skip.contains(ev.target)))return;
var endKey=null;
['L','R'].forEach(function(k){if(X.end[k].b===ev.target||X.end[k].b.contains(ev.target))endKey=X.end[k].key;});
try{if(ev.cancelable)ev.preventDefault();}catch(e){}
onTap(U&&U.eventTime?U.eventTime(ev):now(),endKey,ev.clientX);
}
X.touch.addEventListener('pointerdown',down,{passive:false});
X.ends.addEventListener('pointerdown',down,{passive:false});
X.skip.addEventListener('click',function(ev){try{ev.preventDefault();}catch(e){}if(S.active)skipNow();});
X.touch.addEventListener('contextmenu',function(ev){ev.preventDefault();});
window.addEventListener('keydown',function(ev){
if(!S.active)return;
var k=ev.key;
if(k===' '||k==='Enter'){ev.preventDefault();onTap(now(),null,null,true);}
else if(k==='ArrowLeft'||k==='ArrowRight'){ev.preventDefault();var side=k==='ArrowLeft'?'L':'R';onTap(now(),S.step==='ends'?X.end[side].key:null,null,true);}
});
UIX=X;
return X;
}
function show(e,on){if(e)e.classList.toggle('is-on',!!on);}

function fitLine(e,minPx){
if(!e|| !e.parentNode||typeof getComputedStyle!=='function')return;
e.style.fontSize='';
var card=e.parentNode,cs=getComputedStyle(card);
var avail=card.clientWidth-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0);
var w=Math.max(e.scrollWidth||0,e.getBoundingClientRect().width),f=parseFloat(getComputedStyle(e).fontSize)||16;
if(avail>0&&w>avail)e.style.fontSize=Math.max(minPx,Math.floor(f*avail/w*10)/10)+'px';
}
function setPrompt(t,k,tone,read){
var X=UIX;if(!X)return;
X.promptT.textContent=t||'';X.promptK.textContent=k||'';
X.promptK.classList.toggle('is-empty',!k);
if(X.promptR)TC.TimingRead.chip(read||null,X.promptR);
X.prompt.setAttribute('data-tone',tone||'');
show(X.prompt,!!t);
}
var _tfq=[],_tfPending=false;
function tf(e,s){_tfq.push(e,s);if(_tfPending)return;_tfPending=true;Promise.resolve().then(flushTf);}
function flushTf(){_tfPending=false;for(var i=0;i<_tfq.length;i+=2)_tfq[i].style.transform=_tfq[i+1];_tfq.length=0;}
function setVis(e,on){var v=on?'visible':'hidden';if(e.__v!==v){e.__v=v;e.style.visibility=v;}}


function isPaused(){
if(S.userPaused)return true;
try{if(TC.Game&&typeof TC.Game.isPaused==='function'&&TC.Game.isPaused())return true;}catch(e){}
return typeof document!=='undefined'&& !!document.hidden;
}
var _pv=null;
function toScreen(x,y,z){
var W=S.W,cam=W&&W.camera;
if(!cam||typeof THREE==='undefined')return null;
if(!_pv)_pv=new THREE.Vector3();
cam.updateMatrixWorld();
_pv.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);
var depth= -_pv.z;
if(depth<=0.05)return null;
_pv.set(x,y,z).project(cam);
var e=W.renderer&&W.renderer.domElement;
var rect=e&&e.getBoundingClientRect?e.getBoundingClientRect():{left:0,top:0,width:window.innerWidth,height:window.innerHeight};
var ppm=(rect.height/2)/(Math.tan((cam.fov||50)*Math.PI/360)*depth);
return{x:rect.left+(_pv.x+1)/2*rect.width,y:rect.top+(1-_pv.y)/2*rect.height,ppm:ppm};
}
var P=C&&C.PITCH?C.PITCH:{STRIKER_STUMPS_Z:10.06,BOWLER_STUMPS_Z: -10.06,STRIKER_CREASE_Z:8.84,BOWLER_CREASE_Z: -8.84};
var LANE_X={striker:1.25,bowler: -1.6};
function endZ(end){return end==='striker'?P.STRIKER_STUMPS_Z:P.BOWLER_STUMPS_Z;}
function creaseZ(end){return end==='striker'?P.STRIKER_CREASE_Z:P.BOWLER_CREASE_Z;}
function dirZ(end){return end==='striker'?1: -1;}
function wx(x){return MX*x;}

function batterAt(end,d){return{x:wx(LANE_X[end]),z:creaseZ(end)-dirZ(end)*d};}

function findChar(id,role,look){
var W=S.W;
if(id!==null&&id!==undefined&&W&&typeof W.getCharacterFor==='function'){
try{var c=W.getCharacterFor(id);if(c)return{c:c,temp:false};}catch(e){report(e);}
}
if(!TC.Characters|| !W|| !W.scene)return null;
try{

var tmp=(typeof W.standIn==='function'&&W.standIn(id,role))||TC.Characters.create(look||null,{role:role,quality:'low'});
W.scene.add(tmp.root);
return{c:tmp,temp:true};
}catch(e2){report(e2);return null;}
}
function cast(key,id,role,look){
var f=findChar(id,role,look);
if(!f)return null;
var c=f.c;
S.cast.push({key:key,c:c,temp:f.temp,want:c.wantVisible,vis:c.root.visible,pos:c.root.position.clone()});
c.wantVisible=true;c.root.visible=true;
try{c.stopMoving();}catch(e){}
return c;
}
function play(c,name,o){if(!c)return;try{c.play(name,o||{fade:0.12});}catch(e){report(e);}}
function place(c,p,faceX,faceZ){if(!c)return;c.root.position.set(p.x,0,p.z);if(faceX!==undefined)try{c.faceTowards(faceX,faceZ,true);}catch(e){}}
function ballAt(x,y,z){var b=S.W&&S.W.ball;if(!b)return;try{b.setVisible(true);b.setPosition(x,y,z);}catch(e){}}
function ballOff(){var b=S.W&&S.W.ball;if(b)try{b.setVisible(false);}catch(e){}}
function stumpsOf(end){var st=S.W&&S.W.stadium&&S.W.stadium.stumps;return st?(end==='striker'?st.striker:st.bowler):null;}


var GLOVES_P=0.26;
function breakStumps(end,from,power,gloves){
var sw=stumpsOf(end),sz=endZ(end);
if(gloves)power=GLOVES_P;
if(!sw||typeof THREE==='undefined'){sfx('stumps');return;}
var dir=new THREE.Vector3(from?0-from.x:0,0,from?sz-from.z: -dirZ(end));
if(dir.lengthSq()<1e-6)dir.set(0,0,-dirZ(end));
dir.normalize();
try{sw.shatter(dir,power,{hitX:0});if(!gloves&&TC.FX&&TC.FX.stumpsHit)TC.FX.stumpsHit({x:0,y:0.5,z:sz},dir);}catch(e){report(e);}
S.broke=S.broke||[];
S.broke.push(sw);
sfx('stumps',{intensity:clamp(power,0.4,1)});
}
function camShot(eye,pts){
var W=S.W;
S.camPts=pts;
clearLens(eye,pts&&pts[0]);
if(W&&W.director&&typeof W.director.setMode==='function'){
try{W.director.setMode('catch',{eye:eye,points:function(){return S.camPts;},extra:function(){return S.camExtra||[];}},0);return;}catch(e){report(e);}
}
if(W&&W.camera){W.camera.position.set(eye.x,eye.y,eye.z);var p=pts[0];W.camera.lookAt(p.x,p.y,p.z);}
}


RM.play=function(o){
o=o||{};
if(S.active)finish(true);
var ch=o.chance,done=typeof o.onDone==='function'?o.onDone:null;
var W=o.world||null;
if(!W&&TC.Game&&typeof TC.Game.world==='function'){try{W=TC.Game.world();}catch(e){report(e);W=null;}}
var ok= !!(ch&&ch.role&&W&&W.camera&&typeof THREE!=='undefined'&&typeof document!=='undefined');
if(!ok){
if(done)setTimeout(function(){done({made:null,role:ch?ch.role:null,quality:'auto',auto:true});},0);
return false;
}
MX=o.mirror=== -1||o.mirror===1?o.mirror:(W.mirror=== -1? -1:1);
try{start(ch,W,done,o);}catch(e){
report(e);
cleanup();
if(done)setTimeout(function(){done({made:null,role:ch.role,quality:'auto',auto:true});},0);
return false;
}
return true;
};

function autoFor(ch,a){
if(a!==true)return a||null;

var made=ch.engine==='made';
if(ch.role==='batter')return made?'dive':'late';
if(ch.role==='receiver')return made?'juggle':'take';
return made?'wild':'direct';
}

function start(ch,W,done,o){
var T=TUNING,sc=ch.scene||{};
var hb=hudBottom();


try{if(TC.Broadcast&&typeof TC.Broadcast.clearForDelivery==='function')TC.Broadcast.clearForDelivery(true);}catch(eB){}


try{if(TC.UI&&typeof TC.UI.clearForDelivery==='function')TC.UI.clearForDelivery(true);}catch(eU){}
buildUI();
var qa=QA;QA=null;
var oa=o.auto!==null&&o.auto!==undefined?o.auto:qa;
S={active:true,ch:ch,W:W,onDone:done,look:o.look||null,auto:autoFor(ch,oa),engineAuto:oa===true,
restoreCam: !!o.restoreCamera,mt:0,lastReal:now(),rate:1,step:'intro',cast:[],broke:null,
inp:{},v:null,salt:Math.floor(num(ch.deficit,0.3)*997+num(ch.n,0)*31+(ch.at?ch.at.deliveries:0)*7),
lastTap:0,userPaused:false,held:false,camPts:null,camExtra:null,endsUp:false,meterX:null};
try{if(TC.Game&&typeof TC.Game.lastUserSkip==='function')S.lastTap=TC.Game.lastUserSkip()||0;}catch(e){S.lastTap=0;}
S.prevCam=W.director?{mode:W.director.mode,opts:W.director.opts}:null;
S.role=ch.role;
S.guide=guideFor(ch,S.auto);

S.coach=null;
if(ch.role==='receiver'&&ch.me&&ch.me.index=== -1&& !S.auto&&TC.Keeper&&typeof TC.Keeper.coach==='function'){try{S.coach=TC.Keeper.coach('runout');}catch(eK){S.coach=null;}}
S.toEnd=ch.toEnd==='bowler'?'bowler':'striker';
S.other=S.toEnd==='striker'?'bowler':'striker';

S.bat=cast('bat',ch.batter?ch.batter.id:null,'batter',ch.role==='batter'?S.look:null);
S.par=cast('par',ch.partner?ch.partner.id:null,'batter',null);

var cp=sc.collectPos||{x:22,z:4};
S.gather={x:wx(cp.x),z:cp.z};
S.thrFrom=sc.throw&&sc.throw.from?{x:wx(sc.throw.from.x),y:num(sc.throw.from.y,1.9),z:sc.throw.from.z}:{x:S.gather.x,y:1.9,z:S.gather.z};
S.win=windowFor(ch,ch.role==='batter'?'dive':ch.role==='receiver'?'take':'pickup');
if(ch.role==='chaser')startChaser(ch);
else if(ch.role==='receiver')startReceiver(ch);
else startBatter(ch);
UIX.root.classList.add('is-open');
UIX.root.setAttribute('data-role',ch.role);
document.body.classList.add('tro-on');
hudBand(hb);
S.bandKey='intro';
var tl=tagLine(ch);
UIX.tagRun.textContent=tl[0];UIX.tagWho.textContent=tl[1];UIX.tagEnd.textContent=tl[2];
show(UIX.tag,true);
show(UIX.skip,true);
show(UIX.ends,false);show(UIX.meter,false);show(UIX.tv,false);show(UIX.res,false);
setVis(UIX.ring,false);
setPrompt(introText(),introKicker(),'');

if(FB())FB().mount(UIX.root,{down:function(x,y,t2){if(S.active&& !isPaused())onTap(t2,null,null,true);}});
UIX.root.classList.toggle('is-teach',!!S.guide&& !whole());
drawButton();
sfx('crowd_ooh',{intensity:0.55});
S.raf=requestAnimationFrame(tick);
}


function hudBottom(){
var bottom=0;
if(typeof document==='undefined'||typeof document.querySelectorAll!=='function')return 0;
try{
var list=document.querySelectorAll('.tc-hud > *'),H=window.innerHeight||0;
for(var i=0;i<list.length;i++){
var r=list[i].getBoundingClientRect(),cs=typeof getComputedStyle==='function'?getComputedStyle(list[i]):null;
if(cs&&(cs.display==='none'||cs.visibility==='hidden'))continue;
if(r.height>0&&r.width>0&&r.bottom>0&&r.bottom<H*0.45)bottom=Math.max(bottom,r.bottom);
}
}catch(e){bottom=0;}
return bottom;
}

function hudBand(bottom){
var X=UIX;
if(!X)return;
var v=bottom>0?Math.ceil(bottom+4)+'px':'';
if(X.root.__top===v||typeof X.root.style.setProperty!=='function')return;
X.root.__top=v;
if(v)X.root.style.setProperty('--tro-top',v);else X.root.style.removeProperty('--tro-top');
}

function tagLine(ch){
var n=(ch.n|0)+1,who=ch.batter&&ch.batter.short?ch.batter.short:'';
var run=n===1?'A QUICK SINGLE':n===2?'BACK FOR TWO':'BACK FOR THREE';
if(ch.role==='batter')return[run+'\u00a0· ','','YOU ARE RUNNING'];
if(ch.role==='receiver')return[run+'\u00a0· ','','THE THROW IS COMING'];
return who?[run+'\u00a0· ',String(who).toUpperCase(),' IS RUNNING']:[run+'\u00a0· ','','THEY ARE RUNNING'];
}
function introText(){return S.role==='batter'?'GET READY':S.role==='receiver'?'GLOVES READY':'ATTACK THE BALL';}
function introKicker(){return S.coach?S.coach:S.role==='batter'?'PRESS AS IT MEETS THE LINE':'PRESS AS THE RING CLOSES';}


function startChaser(ch){
var fc=cast('me',ch.me?ch.me.id:null,'fielder',S.look);
S.me=fc;

var gx=S.gather.x,gz=S.gather.z,dl=Math.sqrt(gx*gx+gz*gz)||1;
S.runFrom={x:gx+gx/dl*2.6,z:gz+gz/dl*2.6};
place(fc,S.runFrom,gx,gz);
play(fc,'run',{loop:true,fade:0,speed:1.1});
if(fc){try{fc.setHeldBall(false);}catch(e){}}
S.ballFrom={x:gx-gx/dl*3.2,z:gz-gz/dl*3.2};
S.mtPick=TUNING.introS+TUNING.ringS;

S.dRisk=9;S.dPar=6.5;
batPose(S.bat,S.toEnd,S.dRisk,true);
batPose(S.par,S.other,S.dPar,true);

S.eyePick={x:gx+gx/dl*6.2,y:2.3,z:gz+gz/dl*6.2};
S.camExtra=[];
camShot(S.eyePick,[{x:gx,y:0.3,z:gz},{x:S.runFrom.x,y:1.2,z:S.runFrom.z}]);
stepAside([S.runFrom,S.gather],[fc,S.bat,S.par]);
}

function startReceiver(ch){
var fc=cast('me',ch.me?ch.me.id:null,ch.me&&ch.me.index=== -1?'keeper':'bowler',S.look);
S.me=fc;
var sz=endZ(S.toEnd),d=dirZ(S.toEnd);
S.glove={x:wx(S.toEnd==='striker'?0.35: -0.1),z:sz-d*0.75};
place(fc,S.glove,S.thrFrom.x,S.thrFrom.z);
play(fc,ch.me&&ch.me.index=== -1?'keeper_crouch':'field_ready',{fade:0});
S.thrower=cast('thr',ch.thrower?ch.thrower.id:null,'fielder',null);
place(S.thrower,{x:S.thrFrom.x,z:S.thrFrom.z},0,sz);
play(S.thrower,'throw',{fade:0});
S.mtTake=TUNING.introS+TUNING.ringS;


var vT=TUNING.runV*TUNING.slow.take*S.mtTake;
S.dRisk=TAKE_D+vT;S.dPar=1.2+vT;
batPose(S.bat,S.toEnd,S.dRisk,true);
batPose(S.par,S.other,S.dPar,true);


var lxT=wx(LANE_X[S.toEnd]),sideT=lxT>=0?1: -1;
S.eyeTake={x:lxT+sideT*1.2,y:2.4,z:sz+d*5};
camShot(S.eyeTake,[{x:S.glove.x,y:0.9,z:S.glove.z},{x:wx(LANE_X[S.toEnd]),y:1,z:creaseZ(S.toEnd)-d*3}]);
stepAside([S.glove],[fc,S.bat,S.par,S.thrower]);
}

function startBatter(ch){
S.me=S.bat;
S.thrower=ch.thrower?cast('thr',ch.thrower.id,'fielder',null):null;
S.rcv=ch.receiver?cast('rcv',ch.receiver.id,ch.receiver.index=== -1?'keeper':'bowler',null):null;
var sz=endZ(S.toEnd),d=dirZ(S.toEnd);
S.glove={x:wx(S.toEnd==='striker'?0.35: -0.1),z:sz-d*0.75};
if(S.rcv&& !ch.direct){place(S.rcv,S.glove,S.thrFrom.x,S.thrFrom.z);play(S.rcv,'field_ready',{fade:0});}
if(S.thrower){place(S.thrower,{x:S.thrFrom.x,z:S.thrFrom.z},0,sz);play(S.thrower,'throw',{fade:0});}
S.mtDive=TUNING.introS+TUNING.ringS;


var vD=TUNING.runV*TUNING.slow.dive*S.mtDive;
S.dRisk=reachOf(S.bat)+vD;S.dPar=1.6+vD*0.9;
batPose(S.bat,S.toEnd,S.dRisk,true);
batPose(S.par,S.other,S.dPar,true);


var cz=creaseZ(S.toEnd),lx=wx(LANE_X[S.toEnd]),side=lx>=0?1: -1;
S.eyeDive={x:lx+side*1.6,y:2.3,z:sz+d*5.5};
camShot(S.eyeDive,[{x:lx,y:0.2,z:cz},{x:lx,y:1.1,z:cz-d*(TUNING.diveReach+0.8)}]);
stepAside([batterAt(S.toEnd,4),batterAt(S.toEnd,0)],[S.bat,S.par,S.thrower,S.rcv]);
}





var DIVE_M=1.4,DIVE_T=0.34,TAKE_D=3.4,TAKE_LATE0=0.12;
var BAILS_HOLD=0.1;


function diveClip(){return TC.Characters&&TC.Characters.CLIPS&&TC.Characters.CLIPS.bat_dive?'bat_dive':'dive';}


function dive(c){
if(!c)return;
var r=c.root&&c.root.rotation;
if(r&&(r.x||r.z)){r.x=0;r.z=0;}
play(c,diveClip(),{fade:0.06});
}
function reachOf(c){var h=c&&c.appearance&& +c.appearance.height;return TUNING.diveReach*(h>0.5&&h<1.5?h:1);}




var CRR=TC.Crease?TC.Crease.RUN:{PAD:0.03,RUN_LEAD:1.0,DIVE_AT:0.4},DIVE_AT=CRR.DIVE_AT;
function aim(m){return TC.Crease?TC.Crease.aim(m):m;}
function leadOf(c){return reachOf(c)/TUNING.diveReach*CRR.RUN_LEAD;}
function approach(d0,bat,T,canDive,reach,lead){
var dive=canDive!==false&&Math.abs(bat)<DIVE_M,end=dive?bat+(reach>0?reach:TUNING.diveReach):bat+(bat>0&&lead>0?lead:0);
var tRun=dive?Math.max(0.05,T-DIVE_AT):Math.max(0.05,T);
return{dive:dive?Math.max(0,T-DIVE_AT):null,
at:function(k){var u=clamp(k/tRun,0,1);return d0+(end-d0)*u;}};
}

function batPose(c,end,d,instant){
if(!c)return;
var p=batterAt(end,d);
c.root.position.set(p.x,0,p.z);
try{c.faceTowards(p.x,p.z+dirZ(end)*5,!!instant);}catch(e){}
if(d>0.05)play(c,'bat_run',{loop:true,fade:instant?0:0.12,speed:1.05});
}

function stepAside(pts,keep){
var list=S.W&&S.W.fielders;
if(!list)return;
var out=[];
for(var i=0;i<list.length;i++){
var c=list[i]&&list[i].ch;
if(!c|| !c.root||keep.indexOf(c)>=0)continue;
var near=false;
for(var k=0;k<pts.length&& !near;k++){var dx=c.root.position.x-pts[k].x,dz=c.root.position.z-pts[k].z;if(dx*dx+dz*dz<6.25)near=true;}
if(!near)continue;
out.push({ch:c,want:c.wantVisible,vis:c.root.visible});
c.wantVisible=false;c.root.visible=false;
}
S.aside=(S.aside||[]).concat(out);
}


var LENS_M=3.5,LENS_FAR_M=6.5,LENS_DEG=40;
function clearLens(eye,look){
var sc=S.W&&S.W.scene;
if(!sc|| !sc.children|| !eye)return;
var keep=(S.cast||[]).map(function(k){return k.c;});
var lx=look?look.x-eye.x:0,lz=look?look.z-eye.z:0,ll=Math.sqrt(lx*lx+lz*lz),cosMax=Math.cos(LENS_DEG*Math.PI/180);
S.aside=S.aside||[];
for(var i=0;i<sc.children.length;i++){
var o=sc.children[i],c=o&&o.userData?o.userData.character:null;
if(!c|| !c.root|| !c.root.visible||keep.indexOf(c)>=0)continue;
var dx=c.root.position.x-eye.x,dz=c.root.position.z-eye.z,d2=dx*dx+dz*dz;
var near=d2<=LENS_M*LENS_M;
var inFront= !near&&ll>0.1&&d2<=LENS_FAR_M*LENS_FAR_M&&(dx*lx+dz*lz)/(Math.sqrt(d2)*ll)>=cosMax;
if(!near&& !inFront)continue;
S.aside.push({ch:c,want:c.wantVisible,vis:c.root.visible});
c.wantVisible=false;c.root.visible=false;
}
}








var HOLD={endsAt:0.25,pulseS:3,words:'PRESS HERE',kick:{pickup:'PRESS AS THE RING CLOSES',take:'PRESS AS THE RING CLOSES',meter:'PRESS ON THE GOLD',dive:'PRESS AS IT MEETS THE LINE'}};

function guideFor(ch,auto){
var F=FB(),CM=TC.CatchMode,id=ch.role==='batter'?'crease':'runout';
if(auto||ch.demo|| !F|| !F.seen|| !CM||typeof CM.guideRate!=='function'||F.seen(id))return null;
return{id:id};
}

function holdPoint(){
if(!S.guide||S.res)return null;
if(S.step==='pickup')return S.mtPick;
if(S.step==='ends')return S.endsUntil-TUNING.endS+HOLD.endsAt;
if(S.step==='meter')return S.meterT0+0.5*TUNING.meter.sweepS;
return S.step==='take'?S.mtTake:S.step==='dive'?S.mtDive:null;
}

function goodPress(mt){
if(S.step==='meter')return S.meterX!==null&&Math.abs(S.meterX-0.5)<=TUNING.meter.direct;
var at=S.step==='pickup'?S.mtPick:S.step==='take'?S.mtTake:S.step==='dive'?S.mtDive:null;
return at===null||ringQ((mt-at)*1000,S.win,S.step).q>0;
}
function holdDraw(t){
var F=FB(),FF=TC.FirstFive,pulse='h'+Math.floor(Math.max(0,t-S.guideHeld.at)/(HOLD.pulseS*1000));
if(S.step==='ends'){
var red=UIX.end.L.key===S.toEnd?UIX.end.L:UIX.end.R;
if(FF&&FF.point)FF.point(red.b,{side:'above',round:false,pulse:pulse});
}else if(F&& !whole())F.point(pulse);
}
function holdOff(){
var FF=TC.FirstFive;
try{if(FF&&FF.pointOn&&FF.pointOn())FF.unpoint();}catch(e){}
}

RM.worldRate=function(){return S.active&&S.guide&&typeof S.clk==='number'?S.clk:1;};


function tick(){
if(!S.active)return;
S.raf=requestAnimationFrame(tick);
var t=now(),dt=Math.min(0.05,Math.max(0,(t-S.lastReal)/1000))*qaScale();
S.lastReal=t;
var paused=isPaused();
if(UIX)UIX.root.classList.toggle('is-paused',paused);
var bk=S.step+(S.tvStep?'+tv':'')+(S.res?'+res':'');
if(bk!==S.bandKey){S.bandKey=bk;hudBand(hudBottom());}
S.clk=1;
if(paused||S.held){if(paused&&S.guideHeld)holdOff();return;}
var hp=holdPoint();
if(hp!==null){
S.clk=TC.CatchMode.guideRate(hp-S.mt,dt);
if(S.clk<=0){
if(!S.guideHeld){S.guideHeld={at:t};if(S.step!=='ends')setPrompt(HOLD.words,HOLD.kick[S.step],'go');}
try{holdDraw(t);}catch(eH){report(eH);}
return;
}
dt*=S.clk;
}
if(S.guideHeld){S.guideHeld=null;holdOff();}
S.mt+=dt;
try{step(dt);}catch(e){report(e);finish(false);}
}
function mtAt(t){return S.mt+(num(t,S.lastReal)-S.lastReal)/1000*qaScale()*(typeof S.clk==='number'?S.clk:1);}

function qaScale(){try{var k=TC.Game&&TC.Game.debugScale? +TC.Game.debugScale():1;return k>0&&k<1?k:1;}catch(e){return 1;}}
function step(dt){
var T=TUNING;
if(S.auto)autoInput();
if(S.mt>T.timeoutS){finish(false);return;}
if(S.role==='chaser')stepChaser(dt);
else if(S.role==='receiver')stepReceiver(dt);
else stepBatter(dt);
if(!S.active)return;
stepTV();
drawRing();
if(S.active)drawButton();
if(!S.active)return;

for(var i=0;i<S.cast.length;i++)if(S.cast[i].temp){try{S.cast[i].c.update(dt*S.rate);}catch(e){}}
}


function stepChaser(dt){
var T=TUNING,mt=S.mt;
if(S.step==='intro'&&mt>=T.introS){S.step='pickup';setPrompt('WAIT FOR IT','PRESS AS THE RING CLOSES','');}
if(S.step==='intro'||S.step==='pickup'){

var k=clamp(mt/S.mtPick,0,1),fc=S.me;
if(fc)fc.root.position.set(S.runFrom.x+(S.gather.x-S.runFrom.x)*k*0.92,0,S.runFrom.z+(S.gather.z-S.runFrom.z)*k*0.92);
ballAt(S.ballFrom.x+(S.gather.x-S.ballFrom.x)*k,0.04,S.ballFrom.z+(S.gather.z-S.ballFrom.z)*k);
S.ringAt={x:S.gather.x,y:0.1,z:S.gather.z};
creep(dt,T.slow.pickup);
if(!S.pickupAnim&&mt>=S.mtPick-0.28){S.pickupAnim=true;play(S.me,'pickup',{fade:0.08});}
if(S.step==='pickup'&&S.inp.pickup===undefined&&mt>S.mtPick+S.win/1000+T.lateS)tapPickup(null);
return;
}
if(S.step==='ends'){
creep(dt,T.slow.frozen);
if(mt>=S.endsUntil)chooseEnd(S.toEnd);
return;
}
if(S.step==='meter'){
creep(dt,T.slow.frozen);
var x=clamp((mt-S.meterT0)/T.meter.sweepS,0,1);
S.meterX=x;
tf(UIX.mRun,'translateX('+(x*100).toFixed(2)+'%)');
if(x>=1)release(null);
return;
}
if(S.step==='flight'){stepFlight(dt);return;}
}

function creep(dt,rate){
var v=TUNING.runV*rate*dt;
if(S.bat&&S.dRisk>0.05){S.dRisk=Math.max(0.05,S.dRisk-v);var p=batterAt(S.toEnd,S.dRisk);S.bat.root.position.set(p.x,0,p.z);}
if(S.par&&S.dPar>0.05){S.dPar=Math.max(0.05,S.dPar-v);var q=batterAt(S.other,S.dPar);S.par.root.position.set(q.x,0,q.z);}
}
function tapPickup(d){
S.inp.pickup=d;
var rq=ringQ(d,S.win,'pickup');
S.ringState=rq.q>0?'hit':'miss';
S.ringUntil=S.mt+0.35;
if(rq.q<=0){

play(S.me,'dejected',{fade:0.15});
sfx('crowd_groan',{intensity:0.5});
S.v=verdict(S.ch,S.inp);

setPrompt('FUMBLED','','bad',d!==null&&d!==undefined&&TC.TimingRead?TC.TimingRead.read(d,-S.win,S.win):null);
S.squirt={t0:S.mt,from:{x:S.gather.x,z:S.gather.z}};
S.step='flight';S.flight=null;S.tvAt=S.mt+0.9;S.tvSkip=true;
return;
}
sfx('ui_tap',{volume:0.6});
buzz(12);
if(S.me){try{S.me.setHeldBall(true);}catch(e){}}
ballOff();

S.step='ends';S.endsUntil=S.mt+TUNING.endS;
showEnds();
}
function showEnds(){
var X=UIX;

var a=toScreen(0,0.5,endZ('striker')),b=toScreen(0,0.5,endZ('bowler'));
var strikerLeft=a&&b?a.x<=b.x:MX>0;
var map=strikerLeft?{L:'striker',R:'bowler'}:{L:'bowler',R:'striker'};
var dRiskEnd=S.dRisk,dOther=S.dPar;
['L','R'].forEach(function(k){
var end=map[k],e=X.end[k],risk=end===S.toEnd,d=risk?dRiskEnd:dOther;
var who=risk?(S.ch.batter&&S.ch.batter.short):(S.ch.partner&&S.ch.partner.short);
e.key=end;
e.t.textContent=(k==='L'?'\u25c0 ':'')+(end==='striker'?"STRIKER'S END":"BOWLER'S END")+(k==='R'?' \u25b6':'');
e.n.textContent=who?String(who).toUpperCase():'';
e.d.textContent=d.toFixed(1)+' M TO GO';
e.b.classList.toggle('is-danger',risk);
});
show(X.ends,true);
['L','R'].forEach(function(k){fitLine(X.end[k].t,10);fitLine(X.end[k].n,13);});
setPrompt('PICK AN END','THE RED ONE IS FURTHER OUT','go');

var gx=S.gather.x,gz=S.gather.z,dl=Math.sqrt(gx*gx+gz*gz)||1;
camShot({x:gx+gx/dl*8.5,y:5.2,z:gz+gz/dl*8.5},[{x:0,y:0.7,z:endZ('striker')},{x:0,y:0.7,z:endZ('bowler')},{x:gx,y:1.3,z:gz}]);
}
function chooseEnd(end){
if(S.step!=='ends')return;
S.inp.end=end;
show(UIX.ends,false);
if(S.me){try{S.me.faceTowards(0,endZ(end),true);}catch(e){}}
S.step='meter';S.meterT0=S.mt;

var gx=S.gather.x,gz=S.gather.z,tz=endZ(end),ux=gx,uz=gz-tz,ul=Math.sqrt(ux*ux+uz*uz)||1;
camShot({x:gx+ux/ul*4.2,y:2.6,z:gz+uz/ul*4.2},[{x:0,y:0.6,z:tz},{x:gx,y:1.4,z:gz}]);
show(UIX.meter,true);
var M=TUNING.meter;
UIX.mDirect.style.left=((0.5-M.direct)*100)+'%';UIX.mDirect.style.width=(M.direct*200)+'%';
UIX.mRelay.style.left=((0.5-M.relay)*100)+'%';UIX.mRelay.style.width=(M.relay*200)+'%';
UIX.mWildL.style.left='0%';UIX.mWildL.style.width='100%';
tf(UIX.mRun,'translateX(0%)');
setPrompt('RELEASE!','PRESS ON THE GOLD','go');
sfx('ui_tap',{volume:0.4});
}
function learned(){if(S.guide&&FB())FB().mark(S.guide.id);}
function release(x){
if(S.step!=='meter')return;
learned();
S.inp.meter=x;
show(UIX.meter,false);
S.v=verdict(S.ch,S.inp);
var v=S.v,end=S.inp.end||S.toEnd,risk=end===S.toEnd;
play(S.me,'throw',{fade:0.06});
if(S.me){try{S.me.setHeldBall(false);}catch(e){}}
sfx('throw',{volume:0.85});
setPrompt('','','');

var from={x:S.gather.x,y:1.8,z:S.gather.z};
var sz=endZ(end),dz=dirZ(end);
var to=v.wild?{x:wx(MX*(S.salt%2?2.2: -2.2)),y:0.4,z:sz+dz*6}:v.direct?{x:0,y:0.5,z:sz}:{x:wx(end==='striker'?0.35: -0.1),y:1.0,z:sz-dz*0.75};
var dist=Math.sqrt((to.x-from.x)*(to.x-from.x)+(to.z-from.z)*(to.z-from.z));
var fl=clamp(dist/TUNING.throwV,DIVE_AT+0.04,1.6);

var tBreak=fl+(v.direct||v.wild?0:TUNING.relayS);
S.flight={t0:S.mt,from:from,to:to,dur:fl,tBreak:tBreak,end:end,risk:risk,broke:false};
S.target=risk?'bat':'par';
var dNow=risk?S.dRisk:S.dPar;
S.flight.d0=dNow;S.flight.d1=v.margin;
S.flight.ap=approach(dNow,v.wild||v.quality==='fumble'? -0.6:aim(v.margin),tBreak,!v.wild,reachOf(risk?S.bat:S.par),leadOf(risk?S.bat:S.par));

if(!v.direct&& !v.wild){
var rc=S.ch.receiver&&end===S.toEnd?S.ch.receiver:null;
S.rcv=cast('rcv',rc?rc.id:null,end==='striker'?'keeper':'bowler',null);
place(S.rcv,{x:wx(end==='striker'?0.35: -0.1),z:sz-dz*0.75},from.x,from.z);
play(S.rcv,'field_ready',{fade:0});
}
S.step='flight';

var lx=wx(LANE_X[end]);
S.eyeEnd={x:lx*0.5+(from.x>0? -1:1)*3.2,y:1.9,z:sz+dz*4.6};
flightLens(S.eyeEnd,{x:0,y:0.6,z:sz},{x:lx,y:1,z:creaseZ(end)-dz*Math.max(1.5,dNow)},risk?S.bat:S.par);
S.camExtra=[S.ballLive={x:from.x,y:from.y,z:from.z}];
S.tvAt=S.mt+tBreak;
if(v.wild)S.tvSkip=true;
}



function flightLens(eye,stumps,man0,c){
var W=S.W;
clearLens(eye,stumps);
if(!W|| !W.director||typeof W.director.setMode!=='function'||typeof THREE==='undefined'){camShot(eye,[stumps,man0]);return;}
var ax=stumps.x-eye.x,ay=stumps.y-eye.y,az=stumps.z-eye.z,bx=man0.x-eye.x,by=man0.y-eye.y,bz=man0.z-eye.z;
var cos=(ax*bx+ay*by+az*bz)/((Math.sqrt(ax*ax+ay*ay+az*az)*Math.sqrt(bx*bx+by*by+bz*bz))||1);
var half=Math.acos(clamp(cos,-1,1))/2*1.35+0.05,D2R=Math.PI/180;
var fov=clamp(2*half/D2R,18,46),fovP=clamp(2*Math.atan(Math.tan(half)/0.45)/D2R,28,70);
var look=function(t,out){
var mx=c?c.root.position.x:man0.x,mz=c?c.root.position.z:man0.z;
return out.set((stumps.x+mx)/2,0.75,(stumps.z+mz)/2);
};
try{W.director.setMode('tv',{eye:new THREE.Vector3(eye.x,eye.y,eye.z),look:look,lookLambda:6,fov:fov,fovP:fovP},0);}catch(e){report(e);camShot(eye,[stumps,man0]);}
}
function stepFlight(dt){
var F=S.flight,mt=S.mt;
if(S.squirt){
var u=clamp((mt-S.squirt.t0)/0.6,0,1);
ballAt(S.squirt.from.x-2.2*u,0.04,S.squirt.from.z+1.4*u);
creep(dt,1);
if(mt>=S.tvAt&& !S.res)showResult();
return;
}
if(!F)return;
var u2=clamp((mt-F.t0)/F.dur,0,1);
var x=F.from.x+(F.to.x-F.from.x)*u2,z=F.from.z+(F.to.z-F.from.z)*u2;
var y=F.from.y+(F.to.y-F.from.y)*u2+2.6*F.dur*u2*(1-u2);
if(u2<1||F.dur<=0){ballAt(x,y,z);if(S.ballLive){S.ballLive.x=x;S.ballLive.y=y;S.ballLive.z=z;}}

var el=mt-F.t0,d=F.ap.at(el);
var c=S.target==='bat'?S.bat:S.par,endT=F.end;
if(c){
var p=batterAt(endT,d);
c.root.position.set(p.x,0,p.z);

if(!F.dived&&F.ap.dive!==null&&el>=F.ap.dive){F.dived=true;dive(c);try{c.setExpression('shocked');}catch(e){}}
else if(!F.dived&&F.ap.dive===null&&d<=0.05&& !F.home){F.home=true;play(c,'idle',{fade:0.2});}
}

var o=S.target==='bat'?S.par:S.bat,oEnd=S.target==='bat'?S.other:S.toEnd,od=S.target==='bat'?S.dPar:S.dRisk;
if(o&&od> -0.6){od-=TUNING.runV*dt;if(S.target==='bat')S.dPar=od;else S.dRisk=od;var q=batterAt(oEnd,od);o.root.position.set(q.x,0,q.z);if(od<= -0.5)play(o,'idle',{fade:0.2});}

if(!F.taken&&S.rcv&& !S.v.direct&& !S.v.wild&&mt>=F.t0+F.dur-0.25){F.taken=true;play(S.rcv,endT==='striker'?'keeper_catch':'catch_low',{fade:0.06});}
if(!F.broke&&mt>=F.t0+F.tBreak&& !S.v.wild){
F.broke=true;
if(!S.v.direct)ballOff();
breakStumps(endT,S.v.direct?F.from:{x:wx(endT==='striker'?0.35: -0.1),z:endZ(endT)-dirZ(endT)*0.75},S.v.direct?0.9:0.5,!S.v.direct);
if(S.rcv)play(S.rcv,'appeal',{fade:0.1});
if(S.v.direct){sfx('crowd_wicket',{intensity:0.6});buzz(30);}
crease('mini-chaser',endT,c);
}
if(S.v.wild&&u2>=1&& !F.past){F.past=true;ballOff();sfx('crowd_groan',{intensity:0.45});}
}




var TAKE_OUT=0.42,TAKE_Y=0.8;
function takeAt(){
var G0=S.glove,dx=S.thrFrom.x-G0.x,dz=S.thrFrom.z-G0.z,d=Math.sqrt(dx*dx+dz*dz)||1;
return{x:G0.x+dx/d*TAKE_OUT,y:TAKE_Y,z:G0.z+dz/d*TAKE_OUT};
}

function stepReceiver(dt){
var T=TUNING,mt=S.mt;
if(S.step==='intro'&&mt>=T.introS){S.step='take';setPrompt('WAIT FOR IT','PRESS AS THE RING CLOSES','');}
if(S.step==='intro'||S.step==='take'){
var k=clamp(mt/S.mtTake,0,1),to=takeAt();
var x=S.thrFrom.x+(to.x-S.thrFrom.x)*k,z=S.thrFrom.z+(to.z-S.thrFrom.z)*k;
var y=S.thrFrom.y+(to.y-S.thrFrom.y)*k+3.2*k*(1-k);
ballAt(x,y,z);
S.ringAt={x:to.x,y:to.y,z:to.z};
S.camExtra=[{x:x,y:y,z:z}];
creep(dt,T.slow.take);



if(S.bat&& !S.preDive&&mt>=S.mtTake+TAKE_LATE0-DIVE_T){S.preDive={t0:mt,d0:S.dRisk};dive(S.bat);try{S.bat.setExpression('shocked');}catch(e){}}
if(S.bat&&S.preDive){S.dRisk=S.preDive.d0;var pd=batterAt(S.toEnd,S.dRisk);S.bat.root.position.set(pd.x,0,pd.z);}
if(!S.takeAnim&&mt>=S.mtTake-0.3){S.takeAnim=true;play(S.me,S.ch.me&&S.ch.me.index=== -1?'keeper_catch':'catch_low',{fade:0.06,reach:takeAt()});}
if(S.step==='take'&&S.inp.take===undefined&&mt>S.mtTake+S.win/1000+T.lateS)tapTake(null);
return;
}
if(S.step==='bails'){


if(!S.bails.broke&&mt<S.mtTake){
var kt=clamp(mt/S.mtTake,0,1),tk=takeAt();
ballAt(S.thrFrom.x+(tk.x-S.thrFrom.x)*kt,S.thrFrom.y+(tk.y-S.thrFrom.y)*kt+3.2*kt*(1-kt),S.thrFrom.z+(tk.z-S.thrFrom.z)*kt);
}

var el=mt-S.bails.t0,kk=clamp(el/S.bails.dur,0,1),d=S.bails.ap.at(el);
if(S.bails.pre!==null){var ks=kk*kk*(3-2*kk);d=S.bails.d0+(S.bails.pre-S.bails.d0)*ks;S.bails.dived=true;}
if(S.bat){var p=batterAt(S.toEnd,d);S.bat.root.position.set(p.x,0,p.z);if(!S.bails.dived&&S.bails.ap.dive!==null&&el>=S.bails.ap.dive){S.bails.dived=true;dive(S.bat);}}
if(!S.bails.broke&&kk>=1){
S.bails.broke=true;
if(S.v.quality!=='miss'){breakStumps(S.toEnd,null,0.55,true);play(S.me,'appeal',{fade:0.1});crease('mini-receiver',S.toEnd,S.bat);}
ballOff();
S.tvAt=S.mt;
}
}
}
function tapTake(d){
learned();
S.inp.take=d;
S.v=verdict(S.ch,S.inp);
var rq=ringQ(d,S.win,'take');
S.ringState=rq.q>0?'hit':'miss';
S.ringUntil=S.mt+0.35;
setPrompt(rq.q>0?(rq.grade==='perfect'?'CLEAN!':'TAKEN'):d===null?'MISSED IT':'JUGGLED','',rq.q>0?'go':'bad');
if(rq.q>0){sfx('ui_tap',{volume:0.6});buzz(12);}
var late=S.v.quality==='juggle'?0.32:S.v.quality==='miss'?0.5:0.12+(1-rq.q)*0.2;


var aimM=aim(S.v.margin),dives= !!S.preDive||Math.abs(aimM)<DIVE_M;
late=Math.max(late,S.mtTake+0.04-S.mt,dives?(S.preDive?S.preDive.t0+DIVE_AT:S.mt+DIVE_AT+0.02)-S.mt:0);
S.step='bails';
S.bails={t0:S.mt,dur:late,d0:S.dRisk,d1:S.v.margin,broke:false,ap:approach(S.dRisk,aimM,late,true,reachOf(S.bat),leadOf(S.bat)),
pre:S.preDive?aimM+reachOf(S.bat):null};
if(S.v.quality==='miss')S.tvSkip=true;
S.camExtra=[];
var cz=creaseZ(S.toEnd),lx=wx(LANE_X[S.toEnd]);
camShot({x:S.eyeTake.x,y:S.eyeTake.y,z:S.eyeTake.z},[{x:S.glove.x,y:0.8,z:S.glove.z},{x:lx,y:0.6,z:cz}]);
}


function stepBatter(dt){
var T=TUNING,mt=S.mt;
if(S.step==='intro'&&mt>=T.introS){S.step='dive';setPrompt('RUN!','PRESS AS IT MEETS THE LINE','go');}
if(S.step==='intro'||S.step==='dive'){

if(S.dRisk>0.05){S.dRisk=Math.max(0.05,S.dRisk-T.runV*T.slow.dive*dt);var p=batterAt(S.toEnd,S.dRisk);if(S.bat)S.bat.root.position.set(p.x,0,p.z);}
if(S.par&&S.dPar> -0.5){
S.dPar-=T.runV*T.slow.dive*dt;
var q=batterAt(S.other,Math.max(-0.5,S.dPar));S.par.root.position.set(q.x,0,q.z);
if(S.dPar<= -0.5)play(S.par,'idle',{fade:0.2});
}

var k=clamp(mt/(S.mtDive+0.25),0,1);
var to=S.ch.direct?{x:0,y:0.5,z:endZ(S.toEnd)}:takeAt();
ballAt(S.thrFrom.x+(to.x-S.thrFrom.x)*k,S.thrFrom.y+(to.y-S.thrFrom.y)*k+3*k*(1-k),S.thrFrom.z+(to.z-S.thrFrom.z)*k);
var cz=creaseZ(S.toEnd),lx=wx(LANE_X[S.toEnd]);
S.ringAt={x:lx,y:0.15,z:cz};
if(S.step==='dive'&&S.inp.dive===undefined&&mt>S.mtDive+S.win/1000+T.lateS)tapDive(null);
return;
}
if(S.step==='divego'){
var kk=clamp((mt-S.dv.t0)/S.dv.dur,0,1),ks=clamp((mt-S.dv.t0)/S.dv.slide,0,1),d=S.dv.d0+(S.dv.d1-S.dv.d0)*ks;
if(S.bat){var pp=batterAt(S.toEnd,d);S.bat.root.position.set(pp.x,0,pp.z);}
var to2=S.ch.direct?{x:0,y:0.5,z:endZ(S.toEnd)}:takeAt();





var kb=S.dv.k0+(1-S.dv.k0)*clamp((mt-S.dv.t0)/Math.max(0.05,S.dv.arrive-S.dv.t0),0,1);
if(S.rcv&& !S.dv.taken&& !S.ch.direct){
var evT=S.toEnd==='striker'?0.16:0.3;
if(mt>=S.dv.arrive-evT){
S.dv.taken=true;
play(S.rcv,S.toEnd==='striker'?'keeper_catch':'catch_low',{fade:0.06,reach:takeAt(),time:Math.max(0,mt-(S.dv.arrive-evT))});
}
}
if(kk<1)ballAt(S.thrFrom.x+(to2.x-S.thrFrom.x)*kb,S.thrFrom.y+(to2.y-S.thrFrom.y)*kb+3*kb*(1-kb),S.thrFrom.z+(to2.z-S.thrFrom.z)*kb);
if(!S.dv.broke&&kk>=1){S.dv.broke=true;ballOff();breakStumps(S.toEnd,S.ch.direct?S.thrFrom:null,S.ch.direct?0.85:0.5,!S.ch.direct);if(S.rcv)play(S.rcv,'appeal',{fade:0.1});S.tvAt=S.mt;crease('mini-batter',S.toEnd,S.bat);}
}
}
function tapDive(d){
learned();
S.inp.dive=d;
S.v=verdict(S.ch,S.inp);
var rq=ringQ(d,S.win,'dive');
S.ringState=rq.q>0?'hit':'miss';
S.ringUntil=S.mt+0.35;
setPrompt(d===null?'NO DIVE':rq.grade==='perfect'?'FULL STRETCH!':rq.q>0?'DIVE!':d<0?'TOO SOON':'TOO LATE','',rq.q>0?'go':'bad');

if(d!==null){dive(S.bat);sfx('whoosh',{volume:0.6});}
S.step='divego';


S.dv={t0:S.mt,dur:0.42,d0:S.dRisk,d1:d!==null?aim(S.v.margin)+reachOf(S.bat):aim(S.v.margin)+(S.v.margin>0?leadOf(S.bat):0),slide:d!==null?0.18:0.42,broke:false,
k0:clamp(S.mt/(S.mtDive+0.25),0,1)};
S.dv.arrive=S.dv.t0+S.dv.dur-(S.ch.direct?0:BAILS_HOLD);
}


function crease(kind,end,c){
if(!c|| !TC.Crease|| !S.v)return;
TC.Crease.note(kind,end,c,!S.v.made,{margin:S.v.margin,quality:S.v.quality,role:S.role,auto:S.auto||null,pSafe:S.ch?S.ch.pSafe:null});
}


function stepTV(){
if(S.tvAt===undefined||S.tvAt===null||S.mt<S.tvAt||S.tvStep)return;
if(S.tvSkip){showResult();return;}
S.tvStep='cut';
var end=S.flight?S.flight.end:S.toEnd,c=S.target==='par'?S.par:S.bat;
var lx=wx(LANE_X[end]);

S.rate=0;
S.ringUntil=0;
tvLens(end,lx,lx>=0?1: -1);
if(c){try{if(c._state&&c._state.name)c.setPose(c._state.name,Math.max(0,c._state.t||0));}catch(e){}}
crease('mini-tv',end,c);
show(UIX.tv,true);
show(UIX.tag,false);
UIX.tvC.textContent='CHECKING';
setPrompt('','','');
show(UIX.skip,false);
sfx('crowd_ooh',{intensity:0.4});
S.tvShowAt=S.mt+TUNING.tv.check;
}




function tvLens(end,lx,side){

var W=S.W,T=TUNING.tvLens,v=S.v||{},inZ=clamp(T.inside+(v.margin>0.4?v.margin-0.4:0),T.inside,2.8);
var cz=creaseZ(end),d=dirZ(end),lz=(endZ(end)+d*T.out+cz-d*inZ)/2;
var fovP=T.fovP*(Math.abs(endZ(end)-cz)+T.out+inZ)/(Math.abs(endZ(end)-cz)+T.out+T.inside);
var eye={x:lx+side*T.dist,y:T.eyeY,z:cz},look={x:lx,y:T.lookYP,z:lz};


if(W&&W.camera&&W.camera.aspect<1&&W.director&&typeof W.director.setMode==='function'&&typeof THREE!=='undefined'){
var ee={x:lx*T.ex,y:T.eh,z:endZ(end)+d*T.ed},el={x:lx*T.lx,y:T.ey,z:cz-d*T.ez};
clearLens(ee,el);
try{W.director.setMode('tv',{eye:new THREE.Vector3(ee.x,ee.y,ee.z),look:new THREE.Vector3(el.x,el.y,el.z),fov:T.efov,fovP:T.efov},0);return;}catch(e){report(e);}
}
clearLens(eye,look);
if(W&&W.director&&typeof W.director.setMode==='function'&&typeof THREE!=='undefined'){
try{

var lookAt=function(t,out){
var k=clamp(((W.camera&&W.camera.aspect)||1)*2.5-2,0,1);k=k*k*(3-2*k);
return out.set(look.x,T.lookYP+(T.lookYL-T.lookYP)*k,look.z);
};
W.director.setMode('tv',{eye:new THREE.Vector3(eye.x,eye.y,eye.z),look:lookAt,fov:T.fov,fovP:fovP},0);
return;
}catch(e){report(e);}
}
camShot(eye,[look]);
}
function showResult(){
if(S.res)return;
var v=S.v||{made:true,margin: -1,quality:'none'};
S.res=true;
show(UIX.tv,false);
var out= !v.made,cm=Math.max(1,Math.round(Math.abs(v.margin)*100));
UIX.banner.className='tro-banner tro-banner--'+(S.role==='batter'?(out?'red':'lime'):(out?'lime':'red'));
UIX.bannerT.textContent=out?'OUT':'NOT OUT';
UIX.margin.textContent=v.wild?'WILD THROW'+(v.overthrows?' · OVERTHROW':''):v.quality==='fumble'?'FUMBLED':(out?'SHORT BY ':'IN BY ')+(cm>=100?(cm/100).toFixed(1)+' M':cm+' CM');
UIX.sub.textContent=pronFor(v,lineFor(v));
show(UIX.res,true);
show(UIX.tag,false);show(UIX.skip,false);
setVis(UIX.ring,false);
if(out){sfx('wicket_sting');sfx('crowd_wicket',{intensity:0.7});buzz(40);}
else sfx('crowd_groan',{intensity:0.35});
S.doneAt=S.mt+TUNING.tv.hold;
S.resAt=S.mt;
}

function pronFor(v,line){
if(!TC.Pron|| !S.ch)return line;
var mine=S.role==='batter'||(!v.made&&v.direct);
return TC.Pron.fill(line,mine?S.ch.me:S.ch.batter);
}
function lineFor(v){
var out= !v.made;
if(S.role==='batter')return pick(out?LINES.short:LINES.made,S.salt);
if(v.wild)return pick(LINES.wild,S.salt);
if(v.quality==='fumble')return pick(LINES.fumble,S.salt);
if(/_wrong$/.test(v.quality||''))return pick(LINES.wrong,S.salt);
if(S.role==='receiver'&&v.quality==='miss')return pick(LINES.dropped,S.salt);
if(out&&v.direct)return pick(LINES.direct,S.salt);
return pick(out?LINES.out:LINES.notout,S.salt);
}
function drawRing(){
var X=UIX,mt=S.mt;
if(S.tvShowAt&& !S.res&&mt>=S.tvShowAt)showResult();
if(S.doneAt&&mt>=S.doneAt){finish(false);return;}
var live=(S.step==='pickup'||S.step==='take'||S.step==='dive')&&S.ringAt;
var showIt=live||(S.ringState&&mt<S.ringUntil);
if(!showIt|| !S.ringAt){setVis(X.ring,false);return;}
var sp=toScreen(S.ringAt.x,S.ringAt.y,S.ringAt.z);
if(!sp){setVis(X.ring,false);return;}
var tMoment=S.role==='chaser'?S.mtPick:S.role==='receiver'?S.mtTake:S.mtDive;
var tau=tMoment-mt,core=clamp(0.22*sp.ppm,18,34);
var outer=live?core+TUNING.ringGrow*clamp(tau/TUNING.ringS,0,1):core;
var state=S.ringState&&mt<S.ringUntil?S.ringState:Math.abs(tau)*1000<=S.win&&mt>=tMoment-TUNING.ringS?'live':'wait';
if(X.ring.__st!==state){X.ring.__st=state;X.ring.setAttribute('data-state',state);}
setVis(X.ring,true);
tf(X.ring,'translate('+sp.x.toFixed(1)+'px,'+sp.y.toFixed(1)+'px)');
tf(X.ringSc,'scale('+(core/36).toFixed(3)+')');
tf(X.ringOut,'scale('+(outer/128).toFixed(3)+')');
}


function FB(){return TC.FieldButton||null;}

function whole(){var F=FB();return!F||F.whole();}
var WORD={pickup:'PICK UP',meter:'THROW',take:'CATCH',dive:'DIVE'},FIRST={chaser:'pickup',receiver:'take',batter:'dive'};


function drawButton(){
var F=FB();
if(!F)return;
if(S.step==='intro')F.set(WORD[FIRST[S.role]],'ready');
else if(WORD[S.step]&& !S.res)F.set(WORD[S.step],'lit');
else F.set(null);
}




function onTap(t,endKey,clientX,btn){
if(!S.active)return;
if(!btn&& !endKey&& !S.res&& !whole())return;

if(S.res){if(mtAt(t)-S.resAt>TUNING.tv.tapS&&t-S.lastTap>=BURST_MS)finish(false);else S.lastTap=t;return;}
var mt=mtAt(t);

if(!S.firstTap){
if(t-S.lastTap<BURST_MS){S.lastTap=t;return;}
S.firstTap=true;
}
S.lastTap=t;
if(S.guide&& !goodPress(mt))return;
if(S.step==='ends'){
var end=endKey;
if(!end&&whole()&&clientX!==null&&clientX!==undefined)end=clientX<window.innerWidth/2?UIX.end.L.key:UIX.end.R.key;
if(end)chooseEnd(end);
return;
}
if(S.step==='meter'){release(S.meterX);return;}
if(S.step==='pickup'&&S.inp.pickup===undefined){tapPickup((mt-S.mtPick)*1000);return;}
if(S.step==='take'&&S.inp.take===undefined){tapTake((mt-S.mtTake)*1000);return;}
if(S.step==='dive'&&S.inp.dive===undefined){tapDive((mt-S.mtDive)*1000);return;}
}
function skipNow(){
S.skipped=true;
finish(false);
}

function autoInput(){
var a=S.auto,mt=S.mt,ch=S.ch;
if(S.role==='chaser'){
if(S.step==='pickup'&&S.inp.pickup===undefined&&mt>=S.mtPick+(a==='fumble'?S.win/1000+0.05:0)){if(a==='fumble')tapPickup(S.win+50);else tapPickup(0);}
if(S.step==='ends'&&mt>=S.endsUntil-TUNING.endS+0.45)chooseEnd(a==='wrong'?S.other:S.toEnd);
if(S.step==='meter'){
var want=a==='direct'?0.5:a==='wild'?0.95:0.5-(TUNING.meter.direct+TUNING.meter.relay)/2;
if(a==='relay'&&S.engineAuto)want=0.5-TUNING.meter.relay+0.01;
if(S.meterX!==null&&S.meterX>=want)release(S.meterX);
}
}else if(S.role==='receiver'){
if(S.step==='take'&&S.inp.take===undefined){
if(a==='take'&&mt>=S.mtTake)tapTake(0);
else if(a==='juggle'&&mt>=S.mtTake+S.win/1000+0.04)tapTake(S.win+40);
else if(a==='miss'&&mt>=S.mtTake+S.win/1000+0.02)tapTake(null);
}
}else if(S.step==='dive'&&S.inp.dive===undefined){
if(a==='dive'&&mt>=S.mtDive)tapDive(0);
else if(a==='early'&&mt>=S.mtDive-S.win/1000-0.08)tapDive(-(S.win+80));
else if(a==='late'&&mt>=S.mtDive+S.win/1000+0.05)tapDive(S.win+50);
else if(a==='none'&&mt>=S.mtDive+S.win/1000+0.02)tapDive(null);
}
}

function cleanup(){
var W0=S.W||{};
if(S.raf){try{cancelAnimationFrame(S.raf);}catch(e){}}
if(S.guideHeld)holdOff();
if(FB())FB().unmount();
if(UIX){
UIX.root.classList.remove('is-open');UIX.root.classList.remove('is-teach');
[UIX.tag,UIX.ends,UIX.meter,UIX.prompt,UIX.tv,UIX.res,UIX.skip].forEach(function(e){show(e,false);});
setVis(UIX.ring,false);
}
if(typeof document!=='undefined')document.body.classList.remove('tro-on');
ballOff();
(S.cast||[]).forEach(function(k){
var c=k.c;
try{
c.lookAt(null);c.setHeldBall(false);c.setExpression('neutral');
if(k.temp){if(c.root.parent)c.root.parent.remove(c.root);c.dispose();}
else{c.wantVisible=k.want;c.root.visible=k.vis;}
}catch(e){report(e);}
});
(S.aside||[]).forEach(function(a){try{a.ch.wantVisible=a.want;a.ch.root.visible=a.vis;}catch(e){}});

var inMatch= !!(W0&&W0.inMatch);
if(!inMatch&&S.broke)S.broke.forEach(function(sw){try{if(sw.reset)sw.reset();}catch(e){}});
if(S.restoreCam&&W0.director&&S.prevCam&&typeof W0.director.setMode==='function'){
var m=S.prevCam.mode;
try{W0.director.setMode(m&&m!=='catch'?m:'batting',m==='preview'||m==='menu'||m==='result'?S.prevCam.opts:null,0);}catch(e4){report(e4);}
}
S.active=false;
}
function finish(silent){
if(!S.active)return;


var v=S.v,engine= !!S.engineAuto,mine= !!v&& !engine;
var res= !mine?{made:null,role:S.role,quality:S.skipped?'skipped':'auto',auto:true,skipped: !!S.skipped&& !engine,
margin:v?v.margin:null,direct: !!(v&&v.direct)}
:{made: !!v.made,role:S.role,quality:v.quality,direct: !!v.direct&& !v.made,end:S.inp.end||S.toEnd,
margin:v.margin,overthrows:v.overthrows||0,auto:false,skipped: !!S.skipped,q:Math.round(v.q*1000)/1000};
var done=S.onDone;
cleanup();
S={active:false,last:res};
if(!silent&&done){try{done(res);}catch(e){report(e);}}
}


RM.verdict=verdict;
RM.windowFor=windowFor;
RM.meterAt=meterAt;
RM.TUNING=TUNING;
RM.LINES=LINES;
RM.isActive=function(){return!!S.active;};
RM.cancel=function(){if(S.active)finish(true);};
RM.hold=function(on){if(S.active)S.held= !!on;return!!S.held;};

RM.qa=function(a){QA=a||null;return QA;};
RM.state=function(){
return S.active?{active:true,role:S.role,step:S.step,mt:Math.round(S.mt*1000)/1000,toEnd:S.toEnd,inp:S.inp,verdict:S.v||null,
moment:S.role==='chaser'?S.mtPick:S.role==='receiver'?S.mtTake:S.mtDive,tv:S.tvStep||null,result: !!S.res,held: !!S.held,
guide:S.guide?{step:S.step,held: !!S.guideHeld,id:S.guide.id}:null}
:{active:false,last:S.last||null};
};

function fakeChance(role,opts){
opts=opts||{};
var toEnd=opts.toEnd==='striker'?'striker':'bowler',pS=num(opts.pSafe,0.45);
return{toPlayer:true,kind:'runout',role:role||'chaser',engine:opts.engine||'out',pSafe:pS,deficit:(0.7-pS)/0.6,n:1,
toEnd:toEnd,nonStriker:toEnd==='bowler',direct: !!opts.direct,pressure:num(opts.pressure,0.2),rating:num(opts.rating,60),
me:{id:opts.meId||null,short:'YOU',index:role==='receiver'?(toEnd==='striker'? -1: -2):3},
thrower:{index:3,id:null,short:'COVER'},receiver:{index:toEnd==='striker'? -1: -2,id:null,short:'KEEPER'},
batter:{id:null,short:'SMITH',striker:toEnd==='striker'},partner:{id:null,short:'JONES'},at:null,
scene:{collectT:2.4,collectPos:{x:21,z:2},tBack:3.4,throw:{from:{x:21,y:1.9,z:2},to:{x: -0.1,y:1,z: -9.76},startT:2.85,arriveT:3.9,toEnd:toEnd},
runTimes:[{startT:0.3,endT:3.0}],endT:4.6},
outcomes:null};
}
RM.fakeChance=fakeChance;

RM.demo=function(o){
o=o||{};
var ch=o.chance||fakeChance(o.role||'chaser',o);
ch.demo= !o.guide;
return RM.play({chance:ch,auto:o.auto||null,restoreCamera:true,onDone:function(r){RM.lastDemo=r;if(window.console)console.log('[runout demo]',JSON.stringify(r));if(typeof o.onDone==='function')o.onDone(r);}});
};
})(window.TC=window.TC||{});
