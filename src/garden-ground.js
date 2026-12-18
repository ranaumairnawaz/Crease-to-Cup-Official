
































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var ID='back-garden';

var L={halfW:14,house:17,far: -36,top:1.8};
var META={};
META[ID]={id:ID,name:'The Back Garden',short:'Back Garden',country:'ENG',time:'day',kind:'school',cams:'garden',capacity:6,
level:'school',garden:true,ambience:['birds','suburb'],pitch:{pace:0.4,spin:0.3,bounce:0.7,kind:'flat'},
blurb:'A lawn, two fences, the shed. Next door keep any ball that goes over.',
say:'THE BACK GARDEN: a lawn between two fences.'};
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


function lane(targets){
var posts=farPosts();
(targets||[]).forEach(function(t){
if(!t|| !t.solid)return;
if(t.r){posts.push([t.x,t.z,t.r,t.h]);return;}
var lw=Math.max(t.w,t.d),sw=Math.min(t.w,t.d),alongX=t.w>=t.d,r=sw/2,k=Math.max(1,Math.round(lw/sw));
for(var i=0;i<k;i++){
var o= -lw/2+r+(k>1?i*(lw-2*r)/(k-1):lw/2-r);
posts.push([alongX?t.x+o:t.x,alongX?t.z:t.z+o,r,t.h]);
}
});
return{halfW:L.halfW,back:L.house,far:L.far,top:L.top,e:0.35,along:0.75,camTop:9,trees:posts};
}



var BOARD_SIZE=[0.084,0.063];
TC.GardenGround={ID:ID,META:META,L:L,lane:lane,farPosts:farPosts,on:on,off:off,isGarden:function(id){return id===ID;},BOARD:BOARD_SIZE};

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
function paintGarden(g,R,rng){
var i,x,z;

g.fillStyle='#6CB040';g.fillRect(-R,-R,2*R,2*R);
for(i=0;i<160;i++)blob(g,(rng()-0.5)*2*R,(rng()-0.5)*2*R,2+rng()*6,['88,160,56','120,186,72','96,150,52'][i%3],0.22);

for(x= -HW,i=0;x<HW;x+=2,i++){g.fillStyle=i%2?'#76C445':'#5AA935';g.fillRect(x,FAR,2,HOUSE-FAR);}
for(i=0;i<220;i++)blob(g,(rng()-0.5)*2*HW,FAR+rng()*(HOUSE-FAR),0.6+rng()*2.0,['84,164,50','128,204,80','110,186,64'][i%3],0.1+rng()*0.1);

g.fillStyle='rgba(206,190,124,0.5)';g.fillRect(-1.5,-11.6,3,23.2);
for(i=0;i<70;i++)blob(g,(rng()-0.5)*2.6,(rng()-0.5)*22,0.3+rng()*0.8,['190,166,104','128,184,80','214,198,134'][i%3],0.38);
[P.STRIKER_STUMPS_Z,P.BOWLER_STUMPS_Z].forEach(function(zz){blob(g,0,zz,1.4,'168,138,88',0.55);});

var FL=['236,64,96','255,206,48','178,102,230','255,255,246','255,140,46','250,120,170','90,150,255'];
[-1,1].forEach(function(s){
g.fillStyle='#4E3826';g.fillRect(s>0?HW-1.3: -HW,FAR,1.3,HOUSE-3.4-FAR);
for(z=FAR+0.3;z<HOUSE-3.6;z+=0.4){
blob(g,s*(HW-0.25-rng()*0.85),z,0.3+rng()*0.22,rng()<0.4?'64,132,44':FL[Math.floor(rng()*FL.length)],0.95);
}
});
g.fillStyle='#4E3826';g.fillRect(-HW,FAR,2*HW,1.2);
for(x= -HW+0.3;x<HW;x+=0.45)blob(g,x,FAR+0.3+rng()*0.7,0.28+rng()*0.2,rng()<0.4?'64,132,44':FL[Math.floor(rng()*FL.length)],0.95);

g.fillStyle='#D6C6A4';g.fillRect(-HW,HOUSE-3.4,2*HW,3.4);
for(i=0;i<60;i++){g.fillStyle=['rgba(196,176,138,0.7)','rgba(226,212,182,0.7)','rgba(204,186,150,0.7)'][i%3];g.fillRect(-HW+(i%24)*1.2+0.03,HOUSE-3.4+Math.floor(i/24)*1.2+0.03,1.14,1.14);}
g.strokeStyle='rgba(140,122,94,0.6)';g.lineWidth=0.05;
for(x= -HW;x<=HW;x+=0.6){g.beginPath();g.moveTo(x,HOUSE-3.4);g.lineTo(x,HOUSE);g.stroke();}
for(z=HOUSE-3.4;z<=HOUSE;z+=0.6){g.beginPath();g.moveTo(-HW,z);g.lineTo(HW,z);g.stroke();}

var gr=g.createLinearGradient(-HW,0,-HW+2.4,0);
gr.addColorStop(0,'rgba(30,60,20,0.22)');gr.addColorStop(1,'rgba(30,60,20,0)');
g.fillStyle=gr;g.fillRect(-HW,FAR,2.4,HOUSE-FAR);
}


var BOARD=['#A8723F','#9C683A','#B27B46','#A26E3E'];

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
var LEAF=['#4E9A34','#5AAA3A','#468E2E','#62B240'];
var BLOOM=['#F2406A','#FFD02E','#B066E6','#FFFFF4','#FF8C2E','#FA78AA','#5A96FF'];

function bush(S,x,z,r,rng){
lump(S,'ico',x,r*0.62,z,r,r*0.8,r,LEAF[Math.floor(rng()*LEAF.length)],rng()*6);
var fc=BLOOM[Math.floor(rng()*BLOOM.length)],n=3+Math.floor(rng()*2);
for(var i=0;i<n;i++){
var a=i*6.283/n+rng()*0.8,d=r*(0.3+rng()*0.35);
lump(S,'oct',x+Math.sin(a)*d,r*(1.0+rng()*0.22),z+Math.cos(a)*d,0.2,0.15,0.2,fc,a);
}
}

function pot(S,x,z,r,rng){
S.cyl(x,0,z,r*0.72,r,r*1.3,8,'#C4673E',false,false);
S.cyl(x,r*1.3-0.06,z,r*1.06,r*1.06,0.08,8,'#D27A4E',true,false);
lump(S,'ico',x,r*1.6,z,r*0.95,r*0.7,r*0.95,LEAF[Math.floor(rng()*LEAF.length)],rng()*6);
var fc=BLOOM[Math.floor(rng()*BLOOM.length)];
for(var i=0;i<3;i++){var a=i*2.1+rng();lump(S,'oct',x+Math.sin(a)*r*0.5,r*2.05,z+Math.cos(a)*r*0.5,0.11,0.09,0.11,fc,a);}
}

function brickWall(S,x,z0,z1,h,s,rng){
var za=Math.min(z0,z1),zb=Math.max(z0,z1),xi=x,xo=x+s*0.23,x0=Math.min(xi,xo),x1=Math.max(xi,xo);
S.box(x0,0,za,x1,h-0.08,zb,'#B0523A','b');
S.box(x0-0.04,h-0.08,za,x1+0.04,h,zb,'#CFC6B6','b');
var yaw=s>0? -PI/2:PI/2;
for(var y=0.22;y<h-0.1;y+=0.22)S.panel(xi,y,(za+zb)/2,zb-za,0.022,yaw,'#D09A80',0.004);
for(var z=za+0.2;z<zb-0.3;z+=0.5+rng()*0.9){
var yy=0.11+0.22*Math.floor(rng()*Math.floor((h-0.2)/0.22));
S.panel(xi,yy+0.11,z,0.42,0.18,yaw,rng()<0.5?'#A44C32':'#C86A48',0.006);
}
for(z=za+0.01;z<=zb;z+=3.6)S.box(Math.min(xi-s*0.06,xo),0,z-0.18,Math.max(xi-s*0.06,xo),h+0.06,z+0.18,'#B05436','b');
}

function hedge(S,x0,x1,z0,z1,h,rng){
var za=Math.min(z0,z1),zb=Math.max(z0,z1);
for(var z=za;z<zb;z+=1.6){
var hh=h+(rng()-0.5)*0.35,c=['#3E8A2E','#46942F','#3A8029'][Math.floor(rng()*3)];
S.box(x0,0,z,x1,hh,Math.min(zb,z+1.6),c,'b',shade(c,1.14));
lump(S,'ico',(x0+x1)/2,hh,z+0.8,Math.abs(x1-x0)*0.55,0.32,0.95,c,rng()*6);
}
}

function fenceRun(S,x0,z0,x1,z1,h,k0){
var alongZ=Math.abs(z1-z0)>Math.abs(x1-x0),len=alongZ?Math.abs(z1-z0):Math.abs(x1-x0),n=Math.max(1,Math.round(len/1.8));
for(var i=0;i<n;i++){
var a=i/n,b=(i+1)/n,col=BOARD[(i+(k0||0))%BOARD.length];
if(alongZ){
var za=z0+(z1-z0)*a,zb=z0+(z1-z0)*b;
S.box(x0-0.04,0.05,Math.min(za,zb),x0+0.04,h,Math.max(za,zb),col,'b');
S.box(x0-0.07,0,Math.min(za,zb)-0.06,x0+0.07,h+0.08,Math.min(za,zb)+0.06,'#5E4430','b');
}else{
var xa=x0+(x1-x0)*a,xb=x0+(x1-x0)*b;
S.box(Math.min(xa,xb),0.05,z0-0.04,Math.max(xa,xb),h,z0+0.04,col,'b');
S.box(Math.min(xa,xb)-0.06,0,z0-0.07,Math.min(xa,xb)+0.06,h+0.08,z0+0.07,'#5E4430','b');
}
}
}

function house(S){
var z=HOUSE,H=5.6;
S.box(-HW-0.3,0,z,HW+0.3,H,z+6,'#B85E40','b');
for(var y=0.4;y<H;y+=0.45)S.box(-HW-0.3,y,z-0.01,HW+0.3,y+0.03,z,'#D69878','tb');
S.slab([-HW-0.6,H+2.2,z+3],[HW+0.6,H+2.2,z+3],[HW+0.6,H-0.1,z-0.5],[-HW-0.6,H-0.1,z-0.5],0.15,'#5A4E4A','#4A403C');
S.window(-4.5,1.7,z,2.2,1.2,PI,'#F2F0EA','#8FB4C8');
S.panel(-1.6,1.05,z,1.0,2.1,PI,'#2E5E4A',0.03);
S.window(4.2,1.6,z,2.6,1.6,PI,'#F2F0EA','#9ABCD0');
S.window(-4.5,4.2,z,1.4,1.1,PI,'#F2F0EA','#8FB4C8');
S.window(3.0,4.2,z,1.4,1.1,PI,'#F2F0EA','#8FB4C8');
S.box(8.6,0,z-0.12,8.72,H-0.1,z-0.02,'#4A4E52','bt');
S.box(-HW-0.3,H-0.2,z-0.18,HW+0.3,H-0.05,z-0.02,'#4A4E52','b');

S.box(-2.2,0,z-0.5,-1.0,0.16,z,'#A8A092','b');
S.cyl(-7.6,0,z-0.5,0.32,0.3,1.0,10,'#3E5E3A',true,false);
S.box(6.2,0,z-1.4,6.8,0.75,z-0.8,'#E8E6E0','b');

[[-4.5,2.4],[4.2,2.8]].forEach(function(w,i){
S.box(w[0]-w[1]/2,0.95,z-0.32,w[0]+w[1]/2,1.15,z,'#2E6E4A','b');
for(var k=0;k<6;k++)lump(S,'oct',w[0]-w[1]/2+0.2+k*(w[1]-0.4)/5,1.24,z-0.16,0.16,0.12,0.14,k%2?LEAF[i]:BLOOM[(i*3+k)%BLOOM.length],k);
});
}
var TREE=['#4F9A30','#5EAA38','#46902C','#68B23E'];

function nextDoor(ctx){
var S=ctx.S,rng=ctx.rng,oak=ctx.propKind('oak','trees-oak',null);
[-1,1].forEach(function(s){
var x0=s*(HW+9),col=s>0?'#EAD9B4':'#C0684A';
S.box(Math.min(x0,x0+s*12),0,HOUSE-1,Math.max(x0,x0+s*12),5.4,HOUSE+8,col,'b');
S.slab([x0,7.4,HOUSE+3.5],[x0+s*12,7.4,HOUSE+3.5],[x0+s*12,5.3,HOUSE-1.4],[x0,5.3,HOUSE-1.4],0.15,'#6A5A52','#4A403C');
S.window(x0+s*3,1.7,HOUSE-1,2,1.2,PI,'#F2F0EA','#8FB4C8');

fenceRun(S,s*(HW+13),HOUSE-1,s*(HW+13),FAR-4,TOP,2);
var sz=s>0? -18.8:4.2;
S.box(s*(HW+6)-1.2,0,sz-1.2,s*(HW+6)+1.2,2.0,sz+1.2,s>0?'#6E8A6A':'#8A6A4E','b');
S.slab([s*(HW+6)-1.4,2.35,sz],[s*(HW+6)+1.4,2.35,sz],[s*(HW+6)+1.4,2.0,sz-1.4],[s*(HW+6)-1.4,2.0,sz-1.4],0.08,'#3E3A38');
for(var i=0;i<5;i++)oak.push({x:s*(HW+3.2+rng()*6),y:0,z:s>0? -36+i*9+rng()*3:(i<2? -36+i*3+rng()*2: -7+(i-2)*6.5+rng()*2),yaw:rng()*TAU,s:0.8+rng()*0.3,color:TREE[i%TREE.length]});
});


var Z0= -30,Z1= -9;
S.box(-HW-12,0,Z0,-HW-2.6,5.2,Z1,'#B4583A','b');
for(var y=0.45;y<5.2;y+=0.45)S.panel(-HW-2.6,y,(Z0+Z1)/2,Z1-Z0,0.03,PI/2,'#D49474',0.004);
S.slab([-HW-7.3,7.6,Z0],[-HW-7.3,7.6,Z1],[-HW-2.3,5.1,Z1],[-HW-2.3,5.1,Z0],0.15,'#6A4E46','#4A3A36');
S.triH([-HW-7.3,5.2,Z1],[-HW-2.6,5.2,Z1],[-HW-7.3,7.5,Z1],'#B4583A',[0,0,1]);
S.window(-HW-2.6,1.7,-13,1.4,1.1,PI/2,'#F4F2EC','#9CC6DE');
S.window(-HW-2.6,4.0,-19,1.4,1.1,PI/2,'#F4F2EC','#9CC6DE');
S.window(-HW-2.6,1.7,-25,1.4,1.1,PI/2,'#F4F2EC','#9CC6DE');
S.box(-HW-2.72,0,-16.0,-HW-2.6,5.0,-15.88,'#4A4E52','bt');

S.box(-HW+0.6,0,FAR-7.4,-3.4,2.9,FAR-0.9,'#BC5E3E','b');
for(y=0.4;y<2.9;y+=0.4)S.panel(-(HW+2.8)/2,y,FAR-0.9,HW-4.0,0.03,0,'#D89A7A',0.004);
S.slab([-3.1,3.9,FAR-4.15],[-HW+0.3,3.9,FAR-4.15],[-HW+0.3,2.8,FAR-0.6],[-3.1,2.8,FAR-0.6],0.12,'#5E4640','#4A3632');
S.slab([-HW+0.3,3.9,FAR-4.15],[-3.1,3.9,FAR-4.15],[-3.1,2.8,FAR-7.7],[-HW+0.3,2.8,FAR-7.7],0.12,'#5E4640','#4A3632');

hedge(S,HW+0.12,HW+1.3,HOUSE-2.5,FAR,2.45,rng);

for(var j=0;j<5;j++){
var hx= -22+j*11;
S.box(hx-4.5,0,FAR-30,hx+4.5,5.6,FAR-22,['#EAD9B4','#C0684A','#F0E4C4','#B8603F','#E6D2A6'][j],'b');
S.slab([hx-4.8,7.6,FAR-26],[hx+4.8,7.6,FAR-26],[hx+4.8,5.5,FAR-21.6],[hx-4.8,5.5,FAR-21.6],0.15,'#6A5A52','#4A403C');
S.window(hx,1.7,FAR-22,2,1.2,0,'#F2F0EA','#8FB4C8');
S.window(hx,4.2,FAR-22,1.4,1.1,0,'#F2F0EA','#8FB4C8');
}
for(var t=0;t<7;t++)oak.push({x: -22+t*7.2+rng()*2,y:0,z:FAR-8-rng()*6,yaw:rng()*TAU,s:0.85+rng()*0.35,color:TREE[t%TREE.length]});
fenceRun(S,-HW-13,FAR-16,HW+13,FAR-16,TOP,1);
}

function creaseKit(S){
var Y='#F4C21C';
[P.STRIKER_CREASE_Z,P.BOWLER_CREASE_Z].forEach(function(z){
[-1.62,1.62].forEach(function(x){S.cyl(x,0,z,0.15,0.03,0.12,10,Y,false,true);S.cyl(x,0,z,0.16,0.16,0.012,10,Y,true,false);});
});
S.box(-0.24,0,P.STRIKER_STUMPS_Z-0.11,0.24,0.05,P.STRIKER_STUMPS_Z+0.11,'#C61F2B','b');
S.cyl(0,0,P.BOWLER_STUMPS_Z,0.17,0.15,0.08,12,'#C61F2B',true,false);
}
function groundRing(S,r0,r1,c0,c1,seg){
for(var i=0;i<seg;i++){
var t0=TAU*i/seg,t1=TAU*(i+1)/seg,p0=polar(r0,t0),p1=polar(r0,t1),q0=polar(r1,t0),q1=polar(r1,t1);
S.quadH([p0.x,-0.02,p0.z],[p1.x,-0.02,p1.z],[q1.x,-0.02,q1.z],[q0.x,-0.02,q0.z],[c0,c0,c1,c1],[0,1,0]);
}
}
function buildGarden(ctx){
var S=ctx.S;
ctx.group.children.forEach(function(o){if(o&&(o.name==='pitch'||o.name==='creases'||o.name==='ring-dots'))o.visible=false;});
var rng=ctx.rng,i,z;
groundRing(S,77.5,320,'#6CB040','#78B84A',48);
creaseKit(S);


brickWall(S,-HW,HOUSE,FAR,TOP,-1,rng);
fenceRun(S,HW,HOUSE,HW,FAR,TOP,2);
fenceRun(S,-HW,FAR,HW,FAR,TOP,1);

S.box(-3.2,0.1,FAR+0.05,3.2,TOP-0.05,FAR+0.09,'#F0EADA','b');

[-1,1].forEach(function(s){
for(z=FAR+2.2;z<HOUSE-4.4;z+=2.1+rng()*0.9)bush(S,s*(HW-0.62),z,0.5+rng()*0.22,rng);
});
for(i=0;i<9;i++){var bx= -HW+1.6+i*3.2+rng()*0.8;if(Math.abs(bx)>3.6)bush(S,bx,FAR+0.62,0.5+rng()*0.2,rng);}

[[-12.4,14.0],[-10.9,14.1],[-6.4,16.3],[2.8,16.4],[10.6,14.0],[12.3,14.1],[-3.9,14.0],[4.4,14.1]].forEach(function(p,k){
pot(S,p[0],p[1],0.24+(k%3)*0.05,rng);
});
house(S);
nextDoor(ctx);
}


var TG={group:null,mats:[],geos:[],texs:[],boards:{},rings:null,list:null,got:{}};

function shapeOf(B,t){
var id=t.kind;
if(id==='pool'){
B.cyl(0,0,0,t.r,t.r,t.h,20,'#3C8CD8',false,false);
B.cyl(0,t.h-0.05,0,t.r,t.r,0.06,20,'#F2F4F6',false,false);
B.cyl(0,0.02,0,t.r-0.08,t.r-0.08,t.h-0.1,20,'#7FC8EE',true,false);
}else if(id==='veg'){
B.box(-t.w/2,0,-t.d/2,t.w/2,t.h,t.d/2,'#7A5A3C','b','#4E3A2A');
for(var i=0;i<8;i++)B.cyl(-t.w/2+0.25+i*(t.w-0.5)/7,t.h,0,0.16,0.05,0.3,6,i%2?'#4E8A3E':'#5E9A44',false,false);
}else if(id==='tramp'){
for(var k=0;k<6;k++){var a=k/6*TAU;B.cyl(Math.sin(a)*(t.r-0.05),0,Math.cos(a)*(t.r-0.05),0.04,0.04,t.h,6,'#3A3E44',false,false);}
B.cyl(0,t.h-0.04,0,t.r,t.r,0.06,24,'#2E6EB8',true,false);
B.cyl(0,t.h+0.02,0,t.r-0.18,t.r-0.18,0.02,24,'#1E2226',true,false);
}else if(id==='shed'){
B.box(-t.w/2,0,-t.d/2,t.w/2,t.h-0.25,t.d/2,'#7E5A3A','b');
B.slab([-t.w/2-0.15,t.h,t.d/2+0.15],[t.w/2+0.15,t.h,t.d/2+0.15],[t.w/2+0.15,t.h-0.3,-t.d/2-0.15],[-t.w/2-0.15,t.h-0.3,-t.d/2-0.15],0.06,'#3A3A3E','#2A2A2E');
B.panel(0,0.95,t.d/2,0.8,1.8,0,'#6A4A2E',0.02);
}else if(id==='barrow'){
B.box(-t.w/2,t.h-0.32,-t.d/2,t.w/2,t.h,t.d/2,'#2F8A4A','b','#24683A');
B.cyl(0,0,-t.d/2-0.22,0.2,0.2,0.12,10,'#2A2A2A',true,true);
B.box(-t.w/2+0.05,0.02,t.d/2-0.05,-t.w/2+0.1,t.h-0.32,t.d/2,'#4A4E52','bt');
B.box(t.w/2-0.1,0.02,t.d/2-0.05,t.w/2-0.05,t.h-0.32,t.d/2,'#4A4E52','bt');
B.box(-t.w/2+0.02,t.h-0.25,t.d/2,-t.w/2+0.08,t.h-0.19,t.d/2+0.6,'#B8A07A','');
B.box(t.w/2-0.08,t.h-0.25,t.d/2,t.w/2-0.02,t.h-0.19,t.d/2+0.6,'#B8A07A','');
}else if(id==='kennel'){
B.box(-t.w/2,0,-t.d/2,t.w/2,t.h-0.3,t.d/2,'#C0392B','b');
B.slab([-t.w/2-0.1,t.h,0],[t.w/2+0.1,t.h,0],[t.w/2+0.1,t.h-0.35,-t.d/2-0.1],[-t.w/2-0.1,t.h-0.35,-t.d/2-0.1],0.05,'#3A3A3E');
B.slab([-t.w/2-0.1,t.h-0.35,t.d/2+0.1],[t.w/2+0.1,t.h-0.35,t.d/2+0.1],[t.w/2+0.1,t.h,0],[-t.w/2-0.1,t.h,0],0.05,'#3A3A3E');
B.panel(0,0.32,t.d/2,0.42,0.55,0,'#1E1A18',0.02);
}else if(id==='compost'){
B.cyl(0,0,0,t.r,t.r-0.06,t.h-0.06,12,'#2E2E30',false,false);
B.cyl(0,t.h-0.06,0,t.r+0.02,t.r-0.1,0.08,12,'#1E1E20',true,false);
}else if(id==='basket'){
B.box(-t.w/2,0,-t.d/2,t.w/2,t.h,t.d/2,'#E8E4DA','t');
B.box(-t.w/2+0.04,0.03,-t.d/2+0.04,t.w/2-0.04,t.h-0.1,t.d/2-0.04,'#9AB8D8','b');

B.cyl(-1.1,0,0.6,0.03,0.03,1.9,6,'#8A8E92',false,false);
[0,1,2,3].forEach(function(q){var a=q*PI/2+0.4;B.beam([-1.1,1.9,0.6],[-1.1+Math.sin(a)*1.3,1.75,0.6+Math.cos(a)*1.3],0.03,'#8A8E92');});
B.panel(-1.1+0.7,1.4,0.6+0.35,0.9,0.7,0.4,'#F4F2EC',0);
B.panel(-1.1-0.5,1.45,0.6-0.55,0.5,0.55,0.4+PI/2,'#3D7BD9',0);
}else if(id==='bbq'){
[0,1,2].forEach(function(q){var a=q*TAU/3;B.beam([Math.sin(a)*0.22,0,Math.cos(a)*0.22],[Math.sin(a)*0.1,t.h-0.3,Math.cos(a)*0.1],0.03,'#2A2A2A');});
B.cyl(0,t.h-0.32,0,0.1,t.r,0.3,14,'#1E1E20',false,true);
B.cyl(0,t.h-0.03,0,t.r-0.02,t.r-0.02,0.02,14,'#8A8E92',true,false);
B.cyl(t.r+0.18,0,0.1,0.3,0.3,0.6,10,'#1E1E20',true,false);
}else if(id==='birdbath'){
B.cyl(0,0,0,0.18,0.12,0.08,10,'#B8B2A6',true,false);
B.cyl(0,0.08,0,0.07,0.07,t.h-0.2,8,'#C4BEB2',false,false);
B.cyl(0,t.h-0.12,0,0.1,t.r,0.12,14,'#C4BEB2',false,true);
B.cyl(0,t.h-0.02,0,t.r-0.04,t.r-0.04,0.02,14,'#8FC4DC',true,false);
}else if(id==='gnome'){
B.cyl(0,0,0,0.12,0.1,0.18,8,'#2E5EA8',true,false);
B.cyl(0,0.18,0,0.09,0.08,0.1,8,'#F0C8A0',false,false);
B.cyl(0,0.2,0.0,0.09,0.02,0.06,8,'#F4F2EC',false,false);
B.cyl(0,0.28,0,0.09,0,t.h-0.28,8,'#D0302E',false,false);
}
}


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
function boardSprite(t,done){
var THREE=root.THREE,tex=new THREE.CanvasTexture(boardCanvas(t,done));
tex.encoding=THREE.sRGBEncoding;
var mat=new THREE.SpriteMaterial({map:tex,depthTest:true,transparent:true,sizeAttenuation:false});
var sp=new THREE.Sprite(mat);
sp.scale.set(BOARD_SIZE[0],BOARD_SIZE[1],1);
sp.position.set(t.x,(t.solid?t.h:Math.max(t.h,0.4))+1.1,t.z);
sp.renderOrder=5;
sp.name='garden-board-'+t.id;
TG.texs.push(tex);TG.mats.push(mat);
return sp;
}

function around(t,d,n){
var out=[],hx=t.r?0:t.w/2,hz=t.r?0:t.d/2,r=(t.r||0)+d;
var C=[[hx,-hz],[hx,hz],[-hx,hz],[-hx,-hz]];
for(var q=0;q<4;q++){
for(var i=0;i<=n;i++){
var a=(q+i/n)*PI/2;
out.push([C[q][0]+Math.cos(a-PI/2)*r,C[q][1]+Math.sin(a-PI/2)*r]);
}
}
return out;
}


function ringsMesh(list,got){
var THREE=root.THREE,B=new K.Batch({jitter:0}),cl=(TC.Garden&&TC.Garden.TUNE&&TC.Garden.TUNE.close)||2;
var lim=function(p,t){return[Math.max(-HW+0.08,Math.min(HW-0.08,t.x+p[0])),0,Math.max(FAR+0.08,t.z+p[1])];};
function band(t,d0,d1,y,col){
var A=around(t,d0,6),Bo=around(t,d1,6);
for(var i=0;i<A.length-1;i++){
var a0=lim(A[i],t),a1=lim(A[i+1],t),b0=lim(Bo[i],t),b1=lim(Bo[i+1],t);
a0[1]=a1[1]=b0[1]=b1[1]=y;
B.quadH(a0,a1,b1,b0,col,[0,1,0]);
}
var l0=lim(A[A.length-1],t),l1=lim(A[0],t),m0=lim(Bo[Bo.length-1],t),m1=lim(Bo[0],t);
l0[1]=l1[1]=m0[1]=m1[1]=y;
B.quadH(l0,l1,m1,m0,col,[0,1,0]);
}
(list||[]).forEach(function(t){
if(got&&got[t.id])return;
band(t,cl-0.42,cl,0.03,shade(tierCol(t),0.86));
if(!t.solid)band(t,0.02,0.14,0.025,'#FFFFFF');
});
if(!B.count())return null;
var geo=B.build(),mat=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x161616,polygonOffset:true,polygonOffsetFactor: -2,polygonOffsetUnits: -2});
var mesh=new THREE.Mesh(geo,mat);
mesh.name='garden-target-rings';mesh.receiveShadow=true;
mesh.userData.gardenRings={geo:geo,mat:mat};
return mesh;
}

TC.GardenGround.targets=function(scene,list){
var THREE=root.THREE;
TC.GardenGround.targetsOff();
if(!scene|| !THREE|| !K.Batch|| !list|| !list.length)return null;
var B=new K.Batch({jitter:0.04}),grp=new THREE.Group();
grp.name='garden-targets';
list.forEach(function(t){B.frame(t.x,0,t.z,t.yaw||0);shapeOf(B,t);B.identity();});
var geo=B.build(),mat=new THREE.MeshLambertMaterial({vertexColors:true});
TG.geos.push(geo);TG.mats.push(mat);
var mesh=new THREE.Mesh(geo,mat);
mesh.name='garden-target-shapes';
mesh.castShadow=true;mesh.receiveShadow=true;
grp.add(mesh);
list.forEach(function(t){var sp=boardSprite(t,false);TG.boards[t.id]={sp:sp,t:t};grp.add(sp);});
TG.list=list;TG.got={};
TG.rings=ringsMesh(list,TG.got);
if(TG.rings)grp.add(TG.rings);
scene.add(grp);
TG.group=grp;
return grp;
};

TC.GardenGround.mark=function(id){
var b=TG.boards[id];
if(!b|| !TG.group||b.done)return false;
var sp=boardSprite(b.t,true);
TG.group.remove(b.sp);
TG.group.add(sp);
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
try{R.userData.gardenRings.geo.dispose();R.userData.gardenRings.mat.dispose();}catch(e){}
TG.rings=null;
}
TC.GardenGround.targetsOff=function(){
dropRings();
if(TG.group&&TG.group.parent)TG.group.parent.remove(TG.group);
TG.geos.forEach(function(g){try{g.dispose();}catch(e){}});
TG.mats.forEach(function(m){try{m.dispose();}catch(e){}});
TG.texs.forEach(function(t){try{t.dispose();}catch(e){}});
TG.group=null;TG.mats=[];TG.geos=[];TG.texs=[];TG.boards={};TG.list=null;TG.got={};
};
TC.GardenGround.targetsNow=function(){return TG.group;};


var PAINT_KEY=[paintGarden,blob].map(String).join('')+JSON.stringify([L]);
TC.Stadium.defineVenue(META[ID],{

sky:{top:'#2C8BEA',mid:'#86C8F4',horizon:'#EAF6F4',bottom:'#E2EEDC',midH:0.3,sunColor:'#FFF0CC',glowColor:'#FFE2A0',glow:0.6,disc:0.0009},
fog:['#E2EEE8',190,700],hemi:['#F4F8E6','#7C8A4E',0.74],sun:['#FFEBC4',1.1],amb:['#FFF2DC',0.09],sunPos:[36,50,30],
clouds:{count:6,top:'#FFFFFF',bottom:'#E0E4EA',warm:'#FFF2DE'},
bakeSectors:4,crowdMax:0,fill:0,mow:'paint',groundPaint:paintGarden,groundKey:PAINT_KEY,rope:'none',screens:'wall',boards:'none',led:false,zing:false,deckGround:'grass',
grass:{light:'#76C445',dark:'#5AA935',edge:'#6CB040'},exitA:172,
nameCell:{text:'THE BACK GARDEN',bg:'#2E5E3A',fg:'#F4F1E6',ac:'#F4C21C'},signCells:[{text:'MIND THE GREENHOUSE',bg:'#F4F2EC',fg:'#2E5E3A',ac:'#F4C21C'}],
sponsors:['GARDEN CENTRE','CORNER SHOP','ICE CREAM VAN','BIKE SHOP'],
fans:{homeShare:0,awayShare:0},
shirts:['#F4F1EA','#3D8BD9','#E8473C','#F6C445','#3FAE7A','#E2789E']
},buildGarden);
off();
})(typeof window!=='undefined'?window:globalThis);
