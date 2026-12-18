































(function(TC){
'use strict';
var A=TC.A11y={};
var LIVE='[aria-live],[role="status"],[role="alert"],[role="log"]';
var STACK=[];
var seq=0;

function isEl(n){return!!n&&n.nodeType===1;}
function doc(){return typeof document!=='undefined'?document:null;}
function body(){var d=doc();return d?d.body:null;}
function active(){var d=doc();var a=d?d.activeElement:null;return a&&a!==body()?a:null;}
function connected(el){
if(!isEl(el))return false;
if(typeof el.isConnected==='boolean')return el.isConnected;
var b=body();
return!!(b&&b.contains&&b.contains(el));
}
function inside(box,el){return!!(box&&el&&(box===el||(box.contains&&box.contains(el))));}
function isLive(el){
var r=el.getAttribute&&el.getAttribute('role');
return!!(el.getAttribute&&el.getAttribute('aria-live'))||r==='status'||r==='alert'||r==='log';
}
function hasLive(el){try{return!!(el.querySelector&&el.querySelector(LIVE));}catch(e){return false;}}
function hidden(el){return el.getAttribute&&el.getAttribute('aria-hidden')==='true';}
function focusEl(el){
if(!isEl(el)||typeof el.focus!=='function')return false;
var t=el.tagName;

if(!(t==='BUTTON'||t==='A'||t==='INPUT'||t==='SELECT'||t==='TEXTAREA')&& !el.hasAttribute('tabindex')){el.setAttribute('tabindex','-1');el.setAttribute('data-a11y-focus','');}
try{el.focus({preventScroll:true});}catch(e){try{el.focus();}catch(e2){return false;}}
return true;
}


function hideOne(h,el){
var n=el.__tcA11yH|0;
if(!n&&hidden(el))return;
el.__tcA11yH=n+1;
if(!n)el.setAttribute('aria-hidden','true');
h.hid.push(el);
}

function hideAround(h,el){
if(!isEl(el))return;
var t=el.tagName;
if(t==='SCRIPT'||t==='STYLE'||t==='LINK'||t==='META'||t==='TEMPLATE')return;
if(isLive(el))return;
if(hasLive(el)){var k=el.children||[];for(var i=0;i<k.length;i++)hideAround(h,k[i]);return;}
hideOne(h,el);
}
function hideOutside(h,top){
var b=body(),node=top;
while(node&&node.parentNode&&node!==b){
var p=node.parentNode,kids=p.children||[];
for(var i=0;i<kids.length;i++)if(kids[i]!==node)hideAround(h,kids[i]);

if(p!==b&&(p.__tcA11yH|0)>0&&hidden(p)){p.removeAttribute('aria-hidden');h.shown.push(p);}
node=p;
}
if((top.__tcA11yH|0)>0&&hidden(top)){top.removeAttribute('aria-hidden');h.shown.push(top);}
}
function restore(h){
var i,el;
for(i=h.hid.length-1;i>=0;i--){
el=h.hid[i];
var n=(el.__tcA11yH|0)-1;
el.__tcA11yH=n>0?n:0;
if(n<=0&&hidden(el))el.removeAttribute('aria-hidden');
}
for(i=0;i<h.shown.length;i++){el=h.shown[i];if((el.__tcA11yH|0)>0)el.setAttribute('aria-hidden','true');}
h.hid=[];h.shown=[];
}

A.heading=function(el){
if(!isEl(el)|| !el.querySelector)return null;
try{return el.querySelector('[data-a11y-title]')||el.querySelector('h1, h2, h3');}catch(e){return null;}
};
A.label=function(el,text){
if(isEl(el)&&text!==null&&text!==undefined&&String(text).trim())el.setAttribute('aria-label',String(text).trim());
return el;
};
A.decor=function(el){if(isEl(el))el.setAttribute('aria-hidden','true');return el;};
A.open=function(){return STACK.length;};



function fallback(h){
var to=null;
if(h.fid){try{to=doc().querySelector('[data-fid="'+h.fid.replace(/"/g,'')+'"]');}catch(eF){to=null;}}
if(to&& !hidden(to))return to;
if(STACK.length)return null;
var scr=null;
try{var all=doc().querySelectorAll('.tc-screen.is-in');for(var k=all.length-1;k>=0&& !scr;k--)if(!all[k].classList.contains('is-leaving')&& !hidden(all[k]))scr=all[k];}catch(eQ){scr=null;}
return scr?A.heading(scr):null;
}

A.dialog=function(card,o){
o=o||{};
var h={el:card,hid:[],shown:[],done:false,from:null};
if(!isEl(card))return{close:function(){},el:card};
var role=card.getAttribute('role');
if(role!=='dialog'&&role!=='alertdialog')card.setAttribute('role',o.alert?'alertdialog':'dialog');
card.setAttribute('aria-modal','true');
var head=A.heading(card);
if(!card.getAttribute('aria-label')&& !card.getAttribute('aria-labelledby')){
if(o.label)card.setAttribute('aria-label',String(o.label));
else if(head){
if(!head.id)head.id='tc-a11y-t'+(++seq);
card.setAttribute('aria-labelledby',head.id);
}
}
var from=o.from&&isEl(o.from)?o.from:active();
h.from=from&& !inside(card,from)?from:null;
h.fid=h.from&&h.from.getAttribute?h.from.getAttribute('data-fid'):null;
var top=isEl(o.wrap)?o.wrap:card;

var target=isEl(o.focus)?o.focus:head||card;
focusEl(target);
hideOutside(h,top);
STACK.push(h);
h.close=function(){
if(h.done)return;
h.done=true;
var i=STACK.indexOf(h);
if(i>=0)STACK.splice(i,1);
restore(h);
var a=active();
if(a&&connected(a)&& !inside(card,a))return;
var to=h.from&&connected(h.from)&& !hidden(h.from)?h.from:null;


if(!to)to=fallback(h);
if(to)focusEl(to);

setTimeout(function(){var b=active();if((!b|| !connected(b))&& !STACK.length){var t2=fallback(h);if(t2)focusEl(t2);}},450);
};
return{close:h.close,el:card};
};



A.keep=function(box){
if(!isEl(box))return false;
var a=active();
if(a&&connected(a))return false;
return focusEl(A.heading(box)||box);
};






var SAY={el:null,last:{},t1:0,t2:0};
function sayEl(){
var b=body();
if(!b)return null;
if(SAY.el&&SAY.el.parentNode===b)return SAY.el;
var el=doc().createElement('div');
el.className='tc-a11y-say';
el.setAttribute('role','status');
el.setAttribute('aria-live','polite');
el.setAttribute('aria-atomic','true');
el.setAttribute('style','position:fixed;left:0;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;white-space:nowrap');
b.appendChild(el);
SAY.el=el;
return el;
}
A.say=function(text,o){
o=o||{};
text=text===null||text===undefined?'':String(text).trim();
if(!text)return false;
var key=o.key||'',t=Date.now();
if(o.every&&SAY.last[key]&&t-SAY.last[key]<o.every)return false;
SAY.last[key]=t;
var el=sayEl();
if(!el)return false;
clearTimeout(SAY.t1);clearTimeout(SAY.t2);
el.textContent='';

SAY.t1=setTimeout(function(){el.textContent=text;},60);
SAY.t2=setTimeout(function(){if(el.textContent===text)el.textContent='';},6000);
return true;
};
try{if(doc()&&doc().readyState!=='loading')sayEl();else if(doc())doc().addEventListener('DOMContentLoaded',function(){sayEl();});}catch(eS){}

A.screen=function(el){
if(!isEl(el))return false;
var a=active();
if(a&&connected(a)&&inside(el,a))return false;
if(a&&connected(a)&&STACK.length)return false;
if(a&&connected(a)){

var p=a,leaving=false;
while(p&&p.nodeType===1){if(p.classList&&p.classList.contains('is-leaving')){leaving=true;break;}p=p.parentNode;}
if(!leaving&& !(a.closest&&a.closest('[aria-hidden="true"]'))){
var scr=a.closest?a.closest('.tc-screen'):null;
if(!scr||scr===el)return false;
}
}
var head=A.heading(el);
var named=el.getAttribute('aria-label')||el.getAttribute('aria-labelledby');
return focusEl(head||(named?el:null));
};
})(window.TC=window.TC||{});
