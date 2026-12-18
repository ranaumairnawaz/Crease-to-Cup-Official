



























(function(TC){
'use strict';
var GUARD_MAX=250;
var CONTROL='button, a[href], input, select, textarea, label, [role="button"], [role="slider"], [role="switch"], [contenteditable="true"], [data-noskip]';
var SK={GUARD_MAX:GUARD_MAX,CONTROL:CONTROL,WORDS:'TAP TO SKIP',CHIP:'tc-skipchip'};
function now(){return(window.performance&&performance.now)?performance.now():Date.now();}
function closest(t,sel){
if(!t||t.nodeType!==1)t=t&&t.parentElement;
try{return t&&t.closest?t.closest(sel):null;}catch(e){return null;}
}
SK.isControl=function(t){return!!closest(t,CONTROL);};

function primary(ev){return!ev||ev.button===undefined||ev.button===0||ev.button=== -1;}

var SW={until:0,x:0,y:0,on:false};
function onClick(ev){
if(now()>SW.until)return;
if(Math.abs((ev.clientX||0)-SW.x)>40||Math.abs((ev.clientY||0)-SW.y)>40)return;
if(ev.detail===0)return;
SW.until=0;
ev.stopImmediatePropagation();ev.preventDefault();
}
SK.swallowClick=function(ev){
SW.until=now()+700;SW.x=ev&&ev.clientX||0;SW.y=ev&&ev.clientY||0;
if(!SW.on){SW.on=true;window.addEventListener('click',onClick,true);}
};
SK.bind=function(el,fn,o){
o=o||{};
if(!el||typeof fn!=='function')return{arm:function(){},off:function(){}};
var guard=Math.max(0,Math.min(GUARD_MAX,+o.guard||0)),t0=now(),last= -1e9;
function down(ev){
if(!primary(ev))return;
var t=ev.target;
if(SK.isControl(t)||(o.ignore&&closest(t,o.ignore)))return;
var n=now();
if(n-t0<guard||n-last<Math.max(guard,120))return;
if(typeof o.when==='function'){var w=false;try{w= !!o.when(ev);}catch(e){w=false;}if(!w)return;}
last=n;
SK.swallowClick(ev);
try{fn(ev);}catch(e){if(window.console)console.error(e);}
}
el.addEventListener('pointerdown',down);
return{arm:function(){t0=now();},off:function(){el.removeEventListener('pointerdown',down);}};
};
SK.doc=function(fn,o){
o=o||{};
function down(ev){
if(!primary(ev))return;
var t=ev.target;
if(SK.isControl(t))return;
if(typeof o.target==='function'){var ok=false;try{ok= !!o.target(t);}catch(e){ok=false;}if(!ok)return;}
if(typeof o.when==='function'){var w=false;try{w= !!o.when(ev);}catch(e){w=false;}if(!w)return;}
SK.swallowClick(ev);
try{fn(ev);}catch(e){if(window.console)console.error(e);}
}
document.addEventListener('pointerdown',down,true);
return{off:function(){document.removeEventListener('pointerdown',down,true);}};
};
TC.SkipTap=SK;
})(window.TC=window.TC||{});
