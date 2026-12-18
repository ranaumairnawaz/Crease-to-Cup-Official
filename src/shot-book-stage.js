














(function(TC){
'use strict';
var THREE=window.THREE;
var S={scene:null,cam:null,rt:null,buf:null,img:null,chars:{},jobs:{},run:null,frames:0};

function renderer(){
var G=TC.Game;
try{var w=G&&typeof G.world==='function'?G.world():null;return w&&w.renderer?w.renderer:null;}catch(e){return null;}
}
function lowEnd(){try{return document.documentElement.classList.contains('tier-lowend');}catch(e){return false;}}
function reducedMotion(){try{return!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(e){return false;}}
function hasClip(n){var C=TC.Characters&&TC.Characters.CLIPS;return!!(C&&n&&Object.prototype.hasOwnProperty.call(C,n)&&C[n]);}
function dur(n){var C=TC.Characters&&TC.Characters.CLIPS;return C&&C[n]&&C[n].duration>0?C[n].duration:1;}
function contactT(n){var C=TC.Characters&&TC.Characters.CLIPS,ev=C&&C[n]&&C[n].events;return ev&&typeof ev.contact==='number'?ev.contact:ev&&typeof ev.release==='number'?ev.release:dur(n)*0.5;}


function clipFor(e){
if(!e)return'defend';
if(e.cheeky&&TC.BatAdv&&typeof TC.BatAdv.clipFor==='function'){try{return TC.BatAdv.clipFor(e.id);}catch(er){}}
if(hasClip(e.clip))return e.clip;
return e.kind==='ball'?'bowl':'defend';
}



function mat(c){return new THREE.MeshLambertMaterial({color:new THREE.Color(c).convertSRGBToLinear()});}



var SKY={top:0x8CC4E6,low:0xDCEBDD,trees:0x2C5E33,net:'rgba(244,236,216,0.95)'};
function backdrop(sc){

var g=new THREE.CylinderGeometry(52,52,40,24,2,true),pos=g.attributes.position,cols=[];
var top=new THREE.Color(SKY.top).convertSRGBToLinear(),low=new THREE.Color(SKY.low).convertSRGBToLinear(),c=new THREE.Color();
for(var i=0;i<pos.count;i++){
var k=Math.max(0,Math.min(1,(pos.getY(i)+6)/26));
c.copy(low).lerp(top,k);
cols.push(c.r,c.g,c.b);
}
g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
var sky=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,depthWrite:false}));
sky.position.set(0.42,14,-10);
sky.renderOrder= -1;
sc.add(sky);

var n=30,tm=new THREE.InstancedMesh(new THREE.ConeGeometry(2.2,6,6),mat(SKY.trees),n),m=new THREE.Matrix4(),q=new THREE.Quaternion();
var sv=new THREE.Vector3(),pv=new THREE.Vector3();
for(var j=0;j<n;j++){
var a=j/n*Math.PI*2+(j%3)*0.05,s=0.8+((j*7)%5)*0.12,r=41+((j*5)%4)*1.2;
pv.set(0.42+Math.cos(a)*r,3*s-0.2,-10+Math.sin(a)*r);
sv.set(s,s,s);
m.compose(pv,q,sv);
tm.setMatrixAt(j,m);
}
tm.instanceMatrix.needsUpdate=true;
sc.add(tm);
}

function nets(sc){
var cv=document.createElement('canvas');
cv.width=cv.height=64;
var x=cv.getContext('2d');
x.strokeStyle=SKY.net;
x.lineWidth=3;
x.beginPath();
x.moveTo(0,0);x.lineTo(64,64);x.moveTo(64,0);x.lineTo(0,64);
x.stroke();
var mk=function(w,h){
var t=new THREE.CanvasTexture(cv);
t.wrapS=t.wrapT=THREE.RepeatWrapping;
t.repeat.set(w/0.3,h/0.3);
t.encoding=THREE.sRGBEncoding;
return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0.5,depthWrite:false,side:THREE.DoubleSide}));
};
var grp=new THREE.Group(),H=3.4,L=9;
var back=mk(3.8,H);
back.position.set(0.42,H/2,2.6);
grp.add(back);
[-1.48,2.32].forEach(function(sx){
var side=mk(L,H);
side.rotation.y=Math.PI/2;
side.position.set(sx,H/2,2.6-L/2);
grp.add(side);
});
sc.add(grp);
return grp;
}
function scene(){
if(S.scene)return S;
var sc=new THREE.Scene();
sc.add(new THREE.HemisphereLight(0xFFF4E2,0x51653F,0.9));
var key=new THREE.DirectionalLight(0xFFFFFF,0.9);
key.position.set(2.5,4,-3);
sc.add(key);
var rim=new THREE.DirectionalLight(0xCFE2FF,0.3);
rim.position.set(-2,2,3);
sc.add(rim);
var turf=new THREE.Mesh(new THREE.CircleGeometry(56,48),mat(0x2F7A35));
turf.rotation.x= -Math.PI/2;
turf.position.z= -10;
sc.add(turf);
backdrop(sc);
var strip=new THREE.Mesh(new THREE.PlaneGeometry(3.05,29),mat(0xC9B27C));
strip.rotation.x= -Math.PI/2;
strip.position.set(0.42,0.004,-9.5);
sc.add(strip);
var line=mat(0xF4ECD8),crease=new THREE.Mesh(new THREE.PlaneGeometry(3.05,0.05),line);
crease.rotation.x= -Math.PI/2;
crease.position.set(0.42,0.008,-0.61);
sc.add(crease);
var crease2=crease.clone();
crease2.position.z= -20.48;
sc.add(crease2);

var stumps=new THREE.Group(),wood=mat(0xE9DCC0),sg=new THREE.CylinderGeometry(0.018,0.018,0.71,8),bg=new THREE.BoxGeometry(0.11,0.02,0.02);
[-0.11,0,0.11].forEach(function(x){var s=new THREE.Mesh(sg,wood);s.position.set(x,0.355,0);stumps.add(s);});
[-0.055,0.055].forEach(function(x){var b=new THREE.Mesh(bg,wood);b.position.set(x,0.72,0);stumps.add(b);});
stumps.position.set(0.42,0,0.61);
sc.add(stumps);
var far=stumps.clone();
far.position.set(0.42,0,-21.7);
sc.add(far);
S.scene=sc;S.stumps=stumps;S.far=far;S.nets=nets(sc);
S.cam=new THREE.PerspectiveCamera(30,1,0.05,80);
return S;
}


function wearer(){
var w=null;
try{w=TC.HelmetLook&&typeof TC.HelmetLook.wearer==='function'?TC.HelmetLook.wearer():null;}catch(e){w=null;}
var look=w&&w.look?w.look:{skin:'#C8916A',hair:'short',hairColor:'#2B1E16'};
try{look=TC.Characters.normalizeAppearance(look);}catch(e2){}
return{look:look,kit:w&&w.kit?w.kit:{shirt:'#1E3563',trousers:'#F4ECD8',accent:'#C8F03C',helmet:'#1C3F94'}};
}
function charOpts(role,kit){
var o={role:role,kit:kit,castShadow:false,proxy:false,seed:7};
if(lowEnd())o.quality='low';
if(role==='bowler')o.bat=false;
return o;
}

function cricketer(role){
if(S.chars[role])return S.chars[role];
var CH=TC.Characters;
if(!CH||typeof CH.create!=='function')return null;
var j=S.jobs[role];
if(!j){
var w=wearer(),o=charOpts(role,w.kit);
j=S.jobs[role]={look:w.look,opts:o,warm:null};
try{j.warm=typeof CH.warmJob==='function'?CH.warmJob(w.look,o):null;}catch(e){j.warm=null;}
}
if(j.warm&& !j.warm.done){try{j.warm.step(4);}catch(e2){j.warm=null;}return null;}
var ch=null;
try{ch=CH.create(j.look,j.opts);}catch(e3){if(window.console)console.warn('[ShotBookStage] the cricketer',e3);ch=null;}
delete S.jobs[role];
if(!ch)return null;
try{ch.setExpression('neutral');}catch(e4){}
S.chars[role]=ch;
return ch;
}




function beats(spec){
var c=spec.clip;
if(spec.kind==='ball'){
var ft=spec.spin?'follow_through_spin':'follow_through';
var b=[{clip:c,hold:dur(c),fade:0,reset:true,cue:contactT(c)}];
if(hasClip(ft))b.push({clip:ft,hold:Math.min(dur(ft),1.4)+0.35,fade:0.08});
return b;
}
var pre=c==='leave'?'trigger':'backlift';
var out=[{clip:'stance',hold:0.6,fade:0.28}];
if(hasClip(pre))out.push({clip:pre,hold:Math.min(dur(pre),0.42),fade:0.12});
out.push({clip:c,hold:dur(c)+0.55,fade:0.05,cue:c==='leave'?null:contactT(c)});
return out;
}
function place(run,ch){
if(run.spec.kind==='ball'){

ch.root.position.set(0.72,0,-21.4);
ch.root.rotation.y=0;
}else{
ch.root.position.set(0,0,0);
ch.root.rotation.y=Math.PI/2;
}
ch.root.updateMatrixWorld(true);
}
function frame(run){
var cam=S.cam;
if(run.spec.kind==='ball'){

cam.fov=34;
cam.position.set(6.6,1.3,-20.7);
cam.lookAt(0.7,1.0,-20.7);
}else{

cam.fov=30;
cam.position.set(1.95,1.3,-4.1);
cam.lookAt(0.05,0.92,0.2);
}
}
function beat(run,ch,i){
var b=run.beats[i];
run.i=i;run.t=0;
cue(run,false);
if(b.reset)place(run,ch);
try{ch.play(b.clip,{fade:b.fade,loop:false});}catch(e){}
if(b.reset)place(run,ch);
}



var CUE_S=0.5;
function cue(run,on){
if(run.cue===on)return;
run.cue=on;
if(typeof run.spec.onCue==='function'){try{run.spec.onCue(on);}catch(e){}}
}
function cueTick(run){
var b=run.beats[run.i];
if(!b||typeof b.cue!=='number')return;
cue(run,run.t>=b.cue&&run.t<b.cue+CUE_S);
}


function draw(cv){
var R=renderer();
if(!R|| !cv|| !cv.getContext)return false;
var w=Math.max(32,cv.width|0),hgt=Math.max(32,cv.height|0),ok=false;
var prevRT=R.getRenderTarget(),prevColor=new THREE.Color(),prevAlpha=R.getClearAlpha();
R.getClearColor(prevColor);
var prevViewport=new THREE.Vector4(),prevScissor=new THREE.Vector4();
R.getViewport(prevViewport);R.getScissor(prevScissor);
var prevScissorTest=R.getScissorTest(),prevAutoClear=R.autoClear;
try{
if(!S.rt)S.rt=new THREE.WebGLRenderTarget(w,hgt,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat});
else if(S.rt.width!==w||S.rt.height!==hgt)S.rt.setSize(w,hgt);
S.rt.texture.encoding=THREE.sRGBEncoding;
S.cam.aspect=w/hgt;
S.cam.updateProjectionMatrix();
S.cam.updateMatrixWorld(true);
R.setRenderTarget(S.rt);
R.setScissorTest(false);
R.autoClear=true;
R.setClearColor(0x000000,0);
R.clear(true,true,true);
R.render(S.scene,S.cam);
var row=w*4,ctx=cv.getContext('2d');
if(!S.buf||S.buf.length!==hgt*row){S.buf=new Uint8Array(hgt*row);S.img=null;}
if(!S.img||S.img.width!==w||S.img.height!==hgt)S.img=ctx.createImageData(w,hgt);
R.readRenderTargetPixels(S.rt,0,0,w,hgt,S.buf);
for(var y=0;y<hgt;y++)S.img.data.set(S.buf.subarray((hgt-1-y)*row,(hgt-y)*row),y*row);
ctx.putImageData(S.img,0,0);
ok=true;
S.frames++;
}catch(err){
if(window.console)console.warn('[ShotBookStage] draw failed',err);
}finally{
R.setRenderTarget(prevRT);
R.setClearColor(prevColor,prevAlpha);
R.setViewport(prevViewport);
R.setScissor(prevScissor);
R.setScissorTest(prevScissorTest);
R.autoClear=prevAutoClear;
}
return ok;
}

function size(cv){
var r=cv.getBoundingClientRect?cv.getBoundingClientRect():null;
if(!r||r.width<8||r.height<8)return false;
var k=lowEnd()?1:Math.min(1.5,window.devicePixelRatio||1);
k=Math.min(k,480/r.width);
var w=Math.round(r.width*k),h=Math.round(r.height*k);
if(cv.width!==w)cv.width=w;
if(cv.height!==h)cv.height=h;
return true;
}


function stop(){
var run=S.run;
S.run=null;
if(!run)return;
run.stopped=true;
cue(run,false);
var ch=S.chars[run.role];
if(ch&&ch.root.parent)ch.root.parent.remove(ch.root);
}
function start(cv,spec){
stop();
if(!THREE|| !cv|| !spec|| !renderer())return{stop:function(){}};
scene();
var run={cv:cv,spec:spec,role:spec.kind==='ball'?'bowler':'batter',beats:beats(spec),i: -1,t:0,last:null,stopped:false,
still:reducedMotion(),drawn:false,gap:lowEnd()?1000/12:1000/20};
S.run=run;
S.stumps.visible=spec.kind!=='ball';
if(S.nets)S.nets.visible=spec.kind!=='ball';
var raf=window.requestAnimationFrame;
function step(ts){
if(run.stopped)return;
if(!cv.isConnected){if(S.run===run)stop();return;}
raf(step);
if(document.hidden){run.last=null;return;}
var ch=cricketer(run.role);
if(!ch)return;
if(!ch.root.parent)S.scene.add(ch.root);
if(run.i<0){
frame(run);
place(run,ch);
if(run.still){

var c=spec.clip;
try{ch.setPose(c,contactT(c));}catch(e){}
ch.update(0.016);
if(size(cv)){draw(cv);run.drawn=true;run.stopped=true;cv.setAttribute('data-ready','1');}
return;
}
beat(run,ch,0);
ch.update(0.016);
}
if(run.last!==null&&ts-run.last<run.gap)return;
var dt=run.last===null?0.016:Math.min(0.1,(ts-run.last)/1000);
run.last=ts;
run.t+=dt;
var b=run.beats[run.i];
if(run.t>=b.hold)beat(run,ch,(run.i+1)%run.beats.length);
cueTick(run);
ch.update(dt);
if(size(cv)&&draw(cv)&& !run.drawn){run.drawn=true;cv.setAttribute('data-ready','1');}
}
raf(step);
return{stop:function(){if(S.run===run)stop();else run.stopped=true;}};
}
function dispose(){
stop();
for(var k in S.chars)if(Object.prototype.hasOwnProperty.call(S.chars,k)){try{S.chars[k].dispose();}catch(e){}}
S.chars={};S.jobs={};
if(S.rt){try{S.rt.dispose();}catch(e2){}S.rt=null;}
S.buf=null;S.img=null;
}

TC.ShotBookStage={
start:start,stop:stop,dispose:dispose,clipFor:clipFor,
state:function(){
var r=S.run,ch=r?S.chars[r.role]:null;
var p=ch&&ch.root?ch.root.position:null,hd=null;
try{hd=ch&&ch.getHeadWorldPosition?ch.getHeadWorldPosition(new THREE.Vector3()):null;}catch(e){hd=null;}
return{running: !!(r&& !r.stopped),role:r?r.role:null,clip:ch&&ch.getClip?ch.getClip():null,frames:S.frames,ready: !!(r&&r.drawn),still: !!(r&&r.still),
at:p?[Math.round(p.x*100)/100,Math.round(p.z*100)/100]:null,
head:hd?[Math.round(hd.x*100)/100,Math.round(hd.y*100)/100,Math.round(hd.z*100)/100]:null};
}
};
})(window.TC=window.TC||{});
