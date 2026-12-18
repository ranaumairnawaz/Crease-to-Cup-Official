






































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var TICK_MS=1000,GAP_MS=3000,SLOW_MS=12,SLOW_GAP=10000,NOTICE_MS=4500,MARK='tonk.matchkeep.v1';
var NOTICE='The game had to restart. Your match carries on from the last ball.';
var KEYS=['tonk.resume.v1','tonk.modes.qpm.v1'];
(function(){var sx=['','.s2','.s3'];for(var i=0;i<sx.length;i++)KEYS.push('tonk.pro.live.v1'+sx[i],'tonk.mgr.live.v1'+sx[i]);})();

var K={inMatch:null,writes:0,lastWrite:0,timer:null,mark0:null,lossRead:false,loss:null,notice:false,how:null,mode:null,shown:0,gap:GAP_MS,dead:0,slow:false,ms:0,slowMs:SLOW_MS};

function now(){return Date.now();}
function clock(){var P=root.performance;return P&&typeof P.now==='function'?P.now():Date.now();}
function safe(fn,d){try{return fn();}catch(e){return d;}}
function num(v,d){v=Number(v);return isFinite(v)?v:d;}
function ls(){return safe(function(){return root.localStorage||null;},null);}
function game(){return TC.Game||null;}
function inMatch(){var g=game();return!!(g&&typeof g.inMatch==='function'&&safe(function(){return g.inMatch();},false));}
function deadBall(){var g=game();return!g||typeof g.canDegrade!=='function'|| !!safe(function(){return g.canDegrade();},true);}
function hidden(){var d=root.document;return!!(d&&d.visibilityState==='hidden');}
function readMark(){
var L=ls(),o=null;
if(!L)return null;
o=safe(function(){return JSON.parse(L.getItem(MARK)||'null');},null);
return o&&typeof o==='object'?{'in':o['in']===1?1:0,t:num(o.t,0)}:null;
}
function mark(on){var L=ls();if(L)safe(function(){L.setItem(MARK,JSON.stringify({'in':on?1:0,t:now()}));});}


function tick(){
var on=inMatch();
if(on!==K.inMatch){K.inMatch=on;mark(on);}
if(!on||hidden()|| !deadBall()){K.dead=0;return 0;}
K.dead++;
var t=now();


if(K.slow?t-K.lastWrite<SLOW_GAP:t-K.lastWrite<K.gap&&K.dead<2)return 0;
var S=TC.Saves,n=0;
if(!S||typeof S.writeNow!=='function')return 0;
var c0=clock();
n=safe(function(){return S.writeNow(KEYS)|0;},0);
if(n>0){K.lastWrite=t;K.writes+=n;K.ms=Math.round((clock()-c0)*10)/10;K.slow=K.ms>K.slowMs;}
return n;
}


function takeLoss(){
if(K.lossRead)return K.loss;
K.lossRead=true;
var N=root.TonkNative,raw='';
raw=safe(function(){return N&&typeof N.rendererLoss==='function'?String(N.rendererLoss()||''):'';},'');
var o=raw?safe(function(){return JSON.parse(raw);},null):null;
K.loss=o&&typeof o==='object'?{at:num(o.at,0),fg: !!o.fg,streak:Math.max(1,Math.round(num(o.streak,1)))}:null;
return K.loss;
}
function count(mode,how,loss,saved){
K.how=how;K.mode=mode;
var A=TC.Analytics;
if(!A||typeof A.rendererResume!=='function')return;
var age=saved>0&&loss.at>0?Math.max(0,Math.round((loss.at-saved)/1000)): -1;
safe(function(){A.rendererResume({mode:mode,how:how,fg:loss.fg,n:loss.streak,secs:age});});
}

function mgrLive(){
var MF=TC.ManagerFlow;
if(!MF||typeof MF.liveMatch!=='function'||typeof MF.resumeLive!=='function')return null;
var lv=safe(function(){return MF.liveMatch();},null);
return lv?{at:num(lv.at,0)}:null;
}
function qpmLive(){
var Q=TC.QPMatch;
if(!Q||typeof Q.saved!=='function'||typeof Q.resume!=='function'|| !safe(function(){return Q.saved();},null))return null;
var l=typeof Q.load==='function'?safe(function(){return Q.load();},null):null;
return{at:l?num(l.at,0):0};
}



function afterLoss(rec,start){
var loss=takeLoss();
if(!loss)return false;
var m=K.mark0;
K.mark0=null;
if(!m||m['in']!==1)return false;
var mg=rec?null:mgrLive(),qp=rec||mg?null:qpmLive();
if(mg&& !rec){var q2=qpmLive();if(q2&&q2.at>mg.at){qp=q2;mg=null;}}
var mode=rec?String(rec.mode||'quick'):mg?'manager':qp?'qmatch':'none';
var saved=rec?num(rec.savedAt,0):mg?mg.at:qp?qp.at:0;
if(mode==='none'){count('none','none',loss,0);return false;}
if(loss.streak>1){count(mode,'prompt',loss,saved);return false;}
if(mg){count(mode,'prompt',loss,saved);return false;}
K.notice=true;
var ok=false;
if(rec)ok=safe(function(){return typeof start==='function'&&start()!==false;},false);
else if(mg)ok=safe(function(){TC.ManagerFlow.resumeLive();return true;},false);
else ok=safe(function(){return TC.QPMatch.resume()!==false;},false);
count(mode,ok?'auto':'failed',loss,saved);
if(!ok){K.notice=false;return!!rec;}
if(!rec)waitNotice(now());
return true;
}

function noticeNow(){
if(!K.notice)return false;
K.notice=false;
K.shown++;
var U=TC.UI;


safe(function(){if(U&&typeof U.toast==='function')U.toast(NOTICE,NOTICE_MS,{first:true});});
return true;
}

function waitNotice(t0){
var poll=function(){
if(!K.notice)return;
var g=game(),st=g&&typeof g.debugState==='function'?safe(function(){return g.debugState().state;},''):'';
var scr=TC.UI&&typeof TC.UI.currentScreen==='function'?safe(function(){return TC.UI.currentScreen();},''):'';
if((st!=='loading'&&scr!=='loading'&&now()-t0>700)||now()-t0>8000){noticeNow();return;}
setTimeout(poll,300);
};
setTimeout(poll,300);
}

K.mark0=readMark();
function startTimer(){if(!K.timer&&typeof setInterval==='function')K.timer=setInterval(tick,TICK_MS);}
if(root.document)startTimer();

TC.MatchKeep={
KEYS:KEYS.slice(),NOTICE:NOTICE,MARK:MARK,
tick:tick,afterLoss:afterLoss,noticeNow:noticeNow,
state:function(){return{inMatch:K.inMatch,writes:K.writes,lastWrite:K.lastWrite,mark0:K.mark0,loss:K.loss,how:K.how,mode:K.mode,notice:K.notice,shown:K.shown,ms:K.ms,slow:K.slow};},

_reset:function(o){
o=o||{};
K.inMatch=null;K.writes=0;K.lastWrite=0;K.dead=0;K.lossRead=false;K.loss=null;K.notice=false;K.how=null;K.mode=null;K.shown=0;K.ms=0;K.slow= !!o.slow;K.slowMs=o.slowMs!==undefined?Number(o.slowMs):SLOW_MS;
K.gap=o.gap!==undefined?Math.max(0,Number(o.gap)||0):GAP_MS;
K.mark0=o.mark!==undefined?o.mark:readMark();
return true;
}
};
})(typeof window!=='undefined'?window:globalThis);
