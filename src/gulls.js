












































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var COUNTRIES={AUS:1,NZL:1};
var EVENT=6;
var COUNT={potato:0,low:4,medium:5,mid:6,high:7};
var DEG=Math.PI/180;
var R_IN=36;
var EDGE=8;
var ROPE=62;
var SECTOR=[64,116];
var SPACE_MAN=14;
var SPREAD=3.2;
var SCARE_BALL=6,LOOK_AHEAD=0.4,SCARE_MAN=5;
var SCALE=2;

function rope(){return TC.Config&&TC.Config.BOUNDARY_RADIUS>30?TC.Config.BOUNDARY_RADIUS:ROPE;}
function wants(v){
if(!v|| !COUNTRIES[v.country])return false;
return!(v.cams||v.gully||v.garden||v.hall||v.roof|| /^gully-/.test(String(v.id||'')));
}

function mix(x){
x=(x^0x6A09E667)>>>0;
x=Math.imul(x^(x>>>16),0x85EBCA6B)>>>0;
x=Math.imul(x^(x>>>13),0xC2B2AE35)>>>0;
return(x^(x>>>16))>>>0;
}
function qaForce(){
var P=TC.Params||{};
if(!(TC.DEBUG||P.hooks!==undefined))return null;
return P.gulls==='1'?true:P.gulls==='0'?false:null;
}

function wanted(info){
info=info||{};
if(!wants(info.venue))return false;
var f=info.force===true||info.force===false?info.force:qaForce();
if(f!==null)return f;
if(typeof info.seed!=='number'|| !isFinite(info.seed))return false;
return mix(info.seed>>>0)%EVENT===0;
}
function seedOf(W){
if(!W)return null;
if(W.fm&&W.fm.seed!==undefined&&W.fm.seed!==null){var n=Number(W.fm.seed);if(isFinite(n))return n>>>0;}
return W.match&&typeof W.match.seed==='number'?W.match.seed>>>0:null;
}
function count(tier){return COUNT[tier]!==undefined?COUNT[tier]:COUNT.mid;}
function spotOk(x,z,men,nMen){
var r=Math.sqrt(x*x+z*z);
if(r<R_IN||r>rope()-EDGE)return false;
var a=Math.abs(Math.atan2(x,-z))/DEG;
if(a<SECTOR[0]||a>SECTOR[1])return false;
for(var i=0;i<nMen;i++){
var dx=men[i*2]-x,dz=men[i*2+1]-z;
if(dx*dx+dz*dz<SPACE_MAN*SPACE_MAN)return false;
}
return true;
}
function pickSpot(rng,men,nMen,fromX,fromZ,out){
var lo=R_IN+SPREAD,hi=rope()-EDGE-SPREAD;
for(var k=0;k<60;k++){

var near=fromX!==null&&k<40,side=near?(fromX<0? -1:1):rng()<0.5? -1:1;
var a=(SECTOR[0]+4+rng()*(SECTOR[1]-SECTOR[0]-8))*DEG*side;
var r=lo+rng()*(hi-lo),x=r*Math.sin(a),z= -r*Math.cos(a);
var d2=fromX!==null?(x-fromX)*(x-fromX)+(z-fromZ)*(z-fromZ):1e9;
if(fromX!==null&&k<50&&(d2<12*12||(near&&d2>42*42)))continue;
if(spotOk(x,z,men,nMen)){out.x=x;out.z=z;return out;}
}
return null;
}
function rngFrom(seed){
var s=seed>>>0||1;
return function(){s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};
}
function hash(str){var h=2166136261;str=String(str);for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}

var API=TC.Gulls={wanted:wanted,wants:wants,seedOf:seedOf,EVENT:EVENT,count:count,spotOk:spotOk,pickSpot:pickSpot,
SECTOR:SECTOR.slice(),R_IN:R_IN,EDGE:EDGE,SPACE_MAN:SPACE_MAN,SPREAD:SPREAD,SCARE_BALL:SCARE_BALL,SCARE_MAN:SCARE_MAN,
build:function(){return null;},of:function(){return null;},info:function(){return null;},
debugPlace:function(){return false;},debugScare:function(){return false;}};
if(typeof THREE==='undefined')return;




function hexa(P,N,C,p,col){
var c=new THREE.Color(col).convertSRGBToLinear();
var F=[[4,5,6,7],[1,0,3,2],[0,4,7,3],[5,1,2,6],[7,6,2,3],[0,1,5,4]];
var a=new THREE.Vector3(),b=new THREE.Vector3(),d=new THREE.Vector3(),n=new THREE.Vector3();
for(var f=0;f<6;f++){
var q=F[f],tri=[[q[0],q[1],q[2]],[q[0],q[2],q[3]]];
for(var t=0;t<2;t++){
var i0=tri[t][0],i1=tri[t][1],i2=tri[t][2];
a.fromArray(p[i0]);b.fromArray(p[i1]);d.fromArray(p[i2]);
n.subVectors(d,b).cross(a.clone().sub(b)).normalize();
if(!isFinite(n.x))n.set(0,1,0);
[i0,i1,i2].forEach(function(ix){P.push(p[ix][0]*SCALE,p[ix][1]*SCALE,p[ix][2]*SCALE);N.push(n.x,n.y,n.z);C.push(c.r,c.g,c.b);});
}
}
}

function taper(P,N,C,x,z0,w0,y0b,y0t,z1,w1,y1b,y1t,col){
hexa(P,N,C,[[x-w0,y0b,z0],[x+w0,y0b,z0],[x+w0,y0t,z0],[x-w0,y0t,z0],
[x-w1,y1b,z1],[x+w1,y1b,z1],[x+w1,y1t,z1],[x-w1,y1t,z1]],col);
}
function geometry(P,N,C){
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
return g;
}
var WHITE='#F3F3EE',GREY='#A7B2BE',TIP='#2A2C30',BEAK='#F2BE2C',LEG='#D9805A',EYE='#141414';

function bodyGeo(){
var P=[],N=[],C=[];
taper(P,N,C,-0.035,-0.012,0.011,0,0.1,0.012,0.011,0,0.1,LEG);
taper(P,N,C,0.035,-0.012,0.011,0,0.1,0.012,0.011,0,0.1,LEG);
taper(P,N,C,0,-0.17,0.042,0.13,0.21,0.1,0.066,0.08,0.2,WHITE);
taper(P,N,C,0,-0.23,0.022,0.15,0.185,-0.15,0.036,0.14,0.2,WHITE);
taper(P,N,C,0,-0.2,0.034,0.165,0.212,0.06,0.072,0.155,0.222,GREY);
taper(P,N,C,0,-0.29,0.012,0.172,0.19,-0.19,0.03,0.168,0.206,TIP);
taper(P,N,C,0,0.07,0.04,0.17,0.27,0.2,0.047,0.2,0.3,WHITE);
taper(P,N,C,0,0.2,0.016,0.232,0.262,0.275,0.006,0.236,0.248,BEAK);
taper(P,N,C,-0.048,0.162,0.002,0.262,0.277,0.178,0.002,0.262,0.277,EYE);
taper(P,N,C,0.048,0.162,0.002,0.262,0.277,0.178,0.002,0.262,0.277,EYE);
return geometry(P,N,C);
}

function wingGeo(){
var P=[],N=[],C=[];
hexa(P,N,C,[[0,-0.008,-0.05],[0.2,-0.008,-0.05],[0.2,0.008,-0.05],[0,0.008,-0.05],
[0,-0.008,0.08],[0.2,-0.008,0.07],[0.2,0.008,0.07],[0,0.008,0.08]],GREY);
hexa(P,N,C,[[0.2,-0.007,-0.05],[0.33,-0.007,-0.03],[0.33,0.007,-0.03],[0.2,0.007,-0.05],
[0.2,-0.007,0.07],[0.33,-0.007,0.05],[0.33,0.007,0.05],[0.2,0.007,0.07]],GREY);
hexa(P,N,C,[[0.33,-0.006,-0.03],[0.44,-0.006,-0.005],[0.44,0.006,-0.005],[0.33,0.006,-0.03],
[0.33,-0.006,0.05],[0.44,-0.006,0.03],[0.44,0.006,0.03],[0.33,0.006,0.05]],TIP);
return geometry(P,N,C);
}
var SHOULDER=[0.058*SCALE,0.2*SCALE,0.0];


var _m=new THREE.Matrix4(),_w=new THREE.Matrix4(),_r=new THREE.Matrix4(),_p=new THREE.Vector3(),_s=new THREE.Vector3(),
_q=new THREE.Quaternion(),_e=new THREE.Euler(0,0,0,'YXZ'),_zero=new THREE.Matrix4().makeScale(0,0,0);



function Flock(ctx,n){
var self=this;
this.n=n;
this.rng=rngFrom(hash('gulls-'+ctx.venue.id));
this.venue=ctx.venue;
var mat=ctx.mat(new THREE.MeshLambertMaterial({vertexColors:true}));
var bg=ctx.geom(bodyGeo()),wg=ctx.geom(wingGeo());
bg.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,0.3,0),SPREAD+2.5);
wg.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,0.3,0),SPREAD+2.5);
this.body=new THREE.InstancedMesh(bg,mat,n);
this.wings=new THREE.InstancedMesh(wg,mat,n*2);
this.body.name='gulls';this.wings.name='gull-wings';
this.body.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
this.wings.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
this.body.castShadow=this.body.receiveShadow=this.wings.castShadow=this.wings.receiveShadow=false;
this.body.matrixAutoUpdate=this.wings.matrixAutoUpdate=false;
this.body.userData.flock=this;
this.frame=0;this.seen= -10;
this.body.onBeforeRender=function(){self.seen=self.frame;};
this.wings.visible=false;this.body.visible=false;
ctx.group.add(this.body);ctx.group.add(this.wings);

this.x=new Float32Array(n);this.y=new Float32Array(n);this.z=new Float32Array(n);
this.vx=new Float32Array(n);this.vy=new Float32Array(n);this.vz=new Float32Array(n);
this.yaw=new Float32Array(n);this.pitch=new Float32Array(n);this.roll=new Float32Array(n);
this.wing=new Float32Array(n);this.ph=new Float32Array(n);this.st=new Uint8Array(n);
this.sx=new Float32Array(n);this.sz=new Float32Array(n);this.alt=new Float32Array(n);this.rad=new Float32Array(n);
this.act=new Uint8Array(n);this.actT=new Float32Array(n);this.actD=new Float32Array(n);this.actA=new Float32Array(n);
this.next=new Float32Array(n);this.wait=new Float32Array(n);this.baseYaw=new Float32Array(n);
this.cx=0;this.cz=0;
this.lx=0;this.lz=0;
this.phase='none';
this.phT=0;this.wheelT=0;this.spin=1;this.awayT=0;
this.scares=new Float32Array(4);this.nScares=0;this.clock=0;
this.men=new Float32Array(48);this.nMen=0;this.manRoots=[];this.ball=null;this.lastState=null;this.srcT=0;
this.bx=0;this.by=0;this.bz=0;this.bOk=false;
this.spot={x:0,z:0};
this.dirty=true;
this.on=false;this.forced=false;this.seedKey= -1;
this.tick=function(t,dt){self.update(dt);};
this.dispose=function(){self.phase='none';self.manRoots.length=0;self.ball=null;};
}
var FP=Flock.prototype;


FP.sources=function(){
var Gm=TC.Game;
if(!Gm||typeof Gm.getState!=='function'||typeof Gm.world!=='function')return;
var s=Gm.getState();
if(s===this.lastState)return;
this.lastState=s;this.srcT=this.clock;
var W=null;
try{W=Gm.world();}catch(e){W=null;}
var seed=seedOf(W);
if(seed!==this.seedKey){this.seedKey=seed;this.decide(seed);}
this.ball=W&&W.ball&&W.ball.position?W.ball:null;
this.manRoots.length=0;
var F=W&&W.fielders?W.fielders:[];
for(var i=0;i<F.length&&this.manRoots.length<24;i++)if(F[i]&&F[i].ch&&F[i].ch.root)this.manRoots.push(F[i].ch.root);
};

FP.decide=function(seed){
this.on=this.forced||wanted({venue:this.venue,seed:seed});
if(!this.on){this.phase='off';this.body.visible=this.wings.visible=false;}
else if(this.phase==='off')this.phase='none';
};
FP.readMen=function(){
var R=this.manRoots,k=0;
for(var i=0;i<R.length;i++){var p=R[i].position;this.men[k++]=p.x;this.men[k++]=p.z;}
this.nMen=R.length;
};


FP.centre=function(x,z){
this.cx=x;this.cz=z;

this.body.position.set(x,0,z);this.body.updateMatrix();this.body.updateMatrixWorld(true);
this.wings.position.set(x,0,z);this.wings.updateMatrix();this.wings.updateMatrixWorld(true);
};


FP.settleAt=function(x,z,keep){
this.centre(x,z);
this.phase='ground';
this.body.frustumCulled=this.wings.frustumCulled=true;
this.body.visible=true;
var face=this.rng()*Math.PI*2;
for(var i=0;i<this.n;i++){
if(!keep){
this.slot(i);
this.x[i]=x+this.sx[i];this.z[i]=z+this.sz[i];
this.yaw[i]=this.baseYaw[i]=face+(this.rng()-0.5)*2.2;
this.act[i]=0;this.next[i]=0.3+this.rng()*2.5;
}
this.y[i]=0;this.vx[i]=this.vy[i]=this.vz[i]=0;
this.pitch[i]=this.roll[i]=this.wing[i]=0;
this.st[i]=0;
}
this.dirty=true;
};
FP.slot=function(i){
var a=(i/this.n)*Math.PI*2+this.rng()*0.9,r=i===0?this.rng()*0.6:0.9+this.rng()*(SPREAD-1.1);
this.sx[i]=Math.cos(a)*r;this.sz[i]=Math.sin(a)*r*0.8;
};

FP.newSpot=function(avoidX,avoidZ){
this.readMen();
var k=this.nMen;
if(this.bOk&&k<23){this.men[k*2]=this.bx;this.men[k*2+1]=this.bz;k++;}
return pickSpot(this.rng,this.men,k,avoidX,avoidZ,this.spot);
};


FP.scare=function(tx,tz,dx,dz){
if(this.phase!=='ground')return false;
this.scares[this.nScares%4]=this.clock;this.nScares++;
var recent=0;
for(var s=0;s<Math.min(4,this.nScares);s++)if(this.clock-this.scares[s]<100)recent++;
var len=Math.sqrt(dx*dx+dz*dz);
for(var i=0;i<this.n;i++){

var gx=this.x[i]-tx,gz=this.z[i]-tz,ax,az;
if(len>0.5){
var ux=dx/len,uz=dz/len,along=gx*ux+gz*uz;
ax=gx-ux*along;az=gz-uz*along;
var al=Math.sqrt(ax*ax+az*az);
if(al<0.3){ax= -uz*(i%2?1: -1);az=ux*(i%2?1: -1);al=1;}
ax=ax/al+ux*0.8;az=az/al+uz*0.8;
}else{ax=gx;az=gz;}
var l=Math.sqrt(ax*ax+az*az)||1;
this.vx[i]=ax/l;this.vz[i]=az/l;
var d=Math.sqrt(gx*gx+gz*gz);
this.wait[i]=Math.min(0.45,0.02+d*0.012+this.rng()*0.12);
this.st[i]=1;
this.alt[i]=7+this.rng()*6;this.rad[i]=7+this.rng()*6;this.ph[i]=this.rng()*6.28;
}
this.spin=this.rng()<0.5? -1:1;
this.phT=0;
if(recent>=3){

var cl=Math.sqrt(this.cx*this.cx+this.cz*this.cz)||1;
this.phase='leave';this.lx=this.cx/cl*220;this.lz=this.cz/cl*220;
}
else{
var sp=this.newSpot(this.cx,this.cz);
this.phase='up';
this.wheelT=3+this.rng()*1.5;
if(sp){this.lx=sp.x;this.lz=sp.z;}else{this.lx=this.cx;this.lz=this.cz;this.wheelT+=6;}
}
this.body.frustumCulled=this.wings.frustumCulled=false;
this.wings.visible=true;
return true;
};


FP.watch=function(dt){
var b=this.ball,n=this.n,i;
if(b&&b.object&&b.object.visible){
var p=b.position,vx=0,vy=0,vz=0;
if(this.bOk&&dt>0){vx=(p.x-this.bx)/dt;vy=(p.y-this.by)/dt;vz=(p.z-this.bz)/dt;}
this.bx=p.x;this.by=p.y;this.bz=p.z;this.bOk=true;
var sp2=vx*vx+vz*vz,reach=SCARE_BALL+Math.sqrt(sp2)*LOOK_AHEAD+SPREAD;
var fx=p.x-this.cx,fz=p.z-this.cz;
if(fx*fx+fz*fz<reach*reach&&p.y<14){
for(i=0;i<n;i++){
var gx=this.x[i]-p.x,gz=this.z[i]-p.z,gy=0.3-p.y,tt=0;
if(sp2>1)tt=Math.max(0,Math.min(LOOK_AHEAD,(gx*vx+gz*vz)/sp2));
var ex=gx-vx*tt,ez=gz-vz*tt,ey=gy-vy*tt;
if(ey>0)ey=0;
if(ex*ex+ez*ez+ey*ey<SCARE_BALL*SCARE_BALL){this.scare(p.x,p.z,vx,vz);return;}
}
}
}else this.bOk=false;
var R=this.manRoots;
for(var m=0;m<R.length;m++){
var q=R[m].position,cx=q.x-this.cx,cz=q.z-this.cz,lim=SPREAD+SCARE_MAN+1;
if(cx*cx+cz*cz>lim*lim)continue;
for(i=0;i<n;i++){
var hx=this.x[i]-q.x,hz=this.z[i]-q.z;
if(hx*hx+hz*hz<SCARE_MAN*SCARE_MAN){this.scare(q.x,q.z,0,0);return;}
}
}
};


var ACT_D=[0,0.9,0.7,0.4,0.9,0.7];
FP.idle=function(i,dt){
if(this.act[i]===0){
this.next[i]-=dt;
if(this.next[i]>0)return;
var r=this.rng();
this.act[i]=r<0.34?1:r<0.58?2:r<0.76?3:r<0.92?4:5;
this.actT[i]=0;
this.actD[i]=ACT_D[this.act[i]];
this.actA[i]=this.act[i]===3?(this.rng()-0.5)*2.4:this.act[i]===4?(this.rng()<0.5? -0.6:0.6):0;
if(this.act[i]===2){

var hx=this.cx+this.sx[i]-this.x[i],hz=this.cz+this.sz[i]-this.z[i];
if(hx*hx+hz*hz>0.8)this.baseYaw[i]=this.yaw[i]=Math.atan2(hx,hz);
}
this.baseYaw[i]=this.yaw[i];
}
var u=Math.min(1,(this.actT[i]+=dt)/this.actD[i]),k=Math.sin(Math.PI*u);
switch(this.act[i]){
case 1:this.pitch[i]=0.55*Math.abs(Math.sin(Math.PI*2*u));break;
case 2:
this.x[i]+=Math.sin(this.yaw[i])*0.42*dt;this.z[i]+=Math.cos(this.yaw[i])*0.42*dt;
this.y[i]=0.018*Math.abs(Math.sin(Math.PI*4*u));break;
case 3:this.yaw[i]=this.baseYaw[i]+this.actA[i]*(u*u*(3-2*u));break;
case 4:this.yaw[i]=this.baseYaw[i]+this.actA[i]*k;break;
case 5:this.wing[i]=0.25+0.55*k+0.12*Math.sin(u*40);this.y[i]=0.01*k;break;
}
if(u>=1){
if(this.act[i]===4)this.yaw[i]=this.baseYaw[i];
this.act[i]=0;this.pitch[i]=0;this.wing[i]=0;this.y[i]=0;
this.next[i]=0.6+this.rng()*3.2;
}
};


FP.fly=function(i,dt){
var gx,gy,gz,speed=9,ph=this.phase;
if(this.st[i]===1){
this.wait[i]-=dt;
if(this.wait[i]>0){this.wing[i]=0.2+0.2*Math.sin(this.clock*30+i);return;}

this.st[i]=2;
var hx=this.vx[i],hz=this.vz[i];
this.vx[i]=hx*2.2;this.vz[i]=hz*2.2;this.vy[i]=4.2;
this.yaw[i]=Math.atan2(hx,hz);
}
var wcx=(this.cx+this.lx)/2,wcz=(this.cz+this.lz)/2;
if(ph==='up'){
var th=this.ph[i]+this.spin*this.phT*0.55;
gx=wcx+Math.cos(th)*this.rad[i];gz=wcz+Math.sin(th)*this.rad[i];gy=this.alt[i];
}else if(ph==='down'){
gx=this.lx+this.sx[i];gz=this.lz+this.sz[i];
var dx0=gx-this.x[i],dz0=gz-this.z[i],dh=Math.sqrt(dx0*dx0+dz0*dz0);
if(dh<2.4){

var kk=Math.min(1,dt*3.2);
this.x[i]+=dx0*kk;this.z[i]+=dz0*kk;
this.y[i]=Math.max(0,this.y[i]-Math.max(0.7,this.y[i]*2.2)*dt);
this.roll[i]*=1-kk;this.pitch[i]*=1-kk;
this.ph[i]+=dt*7*Math.PI*2;
this.wing[i]=1+0.4*Math.sin(this.ph[i]);
if(dh<0.15&&this.y[i]<=0)this.land(i);
return;
}
gy=Math.min(this.alt[i],dh*0.45);
speed=Math.max(2,Math.min(9,dh*0.8));
}else{
gx=this.lx;gz=this.lz;gy=30;
speed=9;
}
var ex=gx-this.x[i],ez=gz-this.z[i],el=Math.sqrt(ex*ex+ez*ez)||1;
var tx=ex/el*speed,tz=ez/el*speed,ty=Math.max(-2.6,Math.min(3.2,(gy-this.y[i])*1.4));
var k=Math.min(1,dt*(ph==='down'?3.2:1.9));
var oyaw=this.yaw[i];
this.vx[i]+=(tx-this.vx[i])*k;this.vz[i]+=(tz-this.vz[i])*k;this.vy[i]+=(ty-this.vy[i])*Math.min(1,dt*2.5);
this.x[i]+=this.vx[i]*dt;this.y[i]+=this.vy[i]*dt;this.z[i]+=this.vz[i]*dt;
if(this.y[i]<0){this.y[i]=0;if(this.vy[i]<0)this.vy[i]=0;}
var hs=Math.sqrt(this.vx[i]*this.vx[i]+this.vz[i]*this.vz[i]);
if(hs>0.3)this.yaw[i]=Math.atan2(this.vx[i],this.vz[i]);
var dy=this.yaw[i]-oyaw;
if(dy>Math.PI)dy-=Math.PI*2;else if(dy< -Math.PI)dy+=Math.PI*2;
var bank=dt>0?Math.max(-0.7,Math.min(0.7,-dy/dt*0.35)):0;
this.roll[i]+=(bank-this.roll[i])*Math.min(1,dt*4);
this.pitch[i]=Math.max(-0.5,Math.min(0.6,-Math.atan2(this.vy[i],Math.max(1,hs))*0.8));

var climbing=this.vy[i]>0.4||hs<3,flare=ph==='down'&&this.y[i]<1.6;
var rate=flare?7:climbing?5.2:3.6;
this.ph[i]+=dt*rate*Math.PI*2;
var glide= !climbing&& !flare&&Math.sin(this.clock*0.9+i*1.7)> -0.1;
this.wing[i]=flare?0.95+0.35*Math.sin(this.ph[i]):glide?0.08+0.04*Math.sin(this.ph[i]*0.3):0.15+0.85*Math.sin(this.ph[i]);
};
FP.land=function(i){
this.st[i]=0;this.y[i]=0;this.vx[i]=this.vy[i]=this.vz[i]=0;
this.pitch[i]=this.roll[i]=this.wing[i]=0;this.baseYaw[i]=this.yaw[i];
this.act[i]=0;this.next[i]=0.4+this.rng()*2;
};

FP.update=function(dt){
this.frame++;
if(!(dt>0))return;
this.clock+=dt;
if(this.phase==='off'){this.sources();return;}
if(this.phase==='none'&& !this.start())return;
this.sources();
var i,n=this.n,ph=this.phase;
if(ph==='ground'){
this.watch(dt);
ph=this.phase;
if(ph==='ground'){
if(this.frame-this.seen>2&& !this.dirty)return;
var open=false;
for(i=0;i<n;i++){this.idle(i,dt);if(this.wing[i]>0.01)open=true;}
this.wings.visible=open;
this.write();
return;
}
}
this.phT+=dt;
if(ph==='away'){
this.awayT-=dt;
if(this.awayT<=0)this.comeBack();
return;
}
if(ph==='up'&&this.phT>this.wheelT){

this.readMen();
if(spotOk(this.lx,this.lz,this.men,this.nMen))this.phase='down';
else{var s=this.newSpot(null,null);if(s){this.lx=s.x;this.lz=s.z;}this.phT=0;this.wheelT=3;}
}
var flying=0;
for(i=0;i<n;i++)if(this.st[i]!==0){this.fly(i,dt);if(this.st[i]!==0)flying++;}
if(this.phase==='leave'){
var far=true;
for(i=0;i<n;i++)if(this.x[i]*this.x[i]+this.z[i]*this.z[i]<125*125)far=false;
if(far){this.phase='away';this.awayT=60+this.rng()*50;this.body.visible=this.wings.visible=false;return;}
}
if(this.phase==='down'&& !flying)this.settleAt(this.lx,this.lz,true);
this.write();
};


FP.start=function(){
this.sources();
if(!this.on)return false;
if(TC.Game&&typeof TC.Game.world==='function'&&this.manRoots.length<3&&this.clock<20)return false;
var s=this.newSpot(null,null);
if(!s)return false;
this.settleAt(s.x,s.z);
return true;
};

FP.comeBack=function(){
var s=this.newSpot(null,null);
if(!s){this.awayT=5;return;}
this.lx=s.x;this.lz=s.z;this.centre(s.x,s.z);
var a=Math.atan2(s.x,s.z);
for(var i=0;i<this.n;i++){
this.slot(i);
this.st[i]=2;this.x[i]=Math.sin(a)*120+(this.rng()-0.5)*12;this.z[i]=Math.cos(a)*120+(this.rng()-0.5)*12;
this.y[i]=22+this.rng()*6;this.vx[i]=this.vy[i]=this.vz[i]=0;this.alt[i]=7+this.rng()*4;
}
this.phase='down';this.phT=0;
this.body.visible=this.wings.visible=true;
this.body.frustumCulled=this.wings.frustumCulled=false;
};


FP.write=function(){
var n=this.n,B=this.body,W=this.wings,wings=W.visible;
for(var i=0;i<n;i++){
_e.set(this.pitch[i],this.yaw[i],this.roll[i],'YXZ');
_q.setFromEuler(_e);
_p.set(this.x[i]-this.cx,this.y[i],this.z[i]-this.cz);
_s.set(1,1,1);
_m.compose(_p,_q,_s);
B.setMatrixAt(i,_m);
if(!wings)continue;
var a=this.wing[i];
if(this.st[i]===0&&a<0.01){W.setMatrixAt(i*2,_zero);W.setMatrixAt(i*2+1,_zero);continue;}

_r.makeRotationZ(a);_r.setPosition(SHOULDER[0],SHOULDER[1],SHOULDER[2]);
_w.multiplyMatrices(_m,_r);W.setMatrixAt(i*2,_w);
_r.makeRotationZ(Math.PI-a);_r.setPosition(-SHOULDER[0],SHOULDER[1],SHOULDER[2]);
_w.multiplyMatrices(_m,_r);W.setMatrixAt(i*2+1,_w);
}
B.instanceMatrix.needsUpdate=true;
if(wings)W.instanceMatrix.needsUpdate=true;
this.dirty=false;
};

FP.info=function(){
var g=0,f=0,out=this.phase==='away'||this.phase==='off'||this.phase==='none';
for(var i=0;i<this.n;i++){if(this.st[i]===0)g++;else f++;}
return{n:this.n,on:this.on,state:this.phase,x:Math.round(this.cx*10)/10,z:Math.round(this.cz*10)/10,
grounded:out?0:g,flying:out?0:f,away:this.phase==='away',
to:[Math.round(this.lx),Math.round(this.lz)],g0:[Math.round(this.x[0]),Math.round(this.y[0]*10)/10,Math.round(this.z[0])],
scares:this.nScares,seen:this.frame-this.seen<=2,wings:this.wings.visible};
};

API.build=function(ctx){
if(!ctx|| !ctx.group|| !wants(ctx.venue))return null;
var n=count(ctx.detail&&ctx.detail.tier);
if(!n)return null;
var F=new Flock(ctx,n);
ctx.anims.push(F.tick);
ctx.gulls=F;
return F;
};
API.of=function(st){
st=st||(TC.Stadium&&TC.Stadium.live?TC.Stadium.live():null);
var m=st&&st.group?st.group.getObjectByName('gulls'):null;
return m&&m.userData.flock?m.userData.flock:null;
};
API.info=function(st){var F=API.of(st);return F?F.info():null;};
API.debugPlace=function(x,z){var F=API.of();if(!F)return false;F.forced=F.on=true;F.settleAt(+x||0,+z||0);F.nScares=0;return true;};
API.debugScare=function(){var F=API.of();return F&&F.phase==='ground'?F.scare(F.cx-20,F.cz,1,0):false;};
API.SCALE=SCALE;
API._Flock=Flock;
})(typeof window!=='undefined'?window:globalThis);
