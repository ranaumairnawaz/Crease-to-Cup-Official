


























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var ID='roof-terrace';


var L={halfW:14,house:17,far: -36,top:1.2};

var STAIR={x: -12.3,z: -16,w:3.2,d:2.8,h:2.7};
var META={};
META[ID]={id:ID,name:'The Rooftop',short:'Rooftop',country:'IND',time:'day',kind:'school',cams:'roof',capacity:6,
level:'school',garden:true,roof:true,ambience:['pigeons','city','horns'],pitch:{pace:0.4,spin:0.3,bounce:0.75,kind:'flat'},
blurb:'A flat roof, two parapets and the water tank. Over the parapet is out, and you go down and fetch it.',
say:'THE ROOFTOP: a flat roof between two parapets.'};
META[ID].room={halfW:L.halfW,back:L.house};
function venues(){return TC.Stadium&&Array.isArray(TC.Stadium.VENUES)?TC.Stadium.VENUES:null;}
function off(){
var V=venues();
if(!V)return;
for(var i=V.length-1;i>=0;i--)if(V[i]&&V[i].id===ID)V.splice(i,1);
}
function on(id){
var V=venues();
if(!V||id!==ID)return false;
for(var i=0;i<V.length;i++)if(V[i]&&V[i].id===ID)return true;
V.push(META[ID]);
return true;
}

function farPosts(){
var out=[];
for(var x= -L.halfW+0.5;x<=L.halfW-0.4;x+=1)out.push([Math.round(x*100)/100,L.far,0.56,L.top]);
return out;
}

function boxPosts(out,x,z,w,d,h){
var lw=Math.max(w,d),sw=Math.min(w,d),alongX=w>=d,r=sw/2,k=Math.max(1,Math.round(lw/sw));
for(var i=0;i<k;i++){
var o= -lw/2+r+(k>1?i*(lw-2*r)/(k-1):lw/2-r);
out.push([alongX?x+o:x,alongX?z:z+o,r,h]);
}
}


function lane(targets){
var posts=farPosts();
boxPosts(posts,STAIR.x,STAIR.z,STAIR.w,STAIR.d,STAIR.h);
(targets||[]).forEach(function(t){
if(!t|| !t.solid||t.kind==='stair')return;
if(t.r){posts.push([t.x,t.z,t.r,t.h]);return;}
boxPosts(posts,t.x,t.z,t.w,t.d,t.h);
});
return{halfW:L.halfW,back:L.house,far:L.far,top:L.top,e:0.35,along:0.75,camTop:9,trees:posts};
}
var BOARD_SIZE=[0.084,0.063];
TC.TerraceGround={ID:ID,META:META,L:L,STAIR:STAIR,lane:lane,farPosts:farPosts,on:on,off:off,
isRoof:function(id){return id===ID;},BOARD:BOARD_SIZE};

if(!TC.Stadium|| !TC.Stadium.defineVenue||typeof document==='undefined')return;
var K=TC.Stadium.kit||null;
if(!K)return;
var PI=K.PI,TAU=K.TAU,polar=K.polar;
var HW=L.halfW,HOUSE=L.house,FAR=L.far,TOP=L.top;
var P=(TC.Config&&TC.Config.PITCH)||{STRIKER_STUMPS_Z:10.06,BOWLER_STUMPS_Z: -10.06,STRIKER_CREASE_Z:8.84,BOWLER_CREASE_Z: -8.84};


function blob(g,x,z,r,c,a){
var gr=g.createRadialGradient(x,z,0,x,z,r);
gr.addColorStop(0,'rgba('+c+','+a+')');gr.addColorStop(1,'rgba('+c+',0)');
g.fillStyle=gr;g.fillRect(x-r,z-r,2*r,2*r);
}
function paintRoof(g,R,rng){
var i,x,z;

g.fillStyle='#B9AA94';g.fillRect(-R,-R,2*R,2*R);
for(i=0;i<260;i++){
var bx=(rng()-0.5)*2*R,bz=(rng()-0.5)*2*R,bw=8+rng()*14,bd=8+rng()*14;
g.fillStyle=['#C4B49C','#AE9E88','#C9A694','#B4A48E','#BFB8A8','#A89A86'][i%6];g.fillRect(bx,bz,bw,bd);
}

g.fillStyle='#5A5650';g.fillRect(HW+0.3,-R,7.2,2*R);
g.fillStyle='#6A645C';g.fillRect(-R,FAR-9.5,2*R,4.2);

g.fillStyle='#CDBFA6';g.fillRect(-HW,FAR,2*HW,HOUSE-FAR);
for(x= -HW;x<HW;x+=2.4)for(z=FAR;z<HOUSE;z+=2.4){
var k=rng();
g.fillStyle=k<0.33?'rgba(188,172,148,0.7)':k<0.66?'rgba(214,202,182,0.6)':'rgba(200,186,162,0.5)';
g.fillRect(x,z,Math.min(2.4,HW-x),Math.min(2.4,HOUSE-z));
}
for(i=0;i<240;i++)blob(g,(rng()-0.5)*2*HW,FAR+rng()*(HOUSE-FAR),0.8+rng()*2.6,['160,146,124','222,212,196','176,162,140'][i%3],0.18+rng()*0.14);
g.strokeStyle='rgba(126,112,94,0.7)';g.lineWidth=0.06;
for(x= -HW;x<=HW;x+=2.4){g.beginPath();g.moveTo(x,FAR);g.lineTo(x,HOUSE);g.stroke();}
for(z=FAR;z<=HOUSE;z+=2.4){g.beginPath();g.moveTo(-HW,z);g.lineTo(HW,z);g.stroke();}

[-1,1].forEach(function(s){var gr=g.createLinearGradient(s*HW,0,s*(HW-1.2),0);gr.addColorStop(0,'rgba(110,98,84,0.42)');gr.addColorStop(1,'rgba(110,98,84,0)');g.fillStyle=gr;g.fillRect(s>0?HW-1.2: -HW,FAR,1.2,HOUSE-FAR);});
var gf=g.createLinearGradient(0,FAR,0,FAR+1.4);gf.addColorStop(0,'rgba(110,98,84,0.42)');gf.addColorStop(1,'rgba(110,98,84,0)');g.fillStyle=gf;g.fillRect(-HW,FAR,2*HW,1.4);
for(i=0;i<14;i++)blob(g,(rng()-0.5)*2*(HW-2),FAR+2+rng()*(HOUSE-FAR-4),1.2+rng()*1.6,'120,128,124',0.12);

g.strokeStyle='rgba(250,250,244,0.92)';g.lineWidth=0.07;
[P.STRIKER_CREASE_Z,P.BOWLER_CREASE_Z].forEach(function(cz,k){
var s=k? -1:1;
g.beginPath();g.moveTo(-1.9,cz);g.lineTo(1.9,cz);g.stroke();
[-1.32,1.32].forEach(function(rx){g.beginPath();g.moveTo(rx,cz+s*1.2);g.lineTo(rx,cz-s*0.7);g.stroke();});
});
g.strokeStyle='rgba(250,250,244,0.55)';g.lineWidth=0.05;
g.strokeRect(-1.5,-10.6,3,21.2);
blob(g,0,P.STRIKER_STUMPS_Z,0.9,'150,140,124',0.4);blob(g,0,P.BOWLER_STUMPS_Z,0.9,'150,140,124',0.4);

var gs=g.createLinearGradient(0,HOUSE,0,HOUSE-3);
gs.addColorStop(0,'rgba(60,50,40,0.25)');gs.addColorStop(1,'rgba(60,50,40,0)');
g.fillStyle=gs;g.fillRect(-HW,HOUSE-3,2*HW,3);
}


var GEO={};
function geoOf(kind){
var THREE=root.THREE;
if(!GEO[kind])GEO[kind]=kind==='ico'?new THREE.IcosahedronGeometry(1,0):new THREE.OctahedronGeometry(1,0);
return GEO[kind];
}
function hexRGB(h){var n=parseInt(String(h).slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255];}
function shade(h,k){
var c=hexRGB(h),s='#';
for(var i=0;i<3;i++){var v=Math.max(0,Math.min(255,Math.round(c[i]*k)));s+=(v<16?'0':'')+v.toString(16);}
return s;
}
function lump(S,kind,x,y,z,rx,ry,rz,col,yaw){
var THREE=root.THREE,top=shade(col,1.12),mid=col,low=shade(col,0.78);
var m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,yaw||0,0)),new THREE.Vector3(rx,ry,rz));
S.geo(geoOf(kind),function(nx,ny){return ny>0.3?top:ny> -0.3?mid:low;},m);
}
var LEAF=['#4E9A34','#5AAA3A','#468E2E','#3E8A30'];
var BLOOM=['#F2406A','#FFD02E','#FF8C2E','#FFFFF4','#E83A3A','#FA78AA'];
var CLOTH=['#E8473C','#F6C445','#3D8BD9','#F4F2EC','#3FAE7A','#E2789E','#8E5AC8','#F28C28','#2E4E8A','#D8D2C4'];

function pot(S,x,z,r,rng,kind){
S.cyl(x,0,z,r*0.72,r,r*1.3,8,kind?'#B85A34':'#C4673E',false,false);
S.cyl(x,r*1.3-0.06,z,r*1.06,r*1.06,0.08,8,'#D27A4E',true,false);
lump(S,'ico',x,r*1.65,z,r*0.95,r*0.75,r*0.95,LEAF[Math.floor(rng()*LEAF.length)],rng()*6);
if(rng()<0.6){var fc=BLOOM[Math.floor(rng()*BLOOM.length)];for(var i=0;i<3;i++){var a=i*2.1+rng();lump(S,'oct',x+Math.sin(a)*r*0.5,r*2.1,z+Math.cos(a)*r*0.5,0.1,0.08,0.1,fc,a);}}
}

function parapet(S,x0,z0,x1,z1,h,out,col,band){
var alongZ=Math.abs(z1-z0)>Math.abs(x1-x0),t=0.23;
if(alongZ){
var xa=Math.min(x0,x0+out*t),xb=Math.max(x0,x0+out*t),za=Math.min(z0,z1),zb=Math.max(z0,z1);
S.box(xa,0,za,xb,h-0.07,zb,col,'b');
S.box(xa-0.05,h-0.07,za,xb+0.05,h,zb,'#ECE6DA','b');
S.panel(x0,0.13,(za+zb)/2,zb-za,0.26,out>0? -PI/2:PI/2,band,0.004);
for(var z=za+3;z<zb-1;z+=4.2)S.panel(x0,h*0.55,z,0.9,h*0.6,out>0? -PI/2:PI/2,shade(col,0.93),0.005);
}else{
var xa2=Math.min(x0,x1),xb2=Math.max(x0,x1),za2=Math.min(z0,z0+out*t),zb2=Math.max(z0,z0+out*t);
S.box(xa2,0,za2,xb2,h-0.07,zb2,col,'b');
S.box(xa2,h-0.07,za2-0.05,xb2,h,zb2+0.05,'#ECE6DA','b');
S.panel((xa2+xb2)/2,0.13,z0,xb2-xa2,0.26,out>0?PI:0,band,0.004);
}
}

function tankAt(S,x,y0,z,r,h,col,stand){
var c=col||'#26282A';
if(stand)[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){S.box(x+q[0]*r*0.62-0.12,y0,z+q[1]*r*0.62-0.12,x+q[0]*r*0.62+0.12,y0+stand,z+q[1]*r*0.62+0.12,'#A85A3E','b');});
var b=y0+(stand||0);
S.cyl(x,b,z,r*0.96,r,h*0.94,12,c,false,false);
[0.3,0.6].forEach(function(f){S.cyl(x,b+h*f,z,r+0.02,r+0.02,0.06,12,shade(c,1.3),false,false);});
S.cyl(x,b+h*0.94,z,r,r*0.5,h*0.08,12,c,true,false);
S.cyl(x,b+h,z,r*0.3,r*0.3,0.06,10,shade(c,1.4),true,false);
}

function clothesLine(S,x0,z0,x1,z1,h,rng){
S.cyl(x0,0,z0,0.035,0.035,h+0.1,6,'#7A7E82',false,false);
S.cyl(x1,0,z1,0.035,0.035,h+0.1,6,'#7A7E82',false,false);
S.beam([x0,h,z0],[x1,h,z1],0.018,'#D8D4CC');
var dx=x1-x0,dz=z1-z0,len=Math.sqrt(dx*dx+dz*dz),yaw=Math.atan2(dx,dz)+PI/2,at=0.25;
while(at<len-0.4){
var w=0.36+rng()*0.5,hh=0.42+rng()*0.5,f=(at+w/2)/len,col=CLOTH[Math.floor(rng()*CLOTH.length)];
if(rng()<0.18){w=0.3;hh=1.05;}
var cx=x0+dx*f,cz=z0+dz*f;
S.panel(cx,h-hh/2,cz,w,hh,yaw,col,0);
S.panel(cx,h-hh/2,cz,w,hh,yaw+PI,shade(col,0.86),0);
at+=w+0.08+rng()*0.2;
}
}

function stairwell(S){
var s=STAIR,x0=s.x-s.w/2,x1=s.x+s.w/2,z0=s.z-s.d/2,z1=s.z+s.d/2;
S.box(x0,0,z0,x1,s.h-0.12,z1,'#E4D2A0','b');
S.box(x0-0.06,s.h-0.12,z0-0.06,x1+0.06,s.h,z1+0.06,'#ECE6DA','b');
S.panel(x1,1.05,s.z+0.3,0.95,2.05,PI/2,'#2E7A5A',0.02);
S.panel(x1,1.05,s.z+0.3,0.86,1.96,PI/2,'#3A8A68',0.03);
S.box(x1,0.98,s.z-0.08,x1+0.06,1.06,s.z-0.02,'#C8C4B8','b');
S.box(x1,2.2,s.z-0.35,x1+0.45,2.28,s.z+0.95,'#D8C690','b');
S.cyl(x1+0.08,2.42,s.z+1.05,0.06,0.06,0.12,6,'#F4F0D8',true,true);
S.window(s.x-0.2,1.75,z1,0.6,0.5,0,'#E8E4D8','#3A4A52');
S.panel(x0+0.3,s.h*0.4,z1,0.5,0.8,0,shade('#E4D2A0',0.9),0.004);

S.box(x1-0.08,0,z0+0.05,x1+0.02,s.h-0.15,z0+0.15,'#E8E6E0','bt');
S.box(x1+0.02,0.5,z0+0.06,x1+0.14,0.56,z0+0.14,'#B8BCC0','b');
}

function block(S,x0,z0,x1,z1,h,col,face,rng,o){
o=o||{};
S.box(x0,0,z0,x1,h,z1,col,'b',shade(col,0.9));
var fl=Math.max(1,Math.floor(h/3)),cx=(x0+x1)/2,cz=(z0+z1)/2,wx=x1-x0,wz=z1-z0;
face.forEach(function(f){
var along=f==='n'||f==='s'?wx:wz,n=Math.max(1,Math.floor(along/3.2));
for(var k=0;k<fl;k++){
var y=k*3+1.6+(o.base||0);
if(y>h-0.6)continue;
for(var j=0;j<n;j++){
var t=(j+0.5)/n-0.5,glass=rng()<0.2?'#C8B890':'#3A4652';
if(f==='s')S.window(cx+t*wx,y,z1,1.1,1.2,0,'#E8E2D4',glass);
else if(f==='n')S.window(cx+t*wx,y,z0,1.1,1.2,PI,'#E8E2D4',glass);
else if(f==='e')S.window(x1,y,cz+t*wz,1.1,1.2,PI/2,'#E8E2D4',glass);
else S.window(x0,y,cz+t*wz,1.1,1.2,-PI/2,'#E8E2D4',glass);
if(rng()<0.12){
if(f==='s')S.box(cx+t*wx-0.4,y-1.05,z1,cx+t*wx+0.4,y-0.55,z1+0.32,'#E8E8E4','');
else if(f==='e')S.box(x1,y-1.05,cz+t*wz-0.4,x1+0.32,y-0.55,cz+t*wz+0.4,'#E8E8E4','');
else if(f==='w')S.box(x0-0.32,y-1.05,cz+t*wz-0.4,x0,y-0.55,cz+t*wz+0.4,'#E8E8E4','');
}
}
}
});

var ph=0.9;
S.box(x0,h,z0,x1,h+ph,z0+0.2,shade(col,1.05),'b');S.box(x0,h,z1-0.2,x1,h+ph,z1,shade(col,1.05),'b');
S.box(x0,h,z0,x0+0.2,h+ph,z1,shade(col,1.05),'b');S.box(x1-0.2,h,z0,x1,h+ph,z1,shade(col,1.05),'b');
if(o.tanks!==0)for(var q=0;q<(o.tanks||1);q++)tankAt(S,x0+wx*(0.25+0.5*rng()),h,z0+wz*(0.25+0.5*rng()),0.65,1.1,rng()<0.7?'#26282A':'#E8E4DA',0.4);
if(o.mumty)S.box(x0+0.4,h,z0+0.4,x0+3.2,h+2.6,z0+3.0,shade(col,0.96),'b');
}

function kite(S,x,y,z,s,col,col2,tilt){
var a=[x,y+s,z],b=[x+s*0.8*Math.cos(tilt),y+s*0.8*Math.sin(tilt),z],c=[x,y-s*1.1,z],d=[x-s*0.8*Math.cos(tilt),y-s*0.8*Math.sin(tilt),z];
S.triH(a,b,d,col,[0,0,1]);S.triH(b,c,d,col2,[0,0,1]);
S.triH(a,d,b,col,[0,0,-1]);S.triH(b,d,c,col2,[0,0,-1]);
S.beam(c,[x+s*0.3,y-s*2.6,z],0.05,col2);
}

function mast(S,x,z,y0,h){
[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){S.beam([x+q[0]*1.3,y0,z+q[1]*1.3],[x+q[0]*0.3,y0+h,z+q[1]*0.3],0.14,'#A8ACB0');});
for(var y=y0+3;y<y0+h-1;y+=3.5){var k=1.3-(y-y0)/h;S.box(x-k*1.3,y,z-k*1.3,x+k*1.3,y+0.1,z+k*1.3,'#A8ACB0','tb');}
[0,1,2].forEach(function(i){var a=i*TAU/3;S.box(x+Math.sin(a)*0.5-0.15,y0+h-2.2,z+Math.cos(a)*0.5-0.15,x+Math.sin(a)*0.5+0.15,y0+h-0.6,z+Math.cos(a)*0.5+0.15,'#E8E8E4','b');});
}

function wires(S,z0,z1){
var xa=HW+0.8,xb=HW+6.8;
[z0,z1].forEach(function(z){S.cyl(xa,0,z,0.1,0.08,7.5,6,'#6A6E70',false,false);});
for(var i=0;i<4;i++){
var y=6.6+i*0.25;
S.beam([xa,y,z0],[xa+(i-1.5)*0.08,y-0.8,(z0+z1)/2],0.025,'#2A2A2A');
S.beam([xa+(i-1.5)*0.08,y-0.8,(z0+z1)/2],[xa,y,z1],0.025,'#2A2A2A');
S.beam([xa,y,z0+i*2],[xb,y+2,z0+4+i*3],0.025,'#2A2A2A');
}
}
var TREE=['#4A8A30','#558F34','#3E7E2A','#5E9A3A'];


function around(ctx){
var S=ctx.S,rng=ctx.rng,oak=ctx.propKind('oak','trees-oak',null),i,j;

block(S,-HW-4,HOUSE+1.6,HW+2,HOUSE+14,11.5,'#E8C8A0',['n'],rng,{tanks:3,mumty:true});

S.box(-HW-0.75,0,FAR-0.2,-HW-0.52,0.95,HOUSE,'#D8A8A0','b');
S.box(-HW-16,0,-6,-HW-15.8,0.95,HOUSE,'#D8A8A0','b');
S.box(-HW-16,0,-6.2,-HW-0.52,0.95,-6,'#D8A8A0','b');
S.box(-HW-12.2,0,4,-HW-9.2,2.6,7,'#D8A8A0','b');
S.panel(-HW-9.2,1.05,5.6,0.9,2.0,PI/2,'#3A62A8',0.02);
tankAt(S,-HW-4.5,0,9.5,0.7,1.1,'#26282A',0.45);tankAt(S,-HW-6.4,0,9.5,0.6,1.0,'#E8E4DA',0.45);
clothesLine(S,-HW-13,-2,-HW-4,-2.5,1.7,rng);
S.box(-HW-7.6,0,-4.4,-HW-5.7,0.42,-3.5,'#8A6A44','b');

block(S,-HW-16,FAR+6,-HW-1.5,-8,4.2,'#F0DCA8',['e'],rng,{tanks:2});
block(S,-HW-30,-20,-HW-17,6,9,'#C8D8C8',['e'],rng,{tanks:2,mumty:true});
S.cyl(-HW-4,4.2,-14,0.04,0.04,1.3,6,'#8A8E92',false,false);
S.cyl(-HW-4,5.4,-14,0.5,0.08,0.18,12,'#E4E4E0',true,true);

wires(S,-24,-2);
var xs=HW+7.6;
[[FAR-8,-24,7.5,'#E8B0A8'],[-24,-12,13,'#F2E2B0'],[-12,-2,5,'#B8D0E4'],[-2,9,10,'#E8D4C4'],[9,HOUSE+12,16,'#D8C0E0']].forEach(function(b){
block(S,xs,b[0],xs+12,b[1],b[2],b[3],['w'],rng,{tanks:2});
});

for(i=0;i<6;i++){
var hx= -30+i*10.5,hh=[3.2,6.5,2.2,9.5,4.5,7.2][i];
block(S,hx-4.8,FAR-24,hx+4.8,FAR-10.5,hh,['#E8C8A0','#F4E4C0','#D4B8B0','#C8D4D8','#E8D8A8','#DCC4D8'][i],['s'],rng,{tanks:1+(i%2),mumty:i%2===0});
}
for(i=0;i<7;i++){
var gx= -40+i*13.5,gh=8+(i*7)%11;
block(S,gx-6,FAR-48,gx+6,FAR-30,gh,['#E0D0B4','#CDBCA8','#E8DCC8','#C4C8C4','#D8C4A8','#EAE0CC','#C8B8A4'][i],['s'],rng,{tanks:2});
}
mast(S,18,FAR-40,17,22);

for(j=0;j<9;j++)oak.push({x: -36+j*9+rng()*3,y:0,z:FAR-27-rng()*3,yaw:rng()*TAU,s:0.9+rng()*0.3,color:TREE[j%TREE.length]});
oak.push({x: -HW-9,y:0,z: -24,yaw:1,s:1.05,color:TREE[1]});
oak.push({x:HW+4,y:0,z:13,yaw:2,s:0.95,color:TREE[2]});

for(i=0;i<16;i++){
var a=(-70+i*9.5)*PI/180,p=polar(260+(i%3)*60,a),w=16+(i%4)*6,h=34+((i*37)%48);
S.box(p.x-w/2,0,p.z-w/2,p.x+w/2,h,p.z+w/2,['#C4C2BC','#B8B8B4','#CCC6BC','#B4B6B6'][i%4],'b');
}

kite(S,-22,30,-95,1.1,'#E8473C','#F6C445',0.2);
kite(S,14,38,-120,1.2,'#3D8BD9','#F4F2EC',-0.25);
kite(S,42,26,-70,1.0,'#3FAE7A','#E2789E',0.1);
}
function groundRing(S,r0,r1,c0,c1,seg){
for(var i=0;i<seg;i++){
var t0=TAU*i/seg,t1=TAU*(i+1)/seg,p0=polar(r0,t0),p1=polar(r0,t1),q0=polar(r1,t0),q1=polar(r1,t1);
S.quadH([p0.x,-0.02,p0.z],[p1.x,-0.02,p1.z],[q1.x,-0.02,q1.z],[q0.x,-0.02,q0.z],[c0,c0,c1,c1],[0,1,0]);
}
}
function buildRoof(ctx){
var S=ctx.S,rng=ctx.rng,i,z;
ctx.group.children.forEach(function(o){if(o&&(o.name==='pitch'||o.name==='creases'||o.name==='ring-dots'))o.visible=false;});
groundRing(S,77.5,320,'#B9AA94','#C4B8A6',48);

var PCOL='#EAD7A0',BAND='#B8A47A';
parapet(S,-HW,HOUSE,-HW,FAR,TOP,-1,PCOL,BAND);
parapet(S,HW,HOUSE,HW,FAR,TOP,1,PCOL,BAND);
parapet(S,-HW-0.23,FAR,HW+0.23,FAR,TOP,-1,PCOL,BAND);
parapet(S,-HW-0.23,HOUSE,HW+0.23,HOUSE,TOP,1,PCOL,BAND);

S.box(-3.2,0.12,FAR+0.01,3.2,TOP-0.1,FAR+0.05,'#F6F4EE','b');

[-9,0.5,9].forEach(function(x){S.box(x-0.08,0.02,FAR-0.5,x+0.08,0.12,FAR,'#E8E6E0','');});
[-1,1].forEach(function(s){for(z=FAR+6;z<HOUSE-4;z+=14)S.box(s*HW+s*0.23,0.05,z-0.08,s*HW+s*0.55,0.15,z+0.08,'#E8E6E0','');});
S.beam([HW-0.02,TOP+0.04,FAR+1],[HW-0.02,TOP+0.04,HOUSE-1],0.03,'#2A2A2A');
stairwell(S);

[-1,1].forEach(function(s){
for(z=FAR+2.6;z<HOUSE-1;z+=2.6+rng()*1.4){
if(z> -2&&z<6)continue;
if(s<0&&z>STAIR.z-STAIR.d/2-1&&z<STAIR.z+STAIR.d/2+1)continue;
pot(S,s*(HW-0.42),z,0.22+rng()*0.08,rng,s>0);
}
});
for(i=0;i<7;i++){var px= -HW+2.4+i*4.1;if(Math.abs(px)>3.8)pot(S,px,FAR+0.42,0.24+rng()*0.06,rng);}

clothesLine(S,4.2,HOUSE-1.6,12.4,HOUSE-1.3,1.75,rng);
S.box(-11.8,0,HOUSE-1.1,-10.6,0.5,HOUSE-0.4,'#A85A3E','b');
S.box(-8.6,0,HOUSE-1.0,-7.6,1.1,HOUSE-0.3,'#C8C0A8','b');
S.panel(-8.1,0.6,HOUSE-1.0,0.8,0.7,PI,'#8A8478',0.01);
S.box(-3.0,0,HOUSE-0.3,-2.9,1.0,HOUSE-0.2,'#E8E6E0','b');
around(ctx);
}


var TG={group:null,mats:[],geos:[],texs:[],boards:{},rings:null,list:null,got:{}};

function shapeOf(B,t,rng){
var id=t.kind,i,k;
if(id==='chillies'){
B.box(-t.w/2,0,-t.d/2,t.w/2,0.02,t.d/2,'#EEE6D2','b');
for(i=0;i<4;i++){var hx=(i%2?0.55: -0.55)*t.w/2,hz=(i<2? -0.4:0.4)*t.d/2;B.cyl(hx,0.02,hz,0.55,0.15,0.1,10,i%2?'#C8241E':'#B81E1A',true,false);}
for(i=0;i<46;i++){var cx=(rng()-0.5)*(t.w-0.2),cz=(rng()-0.5)*(t.d-0.2);B.box(cx-0.06,0.02,cz-0.015,cx+0.06,0.05,cz+0.015,rng()<0.15?'#3E8A2E':'#D0281E','b');}
}else if(id==='mattress'){
[-1,1].forEach(function(s){B.box(s>0?0.04: -t.w/2,0,-t.d/2,s>0?t.w/2: -0.04,t.h,t.d/2,s>0?'#E8A8B8':'#A8C8E8','b',s>0?'#F0B8C6':'#B8D4EE');});
for(i=0;i<6;i++)B.box(-t.w/2+0.2+i*(t.w-0.4)/5-0.02,t.h,-t.d/2,-t.w/2+0.2+i*(t.w-0.4)/5+0.02,t.h+0.005,t.d/2,'#F4F2EC','b');
}else if(id==='line'){
var lw=Math.max(t.w,t.d),alongX=t.w>=t.d,r2=rngOf(7);
var a0=alongX?[-lw/2,0]:[0,-lw/2],a1=alongX?[lw/2,0]:[0,lw/2];
clothesLine(B,a0[0],a0[1],a1[0],a1[1],t.h+0.1,r2);
}else if(id==='charpai'){
[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){B.cyl(q[0]*(t.w/2-0.06),0,q[1]*(t.d/2-0.06),0.05,0.045,t.h,6,'#6A4A2A',false,false);});
B.box(-t.w/2,t.h-0.1,-t.d/2,t.w/2,t.h-0.02,-t.d/2+0.07,'#7A5632','b');B.box(-t.w/2,t.h-0.1,t.d/2-0.07,t.w/2,t.h-0.02,t.d/2,'#7A5632','b');
B.box(-t.w/2,t.h-0.1,-t.d/2,-t.w/2+0.07,t.h-0.02,t.d/2,'#7A5632','b');B.box(t.w/2-0.07,t.h-0.1,-t.d/2,t.w/2,t.h-0.02,t.d/2,'#7A5632','b');
B.box(-t.w/2+0.07,t.h-0.06,-t.d/2+0.07,t.w/2-0.07,t.h-0.04,t.d/2-0.07,'#D8C49A','b');
for(i=0;i<9;i++){var lx= -t.w/2+0.18+i*(t.w-0.36)/8;B.box(lx-0.012,t.h-0.04,-t.d/2+0.08,lx+0.012,t.h-0.035,t.d/2-0.08,'#B89C6E','b');}
for(i=0;i<5;i++){var lz= -t.d/2+0.16+i*(t.d-0.32)/4;B.box(-t.w/2+0.08,t.h-0.04,lz-0.012,t.w/2-0.08,t.h-0.035,lz+0.012,'#B89C6E','b');}
}else if(id==='tank'){
tankAt(B,0,0,0,t.r,t.h-0.45,'#26282A',0.45);
}else if(id==='coop'){
[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){B.box(q[0]*(t.w/2-0.05)-0.04,0,q[1]*(t.d/2-0.05)-0.04,q[0]*(t.w/2-0.05)+0.04,0.5,q[1]*(t.d/2-0.05)+0.04,'#6A5A48','b');});
B.box(-t.w/2,0.5,-t.d/2,t.w/2,t.h-0.08,t.d/2,'#8A7254','b');
B.box(-t.w/2-0.08,t.h-0.08,-t.d/2-0.08,t.w/2+0.08,t.h,t.d/2+0.08,'#4A4E52','b');
for(k=0;k<2;k++)for(i=0;i<3;i++)B.panel(-t.w/2+(i+0.5)*t.w/3,0.72+k*0.38,t.d/2,t.w/3-0.08,0.3,0,'#3A3A36',0.01);
for(i=0;i<3;i++){var gx= -0.4+i*0.4;B.cyl(gx,t.h,0.1,0.07,0.06,0.1,6,i===1?'#8A8E96':'#B8BCC4',true,false);B.cyl(gx,t.h+0.1,0.16,0.04,0.035,0.06,6,'#7A7E86',true,false);}
}else if(id==='stair'){

}else if(id==='chairs'){
for(i=0;i<4;i++){
var y=i*0.12;
B.box(-t.w/2,y+0.38,-t.d/2,t.w/2,y+0.44,t.d/2,'#F2F2EE','');
B.box(-t.w/2,y+0.44,-t.d/2,t.w/2,y+0.5,-t.d/2+0.06,'#F2F2EE','');
}
[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){B.box(q[0]*(t.w/2-0.04)-0.025,0,q[1]*(t.d/2-0.04)-0.025,q[0]*(t.w/2-0.04)+0.025,0.4,q[1]*(t.d/2-0.04)+0.025,'#E8E8E4','b');});
B.box(-t.w/2,0.5,-t.d/2,t.w/2,t.h,-t.d/2+0.07,'#F4F4F0','b');
}else if(id==='dish'){
B.cyl(0,0,0,0.2,0.2,0.08,8,'#6A6E72',true,false);
B.cyl(0,0.08,0,0.035,0.035,t.h-0.3,6,'#8A8E92',false,false);
B.cyl(0,t.h-0.24,0,0.08,t.r,0.22,14,'#E8E8E4',false,true);
B.cyl(0,t.h-0.04,0,t.r-0.03,t.r-0.03,0.02,14,'#D8D8D4',true,false);
B.beam([0,t.h-0.1,-t.r+0.05],[0,t.h+0.25,0],0.025,'#8A8E92');
B.box(-0.06,t.h+0.2,-0.06,0.06,t.h+0.32,0.06,'#3A3E42','b');
}else if(id==='bucket'){
B.cyl(0,0,0,t.r-0.04,t.r,t.h,12,'#2E78C8',false,true);
B.cyl(0,t.h-0.04,0,t.r+0.01,t.r+0.01,0.04,12,'#3A88D8',false,false);
B.cyl(0,0.04,0,t.r-0.06,t.r-0.06,t.h-0.1,12,'#8FC4DC',true,false);
B.beam([-t.r,t.h-0.04,0],[0,t.h+0.12,0],0.015,'#B8BCC0');B.beam([0,t.h+0.12,0],[t.r,t.h-0.04,0],0.015,'#B8BCC0');
B.cyl(t.r+0.16,0,0.08,0.06,0.065,0.14,8,'#E8473C',true,false);
}else if(id==='kite'){
var s=t.w/2;
B.quadH([0,0.02,-s],[s*0.8,0.02,0],[0,0.02,s*1.1],[-s*0.8,0.02,0],'#E8473C',[0,1,0]);
B.quadH([0,0.025,-s*0.5],[s*0.4,0.025,0],[0,0.025,s*0.55],[-s*0.4,0.025,0],'#F6C445',[0,1,0]);
B.box(-0.01,0.02,-s,0.01,0.03,s*1.1,'#6A4A2A','b');
B.cyl(s*0.9,0,-s*0.4,0.09,0.09,0.14,8,'#C8A060',true,false);
B.beam([s*0.9,0.12,-s*0.4],[0,0.03,s*1.1],0.008,'#F4F2EC');
}
}

function rngOf(seed){var s=(seed>>>0)||1;return function(){s=(s*1103515245+12345)>>>0;return((s>>>8)&0xffff)/65536;};}

var TIER=['#38B6FF','#FF9A1F','#FF4FA3'];
function tierCol(t){return TIER[Math.max(0,Math.min(2,t.tier|0))];}
function boardCanvas(t,done){
var cv=document.createElement('canvas');cv.width=160;cv.height=120;
var g=cv.getContext('2d');
g.fillStyle=done?'rgba(46,70,40,0.9)':'#FFFFFF';g.fillRect(3,3,154,114);
if(!done){g.fillStyle=tierCol(t);g.fillRect(13,13,134,94);}
g.lineWidth=6;g.strokeStyle=done?'#9FD86A':'#14213D';g.strokeRect(3,3,154,114);
g.textAlign='center';g.textBaseline='middle';
g.font='900 84px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
if(done){g.lineWidth=15;g.lineCap='round';g.lineJoin='round';g.strokeStyle='#C8F08A';g.beginPath();g.moveTo(46,62);g.lineTo(70,86);g.lineTo(116,34);g.stroke();}
else{g.lineWidth=8;g.lineJoin='round';g.strokeStyle='#FFFFFF';g.strokeText(String(t.pts),80,66);g.fillStyle='#14213D';g.fillText(String(t.pts),80,66);}
return cv;
}
function boardY(t){return(t.solid?t.h:Math.max(t.h,0.4))+1.1;}
function boardSprite(t,done){
var THREE=root.THREE,tex=new THREE.CanvasTexture(boardCanvas(t,done));
tex.encoding=THREE.sRGBEncoding;
var mat=new THREE.SpriteMaterial({map:tex,depthTest:true,transparent:true,sizeAttenuation:false});
var sp=new THREE.Sprite(mat);
sp.scale.set(BOARD_SIZE[0],BOARD_SIZE[1],1);
sp.position.set(t.x,boardY(t),t.z);
sp.renderOrder=5;
sp.name='roof-board-'+t.id;
TG.texs.push(tex);TG.mats.push(mat);
return sp;
}
function outline(t,d,n){
var out=[],hx=t.r?0:t.w/2,hz=t.r?0:t.d/2,r=(t.r||0)+d;
var C=[[hx,-hz],[hx,hz],[-hx,hz],[-hx,-hz]];
for(var q=0;q<4;q++)for(var i=0;i<=n;i++){var a=(q+i/n)*PI/2;out.push([C[q][0]+Math.cos(a-PI/2)*r,C[q][1]+Math.sin(a-PI/2)*r]);}
return out;
}

function ringsMesh(list,got){
var THREE=root.THREE,B=new K.Batch({jitter:0}),cl=(TC.Garden&&TC.Garden.TUNE&&TC.Garden.TUNE.close)||2;
var lim=function(p,t){return[Math.max(-HW+0.08,Math.min(HW-0.08,t.x+p[0])),0,Math.max(FAR+0.08,t.z+p[1])];};
function band(t,d0,d1,y,col){
var A=outline(t,d0,6),Bo=outline(t,d1,6);
for(var i=0;i<A.length;i++){
var j=(i+1)%A.length,a0=lim(A[i],t),a1=lim(A[j],t),b0=lim(Bo[i],t),b1=lim(Bo[j],t);
a0[1]=a1[1]=b0[1]=b1[1]=y;
B.quadH(a0,a1,b1,b0,col,[0,1,0]);
}
}
(list||[]).forEach(function(t){
if(got&&got[t.id])return;
band(t,cl-0.42,cl,0.03,shade(tierCol(t),0.86));
if(!t.solid)band(t,0.02,0.14,0.025,'#FFFFFF');
});
if(!B.count())return null;
var geo=B.build(),mat=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x161616,polygonOffset:true,polygonOffsetFactor: -2,polygonOffsetUnits: -2});
var mesh=new THREE.Mesh(geo,mat);
mesh.name='roof-target-rings';mesh.receiveShadow=true;
mesh.userData.roofRings={geo:geo,mat:mat};
return mesh;
}
TC.TerraceGround.targets=function(scene,list){
var THREE=root.THREE;
TC.TerraceGround.targetsOff();
if(!scene|| !THREE|| !K.Batch|| !list|| !list.length)return null;
var B=new K.Batch({jitter:0.04}),grp=new THREE.Group(),rng=rngOf(11);
grp.name='roof-targets';
list.forEach(function(t){B.frame(t.x,0,t.z,t.yaw||0);shapeOf(B,t,rng);B.identity();});
if(B.count()){
var geo=B.build(),mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
TG.geos.push(geo);TG.mats.push(mat);
var mesh=new THREE.Mesh(geo,mat);
mesh.name='roof-target-shapes';mesh.castShadow=true;mesh.receiveShadow=true;
grp.add(mesh);
}
list.forEach(function(t){var sp=boardSprite(t,false);TG.boards[t.id]={sp:sp,t:t};grp.add(sp);});
TG.list=list;TG.got={};
TG.rings=ringsMesh(list,TG.got);
if(TG.rings)grp.add(TG.rings);
scene.add(grp);
TG.group=grp;
return grp;
};
TC.TerraceGround.mark=function(id){
var b=TG.boards[id];
if(!b|| !TG.group||b.done)return false;
var sp=boardSprite(b.t,true);
TG.group.remove(b.sp);TG.group.add(sp);
b.sp=sp;b.done=true;
TG.got[id]=1;
dropRings();
TG.rings=ringsMesh(TG.list,TG.got);
if(TG.rings)TG.group.add(TG.rings);
return true;
};
function dropRings(){
var R=TG.rings;
if(!R)return;
if(R.parent)R.parent.remove(R);
try{R.userData.roofRings.geo.dispose();R.userData.roofRings.mat.dispose();}catch(e){}
TG.rings=null;
}
TC.TerraceGround.targetsOff=function(){
dropRings();
if(TG.group&&TG.group.parent)TG.group.parent.remove(TG.group);
TG.geos.forEach(function(g){try{g.dispose();}catch(e){}});
TG.mats.forEach(function(m){try{m.dispose();}catch(e){}});
TG.texs.forEach(function(t){try{t.dispose();}catch(e){}});
TG.group=null;TG.mats=[];TG.geos=[];TG.texs=[];TG.boards={};TG.list=null;TG.got={};
};
TC.TerraceGround.targetsNow=function(){return TG.group;};


var PAINT_KEY=[paintRoof,blob].map(String).join('')+JSON.stringify([L]);
TC.Stadium.defineVenue(META[ID],{
sky:{top:'#4E92D6',mid:'#A2C4DE',horizon:'#EEE2C8',bottom:'#E8DCC4',midH:0.3,sunColor:'#FFE8BC',glowColor:'#FFD9A0',glow:0.7,disc:0.0009},
fog:['#E6DAC4',170,660],hemi:['#F6EEDA','#8A7A62',0.7],sun:['#FFE6BC',1.02],amb:['#FFF0DA',0.1],sunPos:[34,54,26],
clouds:{count:4,top:'#FFFFFF',bottom:'#E8E2D8',warm:'#FFF0DA'},
bakeSectors:4,crowdMax:0,fill:0,mow:'paint',groundPaint:paintRoof,groundKey:PAINT_KEY,rope:'none',screens:'wall',boards:'none',led:false,zing:false,deckGround:'grass',
grass:{light:'#D2C6B2',dark:'#C4B8A2',edge:'#B9AA94'},exitA:172,
nameCell:{text:'THE ROOFTOP',bg:'#2E5E8A',fg:'#F4F1E6',ac:'#F4C21C'},signCells:[{text:'MIND THE WATER TANK',bg:'#F4F2EC',fg:'#2E5E8A',ac:'#F4C21C'}],
sponsors:['CORNER CHAI STALL','SCOOTER REPAIRS','PHOTOCOPY SHOP','TUITION CLASSES'],
fans:{homeShare:0,awayShare:0},
shirts:['#F4F1EA','#3D8BD9','#E8473C','#F6C445','#3FAE7A','#E2789E']
},buildRoof);
off();
})(typeof window!=='undefined'?window:globalThis);
