




























(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var RN={
HALF:1.5,LANES:2,H:3.2,BACK_Z:12.3,FRONT_Z: -9.8,ROOF_LEN:7.5,
MAT_HALF:1.4,MAT_Z0:12.25,MAT_Z1: -12.6,
R:0.036,
VEIL:0.2,
GRAV:9.81,GIVE:0.18,HOP:0.07,HOP_S:0.24,
REST:0.8,
OPEN_REST:1.0,
MAX_STEP:4
};
RN.EDGE=RN.HALF*(2*RN.LANES+1);


function wants(cfg){
if(!cfg||typeof cfg!=='object')return false;
if(cfg.realNets===true)return true;
if(cfg.realNets===false)return false;
if(cfg.full||cfg.career||cfg.resume)return false;
var md=cfg.modes&&typeof cfg.modes==='object'?cfg.modes:null,meta=cfg.meta&&typeof cfg.meta==='object'?cfg.meta:null;
if(md&&(md.advTry||md.swipeTry))return true;
if(cfg.mode!=='nets')return false;
if(meta&&meta.modes==='sixsmash')return false;
if(md&&md.pace&&md.pace.machine)return false;
return true;
}


function cross(px,py,pz,x,y,z,out){
var best=2,W=RN.HALF-RN.R,B=RN.BACK_Z-RN.R,T=RN.H-RN.R,f,cx,cy,cz,kind=null,nx=0,nz=0;

if(Math.abs(px)<W&&Math.abs(x)>=W){
var s=x>0?W: -W;
f=(s-px)/(x-px);
cy=py+(y-py)*f;cz=pz+(z-pz)*f;
if(f>=0&&f<best&&cz<=RN.BACK_Z&&cz>=RN.FRONT_Z&&cy<RN.H){best=f;kind='side';nx=x>0? -1:1;nz=0;}
}

if(pz<B&&z>=B){
f=(B-pz)/(z-pz);
cx=px+(x-px)*f;cy=py+(y-py)*f;
if(f>=0&&f<best&&Math.abs(cx)<RN.EDGE&&cy<RN.H){best=f;kind='back';nx=0;nz= -1;}
}

if(py<T&&y>=T){
f=(T-py)/(y-py);
cx=px+(x-px)*f;cz=pz+(z-pz)*f;
if(f>=0&&f<best&&Math.abs(cx)<RN.HALF&&cz<=RN.BACK_Z&&cz>=RN.BACK_Z-RN.ROOF_LEN){best=f;kind='roof';nx=0;nz=0;}
}
if(!kind)return null;
out=out||{};
out.kind=kind;out.f=best;out.nx=nx;out.nz=nz;
out.x=px+(x-px)*best;out.y=Math.max(RN.R,py+(y-py)*best);out.z=pz+(z-pz)*best;
if(kind==='side')out.x=x>0?W: -W;
else if(kind==='back')out.z=B;
else out.y=T;
return out;
}


function dropAt(hit,k,out){
out=out||{};
k=k>0?k:0;
var give=RN.GIVE*(1-Math.exp(-8*k))*(hit.kind==='roof'?0:1);
out.x=hit.x+hit.nx*give;
out.z=hit.z+hit.nz*give;
var h0=Math.max(0,hit.y-RN.R),kl=Math.sqrt(2*h0/RN.GRAV);
if(k<kl){out.y=hit.y-0.5*RN.GRAV*k*k;out.landed=false;out.since=0;return out;}
var u=(k-kl)/RN.HOP_S,hop=u<1?Math.min(RN.HOP,0.04+0.03*h0)*Math.sin(Math.PI*u):0;
out.y=RN.R+hop;
out.landed=true;
out.since=k-kl;
return out;
}



function partsGeometry(THREE,boxes,balls){
var pos=[],nor=[],col=[],c=new THREE.Color();
var F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],Q=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];
function push(x,y,z,n0,n1,n2){pos.push(x,y,z);nor.push(n0,n1,n2);col.push(c.r,c.g,c.b);}
for(var b=0;b<boxes.length;b++){
var B=boxes[b],hx=B[3]/2,hy=B[4]/2,hz=B[5]/2;
c.set(B[6]);
if(c.convertSRGBToLinear)c.convertSRGBToLinear();
for(var f=0;f<6;f++){
var n=F[f],u=n[0]!==0?[0,1,0]:[1,0,0],v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
for(var k=0;k<6;k++){
var s=Q[k][0],t=Q[k][1];
push(B[0]+(n[0]+u[0]*s+v[0]*t)*hx,B[1]+(n[1]+u[1]*s+v[1]*t)*hy,B[2]+(n[2]+u[2]*s+v[2]*t)*hz,n[0],n[1],n[2]);
}
}
}

var O=[[1,0,0],[0,1,0],[0,0,1],[-1,0,0],[0,-1,0],[0,0,-1]];
var OF=[[0,1,2],[1,3,2],[3,4,2],[4,0,2],[1,0,5],[3,1,5],[4,3,5],[0,4,5]];
for(var i=0;i<balls.length;i++){
var L=balls[i],r=RN.R*1.15;
c.set(L[3]);
if(c.convertSRGBToLinear)c.convertSRGBToLinear();
for(var j=0;j<OF.length;j++){
var a=O[OF[j][0]],bb=O[OF[j][1]],cc=O[OF[j][2]];
var nx=a[0]+bb[0]+cc[0],ny=a[1]+bb[1]+cc[1],nz=a[2]+bb[2]+cc[2],nl=Math.sqrt(nx*nx+ny*ny+nz*nz);
nx/=nl;ny/=nl;nz/=nl;
push(L[0]+a[0]*r,L[1]+a[1]*r,L[2]+a[2]*r,nx,ny,nz);
push(L[0]+bb[0]*r,L[1]+bb[1]*r,L[2]+bb[2]*r,nx,ny,nz);
push(L[0]+cc[0]*r,L[1]+cc[1]*r,L[2]+cc[2]*r,nx,ny,nz);
}
}
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
g.computeBoundingSphere();
return g;
}

function matTexture(THREE){
var W=128,H=1024,cv=document.createElement('canvas');
cv.width=W;cv.height=H;
var g=cv.getContext('2d');
var L=RN.MAT_Z0-RN.MAT_Z1,half=RN.MAT_HALF;
function py(z){return(RN.MAT_Z0-z)/L*H;}
function px(x){return(x+half)/(2*half)*W;}
g.fillStyle='#3B7A45';g.fillRect(0,0,W,H);

var seed=7;
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647;}
for(var i=0;i<2600;i++){
g.fillStyle=rnd()<0.5?'rgba(20,50,28,0.22)':'rgba(120,170,110,0.18)';
g.fillRect(rnd()*W,rnd()*H,1+rnd()*1.5,1+rnd()*2);
}
g.fillStyle='rgba(0,0,0,0.08)';
g.fillRect(px(-0.52),0,1,H);g.fillRect(px(0.52),0,1,H);

function wear(x,z,rx,rz,a){
var rxp=rx/(2*half)*W,rzp=rz/L*H;
g.save();g.translate(px(x),py(z));g.scale(1,rzp/rxp);
var gr=g.createRadialGradient(0,0,0,0,0,rxp);
gr.addColorStop(0,'rgba(196,204,160,'+a+')');gr.addColorStop(1,'rgba(196,204,160,0)');
g.fillStyle=gr;g.beginPath();g.arc(0,0,rxp,0,Math.PI*2);g.fill();g.restore();
}
wear(0.05,4.6,0.75,2.6,0.34);
wear(-0.25,9.35,0.45,0.45,0.3);
wear(0.35,-9.4,0.5,0.9,0.3);

g.fillStyle='rgba(10,30,16,0.45)';g.fillRect(0,0,2,H);g.fillRect(W-2,0,2,H);

g.fillStyle='rgba(244,244,236,0.94)';
var lw=Math.max(2,Math.round(0.05/L*H)),rc=1.32,cw=Math.max(2,Math.round(0.05/(2*half)*W));
[8.84,-8.84].forEach(function(z){g.fillRect(0,py(z)-lw/2,W,lw);});
[10.06,-10.06].forEach(function(z){g.fillRect(px(-rc),py(z)-lw/2,px(rc)-px(-rc),lw);});
[[8.84,11.28],[-8.84,-11.28]].forEach(function(zz){
var y0=Math.min(py(zz[0]),py(zz[1])),y1=Math.max(py(zz[0]),py(zz[1]));
g.fillRect(px(-rc)-cw/2,y0,cw,y1-y0);g.fillRect(px(rc)-cw/2,y0,cw,y1-y0);
});
var t=new THREE.CanvasTexture(cv);
t.encoding=THREE.sRGBEncoding;
t.anisotropy=4;
t.needsUpdate=true;
return t;
}
function matGeometry(THREE,centres){
var pos=[],nor=[],uv=[],idx=[],y=0.003;
for(var i=0;i<centres.length;i++){
var x0=centres[i]-RN.MAT_HALF,x1=centres[i]+RN.MAT_HALF,o=pos.length/3;
pos.push(x0,y,RN.MAT_Z0,x1,y,RN.MAT_Z0,x1,y,RN.MAT_Z1,x0,y,RN.MAT_Z1);
nor.push(0,1,0,0,1,0,0,1,0,0,1,0);
uv.push(0,1,1,1,1,0,0,0);
idx.push(o,o+1,o+2,o,o+2,o+3);
}
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
g.setIndex(idx);
g.computeBoundingSphere();
return g;
}

function build(scene){
var THREE=root.THREE,FX=TC.FX;
if(!THREE|| !scene|| !FX||typeof FX.netKit!=='function')return null;
var kit=FX.netKit(),X=RN.HALF,H=RN.H,B=RN.BACK_Z,F=RN.FRONT_Z,E=RN.EDGE,LEN=B-F,R0=B-RN.ROOF_LEN;
var grp=new THREE.Group();
grp.name='realNets';
var tex=kit.texture();
var full=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:THREE.DoubleSide,opacity:0.86});
var veil=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:THREE.DoubleSide,opacity:RN.VEIL});
function netMesh(name,panels){
var m=new THREE.Mesh(kit.geometry(panels),full);
m.name=name;m.renderOrder=2;
grp.add(m);
return m;
}
var walls=[],i,k;
for(i=0;i<=RN.LANES;i++)walls.push(X*(2*i+1));
var leftP=[],rightP=[];
walls.forEach(function(w){
leftP.push([[-w,0,B],[-w,0,F],[-w,H,F],[-w,H,B],LEN,H]);
rightP.push([[w,0,F],[w,0,B],[w,H,B],[w,H,F],LEN,H]);
});
var left=netMesh('realNets.left',leftP),right=netMesh('realNets.right',rightP);
var back=netMesh('realNets.back',[[[E,0,B],[-E,0,B],[-E,H,B],[E,H,B],2*E,H]]);
var roof=netMesh('realNets.roof',[[[-E,H,B],[-E,H,R0],[E,H,R0],[E,H,B],RN.ROOF_LEN,2*E]]);


var P=kit.dims.POLE,RL=kit.dims.RAIL,steel='#2C322D',boxes=[],balls=[];
walls.forEach(function(w){
[-w,w].forEach(function(x){
for(k=0;k<=5;k++)boxes.push([x,H/2,B-k*LEN/5,P,H,P,steel]);
boxes.push([x,H,B-LEN/2,RL,RL,LEN,steel]);
});
});
boxes.push([0,H,B,2*E,RL,RL,steel],[0,H,R0,2*E,RL,RL,steel],[0,0.04,B,2*E,0.08,0.05,steel]);
var stump='#E9E2CC',SH=0.711,SP=0.1143;
[-2,-1,1,2].forEach(function(lane){
var cx=lane*2*X;
[10.06,-10.06].forEach(function(z){for(k= -1;k<=1;k++)boxes.push([cx+k*SP,SH/2,z,0.038,SH,0.038,stump]);});
});
boxes.push([-2*X+0.85,0.15,B-0.45,0.85,0.3,0.32,'#22305A'],[4*X-0.8,0.14,B-0.5,0.8,0.28,0.3,'#5A2A22']);
var red='#8E1E1C',old='#B0574A',white='#E6E0D0';
[[-1.3,0.3],[-0.9,0.14],[1.1,0.22],[1.36,0.42],[0.55,0.12],[-2.7,0.2],[-3.7,0.3],[-2.2,0.5],[2.6,0.18],[3.4,0.35],
[4.1,0.12],[-5.5,0.25],[-6.6,0.15],[5.7,0.4],[6.9,0.2],[2.0,0.6]].forEach(function(b,n){
balls.push([b[0],RN.R,B-b[1],n%5===3?white:n%3===1?old:red]);
});
[[-4.2,5.6],[4.3,1.4],[-2.8,-7.5],[6.6,-2.0]].forEach(function(b){balls.push([b[0],RN.R,b[1],red]);});
var frame=new THREE.Mesh(partsGeometry(THREE,boxes,balls),new THREE.MeshLambertMaterial({vertexColors:true}));
frame.name='realNets.frame';
grp.add(frame);

var mtex=matTexture(THREE);
var mmat=new THREE.MeshLambertMaterial({map:mtex,polygonOffset:true,polygonOffsetFactor: -2,polygonOffsetUnits: -2});
var mats=new THREE.Mesh(matGeometry(THREE,[-4*X,-2*X,0,2*X,4*X]),mmat);
mats.name='realNets.mats';
mats.receiveShadow=true;
grp.add(mats);
grp.visible=false;
scene.add(grp);
var on=false;
return{
group:grp,
setOn:function(v){on= !!v;grp.visible=on;return on;},
isOn:function(){return on;},



view:function(cx,cy,cz){
if(!on)return;
var lm=cx< -X?veil:full,rm=cx>X?veil:full;
if(left.material!==lm)left.material=lm;
if(right.material!==rm)right.material=rm;
var bv=cz<B;
if(back.visible!==bv)back.visible=bv;
var tm=cy>H&&cz>R0-2?veil:full;
if(roof.material!==tm)roof.material=tm;
},
stats:function(){
return{on:on,meshes:grp.children.length,left:left.material===veil?'veil':'net',right:right.material===veil?'veil':'net',
back:back.visible?'net':'hidden',roof:roof.material===veil?'veil':'net'};
},
dispose:function(){
if(grp.parent)grp.parent.remove(grp);
grp.traverse(function(o){if(o.geometry)o.geometry.dispose();});
full.dispose();veil.dispose();tex.dispose();mmat.dispose();mtex.dispose();frame.material.dispose();
}
};
}

TC.RealNets={RN:RN,wants:wants,cross:cross,dropAt:dropAt,build:build};


if(TC.Nets&&typeof TC.Nets==='object'){
TC.Nets.enter=function(){return!!(TC.Game&&typeof TC.Game.realNets==='function'&&TC.Game.realNets(true));};
TC.Nets.leave=function(){return!!(TC.Game&&typeof TC.Game.realNets==='function'&& !TC.Game.realNets(false));};
}
if(typeof module!=='undefined'&&module.exports)module.exports=TC.RealNets;
})(typeof window!=='undefined'?window:this);
