


























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var WORDS={none:1,ring:1,call:1};
var S={call:'none',mode:null,held:false,holds:0,at:0,otherMusic:null,route:null};

function bridge(){
try{var b=root.TonkNative;return b&&typeof b==='object'?b:null;}catch(e){return null;}
}
function parse(json){
if(json&&typeof json==='object')return json;
try{var v=JSON.parse(String(json));return v&&typeof v==='object'?v:null;}catch(e){return null;}
}
function r1(x){return Math.round(x*10)/10;}
function ms(sec){return typeof sec==='number'&&isFinite(sec)&&sec>=0?r1(sec*1000):null;}


function onCall(json){
var v=parse(json)||{};
var st=typeof v.call==='string'&&WORDS[v.call]===1?v.call:'none';
S.call=st;
S.mode=typeof v.mode==='number'?v.mode:null;
var want=st!=='none';
if(want&& !S.held){S.holds++;S.at=Date.now();}
S.held=want;
var A=TC.Audio;
if(A&&typeof A.phoneHold==='function'){try{A.phoneHold(want);}catch(e){}}
if(typeof v.otherMusic==='boolean')onAudio({otherMusic:v.otherMusic});
return want;
}


function onAudio(json){
var v=parse(json)||{},A=TC.Audio;
if(typeof v.otherMusic==='boolean'){
S.otherMusic=v.otherMusic;
if(A&&typeof A.setOtherMusic==='function'){try{A.setOtherMusic(v.otherMusic);}catch(e){}}
}
if(typeof v.route==='string'&&v.route){
S.route=v.route;
if(A&&typeof A.setRoute==='function'){try{A.setRoute(v.route);}catch(e2){}}
}
return{otherMusic:S.otherMusic,route:S.route};
}

function route(){
var N=TC.Native=TC.Native||{};
if(N.__phoneRoute)return;
var prev=N._push;
N._push=function(kind,json){
if(kind==='call'){onCall(json);return true;}
if(kind==='audio'){onAudio(json);return true;}
return typeof prev==='function'?prev.apply(this,arguments):false;
};
N.__phoneRoute=true;
}

function latency(){
var out={native:null,web:null},b=bridge();
if(b&&typeof b.audioOutput==='function'){
try{out.native=parse(b.audioOutput());}catch(e){out.native=null;}
}
var c=null;
try{c=TC.Audio&&typeof TC.Audio.getContext==='function'?TC.Audio.getContext():null;}catch(e2){c=null;}
if(c){
var w={state:c.state||null,sampleRate:c.sampleRate||null,baseMs:ms(c.baseLatency),outputMs:ms(c.outputLatency),totalMs:null,pipeMs:null};
if(w.baseMs!==null&&w.outputMs!==null)w.totalMs=r1(w.baseMs+w.outputMs);
try{
var perf=root.performance;
if(c.state==='running'&&typeof c.getOutputTimestamp==='function'&&perf&&typeof perf.now==='function'){
var ts=c.getOutputTimestamp();
if(ts&&typeof ts.contextTime==='number'&&typeof ts.performanceTime==='number'&&ts.performanceTime>0){
var p=(c.currentTime-ts.contextTime)*1000-(perf.now()-ts.performanceTime);
if(isFinite(p))w.pipeMs=r1(p);
}
}
}catch(e3){}
out.web=w;
}
return out;
}

function line(lat){
lat=lat||latency();
var n=lat.native,w=lat.web,bits=[];
if(n){
bits.push(String(n.route||'?'));
if(n.sampleRate)bits.push(n.sampleRate+' Hz');
if(n.framesPerBuffer)bits.push('mixer '+n.framesPerBuffer+' frames'+(n.bufferMs?' ('+n.bufferMs+' ms)':''));
bits.push('low latency '+(n.lowLatency?'yes':'no')+(n.pro?' (pro)':''));
}else bits.push('no app');
if(w){
bits.push('web '+(w.state||'?')+' base '+(w.baseMs===null?'?':w.baseMs+' ms')+' + output '+(w.outputMs===null?'?':w.outputMs+' ms')+
(w.pipeMs===null?'':' (clock ahead '+w.pipeMs+' ms)'));
}else bits.push('web audio not started');
return bits.join(' · ');
}

route();

(function(){
var b=bridge();
if(!b||typeof b.phoneState!=='function')return;
try{var s=b.phoneState();if(s)onCall(s);}catch(e){}

try{
var o=typeof b.audioOutput==='function'?parse(b.audioOutput()):null;
if(o&&typeof o.route==='string')onAudio({route:o.route});
}catch(e2){}
})();

TC.PhoneAudio={
latency:latency,
line:line,
state:function(){return{call:S.call,mode:S.mode,held:S.held,holds:S.holds,at:S.at,otherMusic:S.otherMusic,route:S.route};},
_onCall:onCall,
_onAudio:onAudio
};
})(typeof window!=='undefined'?window:globalThis);
