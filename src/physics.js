













































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var C=TC.Config,U=TC.Util;
var P=C.PITCH,POS=C.POS;
var G=C.GRAVITY,R=C.BALL_RADIUS;
var DT=1/120,SUB=4,H=DT/SUB;






var GW=G,RW=R,RULES=null,AIR=1;
function setRules(r){
RULES=r&&typeof r==='object'?r:null;
GW=G*(RULES?Math.max(0.1,Math.min(3,+RULES.gravity||1)):1);
RW=R*(RULES?Math.max(1,Math.min(5,+RULES.ball||1)):1);
AIR=RULES?Math.max(0,Math.min(3,RULES.air===undefined?1: +RULES.air)):1;
return RULES;
}






















var LANE=null;
function setLane(l){
LANE=l&&typeof l==='object'&&l.halfW>0?{halfW: +l.halfW,back: +l.back||1e9,top: +l.top||0,stopX: +l.stopX||0,
e:l.e>=0? +l.e:0.4,along:l.along>0? +l.along:0.8,lowIn:l.lowIn!==false,ob:null,
ceil:l.ceil>0? +l.ceil:0,front:l.front<0? +l.front: -1e9,mats:null,gaps:null,keep: !!l.keep,log: !!l.log}:null;
if(LANE&&Array.isArray(l.trees)&&l.trees.length){
LANE.ob=[];
for(var i=0;i<l.trees.length;i++){var T=l.trees[i];if(T&&T[2]>0&&T[3]>0)LANE.ob.push(+T[0],+T[1],+T[2],+T[3]);}
if(!LANE.ob.length)LANE.ob=null;
}
if(LANE&&Array.isArray(l.mats)&&l.mats.length){
LANE.mats=[];
for(var j=0;j<l.mats.length;j++){var M=l.mats[j];if(M&&M.length>=6)LANE.mats.push(+M[0],+M[1],+M[2],+M[3],Math.max(0.05,+M[4]||1),Math.max(0,+M[5]));}
if(!LANE.mats.length)LANE.mats=null;
}
if(LANE&&Array.isArray(l.gaps)&&l.gaps.length){
LANE.gaps=[];
for(var q=0;q<l.gaps.length;q++){var D0=l.gaps[q];if(D0&&D0.length>=4)LANE.gaps.push(D0[0]<0? -1:1,+D0[1],+D0[2],+D0[3]);}
if(!LANE.gaps.length)LANE.gaps=null;
}
return LANE;
}

function matAt(M,x,z){
for(var i=0;i<M.length;i+=6)if(x>=M[i]&&x<=M[i+2]&&z>=M[i+1]&&z<=M[i+3])return i;
return-1;
}

function gapAt(D,sg,z,y){
for(var i=0;i<D.length;i+=4)if(D[i]===sg&&z>=D[i+1]&&z<=D[i+2]&&y<D[i+3])return i;
return-1;
}


var TUNING={

deliveryDrag:0.0022,
bounceE:{fast:0.67,medium:0.69,spin:0.59},
bounceH:{fast:0.89,medium:0.89,spin:0.86},
laterBounceE:0.47,laterBounceH:0.86,
slowerBall:{fast:[0.76,0.84],medium:[0.78,0.86],spin:[0.84,0.9]},
slowerChance:{fast:0.13,medium:0.15,spin:0.1},


knuckle:{pace:{fast:[0.76,0.81],medium:[0.77,0.82]},swing:0.12,seam:0.26,dip:[3.4,5.4],dipZ:0.5,
wob:[2.3,3.7],wobW:[10,13]},


wobble:{swing:0.27,seam:{fast:[0.05,0.16],medium:[0.06,0.18]},cond:1},
wideRate:0.03,
noBallRate:0.02,
seamDev:{fast:[0.01,0.10],medium:[0.025,0.13],spin:[0.12,0.54]},
offBreakShare:0.6,

hitDrag:0.0064,
grassE:0.38,
grassFriction:0.31,
rollDecel:2.75,
rollDragFactor:0.23,
rollVy:1.05,
maxHitT:14,


warmup:40
};


var LINES={
wide_off:[0.93,1.2],
off:[0.13,0.4],
middle:[-0.12,0.12],
leg:[-0.35,-0.13],
wide_leg:[-1.02,-0.78]
};
var LENGTHS={
yorker:[0.5,1.8],
full:[1.8,4.0],
good:[4.0,7.0],
short:[7.0,9.5],
bouncer:[9.5,11.5]
};
var LINE_WEIGHTS={
fast:{off:46,middle:25,leg:26},
medium:{off:47,middle:25,leg:25},
spin:{off:43,middle:28,leg:26}
};
var LENGTH_WEIGHTS={
fast:{yorker:8,full:27,good:40,short:17,bouncer:8},
medium:{yorker:7,full:32,good:42,short:14,bouncer:5},
spin:{yorker:5,full:40,good:44,short:9,bouncer:2}
};
var BOUNCER_HEIGHT=1.25;


function rnd(rng){return typeof rng==='function'?rng():Math.random();}
function rrange(rng,a,b){return a+(b-a)*rnd(rng);}
function weightedKey(rng,obj){
var total=0,k;
for(k in obj)if(Object.prototype.hasOwnProperty.call(obj,k))total+=obj[k];
var r=rnd(rng)*total;
for(k in obj)if(Object.prototype.hasOwnProperty.call(obj,k)){r-=obj[k];if(r<=0)return k;}
return k;
}
function typeCfg(type){return C.BOWLER_TYPES[type]||C.BOWLER_TYPES.medium;}
function diffCfg(id){return C.DIFFICULTY[id]||C.DIFFICULTY.normal;}






function biasedKey(rng,base,bias,valid){
var keys=[],probs=[],sum=0,k;
for(k in bias){
if(!Object.prototype.hasOwnProperty.call(bias,k)|| !Object.prototype.hasOwnProperty.call(valid,k))continue;
var p= +bias[k];
if(!(p>0))continue;
keys.push(k);probs.push(p);sum+=p;
}
if(!keys.length)return weightedKey(rng,base);
var r=rnd(rng);
var scale=sum>1?sum:1;
if(r<sum/scale){
var x=r*scale;
for(var i=0;i<keys.length;i++){x-=probs[i];if(x<0)return keys[i];}
return keys[keys.length-1];
}
return weightedKey(rng,base);
}


var WIDE_YORKER_X=[0.5,0.85];
function hasKey(o,k){return Object.prototype.hasOwnProperty.call(o,k);}

function formatCfg(id){
var F=C.FORMATS;
if(!F||typeof id!=='string')return null;
var k=id.toUpperCase();
if(k==='T10')k='T20';
return hasKey(F,k)?{key:k,cfg:F[k]}:null;
}
function mulInto(dst,src){
if(!src||typeof src!=='object')return;
for(var k in src){
if(!hasKey(src,k)||typeof src[k]!=='number'|| !(src[k]>=0))continue;
dst[k]=(hasKey(dst,k)?dst[k]:1)*src[k];
}
}




function tiltFor(opts,type){
var fc=formatCfg(opts.format);
var ad=opts.adapt&&typeof opts.adapt==='object'?opts.adapt:null;
if(!fc&& !ad)return null;
var t={length:{},line:{},slowerMul:1,slowerAdd:0,wideShare:0,wideYorkers:0,knuckleAdd:0,wobbleAdd:0,format:fc?fc.key:null};
var b=fc&&fc.cfg.bowling;
if(b){
mulInto(t.length,b.length);mulInto(t.line,b.line);
if(typeof b.slower==='number'&&b.slower>=0)t.slowerMul=b.slower;
if(typeof b.wideYorker==='number'&&b.wideYorker>0)t.wideShare=Math.min(1,b.wideYorker);
}
if(ad){
mulInto(t.length,ad.length);mulInto(t.line,ad.line);
if(typeof ad.slower==='number'&&isFinite(ad.slower))t.slowerAdd+=ad.slower;

if(typeof ad.knuckle==='number'&&ad.knuckle>0)t.knuckleAdd=Math.min(0.3,ad.knuckle);
if(typeof ad.wobble==='number'&&ad.wobble>0)t.wobbleAdd=Math.min(0.4,ad.wobble);
if(typeof ad.wideYorkers==='number'&&ad.wideYorkers>0)t.wideYorkers=Math.min(0.6,ad.wideYorkers);
}
if(type==='spin'){t.wideShare=0;t.wideYorkers=0;}
return t;
}




function tiltedKey(rng,base,bias,valid,mul){
var total=0,sum=0,k;
for(k in base)if(hasKey(base,k))total+=base[k];
if(bias)for(k in bias)if(hasKey(bias,k)&&hasKey(valid,k)&& +bias[k]>0)sum+= +bias[k];
var scale=sum>1?sum:1,rest=1-sum/scale,dist={},any=false;
for(k in valid){
if(!hasKey(valid,k))continue;
var p=0;
if(bias&&hasKey(bias,k)&& +bias[k]>0)p+= +bias[k]/scale;
if(hasKey(base,k)&&total>0)p+=rest*base[k]/total;
if(mul&&typeof mul[k]==='number'&&mul[k]>=0)p*=mul[k];
if(p>0){dist[k]=p;any=true;}
}
return any?weightedKey(rng,dist):weightedKey(rng,base);
}

function keeperPosFor(type){
var k=type==='spin'?POS.KEEPER_UP:POS.KEEPER_BACK;
return{x:k.x,z:k.z};
}
function classifyLength(distFromStumps){
if(distFromStumps<LENGTHS.yorker[1])return'yorker';
if(distFromStumps<LENGTHS.full[1])return'full';
if(distFromStumps<LENGTHS.good[1])return'good';
if(distFromStumps<LENGTHS.short[1])return'short';
return'bouncer';
}
function classifyLine(x){
if(x>0.9)return'wide_off';
if(x>0.125)return'off';
if(x>= -0.125)return'middle';
if(x> -0.75)return'leg';
return'wide_leg';
}






function lineSpot(x,wide){
x=typeof x==='number'&&isFinite(x)?x:0;
if(wide)return x<0?'wide_leg':'wide_off';
var mid=P.STUMP_SPACING/2,hit=P.WICKET_HALF_WIDTH+R;
if(x>hit)return'outside_off';
if(x>mid)return'off_stump';
if(x>= -mid)return'middle';
if(x>= -hit)return'leg_stump';
return'down_leg';
}

function velocityFromAngles(speed,fieldAngleDeg,elevationDeg){
var th=fieldAngleDeg*Math.PI/180,el=elevationDeg*Math.PI/180;
var h=speed*Math.cos(el);
return{x:h*Math.sin(th),y:speed*Math.sin(el),z: -h*Math.cos(th)};
}


function makeSampler(samples,dt){
var n=samples.length/4;
return function sample(t,out){
out=out||{x:0,y:0,z:0};
if(n===0){out.x=out.y=out.z=0;return out;}
var f=t/dt;
if(!(f>0)){out.x=samples[1];out.y=samples[2];out.z=samples[3];return out;}
var i=Math.floor(f);
if(i>=n-1){var j=(n-1)*4;out.x=samples[j+1];out.y=samples[j+2];out.z=samples[j+3];return out;}
var a=i*4,b=a+4;

var ta=samples[a],tb=samples[b];
var u=tb>ta?(t-ta)/(tb-ta):0;
if(u<0)u=0;else if(u>1)u=1;
out.x=samples[a+1]+(samples[b+1]-samples[a+1])*u;
out.y=samples[a+2]+(samples[b+2]-samples[a+2])*u;
out.z=samples[a+3]+(samples[b+3]-samples[a+3])*u;
return out;
};
}





var SCR={del:new Float32Array(512*4),hit:new Float32Array(1024*4)};
function grow(a,need){var b=new Float32Array(Math.max(a.length*2,need));b.set(a);return b;}
var SOLVE={zb:0.5,xs:0.5,stumps:false,sy:0.5};
var SV={f0:0.5,f1:0.5};
var VEL={x:0.5,y:0.5,z:0.5};



var FP={rx:0.5,ry:0.5,rz:0.5,e1:0.5,h1:0.5,swing:0.5,turn:0.5,keeperZ:0.5,rc:0.5,rs:0.5,
dip:0.5,dipZ:0.5,wob:0.5,wobW:0.5,wobPh:0.5};
function flightParams(d){
var rel=d.release;
FP.rx=rel.x;FP.ry=rel.y;FP.rz=rel.z;FP.e1=d.bounceE;FP.h1=d.bounceH;
FP.swing=d.swing||0;FP.turn=d.turn||0;FP.keeperZ=(d.bowlerType==='spin'?POS.KEEPER_UP:POS.KEEPER_BACK).z;

var rot=d.rot||0;FP.rc=rot?Math.cos(rot):1;FP.rs=rot?Math.sin(rot):0;
FP.dip=d.dip>0? +d.dip:0;FP.dipZ=FP.dip? +d.dipZ||0:0;
FP.wob=d.wob? +d.wob:0;FP.wobW=FP.wob? +d.wobW||0:0;FP.wobPh=FP.wob? +d.wobPh||0:0;
return FP;
}
var EMPTY={};






function flySolve(fp,v0){
var G= +GW,R= +RW;
var x=fp.rx,y=fp.ry,z=fp.rz,vx=v0.x,vy=v0.y,vz=v0.z,t=0;
var k=TUNING.deliveryDrag*AIR;
var e1=fp.e1,h1=fp.h1;
var swing=fp.swing,turn=fp.turn,rc=fp.rc,rs=fp.rs;
var dip=fp.dip,dipZ=fp.dipZ,wob=fp.wob,wobW=fp.wobW,wobPh=fp.wobPh;
var bounces=0,bounced=false,bz0=0;
var zS=P.STRIKER_STUMPS_Z;
var step=0,maxSteps=Math.ceil(3.2/H);
while(step<maxSteps){
step++;
var sp=Math.sqrt(vx*vx+vy*vy+vz*vz);
var ax= -k*sp*vx+(bounces===0?(wob!==0?swing+wob*Math.sin(wobW*t+wobPh):swing):0);
var ay= -G-k*sp*vy-(bounces===0&&dip!==0&&z>dipZ?dip:0);
var az= -k*sp*vz;
vx+=ax*H;vy+=ay*H;vz+=az*H;
var nx=x+vx*H,ny=y+vy*H,nz=z+vz*H,nt=t+H;
if(ny<R&&vy<0){
var f=(y-R)/(y-ny);if(f<0)f=0;else if(f>1)f=1;
var bx=x+(nx-x)*f,bz=z+(nz-z)*f;
if(bounces===0){
bounced=true;bz0=bz;
vy= -vy*e1;vx=vx*h1+turn;vz*=h1;
if(rs!==0){var rvx=vx*rc+vz*rs;vz=vz*rc-vx*rs;vx=rvx;}
}else{
vy= -vy*TUNING.laterBounceE;vx*=TUNING.laterBounceH;vz*=TUNING.laterBounceH;
}
bounces++;
var rem=H*(1-f);
nx=bx+vx*rem;ny=R+vy*rem;nz=bz+vz*rem;
if(ny<R)ny=R;
}
if(z<zS&&nz>=zS){
var fs=(zS-z)/(nz-z);
SOLVE.xs=x+(nx-x)*fs;SOLVE.sy=y+(ny-y)*fs;SOLVE.stumps=true;
if(bounced){SOLVE.zb=bz0;return SOLVE;}

SOLVE.zb=0;
x=nx;y=ny;z=nz;t=nt;
return finishSolve(fp,x,y,z,vx,vy,vz,t,bounces,step,maxSteps);
}
x=nx;y=ny;z=nz;t=nt;
}

SOLVE.zb=bounced?bz0:z;SOLVE.xs=x;SOLVE.stumps=false;SOLVE.sy=0;
return SOLVE;
}

function finishSolve(fp,x,y,z,vx,vy,vz,t,bounces,step,maxSteps){
var G= +GW,R= +RW;
var k=TUNING.deliveryDrag*AIR,e1=fp.e1,h1=fp.h1,swing=fp.swing,turn=fp.turn,rc=fp.rc,rs=fp.rs;
var dip=fp.dip,dipZ=fp.dipZ,wob=fp.wob,wobW=fp.wobW,wobPh=fp.wobPh;
var bounced=bounces>0,bz0=0;
while(step<maxSteps){
step++;
var sp=Math.sqrt(vx*vx+vy*vy+vz*vz);
var ax= -k*sp*vx+(bounces===0?(wob!==0?swing+wob*Math.sin(wobW*t+wobPh):swing):0);
var ay= -G-k*sp*vy-(bounces===0&&dip!==0&&z>dipZ?dip:0);
var az= -k*sp*vz;
vx+=ax*H;vy+=ay*H;vz+=az*H;
var nx=x+vx*H,ny=y+vy*H,nz=z+vz*H,nt=t+H;
if(ny<R&&vy<0){
var f=(y-R)/(y-ny);if(f<0)f=0;else if(f>1)f=1;
var bx=x+(nx-x)*f,bz=z+(nz-z)*f;
if(bounces===0){
bounced=true;bz0=bz;
vy= -vy*e1;vx=vx*h1+turn;vz*=h1;
if(rs!==0){var rvx=vx*rc+vz*rs;vz=vz*rc-vx*rs;vx=rvx;}
}else{
vy= -vy*TUNING.laterBounceE;vx*=TUNING.laterBounceH;vz*=TUNING.laterBounceH;
}
bounces++;
var rem=H*(1-f);
nx=bx+vx*rem;ny=R+vy*rem;nz=bz+vz*rem;
if(ny<R)ny=R;
}
x=nx;y=ny;z=nz;t=nt;
}
SOLVE.zb=bounced?bz0:z;
return SOLVE;
}

function flyFull(fp,v0){
var G= +GW,R= +RW;
var x=fp.rx,y=fp.ry,z=fp.rz,vx=v0.x,vy=v0.y,vz=v0.z,t=0;
var k=TUNING.deliveryDrag*AIR;
var e1=fp.e1,h1=fp.h1;
var swing=fp.swing,turn=fp.turn,rc=fp.rc,rs=fp.rs;
var dip=fp.dip,dipZ=fp.dipZ,wob=fp.wob,wobW=fp.wobW,wobPh=fp.wobPh;
var bounces=0;
var bounce=null,arrival=null,atStumps=null,keeper=null,padHit=null;
var keeperZ=fp.keeperZ;
var stopZ=keeperZ+1.4;
var PZ=POS.PAD_ZONE;
var pxMin=PZ.xMin-R,pxMax=PZ.xMax+R,pyMax=PZ.yMax+R,pzMin=PZ.zMin-R,pzMax=PZ.zMax+R;
var zC=C.CONTACT_Z,zS=P.STRIKER_STUMPS_Z;
var buf=SCR.del,n=1;
buf[0]=0;buf[1]=x;buf[2]=y;buf[3]=z;
var step=0,maxSteps=Math.ceil(3.2/H),recorded=true;

while(step<maxSteps){
step++;
var sp=Math.sqrt(vx*vx+vy*vy+vz*vz);
var ax= -k*sp*vx+(bounces===0?(wob!==0?swing+wob*Math.sin(wobW*t+wobPh):swing):0);
var ay= -G-k*sp*vy-(bounces===0&&dip!==0&&z>dipZ?dip:0);
var az= -k*sp*vz;
vx+=ax*H;vy+=ay*H;vz+=az*H;
var nx=x+vx*H,ny=y+vy*H,nz=z+vz*H,nt=t+H;

if(ny<R&&vy<0){
var f=(y-R)/(y-ny);if(f<0)f=0;else if(f>1)f=1;
var bx=x+(nx-x)*f,bz=z+(nz-z)*f,bt=t+H*f;
if(bounces===0){
bounce={t:bt,x:bx,y:R,z:bz};
vy= -vy*e1;vx=vx*h1+turn;vz*=h1;
if(rs!==0){var rvx=vx*rc+vz*rs;vz=vz*rc-vx*rs;vx=rvx;}
}else{
vy= -vy*TUNING.laterBounceE;vx*=TUNING.laterBounceH;vz*=TUNING.laterBounceH;
}
bounces++;
var rem=H*(1-f);
nx=bx+vx*rem;ny=R+vy*rem;nz=bz+vz*rem;
if(ny<R)ny=R;
}


if(!arrival&&z<zC&&nz>=zC){
var fa=(zC-z)/(nz-z);
arrival={t:t+H*fa,x:x+(nx-x)*fa,y:y+(ny-y)*fa,z:zC};
}
if(!atStumps&&z<zS&&nz>=zS){
var fs=(zS-z)/(nz-z);
atStumps={t:t+H*fs,x:x+(nx-x)*fs,y:y+(ny-y)*fs,z:zS};
}
if(!padHit&&nx>=pxMin&&nx<=pxMax&&ny<=pyMax&&nz>=pzMin&&nz<=pzMax){
padHit={t:nt,x:nx,y:ny,z:nz};
}
if(!keeper&&z<keeperZ&&nz>=keeperZ){
var fk=(keeperZ-z)/(nz-z);
keeper={t:t+H*fk,x:x+(nx-x)*fk,y:y+(ny-y)*fk,z:keeperZ};
}
x=nx;y=ny;z=nz;t=nt;
recorded=false;
if((step%SUB)===0){
if((n+1)*4>buf.length)buf=SCR.del=grow(buf,(n+1)*4);
var o=n*4;
buf[o]=t;buf[o+1]=x;buf[o+2]=y;buf[o+3]=z;n++;
recorded=true;
}
if(z>=stopZ&&keeper)break;
}
if(!recorded){
if((n+1)*4>buf.length)buf=SCR.del=grow(buf,(n+1)*4);
var q=n*4;
buf[q]=t;buf[q+1]=x;buf[q+2]=y;buf[q+3]=z;n++;
}
return{samples:buf.slice(0,n*4),t:t,bounce:bounce,arrival:arrival,atStumps:atStumps,keeper:keeper,
padHit:padHit,last:{t:t,x:x,y:y,z:z}};
}

function vzFor(S,vx,vy){var s2=S*S-vx*vx-vy*vy;return Math.sqrt(s2>1?s2:1);}

function solveEval(d,S,vx,vy){
VEL.x=vx;VEL.y=vy;VEL.z=vzFor(S,vx,vy);
var r=flySolve(flightParams(d),VEL);
SV.f0=r.zb-d.bounceZ;SV.f1=r.xs-d.lineX;
}

function solveDelivery(d){
var G= +GW,R= +RW;
var S=d.speed,rel=d.release;

var tb=(d.bounceZ-rel.z)/(S*0.985);
var vy=(R-rel.y+0.5*G*tb*tb)/tb;
var ts=(P.STRIKER_STUMPS_Z-rel.z)/(S*0.93);
var tAfter=Math.max(0,ts-tb);
var xNoV=rel.x+0.5*d.swing*tb*tb+d.swing*tb*tAfter*0.88+d.turn*tAfter+
(d.rot?Math.tan(d.rot)*(P.STRIKER_STUMPS_Z-d.bounceZ):0);
var vx=(d.lineX-xNoV)/(tb+tAfter*0.88);

solveEval(d,S,vx,vy);
var F0=SV.f0,F1=SV.f1;

var J=false,J00=0,J01=0,J10=0,J11=0,eps=0.04;
for(var it=0;it<12;it++){
if(Math.abs(F0)<0.004&&Math.abs(F1)<0.002)break;
if(!J||it===4||it===8){
solveEval(d,S,vx+eps,vy);
var x0=SV.f0,x1=SV.f1;
solveEval(d,S,vx,vy+eps);
J00=(x0-F0)/eps;J01=(SV.f0-F0)/eps;J10=(x1-F1)/eps;J11=(SV.f1-F1)/eps;
J=true;
}
var det=J00*J11-J01*J10;
if(Math.abs(det)<1e-9){J=false;vy-=0.1;solveEval(d,S,vx,vy);F0=SV.f0;F1=SV.f1;continue;}
var dvx= -(J11*F0-J01*F1)/det;
var dvy= -(-J10*F0+J00*F1)/det;

var m=Math.max(Math.abs(dvx),Math.abs(dvy));
if(m>3){dvx*=3/m;dvy*=3/m;}
vx+=dvx;vy+=dvy;
solveEval(d,S,vx,vy);
F0=SV.f0;F1=SV.f1;
}
d.vel0={x:vx,y:vy,z:vzFor(S,vx,vy)};
d.solveError={bounceZ:F0,lineX:F1};
return d;
}






function cheatDelivery(d,type,cfg,opts){
var Rr=RULES,Z=P.STRIKER_STUMPS_Z;
if(Rr.pace>0&&Rr.pace!==1)d.speed*=Rr.pace;
if(Rr.kmh>0&&Rr.pace>1)d.speed=Math.min(d.speed,Rr.kmh/3.6);

if(Rr.swing>=0&&Rr.swing!==1)d.swing*=Rr.swing;
if(type==='spin'&&Rr.turn>0){
var cap=cfg.turn*1.2,str=Math.min(1,Math.abs(d.turn||0)/cap);
if(str>=0.08){
var sign=d.turn<0? -1:1,th=Math.min(88,Rr.turn*Math.max(0.45,str))*Math.PI/180,dist=Z-d.bounceZ;
if(opts.bounceZ===undefined&& !opts.length){
var dmax=Math.max(0.6,3/Math.tan(th));
if(dist>dmax){dist=dmax;d.bounceZ=Z-dist;d.length=classifyLength(dist);}
}
th=Math.min(th,Math.atan(3.2/Math.max(0.05,dist)));
d.rot=sign*th;d.turn=0;
}
}else if(type!=='spin'&&Rr.seam>=0&&Rr.seam!==1)d.turn*=Rr.seam;


if(Rr.bounce>0&&Rr.bounce!==1)d.bounceE=Math.max(0.2,Math.min(0.95+Math.max(0,Rr.bounce-1.5)*0.4,d.bounceE*Rr.bounce));

if(Rr.swing>1||(type==='spin'?d.rot:Rr.seam>1))d.bentMove=true;
if(Rr.bounce>1)d.bentBounce=true;
d.cheat=true;
return d;
}



function cheatReach(d){

var Z=P.STRIKER_STUMPS_Z,vMin=Math.max(1.6*Math.sqrt(GW*Math.max(1,d.bounceZ-d.release.z)),(Z-d.release.z)/1.8);

function ok(){
var E=d.solveError;
if(!E|| !(Math.abs(E.bounceZ)<0.02&&Math.abs(E.lineX)<0.02))return false;
if(d.speed>=25)return true;
var f=flyFull(flightParams(d),d.vel0);
return!!(f.atStumps&&Math.abs(f.atStumps.z-Z)<0.05);
}
for(var i=0;i<30&& !ok();i++){
if(d.speed<vMin)d.speed=Math.min(vMin,d.speed*1.12);
else if(i%2||d.speed<25)d.speed*=1.08;
else{d.swing*=0.75;d.turn*=0.75;if(d.rot)d.rot*=0.75;}
solveDelivery(d);
}
if(i)d.reach=i;
return d;
}


function num0(v){return typeof v==='number'&&isFinite(v)?v:0;}


function knuckleShape(d,f){
var K=TUNING.knuckle;
if(!(f>=0&&f<=1))f=(mix32(mix32(0x51ED27A1,Math.round((+d.lineX||0)*1e4)),Math.round((+d.bounceZ||0)*1e4))&0xffff)/65535;
var g=(f*7.31)%1,h=(f*13.7)%1;
d.dip=Math.round((K.dip[0]+(K.dip[1]-K.dip[0])*(1-f))*1000)/1000;
d.dipZ=K.dipZ;
d.wob=Math.round((h<0.5? -1:1)*(K.wob[0]+(K.wob[1]-K.wob[0])*g)*1000)/1000;
d.wobW=Math.round((K.wobW[0]+(K.wobW[1]-K.wobW[0])*h)*1000)/1000;
d.wobPh=Math.round(g*6.2832*1000)/1000;
return d;
}

















function generateDelivery(bowlerType,difficultyId,rng,opts){
var G= +GW,R= +RW;
opts=opts||{};
var type=C.BOWLER_TYPES[bowlerType]?bowlerType:'medium';
var cfg=typeCfg(type),diff=diffCfg(difficultyId);
var allowExtras=opts.allowExtras!==false;
var wideRate=opts.wideRate!==undefined?opts.wideRate:TUNING.wideRate;
var noBallRate=opts.noBallRate!==undefined?opts.noBallRate:TUNING.noBallRate;

if(RULES&&RULES.wides>=0&&RULES.wides!==1){wideRate=Math.min(0.5,wideRate*RULES.wides);noBallRate=Math.min(0.35,noBallRate*RULES.wides);}
var bias=opts.bias&&typeof opts.bias==='object'?opts.bias:null;


var tilt=tiltFor(opts,type);


var wideYorker=false;
if(tilt&&tilt.wideYorkers>0&& !opts.line&&opts.lineX===undefined&& !opts.length&&opts.bounceZ===undefined){
wideYorker=rnd(rng)<tilt.wideYorkers;
}


var line=opts.line;
if(!line&&opts.lineX!==undefined)line=classifyLine(opts.lineX);
if(!line&&wideYorker)line='off';
if(!line){
if(allowExtras&&rnd(rng)<wideRate)line=rnd(rng)<0.55?'wide_off':'wide_leg';
else if(tilt)line=tiltedKey(rng,LINE_WEIGHTS[type],bias&&bias.line,LINE_WEIGHTS[type],tilt.line);
else line=bias&&bias.line?biasedKey(rng,LINE_WEIGHTS[type],bias.line,LINE_WEIGHTS[type]):weightedKey(rng,LINE_WEIGHTS[type]);
}
var lr=LINES[line]||LINES.middle;
var lineX=opts.lineX!==undefined?opts.lineX:rrange(rng,lr[0],lr[1]);


var length=opts.length||(wideYorker?'yorker':
(opts.bounceZ!==undefined?classifyLength(P.STRIKER_STUMPS_Z-opts.bounceZ):
(tilt?tiltedKey(rng,LENGTH_WEIGHTS[type],bias&&bias.length,LENGTHS,tilt.length):
(bias&&bias.length?biasedKey(rng,LENGTH_WEIGHTS[type],bias.length,LENGTHS):weightedKey(rng,LENGTH_WEIGHTS[type])))));
var lg=LENGTHS[length]||LENGTHS.good;
var dist=opts.bounceZ!==undefined?(P.STRIKER_STUMPS_Z-opts.bounceZ):rrange(rng,lg[0],lg[1]);
var bounceZ=P.STRIKER_STUMPS_Z-dist;

if(!wideYorker&&tilt&&tilt.wideShare>0&&length==='yorker'&&type!=='spin'&& !opts.line&&opts.lineX===undefined&&
line!=='wide_off'&&line!=='wide_leg'){
wideYorker=rnd(rng)<Math.min(1,tilt.wideShare*(bias&&typeof bias.wideMul==='number'&&bias.wideMul>=0?bias.wideMul:1));
}
if(wideYorker){line='off';lineX=rrange(rng,WIDE_YORKER_X[0],WIDE_YORKER_X[1]);}


var slowerChance=bias&&typeof bias.slower==='number'?bias.slower:TUNING.slowerChance[type];
if(tilt)slowerChance=Math.max(0,Math.min(0.6,slowerChance*tilt.slowerMul+tilt.slowerAdd));


var variation=opts.variation,vf= -1;
if(!variation){
var vu=rnd(rng);
variation=vu<slowerChance?'slower':'stock';
if(variation==='stock'&&type!=='spin'&&(bias||(tilt&&(tilt.knuckleAdd>0||tilt.wobbleAdd>0)))){
var knC=Math.max(0,num0(bias&&bias.knuckle)+(tilt?tilt.knuckleAdd:0));
var wbC=Math.max(0,num0(bias&&bias.wobble)+(tilt?tilt.wobbleAdd:0));
if(knC>0&&vu<slowerChance+knC){variation='knuckle';vf=(vu-slowerChance)/knC;}
else if(wbC>0&&vu<slowerChance+knC+wbC){variation='wobble';vf=(vu-slowerChance-knC)/wbC;}
}
}
var speed=opts.speed!==undefined?opts.speed:rrange(rng,cfg.speed[0],cfg.speed[1])*diff.speedScale;
if(opts.speed===undefined){
if(typeof opts.speedScale==='number'&&opts.speedScale>0)speed*=opts.speedScale;
if(bias&&typeof bias.speedMul==='number'&&bias.speedMul>0)speed*=bias.speedMul;
}
if(opts.speed===undefined&&variation==='slower'){
var sb=TUNING.slowerBall[type];
speed*=rrange(rng,sb[0],sb[1]);
}
var KN=TUNING.knuckle,WB=TUNING.wobble;
if(opts.speed===undefined&&variation==='knuckle'){
var kp=KN.pace[type]||KN.pace.medium;
speed*=kp[0]+(kp[1]-kp[0])*(vf>=0?vf:0.5);
}




var cnd=opts.conditions&&typeof opts.conditions==='object'?opts.conditions:null;
var swing=opts.swing;
if(swing===undefined){
var swingMag=type==='spin'?rrange(rng,0,1)*cfg.swing:rrange(rng,0.15,1)*cfg.swing;
var awayP=bias&&typeof bias.away==='number'?Math.max(0,Math.min(1,bias.away)):0.5;
swing=(rnd(rng)<1-awayP? -1:1)*swingMag;
if(variation==='slower')swing*=0.7;
else if(variation==='knuckle')swing*=KN.swing;
else if(variation==='wobble')swing*=WB.swing;
if(typeof opts.moveMul==='number'&&opts.moveMul>0)swing*=Math.max(0.3,Math.min(1.8,opts.moveMul));
if(cnd)swing*=condK(type==='spin'?cnd.drift:cnd.swing);
}
var turn=opts.turn,roughBase=null;
if(turn===undefined){
var sdv=variation==='wobble'&&type!=='spin'?(WB.seam[type]||WB.seam.medium):TUNING.seamDev[type];
var dev=rrange(rng,sdv[0],sdv[1]);
if(variation==='knuckle')dev*=KN.seam;
else if(variation==='wobble'&&cnd&&WB.cond)dev*=Math.pow(condK(cnd.seam),WB.cond);
if(typeof opts.moveMul==='number'&&opts.moveMul>0)dev*=Math.max(0.3,Math.min(1.8,opts.moveMul));
if(cnd)dev*=condK(type==='spin'?cnd.grip:cnd.seam);
var sign;
if(type==='spin')sign=opts.spinDir?(opts.spinDir>0?1: -1):(rnd(rng)<TUNING.offBreakShare? -1:1);
else sign=rnd(rng)<0.5? -1:1;
var tAfter=(P.STRIKER_STUMPS_Z-bounceZ)/Math.max(8,speed*0.84);
turn=sign*dev/Math.max(0.03,tAfter);
var cap=cfg.turn*1.2;
if(turn>cap)turn=cap;else if(turn< -cap)turn= -cap;


if(type==='spin'&&cnd&&cnd.wear>0)roughBase={dev:dev,t:Math.max(0.03,tAfter),cap:cap,wear:cnd.wear};
}

var isWide=opts.isWide!==undefined? !!opts.isWide:(line==='wide_off'||line==='wide_leg'||Math.abs(lineX)>0.9);
var isNoBall=opts.isNoBall!==undefined? !!opts.isNoBall:(allowExtras&&rnd(rng)<noBallRate);

var rx=POS.BOWLER_RELEASE.x+rrange(rng,-0.06,0.06);
var d={
bowlerType:type,
difficultyId:C.DIFFICULTY[difficultyId]?difficultyId:'normal',
speed:speed,
line:line,lineX:lineX,
length:length,bounceZ:bounceZ,
swing:swing,turn:turn,
isWide:isWide,isNoBall:isNoBall,
release:{x:rx,y:cfg.releaseY+rrange(rng,-0.05,0.05),z:POS.BOWLER_RELEASE.z},
variation:variation,
bounceE:TUNING.bounceE[type],bounceH:TUNING.bounceH[type]
};
if(wideYorker)d.wideYorker=true;
if(variation==='knuckle')knuckleShape(d,vf);
if(tilt&&tilt.format)d.format=tilt.format;
if(cnd){

d.bounceE=Math.max(0.3,Math.min(0.85,d.bounceE*condK(cnd.bounce)));
d.bounceH=Math.max(0.7,Math.min(0.97,d.bounceH*condK(cnd.pace)));
d.cond=condStamp(cnd);
}
if(roughBase){d.roughBase=roughBase;applyRough(d);}



if(RULES&&(RULES.who!=='me'||opts.mine))cheatDelivery(d,type,cfg,opts);
solveDelivery(d);
if(d.cheat)cheatReach(d);


if(opts.keepLow!==false&&(length==='yorker'||length==='full'||length==='good')&&
Math.abs(lineX)<=P.WICKET_HALF_WIDTH+R-0.01){

if(keepLow(d,rrange(rng,0.42,0.66))&&d.roughBs&&d.roughBs.s>0)roughBounceOff(d,true);
}
return d;
}






var RG=C.PITCH_ROUGH||null;
function smooth01(a,b,v){var u=b>a?(v-a)/(b-a):(v>=b?1:0);u=u<0?0:u>1?1:u;return u*u*(3-2*u);}


function roughAt(x,z,wear){
if(!RG|| !(wear>0)||typeof x!=='number'||typeof z!=='number')return 0;
var ramp=smooth01(RG.ramp[0],RG.ramp[1],wear);
if(!(ramp>0))return 0;
var az=Math.abs(z),best=0;
for(var i=0;i<RG.zones.length;i++){
var Z=RG.zones[i],dx=(x-Z.x)/Z.rx,dz=(az-Z.z)/Z.rz;
var k=1-smooth01(RG.core,RG.edge,Math.sqrt(dx*dx+dz*dz));
if(k>best)best=k;
}
return Math.round(best*ramp*1000)/1000;
}
function mix32(h,v){h=Math.imul(h^(v|0),0x85EBCA6B);h^=h>>>13;h=Math.imul(h,0xC2B2AE35);return(h^(h>>>16))>>>0;}



function roughBounce(r,a,b,c){
if(!(r>0)|| !RG)return null;
var h=mix32(mix32(mix32(0x2545F491,Math.round((+a||0)*1e4)),Math.round((+b||0)*1e4)),Math.round((+c||0)*1e3));
if((h&0xffff)/65536>=RG.bounce*r)return null;
var up=((h>>>16)&0xff)/255<RG.up,mag=RG.size[0]+(RG.size[1]-RG.size[0])*((h>>>24)&0xff)/255;
return Math.round((up?1: -1)*mag*(0.5+0.5*r)*1e4)/1e4;
}


function roughBounceOff(d,keepE){
var B=d.roughBs;
if(!B)return;
if(!keepE)d.bounceE=Math.max(0.2,Math.min(0.85,d.bounceE/B.f));
if(d.bounceSurprise===B.s)delete d.bounceSurprise;
d.roughBs=null;
}







function applyRough(d){
var B=d&&d.roughBase;
if(!B|| !RG)return 0;
roughBounceOff(d);
var sign=d.turn<0? -1:1;
var r=roughAt(d.lineX-sign*B.dev,d.bounceZ,B.wear);
var k=1+RG.turn*r,cap=B.cap*k,turn=sign*B.dev*k/B.t;
d.turn=turn>cap?cap:turn< -cap? -cap:turn;
var s=typeof d.bounceSurprise!=='number'?roughBounce(r,d.lineX,d.bounceZ,d.speed):null;
if(s!==null){
var f=1+RG.flight*s;
d.bounceE=Math.max(0.2,Math.min(0.85,d.bounceE*f));
d.bounceSurprise=s;
d.roughBs={f:f,s:s};
}
d.rough=r;
return r;
}


function keepLow(d,targetY){
var G= +GW,R= +RW;
var limit=P.STUMP_HEIGHT+R-0.03;
var r=flySolve(flightParams(d),d.vel0);
if(!r.stumps||r.sy<=limit)return false;
var lo=0.2,hi=d.bounceE;
for(var i=0;i<9;i++){
d.bounceE=(lo+hi)/2;
solveDelivery(d);
r=flySolve(flightParams(d),d.vel0);
var y=r.stumps?r.sy:0;
if(Math.abs(y-targetY)<0.02)break;
if(y>targetY)hi=d.bounceE;else lo=d.bounceE;
}
if(r.stumps&&r.sy>limit){d.bounceE=lo;solveDelivery(d);}
d.keptLow=true;
return true;
}


var SA={x:0,y:0,z:0},SB={x:0,y:0,z:0};
function simulateDelivery(d){
var G= +GW,R= +RW;
if(d.bounceE===undefined)d.bounceE=TUNING.bounceE[d.bowlerType]||TUNING.bounceE.medium;
if(d.bounceH===undefined)d.bounceH=TUNING.bounceH[d.bowlerType]||TUNING.bounceH.medium;
if(d.swing===undefined)d.swing=0;
if(d.turn===undefined)d.turn=0;
if(!d.release){
var cfg=typeCfg(d.bowlerType);
d.release={x:POS.BOWLER_RELEASE.x,y:cfg.releaseY,z:POS.BOWLER_RELEASE.z};
}
if(!d.vel0)solveDelivery(d);
var r=flyFull(flightParams(d),d.vel0);
var samples=r.samples;
var last=r.last;
var arrival=r.arrival||{t:last.t,x:last.x,y:last.y,z:last.z};
var atStumps=r.atStumps||{t:last.t,x:last.x,y:last.y,z:last.z};
var keeper=r.keeper||{t:last.t,x:last.x,y:last.y,z:last.z};
var bounce=r.bounce||{t:arrival.t,x:arrival.x,y:R,z:arrival.z};
var hitsStumps= !!r.atStumps&&Math.abs(atStumps.x)<=P.WICKET_HALF_WIDTH+R&&
atStumps.y<=P.STUMP_HEIGHT+R;
var traj={
dt:DT,
samples:samples,
duration:samples[samples.length-4],
sample:makeSampler(samples,DT),
bounce:bounce,
arrival:arrival,
atStumps:atStumps,
hitsStumps:hitsStumps,
padHit:r.padHit,
keeper:keeper,

pitchedOutsideLeg:bounce.x< -(P.WICKET_HALF_WIDTH+R),
arrivalSpeed:0
};

var a=traj.sample(arrival.t-DT,SA),b=traj.sample(arrival.t+DT,SB);
traj.arrivalSpeed=Math.sqrt((b.x-a.x)*(b.x-a.x)+(b.y-a.y)*(b.y-a.y)+(b.z-a.z)*(b.z-a.z))/(2*DT);
traj.arrivalVel={x:(b.x-a.x)/(2*DT),y:(b.y-a.y)/(2*DT),z:(b.z-a.z)/(2*DT)};
return traj;
}










var BAIL_RISE=0.0127;
var DRS_ZONE={halfW:P.WICKET_HALF_WIDTH,top:P.STUMP_HEIGHT+BAIL_RISE,r:R};


function bandZone(v,half){
var G= +GW,R= +RW;
var a=Math.abs(v),m=half-a;
return{z:a<=half?'in':a<=half+R?'call':'out',m:m};
}

















function trackBall(d,traj,o){
var G= +GW,R= +RW;
o=o||{};
var hw=DRS_ZONE.halfW,top=DRS_ZONE.top;
var b=traj.bounce,a=traj.arrival,st=traj.atStumps;
var imp=o.impact&&typeof o.impact.x==='number'?o.impact:(traj.padHit||a);
var shot= !!o.shot;

var fullToss= !b|| !(b.t<imp.t+1e-6)|| !!d.fullToss;
var pz,pm;
if(fullToss){pz='in_line';pm=1;}
else{
pm=b.x+hw;
pz=b.x>= -hw?(b.x>hw+R?'outside_off':'in_line'):b.x>= -hw-R?'umpires_call':'outside_leg';
}

var ib=bandZone(imp.x,hw);
var iz=ib.z==='in'?'in_line':ib.z==='call'?'umpires_call':imp.x>0?'outside_off':'outside_leg';
var iside=ib.z==='in'?null:imp.x>0?'off':'leg';

if(!shot&&iside==='off'){iz='in_line';}

var reached= !!st&&Math.abs(st.z-P.STRIKER_STUMPS_Z)<0.05&&traj.atStumps&&traj.atStumps.t>0;
var wx=st?st.x:9,wy=st?st.y:9;
var dx=Math.max(0,Math.abs(wx)-hw),dy=Math.max(0,wy-top);
var wz,wm;
if(!reached){wz='missing';wm= -1;}
else if(dx===0&&dy===0){wz='hitting';wm=Math.min(hw-Math.abs(wx),top-wy);}
else{

var dd=Math.sqrt(dx*dx+dy*dy);
wz=dd<=R?'umpires_call':'missing';
wm= -dd;
}
var part=Math.abs(wx)<=hw?(wy>top?'over':wx>P.STUMP_SPACING*0.5?'off':wx< -P.STUMP_SPACING*0.5?'leg':'middle'):
(wy>top?(wx>0?'over_off':'over_leg'):wx>0?'wide_off':'wide_leg');

var verdict='out',reason=null;
if(pz==='outside_leg'){verdict='not_out';reason='pitched_outside_leg';}
else if(iz==='outside_leg'){verdict='not_out';reason='impact_outside_leg';}
else if(iz==='outside_off'){verdict='not_out';reason='impact_outside_off';}
else if(wz==='missing'){verdict='not_out';reason='missing';}
else if(pz==='umpires_call'){verdict='umpires_call';reason='umpires_call_pitching';}
else if(iz==='umpires_call'){verdict='umpires_call';reason='umpires_call_impact';}
else if(wz==='umpires_call'){verdict='umpires_call';reason='umpires_call_wickets';}

var im= !shot&&iside==='off'?1:ib.m;
var margin=Math.min(fullToss?1:pm,im,wm);

var s=traj.samples,n=s.length/4,endT=reached?st.t:(traj.keeper?traj.keeper.t:s[(n-1)*4]);
var keep=0;
while(keep<n&&s[keep*4]<endT-1e-9)keep++;
var path=new Float32Array((keep+1)*4);
path.set(s.subarray(0,keep*4));
var lastP=traj.sample(endT,{x:0,y:0,z:0});
path[keep*4]=endT;path[keep*4+1]=lastP.x;path[keep*4+2]=lastP.y;path[keep*4+3]=lastP.z;
function r3(v){return Math.round(v*1000)/1000;}
return{
pitch:{x:r3(fullToss?imp.x:b.x),z:r3(fullToss?imp.z:b.z),t:r3(fullToss?imp.t:b.t),zone:pz,margin:r3(pm),fullToss:fullToss},
impact:{x:r3(imp.x),y:r3(imp.y),z:r3(imp.z),t:r3(imp.t),zone:iz,side:iside,margin:r3(ib.m),
dist:r3(Math.max(0,P.STRIKER_STUMPS_Z-imp.z)),shot:shot},
wickets:{x:r3(wx),y:r3(wy),z:r3(P.STRIKER_STUMPS_Z),t:r3(endT),zone:wz,margin:r3(wm),part:reached?part:'missing'},
verdict:verdict,reason:reason,margin:r3(verdict==='not_out'?Math.min(-0.001,margin):margin),
path:{samples:path,pitchT:fullToss?null:r3(b.t),impactT:r3(imp.t),endT:r3(endT)},
zone:{halfW:hw,top:top,r:R}
};
}









function flyHit(launch,opts,record){
var G= +GW,R= +RW;
var ropeR=opts.boundaryRadius||C.BOUNDARY_RADIUS;
var boardsR=opts.boardsRadius||C.BOARDS_RADIUS;
var maxT=opts.maxT||TUNING.maxHitT;
var k=opts.drag!==undefined?opts.drag:TUNING.hitDrag*AIR;
var ofk=opts.outfield>0?opts.outfield:launch.outfield>0?launch.outfield:1;


var rollDecel=ofk===1?TUNING.rollDecel:TUNING.rollDecel/(RULES?Math.max(0.1,Math.min(10,ofk)):Math.max(0.7,Math.min(1.4,ofk)));
var p=launch.pos,v=launch.vel;
var x=p.x,y=Math.max(R,p.y),z=p.z,vx=v.x,vy=v.y,vz=v.z,t=0;
var rolling=false,stopped=false;
var firstBounce=null,boundary=null,crowdLanding=null;
var apexT=0,apexY=y;
var buf=record?SCR.hit:null,n=0,lastT= -1,o;
if(record){buf[0]=0;buf[1]=x;buf[2]=y;buf[3]=z;n=1;lastT=0;}
var rope2=ropeR*ropeR,boards2=(boardsR-R)*(boardsR-R);

var LN=opts.noLane?null:LANE,LW=LN?LN.halfW:0,LB=LN?LN.back:0,LT=LN?LN.top:0,LS=LN?LN.stopX:0;
var LE=LN?LN.e:0,LA=LN?LN.along:0,wallHits=0,LP= !!(LN&&(LN.lowIn||launch.wallPlay));
var LO=LN?LN.ob:null,LWP= !!launch.wallPlay;

var LC=LN?LN.ceil:0,LF=LN?LN.front: -1e9,LM=LN?LN.mats:null,LG=LN?LN.gaps:null,LK= !!(LN&&LN.keep),LOG=LN&&LN.log?[]:null;
var ceiling=null,mi= -1,gi= -1,room= -1;
var step=0,maxSteps=Math.ceil(maxT/H);
var endAt=Infinity;

while(step<maxSteps&& !stopped){
step++;
var nx,ny,nz;
if(!rolling){
var sp=Math.sqrt(vx*vx+vy*vy+vz*vz);
vx+=(-k*sp*vx)*H;vy+=(-G-k*sp*vy)*H;vz+=(-k*sp*vz)*H;
nx=x+vx*H;ny=y+vy*H;nz=z+vz*H;
if(ny<R&&vy<0){
var f=(y-R)/(y-ny);if(f<0)f=0;else if(f>1)f=1;
var bx=x+(nx-x)*f,bz=z+(nz-z)*f,bt=t+H*f;
if(boundary&&boundary.onFull&& !(LK&& !boundary.over)){

crowdLanding={t:bt,x:bx,y:R,z:bz};
x=bx;y=R;z=bz;t=bt;stopped=true;break;
}
if(!firstBounce)firstBounce={t:bt,x:bx,y:R,z:bz};
var vh=Math.sqrt(vx*vx+vz*vz);
var steep=vh>1e-6?Math.abs(vy)/Math.sqrt(vy*vy+vh*vh):1;
var keep=1-TUNING.grassFriction*steep;
vx*=keep;vz*=keep;
vy= -vy*TUNING.grassE;
if(LM){mi=matAt(LM,bx,bz);if(mi>=0)vy*=LM[mi+5];}
if(vy<TUNING.rollVy){vy=0;rolling=true;}
var rem=H*(1-f);
nx=bx+vx*rem;nz=bz+vz*rem;ny=rolling?R:R+vy*rem;
}
}else{
var s=Math.sqrt(vx*vx+vz*vz);
var dec=rollDecel+k*TUNING.rollDragFactor*s*s;
if(LM){mi=matAt(LM,x,z);if(mi>=0)dec=rollDecel*LM[mi+4]+k*TUNING.rollDragFactor*s*s;}
var ns=s-dec*H;
if(ns<=0.02){vx=0;vz=0;stopped=true;ns=0;}
else{vx*=ns/s;vz*=ns/s;}
vy=0;
nx=x+vx*H;ny=R;nz=z+vz*H;
}
var nt=t+H;
if(LC>0&&ny>LC-R&&vy>0){

if(!ceiling)ceiling={t:nt,x:nx,y:LC-R,z:nz};
if(LOG)LOG.push({k:'ceil',t:nt,x:nx,y:LC-R,z:nz,i: -1,full: !firstBounce});
ny=2*(LC-R)-ny;vy= -vy*0.4;vx*=0.75;vz*=0.75;
}
if(ny>apexY&& !firstBounce){apexY=ny;apexT=nt;}

var r2=nx*nx+nz*nz;
if(!boundary&&r2>=rope2){
var r0=Math.sqrt(x*x+z*z),r1=Math.sqrt(r2);
var fb=r1>r0?(ropeR-r0)/(r1-r0):1;if(fb<0)fb=0;else if(fb>1)fb=1;
boundary={t:t+H*fb,x:x+(nx-x)*fb,y:y+(ny-y)*fb,z:z+(nz-z)*fb,onFull: !firstBounce};
if(LW>0)boundary.gate=true;
endAt=boundary.t+(boundary.onFull?2.5:1.5);
}
if(LO&& !(boundary&&boundary.over)){

for(var oi=0;oi<LO.length;oi+=4){
var odx=nx-LO[oi],odz=nz-LO[oi+1],orr=LO[oi+2];
if(ny>=LO[oi+3]||odx*odx+odz*odz>=orr*orr)continue;
var od=Math.sqrt(odx*odx+odz*odz);
if(od<1e-6)continue;
var oux=odx/od,ouz=odz/od,ovn=vx*oux+vz*ouz;
if(LOG&&ovn<0)LOG.push({k:'tree',t:nt,x:LO[oi]+oux*orr,y:ny,z:LO[oi+1]+ouz*orr,i:oi/4,full: !firstBounce});
if(!boundary){
var ofull= !firstBounce&& !LWP;
boundary={t:nt,x:LO[oi]+oux*orr,y:ny,z:LO[oi+1]+ouz*orr,onFull:ofull,wall:'tree',over:false};
endAt=LK?Infinity:boundary.t+(ofull?2.5:1.5);
if(!firstBounce&& !ofull)firstBounce={t:boundary.t,x:boundary.x,y:ny,z:boundary.z,wall:true};
wallHits++;
}
if(ovn<0){var ok0=boundary.onFull&& !LK?0.2:LE;vx-=(1+ok0)*ovn*oux;vz-=(1+ok0)*ovn*ouz;}
nx=LO[oi]+oux*orr;nz=LO[oi+1]+ouz*orr;
}
}
if(LW>0){
var anx=nx<0? -nx:nx,sgx=nx<0? -1:1;
gi=room>=0?room:LG&&anx>LW-R?gapAt(LG,sgx,nz,ny): -1;
if(gi>=0){

if(anx>LW){
if(!boundary){boundary={t:nt,x:nx,y:ny,z:nz,onFull: !firstBounce,wall:'door',over:false};wallHits++;}
if(LOG&&(!LOG.length||LOG[LOG.length-1].k!=='door'))LOG.push({k:'door',t:nt,x:nx,y:ny,z:nz,i:gi/4,full: !firstBounce});
}
if(anx>LW)room=gi;
if(room>=0&&(anx>LW+0.6||nz<LG[room+1]-0.3||nz>LG[room+2]+0.3)){x=sgx*Math.min(anx,LW+0.6);y=Math.max(R,ny);z=nz;t=nt;stopped=true;break;}
}else if(boundary&&boundary.over){

if(LS>0&&anx>LS){nx=sgx*LS;vx= -vx*0.15;}
}else if(anx>LW||nz>LB||nz<LF){
var side=anx>LW,ax0=x<0? -x:x,farW= !side&&nz<LF;
var fw=side?(anx>ax0?(LW-ax0)/(anx-ax0):1):farW?(nz<z?(z-LF)/(z-nz):1):(nz>z?(LB-z)/(nz-z):1);
if(fw<0)fw=0;else if(fw>1)fw=1;
var wy0=y+(ny-y)*fw,full= !firstBounce&& !(LP&&wy0<LT);
if(LOG)LOG.push({k:side?'side':farW?'far':'back',t:t+H*fw,x:x+(nx-x)*fw,y:wy0,z:z+(nz-z)*fw,i: -1,full: !firstBounce});
if(!boundary){


boundary={t:t+H*fw,x:x+(nx-x)*fw,y:wy0,z:z+(nz-z)*fw,onFull:full,wall:side?'side':farW?'far':'back',over:full&&wy0>=LT};
endAt=LK?Infinity:boundary.t+(full?2.5:1.5);
if(!firstBounce&& !full)firstBounce={t:boundary.t,x:boundary.x,y:wy0,z:boundary.z,wall:true};
wallHits++;
}
if(!boundary.over&& !(boundary.gate&&ny>LT)){

var k0=boundary.onFull&&wallHits===1&& !LK?0.2:LE;
if(side){nx=sgx*Math.max(0,2*LW-anx);vx= -vx*k0;vz*=LA;}else{nz=farW?2*LF-nz:2*LB-nz;vz= -vz*k0;vx*=LA;}
}
}
}
if(boundary&& !boundary.onFull&&r2>=boards2){

x=nx;y=ny;z=nz;t=nt;stopped=true;break;
}
x=nx;y=ny;z=nz;t=nt;
if(record&&(step%SUB)===0){
if((n+1)*4>buf.length)buf=SCR.hit=grow(buf,(n+1)*4);
o=n*4;buf[o]=t;buf[o+1]=x;buf[o+2]=y;buf[o+3]=z;n++;lastT=t;
}
if(t>=endAt)break;
}
if(record&&lastT<t-1e-9){
if((n+1)*4>buf.length)buf=SCR.hit=grow(buf,(n+1)*4);
o=n*4;buf[o]=t;buf[o+1]=x;buf[o+2]=y;buf[o+3]=z;n++;
}
var rest={t:t,x:x,z:z};
var samples=record?buf.slice(0,n*4):null;
return{
dt:DT,
samples:samples,
duration:record?samples[samples.length-4]:t,
sample:record?makeSampler(samples,DT):null,
firstBounce:firstBounce,
boundary:boundary,
stop:boundary?{t:boundary.t,x:boundary.x,z:boundary.z}:rest,
rest:rest,
crowdLanding:crowdLanding,
wallHits:wallHits,
ceiling:ceiling,
contacts:LOG,
apex:{t:apexT,y:apexY},
launch:{pos:{x:p.x,y:p.y,z:p.z},vel:{x:v.x,y:v.y,z:v.z}}
};
}
function simulateHit(launch,opts){return flyHit(launch,opts||EMPTY,true);}


function hitProbe(launch,opts){return flyHit(launch,opts||EMPTY,false);}








var COND={
SKY:{
sunny:{label:'SUNNY',swing:0.88,seam:0.95,grip:1.04,drift:1,outfield:1.04,fatigue:1.05,control:1,temp:2,night:'CLEAR'},
hot:{label:'HOT',swing:0.8,seam:0.9,grip:1.1,drift:1,outfield:1.06,fatigue:1.25,control:1.03,temp:6},
cloudy:{label:'CLOUDY',swing:1.08,seam:1.03,grip:1,drift:1,outfield:1,fatigue:1,control:1,temp:0},
overcast:{label:'OVERCAST',swing:1.3,seam:1.1,grip:0.96,drift:1.05,outfield:0.98,fatigue:0.95,control:1,temp: -3},
humid:{label:'HUMID',swing:1.08,seam:1,grip:0.98,drift:1.1,outfield:1,fatigue:1.15,control:1.02,temp:2},
damp:{label:'DAMP',swing:1.15,seam:1.25,grip:0.86,drift:1,outfield:0.9,fatigue:0.95,control:1.04,temp: -4}
},

CLIMATE:{
ENG:{sky:{sunny:25,cloudy:30,overcast:32,damp:13},temp:[13,25],hum:[0.55,0.85],dew:0.2,wind:[8,28]},
IRE:{sky:{sunny:15,cloudy:30,overcast:38,damp:17},temp:[11,21],hum:[0.6,0.9],dew:0.2,wind:[10,32]},
SCO:{sky:{sunny:14,cloudy:30,overcast:38,damp:18},temp:[10,20],hum:[0.6,0.9],dew:0.2,wind:[10,34]},
NED:{sky:{sunny:22,cloudy:32,overcast:34,damp:12},temp:[12,23],hum:[0.6,0.85],dew:0.25,wind:[12,34]},
NZL:{sky:{sunny:30,cloudy:30,overcast:28,damp:12},temp:[12,23],hum:[0.5,0.8],dew:0.2,wind:[12,38]},
AUS:{sky:{sunny:52,hot:26,cloudy:15,overcast:7},temp:[20,36],hum:[0.25,0.55],dew:0.3,wind:[6,24]},
RSA:{sky:{sunny:50,hot:14,cloudy:22,overcast:10,humid:4},temp:[17,31],hum:[0.3,0.6],dew:0.35,wind:[6,24]},
IND:{sky:{hot:34,humid:34,sunny:26,cloudy:6},temp:[27,37],hum:[0.5,0.85],dew:0.85,wind:[4,14]},
PAK:{sky:{hot:42,sunny:34,humid:16,cloudy:8},temp:[26,39],hum:[0.3,0.7],dew:0.6,wind:[4,16]},
BAN:{sky:{humid:45,hot:25,sunny:18,cloudy:7,damp:5},temp:[26,35],hum:[0.65,0.92],dew:0.85,wind:[4,14]},
SRI:{sky:{humid:48,hot:18,sunny:20,cloudy:9,damp:5},temp:[26,33],hum:[0.65,0.92],dew:0.75,wind:[6,18]},
AFG:{sky:{hot:40,sunny:40,humid:12,cloudy:8},temp:[24,38],hum:[0.25,0.6],dew:0.6,wind:[4,16]},
WIN:{sky:{humid:36,sunny:34,hot:16,cloudy:14},temp:[26,33],hum:[0.6,0.85],dew:0.5,wind:[10,26]},
ZIM:{sky:{sunny:50,hot:16,cloudy:24,humid:10},temp:[18,30],hum:[0.3,0.6],dew:0.3,wind:[6,20]},
NAM:{sky:{sunny:58,hot:28,cloudy:14},temp:[20,34],hum:[0.15,0.4],dew:0.15,wind:[8,26]},
USA:{sky:{sunny:40,hot:22,cloudy:22,humid:12,overcast:4},temp:[20,34],hum:[0.4,0.75],dew:0.4,wind:[6,22]},

UAE:{sky:{hot:48,sunny:40,humid:8,cloudy:4},temp:[26,38],hum:[0.3,0.6],dew:0.7,wind:[6,20]},


OMA:{sky:{hot:42,sunny:36,humid:16,cloudy:6},temp:[26,37],hum:[0.4,0.75],dew:0.7,wind:[8,22]},
NEP:{sky:{sunny:52,cloudy:26,hot:10,overcast:8,humid:4},temp:[14,27],hum:[0.3,0.65],dew:0.3,wind:[4,14]},
CAN:{sky:{sunny:36,cloudy:30,overcast:20,humid:8,damp:6},temp:[15,28],hum:[0.45,0.8],dew:0.3,wind:[8,26]},

ITA:{sky:{sunny:50,hot:22,cloudy:18,overcast:6,humid:4},temp:[20,33],hum:[0.35,0.65],dew:0.3,wind:[4,18]},
PNG:{sky:{humid:40,hot:24,sunny:22,cloudy:10,damp:4},temp:[26,33],hum:[0.6,0.88],dew:0.6,wind:[8,24]}
},
DEFAULT_CLIMATE:{sky:{sunny:40,cloudy:24,overcast:18,humid:10,hot:8},temp:[15,30],hum:[0.4,0.75],dew:0.4,wind:[5,24]},


PITCH:{
green:{seam:1.12,grip:0.92,bounce:1.03,outfield:0.98,uneven:0},
flat:{seam:0.9,grip:0.95,bounce:1,outfield:1.03,uneven:0},
dry:{seam:0.95,grip:1.12,bounce:0.97,outfield:1.02,uneven:0},
cracked:{seam:1.02,grip:1.08,bounce:1,outfield:1.02,uneven:0.3}
},
pitchK:{spin:[0.88,1.12],bounce:[0.95,1.05],pace:[0.985,1.015],seam:[0.96,1.04]},


dew:{time:{night:1,dusk:0.4,day:0},grip:0.36,swing:0.25,seam:0.12,control:0.12,outfield:0.05,first:0.3},
heat:{from:28,per:0.015},
change:0.18,
range:[0.6,1.5],
LINES:{
sunny:['Sunshine, a flat deck and a groundsman who looks very pleased with himself.','Blue sky. Hats on. The bowlers already look tired.'],
hot:['{temp} degrees. The bowlers have been told to hydrate. The batters have been told nothing.','Hot. The ice baths are booked solid.'],
cloudy:['Cloud on and off. The seamers keep looking up.','Some cloud about. Enough to make the openers nervous.'],
overcast:['Grey and heavy. The ball will talk. The batters would rather it did not.','Low cloud, lights on at noon. Swing weather.'],
humid:['Thick, wet air. The new ball will hoop and everyone will be damp by drinks.','Humid. The ball is swinging in the dressing room.'],
damp:['It rained overnight. Green pitch, slow outfield, delighted seamers.','Damp start. The groundsman apologises to the batters.']
},

LINES_NIGHT:{
sunny:['A clear night, a flat deck and floodlights humming nicely.','Clear sky, lights on. Somebody has brought a flask.'],
hot:['{temp} degrees after dark. The ice baths are booked solid.','A hot night. The bowlers have been told to hydrate. Again.'],
cloudy:['Cloud about, lights on. The seamers keep looking up.','Some cloud over the floodlights. The openers have noticed.'],
overcast:['Low cloud over the floodlights. Swing weather, after dark.','Grey and heavy under the lights. The ball will talk.'],
humid:['Thick, warm air under the lights. Everyone is sweating.','A sticky night. The ball is swinging in the dressing room.'],
damp:['A damp night. Slow outfield, delighted seamers, wet towels.','Damp under the lights. The groundsman apologises to everyone.']
},





TEST_LINE:{
any:['Two days of batting, then the footmarks and the turn.','It turns from day three. The groundsman says it is character.',
'Flat for two days. After that, ask the spinners.'],
green:['It seams for two days. Then the footmarks and the turn.','Green now, brown by day four. Then it turns.'],
dry:['It turns already. By day four it turns square.','Dry now, dust by day four. The spinners have booked the last two days.'],
cracked:['It turns already, and the cracks open from day three.','Cracked now. By day five the ball goes where it likes.']
},
WEAR_LINES:{
early:['Day {day}. The first footmarks are in. The spinners have started taking an interest.',
'Day {day}. A bit of dust, a few footmarks. The ball has started to grip.'],
mid:['Day {day}. Cracks, footmarks, a dusty length. The spinners are drawing maps.',
'Day {day}. The rough outside off stump has its own postcode now.'],
last:['Day {day}. The footmarks look like a ploughed field. Everything turns.',
'Day {day}. Cracks you could post a letter through. The spinner is grinning.']
},
wearChip:0.15,wearTurn:0.6,








PROF:{bounce:[0.92,1.08],pace:[0.975,1.025],seam:[0.85,1.2],spin:[0.85,1.15],uneven:[0.06,0.28],onset:[0.55,0.1],
fresh1:0.25,freshN:0.08,white:10,grassFade:0.15,spinCap:1.8,twoPaced:0.55},














BALL:{
galah:{name:'GALAH',swing:[0,1],seam:[1,20,40,0.94],rev:[35,60,0.26],bm:null},
earls:{name:'EARLS',swing:[0.15,30],seam:[1.05,50,70,0.95],rev:[45,70,0.2],
bm:{conv:[6,30,0.32],peak:1.12,revStart:42,revFull:66,seamOld:[12,50,0.6]}},
greenfields:{name:'GREENFIELDS',swing:[-0.12,12],seam:[1.03,60,75,0.95],rev:[28,50,0.3],
bm:{conv:[3,12,0.2],peak:0.94,revStart:26,revFull:48,revK:1.1,seamOld:[12,55,0.6]}},
pink:{swing:[0.1,25],seamK:1.08,bm:{conv:[2,25,0.25],peak:1.08,seamK:1.08}},
white:{T20:[0.97,0.2,6],T10:[0.97,0.2,4],ODI:[0.96,0.2,10],seam:[0.98,0.06,8]},
dry:[0.35,0.65],revDry:1.15,revWet:0.8,revChip:0.08,
twilight:[0.55,0.8],twiSwing:1.25,twiSeam:1.15,nightSeam:1.12,
COUNTRY:{ENG:'earls',IRE:'earls',SCO:'earls',WIN:'earls',IND:'greenfields'},
LINES:{
reverse:['The old ball is reversing. Watch the toes.','It has started to reverse. Late, and the wrong way.',
'Scuffed on one side, and now it is going the other way. Reverse swing.'],
twilight:['The lights are coming on. The pink ball has started to talk.','Twilight. The hardest hour to bat with a pink ball.'],
earls:['An Earls ball, grey skies. It will swing for a while yet.','An Earls ball, thirty overs old, and it is still hooping.']
}
}
};
function condK(v){return typeof v==='number'&&v>0&&isFinite(v)?v:1;}

function condStamp(c){return{sky:c.sky||null,outfield:condK(c.outfield),dew:typeof c.dew==='number'?c.dew:0};}
function c2(v){return Math.round(v*100)/100;}
function cclamp(v){return Math.max(COND.range[0],Math.min(COND.range[1],v));}
function pickW(rng,w){
var t=0,k;
for(k in w)if(hasKey(w,k))t+=w[k];
var x=rng()*t;
for(k in w)if(hasKey(w,k)){x-=w[k];if(x<=0)return k;}
return k;
}

function venueOf(v){
if(v&&typeof v==='object')return v;
var S=TC.Stadium,L=S&&S.VENUES;
if(typeof v==='string'&&L)for(var i=0;i<L.length;i++)if(L[i]&&L[i].id===v)return L[i];
return null;
}

function nextSky(rng,sky,cl){
if(rng()>=COND.change)return sky;
var near={sunny:['cloudy','hot'],hot:['sunny','humid'],cloudy:['sunny','overcast'],overcast:['cloudy','damp'],
humid:['hot','cloudy'],damp:['overcast','cloudy']}[sky]||['cloudy'];
var w={};
near.forEach(function(s){w[s]=1+num0(cl.sky[s])/10;});
return pickW(rng,w);
}











function makeConditions(o){
o=o||{};
var seed=(o.seed!==undefined&&o.seed!==null? +o.seed:1)>>>0;
var rng=U.makeRng((seed^0x5EA7C0DE)>>>0);
var venue=venueOf(o.venue),laid=(o.pitchOf&&venueOf(o.pitchOf))||venue;
var country=typeof o.country==='string'?o.country.toUpperCase():venue&&venue.country?venue.country:null;
var time=o.time==='night'||o.time==='dusk'||o.time==='day'?o.time:laid&&laid.time?laid.time:'day';

var PT=TC.Pitch,climate= !country&&venue&&PT&&typeof PT.climateOf==='function'?PT.climateOf(venue):null;
var cl=(country&&COND.CLIMATE[country])||(climate&&COND.CLIMATE[climate])||COND.DEFAULT_CLIMATE;
var sky=o.sky&&COND.SKY[o.sky]?o.sky:pickW(rng,cl.sky);
var S=COND.SKY[sky];
var temp=Math.round(rrange(rng,cl.temp[0],cl.temp[1])+S.temp+(time==='night'? -4:time==='dusk'? -2:0));
if(typeof o.temp==='number'&&isFinite(o.temp))temp=Math.round(o.temp);
var hum=c2(Math.max(0.1,Math.min(0.98,rrange(rng,cl.hum[0],cl.hum[1])+(sky==='humid'||sky==='damp'?0.1:sky==='hot'||sky==='sunny'? -0.05:0))));
var dewT=COND.dew.time[time]||0;
var dew=c2(Math.max(0,Math.min(1,dewT*cl.dew*(0.6+0.4*rng())*(0.7+0.6*hum))));
if(typeof o.dew==='number'&&isFinite(o.dew))dew=dewT>0?c2(Math.max(0,Math.min(1,o.dew))):0;
var wind=Math.round(rrange(rng,cl.wind[0],cl.wind[1]));
var fmt=typeof o.format==='string'?o.format.toUpperCase():null;
var vp=laid&&laid.pitch?laid.pitch:null,gp=venue&&venue.pitch?venue.pitch:null;
var pitch={pace:c2(vp&&typeof vp.pace==='number'?vp.pace:0.5),spin:c2(vp&&typeof vp.spin==='number'?vp.spin:0.5),
bounce:c2(vp&&typeof vp.bounce==='number'?vp.bounce:0.5),kind:vp&&COND.PITCH[vp.kind]?vp.kind:null};
var skies=[sky,nextSky(rng,sky,cl)],days=null;
if(fmt==='TEST'){
var n=o.days===3||o.days===4?o.days:5;
days=[sky];
for(var i=1;i<n;i++)days.push(nextSky(rng,days[i-1],cl));
dew=0;
}
var lines=(time==='night'&&COND.LINES_NIGHT[sky])||COND.LINES[sky]||COND.LINES.cloudy;
var line=lines[Math.floor(rng()*lines.length)].replace('{temp}',String(temp));
if(dew>=0.5)line+=' Dew later: spinners, bring a towel.';
var out={v:1,seed:seed,country:country,time:time,format:fmt,sky:sky,skies:skies,days:days,temp:temp,humidity:hum,
dew:dew,wind:wind,pitch:pitch,venue:venue?venue.id||null:null,line:line};
if(TC.Clock&&TC.Clock.marked&&TC.Clock.marked(venue))out.lights=true;




if(PT&&typeof PT.forMatch==='function'){
var pf=null;
try{pf=PT.forMatch({seed:seed,venue:laid,pitch:pitch,sky:sky,days:days,time:time,format:fmt,temp:temp,host:o.host||null,
visitors:o.visitors||null,prep:o.prep||null,prepBy:o.prepBy||null,hostName:o.hostName||null});}catch(e){pf=null;}
if(pf&&pf.prof){
out.v=2;out.prof=pf.prof;


out.pitch={pace:pf.prof.pace,spin:pf.prof.spin,bounce:pf.prof.bounce,kind:PT.kindOf?PT.kindOf(pf.prof):pitch.kind,base:laid===venue?pitch.kind:gp&&COND.PITCH[gp.kind]?gp.kind:null};
if(pf.prep)out.prep=pf.prep;
if(climate)out.climate=climate;


out.ball=ballFor(country||climate,fmt,time);
if(o.host&&o.host.id)out.host=String(o.host.id);
}
}
return out;
}

function wearOnset(cond){
var pr=cond&&cond.prof;
if(!pr||typeof pr.wear!=='number')return 0.4;
var R=COND.PROF.onset;
return R[0]+(R[1]-R[0])*Math.max(0,Math.min(1,pr.wear));
}


function wearFor(day,dayFrac,days,cond){
var n=days===3||days===4?days:5,t=(Math.min(Math.max(1,day||1),n)-1+Math.max(0,Math.min(1,dayFrac||0)))/n;
var on=wearOnset(cond);
return Math.round(Math.max(0,Math.min(1,(t-on)/(1-on)))*1000)/1000;
}






function lookFor(wear,dayF){
var w=Math.max(0,Math.min(1,+wear||0)),d=Math.max(0,+dayF||0);
return Math.round(Math.max(0,Math.min(1,0.06+0.12*Math.min(1,d/2)+0.82*w))*1000)/1000;
}

function wearTurnK(wear){
var S=TC.Sim&&TC.Sim.TUNING&&TC.Sim.TUNING.test,k=S&&typeof S.wearTurn==='number'?S.wearTurn:COND.wearTurn;
return 1+k*Math.max(0,Math.min(1,+wear||0));
}


function wearLine(day,days,wear,pick){
var n=days===3||days===4?days:5,d=Math.max(1,Math.min(n,day|0));
if(!(wear>0)&&d<3)return null;
var key=d>=n?'last':d===3?'early':'mid',L=COND.WEAR_LINES[key];
return L[Math.min(L.length-1,Math.floor(Math.max(0,Math.min(0.999,+pick||0))*L.length))].replace('{day}',String(d));
}






function profK(cond,when,inn,prog){
var pr=cond.prof,R=COND.PROF;
function lin(r,v){return r[0]+(r[1]-r[0])*Math.max(0,Math.min(1,typeof v==='number'?v:0.5));}
var moist=Math.max(0,Math.min(1,num0(pr.moist))),grass=Math.max(0,Math.min(1,num0(pr.grass))),fresh=1,fade=1;
if(cond.format==='TEST'&&when.day){
var n=cond.days&&cond.days.length?cond.days.length:5,day=Math.max(1,Math.min(n,when.day|0));
var df=typeof when.dayFrac==='number'?Math.max(0,Math.min(1,when.dayFrac)):0.5;
fresh=day===1?1+R.fresh1*moist*Math.max(0,1-df/0.67):1+R.freshN*moist*Math.max(0,1-df/0.33);
fade=1-R.grassFade*grass*Math.min(1,(day-1+df)/n);
}else if(cond.format!=='TEST'&&inn===0&&cond.time!=='night'){
var ovl=num0(when.oversLimit)||({T10:10,T20:20,ODI:50})[cond.format]||20;
var ov=typeof when.balls==='number'?when.balls/6:prog*ovl;
fresh=1+R.fresh1*moist*Math.max(0,1-ov/R.white);
}
var even=Math.max(0,Math.min(1,typeof pr.even==='number'?pr.even:0.8));
return{bounce:lin(R.bounce,pr.bounce),pace:lin(R.pace,pr.pace),seam:lin(R.seam,pr.seam)*fresh*fade,grip:lin(R.spin,pr.spin),
uneven:even<R.twoPaced?c2((R.twoPaced-even)/R.twoPaced):0,share:c2(lin(R.uneven,1-even))};
}


function ballFor(country,fmt,time){
var brand=(country&&COND.BALL.COUNTRY[String(country).toUpperCase()])||'galah';
var kind=fmt==='TEST'?(time&&time!=='day'?'pink':'red'):'white';
return{brand:brand,kind:kind};
}

function ballOf(cond){
var b=cond&&cond.ball;
if(!b||typeof b!=='object'|| !COND.BALL[b.brand]|| !COND.BALL[b.brand].name)return null;
var kind=b.kind==='pink'||b.kind==='white'?b.kind:'red',nm=COND.BALL[b.brand].name;
return{brand:b.brand,kind:kind,name:kind==='pink'?'PINK '+nm:kind==='white'?'WHITE '+nm:nm};
}
function cl01(v){return Math.max(0,Math.min(1,v));}

function ballRev(cond,B,bo,sky,dew){
var BL=COND.BALL,R=B.rev,pr=cond.prof||{};
if(!R||bo<R[0])return 0;
var dry=BL.dry[0]+BL.dry[1]*cl01(1-num0(pr.grass));
var wx=sky==='hot'||sky==='sunny'?BL.revDry:sky==='damp'||sky==='overcast'||num0(dew)>=0.25?BL.revWet:1;
return R[2]*cl01((bo-R[0])/Math.max(1,R[1]-R[0]))*dry*wx;
}

function pinkLight(when){
var T=COND.BALL.twilight,df=when&&typeof when.dayFrac==='number'?when.dayFrac: -1;
return df>=T[1]?'night':df>=T[0]?'twilight':null;
}





function ballAge(cond,when,live){
var b=ballOf(cond),bo=when&&typeof when.ballOvers==='number'&&isFinite(when.ballOvers)?Math.max(0,when.ballOvers):null;
if(!b||bo===null)return null;
var BL=COND.BALL,B=BL[b.brand],swing=1,seam=1,rev=0,phase=null;
if(b.kind==='white'){
var fk=BL.white[cond.format]?cond.format:num0(when.oversLimit)>=30&&isFinite(when.oversLimit)?'ODI':'T20';
var W=BL.white[fk],WS=BL.white.seam;
swing=W[0]+W[1]*cl01(1-bo/W[2]);
seam=WS[0]+WS[1]*cl01(1-bo/WS[2]);
if(bo<3)phase='new';
}else{
var sw=b.kind==='pink'?BL.pink.swing:B.swing,sm=B.seam;
swing=sw[0]>=0?1+sw[0]*cl01(1-bo/sw[1]):1+sw[0]*cl01((bo-3)/Math.max(1,sw[1]-3));
seam=sm[0]*(1-(1-sm[3])*cl01((bo-sm[1])/Math.max(1,sm[2]-sm[1])));
if(b.kind==='pink')seam*=BL.pink.seamK;
rev=ballRev(cond,B,bo,live?live.sky:cond.sky,live?live.dew:0);
swing*=1+rev;
if(rev>=BL.revChip)phase='reverse';
else if(b.brand==='earls'&&b.kind==='red'&&bo<25)phase='swing';
var lt=b.kind==='pink'?pinkLight(when):null;
if(lt==='twilight'){swing*=BL.twiSwing;seam*=BL.twiSeam;phase='twilight';}
else if(lt==='night'){seam*=BL.nightSeam;if(!phase)phase='night';}
}
return{brand:b.brand,kind:b.kind,name:b.name,overs:Math.floor(bo),swing:swing,seam:seam,rev:c2(rev),phase:phase};
}





function ballBowl(cond,when){
var b=ballOf(cond);
if(!b)return null;
var BL=COND.BALL,B=BL[b.brand],bm=b.kind==='red'?B.bm:b.kind==='pink'?BL.pink.bm:null;
if(bm&&b.kind==='pink'&&B.bm){var o={},k;for(k in B.bm)if(hasKey(B.bm,k))o[k]=B.bm[k];o.conv=bm.conv;o.peak=bm.peak;o.seamK=bm.seamK;bm=o;}
var lt=b.kind==='pink'?pinkLight(when):null;
return{brand:b.brand,kind:b.kind,name:b.name,bm:bm||null,light:lt,
swing:lt==='twilight'?BL.twiSwing:1,seam:lt==='twilight'?BL.twiSeam:lt==='night'?BL.nightSeam:1};
}

function ballLine(kind,pick){
var L=COND.BALL.LINES[kind];
return L?L[Math.min(L.length-1,Math.floor(Math.max(0,Math.min(0.999,+pick||0))*L.length))]:null;
}

var BALL_SAYS={
galah:'Swings for the first twenty overs, then reverses once it is old and scuffed.',
earls:'Hand-stitched. It swings the most and for the longest.',
greenfields:'Little swing after ten overs. The seam lasts, and it reverses early.',
pink:'It moves most at twilight, when the lights come on.',
white:'Swings for the first few overs only.'
};
function ballSays(cond){
var b=ballOf(cond);
return b?BALL_SAYS[b.kind==='pink'?'pink':b.kind==='white'?'white':b.brand]:null;
}




function familyOf(cond){
var pr=cond&&cond.prof;
if(!pr)return null;
var b=ballOf(cond),seam=num0(pr.seam)+(b&&b.brand==='earls'&&b.kind!=='white'?0.1:0);
var paceB=(num0(pr.pace)+num0(pr.bounce))/2;
var c=[['spin',(num0(pr.spin)-0.55)/0.3],['seam',(seam-0.6)/0.3],['pace',(paceB-0.7)/0.2],['slow',(0.42-paceB)/0.15]];
var best=null;
for(var i=0;i<c.length;i++)if(c[i][1]>0&&(!best||c[i][1]>best[1]))best=c[i];
return best?{id:best[0],k:c2(Math.min(1,best[1]))}:null;
}







function conditionsAt(cond,when){
if(!cond||typeof cond!=='object')return null;
when=when||{};
var inn=Math.max(0,num0(when.innings));
var sky=cond.sky;
if(cond.days&&cond.days.length&&when.day)sky=cond.days[Math.max(0,Math.min(cond.days.length-1,(when.day|0)-1))];
else if(cond.skies&&cond.skies.length)sky=cond.skies[Math.min(cond.skies.length-1,inn)];
var S=COND.SKY[sky]||COND.SKY.cloudy,label=cond.time==='night'&&S.night?S.night:S.label;
var prog=typeof when.progress==='number'?when.progress:
(typeof when.balls==='number'&&when.oversLimit>0&&isFinite(when.oversLimit)?when.balls/(when.oversLimit*6):0.5);
prog=Math.max(0,Math.min(1,prog));
var D=COND.dew,dw=num0(cond.dew)*(cond.format==='TEST'?0:inn===0?D.first*prog:0.6+0.4*prog);
var p=cond.pitch||{},PK=COND.PITCH[p.kind]||null,K=COND.pitchK;
function lin(r,v){return r[0]+(r[1]-r[0])*Math.max(0,Math.min(1,typeof v==='number'?v:0.5));}
var heat=1+COND.heat.per*Math.max(0,num0(cond.temp)-COND.heat.from);


var pk=cond.prof&&typeof cond.prof==='object'?profK(cond,when,inn,prog):null;
var live={
sky:sky,label:label,time:cond.time,temp:cond.temp,humidity:cond.humidity,wind:cond.wind,dew:c2(dw),
swing:c2(cclamp(S.swing*(1-D.swing*dw))),
seam:c2(cclamp(S.seam*(pk?pk.seam:(PK?PK.seam:1)*lin(K.seam,p.pace))*(1-D.seam*dw))),
grip:c2(cclamp(S.grip*(pk?pk.grip:(PK?PK.grip:1)*lin(K.spin,p.spin))*(1-D.grip*dw))),
drift:c2(cclamp(S.drift*(1-0.5*D.swing*dw))),
bounce:c2(cclamp(pk?pk.bounce:(PK?PK.bounce:1)*lin(K.bounce,p.bounce))),
pace:Math.round(cclamp(pk?pk.pace:lin(K.pace,p.pace))*1000)/1000,
outfield:c2(cclamp(S.outfield*(PK?PK.outfield:1)*(1+D.outfield*dw))),
fatigue:c2(cclamp(S.fatigue*heat)),
control:c2(cclamp(S.control*(1+D.control*dw))),
uneven:pk?pk.uneven:PK?PK.uneven:0,
wear:typeof when.wear==='number'?Math.max(0,Math.min(1,when.wear)):0,


rain:typeof when.rain==='number'?Math.max(0,Math.min(1,when.rain)):(sky==='damp'?0.12:0)
};
var chips=[];
if(sky==='overcast'||sky==='humid')chips.push({id:sky,text:label+' · SWING',tone:'hot'});
else if(sky==='damp')chips.push({id:'damp',text:'DAMP · SEAM',tone:'hot'});
else if(sky==='hot')chips.push({id:'hot',text:'HOT · '+cond.temp+'°C',tone:'hot'});
else chips.push({id:sky,text:label+' · '+cond.temp+'°C',tone:'info'});
if(dw>=0.25)chips.push({id:'dew',text:'DEW · WET BALL',tone:'cold'});
if(p.kind==='green')chips.push({id:'green',text:'GREEN PITCH',tone:'hot'});
else if(p.kind==='dry')chips.push({id:'dry',text:'DRY PITCH · TURN',tone:'hot'});
else if(p.kind==='cracked')chips.push({id:'cracked',text:'CRACKED PITCH',tone:'hot'});
if(live.outfield>=1.05)chips.push({id:'quick',text:'QUICK OUTFIELD',tone:'info'});
else if(live.outfield<=0.95)chips.push({id:'slow',text:'SLOW OUTFIELD',tone:'cold'});



live.spin=c2(live.grip*wearTurnK(live.wear));


var bOf=ballOf(cond);
if(bOf){
live.ball=bOf;
var bk=ballAge(cond,when,live);
if(bk){
live.swing=c2(cclamp(live.swing*bk.swing));
live.seam=c2(cclamp(live.seam*bk.seam));
live.ball=bk;
var bc=bk.phase==='reverse'?{id:'reverse',text:'OLD BALL · REVERSING',tone:'hot'}:
bk.phase==='twilight'?{id:'twilight',text:'TWILIGHT · PINK BALL',tone:'hot'}:
bk.phase==='swing'&&live.swing>=1.05?{id:'earls',text:'EARLS BALL · SWINGING',tone:'hot'}:null;
if(bc)chips.unshift(bc);
}
}
if(pk){
live.spin=Math.min(COND.PROF.spinCap,live.spin);
live.unevenShare=pk.share;
live.prof={seam:c2(pk.seam),grip:c2(pk.grip)};
}
if(live.wear>=COND.wearChip){
chips.unshift({id:'wear',text:(when.day?'DAY '+(when.day|0)+' · ':'')+(live.spin>=1.05?'SPIN +'+Math.round((live.spin-1)*100)+'%':'FOOTMARKS'),tone:'hot'});
}
live.chips=chips;
live.line=cond.line||'';
return live;
}


function describeConditions(cond,when){
var L=conditionsAt(cond,when||{innings:0,progress:0});
if(!L)return null;
function pct(v){return Math.round((v-1)*100);}
var eff=[{id:'swing',label:'SWING',pct:pct(L.swing)},{id:'seam',label:'SEAM',pct:pct(L.seam)},
{id:'spin',label:'SPIN',pct:pct(L.grip)},{id:'outfield',label:'OUTFIELD',pct:pct(L.outfield)},
{id:'fatigue',label:'FATIGUE',pct:pct(L.fatigue)}];



var line=L.line,turnBy=null;
if(cond.format==='TEST'&&cond.days&&cond.days.length){
var n=cond.days.length===3||cond.days.length===4?cond.days.length:5;
turnBy=[];
for(var dd=1;dd<=n;dd++){
var Ld=conditionsAt(cond,{innings:dd<3?0:dd<5?1:2,progress:0.5,day:dd,wear:wearFor(dd,0.5,n,cond)});
turnBy.push({day:dd,pct:Ld?pct(Ld.spin):0});
}
var last=turnBy[n-1];
if(last&&last.pct>pct(L.grip))eff.splice(3,0,{id:'turn',label:'DAY '+n+' SPIN',pct:last.pct});
var TL=COND.TEST_LINE[cond.pitch&&COND.TEST_LINE[cond.pitch.kind]?cond.pitch.kind:'any'],pl=null;

if(cond.prof&&TC.Pitch&&typeof TC.Pitch.line==='function'){try{pl=TC.Pitch.line(cond);}catch(e){pl=null;}}
line=(line?line+' ':'')+(pl||TL[(num0(cond.seed)>>>0)%TL.length]);
}
return{title:L.label+' · '+L.temp+'°C',sky:L.sky,time:L.time,temp:L.temp,wind:L.wind,line:line,chips:L.chips,
effects:eff.filter(function(e){return e.pct!==0;}),dew:cond.dew,dewLater:cond.dew>=0.25&&cond.format!=='TEST',
days:cond.days?cond.days.slice():null,turnBy:turnBy};
}

function conditionsOpts(cond,opts,when){
var L=cond&&cond.swing!==undefined&&cond.chips?cond:conditionsAt(cond,when);
if(!L)return opts;
var o={};
if(opts&&typeof opts==='object')for(var k in opts)if(hasKey(opts,k))o[k]=opts[k];
o.conditions=L;
return o;
}







var WARM_LEN=['good','full','short','yorker','bouncer'],WARM_LINE=['off','middle','leg','off','wide_off'];


var WARM_HIT=[[30,25,2],[14,-40,0],[36,5,32],[22,160,6],[18,-120,60],[40,-60,38],[9,70,-4],[27,100,14]];
function warmupBall(i,rng){
var types=['fast','medium','spin'];
var d=generateDelivery(types[i%3],i%5===2?'hard':'normal',rng,{
length:WARM_LEN[(i>>1)%5],line:WARM_LINE[(i>>2)%5],format:i%4===1?'TEST':i%4===3?'T20':undefined});
var tr=simulateDelivery(d);
var hv=WARM_HIT[i%WARM_HIT.length];
var launch={pos:{x:0,y:0.7,z:C.CONTACT_Z},vel:velocityFromAngles(hv[0],hv[1],hv[2])};
var hit=simulateHit(launch);
hitProbe(launch);
var Sh=TC.Shots,Fi=TC.Fielding;
if(Sh&&Sh.resolveContact){
if(i%2)d.quality=0.5;
var c=Sh.resolveContact({delivery:d,traj:tr,shot:Sh.TYPES[i%4],lofted:i%3===0,deltaMs: -175+(i*37)%350,
difficultyId:'normal',rng:rng,heat:i%6===5?Sh.createHeat('T20'):undefined});
if(Fi&&Fi.resolvePlay&&c.connected&&c.launch){
Fi.resolvePlay({hit:simulateHit(c.launch),contact:c,fielders:Fi.fieldFor(d.bowlerType,null),keeper:Fi.keeperPos(d.bowlerType),
bowlerPos:Fi.DEFAULT_BOWLER_POS,difficultyId:'normal',rng:rng});
}
}
if(Fi&&Fi.resolvePlay){
Fi.resolvePlay({hit:hit,contact:{edge:i%3?'none':'outside'},fielders:Fi.fieldFor(i%2?'fast':'spin',{preset:i%4===3?'test':null}),
keeper:Fi.keeperPos(i%2?'fast':'spin'),bowlerPos:Fi.DEFAULT_BOWLER_POS,difficultyId:'normal',rng:rng});
}
return hit;
}

function warmup(n){
var t0=U.now?U.now():Date.now(),rng=U.makeRng(20261001);
n=typeof n==='number'?n:TUNING.warmup;
for(var i=0;i<n;i++)warmupBall(i,rng);
return(U.now?U.now():Date.now())-t0;
}
var warm={done:0,rng:null,on:false};

function warmupIdle(){
var ric=root.requestIdleCallback;
if(warm.on||typeof ric!=='function'|| !(TUNING.warmup>0))return false;
warm.on=true;
var tick=function(dl){
if(!warm.rng)warm.rng=U.makeRng(20261001);
try{

var n=warm.done<10?1:3;
while(n-- >0&&warm.done<TUNING.warmup&&dl.timeRemaining()>14)warmupBall(warm.done++,warm.rng);
}catch(e){warm.done=TUNING.warmup;}
if(warm.done<TUNING.warmup)ric.call(root,tick);
else warm.on=false;
};
ric.call(root,tick);
return true;
}
if(typeof document!=='undefined')warmupIdle();

TC.Physics={

setRules:setRules,rules:function(){return RULES;},

setLane:setLane,lane:function(){return LANE;},
generateDelivery:generateDelivery,
simulateDelivery:simulateDelivery,
simulateHit:simulateHit,
hitProbe:hitProbe,
velocityFromAngles:velocityFromAngles,
solveDelivery:solveDelivery,
keeperPosFor:keeperPosFor,
classifyLength:classifyLength,
classifyLine:classifyLine,
lineSpot:lineSpot,
biasedKey:biasedKey,
tiltFor:tiltFor,
formatCfg:formatCfg,
WIDE_YORKER_X:WIDE_YORKER_X,
makeSampler:makeSampler,
LINES:LINES,
LENGTHS:LENGTHS,
LINE_WEIGHTS:LINE_WEIGHTS,
LENGTH_WEIGHTS:LENGTH_WEIGHTS,
BOUNCER_HEIGHT:BOUNCER_HEIGHT,
TUNING:TUNING,
DT:DT,
warmup:warmup,
warmupIdle:warmupIdle,
warmState:function(){return{done:warm.done,of:TUNING.warmup,running:warm.on};},

trackBall:trackBall,
DRS_ZONE:DRS_ZONE,

applyRough:applyRough
};

TC.Conditions={
make:makeConditions,
at:conditionsAt,
describe:describeConditions,
deliveryOpts:conditionsOpts,
wear:wearFor,

onset:wearOnset,
venue:venueOf,


look:lookFor,
rough:roughAt,
roughBounce:roughBounce,
wearTurn:wearTurnK,
wearLine:wearLine,



ball:ballOf,ballAge:ballAge,ballBowl:ballBowl,ballLine:ballLine,ballSays:ballSays,ballFor:ballFor,family:familyOf,
ROUGH:RG,
SKY:COND.SKY,
CLIMATE:COND.CLIMATE,
TUNING:COND
};
})(typeof window!=='undefined'?window:globalThis);
