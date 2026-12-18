



























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var KEY='tonk.timingcard.v1';
var MIN=4;
var LEAN={side:0.62,min:3};
var OFFER={side:0.75,min:6};
var BAND_I={touch:0,plain:1,way:2};
var BAND_WORD=['A TOUCH ','','WAY TOO '];
var SKIP_MODES={pnp:1};

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function isObj(x){return!!x&&typeof x==='object'&& !Array.isArray(x);}

function tally(){return{n:0,perfect:0,mid:0,early:0,late:0,eb:0,lb:0};}

function bandOf(grade){
var S=TC.Shots,b=S&&typeof S.timingBand==='function'?S.timingBand(grade):null;
if(b===null||b===undefined)b=grade==='good'?'touch':grade==='miss'||grade==='too_early'?'way':'plain';
return BAND_I[b]!==undefined?BAND_I[b]:1;
}

function add(T,lg){
if(!T|| !isObj(lg)|| !lg.pressed||lg.bot|| !lg.grade||lg.grade==='leave'||lg.grade==='none')return false;
var g=String(lg.grade);
T.n++;
if(g==='perfect'){T.perfect++;T.mid++;return true;}
if(g==='good')T.mid++;
var b=bandOf(g);
if(num(lg.deltaMs,0)<0){T.early++;T.eb+=b;}else{T.late++;T.lb+=b;}
return true;
}

function tenWords(x){return Math.max(0,Math.min(10,Math.round(num(x,0)*10)))+' OUT OF 10';}
function bandWord(avg){return BAND_WORD[avg<0.67?0:avg<1.34?1:2];}

function read(T){
T=isObj(T)?T:tally();
var n=num(T.n,0),off=num(T.early,0)+num(T.late,0),side='on',band=null,lean;
if(off>=LEAN.min){
if(T.early/off>=LEAN.side){side='early';band=bandWord(T.eb/Math.max(1,T.early));}
else if(T.late/off>=LEAN.side){side='late';band=bandWord(T.lb/Math.max(1,T.late));}
else side='mixed';
}
lean=side==='early'||side==='late'?'USUALLY '+band+side.toUpperCase():side==='mixed'?'EARLY AND LATE':'RIGHT ON TIME';
var big=side==='early'?T.early:side==='late'?T.late:0;
return{n:n,perfect:num(T.perfect,0),mid:num(T.mid,0),side:side,band:band,lean:lean,


text:'GOOD OR PERFECT: '+tenWords(n?T.mid/n:0)+' · '+lean,
consistent:(side==='early'||side==='late')&&off>=OFFER.min&&big/off>=OFFER.side};
}


function ls(s){if(s)return s;try{return root.localStorage||null;}catch(e){return null;}}
function offerSeen(s){
var L=ls(s);
if(!L)return true;
try{var o=JSON.parse(L.getItem(KEY)||'null');return!!(o&&o.o);}catch(e){return false;}
}
function markOffer(s){var L=ls(s);if(!L)return;try{L.setItem(KEY,JSON.stringify({v:1,o:1}));}catch(e){}}
function manualOffset(){
try{var st=TC.Game&&typeof TC.Game.getSettings==='function'?TC.Game.getSettings():null;return st?num(Number(st.inputOffsetMs),0):0;}catch(e){return 0;}
}


var LIVE={match:null,T:null,off:false};
function onStart(info){
var cfg=info&&info.cfg||{},meta=info&&(info.meta||cfg.meta)||{},st=info&&info.match;
LIVE.match=st||null;
LIVE.T=tally();
LIVE.off= !st||st.mode==='nets'|| !!cfg.ftue|| !!cfg.full|| !!cfg.tutorial|| !!(meta&&SKIP_MODES[meta.modes]);
}
function onBall(ev){
if(!ev||ev.full||ev.bot|| !ev.batting|| !LIVE.T||LIVE.off)return false;
return add(LIVE.T,ev.log);
}

function forResult(st,s){
if(!st||LIVE.off||st!==LIVE.match|| !LIVE.T||st.mode==='nets')return null;
var R=read(LIVE.T);
if(R.n<MIN)return null;
var offer=null;
if(R.consistent&& !offerSeen(s)&&manualOffset()===0){offer=R.side;markOffer(s);}
return{kicker:'YOUR TIMING',text:R.text,lean:R.lean,side:R.side,offer:offer,n:R.n,perfectPct:Math.round(100*R.perfect/R.n)};
}

var TCD=TC.TimingCard={
KEY:KEY,MIN:MIN,LEAN:LEAN,OFFER:OFFER,
tally:tally,add:add,read:read,tenWords:tenWords,forResult:forResult,offerSeen:offerSeen,
onStart:onStart,onBall:onBall,

_set:function(st,T){LIVE.match=st||null;LIVE.T=isObj(T)?T:tally();LIVE.off=false;return true;}
};


if(TC.Game&&typeof TC.Game.on==='function'){
TC.Game.on('match_start',function(info){try{TCD.onStart(info);}catch(e){}});
TC.Game.on('ball_live',function(ev){try{TCD.onBall(ev);}catch(e){}});
}
})(typeof window!=='undefined'?window:globalThis);
