














































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var S=TC.SeasonDress={};


var WINDOWS={xmas:{from:1218,to:101},halloween:{from:1024,to:1031}};
S.WINDOWS=WINDOWS;





var FEASTS={
diwali:{from: -3,to:3,on:{2026:[1108],2027:[1029],2028:[1017],2029:[1105],2030:[1026]}},
eid:{from: -2,to:3,on:{2026:[321,527],2027:[310,516],2028:[227,505],2029:[215,424],2030:[205,413]}},
holi:{from: -1,to:1,on:{2026:[304],2027:[322],2028:[311],2029:[301],2030:[320]}}
};
var FEAST_ORDER=['diwali','eid','holi'];
S.FEASTS=FEASTS;
S.ALL=['diwali','eid','holi','xmas','halloween'];
var FEST={diwali:1,holi:1,eid:1};
function known(id){return!!(WINDOWS[id]||FEASTS[id]);}
function md(d){return(d.getMonth()+1)*100+d.getDate();}
function dayNo(y,m,d){return Math.round(Date.UTC(y,m-1,d)/86400000);}
function inWin(k,w){return w.from<=w.to?k>=w.from&&k<=w.to:k>=w.from||k<=w.to;}
function feastOf(d){
var y=d.getFullYear(),n=dayNo(y,d.getMonth()+1,d.getDate());
for(var i=0;i<FEAST_ORDER.length;i++){
var F=FEASTS[FEAST_ORDER[i]],list=F.on[y]||[];
for(var j=0;j<list.length;j++){
var c=dayNo(y,Math.floor(list[j]/100),list[j]%100);
if(n>=c+F.from&&n<=c+F.to)return FEAST_ORDER[i];
}
}
return null;
}

S.feastDays=function(id,year){
var F=FEASTS[id];
return F?(F.on[year]||[]).map(function(k){
var m=Math.floor(k/100)-1,d=k%100;
return[new Date(year,m,d+F.from,12,0,0),new Date(year,m,d+F.to,12,0,0)];
}):[];
};

S.of=function(date){
var d=date instanceof Date?date:new Date(date===undefined||date===null?Date.now():date);
if(isNaN(d.getTime()))return null;
var f=feastOf(d);
if(f)return f;
var k=md(d);
for(var id in WINDOWS)if(Object.prototype.hasOwnProperty.call(WINDOWS,id)&&inWin(k,WINDOWS[id]))return id;
return null;
};

S.qa=null;
function qaSeason(){
if(root.TC_RELEASE)return undefined;
var q=S.qa||(TC.Params&&TC.Params.season)||null;
if(q==='off'||q==='none')return null;
if(q&&known(q))return q;

var m=typeof q==='string'? /^(\d{4})-(\d{2})-(\d{2})$/.exec(q):null;
return m?S.of(new Date(+m[1],+m[2]-1,+m[3],12,0,0)):undefined;
}

S.now=function(date){var q=qaSeason();return q!==undefined?q:S.of(date);};
S.inSeason=function(date){return!!S.now(date);};
S.places=function(){return['garden','roof','hall','home'];};




S.svg=function(id,season){
if(season==='xmas'){
var dots='',cols=['#FF5A5A','#FFD23A','#7FD8FF','#C8F03C'];
for(var i=0;i<9;i++){var x=10+i*15,y=5+Math.sin(i*1.1)*1.4;dots+='<circle cx="'+x+'" cy="'+y.toFixed(1)+'" r="2.2" fill="'+cols[i%4]+'" stroke="none" />';}
return'<g class="ss-xmas"><path d="M6 4q8 4 16 1t16 1 16-1 16 1 16-1 16 1 16-1 16 1 16-1" stroke="#7FD8FF" stroke-width="1" opacity="0.6" />'+dots+
'<path d="M130 9l2.6 5.4 6 .9-4.3 4.2 1 5.9-5.3-2.8-5.3 2.8 1-5.9-4.3-4.2 6-.9z" fill="#FFD23A" stroke="none" /></g>';
}
if(season==='halloween'){
return'<g class="ss-halloween"><ellipse cx="128" cy="54" rx="9.5" ry="7.5" fill="#F08A24" stroke="none" />'+
'<path d="M128 46.5v-3.5" stroke="#3FAE7A" stroke-width="2.4" /><circle cx="124.8" cy="52.4" r="1.6" fill="#FFE28A" stroke="none" /><circle cx="131.2" cy="52.4" r="1.6" fill="#FFE28A" stroke="none" />'+
'<path d="M123.8 56.4q4.2 3.2 8.4 0" stroke="#FFE28A" stroke-width="1.5" />'+
'<path d="M92 12q6-6 12 0q3-3 4.5 0q1.5-3 4.5 0q6-6 12 0q-9 0-12 6q-1.5-1.5-4.5-1.5q-3 0-4.5 1.5q-3-6-12-6z" fill="#B8A8E8" stroke="none" /></g>';
}
if(season==='diwali'){

var dy='';
[86,100,114].forEach(function(x){dy+='<path d="M'+(x-6)+' 55q6 6 12 0z" fill="#C0602E" stroke="none" /><path d="M'+x+' 54q-2.4-3.6 0-7.2q2.4 3.6 0 7.2z" fill="#FFC23A" stroke="none" />';});
return'<g class="ss-diwali">'+dy+'<path d="M130 4v4" stroke="#C8A878" stroke-width="1" /><path d="M124 12l6-4 6 4v8l-6 4-6-4z" fill="#FF8A2A" stroke="none" />'+
'<path d="M124 16h12" stroke="#FFD23A" stroke-width="1.4" /><path d="M127 24v7M130 24v9M133 24v7" stroke="#FFD23A" stroke-width="1" /></g>';
}
if(season==='holi'){

var hc=['#FF3D8B','#2EC24A','#FFD21F','#2A7BFF','#FF7A1A'],hp='';
[[86,57,6],[99,59,5],[111,56,6.5],[123,59,5],[104,52,3.4]].forEach(function(b,i){hp+='<ellipse cx="'+b[0]+'" cy="'+b[1]+'" rx="'+b[2]+'" ry="'+(b[2]*0.45).toFixed(1)+'" fill="'+hc[i]+'" stroke="none" opacity="0.9" />';});
return'<g class="ss-holi">'+hp+'</g>';
}
if(season==='eid'){
var ed='',ec=['#FFFFFF','#FFE9A8','#7CF0A0'];
for(var e=0;e<7;e++){var ex=10+e*15,ey=5+Math.sin(e*1.1)*1.4;ed+='<circle cx="'+ex+'" cy="'+ey.toFixed(1)+'" r="2" fill="'+ec[e%3]+'" stroke="none" />';}
return'<g class="ss-eid"><path d="M6 4q8 4 16 1t16 1 16-1 16 1 16-1 16 1" stroke="#FFE9A8" stroke-width="1" opacity="0.6" />'+ed+
'<path d="M129 7a9 9 0 1 0 6 15a7 7 0 1 1 -6 -15z" fill="#FFD23A" stroke="none" /><path d="M134.5 11.5l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z" fill="#FFD23A" stroke="none" /></g>';
}
return'';
};

if(typeof document==='undefined')return;


var LIVE={group:null,key:'',geos:[],mats:[],scene:null,stats:{tris:0,draws:0,bulbs:0}};
var PI=Math.PI,TAU=Math.PI*2;
var XMAS_BULBS=['#FF4A4A','#FFD23A','#5AC8FF','#7CF06A','#FF8AD8','#FFFFFF'];
var HALLOWEEN_BULBS=['#FF8A1E','#B86CFF','#FF8A1E','#FFB24A','#9A4CFF'];
var GEO={};
function geoOf(kind){
var THREE=root.THREE;
if(!GEO[kind])GEO[kind]=kind==='ball'?new THREE.IcosahedronGeometry(1,0):kind==='oct'?new THREE.OctahedronGeometry(1,0)
:kind==='ring'?new THREE.TorusGeometry(1,0.035,4,28):new THREE.TorusGeometry(1,0.32,5,14);
return GEO[kind];
}
function mtx(x,y,z,sx,sy,sz,rx,ry){
var THREE=root.THREE;
return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,0)),new THREE.Vector3(sx,sy,sz));
}
function rngOf(seed){var s=(seed>>>0)||1;return function(){s=(s*1103515245+12345)>>>0;return((s>>>8)&0xffff)/65536;};}


function lights(LB,D,a,b,step,sag,cols,size,wire){
var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.sqrt(dx*dx+dy*dy+dz*dz),n=Math.max(1,Math.round(len/step)),hook=1.6;
var prev=null,s=size||0.06;
for(var i=0;i<=n;i++){
var t=i/n,d=t*len,ph=(d%hook)/hook;
var p=[a[0]+dx*t,a[1]+dy*t-sag*Math.sin(ph*PI),a[2]+dz*t];
LB.box(p[0]-s/2,p[1]-s*1.3,p[2]-s/2,p[0]+s/2,p[1],p[2]+s/2,cols[i%cols.length],'');
if(wire&&prev)D.beam(prev,p,0.012,'#2A2C2A');
prev=p;
LIVE.stats.bulbs++;
}
}

function star(B,c,r,yaw,col,tilt){
var pts=[],k,nx=Math.sin(yaw),nz=Math.cos(yaw),rx=Math.cos(yaw),rz= -Math.sin(yaw);
for(k=0;k<10;k++){
var a=k*PI/5+(tilt||0),rr=k%2?r*0.45:r;
var u=Math.sin(a)*rr,v=Math.cos(a)*rr;
pts.push([c[0]+rx*u,c[1]+v,c[2]+rz*u]);
}
for(k=0;k<10;k++){
var p=pts[k],q=pts[(k+1)%10];
B.triH(c,p,q,col,[nx,0,nz]);
B.triH(c,q,p,col,[-nx,0,-nz]);
}
}


function lantern(D,LB,c,r,yaw,col,cord){
var nx=Math.sin(yaw)*r*0.18,nz=Math.cos(yaw)*r*0.18,rx=Math.cos(yaw),rz= -Math.sin(yaw);
star(LB,[c[0]+nx,c[1],c[2]+nz],r,yaw,col);
star(LB,[c[0]-nx,c[1],c[2]-nz],r,yaw+PI,col);
star(LB,c,r*1.04,yaw+PI/2,shadeHex(col,0.85));
star(D,[c[0]+nx*1.1,c[1],c[2]+nz*1.1],r*0.32,yaw,'#FFFFFF');
[-1,1].forEach(function(s){
var bx=c[0]+rx*s*r*0.3,bz=c[2]+rz*s*r*0.3;
D.panel(bx,c[1]-r*1.35,bz,r*0.12,r*1.1,yaw,s<0?'#FFD23A':'#F4F2EC',0);
D.panel(bx,c[1]-r*1.35,bz,r*0.12,r*1.1,yaw+PI,s<0?'#FFD23A':'#F4F2EC',0);
});
if(cord)D.beam([c[0],c[1]+r,c[2]],[c[0],c[1]+r+cord,c[2]],0.012,'#3A3A36');
}
function shadeHex(h,k){
var n=parseInt(String(h).slice(1),16),c=[(n>>16)&255,(n>>8)&255,n&255],s='#';
for(var i=0;i<3;i++){var v=Math.max(0,Math.min(255,Math.round(c[i]*k)));s+=(v<16?'0':'')+v.toString(16);}
return s;
}

function tree(D,LB,x,z,h,rng,bulbs){
D.cyl(x,0,z,h*0.06,h*0.05,h*0.16,6,'#6A4A2E',false,false);
var tiers=[[0.14,0.48,0.32],[0.38,0.38,0.32],[0.6,0.27,0.36]];
tiers.forEach(function(t,i){D.cyl(x,h*t[0],z,h*t[1],0,h*t[2]+h*0.1,9,['#2E7A3A','#358840','#3C9446'][i],false,true);});
var cols=['#D8343A','#FFD23A','#3D7DD8','#F4F2EC','#E2789E'];
for(var i=0;i<16;i++){
var ty=0.2+rng()*0.62,a=rng()*TAU,rr=h*(0.46-ty*0.46)+0.03;
var p=[x+Math.sin(a)*rr,h*ty,z+Math.cos(a)*rr];
if(bulbs&&i%2)LB.box(p[0]-0.04,p[1]-0.04,p[2]-0.04,p[0]+0.04,p[1]+0.04,p[2]+0.04,XMAS_BULBS[i%XMAS_BULBS.length],'');
else D.geo(geoOf('ball'),cols[i%cols.length],mtx(p[0],p[1],p[2],h*0.03,h*0.03,h*0.03));
}
star(LB,[x,h*1.02,z],h*0.08,0,'#FFD23A');
star(LB,[x,h*1.02,z],h*0.08,PI/2,'#FFD23A');
}

function present(D,x,z,w,h,d,col,rib,y0){
var y=y0||0;
D.box(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,col,'b');
D.box(x-w*0.09,y,z-d/2-0.004,x+w*0.09,y+h+0.004,z+d/2+0.004,rib,'b');
D.box(x-w/2-0.004,y,z-d*0.09,x+w/2+0.004,y+h+0.004,z+d*0.09,rib,'b');
}
function presents(D,x,z,k,rng,y0){
var C=[['#C8262E','#FFD23A'],['#2E7A44','#F4F2EC'],['#3D7DD8','#F4F2EC'],['#F4F2EC','#C8262E'],['#E2789E','#FFFFFF'],['#FFD23A','#C8262E']];
for(var i=0;i<k;i++){
var c=C[Math.floor(rng()*C.length)],s=0.18+rng()*0.16;
present(D,x+(rng()-0.5)*0.6,z+(rng()-0.5)*0.5,s,s*(0.7+rng()*0.5),s*(0.8+rng()*0.4),c[0],c[1],y0);
}
}

function wreath(D,c,r,yaw){
var nx=Math.sin(yaw),nz=Math.cos(yaw),rx=Math.cos(yaw),rz= -Math.sin(yaw);
D.geo(geoOf('torus'),function(px,py,pz){return py>0.2?'#358840':py< -0.4?'#246A30':'#2E7A3A';},mtx(c[0]+nx*r*0.32,c[1],c[2]+nz*r*0.32,r,r,r,0,yaw));
for(var i=0;i<7;i++){
var a=i/7*TAU+0.3,p=[c[0]+rx*Math.sin(a)*r+nx*r*0.55,c[1]+Math.cos(a)*r,c[2]+rz*Math.sin(a)*r+nz*r*0.55];
D.geo(geoOf('ball'),'#D8262E',mtx(p[0],p[1],p[2],r*0.09,r*0.09,r*0.09));
}
D.panel(c[0]+rx* -r*0.18,c[1]-r*0.95,c[2]+rz* -r*0.18,r*0.42,r*0.3,yaw,'#C8262E',r*0.62);
D.panel(c[0]+rx*r*0.18,c[1]-r*0.95,c[2]+rz*r*0.18,r*0.42,r*0.3,yaw,'#C8262E',r*0.62);
}

function pumpkin(D,LB,x,y,z,r,yaw,lit){
D.geo(geoOf('ball'),function(nx,ny){return ny>0.5?'#F49A3A':ny< -0.5?'#C85E14':'#E8782A';},mtx(x,y+r*0.8,z,r,r*0.8,r,0,yaw));
D.cyl(x,y+r*1.5,z,r*0.1,r*0.08,r*0.3,5,'#3E7A2A',true,false);
if(!lit)return;
var off=r*0.98;
[-1,1].forEach(function(s){LB.panel(x+Math.cos(yaw)*s*r*0.36,y+r*0.98,z-Math.sin(yaw)*s*r*0.36,r*0.22,r*0.22,yaw,'#FFD86A',off);});
for(var i=0;i<5;i++){
var u=(i-2)*r*0.16,v=y+r*0.5+Math.abs(i-2)*r*0.07;
LB.panel(x+Math.cos(yaw)*u,v,z-Math.sin(yaw)*u,r*0.17,r*0.1,yaw,'#FFD86A',off*0.97);
}
}

function bat(D,c,s,yaw,col){
var rx=Math.cos(yaw)*s,rz= -Math.sin(yaw)*s,n=[Math.sin(yaw),0,Math.cos(yaw)];
function P(u,v){return[c[0]+rx*u+n[0]*0.01,c[1]+v*s,c[2]+rz*u+n[2]*0.01];}
var k=col||'#24202A';
D.triH(P(-0.12,0.12),P(0.12,0.12),P(0,-0.22),k,n);
[-1,1].forEach(function(q){
D.triH(P(0.1*q,0.1),P(1.0*q,0.28),P(0.62*q,-0.08),k,n);
D.triH(P(0.1*q,0.1),P(0.62*q,-0.08),P(0.32*q,-0.02),k,n);
D.triH(P(0.1*q,0.1),P(0.32*q,-0.02),P(0.12*q,-0.12),k,n);
D.triH(P(0.06*q,0.1),P(0.1*q,0.26),P(0.02*q,0.12),k,n);
});
}

function web(D,c,u,v,R){
var a,i,w=0.012,col='#E8E8EC';
for(i=0;i<=4;i++){a=i/4*PI/2;D.beam(c,[c[0]+(u[0]*Math.cos(a)+v[0]*Math.sin(a))*R,c[1]+(u[1]*Math.cos(a)+v[1]*Math.sin(a))*R,c[2]+(u[2]*Math.cos(a)+v[2]*Math.sin(a))*R],w,col);}
[0.35,0.65,0.95].forEach(function(f){
for(i=0;i<4;i++){
var a0=i/4*PI/2,a1=(i+1)/4*PI/2,rr=R*f;
var p0=[c[0]+(u[0]*Math.cos(a0)+v[0]*Math.sin(a0))*rr,c[1]+(u[1]*Math.cos(a0)+v[1]*Math.sin(a0))*rr,c[2]+(u[2]*Math.cos(a0)+v[2]*Math.sin(a0))*rr];
var p1=[c[0]+(u[0]*Math.cos(a1)+v[0]*Math.sin(a1))*rr*0.92,c[1]+(u[1]*Math.cos(a1)+v[1]*Math.sin(a1))*rr*0.92,c[2]+(u[2]*Math.cos(a1)+v[2]*Math.sin(a1))*rr*0.92];
D.beam(p0,p1,w,col);
}
});
}



function garden(D,LB,season,targets,rng){
var GL=(TC.GardenGround&&TC.GardenGround.L)||{halfW:14,house:17,far: -36,top:1.8},HW=GL.halfW,HOUSE=GL.house,FAR=GL.far,TOP=GL.top;
var cols=season==='xmas'?XMAS_BULBS:HALLOWEEN_BULBS;

lights(LB,D,[-HW+0.05,TOP+0.02,HOUSE-3.6],[-HW+0.05,TOP+0.02,FAR+0.2],0.62,0.18,cols,0.085);
lights(LB,D,[HW-0.05,TOP+0.02,HOUSE-3.6],[HW-0.05,TOP+0.02,FAR+0.2],0.62,0.18,cols,0.085);
lights(LB,D,[-HW+0.3,TOP+0.02,FAR+0.08],[HW-0.3,TOP+0.02,FAR+0.08],0.45,0.2,cols,0.13);

lights(D,D,[-HW+0.3,TOP-0.22,FAR+0.1],[HW-0.3,TOP-0.22,FAR+0.1],0.16,0.24,season==='xmas'?['#D8262E','#F2C230','#2E8A44','#F4F2EC']:['#F08A24','#2A2430','#7A4AB8'],0.1);
lights(LB,D,[-HW,5.35,HOUSE-0.2],[HW,5.35,HOUSE-0.2],0.5,0.16,cols,0.085,true);
if(season==='xmas'){

var W='#F6F8FA',H=5.6,z=HOUSE;
D.slab([-HW-0.6,H+2.26,z+3],[HW+0.6,H+2.26,z+3],[HW+0.6,H-0.04,z-0.5],[-HW-0.6,H-0.04,z-0.5],0.05,W,'#E8EEF4');
[-1,1].forEach(function(s){
var x0=s*(HW+9);
D.slab([x0,7.46,HOUSE+3.5],[x0+s*12,7.46,HOUSE+3.5],[x0+s*12,5.36,HOUSE-1.4],[x0,5.36,HOUSE-1.4],0.05,W,'#E8EEF4');
});
for(var j=0;j<5;j++){var hx= -22+j*11;D.slab([hx-4.8,7.66,FAR-26],[hx+4.8,7.66,FAR-26],[hx+4.8,5.56,FAR-21.6],[hx-4.8,5.56,FAR-21.6],0.05,W,'#E8EEF4');}
D.slab([-3.1,3.96,FAR-4.15],[-HW+0.3,3.96,FAR-4.15],[-HW+0.3,2.86,FAR-0.6],[-3.1,2.86,FAR-0.6],0.05,W,'#E8EEF4');
D.slab([-HW+0.3,3.96,FAR-4.15],[-3.1,3.96,FAR-4.15],[-3.1,2.86,FAR-7.7],[-HW+0.3,2.86,FAR-7.7],0.05,W,'#E8EEF4');
D.slab([-HW-7.3,7.66,-30],[-HW-7.3,7.66,-9],[-HW-2.3,5.16,-9],[-HW-2.3,5.16,-30],0.05,W,'#E8EEF4');
D.box(-HW-0.28,TOP,FAR,-HW+0.05,TOP+0.045,HOUSE,W,'b');
D.box(HW-0.06,TOP,FAR,HW+0.06,TOP+0.04,HOUSE,W,'b');
D.box(-HW,TOP,FAR-0.06,HW,TOP+0.04,FAR+0.06,W,'b');

tree(D,LB,9.5,FAR-3.4,6.2,rng,true);
tree(D,LB,-8.5,FAR-11.5,7.2,rng,true);
tree(D,LB,HW+4.5,-8,4.6,rng,true);
presents(D,9.5,FAR-1.4,4,rng);

wreath(D,[-1.6,1.55,HOUSE-0.04],0.26,PI);
star(LB,[-4.5,1.75,HOUSE-0.1],0.26,PI,'#FFD23A');
star(LB,[4.2,1.7,HOUSE-0.1],0.3,PI,'#FF6A6A');
star(LB,[-4.5,4.2,HOUSE-0.1],0.22,PI,'#F4F2EC');
star(LB,[3.0,4.2,HOUSE-0.1],0.22,PI,'#FFD23A');
}else{

pumpkin(D,LB,-2.6,0,HOUSE-0.35,0.24,PI,true);
pumpkin(D,LB,-0.55,0,HOUSE-0.35,0.2,PI,true);
pumpkin(D,LB,4.2,1.16,HOUSE-0.18,0.15,PI,true);
[[-6,3.3],[1.4,3.9],[6.2,3.0],[-9.5,2.4]].forEach(function(p,i){bat(D,[p[0],p[1],HOUSE-0.01],0.32+(i%2)*0.08,PI);});
[[-10.5,1.05],[-7,1.3],[-4.6,0.95],[4.8,1.2],[7.6,0.95],[11,1.25]].forEach(function(p,i){bat(D,[p[0],p[1],FAR+0.06],0.6+(i%2)*0.12,0,i%3?'#24202A':'#4A2A6A');});

[[-12.2,FAR+0.62],[-8.3,FAR+0.6],[5.6,FAR+0.62],[12.0,FAR+0.6],[-HW+0.62,FAR+5.5],[HW-0.62,FAR+7.5]].forEach(function(p,i){pumpkin(D,LB,p[0],0,p[1],0.44+(i%2)*0.08,0.15*(i-2),true);});
web(D,[-HW+0.3,TOP,FAR+0.06],[1,0,0],[0,-1,0],0.9);
web(D,[HW-0.06,TOP,FAR+0.3],[0,0,1],[0,-1,0],0.9);
}
reskin(D,LB,season,targets,rng);
}


function reskin(D,LB,season,targets,rng){
(targets||[]).forEach(function(t){
if(!t)return;
D.frame(t.x,0,t.z,t.yaw||0);LB.frame(t.x,0,t.z,t.yaw||0);
var x=season==='xmas',k=t.kind;
if(k==='gnome'){
if(x){D.cyl(0,0.27,0,0.1,0.1,0.04,8,'#F4F2EC',true,false);D.geo(geoOf('ball'),'#F4F2EC',mtx(0,t.h+0.01,0,0.04,0.04,0.04));}
else{D.cyl(0,0.27,0,0.17,0.17,0.015,10,'#4E2A78',true,true);D.cyl(0,0.28,0,0.095,0.02,t.h-0.26,8,'#4E2A78',false,false);}
}else if(k==='shed'||k==='kennel'||k==='coop'){
var y=k==='shed'?t.h-0.3:k==='coop'?t.h-0.04:t.h-0.35;
lights(LB,D,[-t.w/2-0.05,y,t.d/2+0.08],[t.w/2+0.05,y,t.d/2+0.08],0.22,0.06,x?XMAS_BULBS:HALLOWEEN_BULBS,0.06);
if(k==='kennel'){if(x)wreath(D,[0,0.78,t.d/2+0.01],0.13,0);else bat(D,[0,0.8,t.d/2+0.01],0.18,0);}
if(k==='shed'&& !x)web(D,[-t.w/2+0.02,t.h-0.3,t.d/2+0.03],[1,0,0],[0,-1,0],0.5);
}else if(k==='basket'){
if(x)presents(D,0,0,3,rng,t.h-0.2);else{pumpkin(D,LB,-0.12,t.h-0.24,0,0.13,0,false);pumpkin(D,LB,0.14,t.h-0.24,0.04,0.11,0,false);}
}else if(k==='barrow'){
if(x)presents(D,0,0,3,rng,t.h-0.3);else{pumpkin(D,LB,0,t.h-0.32,-0.1,0.18,0,false);pumpkin(D,LB,0.08,t.h-0.32,0.22,0.13,0,false);}
}else if(k==='veg'){
if(!x)for(var i=0;i<4;i++)pumpkin(D,LB,-t.w/2+0.45+i*(t.w-0.9)/3,t.h-0.02,(i%2?0.35: -0.3),0.2+(i%2)*0.05,0.3*i,false);
else presents(D,0,0,2,rng,t.h);
}else if(k==='tramp'){
D.geo(geoOf('ring'),x?'#D8B23A':'#F08A24',mtx(0,t.h+0.03,0,t.r-0.03,t.r-0.03,1.4,PI/2,0));
}else if(k==='line'){
var lw=Math.max(t.w,t.d),ax=t.w>=t.d;
lights(LB,D,ax?[-lw/2,t.h+0.12,0]:[0,t.h+0.12,-lw/2],ax?[lw/2,t.h+0.12,0]:[0,t.h+0.12,lw/2],0.25,0.05,x?XMAS_BULBS:HALLOWEEN_BULBS,0.06);
}else if(k==='charpai'){
if(x)presents(D,0,0,3,rng,t.h-0.04);else pumpkin(D,LB,0.4,t.h-0.04,0,0.18,0,true);
}else if(k==='tank'){
D.cyl(0,t.h*0.55,0,t.r+0.02,t.r+0.02,0.12,14,x?'#C8262E':'#F08A24',false,false);
}
D.identity();LB.identity();
});
}

function roof(D,LB,season,targets,rng){
var T=TC.TerraceGround,GL=(T&&T.L)||{halfW:14,house:17,far: -36,top:1.2},ST=(T&&T.STAIR)||{x: -12.3,z: -16,w:3.2,d:2.8,h:2.7};
var HW=GL.halfW,HOUSE=GL.house,FAR=GL.far,TOP=GL.top,x=season==='xmas',cols=x?XMAS_BULBS:HALLOWEEN_BULBS;
lights(LB,D,[-HW,TOP+0.08,HOUSE-0.4],[-HW,TOP+0.08,FAR+0.3],0.6,0.14,cols,0.085);
lights(LB,D,[HW,TOP+0.08,HOUSE-0.4],[HW,TOP+0.08,FAR+0.3],0.6,0.14,cols,0.085);
lights(LB,D,[-HW+0.3,TOP+0.08,FAR+0.02],[HW-0.3,TOP+0.08,FAR+0.02],0.45,0.16,cols,0.13);
lights(D,D,[-HW+0.3,TOP-0.2,FAR+0.06],[HW-0.3,TOP-0.2,FAR+0.06],0.16,0.2,x?['#D8262E','#F2C230','#2E8A44','#F4F2EC']:['#F08A24','#2A2430','#7A4AB8'],0.1);
var x1=ST.x+ST.w/2,z0=ST.z-ST.d/2,z1=ST.z+ST.d/2;
lights(LB,D,[x1+0.08,ST.h-0.06,z0-0.06],[x1+0.08,ST.h-0.06,z1+0.06],0.25,0.08,cols,0.07);
if(x){


lantern(D,LB,[x1+0.38,1.72,ST.z+0.95],0.26,PI/2,'#FFD23A',0.25);
var xs=HW+7.6;
[[-30,4.6,'#FF5A5A'],[-18,7.6,'#FFD23A'],[-7,4.6,'#7FD8FF'],[3,7.6,'#FF8AD8'],[14,4.6,'#FFD23A']].forEach(function(p){lantern(D,LB,[xs-0.55,p[1],p[0]],0.5,-PI/2,p[2],0.4);});
for(var i=0;i<6;i++){
var hx= -30+i*10.5,hh=[3.2,6.5,2.2,9.5,4.5,7.2][i],zf=FAR-10.5;
lights(LB,D,[hx-4.7,hh+0.04,zf+0.06],[hx+4.7,hh+0.04,zf+0.06],0.55,0.2,XMAS_BULBS,0.14);
if(hh>4)lantern(D,LB,[hx+(i%2? -2.2:2.2),hh-1.6,zf+0.9],0.85,0,['#FF5A5A','#FFD23A','#7FD8FF','#FF8AD8'][i%4],0.3);
}
[-20,-12,-4].forEach(function(z){lights(LB,D,[HW+0.8,6.4,z],[xs,7.4,z+1.5],0.5,0.3,XMAS_BULBS,0.12,true);});

tree(D,LB,-HW-4.5,2.5,2.6,rng,true);
presents(D,-HW-4.5,3.4,3,rng);
}else{

[[ST.z-0.6,1.6],[ST.z+0.9,2.45],[ST.z-1.0,2.35]].forEach(function(p,i){bat(D,[x1+0.01,p[1],p[0]],0.3+(i%2)*0.06,PI/2);});
pumpkin(D,LB,x1+0.22,2.28,ST.z-0.1,0.16,PI/2,true);
pumpkin(D,LB,x1+0.22,2.28,ST.z+0.45,0.13,PI/2,true);
}
reskin(D,LB,season,targets,rng);
}



function hall(D,LB,season,h,rng){
var HG=TC.HallwayGround,M=(HG&&HG.M)||{back:17.8,end: -16,far: -21},W=h.halfW,Y=h.ceil,x=season==='xmas';
var sa=h.id==='colony'||h.nation==='IND',cols=x?XMAS_BULBS:HALLOWEEN_BULBS;

function clear(side,z){
for(var i=0;i<h.items.length;i++){var it=h.items[i];if(it.side===side&&it.h>2.2&&z>it.z0-0.3&&z<it.z1+0.3)return false;}
return true;
}
[-1,1].forEach(function(s){
var xw=s*(W-0.035),a=null;
for(var z=M.back-0.6;z>=M.end+0.2;z-=0.4){
var ok=clear(s,z);
if(ok&& !a)a=z;
if((!ok||z-0.4<M.end+0.2)&&a!==null){lights(LB,D,[xw,Y-0.13,a],[xw,Y-0.13,ok?z:z+0.4],0.32,0.12,cols,0.045,true);a=null;}
}
});

var spots=[[-1,7.5],[1,5.5],[-1,-0.5],[1,-2.5],[-1,-8.5],[1,-10.5]];
spots.forEach(function(p,i){
if(!clear(p[0],p[1]))return;
var c=[p[0]*(W-0.01),2.55+(i%2)*0.12,p[1]],yaw=p[0]<0?PI/2: -PI/2;
if(x)star(LB,[c[0]-p[0]*0.01,c[1],c[2]],0.17,yaw,['#FFD23A','#FF6A6A','#F4F2EC','#7FD8FF'][i%4]);
else if(!sa||i%2===0)bat(D,c,0.22+(i%3)*0.04,yaw);
});
var d0=h.door[0],d1=h.door[1],dc=(d0+d1)/2;
if(x){
if(sa)lantern(D,LB,[dc,1.78,M.end-0.55],0.3,0,'#FFD23A',0.95);
else wreath(D,[dc,2.64,M.end+0.03],0.22,0);

var tx= -(W-0.75);
tree(D,LB,tx,M.end-0.85,sa?1.3:1.5,rng,true);
presents(D,tx+0.35,M.end-0.45,3,rng);
}else{
web(D,[-W+0.02,Y-0.02,M.end+0.02],[1,0,0],[0,-1,0],0.55);
if(!sa)web(D,[W-0.02,Y-0.02,M.end+0.02],[-1,0,0],[0,-1,0],0.55);
pumpkin(D,LB,d0+0.18,0,M.end-0.4,0.18,0,true);
if(!sa)pumpkin(D,LB,d1-0.16,0,M.end-0.45,0.15,-0.2,true);
}
}


var DIWALI_BULBS=['#FFC23A','#FFE9A8','#FF8A2A','#FFD23A','#FF6A7A'];
var EID_BULBS=['#FFFFFF','#FFE9A8','#7CF0A0','#FFD23A','#DFF4FF'];
var MARIGOLD=['#FF9A1A','#FFC21F','#F07A10','#FFB01F'];
var GULAL=['#FF3D8B','#2EC24A','#FFD21F','#2A7BFF','#FF7A1A','#9A3CFF'];
var KANDIL=['#FF8A2A','#E8364A','#FFC21F','#FF5AA8','#3AA8E8'];

function diya(D,LB,x,y,z,s){
D.cyl(x,y,z,s*0.55,s,s*0.42,6,'#B4522A',true,false);
LB.cyl(x,y+s*0.42,z,s*0.3,0,s*1.05,4,'#FFB52E',false,true);
LIVE.stats.bulbs++;
}

function marigolds(D,a,b,step,sag,size){
var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.sqrt(dx*dx+dy*dy+dz*dz),n=Math.max(1,Math.round(len/step)),hook=1.6,s=size/2;
for(var i=0;i<=n;i++){
var t=i/n,ph=((t*len)%hook)/hook,p=[a[0]+dx*t,a[1]+dy*t-sag*Math.sin(ph*PI),a[2]+dz*t];
D.box(p[0]-s,p[1]-s,p[2]-s,p[0]+s,p[1]+s,p[2]+s,MARIGOLD[i%MARIGOLD.length],'b');
}
}

function toran(D,a,b,drops,yaw){
marigolds(D,a,b,0.09,0,0.08);
for(var i=0;i<=drops;i++){
var t=i/drops,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],l=i%2?0.16:0.24;
marigolds(D,[p[0],p[1]-0.08,p[2]],[p[0],p[1]-l,p[2]],0.08,0,0.07);
D.panel(p[0],p[1]-l-0.08,p[2],0.07,0.1,yaw,'#3E8A30',0.01);
}
}

function kandil(D,LB,c,r,col,cord){
var x=c[0],y=c[1],z=c[2],dk=shadeHex(col,0.8);
LB.cyl(x,y-r*0.5,z,r,r,r,6,col,false,false);
LB.cyl(x,y+r*0.5,z,r,r*0.22,r*0.5,6,dk,true,false);
LB.cyl(x,y-r,z,r*0.22,r,r*0.5,6,dk,false,true);
D.cyl(x,y-r*0.08,z,r*1.03,r*1.03,r*0.16,6,'#E8B83A',false,false);
for(var i=0;i<3;i++){
var a=i*TAU/3+0.3;
D.panel(x+Math.sin(a)*r*0.2,y-r*1.55,z+Math.cos(a)*r*0.2,r*0.14,r*1.0,a,i%2?'#FFD23A':col,0);
D.panel(x+Math.sin(a)*r*0.2,y-r*1.55,z+Math.cos(a)*r*0.2,r*0.14,r*1.0,a+PI,i%2?'#FFD23A':col,0);
}
if(cord)D.beam([x,y+r*0.95,z],[x,y+r*0.95+cord,z],0.012,'#3A3A36');
LIVE.stats.bulbs++;
}

function band(B,r0,r1,seg,col,y){
for(var i=0;i<seg;i++){
var a0=i/seg*TAU,a1=(i+1)/seg*TAU;
if(r0>0)B.quadH([Math.sin(a0)*r0,y,Math.cos(a0)*r0],[Math.sin(a1)*r0,y,Math.cos(a1)*r0],[Math.sin(a1)*r1,y,Math.cos(a1)*r1],[Math.sin(a0)*r1,y,Math.cos(a0)*r1],col,[0,1,0]);
else B.triH([0,y,0],[Math.sin(a0)*r1,y,Math.cos(a0)*r1],[Math.sin(a1)*r1,y,Math.cos(a1)*r1],col,[0,1,0]);
}
}

function rangoli(D,x,z,r,y0){
var y=0.004;
D.frame(x,y0||0,z,0);
band(D,0,r*0.16,10,'#FFD21F',y);
band(D,r*0.16,r*0.3,14,'#E0218A',y);
band(D,r*0.3,r*0.4,16,'#F4F2EC',y);
for(var i=0;i<8;i++){
var a=i/8*TAU,b=a+TAU/16,w=TAU/22;
D.triH([Math.sin(a-w)*r*0.4,y,Math.cos(a-w)*r*0.4],[Math.sin(a+w)*r*0.4,y,Math.cos(a+w)*r*0.4],[Math.sin(a)*r*0.78,y,Math.cos(a)*r*0.78],i%2?'#FF7A1A':'#2EA84A',[0,1,0]);
D.triH([Math.sin(b-w)*r*0.62,y+0.001,Math.cos(b-w)*r*0.62],[Math.sin(b+w)*r*0.62,y+0.001,Math.cos(b+w)*r*0.62],[Math.sin(b)*r,y+0.001,Math.cos(b)*r],i%2?'#2A7BFF':'#FFD21F',[0,1,0]);
}
band(D,r*0.92,r,24,'#F4F2EC',y-0.001);
D.identity();
}


function blob(B,c,u,v,n,r,col,rng){
var k=10,pts=[],i,o=[c[0]+n[0]*0.008,c[1]+n[1]*0.008,c[2]+n[2]*0.008];
function at(cc,a,rr){return[cc[0]+(u[0]*Math.cos(a)+v[0]*Math.sin(a))*rr,cc[1]+(u[1]*Math.cos(a)+v[1]*Math.sin(a))*rr,cc[2]+(u[2]*Math.cos(a)+v[2]*Math.sin(a))*rr];}
for(i=0;i<k;i++)pts.push(at(o,i/k*TAU,r*(0.62+rng()*0.5)));
for(i=0;i<k;i++)B.triH(o,pts[i],pts[(i+1)%k],col,n);
for(var j=0;j<2;j++){
var q=at(o,rng()*TAU,r*(1.15+rng()*0.4)),rr=r*(0.12+rng()*0.1);
for(i=0;i<5;i++)B.triH(q,at(q,i/5*TAU,rr),at(q,(i+1)/5*TAU,rr),col,n);
}
}
function blobWall(B,c,yaw,r,col,rng){var n=[Math.sin(yaw),0,Math.cos(yaw)];blob(B,c,[Math.cos(yaw),0,-Math.sin(yaw)],[0,1,0],n,r,col,rng);}
function blobFloor(B,x,y,z,r,col,rng){blob(B,[x,y,z],[1,0,0],[0,0,1],[0,1,0],r,col,rng);}

function crescent(LB,c,R,yaw,col){
var ux=Math.cos(yaw),uz= -Math.sin(yaw),n=[Math.sin(yaw),0,Math.cos(yaw)],m=[-n[0],0,-n[2]],a0=0.95,a1=TAU-0.95,k=14,W=R*0.46,tilt=0.45;
function P(a,rr){var b=a+tilt;return[c[0]+ux*Math.cos(b)*rr,c[1]+Math.sin(b)*rr,c[2]+uz*Math.cos(b)*rr];}
for(var i=0;i<k;i++){
var ta=a0+(a1-a0)*i/k,tb=a0+(a1-a0)*(i+1)/k;
var wa=W*Math.sin(PI*i/k),wb=W*Math.sin(PI*(i+1)/k);
var o0=P(ta,R),o1=P(tb,R),i0=P(ta,R-wa),i1=P(tb,R-wb);
LB.triH(o0,o1,i1,col,n);LB.triH(o0,i1,i0,col,n);
LB.triH(o0,i1,o1,col,m);LB.triH(o0,i0,i1,col,m);
}
star(LB,P(0,R*0.42),R*0.3,yaw,col,0.2);
LIVE.stats.bulbs++;
}

function curtain(LB,D,x0,x1,ytop,ybot,z,step,cols){
for(var x=x0,i=0;x<=x1+1e-6;x+=step,i++)lights(LB,D,[x,ytop,z],[x,ybot+(i%2?0.35:0),z],0.5,0,cols,0.08);
}

function thali(D,x,y,z,r){D.cyl(x,y,z,r*0.92,r,0.025,12,'#C9CDD3',true,true);}
function gulalThali(D,x,y,z,r){
thali(D,x,y,z,r);
for(var i=0;i<5;i++){var a=i/5*TAU,px=i===4?x:x+Math.sin(a)*r*0.55,pz=i===4?z:z+Math.cos(a)*r*0.55;D.cyl(px,y+0.025,pz,r*0.24,0.005,r*0.2,6,GULAL[i],false,false);}
}

function mithai(D,x,y,z,r){
thali(D,x,y,z,r);
var b=r*0.16;
for(var i=0;i<6;i++){var a=i/6*TAU;D.geo(geoOf('ball'),'#F2A21F',mtx(x+Math.sin(a)*r*0.58,y+0.025+b,z+Math.cos(a)*r*0.58,b,b,b));}
D.box(x-b*1.6,y+0.025,z-b,x,y+0.025+b*0.8,z+b,'#F4EBD0','b','#E6E8EC');
D.box(x+0.01,y+0.025,z-b,x+b*1.6,y+0.025+b*0.8,z+b,'#F0B8C8','b','#E6E8EC');
}

function sewaiyan(D,x,y,z,r){
D.cyl(x,y,z,r*0.62,r,r*0.62,10,'#C9CDD3',false,true);
D.cyl(x,y+r*0.56,z,r*0.96,r*0.96,0.012,10,'#EAD49A',true,false);
for(var i=0;i<5;i++){var a=i*1.3,q=r*0.5,s=r*0.09;D.box(x+Math.sin(a)*q-s,y+r*0.57,z+Math.cos(a)*q-s,x+Math.sin(a)*q+s,y+r*0.57+s,z+Math.cos(a)*q+s,i%2?'#8AB84A':'#B07A48','b');}
}
function bulbsFor(season){return season==='eid'?EID_BULBS:DIWALI_BULBS;}


function festive(D,LB,season,o,rng){
if(o.place==='garden')festGarden(D,LB,season,rng);
else if(o.place==='roof')festRoof(D,LB,season,rng);
else festHall(D,LB,season,o.home,rng);
if(o.place!=='hall')festReskin(D,LB,season,o.targets,rng);
}

function festGarden(D,LB,season,rng){
var GL=(TC.GardenGround&&TC.GardenGround.L)||{halfW:14,house:17,far: -36,top:1.8},HW=GL.halfW,HOUSE=GL.house,FAR=GL.far,TOP=GL.top,i;
if(season==='holi'){


[-12.4,-10.4,-8.2,-6.0,-4.0,4.0,6.1,8.3,10.5,12.5].forEach(function(x,k){blobWall(D,[x,0.7+(k*0.37)%0.6,FAR+0.06],0,0.44+(k%3)*0.1,GULAL[k%GULAL.length],rng);});
[-1,1].forEach(function(s,q){
for(var z=HOUSE-2.5,k=0;z>FAR+3;z-=4.6,k++)blobWall(D,[s*(HW-0.06),0.6+((k+q)*0.43)%0.8,z],-s*PI/2,0.38+(k%2)*0.12,GULAL[(k+q*3)%GULAL.length],rng);
});
[[-4.2,0.6],[-3.0,1.1],[2.4,0.5],[3.4,1.0],[5.6,0.7]].forEach(function(p,k){blobWall(D,[p[0],p[1],HOUSE-0.01],PI,0.22+(k%2)*0.06,GULAL[(k+2)%GULAL.length],rng);});
[[-3.4,16.66],[-0.4,16.72],[2.2,16.64],[4.8,16.68]].forEach(function(p,k){blobFloor(D,p[0],0.002,p[1],0.18,GULAL[(k+4)%GULAL.length],rng);});
gulalThali(D,-1.0,0.02,HOUSE-0.45,0.24);
gulalThali(D,0.0,0.02,HOUSE-0.4,0.2);
return;
}
var cols=bulbsFor(season);

lights(LB,D,[-HW+0.05,TOP+0.02,HOUSE-3.6],[-HW+0.05,TOP+0.02,FAR+0.2],0.62,0.18,cols,0.085);
lights(LB,D,[HW-0.05,TOP+0.02,HOUSE-3.6],[HW-0.05,TOP+0.02,FAR+0.2],0.62,0.18,cols,0.085);
lights(LB,D,[-HW+0.3,TOP+0.02,FAR+0.08],[HW-0.3,TOP+0.02,FAR+0.08],0.45,0.2,cols,0.13);
lights(LB,D,[-HW,5.35,HOUSE-0.2],[HW,5.35,HOUSE-0.2],0.5,0.16,cols,0.085,true);

for(i=1;i<=3;i++){var hx= -22+i*11;curtain(LB,D,hx-4.2,hx+4.2,5.45,3.4,FAR-21.45,0.84,cols);}
if(season==='diwali'){
marigolds(D,[-HW+0.3,TOP-0.22,FAR+0.1],[HW-0.3,TOP-0.22,FAR+0.1],0.15,0.24,0.1);

toran(D,[-2.2,2.2,HOUSE-0.06],[-1.0,2.2,HOUSE-0.06],6,PI);
rangoli(D,-1.6,HOUSE-0.48,0.3,0);
[[-2.05,16.52],[-1.15,16.52],[-2.35,16.75],[-0.85,16.75],[-3.0,16.7],[-0.2,16.7],[0.4,16.7]].forEach(function(p){diya(D,LB,p[0],0.01,p[1],0.09);});
for(i=0;i<5;i++)diya(D,LB,3.6+i*0.3,1.16,HOUSE-0.16,0.07);
kandil(D,LB,[-1.6,4.65,HOUSE-0.45],0.24,'#FF8A2A',0.42);
kandil(D,LB,[4.2,4.65,HOUSE-0.45],0.22,'#E8364A',0.42);
[[-11,'#FFC21F'],[-6.5,'#E8364A'],[6.5,'#FF5AA8'],[11,'#FF8A2A']].forEach(function(k){kandil(D,LB,[k[0],TOP-0.42,FAR+0.3],0.22,k[1],0.12);D.beam([k[0],TOP-0.08,FAR+0.3],[k[0],TOP+0.02,FAR+0.05],0.015,'#3A3A36');});
kandil(D,LB,[-9.5,4.9,FAR-21.3],0.45,'#FFC21F',0.3);
kandil(D,LB,[12.5,4.9,FAR-21.3],0.45,'#FF5AA8',0.3);
}else{

[[-4.5,1.75,0.24],[4.2,1.7,0.27],[-4.5,4.2,0.2],[3.0,4.2,0.2],[0,4.75,0.34]].forEach(function(p){crescent(LB,[p[0],p[1],HOUSE-0.1],p[2],PI,'#FFD23A');});
[[-11.5,1.05],[-7,1.15],[7,1.15],[11.5,1.05]].forEach(function(p,k){crescent(LB,[p[0],p[1],FAR+0.1],0.46,0,k%2?'#FFD23A':'#FFE9A8');});
}
}

function festRoof(D,LB,season,rng){
var T=TC.TerraceGround,GL=(T&&T.L)||{halfW:14,house:17,far: -36,top:1.2},ST=(T&&T.STAIR)||{x: -12.3,z: -16,w:3.2,d:2.8,h:2.7};
var HW=GL.halfW,HOUSE=GL.house,FAR=GL.far,TOP=GL.top,i,z,x,HH=[3.2,6.5,2.2,9.5,4.5,7.2];
var x1=ST.x+ST.w/2,z0=ST.z-ST.d/2,z1=ST.z+ST.d/2,xs=HW+7.6;
if(season==='holi'){

[-1,1].forEach(function(s,q){
for(var zz=HOUSE-2,k=0;zz>FAR+2;zz-=2.8,k++)blobWall(D,[s*HW,0.5+((k+q)*0.23)%0.25,zz],-s*PI/2,0.3+(k%3)*0.06,GULAL[(k+q*2)%GULAL.length],rng);
});
[-12.6,-10.8,-9,-7.2,-5.4,-3.8,3.8,5.4,7.2,9,10.8,12.6].forEach(function(px,k){blobWall(D,[px,0.52+(k%3)*0.08,FAR],0,0.32+(k%2)*0.06,GULAL[k%GULAL.length],rng);});
[[ST.z-0.9,0.6],[ST.z+1.0,1.6],[ST.z-0.3,1.9]].forEach(function(p,k){blobWall(D,[x1,p[1],p[0]],PI/2,0.22,GULAL[(k+1)%GULAL.length],rng);});
blobWall(D,[ST.x+0.6,0.8,z1],0,0.28,GULAL[4],rng);
[[x1+0.32,ST.z-0.7],[x1+0.36,ST.z+0.5],[x1+0.28,ST.z+1.3]].forEach(function(p,k){blobFloor(D,p[0],0.003,p[1],0.16,GULAL[(k+3)%GULAL.length],rng);});
gulalThali(D,x1+0.4,0.01,ST.z-0.05,0.22);

[[-24,3.2],[-12,6.2],[0,3.2],[9,6.2]].forEach(function(p,k){blobWall(D,[xs-0.5,p[1],p[0]],-PI/2,0.5,GULAL[k%GULAL.length],rng);});
return;
}
var cols=bulbsFor(season);
lights(LB,D,[-HW,TOP+0.08,HOUSE-0.4],[-HW,TOP+0.08,FAR+0.3],0.6,0.14,cols,0.085);
lights(LB,D,[HW,TOP+0.08,HOUSE-0.4],[HW,TOP+0.08,FAR+0.3],0.6,0.14,cols,0.085);
lights(LB,D,[-HW+0.3,TOP+0.08,FAR+0.02],[HW-0.3,TOP+0.08,FAR+0.02],0.45,0.16,cols,0.13);
lights(LB,D,[x1+0.08,ST.h-0.06,z0-0.06],[x1+0.08,ST.h-0.06,z1+0.06],0.25,0.08,cols,0.07);
[-20,-12,-4].forEach(function(zz){lights(LB,D,[HW+0.8,6.4,zz],[xs,7.4,zz+1.5],0.5,0.3,cols,0.12,true);});
for(i=0;i<6;i++){
var hx= -30+i*10.5,hh=HH[i],zf=FAR-10.5;
lights(LB,D,[hx-4.7,hh+0.04,zf+0.06],[hx+4.7,hh+0.04,zf+0.06],0.55,0.2,cols,0.14);
if(hh>4)curtain(LB,D,hx-4.0,hx+4.0,hh-0.1,hh-2.6,zf+0.1,1.6,cols);
}
if(season==='diwali'){


for(z=HOUSE-1.5;z>FAR+1;z-=3.0){diya(D,LB,-HW-0.11,TOP,z,0.13);diya(D,LB,HW+0.11,TOP,z,0.13);}
for(x= -HW+1;x<HW-0.5;x+=3.0)diya(D,LB,x,TOP,FAR-0.11,0.13);
marigolds(D,[-HW+0.3,TOP-0.2,FAR+0.06],[HW-0.3,TOP-0.2,FAR+0.06],0.3,0.2,0.13);
toran(D,[x1+0.06,2.16,ST.z-0.22],[x1+0.06,2.16,ST.z+0.82],5,PI/2);
rangoli(D,x1+0.38,ST.z+0.3,0.27,0);
[[0.08,0.3],[0.66,0.3],[0.38,-0.02],[0.38,0.62]].forEach(function(p){diya(D,LB,x1+p[0],0.01,ST.z+p[1],0.07);});
kandil(D,LB,[x1+0.3,1.86,ST.z+1.2],0.17,'#FF8A2A',0.24);
[[-30,4.6],[-18,7.6],[-7,4.6],[3,7.6],[14,4.6]].forEach(function(p,k){kandil(D,LB,[xs-0.6,p[1],p[0]],0.42,KANDIL[k%KANDIL.length],0.4);});
[1,3,5].forEach(function(k){kandil(D,LB,[-30+k*10.5+(k%2? -2.2:2.2),HH[k]-1.7,FAR-9.7],0.85,KANDIL[(k+2)%KANDIL.length],0.3);});
}else{

crescent(LB,[ST.x+0.9,2.0,z1+0.02],0.3,0,'#FFD23A');
crescent(LB,[x1+0.03,2.45,ST.z+0.3],0.18,PI/2,'#FFE9A8');
[[-30,4.6],[-18,7.6],[-7,4.6],[3,7.6],[14,4.6]].forEach(function(p){crescent(LB,[xs-0.6,p[1],p[0]],0.5,-PI/2,'#FFD23A');});
[1,3,5].forEach(function(k){crescent(LB,[-30+k*10.5+(k%2? -2.2:2.2),HH[k]-1.4,FAR-10.3],0.85,0,k===3?'#FFE9A8':'#FFD23A');});
}
}

function festHall(D,LB,season,h,rng){
var HG=TC.HallwayGround,M=(HG&&HG.M)||{back:17.8,end: -16,far: -21},W=h.halfW,Y=h.ceil;
var d0=h.door[0],d1=h.door[1],dc=(d0+d1)/2;
function clear(side,z){
for(var i=0;i<h.items.length;i++){var it=h.items[i];if(it.side===side&&it.h>2.2&&z>it.z0-0.3&&z<it.z1+0.3)return false;}
return true;
}

var tx= -(W-0.7),tz=M.end-0.75;
function table(){D.box(tx-0.32,0,tz-0.22,tx+0.32,0.4,tz+0.22,'#7A5236','b');return 0.4;}
if(season==='holi'){
gulalThali(D,tx,table(),tz,0.2);
[[dc-0.3,M.end-0.5],[dc+0.35,M.end-1.1],[dc-0.1,M.end-1.8],[d1+0.4,M.end-0.6]].forEach(function(p,k){blobFloor(D,p[0],0.003,p[1],0.24,GULAL[k%GULAL.length],rng);});
blobWall(D,[dc+0.6,1.1,M.far+0.02],0,0.3,GULAL[4],rng);
blobWall(D,[dc-0.7,0.7,M.far+0.02],0,0.25,GULAL[5],rng);
return;
}
var cols=bulbsFor(season);
[-1,1].forEach(function(s){
var xw=s*(W-0.035),a=null;
for(var z=M.back-0.6;z>=M.end+0.2;z-=0.4){
var ok=clear(s,z);
if(ok&& !a)a=z;
if((!ok||z-0.4<M.end+0.2)&&a!==null){lights(LB,D,[xw,Y-0.13,a],[xw,Y-0.13,ok?z:z+0.4],0.32,0.12,cols,0.045,true);a=null;}
}
});
var spots=[[-1,7.5],[1,5.5],[-1,-0.5],[1,-2.5],[-1,-8.5],[1,-10.5]];
if(season==='diwali'){


spots.forEach(function(p){
if(!clear(p[0],p[1]))return;
var xw=p[0]*(W-0.05);
marigolds(D,[xw,Y-0.32,p[1]-0.5],[xw,Y-0.32,p[1]+0.5],0.1,0.18,0.08);
});

spots.forEach(function(p,i){if(i%2===0&&clear(p[0],p[1]-1.2))kandil(D,LB,[p[0]*(W-0.32),2.66,p[1]-1.2],0.13,KANDIL[i%KANDIL.length],Y-2.66-0.12);});
toran(D,[d0-0.05,2.3,M.end+0.05],[d1+0.05,2.3,M.end+0.05],6,0);
for(var x=d0+0.12;x<d1-0.05;x+=0.3)diya(D,LB,x,0.01,M.end-0.25,0.07);
rangoli(D,dc,M.end-1.15,0.4,0);
kandil(D,LB,[dc,1.9,M.end-0.55],0.18,'#FF8A2A',0.85);
mithai(D,tx,table(),tz,0.2);
}else{

spots.forEach(function(p,i){
if(!clear(p[0],p[1]))return;
var c=[p[0]*(W-0.36),2.62,p[1]];
crescent(LB,c,0.2,0,i%2?'#FFE9A8':'#FFD23A');
D.beam([c[0],c[1]+0.2,c[2]],[c[0],Y,c[2]],0.01,'#3A3A36');
});
crescent(LB,[dc,2.6,M.end+0.04],0.2,0,'#FFD23A');
var ey=table();
sewaiyan(D,tx-0.12,ey,tz,0.13);
mithai(D,tx+0.16,ey,tz+0.02,0.12);
}
}


function festReskin(D,LB,season,targets,rng){
var cols=bulbsFor(season);
(targets||[]).forEach(function(t){
if(!t)return;
D.frame(t.x,0,t.z,t.yaw||0);LB.frame(t.x,0,t.z,t.yaw||0);
var k=t.kind,i;
if(season==='holi'){
if(k==='bucket')D.cyl(0,t.h-0.07,0,t.r-0.03,t.r-0.03,0.012,12,'#E0408A',true,false);
else if(k==='charpai'){gulalThali(D,-0.4,t.h-0.04,0,0.22);mithai(D,0.35,t.h-0.04,0.05,0.18);}
else if(k==='basket'||k==='barrow')gulalThali(D,0,t.h-0.2,0,0.2);
else if(k==='tank'){for(i=0;i<4;i++){var a=i*TAU/4+0.5;blobWall(D,[Math.sin(a)*(t.r+0.01),0.5+(i%2)*0.5,Math.cos(a)*(t.r+0.01)],a,0.2,GULAL[i],rng);}}
else if(k==='shed'||k==='kennel'||k==='coop'){blobWall(D,[-t.w*0.2,Math.min(0.6,t.h*0.4),t.d/2],0,0.18,GULAL[0],rng);blobWall(D,[t.w*0.22,Math.min(0.9,t.h*0.6),t.d/2],0,0.15,GULAL[2],rng);}
else if(k==='gnome'){blobWall(D,[0.06,0.2,0.17],0.3,0.06,GULAL[0],rng);blobWall(D,[-0.06,0.3,0.16],-0.3,0.05,GULAL[1],rng);}
else if(k==='tramp')D.geo(geoOf('ring'),'#FF3D8B',mtx(0,t.h+0.03,0,t.r-0.03,t.r-0.03,1.4,PI/2,0));
}else if(k==='shed'||k==='kennel'||k==='coop'){
var y=k==='shed'?t.h-0.3:k==='coop'?t.h-0.04:t.h-0.35;
lights(LB,D,[-t.w/2-0.05,y,t.d/2+0.08],[t.w/2+0.05,y,t.d/2+0.08],0.22,0.06,cols,0.06);
if(k==='kennel'&&season==='diwali')diya(D,LB,0.3,0,t.d/2+0.12,0.07);
}else if(k==='line'){
var lw=Math.max(t.w,t.d),ax=t.w>=t.d;
lights(LB,D,ax?[-lw/2,t.h+0.12,0]:[0,t.h+0.12,-lw/2],ax?[lw/2,t.h+0.12,0]:[0,t.h+0.12,lw/2],0.25,0.05,cols,0.06);
}else if(k==='charpai'){
if(season==='diwali'){mithai(D,-0.35,t.h-0.04,0,0.22);diya(D,LB,0.3,t.h-0.04,-0.2,0.08);diya(D,LB,0.55,t.h-0.04,0.15,0.08);}
else{sewaiyan(D,-0.3,t.h-0.04,0,0.16);mithai(D,0.3,t.h-0.04,0.05,0.18);}
}else if(k==='tank'){
if(season==='diwali')for(i=0;i<28;i++){var g=i/28*TAU,gr=t.r+0.05,gs=0.045;D.box(Math.sin(g)*gr-gs,t.h*0.55-gs,Math.cos(g)*gr-gs,Math.sin(g)*gr+gs,t.h*0.55+gs,Math.cos(g)*gr+gs,MARIGOLD[i%4],'b');}
for(i=0;i<14;i++){var b=i/14*TAU,rr=t.r+0.04,s=0.05;LB.box(Math.sin(b)*rr-s,t.h*0.7-s,Math.cos(b)*rr-s,Math.sin(b)*rr+s,t.h*0.7+s,Math.cos(b)*rr+s,cols[i%cols.length],'');LIVE.stats.bulbs++;}
}else if((k==='basket'||k==='barrow')&&season==='diwali'){
mithai(D,0,t.h-0.2,0,0.2);
}else if(k==='veg'&&season==='diwali'){
for(i=0;i<5;i++)diya(D,LB,-t.w/2+0.3+i*(t.w-0.6)/4,t.h-0.02,-t.d/2+0.2,0.08);
}else if(k==='tramp'){
D.geo(geoOf('ring'),season==='diwali'?'#FF9A1A':'#E8C03A',mtx(0,t.h+0.03,0,t.r-0.03,t.r-0.03,1.4,PI/2,0));
}else if(k==='gnome'&&season==='diwali'){
diya(D,LB,0.16,0,0.16,0.06);
}
D.identity();LB.identity();
});
}



function flat(B){
var THREE=root.THREE,g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));
g.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3));
g.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3));
g.computeBoundingSphere();
return g;
}


S.dress=function(scene,o){
o=o||{};
var THREE=root.THREE,K=TC.Stadium&&TC.Stadium.kit,season=o.season===undefined?S.now():o.season;
if(!scene|| !THREE|| !K|| !K.Batch|| !known(season)){S.undress();return null;}
var key=[season,o.place,o.home&&o.home.id||'',(o.targets||[]).map(function(t){return t&&t.id+':'+t.x+':'+t.z;}).join(',')].join('|');
if(LIVE.group&&LIVE.key===key&&LIVE.group.parent===scene)return LIVE.group;
S.undress();
var t0=Date.now();
LIVE.stats={tris:0,draws:0,bulbs:0,ms:0};
var rng=rngOf(7+key.length),D=new K.Batch({jitter:0.03,rng:rng}),LB=new K.Batch({jitter:0});
try{
if(FEST[season]&&(o.place==='garden'||o.place==='roof'||(o.place==='hall'&&o.home)))festive(D,LB,season,o,rng);
else if(o.place==='garden')garden(D,LB,season,o.targets,rng);
else if(o.place==='roof')roof(D,LB,season,o.targets,rng);
else if(o.place==='hall'&&o.home)hall(D,LB,season,o.home,rng);
else return null;
}catch(e){if(root.console)console.warn('[TC.SeasonDress]',e);return null;}
var grp=new THREE.Group();
grp.name='season-dress';
if(D.count()){
var g1=flat(D),m1=new THREE.MeshLambertMaterial({vertexColors:true});
var me=new THREE.Mesh(g1,m1);me.name='season-decor';grp.add(me);
LIVE.geos.push(g1);LIVE.mats.push(m1);LIVE.stats.tris+=D.count();LIVE.stats.draws++;
}
if(LB.count()){
var g2=flat(LB),m2=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,toneMapped:false});
var ml=new THREE.Mesh(g2,m2);ml.name='season-lights';grp.add(ml);
LIVE.geos.push(g2);LIVE.mats.push(m2);LIVE.stats.tris+=LB.count();LIVE.stats.draws++;
}
scene.add(grp);
LIVE.stats.ms=Date.now()-t0;
LIVE.group=grp;LIVE.key=key;LIVE.scene=scene;
return grp;
};
S.undress=function(){
if(LIVE.group&&LIVE.group.parent)LIVE.group.parent.remove(LIVE.group);
LIVE.geos.forEach(function(g){try{g.dispose();}catch(e){}});
LIVE.mats.forEach(function(m){try{m.dispose();}catch(e){}});
LIVE.group=null;LIVE.key='';LIVE.geos=[];LIVE.mats=[];LIVE.scene=null;LIVE.stats={tris:0,draws:0,bulbs:0,ms:0};
};
S.live=function(){return LIVE.group;};
S.stats=function(){return{tris:LIVE.stats.tris,draws:LIVE.stats.draws,bulbs:LIVE.stats.bulbs,ms:LIVE.stats.ms||0};};
})(typeof window!=='undefined'?window:globalThis);
