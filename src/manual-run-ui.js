















(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var UI=TC.ManualRunUI={};
var LAYOUT={'run-call':{corner:'right',x:6,y:12,k:1},'run-back':{corner:'right',x:118,y:12,k:0.8}};
var SIZE={s:0.86,m:1,l:1.16};
var SIGN={safe:'SAFE',risky:'RISKY',no:'NO',air:'IN THE AIR'};
var E=null,S={on:null,up:false,key:'',last:null};
UI.SIGN=SIGN;

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
UI.layout=function(id){
var L=LAYOUT[id],o={},k;
for(k in L)if(Object.prototype.hasOwnProperty.call(L,k))o[k]=L[k];
return o;
};
UI.place=function(id,p){
var L=LAYOUT[id];
if(!L)return null;
p=p||{};
if(p.corner==='left'||p.corner==='right')L.corner=p.corner;
L.x=Math.max(0,num(p.x,L.x));L.y=Math.max(0,num(p.y,L.y));L.k=Math.max(0.5,Math.min(2,num(p.k,L.k)));
S.key='';
if(S.up)lay();
return UI.layout(id);
};


UI.side=function(){
var left=LAYOUT['run-call'].corner==='left',lh=typeof document!=='undefined'&&document.documentElement.classList.contains('tc-lh');
return left!==lh?1: -1;
};

function button(id,what){
var b=document.createElement('button'),w=document.createElement('span');
b.className='rbtn rbtn--'+what;
b.type='button';
b.id=id;
b.setAttribute('data-fid',id);
w.className='rbtn-w';
b.appendChild(w);
b.addEventListener('pointerdown',function(ev){
try{ev.preventDefault();ev.stopPropagation();}catch(e){}
if(!S.up||b.disabled)return;
b.classList.add('is-down');
call(what);
});
function up(){b.classList.remove('is-down');}
b.addEventListener('pointerup',up);
b.addEventListener('pointercancel',up);
b.addEventListener('pointerleave',up);
b.addEventListener('click',function(ev){ev.stopPropagation();});
b.addEventListener('contextmenu',function(ev){ev.preventDefault();});
return{b:b,w:w};
}
function call(what){if(S.up&&typeof S.on==='function')S.on(what);}
function onKey(ev){
if(!S.up||ev.repeat||ev.ctrlKey||ev.metaKey||ev.altKey)return;
var k=ev.key,what=k==='ArrowUp'||k==='r'||k==='R'?'run':k==='ArrowDown'||k==='b'||k==='B'?'back':null;
if(!what)return;
ev.preventDefault();ev.stopPropagation();
call(what);
}
function build(){
if(E)return E;
if(typeof document==='undefined')return null;
var host=document.querySelector('.tc-play');
if(!host)return null;
E={host:host,el:document.createElement('div'),run:button('run-call','run'),back:button('run-back','back'),
sign:document.createElement('span'),tip:document.createElement('div')};
E.el.className='tc-runcall';
E.sign.className='rbtn-s';
E.run.b.appendChild(E.sign);
E.back.w.textContent='SEND BACK';
E.back.b.setAttribute('aria-label','SEND BACK');
E.tip.className='rbtn-tip';
E.tip.setAttribute('aria-live','polite');
E.el.appendChild(E.tip);E.el.appendChild(E.back.b);E.el.appendChild(E.run.b);
host.appendChild(E.el);
document.addEventListener('keydown',onKey,true);
return E;
}

function lay(){
var s=null,k,id,L,st=E.el.style;
try{s=TC.Game&&typeof TC.Game.getSettings==='function'?TC.Game.getSettings():null;}catch(e){s=null;}
k=SIZE[s&&s.controlSize]||1;
var key=k+JSON.stringify(LAYOUT);
if(S.key===key)return;
S.key=key;
for(id in LAYOUT){
L=LAYOUT[id];
var v=id==='run-call'?'--rr':'--rb',b=id==='run-call'?E.run.b:E.back.b;
st.setProperty(v+'-k','calc('+k*L.k+' * var(--ctl-k, var(--ui-k, 1)))');
st.setProperty(v+'-x',L.x+'px');
st.setProperty(v+'-y',L.y+'px');
b.setAttribute('data-corner',L.corner);
}
}
function put(el,t){if(el.textContent!==t)el.textContent=t;}

UI.show=function(on){
if(!build())return false;
S.on=on;S.up=true;S.last='';
lay();
UI.set({run:false,back:false,sign:null,n:1});
E.el.classList.add('is-on');
E.host.classList.add('is-runcall');
return true;
};
UI.hide=function(){
S.up=false;S.on=null;
if(!E)return;
E.el.classList.remove('is-on');
E.host.classList.remove('is-runcall');
E.run.b.classList.remove('is-down');E.back.b.classList.remove('is-down');
UI.lesson(null);
};
UI.isOn=function(){return S.up;};
UI.state=function(){return{on:S.up,at:S.last};};
UI.set=function(o){
if(!E|| !S.up)return;
var sign=o.run?o.sign||'air':'off',key=sign+'|'+ !!o.run+'|'+ !!o.back+'|'+(o.n|0)+'|'+ !!o.want;
if(S.last===key)return;
S.last=key;
E.run.b.disabled= !o.run;
E.run.b.setAttribute('data-sign',sign);
E.run.b.classList.toggle('is-called',!!o.want);
var w=o.n>1?'RUN '+o.n:'RUN',sw=o.want?'CALLED':o.run?SIGN[sign]:'';
put(E.run.w,w);
put(E.sign,sw);
E.run.b.setAttribute('aria-label',sw?w+', '+sw:w);
E.back.b.disabled= !o.back;
E.back.b.classList.toggle('is-up',!!o.back);
};
UI.lesson=function(text){
if(!E)return;
put(E.tip,text||'');
E.tip.classList.toggle('is-up',!!text);
E.host.classList.toggle('is-runtip',!!text);
};
})(typeof window!=='undefined'?window:globalThis);
