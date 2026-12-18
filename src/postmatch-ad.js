




















































(function(root){
'use strict';
var TC=root.TC=root.TC||{};


function rc(key,d){var R=TC.Remote;return R&&typeof R.get==='function'?R.get(key,d):d;}
var ON=rc('postad_on',true)!==false;
var FIRST=rc('postad_first_match',4);
var EVERY=rc('postad_every',2);
var GAP_MS=rc('postad_gap_min',5)*60*1000;
var MIN_MS=rc('postad_min_secs',180)*1000;
var BIG={runs:rc('postad_big_runs',50),wkts:rc('postad_big_wkts',3),won:rc('postad_win_counts',true)!==false};
var KEY='tonk.postad.v1';
var STEP_CAP_MS=90*1000,PENDING_MS=30*60*1000,ARM_MS=500;
var RELEASE= !!root.TC_RELEASE;

function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function num(v,d){v=Number(v);return isFinite(v)?v:d;}
function events(){return TC.Events&&typeof TC.Events.emit==='function'?TC.Events:null;}
function drinksBridge(){var D=TC.Drinks;try{return D&&D._engine?D._engine.bridge():null;}catch(e){return null;}}


function create(opts){
opts=opts||{};
var clock=typeof opts.now==='function'?opts.now:function(){return Date.now();};
var on=opts.on!==undefined?opts.on!==false:ON;
var first=opts.first!==undefined?opts.first:FIRST,every=opts.every!==undefined?opts.every:EVERY;
var gapMs=opts.gapMs!==undefined?opts.gapMs:GAP_MS,minMs=opts.minMs!==undefined?opts.minMs:MIN_MS;
var big=opts.big||BIG;
var P={v:1,m:0,last:0,at:0};
var cur=null,pend=null,force=false;

function store(){return opts.store!==undefined?opts.store:TC.Store||null;}
function drinks(){return opts.drinks!==undefined?opts.drinks:TC.Drinks||null;}
function br(){return opts.bridge||drinksBridge();}
function storage(){
if(opts.storage!==undefined)return opts.storage;
try{return root.localStorage||null;}catch(e){return null;}
}
function emit(name,o){var E=opts.events!==undefined?opts.events:events();if(E){try{E.emit('postad:'+name,o||{});}catch(e){}}}
function load(){
var ls=storage(),raw=null,d=null;
try{raw=ls?ls.getItem(KEY):null;}catch(e){raw=null;}
try{d=raw?JSON.parse(raw):null;}catch(e){d=null;}
if(isObj(d)){
P.m=Math.max(0,Math.min(1e6,Math.floor(num(d.m,0))));
P.last=Math.max(0,Math.min(P.m,Math.floor(num(d.last,0))));
P.at=Math.max(0,num(d.at,0));
}
}
function save(){var ls=storage();try{if(ls)ls.setItem(KEY,JSON.stringify(P));}catch(e){}}
load();

function owned(){var S=store();try{return!!(S&&typeof S.has==='function'&&S.has('full'));}catch(e){return false;}}

function since(at){if(!(at>0))return Infinity;var d=clock()-at;return d>=0?d:Infinity;}

function adAgo(){
var a=since(P.at),D=drinks(),S=store(),d=Infinity,r=Infinity;
try{var ds=D&&typeof D.state==='function'?D.state():null;d=since(ds?num(ds.at,0):0);}catch(e){d=Infinity;}
try{if(S&&typeof S.adAgoMs==='function'){r=num(S.adAgoMs(),Infinity);if(r<0)r=Infinity;}}catch(e){r=Infinity;}
return Math.min(a,d,r);
}
function gapUp(){return adAgo()>=gapMs;}

function capped(){
var L=opts.ledger!==undefined?opts.ledger:TC.AdLedger;
try{return!!(L&&typeof L.capped==='function'&&L.capped(clock()));}catch(e){return false;}
}

function couldCome(){return on&& !owned()&&P.m+1>=first&&(!P.last||P.m+1-P.last>=every);}



function calm(){
if(!couldCome())return false;
var B=br();
try{return!!(B&&B.prepare)&&B.prepare()!==false;}catch(e){return false;}
}
function ball(key,mine,info){
if(!key)return 0;
var t=clock();
if(!cur||cur.key!==key)cur={key:key,n:0,ms:0,lastT:0,runs:0,wk:0,hatRun:0,hat:false,ended:false};
if(cur.ended)return cur.n;
if(cur.lastT&&t>cur.lastT)cur.ms+=Math.min(t-cur.lastT,STEP_CAP_MS);
cur.lastT=t;
if(!mine)return cur.n;
cur.n+=1;

info=info||{};
if(info.bowl){
if(info.wkt){cur.wk+=1;cur.hatRun+=1;if(cur.hatRun>=3)cur.hat=true;}
else if(info.legal!==false)cur.hatRun=0;
}else cur.runs+=Math.max(0,Math.floor(num(info.runs,0)));
return cur.n;
}

function bigOf(runs,wk,hat,won){
if(runs>=num(big.runs,50))return'fifty';
if(hat)return'hattrick';
if(wk>=num(big.wkts,3))return'wickets';
if(won&&big.won!==false)return'won';
return null;
}

function matchEnd(key,o){
o=o||{};
pend=null;
var mode=String(o.mode||'quick').slice(0,16);
if(!cur||cur.key!==key||cur.ended||cur.n<=0){
if(cur&&cur.key===key)cur.ended=true;
return{go:false,why:'none'};
}
cur.ended=true;
P.m=Math.min(1e6,P.m+1);
save();
var runs=Math.max(cur.runs,Math.floor(num(o.runs,0))),wk=Math.max(cur.wk,Math.floor(num(o.wkts,0)));
var bg=bigOf(runs,wk,cur.hat||o.hattrick===true,o.won===true);
var secs=Math.round(cur.ms/1000);
var out={go:false,big:bg,secs:secs,m:P.m,mode:mode};
if(!on){out.why='off';return out;}
if(owned()){out.why='owned';return out;}
if(P.m<first)out.why='grace';
else if(P.last&&P.m-P.last<every)out.why='every';
else if(cur.ms<minMs&& !bg)out.why='short';
else if(!gapUp())out.why='gap';
else if(capped())out.why='cap';
if(out.why){emit('skip',{why:out.why,mode:mode,secs:secs,big:bg||'none',m:P.m});return out;}
out.go=true;
pend={at:clock(),m:P.m,big:bg,secs:secs,mode:mode};
return out;
}

function due(){
if(force){force=false;return{go:true,qa:true,big:null,secs:0,mode:'qa',m:P.m};}
var p=pend,t=clock();
pend=null;
if(!p)return null;
if(t<p.at||t-p.at>PENDING_MS)return null;
if(!on||owned())return null;
if(!gapUp()){emit('skip',{why:'gap',mode:p.mode,secs:p.secs,big:p.big||'none',m:p.m});return null;}
if(capped()){emit('skip',{why:'cap',mode:p.mode,secs:p.secs,big:p.big||'none',m:p.m});return null;}
var B=br(),s='none';
try{s=B?String(B.state()):'none';}catch(e){s='none';}
if(s!=='ready'){


if(B&&B.native&&B.native())emit('fail',{why: /^(loading|offline|neterror|none)$/.test(s)?s:'none',at:'end',mode:p.mode});
return null;
}
return{go:true,big:p.big,secs:p.secs,mode:p.mode,m:p.m};
}


function hold(why){
var p=pend;
pend=null;force=false;
if(!p)return false;
emit('skip',{why:String(why||'wall').slice(0,12),mode:p.mode,secs:p.secs,big:p.big||'none',m:p.m});
return true;
}

function noteShown(){P.last=P.m;P.at=clock();save();}

return{
ball:ball,matchEnd:matchEnd,due:due,calm:calm,hold:hold,noteShown:noteShown,gapUp:gapUp,adAgo:adAgo,owned:owned,bridge:br,
lastAt:function(){return P.at;},
matches:function(){return P.m;},
pending:function(){return pend?{at:pend.at,m:pend.m,big:pend.big,secs:pend.secs,mode:pend.mode}:null;},
force:function(v){force=v!==false;},
state:function(){return{on:on,first:first,every:every,gapMs:gapMs,minMs:minMs,big:big,m:P.m,last:P.last,at:P.at,cur:cur?{n:cur.n,ms:cur.ms,runs:cur.runs,wk:cur.wk,hat:cur.hat,ended:cur.ended}:null,pend: !!pend,force:force};},
_reset:function(o){o=o||{};P.m=o.m||0;P.last=o.last||0;P.at=o.at||0;cur=null;pend=null;force=false;save();}
};
}


var UIS={el:null,done:null,busy:false,shop:false,armedAt:0,go:null,ctx:null,t0:0};
function h(tag,cls,text){var e=root.document.createElement(tag);if(cls)e.className=cls;if(text!==undefined&&text!==null)e.textContent=text;return e;}

var SCREEN='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="2.5" y="4.5" width="19" height="13" rx="2" fill="currentColor"/>'+
'<path d="M10.2 8.4v5.2l4.4-2.6z" fill="#C8F03C"/><path d="M8 20.3h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function sfx(n){try{if(TC.Audio&&typeof TC.Audio.play==='function')TC.Audio.play(n);}catch(e){}}
function emitE(name,o){var E=events();if(E){try{E.emit('postad:'+name,o||{});}catch(e){}}}

function open(o){
o=o||{};
if(!root.document||UIS.el)return false;
var host=root.document.getElementById('ui-root')||root.document.body;
if(!host)return false;
var layer=h('div','tc-ui dk-layer dk-layer--post');
var modal=h('div','dk-modal');
var card=h('div','dk-card dk-card--post');
card.setAttribute('role','dialog');
card.setAttribute('aria-modal','true');
card.setAttribute('aria-labelledby','pa-title');
var tab=h('div','dk-tab');
var ic=h('span','dk-ic');
ic.innerHTML=SCREEN;
tab.appendChild(ic);
tab.appendChild(h('span','dk-tab-t','ADVERT'));
var title=h('h3','dk-title','SHORT ADVERT');
title.id='pa-title';
var line=h('p','dk-line','One short advert, then on you go.');
var go=h('button','btn btn-primary btn-block dk-go pa-go','WATCH ADVERT');
go.type='button';
var full=h('button','btn btn-ghost btn-sm dk-full pa-full','No adverts: Full Game');
full.type='button';
card.appendChild(tab);
card.appendChild(title);
card.appendChild(line);
card.appendChild(go);


var skip=adSkipBtn();
if(skip){card.appendChild(skip);card.classList.add('has-skip');}
card.appendChild(full);
modal.appendChild(card);
layer.appendChild(modal);
host.appendChild(layer);
UIS.el=layer;UIS.done=typeof o.onDone==='function'?o.onDone:null;UIS.busy=false;UIS.shop=false;UIS.go=go;
UIS.armedAt=Date.now()+ARM_MS;
go.addEventListener('click',function(ev){if(ev)ev.stopPropagation();cont();});
full.addEventListener('click',function(ev){if(ev)ev.stopPropagation();fullGame();});
modal.addEventListener('pointerdown',function(ev){ev.stopPropagation();});
void layer.offsetWidth;
layer.classList.add('is-in');
sfx('ui_swish');
return true;
}
function isOpen(){return!!UIS.el;}
function close(){
var el=UIS.el,cb=UIS.done;
if(!el)return;
UIS.el=null;UIS.done=null;UIS.busy=false;UIS.go=null;UIS.shop=false;
UIS.closedAt=Date.now();
el.classList.remove('is-in');
el.classList.add('is-leaving');
setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},200);
if(cb){try{cb();}catch(e){}}
}

function cont(){
if(!UIS.el||UIS.busy||UIS.shop)return;
if(Date.now()<UIS.armedAt)return;
UIS.busy=true;
sfx('ui_tap');
var b=UIS.go;
if(b){b.classList.add('is-busy');b.setAttribute('aria-disabled','true');b.textContent='ADVERT\u2026';}
var B=PostAd._engine.bridge(),t0=Date.now(),p=null,mode=UIS.ctx?UIS.ctx.mode:'quick';
try{p=B?B.show():null;}catch(e){p=null;}
var after=function(v){
v=isObj(v)?v:{shown:false,error:'failed'};
if(v.shown)emitE('ad',{result:v.error?'timeout':'shown',secs:Math.round((Date.now()-t0)/1000),mode:mode});
else emitE('fail',{why: /^[a-z_]{1,12}$/.test(String(v.error))?String(v.error):'failed',at:'continue',mode:mode});
close();
};
if(!p||typeof p.then!=='function'){after(null);return;}
p.then(after,function(){after(null);});
}


function adSkipBtn(){
var A=TC.AdSkip;
if(!A||typeof A.button!=='function')return null;
return A.button({cls:'dk-skip pa-skip',fid:'pa-skip',ready:function(){return A.forcedReady();},go:function(b){skipCoins(b);}});
}
function skipCoins(b){
if(!UIS.el||UIS.busy||UIS.shop)return;
if(Date.now()<UIS.armedAt)return;
var r=TC.AdSkip.forced('postad');
if(!r.ok){if(b&&b.parentNode)b.parentNode.removeChild(b);return;}
sfx('ui_confirm');
close();
}
function fullGame(){
if(!UIS.el||UIS.busy||UIS.shop)return;
emitE('full',{mode:UIS.ctx?UIS.ctx.mode:'quick'});
var U=TC.StoreUI,el=null;
UIS.shop=true;
try{if(U&&typeof U.shop==='function')el=U.shop({focus:'full',context:'postmatch',onClose:shopClosed});}catch(e){el=null;}
if(!el){UIS.shop=false;return;}
if(UIS.el&&UIS.el.classList)UIS.el.classList.add('is-shop');
}
function shopClosed(){
UIS.shop=false;
if(!UIS.el)return;
if(UIS.el.classList)UIS.el.classList.remove('is-shop');
if(PostAd._engine.owned())close();
}
function back(){if(!UIS.el)return false;if(!UIS.shop)cont();return true;}




var engine=create({});
var PostAd={
ON:ON,FIRST:FIRST,EVERY:EVERY,GAP_MS:GAP_MS,MIN_MS:MIN_MS,BIG:BIG,STEP_CAP_MS:STEP_CAP_MS,KEY:KEY,
ball:function(key,mine,info){return engine.ball(key,mine,info);},

calm:function(){return engine.calm();},
matchEnd:function(key,o){return engine.matchEnd(key,o);},


gate:function(done,ctx){
if(UIS.el){back();return true;}
var r=null;
try{r=engine.due();}catch(e){r=null;}
if(!r|| !r.go)return false;
UIS.ctx={mode:(ctx&&ctx.mode)||r.mode||'quick'};
var up=false;
try{up=open({onDone:done});}catch(e){up=false;}
if(!up)return false;
engine.noteShown();
emitE('card',{mode:UIS.ctx.mode,big:r.big||'none',secs:r.secs|0,m:r.m|0});
return true;
},

hold:function(why){return engine.hold(why);},
isOpen:isOpen,


closedAt:function(){return UIS.closedAt||0;},
back:back,
lastAt:function(){return engine.lastAt();},

adAgo:function(){return engine.adAgo();},
pending:function(){return engine.pending();},
state:function(){return engine.state();},
create:create,
_engine:engine,
_cont:cont,


_qa:function(state){
if(RELEASE&& !root.__oa)return'SKIP: never in a release build';
if(!TC.DEBUG&& !root.__oa)return'SKIP: QA needs ?debug';
var D=TC.Drinks;
if(D&&D._engine&&D._engine.bridge().kind!=='mock')D._engine.setBridge(D.mockBridge({}));
if(state==='off'){if(UIS.el)close();return'off';}
if(state==='card'){if(!UIS.el){UIS.ctx={mode:'qa'};open({onDone:null});}UIS.armedAt=0;return'card';}
engine.force(true);
return'due';
}
};
TC.PostAd=PostAd;
})(typeof window!=='undefined'?window:globalThis);
