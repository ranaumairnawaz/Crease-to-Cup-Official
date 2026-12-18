






























(function(root){
'use strict';
var TC=root.TC=root.TC||{};


var M={back:17.8,end: -16.0,far: -21.0};



var HOMES={
family:{id:'family',venue:'hall-family',name:"THE FAMILY HOUSE",short:'FAMILY HOUSE',the:'the family house',
who:'Your little sister',bowler:'YOUR SISTER',when:'The house you grew up in.',ball:'tennis',
halfW:1.6,ceil:3.1,door:[-0.7,1.0],
walls:{leg:{n:1,name:'THE WALL'},off:{n:1,name:'THE WALL'}},back:{n:0,name:'THE FRONT DOOR'},
endZone:{n:4,name:'THE KITCHEN DOOR',the:'the kitchen door'},
items:[
{id:'stairs',name:'THE STAIRS',the:'the stairs',n:1,side: -1,z0: -7.0,z1:5.0,d:0.85,h:3.1},
{id:'shoes',name:'THE SHOE RACK',the:'the shoe rack',n:2,side:1,z0: -1.2,z1:2.4,d:0.36,h:0.55}
],
frames:{name:'THE PHOTO FRAMES',the:'the photo frames',list:[[1,6.4,7.4,1.3,2.0],[1,3.2,4.0,1.35,1.95],[1,-4.6,-3.6,1.3,2.0],[1,-8.2,-7.2,1.35,2.0],
[-1,6.0,7.0,1.3,2.0],[-1,-9.4,-8.6,1.3,1.95]]},
look:{wall:'#E9DCC0',wall2:'#D9C6A0',paper:'stripe',dado:'#F4EEDF',floor:'#9A6A42',board:'#7E5434',ceil:'#F6F1E6',skirt:'#F4EEDF',far:'#E8E2D2',tile:'#D8D2C4'},
field:[{id:'longOff',label:'Long-off',x:0.7,z: -19.2}]},
flat:{id:'flat',venue:'hall-flat',name:'THE SHARED FLAT',short:'SHARED FLAT',the:'the shared flat',
who:'Your flatmate',bowler:'YOUR FLATMATE',when:'Your club years.',ball:'tennis',
halfW:1.25,ceil:3.0,door:[-0.55,0.85],
walls:{leg:{n:1,name:'THE WALL'},off:{n:2,name:'THE BEDROOM WALL'}},back:{n:0,name:'THE FRONT DOOR'},
endZone:{n:4,name:'THE LIVING ROOM',the:'the living room'},
items:[
{id:'bike',name:'THE BIKE',the:'the bike',n:2,side: -1,z0: -1.0,z1:0.9,d:0.42,h:1.05}
],
gaps:[{id:'bedroom',name:'THE BEDROOM',the:'the bedroom',side:1,z0: -4.7,z1: -3.8,h:2.05}],
look:{wall:'#CFD6D2',wall2:'#B8C2BE',paper:'plain',dado:null,floor:'#8A8072',board:'#6E6558',ceil:'#F2F2EE',skirt:'#E6E8E8',far:'#D6DCDE',tile:'#8A8072',carpet:true},
field:[{id:'longOff',label:'Long-off',x:0.5,z: -19.2}]},
gran:{id:'gran',venue:'hall-gran',name:"THE GRANDPARENTS' HOUSE",short:"GRANDPARENTS'",the:"the grandparents' house",
who:'Grandad',bowler:'GRANDAD',when:'Sunday at Gran and Grandad\'s.',ball:'sock',
halfW:1.45,ceil:3.3,door:[-0.6,0.9],
walls:{leg:{n:1,name:'THE WALL'},off:{n:1,name:'THE WALL'}},back:{n:0,name:'THE FRONT DOOR'},
endZone:{n:4,name:'THE BACK DOOR',the:'the back door'},
items:[
{id:'rug',name:'THE RUG',the:'the rug',n:0,x0: -1.0,x1:1.0,z0: -5.2,z1: -1.4,mat:[30,0.15]},
{id:'chair',name:'THE ARMCHAIR',the:'the armchair',n:2,side: -1,z0: -0.9,z1:0.6,d:0.82,h:0.95},
{id:'cabinet',name:'THE GLASS CABINET',the:'the glass cabinet',n:null,side:1,z0: -4.9,z1: -2.6,d:0.42,h:1.85}
],
look:{wall:'#D8C8A8',wall2:'#A9876A',paper:'flower',dado:'#6E4A30',floor:'#6E4A30',board:'#5A3A24',ceil:'#F2EADA',skirt:'#5A3A24',far:'#E2D6BC',tile:'#C4B49A'},
field:[{id:'longOff',label:'Long-off',x:0.6,z: -19.2}]},
own:{id:'own',venue:'hall-own',name:'YOUR OWN HOUSE',short:'OWN HOUSE',the:'your own house',
who:'Alfie, the boy you coach,',bowler:'ALFIE',when:'Years later.',ball:'tennis',
halfW:2.2,ceil:3.1,door:[-0.9,1.2],
walls:{leg:{n:1,name:'THE WALL'},off:{n:1,name:'THE WALL'}},back:{n:0,name:'THE FRONT DOOR'},
endZone:{n:4,name:'THE GARDEN DOOR',the:'the garden door'},
items:[
{id:'kitbag',name:'THE KIT BAG',the:'the kit bag',n:2,side: -1,z0:0.6,z1:1.9,d:0.38,h:0.42},
{id:'dogbed',name:"THE DOG'S BED",the:"the dog's bed",n:3,x:1.45,z: -3.2,r:0.55,mat:[40,0.1]}
],
frames:{name:'THE HALL MIRROR',the:'the hall mirror',list:[[1,4.6,5.6,1.05,1.95]]},
look:{wall:'#E4E6DE',wall2:'#5E7A6E',paper:'panel',dado:'#F2F2EC',floor:'#B48A5E',board:'#9A7048',ceil:'#F7F6F2',skirt:'#F2F2EC',far:'#E8EAE4',tile:'#C8C2B6'},
field:[{id:'longOff',label:'Long-off',x:0.8,z: -19.2}]}
};
var ORDER=['family','flat','gran','own'];
var META={};
ORDER.forEach(function(id){
var h=HOMES[id];
META[h.venue]={id:h.venue,name:h.name.charAt(0)+h.name.slice(1).toLowerCase(),short:h.short,country:'ENG',time:'day',kind:'school',cams:'hall',
capacity:4,level:'school',hall:id,ambience:['indoors'],pitch:{pace:0.4,spin:0.3,bounce:0.7,kind:'flat'},
blurb:'A hallway. Mind the '+(h.frames?h.frames.name.toLowerCase().replace(/^the /,''):'ceiling')+'.',say:h.name+': a hallway.'};
});
function venues(){return TC.Stadium&&Array.isArray(TC.Stadium.VENUES)?TC.Stadium.VENUES:null;}
function off(){
var V=venues();
if(!V)return;
for(var i=V.length-1;i>=0;i--)if(V[i]&&META[V[i].id])V.splice(i,1);
}
function on(vid){
var V=venues();
if(!V|| !META[vid])return false;
for(var i=0;i<V.length;i++)if(V[i]&&V[i].id===vid)return true;
V.push(META[vid]);
return true;
}
function home(id){return HOMES[id]||null;}

function foot(h,it){
if(it.r)return{x0:it.x-it.r,x1:it.x+it.r,z0:it.z-it.r,z1:it.z+it.r};
if(it.x0!==undefined)return{x0:it.x0,x1:it.x1,z0:it.z0,z1:it.z1};
return it.side<0?{x0: -h.halfW,x1: -h.halfW+it.d,z0:it.z0,z1:it.z1}:{x0:h.halfW-it.d,x1:h.halfW,z0:it.z0,z1:it.z1};
}


function items(id){
var h=HOMES[id];
if(!h)return[];
return h.items.map(function(it){
return{id:it.id,name:it.name,the:it.the,n:it.n,out:it.n===null,mat:it.mat||null,foot:foot(h,it),solid: !it.mat};
});
}

function itemPosts(h,it){
if(it.mat)return[];
if(it.r)return[[it.x,it.z,it.r,it.h||0.4]];
var r=it.d/2,x=it.side*(h.halfW-r),len=it.z1-it.z0,k=Math.max(1,Math.round(len/it.d)),out=[];
for(var i=0;i<k;i++)out.push([Math.round(x*100)/100,Math.round((it.z0+r+(k>1?i*(len-2*r)/(k-1):len/2-r))*100)/100,r,it.h]);
return out;
}



var LANES={};
function lane(id){
if(LANES[id])return LANES[id];
var h=HOMES[id];
if(!h)return null;
var trees=[],owner=[],x,r=0.3;
for(x= -h.halfW+r;x<=h.halfW-r+1e-6;x+=0.5){
if(x+r>h.door[0]&&x-r<h.door[1])continue;
trees.push([Math.round(x*100)/100,M.end-r+0.04,r,h.ceil+1]);owner.push('end');
}

trees.push([h.door[0]-0.08,M.end-0.06,0.08,h.ceil+1],[h.door[1]+0.08,M.end-0.06,0.08,h.ceil+1]);owner.push('end','end');
h.items.forEach(function(it){itemPosts(h,it).forEach(function(p){trees.push(p);owner.push(it.id);});});
var mats=[];
h.items.forEach(function(it){if(it.mat){var f=foot(h,it);mats.push([f.x0,f.z0,f.x1,f.z1,it.mat[0],it.mat[1]]);}});
mats.push([-h.halfW-1,M.far-1,h.halfW+1,M.back+1,h.look.roll||(h.look.carpet?0.9:0.55),h.look.carpet?0.75:1.0]);
var gaps=(h.gaps||[]).map(function(g){return[g.side,g.z0,g.z1,g.h];});
LANES[id]={halfW:h.halfW,back:M.back,top:h.ceil+1,ceil:h.ceil,e:0.45,along:0.8,lowIn:false,camTop:h.ceil-0.7,
front:M.far,trees:trees,owner:owner,mats:mats,gaps:gaps,keep:true,log:true};
return LANES[id];
}
TC.HallwayGround={HOMES:HOMES,ORDER:ORDER,M:M,META:META,home:home,lane:lane,items:items,foot:foot,on:on,off:off,
isHall:function(vid){return!!META[vid];},venueOf:function(id){return HOMES[id]?HOMES[id].venue:null;}};

if(!TC.Stadium|| !TC.Stadium.defineVenue||typeof document==='undefined')return;
var K=TC.Stadium.kit||null;
if(!K)return;
var PI=K.PI,TAU=K.TAU;
var P=(TC.Config&&TC.Config.PITCH)||{STRIKER_STUMPS_Z:10.06,BOWLER_STUMPS_Z: -10.06,STRIKER_CREASE_Z:8.84,BOWLER_CREASE_Z: -8.84};


function cv(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function shade(hex,k){
var n=parseInt(hex.slice(1),16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
function f(v){return Math.max(0,Math.min(255,Math.round(k>=0?v+(255-v)*k:v*(1+k))));}
return'rgb('+f(r)+','+f(g)+','+f(b)+')';
}

function floorCanvas(L,rnd){
var c=cv(256,256),g=c.getContext('2d'),i,j;
g.fillStyle=L.floor;g.fillRect(0,0,256,256);
if(L.carpet){
for(i=0;i<2400;i++){g.fillStyle=i%2?'rgba(255,255,255,0.05)':'rgba(0,0,0,0.06)';g.fillRect(rnd()*256,rnd()*256,2,2);}
return c;
}
var bw=256/10;
for(i=0;i<10;i++){
var off=rnd()*256;
for(j= -1;j<2;j++){
var y0=off+j*256*0.75;
g.fillStyle=shade(L.floor,(rnd()-0.5)*0.16);
g.fillRect(i*bw,y0,bw,256*0.75);
g.fillStyle='rgba(0,0,0,0.25)';g.fillRect(i*bw,y0,bw,2);
}
for(j=0;j<14;j++){g.fillStyle='rgba(60,30,10,0.12)';g.fillRect(i*bw+3+rnd()*(bw-6),rnd()*256,1,18+rnd()*50);}
g.fillStyle=L.board;g.fillRect(i*bw,0,2,256);
}
return c;
}

function wallCanvas(L,rnd){
var c=cv(128,256),g=c.getContext('2d'),i;
g.fillStyle=L.wall;g.fillRect(0,0,128,256);
if(L.paper==='stripe'){for(i=0;i<128;i+=32){g.fillStyle=L.wall2;g.globalAlpha=0.45;g.fillRect(i,0,12,256);g.globalAlpha=1;}}
else if(L.paper==='flower'){
for(i=0;i<26;i++){
var x=(i%4)*32+((i>>2)%2)*16+8,y=Math.floor(i/4)*28+10;
g.fillStyle=L.wall2;g.globalAlpha=0.5;g.beginPath();g.arc(x,y,4,0,TAU);g.fill();
g.globalAlpha=0.32;g.fillRect(x-1,y+3,2,8);g.globalAlpha=1;
}
}else if(L.paper==='panel'){g.fillStyle=L.wall2;g.fillRect(0,168,128,88);g.strokeStyle='rgba(255,255,255,0.22)';g.lineWidth=3;g.strokeRect(10,180,108,64);}
for(i=0;i<400;i++){g.fillStyle='rgba(0,0,0,0.02)';g.fillRect(rnd()*128,rnd()*256,2,2);}
if(L.dado&&L.paper!=='panel'){g.fillStyle=shade(L.wall,-0.1);g.fillRect(0,172,128,84);}
return c;
}

function ceilCanvas(L,lamps,len){
var c=cv(32,1024),g=c.getContext('2d'),k=1024/len;
g.fillStyle=shade(L.ceil,-0.18);g.fillRect(0,0,32,1024);
lamps.forEach(function(z){
var y=(M.back-z)*k,gr=g.createRadialGradient(16,y,0,16,y,4.5*k);
gr.addColorStop(0,L.ceil);gr.addColorStop(1,'rgba(255,255,255,0)');
g.fillStyle=gr;g.fillRect(0,y-4.5*k,32,9*k);
});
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
var THREE=root.THREE,L=h.look,W=h.halfW,Y=h.ceil,rnd=ctx.rng,len=M.back-M.far;

var fm=ctx.mat(new THREE.MeshLambertMaterial({map:texOf(ctx,floorCanvas(L,rnd),2*W/1.2,(M.back-M.end)/1.2)}));
plane(ctx,[-W,0.004,M.back],[W,0.004,M.back],[W,0.004,M.end],[-W,0.004,M.end],fm,'hall-floor');
var tm=ctx.mat(new THREE.MeshLambertMaterial({color:new THREE.Color(L.tile).convertSRGBToLinear()}));
plane(ctx,[-W,0.004,M.end],[W,0.004,M.end],[W,0.004,M.far],[-W,0.004,M.far],tm,'hall-room-floor');

var wt=texOf(ctx,wallCanvas(L,rnd),len/1.2,1);
var wm=ctx.mat(new THREE.MeshLambertMaterial({map:wt,emissive:new THREE.Color(L.wall).convertSRGBToLinear(),emissiveIntensity:0.16}));
plane(ctx,[-W,0,M.back],[-W,0,M.far],[-W,Y,M.far],[-W,Y,M.back],wm,'hall-wall-leg');
plane(ctx,[W,0,M.far],[W,0,M.back],[W,Y,M.back],[W,Y,M.far],wm,'hall-wall-off');

var lamps=[12.5,4.5,-3.5,-11.5,-18.5];
var cm=ctx.mat(new THREE.MeshBasicMaterial({map:texOf(ctx,ceilCanvas(L,lamps,len),1,1),toneMapped:false}));
var cgeo=plane(ctx,[-W,Y,M.far],[W,Y,M.far],[W,Y,M.back],[-W,Y,M.back],cm,'hall-ceiling');
cgeo.receiveShadow=false;
var S=ctx.S,E=ctx.E;
lamps.forEach(function(z){
S.cyl(0,Y-0.04,z,0.32,0.32,0.04,14,'#E8E4DC',false,false);
S.cyl(0,Y-0.17,z,0.3,0.28,0.13,14,z<M.end?'#E8E4DC':(h.id==='gran'?'#C9A86A':'#F2EEE4'),false,false);
E.cyl(0,Y-0.185,z,0.24,0.24,0.02,12,'#FFF6DE',false,true);
});

[-1,1].forEach(function(s){
var x0=s<0? -W:W-0.02,x1=s<0? -W+0.02:W;
S.box(x0,0,M.far,x1,0.14,M.back,L.skirt,'b'+(s<0?'w':'e'));
if(L.dado)S.box(x0,0.98,M.far,x1,1.03,M.back,L.dado,'b'+(s<0?'w':'e'));
S.box(s<0? -W:W-0.06,Y-0.08,M.far,s<0? -W+0.06:W,Y,M.back,L.ceil,'bt'+(s<0?'w':'e'));
});

S.box(-W,0,M.back,W,Y,M.back+0.1,L.wall,'bts');
S.panel(0.2,1.05,M.back,0.95,2.1,PI,h.id==='flat'?'#C8CCD0':h.id==='gran'?'#3E5A3A':h.id==='own'?'#2E3E5A':'#7A2E2A',0.01);
S.panel(0.2,1.75,M.back,0.5,0.5,PI,'#BFD6E2',0.02);
S.panel(0.2,1.0,M.back,0.34,0.06,PI,'#C8A848',0.02);

var d0=h.door[0],d1=h.door[1];
S.box(-W,0,M.end-0.12,d0,Y,M.end,L.wall,'bt');
S.box(d1,0,M.end-0.12,W,Y,M.end,L.wall,'bt');
S.box(d0,2.12,M.end-0.12,d1,Y,M.end,L.wall,'b');
S.box(d0-0.08,0,M.end-0.13,d0,2.2,M.end+0.01,L.skirt,'b');
S.box(d1,0,M.end-0.13,d1+0.08,2.2,M.end+0.01,L.skirt,'b');
S.box(d0-0.08,2.12,M.end-0.13,d1+0.08,2.2,M.end+0.01,L.skirt,'b');

S.box(d0-0.06-(d1-d0)/2,0.02,M.end+0.01,d0-0.08,2.08,M.end+0.05,L.skirt,'');

S.box(-W,0,M.far-0.1,W,Y,M.far,L.far,'bt');
S.window(0.15,1.6,M.far,Math.min(1.6,2*W-0.8),1.1,0,'#F4F2EC','#BFE0F0');
E.panel(0.15,1.6,M.far,Math.min(1.6,2*W-0.8)-0.1,1.0,0,'#D8EEF8',0.06);

[P.STRIKER_CREASE_Z,P.BOWLER_CREASE_Z].forEach(function(z){S.box(-1.0,0.006,z-0.025,1.0,0.012,z+0.025,'#E8DCA8','b');});
S.box(-0.2,0.006,P.STRIKER_STUMPS_Z-0.09,0.2,0.03,P.STRIKER_STUMPS_Z+0.09,'#C61F2B','b');
S.cyl(0,0,P.BOWLER_STUMPS_Z,0.15,0.13,0.06,12,'#C61F2B',true,false);
}

function dressing(ctx,h){
var S=ctx.S,W=h.halfW,L=h.look;
var doors=h.id==='family'?[[1,8.6],[1,-10.6],[-1,-10.4]]:h.id==='flat'?[[-1,6.0],[1,-9.6],[-1,-11.2]]:h.id==='gran'?[[1,7.2],[-1,-6.8],[1,-10.8]]:[[1,8.2],[-1,-7.4],[1,-10.6]];
doors.forEach(function(d){
var s=d[0],x=s*(W-0.005),yaw=s<0?PI/2: -PI/2;
S.panel(x,1.05,d[1],1.08,2.18,yaw,L.skirt,0.01);
S.panel(x,1.04,d[1],0.9,2.04,yaw,h.id==='gran'?'#7A5A3A':h.id==='flat'?'#EDEDEA':'#F2EDE2',0.02);
S.panel(x,1.0,d[1]+(s<0?0.34: -0.34),0.06,0.06,yaw,'#C8A848',0.04);
});

var rx= -(W-0.06);
S.box(rx-0.04,0.2,13.0,rx+0.04,0.85,14.4,'#F2F2EE','');
if(h.id!=='flat'){S.box(W-0.32,0,14.6,W-0.02,0.8,15.6,h.id==='gran'?'#6A4A30':'#C8A882','b');S.cyl(W-0.17,0.8,15.1,0.1,0.05,0.28,8,'#5E8A5A',true,false);}
else{S.box(-(W-0.02),1.6,14.2,-(W-0.06),1.66,15.4,'#6A6A6A','');S.box(-(W-0.22),0.9,14.4,-(W-0.02),1.6,14.9,'#2E4A6A','');}
if(h.id==='flat'){

[[-1,3.2,1.55,0.7,0.95,'#2E4A6A','#F4C21C'],[-1,-6.0,1.5,0.6,0.85,'#C0392B','#F4F2EC'],[1,6.2,1.6,0.55,0.75,'#F4F2EC','#2E3A5A'],
[1,-1.6,1.5,0.75,0.95,'#3FAE7A','#1E2226'],[-1,9.4,1.6,0.5,0.7,'#E8DCC0','#8A3A3A']].forEach(function(p){
var x=p[0]*(W-0.005),yaw=p[0]<0?PI/2: -PI/2;
S.panel(x,p[2],p[1],p[3],p[4],yaw,p[5],0.012);
S.panel(x,p[2]+p[4]*0.12,p[1],p[3]*0.7,p[4]*0.32,yaw,p[6],0.016);
S.panel(x,p[2]-p[4]*0.25,p[1],p[3]*0.6,p[4]*0.06,yaw,p[6],0.016);
});
S.panel(W-0.005,1.5,9.8,0.9,0.6,-PI/2,'#B88A5A',0.012);
}
if(h.id==='own'){


S.box(-W,0.42,11.6,-W+0.42,0.48,12.9,'#9A7048','b');
[[-W+0.05,11.65],[-W+0.33,11.65],[-W+0.05,12.8],[-W+0.33,12.8]].forEach(function(p){S.box(p[0],0,p[1],p[0]+0.05,0.42,p[1]+0.05,'#7A5434','b');});
S.box(-W+0.08,0,11.8,-W+0.36,0.1,12.1,'#F4F2EC','b');S.box(-W+0.08,0,12.3,-W+0.36,0.1,12.6,'#3D7BD9','b');
S.cyl(W-0.3,0,16.6,0.2,0.16,0.36,10,'#C8B494',true,false);
S.cyl(W-0.3,0.36,16.6,0.34,0.1,1.0,9,'#4E7A3E',false,false);
S.box(-W,1.62,13.6,-W+0.05,1.66,14.8,'#5E4A36','');
S.box(-W+0.02,0.95,13.7,-W+0.2,1.62,14.1,'#2E3E5A','');S.box(-W+0.02,1.0,14.3,-W+0.2,1.62,14.7,'#A84A3A','');
S.box(-W+0.01,1.0,15.0,-W+0.04,1.6,15.04,'#C0392B','');
S.box(W-0.38,0.76,-8.8,W-0.02,0.8,-7.2,'#C8A882','b');
[[-8.75],[-7.3]].forEach(function(p){S.box(W-0.36,0,p[0],W-0.32,0.76,p[0]+0.04,'#9A7048','b');});
S.cyl(W-0.2,0.8,-8.0,0.12,0.08,0.06,10,'#3D6ABF',true,false);
}
}


function thing(ctx,h,it){
var S=ctx.S,W=h.halfW,f=foot(h,it),s=it.side,k;
if(it.id==='stairs'){

var n=14,z0=it.z1,z1=it.z0,step=(z0-z1)/n,rise=h.ceil*0.82/n;
for(k=0;k<n;k++){
var za=z0-k*step,zb=za-step,y=(k+1)*rise;
S.box(f.x0,0,zb,f.x1-0.06,y,za,k%2?'#A0764E':'#966E48','bw','#B48A5E');
}
S.box(f.x1-0.05,0,z0-0.05,f.x1+0.05,1.15,z0+0.05,'#F4EEDF','b');
S.beam([f.x1,1.1,z0],[f.x1,rise*n+1.0,z1],0.07,'#7A5032');
for(k=1;k<12;k++){var zz=z0-k*(z0-z1)/12,yb=(k/12)*rise*n;S.box(f.x1-0.02,yb,zz-0.02,f.x1+0.02,yb+1.05,zz+0.02,'#F4EEDF','bt');}

S.triH([f.x1-0.05,0,z0],[f.x1-0.05,0,z1],[f.x1-0.05,rise*n,z1],shade(h.look.wall,-0.04),[1,0,0]);
}else if(it.id==='shoes'){
S.box(f.x0,0,f.z0,f.x1,0.04,f.z1,'#6E4A30','b');
S.box(f.x0,0.27,f.z0,f.x1,0.3,f.z1,'#6E4A30','b');
S.box(f.x0,0.52,f.z0,f.x1,0.55,f.z1,'#6E4A30','b');
[f.z0,f.z1-0.04].forEach(function(z){S.box(f.x0,0,z,f.x1,0.55,z+0.04,'#5A3A24','b');});
var cols=['#2A2C30','#E8E4DA','#C0392B','#3D7BD9','#4A3A2A','#F4C21C','#2E5E3A','#8A8E92'];
for(k=0;k<8;k++){var zs=f.z0+0.18+k*(f.z1-f.z0-0.36)/7,ys=k%2?0.3:0.04;S.box(f.x0+0.04,ys,zs-0.1,f.x1-0.04,ys+0.1,zs+0.06,cols[k],'b');}
}else if(it.id==='bike'){
var xb=f.x0+0.21,zc=(f.z0+f.z1)/2;
[f.z0+0.36,f.z1-0.36].forEach(function(z){ctx.S.push(new root.THREE.Matrix4().makeRotationZ(PI/2).setPosition(xb+0.02,0.34,z));S.cyl(0,-0.02,0,0.34,0.34,0.04,16,'#1E2226',false,false);S.cyl(0,-0.025,0,0.29,0.29,0.05,16,'#8A8E92',false,false);ctx.S.pop();});
S.beam([xb,0.34,f.z0+0.36],[xb,0.86,zc+0.15],0.05,'#C0392B');
S.beam([xb,0.34,f.z1-0.36],[xb,0.86,zc+0.15],0.05,'#C0392B');
S.beam([xb,0.86,zc+0.15],[xb,0.92,f.z1-0.3],0.05,'#C0392B');
S.beam([xb,0.92,f.z1-0.3],[xb,1.05,f.z1-0.3],0.04,'#2A2C30');
S.box(xb-0.25,1.03,f.z1-0.34,xb+0.25,1.06,f.z1-0.26,'#2A2C30','');
S.box(xb-0.06,0.88,zc-0.25,xb+0.06,0.94,zc-0.05,'#2A2C30','');
}else if(it.id==='rug'){

}else if(it.id==='chair'){
var cA='#7A2E3A',cB='#5E2230';
S.box(f.x0,0.12,f.z0,f.x1,0.48,f.z1,cA,'b');
S.box(f.x0,0.48,f.z0,f.x0+0.22,0.95,f.z1,cB,'b');
S.box(f.x0,0.48,f.z0,f.x1,0.7,f.z0+0.18,cB,'b');
S.box(f.x0,0.48,f.z1-0.18,f.x1,0.7,f.z1,cB,'b');
S.box(f.x0+0.22,0.48,f.z0+0.18,f.x1-0.04,0.56,f.z1-0.18,'#8A3A46','b');
[[f.x0+0.06,f.z0+0.06],[f.x1-0.06,f.z0+0.06],[f.x0+0.06,f.z1-0.06],[f.x1-0.06,f.z1-0.06]].forEach(function(p){S.cyl(p[0],0,p[1],0.03,0.025,0.12,6,'#3A2A1E',false,false);});
}else if(it.id==='cabinet'){
S.box(f.x0,0,f.z0,f.x1,0.36,f.z1,'#5A3A24','b');
S.box(f.x0,1.78,f.z0,f.x1,1.85,f.z1,'#5A3A24','b');
[f.z0,(f.z0+f.z1)/2,f.z1-0.05].forEach(function(z){S.box(f.x0,0.36,z,f.x0+0.05,1.78,z+0.05,'#5A3A24','b');});
S.panel(f.x0,1.07,(f.z0+f.z1)/2,f.z1-f.z0-0.1,1.38,-PI/2,'#A8CCD8',0.005);
[0.78,1.28].forEach(function(y){S.box(f.x0+0.04,y,f.z0+0.05,f.x1,y+0.02,f.z1-0.05,'#C8DCE2','b');});
for(k=0;k<8;k++){var zp=f.z0+0.22+k*(f.z1-f.z0-0.44)/7,yp=k%2?1.3:0.8;S.cyl((f.x0+f.x1)/2+0.05,yp,zp,0.07,0.09,0.14+(k%3)*0.04,10,['#F4F2EC','#3D6ABF','#E8C8A0'][k%3],true,false);}
}else if(it.id==='kitbag'){
S.box(f.x0+0.02,0,f.z0,f.x1,0.38,f.z1,'#1E3A6A','b');
S.box(f.x0+0.02,0.38,f.z0+0.1,f.x1,0.42,f.z1-0.1,'#16305A','b');
S.box(f.x1-0.01,0.12,f.z0+0.2,f.x1+0.005,0.3,f.z1-0.2,'#F4C21C','b');
S.beam([f.x0+0.1,0.4,f.z0+0.3],[f.x0+0.1,0.4,f.z1-0.3],0.03,'#2A2C30');
S.box(f.x0+0.06,0.42,f.z1-0.12,f.x0+0.16,1.0,f.z1-0.02,'#D8B888','b');
}else if(it.id==='dogbed'){

S.cyl(it.x,0,it.z,it.r,it.r-0.03,0.26,18,'#6E4A8A',false,false);
S.cyl(it.x,0.24,it.z,it.r-0.03,it.r-0.12,0.04,18,'#8A68A8',false,false);
S.cyl(it.x,0.02,it.z,it.r-0.12,it.r-0.13,0.12,18,'#E8DCC8',true,false);
S.box(it.x-0.18,0.14,it.z-0.05,it.x+0.02,0.2,it.z+0.03,'#E8473C','b');
}
}

function rugPlane(ctx,h,it){
var THREE=root.THREE,f=foot(h,it),c=cv(128,512),g=c.getContext('2d'),i;
g.fillStyle='#7A2A2A';g.fillRect(0,0,128,512);
g.strokeStyle='#D8B060';g.lineWidth=8;g.strokeRect(10,10,108,492);
g.fillStyle='#2E3A5A';g.fillRect(24,24,80,464);
for(i=0;i<9;i++){g.fillStyle=i%2?'#D8B060':'#B84A3A';g.save();g.translate(64,50+i*52);g.rotate(PI/4);g.fillRect(-14,-14,28,28);g.restore();}
for(i=0;i<128;i+=6){g.fillStyle='#E8DCC0';g.fillRect(i,0,3,6);g.fillRect(i,506,3,6);}
var m=ctx.mat(new THREE.MeshLambertMaterial({map:texOf(ctx,c,1,1)}));
plane(ctx,[f.x0,0.012,f.z1],[f.x1,0.012,f.z1],[f.x1,0.012,f.z0],[f.x0,0.012,f.z0],m,'hall-rug');
}

function frames(ctx,h){
if(!h.frames)return;
var S=ctx.S,mirror= /MIRROR/.test(h.frames.name);
h.frames.list.forEach(function(fr,i){
var s=fr[0],x=s*(h.halfW-0.005),yaw=s<0?PI/2: -PI/2,zc=(fr[1]+fr[2])/2,yc=(fr[3]+fr[4])/2,w=fr[2]-fr[1],hh=fr[4]-fr[3];
S.panel(x,yc,zc,w,hh,yaw,mirror?'#C8A848':['#2A2C30','#C8A848','#F4F2EC','#6E4A30'][i%4],0.02);
S.panel(x,yc,zc,w-0.12,hh-0.12,yaw,mirror?'#CFE0E8':['#8FB4C8','#E8C8A0','#7FA45A','#D88A6A','#B8A8D8','#F4D88A'][i%6],0.035);
if(!mirror)S.panel(x,yc-hh*0.1,zc,w*0.3,hh*0.38,yaw,'#4A3A30',0.04);
});
}

function gapDoors(ctx,h){
(h.gaps||[]).forEach(function(gp){
var S=ctx.S,x=gp.side*h.halfW,yaw=gp.side<0?PI/2: -PI/2,zc=(gp.z0+gp.z1)/2;
var xa=Math.min(x,x-gp.side*0.05),xb=Math.max(x,x-gp.side*0.05);

ctx.E.panel(x,gp.h/2,zc,gp.z1-gp.z0,gp.h,yaw,'#B89870',0.012);
S.box(xa,0,gp.z1,xb,gp.h+0.06,gp.z1+0.06,h.look.skirt,'b');
S.box(xa,0,gp.z0-0.06,xb,gp.h+0.06,gp.z0,h.look.skirt,'b');
S.box(xa,gp.h,gp.z0-0.06,xb,gp.h+0.06,gp.z1+0.06,h.look.skirt,'b');

ctx.E.panel(x,0.32,zc-0.12,0.6,0.4,yaw,'#4A6EA8',0.016);
ctx.E.panel(x,1.45,zc+0.1,0.4,0.55,yaw,'#2A2C30',0.016);
ctx.E.panel(x,0.08,zc+0.28,0.3,0.1,yaw,'#A84A3A',0.016);

S.box(Math.min(x,x+gp.side*0.7),0,gp.z1-0.06,Math.max(x,x+gp.side*0.7),gp.h-0.04,gp.z1-0.02,'#EDEDEA','');
ctx.E.quadH([x-gp.side*0.9,0.009,gp.z0-0.1],[x,0.009,gp.z0-0.1],[x,0.009,gp.z1+0.1],[x-gp.side*0.9,0.009,gp.z1+0.1],'#A89884',[0,1,0]);
});
}

function farRoom(ctx,h){
var S=ctx.S,W=h.halfW,z0=M.far+0.02,z1=M.end-0.15;
if(h.id==='flat'){
S.box(-W+0.02,0,z0+0.3,-W+0.95,0.45,z0+2.4,'#4A5A6A','b');
S.box(-W+0.02,0.45,z0+0.3,-W+0.25,0.9,z0+2.4,'#3E4E5E','b');
S.cyl(W-0.35,0,z0+0.5,0.18,0.18,0.03,10,'#2A2C30',true,false);
S.cyl(W-0.35,0.03,z0+0.5,0.02,0.02,1.5,6,'#2A2C30',false,false);
S.cyl(W-0.35,1.5,z0+0.5,0.2,0.12,0.25,10,'#E8DCC0',false,false);
return;
}

[-1,1].forEach(function(s){
var xa=s<0? -W:W-0.6,xb=s<0? -W+0.6:W;
S.box(xa,0,z0,xb,0.9,z0+1.6,h.id==='gran'?'#B8A07A':'#E8E6E0','b');
S.box(xa-0.02,0.9,z0,xb+0.02,0.94,z0+1.62,h.id==='gran'?'#6E5A44':'#5A5E62','b');
});
S.box(W-0.7,0,z0+1.7,W-0.02,1.85,z0+2.4,'#F2F2EE','b');
S.box(-0.55,0.72,z1-2.2,0.55,0.76,z1-1.3,h.id==='own'?'#C8A882':'#A8845A','b');
[[-0.5,z1-2.15],[0.5,z1-2.15],[-0.5,z1-1.35],[0.5,z1-1.35]].forEach(function(p){S.cyl(p[0],0,p[1],0.03,0.03,0.72,6,'#6A4A30',false,false);});
}


function buildHall(id){
return function(ctx){
var h=HOMES[id];
ctx.group.children.forEach(function(o){if(o&&(o.name==='pitch'||o.name==='creases'||o.name==='ring-dots'))o.visible=false;});
shell(ctx,h);
dressing(ctx,h);
h.items.forEach(function(it){if(it.id==='rug')rugPlane(ctx,h,it);else thing(ctx,h,it);});
frames(ctx,h);
gapDoors(ctx,h);
farRoom(ctx,h);
};
}
function paintFloor(col){
return function(g,R){g.fillStyle=col;g.fillRect(-R,-R,2*R,2*R);};
}
ORDER.forEach(function(id){
var h=HOMES[id],L=h.look;
TC.Stadium.defineVenue(META[h.venue],{

sky:{top:'#E8E2D6',mid:'#E8E2D6',horizon:'#E8E2D6',bottom:'#E8E2D6',midH:0.3,sunColor:'#FFF2D6',glowColor:'#FFE6B0',glow:0,disc:0},
fog:[L.wall,300,900],hemi:['#FFF4E2','#8A7058',id==='gran'?0.9:0.95],sun:['#FFEED6',id==='gran'?0.5:0.55],amb:['#FFF0DC',0.16],sunPos:[1.5,40,6],
clouds:{count:0,top:'#FFFFFF',bottom:'#FFFFFF',warm:'#FFFFFF'},
bakeSectors:4,crowdMax:0,fill:0,mow:'paint',groundPaint:paintFloor(L.floor),groundKey:'hall:'+id+':'+L.floor,rope:'none',screens:'wall',boards:'none',led:false,zing:false,deckGround:'grass',
grass:{light:L.floor,dark:L.floor,edge:L.floor},exitA:172,
nameCell:{text:h.name,bg:'#2E3A5A',fg:'#F4F1E6',ac:'#F4C21C'},signCells:[{text:'MIND THE CEILING',bg:'#F4F2EC',fg:'#2E3A5A',ac:'#F4C21C'}],
sponsors:['CORNER SHOP','BIKE SHOP','BAKERY','NEWSAGENT'],
fans:{homeShare:0,awayShare:0},
shirts:['#F4F1EA','#3D8BD9','#E8473C','#F6C445','#3FAE7A','#E2789E']
},buildHall(id));
});
off();
})(typeof window!=='undefined'?window:globalThis);
