








































(function(TC){
'use strict';
var THREE=window.THREE;
if(!THREE){if(window.console)console.error('[Characters] THREE missing');return;}
var U=TC.Util;
var DEG=Math.PI/180;


function clamp(v,a,b){return v<a?a:v>b?b:v;}
function lerp(a,b,t){return a+(b-a)*t;}



var _rgbCache=typeof Map==='function'?new Map():null,_rgbCol=new THREE.Color();
function hexToRgb(hex){
var c=_rgbCache?_rgbCache.get(hex):undefined;
if(c)return c;
_rgbCol.setRGB(1,1,1);
_rgbCol.set(hex);
c=[_rgbCol.r,_rgbCol.g,_rgbCol.b];
if(_rgbCache){
if(_rgbCache.size>=2048)_rgbCache.clear();
_rgbCache.set(hex,c);
}
return c;
}
function rgbToHex(r,g,b){
r=clamp(r,0,1);g=clamp(g,0,1);b=clamp(b,0,1);
var h=(r*255)<<16^(g*255)<<8^(b*255)<<0;
return'#'+('000000'+h.toString(16)).slice(-6);
}

function shade(hex,k){var c=hexToRgb(hex);return rgbToHex(c[0]*k,c[1]*k,c[2]*k);}

function mix(a,b,t){
var x=hexToRgb(a),y=hexToRgb(b);
return rgbToHex(lerp(x[0],y[0],t),lerp(x[1],y[1],t),lerp(x[2],y[2],t));
}
var _linCache={};

function lin(hex){
var c=_linCache[hex];
if(!c){c=new THREE.Color(hex);c.convertSRGBToLinear();_linCache[hex]=c;}
return c;
}
function makeRand(rng){
var r=typeof rng==='function'?rng:Math.random;
return{
f:function(){return r();},
range:function(a,b){return a+(b-a)*r();},
pick:function(arr){return arr[Math.floor(r()*arr.length)%arr.length];},
chance:function(p){return r()<p;},
weighted:function(pairs){
var tot=0,i;for(i=0;i<pairs.length;i++)tot+=pairs[i][1];
var x=r()*tot;
for(i=0;i<pairs.length;i++){x-=pairs[i][1];if(x<=0)return pairs[i][0];}
return pairs[pairs.length-1][0];
}
};
}

var _m4=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3();
var _s=new THREE.Vector3();

function trs(pos,rotDeg,scl,order){
var m=new THREE.Matrix4();
_e.set(rotDeg?rotDeg[0]*DEG:0,rotDeg?rotDeg[1]*DEG:0,rotDeg?rotDeg[2]*DEG:0,order||'XYZ');
_q.setFromEuler(_e);
_v.set(pos?pos[0]:0,pos?pos[1]:0,pos?pos[2]:0);
_s.set(scl?scl[0]:1,scl?scl[1]:1,scl?scl[2]:1);
return m.compose(_v,_q,_s);
}






function weldNormals(geo){
var pos=geo.attributes.position,nor=geo.attributes.normal,n=pos.count,i,j,k;



var QX=new Int32Array(n),QY=new Int32Array(n),QZ=new Int32Array(n);
var first=new Int32Array(n),last=new Int32Array(n),next=new Int32Array(n),size=1024;
while(size<n*2)size*=2;
var table=new Int32Array(size),mask=size-1;
for(i=0;i<size;i++)table[i]= -1;
for(i=0;i<n;i++){
var x=Math.round(pos.getX(i)*1e4),y=Math.round(pos.getY(i)*1e4),z=Math.round(pos.getZ(i)*1e4);
QX[i]=x;QY[i]=y;QZ[i]=z;next[i]= -1;first[i]= -1;
var hsh=(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))&mask;
for(;;){
var r=table[hsh];
if(r<0){table[hsh]=i;first[i]=i;last[i]=i;break;}
if(QX[r]===x&&QY[r]===y&&QZ[r]===z){next[last[r]]=i;last[r]=i;break;}
hsh=(hsh+1)&mask;
}
}
var src=new Float32Array(nor.array),COS=0.5;
for(k=0;k<n;k++){
if(first[k]!==k||next[k]<0)continue;
for(i=k;i>=0;i=next[i]){
var ii=i*3,sx=0,sy=0,sz=0;
for(j=k;j>=0;j=next[j]){
var jj=j*3;
if(src[ii]*src[jj]+src[ii+1]*src[jj+1]+src[ii+2]*src[jj+2]<COS)continue;
sx+=src[jj];sy+=src[jj+1];sz+=src[jj+2];
}
var l=Math.sqrt(sx*sx+sy*sy+sz*sz)||1;
nor.setXYZ(i,sx/l,sy/l,sz/l);
}
}
nor.needsUpdate=true;
return geo;
}





function Builder(){this.parts=[];}






Builder.prototype.add=function(geo,color,o){
o=o||{};
var m=o.m||((o.p||o.r||o.s)?trs(o.p,o.r,o.s,o.order):null);
if(m)geo.applyMatrix4(m);
if(o.pre)o.pre(geo);
var g=geo;
if(o.flat){
g=geo.index?geo.toNonIndexed():geo;
g.computeVertexNormals();
if(o.nrm)o.nrm(g);
}else{
if(!geo.attributes.normal)geo.computeVertexNormals();
if(o.weld)weldNormals(geo);
if(o.nrm)o.nrm(geo);
g=geo.index?geo.toNonIndexed():geo;
}
if(g!==geo)geo.dispose();
var n=g.attributes.position.count,col=new Float32Array(n*3),pos=g.attributes.position,c,i;
if(color===null&&g.attributes.color){
col.set(g.attributes.color.array);
}else if(typeof color==='function'&&o.faceColor){

for(i=0;i+2<n;i+=3){
c=lin(color((pos.getX(i)+pos.getX(i+1)+pos.getX(i+2))/3,(pos.getY(i)+pos.getY(i+1)+pos.getY(i+2))/3,
(pos.getZ(i)+pos.getZ(i+1)+pos.getZ(i+2))/3));
for(var k=0;k<3;k++){col[(i+k)*3]=c.r;col[(i+k)*3+1]=c.g;col[(i+k)*3+2]=c.b;}
}
}else if(typeof color==='function'){
for(i=0;i<n;i++){
c=lin(color(pos.getX(i),pos.getY(i),pos.getZ(i)));
col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;
}
}else{
c=lin(color);
for(i=0;i<n;i++){col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
}
this.parts.push({g:g,col:col});
return this;
};
Builder.prototype.build=function(){
var total=0,i;
for(i=0;i<this.parts.length;i++)total+=this.parts[i].g.attributes.position.count;
var P=new Float32Array(total*3),N=new Float32Array(total*3),C=new Float32Array(total*3),off=0;
for(i=0;i<this.parts.length;i++){
var p=this.parts[i],g=p.g;
P.set(g.attributes.position.array,off*3);
N.set(g.attributes.normal.array,off*3);
C.set(p.col,off*3);
off+=g.attributes.position.count;
g.dispose();
}
var out=new THREE.BufferGeometry();
out.setAttribute('position',new THREE.BufferAttribute(P,3));
out.setAttribute('normal',new THREE.BufferAttribute(N,3));
out.setAttribute('color',new THREE.BufferAttribute(C,3));
out.computeBoundingSphere();
this.parts=[];
return out;
};







var GEO_CACHE={},GEO_FREE=[],GEO_SPARE=72,TPL_MAX=160;
function cachedGeo(key,make){
var g=GEO_CACHE[key];
if(!g){
g=GEO_CACHE[key]=make();
g.userData.shared=true;g.userData.key=key;g.userData.refs=0;
GEO_FREE.push(key);
}
return g;
}
function retainGeo(g){if(g&&g.userData&&g.userData.key)g.userData.refs++;return g;}
function releaseGeo(g){
if(!g|| !g.userData|| !g.userData.key)return;
g.userData.refs=Math.max(0,g.userData.refs-1);
if(g.userData.refs===0)GEO_FREE.push(g.userData.key);
var guard=GEO_FREE.length;
while(GEO_FREE.length>GEO_SPARE&&guard-- >0){
var k=GEO_FREE.shift(),c=GEO_CACHE[k];
if(c&&c.userData.refs===0&&GEO_FREE.indexOf(k)<0){c.dispose();delete GEO_CACHE[k];}
}
}


function sphere(r,w,h){return new THREE.SphereGeometry(r,w||10,h||8);}
function cyl(rt,rb,h,seg,open){return new THREE.CylinderGeometry(rt,rb,h,seg||8,1,!!open);}
function box(w,h,d){return new THREE.BoxGeometry(w,h,d);}

function cylBetween(a,b,rA,rB,seg,open){
var dir=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),len=dir.length();
var g=cyl(rB,rA,len,seg||8,open);
var q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
var m=new THREE.Matrix4().compose(new THREE.Vector3((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),q,new THREE.Vector3(1,1,1));
g.applyMatrix4(m);
return g;
}





function latheZ(profile,seg,zFn){
var g=lathe(profile,seg,1),p=g.attributes.position;
for(var i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*zFn(p.getY(i)));
g.computeVertexNormals();
return g;
}
function lathe(profile,seg,zScale,phiStart,phiLen){
var pts=profile.map(function(p){return new THREE.Vector2(Math.max(p[0],0.0001),p[1]);});
var g=new THREE.LatheGeometry(pts,seg||10,phiStart||0,phiLen||Math.PI*2);
if(zScale&&zScale!==1)g.scale(1,1,zScale);
g.computeVertexNormals();
return g;
}







function latheC(profile,seg,zs,phase){
var zsFn=typeof zs==='function'?zs:null;
zs=zs||1;phase=phase||0;
var n=profile.length,pos=[],nor=[],col=[],idx=[],i,j,pn=[];
function same(p,q){return Math.abs(p[0]-q[0])<1e-7&&Math.abs(p[1]-q[1])<1e-7;}
for(i=0;i<n;i++){
var a=i-1,b=i+1;
while(a>=0&&same(profile[a],profile[i]))a--;
while(b<n&&same(profile[b],profile[i]))b++;
var p0=a>=0?profile[a]:profile[i],p1=b<n?profile[b]:profile[i];
var tr=p1[0]-p0[0],ty=p1[1]-p0[1],l=Math.sqrt(tr*tr+ty*ty)||1;
pn.push([ty/l,-tr/l]);
}
for(i=0;i<n;i++){
var r=Math.max(0,profile[i][0]),y=profile[i][1],c=lin(profile[i][2]),zk=zsFn?zsFn(y):zs;
for(j=0;j<=seg;j++){
var ph=phase+j/seg*Math.PI*2,sn=Math.sin(ph),cs=Math.cos(ph);
pos.push(r*sn,y,r*cs*zk);
_v.set(pn[i][0]*sn,pn[i][1],pn[i][0]*cs/zk).normalize();
nor.push(_v.x,_v.y,_v.z);
col.push(c.r,c.g,c.b);
}
}
for(i=0;i<n-1;i++){
if(same(profile[i],profile[i+1]))continue;
for(j=0;j<seg;j++){
var v00=i*(seg+1)+j,v01=v00+1,v10=v00+seg+1,v11=v10+1;
idx.push(v00,v01,v11,v00,v11,v10);
}
}
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
g.setIndex(idx);
return g;
}

function capRings(out,cy,r,a0,a1,k,colour){
for(var i=1;i<=k;i++){
var a=lerp(a0,a1,i/k)*DEG;
out.push([r*Math.sin(a),cy+r*Math.cos(a),colour]);
}
return out;
}





function capsuleProfile(rB,yB,colB,rT,yT,colT,mid,k,kB){
k=k||3;
var p=[[0,yB-rB,colB]];
capRings(p,yB,rB,180,90,kB||k,colB);
if(mid)for(var i=0;i<mid.length;i++)p.push(mid[i]);
p.push([rT,yT,colT]);
capRings(p,yT,rT,90,0,k,colT);
return p;
}

function capsuleBetween(A,B,rA,rB,seg,colour,k){
var dir=new THREE.Vector3(B[0]-A[0],B[1]-A[1],B[2]-A[2]),len=dir.length();
var g=latheC(capsuleProfile(rA,0,colour,rB,len,colour,null,k||2),seg||8);
var q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(A[0],A[1],A[2]),q,new THREE.Vector3(1,1,1)));
return g;
}



var HEAD_SHAPES={
round:{rx:0.125,ry:0.161,rz:0.133,cy:0.158,taper:0.25,square:0.06},
long:{rx:0.116,ry:0.176,rz:0.130,cy:0.168,taper:0.29,square:0.10},
square:{rx:0.131,ry:0.158,rz:0.135,cy:0.155,taper:0.14,square:0.46},


oval:{rx:0.120,ry:0.168,rz:0.131,cy:0.163,taper:0.28,square:0.08}
};
function headShape(name){
var s=HEAD_SHAPES[name]||HEAD_SHAPES.round;
return{rx:s.rx,ry:s.ry,rz:s.rz,cx:0,cy:s.cy,cz:0.0,taper:s.taper,square:s.square};
}

function headRadius(hs,dx,dy,dz){
var e=1/Math.sqrt(dx*dx/(hs.rx*hs.rx)+dy*dy/(hs.ry*hs.ry)+dz*dz/(hs.rz*hs.rz));
if(hs.square>0){
var m=Math.max(Math.abs(dx)/hs.rx,Math.abs(dy)/hs.ry,Math.abs(dz)/hs.rz);
e=lerp(e,1/m,hs.square*0.56);
}
if(dy<0)e*=1-hs.taper*Math.pow(-dy,1.62)*(1-0.52*Math.max(0,-dz));
/* Broadcast-grade facial planes: cheekbones, hollow, crisp jawline, chin & brow ridge */
var ax=Math.abs(dx);
if(dz>0.02&&dy>-0.06&&dy<0.28){
var cheekY=Math.exp(-((dy-0.08)*(dy-0.08))/0.018);
var cheekX=U.smoothstep(0.26,0.72,ax)*(1-U.smoothstep(0.84,0.99,ax));
e*=1+0.036*cheekY*cheekX*U.smoothstep(0.02,0.52,dz);
}
if(dy<-0.14&&dy>-0.62&&dz>-0.28){
var jawY=Math.exp(-((dy+0.36)*(dy+0.36))/0.024);
var jawX=U.smoothstep(0.32,0.78,ax);
var jawDef=0.044+0.028*(hs.square||0);
e*=1+jawDef*jawY*jawX*U.smoothstep(-0.28,0.42,dz);
}
if(dz>0.12&&dy>-0.28&&dy<0.04&&ax>0.38){
var holY=Math.exp(-((dy+0.12)*(dy+0.12))/0.012);
e*=1-0.026*holY*U.smoothstep(0.38,0.72,ax)*U.smoothstep(0.12,0.58,dz);
}
if(dz>0.42&&dy<-0.46&&ax<0.44){
var chinY=U.smoothstep(-0.46,-0.78,dy)*(1-U.smoothstep(0.78,0.98,-dy));
e*=1+0.042*chinY*(1-U.smoothstep(0.0,0.44,ax))*U.smoothstep(0.42,0.82,dz);
}
if(dz>0.2&&dy>-0.2&&dy<0.45)e*=1-0.038*Math.max(0,1-ax*3.3)*(dz-0.2);
if(dz>0.38&&dy>0.22&&dy<0.54){
var browY=Math.exp(-((dy-0.36)*(dy-0.36))/0.015);
e*=1+0.024*browY*U.smoothstep(0.38,0.78,dz)*(1-U.smoothstep(0.45,0.82,ax));
}
return e;
}

function headPoint(hs,dx,dy,dz,scale,out){
var r=headRadius(hs,dx,dy,dz)*(scale||1);
out=out||[0,0,0];
out[0]=hs.cx+dx*r;out[1]=hs.cy+dy*r;out[2]=hs.cz+dz*r;
return out;
}
function insideHead(hs,x,y,z){
var vx=x-hs.cx,vy=y-hs.cy,vz=z-hs.cz,l=Math.sqrt(vx*vx+vy*vy+vz*vz);
if(l<1e-6)return true;
return headRadius(hs,vx/l,vy/l,vz/l)>=l;
}

function surfaceZ(hs,x,y){
var lo=hs.cz-0.02,hi=hs.cz+hs.rz*1.6,i;
if(!insideHead(hs,x,y,lo))return hs.cz;
for(i=0;i<22;i++){var mid=(lo+hi)/2;if(insideHead(hs,x,y,mid))lo=mid;else hi=mid;}
return lo;
}

function halfWidth(hs,y){
var lo=0,hi=hs.rx*1.6,i;
if(!insideHead(hs,0,y,hs.cz))return 0.01;
for(i=0;i<20;i++){var mid=(lo+hi)/2;if(insideHead(hs,mid,y,hs.cz))lo=mid;else hi=mid;}
return lo;
}

function skullGeo(hs,scale,w,h,thetaStart,thetaLen,phiStart,phiLen){
var g=new THREE.SphereGeometry(1,w||24,h||18,
phiStart===undefined? -Math.PI/2:phiStart,phiLen===undefined?Math.PI*2:phiLen,
thetaStart||0,thetaLen===undefined?Math.PI:thetaLen);
var p=g.attributes.position,tmp=[0,0,0];
for(var i=0;i<p.count;i++){
var x=p.getX(i),y=p.getY(i),z=p.getZ(i),l=Math.sqrt(x*x+y*y+z*z)||1;
headPoint(hs,x/l,y/l,z/l,scale,tmp);
p.setXYZ(i,tmp[0],tmp[1],tmp[2]);
}
g.computeVertexNormals();
return g;
}




function facePatch(hs,cx,cy,rx,ry,lift,seg,bulge,colour,rings){
seg=seg||18;rings=rings||4;
var pos=[],col=[],idx=[],i,j;
function vert(r,a){
var x=cx+Math.cos(a)*rx*r,y=cy+Math.sin(a)*ry*r;
var hw=halfWidth(hs,y)*0.97;
x=clamp(x,-hw,hw);
var z=surfaceZ(hs,x,y)+lift+(bulge||0)*(1-r*r);
pos.push(x,y,z);
var c=lin(typeof colour==='function'?colour(r,a,x,y,z):colour);
col.push(c.r,c.g,c.b);
}
vert(0,0);
for(j=1;j<=rings;j++)for(i=0;i<seg;i++)vert(j/rings,i/seg*Math.PI*2);
for(i=0;i<seg;i++)idx.push(0,1+i,1+(i+1)%seg);
for(j=1;j<rings;j++){
var a0=1+(j-1)*seg,a1=1+j*seg;
for(i=0;i<seg;i++){
var i1=(i+1)%seg;
idx.push(a0+i,a1+i,a1+i1,a0+i,a1+i1,a0+i1);
}
}
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
g.setIndex(idx);
g.computeVertexNormals();
return g;
}






function headDecal(hs,th0,th1,ph0,ph1,nt,np,lift,colour){
var pos=[],col=[],idx=[],i,j,p=[0,0,0];
for(j=0;j<=nt;j++){
var th=lerp(th0,th1,j/nt)*DEG;
for(i=0;i<=np;i++){
var ph=lerp(ph0,ph1,i/np)*DEG;
var dx=Math.sin(th)*Math.sin(ph),dy=Math.cos(th),dz=Math.sin(th)*Math.cos(ph);
headPoint(hs,dx,dy,dz,1,p);
var x=p[0]+dx*lift,y=p[1]+dy*lift,z=p[2]+dz*lift;
pos.push(x,y,z);
var c=lin(colour(x,y,z));
col.push(c.r,c.g,c.b);
}
}
for(j=0;j<nt;j++){
for(i=0;i<np;i++){
var a0=j*(np+1)+i,a1=a0+np+1;
idx.push(a0,a0+1,a1,a0+1,a1+1,a1);
}
}
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
g.setIndex(idx);
g.computeVertexNormals();
return g;
}

function hash3(x,y,z){
var h=Math.sin(x*1271.3+y*3117.7+z*2269.1)*43758.5453;
return h-Math.floor(h);
}

function skinAt(skin,hs,y){
return shade(skin,0.87+0.13*U.smoothstep(-0.17,0.04,y-hs.cy));
}





function liftFaceNormals(geo){
var n=geo.attributes.normal;
for(var i=0;i<n.count;i++){
var x=n.getX(i),y=n.getY(i),z=n.getZ(i),w=0.55*U.smoothstep(0.05,0.6,z);
if(w<=0||y>=0.3)continue;
_v.set(x,lerp(y,0.3,w),z).normalize();
n.setXYZ(i,_v.x,_v.y,_v.z);
}
}

function softenNormals(k,fx,fy,fz){
return function(geo){
var n=geo.attributes.normal,f=new THREE.Vector3(fx,fy,fz).normalize();
for(var i=0;i<n.count;i++){
_v.set(n.getX(i),n.getY(i),n.getZ(i)).lerp(f,k).normalize();
n.setXYZ(i,_v.x,_v.y,_v.z);
}
};
}









function faceLayout(a){
var hs=headShape(a.headShape);
var es=clamp(a.eyes&&a.eyes.size!==undefined?a.eyes.size:1,0.8,1.25);
/* Realistic athletic eye scale & interpupillary spacing (replaces oversized cartoon eyes) */
var R=0.029*es*Math.sqrt(hs.rx/0.126);
var ex=R*1.78;
var ey=hs.cy+0.003;
var ez=surfaceZ(hs,ex-R*0.42,ey)-R*0.56;
var chinY=hs.cy-hs.ry*(1-hs.taper);
var mouthY=lerp(ey,chinY,0.66);
return{
hs:hs,R:R,ex:ex,ey:ey,ez:ez,chinY:chinY,
browY:ey+R*1.28+0.016,
noseY:lerp(ey,mouthY,0.52),
mouthY:mouthY
};
}


function surfaceSeg(hs,A,B,thick,depth,lift){
var za=surfaceZ(hs,A[0],A[1])+lift,zb=surfaceZ(hs,B[0],B[1])+lift;
var a=new THREE.Vector3(A[0],A[1],za),b=new THREE.Vector3(B[0],B[1],zb);
var xAxis=b.clone().sub(a),len=xAxis.length();
xAxis.normalize();
var mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,mz=surfaceZ(hs,mx,my)+lift;
var zAxis=new THREE.Vector3(mx/(hs.rx*hs.rx),0,(mz-hs.cz)/(hs.rz*hs.rz)).normalize();
zAxis.sub(xAxis.clone().multiplyScalar(zAxis.dot(xAxis))).normalize();
var yAxis=new THREE.Vector3().crossVectors(zAxis,xAxis);
var g=box(len+thick*0.35,thick,depth);
var m=new THREE.Matrix4().makeBasis(xAxis,yAxis,zAxis);
m.setPosition(mx,my,mz);
g.applyMatrix4(m);
return g;
}

var WHITE_EYE='#F7F5F0',PUPIL='#0B0A0A',LASH='#2B1B15',MOUTH='#3A1E19';





var LID_MAX=0.72,PUPIL_UNDER_LID=0.35,PUPIL_DOWN_MAX=40*DEG;

function pupilAngle(frac){return clamp(frac,0.1,0.5)*0.95;}

function pupilCeiling(c,frac){
return Math.max(-PUPIL_DOWN_MAX,Math.asin(clamp(1-2*c,-1,1))-PUPIL_UNDER_LID*pupilAngle(frac));
}






var RES={
high:{shell:1,skull:[30,22],eye:[26,13],band:[24,10],stub:[12,20],nose:[10,6],ear:[8,5],lid:[34,8],lash:[3,16],pupil:14,limb:12,hand:12,helmet:[30,9]},
far:{shell:0.6,skull:[12,9],eye:[8,4],band:null,stub:null,nose:[4,3],ear:[4,3],lid:[14,4],lash:[3,6],pupil:6,limb:6,hand:6,helmet:[14,4]},
low:{shell:0.8,skull:[24,18],eye:[20,10],band:[20,9],stub:[10,14],nose:[8,5],ear:[6,4],lid:[28,6],lash:[3,12],pupil:12,limb:10,hand:10,helmet:[24,7]},

tiny:{shell:0.45,skull:[8,6],eye:[6,3],band:null,stub:null,nose:[3,2],ear:[3,2],lid:[8,3],lash:[2,4],pupil:4,limb:4,hand:4,helmet:[9,3]}
};
function resFor(q){return RES[q==='low'||q==='far'||q==='tiny'?q:'high'];}

function farRes(res){return res===RES.far||res===RES.tiny;}

function resTag(res){return res===RES.high?'h':res===RES.low?'l':res===RES.tiny?'t':'f';}





function addEyeWhites(b,L,bloodshot,res){
var R=L.R,pink=mix(WHITE_EYE,'#E2625E',0.5+0.4*bloodshot);
[-1,1].forEach(function(s){

var cap=new THREE.SphereGeometry(R,res.eye[0],res.eye[1],0,Math.PI*2,0,Math.PI*0.78);
cap.rotateX(Math.PI/2);
b.add(cap,function(x,y,z){
var f=(z-L.ez)/R,t=clamp((0.9-f)/1.3,0,1);

if(bloodshot>0.02)return mix(WHITE_EYE,pink,clamp(bloodshot*(0.5+1.0*t*t),0,1));
return shade(WHITE_EYE,1-0.095*t*t);
},{p:[s*L.ex,L.ey,L.ez],pre:function(g){
var n=g.attributes.normal;
for(var i=0;i<n.count;i++){
_v.set(n.getX(i),n.getY(i),n.getZ(i)).lerp(_s.set(0,0.45,0.9),0.55).normalize();
n.setXYZ(i,_v.x,_v.y,_v.z);
}
}});
if(bloodshot>0.02&& !farRes(res))addVeins(b,L,s,bloodshot);
});
}






var VEINS=[

[4,78,32,5,5.2],[-26,76,36,-6,4.6],[30,74,34,7,4.4],[-52,72,44,4,3.6],
[178,76,34,-5,5.0],[204,74,40,6,4.4],[152,72,38,5,4.0],[62,70,44,-4,3.4]
];
function addVeins(b,L,s,bloodshot){
var R=L.R*1.004,pos=[],nor=[],steps=7,d2r=DEG;
function pt(polar,az,out){
var th=polar*d2r,ph=az*d2r,x=Math.sin(th)*Math.cos(ph)*s,y=Math.sin(th)*Math.sin(ph),z=Math.cos(th);
out[0]=x*R;out[1]=y*R;out[2]=z*R;
out[3]=x;out[4]=y;out[5]=z;
return out;
}
VEINS.forEach(function(v){
var prev0=null,prev1=null,i;
for(i=0;i<=steps;i++){
var t=i/steps,polar=lerp(v[1],v[2],t),az=v[0]+v[3]*Math.sin(t*Math.PI*1.4);
var w=v[4]*(1-t*0.85)*0.5*(0.6+0.8*bloodshot);
var a=pt(polar,az-w/Math.max(0.35,Math.sin(polar*d2r)),[]),c=pt(polar,az+w/Math.max(0.35,Math.sin(polar*d2r)),[]);
if(prev0){
[[prev0,prev1,a],[prev1,c,a]].forEach(function(tri){

var A=tri[0],B=tri[1],C=tri[2];
var ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2];
var dot=(uy*vz-uz*vy)*A[3]+(uz*vx-ux*vz)*A[4]+(ux*vy-uy*vx)*A[5];
if(dot<0){var tmp=B;B=C;C=tmp;}
[A,B,C].forEach(function(q){
pos.push(q[0],q[1],q[2]);
_v.set(q[3],q[4],q[5]).lerp(_s.set(0,0.45,0.9),0.55).normalize();
nor.push(_v.x,_v.y,_v.z);
});
});
}
prev0=a;prev1=c;
}
});
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
b.add(g,mix('#C9423E','#A32A2C',1-bloodshot),{p:[s*L.ex,L.ey,L.ez]});
}





function addEyeDecals(b,a,L,res){
var hs=L.hs,R=L.R,skin=a.skin,bags=clamp(a.eyes.bags||0,0,1);

var sock=mix(shade(skin,0.7),'#8A4A3A',0.3);
var bag=mix(shade(skin,0.58),'#6A3A34',0.4);

var X=L.ex+R*1.95,nx=res.band[0],ny=res.band[1],y0=L.ey-R*2.0,y1=L.ey+R*1.3;
var pos=[],col=[],idx=[],i,j;
for(j=0;j<=ny;j++){
var y=lerp(y0,y1,j/ny),hw=halfWidth(hs,y)*0.985;
for(i=0;i<=nx;i++){
var x=clamp(lerp(-X,X,i/nx),-hw,hw),z=surfaceZ(hs,x,y)+0.0012;
var wS=0,wB=0;
for(var s= -1;s<=1;s+=2){
var dx=(x-s*L.ex)/R,dy=(y-L.ey)/R,d=Math.sqrt(dx*dx+dy*dy*1.15)||1e-4;
var down=U.smoothstep(0.25,-0.75,dy/d);

wS=Math.max(wS,(1-U.smoothstep(0.98,1.36,d))*(0.12+0.46*down));

wB=Math.max(wB,bags*(1-U.smoothstep(1.0,1.95,d))*down*0.92);
}
var c=lin(mix(mix(skinAt(skin,hs,y),sock,clamp(wS,0,1)),bag,clamp(wB,0,1)));
pos.push(x,y,z);col.push(c.r,c.g,c.b);
}
}
for(j=0;j<ny;j++){
for(i=0;i<nx;i++){
var a0=j*(nx+1)+i,a1=a0+nx+1;
idx.push(a0,a0+1,a1,a0+1,a1+1,a1);
}
}
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
g.setIndex(idx);
g.computeVertexNormals();
b.add(g,null,{nrm:liftFaceNormals});
}






function addAgeLines(b,a,L){
var hs=L.hs,R=L.R,n=a.lines,c=shade(skinAt(a.skin,hs,L.ey),0.74),t=0.0025,d=0.0014,lift=0.0009;

var feet=n>=2?3:2,xin=halfWidth(hs,L.ey)*0.86;
for(var s= -1;s<=1;s+=2){
var x0=s*Math.min(L.ex+R*1.02,xin-0.004),y0=L.ey+R*0.04;
for(var i=0;i<feet;i++){
var ang=(i-(feet-1)/2)*0.5,len=R*(0.4+0.07*n);
var x1=x0+s*Math.cos(ang)*len;
if(Math.abs(x1)>xin)x1=s*xin;
b.add(surfaceSeg(hs,[x0,y0],[x1,y0+Math.sin(ang)*len],t,d,lift),c);
}
}
for(var j=0;j<n-1;j++){
var yl=L.browY+R*(1.05+j*0.62),w=halfWidth(hs,yl)*(0.5-j*0.07),NS=4,prev=null;
for(var q=0;q<=NS;q++){
var u=q/NS*2-1,pt=[u*w,yl+R*0.22*u*u];
if(prev)b.add(surfaceSeg(hs,prev,pt,t,d,lift),c);
prev=pt;
}
}
}




var TPL_CACHE={},TPL_COUNT=0;

function tplPut(key,t){
if(++TPL_COUNT>TPL_MAX){TPL_CACHE={};TPL_COUNT=1;}
TPL_CACHE[key]=t;
return t;
}
function pupilTemplate(R,pupilFrac,seg){
var key='pupil|'+R.toFixed(4)+'|'+pupilFrac.toFixed(3)+'|'+seg;
return TPL_CACHE[key]||tplPut(key,buildPupilTemplate(R,pupilFrac,seg));
}
function buildPupilTemplate(R,pupilFrac,seg){
var ang=pupilAngle(pupilFrac),pos=[],col=[],nor=[];
var limbal=lin('#120D0B'),iris=lin('#332117'),irisMid=lin('#5B3B25'),irisHi=lin('#865936'),black=lin(PUPIL),hi=lin('#FFFFFF'),hi2=lin('#D4E8FF');
function pt(u,v,a,lift){
var ax=u*a,ay=v*a,x=Math.sin(ax)*Math.cos(ay),y=Math.sin(ay),z=Math.cos(ax)*Math.cos(ay);
var r=R+lift;
return[x*r,y*r,z*r,x,y,z];
}


function disc(cu,cv,rad,lift,c,rings){
function P(rr,a){return pt(cu+Math.cos(a)*rad*rr,cv+Math.sin(a)*rad*rr,ang,lift);}
function tri(A,B,C){[A,B,C].forEach(function(q){pos.push(q[0],q[1],q[2]);nor.push(q[3],q[4],q[5]);col.push(c.r,c.g,c.b);});}
for(var i=0;i<seg;i++){
var a0=i/seg*Math.PI*2,a1=(i+1)/seg*Math.PI*2;
tri(P(0,0),P(1/rings,a0),P(1/rings,a1));
for(var r=1;r<rings;r++){
var r0=r/rings,r1=(r+1)/rings;
tri(P(r0,a0),P(r1,a0),P(r1,a1));
tri(P(r0,a0),P(r1,a1),P(r0,a1));
}
}
}
disc(0,0,1.10,R*0.0052,limbal,2);
disc(0,0,0.95,R*0.0068,iris,2);
disc(0,-0.04,0.78,R*0.0076,irisMid,2);
disc(0,-0.20,0.58,R*0.0084,irisHi,1);
disc(0,0,0.52,R*0.0098,black,2);
disc(-0.32,0.34,0.29,R*0.0175,hi,1);
disc(0.32,-0.30,0.14,R*0.0165,hi2,1);
return{pos:new Float32Array(pos),nor:new Float32Array(nor),col:new Float32Array(col),n:pos.length/3};
}





function lidTemplate(L,skin,bloodshot,tilt,res){
var key='lid|'+L.R.toFixed(4)+'|'+L.ex.toFixed(4)+'|'+L.ey.toFixed(4)+'|'+skin+'|'+bloodshot.toFixed(2)+'|'+tilt.toFixed(1)+'|'+res.lid.join('x');
if(TPL_CACHE[key])return TPL_CACHE[key];



var segs=res.lid[0],rows=res.lid[1];
var sag=Math.cos(Math.PI/segs)*Math.cos(Math.PI/2/rows/2);
var b=new Builder(),R=L.R,rr=R*Math.max(1.04,1.022/sag);
var skinLid=shade(skinAt(skin,L.hs,L.ey+R*0.5),0.97);
var edge=mix(mix(shade(skin,0.80),'#92493E',0.16),'#D0504C',bloodshot*0.75);
var crease=mix(shade(skin,0.74),'#7E3F31',0.22);
[-1,1].forEach(function(s){
var m=trs([s*L.ex,0,0],[0,0,-s*tilt]);





b.add(new THREE.SphereGeometry(rr,segs,rows,0,Math.PI*2,0,Math.PI/2),function(x,y,z){
var up=clamp(y/rr,0,1);
var c=mix(edge,skinLid,U.smoothstep(0.05,0.40,up));
return mix(c,crease,0.66*U.smoothstep(0.68,0.96,up));
},{m:m.clone(),nrm:softenNormals(0.78,s*0.1,0.12,1)});
var lash=new THREE.TorusGeometry(rr*1.007,R*0.058,res.lash[0],res.lash[1],Math.PI);
lash.rotateX(Math.PI/2);
b.add(lash,LASH,{m:m.clone()});
});
var g=b.build();
var t={pos:g.attributes.position.array,nor:g.attributes.normal.array,col:g.attributes.color.array,n:g.attributes.position.count};
g.dispose();
return tplPut(key,t);
}


var BROW_BASE={
thick:{t:0.0265,tilt:3,arch:0.0045},
thin:{t:0.013,tilt:0,arch:0.0055},
angry:{t:0.0245,tilt:15,arch:0.0022},
worried:{t:0.022,tilt: -12,arch:0.0032},

arched:{t:0.0112,tilt:1,arch:0.0085,d:0.009},



thin_arch:{t:0.0086,tilt:0,arch:0.011,d:0.008,pts:[[0,-0.002,1],[0.3,0.005,0.95],[0.6,0.011,0.85],[0.8,0.005,0.62],[1,-0.008,0.34]]},
soft_straight:{t:0.0125,tilt:0,arch:0.0025,d:0.009,pts:[[0,0,1.08],[0.5,0.0025,1],[1,-0.0035,0.7]]},
rounded:{t:0.0108,tilt:0,arch:0.0105,d:0.009,pts:[[0,-0.004,1],[0.22,0.005,1],[0.48,0.0105,0.95],[0.74,0.007,0.82],[1,-0.005,0.6]]},
high_arch:{t:0.0095,tilt:0,arch:0.016,d:0.008,pts:[[0,-0.003,1],[0.42,0.01,0.95],[0.62,0.016,0.85],[0.82,0.005,0.64],[1,-0.009,0.42]]},
feathered:{t:0.0118,tilt:0,arch:0.006,d:0.009,pts:[[0.12,0.001,1],[0.5,0.006,0.9],[0.8,0.0035,0.74],[1,-0.004,0.5]],feather:true},
short_soft:{t:0.0122,tilt:0,arch:0.004,d:0.009,pts:[[0.1,0,1],[0.45,0.004,1],[0.8,0.001,0.76]]},
tapered:{t:0.014,tilt:0,arch:0.006,d:0.009,pts:[[0,0,1.1],[0.4,0.005,0.9],[0.7,0.006,0.62],[1,-0.004,0.3]]}
};

function browFine(hex){
var c=hexToRgb(hex),l=c[0]*0.299+c[1]*0.587+c[2]*0.114;
return 1-0.16*clamp((l-0.15)/0.4,0,1);
}

var MOUTH_F='#6E2B2A';

var FEM_BROW={t:0.82,c:0.26};

function featuresGeo(a,L,expr,mouthLift,browMax){
browMax=browMax===undefined?Infinity:browMax;
var fem=a.g==='f',MC=fem?MOUTH_F:MOUTH;
var key='feat|'+a.headShape+'|'+L.R.toFixed(4)+'|'+a.brows+'|'+a.browColor+'|'+a.mouth+'|'+expr+'|'+mouthLift.toFixed(4)+'|'+(isFinite(browMax)?browMax.toFixed(4):'-')+(fem?'|f|'+a.skin:'');
return cachedGeo(key,function(){
var b=new Builder(),hs=L.hs,bb=BROW_BASE[a.brows]||BROW_BASE.thick,R=L.R;


var bc=fem?mix(a.browColor,a.skin,FEM_BROW.c):a.browColor,bt=fem?FEM_BROW.t:1;
var raise=0,tiltAdd=0;
if(expr==='shocked'){raise=0.017;tiltAdd= -9;}
else if(expr==='happy'){raise=0.003;}
else if(expr==='sad'){raise=0.003;tiltAdd= -18;}
[-1,1].forEach(function(s){
var tilt=(bb.tilt+tiltAdd)*DEG,r=raise;
if(expr==='smug'&&s>0){r+=0.01;tilt-=9*DEG;}

var xi=s*(L.ex-R*0.95),xm=s*(L.ex+R*0.3),xo=s*(L.ex+R*1.32);
var y0=Math.min(L.browY+r,browMax-bb.t*0.5-bb.arch-0.004);
if(bb.pts){
var T=bb.t*bt*browFine(a.browColor),tt=Math.tan(tilt),P=bb.pts.map(function(q){
return[lerp(xi,xo,q[0]),y0+q[1]+tt*lerp(-0.034,0.012,q[0]),q[2]];
});
for(var k=0;k+1<P.length;k++)b.add(surfaceSeg(hs,[P[k][0],P[k][1]],[P[k+1][0],P[k+1][1]],T*(P[k][2]+P[k+1][2])/2,bb.d,0.004),bc,{flat:true});
if(bb.feather){

var fc=mix(bc,a.skin,0.18);
for(var f=0;f<3;f++){
var fx=lerp(xi,xo,0.02+f*0.05),fy=y0+tt*lerp(-0.034,0.012,0.04)-0.002+f*0.0012;
b.add(surfaceSeg(hs,[fx,fy],[fx+s*0.0035,fy+0.0075],T*0.38,bb.d,0.0045),fc,{flat:true});
}
}
return;
}
var yi=y0-Math.tan(tilt)*0.02,ym=y0+bb.arch*0.85,yo=y0-0.005+Math.tan(tilt)*0.012;

var bd=bb.d||0.014,bl=bb.d?0.0036:0.0042;
b.add(surfaceSeg(hs,[xi,yi],[xm,ym],bb.t*bt*0.82,bd,bl),bc,{flat:true});
b.add(surfaceSeg(hs,[xm,ym],[xo,yo],bb.t*bt*0.7,bd,bl),bc,{flat:true});
});
var m=a.mouth;
if(expr==='happy')m='smirk_small';
else if(expr==='smug')m='smirk';
else if(expr==='sad')m='frown';
else if(expr==='shocked')m='o';
var y=L.mouthY,th=0.0052,lift=mouthLift,w=0.028;
if(m==='smirk'||m==='smirk_small'){
var up=m==='smirk'?0.0085:0.0048;
b.add(surfaceSeg(hs,[-w,y],[w*0.45,y+0.0008],th,0.010,lift),MC,{flat:true});
b.add(surfaceSeg(hs,[w*0.45,y+0.0008],[w*1.05,y+up],th*0.92,0.010,lift),MC,{flat:true});
}else if(m==='frown'){
b.add(surfaceSeg(hs,[-w*1.02,y-0.006],[-w*0.45,y],th*0.9,0.010,lift),MC,{flat:true});
b.add(surfaceSeg(hs,[-w*0.45,y],[w*0.45,y],th,0.010,lift),MC,{flat:true});
b.add(surfaceSeg(hs,[w*0.45,y],[w*1.02,y-0.006],th*0.9,0.010,lift),MC,{flat:true});
}else if(m==='o'){
b.add(surfaceSeg(hs,[-0.011,y-0.002],[0.011,y-0.002],0.015,0.010,lift),MC,{flat:true});
}else{
b.add(surfaceSeg(hs,[-w*0.98,y-0.0012],[-w*0.36,y+0.0006],th*0.92,0.010,lift),MC,{flat:true});
b.add(surfaceSeg(hs,[-w*0.36,y+0.0006],[w*0.36,y+0.0006],th*1.06,0.010,lift),MC,{flat:true});
b.add(surfaceSeg(hs,[w*0.36,y+0.0006],[w*0.98,y-0.0012],th*0.92,0.010,lift),MC,{flat:true});
}
return b.build();
});
}



function ctrl(points,phiDeg){
if(phiDeg<=points[0][0])return points[0][1];
for(var i=1;i<points.length;i++){
if(phiDeg<=points[i][0]){
var a=points[i-1],b=points[i];
return lerp(a[1],b[1],(phiDeg-a[0])/(b[0]-a[0]));
}
}
return points[points.length-1][1];
}
function edgeFn(points,signed){
return function(phiDeg){return ctrl(points,signed?phiDeg:Math.abs(phiDeg));};
}
function triAway(pos,a,b,c,from,away){
var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
if(nx*nx+ny*ny+nz*nz<1e-14)return;
var d=nx*((a[0]+b[0]+c[0])/3-from[0])+ny*((a[1]+b[1]+c[1])/3-from[1])+nz*((a[2]+b[2]+c[2])/3-from[2]);
if((d<0)===away)pos.push(a[0],a[1],a[2],c[0],c[1],c[2],b[0],b[1],b[2]);
else pos.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
}





function shellGeo(hs,o){
var k=o.k||1,ps=Math.max(8,Math.round((o.phiSeg||14)*k)),rows=Math.max(Math.min(2,o.rows||6),Math.round((o.rows||6)*k));
var th=o.thick===undefined?0.016:o.thick;
var start=o.start||0,flare=o.flare||0.12,startFn=o.startFn||null;
var outer=[],inner=[],i,j,maxEdge=0;
for(i=0;i<=36;i++)maxEdge=Math.max(maxEdge,Math.min(90,o.edge(-180+i*10)));
if(startFn){start=90;for(i=0;i<=36;i++)start=Math.min(start,startFn(-180+i*10));}


var minScale=1/(Math.cos(360/ps*DEG*0.5)*Math.cos((maxEdge-start)/rows*DEG*0.5))+0.006;
function vert(phiDeg,arcDeg,off){
var sc=Math.max(minScale,o.scaleFn?o.scaleFn(phiDeg,arcDeg):(o.scale||1.08));
/* Subtle sculpted hair contour undulation on outer shell for richer silhouette */
if(off===0&&sc>minScale+0.012){
var phR=phiDeg*DEG,crownW=U.smoothstep(4,28,arcDeg)*(1-U.smoothstep(68,94,arcDeg));
var strand=(Math.sin(phR*7)*0.0085+Math.cos(phR*13+arcDeg*0.08)*0.0045)*crownW;
var frontLift=Math.pow(Math.max(0,Math.cos(phR)),2)*U.smoothstep(8,42,arcDeg)*0.018;
sc=Math.max(minScale,sc+strand+frontLift);
}
var phi=phiDeg*DEG,th0=Math.min(arcDeg,90)*DEG;
var dx=Math.sin(th0)*Math.sin(phi),dy=Math.cos(th0),dz=Math.sin(th0)*Math.cos(phi);
var r=headRadius(hs,dx,dy,dz);
var k=sc-off/Math.max(r,0.05);
var x=hs.cx+dx*r*k,y=hs.cy+dy*r*k,z=hs.cz+dz*r*k;
if(arcDeg>90){
var drop=(arcDeg-90)*DEG,f=1+flare*drop*0.5;
y=hs.cy-drop*hs.ry*0.95;
x=hs.cx+(x-hs.cx)*f;z=hs.cz+(z-hs.cz)*f;
}
return[x,y,z];
}
for(j=0;j<=rows;j++){
outer.push([]);inner.push([]);
for(i=0;i<=ps;i++){
var phiDeg= -180+360*i/ps,s0=startFn?startFn(phiDeg):start,e=Math.max(o.edge(phiDeg),s0+0.5);
var arc=s0+(e-s0)*(j/rows);
outer[j].push(vert(phiDeg,arc,0));
inner[j].push(vert(phiDeg,arc,th));
}
}
var pos=[],C=[hs.cx,hs.cy-0.03,hs.cz];
for(j=0;j<rows;j++){
for(i=0;i<ps;i++){
triAway(pos,outer[j][i],outer[j+1][i],outer[j+1][i+1],C,true);
triAway(pos,outer[j][i],outer[j+1][i+1],outer[j][i+1],C,true);
triAway(pos,inner[j][i],inner[j+1][i],inner[j+1][i+1],C,false);
triAway(pos,inner[j][i],inner[j+1][i+1],inner[j][i+1],C,false);
}
}
for(i=0;i<ps;i++){
var ob=outer[rows],ib=inner[rows],below=[(ob[i][0]+ib[i][0])/2,ob[i][1]+1,(ob[i][2]+ib[i][2])/2];
triAway(pos,ob[i],ob[i+1],ib[i+1],below,true);
triAway(pos,ob[i],ib[i+1],ib[i],below,true);
if(start>0){
var ot=outer[0],it=inner[0],under=[ot[i][0],ot[i][1]-1,ot[i][2]];
triAway(pos,ot[i],ot[i+1],it[i+1],under,true);
triAway(pos,ot[i],it[i+1],it[i],under,true);
}
}
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
g.computeVertexNormals();
return g;
}

var HAIR_STYLES={
buzz:{pts:[[0,46],[28,50],[58,64],[78,86],[94,85],[108,91],[122,101],[180,107]],scale:1.032,thick:0.011,ps:20,rows:6},
bowl:{pts:[[0,57],[45,66],[90,96],[140,106],[180,110]],scale:1.1,thick:0.022,ps:14,rows:5},
sidepart:{pts:[[-180,107],[-112,99],[-72,84],[-30,56],[-12,48],[12,55],[40,63],[78,88],[118,101],[180,107]],signed:true,scale:1.068,thick:0.018,ps:18,rows:6},
curtains:{pts:[[0,37],[14,55],[36,80],[68,100],[110,109],[180,115]],scale:1.096,thick:0.022,ps:18,rows:6},


long:{pts:[[0,33],[14,42],[30,60],[62,84],[72,168],[90,178],[180,180]],scale:1.12,thick:0.024,ps:16,rows:8,flare:0.16},
bob:{pts:[[0,60],[26,63],[42,70],[60,128],[90,136],[180,132]],scale:1.11,thick:0.024,ps:16,rows:7,flare:0.2},
mullet:{pts:[[0,50],[40,62],[80,82],[112,84],[126,150],[180,172]],scale:1.085,thick:0.018,ps:18,rows:7,flare:0.1},
ponytail:{pts:[[0,48],[40,60],[80,86],[94,84],[110,92],[180,108]],scale:1.055,thick:0.012,ps:18,rows:5},
afro:{pts:[[0,60],[40,70],[90,106],[180,118]],scaleFn:function(p,arc){return 1.1+0.3*Math.sin(Math.min(arc,90)*DEG*1.1+0.25);},thick:0.03,ps:12,rows:5,flare:0.3},
mohawk:{pts:[[0,47],[30,52],[62,66],[80,88],[120,100],[180,106]],scale:1.02,thick:0.006,ps:18,rows:6,shaved:true},


undercut:{pts:[[0,45],[28,50],[60,64],[78,88],[120,101],[180,107]],scale:1.024,thick:0.007,ps:20,rows:6,shaved:0.60,short:true,outer:1.22},
curly:{pts:[[0,49],[34,55],[68,80],[98,96],[140,105],[180,109]],scale:1.08,thick:0.021,ps:16,rows:6,outer:1.15},
bun:{pts:[[0,46],[40,58],[80,86],[94,84],[110,90],[180,104]],scale:1.03,thick:0.01,ps:16,rows:5},
receding:{pts:[[0,40],[15,37],[30,23],[45,44],[62,74],[80,86],[94,84],[108,90],[120,100],[180,107]],scale:1.034,thick:0.011,ps:24,rows:5,short:true},
spiky:{pts:[[0,45],[28,50],[60,65],[78,88],[120,101],[180,107]],scale:1.044,thick:0.013,ps:20,rows:6,short:true,outer:1.13},
long_curly:{pts:[[0,36],[16,46],[32,64],[66,88],[78,158],[90,170],[180,174]],scale:1.12,thick:0.026,ps:16,rows:8,flare:0.24,outer:1.17},





high_pony:{pts:[[0,46],[40,58],[80,86],[94,84],[110,92],[180,108]],scale:1.055,thick:0.012,ps:18,rows:5},
plait:{pts:[[0,45],[40,58],[80,86],[94,84],[110,92],[180,110]],scale:1.055,thick:0.012,ps:18,rows:5},
top_bun:{pts:[[0,46],[40,58],[80,86],[94,84],[110,90],[180,104]],scale:1.035,thick:0.01,ps:16,rows:5},
pixie:{pts:[[-180,112],[-110,90],[-70,78],[-30,58],[0,50],[30,46],[70,70],[110,88],[180,112]],signed:true,scale:1.06,thick:0.014,ps:18,rows:5,short:true},









low_pony:{pts:[[0,44],[40,57],[80,86],[94,84],[110,92],[180,110]],scale:1.052,thick:0.012,ps:18,rows:5,part:true,hat:'pony'},
long_braid:{pts:[[-180,110],[-110,92],[-70,84],[-30,54],[0,46],[30,50],[70,84],[110,92],[180,110]],signed:true,scale:1.056,thick:0.012,ps:18,rows:5,hat:'plait'},
double_buns:{pts:[[0,46],[40,58],[80,86],[94,84],[110,90],[180,104]],scale:1.035,thick:0.01,ps:16,rows:5,part:true,hat:'bun'},
crown_braid:{pts:[[0,44],[40,57],[80,86],[94,84],[110,92],[180,108]],scale:1.052,thick:0.012,ps:18,rows:5},
box_braids:{pts:[[0,44],[40,56],[80,86],[94,84],[110,92],[180,108]],scale:1.05,thick:0.012,ps:18,rows:5,hat:'pony'},
cornrows:{pts:[[0,42],[40,55],[80,86],[94,84],[110,92],[180,108]],scale:1.047,thick:0.008,ps:18,rows:5,hat:'pony',outer:1.075},
afro_puff:{pts:[[0,44],[40,57],[80,86],[94,84],[110,90],[180,104]],scale:1.035,thick:0.01,ps:16,rows:5,hat:'bun'},
half_up:{pts:[[0,34],[14,43],[30,60],[62,84],[72,166],[90,176],[180,178]],scale:1.11,thick:0.024,ps:16,rows:8,flare:0.16},
waves:{pts:[[0,36],[16,46],[32,63],[64,86],[74,150],[90,160],[180,158]],scale:1.11,ps:18,rows:9,thick:0.024,flare:0.17,
scaleFn:function(p,arc){return 1.11+0.024*Math.sin((arc-62)*DEG*7)*U.smoothstep(62,92,arc)+0.008*Math.sin(p*DEG*6)*U.smoothstep(80,100,arc);}},
fringe_bob:{pts:[[0,62],[26,64],[42,70],[60,124],[90,130],[180,128]],scale:1.11,thick:0.024,ps:16,rows:7,flare:0.2},
sleek_bun:{pts:[[0,44],[40,57],[80,86],[94,84],[110,92],[180,110]],scale:1.048,thick:0.01,ps:18,rows:5,part:true,hat:'bun'},
curly_pony:{pts:[[0,46],[40,58],[80,86],[94,84],[110,92],[180,108]],scale:1.055,thick:0.012,ps:18,rows:5,hat:'pony',outer:1.1}
};





function shellPoint(hs,phiDeg,arcDeg,sc,flare,out){
var phi=phiDeg*DEG,th0=Math.min(arcDeg,90)*DEG;
var dx=Math.sin(th0)*Math.sin(phi),dy=Math.cos(th0),dz=Math.sin(th0)*Math.cos(phi);
var r=headRadius(hs,dx,dy,dz)*sc;
out=out||[0,0,0];
out[0]=hs.cx+dx*r;out[1]=hs.cy+dy*r;out[2]=hs.cz+dz*r;
if(arcDeg>90){
var drop=(arcDeg-90)*DEG,f=1+(flare||0.12)*drop*0.5;
out[1]=hs.cy-drop*hs.ry*0.95;
out[0]=hs.cx+(out[0]-hs.cx)*f;out[2]=hs.cz+(out[2]-hs.cz)*f;
}
return out;
}





function recededArc(e,phiDeg,rc){
var p=Math.abs(phiDeg);
if(p>=105)return e;
var temple=Math.exp(-(p-40)*(p-40)/420),front=Math.exp(-p*p/380);
return Math.min(e,Math.max(10,e-rc*(36*temple+20*front)*U.smoothstep(105,75,p)));
}

function hairScaleAt(a,phiDeg,arcDeg){
var st=HAIR_STYLES[a.hair];
if(!st)return 1;
var e=edgeFn(st.pts,st.signed)(phiDeg);
if(a.recede>0)e=recededArc(e,phiDeg,a.recede);
var w=U.smoothstep(e+6,e-6,arcDeg);
var sc=Math.max(st.outer||0,st.scaleFn?st.scaleFn(phiDeg,arcDeg):(st.scale||1.08));
return lerp(1,sc,w);
}
var _qUp=new THREE.Vector3(0,1,0),_qDir=new THREE.Vector3();

function alongMatrix(at,dir,spin){
_qDir.set(dir[0],dir[1],dir[2]).normalize();
var q=new THREE.Quaternion().setFromUnitVectors(_qUp,_qDir);
if(spin)q.multiply(new THREE.Quaternion().setFromAxisAngle(_qUp,spin));
return new THREE.Matrix4().compose(new THREE.Vector3(at[0],at[1],at[2]),q,new THREE.Vector3(1,1,1));
}




function addCurls(b,hs,st,hc,rows,skip){
var edge=edgeFn(st.pts,st.signed),p=[0,0,0];
rows.forEach(function(row,ri){
var arc=row[0],n=row[1];
for(var i=0;i<n;i++){
var h=hash3(ri*1.37+0.2,i*2.71+0.5,arc*0.13);
var phi= -180+(i+0.5*(ri%2)+(h-0.5)*0.35)*360/n,ar=arc+(h-0.5)*6;
if(ar>edge(phi)-3||(skip&&skip(phi,ar)))continue;
var sc=(st.scaleFn?st.scaleFn(phi,ar):st.scale)-0.012;
shellPoint(hs,phi,ar,sc,st.flare,p);
var r=row[2]*(0.85+0.3*h);
b.add(new THREE.IcosahedronGeometry(r,0),shade(hc,0.9+0.18*h),{p:p.slice(),r:[h*97,h*211,h*53],s:[1,0.88,1],flat:true});
}
});
}

function curlRows(rows,k){
if(k>=1)return rows;
return rows.map(function(r){return[r[0],Math.max(1,Math.round(r[1]*k)),r[2]/Math.sqrt(k)];});
}

function addSpikes(b,hs,hc,sc,skip){
var rows=[[4,1,0.058],[22,6,0.056],[40,9,0.05],[56,5,0.044]],p=[0,0,0];
rows.forEach(function(row,ri){
var arc=row[0],n=row[1];
for(var i=0;i<n;i++){
var phi=ri===3? -44+i*22: -180+(i+0.5*(ri%2))*360/n;
if(ri===2&&Math.abs(phi)>150)continue;
if(skip&&skip(phi,arc))continue;
var h=hash3(ri+0.3,i*1.9,arc*0.21),th=arc*DEG,ph=phi*DEG;
var dx=Math.sin(th)*Math.sin(ph),dy=Math.cos(th),dz=Math.sin(th)*Math.cos(ph);
shellPoint(hs,phi,arc,sc-0.01,0,p);
var len=row[2]*(0.85+0.3*h),g=new THREE.CylinderGeometry(0,0.019+0.004*h,len,4,1);
g.translate(0,len*0.42,0);
var lean=ri===3?[dx,dy+0.45,dz+0.35]:[dx,dy+0.5,dz-0.22];
b.add(g,shade(hc,0.94+0.12*h),{m:alongMatrix(p,lean,h*3),flat:true});
}
});
}

function addBun(b,hs,hc,arcDeg,big){
var p=shellPoint(hs,180,arcDeg,1.04,0),th=Math.min(arcDeg,100)*DEG,k=big||1;
var dir=[0,Math.cos(th)+0.25,-Math.sin(th)];
var l=Math.sqrt(dir[1]*dir[1]+dir[2]*dir[2]);
var c=[p[0],p[1]+dir[1]/l*0.034*k,p[2]+dir[2]/l*0.034*k];
b.add(new THREE.IcosahedronGeometry(1,1),shade(hc,1.04),{m:alongMatrix(c,dir,0.4).multiply(new THREE.Matrix4().makeScale(0.047*k,0.041*k,0.047*k)),flat:true});
var tie=new THREE.CylinderGeometry(0.026*k,0.028*k,0.012,8,1,true);
b.add(tie,shade(hc,0.4),{m:alongMatrix([p[0],p[1]+dir[1]/l*0.004,p[2]+dir[2]/l*0.004],dir),flat:true});
}




function hairRope(b,pts,rs,col,seg){
for(var i=0;i+1<pts.length;i++){
b.add(cylBetween(pts[i],pts[i+1],rs[i],rs[i+1],seg),col,{flat:true});
if(i>0)b.add(new THREE.IcosahedronGeometry(rs[i]*1.02,0),col,{p:pts[i],flat:true});
}
}

function addHighPony(b,hs,hc,far){
var arc=36,th=arc*DEG,p=shellPoint(hs,180,arc,1.055,0),d=[0,Math.cos(th),-Math.sin(th)];
var t0=[0,p[1]+d[1]*0.012,p[2]+d[2]*0.012];
b.add(cyl(0.021,0.021,0.014,8),shade(hc,0.5),{m:alongMatrix(t0,d),flat:true});
var top=hs.cy+hs.ry*1.06,back=hs.cz-hs.rz;
var pts=[[0,t0[1]+d[1]*0.006,t0[2]+d[2]*0.006],[0,top+0.012,back-0.02],[0,hs.cy+0.07,back-0.088],
[0,hs.cy+0.0,back-0.094],[0,hs.cy-0.085,back-0.078]];
hairRope(b,pts,[0.022,0.026,0.023,0.017,0.007],hc,far?5:7);
}

function addCrownBraid(b,hs,hc,far){
var n=far?7:13,p=[0,0,0],q=[0,0,0];
for(var i=0;i<n;i++){
var u= -1+2*(i+0.5)/n,phi=u*92,arc=33+47*Math.pow(Math.abs(u),1.5);
shellPoint(hs,phi,arc,1.05,0,p);
var u2=u+0.05,phi2=u2*92,arc2=33+47*Math.pow(Math.abs(u2),1.5);
shellPoint(hs,phi2,arc2,1.05,0,q);
b.add(new THREE.IcosahedronGeometry(1,0),shade(hc,i%2?0.82:1.12),
{m:alongMatrix(p,[q[0]-p[0],q[1]-p[1],q[2]-p[2]],(i%2?0.5: -0.5)).multiply(new THREE.Matrix4().makeScale(0.019,0.026,0.014)),flat:true});
}
}

function addBackPlait(b,hs,hc,underArc,far){
var s0=shellPoint(hs,180,underArc||100,1.04,0),y0=s0[1]-(underArc?0.012:0),z0=s0[2]-0.006;
var n=far?3:6,end=[0,y0-0.2,z0-0.07];
for(var i=0;i<n;i++){
var t=(i+0.5)/n,c=[0,y0+(end[1]-y0)*t,z0+(end[2]-z0)*t],r=0.028-0.01*t;
b.add(new THREE.IcosahedronGeometry(1,0),shade(hc,i%2?0.84:1.1),
{m:alongMatrix(c,[0,end[1]-y0,end[2]-z0],i%2?0.6: -0.6).multiply(new THREE.Matrix4().makeScale(r,0.03,r*0.8)),flat:true});
}
b.add(cyl(0.012,0.012,0.012,6),shade(hc,0.5),{p:[0,end[1]+0.008,end[2]+0.003],r:[-18,0,0],flat:true});
b.add(cylBetween([0,end[1],end[2]],[0,end[1]-0.035,end[2]-0.008],0.013,0.004,5),hc,{flat:true});
}


function addBunAt(b,hs,hc,phiDeg,arcDeg,k,sc,far){
var p=shellPoint(hs,phiDeg,arcDeg,sc||1.04,0),c0=[hs.cx,hs.cy,hs.cz];
var d=[p[0]-c0[0],p[1]-c0[1],p[2]-c0[2]],l=Math.sqrt(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]);
d=[d[0]/l,d[1]/l,d[2]/l];
var c=[p[0]+d[0]*0.03*k,p[1]+d[1]*0.03*k,p[2]+d[2]*0.03*k];
b.add(new THREE.IcosahedronGeometry(1,far?0:1),shade(hc,1.04),{m:alongMatrix(c,d,0.4).multiply(new THREE.Matrix4().makeScale(0.042*k,0.036*k,0.042*k)),flat:true});
b.add(cyl(0.023*k,0.025*k,0.01,far?5:8,true),shade(hc,0.4),{m:alongMatrix([p[0]+d[0]*0.003,p[1]+d[1]*0.003,p[2]+d[2]*0.003],d),flat:true});
}

function addParting(b,hs,a,sc,arc0,phi){
phi=phi||0;
var col=mix(a.skin,a.hairColor||'#3B2A1E',0.4),p=shellPoint(hs,phi,arc0,sc,0),q=shellPoint(hs,phi*0.7,14,sc,0),m=shellPoint(hs,phi*0.85,(arc0+14)/2,sc+0.002,0);
b.add(cylBetween(p,m,0.0021,0.0026,4),col,{flat:true});
b.add(cylBetween(m,q,0.0026,0.0018,4),col,{flat:true});
}

function braidAlong(b,pts,hc,r0,r1,n){
var L=0,seg=[],i;
for(i=0;i+1<pts.length;i++){var dx=pts[i+1][0]-pts[i][0],dy=pts[i+1][1]-pts[i][1],dz=pts[i+1][2]-pts[i][2];seg.push(Math.sqrt(dx*dx+dy*dy+dz*dz));L+=seg[i];}
for(var j=0;j<n;j++){
var t=(j+0.5)/n,s=t*L,k=0;
while(k<seg.length-1&&s>seg[k]){s-=seg[k];k++;}
var u=seg[k]>0?s/seg[k]:0,A=pts[k],B=pts[k+1];
var c=[lerp(A[0],B[0],u),lerp(A[1],B[1],u),lerp(A[2],B[2],u)],r=lerp(r0,r1,t),len=L/n*0.72;
b.add(new THREE.IcosahedronGeometry(1,0),shade(hc,j%2?0.84:1.1),
{m:alongMatrix(c,[B[0]-A[0],B[1]-A[1],B[2]-A[2]],j%2?0.6: -0.6).multiply(new THREE.Matrix4().makeScale(r,len,r*0.8)),flat:true});
}
}

function tailPts(y0,z0,len,back){return[[0,y0,z0],[0,y0-len*0.45,z0-back*0.7],[0,y0-len,z0-back]];}


function addRows(b,hs,st,hc,xs,arcEnd,r,sc,skip,far){
var edge=edgeFn(st.pts,st.signed),step=far?24:14;
xs.forEach(function(xk,li){
var prev=null,cz=Math.sqrt(1-xk*xk),pos=[],ang;
for(ang=0;ang<=236;ang+=step){
var dx=xk,dy=cz*Math.sin(ang*DEG),dz=cz*Math.cos(ang*DEG);
var phi=Math.atan2(dx,dz)/DEG,arc=Math.acos(clamp(dy,-1,1))/DEG;
if(ang<90&&arc>edge(phi)-4){prev=null;continue;}
if(ang>=90&&arc>arcEnd)break;
var p=shellPoint(hs,phi,arc,sc,0);
if(prev&& !(skip&&(skip(phi,arc)||skip(prev[3],prev[4]))))b.add(cylBetween(prev,p,r,r,far?3:4,true),shade(hc,li%2?1.08:0.94),{flat:true});
prev=[p[0],p[1],p[2],phi,arc];
}
});
}


var BUN_UNDER={helmet:128,cap:124,beanie:138,sunhat:84,umpire_hat:84,traffic_cone:96};

var PONY_UNDER={helmet:124,cap:101,beanie:108};


var HAIR2={low_pony:1,long_braid:1,double_buns:1,crown_braid:1,box_braids:1,cornrows:1,afro_puff:1,half_up:1,waves:1,
fringe_bob:1,sleek_bun:1,curly_pony:1};
function addHair2(b,a,hs,st,hc,hw,far,band,thin,kk){
var h=a.hair,hb=hw==='headband',edge=edgeFn(st.pts,st.signed),p,i,n;
if(st.part&& !hb)addParting(b,hs,a,st.scale,edge(0)-1);
if(h==='low_pony'||h==='sleek_bun'){
p=shellPoint(hs,180,110,1.04,0);
if(h==='sleek_bun')addBunAt(b,hs,hc,180,108,1,1.04,far);
else{
var y0=p[1],z0=p[2]-0.004;
b.add(cyl(0.02,0.02,0.014,far?5:7),shade(hc,0.5),{p:[0,y0,z0-0.004],r:[-22,0,0],flat:true});
hairRope(b,[[0,y0-0.004,z0-0.01],[0,y0-0.08,z0-0.045],[0,y0-0.165,z0-0.06]],[0.022,0.02,0.008],hc,far?5:7);
}
}else if(h==='long_braid'){

if(!hb)addParting(b,hs,a,st.scale-0.003,edge(18)-3,18);
p=shellPoint(hs,180,100,1.04,0);
var bp=tailPts(p[1],p[2]-0.008,0.2,0.075);
braidAlong(b,bp,hc,0.025,0.013,far?4:8);
var e=bp[2];
b.add(cyl(0.011,0.011,0.01,6),shade(hc,0.5),{p:[0,e[1]+0.004,e[2]+0.001],r:[-18,0,0],flat:true});
b.add(cylBetween([0,e[1],e[2]],[0,e[1]-0.03,e[2]-0.006],0.012,0.004,5),hc,{flat:true});
}else if(h==='double_buns'){
addBunAt(b,hs,hc,-58,hb?22:32,0.95,1.035,far);
addBunAt(b,hs,hc,58,hb?22:32,0.95,1.035,far);
}else if(h==='crown_braid'){
if(hb)return;
n=far?12:26;
var ring=function(ph){var c=Math.abs(Math.cos(ph*DEG*0.5));return 66-30*Math.pow(c,3);};
var q=[0,0,0];
p=[0,0,0];
for(i=0;i<n;i++){
var ph= -180+360*(i+0.5)/n,ph2=ph+4;
shellPoint(hs,ph,ring(ph),st.scale+0.012,0,p);
shellPoint(hs,ph2,ring(ph2),st.scale+0.012,0,q);
b.add(new THREE.IcosahedronGeometry(1,0),shade(hc,i%2?0.82:1.12),
{m:alongMatrix(p,[q[0]-p[0],q[1]-p[1],q[2]-p[2]],i%2?0.5: -0.5).multiply(new THREE.Matrix4().makeScale(0.017,360/n*0.0016+0.01,0.012)),flat:true});
}
}else if(h==='box_braids'){
addRows(b,hs,st,hc,far?[-0.5,0,0.5]:[-0.66,-0.44,-0.22,0,0.22,0.44,0.66],30,0.0085,st.scale,band,far);

var arc=hb?96:44,th=arc*DEG,t=shellPoint(hs,180,arc,1.05,0),d=[0,Math.cos(th),-Math.sin(th)];
var t0=[0,t[1]+d[1]*0.01,t[2]+d[2]*0.01],back=hs.cz-hs.rz;
b.add(cyl(0.026,0.026,0.014,far?5:8),shade(hc,0.45),{m:alongMatrix(t0,d),flat:true});
(far?[0]:[-0.015,0.015,-0.005,0.005]).forEach(function(x,j){
var dl=(j%3)*0.012,zf=j>1? -0.01:0;
hairRope(b,[[x*0.4,t0[1],t0[2]-0.004],[x,t0[1]+0.004,back-0.05+zf],[x*1.3,hs.cy-0.01,back-0.085+zf],
[x*1.5,hs.cy-0.09+dl,back-0.075+zf]],far?[0.026,0.026,0.02,0.01]:[0.012,0.013,0.012,0.006],hc,far?4:5);
});
}else if(h==='cornrows'){
addRows(b,hs,st,hc,far?[-0.6,-0.2,0.2,0.6]:[-0.72,-0.48,-0.24,0,0.24,0.48,0.72],106,0.0078,st.scale+0.002,band,far);
p=shellPoint(hs,180,106,1.035,0);
(far?[0]:[-0.015,0,0.015]).forEach(function(x){
braidAlong(b,[[x,p[1],p[2]-0.006],[x*1.2,p[1]-0.075,p[2]-0.04],[x*1.4,p[1]-0.16,p[2]-0.055]],hc,far?0.018:0.012,far?0.012:0.007,far?3:4);
});
}else if(h==='afro_puff'){

p=shellPoint(hs,180,hb?18:26,1.035,0);
var dir=[p[0]-hs.cx,p[1]-hs.cy,p[2]-hs.cz],dl2=Math.sqrt(dir[0]*dir[0]+dir[1]*dir[1]+dir[2]*dir[2]);
dir=[dir[0]/dl2,dir[1]/dl2,dir[2]/dl2];
var pc=[p[0]+dir[0]*0.05,p[1]+dir[1]*0.05,p[2]+dir[2]*0.05];
b.add(new THREE.IcosahedronGeometry(1,far?0:1),hc,{m:alongMatrix(pc,dir,0.3).multiply(new THREE.Matrix4().makeScale(0.068,0.056,0.068)),flat:true});
b.add(cyl(0.03,0.032,0.01,far?5:8,true),shade(hc,0.4),{m:alongMatrix([p[0]+dir[0]*0.004,p[1]+dir[1]*0.004,p[2]+dir[2]*0.004],dir),flat:true});
if(!far){
n=Math.round(14*thin);
for(i=0;i<n;i++){
var u=hash3(i*1.7,0.3,2.1),v=hash3(0.7,i*2.3,1.1),az=u*Math.PI*2,el=0.15+v*1.25;
var lx=Math.sin(el)*Math.cos(az),lz=Math.sin(el)*Math.sin(az),ly=Math.cos(el);
var wq=alongMatrix([0,0,0],dir,0.3),vv=new THREE.Vector3(lx*0.066,ly*0.054,lz*0.066).applyMatrix4(wq);
b.add(new THREE.IcosahedronGeometry(0.021*(0.85+0.3*u)/Math.sqrt(thin),0),shade(hc,0.9+0.18*v),{p:[pc[0]+vv.x,pc[1]+vv.y,pc[2]+vv.z],r:[u*97,v*211,u*53],flat:true});
}
}
}else if(h==='half_up'){
addBunAt(b,hs,hc,180,hb?26:44,0.7,1.1,far);
}else if(h==='fringe_bob'){
if(hb)return;

b.add(shellGeo(hs,{k:kk,start:22,edge:function(ph){return 22.5+44*U.smoothstep(64,42,Math.abs(ph));},
scaleFn:function(ph){return 1.105+0.05*U.smoothstep(60,36,Math.abs(ph));},thick:0.03,phiSeg:18,rows:3}),shade(hc,1.04),{flat:true});
}else if(h==='curly_pony'){
if(!far){

n=Math.round(9*thin);
for(i=0;i<n;i++){
var cp= -76+152*(i+0.5)/n,ca=edge(cp)-5,hh=hash3(i*1.3,4.1,0.7);
if(band&&band(cp,ca))continue;
b.add(new THREE.IcosahedronGeometry(0.016/Math.sqrt(thin),0),shade(hc,0.92+0.16*hh),{p:shellPoint(hs,cp,ca,st.scale-0.004,0),r:[hh*90,hh*200,hh*40],flat:true});
}
}
p=shellPoint(hs,180,hb?84:60,1.05,0);
b.add(cyl(0.02,0.02,0.012,far?5:7),shade(hc,0.45),{p:[0,p[1],p[2]-0.006],r:[-50,0,0],flat:true});
var tp2=tailPts(p[1]-0.004,p[2]-0.016,0.15,0.085);
n=far?3:8;
for(i=0;i<n;i++){
var tt=i/(n-1),seg=tt<0.45?0:1,uu=seg?(tt-0.45)/0.55:tt/0.45,A=tp2[seg],B=tp2[seg+1],hv=hash3(i*2.9,1.3,0.2);
var cc=[lerp(A[0],B[0],uu)+(hv-0.5)*0.02,lerp(A[1],B[1],uu),lerp(A[2],B[2],uu)-(hv-0.5)*0.01];
b.add(new THREE.IcosahedronGeometry((0.03-0.014*tt)*(far?1.15:1),0),shade(hc,0.9+0.2*hv),{p:cc,r:[hv*90,hv*150,hv*30],flat:true});
}
}
}

function addHair2Hat(b,a,hs,st,hc,hw,far){
if(st.hat==='bun'){if(hw!=='helmet')addBun(b,hs,hc,BUN_UNDER[hw]||100);return;}
if(st.hat==='plait'){addBackPlait(b,hs,hc,PONY_UNDER[hw]||0,far);return;}
var zb=hs.cz-hs.rz*1.03,yb=hs.cy;
if(PONY_UNDER[hw]){var pu=shellPoint(hs,180,PONY_UNDER[hw],1.04,0);zb=pu[2];yb=pu[1]-0.012;}
if(a.hair==='box_braids'||a.hair==='cornrows'){
(far?[0]:[-0.014,0,0.014]).forEach(function(x){
braidAlong(b,[[x,yb+0.006,zb-0.01],[x*1.2,yb-0.09,zb-0.045],[x*1.4,yb-0.19,zb-0.068]],hc,far?0.02:0.012,far?0.012:0.007,far?3:6);
});
}else b.add(cylBetween([0,yb+0.01,zb-0.01],[0,yb-0.2,zb-0.07],0.032,0.014,6),hc,{flat:true});
b.add(cyl(0.02,0.02,0.018,6),shade(hc,0.5),{p:[0,yb,zb-0.013],r:[-18,0,0],flat:true});
}


function addHair(b,a,L,hatOn,res,hw){
var st=HAIR_STYLES[a.hair],hs=L.hs,hc=a.hairColor||'#3B2A1E';
if(!st)return;
var col=st.shaved?mix(a.skin,hc,st.shaved===true?0.45:st.shaved):hc;
var e0=edgeFn(st.pts,st.signed),rc=a.recede||0;
var o={edge:rc>0?function(phi){return recededArc(e0(phi),phi,rc);}:e0,scale:st.scale,scaleFn:st.scaleFn,thick:st.thick,
phiSeg:st.ps,rows:st.rows,flare:st.flare};


var tp=a.temples||0,colOf=col;
if(tp>0){
var gcol=mix(col,AGE_GREY,0.75),tints=[col,mix(col,gcol,0.25),mix(col,gcol,0.5),mix(col,gcol,0.75),gcol];
colOf=function(x,y,z){
var side=U.smoothstep(0.42,0.8,Math.abs(x-hs.cx)/hs.rx),low=U.smoothstep(hs.cy+hs.ry*0.75,hs.cy+hs.ry*0.2,y);
var front=U.smoothstep(hs.cz-hs.rz*0.5,hs.cz+hs.rz*0.05,z);
return tints[Math.round(clamp(side*low*front*tp*1.6,0,1)*4)];
};
}else{
var hShades=[shade(col,0.86),shade(col,0.94),col,shade(col,1.06),shade(col,1.12)];
colOf=function(x,y,z){
var crown=U.smoothstep(hs.cy-hs.ry*0.18,hs.cy+hs.ry*0.92,y);
var sheen=0.14*U.smoothstep(0.1,0.8,z/(hs.rz||0.13))*crown;
return hShades[Math.round(clamp(crown*0.86+sheen,0,1)*4)];
};
}
var far=farRes(res);

var band=hw==='headband'?function(phi,arc){return arc>HEADBAND.top-12&&arc<HEADBAND.bot+10;}:null;
if(hatOn){
if(a.hair==='mohawk'||a.hair==='buzz'||st.short)return;
o.start=78;o.scaleFn=null;o.scale=Math.min(st.scale,1.03);o.rows=Math.max(3,st.rows-2);
}
o.k=res.shell;
b.add(shellGeo(hs,o),colOf,colOf===col?{weld:true}:{weld:true,faceColor:true});
var thin=res===RES.low?0.7:1;
if(hatOn){

if((a.hair==='bun'||a.hair==='top_bun')&&hw!=='helmet')addBun(b,hs,hc,BUN_UNDER[hw]||100);
}else if(a.hair==='undercut'){

b.add(shellGeo(hs,{k:res.shell,edge:edgeFn([[0,47],[30,49],[60,54],[100,62],[150,66],[180,68]]),thick:0.034,phiSeg:14,rows:4,
scaleFn:function(p,arc){return 1.09+0.1*Math.pow(Math.max(0,Math.cos(p*DEG)),2)*U.smoothstep(12,46,arc);}}),shade(hc,1.06),{weld:true});
}else if(a.hair==='curly'&& !far){
addCurls(b,hs,st,hc,curlRows([[6,3,0.026],[22,7,0.026],[40,10,0.025],[58,12,0.024],[76,12,0.023],[94,10,0.022]],thin),band);
}else if(a.hair==='long_curly'&& !far){
addCurls(b,hs,st,hc,curlRows([[8,3,0.033],[28,8,0.033],[50,10,0.033],[72,11,0.032],[96,11,0.032],[122,10,0.032],[148,9,0.031]],thin),
function(phi,arc){return(band&&band(phi,arc))||(Math.abs(phi)<62&&arc>84);});
}else if(a.hair==='spiky'&& !far){
addSpikes(b,hs,hc,st.scale,band);
}else if(a.hair==='bun'){
addBun(b,hs,hc,hw==='headband'?22:36);
}else if(a.hair==='top_bun'){
addBun(b,hs,hc,10,1.3);
}else if(a.hair==='high_pony'){
addHighPony(b,hs,hc,far);
}else if(a.hair==='plait'){
if(hw!=='headband')addCrownBraid(b,hs,hc,far);
}else if(a.hair==='pixie'){

var fy=hs.cy+hs.ry*(hw==='headband'?0.9:0.74),fz=hw==='headband'?0.03:surfaceZ(hs,-0.02,fy)-0.012;
b.add(sphere(1,8,6),shade(hc,1.06),{p:[-0.022,fy,fz],r:[-38,0,-16],s:[0.088,0.022,0.052],weld:true});
}else if(HAIR2[a.hair]){
addHair2(b,a,hs,st,hc,hw,far,band,thin,res.shell);
}
if(hatOn&&st.hat)addHair2Hat(b,a,hs,st,hc,hw,far);
if(a.hair==='sidepart'&& !hatOn){
b.add(sphere(1,8,6),shade(hc,1.06),{p:[0.03,hs.cy+hs.ry*0.9,hw==='headband'?0.025:0.07],r:[-32,0,-12],s:[0.075,0.022,0.055],weld:true});
}
if(a.hair==='mohawk'&& !hatOn){
b.add(sphere(1,8,6),hc,{p:[0,hs.cy+hs.ry*0.96,-0.005],r:[-8,0,0],s:[0.024,0.06,hw==='headband'?0.1:0.15],weld:true});
}
if(a.hair==='plait')addBackPlait(b,hs,hc,hatOn?PONY_UNDER[hw]:0,far);
if(a.hair==='ponytail'||(a.hair==='high_pony'&&hatOn)){
var zb=hs.cz-hs.rz*1.03,yb=hs.cy;
if(hatOn&&PONY_UNDER[hw]){
var pu=shellPoint(hs,180,PONY_UNDER[hw],1.04,0);
zb=pu[2];yb=pu[1]-0.012;
}
b.add(cylBetween([0,yb+0.01,zb-0.01],[0,yb-0.2,zb-0.07],0.034,0.016,8),hc,{weld:true});
b.add(cyl(0.02,0.02,0.018,8),shade(hc,0.55),{p:[0,yb+0.0,zb-0.013],r:[-18,0,0],weld:true});
}
if(a.hair==='afro'&&hatOn&&hw!=='helmet'){

var rim=HAT_EDGE[hw]?edgeFn(HAT_EDGE[hw]):null;
b.add(shellGeo(hs,{k:res.shell,edge:edgeFn([[0,70],[60,96],[180,118]]),start:70,thick:0.03,phiSeg:12,rows:4,
scaleFn:function(phiDeg,arc){var e=rim?rim(phiDeg):60;return 1.05+0.11*U.smoothstep(e+1,e+12,arc);}}),hc,{weld:true});
}
}


function peakGeo(r,wScale,t){
var g=new THREE.CylinderGeometry(r,r,t,12,1,false,-Math.PI/2,Math.PI);
g.scale(wScale,1,1);
return g;
}





var HAT_FRONT={cap:51,beanie:50,sunhat:57,helmet:54};

var HEADBAND={top:40,bot:55,back:8};

var HAT_EDGE={
cap:[[0,HAT_FRONT.cap],[60,HAT_FRONT.cap+15],[120,90],[180,94]],
beanie:[[0,HAT_FRONT.beanie+2],[60,HAT_FRONT.beanie+21],[120,98],[180,102]],
sunhat:[[0,HAT_FRONT.sunhat],[180,HAT_FRONT.sunhat+12]],
traffic_cone:[[0,34],[180,34]]
};

function shellFrontY(hs,arcDeg,scale){
var dy=Math.cos(arcDeg*DEG),dz=Math.sin(arcDeg*DEG);
return hs.cy+dy*headRadius(hs,0,dy,dz)*scale;
}

function hatBrimY(hs,hw){
if(hw==='cap')return shellFrontY(hs,HAT_FRONT.cap,1.12)-0.004;
if(hw==='beanie')return shellFrontY(hs,HAT_FRONT.beanie+2,1.155);
if(hw==='sunhat')return shellFrontY(hs,HAT_FRONT.sunhat,1.13)+0.003;
if(hw==='umpire_hat')return hs.cy+0.092;
if(hw==='helmet')return shellFrontY(hs,HAT_FRONT.helmet,1.14)-0.006;
if(hw==='traffic_cone')return coneBaseY(hs)-0.012;
if(hw==='headband')return shellFrontY(hs,HEADBAND.bot,1.02)-0.003;
return Infinity;
}

function coneBaseY(hs){return hs.cy+hs.ry*0.56;}

var HELMET_PATTERNS=['plain','stripe','check','flames'];




function helmetPatternFn(hs,pattern,base,acc){
var flameCols=['#C81E14','#F0561A','#FF9A1F','#FFD23A'];
return function(x,y,z){
var dx=x-hs.cx,dy=y-hs.cy,dz=z-hs.cz,l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;
var phi=Math.atan2(dx,dz)/DEG,arc=Math.acos(clamp(dy/l,-1,1))/DEG;
if(pattern==='stripe'){
var ax=Math.abs(dx);
if(ax<0.021&&dy> -0.02)return acc;
if(ax>0.034&&ax<0.044&&dy>0.0)return shade(acc,0.9);
return base;
}
if(pattern==='check'){
var ci=Math.floor((phi+180)/30),cj=Math.floor(arc/16);
return((ci+cj)&1)?acc:base;
}
if(pattern==='flames'){

var ap=Math.abs(phi);
if(ap>150)return base;
var t=(ap/30)%1,tongue=Math.pow(1-Math.abs(2*t-1),1.4);
var bottom=ap<40?50:ap<110?lerp(50,92,(ap-40)/70):92;
var top=bottom-(14+30*tongue)*(1-ap/190);
if(arc<top)return base;
var k=clamp((arc-top)/Math.max(4,bottom-top+14),0,1);
return flameCols[Math.min(3,Math.floor(k*4))];
}
return base;
};
}

function addHeadwear(b,a,L,hw,hatCol,extra,res){
var hs=L.hs,front,f0;
if(hw==='headband'){


var hb=HEADBAND,mid=(hb.top+hb.bot)/2;
var tilt=function(p){return hb.back*(1-Math.cos(p*DEG))/2;};
var bScale=function(p,arc){return hairScaleAt(a,p,arc-7)+0.024;};
b.add(shellGeo(hs,{k:res.shell,startFn:function(p){return hb.top+tilt(p);},edge:function(p){return hb.bot+tilt(p);},
thick:0.016,phiSeg:18,rows:2,scaleFn:bScale}),hatCol,{flat:true});
b.add(shellGeo(hs,{k:res.shell,startFn:function(p){return mid-2.2+tilt(p);},edge:function(p){return mid+2.2+tilt(p);},
thick:0.004,phiSeg:18,rows:1,scaleFn:function(p,arc){return bScale(p,arc)+0.005;}}),shade(hatCol,0.72),{flat:true});
}else if(hw==='cap'){
f0=HAT_FRONT.cap;
b.add(shellGeo(hs,{k:res.shell,edge:edgeFn([[0,f0],[60,f0+15],[120,90],[180,94]]),scale:1.12,thick:0.012,phiSeg:14,rows:4}),hatCol,{flat:true});
b.add(sphere(0.012,6,4),shade(hatCol,0.85),{p:[0,hs.cy+hs.ry*1.12,0],flat:true});
front=shellFrontY(hs,f0,1.12);
var cpkz=surfaceZ(hs,0,front)+0.004;
b.add(peakGeo(0.1,1.12,0.011),shade(hatCol,0.92),{p:[0,front-0.004,cpkz],r:[8,0,0],flat:true});
if(!farRes(res)){
// Subtle crown panel seam lines + embroidered front crest patch + peak lip
[-0.78,0,0.78].forEach(function(ang){
var sx=Math.sin(ang)*hs.rx*1.11,sz=Math.cos(ang)*hs.rz*1.11;
b.add(cylBetween([0,hs.cy+hs.ry*1.125,0],[sx,hs.cy+hs.ry*0.42,sz],0.0022,0.002,4),shade(hatCol,0.76));
});
var cbY=front+0.04,cbZ=surfaceZ(hs,0,cbY)+0.019;
var cbAcc=(extra&&extra.accent)||'#F4ECD8';
b.add(box(0.036,0.032,0.006),cbAcc,{p:[0,cbY,cbZ],r:[-22,0,0],weld:true});
b.add(box(0.024,0.022,0.007),shade(hatCol,0.7),{p:[0,cbY,cbZ+0.002],r:[-22,0,0],weld:true});
b.add(capsuleBetween([-0.056,front-0.012,cpkz+0.072],[0.056,front-0.012,cpkz+0.072],0.0035,0.0035,5,cbAcc,1),null);
}
}else if(hw==='beanie'){
f0=HAT_FRONT.beanie;

var santa=extra&&extra.style==='santa';
if(santa)hatCol='#C8262E';
b.add(shellGeo(hs,{k:res.shell,edge:edgeFn([[0,f0],[60,f0+19],[120,96],[180,100]]),scale:1.1,thick:0.02,phiSeg:14,rows:5}),hatCol,{flat:true});

b.add(shellGeo(hs,{k:res.shell,edge:edgeFn([[0,f0+2],[60,f0+21],[120,98],[180,102]]),start:36,phiSeg:14,rows:3,thick:0.02,
scaleFn:function(p,arc){return 1.055+0.1*U.smoothstep(36,48,arc);}}),santa?'#F4F2EC':shade(hatCol,0.8),{flat:true});
if(santa){
var sT=[0,hs.cy+hs.ry*1.02,hs.cz-0.01],sM=[0,hs.cy+hs.ry*1.02+0.1,hs.cz-0.075],sE=[0.012,hs.cy+hs.ry*1.02+0.03,hs.cz-0.16];
b.add(cylBetween(sT,sM,0.075,0.04,8),hatCol,{flat:true});
b.add(cylBetween(sM,sE,0.04,0.012,8),shade(hatCol,0.92),{flat:true});
b.add(sphere(0.032,7,5),'#F4F2EC',{p:sE,flat:true});
}else b.add(sphere(0.026,7,5),shade(hatCol,1.1),{p:[0,hs.cy+hs.ry*1.14,-0.01],flat:true});
}else if(hw==='sunhat'){
f0=HAT_FRONT.sunhat;

var witch=extra&&extra.style==='witch';
if(witch)hatCol=extra.styleCol||'#4E2A78';
b.add(shellGeo(hs,{k:res.shell,edge:edgeFn([[0,f0],[180,f0+12]]),scale:1.13,thick:0.012,phiSeg:14,rows:4}),hatCol,{flat:true});
var by=hatBrimY(hs,'sunhat');
b.add(lathe([[0.118,-0.004],[0.19,-0.026],[0.245,-0.05],[0.245,-0.042],[0.19,-0.018],[0.118,0.004]],14,1.05),shade(hatCol,0.94),{p:[0,by,hs.cz-0.005],flat:true});
b.add(lathe([[0.121,-0.006],[0.121,0.012]],14,1.06),witch?'#F08A24':shade(hatCol,0.7),{p:[0,by+0.012,hs.cz-0.005],flat:true});
if(witch){
var wB=[0,by+0.01,hs.cz-0.005],wM=[0,by+0.17,hs.cz-0.03],wE=[0,by+0.27,hs.cz-0.1];
b.add(cylBetween(wB,wM,0.118,0.055,10),hatCol,{flat:true});
b.add(cylBetween(wM,wE,0.055,0.004,10),shade(hatCol,0.9),{flat:true});
}
}else if(hw==='umpire_hat'){
var y0=hatBrimY(hs,'umpire_hat');

var uw=hatCol==='#F3F1EA'|| !hatCol,uCrown=uw?'#F3F1EA':hatCol,uBrim=uw?'#ECE9E0':shade(hatCol,0.94);
b.add(lathe([[0.14,0.0],[0.134,0.05],[0.122,0.1],[0.098,0.118],[0.001,0.118]],14,1.06),uCrown,{p:[0,y0,hs.cz-0.006],flat:true});
b.add(lathe([[0.142,0.002],[0.142,0.03]],14,1.06),(extra&&extra.band)||'#23252B',{p:[0,y0,hs.cz-0.006],flat:true});
b.add(lathe([[0.13,-0.006],[0.2,-0.016],[0.238,-0.03],[0.238,-0.022],[0.2,-0.008],[0.13,0.004]],14,1.05),uBrim,{p:[0,y0,hs.cz-0.006],flat:true});
}else if(hw==='helmet'){
var hMode=extra&&extra._splitMode||'all';
var wantShell=hMode==='all'||hMode==='shell';
var wantGrille=hMode==='all'||hMode==='grille';
f0=HAT_FRONT.helmet;
var pat=(extra&&extra.pattern)||'plain',hEdge=edgeFn([[0,f0],[40,f0+11],[75,108],[120,116],[180,118]]);
var nov=extra&&extra.novelty&&NOVELTY_HELMETS[extra.novelty]||null,peakCol=shade(hatCol,0.84),flapCol=shade(hatCol,0.92),hAcc=(extra&&extra.accent)||'#F4ECD8';
if(nov&&nov.team)nov=teamDesign(hatCol,extra&&extra.accent);
if(nov){
peakCol=nov.peak;flapCol=nov.flap;
if(wantShell){
if(typeof nov.shell==='function'){
var nfn=nov.shell;
pat='novelty';
var nfar=farRes(res);
b.add(shellGeo(hs,{k:nfar?1:Math.max(res.shell,0.8),edge:hEdge,scale:1.145,thick:0.021,phiSeg:nfar?18:nov.fine?50:38,rows:nfar?6:nov.fine?15:12}),function(x,y,z){
var dx=x-hs.cx,dy=y-hs.cy,dz=z-hs.cz,l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;
return nfn(Math.atan2(dx,dz)/DEG,Math.acos(clamp(dy/l,-1,1))/DEG);
},{weld:true,faceColor:true});
}else{hatCol=nov.shell;pat='plain';}
}else if(typeof nov.shell!=='function'){hatCol=nov.shell;pat='plain';}
}
front=shellFrontY(hs,f0,1.145);
var pkz=surfaceZ(hs,0,front)+0.011;
if(wantShell){
if(pat==='novelty'){}else if(pat==='plain'){
b.add(shellGeo(hs,{edge:hEdge,scale:1.145,thick:0.021,phiSeg:res.helmet[0],rows:res.helmet[1]}),hatCol,{weld:true});
}else{
b.add(shellGeo(hs,{k:Math.max(res.shell,0.8),edge:hEdge,scale:1.145,thick:0.021,phiSeg:38,rows:12}),
helmetPatternFn(hs,pat,hatCol,hAcc),{weld:true,faceColor:true});
}
b.add(peakGeo(0.082,1.32,0.015),peakCol,{p:[0,front-0.005,pkz],r:[11,0,0],weld:true});
// Sculpted crown vent slots + front team badge mount + ear guard contours
if(!farRes(res)){
[-1,1].forEach(function(s){
b.add(capsuleBetween([s*0.036,hs.cy+hs.ry*1.08,hs.cz+0.048],[s*0.042,hs.cy+hs.ry*1.04,hs.cz-0.042],0.008,0.007,6,shade(hatCol,0.34),1),null);
});
// Front crest shield right above peak (computed on scaled helmet outer shell)
var bY=front+0.036,bBaseZ=surfaceZ(hs,0,bY),bZ=hs.cz+(bBaseZ-hs.cz)*1.145+0.025;
b.add(box(0.044,0.044,0.010),hAcc,{p:[0,bY,bZ],r:[-24,0,0],weld:true});
b.add(box(0.032,0.032,0.011),shade(hatCol,0.72),{p:[0,bY,bZ+0.0028],r:[-24,0,0],weld:true});
// Peak trim lip
b.add(capsuleBetween([-0.068,front-0.018,pkz+0.062],[0.068,front-0.018,pkz+0.062],0.0045,0.0045,6,hAcc,1),null);
// Dark interior comfort liner rim + rear neck stem-guard contour
b.add(latheC([[hs.rx*1.08,hs.cy+0.018,'#1A1D24'],[hs.rx*1.11,hs.cy+0.004,'#161920'],[hs.rx*1.08,hs.cy-0.006,'#111318']],14,1.08),null,{p:[0,0,hs.cz-0.006]});
b.add(box(0.098,0.036,0.022),'#1C2029',{p:[0,hs.cy-0.068,hs.cz-hs.rz*1.12],r:[16,0,0],weld:true});
b.add(box(0.088,0.024,0.024),shade(hatCol,0.68),{p:[0,hs.cy-0.068,hs.cz-hs.rz*1.135],r:[16,0,0],weld:true});
}
[-1,1].forEach(function(s){
var hw2=halfWidth(hs,hs.cy-0.04);
b.add(capsuleBetween([s*(hw2+0.024),hs.cy-0.005,hs.cz+0.012],[s*(hw2+0.022),hs.cy-0.088,hs.cz+0.034],0.036,0.028,farRes(res)?6:10,flapCol,1),null);
if(!farRes(res)){
b.add(sphere(0.008,6,4),shade(hatCol,0.5),{p:[s*(hw2+0.056),hs.cy-0.046,hs.cz+0.024]});
}
});
if(nov&&nov.bands)nov.bands.forEach(function(bd){
var e1=function(p){return Math.min(bd[1],hEdge(p)-1);};
b.add(shellGeo(hs,{k:1,startFn:function(p){return Math.min(bd[0],e1(p)-0.5);},edge:e1,scale:1.153,thick:0.006,phiSeg:farRes(res)?18:36,rows:1}),bd[2],{flat:true});
});
if(nov)addNovelty(b,hs,L,extra.novelty,res,{y:front-0.005,z:pkz});
if(nov&&nov.badge)addBadge(b,hs,nov.badge,nov.badgeCol,res);
}
if(wantGrille){
var steel=(nov&&nov.grille)||(extra&&extra.grille)||'#C8D0DA';
var gFar=farRes(res),gTub=gFar?3:6,gSeg=gFar?10:18;
var gy=gFar?[L.ey-L.R-0.014,L.ey-L.R-0.052,L.mouthY-0.034]:[L.ey-L.R-0.006,L.ey-L.R-0.036,L.ey-L.R-0.068,L.mouthY-0.036];
var gr=hs.rz+0.046,arc=154*DEG;
gy.forEach(function(y,k){
var t=new THREE.TorusGeometry(gr-k*0.0045,gFar?0.0046:0.0054,gTub,gSeg,arc);
t.rotateX(Math.PI/2);t.rotateY(arc/2-Math.PI/2);
b.add(t,steel,{p:[0,y,hs.cz-0.01]});
});
var vXs=gFar?[-0.036,0.036]:[-0.062,-0.028,0.028,0.062];
vXs.forEach(function(x){
var zz=Math.sqrt(Math.max(0.001,gr*gr-x*x));
b.add(cylBetween([x,gy[0]+0.012,hs.cz+zz-0.012],[x,gy[gy.length-1]-0.004,hs.cz+zz-0.024],gFar?0.004:0.0048,gFar?0.004:0.0046,gFar?4:7),steel);
});
if(!gFar){
// Center visor bridge strut + sculpted chin cup pad
b.add(cylBetween([0,gy[0]+0.014,hs.cz+gr-0.008],[0,gy[1],hs.cz+gr-0.014],0.0046,0.0046,6),steel);
b.add(box(0.056,0.02,0.016),shade(steel,0.38),{p:[0,gy[gy.length-1]-0.008,hs.cz+gr-0.028],r:[18,0,0],weld:true});
// Hinge rivets on ear flaps
[-1,1].forEach(function(s){
var hw3=halfWidth(hs,hs.cy-0.04)+0.054;
b.add(sphere(0.0065,6,4),steel,{p:[s*hw3,gy[0]+0.006,hs.cz+0.026]});
});
}
}
}else if(hw==='traffic_cone'){

var yb=coneBaseY(hs),orange=hatCol||CONE_ORANGE,white='#F4F2EA',dark=shade(orange,0.7);
b.add(box(0.27,0.02,0.27),dark,{p:[0,yb,hs.cz-0.006],r:[-4,0,5],flat:true});
var H=0.36,rb=0.118,rt=0.02;
function rAt(t){return lerp(rb,rt,t);}
var prof=[[rb*1.02,0.008,orange]];
[0.3,0.42,0.58,0.68].forEach(function(t,k){
var inBand=k%2===0;
prof.push([rAt(t),t*H,inBand?orange:white],[rAt(t),t*H,inBand?white:orange]);
});
prof.push([rAt(0.94),0.94*H,orange],[rt*0.7,H+0.004,orange],[0,H+0.007,orange]);
b.add(latheC(prof,14),null,{p:[0,yb+0.01,hs.cz-0.006],r:[-4,0,5]});
}
}
var CONE_ORANGE='#F26A1B';







function melonShell(phi,arc){
var w=phi+180+7*Math.sin(arc*DEG*5);
return arc<7?'#3E8E36':((Math.floor(w/20)&1)?'#7FBF45':'#2E7A2C');
}
var NOVELTY_HELMETS={
helmet_duck:{shell:'#FFD12E',peak:'#F7891E',flap:'#F5C21F'},
helmet_shark:{shell:function(phi,arc){return arc>80&&Math.abs(phi)<100?'#E7ECF0':'#7D8B98';},peak:'#66727E',flap:'#6F7C88'},
helmet_melon:{shell:melonShell,peak:'#E8414E',flap:'#2E7A2C'},
helmet_cone:{shell:CONE_ORANGE,bands:[[27,35,'#F6F4EC'],[42,49,'#F6F4EC'],[84,92,'#F6F4EC']],peak:'#D9561A',flap:'#E2601A'},
helmet_crown:{shell:'#E3B23C',peak:'#B9871F',flap:'#C99A2A',grille:'#D9B24C'},
helmet_teapot:{shell:'#F3EFE6',bands:[[31,34,'#2F5DA8'],[72,80,'#2F5DA8'],[83,85,'#2F5DA8']],peak:'#2F5DA8',flap:'#E9E4D8'},
helmet_astro:{shell:'#F2F4F6',peak:'#D6A532',flap:'#C9CED4'},
helmet_dino:{shell:function(phi,arc){return(Math.floor((phi+200)/37)*7+Math.floor(arc/23)*3)%11===0&&arc>18?'#7CC25E':'#4F9E42';},peak:'#3D8233',flap:'#448C39'},

helmet_bee:{shell:'#FFC72C',bands:[[15,27,'#17191D'],[40,52,'#17191D'],[65,77,'#17191D'],[90,102,'#17191D']],peak:'#17191D',flap:'#FFC72C'},
helmet_prop:{shell:function(phi){return['#E8414E','#FFD12E','#2E64D8','#3FA34D'][Math.floor((phi+225)/90)%4];},peak:'#2E64D8',flap:'#E8414E'},
helmet_viking:{shell:'#8E979F',bands:[[64,74,'#5E4630']],peak:'#6E767E',flap:'#7D868E',grille:'#C9CED4'},
helmet_unicorn:{shell:'#F6F4F8',peak:'#E9C8F2',flap:'#EEEAF2',grille:'#D9B24C'}
};







var FIN={
chrome:['#FDFEFF','#D9DEE4','#A7AFB8','#7E8892','#B8C0C8'],
gold:['#FFF4C2','#F6D25E','#D9A834','#A8781C','#C99A30'],
silver:['#EEF1F4','#C8CED6','#AAB2BC','#B9C0C8'],
sunrise:['#FFE36B','#FFC43D','#FF9A2E','#F4672A','#E2452C'],
bronze:['#F3C9A0','#D9955E','#B06A36','#8A4F26','#9A5A2E']
};

function finAt(cols,a){
var t=Math.round(clamp(a/118,0,1)*24)/24,x=t*(cols.length-1),k=Math.min(cols.length-2,Math.floor(x));
return mix(cols[k],cols[k+1],x-k);
}

function lockerShell(o){
var flameCols=o.flames||['#C81E14','#F0561A','#FF9A1F','#FFD23A'];
return function(phi,arc){
var col=o.fin&&FIN[o.fin]?finAt(FIN[o.fin],arc):o.base,x=Math.sin(arc*DEG)*Math.sin(phi*DEG),ax=Math.abs(x),ap=Math.abs(phi);
if(o.fin==='carbon')col=((Math.floor((phi+180)/7)+Math.floor(arc/7))&1)?'#2C3238':'#1A1E22';
if(o.fin==='tweed'){col=((Math.floor((phi+180)/6)+Math.floor(arc/6))&1)?'#6B4A2E':'#82603E';if(Math.floor((phi+180)/6)%5===0)col='#B5763A';}
var p=o.pat,acc=o.acc;
if(p==='stripe'&&ax<(o.w||0.17)&&arc<112)return acc;
if(p==='twin'&&ax>0.1&&ax<0.22&&arc<112)return acc;
if(p==='pin'&&arc<112&&(ax*8)%1<0.22)return acc;
if(p==='hoops'&&(Math.floor(arc/14)&1))return acc;
if(p==='band'&&arc>=o.band[0]&&arc<o.band[1])return acc;
if(p==='bands'){for(var bi=0;bi<o.bands.length;bi++)if(arc>=o.bands[bi][0]&&arc<o.bands[bi][1])return o.bands[bi][2];}
if(p==='halves'&&phi>0)return acc;
if(p==='quarters'&&((phi>0)!==(ap<90)))return acc;
if(p==='chevron'&&(Math.floor((arc+ap*0.45)/17)&1))return acc;
if(p==='sash'&&Math.abs(phi*0.55+arc-70)<13)return acc;
if(p==='prison'&&(Math.floor(arc/11)&1))return acc;
if(p==='flames'){
if(ap>150)return col;
var t=(ap/30)%1,tongue=Math.pow(1-Math.abs(2*t-1),1.4);
var bottom=ap<40?50:ap<110?lerp(50,92,(ap-40)/70):92,top=bottom-(14+30*tongue)*(1-ap/190);
if(arc<top)return col;
var kf=clamp((arc-top)/Math.max(4,bottom-top+14),0,1);
return flameCols[Math.min(3,Math.floor(kf*4))];
}
return col;
};
}

function design(o){
var main=o.base||(o.fin&&FIN[o.fin]?FIN[o.fin][2]:o.fin==='carbon'?'#22272C':o.fin==='tweed'?'#74533A':'#808890');
return{shell:lockerShell(o),peak:o.peak||shade(main,0.78),flap:o.flap||shade(main,0.88),grille:o.grille||null,fine:true,
badge:o.badge||null,badgeCol:o.badgeCol||'#FFFFFF',swatch:[main,o.peak||shade(main,0.78)]};
}
var LOCKER_HELMETS={
helmet_e_fifty:design({base:'#1C2F5E',pat:'stripe',acc:'#F4F2EC',w:0.12}),
helmet_e_ton:design({base:'#7A1F2B',pat:'twin',acc:'#D5DAE0',peak:'#5E1520'}),
helmet_e_tons10:design({fin:'chrome',pat:'band',band:[62,74],acc:'#1C2F5E',peak:'#1C2F5E',grille:'#E6EAEE'}),
helmet_e_double:design({fin:'carbon',pat:'stripe',acc:'#D62C2C',w:0.09,peak:'#1A1E22',flap:'#22272C'}),

helmet_e_triple:design({fin:'gold',badge:'stars3',badgeCol:'#FFFFFF',peak:'#B58420',grille:'#E7C25A'}),
helmet_e_sixes:design({base:'#15171B',pat:'flames',peak:'#15171B',flap:'#1F2227'}),
helmet_e_10k:design({fin:'silver',pat:'pin',acc:'#2E64D8',peak:'#2E64D8'}),
helmet_e_300w:design({base:'#1F5A36',pat:'hoops',acc:'#C9CFD6',peak:'#174429'}),
helmet_e_hats3:design({base:'#B8202B',badge:'stars3',badgeCol:'#FFFFFF',peak:'#8E1720'}),
helmet_e_ten:design({base:'#4B2A86',pat:'sash',acc:'#F4F2EC',peak:'#3A2068'}),
helmet_e_keeper:design({base:'#F07A1E',pat:'quarters',acc:'#17191D',peak:'#17191D',flap:'#F07A1E'}),

helmet_e_cap:{team:true,swatch:['#1C3F94','#16326F']},
helmet_e_caps50:design({base:'#1C2F5E',pat:'band',band:[56,66],acc:'#C9CFD6',badge:'star',badgeCol:'#D5DAE0',peak:'#152446'}),

helmet_e_caps100:design({fin:'gold',pat:'band',band:[56,66],acc:'#1C2F5E',badge:'star',badgeCol:'#FFE27A',peak:'#1C2F5E',grille:'#E7C25A'}),
helmet_e_captain:design({base:'#F2F0EA',badge:'C',badgeCol:'#1C2F5E',peak:'#1C2F5E',flap:'#E4E1D8'}),
helmet_e_wc:design({base:'#1E4FC2',badge:'star',badgeCol:'#FFFFFF',peak:'#163C94'}),
helmet_e_no1:design({base:'#4E2A84',badge:'crown',badgeCol:'#D5DAE0',peak:'#3B1F66'}),
helmet_e_hof:design({base:'#16181C',pat:'pin',acc:'#3A3F46',badge:'halo',badgeCol:'#DDE2E8',peak:'#0F1114',grille:'#C9CED4'}),
helmet_e_mgr10:design({fin:'tweed',peak:'#4A3220',flap:'#5E422A'}),
helmet_e_mgr50:design({base:'#1C2F5E',pat:'halves',acc:'#6EC3EE',peak:'#1C2F5E'}),
helmet_e_mgrdbl:design({base:'#7A1F35',pat:'chevron',acc:'#F1E6CC',peak:'#5E1528'}),

helmet_e_unbeaten:design({fin:'gold',pat:'band',band:[64,76],acc:'#17191D',peak:'#17191D',grille:'#E7C25A'}),
helmet_e_streak30:design({fin:'sunrise',peak:'#E2452C'}),
helmet_e_smash:design({base:'#15171B',pat:'flames',flames:['#8E1B5E','#D6338A','#FF6EC0','#FFC1E6'],peak:'#15171B',flap:'#1F2227'}),
helmet_cheater:design({base:'#F4F2EC',pat:'prison',acc:'#16181C',peak:'#16181C',flap:'#16181C'}),
helmet_e_leave:design({base:'#8A9097',peak:'#6F757C'}),

helmet_e_1000:design({base:'#1F6A3A',badge:'diamonds',badgeCol:'#1C2F5E',peak:'#1C2F5E'}),
helmet_e_50w:design({fin:'bronze',pat:'band',band:[62,74],acc:'#1C2F5E',peak:'#1C2F5E',grille:'#D9A06A'}),
helmet_e_allround:design({base:'#15171B',badge:'bolt',badgeCol:'#FFD23A',peak:'#15171B',flap:'#1F2227'}),
helmet_e_ct50:design({base:'#C61F2B',badge:'spots',badgeCol:'#F4F2EC',peak:'#8E1720'}),

helmet_c_lasttour:design({base:'#2B2F36',pat:'band',band:[56,66],acc:'#D49A3A',badge:'star',badgeCol:'#D49A3A',peak:'#1F2227'}),
helmet_c_skipper:design({base:'#1E4FC2',pat:'stripe',acc:'#F4F2EC',w:0.1,badge:'C',badgeCol:'#F4F2EC',peak:'#163C94'}),
helmet_c_wonder:design({base:'#F2F0EA',pat:'twin',acc:'#B6E330',peak:'#1C2F5E',flap:'#E4E1D8'}),

helmet_c_prodigy:design({base:'#16181C',pat:'stripe',acc:'#E2B84A',w:0.1,peak:'#E2B84A',flap:'#1F2227'}),

helmet_s_tests:design({base:'#EFE6CF',pat:'bands',bands:[[44,54,'#7A1F2B'],[54,63,'#1C2F5E'],[63,73,'#7A1F2B']],peak:'#1C2F5E',flap:'#E2D8BE'})
};

function teamDesign(hat,acc){
var a=acc&&acc!==hat?acc:'#F4F2EC';
return{shell:lockerShell({base:hat,pat:'stripe',acc:a,w:0.1}),peak:shade(hat,0.78),flap:shade(hat,0.88),fine:true,badge:'star',badgeCol:'#FFFFFF'};
}
for(var lhId in LOCKER_HELMETS)if(Object.prototype.hasOwnProperty.call(LOCKER_HELMETS,lhId))NOVELTY_HELMETS[lhId]=LOCKER_HELMETS[lhId];

function starGeo(rOut,rIn,d){
var g=new THREE.CylinderGeometry(1,1,d,10,1),p=g.attributes.position;
for(var i=0;i<p.count;i++){
var x=p.getX(i),z=p.getZ(i),l=Math.sqrt(x*x+z*z);
if(l<0.5)continue;
var k=Math.round((Math.atan2(x,z)/(Math.PI*2))*10+10)%10,r=k%2?rIn:rOut;
p.setX(i,x/l*r);p.setZ(i,z/l*r);
}
return g;
}



function shellPlate(hs,outline,tris,at,ns,s0,s1){
var pos=[],C0=[hs.cx,hs.cy-0.03,hs.cz],SA=0,j,u,v;
for(j=0;j<outline.length;j++){var qn=outline[(j+1)%outline.length];SA+=outline[j][0]*qn[1]-qn[0]*outline[j][1];}
tris.forEach(function(t){
var A=outline[t[0]],B=outline[t[1]],Cc=outline[t[2]];
function pt(i,k,sc){return at(A[0]+(B[0]-A[0])*i/ns+(Cc[0]-A[0])*k/ns,A[1]+(B[1]-A[1])*i/ns+(Cc[1]-A[1])*k/ns,sc);}
for(u=0;u<ns;u++)for(v=0;v<ns-u;v++){
triAway(pos,pt(u,v,s1),pt(u+1,v,s1),pt(u,v+1,s1),C0,true);
triAway(pos,pt(u,v,s0),pt(u+1,v,s0),pt(u,v+1,s0),C0,false);
if(u+v<ns-1){
triAway(pos,pt(u+1,v,s1),pt(u+1,v+1,s1),pt(u,v+1,s1),C0,true);
triAway(pos,pt(u+1,v,s0),pt(u+1,v+1,s0),pt(u,v+1,s0),C0,false);
}
}
});
for(j=0;j<outline.length;j++){
var P0=outline[j],P1=outline[(j+1)%outline.length],dx=P1[0]-P0[0],dy=P1[1]-P0[1],dl=Math.sqrt(dx*dx+dy*dy)||1;
var inX=(SA>0? -dy:dy)/dl*0.05,inY=(SA>0?dx: -dx)/dl*0.05;
for(u=0;u<ns;u++){
var x0=P0[0]+dx*u/ns,y0=P0[1]+dy*u/ns,x1=P0[0]+dx*(u+1)/ns,y1=P0[1]+dy*(u+1)/ns;
var inner=at((x0+x1)/2+inX*dl,(y0+y1)/2+inY*dl,(s0+s1)/2);
triAway(pos,at(x0,y0,s1),at(x1,y1,s1),at(x1,y1,s0),inner,true);
triAway(pos,at(x0,y0,s1),at(x1,y1,s0),at(x0,y0,s0),inner,true);
}
}
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
return g;
}

function addBadge(b,hs,kind,col,res){
var lo=farRes(res);
function onShell(phi,arc,hh){var p=helmPoint(hs,phi,arc,1.14),n=outward(hs,p);return{p:[p[0]+n[0]*hh,p[1]+n[1]*hh,p[2]+n[2]*hh],n:n};}
if(kind==='star'||kind==='stars3'){
var spots=kind==='star'?[[0,34,0.034]]:[[-30,40,0.022],[0,33,0.026],[30,40,0.022]];
spots.forEach(function(s){
var q=onShell(s[0],s[1],0.002);
b.add(starGeo(s[2],s[2]*0.45,0.006),col,{m:alongMatrix(q.p,q.n),flat:true});
});
}else if(kind==='C'){
var c=onShell(0,36,0.004),tg=new THREE.TorusGeometry(0.026,0.0065,lo?4:6,lo?10:16,Math.PI*1.5);
tg.rotateZ(Math.PI*0.25);
tg.rotateX(-Math.PI/2);
b.add(tg,col,{m:alongMatrix(c.p,c.n),flat:true});
}else if(kind==='crown'){
var ca=26,pr=helmPoint(hs,90,ca,1.12),pf=helmPoint(hs,0,ca,1.12),R=Math.abs(pr[0]-hs.cx)+0.004,zs=Math.max(0.6,(pf[2]-hs.cz+0.004)/R);
var y0=pr[1]-0.006,bh=0.024,i;
b.add(lathe([[R,0],[R+0.002,bh],[R-0.008,bh],[R-0.01,0]],lo?10:18,zs),col,{p:[hs.cx,y0,hs.cz],flat:true});
for(i=0;i<5;i++){
var a=(i/5)*Math.PI*2,bx=hs.cx+Math.sin(a)*R,bz=hs.cz+Math.cos(a)*R*zs,by=y0+bh-0.003;
var g=new THREE.CylinderGeometry(0.0008,0.012,0.034,lo?4:6,1);
g.translate(0,0.017,0);
b.add(g,col,{m:alongMatrix([bx,by,bz],[Math.sin(a)*0.22,1,Math.cos(a)*0.22]),flat:true});
if(!lo)b.add(sphere(0.0058,6,4),'#FFFFFF',{p:[bx+Math.sin(a)*0.008,by+0.035,bz+Math.cos(a)*0.008],flat:true});
}
}else if(kind==='spots'||kind==='diamonds'){


var rim=edgeFn([[0,HAT_FRONT.helmet],[40,HAT_FRONT.helmet+11],[75,108],[120,116],[180,118]]);
for(var ra=0;ra<5;ra++){
var sa=14+ra*20,n=ra===0?5:9;
for(var k=0;k<n;k++){
var sph= -180+(k+(ra&1?0.5:0))*360/n;
if(sa+11>rim(Math.abs(sph)))continue;
if(kind==='spots')stud(b,hs,helmPoint(hs,sph,sa,1.142),[0.018,0.004,0.018],col,lo?6:10);
else{
var dw=8/Math.max(0.3,Math.sin(sa*DEG));
b.add(shellPlate(hs,[[0,-9],[1,0],[0,9],[-1,0]],[[0,1,2],[0,2,3]],(function(c0,a0,w){
return function(x,y,sc){return helmPoint(hs,c0+x*w,a0+y,sc);};
})(sph,sa,dw),lo?1:3,1.141,1.152),col,{flat:true});
}
}
}
}else if(kind==='bolt'){


var BO=[[0,0],[11,0],[6,11],[13,11],[1,30],[4,15],[-3,15]];
var TR=[[0,1,2],[0,2,5],[0,5,6],[2,3,4],[2,4,5]];
[-1,1].forEach(function(sd){
b.add(shellPlate(hs,BO,TR,function(x,y,sc){return helmPoint(hs,sd*(70+x*2.4),24+y*2.3,sc);},lo?2:5,1.141,1.153),col,{flat:true});
});
}else if(kind==='halo'){
var top=helmPoint(hs,0,0,1.14),ht=new THREE.TorusGeometry(0.07,0.0075,lo?4:6,lo?12:24);
ht.rotateX(Math.PI/2);
b.add(ht,col,{p:[top[0],top[1]+0.06,top[2]-0.006],flat:true});
}
}

function helmPoint(hs,phiDeg,arcDeg,sc){return shellPoint(hs,phiDeg,arcDeg,sc||1.13,0.12);}
function outward(hs,p){
var dx=p[0]-hs.cx,dy=p[1]-hs.cy,dz=p[2]-hs.cz,l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;
return[dx/l,dy/l,dz/l];
}

function solidGeo(pts,faces){
var c=[0,0,0],pos=[],i;
pts.forEach(function(p){c[0]+=p[0]/pts.length;c[1]+=p[1]/pts.length;c[2]+=p[2]/pts.length;});
for(i=0;i<faces.length;i++)triAway(pos,pts[faces[i][0]],pts[faces[i][1]],pts[faces[i][2]],c,true);
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
return g;
}

function shellPatch(hs,phi0,phi1,arc0Fn,arc1Fn,sc,t,np,na){
var out=[],inn=[],pos=[],i,j,C=[hs.cx,hs.cy-0.03,hs.cz];
for(j=0;j<=na;j++){
out.push([]);inn.push([]);
for(i=0;i<=np;i++){
var ph=lerp(phi0,phi1,i/np),a=lerp(arc0Fn(ph),arc1Fn(ph),j/na);
out[j].push(shellPoint(hs,ph,a,sc,0.12));inn[j].push(shellPoint(hs,ph,a,sc-t,0.12));
}
}
var mid=shellPoint(hs,(phi0+phi1)/2,(arc0Fn(0)+arc1Fn(0))/2,sc-t/2,0.12);
for(j=0;j<na;j++)for(i=0;i<np;i++){
triAway(pos,out[j][i],out[j+1][i],out[j+1][i+1],C,true);triAway(pos,out[j][i],out[j+1][i+1],out[j][i+1],C,true);
triAway(pos,inn[j][i],inn[j+1][i],inn[j+1][i+1],C,false);triAway(pos,inn[j][i],inn[j+1][i+1],inn[j][i+1],C,false);
}
for(i=0;i<np;i++)[0,na].forEach(function(r){
triAway(pos,out[r][i],out[r][i+1],inn[r][i+1],mid,true);triAway(pos,out[r][i],inn[r][i+1],inn[r][i],mid,true);
});
for(j=0;j<na;j++)[0,np].forEach(function(c){
triAway(pos,out[j][c],out[j+1][c],inn[j+1][c],mid,true);triAway(pos,out[j][c],inn[j+1][c],inn[j][c],mid,true);
});
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
return g;
}

function stud(b,hs,p,r,col,seg){
var n=outward(hs,p);
b.add(sphere(1,seg||10,Math.max(4,Math.round((seg||10)*0.7))),col,{m:alongMatrix(p,n).multiply(new THREE.Matrix4().makeScale(r[0],r[1],r[2]))});
}

function spike(b,hs,p,h,rb,col,sides,flatX,lean){
var n=outward(hs,p);
if(lean){n=[n[0]+lean[0],n[1]+lean[1],n[2]+lean[2]];}
var g=new THREE.CylinderGeometry(0.0008,rb,h,sides||6,1);
g.translate(0,h/2-0.004,0);
if(flatX)g.scale(flatX,1,1);
b.add(g,col,{m:alongMatrix(p,n),flat:true});
}




function addNovelty(b,hs,L,id,res,pk){
var lo=farRes(res),seg=lo?6:10,top=helmPoint(hs,0,0,1.13),i;
var pitch=11*DEG,cp=Math.cos(pitch),sp=Math.sin(pitch);

function onPeak(x,z,y){return[x,pk.y+y*cp-z*sp,pk.z+y*sp+z*cp];}
if(id==='helmet_duck'){

b.add(sphere(1,lo?8:14,lo?5:8),'#F7891E',{m:trs(onPeak(0,0.046,0.012),[11,0,0],[0.083,0.024,0.06])});
if(!lo)b.add(sphere(1,12,6),'#E8721A',{m:trs(onPeak(0,0.05,-0.002),[11,0,0],[0.075,0.012,0.055])});
[-1,1].forEach(function(s){
var e=helmPoint(hs,s*31,30,1.125);
stud(b,hs,e,[0.03,0.02,0.034],'#FFFFFF',lo?8:14);
if(!lo){
var n=outward(hs,e),pp=[e[0]+n[0]*0.016+s* -0.004,e[1]+n[1]*0.016-0.004,e[2]+n[2]*0.016+0.006];
stud(b,hs,pp,[0.015,0.009,0.017],'#16181C',10);
stud(b,hs,[pp[0]+n[0]*0.006-s*0.004,pp[1]+0.007,pp[2]+n[2]*0.006],[0.004,0.003,0.004],'#FFFFFF',6);
}
});
var tb=helmPoint(hs,180,90,1.08),tt=[tb[0],tb[1]+0.085,tb[2]-0.095];
b.add(cylBetween(tb,tt,0.058,0.007,seg),'#FFD12E',{flat:true});

if(!lo)b.add(new THREE.TorusGeometry(0.018,0.0075,5,10,Math.PI*1.3),'#FFD12E',{m:trs([top[0],top[1]+0.014,top[2]-0.004],[0,90,0])});
}else if(id==='helmet_shark'){

var A=helmPoint(hs,0,14,1.1),B=helmPoint(hs,180,44,1.1),w=0.013,x0=hs.cx;
var T=[x0,Math.max(A[1],B[1])+0.13,(A[2]+B[2])/2-0.085];
var fin=solidGeo([[x0-w,A[1],A[2]],[x0+w,A[1],A[2]],[x0-w,B[1],B[2]],[x0+w,B[1],B[2]],T],
[[0,2,4],[1,3,4],[0,1,4],[2,3,4],[0,1,3],[0,3,2]]);
b.add(fin,'#6C7986',{flat:true});
if(!lo)for(i= -3;i<=3;i++){
var ang=i*22*DEG,tp=onPeak(0.08*1.3*Math.sin(ang)*0.92,0.08*Math.cos(ang)*0.92,-0.008);
var tg=new THREE.CylinderGeometry(0.0006,0.0085,0.02,4,1);
b.add(tg,'#F7F5EE',{m:trs([tp[0],tp[1]-0.008,tp[2]],[191,0,0]),flat:true});
}
if(!lo)[-1,1].forEach(function(s){
for(var k=0;k<3;k++){
var gp=helmPoint(hs,s*(98+k*9),74,1.138);
b.add(box(0.04,0.006,0.006),'#3E4852',{m:alongMatrix(gp,outward(hs,gp))});
}
});
}else if(id==='helmet_melon'){

var root=[0,pk.y,pk.z];
b.add(peakGeo(0.088,1.3,0.012),'#2E7A2C',{p:[root[0],root[1]-0.006,root[2]-0.002],r:[11,0,0],flat:true});
b.add(peakGeo(0.084,1.3,0.012),'#EAF5D8',{p:[root[0],root[1]-0.003,root[2]-0.001],r:[11,0,0],flat:true});
if(!lo)[[-0.05,0.03],[-0.022,0.05],[0.006,0.062],[0.034,0.048],[0.058,0.026],[-0.032,0.022],[0.02,0.025]].forEach(function(s,k){
b.add(sphere(1,6,4),'#141414',{m:trs(onPeak(s[0],s[1],0.008),[11,(k*37)%50-25,0],[0.0055,0.0028,0.0095])});
});
}else if(id==='helmet_cone'){

var H=0.17,rb=0.056,rt=0.012,ra=function(t){return lerp(rb,rt,t);},OR=CONE_ORANGE,WH='#F6F4EC';
var prof=[[rb*1.03,-0.01,OR],[rb,0.004,OR]];
[0.32,0.46,0.62,0.74].forEach(function(t,k){var inB=k%2===0;prof.push([ra(t),t*H,inB?OR:WH],[ra(t),t*H,inB?WH:OR]);});
prof.push([ra(0.95),0.95*H,OR],[rt*0.6,H+0.004,OR],[0,H+0.006,OR]);
b.add(latheC(prof,lo?8:14),null,{p:[top[0],top[1]-0.012,top[2]-0.004],r:[-5,0,6]});
}else if(id==='helmet_crown'){

var ca=30,pr=helmPoint(hs,90,ca,1.12),pf=helmPoint(hs,0,ca,1.12),R=Math.abs(pr[0]-hs.cx)+0.004,zs=Math.max(0.6,(pf[2]-hs.cz+0.004)/R);
var y0=pr[1]-0.006,bh=0.03;
b.add(lathe([[R,0],[R+0.002,bh],[R-0.008,bh],[R-0.01,0]],lo?10:18,zs),'#F2C230',{p:[hs.cx,y0,hs.cz],flat:true});
for(i=0;i<7;i++){
var a=(i/7)*Math.PI*2,bx=hs.cx+Math.sin(a)*R,bz=hs.cz+Math.cos(a)*R*zs,by=y0+bh-0.003;
var g=new THREE.CylinderGeometry(0.0008,0.013,0.04,lo?4:6,1);
g.translate(0,0.02,0);
b.add(g,'#F2C230',{m:alongMatrix([bx,by,bz],[Math.sin(a)*0.22,1,Math.cos(a)*0.22]),flat:true});
if(!lo)b.add(sphere(0.0065,6,4),'#FFE27A',{p:[bx+Math.sin(a)*0.009,by+0.041,bz+Math.cos(a)*0.009],flat:true});
if(!lo){
var a2=a+Math.PI/7;
b.add(sphere(1,8,5),i%2?'#2E64D8':'#D7263D',{m:trs([hs.cx+Math.sin(a2)*(R+0.002),y0+bh*0.5,hs.cz+Math.cos(a2)*(R*zs+0.002)],[0,a2/DEG,0],[0.0075,0.0075,0.004])});
}
}
}else if(id==='helmet_teapot'){

var lr=helmPoint(hs,90,24,1.13),lf=helmPoint(hs,0,24,1.13),LR=Math.abs(lr[0]-hs.cx),lz=Math.max(0.6,(lf[2]-hs.cz)/LR);
b.add(lathe([[LR+0.004,0],[LR+0.005,0.006],[LR-0.006,0.008],[LR-0.008,0]],lo?10:18,lz),'#2F5DA8',{p:[hs.cx,lr[1]-0.004,hs.cz],flat:true});
b.add(cyl(0.008,0.012,0.018,seg),'#F3EFE6',{p:[top[0],top[1]+0.006,top[2]],flat:true});
b.add(sphere(0.019,lo?8:12,lo?6:8),'#2F5DA8',{p:[top[0],top[1]+0.028,top[2]]});
var s0=helmPoint(hs,92,84,1.06),s1=[s0[0]+0.065,s0[1]-0.004,s0[2]+0.01],s2=[s1[0]+0.035,s1[1]+0.03,s1[2]+0.006],s3=[s2[0]+0.016,s2[1]+0.016,s2[2]];
b.add(cylBetween(s0,s1,0.03,0.019,seg),'#F3EFE6',{flat:true});
b.add(cylBetween(s1,s2,0.019,0.013,seg),'#F3EFE6',{flat:true});
b.add(cylBetween(s2,s3,0.013,0.012,seg),'#F3EFE6',{flat:true});
if(!lo)b.add(new THREE.TorusGeometry(0.012,0.003,4,10),'#2F5DA8',{m:alongMatrix(s3,[s3[0]-s2[0],s3[1]-s2[1],s3[2]-s2[2]]).multiply(new THREE.Matrix4().makeRotationX(Math.PI/2))});
var hp=helmPoint(hs,-96,74,1.12),hg=new THREE.TorusGeometry(0.046,0.009,lo?4:6,lo?8:12,Math.PI);
hg.rotateZ(Math.PI/2);
b.add(hg,'#F3EFE6',{p:[hp[0]+0.004,hp[1]+0.008,hp[2]],flat:true});
}else if(id==='helmet_astro'){

b.add(shellPatch(hs,-74,74,function(p){return 30+Math.abs(p)*0.04;},function(p){return 55+Math.abs(p)*0.16;},1.168,0.014,lo?8:16,lo?2:4),'#D6A532',{flat:true});
[-1,1].forEach(function(s){
var hw2=halfWidth(hs,hs.cy-0.04);
b.add(cyl(0.034,0.034,0.02,lo?8:14),'#E9ECEF',{p:[s*(hw2+0.034),hs.cy-0.045,hs.cz+0.03],r:[0,0,90],flat:true});
if(!lo)b.add(cyl(0.022,0.022,0.022,12),'#C93A3A',{p:[s*(hw2+0.036),hs.cy-0.045,hs.cz+0.03],r:[0,0,90],flat:true});
});
var ab=helmPoint(hs,-120,40,1.12);
b.add(cylBetween(ab,[ab[0]-0.012,ab[1]+0.1,ab[2]-0.02],0.004,0.0025,4),'#B9BFC7');
if(!lo)b.add(sphere(0.008,6,4),'#C93A3A',{p:[ab[0]-0.012,ab[1]+0.104,ab[2]-0.02]});
}else if(id==='helmet_bee'){

[-1,1].forEach(function(s){
var fb=helmPoint(hs,s*22,16,1.12),ft=[fb[0]+s*0.03,fb[1]+0.085,fb[2]+0.02];
b.add(cylBetween(fb,ft,0.0045,0.0035,lo?4:6),'#17191D',{flat:true});
b.add(sphere(0.012,lo?6:8,lo?4:6),'#17191D',{p:ft});

var wb=helmPoint(hs,s*145,50,1.12),n=outward(hs,wb),wd=[n[0]+s*0.25,n[1]+0.7,n[2]-0.2],wl=Math.sqrt(wd[0]*wd[0]+wd[1]*wd[1]+wd[2]*wd[2]);
wd=[wd[0]/wl,wd[1]/wl,wd[2]/wl];
b.add(sphere(1,lo?8:12,lo?5:8),'#E6F2F8',{m:alongMatrix([wb[0]+wd[0]*0.04,wb[1]+wd[1]*0.04,wb[2]+wd[2]*0.04],wd,s*0.9).multiply(new THREE.Matrix4().makeScale(0.024,0.048,0.004)),flat:true});
});
}else if(id==='helmet_prop'){

b.add(cyl(0.006,0.008,0.03,seg),'#B9BFC7',{p:[top[0],top[1]+0.012,top[2]],flat:true});
b.add(sphere(0.013,lo?6:10,lo?4:6),'#E8414E',{p:[top[0],top[1]+0.03,top[2]]});
[0,1].forEach(function(k){
b.add(box(0.075,0.004,0.02),k?'#2E64D8':'#FFD12E',{p:[top[0]+(k? -0.044:0.044),top[1]+0.03,top[2]],r:[k? -14:14,0,0],flat:true});
});
}else if(id==='helmet_viking'){

[-1,1].forEach(function(s){
var h0=helmPoint(hs,s*86,44,1.1),n=outward(hs,h0);
var h1=[h0[0]+n[0]*0.05+s*0.012,h0[1]+0.012,h0[2]+n[2]*0.05];
var h2=[h1[0]+s*0.034,h1[1]+0.042,h1[2]+0.004],h3=[h2[0]+s*0.006,h2[1]+0.05,h2[2]-0.006];
b.add(cylBetween([h0[0]-n[0]*0.012,h0[1]-n[1]*0.012,h0[2]-n[2]*0.012],h1,0.026,0.021,seg),'#EFE4C8',{flat:true});
b.add(cylBetween(h1,h2,0.021,0.013,seg),'#EFE4C8',{flat:true});
b.add(cylBetween(h2,h3,0.013,0.0012,seg),'#E2D3AE',{flat:true});
b.add(cylBetween([h0[0]+n[0]*0.006,h0[1]+n[1]*0.006,h0[2]+n[2]*0.006],[h0[0]+n[0]*0.018,h0[1]+n[1]*0.018,h0[2]+n[2]*0.018],0.03,0.03,seg),'#5E4630',{flat:true});
});
var vrim=edgeFn([[0,HAT_FRONT.helmet],[40,HAT_FRONT.helmet+11],[75,108],[120,116],[180,118]]);
if(!lo)for(i=0;i<12;i++){
var sp2= -165+i*30;
if(Math.abs(Math.abs(sp2)-86)<14)continue;
if(69+5>vrim(Math.abs(sp2)))continue;
stud(b,hs,helmPoint(hs,sp2,69,1.152),[0.0075,0.005,0.0075],'#C9CED4',8);
}
}else if(id==='helmet_unicorn'){

var hb=helmPoint(hs,0,16,1.1),hn=outward(hs,hb),hd=[hn[0],hn[1]+0.9,hn[2]+0.35];
var hl=Math.sqrt(hd[0]*hd[0]+hd[1]*hd[1]+hd[2]*hd[2]);
hd=[hd[0]/hl,hd[1]/hl,hd[2]/hl];
var hg=new THREE.CylinderGeometry(0.0012,0.019,0.13,lo?6:10,1);
hg.translate(0,0.065-0.006,0);
b.add(hg,'#F2C230',{m:alongMatrix(hb,hd),flat:true});
if(!lo)[0.025,0.05,0.075].forEach(function(d,k){
var r=0.019*(1-(d+0.01)/0.13);
var rg=new THREE.TorusGeometry(r+0.001,0.0022,4,10);
rg.rotateX(Math.PI/2+0.28);rg.rotateY(k*1.1);
b.add(rg,'#D9A834',{m:alongMatrix([hb[0]+hd[0]*(d-0.006),hb[1]+hd[1]*(d-0.006),hb[2]+hd[2]*(d-0.006)],hd),flat:true});
});
['#E8414E','#FF9A2E','#FFD12E','#3FA34D','#2E64D8','#7A4FD0'].forEach(function(c,k){
var mp=helmPoint(hs,180,14+k*16,1.12);
stud(b,hs,mp,[0.02,0.026-k*0.0015,0.024],c,lo?6:10);
});
}else if(id==='helmet_dino'){

[[0,26,0.03],[0,8,0.046],[180,12,0.058],[180,36,0.056],[180,60,0.046],[180,84,0.034],[180,104,0.024]].forEach(function(q){
var p=helmPoint(hs,q[0],q[1],1.12);
spike(b,hs,p,q[2]*1.3,q[2]*0.8,'#F0B43C',4,0.38,[0,0,-0.35]);
});
}
}






function heldHelmetGeo(a,L,hatCol,extra,quality){
var res=resFor(quality),hs=L.hs;
var key='heldHelmet|'+JSON.stringify([hs,L.ey,L.R,L.mouthY,hatCol,extra&&extra.grille,extra&&extra.pattern,extra&&extra.accent,(extra&&extra.novelty)||0,
resTag(res)]);
return cachedGeo(key,function(){
var b=new Builder();
addHeadwear(b,a,L,'helmet',hatCol,extra,res);
var g=b.build(),s=RIG.headScale;


g.applyMatrix4(new THREE.Matrix4().makeTranslation(0,-(hs.cy+hs.ry*0.25),-hs.cz));
g.applyMatrix4(new THREE.Matrix4().makeScale(s,s,s));
g.applyMatrix4(new THREE.Matrix4().makeRotationZ(Math.PI));
g.applyMatrix4(new THREE.Matrix4().makeTranslation(0,-(RIG.fist+0.15),0.035));
return g;
});
}






function propGeo(kind){
return cachedGeo('prop|'+kind,function(){
var b=new Builder(),g;
if(kind==='mic'){
b.add(new THREE.CylinderGeometry(0.014,0.011,0.17,10,1),'#1A1C20',{p:[0,0.02,0]});
b.add(new THREE.SphereGeometry(0.028,12,8),'#3A3D44',{p:[0,0.12,0]});
b.add(new THREE.CylinderGeometry(0.029,0.029,0.012,12,1),'#C8F03C',{p:[0,0.088,0]});
}else if(kind.indexOf('cap')===0){

var cc=isHex(kind.slice(4))?kind.slice(4):'#1B2A4A';
b.add(new THREE.SphereGeometry(0.1,14,7,0,Math.PI*2,0,Math.PI/2),cc,{p:[0,0.03,-0.05],s:[1,0.78,1.08]});
b.add(new THREE.CylinderGeometry(0.1,0.1,0.03,14,1,true),shade(cc,0.82),{p:[0,0.03,-0.05],s:[1,1,1.08]});
b.add(new THREE.CylinderGeometry(0.085,0.085,0.008,12,1,false,-Math.PI/2,Math.PI),shade(cc,0.9),{p:[0,0.018,0.04],s:[1,1,0.8]});
b.add(new THREE.CylinderGeometry(0.022,0.022,0.004,10,1),'#E2B23A',{p:[0,0.07,0.054],r:[70,0,0]});
b.add(new THREE.SphereGeometry(0.011,6,4),shade(cc,0.75),{p:[0,0.108,-0.05]});
}else if(kind==='drinks'){



b.add(new THREE.BoxGeometry(0.05,0.018,0.02),'#1A1C20',{p:[0,0.0,0]});
b.add(new THREE.BoxGeometry(0.012,0.07,0.012),'#1A1C20',{p:[-0.12,0.035,0]});
b.add(new THREE.BoxGeometry(0.012,0.07,0.012),'#1A1C20',{p:[0.12,0.035,0]});
b.add(new THREE.BoxGeometry(0.27,0.012,0.03),'#1A1C20',{p:[0,0.006,0]});
b.add(new THREE.BoxGeometry(0.29,0.11,0.13),'#1B2A4A',{p:[0,0.2,0]});
b.add(new THREE.BoxGeometry(0.294,0.025,0.134),'#C8F03C',{p:[0,0.17,0]});
[-0.1,-0.035,0.035,0.1].forEach(function(x,i){
var z=i%2?0.025: -0.025;
b.add(new THREE.CylinderGeometry(0.026,0.026,0.13,10,1),'#A9D8F2',{p:[x,0.135,z]});
b.add(new THREE.CylinderGeometry(0.014,0.018,0.02,8,1),'#F4F4F2',{p:[x,0.062,z]});
});
}else if(kind==='bottle'){

b.add(new THREE.CylinderGeometry(0.03,0.03,0.17,12,1),'#A9D8F2',{p:[0,0.02,0]});
b.add(new THREE.CylinderGeometry(0.031,0.031,0.05,12,1),'#C8F03C',{p:[0,0.03,0]});
b.add(new THREE.CylinderGeometry(0.016,0.026,0.03,10,1),'#A9D8F2',{p:[0,-0.078,0]});
b.add(new THREE.CylinderGeometry(0.017,0.017,0.025,10,1),'#F4F4F2',{p:[0,-0.104,0]});
}else if(kind==='medal'){


b.add(new THREE.BoxGeometry(0.045,0.15,0.006),'#1B2A4A',{p:[-0.018,0.07,0],r:[0,0,-8]});
b.add(new THREE.BoxGeometry(0.045,0.15,0.006),'#C8F03C',{p:[0.018,0.07,0],r:[0,0,8]});
b.add(new THREE.CylinderGeometry(0.082,0.082,0.012,20,1),'#8A5E12',{p:[0,0.21,0],r:[90,0,0]});
b.add(new THREE.CylinderGeometry(0.075,0.075,0.016,20,1),'#E8B428',{p:[0,0.21,0],r:[90,0,0]});
b.add(new THREE.CylinderGeometry(0.05,0.05,0.018,16,1),'#F2C230',{p:[0,0.21,0],r:[90,0,0]});
}else if(kind==='cert'){

b.add(new THREE.BoxGeometry(0.36,0.27,0.014),'#3A2A1E',{p:[-0.15,0.01,0]});
b.add(new THREE.BoxGeometry(0.32,0.23,0.016),'#F4ECD8',{p:[-0.15,0.01,0]});
b.add(new THREE.BoxGeometry(0.2,0.018,0.018),'#1B2A4A',{p:[-0.15,0.07,0]});
b.add(new THREE.BoxGeometry(0.24,0.01,0.018),'#8A8170',{p:[-0.15,0.02,0]});
b.add(new THREE.BoxGeometry(0.18,0.01,0.018),'#8A8170',{p:[-0.15,-0.01,0]});
b.add(new THREE.CylinderGeometry(0.026,0.026,0.02,12,1),'#C9A24A',{p:[-0.05,-0.065,0],r:[90,0,0]});
}else if(kind==='cheque'){




var cw=0.74,ch=0.34,cx= -(cw/2-0.06),cy=0.04-ch/2;
b.add(new THREE.BoxGeometry(cw,ch,0.014),'#F7F5EE',{p:[cx,cy,0]});
b.add(new THREE.BoxGeometry(cw,0.06,0.018),'#C8F03C',{p:[cx,cy+ch/2-0.03,0]});
b.add(new THREE.BoxGeometry(cw,0.012,0.019),'#1B2A4A',{p:[cx,cy+ch/2-0.066,0]});
b.add(new THREE.BoxGeometry(0.4,0.012,0.018),'#5A6070',{p:[cx-0.1,cy+0.02,0]});
b.add(new THREE.BoxGeometry(0.48,0.012,0.018),'#5A6070',{p:[cx-0.06,cy-0.03,0]});
b.add(new THREE.BoxGeometry(0.2,0.07,0.018),'#1B2A4A',{p:[cx+0.22,cy-0.05,0]});
b.add(new THREE.BoxGeometry(0.15,0.035,0.019),'#F2C230',{p:[cx+0.22,cy-0.05,0]});
b.add(new THREE.BoxGeometry(0.18,0.01,0.018),'#1A1C20',{p:[cx+0.2,cy-0.13,0],r:[0,0,6]});
}else{

var pts=[[0.0,0.0],[0.05,0.0],[0.05,0.02],[0.032,0.03],[0.012,0.05],[0.01,0.1],[0.018,0.12],[0.05,0.15],[0.068,0.2],
[0.074,0.26],[0.07,0.27],[0.0,0.27]].map(function(p){return new THREE.Vector2(p[0],p[1]);});
b.add(new THREE.LatheGeometry(pts,14),function(x,y){return y>0.24&&y<0.255?'#B07A1A':'#F2C230';},{weld:true});
[-1,1].forEach(function(s){
b.add(new THREE.TorusGeometry(0.035,0.008,6,10,Math.PI),'#E8B428',{p:[s*0.074,0.21,0],r:[0,0,s*90]});
});
b.add(new THREE.BoxGeometry(0.12,0.05,0.12),'#2A2320',{p:[0,-0.025,0]});
}
g=b.build();

g.applyMatrix4(new THREE.Matrix4().makeRotationZ(Math.PI));
g.applyMatrix4(new THREE.Matrix4().makeTranslation(kind==='mic'?0.0:0.02,-(RIG.fist+(kind==='mic'?0.02:kind==='trophy'?0.06:0.0)),0.04));
return g;
});
}





function addTemple(b,hs,L,s,from,r,col){
var yEar=L.ey-0.004,hwE=halfWidth(hs,yEar);
var over=[s*(hwE+0.009),yEar+0.018,hs.cz-0.012];
var hook=[s*(hwE+0.002),yEar-0.012,hs.cz-0.042];
b.add(cylBetween(from,over,r,r,4),col);
b.add(cylBetween(over,hook,r,r*0.85,4),col);
}

function addGlasses(b,L,type,helm){
if(!type||type==='none')return;
var hs=L.hs,R=L.R,zF=L.ez+R+0.008,fc='#25211E',t=0.0048,cy=L.ey;
if(type==='sport'){



var ox=L.ex+R*0.45,rr=Math.sqrt((zF-hs.cz+0.004)*(zF-hs.cz+0.004)+ox*ox),hh=R*1.7,wa=helm?40:58;
var lens=new THREE.CylinderGeometry(rr,rr*0.985,hh,18,1,true,-wa*DEG,2*wa*DEG);
b.add(lens,function(x,y){return mix('#2B4A8C','#6FD4F0',clamp((y-cy+hh/2)/hh,0,1)*0.8);},{p:[0,cy-R*0.05,hs.cz]});
b.add(new THREE.CylinderGeometry(rr+0.002,rr+0.002,0.009,18,1,true,-(wa+2)*DEG,2*(wa+2)*DEG),'#C8F03C',{p:[0,cy-R*0.05+hh/2,hs.cz]});
[-1,1].forEach(function(s){
var a=wa*DEG,sx=s*rr*Math.sin(a),sz=hs.cz+rr*Math.cos(a);
addTemple(b,hs,L,s,[sx,cy+R*0.5,sz],0.0035,'#1C1E22');
});
return;
}
if(type==='monocle'){
var mx= -L.ex,gold='#C9A24A';
b.add(new THREE.TorusGeometry(R*1.12,0.0036,4,22),gold,{p:[mx,cy,zF]});

var c0=[mx-R*0.8,cy-R*0.85,zF-0.002],c1=[mx-R*1.5,L.mouthY-0.02,surfaceZ(hs,mx-R*1.5,L.mouthY-0.02)+0.006];
var c2=[mx-R*1.9,L.chinY+0.01,hs.cz+0.03];
b.add(cylBetween(c0,c1,0.0018,0.0018,4),gold);
b.add(cylBetween(c1,c2,0.0018,0.0018,4),gold);
return;
}
var thick=type==='thick',avi=type==='aviators';
if(thick){fc='#141414';t=0.0085;}
if(avi)fc='#C9A24A';
[-1,1].forEach(function(s){
var cx=s*L.ex;
if(type==='round'){
b.add(new THREE.TorusGeometry(R*(helm?1.04:1.1),0.0027,4,20),fc,{p:[cx,cy+(helm?R*0.04:0),zF]});
}else if(avi){


var ad=helm?0.02:0.2,aw=helm?1.16:1.26,ah=helm?0.92:1.1;
var ring=new THREE.TorusGeometry(1,0.0032/R,4,24);
b.add(ring,fc,{p:[cx+s*R*0.08,cy-R*ad,zF],r:[0,0,-s*12],s:[R*aw,R*ah,R]});
var disc=new THREE.CircleGeometry(1,20);
b.add(disc,function(x,y){return mix('#1C1A16','#5A4A2A',clamp((cy-y)/(R*2.2)+0.3,0,1));},
{p:[cx+s*R*0.08,cy-R*ad,zF-0.0015],r:[0,0,-s*12],s:[R*(aw-0.02),R*(ah-0.02),1]});
}else{
var w=R*(thick?1.2:1.25),h=R*(thick?0.98:0.9);
b.add(box(w*2+t,t,t),fc,{p:[cx,cy+h,zF]});
b.add(box(w*2+t,t,t),fc,{p:[cx,cy-h,zF]});
b.add(box(t,h*2,t),fc,{p:[cx-w,cy,zF]});
b.add(box(t,h*2,t),fc,{p:[cx+w,cy,zF]});
if(type==='shades')b.add(box(w*2,h*2,0.004),'#131820',{p:[cx,cy,zF-0.002]});
}
var outerX=s*(L.ex+R*(type==='round'?(helm?1.08:1.18):avi?1.3:thick?1.2:1.3));
addTemple(b,hs,L,s,[outerX,cy+R*0.3,zF],thick?0.0045:0.003,fc);
});
b.add(box(Math.max(0.01,2*(L.ex-R*1.2))+0.004,t,t),fc,{p:[0,L.ey+R*0.25,zF]});
if(avi)b.add(box(Math.max(0.01,2*(L.ex-R*0.9)),0.003,0.003),fc,{p:[0,L.ey+R*0.72,zF]});
}







function addZinc(b,a,L,res,nz){
var z=a.zinc,hs=L.hs,col=z.color,st=z.style|0,R=L.R;
b.add(sphere(1,res.nose[0],res.nose[1]),col,{p:[0,L.noseY,nz-0.0052],r:[-8,0,0],s:[0.0182,0.0222,0.0097],nrm:softenNormals(0.55,0,0.3,0.95)});
b.add(surfaceSeg(hs,[0,L.noseY+0.014],[0,L.ey+0.004],0.0085,0.006,0.0026),col,{flat:true});
if(st<1)return;

function smear(A,B,th){
var P1=[A[0]+(B[0]-A[0])*0.38,A[1]+(B[1]-A[1])*0.38],P2=[A[0]+(B[0]-A[0])*0.72,A[1]+(B[1]-A[1])*0.72];
b.add(surfaceSeg(hs,A,P1,th*0.78,0.006,0.0024),col,{flat:true});
b.add(surfaceSeg(hs,P1,P2,th,0.006,0.0024),col,{flat:true});
b.add(surfaceSeg(hs,P2,B,th*0.55,0.006,0.0024),col,{flat:true});
}
[-1,1].forEach(function(s){
var yA=L.ey-R*1.5,yB=L.ey-R*1.3,hw=halfWidth(hs,yB)*0.86;
var xB=Math.min(L.ex+R*0.6,hw);
smear([s*0.036,yA],[s*xB,yB],0.0115);
if(st>=2)smear([s*0.05,yA-0.0155],[s*(xB-0.008),yB-0.0145],0.0072);
});
}


function helmetPartGeo(a,L,hatCol,extra,quality,mode){
var res=resFor(quality);
var ex={grille:extra&&extra.grille,pattern:extra&&extra.pattern,accent:extra&&extra.accent,novelty:extra&&extra.novelty,_splitMode:mode};
var key='hpart|'+mode+'|'+a.headShape+'|'+a.eyes.size+'|'+hatCol+'|'+(ex.grille||'')+'|'+(ex.pattern||'')+'|'+(ex.accent||'')+'|'+(ex.novelty||0)+'|'+resTag(res);
return cachedGeo(key,function(){
var b=new Builder();
addHeadwear(b,a,L,'helmet',hatCol,ex,res);
return b.build();
});
}
function headGeo(a,L,hw,hatCol,buildW,extra,quality){
var res=resFor(quality);
return cachedGeo(headKey(a,hw,hatCol,buildW,extra,res),function(){
var b=new Builder(),S=headSteps(b,a,L,hw,hatCol,buildW,extra,res);
for(var i=0;i<S.length;i++)S[i]();
return b.build();
});
}
function headKey(a,hw,hatCol,buildW,extra,res){
var far=farRes(res);

return'head|'+JSON.stringify([a.skin,a.headShape,a.hair,a.hairColor,a.facialHair,a.glasses,a.eyes.bags,a.eyes.size,a.eyes.bloodshot,hw,hatCol,buildW,
extra&&extra.grille,extra&&extra.pattern,extra&&extra.accent,(extra&&extra.novelty)||0,resTag(res),
far?[a.eyes.lid,a.eyes.pupil,a.brows,a.browColor,a.mouth]:0,a.lines||0,a.temples||0,a.recede||0,a.zinc&&res.band?a.zinc.color+a.zinc.style:0].concat(a.g==='f'?['f']:[],extra&&extra.band?['band:'+extra.band]:[],extra&&extra.style?['style:'+extra.style+(extra.styleCol||'')]:[],extra&&extra._skipHelmet?['skh']:[]));
}



function headSteps(b,a,L,hw,hatCol,buildW,extra,res){
var hs=L.hs,skin=a.skin,far=farRes(res),S=[];
S.push(function(){
b.add(skullGeo(hs,1,res.skull[0],res.skull[1]),function(x,y){return skinAt(skin,hs,y);},{weld:true,nrm:liftFaceNormals});
});
S.push(function(){
addEyeWhites(b,L,clamp(a.eyes.bloodshot||0,0,1),res);
});
S.push(function(){
if(res.band)addEyeDecals(b,a,L,res);
if(res.band&&a.lines>0)addAgeLines(b,a,L);
});
S.push(function(){
var nr=0.06*Math.sqrt(buildW);
b.add(cylBetween([0,-0.085,-0.014],[0,hs.cy-0.07,-0.014],nr,nr*0.95,10),shade(skin,0.88),{weld:true});

var nz=surfaceZ(hs,0,L.noseY);
b.add(sphere(1,res.nose[0],res.nose[1]),shade(skinAt(skin,hs,L.noseY),0.99),{p:[0,L.noseY,nz-0.0048],r:[-8,0,0],s:[0.0176,0.021,0.0098],
nrm:softenNormals(0.62,0,0.3,0.95)});
if(a.zinc&&res.band)addZinc(b,a,L,res,nz);
[-1,1].forEach(function(s){
b.add(sphere(1,res.ear[0],res.ear[1]),shade(skin,0.9),{p:[s*(halfWidth(hs,L.ey-0.01)-0.004),L.ey-0.014,hs.cz-0.012],r:[0,s*22,0],s:[0.015,0.036,0.026]});
});
});
S.push(function(){
var hc=a.hairColor||'#3B2A1E',fh=a.facialHair;
if(fh==='stubble'&&res.stub){

var stub=mix(shade(skin,0.72),hc,0.34),k=1;
var topF=L.mouthY+0.03,topS=L.ey-0.022;
b.add(headDecal(hs,88,178,-118,118,res.stub[0],res.stub[1],0.0011,function(x,y,z){
var side=U.smoothstep(0.035,0.1,Math.abs(x));
var top=lerp(topF,topS,side);
var w=U.smoothstep(top+0.004,top-0.018,y);
w*=U.smoothstep(hs.cz-0.045,hs.cz+0.0,z);
w*=0.5+0.5*hash3(x,y,z);
return mix(skinAt(skin,hs,y),stub,clamp(w*0.85*k,0,1));
}),null,{nrm:liftFaceNormals});
}
if(fh==='beard'||fh==='long_beard'){
b.add(skullGeo(hs,1.05,14,8,0.6*Math.PI,0.4*Math.PI,Math.PI/2-0.46*Math.PI,0.92*Math.PI),hc,{weld:true});
b.add(facePatch(hs,0,L.mouthY+0.016,0.046,0.014,0.008,12,0.004),shade(hc,0.95),{weld:true});
if(fh==='long_beard')addLongBeard(b,hs,L,hc,res);
}else if(fh==='boxed'){

b.add(jawShell(hs,{ph:94,np:far?8:18,nt:far?3:6,top:edgeFn(BOXED_TOP),bot:function(){return 176;},
scale:function(ph,th){return 1.034+0.024*U.smoothstep(132,158,th)*(1-Math.abs(ph)/110);}}),hc,{weld:true});
b.add(facePatch(hs,0,L.mouthY+0.0155,0.04,0.0115,0.0065,12,0.003),shade(hc,0.95),{weld:true});
}else if(fh==='chinstrap'){

b.add(jawShell(hs,{ph:94,np:far?8:18,nt:3,top:edgeFn(STRAP_TOP),bot:edgeFn(STRAP_BOT),scale:function(){return 1.036;}}),hc,{weld:true});
}else if(fh==='goatee'){

b.add(facePatch(hs,0,L.mouthY-0.012,0.039,0.044,0.004,16,0.002,null,3),hc,{weld:true});
}else if(fh==='mustache'){
addMustache(b,hs,L.mouthY,hc);
}else if(fh==='handlebar'){
addHandlebar(b,hs,L.mouthY,hc);
}
});
S.push(function(){

var hatOn= !!(hw&&hw!=='none'&&hw!=='headband');
addHair(b,a,L,hatOn,res,hw);
});
S.push(function(){
if(hw&&hw!=='none'&& !(hw==='helmet'&&extra&&extra._skipHelmet))addHeadwear(b,a,L,hw,hatCol,extra,res);
});
S.push(function(){
addGlasses(b,L,a.glasses,hw==='helmet');
if(far)addStaticFace(b,a,L,hw,res);
});
return S;
}

function arraysGeo(t,xf){
var P=new Float32Array(t.pos),N=new Float32Array(t.nor),p=[0,0,0],q=[0,0,0];
if(xf){
for(var i=0;i<t.n*3;i+=3){
p[0]=P[i];p[1]=P[i+1];p[2]=P[i+2];q[0]=N[i];q[1]=N[i+1];q[2]=N[i+2];
xf(p,q);
P[i]=p[0];P[i+1]=p[1];P[i+2]=p[2];N[i]=q[0];N[i+1]=q[1];N[i+2]=q[2];
}
}
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.BufferAttribute(P,3));
g.setAttribute('normal',new THREE.BufferAttribute(N,3));
g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(t.col),3));
return g;
}
function rotX3(v,c,s){var y=v[1],z=v[2];v[1]=y*c-z*s;v[2]=y*s+z*c;}




function addStaticFace(b,a,L,hw,res){
var lidT=lidTemplate(L,a.skin,a.eyes.bloodshot,LID_TILT[a.brows]||0,res);
var lid=clamp(a.eyes.lid,0,LID_MAX);
var ang= -Math.asin(clamp(1-2*lid,-1,1)),c=Math.cos(ang),s=Math.sin(ang);
b.add(arraysGeo(lidT,function(p,n){rotX3(p,c,s);p[1]+=L.ey;p[2]+=L.ez;rotX3(n,c,s);}),null);

var down=Math.max(0.17,-pupilCeiling(lid,a.eyes.pupil));
var pt=pupilTemplate(L.R,a.eyes.pupil,res.pupil),pc=Math.cos(down),ps=Math.sin(down);
[-1,1].forEach(function(sx){
b.add(arraysGeo(pt,function(p,n){rotX3(p,pc,ps);rotX3(n,pc,ps);p[0]+=sx*L.ex;p[1]+=L.ey;p[2]+=L.ez;}),null);
});
b.add(featuresGeo(a,L,'neutral',mouthLiftFor(a.facialHair),hatBrimY(L.hs,hw)).clone(),null);
}

function addMustache(b,hs,mouthY,hc){
var y=mouthY+0.0135;
b.add(surfaceSeg(hs,[-0.021,y+0.001],[0.021,y+0.001],0.0135,0.014,0.0055),hc,{weld:true});
[-1,1].forEach(function(s){
b.add(surfaceSeg(hs,[s*0.019,y+0.001],[s*0.037,y-0.009],0.0115,0.013,0.005),shade(hc,0.92),{weld:true});
});
}

function addHandlebar(b,hs,mouthY,hc){
var y=mouthY+0.0145;
b.add(surfaceSeg(hs,[-0.021,y+0.0015],[0.021,y+0.0015],0.018,0.016,0.0062),hc,{weld:true});
[-1,1].forEach(function(s){
b.add(surfaceSeg(hs,[s*0.019,y+0.0005],[s*0.041,y-0.005],0.015,0.014,0.0054),shade(hc,0.95),{weld:true});
b.add(surfaceSeg(hs,[s*0.039,y-0.005],[s*0.053,y+0.006],0.012,0.012,0.0048),shade(hc,0.9),{weld:true});
b.add(surfaceSeg(hs,[s*0.0525,y+0.005],[s*0.048,y+0.018],0.009,0.01,0.0044),shade(hc,0.86),{weld:true});
});
}


var BOXED_TOP=[[0,117],[20,121],[40,114],[62,103],[80,96],[94,93]];
var STRAP_TOP=[[0,140],[30,137],[55,124],[74,108],[86,96],[94,93]];
var STRAP_BOT=[[0,164],[30,161],[55,151],[74,138],[86,124],[94,118]];





function jawShell(hs,o){
var np=o.np,nt=o.nt,grid=[],i,j,C=[hs.cx,hs.cy-0.02,hs.cz],pos=[];
function pt(ph,th,sc){
var t=th*DEG,p=ph*DEG;
return headPoint(hs,Math.sin(t)*Math.sin(p),Math.cos(t),Math.sin(t)*Math.cos(p),sc);
}
for(i=0;i<=np;i++){
var ph=lerp(-o.ph,o.ph,i/np),t0=o.top(ph),t1=o.bot(ph),col=[];
for(j=0;j<=nt;j++){var th=lerp(t0,t1,j/nt);col.push(pt(ph,th,o.scale(ph,th)));}
col.skin=pt(ph,t0,0.985);
grid.push(col);
}
for(i=0;i<np;i++){
for(j=0;j<nt;j++){
triAway(pos,grid[i][j],grid[i+1][j],grid[i+1][j+1],C,true);
triAway(pos,grid[i][j],grid[i+1][j+1],grid[i][j+1],C,true);
}

var A=grid[i][0],B=grid[i+1][0],As=grid[i].skin,Bs=grid[i+1].skin;
var below=[(grid[i][1][0]+grid[i+1][1][0])/2,(grid[i][1][1]+grid[i+1][1][1])/2-0.01,(grid[i][1][2]+grid[i+1][1][2])/2];
triAway(pos,A,B,Bs,below,true);
triAway(pos,A,Bs,As,below,true);
}
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
g.computeVertexNormals();
return g;
}

function addLongBeard(b,hs,L,hc,res){
var seg=farRes(res)?(res===RES.tiny?5:6):9;
var prof=[[0.006,-0.105],[0.022,-0.092],[0.034,-0.066],[0.043,-0.034],[0.046,-0.004],[0.04,0.018],[0.02,0.03],[0.001,0.034]];
var z0=surfaceZ(hs,0,L.chinY+0.03);
b.add(lathe(prof,seg,0.58),shade(hc,0.97),{p:[0,L.chinY+0.012,z0*0.62],r:[-16,180/seg,0],weld:true});
}
function mouthLiftFor(fh){
return(fh==='beard'||fh==='long_beard')?0.011:fh==='boxed'?0.0095:
(fh==='goatee'||fh==='mustache'||fh==='handlebar')?0.01:fh==='stubble'?0.004:0.0025;
}






var RIG={
/* Realistic adult cricketer proportions (~1:7.4 head-to-body ratio, leg sum = 0.98 = hipsY) */
hipsY:0.98,spineY:0.05,chestY:0.10,neckY:0.338,headY:0.0,headScale:0.95,
shoulderX:0.194,shoulderY:0.30,upperArm:0.31,lowerArm:0.27,fist:0.048,
hipX:0.088,hipY:-0.055,upperLeg:0.445,lowerLeg:0.39,ankle:0.09
};
var BUILDS={
thin:{w:0.86,limb:0.84,belly:0.96},
average:{w:1.0,limb:1.0,belly:1.0},
stocky:{w:1.17,limb:1.16,belly:1.12},



tall:{w:0.94,limb:0.86,belly:0.9},
heavy:{w:1.28,limb:1.24,belly:1.14}
};
var WILLOW='#E2C28A',GRIP='#1C1C20',PAD='#F3F1EA',GLOVE='#F1EFE8',SHOE='#F0EFEA';
var UMPIRE_KIT={shirt:'#F2EFE6',trousers:'#2A2D35',accent:'#1E2026',helmet:'#20242C',cap:'#F2EFE6',shoe:'#1D1D21'};
var UMP_STYLES=['coat','sweater','shirt'];
var DEFAULT_KIT={shirt:'#2E6FD8',trousers:'#EFEDE4',accent:'#F4C430',helmet:'#1C3F94',cap:'#1C3F94'};









var OUTFIT_TOPS=['tee','polo','vest','longtee','hoodie','cardigan','kurta','school','rash','jumper','gown'];
var OUTFIT_LEGS=['trousers','shorts','knee','lungi'];
var OUTFIT_FEET=['trainers','school','socks','bare','chappals','slippers','sandals'];
var OUTFIT_HATSTYLES={santa:1,witch:1};
var OUTFIT_COLS=['layer','inner','sock','tie','stripe','towel','towel2'];
function normOutfit(o){
var r={top:oneOf(o.top,OUTFIT_TOPS,'tee'),legs:oneOf(o.legs,OUTFIT_LEGS,'trousers'),feet:oneOf(o.feet,OUTFIT_FEET,'trainers'),
hat:FIELD_HEADWEAR.indexOf(o.hat)>=0?o.hat:'none',print:o.print==='stripes'||o.print==='hoop'||o.print==='gulal'?o.print:'plain',
sockH:o.sockH==='calf'?'calf':'ankle'};
if(OUTFIT_HATSTYLES[o.hatStyle]&&(r.hat==='beanie'||r.hat==='sunhat')){r.hatStyle=o.hatStyle;if(isHex(o.hatCol))r.hatCol=o.hatCol;}
for(var i=0;i<OUTFIT_COLS.length;i++)if(isHex(o[OUTFIT_COLS[i]]))r[OUTFIT_COLS[i]]=o[OUTFIT_COLS[i]];
if(r.print==='gulal')r.gulal=1+(Math.abs(Math.floor(+o.gulal||0))%97);
return r;
}
function outfitKey(o){
var s=o.top+','+o.legs+','+o.feet+','+o.print+(o.gulal?':'+o.gulal:'')+','+o.sockH;
for(var i=0;i<OUTFIT_COLS.length;i++)s+=','+(o[OUTFIT_COLS[i]]||'');
return s;
}
var OPEN_TOPS={cardigan:1,gown:1},LONG_TOPS={longtee:1,hoodie:1,cardigan:1,kurta:1,rash:1,jumper:1,gown:1};

function outfitSleeve(o,kit){
if(o.top==='vest')return{upper:'none',kit:kit,fore:null};
var col=OPEN_TOPS[o.top]&&o.layer?o.layer:kit.shirt;
if(LONG_TOPS[o.top])return{upper:true,kit:{shirt:col,accent:col},fore:col};
return{upper:false,kit:{shirt:col,accent:o.top==='polo'?kit.accent:shade(col,0.88)},fore:null};
}

function outfitCoat(o,kit){
if(o.top==='kurta')return kit.shirt;
if(o.top==='gown')return o.layer||kit.shirt;
if(o.legs==='lungi')return{c:kit.trousers,check:true};
return null;
}

function dressFor(a,role,kit){
var umpire=role==='umpire',fit= !umpire&&kit.outfit?kit.outfit:null,vest=kit.vest&& !umpire?kit.vest:null;
var d={fit:fit,vest:vest,pads: !fit&&(role==='batter'||role==='keeper'),
hand:fit?'bare':role==='batter'?'glove':role==='keeper'?'keeper':'bare',
coat:umpire?true:fit?outfitCoat(fit,kit):null,
sleeve:umpire?kit.shirt:null,longSleeve:umpire,armKit:umpire||vest?kit:sleeveKit(kit,kitDesign(kit)),
legs:fit?{skin:a.skin,legs:fit.legs,sock:fit.sock||null,sockH:fit.sockH,feet:fit.feet}:null};
if(fit&& !vest){var sl=outfitSleeve(fit,kit);d.longSleeve=sl.upper;d.armKit=sl.kit;d.sleeve=sl.fore;}
return d;
}

function pelvisGeo(bd,kit,coat,q){
var res0=resFor(q),far=farRes(res0),segP=far?(res0===RES.tiny?6:10):18;

var coatCol=coat===true?kit.shirt:isHex(coat)?coat:coat&&isHex(coat.c)?coat.c:null,check= !!(coat&&coat.check);
var key='pelvis|'+bd.w+'|'+bd.belly+'|'+bd.limb+'|'+kit.trousers+'|'+(coatCol||'')+(coat!==true&&coatCol?'|h':'')+(check?'|chk':'')+(far?'|'+resTag(res0):'');
return cachedGeo(key,function(){
var b=new Builder(),w=bd.w*bd.belly,tr=kit.trousers,belt=coat===true|| !coat?shade(kit.trousers,0.55):tr;



var hx=RIG.hipX*Math.sqrt(w),thighR=0.062*bd.limb*bd.belly;
var rb=Math.max(0.153*w,hx+thighR+0.007),rw=Math.min(rb,0.162*w-0.018);

var zf=function(y){return lerp(0.7,0.9,U.smoothstep(-0.1,-0.04,y));};
if(coatCol&&coat!==true)zf=function(){return 0.68;};
b.add(latheC([[0,-0.132,tr],[rb*0.6,-0.146,tr],[rb*0.99,-0.162,tr],[rb+0.003,-0.13,tr],[rb+0.003,-0.085,tr],
[rw,-0.05,tr],[rw,-0.05,belt],[rw-0.001,-0.022,belt],[rw-0.001,-0.022,tr],
[0.144*w,0.015,tr],[0.138*w,0.052,tr],[0.125*w,0.078,tr],[0.07*w,0.092,tr],[0,0.096,tr]],segP,zf),null);
if(!far&&(coat===true||!coat)){
b.add(box(0.036,0.020,0.010),'#C8CDD4',{p:[0,-0.036,rw*zf(-0.036)+0.001],weld:true});
b.add(box(0.020,0.012,0.012),shade(belt,0.75),{p:[0,-0.036,rw*zf(-0.036)+0.002],weld:true});
}
if(check){

var dk=shade(coatCol,0.72),lt=mix(coatCol,'#F2F0EA',0.35),segL=far?10:16;
var chk=function(x,y,z){var a=Math.floor((Math.atan2(x,z)+Math.PI)/(Math.PI/6)),r=Math.floor((y+0.3)/0.066);return(a+r)%2?(r%3===1?lt:coatCol):dk;};
b.add(lathe([[0.19*w,-0.3],[0.186*w,-0.234],[0.183*w,-0.168],[0.179*w,-0.102],[0.172*w,-0.036],[0.165*w,0.03],[0.158*w,0.1]],segL,0.76),chk,{flat:true,faceColor:true});
b.add(lathe([[0.152*w,0.1],[0.17*w,-0.08],[0.184*w,-0.3]],10,0.74),shade(coatCol,0.6),{flat:true});
}else if(coatCol){
b.add(lathe([[0.19*w,-0.3],[0.176*w,-0.08],[0.158*w,0.1]],10,0.76),coatCol,{flat:true});
b.add(lathe([[0.152*w,0.1],[0.17*w,-0.08],[0.184*w,-0.3]],10,0.74),shade(coatCol,0.8),{flat:true});
}
if(coatCol){



var lid=check?shade(coatCol,0.6):shade(coatCol,0.8);
b.add(lathe([[0,0.097],[0.1525*w,0.097]],10,0.74),lid,{flat:true});
b.add(lathe([[0.158*w,0.1],[0,0.1]],check?segL:10,0.76),shade(coatCol,0.5),{flat:true});
b.add(lathe([[0.17*w,-0.2995],[0.19*w,-0.2995]],check?segL:10,0.76),lid,{flat:true});
}
return b.build();
});
}


var YOKE_Z=0.62;
function yokeProfile(w){return[[0.17*w,0.24],[0.166*w,0.285],[0.146*w,0.325],[0.094*w,0.352],[0.062,0.362]];}

function profileR(prof,y){
if(y<=prof[0][1])return prof[0][0];
for(var i=1;i<prof.length;i++){
if(y<=prof[i][1])return lerp(prof[i-1][0],prof[i][0],(y-prof[i-1][1])/(prof[i][1]-prof[i-1][1]));
}
return prof[prof.length-1][0];
}






var VEST_TOP={side:0.35,front:0.292,back:0.33};
function vestGeo(w,be,far,zFn){
var seg=far?10:18,up=far?3:5,OFF=0.014;
var body=[[0.158*w*be+0.018,-0.1],[0.143*w*be+0.017,-0.04],[0.15*w*be+0.016,0.06],
[0.163*w+0.016,0.17],[0.168*w+0.015,0.265]];
var yoke=yokeProfile(w);
var y0=body[body.length-1][1],rows=body.length+up+1,cols=seg+1;
var pos=new Float32Array(rows*cols*3),idx=[],i,j,k=0;
for(i=0;i<cols;i++){
var phi=i/seg*Math.PI*2,sn=Math.sin(phi),cs=Math.cos(phi);
var top=VEST_TOP.side-(VEST_TOP.side-VEST_TOP.front)*U.smoothstep(0.64,0.95,cs)-
(VEST_TOP.side-VEST_TOP.back)*U.smoothstep(0.64,0.95,-cs);
for(j=0;j<rows;j++){
var r,y,zk;
if(j<body.length){r=body[j][0];y=body[j][1];zk=zFn(y);}
else{

var yy=j<rows-1?lerp(y0,top,(j-body.length+1)/up):top;
var ry=profileR(yoke,yy);
if(j===rows-1){r=ry;y=yy;zk=YOKE_Z;}
else{
var d=(profileR(yoke,yy+0.012)-profileR(yoke,yy-0.012))/0.024,nl=Math.sqrt(1+d*d);
r=ry+OFF/nl;y=yy-OFF*d/nl;zk=zFn(y);
}
}
pos[k++]=r*sn;pos[k++]=y;pos[k++]=r*cs*zk;
}
}
for(i=0;i<seg;i++){
for(j=0;j<rows-1;j++){
var a=j+i*rows,b2=j+(i+1)*rows,c=j+1+(i+1)*rows,dd=j+1+i*rows;
idx.push(a,b2,dd,b2,c,dd);
}
}
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.BufferAttribute(pos,3));
g.setIndex(idx);
g.computeVertexNormals();
return g;
}






var KIT_DESIGNS=['panels','sides','hoop','sash','yoke','chevron','fade','stripes','classic','halves','whites'];
function kitDesign(kit){return kit&&KIT_DESIGNS.indexOf(kit.design)>=0?kit.design:'panels';}
function kitLum(hex){var c=hexToRgb(hex);return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2];}
function kitTrim(kit){return isHex(kit.trim)?kit.trim:kitLum(kit.shirt)>0.55?'#16181D':'#F7F5EF';}
function kitFar(a,b){var x=hexToRgb(a),y=hexToRgb(b);return Math.abs(x[0]-y[0])+Math.abs(x[1]-y[1])+Math.abs(x[2]-y[2])>0.32;}





function kitPattern(design,kit,far){
var S=kit.shirt,A=kit.accent,T=kitTrim(kit),p=kitPatternNear(design,S,A,T);
if(!p|| !far||p.cuts.length!==4&&design!=='whites')return p;
if(design==='whites')return{f:p.f,cuts:[p.cuts[0],p.cuts[2]],cols:[S,A,S]};
return{f:p.f,cuts:[(p.cuts[0]+p.cuts[1])/2,(p.cuts[2]+p.cuts[3])/2],cols:[S,A,S]};
}
function kitPatternNear(design,S,A,T){
if(design==='hoop')return{f:function(x,y){return y;},cuts:[0.028,0.04,0.13,0.142],cols:[S,T,A,T,S]};
if(design==='sash'){

var k=1.15,r=Math.sqrt(1+k*k),c0=0.07,hw=0.04*r,t=0.011*r;
return{f:function(x,y){return y+k*x;},cuts:[c0-hw-t,c0-hw,c0+hw,c0+hw+t],cols:[S,T,A,T,S]};
}

if(design==='yoke')return{f:function(x,y){return y;},cuts:[0.205,0.219],cols:[S,T,A]};
if(design==='chevron')return{f:function(x,y){return y-0.85*Math.abs(x);},cuts:[0.022,0.034,0.084,0.096],cols:[S,T,A,T,S]};
if(design==='stripes')return{f:function(x){return x;},cuts:[-0.11,-0.066,-0.022,0.022,0.066,0.11],cols:[S,A,S,A,S,A,S]};
if(design==='halves')return{f:function(x){return x;},cuts:[0],cols:[S,A]};
if(design==='classic')return{f:function(x,y){return y;},cuts:[-0.166],cols:[T,S]};


if(design==='whites')return{f:function(x,y,z){return y-1.7*Math.abs(x)+Math.min(0,z-0.03)*25;},cuts:[0.2,0.216,0.228],cols:[S,A,T,S]};
return null;
}

function sleeveKit(kit,design){
if(design==='panels'||design==='whites')return kit;
var T=kitTrim(kit),sl=design==='yoke'?kit.accent:kit.shirt;
var hem=design==='hoop'||design==='classic'||design==='yoke'||design==='halves'?T:kit.accent;
return sl===kit.shirt&&hem===kit.accent?kit:{shirt:sl,accent:hem};
}

function legStripe(kit){
if(kit.outfit)return kit.outfit.stripe||null;
var d=kitDesign(kit);
if(d==='whites')return null;
var c=d==='classic'?kitTrim(kit):kit.accent;
if(c&& !kitFar(c,kit.trousers))c=kitFar(kitTrim(kit),kit.trousers)?kitTrim(kit):null;
return c;
}


function addLegStripe(b,prof,st,y0,y1){
var pts=[];
for(var i=0;i<prof.length;i++)if(prof[i][1]>=y0-1e-6&&prof[i][1]<=y1+1e-6)pts.push([prof[i][0]*1.012,prof[i][1]]);
if(pts.length<2)return;
[Math.PI/2,Math.PI*1.5].forEach(function(ph){b.add(lathe(pts,1,1,ph-0.24,0.48),st);});
}




function paintBands(geo,pat,split){
var src=geo.index?geo.toNonIndexed():geo;
var P=src.attributes.position.array,N=src.attributes.normal.array,tris=[],i,j,t;
for(i=0;i+8<P.length;i+=9){
t=[];
for(j=0;j<9;j+=3)t.push([P[i+j],P[i+j+1],P[i+j+2],N[i+j],N[i+j+1],N[i+j+2],pat.f(P[i+j],P[i+j+1],P[i+j+2])]);
tris.push(t);
}
if(src!==geo)src.dispose();
if(split!==false)for(var c=0;c<pat.cuts.length;c++)tris=cutTris(tris,pat.cuts[c]);
var n=tris.length,pos=new Float32Array(n*9),nor=new Float32Array(n*9),col=new Float32Array(n*9),k=0;
for(i=0;i<n;i++){
t=tris[i];
var d=(t[0][6]+t[1][6]+t[2][6])/3,band=0;
while(band<pat.cuts.length&&d>pat.cuts[band])band++;
var cb=pat.cols[band],cl=lin(typeof cb==='function'?cb((t[0][0]+t[1][0]+t[2][0])/3,(t[0][1]+t[1][1]+t[2][1])/3,(t[0][2]+t[1][2]+t[2][2])/3):cb);
for(j=0;j<3;j++,k+=3){
var v=t[j];
pos[k]=v[0];pos[k+1]=v[1];pos[k+2]=v[2];
nor[k]=v[3];nor[k+1]=v[4];nor[k+2]=v[5];
col[k]=cl.r;col[k+1]=cl.g;col[k+2]=cl.b;
}
}
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.BufferAttribute(pos,3));
g.setAttribute('normal',new THREE.BufferAttribute(nor,3));
g.setAttribute('color',new THREE.BufferAttribute(col,3));
return g;
}

function cutTris(tris,c){
var out=[];
for(var i=0;i<tris.length;i++){
var t=tris[i],above=0,below=0;
for(var j=0;j<3;j++){if(t[j][6]>c+1e-7)above++;else if(t[j][6]<c-1e-7)below++;}
if(!above|| !below){out.push(t);continue;}
clipSide(t,c,1,out);
clipSide(t,c,-1,out);
}
return out;
}
function clipSide(t,c,s,out){
var poly=[];
for(var j=0;j<3;j++){
var a=t[j],b=t[(j+1)%3],ia=(a[6]-c)*s>=0,ib=(b[6]-c)*s>=0;
if(ia)poly.push(a);
if(ia!==ib){
var u=(c-a[6])/(b[6]-a[6]),nx=a[3]+(b[3]-a[3])*u,ny=a[4]+(b[4]-a[4])*u,nz=a[5]+(b[5]-a[5])*u;
var l=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;
poly.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u,nx/l,ny/l,nz/l,c]);
}
}
for(var k=1;k+1<poly.length;k++)out.push([poly[0],poly[k],poly[k+1]]);
}

function addPainted(b,geo,pat,split){
weldNormals(geo);
b.add(paintBands(geo,pat,split),null);
geo.dispose();
}


var GULAL_COLS=['#FF3D8B','#2EC24A','#FFD21F','#2A7BFF','#FF7A1A','#9A3CFF','#E0218A'];
function gulalSpots(n){
var s=(n*2654435761)>>>0,out=[];
function r(){s=(s*1103515245+12345)>>>0;return((s>>>8)&0xffff)/65536;}
for(var i=0;i<7;i++)out.push([(r()-0.5)*2*Math.PI,-0.16+r()*0.46,0.045+r()*0.05,GULAL_COLS[(n+i*3)%GULAL_COLS.length]]);
return out;
}

function outfitTorso(bd,kit,o,skin,res0){
var far=farRes(res0),tiny=res0===RES.tiny,seg=far?(tiny?6:10):18,b=new Builder(),w=bd.w,be=bd.belly;
var S=kit.shirt,top=o.top,open= !!OPEN_TOPS[top],L=open&&o.layer?o.layer:S,I=o.inner||'#F2F0EA';
var tz=function(y){return lerp(0.95,0.62,U.smoothstep(-0.1,0.07,y));};
var body=[[0.162*w*be,-0.182],[0.157*w*be,-0.16],[0.15*w*be,-0.1],[0.143*w*be,-0.05],[0.15*w*be,0.06],[0.163*w,0.17],[0.17*w,0.24]];
var yoke=yokeProfile(w);

function frontZ(y,x){var r=y<0.24?profileR(body,y):profileR(yoke,y);x=x||0;return Math.sqrt(Math.max(0,r*r-x*x))*(y<0.24?tz(y):YOKE_Z);}
function opening(x,y){return Math.abs(x)<(top==='gown'?0.012:0.02)+Math.max(0,y+0.03)*(top==='gown'?0.36:0.26)*w;}
function colAt(x,y,z,isYoke){
var zz=z/(isYoke?YOKE_Z:tz(y)),s=Math.abs(x)/(Math.sqrt(x*x+zz*zz)||1);
if(open&&z>0&&opening(x,y))return I;
if(top==='vest'){
if(isYoke&&(Math.abs(x)>0.072*w||(z>0&&Math.abs(x)<0.052&&y>0.3)))return skin;
if(!isYoke&&y>0.15&&s>0.82)return skin;
}
if(top==='rash'&&s>0.9&&y<0.2)return kit.accent;
if((top==='jumper'||top==='hoodie')&& !isYoke&&y< -0.148)return shade(S,0.84);
if(top==='gown'&& !isYoke&&y> -0.075&&y< -0.035)return shade(L,0.78);
if(gul){for(var g=0;g<gul.length;g++){var sp=gul[g],da=Math.atan2(x,z)-sp[0];da-=Math.round(da/(2*Math.PI))*2*Math.PI;if(da*da*0.024+(y-sp[1])*(y-sp[1])<sp[2]*sp[2])return sp[3];}}
return L;
}


var gul=o.print==='gulal'?gulalSpots(o.gulal||1):null;
var pr=o.print!=='plain'&&o.print!=='gulal'&& !open&&top!=='vest'?kitPattern(o.print==='hoop'?'hoop':'stripes',kit,far):null;
if(pr){
addPainted(b,latheZ(body,seg,tz),pr,!tiny);
addPainted(b,lathe(yoke,seg,YOKE_Z),pr,!tiny);
}else{
b.add(latheZ(body,seg,tz),function(x,y,z){return colAt(x,y,z,false);},{weld:true,faceColor:true});
b.add(lathe(yoke,seg,YOKE_Z),function(x,y,z){return colAt(x,y,z,true);},{weld:true,faceColor:true});
}
addShirtLining(b,body,w,seg,tz,L);

if(top!=='vest'){
var collar=new THREE.TorusGeometry(0.066*Math.sqrt(w),top==='school'||top==='polo'?0.015:0.012,5,12);
collar.rotateX(Math.PI/2);
b.add(collar,top==='polo'?kit.accent:open?I:top==='school'?S:shade(S,0.86),{p:[0,0.35,0.004],s:[1,1,0.9]});
}
if(tiny)return b.build();
var fz;
if(top==='polo'||top==='kurta'){
fz=frontZ(0.29);
b.add(box(0.026,top==='kurta'?0.13:0.08,0.005),shade(S,0.84),{p:[0,top==='kurta'?0.27:0.3,fz+0.002],r:[-14,0,0],flat:true});
if(!far)[0.315,0.28,0.245].slice(0,top==='kurta'?3:2).forEach(function(y){b.add(sphere(0.0055,6,4),top==='kurta'?shade(S,0.62):'#F2F0EA',{p:[0,y,frontZ(y)+0.006]});});
}
if(top==='school'&&o.tie){
fz=frontZ(0.31);
b.add(box(0.03,0.026,0.014),shade(o.tie,0.86),{p:[0.004,0.31,fz+0.006],r:[-14,0,6],flat:true});
b.add(box(0.036,0.19,0.006),o.tie,{p:[0.012,0.19,frontZ(0.19)+0.006],r:[-4,0,5],flat:true});
if(!far)[-1,1].forEach(function(sg){b.add(box(0.034,0.012,0.026),S,{p:[sg*0.04,0.336,0.06],r:[20,sg*30,sg* -24],flat:true});});
}
if(top==='hoodie'){
b.add(sphere(1,far?6:10,far?4:6),shade(S,0.9),{p:[0,0.315,-0.085*w],s:[0.11*w,0.07,0.065]});
if(!far)[-1,1].forEach(function(sg){b.add(box(0.006,0.09,0.004),'#ECEAE2',{p:[sg*0.03,0.28,frontZ(0.28)+0.004],r:[-14,0,0],flat:true});});
b.add(box(0.12*w,0.07,0.008),shade(S,0.9),{p:[0,-0.085,frontZ(-0.085)+0.002],flat:true});
}
if(open&& !far){
if(top==='cardigan')[0.1,0.02,-0.06].forEach(function(y){b.add(sphere(0.0065,6,4),shade(L,0.62),{p:[-(0.02+Math.max(0,y+0.03)*0.26*w)-0.012,y,frontZ(y)+0.003]});});
else b.add(box(0.03,0.14,0.006),shade(L,0.78),{p:[0.05,-0.12,frontZ(-0.12)+0.004],r:[0,0,8],flat:true});
}
if(o.towel){
var tx=0.1*w,t2=o.towel2||shade(o.towel,0.8);
b.add(box(0.075,0.014,0.17),o.towel,{p:[tx,0.352,0],r:[0,0,-12],flat:true});
b.add(box(0.075,0.22,0.012),o.towel,{p:[tx,0.215,frontZ(0.215,tx)+0.008],r:[-8,0,0],flat:true});
b.add(box(0.075,0.28,0.012),o.towel,{p:[tx,0.19,-(frontZ(0.19,tx)+0.01)],r:[6,0,0],flat:true});
if(!far)[0.16,0.13].forEach(function(y){b.add(box(0.077,0.012,0.013),t2,{p:[tx,y,frontZ(y,tx)+0.009],r:[-8,0,0],flat:true});});
}
return b.build();
}










var LINING_TOP= -0.05,LINING_IN=0.005;
function addShirtLining(b,body,w,seg,tz,col){
var hem=body[0],prof=[[0,LINING_TOP],[profileR(body,LINING_TOP)-LINING_IN,LINING_TOP]];
for(var i=body.length-1;i>0;i--)if(body[i][1]<LINING_TOP-1e-6)prof.push([body[i][0]-LINING_IN,body[i][1]]);
prof.push([hem[0]-LINING_IN,hem[1]],[hem[0]-0.0004,hem[1]-0.0002]);
b.add(latheZ(prof,seg,tz),shade(col,0.9));

var ny=0.345,nr=profileR(yokeProfile(w),ny)-LINING_IN;
b.add(lathe([[nr,ny],[0,ny]],seg,YOKE_Z),shade(col,0.9));
}
function torsoGeo(bd,kit,role,vest,q,skin){
var res0=resFor(q),far=farRes(res0),seg=far?(res0===RES.tiny?6:10):18;
var fit=role!=='umpire'&& !vest&&kit.outfit?kit.outfit:null;
if(fit){
var okey='torso|o|'+bd.w+'|'+bd.belly+'|'+kit.shirt+'|'+kit.accent+'|'+kitTrim(kit)+'|'+outfitKey(fit)+'|'+(skin||'')+'|'+resTag(res0);
return cachedGeo(okey,function(){return outfitTorso(bd,kit,fit,skin||'#E0AC80',res0);});
}



var us=role==='umpire'?kit.style||'coat':null;
var design=(us&&us!=='shirt')||vest?'panels':us?'sides':kitDesign(kit);
var key='torso|'+bd.w+'|'+bd.belly+'|'+kit.shirt+'|'+kit.accent+'|'+role+'|'+(vest||'')+(design!=='panels'?'|'+design+'|'+kitTrim(kit):'')+(far?'|'+resTag(res0):'')+
(us&&us!=='coat'?'|'+us+'|'+(kit.lapel||'')+'|'+(kit.tie||''):'');
return cachedGeo(key,function(){
var b=new Builder(),w=bd.w,be=bd.belly,ump=role==='umpire';

var shirt=kit.shirt,yoke=(ump||vest||design==='sides')?kit.shirt:kit.accent;
var tz=function(y){return lerp(0.95,0.62,U.smoothstep(-0.1,0.07,y));};
var panels=(!ump||us==='shirt')&& !vest;
var body=[[0.160*w*be,-0.182],[0.153*w*be,-0.156],[0.144*w*be,-0.098],[0.139*w*be,-0.042],[0.151*w*be,0.064],[0.171*w,0.176],[0.180*w,0.244]];
var pat=design!=='panels'&&design!=='sides'?kitPattern(design,kit,far):null,split=res0!==RES.tiny;
if(design==='panels'||design==='sides'){
b.add(latheZ(body,seg,tz),
panels?function(x,y,z){
var zz=z/tz(y),s=Math.abs(x)/(Math.sqrt(x*x+zz*zz)||1);

return design==='sides'?(s>0.84&&y> -0.178&&y<0.212?kit.accent:shirt):s>0.94&&y> -0.145&&y<0.155?kit.accent:shirt;
}:shirt,{weld:true,faceColor:panels});
b.add(lathe(yokeProfile(w),seg,YOKE_Z),yoke,{weld:true});
}else if(design==='fade'){

b.add(latheZ(body,seg,tz),function(x,y){return mix(shirt,kit.accent,U.smoothstep(0.14,-0.17,y));},{weld:true});
b.add(lathe(yokeProfile(w),seg,YOKE_Z),shirt,{weld:true});
}else{
addPainted(b,latheZ(body,seg,tz),pat,split);

if(design==='classic')b.add(lathe(yokeProfile(w),seg,YOKE_Z),shirt,{weld:true});
else addPainted(b,lathe(yokeProfile(w),seg,YOKE_Z),pat,split);
}
addShirtLining(b,body,w,seg,tz,design==='fade'?kit.accent:shirt);
var trCol=kitTrim(kit);
var collar=new THREE.TorusGeometry(0.066*Math.sqrt(w),0.0145,5,12);
collar.rotateX(Math.PI/2);
var collarCol=ump?(us==='shirt'?kit.accent:us==='sweater'?kit.lapel||'#EEF0F2':'#E4E0D4'):design==='hoop'||design==='yoke'||design==='classic'||design==='halves'||design==='fade'?trCol:
design==='chevron'||design==='stripes'||design==='whites'||design==='sides'?kit.accent:shade(shirt,0.8);
b.add(collar,collarCol,{p:[0,0.35,0.004],s:[1,1,0.92]});
if(!ump&& !vest&& !far){
// Athletic collar piping + chest placket + embroidered crest + back shoulder yoke bar
var chestZ=profileR(body,0.23)*tz(0.23)+0.006;
var crestZ=profileR(body,0.195)*tz(0.195)+0.0065;
b.add(box(0.022,0.105,0.007),collarCol,{p:[0,0.292,chestZ*0.97],r:[-10,0,0]});
b.add(box(0.009,0.088,0.008),shade(shirt,0.72),{p:[0,0.29,chestZ*0.97+0.002],r:[-10,0,0]});
[0.31,0.275].forEach(function(by){b.add(sphere(0.0048,5,4),trCol,{p:[0,by,chestZ*0.97+0.006]});});
// Left-chest embroidered team crest shield
b.add(box(0.036,0.042,0.0055),trCol,{p:[0.072*w,0.205,crestZ*0.93],r:[-8,18,0]});
b.add(box(0.024,0.028,0.0065),kit.accent,{p:[0.072*w,0.205,crestZ*0.93+0.0018],r:[-8,18,0]});
// Front waist hem trim accent
var hemR=0.160*w*be*1.006;
b.add(lathe([[hemR,-0.181],[hemR,-0.169]],Math.max(10,seg-2),tz(-0.175)),collarCol,{weld:true});
}
if(ump&&us==='shirt'){
[0.27,0.22].forEach(function(y){b.add(sphere(0.007,6,4),shade(kit.shirt,0.7),{p:[0,y,0.106*w]});});
}else if(ump){
var lapel=us==='sweater'?kit.lapel||'#EEF0F2':'#DCD8CB';
[-1,1].forEach(function(s){
b.add(box(0.022,0.2,0.01),lapel,{p:[s*0.04,0.24,0.108*w],r:[-8,0,s*18]});
});
b.add(box(0.026,0.16,0.008),us==='sweater'?kit.tie||'#2B2F3A':'#2B2F3A',{p:[0,0.25,0.106*w],r:[-8,0,0]});
if(us!=='sweater')[0.05,-0.02,-0.09].forEach(function(y){b.add(sphere(0.008,6,4),'#2A2A2A',{p:[0.035,y,0.093*w*be]});});
}
if(vest){
var vz=function(y){return Math.min(1,tz(y)+0.05);};
b.add(vestGeo(w,be,far,vz),vest,{flat:true});
var pz=(0.143*w*be+0.017)*vz(-0.03)+0.004;
[-1,1].forEach(function(s){
b.add(box(0.05,0.12,0.008),shade(vest,1.6),{p:[s*0.1*w,-0.03,pz],flat:true});
});
}
return b.build();
});
}




function upperArmGeo(bd,kit,skin,longSleeve,q){
var res=resFor(q),tr=kitTrim(kit),key='uarm|'+bd.limb+'|'+kit.shirt+'|'+kit.accent+'|'+tr+'|'+skin+'|'+(longSleeve==='none'?'n': !!longSleeve)+'|'+res.limb;
return cachedGeo(key,function(){
var b=new Builder(),l=bd.limb,L=RIG.upperArm,sh=kit.shirt,ac=kit.accent,prof;
if(longSleeve==='none'){
prof=capsuleProfile(0.034*l,-L,skin,0.0565*l,0,skin,[[0.04*l,-L+0.04,skin],[0.052*l,-0.125,skin]],3,1);
}else if(longSleeve){
prof=capsuleProfile(0.036*l,-L,sh,0.058*l,0,sh,[[0.043*l,-L+0.04,sh],[0.053*l,-0.12,sh]],3,1);
}else{
prof=capsuleProfile(0.034*l,-L,skin,0.0585*l,0,sh,[
[0.04*l,-L+0.04,skin],[0.0455*l,-0.163,skin],
[0.0455*l,-0.163,tr],[0.0556*l,-0.1635,tr],[0.0556*l,-0.157,tr],
[0.0556*l,-0.157,ac],[0.056*l,-0.136,ac],
[0.056*l,-0.136,sh],[0.0582*l,-0.105,sh]
],3,1);
}
b.add(latheC(prof,res.limb),null);
return b.build();
});
}

function lowerArmGeo(bd,skin,sleeveCol,side,q){
var res=resFor(q),watch=side==='L'&& !sleeveCol;
var key='larm|'+bd.limb+'|'+skin+'|'+(sleeveCol||'')+'|'+(watch?'w':'')+'|'+res.limb;
return cachedGeo(key,function(){
var b=new Builder(),l=bd.limb,L=RIG.lowerArm,prof;
if(sleeveCol){
prof=capsuleProfile(0.03*l,-L,skin,0.0515*l,0,sleeveCol,[
[0.032*l,-L+0.052,skin],[0.032*l,-L+0.052,sleeveCol],[0.0445*l,-L+0.0525,sleeveCol],
[0.046*l,-0.09,sleeveCol]
],3,1);
}else{
prof=capsuleProfile(0.03*l,-L,skin,0.0462*l,0,skin,[[0.0335*l,-L+0.05,skin],[0.0425*l,-0.075,skin]],3,1);
}
b.add(latheC(prof,res.limb),null);
if(watch){
var wy= -L+0.055,wr=0.0352*l;
b.add(latheC([[wr,wy-0.009,'#23252B'],[wr+0.0025,wy-0.006,'#23252B'],[wr+0.0025,wy+0.006,'#23252B'],[wr,wy+0.009,'#23252B']],8),null);

b.add(cyl(0.0118,0.0118,0.006,8),'#1B1C21',{p:[wr+0.003,wy,0],r:[0,0,90]});
b.add(cyl(0.0094,0.0094,0.0012,8),'#E9E4D2',{p:[wr+0.0064,wy,0],r:[0,0,90]});
}
return b.build();
});
}












var GRIP_R_Y=0.032,GRIP_L_Y=0.13;
var GRIP_ONE_Y=0.11;
var GRIP_LEAN=45,GRIP_AZ_L=45,GRIP_AZ_R= -125;
var GRIP_LEAN_MIN=30*DEG,GRIP_LEAN_MAX=72*DEG;
var GRIP_AZ_HOLD=0.35;
function gripAxis(az){
var l=GRIP_LEAN*DEG,s=az*DEG;
return new THREE.Vector3(Math.sin(l)*Math.cos(s),Math.cos(l),Math.sin(l)*Math.sin(s));
}
var _hbZ=new THREE.Vector3(),_hbX=new THREE.Vector3(),_hbY=new THREE.Vector3(0,1,0),_hbM=new THREE.Matrix4();

function handInBat(u,top,out){


var q=out||new THREE.Quaternion(),ux=u.x,uy=u.y,uz=u.z,ax=_hbY.x,ay=_hbY.y,az=_hbY.z;
var zx=ay*uz-az*uy,zy=az*ux-ax*uz,zz=ax*uy-ay*ux;
var k=1/(Math.sqrt(zx*zx+zy*zy+zz*zz)||1);
zx*=k;zy*=k;zz*=k;
if(!top){zx= -zx;zy= -zy;zz= -zz;}
var xx=uy*zz-uz*zy,xy=uz*zx-ux*zz,xz=ux*zy-uy*zx;
k=1/(Math.sqrt(xx*xx+xy*xy+xz*xz)||1);
xx*=k;xy*=k;xz*=k;

var tr=xx+uy+zz,qs;
if(tr>0){qs=0.5/Math.sqrt(tr+1);q._w=0.25/qs;q._x=(uz-zy)*qs;q._y=(zx-xz)*qs;q._z=(xy-ux)*qs;}
else if(xx>uy&&xx>zz){qs=2*Math.sqrt(1+xx-uy-zz);q._w=(uz-zy)/qs;q._x=0.25*qs;q._y=(ux+xy)/qs;q._z=(zx+xz)/qs;}
else if(uy>zz){qs=2*Math.sqrt(1+uy-xx-zz);q._w=(zx-xz)/qs;q._x=(ux+xy)/qs;q._y=0.25*qs;q._z=(zy+uz)/qs;}
else{qs=2*Math.sqrt(1+zz-xx-uy);q._w=(xy-ux)/qs;q._x=(zx+xz)/qs;q._y=(zy+uz)/qs;q._z=0.25*qs;}
q._onChangeCallback();
return q;
}
var U_GRIP_R=gripAxis(GRIP_AZ_R),U_GRIP_L=gripAxis(GRIP_AZ_L);
var Q_HAND_R=handInBat(U_GRIP_R,false);
var Q_HAND_L=handInBat(U_GRIP_L,true);
var _gfU=new THREE.Vector3();





function gloveFor(v,top,out){
var def=top?U_GRIP_L:U_GRIP_R,dl=Math.sqrt(def.x*def.x+def.z*def.z);
var ax=v.x+def.x/dl*GRIP_AZ_HOLD,az=v.z+def.z/dl*GRIP_AZ_HOLD,al=Math.sqrt(ax*ax+az*az);
if(al<1e-6){ax=def.x/dl;az=def.z/dl;al=1;}
var lean=clamp(Math.atan2(Math.sqrt(v.x*v.x+v.z*v.z),v.y),GRIP_LEAN_MIN,GRIP_LEAN_MAX),sl=Math.sin(lean);
return handInBat(_gfU.set(sl*ax/al,Math.cos(lean),sl*az/al),top,out);
}
var BAT_TOE=0.745,BAT_SPOT=0.5;







function batStyle(src,accent){
src=src&&typeof src==='object'?src:{};
var st=src.sticker,text='',bg=null,fg=null;
if(typeof st==='string')text=st;
else if(st&&typeof st==='object'){text=typeof st.text==='string'?st.text:'';bg=isHex(st.bg)?st.bg:null;fg=isHex(st.fg)?st.fg:null;}
text=text.replace(/\s+/g,' ').trim().slice(0,18);
var brand=st&&typeof st==='object'&&typeof st.brand==='string'&& /^[a-z0-9_-]{1,24}$/.test(st.brand)?st.brand:'';
return{
blade:isHex(src.blade)?src.blade:WILLOW,
grip:isHex(src.grip)?src.grip:GRIP,
accent:accent||'#F4C430',
sticker:text,brand:text?brand:'',stickerBg:bg||(isHex(src.stickerBg)?src.stickerBg:null),stickerFg:fg||(isHex(src.stickerFg)?src.stickerFg:null),
sheen:typeof src.sheen==='number'&&src.sheen>0?Math.round(Math.min(1,src.sheen)*20)/20:0,


kind:BAT_KINDS.indexOf(src.kind)>=0?src.kind:'',tape:isHex(src.tape)?src.tape:'#1E2024'
};
}
var BAT_KINDS=['plastic','taped','plank'];






var BLADE={w:0.054,zf:0.018,ze: -0.011,bev:0.0035,bb:0.0025,top: -0.115,full: -0.175,toeR:0.016,hw:0.022};

var BLADE_YS=[-0.175,-0.2,-0.245,-0.3,-0.36,-0.42,-0.48,-0.54,-0.6,-0.655,-0.715];
function sm01(t){t=clamp(t,0,1);return t*t*(3-2*t);}

function bladeW(y){
var B=BLADE,t,d;
if(y>B.full){t=clamp((B.top-y)/(B.top-B.full),0,1);return B.hw+(B.w-B.hw)*Math.sqrt(Math.max(0,1-(1-t)*(1-t)));}
var yc= -BAT_TOE+B.toeR;
if(y<yc){d=yc-y;return B.w-B.toeR+Math.sqrt(Math.max(0,B.toeR*B.toeR-d*d));}
return B.w;
}

function bladeZf(y){var t=clamp((-0.712-y)/(BAT_TOE-0.712),0,1);return BLADE.zf-0.004*t*t;}

function bladeRidge(y){return-0.017-0.019*sm01((-0.13-y)/0.35)*sm01((y+BAT_TOE)/0.16);}

function bladeBackZ(x,y){
var w=bladeW(y)-BLADE.bb,z0=BLADE.ze-BLADE.bb*0.7,u=Math.min(1,Math.abs(x)/w);
return z0+(bladeRidge(y)-z0)*Math.pow(1-u*u,1.5);
}

function bladeBackN(x,y){
var e=0.0004,dx=(bladeBackZ(x+e,y)-bladeBackZ(x-e,y))/(2*e),dy=(bladeBackZ(x,y+e)-bladeBackZ(x,y-e))/(2*e);
var l=Math.sqrt(dx*dx+dy*dy+1);
return[dx/l,dy/l,-1/l];
}





function gridTris(out,rows,hint){
for(var j=0;j+1<rows.length;j++){
for(var i=0;i+1<rows[j].length;i++){
var a=rows[j][i],b=rows[j][i+1],c=rows[j+1][i+1],d=rows[j+1][i];
emitTri(out,a,b,c,hint);emitTri(out,a,c,d,hint);
}
}
}
function emitTri(out,a,b,c,hint){
var ux=b.p[0]-a.p[0],uy=b.p[1]-a.p[1],uz=b.p[2]-a.p[2],vx=c.p[0]-a.p[0],vy=c.p[1]-a.p[1],vz=c.p[2]-a.p[2];
var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.sqrt(nx*nx+ny*ny+nz*nz);
if(l<1e-10)return;
nx/=l;ny/=l;nz/=l;
if(nx*hint[0]+ny*hint[1]+nz*hint[2]<0){var t=b;b=c;c=t;nx= -nx;ny= -ny;nz= -nz;}
var vs=[a,b,c];
for(var k=0;k<3;k++){
var v=vs[k];
out.p.push(v.p[0],v.p[1],v.p[2]);
if(v.n)out.n.push(v.n[0],v.n[1],v.n[2]);else out.n.push(nx,ny,nz);
if(out.c)out.c.push(v.c.r,v.c.g,v.c.b);
if(out.uv)out.uv.push(v.uv[0],v.uv[1]);
}
}
function linK(hex,k){var c=lin(hex);return{r:c.r*k,g:c.g*k,b:c.b*k};}

function capFan(out,loop,y,col,hint){
var cx=0,cz=0,i;
for(i=0;i<loop.length;i++){cx+=loop[i][0];cz+=loop[i][1];}
var m={p:[cx/loop.length,y,cz/loop.length],c:col};
for(i=0;i<loop.length;i++){
var p=loop[i],q=loop[(i+1)%loop.length];
emitTri(out,m,{p:[p[0],y,p[1]],c:col},{p:[q[0],y,q[1]],c:col},hint);
}
}


function batGeo(style,q){
var res=resFor(q),sheen=style.sheen||0;
var kind=style.kind||'';
var key='bat2|'+style.blade+'|'+style.grip+'|'+style.accent+'|'+(style.sticker?'s':'')+'|'+resTag(res)+(sheen?'|g'+sheen:'')+(kind?'|k'+kind+'|'+style.tape:'');
return cachedGeo(key,function(){
var b=new Builder(),blade=style.blade,far=farRes(res),tiny=res===RES.tiny,hi=res===RES.high,B=BLADE;
var smooth=kind==='plastic';
var seg=far?(tiny?4:6):hi?10:8,gr=style.grip,gd=shade(gr,0.72),gt=shade(gr,0.85);

var hp=[[0,-0.08,gr],[0.0165,-0.078,gr],[0.0185,-0.064,gr]];
if(!far)for(var yb= -0.05,nb=hi?6:4,sp=0.2/nb,k=0;k<nb;k++,yb+=sp)hp.push([0.0185,yb,gr],[0.0185,yb,gd],[0.0185,yb+0.0065,gd],[0.0185,yb+0.0065,gr]);
hp.push([0.0185,0.16,gr],[0.021,0.168,gt],[0.019,0.182,gt],[0,0.186,gt]);
b.add(latheC(hp,seg),null);

var cane=mix(blade,'#A67C45',0.32);
b.add(latheC([[0.017,-0.14,cane],[0.0165,-0.075,cane],[0,-0.07,cane]],seg),null);



var NC=far?1:hi?10:4,NB=tiny||far?2:hi?10:8,bev= !far;
var ys=[],i,j,t;
var sh=far?(tiny?[0]:[0,0.4]):hi?[0,0.08,0.3,0.62]:[0,0.15,0.5];
for(i=0;i<sh.length;i++)ys.push(B.top+(B.full-B.top)*sh[i]);
var body=far?(tiny?[-0.175,-0.45,-0.715]:[-0.175,-0.3,-0.45,-0.6,-0.715]):BLADE_YS;
ys=ys.concat(body,far?[-BAT_TOE]:hi?[-0.729,-0.737,-0.742,-BAT_TOE]:[-0.731,-0.741,-BAT_TOE]);
var wood=lin(blade),hiLit=mix(blade,'#FFF8E8',0.2+0.32*sheen),edgeC=shade(blade,0.93+0.05*sheen),bbC=shade(blade,0.86);

function grain(k,n){
if(far||smooth)return 1;
var h=Math.sin(k*12.9898+n*3.1)*43758.5453;h-=Math.floor(h);
return 1+(k%2? -1:0.55)*(0.03+0.035*h);
}
function toeK(y){return y< -0.722?0.86:1;}
function woodAt(g,y,k){var s=g*toeK(y)*(k||1);return{r:wood.r*s,g:wood.g*s,b:wood.b*s};}
var out={p:[],n:[],c:[]},rows,y,w,zf;

rows=[];
for(j=0;j<ys.length;j++){
y=ys[j];w=bladeW(y)-(bev?B.bev:0);zf=bladeZf(y);rows.push([]);
for(i=0;i<=NC;i++){t=i/NC;rows[j].push({p:[lerp(-w,w,t),y,zf],c:woodAt(grain(i,1),y,1.02+0.02*(1-Math.abs(2*t-1)))});}
}
gridTris(out,rows,[0,0,1]);

[1,-1].forEach(function(s){
var pr={bev:[],edge:[],bb:[]};
for(j=0;j<ys.length;j++){
var yy=ys[j],ww=bladeW(yy),zff=bladeZf(yy),z0=B.ze-B.bb*0.7;
var fe=bev?[s*(ww-B.bev),yy,zff]:[s*ww,yy,zff],ft=bev?[s*ww,yy,zff-B.bev]:fe;
var be=[s*ww,yy,B.ze],bi=[s*(ww-B.bb),yy,z0];
var cl=linK(hiLit,toeK(yy)),ce=linK(edgeC,toeK(yy)),cb=linK(bbC,toeK(yy));
pr.bev.push([{p:fe,c:cl},{p:ft,c:cl}]);
pr.edge.push([{p:ft,c:ce},{p:be,c:ce}]);
pr.bb.push([{p:be,c:cb},{p:bi,c:cb}]);
}
if(bev)gridTris(out,pr.bev,[s,0,1]);
gridTris(out,pr.edge,[s,0,0]);
gridTris(out,pr.bb,[s,0,-1]);
});

rows=[];
for(j=0;j<ys.length;j++){
y=ys[j];w=bladeW(y)-B.bb;rows.push([]);
for(i=0;i<=NB;i++){
var x=lerp(w,-w,i/NB);
rows[j].push({p:[x,y,bladeBackZ(x,y)],n:far?null:bladeBackN(x,y),c:woodAt(grain(i,2),y,0.96)});
}
}
gridTris(out,rows,[0,0,-1]);

function outline(yy){
var ww=bladeW(yy),zff=bladeZf(yy),z0=B.ze-B.bb*0.7,L=[],k;
L.push(bev?[-(ww-B.bev),zff]:[-ww,zff],bev?[ww-B.bev,zff]:[ww,zff]);
if(bev)L.push([ww,zff-B.bev]);
L.push([ww,B.ze]);
for(k=0;k<=NB;k++){var xx=lerp(ww-B.bb,-(ww-B.bb),k/NB);L.push([xx,bladeBackZ(xx,yy)]);}
L.push([-ww,B.ze]);
if(bev)L.push([-ww,zff-B.bev]);
return L;
}
capFan(out,outline(-BAT_TOE),-BAT_TOE,linK(blade,0.74),[0,-1,0]);
capFan(out,outline(B.top),B.top,linK(blade,0.84),[0,1,0]);


var spl=mix(cane,'#5A3E22',0.18);
function vPatch(zAt,hint,lift){
var R=[],k,yy,hw;
for(k=0;k<=3;k++){
yy=lerp(B.top-0.002,-0.188,k/3);hw=0.0135*(1-k/3);
R.push([{p:[-hw,yy,zAt(-hw,yy)+lift],c:linK(spl,1)},{p:[0,yy,zAt(0,yy)+lift],c:linK(spl,1)},{p:[hw,yy,zAt(hw,yy)+lift],c:linK(spl,1)}]);
}
gridTris(out,R,hint);
}
if(!far&& !smooth&&kind!=='plank'){
vPatch(function(x,yy){return bladeZf(yy);},[0,0,1],0.0006);
vPatch(function(x,yy){return bladeBackZ(x,yy);},[0,0,-1],-0.0006);
}
if(!style.sticker&& !kind){
var ac=style.accent,dk='#16181C';
var facePanel=function(y0,y1,hw,col){
gridTris(out,[[{p:[-hw,y0,B.zf+0.0008],c:linK(col,1)},{p:[hw,y0,B.zf+0.0008],c:linK(col,1)}],
[{p:[-hw,y1,B.zf+0.0008],c:linK(col,1)},{p:[hw,y1,B.zf+0.0008],c:linK(col,1)}]],[0,0,1]);
};
facePanel(-0.2,-0.33,0.045,ac);
facePanel(-0.345,-0.365,0.035,dk);
var backPanel=function(y0,y1,hw,col){
var R=[],k,m,yy,xx,n=far?2:6;
for(k=0;k<=2;k++){
yy=lerp(y0,y1,k/2);R.push([]);
for(m=0;m<=n;m++){xx=lerp(-hw,hw,m/n);R[k].push({p:[xx,yy,bladeBackZ(xx,yy)-0.0009],n:far?null:bladeBackN(xx,yy),c:linK(col,1)});}
}
gridTris(out,R,[0,0,-1]);
};
backPanel(-0.22,-0.44,0.04,ac);
backPanel(-0.455,-0.475,0.032,dk);
}
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(out.p,3));
g.setAttribute('normal',new THREE.Float32BufferAttribute(out.n,3));
g.setAttribute('color',new THREE.Float32BufferAttribute(out.c,3));
b.add(g,null);
if(kind==='taped'&& !tiny){
[-0.27,-0.47,-0.63].forEach(function(ty,ti){
var tw=bladeW(ty)*2+0.005,th=ti===1?0.05:0.032;
b.add(box(tw,th,0.06),ti===1?style.tape:shade(style.tape,1.15),{p:[0,ty,-0.009],flat:true});
});
}
if(sheen){
var hi1=mix(blade,'#FFFDF2',0.28+0.5*sheen),hi2=mix(blade,'#FFFDF2',0.16+0.34*sheen),sw=0.004+0.003*sheen;
b.add(box(sw,0.19,0.001),hi1,{p:[0.05-sw/2-0.0005,-0.605,B.zf+0.0005],flat:true});
b.add(box(0.004,0.15,0.001),hi2,{p:[-0.047,-0.6,B.zf+0.0005],flat:true});
b.add(box(0.0015,0.2,0.021),hi2,{p:[B.w+0.0008,-0.6,0.0018],flat:true});
if(sheen>=0.99)b.add(box(0.012,0.012,0.001),'#FFFFFF',{p:[0.043,-0.56,B.zf+0.0006],r:[0,0,45],flat:true});
}
return b.build();
});
}









function stkV(row){return 1-row/512;}
function stickerGeo(){
return cachedGeo('sticker4',function(){
var out={p:[],n:[],uv:[]},B=BLADE,i,j;
var fv0=stkV(168),bv0=stkV(332),bv1=stkV(172),ev0=stkV(392),ev1=stkV(336),e0=16/512,e1=496/512;
var tv0=stkV(444),tv1=stkV(396),u0=176/512,u1=336/512;

var y0= -0.19,y1= -0.5,w=0.048,zf=B.zf+0.0007;
gridTris(out,[[{p:[-w,y0,zf],uv:[0,fv0]},{p:[w,y0,zf],uv:[0,1]}],[{p:[-w,y1,zf],uv:[1,fv0]},{p:[w,y1,zf],uv:[1,1]}]],[0,0,1]);


var yb0= -0.2,yb1= -0.54,xs=0.044,wb=B.w-B.bb,NB=10,xsL=[-xs];
for(i=1;i<NB;i++){var x=lerp(wb,-wb,i/NB);if(Math.abs(x)<xs-1e-4)xsL.push(x);}
xsL.sort(function(a,b2){return a-b2;});xsL.push(xs);
var rows=[];
BLADE_YS.forEach(function(y){
if(y>yb0+1e-6||y<yb1-1e-6)return;
var pts=xsL.map(function(x){var n=bladeBackN(x,y),L=0.001;return{p:[x+n[0]*L,y+n[1]*L,bladeBackZ(x,y)+n[2]*L],n:n};});
var L=[0],k;
for(k=1;k<pts.length;k++)L.push(L[k-1]+Math.sqrt(Math.pow(pts[k].p[0]-pts[k-1].p[0],2)+Math.pow(pts[k].p[2]-pts[k-1].p[2],2)));
var u=(y-yb0)/(yb1-yb0);
for(k=0;k<pts.length;k++)pts[k].uv=[u,lerp(bv1,bv0,L[k]/L[L.length-1])];
rows.push(pts);
});
gridTris(out,rows,[0,0,-1]);

var ye0= -0.2,ye1= -0.47,zb=B.ze+0.0018,zt=B.zf-B.bev-0.0016;
[1,-1].forEach(function(s){
var xe=s*(B.w+0.0007),top=s>0?zb:zt,bot=s>0?zt:zb;
gridTris(out,[[{p:[xe,ye0,top],uv:[e0,ev1]},{p:[xe,ye0,bot],uv:[e0,ev0]}],
[{p:[xe,ye1,top],uv:[e1,ev1]},{p:[xe,ye1,bot],uv:[e1,ev0]}]],[s,0,0]);
});

var wt=0.042,yt0= -0.624,yt1= -0.645;
gridTris(out,[[{p:[-wt,yt1,zf],uv:[u0,tv0]},{p:[wt,yt1,zf],uv:[u1,tv0]}],[{p:[-wt,yt0,zf],uv:[u0,tv1]},{p:[wt,yt0,zf],uv:[u1,tv1]}]],[0,0,1]);
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(out.p,3));
g.setAttribute('normal',new THREE.Float32BufferAttribute(out.n,3));
g.setAttribute('uv',new THREE.Float32BufferAttribute(out.uv,2));
g.computeBoundingSphere();
return g;
});
}

function batGlowGeo(){
return cachedGeo('batglow',function(){
var c='#FFFFFF';
var g=latheC([[0,-0.775,c],[0.03,-0.77,c],[0.066,-0.745,c],[0.078,-0.675,c],[0.078,-0.2,c],[0.068,-0.12,c],
[0.036,-0.06,c],[0.031,0.0,c],[0.031,0.17,c],[0.02,0.2,c],[0,0.205,c]],12,0.5);
g.translate(0,0,-0.006);
return g;
});
}


var MITTEN=[[0,-0.101],[0.017,-0.098],[0.028,-0.09],[0.0335,-0.078],[0.035,-0.062],[0.0345,-0.043],[0.0318,-0.024],[0.0292,-0.008],[0.028,0.008],[0.022,0.022],[0,0.03]];
var FIST=[[0,-0.084],[0.018,-0.081],[0.029,-0.073],[0.0337,-0.061],[0.0345,-0.046],[0.0318,-0.024],[0.0292,-0.008],[0.028,0.008],[0.022,0.022],[0,0.03]];
function mittenProfile(base,sx,sy,colour,bands){
var p=base.map(function(v){return[v[0]*sx,v[1]*sy];}),edges=[],out=[],i,e;
function colAt(y){
if(bands)for(var k=0;k<bands.length;k++)if(y>bands[k][0]*sy&&y<bands[k][1]*sy)return bands[k][2];
return colour;
}

if(bands)bands.forEach(function(bd){edges.push([bd[0]*sy,colour,bd[2]],[bd[1]*sy,bd[2],colour]);});
edges.sort(function(x,y){return x[0]-y[0];});
for(i=0;i<p.length;i++){
out.push([p[i][0],p[i][1],colAt(p[i][1])]);
if(i===p.length-1)break;
for(e=0;e<edges.length;e++){
var yy=edges[e][0];
if(yy>p[i][1]&&yy<p[i+1][1]){
var r=lerp(p[i][0],p[i+1][0],(yy-p[i][1])/(p[i+1][1]-p[i][1]));
out.push([r,yy,edges[e][1]],[r,yy,edges[e][2]]);
}
}
}
return out;
}





var BALL_WHITE=false;
var BALL_PINK=false;
var BALL_WEAR=0;

function heldBallCols(){
var w=BALL_WEAR/5,leather=BALL_WHITE?'#F2F0E8':BALL_PINK?'#E8559A':(TC.Config&&TC.Config.COLORS.ball)||'#B3121B';
var seam=BALL_WHITE?'#2A2A36':BALL_PINK?'#1C1A24':(TC.Config&&TC.Config.COLORS.seam)||'#F2E6C8';
if(!w)return[leather,seam];
return[mix(leather,BALL_WHITE?'#B8AE94':BALL_PINK?'#B4828F':'#5C1A16',0.5*w),BALL_WHITE||BALL_PINK?seam:mix(seam,'#8C7A5C',0.5*w)];
}
function handGeo(kind,skin,kit,mirror,ball,finger,q){
var res=resFor(q);
var key='hand|'+kind+'|'+skin+'|'+kit.accent+'|'+mirror+'|'+(ball?(BALL_WHITE?'w':BALL_PINK?'p':'r')+BALL_WEAR:false)+'|'+ !!finger+'|'+res.hand;
return cachedGeo(key,function(){
var b=new Builder(),f=RIG.fist,seg=res.hand,m=mirror;
var glove=kind==='glove'||kind==='keeper',big=kind==='keeper'?1.32:kind==='glove'?1.18:1;
var col=glove?GLOVE:skin,roll=shade(GLOVE,0.84),ac=kit.accent,tr=kitTrim(kit);
var bands=kind==='glove'&& !finger?[[-0.064,-0.058,roll],[-0.082,-0.076,roll]]:null;
b.add(latheC(mittenProfile(finger?FIST:MITTEN,big,1+(big-1)*0.6,col,bands),seg,kind==='keeper'?0.72:glove?0.72:0.64),null);
// Articulated padded finger bolster rolls & knuckle shield for hero gloves
if(glove&& !farRes(res)){
var rs=Math.max(6,Math.round(seg*0.75)),zTop=0.025*big;
[-0.036,-0.052,-0.068,-0.084].forEach(function(fy,idx){
var hwR=(0.029-idx*0.0022)*big,rr=0.0092*big;
b.add(capsuleBetween([-hwR,fy,zTop-idx*0.0012],[hwR,fy,zTop-idx*0.0012],rr,rr,rs,idx===1?shade(col,0.97):col,1),null);
});
// Raised protective knuckle shield panel
b.add(capsuleBetween([-0.024*big,-0.044,zTop+0.006*big],[0.024*big,-0.044,zTop+0.006*big],0.0085*big,0.0085*big,rs,ac,1),null);
// Side sausage protection pad
b.add(capsuleBetween([-m*0.032*big,-0.03,-0.002],[-m*0.03*big,-0.086*big,0.004],0.0105*big,0.009*big,rs,ac,1),null);
}
var trR=0.0124*big;
b.add(capsuleBetween([m*0.02*big,-0.02,0.012*big],[m*0.03*big,-0.058*big,0.022*big],trR,trR*0.88,Math.max(6,seg-2),glove?col:skin,2),null);
if(glove&& !farRes(res)){
b.add(capsuleBetween([m*0.021*big,-0.024,0.018*big],[m*0.029*big,-0.054*big,0.026*big],0.0065*big,0.0058*big,6,shade(col,0.92),1),null);
}
if(finger){
var fr=glove?0.0132:0.0104;
b.add(capsuleBetween([m*0.012*big,-0.058,0.005],[m*0.012*big,-0.128-(big-1)*0.04,0.007],fr,fr*0.9,Math.max(6,seg-2),col,2),null);
}
if(glove){
var cr=0.042*big;
b.add(latheC([[cr*0.9,-0.03,ac],[cr*1.03,-0.026,ac],[cr*1.04,-0.012,tr],[cr*1.05,-0.005,ac],[cr*1.02,0.018,ac],[cr*0.92,0.025,ac]],seg,0.82),null);
}
if(kind==='keeper'){
b.add(sphere(1,8,6),shade(GLOVE,0.86),{p:[m*0.036,-0.058,0.02],r:[0,0,m*20],s:[0.0055,0.027,0.021]});
}
if(ball){
var br=(TC.Config&&TC.Config.BALL_VISUAL_RADIUS)||0.058,hb=heldBallCols();
b.add(sphere(br,12,9),hb[0],{p:[0,-f-0.022,0.034]});
b.add(new THREE.TorusGeometry(br*1.004,br*0.09,3,18),hb[1],{p:[0,-f-0.022,0.034],r:[0,90,20]});
}
return b.build();
});
}

function upperLegGeo(bd,kit,q,dr){
var res=resFor(q),st=farRes(res)?null:legStripe(kit);
var bare=dr&&dr.legs!=='trousers'?dr:null;
var key='uleg|'+bd.limb+'|'+bd.belly+'|'+kit.trousers+'|'+res.limb+(st?'|s'+st:'')+(bare?'|'+bare.legs+'|'+bare.skin:'');
return cachedGeo(key,function(){
var b=new Builder(),l=bd.limb,tr=kit.trousers,L=RIG.upperLeg,prof,y0= -L;
if(bare){

var hy=bare.legs==='shorts'? -0.19: -0.33,sk=bare.skin,fl=bare.legs==='lungi'?0.012:0.006;
var rAt=function(y){return y>= -0.2?lerp(0.06*l,0.062*l*bd.belly,(y+0.2)/0.2):lerp(0.0465*l,0.06*l,(y+L-0.05)/(L-0.25));};
var mid=[[0.0465*l,-L+0.05,sk],[rAt(hy),hy,sk],[rAt(hy)+fl,hy,tr],[rAt(hy+0.03)+fl*0.6,hy+0.03,tr]];
if(hy+0.03< -0.2)mid.push([0.06*l+0.002,-0.2,tr]);
prof=capsuleProfile(0.042*l,-L,sk,0.062*l*bd.belly,0,tr,mid,3,1);
y0=hy+0.001;
}else prof=capsuleProfile(0.042*l,-L,tr,0.062*l*bd.belly,0,tr,[[0.0465*l,-L+0.05,tr],[0.06*l,-0.2,tr]],3,1);
b.add(latheC(prof,res.limb+(res===RES.tiny?2:4)),null);
if(st)addLegStripe(b,prof,st,y0,0);
return b.build();
});
}





function addShoe(b,kit,shoe,y0,dr){
var soleY=y0-RIG.ankle,ft=dr?dr.feet:'trainers';
if(ft!=='trainers'&&ft!=='school'){addFoot(b,shoe,y0,soleY,dr,ft);return;}
var acc=ft==='school'?shade(shoe,0.8):kit.accent;
// Dark rubber outsole with contoured bevel + cleat grip lugs
b.add(box(0.11,0.018,0.268),'#23262E',{p:[0,soleY+0.009,0.046],weld:true});
// Sculpted angled midsole wedge (thicker at heel, sleek taper toward toe)
b.add(box(0.104,0.024,0.244),shade(shoe,0.9),{p:[0,soleY+0.027,0.042],r:[-2.5,0,0],weld:true});
// Upper body & smooth rounded toe bumper
b.add(capsuleBetween([0,soleY+0.048,-0.05],[0,soleY+0.042,0.128],0.048,0.046,10,shoe,1),null);
b.add(sphere(1,10,6),shade(shoe,0.96),{p:[0,soleY+0.038,0.132],s:[0.051,0.032,0.058]});
// Sculpted heel counter cup & ankle collar
b.add(sphere(1,8,5),acc,{p:[0,soleY+0.056,-0.052],s:[0.049,0.034,0.036]});
b.add(latheC([[0.042,y0-0.052,shoe],[0.046,y0-0.034,acc],[0.044,y0-0.014,shoe],[0.032,y0+0.004,shoe]],10,0.94),null);
// Crisp athletic side stripes & lace tongue
[-1,1].forEach(function(s){
b.add(box(0.006,0.016,0.128),acc,{p:[s*0.049,soleY+0.048,0.04],r:[12,0,0],weld:true});
});
b.add(box(0.068,0.014,0.11),shade(shoe,0.94),{p:[0,soleY+0.072,0.05],r:[22,0,0],weld:true});
b.add(box(0.072,0.012,0.03),acc,{p:[0,soleY+0.088,0.002],r:[12,0,0],weld:true});
}

function addFoot(b,shoe,y0,soleY,dr,ft){
var sock=dr.sock,foot=ft==='socks'?sock||'#E8E6E0':ft==='slippers'?shoe:ft==='sandals'&&sock?sock:dr.skin;
var sole=ft==='chappals'||ft==='sandals'?0.012:ft==='slippers'?0.016:0,pf=ft==='slippers'?1.12:1;
if(sole)b.add(box(ft==='slippers'?0.106:0.1,sole,0.255),ft==='slippers'?shade(shoe,0.75):shoe,{p:[0,soleY+sole/2,0.046],flat:true});
var fy=soleY+sole;
b.add(box(0.088*pf,0.046*pf,0.19),foot,{p:[0,fy+0.023*pf,0.03],flat:true});
b.add(sphere(1,8,5),foot,{p:[0,fy+0.022*pf,0.122],s:[0.045*pf,0.026*pf,0.052],flat:true});
if(ft==='chappals')[-1,1].forEach(function(sg){b.add(box(0.008,0.006,0.075),shade(shoe,0.7),{p:[sg*0.022,fy+0.048,0.095],r:[0,sg*30,0],flat:true});});
if(ft==='sandals'){
[0.06,0.13].forEach(function(z){b.add(box(0.094,0.01,0.02),shoe,{p:[0,fy+0.048,z],flat:true});});
b.add(box(0.094,0.03,0.012),shoe,{p:[0,fy+0.03,-0.068],flat:true});
}
b.add(latheC([[0.036,y0-0.052,foot],[0.043,y0-0.034,foot],[0.041,y0-0.012,foot],[0.03,y0+0.004,foot]],8,0.92),null);
}
function shoeGeo(kit,shoe,dr){
return cachedGeo('shoe|'+kit.accent+'|'+shoe+(dr?'|'+dr.feet+'|'+dr.skin+'|'+(dr.sock||''):''),function(){var b=new Builder();addShoe(b,kit,shoe,0,dr);return b.build();});
}





function addPads(b,pw,kit,res){
var tiny=res===RES.tiny,seg=tiny?6:res===RES.high?12:8;
var padHi=PAD,padMid=shade(PAD,0.95),padGroove=shade(PAD,0.84),ac=kit.accent;
var sx=pw/0.15;
// Inner recessed shin cradle wrapping around calf
b.add(box(pw*0.9,0.44,0.046),padGroove,{p:[0,-0.205,0.054],weld:true});
if(tiny){
b.add(capsuleBetween([0,-0.02,0.072],[0,-0.38,0.072],pw*0.44,pw*0.42,6,padHi,1),null);
}else{
// Sculpted curved 5-bolster vertical shin guard ribs
var ribs=[
[-0.066*sx,0.056,0.024,padMid,-0.01,0.04],
[-0.036*sx,0.086,0.028,padHi,0.0,0.04],
[0,0.094,0.031,padHi,0.0,0.04],
[0.036*sx,0.086,0.028,padHi,0.0,0.04],
[0.066*sx,0.056,0.024,padMid,0.01,0.04]
];
ribs.forEach(function(rb){
b.add(capsuleBetween([rb[0],-0.018,rb[1]],[rb[0]*0.96,-0.39,rb[1]-0.004],rb[2]*1.04,rb[2]*0.94,seg,rb[3],1),null);
});
// Recessed vertical seam piping between bolsters
if(res===RES.high)[-0.05,-0.019,0.019,0.05].forEach(function(rx){
b.add(cylBetween([rx*sx,-0.025,0.09],[rx*sx*0.96,-0.385,0.086],0.0032,0.0032,4),padGroove);
});
// Rounded 3-segment sculpted knee roll + top crown lip
b.add(capsuleBetween([-pw*0.46,0.022,0.068],[pw*0.46,0.022,0.068],0.03,0.03,seg,padHi,2),null);
b.add(capsuleBetween([-pw*0.44,0.064,0.062],[pw*0.44,0.064,0.062],0.028,0.028,seg,padMid,2),null);
// Accent top border piping
b.add(capsuleBetween([-pw*0.44,0.088,0.058],[pw*0.44,0.088,0.058],0.007,0.007,6,ac,1),null);
// Lower ankle/instep sculpted wing flaring over shoe top
b.add(capsuleBetween([-pw*0.42,-0.392,0.068],[pw*0.42,-0.392,0.068],0.026,0.026,seg,padMid,1),null);
b.add(capsuleBetween([-pw*0.36,-0.398,0.084],[pw*0.36,-0.398,0.084],0.016,0.016,6,ac,1),null);
}
// Rear Velcro calf straps wrapping cleanly with buckle tabs
[-0.072,-0.288].forEach(function(y){
b.add(latheC([[0.062*sx,y-0.012,'#262830'],[0.068*sx,y-0.011,'#262830'],[0.068*sx,y+0.011,'#262830'],[0.062*sx,y+0.012,'#262830']],tiny?6:12,1.02),null);
if(!tiny){
b.add(box(0.016,0.018,0.008),'#C2C8D0',{p:[0.066*sx,y,-0.012],weld:true});
}
});
}
function padsGeo(bd,kit,q){
var res=resFor(q),key='pads|'+bd.limb+'|'+kit.accent+'|'+resTag(res);
return cachedGeo(key,function(){
var b=new Builder(),pw=0.15*Math.max(1,bd.limb);
addPads(b,pw,kit,res);
return b.build();
});
}
function lowerLegGeo(bd,kit,pads,shoe,q,part,dr){
var res=resFor(q),shin=part==='shin',noPads=part==='nopads',bare=dr&&dr.legs!=='trousers'?dr:null;
var st=farRes(res)||bare?null:legStripe(kit);
var key='lleg|'+bd.limb+'|'+kit.trousers+'|'+kit.accent+'|'+(noPads?'n': !!pads)+'|'+shoe+'|'+res.limb+(shin?'|s':'')+(st?'|t'+st:'')+
(dr?'|d'+dr.legs+'|'+dr.skin+'|'+(dr.sock||'')+'|'+dr.sockH+'|'+dr.feet:'');
return cachedGeo(key,function(){
var b=new Builder(),l=bd.limb,L=RIG.lowerLeg,tr=bare?bare.skin:kit.trousers,prof;
var pts=[[0.0455*l,-L+0.06],[0.0545*l,-0.12]];
if(bare&&bare.sock){

var ys= -L+(bare.sockH==='calf'?0.2:0.075),sc=bare.sock,mid=[];
var rAt=function(y){return y<= -L+0.06?lerp(0.043*l,0.0455*l,(y+L-0.02)/0.04):y<= -0.12?lerp(0.0455*l,0.0545*l,(y+L-0.06)/(L-0.18)):lerp(0.0545*l,0.061*l,(y+0.12)/0.12);};
pts.forEach(function(p){if(p[1]<ys)mid.push([p[0],p[1],sc]);});
mid.push([rAt(ys)+0.0025,ys,sc],[rAt(ys)+0.0025,ys,tr],[rAt(ys+0.004),ys+0.004,tr]);
pts.forEach(function(p){if(p[1]>ys+0.004)mid.push([p[0],p[1],tr]);});
prof=capsuleProfile(0.043*l,-L+0.02,sc,0.061*l,0,tr,mid,3,1);
}else{

prof=capsuleProfile(0.043*l,-L+0.02,tr,0.061*l,0,tr,[[pts[0][0],pts[0][1],tr],[pts[1][0],pts[1][1],tr]],3,1);
}
b.add(latheC(prof,res.limb+(res===RES.tiny?2:4)),null);
if(st)addLegStripe(b,prof,st,-L+0.06,0);
if(!shin)addShoe(b,kit,shoe,-L,dr);
if(pads&& !noPads){
addPads(b,0.15*Math.max(1,l),kit,res);
}
return b.build();
});
}








var SHARED={blobMat:null,blobGeo:null,proxyDepth:null,labelTex:null,envMap:null,envTried:false,weaveTex:null};
var MAT={mode:'standard',gen:0,lit:{standard:{},lambert:{}}};

function litCache(){return MAT.lit[MAT.mode];}

function jerseyWeaveTex(){
if(SHARED.weaveTex)return SHARED.weaveTex;
try{
var c=canvasEl(128,128),g=c.getContext('2d');
g.fillStyle='#808080';g.fillRect(0,0,128,128);
for(var y=0;y<128;y+=4){
for(var x=0;x<128;x+=4){
var alt=((x>>2)+(y>>2))&1;
g.fillStyle=alt?'#949494':'#6C6C6C';
g.fillRect(x,y,2,3);
g.fillStyle=alt?'#737373':'#8C8C8C';
g.fillRect(x+2,y+1,2,2);
}
}
var tex=new THREE.CanvasTexture(c);
tex.wrapS=THREE.RepeatWrapping;tex.wrapT=THREE.RepeatWrapping;
tex.repeat.set(3,3);
SHARED.weaveTex=tex;
return tex;
}catch(e){return null;}
}

/* Lightweight procedural sky/turf PMREM reflection map (legacy Three.js compatible, no RoomEnvironment) */
function playerEnvMap(renderer){
if(SHARED.envTried)return SHARED.envMap;
if(!renderer||typeof THREE.PMREMGenerator!=='function'||LOD.lowEnd)return null;
SHARED.envTried=true;
try{
var pm=new THREE.PMREMGenerator(renderer);
if(pm.compileEquirectangularShader)pm.compileEquirectangularShader();
var envSc=new THREE.Scene();
// Warm sky dome
var skyGeo=new THREE.SphereGeometry(20,16,10);
var skyPos=skyGeo.attributes.position,skyCols=[];
var colTop=new THREE.Color('#6BA8E8'),colMid=new THREE.Color('#E8EEF5'),colGnd=new THREE.Color('#3F6F36');
var tmp=new THREE.Color();
for(var i=0;i<skyPos.count;i++){
var ny=skyPos.getY(i)/20;
if(ny>=0)tmp.copy(colMid).lerp(colTop,Math.min(1,Math.pow(ny,0.65)));
else tmp.copy(colMid).lerp(colGnd,Math.min(1,Math.pow(-ny,0.45)));
skyCols.push(tmp.r,tmp.g,tmp.b);
}
skyGeo.setAttribute('color',new THREE.Float32BufferAttribute(skyCols,3));
envSc.add(new THREE.Mesh(skyGeo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
// Sun + stadium floodlight specular discs
var sun=new THREE.Mesh(new THREE.CircleGeometry(3.2,16),new THREE.MeshBasicMaterial({color:'#FFF4DC'}));
sun.position.set(-10,12,10);sun.lookAt(0,0,0);envSc.add(sun);
var fl1=new THREE.Mesh(new THREE.PlaneGeometry(5,1.6),new THREE.MeshBasicMaterial({color:'#F5FAFF'}));
fl1.position.set(12,9,-10);fl1.lookAt(0,0,0);envSc.add(fl1);
var fl2=new THREE.Mesh(new THREE.PlaneGeometry(5,1.6),new THREE.MeshBasicMaterial({color:'#EEF6FF'}));
fl2.position.set(-12,8,-10);fl2.lookAt(0,0,0);envSc.add(fl2);
var rt=pm.fromScene(envSc,0.035);
SHARED.envMap=rt?rt.texture:null;
skyGeo.dispose();sun.geometry.dispose();sun.material.dispose();fl1.geometry.dispose();fl1.material.dispose();fl2.geometry.dispose();fl2.material.dispose();
pm.dispose();
if(SHARED.envMap){
['standard'].forEach(function(md){
var c=MAT.lit[md];
if(!c)return;
if(c.helmetGloss){c.helmetGloss.envMap=SHARED.envMap;c.helmetGloss.envMapIntensity=0.68;c.helmetGloss.needsUpdate=true;}
if(c.helmetMet){c.helmetMet.envMap=SHARED.envMap;c.helmetMet.envMapIntensity=0.95;c.helmetMet.needsUpdate=true;}
if(c.steelMat){c.steelMat.envMap=SHARED.envMap;c.steelMat.envMapIntensity=1.05;c.steelMat.needsUpdate=true;}
if(c.leatherMat){c.leatherMat.envMap=SHARED.envMap;c.leatherMat.envMapIntensity=0.32;c.leatherMat.needsUpdate=true;}
});
}
}catch(e){SHARED.envMap=null;}
return SHARED.envMap;
}

function litMaterial(p,tag){
var m;
if(MAT.mode==='lambert'){
var q={};
for(var k in p)if(Object.prototype.hasOwnProperty.call(p,k)&&k!=='roughness'&&k!=='metalness'&&k!=='bumpMap'&&k!=='bumpScale'&&k!=='envMap'&&k!=='envMapIntensity')q[k]=p[k];
m=new THREE.MeshLambertMaterial(q);
}else{
m=new THREE.MeshStandardMaterial(p);
}
m.userData.tcLit=tag;
return m;
}
function bodyMaterial(){
var L=litCache();
if(!L.mat)L.mat=litMaterial({vertexColors:true,roughness:0.66,metalness:0.0},'body');
return L.mat;
}
function clothMaterial(){
var L=litCache();
if(!L.clothMat)L.clothMat=litMaterial({vertexColors:true,roughness:0.92,metalness:0.0},'cloth');
return L.clothMat;
}
function leatherMaterial(){
var L=litCache();
if(!L.leatherMat){
var lp={vertexColors:true,roughness:0.42,metalness:0.06};
if(SHARED.envMap){lp.envMap=SHARED.envMap;lp.envMapIntensity=0.32;}
L.leatherMat=litMaterial(lp,'leather');
}
return L.leatherMat;
}
function steelMaterial(){
var L=litCache();
if(!L.steelMat){
var sp={vertexColors:true,roughness:0.22,metalness:0.9};
if(SHARED.envMap){sp.envMap=SHARED.envMap;sp.envMapIntensity=1.05;}
L.steelMat=litMaterial(sp,'steel');
}
return L.steelMat;
}
function isMetallicHex(hex){
if(!isHex(hex))return false;
var c=hexToRgb(hex),mx=Math.max(c[0],c[1],c[2]),mn=Math.min(c[0],c[1],c[2]),sat=mx>0?(mx-mn)/mx:0;
var warmGold=c[0]>0.68&&c[1]>0.54&&c[2]<0.42&&c[0]>=c[1];
var silver=sat<0.12&&mx>0.55&&mx<0.9;
return warmGold||silver;
}
function helmetShellMaterial(hex){
var L=litCache(),met=isMetallicHex(hex),k=met?'helmetMet':'helmetGloss';
if(!L[k]){
var hp={vertexColors:true,roughness:met?0.22:0.18,metalness:met?0.56:0.16};
if(SHARED.envMap){hp.envMap=SHARED.envMap;hp.envMapIntensity=met?0.95:0.68;}
L[k]=litMaterial(hp,k);
}
return L[k];
}
var JERSEY_TEX={},JERSEY_KEYS=[],JERSEY_MAX=48;
var BACKPLATE_TEX={},BACKPLATE_KEYS=[],BACKPLATE_MAX=96;
function jerseyKey(kit,res){
var sz=res===RES.high?512:256;
return [sz,MAT.mode,kitDesign(kit),kit.shirt,kit.accent,kitTrim(kit),kit.code||''].join('|');
}
function drawShieldPath(g,cx,cy,w,h){
g.beginPath();
g.moveTo(cx-w*0.5,cy-h*0.44);
g.lineTo(cx+w*0.5,cy-h*0.44);
g.lineTo(cx+w*0.5,cy+h*0.04);
g.quadraticCurveTo(cx+w*0.46,cy+h*0.38,cx,cy+h*0.54);
g.quadraticCurveTo(cx-w*0.46,cy+h*0.38,cx-w*0.5,cy+h*0.04);
g.closePath();
}
function drawStar(g,cx,cy,rOut,rIn,n){
g.beginPath();
for(var i=0;i<n*2;i++){
var a= -Math.PI/2+i*Math.PI/n,r=i%2?rIn:rOut;
if(i===0)g.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);
else g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);
}
g.closePath();
}
function paintJerseyAtlas(g,W,H,kit){
var S=kit.shirt||'#2E6FD8',A=kit.accent||'#F4C430',T=kitTrim(kit);
var design=kitDesign(kit),pw=W*0.5;
var darkS=shade(S,0.68),litS=mix(S,'#FFFFFF',0.12);
// 1. Base saturated fabric fill
g.fillStyle=S;
g.fillRect(0,0,W,H);
// 2. Render design pattern cleanly on BOTH front (0..pw) and back (pw..W)
[0,pw].forEach(function(ox,side){
g.save();
g.beginPath();g.rect(ox,0,pw,H);g.clip();
var cx=ox+pw*0.5;
if(design==='panels'){
// Modern athletic side panels + crisp geometric chest shatter motif
g.fillStyle=shade(S,0.82);
g.beginPath();g.moveTo(ox,0);g.lineTo(cx,H*0.24);g.lineTo(ox+pw,0);g.closePath();g.fill();
g.fillStyle=A;
g.beginPath();g.moveTo(ox,H*0.18);g.lineTo(ox+pw*0.11,H*0.25);g.lineTo(ox+pw*0.09,H*0.92);g.lineTo(ox,H*0.96);g.closePath();g.fill();
g.beginPath();g.moveTo(ox+pw,H*0.18);g.lineTo(ox+pw*0.89,H*0.25);g.lineTo(ox+pw*0.91,H*0.92);g.lineTo(ox+pw,H*0.96);g.closePath();g.fill();
// Shoulder panel accent
g.fillStyle=A;
g.fillRect(ox,0,pw,H*0.16);
g.fillStyle=T;
g.fillRect(ox,H*0.16,pw,H*0.016);
if(side===0){
// Subtle low-poly geometric chest facets like modern franchise kits
g.save();g.globalAlpha=0.22;g.fillStyle=A;
g.beginPath();g.moveTo(cx-pw*0.28,H*0.36);g.lineTo(cx+pw*0.06,H*0.28);g.lineTo(cx-pw*0.04,H*0.56);g.closePath();g.fill();
g.beginPath();g.moveTo(cx+pw*0.28,H*0.42);g.lineTo(cx-pw*0.02,H*0.58);g.lineTo(cx+pw*0.22,H*0.72);g.closePath();g.fill();
g.fillStyle=T;
g.beginPath();g.moveTo(cx-pw*0.32,H*0.58);g.lineTo(cx-pw*0.08,H*0.52);g.lineTo(cx-pw*0.22,H*0.78);g.closePath();g.fill();
g.restore();
}
}else if(design==='sides'){
g.fillStyle=A;
g.fillRect(ox,H*0.08,pw*0.14,H*0.92);
g.fillRect(ox+pw*0.86,H*0.08,pw*0.14,H*0.92);
g.fillStyle=T;
g.fillRect(ox+pw*0.14,H*0.08,pw*0.02,H*0.92);
g.fillRect(ox+pw*0.84,H*0.08,pw*0.02,H*0.92);
g.save();g.globalAlpha=0.16;g.fillStyle=A;
g.beginPath();g.moveTo(cx,H*0.26);g.lineTo(cx+pw*0.32,H*0.5);g.lineTo(cx,H*0.74);g.lineTo(cx-pw*0.32,H*0.5);g.closePath();g.fill();
g.restore();
}else if(design==='hoop'){
g.fillStyle=A;g.fillRect(ox,H*0.34,pw,H*0.2);
g.fillStyle=T;g.fillRect(ox,H*0.32,pw,H*0.022);g.fillRect(ox,H*0.54,pw,H*0.022);
}else if(design==='sash'){
g.fillStyle=A;
g.beginPath();g.moveTo(ox+pw*0.08,0);g.lineTo(ox+pw*0.38,0);g.lineTo(ox+pw*0.96,H);g.lineTo(ox+pw*0.66,H);g.closePath();g.fill();
g.strokeStyle=T;g.lineWidth=Math.max(2,W*0.012);
g.beginPath();g.moveTo(ox+pw*0.08,0);g.lineTo(ox+pw*0.66,H);g.stroke();
g.beginPath();g.moveTo(ox+pw*0.38,0);g.lineTo(ox+pw*0.96,H);g.stroke();
}else if(design==='yoke'){
g.fillStyle=A;g.fillRect(ox,0,pw,H*0.27);
g.fillStyle=T;g.fillRect(ox,H*0.27,pw,H*0.024);
g.save();g.globalAlpha=0.14;g.fillStyle=litS;
g.beginPath();g.moveTo(cx-pw*0.36,H*0.38);g.lineTo(cx+pw*0.36,H*0.38);g.lineTo(cx,H*0.64);g.closePath();g.fill();
g.restore();
}else if(design==='chevron'){
g.fillStyle=A;
g.beginPath();g.moveTo(ox,H*0.3);g.lineTo(cx,H*0.52);g.lineTo(ox+pw,H*0.3);g.lineTo(ox+pw,H*0.44);g.lineTo(cx,H*0.66);g.lineTo(ox,H*0.44);g.closePath();g.fill();
g.strokeStyle=T;g.lineWidth=Math.max(2,W*0.012);
g.beginPath();g.moveTo(ox,H*0.3);g.lineTo(cx,H*0.52);g.lineTo(ox+pw,H*0.3);g.stroke();
g.beginPath();g.moveTo(ox,H*0.44);g.lineTo(cx,H*0.66);g.lineTo(ox+pw,H*0.44);g.stroke();
}else if(design==='fade'){
var gr=g.createLinearGradient(0,H*0.18,0,H);
gr.addColorStop(0,S);gr.addColorStop(1,A);
g.fillStyle=gr;g.fillRect(ox,0,pw,H);
g.save();g.globalAlpha=0.16;g.fillStyle=T;
for(var f=0;f<5;f++){
var fy=H*(0.32+f*0.11);
g.beginPath();g.moveTo(ox+pw*0.08,fy);g.lineTo(cx,fy+H*0.06);g.lineTo(ox+pw*0.92,fy);g.lineTo(ox+pw*0.92,fy+H*0.014);g.lineTo(cx,fy+H*0.074);g.lineTo(ox+pw*0.08,fy+H*0.014);g.closePath();g.fill();
}
g.restore();
}else if(design==='stripes'){
g.fillStyle=A;
var sw=pw/7;
for(var si=1;si<7;si+=2)g.fillRect(ox+si*sw,0,sw,H);
}else if(design==='halves'){
g.fillStyle=A;g.fillRect(cx,0,pw*0.5,H);
g.fillStyle=T;g.fillRect(cx-W*0.005,0,W*0.01,H);
}else if(design==='whites'){
// Crisp cream Test cricket sweater V-trim on front, clean shallow collar band on back
if(side===0){
g.fillStyle=A;
g.beginPath();g.moveTo(cx-pw*0.24,0);g.lineTo(cx,H*0.24);g.lineTo(cx+pw*0.24,0);g.lineTo(cx+pw*0.18,0);g.lineTo(cx,H*0.18);g.lineTo(cx-pw*0.18,0);g.closePath();g.fill();
g.strokeStyle=T;g.lineWidth=Math.max(1.5,W*0.006);
g.beginPath();g.moveTo(cx-pw*0.26,0);g.lineTo(cx,H*0.26);g.lineTo(cx+pw*0.26,0);g.stroke();
}else{
g.fillStyle=A;g.fillRect(ox,H*0.035,pw,H*0.026);
g.fillStyle=T;g.fillRect(ox,H*0.068,pw,H*0.01);
}
}else if(design==='classic'){
g.fillStyle=T;g.fillRect(ox,H*0.94,pw,H*0.06);
}
// 3. Subtle breathable athletic knit weave micro-texture
g.save();g.globalAlpha=0.055;g.fillStyle='#000000';
var step=Math.max(4,Math.round(W/96));
for(var yy=0;yy<H;yy+=step){
for(var xx=ox+(yy%(step*2)?step/2:0);xx<ox+pw;xx+=step){
g.fillRect(xx,yy,1.5,1.5);
}
}
g.restore();
// 4. Tailored contour shading (underarms + waist taper depth)
var aoL=g.createLinearGradient(ox,0,ox+pw*0.22,0);
aoL.addColorStop(0,'rgba(0,0,0,0.22)');aoL.addColorStop(1,'rgba(0,0,0,0)');
g.fillStyle=aoL;g.fillRect(ox,0,pw*0.22,H);
var aoR=g.createLinearGradient(ox+pw,0,ox+pw*0.78,0);
aoR.addColorStop(0,'rgba(0,0,0,0.22)');aoR.addColorStop(1,'rgba(0,0,0,0)');
g.fillStyle=aoR;g.fillRect(ox+pw*0.78,0,pw*0.22,H);
var hemAo=g.createLinearGradient(0,H*0.82,0,H);
hemAo.addColorStop(0,'rgba(0,0,0,0)');hemAo.addColorStop(1,'rgba(0,0,0,0.2)');
g.fillStyle=hemAo;g.fillRect(ox,H*0.82,pw,H*0.18);
// Crisp waist hem trim piping
g.fillStyle=design==='whites'?A:T;
g.fillRect(ox,H*0.968,pw,H*0.018);
if(side===0){
// FRONT: Collar V-placket + buttons + team crest shield + right-chest mark + subtle chest band
g.fillStyle=darkS;
g.beginPath();g.moveTo(cx-pw*0.045,0);g.lineTo(cx+pw*0.045,0);g.lineTo(cx+pw*0.032,H*0.21);g.lineTo(cx,H*0.24);g.lineTo(cx-pw*0.032,H*0.21);g.closePath();g.fill();
g.strokeStyle=T;g.lineWidth=Math.max(1.5,W*0.005);g.stroke();
[0.1,0.16].forEach(function(by){
g.fillStyle=T;g.beginPath();g.arc(cx,H*by,Math.max(1.6,W*0.005),0,Math.PI*2);g.fill();
});
// Left-chest embroidered crest shield (viewer's right of center on front)
var bx=cx+pw*0.19,by2=H*0.29,bw=pw*0.165,bh=H*0.125;
g.save();
drawShieldPath(g,bx,by2,bw,bh);
g.fillStyle=darkS;g.fill();
g.lineWidth=Math.max(2,W*0.007);g.strokeStyle=T;g.stroke();
drawShieldPath(g,bx,by2,bw*0.76,bh*0.76);
g.fillStyle=A;g.fill();
var codeTxt=(kit.code||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3);
if(codeTxt){
g.fillStyle=kitLum(A)>0.55?'#14171D':'#FFFFFF';
g.font='900 '+Math.round(bw*0.4)+'px "Arial Black", Impact, Arial, sans-serif';
g.textAlign='center';g.textBaseline='middle';
g.fillText(codeTxt,bx,by2+bh*0.04,bw*0.7);
}else{
drawStar(g,bx,by2+bh*0.02,bw*0.24,bw*0.1,5);
g.fillStyle=kitLum(A)>0.55?'#14171D':'#FFFFFF';g.fill();
}
g.restore();
// Right-chest crisp maker emblem
var mx=cx-pw*0.19,my=H*0.29;
g.fillStyle=T;
g.beginPath();g.moveTo(mx,my-H*0.024);g.lineTo(mx+pw*0.045,my);g.lineTo(mx,my+H*0.024);g.lineTo(mx-pw*0.045,my);g.closePath();g.fill();
// Clean mid-chest team code wordmark
if(codeTxt&&design!=='whites'){
g.save();
g.font='900 '+Math.round(pw*0.18)+'px "Arial Black", Impact, Arial, sans-serif';
g.textAlign='center';g.textBaseline='middle';
var fg=kitLum(design==='hoop'?A:S)>0.55?'#14171D':'#FFFFFF';
g.lineWidth=Math.max(2,W*0.009);g.strokeStyle='rgba(0,0,0,0.45)';
g.strokeText(codeTxt,cx,H*0.47,pw*0.56);
g.fillStyle=fg;
g.fillText(codeTxt,cx,H*0.47,pw*0.56);
g.restore();
}
}else{
// BACK: Clean upper yoke trim piping (player surname + bold number rendered on dedicated curved back-plate mesh)
g.fillStyle=design==='whites'?A:T;
g.fillRect(ox+pw*0.2,H*0.105,pw*0.6,H*0.018);
g.save();g.globalAlpha=0.12;g.fillStyle='#000000';
g.fillRect(ox+pw*0.18,H*0.123,pw*0.64,H*0.007);
g.restore();
}
g.restore();
});
// Clean divider stroke hidden off-UV
}
function jerseyMaterial(kit,res){
var k=jerseyKey(kit,res),hit=JERSEY_TEX[k];
if(hit)return hit.mat;
if(JERSEY_KEYS.length>=JERSEY_MAX){
var oldK=JERSEY_KEYS.shift(),old=JERSEY_TEX[oldK];
if(old){old.mat.userData.tcGone=true;old.tex.dispose();old.mat.dispose();}
delete JERSEY_TEX[oldK];
}
var sz=res===RES.high?512:256,c=canvasEl(sz,sz),g=c.getContext('2d');
paintJerseyAtlas(g,sz,sz,kit);
var tex=new THREE.CanvasTexture(c);
tex.encoding=THREE.sRGBEncoding;
tex.anisotropy=sz>=512?4:2;
var jProps={map:tex,roughness:0.84,metalness:0.0};
if(!LOD.lowEnd&&MAT.mode==='standard'){
var wv=jerseyWeaveTex();
if(wv){jProps.bumpMap=wv;jProps.bumpScale=0.0028;}
}
var mat=litMaterial(jProps,'jersey');
JERSEY_TEX[k]={mat:mat,tex:tex,kit:kit,res:res};
JERSEY_KEYS.push(k);
return mat;
}
function backPlateKey(kit,res){
var sz=res===RES.high?256:128;
var sName=String(kit.shirtName||'').toUpperCase().slice(0,14);
var sNo=kit.shirtNo!==undefined&&kit.shirtNo!==null?String(kit.shirtNo):'';
return [sz,MAT.mode,kitDesign(kit),kit.shirt,kit.accent,kitTrim(kit),sName,sNo].join('|');
}
function paintBackPlate(g,W,H,kit){
g.clearRect(0,0,W,H);
var S=kit.shirt||'#2E6FD8',A=kit.accent||'#F4C430',T=kitTrim(kit),design=kitDesign(kit);
var JN=TC.JerseyNumbers;
var ink=(JN&&typeof JN.contrastInk==='function')?JN.contrastInk(S,A,T,design):{
fill:kitLum(S)>0.55?'#151820':'#FFFFFF',
outline:design==='whites'?'rgba(255,255,255,0.22)':T,
nameFill:kitLum(S)>0.55?'#151820':'#FFFFFF',
isWhites:design==='whites'
};
var sName=String(kit.shirtName||'').toUpperCase().replace(/[^A-Z0-9 '\-]/g,'').trim().slice(0,14);
var hasNo=kit.shirtNo!==undefined&&kit.shirtNo!==null&&kit.shirtNo!=='';
var num=hasNo?String(kit.shirtNo).replace(/[^0-9]/g,'').slice(0,2):'';
var cx=W*0.5;
g.textAlign='center';g.textBaseline='middle';
// Upper player surname (auto-fitted cleanly within shirt shoulder width)
if(sName){
var maxNW=W*0.86;
var nSize=Math.round(H*(ink.isWhites?0.135:0.15));
var nFont=ink.isWhites?'700 '+nSize+'px Georgia, "Times New Roman", serif':'900 '+nSize+'px "Arial Black", Impact, Arial, sans-serif';
g.font=nFont;
var tw=g.measureText(sName).width;
if(tw>maxNW){
nSize=Math.max(Math.round(H*0.075),Math.floor(nSize*maxNW/tw));
nFont=ink.isWhites?'700 '+nSize+'px Georgia, "Times New Roman", serif':'900 '+nSize+'px "Arial Black", Impact, Arial, sans-serif';
g.font=nFont;
}
if(!ink.isWhites){
g.lineWidth=Math.max(2,W*0.018);
g.lineJoin='round';
g.strokeStyle=ink.outline;
g.strokeText(sName,cx,H*0.21,maxNW);
}
g.fillStyle=ink.nameFill;
g.fillText(sName,cx,H*0.21,maxNW);
}
// Bold athletic 0-99 jersey number
if(num){
var numSize=Math.round(H*(num.length>1?0.52:0.56));
var numFont=ink.isWhites?'700 '+numSize+'px Georgia, "Times New Roman", serif':'900 '+numSize+'px "Arial Black", Impact, Arial, sans-serif';
g.font=numFont;
var ny=sName?H*0.60:H*0.54;
if(!ink.isWhites){
g.save();
g.shadowColor='rgba(0,0,0,0.28)';
g.shadowBlur=Math.max(2,W*0.015);
g.shadowOffsetY=Math.max(1,H*0.01);
g.lineWidth=Math.max(3,W*0.026);
g.lineJoin='round';
g.strokeStyle=ink.outline;
g.strokeText(num,cx,ny,W*0.84);
g.restore();
}
g.fillStyle=ink.fill;
g.fillText(num,cx,ny,W*0.84);
// Subtle bottom jersey hem bar on LOI numbers
if(!ink.isWhites){
g.fillStyle=ink.outline;
g.fillRect(cx-W*0.18,H*0.91,W*0.36,Math.max(2,H*0.016));
}
}
}
function backPlateMaterial(kit,res){
var k=backPlateKey(kit,res),hit=BACKPLATE_TEX[k];
if(hit){
var idx=BACKPLATE_KEYS.indexOf(k);
if(idx>=0){BACKPLATE_KEYS.splice(idx,1);BACKPLATE_KEYS.push(k);}
return hit.mat;
}
if(BACKPLATE_KEYS.length>=BACKPLATE_MAX){
var oldK=BACKPLATE_KEYS.shift(),old=BACKPLATE_TEX[oldK];
if(old){old.mat.userData.tcGone=true;old.tex.dispose();old.mat.dispose();}
delete BACKPLATE_TEX[oldK];
}
var sz=res===RES.high?256:128,c=canvasEl(sz,sz),g=c.getContext('2d');
paintBackPlate(g,sz,sz,kit);
var tex=new THREE.CanvasTexture(c);
tex.encoding=THREE.sRGBEncoding;
tex.anisotropy=sz>=256?4:2;
var mat=litMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,roughness:0.78,metalness:0.0},'backplate');
BACKPLATE_TEX[k]={mat:mat,tex:tex};
BACKPLATE_KEYS.push(k);
return mat;
}
function backPlateGeo(bd,q){
var res0=resFor(q);
var key='bplate|'+bd.w+'|'+bd.belly+'|'+resTag(res0);
return cachedGeo(key,function(){
var w=bd.w,be=bd.belly;
var tz=function(y){return lerp(0.95,0.62,U.smoothstep(-0.1,0.07,y));};
// Sample exact torso rear profile from mid-back (y=-0.01) to upper shoulder blades (y=0.295)
var ys=[-0.01,0.04,0.09,0.14,0.19,0.24,0.275,0.295];
var rs=[0.143*w*be,0.148*w*be,0.156*w*be,0.165*w,0.173*w,0.179*w,0.168*w,0.160*w];
var segU=res0===RES.high?10:6;
var phiSpan=0.92; // half-angle across back (~105° total)
var off=0.0045;
var pos=[],nor=[],uv=[],idx=[];
var rows=ys.length,cols=segU+1;
for(var r=0;r<rows;r++){
var y=ys[r],rad=rs[r],zf=y<0.24?tz(y):YOKE_Z;
var v=clamp((y-ys[0])/(ys[rows-1]-ys[0]),0,1);
for(var c=0;c<cols;c++){
var u=c/segU;
// Standing behind player (-Z looking toward +Z): viewer's LEFT is +X (u=0), RIGHT is -X (u=1)
var phi=Math.PI+(u-0.5)*2*phiSpan;
var sx=Math.sin(phi),cz=Math.cos(phi);
var nx=sx,nz=cz/Math.max(0.4,zf),nl=Math.sqrt(nx*nx+nz*nz)||1;
nx/=nl;nz/=nl;
var px=sx*rad+nx*off;
var pz=cz*rad*zf+nz*off;
pos.push(px,y,pz);
nor.push(nx,0,nz);
uv.push(u,v);
}
}
for(var rr=0;rr<rows-1;rr++){
for(var cc=0;cc<segU;cc++){
var a=rr*cols+cc,b=a+1,d=a+cols,e=d+1;
// CCW facing outward (-Z): (b-a) x (d-a) = (-X) x (+Y) = -Z
idx.push(a,b,d,b,e,d);
}
}
var g=new THREE.BufferGeometry();
g.setIndex(idx);
g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
g.computeBoundingSphere();
return g;
});
}
function torsoTexGeo(bd,kit,q){
var res0=resFor(q),seg=res0===RES.high?12:10;
var key='torsotex|'+bd.w+'|'+bd.belly+'|'+kit.shirt+'|'+kit.accent+'|'+kitTrim(kit)+'|'+kitDesign(kit)+'|'+resTag(res0);
return cachedGeo(key,function(){
var w=bd.w,be=bd.belly;
var tz=function(y){return lerp(0.95,0.62,U.smoothstep(-0.1,0.07,y));};
var body=[[0.160*w*be,-0.182],[0.153*w*be,-0.156],[0.144*w*be,-0.098],[0.139*w*be,-0.042],[0.151*w*be,0.064],[0.171*w,0.176],[0.180*w,0.244]];
var yoke=yokeProfile(w),prof=body.concat(yoke.slice(1));
var pts=prof.map(function(p){return new THREE.Vector2(Math.max(p[0],0.0001),p[1]);});
var yMin=-0.185,yMax=0.365,halfX=0.205*w;
var pos=[],nor=[],uv=[],col=[];
function addHalf(phiStart,isFront){
var g=new THREE.LatheGeometry(pts,seg,phiStart,Math.PI);
var p=g.attributes.position,i,x,y,z,zf;
for(i=0;i<p.count;i++){
y=p.getY(i);zf=y<0.24?tz(y):YOKE_Z;
p.setZ(i,p.getZ(i)*zf);
}
g.computeVertexNormals();
var ng=g.toNonIndexed(),np=ng.attributes.position,nn=ng.attributes.normal;
for(i=0;i<np.count;i++){
x=np.getX(i);y=np.getY(i);z=np.getZ(i);
var nx=nn.getX(i),ny=nn.getY(i),nz=nn.getZ(i);
pos.push(x,y,z);nor.push(nx,ny,nz);
var v=clamp((y-yMin)/(yMax-yMin),0,1);
var u=isFront?0.25+clamp(x/halfX,-1,1)*0.23:0.75-clamp(x/halfX,-1,1)*0.23;
uv.push(u,v);col.push(1,1,1);
}
ng.dispose();g.dispose();
}
addHalf(-Math.PI/2,true);
addHalf(Math.PI/2,false);
// Subtle collar ring & lining cap mapped to matching UV bands (CanvasTexture flipY=true: v=1 top, v=0 bottom)
var b=new Builder();
var trCol=kitTrim(kit),design=kitDesign(kit);
var collarCol=design==='hoop'||design==='yoke'||design==='classic'||design==='halves'||design==='fade'?trCol:
design==='chevron'||design==='stripes'||design==='whites'||design==='sides'?kit.accent:shade(kit.shirt,0.8);
var collar=new THREE.TorusGeometry(0.068*Math.sqrt(w),0.015,6,14);
collar.rotateX(Math.PI/2);
b.add(collar,collarCol,{p:[0,0.348,0.004],s:[1,1,0.92]});
addShirtLining(b,body,w,seg*2,tz,design==='fade'?kit.accent:kit.shirt);
var extra=b.build(),ep=extra.attributes.position,en=extra.attributes.normal;
for(var ei=0;ei<ep.count;ei++){
pos.push(ep.getX(ei),ep.getY(ei),ep.getZ(ei));
nor.push(en.getX(ei),en.getY(ei),en.getZ(ei));
var ey=ep.getY(ei);
// Fixed inverted UV: collar at top (ey>0.33) samples upper yoke band (v=0.96), lining samples dark bottom hem AO (v=0.022)
uv.push(0.25,ey>0.33?0.96:0.022);
col.push(1,1,1);
}
extra.dispose();
var out=new THREE.BufferGeometry();
out.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
out.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
out.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
out.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
out.computeBoundingSphere();
return out;
});
}
function canvasEl(w,h){
var c=document.createElement('canvas');c.width=w;c.height=h;return c;
}
function labelMaterial(){
var L=litCache();
if(L.labelMat)return L.labelMat;
if(!SHARED.labelTex){
var c=canvasEl(256,64),g=c.getContext('2d');
g.fillStyle='#0B0D10';g.fillRect(0,0,256,64);
g.fillStyle='#F4F4F2';
g.font='bold 46px "Arial Black", Impact, Arial, sans-serif';
g.textAlign='center';g.textBaseline='middle';
g.fillText('POLICE',128,35,236);
var tex=SHARED.labelTex=new THREE.CanvasTexture(c);
tex.encoding=THREE.sRGBEncoding;
tex.anisotropy=2;
}
L.labelMat=litMaterial({map:SHARED.labelTex,roughness:0.9,metalness:0},'label');
return L.labelMat;
}









var STICKER_MATS={},STICKER_COUNT=0;
function paintPlainSticker(g,style,k){
var bg=style.stickerBg||'#F4ECD8',fg=style.stickerFg||'#14171C',ac=style.accent||'#B81E2A',text=style.sticker.toUpperCase();
g.clearRect(0,0,512*k,512*k);

[[0,0,512,168],[0,172,512,160],[16,336,480,56],[176,396,160,48]].forEach(function(r){
var x=r[0]*k,W=r[2]*k,y=r[1]*k,H=r[3]*k,st=Math.round(H*0.11),size=Math.round(H*0.62);
g.fillStyle=bg;g.fillRect(x,y,W,H);
g.fillStyle=ac;g.fillRect(x,y,W,st);g.fillRect(x,y+H-st,W,st);
g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
g.font='900 '+size+'px "Arial Black", Impact, Arial, sans-serif';
var wMax=W*0.9,tw=g.measureText(text).width;
if(tw>wMax){size=Math.max(6,Math.floor(size*wMax/tw));g.font='900 '+size+'px "Arial Black", Impact, Arial, sans-serif';}
g.fillText(text,x+W/2,y+H/2+1,wMax);
});
}
function stickerMaterial(style){
var bg=style.stickerBg||'#F4ECD8',fg=style.stickerFg||'#14171C',ac=style.accent||'#B81E2A';
var BB=TC.BatBrands,brand=style.brand&&BB&&BB.has(style.brand)?style.brand:'';
var key=style.sticker+'|'+bg+'|'+fg+'|'+ac+'|'+brand+'|'+MAT.mode;
if(STICKER_MATS[key])return STICKER_MATS[key];
if(STICKER_COUNT>=32){
for(var k in STICKER_MATS){STICKER_MATS[k].userData.tcGone=true;STICKER_MATS[k].map.dispose();STICKER_MATS[k].dispose();}
STICKER_MATS={};STICKER_COUNT=0;
}
var sc=MAT.mode==='lambert'?0.5:1,c=canvasEl(512*sc,512*sc),g=c.getContext('2d');
var draw=function(){
g.setTransform(1,0,0,1,0,0);
if(!(brand&&BB.paintSticker(g,brand,sc)))paintPlainSticker(g,style,sc);
};
draw();
var tex=new THREE.CanvasTexture(c);
tex.encoding=THREE.sRGBEncoding;
tex.anisotropy=sc<1?2:4;
tex.premultiplyAlpha=true;
var m=litMaterial({map:tex,transparent:true,premultipliedAlpha:true,roughness:0.72,metalness:0,polygonOffset:true,polygonOffsetFactor: -1,polygonOffsetUnits: -1},'sticker');
if(brand&& !BB.fontsReady()){
BB.whenFonts(function(){
if(m.userData.tcGone)return;
draw();tex.needsUpdate=true;
var tw=MIRROR_MATS[m.uuid];
if(tw&&tw.map)tw.map.needsUpdate=true;
});
}
STICKER_MATS[key]=m;STICKER_COUNT++;
return m;
}

var GLOW_BAT_MATS={};
function glowBatMaterial(hex){
var k=hex+'|'+MAT.mode;
if(!GLOW_BAT_MATS[k]){
GLOW_BAT_MATS[k]=litMaterial({vertexColors:true,roughness:0.85,metalness:0,emissive:lin(hex).clone(),emissiveIntensity:0.32},'glowBat');
}
return GLOW_BAT_MATS[k];
}
var GLOW_VERT=[
'varying vec3 vN;','varying vec3 vV;',
'void main() {',
'  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
'  vN = normalize(normalMatrix * normal);','  vV = normalize(-mv.xyz);',
'  gl_Position = projectionMatrix * mv;',
'}'].join('\n');
var GLOW_FRAG=[
'uniform vec3 uColor;','uniform float uIntensity;',
'varying vec3 vN;','varying vec3 vV;',
'void main() {',
'  float rim = 1.0 - abs(dot(normalize(vN), normalize(vV)));',
'  float a = uIntensity * (0.05 + 1.5 * pow(rim, 2.0));',
'  vec3 col = mix(uColor, vec3(1.0, 0.95, 0.8), 0.2 * (1.0 - rim));',
'  vec4 enc = linearToOutputTexel(vec4(col, 1.0));',
'  gl_FragColor = vec4(enc.rgb * a, 1.0);',
'}'].join('\n');

function glowShellMaterial(hex){
return new THREE.ShaderMaterial({
uniforms:{uColor:{value:lin(hex).clone()},uIntensity:{value:0}},
vertexShader:GLOW_VERT,fragmentShader:GLOW_FRAG,
transparent:true,depthWrite:false,blending:THREE.AdditiveBlending
});
}









var SKIN1={
base:'#ifdef USE_SKINNING\n\tmat4 boneMatX = getBoneMatrix( skinIndex.x );\n#endif',
normal:'#ifdef USE_SKINNING\n\tmat4 skinMatrix = bindMatrixInverse * boneMatX * bindMatrix;\n'+
'\tobjectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;\n#endif',
pos:'#ifdef USE_SKINNING\n\ttransformed = ( bindMatrixInverse * ( boneMatX * ( bindMatrix * vec4( transformed, 1.0 ) ) ) ).xyz;\n#endif'
};

function singleBoneSkinning(mat,key,rim){
var lambert= !!mat.isMeshLambertMaterial;
mat.onBeforeCompile=function(sh){
sh.vertexShader=sh.vertexShader
.replace('#include <skinbase_vertex>',SKIN1.base)
.replace('#include <skinnormal_vertex>',SKIN1.normal)
.replace('#include <skinning_vertex>',SKIN1.pos);
if(rim&&lambert){

sh.uniforms.uRimColor=rim.color;sh.uniforms.uRimPow=rim.pow;
sh.vertexShader='uniform float uRimPow;\nvarying float vTcRim;\n'+sh.vertexShader.replace('#include <lights_lambert_vertex>',
'#include <lights_lambert_vertex>\n\tvTcRim = pow(1.0 - clamp(dot(normalize(transformedNormal), normalize(-mvPosition.xyz)), 0.0, 1.0), uRimPow);');
sh.fragmentShader='uniform vec3 uRimColor;\nvarying float vTcRim;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',
'#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += uRimColor * mix(vec3(1.0), diffuseColor.rgb, 0.45) * vTcRim;');
}else if(rim){
sh.uniforms.uRimColor=rim.color;sh.uniforms.uRimPow=rim.pow;
sh.fragmentShader='uniform vec3 uRimColor;\nuniform float uRimPow;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',
'#include <emissivemap_fragment>\n\tfloat tcRim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), uRimPow);\n'+
'\ttotalEmissiveRadiance += uRimColor * mix(vec3(1.0), diffuseColor.rgb, 0.45) * tcRim;');
}
};
if(lambert)key+='-lambert';
mat.customProgramCacheKey=function(){return key;};
return mat;
}





var RIM={color:'#DDEBFF',strength:0.42,pow:2.4};




var RIM_FIELD={fielder:1,keeper:1,umpire:1};
function rimDefault(role){
if(role==='batter'||role==='bowler')return true;
return MAT.mode==='standard'&&RIM_FIELD[role]===1&& !(TC.Params&&TC.Params.rimall==='0');
}
function proxyMaterial(rim){
var k=rim?'proxyRim':'proxyMat',L=litCache();
if(!L[k]){
var m=litMaterial({vertexColors:true,roughness:0.85,metalness:0,skinning:true},'proxy');



L[k]=rim?singleBoneSkinning(m,'tc-skin1-body-rim',{color:{value:lin(RIM.color).clone().multiplyScalar(RIM.strength)},pow:{value:RIM.pow}})
:m.isMeshLambertMaterial?singleBoneSkinning(m,'tc-skin1-body-rim',{color:{value:new THREE.Color(0,0,0)},pow:{value:RIM.pow}})
:singleBoneSkinning(m,'tc-skin1-body');
}
return L[k];
}
function proxyDepthMaterial(){
if(!SHARED.proxyDepth){
SHARED.proxyDepth=singleBoneSkinning(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,skinning:true}),'tc-skin1-depth');
}
return SHARED.proxyDepth;
}




function weldOf(g){
var w=g.userData.weld;
if(w)return w;
var pa=g.attributes.position.array,na=g.attributes.normal.array,ca=g.attributes.color?g.attributes.color.array:null;
var ix=g.index?g.index.array:null,n=ix?ix.length:g.attributes.position.count;
var size=1024;
while(size<n*2)size*=2;
var mask=size-1,table=new Int32Array(size),Q=new Int32Array(n*9),q=new Int32Array(9);
var P=new Float32Array(n*3),N=new Float32Array(n*3),Cc=new Float32Array(n*3),I=new Uint32Array(n),uniq=0,k,j;
for(k=0;k<size;k++)table[k]= -1;
for(k=0;k<n;k++){
var s3=(ix?ix[k]:k)*3;
q[0]=Math.round(pa[s3]*2e4);q[1]=Math.round(pa[s3+1]*2e4);q[2]=Math.round(pa[s3+2]*2e4);
q[3]=Math.round(na[s3]*500);q[4]=Math.round(na[s3+1]*500);q[5]=Math.round(na[s3+2]*500);
q[6]=ca?Math.round(ca[s3]*500):500;q[7]=ca?Math.round(ca[s3+1]*500):500;q[8]=ca?Math.round(ca[s3+2]*500):500;
var h=0;
for(j=0;j<9;j++)h=(Math.imul(h^q[j],0x5BD1E995)+0x27D4EB2F)|0;
h=(h^(h>>>15))&mask;
var hit= -1;
while(table[h]!== -1){
var c=table[h],cq=c*9,same=true;
for(j=0;j<9;j++)if(Q[cq+j]!==q[j]){same=false;break;}
if(same){hit=c;break;}
h=(h+1)&mask;
}
if(hit<0){
hit=uniq++;
table[h]=hit;
Q.set(q,hit*9);
var d3=hit*3;
P[d3]=pa[s3];P[d3+1]=pa[s3+1];P[d3+2]=pa[s3+2];
N[d3]=na[s3];N[d3+1]=na[s3+1];N[d3+2]=na[s3+2];
if(ca){Cc[d3]=ca[s3];Cc[d3+1]=ca[s3+1];Cc[d3+2]=ca[s3+2];}else{Cc[d3]=Cc[d3+1]=Cc[d3+2]=1;}
}
I[k]=hit;
}

if(LOD.lowEnd&&uniq<=65535)I=new Uint16Array(I);
w=g.userData.weld={pos:new Float32Array(P.subarray(0,uniq*3)),nor:new Float32Array(N.subarray(0,uniq*3)),
col:new Float32Array(Cc.subarray(0,uniq*3)),idx:I,n:uniq};
if(LOD.lowEnd)weldLean(g,w);
return w;
}












var LEAN={parts:0,partBytes:0,bodies:0,uploads:0,bytes:0};
function weldLean(g,w){
var a=g.attributes,k,was=0;
if(!a.position|| !a.normal|| !a.color||g.userData.lean)return false;
for(k in a)if(Object.prototype.hasOwnProperty.call(a,k)&&k!=='position'&&k!=='normal'&&k!=='color')return false;
if((g.groups&&g.groups.length)||(g.morphAttributes&&(g.morphAttributes.position||g.morphAttributes.normal)))return false;
if(w.n>=(g.index?g.index.count:a.position.count))return false;
was=a.position.array.byteLength+a.normal.array.byteLength+a.color.array.byteLength+(g.index?g.index.array.byteLength:0);
g.dispose();
g.setIndex(new THREE.BufferAttribute(w.idx,1));
g.setAttribute('position',new THREE.BufferAttribute(w.pos,3));
g.setAttribute('normal',new THREE.BufferAttribute(w.nor,3));
g.setAttribute('color',new THREE.BufferAttribute(w.col,3));
g.userData.lean=true;
LEAN.parts++;LEAN.partBytes+=was;
return true;
}
function leanDrop(){if(this.array){LEAN.uploads++;LEAN.bytes+=this.array.byteLength;this.array=null;}}
function leanUpload(g){
if(g.index)g.index.onUpload(leanDrop);
for(var k in g.attributes)if(Object.prototype.hasOwnProperty.call(g.attributes,k))g.attributes[k].onUpload(leanDrop);
LEAN.bodies++;
return g;
}
var PROXY_SPHERE_R=2.7;
var PROXY_REBUILD_DELAY=0.35;

function mergeProxy(list){
var nv=0,ni=0,i,k,w;
for(i=0;i<list.length;i++){w=weldOf(list[i][0]);nv+=w.n;ni+=w.idx.length;}
var P=new Float32Array(nv*3),N=new Float32Array(nv*3),Cc=new Float32Array(nv*3);
var SI=new Uint8Array(nv*4),SW=new Uint8Array(nv*4),IDX=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
var vo=0,io=0;
for(i=0;i<list.length;i++){
w=weldOf(list[i][0]);
P.set(w.pos,vo*3);N.set(w.nor,vo*3);Cc.set(w.col,vo*3);
var bone=list[i][1];
for(k=0;k<w.n;k++){SI[(vo+k)*4]=bone;SW[(vo+k)*4]=255;}
var src=w.idx;
for(k=0;k<src.length;k++)IDX[io+k]=src[k]+vo;
vo+=w.n;io+=src.length;
}
var g=new THREE.BufferGeometry();
g.setIndex(new THREE.BufferAttribute(IDX,1));
g.setAttribute('position',new THREE.BufferAttribute(P,3));
g.setAttribute('normal',new THREE.BufferAttribute(N,3));
g.setAttribute('color',new THREE.BufferAttribute(Cc,3));
g.setAttribute('skinIndex',new THREE.BufferAttribute(SI,4));
g.setAttribute('skinWeight',new THREE.BufferAttribute(SW,4,true));
g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),PROXY_SPHERE_R);
g.boundingBox=new THREE.Box3(new THREE.Vector3(-PROXY_SPHERE_R,1-PROXY_SPHERE_R,-PROXY_SPHERE_R),new THREE.Vector3(PROXY_SPHERE_R,1+PROXY_SPHERE_R,PROXY_SPHERE_R));
if(LOD.lowEnd)leanUpload(g);
return g;
}


function labelGeo(bd){
return cachedGeo('label|'+bd.w+'|'+bd.belly,function(){
var r=0.18*bd.w*1.015+0.004,parts=[],w=1.2;
[0,Math.PI].forEach(function(c){
var g=new THREE.CylinderGeometry(r,r,0.06,8,1,true,c-w/2,w);
g.scale(1,1,0.68/1.0);
g.translate(0,c===0?0.195:0.2,0);
parts.push(g.index?g.toNonIndexed():g);
});
var n=parts[0].attributes.position.count+parts[1].attributes.position.count;
var P=new Float32Array(n*3),N=new Float32Array(n*3),UV=new Float32Array(n*2),off=0;
parts.forEach(function(g){
P.set(g.attributes.position.array,off*3);N.set(g.attributes.normal.array,off*3);UV.set(g.attributes.uv.array,off*2);
off+=g.attributes.position.count;g.dispose();
});
var out=new THREE.BufferGeometry();
out.setAttribute('position',new THREE.BufferAttribute(P,3));
out.setAttribute('normal',new THREE.BufferAttribute(N,3));
out.setAttribute('uv',new THREE.BufferAttribute(UV,2));
out.computeVertexNormals();
return out;
});
}




var BLOB={standIn:false,opacity:0.8,standInOpacity:1.0,standInScale:1.18};
function blobCheck(renderer){
playerEnvMap(renderer);
var s= !(renderer&&renderer.shadowMap&&renderer.shadowMap.enabled);
if(s===BLOB.standIn)return;
BLOB.standIn=s;
if(SHARED.blobMat)SHARED.blobMat.opacity=s?BLOB.standInOpacity:BLOB.opacity;
}
function blobAssets(){
if(!SHARED.blobMat){
var c=canvasEl(64,64),g=c.getContext('2d');
var grd=g.createRadialGradient(32,32,2,32,32,31);
grd.addColorStop(0,'rgba(0,0,0,0.55)');grd.addColorStop(0.55,'rgba(0,0,0,0.3)');grd.addColorStop(1,'rgba(0,0,0,0)');
g.fillStyle=grd;g.fillRect(0,0,64,64);
var tex=new THREE.CanvasTexture(c);
SHARED.blobMat=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,opacity:BLOB.standIn?BLOB.standInOpacity:BLOB.opacity});
SHARED.blobGeo=new THREE.PlaneGeometry(0.9,0.9);
SHARED.blobGeo.rotateX(-Math.PI/2);
}
}








var BLOBS={list:[],layers:[]};
var BLOB_MAX=112;


var RATE={n:1},LOD={bias:1,lowEnd:false,tiny:false};



var VIEW={cam:null};
var FACE_AWAY_COS= -0.75;
function faceAway(ch){
var e=ch.J.head.matrixWorld.elements,c=VIEW.cam.matrixWorld.elements;
var fx=e[8],fy=e[9],fz=e[10],fl=Math.sqrt(fx*fx+fy*fy+fz*fz)||1;
var dx=c[12]-e[12],dy=c[13]-e[13],dz=c[14]-e[14],dl=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;
return(fx*dx+fy*dy+fz*dz)/(fl*dl)<FACE_AWAY_COS;
}
function BlobLayer(scene){
blobAssets();
var mesh=new THREE.InstancedMesh(SHARED.blobGeo,SHARED.blobMat,BLOB_MAX);
mesh.name='Characters.blobs';
mesh.renderOrder= -1;
mesh.frustumCulled=false;
mesh.matrixAutoUpdate=false;
mesh.castShadow=false;mesh.receiveShadow=false;
mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
mesh.count=0;
mesh.visible=false;
mesh.onBeforeRender=blobCheck;
var self=this;
mesh.updateMatrixWorld=function(){self.update();};
this.scene=scene;
this.mesh=mesh;
this.cast=null;
}










var FOOT={s:0.36,lift:0.16},SPOTS=[],CAST={lights:null,sun:null,near:false,dayK:0.5,nightK:0.3,dirty:false};
var CAST_MAX=160;
function castAssets(){
if(SHARED.castMat)return;
var c=canvasEl(32,64),g=c.getContext('2d');
var v=g.createLinearGradient(0,0,0,64);
v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(0.1,'rgba(0,0,0,0.8)');v.addColorStop(0.4,'rgba(0,0,0,0.45)');v.addColorStop(1,'rgba(0,0,0,0)');
g.fillStyle=v;g.fillRect(0,0,32,64);
g.globalCompositeOperation='destination-in';
var h=g.createLinearGradient(0,0,32,0);
h.addColorStop(0,'rgba(0,0,0,0)');h.addColorStop(0.35,'rgba(0,0,0,1)');h.addColorStop(0.65,'rgba(0,0,0,1)');h.addColorStop(1,'rgba(0,0,0,0)');
g.fillStyle=h;g.fillRect(0,0,32,64);
var tex=new THREE.CanvasTexture(c);
SHARED.castMat=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,opacity:CAST.dayK});
SHARED.castGeo=new THREE.PlaneGeometry(1,1);
SHARED.castGeo.rotateX(-Math.PI/2);
SHARED.castGeo.translate(0,0,0.5);
}

function putInst(a,i,x,y,z,sx,sy,sz,yaw){
var k=i*16,c=yaw===0?1:Math.cos(yaw),sn=yaw===0?0:Math.sin(yaw);
var m0=c*sx,m2= -sn*sx,m8=sn*sz,m10=c*sz;
if(a[k]===m0&&a[k+2]===m2&&a[k+5]===sy&&a[k+8]===m8&&a[k+10]===m10&&a[k+12]===x&&a[k+13]===y&&a[k+14]===z)return false;
a[k]=m0;a[k+1]=0;a[k+2]=m2;a[k+3]=0;
a[k+4]=0;a[k+5]=sy;a[k+6]=0;a[k+7]=0;
a[k+8]=m8;a[k+9]=0;a[k+10]=m10;a[k+11]=0;
a[k+12]=x;a[k+13]=y;a[k+14]=z;a[k+15]=1;
return true;
}
var _bp=[0,0,0];

function rootPoint(r,scene,lx,ly,lz){
if(r.parent===scene){

lx*=r.scale.x;ly*=r.scale.y;lz*=r.scale.z;
var q=r.quaternion,qx=q.x,qy=q.y,qz=q.z,qw=q.w;
var ix=qw*lx+qy*lz-qz*ly,iy=qw*ly+qz*lx-qx*lz,iz=qw*lz+qx*ly-qy*lx,iw= -qx*lx-qy*ly-qz*lz;
_bp[0]=r.position.x+ix*qw+iw* -qx+iy* -qz-iz* -qy;
_bp[1]=r.position.y+iy*qw+iw* -qy+iz* -qx-ix* -qz;
_bp[2]=r.position.z+iz*qw+iw* -qz+ix* -qy-iy* -qx;
}else{
var e=r.matrixWorld.elements;
_bp[0]=e[0]*lx+e[4]*ly+e[8]*lz+e[12];
_bp[1]=e[1]*lx+e[5]*ly+e[9]*lz+e[13];
_bp[2]=e[2]*lx+e[6]*ly+e[10]*lz+e[14];
}
}

function castFrom(ca,cn,x,y,z,h,w){
var L=CAST.lights,len,dx,dz,d;
if(L){
for(var i=0;i<L.length&&cn<CAST_MAX;i++){
dx=x-L[i].x;dz=z-L[i].z;d=Math.sqrt(dx*dx+dz*dz)||1;
len=Math.max(0.5,Math.min(4.2,h*d/L[i].h));
if(putInst(ca,cn,x,y,z,w,1,len,Math.atan2(dx,dz)))CAST.dirty=true;
cn++;
}
}else if(CAST.sun&&cn<CAST_MAX){
var S=CAST.sun;
len=Math.max(0.35,Math.min(2.8,h*S.cot));
if(putInst(ca,cn,x,y,z,w,1,len,S.yaw))CAST.dirty=true;
cn++;
}
return cn;
}
BlobLayer.prototype.update=function(){
var list=BLOBS.list,scene=this.scene,mesh=this.mesh,a=mesh.instanceMatrix.array,n=0,dirty=false;
var standK=BLOB.standIn?BLOB.standInScale:1;
var castOn= !!(CAST.lights||(CAST.sun&&BLOB.standIn)),cm=castOn?this.castMesh():this.cast,ca=castOn?cm.instanceMatrix.array:null,cn=0;
CAST.dirty=false;
for(var i=0;i<list.length&&n<BLOB_MAX;i++){
var ch=list[i],b=ch.blob;
if(!b|| !b.on)continue;
var o=ch.root,shown=true;
while(o!==null&&o!==scene){if(!o.visible){shown=false;break;}o=o.parent;}
if(!shown||o!==scene|| !scene.visible)continue;
var r=ch.root,sx=Math.abs(r.scale.x),sz=Math.abs(r.scale.z);
rootPoint(r,scene,b.x,0.012,b.z);
var wx=_bp[0],wy=_bp[1],wz=_bp[2],hScale=ch.body&&ch.body.scale?clamp(ch.body.scale.y,0.82,1.18):1,s=b.s*standK*(0.92+0.12*hScale);
if(putInst(a,n,wx,wy,wz,s*sx,s,s*sz,0))dirty=true;
n++;
if(b.fOn&&b.f){
for(var f=0;f<2&&n<BLOB_MAX;f++){
var fk=1-b.f[f*3+1]/(FOOT.lift*ch.body.scale.y);
if(fk<=0.05)continue;
if(fk>1)fk=1;
rootPoint(r,scene,b.f[f*3],0.013,b.f[f*3+2]);
var fs=FOOT.s*ch.body.scale.y*fk;
if(putInst(a,n,_bp[0],_bp[1],_bp[2],fs*sx,fs,fs*sz,0))dirty=true;
n++;
}
}
if(castOn&&(!CAST.near||b.fOn))cn=castFrom(ca,cn,wx,wy-0.001,wz,ch.body.scale.y*1.75,0.5*ch.body.scale.y);
}
for(var p=0;p<SPOTS.length&&n<BLOB_MAX;p++){
var sp=SPOTS[p];
if(!sp.on)continue;
if(putInst(a,n,sp.x,0.012,sp.z,sp.w/0.9,1,sp.l/0.9,0))dirty=true;
n++;
if(castOn&&sp.h)cn=castFrom(ca,cn,sp.x,0.011,sp.z,sp.h,sp.cw||sp.w*0.7);
}
if(n!==mesh.count){mesh.count=n;dirty=true;}
mesh.visible=n>0;
if(dirty)mesh.instanceMatrix.needsUpdate=true;
if(cm){
if(cn!==cm.count){cm.count=cn;CAST.dirty=true;}
cm.visible=cn>0;
if(CAST.dirty)cm.instanceMatrix.needsUpdate=true;
if(castOn)SHARED.castMat.opacity=CAST.lights?CAST.nightK:CAST.dayK;
}
};

BlobLayer.prototype.castMesh=function(){
if(this.cast){if(this.cast.parent!==this.scene)this.scene.add(this.cast);return this.cast;}
castAssets();
var m=new THREE.InstancedMesh(SHARED.castGeo,SHARED.castMat,CAST_MAX);
m.name='Characters.cast';
m.renderOrder= -2;
m.frustumCulled=false;m.matrixAutoUpdate=false;m.castShadow=false;m.receiveShadow=false;
m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
m.count=0;m.visible=false;
this.scene.add(m);
this.cast=m;
return m;
};

function blobHome(ch){
var o=ch.root.parent;
if(!o)return;
while(o.parent)o=o.parent;
if(!o.isScene)return;
var L=null;
for(var i=0;i<BLOBS.layers.length;i++)if(BLOBS.layers[i].scene===o){L=BLOBS.layers[i];break;}
if(!L){L=new BlobLayer(o);BLOBS.layers.push(L);}
if(L.mesh.parent!==o)o.add(L.mesh);
ch._blobLayer=L;
}
function blobAdd(ch){
blobAssets();
if(BLOBS.list.indexOf(ch)<0)BLOBS.list.push(ch);

if(!ch._blobOnAdded){
ch._blobOnAdded=function(){if(ch.blob)blobHome(ch);};
ch.root.addEventListener('added',ch._blobOnAdded);
}
if(ch.root.parent)blobHome(ch);
return{x:0,z:0,s:1,on:true};
}
function blobRemove(ch){
var i=BLOBS.list.indexOf(ch);
if(i>=0)BLOBS.list.splice(i,1);
if(ch._blobOnAdded){ch.root.removeEventListener('added',ch._blobOnAdded);ch._blobOnAdded=null;}
ch._blobLayer=null;
}


var JOINTS=['hips','spine','chest','neck','head','shoulderL','elbowL','handL','shoulderR','elbowR','handR',
'hipL','kneeL','footL','hipR','kneeR','footR'];
var NJ=JOINTS.length,JI={};
JOINTS.forEach(function(n,i){JI[n]=i;});
var REST={
shoulderL:[0,0,7],shoulderR:[0,0,-7],elbowL:[-10,0,0],elbowR:[-10,0,0],
hipL:[-1,0,2],hipR:[-1,0,-2],kneeL:[3,0,0],kneeR:[3,0,0]
};
var DEF_POLE_L=[0.75,-0.6,-0.25],DEF_POLE_R=[-0.75,-0.6,-0.25];









var NX=18,NXA=14;






function Pose(){
this.q=new Float32Array(NJ*4);
for(var i=0;i<NJ;i++)this.q[i*4+3]=1;
this.r=new Float32Array(3);
this.bw=0;this.lw=0;
this.bp=new Float32Array(3);this.bq=new Float32Array([0,0,0,1]);
this.pl=new Float32Array(DEF_POLE_L);this.pr=new Float32Array(DEF_POLE_R);
this.g=1;this.finger=0;this.ba=0;


this.fw=0;this.fl=new Float32Array(6);this.fr=new Float32Array(6);

this.x=new Float32Array(NX);this.pt=0;
}
Pose.prototype.copy=function(o){
this.q.set(o.q);this.r.set(o.r);this.bw=o.bw;this.lw=o.lw;this.bp.set(o.bp);this.bq.set(o.bq);
this.pl.set(o.pl);this.pr.set(o.pr);this.g=o.g;this.finger=o.finger;this.ba=o.ba;
this.fw=o.fw;this.fl.set(o.fl);this.fr.set(o.fr);
this.x.set(o.x);this.pt=o.pt;
return this;
};




function slerpDir(out,a,b,t){
var la=Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2])||1,lb=Math.sqrt(b[0]*b[0]+b[1]*b[1]+b[2]*b[2])||1;
var ax=a[0]/la,ay=a[1]/la,az=a[2]/la,bx=b[0]/lb,by=b[1]/lb,bz=b[2]/lb;
var d=clamp(ax*bx+ay*by+az*bz,-1,1),w=Math.acos(d),s=Math.sin(w),k0,k1;
if(s<1e-3){
if(d>0){out[0]=lerp(ax,bx,t);out[1]=lerp(ay,by,t);out[2]=lerp(az,bz,t);return out;}

var px= -az,pz=ax,pl=Math.sqrt(px*px+pz*pz),py=0;
if(pl<1e-3){px=1;pz=0;pl=1;}
px/=pl;pz/=pl;
var c=Math.cos(Math.PI*t),sn=Math.sin(Math.PI*t);
out[0]=ax*c+px*sn;out[1]=ay*c+py*sn;out[2]=az*c+pz*sn;
return out;
}
k0=Math.sin((1-t)*w)/s;k1=Math.sin(t*w)/s;
out[0]=ax*k0+bx*k1;out[1]=ay*k0+by*k1;out[2]=az*k0+bz*k1;
return out;
}


function slerpQ(dst,di,s0,i0,s1,i1,t){
var x0=s0[i0],y0=s0[i0+1],z0=s0[i0+2],w0=s0[i0+3];
var x1=s1[i1],y1=s1[i1+1],z1=s1[i1+2],w1=s1[i1+3];
if(t===0){dst[di]=x0;dst[di+1]=y0;dst[di+2]=z0;dst[di+3]=w0;return;}
if(t===1){dst[di]=x1;dst[di+1]=y1;dst[di+2]=z1;dst[di+3]=w1;return;}
if(w0!==w1||x0!==x1||y0!==y1||z0!==z1){
var s=1-t,cos=x0*x1+y0*y1+z0*z1+w0*w1,dir=cos>=0?1: -1,sqrSin=1-cos*cos;
if(sqrSin>Number.EPSILON){
var sin=Math.sqrt(sqrSin),len=Math.atan2(sin,cos*dir);
s=Math.sin(s*len)/sin;
t=Math.sin(t*len)/sin;
}
var tDir=t*dir;
x0=x0*s+x1*tDir;y0=y0*s+y1*tDir;z0=z0*s+z1*tDir;w0=w0*s+w1*tDir;
if(s===1-t){
var f=1/Math.sqrt(x0*x0+y0*y0+z0*z0+w0*w0);
x0*=f;y0*=f;z0*=f;w0*=f;
}
}
dst[di]=x0;dst[di+1]=y0;dst[di+2]=z0;dst[di+3]=w0;
}
var LEG_LIFT=0.07;
function blendPose(out,a,b,t,fixedSign){
var i,oq=out.q,aq=a.q,bq=b.q;
for(i=0;i<NJ;i++){

var k4=i*4,x0=aq[k4],y0=aq[k4+1],z0=aq[k4+2],w0=aq[k4+3];
var x1=bq[k4],y1=bq[k4+1],z1=bq[k4+2],w1=bq[k4+3],tt=t;
if(tt===0){oq[k4]=x0;oq[k4+1]=y0;oq[k4+2]=z0;oq[k4+3]=w0;continue;}
if(tt===1){oq[k4]=x1;oq[k4+1]=y1;oq[k4+2]=z1;oq[k4+3]=w1;continue;}
if(w0!==w1||x0!==x1||y0!==y1||z0!==z1){
var sl=1-tt,cs=x0*x1+y0*y1+z0*z1+w0*w1,dir=fixedSign===true||cs>=0?1: -1,sq=1-cs*cs;
if(sq>Number.EPSILON){
var sn=Math.sqrt(sq),ln=Math.atan2(sn,cs*dir);
sl=Math.sin(sl*ln)/sn;
tt=Math.sin(tt*ln)/sn;
}
var td=tt*dir;
x0=x0*sl+x1*td;y0=y0*sl+y1*td;z0=z0*sl+z1*td;w0=w0*sl+w1*td;
if(sl===1-tt){
var nf=1/Math.sqrt(x0*x0+y0*y0+z0*z0+w0*w0);
x0*=nf;y0*=nf;z0*=nf;w0*=nf;
}
}
oq[k4]=x0;oq[k4+1]=y0;oq[k4+2]=z0;oq[k4+3]=w0;
}
for(i=0;i<3;i++)out.r[i]=a.r[i]+(b.r[i]-a.r[i])*t;
slerpDir(out.pl,a.pl,b.pl,t);slerpDir(out.pr,a.pr,b.pr,t);
out.bw=a.bw+(b.bw-a.bw)*t;out.lw=a.lw+(b.lw-a.lw)*t;
if(a.bw<=0.001){out.bp.set(b.bp);out.bq.set(b.bq);}
else if(b.bw<=0.001){out.bp.set(a.bp);out.bq.set(a.bq);}
else if(b.pt===1)pendulum(out,a,b,t);
else{
for(i=0;i<3;i++)out.bp[i]=a.bp[i]+(b.bp[i]-a.bp[i])*t;
slerpQ(out.bq,0,a.bq,0,b.bq,0,t);
}
for(i=0;i<NX;i++)out.x[i]=a.x[i]+(b.x[i]-a.x[i])*t;
out.pt=b.pt;
out.fw=a.fw+(b.fw-a.fw)*t;
if(a.fw<=0.001){out.fl.set(b.fl);out.fr.set(b.fr);}
else if(b.fw<=0.001){out.fl.set(a.fl);out.fr.set(a.fr);}
else for(i=0;i<6;i++){out.fl[i]=a.fl[i]+(b.fl[i]-a.fl[i])*t;out.fr[i]=a.fr[i]+(b.fr[i]-a.fr[i])*t;}
out.g=a.g+(b.g-a.g)*t;out.finger=t<0.5?a.finger:b.finger;out.ba=t<0.5?a.ba:b.ba;
return out;
}





function pendulum(out,a,b,t){
slerpQ(out.bq,0,a.bq,0,b.bq,0,t);
var ha=GRIP_L_Y+a.x[0],hb=GRIP_L_Y+b.x[0],h=ha+(hb-ha)*t,q=a.bq,k;

var ax=2*(q[0]*q[1]-q[3]*q[2]),ay=1-2*(q[0]*q[0]+q[2]*q[2]),az=2*(q[1]*q[2]+q[3]*q[0]);
q=b.bq;
var bx=2*(q[0]*q[1]-q[3]*q[2]),by=1-2*(q[0]*q[0]+q[2]*q[2]),bz=2*(q[1]*q[2]+q[3]*q[0]);
q=out.bq;
var ox=2*(q[0]*q[1]-q[3]*q[2]),oy=1-2*(q[0]*q[0]+q[2]*q[2]),oz=2*(q[1]*q[2]+q[3]*q[0]);
k=a.bp[0]+ha*ax;out.bp[0]=k+(b.bp[0]+hb*bx-k)*t-h*ox;
k=a.bp[1]+ha*ay;out.bp[1]=k+(b.bp[1]+hb*by-k)*t-h*oy;
k=a.bp[2]+ha*az;out.bp[2]=k+(b.bp[2]+hb*bz-k)*t-h*oz;
}
var _be=new THREE.Euler(),_bq=new THREE.Quaternion();
function setJointEuler(pose,j,e){

var x=e[0]*DEG,y=e[1]*DEG,z=e[2]*DEG;
var c1=Math.cos(x/2),c2=Math.cos(y/2),c3=Math.cos(z/2),s1=Math.sin(x/2),s2=Math.sin(y/2),s3=Math.sin(z/2);
var q=pose.q,k=j*4;
q[k]=s1*c2*c3+c1*s2*s3;
q[k+1]=c1*s2*c3-s1*c2*s3;
q[k+2]=c1*c2*s3+s1*s2*c3;
q[k+3]=c1*c2*c3-s1*s2*s3;
}
var _bx=new THREE.Vector3(),_by=new THREE.Vector3(),_bz=new THREE.Vector3(),_bm=new THREE.Matrix4();

function batQuat(d,f,out){

var yx= -d[0],yy= -d[1],yz= -d[2],k=1/(Math.sqrt(yx*yx+yy*yy+yz*yz)||1);
yx*=k;yy*=k;yz*=k;
var zx=f[0],zy=f[1],zz=f[2],dt=zx*yx+zy*yy+zz*yz;
zx+=yx* -dt;zy+=yy* -dt;zz+=yz* -dt;
if(zx*zx+zy*zy+zz*zz<1e-6){zx=yx* -yz;zy=yy* -yz;zz=1+yz* -yz;}
k=1/(Math.sqrt(zx*zx+zy*zy+zz*zz)||1);zx*=k;zy*=k;zz*=k;
var xx=yy*zz-yz*zy,xy=yz*zx-yx*zz,xz=yx*zy-yy*zx;
k=1/(Math.sqrt(xx*xx+xy*xy+xz*xz)||1);xx*=k;xy*=k;xz*=k;

var tr=xx+yy+zz,qs;
if(tr>0){qs=0.5/Math.sqrt(tr+1);_bq._w=0.25/qs;_bq._x=(yz-zy)*qs;_bq._y=(zx-xz)*qs;_bq._z=(xy-yx)*qs;}
else if(xx>yy&&xx>zz){qs=2*Math.sqrt(1+xx-yy-zz);_bq._w=(yz-zy)/qs;_bq._x=0.25*qs;_bq._y=(yx+xy)/qs;_bq._z=(zx+xz)/qs;}
else if(yy>zz){qs=2*Math.sqrt(1+yy-xx-zz);_bq._w=(zx-xz)/qs;_bq._x=(yx+xy)/qs;_bq._y=0.25*qs;_bq._z=(zy+yz)/qs;}
else{qs=2*Math.sqrt(1+zz-xx-yy);_bq._w=(xy-yx)/qs;_bq._x=(zx+xz)/qs;_bq._y=(zy+yz)/qs;_bq._z=0.25*qs;}
_bq._onChangeCallback();
out[0]=_bq._x;out[1]=_bq._y;out[2]=_bq._z;out[3]=_bq._w;
}

var ZERO3=[0,0,0],BAT_F_X=[1,0,0];
function poseFrom(out,eul,spec){
for(var i=0;i<NJ;i++)setJointEuler(out,i,eul[JOINTS[i]]||ZERO3);
var r=spec.root||ZERO3;
out.r[0]=r[0];out.r[1]=r[1];out.r[2]=r[2];
var bat=spec.bat;
if(bat){
out.bw=1;out.lw=bat.one?0:1;
out.bp[0]=bat.p[0];out.bp[1]=bat.p[1];out.bp[2]=bat.p[2];
batQuat(bat.d,bat.f||BAT_F_X,out.bq);
}else{out.bw=0;out.lw=0;}
var pl=(spec.pole&&spec.pole.L)||DEF_POLE_L,pr=(spec.pole&&spec.pole.R)||DEF_POLE_R;
out.pl.set(pl);out.pr.set(pr);
out.g=spec.g===undefined?1:spec.g;
out.finger=spec.finger===true?1:(spec.finger|0)&3;
out.ba=spec.ba?1:0;
var ft=spec.feet;
if(ft&&ft.L&&ft.R){out.fw=1;footInto(out.fl,ft.L);footInto(out.fr,ft.R);}
else out.fw=0;


var x=out.x,gp=spec.grip,gl=gp?gp.L:null,gr=gp?gp.R:null,sh=spec.sh,kn=spec.knee;
x[0]=gl?gl[0]:0;x[1]=gl?gl[1]:0;x[2]=gr?gr[0]:0;x[3]=gr?gr[1]:0;
x[4]=gl&&gl[2]?gl[2]:0;x[5]=gl&&gl[3]?gl[3]:0;x[6]=gr&&gr[2]?gr[2]:0;x[7]=gr&&gr[3]?gr[3]:0;
x[8]=sh&&sh.L?sh.L[0]:0;x[9]=sh&&sh.L?sh.L[1]:0;x[10]=sh&&sh.R?sh.R[0]:0;x[11]=sh&&sh.R?sh.R[1]:0;
x[12]=spec.free==='L'?1:0;x[13]=spec.free==='R'?1:0;
x[14]=kn&&kn.L?kn.L:0;x[15]=kn&&kn.R?kn.R:0;
x[16]=spec.legFree==='L'?1:0;x[17]=spec.legFree==='R'?1:0;
out.pt=spec.pt===1?1:0;
return out;
}

function footInto(dst,f){for(var i=0;i<6;i++)dst[i]=typeof f[i]==='number'?f[i]:0;}
function eulerMap(base,over){
var m={},k;
for(k in REST)m[k]=REST[k].slice();
if(base)for(k in base)m[k]=base[k].slice();
if(over)for(k in over)m[k]=over[k].slice();
return m;
}

var EASE={
lin:function(t){return t;},
io:U.easeInOutCubic,o:U.easeOutCubic,i:U.easeInCubic,
sine:function(t){return 0.5-0.5*Math.cos(Math.PI*t);},

snap:function(t){var u=1-t;return 1-u*u*u*u*u;},hold:function(t){return t*t*t*t*t;},



thru:function(t){return t;}
};

var EASE_CODE={lin:0,io:1,o:2,i:3,sine:4,snap:5,hold:6,thru:7};


function compileKeys(def){
var eul=eulerMap(def.base),root=def.root||[0,0,0],bat=def.bat||null,g=1,pole=null,finger=0,ba=0;
var feet=def.feet||null,grip=null,pt=0,sh=null,knee=null,free=null,legFree=null;
var keys=def.keys.map(function(k){
if(k.p)for(var n in k.p)eul[n]=k.p[n].slice();
if(k.root)root=k.root;
if(k.bat!==undefined)bat=k.bat==='knees'?BAT_KNEES:k.bat;
if(k.g!==undefined)g=k.g;
if(k.pole!==undefined)pole=k.pole;
if(k.finger!==undefined)finger=k.finger;
if(k.ba!==undefined)ba=k.ba;

if(k.feet!==undefined)feet=k.feet===null?null:{L:k.feet.L||(feet&&feet.L),R:k.feet.R||(feet&&feet.R)};



if(k.grip)grip={L:k.grip.L||(grip&&grip.L),R:k.grip.R||(grip&&grip.R)};
if(k.sh)sh={L:k.sh.L||(sh&&sh.L),R:k.sh.R||(sh&&sh.R)};
if(k.knee)knee={L:k.knee.L!==undefined?k.knee.L:knee&&knee.L,R:k.knee.R!==undefined?k.knee.R:knee&&knee.R};
if(k.free!==undefined)free=k.free;
if(k.legFree!==undefined)legFree=k.legFree;
if(k.pivot!==undefined)pt=k.pivot==='top'?1:0;
var pose=poseFrom(new Pose(),eul,{root:root,bat:bat,g:g,pole:pole,finger:finger,ba:ba,feet:feet,grip:grip,pt:pt,
sh:sh,knee:knee,free:free,legFree:legFree});
var en=EASE[k.ease||'io']?k.ease||'io':'io';
return{t:k.t,pose:pose,ease:EASE[en],ec:EASE_CODE[en]};
});
return keys;
}
function sampleKeys(keys,t,dur,loop,out){
var n=keys.length,a,b,x,ec,u,ia= -1;
if(n===1||t<=keys[0].t)return out.copy(keys[0].pose);
var last=keys[n-1];
if(t>=last.t){
if(!(loop&&dur>last.t))return out.copy(last.pose);
a=last;b=keys[0];x=(t-last.t)/(dur-last.t);
}else{
for(var i=1;i<n;i++)if(t<keys[i].t)break;
if(i>=n)return out.copy(last.pose);
a=keys[i-1];b=keys[i];x=(t-a.t)/(b.t-a.t);ia=i-1;
}

ec=b.ec;
if(ec===1)x=x<0.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
else if(ec===2){u=1-x;x=1-u*u*u;}
else if(ec===3)x=x*x*x;
else if(ec===4)x=0.5-0.5*Math.cos(Math.PI*x);
else if(ec===5){u=1-x;x=1-u*u*u*u*u;}
else if(ec===6)x=x*x*x*x*x;
else if(ec===7&&ia>=0)return blendThru(out,keys,ia,x);
return blendPose(out,a.pose,b.pose,x);
}







function blendThru(out,keys,ia,x){
var a=keys[ia],b=keys[ia+1],a0=ia>0?keys[ia-1]:a,b1=ia+2<keys.length?keys[ia+2]:b;
blendPose(out,a.pose,b.pose,x);
var ta=a.t,tb=b.t,dt=tb-ta,ta0=a0===a?ta-dt:a0.t,tb1=b1===b?tb+dt:b1.t;
var sa=dt/(tb-ta0),sb=dt/(tb1-ta),x2=x*x,x3=x2*x;
var h00=2*x3-3*x2+1,h10=x3-2*x2+x,h01= -2*x3+3*x2,h11=x3-x2;
var A0=a0.pose,A=a.pose,B=b.pose,B1=b1.pose,i,j,k4;
for(i=0;i<3;i++)out.r[i]=h00*A.r[i]+h10*(B.r[i]-A0.r[i])*sa+h01*B.r[i]+h11*(B1.r[i]-A.r[i])*sb;
for(j=0;j<NJ;j++){k4=j*4;thruQ(out.q,k4,A0.q,A.q,B.q,B1.q,h00,h10,h01,h11,sa,sb);}
if(A.bw>0.001&&B.bw>0.001&&A0.bw>0.001&&B1.bw>0.001&&B.pt!==1){
for(i=0;i<3;i++)out.bp[i]=h00*A.bp[i]+h10*(B.bp[i]-A0.bp[i])*sa+h01*B.bp[i]+h11*(B1.bp[i]-A.bp[i])*sb;
thruQ(out.bq,0,A0.bq,A.bq,B.bq,B1.bq,h00,h10,h01,h11,sa,sb);
}
return out;
}

function thruQ(o,k4,q0,q1,q2,q3,h00,h10,h01,h11,sa,sb){
var a0=q0[k4],a1=q0[k4+1],a2=q0[k4+2],a3=q0[k4+3],b0=q1[k4],b1=q1[k4+1],b2=q1[k4+2],b3=q1[k4+3];
var c0=q2[k4],c1=q2[k4+1],c2=q2[k4+2],c3=q2[k4+3],d0=q3[k4],d1=q3[k4+1],d2=q3[k4+2],d3=q3[k4+3],s;
if(a0*b0+a1*b1+a2*b2+a3*b3<0){a0= -a0;a1= -a1;a2= -a2;a3= -a3;}
if(c0*b0+c1*b1+c2*b2+c3*b3<0){c0= -c0;c1= -c1;c2= -c2;c3= -c3;}
if(d0*c0+d1*c1+d2*c2+d3*c3<0){d0= -d0;d1= -d1;d2= -d2;d3= -d3;}
var x0=h00*b0+h10*(c0-a0)*sa+h01*c0+h11*(d0-b0)*sb,x1=h00*b1+h10*(c1-a1)*sa+h01*c1+h11*(d1-b1)*sb;
var y0=h00*b2+h10*(c2-a2)*sa+h01*c2+h11*(d2-b2)*sb,y1=h00*b3+h10*(c3-a3)*sa+h01*c3+h11*(d3-b3)*sb;
s=Math.sqrt(x0*x0+x1*x1+y0*y0+y1*y1);
if(s<1e-9)return;
o[k4]=x0/s;o[k4+1]=x1/s;o[k4+2]=y0/s;o[k4+3]=y1/s;
}





var SCR=null;
var SPEC={root:[0,0,0],g:1,bat:null,pole:null,finger:0,ba:0,feet:null};
var SPEC_BAT={p:[0,0,0],d:[0,0,0],f:[0,0,0],one:true};
function s3(a,x,y,z){a[0]=x;a[1]=y;a[2]=z;return a;}

function scratch(){
var i,j,r;
if(!SCR){SCR={};for(i=0;i<NJ;i++)SCR[JOINTS[i]]=[0,0,0];}
for(i=0;i<NJ;i++){j=JOINTS[i];r=REST[j]||ZERO3;s3(SCR[j],r[0],r[1],r[2]);}
return SCR;
}
function specReset(){
SPEC.g=1;SPEC.bat=null;SPEC.pole=null;SPEC.finger=0;SPEC.ba=0;SPEC.feet=null;
s3(SPEC.root,0,0,0);
return SPEC;
}
function specBat(px,py,pz,dx,dy,dz,fx,fy,fz){
s3(SPEC_BAT.p,px,py,pz);s3(SPEC_BAT.d,dx,dy,dz);s3(SPEC_BAT.f,fx,fy,fz);
return SPEC_BAT;
}
function cycleRun(t,dur,out,o){
var ph=(t/dur)*Math.PI*2,s=Math.sin(ph),c=Math.cos(ph);
var e=scratch(),amp=o.amp||1;
s3(e.hipL,-8-40*s*amp,0,3);s3(e.hipR,-8+40*s*amp,0,-3);
s3(e.kneeL,20+78*Math.max(0,c)*amp,0,0);s3(e.kneeR,20+78*Math.max(0,-c)*amp,0,0);
s3(e.shoulderL,44*s*amp,0,9);s3(e.shoulderR,-44*s*amp,0,-9);
s3(e.elbowL,-88,0,0);s3(e.elbowR,-88,0,0);
s3(e.hips,0,8*s,0);s3(e.spine,12,0,0);s3(e.chest,5,-12*s,0);s3(e.head,-10,4*s,0);
var spec=specReset();


s3(spec.root,0,-0.02+0.05*Math.abs(c),0);spec.g=0;
if(o.ball){s3(e.shoulderR,-38+8*s,18,-12);s3(e.elbowR,-112,0,0);}
if(o.bat)spec.bat=specBat(-0.21,0.9+0.03*c,0.2+0.07*s,0.04,-0.55,0.85,1,0,0);
return poseFrom(out,e,spec);
}
function cycleWalk(t,dur,out,o){
var ph=(t/dur)*Math.PI*2,s=Math.sin(ph),c=Math.cos(ph);
var e=scratch(),sad= !!o.sad;
s3(e.hipL,-3-24*s,0,2);s3(e.hipR,-3+24*s,0,-2);
s3(e.kneeL,6+42*Math.max(0,c),0,0);s3(e.kneeR,6+42*Math.max(0,-c),0,0);
s3(e.shoulderL,18*s,0,7);s3(e.shoulderR,-18*s,0,-7);
s3(e.elbowL,-18,0,0);s3(e.elbowR,-18,0,0);
s3(e.hips,0,5*s,2*c);s3(e.chest,sad?14:2,-5*s,0);
s3(e.head,sad?26:0,0,0);s3(e.neck,sad?10:0,0,0);
if(o.shake){s3(e.shoulderR,-46,0,-6);s3(e.elbowR,-24,0,0);s3(e.head,4,-14,0);s3(e.chest,6,-6*s,0);}
var spec=specReset();
s3(spec.root,0,0.012*Math.abs(c),0);
if(o.bat)spec.bat=sad?specBat(-0.24,0.8,0.04+0.04*s,0.02,-0.75,-0.66,0,0,1)
:specBat(-0.23,0.83,0.12+0.05*s,0.04,-0.8,0.6,1,0,0);
return poseFrom(out,e,spec);
}
function cycleIdle(t,dur,out,o){
var ph=(t/dur)*Math.PI*2,s=Math.sin(ph),s2=Math.sin(ph*2+1);
var e=scratch();
s3(e.chest,2+1.4*s,0,0);s3(e.spine,1,0,0);
s3(e.shoulderL,1.5*s,0,8+1.2*s);s3(e.shoulderR,1.5*s,0,-8-1.2*s);
s3(e.hips,0,0,1.2*s2);s3(e.head,-1+1.5*s,2.5*s2,0);
s3(e.hipL,-1,0,3);s3(e.hipR,-1,0,-3);
var spec=specReset();
if(o.bat)spec.bat=specBat(-0.23,0.86,0.13,0.08,-1,0.3,0.2,0,1);
return poseFrom(out,e,spec);
}












function nrm3(v){var l=Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2])||1;return[v[0]/l,v[1]/l,v[2]/l];}

function bat(p,d,f){return{p:p,d:nrm3(d),f:f};}

function batToe(toe,dir,f){var d=nrm3(dir);return{p:[toe[0]-d[0]*BAT_TOE,toe[1]-d[1]*BAT_TOE,toe[2]-d[2]*BAT_TOE],d:d,f:f};}

function batOne(toe,dir,f){var b=batToe(toe,dir,f);b.one=true;return b;}

function batSpot(spot,dir,f){var d=nrm3(dir);return{p:[spot[0]-d[0]*BAT_SPOT,spot[1]-d[1]*BAT_SPOT,spot[2]-d[2]*BAT_SPOT],d:d,f:f};}







var FEET_STANCE={L:[0.225,0.0,14],R:[-0.215,0.0,-4]};
var ROOT_STANCE=[0,-0.098,-0.058];
var STANCE={hips:[19,3,0],spine:[4,0,0],chest:[2,4,0],neck:[-18,33,0],head:[-7,50,0]};
var BAT_STANCE=batToe([-0.145,0.0,0.285],[-0.24,-0.968,0.065],[0.87,0,0.42]);
var POLE_STANCE={L:[0.84,-0.42,0.24],R:[-0.70,-0.58,0.14]};








var ROOT_RAISED=[-0.012,-0.058,-0.032];
var RAISED={hips:[13,1,0],spine:[3,0,-1],chest:[1,-3,0],neck:[-12,34,0],head:[-5,51,0]};






var BAT_RAISED=bat([-0.072,0.905,0.242],[-0.905,0.345,0.242],[-0.312,-0.938,0.148]);
var POLE_RAISED={L:[0.79,-0.52,0.31],R:[-0.33,-0.48,-0.81]};

var BAT_LIFT=bat([-0.082,0.87,0.255],[-0.44,-0.08,0.89],[0.85,0.3,0.42]);
var PRE_LEAD=0.45,PRE_FADE=0.08;
var READY_UP=0.52;
var POLE_LIFT={L:[0.80,-0.56,0.26],R:[-0.58,-0.60,-0.52]};


var FEET_TRIG={L:[0.19,0.05,14],R:[-0.26,0.08,-2]};
var ROOT_TRIG=[-0.022,-0.064,-0.030];
var TRIG={hips:[13,0,0],spine:[3,0,-1],chest:[1,-4,0],neck:[-12,35,0],head:[-5,52,0]};
var BAT_TRIG=bat([-0.078,0.915,0.242],[-0.895,0.375,0.238],[-0.338,-0.928,0.156]);



var BACKLIFT={hips:[15,-1,0],spine:[4,0,-2],chest:[2,-8,0],neck:[-14,37,0],head:[-7,54,0]};
var ROOT_READY=[-0.022,-0.074,-0.028];
var BAT_BACKLIFT=bat([-0.125,1.02,0.235],[-0.62,0.76,0.19],[-0.57,-0.62,0.54]);
var POLE_READY={L:[0.76,-0.58,0.32],R:[-0.28,-0.44,-0.85]};

var BACKLIFT_LOAD={hips:[17,-1,0],spine:[5,0,-2],chest:[2,-8,0],neck:[-16,37,0],head:[-8,54,0]};
var ROOT_LOAD=[-0.008,-0.082,-0.024];
var BAT_LOAD=bat([-0.082,0.922,0.242],[-0.885,0.395,0.236],[-0.352,-0.920,0.170]);


var BAT_BACKLIFT_HI=bat([-0.16,1.12,0.21],[-0.53,0.83,0.13],[0.6,0.27,0.75]);
var BAT_LOAD_HI=bat([-0.15,1.14,0.21],[-0.52,0.84,0.13],[0.6,0.26,0.76]);

var DOWN_BAT=bat([0.5,0.85,0.37],[-0.5,-0.86,0.09],[0.398,-0.550,0.734]);
var CONTACT=0.075;





function shotClip(o){
var keys=[{t:0,p:BACKLIFT,root:ROOT_READY,feet:FEET_TRIG,bat:BAT_BACKLIFT,pole:POLE_READY}].concat(o.keys);
return{dur:o.dur||1.55,base:BACKLIFT,keys:keys,events:o.noContact?{}:{contact:o.contact||CONTACT},inFrames:o.inFrames||0,inEase:o.inEase||null,legFirst:o.legFirst||0};
}



var IDLE_BAT={p:[-0.23,0.86,0.13],d:[0.08,-1,0.3],f:[0.2,0,1],one:true};
var BAT_KNEES={p:[0.0,0.8,0.15],d:[0.0,-1,-0.1],f:[1,0,0.04],one:true};
var Q_BAT_KNEES=(function(){var o=[0,0,0,1];batQuat(BAT_KNEES.d,BAT_KNEES.f,o);return new THREE.Quaternion(o[0],o[1],o[2],o[3]);})();
var KNEES_LEGS={hipL:[-3,0,1.5],kneeL:[7,0,0],hipR:[-3,0,-1.5],kneeR:[7,0,0]};

var KNEES_REACH={spine:[30,0,0],chest:[14,0,0],neck:[-12,0,0],head:[-16,0,0],
hipL:[-18,0,1.5],kneeL:[34,0,0],hipR:[-18,0,-1.5],kneeR:[34,0,0]};
var REST_LEGS={hipL:[-1,0,2],kneeL:[3,0,0],hipR:[-1,0,-2],kneeR:[3,0,0]};
var REST_ARMS={shoulderL:[0,0,7],elbowL:[-10,0,0],handL:[0,0,0],shoulderR:[0,0,-7],elbowR:[-10,0,0],handR:[0,0,0]};
var REST_TORSO={hips:[0,0,0],spine:[0,0,0],chest:[0,0,0],neck:[0,0,0],head:[0,0,0]};
function merge(){
var out={};
for(var i=0;i<arguments.length;i++){var o=arguments[i];if(o)for(var k in o)out[k]=o[k];}
return out;
}

var CLIP_DEFS={
idle:{dur:3.2,loop:true,proc:cycleIdle,breathe:false,batCarry:true},
walk:{dur:1.05,loop:true,proc:cycleWalk,batCarry:true},
run:{dur:0.62,loop:true,proc:cycleRun},

bat_run:{dur:0.64,loop:true,proc:cycleRun,procOpts:{bat:true,amp:0.9}},
runup:{dur:0.6,loop:true,proc:cycleRun,procOpts:{ball:true}},
walk_off:{dur:1.3,loop:true,proc:cycleWalk,procOpts:{sad:true,bat:true}},

walk_shake:{dur:1.2,loop:true,proc:cycleWalk,procOpts:{shake:true}},


stance:{dur:2.6,loop:true,base:STANCE,breathe:true,keys:[
{t:0,root:ROOT_STANCE,feet:FEET_STANCE,bat:BAT_STANCE,pole:POLE_STANCE},
{t:1.15,root:ROOT_STANCE,bat:BAT_STANCE},

{t:1.33,root:[0,-0.093,-0.053],bat:batToe([-0.14,0.068,0.28],[-0.26,-0.964,0.058],[0.86,0,0.43]),ease:'o'},
{t:1.45,root:ROOT_STANCE,bat:BAT_STANCE,ease:'i'},
{t:1.63,root:[0,-0.092,-0.053],bat:batToe([-0.14,0.054,0.28],[-0.26,-0.964,0.058],[0.86,0,0.43]),ease:'o'},
{t:1.75,root:ROOT_STANCE,bat:BAT_STANCE,ease:'i'},
{t:2.6,root:ROOT_STANCE,bat:BAT_STANCE}
]},



ready:{dur:2.6,base:RAISED,breathe:true,fade:0.15,keys:[
{t:0,p:STANCE,root:ROOT_STANCE,feet:FEET_STANCE,bat:BAT_STANCE,pole:POLE_STANCE},
{t:0.1,ease:'o',root:[0,-0.093,-0.053],bat:batToe([-0.14,0.068,0.28],[-0.26,-0.964,0.058],[0.86,0,0.43])},
{t:0.19,ease:'i',root:ROOT_STANCE,bat:BAT_STANCE},
{t:0.28,ease:'o',root:[0,-0.092,-0.053],bat:batToe([-0.14,0.054,0.28],[-0.26,-0.964,0.058],[0.86,0,0.43])},
{t:0.37,ease:'i',root:ROOT_STANCE,bat:BAT_STANCE},
{t:0.38,ease:'lin',root:ROOT_STANCE,bat:BAT_STANCE},

{t:0.5,ease:'thru',p:{hips:[16.5,2.2,0],spine:[3.6,0,-0.3],chest:[1.6,1.2,0],neck:[-15.5,33.3,0],head:[-6.2,50.3,0]},
root:[-0.004,-0.082,-0.048],bat:bat([0.01,0.845,0.248],[-0.64,-0.745,0.168],[0.71,-0.50,0.495]),pole:{L:[0.82,-0.46,0.26],R:[-0.58,-0.57,-0.32]}},
{t:0.62,ease:'thru',p:{hips:[14.5,1.6,0],spine:[3.2,0,-0.7],chest:[1.2,-1.2,0],neck:[-13.8,33.7,0],head:[-5.6,50.7,0]},
root:[-0.008,-0.070,-0.040],bat:bat([-0.035,0.875,0.246],[-0.94,-0.19,0.232],[0.29,-0.878,0.380]),pole:{L:[0.80,-0.49,0.29],R:[-0.45,-0.52,-0.59]}},
{t:0.76,ease:'thru',p:RAISED,root:ROOT_RAISED,bat:BAT_RAISED,pole:POLE_RAISED},
{t:2.6,ease:'sine',root:[-0.012,-0.061,-0.032],bat:bat([-0.074,0.910,0.242],[-0.900,0.355,0.242],[-0.320,-0.935,0.150])}
]},


trigger:{dur:0.45,base:TRIG,keys:[
{t:0,p:STANCE,root:ROOT_STANCE,feet:FEET_STANCE,bat:BAT_STANCE,pole:POLE_STANCE},
{t:0.14,ease:'thru',feet:{R:[-0.23,0.05,0,0,0.035]},p:{hips:[18.5,3.5,0],spine:[5.5,0,-0.3],chest:[1.7,1.5,0],neck:[-18.5,30.6,0],head:[-7.7,48.6,0]},
root:[-0.003,-0.077,-0.053],bat:bat([0.012,0.84,0.25],[-0.65,-0.74,0.17],[0.705,-0.505,0.497]),pole:{L:[0.79,-0.52,0.23],R:[-0.6,-0.6,-0.3]}},
{t:0.28,ease:'thru',feet:FEET_TRIG,p:{hips:[15.5,2.8,0],spine:[4.8,0,-0.7],chest:[1.3,-1.5,0],neck:[-16.8,31.3,0],head:[-7.4,49.3,0]},
root:[-0.007,-0.066,-0.044],bat:bat([-0.032,0.87,0.25],[-0.95,-0.2,0.235],[0.280,-0.881,0.381]),pole:{L:[0.775,-0.54,0.27],R:[-0.47,-0.55,-0.58]}},
{t:0.43,ease:'thru',p:TRIG,root:ROOT_TRIG,bat:BAT_TRIG,pole:POLE_RAISED},
{t:0.45,ease:'lin',root:ROOT_TRIG,bat:BAT_TRIG}
]},

trigger_raised:{dur:0.45,base:TRIG,keys:[
{t:0,p:RAISED,root:ROOT_RAISED,feet:FEET_STANCE,bat:BAT_RAISED,pole:POLE_RAISED},
{t:0.1,ease:'o',feet:{R:[-0.23,0.05,0,0,0.035]}},
{t:0.2,ease:'io',p:TRIG,root:ROOT_TRIG,feet:FEET_TRIG,bat:BAT_TRIG},
{t:0.45,ease:'sine',root:[-0.02,-0.06,-0.032],bat:bat([-0.077,0.907,0.245],[-0.9,0.365,0.245],[-0.335,-0.929,0.155])}
]},


backlift:{dur:0.9,base:BACKLIFT,keys:[
{t:0,p:TRIG,root:ROOT_TRIG,feet:FEET_TRIG,bat:BAT_TRIG,pole:POLE_RAISED},
{t:0.5,ease:'sine',p:TRIG,root:ROOT_READY,bat:BAT_LOAD},
{t:0.9,ease:'sine',root:ROOT_LOAD,bat:BAT_LOAD}
]},







backlift_down:{dur:1.3,base:BACKLIFT,keys:[
{t:0,p:TRIG,root:ROOT_READY,feet:FEET_TRIG,bat:BAT_LOAD,pole:POLE_RAISED},


{t:0.21,ease:'thru',p:{hips:[15.5,2,-1],spine:[5.1,0,-2.5],chest:[2.1,-8,-0.4],neck:[-16.4,35.6,0],head:[-8,51,0]},
root:[0.03,-0.09,-0.027],feet:{L:[0.296,0.086,31,-8,0.045],R:[-0.25,0.08,0,2]},bat:BAT_BACKLIFT,pole:POLE_READY},
{t:0.355,ease:'thru',p:{hips:[17,10,-4.5],spine:[5.4,0.4,-4.7],chest:[2.8,-2.5,-2.4],neck:[-13,33.6,0],head:[-7.5,40,0]},
root:[0.12,-0.117,0.01],feet:{L:[0.4,0.11,50],R:[-0.263,0.081,5,8]},knee:{L:4,R:0},bat:bat([0.12,0.93,0.275],[-0.87,0.46,0.15],[-0.212,-0.641,0.738]),pole:{L:[0.73,-0.35,0.3],R:[-0.3,-0.48,-0.75]}},
{t:0.47,ease:'lin',p:{hips:[18.3,20,-9],spine:[5.8,0.8,-7.2],chest:[3.6,2.8,-4.6],neck:[-10,31.5,0],head:[-6.7,25,0]},
root:[0.22,-0.14,0.04],feet:{R:[-0.281,0.083,12,16]},knee:{L:8,R:0},bat:DOWN_BAT,pole:{L:[0.7,0,0.2],R:[-0.4,-0.55,-0.5]}},
{t:1.3,ease:'sine',root:[0.226,-0.142,0.04]}
]},

backlift_pull:{dur:0.9,base:BACKLIFT,keys:[
{t:0,p:TRIG,root:ROOT_TRIG,feet:FEET_TRIG,bat:BAT_TRIG,pole:POLE_RAISED},
{t:0.27,ease:'io',p:BACKLIFT,root:ROOT_READY,bat:BAT_BACKLIFT_HI,pole:POLE_READY},
{t:0.9,ease:'sine',p:BACKLIFT_LOAD,root:ROOT_LOAD,bat:BAT_LOAD_HI}
]},
backlift_down_pull:{dur:1.3,base:BACKLIFT,keys:[
{t:0,p:BACKLIFT_LOAD,root:ROOT_LOAD,feet:FEET_TRIG,bat:BAT_LOAD_HI,pole:POLE_READY},
{t:1.3,ease:'sine',root:ROOT_LOAD,bat:BAT_LOAD_HI}
]},
backlift_down_back:{dur:1.3,base:BACKLIFT,keys:[
{t:0,p:TRIG,root:ROOT_READY,feet:FEET_TRIG,bat:BAT_LOAD,pole:POLE_RAISED},
{t:0.18,ease:'thru',p:BACKLIFT,root:ROOT_READY,bat:BAT_BACKLIFT,pole:POLE_READY},
{t:0.48,ease:'thru',p:{hips:[15,4,-2],spine:[5,0,-3],chest:[2,-5,-1],neck:[-15,35,0],head:[-8,49,0]},
root:[-0.03,-0.07,-0.03],bat:bat([-0.07,0.99,0.225],[-0.91,0.36,0.2],[-0.226,-0.842,0.489]),pole:{L:[0.74,-0.55,0.32],R:[-0.28,-0.43,-0.86]}},
{t:1.3,ease:'sine',root:[-0.028,-0.072,-0.03]}
]},

backlift_stance:{dur:0.9,base:BACKLIFT,keys:[
{t:0,p:STANCE,root:ROOT_STANCE,feet:FEET_STANCE,bat:BAT_STANCE,pole:POLE_STANCE},
{t:0.13,ease:'thru',feet:{R:[-0.23,0.05,0,0,0.035]},p:{hips:[18.5,3.5,0],spine:[5.5,0,-0.3],chest:[1.7,1.5,0],neck:[-18.5,30.6,0],head:[-7.7,48.6,0]},
root:[-0.003,-0.077,-0.053],bat:bat([0.012,0.84,0.25],[-0.65,-0.74,0.17],[0.705,-0.505,0.497]),pole:{L:[0.79,-0.52,0.23],R:[-0.6,-0.6,-0.3]}},
{t:0.26,ease:'thru',feet:FEET_TRIG,p:{hips:[15.5,2.8,0],spine:[4.8,0,-0.7],chest:[1.3,-1.5,0],neck:[-16.8,31.3,0],head:[-7.4,49.3,0]},
root:[-0.007,-0.066,-0.044],bat:bat([-0.032,0.87,0.25],[-0.95,-0.2,0.235],[0.280,-0.881,0.381]),pole:{L:[0.775,-0.54,0.27],R:[-0.47,-0.55,-0.58]}},
{t:0.4,ease:'thru',p:TRIG,root:ROOT_READY,bat:BAT_LOAD,pole:POLE_RAISED},
{t:0.9,ease:'sine',root:ROOT_LOAD,bat:BAT_LOAD}
]},



drive_straight:shotClip({keys:[

























{t:0.035,ease:'i',p:{hips:[17.0,13.5,-6.0],spine:[5.5,0.5,-5.5],chest:[3.0,-1.5,-3.0],neck:[-12.5,33.0,0.0],head:[-7.0,33.5,0.0]},
root:[0.13,-0.14,-0.01],feet:{L:[0.28,0.07,38,0,0.045],R:[-0.273,0.082,9,14]},knee:{L:8,R:0},
bat:bat([0.050,0.800,0.230],[-0.764,-0.643,-0.053],[0.595,-0.735,0.326]),pole:{L:[0.750,-0.550,0.370],R:[-0.200,-0.340,-0.920]}},
{t:0.075,ease:'lin',p:{hips:[17.60,14.28,-7.5],spine:[5.3,1,-8],chest:[3.3,13.1,-5.75],neck:[-7.3,30.0,0.0],head:[-5.3,20.62,2.4]},
root:[0.333,-0.15,0.125],feet:{L:[0.4,0.11,50],R:[-0.281,0.083,12,23.8]},knee:{L:10,R:0},
bat:batSpot([0.478,0.27,0.38],[-0.122,-0.993,-0.009],[0.990,-0.122,0.069]),pole:{L:[0.550,0.830,-0.044],R:[-0.649,-0.691,0.221]}},
{t:0.115,ease:'thru',p:{hips:[17.20,14.6,-6.5],spine:[5.4,1.8,-8.6],chest:[3.1,13.60,-6.0],neck:[-7.0,30.0,-1.0],head:[-5.0,19.00,3.0]},
root:[0.328,-0.147,0.110],feet:{R:[-0.3,0.09,19.2,32.3]},sh:{L:[0.01,-0.01],R:[0.0,0.01]},grip:{L:[0.005,0],R:[-0.015,0]},
bat:bat([0.840,0.880,0.330],[0.207,-0.978,0.015],[0.976,0.208,0.068]),pole:{L:[0.500,0.850,-0.100],R:[-0.300,-0.850,0.400]}},
{t:0.163,ease:'thru',p:{hips:[16.80,14.6,-6.5],spine:[5.4,1.8,-8.6],chest:[3.1,14.00,-6.0],neck:[-7.0,30.0,-1.0],head:[-5.0,18.60,3.0]},
root:[0.324,-0.144,0.100],feet:{R:[-0.3,0.09,25.2,39.1]},sh:{L:[0.015,-0.015],R:[0.0,0.015]},grip:{L:[0.005,0],R:[-0.015,0]},
bat:bat([0.910,1.000,0.330],[0.406,-0.914,0.028],[0.911,0.407,0.064]),pole:{L:[0.550,0.830,-0.100],R:[-0.300,-0.850,0.450]}},
{t:0.231,ease:'thru',p:{hips:[16.40,14.6,-6.5],spine:[5.4,1.8,-8.6],chest:[3.1,14.40,-6.0],neck:[-7.0,30.0,-1.0],head:[-5.0,18.20,3.0]},
root:[0.320,-0.141,0.095],feet:{R:[-0.3,0.09,28.8,43.35]},sh:{L:[0.02,-0.02],R:[0,0.02]},grip:{L:[0.005,0],R:[-0.015,0]},
bat:bat([0.930,1.100,0.330],[0.514,-0.857,0.036],[0.855,0.515,0.060]),pole:{L:[0.600,0.800,-0.050],R:[-0.250,-0.850,0.450]}},
{t:0.351,ease:'thru',p:{hips:[16.20,14.6,-6.5],spine:[5.4,1.8,-8.6],chest:[3.1,14.60,-6.0],neck:[-7.0,30.0,-1.0],head:[-5.0,18.00,3.0]},
root:[0.318,-0.139,0.093],feet:{R:[-0.3,0.09,30,45.05]},sh:{L:[0.02,-0.02],R:[0,0.02]},grip:{L:[0.005,0],R:[-0.015,0]},
bat:bat([0.930,1.180,0.330],[0.543,-0.839,0.038],[0.837,0.545,0.059]),pole:{L:[0.600,0.800,0.000],R:[-0.200,-0.850,0.500]}},
{t:1,ease:'sine',
root:[0.316,-0.137,0.092],
bat:bat([0.925,1.200,0.330],[0.543,-0.839,0.038],[0.837,0.545,0.059]),pole:{L:[0.600,0.800,0.000],R:[-0.200,-0.850,0.500]}},
{t:1.28,ease:'thru',p:{hips:[13.604,11.73,-4],spine:[5.016,2,-4.95],chest:[2.022,14.7,-2.7],neck:[-7.0,29.0,-1.5],head:[-7,29.57,1.44]},
root:[0.243,-0.121,0.034],feet:{R:[-0.296,0.087,18,28.9]},sh:{L:[0.025,-0.032],R:[0.005,0.03]},grip:{L:[0.005,0],R:[-0.015,0]},
bat:bat([0.515,0.882,0.315],[0.35,-0.869,0.134],[0.837,0.465,0.12]),pole:{L:[0.7,0.2,-0.291],R:[-0.092,-0.673,0.841]}},
{t:1.55,ease:'o',p:{hips:[14.0,14.0,-4.0],spine:[4.0,0.0,-2.0],chest:[0.0,8.0,0.0],neck:[-6.0,28.0,0.0],head:[-8.0,36.0,0.0]},
root:[0.24,-0.108,0.019],feet:{R:[-0.269,0.081,7.2,13.6]},knee:{L:6,R:0},sh:{L:[0,0],R:[0,0]},grip:{L:[0,0],R:[0,0]},
bat:bat([0.43,0.87,0.28],[0.189,-0.897,0.399],[0.92,0.31,0.26]),pole:{L:[0.93,-0.36,-0.09],R:[-0.6,-0.36,0.72]}}
]}),






drive_on:shotClip({keys:[
{t:0.035,ease:'i',p:{hips:[17.0,13.5,-6.0],spine:[5.5,0.5,-5.5],chest:[3.0,-1.5,-3.0],neck:[-12.5,33.0,0.0],head:[-7.0,33.5,0.0]},
root:[0.13,-0.14,-0.01],feet:{L:[0.28,0.07,38,0,0.045],R:[-0.273,0.082,9,14]},knee:{L:8,R:0},
bat:bat([0.050,0.800,0.230],[-0.764,-0.643,-0.053],[0.595,-0.735,0.326]),pole:{L:[0.750,-0.550,0.370],R:[-0.200,-0.340,-0.920]}},
{t:0.075,ease:'lin',p:{hips:[17.60,20.28,-7.5],spine:[5.3,1,-8],chest:[3.3,18.10,-5.75],neck:[-7.3,30.0,0.0],head:[-5.3,20.62,2.4]},
root:[0.333,-0.15,0.075],feet:{L:[0.4,0.060,50],R:[-0.281,0.083,12,23.8]},knee:{L:10,R:0},
bat:batSpot([0.478,0.27,0.38],[-0.110,-0.993,0.052],[0.900,-0.122,-0.419]),pole:{L:[0.550,0.830,-0.044],R:[-0.649,-0.691,0.221]}},
{t:0.115,ease:'thru',p:{hips:[17.20,20.60,-6.5],spine:[5.4,1.8,-8.6],chest:[3.1,18.60,-6.0],neck:[-7.0,30.0,-1.0],head:[-5.0,19.00,3.0]},
root:[0.328,-0.147,0.060],feet:{R:[-0.3,0.09,19.2,32.3]},sh:{L:[0.01,-0.01],R:[0.0,0.01]},grip:{L:[0.005,0],R:[-0.015,0]},
bat:bat([0.840,0.880,0.310],[0.188,-0.978,-0.088],[0.887,0.208,-0.413]),pole:{L:[0.500,0.850,-0.100],R:[-0.300,-0.850,0.400]}},
{t:0.163,ease:'thru',p:{hips:[16.80,20.60,-6.5],spine:[5.4,1.8,-8.6],chest:[3.1,19.00,-6.0],neck:[-7.0,30.0,-1.0],head:[-5.0,18.60,3.0]},
root:[0.324,-0.144,0.050],feet:{R:[-0.3,0.09,25.2,39.1]},sh:{L:[0.015,-0.015],R:[0.0,0.015]},grip:{L:[0.005,0],R:[-0.015,6]},
bat:bat([0.910,1.000,0.220],[0.369,-0.914,-0.172],[0.828,0.407,-0.386]),pole:{L:[0.550,0.830,-0.100],R:[-0.300,-0.850,0.450]}},
{t:0.231,ease:'thru',p:{hips:[16.40,20.60,-6.5],spine:[5.4,1.8,-8.6],chest:[3.1,19.40,-6.0],neck:[-7.0,30.0,-1.0],head:[-5.0,18.20,3.0]},
root:[0.320,-0.141,0.045],feet:{R:[-0.3,0.09,28.8,43.35]},sh:{L:[0.02,-0.02],R:[0,0.02]},grip:{L:[0.005,0],R:[-0.015,12]},
bat:bat([0.930,1.100,0.120],[0.467,-0.857,-0.218],[0.777,0.515,-0.362]),pole:{L:[0.600,0.800,-0.050],R:[-0.250,-0.850,0.450]}},
{t:0.351,ease:'thru',p:{hips:[16.20,20.60,-6.5],spine:[5.4,1.8,-8.6],chest:[3.1,19.60,-6.0],neck:[-7.0,30.0,-1.0],head:[-5.0,18.00,3.0]},
root:[0.318,-0.139,0.043],feet:{R:[-0.3,0.09,30,45.05]},sh:{L:[0.02,-0.02],R:[0,0.02]},grip:{L:[0.005,0],R:[-0.015,15]},
bat:bat([0.930,1.180,0.040],[0.494,-0.839,-0.230],[0.760,0.545,-0.354]),pole:{L:[0.600,0.800,0.000],R:[-0.200,-0.850,0.500]}},
{t:1,ease:'sine',
root:[0.316,-0.137,0.042],
bat:bat([0.925,1.200,0.000],[0.494,-0.839,-0.230],[0.760,0.545,-0.354]),pole:{L:[0.600,0.800,0.000],R:[-0.200,-0.850,0.500]}},
{t:1.28,ease:'thru',p:{hips:[13.604,11.73,-4],spine:[5.016,2,-4.95],chest:[2.022,14.7,-2.7],neck:[-7.0,29.0,-1.5],head:[-7,29.57,1.44]},
root:[0.243,-0.121,0.034],feet:{R:[-0.296,0.087,18,28.9]},sh:{L:[0.025,-0.032],R:[0.005,0.03]},grip:{L:[0.005,0],R:[-0.015,0]},
bat:bat([0.515,0.882,0.315],[0.35,-0.869,0.134],[0.837,0.465,0.12]),pole:{L:[0.7,0.2,-0.291],R:[-0.092,-0.673,0.841]}},
{t:1.55,ease:'o',p:{hips:[14.0,14.0,-4.0],spine:[4.0,0.0,-2.0],chest:[0.0,8.0,0.0],neck:[-6.0,28.0,0.0],head:[-8.0,36.0,0.0]},
root:[0.24,-0.108,0.019],feet:{R:[-0.269,0.081,7.2,13.6]},knee:{L:6,R:0},sh:{L:[0,0],R:[0,0]},grip:{L:[0,0],R:[0,0]},
bat:bat([0.43,0.87,0.28],[0.189,-0.897,0.399],[0.92,0.31,0.26]),pole:{L:[0.93,-0.36,-0.09],R:[-0.6,-0.36,0.72]}}
]}),
drive_off:shotClip({keys:[


{t:0.035,ease:'i',p:{hips:[17.0,13.5,-6.0],spine:[5.5,0.5,-5.5],chest:[3.0,-1.5,-3.0],neck:[-12.5,33.0,0.0],head:[-7.0,33.5,0.0]},
root:[0.13,-0.14,0.034],feet:{L:[0.28,0.07,38,0,0.045],R:[-0.273,0.082,9,14]},knee:{L:8,R:0},
bat:bat([0.05,0.8,0.274],[-0.74,-0.5,0.45],[0.09,0.59,0.81]),pole:{L:[0.75,-0.55,0.37],R:[-0.2,-0.34,-0.92]}},
{t:0.075,ease:'lin',p:{hips:[17.6,28.0,-7.5],spine:[5.3,1.0,-6.0],chest:[3.3,6.0,-3.75],neck:[-7.3,30.0,0.0],head:[-5.3,14.0,0.0]},
root:[0.37,-0.19,0.13],feet:{L:[0.4,0.11,50],R:[-0.301,0.089,20,28]},knee:{L:10,R:0},
bat:batSpot([0.5,0.27,0.58],[-0.1,-1,0.0],[0.67,-0.07,0.74]),pole:{L:[0.55,0.83,-0.044],R:[-0.649,-0.691,0.221]}},
{t:0.137,ease:'thru',p:{hips:[18.74,27.76,-6.5],spine:[6.56,3.1,-5.75],chest:[3.81,13.665,-3.5],neck:[-6.95,30.0,-1.0],head:[-4.95,4.6,0.0]},
root:[0.356,-0.182,0.136],feet:{R:[-0.329,0.103,32,38]},sh:{L:[0.017,-0.014],R:[0.003,0.01]},grip:{L:[0.003,0],R:[-0.01,0]},
bat:bat([0.878,0.875,0.588],[0.108,-0.985,0.137],[0.528,0.228,0.659]),pole:{L:[-0.138,0.668,-0.473],R:[-0.264,-0.848,0.521]}},
{t:0.215,ease:'thru',p:{hips:[19.82,26.6,-5],spine:[7.8,4.9,-5.45],chest:[4.39,19.4,-2.8],neck:[-6.6,30.0,-2.0],head:[-4.6,-3.6,0.0]},
root:[0.335,-0.172,0.141],feet:{R:[-0.35,0.119,42,46]},sh:{L:[0.033,-0.026],R:[0.007,0.019]},grip:{L:[0.007,0],R:[-0.019,0]},
bat:bat([0.91,1.003,0.655],[0.341,-0.853,0.396],[0.499,0.492,0.544]),pole:{L:[-0.109,0.781,-0.05],R:[-0.603,-0.972,0.489]}},
{t:0.315,ease:'thru',p:{hips:[20.75,27.6,-3.9],spine:[8.81,6.4,-5.25],chest:[4.81,25.9,-2.4],neck:[-6.25,30.0,-2.7],head:[-4.25,-10.3,0.0]},
root:[0.315,-0.165,0.145],feet:{R:[-0.361,0.13,48,51]},sh:{L:[0.045,-0.036],R:[0.009,0.027]},grip:{L:[0.009,0],R:[-0.027,0]},
bat:bat([0.92,1.136,0.649],[0.567,-0.672,0.476],[0.534,0.712,0.406]),pole:{L:[-0.149,1,-0.024],R:[-0.255,-0.815,0.263]}},
{t:0.46,ease:'thru',p:{hips:[21.1,28,-3.4],spine:[9.2,7.0,-5.2],chest:[5.04,28.5,-2.25],neck:[-6.25,30.0,-3.0],head:[-4.25,-13.0,0.0]},
root:[0.3,-0.162,0.146],feet:{R:[-0.365,0.134,50,53]},sh:{L:[0.05,-0.04],R:[0.01,0.03]},grip:{L:[0.01,0],R:[-0.03,0]},
bat:bat([0.885,1.24,0.629],[0.702,-0.59,0.398],[0.547,0.8,0.35]),pole:{L:[-0.012,0.68,-0.165],R:[-0.284,-0.8,0.458]}},
{t:1,ease:'sine',
root:[0.292,-0.152,0.146],
bat:bat([0.878,1.25,0.629],[0.702,-0.59,0.398],[0.547,0.8,0.35]),pole:{L:[-0.012,0.68,-0.165],R:[-0.284,-0.8,0.458]}},
{t:1.28,ease:'thru',p:{hips:[17.9,20.7,-4],spine:[6.6,3.5,-3.75],chest:[2.66,17.988,-1.5],neck:[-7.0,29.0,-1.5],head:[-7.0,11.5,0.0]},
root:[0.26,-0.145,0.113],feet:{R:[-0.325,0.1,30,34]},sh:{L:[0.025,-0.02],R:[0.005,0.015]},grip:{L:[0.005,0],R:[-0.015,0]},
bat:bat([0.559,1,0.438],[0.313,-0.869,0.384],[0.766,0.6,0.379]),pole:{L:[0.726,0.2,-0.219],R:[-0.176,-0.673,0.828]}},
{t:1.55,ease:'o',p:{hips:[14.0,14.0,-4.0],spine:[4.0,0.0,-2.0],chest:[0.0,8.0,0.0],neck:[-6.0,28.0,0.0],head:[-8.0,36.0,0.0]},
root:[0.24,-0.12,0.086],feet:{R:[-0.281,0.083,12,16]},knee:{L:6,R:0},sh:{L:[0,0],R:[0,0]},grip:{L:[0,0],R:[0,0]},
bat:bat([0.43,0.87,0.346],[0.189,-0.897,0.399],[0.92,0.31,0.26]),pole:{L:[0.93,-0.36,-0.09],R:[-0.6,-0.36,0.72]}}
]}),









drive_leg:shotClip({keys:[
{t:0.035,ease:'i',p:{hips:[18,10,-4],spine:[6,0,-4],chest:[4,0,-2],neck:[-10,32,0],head:[-12,44,0]},
root:[0.13,-0.14,-0.02],feet:{L:[0.44,0.1,32,0,0.05],R:[-0.25,0.08,0,12]},
bat:bat([0.03,0.77,0.27],[-0.43,-0.44,0.79],[0.78,0.26,0.57]),pole:{L:[0.75,-0.55,0.37],R:[-0.95,-0.01,-0.3]}},
{t:0.075,ease:'lin',p:{hips:[20,22,-10],spine:[6,0,-8],chest:[4,12,-6],neck:[-8,24,0],head:[-6,34,0]},
root:[0.26,-0.19,-0.02],feet:{L:[0.62,0.1,36],R:[-0.25,0.08,0,24]},
bat:batSpot([0.760,0.300,0.160],[0.120,-0.993,0.020],[0.948,0.109,-0.300]),pole:{L:[0.96,-0.13,-0.25],R:[-0.64,-0.47,-0.6]}},

{t:0.11,ease:'lin',bat:bat([0.840,0.800,0.100],[0.550,-0.600,-0.580],[0.827,0.295,0.478]),pole:{L:[0.958,-0.202,-0.202],R:[0.202,-0.958,0.202]}},
{t:0.15,ease:'lin',p:{hips:[18,30,-8],spine:[6,0,-6],chest:[5,22,-4],neck:[0,16,0],head:[4,24,0]},
root:[0.28,-0.18,-0.03],feet:{R:[-0.25,0.08,0,38]},
bat:bat([0.840,0.920,0.030],[0.599,-0.050,-0.799],[0.784,0.241,0.573]),pole:{L:[0.958,-0.202,-0.202],R:[0.202,-0.958,0.202]}},
{t:0.23,ease:'lin',p:{hips:[16,34,-6],spine:[5,0,-4],chest:[4,26,-2],neck:[2,14,0],head:[6,20,0]},
root:[0.28,-0.17,-0.03],feet:{R:[-0.25,0.08,0,46]},
bat:bat([0.770,1.020,-0.010],[0.419,0.349,-0.838],[0.832,0.222,0.508]),pole:{L:[0.958,-0.202,-0.202],R:[0.202,-0.958,0.202]}},
{t:0.32,ease:'o',p:{hips:[15,35,-6],spine:[5,0,-4],chest:[4,27,-2],neck:[3,14,0],head:[7,19,0]},
root:[0.28,-0.17,-0.03],feet:{R:[-0.25,0.08,0,48]},
bat:bat([0.730,1.120,-0.020],[0.401,0.281,-0.872],[0.852,0.236,0.468]),pole:{L:[0.958,-0.202,-0.202],R:[0.202,-0.958,0.202]}},
{t:1.05,ease:'sine',root:[0.27,-0.16,-0.03],bat:bat([0.730,1.120,-0.020],[0.399,0.299,-0.867],[0.850,0.235,0.472]),pole:{L:[0.958,-0.202,-0.202],R:[0.202,-0.958,0.202]}},


{t:1.26,ease:'io',p:{hips:[15,30,-5],spine:[4,0,-3],chest:[1,24,-1],neck:[-6,18,0],head:[-7,22,0]},
bat:bat([0.58,1.1,0.2],[0.06,-0.96,0.28],[1,0.04,-0.08]),pole:{L:[0.8,0.4,-0.45],R:[-0.4,-0.7,0.6]}},
{t:1.55,ease:'io',p:{hips:[14,20,-4],spine:[4,0,-2],chest:[0,14,0],neck:[-6,24,0],head:[-8,30,0]},
root:[0.22,-0.12,0.0],feet:{R:[-0.25,0.08,0,18]},
bat:bat([0.43,0.87,0.22],[0.11,-0.98,0.19],[0.93,0.17,0.33]),pole:{L:[0.99,-0.04,-0.16],R:[-0.77,-0.63,0.11]}}
]}),














loft_straight:shotClip({contact:0.085,keys:[
{t:0.04,ease:'i',p:{hips:[17.0,13.5,-6.0],spine:[5.5,0.5,-5.5],chest:[3.0,-1.5,-3.0],neck:[-12.5,33.0,0.0],head:[-7.0,33.5,0.0]},
root:[0.13,-0.14,-0.01],feet:{L:[0.28,0.07,38,0,0.045],R:[-0.273,0.082,9,14]},knee:{L:8,R:0},
bat:bat([0.050,0.800,0.230],[-0.764,-0.643,-0.053],[0.595,-0.735,0.326]),pole:{L:[0.750,-0.550,0.370],R:[-0.200,-0.340,-0.920]}},
{t:0.085,ease:'lin',p:{hips:[17.60,14.28,-7.5],spine:[5.3,1,-8],chest:[3.3,13.1,-5.75],neck:[-7.3,30.0,0.0],head:[-5.3,20.62,2.4]},
root:[0.333,-0.15,0.125],feet:{L:[0.4,0.11,50],R:[-0.281,0.083,12,23.8]},knee:{L:10,R:0},
bat:batSpot([0.550,0.360,0.420],[-0.122,-0.993,-0.009],[0.990,-0.122,0.069]),pole:{L:[0.550,0.830,-0.044],R:[-0.649,-0.691,0.221]}},
{t:0.135,ease:'thru',p:{hips:[17.00,15.50,-5.5],spine:[4.5,3,-7],chest:[1.50,14.00,-4.5],neck:[-7.5,28.0,-1.0],head:[-5.5,20.5,2.4]},
root:[0.330,-0.145,0.110],feet:{R:[-0.33,0.105,32,40]},sh:{L:[0.017,-0.01],R:[0.003,0.01]},grip:{L:[0.003,0],R:[-0.01,0]},
bat:bat([0.910,0.960,0.330],[0.614,-0.788,0.043],[0.786,0.616,0.055]),pole:{L:[0.500,0.850,-0.100],R:[-0.300,-0.850,0.400]}},
{t:0.2,ease:'thru',p:{hips:[16.00,17.00,-5.5],spine:[4.5,3,-7],chest:[-0.50,15.50,-4.5],neck:[-7.5,28.0,-1.0],head:[-5.5,20.5,2.4]},
root:[0.322,-0.130,0.100],feet:{R:[-0.33,0.105,42,50]},sh:{L:[0.03,-0.01],R:[0.007,0.015]},grip:{L:[0.007,0],R:[-0.019,0]},
bat:bat([0.890,1.130,0.320],[0.764,-0.643,0.053],[0.641,0.766,0.045]),pole:{L:[0.500,0.850,-0.150],R:[-0.200,-0.850,0.450]}},
{t:0.29,ease:'thru',p:{hips:[14.50,18.00,-5.5],spine:[4.5,3,-7],chest:[-2.00,16.50,-4.5],neck:[-7.5,28.0,-1.0],head:[-6.0,20.0,2.2]},
root:[0.312,-0.112,0.095],feet:{R:[-0.33,0.105,48,56]},sh:{L:[0.04,-0.01],R:[0.01,0.02]},grip:{L:[0.009,0],R:[-0.027,0]},
bat:bat([0.860,1.220,0.310],[0.807,-0.588,0.056],[0.586,0.809,0.041]),pole:{L:[0.550,0.830,-0.100],R:[-0.100,-0.800,0.550]}},
{t:0.42,ease:'thru',p:{hips:[12.50,18.50,-5.5],spine:[4.5,3,-7],chest:[-2.50,17.00,-4.5],neck:[-7.5,28.0,-1.0],head:[-8.0,17.0,1.8]},
root:[0.305,-0.105,0.093],feet:{R:[-0.33,0.105,50,58]},sh:{L:[0.045,-0.01],R:[0.01,0.02]},grip:{L:[0.01,0],R:[-0.03,0]},
bat:bat([0.845,1.260,0.300],[0.817,-0.574,0.057],[0.572,0.819,0.040]),pole:{L:[0.600,0.800,0.000],R:[0.000,-0.750,0.650]}},
{t:1,ease:'sine',root:[0.300,-0.100,0.092],bat:bat([0.840,1.270,0.300],[0.817,-0.574,0.057],[0.572,0.819,0.040]),pole:{L:[0.600,0.800,0.000],R:[0.000,-0.750,0.650]}},
{t:1.28,ease:'thru',p:{hips:[13.604,11.73,-4],spine:[5.016,2,-4.95],chest:[2.022,14.7,-2.7],neck:[-7.0,29.0,-1.5],head:[-7,29.57,1.44]},
root:[0.243,-0.121,0.034],feet:{R:[-0.296,0.087,18,28.9]},sh:{L:[0.025,-0.032],R:[0.005,0.03]},grip:{L:[0.005,0],R:[-0.015,0]},
bat:bat([0.600,1.160,0.330],[0.994,-0.087,0.069],[0.087,0.996,0.006]),pole:{L:[0.7,0.2,-0.291],R:[-0.092,-0.673,0.841]}},
{t:1.55,ease:'o',p:{hips:[14.0,14.0,-4.0],spine:[4.0,0.0,-2.0],chest:[0.0,8.0,0.0],neck:[-6.0,28.0,0.0],head:[-8.0,36.0,0.0]},
root:[0.24,-0.108,0.019],feet:{R:[-0.269,0.081,7.2,13.6]},knee:{L:6,R:0},sh:{L:[0,0],R:[0,0]},grip:{L:[0,0],R:[0,0]},
bat:bat([0.43,0.87,0.28],[0.189,-0.897,0.399],[0.92,0.31,0.26]),pole:{L:[0.93,-0.36,-0.09],R:[-0.6,-0.36,0.72]}}
]}),



loft_off:shotClip({contact:0.085,keys:[
{t:0.04,ease:'i',p:{hips:[17,13.5,-6],spine:[5.5,0.5,-5.5],chest:[3,-1.5,-3],neck:[-12.5,33,0],head:[-7,33.5,0]},
root:[0.13,-0.14,0.034],feet:{L:[0.28,0.07,38,0,0.045],R:[-0.273,0.082,9,14]},knee:{L:8,R:0},
bat:bat([0.05,0.8,0.274],[-0.74,-0.5,0.45],[0.09,0.59,0.81]),pole:{L:[0.75,-0.55,0.37],R:[-0.2,-0.34,-0.92]}},
{t:0.085,ease:'lin',p:{hips:[16,26,-7],spine:[4.5,1,-5.5],chest:[1,6,-3.5],neck:[-8,30,0],head:[-7,15,0]},
root:[0.35,-0.17,0.13],feet:{L:[0.4,0.11,50],R:[-0.301,0.089,20,28]},knee:{L:8,R:0},
bat:batSpot([0.52,0.36,0.58],[-0.1,-1,0.02],[0.67,0.12,0.74]),pole:{L:[0.55,0.83,-0.044],R:[-0.649,-0.691,0.221]}},



{t:0.135,ease:'thru',p:{hips:[13.5,30,-5.5],spine:[4,3.5,-5],chest:[0,14,-3],neck:[-8,28,-0.5],head:[-9,5,0]},
root:[0.34,-0.15,0.135],feet:{R:[-0.329,0.103,32,40]},sh:{L:[0.017,0.005],R:[0.003,0.015]},grip:{L:[0.003,0],R:[-0.01,0]},
bat:bat([0.86,1,0.58],[0.171,-0.97,0.171],[0.686,0.242,0.686]),pole:{L:[0.2,-0.3,-0.8],R:[-0.3,-0.85,0.5]}},
{t:0.2,ease:'thru',p:{hips:[10.5,34,-4],spine:[3.5,6,-4.5],chest:[-2,20,-2.5],neck:[-8,25,-1],head:[-12,-4,0]},
root:[0.325,-0.13,0.14],feet:{R:[-0.35,0.119,42,50]},sh:{L:[0.03,0.01],R:[0.007,0.02]},grip:{L:[0.007,0],R:[-0.019,0]},
bat:bat([0.82,1.32,0.48],[0.354,-0.866,0.354],[0.612,0.5,0.612]),pole:{L:[0.4,0.4,-0.8],R:[-0.2,-0.85,0.5]}},
{t:0.29,ease:'thru',p:{hips:[8.5,37,-3],spine:[3,8,-4],chest:[-4,25,-2],neck:[-8,22,-1],head:[-14,-11,0]},
root:[0.312,-0.112,0.143],feet:{R:[-0.361,0.13,48,56]},sh:{L:[0.04,0.01],R:[0.01,0.025]},grip:{L:[0.009,0],R:[-0.027,0]},
bat:bat([0.76,1.62,0.38],[0.455,-0.766,0.455],[0.542,0.643,0.542]),pole:{L:[0.5,0.8,-0.35],R:[0,-0.75,0.65]}},
{t:0.42,ease:'thru',p:{hips:[7.5,38,-2.5],spine:[3,9,-4],chest:[-4.5,27,-2],neck:[-8,20,-1],head:[-15,-14,0]},
root:[0.305,-0.105,0.145],feet:{R:[-0.365,0.134,50,58]},sh:{L:[0.045,0.01],R:[0.01,0.03]},grip:{L:[0.01,0],R:[-0.03,0]},
bat:bat([0.72,1.8,0.31],[0.509,-0.695,0.509],[0.491,0.719,0.491]),pole:{L:[0.5,0.85,-0.2],R:[0,-0.7,0.7]}},
{t:1,ease:'sine',root:[0.297,-0.1,0.145],bat:bat([0.715,1.81,0.31],[0.517,-0.682,0.517],[0.482,0.731,0.482]),pole:{L:[0.5,0.85,-0.2],R:[0,-0.7,0.7]}},
{t:1.28,ease:'thru',p:{hips:[11.5,24,-3.5],spine:[4,4,-3.2],chest:[-1.5,17,-1],neck:[-7,25,-0.7],head:[-11,12,0]},
root:[0.265,-0.12,0.115],feet:{R:[-0.325,0.1,31,36]},sh:{L:[0.02,0.005],R:[0.005,0.015]},grip:{L:[0.005,0],R:[-0.015,0]},
bat:bat([0.6,1.16,0.44],[0.704,-0.087,0.704],[0.062,0.996,0.062]),pole:{L:[0.6,0.2,-0.5],R:[-0.25,-0.8,0.6]}},
{t:1.55,ease:'o',p:{hips:[14,14,-4],spine:[4,0,-2],chest:[0,8,0],neck:[-6,28,0],head:[-8,36,0]},
root:[0.24,-0.12,0.086],feet:{R:[-0.281,0.083,12,16]},knee:{L:6,R:0},sh:{L:[0,0],R:[0,0]},grip:{L:[0,0],R:[0,0]},
bat:bat([0.43,0.87,0.346],[0.189,-0.897,0.399],[0.92,0.31,0.26]),pole:{L:[0.93,-0.36,-0.09],R:[-0.6,-0.36,0.72]}}
]}),





loft_on:shotClip({contact:0.085,keys:[
{t:0.04,ease:'i',p:{hips:[17.0,13.5,-6.0],spine:[5.5,0.5,-5.5],chest:[3.0,-1.5,-3.0],neck:[-12.5,33.0,0.0],head:[-7.0,33.5,0.0]},
root:[0.13,-0.14,-0.01],feet:{L:[0.28,0.07,38,0,0.045],R:[-0.273,0.082,9,14]},knee:{L:8,R:0},
bat:bat([0.050,0.800,0.230],[-0.764,-0.643,-0.053],[0.595,-0.735,0.326]),pole:{L:[0.750,-0.550,0.370],R:[-0.200,-0.340,-0.920]}},
{t:0.085,ease:'lin',p:{hips:[17.60,20.28,-7.5],spine:[5.3,1,-8],chest:[3.3,18.10,-5.75],neck:[-7.3,30.0,0.0],head:[-5.3,20.62,2.4]},
root:[0.333,-0.15,0.075],feet:{L:[0.4,0.060,50],R:[-0.281,0.083,12,23.8]},knee:{L:10,R:0},
bat:batSpot([0.550,0.360,0.420],[-0.110,-0.993,0.052],[0.900,-0.122,-0.419]),pole:{L:[0.550,0.830,-0.044],R:[-0.649,-0.691,0.221]}},
{t:0.135,ease:'thru',p:{hips:[17.00,21.50,-5.5],spine:[4.5,3,-7],chest:[1.50,19.00,-4.5],neck:[-7.5,28.0,-1.0],head:[-5.5,20.5,2.4]},
root:[0.330,-0.145,0.060],feet:{R:[-0.33,0.105,32,40]},sh:{L:[0.017,-0.01],R:[0.003,0.01]},grip:{L:[0.003,0],R:[-0.01,6]},
bat:bat([0.910,0.960,0.310],[0.558,-0.788,-0.260],[0.714,0.616,-0.333]),pole:{L:[0.500,0.850,-0.100],R:[-0.300,-0.850,0.400]}},
{t:0.2,ease:'thru',p:{hips:[16.00,23.00,-5.5],spine:[4.5,3,-7],chest:[-0.50,20.50,-4.5],neck:[-7.5,28.0,-1.0],head:[-5.5,20.5,2.4]},
root:[0.322,-0.130,0.050],feet:{R:[-0.33,0.105,42,50]},sh:{L:[0.03,-0.01],R:[0.007,0.015]},grip:{L:[0.007,0],R:[-0.019,12]},
bat:bat([0.890,1.130,0.220],[0.694,-0.643,-0.324],[0.583,0.766,-0.272]),pole:{L:[0.500,0.850,-0.150],R:[-0.200,-0.850,0.450]}},
{t:0.29,ease:'thru',p:{hips:[14.50,24.00,-5.5],spine:[4.5,3,-7],chest:[-2.00,21.50,-4.5],neck:[-7.5,28.0,-1.0],head:[-6.0,20.0,2.2]},
root:[0.312,-0.112,0.045],feet:{R:[-0.33,0.105,48,56]},sh:{L:[0.04,-0.01],R:[0.01,0.02]},grip:{L:[0.009,0],R:[-0.027,15]},
bat:bat([0.860,1.220,0.120],[0.733,-0.588,-0.342],[0.533,0.809,-0.248]),pole:{L:[0.550,0.830,-0.100],R:[-0.100,-0.800,0.550]}},
{t:0.42,ease:'thru',p:{hips:[12.50,24.50,-5.5],spine:[4.5,3,-7],chest:[-2.50,22.00,-4.5],neck:[-7.5,28.0,-1.0],head:[-8.0,17.0,1.8]},
root:[0.305,-0.105,0.043],feet:{R:[-0.33,0.105,50,58]},sh:{L:[0.045,-0.01],R:[0.01,0.02]},grip:{L:[0.01,0],R:[-0.03,15]},
bat:bat([0.845,1.260,0.040],[0.742,-0.574,-0.346],[0.520,0.819,-0.242]),pole:{L:[0.600,0.800,0.000],R:[0.000,-0.750,0.650]}},
{t:1,ease:'sine',root:[0.300,-0.100,0.042],bat:bat([0.840,1.270,0.020],[0.742,-0.574,-0.346],[0.520,0.819,-0.242]),pole:{L:[0.600,0.800,0.000],R:[0.000,-0.750,0.650]}},
{t:1.28,ease:'thru',p:{hips:[13.604,11.73,-4],spine:[5.016,2,-4.95],chest:[2.022,14.7,-2.7],neck:[-7.0,29.0,-1.5],head:[-7,29.57,1.44]},
root:[0.243,-0.121,0.034],feet:{R:[-0.296,0.087,18,28.9]},sh:{L:[0.025,-0.032],R:[0.005,0.03]},grip:{L:[0.005,0],R:[-0.015,0]},
bat:bat([0.600,1.160,0.330],[0.903,-0.087,-0.421],[0.079,0.996,-0.037]),pole:{L:[0.7,0.2,-0.291],R:[-0.092,-0.673,0.841]}},
{t:1.55,ease:'o',p:{hips:[14.0,14.0,-4.0],spine:[4.0,0.0,-2.0],chest:[0.0,8.0,0.0],neck:[-6.0,28.0,0.0],head:[-8.0,36.0,0.0]},
root:[0.24,-0.108,0.019],feet:{R:[-0.269,0.081,7.2,13.6]},knee:{L:6,R:0},sh:{L:[0,0],R:[0,0]},grip:{L:[0,0],R:[0,0]},
bat:bat([0.43,0.87,0.28],[0.189,-0.897,0.399],[0.92,0.31,0.26]),pole:{L:[0.93,-0.36,-0.09],R:[-0.6,-0.36,0.72]}}
]}),











loft_flick:shotClip({contact:0.085,keys:[
{t:0.04,ease:'i',p:{hips:[18,10,-4],spine:[6,0,-4],chest:[4,0,-2],neck:[-10,32,0],head:[-12,44,0]},
root:[0.13,-0.14,-0.02],feet:{L:[0.44,0.1,32,0,0.05],R:[-0.25,0.08,0,12]},
bat:bat([0.050,0.800,0.230],[-0.764,-0.643,-0.053],[0.595,-0.735,0.326]),pole:{L:[0.750,-0.550,0.370],R:[-0.200,-0.340,-0.920]}},
{t:0.085,ease:'lin',p:{hips:[20,22,-10],spine:[6,0,-8],chest:[4,12,-6],neck:[-8,24,0],head:[-6,34,0]},
root:[0.26,-0.19,-0.02],feet:{L:[0.62,0.1,36],R:[-0.25,0.08,0,24]},
bat:batSpot([0.52,0.42,0.34],[-0.099,-0.994,0.050],[0.980,-0.106,-0.170]),pole:{L:[0.96,-0.13,-0.25],R:[-0.64,-0.47,-0.6]}},
{t:0.16,ease:'lin',p:{hips:[21,32,-8],spine:[6,0,-6],chest:[5,28,-4],neck:[1.2,14,0],head:[6.8,22,0]},
root:[0.28,-0.18,-0.03],feet:{R:[-0.25,0.08,0,38]},
bat:bat([0.650,1.120,0.150],[0.542,-0.643,-0.542],[0.803,0.587,0.106]),pole:{L:[0.799,-0.400,-0.449],R:[-0.216,-0.970,0.108]}},
{t:0.24,ease:'lin',p:{hips:[22,39,-6],spine:[4,0,-4],chest:[5,35,-2],neck:[6.8,11,0],head:[13.2,15,0]},
root:[0.28,-0.17,-0.03],feet:{R:[-0.25,0.08,0,46]},
bat:bat([0.610,1.200,0.030],[0.354,0.707,-0.612],[-0.866,0.000,-0.500]),pole:{L:[0.609,-0.609,-0.508],R:[0.302,-0.905,0.302]}},
{t:0.33,ease:'o',p:{hips:[22,40,-6],spine:[4,0,-4],chest:[5,36,-2],neck:[9.6,10,0],head:[16.4,14,0]},
root:[0.28,-0.17,-0.03],feet:{R:[-0.25,0.08,0,48]},
bat:bat([0.560,1.200,-0.050],[-0.171,0.940,0.296],[-0.866,-0.000,-0.500]),pole:{L:[0.503,-0.704,-0.503],R:[0.505,-0.808,0.303]}},
{t:1.05,ease:'sine',root:[0.27,-0.16,-0.03],bat:bat([0.555,1.190,-0.050],[-0.187,0.927,0.324],[-0.866,0.000,-0.500]),pole:{L:[0.503,-0.704,-0.503],R:[0.505,-0.808,0.303]}},
{t:1.26,ease:'io',p:{hips:[15,30,-5],spine:[4,0,-3],chest:[1,24,-1],neck:[-6,18,0],head:[-7,22,0]},
bat:bat([0.58,1.1,0.2],[0.06,-0.96,0.28],[1,0.04,-0.08]),pole:{L:[0.8,0.4,-0.45],R:[-0.4,-0.7,0.6]}},
{t:1.55,ease:'io',p:{hips:[14,20,-4],spine:[4,0,-2],chest:[0,14,0],neck:[-6,24,0],head:[-8,30,0]},
root:[0.22,-0.12,0.0],feet:{R:[-0.25,0.08,0,18]},
bat:bat([0.43,0.87,0.22],[0.11,-0.98,0.19],[0.93,0.17,0.33]),pole:{L:[0.99,-0.04,-0.16],R:[-0.77,-0.63,0.11]}}
]}),






loft_leg:shotClip({contact:0.085,inFrames:5,legFirst:3,keys:[
{t:0.04,ease:'i',p:{hips:[18,8,-2],spine:[6,0,-2],chest:[4,-8,-2],neck:[-10,36,0],head:[-12,48,0]},
root:[0.16,-0.19,-0.1],feet:{L:[0.46,-0.22,66,0,0.03],R:[-0.25,0.08,10,22]},
bat:bat([0.03,0.84,0.26],[-0.62,-0.05,0.78],[0.67,0.49,0.56]),pole:{L:[0.79,-0.13,0.61],R:[-0.15,-0.09,-0.98]}},
{t:0.085,ease:'lin',p:{hips:[18,42,-6],spine:[4,0,-4],chest:[4,28,-2],neck:[-8,16,0],head:[-8,22,0]},
root:[0.18,-0.2,-0.1],feet:{L:[0.46,-0.22,68],R:[-0.25,0.08,14,26]},
bat:batSpot([0.52,0.42,0.34],[0.57,-0.78,0.25],[0.4,0,-0.91]),pole:{L:[-0.97,-0.06,-0.25],R:[-0.95,0,0.3]}},
{t:0.235,ease:'lin',p:{hips:[12,62,-4],spine:[2,0,-2],chest:[0,48,0],neck:[-6,4,0],head:[-10,6,0]},
root:[0.21,-0.18,-0.1],feet:{R:[-0.23,0.09,34,52]},
bat:bat([0.58,1.3,-0.02],[-0.16,0.55,-0.82],[-0.472,-0.772,-0.426]),pole:{L:[-0.47,-0.58,-0.67],R:[0.74,-0.63,0.24]}},
{t:0.38,ease:'o',p:{hips:[8,76,-2],spine:[2,0,0],chest:[-4,56,0],neck:[-6,-4,0],head:[-12,-2,0]},
root:[0.2,-0.16,-0.1],feet:{R:[-0.2,0.1,52,72]},
bat:bat([0.32,1.5,-0.3],[-0.71,0.03,-0.7],[0.416,-0.787,-0.456]),pole:{L:[0.09,-0.87,-0.48],R:[-0.40,-0.38,0.84]}},
{t:1.05,ease:'sine',root:[0.19,-0.15,-0.1],bat:bat([0.32,1.49,-0.3],[-0.67,-0.08,-0.74],[0.576,-0.684,-0.447]),pole:{L:[0.87,-0.01,-0.49],R:[-0.31,-0.02,0.95]}},
{t:1.2,ease:'io',bat:bat([0.44,1.46,-0.12],[-0.13,0.18,-0.98],[-0.77,0.6,0.21]),pole:{L:[-0.11,-0.69,0.72],R:[-0.5,0.19,0.85]}},


{t:1.37,ease:'io',bat:bat([0.46,1.34,0.22],[0.34,0.89,0.31],[0.14,0.27,-0.95]),pole:{L:[0.3,-0.8,0.5],R:[-0.81,-0.29,0.51]}},
{t:1.55,ease:'io',p:{hips:[14,30,-4],spine:[4,0,-2],chest:[0,18,0],neck:[-6,18,0],head:[-8,24,0]},
root:[0.18,-0.12,-0.02],feet:{R:[-0.21,0.1,24,16]},
bat:bat([0.37,0.87,0.2],[0.03,-0.98,0.21],[1,0.03,0.01]),pole:{L:[0.97,-0.11,-0.21],R:[-0.29,-0.27,0.92]}}
]}),









slog_sweep:shotClip({contact:0.085,inFrames:5,keys:[
{t:0.04,ease:'i',p:{hips:[26,8,-8],spine:[8,0,-5],chest:[6,-6,-4],neck:[-12,34,0],head:[-6,44,0]},
root:[-0.02,-0.25,-0.08],feet:{L:[0.34,0.0,40,0,0.07],R:[-0.36,0.03,50,40]},
bat:bat([0.02,0.86,0.22],[-0.55,0.1,0.83],[0.75,0.45,0.48]),pole:{L:[0.79,-0.13,0.61],R:[-0.15,-0.09,-0.98]}},
{t:0.085,ease:'lin',p:{hips:[34,24,-12],spine:[12,0,-8],chest:[8,14,-6],neck:[-12,24,0],head:[-4,32,0]},
root:[-0.06,-0.32,-0.12],feet:{L:[0.46,-0.04,62],R:[-0.5,0.0,90,75]},
bat:batSpot([0.5,0.36,0.36],[0.75,-0.55,0.37],[0.42,0.05,-0.9]),pole:{L:[0.8,0.2,-0.5],R:[-0.3,-0.8,0.5]}},
{t:0.19,ease:'lin',p:{hips:[32,34,-10],spine:[12,0,-6],chest:[6,26,-4],neck:[-14,14,0],head:[-8,18,0]},
root:[-0.05,-0.41,-0.12],
bat:bat([0.42,0.72,-0.06],[0.5,0.78,-0.37],[-0.797,0.250,-0.550]),pole:{L:[0.5,0.5,-0.7],R:[-0.2,-0.9,0.3]}},
{t:0.28,ease:'o',p:{hips:[28,40,-8],spine:[10,0,-4],chest:[4,34,-2],neck:[-16,8,0],head:[-12,10,0]},
root:[-0.05,-0.45,-0.12],
bat:bat([0.32,1.12,-0.2],[-0.3,0.85,-0.43],[-0.936,-0.177,0.303]),pole:{L:[0.3,0.4,-0.9],R:[0.2,-0.9,0.3]}},
{t:0.4,ease:'o',p:{hips:[26,44,-6],spine:[10,0,-4],chest:[2,38,-2],neck:[-16,4,0],head:[-14,6,0]},
root:[-0.05,-0.44,-0.12],
bat:bat([0.26,1.22,-0.26],[-0.7,0.2,-0.68],[-0.661,-0.541,0.521]),pole:{L:[0.09,-0.88,-0.48],R:[-0.4,-0.38,0.84]}},
{t:1.05,ease:'sine',root:[-0.05,-0.43,-0.12],bat:bat([0.26,1.21,-0.26],[-0.67,0.12,-0.73],[-0.666,-0.530,0.524])},
{t:1.3,ease:'io',p:{hips:[22,24,-4],spine:[8,0,-2],chest:[2,16,-2],neck:[-8,22,0],head:[-8,28,0]},
root:[0.0,-0.26,-0.06],feet:{R:[-0.5,0.0,90,40]},
bat:bat([0.36,1.0,0.18],[0.2,0.8,0.56],[0.9,-0.3,-0.2]),pole:{L:[0.9,-0.3,-0.2],R:[-0.5,-0.6,0.6]}},
{t:1.55,ease:'io',p:{hips:[14,18,-4],spine:[4,0,-2],chest:[0,12,0],neck:[-6,26,0],head:[-8,32,0]},
root:[0.0,-0.12,-0.02],feet:{R:[-0.5,0.0,90,10]},
bat:bat([0.38,0.87,0.2],[0.1,-0.98,0.17],[0.95,0.15,0.27]),pole:{L:[0.98,-0.1,-0.15],R:[-0.75,-0.6,0.2]}}
]}),








cut:shotClip({contact:0.07,inFrames:5,keys:[
{t:0.03,ease:'i',p:{hips:[20,-6,0],spine:[6,0,2],chest:[4,-14,0],neck:[-10,42,0],head:[-12,52,0]},
root:[-0.04,-0.12,0.06],feet:{L:[0.2,0.08,16],R:[-0.28,0.2,-6,0,0.05]},
bat:bat([-0.2,1.3,0.27],[-0.46,0.01,0.89],[0.88,-0.15,0.46]),pole:{L:[0.3,-0.73,-0.61],R:[-0.11,0.13,-0.99]}},



{t:0.047,ease:'o',bat:bat([-0.19,1.12,0.42],[-0.2,0.33,0.92],[-0.46,0.8,-0.38]),pole:{L:[0.6,-0.5,0.6],R:[-0.4,-0.69,-0.61]}},
{t:0.07,ease:'lin',p:{hips:[26,-2,0],spine:[8,0,-2],chest:[6,-4,0],neck:[-12,38,0],head:[-10,46,0]},
root:[-0.03,-0.15,0.12],feet:{L:[0.22,0.1,18],R:[-0.3,0.27,-8]},
bat:batSpot([0.48,0.92,0.8],[0.95,-0.2,0.1],[-0.23,-0.89,0.4]),pole:{L:[0.65,0.4,-0.64],R:[-0.28,-0.91,-0.31]}},

{t:0.16,ease:'lin',p:{hips:[26,6,-2],spine:[8,0,-4],chest:[6,8,0],neck:[-12,30,0],head:[-10,38,0]},
root:[-0.02,-0.16,0.13],feet:{L:[0.22,0.1,18,12]},
bat:bat([0.3,0.98,0.52],[0.31,-0.13,-0.94],[0.036,-0.988,0.149]),pole:{L:[0.70,-0.42,0.57],R:[-0.62,-0.51,0.60]}},


{t:0.33,ease:'o',p:{hips:[22,14,-2],spine:[8,0,-4],chest:[4,14,0],neck:[-10,24,0],head:[-10,32,0]},
root:[-0.02,-0.15,0.13],
bat:bat([0.26,1.42,0.34],[-0.11,0.72,-0.69],[-0.682,-0.558,-0.473]),pole:{L:[0.32,-0.92,0.21],R:[0.54,-0.30,0.78]}},
{t:1.05,ease:'sine',root:[-0.02,-0.14,0.12],bat:bat([0.26,1.41,0.34],[-0.39,0.58,-0.72],[-0.092,-0.799,-0.594]),pole:{L:[-0.29,0.53,-0.8],R:[0.43,-0.32,0.84]}},

{t:1.3,ease:'io',bat:bat([0.36,1.08,0.5],[0.06,-0.96,0.27],[0.86,0.1,0.5]),pole:{L:[0.9,-0.2,-0.3],R:[0.09,-0.27,0.96]}},
{t:1.55,ease:'io',p:{hips:[16,6,-2],spine:[4,0,-2],chest:[2,8,0],neck:[-6,32,0],head:[-8,40,0]},
root:[-0.02,-0.1,0.08],feet:{L:[0.22,0.1,18]},
bat:bat([0.17,0.84,0.38],[-0.05,-0.97,0.25],[0.9,0.06,0.43]),pole:{L:[-0.73,0.56,0.4],R:[-0.42,-0.14,0.9]}}
]}),







pull:shotClip({contact:0.07,keys:[
{t:0.03,ease:'i',p:{hips:[12,24,0],spine:[4,0,4],chest:[2,4,0],neck:[-8,30,0],head:[-10,36,0]},
root:[-0.05,-0.12,0.06],feet:{L:[0.24,0.02,40,0,0.05],R:[-0.28,0.18,14]},
bat:bat([0.15,1.32,0.17],[0.03,0.49,0.87],[-0.65,0.67,-0.36]),pole:{L:[-0.53,0.84,-0.13],R:[0.15,-0.98,0.12]}},
{t:0.07,ease:'lin',p:{hips:[10,52,0],spine:[4,0,6],chest:[2,30,0],neck:[-8,8,0],head:[-8,10,0]},
root:[-0.06,-0.14,0.08],feet:{L:[0.26,0.0,58],R:[-0.3,0.2,22]},
bat:batSpot([0.56,1.1,0.5],[0.62,-0.06,0.78],[0.77,-0.15,-0.62]),pole:{L:[-0.4,-0.06,-0.91],R:[-0.32,-0.94,-0.09]}},
{t:0.16,ease:'lin',p:{hips:[10,64,0],spine:[4,0,6],chest:[2,44,0],neck:[-8,-4,0],head:[-8,-4,0]},
root:[-0.06,-0.14,0.08],feet:{L:[0.26,0.0,60,10]},
bat:bat([0.3,1.24,0.0],[0.457,-0.159,-0.875],[-0.820,-0.458,-0.345]),pole:{L:[0.92,0.29,0.25],R:[0.25,-0.11,0.96]}},
{t:0.35,ease:'o',p:{hips:[8,70,0],spine:[3,0,6],chest:[-3,50,0],neck:[-8,-10,0],head:[-9,-8,0]},
root:[-0.06,-0.12,0.08],
bat:bat([0.1,1.58,-0.06],[-0.751,0.491,0.441],[-0.524,-0.850,0.053]),pole:{L:[-0.64,-0.69,-0.34],R:[1,0.07,0.05]}},
{t:1.05,ease:'sine',root:[-0.06,-0.115,0.08],bat:bat([0.1,1.57,-0.06],[-0.740,0.470,0.480],[-0.517,-0.855,0.040]),pole:{L:[0.64,0.13,-0.76],R:[0.48,0.86,0.18]}},

{t:1.17,ease:'io',bat:bat([0.16,1.56,0.04],[-0.3,0.94,0.15],[0.45,-0.02,0.89]),pole:{L:[0.68,-0.57,-0.46],R:[0.37,0.24,0.9]}},
{t:1.3,ease:'io',bat:bat([0.22,1.2,0.3],[0.14,0.88,0.45],[0.54,0.32,-0.78]),pole:{L:[0.83,-0.52,0.21],R:[-0.53,-0.74,0.42]}},
{t:1.55,ease:'io',p:{hips:[14,30,0],spine:[4,0,0],chest:[0,18,0],neck:[-6,22,0],head:[-8,28,0]},
root:[-0.04,-0.1,0.06],feet:{L:[0.26,0.0,50]},
bat:bat([0.19,0.84,0.3],[0.07,-1,-0.05],[1,0.07,0]),pole:{L:[0.76,0.64,0.1],R:[-0.89,-0.43,0.13]}}
]}),



loft_pull:shotClip({contact:0.07,keys:[
{t:0.03,ease:'i',p:{hips:[12,24,0],spine:[4,0,4],chest:[2,4,0],neck:[-8,30,0],head:[-10,36,0]},
root:[-0.05,-0.12,0.06],feet:{L:[0.24,0.02,40,0,0.05],R:[-0.28,0.18,14]},
bat:bat([0.15,1.32,0.17],[0.03,0.49,0.87],[-0.65,0.67,-0.36]),pole:{L:[-0.53,0.84,-0.13],R:[0.15,-0.98,0.12]}},
{t:0.07,ease:'lin',p:{hips:[10,52,0],spine:[4,0,6],chest:[2,30,0],neck:[-8,8,0],head:[-8,10,0]},
root:[-0.06,-0.14,0.08],feet:{L:[0.26,0.0,58],R:[-0.3,0.2,22]},
bat:batSpot([0.560,1.100,0.500],[0.621,-0.060,0.781],[0.770,0.231,-0.595]),pole:{L:[-0.4,-0.06,-0.91],R:[-0.32,-0.94,-0.09]}},
{t:0.16,ease:'lin',p:{hips:[10,64,0],spine:[4,0,6],chest:[2,44,0],neck:[-8,-4,0],head:[-8,-4,0]},
root:[-0.06,-0.14,0.08],feet:{L:[0.26,0.0,60,10]},
bat:bat([0.320,1.320,0.020],[0.422,0.422,-0.803],[-0.907,0.188,-0.378]),pole:{L:[0.92,0.29,0.25],R:[0.25,-0.11,0.96]}},
{t:0.35,ease:'o',p:{hips:[8,70,0],spine:[3,0,6],chest:[-8,50,0],neck:[-8,-10,0],head:[-9,-8,0]},
root:[-0.06,-0.12,0.08],
bat:bat([0.060,1.720,-0.120],[-0.551,0.721,0.421],[0.181,-0.389,0.903]),pole:{L:[-0.64,-0.69,-0.34],R:[1,0.07,0.05]}},
{t:1.05,ease:'sine',root:[-0.06,-0.115,0.08],bat:bat([0.060,1.700,-0.120],[-0.551,0.721,0.421],[0.181,-0.389,0.903]),pole:{L:[0.64,0.13,-0.76],R:[0.48,0.86,0.18]}},

{t:1.17,ease:'io',bat:bat([0.16,1.56,0.04],[-0.3,0.94,0.15],[0.45,-0.02,0.89]),pole:{L:[0.68,-0.57,-0.46],R:[0.37,0.24,0.9]}},
{t:1.3,ease:'io',bat:bat([0.22,1.2,0.3],[0.14,0.88,0.45],[0.54,0.32,-0.78]),pole:{L:[0.83,-0.52,0.21],R:[-0.53,-0.74,0.42]}},
{t:1.55,ease:'io',p:{hips:[14,30,0],spine:[4,0,0],chest:[0,18,0],neck:[-6,22,0],head:[-8,28,0]},
root:[-0.04,-0.1,0.06],feet:{L:[0.26,0.0,50]},
bat:bat([0.19,0.84,0.3],[0.07,-1,-0.05],[1,0.07,0]),pole:{L:[0.76,0.64,0.1],R:[-0.89,-0.43,0.13]}}
]}),




flat_six:shotClip({contact:0.07,keys:[
{t:0.03,ease:'i',p:{hips:[12,24,0],spine:[4,0,4],chest:[2,4,0],neck:[-8,30,0],head:[-10,36,0]},
root:[-0.05,-0.12,0.06],feet:{L:[0.24,0.02,40,0,0.05],R:[-0.28,0.18,14]},
bat:bat([0.15,1.32,0.17],[0.03,0.49,0.87],[-0.65,0.67,-0.36]),pole:{L:[-0.53,0.84,-0.13],R:[0.15,-0.98,0.12]}},
{t:0.07,ease:'lin',p:{hips:[10,36,0],spine:[4,0,5],chest:[2,18,0],neck:[-8,16,0],head:[-9,18,0]},
root:[-0.02,-0.14,0.07],feet:{L:[0.26,0.0,50],R:[-0.3,0.2,18]},
bat:batSpot([0.66,1.15,0.42],[0.249,-0.05,0.967],[0.928,0.297,-0.224]),pole:{L:[-0.4,-0.06,-0.91],R:[-0.32,-0.94,-0.09]}},
{t:0.16,ease:'lin',p:{hips:[10,50,0],spine:[4,0,6],chest:[2,32,0],neck:[-8,6,0],head:[-9,8,0]},
root:[-0.03,-0.13,0.08],feet:{L:[0.26,0.0,56,8]},
bat:bat([0.42,1.32,0.02],[0.72,0.5,-0.48],[-0.591,0.083,-0.802]),pole:{L:[0.92,0.29,0.25],R:[0.25,-0.11,0.96]}},
{t:0.35,ease:'o',p:{hips:[8,62,0],spine:[3,0,6],chest:[-8,42,0],neck:[-8,-4,0],head:[-9,-2,0]},
root:[-0.05,-0.12,0.08],
bat:bat([0.060,1.720,-0.120],[-0.551,0.721,0.421],[0.181,-0.389,0.903]),pole:{L:[-0.64,-0.69,-0.34],R:[1,0.07,0.05]}},
{t:1.05,ease:'sine',root:[-0.05,-0.115,0.08],bat:bat([0.060,1.700,-0.120],[-0.551,0.721,0.421],[0.181,-0.389,0.903]),pole:{L:[0.64,0.13,-0.76],R:[0.48,0.86,0.18]}},
{t:1.17,ease:'io',bat:bat([0.16,1.56,0.04],[-0.3,0.94,0.15],[0.45,-0.02,0.89]),pole:{L:[0.68,-0.57,-0.46],R:[0.37,0.24,0.9]}},
{t:1.3,ease:'io',bat:bat([0.22,1.2,0.3],[0.14,0.88,0.45],[0.54,0.32,-0.78]),pole:{L:[0.83,-0.52,0.21],R:[-0.53,-0.74,0.42]}},
{t:1.55,ease:'io',p:{hips:[14,30,0],spine:[4,0,0],chest:[0,18,0],neck:[-6,22,0],head:[-8,28,0]},
root:[-0.04,-0.1,0.06],feet:{L:[0.26,0.0,50]},
bat:bat([0.19,0.84,0.3],[0.07,-1,-0.05],[1,0.07,0]),pole:{L:[0.76,0.64,0.1],R:[-0.89,-0.43,0.13]}}
]}),




hook:shotClip({contact:0.07,keys:[
{t:0.03,ease:'i',p:{hips:[10,24,0],spine:[2,0,8],chest:[0,4,0],neck:[-6,30,0],head:[-10,36,0]},
root:[-0.07,-0.11,0.06],feet:{L:[0.24,0.02,40,0,0.06],R:[-0.3,0.2,14]},
bat:bat([0.02,1.44,0.2],[0.12,0.46,0.88],[0.92,0.29,-0.28]),pole:{L:[0.45,-0.73,-0.52],R:[-0.46,0.85,0.24]}},
{t:0.07,ease:'lin',p:{hips:[4,56,0],spine:[0,0,12],chest:[-4,30,0],neck:[-10,8,0],head:[-14,10,0]},
root:[-0.09,-0.12,0.08],feet:{L:[0.26,0.02,56,0,0.03],R:[-0.32,0.22,26]},
bat:batSpot([0.500,1.500,0.420],[0.503,0.503,0.704],[0.855,-0.169,-0.490]),pole:{L:[-0.99,-0.07,-0.09],R:[0.69,-0.64,-0.34]}},
{t:0.1,p:{hips:[4,64.4,0],spine:[0,0,12],chest:[-4,39.6,0],neck:[-10,-0.4,0],head:[-14,0.4,0]},
root:[-0.09,-0.12,0.08],ease:'lin',bat:bat([0.240,1.370,0.070],[0.689,0.712,0.138],[0.110,0.085,-0.990]),pole:{L:[-0.60,0.55,-0.58],R:[0.82,-0.53,0.20]}},
{t:0.14,ease:'o',p:{hips:[4,70,0],spine:[0,0,12],chest:[-4,46,0],neck:[-10,-6,0],head:[-14,-6,0]},
root:[-0.09,-0.12,0.08],feet:{L:[0.26,0.02,60,8]},
bat:bat([0.150,1.520,0.000],[0.102,0.820,-0.564],[-0.565,-0.418,-0.711]),pole:{L:[-0.09,0.74,-0.67],R:[0.77,-0.36,0.53]}},
{t:0.3,ease:'o',p:{hips:[4,78,0],spine:[0,0,10],chest:[-4,52,0],neck:[-10,-12,0],head:[-14,-10,0]},
root:[-0.09,-0.12,0.08],
bat:bat([0.040,1.600,-0.140],[-0.723,0.301,-0.622],[-0.327,-0.942,-0.076]),pole:{L:[0.68,-0.57,-0.46],R:[0.99,-0.06,0.1]}},
{t:1.05,ease:'sine',root:[-0.09,-0.11,0.08],bat:bat([0.040,1.580,-0.140],[-0.548,0.120,-0.828],[-0.686,-0.631,0.363]),pole:{L:[0.68,-0.57,-0.46],R:[0.4,0.59,0.7]}},
{t:1.3,ease:'io',bat:bat([0.22,1.2,0.3],[0.28,0.89,0.35],[0.91,-0.14,-0.39]),pole:{L:[0.98,-0.14,-0.16],R:[0.95,-0.27,0.18]}},
{t:1.55,ease:'io',p:{hips:[14,30,0],spine:[4,0,0],chest:[0,18,0],neck:[-6,22,0],head:[-8,28,0]},
root:[-0.05,-0.1,0.06],feet:{L:[0.26,0.02,50]},
bat:bat([0.17,0.84,0.3],[0.03,-0.98,0.21],[0.96,0.09,0.26]),pole:{L:[0.97,0.13,-0.23],R:[-0.76,-0.64,0.11]}}
]}),


defend:shotClip({contact:0.07,dur:1.4,keys:[
{t:0.035,ease:'i',p:{hips:[18,4,-4],spine:[6,0,-4],chest:[4,-4,-2],neck:[-10,34,0],head:[-12,46,0]},
root:[0.13,-0.14,0.0],feet:{L:[0.44,0.16,24,0,0.05],R:[-0.25,0.08,0,8]},
bat:bat([0.1,0.82,0.29],[-0.45,-0.45,0.77],[0.72,0.32,0.61]),pole:{L:[0.83,-0.54,-0.15],R:[-0.61,-0.2,-0.77]}},


{t:0.07,ease:'lin',p:{hips:[29,8,-12],spine:[10,0,-8],chest:[6,-4,-6],neck:[-12,32,0],head:[-1,42,0]},
root:[0.27,-0.19,0.03],feet:{L:[0.62,0.2,26],R:[-0.25,0.08,0,18]},
bat:batSpot([0.48,0.24,0.38],[-0.28,-0.96,0.02],[0.91,-0.26,0.34]),pole:{L:[0.89,0.45,0.11],R:[-0.6,-0.35,0.72]}},
{t:0.17,ease:'o',root:[0.265,-0.19,0.03],bat:bat([0.58,0.72,0.35],[-0.36,-0.93,0.02],[0.86,-0.32,0.4]),pole:{L:[0.94,0.35,-0.04],R:[-0.5,-0.25,0.83]}},
{t:0.62,ease:'sine',root:[0.26,-0.185,0.03],bat:bat([0.58,0.73,0.35],[-0.36,-0.93,0.02],[0.86,-0.32,0.4]),pole:{L:[0.94,0.35,-0.04],R:[-0.94,-0.07,0.33]}},
{t:0.98,ease:'io',p:{hips:[20,6,-6],spine:[6,0,-4],chest:[3,0,-2],neck:[-10,32,0],head:[-8,42,0]},
root:[0.24,-0.15,0.03],bat:bat([0.5,0.8,0.3],[-0.12,-0.97,0.2],[0.93,-0.1,0.35]),pole:{L:[0.95,0.1,-0.2],R:[-0.6,-0.5,0.6]}},
{t:1.4,ease:'io',p:{hips:[16,6,-4],spine:[4,0,-2],chest:[2,2,0],neck:[-8,32,0],head:[-10,44,0]},
root:[0.22,-0.13,0.02],feet:{R:[-0.25,0.08,0,8]},
bat:bat([0.43,0.87,0.26],[0.03,-0.96,0.29],[0.94,0.13,0.33]),pole:{L:[0.95,-0.09,-0.31],R:[-0.74,-0.66,0.11]}}
]}),





defend_back:shotClip({contact:0.065,dur:1.4,inFrames:5,inEase:'sine',keys:[
{t:0.03,ease:'i',p:{hips:[16,2,-4],spine:[4,0,-2],chest:[4,-4,0],neck:[-8,36,0],head:[-10,48,0]},
root:[-0.02,-0.08,0.05],feet:{L:[0.16,0.08,14],R:[-0.28,0.17,0,0,0.05]},
bat:bat([0.12,1.1,0.28],[-0.48,0.23,0.85],[0.56,0.82,0.1]),pole:{L:[0.15,0.25,-0.96],R:[-0.4,-0.69,-0.6]}},
{t:0.065,ease:'lin',p:{hips:[16,6,-10],spine:[4,0,-6],chest:[4,0,-4],neck:[-8,34,0],head:[-4,46,0]},
root:[0.02,-0.04,0.08],feet:{L:[0.14,0.1,14,14],R:[-0.3,0.2,0,12]},
bat:batSpot([0.32,0.62,0.38],[-0.28,-0.96,0.02],[0.96,-0.28,0]),pole:{L:[0.43,0.73,-0.54],R:[-0.05,0.37,0.93]}},
{t:0.16,ease:'o',bat:bat([0.46,1.09,0.37],[-0.32,-0.95,0.02],[0.95,-0.32,0]),pole:{L:[0.35,0.91,-0.22],R:[-0.05,0.37,0.93]}},
{t:0.9,ease:'sine',root:[0.02,-0.05,0.08],feet:{L:[0.14,0.1,14,8],R:[-0.3,0.2,0,6]},bat:bat([0.46,1.09,0.37],[-0.32,-0.95,0.02],[0.95,-0.32,0]),pole:{L:[0.44,0.72,-0.54],R:[-0.05,0.37,0.93]}},
{t:1.4,ease:'io',p:{hips:[18,4,-2],spine:[4,0,-2],chest:[2,2,0],neck:[-8,32,0],head:[-10,44,0]},
root:[0.0,-0.08,0.06],feet:{L:[0.14,0.1,14],R:[-0.3,0.2,0]},
bat:bat([0.09,0.84,0.3],[-0.05,-0.97,0.25],[0.9,0.06,0.43]),pole:{L:[0.8775463007,-0.3390519798,-0.3390519798],R:[-0.8753560581,-0.4728935026,0.1006156389]}}
]}),







punch:shotClip({contact:0.065,dur:1.4,inFrames:5,inEase:1.6,keys:[
{t:0.03,ease:'i',p:{hips:[16,2,-4],spine:[4,0,-2],chest:[4,-4,0],neck:[-8,36,0],head:[-10,48,0]},
root:[-0.02,-0.08,0.05],feet:{L:[0.16,0.08,14],R:[-0.28,0.17,0,0,0.05]},
bat:bat([0.12,1.1,0.28],[-0.48,0.23,0.85],[0.56,0.82,0.1]),pole:{L:[0.15,0.25,-0.96],R:[-0.4,-0.69,-0.6]}},
{t:0.065,ease:'lin',p:{hips:[16,6,-10],spine:[4,0,-6],chest:[4,0,-4],neck:[-8,34,0],head:[-4,46,0]},
root:[0.02,-0.04,0.08],feet:{L:[0.14,0.1,14,14],R:[-0.3,0.2,0,12]},
bat:batSpot([0.32,0.62,0.38],[-0.28,-0.96,0.02],[0.96,-0.28,0]),pole:{L:[0.43,0.73,-0.54],R:[-0.05,0.37,0.93]}},
{t:0.2,ease:'o',p:{hips:[16,6,-10],spine:[4,0,-6],chest:[4,2,-4],neck:[-8,32,0],head:[-6,44,0]},
root:[0.04,-0.03,0.08],
bat:bat([0.62,1.20,0.38],[-0.32,-0.95,0.02],[0.95,-0.32,0]),pole:{L:[0.3,0.94,-0.17],R:[-0.05,0.37,0.93]}},
{t:0.9,ease:'sine',root:[0.04,-0.04,0.08],feet:{L:[0.14,0.1,14,8],R:[-0.3,0.2,0,6]},bat:bat([0.62,1.19,0.38],[-0.32,-0.95,0.02],[0.95,-0.32,0]),pole:{L:[0.38,0.85,-0.37],R:[-0.05,0.37,0.93]}},
{t:1.4,ease:'io',p:{hips:[18,4,-2],spine:[4,0,-2],chest:[2,2,0],neck:[-8,32,0],head:[-10,44,0]},
root:[0.0,-0.08,0.06],feet:{L:[0.14,0.1,14],R:[-0.3,0.2,0]},
bat:bat([0.09,0.84,0.3],[-0.05,-0.97,0.25],[0.9,0.06,0.43]),pole:{L:[0.8775463007,-0.3390519798,-0.3390519798],R:[-0.8753560581,-0.4728935026,0.1006156389]}}
]}),

leave:{dur:1.35,base:BACKLIFT,keys:[
{t:0,p:BACKLIFT,root:ROOT_READY,feet:FEET_TRIG,bat:BAT_BACKLIFT,pole:POLE_READY},


{t:0.07,ease:'i',bat:bat([-0.24,1.3,0.02],[-0.4,0.8,0.45],[0.62,-0.13,0.77]),pole:{L:[0.5,-0.7,0.5],R:[0.24,-0.89,0.39]}},
{t:0.16,ease:'o',p:{hips:[12,0,0],spine:[4,0,0],chest:[2,-4,0],neck:[-6,34,0],head:[-8,50,0]},
root:[0.04,-0.07,0.0],feet:{L:[0.3,0.14,16],R:[-0.25,0.08,0,8]},
bat:bat([0,1.76,0.1],[-0.3,0.92,0.25],[-0.72,-0.39,0.58]),pole:{L:[0.8,0.38,-0.47],R:[-0.85,0.22,-0.48]}},
{t:0.8,ease:'sine',root:[0.04,-0.07,0.0],bat:bat([-0.01,1.74,0.1],[0.15,0.85,0.5],[-0.31,-0.44,0.84]),pole:{L:[0.31,0.93,-0.2],R:[0.42,0.89,0.15]}},
{t:1.02,ease:'io',bat:bat([0.2,1.42,0.36],[0.3,0.73,0.61],[0.94,-0.35,-0.05]),pole:{L:[0.87,0.41,-0.27],R:[-0.9,0.2,0.4]}},
{t:1.35,ease:'io',p:{hips:[16,2,0],spine:[4,0,0],chest:[2,2,0],neck:[-8,32,0],head:[-10,46,0]},
root:[0.02,-0.08,-0.03],feet:{R:[-0.25,0.08,0]},
bat:bat([0.09,0.84,0.18],[-0.05,-0.97,0.25],[0.9,0.06,0.43]),pole:{L:[0.84,-0.26,-0.48],R:[-0.87,-0.49,0.1]}}
]},


leave_down:{dur:1.35,base:BACKLIFT,keys:[
{t:0,p:{hips:[18.3,20,-9],spine:[5.8,0.8,-7.2],chest:[3.6,2.8,-4.6],neck:[-10,31.5,0],head:[-6.7,25,0]},
root:[0.21,-0.168,-0.006],feet:{L:[0.4,0.11,50],R:[-0.281,0.083,12,16]},knee:{L:8,R:0},bat:DOWN_BAT,pole:{L:[0.7,0,0.2],R:[-0.4,-0.55,-0.5]}},
{t:0.17,ease:'thru',p:{hips:[16.5,7,-3],spine:[5.3,0.3,-3.8],chest:[2.5,-5,-1.5],neck:[-14.5,34.5,0],head:[-8,46,0]},
root:[0.12,-0.12,-0.015],feet:{L:[0.42,0.14,20,0,0.04]},bat:bat([0.12,0.93,0.275],[-0.87,0.46,0.15],[-0.212,-0.641,0.738]),pole:{L:[0.74,-0.5,0.33],R:[-0.25,-0.42,-0.87]}},
{t:0.3,ease:'thru',p:BACKLIFT,root:[0.06,-0.08,-0.01],feet:{L:[0.3,0.14,16,0,0],R:[-0.25,0.08,0,8]},bat:BAT_BACKLIFT,pole:POLE_READY},
{t:0.4,ease:'thru',bat:bat([-0.24,1.3,0.02],[-0.4,0.8,0.45],[0.62,-0.13,0.77]),pole:{L:[0.5,-0.7,0.5],R:[0.24,-0.89,0.39]}},
{t:0.56,ease:'thru',p:{hips:[12,0,0],spine:[4,0,0],chest:[2,-4,0],neck:[-6,34,0],head:[-8,50,0]},
root:[0.04,-0.07,0.0],bat:bat([0,1.76,0.1],[-0.3,0.92,0.25],[-0.72,-0.39,0.58]),pole:{L:[0.8,0.38,-0.47],R:[-0.85,0.22,-0.48]}},
{t:0.8,ease:'sine',root:[0.04,-0.07,0.0],bat:bat([-0.01,1.74,0.1],[0.15,0.85,0.5],[-0.31,-0.44,0.84]),pole:{L:[0.31,0.93,-0.2],R:[0.42,0.89,0.15]}},
{t:1.02,ease:'io',bat:bat([0.2,1.42,0.36],[0.3,0.73,0.61],[0.94,-0.35,-0.05]),pole:{L:[0.87,0.41,-0.27],R:[-0.9,0.2,0.4]}},
{t:1.35,ease:'io',p:{hips:[16,2,0],spine:[4,0,0],chest:[2,2,0],neck:[-8,32,0],head:[-10,46,0]},
root:[0.02,-0.08,-0.03],feet:{R:[-0.25,0.08,0]},
bat:bat([0.09,0.84,0.18],[-0.05,-0.97,0.25],[0.9,0.06,0.43]),pole:{L:[0.84,-0.26,-0.48],R:[-0.87,-0.49,0.1]}}
]},

leave_down_back:{dur:1.35,base:BACKLIFT,keys:[
{t:0,p:{hips:[15,4,-2],spine:[5,0,-3],chest:[2,-5,-1],neck:[-15,35,0],head:[-8,49,0]},
root:[-0.03,-0.07,-0.03],feet:FEET_TRIG,bat:bat([-0.07,0.99,0.225],[-0.91,0.36,0.2],[-0.226,-0.842,0.489]),pole:{L:[0.74,-0.55,0.32],R:[-0.28,-0.43,-0.86]}},
{t:0.14,ease:'thru',p:BACKLIFT,root:[0.06,-0.08,-0.01],feet:{L:[0.3,0.14,16,0,0],R:[-0.25,0.08,0,8]},bat:BAT_BACKLIFT,pole:POLE_READY},
{t:0.26,ease:'thru',bat:bat([-0.24,1.3,0.02],[-0.4,0.8,0.45],[0.62,-0.13,0.77]),pole:{L:[0.5,-0.7,0.5],R:[0.24,-0.89,0.39]}},
{t:0.44,ease:'thru',p:{hips:[12,0,0],spine:[4,0,0],chest:[2,-4,0],neck:[-6,34,0],head:[-8,50,0]},
root:[0.04,-0.07,0.0],bat:bat([0,1.76,0.1],[-0.3,0.92,0.25],[-0.72,-0.39,0.58]),pole:{L:[0.8,0.38,-0.47],R:[-0.85,0.22,-0.48]}},
{t:0.8,ease:'sine',root:[0.04,-0.07,0.0],bat:bat([-0.01,1.74,0.1],[0.15,0.85,0.5],[-0.31,-0.44,0.84]),pole:{L:[0.31,0.93,-0.2],R:[0.42,0.89,0.15]}},
{t:1.02,ease:'io',bat:bat([0.2,1.42,0.36],[0.3,0.73,0.61],[0.94,-0.35,-0.05]),pole:{L:[0.87,0.41,-0.27],R:[-0.9,0.2,0.4]}},
{t:1.35,ease:'io',p:{hips:[16,2,0],spine:[4,0,0],chest:[2,2,0],neck:[-8,32,0],head:[-10,46,0]},
root:[0.02,-0.08,-0.03],feet:{R:[-0.25,0.08,0]},
bat:bat([0.09,0.84,0.18],[-0.05,-0.97,0.25],[0.9,0.06,0.43]),pole:{L:[0.84,-0.26,-0.48],R:[-0.87,-0.49,0.1]}}
]},

duck:{dur:1.35,base:BACKLIFT,keys:[
{t:0,p:BACKLIFT,root:ROOT_READY,feet:FEET_TRIG,bat:BAT_BACKLIFT,pole:POLE_READY},


{t:0.16,ease:'o',p:{hips:[30,6,0],spine:[16,0,0],chest:[10,0,0],neck:[-16,34,0],head:[-24,44,0]},
root:[-0.04,-0.42,-0.08],feet:{L:[0.2,0.06,16,12],R:[-0.25,0.08,0,12]},
bat:bat([-0.02,0.6,0.26],[-0.8,-0.22,0.55],[0.51,0.24,0.83]),pole:{L:[0.86,-0.28,0.42],R:[-0.4,0.1,-0.9]}},
{t:0.75,ease:'sine',root:[-0.04,-0.43,-0.08],bat:bat([-0.02,0.6,0.26],[-0.8,-0.22,0.55],[0.51,0.24,0.83]),pole:{L:[0.86,-0.29,0.42],R:[-0.4,0.1,-0.9]}},
{t:1.35,ease:'io',p:{hips:[16,4,0],spine:[4,0,0],chest:[2,2,0],neck:[-8,32,0],head:[-10,46,0]},
root:[0,-0.08,-0.04],feet:{L:[0.2,0.06,16],R:[-0.25,0.08,0]},
bat:bat([0.01,0.83,0.18],[-0.05,-0.97,0.25],[0.9,0.06,0.43]),pole:{L:[0.78,-0.4,-0.48],R:[-0.92,-0.38,0.1]}}
]},


sway:{dur:1.3,base:BACKLIFT,keys:[
{t:0,p:BACKLIFT,root:ROOT_READY,feet:FEET_TRIG,bat:BAT_BACKLIFT,pole:POLE_READY},
{t:0.14,ease:'o',p:{hips:[2,-6,7],spine:[-13,0,12],chest:[-15,8,9],neck:[6,30,0],head:[12,40,0]},
root:[-0.12,-0.1,-0.13],feet:{L:[0.17,0.05,12,16],R:[-0.25,0.08,0]},
bat:bat([-0.2,0.9,0.1],[-0.4,-0.92,0.03],[0.8,-0.36,-0.48]),pole:{L:[1,-0.08,-0.01],R:[-0.41,0.75,0.53]}},
{t:0.7,ease:'sine',root:[-0.125,-0.105,-0.13],bat:bat([-0.2,0.9,0.1],[-0.45,-0.85,0.28],[0.87,-0.34,0.36]),pole:{L:[1,-0.08,-0.01],R:[-0.51,0.54,0.67]}},
{t:1.3,ease:'io',p:{hips:[16,4,0],spine:[4,0,0],chest:[2,2,0],neck:[-8,32,0],head:[-10,46,0]},
root:[-0.02,-0.08,-0.04],feet:{L:[0.17,0.05,12],R:[-0.25,0.08,0]},
bat:bat([0.02,0.83,0.18],[-0.05,-0.97,0.25],[0.94,0.04,0.35]),pole:{L:[0.8,-0.36,-0.48],R:[-0.87,-0.42,0.28]}}
]},

miss:shotClip({keys:[
{t:0.035,ease:'i',p:{hips:[18,6,-4],spine:[6,0,-4],chest:[4,-6,-2],neck:[-10,34,0],head:[-12,46,0]},
root:[0.13,-0.14,0.0],feet:{L:[0.46,0.18,28,0,0.05],R:[-0.25,0.08,0,12]},
bat:bat([0.04,0.78,0.29],[-0.55,-0.25,0.8],[0.69,0.41,0.6]),pole:{L:[0.77,-0.53,0.37],R:[-0.63,-0.11,-0.77]}},
{t:0.075,ease:'lin',p:{hips:[20,12,-10],spine:[6,0,-8],chest:[4,2,-6],neck:[-8,30,0],head:[-6,40,0]},
root:[0.26,-0.2,0.03],feet:{L:[0.64,0.22,30],R:[-0.25,0.08,0,24]},
bat:batSpot([0.5,0.3,0.3],[0.1,-1,-0.2],[0.99,0.1,-0.02]),pole:{L:[0.72,0.6,0.35],R:[-0.99,-0.14,-0.01]}},
{t:0.16,ease:'o',p:{hips:[18,24,-8],spine:[6,0,-6],chest:[4,22,-4],neck:[-8,18,0],head:[-6,24,0]},
root:[0.28,-0.19,0.03],feet:{R:[-0.25,0.08,0,34]},
bat:bat([0.52,0.94,0.06],[0.48,0.01,-0.88],[0.37,0.91,0.21]),pole:{L:[0.22,0.3,0.93],R:[0.68,0.1,0.73]}},
{t:0.36,ease:'o',p:{hips:[18,18,-8],spine:[6,0,-6],chest:[4,14,-4],neck:[-6,-24,0],head:[-6,-40,0]},
root:[0.27,-0.18,0.03],
bat:bat([0.54,1,0.16],[0.06,-0.33,-0.94],[0.98,0.21,-0.01]),pole:{L:[0.45,0.83,0.32],R:[-0.36,-0.7,0.61]}},
{t:1.05,ease:'sine',root:[0.26,-0.17,0.03],bat:bat([0.53,1.01,0.16],[0.14,-0.27,-0.95],[0.95,0.32,0.05]),pole:{L:[0.45,0.83,0.32],R:[-0.35,-0.7,0.62]}},

{t:1.3,ease:'io',bat:bat([0.52,0.97,0.2],[0.75,-0.6,0.27],[0.62,0.78,0.03]),pole:{L:[0.75,0.3,0.6],R:[-0.6,-0.75,0.3]}},
{t:1.55,ease:'io',p:{hips:[16,10,-4],spine:[4,0,-2],chest:[0,6,0],neck:[-6,20,0],head:[-8,20,0]},
root:[0.22,-0.12,0.02],feet:{R:[-0.25,0.08,0,14]},
bat:bat([0.43,0.87,0.22],[0.03,-0.98,0.21],[0.94,0.1,0.34]),pole:{L:[0.95,-0.09,-0.29],R:[-0.73,-0.67,0.11]}}
]}),









sweep:shotClip({contact:0.085,inFrames:5,keys:[
{t:0.04,ease:'i',p:{hips:[26,10,-8],spine:[8,0,-5],chest:[6,0,-4],neck:[-12,32,0],head:[-6,42,0]},
root:[-0.02,-0.25,-0.08],feet:{L:[0.34,0.0,40,0,0.07],R:[-0.36,0.03,50,40]},
bat:bat([0.02,0.8,0.2],[-0.25,0.2,0.95],[0.9,0.3,0.1]),pole:{L:[0.7,-0.6,0.3],R:[-0.4,-0.7,-0.5]}},
{t:0.085,ease:'lin',p:{hips:[34,20,-12],spine:[12,0,-8],chest:[8,8,-6],neck:[-12,26,0],head:[-2,34,0]},
root:[-0.06,-0.44,-0.12],feet:{L:[0.46,-0.04,62],R:[-0.5,0.0,90,75]},
bat:batSpot([0.5,0.32,0.38],[0.85,-0.3,0.43],[0.45,0.1,-0.88]),pole:{L:[0.8,0.2,-0.5],R:[-0.3,-0.8,0.5]}},
{t:0.14,ease:'lin',p:{hips:[32,28,-10],spine:[12,0,-6],chest:[8,18,-4],neck:[-12,18,0],head:[-2,24,0]},
root:[-0.05,-0.45,-0.12],
bat:bat([0.3,0.6,-0.02],[0.85,0.45,-0.28],[0.2,-0.6,-0.78]),pole:{L:[0.5,0.5,-0.7],R:[-0.2,-0.9,0.3]}},
{t:0.22,ease:'lin',p:{hips:[28,34,-8],spine:[10,0,-4],chest:[6,26,-2],neck:[-10,20,0],head:[-6,26,0]},
bat:bat([0.32,0.95,-0.12],[0.1,0.75,-0.66],[-0.4,0.55,0.73]),pole:{L:[0.3,0.4,-0.9],R:[0.2,-0.9,0.3]}},
{t:0.32,ease:'o',p:{hips:[26,38,-6],spine:[10,0,-4],chest:[4,30,-2],neck:[-10,30,0],head:[-6,40,0]},
root:[-0.05,-0.44,-0.12],
bat:bat([0.26,1.06,-0.16],[-0.6,0.5,-0.62],[-0.55,0.15,0.82]),pole:{L:[0.6,0.2,-0.8],R:[0.5,-0.8,0.2]}},
{t:1.05,ease:'sine',root:[-0.05,-0.43,-0.12],bat:bat([0.26,1.05,-0.16],[-0.62,0.46,-0.63],[-0.55,0.15,0.82])},
{t:1.3,ease:'io',p:{hips:[22,24,-4],spine:[8,0,-2],chest:[2,16,-2],neck:[-8,22,0],head:[-8,28,0]},
root:[0.0,-0.26,-0.06],feet:{R:[-0.5,0.0,90,40]},
bat:bat([0.36,1.0,0.18],[0.2,0.8,0.56],[0.9,-0.3,-0.2]),pole:{L:[0.9,-0.3,-0.2],R:[-0.5,-0.6,0.6]}},
{t:1.55,ease:'io',p:{hips:[14,18,-4],spine:[4,0,-2],chest:[0,12,0],neck:[-6,26,0],head:[-8,32,0]},
root:[0.0,-0.12,-0.02],feet:{R:[-0.5,0.0,90,10]},
bat:bat([0.38,0.87,0.2],[0.1,-0.98,0.17],[0.95,0.15,0.27]),pole:{L:[0.98,-0.1,-0.15],R:[-0.75,-0.6,0.2]}}
]}),




reverse_sweep:shotClip({contact:0.085,keys:[
{t:0.04,ease:'i',p:{hips:[26,2,-8],spine:[8,0,-5],chest:[6,-6,-4],neck:[-12,36,0],head:[-6,44,0]},
root:[-0.02,-0.25,-0.04],feet:{L:[0.34,0.02,40,0,0.07],R:[-0.36,0.03,50,40]},
bat:bat([0.18,0.86,0.3],[0.35,0.45,-0.82],[0.3,0.7,0.6]),pole:{L:[0.4,-0.9,0.1],R:[-0.6,-0.6,-0.5]}},
{t:0.085,ease:'lin',p:{hips:[38,0,-12],spine:[12,0,-8],chest:[10,-14,-6],neck:[-12,40,0],head:[-2,44,0]},
root:[-0.04,-0.44,0.02],feet:{L:[0.46,-0.04,62],R:[-0.5,0.0,90,75]},
bat:batSpot([0.5,0.34,0.42],[0.75,-0.45,-0.48],[0.55,0.15,0.82]),pole:{L:[0.3,-0.6,0.75],R:[-0.4,-0.8,-0.4]}},
{t:0.15,ease:'o',p:{hips:[36,-2,-10],spine:[12,0,-6],chest:[8,-12,-4],neck:[-12,30,0],head:[-2,32,0]},
root:[-0.04,-0.45,-0.03],
bat:bat([0.2,0.68,0.6],[0.8,0.2,0.55],[-0.45,0.4,0.8]),pole:{L:[0.2,-0.7,0.7],R:[-0.6,-0.7,0.3]}},
{t:0.3,ease:'o',p:{hips:[34,-6,-8],spine:[12,0,-4],chest:[8,-16,-4],neck:[-12,14,0],head:[-4,12,0]},
root:[-0.04,-0.44,-0.03],
bat:bat([0.2,0.62,0.72],[-0.6,0.35,0.72],[0.75,0.3,0.5]),pole:{L:[0.2,-0.6,0.8],R:[-0.7,-0.6,0.3]}},
{t:1.05,ease:'sine',root:[-0.04,-0.43,-0.03],bat:bat([0.2,0.61,0.72],[-0.62,0.32,0.72],[0.75,0.3,0.5])},
{t:1.3,ease:'io',p:{hips:[22,8,-4],spine:[8,0,-2],chest:[2,4,-2],neck:[-8,30,0],head:[-8,36,0]},
root:[0.0,-0.26,-0.04],feet:{R:[-0.5,0.0,90,40]},
bat:bat([0.3,0.95,0.42],[0.2,0.8,0.56],[0.9,-0.3,-0.2]),pole:{L:[0.9,-0.3,-0.2],R:[-0.5,-0.6,0.6]}},
{t:1.55,ease:'io',p:{hips:[14,10,-4],spine:[4,0,-2],chest:[0,6,0],neck:[-6,30,0],head:[-8,38,0]},
root:[0.0,-0.12,-0.02],feet:{R:[-0.5,0.0,90,10]},
bat:bat([0.38,0.87,0.24],[0.1,-0.98,0.17],[0.95,0.15,0.27]),pole:{L:[0.98,-0.1,-0.15],R:[-0.75,-0.6,0.2]}}
]}),







scoop:shotClip({contact:0.08,inFrames:5,keys:[
{t:0.04,ease:'i',p:{hips:[24,24,-6],spine:[8,0,-4],chest:[6,6,-2],neck:[-12,26,0],head:[-6,34,0]},
root:[-0.02,-0.26,0.0],feet:{L:[0.22,-0.08,50,0,0.06],R:[-0.27,0.13,30,40]},
bat:bat([0.0,0.72,0.36],[0.4,-0.6,0.7],[0.6,0.75,0.2]),pole:{L:[0.6,-0.7,0.3],R:[-0.3,-0.8,0.5]}},
{t:0.08,ease:'lin',p:{hips:[26,38,-6],spine:[8,0,-4],chest:[6,12,-2],neck:[-12,18,0],head:[-2,22,0]},
root:[-0.05,-0.44,-0.1],feet:{L:[0.22,-0.14,75],R:[-0.4,0.12,60,75]},
bat:batSpot([0.5,0.22,0.44],[0.55,-0.55,0.63],[0.35,0.85,0.15]),pole:{L:[0.5,-0.7,0.5],R:[-0.3,-0.8,0.5]}},
{t:0.15,ease:'lin',p:{hips:[18,38,-4],spine:[2,0,-2],chest:[0,12,0],neck:[-16,18,0],head:[-20,20,0]},
root:[-0.05,-0.46,-0.16],
bat:bat([0.2,0.8,0.32],[0.5,0.85,0.12],[-0.85,0.5,0.0]),pole:{L:[0.5,-0.6,0.6],R:[-0.4,-0.7,0.6]}},
{t:0.3,ease:'o',p:{hips:[16,38,-2],spine:[0,0,0],chest:[-4,12,0],neck:[-18,22,0],head:[-30,24,0]},
root:[-0.04,-0.45,-0.16],
bat:bat([0.22,1.04,0.3],[-0.25,0.92,-0.2],[-0.95,-0.25,0.1]),pole:{L:[0.4,-0.5,0.75],R:[-0.3,-0.6,0.75]}},
{t:1.05,ease:'sine',root:[-0.04,-0.44,-0.15],bat:bat([0.22,1.03,0.3],[-0.27,0.91,-0.2],[-0.95,-0.27,0.1])},
{t:1.3,ease:'io',p:{hips:[20,24,-4],spine:[6,0,-2],chest:[2,10,-2],neck:[-8,26,0],head:[-8,32,0]},
root:[0.0,-0.26,-0.06],feet:{R:[-0.4,0.12,60,40]},
bat:bat([0.32,0.98,0.36],[0.2,0.8,0.56],[0.9,-0.3,-0.2]),pole:{L:[0.9,-0.3,-0.2],R:[-0.5,-0.6,0.6]}},
{t:1.55,ease:'io',p:{hips:[14,16,-4],spine:[4,0,-2],chest:[0,10,0],neck:[-6,28,0],head:[-8,34,0]},
root:[0.0,-0.12,0.02],feet:{R:[-0.4,0.12,60,10]},
bat:bat([0.38,0.87,0.26],[0.1,-0.98,0.17],[0.95,0.15,0.27]),pole:{L:[0.98,-0.1,-0.15],R:[-0.75,-0.6,0.2]}}
]}),







ramp:shotClip({contact:0.07,inFrames:5,keys:[
{t:0.035,ease:'i',p:{hips:[12,10,0],spine:[2,0,3],chest:[0,-2,0],neck:[-12,38,0],head:[-10,48,0]},
root:[-0.04,-0.08,0.06],feet:{L:[0.2,0.06,16],R:[-0.28,0.16,6,0,0.05]},
bat:bat([0.1,0.92,0.32],[-0.25,-0.3,0.92],[0.4,0.85,0.3]),pole:{L:[0.3,-0.8,-0.5],R:[-0.2,-0.6,-0.8]}},
{t:0.07,ease:'lin',p:{hips:[10,36,2],spine:[0,0,4],chest:[-2,20,2],neck:[-14,20,0],head:[-14,24,0]},
root:[0.03,-0.05,0.08],feet:{L:[0.18,0.06,18,14],R:[-0.3,0.2,10,20]},
bat:batSpot([0.5,1.05,0.62],[0.35,0.15,0.92],[0.55,0.8,-0.2]),pole:{L:[0.4,-0.8,-0.4],R:[-0.3,-0.8,0.5]}},
{t:0.14,ease:'lin',p:{hips:[8,40,2],spine:[-2,0,4],chest:[-4,18,2],neck:[-16,22,0],head:[-18,24,0]},
root:[0.0,-0.04,0.08],feet:{L:[0.18,0.06,18,18]},
bat:bat([0.36,1.36,0.34],[-0.1,0.55,0.83],[0.6,0.65,-0.4]),pole:{L:[0.5,-0.7,-0.4],R:[-0.2,-0.9,0.4]}},
{t:0.28,ease:'o',p:{hips:[8,42,2],spine:[-4,0,4],chest:[-6,20,2],neck:[-16,4,0],head:[-22,0,0]},
root:[-0.01,-0.04,0.08],
bat:bat([0.26,1.62,0.42],[-0.45,0.75,0.48],[0.8,0.55,0.15]),pole:{L:[0.6,-0.6,-0.4],R:[-0.1,-0.9,0.4]}},
{t:1.05,ease:'sine',root:[-0.01,-0.045,0.08],bat:bat([0.26,1.6,0.42],[-0.47,0.73,0.49],[0.8,0.55,0.15])},
{t:1.3,ease:'io',bat:bat([0.3,1.2,0.36],[0.1,-0.6,0.79],[0.8,0.5,-0.2]),pole:{L:[0.8,-0.5,0.3],R:[-0.4,-0.8,0.4]}},
{t:1.55,ease:'io',p:{hips:[16,8,-2],spine:[4,0,-2],chest:[2,6,0],neck:[-6,32,0],head:[-8,40,0]},
root:[-0.02,-0.1,0.08],feet:{L:[0.18,0.06,18],R:[-0.3,0.2,10]},
bat:bat([0.17,0.84,0.38],[-0.05,-0.97,0.25],[0.9,0.06,0.43]),pole:{L:[-0.73,0.56,0.4],R:[-0.42,-0.14,0.9]}}
]}),










glance:shotClip({contact:0.075,keys:[
{t:0.035,ease:'i',p:{hips:[18,8,-4],spine:[6,0,-4],chest:[4,-2,-2],neck:[-10,34,0],head:[-12,46,0]},
root:[0.12,-0.13,-0.01],feet:{L:[0.34,-0.02,28,0,0.05],R:[-0.25,0.08,0,10]},
bat:bat([0.03,0.8,0.26],[-0.43,-0.44,0.79],[0.78,0.26,0.57]),pole:{L:[0.75,-0.55,0.37],R:[-0.95,-0.01,-0.3]}},
{t:0.075,ease:'lin',p:{hips:[22,14,-8],spine:[7,0,-6],chest:[5,6,-4],neck:[-10,28,0],head:[-8,36,0]},
root:[0.22,-0.17,-0.01],feet:{L:[0.45,-0.02,32],R:[-0.25,0.08,0,22]},
bat:batSpot([0.5,0.42,0.24],[0.12,-0.99,0.0],[0.34,0.05,-0.94]),pole:{L:[0.9,0.1,-0.4],R:[-0.6,-0.5,-0.6]}},
{t:0.105,ease:'sine',bat:bat([0.54,0.88,0.1],[0.42,-0.75,-0.45],[0.3,0.4,-0.85])},
{t:0.14,ease:'sine',p:{hips:[22,20,-8],spine:[7,0,-6],chest:[5,14,-4],neck:[-12,30,0],head:[-10,38,0]},
root:[0.22,-0.17,-0.02],
bat:bat([0.5,0.93,0.03],[0.12,-0.5,-0.86],[0.2,-0.85,0.5]),pole:{L:[0.9,0.2,-0.4],R:[-0.5,-0.7,-0.4]}},
{t:0.24,ease:'o',p:{hips:[22,24,-6],spine:[7,0,-5],chest:[5,20,-3],neck:[-14,40,0],head:[-14,48,0]},
root:[0.22,-0.17,-0.02],feet:{R:[-0.25,0.08,0,30]},
bat:bat([0.41,0.95,0.06],[-0.2,-0.3,-0.93],[0.3,-0.9,-0.1]),pole:{L:[0.9,0.3,-0.3],R:[-0.4,-0.8,0.3]}},
{t:1.05,ease:'sine',root:[0.21,-0.16,-0.02],bat:bat([0.41,0.94,0.06],[-0.2,-0.32,-0.93],[0.3,-0.9,-0.1])},
{t:1.13,ease:'thru',bat:bat([0.52,0.95,0.02],[0.4,-0.5,-0.75],[0.2,-0.75,0.6])},
{t:1.22,ease:'thru',bat:bat([0.54,0.98,0.14],[0.35,-0.9,0.1],[0.9,0.3,-0.3])},
{t:1.3,ease:'io',p:{hips:[16,16,-5],spine:[5,0,-3],chest:[2,10,-1],neck:[-8,28,0],head:[-8,34,0]},
bat:bat([0.5,1.0,0.2],[0.06,-0.96,0.28],[1,0.04,-0.08]),pole:{L:[0.8,0.4,-0.45],R:[-0.4,-0.7,0.6]}},
{t:1.55,ease:'io',p:{hips:[14,12,-4],spine:[4,0,-2],chest:[0,8,0],neck:[-6,28,0],head:[-8,34,0]},
root:[0.2,-0.12,0.0],feet:{R:[-0.25,0.08,0,14]},
bat:bat([0.43,0.87,0.24],[0.11,-0.98,0.19],[0.93,0.17,0.33]),pole:{L:[0.99,-0.04,-0.16],R:[-0.77,-0.63,0.11]}}
]}),



dab:shotClip({contact:0.07,keys:[
{t:0.035,ease:'i',p:{hips:[20,2,-4],spine:[6,0,-4],chest:[4,-8,-2],neck:[-10,36,0],head:[-12,46,0]},
root:[0.11,-0.13,0.05],feet:{L:[0.38,0.22,22,0,0.05],R:[-0.25,0.08,0,10]},
bat:bat([0.02,0.95,0.32],[-0.6,-0.2,0.77],[0.6,0.3,0.74]),pole:{L:[0.85,-0.5,0.19],R:[-0.34,-0.12,-0.93]}},
{t:0.07,ease:'lin',p:{hips:[27,2,-8],spine:[9,0,-7],chest:[5,-6,-5],neck:[-12,34,0],head:[-6,40,0]},
root:[0.22,-0.19,0.12],feet:{L:[0.52,0.3,24],R:[-0.25,0.08,0,22]},
bat:batSpot([0.5,0.5,0.68],[-0.3,-0.92,0.16],[0.46,0.0,0.89]),pole:{L:[0.89,0.45,0.11],R:[-0.6,-0.35,0.72]}},
{t:0.15,ease:'o',root:[0.21,-0.19,0.12],
bat:bat([0.58,0.92,0.58],[-0.45,-0.86,0.2],[0.4,-0.05,0.91]),pole:{L:[0.9,0.4,-0.1],R:[-0.6,-0.35,0.72]}},
{t:0.5,ease:'o',p:{hips:[26,0,-8],spine:[9,0,-7],chest:[5,-12,-5],neck:[-12,10,0],head:[-8,6,0]},
root:[0.21,-0.185,0.12],bat:bat([0.57,0.93,0.58],[-0.47,-0.85,0.2],[0.4,-0.05,0.91])},
{t:0.95,ease:'sine',root:[0.2,-0.18,0.12]},
{t:1.25,ease:'io',p:{hips:[20,4,-6],spine:[6,0,-4],chest:[3,0,-2],neck:[-10,30,0],head:[-8,40,0]},
root:[0.22,-0.15,0.08],bat:bat([0.5,0.8,0.36],[-0.12,-0.97,0.2],[0.93,-0.1,0.35]),pole:{L:[0.95,0.1,-0.2],R:[-0.6,-0.5,0.6]}},
{t:1.55,ease:'io',p:{hips:[16,6,-4],spine:[4,0,-2],chest:[2,2,0],neck:[-8,32,0],head:[-10,44,0]},
root:[0.2,-0.12,0.05],feet:{R:[-0.25,0.08,0,8]},
bat:bat([0.43,0.87,0.3],[0.03,-0.96,0.29],[0.94,0.13,0.33]),pole:{L:[0.95,-0.09,-0.31],R:[-0.74,-0.66,0.11]}}
]}),



upper_cut:shotClip({contact:0.07,keys:[
{t:0.035,ease:'i',p:{hips:[14,-4,0],spine:[3,0,2],chest:[0,-10,0],neck:[-14,40,0],head:[-14,48,0]},
root:[-0.03,-0.05,0.08],feet:{L:[0.18,0.08,16],R:[-0.3,0.2,-6,0,0.05]},
bat:bat([-0.12,1.3,0.3],[-0.5,0.65,0.58],[0.7,0.2,0.68]),pole:{L:[0.6,-0.65,0.1],R:[-0.3,-0.5,-0.8]}},
{t:0.07,ease:'lin',p:{hips:[10,10,0],spine:[0,0,4],chest:[-4,4,0],neck:[-16,34,0],head:[-16,40,0]},
root:[0.0,-0.02,0.12],feet:{L:[0.18,0.1,18,14],R:[-0.3,0.22,-8,18]},
bat:batSpot([0.5,1.45,0.74],[0.6,-0.1,0.79],[-0.1,0.95,0.2]),pole:{L:[0.4,-0.8,-0.4],R:[-0.3,-0.8,0.5]}},
{t:0.14,ease:'o',p:{hips:[8,14,2],spine:[-2,0,4],chest:[-6,8,2],neck:[-18,24,0],head:[-20,26,0]},
root:[0.0,-0.02,0.12],feet:{L:[0.18,0.1,18,18]},
bat:bat([0.28,1.6,0.42],[-0.1,0.62,0.78],[0.3,0.7,-0.6]),pole:{L:[0.5,-0.7,-0.4],R:[-0.2,-0.9,0.4]}},
{t:0.28,ease:'o',p:{hips:[8,16,2],spine:[-4,0,4],chest:[-6,8,2],neck:[-18,6,0],head:[-24,0,0]},
root:[-0.01,-0.03,0.12],
bat:bat([0.22,1.72,0.36],[-0.6,0.7,0.35],[0.7,0.6,0.2]),pole:{L:[0.6,-0.6,-0.4],R:[-0.1,-0.9,0.4]}},
{t:1.05,ease:'sine',root:[-0.01,-0.035,0.12],bat:bat([0.22,1.71,0.36],[-0.62,0.68,0.36],[0.7,0.6,0.2])},
{t:1.3,ease:'io',bat:bat([0.3,1.2,0.36],[0.1,-0.6,0.79],[0.8,0.5,-0.2]),pole:{L:[-0.71,-0.71,0],R:[-0.4,-0.8,0.4]}},
{t:1.55,ease:'io',p:{hips:[16,8,-2],spine:[4,0,-2],chest:[2,6,0],neck:[-6,32,0],head:[-8,40,0]},
root:[-0.02,-0.1,0.08],feet:{L:[0.18,0.1,18],R:[-0.3,0.22,-8]},
bat:bat([0.17,0.84,0.38],[-0.05,-0.97,0.25],[0.9,0.06,0.43]),pole:{L:[-0.73,0.56,0.4],R:[-0.42,-0.14,0.9]}}
]}),


raise_bat:{dur:1.6,keys:[
{t:0,bat:{p:[-0.23,0.86,0.13],d:[0.08,-1,0.3],f:[0.2,0,1],one:true}},
{t:0.15,ease:'i',bat:{p:[-0.5,1.3,0.14],d:[-1,0.12,0.1],f:[0.1,0,1],one:true},pole:{R:[0.1,-1,-0.3]}},
{t:0.35,p:{chest:[-6,0,0],head:[-10,0,0],shoulderL:[0,0,16],elbowL:[-20,0,0]},
bat:{p:[-0.26,1.98,0.12],d:[0.1,1,0.05],f:[0,0,1],one:true},pole:{R:[-1,0,-0.2]},ease:'o'},
{t:0.9,p:{head:[-4,10,0]},bat:{p:[-0.25,1.95,0.14],d:[0.15,1,0.1],f:[0.3,0,1],one:true}},
{t:1.6,bat:{p:[-0.26,1.98,0.12],d:[0.1,1,0.05],f:[0,0,1],one:true}}
]},


bowl:{dur:0.95,rootMotion:true,events:{release:0.42},keys:[

{t:0,root:[0,-0.01,-1.25],feet:{L:[0.08,-1.42,0,30],R:[-0.08,-1.12,0,20,0.24]},
p:{hips:[4,-10,0],spine:[6,0,0],chest:[2,-14,0],neck:[-4,14,0],head:[-4,10,0],
shoulderL:[-50,0,12],elbowL:[-80,0,0],shoulderR:[-40,20,-16],elbowR:[-122,0,0]}},


{t:0.14,ease:'o',root:[0,0.22,-0.84],feet:{L:[0.1,-0.64,-20,10,0.44],R:[-0.08,-1.08,-50,45,0.3]},
p:{hips:[-2,-62,0],spine:[-2,0,0],chest:[-6,-24,0],neck:[-2,42,0],head:[-6,44,0],
shoulderL:[-6,0,150],elbowL:[-14,0,0],shoulderR:[-62,34,-18],elbowR:[-132,0,0]}},


{t:0.27,ease:'i',root:[0,-0.06,-0.36],feet:{L:[0.1,-0.05,-20,0,0.2],R:[-0.08,-0.36,-78]},
p:{hips:[-2,-72,0],spine:[-8,0,4],chest:[-6,-20,0],neck:[-4,44,0],head:[-4,48,0],
shoulderL:[-10,0,142],elbowL:[-8,0,0],shoulderR:[34,0,-46],elbowR:[-16,0,0]}},

{t:0.36,ease:'lin',root:[0,-0.1,-0.14],feet:{L:[0.07,0.24,-14],R:[-0.08,-0.36,-78,16]},
p:{hips:[0,-44,0],spine:[-4,0,2],chest:[-2,-22,0],neck:[-2,32,0],head:[-4,34,0],
shoulderL:[-24,0,88],elbowL:[-40,0,0],shoulderR:[18,0,-124],elbowR:[-4,0,0]}},


{t:0.42,ease:'lin',root:[0,-0.02,0],feet:{L:[0.07,0.24,-14],R:[-0.06,-0.3,-60,55,0.02]},
p:{hips:[0,-12,0],spine:[2,0,0],chest:[3,4,0],neck:[0,6,0],head:[-4,4,0],
shoulderL:[24,0,26],elbowL:[-88,0,0],shoulderR:[-181,0,-2],elbowR:[-2,0,0]}},


{t:0.6,ease:'o',root:[0,-0.14,0.42],feet:{L:[0.07,0.24,-14,34],R:[-0.02,0.6,-10,0,0.26]},
p:{hips:[8,22,0],spine:[22,0,0],chest:[22,24,0],neck:[-12,-12,0],head:[-22,-16,0],
shoulderL:[40,0,18],elbowL:[-64,0,0],shoulderR:[-46,20,22],elbowR:[-24,0,0]}},

{t:0.95,root:[0,-0.02,1.1],feet:null,g:1,p:{hips:[0,8,0],chest:[12,8,0],spine:[10,0,0],neck:[0,0,0],head:[-8,0,0],
hipL:[10,0,3],kneeL:[30,0,0],hipR:[-30,0,-3],kneeR:[24,0,0],
shoulderL:[20,0,12],elbowL:[-70,0,0],shoulderR:[-20,20,-10],elbowR:[-70,0,0]}}
]},
follow_through:{dur:1.2,rootMotion:true,keys:[
{t:0,p:{hips:[0,8,0],chest:[12,8,0],spine:[10,0,0],head:[-8,0,0],hipL:[10,0,3],kneeL:[30,0,0],hipR:[-30,0,-3],kneeR:[24,0,0],
shoulderL:[20,0,12],elbowL:[-70,0,0],shoulderR:[-20,20,-10],elbowR:[-70,0,0]}},
{t:0.35,root:[0,0,0.55],p:{hips:[0,0,0],chest:[6,0,0],spine:[4,0,0],hipL:[-20,0,3],kneeL:[20,0,0],hipR:[10,0,-3],kneeR:[30,0,0],
shoulderL:[-20,0,10],elbowL:[-60,0,0],shoulderR:[20,0,-10],elbowR:[-60,0,0]}},
{t:0.7,root:[0,0,0.85],p:{hipL:[0,0,3],kneeL:[8,0,0],hipR:[-6,0,-3],kneeR:[10,0,0],shoulderL:[4,0,9],elbowL:[-20,0,0],shoulderR:[0,0,-9],elbowR:[-24,0,0],chest:[2,0,0]}},
{t:1.2,root:[0,0,0.95],p:{hipL:[-1,0,3],kneeL:[3,0,0],hipR:[-1,0,-3],kneeR:[3,0,0],head:[0,0,0]}}
]},





bowl_spin:{dur:0.95,rootMotion:true,fade:0.1,events:{release:0.42},keys:[
{t:0,root:[0,-0.01,-0.95],feet:{L:[0.08,-1.08,0,25],R:[-0.08,-0.84,0,15,0.16]},
p:{hips:[3,-6,0],spine:[4,0,0],chest:[2,-10,0],neck:[-2,10,0],head:[-4,8,0],
shoulderL:[-50,-24,8],elbowL:[-100,0,0],shoulderR:[-48,26,-8],elbowR:[-108,0,0]}},
{t:0.16,ease:'o',root:[0,0.1,-0.62],feet:{L:[0.1,-0.5,-25,5,0.26],R:[-0.08,-0.84,-50,40,0.12]},
p:{hips:[-2,-55,0],spine:[-2,0,0],chest:[-4,-22,0],neck:[-2,36,0],head:[-6,40,0],
shoulderL:[-8,0,155],elbowL:[-12,0,0],shoulderR:[-72,38,-20],elbowR:[-138,0,0]}},
{t:0.28,ease:'i',root:[0,-0.03,-0.3],feet:{L:[0.08,-0.1,-20,0,0.12],R:[-0.08,-0.32,-80]},
p:{hips:[-2,-68,0],spine:[-6,0,3],chest:[-4,-20,0],neck:[-4,42,0],head:[-4,46,0],
shoulderL:[-10,0,150],elbowL:[-6,0,0],shoulderR:[10,0,-62],elbowR:[-30,0,0]}},
{t:0.36,ease:'lin',root:[0,-0.06,-0.1],feet:{L:[0.06,0.17,-8],R:[-0.08,-0.32,-80,14]},
p:{hips:[0,-46,0],spine:[-2,0,2],chest:[-2,-24,0],neck:[-2,32,0],head:[-4,34,0],
shoulderL:[-30,0,96],elbowL:[-40,0,0],shoulderR:[6,0,-132],elbowR:[-6,0,0]}},
{t:0.42,ease:'lin',root:[0,-0.01,0],feet:{L:[0.06,0.17,-8],R:[-0.07,-0.28,-66,50,0.02]},
p:{hips:[0,-18,0],spine:[2,0,0],chest:[2,-4,0],neck:[0,10,0],head:[-4,8,0],
shoulderL:[20,0,30],elbowL:[-90,0,0],shoulderR:[-170,0,-6],elbowR:[-4,0,0],handR:[0,-55,-10]}},
{t:0.6,ease:'o',root:[0,-0.08,0.3],feet:{L:[0.06,0.17,-8,26],R:[0.02,0.45,-30,0,0.22]},
p:{hips:[6,40,0],spine:[16,0,0],chest:[14,30,0],neck:[-8,-20,0],head:[-14,-22,0],
shoulderL:[30,0,20],elbowL:[-70,0,0],shoulderR:[-42,30,24],elbowR:[-30,0,0],handR:[0,0,0]}},
{t:0.95,root:[0,-0.01,0.62],feet:null,g:1,p:{hips:[0,20,0],chest:[6,10,0],spine:[6,0,0],neck:[0,0,0],head:[-6,0,0],
hipL:[-10,0,3],kneeL:[16,0,0],hipR:[-24,0,-3],kneeR:[20,0,0],
shoulderL:[10,0,10],elbowL:[-50,0,0],shoulderR:[-10,10,-10],elbowR:[-50,0,0]}}
]},
follow_through_spin:{dur:1.2,rootMotion:true,keys:[
{t:0,p:{hips:[0,20,0],chest:[6,10,0],spine:[6,0,0],head:[-6,0,0],hipL:[-10,0,3],kneeL:[16,0,0],hipR:[-24,0,-3],kneeR:[20,0,0],
shoulderL:[10,0,10],elbowL:[-50,0,0],shoulderR:[-10,10,-10],elbowR:[-50,0,0]}},
{t:0.4,root:[0,0,0.3],p:{hips:[0,6,0],chest:[3,4,0],spine:[3,0,0],hipL:[-14,0,3],kneeL:[14,0,0],hipR:[6,0,-3],kneeR:[18,0,0],
shoulderL:[-8,0,9],elbowL:[-34,0,0],shoulderR:[8,0,-9],elbowR:[-34,0,0]}},
{t:0.8,root:[0,0,0.46],p:{hipL:[0,0,3],kneeL:[6,0,0],hipR:[-4,0,-3],kneeR:[8,0,0],shoulderL:[2,0,8],elbowL:[-20,0,0],shoulderR:[0,0,-8],elbowR:[-22,0,0],chest:[2,0,0]}},
{t:1.2,root:[0,0,0.5],p:{hips:[0,0,0],hipL:[-1,0,3],kneeL:[3,0,0],hipR:[-1,0,-3],kneeR:[3,0,0],head:[0,0,0]}}
]},
appeal:{dur:1.5,keys:[
{t:0},
{t:0.18,ease:'o',p:{chest:[-14,-20,0],spine:[-6,0,0],head:[-18,0,0],neck:[-6,0,0],
shoulderL:[-150,0,26],elbowL:[-24,0,0],shoulderR:[-160,0,-20],elbowR:[-10,0,0],hipL:[-20,0,8],kneeL:[16,0,0]},finger:1},
{t:0.6,p:{shoulderL:[-140,0,30],shoulderR:[-168,0,-16]}},
{t:1.0,p:{shoulderL:[-150,0,26],shoulderR:[-160,0,-20]}},
{t:1.5,p:{shoulderL:[-145,0,28],shoulderR:[-164,0,-18]}}
]},
celebrate:{dur:1.7,keys:[
{t:0},
{t:0.14,ease:'o',p:{hipL:[-40,0,6],kneeL:[70,0,0],hipR:[-40,0,-6],kneeR:[70,0,0],spine:[18,0,0],shoulderL:[30,0,20],shoulderR:[30,0,-20],elbowL:[-60,0,0],elbowR:[-60,0,0]}},
{t:0.34,g:0,root:[0,0.3,0],ease:'o',p:{hipL:[-10,0,8],kneeL:[30,0,0],hipR:[-6,0,-8],kneeR:[40,0,0],spine:[-4,0,0],chest:[-10,0,0],head:[-14,0,0],
shoulderL:[-10,0,170],shoulderR:[-10,0,-170],elbowL:[-10,0,0],elbowR:[-10,0,0]}},
{t:0.56,g:1,root:[0,0,0],ease:'i',p:{hipL:[-30,0,8],kneeL:[50,0,0],hipR:[-30,0,-8],kneeR:[50,0,0],spine:[8,0,0]}},
{t:0.85,ease:'o',p:{hipL:[-4,0,8],kneeL:[10,0,0],hipR:[-4,0,-8],kneeR:[10,0,0],spine:[2,0,0],chest:[0,-10,0],head:[-4,0,0],
shoulderL:[10,0,14],elbowL:[-30,0,0],shoulderR:[-20,30,-60],elbowR:[-120,0,0]}},
{t:1.05,p:{shoulderR:[30,30,-40],elbowR:[-110,0,0],chest:[8,-6,0]}},
{t:1.25,p:{shoulderR:[-20,30,-60],elbowR:[-125,0,0],chest:[0,-10,0]}},
{t:1.7,p:{shoulderR:[0,0,-12],elbowR:[-20,0,0],shoulderL:[0,0,9],elbowL:[-15,0,0],chest:[2,0,0]}}
]},
dejected:{dur:2.4,loop:true,keys:[

{t:0,p:{chest:[8,0,0],neck:[10,0,0],head:[18,0,0],shoulderL:[-150,-30,58],elbowL:[-128,0,0],shoulderR:[-150,30,-58],elbowR:[-128,0,0],handL:[0,0,-30],handR:[0,0,30]},
bat:{p:[-0.23,0.8,0.08],d:[0.04,-1,0.12],f:[0.2,0,1],one:true}},
{t:1.2,p:{head:[22,-6,0],chest:[10,2,0]}}
]},
field_ready:{dur:1.4,loop:true,breathe:true,keys:[
{t:0,p:{hips:[0,0,0],spine:[22,0,0],chest:[10,0,0],neck:[-8,0,0],head:[-16,0,0],
hipL:[-28,0,12],kneeL:[40,0,0],hipR:[-28,0,-12],kneeR:[40,0,0],
shoulderL:[-46,-10,16],elbowL:[-34,0,0],shoulderR:[-46,10,-16],elbowR:[-34,0,0]}},
{t:0.7,p:{hipL:[-32,0,12],kneeL:[46,0,0],hipR:[-32,0,-12],kneeR:[46,0,0],spine:[24,0,0]}}
]},
pickup:{dur:0.8,events:{pickup:0.3},keys:[
{t:0,p:{spine:[16,0,0],hipL:[-24,0,6],kneeL:[30,0,0],hipR:[-10,0,-6],kneeR:[30,0,0]}},
{t:0.3,ease:'o',p:{spine:[48,0,0],chest:[22,-10,0],neck:[-10,0,0],head:[-10,0,0],hipL:[-70,0,8],kneeL:[80,0,0],hipR:[8,0,-10],kneeR:[70,0,0],
shoulderR:[-60,0,-8],elbowR:[-8,0,0],shoulderL:[-20,0,20],elbowL:[-40,0,0]}},
{t:0.55,p:{spine:[24,0,0],chest:[8,-20,0],hipL:[-36,0,8],kneeL:[44,0,0],hipR:[0,0,-8],kneeR:[36,0,0],shoulderR:[-10,0,-30],elbowR:[-90,0,0]}},
{t:0.8,p:{spine:[8,0,0],chest:[4,-30,0],head:[0,26,0],hipL:[-14,0,8],kneeL:[16,0,0],hipR:[0,0,-8],kneeR:[18,0,0],shoulderR:[30,0,-50],elbowR:[-80,0,0],shoulderL:[-70,0,10],elbowL:[-20,0,0]}}
]},
throw:{dur:0.9,events:{release:0.36},keys:[
{t:0,p:{hips:[0,-40,0],chest:[0,-40,0],neck:[0,40,0],head:[0,36,0],hipL:[-24,0,10],kneeL:[14,0,0],hipR:[10,0,-10],kneeR:[22,0,0],
shoulderR:[30,0,-80],elbowR:[-70,0,0],shoulderL:[-90,0,14],elbowL:[-10,0,0]}},
{t:0.26,ease:'i',p:{hips:[0,-10,0],chest:[4,-10,0],neck:[0,16,0],head:[0,10,0],shoulderR:[-110,0,-50],elbowR:[-40,0,0],shoulderL:[-30,0,30],elbowL:[-40,0,0]}},
{t:0.36,ease:'lin',p:{hips:[0,10,0],chest:[14,14,0],spine:[12,0,0],neck:[0,0,0],head:[-6,0,0],shoulderR:[-150,0,-12],elbowR:[-6,0,0],shoulderL:[10,0,26],elbowL:[-60,0,0],
hipL:[-30,0,10],kneeL:[10,0,0],hipR:[20,0,-10],kneeR:[30,0,0]}},

{t:0.62,ease:'o',p:{chest:[30,36,0],spine:[22,0,0],head:[-18,-10,0],shoulderR:[-50,40,8],elbowR:[-24,0,0],hipR:[-10,0,-10],kneeR:[50,0,0]}},
{t:0.9,p:{hips:[0,0,0],chest:[8,10,0],spine:[8,0,0],head:[-4,0,0],shoulderR:[0,0,-10],elbowR:[-24,0,0],shoulderL:[0,0,10],elbowL:[-24,0,0],hipL:[-8,0,6],kneeL:[10,0,0],hipR:[-4,0,-6],kneeR:[14,0,0]}}
]},
catch_high:{dur:1.0,events:{catch:0.34},keys:[
{t:0,p:{spine:[10,0,0],hipL:[-10,0,8],kneeL:[16,0,0],hipR:[-10,0,-8],kneeR:[16,0,0]}},
{t:0.3,ease:'o',p:{spine:[-4,0,0],chest:[-10,0,0],neck:[-14,0,0],head:[-26,0,0],
shoulderL:[-160,-20,14],elbowL:[-26,0,0],shoulderR:[-160,20,-14],elbowR:[-26,0,0],handL:[0,0,10],handR:[0,0,-10],hipL:[-4,0,8],kneeL:[6,0,0],hipR:[-4,0,-8],kneeR:[6,0,0]}},
{t:0.38,p:{shoulderL:[-150,-20,14],shoulderR:[-150,20,-14],elbowL:[-40,0,0],elbowR:[-40,0,0]}},
{t:0.7,p:{spine:[8,0,0],chest:[6,0,0],neck:[0,0,0],head:[12,0,0],shoulderL:[-50,-40,6],elbowL:[-110,0,0],shoulderR:[-50,40,-6],elbowR:[-110,0,0]}},
{t:1.0,p:{head:[6,0,0]}}
]},
catch_low:{dur:1.0,events:{catch:0.3},keys:[
{t:0,p:{spine:[14,0,0],hipL:[-18,0,8],kneeL:[26,0,0],hipR:[-18,0,-8],kneeR:[26,0,0]}},
{t:0.28,ease:'o',p:{spine:[28,0,0],chest:[10,0,0],neck:[-10,0,0],head:[0,0,0],
hipL:[-70,0,14],kneeL:[90,0,0],hipR:[-66,0,-14],kneeR:[90,0,0],
shoulderL:[-70,-22,14],elbowL:[-28,0,0],shoulderR:[-70,22,-14],elbowR:[-28,0,0]}},
{t:0.36,p:{shoulderL:[-62,-22,14],shoulderR:[-62,22,-14],elbowL:[-38,0,0],elbowR:[-38,0,0]}},
{t:0.75,p:{spine:[12,0,0],chest:[6,0,0],head:[8,0,0],hipL:[-20,0,8],kneeL:[26,0,0],hipR:[-20,0,-8],kneeR:[26,0,0],
shoulderL:[-48,-24,12],elbowL:[-82,0,0],shoulderR:[-48,24,-12],elbowR:[-82,0,0]}},
{t:1.0}
]},
dive:{dur:1.4,rootMotion:true,events:{catch:0.34},keys:[
{t:0,g:1,p:{spine:[24,0,0],hipL:[-40,0,8],kneeL:[60,0,0],hipR:[-30,0,-8],kneeR:[60,0,0],shoulderL:[-40,0,14],shoulderR:[-40,0,-14]}},
{t:0.14,g:0,root:[0,0.05,0.45],ease:'io',p:{hips:[45,0,0],spine:[10,0,0],chest:[0,0,0],neck:[-20,0,0],head:[-30,0,0],
hipL:[10,0,6],kneeL:[20,0,0],hipR:[30,0,-6],kneeR:[30,0,0],
shoulderL:[-165,0,10],elbowL:[-6,0,0],shoulderR:[-165,0,-10],elbowR:[-6,0,0]}},
{t:0.34,g:0,root:[0,-0.62,1.35],ease:'i',p:{hips:[84,0,0],spine:[0,0,0],neck:[-26,0,0],head:[-36,0,0],
hipL:[4,0,8],kneeL:[14,0,0],hipR:[8,0,-8],kneeR:[30,0,0]}},
{t:0.8,g:0,root:[0,-0.64,1.42],p:{neck:[-20,0,0],head:[-26,0,0],shoulderL:[-160,0,16],shoulderR:[-160,0,-16]}},
{t:1.4,g:0,root:[0,-0.38,1.36],ease:'io',p:{hips:[40,0,0],spine:[16,0,0],neck:[-10,0,0],head:[-14,0,0],
hipL:[-50,0,8],kneeL:[110,0,0],hipR:[-10,0,-8],kneeR:[110,0,0],
shoulderL:[-50,0,20],elbowL:[-40,0,0],shoulderR:[-60,0,-20],elbowR:[-40,0,0]}}
]},
keeper_crouch:{dur:1.6,loop:true,keys:[
{t:0,p:{hips:[8,0,0],spine:[26,0,0],chest:[10,0,0],neck:[-14,0,0],head:[-22,0,0],
hipL:[-98,0,22],kneeL:[122,0,0],hipR:[-98,0,-22],kneeR:[122,0,0],
shoulderL:[-68,14,-6],elbowL:[-18,0,0],shoulderR:[-68,-14,6],elbowR:[-18,0,0],handL:[0,-30,8],handR:[0,30,-8]}},
{t:0.8,p:{spine:[28,0,0],shoulderL:[-70,14,-6],shoulderR:[-70,-14,6],kneeL:[118,0,0],kneeR:[118,0,0],hipL:[-94,0,22],hipR:[-94,0,-22]}}
]},
keeper_catch:{dur:0.9,events:{catch:0.16},keys:[
{t:0,p:{hips:[8,0,0],spine:[26,0,0],chest:[10,0,0],neck:[-14,0,0],head:[-22,0,0],
hipL:[-98,0,22],kneeL:[122,0,0],hipR:[-98,0,-22],kneeR:[122,0,0],
shoulderL:[-68,14,-6],elbowL:[-18,0,0],shoulderR:[-68,-14,6],elbowR:[-18,0,0],handL:[0,-30,8],handR:[0,30,-8]}},
{t:0.16,ease:'o',p:{hips:[0,0,0],spine:[16,0,0],chest:[4,0,0],neck:[-6,0,0],head:[-8,0,0],
hipL:[-44,0,16],kneeL:[60,0,0],hipR:[-44,0,-16],kneeR:[60,0,0],
shoulderL:[-80,-30,10],elbowL:[-40,0,0],shoulderR:[-80,30,-10],elbowR:[-40,0,0]}},
{t:0.45,p:{shoulderL:[-50,-36,8],elbowL:[-90,0,0],shoulderR:[-50,36,-8],elbowR:[-90,0,0],head:[4,0,0]}},
{t:0.9,p:{spine:[8,0,0],hipL:[-20,0,10],kneeL:[26,0,0],hipR:[-20,0,-10],kneeR:[26,0,0],shoulderL:[-30,-30,8],elbowL:[-80,0,0],shoulderR:[-30,30,-8],elbowR:[-80,0,0],head:[0,0,0]}}
]},





keeper_stump:{dur:1.5,rootMotion:true,fade:0.05,events:{catch:0.18},keys:[
{t:0,p:{hips:[0,0,0],spine:[16,0,0],chest:[4,0,0],neck:[-6,0,0],head:[-8,0,0],
hipL:[-44,0,16],kneeL:[60,0,0],hipR:[-44,0,-16],kneeR:[60,0,0],
shoulderL:[-80,-30,10],elbowL:[-40,0,0],shoulderR:[-80,30,-10],elbowR:[-40,0,0]}},
{t:0.18,ease:'o',root:[0.08,-0.06,0.3],p:{hips:[14,8,0],spine:[30,0,0],chest:[10,6,0],neck:[-14,0,0],head:[-18,4,0],
hipL:[-70,0,16],kneeL:[80,0,0],hipR:[-20,0,-14],kneeR:[50,0,0],
shoulderL:[-58,-16,10],elbowL:[-14,0,0],shoulderR:[-62,16,-6],elbowR:[-12,0,0]}},
{t:0.3,p:{spine:[26,0,0],shoulderL:[-72,-24,24],elbowL:[-30,0,0],shoulderR:[-86,28,-24],elbowR:[-28,0,0]}},
{t:0.62,ease:'io',root:[0.08,0,0.32],finger:1,p:{hips:[0,0,0],spine:[-6,0,0],chest:[-14,-16,0],neck:[-6,0,0],head:[-18,0,0],
hipL:[-16,0,8],kneeL:[14,0,0],hipR:[-8,0,-8],kneeR:[10,0,0],
shoulderL:[-150,0,26],elbowL:[-24,0,0],shoulderR:[-160,0,-20],elbowR:[-10,0,0]}},
{t:1.05,p:{shoulderL:[-140,0,30],shoulderR:[-168,0,-16]}},
{t:1.5,p:{shoulderL:[-150,0,26],shoulderR:[-160,0,-20]}}
]},
stretch_back:{dur:1.6,rootMotion:true,fade:0.1,events:{ground:0.4},keys:[
{t:0,root:[0.2,-0.16,0.04],feet:{L:[0.62,0.25,26],R:[-0.25,0.08,0,30]},
p:{hips:[14,8,-4],spine:[6,0,-4],chest:[0,4,0],neck:[-8,28,0],head:[-10,34,0],shoulderL:[-40,0,20],elbowL:[-40,0,0]},
bat:batOne([0.25,0.1,0.45],[0.1,-0.95,0.25],[0,0,1])},
{t:0.12,ease:'o',root:[0.02,-0.14,0.03],feet:{L:[0.55,0.24,26,20],R:[-0.3,0.06,-10,0,0.08]},
p:{hips:[12,-14,6],spine:[8,0,4],chest:[4,-10,2],neck:[-10,-10,0],head:[-8,-30,0],shoulderL:[-30,0,40],elbowL:[-30,0,0]},
bat:batOne([-0.2,0.25,0.3],[-0.5,-0.85,0.1],[0,0,1])},
{t:0.24,ease:'lin',root:[-0.16,-0.18,0.02],feet:{L:[0.45,0.22,26,35],R:[-0.45,0.06,-20,0,0.07]},
p:{hips:[12,-22,12],spine:[10,0,8],chest:[6,-12,4],neck:[-8,-14,0],head:[-6,-34,0],shoulderL:[-10,0,55],elbowL:[-20,0,0]},
bat:batOne([-0.6,0.1,0.25],[-0.6,-0.8,0],[0,0,1])},
{t:0.4,ease:'i',root:[-0.26,-0.2,0.02],feet:{L:[0.38,0.2,26,40],R:[-0.62,0.05,-25]},
p:{hips:[12,-26,14],spine:[10,0,8],chest:[6,-14,4],neck:[-8,-16,0],head:[-8,-40,0],shoulderL:[-20,0,50],elbowL:[-24,0,0]},
bat:batOne([-1.1,0,0.22],[-0.62,-0.78,0],[0,0,1])},
{t:0.8,root:[-0.27,-0.2,0.02],bat:batOne([-1.12,0,0.22],[-0.62,-0.78,0],[0,0,1])},
{t:1.6,ease:'io',root:[-0.22,-0.12,0.02],feet:{L:[0.38,0.2,26,20]},
p:{hips:[8,-18,8],spine:[6,0,4],chest:[4,-10,2],neck:[-10,-20,0],head:[-12,-50,0],shoulderL:[0,0,20],elbowL:[-30,0,0]},
bat:batOne([-0.95,0,0.25],[-0.5,-0.86,0],[0,0,1])}
]},






charge:{dur:0.67,base:BACKLIFT,fade:0.08,keys:[
{t:0,root:[-0.02,-0.07,-0.03],feet:{L:[0.17,0.05,12,0,0],R:[-0.25,0.08,0,0,0]},p:{hips:[15,-1,0]},bat:BAT_BACKLIFT,pole:POLE_READY},
{t:0.03,ease:'lin',root:[-0.017,-0.07,-0.03],feet:{L:[0.161,0.05,12,0,0],R:[-0.259,0.08,0,0,0]},p:{hips:[15,-1,0]}},
{t:0.06,ease:'lin',root:[-0.014,-0.07,-0.03],feet:{L:[0.183,0.05,15.1,0,0.037],R:[-0.285,0.08,0,0,0]},p:{hips:[15,0,0]}},
{t:0.1,ease:'lin',root:[-0.011,-0.07,-0.03],feet:{L:[0.278,0.05,17,0,0.06],R:[-0.347,0.08,0,0,0]},p:{hips:[15,1.2,0]}},
{t:0.14,ease:'lin',root:[-0.008,-0.082,-0.03],feet:{L:[0.345,0.05,15.1,0,0.037],R:[-0.437,0.08,0,18.3,0]},p:{hips:[15,1.9,0]}},
{t:0.17,ease:'lin',root:[-0.006,-0.093,-0.03],feet:{L:[0.323,0.05,12,0,0],R:[-0.507,0.08,0,32,0]},p:{hips:[15,2,0]}},
{t:0.2,ease:'lin',root:[-0.004,-0.091,-0.03],feet:{L:[0.253,0.05,12,0,0],R:[-0.498,0.08,5,18.3,0.037]},p:{hips:[15,1.8,0]}},
{t:0.24,ease:'lin',root:[-0.002,-0.065,-0.03],feet:{L:[0.159,0.05,12,3.6,0],R:[-0.336,0.08,8,0,0.06]},p:{hips:[15,0.9,0]}},
{t:0.27,ease:'lin',root:[-0.001,-0.067,-0.03],feet:{L:[0.089,0.05,12,14.3,0],R:[-0.203,0.08,6.3,0,0.047]},p:{hips:[15,0,0]}},
{t:0.3,ease:'lin',root:[0,-0.084,-0.03],feet:{L:[0.019,0.05,12,25,0],R:[-0.151,0.08,1.8,0,0.013]},p:{hips:[15,-1,0]}},
{t:0.31,ease:'lin',root:[0,-0.088,-0.03],feet:{L:[0.003,0.05,12.9,22.2,0.013],R:[-0.164,0.08,0,0,0]},p:{hips:[15,-1.3,0]}},
{t:0.34,ease:'lin',root:[0,-0.088,-0.03],feet:{L:[0.032,0.05,15.2,13.9,0.048],R:[-0.234,0.08,0,0,0]},p:{hips:[15,-2.1,0]}},
{t:0.38,ease:'lin',root:[0,-0.07,-0.03],feet:{L:[0.183,0.05,16.9,2.8,0.074],R:[-0.328,0.08,0,4.6,0]},p:{hips:[15,-3.1,0]}},
{t:0.41,ease:'lin',root:[-0.001,-0.065,-0.03],feet:{L:[0.32,0.05,16.7,0,0.07],R:[-0.398,0.08,0,18.3,0]},p:{hips:[15,-3.6,0]}},
{t:0.44,ease:'lin',root:[-0.002,-0.066,-0.03],feet:{L:[0.426,0.05,15.2,0,0.048],R:[-0.468,0.08,0,32,0]},p:{hips:[15,-3.9,0]}},
{t:0.48,ease:'lin',root:[-0.004,-0.088,-0.03],feet:{L:[0.439,0.05,12,0,0],R:[-0.488,0.08,5.1,17.8,0.039]},p:{hips:[15,-3.9,0]}},
{t:0.51,ease:'lin',root:[-0.006,-0.091,-0.03],feet:{L:[0.369,0.05,12,0,0],R:[-0.436,0.08,7.5,7.1,0.056]},p:{hips:[15,-3.6,0]}},
{t:0.55,ease:'lin',root:[-0.009,-0.07,-0.03],feet:{L:[0.282,0.05,12,0,0],R:[-0.333,0.08,7.5,0,0.056]},p:{hips:[15,-2.9,0]}},
{t:0.58,ease:'lin',root:[-0.012,-0.083,-0.03],feet:{L:[0.233,0.05,12,0,0],R:[-0.26,0.08,5.1,0,0.039]},p:{hips:[15,-2.1,0]}},
{t:0.62,ease:'lin',root:[-0.015,-0.094,-0.03],feet:{L:[0.189,0.05,12,0,0],R:[-0.231,0.08,0,0,0]},p:{hips:[15,-1,0]}},
{t:0.67,ease:'lin',root:[-0.02,-0.07,-0.03],feet:{L:[0.17,0.05,12,0,0],R:[-0.25,0.08,0,0,0]},p:{hips:[15,-1,0]}}
]},





bat_dive:{dur:1.4,rootMotion:true,keys:[
{t:0,g:1,p:{spine:[24,0,0],hipL:[-40,0,8],kneeL:[60,0,0],hipR:[-30,0,-8],kneeR:[60,0,0],shoulderL:[-40,0,14],shoulderR:[-40,0,-14]},
bat:{p:[-0.21,0.9,0.2],d:[0.039,-0.543,0.839],f:[1,0,0],one:true}},
{t:0.14,g:0,root:[0,0.05,0.45],ease:'io',p:{hips:[45,0,0],spine:[10,0,0],chest:[0,0,0],neck:[-20,0,0],head:[-30,0,0],
hipL:[10,0,6],kneeL:[20,0,0],hipR:[30,0,-6],kneeR:[30,0,0],
shoulderL:[-150,0,10],elbowL:[-10,0,0],shoulderR:[-150,0,-10],elbowR:[-10,0,0]},
bat:bat([0.02,1.0,1.3],[0,-0.45,0.89],[1,0,0])},
{t:0.34,g:0,root:[0,-0.62,1.35],ease:'i',p:{hips:[84,0,0],spine:[0,0,0],neck:[-26,0,0],head:[-36,0,0],
hipL:[4,0,8],kneeL:[14,0,0],hipR:[8,0,-8],kneeR:[30,0,0]},bat:batToe([0.02,0.03,3.1],[0,-0.309,0.951],[1,0,0])},
{t:0.8,g:0,root:[0,-0.64,1.42],p:{neck:[-20,0,0],head:[-26,0,0]},bat:batToe([0.02,0.02,3.16],[0,-0.3,0.954],[1,0,0])},
{t:1.4,g:0,root:[0,-0.38,1.36],ease:'io',p:{hips:[40,0,0],spine:[16,0,0],neck:[-10,0,0],head:[-14,0,0],
hipL:[-50,0,8],kneeL:[110,0,0],hipR:[-10,0,-8],kneeR:[110,0,0]},bat:batToe([0.1,0.02,2.75],[0.1,-0.45,0.89],[1,0,0])}
]},



signal_tv:{dur:1.5,keys:[
{t:0},
{t:0.22,ease:'o',finger:3,p:{shoulderL:[-68,0,-14],elbowL:[-46,0,0],shoulderR:[-68,0,14],elbowR:[-46,0,0],head:[-4,0,0]}},
{t:0.45,p:{shoulderL:[-72,0,16],elbowL:[-26,0,0],shoulderR:[-72,0,-16],elbowR:[-26,0,0]}},
{t:0.72,p:{shoulderL:[-38,0,14],elbowL:[-34,0,0],shoulderR:[-38,0,-14],elbowR:[-34,0,0]}},
{t:0.95,p:{shoulderL:[-44,0,-10],elbowL:[-50,0,0],shoulderR:[-44,0,10],elbowR:[-50,0,0]}},
{t:1.15,p:{shoulderL:[-42,0,-10],shoulderR:[-42,0,10]}},
{t:1.5,finger:0,p:{shoulderL:[-24,-46,4],elbowL:[-72,0,0],shoulderR:[-24,46,-4],elbowR:[-72,0,0],head:[0,0,0]}}
]},
umpire_idle:{dur:3.4,loop:true,breathe:true,keys:[
{t:0,p:{shoulderL:[-24,-46,4],elbowL:[-72,0,0],shoulderR:[-24,46,-4],elbowR:[-72,0,0],hipL:[-1,0,4],hipR:[-1,0,-4],hips:[0,0,1]}},
{t:1.7,p:{hips:[0,0,-1],head:[0,6,0]}}
]},
signal_four:{dur:1.9,keys:[
{t:0,p:{shoulderR:[0,0,-40]}},
{t:0.22,ease:'o',p:{shoulderR:[0,40,-88],elbowR:[-4,0,0],chest:[0,-10,0]}},
{t:0.5,p:{shoulderR:[0,150,-88],chest:[0,14,0]}},
{t:0.8,p:{shoulderR:[0,40,-88],chest:[0,-10,0]}},
{t:1.1,p:{shoulderR:[0,150,-88],chest:[0,14,0]}},
{t:1.4,p:{shoulderR:[0,40,-88],chest:[0,-10,0]}},
{t:1.9,p:{shoulderR:[0,0,-9],elbowR:[-20,0,0],chest:[0,0,0]}}
]},
signal_six:{dur:1.8,keys:[
{t:0},
{t:0.3,ease:'o',p:{shoulderL:[0,0,172],elbowL:[-2,0,0],shoulderR:[0,0,-172],elbowR:[-2,0,0],head:[-4,0,0]}},
{t:1.4,p:{shoulderL:[0,0,170],shoulderR:[0,0,-170]}},
{t:1.8,p:{shoulderL:[0,0,9],elbowL:[-20,0,0],shoulderR:[0,0,-9],elbowR:[-20,0,0],head:[0,0,0]}}
]},
signal_out:{dur:1.8,keys:[
{t:0},
{t:0.3,ease:'o',finger:1,p:{shoulderR:[-160,0,-8],elbowR:[-12,0,0],handR:[0,0,0],chest:[-4,0,0],head:[-4,0,0]}},
{t:1.45,p:{shoulderR:[-158,0,-8]}},
{t:1.8,finger:0,p:{shoulderR:[0,0,-9],elbowR:[-20,0,0],chest:[0,0,0],head:[0,0,0]}}
]},
signal_wide:{dur:1.8,keys:[
{t:0},
{t:0.3,ease:'o',p:{shoulderL:[0,0,90],elbowL:[-2,0,0],shoulderR:[0,0,-90],elbowR:[-2,0,0]}},
{t:1.45,p:{shoulderL:[0,0,88],shoulderR:[0,0,-88]}},
{t:1.8,p:{shoulderL:[0,0,9],elbowL:[-20,0,0],shoulderR:[0,0,-9],elbowR:[-20,0,0]}}
]},
signal_noball:{dur:1.8,keys:[
{t:0},
{t:0.3,ease:'o',p:{shoulderR:[0,0,-90],elbowR:[-2,0,0],chest:[0,0,3]}},
{t:1.45,p:{shoulderR:[0,0,-88]}},
{t:1.8,p:{shoulderR:[0,0,-9],elbowR:[-20,0,0],chest:[0,0,0]}}
]},
clap:{dur:0.5,loop:true,keys:[

{t:0,p:{shoulderL:[-52,-22,26],elbowL:[-78,0,0],shoulderR:[-52,22,-26],elbowR:[-78,0,0],head:[-4,0,0]},
bat:{p:[-0.02,1.08,0.3],d:[0.28,0.83,0.48],f:[0.89,-0.41,0.19],one:true},pole:{L:[0.75,-0.6,-0.25],R:[-0.83,-0.44,-0.34]}},
{t:0.25,ease:'i',p:{shoulderL:[-50,-44,10],elbowL:[-86,0,0],shoulderR:[-50,44,-10],elbowR:[-86,0,0]}}
]},




celebrate_shrug:{dur:2.4,keys:[
{t:0,p:merge(REST_TORSO,REST_ARMS,REST_LEGS),bat:IDLE_BAT},
{t:0.32,ease:'o',p:{chest:[-3,0,0],neck:[-3,0,0],head:[-2,0,13],shoulderL:[-22,-20,40],elbowL:[-96,0,0],handL:[0,-50,0],
shoulderR:[-22,20,-40],elbowR:[-96,0,0],handR:[0,50,0]},
bat:{p:[-0.4,1.0,0.18],d:[-0.3,-1,0.15],f:[0,0,1],one:true},pole:{R:[-1,-0.4,-0.3]}},
{t:0.46,ease:'o',p:{head:[-3,0,15],shoulderL:[-24,-20,47],shoulderR:[-24,20,-47]},
bat:{p:[-0.43,1.04,0.18],d:[-0.3,-1,0.15],f:[0,0,1],one:true}},
{t:1.45,ease:'sine',p:{head:[1,0,10],shoulderL:[-22,-20,42],shoulderR:[-22,20,-42]},
bat:{p:[-0.41,1.01,0.18],d:[-0.28,-1,0.15],f:[0,0,1],one:true}},
{t:1.85,p:merge(REST_TORSO,REST_ARMS),bat:IDLE_BAT,pole:null},
{t:2.4}
]},
celebrate_finger_guns:{dur:2.9,keys:[
{t:0,p:merge(REST_TORSO,REST_ARMS,REST_LEGS),bat:IDLE_BAT},
{t:0.28,ease:'o',p:KNEES_REACH,bat:'knees',pole:{R:[-0.8,-0.5,0.2]}},
{t:0.36,ba:1},
{t:0.6,ease:'o',bat:null,pole:null,finger:3,p:merge(KNEES_LEGS,{spine:[0,0,0],chest:[2,0,0],neck:[0,0,0],head:[3,0,0],
shoulderL:[-80,0,24],elbowL:[-8,0,0],handL:[0,0,0],shoulderR:[-80,0,-24],elbowR:[-8,0,0],handR:[0,0,0]})},
{t:0.7,ease:'o',p:{shoulderL:[-96,0,24],elbowL:[-40,0,0],shoulderR:[-96,0,-24],elbowR:[-40,0,0],head:[0,0,0]}},
{t:0.86,ease:'io',p:{shoulderL:[-80,0,24],elbowL:[-8,0,0],shoulderR:[-80,0,-24],elbowR:[-8,0,0],head:[3,0,0]}},
{t:0.96,ease:'o',p:{shoulderL:[-96,0,24],elbowL:[-40,0,0],shoulderR:[-96,0,-24],elbowR:[-40,0,0],head:[0,0,0]}},
{t:1.12,ease:'io',p:{shoulderL:[-80,0,24],elbowL:[-8,0,0],shoulderR:[-80,0,-24],elbowR:[-8,0,0],head:[3,0,0]}},

{t:1.5,ease:'io',p:{shoulderL:[-30,0,16],elbowL:[-40,0,0],shoulderR:[-38,36,-20],elbowR:[-128,0,0],handR:[0,0,0],
neck:[4,-6,0],head:[8,-10,0]}},
{t:1.9,ease:'sine',p:{shoulderR:[-40,38,-20],elbowR:[-130,0,0],head:[9,-12,0]}},

{t:2.15,ease:'io',finger:0,p:merge(REST_TORSO,{shoulderL:[2,0,12],elbowL:[-24,0,0],shoulderR:[2,0,-12],elbowR:[-24,0,0]})},
{t:2.4,ease:'io',bat:'knees',pole:{R:[-0.8,-0.5,0.2]},p:KNEES_REACH},
{t:2.5,ba:0},
{t:2.9,ease:'io',bat:IDLE_BAT,pole:null,p:merge(REST_TORSO,REST_ARMS,REST_LEGS)}
]},
celebrate_lie_down:{dur:3.9,keys:[
{t:0,p:merge(REST_TORSO,REST_ARMS,REST_LEGS),bat:IDLE_BAT},
{t:0.42,ease:'io',g:1,p:{spine:[30,0,0],chest:[6,0,0],head:[-10,0,0],hipL:[-96,0,10],kneeL:[118,0,0],hipR:[-96,0,-10],kneeR:[118,0,0]},
bat:{p:[-0.24,0.52,0.26],d:[0.05,-0.45,0.9],f:[0.2,0.9,0.1],one:true}},
{t:0.95,ease:'io',g:0,root:[0,-0.72,-0.12],p:{hips:[-18,0,0],spine:[14,0,0],chest:[4,0,0],head:[2,0,0],
hipL:[-74,0,6],kneeL:[26,0,0],hipR:[-74,0,-6],kneeR:[26,0,0]},
bat:{p:[-0.2,0.42,0.24],d:[0.25,-0.2,1],f:[0,1,0.1],one:true}},

{t:1.5,ease:'io',g:0,root:[0,-0.83,0],p:{hips:[-86,0,0],spine:[0,0,0],chest:[0,0,0],neck:[-4,0,0],head:[-8,0,0],
hipL:[2,0,-3],kneeL:[3,0,0],hipR:[2,0,3],kneeR:[3,0,0]},
bat:{p:[0,0.3,-0.27],d:[0,-0.12,1],f:[0,1,0.1]},pole:{L:[1,0.3,0],R:[-1,0.3,0]}},
{t:2.55,ease:'sine',p:{head:[-10,6,0]},bat:{p:[0,0.3,-0.26],d:[0,-0.12,1],f:[0,1,0.1]}},
{t:3.05,ease:'io',g:0,root:[0,-0.72,-0.12],p:{hips:[-18,0,0],spine:[14,0,0],chest:[4,0,0],neck:[0,0,0],head:[2,0,0],
hipL:[-74,0,6],kneeL:[26,0,0],hipR:[-74,0,-6],kneeR:[26,0,0]},
bat:{p:[-0.2,0.42,0.24],d:[0.25,-0.2,1],f:[0,1,0.1],one:true},pole:null},
{t:3.45,ease:'io',g:1,root:[0,0,0],p:{hips:[0,0,0],spine:[30,0,0],chest:[6,0,0],head:[-10,0,0],hipL:[-96,0,10],kneeL:[118,0,0],hipR:[-96,0,-10],kneeR:[118,0,0]},
bat:{p:[-0.24,0.52,0.26],d:[0.05,-0.45,0.9],f:[0.2,0.9,0.1],one:true}},
{t:3.9,ease:'io',p:merge(REST_TORSO,REST_ARMS,REST_LEGS),bat:IDLE_BAT}
]},
celebrate_salute:{dur:3.2,keys:[
{t:0,p:merge(REST_TORSO,REST_ARMS,REST_LEGS),bat:IDLE_BAT},
{t:0.28,ease:'o',p:KNEES_REACH,bat:'knees',pole:{R:[-0.8,-0.5,0.2]}},
{t:0.36,ba:1},

{t:0.7,ease:'io',bat:null,pole:null,p:merge(KNEES_LEGS,{spine:[-3,0,0],chest:[-5,0,0],neck:[0,0,0],head:[-3,0,0],
shoulderL:[2,0,4],elbowL:[-4,0,0],shoulderR:[2,0,-4],elbowR:[-4,0,0]})},

{t:1.65,ease:'sine',p:{shoulderR:[-28,0,-78],elbowR:[-138,0,0],handR:[0,-30,-12],head:[-4,0,0]}},
{t:2.35,ease:'sine',p:{shoulderR:[-29,0,-80],elbowR:[-140,0,0],head:[-5,0,0]}},
{t:2.55,ease:'i',p:{shoulderR:[2,0,-4],elbowR:[-4,0,0],handR:[0,0,0],head:[-3,0,0]}},
{t:2.75,ease:'io',bat:'knees',pole:{R:[-0.8,-0.5,0.2]},p:KNEES_REACH},
{t:2.85,ba:0},
{t:3.2,ease:'io',bat:IDLE_BAT,pole:null,p:merge(REST_TORSO,REST_ARMS,REST_LEGS)}
]},
celebrate_point_sky:{dur:3.0,keys:[
{t:0,p:merge(REST_TORSO,REST_ARMS,REST_LEGS),bat:IDLE_BAT},
{t:0.28,ease:'o',p:KNEES_REACH,bat:'knees',pole:{R:[-0.8,-0.5,0.2]}},
{t:0.36,ba:1},
{t:0.95,ease:'io',bat:null,pole:null,finger:3,p:merge(KNEES_LEGS,{spine:[-2,0,0],chest:[-8,0,0],neck:[-10,0,0],head:[-22,0,0],
shoulderL:[-166,0,12],elbowL:[-6,0,0],shoulderR:[-166,0,-12],elbowR:[-6,0,0]})},
{t:1.35,ease:'sine',p:{shoulderL:[-172,0,10],shoulderR:[-172,0,-10],head:[-25,0,0]}},
{t:1.75,ease:'sine',p:{shoulderL:[-166,0,12],shoulderR:[-166,0,-12],head:[-23,0,0]}},
{t:2.1,ease:'sine',p:{shoulderL:[-172,0,10],shoulderR:[-172,0,-10],head:[-25,0,0]}},
{t:2.45,ease:'io',finger:0,p:merge(REST_TORSO,{shoulderL:[2,0,10],elbowL:[-18,0,0],shoulderR:[2,0,-10],elbowR:[-18,0,0]})},
{t:2.6,ease:'io',bat:'knees',pole:{R:[-0.8,-0.5,0.2]},p:KNEES_REACH},
{t:2.68,ba:0},
{t:3.0,ease:'io',bat:IDLE_BAT,pole:null,p:merge(REST_TORSO,REST_ARMS,REST_LEGS)}
]},
celebrate_check_watch:{dur:2.8,keys:[
{t:0,p:merge(REST_TORSO,REST_ARMS,REST_LEGS),bat:IDLE_BAT},

{t:0.45,ease:'io',p:{shoulderL:[-52,34,8],elbowL:[-104,0,0],handL:[0,-80,0],neck:[8,10,0],head:[24,20,0],chest:[4,6,0]}},
{t:1.25,ease:'sine',p:{handL:[0,-84,0],head:[26,22,0]}},

{t:1.55,ease:'io',p:{neck:[0,0,0],head:[-2,0,0],chest:[2,0,0]}},
{t:2.1,ease:'sine',p:{head:[-2,0,2]}},
{t:2.5,ease:'io',p:merge(REST_TORSO,REST_ARMS)},
{t:2.8}
]},







ms_helmet_off:{dur:1.9,events:{off:0.46},keys:[
{t:0,p:merge(REST_TORSO,REST_ARMS),bat:IDLE_BAT},
{t:0.42,ease:'io',p:{chest:[4,-6,0],neck:[6,0,0],head:[8,-4,0],shoulderL:[-128,34,32],elbowL:[-112,0,0],handL:[0,0,-10]},
bat:IDLE_BAT},
{t:0.62,ease:'o',p:{chest:[-2,-4,0],head:[0,0,0],shoulderL:[-110,20,60],elbowL:[-72,0,0]}},
{t:1.15,ease:'io',p:{chest:[-8,0,0],neck:[-4,0,0],head:[-14,0,0],shoulderL:[-24,0,146],elbowL:[-26,0,0],handL:[0,0,0]},
bat:{p:[-0.27,1.98,0.12],d:[0.1,1,0.05],f:[0,0,1],one:true},pole:{R:[-1,0,-0.2]}},
{t:1.9,ease:'sine',p:{chest:[-9,4,0],head:[-15,6,0],shoulderL:[-28,0,150],elbowL:[-22,0,0]},
bat:{p:[-0.29,1.99,0.11],d:[0.04,1,0.06],f:[0.1,0,1],one:true}}
]},

ms_bat_aloft:{dur:2.8,loop:true,keys:[
{t:0,p:{chest:[-9,4,0],neck:[-4,0,0],head:[-15,6,0],shoulderL:[-28,0,150],elbowL:[-22,0,0],handL:[0,0,0]},
bat:{p:[-0.29,1.99,0.11],d:[0.04,1,0.06],f:[0.1,0,1],one:true},pole:{R:[-1,0,-0.2]}},
{t:1.4,ease:'sine',p:{chest:[-10,-5,0],neck:[-5,0,0],head:[-17,-8,0],shoulderL:[-34,0,156],elbowL:[-16,0,0]},
bat:{p:[-0.25,2.0,0.13],d:[0.16,1,0.04],f:[-0.1,0,1],one:true}}
]},


ms_kneel:{dur:3.4,keys:[
{t:0,p:merge(REST_TORSO,REST_ARMS,REST_LEGS),bat:IDLE_BAT},
{t:0.5,ease:'io',g:0,root:[0,-0.41,-0.06],p:{hips:[0,0,0],spine:[16,0,0],chest:[10,0,0],neck:[12,0,0],head:[26,0,0],
hipL:[-86,0,8],kneeL:[88,0,0],footL:[0,0,0],hipR:[6,0,-6],kneeR:[94,0,0],footR:[-40,0,0],
shoulderL:[-36,0,14],elbowL:[-52,0,0],handL:[0,0,0]},
bat:{p:[-0.2,0.98,0.4],d:[0.02,-1,0.12],f:[0,0,1],one:true},pole:{R:[-1,-0.2,0.3]}},
{t:1.35,ease:'sine',p:{head:[30,0,0],neck:[14,0,0]}},
{t:1.85,ease:'o',p:{spine:[-4,0,0],chest:[-12,0,0],neck:[-10,0,0],head:[-30,0,0],
shoulderL:[-14,0,162],elbowL:[-10,0,0]},
bat:{p:[-0.27,1.6,0.1],d:[0.08,1,0.04],f:[0,0,1],one:true},pole:{R:[-1,0,-0.2]}},
{t:2.7,ease:'sine',p:{chest:[-13,4,0],head:[-32,5,0],shoulderL:[-18,0,166]},
bat:{p:[-0.25,1.62,0.11],d:[0.14,1,0.04],f:[0,0,1],one:true}},
{t:3.4,ease:'sine',p:{chest:[-12,-2,0],head:[-30,-3,0],shoulderL:[-15,0,162]}}
]},


ms_roar:{dur:2.3,keys:[
{t:0,p:merge(REST_TORSO,REST_ARMS,REST_LEGS),bat:IDLE_BAT},
{t:0.26,ease:'o',p:{spine:[-6,0,0],chest:[-14,0,0],neck:[-8,0,0],head:[-22,0,0],
hipL:[-6,0,16],kneeL:[22,0,0],hipR:[-6,0,-16],kneeR:[22,0,0],
shoulderL:[-74,34,66],elbowL:[-128,0,0],handL:[0,0,0]},
bat:{p:[-0.31,1.92,0.12],d:[0.06,1,0.08],f:[0,0,1],one:true},pole:{R:[-1,0,-0.2]}},
{t:0.5,ease:'io',p:{chest:[-10,0,0],shoulderL:[-34,22,46],elbowL:[-112,0,0]}},
{t:0.74,ease:'o',p:{chest:[-16,0,0],head:[-26,0,0],shoulderL:[-76,34,68],elbowL:[-130,0,0]}},
{t:0.98,ease:'io',p:{chest:[-10,0,0],shoulderL:[-34,22,46],elbowL:[-112,0,0]}},
{t:1.25,ease:'o',p:{chest:[-16,0,0],head:[-28,0,0],shoulderL:[-80,30,74],elbowL:[-132,0,0]}},
{t:1.8,ease:'sine',p:{chest:[-15,3,0],head:[-26,4,0],shoulderL:[-78,32,72],elbowL:[-128,0,0]}},
{t:2.3,ease:'sine',p:{chest:[-12,0,0],head:[-20,0,0],shoulderL:[-60,28,62],elbowL:[-120,0,0]}}
]},


ms_ball_aloft:{dur:2.6,loop:true,keys:[
{t:0,p:{chest:[-8,0,0],neck:[-4,0,0],head:[-14,0,0],shoulderR:[-174,0,-8],elbowR:[-6,0,0],handR:[0,0,0],
shoulderL:[-16,0,92],elbowL:[-24,0,0],handL:[0,0,0],hipL:[-2,0,6],hipR:[-2,0,-6]}},
{t:1.3,ease:'sine',p:{chest:[-10,8,0],head:[-16,10,0],shoulderR:[-170,8,-12],shoulderL:[-22,0,104],elbowL:[-14,0,0]}}
]},

ms_cap_touch:{dur:2.6,keys:[
{t:0,p:merge(REST_TORSO,REST_ARMS),bat:IDLE_BAT},
{t:0.42,ease:'io',p:{shoulderL:[-136,26,26],elbowL:[-118,0,0],handL:[0,0,-14],head:[-4,0,0]},bat:IDLE_BAT},
{t:0.8,ease:'io',p:{head:[10,0,0],neck:[4,0,0]}},
{t:1.15,ease:'io',p:{head:[-2,0,0],neck:[0,0,0]}},
{t:1.55,ease:'io',p:{shoulderL:[-56,-34,4],elbowL:[-122,0,0],handL:[0,0,20],chest:[-4,0,0],head:[-6,0,0]}},
{t:2.2,ease:'sine',p:{shoulderL:[-58,-36,4],head:[-8,0,0]}},
{t:2.6,ease:'io',p:merge(REST_TORSO,REST_ARMS)}
]},

ms_glove_punch:{dur:1.3,keys:[
{t:0,p:merge(REST_TORSO,REST_ARMS),bat:IDLE_BAT},
{t:0.3,ease:'o',p:{chest:[4,-10,0],head:[4,0,0],shoulderL:[-84,-8,6],elbowL:[-18,0,0],handL:[0,0,0]},bat:IDLE_BAT},
{t:0.45,ease:'i',p:{shoulderL:[-88,-10,6],elbowL:[-8,0,0]}},
{t:0.8,ease:'io',p:{chest:[0,-4,0],head:[8,0,0],shoulderL:[-40,-4,10],elbowL:[-40,0,0]}},
{t:1.3,ease:'io',p:merge(REST_TORSO,REST_ARMS)}
]},





hands_on_head:{dur:2.3,keys:[
{t:0,p:merge(REST_TORSO,REST_ARMS,REST_LEGS)},
{t:0.24,ease:'o',p:{spine:[-4,0,0],chest:[-8,0,0],neck:[-8,0,0],head:[-18,0,0],
shoulderL:[-154,-26,56],elbowL:[-126,0,0],handL:[0,0,-30],shoulderR:[-154,26,-56],elbowR:[-126,0,0],handR:[0,0,30],
hipL:[-4,0,4],kneeL:[10,0,0],hipR:[-4,0,-4],kneeR:[10,0,0]}},
{t:0.75,ease:'sine',p:{chest:[-10,10,0],head:[-22,8,4]}},
{t:1.3,ease:'sine',p:{chest:[-6,-14,0],head:[-12,-18,-3]}},
{t:1.72,ease:'io',p:{chest:[6,-8,0],neck:[6,0,0],head:[12,-10,0],shoulderL:[-14,0,12],elbowL:[-30,0,0],handL:[0,0,0],
shoulderR:[-14,0,-12],elbowR:[-30,0,0],handR:[0,0,0]}},
{t:2.3,ease:'io',p:merge(REST_TORSO,REST_ARMS,REST_LEGS)}
]},


pitch_check:{dur:2.4,keys:[
{t:0,p:merge(REST_TORSO,REST_ARMS,REST_LEGS),bat:IDLE_BAT},
{t:0.45,ease:'io',p:{spine:[30,0,0],chest:[14,-6,0],neck:[-4,0,0],head:[16,0,0],
hipL:[-20,0,5],kneeL:[28,0,0],hipR:[-12,0,-5],kneeR:[24,0,0],shoulderL:[-18,0,14],elbowL:[-34,0,0]},
bat:{p:[-0.02,0.64,0.3],d:[0.12,-0.8,0.58],f:[0.2,0,1],one:true}},
{t:0.68,ease:'o',bat:{p:[-0.02,0.71,0.3],d:[0.12,-0.8,0.58],f:[0.2,0,1],one:true}},
{t:0.84,ease:'i',bat:{p:[-0.02,0.63,0.3],d:[0.12,-0.8,0.58],f:[0.2,0,1],one:true}},
{t:1.1,ease:'o',bat:{p:[0.08,0.71,0.32],d:[0.2,-0.78,0.58],f:[0.2,0,1],one:true}},
{t:1.26,ease:'i',bat:{p:[0.08,0.63,0.32],d:[0.2,-0.78,0.58],f:[0.2,0,1],one:true}},
{t:1.9,ease:'io',p:merge(REST_TORSO,REST_ARMS,REST_LEGS),bat:IDLE_BAT},
{t:2.4,bat:IDLE_BAT}
]},


take_guard:{dur:2.6,keys:[
{t:0,p:merge(REST_TORSO,REST_ARMS,REST_LEGS),bat:IDLE_BAT},
{t:0.42,ease:'io',p:{spine:[10,0,0],chest:[4,0,0],neck:[-10,0,0],head:[-10,0,0],
hipL:[-4,0,6],hipR:[-4,0,-6],kneeL:[8,0,0],kneeR:[8,0,0]},
bat:{p:[0.0,0.77,0.3],d:[0,-1,0.04],f:[0,0,1]}},
{t:1.0,ease:'sine',p:{head:[-14,0,0]}},
{t:1.22,ease:'io',p:{head:[-1,0,0]}},
{t:1.42,ease:'io',p:{head:[-12,0,0]}},
{t:1.78,ease:'o',p:{spine:[22,0,0],head:[16,0,0]},bat:{p:[0.02,0.8,0.36],d:[0.05,-1,0.1],f:[0,0,1]}},
{t:1.93,ease:'i',bat:{p:[0.02,0.75,0.33],d:[0.05,-1,0.03],f:[0,0,1]}},
{t:2.08,ease:'o',bat:{p:[0.02,0.8,0.36],d:[0.05,-1,0.1],f:[0,0,1]}},
{t:2.23,ease:'i',bat:{p:[0.02,0.75,0.33],d:[0.05,-1,0.03],f:[0,0,1]}},
{t:2.6,ease:'io',p:merge(REST_TORSO,REST_ARMS,REST_LEGS),bat:IDLE_BAT}
]},

look_around:{dur:2.6,keys:[
{t:0,p:merge(REST_TORSO,REST_ARMS,REST_LEGS),bat:IDLE_BAT},
{t:0.5,ease:'io',p:{chest:[0,18,0],neck:[0,20,0],head:[-4,34,0]}},
{t:1.2,ease:'io',p:{chest:[0,-16,0],neck:[0,-22,0],head:[-4,-38,0]}},
{t:1.7,ease:'io',p:{chest:[4,0,0],neck:[6,0,0],head:[12,0,0],shoulderL:[-38,0,-16],elbowL:[-104,0,0],handL:[0,0,0]}},
{t:2.0,ease:'sine',p:{shoulderL:[-34,0,-20],elbowL:[-110,0,0]}},
{t:2.6,ease:'io',p:merge(REST_TORSO,REST_ARMS),bat:IDLE_BAT}
]},

call_no:{dur:0.95,keys:[
{t:0,p:merge(REST_TORSO,REST_ARMS),bat:IDLE_BAT},
{t:0.16,ease:'o',p:{chest:[-6,14,0],head:[-6,26,0],shoulderL:[-86,0,26],elbowL:[-14,0,0],handL:[-56,0,0]},bat:IDLE_BAT},
{t:0.6,ease:'sine',p:{shoulderL:[-82,0,22],handL:[-60,0,0]}},
{t:0.95,ease:'io',p:merge(REST_TORSO,REST_ARMS),bat:IDLE_BAT}
]},


keeper_clap:{dur:1.6,keys:[
{t:0,p:merge(REST_TORSO,REST_ARMS,REST_LEGS)},
{t:0.3,ease:'o',p:{spine:[10,0,0],chest:[4,0,0],head:[-4,0,0],shoulderL:[-48,0,-6],elbowL:[-84,0,0],
shoulderR:[-48,0,6],elbowR:[-84,0,0],hipL:[-10,0,8],kneeL:[20,0,0],hipR:[-10,0,-8],kneeR:[20,0,0]}},
{t:0.42,ease:'i',p:{shoulderL:[-50,0,-24],shoulderR:[-50,0,24]}},
{t:0.56,ease:'o',p:{shoulderL:[-48,0,-8],shoulderR:[-48,0,8]}},
{t:0.68,ease:'i',p:{shoulderL:[-50,0,-24],shoulderR:[-50,0,24]}},
{t:1.0,ease:'io',p:{shoulderL:[-150,0,22],elbowL:[-20,0,0],head:[-10,0,0],shoulderR:[-30,0,-10],elbowR:[-40,0,0]}},
{t:1.6,ease:'io',p:merge(REST_TORSO,REST_ARMS,REST_LEGS)}
]},

huddle:{dur:1.1,loop:true,keys:[
{t:0,p:{spine:[12,0,0],chest:[16,0,0],neck:[-2,0,0],head:[16,0,0],
shoulderL:[-12,0,74],elbowL:[-62,0,0],handL:[0,0,-10],shoulderR:[-12,0,-74],elbowR:[-62,0,0],handR:[0,0,10],
hipL:[-8,0,6],kneeL:[16,0,0],hipR:[-8,0,-6],kneeR:[16,0,0]}},
{t:0.55,ease:'sine',p:{spine:[16,0,0],kneeL:[32,0,0],kneeR:[32,0,0],hipL:[-17,0,6],hipR:[-17,0,-6]}}
]},





cel_wheel:{dur:0.62,loop:true,keys:[
{t:0,ease:'lin',g:0,root:[0,0.03,0],p:{hips:[0,0,0],spine:[9,0,0],chest:[-5,0,0],neck:[-4,0,0],head:[-12,0,0],
hipL:[-8,0,3],kneeL:[98,0,0],hipR:[-8,0,-3],kneeR:[20,0,0],
shoulderL:[10,0,100],elbowL:[-14,0,0],handL:[0,0,0],shoulderR:[10,0,-100],elbowR:[-14,0,0],handR:[0,0,0]}},
{t:0.0775,ease:'lin',root:[0,0.015,0],p:{hips:[0,6,0],chest:[-5,-6,2],head:[-12,3,0],hipL:[-36,0,3],kneeL:[75,0,0],hipR:[20,0,-3],kneeR:[20,0,0],
shoulderL:[10,0,104],shoulderR:[10,0,-96]}},
{t:0.155,ease:'lin',root:[0,-0.02,0],p:{hips:[0,8,0],chest:[-5,-8,3],head:[-12,4,0],hipL:[-48,0,3],kneeL:[20,0,0],hipR:[32,0,-3],kneeR:[20,0,0],
shoulderL:[10,0,105],shoulderR:[10,0,-95]}},
{t:0.2325,ease:'lin',root:[0,0.015,0],p:{hips:[0,6,0],chest:[-5,-6,2],head:[-12,3,0],hipL:[-36,0,3],kneeL:[20,0,0],hipR:[20,0,-3],kneeR:[75,0,0],
shoulderL:[10,0,104],shoulderR:[10,0,-96]}},
{t:0.31,ease:'lin',root:[0,0.03,0],p:{hips:[0,0,0],chest:[-5,0,0],head:[-12,0,0],hipL:[-8,0,3],kneeL:[20,0,0],hipR:[-8,0,-3],kneeR:[98,0,0],
shoulderL:[10,0,100],shoulderR:[10,0,-100]}},
{t:0.3875,ease:'lin',root:[0,0.015,0],p:{hips:[0,-6,0],chest:[-5,6,-2],head:[-12,-3,0],hipL:[20,0,3],kneeL:[20,0,0],hipR:[-36,0,-3],kneeR:[75,0,0],
shoulderL:[10,0,96],shoulderR:[10,0,-104]}},
{t:0.465,ease:'lin',root:[0,-0.02,0],p:{hips:[0,-8,0],chest:[-5,8,-3],head:[-12,-4,0],hipL:[32,0,3],kneeL:[20,0,0],hipR:[-48,0,-3],kneeR:[20,0,0],
shoulderL:[10,0,95],shoulderR:[10,0,-105]}},
{t:0.5425,ease:'lin',root:[0,0.015,0],p:{hips:[0,-6,0],chest:[-5,6,-2],head:[-12,-3,0],hipL:[20,0,3],kneeL:[75,0,0],hipR:[-36,0,-3],kneeR:[20,0,0],
shoulderL:[10,0,96],shoulderR:[10,0,-104]}}
]},

cel_run_arms:{dur:0.62,loop:true,keys:[
{t:0,ease:'lin',g:0,root:[0,0.03,0],p:{hips:[0,0,0],spine:[9,0,0],chest:[-6,0,0],neck:[-4,0,0],head:[-14,0,0],
hipL:[-8,0,3],kneeL:[98,0,0],hipR:[-8,0,-3],kneeR:[20,0,0],
shoulderL:[-150,0,30],elbowL:[-14,0,0],handL:[0,0,0],shoulderR:[-150,0,-30],elbowR:[-14,0,0],handR:[0,0,0]}},
{t:0.0775,ease:'lin',root:[0,0.015,0],p:{hips:[0,6,0],chest:[-6,-5,0],hipL:[-36,0,3],kneeL:[75,0,0],hipR:[20,0,-3],kneeR:[20,0,0],
shoulderL:[-154,0,30],shoulderR:[-146,0,-30]}},
{t:0.155,ease:'lin',root:[0,-0.02,0],p:{hips:[0,8,0],chest:[-6,-6,0],hipL:[-48,0,3],kneeL:[20,0,0],hipR:[32,0,-3],kneeR:[20,0,0],
shoulderL:[-156,0,30],shoulderR:[-144,0,-30]}},
{t:0.2325,ease:'lin',root:[0,0.015,0],p:{hips:[0,6,0],chest:[-6,-5,0],hipL:[-36,0,3],kneeL:[20,0,0],hipR:[20,0,-3],kneeR:[75,0,0],
shoulderL:[-154,0,30],shoulderR:[-146,0,-30]}},
{t:0.31,ease:'lin',root:[0,0.03,0],p:{hips:[0,0,0],chest:[-6,0,0],hipL:[-8,0,3],kneeL:[20,0,0],hipR:[-8,0,-3],kneeR:[98,0,0],
shoulderL:[-150,0,30],shoulderR:[-150,0,-30]}},
{t:0.3875,ease:'lin',root:[0,0.015,0],p:{hips:[0,-6,0],chest:[-6,5,0],hipL:[20,0,3],kneeL:[20,0,0],hipR:[-36,0,-3],kneeR:[75,0,0],
shoulderL:[-146,0,30],shoulderR:[-154,0,-30]}},
{t:0.465,ease:'lin',root:[0,-0.02,0],p:{hips:[0,-8,0],chest:[-6,6,0],hipL:[32,0,3],kneeL:[20,0,0],hipR:[-48,0,-3],kneeR:[20,0,0],
shoulderL:[-144,0,30],shoulderR:[-156,0,-30]}},
{t:0.5425,ease:'lin',root:[0,0.015,0],p:{hips:[0,-6,0],chest:[-6,5,0],hipL:[20,0,3],kneeL:[75,0,0],hipR:[-36,0,-3],kneeR:[20,0,0],
shoulderL:[-146,0,30],shoulderR:[-154,0,-30]}}
]},


cel_fist_pump:{dur:1.6,keys:[
{t:0},
{t:0.16,ease:'o',p:{spine:[16,0,0],chest:[10,0,0],neck:[-4,0,0],head:[-8,0,0],
hipL:[-22,0,9],kneeL:[32,0,0],hipR:[-22,0,-9],kneeR:[32,0,0],
shoulderL:[12,0,22],elbowL:[-112,0,0],handL:[0,0,0],shoulderR:[12,0,-22],elbowR:[-112,0,0],handR:[0,0,0]}},
{t:0.42,ease:'o',p:{spine:[-4,0,0],chest:[-12,0,0],neck:[-6,0,0],head:[-18,0,0],
hipL:[-4,0,9],kneeL:[8,0,0],hipR:[-4,0,-9],kneeR:[8,0,0],
shoulderL:[-148,0,38],elbowL:[-32,0,0],shoulderR:[-148,0,-38],elbowR:[-32,0,0]}},
{t:0.66,ease:'io',p:{shoulderR:[-58,0,-34],elbowR:[-118,0,0],chest:[-8,-6,0]}},
{t:0.86,ease:'o',p:{shoulderR:[-150,0,-38],elbowR:[-30,0,0],chest:[-12,0,0]}},
{t:1.12,ease:'io',p:{chest:[-6,0,0],head:[-8,0,0],neck:[-2,0,0],shoulderL:[-38,0,56],elbowL:[-112,0,0],shoulderR:[-38,0,-56],elbowR:[-112,0,0]}},
{t:1.6,ease:'io',p:merge(REST_TORSO,REST_LEGS,{shoulderL:[0,0,10],elbowL:[-30,0,0],shoulderR:[0,0,-10],elbowR:[-30,0,0],spine:[4,0,0]})}
]},


cel_high_five:{dur:1.2,keys:[
{t:0},
{t:0.2,ease:'o',p:{spine:[6,0,0],chest:[2,0,0],neck:[-4,0,0],head:[-12,0,0],
hipL:[-14,0,6],kneeL:[22,0,0],hipR:[-14,0,-6],kneeR:[22,0,0],
shoulderL:[-132,0,14],elbowL:[-30,0,0],handL:[-20,0,0],shoulderR:[-132,0,-14],elbowR:[-30,0,0],handR:[-20,0,0]}},
{t:0.32,ease:'o',g:0,root:[0,0.07,0.03],p:{chest:[4,0,0],hipL:[-6,0,6],kneeL:[10,0,0],hipR:[-6,0,-6],kneeR:[10,0,0],
shoulderL:[-138,0,10],elbowL:[-16,0,0],shoulderR:[-138,0,-10],elbowR:[-16,0,0]}},
{t:0.46,ease:'i',g:1,root:[0,0,0],p:{hipL:[-16,0,6],kneeL:[26,0,0],hipR:[-16,0,-6],kneeR:[26,0,0]}},
{t:0.72,ease:'io',p:{spine:[4,0,0],chest:[0,0,0],head:[-4,0,0],hipL:[-4,0,6],kneeL:[8,0,0],hipR:[-4,0,-6],kneeR:[8,0,0],
shoulderL:[-46,0,26],elbowL:[-84,0,0],handL:[0,0,0],shoulderR:[-46,0,-26],elbowR:[-84,0,0],handR:[0,0,0]}},
{t:1.2,ease:'io',p:merge(REST_TORSO,REST_ARMS,REST_LEGS)}
]},

cel_back_slap:{dur:1.3,keys:[
{t:0},
{t:0.24,ease:'o',p:{spine:[10,0,0],chest:[6,5,0],neck:[0,-3,0],head:[4,-4,0],
shoulderR:[-100,0,2],elbowR:[-24,0,0],handR:[-10,0,0],shoulderL:[-22,0,16],elbowL:[-42,0,0],
hipL:[-6,0,5],kneeL:[12,0,0],hipR:[-6,0,-5],kneeR:[12,0,0]}},
{t:0.38,ease:'i',p:{shoulderR:[-84,0,2],elbowR:[-46,0,0],handR:[12,0,0]}},
{t:0.5,ease:'o',p:{shoulderR:[-100,0,2],elbowR:[-22,0,0],handR:[-10,0,0]}},
{t:0.64,ease:'i',p:{shoulderR:[-84,0,2],elbowR:[-46,0,0],handR:[12,0,0]}},
{t:0.92,ease:'sine',p:{shoulderR:[-88,0,2],elbowR:[-38,0,0],handR:[0,0,0],head:[2,-3,0]}},
{t:1.3,ease:'io',p:merge(REST_TORSO,REST_ARMS,REST_LEGS)}
]},


cel_shout:{dur:1.5,keys:[
{t:0},
{t:0.18,ease:'o',p:{spine:[20,0,0],chest:[-12,0,0],neck:[-14,0,0],head:[-16,0,0],
hipL:[-14,0,14],kneeL:[32,0,0],hipR:[-14,0,-14],kneeR:[32,0,0],
shoulderL:[40,0,36],elbowL:[-52,0,0],handL:[0,0,0],shoulderR:[40,0,-36],elbowR:[-52,0,0],handR:[0,0,0]}},
{t:0.55,ease:'sine',p:{chest:[-14,0,0],head:[-18,0,0],shoulderL:[44,0,38],shoulderR:[44,0,-38]}},
{t:0.78,ease:'o',p:{chest:[-10,-8,0],shoulderR:[-72,0,-42],elbowR:[-124,0,0]}},
{t:1.08,ease:'sine',p:{shoulderR:[-70,0,-40],elbowR:[-120,0,0],head:[-12,0,0]}},
{t:1.5,ease:'io',p:merge(REST_TORSO,REST_ARMS,REST_LEGS)}
]},


cel_keeper_punch:{dur:1.5,keys:[
{t:0},
{t:0.16,ease:'o',p:{spine:[18,0,0],chest:[6,10,0],neck:[-6,0,0],head:[-10,0,0],
hipL:[-30,0,10],kneeL:[42,0,0],hipR:[-30,0,-10],kneeR:[42,0,0],
shoulderR:[18,0,-22],elbowR:[-116,0,0],handR:[0,0,0],shoulderL:[-30,0,34],elbowL:[-60,0,0],handL:[0,0,0]}},
{t:0.34,ease:'o',g:0,root:[0,0.1,0],p:{spine:[-2,0,0],chest:[-12,-8,0],neck:[-8,0,0],head:[-20,0,0],
hipL:[-12,0,8],kneeL:[16,0,0],hipR:[-12,0,-8],kneeR:[16,0,0],
shoulderR:[-168,0,-8],elbowR:[-6,0,0],shoulderL:[-24,0,44],elbowL:[-56,0,0]}},
{t:0.5,ease:'i',g:1,root:[0,0,0],p:{hipL:[-20,0,8],kneeL:[28,0,0],hipR:[-20,0,-8],kneeR:[28,0,0]}},
{t:0.95,ease:'sine',p:{spine:[2,0,0],chest:[-10,-6,0],head:[-16,0,0],hipL:[-6,0,8],kneeL:[10,0,0],hipR:[-6,0,-8],kneeR:[10,0,0],
shoulderR:[-160,0,-12],elbowR:[-20,0,0]}},
{t:1.5,ease:'io',p:merge(REST_TORSO,REST_ARMS,REST_LEGS)}
]},


ms_fifty:{dur:2.2,keys:[
{t:0,p:merge(REST_TORSO,REST_ARMS),bat:IDLE_BAT},
{t:0.16,ease:'i',bat:{p:[-0.5,1.3,0.14],d:[-1,0.12,0.1],f:[0.1,0,1],one:true},pole:{R:[0.1,-1,-0.3]}},
{t:0.4,ease:'o',p:{chest:[-6,0,0],head:[-8,0,0],shoulderL:[-112,0,34],elbowL:[-46,0,0],handL:[0,0,0]},
bat:{p:[-0.27,1.97,0.14],d:[0.08,1,0.1],f:[0,0,1],one:true},pole:{R:[-1,0,-0.2]}},
{t:0.95,ease:'sine',p:{neck:[3,0,0],head:[5,0,0],shoulderL:[-108,0,36]}},
{t:1.35,ease:'sine',p:{neck:[0,0,0],head:[-6,0,0]},bat:{p:[-0.26,1.96,0.15],d:[0.12,1,0.14],f:[0.1,0,1],one:true}},
{t:1.78,ease:'io',p:merge(REST_TORSO,REST_ARMS),bat:{p:[-0.48,1.26,0.16],d:[-0.95,0.25,0.1],f:[0.1,0,1],one:true},pole:{R:[0.1,-1,-0.3]}},
{t:2.2,ease:'io',bat:IDLE_BAT,pole:null}
]},


ms_hundred:{dur:2.6,events:{off:0.46},keys:[
{t:0,p:merge(REST_TORSO,REST_ARMS),bat:IDLE_BAT},
{t:0.42,ease:'io',p:{chest:[4,-6,0],neck:[6,0,0],head:[8,-4,0],shoulderL:[-128,34,32],elbowL:[-112,0,0],handL:[0,0,-10]},
bat:IDLE_BAT},
{t:0.62,ease:'o',p:{chest:[-2,-4,0],head:[0,0,0],shoulderL:[-110,20,60],elbowL:[-72,0,0]}},
{t:1.05,ease:'io',p:{chest:[-10,0,0],neck:[-6,0,0],head:[-16,0,0],shoulderL:[-20,0,152],elbowL:[-18,0,0],handL:[0,0,0]},
bat:{p:[-0.29,2.0,0.1],d:[-0.05,1,0.04],f:[0,0,1],one:true},pole:{R:[-1,0,-0.2]}},
{t:1.5,ease:'io',p:{spine:[-4,0,0],chest:[-14,0,0],neck:[-14,0,0],head:[-30,0,0],shoulderL:[-14,0,158],elbowL:[-10,0,0]},
bat:{p:[-0.33,2.02,0.08],d:[-0.15,1,0.02],f:[0,0,1],one:true}},
{t:2.1,ease:'sine',p:{chest:[-15,2,0],head:[-32,3,0]}},
{t:2.6,ease:'sine',p:{spine:[0,0,0],chest:[-9,4,0],neck:[-4,0,0],head:[-15,6,0],shoulderL:[-28,0,150],elbowL:[-22,0,0]},
bat:{p:[-0.29,1.99,0.11],d:[0.04,1,0.06],f:[0.1,0,1],one:true}}
]},

receive_award:{dur:3.0,keys:[
{t:0,p:merge(REST_TORSO,REST_ARMS,REST_LEGS)},
{t:0.4,ease:'io',p:{chest:[-2,0,0],head:[-4,0,0],shoulderL:[-56,0,-8],elbowL:[-74,0,0],shoulderR:[-56,0,8],elbowR:[-74,0,0]}},
{t:1.1,ease:'sine',p:{head:[-6,10,0]}},
{t:1.5,ease:'o',p:{chest:[-10,0,0],neck:[-6,0,0],head:[-16,0,0],shoulderL:[-166,0,6],elbowL:[-16,0,0],
shoulderR:[-166,0,-6],elbowR:[-16,0,0]}},
{t:2.2,ease:'sine',p:{chest:[-12,6,0],head:[-18,8,0]}},
{t:3.0,ease:'sine',p:{chest:[-12,-6,0],head:[-18,-8,0]}}
]},

present:{dur:2.4,loop:true,keys:[
{t:0,p:merge(REST_TORSO,REST_LEGS,{shoulderR:[-60,0,-14],elbowR:[-110,0,0],handR:[0,0,0],shoulderL:[-30,0,40],elbowL:[-20,0,0],head:[-2,18,0]})},
{t:1.2,ease:'sine',p:{shoulderL:[-34,0,44],head:[-4,22,0],chest:[0,6,0]}}
]},





turntable:{dur:4.2,loop:true,breathe:true,keys:[
{t:0,ease:'sine',p:{hips:[0,3,1.6],spine:[1,0,0],chest:[1,-2,-0.6],head:[0,0,0],hipL:[-2,0,3],kneeL:[2,0,0],hipR:[-1,0,-4],kneeR:[5,0,0],
shoulderL:[2,0,10],elbowL:[-16,0,0],shoulderR:[2,0,-10],elbowR:[-16,0,0]},
bat:{p:[-0.24,0.86,0.14],d:[0.08,-1,0.3],f:[0.2,0,1],one:true}},
{t:2.1,ease:'sine',p:{hips:[0,-3,-1.6],chest:[1.5,2,0.6],hipL:[-1,0,4],kneeL:[5,0,0],hipR:[-2,0,-3],kneeR:[2,0,0],
shoulderL:[1,0,9],elbowL:[-18,0,0],shoulderR:[1,0,-9],elbowR:[-18,0,0]},
bat:{p:[-0.23,0.87,0.13],d:[0.06,-1,0.26],f:[0.26,0,1],one:true}}
]}
};


var CLIPS={},CLIP_NAMES=[];
(function compileAll(){
for(var name in CLIP_DEFS)compileDef(name,CLIP_DEFS[name]);
})();


function compileDef(name,d){
d.name=name;
d.loop= !!d.loop;
d.events=d.events||{};
if(d.fade===undefined){
if(d.events.contact!==undefined||name==='leave'||name==='duck'||name==='sway')d.fade=0.03;
else if(name==='backlift'||name==='trigger'||name==='bowl'||name==='throw'||name==='keeper_catch'||name==='dive')d.fade=0.1;
}
if(d.keys)d.compiled=compileKeys(d);
var c=CLIPS[name]||(CLIPS[name]={});
c.duration=d.dur;c.loop=d.loop;c.events=d.events;c.rootMotion= !!d.rootMotion;
c.keyTimes=d.keys?d.keys.map(function(k){return k.t;}):[];
if(CLIP_NAMES.indexOf(name)<0)CLIP_NAMES.push(name);
}


CLIP_DEFS.bowl.pinRelease=CLIP_DEFS.bowl_spin.pinRelease=true;
CLIP_DEFS.dive.reachCarry=true;
var PROC_O={bat:false,amp:0,ball:false,sad:false,shake:false};
function sampleClip(def,t,out,hasBat){
if(def.proc){
var po=def.procOpts,o=PROC_O;
o.bat=po&&po.bat!==undefined? !!po.bat: !!(hasBat&&def.batCarry);
o.amp=po&&po.amp?po.amp:0;
o.ball= !!(po&&po.ball);o.sad= !!(po&&po.sad);o.shake= !!(po&&po.shake);
return def.proc(t,def.dur,out,o);
}
return sampleKeys(def.compiled,t,def.dur,def.loop,out);
}



var ENUMS={
build:['thin','average','stocky','tall','heavy'],
headShape:['round','long','square','oval'],
hair:['bald','buzz','bowl','sidepart','long','bob','ponytail','mohawk','afro','mullet','curtains',
'undercut','curly','bun','receding','spiky','long_curly',


'high_pony','plait','top_bun','pixie',



'low_pony','long_braid','double_buns','crown_braid','box_braids','cornrows','afro_puff','half_up','waves',
'fringe_bob','sleek_bun','curly_pony'],
brows:['thick','thin','angry','worried','arched',

'thin_arch','soft_straight','rounded','high_arch','feathered','short_soft','tapered'],
facialHair:['none','stubble','goatee','mustache','beard','boxed','long_beard','chinstrap','handlebar'],
glasses:['none','square','round','shades','thick','aviators','sport','monocle'],
headwear:['none','cap','beanie','sunhat','umpire_hat','helmet','traffic_cone','headband'],
mouth:['flat','smirk','frown'],
helmetPattern:HELMET_PATTERNS
};
var FIELD_HEADWEAR=['none','cap','beanie','sunhat','traffic_cone','headband'];

var OWN_HEADWEAR=['cap','beanie','sunhat','traffic_cone','headband'];


var SKIN_TONES=['#F3D7C2','#F1C9A5','#E0AC80','#C68A5E','#8D5A3B','#5C3A26',
'#F7DECE','#EFC1A5','#E9BC95','#D49D71','#B47A50','#A0663F','#744629','#472A1B'];
var SKIN_NAMES=['porcelain','fair','tan','olive','brown','deep','pale','rosy','light','wheat','caramel','chestnut','umber','ebony'];
var HAIR_COLORS=['#3B2A1E','#1A1A1A','#B5532A','#D8B26A','#9C9C9C','#5A3A22','#C27543','#8C6A44','#6A6560','#DAD6CF'];
var HAIR_NAMES=['dark','black','ginger','blond','grey','mid','strawberry','sandy','pepper','white'];

var SKIN_NEAR={'#F3D7C2':['#F7DECE','#EFC1A5'],'#F1C9A5':['#EFC1A5','#E9BC95'],'#E0AC80':['#E9BC95','#D49D71'],
'#C68A5E':['#D49D71','#B47A50'],'#8D5A3B':['#A0663F','#744629'],'#5C3A26':['#744629','#472A1B']};
function namedPalette(names,hexes){var o={};for(var i=0;i<names.length;i++)o[names[i]]=hexes[i];return o;}
var DEFAULT_APPEARANCE={
skin:'#F1C9A5',height:1,build:'average',headShape:'round',hair:'sidepart',hairColor:'#3B2A1E',
brows:'thick',browColor:'#2A1C12',eyes:{size:1,lid:0.45,pupil:0.27,bloodshot:0,bags:0.3},
facialHair:'none',glasses:'none',headwear:'none',mouth:'flat'
};
function isHex(v){return typeof v==='string'&& /^#[0-9a-fA-F]{6}$/.test(v);}
function num(v,lo,hi,def){return(typeof v==='number'&&isFinite(v))?clamp(v,lo,hi):def;}
function oneOf(v,list,def){return list.indexOf(v)>=0?v:def;}
function browFor(hairHex){return shade(hairHex,0.68);}


function normalizeAppearance(src){
src=src||{};
var d=DEFAULT_APPEARANCE,e=src.eyes||{},de=d.eyes;
var hc=isHex(src.hairColor)?src.hairColor:d.hairColor;
var out={
skin:isHex(src.skin)?src.skin:d.skin,
height:num(src.height,0.88,1.15,src.build==='tall'?1.07:d.height),
build:oneOf(src.build,ENUMS.build,d.build),
headShape:oneOf(src.headShape,ENUMS.headShape,d.headShape),
hair:oneOf(src.hair,ENUMS.hair,d.hair),
hairColor:hc,
brows:oneOf(src.brows,ENUMS.brows,d.brows),
browColor:isHex(src.browColor)?src.browColor:browFor(hc),
eyes:{
size:num(e.size,0.8,1.25,de.size),
lid:num(e.lid,0,1,de.lid),
pupil:num(e.pupil,0.15,0.45,de.pupil),
bloodshot:num(e.bloodshot,0,1,de.bloodshot),
bags:num(e.bags,0,1,de.bags)
},
facialHair:oneOf(src.facialHair,ENUMS.facialHair,d.facialHair),
glasses:oneOf(src.glasses,ENUMS.glasses,d.glasses),
headwear:oneOf(src.headwear,ENUMS.headwear,d.headwear),
mouth:oneOf(src.mouth,ENUMS.mouth,d.mouth)
};
if(FIELD_HEADWEAR.indexOf(src.fieldHeadwear)>=0)out.fieldHeadwear=src.fieldHeadwear;

if(typeof src.age==='number'&&isFinite(src.age))out.age=clamp(Math.round(src.age),10,90);
if(typeof src.genes==='number'&&isFinite(src.genes))out.genes=src.genes>>>0;
if(src.lines>0)out.lines=clamp(Math.round(+src.lines),0,3);
if(src.temples>0)out.temples=clamp(+src.temples,0,1);
if(src.recede>0)out.recede=clamp(+src.recede,0,1);
if(src.keepLook===true)out.keepLook=true;
if(src.g==='f')out.g='f';

if(src.zinc&&typeof src.zinc==='object')out.zinc={color:isHex(src.zinc.color)?src.zinc.color:'#F4F1EA',style:clamp(Math.round(+src.zinc.style||0),0,2)};

if(isHex(src.hatColor))out.hatColor=src.hatColor;
var hm=src.helmet;
var nov=hm&&typeof hm==='object'&&typeof hm.novelty==='string'&&Object.prototype.hasOwnProperty.call(NOVELTY_HELMETS,hm.novelty)?hm.novelty:null;
if(hm&&typeof hm==='object'&&(isHex(hm.color)||HELMET_PATTERNS.indexOf(hm.pattern)>0||nov)){
out.helmet={pattern:oneOf(hm.pattern,HELMET_PATTERNS,'plain')};
if(isHex(hm.color))out.helmet.color=hm.color;
if(isHex(hm.accent))out.helmet.accent=hm.accent;

if(nov)out.helmet.novelty=nov;
}
return out;
}











var AGE={on:true};
var AGE_GREY='#9C9C9C',AGE_WHITE='#DAD6CF';

var AGE_SHORT={buzz:1,bowl:1,sidepart:1,curtains:1,undercut:1,spiky:1,mullet:1,mohawk:1,curly:1};
var AGE_GREYS={'#9C9C9C':1,'#6A6560':1,'#DAD6CF':1},AGE_YOUNG=['#3B2A1E','#1A1A1A','#5A3A22','#8C6A44','#3B2A1E','#5A3A22'];
var BUILD_UP={thin:'average',average:'stocky',stocky:'heavy',tall:'tall',heavy:'heavy'};

function geneOf(g,k){
var x=(g^Math.imul(k+1,0x9E3779B1))>>>0;
x=Math.imul(x^(x>>>16),0x85EBCA6B)>>>0;
x=Math.imul(x^(x>>>13),0xC2B2AE35)>>>0;
return((x^(x>>>16))>>>0)/4294967296;
}

function lookGenes(a){
return typeof a.genes==='number'?a.genes>>>0:U.hashString([a.skin,a.headShape,a.hair,a.hairColor,a.brows,a.facialHair,
a.mouth,a.eyes.size,a.eyes.pupil,a.build].join('|'))>>>0;
}

function greyHair(hc,g){
return g<=0?hc:g<0.75?mix(hc,AGE_GREY,g/0.75):mix(AGE_GREY,AGE_WHITE,(g-0.75)/0.25);
}





function agedAppearance(a){
if(typeof a.age!=='number')return a;
var out={},k;
for(k in a)if(k!=='age'&&k!=='genes'&&k!=='keepLook')out[k]=a[k];
out.eyes={};
for(k in a.eyes)out.eyes[k]=a.eyes[k];
if(!AGE.on||a.keepLook===true)return out;
var age=a.age,g=lookGenes(a);
if(age<18){
out.height=Math.max(0.9,a.height-0.06);
out.build=a.build==='stocky'||a.build==='heavy'?'average':'thin';
out.headShape='round';
out.facialHair='none';

out.eyes.bags=0;

if(AGE_GREYS[a.hairColor.toUpperCase()]){out.hairColor=AGE_YOUNG[Math.floor(geneOf(g,6)*AGE_YOUNG.length)];out.browColor=browFor(out.hairColor);}
return out;
}
if(age<30)return out;
var y=Math.min(65,Math.floor(age/5)*5)+2;


var since=y-(30+geneOf(g,0)*10),grey=clamp((since-1)/22,0,1);
if(since>0){
var tp=Math.round(clamp(since/4,0,1)*(1-grey*0.8)*4)/4;
if(tp>0)out.temples=tp;
if(grey>0){
out.hairColor=greyHair(a.hairColor,grey);
out.browColor=mix(a.browColor,AGE_GREY,grey*0.6);
}
}


var gh=geneOf(g,1),st=a.hair,rc=0;

if(a.g==='f'){}else if(HAIR_STYLES[st]&&st!=='receding'){
if(gh<0.3){
var go=30+gh/0.3*8;
rc=clamp((y-go)/12,0,1);
if(AGE_SHORT[st]){if(y>=go+20)out.hair='bald';else if(y>=go+10)out.hair='receding';}
}else if(gh<0.55){
rc=y>=45?clamp((y-42)/16,0,0.6):0;
if(AGE_SHORT[st]&&y>=57)out.hair='receding';
}else if(y>=55)rc=0.25;
if(out.hair===st&&rc>0)out.recede=Math.round(rc*8)/8;
}else if(st==='receding'&&gh<0.3&&y>=50)out.hair='bald';

var la=35+Math.round((geneOf(g,4)-0.5)*8);
var ln=y>=la+20?3:y>=la+10?2:y>=la?1:0;
if(ln>0)out.lines=ln;

if(y>=42)out.eyes.lid=clamp(a.eyes.lid+(y-37)*0.006,0,1);
out.eyes.bags=Math.max(a.eyes.bags,Math.round(clamp((y-32)/35,0,1)*(a.g==='f'?0.4:0.7)*20)/20);
var gw=geneOf(g,2);
if(a.g==='f'){if(gw<0.5&&y>=42&&a.build==='thin')out.build='average';}
else{
if(gw<0.7&&y>=37)out.build=BUILD_UP[a.build];
if(gw<0.35&&y>=52)out.build=BUILD_UP[out.build];
}

var gg=geneOf(g,3);
if(a.glasses==='none'&&gg<0.45&&y>=47)out.glasses=gg<0.2?'round':'square';
return out;
}

function mergeAppearance(base,over){
var out={},k;
for(k in base)out[k]=base[k];
out.eyes={};
for(k in base.eyes)out.eyes[k]=base.eyes[k];
if(over){
for(k in over){
if(!Object.prototype.hasOwnProperty.call(over,k)||over[k]===undefined||over[k]===null)continue;
if(k==='eyes'){
if(typeof over.eyes==='object')for(var j in over.eyes)if(over.eyes[j]!==undefined)out.eyes[j]=over.eyes[j];
}else if(k==='helmet'&&typeof over.helmet==='object'){
var hm={},h;
if(base.helmet)for(h in base.helmet)hm[h]=base.helmet[h];
for(h in over.helmet)if(over.helmet[h]!==undefined)hm[h]=over.helmet[h];
out.helmet=hm;
}else out[k]=over[k];
}
if(isHex(over.hairColor)&& !isHex(over.browColor))out.browColor=browFor(over.hairColor);
}
return normalizeAppearance(out);
}





function randomAppearance(rng,overrides,weights){
var R=makeRand(typeof rng==='number'?U.makeRng(rng):rng);
var wSkin=weights?pairsOf(weights.skin):null,wHair=weights?pairsOf(weights.hair):null;
var hc=wHair?R.weighted(wHair):R.weighted([[HAIR_COLORS[0],3],[HAIR_COLORS[1],2],[HAIR_COLORS[2],1.1],[HAIR_COLORS[3],1.2],[HAIR_COLORS[4],0.8],[HAIR_COLORS[5],2.2]]);
var hair=R.weighted([['bald',0.8],['buzz',1.5],['bowl',1.3],['sidepart',1.6],['long',1.1],['bob',0.8],['ponytail',0.7],
['mohawk',0.3],['afro',0.5],['mullet',0.8],['curtains',1.3]]);
var longHair=hair==='long'||hair==='bob'||hair==='ponytail';
var red=R.chance(0.3)?R.range(0.2,0.75):0;
var a={
skin:wSkin?R.weighted(wSkin):R.weighted([[SKIN_TONES[0],1.4],[SKIN_TONES[1],2.6],[SKIN_TONES[2],2.2],[SKIN_TONES[3],1.4],[SKIN_TONES[4],1.1],[SKIN_TONES[5],0.8]]),
height:Math.round(R.range(0.95,1.07)*1000)/1000,
build:R.weighted([['thin',3],['average',4],['stocky',2.4]]),
headShape:R.weighted([['round',3],['long',2.2],['square',1.8]]),
hair:hair,
hairColor:hc,
brows:R.weighted([['thick',4],['thin',1.1],['angry',1.6],['worried',1.6]]),
browColor:browFor(hc),
eyes:{
size:Math.round(R.range(0.93,1.12)*100)/100,
lid:Math.round(R.range(0.34,0.6)*100)/100,
pupil:Math.round(R.range(0.22,0.32)*100)/100,
bloodshot:Math.round(red*100)/100,
bags:Math.round(R.range(0.1,0.65)*100)/100
},
facialHair:longHair?R.weighted([['none',9],['stubble',1]]):
R.weighted([['none',4.5],['stubble',2],['goatee',1],['mustache',1.2],['beard',0.9]]),
glasses:R.weighted([['none',8],['square',1.3],['round',0.8],['shades',0.3]]),
headwear:'none',
mouth:R.weighted([['flat',6],['smirk',1.5],['frown',1.5]])
};

var x0=R.f(),x1=R.f(),x2=R.f(),x3=R.f(),x4=R.f();
a.hair=swapFor(a.hair,NEW_HAIR,x0);
a.facialHair=swapFor(a.facialHair,NEW_FACIAL,x1);
if(a.build==='thin'&&x2<0.3){a.build='tall';a.height=Math.min(1.12,Math.round((a.height+0.045)*1000)/1000);}
else if(a.build==='stocky'&&x2<0.3)a.build='heavy';
if(!wSkin&&x3<0.45&&SKIN_NEAR[a.skin])a.skin=SKIN_NEAR[a.skin][x4<0.5?0:1];
return mergeAppearance(a,overrides);
}

function pairsOf(w){
if(!w||typeof w!=='object')return null;
var out=[];
for(var k in w)if(Object.prototype.hasOwnProperty.call(w,k)&&isHex(k)&&w[k]>0)out.push([k,+w[k]]);
return out.length?out:null;
}

var NEW_HAIR={buzz:[['spiky',0.2],['undercut',0.16]],sidepart:[['undercut',0.2],['receding',0.1]],bald:[['receding',0.35]],
bowl:[['curly',0.25]],long:[['long_curly',0.25],['bun',0.12]],ponytail:[['bun',0.3]],afro:[['curly',0.3]],curtains:[['undercut',0.1]]};
var NEW_FACIAL={beard:[['boxed',0.35],['long_beard',0.12]],stubble:[['chinstrap',0.12]],mustache:[['handlebar',0.25]],goatee:[['boxed',0.1]]};
function swapFor(v,table,u){
var opts=table[v];
if(!opts)return v;
for(var i=0;i<opts.length;i++){if(u<opts[i][1])return opts[i][0];u-=opts[i][1];}
return v;
}


function appearanceFor(player,team){
if(!player)return randomAppearance(Math.random);
var seed=typeof player.seed==='number'?player.seed:U.hashString(String(player.name||'anon'));
var look=player.look||null;
var over=look;


var shaven= !(look&&look.facialHair!==undefined)&& !!(TC.Pron&&TC.Pron.female(player));
if(team&&team.kit&&team.kit.vest&&(!look||look.facialHair===undefined)){

over=mergeAppearance(randomAppearance(U.makeRng(seed^0x5bd1e995)),look);
if(U.makeRng(seed)()<0.45&& !shaven)over.facialHair='mustache';
}
var app=randomAppearance(U.makeRng(seed),over);
if(shaven)app.facialHair='none';


if(TC.Pron&&TC.Pron.female(player)&&TC.WomenLook){
if(look&&look.hair!==undefined)TC.WomenLook.mark(app);
else app=normalizeAppearance(TC.WomenLook.apply(app,'qp:'+seed));
}
return app;
}


function resolveKit(kit,role){
if(role==='umpire'){
var u={},k;
for(k in UMPIRE_KIT)u[k]=UMPIRE_KIT[k];



if(kit){
for(k in kit)if(isHex(kit[k]))u[k]=kit[k];
if(UMP_STYLES.indexOf(kit.style)>=0)u.style=kit.style;
}
return u;
}
var out={};
for(var n in DEFAULT_KIT)out[n]=DEFAULT_KIT[n];
if(kit)for(var m in kit)if(isHex(kit[m]))out[m]=kit[m];
if(kit&&KIT_DESIGNS.indexOf(kit.design)>=0)out.design=kit.design;
if(kit&&kit.outfit&&typeof kit.outfit==='object')out.outfit=normOutfit(kit.outfit);
if(!out.shoe)out.shoe=SHOE;
if(kit&&kit.bat&&typeof kit.bat==='object')out.bat=kit.bat;
if(kit&&typeof kit.code==='string'&&kit.code.trim())out.code=kit.code.trim().slice(0,8);
else if(kit&&typeof kit.short==='string'&&kit.short.trim())out.code=kit.short.trim().slice(0,8);
if(kit&&kit.shirtNo!==undefined&&kit.shirtNo!==null&&kit.shirtNo!=='')out.shirtNo=kit.shirtNo;
if(kit&&typeof kit.shirtName==='string'&&kit.shirtName.trim())out.shirtName=kit.shirtName.trim().toUpperCase().slice(0,14);
return out;
}
function headwearFor(a,role,opts,kit){
if(opts&&opts.headwear!==undefined&&ENUMS.headwear.indexOf(opts.headwear)>=0)return opts.headwear;
if(kit&&kit.outfit&&role!=='umpire')return kit.outfit.hat;
var own=a.headwear;
if(role==='batter')return'helmet';
if(role==='umpire')return'umpire_hat';
if(role==='keeper')return a.fieldHeadwear||(own==='cap'||own==='sunhat'||own==='helmet'||own==='traffic_cone'?own:'cap');
if(role==='bowler')return a.fieldHeadwear||(OWN_HEADWEAR.indexOf(own)>=0?own:'none');
if(a.fieldHeadwear)return a.fieldHeadwear;
return OWN_HEADWEAR.indexOf(own)>=0?own:'none';
}

function hatColour(hw,kit,a){
if(hw==='helmet')return(a&&a.helmet&&a.helmet.color)||kit.helmet;
if(kit&&kit.umpHat&&hw!=='none')return kit.umpHat;
if(hw==='umpire_hat')return'#F3F1EA';
if(a&&a.hatColor&&hw!=='none')return a.hatColor;
if(hw==='traffic_cone')return CONE_ORANGE;
if(hw==='headband')return'#F2F0E8';
if(hw==='beanie')return shade(kit.cap,0.88);
if(hw==='sunhat')return mix(kit.cap,'#F1EAD6',0.62);
return kit.cap;
}


var JOINT_PARENT={
hips:null,spine:'hips',chest:'spine',neck:'chest',head:'neck',
shoulderL:'chest',elbowL:'shoulderL',handL:'elbowL',shoulderR:'chest',elbowR:'shoulderR',handR:'elbowR',
hipL:'hips',kneeL:'hipL',footL:'kneeL',hipR:'hips',kneeR:'hipR',footR:'kneeR'
};
var DEFAULT_IDLE={batter:'idle',bowler:'idle',fielder:'idle',keeper:'keeper_crouch',umpire:'umpire_idle'};
var ROLES=['batter','bowler','fielder','keeper','umpire'];

var EXPRESSIONS={
neutral:{lid:0,pupil:1,head:0,gaze:0},
happy:{lid:0.06,pupil:1,head: -2,gaze:0.02},
shocked:{lid: -1,pupil:0.62,head: -4,gaze:0.04},
sad:{lid: -0.1,pupil:1,head:13,gaze:0.1},
smug:{lid:0.15,pupil:1,head: -5,gaze: -0.17}
};
var LID_TILT={thick:0,thin:0,angry:7,worried: -6};

var _qa=new THREE.Quaternion(),_qb=new THREE.Quaternion(),_qc=new THREE.Quaternion(),_qd=new THREE.Quaternion();
var _qe=new THREE.Quaternion(),_qf=new THREE.Quaternion();
var _va=new THREE.Vector3(),_vb=new THREE.Vector3(),_vc=new THREE.Vector3(),_vd=new THREE.Vector3();
var _ve=new THREE.Vector3(),_vf=new THREE.Vector3(),_vg=new THREE.Vector3(),_vh=new THREE.Vector3();
var _vx=new THREE.Vector3(),_vy=new THREE.Vector3(),_vz=new THREE.Vector3();
var _mA=new THREE.Matrix4(),_eA=new THREE.Euler();
var _pc=new THREE.Vector3(),_qcw=new THREE.Quaternion();
var _vk=new THREE.Vector3(),_vl=new THREE.Vector3(),_qk=new THREE.Quaternion(),_ql=new THREE.Quaternion();
var X_AXIS=new THREE.Vector3(1,0,0);
















var ARM_SOFT=0.94,POLE_FALL=0.06;
function solveTwoBone(S,W,pole,a,b,qUpper,qElbow,soft){
var nx=W.x-S.x,ny=W.y-S.y,nz=W.z-S.z,d=Math.sqrt(nx*nx+ny*ny+nz*nz),k;
if(d<1e-6){nx=0;ny= -1;nz=0;d=1e-6;}else{k=1/d;nx*=k;ny*=k;nz*=k;}
var L=a+b,ds=L*ARM_SOFT,dc=d;
if(soft>0&&d>ds){var sd=ds+(L-ds)*(1-Math.exp((ds-d)/(L-ds)));dc=d+(sd-d)*(soft<1?soft:1);}
var lo=Math.abs(a-b)+1e-3,hi=L-1e-4;
dc=dc<lo?lo:dc>hi?hi:dc;
var cosA=(a*a+dc*dc-b*b)/(2*a*dc);
cosA=cosA< -1? -1:cosA>1?1:cosA;
var sinA=Math.sqrt(Math.max(0,1-cosA*cosA));
var mx=pole[0],my=pole[1],mz=pole[2],p2=mx*mx+my*my+mz*mz;
var md=mx*nx+my*ny+mz*nz;
mx+=nx* -md;my+=ny* -md;mz+=nz* -md;
var m2=mx*mx+my*my+mz*mz;
if(m2<POLE_FALL*POLE_FALL*p2){

k=1/(Math.sqrt(p2)||1);mx*=k;my*=k;mz*=k;
var ml=Math.sqrt(m2)*k;
var gx=nx*nz,gy=ny*nz,gz= -1+nz*nz,gl=Math.sqrt(gx*gx+gy*gy+gz*gz);
if(gl<0.2){gx=1-nx*nx;gy= -ny*nx;gz= -nz*nx;gl=Math.sqrt(gx*gx+gy*gy+gz*gz)||1;}
var fw=1-ml/POLE_FALL;fw=fw*fw*(3-2*fw)/gl;
mx+=gx*fw;my+=gy*fw;mz+=gz*fw;
}
if(mx*mx+my*my+mz*mz<1e-8){mx=1-nx*nx;my= -ny*nx;mz= -nz*nx;}
k=1/(Math.sqrt(mx*mx+my*my+mz*mz)||1);mx*=k;my*=k;mz*=k;
var ux=nx*cosA,uy=ny*cosA,uz=nz*cosA;
ux+=mx*sinA;uy+=my*sinA;uz+=mz*sinA;
k=1/(Math.sqrt(ux*ux+uy*uy+uz*uz)||1);ux*=k;uy*=k;uz*=k;
var wx=S.x+nx*dc,wy=S.y+ny*dc,wz=S.z+nz*dc;
var fx=wx-S.x,fy=wy-S.y,fz=wz-S.z;
fx+=ux* -a;fy+=uy* -a;fz+=uz* -a;
k=1/(Math.sqrt(fx*fx+fy*fy+fz*fz)||1);fx*=k;fy*=k;fz*=k;
var mu=mx*ux+my*uy+mz*uz;
var zx=(mx+ux* -mu)* -1,zy=(my+uy* -mu)* -1,zz=(mz+uz* -mu)* -1;
if(zx*zx+zy*zy+zz*zz<1e-8){zx=ux* -uz;zy=uy* -uz;zz=1+uz* -uz;}
k=1/(Math.sqrt(zx*zx+zy*zy+zz*zz)||1);zx*=k;zy*=k;zz*=k;
var yx=ux* -1,yy=uy* -1,yz=uz* -1;
var xx=yy*zz-yz*zy,xy=yz*zx-yx*zz,xz=yx*zy-yy*zx;
k=1/(Math.sqrt(xx*xx+xy*xy+xz*xz)||1);xx*=k;xy*=k;xz*=k;

var tr=xx+yy+zz,qs;
if(tr>0){qs=0.5/Math.sqrt(tr+1);qUpper._w=0.25/qs;qUpper._x=(yz-zy)*qs;qUpper._y=(zx-xz)*qs;qUpper._z=(xy-yx)*qs;}
else if(xx>yy&&xx>zz){qs=2*Math.sqrt(1+xx-yy-zz);qUpper._w=(yz-zy)/qs;qUpper._x=0.25*qs;qUpper._y=(yx+xy)/qs;qUpper._z=(zx+xz)/qs;}
else if(yy>zz){qs=2*Math.sqrt(1+yy-xx-zz);qUpper._w=(zx-xz)/qs;qUpper._x=(yx+xy)/qs;qUpper._y=0.25*qs;qUpper._z=(zy+yz)/qs;}
else{qs=2*Math.sqrt(1+zz-xx-yy);qUpper._w=(xy-yx)/qs;qUpper._x=(zx+xz)/qs;qUpper._y=(zy+yz)/qs;qUpper._z=0.25*qs;}
qUpper._onChangeCallback();

var half= -Math.max(0,Math.atan2(fx*zx+fy*zy+fz*zz,fx*ux+fy*uy+fz*uz))/2,hs=Math.sin(half);
qElbow._x=hs;qElbow._y=0*hs;qElbow._z=0*hs;qElbow._w=Math.cos(half);
qElbow._onChangeCallback();
}

var SOLE_TOE_Z=0.175,SOLE_HEEL_Z= -0.085,FOOT_BALL_Z=0.15;
var LEG_REACH=0.992;
var _legT=[new THREE.Vector3(),new THREE.Vector3()],_legQ=[new THREE.Quaternion(),new THREE.Quaternion()];
var _vkn=new THREE.Vector3();





function solveTwoBoneLeg(S,W,pole,a,b,qUpper,qKnee){
var nx=W.x-S.x,ny=W.y-S.y,nz=W.z-S.z,d=Math.sqrt(nx*nx+ny*ny+nz*nz),k;
if(d<1e-6){nx=0;ny= -1;nz=0;d=1e-6;}else{k=1/d;nx*=k;ny*=k;nz*=k;}
var lo=Math.abs(a-b)+1e-3,hi=a+b-1e-4,dc=d<lo?lo:d>hi?hi:d;
var cosA=(a*a+dc*dc-b*b)/(2*a*dc);
cosA=cosA< -1? -1:cosA>1?1:cosA;
var sinA=Math.sqrt(Math.max(0,1-cosA*cosA));
var mx=pole.x,my=pole.y,mz=pole.z,md=mx*nx+my*ny+mz*nz;
mx+=nx* -md;my+=ny* -md;mz+=nz* -md;
if(mx*mx+my*my+mz*mz<1e-8){mx=nx* -nz;my=ny* -nz;mz=1+nz* -nz;}
k=1/(Math.sqrt(mx*mx+my*my+mz*mz)||1);mx*=k;my*=k;mz*=k;
var ux=nx*cosA,uy=ny*cosA,uz=nz*cosA;
ux+=mx*sinA;uy+=my*sinA;uz+=mz*sinA;
k=1/(Math.sqrt(ux*ux+uy*uy+uz*uz)||1);ux*=k;uy*=k;uz*=k;
var fx=nx*dc,fy=ny*dc,fz=nz*dc;
fx+=ux* -a;fy+=uy* -a;fz+=uz* -a;
k=1/(Math.sqrt(fx*fx+fy*fy+fz*fz)||1);fx*=k;fy*=k;fz*=k;
var mu=mx*ux+my*uy+mz*uz;
var zx=mx+ux* -mu,zy=my+uy* -mu,zz=mz+uz* -mu;
if(zx*zx+zy*zy+zz*zz<1e-8){zx=ux* -uz;zy=uy* -uz;zz=1+uz* -uz;}
k=1/(Math.sqrt(zx*zx+zy*zy+zz*zz)||1);zx*=k;zy*=k;zz*=k;
var yx=ux* -1,yy=uy* -1,yz=uz* -1;
var xx=yy*zz-yz*zy,xy=yz*zx-yx*zz,xz=yx*zy-yy*zx;
k=1/(Math.sqrt(xx*xx+xy*xy+xz*xz)||1);xx*=k;xy*=k;xz*=k;

var tr=xx+yy+zz,qs;
if(tr>0){qs=0.5/Math.sqrt(tr+1);qUpper._w=0.25/qs;qUpper._x=(yz-zy)*qs;qUpper._y=(zx-xz)*qs;qUpper._z=(xy-yx)*qs;}
else if(xx>yy&&xx>zz){qs=2*Math.sqrt(1+xx-yy-zz);qUpper._w=(yz-zy)/qs;qUpper._x=0.25*qs;qUpper._y=(yx+xy)/qs;qUpper._z=(zx+xz)/qs;}
else if(yy>zz){qs=2*Math.sqrt(1+yy-xx-zz);qUpper._w=(zx-xz)/qs;qUpper._x=(yx+xy)/qs;qUpper._y=0.25*qs;qUpper._z=(zy+yz)/qs;}
else{qs=2*Math.sqrt(1+zz-xx-yy);qUpper._w=(xy-yx)/qs;qUpper._x=(zx+xz)/qs;qUpper._y=(zy+yz)/qs;qUpper._z=0.25*qs;}
qUpper._onChangeCallback();
var half=Math.max(0,Math.atan2(-(fx*zx+fy*zy+fz*zz),fx*ux+fy*uy+fz*uz))/2,hs=Math.sin(half);
qKnee._x=hs;qKnee._y=0*hs;qKnee._z=0*hs;qKnee._w=Math.cos(half);
qKnee._onChangeCallback();
}


var BLINK_CLOSE=0.05,BLINK_HOLD=0.025,BLINK_OPEN=0.06;

function Character(appearance,opts){
opts=opts||{};
var self=this;


this.wantVisible=true;
this.standingBack=false;
this.offscreen=false;
this._skipDt=0;
this._batStyle=null;
this._poseDirty=true;
this._skelDirty=true;
this._worldValid=false;
this._lastWorld=new THREE.Matrix4();
this._faceLite=false;
this._shadowCulled=false;
this._pupilTpl=null;this._pupilTplK=NaN;
this._opts=copyOpts(opts);
this._geos=[];
this._held={};
this.meshes=[];
this._detail=0;
this._faceOn=true;
this._glow=null;
this._spin=0;
this.proxy=null;
this._matGen= -1;
this._blobS=1;
this._blobLayer=null;
this._blobOnAdded=null;
this._rateTick=0;this._rateDt=0;
this._lodFloor=0;
this._faceAway=false;
this._proxyGeos={};this._proxyKeys=[];
this._building=false;
this._useProxy=opts.proxy!==false;
this._proxyDelay=0;


var root=this.root=new THREE.Group();
root.userData.character=this;
root.updateMatrixWorld=function(){self._updateWorld();};
var body=this.body=new THREE.Group();
body._tcPosed=true;
root.add(body);
var J=this.J={};
this._jointArr=[];
JOINTS.forEach(function(name){
var g=new THREE.Group();
g.name=name;
g.quaternion._onChange(NO_EULER_SYNC);
J[name]=g;
self._jointArr.push(g);
});
JOINTS.forEach(function(name){
var p=JOINT_PARENT[name];
(p?J[p]:body).add(J[name]);
});
J.hips.position.set(0,RIG.hipsY,0);
J.spine.position.set(0,RIG.spineY,0);
J.chest.position.set(0,RIG.chestY,0);
J.neck.position.set(0,RIG.neckY,0);
J.head.position.set(0,RIG.headY,0);
J.head.scale.setScalar(RIG.headScale);
J.elbowL.position.set(0,-RIG.upperArm,0);J.elbowR.position.set(0,-RIG.upperArm,0);
J.handL.position.set(0,-RIG.lowerArm,0);J.handR.position.set(0,-RIG.lowerArm,0);
J.kneeL.position.set(0,-RIG.upperLeg,0);J.kneeR.position.set(0,-RIG.upperLeg,0);
J.footL.position.set(0,-RIG.lowerLeg,0);J.footR.position.set(0,-RIG.lowerLeg,0);
this.batPivot=new THREE.Group();
this.batPivot.quaternion._onChange(NO_EULER_SYNC);
this.batPivot.name='bat';
this._batAnchor= -1;
this._gloveR=new THREE.Quaternion();this._gloveL=new THREE.Quaternion();this._gloveRB=new THREE.Quaternion();
this._shOff=false;


this._pose=new Pose();
this._sample=new Pose();
this._fadeFrom=new Pose();
this._fade={t:0,dur:0};
this._fadeK=1;
this._fadeInit=false;this._fadePrev=new Float32Array(NJ*4);
this._xf={on:false,st:null,q:new Float32Array(24),bq:new THREE.Quaternion(),bp:new THREE.Vector3(),sg:new Int8Array(7),pv:new Float32Array(28)};
this._state=null;
this._frozen=false;
this._heldBall=false;
this._fingerMask=0;
this._evq=[];
this._evPose=new Pose();



this._renders=0;

this._disp={st:null,frame: -1,frameT:0.5,lastT:0.5,shown:0.5,D:0.5,mode:0,pinFrame: -1,inb:false,shownCe:false,
done:false,lag:0.5,zero:false,held:0,counted:false};
this._shotFx=null;
this._turn={armed:false,on:false,yaw0:0,off:0,t:0,dur:0.24,min:0.3,run:false};
this._lock={on:0,t:0,at:[new THREE.Vector3(),new THREE.Vector3()]};
this._shownYaw=0;


this._bowlFx=null;
this._rel={st:null,frame: -1,frameT:0.5,lastT:0.5,pin: -1,lag:0.5,D:0.5};
this._reach=null;
this._breW=0;this._breFrom=0;
this._swv=null;
this._glv=null;
this._koDir=new Float32Array(6);this._koDirF=[-9,-9];
this._koEnv=new Float32Array(2);this._koKind=[0,0];

this._build(appearance,this._opts);

var seedRng=this._rng;
this._time=seedRng()*10;

this._expr='neutral';
this._lidC=this.appearance.eyes.lid;
this._pupilScale=1;
this._headAdd=0;
this._blinkT=0.8+seedRng()*3;
this._blinkPhase= -1;
this._diverge=(seedRng()*5)*DEG;
this._gaze=[0,0,0,0];
this._gazeWritten=[NaN,NaN,NaN,NaN,NaN];
this._idleGaze=[0,-0.05];
this._idleT=0.5+seedRng()*2;
this._lookPoint=new THREE.Vector3();
this._lookRef=null;
this._hasLook=false;
this._lookW=0;
this._lidAngle=0;
this._writeFeatures('neutral');


this._move=null;
this._yawTarget=null;

this.play(DEFAULT_IDLE[this.role]||'idle',{fade:0});
this.update(0);
this._updateFace(0,true);
}
function copyOpts(o){var c={};if(o)for(var k in o)if(Object.prototype.hasOwnProperty.call(o,k))c[k]=o[k];return c;}










var OBJ_UPDATE_WORLD=THREE.Object3D.prototype.updateMatrixWorld;






function NO_EULER_SYNC(){}
function sameMatrix(a,b){
for(var i=0;i<16;i++)if(a[i]!==b[i])return false;
return true;
}



function worldVisible(o){
var kids=o.children,mw=o.matrixWorld;
for(var i=0;i<kids.length;i++){
var c=kids[i];
if(!c.visible&& !c._tcPosed){c.matrixWorldNeedsUpdate=true;continue;}
if(c.updateMatrixWorld!==OBJ_UPDATE_WORLD){c.updateMatrixWorld(true);continue;}
if(c.matrixAutoUpdate)c.updateMatrix();
c.matrixWorld.multiplyMatrices(mw,c.matrix);
c.matrixWorldNeedsUpdate=false;
if(c.children.length)worldVisible(c);
}
}





Character.prototype._jointsDraw=function(){
if(!this.proxy|| !this.proxy.visible)return true;
var ms=this.meshes;
for(var i=0;i<ms.length;i++)if(ms[i].visible)return true;
return!!(this.glowMesh&&this.glowMesh.visible);
};
Character.prototype._updateWorld=function(){
var root=this.root;
this._renders++;
this._shownYaw=root.rotation.y;
if(root.matrixAutoUpdate)root.updateMatrix();
if(root.parent===null)root.matrixWorld.copy(root.matrix);
else root.matrixWorld.multiplyMatrices(root.parent.matrixWorld,root.matrix);
root.matrixWorldNeedsUpdate=false;




var jd=this._jointsDraw();
if(this.body.visible!==jd)this.body.visible=jd;
if(!this._poseDirty&&this._worldValid&&sameMatrix(root.matrixWorld.elements,this._lastWorld.elements))return;
worldVisible(root);
this._poseDirty=false;
this._lastWorld.copy(root.matrixWorld);
this._worldValid=true;
this._skelDirty=true;
};


Character.prototype._hold=function(g){
var k=g&&g.userData&&g.userData.key;
if(k&& !this._held[k]){this._held[k]=g;retainGeo(g);}
return g;
};
Character.prototype._addMesh=function(parent,geo,shadow,material,big){
var m=new THREE.Mesh(this._hold(geo),material||bodyMaterial());
m.castShadow=this._castShadow&&shadow!==false;
m.userData.shadowCaster=shadow!==false;
m.userData.bigPart= !!big;
m.receiveShadow=false;
m.matrixAutoUpdate=false;
m.updateMatrix();
parent.add(m);
this.meshes.push(m);
return m;
};





Character.prototype._build=function(appearance,opts){
var a0=normalizeAppearance(appearance),a=agedAppearance(a0);
var role=oneOf(opts.role,ROLES,'fielder');
var kit=resolveKit(opts.kit,role);
var bd=BUILDS[a.build]||BUILDS.average;
var L=faceLayout(a);
var hw=headwearFor(a,role,opts,kit),hatCol=hatColour(hw,kit,a);
var J=this.J,q=opts.quality,dress=dressFor(a,role,kit);
if(!this._rng)this._rng=U.makeRng(typeof opts.seed==='number'?opts.seed:U.hashString(JSON.stringify(a)));

this._building=true;
this._matGen=MAT.gen;
this.heldHelmet=null;this._helmetOff=false;this._helmetKeep=null;this._helmetPrep=null;
this._propMesh=null;this._propKind=null;
this.appearance=a;
this._lookBase=a0;
this.role=role;
this.kit=kit;
this.headwear=hw;
this.hasBat=role==='batter'&&opts.bat!==false;
this.autoBall=opts.autoBall!==undefined? !!opts.autoBall:role==='bowler';

this._rimOpt=opts.rim!==undefined;
this._rim=this._rimSet!==undefined?this._rimSet:opts.rim!==undefined? !!opts.rim:rimDefault(role);
this._quality=q;
this._L=L;
this._res=resFor(q);
this._pupilTpl=null;this._pupilTplK=NaN;
this._bd=bd;
this._sx=RIG.shoulderX*bd.w;
this._hx=RIG.hipX*Math.sqrt(bd.w*bd.belly);
this._castShadow=opts.castShadow!==undefined? !!opts.castShadow:q!=='low';
this.root.name='Character:'+role;
this.body.scale.setScalar(a.height);
J.shoulderL.position.set(this._sx,RIG.shoulderY,0);
J.shoulderR.position.set(-this._sx,RIG.shoulderY,0);
J.hipL.position.set(this._hx,RIG.hipY,0);
J.hipR.position.set(-this._hx,RIG.hipY,0);


var umpire=role==='umpire',pads=dress.pads;
var handKind=dress.hand;
this._handKind=handKind;
var vest=dress.vest;

var self=this;
this._lod=[];
function part(parent,make,big){
var near=make(q),m=self._addMesh(parent,near,true,null,big);
self._lod.push({mesh:m,near:near,far:null,make:make});
return m;
}


var portrait=opts.portrait===true;
var resQ=resFor(q),heroPbr=!farRes(resQ);
var useJerseyTex=heroPbr&& !umpire&& !vest&& !kit.outfit;
if(!portrait)part(J.hips,function(qq){return pelvisGeo(bd,kit,dress.coat,qq);},true);
this.backPlateMesh=null;
if(useJerseyTex){
var tMat=jerseyMaterial(kit,resQ);
var tMesh=this._addMesh(J.chest,torsoTexGeo(bd,kit,q),true,tMat,true);
tMesh.userData.isJerseyTex=true;
this._lod.push({mesh:tMesh,near:tMesh.geometry,far:null,make:function(qq){return torsoGeo(bd,kit,role,vest,qq,a.skin);}});
this.torsoMesh=tMesh;
var hasBackInfo=(kit.shirtName&&String(kit.shirtName).trim())||(kit.shirtNo!==undefined&&kit.shirtNo!==null&&kit.shirtNo!=='');
if(hasBackInfo){
var bpMat=backPlateMaterial(kit,resQ);
var bpMesh=this._addMesh(J.chest,backPlateGeo(bd,q),false,bpMat,false);
bpMesh.visible=this._detail<(LOD.lowEnd?1:2);
bpMesh.renderOrder=1;
this.backPlateMesh=bpMesh;
}
}else{
this.torsoMesh=part(J.chest,function(qq){return torsoGeo(bd,kit,role,vest,qq,a.skin);},true);
}
this.label=vest?this._addMesh(J.chest,labelGeo(bd),false,labelMaterial()):null;
var helmet=a.helmet||null;
var extra={grille:'#C8D0DA',pattern:hw==='helmet'&&helmet?helmet.pattern:'plain',accent:(helmet&&helmet.accent)||kit.accent};


if(hw==='helmet'&&helmet&&helmet.novelty&&(role==='batter'||opts.novelty===true))extra.novelty=helmet.novelty;
if(umpire&&kit.band)extra.band=kit.band;
if(!umpire&&kit.outfit&&kit.outfit.hatStyle&&kit.outfit.hat===hw){extra.style=kit.outfit.hatStyle;if(kit.outfit.hatCol)extra.styleCol=kit.outfit.hatCol;}
this._headArgs=[a,L,hw,hatCol,bd.w,extra];
var splitHelm=heroPbr&&hw==='helmet';
var bareExtra=null;
if(splitHelm){bareExtra={grille:extra.grille,pattern:extra.pattern,accent:extra.accent,novelty:extra.novelty,band:extra.band,style:extra.style,styleCol:extra.styleCol,_skipHelmet:true};}
this._headGeoFull=headGeo(a,L,hw,hatCol,bd.w,bareExtra||extra,q);
this._headGeoCombined=splitHelm?this._hold(headGeo(a,L,hw,hatCol,bd.w,extra,q)):this._headGeoFull;
this._headGeoLow=this._detail>0?this._hold(headGeo(a,L,hw,hatCol,bd.w,extra,'far')):null;
this._headGeoTiny=this._detail>1&&LOD.tiny?this._hold(headGeo(a,L,hw,hatCol,bd.w,extra,'tiny')):null;
this.headMesh=this._addMesh(J.head,this._detail>0?this._headGeoTiny||this._headGeoLow:this._headGeoFull,true,null,true);
if(splitHelm)this.headMesh.userData.proxyGeo=function(){return self._headGeoCombined;};
this._hold(this._headGeoFull);
this.helmetShellMesh=null;this.helmetGrilleMesh=null;
if(splitHelm){
this.helmetShellMesh=this._addMesh(J.head,helmetPartGeo(a,L,hatCol,extra,q,'shell'),true,helmetShellMaterial(hatCol),true);
this.helmetGrilleMesh=this._addMesh(J.head,helmetPartGeo(a,L,hatCol,extra,q,'grille'),false,steelMaterial(),false);
this.helmetShellMesh.visible=this._detail===0;
this.helmetGrilleMesh.visible=this._detail===0;
}
var sleeve=dress.sleeve,armKit=dress.armKit,longSl=dress.longSleeve;
part(J.shoulderL,function(qq){return upperArmGeo(bd,armKit,a.skin,longSl,qq);});
part(J.shoulderR,function(qq){return upperArmGeo(bd,armKit,a.skin,longSl,qq);});
if(!portrait){
part(J.elbowL,function(qq){return lowerArmGeo(bd,a.skin,sleeve,'L',qq);});
part(J.elbowR,function(qq){return lowerArmGeo(bd,a.skin,sleeve,'R',qq);});
}
var gloveMat=heroPbr&&(handKind==='glove'||handKind==='keeper')?leatherMaterial():null;
this.handMeshL=this._addMesh(J.handL,handGeo(handKind,a.skin,kit,-1,false,false,q),true,gloveMat);
this.handMeshR=this._addMesh(J.handR,handGeo(handKind,a.skin,kit,1,false,false,q),true,gloveMat);
this.padMeshes=[];
if(!portrait){
var dr=dress.legs;
part(J.hipL,function(qq){return upperLegGeo(bd,kit,qq,dr);},true);
part(J.hipR,function(qq){return upperLegGeo(bd,kit,qq,dr);},true);
var shoeCol=kit.shoe||SHOE;
var splitPads=heroPbr&&pads;
[['kneeL','footL'],['kneeR','footR']].forEach(function(jn){
var m=part(J[jn[0]],function(qq){return lowerLegGeo(bd,kit,pads,shoeCol,qq,splitPads&& !farRes(resFor(qq))?'nopads':undefined,dr);},true);
if(splitPads){
var pm=self._addMesh(J[jn[0]],padsGeo(bd,kit,q),true,leatherMaterial(),true);
pm.visible=self._detail===0;
self.padMeshes.push(pm);
}
m.userData.split={shin:function(qq){return lowerLegGeo(bd,kit,pads,shoeCol,qq,'shin',dr);},shoe:function(){return shoeGeo(kit,shoeCol,dr);},foot:jn[1]};
});
}


this.batMesh=null;this.stickerMesh=null;
if(this.hasBat){
var style=batStyle(kit.bat||(opts.bat&&typeof opts.bat==='object'?opts.bat:null),kit.accent);
this._batStyle=style;
this.batMesh=this._addMesh(this.batPivot,batGeo(style,this._partQ()),true);
if(style.sticker)this.stickerMesh=this._addMesh(this.batPivot,stickerGeo(),false,stickerMaterial(style));
this._batAnchor= -1;
this._setBatAnchor(this._pose?this._pose.ba:0);
if(this.glowMesh)this.glowMesh.visible= !!this._glow;
if(this._glow)this.batMesh.material=glowBatMaterial(this._glow.color);
}else{
if(this.batPivot.parent)this.batPivot.parent.remove(this.batPivot);
this._batAnchor= -1;
}
this._refreshHands();


this._mouthLift=mouthLiftFor(a.facialHair);
this._browMax=hatBrimY(L.hs,hw);
this.face=this._addMesh(J.head,this._buildFace(),false);
this.face.visible=this._faceOn&&this._detail===0&& !this._faceAway;
if(this._detail>0){this._applyBodyLod();this._applyDetailShadows();}


var bm=bodyMaterial(),lm=leatherMaterial();
for(var mi=0;mi<this.meshes.length;mi++){
var mm=this.meshes[mi];
mm.userData.proxyPart=mm!==this.face&&mm!==this.helmetShellMesh&&mm!==this.helmetGrilleMesh&&!mm.userData.isJerseyTex&&this.padMeshes.indexOf(mm)<0&&(mm.material===bm||mm.material===lm||mm.userData.proxyGeo||mm===this.batMesh);
}
if(this.label)this.label.visible=this._detail<(LOD.lowEnd?1:2);
if(this.stickerMesh)this.stickerMesh.visible=this._detail===0;
this._building=false;
this._syncProxy();


if(opts.blobShadow!==false){
if(!this.blob)this.blob=blobAdd(this);
this._blobS=a.height*(0.85+0.2*bd.w);
this.blob.s=this._blobS;
}else if(this.blob){
blobRemove(this);this.blob=null;
}
};


Character.prototype._setBatAnchor=function(ba){
if(!this.hasBat||ba===this._batAnchor)return;
this._batAnchor=ba;
var p=this.batPivot;
if(ba===1){
this.body.add(p);
p.position.fromArray(BAT_KNEES.p);
p.quaternion.copy(Q_BAT_KNEES);
}else{
this.J.handR.add(p);
this._setBatInHand(Q_HAND_R,GRIP_ONE_Y);
}
if(this.handMeshR)this._refreshHands();
};






Character.prototype.rebuild=function(appearance,opts){
var o=copyOpts(this._opts),k;
if(opts)for(k in opts)if(Object.prototype.hasOwnProperty.call(opts,k))o[k]=opts[k];
var oldHeld=this._held,oldGeos=this._geos,oldProxy=this._proxyGeos;
this.meshes.forEach(function(m){if(m.parent)m.parent.remove(m);});
this.meshes=[];this._held={};this._geos=[];
this._proxyGeos={};this._proxyKeys=[];
this._opts=o;
if(o.proxy!==undefined)this._useProxy=o.proxy!==false;
this._proxyDelay=PROXY_REBUILD_DELAY;
this._build(appearance||this._lookBase||this.appearance,o);
for(k in oldProxy)if(Object.prototype.hasOwnProperty.call(oldProxy,k))oldProxy[k].dispose();
if(this.glowMesh)this._hold(this.glowMesh.geometry);
oldGeos.forEach(function(g){g.dispose();});
for(k in oldHeld)releaseGeo(oldHeld[k]);

this._gazeWritten[0]=NaN;
this._writeFeatures(this._expr);
if(this._state)this._applyPose(this._pose,0);
this._syncLook();
this._applyLook(0,true);
this._updateFace(0,true);
return this;
};



function markRange(at,lo,hi){
var r=at.updateRange,off=lo*3,end=hi*3;
if(r.count>0){off=Math.min(off,r.offset);end=Math.max(end,r.offset+r.count);}
r.offset=off;r.count=end-off;
at.needsUpdate=true;
}
Character.prototype._buildFace=function(){
var a=this.appearance,L=this._L,res=this._res,self=this,hs=L.hs;
var tplP=pupilTemplate(L.R,a.eyes.pupil,res.pupil);
var tplL=lidTemplate(L,a.skin,a.eyes.bloodshot,LID_TILT[a.brows]||0,res);
var nF=0;
Object.keys(EXPRESSIONS).forEach(function(x){
nF=Math.max(nF,self._hold(featuresGeo(a,L,x,self._mouthLift,self._browMax)).attributes.position.count);
});
var nP=tplP.n*2,nL=tplL.n,n=nP+nL+nF;
var g=new THREE.BufferGeometry();
['position','normal','color'].forEach(function(k){
var at=new THREE.BufferAttribute(new Float32Array(n*3),3);
at.setUsage(THREE.DynamicDrawUsage);
g.setAttribute(k,at);
});
var C=g.attributes.color.array;
C.set(tplP.col,0);C.set(tplP.col,tplP.n*3);C.set(tplL.col,nP*3);
var midY=(L.mouthY+L.browY)/2;
g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,midY,hs.cz+hs.rz*0.75),
Math.max(L.ex+L.R*1.9,(L.browY-L.mouthY)/2+0.04));
this._face={geo:g,nP:nP,nL:nL,nF:nF,tplL:tplL,lidAngle:NaN};
this._geos.push(g);
return g;
};

Character.prototype._writeLids=function(angle){
var f=this._face;
this._lidAngle=angle;
if(Math.abs(angle-f.lidAngle)<1e-4)return;
var first=f.lidAngle!==f.lidAngle;
f.lidAngle=angle;
var t=f.tplL,L=this._L,c=Math.cos(angle),s=Math.sin(angle),base=f.nP*3,n3=t.n*3,i,y,z;
var P=f.geo.attributes.position.array,N=f.geo.attributes.normal.array,tp=t.pos;
for(i=0;i<n3;i+=3){
y=tp[i+1];z=tp[i+2];
P[base+i]=tp[i];P[base+i+1]=y*c-z*s+L.ey;P[base+i+2]=y*s+z*c+L.ez;
}
markRange(f.geo.attributes.position,f.nP,f.nP+f.nL);
if(first){

N.set(t.nor,base);
markRange(f.geo.attributes.normal,f.nP,f.nP+f.nL);
}
};

Character.prototype._writeFeatures=function(expr){
var f=this._face,g=f.geo,src=featuresGeo(this.appearance,this._L,expr,this._mouthLift,this._browMax);
var n=src.attributes.position.count,base=f.nP+f.nL;
g.attributes.position.array.set(src.attributes.position.array,base*3);
g.attributes.normal.array.set(src.attributes.normal.array,base*3);
g.attributes.color.array.set(src.attributes.color.array,base*3);
g.setDrawRange(0,base+n);
markRange(g.attributes.position,base,base+n);
markRange(g.attributes.normal,base,base+n);
markRange(g.attributes.color,base,base+n);
};
Character.prototype._writePupils=function(force){
var g=this._gaze,w=this._gazeWritten,ps=this._pupilScale;
if(!force&&Math.abs(g[0]-w[0])+Math.abs(g[1]-w[1])+Math.abs(g[2]-w[2])+Math.abs(g[3]-w[3])<0.002&&ps===w[4])return;
w[0]=g[0];w[1]=g[1];w[2]=g[2];w[3]=g[3];w[4]=ps;
var L=this._L,pk=Math.round(ps*100);
if(pk!==this._pupilTplK|| !this._pupilTpl){
this._pupilTplK=pk;
this._pupilTpl=pupilTemplate(L.R,this.appearance.eyes.pupil*(pk/100),this._res.pupil);
}
var tpl=this._pupilTpl;
var geo=this._face.geo,P=geo.attributes.position.array,N=geo.attributes.normal.array;
for(var e=0;e<2;e++){
var s=e===0?1: -1;
_eA.set(-g[e*2+1],g[e*2],0,'YXZ');
_qa.setFromEuler(_eA);
var off=e*tpl.n*3;
for(var i=0;i<tpl.n;i++){
var k=i*3;
_va.set(tpl.pos[k],tpl.pos[k+1],tpl.pos[k+2]).applyQuaternion(_qa);
P[off+k]=_va.x+s*L.ex;P[off+k+1]=_va.y+L.ey;P[off+k+2]=_va.z+L.ez;
_va.set(tpl.nor[k],tpl.nor[k+1],tpl.nor[k+2]).applyQuaternion(_qa);
N[off+k]=_va.x;N[off+k+1]=_va.y;N[off+k+2]=_va.z;
}
}
markRange(geo.attributes.position,0,this._face.nP);
markRange(geo.attributes.normal,0,this._face.nP);
};


Character.prototype.play=function(clip,opts){
var def=CLIP_DEFS[clip];
if(!def){
if(window.console)console.warn('[Characters] unknown clip "'+clip+'"');
return this;
}
opts=opts||{};



var shot=opts.shot&&this.hasBat&&def.events&&def.events.contact!==undefined?opts.shot:null,ball=null;
if(shot){
ball=this._shotBall(shot);
var rc=shotRemap(clip,shot,ball);
if(rc!==clip&&CLIP_DEFS[rc])def=CLIP_DEFS[rc];
}


var B=this._bowlFx;
if(B!==null&&B.spin){
if(clip==='bowl')def=CLIP_DEFS.bowl_spin;
else if(clip==='follow_through')def=CLIP_DEFS.follow_through_spin;
}



var rs=this._state,rn=rs?rs.name:null,up=rn==='ready'&&rs.t>=READY_UP;
if(clip==='trigger'&&up)def=CLIP_DEFS.trigger_raised;
else if(clip==='leave'&&this._state&&this._state.def===CLIP_DEFS.backlift_down)def=CLIP_DEFS.leave_down;
else if(clip==='leave'&&this._state&&this._state.def===CLIP_DEFS.backlift_down_back)def=CLIP_DEFS.leave_down_back;
else if(clip==='backlift'&&opts.down===true)def=opts.back==='pull'?CLIP_DEFS.backlift_down_pull:opts.back?CLIP_DEFS.backlift_down_back:CLIP_DEFS.backlift_down;
else if(clip==='backlift'&&opts.back==='pull')def=CLIP_DEFS.backlift_pull;
else if(clip==='backlift'&&(rn==='stance'||(rn==='ready'&& !up)))def=CLIP_DEFS.backlift_stance;
this._commitRootMotion();
var fade=opts.fade!==undefined?Math.max(0,+opts.fade||0):(def.fade!==undefined?def.fade:0.18);



var pst=this._state,fromDown=shot!==null&&pst!==null&&(pst.def===CLIP_DEFS.backlift_down||pst.def===CLIP_DEFS.backlift_down_back||pst.def===CLIP_DEFS.backlift_down_pull);
if(shot===null&&pst!==null&&pst.def===CLIP_DEFS.backlift_down_back&&def!==pst.def&&clip!=='leave'&&fade>0)fade=Math.max(fade,0.2);
if(fromDown)fade=0;
if(pst&&pst.name==='dive'&&pst.t>0.3&&clip!=='dive'&&fade>0&&fade<0.32)fade=0.32;
this._fadeFrom.copy(this._pose);
this._fadeInit=false;
if(!(this._fade.dur>0)||fade<=0)this._armsFresh();
this._breFrom=this._breW;
this._fade.t=0;
this._fade.dur=this._state?fade:0;


var t0=(typeof opts.time==='number'&&opts.time>0)?Math.min(opts.time,def.dur):0;
var prevName=this._state?this._state.name:null;
this._state={
name:clip,def:def,t:t0,t0:t0,prevT:t0-1e-6,
loop:opts.loop!==undefined? !!opts.loop:def.loop,
speed:(typeof opts.speed==='number'&&opts.speed>0)?opts.speed:1,
onEvent:typeof opts.onEvent==='function'?opts.onEvent:null,
onDone:typeof opts.onDone==='function'?opts.onDone:null,
done:false,opts:opts,fromDown:fromDown,downF: -1,downW:0,downA:0,met:false,
downAt:clip==='backlift'&&opts.down!==true&&typeof opts.arrive==='number'?Math.max(0,opts.arrive-PRE_LEAD): -1
};
this._frozen=false;
if(this._shotFx!==null)this._shotFx.st=null;
if(shot)this._shotSetup(this._state,shot,ball);
this._armsXfade(def,t0);

if(opts.reach)this._reachSetup(this._state,opts.reach,opts.reachBall,opts.reachHold);
else if(this._reach!==null)this._reachRelease(pst,this._state,this._fade.dur);
this._turnWatch(clip,prevName);
if(this.autoBall&&(clip==='runup'||clip==='bowl'))this.setHeldBall(true);
return this;
};


Character.prototype._armsFresh=function(){
if(this._swv!==null){this._swv.used[0]=this._swv.used[1]=false;}
if(this._glv!==null){this._glv.used[0]=this._glv.used[1]=false;}
this._koEnv[0]=this._koEnv[1]=0;this._koDirF[0]=this._koDirF[1]= -9;
};






var XF_D=0.45,XF_FADE=0.42,_xfPose=null;
var XF_JOINTS=[JI.shoulderL,JI.elbowL,JI.handL,JI.shoulderR,JI.elbowR,JI.handR];
Character.prototype._armsXfade=function(def,t0){
var X=this._xf;
X.on=false;X.st=null;
if(!this.hasBat||this._fade.dur<=0||this._fadeFrom.bw<0.5||this._batAnchor!==0||def.events.contact!==undefined||def.pinRelease===true)return;
var P1=_xfPose||(_xfPose=new Pose());
sampleClip(def,t0,P1,true);
if(P1.bw<0.5||P1.ba!==0)return;
var A=this._fadeFrom.bp,B=P1.bp,dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2];
if(dx*dx+dy*dy+dz*dz<XF_D*XF_D)return;
var arr=this._jointArr;
for(var i=0;i<6;i++){var q=arr[XF_JOINTS[i]].quaternion,k=i*4;X.q[k]=q.x;X.q[k+1]=q.y;X.q[k+2]=q.z;X.q[k+3]=q.w;}
X.bq.copy(this.batPivot.quaternion);X.bp.copy(this.batPivot.position);
X.on=true;X.st=this._state;
for(i=0;i<7;i++)X.sg[i]=0;
if(this._fade.dur<XF_FADE)this._fade.dur=XF_FADE;
};

var _xfQ=new THREE.Quaternion();



Character.prototype._armsBlend=function(k){
var X=this._xf,arr=this._jointArr;
for(var i=0;i<=6;i++){
var q=i<6?arr[XF_JOINTS[i]].quaternion:this.batPivot.quaternion,j=i*4;
if(i===6){if(this._batAnchor!==0)break;_xfQ.copy(X.bq);}
else _xfQ.set(X.q[j],X.q[j+1],X.q[j+2],X.q[j+3]);
var pv=X.pv,d;
if(X.sg[i]===0){
X.sg[i]=1;d=_xfQ.x*q.x+_xfQ.y*q.y+_xfQ.z*q.z+_xfQ.w*q.w;

if((i===0||i===3)&&this._arcIn(i===3?this.J.shoulderR:this.J.shoulderL,_xfQ,q,d<0? -1:1)>this._arcIn(i===3?this.J.shoulderR:this.J.shoulderL,_xfQ,q,d<0?1: -1)+0.02)d= -d;
}
else d=pv[j]*q.x+pv[j+1]*q.y+pv[j+2]*q.z+pv[j+3]*q.w;
if(d<0)q.set(-q.x,-q.y,-q.z,-q.w);
pv[j]=q.x;pv[j+1]=q.y;pv[j+2]=q.z;pv[j+3]=q.w;
slerpTo(_xfQ,q,k);
q.copy(_xfQ);
}
if(this._batAnchor===0)this.batPivot.position.lerpVectors(X.bp,this.batPivot.position,k);
};


var _arQ=new THREE.Quaternion(),_arB=new THREE.Quaternion(),_arE=new THREE.Vector3(),_arN=new THREE.Vector3();
Character.prototype._arcIn=function(sh,a,b,sg){
headFrame(this.J);
_arB.set(b.x*sg,b.y*sg,b.z*sg,b.w*sg);
var sum=0;
for(var k=1;k<=3;k++){
_arQ.copy(a);slerpTo(_arQ,_arB,k*0.25);
_arE.set(0,-RIG.upperArm,0).applyQuaternion(_arQ).add(sh.position);
if(inHead(_arE,0.045,_arN))sum+=KO.dep;
if(gloveInBody(_arE,this._bd,_arN))sum+=GIB.dep;
}
return sum;
};

function slerpTo(a,b,t){
var x0=a.x,y0=a.y,z0=a.z,w0=a.w,x1=b.x,y1=b.y,z1=b.z,w1=b.w;
var c=x0*x1+y0*y1+z0*z1+w0*w1,s0=1-t,s1=t;
c=c>1?1:c< -1? -1:c;
var om=Math.acos(c),so=Math.sin(om);
if(so>1e-5){s0=Math.sin((1-t)*om)/so;s1=Math.sin(t*om)/so;}
a.set(x0*s0+x1*s1,y0*s0+y1*s1,z0*s0+z1*s1,w0*s0+w1*s1).normalize();
}

Character.prototype.setPose=function(clip,t){
var def=CLIP_DEFS[clip];
if(!def)return this;
this._move=null;
var tp=clamp(+t||0,0,def.dur);
this._state={name:clip,def:def,t:tp,t0:tp,prevT:0,loop:def.loop,speed:1,onEvent:null,onDone:null,done:true,opts:{}};
this._frozen=true;
if(this._shotFx!==null)this._shotFx.st=null;
this._fade.dur=0;
this._breW=def.breathe?1:0;
this._fadeK=1;this._xf.on=false;
this._armsFresh();
sampleClip(def,this._state.t,this._pose,this.hasBat);
this._evq=[];
this._headAdd=(EXPRESSIONS[this._expr]||EXPRESSIONS.neutral).head;
this._applyPose(this._pose,0);
this._syncLook();
this._applyLook(0,true);
this._updateFace(0,true);
return this;
};

Character.prototype.getClip=function(){return this._state?this._state.name:null;};
Character.prototype.getClipTime=function(){return this._state?this._state.t:0;};

Character.prototype._commitRootMotion=function(){
var st=this._state;
if(!st|| !st.def.rootMotion||this._frozen)return;
var r=this._pose.r;
if(Math.abs(r[0])+Math.abs(r[2])<1e-5)return;
var h=this.appearance.height,J=this.J;

_va.set(r[0]*h*(this.root.scale.x<0? -1:1),0,r[2]*h).applyQuaternion(this.root.quaternion);
this.root.position.add(_va);



J.hips.position.x-=r[0];J.hips.position.z-=r[2];
if(this.blob){this.blob.x=J.hips.position.x*this.body.scale.x;this.blob.z=J.hips.position.z*this.body.scale.z;}
this._pose.r[0]=0;this._pose.r[2]=0;
};

Character.prototype._fire=function(st,name){


if(name==='release'&&this.autoBall&&st.def.pinRelease===true)this.setHeldBall(false);
if(st.onEvent){
try{st.onEvent(name);}catch(e){if(window.console)console.error('[Characters] onEvent',e);}
}
};

Character.prototype._events=function(st,t0,t1){
var ev=st.def.events;
for(var name in ev){
var te=ev[name];
if(te>t0&&te<=t1)this._evq.push({st:st,name:name,t:te});
}
};






Character.prototype._flushEvents=function(){
var q=this._evq;
if(!q.length)return;
this._evq=[];
var posed=false;
for(var i=0;i<q.length;i++){
var e=q[i];
if(this._state!==e.st)continue;
if(e.done){
if(e.st.onDone){
try{e.st.onDone();}catch(err){if(window.console)console.error('[Characters] onDone',err);}
}
continue;
}
if(e.st.onEvent){
sampleClip(e.st.def,e.t,this._evPose,this.hasBat);

if(e.st.def.pinRelease===true&&this._bowlFx!==null&&this._bowlFx.dz!==0)bowlFoot(this._evPose,e.t,this._bowlFx.dz);
this._applyPose(this._evPose,0);
posed=true;
}
this._fire(e.st,e.name);
}
if(posed){
this._applyPose(this._pose,0);
this._applyLook(0,false);
}
};






Character.prototype._downTo=function(st){
var d=this._disp,ce=st.def.events.contact;
if(st.downF!==this._renders){
if(st.downF>=0&&st.downW>=1){st.met=true;return;}
st.downF=this._renders;st.downA=st.downW;st.downT=st.downF0===undefined?null:st.downN;st.downF0=true;
st.downK=(st.downK||0)+1;
}
var last=st.downT===null?Math.max(0,Math.min(st.t,ce)-1/60):st.downT,left=ce-last,w;
st.downN=Math.min(st.t,ce);



w=left<=1e-4?(st.def.inFrames>0&&st.t<=ce+1/60?1/Math.max(1,st.def.inFrames-st.downK+1):1):Math.min(1,(st.downN-last)/left);

if(st.downT===null)w=1/Math.max(st.def.inFrames>0?st.def.inFrames:2,1+Math.ceil((ce-st.t)*60-0.3));



var K=st.def.inFrames,IE=typeof st.def.inEase==='number'?(function(p){return function(x){return Math.pow(x,p);};})(st.def.inEase):st.def.inEase?EASE[st.def.inEase]:null;
if(K>0&&IE&&st.t>=ce-1e-4&&st.t<=ce+1/60&&st.downK<=K){
var c0=IE((st.downK-1)/K),c1=IE(st.downK/K);
w=c0>=1?1:(c1-c0)/(1-c0);
}
st.downW=st.downA+(1-st.downA)*w;
d.D=ce;
};

Character.prototype._updateAnim=function(dt){
var st=this._state;
if(!st)return;
if(!this._frozen&&dt>0){
var dur=st.def.dur,t0=st.t,t1=t0+dt*st.speed;
if(st.loop){
this._events(st,st.prevT,Math.min(t1,dur));
var guard=0;
while(t1>=dur&&guard++ <8){
t1-=dur;
this._events(st,-1e-6,Math.min(t1,dur));
}
if(t1>=dur)t1=t1%dur;
st.t=t1;st.prevT=t1;
}else{
t1=Math.min(t1,dur);
this._events(st,st.prevT,t1);
st.t=t1;st.prevT=t1;
if(t1>=dur&& !st.done){
st.done=true;
this._evq.push({st:st,done:true});
}
}
}
st=this._state;

if(st.downAt>=0&&st.t>=st.downAt&& !this._frozen){this.play('backlift',{fade:PRE_FADE,down:true,back:st.opts.back==='pull'?'pull': !!st.opts.back});st=this._state;}


if(this._frozen)this._disp.D=st.t;else this._dispTime(st,dt);
if(st.fromDown&& !st.met)this._downTo(st);
var D=this._disp.D,S=this._shotFx;

if(st.def.pinRelease===true&& !this._frozen){this._relTime(st,dt);D=this._rel.D;}
if(S!==null&&S.st===st){
this._shotTime(S,D);
sampleClip(st.def,S.ts,this._sample,this.hasBat);
this._shapeShot(S,this._sample,D);


var cw=D-S.ce;
S.kc=cw< -0.08||cw>0.1?1:cw< -0.04?(-0.04-cw)/0.04:cw>0.06?(cw-0.06)/0.04:0;
}else sampleClip(st.def,D,this._sample,this.hasBat);
if(st.def.pinRelease===true&&this._bowlFx!==null&&this._bowlFx.dz!==0)bowlFoot(this._sample,D,this._bowlFx.dz);
if(this._reach!==null&&this._reach.st===st)this._reachWeight(this._reach,D,dt);
if(this._fade.dur>0&&this._fade.t<this._fade.dur){
this._fade.t+=dt;
var k=clamp(this._fade.t/this._fade.dur,0,1);
k=k*k*(3-2*k);



var QS=this._sample.q,QF=this._fadeFrom.q,QP=this._fadePrev;
for(var fi=0;fi<NJ*4;fi+=4){
var fr=this._fadeInit?QP:QF,fd=fr[fi]*QS[fi]+fr[fi+1]*QS[fi+1]+fr[fi+2]*QS[fi+2]+fr[fi+3]*QS[fi+3];
if(fd<0){QS[fi]= -QS[fi];QS[fi+1]= -QS[fi+1];QS[fi+2]= -QS[fi+2];QS[fi+3]= -QS[fi+3];}
QP[fi]=QS[fi];QP[fi+1]=QS[fi+1];QP[fi+2]=QS[fi+2];QP[fi+3]=QS[fi+3];
}
this._fadeInit=true;
blendPose(this._pose,this._fadeFrom,this._sample,k,true);
this._breW=this._breFrom+((st.def.breathe?1:0)-this._breFrom)*k;
this._fadeK=k;
if(this._xf.on&&this._xf.st===st){

var Q=this._pose.q;
for(var xi=0;xi<6;xi++){var xj=XF_JOINTS[xi]*4;Q[xj]=QS[xj];Q[xj+1]=QS[xj+1];Q[xj+2]=QS[xj+2];Q[xj+3]=QS[xj+3];}
var PS=this._sample,PP=this._pose;
PP.bp.set(PS.bp);PP.bq.set(PS.bq);PP.bw=PS.bw;PP.lw=PS.lw;PP.pl.set(PS.pl);PP.pr.set(PS.pr);PP.ba=PS.ba;PP.finger=PS.finger;
for(xi=0;xi<NXA;xi++)PP.x[xi]=PS.x[xi];
}



if(st.def.rootMotion){this._pose.r[0]=this._sample.r[0];this._pose.r[2]=this._sample.r[2];}
}else{
if(st.fromDown&&st.downW<1){
blendPose(this._pose,this._fadeFrom,this._sample,st.downW,true);



if(st.def.legFirst>0&&this._fadeFrom.fw>0.001&&this._sample.fw>0.001){
var lw=1-Math.pow(1-st.downW,st.def.legFirst),FA=this._fadeFrom,FB=this._sample,FO=this._pose,li;
for(li=0;li<6;li++)FO.fl[li]=FA.fl[li]+(FB.fl[li]-FA.fl[li])*lw;
FO.fl[4]+=LEG_LIFT*Math.sin(Math.PI*lw);
for(li=0;li<3;li++)FO.r[li]=FA.r[li]+(FB.r[li]-FA.r[li])*lw;
}
}else this._pose.copy(this._sample);
this._breW=st.def.breathe?1:0;
this._fadeK=1;this._xf.on=false;
}
};











var CATCHUP_TAU=(1/60)/Math.log(1/0.45);
Character.prototype._relTime=function(st,dt){
var R=this._rel,rel=st.def.events.release,t=st.t;
if(R.st!==st){R.st=st;R.frame=this._renders;R.frameT=st.t0;R.lastT=st.t0;R.pin=st.t0>=rel?3:0;R.lag=0;}
if(R.frame!==this._renders){
R.frame=this._renders;R.frameT=R.lastT;
if(R.pin===1){R.pin=2;R.lag=(R.lastT-rel)*0.55;}
else if(R.pin===2&&dt>0){R.lag*=Math.exp(-dt/CATCHUP_TAU);if(R.lag<1e-3){R.lag=0;R.pin=3;}}
}
if(R.pin===0&&t>=rel&&R.frameT<rel)R.pin=1;
R.lastT=t;
R.D=R.pin===1?rel:R.pin===2?Math.max(rel,t-R.lag):t;
};

function bowlFoot(P,D,dz){
if(D<=0.17)return;
var x=D>=0.33?1:(D-0.17)/0.16;
P.fl[1]+=dz*x*x*(3-2*x);
}









var _rM=new THREE.Matrix4(),_rv0=new THREE.Vector3(),_rv1=new THREE.Vector3(),_rv2=new THREE.Vector3();
var _rv3=new THREE.Vector3(),_rq0=new THREE.Quaternion(),_rq1=new THREE.Quaternion(),_rPole=new Float32Array(3);
var REACH_ARM=0.6;


var REACH_BODY=0.32,REACH_UP=0.8,REACH_LEAP=1.0,REACH_STEP=0.6,REACH_CARRY=0.8,REACH_FLY=1.25,DIVE_ARMS=0.3,REACH_GIVE_TAU=0.1,KEEP_SHOULDER=1.27;




var REACH_IN_MIN=0.06,REACH_OUT=0.22,REACH_PULL_TAU=0.05,REACH_PULL_MAX=0.6;
var REACH_ROOM=0.42,REACH_SIDE=90*DEG,REACH_TWIST=50*DEG,Y_AXIS_R=new THREE.Vector3(0,1,0);
Character.prototype._reachSetup=function(st,reach,ball,hold){
var ev=st.def.events,te=ev.catch!==undefined?ev.catch:ev.pickup,R=this._reach;
if(te===undefined||typeof reach.x!=='number'|| !isFinite(reach.x+reach.y+reach.z)){if(R!==null)R.st=null;return;}
if(R===null)R=this._reach={st:null,wx:0.5,wy:0.5,wz:0.5,ev:0.5,w:0.5,tx:0.5,ty:0.5,tz:0.5,ball:null,lx:0.5,lz:0.5,kept:false,hold:0.5,
px:0.5,py:0.5,pz:0.5,d0:0.5,out:0,ox:0.5,oy:0.5,oz:0.5,on:false,take:false,hx:0.5,hy:0.5,hz:0.5,tw:0.5,up:0.5};
R.st=st;R.wx=reach.x;R.wy=reach.y>0.04?reach.y:0.04;R.wz=reach.z;R.ev=te;R.w=0;R.lx=0;R.lz=0;R.kept=false;
R.ball=ball&&typeof ball.x==='number'?ball:null;
R.hold=typeof hold==='number'&&hold>0.06?(hold<1.5?hold:1.5):0.06;
R.d0=st.t0;R.out=0;R.ox=0;R.oy=0;R.oz=0;R.on=false;R.up=0;R.tw=0;
R.take=ev.catch!==undefined;
};






Character.prototype._reachKeep=function(R){
if(R.on&& !R.kept&&R.take){R.px-=R.lx;R.pz-=R.lz;}
R.kept=true;
if(R.lx!==0||R.lz!==0){
var body0=this.body,h0=body0.scale.x;
_rv1.set(R.lx*h0,0,R.lz*h0).applyQuaternion(body0.quaternion).multiply(this.root.scale).applyQuaternion(this.root.quaternion);
this.root.position.x+=_rv1.x;this.root.position.z+=_rv1.z;
R.lx=0;R.lz=0;
}
};

Character.prototype._reachRelease=function(prev,st,fade){
var R=this._reach;
if(R===null||R.st===null)return;
if(R.st!==prev||R.w<=0.001||fade<=0){R.st=null;return;}
this._reachKeep(R);
R.out=R.w;R.st=st;R.d0=st.t0;R.hold=fade>REACH_OUT?fade:REACH_OUT;R.ball=null;
};








Character.prototype._reachWeight=function(R,D,dt){
var ev=R.ev,x,w;
if(R.out>0){

x=(D-R.d0)/R.hold;x=x<0?0:x>1?1:x;
w=R.out*(1-x*x*(3-2*x));
if(x>=1){R.w=0;R.st=null;return;}
}else{


var a0=ev-0.26>R.d0?ev-0.26:R.d0,span=ev-a0;
if(span<REACH_IN_MIN)span=REACH_IN_MIN;
if(D<=a0)w=0;
else{x=(D-a0)/span;w=x>=1?1:x*x*(3-2*x);}
if(D>=ev+R.hold){
if(D<ev+R.hold+0.34){x=(D-ev-R.hold)/0.34;w*=1-x*x*(3-2*x);}
else w=0;
}
}
R.w=w;


if(!R.kept&&D>=ev+R.hold&&R.out===0)this._reachKeep(R);
if(w<=0||(R.take&&R.kept&&R.on))return;
var gx=R.wx,gy=R.wy,gz=R.wz,B=R.ball,ox=0,oy=0,oz=0;
if(B!==null&&isFinite(B.x+B.y+B.z)){
var bx=B.x-gx,by=B.y-gy,bz=B.z-gz,bd=Math.sqrt(bx*bx+by*by+bz*bz);
if(bd<1.6){
x=bd<=1?1:(1.6-bd)/0.6;x=x*x*(3-2*x);
ox=bx*x;oy=by*x;oz=bz*x;
var ol=Math.sqrt(ox*ox+oy*oy+oz*oz);
if(ol>REACH_PULL_MAX){ol=REACH_PULL_MAX/ol;ox*=ol;oy*=ol;oz*=ol;}
}
}

var had=R.take&&this._heldBall;
if(had){ox=0;oy=0;oz=0;}
if(dt>0){x=1-Math.exp(-dt/(had?REACH_GIVE_TAU:REACH_PULL_TAU));R.ox+=(ox-R.ox)*x;R.oy+=(oy-R.oy)*x;R.oz+=(oz-R.oz)*x;}
var root=this.root,body=this.body;
root.updateMatrix();body.updateMatrix();
_rM.multiplyMatrices(root.matrix,body.matrix);
if(root.parent)_rM.premultiply(root.parent.matrixWorld);
_rM.invert();
_rv0.set(gx,gy,gz).applyMatrix4(_rM);
R.px=_rv0.x;R.py=_rv0.y;R.pz=_rv0.z;
gy+=R.oy;
_rv0.set(gx+R.ox,gy<0.04?0.04:gy,gz+R.oz).applyMatrix4(_rM);
R.tx=_rv0.x;R.ty=_rv0.y;R.tz=_rv0.z;




var hr=Math.sqrt(R.tx*R.tx+R.tz*R.tz),ha=Math.atan2(R.tx,R.tz);
if(hr<REACH_ROOM||ha>REACH_SIDE||ha< -REACH_SIDE){
if(ha>REACH_SIDE)ha=REACH_SIDE;else if(ha< -REACH_SIDE)ha= -REACH_SIDE;
if(hr<REACH_ROOM)hr=REACH_ROOM;
R.tx=Math.sin(ha)*hr;R.tz=Math.cos(ha)*hr;
}
};

Character.prototype._shoulderR=function(){
var J=this.J;
_rq0.copy(J.hips.quaternion).multiply(J.spine.quaternion);
_rv1.copy(J.spine.position).applyQuaternion(J.hips.quaternion).add(J.hips.position);
_rv2.copy(J.chest.position).applyQuaternion(_rq0);
_rv1.add(_rv2);
_rq0.multiply(J.chest.quaternion);
return _rv2.copy(J.shoulderR.position).applyQuaternion(_rq0).add(_rv1);
};






Character.prototype._reachBody=function(R,pose,fw){



R.lx=0;R.lz=0;
this._reachLean(R,pose,fw);

var H=this.J.hips.position;
if(R.take&&R.kept&&R.on){R.tx=H.x+R.hx;R.ty=H.y+R.hy;R.tz=H.z+R.hz;}
else{R.hx=R.tx-H.x;R.hy=R.ty-H.y;R.hz=R.tz-H.z;R.on=true;}
};
Character.prototype._reachLean=function(R,pose,fw){
var J=this.J,S;


if(!(this._state&&this._state.def.reachCarry===true)){
if(!(R.take&&R.kept&&R.on))R.tw=Math.atan2(R.tx,R.tz)*0.7;
var tw=R.tw;
tw=(tw>REACH_TWIST?REACH_TWIST:tw< -REACH_TWIST? -REACH_TWIST:tw)*R.w*0.5;
if(tw>0.002||tw< -0.002){
_rq1.setFromAxisAngle(Y_AXIS_R,tw);
J.spine.quaternion.premultiply(_rq1);J.chest.quaternion.premultiply(_rq1);
}
}



if(this._state&&this._state.def.reachCarry===true){
S=this._shoulderR();
_rq1.copy(_rq0).multiply(J.shoulderR.quaternion);
_rv1.set(0,-RIG.upperArm,0).applyQuaternion(_rq1).add(S);
_rq1.multiply(J.elbowR.quaternion);
_rv1.add(_rv3.set(0,-RIG.lowerArm,0).applyQuaternion(_rq1));
_rq1.multiply(J.handR.quaternion);
_rv1.add(_rv3.set(0,-RIG.fist-0.022,0.034).applyQuaternion(_rq1));
var cx=R.px-_rv1.x,cz=R.pz-_rv1.z,cl=Math.sqrt(cx*cx+cz*cz);
if(cl>REACH_CARRY){cx*=REACH_CARRY/cl;cz*=REACH_CARRY/cl;}



if(!R.kept){var fly=R.py-_rv1.y-DIVE_ARMS;R.up=fly<0?0:fly>REACH_FLY?REACH_FLY:fly;}
J.hips.position.y+=R.up*R.w;
if(R.kept)return;
R.lx=cx*R.w;R.lz=cz*R.w;J.hips.position.x+=R.lx;J.hips.position.z+=R.lz;
return;
}
S=this._shoulderR();
var drop=S.y-R.py-REACH_ARM*0.9;
if(drop>0.02&&pose.g>0.001&&fw<0.5){


var sp=drop*1.6;sp=(sp>30*DEG?30*DEG:sp)*R.w;
_rq1.setFromAxisAngle(X_AXIS,sp);J.spine.quaternion.premultiply(_rq1);
drop=this._shoulderR().y-R.py-REACH_ARM*0.9;
var kw=J.kneeL.quaternion.w,kneeNow=2*Math.acos(kw>1?1:kw< -1? -1:kw);
var room=(118*DEG-kneeNow)/1.7,ca=1-drop/(RIG.upperLeg+RIG.lowerLeg);
var a=drop<=0?0:ca<0.45?Math.acos(0.45):Math.acos(ca);
a=(a>room?(room>0?room:0):a)*R.w;
_rq1.setFromAxisAngle(X_AXIS,-a);J.hipL.quaternion.premultiply(_rq1);J.hipR.quaternion.premultiply(_rq1);
_rq1.setFromAxisAngle(X_AXIS,a*1.7);J.kneeL.quaternion.premultiply(_rq1);J.kneeR.quaternion.premultiply(_rq1);
J.hips.position.y=RIG.hipsY+pose.r[1];
this._groundOffset();
J.hips.position.y+=GO.v*pose.g*(1-fw);
S=this._shoulderR();
}
var dx=R.px-S.x,dy=R.py-S.y,dz=R.pz-S.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz);
if(d<=REACH_ARM)return;




var hd=Math.sqrt(dx*dx+dz*dz),lean=hd-REACH_ARM*0.6;


var dl=this._state&&this._state.name==='keeper_catch'&&S.y<KEEP_SHOULDER?R.py-KEEP_SHOULDER:dy;
var lmax=dl>0.3?REACH_LEAP:dl< -0.5?REACH_STEP:REACH_BODY;
lean=lean<=0||R.kept?0:lean>lmax?lmax:lean;
if(lean>0){var k=lean/hd*R.w;R.lx=dx*k;R.lz=dz*k;J.hips.position.x+=R.lx;J.hips.position.z+=R.lz;}
if(dy>0){
var hr=hd-lean,up=dy-Math.sqrt(hr<REACH_ARM?REACH_ARM*REACH_ARM-hr*hr:0);
if(up>0)J.hips.position.y+=(up<REACH_UP?up:REACH_UP)*R.w;
}
};


Character.prototype._reachArms=function(R){
var J=this.J,w=R.w;
_qcw.copy(J.hips.quaternion).multiply(J.spine.quaternion);
_pc.copy(J.spine.position).applyQuaternion(J.hips.quaternion).add(J.hips.position);
_vh.copy(J.chest.position).applyQuaternion(_qcw);
_pc.add(_vh);
_qcw.multiply(J.chest.quaternion);
_rv3.set(1,0,0).applyQuaternion(_qcw);
for(var s=0;s<2;s++){
var right=s===0,sh=right?J.shoulderR:J.shoulderL,el=right?J.elbowR:J.elbowL,hd=right?J.handR:J.handL;
_rq0.copy(_qcw).multiply(sh.quaternion);
_rv0.copy(sh.position).applyQuaternion(_qcw).add(_pc);
_rv1.set(0,-RIG.upperArm,0).applyQuaternion(_rq0).add(_rv0);
_rq1.copy(_rq0).multiply(el.quaternion);
_rv2.set(0,-RIG.lowerArm,0).applyQuaternion(_rq1).add(_rv1);
_rq1.multiply(hd.quaternion);
var px=_rv1.x-(_rv0.x+_rv2.x)*0.5,py=_rv1.y-(_rv0.y+_rv2.y)*0.5,pz=_rv1.z-(_rv0.z+_rv2.z)*0.5;
var pl=Math.sqrt(px*px+py*py+pz*pz);
if(pl>1e-4){_rPole[0]=px/pl;_rPole[1]=py/pl;_rPole[2]=pz/pl;}
else{var dp=right?DEF_POLE_R:DEF_POLE_L;_rPole[0]=dp[0];_rPole[1]=dp[1];_rPole[2]=dp[2];}
if(right)_rv2.set(0,-RIG.fist-0.022,0.034);else _rv2.set(0,-RIG.fist,0.012);
_rv2.applyQuaternion(_rq1);
_rv1.set(R.tx,R.ty,R.tz);
if(!right)_rv1.addScaledVector(_rv3,0.075);
_rv1.sub(_rv2);
this._solveArm(sh,el,hd,_rv1,_rq1,_rPole,w);
}
};















Character.prototype._dispTime=function(st,dt){
var d=this._disp,ce=st.def.events.contact,t=st.t;
if(ce===undefined||st.loop){if(d.st!==null)d.st=null;d.D=t;return;}
if(d.st!==st){
d.st=st;d.frame=this._renders;d.frameT=st.t0;d.lastT=st.t0;d.shown=st.t0;
d.mode=0;d.pinFrame= -1;d.inb=false;d.shownCe=false;d.done=st.t0>=ce;d.lag=0;d.zero=false;d.held=0;
}
if(d.frame!==this._renders){
d.frame=this._renders;
d.frameT=d.lastT;
if(d.mode===1){if(d.shown===ce)d.shownCe=true;d.counted=false;}
if(d.mode===0&&d.lag>0&&dt>0){d.lag*=Math.exp(-dt/CATCHUP_TAU);if(d.lag<1e-3)d.lag=0;}
}
if(d.mode===0&& !d.done&&t>=ce&&d.frameT<ce){
d.mode=1;d.done=true;d.pinFrame=d.frame;d.inb=ce-d.frameT>0.03;d.shownCe=false;
d.zero=false;d.held=0;d.counted=true;
}




if(d.mode===1&&d.frame!==d.pinFrame){
if(dt<=0)d.zero=true;
else if(!d.counted){d.counted=true;d.held++;}
if(d.shownCe&&dt>0&&(d.zero||d.held>=2)){d.mode=0;d.lag=(t-ce)*0.45;}
}
var D;
if(d.mode===1)D=d.frame===d.pinFrame&&d.inb?d.frameT+(ce-d.frameT)*0.5:ce;
else D=d.lag>0?Math.max(t-d.lag,0):t;
d.lastT=t;
d.shown=D;
d.D=D;
};



var SHOT_AIM={drive_straight:0,drive_off:48,drive_leg: -74,loft_straight:0,loft_off:44,loft_leg: -84,
cut:78,pull: -80,hook: -104,punch:5,defend:0,defend_back:0};


SHOT_AIM.dab=122;SHOT_AIM.glance= -138;SHOT_AIM.upper_cut=112;

SHOT_AIM.drive_on= -25;
SHOT_AIM.loft_flick= -84;
SHOT_AIM.loft_pull= -80;
SHOT_AIM.flat_six=0;
SHOT_AIM.slog_sweep= -60;
SHOT_AIM.loft_on= -25;
var SHOT_AIM_MAX=34;






function shotRemap(clip,shot,ball){
var th=shot.theta,clean= !!shot.connected&& !(shot.edge&&shot.edge!=='none');
if(clean&&typeof th==='number'&&isFinite(th)){
if(clip==='drive_leg'&&th> -36)return'drive_on';
if(clip==='loft_leg'&&th> -36&& !shot.bouncer)return'loft_on';
}
if(clip==='defend'&&ball&&ball.y>0.72)return'defend_back';
return clip;
}
var _shotM=new THREE.Matrix4(),_shotV=new THREE.Vector3(),_shotPose=null;

Character.prototype._shotBall=function(shot){
var a=shot.at;
if(!a||typeof a.x!=='number'|| !isFinite(a.x)|| !isFinite(a.y)|| !isFinite(a.z))return null;
var root=this.root,body=this.body;
root.updateMatrix();body.updateMatrix();
_shotM.multiplyMatrices(root.matrix,body.matrix);
if(root.parent)_shotM.premultiply(root.parent.matrixWorld);
_shotM.invert();
return _shotV.set(a.x,a.y,a.z).applyMatrix4(_shotM);
};








Character.prototype._shotSetup=function(st,shot,ball){
var S=this._shotFx;
if(S===null)S=this._shotFx={st:null,ce:0.5,dur:0.5,shift:0.5,aim:0.5,edge:false,on:false,ox:0.5,oy:0.5,oz:0.5,ts:0.5,kc:1,
mw:false,mc:0.5,mx:0.5,my:0.5,mz:0.5,ma:0.5,hw:false,h0:0.5,h1:0.5};
var def=st.def,ce=def.events.contact,connected= !!shot.connected;
var edge=connected&& !!shot.edge&&shot.edge!=='none';
S.st=st;S.ce=ce;S.dur=def.dur;S.edge=edge;
var dl=typeof shot.delta==='number'&&isFinite(shot.delta)?shot.delta:0;
S.shift=connected&& !edge?clamp(-dl*0.0004,-0.014,0.014):0;
var nom=SHOT_AIM[def.name],th=shot.theta;
S.aim=connected&& !edge&&nom!==undefined&&typeof th==='number'&&isFinite(th)?clamp(th-nom,-SHOT_AIM_MAX,SHOT_AIM_MAX)*DEG:0;
S.on=false;
if(ball&&(connected||shot.miss==='played_on')){
var P=_shotPose||(_shotPose=new Pose());
sampleClip(def,clamp(ce+S.shift,0,def.dur),P,true);
var q=P.bq,qx=q[0],qy=q[1],qz=q[2],qw=q[3];

var tx= -2*(qx*qy-qw*qz),ty= -(1-2*(qx*qx+qz*qz)),tz= -2*(qy*qz+qw*qx);


var s=BAT_SPOT;
if(ty< -0.2)s=clamp(BAT_TOE-(ball.y-0.03)/ -ty,BAT_SPOT,BAT_TOE-0.05);
var ox=ball.x-(P.bp[0]+tx*s),oy=ball.y-(P.bp[1]+ty*s),oz=ball.z-(P.bp[2]+tz*s);
var ol=Math.sqrt(ox*ox+oy*oy+oz*oz),k=ol>0.5?0.5/ol:1;
S.ox=ox*k;S.oy=oy*k;S.oz=oz*k;
S.on=true;
}
S.mw=false;S.hw=false;

if(shot.swing===true&& !connected&&shot.miss!=='played_on'&&def!==CLIP_DEFS.miss)this._missSetup(S,def,shot,ball);
};














var MISS={clr:0.2,max:0.75,step:0.03,own:0.45,span:0.1,dt:1/240,lags:[0,0.0125,0.025,0.0375,0.05],
blade0:0.2,inT:0.14,holdA:0.04,holdB:0.05,outT:0.17,look:0.85,lookAt:0.6};
var MISS_N=49;
var _missP=null,_missLook=null,_missO=new Float32Array(MISS_N*3),_missD=new Float32Array(MISS_N*3),
_missW=new Float32Array(MISS_N),_missT=new Float32Array(MISS_N),_missL=new Uint8Array(MISS_N),
_missU=new Float32Array(18),_missV=new Float32Array(6),_missR=new Float32Array(3),_missJ=new Float32Array(2),
_missAt={at:{x:0,y:0,z:0}};

function missW(S,D){
var M=MISS,x,a=S.mc-M.inT,b=S.mc-M.holdA,c=S.mc+M.holdB,e=S.mc+M.outT;
if(D<=a||D>=e)return 0;
if(D<b){x=(D-a)/(b-a);return x*x*(3-2*x);}
if(D<=c)return 1;
x=(D-c)/(e-c);return 1-x*x*(3-2*x);
}

function missTurnDir(dx,dy,dz,ux,uy,uz,ang){
var R=_missR,ax=dy*uz-dz*uy,ay=dz*ux-dx*uz,az=dx*uy-dy*ux,sn=Math.sqrt(ax*ax+ay*ay+az*az);
R[0]=dx;R[1]=dy;R[2]=dz;
if(sn<1e-4|| !(ang>0))return R;
var full=Math.atan2(sn,dx*ux+dy*uy+dz*uz);
if(ang>full)ang=full;
ax/=sn;ay/=sn;az/=sn;
var c=Math.cos(ang),s=Math.sin(ang),kd=ax*dx+ay*dy+az*dz;

R[0]=dx*c+(ay*dz-az*dy)*s+ax*kd*(1-c);
R[1]=dy*c+(az*dx-ax*dz)*s+ay*kd*(1-c);
R[2]=dz*c+(ax*dy-ay*dx)*s+az*kd*(1-c);
return R;
}


function missNear(ux,uy,uz,ang,jOut){
var near=9,V=_missV,L=MISS.lags,b0=MISS.blade0,ln=BAT_TOE-b0,LL=ln*ln;
for(var j=0;j<MISS_N;j++){
var w=_missW[j];
if(w<0)continue;
var i=j*3,R=missTurnDir(_missD[i],_missD[i+1],_missD[i+2],ux,uy,uz,ang*w);
var ax=_missO[i]+R[0]*b0,ay=_missO[i+1]+R[1]*b0,az=_missO[i+2]+R[2]*b0;
var dx=R[0]*ln,dy=R[1]*ln,dz=R[2]*ln;
for(var l=0;l<_missL[j];l++){
var tb=_missT[j]+L[l];
var px=V[0]+V[3]*tb-ax,py=V[1]+V[4]*tb-ay,pz=V[2]+V[5]*tb-az;
var t=(px*dx+py*dy+pz*dz)/LL;
t=t<0?0:t>1?1:t;
px-=dx*t;py-=dy*t;pz-=dz*t;
var d=Math.sqrt(px*px+py*py+pz*pz);
if(d<near){near=d;if(jOut){jOut[0]=j;jOut[1]=tb;}}
}
}
return near;
}
Character.prototype._missSetup=function(S,def,shot,ball){
var M=MISS,ce=def.events.contact,dl=typeof shot.delta==='number'&&isFinite(shot.delta)?shot.delta:0;
S.mc=ce-dl/1000;

S.hw=true;S.h0=Math.max(0,S.mc+0.06);S.h1=Math.max(S.h0+0.3,def.dur-0.55);
if(!_missLook){_missLook=new Pose();sampleClip(CLIP_DEFS.miss,M.lookAt,_missLook,true);}
if(!ball)return;
var V=_missV,v=shot.vel,j,i;
V[0]=ball.x;V[1]=ball.y;V[2]=ball.z;V[3]=0;V[4]=0;V[5]=0;
if(v&&isFinite(v.x)&&isFinite(v.y)&&isFinite(v.z)){
var a=shot.at,A1=_missAt.at;
A1.x=a.x+v.x*0.01;A1.y=a.y+v.y*0.01;A1.z=a.z+v.z*0.01;
var b2=this._shotBall(_missAt);
if(b2){V[3]=(b2.x-V[0])*100;V[4]=(b2.y-V[1])*100;V[5]=(b2.z-V[2])*100;}
}

var P=_missP||(_missP=new Pose()),h=(MISS_N-1)/2;
for(j=0;j<MISS_N;j++){
var dt=(j-h)*M.dt,ct=S.mc+dt;
i=j*3;_missT[j]=dt;_missL[j]=dt>= -(ce*0.5+0.005)?M.lags.length:1;
if(ct<0||ct>def.dur){_missW[j]= -1;continue;}
_missW[j]=missW(S,ct);
sampleClip(def,ct,P,true);
var q=P.bq,qx=q[0],qy=q[1],qz=q[2],qw=q[3];
_missO[i]=P.bp[0];_missO[i+1]=P.bp[1];_missO[i+2]=P.bp[2];
_missD[i]= -2*(qx*qy-qw*qz);_missD[i+1]= -(1-2*(qx*qx+qz*qz));_missD[i+2]= -2*(qy*qz+qw*qx);
}
var near=missNear(0,0,0,0,_missJ);
if(near>=M.clr)return;

var ux=0,uy=1,uz=0,kb=shot.beaten;
if(kb==='outside'){uy=0;uz= -1;}
else if(kb==='inside'){uy=0;uz=1;}
else if(kb!=='under'){
i=_missJ[0]*3;
var tb=_missJ[1],bx=V[0]+V[3]*tb,by=V[1]+V[4]*tb,bz=V[2]+V[5]*tb,b0=M.blade0,ln=BAT_TOE-b0;
var sx=_missD[i]*ln,sy=_missD[i+1]*ln,sz=_missD[i+2]*ln;
var ox=_missO[i]+_missD[i]*b0,oy=_missO[i+1]+_missD[i+1]*b0,oz=_missO[i+2]+_missD[i+2]*b0;
var tt=((bx-ox)*sx+(by-oy)*sy+(bz-oz)*sz)/(ln*ln);tt=tt<0?0:tt>1?1:tt;
var gx=ox+sx*tt-bx,gy=oy+sy*tt-by,gz=oz+sz*tt-bz,gl=Math.sqrt(gx*gx+gy*gy+gz*gz);
if(gl>0.02){ux=gx/gl;uy=gy/gl;uz=gz/gl;}
else if(by>0.6){uy=0;uz= -1;}
}


var D3=_missU,bk= -1,bu=0,fk=0,fu=0,far=near;
D3[0]=ux;D3[1]=uy;D3[2]=uz;D3[3]=0;D3[4]=1;D3[5]=0;D3[6]=0;D3[7]=0;D3[8]= -1;
D3[9]=0;D3[10]=0;D3[11]=1;D3[12]=0;D3[13]= -1;D3[14]=0;D3[15]= -1;D3[16]=0;D3[17]=0;
for(var cu=0;cu<6;cu++){
var cx=D3[cu*3],cy=D3[cu*3+1],cz=D3[cu*3+2];
for(var k=M.step;k<=M.max+1e-6&&(bk<0||k<bk);k+=M.step){
var nk=missNear(cx,cy,cz,k,null);
if(nk>=M.clr){bk=k;bu=cu;break;}
if(nk>far){far=nk;fk=k;fu=cu;}
}
if(cu===0&&bk>0&&bk<=M.own)break;
}
if(bk<0){bk=fk;bu=fu;}
if(!(bk>0))return;
S.mx=D3[bu*3];S.my=D3[bu*3+1];S.mz=D3[bu*3+2];S.ma=bk;
S.mw=true;
};

function missTurnBat(P,ux,uy,uz,ang){
var q=P.bq,qx=q[0],qy=q[1],qz=q[2],qw=q[3];
var dx= -2*(qx*qy-qw*qz),dy= -(1-2*(qx*qx+qz*qz)),dz= -2*(qy*qz+qw*qx);
var ax=dy*uz-dz*uy,ay=dz*ux-dx*uz,az=dx*uy-dy*ux,sn=Math.sqrt(ax*ax+ay*ay+az*az);
if(sn<1e-4)return;
var full=Math.atan2(sn,dx*ux+dy*uy+dz*uz);
if(ang>full)ang=full;
var h=ang/2,s=Math.sin(h)/sn,rx=ax*s,ry=ay*s,rz=az*s,rw=Math.cos(h);

q[0]=rw*qx+rx*qw+ry*qz-rz*qy;
q[1]=rw*qy-rx*qz+ry*qw+rz*qx;
q[2]=rw*qz+rx*qy-ry*qx+rz*qw;
q[3]=rw*qw-rx*qx-ry*qy-rz*qz;
}


Character.prototype._shotTime=function(S,D){
var ce=S.ce,x;
if(S.shift!==0&&D>ce*0.3&&D<ce+0.22){
x=D<ce?(D-ce*0.3)/(ce*0.7):1-(D-ce)/0.22;
D+=S.shift*x*x*(3-2*x);
}
if(S.edge&&D>ce){
x=D-ce;
var held=ce+0.085*(1-Math.exp(-x/0.045));
if(x<0.85)D=held;
else{x=(x-0.85)/0.45;x=x>1?1:x;D=held+(D-held)*x*x*(3-2*x);}
}
S.ts=D<0?0:D;
};

function yawQ(a,i,phi){
var sy=Math.sin(phi/2),cy=Math.cos(phi/2),x=a[i],y=a[i+1],z=a[i+2],w=a[i+3];
a[i]=cy*x+sy*z;a[i+1]=sy*w+cy*y;a[i+2]=cy*z-sy*x;a[i+3]=cy*w-sy*y;
}
function yawV(v,c,s){var x=v[0],z=v[2];v[0]=x*c+z*s;v[2]= -x*s+z*c;}


Character.prototype._shapeShot=function(S,P,D){
var ce=S.ce,w,x;

if(S.mw){
w=missW(S,D);
if(w>0)missTurnBat(P,S.mx,S.my,S.mz,S.ma*w);
}
if(S.hw&&D>S.h0){
x=(D-S.h0)/0.2;w=x>=1?1:x*x*(3-2*x);
if(D>S.h1){x=(D-S.h1)/0.4;w*=x>=1?0:1-x*x*(3-2*x);}
if(w>0){
w*=MISS.look;
slerpQ(P.q,JI.neck*4,P.q,JI.neck*4,_missLook.q,JI.neck*4,w);
slerpQ(P.q,JI.head*4,P.q,JI.head*4,_missLook.q,JI.head*4,w);
}
}
if(S.on){
if(D<=0)w=0;
else if(D<ce){x=D/ce;w=x*x*(3-2*x);}
else if(D<ce+0.05)w=1;



else if(D<ce+0.2){x=(D-ce-0.05)/0.15;w=1-x*x*(3-2*x);}
else w=0;
if(w>0){
P.bp[0]+=S.ox*w;P.bp[1]+=S.oy*w;P.bp[2]+=S.oz*w;
var go=S.st.def===CLIP_DEFS.drive_straight||S.st.def===CLIP_DEFS.drive_off?0.55:0.3;
P.r[0]+=S.ox*go*w;P.r[2]+=S.oz*go*w;
P.r[1]+=(S.oy<0?S.oy*0.45:S.oy*0.12)*w;
}
}
if(S.aim!==0&&D>ce){
x=(D-ce)/0.14;w=x>=1?1:x*x*(3-2*x);
var end=S.dur-0.45;
if(D>end){x=(D-end)/0.4;w*=x>=1?0:1-x*x*(3-2*x);}
if(w>0){
var phi= -S.aim*w,c=Math.cos(phi),s=Math.sin(phi);
var px=P.r[0],pz=P.r[2],bx=P.bp[0]-px,bz=P.bp[2]-pz;
P.bp[0]=px+bx*c+bz*s;P.bp[2]=pz-bx*s+bz*c;
yawQ(P.bq,0,phi);
yawV(P.pl,c,s);yawV(P.pr,c,s);
yawQ(P.q,JI.hips*4,phi*0.4);
yawQ(P.q,JI.chest*4,phi*0.35);
}
}
};










var FIELD_TURN={catch_high:1,catch_low:1,pickup:1,throw:1,dive:1,keeper_catch:1};
Character.prototype._turnWatch=function(clip,prev){
var T=this._turn;
if(clip==='bat_run'&&this.hasBat&&prev!=='bat_run'&&prev!=='run_turn'&& !T.on){
T.armed=true;T.dur=0.24;T.min=0.3;T.run=true;
T.yaw0=this._shownYaw;
}else if(FIELD_TURN[clip]===1&& !this.hasBat&& !T.on){
T.armed=true;T.dur=0.13;T.min=0.06;T.run=false;
T.yaw0=this._shownYaw;
}
};
Character.prototype._turnEase=function(dt){
var T=this._turn,body=this.body;
if(T.armed){
T.armed=false;
var dy=this.root.rotation.y-T.yaw0;
dy=Math.atan2(Math.sin(dy),Math.cos(dy));
if(Math.abs(dy)>T.min){T.on=true;T.off=this._mirror?dy: -dy;T.t=0;}
if(T.run)this._lockSet(T.on?T.off:0);
}
if(!T.on)return;
T.t+=dt;
var k=T.t/T.dur;
if(k>=1){T.on=false;body.rotation.y=0;}
else if(T.run)body.rotation.y=T.off*(1-k*k*(3-2*k));
else{k=1-k;body.rotation.y=T.off*k*k*k;}
this._poseDirty=true;
};







var FOOT_LOCK={reach:0.98};
var _flM=new THREE.Matrix4(),_flI=new THREE.Matrix4(),_flQ=new THREE.Quaternion(),_flE=new THREE.Euler(),_flV=new THREE.Vector3(),_flS=new THREE.Vector3();
Character.prototype._lockSet=function(off){
var p=this._pose,L=this._lock,r=this.root,s,f;
L.on=0;L.t=0;
if(!(p.fw>0.5))return;


_flE.set(0,r.rotation.y,0);_flQ.setFromEuler(_flE);_flM.compose(r.position,_flQ,r.scale);
if(r.parent!==null)_flM.premultiply(r.parent.matrixWorld);
_flE.set(0,off,0);_flQ.setFromEuler(_flE);_flI.compose(_flV.set(0,0,0),_flQ,this.body.scale);
for(s=0;s<2;s++){
f=s?p.fr:p.fl;
if(!(f[4]<0.03&&p.x[16+s]<0.5))continue;
var yaw=f[2]*DEG,pz=f[3]<0?SOLE_HEEL_Z:FOOT_BALL_Z;
L.at[s].set(f[0]+Math.sin(yaw)*pz,f[4],f[1]+Math.cos(yaw)*pz).applyMatrix4(_flI).applyMatrix4(_flM);
L.on|=1<<s;
}
};

Character.prototype._footLock=function(dt){
var L=this._lock,p=this._pose,st=this._state,r=this.root,b=this.body,J=this.J;
L.t+=dt;
if(st===null||st.name!=='bat_run'||p.fw<0.001||L.t>1){L.on=0;return;}
r.updateMatrix();b.updateMatrix();
_flM.multiplyMatrices(r.matrix,b.matrix);
if(r.parent!==null)_flM.premultiply(r.parent.matrixWorld);
_flI.copy(_flM).invert();
var qi=JI.hips*4,Q=p.q,Rm=(RIG.upperLeg+RIG.lowerLeg)*LEG_REACH*FOOT_LOCK.reach;
_flQ.set(Q[qi],Q[qi+1],Q[qi+2],Q[qi+3]);
for(var s=0;s<2;s++){
if(!(L.on&(1<<s)))continue;
var f=s?p.fr:p.fl,yaw=f[2]*DEG,pz=f[3]<0?SOLE_HEEL_Z:FOOT_BALL_Z;
_flV.copy(L.at[s]).applyMatrix4(_flI);
var ax=_flV.x-Math.sin(yaw)*pz,ay=_flV.y,az=_flV.z-Math.cos(yaw)*pz;
_flS.copy((s?J.hipR:J.hipL).position).applyQuaternion(_flQ);
_flS.x+=p.r[0];_flS.y+=RIG.hipsY+p.r[1];_flS.z+=p.r[2];

var dx=ax-_flS.x,dy=ay+RIG.ankle-_flS.y,dz=az-_flS.z;
if(dx*dx+dy*dy+dz*dz>Rm*Rm){
var hz=Math.sqrt(dx*dx+dz*dz),hm=dy<0&& -dy<Rm?Math.sqrt(Rm*Rm-dy*dy):0;
if(hm>0){ax=_flS.x+dx*hm/hz;az=_flS.z+dz*hm/hz;}
else{ax=_flS.x;az=_flS.z;ay=_flS.y-Rm-RIG.ankle;}
}
f[0]=ax;f[1]=az;f[4]=ay;
}
};


Character.prototype._applyPose=function(pose,dt){
var arr=this._jointArr,q=pose.q,i;
this._poseDirty=true;
for(i=0;i<NJ;i++)arr[i].quaternion.set(q[i*4],q[i*4+1],q[i*4+2],q[i*4+3]);
var st=this._state,J=this.J;

if(st&&this._breW>0.001){
var br=Math.sin(this._time*1.9)*this._breW;
_qa.setFromAxisAngle(X_AXIS,-1.3*DEG*br);
J.chest.quaternion.multiply(_qa);
_eA.set(0,0,1.0*DEG*br);
J.shoulderL.quaternion.premultiply(_qb.setFromEuler(_eA));
_eA.set(0,0,-1.0*DEG*br);
J.shoulderR.quaternion.premultiply(_qb.setFromEuler(_eA));
}
if(Math.abs(this._headAdd)>0.01){
_qa.setFromAxisAngle(X_AXIS,this._headAdd*DEG);
J.head.quaternion.premultiply(_qa);
_qa.setFromAxisAngle(X_AXIS,this._headAdd*0.5*DEG);
J.neck.quaternion.premultiply(_qa);
}

var X=pose.x;
if(this._shOff||X[8]!==0||X[9]!==0||X[10]!==0||X[11]!==0){
J.shoulderL.position.set(this._sx,RIG.shoulderY+X[8],X[9]);
J.shoulderR.position.set(-this._sx,RIG.shoulderY+X[10],X[11]);
this._shOff=X[8]!==0||X[9]!==0||X[10]!==0||X[11]!==0;
}
J.hips.position.set(pose.r[0],RIG.hipsY+pose.r[1],pose.r[2]);
var fw=clamp(pose.fw,0,1);
if(pose.g>0.001&&fw<0.999){this._groundOffset();J.hips.position.y+=GO.v*pose.g*(1-fw);}

var RCH=this._reach,reach=RCH!==null&&RCH.st===st&&RCH.w>0.001;
if(reach)this._reachBody(RCH,pose,fw);
if(fw>0.001)this._solveLegs(pose,fw);




if(fw<0.999){
this._groundOffset();
if(GO.v>GROUND_CLAMP)J.hips.position.y+=GO.v-GROUND_CLAMP;
}
if(this.hasBat){
this._setBatAnchor(pose.ba);
if(pose.bw>0.001)this._solveBat(pose,dt);
else if(this._batAnchor===0)this._setBatInHand(Q_HAND_R,GRIP_ONE_Y);
}
if(reach)this._reachArms(RCH);


var xf=this._xf.on&&this._xf.st===st&&this._fadeK<1;
if(xf)this._armsBlend(this._fadeK);
if(this._detail===0){
var lockR= !xf&&this.hasBat&&this._batAnchor===0&&pose.bw>=0.999;
this._keepOut(lockR,lockR&&pose.lw>=0.999,dt);
if(xf&&this._batAnchor===0)this._clearHeldBat();
}
var fm=pose.finger|0;
if(fm!==this._fingerMask){this._fingerMask=fm;this._refreshHands();}
if(this.blob){

var bsc=this.body.scale;
this.blob.x=J.hips.position.x*bsc.x;this.blob.z=J.hips.position.z*bsc.z;this.blob.s=this._blobS;
if(this._detail===0)this._footSpots(bsc);else this.blob.fOn=false;
}
};




Character.prototype._footSpots=function(bsc){
var J=this.J,hq=J.hips.quaternion,hp=J.hips.position,b=this.blob,F=b.f||(b.f=[0,0,0,0,0,0]);
for(var s=0;s<2;s++){
var hip=s?J.hipR:J.hipL,knee=s?J.kneeR:J.kneeL,foot=s?J.footR:J.footL;
_qa.copy(hq).multiply(hip.quaternion);
_va.copy(hip.position).applyQuaternion(hq).add(hp);
_vb.copy(knee.position).applyQuaternion(_qa).add(_va);
_qb.copy(_qa).multiply(knee.quaternion);
_vb.add(_vd.copy(foot.position).applyQuaternion(_qb));
F[s*3]=_vb.x*bsc.x;F[s*3+1]=(_vb.y-RIG.ankle)*bsc.y;F[s*3+2]=_vb.z*bsc.z;
}
b.fOn=true;
};


var GO={v:0.5};
var GROUND_CLAMP=0.006;

Character.prototype._groundOffset=function(){
var J=this.J,minY=Infinity;
var hq=J.hips.quaternion,hp=J.hips.position;
for(var s=0;s<2;s++){
var hip=s?J.hipR:J.hipL,knee=s?J.kneeR:J.kneeL,foot=s?J.footR:J.footL;
_qa.copy(hq).multiply(hip.quaternion);
_va.copy(hip.position).applyQuaternion(hq).add(hp);
_vb.copy(knee.position).applyQuaternion(_qa).add(_va);
_qb.copy(_qa).multiply(knee.quaternion);
_vb.add(_vd.copy(foot.position).applyQuaternion(_qb));
_qb.multiply(foot.quaternion);
for(var k=0;k<2;k++){
_vc.x=0;_vc.y= -RIG.ankle;_vc.z=k?SOLE_TOE_Z:SOLE_HEEL_Z;
_vc.applyQuaternion(_qb).add(_vb);
if(_vc.y<minY)minY=_vc.y;
}
}
GO.v= -minY;
};







Character.prototype._solveLegs=function(pose,w){
var J=this.J,hq=J.hips.quaternion,hp=J.hips.position,s,R=(RIG.upperLeg+RIG.lowerLeg)*LEG_REACH;
var T=_legT,QF=_legQ;
for(s=0;s<2;s++){
var f=s?pose.fr:pose.fl,yaw=f[2]*DEG,heel=f[3]*DEG;
_eA.set(heel,yaw,f[5]*DEG,'YXZ');
QF[s].setFromEuler(_eA);


var sy=Math.sin(yaw),cy=Math.cos(yaw),pz=heel<0?SOLE_HEEL_Z:FOOT_BALL_Z;
T[s].set(f[0]+sy*pz,f[4],f[1]+cy*pz);
T[s].sub(_va.set(0,-RIG.ankle,pz).applyQuaternion(QF[s]));
}

var drop=0;
for(s=0;s<2;s++){
if(pose.x[16+s]>=0.5)continue;
var hip=s?J.hipR:J.hipL;
_vb.copy(hip.position).applyQuaternion(hq).add(hp);
_vc.subVectors(T[s],_vb);
var hz=_vc.x*_vc.x+_vc.z*_vc.z,need=_vc.y+Math.sqrt(Math.max(0,R*R-hz));
if(need<drop)drop=need;
}
hp.y+=drop*w;
for(s=0;s<2;s++){
var hipJ=s?J.hipR:J.hipL,knee=s?J.kneeR:J.kneeL,foot=s?J.footR:J.footL;
var S=_vb.copy(hipJ.position).applyQuaternion(hq).add(hp);
_vc.set(0,0,1).applyQuaternion(QF[s]);
_vc.y=0.15;

var ksw=pose.x[14+s];
if(ksw!==0)_vc.applyAxisAngle(_vkn.subVectors(S,T[s]).normalize(),ksw*DEG);
solveTwoBoneLeg(S,T[s],_vc,RIG.upperLeg,RIG.lowerLeg,_qc,_qd);
_qe.copy(hq).invert().multiply(_qc);
_qf.copy(_qc).multiply(_qd).invert().multiply(QF[s]);
var wl=w*(1-pose.x[16+s]);
if(wl>=0.999){hipJ.quaternion.copy(_qe);knee.quaternion.copy(_qd);foot.quaternion.copy(_qf);}
else{hipJ.quaternion.slerp(_qe,wl);knee.quaternion.slerp(_qd,wl);foot.quaternion.slerp(_qf,wl);}
}
};







var _gripLY=GRIP_L_Y,_qgt=new THREE.Quaternion(),_Y1=new THREE.Vector3(0,1,0);
Character.prototype._solveBat=function(pose,dt){

var J=this.J,bw=pose.bw,lw1=pose.lw;
bw=bw<0?0:bw>1?1:bw;
lw1=lw1<0?0:lw1>1?1:lw1;
var lw=lw1*bw;

_qcw.copy(J.hips.quaternion).multiply(J.spine.quaternion);
_pc.copy(J.spine.position).applyQuaternion(J.hips.quaternion).add(J.hips.position);
_vh.copy(J.chest.position).applyQuaternion(_qcw);
_pc.add(_vh);
_qcw.multiply(J.chest.quaternion);

_qf.set(pose.bq[0],pose.bq[1],pose.bq[2],pose.bq[3]);
var origin=_vf.set(pose.bp[0],pose.bp[1],pose.bp[2]);


var X=pose.x,gy=GRIP_ONE_Y+(GRIP_R_Y-GRIP_ONE_Y)*lw1+X[2];
_gripLY=GRIP_L_Y+X[0];


var fR=X[13],bwR=fR>0?bw*(1-fR):bw;
if(X[12]>0)lw*=1-X[12];


var full=this._detail===0;
KO.full=false;
this._clearBat(origin,_qf,gy,lw);
KO.full=full;
if(full){


headFrame(J);
var kc=this._shotFx!==null&&this._shotFx.st===this._state?this._shotFx.kc:1;
if(kc>0){
if(kc<1){_vkc.copy(origin);_qkc.copy(_qf);}
this._clearBat(origin,_qf,gy,lw);
this._clearBlade(origin,_qf,gy);
this._clearArmsHead(origin,_qf,gy,lw);
if(kc<1){origin.lerpVectors(_vkc,origin,kc);_qf.copy(_qkc.slerp(_qf,kc));}
}
}
_vr.set(0,gy,0).applyQuaternion(_qf).add(origin);
_vg.set(0,RIG.fist,0).applyQuaternion(_qe.copy(_qf).multiply(Q_HAND_R)).add(_vr);



var pr=this._clearElbow(J.shoulderR,_vg,pose.pr,_poleR);
if(full)pr=this._limitSwivel(1,J.shoulderR,_vg,pr,dt);else this._armsFresh();
var gR=this._armGlove(J.shoulderR,_vr,_qf,pr,false,this._gloveR);
if(X[3]!==0)gR.premultiply(_qgt.setFromAxisAngle(_Y1,X[3]*DEG));
if(X[6]!==0||X[7]!==0)cockGlove(gR,X[6],-X[7]);
if(full)gR=this._limitGlove(1,gR,dt);
_qe.copy(_qf).multiply(gR);
_vg.set(0,RIG.fist,0).applyQuaternion(_qe).add(_vr);
this._solveArm(J.shoulderR,J.elbowR,J.handR,_vg,_qe,pr,bwR);

_oaS.copy(J.shoulderR.position);_qU2.copy(J.shoulderR.quaternion);
_oaE.set(0,-RIG.upperArm,0).applyQuaternion(_qU2).add(_oaS);
_qU2.multiply(J.elbowR.quaternion);
_oaW.set(0,-RIG.lowerArm,0).applyQuaternion(_qU2).add(_oaE);

var gUsed=bw>=0.999?gR:this._gloveRB.copy(Q_HAND_R).slerp(gR,bw),S;
if(fR>0)this._batFree(origin,_qf);
else this._setBatInHand(gUsed,gy);
if(lw>0.001&&fR>0){
S=_vk.set(0,_gripLY,0).applyQuaternion(_qf).add(origin);
_ql.copy(_qf);
}else if(lw>0.001){



S=_vk.copy(J.shoulderR.position).applyQuaternion(_qcw).add(_pc);
var qU=_qk.copy(_qcw).multiply(J.shoulderR.quaternion);
S.add(_vl.set(0,-RIG.upperArm,0).applyQuaternion(qU));
qU.multiply(J.elbowR.quaternion);
S.add(_vl.set(0,-RIG.lowerArm,0).applyQuaternion(qU));
qU.multiply(J.handR.quaternion);
S.add(_vl.set(0,-RIG.fist,0).applyQuaternion(qU));
_ql.copy(gUsed).invert().premultiply(qU);
S.add(_vl.set(0,_gripLY-gy,0).applyQuaternion(_ql));
}
if(lw>0.001){
_vg.set(0,RIG.fist,0).applyQuaternion(_qk.copy(_ql).multiply(Q_HAND_L)).add(S);
OA.on=true;
var pl=this._clearElbow(J.shoulderL,_vg,pose.pl,_poleL);
if(full)pl=this._limitSwivel(0,J.shoulderL,_vg,pl,dt);
OA.on=false;
var gL=this._armGlove(J.shoulderL,S,_ql,pl,true,this._gloveL);
if(X[1]!==0)gL.premultiply(_qgt.setFromAxisAngle(_Y1,X[1]*DEG));
if(X[4]!==0||X[5]!==0)cockGlove(gL,X[4],X[5]);
if(full)gL=this._limitGlove(0,gL,dt);
_qk.copy(_ql).multiply(gL);
_vg.set(0,RIG.fist,0).applyQuaternion(_qk).add(S);
this._solveArm(J.shoulderL,J.elbowL,J.handL,_vg,_qk,pl,lw);
}
};


var _cgU=new THREE.Vector3(),_cgA=new THREE.Vector3();
function cockGlove(g,cock,roll){
if(cock!==0){
_cgU.set(0,1,0).applyQuaternion(g);
_cgA.crossVectors(_Y1,_cgU);
var l=_cgA.length();
if(l>1e-6)g.premultiply(_qgt.setFromAxisAngle(_cgA.multiplyScalar(1/l),cock*DEG));
}
if(roll!==0)g.multiply(_qgt.setFromAxisAngle(_Y1,roll*DEG));
return g;
}


var _bfQ=new THREE.Quaternion(),_bfP=new THREE.Vector3(),_bfV=new THREE.Vector3();
Character.prototype._batFree=function(origin,qBat){
var J=this.J,p=this.batPivot;
_bfQ.copy(_qcw).multiply(J.shoulderR.quaternion);
_bfP.copy(J.shoulderR.position).applyQuaternion(_qcw).add(_pc);
_bfP.add(_bfV.set(0,-RIG.upperArm,0).applyQuaternion(_bfQ));
_bfQ.multiply(J.elbowR.quaternion);
_bfP.add(_bfV.set(0,-RIG.lowerArm,0).applyQuaternion(_bfQ));
_bfQ.multiply(J.handR.quaternion).invert();
p.quaternion.copy(_bfQ).multiply(qBat);
p.position.copy(origin).sub(_bfP).applyQuaternion(_bfQ);
};




var BODY_R=[[-0.32,0.155],[-0.182,0.162],[-0.16,0.157],[-0.1,0.15],[-0.05,0.143],[0.06,0.15],[0.17,0.163],
[0.24,0.17],[0.285,0.166],[0.325,0.146],[0.352,0.094]];
var GLOVE_R=0.04;
function bodyDepth(y){return y< -0.2?0.8:y>0.24?YOKE_Z:lerp(0.95,0.62,U.smoothstep(-0.1,0.07,y));}






var GIB={dep:0.5};
function gloveInBody(P,bd,n){
GIB.dep=0;
var y=P.y,last=BODY_R.length-1,k;
if(y<=BODY_R[0][0]||y>=BODY_R[last][0])return false;
var r=BODY_R[0][1];
for(var i=1;i<=last;i++){
if(y<=BODY_R[i][0]){var r0=BODY_R[i-1][1];r=r0+(BODY_R[i][1]-r0)*((y-BODY_R[i-1][0])/(BODY_R[i][0]-BODY_R[i-1][0]));break;}
}
r*=y<0.1?bd.w*bd.belly:bd.w;

var depth;
if(y< -0.2)depth=0.8;
else if(y>0.24)depth=YOKE_Z;
else{k=(y- -0.1)/(0.07- -0.1);k=k<0?0:k>1?1:k;depth=0.95+(0.62-0.95)*(k*k*(3-2*k));}
var rx=r+GLOVE_R,rz=r*depth+GLOVE_R,q=Math.sqrt(P.x*P.x/(rx*rx)+P.z*P.z/(rz*rz));
if(q>=1)return false;
var nx=P.x/(rx*rx),nz=P.z/(rz*rz),l2=nx*nx+0*0+nz*nz;
if(l2<1e-12)n.set(0,0,1);
else{k=1/(Math.sqrt(l2)||1);n.set(nx*k,0*k,nz*k);}
GIB.dep=(1-q)*Math.min(rx,rz);
return true;
}




var HEAD_SK=RIG.headScale/1.02;
var HEAD_CY=0.158*1.1*HEAD_SK,HEAD_RX=0.15*HEAD_SK,HEAD_RY=0.188*HEAD_SK,HEAD_RZ=0.165*HEAD_SK;
var _koQ=new THREE.Quaternion(),_koQi=new THREE.Quaternion(),_koH=new THREE.Vector3(),_koV=new THREE.Vector3();
var KO={dep:0.5,full:true};

function headFrame(J){
_koQ.copy(J.neck.quaternion).multiply(J.head.quaternion);
_koH.set(0,HEAD_CY,0).applyQuaternion(_koQ).add(J.neck.position);
_koQi.copy(_koQ).invert();
}


function inHead(P,r,n){
KO.dep=0;
var hx=P.x-_koH.x,hy=P.y-_koH.y,hz=P.z-_koH.z,hr=HEAD_RY+r;
if(hx*hx+hy*hy+hz*hz>=hr*hr)return false;
_koV.copy(P).sub(_koH).applyQuaternion(_koQi);
var x=_koV.x,y=_koV.y,z=_koV.z,rx=HEAD_RX+r,ry=HEAD_RY+r,rz=HEAD_RZ+r;
var q=Math.sqrt(x*x/(rx*rx)+y*y/(ry*ry)+z*z/(rz*rz));
if(q>=1)return false;
var nx=x/(rx*rx),ny=y/(ry*ry),nz=z/(rz*rz),l2=nx*nx+ny*ny+nz*nz;
if(l2<1e-12)n.set(0,0,1);else{var k=1/Math.sqrt(l2);n.set(nx*k,ny*k,nz*k);}
n.applyQuaternion(_koQ);
KO.dep=(1-q)*(rx<ry?(rx<rz?rx:rz):(ry<rz?ry:rz));
return true;
}
var _vbi=new THREE.Vector3(),_vbn=new THREE.Vector3(),_vbp=new THREE.Vector3(),_qbi=new THREE.Quaternion();






Character.prototype._clearBat=function(origin,qBat,gripY,lw){
_qbi.copy(_qcw).invert();
for(var it=0;it<3;it++){
var best=0;
for(var s=0;s<2;s++){
if(s===1&&lw<0.5)break;
_vbi.set(0,s?_gripLY:gripY,0).applyQuaternion(qBat).add(origin).sub(_pc).applyQuaternion(_qbi);
var dep=gloveInBody(_vbi,this._bd,_vbn)?GIB.dep:0;
if(dep>best){best=dep;_vbp.copy(_vbn).applyQuaternion(_qcw);}
if(KO.full&&inHead(_vbi,GLOVE_R,_vbn)&&KO.dep>best){best=KO.dep;_vbp.copy(_vbn).applyQuaternion(_qcw);}
}
if(best<1e-4)return;
origin.addScaledVector(_vbp,best+0.004);
}
};




var _ahW=new THREE.Vector3(),_ahT=new THREE.Vector3(),_ahC=new THREE.Vector3(),_ahU=new THREE.Vector3(),_ahP=new THREE.Vector3();
var _ahQ=new THREE.Quaternion(),_ahN=new THREE.Vector3(),_ahB=new THREE.Vector3();
Character.prototype._clearArmsHead=function(origin,qBat,gy,lw){
var a=RIG.upperArm,b=RIG.lowerArm;
for(var it=0;it<2;it++){
var best=0;
for(var s=0;s<2;s++){
if(s===0&&lw<0.5)continue;
var S=s?this.J.shoulderR.position:this.J.shoulderL.position;
_ahW.set(0,s?gy:_gripLY,0).applyQuaternion(qBat).add(origin);
_ahW.add(_ahT.set(0,RIG.fist,0).applyQuaternion(_ahQ.copy(qBat).multiply(s?Q_HAND_R:Q_HAND_L)));
_ahW.sub(_pc).applyQuaternion(_qbi);
var nx=_ahW.x-S.x,ny=_ahW.y-S.y,nz=_ahW.z-S.z,d=Math.sqrt(nx*nx+ny*ny+nz*nz);
if(d<1e-4)continue;


var ew=d-a>b?d-a:a-d>b?a-d:b,far=HEAD_RY+0.036+0.8*ew;
if(_ahW.distanceToSquared(_koH)>=far*far)continue;
nx/=d;ny/=d;nz/=d;
var dc=d<a-b+0.01?a-b+0.01:d>a+b-1e-4?a+b-1e-4:d;
var cosA=(a*a+dc*dc-b*b)/(2*a*dc),sinA=Math.sqrt(Math.max(0,1-cosA*cosA));
_ahC.set(S.x+nx*a*cosA,S.y+ny*a*cosA,S.z+nz*a*cosA);
_ahU.copy(_ahC).sub(_koH);
var ud=_ahU.x*nx+_ahU.y*ny+_ahU.z*nz;
_ahU.set(_ahU.x-nx*ud,_ahU.y-ny*ud,_ahU.z-nz*ud);
var ul=_ahU.length();
if(ul<1e-4)continue;
_ahU.multiplyScalar(a*sinA/ul).add(_ahC);
for(var k=0;k<3;k++){
_ahP.copy(_ahU).lerp(_ahW,0.2+k*0.3);
if(inHead(_ahP,0.036,_ahN)&&KO.dep>best){best=KO.dep;_ahB.copy(_ahN);}
}
}
if(best<0.005)return;
origin.addScaledVector(_ahB.applyQuaternion(_qcw),best+0.004);
}
};

var BLADE_Y=[-0.17,-0.32,-0.47,-0.62,-0.72,0.17],BLADE_R=0.03;
var _vbg=new THREE.Vector3(),_vbv=new THREE.Vector3(),_vba=new THREE.Vector3(),_qbr=new THREE.Quaternion();






Character.prototype._clearBlade=function(origin,qBat,gripY){
_vbg.set(0,gripY,0).applyQuaternion(qBat).add(origin);
for(var it=0;it<3;it++){
var best=0,by=0;
for(var i=0;i<BLADE_Y.length;i++){
var y=BLADE_Y[i],r=i===BLADE_Y.length-1?0.02:BLADE_R;
_vbi.set(0,y,0).applyQuaternion(qBat).add(origin).sub(_pc).applyQuaternion(_qbi);
if(gloveInBody(_vbi,this._bd,_vbn)&&GIB.dep-(GLOVE_R-r)>best){best=GIB.dep-(GLOVE_R-r);by=y;_vbp.copy(_vbn).applyQuaternion(_qcw);}
if(inHead(_vbi,r,_vbn)&&KO.dep>best){best=KO.dep;by=y;_vbp.copy(_vbn).applyQuaternion(_qcw);}
}
if(best<1e-3)return;
var push=best+0.005;
_vbv.set(0,by,0).applyQuaternion(qBat).add(origin).sub(_vbg);
var lv=_vbv.length();
_vba.crossVectors(_vbv,_vbp);
var la=_vba.length();
if(lv<0.05||la<0.3*lv){origin.addScaledVector(_vbp,push);_vbg.addScaledVector(_vbp,push);continue;}
_vba.multiplyScalar(1/la);
_qbr.setFromAxisAngle(_vba,push/la);
qBat.premultiply(_qbr);
origin.sub(_vbg).applyQuaternion(_qbr).add(_vbg);
}
};



var _pvQi=new THREE.Quaternion(),_pvV=new THREE.Vector3();
function inPelvis(J,bd,P,r,n){
KO.dep=0;
var pw=bd.w*bd.belly,pr=(0.153*pw>0.154?0.153*pw:0.154)+r,px=P.x-J.hips.position.x,py=P.y-J.hips.position.y,pz=P.z-J.hips.position.z;
if(px*px+py*py+pz*pz>=pr*pr+0.0256)return false;
_pvQi.copy(J.hips.quaternion).invert();
_pvV.copy(P).sub(J.hips.position).applyQuaternion(_pvQi);
var y=_pvV.y;
if(y<= -0.16||y>=0.062)return false;
var w=bd.w*bd.belly,rb=0.153*w>0.154?0.153*w:0.154,R;
if(y< -0.085)R=rb;
else if(y< -0.05)R=rb+(0.144*w-rb)*(y+0.085)/0.035;
else if(y<0)R=0.144*w+(0.12-0.144)*w*(y+0.05)/0.05;
else R=0.12*w*(1-y/0.066);
var zf=y< -0.1?0.7:y> -0.04?0.9:0.7+0.2*(y+0.1)/0.06;
var rx=R+r,rz=R*zf+r,x=_pvV.x,z=_pvV.z,q=Math.sqrt(x*x/(rx*rx)+z*z/(rz*rz));
if(q>=1)return false;
var nx=x/(rx*rx),nz=z/(rz*rz),l2=nx*nx+nz*nz;
if(l2<1e-12)n.set(0,0,1);else{var k=1/Math.sqrt(l2);n.set(nx*k,0,nz*k);}
n.applyQuaternion(J.hips.quaternion);
KO.dep=(1-q)*(rx<rz?rx:rz);
return true;
}







var SWIVEL_RATE=1000*DEG;
Character.prototype._limitSwivel=function(side,shoulder,W,p,dt){
var S=this._swv;
if(S===null)S=this._swv={frame:[-1,-1],spent:[0,0],m:[new Float32Array(3),new Float32Array(3)],used:[false,false],out:[new Float32Array(3),new Float32Array(3)]};
var sh=_vsw.copy(shoulder.position).applyQuaternion(_qcw).add(_pc);
var nx=W.x-sh.x,ny=W.y-sh.y,nz=W.z-sh.z,nl=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;
nx/=nl;ny/=nl;nz/=nl;
var o=S.out[side],q=S.m[side],d=p[0]*nx+p[1]*ny+p[2]*nz;
var mx=p[0]-nx*d,my=p[1]-ny*d,mz=p[2]-nz*d,ml=Math.sqrt(mx*mx+my*my+mz*mz);
if(ml<1e-4){o[0]=p[0];o[1]=p[1];o[2]=p[2];return o;}
mx/=ml;my/=ml;mz/=ml;


var snap= !S.used[side]||this._frozen||dt>0.25||(this._xf.on&&this._xf.st===this._state);
if(!snap&& !(dt>0)){

var hd=q[0]*nx+q[1]*ny+q[2]*nz,hx=q[0]-nx*hd,hy=q[1]-ny*hd,hz=q[2]-nz*hd,hl=Math.sqrt(hx*hx+hy*hy+hz*hz);
if(hl>1e-3){mx=hx/hl;my=hy/hl;mz=hz/hl;}
}else if(!snap){

var pd=q[0]*nx+q[1]*ny+q[2]*nz,px=q[0]-nx*pd,py=q[1]-ny*pd,pz=q[2]-nz*pd,pl=Math.sqrt(px*px+py*py+pz*pz);
if(pl>1e-3){
px/=pl;py/=pl;pz/=pl;
if(S.frame[side]!==this._renders){S.frame[side]=this._renders;S.spent[side]=0;}
var allow=dt<1/30-S.spent[side]?dt:1/30-S.spent[side];
if(allow<0)allow=0;
S.spent[side]+=allow;
var c=px*mx+py*my+pz*mz,ang=Math.acos(c>1?1:c< -1? -1:c),max=SWIVEL_RATE*allow;
if(ang>max){
_swvA[0]=px;_swvA[1]=py;_swvA[2]=pz;_swvTo[0]=mx;_swvTo[1]=my;_swvTo[2]=mz;
slerpDir(_swvA,_swvA,_swvTo,max/ang);
mx=_swvA[0];my=_swvA[1];mz=_swvA[2];
}
}
}
q[0]=mx;q[1]=my;q[2]=mz;S.used[side]=true;
o[0]=mx;o[1]=my;o[2]=mz;
return o;
};
var _vsw=new THREE.Vector3(),_swvA=new Float32Array(3),_swvTo=new Float32Array(3);




var GLOVE_RATE=1500*DEG,_glQ=new THREE.Quaternion();
Character.prototype._limitGlove=function(side,g,dt){
var G=this._glv;
if(G===null)G=this._glv={q:[new THREE.Quaternion(),new THREE.Quaternion()],used:[false,false],frame:[-1,-1],spent:[0,0]};
var q=G.q[side];
if(!G.used[side]||this._frozen||dt>0.25){q.copy(g);G.used[side]=true;return g;}
if(!(dt>0))return g.copy(q);
if(G.frame[side]!==this._renders){G.frame[side]=this._renders;G.spent[side]=0;}
var allow=dt<1/30-G.spent[side]?dt:1/30-G.spent[side];
if(allow<0)allow=0;
G.spent[side]+=allow;
var d=q.x*g.x+q.y*g.y+q.z*g.z+q.w*g.w,ad=d<0? -d:d,ang=2*Math.acos(ad>1?1:ad),max=GLOVE_RATE*allow;
if(ang>max){_glQ.copy(q).slerp(g,max/ang);g.copy(_glQ);}
q.copy(g);
return g;
};

var _oaS=new THREE.Vector3(),_oaE=new THREE.Vector3(),_oaW=new THREE.Vector3(),_oaC=new THREE.Vector3(),_oaU=new THREE.Vector3();
var OA={on:false};


function inOtherArm(P,r,n){
KO.dep=0;
for(var g=0;g<2;g++){
var A=g?_oaE:_oaS,B=g?_oaW:_oaE,ra=g?0.036:0.042;
_oaU.copy(B).sub(A);
var l2=_oaU.x*_oaU.x+_oaU.y*_oaU.y+_oaU.z*_oaU.z,t=0;
if(l2>1e-9){t=((P.x-A.x)*_oaU.x+(P.y-A.y)*_oaU.y+(P.z-A.z)*_oaU.z)/l2;t=t<(g?0:0.35)?(g?0:0.35):t>1?1:t;}
_oaC.copy(A).addScaledVector(_oaU,t);
var dx=P.x-_oaC.x,dy=P.y-_oaC.y,dz=P.z-_oaC.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz),dep=ra+r-d;
if(dep>KO.dep){KO.dep=dep;if(d>1e-6)n.set(dx/d,dy/d,dz/d);else n.set(0,0,1);}
}
return KO.dep>0;
}
var _poleR=new Float32Array(3),_poleL=new Float32Array(3),_vpe=new THREE.Vector3(),_vps=new THREE.Vector3();
var _vpw=new THREE.Vector3(),_vpm=new THREE.Vector3(),_vpn=new THREE.Vector3(),_vpb=new THREE.Vector3();








Character.prototype._clearElbow=function(shoulder,W,pole,out){
var S=_vps.copy(shoulder.position).applyQuaternion(_qcw).add(_pc);
var l=Math.sqrt(pole[0]*pole[0]+pole[1]*pole[1]+pole[2]*pole[2])||1;
out[0]=pole[0]/l;out[1]=pole[1]/l;out[2]=pole[2]/l;
_qbi.copy(_qcw).invert();
_vpw.copy(W).sub(_pc).applyQuaternion(_qbi);
for(var it=0,itN=KO.full?6:4;it<itN;it++){
solveTwoBone(S,W,out,RIG.upperArm,RIG.lowerArm,_qU2,_qE2,1);
_vpe.set(0,-RIG.upperArm,0).applyQuaternion(_qU2).add(S).sub(_pc).applyQuaternion(_qbi);
var dep=gloveInBody(_vpe,this._bd,_vbn)?GIB.dep:0;
if(dep>0)_vpn.copy(_vbn);
if(!KO.full){if(dep<1e-4)return out;_vpn.applyQuaternion(_qcw);out[0]+=_vpn.x*dep*8;out[1]+=_vpn.y*dep*8;out[2]+=_vpn.z*dep*8;continue;}
for(var k=0;k<3;k++){
_vpm.copy(_vpe).lerp(_vpw,k*0.3);
if(inHead(_vpm,0.04,_vbn)&&KO.dep>dep){dep=KO.dep;_vpn.copy(_vbn);}
if(k>0&&gloveInBody(_vpm,this._bd,_vbn)&&GIB.dep-0.004>dep){dep=GIB.dep-0.004;_vpn.copy(_vbn);}
if(OA.on&&inOtherArm(_vpm,k?0.036:0.042,_vbn)&&KO.dep-0.012>dep){dep=KO.dep-0.012;_vpn.copy(_vbn);}
}

for(k=0;k<2;k++){
_vpm.copy(shoulder.position).lerp(_vpe,0.72+k*0.14);
if(gloveInBody(_vpm,this._bd,_vbn)&&GIB.dep-0.006>dep){dep=GIB.dep-0.006;_vpn.copy(_vbn);}
if(OA.on&&inOtherArm(_vpm,0.042,_vbn)&&KO.dep-0.012>dep){dep=KO.dep-0.012;_vpn.copy(_vbn);}
}
_vpn.applyQuaternion(_qcw);
_vpb.copy(_vpe).applyQuaternion(_qcw).add(_pc);
if(inPelvis(this.J,this._bd,_vpb,0.04,_vbn)&&KO.dep>dep){dep=KO.dep;_vpn.copy(_vbn);}
if(dep<1e-4)return out;
out[0]+=_vpn.x*dep*8;out[1]+=_vpn.y*dep*8;out[2]+=_vpn.z*dep*8;
}
return out;
};
var _vr=new THREE.Vector3(),_vs=new THREE.Vector3(),_vw=new THREE.Vector3(),_vv=new THREE.Vector3(),_vu=new THREE.Vector3();
var _qh=new THREE.Quaternion(),_qi=new THREE.Quaternion(),_qU2=new THREE.Quaternion(),_qE2=new THREE.Quaternion();






Character.prototype._armGlove=function(shoulder,F,qBat,pole,top,out){
var S=_vs.copy(shoulder.position).applyQuaternion(_qcw).add(_pc);
_qi.copy(qBat).invert();
out.copy(top?Q_HAND_L:Q_HAND_R);
for(var it=0;it<2;it++){
_qh.copy(qBat).multiply(out);
_vw.set(0,RIG.fist,0).applyQuaternion(_qh).add(F);
solveTwoBone(S,_vw,pole,RIG.upperArm,RIG.lowerArm,_qU2,_qE2,1);
_vu.set(0,-RIG.upperArm,0).applyQuaternion(_qU2).add(S);
_vv.subVectors(_vu,F).normalize().applyQuaternion(_qi);
gloveFor(_vv,top,out);
}
return out;
};

Character.prototype._setBatInHand=function(qGlove,gripY){
var p=this.batPivot;
p.quaternion.copy(qGlove).invert();
p.position.set(0,-gripY,0).applyQuaternion(p.quaternion);
p.position.y-=RIG.fist;
};
var _vsE=new THREE.Vector3(),_vsW=new THREE.Vector3(),_vsT=new THREE.Vector3(),_qsA=new THREE.Quaternion(),_qsB=new THREE.Quaternion();
var _vkc=new THREE.Vector3(),_qkc=new THREE.Quaternion();
var _sPole=new Float32Array(3),_sFk=new Float32Array(3),_sIn=new Float32Array(3);








Character.prototype._solveArm=function(shoulder,elbow,hand,W,qHand,pole,w,soft){
var S=_vh.copy(shoulder.position).applyQuaternion(_qcw).add(_pc);
var qU=_qa,qE=_qb;
if(w<0.999){
_qsA.copy(_qcw).multiply(shoulder.quaternion);
_vsE.set(0,-RIG.upperArm,0).applyQuaternion(_qsA).add(S);
_qsB.copy(_qsA).multiply(elbow.quaternion);
_vsW.set(0,-RIG.lowerArm,0).applyQuaternion(_qsB).add(_vsE);
_qsB.multiply(hand.quaternion);

var fx=_vsE.x-(S.x+_vsW.x)*0.5,fy=_vsE.y-(S.y+_vsW.y)*0.5,fz=_vsE.z-(S.z+_vsW.z)*0.5;
var fl=Math.sqrt(fx*fx+fy*fy+fz*fz),t=w;
if(fl<0.03){var tf=1-fl/0.03;t=t>tf?t:tf;}
if(fl>1e-6){_sFk[0]=fx/fl;_sFk[1]=fy/fl;_sFk[2]=fz/fl;}else{_sFk[0]=pole[0];_sFk[1]=pole[1];_sFk[2]=pole[2];}
_sIn[0]=pole[0];_sIn[1]=pole[1];_sIn[2]=pole[2];
slerpDir(_sPole,_sFk,_sIn,t);


var d0=_vsW.distanceTo(S),d1=W.distanceTo(S);
if(d0>1e-4&&d1>1e-4){
_sFk[0]=(_vsW.x-S.x)/d0;_sFk[1]=(_vsW.y-S.y)/d0;_sFk[2]=(_vsW.z-S.z)/d0;
_sIn[0]=(W.x-S.x)/d1;_sIn[1]=(W.y-S.y)/d1;_sIn[2]=(W.z-S.z)/d1;
slerpDir(_sFk,_sFk,_sIn,w);
var dd=d0+(d1-d0)*w;
W=_vsT.set(S.x+_sFk[0]*dd,S.y+_sFk[1]*dd,S.z+_sFk[2]*dd);
}else W=_vsT.copy(_vsW).lerp(W,w);
qHand=_qsB.slerp(qHand,w);
pole=_sPole;
}
solveTwoBone(S,W,pole,RIG.upperArm,RIG.lowerArm,qU,qE,soft===undefined?w:soft);

_qc.copy(_qcw).invert().multiply(qU);

_qd.copy(qU).multiply(qE).invert().multiply(qHand);
shoulder.quaternion.copy(_qc);elbow.quaternion.copy(qE);hand.quaternion.copy(_qd);
};







var _koE=new THREE.Vector3(),_koW=new THREE.Vector3(),_koF=new THREE.Vector3(),_koM=new THREE.Vector3(),_koN=new THREE.Vector3();
var _koT=new THREE.Vector3(),_koA=new THREE.Quaternion(),_koB=new THREE.Quaternion(),_koR=new THREE.Quaternion();
var _koPole=new Float32Array(3),_koPush=new THREE.Vector3();
var KO_FIST={bare:0.034,glove:0.04,keeper:0.045},KO_MIN=0.002,KO_RELEASE=0.05;
Character.prototype._keepOut=function(skipR,skipL,dt){
if(skipR&&skipL)return;
var J=this.J,bd=this._bd,chest=false,rF=KO_FIST[this._handKind]||KO_FIST.bare;
headFrame(J);
for(var s=0;s<2;s++){
if(s===1?skipR:skipL)continue;
var sh=s?J.shoulderR:J.shoulderL,el=s?J.elbowR:J.elbowL,hd=s?J.handR:J.handL;


for(var pass=0;pass<3;pass++){
_koA.copy(sh.quaternion);
_koE.set(0,-RIG.upperArm,0).applyQuaternion(_koA).add(sh.position);
_koB.copy(_koA).multiply(el.quaternion);
_koW.set(0,-RIG.lowerArm,0).applyQuaternion(_koB).add(_koE);
_koR.copy(_koB).multiply(hd.quaternion);
_koF.set(0,-RIG.fist,0).applyQuaternion(_koR).add(_koW);
_koM.copy(_koE).add(_koW).multiplyScalar(0.5);
var dep=0,kind=0;
if(gloveInBody(_koF,bd,_koN)&&GIB.dep>dep){dep=GIB.dep;_koPush.copy(_koN);kind=1;}
if(inHead(_koF,rF,_koN)&&KO.dep>dep){dep=KO.dep;_koPush.copy(_koN);kind=1;}
if(inHead(_koM,0.036,_koN)&&KO.dep>dep){dep=KO.dep;_koPush.copy(_koN);kind=2;}
if(gloveInBody(_koM,bd,_koN)&&GIB.dep-0.004>dep){dep=GIB.dep-0.004;_koPush.copy(_koN);kind=2;}
if(gloveInBody(_koE,bd,_koN)&&GIB.dep>dep){dep=GIB.dep;_koPush.copy(_koN);kind=3;}
if(inHead(_koE,0.04,_koN)&&KO.dep>dep){dep=KO.dep;_koPush.copy(_koN);kind=3;}
_koV.copy(sh.position).lerp(_koE,0.7);
if(inHead(_koV,0.042,_koN)&&KO.dep>dep){dep=KO.dep;_koPush.copy(_koN);kind=3;}


var ev=this._koEnv,ek=s;
if(pass===0&&dt>0){
var held=ev[ek]*Math.exp(-dt/KO_RELEASE);
if(held>dep&&held>KO_MIN){dep=held;kind=this._koKind[ek];_koPush.set(this._koDir[ek*3],this._koDir[ek*3+1],this._koDir[ek*3+2]);}
else if(dep<KO_MIN){ev[ek]=0;break;}
ev[ek]=dep;this._koKind[ek]=kind;
}else if(dep<KO_MIN)break;
dep-=KO_MIN;

var kd=this._koDir,k3=s*3;
if(pass===0&&dt>0&&this._renders-this._koDirF[s]<=2){
var dc=kd[k3]*_koPush.x+kd[k3+1]*_koPush.y+kd[k3+2]*_koPush.z;
if(dc<0.3){_koPush.set(kd[k3],kd[k3+1],kd[k3+2]);}
}
if(pass===0&&dt>0){kd[k3]=_koPush.x;kd[k3+1]=_koPush.y;kd[k3+2]=_koPush.z;this._koDirF[s]=this._renders;}
if(kind===0)break;
if(!chest){
chest=true;
_qcw.copy(J.hips.quaternion).multiply(J.spine.quaternion);
_pc.copy(J.spine.position).applyQuaternion(J.hips.quaternion).add(J.hips.position);
_vh.copy(J.chest.position).applyQuaternion(_qcw);
_pc.add(_vh);
_qcw.multiply(J.chest.quaternion);
}

var px=_koE.x-(sh.position.x+_koW.x)*0.5,py=_koE.y-(sh.position.y+_koW.y)*0.5,pz=_koE.z-(sh.position.z+_koW.z)*0.5;
if(kind>1){var nk=dep*(kind===2?6:8);px+=_koPush.x*nk;py+=_koPush.y*nk;pz+=_koPush.z*nk;}
_koT.set(px,py,pz).applyQuaternion(_qcw);
_koPole[0]=_koT.x;_koPole[1]=_koT.y;_koPole[2]=_koT.z;
var wp=kind===1?dep:kind===2?dep*0.5:pass===2?dep:0;
if(wp>0)_koW.addScaledVector(_koPush,wp);
_koT.copy(_koW).applyQuaternion(_qcw).add(_pc);
_koR.premultiply(_qcw);
this._solveArm(sh,el,hd,_koT,_koR,_koPole,1,0);
}
}
};




var _hbQ=new THREE.Quaternion(),_hbO=new THREE.Vector3(),_hbG=new THREE.Vector3(),_hbV=new THREE.Vector3(),_hbA=new THREE.Vector3();
var _hbR=new THREE.Quaternion(),_hbH=new THREE.Quaternion(),_hbW=new THREE.Vector3();
Character.prototype._clearHeldBat=function(){
var J=this.J,bp=this.batPivot;
_qcw.copy(J.hips.quaternion).multiply(J.spine.quaternion);
_pc.copy(J.spine.position).applyQuaternion(J.hips.quaternion).add(J.hips.position);
_vh.copy(J.chest.position).applyQuaternion(_qcw);_pc.add(_vh);
_qcw.multiply(J.chest.quaternion);
_qbi.copy(_qcw).invert();
headFrame(J);

_hbH.copy(_qcw).multiply(J.shoulderR.quaternion);
_hbW.set(0,-RIG.upperArm,0).applyQuaternion(_hbH).add(_vh.copy(J.shoulderR.position).applyQuaternion(_qcw).add(_pc));
_hbH.multiply(J.elbowR.quaternion);
_hbW.add(_vh.set(0,-RIG.lowerArm,0).applyQuaternion(_hbH));
_hbH.multiply(J.handR.quaternion);
for(var it=0;it<3;it++){
_hbQ.copy(_hbH).multiply(bp.quaternion);
_hbO.copy(bp.position).applyQuaternion(_hbH).add(_hbW);
_hbG.set(0,-RIG.fist,0).applyQuaternion(_hbH).add(_hbW);
var best=0,by=0;
for(var i=0;i<BLADE_Y.length;i++){
var y=BLADE_Y[i],r=i===BLADE_Y.length-1?0.02:BLADE_R;
_vbi.set(0,y,0).applyQuaternion(_hbQ).add(_hbO).sub(_pc).applyQuaternion(_qbi);
if(gloveInBody(_vbi,this._bd,_vbn)&&GIB.dep-(GLOVE_R-r)>best){best=GIB.dep-(GLOVE_R-r);by=y;_vbp.copy(_vbn).applyQuaternion(_qcw);}
if(inHead(_vbi,r,_vbn)&&KO.dep>best){best=KO.dep;by=y;_vbp.copy(_vbn).applyQuaternion(_qcw);}
}
if(best<2e-3)return;
_hbV.set(0,by,0).applyQuaternion(_hbQ).add(_hbO).sub(_hbG);
_hbA.crossVectors(_hbV,_vbp);
var la=_hbA.length();
if(la<0.02)return;
_hbA.multiplyScalar(1/la);
_hbR.setFromAxisAngle(_hbA,(best+0.004)/la);

_hbO.sub(_hbG).applyQuaternion(_hbR).add(_hbG);
_hbQ.premultiply(_hbR);
_vh.copy(_hbO).sub(_hbW).applyQuaternion(_qbr.copy(_hbH).invert());
bp.position.copy(_vh);
bp.quaternion.copy(_qbr).multiply(_hbQ);
}
};



Character.prototype._partQ=function(){return this._detail>0?(this._detail>1&&LOD.tiny?'tiny':'far'):this._quality;};
Character.prototype._refreshHands=function(){
var a=this.appearance,kit=this.kit,k=this._handKind,q=this._partQ();
var ballL=this._heldBall&&this.hasBat,ballR=this._heldBall&& !this.hasBat;
var fR=(this._fingerMask&1)!==0&& !ballR,fL=(this._fingerMask&2)!==0&& !ballL;
this.handMeshR.geometry=this._hold(handGeo(k,a.skin,kit,1,ballR,fR,q));
if(this.batMesh)this.batMesh.geometry=this._hold(batGeo(this._batStyle,q));
this.handMeshL.geometry=this._hold(handGeo(k,a.skin,kit,-1,ballL,fL,q));
this._syncProxy();
};









var SKEL={updates:0,uploads:0};
function skelUpdate(){
var o=this._tcOwner;
if(o&& !o._skelDirty)return;
if(o)o._skelDirty=false;
var tex=this.boneTexture,bm,prev,n,i,moved;
this.boneTexture=null;
THREE.Skeleton.prototype.update.call(this);
this.boneTexture=tex;
SKEL.updates++;
if(!tex)return;
bm=this.boneMatrices;n=this.bones.length*16;prev=this._tcPrev;
if(!prev||prev.length!==n){prev=this._tcPrev=new Float32Array(n);moved=true;}
else moved=tex.version===0;
for(i=0;i<n;i++)if(prev[i]!==bm[i]){moved=true;prev[i]=bm[i];}
if(moved){tex.needsUpdate=true;SKEL.uploads++;}
}





Character.prototype._syncProxy=function(){
if(this._building|| !this.handMeshR)return;
var meshes=this.meshes,bm=bodyMaterial(),i,m;
var showSplit=this._detail===0&& !this._helmetOff&&this._headArgs&&this._headArgs[2]==='helmet';
if(!this._useProxy||this._proxyDelay>0){
if(this.proxy)this.proxy.visible=false;
for(i=0;i<meshes.length;i++)if(meshes[i].userData.proxyPart)meshes[i].visible=true;
if(this.helmetShellMesh)this.helmetShellMesh.visible=showSplit;
if(this.helmetGrilleMesh)this.helmetGrilleMesh.visible=showSplit;
if(this.padMeshes)for(i=0;i<this.padMeshes.length;i++)this.padMeshes[i].visible=this._detail===0;
return;
}
var list=[],key='',q=this._partQ();
for(i=0;i<meshes.length;i++){
m=meshes[i];
if(!m.userData.proxyPart)continue;
if(m===this.batMesh&&m.material!==bm)continue;
var bone=m.parent===this.batPivot?NJ:m.parent?JI[m.parent.name]:undefined;
if(bone===undefined)continue;
var sp=m.userData.split;
if(sp){
var gShin=this._hold(sp.shin(q)),gShoe=this._hold(sp.shoe(q)),fb=JI[sp.foot];
list.push([gShin,bone],[gShoe,fb]);
key+=gShin.id+':'+bone+','+gShoe.id+':'+fb+',';
continue;
}
var pg=m.userData.proxyGeo?this._hold(m.userData.proxyGeo(q)):m.geometry;
list.push([pg,bone]);
key+=pg.id+':'+bone+',';
}
var geo=this._proxyGeos[key];
if(!geo){
geo=this._proxyGeos[key]=mergeProxy(list);
this._proxyKeys.push(key);
while(this._proxyKeys.length>6){
var old=this._proxyKeys.shift();
if(this._proxyGeos[old]){this._proxyGeos[old].dispose();delete this._proxyGeos[old];}
}
}
if(!this.proxy){
var bones=this._jointArr.concat([this.batPivot]),inv=[];
for(i=0;i<bones.length;i++)inv.push(new THREE.Matrix4());
var p=new THREE.SkinnedMesh(geo,proxyMaterial(this._rim));
p.name='body';
p.bind(new THREE.Skeleton(bones,inv),new THREE.Matrix4());
var owner=this;
p.skeleton.update=skelUpdate;
p.skeleton._tcOwner=owner;
p.customDepthMaterial=proxyDepthMaterial();
p.receiveShadow=false;
this.root.add(p);
this.proxy=p;
}
this.proxy.geometry=geo;
this.proxy.material=proxyMaterial(this._rim);
this.proxy.visible=true;
this.proxy.castShadow=this._castShadow&&this._detail<2&& !this._shadowCulled;
for(i=0;i<meshes.length;i++)if(meshes[i].userData.proxyPart)meshes[i].visible=false;
if(this.helmetShellMesh)this.helmetShellMesh.visible=false;
if(this.helmetGrilleMesh)this.helmetGrilleMesh.visible=false;
if(this.padMeshes)for(i=0;i<this.padMeshes.length;i++)this.padMeshes[i].visible=false;
if(this.batMesh&&this.batMesh.material!==bm)this.batMesh.visible=true;
};


Character.prototype._applyLook=function(dt,snap){
var lw0=this._hasLook?1:0;
this._lookW=snap?lw0:this._lookW+(lw0-this._lookW)*(1-Math.exp(-7*dt));
if(this._lookW<0.002){this._lookW=this._hasLook?this._lookW:0;return;}
this._poseDirty=true;
var J=this.J,L=this._L;
J.neck.updateWorldMatrix(true,false);
var p=J.neck.worldToLocal(_va.copy(this._lookPoint));
p.sub(J.head.position);
p.y-=L.ey*RIG.headScale;
var yaw=Math.atan2(p.x,p.z),pitch=Math.atan2(-p.y,Math.sqrt(p.x*p.x+p.z*p.z));
yaw=yaw< -75*DEG? -75*DEG:yaw>75*DEG?75*DEG:yaw;
pitch=pitch< -38*DEG? -38*DEG:pitch>40*DEG?40*DEG:pitch;

var c1=Math.cos(pitch/2),c2=Math.cos(yaw/2),c3=Math.cos(0/2),s1=Math.sin(pitch/2),s2=Math.sin(yaw/2),s3=Math.sin(0/2);
_qa._x=s1*c2*c3+c1*s2*s3;_qa._y=c1*s2*c3-s1*c2*s3;
_qa._z=c1*c2*s3-s1*s2*c3;_qa._w=c1*c2*c3+s1*s2*s3;
J.head.quaternion.slerp(_qa,0.62*this._lookW);
J.head.updateWorldMatrix(false,false);
};

Character.prototype._updateFace=function(dt,snap){
var a=this.appearance,ex=EXPRESSIONS[this._expr]||EXPRESSIONS.neutral;




var own=a.eyes.lid,tg;
own=own<0?0:own>LID_MAX?LID_MAX:own;
if(ex.lid<0)tg=0.03;
else if(ex.lid===0)tg=own;
else{var hiL=Math.max(0.62,own);tg=own+ex.lid;tg=tg<0?0:tg>hiL?hiL:tg;}
this._lidC=snap?tg:this._lidC+(tg-this._lidC)*(1-Math.exp(-14*dt));
var blink=0;
if(!snap){
if(this._blinkPhase>=0){
this._blinkPhase+=dt;
var ph=this._blinkPhase;
if(ph<BLINK_CLOSE)blink=ph/BLINK_CLOSE;
else if(ph<BLINK_CLOSE+BLINK_HOLD)blink=1;
else if(ph<BLINK_CLOSE+BLINK_HOLD+BLINK_OPEN)blink=1-(ph-BLINK_CLOSE-BLINK_HOLD)/BLINK_OPEN;
else{this._blinkPhase= -1;this._blinkT=2+this._rng()*4;}
}else{
this._blinkT-=dt;
if(this._blinkT<=0)this._blinkPhase=0;
}
}
var c=this._lidC+(1.04-this._lidC)*blink,lc=1-2*c;
this._writeLids(-Math.asin(lc< -1? -1:lc>1?1:lc));
this._headAdd=snap?ex.head:this._headAdd+(ex.head-this._headAdd)*(1-Math.exp(-6*dt));

var pupilTarget=ex.pupil;
this._pupilScale=snap?pupilTarget:Math.round((this._pupilScale+(pupilTarget-this._pupilScale)*(1-Math.exp(-10*dt)))*20)/20;
var tyL,tpL,tyR,tpR;
this._idleT-=dt;
if(this._idleT<=0){
var r=this._rng;
this._idleT=0.7+r()*2.6;
if(r()<0.3){this._idleGaze[0]=0;this._idleGaze[1]= -0.05;}
else{this._idleGaze[0]=(r()*2-1)*0.3;this._idleGaze[1]= -0.14+r()*0.2;}
}
tyL=this._idleGaze[0]+this._diverge;tpL=this._idleGaze[1]+ex.gaze;
tyR=this._idleGaze[0]-this._diverge;tpR=this._idleGaze[1]+ex.gaze;
if(this._lookW>0.002){
var J=this.J,L=this._L,w=this._lookW;
J.head.updateWorldMatrix(true,false);
var p=J.head.worldToLocal(_vb.copy(this._lookPoint));
for(var e=0;e<2;e++){
var s=e===0?1: -1;
var dx=p.x-s*L.ex,dy=p.y-L.ey,dz=p.z-L.ez;
var yy=Math.atan2(dx,Math.max(dz,0.05))+s*this._diverge*0.5;
var pp=Math.atan2(dy,Math.sqrt(dx*dx+dz*dz));
if(e===0){tyL=tyL+(yy-tyL)*w;tpL=tpL+(pp-tpL)*w;}
else{tyR=tyR+(yy-tyR)*w;tpR=tpR+(pp-tpR)*w;}
}
}
var YAW=40*DEG,PUP=24*DEG,PDN=32*DEG;
tyL=tyL< -YAW? -YAW:tyL>YAW?YAW:tyL;tyR=tyR< -YAW? -YAW:tyR>YAW?YAW:tyR;
tpL=tpL< -PDN? -PDN:tpL>PUP?PUP:tpL;tpR=tpR< -PDN? -PDN:tpR>PUP?PUP:tpR;


var pf=a.eyes.pupil*this._pupilScale,cl=1-2*this._lidC;
pf=pf<0.1?0.1:pf>0.5?0.5:pf;
var ceil=Math.max(-PUPIL_DOWN_MAX,Math.asin(cl< -1? -1:cl>1?1:cl)-PUPIL_UNDER_LID*(pf*0.95));
if(tpL>ceil)tpL=ceil;
if(tpR>ceil)tpR=ceil;
var g=this._gaze;
if(snap){g[0]=tyL;g[1]=tpL;g[2]=tyR;g[3]=tpR;}
else{
var gk=1-Math.exp(-26*dt);
g[0]=g[0]+(tyL-g[0])*gk;g[1]=g[1]+(tpL-g[1])*gk;
g[2]=g[2]+(tyR-g[2])*gk;g[3]=g[3]+(tpR-g[3])*gk;
}
this._writePupils(snap);
};


Character.prototype._updateMove=function(dt){
var m=this._move;
if(!m||dt<=0)return;
var p=this.root.position,step=m.speed*dt;
if(m.via){
var vx=m.via.x-p.x,vz=m.via.z-p.z,vd=Math.sqrt(vx*vx+vz*vz);
if(vd>step&&vd>0.05){this._yawTarget=Math.atan2(vx,vz);p.x+=vx/vd*step;p.z+=vz/vd*step;return;}
m.sep=false;
m.via=detour(p.x,p.z,m.x,m.z,!!(this._state&&this._state.name==='runup'));
}
var dx=m.x-p.x,dz=m.z-p.z,d=Math.sqrt(dx*dx+dz*dz);
if(d>0.02)this._yawTarget=Math.atan2(dx,dz);
if(d<=step||d<1e-3){
p.x=m.x;p.z=m.z;
this._move=null;
var prev=m.prev,name=prev&&CLIP_DEFS[prev.name]&&(prev.loop||prev.name===m.idle)?prev.name:m.idle;
this.play(name,{loop:prev&&prev.name===name?prev.loop:undefined,fade:0.2});
if(m.onArrive){
try{m.onArrive(this);}catch(e){if(window.console)console.error('[Characters] onArrive',e);}
}
return;
}
p.x+=dx/d*step;
p.z+=dz/d*step;
};
Character.prototype._updateYaw=function(dt){
if(this._yawTarget===null)return;
var cur=this.root.rotation.y,diff=this._yawTarget-cur;
diff=Math.atan2(Math.sin(diff),Math.cos(diff));
if(Math.abs(diff)<0.002){this.root.rotation.y=this._yawTarget;this._yawTarget=null;return;}
this.root.rotation.y=cur+diff*(1-Math.exp(-11*dt));
};



Character.prototype._rateIdle=function(){
var st=this._state;
return!!(st&&st.loop&& !this._move&& !this._spin&& !this._glow&& !this._frozen&&this._evq.length===0&&
!(this._fade.dur>0&&this._fade.t<this._fade.dur)&&(this._detail>0||this.offscreen));
};


Character.prototype.update=function(dt){
dt=(typeof dt==='number'&&dt>0)?Math.min(dt,0.1):0;
if(this._matGen!==MAT.gen)this._applyMaterialMode();
this._time+=dt;
if(this._proxyDelay>0){this._proxyDelay-=dt;if(this._proxyDelay<=0){this._proxyDelay=0;this._syncProxy();}}
if(this._spin&&dt>0){this.root.rotation.y+=this._spin*dt;this._yawTarget=null;}
this._updateMove(dt);
this._updateYaw(dt);
if(this._turn.armed||this._turn.on)this._turnEase(dt);
var bl=this._blobLayer;
if(this.blob&&(bl===null?this.root.parent!==null:bl.mesh.parent!==bl.scene))blobHome(this);
if(RATE.n>1&&dt>0&&this._rateIdle()){


this._rateDt+=dt;
if(++this._rateTick%RATE.n!==0)return;
dt=Math.min(this._rateDt,0.1);
}
this._rateDt=0;
if(VIEW.cam&&this._useProxy&&this._faceOn&&this._detail===0&&this._worldValid){
var away=faceAway(this);
if(away!==this._faceAway){this._faceAway=away;this.face.visible= !away;this._poseDirty=true;}
}else if(this._faceAway){this._faceAway=false;this.face.visible=this._faceOn&&this._detail===0;}
if(this._glow&&this.glowMesh){
var gt=this._time,gi=0.8+0.14*Math.sin(gt*7.3)+0.08*Math.sin(gt*23.7+1.3)+0.05*Math.sin(gt*41.0);
this.glowMesh.material.uniforms.uIntensity.value=gi*this._glow.strength;
}
this._poseDirty=true;
this._updateAnim(dt);
if(this._lock.on)this._footLock(dt);
this._applyPose(this._pose,dt);
this._syncLook();
var seen= !this.offscreen&&this.root.visible;
if(seen)this._applyLook(dt,false);
else this._lookW=U.damp(this._lookW,this._hasLook?1:0,7,dt);
if(seen&&this.face.visible){

if(this._faceLite){this._faceLite=false;this._updateFace(dt,true);}
else this._updateFace(dt,false);
}else{

this._faceLite=true;
this._headAdd=U.damp(this._headAdd,(EXPRESSIONS[this._expr]||EXPRESSIONS.neutral).head,6,dt);
}
this._flushEvents();
};





Character.prototype.lookAt=function(v){
if(v&&typeof v.x==='number'){this._lookRef=v;this._lookPoint.set(v.x,v.y,v.z);this._hasLook=true;}
else{this._lookRef=null;this._hasLook=false;}
return this;
};
Character.prototype._syncLook=function(){
var r=this._lookRef;
if(r&&typeof r.x==='number'&&isFinite(r.x+r.y+r.z))this._lookPoint.set(r.x,r.y,r.z);
};

Character.prototype.setExpression=function(name){
if(!EXPRESSIONS[name])name='neutral';
if(name===this._expr)return this;
this._expr=name;
this._writeFeatures(name);
if(name==='shocked')this._blinkPhase= -1;
return this;
};
Character.prototype.getExpression=function(){return this._expr;};







Character.prototype.prepareHelmetOff=function(){
var A=this._headArgs;
if(this._helmetPrep)return true;
if(!A||A[2]!=='helmet')return false;
var a=A[0],L=A[1],q=this._quality,hw=a.headwear==='headband'?'headband':'none';
var extra={grille:'#B9BFC7',pattern:'plain',accent:(a.helmet&&a.helmet.accent)||this.kit.accent};
this._helmetPrep={
hw:hw,
head:this._hold(headGeo(a,L,hw,hatColour(hw,this.kit,a),A[4],extra,q)),
helmet:this._hold(heldHelmetGeo(a,L,A[3],A[5],q))
};
return true;
};


Character.prototype._bareFarHead=function(){
var P=this._helmetPrep,A=this._headArgs;
if(!P|| !A)return null;
if(!P.far){
var a=A[0],extra={grille:'#B9BFC7',pattern:'plain',accent:(a.helmet&&a.helmet.accent)||this.kit.accent};
P.far=this._hold(headGeo(a,A[1],P.hw,hatColour(P.hw,this.kit,a),A[4],extra,'far'));
}
return P.far;
};
Character.prototype.setHelmetOff=function(on){
on= !!on;
if(on=== !!this._helmetOff)return!!this._helmetOff;
if(on){
if(!this.headMesh|| !this.prepareHelmetOff())return false;
var P=this._helmetPrep;
this._helmetKeep={full:this._headGeoFull,low:this._headGeoLow,browMax:this._browMax};
this._headGeoFull=P.head;

this._headGeoLow=this._detail>0?this._bareFarHead():null;
this.headMesh.geometry=this._detail>0&&this._headGeoLow?this._headGeoLow:P.head;
this.heldHelmet=this._addMesh(this.J.handL,P.helmet,true,null,false);
this.heldHelmet.userData.proxyPart=true;
if(this.helmetShellMesh)this.helmetShellMesh.visible=false;
if(this.helmetGrilleMesh)this.helmetGrilleMesh.visible=false;
this._browMax=hatBrimY(this._L.hs,P.hw);
this._helmetOff=true;
}else{
var K=this._helmetKeep;
if(K){
this._headGeoFull=K.full;
this._headGeoLow=K.low;
this._browMax=K.browMax;
}
this.headMesh.geometry=this._detail>0&&this._headGeoLow?this._headGeoLow:this._headGeoFull;
if(this.helmetShellMesh)this.helmetShellMesh.visible=this._detail===0;
if(this.helmetGrilleMesh)this.helmetGrilleMesh.visible=this._detail===0;
var hm=this.heldHelmet,i=hm?this.meshes.indexOf(hm): -1;
if(i>=0)this.meshes.splice(i,1);
if(hm&&hm.parent)hm.parent.remove(hm);
this.heldHelmet=null;
this._helmetKeep=null;
this._helmetOff=false;
}
this._poseDirty=true;
try{this._writeFeatures(this._expr);}catch(e){}
this._syncProxy();
return this._helmetOff;
};
Character.prototype.isHelmetOff=function(){return!!this._helmetOff;};




Character.prototype.setHeldProp=function(kind){


kind=kind==='trophy'||kind==='mic'||kind==='medal'||kind==='cert'||kind==='cheque'||kind==='cap'||kind==='drinks'||kind==='bottle'?kind
:typeof kind==='string'&& /^cap:#[0-9a-fA-F]{6}$/.test(kind)?kind:null;
if(kind===(this._propKind||null))return kind;
var old=this._propMesh,i=old?this.meshes.indexOf(old): -1;
if(i>=0)this.meshes.splice(i,1);
if(old&&old.parent)old.parent.remove(old);
this._propMesh=null;this._propKind=null;
if(kind&&this.J&&this.J.handR){
this._propMesh=this._addMesh(this.J.handR,propGeo(kind),true,null,false);
this._propMesh.userData.proxyPart=true;
this._propKind=kind;
}
this._poseDirty=true;
this._syncProxy();
return this._propKind;
};






Character.prototype.setHeadwear=function(hw,col){
var A=this._headArgs;
if(!A|| !this.headMesh||this._helmetOff||ENUMS.headwear.indexOf(hw)<0)return A?A[2]:null;
var c=isHex(col)?col:hatColour(hw,this.kit,A[0]);
if(A[2]===hw&&A[3]===c)return hw;
var B=[A[0],A[1],hw,c,A[4],A[5]];
this._headArgs=B;
var hasSplit= !!(this.helmetShellMesh);
if(hasSplit&&hw==='helmet'){
var bEx={grille:B[5].grille,pattern:B[5].pattern,accent:B[5].accent,novelty:B[5].novelty,band:B[5].band,style:B[5].style,styleCol:B[5].styleCol,_skipHelmet:true};
this._headGeoFull=this._hold(headGeo(B[0],B[1],B[2],B[3],B[4],bEx,this._quality));
this._headGeoCombined=this._hold(headGeo(B[0],B[1],B[2],B[3],B[4],B[5],this._quality));
this.helmetShellMesh.geometry=this._hold(helmetPartGeo(B[0],B[1],B[3],B[5],this._quality,'shell'));
this.helmetShellMesh.material=helmetShellMaterial(B[3]);
this.helmetGrilleMesh.geometry=this._hold(helmetPartGeo(B[0],B[1],B[3],B[5],this._quality,'grille'));
this.helmetShellMesh.visible=this._detail===0;
this.helmetGrilleMesh.visible=this._detail===0;
}else{
this._headGeoFull=this._hold(headGeo(B[0],B[1],B[2],B[3],B[4],B[5],this._quality));
this._headGeoCombined=this._headGeoFull;
if(this.helmetShellMesh)this.helmetShellMesh.visible=false;
if(this.helmetGrilleMesh)this.helmetGrilleMesh.visible=false;
}
this._headGeoLow=this._detail>0?this._hold(headGeo(B[0],B[1],B[2],B[3],B[4],B[5],'far')):null;
this._headGeoTiny=this._detail>1&&LOD.tiny?this._hold(headGeo(B[0],B[1],B[2],B[3],B[4],B[5],'tiny')):null;
this.headMesh.geometry=this._detail===0?this._headGeoFull:this._headGeoTiny||this._headGeoLow;
this._browMax=hatBrimY(this._L.hs,hw);
this._poseDirty=true;
try{this._writeFeatures(this._expr);}catch(e){}
this._syncProxy();
return hw;
};
Character.prototype.getHeadwear=function(){return this._headArgs?this._headArgs[2]:null;};

Character.prototype.setHeldBall=function(b){
b= !!b;
if(b===this._heldBall)return this;
this._heldBall=b;
this._refreshHands();
return this;
};
Character.prototype.isHoldingBall=function(){return this._heldBall;};


Character.prototype.getHandWorldPosition=function(side,out){
out=out||new THREE.Vector3();
var hand=side==='L'?this.J.handL:this.J.handR;
hand.updateWorldMatrix(true,false);
if(this._heldBall&&((side==='L')===this.hasBat))out.set(0,-RIG.fist-0.022,0.034);
else out.set(0,-RIG.fist,0.012);
return hand.localToWorld(out);
};

Character.prototype.getBatWorldPosition=function(out){
if(!this.hasBat)return null;
out=out||new THREE.Vector3();
this.batPivot.updateWorldMatrix(true,false);
return this.batPivot.localToWorld(out.set(0,-BAT_SPOT,0));
};





Character.prototype.setBatGlow=function(on,colour,strength){
var hex=isHex(colour)?colour:'#FF7A1A';
this._glow=on?{color:hex,strength:typeof strength==='number'?clamp(strength,0,1.5):1}:null;
if(!this.hasBat|| !this.batMesh)return this;
this.batMesh.material=on?glowBatMaterial(hex):bodyMaterial();
this._refreshHands();
if(on){
if(!this.glowMesh){
this.glowMesh=new THREE.Mesh(this._hold(batGlowGeo()),glowShellMaterial(hex));
this.glowMesh.name='batGlow';
this.glowMesh.renderOrder=3;
this.glowMesh.castShadow=false;
this.batPivot.add(this.glowMesh);
}else{
this.glowMesh.material.uniforms.uColor.value.copy(lin(hex));
}
this.glowMesh.visible=true;
this.glowMesh.material.uniforms.uIntensity.value=0.8*this._glow.strength;
}else if(this.glowMesh){
this.glowMesh.visible=false;
}
return this;
};
Character.prototype.getBatGlow=function(){return this._glow?this._glow.color:null;};





Character.prototype.setRim=function(on){
this._rimSet=on===undefined?undefined: !!on;
this._rim=on===undefined?rimDefault(this.role): !!on;
if(this.proxy)this.proxy.material=proxyMaterial(this._rim);
return this;
};
Character.prototype.getRim=function(){return!!this._rim;};


Character.prototype._applyMaterialMode=function(){
this._matGen=MAT.gen;
var bm=bodyMaterial(),lm=leatherMaterial(),sm=steelMaterial(),meshes=this.meshes;
var hCol=this._headArgs?this._headArgs[3]:null;
for(var i=0;i<meshes.length;i++){
var m=meshes[i],tag=m.material&&m.material.userData?m.material.userData.tcLit:null;
if(tag==='body')m.material=bm;
else if(tag==='leather')m.material=lm;
else if(tag==='steel')m.material=sm;
else if(tag==='helmetGloss'||tag==='helmetMet')m.material=helmetShellMaterial(hCol);
else if(tag==='jersey')m.material=jerseyMaterial(this.kit,this._res||RES.high);
else if(tag==='backplate')m.material=backPlateMaterial(this.kit,this._res||RES.high);
else if(tag==='label')m.material=labelMaterial();
}
if(this.stickerMesh&&this._batStyle)this.stickerMesh.material=stickerMaterial(this._batStyle);
if(this.batMesh)this.batMesh.material=this._glow?glowBatMaterial(this._glow.color):bm;
if(this._rimSet===undefined&& !this._rimOpt)this._rim=rimDefault(this.role);
if(this.proxy)this.proxy.material=proxyMaterial(this._rim);
};


Character.prototype.setSpin=function(degPerSec){
this._spin=(typeof degPerSec==='number'&&isFinite(degPerSec))?degPerSec*DEG:0;
return this;
};

Character.prototype.getHeadWorldPosition=function(out){
out=out||new THREE.Vector3();
this.J.head.updateWorldMatrix(true,false);
out.set(0,this._L.ey,this._L.ez);
return this.J.head.localToWorld(out);
};

Character.prototype.faceTowards=function(x,z,instant){
var p=this.root.position,dx=x-p.x,dz=z-p.z;
if(dx*dx+dz*dz<1e-8)return this;
var yaw=Math.atan2(dx,dz);
if(instant){this.root.rotation.y=yaw;this._yawTarget=null;}
else this._yawTarget=yaw;
return this;
};













var OBST={list:[],runR:0.35};
function detour(px,pz,x,z,run){
var L=OBST.list;
for(var i=0;i<L.length;i++){
var o=L[i],dx=x-px,dz=z-pz,len2=dx*dx+dz*dz,rad=run?Math.min(o.r,OBST.runR):o.r;
if(len2<1e-6)continue;
var r2=rad*rad;
if((px-o.x)*(px-o.x)+(pz-o.z)*(pz-o.z)<r2||(x-o.x)*(x-o.x)+(z-o.z)*(z-o.z)<r2)continue;
var t=((o.x-px)*dx+(o.z-pz)*dz)/len2;
if(t<=0||t>=1)continue;
var cx=px+dx*t,cz=pz+dz*t,nx=cx-o.x,nz=cz-o.z,nd=Math.sqrt(nx*nx+nz*nz);
if(nd>=rad)continue;
if(nd<1e-4){var ln=Math.sqrt(len2);nx= -dz/ln;nz=dx/ln;nd=1;}
var k=(rad+0.12)/nd;
return{x:o.x+nx*k,z:o.z+nz*k};
}
return null;
}














var SEP={r:0.66,ahead:1.6,max:0.03,give:150,rest:0.56,ease:0.012};
function onRunup(ch){return!!(ch._move&&ch._state&&ch._state.name==='runup');}
function separate(list){
var n=list.length,i,j,r2=SEP.r*SEP.r;
for(i=0;i<n;i++){
var A=list[i],m=A._move;
if(!m|| !A.root.visible||A._pooled)continue;
var pa=A.root.position,gx=m.via?m.via.x:m.x,gz=m.via?m.via.z:m.z;
var ux=gx-pa.x,uz=gz-pa.z,ul=Math.sqrt(ux*ux+uz*uz);
if(ul<1e-3)continue;
ux/=ul;uz/=ul;
var best=null,bestAl=1e9,run=onRunup(A);
for(j=0;j<n;j++){
var B=list[j];
if(B===A|| !B.root.visible||B._pooled||B.root.parent!==A.root.parent)continue;
if(run&&B.role==='umpire'&& !B._move)continue;
var pb=B.root.position,dx=pb.x-pa.x,dz=pb.z-pa.z,d2=dx*dx+dz*dz;
if(d2>(SEP.ahead+SEP.r)*(SEP.ahead+SEP.r))continue;
var tx=m.x-pb.x,tz=m.z-pb.z,t2=tx*tx+tz*tz;
if(t2<SEP.rest*SEP.rest&& !B._move){
var tl=Math.sqrt(t2),tk=SEP.rest/(tl>1e-3?tl:1);
if(tl<=1e-3){tx= -ux;tz= -uz;}
m.x=pb.x+tx*tk;m.z=pb.z+tz*tk;
continue;
}
if(t2<r2)continue;
if(d2<r2*0.81){
var d=Math.sqrt(d2)||1e-3,k=Math.min(SEP.max,(SEP.r*0.9-d)*(B._move?0.5:1))/d;
pa.x-=dx*k;pa.z-=dz*k;
}
var al=dx*ux+dz*uz,lat=dx* -uz+dz*ux;
if(al<=0||al>SEP.ahead||Math.abs(lat)>=SEP.r||al>ul+SEP.r*0.5)continue;
if(al<bestAl){bestAl=al;best={b:pb,lat:lat};}
}
if(m.sep&& ++m.sepN>SEP.give){m.via=null;m.sep=false;m.sepOff=true;}
if(best&& !m.sep&& !m.sepOff){


var side=Math.abs(best.lat)>0.04?(best.lat>0? -1:1): -1,off=SEP.r+0.12;
for(var tr=0;tr<2;tr++,side= -side){
var wx=best.b.x+ -uz*side*off,wz=best.b.z+ux*side*off,free=true;
for(j=0;j<n&&free;j++){
var C=list[j],pc=C.root.position;
if(C!==A&&C.root.visible&& !C._pooled&&(pc.x-wx)*(pc.x-wx)+(pc.z-wz)*(pc.z-wz)<r2)free=false;
}
if(free){m.sep=true;m.sepN=0;m.via={x:wx,z:wz};break;}
}
}
}





for(i=0;i<n;i++){
var F=list[i];
if(F._move|| !F.root.visible||F._pooled||(F.role!=='fielder'&&F.role!=='umpire')|| !SEP_EASE[F._state?F._state.name:'']|| !F.isLooping())continue;
var pf=F.root.position;
for(j=0;j<n;j++){
var O=list[j];
if(O===F|| !O.root.visible||O._pooled||O.root.parent!==F.root.parent||sepKeep(O))continue;
if(F.role==='umpire'&&onRunup(O))continue;
var po=O.root.position,ex=pf.x-po.x,ez=pf.z-po.z,e2=ex*ex+ez*ez;
if(e2>=SEP.rest*SEP.rest)continue;
var ed=Math.sqrt(e2);
if(ed<1e-4){ex=1;ez=0;ed=1;}
var share= !O._move&&(O.role==='fielder'||O.role==='umpire')?0.5:1,ek=Math.min(SEP.ease*share,SEP.rest-Math.sqrt(e2))/ed;
pf.x+=ex*ek;pf.z+=ez*ek;
}
}
}
var SEP_EASE={idle:1,field_ready:1,umpire_idle:1,clap:1,dejected:1};

function sepKeep(ch){return!!(ch._state&&ch._state.name==='huddle');}
Character.prototype.moveTo=function(x,z,speed,onArrive,clip){
speed=(typeof speed==='number'&&speed>0)?speed:5;
var prev=this._move?this._move.prev:(this._state?{name:this._state.name,loop:this._state.loop}:null);
var name=clip&&CLIP_DEFS[clip]?clip:speed<2.5?'walk':(this.hasBat?'bat_run':'run');

var rate=name==='walk'?clamp(speed/1.45,0.55,1.6):clamp(speed/6.2,0.55,1.7);
var p0=this.root.position;
this._move={x:x,z:z,speed:speed,onArrive:typeof onArrive==='function'?onArrive:null,prev:prev,idle:DEFAULT_IDLE[this.role]||'idle',
via:OBST.list.length?detour(p0.x,p0.z,x,z,name==='runup'):null};
if(this._move.via)this.faceTowards(this._move.via.x,this._move.via.z,false);
else this.faceTowards(x,z,false);
if(!this._state||this._state.name!==name)this.play(name,{loop:true,speed:rate,fade:0.15});
else this._state.speed=rate;
return this;
};
Character.prototype.stopMoving=function(){
var m=this._move;
if(!m)return this;
this._move=null;
var prev=m.prev,name=prev&&CLIP_DEFS[prev.name]&&prev.loop?prev.name:m.idle;
this.play(name,{fade:0.2});
return this;
};
Character.prototype.isMoving=function(){return!!this._move;};

Character.prototype.isLooping=function(){return!this._move&& !!(this._state&&this._state.loop)&& !(this._fade.dur>0&&this._fade.t<this._fade.dur);};






Character.prototype.saveState=function(){
var st=this._state,m=this._move,p=this.root.position,r=this.root.rotation;
return{x:p.x,y:p.y,z:p.z,rx:r.x,ry:r.y,rz:r.z,order:r.order,yaw:this._yawTarget,
clip:st?st.name:null,def:st?st.def.name:null,t:st?st.t:0,loop:st?st.loop:false,speed:st?st.speed:1,onDone:st?st.onDone:null,
done:st?st.done:false,frozen: !!this._frozen,
move:m?{x:m.x,z:m.z,speed:m.speed,onArrive:m.onArrive,prev:m.prev,idle:m.idle,via:m.via?{x:m.via.x,z:m.via.z}:null}:null,
held: !!this._heldBall,expr:this._expr,look:this._hasLook?(this._lookRef||this._lookPoint.clone()):null};
};
Character.prototype.restoreState=function(s){
if(!s)return this;
this._move=null;
if(s.clip&&CLIP_DEFS[s.clip]){
if(s.frozen)this.setPose(s.clip,s.t);
else{

this.play(s.clip,{fade:0,time:s.t,loop:s.loop,speed:s.speed,onDone:s.done?null:s.onDone});
if(s.done)this._state.done=true;


if(s.def&&s.def!==this._state.def.name&&CLIP_DEFS[s.def])this._state.def=CLIP_DEFS[s.def];
}
}
var r=this.root.rotation;
if(r.order!==s.order)r.order=s.order;
r.set(s.rx,s.ry,s.rz);
this.root.position.set(s.x,s.y,s.z);
this._yawTarget=s.yaw===undefined?null:s.yaw;
if(s.move){
var m=s.move;
this._move={x:m.x,z:m.z,speed:m.speed,onArrive:m.onArrive,prev:m.prev,idle:m.idle,via:m.via?{x:m.via.x,z:m.via.z}:null};
}
this.setHeldBall(s.held);
this.setExpression(s.expr||'neutral');
this.lookAt(s.look);
return this;
};

Character.prototype.setVisible=function(b){this.root.visible= !!b;return this;};







Character.prototype.refreshFaceAway=function(){
if(!(VIEW.cam&&this._useProxy&&this._faceOn&&this._detail===0&&this._worldValid)){
if(this._faceAway){this._faceAway=false;this.face.visible=this._faceOn&&this._detail===0;}
}else{
var away=faceAway(this);
if(away!==this._faceAway){this._faceAway=away;this.face.visible= !away;this._poseDirty=true;}
}
if(this.face.visible&&this._faceLite&&this.root.visible){this._faceLite=false;this._updateFace(0,true);}
return this;
};

Character.prototype.setFaceDetail=function(on){
this._faceOn= !!on;
this.face.visible=this._faceOn&&this._detail===0&& !this._faceAway;
return this;
};




Character.prototype.setDetail=function(level){
level=clamp(Math.round(+level||0),0,2);
if(level===this._detail)return this;
this._detail=level;
this._poseDirty=true;
if(level>0&& !this._headGeoLow){
var h=this._headArgs;

this._headGeoLow=this._helmetOff?this._bareFarHead():null;
if(!this._headGeoLow)this._headGeoLow=this._hold(headGeo(h[0],h[1],h[2],h[3],h[4],h[5],'far'));
}

var tinyHead=level>1&&LOD.tiny&& !this._helmetOff;
if(tinyHead&& !this._headGeoTiny){var ht=this._headArgs;this._headGeoTiny=this._hold(headGeo(ht[0],ht[1],ht[2],ht[3],ht[4],ht[5],'tiny'));}
this.headMesh.geometry=level===0?this._headGeoFull:tinyHead?this._headGeoTiny:this._headGeoLow;
var showSplit=level===0&& !this._helmetOff&&this._headArgs&&this._headArgs[2]==='helmet';
if(this.helmetShellMesh)this.helmetShellMesh.visible=showSplit;
if(this.helmetGrilleMesh)this.helmetGrilleMesh.visible=showSplit;
if(this.padMeshes)for(var pi=0;pi<this.padMeshes.length;pi++)this.padMeshes[pi].visible=level===0;
if(this.torsoMesh&&this.torsoMesh.userData.isJerseyTex){
this.torsoMesh.material=level<(LOD.lowEnd?1:2)?jerseyMaterial(this.kit,this._res||RES.high):bodyMaterial();
}
if(this.backPlateMesh){
this.backPlateMesh.visible=level<(LOD.lowEnd?1:2);
}
this.face.visible=this._faceOn&&level===0&& !this._faceAway;
if(this.label)this.label.visible=level<(LOD.lowEnd?1:2);
if(this.stickerMesh)this.stickerMesh.visible=level===0;
this._applyBodyLod();
this._refreshHands();
this._applyDetailShadows();
return this;
};

Character.prototype._applyBodyLod=function(){
var far=this._detail>0,q=far?this._partQ():null,lod=this._lod||[];
var keepJersey=this._detail<(LOD.lowEnd?1:2);
for(var i=0;i<lod.length;i++){
var e=lod[i];
if(e.mesh===this.torsoMesh&&e.mesh.userData.isJerseyTex&&keepJersey){
e.mesh.geometry=e.near;
continue;
}
if(far&& !e[q])e[q]=this._hold(e.make(q));
e.mesh.geometry=far?e[q]:e.near;
}
};
Character.prototype._applyDetailShadows=function(){
var cs=this._castShadow&& !this._shadowCulled,level=this._detail;
this.meshes.forEach(function(m){
if(!m.userData.shadowCaster)return;
m.castShadow=cs&&(level===0||(level===1&&m.userData.bigPart));
});
};
Character.prototype.getDetail=function(){return this._detail;};




Character.prototype.setShadowCulled=function(b){
b= !!b;
if(b===this._shadowCulled)return this;
this._shadowCulled=b;
if(this.proxy)this.proxy.castShadow=this._castShadow&&this._detail<2&& !b;
if(!this.proxy|| !this.proxy.visible)this._applyDetailShadows();
return this;
};




Character.prototype.autoDetail=function(camera,near,far){
if(!camera)return this._detail;
near=(near||16)*LOD.bias;far=(far||40)*LOD.bias;
if(camera.isVector3)_vg.copy(camera);
else{if(camera.matrixWorld)_vg.setFromMatrixPosition(camera.matrixWorld);else return this._detail;}
var d=_vg.distanceTo(this.root.position),cur=this._detail,lvl=cur,h=0.08;
if(cur===0){if(d>near*(1+h))lvl=d>far*(1+h)?2:1;}
else if(cur===1){if(d<near*(1-h))lvl=0;else if(d>far*(1+h))lvl=2;}
else if(d<far*(1-h))lvl=d<near*(1-h)?0:1;
if(this._lodFloor>lvl)lvl=this._lodFloor;
this.setDetail(lvl);
return lvl;
};




Character.prototype.getHandOffsetAt=function(clip,t,side,out){
out=out||new THREE.Vector3();
var def=CLIP_DEFS[clip];
if(!def)return out.set(0,0,0);
var saveState=this._state,saveFrozen=this._frozen,tmp=new Pose();
this._poseDirty=true;
tmp.copy(this._pose);
sampleClip(def,clamp(t,0,def.dur),this._sample,this.hasBat);
this._state={name:clip,def:def,t:t,prevT:t,loop:false,speed:1,done:true,opts:{}};
this._applyPose(this._sample,0);
this.body.updateMatrix();
var hand=side==='L'?this.J.handL:this.J.handR;
hand.updateMatrix();
var m=new THREE.Matrix4(),o=hand;
var chain=[];
while(o&&o!==this.root){o.updateMatrix();chain.unshift(o);o=o.parent;}
chain.forEach(function(n){m.multiply(n.matrix);});
if(this._heldBall&&((side==='L')===this.hasBat))out.set(0,-RIG.fist-0.022,0.034);
else out.set(0,-RIG.fist,0.012);
out.applyMatrix4(m);
this._state=saveState;this._frozen=saveFrozen;
this._pose.copy(tmp);
this._applyPose(this._pose,0);
return out;
};












var BOWL_FOOT={bowl:{z:0.24,yaw: -14},bowl_spin:{z:0.17,yaw: -8}};
var CREASE_Z=(TC.Config&&TC.Config.PITCH&&typeof TC.Config.PITCH.BOWLER_CREASE_Z==='number')?TC.Config.PITCH.BOWLER_CREASE_Z: -8.84;
Character.prototype.planBowl=function(releaseX,releaseZ,releaseY,opts){
var o=opts&&typeof opts==='object'?opts:null;
var name=o&&o.type==='spin'?'bowl_spin':'bowl';
var h=this.appearance.height,rel=CLIPS.bowl.events.release;
var off=this.getHandOffsetAt(name,rel,'R',new THREE.Vector3());
var r0=CLIP_DEFS[name].compiled[0].pose.r;
var rootX=releaseX-off.x,rootZ=releaseZ-off.z;
var B=this._bowlFx||(this._bowlFx={name:'bowl',spin:false,nb:false,dz:0,y:0,heel:0,h:1,near:false});
B.name=name;B.spin=name==='bowl_spin';B.nb= !!(o&&o.noBall);
B.y=typeof releaseY==='number'&&isFinite(releaseY)?releaseY:off.y;
var ff=BOWL_FOOT[name];
B.heel=rootZ+(ff.z+Math.cos(ff.yaw*DEG)*SOLE_HEEL_Z)*h;B.h=h;

B.near=Math.abs(releaseZ-CREASE_Z)<1.2;
bowlDz(B);
return{rootX:rootX,rootZ:rootZ,runupEndX:rootX+r0[0]*h,runupEndZ:rootZ+r0[2]*h,releaseY:off.y,releaseT:rel};
};
function bowlDz(B){B.dz=B.near?clamp((CREASE_Z+(B.nb?0.06: -0.07)-B.heel)/B.h,-0.2,0.2):0;}


Character.prototype.clearBowlPlan=function(){this._bowlFx=null;return this;};


Character.prototype.setBowlNoBall=function(nb){
var B=this._bowlFx,st=this._state;
nb= !!nb;
if(B===null||nb===B.nb)return this;
if(st&&st.def.pinRelease===true&& !st.done&&st.t>0.17)return this;
B.nb=nb;
bowlDz(B);
return this;
};

Character.prototype.dispose=function(){
if(this.blob){blobRemove(this);this.blob=null;}
if(this.root.parent)this.root.parent.remove(this.root);
this._geos.forEach(function(g){g.dispose();});
this._geos=[];
if(this.glowMesh){this.glowMesh.material.dispose();if(this.glowMesh.parent)this.glowMesh.parent.remove(this.glowMesh);this.glowMesh=null;}
var held=this._held;
this._held={};
for(var k in held)releaseGeo(held[k]);
for(k in this._proxyGeos)if(Object.prototype.hasOwnProperty.call(this._proxyGeos,k))this._proxyGeos[k].dispose();
this._proxyGeos={};this._proxyKeys=[];
if(this.proxy){if(this.proxy.skeleton)this.proxy.skeleton.dispose();if(this.proxy.parent)this.proxy.parent.remove(this.proxy);this.proxy=null;}
this._move=null;
this._state=null;
this._glow=null;
};


var PORTRAIT={scene:null,camera:null,cache:{},keys:[],rt:null,px:null,big:null,out:null};
var PORTRAIT_YAW_F= -0.5;
var WARM={list:null};
function portraitPut(key,url){
if(!PORTRAIT.cache[key])PORTRAIT.keys.push(key);
PORTRAIT.cache[key]=url;
while(PORTRAIT.keys.length>160)delete PORTRAIT.cache[PORTRAIT.keys.shift()];
}
function portraitScene(){
if(PORTRAIT.scene)return PORTRAIT;
var sc=new THREE.Scene();
var hemi=new THREE.HemisphereLight(0xFFF6E8,0x6B7D56,0.86);
sc.add(hemi);
var key=new THREE.DirectionalLight(0xFFF9EE,1.22);
key.position.set(-1.3,2.3,2.8);
sc.add(key);
var rim=new THREE.DirectionalLight(0xDCEBFF,0.62);
rim.position.set(2.1,1.4,-1.6);
sc.add(rim);
PORTRAIT.scene=sc;
PORTRAIT.camera=new THREE.PerspectiveCamera(24,1,0.05,20);
return PORTRAIT;
}










function warmJob(appearance,opts){
opts=opts||{};
var a=agedAppearance(normalizeAppearance(appearance));
var role=oneOf(opts.role,ROLES,'fielder'),kit=resolveKit(opts.kit,role),bd=BUILDS[a.build]||BUILDS.average;
var L=faceLayout(a),hw=headwearFor(a,role,opts,kit),hatCol=hatColour(hw,kit,a),q=opts.quality,dress=dressFor(a,role,kit);
var umpire=role==='umpire',pads=dress.pads,portrait=opts.portrait===true;
var handKind=dress.hand,dr=dress.legs,longSl=dress.longSleeve;
var vest=dress.vest,helmet=a.helmet||null;
var extra={grille:'#B9BFC7',pattern:hw==='helmet'&&helmet?helmet.pattern:'plain',accent:(helmet&&helmet.accent)||kit.accent};
if(hw==='helmet'&&helmet&&helmet.novelty&&(role==='batter'||opts.novelty===true))extra.novelty=helmet.novelty;
if(umpire&&kit.band)extra.band=kit.band;
if(!umpire&&kit.outfit&&kit.outfit.hatStyle&&kit.outfit.hat===hw){extra.style=kit.outfit.hatStyle;if(kit.outfit.hatCol)extra.styleCol=kit.outfit.hatCol;}
var sleeve=dress.sleeve,armKit=dress.armKit,shoeCol=kit.shoe||SHOE;
var style=role==='batter'&&opts.bat!==false?batStyle(kit.bat||(opts.bat&&typeof opts.bat==='object'?opts.bat:null),kit.accent):null;
var Q=[],i=0;
function head(qq){
Q.push(function(){
var res=resFor(qq),key=headKey(a,hw,hatCol,bd.w,extra,res);
if(GEO_CACHE[key])return;
var b=new Builder(),hs=headSteps(b,a,L,hw,hatCol,bd.w,extra,res);
hs.push(function(){if(!GEO_CACHE[key])cachedGeo(key,function(){return b.build();});});
Array.prototype.splice.apply(Q,[i,0].concat(hs));
});
}
function body(qq){
if(!portrait)Q.push(function(){pelvisGeo(bd,kit,dress.coat,qq);});
Q.push(function(){torsoGeo(bd,kit,role,vest,qq,a.skin);if(vest)labelGeo(bd);});
Q.push(function(){upperArmGeo(bd,armKit,a.skin,longSl,qq);});
if(!portrait)Q.push(function(){lowerArmGeo(bd,a.skin,sleeve,'L',qq);lowerArmGeo(bd,a.skin,sleeve,'R',qq);});
Q.push(function(){handGeo(handKind,a.skin,kit,-1,false,false,qq);handGeo(handKind,a.skin,kit,1,false,false,qq);});
if(!portrait){
Q.push(function(){upperLegGeo(bd,kit,qq,dr);});
Q.push(function(){lowerLegGeo(bd,kit,pads,shoeCol,qq,undefined,dr);});
Q.push(function(){lowerLegGeo(bd,kit,pads,shoeCol,qq,'shin',dr);shoeGeo(kit,shoeCol,dr);});
}
if(style)Q.push(function(){batGeo(style,qq);if(style.sticker)stickerGeo();});
}
head(q);

Q.push(function(){var res=resFor(q);pupilTemplate(L.R,a.eyes.pupil,res.pupil);lidTemplate(L,a.skin,a.eyes.bloodshot,LID_TILT[a.brows]||0,res);});
Object.keys(EXPRESSIONS).forEach(function(x){Q.push(function(){featuresGeo(a,L,x,mouthLiftFor(a.facialHair),hatBrimY(L.hs,hw));});});
body(q);
if(opts.far){head('far');body('far');}


if(opts.far&&LOD.tiny){head('tiny');body('tiny');}
var job={done:false,left:function(){return Q.length-i;}};
job.step=function(ms){
var t0=U.now();
while(i<Q.length){Q[i++]();if(U.now()-t0>=(ms||0))break;}
job.done=i>=Q.length;
return job.done;
};
return job;
}






function portraitSpec(appearance,opts){
opts=opts||{};
var size=Math.max(16,Math.min(512,Math.round(opts.size||128)));
var a=agedAppearance(normalizeAppearance(appearance));
var hw=opts.headwear!==undefined?opts.headwear:(a.headwear!=='none'?a.headwear:'none');

var zo= +opts.zoomOut>0? +opts.zoomOut:1,lift= +opts.headroom||0;


var yaw=opts.yaw!==undefined? +opts.yaw||0:a.g==='f'?PORTRAIT_YAW_F:0;
var key=JSON.stringify([a,opts.kit||null,size,hw,opts.role||'fielder',opts.expression||'neutral',opts.background||null,zo,lift,yaw]);


var lowEnd=LOD.lowEnd;
return{opts:opts,size:size,a:a,hw:hw,zo:zo,lift:lift,yaw:yaw,key:key,lowEnd:lowEnd,ss:lowEnd?size:size*2};
}



function portraitCharOpts(sp){
var opts=sp.opts,hw=sp.hw;
return{role:opts.role||'fielder',kit:opts.kit,headwear:hw,blobShadow:false,castShadow:false,bat:false,seed:7,proxy:false,
portrait:true,quality:opts.quality||(sp.lowEnd?'low':undefined),novelty:hw==='helmet'};
}
function portraitBuild(P,sp,keep){
var zo=sp.zo,lift=sp.lift,opts=sp.opts;
var ch=new Character(sp.a,portraitCharOpts(sp));
var b={ch:ch,cam:null,at:null};
try{
if(sp.yaw){ch.root.rotation.y=sp.yaw;}
P.scene.add(ch.root);
if(opts.expression)ch.setExpression(opts.expression);
ch.setPose(ch.role==='umpire'?'umpire_idle':'idle',0.3);
ch.root.updateMatrixWorld(true);
var head=ch.getHeadWorldPosition(new THREE.Vector3());
b.cam=[head.x+0.21*zo,head.y+0.04+lift,head.z+1.14*zo];
b.at=[head.x+0.012,head.y-0.03+lift,head.z];
ch.lookAt(new THREE.Vector3(b.cam[0]-0.55,b.cam[1]-0.05,b.cam[2]));
ch._applyLook(0,true);
ch._updateFace(0,true);
ch.root.updateMatrixWorld(true);
}catch(e){
P.scene.remove(ch.root);ch.dispose();
throw e;
}
if(!keep)P.scene.remove(ch.root);
return b;
}

function portraitDraw(renderer,P,b,rt,after){
var prevRT=renderer.getRenderTarget(),prevColor=new THREE.Color(),prevAlpha=renderer.getClearAlpha();
renderer.getClearColor(prevColor);
var prevViewport=new THREE.Vector4(),prevScissor=new THREE.Vector4();
renderer.getViewport(prevViewport);
renderer.getScissor(prevScissor);
var prevScissorTest=renderer.getScissorTest(),prevAutoClear=renderer.autoClear;
try{
if(b.ch.root.parent!==P.scene)P.scene.add(b.ch.root);
var cam=P.camera;
cam.position.set(b.cam[0],b.cam[1],b.cam[2]);
cam.lookAt(b.at[0],b.at[1],b.at[2]);
cam.updateMatrixWorld(true);
renderer.setRenderTarget(rt);
renderer.setScissorTest(false);
renderer.autoClear=true;
renderer.setClearColor(0x000000,0);
renderer.clear(true,true,true);
renderer.render(P.scene,cam);
if(after)after(rt);
}finally{
P.scene.remove(b.ch.root);
renderer.setRenderTarget(prevRT);
renderer.setClearColor(prevColor,prevAlpha);
renderer.setViewport(prevViewport);
renderer.setScissor(prevScissor);
renderer.setScissorTest(prevScissorTest);
renderer.autoClear=prevAutoClear;
}
}
function portraitRT(rt,ss){
if(!rt){
rt=new THREE.WebGLRenderTarget(ss,ss,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat});
rt.texture.encoding=THREE.sRGBEncoding;
}else if(rt.width!==ss||rt.height!==ss)rt.setSize(ss,ss);
return rt;
}

function portraitCard(P,px,sp){
var ss=sp.ss,size=sp.size,opts=sp.opts;
var big=P.big||(P.big=document.createElement('canvas'));
if(big.width!==ss||big.height!==ss){big.width=ss;big.height=ss;}
var bctx=big.getContext('2d'),img=bctx.createImageData(ss,ss),row=ss*4;
for(var y=0;y<ss;y++)img.data.set(px.subarray((ss-1-y)*row,(ss-y)*row),y*row);
bctx.putImageData(img,0,0);
var out=P.out||(P.out=document.createElement('canvas'));
if(out.width!==size||out.height!==size){out.width=size;out.height=size;}
var ctx=out.getContext('2d');
ctx.clearRect(0,0,size,size);
if(opts.background){ctx.fillStyle=opts.background;ctx.fillRect(0,0,size,size);}
ctx.imageSmoothingEnabled=true;
try{ctx.imageSmoothingQuality='high';}catch(e){}
ctx.drawImage(big,0,0,size,size);
return out.toDataURL('image/png');
}
function renderPortrait(renderer,appearance,opts){
var sp=portraitSpec(appearance,opts);
if(PORTRAIT.cache[sp.key])return PORTRAIT.cache[sp.key];
if(!renderer||typeof document==='undefined')return'';
var P=portraitScene(),ss=sp.ss;
var b=null,url='';
try{
b=portraitBuild(P,sp,true);


var rt=P.rt=portraitRT(P.rt,ss);
if(!P.px||P.px.length!==ss*ss*4)P.px=new Uint8Array(ss*ss*4);
var px=P.px;
portraitDraw(renderer,P,b,rt,function(){renderer.readRenderTargetPixels(rt,0,0,ss,ss,px);});
url=portraitCard(P,px,sp);
portraitPut(sp.key,url);
}catch(err){
if(window.console)console.warn('[Characters] renderPortrait failed',err);
}finally{
if(b&&b.ch){P.scene.remove(b.ch.root);b.ch.dispose();}
}
return url;
}
















var PJOB={rt:null,px:null,busy:null},WARM_MS=3;
function portraitJob(renderer,appearance,opts){
var sp=portraitSpec(appearance,opts);
var job={key:sp.key,done:false,url:'',stage:0,b:null,sync:null,buf:null,tries:0,cancel:null,step:null};
var gl=renderer&&renderer.getContext?renderer.getContext():null;
var gl2= !!(gl&&renderer.capabilities&&renderer.capabilities.isWebGL2&&typeof gl.fenceSync==='function'&&typeof gl.getBufferSubData==='function');
function end(url){
if(job.b&&job.b.ch){try{if(PORTRAIT.scene)PORTRAIT.scene.remove(job.b.ch.root);}catch(e){}job.b.ch.dispose();}
job.b=null;
if(job.sync){try{gl.deleteSync(job.sync);}catch(e2){}job.sync=null;}
if(job.buf){try{gl.deleteBuffer(job.buf);}catch(e3){}job.buf=null;}
if(PJOB.busy===job)PJOB.busy=null;
job.done=true;job.url=url||'';
if(url)portraitPut(sp.key,url);
return job.url;
}
job.cancel=function(){if(!job.done)end('');};
job.step=function(){
if(job.done)return job.url;
if(PORTRAIT.cache[sp.key])return end(PORTRAIT.cache[sp.key]);
if(!renderer||typeof document==='undefined')return end('');
var P=portraitScene(),ss=sp.ss;
try{
if(job.stage===0){
if(PJOB.busy&&PJOB.busy!==job&& !PJOB.busy.done)return null;
PJOB.busy=job;

if(!job.warm)job.warm=warmJob(sp.a,portraitCharOpts(sp));
if(!job.warm.done){job.warm.step(WARM_MS);return null;}
job.b=portraitBuild(P,sp,false);
job.stage=1;
return null;
}
if(job.stage===1){
var rt=PJOB.rt=portraitRT(PJOB.rt,ss);
if(!PJOB.px||PJOB.px.length!==ss*ss*4)PJOB.px=new Uint8Array(ss*ss*4);
var px=PJOB.px;
if(!gl2){
portraitDraw(renderer,P,job.b,rt,function(){renderer.readRenderTargetPixels(rt,0,0,ss,ss,px);});
return end(portraitCard(P,px,sp));
}
portraitDraw(renderer,P,job.b,rt,function(){
job.buf=gl.createBuffer();
gl.bindBuffer(gl.PIXEL_PACK_BUFFER,job.buf);
gl.bufferData(gl.PIXEL_PACK_BUFFER,px.length,gl.STREAM_READ);
gl.readPixels(0,0,ss,ss,gl.RGBA,gl.UNSIGNED_BYTE,0);
gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
job.sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
gl.flush();
});
job.b.ch.dispose();job.b=null;
job.stage=2;job.tries=0;
return null;
}

if(gl.getSyncParameter(job.sync,gl.SYNC_STATUS)!==gl.SIGNALED&& ++job.tries<30)return null;
var px2=PJOB.px;
gl.bindBuffer(gl.PIXEL_PACK_BUFFER,job.buf);
gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,px2);
gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
return end(portraitCard(P,px2,sp));
}catch(err){
if(window.console)console.warn('[Characters] portraitJob failed',err);
return end('');
}
};
if(PORTRAIT.cache[sp.key]){job.done=true;job.url=PORTRAIT.cache[sp.key];}
return job;
}







function turntable(renderer,appearance,opts){
opts=opts||{};
if(!renderer||typeof document==='undefined')return null;
var a=agedAppearance(normalizeAppearance(appearance)),hw=opts.headwear||'helmet',P=portraitScene(),ch=null,rt=null,gone=false,buf=null,img=null;
var zo= +opts.zoomOut>0? +opts.zoomOut:1,lift= +opts.headroom||0;
try{
ch=new Character(a,{role:'fielder',kit:opts.kit,headwear:hw,blobShadow:false,castShadow:false,bat:false,seed:7,proxy:false,
portrait:true,quality:opts.quality||(LOD.lowEnd?'low':undefined),novelty:hw==='helmet'});
ch.setPose('idle',0.3);
}catch(e){if(window.console)console.warn('[Characters] turntable failed',e);return null;}
function draw(cv,yaw){
if(gone|| !cv|| !cv.getContext)return false;
var ss=Math.max(32,Math.min(512,cv.width|0)),ok=false;
var prevRT=renderer.getRenderTarget(),prevColor=new THREE.Color(),prevAlpha=renderer.getClearAlpha();
renderer.getClearColor(prevColor);
var prevViewport=new THREE.Vector4(),prevScissor=new THREE.Vector4();
renderer.getViewport(prevViewport);renderer.getScissor(prevScissor);
var prevScissorTest=renderer.getScissorTest(),prevAutoClear=renderer.autoClear;
try{
P.scene.add(ch.root);
ch.root.rotation.y= +yaw||0;
ch.root.updateMatrixWorld(true);
var head=ch.getHeadWorldPosition(new THREE.Vector3()),cam=P.camera;

cam.position.set(head.x+0.06*zo,head.y+0.05+lift,head.z+1.02*zo);
cam.lookAt(head.x,head.y+0.03+lift,head.z);
cam.updateMatrixWorld(true);
ch.lookAt(null);
ch._applyLook(0,true);
ch._updateFace(0,true);
ch.root.updateMatrixWorld(true);
if(!rt)rt=new THREE.WebGLRenderTarget(ss,ss,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat});
else if(rt.width!==ss||rt.height!==ss)rt.setSize(ss,ss);
rt.texture.encoding=THREE.sRGBEncoding;
renderer.setRenderTarget(rt);
renderer.setScissorTest(false);
renderer.autoClear=true;
renderer.setClearColor(0x000000,0);
renderer.clear(true,true,true);
renderer.render(P.scene,cam);
var row=ss*4,ctx=cv.getContext('2d');
if(!buf||buf.length!==ss*row){buf=new Uint8Array(ss*row);img=ctx.createImageData(ss,ss);}
renderer.readRenderTargetPixels(rt,0,0,ss,ss,buf);
for(var y=0;y<ss;y++)img.data.set(buf.subarray((ss-1-y)*row,(ss-y)*row),y*row);
ctx.putImageData(img,0,0);
ok=true;
}catch(err){
if(window.console)console.warn('[Characters] turntable draw failed',err);
}finally{
if(ch.root.parent)ch.root.parent.remove(ch.root);
renderer.setRenderTarget(prevRT);
renderer.setClearColor(prevColor,prevAlpha);
renderer.setViewport(prevViewport);
renderer.setScissor(prevScissor);
renderer.setScissorTest(prevScissorTest);
renderer.autoClear=prevAutoClear;
}
return ok;
}
return{
draw:draw,
dispose:function(){
if(gone)return;
gone=true;
try{if(ch)ch.dispose();}catch(e){}
try{if(rt)rt.dispose();}catch(e2){}
ch=null;rt=null;
}
};
}







var MIRROR_MATS={};
function mirrorTwin(src){
if(!src|| !src.map)return src;
var k=src.uuid,m=MIRROR_MATS[k];
if(m)return m;
m=src.clone();
var t=src.map.clone();
t.wrapS=THREE.RepeatWrapping;t.repeat.x= -1;t.offset.x=1;t.needsUpdate=true;
m.map=t;
m.userData={tcLit:src.userData?src.userData.tcLit:null,tcMirrorTwin:true};
MIRROR_MATS[k]=m;
return m;
}
Character.prototype._mirrorText=function(){
var on= !!this._mirror;
var fix=function(mesh){
if(!mesh|| !mesh.material)return;
var mt=mesh.material;
if(on&& !(mt.userData&&mt.userData.tcMirrorTwin)){mesh.userData.tcPlainMat=mt;mesh.material=mirrorTwin(mt);}
else if(!on&&mt.userData&&mt.userData.tcMirrorTwin&&mesh.userData.tcPlainMat)mesh.material=mesh.userData.tcPlainMat;
};
fix(this.label);
fix(this.stickerMesh);
};
Character.prototype.setMirror=function(on){
on= !!on;
this._mirror=on;
this.root.scale.x=on? -1:1;
this._mirrorText();
return this;
};
Character.prototype.isMirrored=function(){return!!this._mirror;};
var MIRROR_APPLY_MODE=Character.prototype._applyMaterialMode;
Character.prototype._applyMaterialMode=function(){
MIRROR_APPLY_MODE.apply(this,arguments);
if(this._mirror)this._mirrorText();
};




var NO_MARK={update:1,autoDetail:1,setDetail:1,lookAt:1,setVisible:1,play:1,setShadowCulled:1};
Object.keys(Character.prototype).forEach(function(k){
var f=Character.prototype[k];
if(typeof f!=='function'||k.charAt(0)==='_'|| /^(get|is)[A-Z]/.test(k)||NO_MARK[k])return;
Character.prototype[k]=function(){this._poseDirty=true;return f.apply(this,arguments);};
});

TC.Characters={
CLIPS:CLIPS,
CLIP_NAMES:CLIP_NAMES,
ROLES:ROLES.slice(),
EXPRESSIONS:Object.keys(EXPRESSIONS),
ENUMS:ENUMS,

PALETTE:{skin:namedPalette(SKIN_NAMES,SKIN_TONES),hair:namedPalette(HAIR_NAMES,HAIR_COLORS)},
randomAppearance:randomAppearance,
appearanceFor:appearanceFor,
normalizeAppearance:normalizeAppearance,

agedAppearance:function(look){return agedAppearance(normalizeAppearance(look));},




setAgeing:function(on){on=on!==false;if(on!==AGE.on){AGE.on=on;PORTRAIT.cache={};PORTRAIT.keys=[];}return AGE.on;},
getAgeing:function(){return AGE.on;},


ageStep:function(age){
return!AGE.on||typeof age!=='number'|| !isFinite(age)?'':age<18?'school':age<30?'young':String(Math.min(65,Math.floor(age/5)*5));
},

CELEBRATIONS:['celebrate_shrug','celebrate_finger_guns','celebrate_lie_down','celebrate_salute','celebrate_point_sky','celebrate_check_watch'],
HELMET_PATTERNS:HELMET_PATTERNS.slice(),


GRIP:{bottom:GRIP_R_Y,top:GRIP_L_Y,one:GRIP_ONE_Y,toe:BAT_TOE,spot:BAT_SPOT},
create:function(appearance,opts){return new Character(appearance,opts);},




rebuild:function(ch,appearance,opts){return ch.rebuild(appearance,opts);},
renderPortrait:renderPortrait,

portraitJob:portraitJob,

warmJob:warmJob,

turntable:turntable,

NOVELTY_HELMETS:Object.keys(NOVELTY_HELMETS),

LOCKER_SWATCH:(function(){var o={};for(var k in LOCKER_HELMETS)if(Object.prototype.hasOwnProperty.call(LOCKER_HELMETS,k))o[k]=LOCKER_HELMETS[k].swatch;return o;})(),
clearPortraitCache:function(){PORTRAIT.cache={};PORTRAIT.keys=[];},





warmupObjects:function(){
if(!WARM.list){
var g=new THREE.BoxGeometry(0.05,0.05,0.05);
var blade=new THREE.Mesh(g,glowBatMaterial('#FF7A1A'));
blade.castShadow=true;
var shell=new THREE.Mesh(g,glowShellMaterial('#FF7A1A'));
shell.renderOrder=3;
WARM.list=[blade,shell];
}
return WARM.list.slice();
},
material:bodyMaterial,





setMaterialMode:function(mode){
mode=mode==='lambert'?'lambert':'standard';
if(mode!==MAT.mode){MAT.mode=mode;MAT.gen++;WARM.list=null;}
return MAT.mode;
},
getMaterialMode:function(){return MAT.mode;},




setUpdateRate:function(n){RATE.n=Math.max(1,Math.min(4,Math.round(+n||1)));return RATE.n;},



setObstacles:function(list){
OBST.list=(list||[]).filter(function(o){return o&&isFinite(o.x)&&isFinite(o.z)&&o.r>0;}).map(function(o){return{x: +o.x,z: +o.z,r: +o.r};});
return OBST.list.length;
},

separate:separate,



setSpots:function(list){SPOTS=Array.isArray(list)?list:[];return SPOTS.length;},



setCastShadows:function(o){
CAST.lights=o&&o.lights&&o.lights.length?o.lights.map(function(l){return{x: +l.x||0,z: +l.z||0,h:Math.max(8,+l.h||40)};}):null;
CAST.sun=null;
if(o&&o.sun&& !CAST.lights){
var sx= +o.sun.x||0,sy= +o.sun.y||0,sz= +o.sun.z||0,hz=Math.sqrt(sx*sx+sz*sz);
if(sy>0.05&&hz>1e-3)CAST.sun={yaw:Math.atan2(-sx,-sz),cot:hz/sy};
}
CAST.near= !!(o&&o.near&&(CAST.lights||CAST.sun));
return!!(CAST.lights||CAST.sun);
},
getCastShadows:function(){return CAST.lights?'night':CAST.sun?'sun':null;},
setLodBias:function(k){LOD.bias=Math.max(0.3,Math.min(1.5,+k||1));return LOD.bias;},


setLowEnd:function(on){LOD.lowEnd=LOD.tiny= !!on;return LOD.lowEnd;},

tinyLod:function(){return LOD.tiny;},

skelStats:function(){return{updates:SKEL.updates,uploads:SKEL.uploads};},

setBallColour:function(c){BALL_WHITE=c==='white';BALL_PINK=c==='pink';},
setBallWear:function(stage){BALL_WEAR=Math.max(0,Math.min(5,Math.round(+stage||0)));return BALL_WEAR;},

setViewer:function(camera){VIEW.cam=camera&&camera.matrixWorld?camera:null;return!!VIEW.cam;},

blobStats:function(){
return{characters:BLOBS.list.length,layers:BLOBS.layers.map(function(L){return{name:L.scene.name||L.scene.type,drawn:L.mesh.count,attached:L.mesh.parent===L.scene};})};
},

blobStandIn:function(){return BLOB.standIn;},

stats:function(){
var n=0,free=0;
for(var k in GEO_CACHE){n++;if(GEO_CACHE[k].userData.refs===0)free++;}
return{geometries:n,unreferenced:free,stickers:STICKER_COUNT,templates:TPL_COUNT,
lean:{parts:LEAN.parts,partBytes:LEAN.partBytes,bodies:LEAN.bodies,uploads:LEAN.uploads,bytes:LEAN.bytes}};
},
Character:Character
};




TC.Characters.clipDef=function(name){
var d=Object.prototype.hasOwnProperty.call(CLIP_DEFS,name)?CLIP_DEFS[name]:null;
if(!d|| !d.keys)return null;
return JSON.parse(JSON.stringify({dur:d.dur,loop:d.loop,base:d.base,keys:d.keys,events:d.events,fade:d.fade,breathe:d.breathe}));
};





TC.Characters.defineClip=function(name,def){
if(typeof name!=='string'|| !/^[A-Za-z0-9_]+$/.test(name)|| !def|| !Array.isArray(def.keys)|| !def.keys.length|| !(def.dur>0))return false;
if(CLIP_DEFS[name]&&CLIP_DEFS[name].proc)return false;
var src=JSON.parse(JSON.stringify(def)),d={dur: +src.dur,keys:src.keys};
for(var i=0;i<d.keys.length;i++)if(!d.keys[i]||typeof d.keys[i].t!=='number'|| !isFinite(d.keys[i].t))return false;
['base','events','loop','fade','breathe'].forEach(function(k){if(src[k]!==undefined&&src[k]!==null)d[k]=src[k];});
try{compileDef(name,d);}catch(e){if(window.console)console.error('[Characters] defineClip '+name,e);return false;}
CLIP_DEFS[name]=d;
return true;
};

TC.Characters.clipPose=function(name,t){
var d=Object.prototype.hasOwnProperty.call(CLIP_DEFS,name)?CLIP_DEFS[name]:null;
if(!d)return null;
var P=sampleClip(d,clamp(+t||0,0,d.dur),new Pose(),true),a=function(x){return Array.prototype.slice.call(x);};
return{joints:JOINTS.slice(),q:a(P.q),r:a(P.r),bw:P.bw,lw:P.lw,bp:a(P.bp),bq:a(P.bq),pl:a(P.pl),pr:a(P.pr),
g:P.g,finger:P.finger,ba:P.ba,fw:P.fw,fl:a(P.fl),fr:a(P.fr),x:a(P.x),pt:P.pt};
};
})(window.TC=window.TC||{});
