




































































































































































































































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};


function rc(key,d){var R=TC.Remote;return R&&typeof R.get==='function'?R.get(key,d):d;}
var CH_WAIT=30*60*1000;





var MAX=3,GENTLE_MAX=2,REFILL_MS=rc('tickets_refill_min',60)*60*1000,OPENING_CAP=12,MGR_STARTER=6,AD_GAP=rc('ad_gap_s',30)*1000,AD_TICKETS=1,DEAL_SECOND=2;

var SKIP_COINS=rc('ad_skip_coins',1000);









var WALL_GRACE=rc('wall_grace',1),WALL_GIFT=false;


var GAMES_MAX=3,GAMES_REFILL=rc('games_refill_min',30)*60*1000,GAMES_AD=3,KEEP_DOUBLES=40;


var MGR_ADS=Math.max(1,Math.min(10,Math.floor(num(rc('mgr_season_ads',3),3))||3));


var JUMP_MAX=Math.max(REFILL_MS*MAX,CH_WAIT,GAMES_REFILL);

var AD_KEEP=2;



var CALM_MS=3000,CALM_FIRST=10000;


function calmWatch(get,say,t0){
var n=0,said=null;
return function(now){
var c=false;
try{c= !!get();}catch(e){c=false;}
n=c?n+1:0;
var want=c&&n>=2&&now-t0>=CALM_FIRST;
if(want!==said&&(want||said!==null)){try{if(say(want))said=want;}catch(e2){}}
return said;
};
}
var AD_WAIT=120*1000,AD_LATE=15*60*1000,BILL_WAIT=180*1000,PRIVACY_WAIT=10*60*1000;


var AD_RESUME=8*1000;



var ADS_STATES={ready:1,loading:1,offline:1,neterror:1,none:1};
var BILL_STATES={ready:1,connecting:1,offline:1,unavailable:1};


var BUY_ERRORS={cancelled:1,pending:1,declined:1,offline:1,unavailable:1,unlisted:1,tampered:1,timeout:1};
var INTEGRITY={ok:1,sideloaded:1,resigned:1,unset:1,debug:1};
var KEEP_KEYS=40,KEEP_CAREERS=12,KEEP_NONCES=24,KEEP_PAID=8;
var K_MAIN='tonk.store.v1',K_MIRROR='tonk.store.v1.m',K_ENT='tonk.store.v1.e',K_LEGACY='tonk.ent.v1';





var PREREG_ID='tonk_dayone_stumps';
var PRODUCTS=[
{kind:'full',id:'tonk_full_game',title:'THE FULL GAME',fallback:'$5.99',gives:['full'],
lines:['No match tickets or adverts','Unlimited Play Now games and challenges','Custom careers, whole-team career matches']},
{kind:'manager',id:'tonk_manager_career',title:'MANAGER CAREER',fallback:'$7.99',gives:['manager'],
lines:['Pick the squad, the XI and the tactics','The Premier T20 League auction','Every season after the free first season']},

{kind:'bundle',id:'tonk_bundle',title:'THE BUNDLE',fallback:'$9.99',gives:['full','manager'],
lines:['Both: the Full Game and the Manager Career','Every mode, with no tickets or adverts']},
{kind:'upgrade',id:'tonk_manager_upgrade',title:'MANAGER UPGRADE',fallback:'$4.99',gives:['manager'],needs:'full',
lines:['The Manager Career, for Full Game owners']}
];
var RELEASE= !!root.TC_RELEASE;
TC.RELEASE=RELEASE;




function schoolNow(){return false;}


function inOpening(){return false;}
function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function num(v,d){v=Number(v);return isFinite(v)?v:d;}
function int(v,d,lo,hi){v=Math.floor(num(v,d));return Math.max(lo,Math.min(hi,v));}
function fnv(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=(h+((h<<1)+(h<<4)+(h<<7)+(h<<8)+(h<<24)))>>>0;}return('0000000'+h.toString(16)).slice(-8);}
function parse(s){if(typeof s!=='string'|| !s)return null;try{return JSON.parse(s);}catch(e){return null;}}
function strList(a,max){return Array.isArray(a)?a.filter(function(x){return typeof x==='string'&&x.length<200;}).slice(-max):[];}
function P(){return root.Promise;}


function money(s){
if(typeof s!=='string'||s.length>40)return null;
var m= /\d(?:[\d.,'\u00a0\u202f ]*\d)?/.exec(s);
if(!m)return null;
var raw=m[0],dm= /[.,](\d{1,2})$/.exec(raw),dec=dm?dm[1].length:0;
var ip=dm?raw.slice(0,raw.length-dec-1):raw,digits=ip.replace(/\D/g,'');
if(!digits|| /\d/.test(s.slice(m.index+raw.length)))return null;
var v=Number(digits+(dec?'.'+dm[1]:''));
if(!isFinite(v))return null;
var pre=s.slice(0,m.index),post=s.slice(m.index+raw.length);
return{v:v,dec:dec,dsep:dm?raw.charAt(raw.length-dec-1):'',gsep:(/\D/.exec(ip)||[''])[0],pre:pre,post:post,
cur:(pre+'|'+post).replace(/[\s\u00a0\u202f]/g,'')};
}

function moneyText(m,x,dec,dsep){
var parts=x.toFixed(dec).split('.'),ip=parts[0];
if(m.gsep)ip=ip.replace(/\B(?=(\d{3})+(?!\d))/g,m.gsep);
return m.pre+ip+(dec?(m.dsep||dsep||'.')+parts[1]:'')+m.post;
}


var CB={seq:0,pend:{}};
function nativeObj(){try{return root.TonkNative&&typeof root.TonkNative==='object'?root.TonkNative:null;}catch(e){return null;}}
function nHas(name){var n=nativeObj();try{return!!n&&typeof n[name]==='function';}catch(e){return false;}}



function nativeCall(method,args,ms,onLate,resumeMs){
var Pr=P();
if(!Pr|| !nHas(method))return Pr?Pr.resolve({error:'unavailable'}):null;
return new Pr(function(resolve){
var id='tcs'+(++CB.seq)+'_'+Date.now().toString(36);
var doc=resumeMs&&root.document&&typeof root.document.addEventListener==='function'?root.document:null;
var done=false,t=0;
var onVis=function(){if(done)return;clearTimeout(t);if(!doc.hidden)t=setTimeout(expire,resumeMs);};
var unhook=function(){if(doc){try{doc.removeEventListener('visibilitychange',onVis);}catch(e){}}};
var expire=function(){
if(done)return;
done=true;
unhook();
resolve({error:'timeout'});

CB.pend[id]={late:onLate||null,t:setTimeout(function(){delete CB.pend[id];},AD_LATE)};
};
t=setTimeout(expire,ms);
if(doc)doc.addEventListener('visibilitychange',onVis);
CB.pend[id]={resolve:function(v){if(done)return;done=true;clearTimeout(t);unhook();delete CB.pend[id];resolve(v);}};
try{var n=nativeObj();n[method].apply(n,args.concat([id]));}catch(e){CB.pend[id].resolve({error:'failed'});}
});
}
function nativeCb(id,json){
var p=CB.pend[id];
if(!p)return false;
var v=typeof json==='string'?parse(json):json;
if(v===null||v===undefined)v={error:'failed'};
if(p.resolve){p.resolve(v);return true;}
if(p.late){clearTimeout(p.t);delete CB.pend[id];try{p.late(v);}catch(e){}return true;}
return false;
}

function realBridge(t){
var billWait=t&&t.billWait>0?t.billWait:BILL_WAIT;




var bootN=null,clk={at: -1e9,w:0,b:'',m:0};
var perf=function(){try{return root.performance&&typeof root.performance.now==='function'?root.performance.now():Date.now();}catch(e){return Date.now();}};
var adsState=function(placement){
if(!nHas('showRewarded'))return'none';
if(!nHas('adsReady'))return'ready';
try{var s=String(nativeObj().adsReady(String(placement||'')));return ADS_STATES[s]?s:'none';}catch(e){return'none';}
};
return{
kind:nativeObj()?'native':'web',


clock:function(wall){
if(!nHas('elapsedRealtime'))return null;
var pn=perf(),age=pn-clk.at,w=num(wall,Date.now());
if(clk.b&&age>=0&&age<200&&Math.abs(w-clk.w-age)<1000)return{b:clk.b,m:clk.m};
try{
var n=nativeObj(),m=Number(n.elapsedRealtime());
if(bootN===null)bootN=nHas('bootCount')?Number(n.bootCount()): -1;
if(!isFinite(m)||m<0)return null;
var b=isFinite(bootN)&&bootN>=0?'n'+Math.floor(bootN):'w'+Math.round((w-m)/600000);
clk={at:pn,w:w,b:b,m:m};
return{b:b,m:m};
}catch(e){return null;}
},
ads:{
state:adsState,
available:function(placement){return adsState(placement)==='ready';},
showRewarded:function(placement,nonce,onLate){
return nativeCall('showRewarded',[String(placement||''),String(nonce||'')],AD_WAIT,onLate,AD_RESUME).then(function(v){
if(!isObj(v))return{rewarded:false,error:'failed'};
if(v.nonce&&nonce&&v.nonce!==nonce)return{rewarded:false,error:'failed'};
return{rewarded:v.rewarded===true,error:v.error||null};
});
},

pending:function(){
if(!nHas('adsPending'))return[];
try{var a=parse(String(nativeObj().adsPending()));return Array.isArray(a)?a:[];}catch(e){return[];}
},
ack:function(nonce){if(!nHas('adsAck'))return false;try{nativeObj().adsAck(String(nonce));return true;}catch(e){return false;}},

prepare:function(){if(!nHas('adsPrepare'))return false;try{nativeObj().adsPrepare();return true;}catch(e){return false;}},

keep:function(n){if(!nHas('adsKeep'))return false;try{nativeObj().adsKeep(n|0);return true;}catch(e){return false;}},

calm:function(on){if(!nHas('adsCalm'))return false;try{nativeObj().adsCalm(!!on);return true;}catch(e){return false;}}
},
billing:{
available:function(){return nHas('billingPurchase');},
state:function(){
if(!nHas('billingPurchase'))return'web';
if(!nHas('billingState'))return'ready';
try{var s=String(nativeObj().billingState());return BILL_STATES[s]?s:'connecting';}catch(e){return'connecting';}
},
query:function(ids){return nativeCall('billingQuery',[JSON.stringify(ids)],billWait).then(function(v){return Array.isArray(v)?v:[];});},

purchase:function(id,onLate){return nativeCall('billingPurchase',[String(id)],billWait,onLate).then(function(v){return isObj(v)?v:{error:'failed'};});},
restore:function(){return nativeCall('billingRestore',[],billWait).then(function(v){return isObj(v)?v:{error:'failed'};});},


owned:function(){
if(!nHas('billingOwned'))return null;
try{var s=nativeObj().billingOwned(),a=typeof s==='string'&&s?parse(s):null;return Array.isArray(a)?strList(a,20):null;}catch(e){return null;}
}
},
privacy:{
required:function(){if(!nHas('privacyOptionsRequired'))return false;try{return nativeObj().privacyOptionsRequired()===true;}catch(e){return false;}},
show:function(){return nativeCall('showPrivacyOptions',[],PRIVACY_WAIT).then(function(v){return isObj(v)?v:{error:'failed'};});}
},

integrity:function(){
if(!nHas('integrity'))return'none';
try{var s=String(nativeObj().integrity());return INTEGRITY[s]?s:'none';}catch(e){return'none';}
},

openStore:function(){if(!nHas('openStore'))return false;try{nativeObj().openStore();return true;}catch(e){return false;}}
};
}





function mockBridge(o){
o=o||{};
var Pr=P();
var adState=function(){return o.adState||(o.fill===false?'none':'ready');};
return{
kind:'mock',o:o,
ads:{
state:adState,
available:function(){return adState()==='ready';},
showRewarded:function(placement){
if(typeof o.ad==='function')return o.ad(placement);
return Pr.resolve({rewarded:o.reward!==false,error:o.reward===false?(o.adError||'skipped'):null});
},

pending:function(){return Array.isArray(o.pending)?o.pending.slice():[];},
ack:function(nonce){o.acked=(o.acked||[]).concat([nonce]);if(Array.isArray(o.pending))o.pending=o.pending.filter(function(x){return!x||x.nonce!==nonce;});return true;},

prepare:function(){o.prepared=(o.prepared||0)+1;return true;},

keep:function(n){o.keep=n;return true;},

calm:function(on){o.calm= !!on;o.calms=(o.calms||[]).concat([!!on]);return true;}
},
billing:{
available:function(){return o.billing!==false;},
state:function(){return o.billing===false?'web':(o.billingState||'ready');},
query:function(ids){var px=o.prices||{};return Pr.resolve(ids.filter(function(id){return px[id];}).map(function(id){return{id:id,price:px[id],title:id};}));},
purchase:function(id){
if(typeof o.purchase==='function')return Pr.resolve(o.purchase(id));
var r=o.purchase||'ok';
if(r==='ok'){o.owned=(o.owned||[]).concat([id]);return Pr.resolve({ok:true,id:id,token:'mock-'+id});}
if(r==='owned')return Pr.resolve({ok:true,id:id,owned:true});
return Pr.resolve({error:r});
},
restore:function(){return Pr.resolve(o.restore?{error:o.restore}:{ok:true,owned:(o.owned||[]).slice()});},

owned:function(){return o.confirmed?(o.owned||[]).slice():null;}
},
privacy:{
required:function(){return o.privacy===true;},
show:function(){o.privacyShown=(o.privacyShown||0)+1;return Pr.resolve({ok:true});}
},
integrity:function(){return o.integrity||'none';},
openStore:function(){o.storeOpened=(o.storeOpened||0)+1;return true;}
};
}


function create(opts){
opts=opts||{};
var clock=typeof opts.now==='function'?opts.now:function(){return Date.now();};
var wallGrace=int(opts.wallGrace,WALL_GRACE,0,3),wallGiftOn=opts.wallGift===undefined?WALL_GIFT: !!opts.wallGift;
var bridge=opts.bridge||null;
var listeners=[];
var S=null,seq=0,owed={main:false,ent:false};

function fresh(){
return{ent:{full:true,manager:true,founders:false,src:{full:'web',manager:'web'}},tk:{n:MAX,refillAt:0,hi:0,sp:0,dl:0,c:0},
pro:{},op:{n:0},oh:{n:0,c:'',m:0},ch:{},chTok:{},chAt:{},mg:{used:0,k:[],pv:false,c:'',s:0,d:false,an:0,op:[]},ads:{last:0,done:[],lk:''},px:{},pxAt:0,ck:null,
pn:{n:GAMES_MAX,refillAt:0,hi:0,u:false},dbl:[]};
}

function clean(d){
var n=fresh();
if(!isObj(d))return n;
if(isObj(d.ent)){['full','manager','founders'].forEach(function(k){n.ent[k]=d.ent[k]===true;});if(isObj(d.ent.src))['full','manager','founders'].forEach(function(k){if(typeof d.ent.src[k]==='string')n.ent.src[k]=d.ent.src[k].slice(0,20);});}
n.ent.full=true;n.ent.manager=true;
if(isObj(d.tk)){n.tk.n=int(d.tk.n,MAX,0,MAX);n.tk.refillAt=Math.max(0,num(d.tk.refillAt,0));n.tk.hi=Math.max(0,num(d.tk.hi,0));n.tk.sp=int(d.tk.sp,0,0,MAX);n.tk.dl=d.tk.dl===1?1:0;

n.tk.c=d.tk.c===undefined?MAX:d.tk.c===GENTLE_MAX?GENTLE_MAX:d.tk.c===MAX?MAX:0;}
if(isObj(d.pro)){
var ids=Object.keys(d.pro).filter(function(k){return k.length<120&&isObj(d.pro[k]);});
ids.sort(function(a,b){return num(d.pro[a].at,0)-num(d.pro[b].at,0);});
ids.slice(-KEEP_CAREERS).forEach(function(k){var c=d.pro[k];n.pro[k]={s:int(c.s,0,0,1e6),k:strList(c.k,KEEP_KEYS),at:Math.max(0,num(c.at,0))};if(c.g===1)n.pro[k].g=1;
if(c.wl)n.pro[k].wl=int(c.wl,0,0,1e6);if(c.gf===1)n.pro[k].gf=1;
var paid=strList(c.t,KEEP_PAID);if(paid.length)n.pro[k].t=paid;});
}


if(isObj(d.op))n.op.n=int(d.op.n,0,0,OPENING_CAP);


if(isObj(d.oh)){n.oh.n=int(d.oh.n,0,0,9);n.oh.c=typeof d.oh.c==='string'?d.oh.c.slice(0,100):'';n.oh.m=int(d.oh.m,0,0,1e6);}
else if(isObj(d.pro)){Object.keys(n.pro).forEach(function(k){n.pro[k].g=1;});if(Object.keys(n.pro).length)n.op.n=OPENING_CAP;}
if(isObj(d.ch))Object.keys(d.ch).forEach(function(k){if(k.length<80&&d.ch[k])n.ch[k]=1;});
if(isObj(d.chTok))Object.keys(d.chTok).forEach(function(k){var v=int(d.chTok[k],0,0,9);if(k.length<80&&v)n.chTok[k]=v;});
if(isObj(d.chAt))Object.keys(d.chAt).forEach(function(k){var v=Math.max(0,num(d.chAt[k],0));if(k.length<80&&v)n.chAt[k]=v;});
if(isObj(d.mg)){
n.mg.used=int(d.mg.used,0,0,1e6);n.mg.k=strList(d.mg.k,KEEP_KEYS);n.mg.pv=d.mg.pv===true;


if(typeof d.mg.c==='string'&&d.mg.c){n.mg.c=d.mg.c.slice(0,100);n.mg.s=int(d.mg.s,1,1,1e6);n.mg.d=d.mg.d===true;}
else if(n.mg.used>0){var lastK=n.mg.k[n.mg.k.length-1];n.mg.c=lastK?lastK.split(':')[0].slice(0,100)||'?':'?';n.mg.s=1;}

n.mg.an=int(d.mg.an,0,0,MGR_ADS);n.mg.op=strList(d.mg.op,KEEP_KEYS);
}
if(isObj(d.ads)){n.ads.last=Math.max(0,num(d.ads.last,0));n.ads.done=strList(d.ads.done,KEEP_NONCES);n.ads.lk=typeof d.ads.lk==='string'?d.ads.lk.slice(0,20):'';}

if(isObj(d.pn)){n.pn.n=int(d.pn.n,GAMES_MAX,0,GAMES_MAX);n.pn.refillAt=Math.max(0,num(d.pn.refillAt,0));n.pn.hi=Math.max(0,num(d.pn.hi,0));


n.pn.u=d.pn.u===true||n.pn.n<GAMES_MAX||n.pn.refillAt>0;}
n.dbl=strList(d.dbl,KEEP_DOUBLES);
if(isObj(d.px))Object.keys(d.px).forEach(function(k){if(typeof d.px[k]==='string'&&d.px[k].length<32)n.px[k]=d.px[k];});
n.pxAt=Math.max(0,num(d.pxAt,0));
if(isObj(d.ck)&&num(d.ck.t,0)>0)n.ck={t:num(d.ck.t,0),w:Math.max(0,num(d.ck.w,0)),b:typeof d.ck.b==='string'?d.ck.b.slice(0,40):'',m:Math.max(0,num(d.ck.m,0))};
return n;
}


function saves(){var Sv=opts.saves!==undefined?opts.saves:TC.Saves;return Sv&&typeof Sv.getItem==='function'?Sv:null;}



function settled(owe){
var Sv=saves(),m=null;
if(Sv&&typeof Sv.mode==='function'){try{m=Sv.mode();}catch(e){m=null;}}
if(m!=='pending')return Sv;
if(owe)owed[owe]=true;
return null;
}
function ls(){if(opts.ls!==undefined)return opts.ls;try{return root.localStorage||null;}catch(e){return null;}}
function rd(store,k){try{return store?store.getItem(k):null;}catch(e){return null;}}
function wr(store,k,v){try{if(store){var r=store.setItem(k,v);return r!==false;}}catch(e){}return false;}

function open(text){
var r=parse(text);
if(!isObj(r)||r.v!==1||typeof r.d!=='string'||r.sum!==fnv(r.d))return null;
var d=parse(r.d);
return isObj(d)?{seq:num(r.seq,0),d:d}:null;
}
function seal(d){var body=JSON.stringify(d);return JSON.stringify({v:1,seq:seq,sum:fnv(body),d:body});}

function load(){
var Sv=settled(false),L=ls(),best=null,ent={full:false,manager:false,founders:false,src:{}};
var texts=[rd(Sv,K_MAIN),rd(L,K_MAIN),rd(L,K_MIRROR),rd(Sv,K_MIRROR)];
var merge=function(e){
if(!isObj(e))return;
['full','manager','founders'].forEach(function(k){if(e[k]===true){ent[k]=true;if(isObj(e.src)&&typeof e.src[k]==='string'&& !ent.src[k])ent.src[k]=e.src[k].slice(0,20);}});
};
texts.forEach(function(t){var o=open(t);if(!o)return;merge(o.d.ent);if(!best||o.seq>best.seq)best=o;});
[rd(L,K_ENT),rd(Sv,K_ENT)].forEach(function(t){var o=open(t);if(o)merge(o.d);});


var leg=parse(rd(L,K_LEGACY));
if(isObj(leg)&&leg.manager===true&&leg.source==='founders'){ent.founders=true;ent.src.founders=ent.src.founders||'founders';}
S=clean(best?best.d:null);
seq=best?best.seq:0;
['full','manager','founders'].forEach(function(k){if(ent[k]){S.ent[k]=true;if(ent.src[k])S.ent.src[k]=ent.src[k];}});


var list=playOwned();
if(list)settleEnt(list);
else if(RELEASE&& !billingAvailable())settleEnt([]);
return S;
}
function persist(flush){
seq+=1;
var text=seal(S),Sv=settled('main'),L=ls();
wr(Sv,K_MAIN,text);
wr(L,K_MIRROR,text);
if(flush&&Sv&&typeof Sv.flush==='function'){try{Sv.flush();}catch(e){}}
}
function persistEnt(){
var body=JSON.stringify(S.ent),text=JSON.stringify({v:1,seq:seq,sum:fnv(body),d:body});
wr(ls(),K_ENT,text);
wr(settled('ent'),K_ENT,text);
}
function emit(what,extra){
var ev={t:'change',what:what};
if(isObj(extra))for(var k in extra)if(Object.prototype.hasOwnProperty.call(extra,k)&&k!=='t'&&k!=='what')ev[k]=extra[k];
listeners.slice().forEach(function(fn){try{fn(ev);}catch(e){}});
}
function changed(what,flush){persist(flush);if(what==='ent'){persistEnt();adKeep();}emit(what);}
function st(){if(!S)load();return S;}



function monoNow(wall){
if(opts.mono!==undefined){
if(typeof opts.mono!=='function')return null;
try{var o=opts.mono();return o&&typeof o.b==='string'&&o.b&&isFinite(o.m)?o:null;}catch(e){return null;}
}
try{var B=br();return B&&typeof B.clock==='function'?B.clock(wall):null;}catch(e2){return null;}
}

function tnow(){
var s=st(),wall=num(clock(),0),mo=monoNow(wall),c=s.ck;
if(!c){s.ck={t:wall,w:wall,b:mo?mo.b:'',m:mo?mo.m:0};return wall;}
var dt,same= !!(mo&&c.b&&mo.b===c.b&&mo.m>=c.m),dw=wall-c.w;
if(same)dt=mo.m-c.m;
else dt=dw>0?Math.min(dw,JUMP_MAX):0;
c.t+=dt;


c.w=mo?Math.max(c.w,wall):wall;
c.b=mo?mo.b:'';c.m=mo?mo.m:0;


if(mo&&(!same||dw-dt>60*1000))persist();
return c.t;
}


function has(kind){
var e=st().ent;
if(kind==='founders')return e.founders;
if(kind==='full'||kind==='manager')return true;
return false;
}
function grant(kinds,src){
var e=st().ent,any=false;
(Array.isArray(kinds)?kinds:[kinds]).forEach(function(k){if((k==='full'||k==='manager'||k==='founders')&& !e[k]){e[k]=true;e.src[k]=String(src||'play').slice(0,20);any=true;}});
if(any)changed('ent',true);
return any;
}



function playOwned(){
if(tampered())return[];
try{var B=br().billing;return B&&typeof B.owned==='function'?B.owned():null;}catch(e){return null;}
}

function integrity(){try{var B=br();return B&&typeof B.integrity==='function'?String(B.integrity()):'none';}catch(e){return'none';}}
function tampered(){return integrity()==='resigned';}


function settleEnt(ids,flush){
var e=S.ent,want={full:true,manager:true},any=false;
(Array.isArray(ids)?ids:[]).forEach(function(id){var pr=productBy(id);if(pr)pr.gives.forEach(function(k){want[k]=true;});});
['full','manager'].forEach(function(k){
if(want[k]&& !e[k]){e[k]=true;e.src[k]='play';any=true;}
else if(!want[k]&&e[k]){e[k]=false;delete e.src[k];any=true;}
});
if(any)changed('ent',flush);
return any;
}




function handFor(ctx){
var d=ctx&&(ctx.difficulty||(ctx.p&&ctx.p.difficulty));
if(!d&& !(ctx&&ctx.p))return 0;
return d==='rookie'?GENTLE_MAX:MAX;
}

function handNow(){return st().tk.c||MAX;}



function adopt(ctx){
var want=handFor(ctx),t=st().tk;
if(!want||has('full')||t.c===want)return false;
if(!t.c&&t.n>want&& !t.sp)t.n=want;
t.c=want;
changed('tickets');
return true;
}




function settle(now){
var t=st().tk,ch=false,cap=t.c||MAX;
if(now>t.hi)t.hi=now;
if(t.n<cap&&t.refillAt){
if(t.refillAt-now>REFILL_MS){t.refillAt=now+REFILL_MS;ch=true;}
while(t.n<cap&&now>=t.refillAt){t.n+=1;t.refillAt+=REFILL_MS;ch=true;}
}


if(t.n<=0&&t.sp>0){t.n=Math.min(cap,t.sp);t.sp-=t.n;ch=true;}

if(t.n>=cap){if(t.n>MAX)t.n=MAX;if(t.refillAt||t.dl){t.refillAt=0;t.dl=0;ch=true;}return ch;}


if(!t.refillAt){t.refillAt=now+REFILL_MS;ch=true;}
return ch;
}
function tickets(now,ctx){
now=num(now,tnow());
if(has('full'))return{unlimited:true,n:MAX,max:MAX,refillAt:0,msLeft:0,fullAt:0,msFull:0,spare:0};
adopt(ctx);
if(settle(now))changed('tickets');
var t=S.tk,cap=handNow(),fullAt=t.refillAt&&t.n<cap?t.refillAt+(cap-t.n-1)*REFILL_MS:0;
return{unlimited:false,n:t.n,max:cap,refillAt:t.refillAt,msLeft:t.refillAt?Math.max(0,t.refillAt-now):0,
fullAt:fullAt,msFull:fullAt?Math.max(0,fullAt-now):0,spare:t.sp,deal:t.dl===1?2:1};
}
function careerOf(id){var p=st().pro,k=String(id||'career').slice(0,100);return p[k]||null;}

function lostLast(p){var L=p&&p.stats&&Array.isArray(p.stats.log)?p.stats.log:null,x=L&&L.length?L[L.length-1]:null;return!!(x&&x.won===false&& !x.tied&& !x.drawn&& !x.nr);}
function playedN(p){return p&&p.stats?(p.stats.matches|0):0;}

function firstWall(c,p){return!c.wl||c.wl===playedN(p)+1;}



function houseFor(cid,p){
var o=st().oh;
if(!wallGrace|| !p||o.n>=wallGrace)return false;
if(o.c&&o.c===cid&&o.m===playedN(p))return true;
return S.tk.n<=0&&lostLast(p);
}


function openingUsed(c){return c&&c.g?c.s:st().op.n;}


function opening(p){
var c=careerOf(p&&p.id),used=openingUsed(c);
var free=inOpening(p,used);
return{free:free,left:free?Math.max(0,OPENING_CAP-used):0,started:c?c.s:0};
}
function careerGate(ctx,spend){
ctx=ctx||{};
var now=tnow(),cid=String(ctx.career||(ctx.p&&ctx.p.id)||'career').slice(0,100),key=ctx.key?String(ctx.key).slice(0,190):null;


var T=tickets(now,spend?ctx:undefined),c=careerOf(cid);
var base={n:T.n,max:T.max,msLeft:T.msLeft,refillAt:T.refillAt,unlimited:T.unlimited};
var mark=function(paid){
if(!spend)return;
var p=S.pro,rec=p[cid]||(p[cid]={s:0,k:[],at:0});
rec.s+=1;rec.at=now;
if(key){rec.k.push(key);rec.k=rec.k.slice(-KEEP_KEYS);}

if(key&&paid)rec.t=(rec.t||[]).concat(key).slice(-KEEP_PAID);
var ids=Object.keys(p);
if(ids.length>KEEP_CAREERS){ids.sort(function(a,b){return p[a].at-p[b].at;});ids.slice(0,ids.length-KEEP_CAREERS).forEach(function(k){delete p[k];});}
};
if(T.unlimited){return assign(base,{ok:true,free:'owned',spent:false});}
if(key&&c&&c.k.indexOf(key)>=0)return assign(base,{ok:true,free:'resume',spent:false});


var used=openingUsed(c);
if(schoolNow(ctx.p)||inOpening(ctx.p,used)){
mark();

if(spend&& !(c&&c.g))S.op.n=Math.min(OPENING_CAP,S.op.n+1);
if(spend)changed('tickets');
return assign(base,{ok:true,free:'opening',left:Math.max(0,OPENING_CAP-used-(spend?1:0)),spent:false});
}


if(houseFor(cid,ctx.p)){
var oh=S.oh,at=playedN(ctx.p);
if(spend){mark();oh.n+=1;oh.c='';oh.m=0;changed('tickets',true);}
else if(oh.c!==cid||oh.m!==at){oh.c=cid;oh.m=at;persist();}
return assign(base,{ok:true,free:'house',spent:false});
}
if(S.tk.n<=0){

if(wallGiftOn&&c&&ctx.p&& !c.wl){c.wl=playedN(ctx.p)+1;changed('tickets');}
return assign(base,{ok:false,reason:'tickets',spent:false});
}
if(!spend)return assign(base,{ok:true});
S.tk.n-=1;

if(S.tk.n<=0&&S.tk.sp>0){S.tk.n=Math.min(handNow(),S.tk.sp);S.tk.sp-=S.tk.n;}
if(S.tk.n<0)S.tk.n=0;


if(S.tk.n<handNow()&& !S.tk.refillAt)S.tk.refillAt=now+REFILL_MS;
mark(true);
changed('tickets');


if(S.tk.n+S.tk.sp<=1)adPrepare();
return assign(base,{ok:true,spent:true,n:S.tk.n,msLeft:S.tk.refillAt?Math.max(0,S.tk.refillAt-now):0,refillAt:S.tk.refillAt});
}





function giveTickets(n,ctx){
n=int(n,0,0,2*MAX);
if(has('full'))return{given:0,held:0,banked:0,n:MAX,spare:0,unlimited:true};
var now=tnow(),t;
adopt(ctx);
settle(now);
t=S.tk;

var cap=handNow(),toHeld=Math.max(0,Math.min(cap-t.n,n));
if(toHeld<=0)return{given:0,held:0,banked:0,n:t.n,spare:t.sp,unlimited:false};
t.n+=toHeld;
if(t.n>=cap){t.refillAt=0;t.dl=0;}
changed('tickets',true);
return{given:toHeld,held:toHeld,banked:0,n:t.n,spare:t.sp,unlimited:false};
}


function wallGift(ctx){
var p=ctx&&ctx.p;
if(!wallGiftOn|| !p||has('full'))return false;
var c=careerOf(p.id);
if(!c||c.gf|| !firstWall(c,p)|| !lostLast(p))return false;
return tickets(undefined,undefined).n<=0;
}

function takeWallGift(ctx){
if(!wallGift(ctx))return{ok:false,n:S.tk.n};
var c=careerOf(ctx.p.id);
c.gf=1;if(!c.wl)c.wl=playedN(ctx.p)+1;
var r=giveTickets(1,ctx);
changed('tickets',true);
return{ok:r.given>0,n:r.n};
}




function onTheHouse(ctx){
ctx=ctx||{};
if(!ctx.p||has('full'))return false;
var g=careerGate(ctx,false);
return!!(g.ok&&g.free==='house');
}
function firstTicket(ctx){
ctx=ctx||{};
var g=careerGate(ctx,false);
if(!g.ok||g.free||g.unlimited)return false;



return!paidEver();
}


function paidEver(){
if(S.tk.refillAt>0)return true;
var p=S.pro;
for(var k in p)if(Object.prototype.hasOwnProperty.call(p,k)&&p[k]&&Array.isArray(p[k].t)&&p[k].t.length)return true;
return false;
}
function assign(a,b){for(var k in b)if(Object.prototype.hasOwnProperty.call(b,k))a[k]=b[k];return a;}

function ticketUsed(ctx){
ctx=ctx||{};
var c=careerOf(ctx.career||(ctx.p&&ctx.p.id)),key=ctx.key?String(ctx.key).slice(0,190):null;
return!!(key&&c&&Array.isArray(c.t)&&c.t.indexOf(key)>=0);
}




function refundTicket(ctx){
ctx=ctx||{};
if(has('full')|| !ticketUsed(ctx))return null;
var c=careerOf(ctx.career||(ctx.p&&ctx.p.id)),key=String(ctx.key).slice(0,190);
c.t=c.t.filter(function(k){return k!==key;});
var r=giveTickets(1,ctx);
changed('tickets',true);
return{given:r.given,n:r.n};
}


function chId(id){return String(id||'').slice(0,70);}




function chPrune(s,now,id){
var day=Math.floor(now/86400000),codes=[];
Object.keys(s.ch).concat(Object.keys(s.chAt)).forEach(function(k){
var m= /^daily-(\d{4})(\d{2})(\d{2})$/.exec(k);
if(m&&Math.floor(Date.UTC(+m[1],+m[2]-1,+m[3])/86400000)<day-7){delete s.ch[k];delete s.chAt[k];delete s.chTok[k];}
else if(k.indexOf('code-')===0&&k!==id&&codes.indexOf(k)<0)codes.push(k);
});
if(codes.length<60)return;
codes.sort(function(a,b){return(s.chAt[a]||0)-(s.chAt[b]||0);});
codes.slice(0,codes.length-59).forEach(function(k){delete s.ch[k];delete s.chAt[k];delete s.chTok[k];});
}
function challengeGate(id,take){
id=chId(id);
if(!id)return{ok:false,reason:'id'};
if(has('full'))return{ok:true,free:'owned'};
var s=st(),now=tnow(),at=s.chAt[id]||0;
if(take&& /^(daily|code)-/.test(id))chPrune(s,now,id);

if(at&&at-now>CH_WAIT){at=s.chAt[id]=now+CH_WAIT;}

var next=function(){s.chAt[id]=now+CH_WAIT;};
if(!s.ch[id]){if(take){s.ch[id]=1;next();changed('challenge');}return{ok:true,free:'first'};}
if(s.chTok[id]>0){if(take){s.chTok[id]-=1;if(!s.chTok[id])delete s.chTok[id];next();changed('challenge');}return{ok:true,free:'token'};}
if(!at||now>=at){if(take){next();changed('challenge');}return{ok:true,free:'wait'};}
return{ok:false,reason:'wait',msLeft:at-now,readyAt:at};
}




function gSettle(now){
var g=st().pn,ch=false;
if(now>g.hi)g.hi=now;
if(g.n>=GAMES_MAX){if(g.n!==GAMES_MAX||g.refillAt){g.n=GAMES_MAX;g.refillAt=0;ch=true;}return ch;}
if(g.n<=0&& !g.refillAt){g.refillAt=now+GAMES_REFILL;ch=true;}
if(g.refillAt&&g.refillAt-now>GAMES_REFILL){g.refillAt=now+GAMES_REFILL;ch=true;}
if(g.refillAt&&now>=g.refillAt){g.n=GAMES_MAX;g.refillAt=0;ch=true;}
return ch;
}
function games(now){
now=num(now,tnow());
if(has('full'))return{unlimited:true,n:GAMES_MAX,max:GAMES_MAX,refillAt:0,msLeft:0};
if(gSettle(now))changed('games');
var g=S.pn;
return{unlimited:false,n:g.n,max:GAMES_MAX,refillAt:g.refillAt,msLeft:g.refillAt?Math.max(0,g.refillAt-now):0,used: !!g.u};
}

function gameGate(o,take){
o=isObj(o)?o:{};
var id=o.id?chId(o.id):'';
if(has('full'))return{ok:true,free:'owned',unlimited:true,n:GAMES_MAX,max:GAMES_MAX,refillAt:0,msLeft:0};
var s=st(),now=tnow();
if(gSettle(now))changed('games');
if(take&&id&& /^(daily|code)-/.test(id))chPrune(s,now,id);
var out=function(x){var g=s.pn;return assign({unlimited:false,n:g.n,max:GAMES_MAX,refillAt:g.refillAt,msLeft:g.refillAt?Math.max(0,g.refillAt-now):0},x);};

if(id&& !s.ch[id]){if(take){s.ch[id]=1;changed('games');}return out({ok:true,free:'first'});}
if(id&&s.chTok[id]>0){if(take){s.chTok[id]-=1;if(!s.chTok[id])delete s.chTok[id];changed('games');}return out({ok:true,free:'token'});}
if(s.pn.n>0){
if(take){s.pn.n-=1;s.pn.u=true;if(s.pn.n<=0){s.pn.n=0;if(!s.pn.refillAt)s.pn.refillAt=now+GAMES_REFILL;}changed('games');}
return out({ok:true,free:'held'});
}


return out({ok:false,reason:'games'});
}
function doubled(key){return st().dbl.indexOf(String(key||'').slice(0,80))>=0;}



function mgCtx(ctx){
if(!isObj(ctx)||typeof ctx.career!=='string'|| !ctx.career)return null;
var season=int(ctx.season,0,0,1e6);
return season?{career:ctx.career.slice(0,100),season:season,left:int(ctx.left,0,0,1e4),max:int(ctx.max,0,0,1e4)}:null;
}
function manager(ctx){
var m=st().mg,own=has('manager'),x=mgCtx(ctx);

if(x&&m.c&&x.career===m.c&&x.season>m.s&& !m.d){m.d=true;changed('manager');}

var free= !!x&& !m.d&&(m.c?x.career===m.c&&x.season===m.s:x.season<=1);

var adOpen= !own&& !!x&& !free&&m.op.indexOf(mgKey(x))>=0;
return{owned:own,starter: !own,free: !own&&free,last: !own&&free,career:m.c||null,season:m.c?m.s:null,done: !!m.d,
left: !own&&free?x.left:0,max: !own&&free?x.max:0,used:m.used,preview:m.pv,
adOpen:adOpen,ads:own?0:Math.min(MGR_ADS,m.an),need:MGR_ADS,full:has('full')};
}
function mgKey(x){return x.career+'|'+x.season;}
function managerGate(ctx){
var g=manager(ctx),x=mgCtx(ctx);
g.ok=g.owned||(x?g.free||g.adOpen: !g.done);
delete g.used;delete g.preview;
return g;
}



function managerAdUnlock(ctx){
var g=managerGate(ctx),x=mgCtx(ctx),m=st().mg;
if(!x||g.ok||m.an<MGR_ADS)return g;
m.an=0;
m.op.push(mgKey(x));m.op=m.op.slice(-KEEP_KEYS);
changed('manager',true);
return managerGate(ctx);
}
function managerUse(key,ctx){
if(has('manager'))return manager(ctx);
var m=st().mg,x=mgCtx(ctx),k=key?String(key).slice(0,190):null;
if(k&&m.k.indexOf(k)>=0)return manager(ctx);

if(x&& !m.c&&x.season<=1){m.c=x.career;m.s=x.season;}
m.used+=1;
if(k){m.k.push(k);m.k=m.k.slice(-KEEP_KEYS);}
changed('manager');
return manager(ctx);
}
function markPreview(){var m=st().mg;if(!m.pv){m.pv=true;changed('manager');}}


function br(){return bridge||(bridge=realBridge(opts.test?{billWait:opts.billWait}:null));}
function adsAvailable(){try{return!!br().ads.available('tickets');}catch(e){return false;}}





function adPrepare(){
if(has('full'))return false;
try{var A=br().ads;return!!(A&&typeof A.prepare==='function'&&A.prepare());}catch(e){return false;}
}




function adKeep(){
var n=has('full')?1:AD_KEEP;
try{var A=br().ads;return A&&typeof A.keep==='function'&&A.keep(n)?n:0;}catch(e){return 0;}
}
function adCalm(on){
try{var A=br().ads;return!!(A&&typeof A.calm==='function'&&A.calm(!!on));}catch(e){return false;}
}








var REG={},OWN_PL={tickets:1,tickets2:1,games:1,streak:1,challenge:1,double:1,mgrads:1};
function placement(name,o){
name=String(name||'');
if(!/^[a-z][a-z0-9_]{1,19}$/.test(name)||OWN_PL[name]|| !isObj(o)||typeof o.grant!=='function')return false;
REG[name]={ready:typeof o.ready==='function'?o.ready:null,grant:o.grant,linked:typeof o.linked==='function'?o.linked:null};
return true;
}



REG.mgrads={full:true,
ready:function(){return has('manager')?'owned':st().mg.an>=MGR_ADS?'full':null;},
grant:function(){var m=st().mg;m.an=Math.min(MGR_ADS,m.an+1);},
linked:function(){var n=st().mg.an;return n>=1&&n<MGR_ADS;}};
function regOf(pl){
pl=String(pl||'');
var i=pl.indexOf(':'),k=i<0?pl:pl.slice(0,i);
return Object.prototype.hasOwnProperty.call(REG,k)?{k:k,rest:i<0?'':pl.slice(i+1),o:REG[k]}:null;
}
function adReady(placement,ctx){
placement=String(placement||'tickets');
var rg=regOf(placement);

if(has('full')&& !(rg&&rg.o.full===true))return{ok:false,why:'owned'};
if(rg&&rg.o.ready){var w=null;try{w=rg.o.ready(rg.rest,ctx);}catch(e){w='none';}if(w)return{ok:false,why:String(w).slice(0,12)};}
if(placement==='tickets'||placement==='tickets2'){var Tk=tickets();if(Tk.n>=Tk.max)return{ok:false,why:'full'};}

if(placement==='tickets2'&& !dealTier(ctx))return{ok:false,why:'tier'};
if(placement==='games'&&games().n>=GAMES_MAX)return{ok:false,why:'full'};
if(placement.indexOf('double:')===0&&doubled(placement.slice(7)))return{ok:false,why:'done'};
var now=tnow(),last=st().ads.last;


var second=linkedNext(placement,ctx);
if(!second&&last&&now-last<AD_GAP&&now>=last)return{ok:false,why:'gap',ms:AD_GAP-(now-last)};

var state='none';
try{var A=br().ads;state=typeof A.state==='function'?String(A.state(placement)):(A.available(placement)?'ready':'none');}catch(e){state='none';}
if(state==='ready')return{ok:true};
return{ok:false,why:state==='loading'||state==='offline'||state==='neterror'?state:'none'};
}








function linkedNext(placement,ctx){
var s=st(),lk=s.ads.lk||'';
if(placement==='tickets2')return s.tk.dl===1;
if(placement==='streak')return!!(ctx&&ctx.linked===true)&&lk==='streak';
var rg=regOf(placement),on=false;
if(!rg|| !rg.o.linked||lk!==rg.k)return false;
try{on=rg.o.linked(rg.rest,ctx)===true;}catch(e){on=false;}
return on;
}

function linkKey(placement){var pl=String(placement||''),i=pl.indexOf(':');return(i<0?pl:pl.slice(0,i)).slice(0,20);}



function ticketDeals(ctx){
if(has('full'))return[];
var out=[{id:'tickets',ads:1,gives:AD_TICKETS,next:AD_TICKETS}];
if(!dealTier(ctx))return out;
var dl=st().tk.dl===1;
out.push({id:'tickets2',ads:2,gives:MAX,step:dl?2:1,next:dl?DEAL_SECOND:AD_TICKETS});
return out;
}

function dealTier(ctx){
var d=ctx&&(ctx.difficulty||(ctx.p&&ctx.p.difficulty));
return d!=='rookie';
}

function grantAd(placement,nonce){
var s=st();
if(s.ads.done.indexOf(nonce)>=0)return false;
s.ads.done.push(nonce);s.ads.done=s.ads.done.slice(-KEEP_NONCES);
s.ads.last=tnow();s.ads.lk=linkKey(placement);


if(placement==='tickets'||placement==='tickets2'){
settle(s.ads.last);
var give=placement==='tickets2'&&s.tk.dl===1?DEAL_SECOND:AD_TICKETS;
if(placement==='tickets2')s.tk.dl=s.tk.dl===1?0:1;

var capA=handNow();
s.tk.n=Math.max(s.tk.n,Math.min(capA,s.tk.n+give));
if(s.tk.n>=capA){s.tk.refillAt=0;s.tk.dl=0;}
}
else if(placement.indexOf('challenge:')===0){var id=chId(placement.slice(10));if(id)s.chTok[id]=Math.min(9,(s.chTok[id]||0)+1);}

else if(placement==='games'){gSettle(s.ads.last);s.pn.n=Math.min(GAMES_MAX,s.pn.n+GAMES_AD);if(s.pn.n>=GAMES_MAX)s.pn.refillAt=0;}
else if(placement.indexOf('double:')===0){var dk=placement.slice(7,87);if(dk&&s.dbl.indexOf(dk)<0){s.dbl.push(dk);s.dbl=s.dbl.slice(-KEEP_DOUBLES);}}

var rg=regOf(placement);
if(rg){try{rg.o.grant(rg.rest,nonce);}catch(e){}changed(rg.k,true);return true;}

changed(placement==='tickets'||placement==='tickets2'?'tickets':placement==='streak'?'streak':placement==='games'?'games':placement.indexOf('double:')===0?'double':'challenge',true);
return true;
}



var inflight={},INFLIGHT_MS=10*60*1000;
function adBusy(now){
for(var k in inflight)if(Object.prototype.hasOwnProperty.call(inflight,k)){var a=inflight[k];if(now>=a&&now-a<INFLIGHT_MS)return true;delete inflight[k];}
return false;
}
function placementOk(pl){
return typeof pl==='string'&&pl.length<=100&&(pl==='tickets'||pl==='tickets2'||pl==='games'||pl==='streak'|| /^(challenge|double):[A-Za-z0-9_.:+-]{1,90}$/.test(pl)||
(!!regOf(pl)&& /^[a-z][a-z0-9_]{1,19}(:[A-Za-z0-9_.:+-]{1,70})?$/.test(pl)));
}



function ackSaved(nonce){
var A=null;
try{A=br().ads;}catch(e){A=null;}
if(!A||typeof A.ack!=='function')return;
var go=function(){try{A.ack(nonce);}catch(e){}};
var Sv=saves(),m=null,p=null;
if(Sv&&typeof Sv.mode==='function'){try{m=Sv.mode();}catch(e){m=null;}}
if(m==='pending')return;
if(Sv&&typeof Sv.flush==='function'){try{p=Sv.flush();}catch(e){p=null;}}
if(p&&typeof p.then==='function')p.then(function(r){if(!isObj(r)||r.ok!==false)go();},function(){});
else go();
}


function lateGrant(placement,nonce,how){
var g=grantAd(placement,nonce);
if(g){emit('ads');emit('ad_late',{placement:placement,how:how});}
ackSaved(nonce);
return g;
}
function drainRewards(){
var list=[],n=0;
try{var A=br().ads;list=A&&typeof A.pending==='function'?A.pending():[];}catch(e){list=[];}
if(!Array.isArray(list)|| !list.length)return 0;
list.slice(0,16).forEach(function(e){
if(!isObj(e)||typeof e.nonce!=='string'|| !/^[A-Za-z0-9_-]{1,64}$/.test(e.nonce)|| !placementOk(e.placement))return;
if(Object.prototype.hasOwnProperty.call(inflight,e.nonce))return;
if(lateGrant(e.placement,e.nonce,'queued'))n++;
});
return n;
}
function watchAd(placement,ctx){
placement=String(placement||'tickets');

if(placement==='tickets'||placement==='tickets2')adopt(ctx);
var Pr=P(),t0=num(clock(),0);

if(adBusy(t0))return Pr.resolve({rewarded:false,granted:false,why:'busy'});
var ready=adReady(placement,ctx);
if(!ready.ok)return Pr.resolve({rewarded:false,granted:false,why:ready.why});
var nonce='ad'+clock().toString(36)+Math.floor(Math.random()*1e9).toString(36);
var late=function(v){if(isObj(v)&&v.rewarded===true&&(!v.nonce||v.nonce===nonce))lateGrant(placement,nonce,'late');};
var end=function(){delete inflight[nonce];};
var p;
inflight[nonce]=t0;
try{p=br().ads.showRewarded(placement,nonce,late);}catch(e){p=null;}
if(!p||typeof p.then!=='function'){end();return Pr.resolve({rewarded:false,granted:false,why:'failed'});}
return p.then(function(v){
end();
if(isObj(v)&&v.rewarded===true){var g=grantAd(placement,nonce);ackSaved(nonce);return{rewarded:true,granted:g};}
var why=(v&&v.error)||'skipped';


if(why==='skipped'||why==='timeout'){st().ads.last=tnow();st().ads.lk=linkKey(placement);persist();}
return{rewarded:false,granted:false,why:why};
},function(){end();return{rewarded:false,granted:false,why:'failed'};});
}









function coinsApi(){var C=opts.coins!==undefined?opts.coins:TC.Coins;return C&&typeof C.spend==='function'?C:null;}
function skipReady(placement,ctx){
placement=String(placement||'tickets');
var out=function(why){return{ok:false,why:why,price:SKIP_COINS};};
if(has('full'))return out('owned');
if(!placementOk(placement)|| /^coins2x$/.test(linkKey(placement)))return out('never');
if(adBusy(num(clock(),0)))return out('busy');
var r=adReady(placement,ctx);
if(!r.ok)return out(r.why||'none');
var C=coinsApi();
if(!C||(typeof C.on==='function'&& !C.on()))return out('off');
if(typeof C.ready==='function'&& !C.ready())return out('loading');
if(!(C.balance()>=SKIP_COINS))return out('short');
return{ok:true,price:SKIP_COINS};
}


function skipAd(placement,ctx){
placement=String(placement||'tickets');
if(placement==='tickets'||placement==='tickets2')adopt(ctx);
var Pr=P(),r=skipReady(placement,ctx);
if(!r.ok)return Pr.resolve({rewarded:false,granted:false,why:r.why});
var sp=null;
try{sp=coinsApi().spend('adskip',SKIP_COINS);}catch(e){sp=null;}
if(!sp|| !sp.ok)return Pr.resolve({rewarded:false,granted:false,why:(sp&&sp.why)||'short'});
var nonce='cs'+clock().toString(36)+Math.floor(Math.random()*1e9).toString(36);
var g=grantAd(placement,nonce);
emit('ad_skip',{placement:placement,coins:SKIP_COINS});
try{var Ev=TC.Events;if(Ev&&typeof Ev.emit==='function')Ev.emit('ads:skip',{placement:linkKey(placement),coins:SKIP_COINS,kind:'rewarded'});}catch(eE){}
return Pr.resolve({rewarded:true,granted:g,coins:SKIP_COINS});
}


function productBy(kindOrId){for(var i=0;i<PRODUCTS.length;i++)if(PRODUCTS[i].kind===kindOrId||PRODUCTS[i].id===kindOrId)return PRODUCTS[i];return null;}
function offered(pr){
if(pr.kind==='full')return!has('full');
if(pr.kind==='manager')return!has('manager')&& !has('full');
if(pr.kind==='bundle')return!has('full')&& !has('manager');
if(pr.kind==='upgrade')return has('full')&& !has('manager');
return false;
}
function products(){
var px=st().px;
return PRODUCTS.map(function(pr){
return{kind:pr.kind,id:pr.id,title:pr.title,gives:pr.gives.slice(),lines:pr.lines.slice(),fallback:pr.fallback,
price:px[pr.id]||pr.fallback,local: !!px[pr.id],owned:pr.gives.every(has),offered:offered(pr)};
});
}
var ORDER={tickets:['full','bundle'],challenge:['full','bundle'],manager:['manager','upgrade','bundle'],shop:['full','manager','upgrade','bundle']};
function offerFor(kind){
var all=products(),out=[];
(ORDER[kind]||ORDER.shop).forEach(function(k){all.forEach(function(p){if(p.kind===k&&p.offered)out.push(p);});});
return out;
}
function billingAvailable(){try{return!!br().billing.available();}catch(e){return false;}}


function billingState(){
try{var B=br().billing;if(typeof B.state==='function')return String(B.state());return B.available()?'ready':'web';}catch(e){return'web';}
}

function privacyRequired(){try{var Pv=br().privacy;return!!(Pv&&Pv.required());}catch(e){return false;}}
function showPrivacy(){
var Pr=P();
try{
var Pv=br().privacy;
if(!Pv)return Pr.resolve({ok:false,error:'unavailable'});
return Pv.show().then(function(v){emit('ads');return isObj(v)&&v.ok===true?{ok:true}:{ok:false,error:(v&&v.error)||'failed'};},
function(){return{ok:false,error:'failed'};});
}catch(e){return Pr.resolve({ok:false,error:'failed'});}
}
function refreshPrices(){
var Pr=P();
if(!billingAvailable())return Pr.resolve(false);
return br().billing.query(PRODUCTS.map(function(p){return p.id;})).then(function(list){
var px=st().px,any=false;
(Array.isArray(list)?list:[]).forEach(function(x){if(isObj(x)&&productBy(x.id)&&typeof x.price==='string'&&x.price&&x.price.length<32&&px[x.id]!==x.price){px[x.id]=x.price;any=true;}});
S.pxAt=clock();
if(any)changed('prices');else persist();
return any;
},function(){return false;});
}


var buying=0;

function newly(before){return['full','manager'].filter(function(k){return!before[k]&&has(k);});}
function owns(){return{full:has('full'),manager:has('manager')};}
function tellLanded(kinds){
if(!kinds.length)return;
emit('landed',{kinds:kinds.slice()});
var U=TC.StoreUI;
if(U&&typeof U.landed==='function'){try{U.landed(kinds);}catch(e){}}
}
function buy(kindOrId){
var Pr=P(),pr=productBy(kindOrId);
if(!pr)return Pr.resolve({ok:false,error:'failed'});
if(pr.gives.every(has))return Pr.resolve({ok:false,error:'owned'});
if(tampered())return Pr.resolve({ok:false,error:'tampered'});
if(!billingAvailable())return Pr.resolve({ok:false,error:'unavailable'});
var paid=function(v){return isObj(v)&&v.ok===true&&(!v.id||v.id===pr.id);};



var late=function(v){
if(!paid(v)){var le=isObj(v)&&typeof v.error==='string'?v.error:'failed';emit('buy_late',{kind:pr.kind,error:BUY_ERRORS[le]?le:'failed'});return;}
var before=owns();grant(pr.gives,'play');tellLanded(newly(before));
};
buying+=1;
var end=function(){buying=Math.max(0,buying-1);};
return br().billing.purchase(pr.id,late).then(function(v){
end();

if(paid(v)){grant(pr.gives,'play');return{ok:true,kind:pr.kind,already:v.owned===true};}
var e=isObj(v)&&typeof v.error==='string'?v.error:'failed';

if(e==='timeout'&&pr.gives.every(has))return{ok:true,kind:pr.kind,already:false};
return{ok:false,error:BUY_ERRORS[e]?e:'failed'};
},function(){end();return{ok:false,error:'failed'};});
}



function resync(){
var list=playOwned();
if(!list)return[];
var before=owns();
settleEnt(list,true);
if(list.indexOf(PREREG_ID)>=0)emit('prereg');
var got=newly(before);
if(!buying)tellLanded(got);
return got;
}



function bundleSaving(){
var by={};
products().forEach(function(p){by[p.kind]=p;});
var b=by.bundle,f=by.full,u=by.upgrade;
if(!b|| !f|| !u|| !b.offered||b.local!==f.local||b.local!==u.local)return null;
var mb=money(b.price),mf=money(f.price),mu=money(u.price);
if(!mb|| !mf|| !mu||mb.cur!==mf.cur||mb.cur!==mu.cur)return null;
var dec=Math.max(mb.dec,mf.dec,mu.dec),sc=Math.pow(10,dec);
var save=Math.round(mf.v*sc)+Math.round(mu.v*sc)-Math.round(mb.v*sc);
if(!(save>0))return null;
return{amount:save/sc,text:moneyText(mb,save/sc,dec,mf.dsep||mu.dsep)};
}

function preReg(){
var l=playOwned();
return!!l&&l.indexOf(PREREG_ID)>=0;
}
function restore(){
var Pr=P();
if(tampered()){settleEnt([],true);return Pr.resolve({ok:false,error:'tampered',restored:[]});}
if(!billingAvailable())return Pr.resolve({ok:false,error:'unavailable',restored:[]});
return br().billing.restore().then(function(v){
if(!isObj(v)||v.ok!==true){var e=isObj(v)&&typeof v.error==='string'?v.error:'failed';return{ok:false,error:e==='offline'||e==='unavailable'?e:'failed',restored:[]};}


var before={full:has('full'),manager:has('manager')},got=[],lost=[];
settleEnt(strList(v.owned,20),true);
if(strList(v.owned,20).indexOf(PREREG_ID)>=0)emit('prereg');
['full','manager'].forEach(function(k){if(!before[k]&&has(k))got.push(k);else if(before[k]&& !has(k))lost.push(k);});
return{ok:true,restored:got,revoked:lost};
},function(){return{ok:false,error:'failed',restored:[]};});
}

var api={
MAX:MAX,GENTLE_MAX:GENTLE_MAX,REFILL_MS:REFILL_MS,WALL_GRACE:wallGrace,CH_WAIT:CH_WAIT,OPENING_CAP:OPENING_CAP,MGR_STARTER:MGR_STARTER,AD_GAP:AD_GAP,AD_TICKETS:AD_TICKETS,DEAL_SECOND:DEAL_SECOND,GAMES_MAX:GAMES_MAX,GAMES_REFILL:GAMES_REFILL,GAMES_AD:GAMES_AD,
PRODUCTS:PRODUCTS,RELEASE:RELEASE,AD_WAIT_MS:AD_WAIT,AD_RESUME_MS:AD_RESUME,
has:has,
entitlements:function(){var e=st().ent;return{full:has('full'),manager:has('manager'),founders:e.founders,src:assign({},e.src)};},
tickets:function(now,ctx){return tickets(now,ctx);},

handFor:function(ctx){return handFor(ctx)||handNow();},
careerGate:function(ctx){return careerGate(ctx,false);},
careerStart:function(ctx){return careerGate(ctx,true);},
ticketUsed:ticketUsed,
refundTicket:refundTicket,
firstTicket:firstTicket,
giveTickets:giveTickets,
wallGift:wallGift,takeWallGift:takeWallGift,
onTheHouse:onTheHouse,
opening:opening,
challengeGate:function(id){return challengeGate(id,false);},
challengeStart:function(id){return challengeGate(id,true);},
games:function(now){return games(now);},
gameGate:function(o){return gameGate(o,false);},
gameStart:function(o){return gameGate(o,true);},
doubled:doubled,
manager:manager,managerGate:managerGate,managerUse:managerUse,markPreview:markPreview,managerAdUnlock:managerAdUnlock,MGR_ADS:MGR_ADS,
adReady:adReady,adPrepare:adPrepare,adKeep:adKeep,AD_KEEP:AD_KEEP,adCalm:adCalm,watchAd:watchAd,skipReady:skipReady,skipAd:skipAd,SKIP_COINS:SKIP_COINS,adsAvailable:adsAvailable,ticketDeals:ticketDeals,drainRewards:drainRewards,

placement:placement,

adAgoMs:function(){var last=st().ads.last;if(!last)return Infinity;var d=tnow()-last;return d>=0?d:0;},
products:products,offerFor:offerFor,refreshPrices:refreshPrices,buy:buy,restore:restore,billingAvailable:billingAvailable,
resync:resync,bundleSaving:bundleSaving,preReg:preReg,PREREG_ID:PREREG_ID,
billingState:billingState,privacyRequired:privacyRequired,showPrivacy:showPrivacy,
integrity:integrity,


ownKnown:function(){return!tampered()&&Array.isArray(playOwned());},


time:function(){var had= !!st().ck,t=tnow();if(!had)persist();return t;},

openStore:function(){try{var B=br();return!!(B&&typeof B.openStore==='function'&&B.openStore());}catch(e){return false;}},
bridgeKind:function(){return br().kind;},

refresh:function(what,extra){emit(String(what||'refresh').slice(0,20),extra);},
on:function(fn){if(typeof fn!=='function')return function(){};listeners.push(fn);return function(){var i=listeners.indexOf(fn);if(i>=0)listeners.splice(i,1);};},
reload:function(){load();if((owed.main||owed.ent)&&settled(false)){var o=owed;owed={main:false,ent:false};if(o.main)persist();if(o.ent)persistEnt();}emit('reload');return api;},

_setBridge:function(b){if(RELEASE&& !opts.test)return false;bridge=b;return true;},
_grant:function(kinds,src){if(RELEASE&& !opts.test)return false;return grant(kinds,src||'qa');},
_state:function(){return JSON.parse(JSON.stringify(st()));},


_setDeal:function(v){if(RELEASE&& !opts.test)return false;st().tk.dl=v===1?1:0;changed('tickets');return true;},

_setHand:function(c){if(RELEASE&& !opts.test)return false;st().tk.c=c===GENTLE_MAX?GENTLE_MAX:c===MAX?MAX:0;changed('tickets');return true;},
_setTickets:function(n,refillInMs,spare){if(RELEASE&& !opts.test)return false;var t=st().tk;t.sp=int(spare,0,0,MAX);t.n=int(n,handNow(),0,MAX);t.refillAt=t.n>=handNow()?0:tnow()+Math.max(0,num(refillInMs,REFILL_MS));changed('tickets');return true;},

_setGames:function(n,refillInMs){if(RELEASE&& !opts.test)return false;var g=st().pn;g.n=int(n,GAMES_MAX,0,GAMES_MAX);g.refillAt=g.n>=GAMES_MAX?0:g.n>0&&refillInMs===undefined?0:tnow()+Math.max(0,num(refillInMs,GAMES_REFILL));g.u=g.u||g.n<GAMES_MAX;changed('games');return true;},
_chWait:function(id,msLeft){if(RELEASE&& !opts.test)return false;id=chId(id);var x=st();x.ch[id]=1;x.chAt[id]=tnow()+Math.max(0,num(msLeft,0));changed('challenge');return true;},


_setHouse:function(n){if(RELEASE&& !opts.test)return false;var o=st().oh;o.n=int(n,0,0,9);o.c='';o.m=0;changed('tickets');return true;},
_preReg:function(){if(RELEASE&& !opts.test)return false;emit('prereg');return true;},
_reset:function(){if(RELEASE&& !opts.test)return false;S=fresh();seq=0;changed('ent');return true;}
};
load();
return api;
}


var Store=create({});
Store.create=create;
Store.mockBridge=mockBridge;
TC.Store=Store;
TC.Entitlements={has:function(k){return Store.has(k);}};
var N=TC.Native=TC.Native||{};
N._cb=nativeCb;



var pushT=0;
N._push=function(kind,json){
kind=String(kind||'');
if(kind==='owned'){
if(!pushT)pushT=setTimeout(function(){
pushT=0;
Store.restore().then(function(r){
var U=TC.StoreUI;
if(r&&r.ok&&r.restored.length&&U&&typeof U.landed==='function'){try{U.landed(r.restored);}catch(e){}}
},function(){});
},250);
return true;
}
if(kind==='ads'||kind==='consent'){Store.refresh('ads');Store.drainRewards();return true;}

if(kind==='ads_fail'){
var f=typeof json==='string'?parse(json):json;
f=isObj(f)?f:{};

Store.refresh('ad_load_fail',{why: /^[a-z_]{1,12}$/.test(String(f.why))?String(f.why):'error',code:int(f.code,0,-99,999),tries:int(f.tries,0,0,99),
checked:f.checked===1||f.checked===0?f.checked: -1});
return true;
}
return false;
};
if(!N.ads|| !N.billing){
var rb=realBridge();
if(!N.ads)N.ads=rb.ads;
if(!N.billing)N.billing=rb.billing;
}

(function(){
var Pm=TC.Params||{};
if(RELEASE||Pm.storeMock===undefined||TC.DEBUG!==true)return;
Store._setBridge(mockBridge({fill:Pm.storeMock!=='nofill',reward:Pm.storeMock!=='skip',prices:{tonk_full_game:'R 109,99',tonk_manager_career:'R 149,99',tonk_bundle:'R 199,99',tonk_manager_upgrade:'R 89,99'},
ad:function(placement){var U=TC.StoreUI;return U&&typeof U.mockAd==='function'?U.mockAd(placement):root.Promise.resolve({rewarded:true});}}));
})();

(function(){
var Sv=TC.Saves;
if(!Sv||typeof Sv.ready!=='function')return;
try{var p=Sv.ready();if(p&&typeof p.then==='function')p.then(function(){Store.reload();Store.adKeep();Store.drainRewards();},function(){Store.adKeep();Store.drainRewards();});}catch(e){}
})();

if(!TC.Saves||typeof TC.Saves.ready!=='function')setTimeout(function(){Store.adKeep();Store.drainRewards();},0);


Store.calmWatch=calmWatch;
(function(){
if(!nHas('adsCalm')||typeof setInterval!=='function')return;
var calm=function(){
var G=TC.Game,d=root.document;
if(!G||typeof G.inMatch!=='function'||typeof G.getState!=='function'||(d&&d.hidden))return false;
return G.getState()!=='boot'&& !G.inMatch();
};


var tick=calmWatch(calm,function(on){
var heard=Store.adCalm(on);
if(on&&heard){

try{var D=TC.Drinks,PA=TC.PostAd;if(!(D&&typeof D.calm==='function'&&D.calm())&&PA&&typeof PA.calm==='function')PA.calm();}catch(e){}
}
return heard;
},Date.now());
setInterval(function(){tick(Date.now());},CALM_MS);
})();


(function(){
var d=root.document;
if(!d||typeof d.addEventListener!=='function'|| !Store.billingAvailable())return;
d.addEventListener('visibilitychange',function(){if(!d.hidden){try{Store.resync();}catch(e){}}});
})();

(function(){
if(!Store.billingAvailable())return;
setTimeout(function(){Store.restore().then(function(){return Store.refreshPrices();},function(){});},4000);
})();
})(typeof window!=='undefined'?window:globalThis);
