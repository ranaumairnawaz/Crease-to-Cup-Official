
































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var KEY='tonk.fullmoment.v1',DAY=86400000;
var FIRST=4,GAP_DAYS=14,MAX=3,QUIET_MS=5*60000,HOLD_MS=30*60000;

function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function num(v,d){v=Number(v);return isFinite(v)?v:d;}
function fn(o,k){return!!o&&typeof o[k]==='function';}



function firstOf(p,rep,opts){
var o=opts||{},T=TC.ProTitles,ms={};
if(!p|| !rep||rep.absent|| !(rep.won||rep.drawn||rep.tied))return null;
if(o.simulated||num(o.simulatedOwnBalls,0)>0)return null;
(Array.isArray(rep.milestones)?rep.milestones:[]).forEach(function(m){if(m&&m.id)ms[m.id]=1;});
if(rep.trophy&&T&&(Array.isArray(p.awards)?p.awards:[]).filter(T.isTitle).length===1)return'trophy';
return ms.first100?'hundred':ms.first5w?'five_for':null;
}

function create(opts){
opts=opts||{};

var mono=opts.mono||function(){var P=root.performance;return fn(P,'now')?P.now():Date.now();};
var held=null,lastOther=null;

function store(){return opts.store!==undefined?opts.store:TC.Store||null;}
function ads(){return opts.ads!==undefined?opts.ads:TC.PostAd||null;}
function review(){return opts.review!==undefined?opts.review:TC.Review||null;}
function storage(){
if(opts.storage!==undefined)return opts.storage;
try{return root.localStorage||null;}catch(e){return null;}
}

function rec(){
var raw,d;
try{raw=storage().getItem(KEY);}catch(e){return null;}
if(raw===null||raw===undefined)return{n:0,at:0};
try{d=JSON.parse(raw);}catch(e2){return null;}
return isObj(d)&&num(d.n,-1)>=0?{n:Math.floor(num(d.n,0)),at:num(d.at,0)}:null;
}
function keep(r){
var s=storage(),text=JSON.stringify({v:1,n:r.n,at:r.at});
try{s.setItem(KEY,text);return s.getItem(KEY)===text;}catch(e){return false;}
}
function drop(){held=null;}

function match(p,fm,rep,o){
var kind=firstOf(p,rep,o);
held=kind?{id:p.id,kind:kind,at:mono()}:null;
return kind;
}
function other(){lastOther=mono();}

function due(p){
var no=function(why){return{ok:false,why:why};};
if(!held|| !p||held.id!==p.id||p.retired)return no('moment');
if(mono()-held.at>HOLD_MS)return no('stale');
var S=store(),A=ads(),V=review(),r=rec();
try{
if(!S.ownKnown()||S.billingState()!=='ready')return no('unknown');
if(S.has('full')||S.has('manager'))return no('owned');
if(num(A.state().m,0)<FIRST)return no('early');
if(!r)return no('record');
if(r.n>=MAX)return no('max');

if(r.n>0&& !(S.time()-r.at>=GAP_DAYS*DAY))return no('gap');
if((lastOther!==null&&mono()-lastOther<QUIET_MS)||A.adAgo()<QUIET_MS)return no('quiet');
if(fn(V,'busy')&&V.busy())return no('review');
}catch(e){return no('unknown');}
return{ok:true,kind:held.kind};
}

function shown(){
var r=rec();
held=null;
try{return!!r&&keep({n:r.n+1,at:store().time()});}catch(e){return false;}
}
return{match:match,other:other,due:due,shown:shown,drop:drop,
state:function(){return{held:held?{id:held.id,kind:held.kind}:null,rec:rec()};}};
}


var E=create({});
var STAMP={hundred:'YOUR FIRST HUNDRED',five_for:'YOUR FIRST FIVE-WICKET HAUL',trophy:'YOUR FIRST TROPHY'};
var GIVES=['Play as many matches as you like, with no tickets','No adverts','Bat your whole team\'s innings in career matches'];
function kit(){return(TC.StoreUI&&TC.StoreUI.kit)||null;}
function body(kind,done){
var SK=kit(),K=TC.ProUI.kit,h=K.h,full=null;
TC.Store.products().forEach(function(x){if(x.kind==='full')full=x;});

var pay=(full&&full.local?String(full.price).replace(/ /g,'\u00a0')+' · ':'')+'No subscription';
var see=K.btn('btn-secondary fm-b','SEE IT',function(){
SK.close('keep');
if(!TC.StoreUI.shop({focus:'full',context:'full_moment',onClose:done,onDone:done}))done();
},{fid:'st-see'});
var no=K.btn('btn-secondary fm-b','NOT NOW',function(){SK.close();},{fid:'st-later',back:true});
return h('div','st-body fm-body',{'data-st':'full-moment'},[
SK.head(STAMP[kind],'THE FULL GAME','Buy it once and you get:'),
h('ul','st-offer-lines fm-gives',null,GIVES.map(function(t){return h('li',null,[h('span',null,{text:t})]);})),
SK.note(pay,'fm-pay num'),
h('div','fm-acts',null,[see,no])
]);
}

function card(kind,o){
var SK=kit(),fin=(o&&o.onDone)||function(){},el=null;
if(!SK|| !STAMP[kind])return null;
el=SK.sheet(body(kind,fin),{cls:'st-card--moment',label:'The Full Game',onClose:fin});
if(el&&TC.Analytics&&fn(TC.Analytics,'storeCard'))TC.Analytics.storeCard('full_moment',{trigger:kind});
return el;
}
var queued=false;

function queue(p,o){
o=o||{};
var stage=TC.ProUI&&TC.ProUI.stage,Pm=TC.Params||{};
if(!o.first||queued|| !stage|| !kit()||stage.busy()||Pm.autoplay||root.__oa)return false;
if(!E.due(p).ok)return false;
queued=true;
return stage.push({id:'fullmoment',kind:'card',screen:o.screen||'hub',wait:900,prio:5,
run:function(done){
queued=false;
var d=E.due(p);
if(!d.ok|| !E.shown()|| !card(d.kind,{onDone:done}))done();
},
skip:function(){kit().close();return true;},
cancel:function(){queued=false;kit().close(true);},
drop:function(){queued=false;}});
}




var OTHER={store_card_view:1,shop_view:1,ticket_wall_view:1,purchase_start:1,purchase_result:1,share:1,
notify_permission:1,notif_ask:1,ad_start:1,ad_result:1,ad_reward_late:1,ad_skip_coins:1,
drinks_break:1,drinks_ad:1,drinks_ad_fail:1,postmatch_ad_card:1,postmatch_ad:1,postmatch_ad_fail:1};
function wire(){
var Ev=TC.Events,A=TC.Analytics,g=TC.Game;
if(fn(Ev,'on'))Ev.on('pro:match',function(p,fm,rep,opts){try{E.match(p,fm,rep,opts);}catch(e){E.drop();}});
if(fn(A,'tap'))A.tap(function(n){if(OTHER[n]===1)E.other();});

if(fn(g,'on')){g.on('match_start',E.drop);g.on('ball_live',E.drop);}
}

TC.FullMoment={
KEY:KEY,FIRST:FIRST,GAP_DAYS:GAP_DAYS,MAX:MAX,QUIET_MS:QUIET_MS,HOLD_MS:HOLD_MS,STAMP:STAMP,GIVES:GIVES,OTHER:OTHER,
create:create,firstOf:firstOf,match:E.match,other:E.other,due:E.due,drop:E.drop,state:E.state,queue:queue,card:card,

_qa:function(kind,o){
var S=TC.Store,SK=kit();
if(root.TC_RELEASE||(!TC.DEBUG&& !root.__oa)|| !SK)return'SKIP: QA needs ?debug, never a release build';
SK.close(true);
S._reset();
S._setBridge(S.mockBridge({billing:true,confirmed:true,prices:o&&o.price?{tonk_full_game:o.price}:{}}));
var show=function(){return card(kind,{})?'full-moment '+kind:'ERROR: no card';};
return S.refreshPrices().then(show,show);
}
};
wire();
})(typeof window!=='undefined'?window:globalThis);
