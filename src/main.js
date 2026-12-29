























































(function(TC){
'use strict';
var Params=TC.Params||{};
var DEBUG= !!TC.DEBUG;
var errors=[];
var errEl=null,dbgEl=null;


function css(el,o){for(var k in o)if(Object.prototype.hasOwnProperty.call(o,k))el.style[k]=o[k];return el;}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}


function showFatal(title,body,detail){
try{
var app=document.getElementById('app')||document.body;
var box=document.createElement('div');
box.setAttribute('role','alert');
css(box,{
position:'fixed',left:'0',top:'0',right:'0',bottom:'0',zIndex:'100',display:'flex',flexDirection:'column',
alignItems:'center',justifyContent:'center',textAlign:'center',padding:'24px',boxSizing:'border-box',
background:'radial-gradient(circle at 50% 35%, #1E3563 0%, #0B1733 70%)',color:'#F4ECD8',
fontFamily:'"Barlow", "Arial Narrow", Arial, sans-serif'
});
box.innerHTML=
'<div style="font-family:\'Lilita One\',\'Arial Black\',Impact,sans-serif;font-size:clamp(44px,14vw,72px);line-height:.9;color:#C8F03C;'+
'text-shadow:0 4px 0 #0E1210,3px 0 0 #0E1210,-3px 0 0 #0E1210,0 -3px 0 #0E1210">MATCHDAY CRICKET</div>'+
'<div style="margin:10px 0 22px;font-family:\'Lilita One\',\'Arial Black\',Impact,sans-serif;font-size:20px;background:#B81E2A;'+
'padding:4px 14px;border:2px solid #0E1210;transform:skewX(-12deg)">CRICKET</div>'+
'<h1 style="margin:0 0 10px;font-size:22px;font-weight:700;max-width:26em">'+esc(title)+'</h1>'+
'<p style="margin:0;max-width:30em;font-size:16px;line-height:1.4;color:#CFC6B0">'+esc(body)+'</p>'+
(detail?'<pre style="margin-top:18px;max-width:90vw;white-space:pre-wrap;font-size:12px;color:#F5A524">'+esc(detail)+'</pre>':'')+
'<button type="button" style="margin-top:24px;min-height:48px;padding:0 28px;border-radius:12px;border:3px solid #0E1210;'+
'background:#C8F03C;color:#0E1210;font:800 18px \'Barlow Condensed\',\'Arial Narrow\',Arial,sans-serif;letter-spacing:.08em;'+
'box-shadow:0 4px 0 #0E1210">TRY AGAIN</button>';
box.querySelector('button').addEventListener('click',function(){flushThen(function(){location.reload();});});
app.appendChild(box);
var ui=document.getElementById('ui-root');
if(ui)ui.style.display='none';
}catch(e){}
}


function pushError(msg){
msg=String(msg||'Unknown error').slice(0,400);
if(errors.length>40)errors.shift();
errors.push(msg);
try{if(TC.ErrorLog)TC.ErrorLog.add(msg,'page');}catch(e){}
if(TC.Game&&TC.Game.noteError){try{TC.Game.noteError(msg);}catch(e){}}
if(DEBUG)renderErrors();
}
function renderErrors(){
if(!document.body)return;
if(!errEl){
errEl=css(document.createElement('div'),{
position:'fixed',left:'6px',right:'6px',bottom:'6px',zIndex:'99',maxHeight:'38vh',overflow:'auto',
background:'rgba(122,16,24,0.94)',color:'#FFF',font:'12px/1.35 monospace',padding:'8px 10px',
borderRadius:'8px',border:'2px solid #0E1210',pointerEvents:'auto',whiteSpace:'pre-wrap'
});
errEl.addEventListener('click',function(){errEl.style.display='none';});
document.body.appendChild(errEl);
}
errEl.style.display='block';
errEl.textContent='ERRORS ('+errors.length+') \u2014 tap to hide\n'+errors.slice(-8).join('\n');
}
window.addEventListener('error',function(ev){
var where=ev&&ev.filename?' @ '+String(ev.filename).split('/').pop()+':'+ev.lineno:'';
pushError((ev&&ev.message?ev.message:'Script error')+where);
});
window.addEventListener('unhandledrejection',function(ev){
var r=ev&&ev.reason;
pushError('Unhandled promise: '+(r&&r.message?r.message:String(r)));
});


function registerServiceWorker(){
try{
var nav=window.navigator;
if(!nav.serviceWorker|| !/^https?:$/.test(window.location.protocol))return;
var isNative= !!(TC.Native&&TC.Native.available);
var isDevHost= /^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname);
if(isNative||TC.Params.nosw!==undefined||(isDevHost&&TC.Params.sw===undefined)){
if(nav.serviceWorker.getRegistrations){
nav.serviceWorker.getRegistrations().then(function(regs){regs.forEach(function(r){r.unregister();});}).catch(function(){});
}
return;
}
var go=function(){
nav.serviceWorker.register('sw.js').then(function(reg){TC.log('service worker registered',reg.scope);})
.catch(function(e){TC.log('service worker registration failed',e);});
};
if(document.readyState==='complete')go();else window.addEventListener('load',go);
}catch(e){}
}


function webglAvailable(){
try{
var c=document.createElement('canvas');
var gl=c.getContext('webgl')||c.getContext('experimental-webgl');
if(!gl)return false;
try{if(TC.Device)TC.Device.detect(gl);}catch(e){}
var lose=gl.getExtension('WEBGL_lose_context');
if(lose)lose.loseContext();
return true;
}catch(e){return false;}
}


var renderer,scene,camera,stage,quality,qualityId;
var DEVICE={profile:null};
var PR_CAP=2;
var pixelRatio=1;
var running=false;
var forceRender=false;
function capRatio(r){return Math.max(0.5,Math.min(PR_CAP,r||1));}

function viewportSize(){
var vv=window.visualViewport;
var w=Math.round((stage&&stage.clientWidth)||(vv&&vv.width)||window.innerWidth||412);
var h=Math.round((stage&&stage.clientHeight)||(vv&&vv.height)||window.innerHeight||915);
return{w:Math.max(1,w),h:Math.max(1,h)};
}
var lastW=0,lastH=0;
function resize(force){
if(!renderer)return;
var s=viewportSize();
if(!force&&s.w===lastW&&s.h===lastH)return;
lastW=s.w;lastH=s.h;
forceRender=true;
COVER.stale=true;

if(GOV.ladder.length>0&&GOV.qualityId&&Math.abs(ladderFor(GOV.qualityId)[0]-GOV.ladder[0])>0.01)governorReset(GOV.qualityId);
renderer.setSize(s.w,s.h,false);
camera.aspect=s.w/s.h;
camera.updateProjectionMatrix();
if(TC.Game&&TC.Game.resize)TC.Game.resize(s.w,s.h);
}
function scheduleResize(){
resize(false);

setTimeout(function(){resize(false);},120);
setTimeout(function(){resize(true);},420);
}







function patchThree(){
var F=window.THREE&&THREE.Frustum&&THREE.Frustum.prototype;
if(!F||F.__tcFlat)return;
F.__tcFlat=true;
F.setFromProjectionMatrix=function(m){
var p=this.planes,e=m.elements;
var m0=e[0],m1=e[1],m2=e[2],m3=e[3],m4=e[4],m5=e[5],m6=e[6],m7=e[7];
var m8=e[8],m9=e[9],m10=e[10],m11=e[11],m12=e[12],m13=e[13],m14=e[14],m15=e[15];
var n,x,y,z,w,k;
n=p[0].normal;x=m3-m0;y=m7-m4;z=m11-m8;w=m15-m12;k=1/Math.sqrt(x*x+y*y+z*z);
n.x=x*k;n.y=y*k;n.z=z*k;p[0].constant=w*k;
n=p[1].normal;x=m3+m0;y=m7+m4;z=m11+m8;w=m15+m12;k=1/Math.sqrt(x*x+y*y+z*z);
n.x=x*k;n.y=y*k;n.z=z*k;p[1].constant=w*k;
n=p[2].normal;x=m3+m1;y=m7+m5;z=m11+m9;w=m15+m13;k=1/Math.sqrt(x*x+y*y+z*z);
n.x=x*k;n.y=y*k;n.z=z*k;p[2].constant=w*k;
n=p[3].normal;x=m3-m1;y=m7-m5;z=m11-m9;w=m15-m13;k=1/Math.sqrt(x*x+y*y+z*z);
n.x=x*k;n.y=y*k;n.z=z*k;p[3].constant=w*k;
n=p[4].normal;x=m3-m2;y=m7-m6;z=m11-m10;w=m15-m14;k=1/Math.sqrt(x*x+y*y+z*z);
n.x=x*k;n.y=y*k;n.z=z*k;p[4].constant=w*k;
n=p[5].normal;x=m3+m2;y=m7+m6;z=m11+m10;w=m15+m14;k=1/Math.sqrt(x*x+y*y+z*z);
n.x=x*k;n.y=y*k;n.z=z*k;p[5].constant=w*k;
return this;
};
}











var GRADE_LOOKS={
morning:[[-0.012,0.000,0.018],0.08,[0.000,0.005,0.012],0.10],
day:[[0.010,0.004,-0.010],0.12,[0.000,0.000,0.000],0.14],
afternoon:[[0.028,0.010,-0.022],0.12,[0.005,0.002,0.000],0.14],
golden:[[0.075,0.022,-0.060],0.14,[0.012,0.006,0.000],0.15],
dusk:[[0.034,-0.006,0.000],0.06,[0.002,0.005,0.018],0.13],
evening:[[0.008,-0.008,0.030],-0.02,[0.004,0.004,0.020],0.10],
night:[[-0.012,0.004,0.022],0.02,[0.000,0.007,0.024],0.16]
};
var GRADE={on:false,u0:null,u1:null,cur:[0,0,0,0,0,0,0,0],tgt:[0,0,0,0,0,0,0,0],at:0,last:0,id:null,hold:null};
var GRADE_CHUNK=[
'uniform vec4 tcGrade0;','uniform vec4 tcGrade1;',
'vec3 CustomToneMapping( vec3 color ) {',
'\tvec3 c = ACESFilmicToneMapping( color );',
'\tc = clamp( c * ( vec3( 1.0 ) + tcGrade0.rgb ), 0.0, 1.0 );',
'\tvec3 p = sqrt( c );',
'\tfloat l = dot( p, vec3( 0.2126, 0.7152, 0.0722 ) );',
'\tp = clamp( mix( vec3( l ), p, 1.0 + tcGrade0.a ), 0.0, 1.0 );',
'\tp = mix( p, p * p * ( 3.0 - 2.0 * p ), tcGrade1.a );',
'\tp += tcGrade1.rgb * ( 1.0 - p );',
'\treturn p * p;',
'}'].join('\n');
function gradeWanted(){
var q=Params.grade;
if(q==='0')return false;
if(q==='1')return true;
var p=DEVICE.profile,t=p?p.tier:null;
if(p&&p.grade!==undefined)return!!p.grade;
return t==='mid'||t==='high';
}



function gradeSync(){
GRADE.later=false;
if(!renderer||THREE.CustomToneMapping===undefined||Params.grade==='0'||Params.grade==='1')return;
var was=GRADE.on,want=gradeWanted();
if(want===was)return;
if(!want){GRADE.on=false;renderer.toneMapping=THREE.ACESFilmicToneMapping;}
else if(GRADE.u0){GRADE.on=true;GRADE.at=0;renderer.toneMapping=THREE.CustomToneMapping;}
else{try{gradeInstall();}catch(eG){GRADE.on=false;renderer.toneMapping=THREE.ACESFilmicToneMapping;}}
if(GRADE.on===was|| !scene)return;
scene.traverse(function(o){
var m=o.material;
if(!m)return;
if(Array.isArray(m)){for(var i=0;i<m.length;i++)m[i].needsUpdate=true;}else m.needsUpdate=true;
});
}

function gradeInstall(){
GRADE.on=false;
if(!renderer|| !gradeWanted()||THREE.CustomToneMapping===undefined)return;
var SC=THREE.ShaderChunk,src=SC&&SC.tonemapping_pars_fragment;
var stock='vec3 CustomToneMapping( vec3 color ) { return color; }';
if(typeof src!=='string'||src.indexOf(stock)<0)return;
SC.tonemapping_pars_fragment=src.replace(stock,GRADE_CHUNK);


var v0=new THREE.Vector4(0,0,0,0),v1=new THREE.Vector4(0,0,0,0);
v0.clone=function(){return this;};v1.clone=function(){return this;};
GRADE.u0=v0;GRADE.u1=v1;
var L=THREE.ShaderLib;
for(var k in L){
if(!Object.prototype.hasOwnProperty.call(L,k)|| !L[k]|| !L[k].uniforms)continue;
L[k].uniforms.tcGrade0={value:v0};
L[k].uniforms.tcGrade1={value:v1};
}
renderer.toneMapping=THREE.CustomToneMapping;
GRADE.on=true;
}
function gradeOf(name,out,k){
var g=GRADE_LOOKS[name]||GRADE_LOOKS.day;
out[0]+=g[0][0]*k;out[1]+=g[0][1]*k;out[2]+=g[0][2]*k;out[3]+=g[1]*k;
out[4]+=g[2][0]*k;out[5]+=g[2][1]*k;out[6]+=g[2][2]*k;out[7]+=g[3]*k;
}

function gradeTick(now){
if(!GRADE.on)return;
var tg=GRADE.tgt,cur=GRADE.cur,i;
if(now-GRADE.at>=250||GRADE.at===0){
GRADE.at=now;
var L=null;
try{L=TC.Game&&TC.Game.lightNow?TC.Game.lightNow():null;}catch(e){L=null;}
for(i=0;i<8;i++)tg[i]=0;
if(GRADE.hold==='off'){}
else if(GRADE.hold)gradeOf(GRADE.hold,tg,1);
else if(L){
var t=Math.max(0,Math.min(1,Number(L.t)||0));
gradeOf(L.a,tg,1-t);gradeOf(L.b,tg,t);

var o=Math.max(0,Math.min(1,Number(L.overcast)||0));
if(o>0){for(i=0;i<3;i++)tg[i]*=1-0.7*o;tg[3]-=0.05*o;tg[7]*=1-0.5*o;}
}else gradeOf('day',tg,1);

var id=L?L.id:null;
if(id!==GRADE.id|| !GRADE.last){GRADE.id=id;for(i=0;i<8;i++)cur[i]=tg[i];}
}
var dt=GRADE.last?Math.min(0.1,Math.max(0,(now-GRADE.last)/1000)):0;
GRADE.last=now;
var k=1-Math.exp(-dt/0.6);
for(i=0;i<8;i++)cur[i]+=(tg[i]-cur[i])*k;
GRADE.u0.set(cur[0],cur[1],cur[2],cur[3]);
GRADE.u1.set(cur[4],cur[5],cur[6],cur[7]);
}

function boot(){
stage=document.getElementById('stage');
if(window.THREE){try{patchThree();}catch(e){}}
if(!window.THREE){


showFatal('The 3D engine did not load.','Something stopped the game files from loading. Check your connection and try again.');
return;
}
if(!webglAvailable()){
showFatal('Your browser has 3D graphics (WebGL) switched off.',
'Turn on hardware acceleration in your browser settings, or try Chrome on Android.');
return;
}
if(!TC.Game|| !TC.UI|| !TC.Characters|| !TC.Stadium|| !TC.CameraDirector|| !TC.FX){
showFatal('Part of the game failed to load.','Something didn\'t load. Close the game and open it again.');
return;
}
var settings=TC.Game.loadSettings();
qualityId=TC.Game.resolveQualityId(settings.quality);
quality=TC.Config.QUALITY[qualityId];
DEVICE.profile=TC.Game.deviceProfile?TC.Game.deviceProfile(settings):null;
try{
renderer=new THREE.WebGLRenderer({antialias:DEVICE.profile? !!DEVICE.profile.antialias: !!quality.antialias,
powerPreference:thermalKnobs().powerPreference||'high-performance',alpha:false,stencil:true});
}catch(e){
showFatal('Couldn\'t start the 3D graphics.','Your phone couldn\'t start the 3D graphics. Close other apps, then close the game and open it again.',e&&e.message);
return;
}



try{renderer.capabilities.getMaxAnisotropy();}catch(e){}
shaderSetup();
GOV.qualityId=qualityId;
ladderSet(qualityId);
pixelRatio=GOV.ladder[0];
renderer.setPixelRatio(pixelRatio);
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.07;
try{gradeInstall();}catch(eG){GRADE.on=false;renderer.toneMapping=THREE.ACESFilmicToneMapping;}
renderer.shadowMap.enabled= !!quality.shadows&& !(DEVICE.profile&&DEVICE.profile.shadows===false);


renderer.shadowMap.type=DEVICE.profile&&(DEVICE.profile.tier==='high'||DEVICE.profile.tier==='mid')&&Params.softshadow!=='0'
?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;
renderer.info.autoReset=false;
renderer.setClearColor(0x0B1733,1);
var canvas=renderer.domElement;
canvas.setAttribute('aria-hidden','true');
stage.appendChild(canvas);
canvas.addEventListener('webglcontextlost',function(ev){
ev.preventDefault();
try{if(TC.Game.pause)TC.Game.pause();}catch(e){}
},false);


canvas.addEventListener('webglcontextrestored',function(){
try{
if(document.querySelector('.rcpe-ov,.rcxi-wrap,.rc-studio-ov,.rcct-ov,.rctm-ov')){
wake();scheduleResize();return;
}
}catch(e){}
whenShown(function(){flushThen(function(){location.reload();});});
},false);

scene=new THREE.Scene();
camera=new THREE.PerspectiveCamera(50,412/915,0.1,1000);

try{if(TC.Characters&&TC.Characters.setViewer)TC.Characters.setViewer(camera);}catch(e){}
var s=viewportSize();
renderer.setSize(s.w,s.h,false);
camera.aspect=s.w/s.h;
camera.updateProjectionMatrix();
lastW=s.w;lastH=s.h;

window.addEventListener('resize',scheduleResize);
window.addEventListener('orientationchange',scheduleResize);
if(window.visualViewport)window.visualViewport.addEventListener('resize',scheduleResize);


document.addEventListener('visibilitychange',function(){METER.raf=0;if(!document.hidden){wake();scheduleResize();}});
window.addEventListener('pageshow',function(){wake();scheduleResize();});
window.addEventListener('focus',wake);
thermalInit();


TC.Game.onQualityChange=function(id){
var prev=DEVICE.profile;
DEVICE.profile=TC.Game.deviceProfile?TC.Game.deviceProfile(TC.Game.getSettings?TC.Game.getSettings():null):null;
applyLevelLive(DEVICE.profile);
gradeSync();
applyFpsCap();
if(id!==GOV.qualityId|| !prev|| !DEVICE.profile||prev.pixelRatioStart!==DEVICE.profile.pixelRatioStart||
prev.pixelRatioMin!==DEVICE.profile.pixelRatioMin)governorReset(id);
};
applyFpsCap();
applyLevelLive(DEVICE.profile);

if(DEBUG)buildDebugOverlay();

try{if(TC.BugReport&&TC.BugReport.init)TC.BugReport.init({tier:DEVICE.profile?DEVICE.profile.tier:null});}catch(eB){}
labLoad();

whenSaves(function(){

try{if(TC.Calm&&TC.Calm.boot)TC.Calm.boot();}catch(eC){}
running=true;
requestAnimationFrame(loop);


var started=false,initGame=function(){
if(started)return;
started=true;
try{
TC.Game.init({renderer:renderer,scene:scene,camera:camera,qualityId:qualityId,profile:DEVICE.profile}).then(function(){

var done=false,again=function(){if(!done){done=true;resize(true);}};
try{requestAnimationFrame(function(){setTimeout(again,0);});}catch(eR2){}
setTimeout(again,250);
}).catch(function(e){
pushError('Boot failed: '+(e&&e.message?e.message:e));
if(window.console)console.error('[TC.main] boot failed',e);
showFatal('Matchday Cricket hit a snag while loading.','Close the game and open it again.',e&&e.message);
});
}catch(eI){
if(window.console)console.error('[TC.main] boot crashed',eI);
pushError('Boot crashed: '+(eI&&eI.message?eI.message:eI));
showFatal('Matchday Cricket crashed while starting.','Close the game and open it again.',eI&&eI.message);
}
};
try{requestAnimationFrame(function(){setTimeout(initGame,0);});}catch(eR){}
setTimeout(initGame,250);
});
registerServiceWorker();
}











var GATE={waitedMs:null,mode:null,kind:null,readyMs:null,screens:0,retries:0,found:0};
var SAVES_NOTE_MS=1500,SAVES_CALM_MS=10000;
var SAVES_PATIENCE_MS=Number(Params.savesPatience)>=500?Number(Params.savesPatience):30000;
var BOOT={layer:null,note:null,banner:null,trouble: -1e9,shownAt:0};
var INK='#0E1210',CREAM='#F4ECD8',LIME='#C8F03C',MUTED='#CFC6B0',AMBER='#F5A524',NAVY2='#14264A';
var F_HEAD='"Lilita One", "Arial Black", Impact, sans-serif',F_COND='"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
var F_BODY='"Barlow", "Arial Narrow", Arial, sans-serif';
var MONTHS=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
function bootEl(tag,style,text){var e=document.createElement(tag);if(style)css(e,style);if(text!==undefined&&text!==null)e.textContent=String(text);return e;}

function noOrphan(s){
s=String(s);
var i=s.lastIndexOf(' ');
return i>0&&s.length-i<=14?s.slice(0,i)+'\u00a0'+s.slice(i+1):s;
}
function upperOf(s){return s===null||s===undefined?'':String(s).toUpperCase();}

function whenOf(ms){
if(!(ms>0))return'';
var d=new Date(ms),p2=function(n){return(n<10?'0':'')+n;};
return d.getDate()+' '+MONTHS[d.getMonth()]+', '+p2(d.getHours())+':'+p2(d.getMinutes());
}

function bootLayer(){
if(BOOT.layer&&BOOT.layer.parentNode)return BOOT.layer;
var box=bootEl('div',{
position:'fixed',left:'0',top:'0',right:'0',bottom:'0',zIndex:'100',overflowY:'auto',boxSizing:'border-box',


background:'radial-gradient(circle at 50% 35%, #1E3563 0%, #0B1733 70%)',backgroundColor:'#0B1733',color:CREAM,fontFamily:F_BODY,
paddingTop:'calc(16px + env(safe-area-inset-top, 0px))',paddingBottom:'calc(16px + env(safe-area-inset-bottom, 0px))',
paddingLeft:'calc(18px + env(safe-area-inset-left, 0px))',paddingRight:'calc(18px + env(safe-area-inset-right, 0px))'
});
box.setAttribute('role','dialog');
box.setAttribute('aria-modal','true');
box.setAttribute('aria-labelledby','tc-saves-h');
var inner=bootEl('div',{minHeight:'100%',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',
textAlign:'center',maxWidth:'440px',margin:'0 auto',boxSizing:'border-box'});
box.appendChild(inner);
box._inner=inner;
(document.getElementById('app')||document.body).appendChild(box);
BOOT.layer=box;
return box;
}
function bootClose(){if(BOOT.layer&&BOOT.layer.parentNode)BOOT.layer.parentNode.removeChild(BOOT.layer);BOOT.layer=null;}
function bootLogo(){
var wrap=bootEl('div',{display:'flex',alignItems:'center',justifyContent:'center',gap:'8px',marginBottom:'14px'});
var t=bootEl('span',{fontFamily:F_HEAD,fontSize:'30px',lineHeight:'1',color:LIME,
textShadow:'0 3px 0 '+INK+',2px 0 0 '+INK+',-2px 0 0 '+INK+',0 -2px 0 '+INK},'MATCHDAY CRICKET');
var c=bootEl('span',{fontFamily:F_HEAD,fontSize:'14px',background:'#B81E2A',padding:'2px 9px',border:'2px solid '+INK,
transform:'skewX(-12deg)',color:CREAM},'CRICKET');
wrap.appendChild(t);wrap.appendChild(c);
return wrap;
}

function bootButton(b){
var wrap=bootEl('div',{width:'100%',marginTop:b.kind==='text'?'6px':'12px'});
var look=b.kind==='primary'?{background:LIME,color:INK,border:'3px solid '+INK,boxShadow:'0 4px 0 '+INK}
:b.kind==='danger'?{background:'#B81E2A',color:CREAM,border:'3px solid '+INK,boxShadow:'0 4px 0 '+INK}
:b.kind==='text'?{background:'transparent',color:MUTED,border:'0',boxShadow:'none',textDecoration:'underline',textUnderlineOffset:'3px'}
:{background:NAVY2,color:CREAM,border:'3px solid '+CREAM,boxShadow:'0 4px 0 '+INK};
var bt=bootEl('button',{width:'100%',minHeight:'48px',padding:'8px 16px',borderRadius:'12px',cursor:'pointer',
font:'800 18px/1.15 '+F_COND,letterSpacing:'.08em',boxSizing:'border-box'},b.label);
css(bt,look);
bt.type='button';
if(b.id)bt.setAttribute('data-saves',b.id);
var busy=false;
bt.addEventListener('click',function(){

if(busy||perfNow()-BOOT.shownAt<350)return;
busy=true;
setTimeout(function(){busy=false;},450);
try{b.onTap();}catch(e){pushError('Saves screen: '+(e&&e.message?e.message:e));}
});
wrap.appendChild(bt);
if(b.sub)wrap.appendChild(bootEl('div',{marginTop:'6px',font:'600 14px/1.35 '+F_BODY,color:MUTED},noOrphan(b.sub)));
return wrap;
}

function bootScreen(o){
var box=bootLayer(),inner=box._inner;
BOOT.shownAt=perfNow();
while(inner.firstChild)inner.removeChild(inner.firstChild);
inner.appendChild(bootLogo());
if(o.kicker)inner.appendChild(bootEl('div',{font:'800 13px/1.2 '+F_COND,letterSpacing:'.18em',color:AMBER,marginBottom:'6px'},o.kicker));
var h=bootEl('h1',{margin:'0 0 10px',font:'26px/1.08 '+F_HEAD,letterSpacing:'.01em',color:CREAM},noOrphan(o.title));
h.id='tc-saves-h';
inner.appendChild(h);

(o.body||[]).forEach(function(t){
if(t&&typeof t==='object'&&t.small)inner.appendChild(bootEl('p',{margin:'0 0 8px',font:'600 13px/1.35 '+F_BODY,color:MUTED},noOrphan(t.small)));
else if(t)inner.appendChild(bootEl('p',{margin:'0 0 8px',font:'500 16px/1.4 '+F_BODY,color:CREAM},noOrphan(t)));
});
(o.cards||[]).forEach(function(c){if(c)inner.appendChild(c);});
var first=null;
(o.buttons||[]).forEach(function(b){var w=bootButton(b);inner.appendChild(w);if(!first)first=w.firstChild;});
if(o.fine)inner.appendChild(bootEl('p',{margin:'16px 0 0',font:'600 13px/1.4 '+F_BODY,color:MUTED},noOrphan(o.fine)));
box.scrollTop=0;
try{if(first)first.focus({preventScroll:true});}catch(e){}
return box;
}

function savesNote(text,calm){
try{
if(!BOOT.note){
BOOT.note=bootEl('div',{position:'fixed',left:'16px',right:'16px',bottom:'18%',zIndex:'90',textAlign:'center',color:CREAM,pointerEvents:'none'});
BOOT.note.setAttribute('role','status');
BOOT.note.appendChild(bootEl('div',{font:'800 16px '+F_COND,letterSpacing:'.12em'}));
BOOT.note.appendChild(bootEl('div',{marginTop:'6px',font:'600 14px/1.35 '+F_BODY,color:MUTED}));
(document.getElementById('app')||document.body).appendChild(BOOT.note);
}
BOOT.note.firstChild.textContent=text;
BOOT.note.lastChild.textContent=calm?'Still looking. Your career is safe. A phone that has just updated can take a little while.':'';
}catch(e){BOOT.note=null;}
}
function savesNoteOff(){if(BOOT.note&&BOOT.note.parentNode)BOOT.note.parentNode.removeChild(BOOT.note);BOOT.note=null;}


function whenSaves(go){
var S=TC.Saves;
if(!S||typeof S.ready!=='function'){
showFatal('Part of the game failed to load.','The part of the game that keeps your saves didn\'t start, so the game stopped here to keep them safe. Close the game and open it again.');
return;
}
var t0=perfNow(),last=t0,waited=0,done=false,screenUp=false,poll=null,retryNote=false;
try{if(typeof S.arm==='function')S.arm();}catch(e){}
function status(){try{return typeof S.status==='function'?S.status():null;}catch(e){return null;}}
function tick(){
if(done)return;
var t=perfNow();
if(!document.hidden)waited+=Math.min(t-last,1000);
last=t;
if(screenUp)return;
var st=status();
if((st&&st.phase==='error')||waited>=SAVES_PATIENCE_MS){unreachable();return;}
if(waited>=SAVES_NOTE_MS||retryNote)savesNote(retryNote?'TRYING AGAIN\u2026':'LOADING YOUR SAVES\u2026',waited>=SAVES_CALM_MS);
}
function unreachable(){
screenUp=true;
GATE.screens++;
savesNoteOff();
bootScreen({
kicker:'YOUR SAVES',
title:'CAN\'T REACH YOUR SAVES',
body:['Your phone\'s storage isn\'t answering yet. Nothing you have saved is lost.','It can happen after an update, and it usually sorts itself out.'],
buttons:[
{label:'TRY AGAIN',kind:'primary',id:'retry',onTap:function(){
GATE.retries++;
screenUp=false;waited=0;retryNote=true;
bootClose();
try{S.retry();}catch(e){}
savesNote('TRYING AGAIN\u2026',false);
}},
{label:'PLAY WITHOUT SAVES',kind:'secondary',id:'local',
sub:'You can play Play Now, and it will be saved. Pro Career stays locked until your saves load. Your career is safe.',
onTap:function(){try{S.useLocal('the player chose to play without them');}catch(e){}}}
],
fine:'Still stuck? Close the app fully (swipe it away) and open it again.'
});
}
function finish(){
if(done)return;
done=true;
clearInterval(poll);
savesNoteOff();
bootClose();
var st=status();
GATE.waitedMs=Math.round((perfNow()-t0)*10)/10;
GATE.mode=st?st.mode:(S.mode?S.mode():null);
GATE.kind=st?st.kind:null;
try{var ss=S.stats?S.stats():null;GATE.readyMs=ss&&ss.ms?ss.ms.ready:null;}catch(e){GATE.readyMs=null;}
afterSaves(S,st,function(){
try{go();}catch(e){
if(window.console)console.error('[TC.main] boot crashed',e);
pushError('Boot crashed: '+(e&&e.message?e.message:e));
showFatal('Matchday Cricket crashed while starting.','Close the game and open it again.',e&&e.message);
}
});
}
poll=setInterval(tick,250);
var p=null;
try{p=S.ready();}catch(e){p=null;}
if(p&&typeof p.then==='function')p.then(finish,function(){});
}

function afterSaves(S,st,go0){
try{if(typeof S.on==='function')S.on('trouble',savesTrouble);}catch(e){}


if(!(st&&st.kind==='limited')){
try{if(TC.Pro&&typeof TC.Pro.healSlot==='function')TC.Pro.healSlot();}catch(eH1){}
try{if(TC.Manager&&typeof TC.Manager.healSlot==='function')TC.Manager.healSlot();}catch(eH2){}
}



var go1=function(){
if((Params.autoplay!==undefined&&Params.autoplay!=='0')||(st&&st.kind==='limited')|| !TC.SaveBackup||typeof TC.SaveBackup.restoreNotice!=='function'){go0();return;}
try{TC.SaveBackup.restoreNotice(go0);}catch(e){pushError('Saves: '+(e&&e.message?e.message:e));go0();}
};


try{
if(TC.FreshStart&&typeof TC.FreshStart.status==='function'&&TC.FreshStart.status().markBack&&TC.ErrorLog){
TC.ErrorLog.add('Fresh start: this phone\'s localStorage was cleared (its mark gone); the app\'s copy kept every career','saves');
}
}catch(eFm){}

var go=function(){
if((Params.autoplay!==undefined&&Params.autoplay!=='0')|| !TC.FreshStart||typeof TC.FreshStart.notice!=='function'){go1();return;}
try{TC.FreshStart.notice(go1);}catch(e){pushError('Fresh start: '+(e&&e.message?e.message:e));go1();}
};
if(st&&st.kind==='limited'){
try{if(typeof S.on==='function')S.on('late',savesBack);}catch(e){}
if(st.late)savesBack();
}



var goFound=go;
go=function(){
if((Params.autoplay!==undefined&&Params.autoplay!=='0')||(st&&st.kind==='limited')|| !TC.Pro||typeof TC.Pro.kept!=='function'){goFound();return;}
try{if(typeof TC.Pro.rescueSlots==='function')TC.Pro.rescueSlots();}catch(eR){pushError('Saves: '+(eR&&eR.message?eR.message:eR));}
var n=0;
var nextKept=function(){
var c=null;
while(!c&&n<3){n++;try{c=TC.Pro.kept(n);}catch(eK){c=null;}}
if(!c){bootClose();goFound();return;}
try{keptCareer(c,nextKept);}catch(eC){pushError('Saves: '+(eC&&eC.message?eC.message:eC));nextKept();}
};
nextKept();
};
var list=[];
try{list=typeof S.found==='function'?S.found():[];}catch(e){list=[];}
GATE.found=list.length;
if(!list.length){go();return;}

if(Params.autoplay!==undefined&&Params.autoplay!=='0'){TC.log('saves: '+list.length+' found copies left for a player');go();return;}
var i=0;
var next=function(){
if(i>=list.length){bootClose();go();return;}
var f=list[i++];
try{if(f.kind==='career')recoverCareer(S,f,next);else recoverProgress(S,f,next);}
catch(e){pushError('Saves: '+(e&&e.message?e.message:e));next();}
};
next();
}
function careerOf(text){
try{var p=JSON.parse(text);return p&&typeof p==='object'&&p.kind==='pro'?p:null;}catch(e){return null;}
}

function careerCard(tag,lime,p){
var card=bootEl('div',{width:'100%',boxSizing:'border-box',marginTop:'12px',padding:'12px 14px',background:NAVY2,
border:'2px solid '+(lime?LIME:'rgba(244,236,216,0.55)'),borderRadius:'12px',textAlign:'left',boxShadow:'0 4px 0 '+INK});
card.appendChild(bootEl('div',{font:'800 12px/1.2 '+F_COND,letterSpacing:'.16em',color:lime?LIME:MUTED},tag));
if(!p){card.appendChild(bootEl('div',{marginTop:'4px',font:'700 17px/1.3 '+F_COND,letterSpacing:'.06em'},'EMPTY'));return card;}
var name=upperOf(p.name||'Your pro'),nat=p.nation||'',role=p.role||'',ovr=0;
try{var n=TC.ProData&&TC.ProData.nation?TC.ProData.nation(p.nation):null;if(n&&n.name)nat=n.name;}catch(e){}
try{var r=TC.ProData&&TC.ProData.role?TC.ProData.role(p.role):null;if(r&&r.name)role=r.name;}catch(e){}
try{ovr=TC.Pro&&TC.Pro.ovr?Math.round(TC.Pro.ovr(p)):0;}catch(e){ovr=0;}
var size=Math.max(16,Math.min(24,Math.floor(300/(0.62*Math.max(8,name.length)))));
card.appendChild(bootEl('div',{marginTop:'4px',font:size+'px/1.1 '+F_HEAD,color:CREAM,overflowWrap:'normal',wordBreak:'normal'},name));
card.appendChild(bootEl('div',{marginTop:'3px',font:'700 15px/1.3 '+F_COND,letterSpacing:'.04em',color:MUTED},[upperOf(nat),upperOf(role)].filter(Boolean).join(' · ')));
var matches=p.stats&&typeof p.stats.matches==='number'?p.stats.matches:0;
card.appendChild(bootEl('div',{marginTop:'6px',font:'700 16px/1.3 '+F_COND,letterSpacing:'.04em'},
'SEASON '+(p.season||1)+' · '+matches+(matches===1?' MATCH':' MATCHES')+(ovr>0?' · OVR '+ovr:'')));
if(p.savedAt)card.appendChild(bootEl('div',{marginTop:'2px',font:'600 13px/1.3 '+F_BODY,color:MUTED},'Saved '+whenOf(p.savedAt)));
return card;
}
function careerLine(p){
if(!p)return'';
var m=p.stats&&typeof p.stats.matches==='number'?p.stats.matches:0;
return'Season '+(p.season||1)+', '+m+(m===1?' match.':' matches.');
}


function bootConfirm(title,line,yes,yesLabel,back,tail){
bootScreen({kicker:'SURE?',title:title,body:[line,typeof tail==='string'?tail:'There\'s no getting it back.'],
buttons:[{label:yesLabel,kind:'danger',id:'yes',onTap:yes},{label:'BACK',kind:'secondary',id:'back',onTap:back}]});
}
function settled(S,r,what){
if(!r|| !r.ok){pushError('Saves: the found copy could not be '+what+(r&&r.error?' ('+r.error+')':''));return false;}
return true;
}

function recoverCareer(S,f,next){
var key=S.slotMain(f.slot),fp=careerOf(S.foundText(f.id,key)),cp=careerOf(S.getItem(key));
var fName=fp?upperOf(fp.name):'THE FOUND ONE',cName=cp?upperOf(cp.name):'',same= !!(fp&&cp&&fp.name===cp.name);

var fSay=fp&&fp.name?String(fp.name):'The found career',cSay=cp&&cp.name?String(cp.name):'the career there now';
var show=function(){
var buttons=[];
if(!cp){
buttons.push({label:'PUT IT BACK IN SLOT '+f.slot,kind:'primary',id:'back-in',sub:'Slot '+f.slot+' is empty now.',
onTap:function(){settled(S,S.settle(f.id,'keep',{slot:f.slot}),'kept');next();}});
}else{
var free=S.freeSlot(f.slot);
if(free)buttons.push({label:'KEEP BOTH',kind:'primary',id:'both',sub:(same?'The found career':fSay)+' goes to slot '+free+'.',
onTap:function(){settled(S,S.settle(f.id,'keep',{slot:free}),'kept');next();}});
buttons.push({label:same?'KEEP THE ONE IN SLOT '+f.slot:'KEEP '+cName,kind:'secondary',id:'keep-current',sub:'The found career goes.',
onTap:function(){
bootConfirm((same?'THE FOUND ONE':fName)+' GOES FOR GOOD',careerLine(fp),function(){settled(S,S.settle(f.id,'discard'),'thrown away');next();},'THROW IT AWAY',show);
}});
buttons.push({label:same?'KEEP THE FOUND ONE':'KEEP '+fName,kind:'secondary',id:'keep-found',
sub:'It takes slot '+f.slot+', in place of '+(same?'the one there now':cSay)+'.',
onTap:function(){
bootConfirm((same?'THE ONE IN SLOT '+f.slot:cName)+' GOES FOR GOOD',careerLine(cp),function(){settled(S,S.settle(f.id,'keep',{slot:f.slot,replace:true}),'kept');next();},'THROW IT AWAY',show);
}});
}
buttons.push({label:'DECIDE LATER',kind:'text',id:'later',sub:'Both stay safe. We\'ll ask again next time.',onTap:next});
bootScreen({kicker:'YOUR SAVES',title:'WE FOUND ANOTHER CAREER',
body:['It was saved while your phone\'s storage wasn\'t answering. Nothing has been thrown away.'],
cards:[careerCard('FOUND'+(f.session&&f.session.at?' · FROM '+whenOf(f.session.at):''),true,fp),careerCard(cp?'IN SLOT '+f.slot+' NOW':'SLOT '+f.slot+' NOW',false,cp)],
buttons:buttons});
};
show();
}



function keptCareer(c,next){
var old=c.p||null,cur=careerOf(TC.Saves.getItem(TC.Saves.slotMain(c.slot)));
var m=c.matches|0,ms=m+(m===1?' MATCH':' MATCHES');
bootScreen({kicker:'YOUR SAVES',title:'WE FOUND YOUR CAREER',
body:['This career\'s save could not be read before. This copy of it loads.','Nothing has been thrown away.'],
cards:[careerCard('THE CAREER WE FOUND',true,old),careerCard('IN SLOT '+c.slot+' NOW',false,cur)],
buttons:[

{label:'RESTORE YOUR CAREER',kind:'primary',id:'kept-restore',
sub:ms.charAt(0)+ms.slice(1).toLowerCase()+'. '+(c.free?'It goes to slot '+c.free+'. The new one stays in slot '+c.slot+'.':'It takes slot '+c.slot+'. The new one is kept as that slot\'s backup.'),
onTap:function(){
var r=null;
try{r=TC.Pro.recover(c.slot);}catch(e){r=null;}
if(!r|| !r.ok)pushError('Saves: the kept career could not be restored'+(r&&r.error?' ('+r.error+')':''));
next();
}},
{label:'KEEP THE NEW ONE',kind:'secondary',id:'kept-new',sub:'The career we found stays kept on this phone.',
onTap:function(){try{TC.Pro.keepNew(c.slot);}catch(e){}next();}},
{label:'DECIDE LATER',kind:'text',id:'later',sub:'Both stay safe. We\'ll ask again next time.',onTap:next}
]});
}

function recoverProgress(S,f,next){
var at=f.session&&f.session.at?f.session.at:f.at;
var show=function(){
bootScreen({kicker:'YOUR SAVES',title:'PLAY NOW FROM THAT SESSION',
body:['Scores, stars or an unfinished game, saved'+(at?' on '+whenOf(at):'')+' while your phone\'s storage wasn\'t answering.','Your earlier Play Now progress is still here.'],
buttons:[
{label:'KEEP MY EARLIER PROGRESS',kind:'primary',id:'keep-earlier',sub:'That session\'s scores go.',
onTap:function(){settled(S,S.settle(f.id,'discard'),'thrown away');next();}},
{label:'USE THAT SESSION\'S',kind:'secondary',id:'use-session',sub:'It replaces your earlier Play Now progress.',
onTap:function(){
bootConfirm('YOUR EARLIER PLAY NOW PROGRESS GOES','That session\'s scores and stars take its place.',function(){settled(S,S.settle(f.id,'keep'),'kept');next();},'USE THAT SESSION\'S',show);
}},
{label:'DECIDE LATER',kind:'text',id:'later',sub:'Both stay safe. We\'ll ask again next time.',onTap:next}
]});
};
show();
}



function savesTrouble(e){
if(!e||(e.kind!=='full'&&e.kind!=='shed'))return;
var t=perfNow();
if(t-BOOT.trouble<20000)return;
BOOT.trouble=t;
var msg=e&&e.kind==='shed'?'Storage nearly full: old backups were cleared to keep your progress.'
:'Storage full: that progress could not be saved. Free some space on your phone.';
try{if(TC.UI&&TC.UI.toast){TC.UI.toast(msg,4200);return;}}catch(x){}
pushError('Saves: '+msg);
}


function savesBack(){
if(BOOT.banner)return;
BOOT.banner=setInterval(function(){
var calm=false;
try{calm=TC.UI.currentScreen()==='title'&& !(TC.Game.inMatch&&TC.Game.inMatch())&& !BOOT.layer;}catch(e){calm=false;}
if(!calm)return;
clearInterval(BOOT.banner);
BOOT.banner=true;
bootScreen({kicker:'YOUR SAVES',title:'YOUR SAVES ARE BACK',
body:['Your saves are ready now. Close the game and open it again to load your career.','What you played meanwhile is kept: you\'ll be asked about it.'],
buttons:[
{label:'RESTART THE GAME',kind:'primary',id:'restart',onTap:function(){flushThen(function(){location.reload();});}},
{label:'NOT NOW',kind:'secondary',id:'close',onTap:bootClose}
]});
},1000);
}

function savesNotice(){
var back=false;
try{back= !!(TC.Saves&&TC.Saves.status&&TC.Saves.status().late);}catch(e){back=false;}
bootScreen({kicker:'PRO CAREER',title:'YOUR CAREER IS SAFE',
body:back?['Your saves were out of reach when the game started, and they have just answered.','Close the game and open it again to load your career.']
:['The game couldn\'t reach your saves when it started, so Pro Career stays locked this time. Nothing is lost.','Close the game and open it again to load them.'],
buttons:[
{label:'RESTART THE GAME',kind:'primary',id:'restart',onTap:function(){flushThen(function(){location.reload();});}},
{label:'NOT NOW',kind:'secondary',id:'close',onTap:bootClose}
]});
}

function flushThen(fn){
var done=false,go=function(){if(!done){done=true;fn();}};
try{
if(TC.Saves&&typeof TC.Saves.flush==='function'){TC.Saves.flush().then(go,go);setTimeout(go,1500);return;}
}catch(e){}
go();
}


function whenShown(fn){
var done=false,go=function(){if(!done){done=true;fn();}};
var frames=function(){
setTimeout(go,3000);
requestAnimationFrame(function(){requestAnimationFrame(go);});
};
if(!document.hidden){frames();return;}
var onVis=function(){
if(document.hidden)return;
document.removeEventListener('visibilitychange',onVis,false);
frames();
};
document.addEventListener('visibilitychange',onVis,false);
}





var METER={t:new Float64Array(1500),n:0,head:0,lastPush:0,calls:0,triangles:0,prev:0,raf:0,long:0,lw:0};
var HITCH_MS=250;




var LONG_MS=50;
function longNote(now){
var g=METER.raf?now-METER.raf:0;
METER.raf=now;
if(g>LONG_MS){METER.long++;if(g>METER.lw)METER.lw=g;}
}
function meterNote(now){
var gap=METER.prev?now-METER.prev:0;
if(gap>HITCH_MS){GOV.lastHitch=now;chokeNote(now,gap);}
METER.prev=now;
METER.t[METER.head]=now;
METER.head=(METER.head+1)%METER.t.length;
if(METER.n<METER.t.length)METER.n++;
}

function meterFps(now,windowMs){
var len=METER.t.length,cnt=0,first=0,last=0;
for(var i=0;i<METER.n;i++){
var t=METER.t[(METER.head-METER.n+i+len)%len];
if(now-t>windowMs)continue;
if(!cnt)first=t;
last=t;cnt++;
}
return cnt>1&&last>first?(cnt-1)*1000/(last-first):0;
}


function meterMedianFps(now,windowMs){
var len=METER.t.length,prev= -1,gaps=[];
for(var i=0;i<METER.n;i++){
var t=METER.t[(METER.head-METER.n+i+len)%len];
if(now-t>windowMs)continue;
if(prev>=0)gaps.push(t-prev);
prev=t;
}
if(gaps.length<3)return 0;
gaps.sort(function(a,b){return a-b;});
var mid=gaps.length>>1,med=gaps.length%2?gaps[mid]:(gaps[mid-1]+gaps[mid])/2;
return med>0?1000/med:0;
}
function meterRead(now){
var len=METER.t.length,cnt=0,first=0,last=0,prev= -1,worst=0;
for(var i=0;i<METER.n;i++){
var t=METER.t[(METER.head-METER.n+i+len)%len];
if(now-t>1000)continue;
if(prev>=0&&t-prev>worst)worst=t-prev;
if(!cnt)first=t;
last=t;prev=t;cnt++;
}
var span=last-first;
return{
fps:cnt>1&&span>0?Math.round((cnt-1)*1000/span):cnt,
frameMs:cnt>1?Math.round(span/(cnt-1)*10)/10:0,
worstMs:Math.round(worst)
};
}





























var LADDER=[2,1.75,1.5,1.25,1];
var GOV={
enabled:Params.nodegrade===undefined&&
(Params.adaptiveFps!==undefined||Params.adaptiveUp!==undefined|| !(window.navigator&&window.navigator.webdriver)),
slowFps:Number(Params.adaptiveFps)>0?Number(Params.adaptiveFps):50,
upFps:Number(Params.adaptiveUp)>0?Number(Params.adaptiveUp):58,
slowMs:Number(Params.adaptiveWin)>=500?Number(Params.adaptiveWin):3000,
upMs:Number(Params.adaptiveUpWin)>=1000?Number(Params.adaptiveUpWin):10000,
qualityId:null,ladder:[1],level:0,
liveSince:0,
lastHitch:0,
lastChange:0,
lastUpAt:0,
upBackoff:{},
pending:null,
capCheck:Params.adaptiveCap!=='0',
baseFps:0,
lastMedFps:0,
capped:0,
capOut:0,
capNextAt:0,
shadowTrial:0,
shadowTrialDone:false,
shadowsOff:false,lastFps:0,nextCheck:0,log:[],
rungs:1,
hitches:[],
choke:false,
choked:false,
chokeWhy:'',
shownSince:0,
floor30:false,
soft:0,
deepStay:0,
deepNextAt:0,
deepBase: -1,
deepFrom:0,
deepOff:false,
why:''
};
function curQualityId(){return TC.Game.getQualityId?TC.Game.getQualityId():qualityId;}
function canDegradeNow(){return!TC.Game.canDegrade|| !!TC.Game.canDegrade();}

function isAutoQuality(){
if(Params.quality==='low'||Params.quality==='high'||Params.quality==='medium')return false;
var s=null;
try{s=TC.Game.getSettings?TC.Game.getSettings():null;}catch(e){s=null;}
return!s||s.quality==='auto';
}

function ladderFor(id){
var q=TC.Config&&TC.Config.QUALITY?TC.Config.QUALITY[id]:null,p=DEVICE.profile;

var top=p?p.pixelRatioStart:q&&q.pixelRatioMax?q.pixelRatioMax:1;
var floor=p?p.pixelRatioMin:id==='low'?top:1.25;
var start=capRatio(Math.min(window.devicePixelRatio||1,top,budgetRatio()));
var out=[start];

var steps=p&&p.ladder&&p.ladder.length?p.ladder:LADDER;
for(var i=0;i<steps.length;i++)if(steps[i]<start-0.01&&steps[i]>=floor-0.01)out.push(steps[i]);
return out;
}


function ladderSet(id){
var lad=ladderFor(id),p=DEVICE.profile,deep=p&&p.ladder&&p.deep?p.deep:[],fl=lad[lad.length-1];
GOV.soft=lad.length-1;
for(var i=0;i<deep.length;i++)if(deep[i]<fl-0.04&&deep[i]>=0.5){lad.push(deep[i]);fl=deep[i];}
GOV.ladder=lad;
return lad;
}


function keepRatio(prev){
if(!(prev>0)||prev>=GOV.ladder[0]-0.01)return;
var lv=GOV.ladder.length-1;
for(var i=0;i<GOV.ladder.length;i++)if(GOV.ladder[i]<=prev+0.01){lv=i;break;}
GOV.level=lv;
setRatio(GOV.ladder[lv]);
}






var PX_BUDGET=3.2e6;
function budgetRatio(){


var T=thermalKnobs();
if(!touchDevice()&&T.set!=='apple')return PR_CAP;
var s=viewportSize(),r=Math.sqrt((T.pxBudget||PX_BUDGET)/Math.max(1,s.w*s.h));
var mem=window.navigator?Number(window.navigator.deviceMemory):0;
if(mem>0&&mem<=2)r=Math.min(r,1.5);
return Math.max(1,Math.floor(r*20)/20);
}
function setRatio(r){
if(!renderer||Math.abs(renderer.getPixelRatio()-r)<0.01)return;
renderer.setPixelRatio(r);
pixelRatio=r;
resize(true);
}
function govLog(msg){
GOV.log.push(Math.round(perfNow())+' '+msg);
if(GOV.log.length>20)GOV.log.shift();
TC.log('graphics: '+msg);
}

function governorReset(id){
GOV.qualityId=id;
ladderSet(id);
GOV.level=0;
GOV.deepStay=0;
GOV.deepBase= -1;
GOV.deepOff=false;
GOV.why='';
GOV.pending=null;
GOV.rungs=1;
GOV.hitches.length=0;
GOV.choke=false;
GOV.upBackoff={};
GOV.liveSince=0;
GOV.baseFps=0;
GOV.capped=0;
GOV.capOut=0;
GOV.shadowTrial=0;
GOV.shadowTrialDone=false;
GOV.lastChange=perfNow();
if(GOV.floor30&& !(DEVICE.profile&&DEVICE.profile.fpsFloor===30)){GOV.floor30=false;applyFpsCap();}
setRatio(GOV.ladder[0]);
}


function lowEndStep(auto){
var p=DEVICE.profile;
if(!p)return null;

var demotable=false;
try{demotable= !!(TC.Device&&TC.Device.canDemote&&TC.Device.canDemote());}catch(e){demotable=false;}

if(p.look==='medium'&&auto&& !p.battery){try{if(TC.Device&&TC.Device.detect().medium)return'plain';}catch(eM){}}
if(p.tier==='low'&&auto&&demotable&& !p.battery)return'demote';
if(p.fpsFloor===30&& !GOV.floor30&&APP_CAP!==30)return'floor30';
return null;
}


function cpuBound(fps){return fps>0&&WORK.ema*fps/1000>=0.55;}

function slowRungs(fps,medFps){
try{return TC.Device&&TC.Device.slowRungs?TC.Device.slowRungs(fps,medFps,GOV.slowFps):(fps>0&&fps<GOV.slowFps?1:0);}
catch(e){return 1;}
}



function applyLevelLive(p,opts){
if(!p)return;
try{if(TC.Device&&TC.Device.applyClass)TC.Device.applyClass(p.tier);}catch(e){}
try{
if(TC.Characters&&TC.Characters.setUpdateRate)TC.Characters.setUpdateRate(p.charRate||1);
if(TC.Characters&&TC.Characters.setLodBias)TC.Characters.setLodBias(p.lodBias||1);
if(TC.Characters&&TC.Characters.setLowEnd)TC.Characters.setLowEnd(p.tier==='low'||p.tier==='potato');
}catch(e){pushError('Characters: '+(e&&e.message));}
try{if(TC.Audio&&TC.Audio.setVoiceLimit)TC.Audio.setVoiceLimit(p.audioVoices||0);}catch(e){pushError('Audio: '+(e&&e.message));}
if(!(opts&&opts.scene))return;
try{if(TC.Stadium&&TC.Stadium.setDetail)TC.Stadium.setDetail(p);}catch(e){pushError('Stadium: '+(e&&e.message));}
try{if(TC.FX&&TC.FX.setScale)TC.FX.setScale(p.fxScale);}catch(e){pushError('FX: '+(e&&e.message));}
}



function profileInPlace(fallback){
var np=null,key;
try{np=TC.Game.deviceProfile?TC.Game.deviceProfile(TC.Game.getSettings?TC.Game.getSettings():null):null;}catch(e){np=null;}
np=np||TC.Device.profile(fallback);
for(key in DEVICE.profile)if(Object.prototype.hasOwnProperty.call(DEVICE.profile,key)&& !Object.prototype.hasOwnProperty.call(np,key))delete DEVICE.profile[key];
for(key in np)if(Object.prototype.hasOwnProperty.call(np,key))DEVICE.profile[key]=np[key];
applyLevelLive(DEVICE.profile,{scene:true});
}
function setShadows(off){
GOV.shadowsOff=off;

try{if(TC.Game.setShadowsSuppressed)TC.Game.setShadowsSuppressed(off,{keepPrograms:true});}catch(e){pushError('Shadows: '+(e&&e.message));}
}






function chokeNote(now,gap){
if(!GOV.enabled||COVER.tier!==0||IDLE.cap||HOLD.on||document.hidden)return;


var settle=(TC.Device&&TC.Device.CHOKE&&TC.Device.CHOKE.settleMs)||3000;
if(!GOV.shownSince||now-GOV.shownSince<settle)return;
GOV.hitches.push({t:now,ms:gap});
if(GOV.hitches.length>24)GOV.hitches.shift();
}
function governorChoke(now,auto,qid){
var r=0,n=0,busy=0;
while(GOV.hitches.length&&now-GOV.hitches[0].t>6000)GOV.hitches.shift();


var levels=GOV.level<GOV.soft?GOV.soft+1:GOV.ladder.length;
try{r=TC.Device&&TC.Device.chokeRungs?TC.Device.chokeRungs(GOV.hitches,now,GOV.level,levels):0;}catch(e){r=0;}
if(!r)return false;
GOV.lastFps=meterFps(now,GOV.slowMs);
for(var i=0;i<GOV.hitches.length;i++)if(now-GOV.hitches[i].t<=3000){n++;busy+=GOV.hitches[i].ms;}
GOV.chokeWhy=n+' frames of '+Math.round(busy/Math.max(1,n))+' ms in 3 s';
GOV.choked=true;



if(r>0){GOV.pending='down';GOV.rungs=r;GOV.choke=true;governorApply('down',now);return true;}
var step=lowEndStep(auto);
if(step==='demote'||step==='plain')GOV.pending=step;
else if(auto&&qid==='high'&& !GOV.shadowsOff)GOV.pending='shadows';
else{GOV.hitches.length=0;return false;}
if(canDegradeNow())governorApply(GOV.pending,now);
return true;
}
function governorApply(kind,now){
GOV.pending=null;
var rungs=GOV.rungs>1?GOV.rungs:1;
GOV.rungs=1;
var choke=GOV.choke;
GOV.choke=false;
var why=GOV.why;
GOV.why='';
GOV.hitches.length=0;
if(kind==='down'&&GOV.level<GOV.ladder.length-1){


var lastRung=GOV.level>=GOV.soft?GOV.ladder.length-1:GOV.soft;

if(GOV.lastUpAt&&now-GOV.lastUpAt<GOV.upMs*1.5)GOV.upBackoff[GOV.level]=Math.min(16,(GOV.upBackoff[GOV.level]||1)*2);

GOV.level=Math.min(lastRung,GOV.level+rungs);
setRatio(GOV.ladder[GOV.level]);



if(choke){
for(var cb=0;cb<GOV.level;cb++)GOV.upBackoff[cb]=Math.max(GOV.upBackoff[cb]||1,(TC.Device.CHOKE&&TC.Device.CHOKE.upBackoff)||4);
try{renderer.render(scene,camera);}catch(eD){}
}
govLog('pixel ratio '+GOV.ladder[GOV.level]+' ('+(choke?'a choked GPU, '+GOV.chokeWhy+(GOV.level>GOV.soft?': straight to the last rung':': straight to the floor')
:why?why
:Math.round(GOV.lastFps)+' fps'+(rungs>1?', a sudden drop: two rungs':''))+(GOV.level>GOV.soft?', under the floor':'')+')');
}else if(kind==='up'&&GOV.level>0){
GOV.level--;
GOV.deepBase= -1;
GOV.lastUpAt=now;
setRatio(GOV.ladder[GOV.level]);
govLog('pixel ratio back up to '+GOV.ladder[GOV.level]+' ('+Math.round(GOV.lastFps)+' fps)');
}else if(kind==='shadows'&& !GOV.shadowsOff){
setShadows(true);
govLog('shadows off ('+Math.round(GOV.lastFps)+' fps at pixel ratio '+GOV.ladder[GOV.level]+')');
try{if(TC.UI&&TC.UI.toast)TC.UI.toast('Shadows off for smoother play',2400);}catch(e){}
}else if(kind==='capped'){


GOV.capped=Math.max(1,GOV.lastFps);
GOV.capOut=0;
GOV.capNextAt=0;
GOV.level=0;
GOV.upBackoff={};
setRatio(GOV.ladder[0]);
if(GOV.shadowsOff){setShadows(false);GOV.shadowTrialDone=true;}
govLog('frame rate capped near '+Math.round(GOV.capped)+' fps (typical frame '+Math.round(GOV.baseFps)+' fps at '+
GOV.ladder[0]+', '+Math.round(GOV.lastMedFps)+' at the floor): pixel ratio '+GOV.ladder[0]+' restored');
}else if(kind==='plain'){


var whyM=Math.round(GOV.lastFps)+' fps at '+GOV.ladder[GOV.level]+'x',prevM=GOV.ladder[GOV.level];
if(TC.Device.dropMedium(whyM)){
profileInPlace(TC.Device.detect().level);
GRADE.later=true;
try{TC.Game.markQualityDirty&&TC.Game.markQualityDirty();}catch(eQ){}
govLog('medium dropped ('+whyM+')');
governorReset(GOV.qualityId);
keepRatio(prevM);
}
}else if(kind==='demote'){

var whyD=Math.round(GOV.lastFps)+' fps at '+GOV.ladder[GOV.level]+'x',prevD=GOV.ladder[GOV.level];
if(TC.Device.demote('potato',whyD)){
profileInPlace('potato');
applyFpsCap();
govLog('demoted to potato ('+whyD+')');
governorReset(GOV.qualityId);
keepRatio(prevD);
}
}else if(kind==='floor30'){




GOV.floor30=true;
applyFpsCap();
if(!GOV.choked){
GOV.level=0;
GOV.upBackoff={};
setRatio(GOV.ladder[0]);
}
govLog('30 fps floor ('+Math.round(GOV.lastFps)+' fps at the bottom of the ladder): pixel ratio '+GOV.ladder[GOV.level]);
}else if(kind==='shadowTrial'&& !GOV.shadowsOff){
GOV.shadowTrial=Math.max(1,GOV.lastFps);
setShadows(true);
govLog('shadows off on trial ('+Math.round(GOV.lastFps)+' fps, capped)');
}
GOV.lastChange=now;
}

function governorCapped(now,auto,qid){
if(GOV.shadowTrial){
var kept=GOV.lastFps>=GOV.shadowTrial*1.15;
govLog(kept?'shadows stay off ('+Math.round(GOV.shadowTrial)+' -> '+Math.round(GOV.lastFps)+' fps)'
:'shadows back on (no gain: '+Math.round(GOV.lastFps)+' fps)');
if(kept){
GOV.capped=Math.max(GOV.capped,GOV.lastFps);
try{if(TC.UI&&TC.UI.toast)TC.UI.toast('Shadows off for smoother play',2400);}catch(e){}
}else setShadows(false);
GOV.shadowTrial=0;
GOV.shadowTrialDone=true;
GOV.lastChange=now;
return;
}
if(GOV.lastFps<GOV.slowFps&&auto&&qid==='high'&& !GOV.shadowsOff&& !GOV.shadowTrialDone){
GOV.pending='shadowTrial';
if(canDegradeNow())governorApply('shadowTrial',now);
}
}
function governor(now){
if(GOV.pending){
if(canDegradeNow()){governorApply(GOV.pending,now);return;}
if(!GOV.hitches.length)return;
}
if(now<GOV.nextCheck)return;
GOV.nextCheck=now+500;
var qid=curQualityId(),auto=isAutoQuality();
if(qid!==GOV.qualityId)governorReset(qid);
if(GOV.shadowsOff&& !auto&&canDegradeNow()){setShadows(false);govLog('shadows back on (Graphics: '+qid+')');}
if(!GOV.enabled){GOV.liveSince=0;return;}


var shown= !!TC.Game.getState&&TC.Game.getState()!=='loading'&&
!(TC.Game.isPaused&&TC.Game.isPaused())&& !document.hidden&&COVER.tier===0&& !(TC.Game.watchIdle&&TC.Game.watchIdle())&&
!IDLE.cap;
var live=shown&& !!(TC.Game.inMatch&&TC.Game.inMatch());
if(!shown){GOV.hitches.length=0;GOV.shownSince=0;}
else{
if(!GOV.shownSince)GOV.shownSince=now;
if(GOV.hitches.length&&governorChoke(now,auto,qid))return;
}
if(GOV.pending)return;
if(!live){GOV.liveSince=0;return;}
if(!GOV.liveSince){GOV.liveSince=now;return;}
var stable=now-Math.max(GOV.liveSince,GOV.lastHitch,GOV.lastChange);


var win=GOV.slowMs;
if(!GOV.capped&&stable>=GOV.slowMs/2&&stable<GOV.slowMs&&
slowRungs(meterFps(now,GOV.slowMs/2),meterMedianFps(now,GOV.slowMs/2))===2)win=GOV.slowMs/2;



if(!GOV.capped&&stable<win&&GOV.hitches.length>=2&&GOV.level<GOV.ladder.length-1&&
now-Math.max(GOV.liveSince,GOV.lastChange)>=GOV.slowMs){
var hf=meterFps(now,GOV.slowMs),hm=meterMedianFps(now,GOV.slowMs),hr=0;
try{hr=TC.Device&&TC.Device.hitchSlow?TC.Device.hitchSlow(hf,hm,GOV.hitches,now,GOV.slowFps,GOV.slowMs):0;}catch(eH){hr=0;}





if(hr){
var hTyp=hm||hf,hStep=GOV.level>=GOV.soft?lowEndStep(auto):null;
if(GOV.deepOff)hr=0;
else if(hStep){
GOV.lastFps=hf;GOV.lastMedFps=hm;
GOV.pending=hStep;
if(canDegradeNow())governorApply(hStep,now);
return;
}
else if(GOV.level>=GOV.soft&&cpuBound(hTyp))hr=0;
else if(GOV.deepBase>=0&&hTyp<Math.max(GOV.deepBase*1.2,GOV.deepBase+2)){
if(!canDegradeNow())return;
GOV.deepOff=true;
GOV.level=Math.min(GOV.level,GOV.deepFrom);
GOV.hitches.length=0;
GOV.lastChange=now;
setRatio(GOV.ladder[GOV.level]);
govLog('pixel ratio back to '+GOV.ladder[GOV.level]+' (fewer pixels did not help: '+Math.round(hTyp)+' fps typical, was '+Math.round(GOV.deepBase)+')');
return;
}
else{if(GOV.deepBase<0)GOV.deepFrom=GOV.level;GOV.deepBase=hTyp;}
}
if(hr){
GOV.lastFps=hf;GOV.lastMedFps=hm;
GOV.pending='down';GOV.rungs=hr;
GOV.why=Math.round(hf)+' fps with long frames: two rungs';
if(canDegradeNow())governorApply('down',now);
return;
}
}
if(stable>=win){
GOV.lastFps=meterFps(now,win);
if(GOV.capped&&GOV.lastFps>0){



if(now<GOV.capNextAt)return;
GOV.capNextAt=now+GOV.slowMs;
var capMed=meterMedianFps(now,GOV.slowMs)||GOV.lastFps;
GOV.capOut=capMed<=GOV.capped*0.75?GOV.capOut+1:0;
if(GOV.shadowTrial||GOV.capOut<2){governorCapped(now,auto,qid);return;}
govLog('new load under the cap ('+Math.round(capMed)+' fps typical, was ~'+Math.round(GOV.capped)+')');
GOV.capped=0;
GOV.capOut=0;
GOV.baseFps=0;
}

GOV.lastMedFps=GOV.lastFps>0&&GOV.lastFps<GOV.slowFps?meterMedianFps(now,win):0;
if(GOV.lastFps>0&&GOV.lastFps<GOV.slowFps&&(!GOV.lastMedFps||GOV.lastMedFps<GOV.slowFps*1.1)){
if(GOV.level===0&& !GOV.baseFps)GOV.baseFps=GOV.lastMedFps||GOV.lastFps;
var noGain=GOV.capCheck&&GOV.level>0&&GOV.baseFps&&(GOV.lastMedFps||GOV.lastFps)<GOV.baseFps*1.2;

var atFloor=GOV.level>=GOV.soft,typ=GOV.lastMedFps||GOV.lastFps;
var step= !atFloor?null:lowEndStep(auto);
if(!atFloor){GOV.pending='down';GOV.rungs=slowRungs(GOV.lastFps,GOV.lastMedFps)||1;}


else if(step&&(!noGain||cpuBound(GOV.lastMedFps||GOV.lastFps)))GOV.pending=step;
else if(noGain)GOV.pending='capped';
else if(auto&&qid==='high'&& !GOV.shadowsOff)GOV.pending='shadows';



else if(GOV.level<GOV.ladder.length-1&& !cpuBound(typ)&&now>=GOV.deepNextAt){
var dr=slowRungs(GOV.lastFps,GOV.lastMedFps)||1;
GOV.deepNextAt=now+GOV.slowMs;
GOV.deepStay++;
if(dr>1||GOV.deepStay>=((TC.Device&&TC.Device.DEEP&&TC.Device.DEEP.stayWindows)||2)){GOV.pending='down';GOV.rungs=dr;GOV.deepStay=0;}
}
if(GOV.pending&&canDegradeNow())governorApply(GOV.pending,now);
return;
}
GOV.deepStay=0;
GOV.deepBase= -1;
}
if(GOV.level>0&& !OSHEAT.k.holdUp&&stable>=GOV.upMs*(GOV.upBackoff[GOV.level-1]||1)){
GOV.lastFps=meterFps(now,GOV.upMs);
if(GOV.lastFps>GOV.upFps){
GOV.pending='up';
if(canDegradeNow())governorApply('up',now);
}
}
}








var PACE={ema:0,lastCb:0,parity:0,touch:null};
function touchDevice(){
if(PACE.touch===null){
var mq=function(q){try{return!!(window.matchMedia&&window.matchMedia(q).matches);}catch(e){return false;}};
PACE.touch=mq('(pointer: coarse)')&& !(mq('(hover: hover)')&&mq('(any-pointer: fine)'));
}
return PACE.touch;
}

function paceSkip(now,qid){
if(PACE.lastCb){
var d=now-PACE.lastCb;
if(d>2&&d<40)PACE.ema=PACE.ema?PACE.ema*0.94+d*0.06:d;
}
PACE.lastCb=now;

if(!(qid==='low'||touchDevice()||thermalKnobs().maxFps===60)|| !(PACE.ema>0)||PACE.ema>=9.5){PACE.parity=0;return false;}
PACE.parity^=1;
return PACE.parity===0;
}




var WORK={u:new Float32Array(900),r:new Float32Array(900),n:0,head:0,on:DEBUG,ema:0};
function workNote(u,r){
WORK.u[WORK.head]=u;WORK.r[WORK.head]=r;
WORK.head=(WORK.head+1)%WORK.u.length;
if(WORK.n<WORK.u.length)WORK.n++;
}
function workStats(){
var n=WORK.n,u=[],r=[],t=[];
for(var i=0;i<n;i++){u.push(WORK.u[i]);r.push(WORK.r[i]);t.push(WORK.u[i]+WORK.r[i]);}
var q=function(a,p){if(!a.length)return 0;a.sort(function(x,y){return x-y;});return Math.round(a[Math.min(a.length-1,Math.floor(p*a.length))]*100)/100;};
return{frames:n,updateP50:q(u,0.5),updateP95:q(u,0.95),renderP50:q(r,0.5),renderP95:q(r,0.95),
p50:q(t,0.5),p95:q(t,0.95),max:q(t,1)};
}










var COVER={tier:0,list:null,els:[],stale:true,at:0};
function alphaOf(col){
if(!col||col==='transparent')return 0;
var m= /rgba?\(([^)]*)\)/.exec(col);
if(!m)return 0;
var parts=m[1].split(/[\s,\/]+/).filter(function(x){return x!=='';});
return parts.length>=4?parseFloat(parts[3]):1;
}

function opaqueBg(cs){
if(alphaOf(cs.backgroundColor)>=0.999)return true;
var img=cs.backgroundImage||'';
if(!img||img==='none')return false;
var depth=0,cut=0;
for(var i=0;i<img.length;i++){
var c=img.charAt(i);
if(c==='(')depth++;else if(c===')')depth--;else if(c===','&&depth===0)cut=i+1;
}
var layer=img.slice(cut).trim();
if(!/^linear-gradient\(/.test(layer)|| /transparent/.test(layer))return false;
var cols=layer.match(/rgba?\([^)]*\)/g)||[];
for(var k=0;k<cols.length;k++)if(alphaOf(cols[k])<0.999)return false;
return cols.length>0;
}

function screenVerdict(el,vw,vh){
var cs=window.getComputedStyle(el);
if(parseFloat(cs.opacity)<0.999||cs.visibility==='hidden'||cs.display==='none')return-1;



if(el.getAttribute('data-cover')==='full')return 2;
var r=el.getBoundingClientRect();
if(r.left<=1&&r.top<=1&&r.right>=vw-1&&r.bottom>=vh-1&&opaqueBg(cs))return 2;
var kids=el.children;
for(var i=0;i<kids.length;i++){
var cands=[kids[i]];
for(var j=0;j<kids[i].children.length&&j<6;j++)cands.push(kids[i].children[j]);
for(var k=0;k<cands.length;k++){
var b=cands[k].getBoundingClientRect();
var w=Math.min(b.right,vw)-Math.max(b.left,0),h=Math.min(b.bottom,vh)-Math.max(b.top,0);
if(w>0&&h>0&&w*h>=0.9*vw*vh){
var ccs=window.getComputedStyle(cands[k]);
if(parseFloat(ccs.opacity)>=0.999&&opaqueBg(ccs))return 1;
}
}
}
return 0;
}
function previewShows(){
try{return!!(TC.Game.getPreviewRect&&TC.Game.getPreviewRect());}catch(e){return false;}
}
function coverTier(now){
if(!COVER.list){
var root=document.getElementById('ui-root');
if(!root)return 0;
COVER.list=root.getElementsByClassName('tc-screen');
}
var list=COVER.list,els=COVER.els,n=0,changed=COVER.stale;
for(var i=0;i<list.length;i++){
var cl=list[i].classList;
if(cl.contains('is-in')&& !cl.contains('is-leaving')){
if(els[n]!==list[i]){els[n]=list[i];changed=true;}
n++;
}
}
if(els.length!==n){els.length=n;changed=true;}
if(!n){COVER.tier=0;COVER.stale=false;return 0;}
if(changed||now-COVER.at>=1000){
COVER.stale=false;COVER.at=now;
var vw=window.innerWidth||1,vh=window.innerHeight||1,tier=0,pending=false;
for(var k=0;k<n&&tier<2;k++){
var t=screenVerdict(els[k],vw,vh);
if(t<0)pending=true;
else if(t>tier)tier=t;
}
if(pending)COVER.stale=true;
COVER.tier=tier;
}
return COVER.tier&&previewShows()?0:COVER.tier;
}



var HOLD={on:false,at:0},HOLD_MAX_MS=12000;
function holdRender(on){HOLD.on= !!on;HOLD.at=perfNow();return HOLD.on;}
function wantRender(now){
if(HOLD.on){
if(perfNow()-HOLD.at>HOLD_MAX_MS)HOLD.on=false;
else if(coverTier(now)>0)return false;
}
if(forceRender)return true;
var tier=coverTier(now);
if(tier===2)return false;
if(tier===1)return now-lastRender>=250;

if(TC.Game.isPaused&&TC.Game.isPaused())return(TC.Game.photoActive&&TC.Game.photoActive())||now-lastRender>=500;








if(TC.Game.watchIdle&&TC.Game.watchIdle())return camMoved()||now-lastRender>=IDLE_LENS_MS;
return true;
}
var IDLE_LENS_MS=2000;


var CAM_R=[NaN,0,0,0,0,0,0,0,0];
function camRead(out){
var p=camera.position,q=camera.quaternion;
out[0]=p.x;out[1]=p.y;out[2]=p.z;out[3]=q.x;out[4]=q.y;out[5]=q.z;out[6]=q.w;out[7]=camera.fov;out[8]=camera.zoom;
}
var CAM_NOW=[0,0,0,0,0,0,0,0,0];
function camMoved(){
if(!camera)return false;
camRead(CAM_NOW);
for(var i=0;i<9;i++)if(!(Math.abs(CAM_NOW[i]-CAM_R[i])<=1e-5))return true;
return false;
}
function camNote(){if(camera)camRead(CAM_R);}











var THERM=null;
var IDLE={input:0,camAt:0,cam:null,camT:0,cap:0,why:''};







var OSHEAT={status: -1,k:{status: -1,holdUp:false,stepDown:0,calmFps:0,fpsCap:0,headroomStep:0},stepped:false,at:0,
hr:null,hrStep:0,hrAt: -1e9,hrVal:NaN};
var HEADROOM_MS=10000;
var HOT_T={titleFps:0,menuFps:0,betweenFps:0,idleAfterMs:1500,calmHoldMs:400};
function osHeatRead(){
var s= -1;
if(Params.osthermal!==undefined&&Params.osthermal!=='')s=Number(Params.osthermal);
else{
try{if(window.TonkNative&&typeof window.TonkNative.thermalStatus==='function')s=Number(window.TonkNative.thermalStatus());}catch(e){s= -1;}
}
return isFinite(s)?s: -1;
}


function headroomRead(){
var h=NaN;
if(Params.headroom!==undefined&&Params.headroom!=='')h=Number(Params.headroom);
else{
try{if(window.TonkNative&&typeof window.TonkNative.thermalHeadroom==='function')h=Number(window.TonkNative.thermalHeadroom());}catch(e){h=NaN;}
}
return isFinite(h)&&h>=0?h:NaN;
}
function osHeatTick(now){
var D=TC.Device,changed=false;
if(now-OSHEAT.hrAt>=HEADROOM_MS&&D&&D.headroomStep){
OSHEAT.hrAt=now;
OSHEAT.hrVal=headroomRead();
OSHEAT.hr=D.headroomStep(OSHEAT.hr,OSHEAT.hrVal,now);
if(OSHEAT.hr.step!==OSHEAT.hrStep){OSHEAT.hrStep=OSHEAT.hr.step;changed=true;}
}
if(now-OSHEAT.at>=5000){
OSHEAT.at=now;
var s=osHeatRead();
if(s!==OSHEAT.status){OSHEAT.status=s;changed=true;}
}
if(!changed)return;
var s2=OSHEAT.status,was=OSHEAT.k;
var k=D&&D.osThermal?D.osThermal(s2):OSHEAT.k;
if(D&&D.heatKnobs)k=D.heatKnobs(k,OSHEAT.hrStep);
OSHEAT.k=k;
if(!k.stepDown)OSHEAT.stepped=false;
if(k.fpsCap!==was.fpsCap)applyFpsCap();

if(k.stepDown&& !OSHEAT.stepped&&GOV.enabled&&GOV.level<GOV.soft&& !GOV.pending){OSHEAT.stepped=true;GOV.pending='down';GOV.why='the phone is warm';}
if(renderer)govLog('OS thermal status '+s2+(OSHEAT.hrStep?', headroom '+(Math.round(OSHEAT.hr.last*100)/100)+' step '+OSHEAT.hrStep:'')+
(k.fpsCap?': 30 fps':k.stepDown?': one step down, calm states at 30':k.calmFps?': calm states at 30, no step up':k.holdUp?': no step up':''));
}
function thermalKnobs(){
if(!THERM){
try{THERM=TC.Device&&TC.Device.thermal?TC.Device.thermal():null;}catch(e){THERM=null;}
if(!THERM)return{set:'other',pxBudget:PX_BUDGET,maxFps:0,titleFps:0,menuFps:0,betweenFps:0,idleAfterMs:1500,calmCamera:0.5,calmHoldMs:400,loopRestMs:0};
}
return THERM;
}
function noteInput(){
IDLE.input=perfNow();
if(LOOPS.rested.length)loopWake();
}



var CAM_V=[0,0,0,0,0,0,0,0,0];
function cameraMotion(now){
if(!camera)return;
var T=thermalKnobs();
if(!(T.titleFps||T.menuFps||T.betweenFps||OSHEAT.k.calmFps))return;
var p=camera.position,q=camera.quaternion,c=IDLE.cam,v=CAM_V;
v[0]=p.x;v[1]=p.y;v[2]=p.z;v[3]=q.x;v[4]=q.y;v[5]=q.z;v[6]=q.w;v[7]=camera.fov;v[8]=camera.zoom;
if(!c){IDLE.cam=v.slice();IDLE.camT=now;return;}
var d=0;
for(var i=0;i<9;i++){
var x=Math.abs(v[i]-c[i])/(i===7?30:1);
if(x>d)d=x;
c[i]=v[i];
}
var dt=Math.max(0.008,(now-IDLE.camT)/1000);
IDLE.camT=now;
if(!(d/dt<=thermalKnobs().calmCamera))IDLE.camAt=now;
}

function thermalCap(now){
var T=thermalKnobs(),fps=0,why='',hot=OSHEAT.k.calmFps;

if(hot){
HOT_T.titleFps=T.titleFps||hot;HOT_T.menuFps=T.menuFps||hot;HOT_T.betweenFps=T.betweenFps||hot;
HOT_T.idleAfterMs=T.idleAfterMs;HOT_T.calmHoldMs=T.calmHoldMs;
T=HOT_T;
}
if(T.titleFps||T.menuFps||T.betweenFps){
var calm='';
if(now-IDLE.input>=T.idleAfterMs&& !forceRender&& !document.hidden){
try{calm=TC.Game.thermalCalm?TC.Game.thermalCalm():'';}catch(e){calm='';}

if(calm&&calm!=='menu'&&now-IDLE.camAt<T.calmHoldMs)calm='';
}
fps=calm==='title'?T.titleFps:calm==='menu'?T.menuFps:calm==='between'?T.betweenFps:0;
why=fps?calm:'';
}
IDLE.cap=fps;IDLE.why=why;
return fps;
}






var LOOPS={rested:[],timer:0};
var LOOP_KEEP= /^(tc-indeterminate|mg-sweep|sc-spin)$/;
function loopRest(){
var T=thermalKnobs();
if(!T.loopRestMs||document.hidden||typeof document.getAnimations!=='function')return;
var now=perfNow();
if(now-IDLE.input<T.loopRestMs)return;
var list;
try{list=document.getAnimations();}catch(e){return;}
for(var i=0;i<list.length;i++){
var a=list[i],ef=a.effect;
try{
if(a.playState!=='running'|| !ef||typeof ef.getComputedTiming!=='function'||typeof ef.updateTiming!=='function')continue;
var tm=ef.getComputedTiming();
if(tm.iterations!==Infinity||tm.currentIteration===null||tm.currentIteration===undefined)continue;
if(LOOP_KEEP.test(String(a.animationName||'')))continue;
if(!a.__tcSeen)a.__tcSeen=now;
if(now-a.__tcSeen<T.loopRestMs)continue;
var tg=ef.target;
if(tg&&tg.closest&&tg.closest('.is-busy, .mg-busy, .is-indeterminate, [data-loop]'))continue;
var n=Math.floor(tm.currentIteration)+1;
if(/alternate/.test(String(tm.direction||''))&&n%2)n++;
ef.updateTiming({iterations:n});
LOOPS.rested.push(a);
}catch(e2){}
}
}
function loopWake(){
var list=LOOPS.rested;
LOOPS.rested=[];
for(var i=0;i<list.length;i++){
var a=list[i];
try{
var tg=a.effect&&a.effect.target;
if(!tg|| !tg.isConnected||a.playState==='idle')continue;
a.effect.updateTiming({iterations:Infinity});
if(a.playState!=='running')a.play();
}catch(e){}
}
}
function thermalInit(){
var opts={capture:true,passive:true};
var ev=['pointerdown','pointermove','touchstart','touchmove','keydown','wheel'];
for(var i=0;i<ev.length;i++){try{window.addEventListener(ev[i],noteInput,opts);}catch(e){}}
IDLE.input=perfNow();

if(!LOOPS.timer)LOOPS.timer=setInterval(function(){try{wake();loopRest();osHeatTick(perfNow());}catch(e){}},1000);
}


var postRender=null;

function drawStamp(g,w,h,caption){
var k=Math.min(w,h)/1080,x=Math.round(36*k),y=Math.round(h-40*k);
g.save();
g.lineJoin='round';
g.font=Math.round(64*k)+'px "Lilita One", "Arial Black", Impact, sans-serif';
g.textBaseline='alphabetic';
var lw=Math.max(3,Math.round(9*k));
g.lineWidth=lw;g.strokeStyle='#0E1210';g.strokeText('CAP!',x,y-34*k);
g.fillStyle='#C8F03C';g.fillText('CAP!',x,y-34*k);
var tw=g.measureText('CAP!').width;
g.font=Math.round(24*k)+'px "Lilita One", "Arial Black", Impact, sans-serif';
var cw=g.measureText('CRICKET').width+18*k;
g.fillStyle='#B81E2A';g.strokeStyle='#0E1210';g.lineWidth=Math.max(2,Math.round(3*k));
g.beginPath();g.moveTo(x+tw+8*k,y-86*k);g.lineTo(x+tw+8*k+cw,y-86*k);g.lineTo(x+tw+cw,y-60*k);g.lineTo(x+tw,y-60*k);g.closePath();g.fill();g.stroke();
g.fillStyle='#F4ECD8';g.fillText('CRICKET',x+tw+13*k,y-65*k);
if(caption){
g.font='700 '+Math.round(22*k)+'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
g.fillStyle='rgba(14,18,16,0.6)';g.fillText(String(caption).slice(0,64),x+2*k,y+2*k);
g.fillStyle='#F4ECD8';g.fillText(String(caption).slice(0,64),x,y);
}
g.restore();
}


function capture(o){
o=o||{};
if(!renderer|| !scene|| !camera)return null;
try{
renderer.render(scene,camera);
lastRender=perfNow();
var src=renderer.domElement,w=o.width||src.width,h=o.height||src.height;
var cv=document.createElement('canvas');
cv.width=w;cv.height=h;
var g=cv.getContext('2d');
if(o.filter&&'filter'in g)g.filter=o.filter;
g.drawImage(src,0,0,w,h);
if('filter'in g)g.filter='none';
if(o.vignette){
var r=Math.max(w,h),gr=g.createRadialGradient(w/2,h/2,r*0.3,w/2,h/2,r*0.74);
gr.addColorStop(0,'rgba(11,23,51,0)');gr.addColorStop(1,'rgba(11,23,51,0.55)');
g.fillStyle=gr;g.fillRect(0,0,w,h);
}
if(o.stamp)drawStamp(g,w,h,o.caption);
return{canvas:cv};
}catch(e){pushError('capture: '+(e&&e.message?e.message:e));return null;}
}




























var SHADERS={check:true,par:null,hadPar:false,limits:{}},LINK_WAIT_MS=2000,LINK_CAP=1;
var TOUCH_QUIET_MS=300,TOUCH_HOLD_MAX_MS=1000;
var TOUCH={at: -1e9,down:0};


function touchHold(sinceTouchMs,down,heldMs,quietMs,maxMs){
if(!(heldMs<maxMs))return false;
return down>0||sinceTouchMs<quietMs;
}
function touchWatch(){
var on=function(e){
TOUCH.at=perfNow();
if(e&&e.touches)TOUCH.down=e.touches.length;
else if(e&&e.type==='pointerdown')TOUCH.down=1;
else if(e&&(e.type==='pointerup'||e.type==='pointercancel'))TOUCH.down=0;
};
['touchstart','touchmove','touchend','touchcancel','pointerdown','pointerup','pointercancel'].forEach(function(t){
try{window.addEventListener(t,on,{capture:true,passive:true});}catch(e){}
});
}


function linkGate(pending,waitedMs,cap,maxMs){
if(!(pending>=cap))return'go';
return waitedMs<maxMs?'wait':'off';
}















var PIN_MAX=128,PINS={n:0};
var LINK_SLOW_MS=60,LINK_REST_MAX_MS=250;

function linkRest(linkMs,slowMs,maxMs){
if(!(linkMs>=slowMs))return 0;
return Math.min(maxMs,Math.round(linkMs/2));
}

function pinPrograms(){
var list=renderer&&renderer.info.programs?renderer.info.programs:[];
for(var i=0;i<list.length&&PINS.n<PIN_MAX;i++){
var p=list[i];
if(!p||p.__tcPin)continue;
p.__tcPin=true;p.usedTimes++;PINS.n++;
}
return PINS.n;
}
function shaderSetup(){
var gl=renderer.getContext();
SHADERS.check=shaderChecks(window,Params,DEBUG);
try{renderer.debug.checkShaderErrors=SHADERS.check;}catch(e){}
try{SHADERS.par=gl.getExtension('KHR_parallel_shader_compile')||null;}catch(e){SHADERS.par=null;}
SHADERS.hadPar= !!SHADERS.par;
touchWatch();
try{
var pr=gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE);
if(pr&&pr.length>1&&pr[1]>0)SHADERS.limits.pointSizeMax=pr[1];
}catch(e){}
}

function shaderChecks(w,p,debug){
if(debug||p.shadercheck==='1'||labWanted(w,p))return true;
if(p.shadercheck==='0')return false;
return!!(w.navigator&&w.navigator.webdriver);
}
function deferLinks(){return!!SHADERS.par&& !SHADERS.check;}

function linksPending(){
var list=renderer&&renderer.info.programs?renderer.info.programs:[],gl=renderer.getContext(),n=0;
for(var i=0;i<list.length;i++){
var p=list[i];
if(!p||p.__tcLinked)continue;
var st=true;
try{st=gl.getProgramParameter(p.program,0x91B1);}catch(e){st=true;}
if(st===false)n++;else p.__tcLinked=true;
}
return n;
}








function programCount(){return renderer&&renderer.info.programs?renderer.info.programs.length:0;}
function warmup(extra,opts){
if(!renderer|| !scene|| !camera)return{programs:0,ms:0};
var t0=perfNow(),n0=programCount();
if(opts&&opts.visibleOnly){
try{renderer.info.reset();renderer.render(scene,camera);lastRender=perfNow();}
catch(e0){pushError('Warm-up: '+(e0&&e0.message?e0.message:e0));}
return{programs:programCount()-n0,ms:Math.round(perfNow()-t0)};
}
var vis=[],cull=[],added=[];
(extra||[]).forEach(function(o){if(o&& !o.parent){scene.add(o);added.push(o);}});
scene.traverse(function(o){
if(!o.visible){vis.push(o);o.visible=true;}
if(o.frustumCulled){cull.push(o);o.frustumCulled=false;}
});
try{
if(!(opts&&opts.skipCompile))renderer.compile(scene,camera);
renderer.info.reset();
renderer.render(scene,camera);
}catch(e){
pushError('Warm-up: '+(e&&e.message?e.message:e));
}finally{
for(var i=0;i<vis.length;i++)vis[i].visible=false;
for(var j=0;j<cull.length;j++)cull[j].frustumCulled=true;
for(var k=0;k<added.length;k++)scene.remove(added[k]);


try{renderer.info.reset();renderer.render(scene,camera);lastRender=perfNow();}catch(e2){forceRender=true;}
}
pinPrograms();
var out={programs:programCount()-n0,ms:Math.round(perfNow()-t0)};
if(DEBUG)TC.log('warm-up: '+out.programs+' programs, '+out.ms+' ms');
return out;
}

















var DRAWN=typeof WeakSet==='function'?{geo:new WeakSet(),mat:new WeakSet()}:null,PASS_WEIGHT=160;
function unitDrawn(unit){
if(!DRAWN)return false;
var all=true;
unit.traverse(function(o){
if(!all|| !o.material)return;
if(o.geometry&& !DRAWN.geo.has(o.geometry)){all=false;return;}
var ms=Array.isArray(o.material)?o.material:[o.material];
for(var k=0;k<ms.length;k++)if(ms[k]&& !DRAWN.mat.has(ms[k])){all=false;return;}
});
return all;
}
function noteDrawn(unit){
if(!DRAWN)return;
unit.traverse(function(o){
if(!o.material)return;
if(o.geometry)DRAWN.geo.add(o.geometry);
var ms=Array.isArray(o.material)?o.material:[o.material];
for(var k=0;k<ms.length;k++)if(ms[k])DRAWN.mat.add(ms[k]);
});
}
function warmupSteps(extra,opts){
var compileOnly= !!(opts&&opts.compileOnly);



var visibleOnly= !!(opts&&opts.visibleOnly);
var t0=perfNow(),n0=programCount(),list=[],i=0,done=false,cur=null,fake=null,spent=0;
var units=visibleOnly?[]:null,u=0,passes=0,skipped=0;


if(GRADE.later&& !visibleOnly&& !compileOnly){try{gradeSync();}catch(eG){pushError('Grade: '+(eG&&eG.message));}}
var defer=deferLinks(),linkAt=0,linkWaitMs=0,resolved=0;
var gate={at:0,n: -1,off:false,held:0,holdAt:0};
var rest={until:0,ms:0,n:0,slowest:0};
var seen=typeof WeakSet==='function'?new WeakSet():null,seenList=[];
var fresh=function(m){return!!m&&(seen? !seen.has(m):seenList.indexOf(m)<0);};
var mark=function(m){if(seen)seen.add(m);else seenList.push(m);};
var extras=(extra||[]).filter(function(o){return o&& !o.parent;});
if(renderer&&scene&&camera){
if(visibleOnly)scene.traverseVisible(function(o){if(o.material)list.push(o);});
else scene.traverse(function(o){if(o.material)list.push(o);});
extras.forEach(function(o){o.traverse(function(x){if(x.material)list.push(x);});});
}
function stage(){
var lights=[];
scene.traverseVisible(function(o){if(o.isLight)lights.push(o);});
fake=Object.create(scene);
fake.traverseVisible=function(cb){for(var k=0;k<lights.length;k++)cb(lights[k]);};
fake.traverse=function(cb){if(cur)cb(cur);};
}

function drawUnit(units){
var vis=[],cull=[],added=[];
units.forEach(function(unit){
if(!unit.parent){scene.add(unit);added.push(unit);}
unit.traverse(function(o){
if(!o.visible){vis.push(o);o.visible=true;}
if(o.frustumCulled){cull.push(o);o.frustumCulled=false;}
});
});

try{renderer.info.reset();renderer.render(scene,camera);}
finally{
for(var a=0;a<vis.length;a++)vis[a].visible=false;
for(var b=0;b<cull.length;b++)cull[b].frustumCulled=true;
for(var c=0;c<added.length;c++)scene.remove(added[c]);
}
}

function weight(unit){var n=0;unit.traverse(function(x){if(x.material)n++;});return n;}
function hasMaterial(o){var any=false;o.traverse(function(x){if(x.material)any=true;});return any;}
return{
step:function(budgetMs){
if(done)return true;
if(!renderer|| !scene|| !camera){done=true;return true;}
var s0=perfNow(),budget=budgetMs>0?budgetMs:40;

if(touchHold(s0-TOUCH.at,TOUCH.down,gate.held+(gate.holdAt?s0-gate.holdAt:0),TOUCH_QUIET_MS,TOUCH_HOLD_MAX_MS)){
if(!gate.holdAt)gate.holdAt=s0;
return false;
}
if(gate.holdAt){gate.held+=s0-gate.holdAt;gate.holdAt=0;}
if(s0<rest.until)return false;
try{
if(!fake)stage();
while(i<list.length){

if(defer&& !gate.off&&(gate.at||gate.n!==programCount())){
var g=linkGate(linksPending(),gate.at?perfNow()-gate.at:0,LINK_CAP,LINK_WAIT_MS);
if(g==='wait'){if(!gate.at)gate.at=perfNow();spent+=perfNow()-s0;return false;}
if(g==='off'){gate.off=true;SHADERS.par=null;pushError('Warm-up: links not reported done after '+LINK_WAIT_MS+' ms; parallel links off');}
gate.at=0;gate.n=programCount();
}
var o=list[i++],mats=Array.isArray(o.material)?o.material:[o.material],any=false;
for(var k=0;k<mats.length;k++)if(fresh(mats[k])){any=true;mark(mats[k]);}
if(!any)continue;
cur=o;

renderer.__tcDeferLink=defer&& !gate.off;
var c0=perfNow(),pn=programCount();
try{renderer.compile(fake,camera);}catch(e1){}
finally{renderer.__tcDeferLink=false;}
cur=null;

if(!(defer&& !gate.off)&&programCount()>pn){
var lm=perfNow()-c0,rm=linkRest(lm,LINK_SLOW_MS,LINK_REST_MAX_MS);
if(lm>rest.slowest)rest.slowest=lm;
if(rm>0){rest.until=perfNow()+rm;rest.ms+=rm;rest.n++;spent+=perfNow()-s0;return false;}
}
if(perfNow()-s0>=budget){spent+=perfNow()-s0;return false;}
}



if(defer){
if(!linkAt)linkAt=perfNow();
if(!linkWaitMs){
var waiting=linksPending()>0;
if(waiting&&perfNow()-linkAt<LINK_WAIT_MS){spent+=perfNow()-s0;return false;}
linkWaitMs=Math.max(1,Math.round(perfNow()-linkAt));

if(waiting){SHADERS.par=null;if(!gate.off)pushError('Warm-up: links not reported done after '+LINK_WAIT_MS+' ms; parallel links off');}
}
var progs=renderer.info.programs||[];
while(resolved<progs.length){
var pg=progs[resolved++];
try{if(pg&&pg.getUniforms)pg.getUniforms();}catch(eU){}
if(perfNow()-s0>=budget&&resolved<progs.length){spent+=perfNow()-s0;return false;}
}
}
if(compileOnly){cur=null;fake=null;done=true;pinPrograms();spent+=perfNow()-s0;return true;}
if(!units){
units=[];
scene.children.forEach(function(c){if(hasMaterial(c))units.push(c);});
extras.forEach(function(x){units.push(x);});
return(spent+=perfNow()-s0,false);
}
while(u<units.length){


var batch=[],wsum=0;
while(u<units.length){
var unit=units[u];
if((unit.parent&&unit.parent!==scene)||unitDrawn(unit)){u++;if(!(unit.parent&&unit.parent!==scene))skipped++;continue;}
var wt=weight(unit);
if(batch.length&&wsum+wt>PASS_WEIGHT)break;
batch.push(unit);wsum+=wt;u++;
if(wsum>PASS_WEIGHT)break;
}
if(!batch.length)continue;
try{drawUnit(batch);batch.forEach(noteDrawn);passes++;}catch(e2){pushError('Warm-up: '+(e2&&e2.message?e2.message:e2));}
if(perfNow()-s0>=budget){spent+=perfNow()-s0;return false;}
}

renderer.info.reset();renderer.render(scene,camera);lastRender=perfNow();
}catch(e){
pushError('Warm-up: '+(e&&e.message?e.message:e));
}
cur=null;fake=null;done=true;
pinPrograms();
spent+=perfNow()-s0;
if(DEBUG)TC.log('warm-up (sliced): '+(programCount()-n0)+' programs, '+Math.round(spent)+' ms of work over '+Math.round(perfNow()-t0)+' ms');
return true;
},
programs:function(){return programCount()-n0;},
ms:function(){return Math.round(spent);},
passes:function(){return{drawn:passes,skipped:skipped,linkWaitMs:linkWaitMs,deferred:defer,rests:rest.n,restMs:rest.ms,slowestLinkMs:Math.round(rest.slowest)};}
};
}







var labHook=null;
function labWanted(w,p){
if(w.TonkLab&&typeof w.TonkLab.labVersion==='function')return true;
return!w.TonkNative&& !w.TC_RELEASE&&p.perflab!==undefined&&p.perflab!=='0';
}
function labLoad(){
try{
if(!labWanted(window,Params))return;
var files=['src/lab.js','src/ui-lab.js'],i=0;
var next=function(){
if(i>=files.length)return;
var el=document.createElement('script');
el.src=files[i++];
el.onload=next;
el.onerror=function(){pushError('lab: '+el.src+' did not load');};
document.head.appendChild(el);
};
next();
}catch(e){}
}


var last=0,lastRender=0;
var loopErrors=0;


var FPS_CAP=Number(Params.fpsCap)>=5?Number(Params.fpsCap):0,lastCapped=0,APP_CAP=0,GOV_FPS=null;
function applyFpsCap(){
APP_CAP=(DEVICE.profile&&DEVICE.profile.fpsCap===30)||GOV.floor30||OSHEAT.k.fpsCap===30?30:0;
if(!GOV_FPS)GOV_FPS={slow:GOV.slowFps,up:GOV.upFps};
GOV.slowFps=APP_CAP?Math.min(GOV_FPS.slow,25):GOV_FPS.slow;
GOV.upFps=APP_CAP?Math.min(GOV_FPS.up,29):GOV_FPS.up;
}
function perfNow(){return(window.performance&&performance.now)?performance.now():Date.now();}



var asleep=false;
function wake(){
if(!asleep|| !running||document.hidden)return;
asleep=false;
last=0;
forceRender=true;



requestAnimationFrame(function(){requestAnimationFrame(loop);});
}





function frameTime(ts,tNow){return typeof ts==='number'&&ts>0&&ts<=tNow+2&&tNow-ts<50?ts:tNow;}
function loop(ts){
if(!running)return;
var tNow=perfNow(),now=frameTime(ts,tNow);
if(document.hidden){asleep=true;last=now;METER.raf=0;return;}
requestAnimationFrame(loop);
longNote(now);
if(!last)last=now;
var qid=curQualityId();
var cap=FPS_CAP||APP_CAP,idle=thermalCap(now);
if(idle&&(!cap||idle<cap))cap=idle;
if(cap){
if(now-lastCapped<1000/cap-1.5)return;
lastCapped=now;
}else if(paceSkip(now,qid))return;
var raw=(now-last)/1000;
last=now;
var dt=Math.min(0.05,Math.max(0,raw));
try{
renderer.info.reset();
TC.Game.update(dt,now);
cameraMotion(now);
var tU=perfNow();
if(wantRender(now)){
forceRender=false;
if(GRADE.on)gradeTick(now);
renderer.render(scene,camera);
camNote();
if(postRender){try{postRender(renderer.domElement,now);}catch(ePR){postRender=null;pushError('postRender: '+ePR.message);}}
var tR=perfNow();


var wk=tR-tNow;
WORK.ema=WORK.ema?WORK.ema*0.95+Math.min(wk,100)*0.05:wk;
if(WORK.on)workNote(tU-tNow,tR-tU);
lastRender=now;
meterNote(now);
METER.calls=renderer.info.render.calls;
METER.triangles=renderer.info.render.triangles;
}
}catch(e){
loopErrors++;
if(loopErrors<5){pushError('Frame: '+(e&&e.message?e.message:e));if(window.console)console.error('[TC.main] frame',e);}
}
if(now-METER.lastPush>=250){
METER.lastPush=now;
var m=meterRead(now);
m.calls=METER.calls;
m.triangles=METER.triangles;
if(TC.Game.debugSetStats)TC.Game.debugSetStats(m);
if(dbgEl)updateDebugOverlay();
}
try{governor(now);}catch(e2){
loopErrors++;
if(loopErrors<5)pushError('Quality: '+(e2&&e2.message?e2.message:e2));
}

if(labHook){try{labHook(now,tNow,tU||0,tR||0);}catch(eL){labHook=null;pushError('lab: '+(eL&&eL.message?eL.message:eL));}}
}


function buildDebugOverlay(){
dbgEl=css(document.createElement('div'),{
position:'fixed',left:'50%',top:'calc(var(--sat, env(safe-area-inset-top, 0px)) + 2px)',transform:'translateX(-50%)',zIndex:'98',
background:'rgba(14,18,16,0.72)',color:'#C8F03C',font:'11px/1.3 monospace',padding:'2px 8px',borderRadius:'6px',
pointerEvents:'none',whiteSpace:'nowrap'
});
document.body.appendChild(dbgEl);
if(errors.length)renderErrors();
}

function updateDebugOverlay(){
var st='',s=null;
try{st=TC.Game.getState?TC.Game.getState():'';s=TC.Game.getStats?TC.Game.getStats():null;}catch(e){}
if(!s)s=meterRead((window.performance&&performance.now)?performance.now():Date.now());
var qid=curQualityId();
dbgEl.textContent=s.fps+' fps · '+(s.frameMs||0)+' ms (worst '+(s.worstMs||0)+') · '+(s.calls||0)+' calls · '+
Math.round((s.triangles||0)/1000)+'k tris · pr '+renderer.getPixelRatio()+'/'+(window.devicePixelRatio||1)+' · '+qid+
(GOV.shadowsOff?' (no shadows)':'')+' · '+st;
}


TC.Main={


savesNotice:function(){try{savesNotice();}catch(e){pushError('Saves notice: '+(e&&e.message?e.message:e));}},






savesScreen:{
show:function(o){
var box=bootScreen(o||{}),h1=o&&o.lead&&box?box.querySelector('#tc-saves-h'):null;
if(h1&&h1.parentNode)h1.parentNode.insertBefore(bootButton(o.lead),h1.nextSibling);
return box;
},
close:function(){bootClose();},
confirm:function(title,line,yes,yesLabel,back,tail){bootConfirm(title,line,yes,yesLabel,back,tail);},
card:function(tag,lime,big,lines){
var card=bootEl('div',{width:'100%',boxSizing:'border-box',marginTop:'12px',padding:'12px 14px',background:NAVY2,
border:'2px solid '+(lime?LIME:'rgba(244,236,216,0.55)'),borderRadius:'12px',textAlign:'left',boxShadow:'0 4px 0 '+INK});
card.appendChild(bootEl('div',{font:'800 12px/1.2 '+F_COND,letterSpacing:'.16em',color:lime?LIME:MUTED},tag));
if(big)card.appendChild(bootEl('div',{marginTop:'4px',font:'20px/1.1 '+F_HEAD,color:CREAM},big));
(lines||[]).forEach(function(t,i){
if(t)card.appendChild(bootEl('div',{marginTop:i?'2px':'6px',font:i?'600 13px/1.3 '+F_BODY:'700 16px/1.3 '+F_COND,letterSpacing:i?'0':'.04em',color:i?MUTED:CREAM},t));
});
return card;
},


heading:function(big,small){
var el=bootEl('div',{width:'100%',boxSizing:'border-box',marginTop:'26px',paddingBottom:'6px',borderBottom:'2px solid rgba(244,236,216,0.35)',
display:'flex',flexWrap:'wrap',alignItems:'baseline',justifyContent:'space-between',columnGap:'12px',rowGap:'2px',textAlign:'left'});
el.setAttribute('role','heading');
el.setAttribute('aria-level','2');
el.className='tc-saves-sec';
el.appendChild(bootEl('span',{font:'800 15px/1.2 '+F_COND,letterSpacing:'.16em',color:AMBER},big));
if(small)el.appendChild(bootEl('span',{font:'700 13px/1.2 '+F_COND,letterSpacing:'.1em',color:MUTED},small));
return el;
},
isOpen:function(){return!!(BOOT.layer&&BOOT.layer.parentNode);},
when:function(ms){return whenOf(ms);}
},

capture:function(o){return capture(o);},

drawStamp:function(g,w,h,caption){drawStamp(g,w,h,caption);},

setPostRender:function(fn){postRender=typeof fn==='function'?fn:null;},

canvas:function(){return renderer?renderer.domElement:null;},

frameWork:workStats,


setFrameHook:function(fn){labHook=typeof fn==='function'?fn:null;return!!labHook;},

rendererInfo:function(){
if(!renderer)return null;
var inf=renderer.info;
return{calls:METER.calls|0,triangles:METER.triangles|0,geometries:inf.memory.geometries|0,textures:inf.memory.textures|0,
programs:inf.programs?inf.programs.length:0,pixelRatio:renderer.getPixelRatio()};
},
frameWorkReset:function(){WORK.n=0;WORK.head=0;WORK.on=true;return true;},



programList:function(){
if(!renderer|| !renderer.info.programs)return[];
var by={},out=[];
var note=function(o){
var ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];
for(var k=0;k<ms.length;k++){
var prs=null,nm='',q=o;
try{prs=renderer.properties.get(ms[k]).programs;}catch(e){prs=null;}
if(!prs|| !prs.forEach)continue;
while(q&& !nm){nm=q.name||'';q=q.parent;}
var tag=(nm||o.type)+' / '+(ms[k].name||ms[k].type);
prs.forEach(function(pr){
var l=by[pr.id]||(by[pr.id]=[]);
if(l.length<6&&l.indexOf(tag)<0)l.push(tag);
});
}
};
if(scene)scene.traverse(note);
for(var i=0;i<renderer.info.programs.length;i++){
var p=renderer.info.programs[i];
out.push({id:p.id,name:p.name,used:p.usedTimes,key:String(p.cacheKey),users:by[p.id]||[]});
}
return out;
},

gradeState:function(){
var r3=function(a){return a.map(function(v){return Math.round(v*1000)/1000;});};
return{on:GRADE.on,cur:r3(GRADE.cur),target:r3(GRADE.tgt),hold:GRADE.hold,toneMapping:renderer?renderer.toneMapping:null};
},

gradeHold:function(look){
GRADE.hold=look==='off'||GRADE_LOOKS[look]?look:null;
GRADE.at=0;GRADE.last=0;
forceRender=true;
return GRADE.on;
},

warmup:function(extra,opts){return warmup(extra,opts);},

warmupSteps:function(extra,opts){return warmupSteps(extra,opts);},

holdRender:function(on){return holdRender(on);},

glLimits:function(){return SHADERS.limits;},


shaderState:function(){
var gl=null;
try{gl=renderer?renderer.getContext():null;}catch(e){gl=null;}
return{checks:SHADERS.check,parallel:SHADERS.hadPar,deferred:deferLinks(),pending:renderer&&SHADERS.par?linksPending():null,
webgl2: !!(gl&&typeof window.WebGL2RenderingContext==='function'&&gl instanceof window.WebGL2RenderingContext)};
},

pinState:function(){return{pinned:PINS.n,max:PIN_MAX,held:programCount()};},
_linkRest:linkRest,

_shaderChecks:shaderChecks,


coverTier:function(){return COVER.tier;},


coverChanged:function(){COVER.stale=true;forceRender=true;},


longFrames:function(){var w=Math.round(METER.lw);METER.lw=0;return{n:METER.long,worst:w};},

adaptiveTune:function(o){
o=o||{};
if(Number(o.slowFps)>0)GOV.slowFps=Number(o.slowFps);
if(Number(o.upFps)>0)GOV.upFps=Number(o.upFps);
if(Number(o.slowMs)>=500)GOV.slowMs=Number(o.slowMs);
if(Number(o.upMs)>=1000)GOV.upMs=Number(o.upMs);
if(typeof o.enabled==='boolean')GOV.enabled=o.enabled;
if(typeof o.capCheck==='boolean')GOV.capCheck=o.capCheck;
if(Number(o.fpsCap)>=0)FPS_CAP=Number(o.fpsCap)>=5?Number(o.fpsCap):0;

if(o.level!==undefined&&Number(o.level)>=0&&Number(o.level)<GOV.ladder.length){GOV.level=Math.round(Number(o.level));GOV.pending=null;setRatio(GOV.ladder[GOV.level]);GOV.lastChange=perfNow();}
GOV.nextCheck=0;
return TC.Main.adaptiveState();
},
adaptiveState:function(){
var gl=null;
try{gl=renderer?renderer.getContext():null;}catch(e){gl=null;}
return{
enabled:GOV.enabled,auto:isAutoQuality(),qualityId:renderer?curQualityId():null,
slowFps:GOV.slowFps,upFps:GOV.upFps,slowMs:GOV.slowMs,upMs:GOV.upMs,
ladder:GOV.ladder.slice(),level:GOV.level,soft:GOV.soft,deepStay:GOV.deepStay,deepOff:GOV.deepOff,pending:GOV.pending,lastFps:Math.round(GOV.lastFps*10)/10,
upBackoff:JSON.parse(JSON.stringify(GOV.upBackoff)),shadowsOff:GOV.shadowsOff,log:GOV.log.slice(),
capCheck:GOV.capCheck,baseFps:Math.round(GOV.baseFps*10)/10,lastMedFps:Math.round(GOV.lastMedFps*10)/10,
capped:Math.round(GOV.capped*10)/10,
shadowTrial:Math.round(GOV.shadowTrial*10)/10,shadowTrialDone:GOV.shadowTrialDone,
pixelRatio:renderer?renderer.getPixelRatio():null,pixelRatioCap:PR_CAP,devicePixelRatio:window.devicePixelRatio||1,
drawingBuffer:gl?[gl.drawingBufferWidth,gl.drawingBufferHeight]:null,
antialias:gl&&gl.getContextAttributes? !!gl.getContextAttributes().antialias:null,
shadows:renderer? !!renderer.shadowMap.enabled:null,
fpsCap:FPS_CAP||APP_CAP,floor30:GOV.floor30,workEmaMs:Math.round(WORK.ema*100)/100,
tier:DEVICE.profile?DEVICE.profile.tier:null,
profile:DEVICE.profile?JSON.parse(JSON.stringify(DEVICE.profile)):null,
device:TC.Device&&TC.Device.detect?(function(){try{var d=TC.Device.detect();return{tier:d.tier,level:d.level,gpu:d.gpu,forced:d.forced,reasons:d.reasons};}catch(e){return null;}})():null,

shaders:TC.Main.shaderState(),
pacing:{refreshMs:Math.round(PACE.ema*100)/100,touch:touchDevice(),halved:PACE.ema>0&&PACE.ema<9.5&&(curQualityId()==='low'||touchDevice()||thermalKnobs().maxFps===60)},

thermal:{knobs:JSON.parse(JSON.stringify(thermalKnobs())),os:JSON.parse(JSON.stringify(OSHEAT.k)),headroom:{now:isFinite(OSHEAT.hrVal)?OSHEAT.hrVal:null,step:OSHEAT.hrStep},cap:IDLE.cap,why:IDLE.why,inputAgoMs:Math.round(perfNow()-IDLE.input),
cameraCalmMs:Math.round(perfNow()-IDLE.camAt),loopsResting:LOOPS.rested.length,asleep:asleep},
saves:TC.Saves&&TC.Saves.stats?(function(){
try{
var st=TC.Saves.stats();
st.gate={waitedMs:GATE.waitedMs,mode:GATE.mode,kind:GATE.kind,readyMs:GATE.readyMs,screens:GATE.screens,retries:GATE.retries,found:GATE.found};
if(TC.Saves.status)st.status=TC.Saves.status();
return st;
}catch(e){return null;}
})():null
};
}
};


function start(){
try{boot();}catch(e){
if(window.console)console.error('[TC.main] boot crashed',e);
pushError('Boot crashed: '+(e&&e.message?e.message:e));
showFatal('Matchday Cricket crashed while starting.','Close the game and open it again.',e&&e.message);
}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);
else start();
})(window.TC=window.TC||{});
