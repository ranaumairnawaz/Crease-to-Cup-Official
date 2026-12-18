










































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var KEY='tonk.notify.v1',DAY_MS=86400000,HOUR=3600000;
var QUIET_FROM=21,QUIET_TO=9,STREAK_HOUR=19,MORNING_HOUR=10;
var IDS={tickets:7101,reward:7102,streak:7103,final:7104,match:7105};


var RANK={final:4,streak:3,match:2.5,tickets:2,reward:1};


var ROUTE={tickets:'pro',reward:'pro',final:'pro',streak:'missions',match:'match'};

var MATCH_WORDS={pro:'Your Pro Career match is paused. It picks up from the next ball.',
quick:'Your Play Now match is paused. It picks up from the next ball.',
pnp:'Your Pass & Play match is paused. It picks up at the start of the next over.'};



var ASK_MAX=3,ASK_GAP=3*DAY_MS,ASK_MATCHES=2;
var MOMENTS={streak:1,refill:1,tickets:1,settings:1};

function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function num(v,d){v=Number(v);return isFinite(v)?v:d;}
function parse(s){if(typeof s!=='string'|| !s)return null;try{return JSON.parse(s);}catch(e){return null;}}





function adapt(N){
if(!N||typeof N.scheduleNotification==='function')return N||null;
var n=N.notify;
if(!n|| !n.available||typeof n.schedule!=='function')return null;
return{
scheduleNotification:function(id,at,t,b,route){return n.schedule(id,at,t,b,route);},
cancelNotification:function(id){return typeof n.cancel==='function'?n.cancel(id):false;},
notificationsEnabled:function(){return typeof n.enabled==='function'?n.enabled()===true:false;},
notificationsState:function(){return typeof n.state==='function'?n.state():'';},
openNotificationSettings:function(){return typeof n.openSettings==='function'?n.openSettings()===true:false;},
requestNotificationPermission:typeof n.requestPermission==='function'?function(){
var r=n.requestPermission();
return r&&typeof r.then==='function'?r.then(function(v){return!!(v&&v.granted);}):r;
}:undefined
};
}

function create(opts){
opts=opts||{};
var clock=typeof opts.now==='function'?opts.now:function(){return Date.now();};
var S=null;

function saves(){var Sv=opts.saves!==undefined?opts.saves:TC.Saves;return Sv&&typeof Sv.getItem==='function'?Sv:null;}
function native(){return adapt(opts.native!==undefined?opts.native:TC.Native||null);}
function nfn(name){var N=native();return N&&typeof N[name]==='function'?N:null;}
function tzOff(ms){return typeof opts.tzMin==='number'?opts.tzMin:new Date(ms).getTimezoneOffset();}

function local(ms){return new Date(ms-tzOff(ms)*60000);}
function dayOf(ms){return Math.floor((ms-tzOff(ms)*60000)/DAY_MS);}

function at(day,h){var guess=day*DAY_MS+h*HOUR;return guess+tzOff(guess)*60000;}



function fresh(){return{v:1,on:true,asked:false,perm:'',sched:[],ask:{n:0,last:0,m:{}}};}
function load(){
var Sv=saves(),d=null;
try{d=parse(Sv?Sv.getItem(KEY):null);}catch(e){d=null;}
var n=fresh();
if(isObj(d)){
n.on=d.on!==false;n.asked=d.asked===true;n.perm=d.perm==='granted'||d.perm==='denied'?d.perm:'';
if(isObj(d.ask)){
n.ask.n=Math.max(0,Math.floor(num(d.ask.n,0)));n.ask.last=Math.max(0,num(d.ask.last,0));
if(isObj(d.ask.m))Object.keys(d.ask.m).forEach(function(k){if(MOMENTS[k]&&typeof d.ask.m[k]==='string')n.ask.m[k]=d.ask.m[k].slice(0,12);});
}
if(Array.isArray(d.sched))n.sched=d.sched.filter(function(x){return isObj(x)&&isFinite(x.at)&&typeof x.type==='string';}).slice(-8)
.map(function(x){return{type:x.type.slice(0,12),at:num(x.at,0),day:Math.floor(num(x.day,0))};});
}
S=n;
return S;
}
function st(){return S||load();}
function save(){try{var Sv=saves();if(Sv)Sv.setItem(KEY,JSON.stringify(st()));}catch(e){}}



function quiet(ms){var h=local(ms).getUTCHours();return h>=QUIET_FROM||h<QUIET_TO;}

function shift(ms){
if(!quiet(ms))return ms;
var d=dayOf(ms),h=local(ms).getUTCHours();
return at(h>=QUIET_FROM?d+1:d,QUIET_TO);
}


function plan(ctx){
ctx=ctx||{};
var now=num(ctx.now,clock()),today=dayOf(now),c=[];


var mk=ctx.match&&MATCH_WORDS[ctx.match.kind]?ctx.match.kind:'';
if(mk)c.push({type:'match',at:at(today+1,MORNING_HOUR),title:'Your match is waiting',body:MATCH_WORDS[mk],route:'match:'+mk});
if(ctx.career===false)return pick(c,now);




if(!ctx.unlimited&&ctx.tickets&&ctx.tickets.n<=0&&num(ctx.tickets.refillAt,0)>now){

c.push({type:'tickets',at:Math.max(num(ctx.tickets.refillAt,0),num(ctx.tickets.fullAt,0)),title:'Your tickets are back',body:'Your '+(num(ctx.tickets.max,3)===2?'two':'three')+' match tickets are ready. Your next match is waiting.'});
}

var sn=ctx.streak?num(ctx.streak.n,0):0;
if(sn>0&& !(ctx.streak&&ctx.streak.doneToday)){
var t19=at(today,STREAK_HOUR);
if(t19<now+10*60000)t19=now+30*60000;


var noTicket= !ctx.unlimited&& !ctx.school&&ctx.tickets&&ctx.tickets.n<=0&&num(ctx.tickets.refillAt,0)>t19;
if(!noTicket)c.push({type:'streak',at:t19,title:'Streak ends tonight',
body:(sn===1?'Your streak':'Your '+sn+'-day streak')+' ends at midnight. Finish today\'s three missions to keep it.'});
}

if(ctx.final){
c.push({type:'final',at:at(today+1,MORNING_HOUR),title:'Your final is waiting',body:'The '+String(ctx.final.name||'next').slice(0,40)+' final is your next match. Come and play it.'});
}



c.push({type:'reward',at:at(today+1,MORNING_HOUR),title:'Three new missions',body:'Finish all three today for a streak day.'});

var slot=Math.floor(num(ctx.slot,0));
c.forEach(function(x){if(!x.route)x.route=ROUTE[x.type]+(slot>0?':'+slot:'');});
return pick(c,now);
}


function pick(c,now){
var fired={};
st().sched.forEach(function(x){if(x.at<=now)fired[x.day]=true;});
var best={};
c.forEach(function(x){

if(x.type==='streak'){if(quiet(x.at))return;}
else x.at=shift(x.at);
if(x.at<=now)return;
x.day=dayOf(x.at);x.id=IDS[x.type];
if(fired[x.day])return;
var b=best[x.day];
if(!b||RANK[x.type]>RANK[b.type]||(RANK[x.type]===RANK[b.type]&&x.at<b.at))best[x.day]=x;
});
return Object.keys(best).map(function(k){return best[k];}).sort(function(a,b){return a.at-b.at;});
}
function supported(){return!!nfn('scheduleNotification');}
function cancelAll(){
var N=nfn('cancelNotification');
if(!N)return;
Object.keys(IDS).forEach(function(k){try{N.cancelNotification(IDS[k]);}catch(e){}});
}

function sync(ctx){
var s=st(),out=[],N=nfn('scheduleNotification');
cancelAll();

var now=num(ctx&&ctx.now,clock()),keep=s.sched.filter(function(x){return x.at<=now&&x.at>now-3*DAY_MS;});


if(N&&s.perm==='denied'&&typeof N.notificationsEnabled==='function'){try{if(N.notificationsEnabled()===true)s.perm='granted';}catch(eE){}}
if(!N|| !s.on||s.perm==='denied'){s.sched=keep;save();return[];}
var list=plan(ctx);
list.forEach(function(x){
try{N.scheduleNotification(x.id,x.at,x.title,x.body,x.route||'');out.push(x);keep.push({type:x.type,at:x.at,day:x.day});}catch(e){}
});
s.sched=keep.slice(-8);
save();
return out;
}



function waiting(){
var Sv=saves(),rec=null;
try{rec=parse(Sv?Sv.getItem('tonk.resume.v1'):null);}catch(e){rec=null;}
if(isObj(rec)&&rec.v===1&&(rec.mode==='pro'||rec.mode==='quick'))return{kind:rec.mode};
var MD=opts.modes!==undefined?opts.modes:TC.Modes;
try{if(MD&&typeof MD.pnpSaved==='function'&&MD.pnpSaved())return{kind:'pnp'};}catch(e2){}
return null;
}
function proSlot(){
var Pr=opts.pro!==undefined?opts.pro:TC.Pro;
try{return Pr&&typeof Pr.slot==='function'?Math.floor(num(Pr.slot(),0)):0;}catch(e){return 0;}
}
function refresh(p){
var D=opts.daily!==undefined?opts.daily:TC.Daily;
if(!D||typeof D.notifyContext!=='function')return[];
var ctx=null;
try{ctx=D.notifyContext(p,clock());}catch(e){ctx=null;}
if(ctx){ctx.slot=proSlot();ctx.match=waiting();}
return ctx?sync(ctx):[];
}
function enabled(){return st().on;}
function setEnabled(on,ctx){
var s=st();
s.on= !!on;
save();
if(!s.on)cancelAll();else if(ctx)sync(ctx);
return s.on;
}

function decline(){var s=st();s.asked=true;s.on=false;save();cancelAll();}


function blocked(){
var N=nfn('scheduleNotification');
if(!N)return false;
var stt='';
try{stt=typeof N.notificationsState==='function'?N.notificationsState():'';}catch(e){stt='';}
if(stt==='blocked')return true;
if(stt==='on')return false;
var denied=st().perm==='denied';
if(stt==='ask')return denied;
try{return typeof N.notificationsEnabled==='function'&&N.notificationsEnabled()===false&&denied;}catch(e2){return false;}
}

function openSettings(){
var N=nfn('scheduleNotification');
try{return!!(N&&typeof N.openNotificationSettings==='function'&&N.openNotificationSettings());}catch(e){return false;}
}
function canAsk(){var s=st();return supported()&& !!nfn('requestNotificationPermission')&&s.on&& !s.asked&&s.perm!=='denied';}



function needsAsk(){
if(!canAsk())return false;
var N=nfn('scheduleNotification'),stt='';
try{stt=typeof N.notificationsState==='function'?N.notificationsState():'';}catch(e){stt='';}
return stt!=='on'&&stt!=='blocked';
}


function softAsk(moment,o){
o=o||{};
var s=st(),a=s.ask,now=clock();
if(!MOMENTS[moment]||moment==='settings'|| !needsAsk())return false;
if(a.m[moment]||a.n>=ASK_MAX||(a.last>0&&now-a.last<ASK_GAP))return false;
if(o.inMatch||num(o.matches,0)<ASK_MATCHES)return false;
return true;
}

function softShown(moment){
var s=st();
if(!MOMENTS[moment])return;
s.ask.n++;s.ask.last=clock();s.ask.m[moment]='shown';save();
}


function noteAsk(moment,answer){
var s=st();
if(!MOMENTS[moment])return;
s.ask.m[moment]=String(answer||'none').slice(0,12);save();
}


function ask(moment){
var res=askNow();

if(moment&&MOMENTS[moment])res.then(function(v){api.noteAsk(moment,v);},function(){});
return res;
}
function askNow(){
var Pr=root.Promise,s=st(),N=nfn('requestNotificationPermission');
if(!s.on)return Pr.resolve('off');
if(!N|| !supported())return Pr.resolve('unsupported');
s.asked=true;save();
var r=null;
try{r=N.requestNotificationPermission();}catch(e){r=false;}
var done=function(v){
var ok=v===true||v==='granted'||v===1;
s.perm=ok?'granted':'denied';save();
return ok?'granted':'denied';
};
if(r&&typeof r.then==='function')return r.then(done,function(){return done(false);});

return Pr.resolve(r===undefined||r===null?'asked':done(r));
}
var api={
QUIET_FROM:QUIET_FROM,QUIET_TO:QUIET_TO,STREAK_HOUR:STREAK_HOUR,MORNING_HOUR:MORNING_HOUR,IDS:IDS,
supported:supported,enabled:enabled,setEnabled:setEnabled,canAsk:canAsk,blocked:blocked,openSettings:openSettings,ask:ask,decline:decline,plan:plan,sync:sync,refresh:refresh,quiet:quiet,shift:shift,dayOf:dayOf,
ROUTE:ROUTE,ASK_MAX:ASK_MAX,ASK_GAP:ASK_GAP,ASK_MATCHES:ASK_MATCHES,
needsAsk:needsAsk,softAsk:softAsk,softShown:softShown,softSeen:function(m){return!!(MOMENTS[m]&&st().ask.m[m]);},noteAsk:noteAsk,waiting:waiting,

routeOf:function(type){return ROUTE[type]||'';},

noteRoute:function(route,landed){return{route:String(route||''),landed:String(landed||'')};},



opened:function(){if(supported())cancelAll();},
permission:function(){return st().perm;},
_state:function(){return JSON.parse(JSON.stringify(st()));},
_reset:function(){S=fresh();save();}
};
return api;
}

var Nf=create({});
Nf.create=create;
TC.Notify=Nf;
})(typeof window!=='undefined'?window:globalThis);
