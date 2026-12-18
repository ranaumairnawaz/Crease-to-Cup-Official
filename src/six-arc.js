




















(function(){
'use strict';
var TC=window.TC=window.TC||{};


var STANDS=[{id:'pav',x:0,y:16,z:76},{id:'off',x:70,y:16,z:4},{id:'leg',x: -70,y:16,z:4}];
var K={
N:64,
R:0.26,
RADIAL:5,
RING:1.9,
NEAR:34,


BAND_P:{top:0.74,bot:0.24,left: -0.84,right:0.84},
BAND_L:{top:0.3,bot: -0.4,left: -0.88,right:0.26},
FOV_MIN:10,FOV_MAX:75
};
var S={on:false,scene:null,mesh:null,ring:null,tag:null,t1:0,segs:0,drawn:0,landed:false,metres:0,stand:null,land:null};
var tmpV=null;

function V(x,y,z){return new THREE.Vector3(x,y,z);}
function points(sample,t1,hand,n){
n=n||K.N;
var out=[],p={x:0,y:0,z:0},H=hand<0? -1:1;
for(var i=0;i<=n;i++){
sample(t1*i/n,p);
out.push(V(H*p.x,Math.max(0.05,p.y),p.z));
}
return out;
}

function boxFrom(eye,fwd,pts){
var up=V(0,1,0),r=V(0,0,0).crossVectors(fwd,up).normalize(),u=V(0,0,0).crossVectors(r,fwd).normalize();
var x0=Infinity,x1= -Infinity,y0=Infinity,y1= -Infinity,d=V(0,0,0);
for(var i=0;i<pts.length;i++){
d.subVectors(pts[i],eye);
var f=d.dot(fwd);
if(!(f>1))return null;
var x=d.dot(r)/f,y=d.dot(u)/f;
if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
}
return{r:r,u:u,x0:x0,x1:x1,y0:y0,y1:y1};
}
function frame(pts,aspect,hand,portrait){
if(!pts||pts.length<2)return null;
var H=hand<0? -1:1,a=pts[0],b=pts[pts.length-1];
var dir=V(b.x-a.x,0,b.z-a.z);
if(dir.lengthSq()<1)return null;
dir.normalize();
var band=(portrait===undefined?aspect<1:portrait)?K.BAND_P:K.BAND_L;
var best=null;
for(var s=0;s<STANDS.length;s++){
var st=STANDS[s],eye=V(H*st.x,st.y,st.z),near=Infinity,i;
for(i=0;i<pts.length;i++)near=Math.min(near,Math.sqrt((pts[i].x-eye.x)*(pts[i].x-eye.x)+(pts[i].z-eye.z)*(pts[i].z-eye.z)));
if(near<K.NEAR)continue;

var mid=V(0,0,0);
for(i=0;i<pts.length;i++)mid.add(pts[i]);
mid.multiplyScalar(1/pts.length);
var fwd=V(0,0,0).subVectors(mid,eye).normalize(),bx=null;
for(var it=0;it<3;it++){
bx=boxFrom(eye,fwd,pts);
if(!bx)break;
var cx=(bx.x0+bx.x1)/2,cy=(bx.y0+bx.y1)/2;
fwd.addScaledVector(bx.r,cx).addScaledVector(bx.u,cy).normalize();
}
if(!bx)continue;
bx=boxFrom(eye,fwd,pts)||bx;
var ex=(bx.x1-bx.x0)/2,ey=(bx.y1-bx.y0)/2;

var T=Math.max(2*ey/(band.top-band.bot),2*ex/((band.right-band.left)*aspect),0.05);
var fov=2*Math.atan(T)*180/Math.PI;
var side=Math.abs(fwd.x*dir.z-fwd.z*dir.x)/Math.sqrt(fwd.x*fwd.x+fwd.z*fwd.z||1);


var score=side-Math.max(0,fov-45)/60-(fov>K.FOV_MAX?10+fov/10:0);
if(!best||score>best.score){

var offY=(band.top+band.bot)/2*T,offX=(band.left+band.right)/2*T*aspect;
var look=V(0,0,0).copy(fwd).addScaledVector(bx.u,-offY).addScaledVector(bx.r,-offX);
look.normalize().multiplyScalar(60).add(eye);
best={score:score,stand:st.id,eye:eye,look:look,fov:Math.max(K.FOV_MIN,Math.min(K.FOV_MAX,fov))};
}
}
if(!best)return null;
refine(best,pts,aspect,band);
return{stand:best.stand,eye:best.eye,look:best.look,fov:Math.round(best.fov*10)/10};
}


function refine(b,pts,aspect,band){
var cam=new THREE.PerspectiveCamera(b.fov,aspect,0.5,2000),v=V(0,0,0),up=V(0,1,0);
for(var pass=0;pass<6;pass++){
cam.fov=b.fov;cam.aspect=aspect;cam.updateProjectionMatrix();
cam.position.copy(b.eye);cam.lookAt(b.look);cam.updateMatrixWorld();
var x0=Infinity,x1= -Infinity,y0=Infinity,y1= -Infinity;
for(var i=0;i<pts.length;i++){
v.copy(pts[i]).project(cam);
if(v.x<x0)x0=v.x;if(v.x>x1)x1=v.x;if(v.y<y0)y0=v.y;if(v.y>y1)y1=v.y;
}
var T=Math.tan(b.fov*Math.PI/360);
var s=Math.max((y1-y0)/(band.top-band.bot),(x1-x0)/(band.right-band.left));
var dx=(x0+x1)/2-(band.left+band.right)/2,dy=(y0+y1)/2-(band.top+band.bot)/2;
if(Math.abs(dx)<0.004&&Math.abs(dy)<0.004&&Math.abs(s-1)<0.01)break;

var f=V(0,0,0).subVectors(b.look,b.eye).normalize(),r=V(0,0,0).crossVectors(f,up).normalize(),u=V(0,0,0).crossVectors(r,f).normalize();
f.addScaledVector(r,dx*T*aspect).addScaledVector(u,dy*T).normalize();
b.look=f.multiplyScalar(60).add(b.eye);
var fov=2*Math.atan(T*s*1.01)*180/Math.PI;
b.fov=Math.max(K.FOV_MIN,Math.min(K.FOV_MAX,fov));
}
}
function stop(){
if(S.mesh&&S.scene)S.scene.remove(S.mesh);
if(S.ring&&S.scene)S.scene.remove(S.ring);
[S.mesh,S.ring].forEach(function(m){if(m){try{m.geometry.dispose();m.material.dispose();}catch(e){}}});
if(S.tag&&S.tag.parentNode)S.tag.parentNode.removeChild(S.tag);
S.on=false;S.mesh=null;S.ring=null;S.tag=null;S.scene=null;S.drawn=0;S.landed=false;S.stand=null;S.land=null;
}
function start(o){
stop();
if(!o|| !o.scene|| !o.pts||o.pts.length<3||typeof THREE==='undefined')return false;
var curve=new THREE.CatmullRomCurve3(o.pts),segs=o.pts.length*2;
var geo=new THREE.TubeGeometry(curve,segs,K.R,K.RADIAL,false);
var mat=new THREE.MeshBasicMaterial({color:0xF4ECD8,transparent:true,opacity:0.92,depthWrite:false});
S.mesh=new THREE.Mesh(geo,mat);
S.mesh.renderOrder=5;
S.mesh.frustumCulled=false;
S.segs=segs;
geo.setDrawRange(0,0);
var rg=new THREE.RingGeometry(K.RING*0.72,K.RING,32);
var rm=new THREE.MeshBasicMaterial({color:0xC8F03C,transparent:true,opacity:0.95,depthWrite:false,side:THREE.DoubleSide});
S.ring=new THREE.Mesh(rg,rm);
S.ring.rotation.x= -Math.PI/2;
S.ring.position.set(o.land.x,(o.land.y||0)+0.06,o.land.z);
S.ring.renderOrder=5;
S.ring.visible=false;
o.scene.add(S.mesh);
o.scene.add(S.ring);
S.scene=o.scene;
S.t1=o.t1>0?o.t1:1;
S.metres=Math.round(o.metres||0);
S.land=V(o.land.x,(o.land.y||0)+0.5,o.land.z);
S.stand=o.stand||null;

if(S.metres>0&&typeof document!=='undefined'){
var el=document.createElement('div');
el.className='tc-sixarc';
el.setAttribute('aria-label',S.metres+' metres');
el.innerHTML='<b>'+S.metres+'</b><small>M</small>';
var host=o.host||document.getElementById('app')||document.body,ui=document.getElementById('ui-root');
if(ui&&ui.parentNode===host)host.insertBefore(el,ui);else host.appendChild(el);
S.tag=el;
}
S.on=true;
return true;
}
function progress(t){
if(!S.on|| !S.mesh)return;
var k=Math.max(0,Math.min(1,t/S.t1));
S.drawn=k;
S.mesh.geometry.setDrawRange(0,Math.floor(S.segs*k)*K.RADIAL*6);
if(k>=1&& !S.landed){
S.landed=true;
if(S.ring)S.ring.visible=true;
if(S.tag)S.tag.classList.add('is-on');
}
}
function place(camera,w,h){
if(!S.on|| !S.tag|| !S.landed|| !camera)return;
tmpV=tmpV||V(0,0,0);
tmpV.copy(S.land).project(camera);
if(!(tmpV.z<1)){S.tag.style.opacity='0';return;}

var x=Math.max(44,Math.min(w-44,(tmpV.x+1)/2*w)),y=Math.max(40,Math.min(h-40,(1-tmpV.y)/2*h-30));
S.tag.style.opacity='';
S.tag.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-50%)';
}
function state(){return{on:S.on,drawn:Math.round(S.drawn*100)/100,landed:S.landed,metres:S.metres,stand:S.stand};}

TC.SixArc={points:points,frame:frame,start:start,progress:progress,place:place,stop:stop,state:state,STANDS:STANDS,K:K};
})();
