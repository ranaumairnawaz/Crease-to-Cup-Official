


























































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var SEEN_KEY='tonk.analytics.v1';
var META_KEY='tonk.analytics.meta.v1';
var TEAM_KEY='tonk.analytics.team.v1';
var RING_MAX=200,MAX_PARAMS=25,HOLD_MAX=40,HOLD_MS=120000,SESSION_GAP=30*60000,DAY=86400000;
var NAME_RE= /^[a-z][a-z0-9_]{0,39}$/,PROP_RE= /^[a-z][a-z0-9_]{0,23}$/,VAL_RE= /^[A-Za-z0-9_.:+\-]*$/;


var BAD_KEY= /(^|_)(name|names|email|mail|text|note|notes|msg|message|title|body|label|phone|address|addr|code|token|uid|user|ip|url|ua|words|typed)(_|$)/;
var OK_KEY={screen_name:1,screen_class:1,level_name:1,virtual_currency_name:1,item_name:1};
var CAPS={screen_view:400,game_error:3,ftue_ball:60,save_fail:12,catch_try:60},CAP_DEFAULT=150;

var RESERVED=['ad_activeview','ad_click','ad_exposure','ad_impression','ad_query','ad_reward','adunit_exposure','app_background',
'app_clear_data','app_exception','app_install','app_remove','app_store_refund','app_store_subscription_cancel','app_store_subscription_convert',
'app_store_subscription_renew','app_update','app_upgrade','dynamic_link_app_open','dynamic_link_app_update','dynamic_link_first_open','error',
'firebase_campaign','first_open','first_visit','in_app_purchase','notification_dismiss','notification_foreground','notification_open',
'notification_receive','notification_send','os_update','session_start','session_start_with_rollout','user_engagement'];


function now(){return Date.now();}
function perf(){try{return root.performance&&root.performance.now?root.performance.now():0;}catch(e){return 0;}}
function safe(fn,d){try{var v=fn();return v===undefined?(d===undefined?null:d):v;}catch(e){return d===undefined?null:d;}}
function isObj(v){return!!v&&typeof v==='object';}
function num(v,d){v=Number(v);return isFinite(v)?v:d;}
function int(v){return Math.round(num(v,0));}
function fn(o,k){return!!o&&typeof o[k]==='function';}

function id(v,n){return String(v===null||v===undefined?'':v).toLowerCase().replace(/[^a-z0-9_]+/g,'_').replace(/^_+|_+$/g,'').slice(0,n||40);}
function snake(k){return id(String(k).replace(/([A-Z])/g,'_$1'),30);}
function bucket(n,edges,labels){for(var i=0;i<edges.length;i++)if(n<=edges[i])return labels[i];return labels[labels.length-1];}
function G(){return TC.Game||null;}
function St(){return TC.Store||null;}


function nat(){try{var n=root.TonkNative;return n&&typeof n.analyticsLog==='function'?n:null;}catch(e){return null;}}


var STATE={s:'',t:0};
function state(){
var N=nat();
if(!N)return'off';
if(!fn(N,'analyticsState'))return'old';
if(STATE.s==='on'&&now()-STATE.t<2000)return'on';
var s=safe(function(){return String(N.analyticsState());},'off');
s=s==='on'||s==='waiting'||s==='denied'?s:'off';
STATE.s=s;STATE.t=now();
return s;
}


function clean(params){
var out={},n=0;
if(!params||typeof params!=='object')return out;
for(var k in params){
if(!Object.prototype.hasOwnProperty.call(params,k))continue;
if(n>=MAX_PARAMS|| !NAME_RE.test(k)|| /^(firebase_|google_|ga_)/.test(k))continue;
if(BAD_KEY.test(k)&& !OK_KEY[k])continue;
var v=params[k];
if(typeof v==='boolean')v=v?1:0;
if(typeof v==='number'&&isFinite(v)){out[k]=Math.abs(v-Math.round(v))<1e-9?Math.round(v):Math.round(v*100)/100;n++;}
else if(typeof v==='string'){v=v.slice(0,100);if(VAL_RE.test(v)){out[k]=v;n++;}}
}
return out;
}


var RING=[],HOLD=[],COUNT={},PROPS={};
function ring(name,p,s){RING.push({t:now(),n:name,p:p,s:s});if(RING.length>RING_MAX)RING.splice(0,RING.length-RING_MAX);}
function send(name,json){
var N=nat();
if(!N)return false;
try{return N.analyticsLog(name,json)===true;}catch(e){return false;}
}

function pump(){
if(!HOLD.length)return;
var s=state();
if(s==='waiting'){var t=now();while(HOLD.length&&t-HOLD[0][2]>HOLD_MS)HOLD.shift();return;}
var list=HOLD.splice(0,HOLD.length);
if(s!=='on'&&s!=='old')return;
list.forEach(function(x){send(x[0],x[1]);});
}


var TAPS=[];
function tap(f){if(typeof f==='function')TAPS.push(f);return TAPS.length;}


var LAST={ev:'',res:''};
var NOT_LAST={screen_view:1,session_begin:1,session_exit:1,app_ready:1,notif_open:1,match_perf:1,game_error:1,device_issue:1,aha_moment:1,last_exit:1,renderer_gone:1,save_fail:1,
review_prompt_skip:1,earn_virtual_currency:1,unlock_achievement:1,career_creator_step:1,session_ads:1,ftue_quit:1};
function log(name,params){
try{
if(typeof name!=='string'|| !NAME_RE.test(name)||RESERVED.indexOf(name)>=0)return false;
for(var ti=0;ti<TAPS.length;ti++){try{TAPS[ti](name,params||{});}catch(eT){}}
if(!NOT_LAST[name])LAST.ev=name;
if((name==='match_end'||name==='tutorial_complete')&&params)LAST.res=params.result?id(params.result,12):params.won?'won':'lost';
var c=(COUNT[name]|0)+1,cap=CAPS[name]||CAP_DEFAULT;
var p=clean(params);
if(INT.why&& !p.traffic_type)p.traffic_type='internal';
if(c>cap){if(c===cap+1)ring(name,p,'capped');COUNT[name]=c;return false;}
COUNT[name]=c;
var s=state();
if(s==='off'||s==='denied'){ring(name,p,'off');return false;}
var json=JSON.stringify(p);
if(s==='waiting'){HOLD.push([name,json,now()]);if(HOLD.length>HOLD_MAX)HOLD.shift();ring(name,p,'held');return false;}
pump();
var ok=send(name,json);
ring(name,p,ok?'sent':'off');
return ok;
}catch(e){return false;}
}


function prop(name,value){
try{
if(!PROP_RE.test(name))return false;
var v=value===null||value===undefined?'':String(value).slice(0,36);
if(!VAL_RE.test(v))return false;
if(PROPS[name]===v)return false;
PROPS[name]=v;
var N=nat();
if(N&&fn(N,'analyticsSetProperty')){try{N.analyticsSetProperty(name,v);}catch(e){}}
return true;
}catch(e2){return false;}
}


function ls(){try{return root.localStorage||null;}catch(e){return null;}}
function lsGet(k){try{var L=ls();return L?L.getItem(k):null;}catch(e){return null;}}
function lsSet(k,v){try{var L=ls();if(L)L.setItem(k,v);}catch(e){}}
var META=null;
function meta(){
if(META)return META;
var o=null;
try{o=JSON.parse(lsGet(META_KEY)||'null');}catch(e){o=null;}
META=isObj(o)?o:{};
if(!(META.inst>0)){META.inst=now();META.fresh=1;}
if(!isObj(META.aha))META.aha={};
META.sn=META.sn|0;META.ads=META.ads|0;META.ftue=META.ftue|0;
return META;
}
function metaSave(){if(META){var m={};for(var k in META)if(k!=='fresh'&&Object.prototype.hasOwnProperty.call(META,k))m[k]=META[k];lsSet(META_KEY,JSON.stringify(m));}}
function daysSinceInstall(){return Math.max(0,Math.floor((now()-meta().inst)/DAY));}
function installAge(){return bucket(daysSinceInstall(),[0,1,3,7,14,30],['d0','d1','d2_3','d4_7','d8_14','d15_30','d31_plus']);}


var INT={why:'',dev:null};
function teamOn(){return lsGet(TEAM_KEY)==='1';}
function device(){
if(INT.dev)return INT.dev;
var N=nat(),d={lab:false,emu:false,debug:false};
if(N&&fn(N,'analyticsDevice')){var o=safe(function(){return JSON.parse(N.analyticsDevice());},null);if(isObj(o)){d.lab= !!o.lab;d.emu= !!o.emu;d.debug= !!o.debug;}}
INT.dev=d;
return d;
}


function internalWhy(){
if(teamOn())return'team';
if(safe(function(){return St().has('founders');},false))return'founders';
var d=device();
if(d.lab)return'test_lab';
if(d.emu)return'emulator';
if(d.debug||safe(function(){return St().integrity();},'')==='debug')return'debug';
return'';
}
function internalSync(){INT.why=internalWhy();prop('internal',INT.why||'no');return INT.why;}
function teamDevice(on){
if(on===true||on===false){lsSet(TEAM_KEY,on?'1':'0');internalSync();}
return teamOn();
}

function teamHold(el,say){
if(!el|| !fn(el,'addEventListener'))return false;
var t=0;
var stop=function(){if(t){clearTimeout(t);t=0;}};
el.addEventListener('pointerdown',function(){
stop();
t=setTimeout(function(){
t=0;
var on=teamDevice(!teamOn());
try{if(typeof say==='function')say(on?'TEAM DEVICE: ON. Analytics marks this phone as the team\'s.':'TEAM DEVICE: OFF. This phone counts as a player\'s again.');}catch(e){}
},3000);
},false);
['pointerup','pointercancel','pointerleave'].forEach(function(k){el.addEventListener(k,stop,false);});
return true;
}


function webviewMajor(){var ua=safe(function(){return root.navigator.userAgent;},'')||'',m= /Chrome\/(\d+)/.exec(ua);return m?m[1]:'none';}
function deviceTier(){return safe(function(){return TC.Device.detect().level;},null)||'unknown';}


function newWay(){
var w=safe(function(){return G().batNew();},null);
if(!w||meta().way)return;
meta().way=id(w,12);metaSave();
log('bat_controls',{scheme:meta().way,from:'new'});
}
function syncProps(){
newWay();
var g=safe(function(){return G().getSettings();},null);
if(g){
prop('difficulty',id(g.difficulty,20)||'unknown');
prop('bat_scheme',g.batControls==='advanced'||g.batControls==='swipe'?g.batControls:'normal');
prop('colour_blind',g.cbTiming?'1':'0');
prop('large_text',g.largeText?'1':'0');
prop('audio_on',g.sound===false||num(g.volume,1)<=0?'0':'1');

prop('camera',g.camera==='tv'&&(g.batControls==='advanced'||g.batControls==='swipe')&&safe(function(){return TC.Remote.on('tv_camera_on');},true)!==false?'tv':'classic');
}
prop('reduced_motion',safe(function(){return TC.UI.reducedMotion();},false)?'1':'0');
var S=St();
if(S){
var E=safe(function(){return S.entitlements();},null)||{};
prop('full_game',E.full?'1':'0');
prop('manager_owned',E.manager?'1':'0');
var src=isObj(E.src)?E.src:{};
if(src.full==='play'||src.manager==='play')meta().paid=1;
prop('payer',meta().paid?'1':'0');
}
prop('ad_watcher',bucket(meta().ads,[0,1,5],['0','1','2_5','6_plus']));
prop('install_age',installAge());
prop('device_tier',deviceTier());
prop('webview',webviewMajor());
prop('ram_gb',ramGb());
var Nf=TC.Notify;
prop('notif_on',Nf&&fn(Nf,'supported')&&safe(function(){return Nf.supported();},false)?(safe(function(){return Nf.enabled();},false)?'1':'0'):'na');
var PG=TC.PlayGames;
prop('pgs',PG&&fn(PG,'state')?id(safe(function(){return PG.state();},'off'),10)||'off':'off');
}


var SES={t0:now(),vis:now(),n:0,hidden:false,hidAt:0,exited:false,errors:0,matches:0,began:false};
var NOTIF=null;
function notifName(raw){
var ids=safe(function(){return TC.Notify.IDS;},null)||{},s=String(raw||'');
for(var k in ids)if(Object.prototype.hasOwnProperty.call(ids,k)&&String(ids[k])===s)return k;
return s?'other':'';
}

function notifRoute(name){var r=safe(function(){return TC.Notify.routeOf(name);},'');return id(r,12)||'none';}

function takeNotif(){
var N=nat();
if(!N|| !fn(N,'launchNotification'))return'';
var raw=safe(function(){return N.launchNotification();},'');
return raw?notifName(raw):'';
}
function sessionBegin(resumed){
var m=meta(),t=now(),last=m.last>0?m.last:0;
m.sn=(m.sn|0)+1;
SES.n=m.sn;SES.t0=t;SES.vis=t;SES.exited=false;SES.errors=0;SES.matches=0;SES.began=true;
for(var k in COUNT)if(Object.prototype.hasOwnProperty.call(COUNT,k))COUNT[k]=0;
var nf=NOTIF||takeNotif();
NOTIF=null;
internalSync();
syncProps();


var tn=tkNow(),why= !last?'first':nf?'notif':(m.lxt===0&&tn>0)?'refill':dayKey(last)!==dayKey(t)?'new_day':'same_day';
log('session_begin',{session_n:m.sn,days_since_last:last?Math.floor((t-last)/DAY): -1,hours_away:last?Math.min(9999,Math.floor((t-last)/3600000)): -1,
days_since_install:daysSinceInstall(),from_notif: !!nf,notif:nf||'none',resumed: !!resumed,first_launch: !!m.fresh&& !resumed,internal:INT.why||'no',
kind:why,screen:m.lx?id(m.lx,40):'none',tickets:tn,


rc_ver:safe(function(){return TC.Remote.ver();},null)||'base'});
if(nf)log('notif_open',{notif:nf,route:notifRoute(nf),days_since_last:last?Math.floor((t-last)/DAY): -1});
m.last=t;
metaSave();
}
function sessionExit(why){
if(SES.exited|| !SES.began)return;
SES.exited=true;
ftueQuit(why);
var w=where(),t=now(),m=meta(),tn=tkNow();



var x={screen:w.scr,secs:Math.round((t-SES.t0)/1000),fg_secs:Math.round((t-SES.vis)/1000),in_match: !!MATCH||w.live,mode:MATCH?MATCH.mode:'none',
how:why,session_n:SES.n,errors:SES.errors,matches:SES.matches,install_age:installAge(),kind:LAST.ev||'none',result:LAST.res||'none',tickets:tn};
perfInto(x);
log('session_exit',x);
adSession();
perfReset();
m.last=t;m.lx=w.scr;m.lxt=tn;
metaSave();
}



function adSession(){
var L=TC.AdLedger;
if(!L|| !fn(L,'session'))return;
if(safe(function(){return TC.Store.has('full');},false))return;
var s=safe(function(){return L.session();},null);
if(!s)return;
var c=function(v,hi){v=Number(v);return isFinite(v)?Math.max(-1,Math.min(hi,Math.round(v))): -1;};
log('session_ads',{session_n:SES.n,secs:c(s.secs,86400),cards:c(s.cards,999),inter:c(s.inter,999),missed:c(s.miss,999),
offers:c(s.offers,9999),offers_ready:c(s.ready,9999),starts:c(s.starts,999),rewarded:c(s.rew,999),
granted:c(s.granted,999),opt_in:c(s.opt_in,100),gap_med_s:c(s.gap_med_s,86400),gap_min_s:c(s.gap_min_s,86400),
per_hr:c(s.per_hr,9999)});
}
function dayKey(t){var d=new Date(t);return d.getFullYear()*400+d.getMonth()*32+d.getDate();}

function tkNow(){var t=safe(function(){return TC.Store.tickets();},null);return t&& !t.unlimited&&typeof t.n==='number'?t.n|0: -1;}







var PERF={menu:[0,0],career:[0,0],match:[0,0],heat: -1,gl:0,heatLogged:1,lt:false,ready:false};
function perfBucket(w){var s=w.scr;return w.inMatch||s==='match'||s==='pause'||s==='board'?'match': /^(pro_|mgr_|creator_)/.test(s)?'career':'menu';}
function perfScreen(w){
var b=PERF[perfBucket(w)];
b[0]++;
if(PERF.lt)return;
var s=safe(function(){return G().getStats();},null);
if(s&&s.fps>=15&&s.worstMs>100)b[1]++;
}

function perfLongTasks(){
var PO=root.PerformanceObserver;
if(PERF.lt|| !PO)return;
try{
if(PO.supportedEntryTypes&&PO.supportedEntryTypes.indexOf('longtask')<0)return;
new PO(function(list){
try{
var n=0;
list.getEntries().forEach(function(e){if(e.duration>=100)n++;});
if(!n|| !PERF.ready||(root.document&&root.document.hidden))return;
var w=safe(function(){return where();},null);
if(w)PERF[perfBucket(w)][1]+=n;
}catch(e){}
}).observe({entryTypes:['longtask']});
PERF.lt=true;
}catch(e){PERF.lt=false;}
}
function perfInto(x){
if(PERF.menu[0]+PERF.career[0]+PERF.match[0]>0){
x.samp_menu=PERF.menu[0];x.hitch_menu=PERF.menu[1];x.samp_career=PERF.career[0];x.hitch_career=PERF.career[1];
x.samp_match=PERF.match[0];x.hitch_match=PERF.match[1];x.lt=PERF.lt;
}
x.thermal=PERF.heat;x.gl_lost=PERF.gl;
}
function perfReset(){PERF.menu=[0,0];PERF.career=[0,0];PERF.match=[0,0];PERF.gl=0;}

function deviceIssue(kind,level){
var w=safe(function(){return where();},null)||{scr:'unknown',inMatch:false};
log('device_issue',{kind:kind,level:level,screen:w.scr,in_match: !!w.inMatch,mins:Math.round((now()-SES.t0)/6000)/10});
}
function onThermal(s){
s=num(s,-1)|0;
if(s>PERF.heat)PERF.heat=s;
if(s>=2&&s>PERF.heatLogged){PERF.heatLogged=s;deviceIssue('thermal',s);}
if(s<2)PERF.heatLogged=1;
}
function onGlLost(){PERF.gl++;deviceIssue('webgl_lost',0);}














var VIT={tries:0,done:false,last:null,ram:null};
var VIT_TRIES=30;
function vitalsPoll(){
if(VIT.done)return;
var N=nat();
if(!N|| !fn(N,'vitals')){VIT.done=true;return;}
var raw=safe(function(){return String(N.vitals());},'');
if(!raw){if(++VIT.tries>=VIT_TRIES)VIT.done=true;return;}
VIT.done=true;
vitalsLog(safe(function(){return JSON.parse(raw);},null));
}
function verOf(v){v=String(v===null||v===undefined?'':v).replace(/[^A-Za-z0-9_.:+\-]+/g,'_').slice(0,24);return v||'unknown';}

function vitalsLog(o){
var out=[];
if(!isObj(o))return out;
VIT.last=o;
var x=isObj(o.exit)?o.exit:null,r=isObj(o.renderer)?o.renderer:null,B=TC.BugReport;
if(x){
var imp=int(x.imp),kind=id(x.reason,24)||'unknown',ev=verOf(x.exit_ver),cur=verOf(safe(function(){return root.TonkNative.appVersion();},'')||TC.VERSION);
var p={kind:kind,importance:id(x.importance,16)||'unknown',fg:imp>0&&imp<=200,rss_mb:Math.max(0,int(x.rss_mb)),pss_mb:Math.max(0,int(x.pss_mb)),
mins_ago:Math.min(525600,Math.max(0,int(x.mins_ago))),exit_ver:ev,same_ver:ev!=='unknown'&&ev===cur,status:int(x.status),
n:Math.max(1,int(x.n)),n_crash:Math.max(0,int(x.n_crash)),n_anr:Math.max(0,int(x.n_anr)),lmk_rep: !!x.lmk_rep};
if(kind==='anr')p.anr_input= !!x.anr_input;
log('last_exit',p);
out.push('last_exit');
var fr=Array.isArray(x.frames)?x.frames.slice(0,6).map(function(f){return String(f).replace(/[^A-Za-z0-9_.$:()<>+\-]+/g,'_').slice(0,100);}):[];
var nx={s:'exit',r:kind,imp:p.importance,rss:p.rss_mb,ver:ev,ago:p.mins_ago};
if(fr.length)nx.fr=fr.join(' < ');
safe(function(){return B.note('vitals',nx);});
}
if(r&&int(r.n)>0){
var q={n:int(r.n),crashed:Math.max(0,int(r.crashed)),kind:r.crashed>0&&int(r.crashed)>=int(r.n)?'crash':r.crashed>0?'mixed':'kill',
prio:id(r.prio,10)||'unknown',fg: !!r.fg,screen:id(r.screen,40)||'unknown',gave_up: !!r.gave_up,next_launch: !!r.next_launch,
mins_ago:Math.min(525600,Math.max(0,int(r.mins_ago)))};
log('renderer_gone',q);
out.push('renderer_gone');
safe(function(){return B.note('vitals',{s:'renderer',r:q.kind,n:q.n,prio:q.prio,fg:q.fg,scr:q.screen});});
}
return out;
}




function rendererResume(o){
if(!isObj(o))return false;
var p={mode:id(o.mode,16)||'none',how:id(o.how,12)||'none',fg: !!o.fg,n:Math.max(1,int(o.n)),secs:Math.max(-1,Math.min(86400,int(o.secs)))};
log('renderer_resume',p);
safe(function(){return TC.BugReport.note('vitals',{s:'resume',r:p.how,m:p.mode,fg:p.fg,secs:p.secs});});
return true;
}

function ramBucket(mb){
mb=num(mb,0);
if(!(mb>0))return'unknown';
return bucket(mb/1024,[1.25,2.3,3.3,4.5,6.6],['1','2','3','4','6','8_plus']);
}
function ramGb(){
if(VIT.ram)return VIT.ram;
var N=nat(),o=N&&fn(N,'deviceInfo')?safe(function(){return JSON.parse(N.deviceInfo());},null):null;
VIT.ram=ramBucket(isObj(o)?o.totalMB:0);
return VIT.ram;
}
function onVisibility(){
var doc=root.document;
if(!doc)return;
if(doc.hidden){if(MATCH)MATCH.lfPrev=null;if(!SES.hidden){SES.hidden=true;SES.hidAt=now();sessionExit('hidden');}return;}
if(!SES.hidden)return;
SES.hidden=false;
var away=now()-SES.hidAt;
NOTIF=takeNotif();
if(away>=SESSION_GAP)sessionBegin(true);
else{
SES.exited=false;SES.vis=now();
if(NOTIF){log('notif_open',{notif:NOTIF,route:notifRoute(NOTIF),days_since_last:0});NOTIF=null;}
}
pump();
}


var PLAYING={PRE_BALL:1,RUNUP:1,DELIVERY:1,IN_PLAY:1,RESULT:1,CATCH:1,RUNOUT:1,REPLAY:1,SIM:1};
var CARD_NAMES={out:'ticket_wall',games:'games_wall',shop:'shop',info:'tickets_info',tix:'tickets_start',daily:'daily_reward',
gate:'manager_gate',retry:'challenge_retry',qa:'qa',moment:'full_moment'};
function cardOpen(){
var doc=root.document;
if(!doc|| !fn(doc,'querySelector'))return'';
var el=safe(function(){return doc.querySelector('.st-modal .st-card');},null);
if(!el|| !el.className)return'';
var cls=String(el.className),m= /st-card--(games|tix|out|shop|info|daily|gate|retry|qa|moment)\b/.exec(cls.indexOf('st-card--games')>=0?'st-card--games':cls.indexOf('st-card--tix')>=0?'st-card--tix':cls);
return m?CARD_NAMES[m[1]]:'card';
}
function layerCur(L){return safe(function(){return L&&fn(L,'current')&&(!fn(L,'isOpen')||L.isOpen())?L.current():null;},null);}

function where(){
var g=G(),doc=root.document,nm='',st=safe(function(){return g.getState();},null);
var inMatch= !!safe(function(){return g.inMatch();},false),live= !!PLAYING[st];
var card=cardOpen();
if(card)nm='card_'+card;
else if(safe(function(){return TC.BugReport.isOpen();},false))nm='bug_report';
else if(safe(function(){return TC.BatAdvUI.cardUp();},false))nm='bat_choice';
else if(doc&&safe(function(){return doc.querySelector('.bc-ftue:not(.is-leaving)');},null))nm='ftue_'+(safe(function(){return/is-(offer|next|swipe|aimoffer|pick|catch)\b/.exec(doc.querySelector('.bc-ftue:not(.is-leaving)').className)[1];},'')||'card');
else if(safe(function(){return TC.Main.savesScreen.isOpen();},false))nm='saves_screen';
else if(safe(function(){return TC.ManagerFieldUI.isOpen();},false))nm='mgr_field_editor';
else if(safe(function(){return TC.ManagerCentre.isOpen();},false))nm='mgr_match_centre';
else if(safe(function(){return TC.LeaderboardsUI.isOpen();},false))nm='leaderboards';
else if(safe(function(){return TC.RecordBookUI.isOpen();},false))nm='record_book';
else if(safe(function(){return TC.BoardUI.isOpen();},false))nm='board';
else{
var c=layerCur(TC.CareerUI),p=layerCur(TC.ProUI),mg=layerCur(TC.ManagerUI),md=layerCur(TC.ModesUI);
var ui=safe(function(){return TC.UI.currentScreen();},null);
if(c&&c!=='none')nm='creator_'+c;
else if(p&&p!=='none')nm='pro_'+p;
else if(mg&&mg!=='none')nm='mgr_'+mg;
else if(md&&md!=='none')nm='qp_'+md;
else if(ui&&ui!=='none')nm=ui==='pause'||ui==='paused'?'pause':ui;
else if(inMatch)nm='match';
else nm=st||'unknown';
}
if(safe(function(){return g.isPaused();},false)&&nm==='match')nm='pause';
return{scr:id(nm,40)||'unknown',inMatch:inMatch,live:live};
}
var SCR={cur:'',soon:0,creator:{},tab:''};
var CREATOR={pro_quick:'quick',pro_setup:'setup',pro_school:'school',pro_custom:'custom',creator_create:'looks',mgr_gate:'gate',mgr_slots:'slots',mgr_setup:'setup',mgr_letter:'letter'};



var TAB_CHIPS={pro_rival:'Rivals',pro_table:'Table',pro_stats:'Competition',pro_stats_full:'Competition'};
function tabNow(scr){
if(scr==='board')return id(safe(function(){return TC.BoardUI.tab();},'')||'',20);
var lab=TAB_CHIPS[scr],doc=root.document;
if(!lab|| !doc|| !fn(doc,'querySelector'))return'';
var el=safe(function(){return doc.querySelector('.pui-chipbtn.is-on[data-fid^="chip-'+lab+'-"]');},null);
if(!el)return scr==='pro_rival'?'single':'';
return id(String(el.getAttribute('data-fid')||'').slice(lab.length+6),30);
}
function tabCheck(scr){
var t=tabNow(scr),k=scr+':'+t;
if(!t){SCR.tab='';return;}
if(k===SCR.tab)return;
SCR.tab=k;
log('feature_view',{kind:'tab',screen:scr,option:t});
}
function sample(){
var w=where();
if(w.scr===SCR.cur){tabCheck(w.scr);return w;}
SCR.cur=w.scr;
log('screen_view',{screen_name:w.scr,screen_class:w.inMatch?'match':'menu'});
tabCheck(w.scr);


var step=CREATOR[w.scr];
if(step){
var mode=w.scr.indexOf('mgr_')===0?'manager':'pro';
if(!SCR.creator[w.scr]){SCR.creator[w.scr]=1;log('career_creator_step',{mode:mode,step:step});}
}else if(w.scr==='pro_hub'||w.scr==='mgr_hub'||w.scr==='title')SCR.creator={};
return w;
}
function sampleSoon(){
if(SCR.soon)return;
SCR.soon=setTimeout(function(){SCR.soon=0;try{sample();}catch(e){}},350);
}


var MATCH=null,ENDED=[];
function ended(key){if(!key)return false;if(ENDED.indexOf(key)>=0)return true;ENDED.push(key);if(ENDED.length>20)ENDED.shift();return false;}
function matchOpen(mode,extra){
MATCH={mode:mode,t0:now(),fps:0,n:0,hitch:0,lf:0,lfPrev:null,lfOk:false,worst:0,skips:{turn:0,rest:0,other:0},x:extra||{},
k:{n:0,tp:0,tg:0,to:0,te:0,tm:0,tl:0,ee:0,la:0,sl:0,so:0,sb:0,sa:0,lo:0,how:'',bb:0,br:0,bw:0,vars:{}}};
SES.matches++;
}



function ballTally(M,e){
var k=M.k,br=e.ballResult||{},lg=e.log||{};
if(e.batting){
k.n++;
var g=lg.grade||br.timingGrade||'';
if(!lg.pressed||g==='leave')k.tl++;
else{
if(g==='perfect')k.tp++;else if(g==='good')k.tg++;else if(g==='ok')k.to++;else if(g==='edge')k.te++;else k.tm++;
if(g!=='perfect'&&typeof lg.deltaMs==='number'){if(lg.deltaMs<0)k.ee++;else if(lg.deltaMs>0)k.la++;}
var sh=lg.shot;
if(sh==='leg')k.sl++;else if(sh==='off')k.so++;else if(sh==='block')k.sb++;else if(sh)k.sa++;
if(lg.lofted)k.lo++;
}
if(br.dismissal&&br.dismissal.how)k.how=id(br.dismissal.how,16);
}else if(e.bowling){
if(br.legal!==false)k.bb++;
k.br+=(br.runs|0)+(br.extras|0);
if(br.dismissal&&br.dismissal.how&&br.dismissal.how!=='run_out')k.bw++;
var v=e.stat&&e.stat.variation;
if(v)k.vars[id(v,16)]=1;
}
}


function summary(M,mode,res){
var k=M.k;
if(!k||k.n+k.bb===0)return;
var p={mode:mode||M.mode,difficulty:M.x.diff||'unknown',scheme:M.x.scheme||PROPS.bat_scheme||'normal',result:res||'other',balls:k.n,
t_perfect:k.tp,t_good:k.tg,t_ok:k.to,t_edge:k.te,t_miss:k.tm,t_leave:k.tl,t_early:k.ee,t_late:k.la,
s_leg:k.sl,s_off:k.so,s_block:k.sb,s_adv:k.sa,s_loft:k.lo,how:k.how||(k.n?'not_out':'none'),
bowl_balls:k.bb,bowl_runs:k.br,bowl_wkts:k.bw,bowl_vars:Object.keys(k.vars).length};
var at=safe(function(){return TC.Input.autoTiming.learned();},null);
if(at&&at.on)p.at_ms=Math.round(num(at.ms,0)/5)*5;


if(p.scheme==='swipe'){
var sw=safe(function(){return TC.BatSwipeUI.stats();},null);
if(sw){p.swipe_reads=sw.reads|0;p.swipe_taps=sw.taps|0;p.swipe_near=sw.near|0;}
}
log('match_summary',p);
}


function matchClose(mode,res){
var M=MATCH;
MATCH=null;
if(M)summary(M,mode,res);
if(!M||M.n<3)return M;
var fps=M.fps/M.n;
var p={mode:mode||M.mode,fps_avg:Math.round(fps*10)/10,fps_band:bucket(fps,[19.5,29.5,44.5,54.5],['lt20','20_29','30_44','45_54','55_plus']),
hitch_secs:M.hitch,hitch_pct:Math.round(100*M.hitch/M.n),samples:M.n,device_tier:deviceTier(),
quality:id(safe(function(){return G().getSettings().quality;},'auto'),12)||'auto',mins:Math.round((now()-M.t0)/6000)/10,

gpu_tier:id(safe(function(){return TC.Device.detect().gpuLevel;},null),10)||'unknown'};


if(M.lfOk){p.long_frames=M.lf;p.worst_ms=Math.round(M.worst);}


var lp=safe(function(){return G().loadProfile();},null);
if(lp&&lp.marks&&typeof lp.marks.reveal==='number'){
p.load_ms=Math.round(lp.marks.reveal);
if(typeof lp.longest==='number')p.load_worst_ms=Math.round(lp.longest);
}
log('match_perf',p);
return M;
}
function perfBeat(w){
var M=MATCH,g=G();
if(!M)return;
if(!w.live||(root.document&&root.document.hidden)||safe(function(){return g.isPaused();},false)){M.lfPrev=null;return;}
if(safe(function(){return TC.Main.coverTier();},0)!==0){M.lfPrev=null;return;}
var s=safe(function(){return g.getStats();},null);
if(!s|| !(s.fps>0)){M.lfPrev=null;return;}
M.fps+=s.fps;M.n++;
if(s.worstMs>100)M.hitch++;
longBeat(M);
}



function longBeat(M){
var L=safe(function(){return TC.Main.longFrames();},null);
if(!L||typeof L.n!=='number'){M.lfPrev=null;return;}
if(typeof M.lfPrev==='number'&&L.n>=M.lfPrev){
M.lf+=L.n-M.lfPrev;M.lfOk=true;
if(num(L.worst,0)>M.worst)M.worst=num(L.worst,0);
}
M.lfPrev=L.n;
}
function modeOf(e){
var cfg=e&&e.cfg,m=e&&(e.meta||(cfg&&cfg.meta));
if(cfg&&cfg.ftue)return cfg.modes&&cfg.modes.lesson?'ftue_lesson':cfg.modes&&cfg.modes.advTry?'adv_practice':'first_chase';
var key=m&&m.key?String(m.key):'';
if(/^daily-/.test(key))return'daily';
return id((m&&(m.modes||m.mode||m.kind))||(cfg&&cfg.mode)||'quick',30)||'quick';
}
function resultOf(st){var s=st&&st.status;return s==='won'||s==='lost'||s==='tied'?s:'other';}


function aha(kind,extra){
var m=meta();
if(m.aha[kind])return false;
m.aha[kind]=now();
metaSave();
var o={kind:kind,mins_since_install:Math.round((now()-m.inst)/60000),session_n:SES.n||m.sn,day:daysSinceInstall()};
if(extra)for(var k in extra)if(Object.prototype.hasOwnProperty.call(extra,k))o[k]=extra[k];
return log('aha_moment',o);
}





var FT={from:'offer',attempt:0,t0:0,ball:0,active:false,kind:'',after:false,quit:0,qHow:''};
function ftueResult(v){
var m=meta();
if(m.fr==='won'||(m.fr==='lost'&&v==='skipped')){prop('ftue_result',m.fr);return;}
m.fr=v;metaSave();
prop('ftue_result',v);
}
function ftueNote(e){
if(!e|| !e.step)return;
var s=e.step;
if(s==='offer'){log('ftue_offer',{session_n:SES.n,mins_since_install:Math.round((now()-meta().inst)/60000)});return;}

if(s==='skip'||s==='declined'){log('ftue_skip',{how:s==='skip'&&e.how==='outside'?'outside':s});ftueResult('skipped');return;}
if(s==='start'){
FT.attempt++;FT.t0=now();FT.ball=0;FT.active=true;FT.after=false;FT.kind='';FT.from=id(e.from||'replay',12)||'replay';
meta().ftue=(meta().ftue|0)+1;metaSave();
log('tutorial_begin',{tutorial:'first_chase',from:FT.from,attempt:FT.attempt,lifetime_attempt:meta().ftue,session_n:SES.n});
return;
}
if(s==='practice'){log('bat_practice_start',{from:id(e.from||'title',12)||'title'});return;}
if(s==='retry'){log('ftue_retry',{attempt:FT.attempt});return;}

if(s==='quit'){ftueQuit('quit',e.kind,e.ball);return;}



if(s==='block'){
var bk=id(e.kind,8),ba=id(e.act,8);
if(!bk|| !ba)return;
var bp={kind:bk,step:ba,from:id(e.from||'chase',12)||'chase'};
if(e.balls!=null){bp.balls=num(e.balls,0)|0;bp.t_good=num(e.well,0)|0;bp.t_perfect=num(e.perfect,0)|0;}
if(e.secs!=null)bp.secs=num(e.secs,0)|0;
if(ba==='start')FT.kind=bk;
ftueOn();
log('ftue_block',bp);
return;
}



if(s==='back'||s==='pick')ftueOn();
if(s==='back'){
var kk=id(e.kind,8),ko=id(e.to,8);
if(!kk|| !ko)return;
log('ftue_back',{kind:kk,option:ko,from:id(e.from||'chase',12)||'chase',attempt:FT.attempt});
return;
}
if(s==='pick'){log('ftue_pick',{scheme:id(e.scheme,12)||'normal',choice:id(e.best,12)||'normal',from:id(e.from||'chase',12)||'chase',kept: !!e.kept,option:id(meta().way,12)||'normal'});return;}
if(s==='next'){
var pick=id(e.pick,12)||'later';
log('ftue_next',{pick:pick,won: !!e.won,six: !!e.six,attempt:FT.attempt});
FT.after=false;
if(!meta().pick){meta().pick=pick;metaSave();}
prop('first_pick',meta().pick);
}
}











function ftueQuit(how,kind,ball){
if(!(FT.active||FT.after)||FT.attempt<1)return false;

if(FT.quit===FT.attempt&&(how!=='quit'||FT.qHow==='quit'))return false;
var w=safe(where,null);

if(!FT.active&&w&& /^(pro_|creator_|mgr_|qp_|card_)/.test(w.scr)){FT.after=false;return false;}
FT.quit=FT.attempt;FT.qHow=String(how||'');
return log('ftue_quit',{how:id(how,12)||'other',step:FT.active?'chase':'after',kind:id(kind||FT.kind,8)||'none',
ball:ball!=null?num(ball,0)|0:FT.ball,screen:w?w.scr:'unknown',secs:FT.t0?Math.round((now()-FT.t0)/1000):0,
from:FT.from,attempt:FT.attempt});
}

function ftueOn(){if(FT.quit===FT.attempt&&FT.qHow!=='quit')FT.quit=0;}
function ftueBall(e){
var st=e.match||{},br=e.ballResult||{},ev=e.events||[],ct=e.contact||null;
FT.ball++;
ftueOn();
var res=ev.indexOf('wicket')>=0||br.dismissal?'out':br.boundary===6?'six':br.boundary===4?'four':br.extrasType?'extra':br.runs>0?'runs':'dot';
var tg=br.timingGrade||(ct&&ct.timing&&ct.timing.grade==='leave'?'leave':ct&&ct.connected===false?'miss':'none');
var legal=st.balls|0,over=legal-(br.legal===false?0:1)<6?1:2;

log('ftue_ball',{ball:FT.ball,legal:legal,over:over,scheme:id(e.scheme,12)||(over===1?'advanced':'swipe'),result:res,runs:(br.runs|0)+(br.extras|0),
timing:id(tg,10)||'none',need:Math.max(0,(st.target|0)-(st.runs|0)),wickets:st.wickets|0,attempt:FT.attempt});
}
function ftueEnd(e){
if(FT.done===FT.attempt&&FT.attempt>0)return;
FT.done=FT.attempt;
var st=e.match||{},won=st.status==='won',stats=st.stats||{};
log('tutorial_complete',{tutorial:'first_chase',won:won,runs:st.runs|0,balls:st.balls|0,wickets:st.wickets|0,sixes:stats.sixes|0,fours:stats.fours|0,
short_by:won?0:Math.max(0,(st.target|0)-(st.runs|0)),attempt:FT.attempt,secs:FT.t0?Math.round((now()-FT.t0)/1000):0,from:FT.from});
FT.active=false;FT.after=true;
ftueResult(won?'won':'lost');
if(won)aha('first_win',{mode:'first_chase'});
}


function store(){try{var S=TC.Saves;if(S&&typeof S.getItem==='function')return S;}catch(e){}return ls();}
var seen=null;
function seenAll(){
if(seen)return seen;
seen={};
try{var s=store(),o=JSON.parse((s&&s.getItem(SEEN_KEY))||'null');if(o&&typeof o==='object')seen=o;}catch(e){seen={};}
return seen;
}
function seenSave(){try{var s=store();if(s)s.setItem(SEEN_KEY,JSON.stringify(seen));}catch(e){}}

var LADDER={school:1,club:2,u19:3,domestic:4,a:5,franchise:6,international:7};
function levelOf(ev){
if(!ev)return null;
var ref=ev.team&&ev.team.ref?String(ev.team.ref):'';
if(/^natA:/.test(ref))return'a';
var l=id(ev.level,20);
return LADDER[l]?l:null;
}
function proStartLevel(p){
if(p.custom&&p.custom.level)return LADDER[id(p.custom.level,20)]?id(p.custom.level,20):'club';
return p.stage==='school'?'school':'club';
}

function proTopLevel(p){
var c=p.contracts||{};
if(capsOf(p).length||c.central)return'international';
if(c.franchise)return'franchise';
if(c.domestic)return'domestic';
return proStartLevel(p);
}
function proRole(p){return p.ratings&&typeof p.ratings.keeping==='number'?'keeper':id(p.role,20)||'unknown';}
function capsOf(p){var c=p.intl&&p.intl.caps,out=[];if(isObj(c))for(var k in c)if(Object.prototype.hasOwnProperty.call(c,k)&&c[k])out.push(k);return out;}

function migratePro(was,x){
if(!was||was.lv!==undefined)return false;
var m=x.stats?x.stats.matches|0:0;
was.lv=LADDER[(was.m|0)>0||m>0?proTopLevel(x):proStartLevel(x)];
was.cu=(x.callups||[]).map(function(c){return String(c&&c.id);}).slice(-30);was.caps=capsOf(x);was.ret=x.retired?1:0;
if((was.m|0)>0)was.fm=1;
if(!was.t)was.t=typeof x.createdAt==='number'&&x.createdAt>0?x.createdAt:now();
return true;
}

function careerSaved(mode,x){
if(!x|| !x.id)return;
var all=seenAll(),k=mode+':'+x.id,was=all[k],season=x.season|0,matches=mode==='pro'?(x.stats?x.stats.matches|0:0):(x.record?x.record.m|0:0);
if(!was){
var rec=all[k]={s:season,m:matches,t:typeof x.createdAt==='number'&&x.createdAt>0?x.createdAt:now()};
if(mode==='pro'){rec.lv=LADDER[matches>0?proTopLevel(x):proStartLevel(x)];rec.cu=(x.callups||[]).map(function(c){return String(c&&c.id);}).slice(-30);rec.caps=capsOf(x);rec.ret=x.retired?1:0;}
if(mode==='manager'){rec.w=x.record?x.record.w|0:0;rec.l=x.record?x.record.l|0:0;}
if(!(matches>0)){
if(mode==='pro'){
log('career_start',{mode:'pro',role:proRole(x),style:id(x.style,20),nation:id(x.nation,8),difficulty:id(x.difficulty,20),pathway:x.custom?'custom':proStartLevel(x),
age:x.age|0,legacy: !!x.legacy,career_n:Object.keys(all).filter(function(q){return q.indexOf('pro:')===0;}).length});
}else{
log('career_start',{mode:'manager',nation:id(x.nation,8),difficulty:id(x.difficulty,20),career_n:Object.keys(all).filter(function(q){return q.indexOf('manager:')===0;}).length});
}
}else rec.fm=1;
var keys=Object.keys(all);
if(keys.length>12)delete all[keys[0]];
seenSave();
careerProps(mode,x);
return;
}
var changed=false;
if(mode==='pro'&&migratePro(was,x))changed=true;
if(mode==='manager'&&was.w===undefined){was.w=x.record?x.record.w|0:0;was.l=x.record?x.record.l|0:0;if((was.m|0)>0)was.fm=1;if(!was.t)was.t=now();changed=true;}
if(season>was.s){
log('season_end',{mode:mode,season:was.s,matches:matches,level_name:mode==='pro'&&was.lv?lvName(was.lv):'none',age:mode==='pro'?x.age|0:0});
was.s=season;changed=true;
}
if(mode==='manager'&&matches>(was.m|0)){
var r=x.record||{},w=r.w|0,l=r.l|0,res=w>(was.w|0)?'won':l>(was.l|0)?'lost':'other';
if(!ended('mgr:'+x.id+':'+matches)){
log('match_end',{mode:'manager',won:res==='won',result:res,season:season,matches:matches,played: !!(MATCH&&MATCH.mode==='manager'),difficulty:id(x.difficulty,20)||'unknown'});
if(MATCH&&MATCH.mode==='manager')matchClose('manager',res);
if(!was.fm){was.fm=1;log('career_first_match',{mode:'manager',mins_from_start:Math.round((now()-(was.t||now()))/60000)});}
if(res==='won')aha('first_manager_win');
}
was.w=w;was.l=l;changed=true;
}
if(matches!==was.m){was.m=matches;changed=true;}
if(mode==='pro'){

var cu=was.cu||(was.cu=[]);
(x.callups||[]).forEach(function(c){
var cid=c&&c.id!==undefined?String(c.id):'';
if(!cid||cu.indexOf(cid)>=0)return;
cu.push(cid);changed=true;
log('career_callup',{level_name:id(c.level,20),format:id(c.format||'any',8),first_ever: !!c.firstEver,recall: !!c.recall,season:season,age:x.age|0});
});
if(cu.length>30)was.cu=cu.slice(-30);
var caps=capsOf(x),had=was.caps||[];
caps.forEach(function(f){
if(had.indexOf(f)>=0)return;
log('career_cap',{format:id(f,8),season:season,age:x.age|0,first: !had.length});
if(!had.length)aha('first_cap');
had.push(f);changed=true;
});
was.caps=had;
if(x.retired&& !was.ret){was.ret=1;changed=true;log('career_retire',{seasons:season,matches:matches,age:x.age|0,level_name:was.lv?lvName(was.lv):'none'});}
}
if(changed)seenSave();
careerProps(mode,x);
}
function lvName(rank){for(var k in LADDER)if(LADDER[k]===rank)return k;return'none';}
function careerProps(mode,x){
if(mode==='pro'){
var rec=seenAll()['pro:'+x.id];
prop('career_role',proRole(x));
prop('career_nation',id(x.nation,8));
prop('career_diff',id(x.difficulty,20)||'unknown');
prop('career_level',rec&&rec.lv?lvName(rec.lv):proStartLevel(x));
}else if(!PROPS.career_role)prop('career_role','manager');
}

function proMatch(p,fm,rep,opts){
if(!p|| !rep)return;
if(rep.absent)return;
var ev=rep.event||{},key='pro:'+p.id+':'+(p.season|0)+':'+(ev.key||'');
if(ended(key))return;
var b=rep.yourBatting||null,w=rep.yourBowling||null,o=opts||{},M=MATCH&&MATCH.mode==='pro'?MATCH:null;
var sim=o.simulated?1:0,simOwn=num(o.simulatedOwnBalls,0)>0?1:0,lvl=levelOf(ev);
var res=rep.won?'won':rep.tied?'tied':rep.drawn?'drawn':'lost',runs=b?b.runs|0:0,wk=w?w.wkts|0:0;
var rating=rep.stories&&typeof rep.stories.rating==='number'?rep.stories.rating:null;
var par={mode:'pro',won: !!rep.won,result:res,simulated: !!sim,own_balls_simmed: !!simOwn,format:id(ev.format,8),level_name:lvl||id(ev.level,20)||'none',
knockout: !!ev.knockout,runs:runs,balls:b?b.balls|0:0,out: !!(b&& !b.notOut&&b.balls>0),wickets:wk,overs_balls:w?w.balls|0:0,
perf:num(rep.perf,0),potm: !!(rep.potm&&rep.potm.isYou),skips_turn:M?M.skips.turn:0,skips_rest:M?M.skips.rest:0,
hundred:runs>=100,five_for:wk>=5,injured: !!(rep.formInfo&&rep.formInfo.injury),season:p.season|0,matches:p.stats?p.stats.matches|0:0,
difficulty:id(p.difficulty,20)};
if(rating!==null)par.rating=rating;
log('match_end',par);
if(M)matchClose('pro',res);

var dl=safe(function(){return rep.stories.rival.duel;},null);
if(dl&&dl.id)log('rival_duel',{kind:id(dl.id,16),result:id(dl.status,10)||'other',simulated: !!sim,format:par.format,level_name:par.level_name});
var all=seenAll(),rec=all['pro:'+p.id];
if(rec){
migratePro(rec,p);
if(!rec.fm){rec.fm=1;log('career_first_match',{mode:'pro',mins_from_start:Math.round((now()-(rec.t||now()))/60000),simulated: !!sim,level_name:lvl||'none',session_n:SES.n});}
if(lvl&&LADDER[lvl]>(rec.lv|0)){
rec.lv=LADDER[lvl];
log('level_up',{level:rec.lv,level_name:lvl,character:'pro',season:p.season|0,age:p.age|0,matches:par.matches});
prop('career_level',lvl);
if(lvl==='club')aha('first_club');
}
seenSave();
}
if(rep.formInfo&&rep.formInfo.injury)log('career_injury',{kind:id(rep.formInfo.injury.kind,20),out:rep.formInfo.injury.out|0,level_name:lvl||'none',season:p.season|0});
if(!sim){
aha('first_career_match');
if(rep.won)aha('first_win',{mode:'pro'});
if(runs>=50)aha('first_fifty',{mode:'pro'});
if(runs>=100)aha('first_hundred',{mode:'pro'});
if(wk>=5)aha('first_five_for',{mode:'pro'});
if(rep.trophy)aha('first_trophy',{mode:'pro'});
}
}


var G0={live:null,init:false};
function wireGame(){
var g=G();
if(!g|| !fn(g,'on')||G0.init)return;
G0.init=true;
g.on('tutorial_done',function(e){log('nets_tutorial_complete',{skipped: !!(e&&e.skipped)});});
g.on('bat_controls',function(e){if(e&&e.scheme){log('bat_controls',{scheme:id(e.scheme,12),from:id(e.from||'settings',12)});prop('bat_scheme',e.scheme==='advanced'||e.scheme==='swipe'?e.scheme:'normal');}});
g.on('ftue',function(e){ftueNote(e);});
g.on('settings',function(e){settingsChanged(e);});
g.on('full_skip',function(e){if(MATCH&&e){var k=e.kind==='turn'||e.kind==='rest'?e.kind:'other';MATCH.skips[k]++;}});

g.on('sim_stop',function(e){STOP.id=id(e&&e.id,16)||'unknown';feature('sim_stop',{option:STOP.id});});
g.on('match_start',function(e){
if(!e||e.resumed)return;
var mode=modeOf(e),cfg=e.cfg||{};
if(mode==='adv_practice'||mode==='first_chase'||mode==='ftue_lesson')return;
FT.after=false;FT.active=false;
var dff=id(cfg.difficulty||safe(function(){return G().getSettings().difficulty;},''),20);
matchOpen(mode,{diff:dff||'unknown',scheme:PROPS.bat_scheme||'normal'});
log('match_start',{mode:mode,difficulty:dff,overs:num(cfg.overs,0),scheme:PROPS.bat_scheme||'normal',session_n:SES.n});
if(mode==='daily')log('daily_challenge_start',{});
});

g.on('ball',function(e){
var cfg=e&&e.cfg;
if(cfg&&cfg.ftue&& !(cfg.modes&&(cfg.modes.advTry||cfg.modes.lesson)))ftueBall(e);
});
g.on('ball_live',function(e){
if(!e)return;
if(e.full){
var fm=safe(function(){return G().fullMatch();},null);
if(fm&&fm!==G0.live){G0.live=fm;matchOpen(e.full,{diff:PROPS.career_diff||'unknown',scheme:PROPS.bat_scheme||'normal'});log('match_start',{mode:e.full,difficulty:PROPS.career_diff||'unknown',scheme:PROPS.bat_scheme||'normal',session_n:SES.n});}
}
if(MATCH&&(e.batting||e.bowling))ballTally(MATCH,e);
if(e.bot|| !e.batting)return;
var br=e.ballResult||{},md=e.full||(FT.active?'first_chase':id(e.mode,20)||'quick');
if(br.boundary===6)aha('first_six',{mode:md});
if(br.timingGrade==='perfect')aha('first_perfect',{mode:md});
});
g.on('match_end',function(e){
if(!e)return;
var mode=modeOf(e),st=e.match||{};
if(mode==='adv_practice'||mode==='ftue_lesson')return;
if(mode==='first_chase'){if(!ended(st))ftueEnd(e);return;}
if(ended(st))return;
var stats=st.stats||{},res=resultOf(st),M=MATCH;
log('match_end',{mode:mode,won: !!e.won,result:res,simulated: !!e.simmed,runs:st.runs|0,balls:st.balls|0,wickets:st.wickets|0,target:st.target|0,
short_by:res==='lost'&&st.target?Math.max(0,(st.target|0)-(st.runs|0)):0,sixes:stats.sixes|0,fours:stats.fours|0,
difficulty:id(st.difficultyId||(e.cfg&&e.cfg.difficulty),20),secs:M?Math.round((now()-M.t0)/1000):0});
if(M)matchClose(mode,res);
if(e.won&& !e.simmed)aha('first_win',{mode:mode});
if(!e.simmed&&(st.runs|0)>=50&&mode!=='nets')aha('first_fifty',{mode:mode});
});
}


var SET_KEYS={difficulty:1,sound:1,cbTiming:1,largeText:1,quality:1,fps:1,pace:1,loftMode:1,controlSize:1,aimStick:1,skipIntros:1,shortCelebrations:1,
simSpeed:1,haptics:1,tvReplays:1,ceremony:1,bcGraphics:1,clips:1,fieldAlerts:1,toss:1,capCalls:1,swapSides:1,leftHanded:1,fixedSides:1,ultraSlow:1,
camera:1,assist:1,running:1};
function volBand(v){return bucket(num(v,0),[0,0.34,0.67],['off','low','mid','high']);}


function setLog(setting,value){log('settings_change',{setting:setting,value:value,choice:value});}
function settingsChanged(e){
if(!e|| !e.keys|| !e.keys.length)return;
var s=e.settings||{},b=e.before||{};
e.keys.forEach(function(k){
if(!SET_KEYS[k]){

if((k==='volume'||k==='musicVolume'||k==='crowdVolume')&&volBand(s[k])!==volBand(b[k]))setLog(snake(k),volBand(s[k]));
return;
}
var v=s[k];
setLog(snake(k),typeof v==='boolean'?(v?'on':'off'):id(v===null||v===undefined?'none':v,20));
});
syncProps();
}


var TK={had:null,gh:null,inCall:0,ads:0,src:null,acc:0,shopCtx:'shop'};
function tk(){var S=St();return S?safe(function(){return S.tickets();},null):null;}
function placementOf(pl){var s=String(pl||'tickets');return id(s.split(':')[0],20)||'tickets';}
function earn(cur,n,source){if(n>0)log('earn_virtual_currency',{virtual_currency_name:cur,value:n,source:id(source,20)||'other'});}

function given(n){if(!(n>0))return;if(TK.src)TK.acc+=n;else earn('match_tickets',n,'gift');}
function ticketOut(ctx){
var m=meta(),p=ctx&&ctx.p;
log('ticket_out',{mins_since_refill:m.refill>0?Math.round((now()-m.refill)/60000): -1,matches_since_refill:m.spent|0,outs:(m.outs|0)+1,
season:p?p.season|0:0,level_name:p?(PROPS.career_level||'none'):'none',ad_ready:adReady('tickets')});
m.outs=(m.outs|0)+1;metaSave();
}
function adReady(pl,ctx){var S=St();return!!safe(function(){return S.adReady(pl,ctx).ok;},false);}

function haveTk(t){
if(!t||t.unlimited){TK.had=null;return;}
TK.had={n:t.n,sp:t.spare|0};
var m=meta();
if(!m.tk||m.tk.n!==t.n||m.tk.sp!==(t.spare|0)){m.tk={n:t.n,sp:t.spare|0};metaSave();}
}

function ticketsLook(){
var t=tk();
if(!t||t.unlimited){TK.had=null;return;}
if(TK.inCall||TK.ads){haveTk(t);return;}
var h=TK.had;
if(h&&t.n>h.n){earn('match_tickets',t.n-h.n,'refill');meta().refill=now();meta().spent=0;metaSave();}
haveTk(t);
}
function gamesLook(){
var S=St(),gm=S?safe(function(){return S.games();},null):null;
if(!gm||gm.unlimited){TK.gh=null;return;}
if(!TK.inCall&& !TK.ads&&TK.gh!==null&&gm.n>TK.gh)earn('play_now_games',gm.n-TK.gh,'refill');
TK.gh=gm.n;
}


function wrap(obj,name,after,before){
if(!obj||typeof obj[name]!=='function'||obj[name].__an)return false;
var orig=obj[name];
var w=function(){
var pre=null,r,threw=true;
if(before){try{pre=before.apply(null,arguments);}catch(e){pre=null;}}
try{r=orig.apply(this,arguments);threw=false;}
finally{try{after(threw?undefined:r,arguments,pre,threw);}catch(e2){}}
return r;
};
w.__an=true;w.__orig=orig;
obj[name]=w;
return true;
}
function thenDo(r,ok){if(r&&typeof r.then==='function')r.then(function(v){try{ok(v);}catch(e){}},function(){});}
function wireStore(){
var S=St();
if(!S||S.__an)return;
S.__an=true;
var pre=function(){var t=tk();TK.inCall++;return t?{n:t.n,sp:t.spare|0,un:t.unlimited}:null;};
wrap(S,'careerStart',function(r,a,b){
TK.inCall=Math.max(0,TK.inCall-1);
var t=tk();
if(r&&r.spent){
var m=meta();m.spent=(m.spent|0)+1;metaSave();
log('spend_virtual_currency',{virtual_currency_name:'match_tickets',value:1,item_name:'career_match',left:t?t.n:0});
if(b&&t&&b.sp>(t.spare|0))earn('match_tickets',b.sp-(t.spare|0),'spare');
if(t&& !t.unlimited&&t.n<=0)ticketOut(a[0]);
}


if(r&&r.ok&&r.free==='house'){
var hp=a[0]&&a[0].p;
log('on_the_house',{career_matches:hp&&hp.stats?hp.stats.matches|0:0,season:hp?hp.season|0:0,diff:id(hp&&hp.difficulty,12)||'none',
outs:meta().outs|0,install_days:daysSinceInstall(),grace:num(S.WALL_GRACE,1)});
}
haveTk(t);
},pre);
wrap(S,'giveTickets',function(r){TK.inCall=Math.max(0,TK.inCall-1);if(r&&r.given>0)given(r.given);haveTk(tk());},function(){TK.inCall++;return null;});
wrap(S,'gameStart',function(r,a){
TK.inCall=Math.max(0,TK.inCall-1);
var o=a[0]||{};
if(r&&r.ok&&r.free==='held'){
log('spend_virtual_currency',{virtual_currency_name:'play_now_games',value:1,item_name:id(o.mode||(o.id?String(o.id).split('-')[0]:'game'),20)||'game',left:r.n|0});
var gm=safe(function(){return S.games();},null);
if(gm&& !gm.unlimited&&gm.n<=0)log('games_out',{ad_ready:adReady('games')});
}
var g2=safe(function(){return S.games();},null);
TK.gh=g2&& !g2.unlimited?g2.n:null;
},function(){TK.inCall++;return null;});
wrap(S,'watchAd',function(r,a,b){
var pl=placementOf(a[0]),t0=now();
TK.ads++;
log('ad_start',{placement:pl,session_n:SES.n});
var done=false,fin=function(){if(!done){done=true;TK.ads=Math.max(0,TK.ads-1);}};
if(!r||typeof r.then!=='function'){fin();return;}
r.then(function(v){
fin();
v=v||{};
var result=v.rewarded?'rewarded':id(v.why||'none',20)||'none';
log('ad_result',{placement:pl,result:result,granted: !!v.granted,secs:Math.round((now()-t0)/1000)});
if(v.rewarded){var m=meta();m.ads=(m.ads|0)+1;metaSave();prop('ad_watcher',bucket(m.ads,[0,1,5],['0','1','2_5','6_plus']));}
if(v.granted){
var t=tk();
if(pl==='tickets'||pl==='tickets2'){if(b&&t&& !t.unlimited)earn('match_tickets',(t.n+(t.spare|0))-(b.n+b.sp),'advert');}
else if(pl==='games')earn('play_now_games',safe(function(){return S.GAMES_AD;},3)||3,'advert');
haveTk(t);
var gm=safe(function(){return S.games();},null);
TK.gh=gm&& !gm.unlimited?gm.n:null;
}
},function(){fin();log('ad_result',{placement:pl,result:'failed',granted:false,secs:Math.round((now()-t0)/1000)});});
},function(){var t=tk();return t?{n:t.n,sp:t.spare|0}:null;});
wrap(S,'buy',function(r,a){


var item=id(a[0],30)||'unknown',ctx=a[1]==='retry'?id(String(TK.shopCtx).slice(0,14)+'_retry',20):TK.shopCtx;
log('purchase_start',{item_id:item,context:ctx});
thenDo(r,function(v){
v=v||{};
var result=v.ok?(v.already?'already':'done'):id(v.error||'failed',20)||'failed';
log('purchase_result',{item_id:id(v.kind||item,30),result:result,context:ctx});
if(v.ok&& !v.already){meta().paid=1;metaSave();aha('first_purchase',{item_id:id(v.kind||item,30)});}
syncProps();
});
});


wrap(S,'restore',function(r){
var asked=now()-TAP.at<3000;
thenDo(r,function(v){
v=v||{};
var got=v.restored?v.restored.length|0:0,lost=v.revoked?v.revoked.length|0:0;
if(asked||got||lost)log('restore_purchases',{result:v.ok?'ok':id(v.error||'failed',20),restored:got,revoked:lost,asked:asked});
syncProps();
});
});
if(fn(S,'on'))S.on(function(x){
var w=x&&x.what;
if(w==='tickets')ticketsLook();
else if(w==='games')gamesLook();
else if(w==='ent'||w==='entitlements'||w==='owned'){syncProps();internalSync();}
else if(w==='ads')pump();




else if(w==='ad_load_fail')log('ad_load_fail',{why:id(x.why||'error',12)||'error',sdk_err:num(x.code,0)|0,tries:num(x.tries,0)|0,
net_checked:x.checked===1||x.checked===0?x.checked: -1});
else if(w==='ad_late'){
log('ad_reward_late',{placement:placementOf(x.placement),how:id(x.how||'late',10)||'late'});
var ml=meta();ml.ads=(ml.ads|0)+1;metaSave();prop('ad_watcher',bucket(ml.ads,[0,1,5],['0','1','2_5','6_plus']));
haveTk(tk());
}
});

var m0=meta();
if(isObj(m0.tk))TK.had={n:m0.tk.n|0,sp:m0.tk.sp|0};
if(!(m0.refill>0)){m0.refill=m0.inst;metaSave();}
ticketsLook();
var g0=safe(function(){return S.games();},null);
TK.gh=g0&& !g0.unlimited?g0.n:null;
}


function storeCard(kind,o){
try{
o=o||{};
var S=St(),ctx=o.p?{p:o.p}:undefined;
if(kind==='tickets'){
var t=safe(function(){return S.tickets(undefined,ctx);},null)||{},deals=safe(function(){return S.ticketDeals(ctx);},null)||[];
var full=safe(function(){return S.products().filter(function(x){return x.kind==='full';})[0];},null);
var r1=safe(function(){return S.adReady('tickets',ctx);},null)||{},r2=deals.length>1?safe(function(){return S.adReady('tickets2',ctx);},null)||{}:null;
log('ticket_wall_view',{tickets:t.n|0,spare:t.spare|0,max:t.max|0,wait_mins:Math.ceil(num(t.msLeft,0)/60000),ad_ready: !!r1.ok,deal_ready: !!(r2&&r2.ok),
full_offered: !!(full&&full.offered),outs:meta().outs|0,season:o.p?o.p.season|0:0});
log('ad_offer_view',{placement:'tickets',ready: !!r1.ok,why:id(r1.why||'ok',12)});
if(r2)log('ad_offer_view',{placement:'tickets2',ready: !!r2.ok,why:id(r2.why||'ok',12)});
return;
}
var card={games:'games_wall',challenge:'challenge_retry',manager:'manager_gate'}[kind]||id(kind,20)||'card',par={card:card};
if(kind==='games'){var rg=safe(function(){return S.adReady('games');},null)||{};par.ad_ready= !!rg.ok;log('ad_offer_view',{placement:'games',ready: !!rg.ok,why:id(rg.why||'ok',12)});}
if(kind==='challenge'){var rc=safe(function(){return S.adReady('challenge:'+(o.id||'x'));},null)||{};par.ad_ready= !!rc.ok;log('ad_offer_view',{placement:'challenge',ready: !!rc.ok,why:id(rc.why||'ok',12)});}
if(kind==='shop'){
TK.shopCtx=id(o.context||'shop',20)||'shop';
var E=safe(function(){return S.entitlements();},null)||{};
log('shop_view',{context:TK.shopCtx,focus:id(o.focus||'none',20),billing:id(safe(function(){return S.billingState();},'web'),12),owned_full: !!E.full,owned_manager: !!E.manager});
return;
}
if(kind==='manager')TK.shopCtx='manager';
if(kind==='full_moment')par.trigger=id(o.trigger,12);
log('store_card_view',par);
}catch(e){}
}


function dailyResult(r,got){
if(!r)return;
(r.completed||[]).forEach(function(m){if(m)log('daily_mission_done',{mission:id(m.type,24),slot:id(m.slot,8),left:r.left|0,all_done:(r.left|0)===0});});
if(r.streakDay){log('daily_streak',{days:r.streakDay.n|0,top:r.streakDay.top|0});if((r.streakDay.n|0)>=3)aha('streak_3');}
if(got)earn('match_tickets',got,'missions');
}
function wireDaily(){
var D=TC.Daily;
if(!D||D.__an)return;
D.__an=true;
['claimOpen','afterMatch','challengePlayed'].forEach(function(k){
if(!fn(D,k))return;
var orig=D[k];
D[k]=function(){
var self=this,args=arguments,r=null;
var was=TK.src,acc0=TK.acc;
TK.src=k;TK.acc=0;
try{r=orig.apply(self,args);}
finally{
var got=TK.acc;
TK.src=was;TK.acc=acc0;
try{
if(k==='claimOpen'){
if(r){
log('daily_reward',{kind:id(r.kind,12),away:r.away|0,tickets:r.tickets|0,streak:r.streak?r.streak.n|0:0,school: !!r.school});
if(got)earn('match_tickets',got,r.kind==='welcome'?'welcome_back':'daily_reward');
}
}else dailyResult(r,got);
}catch(e){}
}
return r;
};
});
wrap(D,'restoreStreak',function(r){thenDo(r,function(v){v=v||{};log('streak_restore',{ok: !!v.ok,how:id(v.how||v.why||'none',12),days:v.n|0});});});
}


function hash(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=(h+((h<<1)+(h<<4)+(h<<7)+(h<<8)+(h<<24)))>>>0;}return h>>>0;}
var ERRS={};
function wireMisc(){

var EL=TC.ErrorLog;
wrap(EL,'add',function(r,a){
var msg=String(a[0]||''),where0=String(a[1]||'');
if(!msg)return;
SES.errors++;
var kind=(/^(TypeError|RangeError|ReferenceError|SyntaxError|EvalError|URIError|SecurityError|QuotaExceededError|NotAllowedError|AbortError)/.exec(msg)||[])[1]||'other';
var sig=hash(where0+'|'+msg.slice(0,80))%1000000;
if(ERRS[sig])return;
ERRS[sig]=1;
log('game_error',{kind:id(kind,24),where:id(where0,30)||'none',sig:sig,n:SES.errors,screen:SCR.cur||'unknown'});
});

var SH=TC.Share;
wrap(SH,'file',function(r,a){
var mime=String(a[2]||(a[0]&&a[0].type)||''),kind= /^video/.test(mime)?'clip': /^image/.test(mime)?'image': /json/.test(mime)?'bug_report':'file';
thenDo(r,function(how){if(how!=='cancelled'&&how!=='failed')log('share',{method:id(how,12),content_type:kind});});
});
wrap(SH,'message',function(r){thenDo(r,function(how){if(how!=='cancelled'&&how!=='failed')log('share',{method:id(how,12)||'native',content_type:'message'});});});
wrap(TC.Modes,'share',function(){log('share',{method:'native',content_type:'challenge'});});

var Nf=TC.Notify;
wrap(Nf,'ask',function(r){thenDo(r,function(v){log('notify_permission',{result:id(v,12)||'none'});syncProps();});});
wrap(Nf,'decline',function(){log('notify_permission',{result:'declined'});syncProps();});
wrap(Nf,'setEnabled',function(r,a){setLog('reminders',a[0]?'on':'off');syncProps();});


wrap(Nf,'noteAsk',function(r,a){log('notif_ask',{moment:id(a[0],12)||'none',answer:id(a[1],12)||'none'});});
wrap(Nf,'noteRoute',function(r,a){log('notif_route',{route:id(String(a[0]||'').split(':')[0],12)||'none',landed:id(a[1],12)||'none'});});

wrap(TC.ModesUI,'openDaily',function(r,a){var o=a[0]||{};log('daily_challenge_open',{from:id(o.from||'hub',12)||'hub'});});

wrap(TC.StoreUI,'bonusButton',function(r,a){if(r)log('ad_offer_view',{placement:placementOf(a[0]&&a[0].placement),ready:true,why:'ok'});});

var g=G();
wrap(g,'init',function(r){
thenDo(r,function(){
var m=meta();
var ar={boot_ms:Math.round(perf()),device_tier:deviceTier(),first_launch: !!m.fresh,webview:webviewMajor(),session_n:SES.n};


var lf=safe(function(){return TC.Main.longFrames();},null);
if(lf&&typeof lf.n==='number'){ar.long_frames=lf.n;ar.worst_ms=Math.round(num(lf.worst,0));}
log('app_ready',ar);
PERF.ready=true;
syncProps();
sample();
});
});
}





function saveFail(e){
if(!e)return;
var k=String(e.key||''),what= /^tonk\.pro\.v1/.test(k)?'pro'+(/\.bak/.test(k)?'_bak':''): /^tonk\.world\.v1/.test(k)?'world'
: /^tonk\.mgr\./.test(k)?'mgr': /^tonk\.pro\.live/.test(k)?'pro_live': /^tonk\.modes\./.test(k)?'modes':id(k.replace(/^tonk\./,''),16)||'other';
var x={kind:id(e.kind,10)||'write',what:what,store:id(e.store,6)||'ls',screen:SCR.cur||'unknown'};
if(e.error)x.err=id(e.error,/^load_/.test(String(e.kind))?60:24);
if(typeof e.size==='number')x.kb=Math.round(e.size/1024);
if(e.fails)x.fails=e.fails|0;
if(e.kind==='kept')x.lost=e.lost|0;
if(e.kind==='behind'){x.lost=e.lost|0;x.seasons=e.seasons|0;if(e.status)x.status=id(e.status,10);}


if(/^load_/.test(String(e.kind))){if(e.from)x.from=id(e.from,8);if(e.status)x.status=id(e.status,10);}
log('save_fail',x);
}





function catchTry(o){
if(!o)return;
var x={kind:id(o.kind,10)||'regular',result:id(o.result,10)||'missed',caught: !!o.caught,level:id(o.level,14)||'regulation',
source:o.source==='nets'?'nets':'match'};
if(typeof o.offsetMs==='number'&&isFinite(o.offsetMs))x.at_ms=Math.max(-3000,Math.min(3000,Math.round(o.offsetMs/10)*10));
log('catch_try',x);
}
function wireSaves(){
var Sv=TC.Saves;
if(!Sv|| !fn(Sv,'on')||Sv.__an)return;
Sv.__an=true;
Sv.on('trouble',function(e){saveFail(e);});
}
function wireEvents(){
wireSaves();
var E=TC.Events;
if(!E|| !fn(E,'on')||E.__an)return;
E.__an=true;
E.on('pro:save',function(p){if(p&&p.stats)careerSaved('pro',p);});
E.on('mgr:save',function(m){if(m)careerSaved('manager',m);});

E.on('mgr:charter',function(o){
if(!o)return;
if(o.kind==='pick')log('charter_pick',{charter:id(o.id,12),season:o.season|0,change: !!o.change,again: !!o.again,first: !!o.first});
else if(o.kind==='kept')log('charter_kept',{charter:id(o.id,12),season:o.season|0,seasons:o.seasons|0,met: !!o.met,met_now: !!o.met_now});
});
E.on('pro:match',function(p,fm,rep,opts){proMatch(p,fm,rep,opts);});

E.on('pro:behind',function(o){
if(!o)return;
saveFail({kind:'behind',key:'tonk.pro.v1',store:'load',lost:o.matches|0,seasons:o.seasons|0,status:o.status});
});


E.on('world:behind',function(o){
if(!o)return;
saveFail({kind:'behind',key:'tonk.world.v1',store:'load',lost:o.lost|0,seasons:o.seasons|0});
});

var loadFail=function(key){
return function(o){
if(!o)return;
var why=String(o.why||'unknown')+(o.err?' '+String(o.err):'')+(!o.why&&o.notes&&o.notes.length?' '+o.notes[0]:'');
saveFail({kind:o.status==='lost'||o.status==='world'?'load_lost':o.status==='restored'?'load_rest':'load_fix',key:key,store:'load',error:why.replace(/[^A-Za-z0-9]+/g,'_'),from:o.from,status:o.status});
};
};
E.on('pro:loadfail',loadFail('tonk.pro.v1'));
E.on('mgr:loadfail',loadFail('tonk.mgr.v1'));
E.on('career:loadfail',loadFail('tonk.career.v1'));
E.on('cloud:kept',function(o){
if(!o)return;
saveFail({kind:'kept',key:o.kind==='mgr'?'tonk.mgr.v1':'tonk.pro.v1',store:'cloud',lost:Math.max(0,(o.here|0)-(o.there|0))});
});

E.on('pro:class',function(o){if(o&&o.kind)log('class_moment',{kind:id(o.kind,20),season:o.season|0});});


E.on('catch:try',function(o){catchTry(o);});

E.on('learn:open',function(o){log('learn_open',{source:id(o&&o.source,20)||'title'});});
E.on('learn:video',function(o){log('how_to_bat_video',{source:id(o&&o.source,20)||'title'});});
E.on('practise:done',function(o){
if(!o)return;
log('practise_ball',{source:id(o.source,16)||'quick',result:Math.max(0,o.middled|0),balls:Math.max(0,o.balls|0),how:id(o.how,8)||'done'});
});


E.on('callback:shown',function(o){if(o)log('callback_shown',{how:id(o.how,14)||'out',balls:Math.max(0,o.balls|0),runs:Math.max(0,o.runs|0)});});
E.on('callback:back',function(o){log('callback_back',{how:id(o&&o.how,14)||'out'});});
E.on('callback:end',function(o){if(o)log('callback_end',{balls:Math.max(0,o.faced|0),runs:Math.max(0,o.runs|0),result:o.out?'out':'not_out'});});


E.on('drinks:break',function(o){
if(!o)return;
var dp={balls:Math.max(0,o.balls|0),every:Math.max(0,o.every|0),difficulty:id(o.diff,12)||'normal',mode:id(o.mode,16)||'quick',breaks:Math.max(0,o.breaks|0)};
if(o.at==='end')dp.where='end';
log('drinks_break',dp);
});
E.on('drinks:ad',function(o){
if(!o)return;
log('drinks_ad',{result:id(o.result,12)||'shown',secs:Math.max(0,Math.min(600,o.secs|0)),difficulty:id(o.diff,12)||'normal'});
});
E.on('drinks:fail',function(o){
if(!o)return;
log('drinks_ad_fail',{why:id(o.why,12)||'none',where:o.at==='continue'?'continue':o.at==='end'?'end':'over',difficulty:id(o.diff,12)||'normal'});
});
E.on('drinks:full',function(o){log('drinks_full_tap',{difficulty:id(o&&o.diff,12)||'normal'});});


E.on('postad:card',function(o){
if(!o)return;
log('postmatch_ad_card',{mode:id(o.mode,16)||'quick',big:id(o.big,12)||'none',secs:Math.max(0,Math.min(36000,o.secs|0)),matches:Math.max(0,o.m|0)});
});
E.on('postad:ad',function(o){
if(!o)return;
log('postmatch_ad',{result:id(o.result,12)||'shown',secs:Math.max(0,Math.min(600,o.secs|0)),mode:id(o.mode,16)||'quick'});
});
E.on('postad:fail',function(o){
if(!o)return;
log('postmatch_ad_fail',{why:id(o.why,12)||'none',where:o.at==='continue'?'continue':'end',mode:id(o.mode,16)||'quick'});
});
E.on('postad:skip',function(o){
if(!o)return;
log('postmatch_ad_skip',{why:id(o.why,12)||'other',mode:id(o.mode,16)||'quick',big:id(o.big,12)||'none',secs:Math.max(0,Math.min(36000,o.secs|0)),matches:Math.max(0,o.m|0)});
});
E.on('postad:full',function(o){log('postmatch_full_tap',{mode:id(o&&o.mode,16)||'quick'});});

E.on('ads:skip',function(o){
if(!o)return;
log('ad_skip_coins',{placement:id(o.placement,20)||'other',coins:Math.max(0,o.coins|0),kind:o.kind==='forced'?'forced':'rewarded'});
});


E.on('coins:earned',function(o){
if(!o|| !(o.n>0))return;
log('coin_earned',{source:id(o.source,12)||'other',coins:Math.max(0,o.n|0),balance:Math.max(0,o.bal|0)});
});
E.on('coins:spent',function(o){
if(!o|| !(o.n>0))return;
log('coin_spent',{item_id:id(o.item,20)||'other',coins:Math.max(0,o.n|0),balance:Math.max(0,o.bal|0)});
});
E.on('coins:bought',function(o){
if(!o)return;
log('item_bought',{item_id:id(o.item,20)||'other',tier:id(o.tier,12)||'plain',coins:Math.max(0,o.price|0),days:Math.max(0,o.days|0)});
});

E.on('coins:granted',function(o){
if(!o||o.reason!=='prereg')return;
log('prereg_reward',{item_id:id(o.item,20)||'dayone'});
});
E.on('daily:record',function(o){
if(!o)return;
var r=o.result||{};
log('daily_challenge_played',{stars:o.stars|0,won: !!o.won,first: !!r.first,new_best: !!r.newBest,streak:r.streak|0,tries:r.tries|0});
if(o.won)aha('first_daily_win');
});
}


var SKIPS={'moment-skip':'moment','press-skip':'press','doc-skip':'documentary'};
var TAP={at:0};


function tapNoFid(t){
if(!t|| !t.classList|| !fn(t.classList,'contains'))return;
if(t.classList.contains('st-modal')){
var cd=fn(t,'querySelector')?t.querySelector('.st-card'):null,cls=cd?String(cd.className||''):'';
if(/st-card--out\b/.test(cls)&& !/st-card--games\b/.test(cls))log('ticket_wall_tap',{option:'scrim'});
else if(cd){var m= /st-card--(games|tix|shop|info|daily|gate|retry|moment)\b/.exec(cls.indexOf('st-card--games')>=0?'st-card--games':cls.indexOf('st-card--tix')>=0?'st-card--tix':cls);log('store_card_tap',{card:m?CARD_NAMES[m[1]]:'card',option:'scrim'});}
return;
}
var mb=fn(t,'closest')?t.closest('.ft-more-b'):null;
if(mb)feature('what_next_more',{});
}
function onClick(ev){
try{
var t=ev&&ev.target,b=t&&fn(t,'closest')?t.closest('[data-fid]'):null;
TAP.at=now();
sampleSoon();
if(!b){tapNoFid(t);return;}
var fid=String(b.getAttribute('data-fid')||'');
if(!/^[a-z0-9-]{1,40}$/.test(fid))return;
if(SKIPS[fid]){log('story_skip',{what:SKIPS[fid],screen:SCR.cur||'unknown'});return;}


if(fid==='simstop-play'||fid==='simstop-keep'){choose('sim_stop',fid==='simstop-play'?'play':'keep',{option:STOP.id||'unknown'});return;}
if(fid==='night-watch'){choose('awards_night','watch_again',{});return;}
var card=fn(b,'closest')?b.closest('.st-card'):null;
if(!card)return;
var cls=String(card.className||''),opt=id(fid.replace(/^st-/,''),30);


if(b.classList&&b.classList.contains('is-wait'))opt=id(opt+'_wait',30);
if(/st-card--out\b/.test(cls)&& !/st-card--games\b/.test(cls))log('ticket_wall_tap',{option:opt});
else{var m= /st-card--(games|tix|shop|info|daily|gate|retry|moment)\b/.exec(cls.indexOf('st-card--games')>=0?'st-card--games':cls.indexOf('st-card--tix')>=0?'st-card--tix':cls);log('store_card_tap',{card:m?CARD_NAMES[m[1]]:'card',option:opt});}
}catch(e){}
}


var BEAT={t:0,n:0};
function beat(){
try{
if(root.document&&root.document.hidden)return;
var w=sample();
perfBeat(w);
perfScreen(w);
vitalsPoll();
pump();
crashKeys();
if(++BEAT.n%15===0){syncProps();var m=meta();m.last=now();metaSave();wireFeatures();}
}catch(e){}
}









var CRASH={n:0,seen:{},keys:''};
var CRASH_MAX=5;
function crashNat(){try{var n=root.TonkNative;return n&&typeof n.crashReport==='function'?n:null;}catch(e){return null;}}
function crashScrub(m){
return String(m===null||m===undefined?'':m).replace(/https?:\/\/\S+/g,'').replace(/(["'`])[^"'`]*\1/g,'$1$1').replace(/\S+@\S+/g,'')
.replace(/\d{5,}/g,'#').replace(/\s+/g,' ').replace(/^\s+|\s+$/g,'').slice(0,120);
}
function crashStack(s){
var out=[],lines=String(s||'').split('\n');
for(var i=0;i<lines.length&&out.length<6;i++){
var m= /([A-Za-z0-9_$.<>]+)?[^\s()@]*?[@( ]*(?:[a-z]+:\/\/)?[^\s()]*?([A-Za-z0-9_.\-]+\.js):(\d+)/.exec(lines[i]);
if(m)out.push((m[1]&&m[1]!=='at'?m[1]:'anonymous')+'@'+m[2]+':'+m[3]);
}
return out.join('\n');
}
function crashBox(){var B=TC.BugReport;return B&&fn(B,'keys')?safe(function(){return B.keys();},null):null;}
function crashFields(k){
var w=safe(function(){return where();},null);
k=k||crashBox();
return{ver:String(TC.VERSION||'unknown').slice(0,24),tier:id(deviceTier(),16)||'unknown',screen:id(w&&w.scr,32)||id(SCR.cur,32)||'unknown',
mode:id(k&&k.mode,16)||'unknown'};
}

function crashCrumbs(){
var B=TC.BugReport,c=B&&fn(B,'crumbs')?safe(function(){return B.crumbs(25);},null):null,out=[],n=0;
if(!c|| !c.length)return out;
for(var i=0;i<c.length&&i<25;i++){
var s=String(c[i]).replace(/https?:\/\/\S+/g,'').replace(/\S+@\S+/g,'').replace(/\d{5,}/g,'#').slice(0,100);
if(n+s.length>2400)break;
n+=s.length;out.push(s);
}
return out;
}

function crashKeys(){
var N=crashNat();
if(!N||state()!=='on')return false;
var f=crashFields(),k=f.ver+'|'+f.tier+'|'+f.screen+'|'+f.mode;
if(k===CRASH.keys)return false;
CRASH.keys=k;
return safe(function(){return!!N.crashReport(JSON.stringify(f));},false);
}

function crash(msg,stack){
var N=crashNat();
if(!N||state()!=='on')return false;
var m=crashScrub(msg);
if(!m|| /^script error\.?$/i.test(m)|| /ResizeObserver loop/i.test(m))return false;
if(CRASH.seen[m]||CRASH.n>=CRASH_MAX)return false;
CRASH.seen[m]=1;CRASH.n++;
var bk=crashBox(),f=crashFields(bk);f.msg=m;f.stack=crashStack(stack);
if(bk){f.game_state=String(bk.game_state||'none').replace(/[^A-Za-z0-9_.:+-]+/g,'_').slice(0,24);f.match=String(bk.match||'none').replace(/[^A-Za-z0-9_.:+-]+/g,'_').slice(0,32);}
var cr=crashCrumbs();
if(cr.length)f.crumbs=cr;
return safe(function(){return!!N.crashReport(JSON.stringify(f));},false);
}
function wireCrash(){
if(!fn(root,'addEventListener'))return;
root.addEventListener('error',function(ev){
if(!ev|| !ev.message)return;
crash(ev.message,ev.error&&ev.error.stack);
},false);
root.addEventListener('unhandledrejection',function(ev){
var r=ev&&ev.reason;
crash('Unhandled promise: '+(r&&r.message?r.message:r),r&&r.stack);
},false);
}




var RV={wired:false};
function wireReview(){
var Rv=TC.Review;
if(!RV.wired&&Rv&&fn(Rv,'on')){
RV.wired=true;
Rv.on(function(e){
if(!e)return;
if(e.e==='skip')log('review_prompt_skip',{why:id(e.why,16)||'other',trigger:id(e.trigger,16)||'none'});
else if(e.e==='launch'){
log('review_prompt_launch',{trigger:id(e.trigger,16)||'none',mode:id(e.mode,30)||'none',launch_n:num(e.launch_n,0)|0,install_age:num(e.install_age,0)|0,
days_since_last:num(e.days_since_last,-1)|0,matches:num(e.matches,0)|0,session_n:num(e.session_n,0)|0||SES.n});
}else if(e.e==='result')log('review_prompt_result',{result:id(e.result,16)||'error',ms:num(e.ms,0)|0});
});
}
wrap(TC.BugReport,'open',function(r,a){var o=a[0]||{};log('report_open',{from:id(o.from||'other',16)||'other'});});
}



var UPD={wired:false};
var UPD_STEPS={offered:1,accepted:1,declined:1,dismissed:1,downloaded:1,restart:1,installed:1,failed:1};
function wireUpdate(){
var U=TC.AppUpdate;
if(UPD.wired|| !U|| !fn(U,'on'))return;
UPD.wired=true;
U.on(function(e){
if(!e|| !UPD_STEPS[e.e])return;
var x={step:e.e};
if(e.e==='failed'){x.why=id(e.why,10)||'check';x.err_n=num(e.code,0)|0;}
log('play_update',x);
});
}







var STOP={id:''},FEAT={seen:{},last:'',lastAt:0};
function feature(kind,o){
var p={kind:kind};
for(var k in o)if(Object.prototype.hasOwnProperty.call(o,k))p[k]=o[k];
if(!p.screen)p.screen=SCR.cur||'unknown';
log('feature_view',p);
}
function choose(kind,choice,o){
var p={kind:kind,choice:id(choice,20)||'none'};
for(var k in o)if(Object.prototype.hasOwnProperty.call(o,k))p[k]=o[k];

var key=kind+':'+p.choice+':'+(p.option||''),t=now();
if(FEAT.last===key&&t-FEAT.lastAt<2000)return;
FEAT.last=key;FEAT.lastAt=t;
log('feature_choice',p);
}

function firstTime(key){if(FEAT.seen[key])return false;FEAT.seen[key]=1;return true;}
var CHARTER_HOOKS={signed:'signing',loanIn:'loan',released:'release',sold:'sold',match:'match',season:'season'};
function wireFeatures(){

var CU=TC.ProClassUI;
wrap(CU,'meeting',function(r,a){var M=a[0];if(r&&M&&M.calls&&M.calls.length)feature('selection',{n:M.calls.length,option:id(M.kind||'match',16)||'match'});});
wrap(TC.ProSelect,'decide',function(r){
if(!r|| !r.ok)return;
choose('selection',r.coach?'coach':'changed',{n:r.swaps?r.swaps.length|0:0,option:r.kinds&&r.kinds.length?id(r.kinds[0],16):'none'});
});

wrap(TC.ProTablesUI,'stepUpCard',function(r,a){var s=a[0];if(r&&s)feature('step_up',{option:id(s.to,12)||'up'});});
var Pro=TC.Pro;
wrap(Pro,'stepUpAnswer',function(r,a){if(a[1]==='try'||a[1]==='later')choose('step_up',a[1],{option:id(a[0]&&a[0].difficulty,12)||'unknown'});});

wrap(TC.ProTablesUI,'stepDownCard',function(r,a){var s=a[0];if(r&&s)feature('step_down',{option:id(s.to,12)||'down'});});
wrap(Pro,'stepDownAnswer',function(r,a){if(a[1]==='try'||a[1]==='keep')choose('step_down',a[1],{option:id(a[0]&&a[0].difficulty,12)||'unknown'});});

wrap(Pro,'setDifficulty',function(r,a,was){var v=id(a[1],12);if(v&&v!==was)setLog('career_difficulty',v);},
function(p){return p?id(p.difficulty,12):'';});


var St=TC.ProStories;
wrap(St,'acceptSpeech',function(r,a){if(r)choose('awards_speech',a[1],{});});
wrap(St,'setSetting',function(r,a){if(r)setLog('story_'+id(a[1],12),id(a[2],12)||'none');});

wrap(TC.BowlMode,'unlockCard',function(r,a){var v=a[0],vid=v?id(v.id,16):'';if(vid&&firstTime('unlock:'+vid))feature('bowl_unlock',{option:vid});});

wrap(TC.UI,'bowlerIntro',function(r,a){
var o=a[0];
if(!o|| !o.duel)return;
var fm=safe(function(){return G().fullMatch();},null),ds=fm?safe(function(){return TC.ProStories.duelState(fm);},null):null;
if(fm&&FEAT.duel!==fm){FEAT.duel=fm;feature('duel_card',{option:ds&&ds.id?id(ds.id,16):'unknown',n:ds&&ds.status==='pending'?0:1});}
});


var MC=TC.ManagerCharter,H=MC&&MC.hooks;
if(H&&fn(MC,'peek'))Object.keys(CHARTER_HOOKS).forEach(function(hk){
wrap(H,hk,function(r,a,before){
var mgr=a[0],cc=safe(function(){return MC.peek(mgr);},null),c=cc&&cc.c;
if(!before|| !c|| !c.broke||c.id!==before)return;
var key='charter:'+id(mgr&&mgr.id,24)+':'+c.id+':'+(c.broke.s|0);
if(!firstTime(key))return;
log('charter_broken',{charter:id(c.id,12),season:mgr.season|0,seasons:c.kept|0,how:hk==='released'&&a[3]==='sold'?'sold':CHARTER_HOOKS[hk]});
},function(mgr){var cc=safe(function(){return MC.peek(mgr);},null),c=cc&&cc.c;return c&& !c.broke?c.id:null;});
});

wrap(TC.Device,'osThermal',function(r,a){onThermal(a[0]);});
var AT=safe(function(){return TC.Input.autoTiming;},null);
wrap(AT,'setOn',function(r,a,was){if(!!a[0]!==was)setLog('auto_timing',a[0]?'on':'off');},function(){return safe(function(){return AT.isOn();},null);});
wrap(AT,'reset',function(){setLog('auto_timing','reset');});



var DS=safe(function(){return TC.Modes.dsmash;},null);
wrap(DS,'go',function(r,a,was){if(r)choose('daily_smash',was?'practice':'counted',{});},function(){return safe(function(){return!!DS.today().taken;},false);});
wrap(DS,'share',function(r){if(r)choose('daily_smash','share',{});});
wrap(TC.ModesUI,'show',function(r,a){var d=a[1];if(a[0]==='smash_result'&&d&&d.dsm)feature('daily_smash',{option:d.dsm.counted?'counted':'practice'});});
wrap(safe(function(){return TC.Modes.cabinet;},null),'week',function(r){if(r&&(r.fresh||r.up))feature('week_medal',{option:id(r.medal,8)||'none'});});


wrap(TC.BugReport,'crashCardSeen',function(r,a){
var w=a[0],k=id(a[1],12)||'crash';
if(w==='show')feature('crash_card',{option:k,screen:'title'});
else if(w==='send'||w==='dismiss')choose('crash_card',w,{option:k});
});
}

var WIRED={early:false,late:false};
function wire(){
if(!WIRED.early){
WIRED.early=true;
wireGame();wireEvents();wireStore();wireDaily();wireMisc();wireCrash();
}
}

function lateWire(){
if(WIRED.late)return;
WIRED.late=true;
wire();
var A=TC.Achievements;
if(A&&fn(A,'on'))A.on(function(e){if(e&&e.kind==='unlock'&&e.id)log('unlock_achievement',{achievement_id:id(e.id,40)});});
wireReview();
wireUpdate();
wireFeatures();
wireSaves();
var PG=TC.PlayGames,was=PG&&fn(PG,'state')?safe(function(){return PG.state();},'off'):'off';
BEAT.pg=was;
if(!SES.began)sessionBegin(false);
var doc=root.document;
if(doc&&fn(doc,'addEventListener')){
doc.addEventListener('visibilitychange',onVisibility,false);
doc.addEventListener('click',onClick,true);


doc.addEventListener('webglcontextlost',function(){try{onGlLost();}catch(e){}},true);
perfLongTasks();
if(fn(root,'addEventListener'))root.addEventListener('pagehide',function(){sessionExit('closed');},false);
var In=TC.Input;
if(In&&fn(In,'onAction')){try{In.onAction(function(){sampleSoon();});}catch(e){}}
BEAT.t=setInterval(function(){
beat();
var PG2=TC.PlayGames,s=PG2&&fn(PG2,'state')?safe(function(){return PG2.state();},'off'):'off';
if(s!==BEAT.pg){if(s==='in'&&BEAT.pg!=='in')log('login',{method:'play_games',auto:BEAT.pg==='checking'});BEAT.pg=s;prop('pgs',id(s,10)||'off');}
},2000);
}
}
wire();
(function(){
var doc=root.document;
if(!doc|| !fn(doc,'addEventListener'))return;
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',lateWire,false);
else setTimeout(lateWire,0);
})();

TC.Analytics={
log:log,prop:prop,available:function(){return!!nat();},storeCard:storeCard,teamDevice:teamDevice,teamHold:teamHold,
tap:tap,

screen:function(){return safe(function(){return where().scr;},'unknown');},
internal:function(){return internalSync();},
debug:function(what){
if(what==='props'){var o={};for(var k in PROPS)if(Object.prototype.hasOwnProperty.call(PROPS,k))o[k]=PROPS[k];return o;}
if(what==='state')return{state:state(),held:HOLD.length,session:SES.n,screen:SCR.cur,internal:INT.why||'no',match:MATCH?MATCH.mode:null,counts:JSON.parse(JSON.stringify(COUNT))};
return RING.map(function(e){return{t:e.t,n:e.n,p:JSON.parse(JSON.stringify(e.p)),s:e.s};});
},
RESERVED:RESERVED.slice(),
_clean:clean,
_wire:function(){wire();lateWire();return true;},
crash:crash,
_crashReset:function(){CRASH.n=0;CRASH.seen={};CRASH.keys='';return true;},
_where:function(){return where();},
_beat:function(){beat();},
_features:function(){wireFeatures();return true;},

vitals:function(){return VIT.last?JSON.parse(JSON.stringify(VIT.last)):null;},
rendererResume:rendererResume,
_vitalsLog:function(o){return vitalsLog(o);},
_vitalsPoll:function(){vitalsPoll();return VIT.done;},
_vitalsReset:function(){VIT.tries=0;VIT.done=false;VIT.last=null;VIT.ram=null;return true;},
_ramBucket:ramBucket,
_reset:function(){RING.length=0;HOLD.length=0;COUNT={};PROPS={};META=null;seen=null;ENDED.length=0;MATCH=null;ERRS={};FT.attempt=0;SCR.cur='';SCR.creator={};SCR.tab='';INT.dev=null;STATE.s='';
LAST.ev='';LAST.res='';perfReset();PERF.heat= -1;PERF.heatLogged=1;FEAT.seen={};FEAT.duel=null;FEAT.last='';STOP.id='';return true;}
};
})(typeof window!=='undefined'?window:globalThis);
