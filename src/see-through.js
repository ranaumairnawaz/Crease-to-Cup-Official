








































(function(TC){
'use strict';
var THREE=window.THREE;
var ST=TC.SeeThrough={};
var CFG=ST.CFG={
MARKER_K:0.8,
BALL_K:0.75,
RO:1,
GHOST_RO:10,
REF:1,
PAD_M:0.06,
BALL_R_M:0.12
};
if(!THREE)return;
var S={ch:null,held:[],ghosts:[],frames:0};

var SOFT={glow:1,halo:1,'FX.BallShadow':1,'FX.BallTrail':1};
var GHOST='seeThrough.ghost';


var SAVE={m:null,w:false,f:0,r:0,fm:0,wm:0,sf:0,zf:0,zp:0};
function markBefore(renderer,scene,cam,geo,m,grp){
var prev=this.userData.tcSeeB;
if(prev)prev.call(this,renderer,scene,cam,geo,m,grp);
if(!m||m.isMaterial!==true)return;
SAVE.m=m;SAVE.w=m.stencilWrite;SAVE.f=m.stencilFunc;SAVE.r=m.stencilRef;SAVE.fm=m.stencilFuncMask;
SAVE.wm=m.stencilWriteMask;SAVE.sf=m.stencilFail;SAVE.zf=m.stencilZFail;SAVE.zp=m.stencilZPass;
m.stencilWrite=true;
m.stencilFunc=THREE.AlwaysStencilFunc;m.stencilRef=CFG.REF;m.stencilFuncMask=0xff;m.stencilWriteMask=0xff;
m.stencilFail=m.stencilZFail=THREE.KeepStencilOp;m.stencilZPass=THREE.ReplaceStencilOp;
}
function markAfter(renderer,scene,cam,geo,m,grp){
if(m&&SAVE.m===m){
m.stencilWrite=SAVE.w;m.stencilFunc=SAVE.f;m.stencilRef=SAVE.r;m.stencilFuncMask=SAVE.fm;
m.stencilWriteMask=SAVE.wm;m.stencilFail=SAVE.sf;m.stencilZFail=SAVE.zf;m.stencilZPass=SAVE.zp;
}
SAVE.m=null;
var prev=this.userData.tcSeeA;
if(prev)prev.call(this,renderer,scene,cam,geo,m,grp);
}
var NOOP_B=THREE.Object3D.prototype.onBeforeRender,NOOP_A=THREE.Object3D.prototype.onAfterRender;

function hold(ch){
var held=S.held;
ch.root.traverse(function(o){
if(!o.isMesh|| !o.material||o.onBeforeRender===markBefore)return;
var m=o.material;

if(!Array.isArray(m)&&m.transparent&& !(ch.stickerMesh&&o===ch.stickerMesh))return;
held.push({o:o,ro:o.renderOrder,b:o.onBeforeRender,a:o.onAfterRender});
o.userData.tcSeeB=o.onBeforeRender!==NOOP_B?o.onBeforeRender:null;
o.userData.tcSeeA=o.onAfterRender!==NOOP_A?o.onAfterRender:null;
o.onBeforeRender=markBefore;o.onAfterRender=markAfter;
o.renderOrder=CFG.RO;
});
}

function unhold(){
var held=S.held;
for(var i=0;i<held.length;i++){
var h=held[i],o=h.o;
if(o.onBeforeRender===markBefore){o.onBeforeRender=h.b;o.onAfterRender=h.a;}
if(o.renderOrder===CFG.RO)o.renderOrder=h.ro;
delete o.userData.tcSeeB;delete o.userData.tcSeeA;
}
held.length=0;
}



function ghostSync(){
var src=this.userData.tcSeeSrc,g=this.material,m=src.material;
if(!m)return;
if(m!==this.userData.tcSeeOf){g=this.material=ghostMat(m,this.userData.tcSeeK);this.userData.tcSeeOf=m;}
g.opacity=(m.opacity===undefined?1:m.opacity)*this.userData.tcSeeK;
if(g.color&&m.color)g.color.copy(m.color);
if(g.emissive&&m.emissive)g.emissive.copy(m.emissive);
if(m.map&&g.map!==m.map)g.map=m.map;
if(m.specularMap&&g.specularMap!==m.specularMap)g.specularMap=m.specularMap;
if(this.geometry!==src.geometry)this.geometry=src.geometry;
}
var MATS={};

function ghostMat(m,k){
var key=m.uuid+':'+k,g=MATS[key];
if(g)return g;
g=m.clone();
g.onBeforeCompile=m.onBeforeCompile;
if(m.customProgramCacheKey)g.customProgramCacheKey=m.customProgramCacheKey;
g.userData.tcSee='ghost';


g.transparent=false;
g.blending=THREE.CustomBlending;
g.depthTest=true;g.depthWrite=false;g.depthFunc=THREE.GreaterDepth;
g.stencilWrite=true;
g.stencilFunc=THREE.EqualStencilFunc;g.stencilRef=CFG.REF;g.stencilFuncMask=0xff;g.stencilWriteMask=0;
g.stencilFail=g.stencilZFail=g.stencilZPass=THREE.KeepStencilOp;
MATS[key]=g;
return g;
}
function solidPart(x){
if(!(x.isMesh||x.isSprite)|| !x.material||Array.isArray(x.material)||x.name===GHOST||SOFT[x.name]===1)return false;
var m=x.material;
return m.blending!==THREE.AdditiveBlending&& !(m.userData&&m.userData.tcSee);
}

function ghostsOf(o,k){
var todo=[],out=[];
o.traverse(function(x){
if(x.name===GHOST){out.push(x);return;}
if(!x.userData.tcSeeGhost&&solidPart(x))todo.push(x);
});
for(var i=0;i<todo.length;i++){
var x=todo[i],m=ghostMat(x.material,k),gh=x.isSprite?new THREE.Sprite(m):new THREE.Mesh(x.geometry,m);
gh.name=GHOST;
gh.userData.tcSeeSrc=x;gh.userData.tcSeeOf=x.material;gh.userData.tcSeeK=k;
gh.renderOrder=CFG.GHOST_RO+(x.renderOrder>0?Math.min(x.renderOrder,9):0)*0.1;
gh.frustumCulled=x.frustumCulled;
gh.castShadow=false;gh.receiveShadow=false;
gh.onBeforeRender=ghostSync;
gh.visible=false;
x.userData.tcSeeGhost=gh;
x.add(gh);
S.ghosts.push(gh);
out.push(gh);
}
return out;
}
ST.ghostsOf=ghostsOf;
function hideGhosts(){for(var i=0;i<S.ghosts.length;i++)S.ghosts[i].visible=false;}







var SEGS=[
['hips','chest',0.17,0.17],['chest','neck',0.16,0.12],['head','top',0.14,0.14],
['shoulderL','elbowL',0.065,0.055],['elbowL','handL',0.055,0.06],['shoulderR','elbowR',0.065,0.055],['elbowR','handR',0.055,0.06],
['hipL','kneeL',0.1,0.095],['kneeL','footL',0.1,0.085],['footL','toeL',0.065,0.06],
['hipR','kneeR',0.1,0.095],['kneeR','footR',0.1,0.085],['footR','toeR',0.065,0.06],
['bat','batToe',0.05,0.055]
];
ST.SEGS=SEGS;
var V=new THREE.Vector3(),V2=new THREE.Vector3(),SEGP=[];
for(var si=0;si<SEGS.length;si++)SEGP.push({ax:0,ay:0,ar:0,bx:0,by:0,br:0,ok:false});

var P={x:0,y:0,s:0};
function proj(cam,W,H){
V2.copy(V).applyMatrix4(cam.matrixWorldInverse);
var z= -V2.z;
if(!(z>0.05))return false;
V.project(cam);
P.x=(V.x+1)/2*W;P.y=(1-V.y)/2*H;P.s=cam.projectionMatrix.elements[5]*H/2/z;
return true;
}
function joint(ch,name){
var J=ch.J,j;
if(name==='top'){j=J.head;return j?V.set(0,0.2,0).applyMatrix4(j.matrixWorld):null;}
if(name==='toeL'||name==='toeR'){j=name==='toeL'?J.footL:J.footR;return j?V.set(0,-0.05,0.16).applyMatrix4(j.matrixWorld):null;}
if(name==='bat'||name==='batToe'){
if(!ch.hasBat|| !ch.batPivot)return null;
return V.set(0,name==='bat'?0.05: -0.745,0).applyMatrix4(ch.batPivot.matrixWorld);
}
j=J[name];
return j?V.setFromMatrixPosition(j.matrixWorld):null;
}

function capsules(ch,cam,W,H){
var k=ch.body&&ch.body.scale?ch.body.scale.x||1:1,n=0;
for(var i=0;i<SEGS.length;i++){
var S2=SEGS[i],o=SEGP[i];
o.ok=false;
if(!ch.J|| !joint(ch,S2[0])|| !proj(cam,W,H))continue;
o.ax=P.x;o.ay=P.y;o.ar=(S2[2]*k+CFG.PAD_M)*P.s;
if(!joint(ch,S2[1])|| !proj(cam,W,H))continue;
o.bx=P.x;o.by=P.y;o.br=(S2[3]*k+CFG.PAD_M)*P.s;
o.ok=true;n++;
}
return n;
}

function segDist(px,py,ax,ay,bx,by){
var dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy,u=0;
if(l2>1e-9){u=((px-ax)*dx+(py-ay)*dy)/l2;u=u<0?0:u>1?1:u;}
var qx=ax+dx*u-px,qy=ay+dy*u-py;
return{d:Math.sqrt(qx*qx+qy*qy),u:u};
}
ST.segDist=segDist;

var REACH={r:0};
function reachOf(g){
REACH.r=0;
g.traverse(function(x){
if(x===g|| !x.visible|| !x.isMesh|| !solidPart(x)|| !x.geometry)return;
if(!x.geometry.boundingSphere)x.geometry.computeBoundingSphere();
var b=x.geometry.boundingSphere,r=(b.radius+b.center.length())*Math.abs(x.scale.x||1)+x.position.length();
if(r>REACH.r)REACH.r=r;
});
return REACH.r;
}

function under(g,cam,W,H){
V.setFromMatrixPosition(g.matrixWorld);
if(!proj(cam,W,H))return false;

var x=P.x,y=P.y,r=(g.userData.tcSeeR||reachOf(g))*V2.setFromMatrixColumn(g.matrixWorld,0).length()*P.s;
for(var i=0;i<SEGP.length;i++){
var o=SEGP[i];
if(!o.ok)continue;
var d=segDist(x,y,o.ax,o.ay,o.bx,o.by);
if(d.d<=o.ar+(o.br-o.ar)*d.u+r){S.by=SEGS[i][0];return true;}
}
return false;
}

ST.under=function(ch,g,cam,W,H){cam.updateMatrixWorld();g.updateMatrixWorld(true);return capsules(ch,cam,W,H)>0&&under(g,cam,W,H);};


var SHOWN=[],LATCH=[];


ST.tick=function(ch,groups,ok,cam,W,H){
var on= !!(ch&&ch.root&&groups&&groups.length&&ok!==false);
if(S.ch&&(S.ch!==ch|| !on)){unhold();S.ch=null;}
if(!on){if(SHOWN.length){hideGhosts();SHOWN.length=0;}LATCH.length=0;return false;}
var gate= !!(cam&&W>0&&H>0);
var segs= -1;
var was=SHOWN.slice();
SHOWN.length=0;
for(var i=0;i<groups.length;i++){
var g=groups[i];
if(!g|| !g.traverse|| !g.visible)continue;
if(gate&&LATCH.indexOf(g)<0){
if(segs<0){cam.updateMatrixWorld();segs=capsules(ch,cam,W,H);}
if(!segs|| !under(g,cam,W,H))continue;
if(g.userData.tcSeeR)LATCH.push(g);
}
var k=g.userData&&g.userData.tcSeeK?g.userData.tcSeeK:CFG.MARKER_K;
var gs=ghostsOf(g,k);
for(var j=0;j<gs.length;j++){gs[j].visible=true;SHOWN.push(gs[j]);}
}
for(var w=0;w<was.length;w++)if(SHOWN.indexOf(was[w])<0)was[w].visible=false;

if(!SHOWN.length){if(S.ch){unhold();S.ch=null;}return false;}
S.ch=ch;
hold(ch);
S.frames++;
return true;
};

ST.ballGroup=function(o){if(o&&o.userData){o.userData.tcSeeK=CFG.BALL_K;o.userData.tcSeeR=CFG.BALL_R_M;}return o;};
ST.release=function(){unhold();S.ch=null;hideGhosts();SHOWN.length=0;LATCH.length=0;};
ST.info=function(){
var shown=0;
for(var i=0;i<S.ghosts.length;i++)if(S.ghosts[i].visible)shown++;
return{on: !!S.ch,held:S.held.length,ghosts:S.ghosts.length,shown:shown,frames:S.frames,by:S.by||null,ballKept:LATCH.length>0};
};
})(window.TC=window.TC||{});
