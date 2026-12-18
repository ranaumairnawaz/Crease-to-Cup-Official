































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var doc=root.document;

var S={on:false,built:false,loft:false,cheeky:false,g:null,live:null,coach:false,glow:[],prefs:null,
stats:{reads:0,taps:0,near:0},rest:false,insetB:0,box:null};
var E={};
var CTL_SCALE={s:0.86,m:1,l:1.16};

function report(e,where){
try{if(TC.Game&&TC.Game.reportError)TC.Game.reportError(e,'batswipe.'+where);else if(root.console)root.console.error(e);}catch(x){}
}
function sfx(name,opts){try{if(TC.Audio&&TC.Audio.play)TC.Audio.play(name,opts);}catch(e){}}
function now(){return TC.Util&&TC.Util.now?TC.Util.now():Date.now();}
function evTime(ev){return TC.Util&&TC.Util.eventTime?TC.Util.eventTime(ev):now();}
function store(){return TC.Util&&TC.Util.store?TC.Util.store:null;}
function h(tag,cls,attrs,kids){
var el=doc.createElement(tag);
if(cls)el.className=cls;
if(attrs)for(var k in attrs){
if(!Object.prototype.hasOwnProperty.call(attrs,k)||attrs[k]===null||attrs[k]===undefined)continue;
if(k==='text')el.textContent=attrs[k];
else if(k==='html')el.innerHTML=attrs[k];
else el.setAttribute(k,attrs[k]);
}
if(kids)(Array.isArray(kids)?kids:[kids]).forEach(function(c){if(c)el.appendChild(c);});
return el;
}
function toggle(el,cls,on){if(el)el.classList[on?'add':'remove'](cls);}
function BS(){return TC.BatSwipe||null;}
function K(){return TC.Swipe||null;}


function trail(fn,a,b,c,d){try{var T=TC.BatTrail;if(T&&T[fn])T[fn](a,b,c,d);}catch(e){}}
function restart(el,cls,ms){
if(!el)return;
el.classList.remove(cls);
void el.offsetWidth;
el.classList.add(cls);
clearTimeout(el.__tcSwT);
el.__tcSwT=setTimeout(function(){el.classList.remove(cls);},ms);
}


var PILL={
loft:{label:'LOFT',aria:'Loft: in the air. Stays on'},
cheeky:{label:'CHEEKY',aria:'Cheeky: sweeps, scoops, ramps, the charge. One ball'}
};
function bindPress(el,fn){
el.addEventListener('pointerdown',function(ev){
if(ev.button!==undefined&&ev.button>0)return;
ev.preventDefault();ev.stopPropagation();
el.classList.add('is-down');
try{fn(ev);}catch(e){report(e,'pill');}
});
['pointerup','pointercancel','pointerleave'].forEach(function(t){el.addEventListener(t,function(){el.classList.remove('is-down');});});
el.addEventListener('click',function(ev){if(ev.detail===0){try{fn(ev);}catch(e){report(e,'pill');}}});
el.addEventListener('contextmenu',function(ev){ev.preventDefault();});
}
function pill(name){
var m=PILL[name];
var el=h('button','bsw-pill bsw-pill--'+name,{type:'button',tabindex:'-1','aria-pressed':'false','aria-label':m.aria,'data-noskip':''},
[h('span','bsw-ptxt',{text:m.label}),h('span','bsw-on',{text:'ON','aria-hidden':'true'})]);
bindPress(el,function(){


if(S.phase==='live')return;
setPill(name,!S[name]);
if(name==='cheeky'&&S.cheeky&&TC.FirstBall)TC.FirstBall.cheeky('swipe');
sfx('ui_toggle',{volume:0.6});
});
return el;
}
var COACH_PILLS='Set LOFT or CHEEKY before he runs in.';
var THUMB_SVG='<svg viewBox="0 0 40 64" aria-hidden="true" focusable="false"><path d="M20 6v40" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 7"/>'+
'<path d="M11 15l9-10 9 10" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="52" r="9" fill="currentColor" opacity="0.9"/></svg>';

function build(){
if(S.built|| !doc)return!!S.built;
var play=doc.querySelector('.tc-play'),foot=play?play.querySelector('.tc-foot'):null;
if(!play|| !foot)return false;
S.built=true;
E.play=play;
E.loft=pill('loft');
E.cheeky=pill('cheeky');
E.coachText=h('b','bsw-coach-t');
E.coachSub=h('small','bsw-coach-s',{text:COACH_PILLS});
E.coach=h('div','bsw-coach',{role:'status','aria-live':'polite'},[h('span','bsw-thumb',{html:THUMB_SVG}),h('span','bsw-coach-w',null,[E.coachText,E.coachSub])]);


E.root=h('div','tc-bsw',{'data-noskip':'','aria-label':'Swipe batting: LOFT and CHEEKY, set between balls'},[E.cheeky,E.loft]);
play.appendChild(E.root);


E.mid=play.querySelector('.tc-mid');
(E.mid||E.root).appendChild(E.coach);

E.fx=h('div','tc-bsw-fx',{'aria-hidden':'true'});
play.insertBefore(E.fx,play.firstChild);
trail('prepare');
bindPad(play);
applyPrefs(S.prefs||null);
render();
return true;
}


function isLive(){try{return typeof S.live==='function'? !!S.live():false;}catch(e){return false;}}
function measure(){

var r=E.play.getBoundingClientRect(),pb=0;
try{pb=parseFloat(root.getComputedStyle(E.play).paddingBottom)||0;}catch(e){pb=0;}
S.box={left:r.left,top:r.top,w:r.width,h:r.height};
S.insetB=Math.max(0,pb-10);
return S.box;
}
function sample(ev){return{x:ev.clientX,y:ev.clientY,t:evTime(ev)};}
function push(g,s){
var last=g.samples[g.samples.length-1];
if(s.t<last.t||(s.x===last.x&&s.y===last.y))return;
g.samples.push(s);
}
function bindPad(el){
el.addEventListener('pointerdown',function(ev){
if(!S.on||(ev.button!==undefined&&ev.button>0))return;
if(S.g){ev.stopPropagation();return;}




if(!isLive())return;
var t=ev.target,Kt=K();
measure();
ev.stopPropagation();
if(ev.stopImmediatePropagation)ev.stopImmediatePropagation();
if(Kt&&Kt.isPalm(ev))return;
var t0=evTime(ev),pz=t&&t.closest?t.closest('.hud-pause'):null,pr=null;
if(pz){try{var rb=pz.getBoundingClientRect();pr={l:rb.left,t:rb.top,r:rb.left+rb.width,b:rb.top+rb.height};}catch(eP){pr=null;}}
var g=S.g={id:ev.pointerId,t0:t0,samples:[{x:ev.clientX,y:ev.clientY,t:t0}],done:false,pause:pr};
try{el.setPointerCapture(ev.pointerId);}catch(e){}
try{if(TC.Input&&TC.Input.touchBegin)TC.Input.touchBegin(t0,function(){flushG(g);});}catch(e2){report(e2,'begin');}
var wait=(Kt?Kt.BAT.timeMs:120)+4;
g.timer=setTimeout(function(){flushG(g);},wait);
trail('down','swipe',ev.clientX,ev.clientY);
},{capture:true,passive:true});
function move(ev){
var g=S.g;
if(!g||g.id!==ev.pointerId)return;
if(!g.done){
var list=typeof ev.getCoalescedEvents==='function'?ev.getCoalescedEvents():null;
if(list&&list.length)for(var i=0;i<list.length;i++)push(g,sample(list[i]));
else push(g,sample(ev));
var r=BS().read(g.samples,{now:g.samples[g.samples.length-1].t});
if(r.kind!=='pending')commit(g,r);
}

if(S.g===g)trail('move',ev.clientX,ev.clientY);
}
el.addEventListener('pointermove',move,{passive:true});
if('onpointerrawupdate'in root)el.addEventListener('pointerrawupdate',move,{passive:true});
function up(ev){
var g=S.g;
if(!g||g.id!==ev.pointerId)return;
if(!g.done){
push(g,sample(ev));
commit(g,BS().read(g.samples,{up:true,now:evTime(ev)}));
}
S.g=null;
S.rest=false;
trail('up');
}
el.addEventListener('pointerup',up,{passive:true});
el.addEventListener('pointercancel',up,{passive:true});
}
function flushG(g){
if(!g||g.done||S.g!==g)return;
var r=BS().read(g.samples,{now:Math.max(now(),g.t0+(K()?K().BAT.timeMs:120))});
if(r.kind==='pending')r=BS().read(g.samples,{up:true,now:now()});
commit(g,r);
}
function commit(g,r){
if(!g||g.done|| !r||r.kind==='pending')return;
g.done=true;
clearTimeout(g.timer);
try{if(TC.Input&&TC.Input.touchEnd)TC.Input.touchEnd();}catch(e){}

if(g.pause&&r.kind==='tap'&&pauseTap(g)){
S.stats.pauses=(S.stats.pauses||0)+1;
try{if(TC.Input&&TC.Input.action)TC.Input.action('pause');}catch(eP){report(eP,'pause');}
trail('cancel');
return;
}
var p=BS().pressOf(r,{loft:S.loft,cheeky:S.cheeky});
if(r.kind==='tap')S.stats.taps++;
else{S.stats.reads++;if(r.dist>=18&&r.dist<=26)S.stats.near++;}
S.early=false;
try{if(TC.Input&&TC.Input.pressAdv)TC.Input.pressAdv(p,g.t0,'touch');}catch(e2){report(e2,'press');}

if(r.kind==='swipe'){
var s0=g.samples[0],s1=g.samples[g.samples.length-1],box=S.box||{left:0,top:0};
streakAt((s0.x+s1.x)/2-box.left,(s0.y+s1.y)/2-box.top,r.phi);
if(!S.early){try{BS().coachNote(store(),'read');}catch(e3){}}
}
try{if(TC.Input&&TC.Input.vibrate)TC.Input.vibrate('tap');}catch(e4){}
}

function pauseTap(g){
var s0=g.samples[0],b=g.pause,slop=K()?K().BAT.slop:10;
for(var i=1;i<g.samples.length;i++){
var dx=g.samples[i].x-s0.x,dy=g.samples[i].y-s0.y;
if(dx*dx+dy*dy>=slop*slop)return false;
}
var s1=g.samples[g.samples.length-1];
return s1.x>=b.l&&s1.x<=b.r&&s1.y>=b.t&&s1.y<=b.b;
}
function streakAt(x,y,phi){
try{if(K()&&E.fx)K().streak(E.fx,x,y,phi);}catch(e){report(e,'streak');}
}


function render(){
if(!S.built)return;
toggle(E.loft,'is-on',S.loft);
toggle(E.cheeky,'is-on',S.cheeky);
toggle(E.loft,'is-under',S.loft&&S.cheeky);
E.loft.setAttribute('aria-pressed',S.loft?'true':'false');
E.cheeky.setAttribute('aria-pressed',S.cheeky?'true':'false');
toggle(E.play,'bsw-live',S.on&&S.phase==='live');
var co= !!(S.coach&&S.on);
toggle(E.coach,'is-on',co);
if(E.mid){
if(co)E.mid.classList.add('has-coach','has-bsw-coach');
else if(E.mid.classList.contains('has-bsw-coach')){
E.mid.classList.remove('has-bsw-coach');
if(!E.mid.querySelector('.tc-coach.is-on'))E.mid.classList.remove('has-coach');
}
}
toggle(E.coach,'is-coach',S.glow.indexOf('swipe')>=0);
toggle(E.loft,'is-coach',S.glow.indexOf('loft')>=0);
toggle(E.cheeky,'is-coach',S.glow.indexOf('cheeky')>=0);
}
function setPill(name,on){
if(name!=='loft'&&name!=='cheeky')return;
S[name]= !!on;
render();
}
function coachText(){
var B=BS();
return B?B.coachLine(store()):'SWIPE WHERE YOU WANT IT. TAP TO BLOCK.';
}


function setOn(on){
on= !!on;
if(on)build();
S.on=on&&S.built;
toggle(doc?doc.querySelector('.tc-play'):null,'tc-batswipe',S.on);
if(TC.UI&&TC.UI.moveSync)TC.UI.moveSync();
if(!S.on){
S.phase='dead';
if(S.g){clearTimeout(S.g.timer);S.g=null;try{if(TC.Input&&TC.Input.touchEnd)TC.Input.touchEnd();}catch(e){}}
trail('cancel');
S.coach=false;S.glow=[];render();
}
return S.on;
}
function applyPrefs(settings){
var s=settings&&typeof settings==='object'?settings:S.prefs||{};
S.prefs=s;
if(!E.root)return;
var k=CTL_SCALE[s.controlSize]||1,op=Number(s.controlOpacity);
E.root.style.setProperty('--ctl-scale','calc('+k+' * var(--ctl-k, var(--ui-k, 1)))');
E.root.style.setProperty('--ctl-op',(isFinite(op)&&op>0?Math.max(0.35,Math.min(1,op)):0.85).toFixed(2));
E.root.setAttribute('data-size',s.controlSize||'m');
}

function newBall(){
S.cheeky=false;
S.coach=false;
S.phase='dead';
render();
}

function runup(ok){
var B=BS();
S.phase='live';
S.coach=ok!==false&& !!(B&&B.coachWanted(store()));
if(S.coach&&E.coachText)E.coachText.textContent=coachText();
render();
}

function released(){
if(S.g&&S.g.t0<now()){S.rest=true;try{BS().coachNote(store(),'rest');}catch(e){}}
if(S.coach){S.coach=false;render();}
}
function glow(list){

S.glow=list?(Array.isArray(list)?list:[list]):[];
render();
}

function wobble(){
S.early=true;
if(!S.rest){try{BS().coachNote(store(),'early');}catch(e){}}
restart(E.coach,'is-wobble',420);
}

function showRead(screen){
if(!S.built||screen===null||screen===undefined|| !isFinite(screen))return;
var r=E.play.getBoundingClientRect();
streakAt(r.width/2,r.height*0.62,+screen);
}

function safeEls(){return S.on&&S.built&&S.coach?[E.coach]:[];}

TC.BatSwipeUI={
setOn:setOn,isOn:function(){return S.on;},build:build,
setLive:function(fn){S.live=typeof fn==='function'?fn:null;},
newBall:newBall,runup:runup,released:released,
state:function(){return{on:S.on,phase:S.phase||'dead',loft:S.loft,cheeky:S.cheeky,pending: !!(S.g&& !S.g.done),coach:S.coach,reads:BS()?BS().coachState(store()).reads:0};},
setPill:setPill,glow:glow,wobble:wobble,showRead:showRead,
flash:function(){restart(E.root,'is-flash',240);},
applyPrefs:applyPrefs,safeEls:safeEls,
stats:function(){return{reads:S.stats.reads,taps:S.stats.taps,near:S.stats.near};},
flush:function(){flushG(S.g);}
};
})(typeof window!=='undefined'?window:globalThis);
