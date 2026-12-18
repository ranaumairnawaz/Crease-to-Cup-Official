




















(function(TC){
'use strict';
if(!TC.Stadium|| !TC.Stadium.defineVenue)return;
var K=TC.Stadium.kit||{};



var NAMES={
oldslope:{name:'His Lordship\'s Ground',short:'His Lordship\'s'},
sixtowers:{name:'Boxing Day Oval',short:'Boxing Day'}
};






var META={
oldslope:{id:'oldslope',name:NAMES.oldslope.name,short:NAMES.oldslope.short,country:null,time:'dusk',kind:'stadium',capacity:31000,
ambience:['birds','pigeons'],iconic:true,playsAs:'grand',
pitch:{pace:0.6,spin:0.45,bounce:0.6,kind:'flat'},
blurb:'The pavilion asks for a jacket and tie. The press watch from a white pod on two legs, and the ground falls two and a half metres from one side to the other.'},
sixtowers:{id:'sixtowers',name:NAMES.sixtowers.name,short:NAMES.sixtowers.short,country:'AUS',time:'day',kind:'arena',capacity:100000,
ambience:['big-crowd','pa','city'],iconic:true,playsAs:'saltspray',
pitch:{pace:0.75,spin:0.3,bounce:0.8,kind:'flat'},
blurb:'A hundred thousand seats under six light towers. The day after Christmas, every one of them is taken.'}
};



function band(S,r0,r1,a0,a1,seg,f0,f1,col){
for(var i=0;i<seg;i++){
var t0=a0+(a1-a0)*i/seg,t1=a0+(a1-a0)*(i+1)/seg;
var p00=K.polar(r0,t0),p01=K.polar(r0,t1),p10=K.polar(r1,t0),p11=K.polar(r1,t1);
S.quadH([p00.x,f0(t0),p00.z],[p01.x,f0(t1),p01.z],[p11.x,f1(t1),p11.z],[p10.x,f1(t0),p10.z],
typeof col==='function'?col((t0+t1)/2,i):col,[0,1,0]);
}
}

function sightCol(col,dark,half){return function(tm){return K.angDist(tm,0)<half||K.angDist(tm,K.PI)<half?dark:col;};}

function triLit(S,a,b,c,col,hint,nrm){
var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
if(nx*hint[0]+ny*hint[1]+nz*hint[2]>=0)S.tri(a,b,c,col,null,undefined,[nrm,nrm,nrm]);
else S.tri(a,c,b,col,null,undefined,[nrm,nrm,nrm]);
}

function standEnds(S,a0,a1,r0,r1,y0,y1,col){
[a0,a1].forEach(function(ae,ei){
var pa=K.polar(r0,ae),pb=K.polar(r1,ae),t=[Math.cos(ae)*(ei?1: -1),0,Math.sin(ae)*(ei?1: -1)];
S.quadH([pa.x,y0,pa.z],[pb.x,y0,pb.z],[pb.x,y1,pb.z],[pa.x,y1,pa.z],col,t);
});
}


var SLOPE=2.5;

function slopeY(a){return SLOPE*0.5*(1-Math.sin(a));}
var LO={r0:82.6,r1:94.5,h0:1.1,h1:7.2},UP={r0:96,r1:106,h0:10.4,h1:17.2};



function oldStand(ctx,o){
var S=ctx.S,D=ctx.D,DEG=K.DEG,polar=K.polar,a0=o.a0*DEG,a1=o.a1*DEG,mid=(a0+a1)/2,k;
var y=slopeY(mid),seg=Math.max(6,Math.round((o.a1-o.a0)/2.5)),up=o.upper!==false;
var back=up?UP.r1+0.6:LO.r1+1.2,top=y+(up?UP.h1+0.8:LO.h1+1.6);
var wall=o.wall||'#EFE8D8',backCol=o.back||'#B8A890';

K.wallRing(S,82.2,y+0.2,y+LO.h0,a0,a1,seg,wall,'in');
S.ring(82.2,y+LO.h0,LO.r0,y+LO.h0,a0,a1,seg,'#D8D2C4','up');
K.deckSections(D,LO.r0,y+LO.h0,LO.r1,y+LO.h1,a0,a1,seg,0.85,16,o.tints||['#FFFFFF','#F4ECE0'],0.88,4,14);
if(up){
S.ring(LO.r1,y+LO.h1,LO.r1+0.4,y+LO.h1,a0,a1,seg,'#9A968C','up');
K.wallRing(S,LO.r1+0.4,y+LO.h1,y+UP.h0,a0,a1,seg,'#5E6068','in');
S.ring(LO.r1+0.35,y+UP.h0,UP.r0,y+UP.h0,a0,a1,seg,wall,'up');
K.wallRing(S,LO.r1+0.33,y+UP.h0-0.6,y+UP.h0,a0,a1,seg,wall,'in');
K.deckSections(D,UP.r0,y+UP.h0,UP.r1,y+UP.h1,a0,a1,seg,0.9,16,o.tints||['#FFFFFF','#F4ECE0'],0.8,4,14);
}
K.wallRing(S,back,0,top,a0,a1,seg,backCol,'out');
K.wallRing(S,back-0.1,(up?y+UP.h1:y+LO.h1),top,a0,a1,seg,'#4A4C56','in');
standEnds(S,a0,a1,82.2,back,0,top-0.4,wall);

var rf0=up?93.5:86,i;
if(o.roof==='flat'||o.roof==='grand'||o.roof==='sweep'){
var ry0=o.roof==='grand'?top+3.2:top+0.8,ry1=o.roof==='sweep'?top+4.6:ry0-0.6;
if(o.roof==='grand'){
K.wallRing(S,back-0.05,top,ry1,a0,a1,seg,'#6A6E78','in');
for(k=0;k<=6;k++){var cq=polar(back-0.5,a0+(a1-a0)*k/6);S.beam([cq.x,top-0.2,cq.z],[cq.x,ry1,cq.z],0.36,'#DADCE2');}
}
if(o.roof==='sweep'){
var mid2=(rf0+back)/2,ym=ry0+(ry1-ry0)*0.68;
S.ring(rf0,ry0,mid2,ym,a0,a1,seg,'#F2F2EE','up');S.ring(mid2,ym,back+0.6,ry1,a0,a1,seg,'#E8E8E4','up');
S.ring(rf0,ry0-0.35,mid2,ym-0.35,a0,a1,seg,'#8A8E98','down');S.ring(mid2,ym-0.35,back+0.6,ry1-0.35,a0,a1,seg,'#8A8E98','down');
K.wallRing(S,back+0.55,top,ry1,a0,a1,seg,'#6A6E78','out');
for(k=0;k<=5;k++){var sq0=polar(rf0+0.3,a0+(a1-a0)*k/5),sq1=polar(back+0.4,a0+(a1-a0)*k/5);S.beam([sq0.x,ry0+0.2,sq0.z],[sq1.x,ry1+0.2,sq1.z],0.32,'#C8CCD4');}
}else{
S.ring(rf0,ry0,back+0.6,ry1,a0,a1,seg,o.roof==='grand'?'#F4F4F2':'#C8C6C0','up');
S.ring(rf0,ry0-0.4,back+0.6,ry1-0.4,a0,a1,seg,'#8A8C94','down');
K.wallRing(S,rf0,ry0-0.4,ry0,a0,a1,seg,o.roof==='grand'?'#FFFFFF':'#E8E4DA','in');
if(o.roof==='grand'){
var spine=(rf0+back)/2;
S.ring(spine-0.4,ry0+1.8,spine+0.4,ry0+1.8,a0,a1,seg,'#DADCE2','up');
for(k=0;k<=10;k++){var sp=polar(spine,a0+(a1-a0)*k/10);S.beam([sp.x,(ry0+ry1)/2,sp.z],[sp.x,ry0+1.8,sp.z],0.22,'#C8CCD4');}
}
}
if(o.roof!=='grand')for(k=1;k<6;k++){var pq=polar(rf0+1.0,a0+(a1-a0)*k/6);S.beam([pq.x,y+(up?UP.h0:LO.h0),pq.z],[pq.x,ry0-0.4,pq.z],0.2,'#E8E8EA');}
}else if(o.roof==='tents'){
var nT=Math.max(5,Math.round((o.a1-o.a0)/5.2)),tf=rf0-0.5,tb=back+0.8,eave=top+1.0;
for(k=0;k<nT;k++){
var b0=a0+(a1-a0)*k/nT,b1=a0+(a1-a0)*(k+1)/nT,bm=(b0+b1)/2;
var f0=polar(tf,b0),f1=polar(tf,b1),g0=polar(tb,b0),g1=polar(tb,b1),apx=polar((tf+tb)/2,bm),ay=eave+5.2;
var A=[apx.x,ay,apx.z];
S.triH([f0.x,eave,f0.z],[f1.x,eave,f1.z],A,'#FBFBF8',[-Math.sin(bm),0.6,Math.cos(bm)]);
S.triH([g1.x,eave+0.6,g1.z],[g0.x,eave+0.6,g0.z],A,'#E6E6E2',[Math.sin(bm),0.6,-Math.cos(bm)]);
S.triH([f0.x,eave,f0.z],A,[g0.x,eave+0.6,g0.z],'#F2F2EE',[-Math.cos(bm),0.4,-Math.sin(bm)]);
S.triH([f1.x,eave,f1.z],[g1.x,eave+0.6,g1.z],A,'#EEEEEA',[Math.cos(bm),0.4,Math.sin(bm)]);
S.triH([f0.x,eave,f0.z],[f1.x,eave,f1.z],A,'#B8BAC0',[Math.sin(bm),-1,-Math.cos(bm)]);
S.beam([apx.x,y+(up?UP.h1:LO.h1),apx.z],[apx.x,ay+2.2,apx.z],0.26,'#E4E4E6');
var ep=polar(tf+0.2,b0);S.beam([ep.x,y+(up?UP.h0:LO.h0),ep.z],[ep.x,eave,ep.z],0.18,'#E8E8EA');
}

for(k=0;k<nT*2;k++){
var aa=a0+(a1-a0)*(k+0.5)/(nT*2),ap=polar(LO.r1+0.36,aa);
S.frame(ap.x,0,ap.z,K.yawToCenter(ap.x,ap.z));
S.panel(0,y+LO.h1+1.5,0,2.2,2.0,0,'#2E2A28',0.03);
S.triH([-1.1,y+LO.h1+2.5,0.04],[1.1,y+LO.h1+2.5,0.04],[0,y+LO.h1+3.1,0.04],'#2E2A28',[0,0,1]);
S.identity();
}
}else if(o.roof==='sails'){
var nS=Math.max(4,Math.round((o.a1-o.a0)/7)),sf=rf0-1.2,sb=back+0.4;
for(k=0;k<nS;k++){
var c0=a0+(a1-a0)*(k+0.04)/nS,c1=a0+(a1-a0)*(k+0.96)/nS,cm=(c0+c1)/2;
var q0=polar(sf,c0),q1=polar(sf,c1),qm=polar(sf+0.8,cm),w0=polar(sb,c0),w1=polar(sb,c1),wm=polar(sb,cm);
var yf=top+1.9,yk=top+0.9,ybk=top+0.4;
S.triH([q0.x,yf,q0.z],[qm.x,yk,qm.z],[wm.x,ybk+2.0,wm.z],'#FAFAF6',[0,1,0]);
S.triH([qm.x,yk,qm.z],[q1.x,yf,q1.z],[wm.x,ybk+2.0,wm.z],'#F2F2EE',[0,1,0]);
S.triH([q0.x,yf,q0.z],[wm.x,ybk+2.0,wm.z],[w0.x,ybk,w0.z],'#ECECE8',[0,1,0]);
S.triH([q1.x,yf,q1.z],[w1.x,ybk,w1.z],[wm.x,ybk+2.0,wm.z],'#E6E6E2',[0,1,0]);

var nIn=[-Math.sin(cm),0.5,Math.cos(cm)];
triLit(S,[q0.x,yf-0.05,q0.z],[wm.x,ybk+1.95,wm.z],[qm.x,yk-0.05,qm.z],'#F2F2EC',[0,-1,0],nIn);
triLit(S,[qm.x,yk-0.05,qm.z],[wm.x,ybk+1.95,wm.z],[q1.x,yf-0.05,q1.z],'#ECECE6',[0,-1,0],nIn);
S.beam([wm.x,top-0.6,wm.z],[wm.x,ybk+4.0,wm.z],0.3,'#D8DADE');
S.beam([wm.x,ybk+4.0,wm.z],[qm.x,yk,qm.z],0.08,'#C8CCD4');
}
}

if(o.seats){
for(k=0;k<7;k++){i=LO.r0+(k+0.5)*0.85;K.addSeatRow(o.seats,i,y+LO.h0+(LO.h1-LO.h0)*(i-LO.r0)/(LO.r1-LO.r0),a0+0.8*DEG,a1-0.8*DEG,0.62);}
if(up)for(k=0;k<4;k++){i=UP.r0+(k+0.5)*0.9;K.addSeatRow(o.seats,i,y+UP.h0+(UP.h1-UP.h0)*(i-UP.r0)/(UP.r1-UP.r0),a0+0.8*DEG,a1-0.8*DEG,0.66);}
}
return{y:y,top:top,mid:mid,back:back};
}



function pressPod(ctx){
var S=ctx.S,PZ= -119,PY=29.2,k;
var g=new THREE.SphereGeometry(1,ctx.detail.tier==='potato'?14:18,10);
var m=new THREE.Matrix4().makeTranslation(0,PY,PZ).multiply(new THREE.Matrix4().makeScale(19,8.2,10));
S.geo(g,function(nx,ny,nz){

if(nz>0.3&&Math.abs(nx)<0.72&&ny> -0.42&&ny<0.5)return ny>0.1?'#2E4052':'#1C2836';
return ny>0.5?'#FAFAF8':ny> -0.2?'#F0F0EC':'#D8DADC';
},m,true);
g.dispose();

for(k= -2;k<=2;k++)S.beam([k*6.4,PY+6.7-Math.abs(k)*0.55,PZ-3],[k*6.4,PY+6.7-Math.abs(k)*0.55,PZ+3],0.12,'#C8CACE');
[-6.2,6.2].forEach(function(x){S.box(x-1.1,0,PZ-2.6,x+1.1,PY-5.2,PZ+0.2,'#22252A','b');});
S.box(-2.4,0,PZ-9,2.4,PY-2.5,PZ-5.2,'#2C3036','b');
}


function vane(S,a,r,y0){
var p=K.polar(r,a),yaw=K.yawToCenter(p.x,p.z),I='#1C1C1E',h;
S.frame(p.x,y0,p.z,yaw);
S.box(-1.9,0,-1.9,1.9,13.2,1.9,'#A8553A','b');
S.box(-2.15,13.2,-2.15,2.15,13.8,2.15,'#E9D3AE','b');
S.cyl(0,13.8,0,2.0,0.6,2.0,4,'#4A5A58',false,false);
S.window(0,9.6,1.92,1.0,2.2,0,'#E9D3AE','#2E3E4E');
S.push(new THREE.Matrix4().makeTranslation(0,14.2,0).multiply(new THREE.Matrix4().makeScale(1.8,1.8,1.8)));
h=0.9;
S.beam([0,h-0.2,0],[0,h+1.0,0],0.12,I);
S.box(-2.6,h+0.5,-0.05,2.6,h+0.7,0.05,I,'');
S.triH([2.6,h+0.3,0],[2.6,h+0.9,0],[3.3,h+0.6,0],I,[0,0,1]);
S.box(-0.03,h+0.9,-0.03,0.03,h+0.95,0.03,I,'');
var b=h+1.0;
S.box(-2.2,b,-0.12,2.2,b+0.18,0.12,I,'');
S.push(new THREE.Matrix4().makeTranslation(-0.7,b+0.18,0).multiply(new THREE.Matrix4().makeRotationZ(-0.32)));
S.box(-0.32,0,-0.18,0.32,1.7,0.18,I,'');
S.cyl(0,1.75,0,0.3,0.3,0.5,6,I,true,true);
S.beam([0.1,1.4,0],[1.1,0.9,0],0.14,I);
S.pop();
S.beam([-1.4,b+0.2,0],[-1.6,b+3.1,0],0.1,I);
S.triH([-1.6,b+3.1,0],[-0.2,b+2.9,0],[-1.5,b+2.7,0],I,[0,0,1]);
S.triH([-1.6,b+3.1,0],[-0.2,b+2.9,0],[-1.5,b+2.7,0],I,[0,0,-1]);
for(var s=0;s<3;s++)S.box(0.95+s*0.3-0.05,b+0.18,-0.05,0.95+s*0.3+0.05,b+1.4,0.05,I,'');
S.box(0.9,b+1.5,-0.05,1.3,b+1.58,0.05,I,'');
S.pop();
S.identity();
}




function pavilion(ctx,PZ,Y){
var S=ctx.S,PI=K.PI,BR='#A8553A',BR2='#94482F',TC2='#E9D3AE',LEAD='#4A5A58',IRON='#F4F2EC',x,i;
S.frame(0,Y,PZ,PI);S.jit=0.03;

for(i=0;i<4;i++){
var tz=14.2-i*1.5,ty=0.3+i*0.45;
S.box(-23.2,-Y,tz-1.5,23.2,ty,tz,'#D6CEBE','b');
S.box(-22.8,ty,tz-0.85,22.8,ty+0.42,tz-0.45,IRON,'b');
}
S.box(-24.6,-Y,-8.6,24.6,0.8,8.4,'#C8BCA6','b');

S.box(-24,0.8,-8,24,6.2,8,BR,'b');
S.box(-24,6.2,-8,24,11.4,6.6,BR,'b');
S.box(-24,11.4,-8,24,15.8,5.2,BR2,'b');
[[0.8,8.06],[6.0,8.06],[11.2,6.66],[15.6,5.26]].forEach(function(b){S.box(-24.1,b[0],-8.1,24.1,b[0]+0.4,b[1],TC2,'b');});
for(x= -21;x<=21.1;x+=3.5){
if(Math.abs(x)<1){S.panel(x,3.0,8,2.2,3.6,0,'#3A2A1C',0.03);continue;}
S.window(x,3.3,8,1.5,3.2,0,TC2,'#2E3E4E');
S.triH([x-0.88,4.9,8.06],[x+0.88,4.9,8.06],[x,5.6,8.06],TC2,[0,0,1]);
S.window(x,8.9,6.6,1.3,2.6,0,TC2,'#2E3E4E');
if(Math.abs(x)>10)S.window(x,13.3,5.2,1.2,2.2,0,TC2,'#2E3E4E');
}

S.box(-23.6,6.0,6.6,23.6,6.3,9.4,'#E8E2D2','');
S.box(-23.6,6.3,9.25,23.6,7.3,9.4,IRON,'b');
for(x= -23.4;x<=23.5;x+=0.7)S.box(x-0.035,6.3,9.2,x+0.035,7.3,9.26,IRON,'bt');
for(x= -23;x<=23.1;x+=4.6)S.box(x-0.1,6.3,9.05,x+0.1,10.9,9.25,IRON,'b');
S.slab([-24.2,10.8,9.9],[24.2,10.8,9.9],[24.2,11.5,6.6],[-24.2,11.5,6.6],0.14,TC2,'#D8C49E');

[-1,1].forEach(function(sg){
var x0=sg<0? -22.2:12.2,x1=sg<0? -12.2:22.2;
S.box(x0,11.3,5.2,x1,11.55,7.6,'#E8E2D2','');
S.box(x0,11.55,7.45,x1,12.55,7.6,IRON,'b');
for(var rx=x0+0.2;rx<x1;rx+=0.6)S.box(rx-0.03,11.55,7.4,rx+0.03,12.55,7.46,IRON,'bt');
S.slab([x0-0.4,15.2,8.0],[x1+0.4,15.2,8.0],[x1+0.4,15.7,5.2],[x0-0.4,15.7,5.2],0.12,'#2E4A3A','#E8E2D2');
S.box(x0+0.1,11.55,7.3,x0+0.3,15.1,7.5,IRON,'b');S.box(x1-0.3,11.55,7.3,x1-0.1,15.1,7.5,IRON,'b');
});

[[-24,-10],[10,24]].forEach(function(w){
S.quadH([w[0]-0.4,15.8,5.6],[w[1]+0.4,15.8,5.6],[w[1]-1.8,18.6,-1.2],[w[0]+1.8,18.6,-1.2],'#5A6266',[0,1,1]);
S.quadH([w[1]+0.4,15.8,-8.4],[w[0]-0.4,15.8,-8.4],[w[0]+1.8,18.6,-1.2],[w[1]-1.8,18.6,-1.2],'#4E5660',[0,1,-1]);
});
S.box(-10,15.8,-8,10,16.0,5.2,'#B8B2A6','b');
S.box(-10,16.0,5.05,10,17.0,5.2,IRON,'b');
for(x= -9.8;x<=9.9;x+=0.7)S.box(x-0.035,16.0,5.0,x+0.035,17.0,5.06,IRON,'bt');

[-21.6,21.6].forEach(function(tx,ti){
S.box(tx-3.2,15.8,-6.2,tx+3.2,21.4,2.0,BR,'b');
S.box(tx-3.45,21.4,-6.45,tx+3.45,22.0,2.25,TC2,'b');
S.window(tx,18.6,2.0,1.4,3.0,0,TC2,'#2E3E4E');
S.triH([tx-0.8,20.1,2.06],[tx+0.8,20.1,2.06],[tx,20.8,2.06],TC2,[0,0,1]);
S.push(new THREE.Matrix4().makeTranslation(tx,0,-2.1).multiply(new THREE.Matrix4().makeRotationY(PI/4)));
S.cyl(0,22.0,0,4.9,0.25,5.2,4,LEAD,false,false);
S.pop();

K.flag(S,-tx,Y+26.6,PZ+2.1,PI,4.4,2.6,ti?'#C8102E':'#F2C230',ti?'#F2C230':'#C8102E');
S.frame(0,Y,PZ,PI);
});
S.identity();S.jit=0.06;
var seats=[],bal=[];
for(i=0;i<4;i++)for(x= -22;x<=22;x+=0.66)seats.push({x:x,y:Y+0.3+i*0.45,z:PZ-(14.2-i*1.5-0.65),yaw:PI});
[-21,-19.2,-17.4,-15.6,-13.8,13.8,15.6,17.4,19.2,21].forEach(function(bx){bal.push({x:bx,y:Y+11.55,z:PZ-6.3,yaw:PI});});
return{seats:seats,balcony:bal};
}

function buildOldSlope(ctx){
var S=ctx.S,rng=ctx.rng,DEG=K.DEG,TAU=K.TAU,PI=K.PI,polar=K.polar,i;
var lean=ctx.detail.tier==='low'||ctx.detail.tier==='potato';
S.jit=0.06;



var rin=function(t){return 77.9-9.5*Math.max(0,Math.min(1,(slopeY(t)-0.5)/1.9));};
for(i=0;i<120;i++){
var t0=i/120*TAU,t1=(i+1)/120*TAU;
var b00=polar(rin(t0),t0),b01=polar(rin(t1),t1),b10=polar(82.2,t0),b11=polar(82.2,t1),hi=slopeY((t0+t1)/2);
S.quadH([b00.x,0.04,b00.z],[b01.x,0.04,b01.z],[b11.x,slopeY(t1)+0.2,b11.z],[b10.x,slopeY(t0)+0.2,b10.z],hi>1.6?'#5AA048':hi>0.8?'#559A44':'#509440',[0,1,0]);
}
band(S,82.2,118,0,TAU,72,function(a){return slopeY(a)+0.2;},function(a){return slopeY(a)+0.2;},'#9A968C');
band(S,118,150,0,TAU,72,function(a){return slopeY(a)+0.2;},function(){return 0;},'#7A8A6A');
S.ring(150,0,760,0,0,TAU,48,'#5C8E48','up');

var seats=[],upper=[];
var cream='#EFE8D8';
oldStand(ctx,{a0: -162,a1: -123,roof:'sweep',seats:seats,tints:['#FFFFFF','#E8EEF8']});
var gs=oldStand(ctx,{a0: -117,a1: -62,roof:'grand',seats:upper,tints:['#FFFFFF','#F4ECE0','#FFFFFF','#E4ECF8']});
oldStand(ctx,{a0: -55,a1: -10,roof:'sails',seats:seats,wall:cream});
oldStand(ctx,{a0:10,a1:55,roof:'sails',seats:seats,wall:cream});
oldStand(ctx,{a0:62,a1:117,roof:'tents',seats:upper,back:'#A8553A',tints:['#FFFFFF','#FFF0E0']});
oldStand(ctx,{a0:123,a1:162,roof:'flat',seats:seats,upper:true});

var yS=slopeY(0);
K.wallRing(S,82.2,yS+0.2,yS+LO.h0,-10*DEG,10*DEG,6,'#1E2430','in');
K.seatRows(S,LO.r0,LO.r1,function(r){return yS+LO.h0+(LO.h1-LO.h0)*(r-LO.r0)/(LO.r1-LO.r0);},-10*DEG,10*DEG,6,0.85,['#1A2032','#1C2236','#232A40','#262E46']);
K.wallRing(S,LO.r1+0.6,0,yS+LO.h1+1.4,-10*DEG,10*DEG,6,'#1C2028','in');
K.wallRing(S,LO.r1+0.7,0,yS+LO.h1+1.4,-10*DEG,10*DEG,6,'#20232A','out');
standEnds(S,-10*DEG,10*DEG,82.2,LO.r1+0.7,0,yS+LO.h1+1.4,'#22252C');
pressPod(ctx);

var pv=pavilion(ctx,97,slopeY(PI)+0.2);
ctx.balcony=pv.balcony;
ctx.signs.push({x:0,y:slopeY(PI)+0.2+16.5,z:97-5.3,yaw:PI,s:0.9,cell:K.CELL.VENUE});

var bs=polar(103.5,gs.mid),bsYaw=K.yawToCenter(bs.x,bs.z);
S.frame(bs.x,0,bs.z,bsYaw);
S.box(-11,gs.top+3.6,-1.2,11,gs.top+14.2,0.2,'#14161C','b');
S.box(-11.4,gs.top+14.2,-1.4,11.4,gs.top+14.6,0.6,'#2A2E36','');
S.box(-6,gs.top+2.8,-0.9,6,gs.top+3.6,0.1,'#2A2E36','b');
S.identity();
var sc=new THREE.Vector3(0,gs.top+8.9,0.26).applyAxisAngle(new THREE.Vector3(0,1,0),bsYaw);
ctx.bigScreen={w:21.2,h:10.0,x:bs.x+sc.x,y:gs.top+8.9,z:bs.z+sc.z,yaw:bsYaw};

[-32,32,142].forEach(function(d,si){var sp=polar(93.6,d*DEG);ctx.signs.push({x:sp.x,y:slopeY(d*DEG)+18.6,z:sp.z,yaw:K.yawToCenter(sp.x,sp.z),s:0.62,cell:si%2?K.CELL.EXTRA2:K.CELL.EXTRA1});});

vane(S,120*DEG,101.5,slopeY(120*DEG));

[[-58.5,112],[58.5,112],[-120,114],[120,116]].forEach(function(m){K.floodTower(ctx,m[0]*DEG,m[1],46,false,9,5,5,3,0.7);});

var inst=ctx.inst;
inst.houseB=inst.houseB||[];inst.houseC=inst.houseC||[];inst.oak=inst.oak||[];
var bricks=['#A4533F','#B8664B','#8E4636','#C58F6A','#9C7A64'],stuccos=['#EFEAE0','#F1E6CC','#E4DCCC','#F4F0E6'];
[[134,3.5]].forEach(function(rw){
var R=rw[0],a=rng()*0.05;
while(a<TAU){
var brick=rng()<0.55,w=brick?10.8:8.2,aa=a+(w/2)/R;
if(K.angDist(aa,0)>24*DEG){
var rr=R+(rng()-0.5)*3,pp=polar(rr,aa),e={x:pp.x,y:0,z:pp.z,yaw:K.yawToCenter(pp.x,pp.z)+(rng()-0.5)*0.05,s:1.0+rng()*0.15};
if(brick){e.color=bricks[Math.floor(rng()*bricks.length)];inst.houseC.push(e);}else{e.color=stuccos[Math.floor(rng()*stuccos.length)];inst.houseB.push(e);}
}
a+=(w+rw[1]+rng()*2)/R;
}
});
var LV=['#4F8F3A','#5E9E45','#467F34','#6BA44C','#3E7A30'];
for(i=0;i<(lean?28:40);i++){
var ta=rng()*TAU,tr=120+rng()*9,tq=polar(tr,ta);
if(K.angDist(ta,0)<26*DEG)continue;
inst.oak.push({x:tq.x,y:slopeY(ta)*0.4,z:tq.z,yaw:rng()*TAU,s:1.5+rng()*0.6,color:LV[i%LV.length]});
}

S.ring(122,0.02,165,0.02,-24*DEG,24*DEG,10,'#66A852','up');
for(i=0;i<14;i++){var nb=(-30+rng()*60)*DEG,nr=168+rng()*14,nq=polar(nr,nb);inst.oak.push({x:nq.x,y:0,z:nq.z,yaw:rng()*TAU,s:1.8+rng()*0.6,color:LV[i%LV.length]});}
for(i=0;i<30;i++){var fb=polar(180+rng()*110,rng()*TAU);inst.oak.push({x:fb.x,y:0,z:fb.z,yaw:rng()*TAU,s:1.3+rng()*0.7,color:LV[i%LV.length]});}

K.skyline(ctx,380,560,lean?18:28,24,90,['#9AA4B0','#A8B0BA','#8C96A4','#B4BAC2'],ctx.time==='day'?0:0.14,function(a){return K.angDist(a,0)<30*DEG;});

ctx.seatGroups.push({seats:seats,share:0.5});
ctx.seatGroups.push({seats:upper,share:0.34});
ctx.seatGroups.push({seats:pv.seats,share:0.16});
}


function buildSixTowers(ctx){
var S=ctx.S,E=ctx.E,D=ctx.D,G=ctx.G,rng=ctx.rng,DEG=K.DEG,TAU=K.TAU,PI=K.PI,polar=K.polar,i,k,SEG=120;
var sec=8.5*DEG,lit=ctx.time!=='day',lean=ctx.detail.tier==='low'||ctx.detail.tier==='potato';
function inScreen(a){return K.angDist(a,0)<sec||K.angDist(a,PI)<sec;}
var DARK='#141A2C',DARK2='#1A2032';
S.jit=0.04;
S.ring(77.9,-0.02,80.4,-0.02,0,TAU,120,'#4E8A40','up');
S.ring(80.4,-0.02,172,-0.02,0,TAU,72,'#7C8A70','up');
S.ring(172,-0.02,760,-0.02,0,TAU,48,'#5A8A46','up');

var T=[{r0:80.9,y0:2.76,r1:99,y1:12.4},{r0:103,y0:17.2,r1:121,y1:30.6},{r0:125,y0:35.4,r1:151,y1:57.6}];
function tierY(t,r){return t.y0+(t.y1-t.y0)*(r-t.r0)/(t.r1-t.r0);}
ctx.deckShade=[48,57.6,0.7];
S.ring(80.2,0,80.2,2.4,0,TAU,SEG,'#16244A','in');
E.ring(80.17,2.4,80.17,2.75,0,TAU,SEG,lit?'#FFC83A':'#E8B83A','in');
S.ring(80.15,2.76,80.9,2.76,0,TAU,SEG,'#C9CCD6','up');
var TINT=[['#FFFFFF','#FFE8C0','#FFFFFF','#D6E2FF'],['#FFFFFF','#E2ECFF','#FFF4DC','#FFFFFF'],['#E0E8FF','#FFFFFF','#FFF0D8','#FFFFFF']];
[[sec,PI-sec],[PI+sec,TAU-sec]].forEach(function(ar){
var seg=Math.round((ar[1]-ar[0])/TAU*SEG);
K.deckSections(D,T[0].r0,T[0].y0,T[0].r1,T[0].y1,ar[0],ar[1],seg,0.88,18,TINT[0],0.9,5,18);
K.deckSections(D,T[1].r0,T[1].y0,T[1].r1,T[1].y1,ar[0],ar[1],seg,0.92,18,TINT[1],0.84,5,20);
});
K.deckSections(D,T[2].r0,T[2].y0,T[2].r1,T[2].y1,0,TAU,SEG,0.98,18,TINT[2],0.72,6,24);

[[-sec,sec],[PI-sec,PI+sec]].forEach(function(ar){
K.seatRows(S,T[0].r0,T[0].r1,function(r){return tierY(T[0],r);},ar[0],ar[1],4,0.88,['#121633','#151A3A','#1E2550','#222A58']);
K.seatRows(S,T[1].r0,T[1].r1,function(r){return tierY(T[1],r);},ar[0],ar[1],4,0.92,['#121633','#151A3A','#1E2550','#222A58']);
});
var sc=function(col){return sightCol(col,DARK,sec+0.5*DEG);};
S.ring(99,12.4,100.2,12.4,0,TAU,SEG,'#8C8A9A','up',sc('#8C8A9A'));
S.ring(100.2,12.4,100.2,17.2,0,TAU,SEG,'#1E2A4E','in',sc('#1E2A4E'));

for(i=0;i<72;i++){
var ga0=(i+0.06)/72*TAU,ga1=(i+0.94)/72*TAU,gm=(ga0+ga1)/2;
if(inScreen(gm))continue;
(lit?E:S).ring(100.12,13.2,100.12,16.0,ga0,ga1,1,lit?(i%3?'#E8B070':'#FFD49A'):(i%2?'#3A5068':'#46607A'),'in');
}
S.ring(100.15,17.2,103,17.2,0,TAU,SEG,'#C9CCD6','up',sc('#C9CCD6'));
S.ring(121,30.6,122.2,30.6,0,TAU,SEG,'#8C8A9A','up');
K.wallRing(S,122.2,30.6,35.4,0,TAU,SEG,'#1E2A4E','in');
S.ring(122.15,35.4,125,35.4,0,TAU,SEG,'#C9CCD6','up');
K.wallRing(S,151,57.6,60.6,0,TAU,SEG,'#1E2238','in');
K.wallRing(S,153,0,60.6,0,TAU,72,'#5E6474','out');
S.ring(151,60.6,153,60.6,0,TAU,72,'#9EA2AE','up');

[12,26,41].forEach(function(yr){K.wallRing(S,153.1,yr,yr+1.4,0,TAU,72,'#D8DAE0','out');});

for(i=0;i<44;i++){
var aa=(i+0.5)/44*TAU,w=0.5;
T.forEach(function(t,ti){
if(ti<2&&inScreen(aa))return;
S.ring(t.r0+0.05,t.y0+0.08,t.r1,t.y1+0.08,aa-w/t.r0,aa+w/t.r0,1,'#4A4860','up');
});
}

var RS=lean?18:28;
function sweepY(a){var f=(a-22*DEG)/(136*DEG);return 66+5.5*Math.sin(PI*Math.max(0,Math.min(1,f)));}
for(i=0;i<RS;i++){
var s0=(22+136*i/RS)*DEG,s1=(22+136*(i+1)/RS)*DEG,y0=sweepY(s0),y1=sweepY(s1);
var p00=polar(131,s0),p01=polar(131,s1),p10=polar(158,s0),p11=polar(158,s1);
S.quadH([p00.x,y0,p00.z],[p01.x,y1,p01.z],[p11.x,y1-3.6,p11.z],[p10.x,y0-3.6,p10.z],'#F2F2EE',[0,1,0]);
S.quadH([p00.x,y0-1.1,p00.z],[p01.x,y1-1.1,p01.z],[p11.x,y1-4.7,p11.z],[p10.x,y0-4.7,p10.z],'#7C8090',[0,-1,0]);
S.quadH([p00.x,y0-1.1,p00.z],[p01.x,y1-1.1,p01.z],[p01.x,y1,p01.z],[p00.x,y0,p00.z],'#FFFFFF',[-Math.sin((s0+s1)/2),0,Math.cos((s0+s1)/2)]);
}
for(i=0;i<=14;i++){
var ma=(22+136*i/14)*DEG,mp=polar(156,ma),mf=polar(133,ma),my=sweepY(ma);
S.beam([mp.x,57.6,mp.z],[mp.x,my+4.5,mp.z],0.55,'#D8DAE0');
S.beam([mp.x,my+4.5,mp.z],[mf.x,my+0.1,mf.z],0.22,'#C8CCD4');
}
var RN=lean?12:18;
for(i=0;i<RN;i++){
var n0=(-158+136*i/RN)*DEG,n1=(-158+136*(i+1)/RN)*DEG;
S.ring(131,64.4,158,61.2,n0,n1,1,i%2?'#E8E8E4':'#F0F0EC','up');
S.ring(131,63.3,158,60.1,n0,n1,1,'#7C8090','down');
K.wallRing(S,131,63.3,64.4,n0,n1,1,'#FFFFFF','in');
var rb0=polar(131.5,n0),rbm=polar(144.5,n0),rb1=polar(157.5,n0);
S.beam([rb0.x,64.5,rb0.z],[rbm.x,67.6,rbm.z],0.5,'#D0D4DA');S.beam([rbm.x,67.6,rbm.z],[rb1.x,61.3,rb1.z],0.5,'#D0D4DA');
}


[[PI,true],[0,false]].forEach(function(sd){
var bp=polar(150.5,sd[0]),byaw=K.yawToCenter(bp.x,bp.z);
S.frame(bp.x,0,bp.z,byaw);
S.box(-19,60.6,-1.6,19,81.4,0.2,'#101218','b');
S.box(-19.4,81.4,-1.8,19.4,81.9,0.8,'#2A2E36','');
S.box(-3,57.6,-1.2,3,60.6,0.0,'#2A2E36','b');
S.identity();
E.frame(bp.x,0,bp.z,byaw);E.box(-18.6,60.6,0.2,18.6,60.85,0.6,lit?'#FFC83A':'#C8A040','b');E.identity();
if(sd[1]){
var sv=new THREE.Vector3(0,71.0,0.32).applyAxisAngle(new THREE.Vector3(0,1,0),byaw);
ctx.bigScreen={w:37.2,h:19.8,x:bp.x+sv.x,y:71.0,z:bp.z+sv.z,yaw:byaw};
}else{
var bq=polar(149.9,0);
ctx.signs.push({x:bq.x,y:74.6,z:bq.z,yaw:0,s:2.4,cell:K.CELL.VENUE});
ctx.signs.push({x:bq.x-9.5,y:66.0,z:bq.z,yaw:0,s:1.3,cell:K.CELL.EXTRA1});
ctx.signs.push({x:bq.x+9.5,y:66.0,z:bq.z,yaw:0,s:1.3,cell:K.CELL.EXTRA2});
}
});

for(k=0;k<64;k++){
var rbA=(k+0.5)/64*TAU;
if(inScreen(rbA))continue;
var rq=polar(122.1,rbA);
ctx.ribbons.push({x:rq.x,y:33.0,z:rq.z,yaw:K.yawToCenter(rq.x,rq.z),s:1.6,idx:k+5});
}


[40,90,140,-40,-90,-140].forEach(function(d){
K.floodTower(ctx,d*DEG,171,90,false,21,12,lean?6:8,lean?4:5,1.0);
var tp=polar(171,d*DEG),tb=polar(166.5,d*DEG);
S.beam([tp.x,84,tp.z],[tb.x,99.5,tb.z],0.5,'#9AA0A8');
if(lit)for(var s=1;s<=3;s++){var f=s/4;G.add(tp.x*(1-f*0.5),88-f*40,tp.z*(1-f*0.5),7+s*2,'#FFF4DA',0.03);}
});

var inst=ctx.inst;
inst.oak=inst.oak||[];
var LV=['#4E8A3A','#5A9842','#447A32','#62A04A','#3C6E2E'];
for(i=0;i<4;i++)S.ring(185+i*22,0.03,187.5+i*22,0.03,0,TAU,48,'#C8BEA2','up');
for(i=0;i<(lean?50:72);i++){
var pa=rng()*TAU,pr=176+rng()*80,pq=polar(pr,pa);
if(Math.abs(((pr-185)%22+22)%22-1.2)<2.4)continue;
inst.oak.push({x:pq.x,y:0,z:pq.z,yaw:rng()*TAU,s:2.1+rng()*0.8,color:LV[i%LV.length]});
}
K.skyline(ctx,430,640,lean?26:40,40,190,lit?['#22203A','#2A2642','#1E2238','#302A46']:['#8C98A8','#9AA6B4','#7E8A9C','#B0B8C4'],lit?0.16:0,
function(a){return a<205*DEG||a>295*DEG;});

var lower=[],middle=[],top=[],rr;
for(k=0;k<14;k++){rr=T[0].r0+(k+0.5)*0.88;K.addSeatRow(lower,rr,tierY(T[0],rr),0,TAU,0.62,function(a){return inScreen(a)||Math.abs((a*44/TAU)%1-0.5)<0.035;});}
for(k=0;k<10;k++){rr=T[1].r0+(k+0.5)*0.92;K.addSeatRow(middle,rr,tierY(T[1],rr),0,TAU,0.66,function(a){return inScreen(a)||Math.abs((a*44/TAU)%1-0.5)<0.035;});}
for(k=0;k<8;k++){rr=T[2].r0+(k+0.5)*0.98;K.addSeatRow(top,rr,tierY(T[2],rr),0,TAU,0.7,function(a){return Math.abs((a*44/TAU)%1-0.5)<0.03;});}
ctx.seatGroups.push({seats:lower,share:0.5});
ctx.seatGroups.push({seats:middle,share:0.3});
ctx.seatGroups.push({seats:top,share:0.2});
}


var STYLES={
oldslope:{

sky:{top:'#2E4C8E',mid:'#8C88B6',horizon:'#F2BA8C',bottom:'#F2BA8C',midH:0.24,sunColor:'#FFE6B8',glowColor:'#FFC48A',glow:0.85,disc:0.0011},
fog:['#E8BC96',250,900],hemi:['#FFE2C4','#5A5E4C',0.68],sun:['#FFDDB0',1.06],amb:['#FFD8B8',0.05],sunPos:[-50,32,70],
clouds:{count:10,top:'#F4E4E8',bottom:'#E8A88A',warm:'#FFD8A8'},led:true,crowdMax:1300,seat:'#C8BEA8',seatDark:'#A89E88',
grass:{light:'#64AE50',dark:'#4E9640',edge:'#468A38'},mow:'bands',mowWidth:5.2,mowContrast:1.2,rope:'rope',screens:'standard',boards:'full',exitA:166,
nameCell:{text:NAMES.oldslope.name.toUpperCase(),bg:'#1E2A4A',fg:'#F2C230',ac:'#C8102E'},
signCells:[{text:'THE SLOPE: 2.5 METRES',bg:'#F4ECD8',fg:'#1E2A4A',ac:'#C8102E'},{text:'JACKET AND TIE, PLEASE',bg:'#C8102E',fg:'#F2C230'}],
fans:{home:['#1E2A4A','#F4F1EA'],away:['#8EA6C8','#F4F1EA'],homeShare:0.3,awayShare:0.15},
sponsors:['SPIRIT LEVEL SUPPLIES','LONG ROOM CARPETS','TEA AT FOUR CATERING','BLAZER & BOATER'],
shirts:['#F4F1EA','#FFFFFF','#1E2A4A','#A9C4DE','#F2E6C8','#14264A','#E8E2D6','#2F5B45','#C8102E','#F2C230','#8EA6C8','#FFFFFF','#D8CDB4','#6A8CAE']
},
sixtowers:{
sky:{top:'#1A5CC6',mid:'#5A9EE6',horizon:'#CFE4F4',bottom:'#CFE4F4',midH:0.3,sunColor:'#FFF8E0',glowColor:'#FFF0C0',glow:0.6,disc:0.0011},
fog:['#CFE4F4',320,1250],hemi:['#DCEBFF','#6A8048',0.6],sun:['#FFF4DC',1.1],amb:['#FFFFFF',0.05],sunPos:[-40,70,30],
clouds:{count:7,top:'#FFFFFF',bottom:'#C4D4E4',warm:'#FFF6E6'},led:true,zing:true,crowdMax:1650,seat:'#2A3F7A',seatDark:'#1C2C5C',
grass:{light:'#5DB24C',dark:'#4C9C3E',edge:'#3F8A36'},grassTint:'#F4FFF0',mow:'checker',mowWidth:9,mowContrast:1.15,rope:'cushion',
cushion:{cols:['#14264A','#F2C230','#14264A','#F4F2EC'],len:6},screens:'standard',boards:'full',exitA: -152,
nameCell:{text:NAMES.sixtowers.name.toUpperCase(),bg:'#14264A',fg:'#F2C230',ac:'#F4F2EC'},
signCells:[{text:'SEATS: 100,000',bg:'#F2C230',fg:'#14264A',ac:'#F4F2EC'},{text:'BAY 13 THIS WAY',bg:'#14264A',fg:'#F2C230'}],
fans:{home:['#F2C230','#1E3A6E'],away:['#FFFFFF','#C62828'],homeShare:0.4,awayShare:0.2},
sponsors:['SIX TOWERS ELECTRICAL','HUNDRED THOUSAND PIES','SUNSCREEN EVERY OVER','TRAMLINE TAXIS'],
shirts:['#F2C230','#14264A','#FFFFFF','#F4F1EA','#1E88E5','#14264A','#E53935','#FFFFFF','#00ACC1','#2E7D32','#FDD835','#8E24AA','#F4F1EA','#1E3A6E']
}
};

TC.Stadium.defineVenue(META.oldslope,STYLES.oldslope,buildOldSlope);
TC.Stadium.defineVenue(META.sixtowers,STYLES.sixtowers,buildSixTowers);

TC.Stadium.ICONIC={ids:['oldslope','sixtowers'],playsAs:{oldslope:'grand',sixtowers:'saltspray'}};
})(window.TC=window.TC||{});
