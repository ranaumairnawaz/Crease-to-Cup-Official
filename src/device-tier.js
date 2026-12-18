




































































(function(TC){
'use strict';

var TIERS=['low','mid','high'];
var LEVELS=['potato','low','mid','high'];
var STORE_KEY='tonk.device.v1';


var MODELS=[
{re: /\bSM-A055[A-Z0-9]*\b/i,name:'Samsung Galaxy A05',level:'low'},


{re: /\bSM-T22[057][A-Z0-9]*\b/i,name:'Samsung Galaxy Tab A7 Lite',level:'potato',medium:true}
];
function matchModel(ua){
ua=String(ua||'');
for(var i=0;i<MODELS.length;i++)if(MODELS[i].re.test(ua))return MODELS[i];
return null;
}



var PROFILES={
potato:{
tier:'potato',
pixelRatioStart:1.0,
pixelRatioMin:0.8,
ladder:[1.0,0.9,0.8],
deep:[0.7,0.6],
pixelBudget:0.32e6,
shadows:false,shadowMapSize:0,
materialMode:'lambert',
crowdDensity:0,
propDensity:0.25,
fxScale:0.3,
glow:false,
clouds:false,
textureScale:0.5,
fpsCap:60,
fpsFloor:30,
antialias:true,
audioVoices:10,
charRate:3,
lodBias:0.6,
fullDetail:2,
ballHalo:false
},
low:{
tier:'low',
pixelRatioStart:1.5,
pixelRatioMin:1.0,
ladder:[1.5,1.35,1.2,1.0],
deep:[0.85,0.7,0.6],
pixelBudget:0.7e6,
shadows:false,
shadowMapSize:0,
materialMode:'lambert',
crowdDensity:0.22,
propDensity:0.5,
fxScale:0.5,
glow:false,
clouds:true,
textureScale:0.5,
fpsCap:60,
fpsFloor:0,
antialias:true,
audioVoices:14,
charRate:2,
lodBias:0.7,
fullDetail:2
},
mid:{
tier:'mid',
pixelRatioStart:1.75,pixelRatioMin:1.25,ladder:null,pixelBudget:1.4e6,
shadows:true,shadowMapSize:512,materialMode:'standard',
crowdDensity:0.6,propDensity:0.8,fxScale:0.75,glow:true,clouds:true,textureScale:1,fpsCap:60,fpsFloor:0,
antialias:true,audioVoices:20,charRate:1,lodBias:1,fullDetail:0
},
high:{
tier:'high',
pixelRatioStart:2,pixelRatioMin:1.25,ladder:null,pixelBudget:0,
shadows:true,shadowMapSize:1024,materialMode:'standard',
crowdDensity:1,propDensity:1,fxScale:1,glow:true,clouds:true,textureScale:1,fpsCap:60,fpsFloor:0,
antialias:true,audioVoices:24,charRate:1,lodBias:1,fullDetail:0
}
};










var MEDIUM={
look:'medium',
grade:true,
textureScale:1,
sheen:true,
crowdDensity:0.5,
glow:true




};
var MEDIUM_KEY='tonk.device.medium.v1';
var BIG_SIDE=600;



























var THERMAL={
apple:{pxBudget:2.5e6,maxFps:60,titleFps:30,menuFps:30,betweenFps:30,idleAfterMs:1500,calmCamera:0.5,
calmHoldMs:400,loopRestMs:20000,powerPreference:'default'},
other:{pxBudget:3.2e6,maxFps:0,titleFps:0,menuFps:0,betweenFps:0,idleAfterMs:1500,calmCamera:0.5,
calmHoldMs:400,loopRestMs:20000,powerPreference:'high-performance'}
};
var THERMAL_CACHE=null;

function isApple(gpu){
var nav=window.navigator||{},ua=String(nav.userAgent||'');
if(/iPhone|iPad|iPod/.test(ua))return true;
if(/Macintosh/.test(ua)&&num(nav.maxTouchPoints)>1)return true;
return/^apple\b/i.test(String(gpu||''));
}

function thermal(){
if(THERMAL_CACHE)return copy(THERMAL_CACHE);
var q=param('thermal'),set;
if(q==='apple'||q==='other')set=q;
else{
var gpu='';
try{gpu=CACHE?CACHE.gpu:'';}catch(e){gpu='';}
set=isApple(gpu)?'apple':'other';
}
var t=copy(THERMAL[set]);
t.set=set;



if(set==='other'&&CACHE&&(CACHE.level==='low'||CACHE.level==='potato')){t.titleFps=30;t.menuFps=30;}
if(CACHE||q)THERMAL_CACHE=t;
return copy(t);
}










function osThermal(status){
var s=typeof status==='number'&&isFinite(status)?Math.round(status): -1;
if(s>6)s=6;
return{status:s,holdUp:s>=1,stepDown:s>=2?1:0,calmFps:s>=2?30:0,fpsCap:s>=3?30:0};
}













var HEADROOM={hot:0.60,hotter:0.70,cool:0.50,coolMs:120000,need:2};
function headroomStep(st,h,now){
if(!st)st={step:0,n1:0,n2:0,coolAt:0,last:NaN};
h=typeof h==='number'?h:(h===null||h===undefined||h===''?NaN:Number(h));
now=num(now);
if(!isFinite(h)||h<0)return st;
st.last=h;
st.n1=h>=HEADROOM.hot?st.n1+1:0;
st.n2=h>=HEADROOM.hotter?st.n2+1:0;
var want=st.n2>=HEADROOM.need?2:st.n1>=HEADROOM.need?1:0;
if(want>st.step){st.step=want;st.coolAt=0;return st;}
if(st.step>0&&h<HEADROOM.cool){
if(!st.coolAt)st.coolAt=now||1;
else if(now-st.coolAt>=HEADROOM.coolMs){st.step--;st.coolAt=st.step?now||1:0;}
}else st.coolAt=0;
return st;
}

function heatKnobs(osK,step){
var k=copy(osK||osThermal(-1));
step=num(step);
k.headroomStep=step>=2?2:step>=1?1:0;
if(step>=1){k.holdUp=true;if(!(k.calmFps>0))k.calmFps=30;}
if(step>=2&& !(k.stepDown>=1))k.stepDown=1;
return k;
}







var SEVERE_K=2/3;
function slowRungs(fps,medFps,slowFps){
fps=num(fps);medFps=num(medFps);slowFps=num(slowFps);
if(!(fps>0)|| !(slowFps>0)||fps>=slowFps)return 0;
var typ=medFps>0?medFps:fps;
return fps<slowFps*SEVERE_K&&typ<slowFps*SEVERE_K?2:1;
}





















var CHOKE={gapMs:250,winMs:3000,need:3,busyMs:1500,maxGapMs:5000,upBackoff:4,settleMs:3000};
function chokeRungs(hitches,now,level,levels){
now=num(now);level=Math.max(0,Math.round(num(level)));levels=Math.max(1,Math.round(num(levels)));
if(!hitches|| !hitches.length)return 0;
var n=0,busy=0;
for(var i=0;i<hitches.length;i++){
var h=hitches[i],t=h?num(h.t):0,ms=h?num(h.ms):0;
if(!(ms>CHOKE.gapMs)||ms>CHOKE.maxGapMs||t>now||now-t>CHOKE.winMs)continue;
n++;busy+=ms;
}
if(n<CHOKE.need||busy<CHOKE.busyMs)return 0;
return level<levels-1?levels-1-level: -1;
}

















var DEEP={stayWindows:2,hitchNeed:2};
function deepRungs(list,floor){
var out=[];
floor=num(floor);
if(!list|| !(floor>0))return out;
for(var i=0;i<list.length;i++){var r=num(list[i]);if(r>0&&r<floor-0.04&&(!out.length||r<out[out.length-1]-0.01))out.push(r);}
return out;
}








function hitchSlow(fps,medFps,hitches,now,slowFps,winMs){
fps=num(fps);medFps=num(medFps);now=num(now);slowFps=num(slowFps);winMs=num(winMs)||CHOKE.winMs;
if(!hitches|| !hitches.length|| !(slowFps>0)||fps<0||medFps<0)return 0;
var n=0;
for(var i=0;i<hitches.length;i++){
var h=hitches[i],t=h?num(h.t):0,ms=h?num(h.ms):0;
if(ms>CHOKE.gapMs&&ms<=CHOKE.maxGapMs&&t<=now&&now-t<=winMs)n++;
}
if(n<DEEP.hitchNeed)return 0;
return fps<slowFps*SEVERE_K&&medFps<slowFps*SEVERE_K?2:0;
}

var CACHE=null;




var BIG_FLOOR_PX={low:0.5e6,potato:0.32e6};

function num(v){v=Number(v);return isFinite(v)?v:0;}
function copy(o){
var r={};
for(var k in o)if(Object.prototype.hasOwnProperty.call(o,k))r[k]=Array.isArray(o[k])?o[k].slice():o[k];
return r;
}
function param(name){
var P=TC.Params||{};
var v=P[name];
return typeof v==='string'?v.toLowerCase():'';
}
function storeGet(){
try{var s=window.localStorage.getItem(STORE_KEY);return s?JSON.parse(s):null;}catch(e){return null;}
}
function storeSet(v){
try{
if(v)window.localStorage.setItem(STORE_KEY,JSON.stringify(v));
else window.localStorage.removeItem(STORE_KEY);
}catch(e){}
}
function mediumGet(){
try{var s=window.localStorage.getItem(MEDIUM_KEY);return s?JSON.parse(s):null;}catch(e){return null;}
}
function mediumSet(v){
try{
if(v)window.localStorage.setItem(MEDIUM_KEY,JSON.stringify(v));
else window.localStorage.removeItem(MEDIUM_KEY);
}catch(e){}
}
function rank(level){return LEVELS.indexOf(level);}
function tierOf(level){return level==='potato'?'low':level;}



function rendererString(gl){
var own=null,s='';
try{
if(!gl){
var cv=document.createElement('canvas');
cv.width=cv.height=1;
var attrs={antialias:false,depth:false,stencil:false,alpha:false,powerPreference:'high-performance'};
own=gl=cv.getContext('webgl',attrs)||cv.getContext('experimental-webgl',attrs);
}
if(!gl)return'';
try{s=String(gl.getParameter(gl.RENDERER)||'');}catch(e){s='';}
if(!s|| /^(webkit webgl|mozilla|webgl)$/i.test(s.trim())){
var ext=gl.getExtension('WEBGL_debug_renderer_info');
if(ext)s=String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)||s);
}
}catch(e){
s=s||'';
}finally{
if(own){try{var lose=own.getExtension('WEBGL_lose_context');if(lose)lose.loseContext();}catch(e2){}}
}
return s;
}


function classifyGpu(str){
var s=String(str||'').toLowerCase();
if(!s)return null;
if(/swiftshader|llvmpipe|softpipe|software rasterizer|microsoft basic render/.test(s))return'potato';
var m,n,cores;

if((m= /immortalis/.exec(s)))return'high';
if((m= /mali[\s-]*(g|t)?\s*(\d{2,3})(?:[^\d]{0,6}?(?:mc|mp)\s*(\d+))?/.exec(s))){
var fam=m[1]||'',model= +m[2];
cores=m[3]? +m[3]:0;
if(!fam)return'potato';
if(fam==='t')return model>=800&&cores>=4?'low':'potato';
if(model===31)return'potato';
if(model===51||model===52)return cores===1?'potato':'low';
if(model===71||model===72)return cores>=8?'mid':'low';
if(model===57)return cores===1?'potato':cores>=4?'mid':'low';
if(model===68)return cores===1?'potato':cores&&cores<4?'low':'mid';
if(model===76||model===77||model===78)return cores&&cores<7?'mid':'high';
if(model>=100)return cores&&cores<7?'mid':'high';
return'mid';
}

if((m= /adreno[^\d]{0,8}(\d{3})/.exec(s))){
n= +m[1];
if(n<510)return'potato';
if(n<618)return'low';
if(n<660)return'mid';
if(n<700)return'high';
if(n<710)return'low';
if(n<730)return'mid';
return'high';
}

if(/powervr|img\s|imagination/.test(s)){
if(/\bge\s?\d{4}|rogue ge|sgx/.test(s))return'potato';
return'mid';
}
if((m= /xclipse\s*(\d{3})/.exec(s)))return+m[1]<900?'mid':'high';
if(/apple (gpu|m\d)/.test(s))return'high';
return null;
}

function isMobileUA(){
var nav=window.navigator||{};
var ua=String(nav.userAgent||'');
if(/Android|iPhone|iPad|iPod|Mobile|Silk|Kindle|Opera Mini|IEMobile/i.test(ua))return true;

return/Macintosh/.test(ua)&&num(nav.maxTouchPoints)>1;
}

function detect(gl){
if(CACHE&&(!gl||CACHE.gpu))return CACHE;
var nav=window.navigator||{};
var mobile=isMobileUA();
var mem=num(nav.deviceMemory),cores=num(nav.hardwareConcurrency);
var dpr=num(window.devicePixelRatio)||1;
var scr=window.screen||{};
var screenMP=Math.round(num(scr.width)*num(scr.height)*dpr*dpr/1e4)/100;
var gpu=rendererString(gl);
var reasons=[],level='high',forced=false,gpuLevel=classifyGpu(gpu),model=matchModel(nav.userAgent);
var q=param('tier');
if(rank(q)>=0){
level=q;forced=true;
reasons.push('?tier='+q);
}else if(!mobile){
reasons.push('desktop');
}else if(model){
level=model.level;
reasons.push('model '+model.name+' (pinned '+model.level+')'+(gpuLevel?', gpu '+gpuLevel+': '+gpu.replace(/\s+/g,' ').slice(0,60):''));
}else{
var g=gpuLevel;
if(g){
level=g;
reasons.push('gpu '+g+': '+gpu.replace(/\s+/g,' ').slice(0,80));
}else{
reasons.push(gpu?'gpu not in the table: '+gpu.slice(0,60):'gpu hidden');
if((cores>0&&cores<=4)||(mem>0&&mem<=2)){level='mid';reasons.push('unknown gpu, '+cores+' cores / '+(mem||'?')+' GB');}
}


if(mem>0&&mem<=3&&level!=='potato'){level='potato';reasons.push('deviceMemory '+mem+' GB');}

var saved=g?null:storeGet();
if(saved&&saved.gpu===gpu&&rank(saved.level)>=0&&rank(saved.level)<rank(level)){
level=saved.level;
reasons.push('measured: '+saved.level+(saved.why?' ('+saved.why+')':''));
}
}


var medium=false,mq=param('medium');
var bigLow=model? !!model.medium:mq==='1'||((level==='low'||level==='potato')&&Math.min(num(scr.width),num(scr.height))>=BIG_SIDE);
if(mobile&& !forced&&bigLow&&mq!=='0'&& !(mem>0&&mem<=1)&& !/swiftshader|llvmpipe|softpipe|software rasterizer/i.test(gpu)){
var no=mediumGet();
if(no&&no.gpu===gpu)reasons.push('medium measured slow'+(no.why?' ('+no.why+')':''));
else{medium=true;reasons.push('low-end tablet: auto medium');}
}
CACHE={tier:tierOf(level),level:level,gpu:gpu,gpuLevel:gpuLevel,model:model?model.name:null,
reasons:reasons,mobile:mobile,memoryGB:mem||null,cores:cores||null,screenMP:screenMP,
forced:forced,pinned: !!model&& !forced,medium:medium};
return CACHE;
}


function profile(level,view){
var base=PROFILES[level]||PROFILES.high;
var p=copy(base);
var bigSteps=null;
if(base.pixelBudget>0){
var w=view&&view.width?num(view.width):num(window.innerWidth);
var h=view&&view.height?num(view.height):num(window.innerHeight);
if(w>0&&h>0){
var r=Math.sqrt(base.pixelBudget/(w*h));
r=Math.floor(r*20)/20;
var fp=BIG_FLOOR_PX[level];
if(fp&&base.ladder&&Math.min(w,h)>=600&&r<base.pixelRatioMin){

var fl=Math.max(0.5,Math.ceil(Math.sqrt(fp/(w*h))*20)/20);
p.pixelRatioStart=Math.max(fl,r);
p.pixelRatioMin=fl;
bigSteps=[];
for(var x=Math.round((p.pixelRatioStart-0.1)*20)/20;x>fl+0.001;x=Math.round((x-0.1)*20)/20)bigSteps.push(x);
bigSteps.push(fl);
}else{
p.pixelRatioStart=Math.max(base.pixelRatioMin,Math.min(base.pixelRatioStart,r));
}
}
}
var cap=Math.max(1,num(window.devicePixelRatio)||1);
if(p.pixelRatioStart>cap)p.pixelRatioStart=cap;
if(p.pixelRatioMin>p.pixelRatioStart)p.pixelRatioMin=p.pixelRatioStart;
if(base.ladder){

var lad=[p.pixelRatioStart],steps=bigSteps||base.ladder;
for(var i=0;i<steps.length;i++){
var y=steps[i];
if(y<p.pixelRatioStart-0.01&&y>=p.pixelRatioMin-0.01)lad.push(y);
}
p.ladder=lad;

p.deep=deepRungs(base.deep,p.pixelRatioMin);
}
return p;
}


function mediumProfile(view){
var p=profile('low',view);

var off=','+String((TC.Params||{}).mediumOff||'')+',';
for(var k in MEDIUM){
if(!Object.prototype.hasOwnProperty.call(MEDIUM,k))continue;
if(k!=='look'&&off.indexOf(','+k+',')>=0){if(PROFILES.low[k]===undefined)p[k]=false;continue;}
p[k]=MEDIUM[k];
}
return p;
}

function forQuality(setting,view){
var s=String(setting||'auto').toLowerCase();
if(s==='medium')return{tier:'low',profile:mediumProfile(view)};
if(s==='auto'&&detect().medium){


var mp=mediumProfile(view),base=detect().level;
if(PROFILES[base]){mp.audioVoices=PROFILES[base].audioVoices;mp.baseLevel=base;}
return{tier:'low',profile:mp};
}
var level=s==='battery'?'low':rank(s)>=0?s:detect().level;
var p=profile(level,view);
if(s==='battery'){p.fpsCap=30;p.fpsFloor=30;p.battery=true;}
return{tier:tierOf(level),profile:p};
}


function dropMedium(why){
var d=detect();
if(!d.medium)return false;
d.medium=false;
d.reasons.push('medium dropped'+(why?': '+why:''));
mediumSet({gpu:d.gpu,why:why?String(why).slice(0,80):'',at:Date.now()});
return true;
}



function fpsCap(setting){
var s=String(setting||'auto').toLowerCase();
if(s==='battery')return 30;
var level=s==='medium'?'low':rank(s)>=0?s:detect().medium?'low':detect().level;
return(PROFILES[level]||PROFILES.high).fpsCap===30?30:60;
}






function canDemote(){
var d=detect();
return!!d.mobile&& !d.forced&& !d.pinned&& !d.gpuLevel;
}
function demote(level,why){
var d=detect();
if(!canDemote()||rank(level)<0||rank(level)>=rank(d.level))return false;
d.level=level;
d.tier=tierOf(level);
d.reasons.push('demoted to '+level+(why?': '+why:''));
storeSet({level:level,gpu:d.gpu,why:why?String(why).slice(0,80):'',at:Date.now()});
return true;
}

function isLowEnd(x){
var t=x&&typeof x==='object'?x.tier:x;
return t==='low'||t==='potato';
}


function applyClass(level){
try{
var cl=document.documentElement.classList;
for(var i=0;i<LEVELS.length;i++)if(LEVELS[i]!==level)cl.remove('tier-'+LEVELS[i]);
if(rank(level)>=0)cl.add('tier-'+level);
if(isLowEnd(level))cl.add('tier-lowend');else cl.remove('tier-lowend');
}catch(e){}
}

TC.Device={
TIERS:TIERS.slice(),
LEVELS:LEVELS.slice(),
PROFILES:PROFILES,
detect:detect,
profile:profile,
forQuality:forQuality,
fpsCap:fpsCap,
MEDIUM:MEDIUM,
dropMedium:dropMedium,
classifyGpu:classifyGpu,
demote:demote,
canDemote:canDemote,
matchModel:matchModel,
MODELS:MODELS,
isLowEnd:isLowEnd,
applyClass:applyClass,
THERMAL:THERMAL,
thermal:thermal,
osThermal:osThermal,
HEADROOM:HEADROOM,
headroomStep:headroomStep,
heatKnobs:heatKnobs,
slowRungs:slowRungs,
CHOKE:CHOKE,
chokeRungs:chokeRungs,
DEEP:DEEP,deepRungs:deepRungs,hitchSlow:hitchSlow,
isApple:isApple,

_reset:function(forget){CACHE=null;THERMAL_CACHE=null;if(forget){storeSet(null);mediumSet(null);}}
};
})(window.TC=window.TC||{});
