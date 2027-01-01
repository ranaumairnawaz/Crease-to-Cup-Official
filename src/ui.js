






































































































































































(function(TC){
'use strict';

var UI={};
var U=TC.Util||{};
var hasOwn=Object.prototype.hasOwnProperty;


function now(){return U.now?U.now():Date.now();}
function evTime(ev){return U.eventTime?U.eventTime(ev):now();}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function isNum(v){return typeof v==='number'&&isFinite(v);}



var OFF_NOTCHES=[-80,-50,-20,0,20,50,80];
function offNotch(v){
v=Math.round(Number(v)||0);
var best=0;
for(var i=0;i<OFF_NOTCHES.length;i++)if(Math.abs(OFF_NOTCHES[i]-v)<Math.abs(best-v))best=OFF_NOTCHES[i];
return best;
}
function offWords(v){
var n=offNotch(v),a=Math.abs(n),dir=n<0?'EARLIER':'LATER';
return n===0?'AS IS':a<=20?'A TOUCH '+dir:a<=50?dir:'A LOT '+dir;
}

function offMiss(mean){
var n=offNotch(-mean),a=Math.abs(n),side=mean>0?'late':'early';
return n===0?'':a<=20?'a touch '+side:a<=50?side:'way too '+side;
}

function landPhone(w,h){return w>h&&h<=560;}


var CORRIDOR=[0.42,0.6];


function tourOn(){
var p=TC.Params||{},F=TC.Config&&TC.Config.FEATURES;
if(p.tour==='1'||p.tour==='')return true;
if(p.tour==='0')return false;
return!F||F.tonkTour!==false;
}
function upper(s){return s===null||s===undefined?'':String(s).toUpperCase();}
function fmt1(v){
if(typeof v==='string')return v;
if(!isNum(v))return'0.0';
return U.fmt1?U.fmt1(v):(Math.round(v*10)/10).toFixed(1);
}
function hashStr(s){
s=String(s||'');
if(U.hashString)return U.hashString(s);
var hh=2166136261>>>0;
for(var i=0;i<s.length;i++){hh^=s.charCodeAt(i);hh=Math.imul(hh,16777619);}
return hh>>>0;
}
function rngFrom(seed){
if(U.makeRng)return U.makeRng(seed);
var a=seed>>>0;
var r=function(){a=(a*1664525+1013904223)>>>0;return a/4294967296;};
r.range=function(lo,hi){return lo+(hi-lo)*r();};
r.pick=function(arr){return arr[Math.floor(r()*arr.length)];};
return r;
}
function safeColor(c,fallback){
return(typeof c==='string'&& /^#[0-9a-f]{3,8}$/i.test(c))?c:fallback;
}
function nameOf(p){
if(!p)return'';
if(typeof p==='string')return p;
return p.short||p.name||'';
}


function scName(b,nm,mark){
var full=String(nm||''),short=String((b&&b.short)||''),txt=full,m=String(mark||'');


var narrow=false;
try{narrow=(window.innerWidth||400)<360;}catch(e){narrow=false;}
if((full.length>16||(narrow&&(full+m).length>12))&&short&&short.length<full.length){
var pre=full.slice(0,full.length-short.length).trim(),words=pre.split(/\s+/),last=words[words.length-1]||'';
txt=full.slice(full.length-short.length)===short&&last?last.charAt(0)+'. '+short:short;
if(narrow&&(txt+m).length>12)txt=short;
}
txt=nameText(upper(txt))+(mark||'');
return h('span','c-name-fit tc-fit',null,h('b','tc-name',{text:txt,style:{'--n':String(Math.max(8,txt.length))}}));
}



var PARTICLES={VAN:1,VON:1,DER:1,DEN:1,DE:1,DU:1,DA:1,DI:1,DOS:1,DEL:1,LA:1,LE:1,TEN:1,TER:1,ST:1,'ST.':1};
function surnameOnly(s){
s=s===null||s===undefined?'':String(s).replace(/^\s+|\s+$/g,'');
var w=s.split(/\s+/),end=w.length,i;
while(end>1&& !/^[A-Za-zÀ-\u024f]/.test(w[end-1]))end--;
i=end-1;
while(i>0&&PARTICLES[String(w[i-1]).toUpperCase()])i--;
if(i>0)return w.slice(i).join(' ');
var hy=w[0].indexOf('-');
return hy>1&&end===1?w[0].slice(0,hy)+(w.length>1?' '+w.slice(1).join(' '):''):s;
}


function nameText(s){
s=s===null||s===undefined?'':String(s);
try{if(TC.ProUI&&TC.ProUI.kit&&typeof TC.ProUI.kit.nameText==='function')return TC.ProUI.kit.nameText(s);}catch(e){}
return s;
}


var SEP_RE=new RegExp(' '+String.fromCharCode(183)+' ','g'),SEP_TO=String.fromCharCode(160,183,32);
function sepText(s){return(s===null||s===undefined?'':String(s)).replace(SEP_RE,SEP_TO);}

function ocTestText(s){return sepText(s).replace(/([A-Z]) (\d)/g,'$1'+String.fromCharCode(160)+'$2');}



var UI_PREFS_KEY='tonk.ui.v1';
function uiPrefs(){
var v=null;
try{v=U.store?U.store.get(UI_PREFS_KEY,null):JSON.parse(window.localStorage.getItem(UI_PREFS_KEY)||'null');}catch(e){v=null;}
return v&&typeof v==='object'?v:{};
}
function saveUiPrefs(p){
try{if(U.store)U.store.set(UI_PREFS_KEY,p);else window.localStorage.setItem(UI_PREFS_KEY,JSON.stringify(p));}catch(e){}
}
var motionPref=(function(){var p=uiPrefs();return p.reduceMotion===true?true:p.reduceMotion===false?false:null;})();
function systemReduced(){
try{return!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);}
catch(e){return false;}
}
function reducedMotion(){return motionPref===null?systemReduced():motionPref;}
function applyMotionClass(){
try{
var de=document.documentElement;
de.classList[reducedMotion()?'add':'remove']('tc-rm');
de.classList[motionPref===false?'add':'remove']('tc-rm-off');
}catch(e){}
}

function setReduceMotion(v){
motionPref=v===true?true:v===false?false:null;
var p=uiPrefs();
if(motionPref===null)delete p.reduceMotion;else p.reduceMotion=motionPref;
saveUiPrefs(p);
applyMotionClass();
}
applyMotionClass();





var ORIENT_IDS=['landscape'];

function orientDefault(){return'landscape';}
function orientPref(){return'landscape';}



(function orientKeep(){
try{
var p=uiPrefs();
p.orientation='landscape';
p.orientV=3;
saveUiPrefs(p);
}catch(e){}
})();
function nativeOrient(){
try{var N=window.TonkNative;return N&&typeof N.setOrientation==='function'?N:null;}catch(e){return null;}
}

function orientUseful(){
if(nativeOrient())return true;
try{return!!(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches&& !window.matchMedia('(hover: hover)').matches);}
catch(e){return false;}
}
function applyOrientation(mode){
mode='landscape';
var N=nativeOrient();
if(N){try{N.setOrientation(mode);}catch(e){}return;}
try{
var o=window.screen&&screen.orientation;
if(o&&typeof o.lock==='function'){
var pr=o.lock('landscape');
if(pr&&typeof pr.catch==='function')pr.catch(function(){});
}
}catch(e){}
}
function setOrientation(mode){
mode='landscape';
var p=uiPrefs();
p.orientation=mode;
saveUiPrefs(p);
applyOrientation(mode);
}
applyOrientation('landscape');
function sfx(name,opts){
try{if(TC.Audio&&TC.Audio.play)TC.Audio.play(name,opts);}catch(e){}
}

function sfxAlt(name,fallback,opts){
try{
var A=TC.Audio;
if(!A|| !A.play)return;
if(typeof A.has==='function'&& !A.has(name)){if(fallback)A.play(fallback,opts);return;}
A.play(name,opts);
}catch(e){}
}
var audioUnlocked=false;
function unlockAudio(){
if(audioUnlocked)return;
audioUnlocked=true;
try{if(TC.Audio&&TC.Audio.unlock)TC.Audio.unlock();}catch(e){}
}
function call(name){
var fn=S.handlers&&S.handlers[name];
if(typeof fn!=='function')return undefined;
var args=Array.prototype.slice.call(arguments,1);
try{return fn.apply(null,args);}
catch(e){if(window.console)console.error('[TC.UI] handler '+name+' threw',e);}
return undefined;
}


function h(tag,cls,attrs,kids){
var el=document.createElement(tag);
if(cls)el.className=cls;
if(attrs){
for(var k in attrs){
if(!hasOwn.call(attrs,k))continue;
var v=attrs[k];
if(v===null||v===undefined||v===false)continue;
if(k==='text')el.textContent=v;
else if(k==='html')el.innerHTML=v;
else if(k==='style'){for(var sk in v)if(hasOwn.call(v,sk))el.style.setProperty(sk,v[sk]);}
else el.setAttribute(k,v===true?'':String(v));
}
}
if(kids!==undefined&&kids!==null)append(el,kids);
return el;
}
function append(el,kids){
if(!Array.isArray(kids))kids=[kids];
for(var i=0;i<kids.length;i++){
var k=kids[i];
if(k===null||k===undefined||k===false)continue;
el.appendChild(typeof k==='string'||typeof k==='number'?document.createTextNode(String(k)):k);
}
return el;
}
function setText(el,txt){
if(!el)return;
txt=txt===null||txt===undefined?'':String(txt);
if(el.textContent!==txt)el.textContent=txt;
}
function toggle(el,cls,on){if(el)el.classList[on?'add':'remove'](cls);}


function a11yDialog(card,o){var X=TC.A11y;if(X&&typeof X.dialog==='function'){try{return X.dialog(card,o);}catch(e){}}return{close:function(){}};}
function a11yScreen(el){var X=TC.A11y;if(X&&typeof X.screen==='function'){try{X.screen(el);}catch(e){}}}







var FL={jobs:[],late:[],keys:{},anims:[],armed:false};
function flArm(){if(!FL.armed){FL.armed=true;Promise.resolve().then(flushWrites);}}


function afterWrites(key,fn,late){
if(FL.keys[key])return;
FL.keys[key]=1;
(late?FL.late:FL.jobs).push(fn);
flArm();
}
function flushWrites(){
FL.armed=false;
var jobs=FL.jobs.concat(FL.late),i;
FL.jobs=[];FL.late=[];FL.keys={};
for(i=0;i<jobs.length;i++){try{jobs[i]();}catch(e){warnOnce('afterWrites',e);}}
var q=FL.anims,keep=[];
FL.anims=[];
for(i=0;i<q.length;i+=2)if(q[i].isConnected&&q[i].classList.contains(q[i+1])){q[i].classList.remove(q[i+1]);keep.push(q[i],q[i+1]);}

for(i=0;i<keep.length;i+=2){if(typeof keep[i].getAnimations==='function')keep[i].getAnimations();else void keep[i].offsetWidth;}
for(i=0;i<keep.length;i+=2)keep[i].classList.add(keep[i+1]);
}
var warned={};
function warnOnce(where,e){if(warned[where])return;warned[where]=true;if(window.console)console.warn('[TC.UI] '+where+': '+(e&&e.message?e.message:e));}

function skipWords(){return(TC.SkipTap&&TC.SkipTap.WORDS)||'TAP TO SKIP';}
function skipChip(){return(TC.SkipTap&&TC.SkipTap.CHIP)||'tc-skipchip';}

function restartAnim(el,cls){
if(!el)return;
if(!el.classList.contains(cls))el.classList.add(cls);
for(var i=0;i<FL.anims.length;i+=2)if(FL.anims[i]===el&&FL.anims[i+1]===cls)return;
FL.anims.push(el,cls);
flArm();
}

function flash(el,ms){
if(!el)return;
restartAnim(el,'is-flash');
clearTimeout(el.__tcFlash);
el.__tcFlash=setTimeout(function(){el.classList.remove('is-flash');},ms||240);
}




function onGone(el,fn){
var prev=el.__gone;
el.__gone=prev?function(){prev();fn();}:fn;
el.setAttribute('data-gone','');
return el;
}
function runGone(el){
var f=el.__gone;
if(!f)return;
el.__gone=null;
el.removeAttribute('data-gone');
try{f();}catch(e){}
}
function removeEl(el){
if(!el)return;
if(el.querySelectorAll){var list=el.querySelectorAll('[data-gone]');for(var i=0;i<list.length;i++)runGone(list[i]);}
if(el.__gone)runGone(el);
if(el.parentNode)el.parentNode.removeChild(el);
}
function later(fn,ms){return setTimeout(fn,ms);}




function raf(fn){return window.requestAnimationFrame?window.requestAnimationFrame(fn):setTimeout(fn,16);}
function caf(id){if(window.cancelAnimationFrame)window.cancelAnimationFrame(id);else clearTimeout(id);}
var STAGGER_MAX=12;


function stagger(container,selector,start){
if(!container)return container;
var list=selector?container.querySelectorAll(selector):container.children;
var n=isNum(start)?start:0;
for(var i=0;i<list.length;i++){
var el=list[i];
if(!el||el.nodeType!==1||el.hidden)continue;
el.style.setProperty('--i',String(Math.min(n,STAGGER_MAX)));
el.classList.add('tx-item');
n++;
}
return container;
}


function countUp(el,to,o){
o=o||{};
if(!el)return{finish:function(){}};
if(el.__tcRoll)el.__tcRoll.finish();
var from=isNum(o.from)?o.from:0,ms=isNum(o.ms)?o.ms:420;
var fmt=typeof o.fmt==='function'?o.fmt:function(v){return String(Math.round(v));};
var pre=o.prefix||'',suf=o.suffix||'';
var id=0,done=false;
var handle={
finish:function(){
if(done)return;
done=true;
caf(id);
if(el.__tcRoll===handle)el.__tcRoll=null;
setText(el,pre+fmt(to)+suf);
}
};
if(!isNum(to)||ms<=0||from===to||reducedMotion()){handle.finish();return handle;}
el.__tcRoll=handle;
var t0=now();
setText(el,pre+fmt(from)+suf);
(function tick(){
if(done)return;
var t=clamp((now()-t0)/ms,0,1),e=1-Math.pow(1-t,3);
setText(el,pre+fmt(from+(to-from)*e)+suf);
if(t<1)id=raf(tick);else handle.finish();
})();
return handle;
}

function rollText(el,text,o){
text=text===null||text===undefined?'':String(text);
var m= /\d+/.exec(text);
if(!el)return{finish:function(){}};
if(!m){if(el.__tcRoll)el.__tcRoll.finish();setText(el,text);return{finish:function(){}};}
o=o||{};
return countUp(el,Number(m[0]),{from:isNum(o.from)?o.from:0,ms:o.ms,prefix:text.slice(0,m.index),suffix:text.slice(m.index+m[0].length)});
}
function bump(el){if(el&& !reducedMotion())restartAnim(el,'tx-bump');}

function enter(el,kind){
if(!el)return el;
var cls='tx-in-'+(kind||'rise');
if(reducedMotion())return el;
restartAnim(el,cls);
clearTimeout(el.__tcEnter);
el.__tcEnter=later(function(){el.classList.remove(cls);},400);
return el;
}

var IND={q:[],armed:false};
function indQueue(fn){IND.q.push(fn);if(!IND.armed){IND.armed=true;raf(indRun);}}
function indRun(){
IND.armed=false;
var q=IND.q,writes=[],i;
IND.q=[];
for(i=0;i<q.length;i++){try{var w=q[i]();if(w)writes.push(w);}catch(e){warnOnce('indicator',e);}}
for(i=0;i<writes.length;i++){try{writes[i]();}catch(e2){warnOnce('indicator',e2);}}
}




function indicator(group,opts){
opts=opts||{};
if(!group)return{update:function(){},el:null};
if(group.__tcInd)return group.__tcInd;
var sel=opts.item||'.seg-btn';
var ind=h('span','tx-ind',{'aria-hidden':'true'});
group.insertBefore(ind,group.firstChild);
group.classList.add('has-ind');
var placed=false,from=opts.from,tries=0,ro=null;
function items(){
var out=[],kids=group.children;
for(var i=0;i<kids.length;i++)if(kids[i]!==ind&&kids[i].matches&&kids[i].matches(sel))out.push(kids[i]);
return out;
}
function active(){
var l=items();
for(var i=0;i<l.length;i++){
var b=l[i];
if(b.classList.contains('is-on')||b.getAttribute('aria-selected')==='true'||b.getAttribute('aria-checked')==='true')return b;
}
return null;
}
function put(el,instant){
if(instant)ind.classList.add('no-anim');
ind.style.width=el.offsetWidth+'px';
ind.style.height=el.offsetHeight+'px';
ind.style.transform='translate('+el.offsetLeft+'px,'+el.offsetTop+'px)';
if(instant){void ind.offsetWidth;ind.classList.remove('no-anim');}
}
function update(el){
el=el&&el.nodeType===1?el:active();
if(!el|| !el.offsetWidth|| !group.offsetWidth){group.classList.remove('is-ind');placed=false;return;}
if(!placed){
var l=items(),f=isNum(from)?l[from]:null;
from=null;
if(f&&f!==el&&f.offsetWidth&& !reducedMotion()){put(f,true);put(el,false);}
else put(el,true);
placed=true;
}else put(el,reducedMotion());
group.classList.add('is-ind');
}



function firstPlace(){
if(placed)return null;
if(!(group.isConnected&&group.offsetWidth)){if(++tries<30)indQueue(firstPlace);return null;}
if(isNum(from))return function(){if(!placed)update();};
var el=active();
if(!el|| !el.offsetWidth)return function(){if(!placed)group.classList.remove('is-ind');};
var w=el.offsetWidth,ht=el.offsetHeight,x=el.offsetLeft,y=el.offsetTop;
return function(){
if(placed)return;
ind.classList.add('no-anim');
ind.style.width=w+'px';
ind.style.height=ht+'px';
ind.style.transform='translate('+x+'px,'+y+'px)';
placed=true;
group.classList.add('is-ind');
raf(function(){ind.classList.remove('no-anim');});
};
}
indQueue(firstPlace);
try{
if(window.ResizeObserver){


var roDue=false;
ro=new window.ResizeObserver(function(){
if(roDue)return;
roDue=true;
raf(function(){
roDue=false;

if(!group.isConnected){if(ro&& !(group.closest&&group.closest('[data-kept]')))ro.disconnect();return;}
if(!placed){tries=0;indQueue(firstPlace);return;}
var el=active();
if(el&&el.offsetWidth)put(el,true);
});
});
ro.observe(group);
}
}catch(e){ro=null;}
group.__tcInd={update:update,el:ind};
return group.__tcInd;
}




















var HOLD={ms:800,slop:10,travel:28,hintMs:1500,cur:null,wired:false,pid:null,guard:0};
function holdBuzz(p){try{if(TC.Input&&typeof TC.Input.vibrate==='function')TC.Input.vibrate(p);}catch(e){}}
function holdWire(){
if(HOLD.wired)return;
HOLD.wired=true;


var up=function(ev){if(HOLD.pid!==null&&ev.pointerId===HOLD.pid){HOLD.pid=null;HOLD.guard=now()+450;}};
window.addEventListener('pointerup',up,true);
window.addEventListener('pointercancel',up,true);
window.addEventListener('pointerdown',function(){HOLD.guard=0;},true);
window.addEventListener('click',function(ev){
if(HOLD.guard){
var g=HOLD.guard;
HOLD.guard=0;
if(now()<g){ev.stopPropagation();ev.preventDefault();return;}
}
var t=ev.target,el=t&&t.closest?t.closest('.tc-hold'):null,H=el&&el.__tcHold;
if(!H||el.disabled||el.getAttribute('aria-disabled')==='true')return;
ev.stopPropagation();
ev.preventDefault();
H.clicked();
},true);
var drop=function(){if(HOLD.cur)HOLD.cur.cancel();};
document.addEventListener('visibilitychange',function(){if(document.hidden)drop();});
window.addEventListener('blur',drop);
window.addEventListener('pagehide',drop);
}






function noHolds(){try{return document.documentElement.classList.contains('tc-nohold');}catch(e){return false;}}
var ASK={close:null,guard:400,m:14};

function askYes(o){
if(o&&o.confirm)return o.confirm;
var m= /^HOLD TO\s+(.+)$/.exec(String((o&&o.hint)||'HOLD TO SIM').trim());
return m?m[1].replace(/[.\u2026\s]+$/,''):'GO AHEAD';
}

function askPlace(card,from){
var W=window.innerWidth||360,H=window.innerHeight||640,m=ASK.m;
var cw=card.offsetWidth,ch=card.offsetHeight,x=(W-cw)/2,y=(H-ch)/2;
var r=from&&from.isConnected&&from.getBoundingClientRect?from.getBoundingClientRect():null;
if(r&&r.width>0&&r.height>0){
var c=[
{room:r.top-2*m-ch,area:r.top*W,x:(W-cw)/2,y:(r.top-ch)/2},
{room:H-r.bottom-2*m-ch,area:(H-r.bottom)*W,x:(W-cw)/2,y:r.bottom+(H-r.bottom-ch)/2},
{room:Math.min(r.left-2*m-cw,H-2*m-ch),area:r.left*H,x:(r.left-cw)/2,y:(H-ch)/2},
{room:Math.min(W-r.right-2*m-cw,H-2*m-ch),area:(W-r.right)*H,x:r.right+(W-r.right-cw)/2,y:(H-ch)/2}
].filter(function(k){return k.room>=0;}).sort(function(a,b){return b.area-a.area;});
if(c.length){x=c[0].x;y=c[0].y;}
}
card.style.left=Math.round(clamp(x,m,Math.max(m,W-cw-m)))+'px';
card.style.top=Math.round(clamp(y,m,Math.max(m,H-ch-m)))+'px';
}


function ask(o){
o=o||{};
if(ASK.close)ASK.close('gone');
var t0=now(),done=false,poll=0,back=document.activeElement,ax=null;
var yesB=h('button','btn btn-primary tc-ask-yes',{type:'button',text:o.yes||'GO AHEAD'});
var noB=h('button','btn btn-secondary tc-ask-no',{type:'button',text:o.no||'GO BACK'});
var card=h('div','tc-ask-card',{role:'alertdialog','aria-modal':'true','aria-labelledby':'tc-ask-t',tabindex:'-1'},[
h('h2','tc-ask-t',{id:'tc-ask-t',text:o.title||'ARE YOU SURE?'}),
o.line?h('p','tc-ask-line',{text:o.line}):null,
h('div','tc-ask-row',null,[noB,yesB])
]);
var wrap=h('div','tc-ask',{'data-noskip':''},card);
function onKey(ev){
if(ev.key==='Escape'||ev.key==='Esc'){ev.preventDefault();ev.stopPropagation();close('no');return;}
if(ev.key==='Tab'){
ev.preventDefault();
(document.activeElement===noB?yesB:noB).focus();
}
}
function onVis(){if(document.hidden)close('gone');}
function onSize(){askPlace(card,o.from);}
function close(how){
if(done)return;
done=true;
clearInterval(poll);
if(ax)ax.close();
document.removeEventListener('keydown',onKey,true);
document.removeEventListener('visibilitychange',onVis);
window.removeEventListener('resize',onSize);
if(wrap.parentNode)wrap.parentNode.removeChild(wrap);
if(ASK.close===close)ASK.close=null;
if(how==='yes'){
if(typeof o.onYes==='function'){try{o.onYes();}catch(e){if(window.console)console.error('[TC.UI] ask onYes threw',e);}}
return;
}
if(how==='no')sfx('ui_back',{volume:0.5});
if(typeof o.onNo==='function'){try{o.onNo(how);}catch(e){}}
if(back&&back.isConnected&&typeof back.focus==='function'){try{back.focus({preventScroll:true});}catch(e){}}
}

var stopEv=function(ev){ev.stopPropagation();};
wrap.addEventListener('pointerdown',stopEv);
wrap.addEventListener('pointerup',stopEv);
wrap.addEventListener('click',function(ev){
ev.stopPropagation();ev.preventDefault();
if(now()-t0<ASK.guard)return;
var t=ev.target;
if(yesB.contains(t)){sfxAlt('ui_confirm','ui_tap');close('yes');}
else if(noB.contains(t)|| !card.contains(t))close('no');
});
document.addEventListener('keydown',onKey,true);
document.addEventListener('visibilitychange',onVis);
window.addEventListener('resize',onSize);
poll=setInterval(function(){
var ok=true;
if(typeof o.alive==='function'){try{ok= !!o.alive();}catch(e){ok=false;}}
if(!ok)close('gone');
},250);
ASK.close=close;
document.body.appendChild(wrap);
askPlace(card,o.from);
sfx('ui_tap',{volume:0.5});
holdBuzz('tap');
ax=a11yDialog(card,{wrap:wrap,focus:card,from:back});
return{close:function(){close('gone');},el:wrap};
}
function holdRelabelAll(){
try{[].forEach.call(document.querySelectorAll('.tc-hold'),function(b){if(b.__tcHold&&b.__tcHold.relabel)b.__tcHold.relabel();});}catch(e){}
}
function hold(el,o){
o=o||{};
if(!el||el.nodeType!==1)return{cancel:function(){},reset:function(){},holding:function(){return false;},el:null};
if(el.__tcHold){if(typeof o.onDone==='function')el.__tcHold.onDone=o.onDone;return el.__tcHold;}
holdWire();
var ms=isNum(o.ms)&&o.ms>=300?o.ms:HOLD.ms;
var fill=h('i','hold-fill',{'aria-hidden':'true'});
var tag=o.tag===false?null:h('i','hold-tag',{'aria-hidden':'true',text:o.tag||'HOLD'});


var hint=h('i','hold-hint',{'aria-hidden':'true'},[h('i','hold-hint-t',{text:o.hint||'HOLD TO SIM'}),h('i','hold-busy-t',{text:o.busy||'SIMMING\u2026'})]);
el.insertBefore(fill,el.firstChild);
if(tag)el.appendChild(tag);
el.appendChild(hint);
el.classList.add('tc-hold');
var H={el:el,onDone:o.onDone};
var st={pid:null,key:null,keys:{},t0:0,x:0,y:0,raf:0,fired:false,up: -1e9,hintT:0,firedT:0,teaseT:0};

var base=o.label||el.getAttribute('aria-label')||'';
function words(){
if(base)return base;
var out='';
(function walk(n){
for(var c=n.firstChild;c;c=c.nextSibling){
if(c.nodeType===3)out+=c.nodeValue;
else if(c.nodeType===1&&c.getAttribute('aria-hidden')!=='true'){out+=' ';walk(c);out+=' ';}
}
})(el);
out=out.replace(/\s+/g,' ').trim().toLowerCase();
return out.charAt(0).toUpperCase()+out.slice(1);
}
function relabel(){
var w=words().replace(/[.\u2026\s]+$/,''),l=(w?w+'. ':'')+(noHolds()?'Asks to confirm.':'Press and hold.');
if(el.getAttribute('aria-label')!==l)el.setAttribute('aria-label',l);
}
relabel();
if(!o.label&& !base&&window.MutationObserver){
try{new window.MutationObserver(relabel).observe(el,{childList:true,characterData:true,subtree:true});}catch(e){}
}
function alive(){
if(!el.isConnected||el.hidden||el.disabled||el.getAttribute('aria-disabled')==='true'||
el.getAttribute('aria-busy')==='true'||el.classList.contains('is-busy'))return false;
if(typeof o.alive==='function'){try{if(!o.alive(el))return false;}catch(e){return false;}}
if(typeof el.checkVisibility==='function'){
try{return el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true,opacityProperty:true,visibilityProperty:true});}catch(e){}
}
return el.getClientRects().length>0&&getComputedStyle(el).visibility==='visible';
}

function covered(){
var r=el.getBoundingClientRect();
if(!(r.width>1&&r.height>1))return true;
var x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;
if(x<0||y<0||x>=(window.innerWidth||0)||y>=(window.innerHeight||0))return false;
var e=document.elementFromPoint(x,y);
return!!e&&e!==el&& !el.contains(e);
}
function off(ev){
var r=el.getBoundingClientRect(),s=HOLD.slop,dx=ev.clientX-st.x,dy=ev.clientY-st.y;
return ev.clientX<r.left-s||ev.clientX>r.right+s||ev.clientY<r.top-s||ev.clientY>r.bottom+s||
dx*dx+dy*dy>HOLD.travel*HOLD.travel;
}

function paint(p){var v='inset(0 '+((1-p)*100).toFixed(2)+'% 0 0)';fill.style.webkitClipPath=v;fill.style.clipPath=v;el.style.setProperty('--hold-p',p.toFixed(3));}
function drain(){fill.style.webkitClipPath='';fill.style.clipPath='';el.style.removeProperty('--hold-p');}
function hideHint(){clearTimeout(st.hintT);st.hintT=0;el.classList.remove('is-hint');el.classList.remove('is-nudge');}
function showHint(){
clearTimeout(st.hintT);
el.classList.add('is-hint');
if(!reducedMotion())restartAnim(el,'is-nudge');
st.hintT=later(hideHint,HOLD.hintMs);
}
function frame(){
st.raf=0;
if(st.pid===null&&st.key===null)return;
if(!alive()||covered()){stop(false);return;}
var p=clamp((now()-st.t0)/ms,0,1);
paint(p);
if(p>=1)fire();else st.raf=raf(frame);
}
function start(pid,key,ev){
if(noHolds()||st.pid!==null||st.key!==null|| !alive())return false;
if(HOLD.cur&&HOLD.cur!==H)HOLD.cur.cancel();
hideHint();clearTimeout(st.teaseT);
clearTimeout(st.firedT);
el.classList.remove('is-fired');
st.fired=false;st.pid=pid;st.key=key;st.t0=now();
st.x=ev&&isNum(ev.clientX)?ev.clientX:0;st.y=ev&&isNum(ev.clientY)?ev.clientY:0;
HOLD.cur=H;
if(pid!==null)HOLD.pid=pid;
el.classList.add('is-holding');
paint(0);
holdBuzz('tap');
sfx('ui_tap',{volume:0.5});
st.raf=raf(frame);
return true;
}
function stop(hint){
if(st.raf){caf(st.raf);st.raf=0;}
var pid=st.pid;
st.pid=null;st.key=null;
if(HOLD.cur===H)HOLD.cur=null;
if(pid!==null){try{if(el.hasPointerCapture&&el.hasPointerCapture(pid))el.releasePointerCapture(pid);}catch(e){}}
if(st.fired)return;
el.classList.remove('is-holding');


if(hint){paint(0.34);clearTimeout(st.teaseT);st.teaseT=later(function(){if(st.pid===null&&st.key===null&& !st.fired)drain();},520);showHint();return;}
drain();
}
function fire(){
st.fired=true;
if(HOLD.cur===H)HOLD.cur=null;
el.classList.remove('is-holding');
el.classList.add('is-fired');
holdBuzz(24);
sfxAlt('ui_confirm','ui_tap');
clearTimeout(st.firedT);
st.firedT=later(function(){el.classList.remove('is-fired');drain();},420);
if(typeof H.onDone==='function'){
try{H.onDone(el);}catch(e){if(window.console)console.error('[TC.UI] hold onDone threw',e);}
}
}
el.addEventListener('pointerdown',function(ev){
if(ev.isPrimary===false||(ev.button!==undefined&&ev.button>0))return;
if(!start(ev.pointerId,null,ev))return;
try{el.setPointerCapture(ev.pointerId);}catch(e){}
});
el.addEventListener('pointermove',function(ev){if(ev.pointerId===st.pid&& !st.fired&&off(ev))stop(false);});
el.addEventListener('pointerup',function(ev){
if(ev.pointerId!==st.pid)return;
st.up=now();
stop(!st.fired&& !off(ev));
});
el.addEventListener('pointercancel',function(ev){if(ev.pointerId===st.pid)stop(false);});
el.addEventListener('lostpointercapture',function(ev){if(ev.pointerId===st.pid)stop(false);});
el.addEventListener('contextmenu',function(ev){ev.preventDefault();});
function keyOf(ev){return ev.key==='Enter'?'Enter':ev.key===' '||ev.key==='Spacebar'||ev.code==='Space'?'Space':null;}
el.addEventListener('keydown',function(ev){
var k=keyOf(ev);
if(!k||ev.ctrlKey||ev.metaKey||ev.altKey)return;
ev.preventDefault();ev.stopPropagation();
st.keys[k]=true;
if(!ev.repeat)start(null,k,null);
});
el.addEventListener('keyup',function(ev){
var k=keyOf(ev);
if(!k|| !st.keys[k])return;
delete st.keys[k];
ev.preventDefault();ev.stopPropagation();
if(noHolds()&&st.key===null){H.ask();return;}
if(k!==st.key)return;
st.up=now();
stop(!st.fired);
});
el.addEventListener('blur',function(){st.keys={};if(st.key!==null)stop(false);});

H.clicked=function(){
if(noHolds()){H.ask();return;}
if(st.pid===null&&st.key===null&&now()-st.up>800)showHint();
};

H.ask=function(){
if(!alive())return null;
var t=words().replace(/[.\u2026\s]+$/,'');
return ask({from:el,title:(t?t.toUpperCase():'ARE YOU SURE')+'?',yes:askYes(o),no:o.no||'GO BACK',
alive:function(){return alive();},
onYes:function(){if(!alive())return;paint(1);fire();st.fired=false;}});
};
H.relabel=relabel;
H.cancel=function(){if(st.pid!==null||st.key!==null)stop(false);};
H.reset=function(){
H.cancel();
hideHint();clearTimeout(st.teaseT);
clearTimeout(st.firedT);
st.fired=false;
el.classList.remove('is-fired');
el.classList.remove('is-holding');
drain();
};
H.holding=function(){return st.pid!==null||st.key!==null;};
el.__tcHold=H;
return H;
}
var fx={reduced:reducedMotion,stagger:stagger,countUp:countUp,roll:rollText,bump:bump,enter:enter,indicator:indicator,
hold:hold,
noHolds:noHolds,ask:ask};


function arrowSVG(deg){
var d='M16 40h34V20l36 30-36 30V60H16z';
var rot='rotate('+deg+' 50 50)';
return'<svg class="ic-arrow" viewBox="0 0 100 100" aria-hidden="true" focusable="false">'+
'<g transform="translate(0 5)"><path class="ic-arrow-sh" d="'+d+'" transform="'+rot+'"/></g>'+
'<path class="ic-arrow-fg" d="'+d+'" transform="'+rot+'"/></svg>';
}
var STAR_PATH='M12 1.6l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.6 5.7 21l1.3-7.1L1.8 9l7.1-.9z';

var PRIVACY_URL='https://creasetocap.com/privacy.html';
var ICONS={
bag:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5.2 8.4h13.6l-1 11.8a1.6 1.6 0 01-1.6 1.4H7.8a1.6 1.6 0 01-1.6-1.4z" fill="currentColor"/><path d="M8.8 10.4V7a3.2 3.2 0 016.4 0v3.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
star:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="'+STAR_PATH+'"/></svg>',
pause:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="5.5" y="4.5" width="4.6" height="15" rx="1.2"/><rect x="13.9" y="4.5" width="4.6" height="15" rx="1.2"/></svg>',
back:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 4.5L7.5 12l7.5 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
next:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 4.5l7.5 7.5L9 19.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
check:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.5 12.5l5 5 10-11" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
ball:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" fill="#B81E2A" stroke="#0E1210" stroke-width="1.6"/><path d="M8.2 3.2c2.6 5.4 2.6 12.2 0 17.6M15.8 3.2c-2.6 5.4-2.6 12.2 0 17.6" fill="none" stroke="#F4ECD8" stroke-width="1.3" stroke-dasharray="1.6 1.4"/></svg>',
sound:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.5 9.2h3.8L12.5 5v14l-5.2-4.2H3.5z" fill="currentColor"/><path d="M15.6 8.6a4.8 4.8 0 010 6.8M18.3 6a8.6 8.6 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
haptics:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="7.5" y="3.5" width="9" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 8.5v7M20 8.5v7M1.8 10.5v3M22.2 10.5v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
gfx:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 18.5l5.5-7 4 4.8 3-3.6 5.5 5.8z" fill="currentColor"/><circle cx="16.5" cy="7" r="2.4" fill="currentColor"/></svg>',
level:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="14" width="4" height="6.5" rx="1" fill="currentColor"/><rect x="10" y="9.5" width="4" height="11" rx="1" fill="currentColor"/><rect x="17" y="4" width="4" height="16.5" rx="1" fill="currentColor"/></svg>',
crowd:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="5.6" cy="9.4" r="2.5" fill="currentColor"/><circle cx="18.4" cy="9.4" r="2.5" fill="currentColor"/><circle cx="12" cy="7.4" r="3" fill="currentColor"/><path d="M1.4 19.6c0-2.9 1.9-5 4.3-5 1.1 0 2.1.4 2.9 1.1M22.6 19.6c0-2.9-1.9-5-4.3-5-1.1 0-2.1.4-2.9 1.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M6.6 20.5c0-3.7 2.4-6.4 5.4-6.4s5.4 2.7 5.4 6.4z" fill="currentColor"/></svg>',
offset:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 13V8.5M9.5 2.8h5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
trash:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l1 13.5h9l1-13.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>',
camera:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7.5h3.2L9 5h6l1.8 2.5H20a1.5 1.5 0 011.5 1.5v9a1.5 1.5 0 01-1.5 1.5H4A1.5 1.5 0 012.5 18V9A1.5 1.5 0 014 7.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13.2" r="3.6" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
bolt:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M13.6 1.8L4.6 13.4h6.2l-1.6 8.8 9.2-12.2h-6.3z" fill="currentColor"/></svg>',
gear:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
help:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M9.2 9.3a2.9 2.9 0 115 2c-.9.8-2.2 1.4-2.2 3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="17.6" r="1.35" fill="currentColor"/></svg>',

book:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.5 5.6c3-1.2 5.8-1 8.5 1 2.7-2 5.5-2.2 8.5-1v13c-3-1.2-5.8-1-8.5 1-2.7-2-5.5-2.2-8.5-1z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 6.6v13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
batbowl:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15.2 2.6l6.2 6.2-9.3 9.3-3.8-.6-.6-3.8z" fill="currentColor"/><path d="M8.4 15.6l-4.6 4.6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><circle cx="6.2" cy="6.2" r="3.2" fill="currentColor"/></svg>',
chase:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/></svg>',
superover:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M13.5 2L5 13.5h6l-1.5 8.5L19 10h-6z" fill="currentColor"/></svg>',
nets:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.5 20.5V6.5L12 3l8.5 3.5v14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M3.5 11.5h17M3.5 16h17M9 4.5v16M15 4.5v16" stroke="currentColor" stroke-width="1.4" opacity=".75"/></svg>',
day:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4.4" fill="currentColor"/><path d="M12 2.2v2.6M12 19.2v2.6M2.2 12h2.6M19.2 12h2.6M5 5l1.8 1.8M17.2 17.2L19 19M5 19l1.8-1.8M17.2 6.8L19 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
night:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15.5 3.2a8.8 8.8 0 105.3 13.9A7.4 7.4 0 0115.5 3.2z" fill="currentColor"/></svg>',
dusk:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5.5 16a6.5 6.5 0 0113 0z" fill="currentColor"/><path d="M2 19h20M12 4v3M4.4 8.4l2 1.8M19.6 8.4l-2 1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
restart:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19.5 12a7.5 7.5 0 11-2.4-5.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M19.8 3.5v4.8H15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
home:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.5 11.5L12 4l8.5 7.5M6 10v10h4.5v-5.5h3V20H18V10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>',
play:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
mic:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
copy:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="8.5" y="8.5" width="11" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15.5 5.5V5a1.5 1.5 0 00-1.5-1.5H6A1.5 1.5 0 004.5 5v9A1.5 1.5 0 006 15.5h.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
upload:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 15.5V4M7 8.5l5-5 5 5M4.5 15v4.5h15V15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
lock:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7.5 10.5V8a4.5 4.5 0 0 1 9 0v2.5M5.5 10.5h13v9.5h-13zM12 14.2v2.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
clipboard:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8.5 5H6.5v16h11V5h-2M9 3.5h6V7H9zM9 11.5h6M9 15h6M9 18.5h3.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
download:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3.5V15M7 10l5 5 5-5M4.5 15v4.5h15V15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
trophy:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 3.5h10v5a5 5 0 01-10 0z" fill="currentColor"/><path d="M7 5.5H3.8v1.8A3.3 3.3 0 007.4 10.6M17 5.5h3.2v1.8a3.3 3.3 0 01-3.6 3.3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 13.5v4M8 20.5h8M9.5 17.5h5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
gift:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="9" width="17" height="4" rx="1" fill="currentColor"/><rect x="5" y="13" width="14" height="8" rx="1" fill="currentColor"/><path d="M12 9v12" stroke="#0E1210" stroke-opacity=".4" stroke-width="2"/><path d="M12 8.8C10.6 5 7 4.4 7 6.6c0 1.6 2.6 2.2 5 2.2zm0 0c1.4-3.8 5-4.4 5-2.2 0 1.6-2.6 2.2-5 2.2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',

podium:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 20.5h18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><rect x="9.2" y="7" width="5.6" height="12.5" rx="1" fill="currentColor"/><rect x="2.8" y="11.5" width="5.2" height="8" rx="1" fill="currentColor"/><rect x="16" y="14" width="5.2" height="5.5" rx="1" fill="currentColor"/><path d="M12 1.6l1 2 2.2.3-1.6 1.5.4 2.2-2-1.1-2 1.1.4-2.2-1.6-1.5 2.2-.3z" fill="currentColor"/></svg>',

flag:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5.5 21.2V3.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M5.5 4.4h12.2l-2.8 4.3 2.8 4.3H5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>',
list:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4.5" y="3.8" width="15" height="17.4" rx="2.2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M9 2.6h6v3.2H9z" fill="currentColor"/><path d="M7.8 10.2l1.4 1.4 2.4-2.6M7.8 15.6l1.4 1.4 2.4-2.6M13.6 10.4h3.2M13.6 15.8h3.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
eye:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M1.8 12S5.7 5.4 12 5.4 22.2 12 22.2 12 18.3 18.6 12 18.6 1.8 12 1.8 12z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.6" fill="currentColor"/></svg>',
replay:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.6 12a7.4 7.4 0 102.3-5.4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M4.2 3.4v4.8H9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.2 8.8v6.4l5.2-3.2z" fill="currentColor"/></svg>',
swap:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 8h14.5M14.5 4l4 4-4 4M20 16H5.5M9.5 12l-4 4 4 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
size:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="2.5" y="12" width="8" height="8" rx="1.6" fill="currentColor"/><rect x="12.5" y="4" width="9" height="16" rx="1.8" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>',
contrast:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>',
opacity:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 3.4a8.6 8.6 0 010 17.2z" fill="currentColor"/></svg>',

stick:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="15" cy="9" r="3.6" fill="currentColor"/><path d="M12 12l2.2-2.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
loft:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 19.5C5.8 9 13.2 4.6 20 6.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 3.4l4.8 3-3 4.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="4.5" cy="20" r="2" fill="currentColor"/></svg>',
marker:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><ellipse cx="12" cy="17" rx="8.5" ry="3.4" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 15.5V3.5M8.5 7l3.5-3.5L15.5 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
up:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 13.5l7-6.5 7 6.5M5 19l7-6.5 7 6.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',

info:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9.6" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="7.4" r="1.7" fill="currentColor"/><path d="M12 11v6.4" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>',
field:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><ellipse cx="12" cy="12" rx="9.6" ry="9.6" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.2 2"/><circle cx="12" cy="5.2" r="1.6" fill="currentColor"/><circle cx="5.6" cy="14.4" r="1.6" fill="currentColor"/><circle cx="18" cy="15.6" r="1.6" fill="currentColor"/></svg>',
focus:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 8.5V4.8A1.8 1.8 0 014.8 3h3.7M15.5 3h3.7A1.8 1.8 0 0121 4.8v3.7M21 15.5v3.7a1.8 1.8 0 01-1.8 1.8h-3.7M8.5 21H4.8A1.8 1.8 0 013 19.2v-3.7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/></svg>',
pace:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.5 17.5a8.5 8.5 0 1117 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M12 17.5l4.2-6.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="17.5" r="2" fill="currentColor"/><path d="M6.2 11.2l1.3 1M17.8 11.2l-1.3 1M12 8.5v1.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',

music:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 17.2V5.6l10-2.1v11.7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="6.6" cy="17.4" rx="3" ry="2.4"/><ellipse cx="16.6" cy="15.3" rx="3" ry="2.4"/></svg>',
text:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2.5 19.5L8 5h1.6l5.5 14.5M4.9 14.2h7.8" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.2 12.3h6M18.2 9.3v6" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>',

rotate:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="2.5" y="11" width="15" height="9" rx="1.8" fill="none" stroke="currentColor" stroke-width="2.1"/><path d="M14.5 2.8a6.6 6.6 0 016.6 6.4" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><path d="M18.6 7.6l2.5 2.3 2.2-2.6" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',

medic:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="4.2" fill="currentColor"/><path d="M12 7.4v9.2M7.4 12h9.2" stroke="#0E1210" stroke-width="3" stroke-linecap="round"/></svg>',

duel:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 20L13.5 10.5M13.5 10.5l2-5 3.2-1.8-1.8 3.2-5 2M20 20l-9.5-9.5M10.5 10.5l-2-5L5.3 3.7l1.8 3.2 5 2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
function icon(name,cls){
return h('span','ic '+(cls||''),{html:ICONS[name]||'','aria-hidden':'true'});
}
function kbdArrow(deg){
return'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h12.5M12.5 6.5L18 12l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" transform="rotate('+deg+' 12 12)"/></svg>';
}



function faceSVG(seed,opts){
opts=opts||{};
var r=rngFrom(hashStr(seed||'nobody'));
var skins=['#F2C9A0','#E6B287','#D39A6E','#B8805A','#8E5B3D','#F4D6B8','#C98F63','#6E4630'];
var hairs=['#2A1B12','#4B2E1C','#6D4527','#A4532A','#C9A266','#171717','#7D7B78','#B84A26'];
var skin=r.pick(skins);
var hair=r.pick(hairs);
var style=r.pick(['bowl','side','bald','long','buzz','curtains','cap']);
var bg=safeColor(opts.bg,'#1E3563');
var shirt=safeColor(opts.shirt,r.pick(['#2E6FD8','#1B2F5E','#FF7A1A','#7A8C7E','#F3F0E6','#B81E2A']));
var look=r.range(-1.6,1.6);
var lid=r.range(0.38,0.55);
var tilt=r.range(-2.2,2.6);
var bags=r()<0.55;
var shade='rgba(60,30,20,.28)';
var s=[];
s.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">');
s.push('<rect width="64" height="64" fill="'+bg+'"/>');
if(style==='long')s.push('<path d="M12 30 Q12 8 32 8 Q52 8 52 30 L54 54 L10 54 Z" fill="'+hair+'"/>');
s.push('<path d="M9 64 Q12 51 32 51 Q52 51 55 64 Z" fill="'+shirt+'"/>');
s.push('<rect x="27" y="45" width="10" height="8" fill="'+skin+'"/>');
s.push('<ellipse cx="14.5" cy="33" rx="3" ry="4.2" fill="'+skin+'"/><ellipse cx="49.5" cy="33" rx="3" ry="4.2" fill="'+skin+'"/>');
s.push('<ellipse cx="32" cy="30.5" rx="17" ry="19.5" fill="'+skin+'"/>');
if(style==='bowl')s.push('<path d="M14 27 Q13 9 32 9 Q51 9 50 27 L50 22 Q41 18.5 32 19 Q23 18.5 14 22 Z" fill="'+hair+'"/>');
if(style==='side')s.push('<path d="M14.5 26 Q14 9 33 9 Q50 9.5 50 24 Q44 15.5 30 16.5 Q22 17.5 14.5 26 Z" fill="'+hair+'"/>');
if(style==='buzz')s.push('<path d="M15 24 Q15 10.5 32 10.5 Q49 10.5 49 24 Q41 16.5 32 16.8 Q23 16.5 15 24 Z" fill="'+hair+'" opacity=".82"/>');
if(style==='long')s.push('<path d="M14 30 Q13 9 32 9 Q51 9 50 30 Q48 20 40 17 Q32 21 22 18 Q15 22 14 30 Z" fill="'+hair+'"/>');
if(style==='curtains')s.push('<path d="M14 28 Q13 9 32 9 Q51 9 50 28 Q46 17 33 16 L32 22 L31 16 Q18 17 14 28 Z" fill="'+hair+'"/>');
if(style==='cap')s.push('<path d="M13.5 24 Q14 8 32 8 Q50 8 50.5 24 Z" fill="'+shirt+'" stroke="#0E1210" stroke-opacity=".35"/><path d="M30 22 Q46 19.5 58 23.5 Q46 26 30 25 Z" fill="'+shirt+'" stroke="#0E1210" stroke-opacity=".35"/>');

var eyes=[[24.5,32],[39.5,32]];
var er=6.4;
for(var i=0;i<2;i++){
var cx=eyes[i][0],cy=eyes[i][1];
if(bags)s.push('<path d="M'+(cx-5.6)+' '+(cy+5.2)+' Q'+cx+' '+(cy+9.6)+' '+(cx+5.6)+' '+(cy+5.2)+'" fill="none" stroke="'+shade+'" stroke-width="1.6"/>');
s.push('<circle cx="'+cx+'" cy="'+cy+'" r="'+er+'" fill="#FBFAF4" stroke="'+shade+'" stroke-width=".8"/>');
s.push('<circle cx="'+(cx+look).toFixed(2)+'" cy="'+(cy+1.4)+'" r="1.45" fill="#0E1210"/>');
var y0=cy-er+2*er*lid;
var dx=Math.sqrt(Math.max(0,er*er-(y0-cy)*(y0-cy)));
var large=lid>0.5?1:0;
s.push('<path d="M'+(cx-dx).toFixed(2)+' '+y0.toFixed(2)+' A'+er+' '+er+' 0 '+large+' 1 '+(cx+dx).toFixed(2)+' '+y0.toFixed(2)+' Z" fill="'+skin+'"/>');
s.push('<path d="M'+(cx-dx).toFixed(2)+' '+y0.toFixed(2)+' L'+(cx+dx).toFixed(2)+' '+y0.toFixed(2)+'" stroke="'+shade+'" stroke-width="1.1" stroke-linecap="round"/>');
}

var by=22.2;
s.push('<path d="M17.5 '+(by+tilt*0.3).toFixed(2)+' L30.5 '+(by-tilt*0.4).toFixed(2)+' L30.5 '+(by+3.1-tilt*0.4).toFixed(2)+' L17.5 '+(by+3.3+tilt*0.3).toFixed(2)+' Z" fill="'+(style==='bald'?'#3A2618':hair)+'"/>');
s.push('<path d="M33.5 '+(by-tilt*0.4).toFixed(2)+' L46.5 '+(by+tilt*0.3).toFixed(2)+' L46.5 '+(by+3.3+tilt*0.3).toFixed(2)+' L33.5 '+(by+3.1-tilt*0.4).toFixed(2)+' Z" fill="'+(style==='bald'?'#3A2618':hair)+'"/>');
s.push('<path d="M31 38.5 Q32.2 40.6 33.6 38.8" fill="none" stroke="'+shade+'" stroke-width="1.2" stroke-linecap="round"/>');
s.push('<path d="M28.2 44.2 H36.2" stroke="#3B211B" stroke-width="1.45" stroke-linecap="round"/>');
s.push('</svg>');
return'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.join(''));
}

function jerseySVG(kit){
kit=kit||{};
var shirt=safeColor(kit.shirt,'#8892A6');
var acc=safeColor(kit.accent,'#F4ECD8');
var tr=safeColor(kit.trousers,'#2B2F36');
var vest=safeColor(kit.vest,null);
return'<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">'+
'<rect x="15" y="38" width="18" height="8" rx="1.5" fill="'+tr+'" stroke="#0E1210" stroke-width="1.8"/>'+
'<path d="M17 5 L6 10.5 L9.5 20.5 L14.5 18.5 L14.5 40 L33.5 40 L33.5 18.5 L38.5 20.5 L42 10.5 L31 5 Q29.5 9.5 24 9.5 Q18.5 9.5 17 5 Z" fill="'+shirt+'" stroke="#0E1210" stroke-width="2" stroke-linejoin="round"/>'+
(!vest&&TC.Kits&&TC.Kits.shirtArt?TC.Kits.shirtArt(kit,'M17 5 L6 10.5 L9.5 20.5 L14.5 18.5 L14.5 40 L33.5 40 L33.5 18.5 L38.5 20.5 L42 10.5 L31 5 Q29.5 9.5 24 9.5 Q18.5 9.5 17 5 Z',2,'#0E1210'):'')+
(vest?'<path d="M16.5 13 L31.5 13 L32.5 40 L15.5 40 Z" fill="'+vest+'" stroke="#0E1210" stroke-width="1.4"/>':'')+
'<path d="M17 5 Q18.5 9.5 24 9.5 Q29.5 9.5 31 5" fill="none" stroke="'+acc+'" stroke-width="2.6"/>'+
'<path d="M7.6 14.6 L12.4 12.6 M40.4 14.6 L35.6 12.6" stroke="'+acc+'" stroke-width="2.4" stroke-linecap="round"/>'+
'</svg>';
}


var FALLBACK_TEAMS=[
{id:'WST',name:'Westville Wanderers',short:'Westville',kit:{shirt:'#2E6FD8',trousers:'#F4ECD8',accent:'#F2C230'}},
{id:'SCX',name:'Suburbia Constabulary XI',short:'Constabulary',kit:{shirt:'#1B2F5E',trousers:'#1A1D24',accent:'#E8E4D8',vest:'#15171C'}},
{id:'DOC',name:'Docks Dockers',short:'Dockers',kit:{shirt:'#FF7A1A',trousers:'#2B2F36',accent:'#E6F04A'}},
{id:'NTN',name:'Northtown Nobodies',short:'Nobodies',kit:{shirt:'#7A8C7E',trousers:'#3A3F3B',accent:'#C9C2A7'}},
{id:'UPT',name:'Uptown Yuppies',short:'Yuppies',kit:{shirt:'#F3F0E6',trousers:'#B8A27A',accent:'#2F7A35'}}
];
var FALLBACK_VENUES=[
{id:'westville',name:'St George\'s Park',time:'day',blurb:'Picket fences, lawn chairs, one man watching from his porch.'},
{id:'docks',name:'Edgbaston',time:'night',blurb:'Floodlights over the docks and the shipping containers.'},
{id:'grand',name:'The Gabba',time:'dusk',blurb:'Big bowl, big screen, forty thousand seats.'}
];

var VENUE_KINDS={village:'VILLAGE',club:'CLUB',stadium:'STADIUM',arena:'ARENA',school:'SCHOOL'};
function capacityText(n){
if(!isNum(n)||n<=0)return'';
return n>=1000?(n>=10000?Math.round(n/1000):Math.round(n/100)/10)+'K':String(n);
}
var MODES=[
{id:'chase',name:'Quick Chase',desc:'Chase the target.',icon:'chase'},

{id:'batbowl',name:'Bat & Bowl',desc:'Bat first, then bowl them out.',icon:'batbowl'},
{id:'superover',name:'Super Over',desc:'6 balls, 2 wickets.',icon:'superover'},
{id:'nets',name:'Nets',desc:'Endless practice.',icon:'nets'}
];


var DIFFS=TC.Diff.ids.map(function(id){return{id:id,name:TC.Diff.name(id),desc:TC.Diff.sub(id)};});
var PACE_LABELS=[{id:'relaxed',label:'RELAXED'},{id:'standard',label:'STANDARD'},{id:'quick',label:'QUICK'}];
var PACE_NOTES={

relaxed:'Longer pauses between balls.',
standard:'The house pace.',
quick:'Shorter waits between balls.'
};
var LOADING_LINES=[
'Mowing the stripes','Waking the fielders','Explaining cricket to the umpire',
'Polishing one side of the ball','Counting to six, twice','Rolling the pitch, slowly',

'Painting the creases','Taking the covers off','Poking the pitch with a key','Putting the bails on',
'Measuring the boundary rope','Drying the outfield','Warming up the bowlers','Practising the appeal',
'Testing the stump microphone','Sharpening the scorer\'s pencil','Moving the sightscreen','Making tea for the tea break',
'Hanging the sponsor boards','Checking the light','Tossing the coin','Unlocking the dressing room'
];

function getTeams(){
try{
var list=TC.Data&&TC.Data.TEAMS;
if(Array.isArray(list)&&list.length){
return list.filter(function(t){return t&&t.id;}).map(function(t){
var o={id:t.id,name:t.name||t.id,short:t.short||t.name||t.id,kit:t.kit||{}};
if(t.sheetName)o.sheetName=t.sheetName;
return o;
});
}
}catch(e){}
return FALLBACK_TEAMS;
}
function getVenues(){
try{
var list=TC.Stadium&&TC.Stadium.VENUES;
if(Array.isArray(list)&&list.length){
return list.filter(function(v){return v&&v.id;}).map(function(v){
var fb=null;
for(var i=0;i<FALLBACK_VENUES.length;i++)if(FALLBACK_VENUES[i].id===v.id)fb=FALLBACK_VENUES[i];

return{id:v.id,name:v.name||(fb&&fb.name)||v.id,short:v.short||null,time:v.time||(fb&&fb.time)||'day',
blurb:v.blurb||(fb&&fb.blurb)||'',country:v.country||null,kind:v.kind||null,
capacity:isNum(v.capacity)?v.capacity:null,pitch:v.pitch&&typeof v.pitch==='object'?v.pitch:null,
premium:groundPremium(v.id),area:v.area||null,level:v.level||null,areaName:v.areaName||null};
});
}
}catch(e){}
return FALLBACK_VENUES;
}



function groundPremium(id){var Gr=TC.Grounds;return!!(Gr&&typeof Gr.isPremium==='function'&&Gr.isPremium(id));}
function groundLocked(id){var Gr=TC.Grounds;return groundPremium(id)&& !Gr.unlocked();}
function openShop(){var SU=TC.StoreUI;if(SU&&typeof SU.shop==='function'){try{SU.shop({context:'shop'});}catch(e){}}}

function groundPeek(v){
var Gr=TC.Grounds,url=Gr&&typeof Gr.preview==='function'?Gr.preview(v.id):null;
var shopB=h('button','gp-shop',{type:'button'},[h('span','gp-lock',{html:ICONS.lock}),h('span','gp-line',{text:(Gr&&Gr.LINE)||'Included with any purchase in THE SHOP.'})]);
shopB.addEventListener('click',function(){sfx('ui_tap');openShop();});
return h('div','gp',{role:'group','aria-label':v.name+', a premium ground'},[
url?h('div','gp-img',{'aria-hidden':'true',style:{'background-image':'url('+url+')'}}):null,
h('div','gp-txt',null,[h('p','gp-k',{text:'PREMIUM GROUND'}),h('p','gp-name',{text:v.name}),h('p','gp-blurb',{text:v.blurb||''}),shopB])
]);
}


function getNationalTeams(){
try{
var D=TC.Data;
var list=D&&typeof D.nationalTeams==='function'?D.nationalTeams():null;
if(!Array.isArray(list))return[];

var wl=null;
try{wl=typeof D.womenTeams==='function'?D.womenTeams():null;}catch(eW){wl=null;}
if(Array.isArray(wl))list=list.concat(wl);
return list.filter(function(t){return t&&t.id;}).map(function(t){
var code=String(t.code||t.flag||t.nation||t.id).toUpperCase();

var nm=t.name&&t.name!==code?t.name:(TC.Flags&&typeof TC.Flags.name==='function'&&TC.Flags.name(code))||code;
var o={id:t.id,name:nm,short:t.short&&t.short!==code?t.short:nm,kit:t.kit||{},code:code,intl:true};
if(t.women){o.women=true;o.nationName=t.nationName||nm;}
return o;
});
}catch(e){return[];}
}
function allTeams(){
var clubs=getTeams(),seen={},out=[];
clubs.concat(getNationalTeams(),groupTeams()).forEach(function(t){if(!seen[t.id]){seen[t.id]=1;out.push(t);}});
return out;
}

function groupTeams(){
var PS=TC.PlaySides;
try{return PS&&typeof PS.pickerTeams==='function'?PS.pickerTeams():[];}catch(e){return[];}
}
function teamById(id){
var list=allTeams();
for(var i=0;i<list.length;i++)if(list[i].id===id)return list[i];
return null;
}

function teamArt(t,big){
if(t&&t.intl&&TC.Flags&&typeof TC.Flags.el==='function'){
try{
var f=TC.Flags.el(t.code,{w:big?48:40,h:big?32:27,rounded:true});
if(f&&f.nodeType===1){var wrap=h('span','tp-flag');wrap.appendChild(f);return wrap;}
}catch(e){}
}
return h('span','tp-kit',{html:jerseySVG(t&&t.kit)});
}
function typeLabel(type){
var bt=TC.Config&&TC.Config.BOWLER_TYPES&&TC.Config.BOWLER_TYPES[type];
return bt?bt.label:upper(type||'');
}
function modeWickets(mode,overs){
var M=TC.Config&&TC.Config.MODES;
if(mode==='chase'){
var w=M&&M.chase&&M.chase.wicketsFor&&M.chase.wicketsFor[overs];
return w||({2:3,5:6,10:10})[overs]||3;
}
if(mode==='superover')return(M&&M.superover&&M.superover.wickets)||2;
return Infinity;
}
function oversOptions(){
var M=TC.Config&&TC.Config.MODES;
return(M&&M.chase&&M.chase.oversOptions)||[2,5,10];
}


var BB_OVERS=[2,3];
function bbWickets(overs){var PM=TC.PracticeMatch;return PM&&typeof PM.BB_WICKETS==='function'?PM.BB_WICKETS(overs):overs<=2?3:4;}
function batBowlOn(){return!!(TC.Modes&&typeof TC.Modes.batBowl==='function'&&TC.PracticeMatch&&typeof TC.PracticeMatch.build==='function');}


var S={
inited:false,
root:null,
handlers:{},
opts:{},
screen:'none',
screenEl:null,
backTo:'title',
screenData:{},
settings:{},
records:null,
career:null,
hudVisible:false,
controlsVisible:false,
loft:false,
loftToggle:false,
inputMode:'touch',
play:{mode:'chase',overs:2,team:'WST',opponent:'SCX',venue:'westville',difficulty:'normal'},
pop:{queue:[],cur:null,shownAt:0,timer:0,exitTimer:0},
toastQ:[],
toastCur:null,
toastWaitAt:0,
toastHoldUntil:0,
navDir:'fade',
setTab:(function(){var t=uiPrefs().setTab;return t==='game'||t==='sound'||t==='more'?t:'controls';})(),
sheet:null,
modal:null,
ballLive:false,
cardsOpen:false,


oc:{key:'',seen:{},pend:null,first:false,intro:null,tryT:0},
matchCfg:null,
hudCtx:null,
lastHud:null,
eyeLevel: -1,eyeFill: -1,eyeWho:null,
rhythmMult:1,
co:{queue:[],cur:null,timer:0,wait:0},
ctl:null,
timers:{},
loadingTick:0
};
var E={};



var OPT_FALLBACK={
loftMode:['toggle'],controlSize:['s','m','l'],aimStick:['m','l','xl'],controlOpacity:[0.35,1],hapticsStrength:[0,1],
quality:['auto','high','medium','low','battery'],fps:[0,30,60],simSpeed:['2x','3x','4x','instant']
};
var CTL_SCALE={s:0.86,m:1,l:1.16};


function ctlScale(size){return'calc('+(CTL_SCALE[size]||1)+' * var(--ctl-k, var(--ui-k, 1)))';}
var CTL_KEYS={loftMode:1,controlSize:1,aimStick:1,controlOpacity:1,swapSides:1,leftHanded:1,fixedSides:1,hapticsStrength:1};
function optList(key){
var O=TC.Config&&TC.Config.SETTING_OPTIONS,v=O&&O[key];
return v&&v.length?v:OPT_FALLBACK[key]||[];
}
function optHas(key,v){return optList(key).indexOf(v)>=0;}
function optClamp(key,v){var r=optList(key);return clamp(v,r[0],r[r.length-1]);}
function defaults(){
var d=(TC.Config&&TC.Config.DEFAULT_SETTINGS)||{};
return{
difficulty:d.difficulty||'easy',venue:d.venue||'westville',team:d.team||'WST',
opponent:d.opponent||'SCX',overs:d.overs||2,sound:d.sound!==false,haptics:d.haptics!==false,
quality:optHas('quality',d.quality)?d.quality:'auto',fps:d.fps===30||d.fps===60?d.fps:0,
inputOffsetMs:d.inputOffsetMs||0,pace:d.pace||'standard',
volume:isNum(d.volume)?d.volume:0.8,crowdVolume:isNum(d.crowdVolume)?d.crowdVolume:0.6,
loftMode:optHas('loftMode',d.loftMode)?d.loftMode:'toggle',
controlSize:optHas('controlSize',d.controlSize)&&CTL_SCALE[d.controlSize]?d.controlSize:'m',
aimStick:optHas('aimStick',d.aimStick)?d.aimStick:'m',
controlOpacity:isNum(d.controlOpacity)?optClamp('controlOpacity',d.controlOpacity):0.85,swapSides:d.swapSides===true,leftHanded:d.leftHanded===true,
fixedSides:d.fixedSides===true,
hapticsStrength:isNum(d.hapticsStrength)?optClamp('hapticsStrength',d.hapticsStrength):0.7,assist:d.assist===true,

skipIntros:d.skipIntros===true,shortCelebrations:d.shortCelebrations===true,
simSpeed:optHas('simSpeed',d.simSpeed)?d.simSpeed:'3x',


tvReplays:d.tvReplays!==false,ultraSlow:d.ultraSlow===true,ceremony:d.ceremony!==false,
musicVolume:isNum(d.musicVolume)?d.musicVolume:0.7,cbTiming:d.cbTiming===true,largeText:d.largeText===true,

noHolds:d.noHolds===true,highContrast:d.highContrast===true,bigButtons:d.bigButtons===true,

toss:d.toss!==false,bcGraphics:d.bcGraphics!==false,clips:d.clips!==false,

fieldAlerts:d.fieldAlerts!==false,

capCalls:d.capCalls==='all'||d.capCalls==='key'||d.capCalls==='none'?d.capCalls:null,

batControls:d.batControls==='advanced'||d.batControls==='swipe'?d.batControls:'normal',
running:d.running==='manual'?'manual':'auto',

camera:d.camera==='tv'?'tv':'classic',
commentary:d.commentary!==false,
commentaryLang:d.commentaryLang==='hi'?'hi':'en',
commentaryVolume:isNum(d.commentaryVolume)?d.commentaryVolume:0.9
};
}
function mergeSettings(src){
if(!src||typeof src!=='object')return;
var keys=['difficulty','venue','team','opponent','overs','sound','haptics','quality','fps','inputOffsetMs','mode','pace',
'volume','crowdVolume','loftMode','controlSize','aimStick','controlOpacity','swapSides','leftHanded','fixedSides','hapticsStrength','assist',
'skipIntros','shortCelebrations','simSpeed','tvReplays','ultraSlow','ceremony','musicVolume','cbTiming','largeText',
'noHolds','highContrast','bigButtons','running',
'toss','bcGraphics','clips','fieldAlerts','capCalls','batControls','camera','commentary','commentaryLang','commentaryVolume'];
for(var i=0;i<keys.length;i++)if(hasOwn.call(src,keys[i])&&src[keys[i]]!==undefined)S.settings[keys[i]]=src[keys[i]];

}
function pushSettings(partial){
mergeSettings(partial);
call('onSettings',partial);

for(var k in partial)if(hasOwn.call(partial,k)&&CTL_KEYS[k]){applyControlPrefs(null);break;}
}


UI.init=function(rootEl,handlers,opts){
if(S.inited){S.handlers=handlers||S.handlers;return UI;}
S.inited=true;
S.handlers=handlers||{};
S.opts=opts||{};
S.settings=defaults();
S.root=rootEl||document.getElementById('ui-root');
if(!S.root){S.root=h('div',null,{id:'ui-root'});document.body.appendChild(S.root);}
S.root.classList.add('tc-ui');

S.splash= !!S.root.querySelector('.tc-screen--loading');
S.root.innerHTML='';

E.defs=h('div','tc-defs',{'aria-hidden':'true',html:
'<svg width="0" height="0" focusable="false"><defs>'+
'<linearGradient id="tcg-lime" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEFF9A"/><stop offset=".45" stop-color="#C8F03C"/><stop offset="1" stop-color="#86B41A"/></linearGradient>'+
'<linearGradient id="tcg-cream" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFCF2"/><stop offset=".6" stop-color="#F4ECD8"/><stop offset="1" stop-color="#D9CBA6"/></linearGradient>'+
'<linearGradient id="tcg-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D23446"/><stop offset=".55" stop-color="#B81E2A"/><stop offset="1" stop-color="#8E1520"/></linearGradient>'+
logoDefs()+
'</defs></svg>'});
S.root.appendChild(E.defs);

buildPlayLayer();
E.screens=h('div','tc-screens');
E.toasts=h('div','tc-toasts',{'aria-live':'polite'});
S.root.appendChild(E.screens);
S.root.appendChild(E.toasts);

initInputMode();
rowTapInit();
S.root.addEventListener('pointerdown',unlockAudio,true);
pressInit();


fontHook();

setHUDVisible(false);
setControlsVisible(false);
applyControlPrefs(null);
refreshLive();
applyMotionClass();
stageInit();

try{
if(TC.Game&&typeof TC.Game.on==='function')TC.Game.on('match_start',function(e){
S.matchMeta=e&&e.meta?e.meta:null;
S.matchCfg=e&&e.cfg?e.cfg:null;
S.oc.seen={};S.oc.key='';S.oc.pend=null;
});
}catch(e){}

window.addEventListener('resize',function(){if(S.toastCur)placeToasts();if(S.screen==='title')raf(markTitleBand);raf(fitBar);raf(fitTiers);if(S.cardsOpen)raf(function(){ocFit();ocFitHeight();});});
if(S.pendingPrompt){var pp=S.pendingPrompt;S.pendingPrompt=null;resumePrompt(pp[0],pp[1],pp[2]);}
return UI;
};

function initInputMode(){
var forced=S.opts.controls||(TC.Params&&TC.Params.controls);
if(forced==='touch'||forced==='keys'){setInputMode(forced);return;}
var coarse=false;
try{
coarse=window.matchMedia('(pointer: coarse)').matches||
(window.matchMedia('(any-pointer: coarse)').matches&& !window.matchMedia('(hover: hover)').matches);
}catch(e){coarse='ontouchstart'in window;}
setInputMode(coarse?'touch':'keys');
try{
var mq=window.matchMedia('(pointer: coarse)');
var onChange=function(){if(!S.forcedMode)setInputMode(mq.matches?'touch':'keys');};
if(mq.addEventListener)mq.addEventListener('change',onChange);else if(mq.addListener)mq.addListener(onChange);
}catch(e){}

window.addEventListener('pointerdown',function(ev){
if(ev.pointerType==='touch'&&S.inputMode!=='touch'&& !S.forcedMode)setInputMode('touch');
},true);


window.addEventListener('keydown',function(ev){
if(S.kbdSeen|| !ev.isTrusted||ev.keyCode===229)return;
var t=ev.target,tag=t&&t.tagName?t.tagName.toUpperCase():'';
if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(t&&t.isContentEditable))return;
if(/^(Arrow(Left|Right|Up|Down)|Shift|Escape|[ adslfADSLF])$/.test(ev.key||''))S.kbdSeen=true;
},true);
}


function howtoInput(){var keys=S.inputMode==='keys';return{touch: !keys,keys:keys|| !!S.kbdSeen};}
function setInputMode(mode,forced){
S.inputMode=mode==='keys'?'keys':'touch';
if(forced)S.forcedMode=true;
toggle(S.root,'tc-input-touch',S.inputMode==='touch');
toggle(S.root,'tc-input-keys',S.inputMode==='keys');
}
UI.setInputMode=function(mode){setInputMode(mode,true);};

function buildPlayLayer(){
E.play=h('div','tc-play');
E.hud=buildHUD();
E.mid=h('div','tc-mid');
E.popups=h('div','tc-popups',{'aria-live':'polite'});
E.intro=h('div','tc-intro',{'aria-live':'polite'});
E.timing=buildTiming();
E.ticker=h('div','tc-ticker',{'aria-live':'polite'},[
E.tickerGun=h('span','tk-gun'),
icon('ball','tk-ball'),
E.tickerText=h('span','tk-text')
]);
E.wait=h('div','tc-wait',{role:'status','aria-live':'polite'},h('span','tc-wait-in',{text:'WAIT FOR IT\u2026'}));
E.focus=buildFocus();
E.fieldBtn=buildFieldBtn();
E.callouts=h('div','tc-callouts',{'aria-live':'polite'});
E.replay=h('button','tc-replay',{type:'button',tabindex:'-1','data-noskip':'','aria-label':'Replay that',hidden:true},
[h('span','rp-ic',{html:ICONS.replay,'aria-hidden':'true'}),h('span','rp-t',{text:'REPLAY'})]);
bindPress(E.replay,function(){if(E.replay.hidden)return;flash(E.replay,260);sfx('ui_tap');call('onReplay');});
E.replay.addEventListener('click',function(ev){if(ev.detail===0&& !E.replay.hidden)call('onReplay');});
append(E.mid,[E.popups,E.callouts,E.intro,E.timing,E.ticker,E.wait,E.focus,E.fieldBtn,E.replay]);
E.foot=h('div','tc-foot',null,[buildControls(),buildKeyStrip()]);
append(E.play,[E.hud,E.mid,E.foot]);
S.root.appendChild(E.play);
try{if(TC.BatTrail)TC.BatTrail.prepare();}catch(eT){}

E.play.addEventListener('pointerdown',function(ev){
if(!E.play.classList.contains('is-live'))return;
var t=ev.target;
if(t&&t.closest&&t.closest('[data-noskip]'))return;
if(ev.button!==undefined&&ev.button>0)return;


if(ocCardUp()&&now()-S.cardsAt>=OC.TAP_GRACE)hideCards();
call('onSkip');
});
E.play.addEventListener('contextmenu',function(ev){ev.preventDefault();});
}





function buildHUD(){
var hud=h('header','tc-hud',{'aria-label':'Scoreboard'});
E.hTeam=h('span','hud-team',{text:'WST'});



E.hRuns=h('span','hud-runs',{text:'0'});
E.hSep=h('span','hud-sep',{text:'/','aria-hidden':'true'});
E.hWk=h('span','hud-wk',{text:'0'});
E.hScore=h('span','hud-score num',null,[E.hRuns,E.hSep,E.hWk]);
E.hOvers=h('span','hud-overs num',{text:'0.0'});
E.hLimit=h('span','hud-limit num');
E.hNeed=h('span','hud-need num');
E.hRate=h('span','hud-rate num');


E.hClock=h('span','hud-clock num',{'aria-label':'The time'});
E.hSegScore=h('span','hb-seg hb-seg--score',null,h('span','hb-in',null,[E.hTeam,E.hScore]));
E.hSegOvers=h('span','hb-seg hb-seg--overs',null,h('span','hb-in',null,[h('span','hud-label',{text:'OV'}),E.hOvers,E.hLimit]));
E.hSegInfo=h('span','hb-seg hb-seg--info',null,h('span','hb-in',null,[E.hNeed,E.hRate,E.hClock]));

E.hCtx=h('span','hb-ctx is-off');
E.hCtxYou=h('b','hb-ctx-you num is-off');

E.hBatNmF=h('span','hb-nm-f');
E.hBatNmS=h('span','hb-nm-s');
E.hBatName=h('span','hb-name tc-name',null,[E.hBatNmF,E.hBatNmS]);
E.hBatRuns=h('b','hb-runs num');
E.hBatBalls=h('small','hb-balls num');
E.hBatStar=icon('star','hb-star');


E.hBatMark=h('i','hb-mark is-off',{'aria-hidden':'true'});

E.hBatOut=h('b','hb-out is-off',{text:'OUT'});


E.hBatDuck=h('i','hb-duck is-off',{'aria-hidden':'true'});
E.hBatLine=h('span','hb-bat',null,[E.hBatMark,E.hBatStar,h('span','hb-bat-in',null,[E.hBatName,E.hBatRuns,E.hBatDuck,E.hBatBalls,E.hBatOut])]);



E.hNsNmF=h('span','hb-nm-f');
E.hNsNmS=h('span','hb-nm-s');
E.hNsName=h('span','hb-ns-n tc-name',null,[E.hNsNmF,E.hNsNmS]);
E.hNsRuns=h('b','hb-ns-r num');
E.hNsBalls=h('small','hb-ns-b num');
E.hNsStar=icon('star','hb-ns-star is-off');
E.hNsOut=h('b','hb-out is-off',{text:'OUT'});
E.hNsDuck=h('i','hb-duck is-off',{'aria-hidden':'true'});
E.hNs=h('span','hb-ns',null,[E.hNsStar,E.hNsName,E.hNsRuns,E.hNsDuck,E.hNsBalls,E.hNsOut]);






E.hEyeW=h('span','hud-eye-w');
E.hEyeS=h('span','hud-eye-s');
E.hEyeLbl=h('span','hud-eye-lbl',null,[E.hEyeW,E.hEyeS]);

E.hEyeBar=h('span','hud-eye-bar',{'aria-hidden':'true'},[h('i','hud-eye-n hud-eye-n--1'),h('i','hud-eye-n hud-eye-n--2'),h('i','hud-eye-n hud-eye-n--3')]);


E.hEye=h('span','hud-eye',{role:'img','aria-label':'Settled'},[E.hEyeLbl,
h('span','hud-eye-ic',{'aria-hidden':'true',html:'<svg viewBox="0 0 24 24" focusable="false"><path d="M1.5 12C4.2 7.2 7.9 5 12 5s7.8 2.2 10.5 7c-2.7 4.8-6.4 7-10.5 7S4.2 16.8 1.5 12z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.6" fill="currentColor"/></svg>'}),
E.hEyeBar]);

E.hConcFill=h('i','hc-fill');

E.hConc=h('span','hud-conc',{role:'img','aria-label':'Concentration'},h('span','hcc-bat',{'aria-hidden':'true'},E.hConcFill));
E.hSqueeze=h('span','hud-squeeze',{text:'SQUEEZE','aria-label':'The bowlers are squeezing him'});


E.hHurtT=h('b','hud-hurt-t');
E.hHurt=h('span','hud-hurt is-off',{role:'img','aria-label':'Injured'},[icon('medic','hud-hurt-ic'),E.hHurtT]);

E.hDrsPips=h('span','hud-drs-pips',{'aria-hidden':'true'});
E.hDrs=h('span','hud-drs',{role:'img','aria-label':'Reviews left'},[h('b',null,{text:'DRS'}),E.hDrsPips]);
E.hSky=h('span','hud-sky',{role:'img','aria-label':'Conditions'});



E.hRhythmT=h('b','num');
E.hRhythm=h('span','hud-rhythm',{role:'img','aria-label':'Rhythm'},[h('span','hud-rhythm-k',{text:'RHYTHM'}),E.hRhythmT]);
E.hPP=h('span','hud-pp',{role:'img','aria-label':'Powerplay'},[h('span','hud-pp-s',{text:'PP'}),h('span','hud-pp-l',{text:'POWERPLAY'})]);

E.hDuelN=h('span','hud-duel-n tc-name');
E.hDuelR=h('b','num');
E.hDuelB=h('small','num');
E.hDuel=h('span','hud-duel is-off',{role:'img','aria-label':'The duel'},[icon('duel','hud-duel-ic'),E.hDuelN,E.hDuelR,E.hDuelB]);











E.hBatLine.appendChild(E.hHurt);
E.hSub=h('div','hb-sub',null,[E.hBatLine,E.hNs]);





E.hEyeTile=h('div','hud-eyetile',null,[h('span','hud-eye-cap',{text:'EYE IN','aria-hidden':'true'}),E.hEye,E.hConc]);




E.hBwPic=h('img','hbw-pic',{alt:''});
E.hBwName=h('span','hbw-name tc-name');
E.hBwType=h('span','hbw-type');
E.hBwFigs=h('b','hbw-figs num');
E.hBwOv=h('small','hbw-ov num');
E.hBwDots=h('span','hbw-dots',{'aria-hidden':'true'});
E.hBowl=h('div','hb-bowl',{role:'img','aria-label':'Bowler'},
h('span','hbw-in',null,[E.hBwPic,E.hBwName,E.hBwType,h('span','hbw-fig',null,[E.hBwFigs,E.hBwOv]),E.hBwDots]));
E.hTiers=h('div','hb-tiers',null,[E.hSub,E.hBowl]);


E.hBar=h('div','hud-bar',{role:'button',tabindex:'-1','data-noskip':'','aria-label':'Score. Tap for the scoreboard'},[
h('div','hb-main',null,[E.hSegScore,E.hSegOvers,E.hSegInfo]),
E.hTiers
]);
E.hBar.addEventListener('pointerdown',function(ev){
if(ev.button!==undefined&&ev.button>0)return;
ev.stopPropagation();




if(S.handlers&&typeof S.handlers.onBoard==='function'){
var opened=call('onBoard');
if(opened!==false){flash(E.hBar,260);return;}
}
if(S.cardsOpen){hideCards();return;}
if(showCards('tap'))sfx('ui_tap',{volume:0.5});
else flash(E.hBar,260);
});
E.hBar.addEventListener('click',function(ev){
if(ev.detail!==0)return;
if(S.handlers&&typeof S.handlers.onBoard==='function'&&call('onBoard')!==false)return;
if(S.cardsOpen)hideCards();else showCards('tap');
});

E.hPause=h('button','hud-pause',{type:'button','aria-label':'Pause','data-noskip':'',html:ICONS.pause});
E.hPause.addEventListener('pointerdown',function(ev){
if(ev.button!==undefined&&ev.button>0)return;
ev.preventDefault();ev.stopPropagation();
flash(E.hPause,300);
sfx('ui_tap');
call('onPause');
});
E.hPause.addEventListener('click',function(ev){if(ev.detail===0){sfx('ui_tap');call('onPause');}});

E.hCam=h('button','hud-cam-btn',{type:'button','aria-label':'Switch camera angle','data-noskip':'',text:'CAM'});
var onCamTap=function(ev){
if(ev&&ev.button!==undefined&&ev.button>0)return;
if(ev&&ev.preventDefault)ev.preventDefault();
if(ev&&ev.stopPropagation)ev.stopPropagation();
flash(E.hCam,260);
sfx('ui_tap');
if(TC.Game&&typeof TC.Game.cycleCamera==='function')TC.Game.cycleCamera();
};
E.hCam.addEventListener('pointerdown',onCamTap);
E.hCam.addEventListener('click',function(ev){if(ev.detail===0)onCamTap(ev);});


E.hFree=h('div','hud-freehit',{role:'status'},[icon('star','hud-freehit-star'),h('span',null,{text:'FREE HIT'})]);





E.ocKick=h('span','oc-kick-t');
E.ocPic=h('img','oc-pic',{alt:''});
E.ocName=h('span','oc-name tc-name');
E.ocType=h('span','oc-type pill');
E.ocFigs=h('span','oc-figs num');
E.ocSide=h('span','oc-side');
E.ocTaunt=h('div','oc-row oc-taunt is-off');
E.ocSay=h('div','oc-say is-off');
E.ocSum=h('div','oc-row oc-sum is-off');
E.ocBatS=ocBatter(true);
E.ocBatN=ocBatter(false);
E.ocNeed=h('b','oc-eq-k num');
E.ocRates=h('span','oc-eq-r num');
E.hChips=h('div','hud-chips',{'aria-label':'This over'});
E.ocOver=h('div','oc-row oc-over is-off',null,[h('span','oc-over-t',{text:'THIS OVER'}),E.hChips]);
E.hCardMeta=h('div','oc-foot oc-ctx is-off');
E.hCardMeta2=h('div','oc-foot oc-cnd is-off');
E.hCards=h('div','hud-cards oc',{'aria-hidden':'true'},[
h('div','oc-kick',null,E.ocKick),
h('div','oc-slab',null,[
h('div','oc-row oc-bowl',null,[h('span','oc-pic-w',null,E.ocPic),h('div','oc-bowl-t',null,[h('div','oc-name-fit tc-fit',null,E.ocName),h('div','oc-meta',null,[E.ocType,E.ocFigs,E.ocSide])])]),
E.ocTaunt,
E.ocSum,
E.ocSay,
h('div','oc-row oc-bat',null,[E.ocBatS.el,E.ocBatN.el]),
h('div','oc-row oc-eq',null,[E.ocNeed,E.ocRates]),
E.ocOver
]),
E.hCardMeta,
E.hCardMeta2
]);
append(hud,[E.hBar,E.hCam,E.hPause,E.hEyeTile,E.hFree,E.hCards]);
return hud;
}

function ocBatter(striker){
var r={star:icon('star','oc-star'),name:h('span','oc-bn tc-name'),runs:h('b','oc-br num'),balls:h('small','oc-bb num')};
r.el=h('span','oc-b'+(striker?' is-striker':''),null,[r.star,r.name,h('span','oc-bs',null,[r.runs,r.balls])]);
return r;
}
function setPortrait(img,src){
var ok=typeof src==='string'&&src.length>0;
if(ok&&img.getAttribute('src')!==src)img.setAttribute('src',src);
toggle(img,'is-on',ok);
}
function fillOcBatter(r,b,star){
b=b||{};
var nm=upper(b.name||b.short||'');
setText(r.name,nameText(nm));
setText(r.runs,isNum(b.runs)?b.runs:(b.runs||0));
setText(r.balls,'('+(isNum(b.balls)?b.balls:(b.balls||0))+')');
toggle(r.el,'is-off',!nm);
toggle(r.star,'is-off',!star);
}

function chipKind(v){
var s=String(v===null||v===undefined?'':v).trim().toLowerCase();
if(s==='')return'empty';
if(s.indexOf('wd')>=0)return'wd';
if(s.indexOf('nb')>=0)return'nb';
if(s==='w'||s==='wkt'||s.charAt(0)==='w')return'wkt';
if(s==='6')return'six';
if(s==='4')return'four';
if(s==='\u2022'||s==='.'||s==='0'||s==='dot'||s==='·')return'dot';
return'run';
}
function renderChips(list,bpo){
bpo=bpo===5?5:6;
list=Array.isArray(list)?list.slice():[];
var legal=0,i;
for(i=0;i<list.length;i++){var k=chipKind(list[i]);if(k!=='wd'&&k!=='nb')legal++;}
for(i=legal;i<bpo;i++)list.push('');
if(list.length>8)list=list.slice(list.length-8);
var key=bpo+':'+list.join('|');
if(E.hChips.getAttribute('data-key')===key)return;
E.hChips.setAttribute('data-key',key);
E.hChips.innerHTML='';
for(i=0;i<list.length;i++){
var kind=chipKind(list[i]),wdW=list[i]==='wdW';
var label=kind==='dot'||kind==='empty'?'':kind==='wkt'?'W':wdW?'wd W':String(list[i]);
E.hChips.appendChild(h('span','chip chip--'+kind+(wdW?' chip--wdw':''),{text:label,'aria-label':kind==='empty'?'to come':kind==='dot'?'dot ball':wdW?'wide, wicket':label}));
}
}



var EYE_WORDS=['NEW','SETTLING','SET','IN THE ZONE'];
var EYE_SHORT=['NEW','SETTLING','SET','ZONE'];


function eyeFill(eye){
var v=Number(eye.value),has=eye.value!==undefined&&eye.value!==null&&isFinite(v);
var f=has?clamp(v/100,0,1):0;
if(!isNum(eye.level))return f;
var lv=clamp(Math.floor(eye.level),0,3);
return has?clamp(f,lv*0.25,lv>=3?1:(lv+1)*0.25):lv*0.25;
}
function renderEye(eye){
if(!E.hEye)return;
var on= !!(eye&&typeof eye==='object'&&(isNum(eye.level)||isNum(Number(eye.value))));
toggle(E.hEye,'is-on',on);
if(!on){S.eyeLevel= -1;S.eyeFill= -1;S.eyeWho=null;return;}
var f=eyeFill(eye);
var lv=isNum(eye.level)?clamp(Math.floor(eye.level),0,3):(f>=0.75?3:f>=0.5?2:f>=0.25?1:0);
var fk=f.toFixed(3);
if(E.hEyeBar.__f!==fk){E.hEyeBar.__f=fk;E.hEyeBar.style.setProperty('--f',fk);}
var word=eye.label?upper(eye.label):EYE_WORDS[lv];
var short=eye.short?upper(eye.short):(eye.label&&word!==EYE_WORDS[lv]?word:EYE_SHORT[lv]);
setText(E.hEyeW,word);
setText(E.hEyeS,short);
for(var i=0;i<4;i++)toggle(E.hEye,'eye--'+i,i===lv);


var st=S.lastHud&&S.lastHud.striker,who=st?String(st.name||st.short||''):'';
if(S.eyeFill>=0&&who===S.eyeWho){
if(lv>S.eyeLevel)restartAnim(E.hEye,'is-up');
if(f>S.eyeFill+0.001){E.hEye.classList.remove('is-loss');restartAnim(E.hEye,'is-gain');}
else if(f<S.eyeFill-0.001){E.hEye.classList.remove('is-gain');restartAnim(E.hEye,'is-loss');}
}else E.hEye.classList.remove('is-up','is-gain','is-loss');
S.eyeLevel=lv;S.eyeFill=f;S.eyeWho=who;
E.hEye.setAttribute('aria-label','Settled: '+word.toLowerCase()+', '+Math.round(f*100)+' of 100');
}



function renderConc(tf){
if(!E.hConc)return;
var on= !!(tf&&typeof tf==='object'&&isNum(tf.focus));
toggle(E.hConc,'is-on',on);
toggle(E.hSqueeze,'is-on',on&& !!tf.pressure);
toggle(E.hSub,'has-squeeze',on&& !!tf.pressure);
if(E.hEyeTile)toggle(E.hEyeTile,'has-squeeze',on&& !!tf.pressure);
if(!on)return;
var f=clamp((tf.focus-0.45)/0.55,0,1);
E.hConcFill.style.setProperty('--f',f.toFixed(3));
E.hConc.className='hud-conc is-on'+(f<0.35?' is-low':f<0.7?' is-mid':'');
E.hConc.setAttribute('aria-label','Concentration '+Math.round(f*100)+'%');
}

function renderRhythm(r){
if(!E.hRhythm)return;
var mult=r&&typeof r==='object'?Number(r.mult):1;
if(!isFinite(mult))mult=1;
var on=mult>1.001;
toggle(E.hRhythm,'is-on',on);
if(!on){S.rhythmMult=1;return;}
setText(E.hRhythmT,'×'+(Math.round(mult*10)/10).toFixed(1));
if(mult>S.rhythmMult+0.001&& !S.ballLive)restartAnim(E.hRhythm,'is-bump');
S.rhythmMult=mult;
E.hRhythm.setAttribute('aria-label','Rhythm: rewards times '+(Math.round(mult*10)/10));
}

function renderDrs(r){
if(!E.hDrs)return;
var on= !!(r&&typeof r==='object'&&isNum(r.max)&&r.max>0);
toggle(E.hDrs,'is-on',on);
if(!on){S.drsKey=null;return;}
var left=r.mine==='fielding'?r.fielding:r.batting;
left=isNum(left)?clamp(left,0,r.max):r.max;
var key=left+'/'+r.max;
if(S.drsKey===key)return;
var lost=S.drsKey&&Number(String(S.drsKey).split('/')[0])>left;
S.drsKey=key;
E.hDrsPips.innerHTML='';
for(var i=0;i<r.max;i++)E.hDrsPips.appendChild(h('i',i<left?'is-on':null));
toggle(E.hDrs,'is-empty',left<=0);
E.hDrs.setAttribute('aria-label',left+(left===1?' review':' reviews')+' left');
if(lost)restartAnim(E.hDrs,'is-bump');
}
var SKY_GLYPH={
sunny:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.6"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>',
cloud:'<svg viewBox="0 0 24 24"><path d="M7 18.5h10.2a4.3 4.3 0 0 0 .5-8.6 5.8 5.8 0 0 0-11.1 1.7A3.5 3.5 0 0 0 7 18.5z"/></svg>',
damp:'<svg viewBox="0 0 24 24"><path d="M7 14.5h10.2a4.3 4.3 0 0 0 .5-8.6 5.8 5.8 0 0 0-11.1 1.7A3.5 3.5 0 0 0 7 14.5z"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
dew:'<svg viewBox="0 0 24 24"><path d="M12 3.2C9.4 7.3 6.6 10.6 6.6 14.1a5.4 5.4 0 0 0 10.8 0c0-3.5-2.8-6.8-5.4-10.9z"/></svg>',
hot:'<svg viewBox="0 0 24 24"><path d="M10 4.5a2 2 0 0 1 4 0v9a4.5 4.5 0 1 1-4 0z"/></svg>'
};


function renderSky(c){
if(!E.hSky)return;
var on= !!(c&&typeof c==='object'&&c.sky);
toggle(E.hSky,'is-on',on);
if(!on){S.skyKey=null;return;}
var sky=String(c.sky),dew=isNum(c.dew)&&c.dew>=0.25;
var g=dew?'dew':sky==='overcast'||sky==='cloudy'||sky==='humid'?'cloud':sky==='damp'?'damp':sky==='hot'?'hot':'sunny';
var swing=sky==='overcast'||sky==='humid'||sky==='damp';
var key=g+(swing?'+':'');
if(S.skyKey!==key){S.skyKey=key;E.hSky.innerHTML=SKY_GLYPH[g];E.hSky.className='hud-sky is-on sky--'+g+(swing?' is-swing':'');}
var words=Array.isArray(c.chips)?c.chips.map(function(x){return x&&x.text;}).filter(Boolean).join(', '):(c.label||sky);
E.hSky.setAttribute('aria-label','Conditions: '+words);
}


function renderPP(pp){
if(!E.hPP)return;
var on= !!(pp&&pp.label);
toggle(E.hPP,'is-on',on);
if(!on)return;
E.hPP.setAttribute('aria-label','Powerplay: '+(isNum(pp.maxOut)?pp.maxOut+' fielders allowed outside the ring':'fielding restrictions'));
}


function ctxNeedPart(c){
if(!c|| !c.text)return'';
var parts=String(c.text).split(' · ');
for(var i=0;i<parts.length;i++)if(/^(NEED \d+ OFF \d+|TARGET REACHED)$/i.test(parts[i].trim()))return upper(parts[i].trim());
return'';
}


function chaseWords(o){
try{return TC.Match&&typeof TC.Match.chase==='function'?TC.Match.chase(o):null;}catch(e){return null;}
}

var TEST_SAID= /^(DAY \d+|S\d+|SESSION \d+|(THEY )?(NEED|DEFEND) \d+( TO WIN)?|(LEAD|TRAIL)( BY)? \d+|LEVEL|SCORES LEVEL|TARGET REACHED)$/;


function bowlingNow(){
try{return!!(TC.Game&&typeof TC.Game.bowlState==='function'&&TC.Game.bowlState());}catch(e){return false;}
}

function strikerIsYou(){
try{
var fs=TC.Game&&typeof TC.Game.fullState==='function'?TC.Game.fullState():null;
return fs? !!fs.human&& !fs.bowling&&fs.own!==false:true;
}catch(e){return true;}
}
function renderCtx(){
var c=S.hudCtx;
E.hCtx.innerHTML='';
var needPart=ctxNeedPart(c);
toggle(E.hud,'has-ctx',!!c);



var you='',kind=c?c.kind:'';

var partnerYou= !!(S.lastHud&&S.lastHud.nonStriker&&S.lastHud.nonStriker.you&&E.hNs.classList.contains('is-on'));
if(c&&c.you&& !((kind==='field'||kind==='bowl')&&bowlingNow())&& !(kind==='bat'&&strikerIsYou()&&S.lastHud&&S.lastHud.striker)&& !(kind==='bat'&&partnerYou))you=upper(c.you);
setText(E.hCtxYou,you);
toggle(E.hCtxYou,'is-off',!you);



var hurt=c&&c.hurt&&proYou()&&S.lastHud&&S.lastHud.striker?upper(c.hurt):'';
setText(E.hHurtT,hurt);
toggle(E.hHurt,'is-off',!hurt);
if(hurt)E.hHurt.setAttribute('aria-label','Playing with an injury: '+hurt.toLowerCase());


var du=c&&c.duel&&typeof c.duel==='object'?c.duel:null;
if(du){
var team=du.mode==='team';
setText(E.hDuelN,nameText(upper(du.name||'')));
setText(E.hDuelR,team?String(du.runs|0)+'/'+String(du.n|0):String(du.runs|0));
setText(E.hDuelB,team?'':'('+(du.balls|0)+')'+(du.outs?' · '+du.outs+'W':''));
E.hDuel.setAttribute('aria-label','The duel with '+String(du.name||'the rival')+': '+(team?(du.runs|0)+' of '+(du.n|0)+' runs'
:(du.mode==='bat'?'your ':(TC.Pron?TC.Pron.of(du).his:'his')+' ')+(du.runs|0)+' off '+(du.balls|0)+(du.outs?', '+du.outs+' out':'')));
}
toggle(E.hDuel,'is-off',!du);




var n=0,testBar= !!(S.lastHud&&S.lastHud.test&&S.lastHud.mode!=='nets');
if(c&&c.text)String(c.text).split(' · ').forEach(function(p){
var w=upper(p.trim());
if(p&&w!==needPart&& !(testBar&&TEST_SAID.test(w))){n++;E.hCtx.appendChild(h('span','hb-ctx-t',{text:w}));}
});
toggle(E.hCtx,'is-off',!n);


toggle(E.hSub,'is-quiet',E.hBatLine.classList.contains('is-off')&& !E.hNs.classList.contains('is-on'));
bowlRow();
}




function bowlRow(){
if(!E.hTiers|| !E.hSub|| !E.hBowl)return;
toggle(E.hTiers,'is-gone',bowlingNow()&&E.hSub.classList.contains('is-quiet')&& !E.hBowl.classList.contains('is-on'));
}

function needParts(t){


var out=[],prev='';
String(t).split(' ').forEach(function(w){
if(w)out.push(/\d/.test(w)?h('b',prev==='OFF'?'nd-v nd-balls':'nd-v',{text:w}):h('span','nd-k',{'data-tl':'need',text:w}));
prev=w;
});
return out;
}



function setNeed(t){
var key=String(t||'');
if(E.hNeed.__nk===key)return;
E.hNeed.__nk=key;
var m= /^NEED (\d+) OFF (\d+)$/.exec(key),cw=m?chaseWords({runs:0,target: +m[1],ballsLeft: +m[2]}):null;
var f=cw&&cw.forms&&cw.forms.length?cw.forms:m?[key]:null;
E.hNeed.textContent='';
if(!f){E.hNeed.textContent=key;return;}
[f[0],f[Math.min(1,f.length-1)],f[f.length-1]].forEach(function(w,i){append(E.hNeed,[h('span','nd-f nd-f'+i,null,needParts(w))]);});
}




function setRate(t,parV){
var key=parV!==null&&parV!==undefined?'P'+parV:'T'+String(t||'');
toggle(E.hBar,'has-par',key.charAt(0)==='P'&& !!t);
if(E.hRate.__rk===key)return;
var changed=E.hRate.__rk!==undefined&&E.hRate.__rk!==null&&E.hRate.__rk!==''&&!!t;
E.hRate.__rk=key;
toggle(E.hRate,'is-par',key.charAt(0)==='P');
E.hRate.textContent='';
if(key.charAt(0)==='P')append(E.hRate,[h('span','rt-k',{text:'PAR'}),h('b','rt-v',{text:String(parV)})]);
else E.hRate.textContent=String(t||'');
if(changed&&S.hudVisible&& !reducedMotion()){
restartAnim(E.hRate,'is-rate-pulse');
if(E.hSegInfo)restartAnim(E.hSegInfo,'is-info-pulse');
}
}
var _sbPulseT=null;
function pulseScorebug(kind){
if(!E.hBar||reducedMotion())return;
var cls='is-ev-'+kind;
var all=['is-ev-four','is-ev-six','is-ev-wicket'];
[E.hBar,E.hSegScore,E.hSegInfo,E.hRate].forEach(function(el){
if(!el)return;
all.forEach(function(c){el.classList.remove(c);});
restartAnim(el,cls);
});
if(_sbPulseT)clearTimeout(_sbPulseT);
_sbPulseT=later(function(){
[E.hBar,E.hSegScore,E.hSegInfo,E.hRate].forEach(function(el){
if(!el)return;
all.forEach(function(c){el.classList.remove(c);});
});
},kind==='six'?1150:950);
}










var BAR_FIT=['fit-0','fit-c','fit-1','fit-2','fit-4','fit-3','fit-5','fit-6'];


var BAR_FIT_PAR=['fit-0','fit-c','fit-1','fit-2','fit-4','fit-p','fit-3','fit-5','fit-6'];




var BAR_FIT_LANG=['fit-0','fit-c','fit-1','fit-2','fit-3','fit-4','fit-5','fit-6'];
var BAR_FIT_PAR_LANG=['fit-0','fit-c','fit-1','fit-2','fit-3','fit-4','fit-p','fit-5','fit-6'];
function langOn(){try{return!!(TC.Lang&&typeof TC.Lang.on==='function'&&TC.Lang.on());}catch(e){return false;}}

function barFitList(par){var l=langOn();return par?(l?BAR_FIT_PAR_LANG:BAR_FIT_PAR):(l?BAR_FIT_LANG:BAR_FIT);}

var PAR_TIP='PAR IS WHERE THE CHASE SHOULD BE BY NOW. ABOVE IT, YOU ARE AHEAD';
function barCut(){


var n=E.hNeed;
if(n&&n.offsetWidth>0&&n.firstChild){
var rg=document.createRange();
rg.selectNodeContents(n);
if(rg.getBoundingClientRect().width>n.getBoundingClientRect().width+0.05)return true;
}else if(n&&n.firstChild&&n.textContent&&E.hSegInfo&&E.hSegInfo.offsetWidth>0){
return true;
}
var els=[E.hSegInfo,E.hBar&&E.hBar.firstChild];
for(var i=0;i<els.length;i++){var e=els[i];if(e&&e.clientWidth>0&&e.scrollWidth>e.clientWidth)return true;}
return false;
}



function fitBar(){afterWrites('fitBar',fitBarNow);}
function fitKey(el,extra){
var cls=String(el.className).replace(/\bfit-\d\b/g,'');
return(el.textContent||'')+'|'+cls+'|'+(extra||'')+'|'+(E.hud?E.hud.className:'')+'|'+document.documentElement.className+'|'+vpKey();
}
function fitBarNow(){
if(!E.hBar)return;
var key=fitKey(E.hBar);
if(E.hBar.__fitKey===key)return;




var cl=E.hBar.classList,k=0,i,L=barFitList(cl.contains('has-par'));
if(E.hBar.__fitL!==L){for(i=0;i<BAR_FIT_PAR.length;i++)cl.remove(BAR_FIT_PAR[i]);E.hBar.__fitL=L;}
while(k<L.length&&cl.contains(L[k]))k++;
for(i=k;i<L.length;i++)cl.remove(L[i]);
if(!E.hBar.offsetWidth){
for(i=0;i<k;i++)cl.remove(L[i]);
E.hBar.__fitKey=null;return;
}




var base=(S.lastHud?String(S.lastHud.teamCode||'')+'|'+String(S.lastHud.mode||''):'')+'|'+cl.contains('has-par')+'|'+
cl.contains('no-info')+'|'+(E.hNeed&&E.hNeed.classList.contains('is-test'))+'|'+vpKey()+'|'+document.documentElement.className;
var sticky=E.hBar.__fitBase===base;
E.hBar.__fitBase=base;
if(barCut()){for(;k<L.length;k++){cl.add(L[k]);if(!barCut()){k++;break;}}}
else if(!sticky){while(k>0){cl.remove(L[k-1]);if(barCut()){cl.add(L[k-1]);break;}k--;}}
E.hBar.__fitKey=key;
fontWatch();
}

var VP={w:0,h:0,fonts:''};
function vpKey(){
if(!VP.w){VP.w=window.innerWidth||0;VP.h=window.innerHeight||0;}
var f=document.fonts&&document.fonts.status?document.fonts.status:'';
return VP.w+'x'+VP.h+f+(FONTS?FONTS.gen:0);
}







var FONTS={gen:0,armed:false};
function fontsIn(){
FONTS.gen++;
FONTS.armed=false;
if(!E.hBar)return;
if(S.hudCtx&&E.hCtx)renderCtx();
fitBar();fitTiers();
}

function fontWatch(){
var fs=document.fonts;
if(FONTS.armed|| !fs||fs.status!=='loading'|| !fs.ready||typeof fs.ready.then!=='function')return;
FONTS.armed=true;
try{fs.ready.then(fontsIn,function(){FONTS.armed=false;});}catch(e){FONTS.armed=false;}
}
function fontHook(){
var fs=document.fonts;
if(!fs)return;
try{if(typeof fs.addEventListener==='function')fs.addEventListener('loadingdone',fontsIn);}catch(e){}

try{if(fs.ready&&typeof fs.ready.then==='function')fs.ready.then(function(){if(S.hudCtx&&E.hCtx)renderCtx();fitBar();fitTiers();});}catch(e){}
}





function uiScale(){
var w=window.innerWidth||0,hh=window.innerHeight||0,s=Math.min(w,hh);
VP.w=w;VP.h=hh;
var k=s>=600?Math.round(clamp(1.06+(s-600)*0.000566,1.06,1.3)*100)/100:1;
var de=document.documentElement;
if(de&&de.style.getPropertyValue('--ui-k')!==String(k))de.style.setProperty('--ui-k',String(k));
}
uiScale();
function vpChanged(){VP.w=0;uiScale();if(E.hBar){fitBar();fitTiers();moveSync();}}


function vpShort(){
if(!VP.w){VP.w=window.innerWidth||0;VP.h=window.innerHeight||0;}
return Math.min(VP.w,VP.h);
}
window.addEventListener('resize',vpChanged,{passive:true});
window.addEventListener('orientationchange',vpChanged,{passive:true});





function testLabel(t,m){
var day=isNum(t.day)?t.day:1,ses=isNum(t.session)?t.session:1;
var hasT= !!m&&m.target!==null&&m.target!==undefined&&m.target!=='';
var cw=chaseWords({test:true,runs:m&&isNum(m.runs)?m.runs:0,target:hasT?m.target:null,lead:t.lead,inningsNo:t.inningsNo||1});
var full=cw?cw.text:'',short=cw?cw.short:'';
if(t.followOn&&cw){full+=' · F/O';short+=' · F/O';}

var fm=cw&&cw.forms?cw.forms[cw.forms.length-1]:short;


var ck=m&&m.clock&&m.clock.test&&m.clock.text?m.clock:null;
if(ck){
return{full:['DAY '+day,full?'':upper(ck.session||''),ck.text,full].filter(Boolean).join(' · '),short:['D'+day,ck.text,short].filter(Boolean).join(' · '),
min:cw?fm+(t.followOn?' · F/O':''):'D'+day+' · '+ck.text};
}
return{full:['DAY '+day,'SESSION '+ses,full].filter(Boolean).join(' · '),short:['D'+day,'S'+ses,short].filter(Boolean).join(' · '),
min:cw?fm+(t.followOn?' · F/O':''):'D'+day+' · S'+ses};
}



function slotRight(team,st,ns){
var L=S.slots||(S.slots={team:null,a:'',b:''});
if(!st)return false;
if(L.team!==team){L.team=team;L.a=st;L.b=ns||'';return false;}
if(!ns){if(st===L.b)return true;if(st!==L.a)L.a=st;return false;}
if(st===L.a&&ns===L.b)return false;
if(st===L.b&&ns===L.a)return true;
if(st===L.a){L.b=ns;return false;}
if(st===L.b){L.a=ns;return true;}
if(ns===L.a){L.b=st;return true;}
if(ns===L.b){L.a=st;return false;}
L.a=st;L.b=ns;
return false;
}


function proYou(){
try{
var fs=TC.Game&&typeof TC.Game.fullState==='function'?TC.Game.fullState():null;
return!!(fs&&fs.human&& !fs.bowling&&fs.own!==false);
}catch(e){return false;}
}

function outHoldOf(m){
var o=m&&m.outHold;
return o&&typeof o==='object'&&(o.slot==='striker'||o.slot==='nonStriker')&&o.name?o:null;
}




function hudDuck(el,o,id){
if(!el)return;
var k=o&&TC.DuckCam?TC.DuckCam.kind(o.runs,o.balls,true):null;
if(el.__dk===k)return;
el.__dk=k;
el.className='hb-duck'+(k?' dk-tiny dk--'+k:' is-off');
el.innerHTML=k?TC.DuckCam.svg(k,'hud-'+id):'';
}
function updateHUD(m){
if(!m|| !E.hud)return;
S.lastHud=m;
var mode=m.mode||'chase';
var nets=mode==='nets';
var ctx=S.hudCtx;
toggle(E.hud,'is-nets',nets);
setText(E.hTeam,upper(m.teamCode||''));

var runs=isNum(m.runs)?m.runs:0,wk=isNum(m.wickets)?m.wickets:0;
var prevRuns=S.hudRuns,prevWk=S.hudWk,sameSide=S.hudTeam===(m.teamCode||'');
S.hudRuns=runs;S.hudWk=wk;S.hudTeam=m.teamCode||'';


E.hSep.hidden=E.hWk.hidden= !!m.runsOnly;
if(!m.runsOnly)setText(E.hWk,String(wk));
if(sameSide&&isNum(prevRuns)&&runs>prevRuns&&runs-prevRuns<=7&&S.hudVisible){
var _delta=runs-prevRuns;
countUp(E.hRuns,runs,{from:prevRuns,ms:260});
bump(E.hSegScore);
if(!m.runsOnly&&isNum(prevWk)&&wk>prevWk)pulseScorebug('wicket');
else if(_delta>=6)pulseScorebug('six');
else if(_delta===4)pulseScorebug('four');
}else{
if(E.hRuns.__tcRoll)E.hRuns.__tcRoll.finish();
setText(E.hRuns,String(runs));
if(!m.runsOnly&&sameSide&&isNum(prevWk)&&wk>prevWk&&S.hudVisible){bump(E.hSegScore);pulseScorebug('wicket');}
}
var hasTarget= !nets&&m.target!==null&&m.target!==undefined&&m.target!=='';
var bl=isNum(m.ballsLeft)?m.ballsLeft:0;
var need='',rate='',meta=[];
var rrr=m.rrr!==null&&m.rrr!==undefined&&isFinite(Number(m.rrr))?'RRR '+fmt1(Number(m.rrr)):'';

var par= !nets&&isNum(m.par)?'PAR '+m.par:'';
if(par)rrr=par;
if(nets){
var n=m.nets||{};
need=isNum(n.perfectPct)?'PERFECT '+Math.round(n.perfectPct)+'%':'RR '+fmt1(isNum(m.crr)?m.crr:(n.sr?n.sr/100*6:0));
if(isNum(n.sr))meta.push('SR '+Math.round(n.sr));
meta.push('RR '+fmt1(isNum(m.crr)?m.crr:0));
}else if(m.runsNeeded!==null&&m.runsNeeded!==undefined&&hasTarget){

var cw=chaseWords({runs:runs,target:m.target,ballsLeft:isNum(m.ballsLeft)?m.ballsLeft:null});
need=cw?cw.text:m.runsNeeded<=0?'TARGET REACHED':'NEED '+m.runsNeeded+' OFF '+bl;

if(m.goal)rate='SIXES '+m.goal.sixesHit+'/'+m.goal.sixes;
meta.push('TARGET '+m.target);
if(rrr&&m.runsNeeded>0)meta.push(rrr);
meta.push('RR '+fmt1(m.crr));
}else if(m.goal){

need=m.goal.sixesNeeded>0?'NEED '+m.goal.sixesNeeded+(m.goal.sixesNeeded===1?' SIX':' SIXES')+' OFF '+bl:'GOAL REACHED';
meta.push('SIXES '+m.goal.sixesHit+'/'+m.goal.sixes,'RR '+fmt1(m.crr));
}else{
need=hasTarget?'TARGET '+m.target:'RR '+fmt1(m.crr);
}


var so=mode==='superover'&& !nets;
if(so){
var wl=Math.max(0,modeWickets('superover',1)-wk),wTxt=wl+(wl===1?' WKT':' WKTS');

if(m.runsNeeded!==null&&m.runsNeeded!==undefined&&hasTarget)rate=wTxt;else need=wTxt+' LEFT';
}


var ctxNeed=ctxNeedPart(ctx);
if(ctxNeed){need=ctxNeed;rate='';}
else if(ctx&&ctx.text&& /NEED/i.test(ctx.text)){need=m.runsNeeded>0?rrr:'';rate='';}
if(par&& !so&&need&&need!==par&&m.runsNeeded>0)rate=par;


var tst= !nets&&m.test&&typeof m.test==='object'?m.test:null;
toggle(E.hNeed,'is-test',!!tst);
if(tst){
var tl=testLabel(tst,m),tk=tl.full+'|'+tl.short+'|'+tl.min;
E.hNeed.__nk=null;
if(E.hNeed.__tl!==tk){
E.hNeed.__tl=tk;
E.hNeed.textContent='';
append(E.hNeed,[h('span','tl-full',{text:tl.full}),h('span','tl-short',{text:tl.short}),h('span','tl-min',{text:tl.min})]);
}
need=tl.full;rate='';
}else{E.hNeed.__tl=null;setNeed(need);}
setRate(rate,par&&rate===par?m.par:null);
toggle(E.hRate,'is-on',!!rate);

var ckT= !nets&& !tst&& !so&&m.clock&&m.clock.text?String(m.clock.text):'';
setText(E.hClock,ckT);
toggle(E.hClock,'is-on',!!ckT);
if(ckT)E.hClock.setAttribute('aria-label','The time: '+(m.clock.long||ckT));

toggle(E.hNeed,'is-pressure',!!m.pressure&& !nets);

var infoOff= !need;
toggle(E.hSegInfo,'is-off',infoOff);
toggle(E.hBar,'no-info',infoOff);

var isH100=String(m.format||'').toUpperCase()==='HUNDRED';
setText(E.hOvers,isH100?String(m.balls||0):m.oversText!==undefined?m.oversText:'0.0');
setText(E.hLimit,isH100?'/100 B':isNum(m.oversLimit)&&isFinite(m.oversLimit)?'/'+(m.oversLimit<1?'0.'+Math.round(m.oversLimit*6):m.oversLimit):'');
fitBar();






var oh=outHoldOf(m),ohS= !!oh&&oh.slot==='striker',ohN= !!oh&&oh.slot==='nonStriker';
var st=ohS?oh:m.striker||null,bowling=bowlingNow();
var nm=st?upper(st.name||st.short||''):'';
var nmS=surnameOnly(nm);
setText(E.hBatNmF,nameText(nm));
setText(E.hBatNmS,nmS!==nm?nameText(nmS):'');
E.hBatName.__short=nmS!==nm;
setText(E.hBatRuns,st?String(isNum(st.runs)?st.runs:(st.runs||0)):'');
setText(E.hBatBalls,st?'('+(isNum(st.balls)?st.balls:(st.balls||0))+')':'');
toggle(E.hBatLine,'is-off',!nm||bowling);
toggle(E.hSub,'is-bowling',bowling);
toggle(E.hBatStar,'is-off',ohS? !oh.you: !strikerIsYou());
toggle(E.hBatOut,'is-off',!ohS);
toggle(E.hBatLine,'is-out',ohS);
if(ohS)E.hBatLine.setAttribute('aria-label',nm+' out'+(oh.how?', '+oh.how:'')+', '+(oh.runs|0)+' off '+(oh.balls|0));
else if(E.hBatLine.hasAttribute('aria-label'))E.hBatLine.removeAttribute('aria-label');


var ns=ohN?oh:m.nonStriker||null,nsn=ns&& !bowling&& !nets?upper(ns.name||ns.short||''):'';
var nsS=surnameOnly(nsn);
setText(E.hNsNmF,nameText(nsn));
setText(E.hNsNmS,nsS!==nsn?nameText(nsS):'');
setText(E.hNsRuns,nsn?String(isNum(ns.runs)?ns.runs:(ns.runs||0)):'');
setText(E.hNsBalls,nsn?'('+(isNum(ns.balls)?ns.balls:(ns.balls||0))+')':'');
toggle(E.hNs,'is-on',!!nsn);
toggle(E.hNsStar,'is-off',!(nsn&&ns.you));
toggle(E.hNsOut,'is-off',!(nsn&&ohN));
toggle(E.hNs,'is-out',!!nsn&&ohN);

hudDuck(E.hBatDuck,ohS&&nm&& !bowling?oh:null,'st');
hudDuck(E.hNsDuck,nsn&&ohN?oh:null,'ns');
toggle(E.hBatMark,'is-off',!(nsn&&nm));


toggle(E.hSub,'st-right',slotRight(m.teamCode||'',nm,nsn));
applySplit();
toggle(E.hBatLine,'is-you',!!nm&&(ohS? !!oh.you:proYou()));
toggle(E.hNs,'is-you',!!(nsn&&ns.you));
renderCtx();
if(bowling&&S.cardsOpen&&S.cardsWhy!=='tap')hideCards();
if(bowling&&E.intro&&E.intro.firstChild&& !S.biWalk)bowlerIntroDock(true);


if(!ohS)renderEye(m.eye);
renderConc(ohS?null:m.testFocus);

var tileWas= !!E.hEyeTile&&E.hEyeTile.classList.contains('is-on');
toggle(E.hEyeTile,'is-on',(E.hEye.classList.contains('is-on')||(ohS&&E.hEyeTile.classList.contains('is-on')))&& !bowling);

if(E.hEyeTile&&tileWas!==E.hEyeTile.classList.contains('is-on')&&TC.ModesUI&&typeof TC.ModesUI.place==='function'){try{TC.ModesUI.place();}catch(eM){}}
toggle(E.hEyeTile,'is-out',ohS);
toggle(E.hEyeTile,'has-conc',E.hConc.classList.contains('is-on')&& !bowling);
renderRhythm(m.rhythm);
renderDrs(m.reviews);
renderSky(m.conditions);
renderPP(nets?null:m.powerplay);


var bw=m.bowler||{};
renderBowlLine(bw,m.thisOver,!bowling&& !nets,isH100?5:6);
bowlRow();


renderChips(m.thisOver,isH100?5:6);
var eqSub=meta.slice();
if(tst&&isNum(m.crr))eqSub=['RR '+fmt1(m.crr)];
eqSub=eqSub.filter(function(p){return p&&p!==need&& !(so&& /^RRR? /.test(p));});


var cnd=m.conditions&&Array.isArray(m.conditions.chips)?m.conditions.chips.slice(0,2).map(function(c){return upper(c&&c.text);}).filter(Boolean):[];
var st2=[];
if(cnd.length&& !nets)st2.push(cnd.join(' · '));
if(!nets&&m.powerplay&&m.powerplay.label)st2.push('POWERPLAY'+(isNum(m.powerplay.maxOut)?' · '+m.powerplay.maxOut+' OUT':''));
var rv=m.reviews&&isNum(m.reviews.max)&&m.reviews.max>0?(m.reviews.mine==='fielding'?m.reviews.fielding:m.reviews.batting):null;
if(!nets&&isNum(rv))st2.push(rv===1?'1 REVIEW LEFT':rv+' REVIEWS LEFT');






var street= !nets&& !!m.street,bare=so||street;
S.ocEq={so:so,main:bare?'':need||(isNum(m.crr)?'RR '+fmt1(m.crr):''),sub:bare?[]:eqSub,caption:ctx&&ctx.caption?upper(ctx.caption):'',status:street?'':st2.join(' · '),
kick: !nets&&m.rainKick?String(m.rainKick):'',par:par&& !so?m.par:null,
cond:cnd.length&& !nets?cnd.join(' · '):'',state:st2.slice(cnd.length&& !nets?1:0).join(' · '),
test:tst?testLabel(tst,m):null};
ocRender(m);

var fh= !!m.freeHit;
if(fh&& !E.hFree.classList.contains('is-on'))restartAnim(E.hFree,'is-on');
else if(!fh)E.hFree.classList.remove('is-on');


ocNoteOver(m);
fitTiers();
}



























var OC={MIN:3200,MIN_RIVAL:4300,MIN_SUM:3600,TAP_MS:4500,TAP_GRACE:350,SAFETY:14000,L3_MIN:2300,L3_DUR:4600,CO_MIN:1500,CO_MIN_SUB:2000,CO_STALE:3000,NAME_K:0.66,FACE_ROOM:0.6};

var OC_STALE={rhythm:1,threads_gap:1,sweetly_placed:1,hard_running:1,crowd_catch:1};
var STYLE_LABEL={offspin:'OFF-SPIN',legspin:'LEG-SPIN'};

function bowlType(b,long){
if(!b)return'';
var st=String(b.style||''),base=STYLE_LABEL[st]||typeLabel(b.type||'');

if(b.arm==='L'&& !long&&STYLE_LABEL[st])return st==='offspin'?'ORTHODOX':'WRIST SPIN';
if(!base|| !long||b.arm!=='L')return base;
return st==='offspin'?'LEFT-ARM SPIN':st==='legspin'?'LEFT-ARM WRIST SPIN':'LEFT-ARM '+base;
}


function armType(b){
var short=bowlType(b,false);
if(!b|| !short)return null;
var st=String(b.style||''),left=b.arm==='L';
var base=STYLE_LABEL[st]?(left?(st==='offspin'?'SPIN':'WRIST SPIN'):STYLE_LABEL[st]):typeLabel(b.type||'');
return base?{full:(left?'LEFT-ARM ':'RIGHT-ARM ')+base,short:short}:null;
}

function faceFor(name,src){
if(typeof src==='string'&&src)return src;
var k=upper(name||'bowler');
S.faces=S.faces||{};
return S.faces[k]||(S.faces[k]=faceSVG(k));
}

function renderBowlLine(bw,overList,on,bpo){
if(!E.hBowl)return;
bpo=bpo===5?5:6;
var nm=upper(bw.name||bw.short||'');
on= !!on&& !!nm;
toggle(E.hBowl,'is-on',on);
toggle(E.hud,'has-bowl',on);
if(!on)return;
setText(E.hBwName,nameText(nm));
setPortrait(E.hBwPic,faceFor(nm,bw.portrait));
var ty=bowlType(bw,false),figs=bw.figures||'0-0',ov=bw.overs||'0.0';



var at=armType(bw),tk=at?at.full+'|'+at.short:'';
if(E.hBwType.__k!==tk){
E.hBwType.__k=tk;
E.hBwType.textContent='';
if(at)append(E.hBwType,[h('span','hbw-tf',{text:at.full}),h('span','hbw-ts',{text:at.short})]);
}
E.hBwType.className='hbw-type ty--'+(bw.type||'none')+(at?'':' is-off');
if(at)ty=at.full;
setText(E.hBwFigs,figs);
setText(E.hBwOv,'('+ov+')');
var list=Array.isArray(overList)?overList:[],kinds=[];
for(var i=0;i<list.length;i++){var k=chipKind(list[i]);if(k!=='wd'&&k!=='nb'&&k!=='empty')kinds.push(k);}
var dk=bpo+':'+kinds.join(',');
if(E.hBwDots.__k!==dk){
E.hBwDots.__k=dk;
E.hBwDots.innerHTML='';
for(i=0;i<Math.max(bpo,kinds.length);i++)E.hBwDots.appendChild(h('i','bd bd--'+(kinds[i]||'empty')));
}
var left=Math.max(0,bpo-kinds.length);
E.hBowl.setAttribute('aria-label','Bowling: '+nm+(ty?', '+ty.toLowerCase():'')+', '+figs+' off '+ov+(bpo===5?' balls, ':' overs, ')+
left+(left===1?' ball':' balls')+(bpo===5?' left in the set':' left in the over'));
}





var BOWL_FIT=['fit-t','fit-1','fit-3','fit-4','fit-2'];


function fitTiers(){afterWrites('fitTiers',fitTiersNow);}
function fitTiersNow(){
var b=E.hBowl,inr=b?b.firstChild:null;
if(!b|| !inr|| !E.hTiers)return;
var key=fitKey(E.hTiers,String(b.className).replace(/\bfit-[\dt]\b/g,'')+'|'+(E.hSub?String(E.hSub.className).replace(/\b(no-eyelbl|no-rhylbl|eye-short|eye-thin|eye-slim|name-short|sq-off|ns-tight|bat-tight|bat-small|balls-tight|row-tight|bat-clip|st-right)\b/g,''):'')+
'|'+(E.hBatLine&&E.hBatLine.classList.contains('is-out')?'o':'')+(E.hNs&&E.hNs.classList.contains('is-out')?'o':'')).replace(/\bis-stacked\b/g,'');
if(E.hTiers.__fitKey===key)return;
fitSubEye();


var bbase=(E.hBwName?E.hBwName.textContent:'')+'|'+vpKey()+'|'+document.documentElement.className;
if(b.__fitBase!==bbase){for(var i=0;i<BOWL_FIT.length;i++)b.classList.remove(BOWL_FIT[i]);b.__fitBase=bbase;}
if(!b.classList.contains('is-on')|| !b.offsetWidth){toggle(E.hTiers,'is-stacked',false);E.hTiers.__fitKey=b.classList.contains('is-on')?null:key;return;}
toggle(E.hTiers,'is-stacked',b.offsetTop>E.hSub.offsetTop+2);
for(var k=0;k<BOWL_FIT.length&&inr.scrollWidth>inr.clientWidth+1;k++)if(!b.classList.contains(BOWL_FIT[k]))b.classList.add(BOWL_FIT[k]);
E.hTiers.__fitKey=key;
fontWatch();
}


function fitSubEye(){
var s=E.hSub;
if(!s)return;









var all=['name-short','bat-small','balls-tight','row-tight','bat-clip'];
var base=(S.slots?S.slots.team:'')+'|'+vpKey()+'|'+document.documentElement.className;
if(s.__fitBase!==base){for(var r=0;r<all.length;r++)s.classList.remove(all[r]);s.__fitBase=base;}
s.classList.remove('no-eyelbl','no-rhylbl','eye-short','eye-thin','eye-slim','sq-off','ns-tight','bat-tight');
if(!(s.offsetWidth>0)){s.__fitBase=null;return;}


var outNow=E.hBatLine.classList.contains('is-out')||E.hNs.classList.contains('is-out');
if(!outNow&&E.hBatLine.style.fontSize)E.hBatLine.style.fontSize='';
if(!outNow&&E.hNs.style.fontSize)E.hNs.style.fontSize='';



var right=s.classList.contains('st-right'),lEl=right?E.hNs:E.hBatLine,rEl=right?E.hBatLine:E.hNs;
var both=E.hNs.classList.contains('is-on');
var fpx=function(){return parseFloat(window.getComputedStyle(s).fontSize)||15;};


var need=function(el){
var ra=document.createRange(),rn=document.createRange(),n=el.querySelector('.hb-name, .hb-ns-n');
ra.selectNodeContents(el);
rn.selectNodeContents(n);

var er=el.getBoundingClientRect(),nb=n.getBoundingClientRect().width,nm=rn.getBoundingClientRect().width;
var all0=ra.getBoundingClientRect().right-er.left+2+Math.max(0,nm-nb);
return{all:all0,least:all0-nm+fpx()*2.4};
};
var split=function(){
if(!both){S.split=null;applySplit();return true;}
var na=need(lEl),nb=need(rEl),av=Math.max(1,s.clientWidth-(parseFloat(window.getComputedStyle(s).paddingLeft)||0)-(parseFloat(window.getComputedStyle(s).paddingRight)||0)),sh,fits=na.all+nb.all<=av;



var pa=parseFloat(window.getComputedStyle(lEl).paddingLeft)||0,pb=parseFloat(window.getComputedStyle(rEl).paddingLeft)||0;
na={all:na.all-pa,least:na.least-pa};
nb={all:nb.all-pb,least:nb.least-pb};
av=Math.max(1,av-pa-pb);
if(fits)sh=na.all/(na.all+nb.all);
else{
var ex=av-na.least-nb.least,xa=Math.max(0,na.all-na.least),xb=Math.max(0,nb.all-nb.least);
sh=ex<=0||xa+xb<=0?na.least/(na.least+nb.least):(na.least+ex*xa/(xa+xb))/av;
}
S.split={a:S.slots?S.slots.a:'',share:clamp(sh,0.3,0.7)};
applySplit();
return fits;
};
var over=function(el){return!!el&&el.offsetWidth>0&&el.scrollWidth>el.clientWidth+0.5;};
var tight=function(){return over(E.hBatLine)||(both&&over(E.hNs));};


if(outNow){fitOut();if(tight())split();return;}
var pk=base+'|'+(S.slots?S.slots.a+'|'+S.slots.b:'');
if(s.__splitKey!==pk){

s.__splitKey=pk;
var k=0;
while(k<all.length&&s.classList.contains(all[k]))k++;
if(split())return;
for(;k<all.length;k++){s.classList.add(all[k]);if(split())return;}
return;
}
if(!tight())return;

for(var i=0;i<all.length;i++){
if(s.classList.contains(all[i]))continue;
s.classList.add(all[i]);
if(split()|| !tight())return;
}
}






function fitOut(){
var outs=[E.hBatLine,E.hNs];
for(var i=0;i<outs.length;i++){
var el=outs[i];
if(!el)continue;
el.style.fontSize='';
if(!el.classList.contains('is-out'))continue;
var em=0.88,k=0;
while(el.offsetWidth>0&&el.scrollWidth>el.clientWidth+0.5&&k++ <4){em-=0.04;el.style.fontSize=em.toFixed(2)+'em';}
}
}


function applySplit(){
var sp=S.split,s=E.hSub;
if(!s)return;
var right=s.classList.contains('st-right'),lEl=right?E.hNs:E.hBatLine,rEl=right?E.hBatLine:E.hNs;
var on= !!(sp&&E.hNs.classList.contains('is-on')&&S.slots&&sp.a===S.slots.a);
var gl=on?String(Math.round(sp.share*1000)):'',gr=on?String(1000-Math.round(sp.share*1000)):'';
if(lEl.style.flexGrow!==gl)lEl.style.flexGrow=gl;
if(rEl.style.flexGrow!==gr)rEl.style.flexGrow=gr;
}

function ocKeyOf(m){
var bw=m.bowler||{},ov=String(m.oversText!==undefined&&m.oversText!==null?m.oversText:'0').split('.')[0];
var t=m.test&&typeof m.test==='object'?'|D'+(m.test.day||1)+'S'+(m.test.session||1):'';
return(m.teamCode||'')+'|'+ov+'|'+upper(bw.name||bw.short||'')+t;
}




function ocNoteOver(m){
var O=S.oc;
if(m.mode==='nets'|| !m.bowler){O.pend=null;return;}
var key=ocKeyOf(m),was=O.key?O.key.split('|'):null,now2=key.split('|');
if(key!==O.key){

if(was&&was[0]===now2[0]&&(+now2[1]||0)<(+was[1]||0))O.seen={};
var midOver=(+(String(m.oversText||'0').split('.')[1]||0))>0;
var newBowler= !!(was&&was[0]===now2[0]&&was[1]===now2[1]);
var firstLook= !O.key;
O.key=key;
if(!O.seen[key]){

if(!midOver||newBowler||firstLook){O.pend=key;O.first=String(m.oversText)==='0.0';O.intro=introPeek();}
else{O.seen[key]=true;O.pend=null;}
}
}
ocTry();
}

function introPeek(){
try{var d=TC.Game&&typeof TC.Game.overIntroPeek==='function'?TC.Game.overIntroPeek():null;if(d)d.peek=true;return d;}catch(e){return null;}
}

function ocAgain(){
var O=S.oc;
if(!O.key)return;
delete O.seen[O.key];
O.pend=O.key;
O.first=false;
}
function gameState(){try{return TC.Game&&typeof TC.Game.getState==='function'?TC.Game.getState():'PRE_BALL';}catch(e){return'';}}

function fastForward(){
try{var fs=TC.Game&&typeof TC.Game.fullState==='function'?TC.Game.fullState():null;return!!(fs&&(fs.simming||(!fs.human&&fs.speed>1)));}catch(e){return false;}
}

function modesPaced(){
try{if(TC.Game&&typeof TC.Game.fullState==='function'&&TC.Game.fullState())return false;}catch(e){}
var cfg=S.matchCfg;
return!!(cfg&&cfg.modes&&typeof cfg.modes==='object'&&cfg.modes.pace);
}

function ocEligible(){
return!bowlingNow()&& !fastForward()&& !modesPaced()&& !(E.play&&E.play.classList.contains('is-tut'))&& !(S.lastHud&&S.lastHud.mode==='nets')&&
!(S.matchCfg&&S.matchCfg.ftue);
}
function ocDeadBall(){return S.hudVisible&& !S.ballLive&&S.screen==='none'&& !S.broadcast&&matchView()&&gameState()==='PRE_BALL';}

function ocDue(){var O=S.oc;return!!(O.pend&&O.pend===O.key&&S.hudVisible&&ocEligible());}



function ocMin(){var d=S.oc.intro;return d&&(d.taunt||d.eyebrow)?OC.MIN_RIVAL:d&&(d.sum||d.win)?OC.MIN_SUM:OC.MIN;}
function ocCardUp(){return S.cardsOpen&&S.cardsWhy!=='tap';}
function bigKind(k){return k!=='runs'&&k!=='dot';}


function ocBlocked(){
var x=stageScan(),t=now();
if(x.prompt||x.drs||momentUp()||S.biUp)return 200;
var fl=firstLeft();
if(fl>0)return Math.min(fl+160,500);
if(bigPopUp()||S.pop.queue.some(function(q){return bigKind(q.kind);}))return 150;
if(x.streak)return 200;

try{if(TC.Broadcast&&typeof TC.Broadcast.matchCardUp==='function'&&TC.Broadcast.matchCardUp())return 250;}catch(eM){}


try{if(TC.Game&&typeof TC.Game.introPending==='function'&&TC.Game.introPending())return 150;}catch(eI){}
var cur=STG.l3Cur;
if(cur&&x.lower){
var left=OC.L3_MIN-l3Seen(cur);
if(left>0)return Math.min(left+20,400);
l3Off();
return 280;
}
var co=S.co.cur;
if(co){
var cl=(co.min||OC.CO_MIN)-(t-co.at);
if(cl>0)return Math.min(cl+20,300);
endCallout(false);
return 240;
}
if(layerToastUp())return 200;
if(S.toastCur){
if(t-S.toastCur.at<1500)return 150;
endToast(S.toastCur.el,false);
return 220;
}
return 0;
}

function layerToastUp(){
try{
if(TC.CareerUI&&typeof TC.CareerUI.toastBusy==='function'&&TC.CareerUI.toastBusy())return true;
if(TC.ProUI&&typeof TC.ProUI.toastBusy==='function'&&TC.ProUI.toastBusy())return true;
if(TC.ModesUI&&typeof TC.ModesUI.toastBusy==='function'&&TC.ModesUI.toastBusy())return true;
}catch(e){}
return false;
}

function ocTry(){
var O=S.oc;
clearTimeout(O.tryT);
if(!O.pend)return;
if(O.pend!==O.key){O.pend=null;return;}
if(!ocDeadBall())return;
if(!ocEligible()){O.seen[O.pend]=true;O.pend=null;return;}
if(S.cardsOpen&&S.cardsWhy!=='tap'){O.seen[O.pend]=true;O.pend=null;ocRender(S.lastHud);return;}
var wait=ocBlocked();
if(wait>0){O.tryT=later(ocTry,wait);return;}
O.seen[O.pend]=true;
O.pend=null;
showCards('over');
}


function ocWaiting(){
if(STG.l3Wait||S.toastQ.length||S.co.queue.length||S.pop.queue.length)return true;
try{var cu=TC.CareerUI;if(cu&&typeof cu.pendingMs==='function'&&cu.pendingMs()>0)return true;}catch(e){}
return false;
}
function ocTick(){
clearTimeout(S.timers.cards);
if(!ocCardUp())return;
var age=now()-S.cardsAt;


if(age>=OC.SAFETY||(age>=ocMin()&&(ocWaiting()||S.oc.covers||S.oc.blind))){hideCards();return;}
if((S.ocTicks=(S.ocTicks||0)+1)%2===0)ocFitHeight();
S.timers.cards=later(ocTick,250);
}



function holdFor(){
if(!S.hudVisible||S.screen!=='none'|| !matchView())return 0;
var t=now(),ms=0,O=S.oc,over=false;
if(ocCardUp()){ms=Math.max(0,ocMin()-(t-S.cardsAt));over=true;}
else if(ocDue()){ms=ocMin()+400;over=true;}
var cur=STG.l3Cur;
if(cur&&STG.ext.lower)ms+=Math.max(0,OC.L3_MIN-l3Seen(cur));
if(S.co.cur)ms+=Math.max(0,(S.co.cur.min||OC.CO_MIN)-(t-S.co.cur.at));
if(STG.l3Wait&&t-STG.l3Wait.at<8000)ms+=OC.L3_MIN+300;

try{if(TC.BoardUI&&typeof TC.BoardUI.flashRead==='function')ms=Math.max(ms,+TC.BoardUI.flashRead()||0);}catch(eM){}
ms=Math.max(ms,outReadLeft());
ms=Math.max(ms,firstLeft());

try{ms=Math.max(ms,TC.BoardUI&&TC.BoardUI.infoRead?TC.BoardUI.infoRead():0,TC.FirstBall?TC.FirstBall.readLeft():0);}catch(eF){}
if(over){
ms+=S.toastQ.length*2300+S.co.queue.length*OC.CO_MIN;
try{var cu=TC.CareerUI;if(cu&&typeof cu.pendingMs==='function')ms+=Math.max(0,+cu.pendingMs()||0);}catch(e){}
}
return Math.round(ms)/1000;
}

function setIntroFlag(){toggle(S.root,'has-intro',!!(S.biUp||ocCardUp()));}
function sameName(a,b){a=upper(a).trim();b=upper(b).trim();return!!a&& !!b&&(a.indexOf(b)>=0||b.indexOf(a)>=0);}

function ocRender(m){
if(!E.hCards|| !m)return;
var bw=m.bowler||{},d=S.oc.intro&&sameName(S.oc.intro.name,bw.name||bw.short)?S.oc.intro:null;
var tap=S.cardsWhy==='tap'&&S.cardsOpen;
var ovText=String(m.oversText!==undefined&&m.oversText!==null?m.oversText:'0'),ovNo=(parseInt(ovText,10)||0)+1;
var last=isNum(m.oversLimit)&&isFinite(m.oversLimit)&&m.oversLimit>1&&ovNo===m.oversLimit;
var legal=0,tov=Array.isArray(m.thisOver)?m.thisOver:[];
for(var i=0;i<tov.length;i++){var ck=chipKind(tov[i]);if(ck!=='wd'&&ck!=='nb'&&ck!=='empty')legal++;}
var left=6-legal;
var ovWord=S.ocEq&&S.ocEq.so?'SUPER OVER':last?'LAST OVER':'OVER '+ovNo;

var rainKick= !tap&& !(d&&d.eyebrow)&&S.ocEq&&S.ocEq.kick?S.ocEq.kick:'';
var kick=ovWord+(tap?(legal>0&&left>0?' · '+left+(left===1?' BALL LEFT':' BALLS LEFT'):''):
' · '+upper(d&&d.eyebrow?d.eyebrow:rainKick||'NOW BOWLING'));



var ask= !tap&& !(d&&d.eyebrow)&& !rainKick&&m.ask&&m.ask.full?m.ask:null;
E.ocKick.__fits=ask?[ovWord+' · '+upper(ask.who)+': '+upper(ask.full),ovWord+' · '+upper(ask.who)+': '+upper(ask.short||ask.full),
upper(ask.who)+': '+upper(ask.short||ask.full)]:null;
if(ask)kick=E.ocKick.__fits[0];
toggle(E.hCards,'has-ask',!!ask);
setText(E.ocKick,kick);
toggle(E.hCards,'is-rival',!!(d&&(d.taunt||d.eyebrow)));

var full=nameText(upper(d&&d.name?d.name:(bw.name||bw.short||''))),short=nameText(upper(bw.name||bw.short||''));
E.ocName.__full=full;E.ocName.__short=short;
if(E.ocName.__shown!==full&&E.ocName.__shown!==short){setText(E.ocName,full);E.ocName.__shown=full;}
setPortrait(E.ocPic,faceFor(short,d&&d.portrait?d.portrait:bw.portrait));
var ty=bowlType({type:bw.type||(d&&d.type),style:bw.style,arm:bw.arm||(d&&d.arm)},true);
setText(E.ocType,ty);
E.ocType.className='oc-type pill pill--'+(bw.type||(d&&d.type)||'none')+(ty?'':' is-off');
var figs=d&&d.figures?String(d.figures):(isNum(parseFloat(bw.overs))&&parseFloat(bw.overs)>0?(bw.figures||'0-0')+' ('+bw.overs+' OV)':'FIRST OVER');
setText(E.ocFigs,sepText(upper(figs)));
setText(E.ocSide,d&&d.around?'ROUND THE WICKET':'');
toggle(E.ocSide,'is-off',!(d&&d.around));

if(d&&d.duel){
var dk=String(d.duel)+'|'+String(d.duelLine||'');
if(E.ocTaunt.__dk!==dk){
E.ocTaunt.__dk=dk;
E.ocTaunt.textContent='';
append(E.ocTaunt,[h('b','oc-duel-k',{text:String(d.duel)}),d.duelLine?h('span','oc-duel-l',{text:String(d.duelLine)}):null]);
}
}else{E.ocTaunt.__dk=null;setText(E.ocTaunt,d&&d.taunt?'\u201c'+String(d.taunt)+'\u201d':'');}
toggle(E.ocTaunt,'is-duel',!!(d&&d.duel));
toggle(E.hCards,'has-duel',!!(d&&d.duel));
toggle(E.ocTaunt,'is-off',!(d&&(d.taunt||d.duel)));


var sum= !tap&&d&&d.sum?String(d.sum):'',win= !tap&&d&&d.win?String(d.win):'',sk=sum+'|'+win;
if(E.ocSum.__k!==sk){
E.ocSum.__k=sk;
E.ocSum.textContent='';
append(E.ocSum,[sum?h('span','oc-sum-t',{text:sum}):null,win?h('span','oc-win',{text:win}):null]);
}
toggle(E.ocSum,'is-off',!sum&& !win);
toggle(E.hCards,'has-sum',!!(sum||win));
if(sum&&S.cardsOpen&& !tap)d.sumShown=now();

var say= !tap&&d&&d.say?String(d.say):'';
setText(E.ocSay,say);
toggle(E.ocSay,'is-off',!say);
toggle(E.hCards,'has-say',!!say);
fillOcBatter(E.ocBatS,m.striker,strikerIsYou());
fillOcBatter(E.ocBatN,m.nonStriker,false);
var eq=S.ocEq||{main:'',sub:[]};
var nm= /^NEED (\d+) OFF (\d+)$/.exec(eq.main||''),key=(eq.main||'')+'|'+eq.sub.join('|')+'|'+(eq.test?eq.test.short:'');
if(E.ocNeed.__k!==key){
E.ocNeed.__k=key;
E.ocNeed.textContent='';

if(nm)append(E.ocNeed,[h('span','nd-k',{'data-tl':'need',text:'NEED'}),h('b','nd-v',{text:nm[1]}),h('span','nd-k',{'data-tl':'need',text:'OFF'}),h('b','nd-v nd-balls',{text:nm[2]})]);



else if(eq.test)append(E.ocNeed,[h('span','tl-full',{text:ocTestText(eq.test.full)}),h('span','tl-short',{text:ocTestText(eq.test.short)})]);
else E.ocNeed.textContent=eq.main||'';
setText(E.ocRates,sepText(eq.sub.join(' · ')));
}
toggle(E.ocNeed.parentNode,'is-off',!eq.main&& !eq.sub.length);
toggle(E.ocNeed.parentNode,'has-need',!!nm);
toggle(E.ocOver,'is-off',!tap);
var words=tap|| !!S.oc.first;


var parTip= !tap&&eq.par!==null&&eq.par!==undefined&& !UI.tipSeen('hud-par')?PAR_TIP:'';
if(parTip&&S.cardsOpen&& !S.parTipT){
S.parTipT=setTimeout(function(){S.parTipT=0;if(S.cardsOpen&&E.hCardMeta.offsetHeight>0&&E.hCardMeta.textContent===PAR_TIP)tipMark('hud-par');},TIP_SEEN_MS);
}
setText(E.hCardMeta,parTip||sepText(eq.caption||''));
toggle(E.hCardMeta,'is-off',!parTip&&(!words|| !eq.caption));
setText(E.hCardMeta2,sepText(eq.status||''));
toggle(E.hCardMeta2,'is-off',!words|| !eq.status);
E.hCards.setAttribute('aria-label',kick+'. '+(full||'')+(ty?', '+ty:'')+', '+figs+'. '+(eq.main||''));
if(S.cardsOpen)afterWrites('ocFit',ocFitBoth);
}
function ocFitBoth(){
if(!S.cardsOpen)return;
ocFit();ocFitHeight();

try{if(TC.BoardUI&&typeof TC.BoardUI.reflow==='function')TC.BoardUI.reflow();}catch(e){}
}


function ocFloor(){
var root=uiRoot(),list=[E.focus,E.ticker,E.timing,E.foot],floor=0;
try{
var sim=root?root.querySelector('.pui-sim.is-on'):null,coach=E.mid?E.mid.querySelector('.tc-coach.is-on'):null;
if(sim)list.push(sim);
if(coach)list.push(coach);


var fb=E.fieldBtn,cr=E.hCards?E.hCards.getBoundingClientRect():null;
if(fb&& !fb.hidden&&cr&&cr.width>0&&fb.getBoundingClientRect().left<cr.right)list.push(fb);
}catch(e){}
for(var i=0;i<list.length;i++){
var el=list[i];
if(!el||el.hidden|| !el.getClientRects().length)continue;
if(el===E.ticker&& !el.classList.contains('is-on'))continue;
var cs=window.getComputedStyle(el);

if(cs.visibility==='hidden'||(+cs.opacity<0.05&&el!==E.focus))continue;
var r=el.getBoundingClientRect();
if(r.height>0&&r.top>0&&(!floor||r.top<floor))floor=r.top;
}
return floor;
}



var OC_FIT=['fh-1','fh-2','fh-3'];
function ocFitHeight(){
var c=E.hCards;
if(!c|| !S.cardsOpen|| !E.hud)return;
var floor=ocFloor(),hr=E.hud.getBoundingClientRect();
var top=hr.bottom+6;
var fig=ocFigTop(hr.left+c.offsetLeft,hr.left+c.offsetLeft+c.offsetWidth,top);



S.oc.blind= !fig&&ocBlind();



var vhF=window.innerHeight||0;
var lim=floor>0?floor-8:vhF>0?vhF-8:Infinity;



var cam0=null;
try{var sb0=TC.Game&&typeof TC.Game.strikerBox==='function'?TC.Game.strikerBox():null;cam0=sb0?sb0.cam:null;}catch(e0){cam0=null;}
var vw0=window.innerWidth||0,vh0=window.innerHeight||0;
var lim0=lim;





var side0=cam0==='intro'&&vw0>vh0&&vh0<600;
if(side0&&S.cardsWhy!=='tap')c.classList.add('oc-face');
else if(side0)lim=Math.min(lim,vh0*OC.FACE_ROOM);
S.oc.covers=false;
if(!fig){ocLadder(c,top,lim);return;}




S.oc.covers= !ocLadder(c,top,Math.min(lim0,fig.t-2));
if(fig.cam!=='intro'){if(S.oc.covers){S.oc.fold=true;hideCards();}return;}


ocLadder(c,top,lim);
}
function ocBlind(){
try{var sb=TC.Game&&typeof TC.Game.strikerBox==='function'?TC.Game.strikerBox():null;return!!(sb&&sb.cam==='intro'&& !sb.view);}catch(e){return false;}
}

function ocLadder(c,top,lim){
for(var i=0;i<OC_FIT.length;i++)c.classList.remove(OC_FIT[i]);
if(lim===Infinity)return true;
for(var k=0;k<=OC_FIT.length;k++){
if(top+c.offsetHeight<=lim)return true;
if(k<OC_FIT.length)c.classList.add(OC_FIT[k]);
}
return false;
}





function ocFigTop(left,right,top){
var sb=null;
try{sb=TC.Game&&typeof TC.Game.strikerBox==='function'?TC.Game.strikerBox():null;}catch(e){sb=null;}
if(!sb)return null;
var list=sb.cam==='intro'?[sb.view]:[sb.live,sb.cam==='batting'?sb.view:null],best=null;
for(var i=0;i<list.length;i++){
var f=list[i];
if(!f||Math.min(right,f.r)-Math.max(left,f.l)<=2||f.b<=top)continue;
if(!best||f.t<best.t)best={t:f.t,cam:sb.cam};
}
return best;
}


function ocFit(){
var el=E.ocName,box=el?el.parentNode:null;
if(!el|| !box|| !box.clientWidth)return;
var px=parseFloat(window.getComputedStyle(box).fontSize)||20,w=box.clientWidth;
var full=el.__full||'',short=el.__short||full;
var t= !short||w>=full.length*OC.NAME_K*px*0.86?full:short;
if(el.__shown!==t){setText(el,t);el.__shown=t;}
el.style.setProperty('--n',String(Math.max(6,t.length)));
ocKickFit();
}

function ocKickFit(){
var k=E.ocKick,fits=k?k.__fits:null;
if(!fits|| !k.clientWidth)return;
for(var i=0;i<fits.length;i++){
if(k.textContent!==fits[i])setText(k,fits[i]);
if(k.scrollWidth<=k.clientWidth+1)return;
}
}



function showCards(reason){
if(!E.hCards)return false;
var tap=reason==='tap';
if(!S.hudVisible||S.ballLive||S.screen!=='none'||S.broadcast)return false;
if(tap&&(stageScan().prompt||STG.ext.drs||momentUp()))return false;


if(!tap&&bowlingNow())return false;
if(tap&&S.co.cur)endCallout(false);




if(!tap)S.co.queue=S.co.queue.filter(function(q){return!OC_STALE[String(q.kind).split(' ')[0]];});
if(!tap)ocLineGate();
clearTimeout(S.timers.cards);
S.cardsOpen=true;
S.cardsWhy=tap?'tap':'over';
S.cardsAt=now();
if(!tap)S.oc.cut=false;
E.hCards.classList.remove('oc-face');
toggle(E.hCards,'is-tap',tap);
toggle(E.hCards,'is-first',!tap&& !!S.oc.first);
ocRender(S.lastHud);
toggle(E.hud,'is-cards',true);
toggle(S.root,'has-cards',true);
setIntroFlag();

var obj=E.play.querySelector('.cui-strip.is-open');
if(obj)obj.classList.remove('is-open');
E.hCards.setAttribute('aria-hidden','false');
afterWrites('ocFit',ocFitBoth);


clearTimeout(S.timers.cardsFit);clearTimeout(S.timers.cardsFit2);
S.timers.cardsFit=later(function(){if(S.cardsOpen)ocFitHeight();},300);
S.timers.cardsFit2=later(function(){if(S.cardsOpen)ocFitHeight();},900);
stageSync();
if(S.toastCur)placeToasts();
if(!S.opts.hold)S.timers.cards=later(tap?hideCards:ocTick,tap?OC.TAP_MS:ocMin());
return true;
}
function hideCards(){
clearTimeout(S.timers.cards);
if(!S.cardsOpen)return;
var over=S.cardsWhy!=='tap';


if(over){
S.oc.cut= !!S.oc.fold&&now()-S.cardsAt<ocMin()-250;
S.oc.fold=false;
var sd=S.oc.intro;
if(S.oc.cut&&sd&&sd.sum){clearTimeout(S.timers.ocSum);S.timers.ocSum=later(function(){ocSumCheck(sd);},60);}
}
S.cardsOpen=false;
toggle(E.hud,'is-cards',false);
toggle(S.root,'has-cards',false);
if(E.hCards)E.hCards.setAttribute('aria-hidden','true');
setIntroFlag();

if(E.hBowl&&E.hBowl.classList.contains('is-on')&& !reducedMotion()){
clearTimeout(S.timers.bwLand);
S.timers.bwLand=later(function(){if(!S.cardsOpen)restartAnim(E.hBowl,'is-land');},140);
}
if(over)S.oc.intro=null;
stageSync();
if(over){flushToasts();pumpCallouts();}
}

function setHUDVisible(b){
var was= !!S.hudVisible;
S.hudVisible= !!b;
toggle(E.hud,'is-hidden',!S.hudVisible);
toggle(E.mid,'is-hidden',!S.hudVisible&& !S.broadcast);

if(!S.hudVisible){hideCards();S.eyeLevel= -1;S.eyeFill= -1;S.eyeWho=null;S.rhythmMult=1;S.hudRuns=null;S.hudWk=null;}
else{
if(!was&&E.hBar&& !reducedMotion())restartAnim(E.hBar,'rc-sb-slide');
ocTry();raf(fitTiers);
}
refreshLive();
}
function setControlsVisible(b){
S.controlsVisible= !!b;
if(!E.foot)return;
toggle(E.foot,'is-hidden',!S.controlsVisible);
toggle(E.play,'no-controls',!S.controlsVisible);
msTopSync();
if(S.controlsVisible)moveSync();
if(S.controlsVisible&&S.handTagPending&&S.screen==='none')handTagShow();
if(!S.controlsVisible){
var downs=E.foot.querySelectorAll('.is-down');
for(var i=0;i<downs.length;i++)downs[i].classList.remove('is-down');
if(S.loftHeld)holdLoft(false);
}
refreshLive();
}
function refreshLive(){
var live=(S.hudVisible||S.controlsVisible)&&S.screen==='none';
toggle(E.play,'is-live',live);
toggle(E.play,'is-covered',S.screen!=='none');
}











var PRESS_SEL='button, [role="button"], .md-tile, .md-row';
var PRESS_HOLD_MS=140;
function pressInit(){
if(S.pressBound)return;
S.pressBound=true;
var cur=null,t0=0,tm=0;
function off(){
clearTimeout(tm);
var el=cur;
if(!el)return;
var left=PRESS_HOLD_MS-(Date.now()-t0);
cur=null;
if(left>0)tm=setTimeout(function(){el.classList.remove('is-press');},left);
else el.classList.remove('is-press');
}
document.addEventListener('pointerdown',function(ev){
if(ev.button!==undefined&&ev.button>0)return;
var t=ev.target,el=null;
try{el=t&&t.closest?t.closest(PRESS_SEL):null;}catch(e){el=null;}
if(!el||el.disabled||el.classList.contains('ctl')||el.closest('.tc-controls'))return;
if(cur&&cur!==el)cur.classList.remove('is-press');
clearTimeout(tm);
cur=el;t0=Date.now();
S.pressShown=null;
raf(function(){if(cur===el)S.pressShown=el;});
el.classList.add('is-press');
},true);
document.addEventListener('pointerup',off,true);
document.addEventListener('pointercancel',off,true);
}
function bindPress(el,fn,up){
var active={};
var count=0;
el.addEventListener('pointerdown',function(ev){
if(ev.button!==undefined&&ev.button>0)return;
ev.preventDefault();
ev.stopPropagation();
if(!active[ev.pointerId]){active[ev.pointerId]=true;count++;}
el.classList.add('is-down');
fn(ev);
});
var release=function(ev){
if(active[ev.pointerId]){delete active[ev.pointerId];count--;}
if(count<=0){
var was=count===0&&el.classList.contains('is-down');
count=0;active={};el.classList.remove('is-down');
if(was&&up)up(ev);
}
};
el.addEventListener('pointerup',release);
el.addEventListener('pointercancel',release);
el.addEventListener('pointerleave',release);
el.addEventListener('lostpointercapture',release);
el.addEventListener('contextmenu',function(ev){ev.preventDefault();});
}

var SHOT_META={
leg:{label:'Leg side',cap:'LEG',deg:180},
off:{label:'Off side',cap:'OFF',deg:0},
block:{label:'Block',cap:'BLOCK',deg:90,glyph:'block'}
};

function plateArrow(deg){
return'<svg class="ic-parrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.6 12h15.2M12.4 5.4L19 12l-6.6 6.6" '+
'fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round" transform="rotate('+deg+' 12 12)"/></svg>';
}

function blockSVG(cls){
return'<svg class="'+(cls||'ic-parrow')+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3.4v10.2M7.4 9.4L12 14l4.6-4.6" '+
'fill="none" stroke="currentColor" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.6 19.6h14.8" fill="none" '+
'stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>';
}
function shotButton(shot){
var m=SHOT_META[shot];
var side=shot==='leg'||shot==='off';
var plate=h('span','ctl-plate',{'aria-hidden':'true'});
var el=h('button','ctl ctl--'+shot+(side?' ctl-side':' ctl-centre'),{
type:'button',tabindex:'-1','aria-label':m.label,'data-noskip':'','data-shot':shot
},plate);
el.__plate=plate;
bindPress(el,function(ev){
var t=evTime(ev);
call('onShot',shot,t);
});
return el;
}

function fillPlate(el,shot,onRight){
if(!el|| !el.__plate)return;
var m=SHOT_META[shot];
var side=shot==='leg'||shot==='off';
var deg=side?(onRight?0:180):m.deg;
var key=deg+'|'+(onRight?'r':'l');
if(el.__plate.__key===key)return;
el.__plate.__key=key;
el.__plate.innerHTML='';
var ic=h('span','ctl-ic',{html:m.glyph==='block'?blockSVG():plateArrow(deg)});
var cap=h('span','ctl-cap',{text:m.cap});
append(el.__plate,side&&onRight?[cap,ic]:[ic,cap]);
}




function sidesSwapped(){
var c=S.ctl||{};
return(!!c.swapSides!== !!c.leftHanded)!==(S.hand==='L'&& !c.fixedSides);
}

function setHand(hand,lefty){
var h=hand==='L'?'L':'R';
if(S.hand===h)return;
S.hand=h;
if(!E.controls)return;
var was=E.controls.classList.contains('is-swapped');
toggle(E.controls,'is-swapped',sidesSwapped());
toggle(E.controls,'is-lefty',h==='L');
fillPlates();
if(was!==E.controls.classList.contains('is-swapped')){




moveSync();
afterWrites('swapD',function(){
if(!E.controls)return;
var cw=E.controls.offsetWidth||0,sw=E.btn&&E.btn.leg?E.btn.leg.offsetWidth||0:0;
E.controls.style.setProperty('--swap-d',Math.max(0,cw-sw)+'px');
});
restartAnim(E.controls,'is-sideswap');
handTagSwap(typeof lefty==='boolean'?lefty:h==='L');
}
}





var HANDTAG_KEY='tonk.ui.handTags',HANDTAG_MAX=3,HANDTAG_MS=1900;
function handTagsShown(){try{return Math.max(0,parseInt(window.localStorage.getItem(HANDTAG_KEY),10)||0);}catch(e){return HANDTAG_MAX;}}
function handTagSwap(lefty){
if(S.handTagPending){S.handTagPending=null;return;}
if(S.inputMode!=='touch'||handTagsShown()>=HANDTAG_MAX)return;
S.handTagPending=lefty?'LEFT-HANDER':'RIGHT-HANDER';
if(S.controlsVisible&&S.screen==='none')handTagShow();
}
function handTagShow(){
var words=S.handTagPending;
S.handTagPending=null;
if(!words|| !E.controls)return;


var home=E.btn&&E.btn.leg?E.btn.leg:E.controls;
if(!E.handTag)E.handTag=h('span','ctl-handtag',{'aria-hidden':'true'});
if(E.handTag.parentNode!==home)home.appendChild(E.handTag);
setText(E.handTag,words);
restartAnim(E.handTag,'is-on');
clearTimeout(S.handTagT);
S.handTagT=setTimeout(function(){if(E.handTag)E.handTag.classList.remove('is-on');},HANDTAG_MS);
try{window.localStorage.setItem(HANDTAG_KEY,String(handTagsShown()+1));}catch(e){}
}
function fillPlates(){
if(!E.btn)return;
var sw=sidesSwapped();
fillPlate(E.btn.leg,'leg',sw);
fillPlate(E.btn.off,'off',!sw);
fillPlate(E.btn.block,'block',false);
}
function loftMode(){return(S.ctl&&S.ctl.loftMode)||'toggle';}

function holdLoft(on){
on= !!on;
if(!!S.loftHeld===on)return;
S.loftHeld=on;
var I=TC.Input;
try{if(I&&typeof I.setLoftHold==='function')I.setLoftHold(on);}catch(e){}
setLoft(on,false);
if(on)sfxAlt('ui_toggle','ui_tap',{volume:0.5});
}

function holdPill(el,on){
var list=S.loftPills||(S.loftPills=[]),i=list.indexOf(el);
if(on&&i<0)list.push(el);
if(!on&&i>=0)list.splice(i,1);
holdLoft(list.length>0);
}
function loftButton(cls){
var el=h('button',cls,{type:'button','aria-pressed':'false','aria-label':'Loft','data-noskip':''},[
h('span','loft-dot',{'aria-hidden':'true'}),h('span','loft-txt',{text:'LOFT'}),h('span','loft-tag',{'aria-hidden':'true',text:'HOLD'})
]);
var flip=function(){
var next= !S.loftToggle;
setLoft(next,next);
sfxAlt('ui_toggle','ui_tap',{volume:0.7});
call('onLoftToggle',next);
};
bindPress(el,function(){if(loftMode()==='hold')holdPill(el,true);else flip();},
function(){holdPill(el,false);});
el.addEventListener('click',function(ev){if(ev.detail===0&&loftMode()!=='hold')flip();});
return el;
}
function buildControls(){
E.btn={};
['leg','block','off'].forEach(function(s){E.btn[s]=shotButton(s);});
E.loft=loftButton('ctl-loft');


E.loft2=loftButton('ctl-loft ctl-loft--2');
E.controls=h('div','tc-controls',{'data-noskip':''},[E.btn.leg,E.btn.block,E.btn.off,E.loft,E.loft2]);
fillPlates();
return E.controls;
}
function keyCap(inner,isHtml,wide){
return h('kbd','kcap'+(wide?' kcap--wide':''),isHtml?{html:inner}:{text:inner});
}
function buildKeyStrip(){
E.keys={};
var item=function(shot,deg,label){
var cap=keyCap(kbdArrow(deg),true);
E.keys[shot]=cap;
return h('span','kh-item',null,[cap,h('span','kh-label',{text:label})]);
};
E.keyLoft=loftButton('kh-loft');
E.keyLoft.insertBefore(keyCap('SHIFT',false,true),E.keyLoft.firstChild);
E.keyStrip=h('div','tc-keys',{'data-noskip':'','aria-label':'Keyboard controls'},[
item('leg',180,'LEG'),item('off',0,'OFF'),item('block',90,'BLOCK'),
h('span','kh-sep',{'aria-hidden':'true'}),E.keyLoft
]);
return E.keyStrip;
}


function setLoft(b,toggleState){
S.loft= !!b;
S.loftToggle=toggleState===undefined?S.loft: !!toggleState;
[E.loft,E.loft2,E.keyLoft].forEach(function(el){
if(!el)return;
toggle(el,'is-on',S.loft);
el.setAttribute('aria-pressed',S.loft?'true':'false');
});
}


function ctlPrefs(src){
var s=src||{},d=defaults();
var op=Number(s.controlOpacity),hs=Number(s.hapticsStrength);
var given=function(v){return v!==null&&v!==undefined&&v!=='';};
return{
loftMode:optHas('loftMode',s.loftMode)?s.loftMode:d.loftMode,
controlSize:optHas('controlSize',s.controlSize)&&CTL_SCALE[s.controlSize]?s.controlSize:d.controlSize,
aimStick:optHas('aimStick',s.aimStick)?s.aimStick:d.aimStick,
controlOpacity:given(s.controlOpacity)&&isFinite(op)?optClamp('controlOpacity',op):d.controlOpacity,
swapSides:typeof s.swapSides==='boolean'?s.swapSides:d.swapSides,
leftHanded:typeof s.leftHanded==='boolean'?s.leftHanded:d.leftHanded,
fixedSides:typeof s.fixedSides==='boolean'?s.fixedSides:d.fixedSides,
hapticsStrength:given(s.hapticsStrength)&&isFinite(hs)?optClamp('hapticsStrength',hs):d.hapticsStrength
};
}


function moveSync(){
if(TC.MoveButtons)afterWrites('moveButtons',function(){try{TC.MoveButtons.sync();}catch(e){warnOnce('moveButtons',e);}});
}
UI.moveSync=moveSync;
function clearOfMoved(el){if(TC.MoveButtons)TC.MoveButtons.aside(el);}
function applyControlPrefs(settings){
if(settings&&typeof settings==='object')mergeSettings(settings);
var p=ctlPrefs(S.settings);
var was=S.ctl;
S.ctl=p;
try{document.documentElement.classList[p.leftHanded?'add':'remove']('tc-lh');}catch(e){}


try{
var de=document.documentElement;
de.classList[p.aimStick==='l'?'add':'remove']('tc-aim-l');
de.classList[p.aimStick==='xl'?'add':'remove']('tc-aim-xl');
}catch(e){}
if(E.controls){
E.controls.setAttribute('data-size',p.controlSize);
E.controls.style.setProperty('--ctl-scale',ctlScale(p.controlSize));
E.controls.style.setProperty('--ctl-op',p.controlOpacity.toFixed(2));
toggle(E.controls,'is-swapped',sidesSwapped());
toggle(E.controls,'is-lefty',S.hand==='L');
fillPlates();
}
[E.loft,E.loft2,E.keyLoft].forEach(function(el){
if(!el)return;
el.setAttribute('data-mode',p.loftMode);
toggle(el,'is-hold',p.loftMode==='hold');
});
if(E.controls)E.controls.setAttribute('data-loft',p.loftMode);
if(E.play){


E.play.style.setProperty('--ctl-scale',ctlScale(p.controlSize));
toggle(E.play,'is-loft-hold',p.loftMode==='hold');
}
if(p.loftMode==='hold'){

if(S.loftToggle){setLoft(false,false);call('onLoftToggle',false);}
}else if(S.loftHeld){S.loftPills=[];holdLoft(false);}
try{if(TC.Input&&typeof TC.Input.setHapticsStrength==='function')TC.Input.setHapticsStrength(p.hapticsStrength);}catch(e){}
moveSync();

if(was&&(was.controlSize!==p.controlSize||was.aimStick!==p.aimStick)&&S.controlsVisible){
requestAnimationFrame(function(){try{if(TC.Game&&typeof TC.Game.refreshSafeArea==='function')TC.Game.refreshSafeArea();}catch(e){}});
}
return p;
}
function flashButton(shot){
if(E.btn&&E.btn[shot])flash(E.btn[shot],220);
if(E.keys&&E.keys[shot])flash(E.keys[shot],260);
}

function earlyTap(shot){
if(!E.wait)return;
var el=S.inputMode==='touch'?(E.btn&&E.btn[shot]):(E.keys&&E.keys[shot]);
if(el){
restartAnim(el,'is-wobble');
clearTimeout(el.__tcWobble);
el.__tcWobble=later(function(){el.classList.remove('is-wobble');},420);
}
restartAnim(E.wait,'is-on');
toggle(E.mid,'has-wait',true);
clearOfMoved(E.wait);
clearTimeout(S.timers.wait);
S.timers.wait=later(function(){E.wait.classList.remove('is-on');toggle(E.mid,'has-wait',false);},950);
}

function coachGlow(list,o){
list=list?(Array.isArray(list)?list:[list]):[];

var soft= !!(o&&o.soft&&list.length);
['leg','off','block'].forEach(function(s){
var on=list.indexOf(s)>=0;
if(E.btn&&E.btn[s]){toggle(E.btn[s],'is-coach',on);toggle(E.btn[s],'is-soft',on&&soft);}
if(E.keys&&E.keys[s]){toggle(E.keys[s],'is-coach',on);toggle(E.keys[s],'is-soft',on&&soft);}
});
var lo=list.indexOf('loft')>=0;
toggle(E.loft,'is-coach',lo);
toggle(E.loft2,'is-coach',lo);
toggle(E.keyLoft,'is-coach',lo);
}





function buildFocus(){
E.fcPips=h('span','fc-pips',{'aria-hidden':'true'});
var el=h('button','tc-focus',{type:'button',tabindex:'-1','data-noskip':'','aria-label':'Focus',hidden:true},[
h('span','fc-glass',{'aria-hidden':'true'}),
h('span','fc-ring',{'aria-hidden':'true'}),
h('span','fc-ic',{html:ICONS.focus,'aria-hidden':'true'}),
h('span','fc-cap',{text:'FOCUS','aria-hidden':'true'}),
E.fcPips,
h('kbd','kcap fc-key',{text:'F','aria-hidden':'true'})
]);
bindPress(el,function(){
var f=S.focus;
if(!f|| !f.available||f.active|| !(f.charges>0)){
restartAnim(el,'is-wobble');
clearTimeout(el.__tcWobble);
el.__tcWobble=later(function(){el.classList.remove('is-wobble');},420);
return;
}
flash(el,260);
call('onFocus');
});
el.addEventListener('click',function(ev){if(ev.detail===0&&S.focus&&S.focus.available&&S.focus.charges>0&& !S.focus.active)call('onFocus');});
return el;
}
function setFocus(d){
var el=E.focus;
if(!el)return;
if(!d||typeof d!=='object'|| !(Number(d.max)>0||Number(d.charges)>0)){
S.focus=null;
el.hidden=true;
toggle(E.play,'has-focus',false);
return;
}
var max=Number(d.max),charges=Math.max(0,Number(d.charges)||0);
if(!(max>0))max=charges;
var inf= !isFinite(max)|| !isFinite(charges);
var was=S.focus;
S.focus={charges:charges,max:max,active: !!d.active,available: !!d.available};
el.hidden=false;
toggle(E.play,'has-focus',true);
var usable=S.focus.available&&charges>0;
toggle(el,'is-active',S.focus.active);
toggle(el,'is-off',!usable&& !S.focus.active);
toggle(el,'is-empty',charges<=0);

var key=inf?'inf':charges+'/'+max;
if(E.fcPips.getAttribute('data-key')!==key){
E.fcPips.setAttribute('data-key',key);
E.fcPips.innerHTML='';
if(inf)E.fcPips.appendChild(h('b','fc-count',{text:'\u221e'}));
else if(max<=6)for(var i=0;i<max;i++)E.fcPips.appendChild(h('i',i<charges?'is-on':''));
else E.fcPips.appendChild(h('b','fc-count num',{text:'×'+charges}));
if(was&& !inf&&charges<was.charges)restartAnim(E.fcPips,'is-spend');
}
if(S.focus.active&& !(was&&was.active))restartAnim(el,'is-go');
el.setAttribute('aria-pressed',S.focus.active?'true':'false');
el.setAttribute('aria-disabled',usable||S.focus.active?'false':'true');
el.setAttribute('aria-label','Focus: slow the next ball down. '+(inf?'Unlimited':charges+' of '+max)+' left'+(S.focus.active?', on':''));
}








function buildFieldBtn(){
var el=h('button','tc-fieldbtn',{type:'button',tabindex:'-1','data-noskip':'','aria-label':'Info: the scoreboard, open on the field',hidden:true},[
h('span','fb-glass',{'aria-hidden':'true'}),
h('span','fb-ic',{html:ICONS.info,'aria-hidden':'true'}),
h('span','fb-cap',{text:'INFO','aria-hidden':'true'})
]);
bindPress(el,function(){if(el.hidden)return;flash(el,260);sfx('ui_tap');call('onField');});
el.addEventListener('click',function(ev){if(ev.detail===0&& !el.hidden)call('onField');});
return el;
}
function setFieldBtn(d){
var el=E.fieldBtn;
if(!el)return;
el.hidden= !d;
toggle(E.play,'has-fieldbtn',!!d);
if(!d)return;
toggle(el,'is-wait',!!d.wait);
toggle(el,'is-live',!!d.live);
el.setAttribute('aria-label',d.wait?'Info: the scoreboard opens at the next dead ball':'Info: the scoreboard, open on the field');


if(!d.live&& !d.wait){
var BU=TC.BoardUI;
if(BU&&typeof BU.infoHint==='function'&& !BU.infoSeen())later(function(){try{BU.infoHint();}catch(e){}},600);
}
}


function buildTiming(){
E.tmDirIc=h('span','tm-dir-ic',{html:plateArrow(-90)});
E.tmDir=h('span','tm-dir',{'aria-hidden':'true'},E.tmDirIc);
E.tmChip=h('div','tm-chip',null,[E.tmLabel=h('span','tm-label'),E.tmWhere=h('span','tm-where'),E.tmMs=h('span','tm-ms num'),E.tmDir]);
E.tmMarker=h('span','tm-marker');
E.tmMeter=h('div','tm-meter',{'aria-hidden':'true'},[
h('span','tm-track'),h('span','tm-notch'),E.tmMarker,
h('span','tm-end tm-end--l',{text:'EARLY'}),h('span','tm-end tm-end--r',{text:'LATE'})
]);
E.tmRow=h('div','tm-row',null,[E.tmChip,E.tmMeter]);
E.tmAdvice=h('div','tm-advice');
return h('div','tc-timing',{role:'status'},[E.tmRow,E.tmAdvice]);
}
var SHOT_WORD={leg:'LEG',off:'OFF',block:'BLOCK'};


function shotDeg(shot,keys){
var m=SHOT_META[shot];
if(shot!=='leg'&&shot!=='off')return m.deg;
var flip=keys? !!(TC.Input&&typeof TC.Input.isMirrored==='function'&&TC.Input.isMirrored()):sidesSwapped();
return(shot==='off')!==flip?0:180;
}
function glyphOf(shot,keys){
var m=SHOT_META[shot],deg=shotDeg(shot,keys);
if(keys)return keyCap(kbdArrow(deg),true);
return h('span','tm-glyph',{'aria-hidden':'true'},[h('span','tm-glyph-glass'),
h('span','tm-glyph-ic',{html:m.glyph==='block'?blockSVG('ic-block'):arrowSVG(deg)})]);
}


function shotGlyph(shot,lofted,alt){
var m=SHOT_META[shot];
if(!m)return null;
var keys=S.inputMode==='keys';
var two= !!(alt&&alt!==shot&&SHOT_META[alt]);
var kids=[glyphOf(shot,keys)];
if(two)kids.push(h('span','tm-adv-or',{'aria-hidden':'true',text:'OR'}),glyphOf(alt,keys));
var wrap=h('span','tm-adv-shot',{'aria-label':(SHOT_WORD[shot]||shot)+(two?' or '+SHOT_WORD[alt]:'')+(lofted?' with loft':'')},kids);
if(lofted)wrap.appendChild(h('span','tm-adv-loft',{text:keys?'SHIFT':'LOFT'}));
return wrap;
}


function renderAdvice(adv){
var el=E.tmAdvice;
if(!el)return;
el.innerHTML='';
if(!adv){el.className='tm-advice';return;}
if(adv.hint){
el.className='tm-advice is-on tm-advice--hint';
el.appendChild(h('span','tm-adv-txt',{text:upper(adv.hint)}));
return;
}
var better=adv.better&&SHOT_META[adv.better.shot]?adv.better:null;
var two= !!(better&&better.alt&&better.alt!==better.shot&&SHOT_META[better.alt]);
var txt=String(adv.text||'').replace(/\s+[-\u2013\u2014]\s+/,', ');
if(!txt&&better)txt='Try '+SHOT_WORD[better.shot]+(two?' or '+SHOT_WORD[better.alt]:'')+(better.lofted&& !adv.loftOn?' + LOFT':'');




var loft= !!(better&&better.lofted&& !adv.loftOn);
var parts=String(adv.text||'').replace(better&&better.lofted? /\s*\+\s*LOFT\b/i: /$^/,'').split(/\s+[-\u2013\u2014]\s+/);
if(better&&better.lofted)txt=txt.replace(/\s*\+\s*LOFT\b/i,'');
if(two)txt=parts[0]||'';


var tail=parts.length>1?parts.slice(1).join(' - '):'';
var short=better&&tail?(/^try\b/i.test(tail)?parts[0]:tail):txt;
el.className='tm-advice is-on'+(two?' is-two':'')+(two&&loft?' is-loft':'');
append(el,[h('span','tm-adv-tag',{text:'WRONG SHOT'}),
h('span','tm-adv-txt',null,[h('span','tm-adv-full',{text:upper(txt)}),h('span','tm-adv-short',{text:upper(two?txt:short)})]),
better?shotGlyph(better.shot,loft,better.alt):null]);
}
function hideTimingLater(ms){
clearTimeout(S.timers.timing);
if(S.opts.hold)return;
S.timers.timing=later(function(){

if(matchPaused()){S.tmHeld=true;hideTimingLater(250);return;}
if(S.tmHeld){S.tmHeld=false;hideTimingLater(900);return;}
E.timing.classList.remove('is-on');


S.timers.timing=later(function(){toggle(E.mid,'has-timing',false);tickerAfterChip();},300);
},ms);
}



function tickerAfterChip(){
if(S.tk&&E.ticker&&E.ticker.classList.contains('is-on'))tickPoll();
}

function meterWindows(w){
var ok=function(o){return o&&isNum(o.perfect)&&isNum(o.good)&&isNum(o.ok)&&isNum(o.edge)&&o.edge>0;};
if(ok(w))return w;
try{var q=TC.Shots&&TC.Shots.windows?TC.Shots.windows('normal'):null;if(ok(q))return q;}catch(e){}
var T=TC.Config&&TC.Config.TIMING;
return T?{perfect:T.PERFECT,good:T.GOOD,ok:T.OK,edge:T.EDGE}:{perfect:22,good:50,ok:85,edge:125};
}


function setMeterZones(w){
var R=w.edge*1.2,k=function(v){return(clamp(v/R,0,1)*50).toFixed(2)+'%';};
var key=[w.perfect,w.good,w.ok,w.edge].join('|');
if(E.tmMeter.__key===key)return R;
E.tmMeter.__key=key;
E.tmMeter.style.setProperty('--zp',k(w.perfect));
E.tmMeter.style.setProperty('--zg',k(w.good));
E.tmMeter.style.setProperty('--zo',k(w.ok));
E.tmMeter.style.setProperty('--ze',k(w.edge));
return R;
}


function setMeterZonePcts(z){
var key='z|'+[z.p,z.g,z.o,z.e].join('|');
if(E.tmMeter.__key===key)return;
E.tmMeter.__key=key;
E.tmMeter.style.setProperty('--zp',z.p+'%');
E.tmMeter.style.setProperty('--zg',z.g+'%');
E.tmMeter.style.setProperty('--zo',z.o+'%');
E.tmMeter.style.setProperty('--ze',z.e+'%');
}
var WHERE_WORD={leg:'TO LEG',off:'TO OFF',straight:'STRAIGHT'};
function timing(grade,side,deltaMs,showMs,extra){
if(!E.timing)return;
extra=extra||{};
var g=String(grade||'leave').toLowerCase();
var sd=String(side||'on').toLowerCase();
var early=sd==='early',late=sd==='late';
var label,tone,where='';


if(g==='perfect'){label='PERFECT!';tone='perfect';}
else if(g==='good'){
label='GOOD';tone='good';
if(extra.edge)where='EDGED';
}
else if(g==='ok'||g==='edge'){
label=early?'EARLY':late?'LATE':'GOOD';
tone=early||late?'off':'good';
if(extra.edge)where='EDGED';
else if((early&&extra.where==='leg')||(late&&extra.where==='off'))where=WHERE_WORD[extra.where];
}
else if(g==='miss'){label=early?'TOO EARLY':late?'TOO LATE':'MISSED';tone='miss';}
else if(g==='too_early'){label='TOO EARLY';tone='off';}
else{
label='LEFT ALONE';tone='leave';

if((S.pop&&S.pop.cur&& !S.pop.cur.leaving)||(S.l3&&S.l3.el&&S.l3.kind==='rp'))return;
}


if(!where&&isNum(extra.late)&&extra.late>0&&tone!=='leave')where='MOVED LATE';

var own=typeof extra.label==='string'&&extra.label?extra.label:null;
if(own){label=own;where='';}
toggle(E.tmRow,'has-own',!!own);
setText(E.tmLabel,label);
setText(E.tmWhere,where);
toggle(E.tmWhere,'is-on',!!where);
E.tmChip.className='tm-chip tm--'+tone+(late?' is-late':'');
var hasDelta=isNum(deltaMs);




var tmW=hasDelta&&g==='good'&& !where&&(early||late)?(early?'A TOUCH EARLY':'A TOUCH LATE'):'';
setText(E.tmMs,tmW);
toggle(E.tmMs,'is-on',!!tmW);
toggle(E.tmRow,'has-touch',!!tmW);

var dir=Number(extra.dirDeg);
var hasDir=extra.dirDeg!==null&&extra.dirDeg!==undefined&&extra.dirDeg!==''&&isFinite(dir);
toggle(E.tmDir,'is-on',hasDir);
if(hasDir)E.tmDirIc.style.transform='rotate('+dir.toFixed(1)+'deg)';
toggle(E.tmMeter,'is-off',!hasDelta);
toggle(E.tmRow,'no-meter',!hasDelta);
if(hasDelta){



var mw=meterWindows(extra.windows),mp=TC.Shots&&typeof TC.Shots.meterPos==='function'?TC.Shots.meterPos(deltaMs,mw):null,pct;
if(mp&&isNum(mp.pct)){setMeterZonePcts(mp.zones);pct=mp.pct;}
else{var R=setMeterZones(mw);pct=50+clamp(deltaMs,-R,R)/R*50;}
E.tmMarker.style.left=pct.toFixed(2)+'%';
E.tmMarker.className='tm-marker tm--'+tone;
}
var adv=extra.advice||(extra.hint?{hint:extra.hint}:g==='too_early'&& !own?{hint:'Tap as the ball reaches you'}:null);
renderAdvice(adv);
restartAnim(E.timing,'is-on');
timingFadeOff();
toggle(E.mid,'has-timing',true);
clearOfMoved(E.timing);
E.wait.classList.remove('is-on');
toggle(E.mid,'has-wait',false);
S.tmHeld=false;
hideTimingLater(adv?2800:showMs?2200:1500);
}




function staleChip(){
if(E.tmChip&&E.timing&&E.timing.classList.contains('is-on')&&E.tmChip.classList.contains('tm--leave'))clearTiming();
}

function clearTiming(){
if(!E.timing)return;
clearTimeout(S.timers.timing);
S.tmHeld=false;
var was=E.timing.classList.contains('is-on');
E.timing.classList.remove('is-on');
toggle(E.mid,'has-timing',false);


if(was){toggle(E.mid,'tm-fade',true);clearTimeout(S.timers.tmFade);S.timers.tmFade=later(function(){toggle(E.mid,'tm-fade',false);},300);}
}

function timingFadeOff(){clearTimeout(S.timers.tmFade);toggle(E.mid,'tm-fade',false);}

function advice(adv){
if(!E.timing|| !adv)return;
renderAdvice(adv);
restartAnim(E.timing,'is-on');
timingFadeOff();
toggle(E.mid,'has-timing',true);
clearOfMoved(E.timing);
hideTimingLater(2600);
}


function tutorial(d){
if(!E.play)return;
if(!d){
toggle(E.play,'is-tut',false);
if(E.mid)E.mid.style.removeProperty('--tut-b');
if(E.tut){
var old=E.tut;
E.tut=null;
old.classList.remove('is-on');
later(function(){removeEl(old);},260);
}
return;
}
if(!E.tut){
E.tutDots=h('span','tut-dots',{'aria-hidden':'true'});
E.tutEb=h('span','tut-eb');
E.tutTitle=h('span','tut-title');
E.tutText=h('span','tut-text');
E.tutSkip=btn('btn-ghost btn-sm tut-skip',[h('span',null,{text:'SKIP'}),icon('next')],function(){call('onTutorialSkip');},{label:'Skip the tutorial',back:true});
E.tutCard=h('div','tut-card',null,[h('div','tut-head',null,[E.tutEb,E.tutDots]),E.tutTitle,E.tutText]);
E.tut=h('div','tc-tut',{role:'status','aria-live':'polite','data-noskip':''},[E.tutCard,E.tutSkip]);
E.play.appendChild(E.tut);
void E.tut.offsetWidth;
}
toggle(E.play,'is-tut',true);
var st=d.state||'ask';
var total=isNum(d.total)?d.total:4,step=isNum(d.step)?d.step:0;
E.tutDots.innerHTML='';
for(var i=0;i<total;i++)E.tutDots.appendChild(h('i',i<step||st==='done'?'is-done':i===step?(st==='ok'?'is-done':'is-on'):''));
var key=st+'|'+d.title;

var NB=String.fromCharCode(160);
setText(E.tutEb,d.eyebrow||(st==='done'?'NETS TUTORIAL'+NB+'· DONE':'NETS TUTORIAL'+NB+'· '+(step+1)+NB+'OF'+NB+total));
setText(E.tutTitle,upper(d.title||''));
setText(E.tutText,d.text||'');
E.tut.className='tc-tut is-on tut--'+st;
E.tutSkip.hidden=st==='done';
if(E.tut.__key!==key){E.tut.__key=key;restartAnim(E.tutCard,'is-pop');}


raf(function(){
if(!E.tut|| !E.mid|| !E.tutCard.offsetHeight)return;
var below=E.tut.offsetTop+E.tutCard.offsetTop+E.tutCard.offsetHeight+8-E.mid.offsetTop;
E.mid.style.setProperty('--tut-b',Math.max(0,Math.round(below))+'px');
});
}





























var STG={obs:null,bcObs:null,bc:null,key:'',busy:false,l3Cur:null,l3Wait:null,l3T:0,
ext:{prompt:false,drs:false,drsEv:false,lower:false,clip:false,streak:false}};
var BC_PROMPT=['dr-offer','bc-cap','tc-toss','bc-clip','bc-photo','ph-taken'];
var BC_DRS=['dr-banner','dr-panels','dr-uc','dr-snicko','dr-verdict'];
var BC_DRS_EV=['dr-panels','dr-uc','dr-snicko'];
function hasAny(el,list){for(var i=0;i<list.length;i++)if(el.classList.contains(list[i]))return true;return false;}
function bigPopUp(){var c=S.pop.cur;return!!(c&&c.kind!=='runs'&&c.kind!=='dot'&& !c.leaving);}
function momentUp(){return!!((S.ms&&(S.ms.el||S.ms.pending))||(S.l3&&S.l3.el));}
function introUp(){return!!(S.root&&S.root.classList.contains('has-intro'));}
function landscape(){var r=S.root;return!!(r&&r.clientWidth>r.clientHeight);}

function stageScan(){
var x=STG.ext;
x.prompt=x.drs=x.drsEv=x.lower=x.clip=x.streak=x.map=false;
if(!S.root)return x;


x.map= !!(document.body&&document.body.classList.contains('tb-has-map'));
var bc=STG.bc&&STG.bc.parentNode===S.root?STG.bc:null;
if(bc){
for(var k=bc.firstElementChild;k;k=k.nextElementSibling){
if(k.classList.contains('is-leaving'))continue;
if(hasAny(k,BC_PROMPT))x.prompt=true;
else if(hasAny(k,BC_DRS)){x.drs=true;if(hasAny(k,BC_DRS_EV))x.drsEv=true;}
else if(k.classList.contains('bc-l3'))x.lower=true;
else if(k.classList.contains('bc-clipoffer'))x.clip=true;
}
}
if(x.lower&& !STG.lowerOn)STG.lowerAt=now();
STG.lowerOn=x.lower;


var top=STG.top&&STG.top.parentNode===S.root?STG.top:null;
if(top){
for(var f=top.firstElementChild;f;f=f.nextElementSibling)if(f.classList.contains('bc-ftue')&& !f.classList.contains('is-leaving'))x.prompt=true;
}
var sk=STG.skHost?STG.skHost.lastElementChild:null;
x.streak= !!(sk&& !sk.classList.contains('is-out'));
return x;
}
function watchBc(){
if(STG.bcObs){STG.bcObs.disconnect();STG.bcObs=null;}
if(!STG.bc||typeof MutationObserver!=='function')return;
STG.bcObs=new MutationObserver(function(){stageSync();});
STG.bcObs.observe(STG.bc,{childList:true});
}

function stageLayers(){
var top=null,bc=null;
for(var k=S.root.firstElementChild;k;k=k.nextElementSibling){
if(k.classList.contains('tc-bc-top'))top=k;
else if(k.classList.contains('tc-bc'))bc=k;
}
if(top!==STG.top){
STG.top=top;
if(STG.topObs){STG.topObs.disconnect();STG.topObs=null;}
if(top&&typeof MutationObserver==='function'){STG.topObs=new MutationObserver(function(){stageSync();});STG.topObs.observe(top,{childList:true});}
}
if(bc!==STG.bc){STG.bc=bc;watchBc();}
}

function watchStreaks(){
var host=E.mid?E.mid.querySelector('.cui-streaks'):null;
if(host===STG.skHost)return;
if(STG.skObs){STG.skObs.disconnect();STG.skObs=null;}
STG.skHost=host;
if(!host||typeof MutationObserver!=='function')return;
STG.skObs=new MutationObserver(function(){stageSync();});
STG.skObs.observe(host,{childList:true});
}





var BC_L3=['introCard','partnership','runRate','feedCard'];
function stageWrapBroadcast(){
var B=TC.Broadcast;
if(!B||B.__stage)return;
B.__stage=true;
BC_L3.forEach(function(k){
var orig=B[k];
if(typeof orig!=='function')return;
B[k]=function(o){

if(o&&k==='introCard'&&msAbout(o.name))return null;
var args=Array.prototype.slice.call(arguments);
if(o&&typeof o==='object'&&matchView()){

var hm=S.lastHud;
if(k==='runRate'&&ocDue()&&hm&&isNum(hm.oversLimit)&&hm.oversLimit<=5)return false;
var w=l3Wait(k,true,o);
if(w>0){STG.l3Wait={k:k,o:o,at:now()};l3Retry(w);stageSync();return null;}

var o2={};
for(var p in o)if(hasOwn.call(o,p))o2[p]=o[p];
o2.dur=Math.max(isNum(o.dur)?o.dur:0,OC.L3_DUR);
args[0]=o2;
}
if(!o&&STG.l3Wait&&STG.l3Wait.k===k)STG.l3Wait=null;
var r=orig.apply(B,args);
if(o&&r&&r.nodeType===1){var x0=stageScan();STG.l3Cur={k:k,el:r,at:now(),seen:0,visAt:l3Hidden(x0)?0:now()};}
else if(!o&&STG.l3Cur&&STG.l3Cur.k===k)STG.l3Cur=null;
return r;
};
});
}




function l3Wait(k,merge,o){
var x=stageScan(),P=S.pop,i;
if(merge&&(k==='runRate'||(o&&o.overBreak)))for(i=P.queue.length-1;i>=0;i--)if(P.queue[i].kind==='over')P.queue.splice(i,1);
if(momentUp()||x.prompt||x.drs)return 300;


if(x.map)return 300;
if(bigPopUp())return 200;
for(i=0;i<P.queue.length;i++)if(bigKind(P.queue[i].kind))return 200;
if(ocCardUp()){

if(now()-S.cardsAt>=ocMin()){hideCards();return 280;}
return Math.max(120,Math.min(400,ocMin()-(now()-S.cardsAt)+20));
}
if(k!=='runRate'&& !(o&&o.overBreak)&&ocDue())return 300;
var cur=STG.l3Cur;
if(cur&&cur.k!==k&&cur.el&&cur.el.isConnected&& !cur.el.classList.contains('is-leaving')){
var left=OC.L3_MIN-l3Seen(cur);
return left>0?Math.min(left+20,400):0;
}
return 0;
}
function l3Retry(ms){clearTimeout(STG.l3T);STG.l3T=later(stageL3Release,Math.max(60,ms));}

function l3Hidden(x){
return!!(x.prompt||x.drs||x.clip||x.streak||x.map||momentUp()||bigPopUp()||S.co.cur||S.cardsOpen);
}

function l3Track(x){
var c=STG.l3Cur;
if(!c)return;
var hid=l3Hidden(x),t=now();
if(hid&&c.visAt){c.seen+=t-c.visAt;c.visAt=0;}
else if(!hid&& !c.visAt)c.visAt=t;
}
function l3Seen(c){return c?(c.seen||0)+(c.visAt?now()-c.visAt:0):0;}

function l3Off(){
var cur=STG.l3Cur;
STG.l3Cur=null;
if(!cur)return;
try{if(TC.Broadcast&&typeof TC.Broadcast[cur.k]==='function')TC.Broadcast[cur.k](null);}catch(e){}
}

function msAbout(name){
var M=S.ms,a=upper(name||'').trim(),b=M&&M.name?M.name:'';
if(!M|| !a|| !b|| !(M.el||M.pending||now()-(M.endAt||0)<1500))return false;
return a.indexOf(b)>=0||b.indexOf(a)>=0;
}


function stageL3Release(){
var w=STG.l3Wait;
clearTimeout(STG.l3T);
if(!w)return;


if(now()-w.at>8000|| !matchView()||S.ballLive||S.broadcast){STG.l3Wait=null;return;}
var ms=l3Wait(w.k,false,w.o);
if(ms>0){l3Retry(ms);return;}
var cur=STG.l3Cur;
if(cur&&cur.k!==w.k&&cur.el&&cur.el.isConnected&& !cur.el.classList.contains('is-leaving')){l3Off();l3Retry(260);return;}
STG.l3Wait=null;
if(w.k==='introCard'&&msAbout(w.o.name))return;
try{if(TC.Broadcast&&typeof TC.Broadcast[w.k]==='function')TC.Broadcast[w.k](w.o);}catch(e){}
}
function stageInit(){
stageWrapBroadcast();
if(STG.obs|| !S.root||typeof MutationObserver!=='function')return;
stageLayers();


STG.obs=new MutationObserver(function(){stageLayers();stageSync();});
STG.obs.observe(S.root,{childList:true});
if(E.mid){
STG.midObs=new MutationObserver(function(){watchStreaks();stageSync();});
STG.midObs.observe(E.mid,{childList:true});
}
}




function stageBusy(level){
if(!matchView())return false;
var x=stageScan();
if(x.prompt)return true;

if(level==='popup')return x.drs||momentUp()||(introUp()&&landscape());
if(x.drs||momentUp()||introUp()||S.pop.cur||S.pop.queue.length)return true;

if(ocDue()&&ocDeadBall())return true;
if(level==='callout')return x.streak||l3Fresh(x);

if(level==='toast')return!!S.co.cur||x.streak||(x.lower&&now()-STG.lowerAt<1500);
return false;
}

function firstBusy(){
if(!matchView())return false;
var x=stageScan();
return!!(x.prompt||x.drs||momentUp());
}

function l3Fresh(x){
var cur=STG.l3Cur;
return!!((x||STG.ext).lower&&cur&&cur.el&&cur.el.isConnected&&l3Seen(cur)<OC.L3_MIN);
}

function stageSync(){
if(!S.root)return;
if(STG.busy){STG.again=true;return;}
STG.busy=true;
try{
for(var pass=0;pass<4;pass++){
STG.again=false;
stageApply();
if(!STG.again)break;
}
}finally{STG.busy=false;}
}
function stageApply(){
var x=stageScan(),moment=momentUp(),big=bigPopUp(),co= !!S.co.cur,oc=ocCardUp();
var key=(x.prompt?'p':'')+(x.drs?'d':'')+(x.drsEv?'e':'')+(moment?'m':'')+(x.map?'M':'')+(big?'b':'')+(co?'c':'')+(x.lower?'l':'')+
(x.clip?'k':'')+(x.streak?'s':'')+(oc?'o':'')+(S.cardsOpen?'C':'');
l3Track(x);
if(key===STG.key)return;
STG.key=key;
toggle(S.root,'stg-prompt',x.prompt);
toggle(S.root,'stg-drs',x.drs);
toggle(S.root,'stg-drs-ev',x.drsEv);
toggle(S.root,'stg-moment',moment);
toggle(S.root,'stg-big',big);
toggle(S.root,'stg-callout',co);
toggle(S.root,'stg-lower',x.lower);
toggle(S.root,'stg-clip',x.clip);
toggle(S.root,'stg-streak',x.streak);
toggle(S.root,'stg-over',oc);
toggle(S.root,'stg-map',x.map);

if(S.toastCur&&matchView()&&document.querySelector('.md-hud.is-in'))placeToasts();


if((x.prompt||x.drs||moment||x.map||(x.streak&& !S.opts.hold))&&S.cardsOpen){
if(oc&&now()-S.cardsAt<ocMin()&&S.oc.key){S.oc.pend=S.oc.key;delete S.oc.seen[S.oc.key];}
hideCards();
}
if((x.prompt||x.drs||moment)&&S.co.cur)endCallout(true);
if(S.oc.pend&& !x.prompt&& !x.drs&& !moment&& !x.map&& !x.streak){clearTimeout(S.oc.tryT);S.oc.tryT=later(ocTry,120);}

if(!x.prompt&& !x.drs&& !moment){if(!S.pop.cur&&S.pop.queue.length)nextPopup();pumpCallouts();if(STG.l3Wait)later(stageL3Release,260);}



if((x.prompt||x.drs||moment||big)&&S.toastCur)toastYield();
flushToasts();
}





function setBallLive(b){
S.ballLive= !!b;
if(E.play)toggle(E.play,'is-ball-live',S.ballLive);
if(E.hSub)toggle(E.hSub,'hb-live',S.ballLive);


if(S.ballLive&&S.cardsOpen&&(S.cardsWhy==='tap'||gameState()!=='PRE_BALL'))hideCards();
if(S.ballLive&&gameState()!=='PRE_BALL')S.oc.cut=false;



if(S.ballLive){setReplay(false);if(S.gunText&&gameState()!=='PRE_BALL')speedGun('');}
if(!S.ballLive){flushToasts();ocTry();}
}



function clearForDelivery(hard,o){
var P=S.pop;
P.queue.length=0;


var popHard=hard|| !!(document.body&&document.body.classList.contains('tb-on'));

var keep= !!(P.cur&&o&&o.keepOut&&outReadLeft()>0);
if(P.cur&& !keep){
clearTimeout(P.timer);
if(popHard){clearTimeout(P.exitTimer);removeEl(P.cur.el);P.cur=null;toggle(E.mid,'has-pop',false);toggle(E.play,'has-pop',false);}
else if(!P.cur.el.classList.contains('is-out'))exitPopup(true);
}
if(popHard&&E.popups&& !keep)E.popups.innerHTML='';
milestoneOff(hard);
dropCallouts(hard);


if(S.oc.pend&&gameState()==='PRE_BALL'){S.oc.seen[S.oc.pend]=true;S.oc.pend=null;clearTimeout(S.oc.tryT);}
hideCards();


try{if(TC.BoardUI){TC.BoardUI.hideFlash(!!hard,true);TC.BoardUI.hideHint(!!hard);}}catch(eB){}
STG.l3Cur=null;
clearTimeout(STG.l3T);
setReplay(false);
if(E.intro&&E.intro.firstChild)bowlerIntroDock(hard);


clearTimeout(S.timers.tickNext);
S.tickPend=null;
S.tickNext=null;
S.tickNextGun=null;
speedGun('');
toggle(E.ticker,'over-btns',false);
STG.l3Wait=null;
if(E.ticker&&E.ticker.classList.contains('is-on')){



var tk=S.tk,keep=hard|| !tk|| !tk.shown?0:Math.min(1200,tickLeft());
if(keep>120){tk.until=now()+keep;clearTimeout(S.timers.tkPoll);tickPoll();}
else tickOff();
}
stageSync();



var cur=S.toastCur;


if(cur&&now()-cur.at<1200&&cur.item&&(cur.item.back|0)<TOAST_BACKS){cur.item.back=(cur.item.back|0)+1;S.toastQ.unshift(cur.item);}
S.toastHoldUntil=now()+1500;
var shown=E.toasts?Array.prototype.slice.call(E.toasts.children):[];
shown.forEach(function(el){endToast(el,hard);});
}








var MS_TONES={lime:1,gold:1,navy:1,red:1,cream:1};

function msTopPx(){
var top=0,vh=window.innerHeight||800;
['.tc-play .tc-hud','.tc-play .cui-strip','.md-hud.is-in','.tb.is-open .tb-top','.pui-mbar.is-on'].forEach(function(q){
var el=null;
try{el=document.querySelector(q);}catch(e){el=null;}
var r=el&&el.getClientRects().length?el.getBoundingClientRect():null;
if(r&&r.height>2&&r.bottom>top&&r.bottom<vh*0.4)top=r.bottom;
});
return Math.round(Math.max(top,58)+8);
}


function msTopSync(){
var el=S.ms&&S.ms.el;
if(!el|| !S.root)return;
try{S.root.style.setProperty('--stg-ms-top',Math.round(el.getBoundingClientRect().top)+'px');}catch(e){}
}
function milestoneCard(c){
var M=S.ms||(S.ms={el:null,t:null,out:null,pending:null,wait:0,name:'',endAt:0});
milestoneOff(false);
if(!c|| !E.mid)return null;
M.name=upper(c.name||'').trim();


var P=S.pop;
if(bigPopUp()&& !S.opts.hold){
var left=(POP_MIN[P.cur.kind]||450)-(now()-P.shownAt);
if(left>40){
M.pending=c;
M.wait=later(function(){if(M.pending===c){M.pending=null;milestoneCard(c);}},left);
stageSync();
return null;
}
}
if(P.cur&& !P.cur.leaving){clearTimeout(P.timer);exitPopup(true);}
var size=({small:1,medium:1,big:1,huge:1})[c.size]?c.size:'medium';
var tone=MS_TONES[c.tone]?c.tone:'lime';
var flag=null;
if(c.flag&&TC.Flags&&typeof TC.Flags.el==='function'){
try{flag=TC.Flags.el(c.flag,{w:30,h:20,rounded:3});flag.classList.add('ms-flag');}catch(e){flag=null;}
}
var num=c.num!==undefined&&c.num!==null&&String(c.num)!==''?String(c.num):'';


var el=h('div','tc-ms tc-ms--'+size+' tc-ms--'+tone+(num?'':' is-nonum')+(num.length>3?' is-wide':'')+(c.compact?' tc-ms--compact':''),
{role:'status','aria-live':'polite'},[
h('div','ms-slab',null,[
num?h('div','ms-num',{'aria-hidden':'true'},h('span','ms-num-in num',{text:num})):null,
h('div','ms-body',null,[
h('div','ms-title',{text:sepText(upper(c.title||''))}),
h('div','ms-name',null,[flag,h('span','ms-name-fit tc-fit',{style:{'--n':String(Math.max(6,String(c.name||'').length))}},h('span','ms-name-t tc-name',{text:nameText(upper(c.name||'')),style:{'--n':String(Math.max(6,String(c.name||'').length))}})),c.team?h('span','ms-team',{text:upper(c.team)}):null])
]),
h('i','ms-shine',{'aria-hidden':'true'})
]),
c.stat?h('div','ms-stat num',null,h('span',null,{text:sepText(upper(c.stat))})):null,
c.note?h('div','ms-note',null,h('span',null,{text:sepText(upper(c.note))})):null,

c.hint===false?null:h('div','ms-hint '+skipChip(),{text:skipWords()})
]);
el.setAttribute('aria-label',[c.title,c.name,c.stat,c.note].filter(Boolean).join('. '));
E.mid.appendChild(el);

try{
var strip=document.querySelector('.pui-sim.is-on');
if(strip){
var r=strip.getBoundingClientRect(),vh=window.innerHeight||1;
if(r.height>0&&r.top<vh)el.style.bottom=Math.round(vh-r.top+10)+'px';
}
}catch(e){}


if(c.place==='top'&&(window.innerHeight||0)>(window.innerWidth||0)){
el.classList.add('tc-ms--top');
el.style.top=msTopPx()+'px';
el.style.bottom='auto';
}
M.el=el;
toggle(E.mid,'has-ms',true);

msTopSync();
stageSync();
if(c.sound!==false)sfx('card_sweep');
if(isNum(c.duration)&&c.duration>0&& !S.opts.hold)M.t=later(function(){if(M.el===el)milestoneCard(null);},c.duration);
return el;
}






function lowerThird(kind,d,now){
var L=S.l3||(S.l3={el:null,kind:null});
if(!d){
if(!L.el||(kind&&L.kind!==kind))return null;
var old=L.el;
L.el=null;L.kind=null;

if(now){removeEl(old);stageSync();return null;}
old.classList.add('is-out');
later(function(){removeEl(old);},reducedMotion()?60:260);
stageSync();
return null;
}
if(!E.mid)return null;
if(L.el){removeEl(L.el);L.el=null;}
var tone=({lime:1,gold:1,red:1,navy:1,cream:1,pink:1,day:1})[d.tone]?d.tone:'lime';
var flag=null;
if(d.flag&&TC.Flags&&typeof TC.Flags.el==='function'){
try{flag=TC.Flags.el(d.flag,{w:30,h:20,rounded:3});flag.classList.add('ms-flag');}catch(e){flag=null;}
}

var el=h('div','tc-ms tc-l3 tc-l3--'+kind+' tc-ms--'+tone+(d.moment?' tc-l3--moment':''),{role:'status','aria-live':'polite'},[
d.kicker?h('div','l3-kick',null,h('span',null,{text:upper(d.kicker)})):null,
h('div','ms-slab',null,[
h('div','ms-body',null,[
h('div','ms-title',{text:sepText(upper(d.title||''))}),
d.line||flag?h('div','ms-name',null,[flag,h('span','ms-name-t',{text:sepText(upper(d.line||''))})]):null,
d.why?h('div','l3-why',{text:upper(d.why)}):null
]),
h('i','ms-shine',{'aria-hidden':'true'})
]),
d.hint?h('div','ms-hint'+(/SKIP/.test(upper(d.hint))?' '+skipChip():''),{text:upper(d.hint)}):null
]);
el.setAttribute('aria-label',[d.kicker,d.title,d.line,d.why].filter(Boolean).join('. '));
E.mid.appendChild(el);
L.el=el;L.kind=kind;
stageSync();
return el;
}



var LT_SYS_KEY='tonk.ui.ltSys.v1',LT_SYS_AT=1.15;
function sysFontScale(){
try{var v=TC.Native&&typeof TC.Native.fontScale==='function'?Number(TC.Native.fontScale()):1;return v>0?v:1;}catch(e){return 1;}
}
function sysLargeSeed(){
var k=sysFontScale();
if(!(k>=LT_SYS_AT))return false;
var tag=String(Math.round(k*100));
try{
if(window.localStorage.getItem(LT_SYS_KEY)===tag)return false;
window.localStorage.setItem(LT_SYS_KEY,tag);
}catch(e){return false;}
return true;
}
UI._sysFontScale=sysFontScale;


function applyA11y(s){
s=s||S.settings||{};

if(s.largeText!==true&&S.inited&&S.settings&&sysLargeSeed()){
s.largeText=true;
if(S.settings&&S.settings!==s)S.settings.largeText=true;
setTimeout(function(){if(S.inited&&S.settings)pushSettings({largeText:true});},0);
}
try{
var de=document.documentElement;
de.classList[s.cbTiming===true?'add':'remove']('tc-cb');
de.classList[s.largeText===true?'add':'remove']('tc-lt');
de.classList[s.leftHanded===true?'add':'remove']('tc-lh');

var nh0=de.classList.contains('tc-nohold');
de.classList[s.noHolds===true?'add':'remove']('tc-nohold');
de.classList[s.highContrast===true?'add':'remove']('tc-hc');
de.classList[s.bigButtons===true?'add':'remove']('tc-big');
if(nh0!==(s.noHolds===true))holdRelabelAll();
}catch(e){}
moveSync();
raf(fitBar);
raf(fitTiers);
}
function milestoneOff(hard){
if(E.mid)toggle(E.mid,'has-ms',false);
var M=S.ms;
if(!M)return;
if(M.pending){M.pending=null;clearTimeout(M.wait);stageSync();}
if(!M.el)return;
var old=M.el;
M.el=null;
M.endAt=now();
clearTimeout(M.t);clearTimeout(M.out);
stageSync();
if(hard){removeEl(old);return;}
old.classList.add('is-out');
M.out=later(function(){removeEl(old);},reducedMotion()?80:260);
}
















var TK={POLL:100,STALE:6000,GUN_ARM:80,CARD_READ:2200,CARD_KEEP:500};



function readMs(t){var w=String(t||'').split(/\s+/).filter(Boolean).length;return clamp(1000+300*w,2200,6000);}




var READ={BASE:1500,WORD:300,MIN:2500,MAX:8000};
function readWords(t){
return String(t||'').split(/\s+/).filter(function(w){return/[A-Za-z0-9\u0900-\u097f]/.test(w);}).length;
}
function readPace(){
try{return TC.Game&&typeof TC.Game.readPace==='function'?Math.max(1,Number(TC.Game.readPace())||1):1;}catch(e){return 1;}
}
function readFor(t){
if(t&&t.nodeType===1)t=inkText(t);
return Math.round(clamp(READ.BASE+READ.WORD*readWords(t),READ.MIN,READ.MAX)*readPace());
}

function inkText(el){
var out=[];
if(!el)return'';
var w=document.createTreeWalker(el,4,null,false);
while(w.nextNode())out.push(w.currentNode.nodeValue);
return out.join(' ');
}

function tickVisible(){
var el=E.ticker;
if(!el|| !el.classList.contains('is-on'))return false;
try{
if(typeof el.checkVisibility==='function')return el.checkVisibility({opacityProperty:true,visibilityProperty:true});
var cs=window.getComputedStyle(el);
return cs.display!=='none'&&cs.visibility!=='hidden'&&parseFloat(cs.opacity)!==0;
}catch(e){return true;}
}

function tickLeft(){
var k=S.tk;
if(!k|| !E.ticker|| !E.ticker.classList.contains('is-on'))return 0;
return Math.max(0,k.need-k.seen-(k.visAt?now()-k.visAt:0));
}


function tickPoll(){
clearTimeout(S.timers.tkPoll);
var k=S.tk;
if(!k|| !E.ticker|| !E.ticker.classList.contains('is-on'))return;
var t=now(),paused=matchPaused(),vis= !paused&&tickVisible();
if(vis&& !k.visAt){k.visAt=t;k.shown=true;}
else if(!vis&&k.visAt){k.seen+=t-k.visAt;k.visAt=0;}
if(!S.opts.hold&& !paused){
var seen=k.seen+(k.visAt?t-k.visAt:0);
if(seen>=k.need||(k.shown&& !vis)||(!k.shown&&t-k.at>TK.STALE)||(k.until&&t>=k.until)){tickDone();return;}
}
S.timers.tkPoll=later(tickPoll,TK.POLL);
}

function tickDone(){
var nx=S.tickNext,ng=S.tickNextGun,gate= !!(S.tk&&S.tk.until);
tickOff();

if(nx&& !gate&& !(S.ballLive&&gameState()==='PRE_BALL'))tickShow(nx,ng||'');
}

function tickOff(){
clearTimeout(S.timers.tkPoll);
clearTimeout(S.timers.ticker);
clearTimeout(S.timers.tickNext);
S.tk=null;
S.tickNext=null;
S.tickNextGun=null;
if(E.ticker)E.ticker.classList.remove('is-on');
if(S.gunText)speedGun('',true);
}





function ocLineGate(){
clearTimeout(S.timers.tickNext);
S.tickPend=null;
S.tickNext=null;
S.tickNextGun=null;
var k=S.tk;
if(!k|| !E.ticker|| !E.ticker.classList.contains('is-on'))return;
var seen=k.seen+(k.visAt?now()-k.visAt:0);
var keep= !k.shown?0:Math.min(tickLeft(),Math.max(TK.CARD_KEEP,TK.CARD_READ-seen));
if(keep>120){
k.until=k.until?Math.min(k.until,now()+keep):now()+keep;
clearTimeout(S.timers.tkPoll);
tickPoll();
}else tickOff();
}

function tickShow(t,gun){
clearTimeout(S.timers.tkPoll);
clearTimeout(S.timers.ticker);
S.tickPend=null;
S.tickNext=null;
S.tickNextGun=null;
S.tickAt=now();
S.tickText=t;
S.tk={text:t,need:readMs(t),seen:0,visAt:0,shown:false,at:now(),until:0};
setText(E.tickerText,t);
speedGun(gun||'',true);
tickLong();
restartAnim(E.ticker,'is-on');
if(S.toastCur)placeToasts();
S.timers.tkPoll=later(tickPoll,0);
}






function tickLong(){afterWrites('tickLong',tickLongNow);}
function tickLongNow(){
var x=E.tickerText;
if(!x)return;
x.classList.remove('is-long');
if(x.clientHeight>0&&x.scrollHeight>x.clientHeight+1)x.classList.add('is-long');


var g=E.tickerGun,two=false;
if(g&&S.gunText&&g.clientHeight>0&&document.createRange){
var rg=document.createRange();
rg.selectNodeContents(g);
two=rg.getClientRects().length>1;
}
toggle(E.ticker,'gun-2',two);




toggle(E.ticker,'over-btns',tickOverBtns());
}

function tickOverBtns(){
var t=E.ticker,hit=false;
if(!t|| !t.offsetHeight|| !S.gunText)return false;
[E.focus,E.fieldBtn,E.replay].forEach(function(b){
if(!b|| !b.offsetHeight||b.offsetParent!==t.offsetParent)return;
if(b.offsetLeft<t.offsetLeft+t.offsetWidth&&t.offsetLeft<b.offsetLeft+b.offsetWidth&&
b.offsetTop<t.offsetTop+t.offsetHeight-2&&t.offsetTop<b.offsetTop+b.offsetHeight)hit=true;
});
return hit;
}
function commentary(text,o){
if(!E.ticker)return;
var t=text===null||text===undefined?'':String(text),ball= !!(o&&o.ball);

var arm=S.gunArm,gun=arm&&t&&now()-arm.at<=TK.GUN_ARM?arm.t:'';
S.gunArm=null;
if(!t){S.tickPend=null;tickOff();return;}







if(matchView()&&S.co.cur&&S.co.cur.spec&&S.co.cur.spec.sub&& !(ball&&coWordOnly())){
if(!(S.tickPend&&S.tickPend.ball&& !ball))S.tickPend={text:t,at:now(),gun:gun,ball:ball};
return;
}

if((t===S.tickText&&E.ticker.classList.contains('is-on'))||t===S.tickNext)return;

if(tickLeft()>120&& !S.opts.hold){
S.tickNext=t;
S.tickNextGun=gun;
return;
}
tickShow(t,gun);
}


function coWordOnly(){
var cur=S.co.cur,sp=cur&&cur.spec;
if(!sp|| !sp.sub)return true;
if(sp.kind==='test_break'||sp.teach)return false;
sp.sub='';
var sub=cur.el&&cur.el.querySelector?cur.el.querySelector('.co-sub'):null;
if(sub&&sub.parentNode)sub.parentNode.removeChild(sub);
return true;
}



function commentaryNow(text){
if(!E.ticker)return;
var t=text===null||text===undefined?'':String(text);
if(!t)return;
S.gunArm=null;
if(t===S.tickText&&E.ticker.classList.contains('is-on')){S.tickNext=null;S.tickNextGun=null;S.tickPend=null;return;}
tickShow(t,'');
}






function speedGun(text,own){
if(!E.ticker|| !E.tickerGun)return;
var t=text===null||text===undefined?'':String(text);
if(!own){S.gunArm=t?{t:t,at:now()}:null;if(t)return;}
t=t.replace(/ \u00b7 /g,'\u00a0\u00b7 ');
setText(E.tickerGun,t);
toggle(E.ticker,'has-gun',!!t);
S.gunText=t;
}




function dropLine(text){
var t=text===null||text===undefined?'':String(text),hit=false;
if(!t|| !E.ticker)return false;
if(S.tickNext===t){S.tickNext=null;S.tickNextGun=null;hit=true;}
if(S.tickPend&&S.tickPend.text===t){S.tickPend=null;hit=true;}
if(S.tickText===t&&E.ticker.classList.contains('is-on')){
var nx=S.tickNext,ng=S.tickNextGun;
tickOff();
S.tickText='';
hit=true;
if(nx)tickShow(nx,ng||'');
}
return hit;
}




function toast(text,ms,o){
if(!E.toasts|| !text)return;
text=String(text);
if(S.toastCur&&S.toastCur.text===text)return;
for(var i=0;i<S.toastQ.length;i++)if(S.toastQ[i].text===text)return;

var item={text:text,ms:isNum(ms)?ms:2300,first: !!(o&&o.first)};
if(item.first)S.toastQ.splice(0,0,item);else S.toastQ.push(item);
if(S.toastQ.length>4)S.toastQ.splice(S.toastQ[0].first?1:0,1);
flushToasts();
}




function firstLeft(){
var c=S.toastCur;
if(c&&c.item&&c.item.first&&c.el&& !c.el.classList.contains('is-out'))return Math.max(0,c.item.ms-(now()-c.at));
return S.toastQ.length&&S.toastQ[0].first?S.toastQ[0].ms+300:0;
}
function matchView(){return!!(E.play&&E.play.classList.contains('is-live'));}
function otherToastUp(){
try{
if(TC.CareerUI&&typeof TC.CareerUI.toastBusy==='function'&&TC.CareerUI.toastBusy())return true;
if(TC.ProUI&&typeof TC.ProUI.toastBusy==='function'&&TC.ProUI.toastBusy())return true;


if(TC.ModesUI&&typeof TC.ModesUI.toastBusy==='function'&&TC.ModesUI.toastBusy())return true;
if(TC.ProUI&&TC.ProUI.stage&&typeof TC.ProUI.stage.busy==='function'&&TC.ProUI.stage.busy())return true;
}catch(e){}
return false;
}
function flushToasts(){
clearTimeout(S.timers.toastQ);
if(S.toastCur|| !S.toastQ.length|| !E.toasts)return;
var inMatch=matchView();
if(inMatch&&S.ballLive)return;


if(S.broadcast){S.timers.toastQ=later(flushToasts,250);return;}
var wait=false,first= !!S.toastQ[0].first;
if(inMatch&&(now()<(S.toastHoldUntil||0)||S.root.classList.contains('has-intro')))wait=true;



if(inMatch&& !wait&&(first?firstBusy():stageBusy('toast'))){
if(!S.toastWaitAt)S.toastWaitAt=now();
if(now()-S.toastWaitAt>20000){S.toastWaitAt=0;S.toastQ.shift();}
wait=true;
}
if(!wait&&otherToastUp())wait=true;


if(!wait&&bigPopUp())wait=true;
if(wait){S.timers.toastQ=later(flushToasts,160);return;}
S.toastWaitAt=0;
showToast(S.toastQ.shift());
}


function toastYield(){
var c=S.toastCur;
if(!c|| !c.el||c.el.classList.contains('is-out'))return;
var left=(c.item&&isNum(c.item.ms)?c.item.ms:2300)-(now()-c.at);
var back=c.item?c.item.back|0:0;
if(left>900&&back<TOAST_BACKS)S.toastQ.unshift({text:c.text,ms:Math.max(1500,left),back:back+1});
endToast(c.el,false);
if(c.item&&c.item.first&&S.toastQ[0]&&S.toastQ[0].text===c.text)S.toastQ[0].first=true;
}


var TOAST_BACKS=2;
UI._toastYield=toastYield;
function showToast(item){
var el=h('div','toast',{role:'status'},[icon('ball','toast-ball'),h('span','toast-t',{text:item.text})]);
placeToasts();
E.toasts.appendChild(el);
S.toastCur={el:el,text:item.text,item:item,at:now()};
toastOffBatter();


[350,900].forEach(function(ms){later(function(){if(S.toastCur&&S.toastCur.el===el)toastOffBatter();},ms);});
raf(function(){raf(function(){if(!el.classList.contains('is-out'))el.classList.add('is-in');});});
var ms=S.toastQ.length?Math.max(1500,item.ms-600):item.ms;
el.__tcT=later(function(){endToast(el,false);},ms);
if(E.toasts.getAttribute('data-slot')==='anchor')reserveAnchor(el);
}



function zoomOf(el){
var z=el&&el.currentCSSZoom;
if(z>0)return z;
var w=el?el.offsetWidth:0;
return w?(el.getBoundingClientRect().width/w)||1:1;
}
function reserveAnchor(el){
var scr=topScreen(),a=scr?scr.querySelector('[data-toast-anchor]'):null;
if(!a|| !el)return;

placeToasts();
var room=el.getBoundingClientRect().bottom-a.getBoundingClientRect().top;

a.style.height=Math.ceil((Math.max(room,el.getBoundingClientRect().height)+10)/zoomOf(a))+'px';
a.__tcToast=el;


try{a.scrollIntoView({block:'nearest'});}catch(e){}
placeToasts();
}
function releaseAnchor(el){
var list=document.querySelectorAll('[data-toast-anchor]');
for(var i=0;i<list.length;i++)if(list[i].__tcToast===el){list[i].style.height='';list[i].__tcToast=null;}
}
function endToast(el,hard){
clearTimeout(el.__tcT);
var fin=function(){
removeEl(el);
releaseAnchor(el);
if(S.toastCur&&S.toastCur.el===el){
S.toastCur=null;
clearTimeout(S.timers.toastNext);
S.timers.toastNext=later(flushToasts,140);
}
};
if(hard||reducedMotion()){fin();return;}
if(el.classList.contains('is-out'))return;
el.classList.remove('is-in');el.classList.add('is-out');
later(fin,200);
}


function uiRoot(){return S.root||document.getElementById('ui-root');}
function topScreen(){
var root=uiRoot();
if(!root)return null;


var layers=['.pui .pui-screens','.cui .cui-screens','.tc-screens','.md .md-screens'];
for(var i=0;i<layers.length;i++){
var host=root.querySelector(layers[i]);
if(!host)continue;
var kids=host.children;
for(var k=kids.length-1;k>=0;k--){
var c=kids[k];
if(c.classList.contains('tc-screen')&& !c.classList.contains('is-leaving')&&c.getClientRects().length)return c;
}
}
return null;
}
function rectIn(el){
if(!el|| !el.getClientRects().length)return null;
var r=el.getBoundingClientRect(),rr=uiRoot().getBoundingClientRect();
if(!(r.width>0&&r.height>0))return null;
return{top:r.top-rr.top,bottom:r.bottom-rr.top,left:r.left-rr.left,right:r.right-rr.left,width:r.width,height:r.height};
}









function toastSlot(){
var root=uiRoot();
if(!root)return null;
var H=root.clientHeight||window.innerHeight||0;
var scr=topScreen();
if(!scr){
if(!matchView())return null;
var bottom=0;
var tops=[E.hBar,E.hPause];
if(S.cardsOpen&&E.hCards)tops.push(E.hCards);
var strip=E.play.querySelector('.cui-strip');
if(strip)tops.push(strip);


if(E.hFree&&E.hFree.classList.contains('is-on'))tops.push(E.hFree);
if(STG.bc){var arm=STG.bc.querySelector('.bc-capbtn');if(arm)tops.push(arm);}
if(E.ticker&&E.ticker.classList.contains('is-on'))tops.push(E.ticker);



var mdStrip=document.querySelector('.md-hud.is-in:not(.is-under)');
if(mdStrip&& !S.root.classList.contains('stg-big')&& !S.root.classList.contains('stg-callout'))tops.push(mdStrip);
tops.forEach(function(el){var r=rectIn(el);if(r&&r.top<H*0.45&&r.bottom>bottom)bottom=r.bottom;});
return{mode:'match',top:Math.round(bottom+8)};
}
var a=scr.querySelector('[data-toast-anchor]');
var ar=rectIn(a);
if(ar)return{mode:'anchor',top:Math.round(ar.top),left:Math.round(ar.left),width:Math.round(ar.width)};
if(scr.classList.contains('tc-screen--title')){
var band=UI.getTitleBand();

if(band&&band.width>0&&band.right-band.left<band.width-1){

var bl=band.left,caps=scr.querySelectorAll('.tt-corner-cap');
for(var ci=0;ci<caps.length;ci++){
var cr2=rectIn(caps[ci]);
if(cr2&&cr2.right>bl&&cr2.left<band.right&&cr2.bottom>band.top&&cr2.top<band.top+90)bl=Math.max(bl,Math.round(cr2.right+8));
}
if(bl>band.left&&band.right-bl>=180){
return{mode:'band',top:Math.round(band.top+6),left:Math.round((bl+band.right)/2),width:Math.round(Math.min(420,band.right-bl))};
}
return{mode:'band',top:Math.round(band.top+6),left:Math.round((band.left+band.right)/2),width:Math.round(Math.min(420,band.right-band.left))};
}
if(band)return{mode:'band',top:Math.round(band.top+6)};
}
var head=rectIn(scr.querySelector('.panel-head'));
if(head&&head.top<H*0.3){
var hd=scr.querySelector('.panel-head');
var lft=head.left+10,rgt=head.right-10;
Array.prototype.forEach.call(hd.children,function(c){
if(c.classList.contains('panel-title'))return;
var cr=rectIn(c);
if(!cr)return;
if(cr.right<head.left+head.width/2)lft=Math.max(lft,cr.right+8);
else rgt=Math.min(rgt,cr.left-8);
});
if(rgt-lft>=150)return{mode:'head',top:Math.round(head.top+head.height/2),left:Math.round(lft),width:Math.round(rgt-lft)};
}
var foot=rectIn(scr.querySelector('.panel-foot'));
if(foot&&foot.top>H*0.5)return{mode:'foot',bottom:Math.round(H-foot.top+10),left:Math.round(foot.left+12),width:Math.round(foot.width-24)};
return null;
}

function placeToastBox(box,slot){
if(!box)return;
slot=slot===undefined?toastSlot():slot;
var mode=slot?slot.mode:'';
box.setAttribute('data-slot',mode||'default');
box.style.top=slot&&isNum(slot.top)?slot.top+'px':'';
box.style.bottom=slot&&isNum(slot.bottom)?slot.bottom+'px':'';
box.style.left=slot&&isNum(slot.left)?slot.left+'px':'';
box.style.width=slot&&isNum(slot.width)?slot.width+'px':'';
}
function placeToasts(){placeToastBox(E.toasts);toastOffBatter();}





function toastOffBatter(){
var c=S.toastCur,box=E.toasts;
if(!c|| !c.el|| !box|| !matchView()|| !landscape()||box.getAttribute('data-slot')!=='match')return;
var bat=null;
try{bat=TC.Game&&typeof TC.Game.batterRect==='function'?TC.Game.batterRect():null;}catch(e){bat=null;}
if(!bat)return;
var hits=function(r,q,pad){return r.bottom>q.t-pad&&r.top<q.b+pad&&r.right>q.l-pad&&r.left<q.r+pad;};
var rr=function(){return c.el.getBoundingClientRect();};
if(!hits(rr(),bat,0))return;
var ctl=[].slice.call(document.querySelectorAll('.tc-foot .tc-controls > *, .tc-mid > .tc-focus, .tc-mid > .tc-fieldbtn')).map(function(el){
if(el.hidden|| !el.getClientRects().length)return null;
var cs=window.getComputedStyle?getComputedStyle(el):null;
if(cs&&(cs.visibility==='hidden'|| +cs.opacity<0.05))return null;
var q=el.getBoundingClientRect();
return q.width>0&&q.height>0?{l:q.left,t:q.top,r:q.right,b:q.bottom}:null;
}).filter(Boolean);
var clear=function(){var r=rr();if(hits(r,bat,4))return false;for(var k=0;k<ctl.length;k++)if(hits(r,ctl[k],4))return false;return true;};
var root=uiRoot(),W=(root&&root.clientWidth)||window.innerWidth||0;
var bar=rectIn(E.hBar),pause=rectIn(E.hPause),x0=bar?bar.left:12,x1=pause?pause.right:W-12;
var sides=[{right:false,w:Math.min(360,Math.round(bat.l-12-x0))},{right:true,w:Math.min(360,Math.round(x1-bat.r-12))}];
box.setAttribute('data-slot','match-side');
for(var i=0;i<sides.length;i++){
var sd=sides[i];
if(sd.w<160)continue;
box.style.width=sd.w+'px';
box.style.left=Math.round(sd.right?x1-sd.w:x0)+'px';
box.classList.toggle('is-right',sd.right);
if(clear())return;
}


placeToastBox(box);
box.classList.remove('is-right');
if(E.ticker&&E.ticker.classList.contains('is-on')){
tickOff();
placeToastBox(box);
toastOffBatter();
}
}
function bowlerIntro(d){
if(!E.intro)return;
d=d||{};
clearTimeout(S.timers.intro);
clearTimeout(S.timers.introOut);
E.intro.innerHTML='';
S.biUp=false;
S.biWalk=false;
setIntroFlag();



if(bowlingNow()&& !d.walkout)return;



if(d.dock){
S.oc.intro=d;
clearTimeout(S.timers.ocSay);
if(d.say)S.timers.ocSay=later(function(){ocSayCheck(d);},450);
clearTimeout(S.timers.ocSum);
if(d.sum)S.timers.ocSum=later(function(){ocSumCheck(d);},450);
if(ocCardUp()){ocRender(S.lastHud);return;}
clearTimeout(S.oc.tryT);
S.oc.tryT=later(ocTry,0);
return;
}
var type=d.type||'';
var pic=h('img','bi-img',{alt:''});
pic.setAttribute('src',typeof d.portrait==='string'&&d.portrait?d.portrait:faceSVG(d.name||'bowler',{shirt:d.kitColor}));
var card=h('div','bi-card',null,[
h('div','bi-info',null,[

h('div','bi-eyebrow'+(String(d.eyebrow||(d.around?'NOW BOWLING · ROUND THE WICKET':'')).length>18?' is-long':''),
{text:d.eyebrow||(d.around?'NOW BOWLING · ROUND THE WICKET':'NOW BOWLING')}),
h('div','bi-name tc-fit',null,h('span','tc-name',{text:nameText(upper(d.name||'UNKNOWN')),style:{'--n':String(Math.max(6,String(d.name||'').length))}})),
h('div','bi-meta',null,[
type?h('span','pill pill--'+type,{text:(d.arm==='L'?'LEFT-ARM ':'')+typeLabel(type)}):null,
h('span','bi-figs num',{text:d.figures?String(d.figures):'FIRST OVER'})
]),
d.taunt?h('div','bi-taunt',{text:'\u201c'+String(d.taunt)+'\u201d'}):null,

d.duel?h('div','bi-duel',null,[h('b',null,{text:String(d.duel)}),d.duelLine?h('span',null,{text:String(d.duelLine)}):null]):null
]),
h('div','bi-pic',null,pic)
]);
if(d.taunt||d.duel)card.classList.add('is-rival');
E.intro.appendChild(card);


if(d.short&&String(d.short)!==String(d.name)){
var nbx=card.querySelector('.bi-name'),nsp=nbx?nbx.firstChild:null,npx=nbx?parseFloat(window.getComputedStyle(nbx).fontSize)||20:0;
if(nsp&&nbx.clientWidth&&nbx.clientWidth<String(d.name).length*OC.NAME_K*npx*0.86){
setText(nsp,nameText(upper(d.short)));
nsp.style.setProperty('--n',String(Math.max(6,String(d.short).length)));
}
}
if(d.walkout){
card.classList.add('is-walkout');
if(!walkoutFit(card)){removeEl(card);return;}
}
S.biUp=true;
S.biWalk= !!d.walkout;
setIntroFlag();
if(S.co.cur)endCallout(true);
requestAnimationFrame(function(){
if(card.classList.contains('is-docking')||card.classList.contains('is-out')|| !card.parentNode)return;
if(S.biWalk&& !walkoutFit(card)){removeEl(card);S.biUp=false;S.biWalk=false;setIntroFlag();return;}
card.classList.add('is-in');
});
if(S.opts.hold)return;
var dur=isNum(d.duration)?d.duration:2600;


var out=function(){
if(S.biWalk&&stareOn()){S.timers.intro=later(out,250);return;}
introSlideOut(card);
};
S.timers.intro=later(out,dur);
}



function ocSayCheck(d){
clearTimeout(S.timers.ocSay);
if(!d|| !d.say||S.oc.intro!==d||gameState()!=='PRE_BALL'||S.ballLive)return;
var up=ocCardUp();
if(up&&E.ocSay&& !E.ocSay.classList.contains('is-off')){
if(now()-S.cardsAt<1200)S.timers.ocSay=later(function(){ocSayCheck(d);},300);
return;
}
if(!up&&ocDue()){S.timers.ocSay=later(function(){ocSayCheck(d);},300);return;}
var t=d.say;
d.say=null;
if(E.ocSay){setText(E.ocSay,'');E.ocSay.classList.add('is-off');}
commentary(t);
}



function ocSumCheck(d){
clearTimeout(S.timers.ocSum);
if(!d|| !d.sum|| !d.sumLine||d.sumDone||gameState()!=='PRE_BALL'||S.ballLive)return;
var up=ocCardUp()&&S.oc.intro===d;
if(up||(d.sumShown&& !S.oc.cut)){if(up)S.timers.ocSum=later(function(){ocSumCheck(d);},400);return;}
if(!d.sumShown&&ocDue()){S.timers.ocSum=later(function(){ocSumCheck(d);},300);return;}
d.sumDone=true;
commentary(String(d.sumLine));
}




var WALK_FIT=['fit-figs','fit-line'];
var WALK_KEEP=['tb-var','tb-var-badge','tb-ctl','tb-plans','tb-focus','tb-go','tb-desc','tb-tools-r']
.map(function(c){return'.tb .'+c;}).join(', ');
function walkoutFit(card){
for(var i=0;walkoutHits();i++){
if(i>=WALK_FIT.length)return false;
card.classList.add(WALK_FIT[i]);
}
return true;
}
function walkoutHits(){
var q=E.intro?E.intro.getBoundingClientRect():null,g=4;
if(!q|| !(q.width>0))return false;
var els=document.querySelectorAll(WALK_KEEP);
for(var i=0;i<els.length;i++){
var r=els[i].getBoundingClientRect();
if(!(r.width>0&&r.height>0))continue;
if(r.right>q.left-g&&r.left<q.right+g&&r.bottom>q.top-g&&r.top<q.bottom+g&&window.getComputedStyle(els[i]).visibility!=='hidden')return true;
}
return false;
}

function stareOn(){
try{
var bs=TC.Game&&typeof TC.Game.bowlState==='function'?TC.Game.bowlState():null;
return!!bs&&bs.state==='PRE_BALL'&& /^intro/.test(String(bs.camera||''));
}catch(e){return false;}
}

function introSlideOut(card){
clearTimeout(S.timers.intro);
clearTimeout(S.timers.introOut);
card.classList.remove('is-in');card.classList.add('is-out');
S.timers.introOut=later(function(){removeEl(card);S.biUp=false;S.biWalk=false;setIntroFlag();},380);
}

function bowlerIntroEnd(){
var card=E.intro?E.intro.firstChild:null;
if(!S.biWalk|| !card||card.classList.contains('is-out'))return;
introSlideOut(card);
}



function bowlerIntroDock(hard){
clearTimeout(S.timers.intro);
clearTimeout(S.timers.introOut);
var card=E.intro?E.intro.firstChild:null;
var done=function(){
if(E.intro)E.intro.innerHTML='';
S.biUp=false;
S.biWalk=false;
setIntroFlag();
flushToasts();
};
if(!card){done();return;}
if(hard||reducedMotion()|| !S.hudVisible){done();return;}
if(card.classList.contains('is-docking'))return;
var target=E.hBowl&&E.hBowl.classList.contains('is-on')?E.hBwPic:E.hSegOvers;

var cr=E.intro.getBoundingClientRect(),tr=target?target.getBoundingClientRect():null;
card.classList.remove('is-in','is-out');
card.classList.add('is-docking');
if(tr&&tr.width>0&&cr.width>0){

var s=clamp(tr.height/Math.max(1,cr.height),0.18,0.6);
var dx=(tr.left+tr.width/2)-(cr.right-cr.height*s/2),dy=(tr.top+tr.height/2)-(cr.top+cr.height/2);
card.style.transformOrigin='100% 50%';
card.style.transform='translate('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px) scale('+s.toFixed(3)+')';
}
S.timers.introOut=later(function(){
done();
if(E.hSegOvers)flash(E.hSegOvers,420);
},360);
}





var PLATE_MS=1600;
var POP_MS={six:PLATE_MS,four:PLATE_MS,out:PLATE_MS,runs:950,dot:800,wide:PLATE_MS,noball:PLATE_MS,free_hit:PLATE_MS,
dropped:PLATE_MS,fifty:PLATE_MS,hundred:PLATE_MS,target:PLATE_MS,over:PLATE_MS,tied:PLATE_MS};

var POP_MIN={six:800,four:700,out:900,target:900,save:900,declared:1000,over:1300,tied:1000};




var FF_QUIET={six:1,four:1,runs:1,dot:1,wide:1,noball:1,free_hit:1,target:1,over:1};
function ffOn(){
try{return!!(TC.Game&&typeof TC.Game.fastForward==='function'&&TC.Game.fastForward());}catch(e){return false;}
}
function ffQuiet(kind){return!!FF_QUIET[kind]&&ffOn();}


function outReadLeft(){
var c=S.pop.cur;
if(!c||c.kind!=='out'|| !c.need||c.leaving|| !c.el|| !c.el.isConnected)return 0;
return Math.max(0,c.need-(now()-c.at));
}
function popup(kind,data){
if(!E.popups)return;
kind=String(kind||'runs');
var d=data||{};
staleChip();
if(kind==='runs'&&isNum(d.runs)&&d.runs<=0)kind='dot';
if(ffQuiet(kind))return;
var P=S.pop;


if((kind==='six'||kind==='four')&&P.cur&&(P.cur.kind==='runs'||P.cur.kind==='dot')){clearTimeout(P.timer);clearTimeout(P.exitTimer);removeEl(P.cur.el);P.cur=null;}
if(kind==='six'||kind==='four')P.queue.unshift({kind:kind,data:d});else P.queue.push({kind:kind,data:d});
if(P.queue.length>3)P.queue.splice(kind==='six'||kind==='four'?3:0,P.queue.length-3);
if(!P.cur)nextPopup();
else if(!S.opts.hold){

var minMs=P.cur.need||POP_MIN[P.cur.kind]||450;
var shown=now()-P.shownAt;
clearTimeout(P.timer);
P.timer=later(popTimeUp,Math.max(0,minMs-shown));
}
}
function nextPopup(){
var P=S.pop;
clearTimeout(P.wait);


if(P.queue.length&&(stageBusy('popup')||matchPaused())){P.cur=null;P.wait=later(function(){if(!P.cur)nextPopup();},140);return;}
var item=P.queue.shift();
if(!item){P.cur=null;return;}
var el;
try{el=buildPopup(item.kind,item.data);}
catch(e){if(window.console)console.error('[TC.UI] popup '+item.kind,e);nextPopup();return;}
P.cur={kind:item.kind,el:el,ff: !!(item.data&&item.data.ff)};
P.lastDodge=null;
P.shownAt=now();
popupsPlace();
E.popups.appendChild(el);
popupsDodge(true);

toggle(E.mid,'has-pop',item.kind!=='runs'&&item.kind!=='dot');
toggle(E.play,'has-pop',item.kind!=='runs'&&item.kind!=='dot');
if(S.co.cur)endCallout(true);

if(item.kind==='out'&& !ffOn()){P.cur.need=readFor(el);P.cur.at=now();}
stageSync();
if(S.opts.hold||item.data.hold)return;
var dur=isNum(item.data.duration)?item.data.duration:(POP_MS[item.kind]||1300);
if(bigKind(item.kind))dur*=readPace();
if(P.cur.need)dur=Math.max(dur,P.cur.need);
else if(P.queue.length)dur=Math.max(POP_MIN[item.kind]||450,dur*0.6);
P.held=false;
P.timer=later(popTimeUp,dur);
}

function matchPaused(){
try{return!!(TC.Game&&typeof TC.Game.isPaused==='function'&&TC.Game.isPaused());}catch(e){return false;}
}


function popTimeUp(){
var P=S.pop;
if(!P.cur)return;
clearTimeout(P.timer);
if(matchPaused()){P.held=true;P.timer=later(popTimeUp,250);return;}
if(P.held){P.held=false;P.timer=later(exitPopup,Math.max(POP_MIN[P.cur.kind]||450,800));return;}
exitPopup();
}



function popupsPlace(){
if(!E.popups|| !E.mid)return;
var top='';
try{
if(document.body.classList.contains('tb-on')){


var foot=0,els=document.querySelectorAll('#ui-root > .tb .tb-top, #ui-root > .tb .tb-line.is-on, .md .md-hud.is-in:not(.is-under)');
for(var i=0;i<els.length;i++){var r=els[i].getBoundingClientRect();if(r.height>1&&r.bottom>foot)foot=r.bottom;}
var mt=E.mid.getBoundingClientRect().top;
if(foot>mt)top=Math.round(foot-mt+6)+'px';
}else if(S.pop.cur&&(S.pop.cur.kind==='runs'||S.pop.cur.kind==='dot')){



var md=document.querySelector(['.md','.md-hud.is-in:not(.is-under)'].join(' ')),mr=md&&md.getClientRects().length?md.getBoundingClientRect():null;
var mt2=E.mid.getBoundingClientRect().top;
if(mr&&mr.height>1&&mr.bottom>mt2)top=Math.round(mr.bottom-mt2+6)+'px';
}
}catch(e){top='';}
if(E.popups.style.top===top)return;
E.popups.style.transition='none';
E.popups.style.top=top;
void E.popups.offsetWidth;
E.popups.style.transition='';
}







var DODGE={MS:200,STEP:6,FIG_PAD:6,KEEP_PAD:4,EDGE:6};

var DODGE_NEXT={target:1,free_hit:1,noball:1};
var DODGE_KEEP=['.tc-hud .hud-bar','.tc-hud .hud-pause','.hud-cards','.tc-controls .ctl','.tc-controls .ctl-loft','.tc-focus',
'.tc-fieldbtn','.tc-replay','.tc-bc > *','.cui-fire-meter','.cui-fire-tag','.tc-timing .tm-row',
'.tc-callouts .co','.tc-intro .bi-card','.tb.is-open .tb-top','.tb.is-open '+'.tb-line.is-on','.tb.is-open .tb-panel > *',
'.tc-hud .hud-eyetile','.tc-hud .hud-freehit',['.md','.md-hud.is-in:not(.is-under)'].join(' ')];

function dodgeSeen(el){
if(!el||el.hidden|| !el.getClientRects|| !el.getClientRects().length)return null;
var r=el.getBoundingClientRect();
if(r.width<2||r.height<2)return null;
var op=1;
for(var n=el;n&&n.nodeType===1&&n!==document.body;n=n.parentNode){
var cs=window.getComputedStyle(n);
if(cs.display==='none'||(n===el&&cs.visibility==='hidden'))return null;
op*=parseFloat(cs.opacity);
if(!(op>=0.08))return null;
}
return{l:r.left,t:r.top,r:r.right,b:r.bottom};
}
function dodgeHits(x,y,w,h,list,pad){
var n=0;
for(var i=0;i<list.length;i++){
var o=list[i],ix=Math.min(x+w,o.r+pad)-Math.max(x,o.l-pad),iy=Math.min(y+h,o.b+pad)-Math.max(y,o.t-pad);
if(ix>0&&iy>0)n+=ix*iy;
}
return n;
}


function dodgeInk(el){
var u=null,all=el.querySelectorAll('*');
for(var i=0;i<all.length;i++){
var d=all[i],w=d.offsetWidth,h=d.offsetHeight;
if(!(w>1&&h>1))continue;
var x=0,y=0,n=d;
while(n&&n!==el){x+=n.offsetLeft;y+=n.offsetTop;n=n.offsetParent;}
if(n!==el)continue;
var lean=Math.min(8,h*0.11);
if(!u)u={l:x-lean,t:y,r:x+w+lean,b:y+h};
else{u.l=Math.min(u.l,x-lean);u.t=Math.min(u.t,y);u.r=Math.max(u.r,x+w+lean);u.b=Math.max(u.b,y+h);}
}
return u&&u.r-u.l>2&&u.b-u.t>2?u:null;
}

function popupsDodge(first){
var P=S.pop;
clearTimeout(P.dodgeT);
if(!P.cur||P.cur.leaving|| !E.popups|| !E.mid)return;
var el=P.cur.el,kind=P.cur.kind;
P.dodgeT=later(function(){popupsDodge(false);},DODGE.MS);
var figs=[];
try{figs=TC.Game&&typeof TC.Game.coverFigures==='function'?TC.Game.coverFigures():[];}catch(e){figs=[];}



try{
var br=TC.Game&&typeof TC.Game.batterRect==='function'?TC.Game.batterRect():null;
if(br&&br.r-br.l>2&&br.b-br.t>2)figs.push({who:'batter',l:br.l,t:br.t,r:br.r,b:br.b});
}catch(eB){}





if(DODGE_NEXT[kind]){
try{
var bs=TC.Game&&typeof TC.Game.batterRectSettled==='function'?TC.Game.batterRectSettled():null;
if(bs&&bs.r-bs.l>2&&bs.b-bs.t>2)figs.push({who:'batter',l:bs.l,t:bs.t,r:bs.r,b:bs.b});
}catch(eS){}
}
figs=figs.filter(function(f){return f.who==='batter'||kind==='out'||P.cur.ff;});



if(P.cur.ff){
try{
var be=TC.Game&&typeof TC.Game.bowlerEndRect==='function'?TC.Game.bowlerEndRect():null;
if(be&&be.r-be.l>2&&be.b-be.t>2)figs.push({who:'bowler-end',l:be.l,t:be.t,r:be.r,b:be.b});
}catch(eE){}
if(E.ticker)E.ticker.classList.add('is-yield');
}

if(E.ticker&&kind==='out'&& !E.ticker.classList.contains('is-yield')){
var tr=figs.length?dodgeSeen(E.ticker):null;
if(tr&&dodgeHits(tr.l,tr.t,tr.r-tr.l,tr.b-tr.t,figs,0))E.ticker.classList.add('is-yield');
}
var ox=parseFloat(el.style.left)||0,oy=parseFloat(el.style.top)||0;
var pr=E.popups.getBoundingClientRect(),ink=dodgeInk(el);
if(!ink)return;

var x0=pr.left+el.offsetLeft-ox+ink.l,y0=pr.top+el.offsetTop-oy+ink.t,w=ink.r-ink.l,h=ink.b-ink.t;
var cx=x0+ox,cy=y0+oy;
var keep=[];
for(var i=0;i<DODGE_KEEP.length;i++){
var list=document.querySelectorAll(DODGE_KEEP[i]);
for(var k=0;k<list.length;k++){if(el.contains(list[k]))continue;var r=dodgeSeen(list[k]);if(r)keep.push(r);}
}

if(E.ticker&&E.ticker.classList.contains('is-on')&& !E.ticker.classList.contains('is-yield')){var tk=dodgeSeen(E.ticker);if(tk)keep.push(tk);}

if(!dodgeHits(cx,cy,w,h,figs,DODGE.FIG_PAD)&& !dodgeHits(cx,cy,w,h,keep,0))return;

var mr=E.mid.getBoundingClientRect(),W=window.innerWidth||1,H=window.innerHeight||1,hb=E.hud?dodgeSeen(E.hud):null;




if(hb&&E.hEyeTile&&E.hEyeTile.classList.contains('is-on')){
var bb=0,hk=[E.hBar,E.hPause];
for(var q=0;q<hk.length;q++){var kr=hk[q]?dodgeSeen(hk[q]):null;if(kr&&kr.b>bb)bb=kr.b;}
if(bb>0&&bb<hb.b)hb={l:hb.l,t:hb.t,r:hb.r,b:bb};
}
var L=Math.max(mr.left,0)+DODGE.EDGE,T=Math.max(hb?Math.min(mr.top,hb.b):mr.top,0)+DODGE.EDGE,R=Math.min(mr.right,W)-DODGE.EDGE,B=Math.min(mr.bottom,H)-DODGE.EDGE;
var xs=[],ys=[],x,y,best=null,bestCost=Infinity;
for(x=L;x<=Math.max(L,R-w);x+=DODGE.STEP)xs.push(x);
xs.push(Math.max(L,R-w));xs.push(Math.min(Math.max(L,x0),Math.max(L,R-w)));
for(y=T;y<=Math.max(T,B-h);y+=DODGE.STEP)ys.push(y);
ys.push(Math.max(T,B-h));ys.push(Math.min(Math.max(T,y0),Math.max(T,B-h)));
for(var a=0;a<xs.length;a++){
for(var b=0;b<ys.length;b++){
x=xs[a];y=ys[b];
var fh=dodgeHits(x,y,w,h,figs,DODGE.FIG_PAD),kh=dodgeHits(x,y,w,h,keep,DODGE.KEEP_PAD);

var cost=(fh>0?1e9+fh*10:0)+(kh>0?1e7+kh:0)+Math.abs(x-x0)+Math.abs(y-y0)*1.2;
if(cost<bestCost){bestCost=cost;best=[x,y];}
}
}
if(!best)return;




if(tk&&dodgeHits(best[0],best[1],w,h,[tk],0))E.ticker.classList.add('is-yield');
var nx=Math.round(best[0]-x0),ny=Math.round(best[1]-y0);
if(Math.abs(nx-ox)<2&&Math.abs(ny-oy)<2)return;
if(first)el.style.transition='none';
el.style.left=nx+'px';
el.style.top=ny+'px';
el.classList.add('is-dodged');
P.lastDodge={figs:figs,from:[Math.round(cx),Math.round(cy),w,h],to:[Math.round(best[0]),Math.round(best[1])],cost:Math.round(bestCost)};
if(first){void el.offsetWidth;el.style.transition='';}
}



UI.popsReframe=function(){
var P=S.pop;
if(P.cur&& !P.cur.leaving&&DODGE_NEXT[P.cur.kind])popupsDodge(false);
};

UI.popDodge=function(){
var P=S.pop;
return P.cur?{kind:P.cur.kind,dodged:P.cur.el.classList.contains('is-dodged'),left:P.cur.el.style.left||'',top:P.cur.el.style.top||'',last:P.lastDodge||null}:null;
};
function exitPopup(fast){
var P=S.pop;
if(!P.cur)return;
var el=P.cur.el;
el.classList.add('is-out');
if(fast===true)el.classList.add('is-quick');
P.cur.leaving=true;
clearTimeout(P.dodgeT);
stageSync();
clearTimeout(P.exitTimer);
P.exitTimer=later(function(){removeEl(el);P.cur=null;if(E.ticker)E.ticker.classList.remove('is-yield');toggle(E.mid,'has-pop',false);toggle(E.play,'has-pop',false);nextPopup();stageSync();},
reducedMotion()?120:fast===true?190:260);
}
function clearPopups(o){
var P=S.pop;


if(o&&o.keepOut&&outReadLeft()>0){clearTimeout(P.wait);P.queue.length=0;return true;}
clearTimeout(P.timer);clearTimeout(P.exitTimer);clearTimeout(P.wait);clearTimeout(P.dodgeT);
P.held=false;
P.queue.length=0;
if(P.cur)removeEl(P.cur.el);
P.cur=null;
if(E.ticker)E.ticker.classList.remove('is-yield');
toggle(E.mid,'has-pop',false);
toggle(E.play,'has-pop',false);
if(E.popups)E.popups.innerHTML='';
stageSync();
}









var NUM_GRAD={'tcg-lime':['#EEFF9A','.45','#C8F03C','#86B41A'],'tcg-cream':['#FFFCF2','.6','#F4ECD8','#D9CBA6'],
'tcg-red':['#D23446','.55','#B81E2A','#8E1520']};
var numSeq=0;
function numeralSVG(txt,fill,cls){
var g=NUM_GRAD[fill]||NUM_GRAD['tcg-lime'],id='tcn'+(++numSeq);
return'<svg class="pop-num '+(cls||'')+'" viewBox="0 0 170 180" aria-hidden="true" focusable="false">'+
'<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+g[0]+'"/><stop offset="'+g[1]+
'" stop-color="'+g[2]+'"/><stop offset="1" stop-color="'+g[3]+'"/></linearGradient></defs>'+


'<text x="91" y="161" text-anchor="middle" class="pn-shadow">'+txt+'</text>'+
'<text x="85" y="152" text-anchor="middle" class="pn-line">'+txt+'</text>'+
'<text x="85" y="152" text-anchor="middle" class="pn-base" fill="'+g[2]+'">'+txt+'</text>'+
'<text x="85" y="152" text-anchor="middle" class="pn-fill" fill="url(#'+id+') '+g[2]+'">'+txt+'</text>'+
'<text x="85" y="152" text-anchor="middle" class="pn-gloss">'+txt+'</text></svg>';
}









var PLATE_ACC={four:'cream',six:'lime',out:'red',wide:'cream',noball:'cream',free_hit:'cream',dropped:'amber',save:'amber',
fifty:'lime',hundred:'gold',over:'steel',target:'steel',declared:'steel',tied:'steel'};
var TONE_ACC={navy:'steel',red:'red',lime:'lime',cream:'cream',amber:'amber',gold:'gold'};
function plateEl(el,acc,word,fig,lines){
el.classList.add('pop--plate');
el.classList.add('pa--'+acc);
append(el,h('div','pop-plate',null,[h('div','pop-plate-top'+(String(word).length>10?' is-long':''),null,[h('span','pop-plate-word',{text:word}),fig||null])]
.concat(lines||[])));
return el;
}
function buildPopup(kind,d){
var el=h('div','pop pop--'+kind);
if(kind==='six'||kind==='four'){
var six=kind==='six';
var shot=d.shot||d.shotName||'';


var dist=six&& !d.sub&&isNum(d.distance)&&d.distance>0?Math.round(d.distance):0;
var sub=d.sub||upper(shot);



plateEl(el,six?'lime':'cream',d.text||(six?'SIX':'FOUR'),
dist?h('span','pop-plate-dist num',{'aria-label':dist+' metres'},[h('b',null,{text:String(dist)}),h('small',null,{text:'m'})]):null,
sub?h('div','pop-plate-shot',{text:sub}):null);
el.setAttribute('aria-label',six?'Six'+(dist?', '+dist+' metres':''):'Four');
}else if(kind==='runs'){

var r=isNum(d.runs)?d.runs:1;
if(d.live)el.classList.add('is-live');
append(el,[
h('div','pop-num-wrap',{html:numeralSVG(String(r),r>=3?'tcg-lime':'tcg-cream','pop-num--runs')}),
h('div','pop-runs-label',{text:d.text||(r===1?'RUN':'RUNS')})
]);
el.setAttribute('aria-label',r+(r===1?' run':' runs'));
}else if(kind==='dot'){
append(el,h('div','pop-dot',null,[h('span','pop-dot-ball',{'aria-hidden':'true'}),h('span',null,{text:upper(d.text||'DOT BALL')})]));
}else if(kind==='out'){
var how=upper(d.how||'').replace(/_/g,' ');
var byFielder= /CAUGHT|RUN OUT|STUMPED/.test(how);
var who=byFielder?(nameOf(d.fielder)||nameOf(d.bowler)):(nameOf(d.bowler)||nameOf(d.fielder));
var line=d.line||(how?how+(who?' \u2013 '+upper(who):''):'');
var b=d.batter,bn=upper(nameOf(b)),bruns=isNum(d.runs)?d.runs:(b&&isNum(b.runs)?b.runs:null);
var bballs=isNum(d.balls)?d.balls:(b&&isNum(b.balls)?b.balls:null);

plateEl(el,'red',String(d.text||'OUT').replace(/!+$/,''),
bn?h('span','pop-plate-dist pop-plate-who',null,[h('span','ppw-name tc-name',{text:bn}),
bruns!==null?h('span','ppw-score num',{text:keepTogether(bruns+(bballs!==null?' ('+bballs+')':''))}):null]):null,
[line?h('div','pop-plate-shot pop-outline',{text:line}):null,

d.moment?h('div','pop-plate-shot pop-outmoment',{text:upper(d.moment)}):null,
d.why?h('div','pop-plate-shot pop-outwhy',{text:String(d.why)}):null]);

if(TC.DuckCam&&bn&& !(S.lastHud&&S.lastHud.mode==='nets')){try{TC.DuckCam.mark(el.querySelector('.ppw-score'),{name:bn,runs:bruns,balls:bballs,out:true,where:'plate'});}catch(eD){}}
el.setAttribute('aria-label',['Out',bn,line,d.moment,d.why].filter(Boolean).join('. '));
}else{
var B=bannerText(kind,d);
plateEl(el,PLATE_ACC[kind]||TONE_ACC[B.tone]||'steel',B.title,null,B.sub?h('div','pop-plate-shot pb-sub',{text:B.sub}):null);
}
return el;
}
function bannerText(kind,d){
var title=d.title||d.text;
var sub=d.sub;
var tone='navy';
var nm=upper(nameOf(d.batter)||d.name||'');
switch(kind){
case'wide':
title=title||'WIDE';tone='cream';
sub=sub!==undefined?sub:'+'+(isNum(d.runs)&&d.runs>0?d.runs:1)+' EXTRA';
break;
case'noball':
title=title||'NO BALL';tone='red';
sub=sub!==undefined?sub:'+1 · FREE HIT NEXT';
break;
case'free_hit':
title=title||'FREE HIT';tone='lime';
sub=sub!==undefined?sub:"CAN'T BE CAUGHT OR BOWLED. SWING.";
break;
case'save':


title=title||(d.kind==='dive'?'WHAT A STOP':'WHAT A SAVE');tone='amber';
var spot=d.at?upper(d.at).replace(/-/g,'\u2011'):'';
sub=sub!==undefined?sub:[nameOf(d.fielder)?upper(nameOf(d.fielder))+(spot?' AT '+spot:''):spot,d.would===6?'NO SIX':d.would===4?'NO FOUR':'',
isNum(d.runs)?d.runs+(d.runs===1?' RUN':' RUNS'):''].filter(Boolean).join(' · ');
break;
case'tied':

title=title||'MATCH TIED';tone='navy';
sub=sub!==undefined?sub:'';
break;
case'declared':

title=title||'DECLARED';tone='navy';
sub=sub!==undefined?sub:[upper(d.team||''),d.score||''].filter(Boolean).join(' ');
break;
case'dropped':
title=title||'DROPPED';tone='amber';
sub=sub!==undefined?sub:(nameOf(d.fielder)?upper(nameOf(d.fielder))+' PUTS IT DOWN':'A CHANCE GOES DOWN');
break;
case'fifty':
title=title||'FIFTY';tone='lime';
sub=sub!==undefined?sub:[nm,isNum(d.balls)?'50 OFF '+d.balls:''].filter(Boolean).join(' · ');
break;
case'hundred':
title=title||'HUNDRED';tone='gold';
sub=sub!==undefined?sub:[nm,isNum(d.balls)?'100 OFF '+d.balls:''].filter(Boolean).join(' · ');
break;
case'target':
title=title||(d.target!==undefined?'TARGET '+d.target:'TARGET');tone='navy';
sub=sub!==undefined?sub:(isNum(d.balls)?'OFF '+d.balls+' BALLS':(isNum(d.overs)?'OFF '+d.overs+(d.overs===1?' OVER':' OVERS'):''));
break;
case'over':
title=title||(d.over?'END OF OVER '+d.over:'END OF OVER');tone='navy';
if(sub===undefined){
var parts=[];
if(isNum(d.runs))parts.push(d.runs+(d.runs===1?' RUN':' RUNS'));
if(isNum(d.wickets))parts.push(d.wickets+(d.wickets===1?' WICKET':' WICKETS'));
if(d.score)parts.push(String(d.score));
sub=parts.join(' · ');
}
break;
default:
title=title||upper(kind.replace(/_/g,' '));
tone=d.tone||'navy';
}
return{title:upper(title),sub:sub?keepTogether(upper(sub)):'',tone:tone};
}


function keepTogether(s){


return String(s).replace(/(\d) (?=[A-Z(])/g,'$1\u00a0').replace(/\b(OFF|NEEDS?|BY|TO|IN) (?=\d)/g,'$1\u00a0').replace(/ \u00b7 /g,'\u00a0\u00b7 ');
}





var CALLOUT_MS={threads_gap:1650,sweetly_placed:1600,hard_running:1600,eye_level:2300,rhythm:1400};
var EYE_LINES=['','getting a look at it','seeing it nicely now','seeing it like a beach ball'];



var EYE_TEACH='The eye bar fills as you settle in. Timing gets easier.',EYE_TEACH_N=3;
function eyeTaught(){var v=tipsSeen()['hud-eye-n'];return isNum(v)?v:0;}
function eyeTeachMark(){try{var v=tipsSeen();v['hud-eye-n']=(isNum(v['hud-eye-n'])?v['hud-eye-n']:0)+1;window.localStorage.setItem(TIPS_KEY,JSON.stringify(v));}catch(e){}}
function calloutSpec(kind,d){
var n=d.runs!==null&&d.runs!==undefined&&isFinite(Number(d.runs))?Math.round(Number(d.runs)):null;
var c={kind:kind.replace(/[^a-z0-9_-]/gi,'')||'note',tone:'cream',pre:'',text:'',tail:'',post:'',dot:true,sub:'',icon:''};
if(kind==='threads_gap'){c.tone='lime';c.pre=String(n||4);c.text='THREADS THE GAP';}
else if(kind==='sweetly_placed'){n=n||2;c.text='SWEETLY PLACED';c.tail=n+(n===1?' RUN':' RUNS');}
else if(kind==='hard_running'){c.tone='amber';c.text='HARD RUNNING';c.post=String(n||3);}
else if(kind==='eye_level'){
var lv=clamp(Math.floor(isFinite(Number(d.level))?Number(d.level):2),0,3);
c.tone='navy';c.icon='eye';c.text=upper(d.label||EYE_WORDS[lv]);
c.sub=d.line||d.sub||EYE_LINES[lv];
if(eyeTaught()<EYE_TEACH_N){c.sub=EYE_TEACH;c.teach=true;}
if(lv>=3)c.kind+=' co--zone';
}
else if(kind==='rhythm'){
var mult=Number(d.mult);
c.tone='lime';c.text='RHYTHM';c.dot=false;
c.post='×'+(isFinite(mult)&&mult>0?(Math.round(mult*10)/10).toFixed(1):'1.1');
}
else if(!d.text)return null;
if(d.text)c.text=upper(d.text);
if(d.sub&&kind!=='eye_level')c.sub=String(d.sub);
if(d.tone&& /^(lime|cream|amber|navy|red)$/.test(d.tone))c.tone=d.tone;
c.ms=isNum(d.duration)?d.duration:(CALLOUT_MS[kind]||1500);
return c;
}
function buildCallout(c){
var kids=[];
var dot=function(){return c.dot?h('i','co-dot',{text:'·','aria-hidden':'true'}):null;};
if(c.icon)kids.push(h('span','co-ic',{html:ICONS[c.icon]||'','aria-hidden':'true'}));
if(c.pre)kids.push(h('b','co-big num',{text:c.pre}),dot());
kids.push(h('span','co-t',{text:c.text}));
if(c.tail)kids.push(dot(),h('span','co-tail num',{text:c.tail}));
if(c.post)kids.push(dot(),h('b','co-big num',{text:c.post}));
return h('div','co co--'+c.tone+' co-k--'+c.kind,{role:'status'},[
h('div','co-slab',null,h('div','co-in',null,kids)),
c.sub?h('div','co-sub',{text:c.sub}):null
]);
}
function callout(kind,data){
if(!E.callouts)return;
var spec;
try{spec=calloutSpec(String(kind||''),data||{});}catch(e){spec=null;}
if(!spec)return;

if(kind==='test_break')ocAgain();
var C=S.co;
spec.at=now();
C.queue.push(spec);
if(C.queue.length>3)C.queue.shift();
pumpCallouts();
}
function pumpCallouts(){
var C=S.co;
clearTimeout(C.wait);
if(C.cur|| !C.queue.length|| !E.callouts)return;



if(stageBusy('callout')){C.wait=later(pumpCallouts,120);return;}



var gs=gameState();
if(gs==='RUNUP'||gs==='DELIVERY'){C.wait=later(pumpCallouts,150);return;}


while(C.queue.length&&OC_STALE[String(C.queue[0].kind).split(' ')[0]]&&now()-(C.queue[0].at||0)>OC.CO_STALE)C.queue.shift();
if(!C.queue.length){
pendPlay();
return;
}
var spec=C.queue.shift();
var el;







var keepLine=spec.kind!=='test_break'&&spec.kind!=='team_change'&&tickLeft()>600;
if(keepLine&&spec.sub&& !spec.teach)spec.sub='';
if(spec.teach){eyeTeachMark();spec.ms=Math.max(spec.ms,3600);}
try{el=buildCallout(spec);}catch(e){if(window.console)console.error('[TC.UI] callout',e);return;}

var minMs=spec.teach?3200:spec.sub?OC.CO_MIN_SUB:OC.CO_MIN;
C.cur={el:el,spec:spec,at:now(),min:minMs};
if(S.cardsOpen&&S.cardsWhy==='tap')hideCards();
if(STG.l3Cur&&STG.ext.lower)l3Off();


if(!keepLine){
var qn=S.tickNext,qg=S.tickNextGun;

if(!qn&&spec.kind==='team_change'&&tickLeft()>600)qn=S.tickText;
tickOff();
if(qn&&spec.sub)S.tickPend={text:qn,at:now(),gun:qg||''};
else if(qn)tickShow(qn,qg||'');
}
E.callouts.appendChild(el);
coFit(el);
stageSync();
sfxAlt('callout',null,{volume:0.6});
if(S.opts.hold)return;
C.timer=later(function(){endCallout(false);},C.queue.length?Math.max(minMs,spec.ms*0.8):Math.max(minMs,spec.ms));
}



function coFit(el){
var slab=el&&el.querySelector('.co-slab'),inn=slab&&slab.querySelector('.co-in');
if(!inn)return;
var over=function(){return inn.scrollWidth>slab.clientWidth+1;};
if(!over())return;
el.classList.add('co-fit-1');
if(over()&&el.querySelector('.co-tail'))el.classList.add('co-fit-2');
}
function endCallout(hard){
var C=S.co;
clearTimeout(C.timer);
if(!C.cur)return;
var el=C.cur.el;
C.cur=null;
if(hard||reducedMotion())removeEl(el);
else{el.classList.add('is-out');later(function(){removeEl(el);},220);}
C.wait=later(pumpCallouts,hard?60:200);
stageSync();

if(S.oc.pend&& !C.queue.length){clearTimeout(S.oc.tryT);S.oc.tryT=later(ocTry,hard?60:240);}

if(!C.queue.length)pendPlay();
}

function pendPlay(){
var pend=S.tickPend;
if(!pend||S.ballLive)return;
S.tickPend=null;
if(now()-pend.at>=TK.STALE)return;
S.gunArm=pend.gun?{t:pend.gun,at:now()}:null;
commentary(pend.text,pend.ball?{ball:true}:null);
}
function dropCallouts(hard){
var C=S.co;
C.queue.length=0;
clearTimeout(C.wait);
endCallout(hard);
clearTimeout(C.wait);
}


function setReplay(on){
if(!E.replay)return;
on= !!on&&S.screen==='none'&&S.hudVisible;
if(on=== !E.replay.hidden)return;
E.replay.hidden= !on;
toggle(E.mid,'has-replay',on);
if(E.play)toggle(E.play,'has-replay',on);
if(on){restartAnim(E.replay,'is-in');clearOfMoved(E.replay);}
if(on&&E.ticker&&E.ticker.classList.contains('is-on'))tickLong();
}






var wwSeq=0;


function wwKey(en,word){return langOn()?String(TC.Lang.t(word)):en;}
function wagonWheel(shots,opts){
opts=opts||{};
var list=Array.isArray(shots)?shots:[];
var id='tcww'+(++wwSeq);
var cx=100,cy=100,R=90,ox=cx,oy=cy+11;
var legend=opts.legend!==false;
var H=legend?236:200;
var reg={leg:0,v:0,off:0},fours=0,sixes=0,lines=[],lines1=[],lines4=[],lines6=[],dots=[];



var nL=0,nR=0;
list.forEach(function(s){if(s&&s.hand==='L')nL++;else if(s)nR++;});
var hand=opts.hand==='L'||opts.hand==='R'?opts.hand:(nL&& !nR?'L':'R');
var mixed= !opts.hand&&nL>0&&nR>0;
var ext=function(a){

var dx=Math.sin(a),dy= -Math.cos(a),px=ox-cx,py=oy-cy;
var b=px*dx+py*dy,c=px*px+py*py-R*R;
return-b+Math.sqrt(Math.max(0,b*b-c));
};
list.forEach(function(s){
if(!s)return;
var runs=Math.round(Number(s.runs));
var deg=Number(s.angleDeg);
if(!isFinite(runs)||runs<=0|| !isFinite(deg))return;
deg=((deg+180)%360+360)%360-180;
var a=((mixed?s.hand==='L':hand==='L')? -deg:deg)*Math.PI/180;
var d=Number(s.dist);
d=clamp(isFinite(d)?d:(runs>=4?1:0.5),0.04,runs===6?1.06:1);
var len=ext(a)*d;
var x=ox+Math.sin(a)*len,y=oy-Math.cos(a)*len;
var cls=runs>=6?'ww-six':runs===4?'ww-four':'ww-run';
if(runs>=6)sixes++;else if(runs===4)fours++;
if(deg< -22.5)reg.leg+=runs;else if(deg>22.5)reg.off+=runs;else reg.v+=runs;
var p='M'+ox+' '+oy+'L'+x.toFixed(1)+' '+y.toFixed(1);



if(runs>=6){lines6.push('<path class="ww-case" d="'+p+'"/>');lines6.push('<path class="ww-line '+cls+'" d="'+p+'"/>');}
else if(runs===4)lines4.push('<path class="ww-line '+cls+'" d="'+p+'"/>');
else lines1.push('<path class="ww-line '+cls+'" d="'+p+'"/>');
if(runs>=4)dots.push('<circle class="ww-end '+cls+'" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(runs>=6?3.7:2.7)+'"/>');
});
lines=lines1.concat(lines4,lines6);
var total=reg.leg+reg.v+reg.off;
var title=opts.title||('Wagon wheel: '+reg.leg+' leg side, '+reg.v+' straight, '+reg.off+' off side');
var side=function(x,word,anchor){
var rx=anchor==='end'?x-22:x;
return'<rect x="'+(rx-2)+'" y="'+(cy-6)+'" width="26" height="14" rx="4" class="ww-sidebg"/>'+
'<text x="'+x+'" y="'+(cy+4.5)+'" class="ww-side" text-anchor="'+anchor+'">'+word+'</text>';
};
var svg='<svg class="ww '+(opts.className||'')+'" viewBox="0 0 200 '+H+'" role="img" aria-label="'+title.replace(/"/g,'')+'" focusable="false">'+
'<defs><pattern id="'+id+'p" width="20" height="200" patternUnits="userSpaceOnUse"><rect width="10" height="200" fill="#357F3A"/><rect x="10" width="10" height="200" fill="#2E7534"/></pattern>'+
'<radialGradient id="'+id+'g" cx="50%" cy="50%" r="50%"><stop offset="0.55" stop-color="#0B1733" stop-opacity="0"/><stop offset="1" stop-color="#0B1733" stop-opacity="0.35"/></radialGradient></defs>'+
'<circle cx="'+cx+'" cy="'+cy+'" r="'+(R+5)+'" class="ww-ground"/>'+
'<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="url(#'+id+'p)"/>'+
'<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="url(#'+id+'g)"/>'+
'<circle cx="'+cx+'" cy="'+cy+'" r="'+(R*0.44).toFixed(1)+'" class="ww-inner"/>'+
'<rect x="'+(cx-3.5)+'" y="'+(cy-13)+'" width="7" height="26" rx="1" class="ww-pitch"/>'+
lines.join('')+

(mixed?'':side(cx-R+13,hand==='L'?'OFF':'LEG','start')+side(cx+R-13,hand==='L'?'LEG':'OFF','end'))+
dots.join('')+
'<circle cx="'+ox+'" cy="'+oy+'" r="2.6" class="ww-bat"/>'+
'<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" class="ww-rope"/>'+

'<g class="ww-key"><circle cx="8" cy="9" r="3.7" class="ww-end ww-six"/><text x="15" y="12" class="ww-kt">'+wwKey('6s','SIXES')+'</text>'+
'<circle cx="8" cy="21" r="2.7" class="ww-end ww-four"/><text x="15" y="24" class="ww-kt">'+wwKey('4s','FOURS')+'</text>'+
'<path d="M163 10.5h10" class="ww-line ww-run ww-keyrun"/><text x="178" y="12" class="ww-kt">1-3</text></g>';
if(legend){
var col=function(x,k,v){
return'<text x="'+x+'" y="212" text-anchor="middle" class="ww-lk">'+k+'</text><text x="'+x+'" y="230" text-anchor="middle" class="ww-lv">'+v+'</text>';
};
svg+=col(34,'LEG',reg.leg)+col(82,'STRAIGHT',reg.v)+col(130,'OFF',reg.off)+
'<text x="178" y="212" text-anchor="middle" class="ww-lk"><tspan class="ww-k4">'+wwKey('4s','FOURS')+'</tspan> · <tspan class="ww-k6">'+wwKey('6s','SIXES')+'</tspan></text>'+
'<text x="178" y="230" text-anchor="middle" class="ww-lv"><tspan class="ww-k4">'+fours+'</tspan> · <tspan class="ww-k6">'+sixes+'</tspan></text>';
}
svg+='</svg>';
var wrap=document.createElement('div');
wrap.innerHTML=svg;
var el=wrap.firstChild;
el.__total=total;
return el;
}

function wagonBlock(shots,cls){
if(!Array.isArray(shots)|| !shots.length)return null;
return h('section','ww-block '+(cls||''),null,[h('h3','sec-label ww-head',{text:'WAGON WHEEL'}),wagonWheel(shots)]);
}


function btn(cls,content,onActivate,opts){
opts=opts||{};
var el=h('button','btn '+cls,{type:'button','aria-label':opts.label||null},content);
el.addEventListener('click',function(ev){
if(el.disabled)return;
sfx(opts.back?'ui_back':'ui_tap');
onActivate(ev,el);
});
return el;
}



function afterPaint(ev,key,fn){
if(!(ev&&ev.isTrusted&&ev.detail>0)|| !window.requestAnimationFrame){fn();return;}

if(S.pressShown&&ev.currentTarget&&S.pressShown===ev.currentTarget){S.pressShown=null;fn();return;}
if(S.soonKey===key)return;
S.soonKey=key;
raf(function(){setTimeout(function(){S.soonKey=null;fn();},0);});
}


function confirmBtn(cls,content,confirmText,onConfirm,ms,onArm){
var armed=false,t=0;
var label=h('span','btn-label',{text:content});
var arm=function(on){if(typeof onArm==='function'){try{onArm(on);}catch(e){}}};
var el=btn(cls,label,function(){
if(armed){armed=false;clearTimeout(t);el.classList.remove('is-armed');setText(label,content);arm(false);onConfirm();return;}
armed=true;
el.classList.add('is-armed');
setText(label,confirmText);
arm(true);
t=later(function(){armed=false;el.classList.remove('is-armed');setText(label,content);arm(false);},ms||3200);
});
el.setAttribute('data-confirm','');
return el;
}


function holdBtn(cls,content,onDone,opts){
var el=btn(cls,h('span','btn-label',{text:content}),function(){},opts);
hold(el,{onDone:function(){onDone();}});
return el;
}



function pauseHold(cls,content,onDone){
var el=btn(cls+' pause-hold',[h('span','btn-label',{text:content}),h('small','pause-hold-sub',{text:'PRESS AND HOLD','aria-hidden':'true'})],function(){});
hold(el,{onDone:function(){onDone();},tag:false});
return el;
}
function panelHeader(title,onBack){
var head=h('div','panel-head');
if(onBack)head.appendChild(btn('btn-icon panel-back',icon('back'),onBack,{label:'Back',back:true}));
head.appendChild(h('h2','panel-title',{text:title}));
return head;
}

function remoteOn(key){var R=TC.Remote;return!(R&&typeof R.on==='function')||R.on(key);}
function section(label,kids,cls){
return h('section','sec '+(cls||''),null,[h('h3','sec-label',{text:label})].concat(kids));
}

function segmented(items,value,onChange,ariaLabel,cls,asTabs){

var group=h('div','seg'+(cls?' '+cls:''),{role:asTabs?'tablist':'radiogroup','aria-label':ariaLabel||null});
var els=[];
var ind=null;
function select(id,focus){
value=id;
var cur=null;
els.forEach(function(b){
var on=b.getAttribute('data-id')===String(id);
toggle(b,'is-on',on);
b.setAttribute(asTabs?'aria-selected':'aria-checked',on?'true':'false');
b.setAttribute('tabindex',on?'0':'-1');
if(on)cur=b;
if(on&&focus)b.focus();
});
if(ind)ind.update(cur);
}
items.forEach(function(it,i){
var b=h('button','seg-btn',{type:'button',role:asTabs?'tab':'radio','data-id':String(it.id)},it.label);
b.addEventListener('click',function(){
if(String(value)===String(it.id))return;
sfx('ui_tap');select(it.id);onChange(it.id);
});
b.addEventListener('keydown',function(ev){
var dir=ev.key==='ArrowRight'||ev.key==='ArrowDown'?1:ev.key==='ArrowLeft'||ev.key==='ArrowUp'? -1:0;
if(!dir)return;
ev.preventDefault();ev.stopPropagation();
var n=items[(i+dir+items.length)%items.length];
sfx('ui_tap');select(n.id,true);onChange(n.id);
});
els.push(b);
group.appendChild(b);
});
select(value);
ind=indicator(group);
group.setValue=function(v){select(v);};
return group;
}
function switchBtn(on,label,onChange){
var el=h('button','switch',{type:'button',role:'switch','aria-checked':on?'true':'false','aria-label':label},[
h('span','switch-track',null,h('span','switch-thumb')),
h('span','switch-txt',{text:on?'ON':'OFF'})
]);
el.addEventListener('click',function(){
on= !on;
sfxAlt('ui_toggle','ui_tap');
el.setAttribute('aria-checked',on?'true':'false');
setText(el.lastChild,on?'ON':'OFF');
onChange(on);
});
return el;
}








var ROW_SEL='.set-row, .pst-set-row';
var ROW_CTL='.switch, .set-go, .set-errexp, [data-confirm]';
var ROW_OWN='button, a[href], input, select, textarea, label, output, [role="switch"], [role="radio"], [role="slider"], [role="button"], [tabindex]';
var ROW_SLOP=10,ROW_HOLD=650;
var RT={row:null,ctl:null,x:0,y:0,t:0,id:null,ok:false,upAt:0,off:0};

function rowTarget(t){
if(!t||t.nodeType!==1|| !t.closest)return null;
var row=t.closest(ROW_SEL);
if(!row)return null;

for(var n=t;n&&n!==row;n=n.parentElement)if(n.matches&&n.matches(ROW_OWN))return null;
var ctl=null;
for(var i=row.children.length-1;i>=0&& !ctl;i--){var c=row.children[i];if(c.matches&&c.matches(ROW_CTL))ctl=c;}
if(!ctl||ctl.disabled||ctl.getAttribute('aria-disabled')==='true'||ctl.closest('.is-muted, [hidden], [inert]'))return null;
return{row:row,ctl:ctl};
}
function rowRelease(){
var r=RT.row;
RT.row=null;
if(!r)return;
clearTimeout(RT.off);

RT.off=later(function(){toggle(r,'is-pressed',false);},110);
}
function rowTapInit(){
if(RT.on||typeof document==='undefined')return;
RT.on=true;
var pass={passive:true};
document.addEventListener('pointerdown',function(ev){
RT.ok=false;
if(ev.button!==undefined&&ev.button>0)return;
var r=rowTarget(ev.target);
if(!r)return;
if(RT.row&&RT.row!==r.row)toggle(RT.row,'is-pressed',false);
clearTimeout(RT.off);
RT.row=r.row;RT.ctl=r.ctl;RT.x=ev.clientX;RT.y=ev.clientY;RT.t=now();RT.id=ev.pointerId;
toggle(r.row,'is-pressed',true);
},pass);
document.addEventListener('pointermove',function(ev){
if(!RT.row||ev.pointerId!==RT.id)return;
if(Math.abs(ev.clientX-RT.x)>ROW_SLOP||Math.abs(ev.clientY-RT.y)>ROW_SLOP){RT.ok=false;toggle(RT.row,'is-pressed',false);RT.row=null;}
},pass);
document.addEventListener('pointerup',function(ev){
if(!RT.row||ev.pointerId!==RT.id)return;
RT.ok=Math.abs(ev.clientX-RT.x)<=ROW_SLOP&&Math.abs(ev.clientY-RT.y)<=ROW_SLOP&&now()-RT.t<=ROW_HOLD;
RT.upAt=now();
RT.okRow=RT.row;
rowRelease();
},pass);
document.addEventListener('pointercancel',function(){RT.ok=false;if(RT.row){toggle(RT.row,'is-pressed',false);RT.row=null;}},pass);
document.addEventListener('click',function(ev){
if(!RT.ok)return;
RT.ok=false;
var r=rowTarget(ev.target);
if(!r||r.row!==RT.okRow||r.ctl!==RT.ctl||now()-RT.upAt>800)return;
if(r.ctl.hasAttribute('data-confirm')&&r.ctl.classList.contains('is-armed'))return;
r.ctl.click();
},true);
}






var LOGO_GLYPHS=[
{d:'M0 0H124V38H83V150H41V38H0Z',x:0,w:124,r: -3,dy: -1},
{d:'M64 0C110 0 128 30 128 75C128 120 110 150 64 150C18 150 0 120 0 75C0 30 18 0 64 0ZM64 38C51 38 43 51 43 75C43 99 51 112 64 112C77 112 85 99 85 75C85 51 77 38 64 38Z',x:137,w:128,r:2,dy:5},
{d:'M0 0H44L82 70V0H124V150H80L42 80V150H0Z',x:279,w:124,r: -2,dy: -3},
{d:'M0 0H42V56L77 0H126L79 72L129 150H78L42 94V150H0Z',x:416,w:129,r:3,dy:3},
{d:'M1 0H47L40 101H8ZM24 111C36 111 44 119 44 131C44 143 36 151 24 151C12 151 4 143 4 131C4 119 12 111 24 111Z',x:557,w:48,r:9,dy: -6}
];
var LOGO_W=605;


function logoDefs(){

var txt='<text x="0" y="54" text-anchor="middle" font-family="\'Lilita One\',\'Arial Black\',Impact,sans-serif" font-size="146" letter-spacing="4">CREASE</text>';
var g='<g id="tcl-word">'+txt,clip='<clipPath id="tcl-clip">'+txt;
return g+'</g>'+clip+'</clipPath>'+
'<linearGradient id="tcl-face" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2FFA8"/><stop offset=".38" stop-color="#D4F74A"/><stop offset=".72" stop-color="#BDE82E"/><stop offset="1" stop-color="#95C81C"/></linearGradient>'+
'<linearGradient id="tcl-gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".75"/><stop offset=".7" stop-color="#FFFFFF" stop-opacity=".12"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>'+
'<linearGradient id="tcl-shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity=".85"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>'+
'<linearGradient id="tcl-rib" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E4424F"/><stop offset=".5" stop-color="#C4232F"/><stop offset="1" stop-color="#951622"/></linearGradient>'+
'<filter id="tcl-soft" x="-10%" y="-20%" width="120%" height="150%"><feGaussianBlur stdDeviation="7"/></filter>';
}
var LOGO_T='translate(340 118) rotate(-5) skewX(-7)';

function logoSVG(cls,opts){
opts=opts||{};
var svg='<svg class="logo mdc-logo '+(cls||'')+'" viewBox="0 0 680 280" role="img" aria-label="Matchday Cricket" focusable="false">'+
'<defs>'+
'<linearGradient id="mdc-teal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7AF7EC"/><stop offset="1" stop-color="#2CE0D4"/></linearGradient>'+
'<linearGradient id="mdc-orange" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FF8142"/><stop offset="1" stop-color="#F25C19"/></linearGradient>'+
'</defs>'+
'<g transform="translate(340 132) skewX(-8)">'+
'<text x="0" y="-12" text-anchor="middle" font-family="Barlow Condensed, Impact, Arial Black, sans-serif" font-weight="900" font-style="italic" font-size="122" letter-spacing="4" fill="#FFFFFF" stroke="#08121E" stroke-width="10" paint-order="stroke">MATCHDAY</text>'+
'<rect x="-250" y="6" width="500" height="8" rx="4" fill="url(#mdc-orange)"/>'+
'<text x="0" y="96" text-anchor="middle" font-family="Barlow Condensed, Impact, Arial Black, sans-serif" font-weight="900" font-style="italic" font-size="94" letter-spacing="14" fill="url(#mdc-teal)" stroke="#08121E" stroke-width="8" paint-order="stroke">CRICKET</text>'+
'</g></svg>';
return svg;
}


function buildLoading(d){
E.ldText=h('div','ld-text rc-ld-text');
E.ldFill=h('span','ld-fill rc-ld-fill');
E.ldBar=h('div','ld-bar rc-ld-bar',{role:'progressbar','aria-valuemin':'0','aria-valuemax':'100'},E.ldFill);
var el=h('div','rc-ld-screen',{role:'dialog','aria-label':'Loading Matchday Cricket'},[
h('img','rc-ld-bg',{src:'./src/assets/images/rc_loading_splash_1797706930027.jpg',alt:'','aria-hidden':'true'}),
h('div','rc-ld-scrim',{'aria-hidden':'true'}),
h('div','rc-ld-content',null,[
h('div','rc-ld-brand-wrap mdc-ld-lockup',null,[
h('img','rc-ld-badge',{src:'./src/assets/images/matchday_cricket_icon_1798579510810.jpg',alt:'Matchday Cricket emblem',width:'112',height:'112'}),
h('div','rc-ld-wordmark',null,[
h('span','rc-ld-w1',{text:'MATCHDAY'}),
h('span','rc-ld-bar-accent',{'aria-hidden':'true'}),
h('span','rc-ld-w2',{text:'CRICKET'})
]),
h('div','rc-ld-tag',{text:d&&d.cut?'NEXT INNINGS':'PLAY EVERY BALL'})
])
]),
h('div','rc-ld-foot',null,[
E.ldBar,
E.ldText
])
]);


if(d&&d.cut){el.classList.add('is-cut');el.setAttribute('aria-label','Next innings');}
updateLoading(d);
clearInterval(S.loadingTick);
var li=Math.floor(Math.random()*LOADING_LINES.length);
S.loadingTick=setInterval(function(){
if(S.screen!=='loading'){clearInterval(S.loadingTick);return;}
if(E.ldText&&E.ldText.getAttribute('data-auto')==='1'){li=(li+1)%LOADING_LINES.length;setText(E.ldText,LOADING_LINES[li]+'\u2026');}
},1400);
return el;
}
function updateLoading(d){
d=d||{};
if(!E.ldText)return;
var p=isNum(d.progress)?clamp(d.progress,0,1):null;
toggle(E.ldBar,'is-indeterminate',p===null);
if(p!==null){E.ldFill.style.transform='scaleX('+p.toFixed(3)+')';E.ldBar.setAttribute('aria-valuenow',String(Math.round(p*100)));}
if(d.text){setText(E.ldText,d.text);E.ldText.setAttribute('data-auto','0');}
else if(!E.ldText.textContent){setText(E.ldText,LOADING_LINES[0]+'\u2026');E.ldText.setAttribute('data-auto','1');}
}




function careerTeaser(){
var t=null;
try{if(TC.CareerUI&&typeof TC.CareerUI.teaser==='function')t=TC.CareerUI.teaser();}catch(e){t=null;}
if(t&&typeof t==='object')return t;
var line=S.career&&S.career.line?String(S.career.line):'';
var m= /LV\s*(\d+)/i.exec(line);
return m?{has:true,level:Number(m[1]),name:line.replace(/^LV\s*\d+\s*·?\s*/i,'')||'Your cricketer',frac:0}:{has:false,note:line};
}
function heroRing(t){
var R=27,C=2*Math.PI*R,f=clamp(isNum(t.frac)?t.frac:0,0,1);
var el=h('span','tt-ring',{'aria-hidden':'true',html:
'<svg viewBox="0 0 64 64" focusable="false"><circle cx="32" cy="32" r="'+R+'" class="tt-ring-bg"/>'+
'<circle cx="32" cy="32" r="'+R+'" class="tt-ring-fg" stroke-dasharray="'+C.toFixed(2)+'" stroke-dashoffset="'+(C*(1-f)).toFixed(2)+'" transform="rotate(-90 32 32)"/></svg>'});
var face=t.portrait&&t.portrait.nodeType===1?t.portrait:h('img','tt-hero-face',{alt:'',src:faceSVG(t.name||'you',{bg:'#1E3563'})});
face.className='tt-hero-face';
el.appendChild(face);
el.appendChild(h('span','tt-ring-lv num',{text:String(t.level||1)}));
return el;
}

function proTeaser(){
var t=null;
try{if(TC.ProFlow&&typeof TC.ProFlow.teaser==='function')t=TC.ProFlow.teaser();}catch(e){t=null;}
return t&&typeof t==='object'?t:{has:false};
}

function proHero(t0,card){
var t=t0||proTeaser();
var badges=h('span','tt-badges');
var info;
if(t.has){
if(t.live)badges.appendChild(h('span','tt-badge tt-badge--gift',null,[icon('play'),h('span',null,{text:'IN PLAY'})]));
else if(t.points>0)badges.appendChild(h('span','tt-badge tt-badge--new',null,[icon('up'),h('b','num',{text:String(t.points)}),h('span',null,{text:' SKILL '+(t.points===1?'PT':'PTS')})]));
else if(t.unread>0)badges.appendChild(h('span','tt-badge tt-badge--claim',null,[icon('list'),h('b','num',{text:String(t.unread)}),h('span',null,{text:' NEWS'})]));
var nextTxt=t.next?upper(t.next):t.seasonOver?'SEASON '+(t.season||1)+' DONE · OFFERS WAITING':'';


nextTxt=nextTxt.replace(/ · /g,'\u00a0· ').replace(/(^|\s)V /g,'$1V\u00a0');




var fmt=t.format?upper(t.format):'';
var kick= !t.next?'':fmt&&nextTxt.indexOf(fmt)<0?fmt:'NEXT';
info=h('span','tt-hero-card',null,[
heroRing({frac:t.frac,level:t.ovr,portrait:t.portrait,name:t.name}),
h('span','tt-hero-txt',null,[

h('span','tt-hero-name tc-name',{text:upper(t.name||'Your pro'),style:{'--n':String(Math.max(8,String(t.name||'Your pro').length))}}),
nextTxt?h('span','tt-hero-next',null,[
h('span','tt-hero-next-t',null,[kick?h('small',null,{text:kick+' '}):null,h('span',null,{text:nextTxt})])
]):null,
saveTag()
]),
badges
]);
}else if(t.locked){



info=h('span','tt-hero-card tt-hero-card--new tt-hero-card--locked',null,[
h('span','tt-ring tt-ring--new tt-ring--locked',{'aria-hidden':'true'},h('span','tt-ring-lock',{html:ICONS.lock})),
h('span','tt-hero-txt',null,[
h('span','tt-hero-name',{text:'YOUR CAREER IS SAFE'}),
h('span','tt-hero-sub',{text:'Locked for now. Close the game and open it again to load your saves.'})
])
]);
}else{
badges.appendChild(h('span','tt-badge tt-badge--new',null,[icon('star'),h('span',null,{text:'NEW'})]));
info=h('span','tt-hero-card tt-hero-card--new',null,[
h('span','tt-ring tt-ring--new',{'aria-hidden':'true'},h('span','tt-ring-q',{text:'?'})),
h('span','tt-hero-txt',null,[
h('span','tt-hero-name',{text:'CREATE YOUR PRO'})
]),
badges
]);
}



var goT=card?'PRO CAREER':t.has?'CONTINUE':t.locked?'PRO CAREER':'START PRO CAREER';
var go=h('span','tt-hero-go',null,[

h('span','tt-hero-go-t',{text:goT,style:{'--n':String(goT.length)}}),
h('span','tt-hero-go-ic',{html:ICONS.play})
]);
var label=t.has?(card?'Pro Career: ':'Continue your Pro Career: ')+(t.name||'')+', overall '+(t.ovr||0)+
[t.roleName||t.role,t.nation].filter(Boolean).map(function(x){return', '+x;}).join('')+(t.season?', season '+t.season:'')+(t.next?'. Next: '+t.next:'')
:t.locked?'Pro Career is locked this session':'Start Pro Career: create your player';
var el=btn('tt-hero tt-hero--pro'+(t.has||t.locked?'':' tt-hero--new')+(t.locked?' tt-hero--locked':'')+(card?' tt-hero--card':''),[info,go],function(){call('onPro');},{label:label});
if(!card)el.setAttribute('data-primary','');
return el;
}










var CONT_MODES={quick:'QUICK MATCH'};
function continuePick(c){
c=c||{};


if(c.mgrLive&& !(c.mgr&&c.mgr.locked)&& !(c.resume&&c.resume.mode&&Number(c.resume.savedAt||0)>=Number(c.mgrLive.at||0))){
return{kind:'mgrLive',sub:'MANAGER · MATCH IN PLAY',label:'manager career, the match in play'};
}
if(c.resume&&c.resume.mode){
var rt={pro:'PRO CAREER',tour:'CAP TOUR',quick:'PLAY NOW'}[c.resume.mode]||'PLAY NOW';
return{kind:'resume',mode:c.resume.mode,sub:rt+' · MATCH IN PLAY',label:rt.toLowerCase()+', the match in play'};
}
if(c.pnp)return{kind:'pnp',sub:'PASS & PLAY · GAME IN PLAY',label:'pass and play, the game in play'};
var best=null,at= -1;
var take=function(k,o){var t=Math.max(0,Number(o.at)||0);if(t>at){at=t;best=k;}};
if(c.pro&& !c.pro.locked)take('pro',c.pro);
if(c.mgr&& !c.mgr.locked)take('mgr',c.mgr);
if(c.modes&&c.modes.id)take('modes',c.modes);
if(best==='pro')return{kind:'pro',sub:'PRO CAREER'+(c.pro.season?' · SEASON '+c.pro.season:''),label:'your Pro Career'+(c.pro.season?', season '+c.pro.season:'')};
if(best==='mgr')return{kind:'mgr',sub:'MANAGER CAREER'+(c.mgr.season?' · SEASON '+c.mgr.season:''),label:'your Manager Career'+(c.mgr.season?', season '+c.mgr.season:'')};
if(best==='modes'){
var nm=upper(CONT_MODES[c.modes.id]||c.modes.name||'PLAY NOW');
return{kind:'modes',id:c.modes.id,sub:nm==='PLAY NOW'?nm:'PLAY NOW · '+nm,label:'Play Now, '+nm.toLowerCase()};
}
return null;
}

function continueCtx(pt){
var c={resume:null,pnp:null,pro:null,mgr:null,modes:null,mgrLive:null};
try{var G=TC.Game;c.resume=G&&typeof G.resumeInfo==='function'?G.resumeInfo():null;}catch(e){c.resume=null;}
try{var MD=TC.Modes;c.pnp=MD&&typeof MD.pnpSaved==='function'&&typeof MD.pnpResume==='function'?MD.pnpSaved():null;}catch(e1){c.pnp=null;}
try{
var t=pt||proTeaser(),p=t&&t.has&&TC.ProFlow&&typeof TC.ProFlow.player==='function'?TC.ProFlow.player():null;
if(t&&t.has)c.pro={season:t.season||(p&&p.season)||null,at:p&&p.savedAt||0,locked: !!t.locked};
}catch(e2){c.pro=null;}
try{
var Mg=TC.Manager,MF=TC.ManagerFlow,mt=MF&&typeof MF.teaser==='function'?MF.teaser():null;
if(mt&&mt.has){
var at=typeof mt.at==='number'?mt.at:0;
if(typeof mt.at!=='number'&&Mg&&typeof Mg.slots==='function'){
var act=null,any=null;
Mg.slots().forEach(function(s){if(s&&s.card){if(s.active)act=s;if(!any)any=s;}});
var sl=act||any;
at=sl&&sl.card?sl.card.savedAt||0:0;
}
c.mgr={season:mt.season||null,at:at,locked: !!(mt.locked||mt.savesLocked)};

var lv=MF&&typeof MF.liveMatch==='function'?MF.liveMatch():null;
if(lv){c.mgrLive={at:Number(lv.at)||0,line:lv.line||''};c.mgr.at=Math.max(c.mgr.at,c.mgrLive.at);}
}
}catch(e3){c.mgr=null;}
try{
var M2=TC.Modes,l=TC.ModesUI&&M2&&typeof M2.lastSetup==='function'?M2.lastSetup():null;
if(l&&l.id){var st=typeof M2.store==='function'?M2.store():null;c.modes={id:l.id,name:l.name,at:st&&st.last?st.last.at||0:0};}
}catch(e4){c.modes=null;}
return c;
}


function saveTag(){
var ss=null;
try{ss=TC.PlayGames&&typeof TC.PlayGames.saveStatus==='function'?TC.PlayGames.saveStatus():null;}catch(e){ss=null;}
if(!ss|| !ss.tag)return null;


if(ss.kind==='saved'||ss.kind==='waiting')return null;
return h('span','tt-hero-save tt-hero-save--'+ss.kind,{'data-save':ss.kind},[
h('span','tt-hero-save-ic',{'aria-hidden':'true',html:ICONS.info}),
h('span','tt-hero-save-t',{text:ss.text||ss.tag})
]);
}

function continueGo(k0){
var k=continuePick(continueCtx())||k0;
if(!k)return;
try{
if(k.kind==='resume'){if(!(TC.Game.resumeNow&&TC.Game.resumeNow()))refreshContinue();return;}
if(k.kind==='pnp'){TC.Modes.pnpResume();return;}
if(k.kind==='pro'){call('onPro');return;}
if(k.kind==='mgr'){TC.ManagerFlow.open();return;}
if(k.kind==='mgrLive'){if(typeof TC.ManagerFlow.resumeLive==='function')TC.ManagerFlow.resumeLive();else TC.ManagerFlow.open();return;}
var MD=TC.Modes,MU=TC.ModesUI;
if(k.id==='quick'){MD.start('quick');return;}
if(k.id==='worldcup'&&MD.cupInProgress&&MD.cupInProgress()){MD.cupResume();return;}

if(k.id==='qmatch'&&TC.QPMatch&&typeof TC.QPMatch.saved==='function'&&TC.QPMatch.saved()&&TC.QPMatch.resume())return;
if(k.id!=='scenario'&&MU.openSetup&&MU.openSetup(k.id))return;
MU.openHub('title');
}catch(e){if(window.console)console.error('[TC.UI] continue',e);}
}
function continueBtn(k){
var el=btn('tt-cont',[
h('span','tt-cont-txt',null,[h('span','tt-cont-t',{text:'CONTINUE'}),h('span','tt-cont-sub',{text:k.sub.replace(/ · /g,'\u00a0· ')})]),
h('span','tt-hero-go-ic tt-cont-ic',{html:ICONS.play})
],function(){continueGo(k);},{label:'Continue '+k.label});
el.setAttribute('data-primary','');
el.setAttribute('data-fid','tt-continue');
el.setAttribute('data-cont',k.kind);
return el;
}

function refreshContinue(){
if(S.screen!=='title'|| !S.screenEl)return;
var old=S.screenEl.querySelector('.bento-main');
if(!old|| !old.parentNode)return;
var nu=bentoMain();
nu.classList.add('is-redraw');
old.parentNode.replaceChild(nu,old);
}

var MGR_WHAT='You pick the team and the tactics. Play the matches, or manage from the\u00a0dugout.';
function managerTile(pt){
var M=TC.ManagerFlow,t=null;
try{t=M&&typeof M.teaser==='function'?M.teaser():null;}catch(e){t=null;}
t=t&&typeof t==='object'?t:{has:false};
var line=upper(t.line||(t.has?[t.team,t.season?'S'+t.season:''].filter(Boolean).join(' \u00b7 '):'RUN A SIDE')).replace(/ \u00b7 /g,'\u00a0\u00b7 ');
var what=t.has||(pt&&pt.has)?null:h('span','tt-mgr-what',{text:MGR_WHAT});
return btn('btn-secondary tt-quick tt-tile tt-mgr'+(what?' has-what':''),[
h('span','tt-quick-ic tt-mgr-ic',{html:ICONS.clipboard}),
h('span','tt-quick-txt',null,[h('span','tt-quick-t',{text:'MANAGER CAREER'}),h('span','tt-quick-sub',{text:line}),what]),
icon('next','tt-quick-chev')
],function(){try{if(TC.ManagerFlow&&typeof TC.ManagerFlow.open==='function')TC.ManagerFlow.open();}catch(e){}},{label:'Manager Career'});
}
function dailyWaiting(){
try{
var Sc=TC.Scenarios,Md=TC.Modes;
if(!TC.ModesUI|| !Sc|| !Sc.daily||typeof Sc.daily.today!=='function')return false;
var t=Sc.daily.today(Md&&typeof Md.scnNow==='function'?Md.scnNow():undefined);
return!!(t&&t.scn&& !t.entry&&t.top>0);
}catch(e){return false;}
}
function tourTile(){
var t=careerTeaser(),sub=t.has?['LV '+(t.level||1),upper(t.league||'')].filter(Boolean).join(' \u00b7 '):'ARCADE LADDER';
return btn('btn-secondary tt-quick tt-tile tt-tour',[
h('span','tt-quick-ic tt-tour-ic',{html:ICONS.trophy}),
h('span','tt-quick-txt',null,[h('span','tt-quick-t',{text:'CAP TOUR'}),h('span','tt-quick-sub',{text:sub})]),
icon('next','tt-quick-chev')
],function(){call('onCareer');},{label:'Cap Tour'});
}
function careerHero(){
var t=careerTeaser();
var el=btn('tt-hero'+(t.has?'':' tt-hero--new'),[
h('span','tt-hero-card',null,[heroRing(t),h('span','tt-hero-txt',null,[h('span','tt-hero-name tc-name',{text:upper(t.has?t.name||'Your cricketer':'CREATE YOUR CRICKETER')})])]),
h('span','tt-hero-go',null,[h('span','tt-hero-go-t',{text:t.has?'CAP TOUR':'START CAP TOUR'}),h('span','tt-hero-go-ic',{html:ICONS.play})])
],function(){call('onCareer');},{label:'Cap Tour'});
el.setAttribute('data-primary','');
return el;
}
function learnOpen(source){try{if(TC.LearnFind)TC.LearnFind.open(source);}catch(e){}}
function learnCard(){
if(S.modal)S.modal.close(true);
var LF=TC.LearnFind,vurl=LF&&typeof LF.url==='function'?LF.url():'',done=false;
function go(fn){if(done)return;done=true;close(true);fn();}
var tutB=btn('btn-primary btn-block lrn-tut',[icon('play','btn-play-ic'),h('span',null,{text:'THE BATTING TUTORIAL'})],function(){
go(function(){learnOpen('title');call('onFirstSix');});
},{label:'The batting tutorial',fid:'lrn-tut'});
tutB.setAttribute('data-primary','');
var vidB=vurl?h('a','btn btn-secondary btn-block lrn-video',{href:vurl,target:'_blank',rel:'noopener','data-fid':'lrn-video'},[icon('camera'),h('span',null,{text:'WATCH: HOW TO BAT (VIDEO)'})]):null;
if(vidB)vidB.addEventListener('click',function(){sfx('ui_tap');if(LF)LF.video('title');});
var card=h('div','rpm-card lrn-card',{role:'dialog','aria-modal':'true','aria-labelledby':'tc-lrn-t'},[
h('div','rpm-head lrn-head',null,[h('h2','rpm-title',{id:'tc-lrn-t',text:'TUTORIAL'})]),
h('div','rpm-body lrn-body',null,[
h('p','lrn-line',{text:'AIM, SWIPE and TAP, 6\u00a0balls each. Pause it to leave any time.'}),
h('div','rpm-btns lrn-btns',null,[tutB,vidB,btn('btn-ghost btn-block lrn-close','CLOSE',function(){go(function(){});},{fid:'lrn-close',back:true})])
])
]);
var el=h('div','tc-modal tc-learn',null,[h('div','tc-modal-scrim'),card]);
el.firstChild.addEventListener('click',function(){go(function(){});});
S.root.appendChild(el);
void el.offsetWidth;
el.classList.add('is-in');
var ax=a11yDialog(card,{wrap:el});
var closed=false;
function close(hard){
if(closed)return;closed=true;ax.close();
if(S.modal&&S.modal.el===el)S.modal=null;
el.classList.remove('is-in');el.classList.add('is-leaving');
later(function(){removeEl(el);},hard||reducedMotion()?0:200);
}
S.modal={el:el,close:function(hard){done=true;close(hard);}};
return el;
}

var BENTO_IMG={
qp:'./src/assets/images/bento_quick_play_1797631226256.jpg',
career:'./src/assets/images/bento_career_player_1797631227392.jpg',
mgr:'./src/assets/images/bento_manager_trophy_1797631226450.jpg',
women:'./src/assets/images/bento_womens_cricket_1797631227549.jpg',
daily:'./src/assets/images/bento_daily_challenge_1797631226707.jpg',
loading:'./src/assets/images/rc_loading_splash_1797706930027.jpg',
stadium:'./src/assets/images/rc_stadium_backdrop_1797706930744.jpg',
heroBatter:'./src/assets/images/rc_hero_batter_1797706932312.jpg',
trophy:'./src/assets/images/rc_trophy_hero_1797706932179.jpg',
pnp:'./src/assets/images/bento_pass_and_play_1797711668592.jpg'
};
function bentoBalance(){
try{if(TC.Coins&&typeof TC.Coins.balance==='function')return Math.max(0,TC.Coins.balance()|0);}catch(e){}
return 0;
}
function bentoProfileName(pt,ct){
if(pt&&pt.has&&pt.name)return upper(pt.name);
if(ct&&ct.has&&ct.name)return upper(ct.name);
return'CAPTAIN';
}
function bentoOpenQM(preset){
try{
var MD=TC.Modes,MU=TC.ModesUI;
if(MU&&typeof MU.openSetup==='function'&&MD&&typeof MD.setup==='function'){
var st=MD.setup('qmatch')||{};
if(preset){for(var k in preset)if(Object.prototype.hasOwnProperty.call(preset,k))st[k]=preset[k];}
MU.openSetup('qmatch',st);
return;
}
if(MU&&typeof MU.openHub==='function'){MU.openHub('title');return;}
}catch(e){if(window.console)console.error('[TC.UI] bentoOpenQM',e);}
call('onQuick');
}
function bentoOpenLocker(){
try{
if(TC.LockerUI&&typeof TC.LockerUI.open==='function'){TC.LockerUI.open('title');return;}
if(TC.CoinsUI&&typeof TC.CoinsUI.shop==='function'){TC.CoinsUI.shop({onClose:refreshContinue});return;}
}catch(e){}
openShop();
}
function bentoOpenCoinShop(){
try{
if(TC.CoinsUI&&typeof TC.CoinsUI.shop==='function'){TC.CoinsUI.shop({onClose:refreshContinue});return;}
}catch(e){}
openShop();
}
function bentoOpenMode(id){
try{
var MD=TC.Modes,MU=TC.ModesUI;
if(MU&&typeof MU.openSetup==='function'&&MD&&typeof MD.setup==='function'){
MU.openSetup(id,MD.setup(id));
return;
}
if(MU&&typeof MU.openHub==='function'){MU.openHub('title');return;}
}catch(e){}
bentoOpenQM();
}
function bentoDailyStreak(){
try{
if(TC.Daily&&typeof TC.Daily.streak==='function')return Math.max(0,TC.Daily.streak()|0);
if(TC.Scenarios&&TC.Scenarios.daily&&typeof TC.Scenarios.daily.streak==='function')return Math.max(0,TC.Scenarios.daily.streak()|0);
}catch(e){}
return 0;
}
function bentoCardImg(src,alt,cls){
var img=h('img','bento-img'+(cls?' '+cls:''),{src:src,alt:alt,loading:'eager',decoding:'async'});
img.addEventListener('error',function(){img.style.opacity='0';});
return img;
}
function bentoOpenTournaments(){
try{
if(TC.ModesUI&&typeof TC.ModesUI.openTournaments==='function'){TC.ModesUI.openTournaments('title');return;}
if(TC.ModesUI&&typeof TC.ModesUI.openHub==='function'){MU_openHub();return;}
}catch(e){}
bentoOpenQM();
}
function MU_openHub(){
if(TC.ModesUI&&typeof TC.ModesUI.openHub==='function')TC.ModesUI.openHub('title');
}
function bentoOpenPnP(){
try{
var MD=TC.Modes,MU=TC.ModesUI;
if(MD&&typeof MD.pnpSaved==='function'&&MD.pnpSaved()){MD.pnpResume();return;}
if(MD&&MD.pnpTour&&typeof MD.pnpTour.current==='function'&&MD.pnpTour.current()){MD.pnpTourShow();return;}
if(MU&&typeof MU.openSetup==='function'&&MD&&typeof MD.setup==='function'){
MU.openSetup('pnp',MD.setup('pnp'));
return;
}
}catch(e){if(window.console)console.error('[TC.UI] bentoOpenPnP',e);}
bentoOpenMode('pnp');
}
function bentoMain(){
var pt=proTeaser(),mt=null,cup=null,qsv=null;
try{mt=TC.ManagerFlow&&typeof TC.ManagerFlow.teaser==='function'?TC.ManagerFlow.teaser():null;}catch(e){mt=null;}
try{cup=TC.Modes&&typeof TC.Modes.cupInProgress==='function'?TC.Modes.cupInProgress():null;}catch(e){cup=null;}
try{qsv=TC.QPMatch&&typeof TC.QPMatch.saved==='function'?TC.QPMatch.saved():null;}catch(e){qsv=null;}
mt=mt&&typeof mt==='object'?mt:{has:false};

// 4 tall poster cards on the left showing ONLY our existing core modes
var qpKicker=qsv?'CONTINUE':'MATCHDAY';
var qpSub=qsv?(qsv.line||'RESUME SAVED MATCH'):'T10 \u00b7 100 \u00b7 T20 \u00b7 ODI \u00b7 TEST';
var qpCard=btn('rc-card rc-card--poster rc-card--qp'+(qsv?' is-live':''),[
bentoCardImg(BENTO_IMG.qp,'Quick Play cricket action','rc-poster-bg'),
h('span','rc-poster-scrim',{'aria-hidden':'true'}),
h('span','rc-poster-top',null,[h('span','rc-poster-k',{text:qpKicker})]),
h('span','rc-poster-bot',null,[
h('span','rc-poster-t',{text:qsv?'RESUME MATCH':'QUICK PLAY'}),
h('span','rc-poster-sub',{text:qpSub})
])
],function(ev){
afterPaint(ev,'qmatch',function(){
if(qsv&&TC.QPMatch&&typeof TC.QPMatch.resume==='function'&&TC.UI&&typeof TC.UI.resumePrompt==='function'){
TC.UI.resumePrompt({title:'QUICK MATCH',line:qsv.line||'',eyebrow:'Match in progress',quip:'Saved automatically. Continue from the exact ball.',mode:'quick',savedAt:qsv.at||null},
function(){TC.QPMatch.resume();},
function(){if(typeof TC.QPMatch.clear==='function')TC.QPMatch.clear();bentoOpenQM();});
return;
}
bentoOpenQM();
});
},{label:'Quick Play: '+qpSub,fid:'bento-qp'});
qpCard.setAttribute('data-primary','');

var tournTitle=cup?'CONTINUE CUP':'TOURNAMENTS';
var tournSub=cup?(cup.liveLine||upper(cup.name)):'WORLD CUPS & 2026 LEAGUES';
var tournCard=btn('rc-card rc-card--poster rc-card--tourn'+(cup&&cup.liveLine?' is-live':''),[
bentoCardImg(BENTO_IMG.trophy,'Golden championship trophy','rc-poster-bg rc-poster-bg--trophy'),
h('span','rc-poster-scrim',{'aria-hidden':'true'}),
h('span','rc-poster-top',null,[h('span','rc-poster-k',{text:cup?(cup.liveLine?'LIVE MATCH':'IN PROGRESS'):'CHAMPIONSHIPS'})]),
h('span','rc-poster-bot',null,[
h('span','rc-poster-t',{text:tournTitle}),
h('span','rc-poster-sub',{text:tournSub})
])
],function(ev){
afterPaint(ev,'tournaments',function(){
if(cup&&TC.Modes&&typeof TC.Modes.cupResume==='function'){TC.Modes.cupResume(!!cup.liveLine);return;}
bentoOpenTournaments();
});
},{label:'Tournaments: '+tournSub});

var carSub=pt.has?['S'+(pt.season||1),pt.team?upper(pt.team):'',pt.ovr?'OVR '+pt.ovr:''].filter(Boolean).join(' \u00b7 '):'RISE TO YOUR CAP';
var carCard=btn('rc-card rc-card--poster rc-card--career',[
bentoCardImg(BENTO_IMG.career,'Career player at the crease','rc-poster-bg'),
h('span','rc-poster-scrim',{'aria-hidden':'true'}),
h('span','rc-poster-top',null,[h('span','rc-poster-k',{text:pt.has?'CONTINUE':'PRO MODE'})]),
h('span','rc-poster-bot',null,[
h('span','rc-poster-t',{text:'CAREER'}),
h('span','rc-poster-sub num',{text:carSub})
])
],function(ev){
afterPaint(ev,'pro',function(){call('onPro');});
},{label:'Career Mode: '+carSub,fid:'bento-career'});

var mgrSub=mt.has&&mt.club?upper(mt.club):'RUN A CLUB & AUCTIONS';
var mgrCard=btn('rc-card rc-card--poster rc-card--mgr',[
bentoCardImg(BENTO_IMG.mgr,'Manager trophy glory','rc-poster-bg'),
h('span','rc-poster-scrim',{'aria-hidden':'true'}),
h('span','rc-poster-top',null,[h('span','rc-poster-k',{text:mt.has?'CONTINUE':'FRANCHISE'})]),
h('span','rc-poster-bot',null,[
h('span','rc-poster-t',{text:'MANAGER CAREER'}),
h('span','rc-poster-sub',{text:mgrSub})
])
],function(ev){
afterPaint(ev,'mgr',function(){
try{if(TC.ManagerFlow&&typeof TC.ManagerFlow.open==='function'){TC.ManagerFlow.open();return;}}catch(e){}
bentoOpenQM();
});
},{label:'Manager Career: '+mgrSub,fid:'bento-mgr'});

var pnpSv=null,pnpTr=null;
try{pnpSv=TC.Modes&&typeof TC.Modes.pnpSaved==='function'?TC.Modes.pnpSaved():null;}catch(e){pnpSv=null;}
try{pnpTr=!pnpSv&&TC.Modes&&TC.Modes.pnpTour&&typeof TC.Modes.pnpTour.current==='function'?TC.Modes.pnpTour.current():null;}catch(e){pnpTr=null;}
var pnpKicker=pnpSv?'IN PROGRESS':pnpTr?'TOURNAMENT':'LOCAL 2\u20138P';
var pnpSub=pnpSv?'RESUME MATCH':pnpTr?'RESUME BRACKET':'HEAD-TO-HEAD \u00b7 ONE DEVICE';
var pnpCard=btn('rc-card rc-card--poster rc-card--pnp',[
bentoCardImg(BENTO_IMG.pnp,'Pass and Play two rival cricket captains','rc-poster-bg rc-poster-bg--pnp'),
h('span','rc-poster-scrim',{'aria-hidden':'true'}),
h('span','rc-poster-top',null,[h('span','rc-poster-k',{text:pnpKicker})]),
h('span','rc-poster-bot',null,[
h('span','rc-poster-t',{text:'PASS & PLAY'}),
h('span','rc-poster-sub',{text:pnpSub})
])
],function(ev){
afterPaint(ev,'pnp',function(){bentoOpenPnP();});
},{label:'Pass and Play: '+pnpSub,fid:'bento-pnp'});

var tmList=[];
try{tmList=TC.TourMaker&&typeof TC.TourMaker.list==='function'?TC.TourMaker.list():[];}catch(e){tmList=[];}
var tmActive=tmList.find(function(t){return t.status!=='complete';})||tmList[0]||null;
var tmKicker=tmActive?(tmActive.status==='complete'?'COMPLETED':'RESUME TOUR'):'MULTI-FORMAT';
var tmSub=tmActive?(upper(tmActive.name)):'T20 \u00b7 ODI \u00b7 TEST SCHEDULE';
var tourMakerCard=btn('rc-card rc-card--poster rc-card--tourmaker'+(tmActive&&tmActive.status!=='complete'?' is-live':''),[
bentoCardImg('./src/assets/images/rc_stadium_backdrop_1797706930744.jpg','Stadium lights for a multi-format bilateral tour','rc-poster-bg'),
h('span','rc-poster-scrim',{'aria-hidden':'true'}),
h('span','rc-poster-top',null,[h('span','rc-poster-k',{text:tmKicker})]),
h('span','rc-poster-bot',null,[
h('span','rc-poster-t',{text:'TOUR MAKER'}),
h('span','rc-poster-sub',{text:tmSub})
])
],function(ev){
afterPaint(ev,'tourmaker',function(){
if(TC.TourMakerUI&&typeof TC.TourMakerUI.open==='function'){TC.TourMakerUI.open({onBack:function(){}});return;}
bentoOpenQM();
});
},{label:'Tour Maker: '+tmSub,fid:'bento-tourmaker'});

var cardsRow=h('div','rc-cards-row rc-cards-row--6',null,[qpCard,tournCard,tourMakerCard,carCard,mgrCard,pnpCard]);

// Right dynamic hero batter showcase blended over stadium backdrop
var heroStage=h('div','rc-home-hero',{'aria-hidden':'true'},[
h('div','rc-hero-slash'),
h('div','rc-hero-slash rc-hero-slash--2'),
h('img','rc-hero-batter-img',{src:BENTO_IMG.heroBatter,alt:'',loading:'eager',decoding:'async'})
]);

var stageRow=h('div','rc-stage-grid rc-stage-grid--home',null,[cardsRow,heroStage]);
return h('div','bento-main rc-main',null,[stageRow]);
}

function buildTitle(d){
if(d.records)S.records=d.records;
mergeSettings(d.settings);
if(d.career!==undefined)S.career=d.career;

// Slim frosted shortcut strip (only real existing destinations)
var utilNav=h('nav','rc-util-nav',{'aria-label':'Menu shortcuts'},[
btn('rc-util-link','SQUADS',function(){if(TC.SquadXI&&TC.SquadXI.openHub)TC.SquadXI.openHub({cat:'intl'});},{label:'Team Squads and Playing XI'}),
btn('rc-util-link','KITS & DRAFT',function(){if(TC.QPStudio&&TC.QPStudio.openKitStudio)TC.QPStudio.openKitStudio();},{label:'Kit Studio and Fantasy Draft'}),
btn('rc-util-link','NETS',function(){bentoOpenMode('nets');},{label:'Practice Nets'}),
btn('rc-util-link','LOCKER',function(){bentoOpenLocker();},{label:'Locker and Kit'}),
btn('rc-util-link','TIPS',function(){learnCard();},{label:'How to play tips'}),
btn('rc-util-link','RECORDS',function(){if(TC.RecordBookUI&&TC.RecordBookUI.open)TC.RecordBookUI.open('title');},{label:'Record Book'}),
btn('rc-util-link','SETTINGS',function(ev){afterPaint(ev,'settings',function(){if(S.screen==='title')openScreen('settings',null,'title');});},{label:'Settings'})
]);

// Single clean header bar: brand mark left, compact shortcuts right (no user header)
var topBar=h('header','rc-top rc-top--clean',null,[
h('div','rc-brand',null,[
h('img','rc-brand-badge',{src:'./src/assets/images/matchday_cricket_icon_1798579510810.jpg',alt:'',width:'32',height:'32'}),
h('span','rc-brand-a',{text:'MATCHDAY '}),
h('span','rc-brand-b',{text:'CRICKET'})
]),
utilNav
]);

// Bottom 5-tile bevel nav dock (only real working routes)
var dock=h('footer','rc-dock-wrap',null,[
h('nav','rc-dock',{'aria-label':'Primary navigation'},[
btn('rc-dock-b is-on',[icon('play'),h('span','rc-dock-t',{text:'HOME'})],function(){refreshContinue();},{label:'Home'}),
btn('rc-dock-b',[icon('trophy'),h('span','rc-dock-t',{text:'TOURNAMENTS'})],function(){bentoOpenTournaments();},{label:'Tournaments'}),
btn('rc-dock-b',[icon('batbowl'),h('span','rc-dock-t',{text:'ALL MODES'})],function(){
if(TC.ModesUI&&typeof TC.ModesUI.openHub==='function')TC.ModesUI.openHub('title');
else bentoOpenQM();
},{label:'All Game Modes'}),
btn('rc-dock-b',[icon('list'),h('span','rc-dock-t',{text:'SQUADS'})],function(){
if(TC.SquadXI&&typeof TC.SquadXI.openHub==='function')TC.SquadXI.openHub({cat:'intl'});
else bentoOpenLocker();
},{label:'Squads and Playing XI'}),
btn('rc-dock-b',[icon('gear'),h('span','rc-dock-t',{text:'SETTINGS'})],function(ev){
afterPaint(ev,'settings',function(){if(S.screen==='title')openScreen('settings',null,'title');});
},{label:'Settings'})
])
]);

var el=h('div','bento-shell rc-shell rc-home-shell',{role:'dialog','aria-label':'Matchday Cricket'},[
h('div','rc-bg',{'aria-hidden':'true'}),
topBar,
h('main','rc-stage',null,[bentoMain()]),
dock
]);
return el;
}
function earlyTester(){try{return!!(TC.FreshStart&&typeof TC.FreshStart.tester==='function'&&TC.FreshStart.tester());}catch(e){return false;}}


function titleMain(){

var pro= !!TC.ProFlow,tour=tourOn(),mgr= !!TC.ManagerFlow,duo=pro&&(tour||mgr);
var pt=pro?proTeaser():null,cont=continuePick(continueCtx(pt));



var dayWaits=dailyWaiting();
var quickBtn=btn('btn-secondary tt-quick tt-play'+(duo?' tt-tile':' tt-quick--wide')+(dayWaits?' has-dot':''),[dayWaits?h('span','tt-tile-dot tt-play-dot',{'aria-hidden':'true'}):null,h('span','tt-quick-ic',{html:ICONS.superover}),h('span','tt-quick-txt',null,[

h('span','tt-quick-t',{text:'PLAY NOW'}),duo?null:h('span','tt-quick-sub',{text:(TC.ModesUI?'QUICK MODES · WORLD CUP · NETS':'CHASE · SUPER OVER · NETS').replace(/ · /g,' · ')})]),icon('next','tt-quick-chev')],function(ev){


afterPaint(ev,'playnow',function(){
if(S.screen!=='title')return;
if(TC.ModesUI&&typeof TC.ModesUI.openHub==='function'){TC.ModesUI.openHub('title');return;}
openScreen('play',null,'title');
});
},dayWaits?{label:'Play now. Today\'s challenge is waiting'}:null);





var proCont= !!(cont&&cont.kind==='pro');
var hero=function(){
var el=proHero(pt,!!cont&& !proCont);
if(proCont){el.setAttribute('data-fid','tt-continue');el.setAttribute('data-cont','pro');}
return el;
};
var kids=duo?[hero(),h('div','tt-duo'+(mgr?' has-mgr':''),null,[mgr?managerTile(pt):tourTile(),quickBtn])]:
pro?[hero(),quickBtn]:tour?[careerHero(),quickBtn]:[quickBtn];
if(cont&& !proCont)kids.unshift(continueBtn(cont));
return h('div','tt-main'+(pro?' tt-main--pro':'')+(cont&& !proCont?' has-cont':''),null,kids);
}


function buildPlay(d){
mergeSettings(d);
var st=S.settings;
var teams=allTeams();
var venues=getVenues();
var P=S.play;
P.mode=d.mode||st.mode||P.mode||'chase';
P.overs=oversOptions().indexOf(Number(st.overs))>=0?Number(st.overs):oversOptions()[0];
if(BB_OVERS.indexOf(P.bbOvers)<0)P.bbOvers=BB_OVERS[0];
if(P.mode==='batbowl'&& !batBowlOn())P.mode='chase';
P.team=teamById(st.team)?st.team:teams[0].id;
P.opponent=teamById(st.opponent)&&st.opponent!==P.team?st.opponent:(teams[1]||teams[0]).id;
if(P.opponent===P.team)P.opponent=teams[(indexOfTeam(P.team)+1)%teams.length].id;
var t0=teamById(P.team),o0=teamById(P.opponent);
if(t0&&o0&& !!t0.women!== !!o0.women)P.opponent=pairFor(t0,o0);
P.venue=st.venue;
var vOk=false;
venues.forEach(function(v){if(v.id===P.venue&& !groundLocked(v.id))vOk=true;});
if(!vOk)P.venue=venues[0].id;
P.difficulty=({rookie:1,easy:1,normal:1,hard:1})[st.difficulty]?st.difficulty:(TC.Diff?TC.Diff.DEFAULT:'easy');

P.seed=(Math.floor(Math.random()*4294967295)>>>0)||1;

function indexOfTeam(id){for(var i=0;i<teams.length;i++)if(teams[i].id===id)return i;return 0;}


var modeEls=[];
var modeNote=h('p','sec-note mode-note');
var modeGroup=h('div','modes modes--tiles'+(batBowlOn()?' modes--tiles4':''),{role:'radiogroup','aria-label':'Mode'});
MODES.forEach(function(m){
if(m.id==='batbowl'&& !batBowlOn())return;
var b=h('button','mode mode--tile',{type:'button',role:'radio','data-id':m.id,'aria-label':m.name+'. '+m.desc},[
h('span','mode-ic',{html:ICONS[m.icon]}),
h('span','mode-name',{text:m.name}),
h('span','mode-check',{html:ICONS.check,'aria-hidden':'true'})
]);
b.addEventListener('click',function(){if(P.mode!==m.id){sfx('ui_tap');P.mode=m.id;syncMode();}});
modeEls.push(b);
modeGroup.appendChild(b);
});


var oversSeg=segmented(oversOptions().map(function(o){return{id:o,label:[h('b','num',{text:String(o)}),' OVERS']};}),P.overs,function(v){P.overs=Number(v);syncSummary();},'Overs');
var oversNote=h('p','sec-note');
var oversSec=section('Overs',[oversSeg,oversNote],'sec--overs');

var bbSeg=segmented(BB_OVERS.map(function(o){return{id:o,label:[h('b','num',{text:String(o)}),' OVERS A SIDE']};}),P.bbOvers,function(v){P.bbOvers=Number(v);syncSummary();},'Overs a side');
var bbNote=h('p','sec-note');
var bbSec=section('Overs',[bbSeg,bbNote],'sec--overs sec--bbovers');


var tCards={};
var qkSync=null;
function teamCard(key,label){
var art=h('span','tp-art');
var name=h('span','tp-name');
var code=h('span','tp-code');
var grp=h('span','tp-grp');
var b=h('button','tp-card tp-card--pick',{type:'button','aria-haspopup':'dialog'},[
art,
h('span','tp-txt',null,[h('span','tp-label',{text:label}),name,h('span','tp-meta',null,[code,grp])]),
h('span','tp-change',null,[h('span',null,{text:'CHANGE'}),icon('next','tp-chev')])
]);


var fitW= -1;
function fitName(){
var w=name.clientWidth;
if(!w||w===fitW)return;
fitW=w;
name.style.fontSize='';
var fs=parseFloat(window.getComputedStyle(name).fontSize)||18;
while(name.scrollHeight>name.clientHeight+1&&fs>12){fs-=1;name.style.fontSize=fs+'px';}
}

try{if(window.ResizeObserver)new window.ResizeObserver(function(){raf(fitName);}).observe(name);}catch(e){}
function render(pop){
var t=teamById(P[key])||teams[0];
setText(name,t.name);
fitW= -1;
raf(fitName);
setText(code,t.group?(t.tag||''):t.intl?t.code:t.id);
setText(grp,t.groupLabel||(t.women?"WOMEN'S XI":t.intl?'INTERNATIONAL':'CLUB'));
art.innerHTML='';
art.appendChild(teamArt(t,true));
b.setAttribute('aria-label',label+': '+t.name+'. Tap to change');
if(pop)enter(b,'pop');
if(key==='team'&&qkSync)qkSync();
}
b.addEventListener('click',function(){sfx('ui_tap');teamSheet(key,label);});
render(false);
tCards[key]={el:b,render:render};
return b;
}







function tsName(t){var n=t.sheetName||t.name||'';return!t.intl&& !t.group?String(n).replace(/\s+XI$/,''):n;}
function teamSheet(key,label){
if(S.sheet)S.sheet.close(true);
var other=key==='team'?'opponent':'team';
var groups=[{id:'club',label:'CLUBS',list:teams.filter(function(t){return!t.intl&& !t.group;})}];
var intl=teams.filter(function(t){return t.intl&& !t.women&& !t.group;}),wom=teams.filter(function(t){return t.women&& !t.group;});
if(intl.length)groups.push({id:'intl',label:wom.length?"MEN'S":'INTERNATIONAL',head:wom.length?"MEN'S INTERNATIONAL":null,list:intl});
if(wom.length)groups.push({id:'women',label:"WOMEN'S",head:"WOMEN'S INTERNATIONAL",list:wom});

teams.forEach(function(t){
if(!t.group)return;
var g=null;
groups.forEach(function(x){if(x.id===t.group)g=x;});
if(!g)groups.push(g={id:t.group,label:t.groupLabel||upper(t.group),note:t.groupNote||'',list:[]});
g.list.push(t);
});
var list=h('div','ts-list',{role:'listbox','aria-label':label});
var heads=[];
var current=null;
groups.forEach(function(g){
var head=h('h3','ts-ghead',null,[h('span',null,{text:g.head||g.label}),h('small','num',{text:String(g.list.length)})]);
heads.push({id:g.id,el:head});
var grid=h('div','ts-grid');
g.list.forEach(function(t){
var on=t.id===P[key],taken=t.id===P[other];
var item=h('button','ts-item'+(on?' is-on':'')+(taken?' is-taken':''),{type:'button',role:'option','aria-selected':on?'true':'false',
'aria-label':t.name+(taken?' ('+(key==='team'?'the opponent':'your team')+': swaps them)':'')},[
teamArt(t,false),


h('span','ts-txt',null,[h('span','ts-name',{text:t.women?t.nationName:tsName(t)}),h('span','ts-code',{text:t.group?(t.tag||''):t.women?'WOMEN':t.intl?t.code:t.id})]),
taken?h('span','ts-tag',{text:key==='team'?'OPP':'YOU'}):on?h('span','ts-on',{html:ICONS.check,'aria-hidden':'true'}):null
]);
item.addEventListener('click',function(){
sfx('ui_tap');
if(t.id===P[key]){close();return;}
if(t.id===P[other]){P[other]=P[key];tCards[other].render(true);}
else{var ot=teamById(P[other]);if(!!(ot&&ot.women)!== !!t.women){P[other]=pairFor(t,ot);tCards[other].render(true);}}
P[key]=t.id;
tCards[key].render(true);
syncSummary();
close();
});
if(on)current=item;
grid.appendChild(item);
});

list.appendChild(h('section','ts-group',{'data-group':g.id},[head,g.note?h('p','ts-gnote',{text:g.note}):null,grid]));
});
var cur0=teamById(P[key])||{};
var jump=groups.length>1?segmented(groups.map(function(g){return{id:g.id,label:g.label};}),cur0.group||(cur0.women?'women':cur0.intl?'intl':'club'),function(v){
var sec=list.querySelector('[data-group="'+v+'"]');
if(!sec)return;
spyOff=now()+600;
var top=sec.offsetTop;


var room=list.scrollHeight-list.clientHeight;
if(top>room)list.style.paddingBottom=(14+Math.ceil(top-room))+'px';
try{list.scrollTo({top:top,behavior:reducedMotion()?'auto':'smooth'});}catch(e){list.scrollTop=top;}
},'Team groups','ts-jump'):null;


var spyOff=0,spyRaf=0;
list.addEventListener('scroll',function(){
if(!jump||spyRaf)return;
spyRaf=raf(function(){
spyRaf=0;
if(now()<spyOff)return;
var top=list.scrollTop,bot=top+list.clientHeight,on=groups[0].id,most= -1,secs=list.querySelectorAll('.ts-group');
Array.prototype.forEach.call(secs,function(g){
var seen=Math.min(bot,g.offsetTop+g.offsetHeight)-Math.max(top,g.offsetTop);
if(seen>=most&&seen>0){most=seen;on=g.getAttribute('data-group');}
});
if(secs.length&&bot>=list.scrollHeight-2)on=secs[secs.length-1].getAttribute('data-group');
jump.setValue(on);
});
},{passive:true});
var closeB=btn('btn-icon ts-close',icon('back'),function(){close();},{label:'Close',back:true});
var card=h('div','ts-card',{role:'dialog','aria-label':'Pick '+label.toLowerCase()},[
h('div','ts-head',null,[closeB,h('h2','ts-title',{text:key==='team'?'PICK YOUR TEAM':'PICK THE OPPONENT'})]),
jump?h('div','ts-jumpwrap',null,jump):null,
list
]);
var scrim=h('div','ts-scrim');
var sheet=h('div','tsheet',null,[scrim,card]);
scrim.addEventListener('click',function(){close();});
var host=S.screenEl||el;
host.appendChild(sheet);


if(current){
var csec=current.parentNode&&current.parentNode.parentNode,top=csec?csec.offsetTop:0;
var room0=list.scrollHeight-list.clientHeight;
if(top>room0)list.style.paddingBottom=(14+Math.ceil(top-room0))+'px';
list.scrollTop=Math.max(0,top);
}
void sheet.offsetWidth;
sheet.classList.add('is-in');
var ax=a11yDialog(card,{wrap:sheet});
if(S.inputMode==='keys'){try{(current||closeB).focus({preventScroll:true});}catch(e){}}
var closed=false;
function close(hard){
if(closed)return;
closed=true;
ax.close();
if(S.sheet&&S.sheet.el===sheet)S.sheet=null;
sheet.classList.remove('is-in');
sheet.classList.add('is-out');
later(function(){removeEl(sheet);},hard||reducedMotion()?0:200);
}
S.sheet={el:sheet,close:close};
}


function pairFor(t,ot){
var grp=function(x){return x.women?'w':x.intl?'m':'c';},g=grp(t);
var kind=teams.filter(function(x){return grp(x)===g&&x.id!==t.id;});
var code=ot&&ot.intl?ot.code:null;
for(var i=0;i<kind.length;i++)if(code&&kind[i].code===code)return kind[i].id;
var at=indexOfTeam(t.id),best=null;
for(var k=1;k<=teams.length&& !best;k++){var c=teams[(at+k)%teams.length];if(kind.indexOf(c)>=0)best=c;}
return(best||kind[0]||teams[0]).id;
}
var teamsSec=section('Teams',[h('div','teams',null,[
teamCard('team','YOUR TEAM'),
h('span','vs',{text:'VS','aria-hidden':'true'}),
teamCard('opponent','OPPONENT')
]),orderRow()]);




function orderRow(){
var QP=TC.QuickPick;
if(!QP)return null;
var line=h('span','qk-line');
var tag=h('span','qk-tag',{text:'YOUR ORDER'});
var b=h('button','qk-row',{type:'button','aria-haspopup':'dialog','data-fid':'qk-open'},[
icon('list','qk-ic'),
h('span','qk-txt',null,[h('span','qk-label',null,[h('span',null,{text:'BATTING ORDER'}),tag]),line]),
icon('next','qk-chev')
]);
function sync(){
var r=QP.rows(P.team),mine=QP.isSet(P.team);
var open=r.slice(0,2).map(function(x){return upper(x.short||x.name);});
setText(line,open.length?'OPENERS: '+open.join(', '):'');
tag.hidden= !mine;
b.setAttribute('aria-label','Batting order'+(mine?', your order':'')+(open.length?'. Openers: '+open.join(' and '):'')+'. Tap to change');
}
b.addEventListener('click',function(){sfx('ui_tap');orderSheet(sync);});
qkSync=sync;
sync();
return b;
}
function orderSheet(after){
var QP=TC.QuickPick,t=teamById(P.team);
if(!QP|| !t)return;
if(S.sheet)S.sheet.close(true);
var picked= -1;
var list=h('ol','qk-list',{'aria-label':'Batting order, '+t.name});
var hint=h('p','qk-hint',{role:'status','aria-live':'polite'});
var ownB=btn('btn-ghost btn-sm qk-own','RESET ORDER',function(){QP.reset(P.team);picked= -1;paint();},{label:"Back to the side's own order"});
ownB.setAttribute('data-fid','qk-own');
var doneB=btn('btn-primary btn-sm qk-done','DONE',function(){close();});
doneB.setAttribute('data-fid','qk-done');
function slots(){return QP.rows(P.team).map(function(x){return x.slot;});}
function paint(flash){
var rows=QP.rows(P.team);
list.innerHTML='';
rows.forEach(function(r,i){
var role=r.role==='BAT'?'BATTER':r.role==='KEEPER'?'KEEPER':r.role;
var it=h('button','qk-item'+(i===picked?' is-on':'')+(flash&&flash.indexOf(i)>=0?' is-moved':''),{type:'button','data-fid':'qk-'+(i+1),
'aria-pressed':i===picked?'true':'false','aria-label':(i+1)+'. '+r.name+', '+role.toLowerCase()+(i===picked?'. Picked: tap another player to swap':'')},[
h('span','qk-num num',{text:String(i+1)}),
h('span','qk-name',{text:r.name}),
h('span','qk-role qk-role--'+r.role.toLowerCase(),{text:role})
]);
it.addEventListener('click',function(){
sfx('ui_tap');
if(picked<0){picked=i;paint();return;}
if(picked===i){picked= -1;paint();return;}
var a=picked;
picked= -1;
QP.set(P.team,QP.swap(slots(),a,i));
paint([a,i]);
});
list.appendChild(h('li',null,null,it));
});
setText(hint,picked>=0?'Now tap the player to swap with.':'Tap two players to swap them.');
ownB.disabled= !QP.isSet(P.team);
if(after)after();
}
var closeB=btn('btn-icon ts-close',icon('back'),function(){close();},{label:'Close',back:true});

var scroller=h('div','ts-list qk-scroll',null,list);
function moreCue(){toggle(card,'qk-more',scroller.scrollTop+scroller.clientHeight<scroller.scrollHeight-6);}
scroller.addEventListener('scroll',moreCue);
var card=h('div','ts-card qk-card',{role:'dialog','aria-label':'Batting order'},[
h('div','ts-head',null,[closeB,h('h2','ts-title',{text:'BATTING ORDER'})]),
h('div','qk-sub',null,[h('span','qk-side',null,[h('span',null,{text:t.name}),h('span','qk-count',{text:QP.rows(P.team).length+' PLAYERS'})]),hint]),
scroller,
h('div','qk-foot',null,[ownB,doneB])
]);
var scrim=h('div','ts-scrim');
var sheet=h('div','tsheet qk-sheet',null,[scrim,card]);
scrim.addEventListener('click',function(){close();});
(S.screenEl||el).appendChild(sheet);
paint();
void sheet.offsetWidth;
sheet.classList.add('is-in');
moreCue();
window.addEventListener('resize',moreCue);
var ax=a11yDialog(card,{wrap:sheet});
if(S.inputMode==='keys'){try{closeB.focus({preventScroll:true});}catch(e){}}
var closed=false;
function close(hard){
if(closed)return;
closed=true;
ax.close();
window.removeEventListener('resize',moreCue);
if(S.sheet&&S.sheet.el===sheet)S.sheet=null;
sheet.classList.remove('is-in');
sheet.classList.add('is-out');
later(function(){removeEl(sheet);},hard||reducedMotion()?0:200);
}
S.sheet={el:sheet,close:close};
}






var cards=venues.filter(function(v){return!v.area||v.level==='intl';});
var venueEls=[],peekId=null,gSheet=null,gUseSheet=cards.length>3;
var venueBlurb=h('p','sec-note sec-note--italic');
var venuePitch=h('div','venue-pitch',{'aria-live':'polite'});
var venuePeek=h('div','venue-peek',{'aria-live':'polite'});
venuePeek.hidden=true;
var venueGroup=h('div','venues'+(gUseSheet?' venues--sheet':''),{role:'radiogroup','aria-label':'Venue'});
function venueOf(id){for(var i=0;i<venues.length;i++)if(venues[i].id===id)return venues[i];return null;}
function areaOf(id){var x=venueOf(id);return x&&x.area?x.area:null;}
function areaLevel(area,level){for(var i=0;i<venues.length;i++)if(venues[i].area===area&&venues[i].level===level)return venues[i].id;return null;}

function cardClass(v){var t=({day:1,night:1,dusk:1})[v.time]?v.time:'day';return'venue venue--'+t+(v.kind?' venue--'+v.kind:'')+(v.premium?' venue--premium':'');}
function cardKids(v){
var t=({day:1,night:1,dusk:1})[v.time]?v.time:'day';
var flag=null;
if(v.country&&TC.Flags&&typeof TC.Flags.el==='function'){
try{flag=TC.Flags.el(v.country,{w:24,h:16,rounded:2});flag.classList.add('venue-flag');}catch(e){flag=null;}
}
var meta=[VENUE_KINDS[v.kind]||'',capacityText(v.capacity)].filter(Boolean).join(' · ');
return[
h('span','venue-top',null,[h('span','venue-ic',{html:ICONS[t]}),h('span','venue-time',{text:upper(t)}),flag,v.premium?h('span','venue-lock',{html:ICONS.lock,'aria-hidden':'true'}):null]),
h('span','venue-name',{text:v.area?v.areaName||v.short||v.name:v.short||v.name}),
meta?h('span','venue-meta num',{text:meta}):null
];
}
function cardLabel(v){
var t=({day:1,night:1,dusk:1})[v.time]?v.time:'day';
return[v.name,VENUE_KINDS[v.kind]||'',v.capacity?v.capacity+' seats':'',t,v.country&&TC.Flags&&TC.Flags.name?TC.Flags.name(v.country):''].filter(Boolean).join(', ');
}
cards.forEach(function(v){
var b=h('button',cardClass(v),{type:'button',role:'radio','data-id':v.id,'aria-label':cardLabel(v)},cardKids(v));
b.addEventListener('click',function(){
if(groundLocked(v.id)){if(peekId!==v.id){sfx('ui_tap');peekId=v.id;syncVenue(true);}if(gSheet)gSheet.close();return;}

var to= !v.area?v.id:areaOf(P.venue)===v.area?P.venue:areaLevel(v.area,P.level||'intl')||v.id;
if(P.venue!==to||peekId){sfx('ui_tap');P.venue=to;peekId=null;syncVenue(true);}
if(gSheet)gSheet.close();
});
venueEls.push({el:b,v:v,shown:v.id});
venueGroup.appendChild(b);
});

var levelSeg=segmented([{id:'school',label:'SCHOOL'},{id:'club',label:'CLUB'},{id:'intl',label:'INTERNATIONAL'}],'intl',function(lv){
var a=areaOf(P.venue),to=a?areaLevel(a,lv):null;
if(to){P.level=lv;P.venue=to;syncVenue(true);}
},'Ground level','seg--level');
var levelRow=h('div','venue-level',null,levelSeg);
levelRow.hidden=true;

var venueCur=h('span','venue venue-cur is-on',{'aria-hidden':'true'});
var venuePick=gUseSheet?h('button','venue-pick',{type:'button','aria-haspopup':'dialog','data-fid':'venue-pick'},[
venueCur,h('span','venue-pick-go',null,[h('span',null,{text:'CHOOSE GROUND'}),icon('next','tp-chev')])
]):null;
if(venuePick)venuePick.addEventListener('click',function(){sfx('ui_tap');groundSheet();});
function paintCur(){
if(!venuePick)return;
var src=null,v=null;
venueEls.forEach(function(o){if(o.v.id===P.venue||(o.v.area&&o.v.area===areaOf(P.venue))){src=o.el;v=venueOf(P.venue)||o.v;}});
if(!src)return;
venueCur.className='venue venue-cur is-on '+src.className.split(' ').filter(function(c){return/^venue--/.test(c);}).join(' ');
venueCur.innerHTML=src.innerHTML;
venuePick.setAttribute('aria-label','Ground: '+v.name+'. Choose ground');
}


function groundSheet(){
if(S.sheet)S.sheet.close(true);
var list=h('div','ts-list ts-list--grounds',{'aria-label':'Grounds'},venueGroup);
var closeB=btn('btn-icon ts-close',icon('back'),function(){close();},{label:'Close',back:true});
var card=h('div','ts-card',{role:'dialog','aria-label':'Choose the ground'},[
h('div','ts-head',null,[closeB,h('h2','ts-title',{text:'CHOOSE GROUND'})]),
list
]);
var scrim=h('div','ts-scrim');
var sheet=h('div','tsheet tsheet--grounds',null,[scrim,card]);
scrim.addEventListener('click',function(){close();});
(S.screenEl||el).appendChild(sheet);
var cur=null;
venueEls.forEach(function(o){if(o.v.id===P.venue||(o.v.area&&o.v.area===areaOf(P.venue)))cur=o.el;});
if(cur)list.scrollTop=Math.max(0,cur.offsetTop-(list.clientHeight-cur.offsetHeight)/2);
void sheet.offsetWidth;
sheet.classList.add('is-in');
var ax=a11yDialog(card,{wrap:sheet});
if(S.inputMode==='keys'){try{(cur||closeB).focus({preventScroll:true});}catch(e){}}
var closed=false;
function close(hard){
if(closed)return;
closed=true;
ax.close();
if(S.sheet&&S.sheet.el===sheet)S.sheet=null;
gSheet=null;
sheet.classList.remove('is-in');
sheet.classList.add('is-out');
later(function(){removeEl(sheet);},hard||reducedMotion()?0:200);
}
S.sheet=gSheet={el:sheet,close:close};
}

function quickReport(vid){
var Cd=TC.Conditions,Pt=TC.Pitch;
if(!Cd||typeof Cd.make!=='function'|| !Pt||typeof Pt.report!=='function')return null;
try{return Pt.report(Cd.make({seed:P.seed,venue:vid}));}catch(e){return null;}
}
function pitchMeter(label,x){
var n=clamp(Math.round((isNum(x)?x:0.5)*4)+1,1,5),bars=[];
for(var i=1;i<=5;i++)bars.push(h('i',i<=n?'is-on':null));
return h('span','vp-m',null,[h('span','vp-k',{text:label}),h('span','vp-bars',{'aria-hidden':'true'},bars)]);
}
function syncVenue(user){
if(peekId&& !groundLocked(peekId)){P.venue=peekId;peekId=null;}
venuePeek.hidden= !peekId;
venueBlurb.hidden= !!peekId;
var curA=areaOf(P.venue),curV=venueOf(P.venue);
levelRow.hidden= !curA|| !!peekId;
if(curA&&curV)levelSeg.setValue(curV.level);
venueEls.forEach(function(o){
var on=o.v.area?o.v.area===curA:o.v.id===P.venue,locked=groundLocked(o.v.id),peek=o.v.id===peekId;
var lv=on&&o.v.area&&curV?curV:o.v;
if(o.v.area&&o.shown!==lv.id){
o.shown=lv.id;o.el.className=cardClass(lv);o.el.innerHTML='';append(o.el,cardKids(lv));o.el.setAttribute('aria-label',cardLabel(lv));
}
toggle(o.el,'is-on',on);
toggle(o.el,'is-locked',locked);
toggle(o.el,'is-peek',peek);
o.el.setAttribute('aria-checked',on?'true':'false');
if(o.v.premium)o.el.setAttribute('aria-label',o.v.name+(locked?', locked: '+((TC.Grounds&&TC.Grounds.LINE)||'included with any purchase'):', a premium ground'));
if(peek){venuePeek.innerHTML='';venuePeek.appendChild(groundPeek(o.v));scrollTo(o.el);}
if(!on)return;
setText(venueBlurb,lv.blurb||'');
venuePitch.innerHTML='';
var pt=lv.pitch,QR=quickReport(lv.id);
if(QR){


var qp=QR.prof||{},qw=(QR.words||[]).slice(0,2);
append(venuePitch,[h('span','vp-kind',{text:QR.name}),pitchMeter('PACE',qp.pace),pitchMeter('SPIN',qp.spin),pitchMeter('BOUNCE',qp.bounce),
h('span','vp-words',null,[qw.length?h('span',null,{text:qw.join(' · ')+(QR.ball?' · ':'')}):null,
QR.ball?h('span','pt-ball-dot is-'+QR.ball.kind,{'aria-hidden':'true'}):null,QR.ball?h('span',null,{text:QR.ball.name+' BALL'}):null])]);
venuePitch.setAttribute('aria-label',QR.name+': pace '+Math.round((qp.pace||0)*10)+', spin '+Math.round((qp.spin||0)*10)+', bounce '+
Math.round((qp.bounce||0)*10)+' out of 10. '+qw.join(', ')+(QR.ball?'. The ball: '+QR.ball.name:''));
}else if(pt){
append(venuePitch,[h('span','vp-kind',{text:(pt.kind?upper(pt.kind)+' ':'')+'PITCH'}),pitchMeter('PACE',pt.pace),pitchMeter('SPIN',pt.spin),pitchMeter('BOUNCE',pt.bounce)]);
venuePitch.setAttribute('aria-label',(pt.kind||'')+' pitch: pace '+Math.round((pt.pace||0)*10)+', spin '+Math.round((pt.spin||0)*10)+', bounce '+Math.round((pt.bounce||0)*10)+' out of 10');
}
venuePitch.hidden= !pt|| !!peekId;
if(!peekId)scrollTo(o.el);
});
paintCur();
syncSummary();

function scrollTo(el){
if(!venueGroup.classList.contains('is-scroll'))return;
later(function(){
var gl=venueGroup.scrollLeft,gw=venueGroup.clientWidth,x0=el.offsetLeft-venueGroup.offsetLeft,x1=x0+el.offsetWidth;
var to=x0<gl+8||x1>gl+gw-8?x0-8:gl;
if(to!==gl){try{venueGroup.scrollTo({left:to,behavior:user&& !reducedMotion()?'smooth':'auto'});}catch(e){venueGroup.scrollLeft=to;}}
},user?0:60);
}
}


var diffNote=null;
var diffSeg=TC.Diff.picker({value:P.difficulty,label:'Difficulty',onPick:function(v){P.difficulty=v;syncDiff();}})||
segmented(DIFFS.map(function(x){return{id:x.id,label:x.name.toUpperCase()};}),P.difficulty,function(v){P.difficulty=v;syncDiff();},'Difficulty');
function syncDiff(){syncSummary();}


var summary=h('p','panel-summary num');
var start=btn('btn-primary btn-block',[h('span',null,{text:'START MATCH'}),icon('play','btn-play-ic')],function(){
var mode=P.mode;
var overs=mode==='chase'?P.overs:mode==='batbowl'?P.bbOvers:mode==='superover'?1:Infinity;
var cfg={mode:mode,overs:overs,wickets:mode==='batbowl'?bbWickets(P.bbOvers):modeWickets(mode,P.overs),team:P.team,opponent:P.opponent,venue:P.venue,difficulty:P.difficulty,seed:P.seed};
var partial={team:P.team,opponent:P.opponent,venue:P.venue,difficulty:P.difficulty};
if(mode==='chase')partial.overs=P.overs;
S.settings.mode=mode;
pushSettings(partial);
call('onStart',cfg);
});
start.setAttribute('data-primary','');

function syncMode(){
modeEls.forEach(function(b){
var on=b.getAttribute('data-id')===P.mode;
toggle(b,'is-on',on);
b.setAttribute('aria-checked',on?'true':'false');
});
MODES.forEach(function(x){if(x.id===P.mode)setText(modeNote,x.desc);});
oversSec.hidden=P.mode!=='chase';
bbSec.hidden=P.mode!=='batbowl';
syncSummary();
}
function syncSummary(){
var m=P.mode,bits=[];
MODES.forEach(function(x){if(x.id===m)bits.push(x.name.toUpperCase());});
if(m==='chase')bits.push(P.overs+' OVERS',modeWickets('chase',P.overs)+' WKTS');
else if(m==='batbowl')bits.push(P.bbOvers+' OVERS A SIDE',bbWickets(P.bbOvers)+' WKTS');
else if(m==='superover')bits.push('1 OVER','2 WKTS');
else bits.push('NO LIMITS');
DIFFS.forEach(function(x){if(x.id===P.difficulty)bits.push(x.name.toUpperCase());});
setText(summary,bits.join(' · '));
setText(oversNote,'Lose '+modeWickets('chase',P.overs)+' wickets and it\'s over.');
setText(bbNote,bbWickets(P.bbOvers)+' wickets each. You bat first, then bowl.');
}

var body=h('div','panel-body panel-body--2col',null,[
h('div','col tx-stagger',null,[section('Mode',[modeGroup,modeNote]),oversSec,bbSec,section('Difficulty',[diffSeg,diffNote])]),
h('div','col tx-stagger tx-stagger--late',null,[teamsSec,section('Venue',[venuePick||venueGroup,levelRow,venuePitch,venueBlurb,venuePeek])])
]);
var el=h('div',null,{role:'dialog','aria-label':'Match setup'},h('div','panel panel--wide',null,[
panelHeader('MATCH SETUP',function(){goBack();}),
body,
h('div','panel-foot',null,[summary,start])
]));
syncMode();syncVenue();syncDiff();

var offG=TC.Grounds&&typeof TC.Grounds.on==='function'?TC.Grounds.on(function(){
if(!el.isConnected){if(offG)offG();offG=null;return;}
if(groundLocked(P.venue))P.venue=venues[0].id;
syncVenue();
}):null;
if(offG)onGone(el,function(){if(offG)offG();offG=null;});
return el;
}


var Cal={running:false,t0:0,period:750,taps:[],raf:0,lastBeat: -1,els:null,quiet:false};
function calStop(){
Cal.running=false;
if(Cal.raf)cancelAnimationFrame(Cal.raf);
Cal.raf=0;
}



function buildBackup(){
var msg=h('p','bk-msg',{role:'status','aria-live':'polite'});
var say=function(text,tone){setText(msg,text||'');msg.className='bk-msg'+(tone?' bk-msg--'+tone:'');};
var out=h('textarea','bk-code',{readonly:true,rows:'3',spellcheck:'false','aria-label':'Your save code'});
var inp=h('textarea','bk-code bk-code--in',{rows:'3',spellcheck:'false',autocomplete:'off',autocapitalize:'off',
autocorrect:'off',placeholder:'Paste a save code here','aria-label':'Save code to import'});
var outBox,inBox,armed=false,armT=0;

function selectAll(ta){
try{ta.focus({preventScroll:true});}catch(e){try{ta.focus();}catch(e2){}}
try{ta.select();ta.setSelectionRange(0,ta.value.length);}catch(e){}
}
function fallbackCopy(){
selectAll(out);
var ok=false;
try{ok= !!(document.execCommand&&document.execCommand('copy'));}catch(e){ok=false;}
if(ok)say('Copied. Paste it somewhere safe, like an email to yourself.','ok');
else say('Could not reach the clipboard. The code is selected: long-press it and copy.','warn');
}
function copy(){
var code=out.value;
if(!code)return;
try{
var cb=navigator.clipboard;
if(cb&&typeof cb.writeText==='function'){
var pr=cb.writeText(code);
if(pr&&typeof pr.then==='function'){
pr.then(function(){say('Copied. Paste it somewhere safe, like an email to yourself.','ok');toast('Save code copied');},
function(){fallbackCopy();});
return;
}
}
}catch(e){}
fallbackCopy();
}
function doExport(){
disarm();
inBox.hidden=true;
var code=call('onExportSave');
if(typeof code!=='string'|| !code){
outBox.hidden=true;
say('Nothing to back up yet. Start the Cap Tour first.','warn');
return;
}
out.value=code;
outBox.hidden=false;
say('Your whole Cap Tour in one line. Copy it and keep it somewhere safe.',null);
selectAll(out);
}
function openImport(){
disarm();
outBox.hidden=true;
inBox.hidden=false;
say('Paste a code from another phone or an older save.',null);
try{inp.focus({preventScroll:true});}catch(e){}
}
function disarm(){
armed=false;
clearTimeout(armT);
go.classList.remove('is-armed');
setText(goLabel,'IMPORT');
}
function doImport(){
var code=String(inp.value||'').replace(/\s+/g,'');
if(!code){disarm();say('Paste a code first.','warn');return;}
if(!armed){
armed=true;
go.classList.add('is-armed');
setText(goLabel,'TAP TO REPLACE');
say('This replaces the Cap Tour on this device. Tap again to confirm.','warn');
armT=later(disarm,4500);
return;
}
disarm();
var res=call('onImportSave',code);
if(res&&res.ok){
inp.value='';
inBox.hidden=true;
say('Cap Tour restored: your player and stats are back.','ok');
toast('Save imported');
}else{
say((res&&res.error)?String(res.error):'That code did not work. Check you copied all of it.','bad');
}
}
var copyBtn=btn('btn-secondary btn-sm',[icon('copy'),h('span',null,{text:'COPY'})],copy);
var goLabel=h('span','btn-label',{text:'IMPORT'});
var go=btn('btn-primary btn-sm bk-go',goLabel,doImport);
var cancel=btn('btn-ghost btn-sm','CANCEL',function(){disarm();inp.value='';inBox.hidden=true;say('',null);},{back:true});
outBox=h('div','bk-box',null,[out,h('div','bk-actions',null,[copyBtn])]);
inBox=h('div','bk-box',null,[inp,h('div','bk-actions',null,[cancel,go])]);
outBox.hidden=true;
inBox.hidden=true;
inp.addEventListener('input',function(){if(armed)disarm();});
return h('div','bk',null,[
h('div','set-row',null,[
icon('trophy','set-ic'),
h('div','set-txt',null,[h('span','set-label',{text:'CAP TOUR SAVE'}),h('span','set-sub',{text:'Move it between phones with a code.'})])
]),
h('div','bk-btns',null,[
btn('btn-secondary btn-sm',[icon('upload'),h('span',null,{text:'EXPORT'})],doExport),
btn('btn-ghost btn-sm',[icon('download'),h('span',null,{text:'IMPORT'})],openImport)
]),
outBox,inBox,msg
]);
}

function buildSettings(d){
mergeSettings(d);
var st=S.settings;


var inMatch=S.backTo==='pause'||(S.backTo==='settings'&&S.creditsBack==='pause');
var off=clamp(Math.round(Number(st.inputOffsetMs)||0),-80,80);


var paceNote=h('p','sec-note');
var paceIds=['relaxed','standard','quick'];
var paceNow=paceIds.indexOf(st.pace)>=0?st.pace:'standard';
var showPace=function(v){setText(paceNote,PACE_NOTES[v]||'');};
var paceSeg=segmented(PACE_LABELS.map(function(x){return{id:x.id,label:x.label};}),paceNow,
function(v){showPace(v);pushSettings({pace:v});},'Game pace');
showPace(paceNow);


var Q_LABELS={auto:'AUTO',high:'HIGH',medium:'MEDIUM',low:'LOW',battery:'BATTERY'};
var qNow=optHas('quality',st.quality)?st.quality:'auto';
var fpsOf=function(q){
if(q==='battery')return 30;
if(st.fps===30||st.fps===60)return st.fps;


try{
if(TC.Device&&typeof TC.Device.fpsCap==='function')return TC.Device.fpsCap(q);
return TC.Device&&TC.Device.forQuality&&TC.Device.forQuality(q).profile.fpsCap===30?30:60;
}catch(e){return 60;}
};
var fpsSeg=segmented(optList('fps').filter(function(v){return v===30||v===60;}).map(function(v){return{id:v,label:v+' FPS'};}),
fpsOf(qNow),function(v){st.fps=v;pushSettings({fps:v});},'Frame rate');
var syncFps=function(q){
fpsSeg.setValue(fpsOf(q));
toggle(fpsSeg,'is-muted',q==='battery');
Array.prototype.forEach.call(fpsSeg.children,function(b){b.disabled=q==='battery';});
};


var Q_NOTES={
auto:'Picks the best setting for this phone.',
high:'Shadows and the full crowd. Uses the most power.',
medium:'Looks nearly like HIGH and runs almost as light as LOW.',
low:'The lightest setting. For older phones.',
battery:'Saves battery. Plainer pictures and 30 fps.'
};
var qNote=h('p','sec-note qual-note',{'aria-live':'polite'});
var showQ=function(v){setText(qNote,Q_NOTES[v]||'');};
var qSeg=segmented(optList('quality').map(function(v){return{id:v,label:Q_LABELS[v]||String(v).toUpperCase()};}),
qNow,function(v){st.quality=v;pushSettings({quality:v});syncFps(v);showQ(v);},'Graphics quality','seg--q');
syncFps(qNow);
showQ(qNow);


function volumeRow(ic,label,sub,key,live,preview){
var d0=defaults()[key];
var v0=Math.round(clamp(isNum(st[key])?st[key]:d0,0,1)*100);
var out=h('output','off-val num');
var input=h('input','off-range vol-range',{type:'range',min:'0',max:'100',step:'1',value:String(v0),'aria-label':label});
var show=function(v){setText(out,v+'%');input.style.setProperty('--pct',v+'%');};
input.addEventListener('input',function(){
var v=Math.round(Number(input.value));
show(v);
S.settings[key]=v/100;
try{var A=TC.Audio;if(A&&typeof A[live]==='function')A[live](v/100);}catch(e){}
});
input.addEventListener('change',function(){
var p={};
p[key]=Math.round(Number(input.value))/100;
pushSettings(p);
preview();
});
show(v0);
var wrap=h('div','vol',null,[
h('div','set-row set-row--offset',null,[icon(ic,'set-ic'),h('div','set-txt',null,[h('span','set-label',{text:label}),
sub?h('span','set-sub',{text:sub}):null]),out]),
h('div','off-slider',null,input)
]);
wrap.__input=input;
return wrap;
}

var volMaster=null,volCrowd=null,volMusic=null,volComm=null,volBox=null;
function makeVols(){
volMaster=volumeRow('level','MASTER VOLUME',null,'volume','setVolume',function(){sfx('bat_good',{intensity:0.8});});
volCrowd=volumeRow('crowd','CROWD','The murmur, the cheers, the groans.','crowdVolume','setCrowdVolume',
function(){sfx('crowd_cheer',{intensity:0.45});});

volMusic=volumeRow('music','MUSIC','Matchday Cricket anthem theme song.','musicVolume','setMusicVolume',function(){});
volComm=volumeRow('sound','COMMENTARY VOLUME','Match commentary clips.','commentaryVolume','setCommentaryVolume',function(){
try{if(TC.CommentaryAudio&&typeof TC.CommentaryAudio.setVolume==='function'){TC.CommentaryAudio.setVolume(S.settings.commentaryVolume);TC.CommentaryAudio.play('six_huge',{force:true});}}catch(e){}
});
var commInp=volComm.__input;
commInp.addEventListener('input',function(){
try{if(TC.CommentaryAudio&&typeof TC.CommentaryAudio.setVolume==='function')TC.CommentaryAudio.setVolume(Math.round(Number(commInp.value))/100);}catch(e){}
});
volBox=h('div','vols',null,[volMaster,volCrowd,volMusic,volComm]);
syncVols(st.sound!==false);
return volBox;
}
var commLangNote=null;
function syncCommLangNote(lang){
if(!commLangNote)return;
var CA=TC.CommentaryAudio;
var cnt=CA&&typeof CA.clipCount==='function'?CA.clipCount(lang):0;
if(lang==='hi'){
setText(commLangNote,cnt>0?('Hindi commentary pack ready ('+cnt+' clips).'):'Hindi pack isn\u2019t uploaded yet \u2014 ready for your 2 Hindi files.');
}else{
setText(commLangNote,cnt>0?('English commentary pack ready ('+cnt+' clips).'):'English commentary pack isn\u2019t uploaded yet \u2014 re-upload com_01 & com_02 to activate.');
}
}
function syncVols(on){
if(!volBox)return;
toggle(volBox,'is-muted',!on);
[volMaster,volCrowd,volMusic,volComm].forEach(function(w){if(w&&w.__input)w.__input.disabled= !on;});
if(volComm&&volComm.__input&&S.settings.commentary===false)volComm.__input.disabled=true;
}




var offVal=h('output','off-val off-val--word');
var slider=h('input','off-range',{type:'range',min:'-80',max:'80',step:'1',value:String(off),'aria-label':'Manual timing'});
function showOff(v){
v=Math.round(v);
setText(offVal,offWord(v));
slider.setAttribute('aria-valuetext',offWord(v).toLowerCase());
slider.style.setProperty('--pct',((v+80)/160*100).toFixed(1)+'%');
}
slider.addEventListener('input',function(){var n=offNotch(Number(slider.value));if(Number(slider.value)!==n)slider.value=String(n);showOff(n);});
slider.addEventListener('change',function(){pushSettings({inputOffsetMs:Math.round(Number(slider.value))});});
showOff(off);
function applyOffset(v){
v=clamp(Math.round(v),-80,80);
slider.value=String(v);showOff(v);
pushSettings({inputOffsetMs:v});
}


var calBall=h('span','cal-ball',{html:ICONS.ball,'aria-hidden':'true'});
var calGround=h('span','cal-ground',{'aria-hidden':'true'});
var calCount=h('span','cal-count num');
var calMsg=h('p','cal-msg');
var calPips=h('span','cal-pips',{'aria-hidden':'true'});
var calPad=h('button','cal-pad',{type:'button','aria-label':'Tap when the ball lands'},[
h('span','cal-stage',null,[calBall,calGround]),
h('span','cal-hint',{text:'TAP WHEN IT HITS THE GROUND'}),
h('span','cal-foot',null,[calPips,calCount])
]);
var calApply=btn('btn-primary btn-sm','APPLY',function(){if(Cal.suggest!==undefined){applyOffset(Cal.suggest);toast('Manual timing: '+offWord(Cal.suggest)+'.');calReset();}});
var calAgain=btn('btn-ghost btn-sm','AGAIN',function(){calBegin();});
var calActions=h('div','cal-actions',null,[calAgain,calApply]);
var calStart=btn('btn-secondary btn-sm cal-start',[icon('play'),h('span',null,{text:'TAP-ALONG CHECK'})],function(){calBegin();});
var offReset=btn('btn-ghost btn-sm off-reset','RESET',function(){applyOffset(0);calReset();},{label:'Set manual timing back to as is'});
var calBox=h('div','cal',null,[h('div','cal-row',null,[calStart,offReset]),calPad,calMsg,calActions]);

function offWord(v){return offWords(v);}
function renderPips(){
calPips.innerHTML='';
for(var i=0;i<8;i++)calPips.appendChild(h('i',i<Cal.taps.length?'is-on':''));
setText(calCount,Cal.taps.length+' / 8');
}
function calReset(){
calStop();
calBox.className='cal';
setText(calMsg,'');
}

function calQuiet(){
try{var A=TC.Audio;return!!(A&&typeof A.lagRoute==='function'&&A.lagRoute());}catch(e){return false;}
}
function calBegin(){
calStop();
Cal.taps=[];
Cal.suggest=undefined;
Cal.t0=now()+Cal.period;
Cal.lastBeat= -1;
Cal.running=true;


Cal.quiet=calQuiet();
calBox.className='cal is-running';
setText(calMsg,Cal.quiet?'Eight taps. Watch the ball. Bluetooth sound runs late, so the bounce is off.':'Eight taps. Watch the ball, not your thumb.');
renderPips();
calPad.focus();
var loop=function(){
if(!Cal.running)return;
if(!document.body.contains(calPad)){calStop();return;}
var t=now();
var ph=(t-Cal.t0)/Cal.period;
var beat=Math.floor(ph);
if(ph>=0&&beat>Cal.lastBeat){Cal.lastBeat=beat;if(!Cal.quiet)sfx('bounce');restartAnim(calGround,'is-hit');}
var frac=ph-Math.floor(ph);
var y=ph< -0.5?1:1-Math.pow(2*frac-1,2);
if(ph<0)y=Math.min(1,-ph*2);
var squash=ph>=0?Math.exp(-frac*26):0;
calBall.style.transform='translate(-50%, '+(-y*58).toFixed(1)+'px) scale('+(1+squash*0.22).toFixed(3)+','+(1-squash*0.2).toFixed(3)+')';
Cal.raf=requestAnimationFrame(loop);
};
Cal.raf=requestAnimationFrame(loop);
}
function calTap(t){
if(!Cal.running)return;
var rel=(t-Cal.t0)/Cal.period;
var k=Math.round(rel);
if(k<0)return;
var err=t-(Cal.t0+k*Cal.period);
if(Math.abs(err)>Cal.period*0.4){setText(calMsg,'That one was a guess. Try again on the bounce.');return;}
Cal.taps.push(err);
renderPips();
if(Cal.taps.length>=8){
calStop();
var sum=0;Cal.taps.forEach(function(x){sum+=x;});
var mean=sum/Cal.taps.length;
var sug=clamp(-Math.round(mean),-80,80);
Cal.suggest=sug;
calBox.className='cal is-done';

var miss=offMiss(mean);
setText(calMsg,miss?'You tap '+miss+'. Suggested: '+offWord(sug)+'.':'Dead on. Leave it '+offWord(0)+'.');
}
}
calPad.addEventListener('pointerdown',function(ev){
if(ev.button!==undefined&&ev.button>0)return;
ev.preventDefault();
calTap(evTime(ev));
restartAnim(calPad,'is-flash');
});
calPad.addEventListener('keydown',function(ev){
if(ev.repeat)return;
if(ev.key===' '||ev.key==='Enter'||ev.key==='Spacebar'){ev.preventDefault();ev.stopPropagation();calTap(evTime(ev));restartAnim(calPad,'is-flash');}
});
calPad.addEventListener('click',function(ev){ev.preventDefault();});


var cp=ctlPrefs(st);




var BA0=TC.BatAdv||null;
var BC_NOTES=BA0&&BA0.SCHEME_NOTES?BA0.SCHEME_NOTES:{
normal:'LEG, OFF or BLOCK. Tap one as the ball arrives.',
swipe:'Swipe where you want it to go as the ball arrives. Tap to block.',
advanced:'Aim with the stick, pick a shot, press PLAY on time.'
};
var BC_SHARED=BA0&&BA0.SCHEME_SHARED?BA0.SCHEME_SHARED:'Same leaderboards. Change it any time.';


var bcNoteT=h('span','sec-note-t');
var bcShared=h('span','sec-note--bc',{text:' '+BC_SHARED});
var bcNote=h('p','sec-note sec-note--scheme',null,[bcNoteT,bcShared]);
var bcNow=st.batControls==='advanced'||st.batControls==='swipe'?st.batControls:'normal';

var BC_LABELS=BA0&&BA0.SCHEME_LABELS?BA0.SCHEME_LABELS:{normal:'TAP',swipe:'SWIPE',advanced:'AIM'};
var BC_ORDER=BA0&&BA0.ORDER?BA0.ORDER:['normal','swipe','advanced'];
var bcSeg=segmented(BC_ORDER.map(function(v){return{id:v,label:BC_LABELS[v]};}),bcNow,function(v){
setText(bcNoteT,BC_NOTES[v]||'');
mergeSettings({batControls:v});
camGate(v);
try{if(TC.Game&&typeof TC.Game.setBatControls==='function')TC.Game.setBatControls(v);else call('onSettings',{batControls:v});}catch(e){call('onSettings',{batControls:v});}
},'Batting controls');
setText(bcNoteT,BC_NOTES[bcNow]);

var RN_NOTES={auto:'Your batters run by themselves and never take a risk.',manual:'You call every run. You can score more, but you can be run out.'};
var rnNow=st.running==='manual'?'manual':'auto',rnNote=h('p','sec-note',{text:RN_NOTES[rnNow]});
var rnSeg=segmented([{id:'auto',label:'AUTO'},{id:'manual',label:'MANUAL'}],rnNow,function(v){setText(rnNote,RN_NOTES[v]);pushSettings({running:v});},'Running between the wickets');

var CAM_NOTES={
classic:'Behind the batter, the bowler running in at you.',
tv:'High behind the bowler, like on TV. Stand cameras follow the shot.',
pro_low:'Low helmet-line behind the batter for dramatic bounce & pace.',
wide:'Wide elevated stadium view showing the full ring and crowd.',
bowler_close:'Tight broadcast telephoto lens behind the bowler.',
side_on:'Side-on coaching angle to watch swing, seam & footwork.'
};
var CAM_OPTS=[
{id:'classic',label:'CLASSIC'},
{id:'tv',label:'TV'},
{id:'pro_low',label:'PRO LOW'},
{id:'wide',label:'WIDE'},
{id:'bowler_close',label:'CLOSE TV'},
{id:'side_on',label:'SIDE-ON'}
];
var camCur=CAM_NOTES[st.camera]?st.camera:'classic';
var camNote=h('p','sec-note');
var camSeg=segmented(CAM_OPTS,camCur,
function(v){setText(camNote,CAM_NOTES[v]||'');pushSettings({camera:v});},'Camera','seg--cams');
camSeg.style.display='';
setText(camNote,CAM_NOTES[camCur]||'');

function camGate(){
var cur=S.settings&&CAM_NOTES[S.settings.camera]?S.settings.camera:'classic';
camSeg.style.display='';
setText(camNote,CAM_NOTES[cur]||'');
}
camGate(bcNow);

var sizeSeg=segmented(optList('controlSize').filter(function(v){return!!CTL_SCALE[v];}).map(function(v){return{id:v,label:String(v).toUpperCase()};}),cp.controlSize,
function(v){pushSettings({controlSize:v});},'Button size');


var AIM_STICK_LABELS={m:'NORMAL',l:'LARGE',xl:'EXTRA LARGE'};
var aimSeg=segmented(optList('aimStick').map(function(v){return{id:v,label:AIM_STICK_LABELS[v]||String(v).toUpperCase()};}),cp.aimStick,
function(v){pushSettings({aimStick:v});},'Aim stick size','seg--aimstick');

var inApp= !!nativeOrient();

var ORIENT_NOTES=inApp?{
auto:'Turns with your '+(vpShort()>=600?'tablet':'phone')+'. The rotation lock wins.',
portrait:'Upright, always.',
landscape:'On its side, either way round.'
}:{
auto:'Turns with your screen.',
portrait:'Upright in full screen. Otherwise it follows your screen.',
landscape:'On its side in full screen. Otherwise it follows your screen.'
};
var orientNote=h('p','sec-note');
var orientSeg=orientUseful()?segmented([{id:'auto',label:'AUTO'},{id:'portrait',label:'PORTRAIT'},{id:'landscape',label:'LANDSCAPE'}],
orientPref(),function(v){setText(orientNote,ORIENT_NOTES[v]||'');setOrientation(v);},'Orientation','seg--orient'):null;
setText(orientNote,ORIENT_NOTES[orientPref()]||'');


var LG=TC.Lang,langNote=h('p','sec-note'),langSeg=null;
if(LG&&typeof LG.choices==='function'&& !inMatch){


var langNow=LG.code(),langAsk=null;
var langAskClose=function(){
if(langAsk&&langAsk.parentNode)langAsk.parentNode.removeChild(langAsk);
langAsk=null;
};
langSeg=segmented(LG.choices(),langNow,function(v){
langAskClose();
if(v===langNow){setText(langNote,'The menus, the match and the careers.');return;}
setText(langNote,v==='hi'?'The game restarts in Hindi. It takes about 10 seconds.':'The game restarts in English. It takes about 10 seconds.');
langAsk=h('div','lang-ask',null,[
btn('btn-ghost btn-sm lang-ask-no','CANCEL',function(){
langAskClose();
langSeg.setValue(langNow);
setText(langNote,'The menus, the match and the careers.');
},{back:true}),
btn('btn-primary btn-sm lang-ask-go','RESTART',function(ev,el){
if(!LG.set(v))return;
el.disabled=true;
setText(langNote,v==='hi'?'\u0939\u093f\u0928\u094d\u0926\u0940 \u092e\u0947\u0902 \u092b\u093f\u0930 \u0938\u0947 \u0936\u0941\u0930\u0942 \u0939\u094b \u0930\u0939\u093e \u0939\u0948\u2026':'Starting again in English\u2026');
setTimeout(function(){try{window.location.reload();}catch(e){}},450);
})
]);
if(langNote.parentNode)langNote.parentNode.insertBefore(langAsk,langNote.nextSibling);
},'Language','seg--lang');
setText(langNote,'The menus, the match and the careers.');
}
function pctRow(ic,label,sub,v0,min,fmt,onInput,onChange){
var out=h('output','off-val num');
var input=h('input','off-range vol-range',{type:'range',min:String(min),max:'100',step:'5',value:String(v0),'aria-label':label});
var show=function(v){setText(out,fmt(v));input.style.setProperty('--pct',((v-min)/(100-min)*100).toFixed(1)+'%');};
input.addEventListener('input',function(){var v=Math.round(Number(input.value));show(v);if(onInput)onInput(v);});
input.addEventListener('change',function(){onChange(Math.round(Number(input.value)));});
show(v0);
var wrap=h('div','vol',null,[
h('div','set-row set-row--offset',null,[icon(ic,'set-ic'),h('div','set-txt',null,[h('span','set-label',{text:label}),
sub?h('span','set-sub',{text:sub}):null]),out]),
h('div','off-slider',null,input)
]);
wrap.__input=input;
return wrap;
}
var opRow=pctRow('opacity','BUTTON OPACITY','See-through buttons. They still work the same.',Math.round(cp.controlOpacity*100),Math.round(optList('controlOpacity')[0]*100),
function(v){return v+'%';},
function(v){S.settings.controlOpacity=v/100;applyControlPrefs(null);},
function(v){pushSettings({controlOpacity:v/100});});
var hsRow=pctRow('haptics','HAPTICS STRENGTH',null,Math.round(cp.hapticsStrength*100),0,
function(v){return v?v+'%':'OFF';},null,
function(v){
pushSettings({hapticsStrength:v/100});
try{if(v>0&&TC.Input&&typeof TC.Input.vibrate==='function')TC.Input.vibrate('hit');}catch(e){}
});
function syncHaptics(on){toggle(hsRow,'is-muted',!on);hsRow.__input.disabled= !on;}
syncHaptics(st.haptics!==false);


var AT=TC.Input&&TC.Input.autoTiming?TC.Input.autoTiming:null;
function atText(){

var l=AT.learned(),ms=Math.round(l.ms),head='The game adjusts for your phone\u2019s touch delay. ';
if(!l.on)return'Off. Every tap counts exactly when you make it.';
if(l.n<AT.AT.MIN)return head+'Still learning from your shots.';
if(Math.abs(ms)<AT.AT.DEAD)return head+'Right now there is nothing to adjust.';
return head+'Learned: your taps land a touch '+(ms<0?'late':'early')+', so it allows for that.';
}
var atSub=AT?h('span','set-sub',{text:atText()}):null;
var atRows=AT?[
h('div','set-row',null,[icon('offset','set-ic'),h('div','set-txt',null,[h('span','set-label',{text:'AUTO TIMING'}),atSub]),
switchBtn(AT.isOn(),'Auto timing',function(v){AT.setOn(v);setText(atSub,atText());})]),
h('div','set-row',null,[icon('restart','set-ic'),h('div','set-txt',null,[h('span','set-label',{text:'RESET AUTO TIMING'}),
h('span','set-sub',{text:'Relearns after the next ball.'})]),
confirmBtn('btn-ghost btn-sm','RESET','TAP TO RESET',function(){AT.reset();setText(atSub,atText());toast('Auto timing reset. It learns again from your next shot.');})])
]:null;


function resetBtn(){
return confirmBtn('btn-danger btn-sm','RESET','CONFIRM WIPE',function(){
S.records=null;
pushSettings({resetRecords:true});
toast('Records wiped.');
});
}
function backupMake(){return tourOn()?buildBackup():null;}


function silentNote(){
var n=TC.Audio&&typeof TC.Audio.SILENT_NOTE==='string'?TC.Audio.SILENT_NOTE:'';
return n||'Sound plays even when your phone is on silent. This switch mutes it.';
}
function row(ic,label,sub,control){
return h('div','set-row',null,[
icon(ic,'set-ic'),
h('div','set-txt',null,[h('span','set-label',{text:label}),sub?h('span','set-sub',{text:sub}):null]),
control
]);
}



function soundTestSec(){
var A=TC.Audio;
if(!A||typeof A.canCompare!=='function'|| !A.canCompare())return null;
var items=[{id:'classic',label:'CLASSIC'},{id:'new',label:'NEW'}];
function seg(group,aria,preview){
return segmented(items,A.getStyle(group),function(v){
A.setStyle(group,v);
if(preview)setTimeout(preview,150);
},aria);
}
return section('Sound test',[
row('music','MUSIC','The menu theme: synthesised, or played on real instruments.',null),
seg('music','Music: classic or new'),
row('sound','UI SOUNDS','Purchases, card swishes, page flips.',null),
seg('ui','Menu sounds: classic or new',function(){sfx('purchase');}),
row('crowd','CROWD','The crowd and the ground around you.',null),
seg('crowd','Crowd: classic or new',function(){sfx('crowd_cheer',{intensity:0.6});})
],'sec--soundtest');
}


function shopSec(){
var SU=TC.StoreUI,Sto=TC.Store;
if(!SU||typeof SU.shop!=='function'|| !Sto)return null;
var E0={};
try{E0=Sto.entitlements?Sto.entitlements()||{}:{};}catch(e){E0={};}
var mine=[E0.full?'the Full Game':'',E0.manager?'the Manager Career':''].filter(Boolean);
var shopSub=E0.founders?'Founder: everything is yours.':mine.length?'Yours: '+mine.join(' and ')+'.':'One-time purchases. No subscriptions.';
var privOn=false,web=false;
try{privOn=typeof Sto.privacyRequired==='function'&& !!Sto.privacyRequired();}catch(e2){privOn=false;}
try{web=typeof Sto.billingAvailable==='function'&& !Sto.billingAvailable();}catch(e3){web=false;}
return section('The shop',[
row('bag','THE SHOP',shopSub,btn('btn-secondary btn-sm set-go',[h('span',null,{text:'OPEN'}),icon('next')],function(){SU.shop({context:'settings'});},{label:'Open the shop'})),
row('restart','RESTORE PURCHASES',web?'Restoring is done in the Android app, through Google Play.':'Brings back what you bought.',
btn('btn-secondary btn-sm set-go',[h('span',null,{text:'RESTORE'})],function(){
if(web){toast('Restoring is done in the Android app, through Google Play.');return;}
if(typeof SU.restore==='function')SU.restore();
},{label:'Restore purchases'})),
privOn?row('eye','PRIVACY OPTIONS','What the adverts may know about you.',
btn('btn-secondary btn-sm set-go',[h('span',null,{text:'OPEN'})],function(){if(typeof SU.privacy==='function')SU.privacy();},{label:'Privacy options'})):null,
h('div','set-row',null,[icon('list','set-ic'),h('div','set-txt',null,[h('span','set-label',{text:'PRIVACY POLICY'}),
h('span','set-sub',{text:'Opens in your browser.'})]),
h('a','btn btn-secondary btn-sm set-go set-policy',{href:PRIVACY_URL,target:'_blank',rel:'noopener','aria-label':'The privacy policy, in your browser'},[h('span',null,{text:'READ'}),icon('next')])])
],'sec--shop');
}
var advBody=h('div','adv-body',{id:'tc-adv-body'},[
h('div','set-row set-row--offset',null,[
icon('offset','set-ic'),
h('div','set-txt',null,[h('span','set-label',{text:'MANUAL TIMING'}),
h('span','set-sub',{text:'Slide to EARLIER if your shots are always late, to LATER if early.'})]),
offVal
]),

h('div','off-slider',null,[slider,
h('div','off-notches',{'aria-hidden':'true'},OFF_NOTCHES.map(function(n){return h('i',n===0?'is-mid':null,{style:{left:((n+80)/160*100).toFixed(1)+'%'}});})),
h('div','off-scale',{'aria-hidden':'true'},[h('span',null,{text:'EARLIER'}),h('span',null,{text:'AS IS'}),h('span',null,{text:'LATER'})])]),
calBox
]);


var openT= !!(d&&d.openTiming);
var advOpen=off!==0||openT;
var advToggle=h('button','adv-toggle',{type:'button','aria-expanded':advOpen?'true':'false','aria-controls':'tc-adv-body'},[

icon('offset','set-ic'),h('span','adv-toggle-t',{text:'BATTING TIMING'}),h('span','adv-toggle-sub',{text:AT?'By hand, on top of AUTO TIMING':'Set it by hand'}),icon('next','adv-chev')
]);
var advSec=h('section','sec sec--adv'+(advOpen?' is-open':''),null,[advToggle,advBody]);
advBody.hidden= !advOpen;
advToggle.addEventListener('click',function(){
advOpen= !advOpen;
sfxAlt('ui_toggle','ui_tap');
advBody.hidden= !advOpen;
toggle(advSec,'is-open',advOpen);
advToggle.setAttribute('aria-expanded',advOpen?'true':'false');
if(!advOpen)calReset();
});


var SIM_LABELS={'2x':'2×','3x':'3×','4x':'4×',instant:'INSTANT'};
var SIM_NOTES={
'2x':'Twice real speed.',
'3x':'Three times real speed. The house speed.',
'4x':'Four times real speed.',
instant:'Straight to your next ball.'
};
var simNote=h('p','sec-note');
var simNow=optHas('simSpeed',st.simSpeed)?st.simSpeed:'3x';
var simSeg=segmented(optList('simSpeed').map(function(v){return{id:v,label:SIM_LABELS[v]||String(v).toUpperCase()};}),simNow,
function(v){setText(simNote,SIM_NOTES[v]||'');pushSettings({simSpeed:v});},'Pro sim speed');
setText(simNote,SIM_NOTES[simNow]||'');

var capNow=st.capCalls==='all'||st.capCalls==='none'?st.capCalls:'key';
var capSeg=segmented([{id:'all',label:'ALL'},{id:'key',label:'KEY'},{id:'none',label:'AUTO-CAPTAIN'}],capNow,
function(v){pushSettings({capCalls:v});},"Captain's calls");
var motionSw=switchBtn(reducedMotion(),'Reduce motion',function(v){
setReduceMotion(v);
pushSettings({reduceMotion:v});
toast(v?'Motion reduced. Menus just appear now.':'Full motion. Everything slides again.');
});


var cbSw=switchBtn(st.cbTiming===true,'Colour-blind timing colours',function(v){pushSettings({cbTiming:v});applyA11y();});
var ltSw=switchBtn(st.largeText===true,'Large text',function(v){pushSettings({largeText:v});applyA11y();});

var nhSw=switchBtn(st.noHolds===true,'No holds',function(v){pushSettings({noHolds:v});applyA11y();});
var hcSw=switchBtn(st.highContrast===true,'High contrast',function(v){pushSettings({highContrast:v});applyA11y();});
var bbSw=switchBtn(st.bigButtons===true,'Bigger buttons',function(v){pushSettings({bigButtons:v});applyA11y();});


function rostersRow(){
return TC.ProUI&&typeof TC.ProUI.rosterEditor==='function'
?row('list','NAMES','Rename any player or side, in every mode. Share them as a pack.',
btn('btn-secondary btn-sm set-go',[h('span',null,{text:'EDIT'}),icon('next')],function(){
try{S.rosterOpen=true;TC.ProUI.rosterEditor();}catch(e){S.rosterOpen=false;if(window.console)console.error('[TC.UI] rosterEditor',e);}
},{label:'Edit the names',fid:'set-names'}))
:null;
}


function pgSecMake(){
var PGm=TC.PlayGames,Ach=TC.Achievements,pgSec=null;
if(PGm&&Ach&& !inMatch){
var aSum=Ach.summary(),aAll=aSum.all||aSum,pst=PGm.status(),ago=pst.last&&pst.last.at?Math.max(0,Math.round((Date.now()-pst.last.at)/60000)):null;

var refusedSub=pst.state!=='in'&&typeof PGm.refusedText==='function'?PGm.refusedText():null;

var rst=pst.state==='in'?pst.restore:null;
var cloudSub=pst.state==='off'?'Not in this version of the game.':refusedSub?refusedSub:pst.state!=='in'?'Sign in to keep your career safe in Google Play Games.'
:rst==='offer'?'Your career in Google Play Games is ready to restore.'
:rst==='ask'?(pst.why==='other'?'Google Play Games has another career. Choose which to keep.':'A save with more matches is in Google Play Games.')

:pst.err&&pst.err.code==='too_big'&& !(pst.last&&pst.last.at>pst.err.at)?'Too big for Google Play Games. Save a backup file below.'
:pst.err&&pst.err.code!=='offline'&&pst.err.code!=='timeout'&& !(pst.last&&pst.last.at>pst.err.at)?'Google Play Games stopped saving. Tap CHECK to try again.'
:pst.last&&pst.last.slim&&ago!==null?'Saved to Google Play Games '+(ago<1?'just now':ago<60?ago+' min ago':ago<1440?Math.round(ago/60)+' h ago':Math.round(ago/1440)+' days ago')+', without the worlds (too big). The backup file keeps everything.'
:ago===null?'Your career is kept in Google Play Games after each save.'
:'Saved to Google Play Games '+(ago<1?'just now.':ago<60?ago+' min ago.':ago<1440?Math.round(ago/60)+' h ago.':Math.round(ago/1440)+' days ago.');
pgSec=section(PGm.platform()==='android'?'Google Play Games':'Progress',[
row('star','ACHIEVEMENTS',aAll.unlocked+' of '+aAll.total+' · '+aAll.points+' points.',
btn('btn-secondary btn-sm set-go',[h('span',null,{text:'VIEW'}),icon('next')],function(){PGm.showAchievements();},{label:'Achievements'})),

TC.LeaderboardsUI&&TC.LeaderboardsUI.open?(function(r){r.classList.add('set-row--boards');return r;})(row('podium','LEADERBOARDS','Every mode, by difficulty. The Daily Challenge.',
btn('btn-secondary btn-sm set-go',[h('span',null,{text:'VIEW'}),icon('next')],function(){TC.LeaderboardsUI.open('settings');},{label:'Leaderboards'})))
:PGm.hasLeaderboards()?row('list','LEADERBOARDS','The Daily Challenge, career runs, career wickets.',
btn('btn-secondary btn-sm set-go',[h('span',null,{text:'VIEW'}),icon('next')],function(){PGm.showLeaderboards();},{label:'Leaderboards'})):null,
PGm.platform()==='android'&&pst.state!=='off'?row('upload','CLOUD SAVE',cloudSub,pst.state==='in'
?btn('btn-secondary btn-sm set-go',[h('span',null,{text:rst==='offer'?'RESTORE':rst==='ask'?'CHOOSE':'CHECK'})],function(){PGm.check(true);},
{label:rst==='offer'?'Restore your career from Google Play Games':rst==='ask'?'Choose which save to keep':'Check the cloud save'})
:btn('btn-secondary btn-sm set-go',[h('span',null,{text:'SIGN IN'})],function(){
if(typeof PGm.signingIn==='function'&&PGm.signingIn())return;
PGm.signIn().then(function(ok){

toast(ok?'Signed in to Google Play Games.':(typeof PGm.refusedText==='function'&&PGm.refusedText())||'Not signed in. Your progress stays on this '+(TC.Native&&TC.Native.deviceWord?TC.Native.deviceWord():'phone')+'.');
});
},{label:'Sign in to Google Play Games'})):null
],'sec--pgs');
}
return pgSec;
}
var remindPaint=null,remindWired=false;
function remindSecMake(){
var NfT=TC.Notify;
if(!(NfT&&typeof NfT.supported==='function'&&NfT.supported()&& !inMatch))return null;
var isBlocked=function(){try{return typeof NfT.blocked==='function'&&NfT.blocked()===true;}catch(e){return false;}};
var subOk='One a day at most. Never 21:00 to 09:00.',subBlocked="Blocked in your phone's settings. Tap to allow.";
var r=null,ctl=null,sub=null,shown=null;



function make(b){
if(b){
var off=h('button','switch switch--blocked',{type:'button',role:'switch','aria-checked':'false','aria-label':"Reminders, blocked in your phone's settings"},[
h('span','switch-track',null,h('span','switch-thumb')),
h('span','switch-txt',{text:'OFF'})
]);
off.addEventListener('click',function(){sfxAlt('ui_toggle','ui_tap');try{NfT.openSettings();}catch(e){}});
return off;
}


var waitsAsk=false;
try{waitsAsk=typeof NfT.needsAsk==='function'&&NfT.needsAsk()===true;}catch(eW){waitsAsk=false;}
return switchBtn(NfT.enabled()&& !waitsAsk,'Reminders',function(v){
NfT.setEnabled(v);

if(v)NfT.ask('settings').then(function(){try{if(TC.DailyUI)TC.DailyUI.refreshNotify();}catch(e){}shown=null;paint();},function(){});
});
}
function paint(){
var b=isBlocked();
if(shown===b|| !r)return;
shown=b;
if(sub)setText(sub,b?subBlocked:subOk);
var nu=make(b);
if(ctl&&ctl.parentNode===r)r.replaceChild(nu,ctl);
ctl=nu;
}
ctl=make(isBlocked());
shown=isBlocked();
r=row('gift','REMINDERS',shown?subBlocked:subOk,ctl);
sub=r.querySelector('.set-sub');

r.addEventListener('click',function(ev){
if(!shown||(ctl&&ev&&ev.target&&ctl.contains(ev.target)))return;
sfxAlt('ui_toggle','ui_tap');
try{NfT.openSettings();}catch(e){}
});
remindPaint=function(){if(r&&document.body.contains(r))paint();};
if(!remindWired){
remindWired=true;
var again=function(){if(!document.hidden&&remindPaint)remindPaint();};
document.addEventListener('visibilitychange',again,false);
window.addEventListener('focus',again,false);
}
return section('Reminders',[r],'sec--reminders');
}
function creditsRow(){
var ct=TC.CONTACT||{name:'Rana Umair Nawaz',location:'Lahore, Pakistan',email:'ranaumairnawaz@gmail.com',whatsapp:'+923164851631'};
var r=row('star','ABOUT & CONTACT',ct.name+' · '+ct.location+' · Credits & licences.',
btn('btn-secondary btn-sm set-go',[h('span',null,{text:'VIEW'}),icon('next')],function(){openScreen('credits',null,'settings');},{label:'About and Contact'}));


try{var A=TC.Analytics;if(A&&typeof A.teamHold==='function')A.teamHold(r.querySelector('.set-txt'),function(t){toast(t);});}catch(e){}
return r;
}




function errSecMake(){
var EL=TC.ErrorLog,nErr=EL&&typeof EL.list==='function'?EL.list().length:0;


var errNote=h('span','set-sub',{text:nErr?nErr+(nErr===1?' error':' errors')+' logged on this device. The report carries them.':'What happened, your saves and a picture, in one file you send.'});
return EL&&TC.BugReport?section('Bug reports',[
h('div','set-row',null,[icon('flag','set-ic'),h('div','set-txt',null,[h('span','set-label',{text:'REPORT A PROBLEM'}),errNote]),
btn('btn-secondary btn-sm set-errexp',[icon('upload'),h('span',null,{text:'REPORT'})],function(){TC.BugReport.open({from:'settings'});},{label:'Report a problem'})]),
nErr?h('div','set-row',null,[icon('trash','set-ic'),h('div','set-txt',null,[h('span','set-label',{text:'CLEAR THE LOG'})]),
confirmBtn('btn-ghost btn-sm','CLEAR','TAP TO CLEAR',function(){EL.clear();setText(errNote,'Nothing logged. The game has behaved itself.');toast('Log cleared.');})]):null
],'sec--errlog'):null;
}
var RESETS=[
{id:'controls',label:'CONTROLS',sub:'Your batting controls stay.',
keys:['loftMode','controlSize','aimStick','controlOpacity','swapSides','leftHanded','fixedSides','haptics','hapticsStrength','inputOffsetMs']},
{id:'game',label:'GAME',sub:null,
keys:['pace','skipIntros','shortCelebrations','simSpeed','camera','tvReplays','ultraSlow','ceremony','toss','bcGraphics','clips','fieldAlerts','capCalls','quality','fps']},
{id:'sound',label:'SOUND',sub:null,keys:['sound','volume','crowdVolume','musicVolume','commentary','commentaryLang','commentaryVolume']},
{id:'a11y',label:'COMFORT',sub:null,keys:['cbTiming','largeText','noHolds','highContrast','bigButtons']},
{id:'quick',label:'PLAY NOW SETUP',sub:null,keys:['team','opponent','venue','overs','difficulty']}
];
function resetSecMake(){
return section('Reset settings',RESETS.map(function(g){
return h('div','set-row',null,[icon('restart','set-ic'),h('div','set-txt',null,[h('span','set-label',{text:g.label}),g.sub?h('span','set-sub',{text:g.sub}):null]),
confirmBtn('btn-ghost btn-sm','RESET','TAP TO RESET',function(){
var d0=defaults(),part={};
g.keys.forEach(function(k){if(hasOwn.call(d0,k))part[k]=d0[k];});
pushSettings(part);
if(g.id==='a11y'){setReduceMotion(null);applyA11y(S.settings);}
if(g.id==='controls'||g.id==='a11y')applyControlPrefs(null);
if(g.id==='controls'&&AT){AT.reset();AT.setOn(true);}
if(g.id==='controls'&&TC.MoveButtons)TC.MoveButtons.reset();
if(g.id==='controls')setOrientation(orientDefault());
toast(g.label.charAt(0)+g.label.slice(1).toLowerCase()+': back to how it came.');
var keepBack=S.backTo;
S.navDir='fade';
showScreen('settings',S.settings);
S.backTo=keepBack;
})]);
}),'sec--reset');
}
var TABS=[{id:'controls',label:'CONTROLS'},{id:'game',label:'GAME'},{id:'sound',label:'SOUND'},{id:'more',label:'MORE'}];


var panes={
controls:function(){return[






section('How you play',[
row('stick','HOW YOU BAT',null,null),bcSeg,bcNote,
row('play','RUNNING',null,null),rnSeg,rnNote,


!inMatch&&S.handlers&&S.handlers.onFirstSix?row('play','LEARN TO BAT','The tutorial: AIM, SWIPE and TAP.',
btn('btn-secondary btn-sm set-tut',[icon('play'),h('span',null,{text:'PLAY'})],function(){learnOpen('settings_controls');call('onFirstSix');},{label:'Learn to bat: the tutorial',fid:'set-learn-bat'})):null
],'sec--controls sec--scheme'),




atRows?section('Timing',atRows,'sec--autotiming'):null,
advSec,


section('Comfort',[
row('gfx','COLOUR-BLIND TIMING','Blue is perfect timing, orange is a bit off, dark is a miss.',cbSw),
row('text','LARGE TEXT',null,ltSw),
row('eye','REDUCE MOTION',null,motionSw),
row('contrast','HIGH CONTRAST','Bolder words and edges. Outlines on the ball, stumps and pitch ring.',hcSw),
row('size','BIGGER BUTTONS','Batting and bowling buttons a quarter bigger.',bbSw),
row('check','NO HOLDS','A tap, then a confirm, instead of a hold.',nhSw),


row('swap','LEFT-HANDED CONTROLS','Mirrors the buttons.',
switchBtn(cp.leftHanded,'Left-handed controls',function(v){pushSettings({leftHanded:v,swapSides:false});})),
row('haptics','HAPTICS',null,switchBtn(st.haptics!==false,'Haptics',function(v){pushSettings({haptics:v});syncHaptics(v);})),
hsRow
],'sec--comfort sec--a11y'),
orientSeg?section('Display',[row('rotate','ORIENTATION',null,null),orientSeg,orientNote],'sec--display'):null,
section('Buttons',[

TC.MoveButtonsUI&&TC.MoveButtons.supported()?row('stick','MOVE BUTTONS','Size or hide them.',
btn('btn-secondary btn-sm set-go',[h('span',null,{text:'OPEN'}),icon('next')],function(){TC.MoveButtonsUI.open();},{label:'Move buttons',fid:'set-move-buttons'})):null,
row('size','BUTTON SIZE','The hit areas grow and shrink with the buttons.',null),sizeSeg,
row('stick','AIM STICK SIZE','The stick for AIM batting. It aims the same at every size.',null),aimSeg,
opRow


],'sec--buttons')
];},
game:function(){return[
langSeg?section('Language',[row('text','LANGUAGE',null,null),langSeg,langNote],'sec--lang'):null,
section('Pace',[row('pace','GAME PACE','Timing never changes.',null),paceSeg,paceNote]),
section('Speed',[
row('superover','SKIP BOWLER INTROS',null,
switchBtn(st.skipIntros===true,'Skip bowler intros',function(v){pushSettings({skipIntros:v});})),
row('star','SHORT CELEBRATIONS',null,
switchBtn(st.shortCelebrations===true,'Short celebrations',function(v){pushSettings({shortCelebrations:v});})),
row('play','PRO SIM SPEED',"Balls you don't face.",null),simSeg,simNote
],'sec--speed'),

section('Captaincy',[
row('chase','AUTO TOSS','Off: you call it.',
switchBtn(st.toss===false,'Auto toss',function(v){pushSettings({toss: !v});})),
row('star',"CAPTAIN'S CALLS",'Every call\u00a0· Key calls\u00a0· Auto-captain',null),capSeg
],'sec--captaincy'),

section('Broadcast',[

remoteOn('tv_camera_on')?row('camera','CAMERA',null,null):null,remoteOn('tv_camera_on')?camSeg:null,remoteOn('tv_camera_on')?camNote:null,
row('replay','TV REPLAYS','A tap skips them.',
switchBtn(st.tvReplays!==false,'TV replays',function(v){pushSettings({tvReplays:v});})),
row('focus','ULTRA SLOW-MO',null,
switchBtn(st.ultraSlow===true,'Ultra slow-mo',function(v){pushSettings({ultraSlow:v});})),
row('trophy','MATCH CEREMONY','A tap skips it.',
switchBtn(st.ceremony!==false,'Match ceremony',function(v){pushSettings({ceremony:v});})),
row('list','BROADCAST GRAPHICS','New batters, partnerships, the run rate between overs.',
switchBtn(st.bcGraphics!==false,'Broadcast graphics',function(v){pushSettings({bcGraphics:v});})),


row('eye','FIELD CHANGE ALERTS','The field map comes up when they move a man while you bat.',
switchBtn(st.fieldAlerts!==false,'Field change alerts',function(v){pushSettings({fieldAlerts:v});})),
remoteOn('clip_it_on')?row('replay','CLIP IT','One tap after a big moment.',
switchBtn(st.clips!==false,'Clip it',function(v){pushSettings({clips:v});})):null
],'sec--broadcast'),
section('Graphics',[row('gfx','QUALITY',null,null),qSeg,qNote,
row('pace','FRAME RATE','30 fps runs cooler and saves battery. 60 is smoother.',null),fpsSeg])
];},
sound:function(){
var clCur=st.commentaryLang==='hi'?'hi':'en';
commLangNote=h('p','sec-note');
var commLangSeg=segmented([{id:'en',label:'ENGLISH'},{id:'hi',label:'HINDI'}],clCur,function(v){
var next=v==='hi'?'hi':'en';
pushSettings({commentaryLang:next});
if(TC.CommentaryAudio&&typeof TC.CommentaryAudio.setLang==='function')TC.CommentaryAudio.setLang(next);
syncCommLangNote(next);
if(next==='en'&&S.settings.commentary!==false&&S.settings.sound!==false){
try{if(TC.CommentaryAudio&&typeof TC.CommentaryAudio.play==='function')TC.CommentaryAudio.play('four_cover',{force:true});}catch(e){}
}
},'Commentary language','seg--commlang');
syncCommLangNote(clCur);
if(TC.CommentaryAudio&&typeof TC.CommentaryAudio.load==='function'){
try{TC.CommentaryAudio.load(function(){syncCommLangNote(S.settings.commentaryLang==='hi'?'hi':'en');});}catch(e){}
}
return[
section('Audio',[
row('sound','SOUND','Bat noises, turf bounce, stumps, and crowd. '+silentNote(),switchBtn(st.sound!==false,'Sound',function(v){pushSettings({sound:v});syncVols(v);})),
row('sound','COMMENTARY','Matchday commentary clips for boundaries, wickets, and key moments.',switchBtn(st.commentary!==false,'Commentary',function(v){pushSettings({commentary:v});syncVols(S.settings.sound!==false);})),
row('sound','COMMENTARY LANGUAGE','Switch between English and Hindi commentary packs.',btn('btn-secondary btn-sm set-go',[h('span',null,{text:'PREVIEW'})],function(){
var CA=TC.CommentaryAudio;
if(!CA||typeof CA.play!=='function')return;
if(S.settings.sound===false){toast('Turn SOUND on to preview commentary.');return;}
if(S.settings.commentary===false){toast('Turn COMMENTARY on to preview clips.');return;}
var lang=S.settings.commentaryLang==='hi'?'hi':'en';
CA.setLang(lang);
if(!CA.hasPack(lang)){toast(lang==='hi'?'Hindi commentary pack isn\u2019t uploaded yet.':'English commentary pack is still loading.');return;}
CA.play('six_huge',{force:true});
},{label:'Preview commentary'})),
commLangSeg,
commLangNote,
makeVols()
]),
soundTestSec()
];},
more:function(){var rosters=rostersRow(),backup=backupMake();return[





inMatch?null:section('Learn',[

S.handlers&&S.handlers.onFirstSix?row('play','THE BATTING TUTORIAL','AIM, SWIPE and TAP, 6\u00a0balls each. Then pick one.',
btn('btn-secondary btn-sm set-tut',[icon('play'),h('span',null,{text:'PLAY'})],function(){learnOpen('settings_learn');call('onFirstSix');},{label:'The batting tutorial',fid:'set-bat-tut'})):null,
row('help','NETS TUTORIAL','4 slow balls in the nets on the TAP buttons.',
btn('btn-secondary btn-sm set-tut',[icon('play'),h('span',null,{text:'REPLAY'})],function(){call('onReplayTutorial');},{label:'Replay the nets tutorial'})),

row('help','HOW TO PLAY','One page: the controls, the timing and the rules.',
btn('btn-secondary btn-sm set-go set-howto',[h('span',null,{text:'OPEN'}),icon('next')],function(){openScreen('howto',null,'settings');},{label:'How to play',fid:'set-howto'})),

TC.ShotBookUI&&typeof TC.ShotBookUI.open==='function'?row('book','THE SHOT BOOK','How to play every shot and ball.',
btn('btn-secondary btn-sm set-go set-shotbook',[h('span',null,{text:'OPEN'}),icon('next')],function(){TC.ShotBookUI.open('settings');},{label:'Open the shot book',fid:'set-shotbook'})):null]),


inMatch|| !(S.handlers&&(S.handlers.onSwipeTry||S.handlers.onAdvTry||S.handlers.onWaysTry))?null:section('Other ways to bat',[

S.handlers.onWaysTry?row('stick','TWO MORE WAYS TO BAT',{advanced:'SWIPE and TAP, 6 balls each. Then pick one.',swipe:'AIM and TAP, 6 balls each. Then pick one.'}[st.batControls]||'SWIPE and AIM, 6 balls each. Then pick one.',

btn('btn-secondary btn-sm set-tut',[icon('play'),h('span',null,{text:'TRY IT'})],function(){call('onWaysTry');},{label:'Try the other two ways to bat',fid:'set-ways-try'})):null,
S.handlers.onSwipeTry?row('stick','SWIPE BATTING','Swipe to bat instead of tapping. 6 balls.',
btn('btn-secondary btn-sm set-tut',[icon('play'),h('span',null,{text:'TRY IT'})],function(){call('onSwipeTry');},{label:'Try swipe batting',fid:'set-swipe-try'})):null,
S.handlers.onAdvTry?row('stick','AIM BATTING','Aim each shot with the stick. 6 balls.',
btn('btn-secondary btn-sm set-tut',[icon('play'),h('span',null,{text:'TRY IT'})],function(){call('onAdvTry');},{label:'Try aim batting'})):null],'sec--learn-bat'),

inMatch|| !(TC.ManagerTour&&typeof TC.ManagerTour.replay==='function')?null:section('Manager',[
row('help','MANAGER TUTORIAL','The guided first season, from the start.',
btn('btn-secondary btn-sm set-tut',[icon('play'),h('span',null,{text:'REPLAY'})],function(){TC.ManagerTour.replay();toast('The Manager tutorial starts again next time you open the Manager Career.');},
{label:'Replay the Manager tutorial',fid:'set-mgr-tour'}))],'sec--learn-mgr'),




inMatch|| !(TC.Calm&&typeof TC.Calm.setShowAll==='function')?null:section('Menus',[
row('list','SHOW EVERYTHING','Every menu open from day one. Off: new things come one at a time.',
switchBtn(TC.Calm.showAll(),'Show everything',function(v){TC.Calm.setShowAll(v);}))],'sec--menus'),
rosters&& !inMatch?section('Names',[rosters]):null,

inMatch?null:shopSec(),

remindSecMake(),
backup&& !inMatch?section('Save backup',[backup],'sec--backup'):null,

!inMatch&&TC.SaveBackup&&typeof TC.SaveBackup.section==='function'?TC.SaveBackup.section({section:section,row:row,btn:btn,icon:icon,h:h,toast:toast,inMatch:inMatch}):null,
pgSecMake(),
section('Records',[

!inMatch&&TC.RecordBookUI?row('trophy','RECORD BOOK','Every career and every mode, added up.',
btn('btn-secondary btn-sm set-go',[h('span',null,{text:'OPEN'}),icon('next')],function(){TC.RecordBookUI.open('settings');},{label:'Open the record book'})):null,
row('trash','RESET RECORDS','Clears your best score, sixes and chases won.',resetBtn())]),
resetSecMake(),
errSecMake(),

TC.Lab&&TC.Lab.on&&typeof TC.Lab.section==='function'?TC.Lab.section({section:section,row:row,btn:btn,icon:icon,h:h,switchBtn:switchBtn,toast:toast,inMatch:inMatch}):null,
section('About',[
creditsRow(),
TC.BugReport&&typeof TC.BugReport.open==='function'?row('help','REPORT A PROBLEM','Email '+(TC.CONTACT?TC.CONTACT.email:'ranaumairnawaz@gmail.com')+' with feedback or bugs.',
btn('btn-secondary btn-sm set-go',[h('span',null,{text:'REPORT'}),icon('next')],function(){TC.BugReport.open('settings');},{label:'Report a problem'})):null
])
];}
};
var tabNow=openT?'controls':panes[S.setTab]?S.setTab:'controls';
var paneEls={};

function paneFill(id){
var el=paneEls[id];
if(!el||el.__built)return;
el.__built=true;
append(el,panes[id]());
}
TABS.forEach(function(t){
paneEls[t.id]=h('div','set-pane tx-stagger',{role:'tabpanel','aria-label':t.label,'data-pane':t.id});
paneEls[t.id].hidden=t.id!==tabNow;
});
paneFill(tabNow);
var body=h('div','panel-body set-body',null,TABS.map(function(t){return paneEls[t.id];}));
var TAB_IC={controls:'stick',game:'play',sound:'sound',more:'list'};
var tabItems=TABS.map(function(t){
return{id:t.id,label:[icon(TAB_IC[t.id]||'gear','rc-stab-ic'),h('span','rc-stab-lbl',{text:t.label})]};
});
var headBadge=h('span','rc-set-hbadge',{text:tabNow.toUpperCase()});
var tabs=segmented(tabItems,tabNow,function(v){
var from= -1,to= -1;
TABS.forEach(function(t,i){if(t.id===tabNow)from=i;if(t.id===v)to=i;});
paneEls[tabNow].hidden=true;
if(tabNow==='controls'&&advOpen)calReset();
tabNow=S.setTab=v;
setText(headBadge,String(v).toUpperCase());
try{var upT=uiPrefs();upT.setTab=v;saveUiPrefs(upT);}catch(eT){}
paneFill(v);
var pane=paneEls[v];
pane.hidden=false;
body.scrollTop=0;

pane.classList.remove('tx-stagger');
void pane.offsetWidth;
pane.classList.add('tx-stagger');
enter(pane,to>from?'right':'left');

Array.prototype.forEach.call(pane.querySelectorAll('.seg'),function(g){if(g.__tcInd)g.__tcInd.update();});
},'Settings sections','set-tabs rc-set-nav',true);
var head=panelHeader('SETTINGS',function(){goBack();});
head.appendChild(headBadge);
var sidebar=h('aside','set-tabbar rc-set-tabbar',null,[
tabs,
h('div','rc-set-railfoot',{'aria-hidden':'true'},[
h('span','rc-set-railbrand',{text:'MATCHDAY CRICKET'})
])
]);
var el=h('div','rc-set-screen',{role:'dialog','aria-label':'Settings'},[
h('div','rc-bg rc-bg--stadium',{'aria-hidden':'true'}),
h('div','panel panel--settings rc-set-panel',null,[
head,
h('div','rc-set-main',null,[sidebar,body])
])
]);
if(openT)el.__mounted=function(){try{body.scrollTop=Math.max(0,advSec.offsetTop-8);}catch(e){}};



el.__setReuse=function(){
try{calReset();}catch(e){}
try{if(atSub)setText(atSub,atText());}catch(e2){}
['more','sound'].forEach(function(id){
var p=paneEls[id];
if(!p|| !p.__built)return;
while(p.firstChild)removeEl(p.firstChild);
p.__built=false;
});
paneFill(tabNow);
body.scrollTop=0;
};
return el;
}




var SET_SIG_SKIP={difficulty:1,venue:1,team:1,opponent:1,overs:1,mode:1};
function settingsSig(d){
var inMatch=S.backTo==='pause'||(S.backTo==='settings'&&S.creditsBack==='pause');
var sig='',shown={},k;

for(k in S.settings)if(hasOwn.call(S.settings,k)&& !SET_SIG_SKIP[k])shown[k]=S.settings[k];
try{sig=JSON.stringify(shown);}catch(e){return null;}
return sig+'|'+inMatch+'|'+S.inputMode+'|'+reducedMotion()+'|'+(d&&d.openTiming?'T':'')+'|'+(S.handlers?Object.keys(S.handlers).length:0);
}
function settingsScreen(d){
mergeSettings(d);
var c=S.setCache,sig=settingsSig(d);
if(c&&c.el&& !c.el.parentNode&&sig&&c.sig===sig&& !(d&&d.openTiming)){
c.el.classList.remove('is-in','is-leaving');
c.el.removeAttribute('aria-hidden');
c.el.removeAttribute('data-nav-out');
c.el.__setReuse();
return c.el;
}
settingsDrop();
var el=buildSettings(d);
el.setAttribute('data-kept','');
S.setCache={el:el,sig:null};
return el;
}



function settingsPrebuild(){
if(S.setCache||S.setPre||typeof window.requestIdleCallback!=='function')return;
S.setPre=window.requestIdleCallback(function(){
S.setPre=0;
if(S.setCache||S.screen!=='title'||S.backTo!=='title')return;
try{
var el=buildSettings(null);
el.classList.add('tc-screen','tc-screen--settings');
el.setAttribute('data-kept','');
S.setCache={el:el,sig:settingsSig(null)};
}catch(e){S.setCache=null;warnOnce('settingsPrebuild',e);}
},{timeout:6000});
}

function settingsDrop(){
var c=S.setCache;
S.setCache=null;
if(c&&c.el&& !c.el.parentNode)removeEl(c.el);
}


function buildCredits(){
var ct=TC.CONTACT||{name:'Rana Umair Nawaz',email:'ranaumairnawaz@gmail.com',location:'Lahore, Pakistan',whatsapp:'+923164851631',whatsappUrl:'https://wa.me/923164851631'};
function copyText(val,msg){
var ok=function(){toast(msg);};
if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(val).then(ok,ok);}
else{try{var ta=document.createElement('textarea');ta.value=val;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');document.body.removeChild(ta);ok();}catch(e){toast(val);}}
}
function item(k,title,lines){
return h('div','cr-item',null,[
h('span','cr-k',{text:k}),
h('b','cr-t',{text:title})
].concat(lines.map(function(l){return h('p','cr-p',{text:l});})));
}
var contactCard=h('div','cr-item mdc-contact-card',null,[
h('span','cr-k',{text:'DEVELOPER & CONTACT'}),
h('b','cr-t',{text:ct.name}),
h('p','cr-p',{text:'Location: '+ct.location}),
h('div','mdc-contact-grid',null,[
h('div','mdc-contact-row',null,[
h('div','mdc-contact-meta',null,[
h('span','mdc-contact-lbl',{text:'EMAIL'}),
h('span','mdc-contact-val',{text:ct.email})
]),
h('div','mdc-contact-acts',null,[
h('a','btn btn-secondary btn-sm mdc-contact-link',{href:'mailto:'+ct.email+'?subject='+encodeURIComponent('Matchday Cricket Inquiry')},[h('span','btn-label',{text:'EMAIL'})]),
btn('btn-ghost btn-sm','COPY',function(){copyText(ct.email,'Email copied');},{label:'Copy email'})
])
]),
h('div','mdc-contact-row',null,[
h('div','mdc-contact-meta',null,[
h('span','mdc-contact-lbl',{text:'WHATSAPP'}),
h('span','mdc-contact-val num',{text:ct.whatsapp})
]),
h('div','mdc-contact-acts',null,[
h('a','btn btn-secondary btn-sm mdc-contact-link mdc-contact-link--wa',{href:ct.whatsappUrl,target:'_blank',rel:'noopener noreferrer'},[h('span','btn-label',{text:'CHAT'})]),
btn('btn-ghost btn-sm','COPY',function(){copyText(ct.whatsapp,'WhatsApp number copied');},{label:'Copy WhatsApp number'})
])
])
]),
TC.BugReport&&typeof TC.BugReport.open==='function'?h('div','mdc-contact-report',null,[
btn('btn-primary btn-sm','REPORT A PROBLEM',function(){TC.BugReport.open('about');},{label:'Report a problem'})
]):null
]);
var body=h('div','panel-body cr-body tx-stagger',null,[
h('div','cr-top mdc-about-hero',null,[
h('img','mdc-about-badge',{src:'./src/assets/images/matchday_cricket_icon_1798579510810.jpg',alt:'Matchday Cricket logo',width:'84',height:'84'}),
h('div','cr-logo',{html:logoSVG('cr-logo-svg')}),
h('p','cr-lede',{text:'Version '+(TC.VERSION||'1.0.4')+' · Play Every Ball.'})
]),
contactCard,
item('THE GAME','Matchday Cricket',['Developed & maintained by '+ct.name+' · '+ct.location+'.','Realistic 3D cricket featuring custom tournaments, multi-format tours, careers, and live Pass & Play.']),
item('CRICKET DATA','Cricsheet (cricsheet.org)',[
'Ball-by-ball records of international, franchise-league and domestic cricket, under the Open Data Commons Attribution License (ODC-BY 1.0): opendatacommons.org/licenses/by/1-0/',
'Matchday Cricket is an independent fan cricket game and is not affiliated with or endorsed by any player, team, board or league.'
]),
item('3D ENGINE','three.js',['MIT License. © 2010–2021 three.js authors.']),
item('LETTERING','Barlow · Barlow Condensed · Lilita One',['Jeremy Tribby; Juan Montoreano.','SIL Open Font License 1.1.']),
item('SOUND','Music, commentary, UI sounds and the crowd',[
'Matchday Cricket anthem theme song and custom matchday commentary pack.',
'UI sounds: Kenney (kenney.nl), CC0.',
'Crowd and ground recordings (CC0, freesound.org): OroborosNZ; rupertcole; nickmaysoundmusic; szelestamas; burghrecords; thaighaudio; kyles; itmightgetloud.'
]),
h('p','cr-thanks',{text:'Thank you for playing Matchday Cricket.'})
]);
return h('div',null,{role:'dialog','aria-label':'About Matchday Cricket'},h('div','panel',null,[
panelHeader('ABOUT & CONTACT',function(){goBack();}),
body,
h('div','panel-foot',null,btn('btn-primary btn-block','DONE',function(){goBack();}))
]));
}


function howtoControlsSVG(){

var plate=function(x,w,deg,label,stack){
var cx=x+w/2;
var arrow=deg==='block'
?'<path class="hs-parrow" d="M0 -9v8M-4 -5l4 4 4-4M-7 4h14" transform="translate('+cx+' 96)"/>'
:'<path class="hs-parrow" d="M-7 0h13M1 -6l6 6-6 6" transform="translate('+(stack?cx:x+(deg===0?w-16:16))+' '+(stack?92:104)+') rotate('+deg+')"/>';
var tx=stack?cx:x+(deg===0?w-30:30);
return'<rect x="'+x+'" y="80" width="'+w+'" height="48" rx="7" class="hs-plate"/>'+arrow+
'<text x="'+tx+'" y="'+(stack?120:109)+'" text-anchor="'+(stack?'middle':deg===0?'end':'start')+'" class="hs-pcap'+(stack?' hs-pcap--sm':'')+'">'+label+'</text>';
};
return'<svg class="howto-svg" viewBox="0 0 300 154" aria-hidden="true" focusable="false">'+
'<rect x="1" y="1" width="298" height="152" rx="10" class="hs-bg"/>'+
'<rect x="10" y="14" width="102" height="118" rx="9" class="hs-zone"/><rect x="188" y="14" width="102" height="118" rx="9" class="hs-zone"/>'+
'<text x="61" y="38" text-anchor="middle" class="hs-sm">TAP ANYWHERE</text><text x="239" y="38" text-anchor="middle" class="hs-sm">TAP ANYWHERE</text>'+
plate(12,98,180,'LEG')+plate(118,64,'block','BLOCK',true)+plate(190,98,0,'OFF')+
'<g transform="translate(150 58)"><rect x="-27" y="-12" width="54" height="24" rx="12" class="hs-loft"/><text y="5" text-anchor="middle" class="hs-loft-t">LOFT</text></g>'+
'</svg>';
}


function howtoControlsLandSVG(){
var plate=function(x,y,h,label,arrow){
var a=arrow==='block'
?'<path class="hs-parrow" d="M0 -8v7M-4 -5l4 4 4-4M-6 3h12" transform="translate('+(x+22)+' '+(y+h/2+2)+')"/>'
:'<path class="hs-parrow" d="M-7 0h13M1 -6l6 6-6 6" transform="translate('+(arrow===0?x+82:x+14)+' '+(y+h/2)+') rotate('+arrow+')"/>';
return'<rect x="'+x+'" y="'+y+'" width="96" height="'+h+'" rx="7" class="hs-plate"/>'+a+
'<text x="'+(arrow===0?x+70:arrow==='block'?x+36:x+26)+'" y="'+(y+h/2+5)+'" text-anchor="'+(arrow===0?'end':'start')+'" class="hs-pcap">'+label+'</text>';
};
return'<svg class="howto-svg howto-svg--land" viewBox="0 0 300 124" aria-hidden="true" focusable="false">'+
'<rect x="1" y="1" width="298" height="122" rx="10" class="hs-bg"/>'+
'<rect x="8" y="10" width="100" height="106" rx="9" class="hs-zone"/><rect x="192" y="10" width="100" height="106" rx="9" class="hs-zone"/>'+
'<text x="58" y="30" text-anchor="middle" class="hs-sm">LEFT THUMB</text><text x="242" y="30" text-anchor="middle" class="hs-sm">RIGHT THUMB</text>'+
'<g transform="translate(58 58)"><rect x="-27" y="-12" width="54" height="24" rx="12" class="hs-loft"/><text y="5" text-anchor="middle" class="hs-loft-t">LOFT</text></g>'+
plate(10,80,34,'LEG',180)+plate(194,44,30,'BLOCK','block')+plate(194,80,34,'OFF',0)+
'<circle cx="150" cy="88" r="9" class="hs-bat"/><text x="150" y="110" text-anchor="middle" class="hs-sm">YOU</text>'+
'</svg>';
}
function howtoTimingSVG(){
return'<svg class="howto-svg" viewBox="0 0 300 160" aria-hidden="true" focusable="false">'+
'<rect x="1" y="1" width="298" height="158" rx="10" class="hs-bg hs-bg--turf"/>'+
'<path d="M122 158 L136 20 L164 20 L178 158 Z" class="hs-pitch"/>'+
'<path d="M150 128 Q92 92 38 52" class="hs-path hs-path--amber"/><path d="M150 128 L150 30" class="hs-path hs-path--lime"/><path d="M150 128 Q208 92 262 52" class="hs-path hs-path--amber"/>'+
'<circle cx="38" cy="52" r="5" class="hs-dot hs-dot--amber"/><circle cx="150" cy="30" r="5" class="hs-dot hs-dot--lime"/><circle cx="262" cy="52" r="5" class="hs-dot hs-dot--amber"/>'+
'<text x="40" y="36" text-anchor="middle" class="hs-lbl hs-lbl--amber">EARLY</text><text x="40" y="76" text-anchor="middle" class="hs-sm">LEG SIDE</text>'+
'<text x="150" y="16" text-anchor="middle" class="hs-lbl hs-lbl--lime">PERFECT</text>'+
'<text x="260" y="36" text-anchor="middle" class="hs-lbl hs-lbl--amber">LATE</text><text x="260" y="76" text-anchor="middle" class="hs-sm">OFF SIDE</text>'+
'<circle cx="150" cy="130" r="9" class="hs-bat"/><text x="150" y="152" text-anchor="middle" class="hs-sm">YOU</text>'+
'</svg>';
}
function howtoLoftSVG(){
return'<svg class="howto-svg" viewBox="0 0 300 120" aria-hidden="true" focusable="false">'+
'<rect x="1" y="1" width="298" height="118" rx="10" class="hs-bg"/>'+
'<path d="M16 98H284" class="hs-ground"/><path d="M236 98V78" class="hs-rope"/><circle cx="236" cy="76" r="3" class="hs-rope-top"/>'+
'<path d="M26 96 Q130 -10 272 92" class="hs-path hs-path--lime"/><path d="M26 96 Q120 90 230 96" class="hs-path hs-path--cream"/>'+
'<circle cx="174" cy="44" r="7" class="hs-fielder"/><path d="M174 51v22M166 60l8-4 8 4" class="hs-fielder-b"/>'+
'<text x="128" y="30" text-anchor="middle" class="hs-lbl hs-lbl--lime">LOFT: SIXES. ALSO CATCHES.</text>'+
'<text x="120" y="86" text-anchor="middle" class="hs-lbl">GROUND: FOURS. SAFER.</text>'+
'</svg>';
}
function howtoFocusSVG(){
return'<svg class="howto-svg" viewBox="0 0 300 120" aria-hidden="true" focusable="false">'+
'<rect x="1" y="1" width="298" height="118" rx="10" class="hs-bg"/>'+
'<g transform="translate(56 56)"><circle r="31" class="hs-focus"/><circle r="31" class="hs-focus-ring"/>'+
'<g transform="translate(-12 -20) scale(1)" class="hs-focus-ic">'+ICONS.focus.replace('<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">','').replace('</svg>','')+'</g>'+
'<text y="19" text-anchor="middle" class="hs-sm hs-focus-t">FOCUS</text>'+
'<rect x="-15" y="30" width="30" height="12" rx="6" class="hs-pipbg"/><circle cx="-7" cy="36" r="3" class="hs-pip"/><circle cx="0" cy="36" r="3" class="hs-pip"/><circle cx="7" cy="36" r="3" class="hs-pip hs-pip--off"/></g>'+
'<path d="M104 56h26" class="hs-path hs-path--lime"/><path d="M126 49l8 7-8 7" class="hs-arrowhead"/>'+
'<circle cx="168" cy="74" r="6" class="hs-ball hs-ball--ghost" opacity=".25"/><circle cx="198" cy="66" r="6" class="hs-ball hs-ball--ghost" opacity=".45"/><circle cx="226" cy="60" r="6" class="hs-ball hs-ball--ghost" opacity=".7"/><circle cx="252" cy="56" r="7" class="hs-ball"/>'+
'<text x="210" y="36" text-anchor="middle" class="hs-lbl hs-lbl--lime">SLOW MOTION</text>'+
'<text x="210" y="98" text-anchor="middle" class="hs-sm">ONE DELIVERY PER CHARGE</text>'+
'</svg>';
}
function buildHowto(){
var keys=function(caps,label){
return h('li','hk',null,[h('span','hk-caps',null,caps.map(function(c){return keyCap(c[0],c[1],c[2]);})),h('span','hk-label',{text:label})]);
};

var inp=howtoInput(),aim=inp.touch&& !!S.settings&&S.settings.batControls==='advanced';
var deadBat='The dead bat: it rarely edges, and it ducks the bouncer.';

var body=h('div','panel-body tx-stagger',null,[
section('Controls',[


aim?h('ul','tips howto-ctl',null,[
h('li',null,null,[h('b',null,{text:'THE STICK. '}),h('span',null,{text:'Push it where you want the ball to go. Leave it alone and you play straight.'})]),
h('li',null,null,[h('b',null,{text:'PLAY. '}),h('span',null,{text:'Tap it as the ball reaches you.'})]),
h('li',null,null,[h('b',null,{text:'DEFEND. '}),h('span',null,{text:deadBat})]),
h('li',null,null,[h('b',null,{text:'CHEEKY. '}),h('span',null,{text:'The sweep, the scoop and the ramp. They are risky.'})])
]):null,
inp.touch&& !aim?h('div','howto-fig howto-fig--ctl',{html:howtoControlsSVG().replace('class="howto-svg"','class="howto-svg howto-svg--port"')+howtoControlsLandSVG()}):null,
aim?null:inp.touch?h('ul','tips howto-ctl',null,[

h('li',null,null,[h('b',null,{text:'LEG / OFF. '}),h('span',null,{text:'Tap anywhere in the bottom corners. A left-hander on strike swaps them. On the stumps, either one drives it.'})]),
h('li',null,null,[h('b',null,{text:'BLOCK. '}),h('span',null,{text:deadBat})]),
h('li',null,null,[h('b',null,{text:'ON ITS SIDE. '}),h('span',null,{text:'A thumb on each edge: LOFT over LEG, BLOCK over OFF.'})])
]):h('p','howto-p',{text:'LEG plays to the leg side, OFF to the off side. On the stumps, either one drives it. BLOCK is the dead bat: it rarely edges, and it ducks the bouncer.'}),
h('p','howto-p howto-p--small',{text:inp.touch?'Button size, left-handed controls and AUTO TIMING are in Settings \u2192 Controls.':'AUTO TIMING is in Settings \u2192 Controls.'}),

inp.touch?h('p','howto-p howto-p--small howto-schemes',{text:aim?'Three ways to bat, in Settings \u2192 Controls \u2192 HOW YOU BAT. AIM: this stick, then PLAY. SWIPE: swipe where you want it to go, tap to block. TAP: a LEG, an OFF and a BLOCK button. Same leaderboards.'
:'Three ways to bat, in Settings \u2192 Controls \u2192 HOW YOU BAT. TAP: these buttons. SWIPE: swipe where you want it to go, tap to block. AIM: a stick to aim, then PLAY. Same leaderboards.'}):null,
inp.keys?h('ul','hk-list',null,[
keys([[kbdArrow(180),true],['A']],'LEG'),
keys([[kbdArrow(0),true],['D']],'OFF'),
keys([[kbdArrow(90),true],['S']],'BLOCK'),
keys([['SHIFT',false,true],['L']],'LOFT'),
keys([['F']],'FOCUS'),
keys([['ESC',false,true]],'PAUSE')
]):null,
inp.keys?h('p','howto-p howto-p--small',{text:(inp.touch?'On the keyboard, hold':'Hold')+' Shift (or Space) to loft one shot, or tap L to leave loft on.'}):null
]),
section('Timing is everything',[
h('div','howto-fig',{html:howtoTimingSVG()}),
h('p','howto-p',{text:'Tap as the ball reaches you: nearly every tap connects. Early drags it round to the leg side, late shoves it out to the off side, right on time sends it where you meant it: hardest, and with the noise.'})
]),
section('Loft: risk and reward',[
h('div','howto-fig',{html:howtoLoftSVG()}),
h('p','howto-p',{text:'LOFT on and the ball goes up. Sixes live up there. So do catches. LOFT off keeps it on the ground: fours and singles. LOFT stays on until you tap it off.'})
]),
section('Focus: slow it down',[
h('div','howto-fig',{html:howtoFocusSVG()}),
h('p','howto-p',{text:(inp.touch?'Tap FOCUS':'Press F')+(inp.touch&&inp.keys?' (or F)':'')+' before the ball is bowled and that delivery plays in slow motion. Your timing is judged fairly either way. Charges are limited: 3 on Gentle and Tidy, 2 on Fiery, 1 on Brutal, as many as you like in the Nets.'+
(tourOn()?' On the Cap Tour, the Focus skill adds more.':'')+

' In Pro Career it is for your own balls, with charges for batting and for bowling (on Gentle, one more of each with a cool head). Batting, the Focus ball is one you can hit for six, if you time the loft. Bowling, set the batter up, then let the Focus ball go in the lime.'})
]),


section('Difficulty',[
h('p','howto-p',{text:TC.Diff.BOTH+' The pitch marker shows where each ball will land, from the run-up until you play it, on every level. '+

(document.documentElement.classList.contains('tc-cb')?'Its colour and shape are the length: a blue disc is a yorker, a ring with a dot full, a plain cream ring a good length, a dashed ring short, a double ring a bouncer.'
:'Its colour is the length: blue is a yorker, lime full, cream a good length, orange short, red a bouncer.')}),
h('ul','tips howto-diff',null,TC.Diff.ids.map(function(id){
return h('li',null,null,[h('b',null,{text:TC.Diff.name(id)+'. '}),h('span',null,{text:TC.Diff.sub(id)+' '}),
h('span','howto-diff-b',{text:'Bowling: '+TC.Diff.bowl(id)})]);
}))
],'sec--howto-diff'),

section('More to learn',[h('ul','tips howto-more',null,[
h('li',null,null,[h('b',null,{text:'BOWLING. '}),h('span',null,{text:'Pick a delivery, drag the ring to where it should pitch, tap RUN IN, then tap again as the needle hits the lime. Later is quicker and wilder. The red line is a no ball.'})]),
h('li',null,null,[h('b',null,{text:'CATCHING. '}),h('span',null,{text:'Eyes on it, and press the CATCH button when the rings meet. A dive: press DIVE when the arrow shows, then CATCH. On the run: drag to the ball first. Run outs and stumpings use the same button: it says what it does.'})]),
h('li',null,null,[h('b',null,{text:'REVIEWS. '}),h('span',null,{text:'Given out and sure you were not? REVIEW, before the clock runs out. The pips by DRS on the scoreboard are the reviews left. None in school or club cricket: no cameras there.'})]),
h('li',null,null,[h('b',null,{text:'THE SCOREBOARD. '}),h('span',null,{text:'Tap the score at the top between balls: the batters, the bowler, the whole card, the partnerships, the run rates, the wagon wheel, the field.'})]),
h('li',null,null,[h('b',null,{text:'PHOTO MODE. '}),h('span',null,{text:'Pause, then PHOTO MODE: the moment frozen, the camera yours. Frame it and share it.'})])
])],'sec--howto-more'),

TC.ManagerTour&&typeof TC.ManagerTour.howtoEl==='function'?section('Manager Career',[TC.ManagerTour.howtoEl()],'sec--howto-mgr'):null,

section(['Two','Three','Four'][(tourOn()?1:0)+(TC.ManagerFlow?1:0)]+' ways to play',[h('ul','tips',null,[
h('li',null,{text:'PRO CAREER: one player, school cricket at fifteen, then a club, then caps for your country. You play your own balls, batting and bowling; everyone else fast-forwards. SKIP TO MY TURN jumps to your next one, SIM MY INNINGS lets the scorer do it. Every run goes in the stats book.'}),
tourOn()?h('li',null,{text:'CAP TOUR: the arcade ladder. Five leagues of short chases, stars, Kit Bags, dailies.'}):null,
TC.ManagerFlow?h('li',null,{text:'MANAGER CAREER: the whole side, from the dugout. Pick the XI, move the sliders, work the auction, keep the board happy.'}):null,
h('li',null,{text:'PLAY NOW: quick modes, scenarios, a World Cup, the Nets, Pass & Play. No strings.'})
])]),
section('Tips',[h('ul','tips',null,[
h('li',null,{text:aim?'Push the stick to the off side for a ball wide of you. Play a ball on the stumps straight, and tap DEFEND when you are not sure.':'Wide outside off? OFF, or leave it. On the stumps? LEG or OFF, both drive it. Not sure? BLOCK.'}),
h('li',null,{text:aim?'Push the stick to the leg side to pull a short ball, or to the off side to cut it. DEFEND ducks the bouncer.':'Short ball? LEG pulls it, OFF cuts it. Full ball? Drive it. Bouncer? BLOCK ducks. Or LOFT and LEG and hook it, if you are feeling brave.'}),
h('li',null,{text:'New at the crease? Keep it on the ground. A good-length ball lofted is how the catches happen.'}),
h('li',null,{text:'FREE HIT (T10, T20 and one-day games only): you cannot be caught or bowled. Swing.'}),
h('li',null,{text:'Keep it on the ground into the gaps and run: ones, twos, even threes. The fielders do not love a long chase.'})
])])
]);
return h('div',null,{role:'dialog','aria-label':'How to play'},h('div','panel',null,[
panelHeader('HOW TO PLAY',function(){goBack();}),
body,
h('div','panel-foot',null,btn('btn-primary btn-block','GOT IT',function(){goBack();}))
]));
}



function declareBtn(q){
var b=btn('btn-secondary btn-block pause-declare',[h('span','pause-dec-t',null,[h('b',null,{text:'DECLARE'}),h('small',null,{text:q.on?q.sub:q.why})])],function(){if(q.on)call('onDeclare');},{label:'Declare the innings'});
if(!q.on){b.disabled=true;b.classList.add('is-disabled');}
return b;
}


function pauseEmblem(team,sz){
sz=sz||68;
try{
if(TC.Emblems&&typeof TC.Emblems.team==='function'&&team)return TC.Emblems.team({id:team.id,code:team.short,short:team.short,name:team.name,kit:team.kit||{},nation:team.nation},sz);
}catch(e){}
try{
if(team&&team.nation&&TC.Flags&&typeof TC.Flags.el==='function'){
var fe=TC.Flags.el(team.nation,{w:sz,h:Math.round(sz*0.66),rounded:4});
if(fe)return fe;
}
}catch(e){}
return h('span','rc-pz-abbr',{text:upper((team&&team.short||'XI').slice(0,4))});
}

function buildPause(d){
mergeSettings(d.settings||d);
S.pauseData=d;
var st=S.settings;
var line=d.scoreLine||d.sub||'';
var mid=S.matchMeta&&S.matchMeta.modes;
if(mid&&mid!=='nets'&& / · NETS$/.test(line)&&TC.Modes&&typeof TC.Modes.info==='function'){
var mi=TC.Modes.info(String(mid));
if(mi&&(mi.short||mi.name))line=line.replace(/ · NETS$/,' · '+upper(mi.short||mi.name));
}
var lb=d.labels||{};
var sum=d.summary||null;
var autoOpts=Array.isArray(d.autoOpts)&&d.autoOpts.length?d.autoOpts:[{id:'end',label:'SIM TO END'}];
var simOn=!!(d.sim&&(typeof S.handlers.onAutoPlay==='function'||typeof S.handlers.onSimToEnd==='function'));
var boardOn=!!d.board&&(typeof S.handlers.onBoardTab==='function'||typeof S.handlers.onBoardPause==='function');

var topUtils=h('div','rc-pz-utils',null,[
lb.changeBowler&&typeof S.handlers.onChangeBowler==='function'?btn('rc-pz-chip',upper(lb.changeBowler),function(){call('onChangeBowler');}):null,
lb.declare&&typeof S.handlers.onDeclare==='function'?declareBtn(lb.declare):null,
d.photo&&typeof S.handlers.onPhoto==='function'?btn('rc-pz-chip',[icon('camera'),h('span',null,{text:'PHOTO'})],function(){call('onPhoto');}):null,
btn('rc-pz-chip',[icon('sound'),h('span',null,{text:st.sound!==false?'SOUND ON':'MUTED'})],function(){pushSettings({sound:st.sound===false});}),
btn('rc-pz-chip',[icon('gear'),h('span',null,{text:'SETTINGS'})],function(){openScreen('settings',S.settings,'pause');}),
TC.CheatUI&&TC.CheatUI.inMatch()?btn('rc-pz-chip','CHEATS',function(){TC.CheatUI.sheet({from:'pause'});}):null,
confirmBtn('rc-pz-chip rc-pz-chip--quit',upper(lb.quit||'QUIT'),upper(lb.quitAgain||'SURE?'),function(){call('onQuit');},5000)
]);

var head=h('header','rc-pz-head',null,[
h('div','rc-pz-hl',null,[
h('h2','rc-pz-title',{text:'GAME PAUSE'}),
d.match&&d.match.format?h('span','rc-pz-fmt',{text:upper(d.match.format)}):null
]),
topUtils
]);

// Center VS Stage with diamond team crests
var teamA=sum&&sum.teamA||{short:'TEAM A',score:'',overs:'',rows:[]};
var teamB=sum&&sum.teamB||{short:'TEAM B',score:'',overs:'',rows:[]};
var vsStage=h('div','rc-pz-vs-stage',null,[
h('div','rc-pz-side rc-pz-side--a',null,[
h('div','rc-pz-diamond',null,[pauseEmblem(teamA,66)])
]),
h('div','rc-pz-vs-ring',null,[h('span',{text:'VS'})]),
h('div','rc-pz-side rc-pz-side--b',null,[
h('div','rc-pz-diamond',null,[pauseEmblem(teamB,66)])
])
]);

// Dual-team horizontal broadcast summary matching Screenshot 2
var maxRows=3;
var sumRows=[];
for(var i=0;i<maxRows;i++){
var ra=teamA.rows&&teamA.rows[i];
var rb=teamB.rows&&teamB.rows[i];
sumRows.push(h('div','rc-pz-srow'+(i%2?' is-alt':''),null,[
h('span','rc-pz-sn-a',{text:ra?upper(ra.name):''}),
h('span','rc-pz-sv-a num',{text:ra?ra.stat:''}),
h('span','rc-pz-sv-b num',{text:rb?rb.stat:''}),
h('span','rc-pz-sn-b',{text:rb?upper(rb.name):''})
]));
}
var colA=teamA.kit&&teamA.kit.shirt?teamA.kit.shirt:'#1E7CC2';
var colB=teamB.kit&&teamB.kit.shirt?teamB.kit.shirt:'#D4A21A';
var reqText=sum&&sum.chasing&&sum.need!==null?('NEED '+sum.need+' ('+(sum.ballsLeft!==null?sum.ballsLeft+'B':'')+') · RRR '+(sum.rrr||'0.00')):(sum&&sum.rrr?'RRR '+sum.rrr:'FIRST INNINGS');
var sumTable=h('section','rc-pz-table',{'aria-label':'Match summary'},[
h('div','rc-pz-thead',null,[
h('div','rc-pz-th-a',{style:'background:'+colA},[
h('b',{text:upper(teamA.short)+(teamA.score?' '+teamA.score:'')}),
h('span','num',{text:teamA.overs?teamA.overs+' OVERS':''})
]),
h('div','rc-pz-th-b',{style:'background:'+colB},[
h('span','num',{text:teamB.overs?teamB.overs+' OVERS':''}),
h('b',{text:upper(teamB.short)+(teamB.score?' '+teamB.score:'')})
])
]),
h('div','rc-pz-srows',null,sumRows),
h('div','rc-pz-rrbar',null,[
h('span','rc-pz-rrl',{text:'CURRENT RR'}),
h('span','rc-pz-rrv num',{text:'['+(sum?sum.crr:'0.00')+']'}),
h('span','rc-pz-rrr',{text:reqText})
])
]);

// Autoplay popover bar (toggled cleanly by the AUTO PLAY tile)
var apPop=h('div','rc-pz-ap-pop',{hidden:true},[
h('span','rc-pz-ap-k',{text:'AUTO PLAY'}),
h('div','rc-pz-ap-btns',null,autoOpts.map(function(o){
var b=btn('rc-pz-ap-btn',o.label,function(){
if(typeof S.handlers.onAutoPlay==='function')call('onAutoPlay',o.id);
else call('onSimToEnd');
});
return b;
}))
]);

function dockTile(ic,lbl,fn,cls,primary){
var b=btn('rc-pz-tile'+(cls?' '+cls:''),[
h('span','rc-pz-tic',null,[ic]),
h('span','rc-pz-tl',{text:lbl})
],fn,{label:lbl});
if(primary)b.setAttribute('data-primary','');
return b;
}

var restartTile=null;
if(lb.restart!==false){
var rLbl0=upper(lb.restart||'RESTART'),rLbl1=upper(lb.restartAgain||'SURE?');
var rArmed=false,rTimer=0;
var rTextEl=h('span','rc-pz-tl',{text:rLbl0});
restartTile=btn('rc-pz-tile',[h('span','rc-pz-tic',null,[icon('restart')]),rTextEl],function(){
if(rArmed){rArmed=false;clearTimeout(rTimer);restartTile.classList.remove('is-armed');setText(rTextEl,rLbl0);call('onRestart');return;}
rArmed=true;restartTile.classList.add('is-armed');setText(rTextEl,rLbl1);
rTimer=later(function(){rArmed=false;restartTile.classList.remove('is-armed');setText(rTextEl,rLbl0);},5000);
},{label:rLbl0});
restartTile.setAttribute('data-confirm','');
}

var dock=h('nav','rc-pz-dock',{'aria-label':'Pause actions'},[
dockTile(icon('play'),'RESUME',function(){call('onResume');},'rc-pz-tile--resume',true),
restartTile,
simOn?dockTile(icon('bolt'),'AUTO PLAY',function(){apPop.hidden=!apPop.hidden;},'rc-pz-tile--auto'):null,
boardOn?dockTile(icon('list'),'SCORE CARD',function(){
if(typeof S.handlers.onBoardTab==='function')call('onBoardTab','card');
else call('onBoardPause');
},'rc-pz-tile--card'):null,
boardOn?dockTile(icon('trophy'),'STATISTICS',function(){
if(typeof S.handlers.onBoardTab==='function')call('onBoardTab','rates');
else call('onBoardPause');
},'rc-pz-tile--stats'):null
]);

var stage=h('div','rc-pz-stage',null,[head,vsStage,sumTable,apPop,dock]);
return h('div','rc-pause-fs',{role:'dialog','aria-label':'Game Pause'},stage);
}


var RAW_HOW={bowled:1,caught:1,lbw:1,caught_behind:1,played_on:1,run_out:1,runout:1,stumped:1};
function isNotOut(b){
if(b.notOut===true)return true;
if(b.notOut===false)return false;
if(b.out)return false;
return!b.how|| /^not out$/i.test(String(b.how));
}
function outText(b){
var o=b.out;
if(b.dnb)return'did not bat';
if(!o&&typeof b.how==='string'){
if(!RAW_HOW[b.how.toLowerCase()])return b.how;
o={how:b.how};
}
if(!o)return'not out';
if(typeof o==='string')return o;
var how=String(o.how||'').toLowerCase();
var bw=nameOf(o.bowler);
var f=nameOf(o.fielder);
var cap=function(s){s=String(s||'');return s?s.charAt(0).toUpperCase()+s.slice(1).toLowerCase():'';};
bw=cap(bw);f=cap(f);
if(how==='caught')return(f&&f===bw?'c & b '+bw:'c '+(f||'?')+(bw?' b '+bw:''));
if(how==='caught_behind')return'c \u2020'+(f||'keeper')+(bw?' b '+bw:'');
if(how==='stumped')return'st \u2020'+(f||'keeper')+(bw?' b '+bw:'');
if(how==='bowled')return'b '+bw;
if(how==='lbw')return'lbw b '+bw;
if(how==='played_on')return'b '+bw+' (played on)';
if(how==='run_out'||how==='runout')return'run out'+(f?' ('+f+')':'');
if(how==='obstructing'||how==='timed_out'||how==='hit_twice')return TC.Match.dismissalText({how:how});
return how.replace(/_/g,' ')+(bw?' b '+bw:'');
}
function oversOf(bw){
if(bw.overs!==undefined&&bw.overs!==null)return String(bw.overs);
if(bw.oversText)return String(bw.oversText);
if(isNum(bw.balls))return U.formatOvers?U.formatOvers(bw.balls):Math.floor(bw.balls/6)+'.'+(bw.balls%6);
return'0.0';
}

function qpCoinsEl(c){var CU=TC.CoinsUI;try{return c&&CU&&typeof CU.quick==='function'?CU.quick(c):null;}catch(e){return null;}}
function buildResult(d){
var status=d.status||(d.tied?'tied':d.won===true?'won':d.won===false?'lost':'complete');
var nets=d.mode==='nets';
var word=nets?'NETS DONE':status==='won'?'WON':status==='lost'?'LOST':status==='tied'?'TIED':'OVER';
var tone=nets?'cream':status==='won'?'lime':status==='lost'?'red':'cream';
var lines=Array.isArray(d.lines)?d.lines.filter(function(l){return l!==null&&l!==undefined&&l!=='';}):[];
var scoreLine,scoreSub='';
if(isNum(d.runs)&&(d.battingTeam||nets)){

scoreLine=nets?d.runs+(d.runs===1?' RUN':' RUNS'):upper(d.battingTeam)+' '+d.runs+'/'+(isNum(d.wickets)?d.wickets:0);
scoreSub=d.oversText?'('+d.oversText+' OV)':'';
if(!nets&&lines.length)lines.shift();
}else{
scoreLine=lines.length?lines.shift():'';
}

var card=Array.isArray(d.card)?d.card.filter(function(b){return b&& !b.dnb;}):[];
var perfectPct=null;
if(card.length){
lines=lines.filter(function(l){
var m= /perfect\s+(\d+)\s*%/i.exec(String(l));
if(m&&perfectPct===null)perfectPct=Number(m[1]);
return!/^\s*(sixes|fours)\b/i.test(String(l));
});
}

var rec=d.records||{};
var newRec=[];
if(Array.isArray(rec.newRecords))newRec=rec.newRecords.slice();
else if(rec.newBest||rec.isNewBest)newRec.push('BEST SCORE');
if(d.newRecord&& !newRec.length)newRec.push(typeof d.newRecord==='string'?d.newRecord:'PERSONAL BEST');

var tl=word.length>5?' textLength="330" lengthAdjust="spacingAndGlyphs"':'';
var scoreNum=scoreLine?h('span','num rs-score-n',{text:upper(scoreLine)}):null;
var confetti=status==='won'&& !reducedMotion()?h('div','rs-confetti',{'aria-hidden':'true'},
[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17].map(function(i){
return h('i','rs-cf rs-cf--'+(i%4),{style:'--cf-i:'+i+';--cf-x:'+((i*37+11)%94)+'%;--cf-d:'+((i%6)*0.18).toFixed(2)+'s;--cf-t:'+(2.4+(i%5)*0.42).toFixed(2)+'s'});
})):null;
var head=h('div','rs-head rs-head--'+tone,null,[
confetti,
h('div','rs-word',{html:'<svg class="rs-word-svg" viewBox="0 0 360 110" role="img" aria-label="'+word+'" focusable="false">'+
'<text x="186" y="95" text-anchor="middle" class="rs-w-sh"'+tl+'>'+word+'</text>'+
'<text x="180" y="88" text-anchor="middle" class="rs-w-line"'+tl+'>'+word+'</text>'+
'<text x="180" y="88" text-anchor="middle" class="rs-w rs-w--'+tone+'"'+tl+'>'+word+'</text></svg>'}),
d.headline?h('p','rs-headline',{text:upper(d.headline)}):null,
scoreLine?h('p','rs-score',null,h('span','rs-score-in',null,[
scoreNum,scoreSub?h('small','num',{text:scoreSub}):null
])):null,
lines.length?h('ul','rs-lines',null,lines.slice(0,4).map(function(l){return h('li',null,{text:String(l)});})):null
]);
var banner=newRec.length?h('div','rs-record-wrap',null,h('div','rs-record',{role:'status'},h('div','rs-record-in',null,[
icon('star','rs-rec-star'),
h('span','rs-rec-txt',null,[
h('span','rs-rec-k',{text:newRec.length>1?'NEW RECORDS':'NEW RECORD'}),
h('span','rs-rec-v',{text:newRec.map(upper).join(' · ')})
]),
icon('star','rs-rec-star')
]))):null;


var bat=null;
if(card.length){
bat=h('div','rs-table rs-table--bat',{role:'table','aria-label':'Batting'},[
h('div','rs-tr rs-th',{role:'row'},[h('span','c-pic'),h('span','c-name',{text:'BATTING'}),h('span','c-n',{text:'R'}),h('span','c-n',{text:'B'}),h('span','c-n',{text:'4s'}),h('span','c-n',{text:'6s'})])
]);
card.forEach(function(b){
var nm=b.name||b.short||nameOf(b.player)||'';
var notOut=isNotOut(b);
var img=h('img','rs-pic',{alt:''});
img.setAttribute('src',typeof b.portrait==='string'&&b.portrait?b.portrait:faceSVG(nm,{}));
bat.appendChild(h('div','rs-tr'+(notOut?' is-notout':''),{role:'row'},[
h('span','c-pic',null,img),
h('span','c-name',null,[scName(b,nm,notOut?'*':''),h('small',null,{text:outText(b)})]),
h('span','c-n c-r num',{text:String(isNum(b.runs)?b.runs:0)}),
h('span','c-n num',{text:String(isNum(b.balls)?b.balls:0)}),
h('span','c-n num',{text:String(isNum(b.fours)?b.fours:0)}),
h('span','c-n num',{text:String(isNum(b.sixes)?b.sixes:0)})
]));
});
}

var bowlList=Array.isArray(d.bowling)?d.bowling.filter(function(b){return b&&(b.balls>0||b.overs);}):[];
var bowl=null;
if(bowlList.length){
bowl=h('div','rs-table rs-table--bowl',{role:'table','aria-label':'Bowling'},[
h('div','rs-tr rs-th',{role:'row'},[h('span','c-pic'),h('span','c-name',{text:'BOWLING'}),h('span','c-n',{text:'O'}),h('span','c-n',{text:'R'}),h('span','c-n',{text:'W'})])
]);
bowlList.forEach(function(b){
var nm=b.name||b.short||nameOf(b.player)||'';
var img=h('img','rs-pic',{alt:''});
img.setAttribute('src',typeof b.portrait==='string'&&b.portrait?b.portrait:faceSVG(nm,{}));
bowl.appendChild(h('div','rs-tr',{role:'row'},[
h('span','c-pic',null,img),
h('span','c-name',null,[scName(b,nm,''),b.type?h('small',null,{text:typeLabel(b.type).toLowerCase()}):null]),
h('span','c-n num',{text:oversOf(b)}),
h('span','c-n num',{text:String(isNum(b.runs)?b.runs:0)}),
h('span','c-n c-r num',{text:String(isNum(b.wickets)?b.wickets:0)})
]));
});
}
var wagon=wagonBlock(d.wagon,'rs-wagon');
var hasCard= !!(bat||bowl||wagon);


var wagonInline=wagon?wagonBlock(d.wagon,'rs-wagon rs-wagon--inline'):null;
var lb=d.labels||{};


var tiles=null,tileNums=[];
if(card.length){
var sum={runs:0,balls:0,fours:0,sixes:0};
card.forEach(function(b){['runs','balls','fours','sixes'].forEach(function(k){if(isNum(b[k]))sum[k]+=b[k];});});
var tl2=[['FOURS',sum.fours],['SIXES',sum.sixes]];



var tmP=d.timing&&typeof d.timing==='object'&&isNum(d.timing.perfectPct)&&d.mode!=='nets'?d.timing.perfectPct:null;
if(tmP!==null)perfectPct=tmP;


if(perfectPct!==null)tl2.push(tmP!==null?['PERFECT ONLY',perfectPct,'%']:['PERFECT %',perfectPct]);
else if(sum.balls>0)tl2.push(['STRIKE RATE',Math.round(sum.runs/sum.balls*100)]);
tiles=h('div','rs-tiles',{role:'list'},tl2.map(function(t){
var n=h('b','rs-tile-n num',{text:String(t[1])+(t[2]||'')});
tileNums.push({el:n,v:t[1],suf:t[2]||''});
return h('div','rs-tile',{role:'listitem'},[n,h('span','rs-tile-k'+(t[0].length>10?' is-long':''),{text:t[0]})]);
}));
}
var right=null,more=null;
if(hasCard){
right=h('div','rs-right is-collapsed',{id:'tc-rs-full'},[bat,bowl,wagon]);
stagger(right,'.rs-tr, .ww-block');
var bits=[];
if(bat)bits.push(card.length+(card.length===1?' BATTER':' BATTERS'));
if(bowl)bits.push(bowlList.length+(bowlList.length===1?' BOWLER':' BOWLERS'));
if(wagon)bits.push('WAGON WHEEL');
var moreT=h('span','rs-more-t',{text:'VIEW FULL SCORECARD'});
more=h('button','rs-more',{type:'button','aria-expanded':'false','aria-controls':'tc-rs-full'},[
h('span','rs-more-txt',null,[moreT,h('small','rs-more-sub',{text:bits.join(' · ')})]),icon('next','rs-more-chev')
]);
more.addEventListener('click',function(){
var open=right.classList.contains('is-collapsed');
sfxAlt('ui_toggle','ui_tap');
toggle(right,'is-collapsed',!open);
toggle(more,'is-open',open);
more.setAttribute('aria-expanded',open?'true':'false');
setText(moreT,open?'HIDE SCORECARD':'VIEW FULL SCORECARD');
if(!open)return;
var bodyEl=more.closest('.panel-body');
if(bodyEl){
var top=more.offsetTop-8;
try{bodyEl.scrollTo({top:top,behavior:reducedMotion()?'auto':'smooth'});}catch(e){bodyEl.scrollTop=top;}
}
});
}




var pa=d.playAgain&&typeof d.playAgain==='object'?d.playAgain:null;
var againOn= !(hasOwn.call(d,'playAgain')&&d.playAgain===null);
var nm=d.nextMatch&&typeof d.nextMatch==='object'?d.nextMatch:null;
var nextOn= !!(d.nextMatch&&typeof S.handlers.onNextMatch==='function');
var againSub=(pa&&pa.sub)||d.againLine||'SAME SETTINGS';
var again=againOn?btn((nextOn?'btn-secondary':'btn-primary')+' btn-2l rs-again',[icon('restart'),h('span','btn-2l-t',null,[
h('span',null,{text:upper((pa&&pa.label)||lb.again||'PLAY AGAIN')}),h('small',null,{text:sepText(upper(againSub))})])],function(){
if(typeof S.handlers.onPlayAgain==='function')call('onPlayAgain');else call('onRestart');
},{label:'Play again: '+String(againSub).toLowerCase()}):null;
var nextLbl=nm&&nm.label&& !/:/.test(nm.label)?nm.label:'NEXT MATCH';
var next=nextOn?btn('btn-primary btn-2l rs-next',[h('span','btn-2l-t',null,[h('span',null,{text:upper(nextLbl)}),
nm&&(nm.sub||nm.title)?h('small',null,{text:sepText(upper(nm.sub||nm.title))}):null]),icon('play','btn-play-ic')],function(){
call('onNextMatch',d.nextMatch);
},{label:'Next match'+(nm&&nm.name?' against '+nm.name:'')}):null;
var prim=next||again;
if(prim)prim.setAttribute('data-primary','');


var hlN=isNum(d.highlights)?Math.floor(d.highlights):0;
var hlBtn=hlN>0&&typeof S.handlers.onHighlights==='function'?btn('btn-secondary btn-2l btn-block rs-hl',[icon('replay'),h('span','btn-2l-t',null,[
h('span',null,{text:'YOUR HIGHLIGHTS'}),h('small',null,{text:sepText(hlN+(hlN===1?' MOMENT':' MOMENTS')+' · STUMP CAM INCLUDED')})])],function(){
call('onHighlights');
},{label:'Watch your highlights'}):null;
var menu=btn('btn-secondary rs-menu'+(nextOn?' is-iconic':''),[icon('home'),h('span','rs-menu-t',{text:upper(lb.menu||'MENU')})],function(){call('onQuit');},
{label:nextOn?'Menu':null});
var el=h('div',null,{role:'dialog','aria-label':'Result'},h('div','panel panel--result'+(hasCard?' has-card':''),null,[
h('div','panel-body rs-body',null,[


h('div','rs-left tx-stagger',null,[head,tiles,timingRow(d),paceTipEl(d),careerStrip(d.career),banner,qpCoinsEl(d.coins),achLine(d),hlBtn,practiseCard(d),advNewCard(d),d.quip?h('p','rs-quip',{text:d.quip}):null,
h('div','rs-toast-slot',{'data-toast-anchor':'','aria-hidden':'true'}),more,wagonInline]),
right
]),
h('div','panel-foot panel-foot--row'+(nextOn?' has-next':''),null,[menu,again,next])
]));

el.__mounted=function(){
if(right&&more){
var bodyEl=el.querySelector('.rs-body');
right.classList.remove('is-collapsed');
if(bodyEl&&bodyEl.scrollHeight-more.offsetHeight<=bodyEl.clientHeight+2)more.hidden=true;
else right.classList.add('is-collapsed');
}
if(scoreNum)rollText(scoreNum,upper(scoreLine),{ms:520});
tileNums.forEach(function(t,i){countUp(t.el,t.v,{ms:420+i*60,suffix:t.suf});});
};
return el;
}




var TIMING_OFFER={late:'When you missed PERFECT, you were mostly late. The check tunes this phone.',early:'When you missed PERFECT, you were mostly early. The check tunes this phone.'};
function timingRow(d){
var t=d&&d.timing;
if(!t||typeof t!=='object'|| !t.text||d.mode==='nets')return null;
var go=null,note=null;
if(t.offer==='late'||t.offer==='early'){


note=h('span','rs-tm-note',{text:TIMING_OFFER[t.offer]});
go=btn('btn-secondary btn-sm rs-tm-go',[h('span',null,{text:'TAP-ALONG CHECK'}),icon('next')],function(){
var s0={};
for(var k in S.settings)if(hasOwn.call(S.settings,k))s0[k]=S.settings[k];
s0.openTiming=true;
S.resultBack=d;
openScreen('settings',s0,'result');
},{label:'Open the tap-along timing check in Settings'});
}
return h('div','rs-timing'+(go?' has-offer':''),{role:'status','aria-label':'Your timing: '+String(t.text).toLowerCase()},[
h('span','rs-tm-txt',null,[h('span','rs-tm-k',{text:t.kicker||'YOUR TIMING'}),h('b','rs-tm-v',null,String(t.text).split(' · ').map(function(p){return h('span','rs-tm-line',{text:p});})),note]),
go
]);
}


function paceTipEl(d){
var T=TC.Calm&&TC.Calm.PACE_TIP;
return d&&d.paceTip&&T?UI.tip(T.id,T.text,{inSight:true}):null;
}


function advNewCard(d){
var a=d&&d.advNew;
if(!a||typeof a.onTry!=='function')return null;
var el=h('div','rs-advnew',{role:'group','aria-label':'New: aim batting'},[
h('span','rs-advnew-txt',null,[h('span','rs-advnew-k',{text:'NEW · AIM BATTING'}),
h('span','rs-advnew-v',{text:'Aim with a stick, then PLAY on time. Six balls to try it.'})]),
h('span','rs-advnew-btns',null,[
btn('btn-secondary btn-sm rs-advnew-go',[h('span',null,{text:'TRY IT'}),icon('next')],function(){a.onTry();},{label:'Try aim batting: six balls'}),
btn('btn-ghost btn-sm rs-advnew-later',[h('span',null,{text:'NOT NOW'})],function(){
if(typeof a.onLater==='function'){try{a.onLater();}catch(e){}}
d.advNew=null;
el.hidden=true;
},{label:'Not now'})
])
]);
return el;
}



function practiseCard(d){
var G0=TC.Game,MD=TC.Modes,MU=TC.ModesUI,keep=null,b=null;
if(!d||d.mode==='nets'|| !G0||typeof G0.resultKeep!=='function'|| !MD||typeof MD.practiseFor!=='function'|| !MU||typeof MU.practiseCard!=='function')return null;
try{keep=G0.resultKeep();b=keep&&keep.data===d?MD.practiseFor({cfg:keep.cfg}):null;}catch(e){b=null;}
if(!b)return null;
return MU.practiseCard({ball:b,source:b.source||'quick',cls:'rs-prac',hide:function(){showScreen('none');},
back:function(){return G0.resultBack(keep);}});
}



function achLine(holder){
var A=TC.Achievements,list=holder&&holder.__ach;
if(!list){
list=[];
try{if(A&&typeof A.unseen==='function'){list=A.unseen()||[];if(list.length&&typeof A.markSeen==='function')A.markSeen();}}catch(e){list=[];}
if(holder&&typeof holder==='object'){try{holder.__ach=list;}catch(e2){}}
}
if(!list.length)return null;



var ev0=holder&&(holder.event||(holder.report&&holder.report.event))||null;
var key=ev0&&ev0.key!==undefined&&ev0.key!==null?String(ev0.key):null;
var here=[],earlier=[];
list.forEach(function(x){if(x&&x.src&&key&&x.src!==key)earlier.push(x);else here.push(x);});



var ord={};
try{(A&&A.LIST||[]).forEach(function(d,i){ord[d.id]=i;});}catch(eO){}
var rank=function(x){return x&&hasOwn.call(ord,x.id)?ord[x.id]:1e6;};
function one(items,kicker){
items=items.slice().sort(function(a,b){return rank(a)-rank(b)||(String(a.name)<String(b.name)? -1:1);});
var names=items.map(function(x){return upper(x.name);});
var chips=names.slice(0,names.length<=3?3:2).map(function(n){return h('b','tc-achchip',{text:n});});
if(names.length>3)chips.push(h('span','tc-achchip tc-achchip--more',{text:'+ '+(names.length-2)+' MORE'}));


var desc='';
if(items.length===1){try{var d0=A&&typeof A.byId==='function'?A.byId(items[0].id):null;desc=d0&&d0.desc?String(d0.desc):'';}catch(eD){desc='';}}
return h('p','tc-achline',{role:'status','aria-label':kicker.toLowerCase()+': '+names.join(', ')+(desc?'. '+desc:'')},[
icon('star','tc-achline-ic'),
h('span','tc-achline-t',null,[h('span','tc-achline-k',{text:kicker}),h('span','tc-achline-v tc-achchips',null,chips),
desc?h('span','tc-achline-d',{'data-fid':'ach-desc',text:desc}):null])
]);
}
var out=[];
if(here.length)out.push(one(here,here.length===1?'ACHIEVEMENT UNLOCKED':here.length+' ACHIEVEMENTS UNLOCKED'));
if(earlier.length)out.push(one(earlier,earlier.length===1?'UNLOCKED IN AN EARLIER MATCH':earlier.length+' UNLOCKED IN EARLIER MATCHES'));
return out.length===1?out[0]:h('div','tc-achlines',null,out);
}

function careerStrip(c){
if(!c||typeof c!=='object')return null;
var frac=clamp(isNum(c.xpFrac)?c.xpFrac:0,0,1);
var coins=isNum(c.coins)?c.coins:0,xp=isNum(c.xp)?c.xp:0;
return h('div','rs-career',{role:'status','aria-label':'Cap Tour: plus '+coins+' coins, plus '+xp+' XP, level '+c.level},[
h('div','rs-cr-row',null,[
h('span','rs-cr-coins num',null,[h('i','rs-cr-coin',{'aria-hidden':'true'}),h('b',null,{text:'+'+coins})]),
h('span','rs-cr-xp num',null,[h('b',null,{text:'+'+xp}),h('small',null,{text:' XP'})]),
h('span','rs-cr-lv',null,[
h('small',null,{text:'LV'}),h('b','num',{text:String(isNum(c.level)?c.level:1)}),
h('span','rs-cr-bar',{'aria-hidden':'true'},h('i',null,{style:{width:(frac*100).toFixed(1)+'%'}}))
]),
c.levelUp?h('span','rs-cr-up',{text:'LEVEL UP'}):null
]),
c.note?h('p','rs-cr-note',{text:upper(c.note)}):null
]);
}


var BUILDERS={
loading:buildLoading,title:buildTitle,play:buildPlay,settings:settingsScreen,
howto:buildHowto,pause:buildPause,result:buildResult,credits:buildCredits
};

function closeScreen(dir){
var old=S.screenEl;
S.screenEl=null;
calStop();
if(S.sheet){try{S.sheet.close(true);}catch(e){}S.sheet=null;}
if(!old)return;
old.classList.remove('is-in');
old.setAttribute('data-nav-out',dir||'fade');
old.classList.add('is-leaving');
old.setAttribute('aria-hidden','true');

var keep=S.setCache&&S.setCache.el===old;
if(keep)S.setCache.sig=settingsSig(null);
later(function(){
if(keep&&S.setCache&&S.setCache.el===old&&S.screenEl!==old){if(old.parentNode)old.parentNode.removeChild(old);}
else if(S.screenEl!==old)removeEl(old);
},reducedMotion()?0:220);
}






function calmIn(el){
if(el&&document.documentElement.classList.contains('tier-lowend'))el.classList.add('is-instant','is-calm');
}
function showScreen(name,data){
if(!S.inited)return;
name=name||'none';
var d=data||{};
if(name==='loading'&&S.screen==='loading'&&S.screenEl){updateLoading(d);return;}
if(name!=='loading')clearInterval(S.loadingTick);


var dir=S.navDir||'fade';
S.navDir='fade';
if(name==='pause')dir='pop';
if(name!=='settings')S.rosterOpen=false;
var was=S.screen;
closeScreen(dir);
S.screen=name;
S.screenData=d;
toggle(S.root,'has-screen',name!=='none');
S.root.setAttribute('data-screen',name);
if(name==='none'|| !BUILDERS[name]){
var cleared=name==='none';
if(!cleared&&window.console)console.warn('[TC.UI] unknown screen '+name);
S.screen='none';
toggle(S.root,'has-screen',false);
refreshLive();
if(S.toastCur)raf(placeToasts);
raf(proToastsMoved);

if(cleared)call('onScreen','none');
return;
}
if(name==='title'||name==='loading')S.backTo='title';
if(d&&d.backTo)S.backTo=d.backTo;
var el=BUILDERS[name](d);
el.classList.add('tc-screen','tc-screen--'+name);

if(S.splash){S.splash=false;if(name==='loading')el.classList.add('is-cont');}
el.setAttribute('data-nav',dir);
E.screens.appendChild(el);
S.screenEl=el;
if(name!=='loading'&& !(name==='title'&&was==='loading'))calmIn(el);
void el.offsetWidth;
el.classList.add('is-in');
if(typeof el.__mounted==='function'){try{el.__mounted();}catch(e){if(window.console)console.warn('[TC.UI] '+name+' mounted',e);}}
var primary=el.querySelector('[data-primary]');
if(primary&&S.inputMode==='keys'){try{primary.focus({preventScroll:true});}catch(e){primary.focus();}}
else if(name!=='loading')a11yScreen(el);
refreshLive();

if(S.toastCur)raf(function(){if(!S.toastCur)return;placeToasts();if(E.toasts.getAttribute('data-slot')==='anchor')reserveAnchor(S.toastCur.el);});
raf(proToastsMoved);
if(name==='title'){raf(markTitleBand);settingsPrebuild();}
call('onScreen',name);
}



function proToastsMoved(){
try{if(TC.ProUI&&typeof TC.ProUI.toastsMoved==='function')TC.ProUI.toastsMoved();}catch(e){}
}


function markTitleBand(){
var b=null;
try{b=UI.getTitleBand();}catch(e){b=null;}
if(!b|| !S.root)return;
S.root.style.setProperty('--title-band-top',Math.round(b.top)+'px');
S.root.style.setProperty('--title-band-bottom',Math.round(b.bottom)+'px');


var cor=S.screenEl?layoutBox(S.screenEl.querySelector('.tt-corners')):null,col=S.screenEl?layoutBox(S.screenEl.querySelector('.tt-main')):null;
var W=S.root.clientWidth||0;
if(cor&&cor.right>0)S.root.style.setProperty('--title-free-l',Math.round(cor.right)+'px');
if(col&&W>0&&col.left>W*0.3)S.root.style.setProperty('--title-free-r',Math.round(W-col.left)+'px');
}
function openScreen(name,data,from){

if(name==='credits'||(name==='howto'&&S.screen==='settings'))S.creditsBack=S.backTo;
S.backTo=from||S.screen||'title';
S.navDir='fwd';
showScreen(name,data);
}
function goBack(){
var to=S.backTo||'title';
if(to===S.screen)to='title';
S.navDir='back';
if(to==='modes'&&TC.ModesUI&&typeof TC.ModesUI.openHub==='function'){

S.backTo='title';S.navDir='fade';
showScreen('none');
TC.ModesUI.openHub('back');
return;
}
if(to==='career'){

S.backTo='title';
S.navDir='fade';
showScreen('none');
call('onCareer');
return;
}
if(to==='result'){

var rb=S.resultBack;
S.resultBack=null;
S.backTo='title';
if(rb){showScreen('result',rb);return;}
to='title';
}
var fromCredits=S.screen==='credits'||S.screen==='howto';

showScreen(to,to==='title'?{records:S.records,career:S.career}:to==='pause'&&S.pauseData?U.shallowMerge({},S.pauseData,{settings:S.settings}):S.settings);
if(fromCredits&&to==='settings')S.backTo=S.creditsBack||'title';
}

function back(){
if(S.modal){S.modal.close();return true;}
if(S.sheet){sfx('ui_back');S.sheet.close();return true;}
if(S.rosterOpen){

var PU=TC.ProUI;
if(PU&&typeof PU.isOpen==='function'&&PU.isOpen()&&typeof PU.back==='function'){PU.back();return true;}
S.rosterOpen=false;
}
var s=S.screen;
if(s==='play'||s==='settings'||s==='howto'||s==='credits'){sfx('ui_back');goBack();return true;}
if(s==='pause'){call('onResume');return true;}
return false;
}





function resumePrompt(info,onResume,onDiscard){
if(!S.inited){S.pendingPrompt=[info,onResume,onDiscard];return{close:function(){S.pendingPrompt=null;}};}
closeResumePrompt(true);
info=info||{};
var chosen=false;
function choose(fn,label){
if(chosen)return;
chosen=true;
close();
if(typeof fn==='function'){try{fn();}catch(e){if(window.console)console.error('[TC.UI] resumePrompt '+label+' threw',e);}}

if(label==='onDiscard')later(refreshContinue,0);
}

var resumeB=btn('btn-primary btn-block',[icon('play','btn-play-ic'),h('span',null,{text:'RESUME MATCH'})],function(){choose(onResume,'onResume');});
resumeB.setAttribute('data-primary','');
var discardB=info.keep?btn('btn-ghost btn-block','LATER',function(){choose(onDiscard,'onLater');})
:confirmBtn('btn-ghost btn-block','DISCARD','TAP AGAIN TO DISCARD',function(){choose(onDiscard,'onDiscard');});
var card=h('div','rpm-card',{role:'alertdialog','aria-modal':'true','aria-labelledby':'tc-rpm-t','aria-describedby':'tc-rpm-l'},[
h('div','rpm-head',null,[
h('span','rpm-eb',null,[icon('restart','rpm-eb-ic'),h('span',null,{text:upper(info.eyebrow||'Match interrupted')})]),
h('h2','rpm-title',{id:'tc-rpm-t',text:upper(info.title||'Your match')})
]),
h('div','rpm-body tx-stagger',null,[
info.line?h('p','rpm-line num',{id:'tc-rpm-l',text:upper(info.line)}):null,

h('p','rpm-quip',{text:info.quip||'It picks up from the next ball.'}),
h('div','rpm-btns',null,[resumeB,discardB])
])
]);
var el=h('div','tc-modal tc-resume',{'data-noskip':''},[h('div','tc-modal-scrim'),card]);
S.root.appendChild(el);
void el.offsetWidth;
el.classList.add('is-in');
var ax=a11yDialog(card,{wrap:el});
if(S.inputMode==='keys'){try{resumeB.focus({preventScroll:true});}catch(e){resumeB.focus();}}
var closed=false;
function close(hard){
if(closed)return;
closed=true;
ax.close();
if(S.modal&&S.modal.el===el)S.modal=null;
el.classList.remove('is-in');
el.classList.add('is-leaving');
later(function(){removeEl(el);},hard||reducedMotion()?0:200);
}
S.modal={el:el,close:close};
return{close:function(){close(false);}};
}
function closeResumePrompt(hard){
S.pendingPrompt=null;
if(S.modal)S.modal.close(hard);
}


UI.showScreen=showScreen;

UI.timingCal={NOTCHES:OFF_NOTCHES,notch:offNotch,words:offWords,miss:offMiss};
UI.updateHUD=updateHUD;
UI.setHUDVisible=setHUDVisible;
UI.setControlsVisible=setControlsVisible;
UI.setLoft=setLoft;
UI.popup=popup;
UI.timing=timing;
UI.clearTiming=clearTiming;
UI.commentary=commentary;
UI.commentaryNow=commentaryNow;
UI.dropLine=dropLine;
UI.speedGun=speedGun;
UI.gunText=function(){return S.gunText||'';};
UI.bowlerIntro=bowlerIntro;
UI.toast=toast;

UI.toastEnd=function(text){
text=String(text||'');
for(var i=S.toastQ.length-1;i>=0;i--)if(S.toastQ[i].text===text)S.toastQ.splice(i,1);
if(S.toastCur&&S.toastCur.text===text)endToast(S.toastCur.el,false);
};
UI.flashButton=flashButton;
UI.setFocus=setFocus;
UI.setFieldBtn=setFieldBtn;

UI.applyControlPrefs=applyControlPrefs;
UI.setHand=setHand;

UI.settingsKept=function(){var c=S.setCache;return{kept: !!(c&&c.el),same: !!(c&&c.el&&c.sig&&c.sig===settingsSig(null))};};
UI.getHand=function(){return S.hand==='L'?'L':'R';};
UI.callout=callout;



UI.milestone=function(c){if(!c){milestoneOff(false);return null;}return milestoneCard(c);};
UI.setReplay=setReplay;

UI.ceremonyCard=function(d){
if(!d)return lowerThird('cer',null);
var gold= /PLAYER OF THE MATCH/i.test(String(d.kicker||''));

return lowerThird('cer',{kicker:d.kicker,title:d.title,line:d.line,why:d.why,flag:d.flag,tone:d.tone||(gold?'gold':S.day?'day':'lime'),hint:d.noSkip?null:'TAP TO SKIP'});
};




UI.setDay=function(th){
var kinds=['pink','red','festive','summer','national','historic','night','season'];
S.day=th&&th.kind?{kind:th.kind,accent:th.accent,flag:th.flag||null}:null;
try{
var de=document.documentElement;
kinds.forEach(function(k){de.classList.remove('tc-day--'+k);});
de.classList[S.day?'add':'remove']('tc-day');
if(S.day){
de.classList.add('tc-day--'+(kinds.indexOf(th.kind)>=0?th.kind:'season'));
de.style.setProperty('--tc-day-acc',th.accent||'#C8F03C');
de.style.setProperty('--tc-day-deep',th.deep||'#14264A');
de.style.setProperty('--tc-day-ink',th.ink||'#0E1210');
}else['--tc-day-acc','--tc-day-deep','--tc-day-ink'].forEach(function(v){de.style.removeProperty(v);});
}catch(e){}
return S.day;
};
UI.getDay=function(){return S.day?{kind:S.day.kind,accent:S.day.accent,flag:S.day.flag}:null;};


UI.lowerThirdUp=function(){return S.l3&&S.l3.el?S.l3.kind:null;};





UI.replayCaption=function(d,now){
if(!d)return lowerThird('rp',null,!!now);
staleChip();


if(S.pop.cur&&S.pop.cur.kind==='out'&& !S.pop.cur.leaving)exitPopup(true);
return lowerThird('rp',{kicker:d.kicker||'REPLAY',title:d.title||'',line:d.line||'',tone:d.tone||'gold',moment: !!d.moment});
};
UI.highlightCaption=function(d){
if(!d)return lowerThird('hl',null);
var t=String(d.title||''),mine= /YOUR WICKET/.test(t);
var tone=d.tone||(mine?'lime': /^(BOWLED|LBW|CAUGHT|PLAYED ON|RUN OUT|STUMPED)/.test(t)?'red': /^SIX/.test(t)|| !/^FOUR/.test(t)?'gold':'lime');
return lowerThird('hl',{kicker:'YOUR HIGHLIGHTS'+(isNum(d.n)&&isNum(d.of)?' · '+d.n+' / '+d.of:''),title:t,line:d.line,tone:tone});
};


UI.setBroadcast=function(on){
S.broadcast= !!on;

if(S.broadcast&&S.toastCur){
var tc=S.toastCur;

if(tc.item&&(tc.item.back|0)<TOAST_BACKS){tc.item.back=(tc.item.back|0)+1;S.toastQ.unshift(tc.item);}
S.toastCur=null;
clearTimeout(tc.el.__tcT);
endToast(tc.el,true);
}
if(!S.broadcast){clearTimeout(S.timers.toastQ);S.timers.toastQ=later(flushToasts,250);}
if(!E.mid)return;
toggle(E.mid,'is-broadcast',S.broadcast);
if(S.broadcast){toggle(E.hud,'is-hidden',true);hideCards();if(S.gunText)speedGun('',true);}
else toggle(E.hud,'is-hidden',!S.hudVisible);
toggle(E.mid,'is-hidden',!S.hudVisible&& !S.broadcast);
refreshLive();
};



UI.setSuspended=function(on){
S.suspended= !!on;
if(!E.play)return;
toggle(E.play,'is-suspended',S.suspended);
if(S.suspended&&E.foot){
var downs=E.foot.querySelectorAll('.is-down');
for(var i=0;i<downs.length;i++)downs[i].classList.remove('is-down');
if(S.loftHeld)holdLoft(false);
}
};
UI.isSuspended=function(){return!!S.suspended;};


UI.setCamAway=function(on){
on= !!on;
if(S.camAway===on)return;
S.camAway=on;
if(E.play)toggle(E.play,'is-camaway',on);
};




UI.setAside=function(on){
S.aside= !!on;
if(!E.play)return;
toggle(E.play,'is-aside',S.aside);
msTopSync();
if(S.aside&&E.foot){
var downs=E.foot.querySelectorAll('.is-down');
for(var i=0;i<downs.length;i++)downs[i].classList.remove('is-down');
if(S.loftHeld)holdLoft(false);
}
};
UI.isAside=function(){return!!S.aside;};

UI.isHUDVisible=function(){return!!S.hudVisible;};
UI.areControlsVisible=function(){return!!S.controlsVisible;};
UI.applyA11y=function(s){if(s&&typeof s==='object'&&S.settings)mergeSettings(s);applyA11y(s||null);};
UI.wagonWheel=wagonWheel;
UI.wagonBlock=wagonBlock;

UI.setHudContext=function(c){
S.hudCtx=c&&typeof c==='object'&&(c.text||c.you||c.caption)?
{text:c.text?String(c.text):'',you:c.you?String(c.you):'',caption:c.caption?String(c.caption):'',
kind:c.kind==='bat'||c.kind==='bowl'||c.kind==='field'?c.kind:'',
hurt:c.hurt?String(c.hurt):'',
duel:c.duel&&typeof c.duel==='object'?c.duel:null}:null;
if(!E.hud)return;
if(S.lastHud)updateHUD(S.lastHud);else renderCtx();
};

UI.cardsOpen=function(){return!!S.cardsOpen;};
UI.cardsSoon=function(){return!!(S.oc&&S.oc.pend);};
UI.midEl=function(){return E.mid||null;};
UI.hudBar=function(){return E.hBar||null;};
UI.showCards=function(open){if(open===false)hideCards();else showCards('tap');};


UI.bowlTypeText=function(b,long){return bowlType(b,long);};
UI.achLine=achLine;



UI.resultTiles=function(list){
if(!list|| !list.length)return null;
return h('div','rs-tiles',{role:'list'},list.map(function(t){
var n=h('b','rs-tile-n num',{text:String(t[1])+(t[2]||'')});
if(isNum(t[1]))countUp(n,t[1],{ms:420,suffix:t[2]||''});
return h('div','rs-tile',{role:'listitem'},[n,h('span','rs-tile-k'+(String(t[0]).length>10?' is-long':''),{text:t[0]})]);
}));
};
UI.timingRow=function(d){return timingRow(d);};
UI.ocWords=function(){var q=S.ocEq||{};return{caption:q.caption||'',status:q.status||'',cond:q.cond||'',state:q.state||''};};

UI.debugOverCard=function(){S.oc.pend=null;S.oc.first=false;return showCards('over');};

UI.advice=advice;
UI.earlyTap=earlyTap;
UI.coachGlow=coachGlow;
UI.tutorial=tutorial;



var TIPS_KEY='tonk.ui.tips.v1',TIP_SEEN_MS=3500;
function tipsSeen(){try{var v=JSON.parse(window.localStorage.getItem(TIPS_KEY)||'{}');return v&&typeof v==='object'?v:{};}catch(e){return{};}}
function tipMark(id){try{var v=tipsSeen();v[id]=1;window.localStorage.setItem(TIPS_KEY,JSON.stringify(v));}catch(e){}}
UI.tipSeen=function(id){return tipsSeen()[id]===1;};
UI.tipReset=function(id){try{var v=tipsSeen();if(id)delete v[id];else v={};window.localStorage.setItem(TIPS_KEY,JSON.stringify(v));}catch(e){}};



var TIP_LIVE=null;
function tipLiveId(){
var L=TIP_LIVE;
if(!L||L.gone|| !L.el.parentNode|| !document.body.contains(L.el))return null;
try{if(L.el.closest&&L.el.closest('.is-leaving'))return null;}catch(e){}
return L.id;
}
UI.tipLive=tipLiveId;

var TIP_LOOK_MS=500;
function tipInSight(el){
var r=el.getBoundingClientRect(),vh=window.innerHeight||document.documentElement.clientHeight||0;
if(!(r.height>0)||r.top< -1||r.bottom>vh+1)return false;
for(var a=el.parentElement;a&&a!==document.body;a=a.parentElement){
var oy=window.getComputedStyle?window.getComputedStyle(a).overflowY:'';
if(/(auto|scroll|hidden)/.test(oy)&&a.scrollHeight>a.clientHeight+1){
var ar=a.getBoundingClientRect();
if(r.top<ar.top-1||r.bottom>ar.bottom+1)return false;
}
}
return true;
}
UI.tipInSight=tipInSight;
UI.tip=function(id,text,opts){
if(!id|| !text||tipsSeen()[id]===1)return null;
var calls=opts&&opts.calls? +opts.calls:0,live=tipLiveId();
if(TC.Calm&&typeof TC.Calm.tipOk==='function'? !TC.Calm.tipOk(id,live,calls):(live&&live!==id)||calls>0)return null;
var el=h('button','tc-tip',{type:'button','data-noskip':'','data-tip':id,'aria-label':'Tip: '+text+' Tap to close.'},[
h('span','tc-tip-t',{text:text}),h('span','tc-tip-x',{text:'GOT IT'})]);
var gone=false,timer=0,rec={id:id,el:el,gone:false};
TIP_LIVE=rec;
var close=function(marked){
if(gone)return;
gone=true;rec.gone=true;clearTimeout(timer);
if(marked)tipMark(id);
el.classList.add('is-gone');
setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},reducedMotion()?0:220);
};
el.addEventListener('click',function(ev){ev.stopPropagation();close(true);});
if(opts&&opts.inSight){


var shown=0;
var look=function(){
if(gone|| !el.parentNode|| !document.body.contains(el))return;
shown+=tipInSight(el)?TIP_LOOK_MS:0;
if(shown>=TIP_SEEN_MS)tipMark(id);else timer=setTimeout(look,TIP_LOOK_MS);
};
timer=setTimeout(look,TIP_LOOK_MS);
}else{
timer=setTimeout(function(){if(!gone&&el.parentNode&&document.body.contains(el))tipMark(id);},TIP_SEEN_MS);
}
onGone(el,function(){clearTimeout(timer);});
return el;
};

UI.bowlerIntroDock=function(){bowlerIntroDock(false);};
UI.bowlerIntroEnd=bowlerIntroEnd;
UI.setBallLive=setBallLive;
UI.calmIn=calmIn;
UI.clearForDelivery=clearForDelivery;

UI.fx=fx;
UI.switchBtn=switchBtn;
UI.reducedMotion=reducedMotion;
UI.setReduceMotion=setReduceMotion;



UI.orientation=orientPref;
UI.setOrientation=setOrientation;
UI.orientationLock=function(){var m=orientPref();return m==='auto'?null:m;};
UI.resumePrompt=resumePrompt;
UI.closeResumePrompt=function(){closeResumePrompt(false);};


UI.holdBack=function(close){
if(typeof close!=='function')return function(){};

var m={el:null,prev:S.modal,dead:false,close:function(){pop();close();}};
function pop(){m.dead=true;if(S.modal!==m)return;var p=m.prev;while(p&&p.dead)p=p.prev;S.modal=p||null;}
S.modal=m;
return pop;
};
UI.toastSlot=toastSlot;


UI.toastsMoved=function(){if(S.toastCur)placeToasts();};


UI.afterWrites=function(key,fn,late){if(typeof fn==='function')afterWrites(String(key),fn,!!late);};


UI.restartAnim=function(el,cls){if(el&&cls)restartAnim(el,String(cls));};


UI.flushWrites=function(){if(FL.jobs.length||FL.late.length||FL.anims.length)flushWrites();};


UI.fitCards=function(){try{ocFitBoth();}catch(e){}};


UI.cardHoldsCloseUp=function(){return ocCardUp()&& !!(S.oc.covers||S.oc.blind);};
UI.placeToastBox=function(box){



if(box&& !box.firstElementChild&&typeof MutationObserver==='function'){
if(!box.__tcMo){box.__tcMo=new MutationObserver(function(){if(box.firstElementChild)placeToastBox(box);});box.__tcMo.observe(box,{childList:true});}
return;
}
placeToastBox(box);
};

UI.toastBusy=function(){return!!S.toastCur||stageBusy('toast');};

UI.firstNotice=function(){return firstLeft()>0;};


UI.stageBusy=function(level){return stageBusy(String(level||'toast'));};

UI.stageSync=function(){stageSync();};
UI.stage=function(){
var x=stageScan(),oc=ocCardUp();


return{prompt:x.prompt,drs:x.drs,moment:momentUp()||oc,big:bigPopUp(),callout: !!S.co.cur,lower:x.lower,streak:x.streak,
intro:introUp(),toast: !!S.toastCur,line: !!(E.ticker&&E.ticker.classList.contains('is-on')),
over:oc,overDue: !!S.oc.pend,overCut: !!S.oc.cut&& !oc,hold:holdFor()};
};


UI.holdFor=holdFor;

UI.back=back;
UI.clearPopups=clearPopups;
UI.readFor=readFor;
UI.outReadLeft=outReadLeft;
UI.currentScreen=function(){return S.screen;};
UI.faceSVG=faceSVG;
UI.getInputMode=function(){return S.inputMode;};


UI.testLine=function(t,m){return t&&typeof t==='object'?testLabel(t,m||null):null;};
UI.setRecords=function(rec){S.records=rec||null;};

UI.setCareer=function(c){S.career=c||null;};

UI.getPlayRect=function(){
if(!E.mid)return null;
var r=E.mid.getBoundingClientRect();
return{top:r.top,left:r.left,width:r.width,height:r.height,bottom:r.bottom,right:r.right};
};



function layoutBox(el){
if(!el|| !S.root||(!el.offsetWidth&& !el.offsetHeight))return null;
var y=0,n=el;
while(n&&n!==S.root){y+=n.offsetTop;n=n.offsetParent;}
var r=el.getBoundingClientRect(),rr=S.root.getBoundingClientRect();
if(TC.MoveButtons)r=TC.MoveButtons.unshift(el,r);
return{top:y,bottom:y+el.offsetHeight,left:r.left-rr.left,right:r.right-rr.left};
}












UI.continuePick=continuePick;
UI.continueNow=function(pt){return continuePick(continueCtx(pt));};
UI.getTitleBand=function(){
if(S.screen!=='title'|| !S.screenEl)return null;
var top=layoutBox(S.screenEl.querySelector('.tt-top')),bot=layoutBox(S.screenEl.querySelector('.tt-bottom'));
var H=S.root.clientHeight||0,W=S.root.clientWidth||0;
if(!top|| !bot|| !(H>0))return null;
if(W>0&&bot.left>W*0.3){
var foot=layoutBox(S.screenEl.querySelector('.tt-foot'));
return{top:top.bottom,bottom:foot&&foot.top>top.bottom?foot.top:H,height:H,left:top.left,right:top.right,width:W};
}
return{top:top.bottom,bottom:bot.top,height:H,left:0,right:W,width:W};
};
UI.getSafeInsets=function(xMin,xMax,extra,extraTop){
if(!S.root|| !E.play)return null;
var H=S.root.clientHeight||window.innerHeight||0,W=S.root.clientWidth||window.innerWidth||0;
if(!(H>0&&W>0))return null;
if(!isNum(xMin))xMin=0;
if(!isNum(xMax))xMax=W;
var top=0,minTop=H,i,b;



var land=landPhone(W,H);
var tops=land?[E.hBar,E.hBowl,E.hPause]:[E.hud];
if(Array.isArray(extraTop))tops=tops.concat(extraTop.filter(function(el){return!!(el&&el.nodeType===1&&S.root.contains(el));}));
tops.forEach(function(el){
var bx=layoutBox(el);
if(!bx|| !(bx.top<H*0.45&&bx.bottom>top))return;
if(land&&(bx.right<=W*CORRIDOR[0]||bx.left>=W*CORRIDOR[1]))return;
top=bx.bottom;
});
var list=[];
if(S.inputMode==='touch')list=[E.btn.leg.__plate,E.btn.off.__plate,E.btn.block.__plate,E.loft,E.loft2];
else list=[E.keyStrip];
if(E.focus&& !E.focus.hidden)list.push(E.focus);
if(Array.isArray(extra))list=list.concat(extra.filter(function(el){return!!(el&&el.nodeType===1&&S.root.contains(el));}));
for(i=0;i<list.length;i++){
b=layoutBox(list[i]);
if(!b||b.top<H*0.45)continue;
if(b.right<xMin||b.left>xMax)continue;
if(b.top<minTop)minTop=b.top;
}



[E.ticker,E.timing].forEach(function(el){
if(land&&el===E.timing)return;
var bx=layoutBox(el);
if(bx&&el===E.timing&&E.tmRow&&E.tmRow.offsetHeight)bx.top=bx.bottom-E.tmRow.offsetHeight;
if(!bx||bx.top<H*0.45)return;
if(el===E.timing&&(bx.right<xMin||bx.left>xMax))return;
if(bx.top<minTop)minTop=bx.top;
});
return{top:Math.round(top),bottom:Math.round(Math.max(0,H-minTop)),width:W,height:H};
};

TC.UI=UI;
})(window.TC=window.TC||{});
