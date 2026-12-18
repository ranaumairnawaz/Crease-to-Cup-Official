





































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};


function rc(key,d){var R=TC.Remote;return R&&typeof R.get==='function'?R.get(key,d):d;}
var ON=rc('drinks_on',true)!==false;


var EVERY={rookie:rc('drinks_gentle_balls',24),easy:rc('drinks_tidy_balls',48),normal:rc('drinks_fiery_balls',72),hard:rc('drinks_brutal_balls',96)};
var GAP_MS=rc('drinks_gap_min',6)*60*1000;
var GRACE=rc('drinks_grace_matches',3);




var PNP={balls:rc('drinks_pnp_balls',30),gapMs:rc('drinks_pnp_gap_min',2)*60*1000};
var WAIT_LOAD=rc('drinks_wait_load_overs',0);
var KEY='tonk.drinks.v1';
var STATES={ready:1,loading:1,offline:1,neterror:1,none:1};

var NOSHOW_MS=8000,RESUME_MS=3000,ARM_MS=600;
var RELEASE= !!root.TC_RELEASE;




var CLOSE={balls:30,share:1/3,minBalls:12,maxRpb:2,minRpb:0.6,wkts:2,testRuns:60,testWkts:3};

function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function num(v,d){v=Number(v);return isFinite(v)?v:d;}


function closeFinish(st){
if(!isObj(st)|| !(num(st.target,0)>0)||st.mode==='nets'||st.mode==='superover')return false;
if(st.status&&st.status!=='in_progress')return false;
var need=num(st.target,0)-num(st.runs,0);
var wl=(isFinite(Number(st.wicketsLimit))&&Number(st.wicketsLimit)>0?Number(st.wicketsLimit):10)-num(st.wickets,0);
if(need<=0||wl<=0)return false;
if(!isFinite(Number(st.oversLimit)))return need<=CLOSE.testRuns&&wl<=CLOSE.testWkts;
var all=Number(st.oversLimit)*6,left=all-num(st.balls,0);
var win=Math.max(CLOSE.minBalls,Math.min(CLOSE.balls,Math.round(all*CLOSE.share/6)*6));
if(left<=0||left>win)return false;
return need<=left*CLOSE.maxRpb&&(need>=left*CLOSE.minRpb||wl<=CLOSE.wkts);
}
function events(){return TC.Events&&typeof TC.Events.emit==='function'?TC.Events:null;}


function nativeObj(){try{return root.TonkNative&&typeof root.TonkNative==='object'?root.TonkNative:null;}catch(e){return null;}}
function nHas(name){var n=nativeObj();try{return!!n&&typeof n[name]==='function';}catch(e){return false;}}
var CB={seq:0,pend:{}};

function hookCb(){
var N=TC.Native=TC.Native||{};
if(N._cb&&N._cb.__drinks)return;
var prev=N._cb;
var cb=function(id,json){
if(typeof id==='string'&&id.indexOf('tcd')===0){
var p=CB.pend[id];
if(!p)return false;
var v=null;
try{v=typeof json==='string'?JSON.parse(json):json;}catch(e){v=null;}
p(isObj(v)?v:{shown:false,error:'failed'});
return true;
}
return typeof prev==='function'?prev.apply(this,arguments):false;
};
cb.__drinks=true;
N._cb=cb;
}
function realBridge(){
return{
kind:nativeObj()?'native':'web',
native:function(){return nHas('showDrinks');},
state:function(){
if(!nHas('showDrinks')|| !nHas('drinksReady'))return'none';
try{var s=String(nativeObj().drinksReady());return STATES[s]?s:'none';}catch(e){return'none';}
},
prepare:function(){if(!nHas('drinksPrepare'))return false;try{nativeObj().drinksPrepare();return true;}catch(e){return false;}},

show:function(){
var Pr=root.Promise;
if(!Pr)return null;
if(!nHas('showDrinks'))return Pr.resolve({shown:false,error:'none'});
hookCb();
return new Pr(function(resolve){
var id='tcd'+(++CB.seq)+'_'+Date.now().toString(36),done=false,t=0,hid=false;
var doc=root.document&&typeof root.document.addEventListener==='function'?root.document:null;
var finish=function(v){
if(done)return;
done=true;clearTimeout(t);delete CB.pend[id];
if(doc){try{doc.removeEventListener('visibilitychange',onVis);}catch(e){}}
resolve(v);
};
var onVis=function(){
if(done)return;
clearTimeout(t);
if(doc.hidden){hid=true;return;}
t=setTimeout(function(){finish({shown:hid,error:'timeout'});},RESUME_MS);
};
CB.pend[id]=finish;
if(doc)doc.addEventListener('visibilitychange',onVis);
t=setTimeout(function(){finish({shown:false,error:'timeout'});},NOSHOW_MS);
try{nativeObj().showDrinks(id);}catch(e){finish({shown:false,error:'failed'});}
});
}
};
}

function mockBridge(o){
o=o||{};
var Pr=root.Promise;
return{
kind:'mock',o:o,
native:function(){return true;},
state:function(){return o.state||'ready';},
prepare:function(){o.prepared=(o.prepared||0)+1;return true;},
show:function(){
o.shows=(o.shows||0)+1;
if(typeof o.show==='function')return o.show();
if(o.answer)return Pr.resolve(o.answer);
return mockAdvert();
}
};
}


function create(opts){
opts=opts||{};
var clock=typeof opts.now==='function'?opts.now:function(){return Date.now();};
var bridge=opts.bridge||null;
var on=opts.on!==undefined?opts.on!==false:ON;
var every=opts.every||EVERY,gapMs=opts.gapMs!==undefined?opts.gapMs:GAP_MS,grace=opts.grace!==undefined?opts.grace:GRACE;
var pnp=opts.pnp||PNP;
var waitLoad=Math.max(0,Math.floor(num(opts.waitLoad!==undefined?opts.waitLoad:WAIT_LOAD,0)));
var cur=null,force=false,forceEnd=false;
var P={v:1,m:0,at:0};

function br(){return bridge||(bridge=realBridge());}
function store(){return opts.store!==undefined?opts.store:TC.Store||null;}
function storage(){
if(opts.storage!==undefined)return opts.storage;
try{return root.localStorage||null;}catch(e){return null;}
}
function emit(name,o){var E=opts.events!==undefined?opts.events:events();if(E){try{E.emit('drinks:'+name,o||{});}catch(e){}}}
function load(){
var ls=storage(),raw=null;
try{raw=ls?ls.getItem(KEY):null;}catch(e){raw=null;}
var d=null;
try{d=raw?JSON.parse(raw):null;}catch(e){d=null;}
if(isObj(d)){P.m=Math.max(0,Math.min(1e6,Math.floor(num(d.m,0))));P.at=Math.max(0,num(d.at,0));}
}
function save(){var ls=storage();try{if(ls)ls.setItem(KEY,JSON.stringify(P));}catch(e){}}
load();

function owned(){var S=store();try{return!!(S&&typeof S.has==='function'&&S.has('full'));}catch(e){return false;}}
function everyFor(diff){var n=every[diff]!==undefined?every[diff]:every.normal;n=Math.floor(num(n,0));return n>0?n:0;}


function gapUp(gm){
var t=clock(),ago=P.at?t-P.at:Infinity;
var g=gm!==undefined&&gm>=0?gm:gapMs;
if(ago>=0&&ago<g)return false;
var PA=opts.postAd!==undefined?opts.postAd:TC.PostAd,pat=0;
try{pat=PA&&typeof PA.lastAt==='function'?num(PA.lastAt(),0):0;}catch(e){pat=0;}
if(pat>0&&t-pat>=0&&t-pat<g)return false;
var S=store(),ad=Infinity;
try{if(S&&typeof S.adAgoMs==='function')ad=num(S.adAgoMs(),Infinity);}catch(e){ad=Infinity;}
if(ad>=0&&ad<g)return false;

var L=opts.ledger!==undefined?opts.ledger:TC.AdLedger;
try{if(L&&typeof L.capped==='function'&&L.capped(t))return false;}catch(e){}
return true;
}


function measure(ctx){
if(ctx.profile!=='pnp')return{n:cur.n,ev:everyFor(ctx.diff),gap:undefined};
var inn=Math.floor(num(ctx.inn,0)),n=Math.max(0,Math.floor(num(ctx.balls,0))),ev=Math.max(0,Math.floor(num(pnp.balls,0)));

if(cur.inn!==inn){cur.inn=inn;cur.handled=ev?Math.floor(Math.max(0,n-6)/ev):0;}
return{n:n,ev:ev,gap:num(pnp.gapMs,gapMs)};
}

function eligible(){return on&& !owned()&&P.m>grace;}


function ball(key,mine){
if(!key)return 0;
if(!cur||cur.key!==key)cur={key:key,n:0,handled:0,counted:false,breaks:0,close:false,held:false,over:false,lw:0};
if(!mine)return cur.n;
cur.n+=1;
if(!cur.counted){
cur.counted=true;
P.m=Math.min(1e6,P.m+1);
save();


}
return cur.n;
}






function overEnd(ctx){
ctx=ctx||{};

if(ctx.close&&cur&&cur.key===ctx.key)cur.close=true;
if(force){
if(ctx.busy)return{wait:String(ctx.busy)};
if(cur&&cur.key===ctx.key&&cur.close)return{wait:'close_finish'};
if(br().state()!=='ready'){force=false;return null;}
force=false;
if(cur)cur.breaks+=1;
return{go:true,n:cur?cur.n:0,every:everyFor(ctx.diff),qa:true};
}
if(!cur||cur.key!==ctx.key)return null;
var me=measure(ctx),ev=me.ev;
if(!ev)return null;
var earned=Math.floor(me.n/ev);
if(earned<=cur.handled)return null;

if(!on||owned()||P.m<=grace){cur.handled=earned;return null;}

if(!gapUp(me.gap)){cur.handled=earned;return null;}
if(ctx.busy)return{wait:String(ctx.busy)};

if(cur.close){cur.held=true;return{wait:'close_finish'};}
var s='none';
try{s=String(br().state());}catch(e){s='none';}

if(s==='loading'&&cur.lw<waitLoad){cur.lw+=1;return{wait:'loading'};}
cur.handled=earned;
cur.lw=0;
if(s!=='ready'){

var B=br();

if(B.native&&B.native())emit('fail',{why:STATES[s]?s:'none',at:'over',diff:ctx.diff||'normal'});
return null;
}
cur.breaks+=1;
return{go:true,n:cur.n,every:ev};
}






function matchOver(ctx){
ctx=ctx||{};
var qa=forceEnd,mine= !!cur&&cur.key===ctx.key;
forceEnd=false;
if(!qa&&(!mine||cur.over))return null;
if(mine)cur.over=true;
var me=mine?measure(ctx):{n:0,ev:everyFor(ctx.diff),gap:undefined},ev=me.ev;
if(!qa){
if(!cur.held|| !ev)return null;
var earned=Math.floor(me.n/ev);
if(earned<=cur.handled)return null;
cur.handled=earned;
if(!on||owned()||P.m<=grace)return null;
if(!gapUp(me.gap))return null;
}
var s='none';
try{s=String(br().state());}catch(e){s='none';}
if(s!=='ready'){
var B=br();
if(B.native&&B.native())emit('fail',{why:STATES[s]?s:'none',at:'end',diff:ctx.diff||'normal'});
return null;
}
if(mine)cur.breaks+=1;
return{go:true,n:mine?cur.n:0,every:ev,moved:true,qa:qa||undefined};
}

function noteShown(){P.at=clock();save();}



function calm(){
if(!on||owned()||P.m+1<=grace)return false;
try{return br().prepare()!==false;}catch(e){return false;}
}

return{
waitLoad:waitLoad,
ball:ball,overEnd:overEnd,matchOver:matchOver,noteShown:noteShown,calm:calm,everyFor:everyFor,eligible:eligible,gapUp:gapUp,owned:owned,
bridge:br,
setBridge:function(b){bridge=b;},
force:function(v){force=v!==false;},
forceEnd:function(v){forceEnd=v!==false;},
matches:function(){return P.m;},
state:function(){return{on:on,every:every,gapMs:gapMs,grace:grace,m:P.m,at:P.at,n:cur?cur.n:0,handled:cur?cur.handled:0,breaks:cur?cur.breaks:0,close: !!(cur&&cur.close),held: !!(cur&&cur.held),over: !!(cur&&cur.over),force:force,forceEnd:forceEnd};},
_reset:function(o){o=o||{};P.m=o.m||0;P.at=o.at||0;cur=null;force=false;forceEnd=false;save();}
};
}


var UIS={el:null,card:null,done:null,busy:false,armedAt:0,ctx:null,shop:false};
function h(tag,cls,text){var e=root.document.createElement(tag);if(cls)e.className=cls;if(text!==undefined&&text!==null)e.textContent=text;return e;}
var SCREEN='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="2.5" y="4.5" width="19" height="13" rx="2" fill="currentColor"/>'+
'<path d="M10.2 8.4v5.2l4.4-2.6z" fill="#C8F03C"/><path d="M8 20.3h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
var BOTTLE='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M10 2.5h4v2.2l1.4 2.1c.4.6.6 1.3.6 2V20a1.6 1.6 0 01-1.6 1.6H9.6A1.6 1.6 0 018 20V8.8c0-.7.2-1.4.6-2L10 4.7z" fill="currentColor"/><path d="M8.6 12.2h6.8v4.6H8.6z" fill="#14264A" fill-opacity=".55"/></svg>';
function sfx(n){try{if(TC.Audio&&typeof TC.Audio.play==='function')TC.Audio.play(n);}catch(e){}}




var LOCAL_LINE={
IND:['Chai on the boundary. Short advert, then back to the middle.','Samosas in the dressing room. Short advert, then back to the middle.',
'Vada pav from the gate. Short advert, then back to the middle.'],
PAK:['Chai on the boundary. Short advert, then back to the middle.','Samosas in the dressing room. Short advert, then back to the middle.',
'Pakoras from the gate. Short advert, then back to the middle.'],
SRI:['Tea on the boundary. Short advert, then back to the middle.','Short eats in the dressing room. Short advert, then back to the middle.'],
BAN:['Cha on the boundary. Short advert, then back to the middle.','Singaras in the dressing room. Short advert, then back to the middle.']
};

function lineFor(country,over){
var c=typeof country==='string'?country.toUpperCase():'',L=LOCAL_LINE[c==='SL'||c==='LKA'?'SRI':c==='BGD'?'BAN':c];
return L?L[Math.max(0,Math.floor(over)||0)%L.length]:'Short advert, then back to the middle.';
}



function open(o){
o=o||{};
if(!root.document||UIS.el)return false;
var host=root.document.getElementById('ui-root')||root.document.body;
if(!host)return false;


var layer=h('div','tc-ui dk-layer'+(o.scene&& !o.moved?' has-scene':''));
var modal=h('div','dk-modal');
var card=h('div',o.moved?'dk-card dk-card--moved':'dk-card');
card.setAttribute('role','dialog');
card.setAttribute('aria-modal','true');
card.setAttribute('aria-labelledby','dk-title');
var tab=h('div','dk-tab');
var ic=h('span','dk-ic');


ic.innerHTML=o.moved?SCREEN:BOTTLE;
tab.appendChild(ic);
tab.appendChild(h('span','dk-tab-t',o.moved?'ADVERT':'DRINKS'));

var moved= !!o.moved;
var title=h('h3','dk-title',moved?'SHORT BREAK':'DRINKS BREAK');
title.id='dk-title';
var strap= !moved&&o.over>0?h('p','dk-strap num','END OF OVER '+Math.floor(o.over)):null;

var score= !moved&&o.score?h('p','dk-score num',String(o.score)):null;
var line=h('p','dk-line',moved?'Short advert, then the result.':lineFor(o.country,o.over));

var go=h('button','btn btn-primary btn-block dk-go','WATCH ADVERT');
go.type='button';

var full=h('button','btn btn-ghost btn-sm dk-full','No adverts: Full Game');
full.type='button';
card.appendChild(tab);
card.appendChild(title);
if(strap)card.appendChild(strap);
if(score)card.appendChild(score);
card.appendChild(line);
card.appendChild(go);


var skip=adSkipBtn(moved?'drinks_end':'drinks');
if(skip){card.appendChild(skip);card.classList.add('has-skip');}
card.appendChild(full);
modal.appendChild(card);
layer.appendChild(modal);
host.appendChild(layer);
UIS.el=layer;UIS.card=card;UIS.done=typeof o.onDone==='function'?o.onDone:null;UIS.busy=false;UIS.shop=false;
UIS.armedAt=Date.now()+ARM_MS;
UIS.go=go;
go.addEventListener('click',function(ev){if(ev)ev.stopPropagation();cont();});
full.addEventListener('click',function(ev){if(ev)ev.stopPropagation();fullGame();});

modal.addEventListener('pointerdown',function(ev){ev.stopPropagation();});
void layer.offsetWidth;
layer.classList.add('is-in');

try{root.document.documentElement.classList.add('dk-up');}catch(e){}
sfx('ui_swish');
return true;
}
function isOpen(){return!!UIS.el;}
function close(){
var el=UIS.el,cb=UIS.done;
if(!el)return;
UIS.el=null;UIS.card=null;UIS.done=null;UIS.busy=false;UIS.go=null;
try{root.document.documentElement.classList.remove('dk-up');}catch(e){}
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
var I=Drinks._engine,t0=Date.now(),p=null,diff=UIS.ctx?UIS.ctx.diff:'normal';
try{p=I.bridge().show();}catch(e){p=null;}
var after=function(v){
v=isObj(v)?v:{shown:false,error:'failed'};
if(v.shown)emitE('ad',{result:v.error?'timeout':'shown',secs:Math.round((Date.now()-t0)/1000),diff:diff});
else emitE('fail',{why: /^[a-z_]{1,12}$/.test(String(v.error))?String(v.error):'failed',at:'continue',diff:diff});
close();
};
if(!p||typeof p.then!=='function'){after(null);return;}
p.then(after,function(){after(null);});
}


function adSkipBtn(where){
var A=TC.AdSkip;
if(!A||typeof A.button!=='function')return null;
return A.button({cls:'dk-skip',fid:'dk-skip',ready:function(){return A.forcedReady();},go:function(b){skipCoins(where,b);}});
}
function skipCoins(where,b){
if(!UIS.el||UIS.busy||UIS.shop)return;
if(Date.now()<UIS.armedAt)return;
var r=TC.AdSkip.forced(where);
if(!r.ok){if(b&&b.parentNode)b.parentNode.removeChild(b);return;}
sfx('ui_confirm');
close();
}

function fullGame(){
if(!UIS.el||UIS.busy||UIS.shop)return;
emitE('full',{diff:UIS.ctx?UIS.ctx.diff:'normal'});
var U=TC.StoreUI,el=null;
UIS.shop=true;
try{if(U&&typeof U.shop==='function')el=U.shop({focus:'full',context:'drinks',onClose:shopClosed});}catch(e){el=null;}
if(!el){UIS.shop=false;return;}

if(UIS.el&&UIS.el.classList)UIS.el.classList.add('is-shop');
}
function shopClosed(){
UIS.shop=false;
if(!UIS.el)return;
if(UIS.el.classList)UIS.el.classList.remove('is-shop');
if(Drinks._engine.owned())close();
}
function back(){if(!UIS.el)return false;if(!UIS.shop)cont();return true;}
function emitE(name,o){var E=events();if(E){try{E.emit('drinks:'+name,o||{});}catch(e){}}}


function mockAdvert(){
var Pr=root.Promise;
return new Pr(function(resolve){
var d=root.document;
if(!d){resolve({shown:true});return;}
var el=h('div','dk-mock');
el.appendChild(h('small',null,'AN ADVERT · DRINKS BREAK (QA)'));
el.appendChild(h('p',null,'A pretend one. Imagine a sports drink.'));
var x=h('button','dk-mock-x','CLOSE');
x.type='button';
el.appendChild(x);
var fin=function(){if(!el.parentNode)return;el.parentNode.removeChild(el);resolve({shown:true});};
x.addEventListener('click',fin);
(d.getElementById('ui-root')||d.body).appendChild(el);
setTimeout(fin,2500);
});
}


var engine=create({});
var Drinks={
ON:ON,EVERY:EVERY,GAP_MS:GAP_MS,GRACE:GRACE,WAIT_LOAD:WAIT_LOAD,KEY:KEY,CLOSE:CLOSE,PNP:PNP,
closeFinish:closeFinish,
lineFor:lineFor,
ball:function(key,mine){return engine.ball(key,mine);},
overEnd:function(ctx){return engine.overEnd(ctx);},
matchOver:function(ctx){return engine.matchOver(ctx);},


calm:function(){return engine.calm();},

open:function(o){
o=o||{};
UIS.ctx={diff:o.diff||'normal'};
var up=open(o);
if(up){engine.noteShown();emitE('break',{balls:o.n|0,every:o.every|0,diff:o.diff||'normal',mode:o.mode||'quick',breaks:o.breaks|0,at:o.moved?'end':'over'});}
return up;
},
isOpen:isOpen,
back:back,
everyFor:function(d){return engine.everyFor(d);},
state:function(){return engine.state();},
create:create,
mockBridge:mockBridge,
_engine:engine,
_cont:cont,



_qa:function(state){
if(RELEASE&& !root.__oa)return'SKIP: never in a release build';
if(!TC.DEBUG&& !root.__oa)return'SKIP: QA needs ?debug';
if(engine.bridge().kind!=='mock')engine.setBridge(mockBridge({}));
if(state==='off'){if(UIS.el)close();return'off';}
if(state==='card'){if(!UIS.el)Drinks.open({over:12,diff:'normal',onDone:null});UIS.armedAt=0;return'card';}
if(state==='movedcard'){if(!UIS.el)Drinks.open({moved:true,diff:'normal',onDone:null});UIS.armedAt=0;return'movedcard';}
if(state==='moved'){engine.forceEnd(true);return'moved';}
engine.force(true);
return'due';
}
};
TC.Drinks=Drinks;

(function(){
var Pm=TC.Params||{};
if(RELEASE||Pm.drinksMock===undefined||TC.DEBUG!==true)return;
engine.setBridge(mockBridge({}));
})();
})(typeof window!=='undefined'?window:globalThis);
