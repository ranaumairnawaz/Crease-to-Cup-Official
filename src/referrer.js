

































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var KEY='tonk.referrer.v1',FTUE_KEY='tonk.ftue.v1',DAY=86400000;
var RULE={settleMs:3000,afterFtueMs:600,freshMs:20000,tickMs:1000,pollMs:2000,polls:60,keepDays:14,maxRaw:512};

var CLOCK=null;
function now(){return CLOCK?CLOCK():Date.now();}
function fn(o,k){return!!o&&typeof o[k]==='function';}
function safe(f,d){try{var v=f();return v===undefined?d:v;}catch(e){return d;}}
function lsGet(k){try{var L=root.localStorage;return L?L.getItem(k):null;}catch(e){return null;}}
function lsSet(k,v){try{var L=root.localStorage;if(L)L.setItem(k,v);}catch(e){}}


function dec(s){try{return decodeURIComponent(String(s).replace(/\+/g,' '));}catch(e){return null;}}



function params(raw){
var s=String(raw===null||raw===undefined?'':raw),out={};
if(!s||s.length>RULE.maxRaw)return out;
if(s.indexOf('=')<0&& /%3D/i.test(s)){s=dec(s);if(s===null)return out;}
var parts=s.split('&');
for(var i=0;i<parts.length;i++){
var kv=parts[i],at=kv.indexOf('=');
if(at<=0)continue;
var k=dec(kv.slice(0,at)),v=dec(kv.slice(at+1));
if(k===null||v===null|| !/^[A-Za-z_]{1,24}$/.test(k))continue;
k=k.toLowerCase();
if(!Object.prototype.hasOwnProperty.call(out,k))out[k]=v.slice(0,64);
}
return out;
}


function codeOf(raw,date){
var c=String(params(raw).tc||'');
if(!/^[A-Za-z0-9-]{8,9}$/.test(c))return null;
var K=safe(function(){return TC.Scenarios.code;},null);
if(!K|| !fn(K,'read'))return null;
var r=safe(function(){return K.read(c,date||new Date(now()));},null);
return r&&r.ok&&typeof r.code==='string'?{code:r.code,kind:String(r.kind||'')}:null;
}


var REC=null;
function rec(){
if(REC)return REC;
var o=null;
try{o=JSON.parse(lsGet(KEY)||'null');}catch(e){o=null;}
REC=o&&typeof o==='object'&&typeof o.code==='string'?o:null;
return REC;
}
function save(o){REC=o;lsSet(KEY,JSON.stringify(o));}


function shell(){var N=safe(function(){return root.TonkNative;},null);return N&&fn(N,'installReferrer')?N:null;}


function take(raw){
var c=codeOf(raw),r=rec();
if(!c)return'ignored';
if(r&&(r.state==='queued'||r.state==='opened'))return'kept';
save({v:1,code:c.code,kind:c.kind,at:now(),state:'queued'});
watch();
return'queued';
}
var POLL={n:0,t:0,last:''};

function check(){
var N=shell();
if(!N)return(POLL.last='web');
var o=null;
try{o=JSON.parse(String(N.installReferrer()||'null'));}catch(e){o=null;}
var st=o&&typeof o.state==='string'?o.state:'none';
POLL.last=st;
if(st==='pending'){
if(++POLL.n<=RULE.polls&& !POLL.t&&typeof setTimeout==='function')POLL.t=setTimeout(function(){POLL.t=0;check();},RULE.pollMs);
return st;
}
if(st==='ready'){
take(o.referrer);
try{if(fn(N,'installReferrerTaken'))N.installReferrerTaken();}catch(e2){}
}
return st;
}


function doc(){return root.document||null;}
function ftueDone(){return!!lsGet(FTUE_KEY);}
function layerOpen(L){return safe(function(){return fn(L,'isOpen')&& !!L.isOpen();},false);}

function titleUp(){
if(safe(function(){return TC.Game.getState();},null)!=='title')return false;
if(safe(function(){return TC.UI.currentScreen();},null)!=='title')return false;
if(safe(function(){return TC.Game.inMatch();},false))return false;
var L=['ModesUI','ProUI','ManagerUI','CareerUI','LeaderboardsUI','RecordBookUI','BoardUI'];
for(var i=0;i<L.length;i++)if(layerOpen(TC[L[i]]))return false;
if(safe(function(){return TC.Main.savesScreen.isOpen();},false))return false;
return true;
}



var CARDS=['.bc-ftue:not(.is-leaving)','.tc-resume.is-in','.st-modal','.pui-modal.is-in','.pf-moment','.pst-moment',
'[role="dialog"]:not(.is-leaving):not(.tc-screen)','[role="alertdialog"]','[aria-modal="true"]'].join(', ');
function shown(el){
if(!el)return false;
if(el.hidden||(el.classList&&el.classList.contains('is-leaving')))return false;
if(!safe(function(){return el.getClientRects().length>0;},true))return false;
var cs=safe(function(){return root.getComputedStyle?root.getComputedStyle(el):null;},null);
return!(cs&&cs.visibility==='hidden');
}
function isFtue(el){return!!(el&&el.classList&&fn(el.classList,'contains')&&el.classList.contains('bc-ftue'));}

function cardUp(){
if(safe(function(){return TC.BugReport.isOpen();},false))return'bug_report';
if(safe(function(){return TC.BatAdvUI.cardUp();},false))return'bat_choice';
var d=doc();
if(!d|| !fn(d,'querySelectorAll'))return'';
var list=safe(function(){return d.querySelectorAll(CARDS);},null)||[],ftue=false;
for(var i=0;i<list.length;i++){
if(!shown(list[i]))continue;
if(isFtue(list[i])){ftue=true;continue;}
return String(list[i].className||list[i].tagName||'card').slice(0,40)||'card';
}
return ftue?'ftue':'';
}
var ARR=null;
var FRESH=0;


function tick(){
var r=rec();
if(!r||r.state!=='queued'){unwatch();return'none';}
if(now()-num(r.at)>RULE.keepDays*DAY){drop('stale');return'stale';}
var d=doc();
if(d&&d.hidden){ARR=null;return'hidden';}
if(!titleUp()){ARR=null;return'screen';}
if(!ARR)ARR={at:now(),used:false,ftue: !!FRESH&&now()-FRESH<RULE.freshMs};
var up=cardUp();

if(up==='ftue'){ARR.ftue=true;ARR.at=now();return'card';}
if(up){ARR.used=true;ARR.by=up;return'card';}
if(ARR.used)return'return_used';
if(!ftueDone())return'ftue';
if(now()-ARR.at<(ARR.ftue?RULE.afterFtueMs:RULE.settleMs))return'settle';
return open(r)?'':'failed';
}


function onFtue(e){
var st=e&&e.step;
if(!(st==='skip'||st==='declined'||(st==='next'&&e.pick==='later')))return false;
FRESH=now();
if(ARR)ARR.ftue=true;
var r=rec();
if(r&&r.state==='queued'&&typeof setTimeout==='function')setTimeout(tick,RULE.afterFtueMs+50);
return true;
}
function num(v){v=Number(v);return isFinite(v)?v:0;}
function open(r){

save({v:1,code:r.code,kind:r.kind,at:r.at,state:'opened',opened:now()});
unwatch();
var M=TC.Modes,res=null;
try{res=M&&M.code&&fn(M.code,'play')?M.code.play(r.code):null;}catch(e){res=null;}
if(!res|| !res.ok){save({v:1,code:r.code,kind:r.kind,at:r.at,state:'dropped',why:'unread'});return false;}
return true;
}
function drop(why){var r=rec();if(r)save({v:1,code:r.code,kind:r.kind,at:r.at,state:'dropped',why:why});unwatch();}

var WATCH={t:0};
function watch(){
if(WATCH.t||typeof setInterval!=='function')return;
var r=rec();
if(!r||r.state!=='queued')return;
WATCH.t=setInterval(tick,RULE.tickMs);
}
function unwatch(){if(WATCH.t){clearInterval(WATCH.t);WATCH.t=0;}ARR=null;}

function boot(){
check();watch();
try{if(TC.Game&&fn(TC.Game,'on'))TC.Game.on('ftue',onFtue);}catch(e){}
}
(function(){
var d=doc();
if(!d|| !fn(d,'addEventListener'))return;
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',function(){setTimeout(boot,0);},false);
else setTimeout(boot,0);
})();

TC.Referrer={
RULE:RULE,
KEY:KEY,
params:params,
codeOf:codeOf,
take:take,
check:check,
tick:tick,
onFtue:onFtue,
state:function(){var r=rec();return r?JSON.parse(JSON.stringify(r)):null;},
debug:function(){return{record:rec(),bridge:POLL.last,polls:POLL.n,watching: !!WATCH.t,arrival:ARR?{at:ARR.at,used:ARR.used,by:ARR.by||''}:null};},
_clock:function(f){CLOCK=typeof f==='function'?f:null;return true;},

_reset:function(){unwatch();REC=null;FRESH=0;POLL.n=0;POLL.last='';if(POLL.t){clearTimeout(POLL.t);POLL.t=0;}return true;}
};
})(typeof window!=='undefined'?window:globalThis);
