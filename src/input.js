



























































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};



var SHOTS=['leg','off','block'];
var LEGACY={back:'block'};
var ACTIONS=['pause','back','confirm','skip','focus'];


var SHOT_KEYS={
ArrowLeft:'leg',KeyA:'leg',
ArrowRight:'off',KeyD:'off',
ArrowDown:'block',KeyS:'block'
};
var PREVENT={ArrowLeft:1,ArrowRight:1,ArrowUp:1,ArrowDown:1,Space:1,Backspace:1};

var CODE_MAP={
ArrowLeft:'ArrowLeft',ArrowRight:'ArrowRight',ArrowUp:'ArrowUp',ArrowDown:'ArrowDown',
KeyA:'KeyA',KeyD:'KeyD',KeyW:'KeyW',KeyS:'KeyS',KeyL:'KeyL',KeyP:'KeyP',KeyF:'KeyF',
KeyC:'KeyC',KeyM:'KeyM',
Space:'Space',ShiftLeft:'Shift',ShiftRight:'Shift',Escape:'Escape',
Enter:'Enter',NumpadEnter:'Enter',Backspace:'Backspace'
};
var KEY_MAP={
ArrowLeft:'ArrowLeft',Left:'ArrowLeft',ArrowRight:'ArrowRight',Right:'ArrowRight',
ArrowUp:'ArrowUp',Up:'ArrowUp',ArrowDown:'ArrowDown',Down:'ArrowDown',
a:'KeyA',A:'KeyA',d:'KeyD',D:'KeyD',w:'KeyW',W:'KeyW',s:'KeyS',S:'KeyS',
l:'KeyL',L:'KeyL',p:'KeyP',P:'KeyP',f:'KeyF',F:'KeyF',c:'KeyC',C:'KeyC',m:'KeyM',M:'KeyM',
' ':'Space',Spacebar:'Space',Shift:'Shift',Escape:'Escape',Esc:'Escape',
Enter:'Enter',Backspace:'Backspace'
};
var KEYCODE_MAP={
37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',
65:'KeyA',68:'KeyD',87:'KeyW',83:'KeyS',76:'KeyL',80:'KeyP',70:'KeyF',67:'KeyC',77:'KeyM',
32:'Space',16:'Shift',27:'Escape',13:'Enter',8:'Backspace'
};


var HAPTICS={
tap:10,
hit:18,
perfect:[16,30,26],
four:[24,40,24],
six:[30,40,30,40,70],
wicket:[90,60,140],
catch:[40,50,60],
win:[40,60,40,60,120],
lose:[220]
};


var KEYMAP=[
{id:'leg',label:'Leg side',hint:'Flick, pull, on-drive: one on the stumps goes to leg',keys:['\u2190','A'],touch:'Big left bubble (right for a left-hander)'},
{id:'off',label:'Off side',hint:'Cover drive, cut, off-drive: one on the stumps goes to off',keys:['\u2192','D'],touch:'Big right bubble (left for a left-hander)'},
{id:'block',label:'Block',hint:'A dead bat. Ducks the bouncer. The safe one',keys:['\u2193','S'],touch:'Middle bubble'},
{id:'loft',label:'Loft (hold)',hint:'Hit it in the air: sixes, but catches too',keys:['Shift','Space'],touch:'LOFT pill'},
{id:'loft_toggle',label:'Loft (toggle)',hint:'Stays on until you turn it off',keys:['L'],touch:'LOFT pill'},
{id:'cheeky',label:'Cheeky (toggle)',hint:'Scoop, sweep or charge in swipe batting',keys:['C'],touch:'CHEEKY pill'},
{id:'straight',label:'Straight drive',hint:'Hit straight back past the bowler',keys:['\u2191','W'],touch:'Swipe up'},
{id:'focus',label:'Focus',hint:'Slow the next ball right down (limited charges)',keys:['F'],touch:'FOCUS button'},
{id:'mute',label:'Mute audio',hint:'Toggle game sound on or off',keys:['M'],touch:'Settings'},
{id:'skip',label:'Next ball',hint:'Skip the replay',keys:['Space','Enter'],touch:'Tap anywhere'},
{id:'pause',label:'Pause',hint:'Take a breather',keys:['Esc','P'],touch:'Pause button or Back'}
];

var emitter=TC.createEmitter?TC.createEmitter():null;
var st={
inited:false,
enabled:true,
loftToggle:false,
loftHeld:{space:false,shift:false,touch:false},
hapticsScale:1,
down:{},
spaceDown:false,
spaceUsed:false,
haptics:true,
backTrap:false,
expectPop:0,
lastLofted:false
};
var TRAP_KEY='tonkBackTrap';

function now(){return(TC.Util&&TC.Util.now)?TC.Util.now():Date.now();}
function evTime(ev){return(TC.Util&&TC.Util.eventTime)?TC.Util.eventTime(ev):now();}

function on(evt,cb){
if(typeof cb!=='function'|| !emitter)return function(){};
return emitter.on(evt,cb);
}
function emit(evt,a,b){if(emitter)emitter.emit(evt,a,b);}


function isLofted(){return!!(st.loftToggle||st.loftHeld.space||st.loftHeld.shift||st.loftHeld.touch);}

function notifyLoft(toggleChanged){
var l=isLofted();
if(l===st.lastLofted&& !toggleChanged)return;
st.lastLofted=l;
emit('loft',st.loftToggle,l);
}
function setLoftHeld(which,v){
if(st.loftHeld[which]=== !!v)return;
st.loftHeld[which]= !!v;
notifyLoft(false);
}
function setLoftToggle(v){
v= !!v;
if(v===st.loftToggle)return;
st.loftToggle=v;
notifyLoft(true);
}
function getLoftToggle(){return st.loftToggle;}


function emitShot(shot,time,source,extraLoft){
if(!st.enabled||st.suspended)return false;
emit('shot',{shot:shot,lofted:isLofted()|| !!extraLoft,time:time,source:source});
return true;
}


function press(shot,time,source){
if(LEGACY[shot])shot=LEGACY[shot];
if(SHOTS.indexOf(shot)<0)return false;
if(st.spaceDown)st.spaceUsed=true;
var t=(typeof time==='number'&&isFinite(time))?time:now();
return emitShot(shot,t,source==='key'?'key':'touch',false);
}


function pressAdv(o,time,source){
o=o||{};
if(st.spaceDown)st.spaceUsed=true;
if(!st.enabled||st.suspended)return false;
var mode=o.mode==='defend'||o.mode==='loft'||o.mode==='cheeky'?o.mode:null;
var scr=typeof o.screen==='number'&&isFinite(o.screen)?o.screen:null;
var t=(typeof time==='number'&&isFinite(time))?time:now();
emit('shot',{shot:'adv',lofted:mode==='loft',time:t,source:source==='key'?'key':'touch',adv:{screen:scr,mode:mode}});
return true;
}





var pend=null;
function touchBegin(t0,flush){
pend={t0:typeof t0==='number'&&isFinite(t0)?t0:now(),flush:typeof flush==='function'?flush:null};
return true;
}
function touchEnd(){pend=null;}
function pending(){return pend?{t0:pend.t0}:null;}
function flushPending(){
var p=pend;
if(!p)return false;
pend=null;
if(p.flush){try{p.flush();}catch(e){}}
return true;
}

function emitAction(name){
if(ACTIONS.indexOf(name)<0)return false;
emit('action',name);
return true;
}


function keyId(ev){
if(ev.code&&CODE_MAP[ev.code])return CODE_MAP[ev.code];
if(ev.key&&KEY_MAP[ev.key])return KEY_MAP[ev.key];
var kc=ev.keyCode||ev.which||0;
return KEYCODE_MAP[kc]||null;
}

function isEditable(el){
if(!el||el===root|| !el.tagName)return false;
var tag=el.tagName;
if(tag==='INPUT'||tag==='SELECT'||tag==='TEXTAREA')return true;
return!!el.isContentEditable;
}
function focusedEditable(ev){
if(ev&&isEditable(ev.target))return true;
var doc=root.document;
return!!(doc&&isEditable(doc.activeElement));
}

function onKeyDown(ev){
if(focusedEditable(ev))return;
if(ev.ctrlKey||ev.metaKey||ev.altKey)return;
var id=keyId(ev);
if(!id)return;
if(PREVENT[id]&&ev.preventDefault)ev.preventDefault();


if(ev.repeat||st.down[id])return;
st.down[id]=true;

var shot=SHOT_KEYS[id];
if(shot&&st.mirror&&(shot==='leg'||shot==='off'))shot=shot==='leg'?'off':'leg';
if(shot){
if(st.spaceDown)st.spaceUsed=true;
emitShot(shot,evTime(ev),'key',!!ev.shiftKey);
return;
}
if(id==='KeyW'||id==='ArrowUp'){
if(st.spaceDown)st.spaceUsed=true;
if(root.document&&root.document.querySelector&&root.document.querySelector('.tc-bsw')){
pressAdv({screen:0,mode:(isLofted()||ev.shiftKey)?'loft':null},evTime(ev),'key');
}else{
emitShot('block',evTime(ev),'key',!!ev.shiftKey);
}
return;
}
switch(id){
case'Space':
st.spaceDown=true;st.spaceUsed=false;
setLoftHeld('space',true);
break;
case'Shift':setLoftHeld('shift',true);break;
case'KeyL':setLoftToggle(!st.loftToggle);break;
case'KeyC':
try{var cp=root.document&&root.document.querySelector('.bsw-pill--cheeky');if(cp)cp.click();}catch(eC){}
break;
case'KeyM':
try{
if(TC.Audio&&typeof TC.Audio.isMuted==='function'&&typeof TC.Audio.setMuted==='function'){
TC.Audio.setMuted(!TC.Audio.isMuted());
}
}catch(eM){}
break;
case'KeyF':emitAction('focus');break;
case'Escape':case'KeyP':emitAction('pause');break;
case'Enter':emitAction('confirm');break;
case'Backspace':emitAction('back');break;
}
}

function onKeyUp(ev){
var id=keyId(ev);
if(!id)return;
delete st.down[id];
if(id==='Space'){
var handled=st.spaceDown;
var fire=handled&& !st.spaceUsed;
st.spaceDown=false;st.spaceUsed=false;
setLoftHeld('space',false);
if(handled&&ev.preventDefault)ev.preventDefault();
if(fire&& !focusedEditable(ev))emitAction('skip');
}else if(id==='Shift'){
setLoftHeld('shift',false);
}
}


function releaseAll(){
st.down={};
st.spaceDown=false;st.spaceUsed=false;
st.loftHeld.space=false;st.loftHeld.shift=false;st.loftHeld.touch=false;
notifyLoft(false);
}
function onVisibility(){if(root.document&&root.document.hidden)releaseAll();}


function isSentinel(s){return!!(s&&typeof s==='object'&&s[TRAP_KEY]);}
function pushSentinel(){
var h=root.history;
if(!h||typeof h.pushState!=='function')return false;
try{
if(isSentinel(h.state))return true;
var s={};s[TRAP_KEY]=true;
h.pushState(s,'');
return true;
}catch(e){return false;}
}
function onPopState(ev){
if(st.expectPop>0){
st.expectPop--;
if(st.backTrap)pushSentinel();
return;
}
if(!st.backTrap)return;
if(isSentinel(ev&&ev.state))return;
releaseAll();
emitAction('back');


if(st.backTrap)pushSentinel();
}


function enableBackTrap(v){
v= !!v;
if(v===st.backTrap)return;
st.backTrap=v;
var h=root.history;
if(!h||typeof h.pushState!=='function'|| !root.addEventListener)return;
ensurePopListener();
if(v){
pushSentinel();
}else if(isSentinel(h.state)){
try{st.expectPop++;h.back();}catch(e){st.expectPop=0;}
}
}
var popListening=false;
function ensurePopListener(){
if(popListening|| !root.addEventListener)return;
root.addEventListener('popstate',onPopState,false);
popListening=true;
}


function loaderUp(){
try{
var d=root.document,r=d&&d.getElementById?d.getElementById('ui-root'):null;
return!!r&&r.getAttribute('data-screen')==='loading';
}catch(e){return false;}
}


function nativeBack(){
if(loaderUp())return true;
if(!st.backTrap)return false;
releaseAll();
emitAction('back');
return true;
}


var bridge=null;
try{bridge=root.TonkNative&&typeof root.TonkNative==='object'?root.TonkNative:null;}catch(e){bridge=null;}
function bridgeHas(name){
try{return!!bridge&&typeof bridge[name]==='function';}catch(e){return false;}
}
function bridgeCall(name,a){
if(!bridgeHas(name))return undefined;
try{return arguments.length>1?bridge[name](a):bridge[name]();}catch(e){return undefined;}
}
var nat={wantAwake:false,lock:null,pending:false,insets:{top:0,right:0,bottom:0,left:0},insetKey:''};


function normPattern(pattern){
if(typeof pattern==='string')pattern=HAPTICS[pattern];
if(typeof pattern==='number')return isFinite(pattern)?Math.max(0,Math.round(pattern)):null;
if(pattern&&typeof pattern.length==='number'){
var out=[];
for(var i=0;i<pattern.length&&i<32;i++)out.push(Math.max(0,Math.round(Number(pattern[i])||0)));
return out;
}
return null;
}









var FX=['tick','click','heavy'];
var FX_MAX_MS=[10,24,75];
var FX_SOFTER=0.6,FX_FIRMER=1.25;

function fxFor(ms,scale){
var i=0;
while(i<FX.length&&ms>FX_MAX_MS[i])i++;
if(i>=FX.length)return'buzz';
if(scale<FX_SOFTER)i=Math.max(0,i-1);
else if(scale>FX_FIRMER)i=Math.min(FX.length-1,i+1);
return FX[i];
}


function hapticPlan(pattern,scale){
var p=normPattern(pattern);
if(p===null)return null;
var steps=typeof p==='number'?[p]:p.slice();
var k=typeof scale==='number'&&isFinite(scale)?scale:st.hapticsScale;
var fx=[];
for(var i=0;i<steps.length;i+=2)fx.push(steps[i]>0?fxFor(steps[i],k):'none');
return{steps:steps,fx:fx,scale:Math.round(k*1000)/1000};
}


function vibrate(pattern){
var p=normPattern(pattern);
if(p===null)return false;
var cancel=p===0||(typeof p==='object'&&(p.length===0|| !p.some(function(v,i){return i%2===0&&v>0;})));
if(!st.haptics&& !cancel)return false;
if(!cancel){
if(!(st.hapticsScale>0))return false;

if(bridge&&bridgeHas('haptic'))return!!bridgeCall('haptic',JSON.stringify(hapticPlan(p,st.hapticsScale)));


if(st.hapticsScale!==1){
var k=st.hapticsScale;
p=typeof p==='number'?Math.max(1,Math.round(p*k)):p.map(function(v,i){return i%2===0&&v>0?Math.max(1,Math.round(v*k)):v;});
}
}
if(bridge){
var ok=typeof p==='number'?bridgeCall('vibrate',p):bridgeCall('vibratePattern',JSON.stringify(p));
return!!ok;
}
var nav=root.navigator;
if(!nav||typeof nav.vibrate!=='function')return false;

var ua=nav.userActivation;
if(ua&& !ua.hasBeenActive)return false;
try{return!!nav.vibrate(p);}catch(e){return false;}
}


function takeWakeLock(){
var nav=root.navigator,doc=root.document;
if(!nat.wantAwake||nat.lock||nat.pending|| !nav|| !nav.wakeLock||typeof nav.wakeLock.request!=='function')return;
if(doc&&doc.hidden)return;
nat.pending=true;
try{
nav.wakeLock.request('screen').then(function(lock){
nat.pending=false;
if(!nat.wantAwake){try{lock.release();}catch(e){}return;}
nat.lock=lock;
if(lock.addEventListener)lock.addEventListener('release',function(){if(nat.lock===lock)nat.lock=null;});
},function(){nat.pending=false;});
}catch(e){nat.pending=false;}
}
function dropWakeLock(){
var l=nat.lock;
nat.lock=null;
if(!l)return;
try{var pr=l.release();if(pr&&pr.catch)pr.catch(function(){});}catch(e){}
}

function keepAwake(on){
on= !!on;
nat.wantAwake=on;
if(bridge){bridgeCall('keepAwake',on);return true;}
var nav=root.navigator;
if(!nav|| !nav.wakeLock)return false;
if(on)takeWakeLock();else dropWakeLock();
return true;
}


function exitApp(){
if(!bridgeHas('exit'))return false;
bridgeCall('exit');
return true;
}
function readInsets(){
var raw=bridgeCall('safeInsets'),o=null;
if(typeof raw==='string'){try{o=JSON.parse(raw);}catch(e){o=null;}}
var out={top:0,right:0,bottom:0,left:0};
if(o&&typeof o==='object'){
for(var k in out)if(Object.prototype.hasOwnProperty.call(out,k))out[k]=Math.max(0,Math.round(Number(o[k])||0));
}
return out;
}
var INSET_VARS={top:'--sat',right:'--sar',bottom:'--sab',left:'--sal'};
var cssMax=null;
function supportsCssMax(){
if(cssMax===null){
try{cssMax= !!(root.CSS&&root.CSS.supports&&root.CSS.supports('top','max(1px, 2px)'));}catch(e){cssMax=false;}
}
return cssMax;
}

function refreshInsets(){
if(!bridge)return nat.insets;
var ins=readInsets(),key=ins.top+','+ins.right+','+ins.bottom+','+ins.left;
nat.insets=ins;
if(key===nat.insetKey)return ins;
nat.insetKey=key;
var docEl=root.document&&root.document.documentElement;
if(docEl&&docEl.style&&docEl.style.setProperty){
for(var k in INSET_VARS){
if(!Object.prototype.hasOwnProperty.call(INSET_VARS,k))continue;
var v=ins[k];
if(v>0)docEl.style.setProperty(INSET_VARS[k],supportsCssMax()?'max(env(safe-area-inset-'+k+', 0px), '+v+'px)':v+'px');
else docEl.style.removeProperty(INSET_VARS[k]);
}
}

try{if(TC.Game&&typeof TC.Game.refreshSafeArea==='function')TC.Game.refreshSafeArea();}catch(e){}
return ins;
}
function onNativeVisibility(){
var doc=root.document;
if(!doc||doc.hidden)return;
if(!bridge&&nat.wantAwake)takeWakeLock();
if(bridge)refreshInsets();
}
function setHaptics(v){
st.haptics= !!v;
if(!st.haptics)vibrate(0);
}

function setHapticsStrength(v){
v=Number(v);
if(!isFinite(v))return;
v=Math.max(0,Math.min(1,v));
st.hapticsStrength=v;
st.hapticsScale=v<=0.01?0:Math.max(0.3,Math.min(1.45,v/0.7));
}














var AT={
KEY:'tonk.autotiming.v1',
CAP:60,
CAP_EARLY:30,
TOTAL:90,
CLIP:2.5,CLIP_MIN:30,
STEP:2,


STEP_WARM:6,WARM:30,
STEP_WARM_NEAR:3,


HITCH:70,
WINDOW:41,
MIN:5,
DEAD:3,
SIG_WARM:1,
SIG:1.5,

OUTLIER:150,
SEED_ANDROID_LOW: -35
};
var at=null;
var atSuspended=false;
var atSkipped=0;
function atStore(){return TC.Util&&TC.Util.store?TC.Util.store:null;}
function atSeed(){
try{
var android=TC.Native&&TC.Native.platform==='android'||
/Android/i.test(String(root.navigator&&root.navigator.userAgent||''));
if(!android|| !TC.Device||typeof TC.Device.detect!=='function')return 0;
var dv=TC.Device.detect();
return dv&&(dv.level==='low'||dv.level==='potato')?AT.SEED_ANDROID_LOW:0;
}catch(e){return 0;}
}
function atNum(v,d){return typeof v==='number'&&isFinite(v)?v:d;}




var AT_SLOTS={buttons:AT.KEY,swipe:'tonk.autotiming.swipe.v1'};
var AT_SCHEME={normal:'buttons',advanced:'buttons',swipe:'swipe'};
var atSlot='buttons',ats={};
function atKey(){return AT_SLOTS[atSlot]||AT.KEY;}
function atState(){
if(ats[atSlot])return(at=ats[atSlot]);
at=null;
var s=atStore(),raw=s?s.get(atKey(),null):null;
if(!(raw&&typeof raw==='object'&&raw.v===1)&&atSlot!=='buttons'){

var was=atSlot,b;
atSlot='buttons';b=atState();atSlot=was;
var sd=atSeed();
at=ats[atSlot]={v:1,on:b.on,ms:atCap(b.ms),seed:sd,n:0,buf:[]};
return at;
}
if(raw&&typeof raw==='object'&&raw.v===1){

at={v:1,on:raw.on!==false,ms:atCap(atNum(raw.ms,0)),seed:atNum(raw.seed,0),
n:Math.max(0,atNum(raw.n,0)|0),buf:[]};
if(Array.isArray(raw.buf)){
var rb=raw.buf.slice(-AT.WINDOW);
for(var i=0;i<rb.length;i++)if(typeof rb[i]==='number'&&isFinite(rb[i])&&Math.abs(rb[i])<=AT.OUTLIER)at.buf.push(+rb[i]);
}
}else{
var seed=atSeed();
at={v:1,on:true,ms:seed,seed:seed,n:0,buf:[]};
}
ats[atSlot]=at;
return at;
}
function atSave(){
var s=atStore();
if(s&&at)s.set(atKey(),{v:1,on:at.on,ms:Math.round(at.ms*10)/10,seed:at.seed,n:at.n,buf:at.buf.map(function(x){return Math.round(x*10)/10;})});
}
function atMedian(xs){
var a=xs.slice().sort(function(p,q){return p-q;}),m=a.length>>1;
return a.length%2?a[m]:(a[m-1]+a[m])/2;
}

function atCap(ms){return Math.max(-AT.CAP,Math.min(AT.CAP_EARLY,ms));}



function atVerdict(buf){
var med=atMedian(buf),dev=[],i;
for(i=0;i<buf.length;i++)dev.push(Math.abs(buf[i]-med));
var sig=1.4826*atMedian(dev),lim=Math.max(AT.CLIP_MIN,AT.CLIP*sig),s=0,k=0;
for(i=0;i<buf.length;i++)if(Math.abs(buf[i]-med)<=lim){s+=buf[i];k++;}
return{mid:k?s/k:med,se:1.2533*sig/Math.sqrt(buf.length)};
}
var autoTiming={
AT:AT,

offset:function(){var t=atState();return t.on&& !atSuspended?t.ms:0;},


offsetWith:function(manualMs){
var m=typeof manualMs==='number'&&isFinite(manualMs)?manualMs:0,a=autoTiming.offset();
var lo=Math.min(-AT.TOTAL,m),hi=Math.max(AT.TOTAL,m);
return Math.max(lo,Math.min(hi,m+a))-m;
},

record:function(errMs,ctx){
var t=atState();
if(!t.on||atSuspended||typeof errMs!=='number'|| !isFinite(errMs)||Math.abs(errMs)>AT.OUTLIER)return false;

if(Math.abs(errMs-t.ms)>AT.OUTLIER)return false;
if(ctx&&typeof ctx.hitch==='number'&&ctx.hitch>AT.HITCH){atSkipped++;return false;}
t.buf.push(errMs-t.ms);
while(t.buf.length>AT.WINDOW)t.buf.shift();
t.n++;
if(t.buf.length>=AT.MIN){
var vd=atVerdict(t.buf),se=vd.se;
var want=atCap(-vd.mid),diff=want-t.ms;


var gate=Math.max(AT.DEAD,(t.n<=AT.WARM?AT.SIG_WARM:AT.SIG)*se),step=t.n>AT.WARM?AT.STEP:Math.abs(diff)>2*gate+AT.STEP_WARM?AT.STEP_WARM:AT.STEP_WARM_NEAR;
if(Math.abs(diff)>gate)t.ms=Math.round((t.ms+Math.max(-step,Math.min(step,diff)))*10)/10;
}
atSave();
return true;
},
isOn:function(){return atState().on;},

setOn:function(v){
var was=atSlot,on= !!v;
for(var k in AT_SLOTS){
if(!Object.prototype.hasOwnProperty.call(AT_SLOTS,k))continue;
atSlot=k;atState().on=on;atSave();
}
atSlot=was;atState();
return on;
},

setSlot:function(scheme){var k=AT_SCHEME[scheme]||(AT_SLOTS[scheme]?scheme:'buttons');if(k!==atSlot){atSlot=k;atState();}return atSlot;},
slot:function(){return atSlot;},
SLOTS:AT_SLOTS,

learned:function(){var t=atState();return{on:t.on,ms:t.ms,lateMs: -t.ms,n:t.n,seed:t.seed,skipped:atSkipped};},

reset:function(){var t=atState();t.ms=t.seed=atSeed();t.n=0;t.buf=[];atSave();return t.ms;},
suspend:function(v){atSuspended= !!v;},

_reload:function(){at=null;ats={};}
};


function init(){
if(st.inited)return;
if(!root.addEventListener)return;
st.inited=true;
root.addEventListener('keydown',onKeyDown,false);
root.addEventListener('keyup',onKeyUp,false);
root.addEventListener('blur',releaseAll,false);
if(root.document&&root.document.addEventListener)root.document.addEventListener('visibilitychange',onVisibility,false);
ensurePopListener();
}
function dispose(){
if(!st.inited)return;
st.inited=false;
root.removeEventListener('keydown',onKeyDown,false);
root.removeEventListener('keyup',onKeyUp,false);
root.removeEventListener('blur',releaseAll,false);
if(root.document&&root.document.removeEventListener)root.document.removeEventListener('visibilitychange',onVisibility,false);
enableBackTrap(false);
releaseAll();
}

TC.Input={
SHOTS:SHOTS,
ACTIONS:ACTIONS,
KEYMAP:KEYMAP,
HAPTICS:HAPTICS,
init:init,
dispose:dispose,
onShot:function(cb){return on('shot',cb);},
onAction:function(cb){return on('action',cb);},
onLoftChange:function(cb){return on('loft',cb);},
press:press,
pressAdv:pressAdv,
touchBegin:touchBegin,touchEnd:touchEnd,pending:pending,flushPending:flushPending,
action:emitAction,
setLoftToggle:setLoftToggle,
setLoftHold:function(v){setLoftHeld('touch',!!v);},
getLoftToggle:getLoftToggle,
isLofted:isLofted,
setEnabled:function(v){st.enabled= !!v;},


setSuspended:function(v){st.suspended= !!v;if(st.suspended)releaseAll();},
isSuspended:function(){return!!st.suspended;},
setMirror:function(v){st.mirror= !!v;},
isMirrored:function(){return!!st.mirror;},
isEnabled:function(){return st.enabled;},
enableBackTrap:enableBackTrap,
isBackTrapEnabled:function(){return st.backTrap;},
nativeBack:nativeBack,
vibrate:vibrate,
hapticPlan:hapticPlan,
setHaptics:setHaptics,
setHapticsStrength:setHapticsStrength,
getHapticsStrength:function(){return st.hapticsStrength===undefined?0.7:st.hapticsStrength;},
getHaptics:function(){return st.haptics;},
releaseAll:releaseAll,

autoTiming:autoTiming
};

var appVersion=bridgeCall('appVersion');

var bridgePlatform=bridgeCall('platform');
TC.Native={
available: !!bridge,
platform:bridge?(bridgePlatform==='ios'?'ios':'android'):'web',


deviceWord:function(){
try{
var sc=root.screen||{},w= +sc.width|| +root.innerWidth||0,hgt= +sc.height|| +root.innerHeight||0;
return!(w>0&&hgt>0)||Math.min(w,hgt)<600?'phone':'device';
}catch(e){return'phone';}
},
appVersion:typeof appVersion==='string'&&appVersion?appVersion:null,
keepAwake:keepAwake,
vibrate:vibrate,
exit:exitApp,
safeInsets:function(){return bridge?readInsets():{top:0,right:0,bottom:0,left:0};},


fontScale:function(){
var v=Number(bridgeCall('fontScale'));
return isFinite(v)&&v>0.5&&v<4?v:1;
},



canShareFile:bridgeHas('shareFile'),



share:function(o){
o=o||{};
var text=String(o.text||''),title=String(o.title||'Matchday Cricket'),P=root.Promise;
if(!P)return null;
if(bridgeHas('shareText')){
var ok=false;
try{ok= !!bridge.shareText(text,title);}catch(e){ok=false;}
if(ok)return P.resolve('native');
}
var nv=root.navigator||{};
var copy=function(){
try{if(nv.clipboard&&nv.clipboard.writeText)return nv.clipboard.writeText(text).then(function(){return'copied';},function(){return'failed';});}catch(e){}
return P.resolve('failed');
};
if(nv.share){
try{return nv.share({title:title,text:text}).then(function(){return'shared';},function(err){return err&&err.name==='AbortError'?'cancelled':copy();});}catch(e2){}
}
return copy();
},
shareFile:function(b64,mime,name,text){
if(!bridgeHas('shareFile'))return false;
try{return!!bridge.shareFile(String(b64),String(mime||'application/octet-stream'),String(name||'tonk.bin'),String(text||''));}catch(e){return false;}
},



canCapture:bridgeHas('captureScreen'),
captureScreen:function(cbId){
if(!bridgeHas('captureScreen'))return false;
try{bridge.captureScreen(String(cbId));return true;}catch(e){return false;}
},


deviceInfo:function(){
var s=bridgeCall('deviceInfo');
if(typeof s!=='string'|| !s)return null;
try{var o=JSON.parse(s);return o&&typeof o==='object'?o:null;}catch(e){return null;}
},
refreshInsets:refreshInsets,
notify:(function(){
var waiting=[];
var settle=function(v){var w=waiting;waiting=[];w.forEach(function(fn){try{fn(v);}catch(e){}});};
return{
available:bridgeHas('scheduleNotification'),


schedule:function(id,atMs,title,body,route){
if(!bridgeHas('scheduleNotification'))return false;
var a=[String(id),Number(atMs)||0,String(title||''),String(body||'')];
if(route){try{return bridge.scheduleNotification(a[0],a[1],a[2],a[3],String(route))===true;}catch(e0){}}
try{return bridge.scheduleNotification(a[0],a[1],a[2],a[3])===true;}catch(e){return false;}
},

takeRoute:function(){
var r=bridgeCall('takeNotifyRoute');
if(typeof r!=='string'|| !r)return null;
try{var o=JSON.parse(r);return o&&typeof o.route==='string'&&o.route?{id:String(o.id||''),route:o.route}:null;}catch(e){return null;}
},
cancel:function(id){
if(!bridgeHas('cancelNotification'))return false;
try{return bridge.cancelNotification(String(id))===true;}catch(e){return false;}
},
enabled:function(){return bridgeCall('notificationsEnabled')===true;},

state:function(){var r=bridgeCall('notificationsState');return r==='on'||r==='blocked'||r==='ask'?r:'';},
openSettings:function(){return bridgeCall('openNotificationSettings')===true;},
requestPermission:function(){
var Pr=root.Promise;
if(!Pr)return null;
if(!bridgeHas('requestNotificationPermission'))return Pr.resolve({granted:false,asked:false});
var now=bridgeCall('requestNotificationPermission');
if(now!=='ask')return Pr.resolve({granted:now==='granted',asked:false});


return new Pr(function(resolve){
var t=setTimeout(function(){resolve({granted:false,asked:true,timeout:true});},120000);
waiting.push(function(v){clearTimeout(t);resolve({granted: !!(v&&v.granted),asked:true});});
});
},
_answer:function(v){settle(v);}
};
})()
};

if(TC.Native.appVersion)TC.VERSION=TC.Native.appVersion;


var rdoc=root.document;
if(rdoc&&rdoc.addEventListener){
if(bridge&&rdoc.documentElement){
try{rdoc.documentElement.classList.add('tc-native-app');}catch(e){}
refreshInsets();
if(root.addEventListener)root.addEventListener('resize',function(){refreshInsets();},false);
}
rdoc.addEventListener('visibilitychange',onNativeVisibility,false);
}
})(typeof window!=='undefined'?window:globalThis);
