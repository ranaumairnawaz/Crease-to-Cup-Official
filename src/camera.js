















































































(function(TC){
'use strict';
var U=TC.Util;
var CFG=TC.Config;


var FRAMINGS={















batting:{
portrait:{pos:[-0.05,2.3,15.2],target:[0.05,0.17,5.0],fov:43},
landscape:{pos:[0.3,2.8,16.0],target:[0.0,0.32,5.0],fov:32}
},



follow:{
portrait:{
dist0:7.0,distPerM:0.09,distMax:12,
chase:0.32,chaseMax:22,
height0:3.2,heightPerM:0.13,heightMax:11,
sixHeight:0.7,
lead:0.38,
leadMaxFrac:0.35,
fovMin:48,fovMax:66,frameMargin:0.78,
posLambda:2.2,swingLambda:2.4,lookLambda:6.5,fovLambda:2.4,


lowHeight:1.15,lowRise:0.006,lowR:3.5,lowLag:5.5,lowChaseMax:50,lowFovMin:40,lowFovMax:54,lowLambda:5.5,lowLookUp:0.85,
lowLookLambda:11
},
landscape:{
dist0:8.0,distPerM:0.1,distMax:13,
chase:0.3,chaseMax:22,
height0:3.0,heightPerM:0.12,heightMax:10,
sixHeight:0.7,
lead:0.4,
leadMaxFrac:0.4,
fovMin:36,fovMax:52,frameMargin:0.8,
posLambda:2.2,swingLambda:2.4,lookLambda:6.5,fovLambda:2.4,
lowHeight:1.1,lowRise:0.006,lowR:3.5,lowLag:6,lowChaseMax:50,lowFovMin:32,lowFovMax:44,lowLambda:5.5,lowLookUp:0.7,
lowLookLambda:11
}
},







wicket:{
portrait:{dist:3.8,height:0.38,front:62,lookBack:1.3,lookY:0.72,fov:50,clear:1.5,push:0.12,rise:0.16,pushSec:1.2},
landscape:{dist:5.4,height:0.4,front:45,lookBack:1.3,lookY:0.8,fov:36,clear:1.5,push:0.1,rise:0.12,pushSec:1.2}
},


umpire:{
portrait:{dist:2.85,lift:0.14,up: -0.04,dirX:0.42,dirZ:1,fov:40,push:0.1,pushSec:1.8},
landscape:{dist:2.5,lift:0.14,up: -0.02,dirX:0.5,dirZ:1,fov:28,push:0.08,pushSec:1.8}
},




preview:{
portrait:{fov:30,faceTop:0.3,faceSpan:0.8,faceWidth:0.5,faceFill:0.92,bodyTop:0.34,bodyWidth:0.78,bodyFill:0.9,smooth:0.42},
landscape:{fov:26,faceTop:0.3,faceSpan:0.8,faceWidth:0.5,faceFill:0.92,bodyTop:0.34,bodyWidth:0.78,bodyFill:0.9,smooth:0.42}
},


boundary:{
portrait:{inset:42,height:10,rise:0.45,lookY:4.5,beyond:2,drift:3.0,fov:58},
landscape:{inset:44,height:8.5,rise:0.4,lookY:5.0,beyond:2,drift:3.0,fov:44}
},

intro:{
portrait:{dist:1.75,push:0.14,pushSec:2.4,side:0.22,up:0.02,lookDown:0.1,fov:36},
landscape:{dist:1.85,push:0.12,pushSec:2.4,side:0.3,up:0.02,lookDown:0.02,fov:26}
},





menu:{
portrait:{radius:10.5,height:1.28,lookUp:1.55,fov:46,pan:2.2,tilt:0.6,zoom:0.06,period:26},
landscape:{radius:7.6,height:1.22,lookUp:1.05,fov:40,pan:2.6,tilt:0.5,zoom:0.06,period:26}
},



replay:{
portrait:{dist:5.4,height:1.18,lookY:0.98,ahead:0.55,fov:42,push:0.1,pushSec:2.2},
landscape:{dist:6.2,height:1.12,lookY:1.0,ahead:0.45,fov:30,push:0.1,pushSec:2.2}
},


running:{
portrait:{pos:[0,6.6,21.5],target:[0,0.2,0.8],fov:52,sideX:3.2,sideLook:1.2,push:0.06,pushSec:2.5},
landscape:{pos:[0,7.2,22.5],target:[0,0.3,0.2],fov:40,sideX:4.6,sideLook:1.8,push:0.06,pushSec:2.5}
},







throw:{
portrait:{fov:15,fovMax:58,margin:0.8,lookLambda:6,fovLambda:3},
landscape:{fov:7,fovMax:32,margin:0.8,lookLambda:6,fovLambda:3}
},







catch:{
portrait:{fov:50,fovMax:76,margin:0.8,lookLambda:7.5,fovLambda:4,push:0.1,pushSec:3},
landscape:{fov:40,fovMax:68,margin:0.78,lookLambda:7.5,fovLambda:4,push:0.1,pushSec:3}
},



reset:{
portrait:{pos:[0,13.5,27],target:[0,0,-7],fov:62,rise:1.6,riseSec:1.8},
landscape:{pos:[0,11,28],target:[0,0.5,-5],fov:48,rise:1.4,riseSec:1.8}
},







milestone:{
portrait:{dist:5.3,height: -0.12,fov:42,lead:30,sweep:52,sec:5.5,push:0.12,rise:0.3,frameY:0.37,
yawLambda:1.9,craneDist:11,craneUp:6.5,craneSec:1.9,lowDrop:0.85,lowDist:4.2},
landscape:{dist:6.0,height: -0.1,fov:30,lead:30,sweep:52,sec:5.5,push:0.1,rise:0.26,frameY:0.36,
yawLambda:1.9,craneDist:12,craneUp:6,craneSec:1.9,lowDrop:0.8,lowDist:4.8}
},




tv:{
portrait:{fovK:1.34},
landscape:{fovK:1}
},




















watch:{
portrait:{sideD:11,sideH:3.6,sideZ:7,sideLY:0.7,sideLZ:7,sideW:8,fovMin:10,fovLoft:72,umpFov:32,umpLive:46,lookLam:5,restLam:2.5,fovLam:2.4,
topTilt:45,topFov:62,topX:7,topZ0: -17,topZ1:14,topMargin:0.96,topPad:6,topFollow:1,topPan:0.34,topZoom:0.5,topMinD:8},
landscape:{sideD:58,sideH:7.5,sideZ:0,sideLY:1.2,sideLZ:0.5,sideW:26,fovMin:10,fovLoft:30,umpFov:15,umpLive:30,lookLam:5,restLam:2.5,fovLam:2.4,
topTilt:45,topFov:60,topX:11,topZ0: -21,topZ1:15,topMargin:0.97,topPad:6,topFollow:1,topPan:0.34,topZoom:0.5,topMinD:8}
},




result:{
portrait:{radius:46,height:26,lookY:0,speed:3.2,fov:58},
landscape:{radius:46,height:29,lookY:0,speed:3.2,fov:38}
},







bowling:{
portrait:{
aimPos:[0.05,7.5,-12],aimTarget:[0.05,0,3.2],aimFov:39,
runPos:[-0.4,3.6,-18.5],runTarget:[0,0.2,3.5],runFov:46,back:5.2,runY0:3.1,lambda:6.5,
ballTarget:[-0.25,0.6,8.6],ballFov:30,zoomSec:0.34
},



landscape:{
aimPos:[0.05,9,-8.5],aimTarget:[0.05,0,9.4],aimFov:39,
runPos:[-0.5,3.7,-18.2],runTarget:[0,0.3,5],runFov:36,back:5.6,runY0:3.0,lambda:6.5,
ballTarget:[-0.25,0.8,8.8],ballFov:22,zoomSec:0.34
}
}
};





















var BROADCAST={
end:{
portrait:{pos:[0.9,7.0,-38],target:[0.35,0.6,5.0],fov:13.5},
landscape:{pos:[0.9,7.6,-44],target:[0.1,0.9,6.0],fov:8.6}
},
stand:{
portrait:{cutAt:0.4,quiet:13,away:0.55,near:34,stay:0.15,wide:5,wideH:2.2,join:20,margin:0.74,ahead:0.3,
lookTau:0.38,lookTauY:0.66,fovTau:0.62,fovMin:1.4,fovMax:60,ropeR:1.5,ropeY:2.6,ropeAng:0.38,ropeMin:12,
ropeFovMax:62,chaseRun:18,loft:7,settle:10},
landscape:{cutAt:0.4,quiet:13,away:0.55,near:34,stay:0.15,wide:5,wideH:2.2,join:20,margin:0.74,ahead:0.3,
lookTau:0.38,lookTauY:0.66,fovTau:0.62,fovMin:1.4,fovMax:46,ropeR:1.5,ropeY:2.6,ropeAng:0.38,ropeMin:12,
ropeFovMax:50,chaseRun:18,loft:7,settle:10}
}
};


var TV_STANDS=[{id:'pav',x:0,y:16,z:76},{id:'off',x:70,y:16,z:4},{id:'leg',x: -70,y:16,z:4}];







var GROUND_KIT={school:{endY:2.9,endZ: -50,fovK:1.25,standY:2.6,standR:67},club:{endY:4.6,endZ: -48,fovK:1.12,standY:9.5,standR:73},
gully:{endY:2.9,endZ: -50,fovK:1.25,standY:3.0,standR:67,rope:false,stands:[[0,3.0,18.5],[3.6,5.6,3.0],[-3.6,5.6,3.0]]},





garden:{endY:2.6,endZ: -34.4,fovK:1.25,standY:3.0,standR:67,rope:false,stands:[[0,3.2,16.2],[13.4,2.8,2.0],[-13.4,2.8,2.0]],
bat:{portrait:{pos:[-0.3,2.0,13.4],target:[0.05,0.4,4.0],fov:44},
landscape:{pos:[0.35,1.7,13.4],target:[0.0,-0.4,2.0],fov:42}}},




roof:{endY:2.6,endZ: -34.4,fovK:1.25,standY:3.0,standR:67,rope:false,stands:[[0,3.2,16.2],[13.4,2.8,2.0],[-13.4,2.8,2.0]],
bat:{portrait:{pos:[-0.3,2.0,13.4],target:[0.05,0.4,4.0],fov:44},
landscape:{pos:[0.35,1.7,13.4],target:[0.0,-0.4,2.0],fov:52}}},



hall:{endY:2.2,endZ: -20.2,fovK:1.3,standY:2.4,standR:67,rope:false,stands:[[0,2.5,17.2],[0.9,2.5,3.0],[-0.9,2.5,3.0]]}};

var TV_LOCK={wicket:1,umpire:1,boundary:1,intro:1,replay:1,running:1,reset:1};


var TV_CUT={batting:1,follow:1,wicket:1,umpire:1,boundary:1,intro:1,replay:1,running:1,reset:1,bowling:1,milestone:1,throw:1};






var BAT_PROTECT={
bottom:[[0,0,10.12],[-0.1143,0,10.12],[0.1143,0,10.12],[-0.74,0,9.66],[-0.1,0,9.58],[0.12,0,9.3]],
top:[[0.3,2.42,-9.0]],
side:[[-0.98,0,9.45],[-0.98,1.95,9.45],[0.3,0,9.3],[0.3,1.2,9.3],[0.16,0,10.12],[0.16,0.75,10.12],
[-0.62,0.3,9.0],[0.62,0.3,9.0],[-0.62,1.4,9.0],[0.62,1.4,9.0]],
marginTop:0.012,marginBottom:0.018,
maxTiltDeg:16,maxExtraFov:22,topMirror:true,bottomMirror:false
};




var TV_PROTECT={
bottom:[[0.3,1.9,-8.6],[0,0,-1.5]],
top:[[-0.42,1.95,9.45],[0.35,1.45,13.4],[1.25,1.5,13.75]],
side:BAT_PROTECT.side,
marginTop:0.012,marginBottom:0.018,
maxTiltDeg:5,maxExtraFov:7,topMirror:false,bottomMirror:true
};



var DEFAULT_BLEND={batting:0.8,follow:0.35,wicket:0,umpire:0,boundary:0.7,menu:1.2,intro:0.5,result:1.4,preview:0.6,bowling:0,
replay:0,running:0.45,catch:0,reset:0.5,milestone:0,tv:0,watch:0,throw:0};


var EYE_HEIGHT=1.62;


var LIMITS={minY:0.3,followMinY:1.1,maxRadius:60};

var PORTRAIT_ASPECT=0.8,LANDSCAPE_ASPECT=1.2;


function aspectMix(aspect){return U.smoothstep(PORTRAIT_ASPECT,LANDSCAPE_ASPECT,aspect);}


function mixPair(pair,k){
var p=pair.portrait,l=pair.landscape,out={};
for(var key in p){
if(!Object.prototype.hasOwnProperty.call(p,key))continue;
var a=p[key],b=l[key];
if(Array.isArray(a)){
out[key]=[];
for(var i=0;i<a.length;i++)out[key][i]=U.lerp(a[i],b[i],k);
}else if(typeof a==='number'){
out[key]=U.lerp(a,typeof b==='number'?b:a,k);
}else{
out[key]=k<0.5?a:b;
}
}
return out;
}


function framingFor(name,aspect){
var pair=FRAMINGS[name];
if(!pair)return null;
return mixPair(pair,aspectMix(aspect));
}

function wrapRad(a){
while(a>Math.PI)a-=Math.PI*2;
while(a< -Math.PI)a+=Math.PI*2;
return a;
}



function projectPoint(p,yaw,pitch,fovDeg,aspect,q,out){
var cp=Math.cos(pitch),fx=Math.sin(yaw)*cp,fy=Math.sin(pitch),fz=Math.cos(yaw)*cp;
var rl=Math.sqrt(fx*fx+fz*fz)||1;
var rx= -fz/rl,rz=fx/rl;
var ux= -rz*fy,uy=rz*fx-rx*fz,uz=rx*fy;
var vx=q[0]-p[0],vy=q[1]-p[1],vz=q[2]-p[2];
var depth=vx*fx+vy*fy+vz*fz;
out.z=depth;
if(depth<=1e-4){out.x=0.5;out.y=2;return out;}
var th=Math.tan(U.deg2rad(fovDeg)/2);
out.x=0.5+(vx*rx+vz*rz)/(depth*th*aspect)/2;
out.y=0.5-(vx*ux+vy*uy+vz*uz)/(depth*th)/2;
return out;
}



function springTo(s,target,tau,dt){
if(!(tau>1e-4)|| !(dt>0)){if(!(tau>1e-4)){s.x=target;s.v=0;}return;}
var w=2/tau,x=w*dt,e=1/(1+x+0.48*x*x+0.235*x*x*x);
var ch=s.x-target,tmp=(s.v+w*ch)*dt;
s.v=(s.v-w*tmp)*e;
s.x=target+(ch+tmp)*e;
}
function spring(x){return{x:x,v:0};}


var CRIT={x:0.5,v:0.5};
function crit(x,v,target,tau,dt){
if(!(tau>1e-4)){CRIT.x=target;CRIT.v=0;return CRIT;}
if(!(dt>0)){CRIT.x=x;CRIT.v=v;return CRIT;}
var w=2/tau,k=w*dt,e=1/(1+k+0.48*k*k+0.235*k*k*k);
var ch=x-target,tmp=(v+w*ch)*dt;
CRIT.v=(v-w*tmp)*e;
CRIT.x=target+(ch+tmp)*e;
return CRIT;
}


function noise(t,seed){
return Math.sin(t*31.7+seed*1.3)*0.5+Math.sin(t*17.3+seed*4.1)*0.3+Math.sin(t*53.9+seed*2.7)*0.2;
}




function followAzimuth(theta){
var a=Math.abs(theta);
var k=U.lerp(0.22,1.0,U.smoothstep(95,155,a));
return U.wrapAngleDeg(180+theta*k);
}


function Director(camera){
this.camera=camera;
camera.up.set(0,1,0);
this.mode=null;
this._prevMode=null;
this.aspect=camera.aspect||1;
this.opts={};
this.time=0;
this.modeTime=0;


this.position=new THREE.Vector3().copy(camera.position);
this.target=new THREE.Vector3();
this.fov=camera.fov;
var dir=new THREE.Vector3();
camera.getWorldDirection(dir);
this.target.copy(camera.position).addScaledVector(dir,10);


this._dPos=new THREE.Vector3();
this._dTarget=new THREE.Vector3();
this._dFov=this.fov;


this._fromPos=new THREE.Vector3();
this._fromYaw=0;this._fromPitch=0;this._fromDist=10;this._fromFov=this.fov;
this._blendT=0;this._blendDur=0;


this._shakeAmp=0;this._shakeDur=0;this._shakeT=0;

this._punchAmp=0;this._punchDur=0;this._punchT=0;this._punchLift=0;


this._v1=new THREE.Vector3();this._v2=new THREE.Vector3();this._v3=new THREE.Vector3();
this._v4=new THREE.Vector3();
this._st={
ball:new THREE.Vector3(),prevBall:new THREE.Vector3(),vel:new THREE.Vector3(),
landing:new THREE.Vector3(),look:new THREE.Vector3(),focus:new THREE.Vector3(),
face:new THREE.Vector3(),dir:new THREE.Vector3(),basePos:new THREE.Vector3(),
baseTarget:new THREE.Vector3(),



targetFn:null,hasAngle:false,angle:0.5,autoAngle:false,theta:0.5,six:false,low:false,hasLanding:false,
velInit:false,maxHeight:0.5,psi:0.5,psiT:0.5,R:0.5,RT:0.5,H:0.5,HT:0.5,C:0.5,CT:0.5,
fov:0.5,fovT:0.5,


psiV:0.5,RV:0.5,HV:0.5,CV:0.5,fovV:0.5,lookV:new THREE.Vector3(),whip:false,

msHead:new THREE.Vector3(),msFn:null,msYawFn:null,msYawOf:null,msYaw:0.5,msAz0:0.5,msSide:1,msDist:0.5,msFov:0.5,
msFrameY:0.5,msSec:0.5,msStyle:'orbit',msLift:0.5,msInit:false,

sOn:false,sPhase:0,sCam:'end',sCuts:0,sInit:false,sFov0:0.5,sBound:false,sChase:false,sWho:null,sEye:null,sHasGoal:false,sGoal:null
};
this._frame={};
this._safe={top:0,bottom:0};
this._pp={x:0,y:0,z:0};
this._batGoal=null;
this._bat=null;


this._hand=1;this._rel=1;
this._sp={x:CFG.POS.STRIKER.x,z:CFG.POS.STRIKER.z};
this._topTmp=[0,0,0];


this._style='classic';this._simple=false;
this._lock={on:false,init:false,anchor:new THREE.Vector3()};
this._eyeTmp=[0,0,0];
this._rebuildFramings();
this.setMode('batting',null,0);
this.update(0);
}


Director.prototype.setGround=function(kind){
var k=GROUND_KIT[kind]?kind:null;
if(k===(this._groundKit||null))return k;
this._groundKit=k;this._rebuildFramings();
return k;
};
Director.prototype.groundKit=function(){return this._groundKit||null;};

Director.prototype._stands=function(){
var gk=this._groundKit?GROUND_KIT[this._groundKit]:null;
if(!gk)return TV_STANDS;
if(gk.stands)return[{id:'pav',x:gk.stands[0][0],y:gk.stands[0][1],z:gk.stands[0][2]},{id:'off',x:gk.stands[1][0],y:gk.stands[1][1],z:gk.stands[1][2]},
{id:'leg',x:gk.stands[2][0],y:gk.stands[2][1],z:gk.stands[2][2]}];
return[{id:'pav',x:0,y:gk.standY,z:gk.standR},{id:'off',x:gk.standR,y:gk.standY,z:4},{id:'leg',x: -gk.standR,y:gk.standY,z:4}];
};


Director.prototype.throwStand=function(worldX){
var gk=this._groundKit?GROUND_KIT[this._groundKit]:null;
if(gk&&gk.rope===false)return null;
var S=this._stands(),want=worldX>0? -1:1,best=null;
for(var i=0;i<S.length;i++)if(S[i].x*want>1&&(!best||S[i].x*want>best.x*want))best=S[i];
return best?{id:best.id,x:best.x,y:best.y,z:best.z}:null;
};








var RUNCAM={N:16,R:66,Y:22,NEAR:0.5,FLIP:1.2,SIDE:0.9,FOOT:0.8,FOOT_WIDE:0.95,SIDE_WIDE:0.7,SHIFT:0.1};
Director.prototype.runStand=function(x,z,side){
var gk=this._groundKit?GROUND_KIT[this._groundKit]:null;
if(gk&&gk.rope===false)return null;
var tall=this.aspect<1,band=[Math.min(0.3,this._safe.top+0.02),tall?RUNCAM.FOOT:RUNCAM.FOOT_WIDE,tall|| !side?RUNCAM.SIDE:RUNCAM.SIDE_WIDE,tall|| !side?0:side*RUNCAM.SHIFT];
var best=null,b=1e9,i,r=Math.sqrt(x*x+(z-9)*(z-9))||1;
var pts=[{x:x,y:0,z:z},{x:x,y:1.8,z:z},{x:0.9,y:0,z:9.5},{x:0.9,y:1.8,z:9.5},{x: -0.9,y:0,z: -9.5},{x: -0.9,y:1.8,z: -9.5}];
for(i=0;i<RUNCAM.N;i++){
var a=i*2*Math.PI/RUNCAM.N,e={x:Math.sin(a)*RUNCAM.R,y:RUNCAM.Y,z:Math.cos(a)*RUNCAM.R};

if(Math.sin(a)*x+Math.cos(a)*z>RUNCAM.NEAR*Math.sqrt(x*x+z*z))continue;
var w=bandLens(catchBox(e,pts,null,this.aspect,this._frame.throw),band,this.aspect);

var across=(x*Math.cos(a)-(z-9)*Math.sin(a))/r,was=x/r;
if(across*was< -0.05)w*=RUNCAM.FLIP;
if(w<b){b=w;best=e;best.id='r'+i;}
}
if(best)best.band=band;
return best;
};

function bandLens(box,band,aspect){
return U.rad2deg(Math.max(box.v/(band[1]-band[0]),2*Math.atan(Math.tan(Math.min(box.h,3)/2)/band[2]/aspect)));
}
Director.prototype._rebuildFramings=function(){
for(var name in FRAMINGS){
if(Object.prototype.hasOwnProperty.call(FRAMINGS,name))this._frame[name]=framingFor(name,this.aspect);
}
var k=aspectMix(this.aspect);
this._bc={end:mixPair(BROADCAST.end,k),stand:mixPair(BROADCAST.stand,k)};
var gk=this._groundKit?GROUND_KIT[this._groundKit]:null;
if(gk){var e=this._bc.end=JSON.parse(JSON.stringify(this._bc.end));e.pos=[e.pos[0],gk.endY,gk.endZ];e.fov=e.fov*gk.fovK;}
if(gk&&gk.bat)this._frame.batting=mixPair(gk.bat,k);
this._solveBatting(true);
};








var CAM_MODES=['classic','tv','pro_low','wide','bowler_close','side_on'];
var CAM_EXTRA={
pro_low:{
portrait:{pos:[-0.08,1.58,13.1],target:[0.05,0.48,2.0],fov:46},
landscape:{pos:[0.22,1.62,13.6],target:[0.0,0.48,2.5],fov:36}
},
wide:{
portrait:{pos:[-0.1,4.6,21.0],target:[0.0,0.2,2.5],fov:48},
landscape:{pos:[0.4,5.0,22.2],target:[0.0,0.3,2.0],fov:38}
},
bowler_close:{
portrait:{pos:[0.72,4.4,-24.5],target:[0.15,0.65,6.8],fov:21},
landscape:{pos:[0.72,4.8,-27.5],target:[0.08,0.72,7.2],fov:15}
},
side_on:{
portrait:{pos:[23.5,3.8,1.6],target:[0.0,0.85,1.2],fov:44},
landscape:{pos:[25.5,3.6,1.4],target:[0.0,0.85,1.0],fov:34}
}
};
Director.CAM_MODES=CAM_MODES.slice();
Director.prototype.setStyle=function(style,o){
var s=CAM_MODES.indexOf(style)>=0?style:'classic';
this._simple= !!(o&&o.simple);
if(s===this._style)return s;
this._style=s;
this._solveBatting(true);
if(!this._held&&(this.mode==='batting'||this.mode==='bowling'))this.setMode(this.mode,this.opts,0);
return s;
};
Director.prototype.style=function(){return this._style;};
Director.prototype.isBowlerEnd=function(){return this._style==='tv'||this._style==='bowler_close';};

Director.prototype._batF=function(){
if(this._style==='tv')return this._bc&&this._bc.end;
if(CAM_EXTRA[this._style]){
var k=aspectMix(this.aspect);
return mixPair(CAM_EXTRA[this._style],k);
}
return this._frame.batting;
};

Director.prototype._batEye=function(F){
if(this._style==='tv'||this._style==='bowler_close'){
var e=this._eyeTmp,hr=this._hand*this._rel;
e[0]=hr*F.pos[0];e[1]=F.pos[1];e[2]=F.pos[2];
return e;
}
if(this._style==='side_on'){
var s=this._eyeTmp;
s[0]=(this._hand<0?-1:1)*F.pos[0];s[1]=F.pos[1];s[2]=F.pos[2];
return s;
}
return F.pos;
};


Director.prototype.setSafeArea=function(top,bottom){
top=U.clamp(+top||0,0,0.45);
bottom=U.clamp(+bottom||0,0,0.45);
if(Math.abs(top-this._safe.top)<1e-4&&Math.abs(bottom-this._safe.bottom)<1e-4)return;
this._safe.top=top;
this._safe.bottom=bottom;
this._solveBatting(this.mode!=='batting');
};
Director.prototype.getSafeArea=function(){return{top:this._safe.top,bottom:this._safe.bottom};};










Director.prototype.setSides=function(o){
o=o||{};
var h=o.hand<0? -1:1,r=o.release<0? -1:1;
if(h===this._hand&&r===this._rel)return;
this._hand=h;this._rel=r;
this._sp.x=h*CFG.POS.STRIKER.x;
this._solveBatting(this.mode!=='batting');
};
Director.prototype.getSides=function(){return{hand:this._hand,release:this._rel};};

Director.prototype._angleFrom=function(x,z){return U.rad2deg(Math.atan2(x-this._sp.x,-(z-this._sp.z)));};




Director.prototype._solveBatting=function(snap){
var F=this._batF();
if(!F)return;
var isBowlEnd=this._style==='tv'||this._style==='bowler_close';
var isFree=(this._style==='side_on'||this._style==='wide'||this._style==='pro_low');
var E=this._batEye(F),P=[E[0],E[1],E[2]],T=F.target,a=this.aspect,B=isBowlEnd?TV_PROTECT:BAT_PROTECT,o=this._pp;
var dx=T[0]-P[0],dy=T[1]-P[1],dz=T[2]-P[2];
var dist=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;
var yaw=Math.atan2(dx,dz),pitch0=Math.asin(U.clamp(dy/dist,-1,1));
if(isFree){
this._batGoal={yaw:yaw,pitch:pitch0,dist:dist,fov:F.fov,pitch0:pitch0,fov0:F.fov,pos:P,
lowest:0.5,highest:0.5,botLim:1,topLim:0};
if(snap|| !this._bat)this._bat={pitch:pitch0,fov:F.fov};
return;
}
var botLim=1-this._safe.bottom-B.marginBottom,topLim=this._safe.top+B.marginTop;
var i,k;

var hr=this._hand*this._rel,tp=this._topTmp;
function lowest(pitch,fov){
var m= -Infinity;
for(i=0;i<B.bottom.length;i++){
tp[0]=(B.bottomMirror?hr:1)*B.bottom[i][0];tp[1]=B.bottom[i][1];tp[2]=B.bottom[i][2];
projectPoint(P,yaw,pitch,fov,a,tp,o);
if(o.y>m)m=o.y;
}
return m;
}
function highest(pitch,fov){
var m=Infinity;
for(i=0;i<B.top.length;i++){
tp[0]=(B.topMirror?hr:1)*B.top[i][0];tp[1]=B.top[i][1];tp[2]=B.top[i][2];
projectPoint(P,yaw,pitch,fov,a,tp,o);
if(o.y<m)m=o.y;
}
return m;
}
function pitchFor(fov){
if(lowest(pitch0,fov)<=botLim)return pitch0;
var lo=pitch0-U.deg2rad(B.maxTiltDeg),hi=pitch0;
if(lowest(lo,fov)>botLim)return lo;
for(k=0;k<26;k++){var mid=(lo+hi)/2;if(lowest(mid,fov)>botLim)hi=mid;else lo=mid;}
return lo;
}
var fov=F.fov,pitch=pitchFor(fov);
if(highest(pitch,fov)<topLim){
var f0=F.fov,f1=F.fov+B.maxExtraFov;
if(highest(pitchFor(f1),f1)>=topLim){
for(k=0;k<22;k++){var fm=(f0+f1)/2;if(highest(pitchFor(fm),fm)<topLim)f0=fm;else f1=fm;}
}
fov=f1;
pitch=pitchFor(fov);
}
this._batGoal={yaw:yaw,pitch:pitch,dist:dist,fov:fov,pitch0:pitch0,fov0:F.fov,pos:P,
lowest:lowest(pitch,fov),highest:highest(pitch,fov),botLim:botLim,topLim:topLim};
if(snap|| !this._bat)this._bat={pitch:pitch,fov:fov};
};



Director.prototype.battingScreenX=function(){
var g=this._batGoal,F=this._batF(),o=this._pp;
if(!g|| !F)return[0.3,0.7];
var mn=Infinity,mx= -Infinity;
for(var i=0;i<BAT_PROTECT.side.length;i++){
projectPoint(g.pos,g.yaw,g.pitch,g.fov,this.aspect,BAT_PROTECT.side[i],o);
if(o.z<=0)continue;
if(o.x<mn)mn=o.x;
if(o.x>mx)mx=o.x;
}
if(!(mn<mx))return[0.3,0.7];
if(this._hand<0){var t0=mn;mn=1-mx;mx=1-t0;}
return[U.clamp(mn,0,1),U.clamp(mx,0,1)];
};


Director.prototype.battingPose=function(){
var g=this._batGoal,h=this._hand;
if(!g|| !g.pos)return null;
return{pos:[h*g.pos[0],g.pos[1],g.pos[2]],yaw:h*g.yaw,pitch:g.pitch,fov:g.fov,style:this._style};
};

Director.prototype.blending=function(){return this._blendDur>0&&this._blendT<this._blendDur;};

Director.prototype.debugBatting=function(){
var g=this._batGoal;
if(!g)return null;
return{tiltDeg: +U.rad2deg(g.pitch0-g.pitch).toFixed(2),fov: +g.fov.toFixed(2),extraFov: +(g.fov-g.fov0).toFixed(2),
stumpsY: +g.lowest.toFixed(4),bottomLine: +g.botLim.toFixed(4),releaseY: +g.highest.toFixed(4),topLine: +g.topLim.toFixed(4),
safe:this.getSafeArea(),x:this.battingScreenX()};
};

Director.prototype.setAspect=function(aspect){
if(!(aspect>0))return;
this.aspect=aspect;
this.camera.aspect=aspect;
this._rebuildFramings();

if(this.mode==='wicket')this._enterWicket(this.opts);
else if(this.mode==='menu')this._enterMenu(this.opts);
else if(this.mode==='umpire')this._enterUmpire(this.opts);
else if(this.mode==='preview')this._previewTargets(this.opts,0);
if(this._lock.on)this._lock.init=false;
this.camera.updateProjectionMatrix();
};





















Director.prototype.setMode=function(mode,opts,blendSec){
if(!FRAMINGS[mode]){if(window.console)console.warn('[CameraDirector] unknown mode',mode);return;}
if(this._held&&mode!=='watch')return;
if(this._aimSt)this._aimSt.on=false;
if(this._keep)this._keep.on=false;
opts=opts||{};
if(mode!=='watch'||opts.view!=='top')this._topNearOff();
var blend=typeof blendSec==='number'?Math.max(0,blendSec):DEFAULT_BLEND[mode];

var tvStyle=this._style==='tv';
if(tvStyle&&TV_CUT[mode])blend=0;
this._lock.on=tvStyle&& !!TV_LOCK[mode];this._lock.init=false;
if(mode==='preview'&&this.mode==='preview'){

this.opts=opts;
this._previewTargets(opts,blend*this._frame.preview.smooth);
if(blend<=0&& !(this._blendDur>0&&this._blendT<this._blendDur)){
this._computeDesired(0);
this.position.copy(this._dPos);this.target.copy(this._dTarget);this.fov=this._dFov;
this._apply(0);
}
return;
}
this._snapshot();
this._prevMode=this.mode;
this.mode=mode;
this.opts=opts;
this.modeTime=0;
this._blendT=0;
this._blendDur=blend;
var continuous=false;
if(mode==='batting'&&this._batGoal)this._bat={pitch:this._batGoal.pitch,fov:this._batGoal.fov};
if(mode==='follow')continuous=this._enterFollow(opts,blend);
else if(mode==='wicket')this._enterWicket(opts);
else if(mode==='umpire')this._enterUmpire(opts);
else if(mode==='boundary')this._enterBoundary(opts);
else if(mode==='menu')this._enterMenu(opts);
else if(mode==='intro')this._enterIntro(opts);
else if(mode==='preview')this._previewTargets(opts,0);
else if(mode==='result')this._enterResult(opts);
else if(mode==='bowling')this._enterBowling(opts);
else if(mode==='replay')this._enterReplay(opts);
else if(mode==='running')this._enterRunning(opts);
else if(mode==='catch')this._enterCatch(opts);
else if(mode==='throw')this._enterThrow(opts);
else if(mode==='milestone')this._enterMilestone(opts);
else if(mode==='tv')this._enterTv(opts);
else if(mode==='watch')this._enterWatch(opts);
if(continuous){

this._blendDur=0;
}else if(this._blendDur<=0){



this._computeDesired(0);
this.position.copy(this._dPos);
this.target.copy(this._dTarget);
this.fov=this._dFov;
this._apply(0);
this.cutAt=typeof performance!=='undefined'?performance.now():Date.now();
}
};

Director.prototype._snapshot=function(){
var d=this._v1.copy(this.target).sub(this.position);
var len=d.length()||1;
this._fromPos.copy(this.position);
this._fromYaw=Math.atan2(d.x,d.z);
this._fromPitch=Math.asin(U.clamp(d.y/len,-1,1));
this._fromDist=len;
this._fromFov=this.fov;
};

Director.prototype.shake=function(amount,sec){
if(this.mode==='watch')return;
if(this._style==='tv'&&this.mode!=='catch')return;
amount=amount||0;sec=sec||0.3;
var remaining=this._shakeDur>0?this._shakeAmp*Math.max(0,1-this._shakeT/this._shakeDur):0;
if(amount>=remaining){
this._shakeAmp=amount;this._shakeDur=Math.max(0.05,sec);this._shakeT=0;
}
};




Director.prototype.punch=function(amount,sec,liftDeg,zoomOnly){
if(this.mode==='watch')return;
if(this._style==='tv'&&this.mode!=='catch')zoomOnly=true;
amount=U.clamp(+amount||0,0,0.14);
sec=U.clamp(+sec||0.24,0.06,1.1);
var remaining=this._punchDur>0?this._punchAmp*this._punchEnv(this._punchT/this._punchDur):0;
if(amount>=remaining){
this._punchAmp=amount;this._punchDur=sec;this._punchT=0;


this._punchLift=U.clamp(+liftDeg||0,0,4.5)*Math.PI/180;
this._punchPush=zoomOnly?0:1.35;
}
};

Director.prototype._punchEnv=function(u){
if(u<=0||u>=1)return 0;
if(u<0.095)return U.easeOutCubic(u/0.095);
var k=(u-0.095)/0.905;
return 1-k*k*(3-2*k);
};

Director.prototype.update=function(dt,realDt){
dt=dt||0;
if(dt>0.1)dt=0.1;
this._realDt=typeof realDt==='number'&&realDt>=0?Math.min(realDt,0.1):dt;
this.time+=dt;
this.modeTime+=dt;
this._computeDesired(dt);

if(this._blendDur>0&&this._blendT<this._blendDur){


this._blendT+=dt;
var k=this._blendT/this._blendDur;
k=k<0?0:k>1?1:k;
k=k<0.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
var P=this.position,D=this._dPos,Tg=this._dTarget,F=this._fromPos;
var dx=Tg.x-D.x,dy=Tg.y-D.y,dz=Tg.z-D.z;
var len=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;
var yaw=Math.atan2(dx,dz),sy=dy/len;
var pitch=Math.asin(sy< -1? -1:sy>1?1:sy);
var dyaw=yaw-this._fromYaw;
while(dyaw>Math.PI)dyaw-=Math.PI*2;
while(dyaw< -Math.PI)dyaw+=Math.PI*2;
var bYaw=this._fromYaw+dyaw*k;
var bPitch=this._fromPitch+(pitch-this._fromPitch)*k;
var bDist=this._fromDist+(len-this._fromDist)*k;
P.x=F.x+(D.x-F.x)*k;P.y=F.y+(D.y-F.y)*k;P.z=F.z+(D.z-F.z)*k;
var cp=Math.cos(bPitch);
this.target.x=Math.sin(bYaw)*cp*bDist+P.x;
this.target.y=Math.sin(bPitch)*bDist+P.y;
this.target.z=Math.cos(bYaw)*cp*bDist+P.z;
this.fov=this._fromFov+(this._dFov-this._fromFov)*k;
}else{
this.position.copy(this._dPos);
this.target.copy(this._dTarget);
this.fov=this._dFov;
}
this._apply(dt,this._realDt);
};

Director.prototype._apply=function(dt,realDt){
var cam=this.camera;
cam.position.copy(this.position);
if(this.position.y<LIMITS.minY)cam.position.y=LIMITS.minY;
cam.lookAt(this.target);
if(this.mode==='tv'&&this._st.tvRoll){var rl=this._st.tvRoll(this.modeTime);if(rl)cam.rotateZ(rl);}

if(this._shakeDur>0){
this._shakeT+=dt;
var f=1-this._shakeT/this._shakeDur;
if(f<=0){this._shakeDur=0;this._shakeAmp=0;}
else{
var a=this._shakeAmp*f*f,t=this.time;
cam.translateX(noise(t,1)*a);
cam.translateY(noise(t,2)*a*0.8);
cam.rotateZ(noise(t,3)*a*0.12);
cam.rotateX(noise(t,4)*a*0.05);
}
}

var fov=this.fov;
if(this._punchDur>0){
this._punchT+=realDt||0;
var pe=this._punchEnv(this._punchT/this._punchDur);
if(this._punchT>=this._punchDur){this._punchDur=0;this._punchAmp=0;this._punchLift=0;}
else if(pe>0){
fov=this.fov*(1-this._punchAmp*pe);
if(this._punchPush!==0)cam.translateZ(-this._punchAmp*pe*(this._punchPush||1.2));
if(this._punchLift>0)cam.rotateX(this._punchLift*pe);
}
}
if(Math.abs(cam.fov-fov)>1e-4||Math.abs(cam.aspect-this.aspect)>1e-6){
cam.fov=fov;
cam.aspect=this.aspect;
cam.updateProjectionMatrix();
}
};


Director.prototype._limitingHalfFov=function(vfovDeg){
var tv=Math.tan(U.deg2rad(vfovDeg)/2);
var th=tv*this.aspect;
return Math.atan(Math.min(tv,th));
};


Director.prototype._computeDesired=function(dt){
switch(this.mode){
case'batting':this._poseBatting(dt);break;
case'follow':this._poseFollow(dt);break;
case'wicket':this._poseWicket();break;
case'umpire':this._poseUmpire(dt);break;
case'boundary':this._poseBoundary();break;
case'menu':this._poseMenu();break;
case'intro':this._poseIntro();break;
case'preview':this._posePreview(dt);break;
case'result':this._poseResult();break;
case'bowling':this._poseBowling(dt);break;
case'replay':this._poseReplay();break;
case'running':this._poseRunning();break;
case'catch':this._poseCatch(dt);break;
case'throw':this._poseThrow(dt);break;
case'reset':this._poseReset();break;
case'milestone':this._poseMilestone(dt);break;
case'tv':this._poseTv(dt);break;
case'watch':this._poseWatch(dt);break;
default:this._poseBatting(dt);
}
if(this._lane&& !LANE_FREE[this.mode])this._laneClamp();
if(this._lock.on)this._lockPose();
};













var LANE_ROOM={side:1.9,back:1.0,far:1.0,tree:0.5,treeTop:0.6,fovMax:76};
var LANE_FREE={batting:1,bowling:1,menu:1,preview:1,watch:1,result:1};
Director.prototype.setLane=function(l){
if(!(l&&l.halfW>0)){this._lane=null;return null;}
var ob=[];
if(Array.isArray(l.trees))l.trees.forEach(function(t){if(t&&t[2]>0&&t[3]>0)ob.push(+t[0],+t[1],+t[2],+t[3]);});
this._lane={x:l.halfW-LANE_ROOM.side,back:(l.back||1e9)-LANE_ROOM.back,far:isFinite(l.far)? +l.far+LANE_ROOM.far: -69,
top:l.camTop>0? +l.camTop:0,ob:ob};
return this._lane;
};

function laneClamp(L,P,T,fov){
var d0x=P.x-T.x,d0y=P.y-T.y,d0z=P.z-T.z,d0=Math.sqrt(d0x*d0x+d0y*d0y+d0z*d0z);
if(P.x>L.x)P.x=L.x;else if(P.x< -L.x)P.x= -L.x;
if(P.z>L.back)P.z=L.back;else if(P.z<L.far)P.z=L.far;
if(L.top&&P.y>L.top)P.y=L.top;
var ob=L.ob||[];
for(var i=0;i<ob.length;i+=4){
if(P.y>ob[i+3]+LANE_ROOM.treeTop)continue;
var ox=P.x-ob[i],oz=P.z-ob[i+1],R=ob[i+2]+LANE_ROOM.tree,dd=ox*ox+oz*oz;
if(dd>=R*R)continue;
var dl=Math.sqrt(dd);
if(dl<1e-3){ox= -ob[i]||1;oz=0;dl=Math.abs(ox);}
P.x=ob[i]+ox/dl*R;P.z=ob[i+1]+oz/dl*R;
if(P.x>L.x)P.x=L.x;else if(P.x< -L.x)P.x= -L.x;
}
var d1x=P.x-T.x,d1y=P.y-T.y,d1z=P.z-T.z,d1=Math.sqrt(d1x*d1x+d1y*d1y+d1z*d1z);
if(d1>0.05&&d0>d1+1e-3&&fov<LANE_ROOM.fovMax){
var f=2*U.rad2deg(Math.atan(Math.tan(U.deg2rad(fov)/2)*d0/d1));
fov=Math.min(LANE_ROOM.fovMax,f);
}
return fov;
}
Director.prototype._laneClamp=function(){this._dFov=laneClamp(this._lane,this._dPos,this._dTarget,this._dFov);};


Director.prototype._lockPose=function(){
var L=this._lock,P=this._dPos,T=this._dTarget,A=L.anchor;
if(!L.init){A.copy(P);L.init=true;return;}
var d1=P.distanceTo(T),d0=A.distanceTo(T);
if(d0>0.05&&d1>0.05){
var f=Math.atan(Math.tan(this._dFov*Math.PI/360)*d1/d0)*360/Math.PI;
this._dFov=U.clamp(f,1,80);
}
P.copy(A);
};

Director.prototype.tvState=function(){
var L=this._lock,st=this._st;
return{style:this._style,simple:this._simple,locked: !!(L.on&&L.init),anchor:L.on&&L.init?[L.anchor.x,L.anchor.y,L.anchor.z]:null,
stand:this.mode==='follow'&&st.sOn?st.sCam:null,cuts:st.sCuts||0};
};


Director.prototype._poseBatting=function(dt){
var g=this._batGoal;
if(!g){this._solveBatting(true);g=this._batGoal;}
var b=this._bat,E=g.pos;
if(dt>0&&(Math.abs(b.pitch-g.pitch)>1e-5||Math.abs(b.fov-g.fov)>1e-4)){
var k=1-Math.exp(-7*dt);
b.pitch+=(g.pitch-b.pitch)*k;
b.fov+=(g.fov-b.fov)*k;
}
var cp=Math.cos(b.pitch),h=this._hand;
this._dPos.set(h*E[0],E[1],E[2]);
this._dTarget.set(h*(E[0]+Math.sin(g.yaw)*cp*g.dist),E[1]+Math.sin(b.pitch)*g.dist,E[2]+Math.cos(g.yaw)*cp*g.dist);
this._dFov=b.fov;
if(this.mode==='batting'&&this._aimSt&&this._aimSt.on)this._aimPose(dt);
if(this.mode==='batting'&&this._keep&&this._keep.on)this._keepPose(dt);
};










var KEEP={IN:0.55,OUT:0.86,TAU:0.07,CAP_UP:0.6,CAP_SIDE:0.45};
Director.prototype.keepBall=function(fn){
var K=this._keep||(this._keep={on:false,fn:null,oy:0,op:0,vy:0,vp:0,lost:false});
K.on=typeof fn==='function'&&this.mode==='batting';
K.fn=K.on?fn:null;
K.oy=0;K.op=0;K.vy=0;K.vp=0;K.lost=false;
return K.on;
};

Director.prototype.keepLost=function(){var K=this._keep;return!!(K&&K.on&&K.lost);};

Director.prototype._keepPose=function(dt){
var K=this._keep,P=this._dPos,T=this._dTarget,b=null;
try{b=K.fn();}catch(e){b=null;}
if(!b|| !isFinite(b.x)|| !isFinite(b.y)|| !isFinite(b.z))return;
var lx=T.x-P.x,ly=T.y-P.y,lz=T.z-P.z,lh=Math.sqrt(lx*lx+lz*lz)||1e-6;
var yaw0=Math.atan2(lx,lz),pitch0=Math.atan2(ly,lh);
var bx=b.x-P.x,by=b.y-P.y,bz=b.z-P.z,bh=Math.sqrt(bx*bx+bz*bz)||1e-6;
var dyaw=Math.atan2(bx,bz)-yaw0;
while(dyaw>Math.PI)dyaw-=Math.PI*2;
while(dyaw< -Math.PI)dyaw+=Math.PI*2;


var cy=Math.cos(dyaw);
var dp=Math.atan2(by,bh*(cy>0.2?cy:0.2))-pitch0;
var vh=this._dFov*Math.PI/360,hh=Math.atan(Math.tan(vh)*this.aspect);

var wy=dyaw>hh*KEEP.IN?dyaw-hh*KEEP.IN:dyaw< -hh*KEEP.IN?dyaw+hh*KEEP.IN:0;
var wp=dp>vh*KEEP.IN?dp-vh*KEEP.IN:dp< -vh*KEEP.IN?dp+vh*KEEP.IN:0;

if(wp>KEEP.CAP_UP||wy>KEEP.CAP_SIDE||wy< -KEEP.CAP_SIDE||Math.abs(dyaw)>Math.PI/2)K.lost=true;
if(!K.lost){
if(wp<0)wp=0;
var s=crit(K.oy,K.vy,wy,KEEP.TAU,dt);K.oy=s.x;K.vy=s.v;
s=crit(K.op,K.vp,wp,KEEP.TAU,dt);K.op=s.x;K.vp=s.v;

var gy=hh*KEEP.OUT,gp=vh*KEEP.OUT;
if(dyaw-K.oy>gy)K.oy=dyaw-gy;else if(dyaw-K.oy< -gy)K.oy=dyaw+gy;
if(dp-K.op>gp)K.op=dp-gp;
if(K.op>KEEP.CAP_UP)K.op=KEEP.CAP_UP;
if(K.oy>KEEP.CAP_SIDE)K.oy=KEEP.CAP_SIDE;else if(K.oy< -KEEP.CAP_SIDE)K.oy= -KEEP.CAP_SIDE;
}
var yaw=yaw0+K.oy,pitch=pitch0+K.op,cp=Math.cos(pitch);
T.x=P.x+Math.sin(yaw)*cp*20;T.y=P.y+Math.sin(pitch)*20;T.z=P.z+Math.cos(yaw)*cp*20;
};






Director.prototype.aim=function(spec,sec){
var A=this._aimSt;
if(!A)A=this._aimSt={on:false,spec:null,t:0,dur:0,yaw0:0,pitch0:0,fov0:0,look:new THREE.Vector3(),lk:new THREE.Vector3(),init:false};
if(!spec&& !A.on)return;
var d=this._v1.copy(this.target).sub(this.position),len=d.length()||1;
A.yaw0=Math.atan2(d.x,d.z);A.pitch0=Math.asin(U.clamp(d.y/len,-1,1));A.fov0=this.fov;
A.t=0;A.dur=Math.max(0,+sec||0);A.spec=spec||null;A.on=true;A.init=false;
};
Director.prototype.aiming=function(){var A=this._aimSt;return A&&A.on?(A.spec||'home'):null;};
function aimEarly(u){u=U.clamp(u/0.7,0,1);return u*u*(3-2*u);}
function aimLate(u){u=U.clamp((u-0.3)/0.7,0,1);return u*u*(3-2*u);}
Director.prototype._aimPose=function(dt){
var A=this._aimSt,P=this._dPos,T=this._dTarget,yaw1,pitch1,fov1;
A.t+=dt>0?dt:0;
var u=A.dur>0?U.clamp(A.t/A.dur,0,1):1,k,kf;
if(A.spec){
var lk=A.lk;
A.spec.look(A.t,lk);
if(!A.init|| !(dt>0)){A.look.copy(lk);A.init=true;}
else{
var a=1-Math.exp(-(A.spec.lambda>0?A.spec.lambda:6)*dt);
A.look.x+=(lk.x-A.look.x)*a;A.look.y+=(lk.y-A.look.y)*a;A.look.z+=(lk.z-A.look.z)*a;
}
var dx=A.look.x-P.x,dy=A.look.y-P.y,dz=A.look.z-P.z;
yaw1=Math.atan2(dx,dz);pitch1=Math.atan2(dy,Math.sqrt(dx*dx+dz*dz)||1);
var f=A.spec.fov>1? +A.spec.fov:this._dFov;
fov1=A.spec.fovP>1?A.spec.fovP+(f-A.spec.fovP)*aspectMix(this.aspect):f;
}else{
var tx=T.x-P.x,ty=T.y-P.y,tz=T.z-P.z;
yaw1=Math.atan2(tx,tz);pitch1=Math.atan2(ty,Math.sqrt(tx*tx+tz*tz)||1);fov1=this._dFov;
}


if(fov1<A.fov0){k=aimEarly(u);kf=aimLate(u);}else{k=aimLate(u);kf=aimEarly(u);}
var dyaw=yaw1-A.yaw0;
while(dyaw>Math.PI)dyaw-=Math.PI*2;
while(dyaw< -Math.PI)dyaw+=Math.PI*2;
var yaw=A.yaw0+dyaw*k,pitch=A.pitch0+(pitch1-A.pitch0)*k,cp=Math.cos(pitch);
T.set(P.x+Math.sin(yaw)*cp*20,P.y+Math.sin(pitch)*20,P.z+Math.cos(yaw)*cp*20);

var z0=Math.log(Math.tan(A.fov0*Math.PI/360)),z1=Math.log(Math.tan(fov1*Math.PI/360));
this._dFov=Math.atan(Math.exp(z0+(z1-z0)*kf))*360/Math.PI;
if(!A.spec&&u>=1)A.on=false;
};


Director.prototype._sampleTarget=function(out){
var fn=this._st.targetFn;
var v=null;
if(fn){try{v=fn();}catch(e){v=null;}}
if(v&&typeof v.x==='number'&&isFinite(v.x)&&isFinite(v.y)&&isFinite(v.z)){out.set(v.x,v.y,v.z);return true;}
return false;
};

Director.prototype._enterFollow=function(opts,blend){
var st=this._st,S=this._sp;
st.sOn=false;
if(this._style==='tv')return this._enterStand(opts);
var t=opts.target;
st.targetFn=typeof t==='function'?t:(t?function(){return t;}:null);
st.hasAngle=typeof opts.angleDeg==='number'&&isFinite(opts.angleDeg);
st.angle=st.hasAngle? +opts.angleDeg:0;
st.autoAngle= !st.hasAngle;
st.six= !!opts.six;
st.low= !!opts.low;
st.hasLanding= !!(opts.landing&&typeof opts.landing.x==='number');
if(st.hasLanding)st.landing.set(opts.landing.x,0,typeof opts.landing.z==='number'?opts.landing.z:0);
if(!this._sampleTarget(st.ball))st.ball.set(S.x+0.4,0.8,CFG.CONTACT_Z);
st.prevBall.copy(st.ball);
st.vel.set(0,0,0);
st.velInit=false;
st.maxHeight=st.ball.y;


var px=this.position.x,pz=this.position.z;
st.psi=this._angleFrom(px,pz);
st.R=Math.max(2,U.dist2(px,pz,S.x,S.z));
st.H=Math.max(LIMITS.followMinY,this.position.y);
st.C=0;
st.theta=st.hasAngle?st.angle:0;
st.look.copy(this.target);
st.fov=this.fov;
st.psiV=0;st.RV=0;st.HV=0;st.CV=0;st.fovV=0;st.lookV.set(0,0,0);



st.whip=blend<=0&&this._prevMode==='batting'&&
Math.abs(U.wrapAngleDeg(followAzimuth(st.hasAngle?st.angle:0)-st.psi))<WHIP.maxSwing;
if(st.whip)this.cutAt=typeof performance!=='undefined'?performance.now():Date.now();
if(blend<=0&& !st.whip){

this._followTargets(1/60);
st.psi=st.psiT;st.R=st.RT;st.H=st.HT;st.C=st.CT;st.fov=st.fovT;
st.look.copy(st.ball).lerp(st.landing,this._frame.follow.lead);
return false;
}
return true;
};


Director.prototype._estimateLanding=function(){
var st=this._st,b=st.ball,v=st.vel,g=CFG.GRAVITY;
var hs=Math.sqrt(v.x*v.x+v.z*v.z);
if(b.y>0.25||v.y>1){
var tl=(v.y+Math.sqrt(Math.max(0,v.y*v.y+2*g*Math.max(0,b.y))))/g;
tl*=0.82;
st.landing.set(b.x+v.x*tl,0,b.z+v.z*tl);
}else{
var roll=hs*hs/(2*3.0);
if(hs>0.01)st.landing.set(b.x+v.x/hs*roll,0,b.z+v.z/hs*roll);
else st.landing.set(b.x,0,b.z);
}
var r=Math.sqrt(st.landing.x*st.landing.x+st.landing.z*st.landing.z);
var maxR=CFG.BOUNDARY_RADIUS+6;
if(r>maxR){st.landing.x*=maxR/r;st.landing.z*=maxR/r;}
};

Director.prototype._followTargets=function(dt){
var st=this._st,F=this._frame.follow,S=this._sp;

st.prevBall.copy(st.ball);
this._sampleTarget(st.ball);
if(dt>0){
var vx=(st.ball.x-st.prevBall.x)/dt,vy=(st.ball.y-st.prevBall.y)/dt,vz=(st.ball.z-st.prevBall.z)/dt;
var sp=Math.sqrt(vx*vx+vy*vy+vz*vz);
if(sp<120){
if(!st.velInit&&sp>0.01){st.vel.set(vx,vy,vz);st.velInit=true;}
else{
var k=1-Math.exp(-14*dt);
st.vel.x+=(vx-st.vel.x)*k;st.vel.y+=(vy-st.vel.y)*k;st.vel.z+=(vz-st.vel.z)*k;
}
}
}
if(st.ball.y>st.maxHeight)st.maxHeight=st.ball.y;

var ballDist=U.dist2(st.ball.x,st.ball.z,S.x,S.z);
if(st.autoAngle){
if(ballDist>1.5){st.angle=this._angleFrom(st.ball.x,st.ball.z);st.hasAngle=true;}
if(ballDist>6)st.autoAngle=false;
}
var theta=st.hasAngle?st.angle:0;
st.theta=theta;
if(!st.hasLanding)this._estimateLanding();
var landDist=U.dist2(st.landing.x,st.landing.z,S.x,S.z);
var reach=Math.max(ballDist,Math.min(landDist,75)*0.55);
var six=st.six||st.maxHeight>14;

st.psiT=followAzimuth(theta);
st.RT=Math.min(F.distMax,F.dist0+F.distPerM*reach);
st.HT=Math.min(F.heightMax,F.height0+F.heightPerM*reach)*(six?F.sixHeight:1);
if(st.HT<LIMITS.followMinY+0.6)st.HT=LIMITS.followMinY+0.6;
st.CT=Math.min(F.chaseMax,F.chase*reach);
if(st.low){

st.psiT=U.wrapAngleDeg(180+theta);
st.RT=F.lowR;
st.CT=U.clamp(ballDist-F.lowLag+F.lowR,0,F.lowChaseMax);
st.HT=Math.max(LIMITS.followMinY+0.2,F.lowHeight+F.lowRise*Math.min(ballDist,60));
}


var cam=this._followCamPos(this._v2);
var a=this._v3.copy(st.ball).sub(cam).normalize();
var b=this._v4.copy(st.landing).sub(cam).normalize();
var sep=Math.acos(U.clamp(a.dot(b),-1,1));
var need=Math.max(sep*(1-F.lead),sep*F.lead)/F.frameMargin+U.deg2rad(4);
var tv=Math.tan(Math.min(need,U.deg2rad(80)));
var vHalf=Math.atan(tv/Math.min(1,this.aspect));
st.fovT=U.clamp(U.rad2deg(vHalf*2),st.low?F.lowFovMin:F.fovMin,st.low?F.lowFovMax:F.fovMax);
};


Director.prototype._followCamPos=function(out){
var st=this._st,S=this._sp;
var pr=U.deg2rad(st.psi),tr=U.deg2rad(st.theta);
out.set(S.x+Math.sin(tr)*st.C+Math.sin(pr)*st.R,Math.max(LIMITS.followMinY,st.H),
S.z-Math.cos(tr)*st.C-Math.cos(pr)*st.R);
var r=Math.sqrt(out.x*out.x+out.z*out.z);
if(r>LIMITS.maxRadius){out.x*=LIMITS.maxRadius/r;out.z*=LIMITS.maxRadius/r;}
return out;
};


Director.prototype._clampAngleFrom=function(p,ref,q,maxA){
var a=this._v3.copy(ref).sub(p),b=this._v4.copy(q).sub(p);
var la=a.length(),lb=b.length();
if(la<1e-4||lb<1e-4)return;
a.divideScalar(la);b.divideScalar(lb);
var cosA=U.clamp(a.dot(b),-1,1),ang=Math.acos(cosA);
if(ang<=maxA)return;
if(cosA< -0.995){q.copy(p).addScaledVector(a,lb);return;}
var s=Math.sin(ang),wB=Math.sin(maxA)/s,wA=Math.sin(ang-maxA)/s;
a.multiplyScalar(wA).addScaledVector(b,wB).normalize();
q.copy(p).addScaledVector(a,lb);
};





var WHIP={sec:0.6,look:0.13,maxSwing:65};
Director.prototype._poseFollow=function(dt){
var st=this._st,F=this._frame.follow;
if(st.sOn){this._poseStand(dt);return;}
this._followTargets(dt);
var pl=st.low?F.lowLambda:F.posLambda,s;
s=crit(st.psi,st.psiV,st.psi+U.wrapAngleDeg(st.psiT-st.psi),1/(st.low?F.lowLambda:F.swingLambda),dt);
st.psi=U.wrapAngleDeg(s.x);st.psiV=s.v;
s=crit(st.R,st.RV,st.RT,1/pl,dt);st.R=s.x;st.RV=s.v;
s=crit(st.H,st.HV,st.HT,1/pl,dt);st.H=s.x;st.HV=s.v;
s=crit(st.C,st.CV,st.CT,1/(st.low?pl:pl*0.6),dt);st.C=s.x;st.CV=s.v;
s=crit(st.fov,st.fovV,st.fovT,1/F.fovLambda,dt);st.fov=s.x;st.fovV=s.v;
var p=this._followCamPos(this._dPos);


var speed=st.vel.length();
var lead=F.lead*U.smoothstep(2,14,speed);
var want=this._v1.copy(st.ball).lerp(st.landing,lead);
if(st.low)want.y+=F.lowLookUp;
this._clampAngleFrom(p,st.ball,want,this._limitingHalfFov(st.fov)*F.leadMaxFrac);
var wk=st.whip?U.smoothstep(0,WHIP.sec,this.modeTime):1;
var lt=(1/(st.low?F.lowLookLambda:F.lookLambda))*wk+WHIP.look*(1-wk);
var L=st.look,LV=st.lookV;
if(dt>0){
s=crit(L.x,LV.x,want.x,lt,dt);L.x=s.x;LV.x=s.v;
s=crit(L.y,LV.y,want.y,lt,dt);L.y=s.x;LV.y=s.v;
s=crit(L.z,LV.z,want.z,lt,dt);L.z=s.x;LV.z=s.v;
}




var half=this._limitingHalfFov(st.fov);
this._clampAngleFrom(p,st.ball,st.look,half*F.frameMargin+(Math.PI-half*F.frameMargin)*(1-wk)*(1-wk));
this._dTarget.copy(st.look);
this._dFov=st.fov;
};





Director.prototype._enterStand=function(opts){
var st=this._st,S=this._sp,t=opts.target,i;
if(!st.sEye){
st.sEye=new THREE.Vector3();st.sLk=new THREE.Vector3();st.sSp={x:spring(0),y:spring(0),z:spring(0),f:spring(0)};
st.sPts=[];for(i=0;i<12;i++)st.sPts.push({x:0,y:0,z:0});
st.sChFrom={x:0,z:0};st.sChTo={x:0,z:0};
}
st.targetFn=typeof t==='function'?t:(t?function(){return t;}:null);
st.six= !!opts.six;st.low=false;
st.hasLanding= !!(opts.landing&&typeof opts.landing.x==='number'&&isFinite(opts.landing.x));
if(st.hasLanding)st.landing.set(opts.landing.x,0,isFinite(opts.landing.z)? +opts.landing.z:0);
if(!this._sampleTarget(st.ball))st.ball.set(S.x+0.4,0.8,CFG.CONTACT_Z);
st.prevBall.copy(st.ball);st.vel.set(0,0,0);st.velInit=false;st.maxHeight=st.ball.y;
st.sWho=typeof opts.chaser==='function'?opts.chaser:null;
var ch=opts.chase;
st.sChase= !!(ch&&ch.from&&ch.to&&isFinite(ch.from.x)&&isFinite(ch.from.z)&&isFinite(ch.to.x)&&isFinite(ch.to.z));
if(st.sChase){st.sChFrom.x=ch.from.x;st.sChFrom.z=ch.from.z;st.sChTo.x=ch.to.x;st.sChTo.z=ch.to.z;}
st.sBound= !!opts.boundary||st.six;

var gl=opts.goal;
st.sHasGoal= !!(gl&&isFinite(gl.x)&&isFinite(gl.z));
if(st.sHasGoal){if(!st.sGoal)st.sGoal={x:0,z:0};st.sGoal.x= +gl.x;st.sGoal.z= +gl.z;}
st.sOn=true;st.sPhase=0;st.sCam='end';st.sCuts=0;st.sInit=false;st.sHeld=false;st.sFloor=0;
st.sEye.copy(this.position);
st.sFov0=this.fov;
return true;
};
Director.prototype._standSample=function(dt){
var st=this._st;
st.prevBall.copy(st.ball);
this._sampleTarget(st.ball);
if(dt>0){
var vx=(st.ball.x-st.prevBall.x)/dt,vy=(st.ball.y-st.prevBall.y)/dt,vz=(st.ball.z-st.prevBall.z)/dt;
var sp=Math.sqrt(vx*vx+vy*vy+vz*vz);
if(sp<120){
if(!st.velInit&&sp>0.01){st.vel.set(vx,vy,vz);st.velInit=true;}
else if(st.velInit){
var k=1-Math.exp(-14*dt);
st.vel.x+=(vx-st.vel.x)*k;st.vel.y+=(vy-st.vel.y)*k;st.vel.z+=(vz-st.vel.z)*k;
}
}
}
if(st.ball.y>st.maxHeight)st.maxHeight=st.ball.y;
if(!st.hasLanding&&st.velInit)this._estimateLanding();
};


Director.prototype._standPick=function(){
var st=this._st,F=this._bc.stand,S=this._sp,h=this._hand;
if(!st.sHasGoal&& !st.hasLanding&& !st.velInit)return null;
var gx=st.sHasGoal?st.sGoal.x:st.landing.x,gz=st.sHasGoal?st.sGoal.z:st.landing.z,vx=gx-S.x,vz=gz-S.z,vl=Math.sqrt(vx*vx+vz*vz)||1;
var R=CFG.BOUNDARY_RADIUS||62,bound=st.sBound||Math.sqrt(gx*gx+gz*gz)>R-4;
var run=st.sChase?U.dist2(st.sChFrom.x,st.sChFrom.z,st.sChTo.x,st.sChTo.z):0;
if(bound||run>=F.chaseRun){var rope=this._standRope(gx,gz,vx/vl,vz/vl);if(rope)return rope;}
if(vl<F.quiet)return null;
var best=null,bs= -Infinity;
var TS=this._stands();
for(var i= -1;i<TS.length;i++){
var k=i<0?null:TS[i],kx=k?h*k.x:st.sEye.x,kz=k?k.z:st.sEye.z;
var ux=gx-kx,uz=gz-kz,ul=Math.sqrt(ux*ux+uz*uz)||1,dot=(vx*ux+vz*uz)/(vl*ul);
var s= -Math.abs(dot-F.away)-(ul<F.near?(F.near-ul)/F.near:0)+(k?0:F.stay);
if(s>bs){bs=s;best=k;}
}
return best?{id:best.id,x:h*best.x,y:best.y,z:best.z}:null;
};


Director.prototype._standRope=function(gx,gz,dx,dz){
var st=this._st,F=this._bc.stand,R=(CFG.BOUNDARY_RADIUS||62)-F.ropeR,a=Math.atan2(gx,gz);
var gk=this._groundKit?GROUND_KIT[this._groundKit]:null;
if(gk&&gk.rope===false)return null;
var mx=gx-dx*8,mz=gz-dz*8,rx=dx,rz=dz;
if(st.sChase){
var cx=st.sChTo.x-st.sChFrom.x,cz=st.sChTo.z-st.sChFrom.z,cl=Math.sqrt(cx*cx+cz*cz);
if(cl>1){rx=cx/cl;rz=cz/cl;mx=(st.sChFrom.x+st.sChTo.x)/2;mz=(st.sChFrom.z+st.sChTo.z)/2;}
}
var best=null,bs= -Infinity,sides=[this._hand,-this._hand];
for(var i=0;i<2;i++){
for(var j=0;j<3;j++){
var b=a+sides[i]*F.ropeAng*(1+0.5*j),ex=Math.sin(b)*R,ez=Math.cos(b)*R;
if(U.dist2(ex,ez,gx,gz)<F.ropeMin)continue;
var ux=mx-ex,uz=mz-ez,ul=Math.sqrt(ux*ux+uz*uz)||1;
var s= -Math.abs((ux*rx+uz*rz)/ul)-j*0.05-i*0.02;
if(s>bs){bs=s;best={id:'rope',x:ex,y:F.ropeY,z:ez};}
}
}
return best;
};

function standBox(P,n,eye,x,y,z,r,h){
if(n+4>P.length)return n;
var dx=x-eye.x,dz=z-eye.z,l=Math.sqrt(dx*dx+dz*dz)||1,rx= -dz/l*r,rz=dx/l*r;
P[n].x=x+rx;P[n].y=y;P[n].z=z+rz;
P[n+1].x=x-rx;P[n+1].y=y;P[n+1].z=z-rz;
P[n+2].x=x;P[n+2].y=y+h;P[n+2].z=z;
P[n+3].x=x;P[n+3].y=Math.max(0,y-h);P[n+3].z=z;
return n+4;
}
var STAND_W={x:0,z:0};
Director.prototype._poseStand=function(dt){
var st=this._st,F=this._bc.stand,P=this._dPos,Tg=this._dTarget,Sp=st.sSp,t=this.modeTime,S=this._sp;
this._standSample(dt);
if(st.sPhase===0&&t>=F.cutAt){
st.sPhase=1;
var pick=this._simple?null:this._standPick();
if(pick){
st.sEye.set(pick.x,pick.y,pick.z);st.sCam=pick.id;st.sInit=false;st.sCuts++;st.sHeld=false;st.sFloor=0;
this.cutAt=typeof performance!=='undefined'?performance.now():Date.now();
}
}
P.copy(st.sEye);

var b=st.ball,v=st.vel,lk=st.sLk,A=F.ahead*0.5;
lk.set(b.x+v.x*A,Math.max(0.4,b.y+v.y*A),b.z+v.z*A);
var w=null;
if(st.sWho){try{w=st.sWho();}catch(e){w=null;}}
var join=F.join*U.clamp(this.aspect,0.45,1),near= !!(w&&isFinite(w.x)&&isFinite(w.z)&&U.dist2(w.x,w.z,b.x,b.z)<join);
if(near&&st.sPhase>0){lk.x=lk.x*0.6+w.x*0.4;lk.y=lk.y*0.6+0.95*0.4;lk.z=lk.z*0.6+w.z*0.4;}


else if(st.sPhase>0&&st.sHasGoal&&b.y>F.loft){
var gk=U.clamp((b.y-F.loft)/14,0,0.5);
lk.x+=(st.sGoal.x-lk.x)*gk;lk.y+=(1-lk.y)*gk;lk.z+=(st.sGoal.z-lk.z)*gk;
}

var pts=st.sPts,n,goal,floor=0;
if(st.sPhase===0){
n=standBox(pts,0,P,b.x,Math.max(0.5,b.y),b.z,1.5,1);
n=standBox(pts,n,P,S.x,1,S.z,1,1);
goal=U.clamp(Math.max(st.sFov0,tvFit(P,Tg,pts,n,this.aspect,F.margin)),F.fovMin,F.fovMax);
}else{
n=standBox(pts,0,P,b.x,Math.max(0.5,b.y),b.z,F.wide*Math.min(1,this.aspect),F.wideH);
if(near)n=standBox(pts,n,P,w.x,0.95,w.z,0.8,1.05);

if(st.sHasGoal&&b.y>F.loft&&n<pts.length){pts[n].x=st.sGoal.x;pts[n].y=1;pts[n].z=st.sGoal.z;n++;}
goal=U.clamp(tvFit(P,Tg,pts,n,this.aspect,F.margin),F.fovMin,st.sCam==='rope'?F.ropeFovMax:F.fovMax);



if(!st.sHeld&&st.sInit&&(near||(st.velInit&&v.length()<F.settle)))st.sHeld=true;
if(st.sHeld)st.sFloor=Math.max(st.sFloor,Math.exp(Sp.f.x));
floor=Math.max(st.sHeld?st.sFloor:0,st.sCam==='end'?st.sFov0:0);
goal=Math.max(goal,floor);
}
if(!st.sInit){
var from=st.sPhase===0?this.target:lk;
Sp.x.x=from.x;Sp.y.x=from.y;Sp.z.x=from.z;Sp.x.v=Sp.y.v=Sp.z.v=0;
Sp.f.x=Math.log(st.sPhase===0?this.fov:goal);Sp.f.v=0;
st.sInit=true;
}else if(dt>0){
var tau=st.sPhase===0?F.lookTau*0.6:F.lookTau;
springTo(Sp.x,lk.x,tau,dt);springTo(Sp.y,lk.y,st.sPhase===0?tau:F.lookTauY,dt);springTo(Sp.z,lk.z,tau,dt);
springTo(Sp.f,Math.log(goal),F.fovTau,dt);
}
if(floor>0&&Sp.f.x<Math.log(floor)){Sp.f.x=Math.log(floor);if(Sp.f.v<0)Sp.f.v=0;}
Tg.set(Sp.x.x,Sp.y.x,Sp.z.x);
this._dFov=Math.exp(Sp.f.x);

STAND_W.x=Tg.x;STAND_W.z=Tg.z;
this._clampAngleFrom(P,b,Tg,this._limitingHalfFov(this._dFov)*0.86);
if(Tg.x!==STAND_W.x||Tg.z!==STAND_W.z){Sp.x.x=Tg.x;Sp.y.x=Tg.y;Sp.z.x=Tg.z;}
};


function finiteVec(v){return!!(v&&typeof v.x==='number'&&typeof v.z==='number'&&isFinite(v.x)&&isFinite(v.z));}


function clearAngle(eye,a,ra,b,rb){
var ax=a[0]-eye[0],ay=a[1]-eye[1],az=a[2]-eye[2],bx=b[0]-eye[0],by=b[1]-eye[1],bz=b[2]-eye[2];
var la=Math.sqrt(ax*ax+ay*ay+az*az)||1e-6,lb=Math.sqrt(bx*bx+by*by+bz*bz)||1e-6;
if(lb>la+ra+rb)return Infinity;
var ang=Math.acos(U.clamp((ax*bx+ay*by+az*bz)/(la*lb),-1,1));
return U.rad2deg(ang-Math.atan(ra/la)-Math.atan(rb/lb));
}
Director.prototype._enterWicket=function(opts){
opts=opts||{};
var st=this._st,F=this._frame.wicket,S=this._sp,h=this._hand;
var s=finiteVec(opts.stumps)?opts.stumps:finiteVec(opts.target)?opts.target:null;
var sx=s?s.x:0,sz=s?s.z:CFG.PITCH.STRIKER_STUMPS_Z;
var end=sz>=0?1: -1;
var dx=0,dz=end;
if(finiteVec(opts.dir)&&Math.abs(opts.dir.x)+Math.abs(opts.dir.z)>1e-4){dx=opts.dir.x;dz=opts.dir.z;}
var dl=Math.sqrt(dx*dx+dz*dz);dx/=dl;dz/=dl;
if(dz*end<0.35){
dz=0.35*end;var sl=Math.sqrt(Math.max(0,1-dz*dz));dx=dx>=0?sl: -sl;
}
var ox=dz,oz= -dx;
if(ox*h<0){ox= -ox;oz= -oz;}

var avoid=[[S.x,0.5,S.z],[S.x,1.05,S.z],[S.x,1.55,S.z]];
if(Array.isArray(opts.avoid)){
for(var i=0;i<opts.avoid.length;i++){
var a=opts.avoid[i];
if(finiteVec(a))avoid.push([a.x,typeof a.y==='number'?a.y:1,a.z]);
}
}
var stumpsMid=[sx,0.4,sz],eye=[0,F.height,0];
var best=F.front,bestSep= -Infinity;
for(var step=0;step<=16;step++){
var front=F.front+(step%2?1: -1)*Math.ceil(step/2)*5;
if(front<15||front>80)continue;
var ar=U.deg2rad(front),cx=ox*Math.cos(ar)-dx*Math.sin(ar),cz=oz*Math.cos(ar)-dz*Math.sin(ar);
eye[0]=sx+cx*F.dist;eye[2]=sz+cz*F.dist;
var sep=Infinity;
for(var j=0;j<avoid.length;j++)sep=Math.min(sep,clearAngle(eye,stumpsMid,0.2,avoid[j],0.32));
if(sep>bestSep){bestSep=sep;best=front;}
if(sep>=F.clear){best=front;break;}
}
var br=U.deg2rad(best);
st.wFront=best;st.wClear=bestSep;
st.basePos.set(sx+(ox*Math.cos(br)-dx*Math.sin(br))*F.dist,F.height,sz+(oz*Math.cos(br)-dz*Math.sin(br))*F.dist);
st.baseTarget.set(sx+dx*F.lookBack,F.lookY,sz+dz*F.lookBack);
};
Director.prototype._poseWicket=function(){
var st=this._st,F=this._frame.wicket;
var k=U.easeOutCubic(U.clamp(this.modeTime/F.pushSec,0,1));
this._dPos.copy(st.basePos).lerp(st.baseTarget,k*F.push);
this._dPos.y+=F.rise*k;
if(this._dPos.y<LIMITS.minY)this._dPos.y=LIMITS.minY;
this._dTarget.copy(st.baseTarget);
this._dTarget.y+=F.rise*1.6*k;
this._dFov=F.fov;
};



Director.prototype._umpireFace=function(out){
var st=this._st,v=null,ch=st.uObj;
if(st.uFn){try{v=st.uFn();}catch(e){v=null;}}
else if(ch){
var c=ch.getHeadWorldPosition?ch:(ch.userData&&ch.userData.character)||null;
if(c&&c.getHeadWorldPosition){try{return c.getHeadWorldPosition(out);}catch(e2){}}
if(ch.isObject3D){ch.getWorldPosition(out);out.y+=EYE_HEIGHT;return out;}
}else v=st.uPoint;
if(finiteVec(v)&&isFinite(v.y)){
out.set(v.x,v.y,v.z);
if(v.y<1)out.y+=EYE_HEIGHT;
}
return out;
};
Director.prototype._enterUmpire=function(opts){
opts=opts||{};
var st=this._st,F=this._frame.umpire,t=opts.target;
st.uFn=typeof t==='function'?t:null;
st.uObj= !st.uFn&&t&&(t.isObject3D||t.getHeadWorldPosition)?t:null;
if(!st.uPoint){st.uPoint=new THREE.Vector3();st.uFace=new THREE.Vector3();st.uDir=new THREE.Vector3();}
var U0=CFG.POS.UMPIRE_BOWLER_END||{x: -0.2,z: -12.3};
if(!st.uFn&& !st.uObj){
if(finiteVec(t))st.uPoint.set(t.x,typeof t.y==='number'?t.y:0,t.z);
else st.uPoint.set(U0.x,0,U0.z);
}
this._umpireFace(st.uFace);


var fx,fz;
if(opts.dir&&isFinite(opts.dir.x)&&isFinite(opts.dir.z)){fx=opts.dir.x;fz=opts.dir.z;}
else{
var obj=st.uObj?(st.uObj.root||st.uObj):null;
if(obj&&obj.isObject3D){
obj.updateWorldMatrix(true,false);
var e=obj.matrixWorld.elements;
fx=e[8];fz=e[10];
}else{fx= -st.uFace.x;fz=CFG.PITCH.STRIKER_STUMPS_Z-st.uFace.z;}
var fl=Math.sqrt(fx*fx+fz*fz)||1;fx/=fl;fz/=fl;
var px=fz,pz= -fx;
if(px*this._hand<0&&Math.abs(fz)>0.5){px= -px;pz= -pz;}
fx+=px*F.dirX;fz+=pz*F.dirX;
}
var l=Math.sqrt(fx*fx+fz*fz)||1;
st.uDir.set(fx/l,0,fz/l);
};
Director.prototype._poseUmpire=function(dt){
var st=this._st,F=this._frame.umpire;
var face=this._umpireFace(this._v2.copy(st.uFace));
if(dt>0)st.uFace.lerp(face,1-Math.exp(-9*dt));else st.uFace.copy(face);
var k=U.easeInOutCubic(U.clamp(this.modeTime/F.pushSec,0,1));
var dist=F.dist*(1-F.push*k),d=st.uDir;
this._dPos.set(st.uFace.x+d.x*dist,st.uFace.y+F.up,st.uFace.z+d.z*dist);
this._dTarget.set(st.uFace.x,st.uFace.y+F.lift,st.uFace.z);
this._dFov=F.fov;
};



Director.prototype._previewSample=function(){
var st=this._st,t=st.pvTarget,ok=false;
st.pvCone=false;
var ch=t?(t.getHeadWorldPosition?t:(t.userData&&t.userData.character)||null):null;
if(ch&&ch.getHeadWorldPosition&&ch.root){
try{ch.getHeadWorldPosition(st.pvEyes);ch.root.getWorldPosition(st.pvFeet);ok=true;}catch(e){ok=false;}
st.pvCone=ch.headwear==='traffic_cone';
}
if(!ok&&t&&t.isObject3D){
t.getWorldPosition(st.pvFeet);
st.pvEyes.copy(st.pvFeet);st.pvEyes.y+=EYE_HEIGHT*(t.scale?t.scale.y:1);
ok=true;
}
if(!ok&&finiteVec(t)&&isFinite(t.y)){
if(t.y>0.9){st.pvEyes.set(t.x,t.y,t.z);st.pvFeet.set(t.x,t.y-EYE_HEIGHT,t.z);}
else{st.pvFeet.set(t.x,t.y,t.z);st.pvEyes.set(t.x,t.y+EYE_HEIGHT,t.z);}
ok=true;
}
if(!ok){st.pvFeet.set(0,0,4);st.pvEyes.set(0,EYE_HEIGHT,4);}
};

Director.prototype._previewGoal=function(){
var st=this._st,F=this._frame.preview,g=st.pvGoal,r=st.pvRect;
var feet=st.pvFeet,eyes=st.pvEyes,cone=st.pvCone?0.24:0,top,bottom,width,fill;
if(st.pvFocus==='body'){
top=eyes.y+F.bodyTop+cone;bottom=feet.y-0.03;width=F.bodyWidth;fill=F.bodyFill;
g.cx=feet.x;g.cz=feet.z;
}else{
top=eyes.y+F.faceTop+cone;bottom=eyes.y+F.faceTop-F.faceSpan;width=F.faceWidth;fill=F.faceFill;
g.cx=eyes.x;g.cz=eyes.z;
}
var tv=Math.tan(U.deg2rad(st.pvFovT)/2);
var dH=(top-bottom)/(2*tv*Math.max(0.05,r[3])*fill);
var dW=width/(2*tv*this.aspect*Math.max(0.05,r[2])*fill);
g.dist=U.clamp(Math.max(dH,dW),0.6,40);
g.cy=(top+bottom)/2;
g.fx=r[0]+r[2]/2;g.fy=r[1]+r[3]/2;
};

Director.prototype._previewTargets=function(opts,tau){
opts=opts||{};
var st=this._st,F=this._frame.preview;
if(!st.pvFeet){
st.pvFeet=new THREE.Vector3();st.pvEyes=new THREE.Vector3();st.pvGoal={};
st.pv={cx:spring(0),cy:spring(0),cz:spring(0),ld:spring(0),fx:spring(0.5),fy:spring(0.5),yaw:spring(0),fov:spring(F.fov)};
}
st.pvTarget=opts.target||null;
st.pvFocus=opts.focus==='body'?'body':'face';
var vp=opts.viewport;
st.pvRect=(vp&&isFinite(vp.x)&&isFinite(vp.y)&&vp.w>0.02&&vp.h>0.02)
?[U.clamp(vp.x,-0.5,1.5),U.clamp(vp.y,-0.5,1.5),Math.min(vp.w,2),Math.min(vp.h,2)]:[0.08,0.06,0.84,0.6];
st.pvYawT=isFinite(opts.yaw)? +opts.yaw:0;
st.pvFovT=isFinite(opts.fov)&&opts.fov>5&&opts.fov<120? +opts.fov:F.fov;
st.pvTau=tau>0?tau:0;
this._previewSample();
this._previewGoal();
if(!(tau>0)){
var g=st.pvGoal,S=st.pv;
S.cx.x=g.cx;S.cy.x=g.cy;S.cz.x=g.cz;S.ld.x=Math.log(g.dist);S.fx.x=g.fx;S.fy.x=g.fy;
S.yaw.x=st.pvYawT;S.fov.x=st.pvFovT;
for(var k in S)if(Object.prototype.hasOwnProperty.call(S,k))S[k].v=0;
}
};
Director.prototype._posePreview=function(dt){
var st=this._st;
if(!st.pv)this._previewTargets(this.opts,0);
this._previewSample();
this._previewGoal();
var g=st.pvGoal,S=st.pv;

var tau=Math.max(st.pvTau,0.12);
springTo(S.cx,g.cx,tau,dt);springTo(S.cy,g.cy,tau,dt);springTo(S.cz,g.cz,tau,dt);
springTo(S.ld,Math.log(g.dist),tau,dt);
springTo(S.fx,g.fx,tau,dt);springTo(S.fy,g.fy,tau,dt);
springTo(S.yaw,S.yaw.x+wrapRad(st.pvYawT-S.yaw.x),tau,dt);
springTo(S.fov,st.pvFovT,tau,dt);
var dist=Math.exp(S.ld.x),yaw=S.yaw.x,fov=S.fov.x;
var dx=Math.sin(yaw),dz=Math.cos(yaw);
this._dPos.set(S.cx.x+dx*dist,S.cy.x,S.cz.x+dz*dist);

var th=Math.tan(U.deg2rad(fov)/2);
var ox=(S.fx.x*2-1)*dist*th*this.aspect,oy=(1-S.fy.x*2)*dist*th;
this._dTarget.set(S.cx.x-dz*ox,S.cy.x-oy,S.cz.x+dx*ox);
this._dFov=fov;
};

Director.prototype.debugPreview=function(){
var st=this._st;
if(this.mode!=='preview'|| !st.pv)return null;
return{focus:st.pvFocus,rect:st.pvRect.slice(),dist: +Math.exp(st.pv.ld.x).toFixed(3),goalDist: +st.pvGoal.dist.toFixed(3),
yaw: +st.pv.yaw.x.toFixed(3),fov: +st.pv.fov.x.toFixed(2)};
};


Director.prototype._enterBoundary=function(opts){
var st=this._st;
st.bAngle=typeof opts.angleDeg==='number'&&isFinite(opts.angleDeg)?opts.angleDeg:0;

var S=this._sp,d=U.dirFromAngleDeg(st.bAngle),R=CFG.BOUNDARY_RADIUS;
var bdot=S.x*d.x+S.z*d.z,c=S.x*S.x+S.z*S.z-R*R;
var tt= -bdot+Math.sqrt(Math.max(0,bdot*bdot-c));
st.focus.set(S.x+d.x*tt,0,S.z+d.z*tt);
st.dir.set(d.x,0,d.z);
};
Director.prototype._poseBoundary=function(){
var st=this._st,F=this._frame.boundary,t=this.modeTime;
var d=st.dir,P=st.focus;
var sway=Math.sin(t*0.35)*F.drift;

this._dPos.set(P.x-d.x*F.inset-d.z*sway,F.height+F.rise*Math.min(t,6),P.z-d.z*F.inset+d.x*sway);
var r=Math.sqrt(this._dPos.x*this._dPos.x+this._dPos.z*this._dPos.z);
if(r>LIMITS.maxRadius){this._dPos.x*=LIMITS.maxRadius/r;this._dPos.z*=LIMITS.maxRadius/r;}
this._dTarget.set(P.x+d.x*F.beyond,F.lookY,P.z+d.z*F.beyond);
this._dFov=F.fov;
};


Director.prototype._enterMenu=function(opts){
var st=this._st,F=this._frame.menu;
var f=opts.focus;
st.focus.set(0,0,4);
if(f&&typeof f.x==='number')st.focus.set(f.x,f.y||0,f.z);
st.mRadius=typeof opts.radius==='number'?opts.radius:F.radius;
if(typeof opts.width==='number'){
var half=Math.atan(Math.tan(U.deg2rad(F.fov)/2)*this.aspect);
st.mRadius=Math.max(st.mRadius,opts.width/Math.tan(half)*1.08);
}
st.mAz=typeof opts.azimuthDeg==='number'?U.deg2rad(opts.azimuthDeg):0;


st.mFrameY=null;
st.mFrameX=null;
var b=opts.band;
if(b&&isFinite(b.top)&&isFinite(b.bottom)&&b.bottom-b.top>0.08){
var band=b.bottom-b.top,sh=isFinite(opts.subjectHeight)?opts.subjectHeight:2.0;
var tv=Math.tan(U.deg2rad(F.fov)/2);
st.mRadius=Math.max(st.mRadius,sh/(2*tv*band*0.86)/(1-F.zoom));
st.mFrameY=(b.top+b.bottom)/2;
st.mSubjectY=sh*0.48;
}


if(b&&isFinite(b.left)&&isFinite(b.right)&&b.right-b.left>0.1){
st.mFrameX=(b.left+b.right)/2;
if(typeof opts.width==='number'){
var th=Math.tan(U.deg2rad(F.fov)/2)*this.aspect;
st.mRadius=Math.max(st.mRadius,opts.width/(th*(b.right-b.left))*1.08);
}
}
st.mFov=F.fov;
if(opts.room&&opts.room.halfW>0)this._menuRoom(opts.room);
};






var MENU_ROOM={side:1.9,back:1.0,swingMax:165,fovMax:76};
Director.prototype._menuRoom=function(R){
var st=this._st,F=this._frame.menu,fx=st.focus.x,fz=st.focus.z;
var xm=R.halfW-MENU_ROOM.side,zm=(R.back>0?R.back:1e9)-MENU_ROOM.back;
function lim(az){
var s=Math.sin(az),c=Math.cos(az),m=Infinity;
if(s>1e-4)m=Math.min(m,(xm-fx)/s);else if(s< -1e-4)m=Math.min(m,(xm+fx)/ -s);
if(c>1e-4)m=Math.min(m,(zm-fz)/c);
return m;
}
var r=st.mRadius,az=st.mAz;
if(lim(az)<r&&Math.abs(Math.sin(az))>0.2&&Math.cos(az)<0.35){
var sg=Math.sin(az)<0? -1:1,a=Math.abs(az),top=U.deg2rad(MENU_ROOM.swingMax);
while(lim(sg*a)<r&&a<top)a=Math.min(top,a+U.deg2rad(1));
st.mAz=az=sg*a;
}
var m=lim(az);
if(m<r){
m=Math.max(1.5,m);
var k=r/m,f=2*U.rad2deg(Math.atan(Math.tan(U.deg2rad(F.fov)/2)*k));
st.mFov=Math.min(MENU_ROOM.fovMax,f);
st.mRadius=m;
}
};
Director.prototype._poseMenu=function(){
var st=this._st,F=this._frame.menu,t=this.modeTime;
var w=Math.PI*2/F.period;

var az=st.mAz,r=st.mRadius;
this._dPos.set(st.focus.x+Math.sin(az)*r,st.focus.y+F.height,st.focus.z+Math.cos(az)*r);
var fov=(st.mFov>0?st.mFov:F.fov)*(1-F.zoom*(0.5-0.5*Math.cos(t*w*0.8)));
var tv=Math.tan(U.deg2rad(fov)/2);
var lookY=F.lookUp;

if(st.mFrameY!==null)lookY=st.mSubjectY+(2*st.mFrameY-1)*r*tv;
lookY+=r*Math.tan(U.deg2rad(F.tilt)*Math.sin(t*w*0.55+0.8));


var dx=st.mFrameX!==null&&st.mFrameX!==undefined?(1-2*st.mFrameX)*r*tv*this.aspect:0;
dx+=r*Math.tan(U.deg2rad(F.pan)*Math.sin(t*w));
this._dTarget.set(st.focus.x+Math.cos(az)*dx,st.focus.y+lookY,st.focus.z-Math.sin(az)*dx);
this._dFov=fov;
};





Director.prototype._enterIntro=function(opts){
var st=this._st,t=opts.target;
st.faceFn=typeof t==='function'?t:null;
if(t&&typeof t.x==='number')st.face.set(t.x,t.y,t.z);
else if(!st.faceFn)st.face.set(0.6,1.72,-20);
if(st.faceFn)this._sampleFace();
if(opts.dir&&typeof opts.dir.x==='number')st.dir.set(opts.dir.x,0,opts.dir.z);
else st.dir.set(0.05-st.face.x,0,15.5-st.face.z);
if(st.dir.lengthSq()<1e-6)st.dir.set(0,0,1);
st.dir.normalize();
var fr=opts.frame;
st.frameX=fr&&isFinite(fr.x)?U.clamp(fr.x,0.05,0.95):0.5;
st.frameY=fr&&isFinite(fr.y)?U.clamp(fr.y,0.05,0.95):0.5;
st.iDist=isFinite(opts.dist)&&opts.dist>0.3?opts.dist:null;
st.iSide=isFinite(opts.side)?opts.side:null;
st.iFov=st.iFov0=isFinite(opts.fov)&&opts.fov>5?opts.fov:null;
st.iPush=isFinite(opts.push)?opts.push:null;
st.iGoal=null;

var fit=opts.fit?this._introFit(opts.fit):null;
if(fit){st.iPush=0;st.frameX=fit.x;st.frameY=fit.y;st.iFov=fit.fov;}
};





Director.prototype._introFit=function(fit){
if(!fit|| !(fit.W>0&&fit.H>0&&fit.r-fit.l>4&&fit.b-fit.t>4&&fit.up>0&&fit.down>0&&fit.half>0))return null;
var F=this._frame.intro,st=this._st;
var d0=st.iDist!==null?st.iDist:F.dist,sd=st.iSide!==null?st.iSide:F.side;
var dist=Math.sqrt(d0*d0+sd*sd);
var fill=fit.fill>0&&fit.fill<=1?fit.fill:0.82;
var s=Math.min((fit.b-fit.t)*fill/(fit.up+fit.down),(fit.r-fit.l)*fill/(2*fit.half));
var sMax=fit.H/(2*dist*Math.tan(U.deg2rad(st.iFov0!==null?st.iFov0:F.fov)/2));
if(s>sMax)s=sMax;
var fov=U.clamp(2*U.rad2deg(Math.atan(fit.H/(2*dist*s))),10,80);
s=fit.H/(2*dist*Math.tan(U.deg2rad(fov)/2));
var cx=(fit.l+fit.r)/2,cy=(fit.t+fit.b)/2;
return{x:U.clamp(cx/fit.W,0.05,0.95),y:U.clamp((cy+(fit.up-fit.down)/2*s)/fit.H,0.05,0.95),fov:fov};
};




Director.prototype.introReframe=function(frame,fov){
if(this.mode!=='intro')return false;
var st=this._st;
if(frame&&isFinite(frame.up)){
var f=this._introFit(frame);
if(!f)return false;
frame=f;fov=f.fov;
}
if(!st.iGoal)st.iGoalT=0;
var g=st.iGoal||(st.iGoal={x:st.frameX,y:st.frameY,fov:st.iFov});
if(frame&&isFinite(frame.x))g.x=U.clamp(frame.x,0.05,0.95);
if(frame&&isFinite(frame.y))g.y=U.clamp(frame.y,0.05,0.95);
if(isFinite(fov)&&fov>5)g.fov=fov;
return true;
};
Director.prototype._sampleFace=function(){
var st=this._st,v=null;
try{v=st.faceFn();}catch(e){v=null;}
if(v&&typeof v.x==='number'&&isFinite(v.x)&&isFinite(v.y)&&isFinite(v.z))st.face.set(v.x,v.y,v.z);
};
Director.prototype._poseIntro=function(){
var st=this._st,F=this._frame.intro;
if(st.faceFn)this._sampleFace();
if(st.iGoal){

var tn=U.now(),rdt=st.iGoalT?Math.min(0.1,Math.max(0,(tn-st.iGoalT)/1000)):0;
st.iGoalT=tn;
var gk=1-Math.exp(-rdt/0.1),g=st.iGoal,f0=st.iFov!==null?st.iFov:F.fov;
st.frameX+=(g.x-st.frameX)*gk;
st.frameY+=(g.y-st.frameY)*gk;
if(g.fov!==null)st.iFov=f0+(g.fov-f0)*gk;
}
var push=st.iPush!==null?st.iPush:F.push;
var k=U.easeInOutCubic(U.clamp(this.modeTime/F.pushSec,0,1));
var dist=(st.iDist!==null?st.iDist:F.dist)*(1-push*k);
var side=st.iSide!==null?st.iSide:F.side;
var fov=st.iFov!==null?st.iFov:F.fov;
var d=st.dir;

var rx= -d.z,rz=d.x;
this._dPos.set(st.face.x+d.x*dist+rx*side,st.face.y+F.up,st.face.z+d.z*dist+rz*side);
var framed=st.frameX!==0.5||st.frameY!==0.5;
this._dTarget.set(st.face.x,st.face.y-(framed?0:F.lookDown),st.face.z);
if(framed){

var ex=this._dTarget.x-this._dPos.x,ez=this._dTarget.z-this._dPos.z;
var el=Math.sqrt(ex*ex+ez*ez)||1;
var th=Math.tan(U.deg2rad(fov)/2);
var ox=(st.frameX*2-1)*el*th*this.aspect,oy=(1-st.frameY*2)*el*th;

this._dTarget.x-=(-ez/el)*ox;
this._dTarget.z-=(ex/el)*ox;
this._dTarget.y-=oy;
}
this._dFov=fov;
};


Director.prototype._bowlSubject=function(){
var fn=this._st.bSubject,v=null;
if(fn){try{v=fn();}catch(e){v=null;}}
return v&&typeof v.z==='number'&&isFinite(v.z)?v:null;
};
Director.prototype._bowlRunZ=function(){
var F=this._frame.bowling,s=this._bowlSubject();
return s?Math.min(F.runPos[2],s.z-F.back):F.runPos[2];
};
Director.prototype._enterBowling=function(opts){
var st=this._st,prev=st.bPhase;
st.bSubject=typeof opts.subject==='function'?opts.subject:null;
st.bPhase=opts.phase==='run'||opts.phase==='ball'?opts.phase:'aim';

if(st.bPhase==='run'|| !(prev==='run'&&st.bPhase==='ball'))st.bz=this._bowlRunZ();
st.bT0=this.modeTime;
};
Director.prototype._poseBowling=function(dt){
var F=this._frame.bowling,st=this._st;
var h=this._hand,r=this._rel;
if(st.bPhase==='aim'|| !st.bPhase){
this._dPos.set(h*F.aimPos[0],F.aimPos[1],F.aimPos[2]);
this._dTarget.set(h*F.aimTarget[0],F.aimTarget[1],F.aimTarget[2]);
this._dFov=F.aimFov;
return;
}
if(this._style==='tv'){


var g=this._batGoal||(this._solveBatting(true),this._batGoal),E=g.pos,cp=Math.cos(g.pitch);
this._dPos.set(h*E[0],E[1],E[2]);
this._dTarget.set(h*(E[0]+Math.sin(g.yaw)*cp*g.dist),E[1]+Math.sin(g.pitch)*g.dist,E[2]+Math.cos(g.yaw)*cp*g.dist);
var zk=st.bPhase==='ball'?U.easeOutCubic(U.clamp((this.modeTime-st.bT0)/F.zoomSec,0,1)):0;
this._dFov=g.fov*(1-0.12*zk);
return;
}
var want=this._bowlRunZ();
st.bz=dt>0?U.damp(st.bz,want,F.lambda,dt):(isFinite(st.bz)?st.bz:want);
var k=U.clamp((st.bz-(F.runPos[2]-12))/12,0,1);
this._dPos.set(r*F.runPos[0],U.lerp(F.runY0,F.runPos[1],U.smoothstep(0,1,k)),st.bz);
var z=st.bPhase==='ball'?U.easeOutCubic(U.clamp((this.modeTime-st.bT0)/F.zoomSec,0,1)):0;
this._dTarget.set(U.lerp(r*F.runTarget[0],h*F.ballTarget[0],z),U.lerp(F.runTarget[1],F.ballTarget[1],z),U.lerp(F.runTarget[2],F.ballTarget[2],z));
this._dFov=U.lerp(F.runFov,F.ballFov,z);
};


Director.prototype.bowlingPose=function(){
var F=this._frame.bowling;
if(!F)return null;
if(this._style==='tv')return this.battingPose();
var r=this._rel,dx=r*(F.runTarget[0]-F.runPos[0]),dy=F.runTarget[1]-F.runPos[1],dz=F.runTarget[2]-F.runPos[2];
var hz=Math.sqrt(dx*dx+dz*dz);
return{pos:[r*F.runPos[0],F.runPos[1],F.runPos[2]],yaw:Math.atan2(dx,dz),pitch:Math.atan2(dy,hz),fov:F.runFov};
};


Director.prototype._poseReset=function(){
var F=this._frame.reset,k=U.easeInOutCubic(U.clamp(this.modeTime/F.riseSec,0,1));
this._dPos.set(F.pos[0],F.pos[1]+F.rise*k,F.pos[2]);
this._dTarget.set(F.target[0],F.target[1],F.target[2]);
this._dFov=F.fov;
};


Director.prototype._enterReplay=function(opts){
var st=this._st,t=opts.target,S=this._sp;
st.focus.set(t&&isFinite(t.x)?t.x:S.x,0,t&&isFinite(t.z)?t.z:S.z);
st.rpSide=opts.side=== -1? -1:1;
};
Director.prototype._poseReplay=function(){
var st=this._st,F=this._frame.replay,f=st.focus;
var k=U.easeInOutCubic(U.clamp(this.modeTime/F.pushSec,0,1));
var dist=F.dist*(1-F.push*k);
this._dPos.set(f.x+st.rpSide*dist,F.height,f.z-F.ahead);
this._dTarget.set(f.x,F.lookY,f.z-0.25);
this._dFov=F.fov;
};


Director.prototype._enterRunning=function(opts){
this._st.runSide=isFinite(opts.side)?U.clamp(opts.side,-1,1):0;
};
Director.prototype._poseRunning=function(){
var F=this._frame.running,sd=this._st.runSide||0;
var k=1-F.push*U.easeInOutCubic(U.clamp(this.modeTime/F.pushSec,0,1));
var tx=F.target[0]+sd*F.sideLook,ty=F.target[1],tz=F.target[2];
var px=F.pos[0]+sd*F.sideX,py=F.pos[1],pz=F.pos[2];
this._dPos.set(tx+(px-tx)*k,ty+(py-ty)*k,tz+(pz-tz)*k);
this._dTarget.set(tx,ty,tz);
this._dFov=F.fov;
};


function vecInto(v,out){
if(v&&typeof v.x==='number'&&isFinite(v.x)&&isFinite(v.y)&&isFinite(v.z)){out.set(v.x,v.y,v.z);return true;}
return false;
}





function catchBox(eye,pts,extra,aspect,F){
var mx=0,my=0,mz=0,i,p,dx,dy,dz,l;
for(i=0;i<pts.length;i++){
p=pts[i];dx=p.x-eye.x;dy=p.y-eye.y;dz=p.z-eye.z;l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;
mx+=dx/l;my+=dy/l;mz+=dz/l;
}
var yaw0=Math.atan2(mx,mz);
function ang(q){var ex=q.x-eye.x,ey=q.y-eye.y,ez=q.z-eye.z;return{y:wrapRad(Math.atan2(ex,ez)-yaw0),p:Math.atan2(ey,Math.sqrt(ex*ex+ez*ez))};}
var y0=Infinity,y1= -Infinity,p0=Infinity,p1= -Infinity,a;
for(i=0;i<pts.length;i++){a=ang(pts[i]);y0=Math.min(y0,a.y);y1=Math.max(y1,a.y);p0=Math.min(p0,a.p);p1=Math.max(p1,a.p);}
var ay0=y0,ay1=y1,ap0=p0,ap1=p1;
var maxV=U.deg2rad(F.fovMax)*F.margin,maxH=2*Math.atan(Math.tan(U.deg2rad(F.fovMax)/2)*aspect)*F.margin;
for(i=0;extra&&i<extra.length;i++){
a=ang(extra[i]);
if(Math.abs(a.y)>1.4)continue;
ay0=Math.min(ay0,a.y);ay1=Math.max(ay1,a.y);ap0=Math.min(ap0,a.p);ap1=Math.max(ap1,a.p);
if(a.y<y0)y0=Math.max(a.y,y1-maxH);
if(a.y>y1)y1=Math.min(a.y,y0+maxH);
if(a.p<p0)p0=Math.max(a.p,p1-maxV);
if(a.p>p1)p1=Math.min(a.p,p0+maxV);
}
function need(ya,yb,pa,pb){
var h=(yb-ya)/F.margin,v=(pb-pa)/F.margin;
return U.rad2deg(Math.max(v,2*Math.atan(Math.tan(Math.min(h,3)/2)/aspect)));
}
return{yaw:yaw0+(y0+y1)/2,pitch:(p0+p1)/2,h:y1-y0,v:p1-p0,vfov:need(y0,y1,p0,p1),all:need(ay0,ay1,ap0,ap1)};
}
function samplePts(fn,out){
var v=null;
if(typeof fn==='function'){try{v=fn();}catch(e){v=null;}}
out.length=0;
if(v&&v.length)for(var i=0;i<v.length;i++)if(v[i]&&isFinite(v[i].x)&&isFinite(v[i].y)&&isFinite(v[i].z))out.push(v[i]);
return out;
}
Director.prototype._enterCatch=function(opts){
var st=this._st;
if(!st.cEye){st.cEye=new THREE.Vector3();st.cLook=new THREE.Vector3();st.cPts=[];st.cExtra=[];st.cEyeNow={x:0,y:0,z:0};}
if(!vecInto(opts.eye,st.cEye))st.cEye.set(0,2.4,20);
st.cPoints=typeof opts.points==='function'?opts.points:null;
st.cExtraFn=typeof opts.extra==='function'?opts.extra:null;
st.cLookInit=false;
st.cFov=this._frame.catch.fov;
};
Director.prototype._poseCatch=function(dt){
var F=this._frame.catch,st=this._st;
var pts=samplePts(st.cPoints,st.cPts),extra=samplePts(st.cExtraFn,st.cExtra);

var k=F.push*U.easeInOutCubic(U.clamp(this.modeTime/F.pushSec,0,1));
this._dPos.copy(st.cEye);
if(pts.length)this._dPos.lerp(this._v2.set(pts[0].x,pts[0].y,pts[0].z),k);
if(!pts.length){this._dTarget.set(0,1,0);this._dFov=F.fov;return;}
var e=st.cEyeNow;e.x=this._dPos.x;e.y=this._dPos.y;e.z=this._dPos.z;
var box=catchBox(e,pts,extra,this.aspect,F),cp=Math.cos(box.pitch);
var tgt=this._v4.set(e.x+Math.sin(box.yaw)*cp*10,e.y+Math.sin(box.pitch)*10,e.z+Math.cos(box.yaw)*cp*10);
if(!st.cLookInit|| !(dt>0)){st.cLook.copy(tgt);st.cLookInit=true;}
else st.cLook.lerp(tgt,1-Math.exp(-F.lookLambda*dt));
this._dTarget.copy(st.cLook);
var want=U.clamp(box.vfov,F.fov,F.fovMax);
st.cFov=dt>0&&st.cLookInit?st.cFov+(want-st.cFov)*(1-Math.exp(-F.fovLambda*dt)):want;
this._dFov=st.cFov;
};


Director.prototype._enterThrow=function(opts){
var st=this._st;
if(!st.tEye){st.tEye=new THREE.Vector3();st.tLook=new THREE.Vector3();st.tPts=[];st.tExtra=[];st.tEyeNow={x:0,y:0,z:0};}
if(!vecInto(opts.eye,st.tEye))st.tEye.set(70,16,4);
st.tPoints=typeof opts.points==='function'?opts.points:null;
st.tExtraFn=typeof opts.extra==='function'?opts.extra:null;
st.tInit=false;
st.tFov=this._frame.throw.fov;
st.tBand=opts.band&&opts.band.length===4?opts.band:null;
};

Director.prototype._poseThrow=function(dt){
var F=this._frame.throw,st=this._st;
var pts=samplePts(st.tPoints,st.tPts),extra=samplePts(st.tExtraFn,st.tExtra);
this._dPos.copy(st.tEye);
if(!pts.length){if(extra.length)pts=[extra[0]];else{this._dTarget.set(0,0.5,0);this._dFov=F.fovMax;return;}}
var e=st.tEyeNow;e.x=st.tEye.x;e.y=st.tEye.y;e.z=st.tEye.z;
var box=catchBox(e,pts,extra,this.aspect,F),B=st.tBand;
if(B){box.vfov=U.clamp(bandLens(box,B,this.aspect),F.fov,F.fovMax);box.pitch-=(0.5-(B[0]+B[1])/2)*U.deg2rad(box.vfov);box.yaw+=Math.atan(2*B[3]*Math.tan(U.deg2rad(box.vfov)/2)*this.aspect);}
var cp=Math.cos(box.pitch);
var tgt=this._v4.set(e.x+Math.sin(box.yaw)*cp*10,e.y+Math.sin(box.pitch)*10,e.z+Math.cos(box.yaw)*cp*10);
var want=U.clamp(box.vfov,F.fov,F.fovMax);
if(!st.tInit|| !(dt>0)){st.tLook.copy(tgt);st.tFov=want;st.tInit=true;}
else{
st.tLook.lerp(tgt,1-Math.exp(-F.lookLambda*dt));
st.tFov+=(want-st.tFov)*(1-Math.exp(-F.fovLambda*dt));
}


var lk=st.tLook,lx=lk.x-e.x,ly=lk.y-e.y,lz=lk.z-e.z;
var yaw=Math.atan2(lx,lz),pitch=Math.atan2(ly,Math.sqrt(lx*lx+lz*lz)),need=0;
for(var i=0;i<pts.length;i++){
var px=pts[i].x-e.x,py=pts[i].y-e.y,pz=pts[i].z-e.z;
var sy=wrapRad(Math.atan2(px,pz)-yaw),ay=Math.abs(sy),ap=Math.atan2(py,Math.sqrt(px*px+pz*pz))-pitch;
if(B)need=Math.max(need,ap>0?ap/(0.5-B[0]):ap/(0.5-B[1]),2*Math.atan(Math.tan(Math.min(ay,1.5))/(B[2]-(sy>0?2: -2)*B[3])/this.aspect));
else need=Math.max(need,2*Math.abs(ap)/F.margin,2*Math.atan(Math.tan(Math.min(ay/F.margin,1.5))/this.aspect));
}
st.tFov=Math.max(st.tFov,Math.min(U.rad2deg(need),F.fovMax));
this._dTarget.copy(st.tLook);
this._dFov=st.tFov;
};


Director.prototype._enterMilestone=function(opts){
var st=this._st,F=this._frame.milestone,t=opts.subject;
st.msFn=typeof t==='function'?t:null;
if(t&&typeof t.x==='number')st.msHead.set(t.x,t.y,t.z);
else if(!st.msFn)st.msHead.set(0,1.6,0);
st.msInit=false;
this._msSample(0);
st.msYawFn=typeof opts.yaw==='function'?opts.yaw:null;


st.msYawOf=opts.yawOf&&opts.yawOf.rotation?opts.yawOf:null;
var dx=0,dz=1;
if(opts.dir&&isFinite(opts.dir.x)&&isFinite(opts.dir.z)&&Math.abs(opts.dir.x)+Math.abs(opts.dir.z)>1e-4){dx=opts.dir.x;dz=opts.dir.z;}
else{dx=this.position.x-st.msHead.x;dz=this.position.z-st.msHead.z;}
st.msAz0=Math.atan2(dx,dz);
st.msYaw=this._msYawNow(st.msAz0);
st.msSide=opts.side<0? -1:1;
st.msStyle=opts.style==='crane'||opts.style==='low'?opts.style:'orbit';
st.msSec=isFinite(opts.sec)&&opts.sec>0.5? +opts.sec:F.sec;
st.msDist=isFinite(opts.dist)&&opts.dist>0.5? +opts.dist:st.msStyle==='low'?F.lowDist:F.dist;
st.msFov=isFinite(opts.fov)&&opts.fov>5? +opts.fov:F.fov;
st.msFrameY=isFinite(opts.frameY)?U.clamp(+opts.frameY,0.2,0.7):F.frameY;
st.msLift=st.msStyle==='low'? -F.lowDrop:F.height;
if(isFinite(opts.lift))st.msLift+=U.clamp(+opts.lift,-1,3);
};




Director.prototype.milestoneEye=function(head,yaw,opts,u,out){
var F=this._frame.milestone,o=opts||{};
var style=o.style==='crane'||o.style==='low'?o.style:'orbit',side=o.side<0? -1:1;
var sec=isFinite(o.sec)&&o.sec>0.5? +o.sec:F.sec;
var dist0=isFinite(o.dist)&&o.dist>0.5? +o.dist:style==='low'?F.lowDist:F.dist;
var lift=(style==='low'? -F.lowDrop:F.height)+(isFinite(o.lift)?U.clamp(+o.lift,-1,3):0);
u=U.clamp(u,0,1);
var e=u*u*(3-2*u),T=u*sec;
var az=yaw+side*((F.lead-F.sweep*e)*Math.PI/180);
var dist=dist0*(1-F.push*e),y=head.y+lift+F.rise*e;
if(style==='crane'){
var c=U.clamp(T/F.craneSec,0,1),w=1-c*c*(3-2*c);
dist+=(F.craneDist-dist)*w;
y+=F.craneUp*w;
}
return out.set(head.x+Math.sin(az)*dist,Math.max(LIMITS.minY+0.15,y),head.z+Math.cos(az)*dist);
};

Director.prototype._msYawNow=function(fallback){
var st=this._st,v=null;
if(st.msYawOf){v=st.msYawOf.rotation.y;return isFinite(v)?v:fallback;}
if(st.msYawFn){try{v=st.msYawFn();}catch(e){v=null;}}
return typeof v==='number'&&isFinite(v)?v:fallback;
};

Director.prototype._msSample=function(dt){
var st=this._st,v=null;
if(st.msFn){try{v=st.msFn();}catch(e){v=null;}}
if(!(v&&typeof v.x==='number'&&isFinite(v.x)&&isFinite(v.y)&&isFinite(v.z)))return;
if(!st.msInit|| !(dt>0)){st.msHead.set(v.x,v.y,v.z);st.msInit=true;return;}
var k=1-Math.exp(-4.5*dt);
st.msHead.x+=(v.x-st.msHead.x)*k;st.msHead.y+=(v.y-st.msHead.y)*k;st.msHead.z+=(v.z-st.msHead.z)*k;
};
Director.prototype._poseMilestone=function(dt){


var st=this._st,F=this._frame.milestone,h=st.msHead;
this._msSample(dt);
var T=this.modeTime,u=T/st.msSec;
u=u<0?0:u>1?1:u;
var e=u*u*(3-2*u);

var want=st.msAz0,yv;
if(st.msYawOf){yv=st.msYawOf.rotation.y;if(isFinite(yv))want=yv;}
else if(st.msYawFn)want=this._msYawNow(st.msAz0);
if(dt>0){
var dd=want-st.msYaw;
while(dd>Math.PI)dd-=Math.PI*2;
while(dd< -Math.PI)dd+=Math.PI*2;
st.msYaw=st.msYaw+dd*(1-Math.exp(-F.yawLambda*dt));
}else st.msYaw=want;
var az=st.msYaw+st.msSide*((F.lead-F.sweep*e)*Math.PI/180);
var dist=st.msDist*(1-F.push*e),y=h.y+st.msLift+F.rise*e;
if(st.msStyle==='crane'){

var c=T/F.craneSec;
c=c<0?0:c>1?1:c;
var w=1-c*c*(3-2*c);
dist+=(F.craneDist-dist)*w;
y+=F.craneUp*w;
}
var P=this._dPos,Tg=this._dTarget;
P.x=h.x+Math.sin(az)*dist;P.y=Math.max(LIMITS.minY+0.15,y);P.z=h.z+Math.cos(az)*dist;

var fov=st.msFov*(1-0.06*e);
var ex=h.x-P.x,ey=h.y-P.y,ez=h.z-P.z;
var el=Math.sqrt(ex*ex+ez*ez)||1;
var th=Math.tan(fov*Math.PI/180/2);
Tg.x=h.x;Tg.y=h.y-(1-st.msFrameY*2)*el*th;Tg.z=h.z;
if(ey>el)Tg.y=h.y;
this._dFov=fov;
};





Director.prototype._enterTv=function(opts){
var st=this._st;
if(!st.tvLk){st.tvLk=new THREE.Vector3();st.tvEye=null;st.tvLook=null;st.tvFov=0.5;st.tvFovP= -1;st.tvLam=0.5;st.tvInit=false;st.tvRoll=null;}
st.tvEye=opts.eye||null;st.tvLook=opts.look||null;
st.tvRoll=typeof opts.roll==='function'?opts.roll:null;
st.tvFov=isFinite(opts.fov)&&opts.fov>3? +opts.fov:40;
st.tvFovP=isFinite(opts.fovP)&&opts.fovP>3? +opts.fovP: -1;
st.tvLam=isFinite(opts.lookLambda)&&opts.lookLambda>0? +opts.lookLambda:0;

st.tvZoom=typeof opts.zoom==='function'?opts.zoom:null;
st.tvInit=false;
};
Director.prototype._poseTv=function(dt){
var st=this._st,t=this.modeTime,E=st.tvEye,L=st.tvLook,P=this._dPos,Tg=this._dTarget,lk=st.tvLk;
if(typeof E==='function')E(t,P);else if(E)P.copy(E);
if(typeof L==='function')L(t,lk);else if(L)lk.copy(L);
if(st.tvLam>0&&st.tvInit&&dt>0){
var k=1-Math.exp(-st.tvLam*dt);
Tg.x+=(lk.x-Tg.x)*k;Tg.y+=(lk.y-Tg.y)*k;Tg.z+=(lk.z-Tg.z)*k;
}else{Tg.x=lk.x;Tg.y=lk.y;Tg.z=lk.z;}
st.tvInit=true;

this._dFov=st.tvFovP>0?st.tvFovP+(st.tvFov-st.tvFovP)*aspectMix(this.aspect):st.tvFov*this._frame.tv.fovK;
if(st.tvZoom){var zk= +st.tvZoom(t);if(zk>0.2&&zk<3)this._dFov*=zk;}
this._longLensNear();
};





Director.prototype._longLensNear=function(){
var st=this._st,cam=this.camera,P=this._dPos,Tg=this._dTarget;
if(!(this._dFov<12)){if(st.wNear)this._topNearOff();return;}
var dx=Tg.x-P.x,dy=Tg.y-P.y,dz=Tg.z-P.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz);
var nr=U.clamp(d*0.4,0.1,60);
if(!st.wNear){st.wNear=true;st.wNear0=cam.near;st.wFar0=cam.far;}
if(Math.abs(cam.near-nr)>nr*0.08){cam.near=nr;cam.updateProjectionMatrix();}
};


Director.prototype.hold=function(on){this._held= !!on;return this._held;};
Director.prototype._enterWatch=function(opts){
var st=this._st;
if(!st.wLk){st.wLk=new THREE.Vector3();st.wFov=0;}
st.wView=opts.view==='umpire'?'umpire':opts.view==='top'?'top':opts.view==='tv'?'tv':'side';
st.wHand=opts.hand<0? -1:1;
st.wUmpX=isFinite(opts.umpX)? +opts.umpX: -0.2*st.wHand;
st.wBall=typeof opts.ball==='function'?opts.ball:null;
st.wGoal=typeof opts.goal==='function'?opts.goal:null;
st.wInit=false;
st.wDrift=0;
if(st.wView==='top')this.watchTop({orient:opts.orient,round:opts.round,cut:true});
if(st.wView==='tv')this.watchTv(opts.shot||null,true);
};










Director.prototype.watchTv=function(shot,cut){
var st=this._st;
if(!st.tvPts){st.tvPts=[];for(var i=0;i<16;i++)st.tvPts.push({x:0,y:0,z:0});}
st.tvShot=shot||null;
st.tvT0=this.mode==='watch'?this.modeTime:0;
if(cut)st.wInit=false;
};

Director.prototype.watchTvState=function(){
var st=this._st;
if(this.mode!=='watch'||st.wView!=='tv')return null;
return{fov:Math.round(this.fov*100)/100,eye:[Math.round(this.position.x),Math.round(this.position.y),Math.round(this.position.z)],
look:[Math.round(this.target.x),Math.round(this.target.y*10)/10,Math.round(this.target.z)]};
};

Director.prototype.watchTop=function(o){
var st=this._st;
o=o||{};
if(isFinite(o.orient)&&o.orient>0)st.wMix=aspectMix(+o.orient);
else if(!isFinite(st.wMix))st.wMix=aspectMix(this.aspect);
if(o.round!==undefined)st.wRound= !!o.round;
if(o.cut)st.wCut=true;
};




var DRIFT={pan:1.6,tilt:1.1,zoom:0.07};
Director.prototype.watchDrift=function(u){
var st=this._st;
st.wDrift=u>0?(u>1?1: +u):0;
return st.wDrift;
};

Director.prototype.watchScale=function(lensPx){
var st=this._st;
if(this.mode!=='watch'||st.wView!=='top'|| !(st.wDist>0)|| !(lensPx>0))return 0;
return lensPx/(2*st.wDist*Math.tan(U.deg2rad(this.fov)/2));
};




var TOP={pts:new Float64Array(3*24),n:0,F:null,mix: -1,fit:{cx:0,cz:0,D:30}};
function topPt(x,y,z){
if(TOP.n>=24)return;
var i=TOP.n*3;
TOP.pts[i]=x;TOP.pts[i+1]=y;TOP.pts[i+2]=z;
TOP.n++;
}
function topFraming(mix){
if(!TOP.F||TOP.mix!==mix){TOP.mix=mix;TOP.F=mixPair(FRAMINGS.watch,mix);}
return TOP.F;
}
function topNeed(P,n,cx,cz,sT,cT,k,a,round){
var D=0;
for(var i=0;i<n;i++){
var dx=P[i*3]-cx,h=P[i*3+1],dz=P[i*3+2]-cz,up=h*sT-dz*cT,back=dz*sT+h*cT;
var need=(round?Math.sqrt(dx*dx/(a*a)+up*up)/k:Math.max(Math.abs(dx)/(k*a),Math.abs(up)/k))+back;
if(need>D)D=need;
}
return D;
}
function topFit(F,aspect,round){
var t=U.deg2rad(F.topTilt),sT=Math.sin(t),cT=Math.cos(t),k=Math.tan(U.deg2rad(F.topFov)/2)*F.topMargin;
var a=Math.max(0.2,aspect||1),P=TOP.pts,n=TOP.n,i;
var x0=Infinity,x1= -Infinity,z0=Infinity,z1= -Infinity;
for(i=0;i<n;i++){
var px=P[i*3],pz=P[i*3+2];
if(px<x0)x0=px;if(px>x1)x1=px;if(pz<z0)z0=pz;if(pz>z1)z1=pz;
}
var cx=(x0+x1)/2,cz=(z0+z1)/2,D=F.topMinD;
for(var it=0;it<3;it++){
D=Math.max(F.topMinD,topNeed(P,n,cx,cz,sT,cT,k,a,round));

var sxA=Infinity,sxB= -Infinity,syA=Infinity,syB= -Infinity;
for(i=0;i<n;i++){
var ex=P[i*3]-cx,eh=P[i*3+1],ez=P[i*3+2]-cz,dep=Math.max(1,D-ez*sT-eh*cT);
var sx=ex/dep,sy=(eh*sT-ez*cT)/dep;
if(sx<sxA)sxA=sx;if(sx>sxB)sxB=sx;if(sy<syA)syA=sy;if(sy>syB)syB=sy;
}
cx+=(sxA+sxB)/2*D;
cz-=(syA+syB)/2*D/cT;
}
TOP.fit.cx=cx;TOP.fit.cz=cz;
TOP.fit.D=Math.max(F.topMinD,topNeed(P,n,cx,cz,sT,cT,k,a,round));
return TOP.fit;
}
Director.prototype._poseTop=function(dt){
var st=this._st,F=topFraming(isFinite(st.wMix)?st.wMix:aspectMix(this.aspect)),P=this._dPos,Tg=this._dTarget;
TOP.n=0;
var hz=(F.topZ1-F.topZ0)/2,czR=(F.topZ0+F.topZ1)/2,i;
for(i=0;i<12;i++){var th=i*Math.PI/6;topPt(F.topX*Math.cos(th),0,czR+hz*Math.sin(th));}
if(F.topFollow>0.5){
var b=null,g=null,pad=F.topPad;
if(st.wBall){try{b=st.wBall();}catch(e){b=null;}}
if(st.wGoal){try{g=st.wGoal();}catch(e2){g=null;}}
if(b&&isFinite(b.x)&&isFinite(b.y)&&isFinite(b.z)){
var bx=U.clamp(b.x,-72,72),bz=U.clamp(b.z,-72,72),by=U.clamp(b.y,0,40);
topPt(bx-pad,by,bz-pad);topPt(bx+pad,by,bz-pad);topPt(bx-pad,by,bz+pad);topPt(bx+pad,by,bz+pad);
}
if(g&&isFinite(g.x)&&isFinite(g.z)){
var gx=U.clamp(g.x,-72,72),gz=U.clamp(g.z,-72,72);
topPt(gx-pad,0,gz-pad);topPt(gx+pad,0,gz-pad);topPt(gx-pad,0,gz+pad);topPt(gx+pad,0,gz+pad);
}
}
var fit=topFit(F,this.aspect,!!st.wRound);
if(!st.tc)st.tc={x:spring(fit.cx),z:spring(fit.cz),d:spring(Math.log(fit.D))};
var S=st.tc;
if(!st.wInit||st.wCut){
S.x.x=fit.cx;S.z.x=fit.cz;S.d.x=Math.log(fit.D);S.x.v=S.z.v=S.d.v=0;
}else if(dt>0){
springTo(S.x,fit.cx,F.topPan,dt);springTo(S.z,fit.cz,F.topPan,dt);springTo(S.d,Math.log(fit.D),F.topZoom,dt);
}
st.wInit=true;st.wCut=false;
var t=U.deg2rad(F.topTilt),D=Math.exp(S.d.x);
P.set(S.x.x,D*Math.cos(t),S.z.x+D*Math.sin(t));
Tg.set(S.x.x,0,S.z.x);
this._dFov=F.topFov;


var u=st.wDrift>0?Math.min(1,st.wDrift):0;
if(u>0){
var dx=Tg.x-P.x,dy=Tg.y-P.y,dz=Tg.z-P.z,L=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;
var yaw=Math.atan2(dx,dz)+U.deg2rad(DRIFT.pan)*u,sp=dy/L;
var pitch=Math.asin(sp< -1? -1:sp>1?1:sp)-U.deg2rad(DRIFT.tilt)*u,cp=Math.cos(pitch);
Tg.set(P.x+Math.sin(yaw)*cp*L,P.y+Math.sin(pitch)*L,P.z+Math.cos(yaw)*cp*L);
this._dFov=F.topFov*(1-DRIFT.zoom*u);
}
st.wDist=D;


var cam=this.camera,nr=U.clamp(D*0.3,0.1,60),fr=Math.max(1000,D+420);
if(!st.wNear){st.wNear=true;st.wNear0=cam.near;st.wFar0=cam.far;}
if(Math.abs(cam.near-nr)>nr*0.08||cam.far!==fr){cam.near=nr;cam.far=fr;cam.updateProjectionMatrix();}
};

Director.prototype._topNearOff=function(){
var st=this._st,cam=this.camera;
if(!st|| !st.wNear)return;
st.wNear=false;
cam.near=st.wNear0>0?st.wNear0:0.1;cam.far=st.wFar0>0?st.wFar0:1000;
cam.updateProjectionMatrix();
};


function tvFit(P,Tg,pts,n,aspect,margin){
var fx=Tg.x-P.x,fy=Tg.y-P.y,fz=Tg.z-P.z,fl=Math.sqrt(fx*fx+fy*fy+fz*fz);
if(!(fl>1e-6))return 40;
fx/=fl;fy/=fl;fz/=fl;
var rx= -fz,rz=fx,rl=Math.sqrt(rx*rx+rz*rz);
if(!(rl>1e-6)){rx=1;rz=0;rl=1;}
rx/=rl;rz/=rl;
var ux= -rz*fy,uy=rz*fx-rx*fz,uz=rx*fy;
var tv=0,a=aspect>0?aspect:1;
for(var i=0;i<n;i++){
var q=pts[i],vx=q.x-P.x,vy=q.y-P.y,vz=q.z-P.z;
var z=vx*fx+vy*fy+vz*fz;
if(z<0.5)continue;
var ty=Math.abs(vx*ux+vy*uy+vz*uz)/z,tx=Math.abs(vx*rx+vz*rz)/z/a;
if(ty>tv)tv=ty;
if(tx>tv)tv=tx;
}
return 2*Math.atan(tv/(margin>0?margin:0.8))*180/Math.PI;
}
Director.prototype._poseWatchTv=function(dt){
var st=this._st,S=st.tvShot,P=this._dPos,Tg=this._dTarget,lk=st.wLk;
if(!S){P.copy(this.position);Tg.copy(this.target);this._dFov=st.wFov=this.fov;return;}
if(!st.tvSp)st.tvSp={x:spring(0),y:spring(0),z:spring(0),f:spring(0)};
var t=Math.max(0,this.modeTime-(st.tvT0||0)),Sp=st.tvSp;
if(typeof S.eye==='function')S.eye(t,P);else if(S.eye)P.copy(S.eye);
if(typeof S.look==='function')S.look(t,lk);else if(S.look)lk.copy(S.look);
var first= !st.wInit;
if(!first&& !(dt>0)){this._dFov=st.wFov;return;}
if(first){Sp.x.x=lk.x;Sp.y.x=lk.y;Sp.z.x=lk.z;Sp.x.v=Sp.y.v=Sp.z.v=0;}
if(first||(!(S.lookLambda>0)&& !(S.lookTau>0)))Tg.copy(lk);
else if(S.lookTau>0){

var ty=S.lookTauY>0?S.lookTauY:S.lookTau;
Sp.x.x=Tg.x;Sp.y.x=Tg.y;Sp.z.x=Tg.z;
springTo(Sp.x,lk.x,S.lookTau,dt);springTo(Sp.y,lk.y,ty,dt);springTo(Sp.z,lk.z,S.lookTau,dt);
Tg.set(Sp.x.x,Sp.y.x,Sp.z.x);
}else{var k=1-Math.exp(-S.lookLambda*dt);Tg.x+=(lk.x-Tg.x)*k;Tg.y+=(lk.y-Tg.y)*k;Tg.z+=(lk.z-Tg.z)*k;}
var goal=S.fovP>0?S.fovP+((S.fov>0?S.fov:40)-S.fovP)*aspectMix(this.aspect):(S.fov>0?S.fov:40);
if(typeof S.fovFn==='function'){var gf=S.fovFn(t,this.aspect);if(gf>0)goal=gf;}
if(typeof S.frame==='function'){
var n=Math.min(st.tvPts.length,S.frame(t,st.tvPts)|0);
if(n>0)goal=U.clamp(tvFit(P,Tg,st.tvPts,n,this.aspect,S.margin),S.fovMin>0?S.fovMin:2,S.fovMax>0?S.fovMax:60);
}
if(first){st.wFov=goal;Sp.f.x=Math.log(goal);Sp.f.v=0;}
else if(S.fovTau>0){springTo(Sp.f,Math.log(goal),S.fovTau,dt);st.wFov=Math.exp(Sp.f.x);}
else{st.wFov= !(S.fovLambda>0)?goal:st.wFov+(goal-st.wFov)*(1-Math.exp(-S.fovLambda*dt));Sp.f.x=Math.log(st.wFov);Sp.f.v=0;}
st.wInit=true;
this._dFov=st.wFov;
};
Director.prototype._poseWatch=function(dt){
if(this._st.wView==='top'){this._poseTop(dt);return;}
if(this._st.wView==='tv'){this._poseWatchTv(dt);return;}
this._topNearOff();
var st=this._st,F=this._frame.watch,P=this._dPos,Tg=this._dTarget,lk=st.wLk,h=st.wHand,side=st.wView==='side';
var b=null;
if(st.wBall){try{b=st.wBall();}catch(e){b=null;}}
var live= !!(b&&isFinite(b.x)&&isFinite(b.y)&&isFinite(b.z));
if(side)P.set(F.sideD*h,F.sideH,F.sideZ);else P.set(st.wUmpX,1.72,-12.4);
if(live)lk.set(b.x,Math.max(0.2,b.y),b.z);
else if(side)lk.set(0,F.sideLY,F.sideLZ);
else lk.set(0,0.6,10.06);
var goal;
if(side){

var tH=(F.sideW/2)/F.sideD,vf=2*Math.atan(tH/Math.max(0.2,this.aspect))*180/Math.PI;
goal=Math.max(F.fovMin,Math.min(60,vf));
if(live&&b.y>3)goal=Math.max(goal,F.fovLoft);
}else goal=live?F.umpLive:F.umpFov;



var first= !st.wInit;
if(!first&& !(dt>0)){this._dFov=st.wFov;return;}
if(!st.wSp)st.wSp={x:spring(0),y:spring(0),z:spring(0),f:spring(0)};
var Sp=st.wSp;
if(first){Tg.copy(lk);st.wFov=goal;Sp.x.v=Sp.y.v=Sp.z.v=Sp.f.v=0;Sp.f.x=Math.log(goal);}
else{
var tau=1/(live?F.lookLam:F.restLam);
Sp.x.x=Tg.x;Sp.y.x=Tg.y;Sp.z.x=Tg.z;
springTo(Sp.x,lk.x,tau,dt);springTo(Sp.y,lk.y,tau,dt);springTo(Sp.z,lk.z,tau,dt);
Tg.set(Sp.x.x,Sp.y.x,Sp.z.x);
springTo(Sp.f,Math.log(goal),1/F.fovLam,dt);
st.wFov=Math.exp(Sp.f.x);
}
st.wInit=true;
this._dFov=st.wFov;
};


Director.prototype._enterResult=function(opts){
var st=this._st,F=this._frame.result,f=opts.focus;
st.focus.set(0,F.lookY,0);
if(f&&typeof f.x==='number')st.focus.set(f.x,f.y||0,f.z);
st.rRadius=typeof opts.radius==='number'?opts.radius:F.radius;
st.rHeight=typeof opts.height==='number'?opts.height:F.height;

st.rAz=Math.atan2(this.position.x-st.focus.x,this.position.z-st.focus.z);
};
Director.prototype._poseResult=function(){
var st=this._st,F=this._frame.result;
var az=st.rAz+U.deg2rad(F.speed)*this.modeTime;
this._dPos.set(st.focus.x+Math.sin(az)*st.rRadius,st.rHeight,st.focus.z+Math.cos(az)*st.rRadius);
this._dTarget.copy(st.focus);
this._dFov=F.fov;
};




function projectFraming(name,width,height,points){
var aspect=width/height;
var F=framingFor(name,aspect);
if(!F|| !F.pos)return null;
var cam=new THREE.PerspectiveCamera(F.fov,aspect,0.1,1000);
cam.position.set(F.pos[0],F.pos[1],F.pos[2]);
cam.lookAt(F.target[0],F.target[1],F.target[2]);
cam.updateMatrixWorld(true);
var out={},v=new THREE.Vector3();
for(var key in points){
if(!Object.prototype.hasOwnProperty.call(points,key))continue;
var p=points[key];
v.set(p[0],p[1],p[2]).project(cam);
out[key]={x:(v.x+1)/2,y:(1-v.y)/2,inFront:v.z<1};
}
return out;
}

TC.CameraDirector={
FRAMINGS:FRAMINGS,

MENU_ROOM:MENU_ROOM,_menuRoom:function(st,room,fov){Director.prototype._menuRoom.call({_st:st,_frame:{menu:{fov:fov}}},room);return st;},

LANE_ROOM:LANE_ROOM,LANE_FREE:LANE_FREE,laneClamp:laneClamp,laneOf:function(l){return Director.prototype.setLane.call({},l);},
BROADCAST:BROADCAST,TV_STANDS:TV_STANDS,GROUND_KIT:GROUND_KIT,TV_LOCK:TV_LOCK,
DEFAULT_BLEND:DEFAULT_BLEND,
LIMITS:LIMITS,
WATCH_DRIFT:DRIFT,
create:function(camera){return new Director(camera);},
framingFor:framingFor,
projectFraming:projectFraming,


tvFov:function(fov,fovP,aspect){
var a=aspect>0?aspect:1,f=isFinite(fov)&&fov>3? +fov:40;
if(isFinite(fovP)&&fovP>3)return+fovP+(f-fovP)*aspectMix(a);
return f*framingFor('tv',a).fovK;
},
followAzimuth:followAzimuth,

catchBox:function(eye,pts,extra,aspect){return catchBox(eye,pts||[],extra||[],aspect>0?aspect:1,framingFor('catch',aspect>0?aspect:1));}
};
})(window.TC=window.TC||{});
