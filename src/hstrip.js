

















(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var SEL=['pui-chips','ec-tabs','md-chips','ph-filters','cui-slots','mfe-row','pui-wx-days','pui-sub.is-tabs > [role=tablist]',
'pf-formrow .pf-last','pui-nats--setup','venues.is-scroll'].map(function(c){return'.'+c;}).concat(['[data-hstrip]']).join(', ');
var ACTIVE=['is-on','is-active','is-sel','is-picked'].map(function(c){return'.'+c;})
.concat(['selected','pressed','checked'].map(function(a){return'[aria-'+a+'="true"]';}),['[aria-current]']).join(', ');
var EDGE=2;

function toggle(el,c,on){if(el.classList.contains(c)!== !!on)el.classList[on?'add':'remove'](c);}

function update(el){
if(!el|| !el.classList)return;
var w=el.clientWidth,m=el.scrollWidth-w,over=w>0&&m>1;
toggle(el,'hs-over',over);
toggle(el,'hs-l',over&&el.scrollLeft>EDGE);
toggle(el,'hs-r',over&&el.scrollLeft<m-EDGE);
}




var EP=0;
function active(el){
var on=null;
try{on=el.querySelector(ACTIVE);}catch(e){on=null;}
if(!on||on.parentNode!==el&& !(on.parentNode&&on.parentNode.parentNode===el))return;
if(el.__hsOn===on&&el.__hsEp===EP)return;
if(!(el.clientWidth>0)|| !(on.offsetWidth>0))return;
el.__hsOn=on;
el.__hsEp=EP;
if(el.scrollWidth<=el.clientWidth+1)return;
var b=el.getBoundingClientRect(),r=on.getBoundingClientRect();
if(r.left>=b.left+1&&r.right<=b.right-1)return;
var want=el.scrollLeft+(r.left-b.left)-Math.max(0,(el.clientWidth-r.width)/2);
el.scrollLeft=Math.max(0,Math.min(el.scrollWidth-el.clientWidth,Math.round(want)));
}



var RO=null,seen=[];
try{
if(typeof ResizeObserver==='function')RO=new ResizeObserver(function(list){for(var i=0;i<list.length;i++){active(list[i].target);update(list[i].target);}});
}catch(eR){RO=null;}
function mark(el){
if(!el|| !el.classList)return;
if(!el.classList.contains('hs'))el.classList.add('hs');
if(RO&& !el.__hsRo){el.__hsRo=true;seen.push(el);try{RO.observe(el);}catch(eO){}}
active(el);
update(el);
}
function sweep(r){
r=r&&r.querySelectorAll?r:document;
if(RO&&seen.length)seen=seen.filter(function(el){if(el.isConnected)return true;try{RO.unobserve(el);}catch(eU){}el.__hsRo=false;return false;});
var list;
try{list=r.querySelectorAll(SEL);}catch(e){return;}
for(var i=0;i<list.length;i++)mark(list[i]);
if(r!==document&&r.matches&&r.matches(SEL))mark(r);
}




var T=0,T0=0;
function soon(){
var now=Date.now();
if(T&&now-T0>400)return;
clearTimeout(T);
if(!T)T0=now;
T=setTimeout(function(){T=0;sweep(document);},120);
}



var HOSTS=['.pui','.tc-screens','.cui-screens','.cui-modals','.md-screens'],watched=[];
function host(el){
if(!el||typeof MutationObserver!=='function'||watched.indexOf(el)>=0)return;
watched.push(el);
try{new MutationObserver(soon).observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:['class','aria-selected','aria-pressed']});}catch(e){}
soon();
}


function watch(){
if(typeof MutationObserver!=='function'|| !document.querySelectorAll)return true;
var all=true;
HOSTS.forEach(function(s){
var list=document.querySelectorAll(s);
if(!list.length){all=false;return;}
for(var i=0;i<list.length;i++)host(list[i]);
});
return all;
}
if(typeof document!=='undefined'&&document.addEventListener){
document.addEventListener('scroll',function(ev){
var t=ev.target;
if(t&&t.classList&&t.classList.contains('hs'))update(t);
},{capture:true,passive:true});
var land=window.innerWidth>window.innerHeight;
var turned=function(){var l=window.innerWidth>window.innerHeight;if(l!==land){land=l;EP++;}soon();};
window.addEventListener('resize',turned);
window.addEventListener('orientationchange',turned);
var tries=0;
var tick=function(){tries++;watch();setTimeout(tick,tries<120?1000:4000);};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tick);else setTimeout(tick,0);
}

TC.HStrip={SEL:SEL,ACTIVE:ACTIVE,HOSTS:HOSTS,sweep:sweep,mark:mark,update:update,host:host};
})(typeof window!=='undefined'?window:globalThis);
