




































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var NAMES=['bat_perfect','bat_good','bat_edge','bat_block','bounce','stumps','catch','whoosh',
'footstep','throw','crowd_cheer','crowd_groan','crowd_ooh','six_horn','fireworks','wicket_sting',
'ui_tap','ui_back','win','lose',
'coin_tick','star_pop','level_up','bag_shake','bag_burst','reveal_common','reveal_rare','reveal_epic',
'reveal_legendary','ui_toggle','wait_tick','tutorial_ok','focus_on','focus_off','heartbeat',
'four_rope','eye_up','rhythm_tick','callout',


'ovation','pa_chime','card_sweep',






'bat_ok','bat_nick','bat_pad','glove_thud','crowd_gasp','crowd_chant','crowd_anthem','crowd_wave',
'call_yes','call_no','call_wait','call_two','call_bowling','glove_clap','net_thwack','replay_wipe','whistle_up',
'gull','moo','bell','birds','pigeon','bark','ship_horn','hadeda','steel_pan','dhol','brass','baa','mower','teacup',


'pad_thud','keeper_take','ball_by','runup_steps','appeal','crowd_rise','crickets','cowbell','crow'];
var CROWD_SOUNDS={crowd_cheer:1,crowd_groan:1,crowd_ooh:1,ovation:1,
crowd_gasp:1,crowd_chant:1,crowd_anthem:1,crowd_wave:1,crowd_rise:1};


var AMB_SOUNDS={gull:1,moo:1,bell:1,birds:1,pigeon:1,bark:1,ship_horn:1,hadeda:1,steel_pan:1,dhol:1,
brass:1,baa:1,mower:1,teacup:1,crickets:1,cowbell:1,crow:1};
var SILENT_NOTE='Sound plays even when your phone is on silent. This switch mutes it.';

var MAX_VOICES_DEFAULT=24;
var MAX_VOICES=MAX_VOICES_DEFAULT;
var MIN_RETRIGGER=0.012;
var RESUME_GRACE_MS=400;
var COMP={threshold: -8,knee:6,ratio:4,attack:0.003,release:0.25};
var IS_TOUCH=(function(){
try{var n=root.navigator;return!!(n&&(n.maxTouchPoints>0|| /Android|iP(hone|ad|od)/.test(String(n.userAgent||''))));}
catch(e){return false;}
})();




var SPEAKERS={
phone:{hp:150,order:4,trim:0.225},
full:{hp:50,order:2,trim:0.185}
};
var speaker=IS_TOUCH?'phone':'full';













var LOUD={liftDb:6,ceilDb: -1.5,limiter:{threshold: -2.5,knee:0,ratio:20,attack:0.001,release:0.05},
bedDb:6,musicDefault:0.7};



var CLIP={knee:0.841,ceil:0.944,range:2};
var clipCurve=null;
function clipShape(a){
var room=CLIP.ceil-CLIP.knee;
return a<=CLIP.knee?a:CLIP.knee+room*Math.tanh((a-CLIP.knee)/room);
}
function softClipCurve(){
if(clipCurve)return clipCurve;
var n=4096;
clipCurve=new Float32Array(n);
for(var i=0;i<n;i++){
var x=(i/(n-1)*2-1)*CLIP.range,y=clipShape(Math.abs(x));
clipCurve[i]=x<0? -y:y;
}
return clipCurve;
}



var CROWD_REF=0.6;
function volumeGain(v){return Math.pow(clamp(v,0,1),1.5);}
function crowdGain(v){return v<=0?0:Math.pow(clamp(v,0,1)/CROWD_REF,0.9);}

var ctx=null,master=null,hpA=null,hpB=null,comp=null,clipper=null,gate=null,outVol=null;
var limiter=null,outEnd=null;
var sfxBus=null,crowdBus=null,ambBus=null,ambFocus=null,analyser=null,musicBus=null,commentaryBus=null;
var focusOn=false;
var sceneOn=true,sceneGate=null;
var momentGain=null;
var unavailable=false;
var muted=false,volume=1.0,crowdVol=CROWD_REF;
var appSuspended=false,hiddenSuspended=false;
var resumeRequestedAt= -1e9;
var everRan=false,needFade=false,suspendTimer=null,unmuteTimer=null,sessionTimer=null;
var voices=[];
var lastStart={};
var amb=null;
var ambWanted=null;
var ambLevel=0;
var inited=false,gestureBound=false,silentKicked=false;
var bankCache={};

function noop(){}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function nowMs(){
var p=root.performance;
if(p&&typeof p.now==='function')return p.now();
return(TC.Util&&TC.Util.now)?TC.Util.now():Date.now();
}
function num(v,d){return(typeof v==='number'&&isFinite(v))?v:d;}
function ACtor(){return root.AudioContext||root.webkitAudioContext||null;}
function OfflineCtor(){return root.OfflineAudioContext||root.webkitOfflineAudioContext||null;}
function startNode(n,t,off){if(n.start){if(off!==undefined)n.start(t,off);else n.start(t);}else if(n.noteOn)n.noteOn(t);}
function stopNode(n,t){try{if(n.stop)n.stop(t);else if(n.noteOff)n.noteOff(t);}catch(e){}}
function mkGain(c,v){var g=c.createGain?c.createGain():c.createGainNode();g.gain.value=v;return g;}
function mkFilter(c,type,f,q){var n=c.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;return n;}

function mkPan(c,pan,dest){
if(!c.createStereoPanner)return dest;
var p=c.createStereoPanner();p.pan.value=pan;p.connect(dest);return p;
}
function safePromise(p){if(p&&typeof p.then==='function')p.then(noop,noop);}
function later(fn,ms){return typeof root.setTimeout==='function'?root.setTimeout(fn,ms):null;}
function cancel(id){if(id!==null&&typeof root.clearTimeout==='function')root.clearTimeout(id);}






function loopData(sr,seconds,gen){
var n=Math.floor(sr*seconds),fade=Math.floor(sr*0.08);
var raw=new Float32Array(n+fade);
gen(raw,sr);
var d=new Float32Array(n);
for(var i=0;i<n;i++)d[i]=raw[i];
for(i=0;i<fade;i++){var k=i/fade;d[i]=raw[i]*k+raw[n+i]*(1-k);}
return d;
}
function normalizeRms(d,target){
var s=0,i;
for(i=0;i<d.length;i++)s+=d[i]*d[i];
var rms=Math.sqrt(s/d.length)||1,k=target/rms;
for(i=0;i<d.length;i++)d[i]=clamp(d[i]*k,-1,1);
return d;
}
function normalizePeak(d,target){
var p=0,i;
for(i=0;i<d.length;i++)if(Math.abs(d[i])>p)p=Math.abs(d[i]);
var k=target/(p||1);
for(i=0;i<d.length;i++)d[i]*=k;
return d;
}
var BANK_PARTS=['white','pink','brown','clap','crackle'];
var BANK_GEN={
white:function(sr){
return normalizeRms(loopData(sr,1.5,function(d){
for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;
}),0.35);
},
pink:function(sr){
return normalizeRms(loopData(sr,4,function(d){
var b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
for(var i=0;i<d.length;i++){
var w=Math.random()*2-1;
b0=0.99886*b0+w*0.0555179;b1=0.99332*b1+w*0.0750759;
b2=0.96900*b2+w*0.1538520;b3=0.86650*b3+w*0.3104856;
b4=0.55000*b4+w*0.5329522;b5= -0.7616*b5-w*0.0168980;
d[i]=b0+b1+b2+b3+b4+b5+b6+w*0.5362;b6=w*0.115926;
}
}),0.3);
},
brown:function(sr){
return normalizeRms(loopData(sr,2.5,function(d){
var last=0;
for(var i=0;i<d.length;i++){last=(last+0.02*(Math.random()*2-1))/1.02;d[i]=last;}
}),0.3);
},

clap:function(sr0){
return normalizeRms(loopData(sr0,3,function(d,sr){
var rate=34,n=Math.floor(d.length/sr*rate);
for(var k=0;k<n;k++){
var start=Math.floor(Math.random()*d.length),len=Math.floor(sr*(0.006+Math.random()*0.012));
var amp=0.25+Math.random()*0.75,tau=sr*(0.0018+Math.random()*0.003);
for(var j=0;j<len&&start+j<d.length;j++)d[start+j]+=(Math.random()*2-1)*amp*Math.exp(-j/tau);
}
}),0.3);
},

crackle:function(sr0){
return normalizePeak(loopData(sr0,2,function(d,sr){
var n=Math.floor(d.length/sr*180);
for(var k=0;k<n;k++){
var start=Math.floor(Math.random()*d.length),len=Math.floor(sr*(0.0005+Math.random()*0.0025));
var amp=Math.pow(Math.random(),2.2);
for(var j=0;j<len&&start+j<d.length;j++)d[start+j]+=(Math.random()*2-1)*amp*(1-j/len);
}
}),0.9);
}
};
var bankData={};
var bankMade=0;

function bankPart(c,part){
var sr=c.sampleRate,pre=bankData[sr],d=pre&&pre[part];
if(d)delete pre[part];else{d=BANK_GEN[part](sr);bankMade++;}
var buf=c.createBuffer(1,d.length,sr);
buf.getChannelData(0).set(d);
return buf;
}
function bankExtras(c,b){
b.silent=c.createBuffer(1,1,c.sampleRate);

var curve=new Float32Array(1024);
for(var i=0;i<curve.length;i++){var x=i/(curve.length-1)*2-1;curve[i]=Math.tanh(2.2*x)/Math.tanh(2.2);}
b.softclip=curve;
return b;
}

function makeBank(c){
var b={};
for(var i=0;i<BANK_PARTS.length;i++)b[BANK_PARTS[i]]=bankPart(c,BANK_PARTS[i]);
return bankExtras(c,b);
}

function lazyBank(c){
var b={},made={};
BANK_PARTS.forEach(function(p){
Object.defineProperty(b,p,{enumerable:true,configurable:true,

get:function(){if(!made[p])made[p]=bankPart(ctx&&ctx.sampleRate===c.sampleRate?ctx:c,p);return made[p];}});
});
Object.defineProperty(b,'has',{enumerable:false,value:function(p){return!!made[p];}});
return bankExtras(c,b);
}

function bankFor(c,lazy){
var key=String(c.sampleRate);
if(!bankCache[key])bankCache[key]=lazy?lazyBank(c):makeBank(c);
return bankCache[key];
}

function bankHas(rate,part){
var b=bankCache[String(rate)],pre=bankData[rate];
return!!((b&&(typeof b.has==='function'?b.has(part):true))||(pre&&pre[part]));
}





var CV=TC.CrowdVoices||{};
var rng32=CV.rng32,crowdScene=CV.crowdScene,CrowdGen=CV.CrowdGen;




var CROWD_SET=[
['bedA','bed',11,null],['cheer0','cheer',23,null],['groan0','groan',37,null],['ooh0','ooh',41,null],
['claps0','claps',53,null],['shout0','shout',67,null],['bedB','bed',71,{dur:13.4}],
['claps1','claps',83,{claps:3,dur:2.2}],['shout1','shout',97,null],['cheer1','cheer',101,null],
['claps2','claps',113,{claps:7,dur:3}],['shout2','shout',127,null],['groan1','groan',131,null],
['ooh1','ooh',137,null],

['appeal0W','appeal',193,{talkers:3,voice:'f'}],['appeal1W','appeal',197,{talkers:5,near:3,voice:'f'}],
['gasp0','gasp',167,null],
['chant0','chant',173,null],['anthem0','anthem',179,null],['wave0','wave',181,null],['chant1','chant',191,null],

['appeal0','appeal',193,{talkers:3,voice:'m'}],['appeal1','appeal',197,{talkers:5,near:3,voice:'m'}]
];
var CROWD_BY_ID={};
(function(){for(var i=0;i<CROWD_SET.length;i++)CROWD_BY_ID[CROWD_SET[i][0]]=CROWD_SET[i];})();

function herClip(id){var sp=CROWD_BY_ID[id];return!!(sp&&sp[3]&&sp[3].voice==='f');}
var herVoices=false;

function wantHer(){
if(herVoices)return;
herVoices=true;
if(ctx){var st=crowdStoreFor(ctx);if(st.done){st.done=false;startCrowdJob(ctx);}}
}
var JOB_SLICE_MS=6,JOB_GAP_MS=18;
var crowdStores={};
var halfRateOk=null;
function crowdRateFor(c){
var sr=c.sampleRate,half=sr>=44100?sr/2:sr;
if(half!==sr&&halfRateOk===null){
try{c.createBuffer(1,16,half);halfRateOk=true;}catch(e){halfRateOk=false;}
}
return halfRateOk===false?sr:half;
}
function crowdStoreFor(c){
var r=crowdRateFor(c);
return crowdStores[r]||(crowdStores[r]={rate:r,data:{},bufs:{},gen:null,timer:null,done:false});
}
function toBuffer(c,st,id,d){
var b=null;
try{b=c.createBuffer(1,d.length,st.rate);b.getChannelData(0).set(d);}catch(e){b=null;}
if(b){st.bufs[id]=b;delete st.data[id];}
return b;
}

function crowdReady(c,id){
var st=crowdStoreFor(c);
if(st.bufs[id])return st.bufs[id];
return st.data[id]?toBuffer(c,st,id,st.data[id]):null;
}


function crowdBuffer(c,id){
var got=crowdReady(c,id);
if(got)return got;
var spec=CROWD_BY_ID[id],st=crowdStoreFor(c),d;
if(!spec)return null;
if(st.gen&&st.gen.id===id){
while(!st.gen.g.run(1<<20)){}
d=st.gen.g.data;st.gen=null;
}else d=crowdScene(spec[1],st.rate,spec[2],spec[3]);
return toBuffer(c,st,id,d);
}

function crowdOwed(st,id){
return!st.data[id]&& !st.bufs[id]&& !(NEW_REPLACES[id]&&crowdNew())&&(herVoices|| !herClip(id));
}
function nextCrowdClip(st){
for(var i=0;i<CROWD_SET.length;i++)if(crowdOwed(st,CROWD_SET[i][0]))return CROWD_SET[i];
return null;
}


function startCrowdJob(c){
var st=crowdStoreFor(c);
if(st.done||st.timer!==null||typeof root.setTimeout!=='function'|| !CrowdGen)return;
st.timer=later(function(){
st.timer=null;
if(!workerJob(st))pumpJob(st);
},60);
}

function pumpJob(st){
var pump=function(){
st.timer=null;
var t0=nowMs();
while(nowMs()-t0<JOB_SLICE_MS){
if(!st.gen){
var next=nextCrowdClip(st);
if(!next){st.done=true;return;}
st.gen={id:next[0],g:new CrowdGen(next[1],st.rate,next[2],next[3])};
}
if(st.gen.g.run(CV.JOB_CHUNK)){
var gid=st.gen.id;
if(!st.bufs[gid])st.data[gid]=st.gen.g.data;
st.gen=null;
onCrowdClip(gid);
}
}
var doc=root.document;
st.timer=later(pump,doc&&doc.hidden?400:JOB_GAP_MS);
};
pump();
}




var WORKER_WAIT_MS=8000;
var CW={w:null,failed:false,st:null,id:null,wait:null,queue:[],clips:0};
function workerJob(st){
if(CW.failed|| !root.Worker|| !CV.workerUrl)return false;
if(CW.st&&CW.st!==st){
if(CW.queue.indexOf(st)<0)CW.queue.push(st);
st.timer='worker';
return true;
}
if(!CW.w){
try{
CW.w=new root.Worker(CV.workerUrl);
CW.w.onmessage=function(e){workerReply(e&&e.data);};
CW.w.onerror=function(e){if(e&&e.preventDefault)e.preventDefault();workerFail();};
}catch(e){CW.w=null;CW.failed=true;return false;}
}
CW.st=st;st.timer='worker';
workerAsk();
return true;
}

function workerAsk(){
var st=CW.st,next=st?nextCrowdClip(st):null;
while(st&& !next){
st.done=true;st.timer=null;
st=CW.st=CW.queue.length?CW.queue.shift():null;
next=st?nextCrowdClip(st):null;
}
if(!st){workerStop();return;}
CW.id=next[0];
try{CW.w.postMessage({type:'render',key:st.rate,id:next[0],kind:next[1],rate:st.rate,seed:next[2],override:next[3]});}
catch(e){workerFail();return;}
CW.wait=later(workerFail,WORKER_WAIT_MS);
}
function workerReply(m){
if(!m|| !CW.st||m.key!==CW.st.rate||m.id!==CW.id)return;
cancel(CW.wait);CW.wait=null;
if(m.type!=='clip'|| !m.data||typeof m.data.length!=='number'){workerFail();return;}
var st=CW.st;
if(!st.bufs[m.id]&& !st.data[m.id])st.data[m.id]=m.data;
CW.clips++;CW.id=null;
onCrowdClip(m.id);
workerAsk();
}

function workerStop(){
cancel(CW.wait);CW.wait=null;
if(CW.w){try{CW.w.terminate();}catch(e){}}
CW.w=null;CW.st=null;CW.id=null;
}
function workerFail(){
var list=(CW.st?[CW.st]:[]).concat(CW.queue);
CW.failed=true;CW.queue=[];
workerStop();
for(var i=0;i<list.length;i++){
if(list[i].timer==='worker'){list[i].timer=null;if(!list[i].done)pumpJob(list[i]);}
}
}

function onCrowdClip(id){
if((id==='bedA'||id==='bedB')&&amb&&ctx&&amb.c===ctx){
try{attachBeds(amb,ctx.currentTime);}catch(e){}
}
}


function crowdProgress(){
if(!ctx)return null;
var st=crowdStoreFor(ctx),ready=0,total=0;
for(var i=0;i<CROWD_SET.length;i++){
var id=CROWD_SET[i][0];
if((!herVoices&&herClip(id))||(NEW_REPLACES[id]&&crowdNew()))continue;
total++;
if(st.bufs[id]||st.data[id])ready++;
}
return{rate:st.rate,ready:ready,total:total,done:st.done,worker:CW.clips,workerFailed:CW.failed};
}





var FOLD_BELOW=155,FOLD_HZ=165,FOLD_AMP=0.5;

function Job(c,bank,out,t0,pitch,phone){
this.c=c;this.bank=bank;this.out=out;this.t0=t0;this.p=pitch;this.phone= !!phone;
this.srcs=[];this.end=t0;this.last=null;
}
Job.prototype.track=function(src,end){
this.srcs.push(src);
if(end>=this.end){this.end=end;this.last=src;}
};

function envelope(param,t,a,hold,d,peak){
a=Math.max(a,0.0005);
param.setValueAtTime(0,t);
param.linearRampToValueAtTime(peak,t+a);
if(hold>0)param.setValueAtTime(peak,t+a+hold);
param.exponentialRampToValueAtTime(Math.max(peak*0.001,1e-6),t+a+hold+d);
param.linearRampToValueAtTime(0,t+a+hold+d+0.008);
return t+a+hold+d+0.01;
}

function freqPath(param,t,f0,path,scale){
param.setValueAtTime(f0*scale,t);
if(!path)return;
for(var i=0;i<path.length;i++)param.exponentialRampToValueAtTime(Math.max(1,path[i][1]*scale),t+path[i][0]);
}
Job.prototype.gain=function(v,dest){var g=mkGain(this.c,v);g.connect(dest||this.out);return g;};
Job.prototype.filter=function(type,f,q,dest,path){
var n=this.c.createBiquadFilter();n.type=type;
freqPath(n.frequency,this.t0,f,path,this.p);
if(q!==undefined)n.Q.value=q;
n.connect(dest||this.out);return n;
};
Job.prototype.panner=function(from,to,dur,dest){
dest=dest||this.out;
if(!this.c.createStereoPanner)return dest;
var n=this.c.createStereoPanner();
n.pan.setValueAtTime(from,this.t0);
if(to!==undefined)n.pan.linearRampToValueAtTime(to,this.t0+dur);
n.connect(dest);return n;
};
Job.prototype.shaper=function(dest){
var n=this.c.createWaveShaper();n.curve=this.bank.softclip;n.connect(dest||this.out);return n;
};

Job.prototype.tone=function(o){
var c=this.c,t=this.t0+(o.t||0),type=o.type||'sine',f=o.f,path=o.path,amp=o.amp,i;
var lo=f;
if(path)for(i=0;i<path.length;i++)lo=Math.min(lo,path[i][1]);
var mid=Math.sqrt(f*lo)*this.p;
if(this.phone&&(type==='sine'||type==='triangle')&&mid<FOLD_BELOW){
var m=2;
while(mid*m<FOLD_HZ)m*=2;
f*=m;amp*=FOLD_AMP;
if(path){var p2=[];for(i=0;i<path.length;i++)p2.push([path[i][0],path[i][1]*m]);path=p2;}
}
var osc=c.createOscillator();
osc.type=type;
freqPath(osc.frequency,t,f,path,this.p);
if(o.detune&&osc.detune)osc.detune.value=o.detune;
var g=mkGain(c,0);
var end=envelope(g.gain,t,num(o.a,0.002),o.hold||0,o.d,amp);
osc.connect(g);g.connect(o.dest||this.out);
if(o.vib){
var l=c.createOscillator();l.frequency.value=o.vib.rate;
var lg=mkGain(c,o.vib.depth*this.p);
l.connect(lg);lg.connect(osc.frequency);
startNode(l,t);stopNode(l,end+0.02);this.track(l,end+0.02);
}
if(o.lfo)o.lfo.connect(osc.frequency);
startNode(osc,t);stopNode(osc,end+0.02);
this.track(osc,end+0.02);
return osc;
};

Job.prototype.noise=function(o){
var c=this.c,t=this.t0+(o.t||0),name=o.buf||'white',hp=o.hp,lp=o.lp;
if(this.phone&&name==='brown'){name='pink';hp=Math.max(hp||0,160);if(lp)lp=Math.max(lp,500);}
var buf=this.bank[name];
var src=c.createBufferSource();
src.buffer=buf;src.loop=true;
src.playbackRate.value=num(o.rate,1)*this.p;
var node=src,self=this;
function chain(type,f,q,path){
var n=c.createBiquadFilter();n.type=type;
freqPath(n.frequency,t,f,path,self.p);
n.Q.value=q;node.connect(n);node=n;
}
if(hp)chain('highpass',hp,o.hpq||0.7,o.hpPath);
if(o.bp)chain('bandpass',o.bp,o.q||1,o.bpPath);
if(lp)chain('lowpass',lp,o.lpq||0.7,o.lpPath);
var g=mkGain(c,0);
var end=envelope(g.gain,t,num(o.a,0.001),o.hold||0,o.d,o.amp);
node.connect(g);g.connect(o.dest||this.out);
var off=Math.random()*Math.max(0,buf.duration-0.6);
startNode(src,t,off);stopNode(src,end+0.02);
this.track(src,end+0.02);
return src;
};

Job.prototype.sample=function(o){
var c=this.c,t=this.t0+(o.t||0),src=c.createBufferSource(),rate=num(o.rate,1)*this.p;
src.buffer=o.buffer;
src.playbackRate.value=rate;
var node=src;
if(o.hp){var h=mkFilter(c,'highpass',o.hp,0.7);node.connect(h);node=h;}
if(o.lp){var l=mkFilter(c,'lowpass',o.lp,0.7);node.connect(l);node=l;}
var g=mkGain(c,0),len=Math.max(0.05,(o.buffer.duration-(o.offset||0))/rate);
var hold=Math.min(num(o.hold,len),Math.max(0,len-0.05)),d=Math.min(num(o.d,0.2),Math.max(0.05,len-hold));
var end=envelope(g.gain,t,num(o.a,0.01),hold,d,o.amp);
node.connect(g);g.connect(o.pan!==undefined?mkPan(c,o.pan,o.dest||this.out):(o.dest||this.out));
startNode(src,t,o.offset||0);stopNode(src,end+0.02);
this.track(src,end+0.02);
return src;
};

Job.prototype.lfo=function(rate,depth,t,dur){
var c=this.c,l=c.createOscillator();l.frequency.value=rate;
var g=mkGain(c,depth*this.p);l.connect(g);
startNode(l,this.t0+t);stopNode(l,this.t0+t+dur);
this.track(l,this.t0+t+dur);
return g;
};
Job.prototype.crowd=function(ids){return crowdBuffer(this.c,ids[Math.floor(Math.random()*ids.length)]);};


Job.prototype.crowdReady=function(ids,fallback){
var id=ids[Math.floor(Math.random()*ids.length)],b=crowdReady(this.c,id),i;
for(i=0;!b&&i<ids.length;i++)b=crowdReady(this.c,ids[i]);
for(i=0;!b&&fallback&&i<fallback.length;i++)b=crowdReady(this.c,fallback[i]);

if(!b&&typeof this.c.startRendering==='function')b=crowdBuffer(this.c,id);
return b;
};
function R(a,b){return a+(b-a)*Math.random();}



var SOUNDS={};








var ACOUSTIC={echo:0.45};

function batEcho(j,k,f0,P){
var e=ACOUSTIC.echo*Math.max(0,(P-0.55)/0.45);
if(e<0.05)return;
var d1=0.13+0.06*ACOUSTIC.echo,d2=d1*2.05;
j.noise({buf:'pink',t:d1,a:0.002,d:0.055,amp:0.18*e,bp:f0*k,q:3.2,lp:1800});
j.noise({buf:'brown',t:d1,a:0.003,d:0.07,amp:0.12*e,lp:900});
j.noise({buf:'pink',t:d2,a:0.004,d:0.075,amp:0.08*e,bp:f0*0.85*k,q:2.5,lp:1400});
}
/* Realistic dry English willow crack: sharp impulse + damped wood cavity resonance (no metallic bell rings) */
SOUNDS.bat_perfect=function(j,o){
var P=o.intensity,k=R(0.96,1.04),I=0.68+0.32*P;
j.noise({buf:'white',a:0.00015,d:0.0022,amp:0.46*I,bp:2900*k,q:1.1});
j.noise({buf:'white',a:0.0002,d:0.0045,amp:0.34*I,hp:1600,lp:7200+2800*P});
j.noise({buf:'pink',a:0.0004,d:0.022+0.01*P,amp:0.78*I,bp:680*k,q:3.4});
j.noise({buf:'pink',a:0.0006,d:0.032+0.012*P,amp:0.52*I,bp:1280*k,q:2.6});
j.noise({buf:'brown',a:0.0008,d:0.038,amp:0.48*I,lp:480});
j.tone({type:'sine',t:0.0006,f:185*k,path:[[0.028,112*k]],a:0.0008,d:0.028+0.012*P,amp:0.38*I});
j.tone({type:'sine',t:0.0004,f:440*k,path:[[0.036,365*k]],a:0.0008,d:0.034+0.01*P,amp:0.24*I});
j.tone({type:'triangle',t:0.0004,f:920*k,path:[[0.018,760*k]],a:0.0006,d:0.016,amp:0.12*I});
batEcho(j,k,560,P);
};

SOUNDS.bat_good=function(j,o){
var P=o.intensity,k=R(0.95,1.05),I=0.72+0.28*P;
j.noise({buf:'white',a:0.0002,d:0.0025,amp:0.38*I,bp:2400*k,q:1.2});
j.noise({buf:'pink',a:0.0005,d:0.024,amp:0.68*I,bp:610*k,q:3.0});
j.noise({buf:'pink',a:0.0006,d:0.026,amp:0.38*I,bp:1120*k,q:2.2});
j.noise({buf:'brown',a:0.0009,d:0.036,amp:0.46*I,lp:460});
j.tone({type:'sine',f:170*k,path:[[0.028,104*k]],a:0.0009,d:0.03+0.01*P,amp:0.36*I});
j.tone({type:'sine',f:395*k,path:[[0.03,320*k]],a:0.0009,d:0.028,amp:0.2*I});
batEcho(j,k,500,P*0.5);
};

SOUNDS.bat_ok=function(j,o){
var P=o.intensity,k=R(0.94,1.04);
j.noise({buf:'white',a:0.0003,d:0.003,amp:0.28,bp:1900*k,q:1.4});
j.noise({buf:'pink',a:0.0006,d:0.026,amp:0.54+0.12*P,bp:480*k,q:2.2});
j.noise({buf:'brown',a:0.001,d:0.038,amp:0.48,lp:620});
j.tone({type:'sine',f:162*k,path:[[0.028,106*k]],a:0.001,d:0.03,amp:0.3+0.08*P});
j.noise({buf:'white',t:0.009,a:0.0004,d:0.008,amp:0.12,bp:820*k,q:3.0});
};

SOUNDS.bat_nick=function(j){
var k=R(0.94,1.06);
j.noise({buf:'white',a:0.00012,d:0.0018,amp:0.36,hp:3400,lp:8800});
j.noise({buf:'white',a:0.0002,d:0.006,amp:0.24,bp:2950*k,q:2.4});
j.noise({buf:'pink',a:0.0003,d:0.009,amp:0.14,bp:1450*k,q:2.0});
};

SOUNDS.bat_pad=function(j){
var k=R(0.95,1.05);
j.noise({buf:'white',a:0.0003,d:0.003,amp:0.25,hp:2600});
j.tone({type:'triangle',f:1420*k,a:0.0006,d:0.022,amp:0.15});
j.noise({buf:'pink',t:0.016,a:0.002,d:0.07,amp:0.55,lp:900,hp:180});
j.tone({type:'sine',t:0.016,f:240*k,path:[[0.05,170*k]],a:0.002,d:0.06,amp:0.32});
j.noise({buf:'white',t:0.017,a:0.001,d:0.03,amp:0.12,bp:1100,q:1.5});
};

SOUNDS.glove_thud=function(j){
var k=R(0.94,1.06);
j.noise({buf:'pink',a:0.001,d:0.045,amp:0.55,lp:1300,hp:220});
j.tone({type:'sine',f:380*k,path:[[0.04,300*k]],a:0.0015,d:0.04,amp:0.28});
j.noise({buf:'white',a:0.0005,d:0.012,amp:0.15,bp:2200*k,q:2});
};



SOUNDS.pad_thud=function(j,o){
var k=R(0.94,1.06),I=0.7+0.3*o.intensity;
j.noise({buf:'pink',a:0.002,d:0.085,amp:0.62*I,lp:950*k,hp:170});
j.tone({type:'sine',f:232*k,path:[[0.06,152*k]],a:0.002,d:0.07,amp:0.36*I});
j.tone({type:'sine',f:470*k,path:[[0.04,410*k]],a:0.0015,d:0.035,amp:0.16*I});
j.noise({buf:'white',a:0.0008,d:0.026,amp:0.2*I,bp:1250*k,q:1.4});
j.noise({buf:'white',t:0.013+R(0,0.006),a:0.0004,d:0.008,amp:0.09,bp:3400*k,q:5});
};


SOUNDS.keeper_take=function(j,o){
var k=R(0.95,1.05),I=0.6+0.4*o.intensity;
j.noise({buf:'white',a:0.0003,d:0.005,amp:0.38*I,hp:1900,lp:6500});
j.noise({buf:'pink',a:0.001,d:0.065,amp:0.7*I,bp:720*k,q:1.1});
j.tone({type:'sine',f:335*k,path:[[0.05,212*k]],a:0.0012,d:0.06,amp:0.34*I});
j.tone({type:'triangle',f:1010*k,path:[[0.03,930*k]],a:0.0008,d:0.024,amp:0.1*I});
};

SOUNDS.ball_by=function(j,o){
var I=0.5+0.5*o.intensity,pan=j.panner(-0.3,0.35,0.14);
j.noise({buf:'pink',a:0.04,d:0.08,amp:0.42*I,bp:1900,q:1.3,bpPath:[[0.045,2700],[0.13,1200]],dest:pan});
j.noise({buf:'white',a:0.03,d:0.05,amp:0.07*I,hp:4200,dest:pan});
};


SOUNDS.runup_steps=function(j,o){
var rel=clamp(num(o.release,2),0.5,4),secs=clamp(num(o.secs,rel-0.4),0.3,rel),pace=o.pace!==false;
var gap0=pace?0.36:0.42,gap1=pace?0.25:0.33,t=secs-0.04,n=0,list=[];
while(t>0.05&&n<16){list.push(t);t-=gap1+(gap0-gap1)*(1-t/secs);n++;}
for(var i=list.length-1;i>=0;i--){
var tt=list[i],a=(0.35+0.65*tt/secs)*(pace?1:0.8),k=R(0.9,1.1);
j.noise({buf:'pink',t:tt,a:0.002,d:0.045,amp:0.4*a,bp:420*k,q:1.2});
if(pace)j.noise({buf:'white',t:tt+0.004,a:0.0006,d:0.012,amp:0.1*a,bp:3000*k,q:3});
}
var land=Math.max(secs+0.06,rel-0.12);
j.noise({buf:'pink',t:land,a:0.002,d:0.07,amp:(pace?0.6:0.42),bp:360,q:1});
j.tone({type:'sine',t:land,f:190,path:[[0.05,140]],a:0.002,d:0.05,amp:pace?0.22:0.14});
};

SOUNDS.bat_edge=function(j,o){
var k=R(0.95,1.05)*(o&&o.intensity<0.5?1.05:1);
j.noise({buf:'white',a:0.00015,d:0.002,amp:0.42,hp:2800,lp:8200});
j.noise({buf:'white',a:0.0003,d:0.012,amp:0.34,bp:2650*k,q:2.8});
j.noise({buf:'pink',a:0.0004,d:0.018,amp:0.22,bp:1320*k,q:2.2});
j.tone({type:'sine',f:620*k,path:[[0.014,440*k]],a:0.0005,d:0.014,amp:0.1});
};

SOUNDS.bat_block=function(j,o){
var k=R(0.96,1.04),I=o?0.75+0.25*o.intensity:1;
j.noise({buf:'white',a:0.0003,d:0.0028,amp:0.22*I,hp:1100,lp:2800});
j.tone({type:'sine',f:168*k,path:[[0.032,102*k]],a:0.001,d:0.036,amp:0.44*I});
j.noise({buf:'pink',a:0.0008,d:0.036,amp:0.42*I,lp:760,hp:150});
j.noise({buf:'brown',a:0.001,d:0.04,amp:0.44*I,lp:950});
j.noise({buf:'white',a:0.0006,d:0.014,amp:0.2,bp:540*k,q:2.2});
};
SOUNDS.bounce=function(j,o){
var k=R(0.92,1.08),I=0.6+0.4*o.intensity;
j.tone({type:'sine',f:104*k,path:[[0.038,62*k]],a:0.0008,d:0.046,amp:0.46*I});
j.noise({buf:'brown',a:0.0008,d:0.042,amp:0.56*I,lp:460});
j.noise({buf:'pink',a:0.0004,d:0.014,amp:0.24*I,bp:980*k,q:1.2});
};
SOUNDS.stumps=function(j,o){
var I=0.78+0.22*o.intensity;
j.noise({buf:'white',a:0.00018,d:0.003,amp:0.52*I,hp:1800,lp:7800});
j.tone({type:'sine',f:165,path:[[0.045,98]],a:0.0008,d:0.055,amp:0.26*I});
j.noise({buf:'pink',a:0.0004,d:0.032,amp:0.65*I,bp:1220,q:2.6});
/* Dry hardwood ash-stump & bails clatter (filtered noise bursts, no metallic ring) */
for(var i=0;i<7;i++){
var t=0.018+(i/7)*0.27+R(0,0.032),f=R(760,2150),fall=1-i/9;
j.noise({buf:'white',t:t,a:0.00025,d:R(0.012,0.028),amp:0.58*fall*I,bp:f,q:R(4.5,7.5)});
j.noise({buf:'pink',t:t,a:0.0004,d:R(0.018,0.034),amp:0.32*fall*I,bp:f*0.62,q:2.5});
}
};
SOUNDS.catch=function(j){
var k=R(0.95,1.05);
j.noise({buf:'white',a:0.0004,d:0.035,amp:0.6,hp:600,lp:4500});
j.tone({type:'sine',f:240*k,path:[[0.04,155*k]],a:0.001,d:0.045,amp:0.24});
j.noise({buf:'white',a:0.0004,d:0.02,amp:0.28,bp:1200*k,q:2});
};
SOUNDS.whoosh=function(j,o){
var d=0.3/(0.8+0.2*o.pitchK),pan=j.panner(-0.45,0.45,d);
j.noise({buf:'pink',a:0.09,d:d,amp:0.55,bp:380,q:1.4,bpPath:[[0.11,1900],[0.32,700]],dest:pan});
j.noise({buf:'white',a:0.07,d:d*0.7,amp:0.1,hp:3500,dest:pan});
};
SOUNDS.footstep=function(j){
var k=R(0.85,1.15);
j.noise({buf:'brown',a:0.002,d:0.05,amp:0.5,lp:620*k,rate:k});
j.noise({buf:'white',a:0.001,d:0.022,amp:0.08,bp:2600*k,q:1.5});
j.tone({type:'sine',f:88*k,path:[[0.04,68*k]],a:0.002,d:0.04,amp:0.2});
};
SOUNDS.throw=function(j){
var pan=j.panner(R(-0.3,0.3));
j.noise({buf:'pink',a:0.05,d:0.13,amp:0.45,bp:700,q:2,bpPath:[[0.15,2700]],dest:pan});
j.tone({type:'sine',f:180,path:[[0.05,120]],a:0.004,d:0.04,amp:0.1});
};




SOUNDS.ovation=function(j,o){

var I=o.intensity,S=CROWD.size,dur=3.2+4.2*I,peak=0.5+0.5*I,i,V=0.35+0.65*S,H=1.3-0.3*S;
j.noise({buf:'clap',a:0.45,hold:dur*0.5,d:dur*0.5,amp:0.42*peak*H,hp:900,lp:6200});
j.noise({buf:'clap',t:0.25,a:0.6,hold:dur*0.42,d:dur*0.5,amp:0.26*peak*H,hp:1400,lp:7600,rate:1.07});
var b0=j.crowd(['cheer0','cheer1']),b1=j.crowd(['cheer1','cheer0']);
if(b0)j.sample({buffer:b0,rate:R(0.94,1.0),a:0.08,hold:dur*0.3,d:dur*0.45,amp:(0.5+0.45*I)*V,lp:2200+1600*I,pan: -0.25});
if(b1&&I*S>0.25)j.sample({buffer:b1,t:0.7,rate:R(0.98,1.05),a:0.3,hold:dur*0.25,d:dur*0.4,amp:(0.3+0.4*I)*V,lp:2400+1400*I,pan:0.3});
var n=Math.round((1+3*I)*(0.3+0.7*S));
for(i=0;i<n;i++){
var t=R(0.4,0.9+dur*0.35),f=R(1900,2500),pan=j.panner(R(-0.6,0.6));
if(i%2)j.tone({type:'sine',t:t,f:f,path:[[0.18,f*1.32],[0.42,f*0.92]],a:0.03,hold:0.06,d:0.2,amp:0.05,dest:pan});
else j.tone({type:'sine',t:t,f:f*1.1,path:[[0.06,f*1.18]],a:0.015,hold:0.32,d:0.12,amp:0.045,vib:{rate:9,depth:22},dest:pan});
}
};


SOUNDS.pa_chime=function(j){
var bp=j.filter('bandpass',1300,0.55),notes=[[0,659.25],[0.42,523.25]];
[0,0.11].forEach(function(echo,e){
var g=e?0.32:1;
notes.forEach(function(n){
var t=n[0]+echo;
j.tone({type:'sine',t:t,f:n[1],a:0.004,hold:0.04,d:1.0,amp:0.3*g,dest:bp});
j.tone({type:'sine',t:t,f:n[1]*2.01,a:0.003,d:0.45,amp:0.1*g,dest:bp});
j.tone({type:'sine',t:t,f:n[1]*3.03,a:0.002,d:0.2,amp:0.05*g,dest:bp});
});
});
};

SOUNDS.card_sweep=function(j){
/* Soft paper/cloth broadcast slate slide */
var pan=j.panner(-0.45,0.2,0.22);
j.noise({buf:'pink',a:0.035,d:0.16,amp:0.28,bp:720,q:1.1,bpPath:[[0.09,1850],[0.2,920]],dest:pan});
j.noise({buf:'brown',a:0.02,d:0.14,amp:0.16,lp:420,dest:pan});
};










SOUNDS.crowd_cheer=function(j,o){
var I=o.intensity,S=CROWD.size,dur=(1.6+1.4*I)*(0.72+0.4*S),peak=0.45+0.55*I;
var vox=peak*(0.3+0.7*S),hands=0.3*peak*(0.35+0.65*I)*(1.5-0.6*S);
var buf=j.crowd(['cheer0','cheer1']);
if(buf)j.sample({buffer:buf,rate:R(0.96,1.05),a:0.02,hold:dur*0.5,d:dur*0.5+0.3,amp:vox,lp:2000+1800*I*(0.55+0.45*S)});
j.noise({buf:'clap',a:0.3-0.16*(1-S),hold:dur*0.35,d:dur*0.6,amp:hands,hp:1100,lp:5500});
var k=(I*S-0.5)/0.5;
if(k<=0)return;
var b2=j.crowd(['cheer1','cheer0']);
if(b2)j.sample({buffer:b2,t:0.1+R(0,0.08),rate:R(0.9,0.96),a:0.15,hold:dur*0.45,d:dur*0.55,amp:0.4*vox*k,lp:1700+900*k,pan:R(0.25,0.5)*(Math.random()<0.5? -1:1)});
j.noise({buf:'pink',t:0.04,a:0.2,hold:dur*0.3,d:dur*0.6,amp:0.13*k*peak,bp:560,q:0.7});
var nw=Math.round(2.4*k);
for(var w=0;w<nw;w++){
var t=R(0.25,0.6+dur*0.3),f=R(1900,2500),pan=j.panner(R(-0.7,0.7));
j.tone({type:'sine',t:t,f:f,path:[[0.16,f*1.3],[0.38,f*0.94]],a:0.03,hold:0.05,d:0.18,amp:0.04*k,dest:pan});
}
};

SOUNDS.crowd_groan=function(j,o){
var I=0.6+0.4*o.intensity,S=CROWD.size,K=0.55+0.45*S,buf=j.crowd(['groan0','groan1']);
var g=j.crowdReady(['gasp0'],['ooh0','ooh1']);
if(g)j.sample({buffer:g,rate:R(1.02,1.1),a:0.004,hold:0.06,d:0.2,amp:0.55*I*K});
j.noise({buf:'pink',a:0.015,hold:0.03,d:0.14,amp:0.09*I*K,bp:1800,q:0.8});
if(buf)j.sample({buffer:buf,t:0.15,rate:R(0.95,1.04),a:0.03,d:0.4+0.25*S,amp:I*K});
};
SOUNDS.crowd_ooh=function(j,o){
var I=0.6+0.4*o.intensity,S=CROWD.size,buf=j.crowd(['ooh0','ooh1']);
if(buf)j.sample({buffer:buf,rate:R(0.96,1.05),a:0.01,d:0.3+0.12*S,amp:I*(0.55+0.45*S)});
};

SOUNDS.crowd_gasp=function(j,o){
var I=0.6+0.4*o.intensity,S=CROWD.size,K=0.55+0.45*S,buf=j.crowdReady(['gasp0'],['ooh0','ooh1']);
if(buf)j.sample({buffer:buf,rate:R(1.0,1.08),a:0.006,hold:0.12,d:0.34,amp:I*K});
j.noise({buf:'pink',a:0.02,hold:0.04,d:0.18,amp:0.1*I*K,bp:1800,q:0.8});
};

SOUNDS.crowd_chant=function(j,o){
var I=0.55+0.45*o.intensity,a=j.crowdReady(['chant0','chant1']),b=j.crowdReady(['chant1','chant0']);
if(!a)return;
var r=R(0.97,1.03),len=a.duration/r;
j.sample({buffer:a,rate:r,a:0.05,d:0.3,amp:0.85*I,pan:R(-0.3,0.3)});
if(b)j.sample({buffer:b,t:len-0.02,rate:r,a:0.02,d:0.5,amp:I,pan:R(-0.3,0.3)});
};

SOUNDS.crowd_anthem=function(j,o){
var I=0.55+0.45*o.intensity,a=j.crowdReady(['anthem0']);
if(a)j.sample({buffer:a,rate:R(0.98,1.02),a:0.08,d:0.5,amp:I,pan:R(-0.2,0.2)});
};

SOUNDS.crowd_wave=function(j,o){
var I=0.55+0.45*o.intensity,a=j.crowdReady(['wave0']);
if(!a)return;
var dur=a.duration,pan=j.panner(-0.85,0.85,dur);
j.sample({buffer:a,rate:1,a:0.4,d:0.8,amp:I,dest:pan});
j.noise({buf:'clap',t:dur*0.3,a:0.5,hold:dur*0.3,d:0.8,amp:0.1*I,hp:1200,lp:5000,dest:pan});
};





SOUNDS.crowd_rise=function(j,o){
var P=o.intensity,S=CROWD.size,air=o.air>0.3?Math.min(o.air,6):1.6+1.2*P,nb=crowdNew()?bedCache('excited'):null;
var up=clamp(air*0.7,0.6,2.4),hold=Math.max(0.3,air-up+0.3);
var lp=j.filter('lowpass',700,0.6,undefined,[[up,1100+2300*P*(0.5+0.5*S)]]);
var amp=(0.35+0.65*P)*(0.2+0.8*S);
if(nb)j.sample({buffer:nb.buf,offset:R(0.2,2.2),a:up,hold:hold,d:1.2,amp:2.3*amp,dest:lp});
else{
var b=j.crowdReady(['cheer0','cheer1']);
if(b)j.sample({buffer:b,rate:R(0.86,0.92),a:up,hold:hold,d:1.0,amp:0.8*amp,dest:lp});
}
j.noise({buf:'clap',t:up*0.4,a:up*0.6,hold:hold,d:1.0,amp:0.1*P*(1.3-0.6*S),hp:1100,lp:5200});
};
SOUNDS.six_horn=function(j){
/* Authentic stadium crowd eruption + clap wave + subtle warm low air horn */
var b=j.crowdReady(['cheer1','cheer0']);
if(b)j.sample({buffer:b,rate:R(0.96,1.03),a:0.03,hold:0.65,d:1.0,amp:0.74,lp:3100});
j.noise({buf:'clap',a:0.08,hold:0.55,d:0.85,amp:0.38,hp:950,lp:5200});
j.tone({type:'sine',f:92,path:[[0.22,62]],a:0.003,d:0.32,amp:0.24});
j.noise({buf:'brown',a:0.003,d:0.26,amp:0.22,lp:320});
var bp=j.filter('lowpass',740,0.7);
j.tone({type:'sawtooth',f:146.83,t:0.04,a:0.07,hold:0.34,d:0.28,amp:0.032,dest:bp});
j.tone({type:'sawtooth',f:220.0,t:0.04,a:0.07,hold:0.32,d:0.3,amp:0.022,dest:bp});
};
SOUNDS.fireworks=function(j,o){
var n=o.intensity>0.75?4:3;
for(var i=0;i<n;i++){
var t=i*0.42+R(0,0.15),I=1-i*0.12;
j.tone({type:'sine',t:t,f:R(68,82),path:[[0.28,36]],a:0.002,d:0.42,amp:0.46*I});
j.noise({buf:'brown',t:t,a:0.002,d:0.48,amp:0.48*I,lp:320});
j.noise({buf:'white',t:t,a:0.0005,d:0.02,amp:0.18*I,lp:1600});
j.noise({buf:'crackle',t:t+0.12+R(0,0.08),a:0.02,hold:0.2,d:0.65,amp:0.34*I,hp:1800,rate:R(0.9,1.1)});
}
};

SOUNDS.wicket_sting=function(j){
/* Realistic broadcast OUT moment: deep stadium drum thump + timber echo + crowd surge */
var w=j.crowdReady(['cheer1','cheer0','ooh0']);
if(w)j.sample({buffer:w,rate:R(0.95,1.02),a:0.015,hold:0.42,d:0.85,amp:0.48,lp:2600});
j.noise({buf:'clap',t:0.04,a:0.06,hold:0.32,d:0.65,amp:0.24,hp:1000,lp:4800});
j.tone({type:'sine',f:98,path:[[0.24,48]],a:0.002,d:0.38,amp:0.5});
j.noise({buf:'brown',a:0.001,d:0.26,amp:0.44,lp:260});
j.noise({buf:'pink',t:0.004,a:0.002,d:0.085,amp:0.24,bp:860,q:2.1});
var lp=j.filter('lowpass',520,0.7);
j.tone({type:'triangle',t:0.02,f:110,a:0.015,hold:0.18,d:0.48,amp:0.09,dest:lp});
j.tone({type:'triangle',t:0.02,f:164.81,a:0.015,hold:0.16,d:0.46,amp:0.06,dest:lp});
};
SOUNDS.win=function(j){
/* Realistic stadium victory roar + sustained applause + dignified timpani roll */
var b=j.crowdReady(['cheer0','cheer1']);
if(b)j.sample({buffer:b,rate:R(0.97,1.03),a:0.04,hold:1.15,d:1.4,amp:0.78,lp:3200});
j.noise({buf:'clap',a:0.1,hold:1.0,d:1.25,amp:0.42,hp:950,lp:5400});
j.tone({type:'sine',f:82,path:[[0.2,52]],a:0.003,d:0.42,amp:0.34});
j.tone({type:'sine',t:0.16,f:98,path:[[0.28,58]],a:0.003,d:0.56,amp:0.38});
j.noise({buf:'brown',t:0.16,a:0.004,d:0.44,amp:0.28,lp:290});
var lp=j.filter('lowpass',860,0.65);
[196.0,293.66].forEach(function(f,i){
j.tone({type:'triangle',t:0.16+i*0.04,f:f,a:0.05,hold:0.45,d:0.95,amp:0.075-i*0.015,dest:lp});
});
};
SOUNDS.lose=function(j){
/* Authentic subdued crowd groan + respectful scatter of applause + deep drum fade */
var g=j.crowdReady(['groan0','groan1','ooh0']);
if(g)j.sample({buffer:g,rate:R(0.93,0.99),a:0.05,hold:0.55,d:1.1,amp:0.68,lp:1850});
j.noise({buf:'clap',t:0.25,a:0.18,hold:0.4,d:0.9,amp:0.14,hp:950,lp:3600});
j.tone({type:'sine',f:78,path:[[0.4,44]],a:0.01,d:0.75,amp:0.26});
var lp=j.filter('lowpass',420,0.6);
j.tone({type:'triangle',t:0.05,f:110,a:0.08,hold:0.35,d:0.9,amp:0.06,dest:lp});
};
SOUNDS.ui_tap=function(j){
/* Crisp, subtle tactile broadcast UI tick */
j.noise({buf:'white',a:0.00015,d:0.0045,amp:0.24,bp:2600,q:2.2});
j.noise({buf:'pink',a:0.0002,d:0.007,amp:0.16,bp:980,q:1.8});
};
SOUNDS.ui_back=function(j){
/* Softer low tactile tick */
j.noise({buf:'white',a:0.0002,d:0.005,amp:0.16,bp:1550,q:2.0});
j.noise({buf:'pink',a:0.0003,d:0.009,amp:0.18,bp:540,q:1.6});
};




/* Realistic on-field running & crease cues (replaces synthetic robotic sawtooth speech calls) */
function turfSpike(j,t,vol,pitchK){
var k=pitchK*R(0.92,1.08);
j.noise({buf:'brown',t:t,a:0.002,d:0.055,amp:0.62*vol,lp:580*k,rate:k});
j.noise({buf:'pink',t:t+0.004,a:0.001,d:0.028,amp:0.32*vol,bp:1350*k,q:1.6});
j.noise({buf:'white',t:t+0.002,a:0.0008,d:0.018,amp:0.12*vol,bp:3200*k,q:2.0});
j.tone({type:'sine',t:t,f:96*k,path:[[0.04,64*k]],a:0.002,d:0.045,amp:0.22*vol});
}
function batCreaseTap(j,t,vol){
var k=R(0.94,1.06);
j.noise({buf:'pink',t:t,a:0.0005,d:0.018,amp:0.46*vol,bp:720*k,q:2.8});
j.noise({buf:'white',t:t,a:0.0003,d:0.006,amp:0.2*vol,bp:2200*k,q:2.0});
j.tone({type:'sine',t:t,f:175*k,path:[[0.022,108*k]],a:0.0008,d:0.024,amp:0.22*vol});
}
SOUNDS.call_yes=function(j){
/* Quick explosive sprint push-off on turf + subtle bat-drive cadence */
turfSpike(j,0,0.85,1.04);
turfSpike(j,0.13,0.95,1.1);
j.noise({buf:'pink',t:0.03,a:0.025,hold:0.05,d:0.09,amp:0.22,bp:880,q:1.4,bpPath:[[0.14,1320]]});
};
SOUNDS.call_no=function(j){
/* Firm turf plant/brake + solid bat grounded in crease ("stay!") */
turfSpike(j,0,0.9,0.84);
j.noise({buf:'pink',t:0.02,a:0.006,hold:0.04,d:0.11,amp:0.42,bp:620,q:1.1,bpPath:[[0.12,380]]});
batCreaseTap(j,0.06,0.92);
};
SOUNDS.call_wait=function(j){
/* Controlled spike shuffle / check stride on the pitch */
turfSpike(j,0,0.68,0.96);
j.noise({buf:'pink',t:0.07,a:0.012,d:0.08,amp:0.28,bp:980,q:1.3});
turfSpike(j,0.18,0.52,0.92);
};
SOUNDS.call_two=function(j){
/* Double-step urgent pivot at the crease calling back for the second */
batCreaseTap(j,0,0.75);
turfSpike(j,0.05,0.82,1.08);
turfSpike(j,0.16,0.92,1.14);
j.noise({buf:'pink',t:0.06,a:0.02,d:0.11,amp:0.24,bp:940,q:1.3,bpPath:[[0.16,1450]]});
};
SOUNDS.call_bowling=function(j){
/* Authentic wicketkeeper glove clap + light leather scuff */
for(var i=0;i<2;i++){
var t=i*R(0.14,0.19),k=R(0.95,1.05);
j.noise({buf:'pink',t:t,a:0.001,d:0.042,amp:0.52,lp:1180,hp:210});
j.tone({type:'sine',t:t,f:310*k,path:[[0.036,228*k]],a:0.001,d:0.034,amp:0.22});
}
};


SOUNDS.appeal=function(j,o){
var her=o.voice==='f'?'W':'';
if(her)wantHer();
var b=j.crowdReady(o.intensity>=0.7?['appeal1'+her,'appeal0'+her]:['appeal0'+her,'appeal1'+her]);
if(!b)return;
j.sample({buffer:b,rate:R(0.96,1.04),a:0.006,d:0.16,amp:0.85+0.15*o.intensity,lp:3400,pan:R(-0.12,0.12)});
};

SOUNDS.glove_clap=function(j){
for(var i=0;i<2;i++){
var t=i*R(0.16,0.22),k=R(0.95,1.05);
j.noise({buf:'pink',t:t,a:0.001,d:0.05,amp:0.5,lp:1100,hp:200});
j.tone({type:'sine',t:t,f:330*k,path:[[0.04,260*k]],a:0.001,d:0.04,amp:0.22});
}
};

SOUNDS.net_thwack=function(j,o){
var I=0.5+0.5*o.intensity;
j.noise({buf:'pink',a:0.003,d:0.16,amp:0.3*I,bp:1500,q:0.7});
j.noise({buf:'white',a:0.002,d:0.09,amp:0.12*I,hp:3000});
j.tone({type:'sine',f:210,path:[[0.06,150]],a:0.002,d:0.06,amp:0.18*I});
};

SOUNDS.replay_wipe=function(j){
/* Clean broadcast camera-whoosh transition (no arcade sine bell) */
var pan=j.panner(-0.6,0.6,0.22);
j.noise({buf:'pink',a:0.035,d:0.16,amp:0.36,bp:760,q:0.9,bpPath:[[0.1,2400],[0.22,1100]],dest:pan});
j.noise({buf:'brown',a:0.025,d:0.14,amp:0.22,lp:420,dest:pan});
j.tone({type:'sine',t:0.06,f:110,path:[[0.12,68]],a:0.004,d:0.12,amp:0.12});
};

SOUNDS.whistle_up=function(j){
/* Replaced shrill cartoon whistle with realistic short crowd applause lift */
var b=j.crowdReady(['cheer0','ooh0']);
if(b)j.sample({buffer:b,rate:1.0,a:0.04,hold:0.16,d:0.32,amp:0.26,lp:2200});
j.noise({buf:'clap',a:0.03,hold:0.14,d:0.28,amp:0.18,hp:1000,lp:4600});
};



SOUNDS.gull=function(j,o){
var n=1+Math.floor(R(0,3)),pan=j.panner(R(-0.8,0.8));
for(var i=0;i<n;i++){
var t=i*R(0.24,0.36),f=R(1500,1900),d=R(0.18,0.3),rough=j.lfo(R(38,52),f*0.05,t,d+0.1);
j.tone({type:'sawtooth',t:t,f:f,path:[[d*0.25,f*1.45],[d,f*0.8]],a:0.02,d:d,amp:0.05,lfo:rough,dest:pan});
j.tone({type:'sine',t:t,f:f*2,path:[[d*0.25,f*2.9],[d,f*1.6]],a:0.02,d:d*0.8,amp:0.025,dest:pan});
}
};

SOUNDS.moo=function(j){
var f=R(118,142),dur=R(1.1,1.6),pan=j.panner(R(-0.7,0.7));
var bp1=j.filter('bandpass',320,2.5,pan),bp2=j.filter('bandpass',760,3,pan);
var src=j.gain(1,bp1);var src2=j.gain(0.6,bp2);
j.tone({type:'sawtooth',f:f,path:[[dur*0.3,f*1.12],[dur,f*0.9]],a:0.25,hold:dur*0.4,d:dur*0.5,amp:0.5,dest:src});
j.tone({type:'sawtooth',f:f,path:[[dur*0.3,f*1.12],[dur,f*0.9]],a:0.3,hold:dur*0.35,d:dur*0.5,amp:0.4,dest:src2});
};

SOUNDS.bell=function(j,o){
var n=2+Math.floor(R(0,3)),f=R(390,430),pan=j.panner(R(-0.5,0.5));
for(var i=0;i<n;i++){
var t=i*1.15;
[[0.5,1,2.6],[1,0.7,2.0],[1.19,0.45,1.5],[1.5,0.3,1.2],[2,0.32,1.0],[2.51,0.16,0.7]].forEach(function(p){
j.tone({type:'sine',t:t,f:f*p[0],a:0.004,d:p[2],amp:0.035*p[1],dest:pan});
});
}
};

SOUNDS.birds=function(j){
var n=3+Math.floor(R(0,5)),pan=j.panner(R(-0.9,0.9)),t=0;
for(var i=0;i<n;i++){
var f=R(2800,5200),d=R(0.03,0.09);
j.tone({type:'sine',t:t,f:f,path:[[d,f*R(0.75,1.3)]],a:0.004,d:d,amp:0.035,dest:pan});
t+=d+R(0.03,0.12);
}
};

SOUNDS.pigeon=function(j){
var f=R(560,640),pan=j.panner(R(-0.6,0.6)),seq=[[0,0.3,1],[0.38,0.42,1.06],[0.88,0.26,0.96],[1.42,0.24,1],[1.74,0.24,0.98]];
seq.forEach(function(s){
j.tone({type:'sine',t:s[0],f:f*s[2],path:[[s[1],f*s[2]*0.96]],a:0.05,hold:s[1]*0.4,d:s[1]*0.5,amp:0.05,dest:pan});
});
};

SOUNDS.bark=function(j){
var pan=j.panner(R(-0.7,0.7)),f=R(380,480);
for(var i=0;i<2;i++){
var t=i*R(0.24,0.32),bp=j.filter('bandpass',900,2,pan);
j.tone({type:'sawtooth',t:t,f:f,path:[[0.05,f*1.3],[0.12,f*0.8]],a:0.004,d:0.12,amp:0.25,dest:bp});
j.noise({buf:'pink',t:t,a:0.003,d:0.08,amp:0.08,bp:1400,q:1,dest:pan});
}
};

SOUNDS.ship_horn=function(j){
var f=R(88,104),pan=j.panner(R(-0.5,0.5)),lp=j.filter('lowpass',700,0.8,pan);
j.tone({type:'sawtooth',f:f,a:0.4,hold:1.8,d:1.2,amp:0.16,dest:lp});
j.tone({type:'sawtooth',f:f*1.505,a:0.45,hold:1.7,d:1.2,amp:0.08,dest:lp});
};

SOUNDS.hadeda=function(j){
var n=2+Math.floor(R(0,2)),pan=j.panner(-0.7,0.7,2.2);
for(var i=0;i<n;i++){
var t=i*R(0.42,0.55),f=R(560,640)*(i===n-1?0.88:1),d=R(0.3,0.4),bp=j.filter('bandpass',1200,1.8,pan);
j.tone({type:'sawtooth',t:t,f:f,path:[[d*0.2,f*1.08],[d,f*0.72]],a:0.015,hold:d*0.3,d:d*0.6,amp:0.22,dest:bp});
}
};

SOUNDS.steel_pan=function(j){
var root=R(0,1)<0.5?523.25:587.33,pan=j.panner(R(-0.5,0.5));
var mel=[[0,0],[0.18,4],[0.36,7],[0.54,9],[0.72,7],[0.9,4],[1.08,2],[1.26,0],[1.62,7],[1.8,0]];
mel.forEach(function(m){
var f=root*Math.pow(2,m[1]/12);
j.tone({type:'sine',t:m[0],f:f,a:0.004,d:0.32,amp:0.05,dest:pan});
j.tone({type:'sine',t:m[0],f:f*2.01,a:0.003,d:0.18,amp:0.025,dest:pan});
j.tone({type:'sine',t:m[0],f:f*3.03,a:0.002,d:0.08,amp:0.012,dest:pan});
});
};

SOUNDS.dhol=function(j){
var pan=j.panner(R(-0.6,0.6)),beats=[[0,1],[0.27,0],[0.4,0],[0.54,1],[0.81,0],[0.94,1],[1.08,1],[1.35,0],[1.48,0],[1.62,1]];
beats.forEach(function(b){
if(b[1]){j.tone({type:'sine',t:b[0],f:120,path:[[0.12,70]],a:0.002,d:0.16,amp:0.3,dest:pan});j.noise({buf:'pink',t:b[0],a:0.001,d:0.06,amp:0.2,lp:600,dest:pan});}
else j.noise({buf:'white',t:b[0],a:0.0008,d:0.05,amp:0.16,bp:2400,q:1.6,dest:pan});
});
};

SOUNDS.brass=function(j){
var root=R(392,415),pan=j.panner(R(-0.6,0.6)),lp=j.filter('lowpass',2600,0.9,pan);
[[0,0.14,0],[0.17,0.14,0],[0.34,0.14,0],[0.51,0.6,5]].forEach(function(n){
var f=root*Math.pow(2,n[2]/12);
j.tone({type:'sawtooth',t:n[0],f:f*0.985,path:[[0.04,f]],a:0.02,hold:n[1]*0.6,d:n[1]*0.5,amp:0.07,vib:n[1]>0.3?{rate:5.5,depth:f*0.01}:null,dest:lp});
});
};

SOUNDS.baa=function(j){
var f=R(290,340),pan=j.panner(R(-0.7,0.7)),bp=j.filter('bandpass',950,2,pan),lfo=j.lfo(R(22,28),f*0.06,0,0.9);
j.tone({type:'sawtooth',f:f,path:[[0.6,f*0.92]],a:0.04,hold:0.3,d:0.35,amp:0.2,lfo:lfo,dest:bp});
};

SOUNDS.mower=function(j){
var f=R(58,66),dur=R(3.5,5),pan=j.panner(-0.6*(R(0,1)<0.5?1: -1),0.6,dur),lp=j.filter('lowpass',900,0.8,pan);
j.tone({type:'sawtooth',f:f*2,path:[[dur*0.5,f*2.06],[dur,f*1.96]],a:dur*0.3,hold:dur*0.3,d:dur*0.4,amp:0.05,dest:lp});
j.noise({buf:'pink',a:dur*0.3,hold:dur*0.3,d:dur*0.4,amp:0.03,bp:700,q:1.2,dest:pan});
};

SOUNDS.teacup=function(j){
var f=R(2900,3400),pan=j.panner(R(-0.4,0.4));
j.tone({type:'sine',f:f,a:0.001,d:0.12,amp:0.035,dest:pan});
j.tone({type:'sine',t:0.07,f:f*1.13,a:0.001,d:0.09,amp:0.025,dest:pan});
};




SOUNDS.crickets=function(j){
var n=1+Math.floor(R(0,2.6)),dur=R(2.2,4.2);
for(var c=0;c<n;c++){
var f=R(4300,5200),pan=j.panner(R(-0.85,0.85)),t=R(0,0.6),per=R(0.42,0.7),pulses=2+Math.floor(R(0,3)),amp=R(0.02,0.04);
while(t<dur){
for(var p=0;p<pulses;p++)j.tone({type:'sine',t:t+p*0.032,f:f,a:0.003,hold:0.008,d:0.012,amp:amp,dest:pan});
t+=per*R(0.92,1.08);
}
}
};
SOUNDS.cowbell=function(j){
var f=R(520,760),pan=j.panner(R(-0.8,0.8)),lp=j.filter('lowpass',3200,0.7,pan),n=2+Math.floor(R(0,4)),t=0;
for(var i=0;i<n;i++){
var a=R(0.5,1);
[[1,1,0.5],[2.62,0.55,0.32],[4.15,0.3,0.2],[5.43,0.16,0.14]].forEach(function(pp){
j.tone({type:'sine',t:t,f:f*pp[0],a:0.002,d:pp[2],amp:0.05*pp[1]*a,dest:lp});
});
j.noise({buf:'white',t:t,a:0.0005,d:0.01,amp:0.03*a,bp:f*3,q:3,dest:lp});
t+=R(0.18,0.7);
}
};
SOUNDS.crow=function(j){
var n=2+Math.floor(R(0,2)),pan=j.panner(R(-0.8,0.8)),bp=j.filter('bandpass',1250,1.6,pan);
for(var i=0;i<n;i++){
var t=i*R(0.38,0.52),f=R(560,680),d=R(0.2,0.28),rough=j.lfo(R(55,75),f*0.12,t,d+0.05);
j.tone({type:'sawtooth',t:t,f:f,path:[[d*0.3,f*1.12],[d,f*0.82]],a:0.012,hold:d*0.3,d:d*0.6,amp:0.2,lfo:rough,dest:bp});
}
};



SOUNDS.coin_tick=function(j){
/* Crisp subtle metallic counter tick */
j.noise({buf:'white',a:0.00015,d:0.005,amp:0.22,bp:2900,q:3.8});
j.noise({buf:'pink',a:0.0002,d:0.007,amp:0.14,bp:1200,q:2.4});
};

SOUNDS.star_pop=function(j){
/* Tactile scoreboard notch click (no cartoon pop) */
j.noise({buf:'pink',a:0.0004,d:0.016,amp:0.32,bp:1100,q:2.0});
j.noise({buf:'white',a:0.0002,d:0.006,amp:0.18,bp:2800,q:2.8});
j.tone({type:'sine',f:280,path:[[0.028,195]],a:0.001,d:0.038,amp:0.12});
};

SOUNDS.level_up=function(j){
/* Realistic stadium milestone applause + warm double timpani hit (no arcade arpeggio) */
var b=j.crowdReady(['cheer0','cheer1']);
if(b)j.sample({buffer:b,rate:R(0.97,1.03),a:0.05,hold:0.55,d:0.9,amp:0.46,lp:2600});
j.noise({buf:'clap',a:0.08,hold:0.5,d:0.85,amp:0.3,hp:950,lp:5000});
j.tone({type:'sine',f:92,path:[[0.18,60]],a:0.003,d:0.28,amp:0.32});
j.tone({type:'sine',t:0.14,f:123.5,path:[[0.26,74]],a:0.003,d:0.42,amp:0.34});
j.noise({buf:'brown',t:0.14,a:0.003,d:0.3,amp:0.24,lp:300});
var lp=j.filter('lowpass',720,0.7);
j.tone({type:'triangle',t:0.14,f:246.94,a:0.02,hold:0.22,d:0.58,amp:0.055,dest:lp});
};

SOUNDS.bag_shake=function(j){
/* Realistic canvas kitbag shuffle and leather gear rustle */
for(var i=0;i<3;i++){
var t=i*0.11+R(0,0.015);
j.noise({buf:'pink',t:t,a:0.012,d:0.075,amp:0.46,bp:R(780,1200),q:1.0});
j.noise({buf:'brown',t:t,a:0.006,d:0.06,amp:0.42,lp:360});
j.noise({buf:'white',t:t+R(0.01,0.045),a:0.001,d:0.022,amp:0.12,bp:R(1900,2900),q:3.0});
}
};

SOUNDS.bag_burst=function(j){
/* Realistic kitbag zipper open + soft leather thud (no arcade sparkle burst) */
j.noise({buf:'pink',a:0.004,d:0.18,amp:0.46,bp:1400,q:1.2,bpPath:[[0.16,2800]]});
j.noise({buf:'brown',a:0.003,d:0.14,amp:0.44,lp:420});
j.tone({type:'sine',f:112,path:[[0.09,54]],a:0.002,d:0.14,amp:0.34});
};

SOUNDS.reveal_common=function(j){
/* Subtle tactile card snap */
j.noise({buf:'pink',a:0.0006,d:0.028,amp:0.34,bp:980,q:1.6});
j.noise({buf:'white',a:0.0003,d:0.01,amp:0.16,bp:2400,q:2.2});
j.tone({type:'sine',f:165,path:[[0.04,108]],a:0.001,d:0.05,amp:0.14});
};
SOUNDS.reveal_rare=function(j){
/* Crisp weighted card snap + soft muted low drum pulse */
j.noise({buf:'pink',a:0.0006,d:0.036,amp:0.38,bp:920,q:1.4});
j.tone({type:'sine',f:132,path:[[0.12,72]],a:0.002,d:0.18,amp:0.28});
j.noise({buf:'brown',a:0.002,d:0.1,amp:0.24,lp:360});
};
SOUNDS.reveal_epic=function(j){
/* Broadcast reveal swell + warm low drum + light stadium clap */
j.noise({buf:'pink',a:0.14,d:0.12,amp:0.22,bp:680,q:0.8,bpPath:[[0.2,1800]]});
j.tone({type:'sine',t:0.16,f:110,path:[[0.24,58]],a:0.003,d:0.38,amp:0.38});
j.noise({buf:'brown',t:0.16,a:0.003,d:0.24,amp:0.3,lp:320});
j.noise({buf:'clap',t:0.18,a:0.05,hold:0.2,d:0.55,amp:0.22,hp:950,lp:4600});
};

SOUNDS.reveal_legendary=function(j){
/* Stadium championship reveal: crowd cheer lift + double timpani + applause */
var b=j.crowdReady(['cheer1','cheer0']);
if(b)j.sample({buffer:b,t:0.28,rate:R(0.96,1.02),a:0.06,hold:0.65,d:1.0,amp:0.56,lp:2900});
j.noise({buf:'pink',a:0.26,d:0.08,amp:0.24,bp:480,q:0.8,bpPath:[[0.3,2200]]});
j.tone({type:'sine',t:0.28,f:88,path:[[0.34,48]],a:0.004,d:0.58,amp:0.46});
j.noise({buf:'brown',t:0.28,a:0.004,d:0.42,amp:0.34,lp:280});
j.noise({buf:'clap',t:0.32,a:0.08,hold:0.55,d:0.95,amp:0.34,hp:950,lp:5200});
var lp=j.filter('lowpass',780,0.65);
[196.0,293.66].forEach(function(f){
j.tone({type:'triangle',t:0.3,f:f,a:0.05,hold:0.38,d:0.85,amp:0.065,dest:lp});
});
};

SOUNDS.ui_toggle=function(j){
/* Crisp physical switch click (no chirp) */
j.noise({buf:'white',a:0.00015,d:0.005,amp:0.26,bp:2200,q:2.4});
j.noise({buf:'pink',a:0.00025,d:0.01,amp:0.2,bp:820,q:2.0});
j.tone({type:'sine',f:240,path:[[0.015,150]],a:0.0008,d:0.018,amp:0.1});
};

SOUNDS.wait_tick=function(j){
/* Soft mechanical broadcast clock tick */
j.noise({buf:'white',a:0.0002,d:0.006,amp:0.18,bp:2100,q:3.4});
j.noise({buf:'pink',a:0.0003,d:0.01,amp:0.14,bp:760,q:2.5});
};



SOUNDS.four_rope=function(j,o){
var k=R(0.97,1.03),I=0.75+0.25*o.intensity;
j.noise({buf:'white',a:0.0003,d:0.004,amp:0.4*I,hp:2200,lp:9000});
j.noise({buf:'white',a:0.0006,d:0.055,amp:0.62*I,bp:1150*k,q:2.2});
j.tone({type:'triangle',f:640*k,path:[[0.08,548*k]],a:0.0012,d:0.09,amp:0.36*I});
j.tone({type:'sine',f:1290*k,path:[[0.05,1220*k]],a:0.001,d:0.05,amp:0.13});
j.tone({type:'sine',t:0.04,f:176*k,path:[[0.1,112*k]],a:0.003,d:0.13,amp:0.36*I});
j.noise({buf:'pink',t:0.036,a:0.004,d:0.13,amp:0.5*I,bp:430*k,q:1.4});
j.noise({buf:'brown',t:0.04,a:0.003,d:0.1,amp:0.36*I,lp:760});
};

SOUNDS.eye_up=function(j){
/* Subtle confident bat tap & breath cue instead of rising triad chime */
j.noise({buf:'pink',a:0.0005,d:0.022,amp:0.34,bp:820,q:2.0});
j.tone({type:'sine',f:210,path:[[0.03,140]],a:0.001,d:0.036,amp:0.22});
j.noise({buf:'pink',t:0.09,a:0.0005,d:0.02,amp:0.26,bp:940,q:2.0});
j.tone({type:'sine',t:0.09,f:245,path:[[0.028,162]],a:0.001,d:0.032,amp:0.16});
};

SOUNDS.rhythm_tick=function(j){
/* Crisp wooden stump/bat rhythm click (no sine ping) */
j.noise({buf:'white',a:0.0002,d:0.006,amp:0.22,bp:2200,q:3.0});
j.noise({buf:'pink',a:0.0004,d:0.014,amp:0.24,bp:860,q:2.6});
j.tone({type:'sine',f:320,path:[[0.018,210]],a:0.0008,d:0.02,amp:0.1});
};


SOUNDS.callout=function(j){
/* Subtle broadcast scoreboard lower-third tick (no cartoon ding-dong) */
j.noise({buf:'pink',a:0.001,d:0.024,amp:0.28,bp:920,q:1.8});
j.noise({buf:'white',a:0.0004,d:0.01,amp:0.14,bp:2200,q:2.4});
j.tone({type:'sine',t:0.01,f:180,path:[[0.05,126]],a:0.002,d:0.075,amp:0.14});
};

SOUNDS.tutorial_ok=function(j){
/* Warm wooden confirmation tap + soft click */
j.noise({buf:'pink',a:0.0004,d:0.022,amp:0.32,bp:880,q:2.2});
j.tone({type:'sine',f:260,path:[[0.04,175]],a:0.001,d:0.055,amp:0.18});
j.noise({buf:'white',t:0.05,a:0.0003,d:0.008,amp:0.14,bp:2500,q:2.6});
};




SOUNDS.focus_on=function(j){
/* Realistic deep stadium hush / air-pressure drop (no sci-fi laser sweep) */
j.noise({buf:'brown',a:0.04,d:0.42,amp:0.42,lp:420,lpPath:[[0.4,190]]});
j.noise({buf:'pink',a:0.03,d:0.36,amp:0.24,bp:900,q:0.7,bpPath:[[0.35,340]]});
j.tone({type:'sine',t:0.01,f:68,path:[[0.38,44]],a:0.006,d:0.44,amp:0.22});
};

SOUNDS.focus_off=function(j){
/* Realistic stadium ambience exhale / release (no synth chirp up) */
j.noise({buf:'pink',a:0.05,d:0.22,amp:0.26,bp:480,q:0.8,bpPath:[[0.22,1250]]});
j.noise({buf:'brown',a:0.04,d:0.2,amp:0.18,lp:360});
};


SOUNDS.heartbeat=function(j,o){
var I=0.7+0.3*o.intensity;
j.tone({type:'sine',f:62,path:[[0.1,42]],a:0.004,d:0.13,amp:0.3*I});
j.tone({type:'triangle',f:190,path:[[0.08,110]],a:0.004,d:0.08,amp:0.22*I});
j.noise({buf:'white',a:0.002,d:0.06,amp:0.9*I,bp:720,q:1.1});
j.tone({type:'sine',f:560,path:[[0.05,470]],a:0.002,d:0.05,amp:0.14*I});
j.tone({type:'sine',t:0.17,f:70,path:[[0.08,48]],a:0.004,d:0.1,amp:0.22*I});
j.tone({type:'triangle',t:0.17,f:220,path:[[0.07,130]],a:0.004,d:0.06,amp:0.16*I});
j.noise({buf:'white',t:0.17,a:0.002,d:0.05,amp:0.62*I,bp:820,q:1.1});
j.tone({type:'sine',t:0.17,f:620,path:[[0.04,520]],a:0.002,d:0.04,amp:0.1*I});
};












var DEFS={
bat_perfect:{gain:2.35,cap:2},bat_good:{gain:2.2,cap:2},bat_edge:{gain:3.7,cap:2},
bat_block:{gain:2.15,cap:2},bounce:{gain:0.8,cap:3,phone:1.65},stumps:{gain:6.1,cap:2},
catch:{gain:3.75,cap:2},whoosh:{gain:4.75,cap:2},footstep:{gain:1.55,cap:4,phone:1.35},
throw:{gain:3.95,cap:2},crowd_cheer:{gain:0.92,cap:2},crowd_groan:{gain:0.78,cap:2},
crowd_ooh:{gain:0.72,cap:2},six_horn:{gain:1.65,cap:1},fireworks:{gain:1.55,cap:2},
wicket_sting:{gain:1.62,cap:1},ui_tap:{gain:3.1,cap:3},ui_back:{gain:2.35,cap:3},
win:{gain:2.55,cap:1},lose:{gain:1.35,cap:1},coin_tick:{gain:1.422,cap:4},
star_pop:{gain:2.087,cap:3},level_up:{gain:2.15,cap:1},bag_shake:{gain:5.413,cap:1},
bag_burst:{gain:1.561,cap:1},reveal_common:{gain:1.217,cap:2},reveal_rare:{gain:1.483,cap:2},
reveal_epic:{gain:1.679,cap:2},reveal_legendary:{gain:1.467,cap:1},
ui_toggle:{gain:3.8,cap:3},wait_tick:{gain:2.937,cap:2},tutorial_ok:{gain:1.75,cap:2},
focus_on:{gain:1.72,cap:1},focus_off:{gain:2.16,cap:1},heartbeat:{gain:2.05,cap:2},

four_rope:{gain:3.25,cap:1,phone:1.3},eye_up:{gain:3.95,cap:1},rhythm_tick:{gain:3.6,cap:2},
callout:{gain:4.1,cap:1},

bat_ok:{gain:1.88,cap:2},bat_nick:{gain:3.25,cap:2},bat_pad:{gain:2.6,cap:2},glove_thud:{gain:2.85,cap:2},
crowd_gasp:{gain:0.76,cap:1},crowd_chant:{gain:0.78,cap:1},crowd_anthem:{gain:0.75,cap:1},crowd_wave:{gain:0.76,cap:1},


call_yes:{gain:1.4,cap:1},call_no:{gain:1.45,cap:1},call_wait:{gain:1.25,cap:1},call_two:{gain:1.45,cap:1},
call_bowling:{gain:1.35,cap:1},glove_clap:{gain:2.2,cap:1},net_thwack:{gain:2.45,cap:2},replay_wipe:{gain:6.0,cap:1},
whistle_up:{gain:3.75,cap:1},

ovation:{gain:0.88,cap:1},pa_chime:{gain:2.85,cap:1},card_sweep:{gain:2.15,cap:1},


gull:{gain:4.0,cap:2},moo:{gain:1.4,cap:1},bell:{gain:3.2,cap:1},birds:{gain:5.4,cap:2},pigeon:{gain:3.5,cap:1},
bark:{gain:2.1,cap:1},ship_horn:{gain:1.55,cap:1},hadeda:{gain:2.5,cap:1},steel_pan:{gain:3.9,cap:1},
dhol:{gain:1.85,cap:1},brass:{gain:3.15,cap:1},baa:{gain:2.0,cap:1},mower:{gain:2.5,cap:1},teacup:{gain:3.2,cap:1},

pad_thud:{gain:1.8,cap:2},keeper_take:{gain:2.9,cap:2},ball_by:{gain:4.0,cap:1},runup_steps:{gain:1.3,cap:1},
appeal:{gain:1.32,cap:1},crowd_rise:{gain:0.9,cap:1},
crickets:{gain:4.2,cap:1},cowbell:{gain:3.4,cap:1},crow:{gain:1.6,cap:1}
};

function voiceGain(def,phone){return def.gain*(phone&&def.phone?def.phone:1);}
var DEFAULT_INTENSITY={crowd_cheer:0.84,fireworks:0.75};



var DUCK={
bat_perfect:[0.62,0.14,0.45],stumps:[0.42,0.38,0.85],six_horn:[0.38,1.0,1.3],wicket_sting:[0.32,0.9,1.4],
fireworks:[0.52,0.85,1.1],win:[0.42,1.25,1.5],lose:[0.45,1.25,1.5],level_up:[0.48,0.9,1.15],
reveal_epic:[0.6,0.6,1.0],reveal_legendary:[0.35,1.5,1.6],bag_burst:[0.6,0.4,0.9],
four_rope:[0.64,0.22,0.62]
};

function duckLevelAt(st,t){
var rest=st.rest===undefined?1:st.rest;
if(t<=st.until)return st.depth;
return rest-(rest-st.depth)*Math.exp(-(t-st.until)/Math.max(0.05,st.rel/3));
}

function duckParam(param,t,d,st){
var rest=st.rest===undefined?1:st.rest;
var cur=duckLevelAt(st,t),depth=Math.min(d[0],rest),holdEnd=t+0.03+d[1],rel=d[2];
if(st.until>t){depth=Math.min(depth,st.depth);holdEnd=Math.max(holdEnd,st.until);rel=Math.max(rel,st.rel);}
try{
param.cancelScheduledValues(t);
param.setValueAtTime(cur,t);
param.linearRampToValueAtTime(depth,t+0.03);
param.setValueAtTime(depth,holdEnd);
param.setTargetAtTime(rest,holdEnd,rel/3);
}catch(e){}
st.until=holdEnd;st.depth=depth;st.rel=rel;
}

function duckRest(param,t,st,rest,tc){
var cur=duckLevelAt(st,t);
st.rest=rest;
try{
param.cancelScheduledValues(t);
param.setValueAtTime(cur,t);
if(st.until>t){
st.depth=Math.min(st.depth,rest);
param.linearRampToValueAtTime(st.depth,t+0.03);
param.setValueAtTime(st.depth,st.until);
param.setTargetAtTime(rest,st.until,st.rel/3);
}else{
param.setTargetAtTime(rest,t,tc);
st.depth=cur;st.until=t;st.rel=tc*3;
}
}catch(e){}
}
var liveDuck={until: -1,depth:1,rel:1,rest:1};

function duck(depth,holdSec,releaseSec){
if(!ctx|| !ambBus|| !canSchedule())return false;
duckParam(ambBus.gain,ctx.currentTime+0.004,[clamp(num(depth,0.5),0.05,1),clamp(num(holdSec,0.6),0,5),clamp(num(releaseSec,1),0.05,6)],liveDuck);
return true;
}

function normOpts(name,opts){
opts=opts||{};
var pitch=clamp(num(opts.pitch,1),0.25,4);
return{
volume:clamp(num(opts.volume,1),0,2),
pitch:pitch,
pitchK:pitch,
intensity:clamp(num(opts.intensity,DEFAULT_INTENSITY[name]!==undefined?DEFAULT_INTENSITY[name]:1),0,1),

lofted: !!opts.lofted,live: !!opts.live,secs:opts.secs,release:opts.release,pace:opts.pace,
offset:num(opts.offset,0),dur:num(opts.dur,0),air:num(opts.air,0),
voice:opts.voice==='f'?'f':null
};
}
function build(c,bank,out,t0,name,o,phone){
var j=new Job(c,bank,out,t0,o.pitch,phone);
SOUNDS[name](j,o);
return j;
}



function speakerFilters(a,b,name,t){
var sp=SPEAKERS[name],qa=sp.order===4?0.5412:0.7071,fb=sp.order===4?sp.hp:10,qb=sp.order===4?1.3066:0.5;
if(t===undefined){a.frequency.value=sp.hp;a.Q.value=qa;b.frequency.value=fb;b.Q.value=qb;return;}
a.frequency.setTargetAtTime(sp.hp,t,0.05);a.Q.setTargetAtTime(qa,t,0.05);
b.frequency.setTargetAtTime(fb,t,0.05);b.Q.setTargetAtTime(qb,t,0.05);
}
function buildGraph(c,spk){
var m=mkGain(c,0);
var k=c.createDynamicsCompressor();
k.threshold.value=COMP.threshold;k.knee.value=COMP.knee;k.ratio.value=COMP.ratio;
k.attack.value=COMP.attack;k.release.value=COMP.release;
var a=null,b=null;
try{
a=c.createBiquadFilter();b=c.createBiquadFilter();a.type='highpass';b.type='highpass';
speakerFilters(a,b,spk);
m.connect(a);a.connect(b);b.connect(k);
}catch(e0){a=b=null;m.connect(k);}

var lift=mkGain(c,dbGain(LOUD.liftDb)),gt=mkGain(c,1),vol=mkGain(c,1),lim=null,limOut=vol;
k.connect(lift);lift.connect(gt);gt.connect(vol);
try{
lim=c.createDynamicsCompressor();
var L=LOUD.limiter;
lim.threshold.value=L.threshold;lim.knee.value=L.knee;lim.ratio.value=L.ratio;
lim.attack.value=L.attack;lim.release.value=L.release;
limOut=mkGain(c,1/limiterMakeup());
vol.connect(lim);lim.connect(limOut);
}catch(e1){lim=null;limOut=vol;}
var sh=null,end=mkGain(c,1);
try{
var pre=mkGain(c,1/CLIP.range);
sh=c.createWaveShaper();
sh.curve=softClipCurve();

try{sh.oversample=spk==='phone'?'none':'2x';}catch(e){}
limOut.connect(pre);pre.connect(sh);sh.connect(end);
}catch(e2){sh=null;limOut.connect(end);}
end.connect(c.destination);
var s=mkGain(c,1),cr=mkGain(c,1),am=mkGain(c,1),mu=mkGain(c,0),cm=mkGain(c,1);
s.connect(m);cr.connect(m);mu.connect(m);cm.connect(m);



var f=null,sg=mkGain(c,1),mo=mkGain(c,1);
sg.connect(cr);mo.connect(sg);
try{f=mkFilter(c,'lowpass',FOCUS_LP.open,0.5);am.connect(f);f.connect(mo);}
catch(e3){f=null;am.connect(mo);}
return{master:m,hpA:a,hpB:b,comp:k,lift:lift,gate:gt,vol:vol,lim:lim,limOut:limOut,clip:sh,out:end,
sfx:s,crowd:cr,amb:am,ambFocus:f,music:mu,commentary:cm,scene:sg,moment:mo};
}



function limiterMakeup(){
var L=LOUD.limiter,T=L.threshold,outDb=0>T?T+(0-T)/L.ratio:0;
return Math.pow(1/dbGain(outDb),0.6);
}

var FOCUS_LP={open:18000,focused:620,level:0.55};

function setFocus(on){
focusOn= !!on;
if(!ctx|| !ambFocus|| !ambBus)return false;
var t=ctx.currentTime;
try{
ambFocus.frequency.cancelScheduledValues(t);
ambFocus.frequency.setValueAtTime(Math.max(40,ambFocus.frequency.value),t);
ambFocus.frequency.setTargetAtTime(focusOn?FOCUS_LP.focused:FOCUS_LP.open,t,focusOn?0.05:0.15);
}catch(e){}
duckRest(ambBus.gain,t,liveDuck,focusOn?FOCUS_LP.level:1,focusOn?0.05:0.15);
return true;
}
function masterLevel(){return muted?0:SPEAKERS[speaker].trim;}
function ramp(param,v,tc,delay){
if(!ctx|| !param)return;
var t=ctx.currentTime+(delay||0);
try{param.cancelScheduledValues(ctx.currentTime);param.setTargetAtTime(v,t,tc);}
catch(e){param.value=v;}
}
function applyMaster(tc,delay){if(master)ramp(master.gain,masterLevel(),tc||0.03,delay);}

function userActivated(){
var nav=root.navigator,ua=nav&&nav.userActivation;
return!ua||ua.hasBeenActive||ua.isActive;
}








var WARM_RATE_GUESS=48000;
var warm={started:false,ctx:null,graph:null,spk:null,settling:false,failed:false,pending:false,done:false};
function idleSoon(fn,ms){
try{if(typeof root.requestIdleCallback==='function'){root.requestIdleCallback(fn,{timeout:ms||2000});return;}}catch(e){}
later(fn,250);
}

function warmUp(){
if(warm.started||unavailable|| !ACtor())return warm.started;
warm.started=true;
warm.pending=true;
later(function(){idleSoon(warmStep,1000);},200);
return true;
}
function warmNext(){if(!warm.pending){warm.pending=true;idleSoon(warmStep,600);}}
function warmStep(){
warm.pending=false;
var doc=root.document;
if(doc&&doc.hidden){later(warmNext,1000);return;}
try{
if(!ctx&& !warm.ctx&& !warm.failed&& !isIOS()&&nowMs()>=retryAt){warmContext();warmNext();return;}
if(!ctx&&warm.ctx&& !warm.graph){warm.graph=buildGraph(warm.ctx,speaker);warm.spk=speaker;warmNext();return;}
var c=ctx||warm.ctx,rate=c?c.sampleRate:WARM_RATE_GUESS;
for(var i=0;i<BANK_PARTS.length;i++){
var p=BANK_PARTS[i];
if(bankHas(rate,p))continue;
if(c){if(!bankFor(c,true)[p])health.errors++;}
else{var pre=bankData[rate]||(bankData[rate]={});pre[p]=BANK_GEN[p](rate);bankMade++;}
warmNext();
return;
}
warm.done=true;
}catch(e){health.errors++;warm.done=true;}
}

function warmContext(){
var C=ACtor(),c=null;
try{c=new C({latencyHint:'interactive'});}
catch(e){try{c=new C();}catch(e2){c=null;}}
if(!c){warm.failed=true;return;}
warm.ctx=c;
if(c.state==='running'){
warm.settling=true;
var settled=function(){
warm.settling=false;
if(ctx===c)requestResume();
};
try{var p=c.suspend();if(p&&typeof p.then==='function')p.then(settled,settled);else settled();}
catch(e3){settled();}
}
}

function takeWarm(){
var c=warm.ctx,g=warm.graph;
warm.ctx=null;warm.graph=null;
if(!c)return null;
if(c.state==='closed')return null;
if(g&&warm.spk!==speaker){try{g.vol.disconnect();}catch(e){}g=null;}
return{c:c,g:g};
}



var RETRY_MS=[1000,5000,30000],MAX_CTX_FAILS=8,retryAt=0;
var health={errors:0,ctxFails:0,resumeFails:0,drops:0,steals:0,refused:0,fileFails:0,lastError:''};
function ctxFailed(why){
health.ctxFails++;health.errors++;health.lastError=String(why||'context').slice(0,80);
if(health.ctxFails>=MAX_CTX_FAILS)unavailable=true;
else retryAt=nowMs()+RETRY_MS[Math.min(health.ctxFails-1,RETRY_MS.length-1)];
}

function ensureContext(force){
if(ctx)return ctx;
if(unavailable)return null;
var C=ACtor();
if(!C){unavailable=true;return null;}
if(!force&& !userActivated())return null;
if(nowMs()<retryAt)return null;
applySession(true);
var w=takeWarm(),g=w?w.g:null;
if(w)ctx=w.c;
else{

var hint=isIOS()?'balanced':'interactive';
try{ctx=new C({latencyHint:hint});}
catch(e){try{ctx=new C();}catch(e2){ctx=null;ctxFailed(e2&&e2.message);return null;}}
}
try{
if(!g)g=buildGraph(ctx,speaker);
master=g.master;hpA=g.hpA;hpB=g.hpB;comp=g.comp;clipper=g.clip;gate=g.gate;outVol=g.vol;
limiter=g.lim;outEnd=g.out;
sfxBus=g.sfx;crowdBus=g.crowd;ambBus=g.amb;ambFocus=g.ambFocus;musicBus=g.music;commentaryBus=g.commentary;sceneGate=g.scene;momentGain=g.moment;
sceneGate.gain.value=sceneOn?1:0;
master.gain.value=masterLevel();
outVol.gain.value=volumeGain(volume);
crowdBus.gain.value=crowdGain(crowdVol);
bankFor(ctx,true);
for(var r in bankData)if(bankData.hasOwnProperty(r)&& +r!==ctx.sampleRate)delete bankData[r];
}catch(e3){
try{ctx.close();}catch(e4){}
ctx=null;master=hpA=hpB=comp=clipper=gate=outVol=limiter=outEnd=null;
sfxBus=crowdBus=ambBus=ambFocus=musicBus=commentaryBus=sceneGate=momentGain=null;
ctxFailed(e3&&e3.message);return null;
}
if(!warm.started)warmUp();
else{warm.done=false;warmNext();}
watchContext(ctx);
dog.wall=0;
if(dog.timer===null)dog.timer=later(watchdogTick,2000);
startCrowdJob(ctx);
if(ambWanted!==null)startAmbienceNow(ambWanted);
if(focusOn)setFocus(true);
try{venueLive();weatherLive();musicLive();}catch(e5){}
return ctx;
}


function watchContext(c){
var h=function(){onContextState();};
try{if(c.addEventListener)c.addEventListener('statechange',h,false);else c.onstatechange=h;}
catch(e){}
}
function onContextState(){
if(!ctx||warm.settling)return;
var st=ctx.state;
if(st==='running'){
everRan=true;
if(needFade&& !appSuspended&& !hiddenSuspended&&suspendTimer===null)fadeIn();

if(music.want&& !music.src){try{musicLive();}catch(e){}}
}else if(st!=='closed'&&everRan)holdSilent();
}

function holdSilent(){
needFade=true;
if(!ctx|| !gate)return;
try{
var t=ctx.currentTime;
gate.gain.cancelScheduledValues(t);
if(ctx.state==='running'){gate.gain.setValueAtTime(gate.gain.value,t);gate.gain.linearRampToValueAtTime(0,t+0.02);}
else gate.gain.value=0;
}catch(e){}
}
function fadeIn(){
needFade=false;
if(!ctx|| !gate)return;
var t=ctx.currentTime;
try{gate.gain.cancelScheduledValues(t);gate.gain.setValueAtTime(0,t);gate.gain.linearRampToValueAtTime(1,t+0.25);}
catch(e){gate.gain.value=1;}
}

function softSuspend(){
if(!ctx)return;
if(ctx.state!=='running'){holdSilent();return;}
holdSilent();
cancel(suspendTimer);
var doIt=function(){
suspendTimer=null;
if(ctx&&(appSuspended||hiddenSuspended)&&ctx.state==='running'){try{safePromise(ctx.suspend());}catch(e){}}
};
suspendTimer=later(doIt,45);
if(suspendTimer===null)doIt();
}

function requestResume(){
if(!ctx||appSuspended||hiddenSuspended)return;
if(ctx.state==='closed')return;
if(ctx.state==='running'){cancel(suspendTimer);suspendTimer=null;if(needFade)fadeIn();return;}
resumeRequestedAt=nowMs();
try{
var p=ctx.resume();

if(p&&typeof p.then==='function')p.then(function(){onContextState();},function(er){health.resumeFails++;health.errors++;health.lastError='resume: '+String(er&&er.name||er).slice(0,60);});
}catch(e){health.resumeFails++;health.errors++;}
}

function canSchedule(){
if(!ctx||appSuspended||hiddenSuspended)return false;
if(ctx.state==='running'){
everRan=true;
if(needFade&&suspendTimer===null)fadeIn();
return true;
}
if(ctx.state==='closed')return false;
return nowMs()-resumeRequestedAt<RESUME_GRACE_MS;
}

var preloaded=false;
function unlock(){
var c=ensureContext(true);
if(!c)return false;
if(phoneHeld)softSuspend();
requestResume();
if(!preloaded){preloaded=true;if(styleOf('ui')==='new')preloadGroup('ui');if(styleOf('music')==='new')preloadGroup('music');}
if(!silentKicked){
silentKicked=true;
try{var s=c.createBufferSource();s.buffer=bankFor(c,true).silent;s.connect(c.destination);startNode(s,0);}catch(e){}
}
return true;
}


function killVoice(v,t){
try{
v.out.gain.cancelScheduledValues(t);
v.out.gain.setValueAtTime(v.out.gain.value,t);
v.out.gain.linearRampToValueAtTime(0,t+0.03);
}catch(e){}
for(var i=0;i<v.srcs.length;i++)stopNode(v.srcs[i],t+0.035);
v.end=t+0.04;
v.dead=true;
}
function releaseVoice(v){
try{v.out.disconnect();}catch(e){}
var i=voices.indexOf(v);if(i>=0)voices.splice(i,1);
}
function prune(t){
for(var i=voices.length-1;i>=0;i--)if(voices[i].end<t)releaseVoice(voices[i]);
}



var playHook=null;
function play(name,opts){
var r=playNow(name,opts);
if(playHook){try{playHook(name,opts,r);}catch(e){}}
return r;
}
function playNow(name,opts){
try{
if(muted)return false;

var fs=fileSound(name);
if(fs){var fr=playFile(fs,name,opts);if(fr!==null)return fr;}
if(!SOUNDS[name]&&ALIAS[name])name=ALIAS[name];
if(!SOUNDS[name])return false;
if(!ensureContext(false))return false;
if(!canSchedule()){requestResume();health.drops++;return false;}
var t0=ctx.currentTime+0.004;
if(lastStart[name]!==undefined&&t0-lastStart[name]<MIN_RETRIGGER&&t0>=lastStart[name])return false;
prune(ctx.currentTime);
var def=DEFS[name],same=[],i;
for(i=0;i<voices.length;i++)if(voices[i].name===name&& !voices[i].dead)same.push(voices[i]);
if(same.length>=def.cap){killVoice(same[0],t0);releaseLater(same[0]);}
if(!makeRoom(name,t0))return false;

var o=tensionOpts(name,normOpts(name,opts));
if(REACTS[name]){momentRelease(0.15);riseOut(t0,0.35);}
var out=mkGain(ctx,voiceGain(def,speaker==='phone')*o.volume);
out.connect(CROWD_SOUNDS[name]?crowdBus:AMB_SOUNDS[name]&&ambBus?ambBus:sfxBus);
var job=build(ctx,bankFor(ctx,true),out,t0,name,o,speaker==='phone');
if(DUCK[name]&&ambBus)duckParam(ambBus.gain,t0,DUCK[name],liveDuck);
var v={name:name,pr:prOf(name),out:out,srcs:job.srcs,start:t0,end:job.end+0.05,dead:false};
voices.push(v);
lastStart[name]=t0;
if(job.last)job.last.onended=function(){releaseVoice(v);};
var rise=riseFor(name,o);
if(rise>0.15&&ambWanted!==null)play('crowd_rise',{intensity:clamp(rise*(1+0.35*MOMENT.tension),0,1),air:o.air});
return true;
}catch(e){
health.errors++;health.lastError='play '+name+': '+String(e&&e.message).slice(0,60);
if(root.console&&console.warn)console.warn('[TC.Audio] play('+name+') failed:',e&&e.message);
return false;
}
}
function releaseLater(v){later(function(){releaseVoice(v);},120);}





var PRIORITY={
bat_perfect:3,bat_good:3,bat_ok:3,bat_edge:3,bat_block:3,bat_nick:3,stumps:3,wicket_sting:3,win:3,lose:3,level_up:3,
crowd_cheer:2,crowd_groan:2,crowd_ooh:2,crowd_gasp:2,crowd_wicket:2,crowd_claps:2,crowd_rise:2,crowd_chant:2,
crowd_anthem:2,crowd_wave:2,ovation:2,six_horn:2,four_rope:2,fireworks:2,catch:2,appeal:2,
ui_tap:0,ui_back:0,ui_toggle:0,coin_tick:0,wait_tick:0,rhythm_tick:0,card_sweep:0,ui_whoosh:0,ui_swish:0,
page_flip:0,purchase:0,star_pop:0
};
function prOf(name){return PRIORITY[name]!==undefined?PRIORITY[name]:AMB_SOUNDS[name]?0:1;}


function makeRoom(name,t0){
var nLive=0,victim=null,i;
for(i=0;i<voices.length;i++){
var v=voices[i];
if(v.dead)continue;
nLive++;
if(!victim||v.pr<victim.pr)victim=v;
}
if(nLive<MAX_VOICES|| !victim)return true;
if(victim.pr>prOf(name)){health.refused++;return false;}
killVoice(victim,t0);releaseLater(victim);health.steals++;
return true;
}














var STYLE_DEFAULT={music:'new',ui:'new',crowd:'new'};
var STYLE_KEY='tonk.audio.style.v1';
var AUDIO_DIR='assets/audio/';


var CARD_SLIDES=[['ui/card-slide-1',0.88],['ui/card-slide-2',0.77],['ui/card-slide-3',0.86],['ui/card-slide-4',1.13]];
var FILE_SOUNDS={
purchase:{group:'ui',files:[['ui/coins',2.0]],cap:2},
coin_tick:{group:'ui',files:[['ui/coins-small',0.84]],cap:3},
page_flip:{group:'ui',files:[['ui/page-1',1.02],['ui/page-2',1.57],['ui/page-3',1.43]],cap:2},
card_sweep:{group:'ui',files:CARD_SLIDES,cap:1},
ui_whoosh:{group:'ui',files:CARD_SLIDES,cap:1,only:true},
ui_swish:{group:'ui',files:CARD_SLIDES,cap:1,only:true}
};



var CROWD_LUFS= -14;
var CROWD_CUT={'cheer-1': -14.4,'cheer-2': -11.9,'cheer-3': -11.6,'roar-1': -11.8,'roar-2': -18.1,'roar-3': -10.7,trophy: -11.6,
'groan-1': -12.2,'groan-2': -11,'groan-3': -11.3,'ooh-1': -12,'ooh-2': -12.7,'gasp-1': -12,'gasp-2': -13.5,'wicket-1': -11.5,
'wicket-2': -16.6,'polite-1': -19.6,'polite-2': -17,clapoff: -16.8,'ovation-1': -16.9,'ovation-2': -19.3};
function dbGain(db){return Math.pow(10,db/20);}
function crowdSet(names){var out=[];for(var i=0;i<names.length;i++)out.push(['crowd/'+names[i],dbGain(CROWD_LUFS-CROWD_CUT[names[i]])]);return out;}
var C_POLITE=crowdSet(['polite-1','polite-2']),C_CHEER=crowdSet(['cheer-1','cheer-2','cheer-3']),C_ROAR=crowdSet(['roar-1','roar-2','roar-3']);
var C_GROAN=crowdSet(['groan-1','groan-2','groan-3']),C_OOH=crowdSet(['ooh-1','ooh-2']),C_GASP=crowdSet(['gasp-1','gasp-2']);
var C_WICKET=crowdSet(['wicket-1','wicket-2']),C_CLAPS=crowdSet(['clapoff']),C_OVATION=crowdSet(['ovation-1','ovation-2']),C_TROPHY=crowdSet(['trophy']);


function lvlCheer(o){return dbGain(-20.9+5.9*o.intensity+6.6*(CROWD.size-0.6)-CROWD_LUFS);}



function cheerTrimDb(i){return-1.5*clamp((i-0.74)/0.26,0,1);}
function lvlCheerTop(o){return lvlCheer(o)*dbGain(cheerTrimDb(o.intensity));}

function lvlIK(t){return function(o){return dbGain(t-CROWD_LUFS)*(0.6+0.4*o.intensity)*(0.55+0.45*CROWD.size);};}
function crowdRate(){return 0.97+0.06*Math.random();}
var CROWD_FS={

crowd_cheer:{group:'crowd',bus:'crowd',cap:2,wait:true,rate:crowdRate,level:lvlCheerTop,
pick:function(o){var k=o.intensity*(0.4+0.6*CROWD.size);return k<0.28?C_POLITE:k<0.62?C_CHEER:C_ROAR;},
wide:function(o){return o.intensity*(0.4+0.6*CROWD.size)>=0.62;}},
crowd_groan:{group:'crowd',bus:'crowd',cap:2,wait:true,rate:crowdRate,files:C_GROAN,level:lvlIK(-15.2)},
crowd_ooh:{group:'crowd',bus:'crowd',cap:2,wait:true,rate:crowdRate,files:C_OOH,level:lvlIK(-14.7)},
crowd_gasp:{group:'crowd',bus:'crowd',cap:1,wait:true,rate:crowdRate,files:C_GASP,level:lvlIK(-23.7)},

crowd_wicket:{group:'crowd',bus:'crowd',cap:1,wait:true,rate:crowdRate,files:C_WICKET,level:lvlCheer},

ovation:{group:'crowd',bus:'crowd',cap:1,wait:true,rate:crowdRate,
level:function(o){return dbGain(-17.9+3.9*o.intensity+2.4*(CROWD.size-0.6)-CROWD_LUFS);},
pick:function(o){return o.intensity<0.6?C_CLAPS:o.intensity<0.95?C_OVATION:C_TROPHY;},
fallback:function(o){return o.intensity<0.6?C_POLITE.concat(C_CHEER):C_ROAR.concat(C_CHEER);},
wide:function(o){return o.intensity>=0.6;}},

crowd_claps:{group:'crowd',bus:'crowd',cap:1,wait:true,rate:crowdRate,files:C_CLAPS,only:true,fallback:function(){return C_POLITE;},
level:function(){return dbGain(-17+2.4*(CROWD.size-0.6)-CROWD_LUFS);}}
};
for(var cfsK in CROWD_FS)if(CROWD_FS.hasOwnProperty(cfsK))FILE_SOUNDS[cfsK]=CROWD_FS[cfsK];

var ALIAS={purchase:'callout',page_flip:'ui_tap',crowd_wicket:'crowd_groan'};
var styleSaved=null;
function compareOn(){
try{var F=TC.Config&&TC.Config.FEATURES;return!!(F&&F.soundCompare===true);}catch(e){return false;}
}
function savedStyles(){
if(styleSaved)return styleSaved;
styleSaved={};
try{
var raw=root.localStorage?root.localStorage.getItem(STYLE_KEY):null,o=raw?JSON.parse(raw):null;
if(o&&typeof o==='object')styleSaved=o;
}catch(e){}
return styleSaved;
}

function styleOf(group){
var d=STYLE_DEFAULT[group]||'classic';
if(!compareOn())return d;
var s=savedStyles()[group];
return s==='new'||s==='classic'?s:d;
}

function setStyle(group,v){
if(!STYLE_DEFAULT[group]||(v!=='new'&&v!=='classic')|| !compareOn())return styleOf(group);
savedStyles()[group]=v;
try{if(root.localStorage)root.localStorage.setItem(STYLE_KEY,JSON.stringify(styleSaved));}catch(e){}
if(group==='music')musicLive();
else if(group==='ui'&&v==='new')preloadGroup('ui');
if(group==='music'&&v==='new')preloadGroup('music');
else if(group==='crowd')crowdStyleChanged();
return styleOf(group);
}


var fileCache={};
function b64Bytes(s){
var bin=root.atob(s),n=bin.length,u=new Uint8Array(n);
for(var i=0;i<n;i++)u[i]=bin.charCodeAt(i);
return u.buffer;
}
function fetchBytes(url,cb){
var inl=root.TC_AUDIO_INLINE;
if(inl&&typeof inl[url]==='string'){
var ab=null;
try{ab=b64Bytes(inl[url]);}catch(e){ab=null;}
later(function(){cb(ab);},0);
return;
}
var X=root.XMLHttpRequest;
if(!X){cb(null);return;}
try{
var x=new X();
x.open('GET',url,true);
x.responseType='arraybuffer';

x.onload=function(){var r=x.response;cb((x.status===200||x.status===0)&&r&&r.byteLength>0?r:null);};
x.onerror=function(){cb(null);};
x.send();
}catch(e){cb(null);}
}

function decodeBytes(ab,rate,cb){
var O=OfflineCtor(),dc=null,done=false;
var fin=function(b){if(!done){done=true;cb(b||null);}};
try{dc=rate&&O?new O(2,1,rate):(ctx||(O?new O(2,1,48000):null));}catch(e){dc=ctx;}
if(!dc|| !dc.decodeAudioData){fin(null);return;}
try{
var pr=dc.decodeAudioData(ab,fin,function(){fin(null);});
if(pr&&typeof pr.then==='function')pr.then(fin,function(){fin(null);});
}catch(e){fin(null);}
}

function onsetOf(buf){
var d=buf.getChannelData(0),n=Math.min(d.length,Math.round(buf.sampleRate*0.12));
for(var i=0;i<n;i++)if(d[i]>0.002||d[i]< -0.002)return Math.max(0,i-Math.round(buf.sampleRate*0.001))/buf.sampleRate;
return 0;
}




var DECODE_AT_ONCE=4,decodeQ=[],decodeBusy=0;
function pumpDecodes(){
while(decodeBusy<DECODE_AT_ONCE&&decodeQ.length){var c=decodeQ.shift();c.queued=false;decodeBusy++;c.counted=true;startLoad(c);}
}


function loadFile(file,rate,oneShot,cb,queued){
var url=AUDIO_DIR+file+'.m4a',c=fileCache[url];
if(c){
if(c.state==='loading'){
if(cb)c.waiters.push(cb);
if(c.queued&& !queued){var qi=decodeQ.indexOf(c);if(qi>=0)decodeQ.splice(qi,1);c.queued=false;startLoad(c);}
}else if(cb)cb(c.state==='ready'?c:null);
return c;
}
c=fileCache[url]={state:'loading',buf:null,onset:0,waiters:cb?[cb]:[],url:url,ms:0,rate:rate,oneShot:oneShot,queued: !!queued,counted:false,t0:nowMs()};
if(queued){decodeQ.push(c);pumpDecodes();}else startLoad(c);
return c;
}
function startLoad(c){
var url=c.url;
fetchBytes(url,function(ab){
var fin=function(buf){
if(buf){c.buf=buf;c.onset=c.oneShot?onsetOf(buf):0;c.state='ready';}else{c.state='failed';health.fileFails++;}
c.ms=Math.round(nowMs()-c.t0);
if(c.counted){c.counted=false;decodeBusy--;later(pumpDecodes,0);}
var w=c.waiters;c.waiters=[];
for(var i=0;i<w.length;i++){try{w[i](c.state==='ready'?c:null);}catch(e){}}
};
if(!ab){fin(null);return;}
decodeBytes(ab,c.rate,fin);
});
}

function soon(fn,ms){
try{if(typeof root.requestIdleCallback==='function'){root.requestIdleCallback(fn,{timeout:ms||1500});return;}}catch(e){}
later(fn,200);
}



function fileSound(name){
var fs=FILE_SOUNDS[name];
return fs&&styleOf(fs.group)==='new'?fs:null;
}
function preloadGroup(group){
soon(function(){
for(var k in FILE_SOUNDS){
if(!FILE_SOUNDS.hasOwnProperty(k)||FILE_SOUNDS[k].group!==group|| !FILE_SOUNDS[k].files)continue;
var f=FILE_SOUNDS[k].files;
for(var i=0;i<f.length;i++)loadFile(f[i][0],fileRate(FILE_SOUNDS[k]),true,null);
}
});
}


function fileVariants(fs,o){
var ready=[],f=fs.pick?fs.pick(o||{}):fs.files,failed=0,i;
for(i=0;i<f.length;i++){
var c=fileCache[AUDIO_DIR+f[i][0]+'.m4a'];
if(c&&c.state==='ready')ready.push({c:c,gain:f[i][1]});
else if(c&&c.state==='failed')failed++;
else if(!c||c.queued)loadFile(f[i][0],fileRate(fs),true,null);
}
for(i=ready.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=ready[i];ready[i]=ready[j];ready[j]=t;}
ready.failed=failed===f.length;
return ready;
}

function fileRate(fs){return fs.bus==='crowd'?crowdDecodeRate():fs.group==='music'&&music.quality==='low'?32000:0;}
function fileVariant(fs){var v=fileVariants(fs,normOpts('',{}));return v.length?v[0]:null;}


var lastVariant={};
function playFile(fs,name,opts){
var o=tensionOpts(name,normOpts(name,opts)),vs=fileVariants(fs,o);
if(!vs.length&&fs.fallback){var fb=fileVariants({files:fs.fallback(o),bus:fs.bus},o);if(fb.length)vs=fb;}
if(!vs.length)return fs.only?false:fs.wait&& !vs.failed?false:null;
if(!ensureContext(false))return false;
if(!canSchedule()){requestResume();health.drops++;return false;}
var t0=ctx.currentTime+0.004,i;
if(lastStart[name]!==undefined&&t0-lastStart[name]<MIN_RETRIGGER&&t0>=lastStart[name])return false;

if(vs.length>1&&vs[0].c===lastVariant[name]){var sw=vs[0];vs[0]=vs[1];vs[1]=sw;}
lastVariant[name]=vs[0].c;
if(REACTS[name]){momentRelease(0.15);riseOut(t0,0.35);}
prune(ctx.currentTime);
var same=[];
for(i=0;i<voices.length;i++)if(voices[i].name===name&& !voices[i].dead)same.push(voices[i]);
if(same.length>=(fs.cap||2)){killVoice(same[0],t0);releaseLater(same[0]);}
if(!makeRoom(name,t0))return false;
var bus=fs.bus==='crowd'?crowdBus:fs.bus==='amb'&&ambBus?ambBus:sfxBus;
var lvl=o.volume*(fs.level?fs.level(o):1),out=mkGain(ctx,lvl);
out.connect(bus);

var off=o.offset>0?o.offset:0,cut=o.dur>0?o.dur:0;
if(off||cut){
try{
out.gain.setValueAtTime(off?0:lvl,t0);
if(off)out.gain.linearRampToValueAtTime(lvl,t0+0.12);
if(cut){out.gain.setValueAtTime(lvl,t0+Math.max(0.2,cut-0.7));out.gain.linearRampToValueAtTime(0,t0+cut);}
}catch(eF){}
}

var two=fs.wide&&fs.wide(o)&&vs.length>1,srcs=[],end=t0;
for(var k=0;k<(two?2:1);k++){
var v0=vs[k],buf=v0.c.buf,s=ctx.createBufferSource(),tk=t0+(k?0.03+0.08*Math.random():0);
var h=mkGain(ctx,v0.gain*(two?0.75:1));
s.buffer=buf;
s.playbackRate.value=o.pitch*(fs.rate?fs.rate(o):1);
s.connect(h);
h.connect(fs.bus==='crowd'?mkPan(ctx,two?(k?0.45: -0.45):(Math.random()-0.5)*0.5,out):out);
var st0=Math.min(v0.c.onset+off,Math.max(0,buf.duration-0.3));
startNode(s,tk,st0);
if(cut)stopNode(s,tk+cut+0.05);
srcs.push(s);
end=Math.max(end,cut?tk+cut+0.05:tk+(buf.duration-st0)/s.playbackRate.value);
}
if(DUCK[name]&&ambBus)duckParam(ambBus.gain,t0,DUCK[name],liveDuck);
var v={name:name,pr:prOf(name),out:out,srcs:srcs,start:t0,end:end+0.05,dead:false};
voices.push(v);
lastStart[name]=t0;
var left=srcs.length;
for(i=0;i<srcs.length;i++)srcs[i].onended=function(){if(--left<=0)releaseVoice(v);};
return true;
}







var AMB_TRIM=0.234;
function ambGains(level){

var l=bedLevel(clamp(level,0,1)),big=clamp((l-0.55)/0.45,0,1),up=dbGain(LOUD.bedDb);
return{
bed:AMB_TRIM*up*Math.pow(10,(-6+10*l)/20),
claps:AMB_TRIM*up*0.3*big*Math.sqrt(big),
events:AMB_TRIM*up*(0.55+0.6*l)
};
}
var BED_IDS=['bedA','bedB'],BED_PAN=[-0.5,0.5];
var EVENT_IDS={claps:['claps0','claps1','claps2'],shout:['shout0','shout1','shout2']};

function buildAmbience(c,bank,t,dest,offline){
var rnd=offline?rng32(offline.seed||4242):Math.random;
var fade=mkGain(c,1);fade.connect(dest);
var swell=mkGain(c,1);swell.connect(fade);
var bed=mkGain(c,0);bed.connect(swell);
var ev=mkGain(c,0);ev.connect(swell);
var cSrc=c.createBufferSource();cSrc.buffer=bank.clap;cSrc.loop=true;cSrc.playbackRate.value=0.92;
var cHp=mkFilter(c,'highpass',1200,0.7),cLp=mkFilter(c,'lowpass',5200,0.7),cG=mkGain(c,0);
cSrc.connect(cHp);cHp.connect(cLp);cLp.connect(cG);cG.connect(swell);
startNode(cSrc,t,rnd()*2.5);
var a={c:c,fade:fade,swell:swell,bed:bed,ev:ev,claps:cG,srcs:[cSrc],loops:[null,null],
rnd:rnd,offline: !!offline,nextEv:t+1.5+3*rnd(),swellUntil:0,timer:null};
attachBeds(a,t);
return a;
}

function attachBeds(a,t){
var c=a.c,changed=false;
for(var k=0;k<2;k++){
if(a.loops[k])continue;
var buf=a.offline?crowdBuffer(c,BED_IDS[k]):crowdReady(c,BED_IDS[k]);
if(!buf)continue;
var s=c.createBufferSource();s.buffer=buf;s.loop=true;
var g=mkGain(c,0),p=mkPan(c,0,a.bed);
s.connect(g);g.connect(p);
startNode(s,t,a.rnd()*(buf.duration-0.1));
a.loops[k]={src:s,gain:g,pan:p!==a.bed?p:null};
a.srcs.push(s);changed=true;
}
if(changed)balanceBeds(a,t,a.offline?0:0.5);
}

function balanceBeds(a,t,tc){
var both= !!(a.loops[0]&&a.loops[1]);
for(var i=0;i<2;i++){
var L=a.loops[i];
if(!L)continue;
var gv=both?Math.SQRT1_2:1,pv=both?BED_PAN[i]:0;
if(tc>0){L.gain.gain.setTargetAtTime(gv,t,tc);if(L.pan)L.pan.pan.setTargetAtTime(pv,t,tc*2);}
else{L.gain.gain.value=gv;if(L.pan)L.pan.pan.value=pv;}
}
}
function applyAmbGains(a,level,t,tc){
var g=ambGains(level);
if(tc>0){
a.bed.gain.setTargetAtTime(g.bed,t,tc);a.claps.gain.setTargetAtTime(g.claps,t,tc);a.ev.gain.setTargetAtTime(g.events,t,tc);
}else{a.bed.gain.value=g.bed;a.claps.gain.value=g.claps;a.ev.gain.value=g.events;}
}

function eventGap(level,rnd){return(10.5-8*clamp(level,0,1))*(0.55+0.9*rnd());}

function spawnEvent(a,t,level,kind,force){
var c=a.c,r=a.rnd;
if(!kind){var u=r();kind=u<0.5?'claps':u<0.78?'shout':'swell';}
if(kind==='swell')return swellAt(a,t,level);
var ids=EVENT_IDS[kind];
if(!ids)return false;
var id=ids[Math.floor(r()*ids.length)],buf=(a.offline||force)?crowdBuffer(c,id):crowdReady(c,id);
if(!buf)return false;
var s=c.createBufferSource(),rate=0.93+0.14*r();
s.buffer=buf;s.playbackRate.value=rate;
var g=mkGain(c,(kind==='claps'?0.5:0.36)*(0.55+0.45*r())),p=mkPan(c,(r()*2-1)*0.75,a.ev);
s.connect(g);g.connect(p);
startNode(s,t);stopNode(s,t+buf.duration/rate+0.05);
s.onended=function(){try{g.disconnect();if(p!==a.ev)p.disconnect();}catch(e){}};
return true;
}

function swellAt(a,t,level){
if(t<a.swellUntil)return false;
var r=a.rnd,up=1.2+(0.2+0.25*level)*r(),rise=0.7+1.1*r(),hold=0.3+0.9*r(),fall=1.4+2*r();
try{
a.swell.gain.setTargetAtTime(up,t,rise/3);
a.swell.gain.setTargetAtTime(1,t+rise+hold,fall/3);
}catch(e){return false;}
a.swellUntil=t+rise+hold+fall;
return true;
}

function tickCrowd(){
var a=amb;
if(!a)return;
a.timer=null;
if(ctx&&a.c===ctx&& !muted&&canSchedule()){
var now=ctx.currentTime,horizon=now+1.2;
if(a.nextEv<now)a.nextEv=now+0.2+a.rnd()*1.5;
while(a.nextEv<horizon){spawnEvent(a,a.nextEv,ambLevel,null,false);a.nextEv+=eventGap(bedLevel(ambLevel),a.rnd);}
}
a.timer=later(tickCrowd,500);
}
function startAmbienceNow(level){
if(!ctx)return;
if(crowdNew()){nambStart(level);return;}
if(!amb){
amb=buildAmbience(ctx,bankFor(ctx,true),ctx.currentTime,ambBus,null);
amb.timer=later(tickCrowd,400);
}
setAmbienceNow(level,1.2);
}
function setAmbienceNow(level,tc){
if(namb){nambLevel(level,tc||0.6);return;}
if(!ctx|| !amb)return;
applyAmbGains(amb,level,ctx.currentTime,tc||0.6);
}

function startAmbience(level,kind){
var k=kind==='nets'?'nets':null;
if(k!==ambKind){ambKind=k;if(namb)nambStop(0.3);}
ambLevel=clamp(num(level,ambLevel||0.4),0,1);
ambWanted=ambLevel;
try{if(ctx)startAmbienceNow(ambLevel);}catch(e){}
try{venueLive();}catch(e2){}
}
function setAmbience(level){
ambLevel=clamp(num(level,ambLevel),0,1);
if(ambWanted!==null)ambWanted=ambLevel;
try{setAmbienceNow(ambLevel);}catch(e){}
}
function stopAmbience(){
ambWanted=null;
venueStop();
nambStop(0.25);
crowdIdleSoon();
var a=amb;
amb=null;
if(!a)return;
cancel(a.timer);a.timer=null;
if(!ctx)return;
try{
var t=ctx.currentTime;
a.fade.gain.cancelScheduledValues(t);
a.fade.gain.setTargetAtTime(0,t,0.25);
for(var i=0;i<a.srcs.length;i++)stopNode(a.srcs[i],t+1.6);
a.srcs[0].onended=function(){try{a.fade.disconnect();}catch(e){}};
}catch(e){}
}

function crowdEvent(kind){
if(namb&&ctx&&canSchedule()){
if(kind==='claps')return play('crowd_claps');
if(kind==='shout')return play('crowd_cheer',{intensity:0.3,volume:0.7});
namb.nextSwell=ctx.currentTime;namb.swellUntil=0;nambTick();
return true;
}
if(!amb|| !ctx|| !canSchedule())return false;
return spawnEvent(amb,ctx.currentTime+0.02,ambLevel,kind==='claps'||kind==='shout'||kind==='swell'?kind:null,true);
}















var MOMENT={tension:0,hushUntil:0,night:0};
var REACTS={crowd_cheer:1,crowd_groan:1,crowd_ooh:1,crowd_gasp:1,crowd_wicket:1};


function matchTension(o){
o=o||{};
var t=0,need=num(o.need,-1),left=num(o.ballsLeft,-1),wk=num(o.wicketsLeft,10);
if(need>0&&left>0&&need<=left*6){
var rpb=need/left;
var close=clamp(1-Math.abs(Math.log(rpb/1.35))/1.3,0,1);
var death=clamp(1-(left-6)/30,0,1);
t=close*(0.25+0.75*death);
if(left<=6)t=Math.max(t,0.5+0.45*close);
if(need<=6&&left<=3)t=Math.max(t,0.85);
if(wk<=1)t=t+0.15*death;
}
var r=num(o.batterRuns,-1);
if(r>=90&&r<100)t=Math.max(t,0.42+0.04*(r-90));
else if(r>=46&&r<50)t=Math.max(t,0.22+0.04*(r-46));
else if(r>=190&&r<200)t=Math.max(t,0.5);
if(o.hatTrick)t=Math.max(t,0.75);
if(o.final)t=Math.max(t,0.25);
if(o.freeHit)t=Math.max(t,0.3);
return Math.round(clamp(t,0,1)*1000)/1000;
}


function bedLevel(l){var b=clamp(l+MOMENT.night,0,1);return clamp(b+0.32*MOMENT.tension*(1-b),0,1);}
function setTension(t){
var was=MOMENT.tension;
MOMENT.tension=clamp(num(t,0),0,1);
if(Math.abs(was-MOMENT.tension)>0.01){try{setAmbienceNow(ambLevel,1.2);}catch(e){}}
return MOMENT.tension;
}

function tensionOpts(name,o){
var T=MOMENT.tension;
if(!REACTS[name]||T<=0)return o;
var I=o.intensity;
o.intensity=clamp(I+0.3*T*(1-I),0,1);
o.volume=clamp(o.volume*(1+0.32*T*(1-0.6*I)),0,2);
return o;
}


function holdParam(param,t,v){
if(v===undefined)v=param.value;
param.cancelScheduledValues(t);
param.setValueAtTime(v,t);
}


var MSCHED=null;
function momentAt(t){
var m=MSCHED;
if(!m)return 1;
if(m.tUp!==undefined&&t<m.tUp)return m.v0+(m.up-m.v0)*clamp((t-m.t0)/Math.max(1e-3,m.tUp-m.t0),0,1);
if(m.tHush!==undefined&&t<m.tHush)return m.up+(m.hush-m.up)*clamp((t-m.tUp)/Math.max(1e-3,m.tHush-m.tUp),0,1);
if(t<m.tRel)return m.hush;
return 1+(m.hush-1)*Math.exp(-(t-m.tRel)/m.tau);
}

function runUp(secs,opts){
opts=opts||{};
if(!ctx|| !canSchedule()||ambWanted===null|| !sceneOn)return false;
secs=clamp(num(secs,1.6),0.3,4);
var rel=clamp(num(opts.release,secs+0.42),secs,5),T=MOMENT.tension;

if(CROWD.size<0.55||T>=0.35)play('runup_steps',{secs:secs,release:rel,pace:opts.pace!==false,volume:0.6+0.4*Math.max(T,1-CROWD.size)});
if(T<0.25|| !momentGain)return true;
var t=ctx.currentTime,g=momentGain.gain,up=1+0.45*T,hush=1-0.35*T;
var v0=momentAt(t),m={t0:t,v0:v0,tUp:t+rel*0.92,up:up,tHush:t+rel+0.16,hush:hush,tRel:t+rel+1.6,tau:0.5};
try{
holdParam(g,t,v0);
g.linearRampToValueAtTime(up,m.tUp);
g.linearRampToValueAtTime(hush,m.tHush);
g.setTargetAtTime(1,m.tRel,m.tau);
}catch(e){return false;}
MSCHED=m;
MOMENT.hushUntil=m.tRel;
return true;
}

function momentRelease(tc){
if(!ctx|| !momentGain||MOMENT.hushUntil<=0)return;
var t=ctx.currentTime,v0=momentAt(t),tau=tc||0.12;
try{holdParam(momentGain.gain,t,v0);momentGain.gain.setTargetAtTime(1,t,tau);}catch(e){}
MSCHED={t0:t,v0:v0,tRel:t,hush:v0,tau:tau};
MOMENT.hushUntil=0;
}

function riseOut(t,sec){
for(var i=0;i<voices.length;i++){
var v=voices[i];
if(v.name!=='crowd_rise'||v.dead||v.start>t)continue;
try{holdParam(v.out.gain,t);v.out.gain.setTargetAtTime(0,t,sec/3);}catch(e){}
for(var k=0;k<v.srcs.length;k++)stopNode(v.srcs[k],t+sec*2+0.05);
v.end=t+sec*2+0.1;v.dead=true;
releaseLater(v);
}
}

function riseFor(name,o){
var P=o.intensity;
if(!o.live)return 0;
if(o.lofted)return name==='bat_perfect'?0.3+0.7*P:name==='bat_good'?0.12+0.6*P:name==='bat_ok'&&P>0.3?0.3:0;
return name==='bat_perfect'&&P>0.72?(P-0.72)*1.6:0;
}

function react(kind){
var T=MOMENT.tension;
if(kind!=='dot'||T<0.3|| !ctx|| !canSchedule())return false;
momentRelease(0.35);
var ok=crowdNew()?play('crowd_claps',{volume:0.45+0.45*T,offset:0.6+2.4*Math.random(),dur:1.6+1.1*T})
:play('crowd_cheer',{intensity:0.15,volume:0.5+0.4*T});
if(T>=0.6)play('crowd_gasp',{intensity:0.35+0.5*T,volume:0.75});
return ok;
}








var VENUE_LIFE={
westville:{events:[['pigeon',3],['birds',4],['mower',1.2],['bark',0.5]],gap:[10,24],bed:null,echo:0.35},
docks:{events:[['gull',4],['ship_horn',2]],gap:[11,26],bed:'harbour',echo:0.6},
grand:{events:[['birds',1]],gap:[26,50],bed:null,echo:0.85},
village:{events:[['moo',3],['birds',2.5],['pigeon',2],['bell',0.7],['bark',1],['teacup',1.2]],gap:[8,19],bed:null,echo:0.12},
beach:{events:[['gull',1]],gap:[6,15],bed:'surf',echo:0.3},
megabowl:{events:[['dhol',5],['brass',4]],gap:[8,18],bed:null,echo:1},
koppie:{events:[['hadeda',5],['birds',4]],gap:[10,24],bed:null,echo:0.6},
snowline:{events:[['baa',3],['birds',4],['cowbell',3]],gap:[10,24],bed:'wind',echo:0.35},
cay:{events:[['steel_pan',5],['gull',3]],gap:[9,20],bed:'surf',echo:0.25},



lantern:{events:[['dhol',5],['brass',3]],gap:[8,18],bed:null,echo:0.9},
highmist:{events:[['cowbell',4],['baa',2.5],['birds',3]],gap:[9,22],bed:'wind',echo:0.3},
wrenfield:{events:[['bell',1.2],['pigeon',3],['birds',4],['teacup',1]],gap:[10,22],bed:null,echo:0.55}
};
var venue={id:null,life:null,base:null,time:'day',timer:null,next:0,bed:null,rnd:Math.random};


var AMB_TAGS={birds:'birds','church-bells':'bell',cows:'moo',cowbells:'cowbell',seagulls:'gull',gulls:'gull','ship-horn':'ship_horn',
drums:'dhol',horns:'brass',hadeda:'hadeda','steel-pan':'steel_pan',lawnmower:'mower',suburb:'bark',sheep:'baa',
pigeons:'pigeon',crows:'crow'};


var DAY_ONLY={birds:1,pigeon:1,hadeda:1,gull:1,mower:1,baa:1,moo:1,cowbell:1,teacup:1,crow:1};
function lifeAt(life,time,size){
if(!life||(time!=='night'&&time!=='dusk'&&time!=='evening'))return life;
var ev=[],i;
for(i=0;i<life.events.length;i++){
var e=life.events[i];
if(time!=='dusk'&&DAY_ONLY[e[0]]&& !(time==='evening'&&e[0]==='birds'))continue;
ev.push(e[0]==='birds'?[e[0],e[1]*(time==='dusk'?0.5:0.3)]:e);
}
if((time==='night'&&size<0.75)||time==='evening')ev.push(['crickets',3]);
if(!ev.length)ev.push(['crickets',1]);
return{events:ev,gap:life.gap,bed:life.bed,echo:life.echo,time:time};
}
var AMB_BEDS={surf:'surf',harbour:'harbour','mountain-wind':'wind',wind:'wind'};
var AMB_ECHO={village:0.12,club:0.35,stadium:0.6,arena:0.85};
function lifeFromMeta(meta){
var tags=meta&&Array.isArray(meta.ambience)?meta.ambience:null;
if(!tags|| !tags.length)return null;
var events=[],bed=null;
for(var i=0;i<tags.length;i++){
var t=String(tags[i]);
if(AMB_TAGS[t]&&events.length<5)events.push([AMB_TAGS[t],3]);
if(!bed&&AMB_BEDS[t])bed=AMB_BEDS[t];
}
if(!events.length&& !bed)return null;
return{events:events.length?events:[['birds',1]],gap:[10,24],bed:bed,echo:AMB_ECHO[meta.kind]!==undefined?AMB_ECHO[meta.kind]:0.45};
}



var CROWD={size:0.6};
function crowdSizeFor(meta,life){
var cap=meta&&isFinite(meta.capacity)? +meta.capacity:0;
if(cap>0)return clamp((Math.log(cap)/Math.LN10-2.5)/2.54,0.05,1);
var byKind={village:0.1,club:0.45,stadium:0.72,arena:0.9};
if(meta&&byKind[meta.kind]!==undefined)return byKind[meta.kind];
return life&&isFinite(life.echo)?clamp(0.25+0.7*life.echo,0.1,1):0.6;
}


function setVenue(id,meta,opts){
var base=VENUE_LIFE[id]||lifeFromMeta(meta)||null;
if(!meta&&id&&TC.Stadium&&typeof TC.Stadium.getVenue==='function'){try{meta=TC.Stadium.getVenue(id);}catch(e){meta=null;}}
CROWD.size=id?crowdSizeFor(meta,base):0.6;
var time=opts&&opts.time?String(opts.time):meta&&meta.time?String(meta.time):'day';
var life=lifeAt(base,time,CROWD.size);
MOMENT.night=id&&time==='night'?0.1*clamp((CROWD.size-0.45)/0.4,0,1):0;
if(id)crowdPreload();
if(venue.id===id&&venue.base===base&&venue.time===time)return!!life;
venueStop();
venue.id=id||null;venue.life=life;venue.base=base;venue.time=time;
ACOUSTIC.echo=life?life.echo:0.45;
venueLive();
return!!life;
}
function venueStop(){
if(venue.timer!==null){cancel(venue.timer);venue.timer=null;}
var b=venue.bed;
venue.bed=null;
if(b&&ctx){
try{
var t=ctx.currentTime;
b.gain.gain.cancelScheduledValues(t);
b.gain.gain.setTargetAtTime(0,t,0.4);
for(var i=0;i<b.srcs.length;i++)stopNode(b.srcs[i],t+2);
}catch(e){}
}
}

function venueLive(){
if(!ctx|| !venue.life)return;
if(!venue.bed&&venue.life.bed&&ambBus){
if(venue.life.bed==='wind'&&crowdNew()&& !bedFailed('wind')){
var wc=bedCache('wind');
if(wc){try{venue.bed=recBed('wind',wc.buf,dbGain(-36-BEDS.wind.lufs));}catch(e0){venue.bed=null;}}
else loadBed('wind',function(){if(venue.life&&venue.life.bed==='wind')venueLive();});
}else{try{venue.bed=buildBed(ctx,bankFor(ctx,true),venue.life.bed,ambBus);}catch(e){venue.bed=null;}}
}
if(venue.timer===null){venue.next=(ctx.currentTime||0)+4+6*Math.random();venue.timer=later(venueTick,900);}
}
function pickWeighted(list){
var tot=0,i;
for(i=0;i<list.length;i++)tot+=list[i][1];
var x=Math.random()*tot;
for(i=0;i<list.length;i++){x-=list[i][1];if(x<=0)return list[i][0];}
return list.length?list[list.length-1][0]:null;
}
function venueTick(){
venue.timer=null;
var L=venue.life;
if(!L)return;
if(ctx&& !muted&&canSchedule()&&ambWanted!==null){
var now=ctx.currentTime;
if(venue.next<now-5)venue.next=now+2+4*Math.random();
if(now>=venue.next){
var name=pickWeighted(L.events);
if(name&&SOUNDS[name])play(name,{volume:0.75+0.25*Math.random()});
venue.next=now+L.gap[0]+(L.gap[1]-L.gap[0])*Math.random();
}
if(venue.bed)bedTick(venue.bed,now);
}
venue.timer=later(venueTick,900);
}


function buildBed(c,bank,kind,dest){
var src=c.createBufferSource();src.buffer=kind==='harbour'?bank.brown:bank.pink;src.loop=true;
var f=mkFilter(c,kind==='wind'?'bandpass':'lowpass',kind==='surf'?900:kind==='wind'?520:650,kind==='wind'?1.2:0.7);
var g=mkGain(c,0),t=c.currentTime;
src.connect(f);f.connect(g);g.connect(dest);
startNode(src,t,Math.random()*2);
var b={kind:kind,src:src,f:f,gain:g,srcs:[src],nextWave:t+0.5,base:kind==='surf'?0.05:kind==='wind'?0.035:0.04};
g.gain.setTargetAtTime(b.base,t,1.5);
return b;
}
function bedTick(b,now){
if(b.rec||now<b.nextWave)return;
var r=Math.random();
try{
if(b.kind==='surf'){
var up=1.4+1.2*r;
b.gain.gain.setTargetAtTime(b.base*(2.2+r),now,up/3);
b.gain.gain.setTargetAtTime(b.base,now+up,1.2);
b.f.frequency.setTargetAtTime(1500+900*r,now,up/3);
b.f.frequency.setTargetAtTime(800,now+up,1);
b.nextWave=now+5+4*Math.random();
}else if(b.kind==='wind'){
b.gain.gain.setTargetAtTime(b.base*(1.6+1.4*r),now,0.8);
b.gain.gain.setTargetAtTime(b.base,now+1.5+r,1.5);
b.f.frequency.setTargetAtTime(380+420*r,now,1);
b.nextWave=now+4+6*Math.random();
}else{
b.gain.gain.setTargetAtTime(b.base*(1.4+r),now,0.15);
b.gain.gain.setTargetAtTime(b.base,now+0.4,0.3);
b.nextWave=now+1.2+1.6*Math.random();
}
}catch(e){b.nextWave=now+5;}
}

var weather={rain:0,node:null,rec:false};

function weatherStop(t){
var n=weather.node;
weather.node=null;weather.rec=false;
if(!n|| !ctx)return;
try{n.g.gain.setTargetAtTime(0,ctx.currentTime,0.4);for(var i=0;i<n.srcs.length;i++)stopNode(n.srcs[i],Math.max(t,ctx.currentTime+2));}catch(e){}
}
function setRain(level){
weather.rain=clamp(num(level,0),0,1);
weatherLive();
return weather.rain;
}
function weatherLive(){
if(!ctx|| !ambBus)return;
var w=weather,t=ctx.currentTime;
if(crowdNew()&& !bedFailed('rain')&&(w.rec|| !w.node)){
if(w.rain>0.01&& !w.node){
var rc=bedCache('rain');
if(!rc){loadBed('rain',function(){weatherLive();});return;}
try{var rg=mkGain(ctx,0);rg.connect(ambBus);w.node={g:rg,srcs:bedLoop(ctx,'rain',rc.buf,rg,1).srcs};w.rec=true;}catch(e9){w.node=null;return;}
}
if(w.node){
try{w.node.g.gain.setTargetAtTime(dbGain(-33-BEDS.rain.lufs)*w.rain,t,1.2);}catch(e8){}
if(w.rain<=0.01)weatherStop(t+5);
}
return;
}
if(w.rain>0.01&& !w.node){
try{
var bank=bankFor(ctx,true),hiss=ctx.createBufferSource(),pat=ctx.createBufferSource();
hiss.buffer=bank.pink;hiss.loop=true;pat.buffer=bank.crackle;pat.loop=true;pat.playbackRate.value=0.7;
var hf=mkFilter(ctx,'highpass',600,0.6),lf=mkFilter(ctx,'lowpass',7000,0.6),pf=mkFilter(ctx,'highpass',1800,0.7);
var g=mkGain(ctx,0),gp=mkGain(ctx,0.35);
hiss.connect(hf);hf.connect(lf);lf.connect(g);pat.connect(pf);pf.connect(gp);gp.connect(g);g.connect(ambBus);
startNode(hiss,t,Math.random()*2);startNode(pat,t,Math.random());
w.node={g:g,srcs:[hiss,pat]};
}catch(e){w.node=null;return;}
}
if(w.node){
try{w.node.g.gain.setTargetAtTime(0.11*w.rain,t,1.2);}catch(e2){}
if(w.rain<=0.01){
var n=w.node;
w.node=null;
try{for(var i=0;i<n.srcs.length;i++)stopNode(n.srcs[i],t+5);}catch(e3){}
}
}
}

















var CROWD_RATE=24000;
function crowdDecodeRate(){return music.quality==='low'?16000:CROWD_RATE;}
var BEDS={stadium:{file:'crowd/bed-stadium',loop:[0.1,24.1],lufs: -20.5},club:{file:'crowd/bed-club',loop:[0.1,24.1],lufs: -19.6},
excited:{file:'crowd/bed-excited',loop:[0.1,8.6],lufs: -21.5},nets:{file:'crowd/bed-nets',loop:[0.1,24.1],lufs: -39.7},
rain:{file:'crowd/bed-rain',loop:[0.1,16.1],lufs: -25.2},wind:{file:'crowd/bed-wind',loop:[0.1,24.1],lufs: -22}};

var NEW_REPLACES={bedA:1,bedB:1,cheer0:1,cheer1:1,groan0:1,groan1:1,ooh0:1,ooh1:1,gasp0:1,claps0:1,claps1:1,claps2:1,
shout0:1,shout1:1,shout2:1};
var crowdNewFailed=false;
function crowdNew(){return styleOf('crowd')==='new'&& !crowdNewFailed;}
var ambKind=null;
var namb=null;
var crowdIdleTimer=null;
function bedCache(kind){var c=fileCache[AUDIO_DIR+BEDS[kind].file+'.m4a'];return c&&c.state==='ready'?c:null;}
function bedFailed(kind){var c=fileCache[AUDIO_DIR+BEDS[kind].file+'.m4a'];return!!(c&&c.state==='failed');}

function recBed(kind,buf,gain){
var g=mkGain(ctx,0),b=bedLoop(ctx,kind,buf,g,1);
g.connect(ambBus);
g.gain.setTargetAtTime(gain,ctx.currentTime,1.5);
return{kind:kind,rec:true,gain:g,srcs:b.srcs,f:null,nextWave:1e9,base:gain};
}
function loadBed(kind,cb,queued){
return loadFile(BEDS[kind].file,crowdDecodeRate(),false,function(c){
if(!c&&(kind==='stadium'||kind==='club'))crowdNewFailed=true;
if(cb)cb(c);
},queued);
}

function bedLoop(c,kind,buf,dest,gain){
var lp=BEDS[kind].loop,len=lp[1]-lp[0],g=mkGain(c,gain),srcs=[],t=c.currentTime+0.02;
g.connect(dest);
for(var k=0;k<2;k++){
var s=c.createBufferSource(),h=mkGain(c,Math.SQRT1_2);
s.buffer=buf;s.loop=true;s.loopStart=lp[0];s.loopEnd=lp[1];
s.connect(h);h.connect(mkPan(c,k?0.55: -0.55,g));
startNode(s,t,lp[0]+(k?len/2:0)+Math.random()*len*0.2);
srcs.push(s);
}
return{g:g,srcs:srcs};
}
function bedStop(b,t,tc){
if(!b)return;
try{b.g.gain.cancelScheduledValues(t);b.g.gain.setTargetAtTime(0,t,tc);for(var i=0;i<b.srcs.length;i++)stopNode(b.srcs[i],t+tc*6+0.1);}catch(e){}
}

function nambGains(l){
l=bedLevel(l);

var big=clamp((l-0.55)/0.45,0,1),S=CROWD.size,m=clamp((S-0.3)/0.4,0,1),T= -32.6+10*(l-0.4)+LOUD.bedDb;
return{club:dbGain(T-BEDS.club.lufs)*Math.cos(m*Math.PI/2),stadium:dbGain(T-BEDS.stadium.lufs)*Math.sin(m*Math.PI/2),
excited:dbGain(-32+LOUD.bedDb-BEDS.excited.lufs)*big*(0.4+0.6*S),nets:dbGain(-40-BEDS.nets.lufs)};
}
function nambNeeds(){
if(ambKind==='nets')return['nets'];
var m=clamp((CROWD.size-0.3)/0.4,0,1),out=[];
if(m<1)out.push('club');
if(m>0)out.push('stadium');
out.push('excited');
return out;
}
function nambStart(level){
if(!ctx|| !ambBus)return;
cancel(crowdIdleTimer);crowdIdleTimer=null;
if(!namb){
var fade=mkGain(ctx,0),swell=mkGain(ctx,1);
swell.connect(fade);fade.connect(ambBus);
fade.gain.setTargetAtTime(1,ctx.currentTime,0.4);
namb={kind:ambKind,fade:fade,swell:swell,beds:{},level:level,timer:null,nextSwell:ctx.currentTime+6+8*Math.random(),swellUntil:0};
namb.timer=later(nambTick,500);
}
namb.level=level;
var a=namb,need=nambNeeds();
need.forEach(function(kind){
if(a.beds[kind])return;
a.beds[kind]='loading';
loadBed(kind,function(c){
if(namb!==a)return;
if(!c){a.beds[kind]=null;if(crowdNewFailed)crowdStyleChanged();return;}
try{a.beds[kind]=bedLoop(ctx,kind,c.buf,a.swell,0);}catch(e){a.beds[kind]=null;return;}
nambLevel(a.level,0.6);
});
});
nambLevel(level,1.2);
}
function nambLevel(l,tc){
if(!namb|| !ctx)return;
var g=nambGains(l),t=ctx.currentTime;
for(var k in namb.beds){
var b=namb.beds[k];
if(!b||b==='loading'||g[k]===undefined)continue;
try{b.g.gain.setTargetAtTime(g[k],t,tc||0.6);}catch(e){}
}
}

function nambTick(){
var a=namb;
if(!a)return;
a.timer=null;
if(ctx&& !muted&&canSchedule()&&a.kind!=='nets'){
var now=ctx.currentTime;
if(a.nextSwell<now-5)a.nextSwell=now+2+6*Math.random();
if(now>=a.nextSwell&&now>=a.swellUntil){
var up=1.15+(0.15+0.2*ambLevel)*Math.random(),rise=0.8+1.2*Math.random(),hold=0.4+Math.random(),fall=1.6+2*Math.random();
try{a.swell.gain.setTargetAtTime(up,now,rise/3);a.swell.gain.setTargetAtTime(1,now+rise+hold,fall/3);}catch(e){}
a.swellUntil=now+rise+hold+fall;
a.nextSwell=now+eventGap(bedLevel(ambLevel),Math.random)*1.6;
}
}
a.timer=later(nambTick,500);
}
function nambStop(tc){
var a=namb;
namb=null;
if(!a)return;
cancel(a.timer);a.timer=null;
if(ctx){
var t=ctx.currentTime;
try{a.fade.gain.cancelScheduledValues(t);a.fade.gain.setTargetAtTime(0,t,tc||0.25);}catch(e){}
for(var k in a.beds)if(a.beds[k]&&a.beds[k]!=='loading')bedStop(a.beds[k],t,tc||0.25);
}
}

function crowdIdleSoon(){
cancel(crowdIdleTimer);
crowdIdleTimer=later(function(){
crowdIdleTimer=null;
if(ambWanted!==null||namb||weather.rec||(venue.bed&&venue.bed.rec))return;
for(var u in fileCache){
if(!fileCache.hasOwnProperty(u)||u.indexOf(AUDIO_DIR+'crowd/')!==0||fileCache[u].state!=='ready')continue;
var busy=false;
for(var i=0;i<voices.length;i++)if(!voices[i].dead&&voices[i].end>(ctx?ctx.currentTime:0)){busy=true;break;}
if(busy){crowdIdleSoon();return;}
delete fileCache[u];
}
},30000);
}

function crowdPreload(){
if(!crowdNew())return;
soon(function(){
if(!crowdNew())return;
var S=CROWD.size,m=clamp((S-0.3)/0.4,0,1);
if(m<1)loadBed('club',null,true);
if(m>0)loadBed('stadium',null,true);
loadBed('excited',null,true);



var list=[C_GROAN,C_OOH,C_GASP,C_WICKET,C_CLAPS,C_POLITE];
[0.3,0.55,0.72,1].forEach(function(I){var L=CROWD_FS.crowd_cheer.pick({intensity:I});if(list.indexOf(L)<0)list.push(L);});
for(var i=0;i<list.length;i++)for(var j=0;j<list[i].length;j++)loadFile(list[i][j][0],crowdDecodeRate(),true,null,true);
later(function(){if(!crowdNew()||ambWanted===null)return;for(var q=0;q<C_OVATION.length;q++)loadFile(C_OVATION[q][0],crowdDecodeRate(),true,null,true);},15000);
});
}

function crowdStyleChanged(){
if(!ctx)return;
var t=ctx.currentTime;
if(ambWanted!==null){
var l=ambLevel;
nambStop(0.3);
if(amb){var a=amb;amb=null;cancel(a.timer);try{a.fade.gain.setTargetAtTime(0,t,0.3);for(var i=0;i<a.srcs.length;i++)stopNode(a.srcs[i],t+2);}catch(e){}}
startAmbienceNow(l);
}
if(weather.node){weatherStop(t);weatherLive();}
if(venue.bed){var b=venue.bed;venue.bed=null;try{b.gain.gain.setTargetAtTime(0,t,0.3);for(var j=0;j<b.srcs.length;j++)stopNode(b.srcs[j],t+2);}catch(e2){}venueLive();}
if(!crowdNew()){var st=crowdStoreFor(ctx);if(st.done){st.done=false;startCrowdJob(ctx);}}
}








var MUSIC={BPM:100,BARS:8,TAIL:2.4,TRIM:0.62};
var music={want:false,level:LOUD.musicDefault,other:false,quality:'high',buf:null,rendering:false,src:null,gain:null,failed:false,startedAt:0};
function mtof(m){return 440*Math.pow(2,(m-69)/12);}

function scoreMenu(c,lowEnd){menuScore(menuKit(c,lowEnd));}


function menuKit(c,lowEnd){
var B=60/MUSIC.BPM,rs=1234567;
function rnd(){rs=(rs*1664525+1013904223)>>>0;return rs/4294967296;}
var sr=c.sampleRate,out=mkGain(c,0.9),comp=c.createDynamicsCompressor();
comp.threshold.value= -14;comp.knee.value=10;comp.ratio.value=3;comp.attack.value=0.006;comp.release.value=0.2;
out.connect(comp);comp.connect(c.destination);
var verb=null,vIn=null;
if(!lowEnd&&c.createConvolver){
var irLen=Math.floor(sr*1.7),ir=c.createBuffer(2,irLen,sr);
for(var ch=0;ch<2;ch++){var d=ir.getChannelData(ch);for(var i=0;i<irLen;i++)d[i]=(rnd()*2-1)*Math.pow(1-i/irLen,3.4);}
verb=c.createConvolver();verb.buffer=ir;vIn=mkGain(c,1);var vOut=mkGain(c,0.32);vIn.connect(verb);verb.connect(vOut);vOut.connect(out);
}
var dl=c.createDelay(1),fb=mkGain(c,0.28),eOut=mkGain(c,0.3);
dl.delayTime.value=B*0.75;dl.connect(fb);fb.connect(dl);dl.connect(eOut);eOut.connect(out);
var nb=c.createBuffer(1,sr,sr),nd=nb.getChannelData(0);
for(i=0;i<nd.length;i++)nd[i]=rnd()*2-1;
function send(node,o){
o=o||{};
var dest=node;
if(c.createStereoPanner&&o.pan){var p=c.createStereoPanner();p.pan.value=o.pan;node.connect(p);dest=p;}
dest.connect(out);
if(o.verb&&vIn){var s=mkGain(c,o.verb);dest.connect(s);s.connect(vIn);}
if(o.echo){var e2=mkGain(c,o.echo);dest.connect(e2);e2.connect(dl);}
}
function env(t,a,peak,hold,rel){
var g=mkGain(c,0);
g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);
if(hold)g.gain.setValueAtTime(peak,t+a+hold);
g.gain.setTargetAtTime(0,t+a+(hold||0),rel/4);
return g;
}
function osc(type,f,t,dur){var o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);startNode(o,t);stopNode(o,t+dur+0.1);return o;}
function noise(t,dur){var s=c.createBufferSource();s.buffer=nb;s.loop=true;startNode(s,t,rnd()*0.8);stopNode(s,t+dur+0.1);return s;}
function chain(a){for(var k=0;k<a.length-1;k++)a[k].connect(a[k+1]);return a[a.length-1];}
var plucks={};

function pluckBuf(f,dur){
var key=Math.round(f*10)+':'+dur;
if(plucks[key])return plucks[key];
var n=Math.floor(sr*dur),buf=c.createBuffer(1,n,sr),dd=buf.getChannelData(0),N=Math.max(2,Math.round(sr/f)),ring=new Float32Array(N),idx=0,j;
for(j=0;j<N;j++)ring[j]=rnd()*2-1;
for(j=0;j<n;j++){var a0=ring[idx],a1=ring[(idx+1)%N];ring[idx]=0.4985*(a0+a1);dd[j]=a0;idx=(idx+1)%N;}
return(plucks[key]=buf);
}
function pluck(t,m,v,pan,dur){
var s=c.createBufferSource();s.buffer=pluckBuf(mtof(m),dur||1.6);
s.playbackRate.setValueAtTime(1.03,t);s.playbackRate.exponentialRampToValueAtTime(1,t+0.08);
startNode(s,t);
send(chain([s,mkFilter(c,'highpass',90,0.7),mkGain(c,0.34*v)]),{pan:pan,verb:0.25,echo:0.18});
}
function kick(t,v){
var o=osc('sine',150,t,0.35);o.frequency.exponentialRampToValueAtTime(48,t+0.12);
send(chain([o,env(t,0.002,0.8*v,0,0.28)]));
}
function snap(t,v){
send(chain([noise(t,0.12),mkFilter(c,'bandpass',2100,1.1),env(t,0.001,0.42*v,0,0.07)]),{verb:0.2});
send(chain([osc('triangle',330,t,0.06),env(t,0.001,0.16*v,0,0.03)]));
}
function shaker(t,v){send(chain([noise(t,0.08),mkFilter(c,'highpass',6500,0.7),env(t,0.004,0.09*v,0,0.05)]),{pan:0.3});}
function bass(t,m,dur,v){
var f=mtof(m),lp=mkFilter(c,'lowpass',900,1.4);
lp.frequency.setValueAtTime(1100,t);lp.frequency.exponentialRampToValueAtTime(320,t+dur);
send(chain([osc('sawtooth',f,t,dur),lp,env(t,0.006,0.2*v,dur*0.5,dur*0.5)]));
send(chain([osc('sine',f,t,dur),env(t,0.006,0.26*v,dur*0.5,dur*0.5)]));
}
function bell(t,m,v){
var f=mtof(m);
[[1,1,1.1],[2.01,0.42,0.7],[3.02,0.18,0.45],[4.1,0.08,0.3]].forEach(function(p){
send(chain([osc('sine',f*p[0],t,p[2]+0.2),env(t,0.003,0.07*p[1]*v,0,p[2])]),{verb:0.4,pan: -0.25});
});
}

function whistle(t,notes,v){
var tot=0;notes.forEach(function(n){tot+=n[1]*B;});
var f0=mtof(notes[0][0]),w=osc('sine',f0,t,tot+0.4),lfo=osc('sine',5.6,t,tot+0.4),vd=mkGain(c,0);
lfo.connect(vd);vd.connect(w.frequency);
var bp=mkFilter(c,'bandpass',f0,10),bg=mkGain(c,0.3);
noise(t,tot+0.4).connect(bp);bp.connect(bg);
var g=mkGain(c,0);g.gain.setValueAtTime(0,t);w.connect(g);bg.connect(g);
var tn=t;
notes.forEach(function(n,k){
var f=mtof(n[0]);
if(k===0){w.frequency.setValueAtTime(f*0.94,tn);w.frequency.setTargetAtTime(f,tn,0.03);}
else w.frequency.setTargetAtTime(f,tn,0.018);
bp.frequency.setTargetAtTime(f,tn,0.02);
if(k)g.gain.setTargetAtTime(0.09*v,tn-0.015,0.008);
g.gain.setTargetAtTime(0.15*v,tn+0.01,0.02);
vd.gain.setTargetAtTime(0,tn,0.02);
if(n[1]*B>0.3)vd.gain.setTargetAtTime(f*0.013,tn+0.15,0.08);
tn+=n[1]*B;
});
g.gain.setTargetAtTime(0,tn-0.06,0.05);
send(g,{verb:0.38,echo:0.24,pan:0.08});
}
function tonk(t,v){
send(chain([noise(t,0.05),mkFilter(c,'highpass',2400,0.7),env(t,0.0003,0.2*v,0,0.004)]));
send(chain([osc('sine',522,t,0.2),env(t,0.002,0.34*v,0.01,0.14)]),{verb:0.3,echo:0.3});
send(chain([osc('triangle',1150,t,0.12),env(t,0.002,0.12*v,0,0.08)]),{verb:0.2});
}
function chirp(t,v){
for(var k=0;k<3;k++){
var tt=t+k*0.075,o=osc('sine',4650,tt,0.06),g=mkGain(c,0);
g.gain.setValueAtTime(0,tt);
for(var q=0;q<4;q++){var tp=tt+q*0.013;g.gain.linearRampToValueAtTime(0.06*v,tp+0.003);g.gain.linearRampToValueAtTime(0,tp+0.009);}
send(chain([o,g]),{verb:0.3,pan:0.4});
}
}
return{kick:kick,snap:snap,shaker:shaker,bass:bass,pluck:pluck,bell:bell,whistle:whistle,tonk:tonk,chirp:chirp};
}

function menuScore(I){
var B=60/MUSIC.BPM,BAR=4*B;

var ROOTS=[45,45,52,54,50,52,45,52];
var CH=[[57,61,64],[57,61,64],[56,59,64],[57,61,66],[57,62,66],[56,59,64],[57,61,64],[56,59,62]];
for(var bar=0;bar<MUSIC.BARS;bar++){
var t0=bar*BAR,chd=CH[bar],last=bar===MUSIC.BARS-1;
for(var bt=0;bt<4;bt++){
var tb=t0+bt*B;
if(bt===0||bt===2)I.kick(tb,bt===0?1:0.8);
if(bt===1||bt===3){if(!(last&&bt===3))I.snap(tb,1);}
I.shaker(tb+B/2,0.9);I.shaker(tb+B*0.25,0.4);I.shaker(tb+B*0.75,0.45);
}
if(bar===3||bar===7)I.kick(t0+3.5*B,0.55);

var r=ROOTS[bar];
I.bass(t0,r,B*0.9,1);I.bass(t0+B*1.5,r+7,B*0.45,0.7);I.bass(t0+B*2,r+12,B*0.8,0.8);I.bass(t0+B*3,r,B*0.8,0.85);

var pat=[0,1,2,1,0,2,1,2];
for(var k8=0;k8<8;k8++)I.pluck(t0+k8*B/2+(k8%2?0.012:0),chd[pat[k8]],k8%2?0.45:0.62,(k8%2?0.28: -0.22),1.1);
if(bar===4||bar===5){
I.bell(t0+B*0.5,chd[2]+12,0.8);I.bell(t0+B*1.5,chd[1]+12,0.7);I.bell(t0+B*2.5,chd[0]+12,0.7);
}
}

I.whistle(2*BAR,[[76,0.5],[81,1],[79,0.5],[76,0.5],[74,0.5],[76,1.5],[74,0.5],[76,3]],1);
I.whistle(6*BAR,[[81,1],[79,0.5],[76,0.5],[73,1],[76,0.5],[81,2.5]],1);
I.tonk(7*BAR+3*B,0.9);
I.chirp(7*BAR+3.5*B,0.8);
}



function musicScore(){
var ev=[],I={};
var rec=function(voice,keys){return function(){var e={voice:voice};for(var i=0;i<keys.length;i++)e[keys[i]]=arguments[i];ev.push(e);};};
I.kick=rec('kick',['t','v']);I.snap=rec('snap',['t','v']);I.shaker=rec('shaker',['t','v']);
I.bass=rec('bass',['t','midi','dur','v']);I.pluck=rec('pluck',['t','midi','v','pan','dur']);
I.bell=rec('bell',['t','midi','v']);I.whistle=rec('whistle',['t','notes','v']);
I.tonk=rec('tonk',['t','v']);I.chirp=rec('chirp',['t','v']);
menuScore(I);
return{bpm:MUSIC.BPM,bars:MUSIC.BARS,beat:60/MUSIC.BPM,loopSec:MUSIC.BARS*4*60/MUSIC.BPM,events:ev};
}
function renderMenu(){
if(music.buf||music.rendering||music.failed)return;
var O=OfflineCtor(),P=root.Promise;
if(!O|| !P){music.failed=true;return;}
var low=music.quality==='low',sr=low?22050:24000,chs=low?1:2;
var loopLen=MUSIC.BARS*4*60/MUSIC.BPM,n=Math.ceil(sr*(loopLen+MUSIC.TAIL)),oc;
try{oc=new O(chs,n,sr);}catch(e){try{oc=new O(chs,n,44100);sr=44100;}catch(e2){music.failed=true;return;}}
music.rendering=true;
try{scoreMenu(oc,low);}catch(e3){music.rendering=false;music.failed=true;return;}
var done=function(buf){
music.rendering=false;
if(!buf){music.failed=true;return;}

var L=Math.floor(oc.sampleRate*loopLen),out;
try{
out=(ctx||oc).createBuffer(buf.numberOfChannels,L,oc.sampleRate);
for(var ch=0;ch<buf.numberOfChannels;ch++){
var src=buf.getChannelData(ch),dst=out.getChannelData(ch),i;
for(i=0;i<L;i++)dst[i]=src[i];
for(i=L;i<src.length;i++)dst[i-L]+=src[i];
var pk=0;
for(i=0;i<L;i++){var a=dst[i]<0? -dst[i]:dst[i];if(a>pk)pk=a;}
if(pk>0.98)for(i=0;i<L;i++)dst[i]*=0.98/pk;
}
}catch(e4){music.failed=true;return;}
music.buf=out;
musicLive();
};
try{
var pr=oc.startRendering();
if(pr&&typeof pr.then==='function')pr.then(done,function(){music.rendering=false;music.failed=true;});
else oc.oncomplete=function(ev){done(ev.renderedBuffer);};
}catch(e5){music.rendering=false;music.failed=true;}
}



var MUSIC_DEFER=1200,musicSoon=0;
function renderMenuSoon(){
if(music.buf||music.rendering||music.failed||musicSoon)return;
var go=function(){musicSoon=0;if(music.want){renderMenu();musicLive();}};
try{
if(typeof root.requestIdleCallback==='function'){musicSoon=1;root.requestIdleCallback(go,{timeout:MUSIC_DEFER});return;}
}catch(e){}
musicSoon=setTimeout(go,400);
}







var MUSIC_FILE={file:'music/matchday-theme',loopStart:0,loopEnd:0,TRIM:0.9};
var musicNew={cache:null,failed:false};
function musicNewWanted(){return styleOf('music')==='new'&& !musicNew.failed;}
function musicNewBuf(){return musicNew.cache&&musicNew.cache.state==='ready'?musicNew.cache.buf:null;}
function loadMusicNew(){
if(musicNew.cache||musicNew.failed)return;
var rate=music.quality==='low'?32000:0;
musicNew.cache=loadFile(MUSIC_FILE.file,rate,false,function(c){
if(!c)musicNew.failed=true;
musicLive();
});
}

function musicStop(t,tc){
var s0=music.src,g0=music.gain;
music.src=null;music.gain=null;
if(!s0)return;
try{g0.gain.cancelScheduledValues(t);g0.gain.setTargetAtTime(0,t,tc);stopNode(s0,t+tc*5+0.1);}catch(e){}
}
var musicIdle=null;
function musicLive(){

var want=music.want&&music.level>0.001&& !muted&& !music.other;
var nu=musicNewWanted(),buf=nu?musicNewBuf():music.buf;


if(want){cancel(musicIdle);musicIdle=null;}
else if(musicIdle===null&&musicNewBuf()){
musicIdle=later(function(){
musicIdle=null;
var c=musicNew.cache;
if(!music.want&& !music.src&&c&&c.state==='ready'){delete fileCache[c.url];musicNew.cache=null;}
},20000);
}
if(music.src&&music.srcNew!==nu&&ctx)musicStop(ctx.currentTime,0.12);
if(want&& !buf){if(nu)loadMusicNew();else renderMenuSoon();return;}
if(!ctx|| !musicBus)return;
var t=ctx.currentTime,trim=nu?MUSIC_FILE.TRIM:MUSIC.TRIM;
if(want&& !music.src&&buf&&canSchedule()){
try{
var s=ctx.createBufferSource(),g=mkGain(ctx,0);
s.buffer=buf;s.loop=true;
if(nu&&MUSIC_FILE.loopEnd>MUSIC_FILE.loopStart){s.loopStart=MUSIC_FILE.loopStart;s.loopEnd=MUSIC_FILE.loopEnd;}
s.connect(g);g.connect(musicBus);
startNode(s,t+0.02,nu&&MUSIC_FILE.loopStart>0?MUSIC_FILE.loopStart:undefined);
g.gain.setValueAtTime(0,t);
g.gain.setTargetAtTime(trim*volumeGain(music.level),t+0.05,0.6);
music.src=s;music.gain=g;music.startedAt=t;music.srcNew=nu;
musicBus.gain.value=1;
}catch(e){music.src=null;music.gain=null;}
}else if(want&&music.gain){
try{music.gain.gain.setTargetAtTime(trim*volumeGain(music.level),t,0.2);}catch(e2){}
}else if(!want&&music.src)musicStop(t,0.3);
}
function setMusic(on){music.want= !!on;musicLive();return music.want;}




function setOtherMusic(on){
on= !!on;
if(on===music.other)return music.other;
music.other=on;
musicLive();
return music.other;
}


function setSceneAudible(on){
on= !!on;
if(on===sceneOn)return sceneOn;
sceneOn=on;
if(ctx&&sceneGate)ramp(sceneGate.gain,on?1:0,on?0.22:0.08);
return sceneOn;
}
function setMusicVolume(v){music.level=clamp(num(v,music.level),0,1);musicLive();return music.level;}


function suspend(){
appSuspended=true;
softSuspend();
}
function resume(){
if(phoneHeld)return;
appSuspended=false;
requestResume();
}



var phoneHeld=false;
function phoneHold(on){
on= !!on;
if(on===phoneHeld)return phoneHeld;
if(on){phoneHeld=true;suspend();}else{phoneHeld=false;resume();}
return phoneHeld;
}
function onVisibility(){
var doc=root.document;if(!doc)return;
if(doc.hidden){
hiddenSuspended=true;
pauseSilent();
softSuspend();
}else{
hiddenSuspended=false;
applySession(false);
kickSilent();
requestResume();
}
}


function onReturn(){
var doc=root.document;
if(doc&&doc.hidden)return;
hiddenSuspended=false;
applySession(false);
kickSilent();
requestResume();
}


var nav=root.navigator||null;
var iosCached=null;
var sessionPending=false,sessionWatched=false;
function isIOS(){
if(iosCached!==null)return iosCached;
try{
var ua=String((nav&&nav.userAgent)||'');
iosCached= /iP(hone|ad|od)/.test(ua)||(!!nav&&nav.platform==='MacIntel'&&nav.maxTouchPoints>1);
}catch(e){iosCached=false;}
return iosCached;
}

function sessionApi(){
try{return nav&&nav.audioSession&&typeof nav.audioSession==='object'&&'type'in nav.audioSession?nav.audioSession:null;}
catch(e){return null;}
}
function sessionWanted(){return muted?'ambient':'playback';}
function sessionDiffers(){
var s=sessionApi();
try{return!!s&&s.type!==sessionWanted();}catch(e){return false;}
}

function audible(){return!!ctx&&ctx.state==='running'&& !muted;}



function applySession(force){
var s=sessionApi();
if(!s)return;
watchSession(s);
if(!sessionDiffers()){sessionPending=false;return;}
if(!force&&audible()){sessionPending=true;return;}
try{s.type=sessionWanted();}catch(e){}
sessionPending=false;
}

function watchSession(s){
if(sessionWatched)return;
sessionWatched=true;
var h=function(){
var st='';
try{st=s.state;}catch(e){}
if(st==='interrupted')holdSilent();
else if(st==='active')requestResume();
};
try{if(s.addEventListener)s.addEventListener('statechange',h,false);else s.onstatechange=h;}
catch(e){}
}

var silent={el:null,uri:null,failed:false};
function silentNeeded(){return isIOS()&& !sessionApi()&& !muted;}


function silentWavUri(){
if(silent.uri)return silent.uri;
var rate=44100,n=Math.floor(rate*0.25)*2,b=new Uint8Array(44+n),i;
var str=function(o,t){for(var k=0;k<t.length;k++)b[o+k]=t.charCodeAt(k);};
var u32=function(o,v){b[o]=v&255;b[o+1]=(v>>8)&255;b[o+2]=(v>>16)&255;b[o+3]=(v>>24)&255;};
var u16=function(o,v){b[o]=v&255;b[o+1]=(v>>8)&255;};
str(0,'RIFF');u32(4,36+n);str(8,'WAVE');str(12,'fmt ');u32(16,16);u16(20,1);u16(22,1);
u32(24,rate);u32(28,rate*2);u16(32,2);u16(34,16);str(36,'data');u32(40,n);
for(i=44;i<b.length;i++)b[i]=0;
var bin='';
for(i=0;i<b.length;i+=2048)bin+=String.fromCharCode.apply(null,b.subarray(i,Math.min(b.length,i+2048)));
silent.uri='data:audio/wav;base64,'+root.btoa(bin);
return silent.uri;
}

function kickSilent(){
if(!silentNeeded()||silent.failed)return;
var doc=root.document;
if(!doc||doc.hidden||typeof root.btoa!=='function')return;
try{
if(!silent.el){
var el=doc.createElement('audio');
el.setAttribute('playsinline','');
el.setAttribute('webkit-playsinline','');
el.setAttribute('x-webkit-airplay','deny');
el.setAttribute('aria-hidden','true');
el.preload='auto';
el.loop=true;
el.src=silentWavUri();
silent.el=el;
}
if(silent.el.paused)safePromise(silent.el.play());
}catch(e){silent.failed=true;}
}
function pauseSilent(){
try{if(silent.el&& !silent.el.paused)silent.el.pause();}catch(e){}
}









var dog={timer:null,wall:0,clock:0,stalls:0,rebuilds:0,stalled:false};
function watchdogTick(){
dog.timer=null;
if(!ctx)return;
var doc=root.document,live=ctx.state==='running'&& !appSuspended&& !hiddenSuspended&& !(doc&&doc.hidden);
var w=nowMs(),c=ctx.currentTime;
if(live&&dog.wall>0){
var dw=(w-dog.wall)/1000;
if(dw>1.5&&c-dog.clock<dw*0.1){if(!dog.stalled){dog.stalled=true;dog.stalls++;}}
else if(dw>0.5)dog.stalled=false;
}else if(!live)dog.stalled=false;
dog.wall=w;dog.clock=c;
dog.timer=later(watchdogTick,2000);
}


function rebuildContext(){
var old=ctx;
if(!old)return false;
dog.rebuilds++;dog.stalled=false;dog.wall=0;
for(var i=0;i<voices.length;i++)voices[i].dead=true;
voices.length=0;lastStart={};
if(amb){cancel(amb.timer);amb=null;}
if(namb){cancel(namb.timer);namb=null;}
if(venue.timer!==null){cancel(venue.timer);venue.timer=null;}
venue.bed=null;weather.node=null;weather.rec=false;
music.src=null;music.gain=null;
analyser=null;momentGain=null;MOMENT.hushUntil=0;MSCHED=null;
ctx=null;master=hpA=hpB=comp=clipper=gate=outVol=limiter=outEnd=null;
sfxBus=crowdBus=ambBus=ambFocus=musicBus=commentaryBus=sceneGate=null;
try{TC.Audio._commSrc=null;TC.Audio._commGain=null;}catch(eC){}
liveDuck.until= -1;liveDuck.depth=1;
needFade=false;everRan=false;
try{safePromise(old.close());}catch(e){}
var c=ensureContext(true);
if(c)requestResume();
return!!c;
}

var GESTURES=['pointerdown','pointerup','touchstart','touchend','mousedown','keydown','click'];

var MEDIA_GESTURES={touchend:1,click:1,keydown:1};



function onGesture(ev){
applySession(false);
if(ev&&MEDIA_GESTURES[ev.type])kickSilent();
if(ctx&&dog.stalled&& !appSuspended&& !hiddenSuspended){rebuildContext();return;}
if(ctx&&ctx.state==='running'){if(needFade&& !appSuspended&& !hiddenSuspended)requestResume();return;}
if(ctx||userActivated())unlock();
}
function bindGestures(){
if(gestureBound|| !root.addEventListener)return;
gestureBound=true;
for(var i=0;i<GESTURES.length;i++)root.addEventListener(GESTURES[i],onGesture,true);
root.addEventListener('pageshow',onReturn,false);
root.addEventListener('focus',onReturn,false);
}

function init(){
if(inited)return;
inited=true;
if(!ACtor()){unavailable=true;return;}
applySession(true);
bindGestures();
var doc=root.document;
if(doc&&doc.addEventListener)doc.addEventListener('visibilitychange',onVisibility,false);
}



function setMuted(v){
var was=muted;
muted= !!v;
cancel(unmuteTimer);unmuteTimer=null;
cancel(sessionTimer);sessionTimer=null;
if(muted){
applyMaster(0.02);
pauseSilent();
if(!was&&ctx&&ctx.state==='running'){
sessionTimer=later(function(){sessionTimer=null;if(muted)applySession(true);},150);
if(sessionTimer===null)applySession(true);
}else applySession(true);
}else{
var reroute=was&&sessionDiffers()&& !!ctx&&ctx.state==='running';
applySession(was);
if(reroute){
unmuteTimer=later(function(){unmuteTimer=null;if(!muted)applyMaster(0.03);},120);
if(unmuteTimer===null)applyMaster(0.03);
}else applyMaster(0.02);
kickSilent();
}
}

function setVolume(v){
volume=clamp(num(v,volume),0,1);
if(outVol)ramp(outVol.gain,volumeGain(volume),0.05);
}

function setCrowdVolume(v){
crowdVol=clamp(num(v,crowdVol),0,1);
if(crowdBus)ramp(crowdBus.gain,crowdGain(crowdVol),0.08);
}

function setSpeaker(name){
if(!SPEAKERS[name]||name===speaker)return speaker;
speaker=name;
if(ctx){


var t=ctx.currentTime,dip=SPEAKER_DIP,lv=masterLevel();
try{
if(master){
master.gain.cancelScheduledValues(t);
master.gain.setValueAtTime(master.gain.value,t);
master.gain.linearRampToValueAtTime(0,t+dip[0]);
master.gain.setValueAtTime(0,t+dip[0]+dip[1]);
master.gain.linearRampToValueAtTime(lv,t+dip[0]+dip[1]+dip[2]);
}
}catch(e0){applyMaster(0.05);}
try{if(hpA&&hpB)speakerFilters(hpA,hpB,name,t+dip[0]);}catch(e){}
later(function(){try{if(clipper)clipper.oversample=speaker==='phone'?'none':'2x';}catch(e2){}},1000*(dip[0]+0.01));
}
return speaker;
}
var SPEAKER_DIP=[0.03,0.045,0.075];





var ROUTE_FULL={wired:1,usb:1,bluetooth:1};
var route=null;
function routeVoicing(kind){return ROUTE_FULL[kind]===1?'full':'phone';}
function setRoute(kind){
if(typeof kind!=='string'|| !kind)return route;
route=kind;
setSpeaker(routeVoicing(kind));
return route;
}

function lagRoute(){return route==='bluetooth';}



function stereoTap(c,from){
var g=mkGain(c,1);
try{g.channelCount=2;g.channelCountMode='explicit';g.channelInterpretation='speakers';}catch(e){}
from.connect(g);
return g;
}










function renderItems(items,cfg){
var P=root.Promise,O=OfflineCtor();
if(!P)return null;
cfg=cfg||{};
if(!O)return P.resolve(null);
var sr=cfg.sampleRate||44100,secs=cfg.seconds||3.4,raw= !!cfg.raw,pre=raw?0:0.4,oc,i;
var spk=SPEAKERS[cfg.speaker]?cfg.speaker:typeof cfg.phone==='boolean'?(cfg.phone?'phone':'full'):speaker;
var frames=Math.ceil(sr*(secs+pre)),chans=raw?2:4;
try{oc=new O(chans,frames,sr);}
catch(e){chans=2;try{oc=new O(2,frames,sr);}catch(e2){return P.resolve(null);}}
var bank=bankFor(oc),sfxDest=oc.destination,crowdDest=oc.destination,ambDest=oc.destination,g=null;
if(!raw){
g=buildGraph(oc,spk);
g.master.gain.value=SPEAKERS[spk].trim*num(cfg.trimScale,1);
g.vol.gain.value=volumeGain(num(cfg.volume,volume));
if(cfg.lift===false)g.lift.gain.value=1;
g.crowd.gain.value=crowdGain(num(cfg.crowd,crowdVol));
sfxDest=g.sfx;crowdDest=g.crowd;ambDest=g.amb;
if(chans===4){
try{
g.out.disconnect();
var mg=oc.createChannelMerger(4),s1=oc.createChannelSplitter(2),s2=oc.createChannelSplitter(2);
stereoTap(oc,g.out).connect(s1);s1.connect(mg,0,0);s1.connect(mg,1,1);
stereoTap(oc,g.limOut).connect(s2);s2.connect(mg,0,2);s2.connect(mg,1,3);
mg.connect(oc.destination);
}catch(e3){chans=0;}
if(chans===0)return P.resolve(null);
}
}
if(typeof cfg.ambience==='number'){
var lv=clamp(cfg.ambience,0,1);

if(!(cfg.shipped&&shippedBeds(oc,ambDest,lv,secs+pre,num(cfg.seed,4242)))){
var a=buildAmbience(oc,bank,0,ambDest,{seed:num(cfg.seed,4242)});
applyAmbGains(a,lv,0,0);
if(cfg.events!==false){
for(var te=a.nextEv;te<secs+pre;te+=eventGap(lv,a.rnd))spawnEvent(a,te,lv,null,true);
}
}
}
var duckSt={until: -1,depth:1,rel:1};
for(i=0;i<items.length;i++){
var it=items[i];


if(it&&cfg.shipped&&shippedOne(oc,it,pre,crowdDest,sfxDest)){
if(g&&DUCK[it.name])duckParam(g.amb.gain,pre+0.01+(num(it.t,0)||0),DUCK[it.name],duckSt);
continue;
}
if(!it|| !SOUNDS[it.name])continue;
var o=normOpts(it.name,it.opts),t0=pre+0.01+(num(it.t,0)||0);
var out=mkGain(oc,voiceGain(DEFS[it.name],spk==='phone')*o.volume);
out.connect(CROWD_SOUNDS[it.name]?crowdDest:sfxDest);
build(oc,bank,out,t0,it.name,o,spk==='phone');
if(g&&DUCK[it.name])duckParam(g.amb.gain,t0,DUCK[it.name],duckSt);
}
var done=false;
return new P(function(resolve){
var finish=function(buf){
if(done)return;done=true;
if(!buf){resolve(null);return;}
var skip=Math.floor(pre*sr),n=buf.length-skip;
var copy=function(from){
var b=oc.createBuffer(2,n,sr);
for(var ch=0;ch<2;ch++)b.getChannelData(ch).set(buf.getChannelData(Math.min(buf.numberOfChannels-1,from+ch)).subarray(skip));
return b;
};
resolve({buffer:copy(0),preclip:buf.numberOfChannels>=4?copy(2):null});
};
oc.oncomplete=function(ev){finish(ev.renderedBuffer);};
var pr=oc.startRendering();
if(pr&&pr.then)pr.then(finish,function(){finish(null);});
});
}







function preloadShipped(items,beds){
var P=root.Promise,files={};
var want=function(file,rate,one){if(!files[file])files[file]={rate:rate,one:one};};
if(beds&&crowdNew())shippedBedKinds().forEach(function(k){want(BEDS[k].file,crowdDecodeRate(),false);});
(items||[]).forEach(function(it){
var fs=it?fileSound(it.name):null;
if(!fs)return;
var o=normOpts(it.name,it.opts),lists=[fs.pick?fs.pick(o):fs.files];
if(fs.fallback)lists.push(fs.fallback(o));
lists.forEach(function(l){(l||[]).forEach(function(f){want(f[0],fileRate(fs),true);});});
});
return P.all(Object.keys(files).map(function(f){
return new P(function(res){loadFile(f,files[f].rate,files[f].one,function(){res();});});
}));
}

function shippedBedKinds(){
var m=clamp((CROWD.size-0.3)/0.4,0,1),out=[];
if(m<1)out.push('club');
if(m>0)out.push('stadium');
out.push('excited');
return out;
}


function shippedBeds(c,dest,level,dur,seed){
var g=nambGains(level),fade=mkGain(c,1),swell=mkGain(c,1),any=false,rnd=rng32(seed||4242);
swell.connect(fade);fade.connect(dest);
shippedBedKinds().forEach(function(kind){
var cc=bedCache(kind);
if(!cc|| !(g[kind]>0))return;
bedLoop(c,kind,cc.buf,swell,g[kind]);
any=true;
});
if(!any){try{fade.disconnect();}catch(e){}return false;}
for(var t=2+6*rnd();t<dur;){
var up=1.15+(0.15+0.2*level)*rnd(),rise=0.8+1.2*rnd(),hold=0.4+rnd(),fall=1.6+2*rnd();
swell.gain.setTargetAtTime(up,t,rise/3);swell.gain.setTargetAtTime(1,t+rise+hold,fall/3);
t+=rise+hold+fall+eventGap(level,rnd)*1.6;
}
return true;
}


function shippedOne(c,it,pre,crowdDest,sfxDest){
var fs=fileSound(it.name);
if(!fs)return false;
var o=normOpts(it.name,it.opts),vs=fileVariants(fs,o);
if(!vs.length&&fs.fallback){var fb=fileVariants({files:fs.fallback(o),bus:fs.bus},o);if(fb.length)vs=fb;}
if(!vs.length)return false;
var t0=pre+0.01+(num(it.t,0)||0),out=mkGain(c,o.volume*(fs.level?fs.level(o):1));
out.connect(fs.bus==='crowd'?crowdDest:sfxDest);
var two=fs.wide&&fs.wide(o)&&vs.length>1;
for(var k=0;k<(two?2:1);k++){
var v0=vs[k],s=c.createBufferSource(),tk=t0+(k?0.03+0.08*Math.random():0),h=mkGain(c,v0.gain*(two?0.75:1));
s.buffer=v0.c.buf;
s.playbackRate.value=o.pitch*(fs.rate?fs.rate(o):1);
s.connect(h);
h.connect(fs.bus==='crowd'?mkPan(c,two?(k?0.45: -0.45):(Math.random()-0.5)*0.5,out):out);
startNode(s,tk,v0.c.onset);
}
return true;
}

function render(name,opts,cfg){
var P=root.Promise;
if(!P)return null;
if(!SOUNDS[name])return P.resolve(null);
return renderItems([{name:name,opts:opts}],cfg).then(function(r){return r?r.buffer:null;});
}


function fft(re,im){
var n=re.length,i,j=0,k,len;
for(i=1;i<n;i++){
var bit=n>>1;
for(;j&bit;bit>>=1)j^=bit;
j^=bit;
if(i<j){var tr=re[i];re[i]=re[j];re[j]=tr;var ti=im[i];im[i]=im[j];im[j]=ti;}
}
for(len=2;len<=n;len<<=1){
var ang= -2*Math.PI/len,wr=Math.cos(ang),wi=Math.sin(ang),half=len>>1;
for(i=0;i<n;i+=len){
var cr=1,ci=0;
for(k=0;k<half;k++){
var a=i+k,b=a+half,xr=re[b]*cr-im[b]*ci,xi=re[b]*ci+im[b]*cr;
re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi;
var nr=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=nr;
}
}
}
}
function db(v){return v>1e-9?Math.round(200*Math.log10(v))/10: -180;}


function bandShares(L,Rt,n,sr){
var N=4096,hop=2048,w=new Float64Array(N),re=new Float64Array(N),im=new Float64Array(N),i,k;
var low=0,voice=0,total=0;
for(i=0;i<N;i++)w[i]=0.5-0.5*Math.cos(2*Math.PI*i/(N-1));
for(var s=0;s<Math.max(1,n);s+=hop){
for(i=0;i<N;i++){var x=s+i<n?(L[s+i]+Rt[s+i])*0.5:0;re[i]=x*w[i];im[i]=0;}
fft(re,im);
for(k=1;k<N/2;k++){
var f=k*sr/N;
if(f<20||f>20000)continue;
var pw=re[k]*re[k]+im[k]*im[k];
total+=pw;
if(f<150)low+=pw;
if(f>=300&&f<=3000)voice+=pw;
}
if(s+N>=n)break;
}
var r2=function(v){return total>0?Math.round(v/total*1000)/1000:0;};
return{low:r2(low),voice:r2(voice)};
}








function analyze(buf,preclip){
if(!buf)return null;
var sr=buf.sampleRate,n=buf.length,L=buf.getChannelData(0),Rt=buf.numberOfChannels>1?buf.getChannelData(1):L;
var peak=0,end=0,thr=Math.pow(10,-50/20),i;
for(i=0;i<n;i++){
var a=Math.max(Math.abs(L[i]),Math.abs(Rt[i]));
if(a>peak)peak=a;
if(a>thr)end=i;
}
var sum=0;
for(i=0;i<=end;i++)sum+=(L[i]*L[i]+Rt[i]*Rt[i])/2;
var win=Math.floor(sr*0.05),step=Math.floor(sr*0.01),best=0;
for(var w0=0;w0+win<=n&&w0<=end;w0+=step){
var s2=0;
for(i=w0;i<w0+win;i++)s2+=(L[i]*L[i]+Rt[i]*Rt[i])/2;
if(s2>best)best=s2;
}
var N=8192,re=new Float64Array(N),im=new Float64Array(N);
for(i=0;i<N&&i<n;i++)re[i]=(L[i]+Rt[i])/2*(0.5-0.5*Math.cos(2*Math.PI*i/(N-1)));
fft(re,im);
var band=0,total=0;
for(i=1;i<N/2;i++){
var f=i*sr/N,pw=re[i]*re[i]+im[i]*im[i];
if(f>=60&&f<=12000)total+=pw;
if(f>=500&&f<=2500)band+=pw;
}
var sh=bandShares(L,Rt,end+1,sr);
var r={peakDb:db(peak),rmsDb:db(Math.sqrt(sum/Math.max(1,end+1))),punchDb:db(Math.sqrt(best/Math.max(1,win))),
durationSec:Math.round((end+1)/sr*100)/100,midShare:total>0?Math.round(band/total*100)/100:0,
lowShare:sh.low,voiceShare:sh.voice,clipPct:null,clipDistDb:null,preclipPeakDb:null};
if(preclip){
var over=0,cnt=0,e=0,d=0,pk=0;
for(var ch=0;ch<preclip.numberOfChannels;ch++){
var x=preclip.getChannelData(ch);
for(i=0;i<x.length;i++){
var ax=Math.abs(x[i]);
cnt++;e+=ax*ax;
if(ax>pk)pk=ax;
if(ax>CLIP.knee){over++;var dd=clipShape(ax)-ax;d+=dd*dd;}
}
}
r.clipPct=cnt?Math.round(over/cnt*1e5)/1e3:0;
r.clipDistDb=d>0&&e>0?Math.round(100*Math.log10(d/e))/10:null;
r.preclipPeakDb=db(pk);
}
return r;
}







function renderOffline(what,opts){
var P=root.Promise;
if(!P)return null;
opts=opts||{};
var items,cfg={seconds:num(opts.seconds,3.4),speaker:opts.speaker,phone:opts.phone,volume:opts.volume,trimScale:opts.trimScale,
crowd:opts.crowd,seed:opts.seed,events:opts.events,shipped: !!opts.shipped,lift:opts.lift};
if(what==='ambience'){items=[];cfg.ambience=num(opts.level,0.4);cfg.seconds=num(opts.seconds,4);cfg.raw= !!opts.raw;}
else if(Array.isArray(what)){items=what;if(typeof opts.ambience==='number')cfg.ambience=opts.ambience;}
else if(SOUNDS[what]||(cfg.shipped&&fileSound(what))){items=[{name:what,opts:opts}];cfg.raw= !!opts.raw;}
else return P.resolve(null);

var go=cfg.shipped?preloadShipped(items,typeof cfg.ambience==='number'):P.resolve();
return go.then(function(){return renderItems(items,cfg);}).then(function(res){
var r=res?analyze(res.buffer,res.preclip):null;
if(!r)return null;
r.name=Array.isArray(what)?'stack':what;
r.raw= !!cfg.raw;
r.buffer=res.buffer;
return r;
});
}

function tapOutput(){
if(!ensureContext(false))return null;
if(!analyser){
analyser=ctx.createAnalyser();analyser.fftSize=1024;analyser.smoothingTimeConstant=0.5;
(outEnd||outVol||clipper||comp).connect(analyser);
}
return analyser;
}
function chainInfo(){
var sp=SPEAKERS[speaker];
return{speaker:speaker,touch:IS_TOUCH,highpassHz:sp.hp,highpassOrder:sp.order,trim:sp.trim,
clip:{knee:CLIP.knee,ceil:CLIP.ceil,kneeDb:db(CLIP.knee),ceilDb:db(CLIP.ceil)},
loud:{liftDb:LOUD.liftDb,ceilDb:LOUD.ceilDb,limiter: !!limiter,bedDb:LOUD.bedDb},route:route,otherMusic:music.other,
volume:volume,volumeGain:Math.round(volumeGain(volume)*1000)/1000,
crowdVolume:crowdVol,crowdGain:Math.round(crowdGain(crowdVol)*1000)/1000,
sampleRate:ctx?ctx.sampleRate:null,baseLatency:ctx&&typeof ctx.baseLatency==='number'?ctx.baseLatency:null,
crowd:crowdProgress()};
}


function streamTap(){
var from=outEnd||outVol;
if(!ctx|| !from||typeof ctx.createMediaStreamDestination!=='function')return null;
try{
var d=ctx.createMediaStreamDestination();
from.connect(d);
return{stream:d.stream,release:function(){try{from.disconnect(d);}catch(e){}}};
}catch(e){return null;}
}

TC.Audio={
streamTap:streamTap,
NAMES:NAMES.slice(),
init:init,
unlock:unlock,
setMuted:setMuted,
isMuted:function(){return muted;},
setVolume:setVolume,
getVolume:function(){return volume;},
setCrowdVolume:setCrowdVolume,
getCrowdVolume:function(){return crowdVol;},
play:play,

has:function(name){
if(SOUNDS[name]||ALIAS[name])return true;
var fs=fileSound(name);
return!!(fs&&fileVariant(fs));
},


getStyle:styleOf,
setStyle:setStyle,
STYLE_DEFAULT:STYLE_DEFAULT,
canCompare:compareOn,

styleState:function(){
var out={compare:compareOn(),music:styleOf('music'),ui:styleOf('ui'),crowd:styleOf('crowd'),files:{}};
for(var u in fileCache){
if(!fileCache.hasOwnProperty(u))continue;
var c=fileCache[u],b=c.buf;
out.files[u.replace(AUDIO_DIR,'')]={state:c.state,queued: !!c.queued,ms:c.ms,rate:b?b.sampleRate:null,seconds:b?Math.round(b.duration*100)/100:null,
mb:b?Math.round(b.length*b.numberOfChannels*4/1048576*100)/100:null};
}
return out;
},
startAmbience:startAmbience,
setAmbience:setAmbience,
stopAmbience:stopAmbience,
setSceneAudible:setSceneAudible,

preloadCrowd:function(){crowdPreload();return crowdNew();},
isSceneAudible:function(){return sceneOn;},
isAmbienceOn:function(){return ambWanted!==null;},
crowdEvent:crowdEvent,
suspend:suspend,
resume:resume,
phoneHold:phoneHold,
isPhoneHeld:function(){return phoneHeld;},
isAvailable:function(){return!unavailable&& !!ACtor();},
getState:function(){return ctx?ctx.state:(unavailable|| !ACtor()?'unavailable':'uncreated');},
getContext:function(){return ctx;},






setVoiceLimit:function(n){
n=Math.round(+n||0);
MAX_VOICES=n>0?Math.max(6,Math.min(MAX_VOICES_DEFAULT,n)):MAX_VOICES_DEFAULT;
return MAX_VOICES;
},
stats:function(){
if(ctx)prune(ctx.currentTime);
return{state:ctx?ctx.state:'none',voices:voices.length,maxVoices:MAX_VOICES,ambience:ambWanted!==null?ambLevel:null,
muted:muted,volume:volume,crowdVolume:crowdVol,speaker:speaker,crowd:crowdProgress(),
bedLoops:amb?(amb.loops[0]?1:0)+(amb.loops[1]?1:0):0,
scene:sceneOn,venueBed: !!venue.bed,venueLife:venue.timer!==null,rain:weather.rain||0,music: !!music.src,

crowdNew: !!namb,newBeds:namb?Object.keys(namb.beds).filter(function(k){return namb.beds[k]&&namb.beds[k]!=='loading';}):[],
ambKind:ambKind||'ground',rainRec: !!weather.rec,
reduction:comp&&typeof comp.reduction==='number'?comp.reduction:0,
limiting:limiter&&typeof limiter.reduction==='number'?limiter.reduction:0,

errors:health.errors,drops:health.drops,steals:health.steals,refused:health.refused,ctxFails:health.ctxFails,
live:voices.filter(function(v){return!v.dead;}).map(function(v){return v.name;})};
},




health:function(){
return{errors:health.errors,ctxFails:health.ctxFails,resumeFails:health.resumeFails,drops:health.drops,steals:health.steals,
refused:health.refused,fileFails:health.fileFails,lastError:health.lastError,retryInMs:Math.max(0,Math.round(retryAt-nowMs())),
unavailable:unavailable};
},


warm:warmUp,

warmState:function(){
var c=ctx||warm.ctx,rate=c?c.sampleRate:WARM_RATE_GUESS,n=0;
for(var i=0;i<BANK_PARTS.length;i++)if(bankHas(rate,BANK_PARTS[i]))n++;
return{started:warm.started,context: !!warm.ctx,contextState:warm.ctx?warm.ctx.state:null,graph: !!warm.graph,rate:rate,
bank:n,bankParts:BANK_PARTS.length,made:bankMade,done:warm.done,failed:warm.failed};
},





gainTables:function(){
var beds={},fsg={},k;
for(k in BEDS)if(BEDS.hasOwnProperty(k))beds[k]={file:BEDS[k].file,loop:BEDS[k].loop.slice(),lufs:BEDS[k].lufs};
for(k in FILE_SOUNDS){
if(!FILE_SOUNDS.hasOwnProperty(k)|| !FILE_SOUNDS[k].files)continue;
fsg[k]=FILE_SOUNDS[k].files.map(function(f){return[f[0],f[1]];});
}
var cut={};
for(k in CROWD_CUT)if(CROWD_CUT.hasOwnProperty(k))cut[k]=CROWD_CUT[k];
return{CROWD_LUFS:CROWD_LUFS,CROWD_CUT:cut,BEDS:beds,FILE_SOUNDS:fsg,
MUSIC_FILE:{file:MUSIC_FILE.file,loopStart:MUSIC_FILE.loopStart,loopEnd:MUSIC_FILE.loopEnd,TRIM:MUSIC_FILE.TRIM},
LOUD:{liftDb:LOUD.liftDb,ceilDb:LOUD.ceilDb,bedDb:LOUD.bedDb,musicDefault:LOUD.musicDefault,cheerTopDb:cheerTrimDb(1)}};
},

decodeState:function(){return{atOnce:DECODE_AT_ONCE,busy:decodeBusy,queued:decodeQ.length};},
setSpeaker:setSpeaker,
getSpeaker:function(){return speaker;},
setRoute:setRoute,
getRoute:function(){return route;},
routeVoicing:routeVoicing,
lagRoute:lagRoute,
setOtherMusic:setOtherMusic,
otherMusic:function(){return music.other;},


loudness:function(){
return{liftDb:LOUD.liftDb,ceilDb:LOUD.ceilDb,limiter:JSON.parse(JSON.stringify(LOUD.limiter)),bedDb:LOUD.bedDb,
musicDefault:LOUD.musicDefault,makeup:limiterMakeup(),clip:{knee:CLIP.knee,ceil:CLIP.ceil},cheerTrimDb:cheerTrimDb};
},
chainInfo:chainInfo,
tapOutput:tapOutput,
render:render,
renderOffline:renderOffline,
analyze:analyze,
crowdScene:crowdScene,


primeVoices:function(g){if(g==='f')wantHer();return herVoices;},
duck:duck,
setFocus:setFocus,
isFocus:function(){return focusOn;},


setVenue:setVenue,

setAcoustics:function(o){if(o&&isFinite(o.echo))ACOUSTIC.echo=clamp(+o.echo,0,1);return{echo:ACOUSTIC.echo};},

setRain:setRain,


matchTension:matchTension,

setTension:setTension,
tensionState:function(){return{tension:MOMENT.tension,hush: !!(ctx&&ctx.currentTime<MOMENT.hushUntil)};},

runUp:runUp,

react:react,

music:setMusic,
musicScore:musicScore,
setMusicVolume:setMusicVolume,
getMusicVolume:function(){return music.level;},

setMusicQuality:function(q){if(!music.buf&& !music.rendering)music.quality=q==='low'?'low':'high';return music.quality;},
musicState:function(){
var nb=musicNewBuf();
return{want:music.want,level:music.level,quality:music.quality,ready: !!music.buf,rendering:music.rendering,failed:music.failed,
playing: !!music.src,seconds:music.buf?Math.round(music.buf.duration*100)/100:null,
channels:music.buf?music.buf.numberOfChannels:null,rate:music.buf?music.buf.sampleRate:null,

style:styleOf('music'),playingNew: !!(music.src&&music.srcNew),newReady: !!nb,newFailed:musicNew.failed,
newRate:nb?nb.sampleRate:null,newSeconds:nb?Math.round(nb.duration*100)/100:null};
},

crowdReady:function(id){return!!(ctx&&crowdReady(ctx,id));},

setPlayHook:function(fn){playHook=typeof fn==='function'?fn:null;return!!playHook;},
venueState:function(){return{id:venue.id,life: !!venue.life,bed:venue.bed?venue.bed.kind:null,echo:ACOUSTIC.echo,rain:weather.rain,crowd:CROWD.size,
time:venue.time,events:venue.life?venue.life.events.map(function(e){return e[0];}):[]};},

crowdSize:function(size){if(typeof size==='number'&&isFinite(size))CROWD.size=clamp(size,0,1);return CROWD.size;},
SILENT_NOTE:SILENT_NOTE,


watchdog:function(){return{stalls:dog.stalls,rebuilds:dog.rebuilds,stalled:dog.stalled};},
setCommentaryVolume:function(v){
var n=clamp(num(v,0.9),0,1);
TC.Audio._commVol=n;
try{
if(TC.Audio._commGain&&ctx)TC.Audio._commGain.gain.setTargetAtTime(n*1.1,ctx.currentTime,0.03);
}catch(e){}
return n;
},
commentaryState:function(){
return{
hasCtx:!!ctx,
ctxState:ctx?ctx.state:'none',
hasBus:!!commentaryBus,
busGain:commentaryBus?commentaryBus.gain.value:null,
muted:muted,
playing:!!TC.Audio._commSrc,
cached:TC.Audio._commCache?Object.keys(TC.Audio._commCache).length:0,
token:TC.Audio._commToken||0,
lastUrl:TC.Audio._commLastUrl||'',
lastErr:TC.Audio._commLastErr||''
};
},
stopCommentary:function(){
try{
TC.Audio._commToken=(TC.Audio._commToken||0)+1;
if(TC.Audio._commSrc){
try{TC.Audio._commSrc.onended=null;TC.Audio._commSrc.stop();}catch(eS){}
TC.Audio._commSrc=null;
}
TC.Audio._commGain=null;
}catch(e){}
return true;
},
playCommentary:function(url,opts){
if(muted|| !url)return false;
var o=opts||{};
if(!ctx|| !commentaryBus){
try{ensureContext(true);}catch(eCtx){}
}
if(!ctx|| !commentaryBus)return false;
try{if(ctx.state!=='running')requestResume();}catch(eRes){}
var vol=clamp(typeof o.volume==='number'?o.volume:(typeof TC.Audio._commVol==='number'?TC.Audio._commVol:0.9),0,1);
TC.Audio._commVol=vol;
TC.Audio._commLastUrl=url;
var cache=TC.Audio._commCache||(TC.Audio._commCache={});
var token=(TC.Audio._commToken=(TC.Audio._commToken||0)+1);
function fail(why){
TC.Audio._commLastErr=String(why||'decode').slice(0,80);
if(token===TC.Audio._commToken){
if(typeof o.onFail==='function')try{o.onFail(why);}catch(eF){}
else if(typeof o.onEnd==='function')try{o.onEnd();}catch(eE){}
}
}
function startBuf(buf){
if(!buf|| !ctx|| !commentaryBus||token!==TC.Audio._commToken||muted)return;
try{
if(ctx.state!=='running')requestResume();
if(TC.Audio._commSrc){
try{TC.Audio._commSrc.onended=null;TC.Audio._commSrc.stop();}catch(eS){}
TC.Audio._commSrc=null;
TC.Audio._commGain=null;
}
var s=ctx.createBufferSource();
s.buffer=buf;
var gn=mkGain(ctx,Math.min(1.25,vol*1.1));
s.connect(gn);gn.connect(commentaryBus);
var dur=Math.max(0.4,Math.min(9,buf.duration||2.5));
var t=ctx.currentTime;
if(ambBus&&ambBus.gain)duckParam(ambBus.gain,t,[0.52,dur,0.65],liveDuck);
if(crowdBus&&crowdBus.gain){
try{
var cg=crowdBus.gain,cBase=crowdGain(crowdVol);
var cDuck=Math.min(cBase,Math.max(0.18,cBase*0.52));
cg.cancelScheduledValues(t);
cg.setValueAtTime(cg.value,t);
cg.linearRampToValueAtTime(cDuck,t+0.05);
cg.setValueAtTime(cDuck,t+dur);
cg.setTargetAtTime(cBase,t+dur,0.22);
}catch(eD){}
}
if(musicBus&&musicBus.gain&&musicBus.gain.value>0.05){
try{
var mg=musicBus.gain,mBase=mg.value;
var mDuck=Math.min(mBase,0.25);
mg.cancelScheduledValues(t);
mg.setValueAtTime(mBase,t);
mg.linearRampToValueAtTime(mDuck,t+0.06);
mg.setValueAtTime(mDuck,t+dur);
mg.setTargetAtTime(mBase,t+dur,0.28);
}catch(eM){}
}
s.onended=function(){
if(TC.Audio._commSrc===s){TC.Audio._commSrc=null;TC.Audio._commGain=null;}
if(typeof o.onEnd==='function')try{o.onEnd();}catch(eE){}
};
TC.Audio._commSrc=s;
TC.Audio._commGain=gn;
TC.Audio._commLastErr='';
if(typeof o.onDuration==='function')try{o.onDuration(dur);}catch(eDur){}
s.start(t);
}catch(ePlay){fail(ePlay&&ePlay.message||'start');}
}
function decodeWithFallback(ab){
var copy1=null,copy2=null;
try{copy1=ab.slice(0);}catch(e1){copy1=ab;}
try{copy2=ab.slice(0);}catch(e2){copy2=null;}
decodeBytes(copy1,ctx.sampleRate,function(buf){
if(buf){cache[url]=buf;startBuf(buf);return;}
if(!copy2|| !ctx|| !ctx.decodeAudioData){fail('decode_null');return;}
var settled=false;
var done=function(b2){
if(settled)return;settled=true;
if(b2){cache[url]=b2;startBuf(b2);}
else fail('decode_fallback_null');
};
try{
var pr=ctx.decodeAudioData(copy2,done,function(){done(null);});
if(pr&&typeof pr.then==='function')pr.then(done,function(){done(null);});
}catch(eD2){done(null);}
});
}
try{
if(cache[url]){startBuf(cache[url]);return true;}
fetchBytes(url,function(ab){
if(!ab){fail('fetch_empty');return;}
if(!ctx|| !commentaryBus){fail('no_ctx');return;}
decodeWithFallback(ab);
});
return true;
}catch(e){fail(e&&e.message||'exception');return false;}
},
iosState:function(){
var s=sessionApi(),el=silent.el,type=null;
try{type=s?s.type:null;}catch(e){type=null;}
return{ios:isIOS(),sessionApi: !!s,sessionType:type,sessionPending:sessionPending,silentElement: !!el,
silentPlaying: !!(el&& !el.paused),context:ctx?ctx.state:'none',muted:muted,fadingIn:needFade};
}
};
})(typeof window!=='undefined'?window:globalThis);
