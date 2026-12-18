




















































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var KEY='tonk.review.v1';
var RUN_KEY='tonk.review.run.v1';


function rc(key,d){var R=TC.Remote;return R&&typeof R.get==='function'?R.get(key,d):d;}
var ENABLED=rc('review_on',true)!==false;
var DAY=86400000;
var RULE={
minAgeDays:rc('review_min_age_days',3),minDays:rc('review_min_days',3),minMatches:rc('review_min_matches',8),
fallbackAgeDays:10,fallbackMatches:15,
gapDays:rc('review_gap_days',30),yearCap:rc('review_year_cap',3),yearDays:365,
adMs:10*60000,wallMs:30*60000,tapMs:1500,backMs:10000,sessionMs:60000,
holdMs:30*60000,answerMs:120000,capLinkMs:5*60000
};
var TRIGGERS=['hundred','five_for','cap','trophy','last_ball','win_fallback'];

var CALM={title:1,pro_hub:1,mgr_hub:1,qp_hub:1,qp_cup_hub:1};

var OTHER_ASK={share:1,notify_permission:1,store_card_view:1,shop_view:1,purchase_start:1};
var AD_SEEN={ad_offer_view:1,ad_start:1,ad_result:1,ad_reward_late:1,drinks_break:1,drinks_ad:1,postmatch_ad_card:1,postmatch_ad:1,ad_skip_coins:1};
var WALL={ticket_out:1,ticket_wall_view:1};


var CLOCK=null;
function now(){return CLOCK?CLOCK():Date.now();}
function isObj(v){return!!v&&typeof v==='object';}
function num(v,d){v=Number(v);return isFinite(v)?v:d;}
function fn(o,k){return!!o&&typeof o[k]==='function';}
function safe(f,d){try{var v=f();return v===undefined?d:v;}catch(e){return d;}}
function id(v){return String(v===null||v===undefined?'':v).toLowerCase().replace(/[^a-z0-9_]+/g,'_').replace(/^_+|_+$/g,'').slice(0,30);}
function pad(n){return n<10?'0'+n:String(n);}

function dayKey(t){var d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}


function store(){var S=TC.Saves;if(S&&fn(S,'getItem')&&fn(S,'setItem'))return S;try{return root.localStorage||null;}catch(e){return null;}}
function lsGet(k){try{var L=root.localStorage;return L?L.getItem(k):null;}catch(e){return null;}}
function lsSet(k,v){try{var L=root.localStorage;if(L)L.setItem(k,v);}catch(e){}}
var R=null;
function fresh(){return{v:1,first:0,dn:0,dl:'',m:0,asks:[],n:0,adAt:0,wallAt:0};}

function installSeen(){var o=safe(function(){return JSON.parse(lsGet('tonk.analytics.meta.v1')||'null');},null);return o&&num(o.inst,0)>0?num(o.inst,0):0;}
function rec(){
if(R)return R;
var o=null,s=store();
try{o=s?JSON.parse(s.getItem(KEY)||'null'):null;}catch(e){o=null;}
R=fresh();
if(isObj(o)){
R.first=num(o.first,0);R.dn=Math.max(0,num(o.dn,0)|0);R.dl=typeof o.dl==='string'?o.dl:'';
R.m=Math.max(0,num(o.m,0)|0);R.n=Math.max(0,num(o.n,0)|0);R.adAt=num(o.adAt,0);R.wallAt=num(o.wallAt,0);
R.asks=Array.isArray(o.asks)?o.asks.filter(function(x){return num(x,0)>0;}).map(Number):[];
}
var t=now(),inst=installSeen(),was=R.first;
if(!(R.first>0)||R.first>t)R.first=t;
if(inst>0&&inst<R.first)R.first=inst;
if(R.first!==was)save();
return R;
}
function save(){
var r=rec();
r.asks=r.asks.filter(function(x){return now()-x<RULE.yearDays*DAY;}).slice(-RULE.yearCap*2);
try{var s=store();if(s)s.setItem(KEY,JSON.stringify(r));}catch(e){}
}


var SES=null;
function freshSession(t){
return{t0:t,shownAt:t,tapAt:0,n:0,crash:false,err:false,wall:false,other:'',ftue:false,asked:false,ps:'',
skipped:{},skips:{turn:0,rest:0},full:null};
}
var TRACE=[];
function trace(kind,o){
var e={t:now(),k:kind};
if(o)for(var k in o)if(Object.prototype.hasOwnProperty.call(o,k))e[k]=o[k];
TRACE.push(e);
if(TRACE.length>200)TRACE.splice(0,TRACE.length-200);
}


var LS=[];
function on(f){if(typeof f!=='function')return function(){};LS.push(f);return function(){var i=LS.indexOf(f);if(i>=0)LS.splice(i,1);};}
function emit(o){trace(o.e,o);LS.slice().forEach(function(f){try{f(o);}catch(e){}});}





var ASK={
android:{
state:function(){
var N=root.TonkNative;
if(!N|| !fn(N,'reviewAsk')|| !fn(N,'reviewState'))return'unsupported';
var s=safe(function(){return String(N.reviewState());},'unsupported');
return s==='ready'||s==='fake'?s:'unsupported';
},
ask:function(done){askAndroid(done);}
},
ios:null
};
function platform(){var p=safe(function(){return TC.Native.platform;},'web');return p==='android'||p==='ios'?p:'web';}
function asker(){var p=platform();return p==='web'?null:ASK[p]||null;}


var CB_PREFIX='tcrv',CB={seq:0,pend:{}};
function route(){
var N=TC.Native;
if(!N||N.__rvRoute)return;
N.__rvRoute=true;
var prev=N._cb;
N._cb=function(cid,json){
if(typeof cid==='string'&&cid.lastIndexOf(CB_PREFIX,0)===0){
var f=CB.pend[cid];
if(!f)return false;
var v=null;
try{v=typeof json==='string'?JSON.parse(json):json;}catch(e){v=null;}
f(isObj(v)?v:{result:'error'});
return true;
}
return typeof prev==='function'?prev.apply(this,arguments):false;
};
}
function askAndroid(done){
var N=root.TonkNative,t0=now();
route();
var cid=CB_PREFIX+(++CB.seq)+'_'+t0.toString(36),finished=false;
var finish=function(result,ms){if(finished)return;finished=true;delete CB.pend[cid];clearTimeout(timer);done(result,ms);};
var timer=setTimeout(function(){finish('timeout',RULE.answerMs);},RULE.answerMs);
CB.pend[cid]=function(v){
var r=v.result==='completed'||v.result==='unsupported'?v.result:'error';
finish(r,num(v.ms,now()-t0));
};
try{N.reviewAsk(cid);}catch(e){finish('error',0);}
}


function ageDays(){return Math.floor((now()-rec().first)/DAY);}
function lastAsk(){var a=rec().asks;return a.length?a[a.length-1]:0;}
function yearAsks(){var t=now();return rec().asks.filter(function(x){return t-x<RULE.yearDays*DAY;}).length;}

function blocked(M,trig){
var r=rec(),t=now();
if(!ENABLED)return'off';
var A=asker();
if(!A)return'platform';
if(!SES.ps)SES.ps=A.state();
if(SES.ps==='unsupported')return'unsupported';
if(t-r.first<RULE.minAgeDays*DAY)return'days';
if(r.dn<RULE.minDays)return'plays';
if(r.m<RULE.minMatches)return'matches';
if(SES.ftue)return'ftue';
if(SES.asked||(lastAsk()&&t-lastAsk()<RULE.gapDays*DAY))return'gap_30d';
if(yearAsks()>=RULE.yearCap)return'cap_365d';
if(M.result!=='won')return'loss';
if(M.sim)return'sim';
if(r.adAt&&t-r.adAt<RULE.adMs)return'ad_recent';
if(SES.wall||(r.wallAt&&t-r.wallAt<RULE.wallMs))return'ticket_wall';
if(SES.crash||SES.err)return'crash_state';
if(SES.other)return'other_ask';
return'';
}

function pick(M){
var r=rec();
if(M.hundred)return'hundred';
if(M.five_for)return'five_for';
if(M.cap)return'cap';
if(M.trophy)return'trophy';
if(M.last_ball)return'last_ball';
if(M.result==='won'&& !M.sim&&r.n===0&&ageDays()>=RULE.fallbackAgeDays&&r.m>=RULE.fallbackMatches)return'win_fallback';
return'';
}
function skip(why,trig){
trace('blocked',{why:why,trigger:trig});
if(why==='platform')return;
if(SES.skipped[why])return;
SES.skipped[why]=1;
emit({e:'skip',why:why,trigger:trig});
}


function notIdle(){
var t=now(),doc=root.document;
if(doc&&doc.hidden)return'hidden';
if(t-SES.t0<RULE.sessionMs)return'session_start';
if(t-SES.shownAt<RULE.backMs)return'just_back';
if(SES.tapAt&&t-SES.tapAt<RULE.tapMs)return'tap';
if(safe(function(){return TC.Game.inMatch();},false))return'in_match';
if(safe(function(){return TC.Game.isPaused();},false))return'paused';
var A=TC.Analytics,scr=A&&fn(A,'screen')?safe(function(){return A.screen();},''):safe(function(){return TC.UI.currentScreen();},'');
if(!CALM[scr])return'screen';
if(safe(function(){return TC.BugReport.isOpen();},false))return'sheet';
if(doc&&fn(doc,'querySelector')&&safe(function(){return doc.querySelector('.st-modal .st-card');},null))return'sheet';


if(safe(function(){return TC.ProUI.stage.busy();},false)||safe(function(){return TC.ManagerUI.stage.busy();},false))return'sheet';
if(doc&&fn(doc,'querySelector')&&safe(function(){return doc.querySelector('.pui-modal.is-in, .pf-moment, .pst-moment');},null))return'sheet';
if(HELD&& !HELD.tapped)return'no_tap';
return'';
}


var HELD=null,TICK={t:0};
function hold(M){
HELD=M;
if(!TICK.t&&typeof setInterval==='function')TICK.t=setInterval(tick,1000);
}
function drop(why){
var M=HELD;
HELD=null;
if(TICK.t){clearInterval(TICK.t);TICK.t=0;}
if(M&&why)skip(why,M.trigger);
}

function moment(M){
if(!SES)begin(false);
M.at=now();
var trig=pick(M);
trace('moment',{mode:M.mode,result:M.result,sim: !!M.sim,trigger:trig||'none'});
if(!trig)return'';
M.trigger=trig;
var why=blocked(M,trig);
if(why){skip(why,trig);return why;}
if(HELD&&HELD!==M)drop('');
hold(M);
tick();
return'held';
}

function tick(){
var M=HELD;
if(!M)return'';
if(now()-M.at>RULE.holdMs){drop('not_idle');return'stale';}
var why=blocked(M,M.trigger);
if(why){drop('');skip(why,M.trigger);return why;}
var busy=notIdle();
if(busy)return busy;
drop('');
launch(M);
return'launched';
}
function launch(M){
var r=rec(),t=now(),last=lastAsk();
r.asks.push(t);r.n++;
SES.asked=true;
save();
emit({e:'launch',trigger:M.trigger,mode:M.mode||'none',launch_n:yearAsks(),install_age:ageDays(),
days_since_last:last?Math.floor((t-last)/DAY): -1,matches:r.m,session_n:SES.n});
var A=asker();
try{A.ask(function(result,ms){emit({e:'result',result:result,ms:Math.max(0,Math.round(num(ms,0)))});});}
catch(e){emit({e:'result',result:'error',ms:0});}
}


function played(at){
var r=rec(),k=dayKey(at||now());
r.m++;
if(r.dl!==k){r.dl=k;r.dn++;}
save();
}
function modeOf(e){
var cfg=e&&e.cfg,m=e&&(e.meta||(cfg&&cfg.meta));
var key=m&&m.key?String(m.key):'';
if(/^daily-/.test(key))return'daily';
return id((m&&(m.modes||m.mode||m.kind))||(cfg&&cfg.mode)||'quick')||'quick';
}

function quickEnd(e){
if(!e|| !e.match)return;
var cfg=e.cfg||{},st=e.match,mode=modeOf(e);
if(cfg.ftue||cfg.tutorial||mode==='nets'||st.mode==='nets')return;
var sim= !!e.simmed,res=st.status==='won'||st.status==='lost'||st.status==='tied'?st.status:'other',won=res==='won';
if(!sim)played();
var top=0;
(st.batters||[]).forEach(function(b){if(b&&(b.runs|0)>top)top=b.runs|0;});
var ol=num(st.oversLimit,Infinity),wl=num(st.wicketsLimit,Infinity);
var chase=(st.target|0)>0;
var last=won&&chase&&((isFinite(ol)&&(st.balls|0)>=ol*6)||(isFinite(wl)&&wl-(st.wickets|0)===1));


var ev=cfg.event,cup= !!(ev&&ev.final&&ev.stage==='final');
moment({mode:mode,result:res,sim:sim,hundred:top>=100,five_for:false,cap:false,trophy:won&&cup,last_ball: !!last});
}

function proEnd(p,fm,rep,opts){
if(!rep||rep.absent)return;
var o=opts||{},simAll= !!o.simulated,simOwn=num(o.simulatedOwnBalls,0)>0;
var sim=simAll||simOwn||SES.skips.rest>0;
if(!simAll)played();
var res=rep.won?'won':rep.tied?'tied':rep.drawn?'drawn':'lost';
var b=rep.yourBatting||null,w=rep.yourBowling||null;
var mg=fm&&fm.result&&fm.result.margin;
var last= !!rep.won&& !!mg&&(mg.balls===0||mg.wickets===1);
SES.skips={turn:0,rest:0};
SES.full=null;
var M={mode:'pro',result:res,sim:sim,hundred: !!b&&(b.runs|0)>=100,five_for: !!w&&(w.wkts|0)>=5,cap:false,
trophy: !!rep.won&& !!rep.trophy,last_ball:last};

LASTPRO=moment(M)===''?M:null;
}


var LASTPRO=null;
function capped(){
var M=HELD;
if(M&&M.mode==='pro'&&now()-M.at<RULE.capLinkMs){M.cap=true;M.trigger=pick(M);return;}
var L=LASTPRO;
LASTPRO=null;
if(L&&now()-L.at<RULE.capLinkMs){L.cap=true;moment(L);}
}

var MGR={};
function mgrSave(m){
if(!isObj(m)|| !m.id)return;
var r=m.record||{},k=String(m.id),was=MGR[k],tro=Array.isArray(m.trophies)?m.trophies.length:0;
var now0={m:r.m|0,w:r.w|0,l:r.l|0,t:tro};
MGR[k]=now0;
if(!was||now0.m<=was.m)return;
var ran=SES.full==='manager';
SES.full=null;
if(!ran)return;
played();
var res=now0.w>was.w?'won':now0.l>was.l?'lost':'other';
moment({mode:'manager',result:res,sim:false,hundred:false,five_for:false,cap:false,trophy:res==='won'&&now0.t>was.t,last_ball:false});
}


function tapped(name,p){
if(!SES)begin(false);
p=p||{};
if(AD_SEEN[name]){rec().adAt=now();save();return;}
if(WALL[name]){SES.wall=true;rec().wallAt=now();save();return;}
if(OTHER_ASK[name]){SES.other=name;return;}
if(name==='game_error'){SES.err=true;return;}
if(name==='career_cap'&&(p.first===true||p.first===1)){capped();return;}
if(name==='session_begin'&&p.resumed)begin(true,p.session_n);
else if(name==='session_begin')SES.n=num(p.session_n,SES.n)|0;
}



function begin(resumed,n){
var t=now(),prev=SES;
rec();
SES=freshSession(t);
SES.n=num(n,prev?prev.n:0)|0;
if(!resumed){
SES.crash=lsGet(RUN_KEY)==='1';
if(SES.crash)trace('crash_state',{});
}
lsSet(RUN_KEY,'1');
if(HELD)drop('');
}
function onVisibility(){
var doc=root.document;
if(!doc|| !SES)return;
if(doc.hidden){lsSet(RUN_KEY,'0');return;}
lsSet(RUN_KEY,'1');
SES.shownAt=now();
}
var WIRED={game:false,events:false,analytics:false,doc:false};
function wire(){
var g=TC.Game;
if(!WIRED.game&&g&&fn(g,'on')){
WIRED.game=true;
g.on('match_end',function(e){try{quickEnd(e);}catch(x){}});
g.on('match_start',function(e){if(e&& !e.resumed&&SES){drop('not_idle');SES.skips={turn:0,rest:0};}});
g.on('ball_live',function(e){
if(!e|| !e.full|| !SES)return;
if(SES.full!==e.full){if(HELD)drop('not_idle');SES.full=e.full;}
});
g.on('full_skip',function(e){if(e&&SES){if(e.kind==='rest')SES.skips.rest++;else if(e.kind==='turn')SES.skips.turn++;}});
g.on('ftue',function(e){if(e&&e.step==='start'&&SES)SES.ftue=true;});
}
var E=TC.Events;
if(!WIRED.events&&E&&fn(E,'on')){
WIRED.events=true;
E.on('pro:match',function(p,fm,rep,opts){try{proEnd(p,fm,rep,opts);}catch(x){}});
E.on('mgr:save',function(m){try{mgrSave(m);}catch(x){}});
}
var A=TC.Analytics;
if(!WIRED.analytics&&A&&fn(A,'tap')){WIRED.analytics=true;A.tap(function(n,p){try{tapped(n,p);}catch(x){}});}
var doc=root.document;
if(!WIRED.doc&&doc&&fn(doc,'addEventListener')){
WIRED.doc=true;
doc.addEventListener('visibilitychange',onVisibility,false);
var tapNow=function(){if(SES)SES.tapAt=now();if(HELD)HELD.tapped=true;};
doc.addEventListener('pointerdown',tapNow,true);
doc.addEventListener('touchstart',tapNow,true);
doc.addEventListener('keydown',tapNow,true);
if(fn(root,'addEventListener'))root.addEventListener('pagehide',function(){lsSet(RUN_KEY,'0');},false);
}
}
begin(false);
wire();
(function(){
var doc=root.document;
if(!doc|| !fn(doc,'addEventListener'))return;
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',wire,false);
else setTimeout(wire,0);
})();

TC.Review={
on:on,
ENABLED:ENABLED,
ASK:ASK,
RULE:RULE,
TRIGGERS:TRIGGERS.slice(),


busy:function(){return!!HELD|| !!(SES&&SES.asked);},
state:function(){return JSON.parse(JSON.stringify(rec()));},
debug:function(){
return{record:JSON.parse(JSON.stringify(rec())),session:SES?JSON.parse(JSON.stringify(SES)):null,held:HELD?JSON.parse(JSON.stringify(HELD)):null,
idle:SES?notIdle():'none',platform:platform(),trace:TRACE.map(function(e){return JSON.parse(JSON.stringify(e));})};
},

_enable:function(on0){ENABLED=on0!==false;TC.Review.ENABLED=ENABLED;return ENABLED;},
_tick:tick,
_wire:wire,
_clock:function(f){CLOCK=typeof f==='function'?f:null;return true;},

_reset:function(o){drop('');R=null;TRACE.length=0;LASTPRO=null;MGR={};SES=null;begin(!(o&&o.restart));return true;}
};
})(typeof window!=='undefined'?window:globalThis);
