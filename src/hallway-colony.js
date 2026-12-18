

















(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var HG=TC.HallwayGround;
if(!HG|| !HG.HOMES||HG.HOMES.colony)return;
var M=HG.M;
var HOME={
id:'colony',venue:'hall-colony',name:'THE FLAT IN THE COLONY',short:'THE COLONY',the:'the flat in the colony',nation:'IND',
who:'Your cousin',bowler:'YOUR COUSIN',when:'A monsoon afternoon.',ball:'tennis',
halfW:2.2,ceil:3.05,door:[-0.75,0.95],
walls:{leg:{n:1,name:'THE WALL'},off:{n:1,name:'THE WALL'}},back:{n:0,name:'THE FRONT DOOR'},
endZone:{n:4,name:'THE BALCONY DOOR',the:'the balcony door'},
items:[
{id:'cshoes',name:'THE SHOE RACK',the:'the shoe rack',n:1,side:1,z0:13.4,z1:15.0,d:0.34,h:0.78},
{id:'sofa',name:'THE SOFA',the:'the sofa',n:1,side: -1,z0: -4.4,z1: -1.6,d:0.85,h:0.82},
{id:'almirah',name:'THE ALMIRAH',the:'the almirah',n:2,side:1,z0: -6.6,z1: -5.5,d:0.58,h:1.95},
{id:'table',name:'THE DINING TABLE',the:'the dining table',n:2,x: -1.35,z: -10.6,r:0.62,h:0.76},
{id:'cooler',name:'THE COOLER',the:'the cooler',n:3,side:1,z0: -12.9,z1: -12.2,d:0.6,h:1.25}
],

fans:[{x:0,z:7.0,r:0.62,y:2.45}],
look:{wall:'#E6DCC2',wall2:'#D2C4A4',floor:'#E9E2D2',vein:'#B9B2A6',grout:'#CFC6B4',ceil:'#F6F3EA',skirt:'#C9BFAA',far:'#E9DFC6',tile:'#D9D3C6',roll:0.42},
field:[{id:'longOff',label:'Long-off',x:0.7,z: -19.2}]
};
HG.HOMES.colony=HOME;
HG.ORDER.unshift('colony');
HG.META[HOME.venue]={id:HOME.venue,name:'The flat in the colony',short:HOME.short,country:'IND',time:'day',kind:'school',cams:'hall',
capacity:4,level:'school',hall:'colony',ambience:['indoors'],pitch:{pace:0.4,spin:0.3,bounce:0.7,kind:'flat'},
blurb:'A front room in a flat. Mind the fan.',say:HOME.name+': a front room with a ceiling fan.'};
HG.COLONY=HOME;

if(!TC.Stadium|| !TC.Stadium.defineVenue||typeof document==='undefined')return;
var K=TC.Stadium.kit||null;
if(!K)return;
var PI=K.PI;
var P=(TC.Config&&TC.Config.PITCH)||{STRIKER_STUMPS_Z:10.06,BOWLER_STUMPS_Z: -10.06,STRIKER_CREASE_Z:8.84,BOWLER_CREASE_Z: -8.84};


function cv(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function shade(hex,k){
var n=parseInt(hex.slice(1),16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
function f(v){return Math.max(0,Math.min(255,Math.round(k>=0?v+(255-v)*k:v*(1+k))));}
return'rgb('+f(r)+','+f(g)+','+f(b)+')';
}

function tileCanvas(L,rnd){
var c=cv(256,256),g=c.getContext('2d'),i,j,k;
for(i=0;i<2;i++)for(j=0;j<2;j++){
var x0=i*128,y0=j*128;
g.fillStyle=shade(L.floor,(rnd()-0.5)*0.05);g.fillRect(x0,y0,128,128);
g.strokeStyle=L.vein;g.globalAlpha=0.35;g.lineWidth=1.5;
for(k=0;k<2;k++){
g.beginPath();var vx=x0+rnd()*128,vy=y0;
g.moveTo(vx,vy);
for(var s=0;s<6;s++){vx+=(rnd()-0.5)*40;vy+=128/6;g.lineTo(Math.max(x0,Math.min(x0+128,vx)),vy);}
g.stroke();
}
g.globalAlpha=0.12;g.fillStyle='#FFFFFF';g.fillRect(x0+10,y0+8,60,28);
g.globalAlpha=1;
}
g.fillStyle=L.grout;g.fillRect(0,0,256,2);g.fillRect(0,127,256,2);g.fillRect(0,0,2,256);g.fillRect(127,0,2,256);
return c;
}

function wallCanvas(L,rnd){
var c=cv(128,256),g=c.getContext('2d'),i;
g.fillStyle=L.wall;g.fillRect(0,0,128,256);
for(i=0;i<500;i++){g.fillStyle=i%2?'rgba(0,0,0,0.025)':'rgba(255,255,255,0.03)';g.fillRect(rnd()*128,rnd()*256,3,3);}
g.fillStyle=L.skirt;g.fillRect(0,244,128,12);
g.fillStyle='rgba(0,0,0,0.18)';g.fillRect(0,243,128,1);for(i=0;i<128;i+=64)g.fillRect(i,244,1,12);
return c;
}
function texOf(ctx,canvas,rx,ry){
var THREE=root.THREE,t=new THREE.CanvasTexture(canvas);
t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);
t.anisotropy=Math.min(4,ctx.aniso||1);
return ctx.tex(t);
}
function plane(ctx,a,b,c2,d,mat,name){
var THREE=root.THREE,g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute([a[0],a[1],a[2],b[0],b[1],b[2],c2[0],c2[1],c2[2],a[0],a[1],a[2],c2[0],c2[1],c2[2],d[0],d[1],d[2]],3));
g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));
g.computeVertexNormals();
var m=new THREE.Mesh(ctx.geom(g),mat);
m.name=name;m.receiveShadow=true;
ctx.group.add(m);
return m;
}


function shell(ctx,h){
var THREE=root.THREE,L=h.look,W=h.halfW,Y=h.ceil,rnd=ctx.rng,len=M.back-M.far,S=ctx.S,E=ctx.E;
var fm=ctx.mat(new THREE.MeshPhongMaterial({map:texOf(ctx,tileCanvas(L,rnd),2*W/1.2,(M.back-M.far)/1.2),specular:0x3a3a3a,shininess:40}));
plane(ctx,[-W,0.004,M.back],[W,0.004,M.back],[W,0.004,M.far],[-W,0.004,M.far],fm,'hall-floor');
var wm=ctx.mat(new THREE.MeshLambertMaterial({map:texOf(ctx,wallCanvas(L,rnd),len/1.2,1),emissive:new THREE.Color(L.wall).convertSRGBToLinear(),emissiveIntensity:0.16}));
plane(ctx,[-W,0,M.back],[-W,0,M.far],[-W,Y,M.far],[-W,Y,M.back],wm,'hall-wall-leg');
plane(ctx,[W,0,M.far],[W,0,M.back],[W,Y,M.back],[W,Y,M.far],wm,'hall-wall-off');
var cm=ctx.mat(new THREE.MeshBasicMaterial({color:new THREE.Color(shade(L.ceil,-0.12)).convertSRGBToLinear(),toneMapped:false}));
var cp=plane(ctx,[-W,Y,M.far],[W,Y,M.far],[W,Y,M.back],[-W,Y,M.back],cm,'hall-ceiling');
cp.receiveShadow=false;

[[-1,11.5],[1,4.0],[-1,-6.5],[1,-14.0],[-1,-18.5]].forEach(function(t){
var s=t[0],x0=s<0? -W:W-0.07,x1=s<0? -W+0.07:W;
S.box(x0,2.3,t[1]-0.62,x1,2.36,t[1]+0.62,'#F2F0EA','b');
E.box(s<0? -W+0.02:W-0.06,2.24,t[1]-0.58,s<0? -W+0.06:W-0.02,2.3,t[1]+0.58,'#FFFBEE','');
});
[[-1,12.6],[1,6.2],[-1,-8.0],[1,-9.2]].forEach(function(b){
var x=b[0]*(W-0.004),yaw=b[0]<0?PI/2: -PI/2;
S.panel(x,1.25,b[1],0.3,0.18,yaw,'#F4F2EC',0.01);
for(var k=0;k<4;k++)S.panel(x,1.27,b[1]-0.105+k*0.07,0.035,0.06,yaw,k===3?'#C0392B':'#D8D6D0',0.016);
});

[-1,1].forEach(function(s){S.box(s<0? -W:W-0.05,Y-0.06,M.far,s<0? -W+0.05:W,Y,M.back,L.ceil,'bt'+(s<0?'w':'e'));});

S.box(-W,0,M.back,W,Y,M.back+0.1,L.wall,'bts');
S.panel(0.15,1.08,M.back,1.0,2.16,PI,'#6E4428',0.01);
S.panel(0.15,1.08,M.back,0.86,2.02,PI,'#7E5232',0.018);
S.panel(-0.25,1.0,M.back,0.06,0.16,PI,'#C8A848',0.026);
S.panel(0.15,1.6,M.back,0.12,0.08,PI,'#2A2C30',0.026);
for(var gi=0;gi<7;gi++)S.box(0.7+gi*0.13,0.04,M.back-0.95,0.72+gi*0.13,2.1,M.back-0.93,'#5A5E62','b');
S.box(0.66,2.06,M.back-0.96,1.5,2.1,M.back-0.92,'#5A5E62','b');S.box(0.66,0.04,M.back-0.96,1.5,0.08,M.back-0.92,'#5A5E62','b');
S.box(-0.45,0.004,M.back-0.75,0.55,0.014,M.back-0.2,'#8A3A2E','b');

var d0=h.door[0],d1=h.door[1];
S.box(-W,0,M.end-0.12,d0,Y,M.end,L.wall,'bt');
S.box(d1,0,M.end-0.12,W,Y,M.end,L.wall,'bt');
S.box(d0,2.12,M.end-0.12,d1,Y,M.end,L.wall,'b');
S.box(d0-0.08,0,M.end-0.13,d0,2.2,M.end+0.01,'#F2F0EA','b');
S.box(d1,0,M.end-0.13,d1+0.08,2.2,M.end+0.01,'#F2F0EA','b');
S.box(d0-0.08,2.12,M.end-0.13,d1+0.08,2.2,M.end+0.01,'#F2F0EA','b');
S.box(d0-0.5,2.25,M.end+0.02,d1+0.5,2.28,M.end+0.06,'#8A8E92','b');
S.box(d0-0.55,0.05,M.end+0.02,d0-0.12,2.25,M.end+0.1,'#3E8A7A','');
S.box(d1+0.12,0.05,M.end+0.02,d1+0.55,2.25,M.end+0.1,'#3E8A7A','');

[P.STRIKER_CREASE_Z,P.BOWLER_CREASE_Z].forEach(function(z){S.box(-1.0,0.006,z-0.025,1.0,0.012,z+0.025,'#E8D488','b');});
S.box(-0.2,0.006,P.STRIKER_STUMPS_Z-0.09,0.2,0.03,P.STRIKER_STUMPS_Z+0.09,'#C61F2B','b');
S.cyl(0,0,P.BOWLER_STUMPS_Z,0.15,0.13,0.06,12,'#C61F2B',true,false);
}

function dressing(ctx,h){
var S=ctx.S,E=ctx.E,W=h.halfW;

S.cyl(-W+0.02,2.12,-3.0,0.2,0.2,0.03,18,'#F4F2EC',true,false);
S.panel(-W+0.005,2.135,-3.0,0.3,0.3,PI/2,'#F4F2EC',0.03);
S.panel(-W+0.005,2.18,-3.0,0.02,0.1,PI/2,'#1E2226',0.04);
S.panel(-W+0.005,2.135,-2.97,0.08,0.02,PI/2,'#1E2226',0.04);

S.box(-W,0,-9.0,-W+0.42,0.5,-7.2,'#7A5434','b');
S.box(-W+0.02,0.5,-8.6,-W+0.08,1.15,-7.6,'#1E2226','');
E.panel(-W+0.085,0.825,-8.1,0.92,0.58,PI/2,'#2A3A4A',0.0);
S.box(-W+0.05,0.5,-8.2,-W+0.3,0.53,-8.0,'#2A2C30','b');

S.cyl(-W+0.3,0,15.6,0.2,0.16,0.4,10,'#B8653A',true,false);
S.cyl(-W+0.3,0.4,15.6,0.32,0.08,0.8,9,'#3E7A3E',false,false);

E.panel(-W+0.004,1.65,5.6,1.4,1.1,PI/2,'#DCEAF2',0.004);
S.panel(-W+0.004,1.65,4.75,0.35,1.4,PI/2,'#C8783A',0.012);
S.panel(-W+0.004,1.65,6.45,0.35,1.4,PI/2,'#C8783A',0.012);
S.box(-W,2.35,4.4,-W+0.06,2.38,6.8,'#8A8E92','b');
}

function thing(ctx,h,it){
var S=ctx.S,f=HG.foot(h,it),k;
if(it.id==='cshoes'){

[0,0.26,0.52,0.76].forEach(function(y){S.box(f.x0,y,f.z0,f.x1,y+0.02,f.z1,'#9AA0A6','b');});
[f.z0,f.z1-0.03].forEach(function(z){S.box(f.x0,0,z,f.x0+0.03,0.78,z+0.03,'#8A9096','b');S.box(f.x1-0.03,0,z,f.x1,0.78,z+0.03,'#8A9096','b');});
var cols=['#2A2C30','#C0392B','#8A5A3A','#3D7BD9','#E8E4DA','#F4C21C','#6E4A30','#2E5E3A','#B04A7A'];
for(k=0;k<9;k++){var zs=f.z0+0.16+(k%5)*(f.z1-f.z0-0.32)/4,ys=[0.02,0.28,0.54][k%3];S.box(f.x0+0.04,ys,zs-0.1,f.x1-0.04,ys+(k%3===2?0.03:0.09),zs+0.07,cols[k],'b');}
}else if(it.id==='sofa'){
var sA='#2E5E8A',sB='#244C70';
S.box(f.x0,0.1,f.z0,f.x1,0.45,f.z1,sA,'b');
S.box(f.x0,0.45,f.z0,f.x0+0.22,0.82,f.z1,sB,'b');
S.box(f.x0,0.45,f.z0,f.x1,0.62,f.z0+0.16,sB,'b');
S.box(f.x0,0.45,f.z1-0.16,f.x1,0.62,f.z1,sB,'b');
S.box(f.x0+0.22,0.45,f.z0+0.16,f.x1-0.04,0.53,f.z1-0.16,'#3A6E9A','b');
S.box(f.x0+0.24,0.53,f.z0+0.3,f.x0+0.38,0.8,f.z0+0.7,'#E8A33C','b');
S.box(f.x0+0.24,0.53,f.z1-0.7,f.x0+0.38,0.8,f.z1-0.3,'#C0392B','b');
[[f.x0+0.06,f.z0+0.06],[f.x1-0.06,f.z0+0.06],[f.x0+0.06,f.z1-0.06],[f.x1-0.06,f.z1-0.06]].forEach(function(p){S.cyl(p[0],0,p[1],0.03,0.025,0.1,6,'#3A2A1E',false,false);});
}else if(it.id==='almirah'){

S.box(f.x0,0.04,f.z0,f.x1,it.h,f.z1,'#8E969E','b','#9AA2AA');
S.box(f.x0-0.005,0.0,f.z0+0.02,f.x1,0.04,f.z1-0.02,'#5A5E62','b');
var zc=(f.z0+f.z1)/2;
S.panel(f.x0,1.0,zc,0.012,1.8,-PI/2,'#5A6066',0.004);
S.panel(f.x0,1.05,zc-0.06,0.03,0.22,-PI/2,'#C8CCD0',0.012);
S.panel(f.x0,1.05,zc+0.06,0.03,0.22,-PI/2,'#C8CCD0',0.012);
S.panel(f.x0,1.2,zc+0.12,0.05,0.05,-PI/2,'#C8A848',0.012);
S.box(f.x0+0.05,it.h,f.z0+0.1,f.x1-0.05,it.h+0.22,f.z0+0.55,'#B88A4A','b');
}else if(it.id==='table'){

S.cyl(it.x,0.72,it.z,it.r,it.r,0.04,20,'#8A5A34',true,true);
S.cyl(it.x,0,it.z,0.06,0.06,0.72,8,'#6A4428',false,false);
S.cyl(it.x,0,it.z,0.3,0.3,0.03,12,'#6A4428',true,false);
[[0.42,0],[-0.42,0],[0,0.42],[0,-0.42]].forEach(function(c){
var cx=it.x+c[0],cz=it.z+c[1];
S.box(cx-0.17,0.42,cz-0.17,cx+0.17,0.46,cz+0.17,'#7A4C2C','b');
[[-0.14,-0.14],[0.14,-0.14],[-0.14,0.14],[0.14,0.14]].forEach(function(l){S.box(cx+l[0]-0.02,0,cz+l[1]-0.02,cx+l[0]+0.02,0.42,cz+l[1]+0.02,'#5A3A20','b');});
});
S.cyl(it.x+0.15,0.76,it.z-0.1,0.06,0.05,0.12,10,'#C8CCD0',true,false);
S.cyl(it.x-0.2,0.76,it.z+0.12,0.04,0.035,0.1,8,'#C8CCD0',true,false);
}else if(it.id==='cooler'){

S.box(f.x0,0.08,f.z0,f.x1,it.h,f.z1,'#F2EEE4','b');
S.box(f.x0+0.02,it.h,f.z0+0.02,f.x1-0.02,it.h+0.04,f.z1-0.02,'#3E8AB8','b');
S.panel(f.x0,0.78,(f.z0+f.z1)/2,0.5,0.5,-PI/2,'#5A6E7A',0.004);
for(k=0;k<5;k++)S.panel(f.x0,0.58+k*0.1,(f.z0+f.z1)/2,0.48,0.02,-PI/2,'#DCD8CE',0.008);
S.panel(f.x0,0.3,(f.z0+f.z1)/2,0.5,0.16,-PI/2,'#3E8AB8',0.006);
[[f.x0+0.08,f.z0+0.08],[f.x1-0.08,f.z0+0.08],[f.x0+0.08,f.z1-0.08],[f.x1-0.08,f.z1-0.08]].forEach(function(p){S.cyl(p[0],0,p[1],0.04,0.04,0.08,8,'#2A2C30',true,false);});
}
}

function fan(ctx,h,F){
var THREE=root.THREE,S=ctx.S,Y=h.ceil;
S.cyl(F.x,Y-0.06,F.z,0.09,0.06,0.06,12,'#F2F0EA',false,true);
S.cyl(F.x,F.y+0.08,F.z,0.018,0.018,Y-F.y-0.14,6,'#E8E4DC',false,false);
S.cyl(F.x,F.y-0.05,F.z,0.15,0.15,0.13,16,'#6E5A46',true,true);

var pos=[],col=[],c1=new THREE.Color('#8A6440').convertSRGBToLinear(),c2=new THREE.Color('#6E4E32').convertSRGBToLinear();
function quad(a,b,c,d,cc){[a,b,c,a,c,d].forEach(function(p){pos.push(p[0],p[1],p[2]);col.push(cc.r,cc.g,cc.b);});}
for(var i=0;i<3;i++){
var an=i*Math.PI*2/3,ca=Math.cos(an),sa=Math.sin(an);
var r0=0.12,r1=F.r,w0=0.06,w1=0.085,t=0.035;
var bp=function(r,w,y){return[r*ca-w*sa,y,r*sa+w*ca];};
quad(bp(r0,-w0,t),bp(r1,-w1,t*0.4),bp(r1,w1,-t*0.4),bp(r0,w0,-t),c1);
quad(bp(r0,w0,-t),bp(r1,w1,-t*0.4),bp(r1,-w1,t*0.4),bp(r0,-w0,t),c2);
}
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
g.computeVertexNormals();
var m=new THREE.Mesh(ctx.geom(g),ctx.mat(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
m.name='hall-fan-blades';m.position.set(F.x,F.y,F.z);m.castShadow=false;m.receiveShadow=false;
var t0=Date.now();

m.onBeforeRender=function(){
m.rotation.y=((Date.now()-t0)/1000)*2.5*Math.PI*2%(Math.PI*2);
m.updateMatrix();m.updateMatrixWorld(true);
};
ctx.group.add(m);
}

function balcony(ctx,h){
var S=ctx.S,E=ctx.E,W=h.halfW,z0=M.far+0.02,k;
E.panel(0,1.6,M.far,2*W-0.3,2.4,0,'#C8DCE6',0.06);
S.box(-W,0.95,z0+0.1,W,1.0,z0+0.16,'#5A5E62','b');
for(k= -W+0.15;k<W;k+=0.18)S.box(k,0,z0+0.11,k+0.025,0.95,z0+0.15,'#5A5E62','b');
[[-W+0.4,'#B8653A'],[-W+0.95,'#C8783A'],[W-0.5,'#B8653A']].forEach(function(p){
S.cyl(p[0],0,z0+0.5,0.18,0.14,0.3,10,p[1],true,false);
S.cyl(p[0],0.3,z0+0.5,0.26,0.06,0.55,8,'#3E7A3E',false,false);
});

var sx=0.8,sz=z0+2.2;
S.beam([sx-0.6,0,sz-0.3],[sx-0.6,1.1,sz+0.3],0.025,'#C8CCD0');
S.beam([sx+0.6,0,sz-0.3],[sx+0.6,1.1,sz+0.3],0.025,'#C8CCD0');
S.beam([sx-0.6,1.1,sz+0.3],[sx+0.6,1.1,sz+0.3],0.02,'#C8CCD0');
[['#E8473C',-0.45],['#3D7BD9',-0.1],['#F4F2EC',0.25]].forEach(function(c){S.box(sx+c[1],0.55,sz+0.27,sx+c[1]+0.3,1.08,sz+0.31,c[0],'');});
}


function build(ctx){
var h=HOME;
ctx.group.children.forEach(function(o){if(o&&(o.name==='pitch'||o.name==='creases'||o.name==='ring-dots'))o.visible=false;});
shell(ctx,h);
dressing(ctx,h);
h.items.forEach(function(it){thing(ctx,h,it);});
h.fans.forEach(function(F){fan(ctx,h,F);});
balcony(ctx,h);
}
var L=HOME.look;
TC.Stadium.defineVenue(HG.META[HOME.venue],{
sky:{top:'#E8E2D6',mid:'#E8E2D6',horizon:'#E8E2D6',bottom:'#E8E2D6',midH:0.3,sunColor:'#FFF2D6',glowColor:'#FFE6B0',glow:0,disc:0},
fog:[L.wall,300,900],hemi:['#FFF8EC','#8A7E68',0.95],sun:['#FFF4E2',0.55],amb:['#FFF4E6',0.18],sunPos:[1.5,40,6],
clouds:{count:0,top:'#FFFFFF',bottom:'#FFFFFF',warm:'#FFFFFF'},
bakeSectors:4,crowdMax:0,fill:0,mow:'paint',groundPaint:function(g,R){g.fillStyle=L.floor;g.fillRect(-R,-R,2*R,2*R);},
groundKey:'hall:colony:'+L.floor,rope:'none',screens:'wall',boards:'none',led:false,zing:false,deckGround:'grass',
grass:{light:L.floor,dark:L.floor,edge:L.floor},exitA:172,
nameCell:{text:HOME.name,bg:'#2E3A5A',fg:'#F4F1E6',ac:'#F4C21C'},signCells:[{text:'MIND THE FAN',bg:'#F4F2EC',fg:'#2E3A5A',ac:'#F4C21C'}],
sponsors:['KIRANA STORE','CHAI STALL','SWEET SHOP','TUITION CLASSES'],
fans:{homeShare:0,awayShare:0},
shirts:['#F4F1EA','#3D8BD9','#E8473C','#F6C445','#3FAE7A','#E2789E']
},build);
HG.off();
})(typeof window!=='undefined'?window:globalThis);
