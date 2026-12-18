





















(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var FB=TC.FieldButton={};
var LAYOUT={field:{corner:'right',x:6,y:12,k:1,o:1,hidden:false}};
FB.DEFAULT={corner:'right',x:6,y:12,k:1,o:1,hidden:false};
var SIZE={s:0.86,m:1,l:1.16};
var KEY='tonk.field.v1',STEPS=['catch','dive','run','rope','runout','crease'];
var E=null,S={host:null,on:null,word:null,state:'ready',ptr:null};
FB.KEY=KEY;
FB.STEPS=STEPS;

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function now(){return TC.Util&&TC.Util.now?TC.Util.now():Date.now();}
function evTime(ev){return TC.Util&&TC.Util.eventTime?TC.Util.eventTime(ev):now();}
function store(){return TC.Util&&TC.Util.store?TC.Util.store:null;}


FB.layout=function(id){
var L=LAYOUT[id||'field'],o={},k;
for(k in L)if(Object.prototype.hasOwnProperty.call(L,k))o[k]=L[k];
return o;
};
FB.place=function(id,p){
var L=LAYOUT[id||'field'];
if(!L)return null;
p=p||{};
if(p.corner==='left'||p.corner==='right')L.corner=p.corner;
L.x=Math.max(0,num(p.x,L.x));L.y=Math.max(0,num(p.y,L.y));L.k=Math.max(0.5,Math.min(2,num(p.k,L.k)));
L.o=Math.max(0.3,Math.min(1,num(p.o,L.o)));
if(typeof p.hidden==='boolean')L.hidden=p.hidden;
if(p.high===true)L.high=true;else delete L.high;
if(S.host)draw();
return FB.layout(id);
};

FB.whole=function(){return!S.host||LAYOUT.field.hidden;};


function rec(){
var st=store(),r=null;
try{r=st?st.get(KEY,null):null;}catch(e){r=null;}
return r&&typeof r==='object'?r:{};
}
FB.seen=function(id){return!!rec()[id];};
FB.mark=function(id){
if(STEPS.indexOf(id)<0)return false;
var r=rec(),st=store(),o={},i;
if(r[id])return true;
for(i=0;i<STEPS.length;i++)if(r[STEPS[i]]||STEPS[i]===id)o[STEPS[i]]=1;
try{if(st)st.set(KEY,o);}catch(e){}
return true;
};


function build(){
if(E)return E;
if(typeof document==='undefined'|| !document.createElement)return null;
var b=document.createElement('button'),w=document.createElement('span');
b.className='fbtn';
b.type='button';
b.setAttribute('data-fid','field-button');
w.className='fbtn-w';
b.appendChild(w);
function call(name,ev){var fn=S.on&&S.on[name];if(typeof fn==='function')fn(ev.clientX,ev.clientY,evTime(ev));}
b.addEventListener('pointerdown',function(ev){
if(!S.host||S.word===null)return;
try{ev.preventDefault();ev.stopPropagation();}catch(e){}
S.ptr=ev.pointerId;
try{b.setPointerCapture(ev.pointerId);}catch(e2){}
b.classList.add('is-down');
call('down',ev);
});
b.addEventListener('pointermove',function(ev){if(S.ptr!==null&&S.ptr===ev.pointerId)call('move',ev);});
function up(ev){
if(S.ptr===null||S.ptr!==ev.pointerId)return;
S.ptr=null;
b.classList.remove('is-down');
call('up',ev);
}
b.addEventListener('pointerup',up);
b.addEventListener('pointercancel',up);
b.addEventListener('contextmenu',function(ev){ev.preventDefault();});
E={b:b,w:w};
return E;
}

function scale(){
var s=null;
try{s=TC.Game&&typeof TC.Game.getSettings==='function'?TC.Game.getSettings():null;}catch(e){s=null;}
return'calc('+((SIZE[s&&s.controlSize]||1)*LAYOUT.field.k)+' * var(--ctl-k, var(--ui-k, 1)))';
}
function draw(){
var L=LAYOUT.field,up= !!S.host&&S.word!==null&& !L.hidden;
if(!E|| !S.host)return;
S.host.classList.toggle('fb-high',up&& !!L.high);
S.host.classList.toggle('has-fbtn',up);
E.b.classList.toggle('is-on',up);
if(!up)return;
E.b.classList.toggle('is-two',S.word.indexOf(' ')>0);
if(E.w.textContent!==S.word){E.w.textContent=S.word;E.b.setAttribute('aria-label',S.word);}
E.b.classList.toggle('is-long',S.word.length>4);
if(E.b.getAttribute('data-state')!==S.state)E.b.setAttribute('data-state',S.state);
if(E.b.getAttribute('data-corner')!==L.corner)E.b.setAttribute('data-corner',L.corner);
var key=scale()+'|'+L.x+'|'+L.y+'|'+L.o;
if(S.key!==key){
S.key=key;
S.host.style.setProperty('--fb-scale',scale());
S.host.style.setProperty('--fb-x',L.x+'px');
S.host.style.setProperty('--fb-y',L.y+'px');
E.b.style.filter=L.o<1?'opacity('+L.o+')':'';
}
}



FB.sizeAt=function(w,h){
var s=null,k=1,stick=1,de=typeof document!=='undefined'?document.documentElement:null;
try{s=TC.Game&&typeof TC.Game.getSettings==='function'?TC.Game.getSettings():null;}catch(e){s=null;}
try{
if(de&&de.classList){
stick=de.classList.contains('tc-aim-xl')?1.4:de.classList.contains('tc-aim-l')?1.2:1;
var cs=root.getComputedStyle?root.getComputedStyle(de):null;
if(cs&&cs.getPropertyValue)k=parseFloat(cs.getPropertyValue('--ctl-k'))||parseFloat(cs.getPropertyValue('--ui-k'))||1;
}
}catch(e2){}
return{size:100*(SIZE[s&&s.controlSize]||1)*k*stick,max:0.4*Math.min(w,h)};
};
FB.zone=function(w,h){
var L=LAYOUT.field,left=L.corner==='left',de=typeof document!=='undefined'?document.documentElement:null;
if(L.hidden|| !(w>0)|| !(h>0))return null;
if(de&&de.classList&&de.classList.contains('tc-lh'))left= !left;
var z=FB.sizeAt(w,h),r=Math.min(z.size*L.k,z.max)/2;
return{x:left?L.x+r:w-L.x-r,y:h-L.y-r,r:r};
};
FB.mount=function(host,on){
if(!host|| !build())return false;
if(S.host&&S.host!==host)FB.unmount();
if(TC.MoveButtons&&TC.MoveButtons.fieldSync)TC.MoveButtons.fieldSync();
S.host=host;S.on=on||{};S.word=null;S.state='ready';S.ptr=null;S.key='';
if(E.b.parentNode!==host)host.appendChild(E.b);
E.b.classList.remove('is-down');
draw();
return true;
};
FB.set=function(word,state){
var st=state==='lit'?'lit':'ready';
word=word||null;
if(S.word===word&&S.state===st)return;
S.word=word;S.state=st;
draw();
};
FB.unmount=function(){
if(!S.host)return;
FB.unpoint();
S.word=null;S.ptr=null;
draw();
S.host=null;S.on=null;
};
FB.word=function(){return S.host&& !LAYOUT.field.hidden?S.word:null;};
FB.state=function(){return S.state;};
FB.rect=function(){
if(!E|| !FB.word())return null;
var r=E.b.getBoundingClientRect();
return r&&r.width>0?{left:r.left,top:r.top,right:r.right,bottom:r.bottom}:null;
};

FB.point=function(pulse){
var FF=TC.FirstFive,r=FB.rect();
if(!FF||typeof FF.point!=='function'|| !r)return false;
S.hand=true;
return FF.point(E.b,{side:(r.left+r.right)/2>(root.innerWidth||0)/2?'left':'right',round:true,pulse:pulse});
};
FB.unpoint=function(){
if(!S.hand)return;
S.hand=false;
var FF=TC.FirstFive;
try{if(FF&&FF.pointOn&&FF.pointOn())FF.unpoint();}catch(e){}
};
})(typeof window!=='undefined'?window:globalThis);
