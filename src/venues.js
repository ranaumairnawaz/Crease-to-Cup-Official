













(function(TC){
'use strict';
if(!TC.Stadium|| !TC.Stadium.defineVenue)return;
var K=TC.Stadium.kit||{};


var META={
village:{id:'village',name:'Hambledon Green',short:'Hambledon',country:'ENG',time:'day',kind:'village',capacity:300,
ambience:['countryside','cows','church-bells','birds'],
pitch:{pace:0.35,spin:0.4,bounce:0.3,kind:'green'},
blurb:'Thatched pavilion and tea at four. Cows graze over the fence at deep midwicket.'},
beach:{id:'beach',name:'Manly Oval',short:'Manly Oval',country:'AUS',time:'day',kind:'club',capacity:5000,
ambience:['surf','seagulls','surf-club'],
pitch:{pace:0.7,spin:0.3,bounce:0.8,kind:'flat'},
blurb:'Surf at long-off, beach huts at long-on. The sea breeze helps the swing bowlers after lunch.'},
megabowl:{id:'megabowl',name:'DY Patil Stadium',short:'DY Patil',country:'IND',time:'night',kind:'arena',capacity:110000,
ambience:['big-crowd','horns','drums'],
pitch:{pace:0.35,spin:0.85,bounce:0.4,kind:'dry'},
blurb:'A hundred and ten thousand seats under a ring of lights. The pitch is dry and turns from the first day.'},
koppie:{id:'koppie',name:'Kingsmead Stadium',short:'Kingsmead',country:'RSA',time:'day',kind:'stadium',capacity:22000,
ambience:['braai','hadeda','birds'],
pitch:{pace:0.85,spin:0.25,bounce:0.85,kind:'green'},
blurb:'Thin air and quick bounce, with jacarandas on the grass banks. Families braai on the hill all day.'},
snowline:{id:'snowline',name:'Queenstown Events Centre',short:'Queenstown',country:'NZL',time:'day',kind:'club',capacity:3500,
ambience:['mountain-wind','lake','cowbells'],
pitch:{pace:0.7,spin:0.3,bounce:0.6,kind:'green'},
blurb:'Snow on the peaks, a lake beyond cover and a log pavilion. The morning wind off the lake helps the seamers.'},
cay:{id:'cay',name:'Daren Sammy Stadium',short:'St Lucia',country:'WIN',time:'dusk',kind:'club',capacity:2500,
ambience:['surf','steel-pan','gulls'],
pitch:{pace:0.45,spin:0.7,bounce:0.4,kind:'cracked'},
blurb:'A small island ground with the sea on three sides. The pitch cracks in the sun and turns by the evening.'},

fort:{id:'fort',name:'Galle International Stadium',short:'Galle',country:'SRI',time:'day',kind:'stadium',capacity:16000,
ambience:['surf','gulls','drums','horns','crows'],
pitch:{pace:0.3,spin:0.9,bounce:0.35,kind:'dry'},
blurb:'Ramparts, a clock tower and the ocean right behind. The best seats are on the fort wall, and they\'re free.'},
mirage:{id:'mirage',name:'Sharjah Cricket Stadium',short:'Sharjah',country:null,time:'night',kind:'arena',capacity:30000,
ambience:['wind','pa','falcons','sparse-crowd'],
pitch:{pace:0.4,spin:0.65,bounce:0.4,kind:'dry'},
blurb:'Thirty thousand seats in the dunes under the best lights in cricket. The dew comes down after dark.'},
patang:{id:'patang',name:'Iqbal Stadium',short:'Iqbal Stadium',country:'PAK',time:'night',kind:'stadium',capacity:27000,
ambience:['big-crowd','horns','drums','call-and-response','city'],
pitch:{pace:0.65,spin:0.35,bounce:0.5,kind:'flat'},
blurb:'Green on one side, white on the other, and they answer each other all night. The rooftops over the road fill up too.'}
};


function rotM(ax,ay,az,x,y,z,sx,sy,sz){
return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(ax,ay,az)),
new THREE.Vector3(sx,sy===undefined?sx:sy,sz===undefined?sx:sz));
}

function palmGeo(){
var B=new K.Batch({aux:true,jitter:0.1}),x=0,y=0,lean=0,i;
B.aux=0;
for(i=0;i<7;i++){
var h=1.35,nx=x+Math.sin(lean)*h,ny=y+Math.cos(lean)*h,r0=0.26-i*0.02,r1=r0-0.02;
B.push(rotM(0,0,-lean,x,y,0,1));
B.cyl(0,0,0,r0,r1,h+0.04,6,i%2?'#8A6A48':'#7A5C3E',false,false);
B.pop();
x=nx;y=ny;lean+=0.07;
}
B.box(x-0.2,y-0.2,-0.2,x+0.2,y+0.15,0.2,'#6B4F35');
[[0.25,-0.1,0.12],[-0.2,-0.15,0.1],[0.05,-0.2,-0.22]].forEach(function(c){B.box(x+c[0]-0.13,y+c[1]-0.13,c[2]-0.13,x+c[0]+0.13,y+c[1]+0.13,c[2]+0.13,'#5A4A2A');});
B.aux=1;
for(i=0;i<8;i++){
var a=i/8*K.TAU+0.2,L=3.4+(i%3)*0.5,dx=Math.cos(a),dz=Math.sin(a),px= -dz*0.45,pz=dx*0.45;
var mx=x+dx*L*0.55,my=y+0.55,mz=dz*L*0.55,ex=x+dx*L,ey=y-1.3-(i%2)*0.4,ez=dz*L;
B.quadH([x,y+0.1,0],[mx+px,my,mz+pz],[mx,my+0.05,mz],[x,y+0.1,0],'#FFFFFF',[0,1,0]);
B.triH([x,y+0.1,0],[mx+px,my,mz+pz],[mx-px,my,mz-pz],'#FFFFFF',[0,1,0]);
B.triH([mx+px,my,mz+pz],[ex,ey,ez],[mx-px,my,mz-pz],'#E8E8E8',[0,1,0]);
B.triH([x,y+0.08,0],[mx-px,my-0.05,mz-pz],[mx+px,my-0.05,mz+pz],'#CFCFCF',[0,-1,0]);
B.triH([mx+px,my-0.05,mz+pz],[mx-px,my-0.05,mz-pz],[ex,ey-0.05,ez],'#C4C4C4',[0,-1,0]);
}
return B.build();
}

function jacarandaGeo(){
var B=new K.Batch({aux:true,jitter:0.14});
B.aux=0;
B.cyl(0,0,0,0.32,0.22,3.2,6,'#6E6460',false,false);
B.beam([0,2.6,0],[1.4,4.0,0.3],0.22,'#6E6460');B.beam([0,2.8,0],[-1.2,4.1,-0.4],0.2,'#6E6460');
B.aux=1;
var ico=new THREE.IcosahedronGeometry(1,0);
[[0,4.6,0,2.6,0.55],[1.9,4.3,0.6,1.9,0.6],[-1.8,4.4,-0.6,2.0,0.6],[0.4,5.3,-0.4,1.8,0.55],[-0.5,4.2,1.5,1.7,0.6],[0.6,4.3,-1.7,1.6,0.6]].forEach(function(b){
B.geo(ico,function(nx,ny){return ny>0.25?'#FFFFFF':ny> -0.3?'#E2E2E2':'#B8B8B8';},rotM(b[0],b[1]*0.6,b[2],b[0],b[1],b[2],b[3],b[3]*b[4],b[3]));
});
ico.dispose();
return B.build();
}



function cottageGeo(v){
v=v||0;
var B=new K.Batch({aux:true,jitter:0.05});
var slate=v===1,RC=slate?'#6A7078':'#C9A45C',RE=slate?'#565C64':'#A8853F',th=slate?0.2:0.55,ey=slate?2.75:2.4;
B.aux=1;
B.box(-3.6,0,-2.6,3.6,2.9,2.6,'#FFFFFF','bt');
B.tri([3.6,2.9,2.6],[3.6,2.9,-2.6],[3.6,4.6,0],'#FFFFFF');B.tri([-3.6,2.9,-2.6],[-3.6,2.9,2.6],[-3.6,4.6,0],'#FFFFFF');
B.aux=2;
B.slab([-4.0,ey,3.2],[4.0,ey,3.2],[4.0,5.3,0],[-4.0,5.3,0],th,RC,RE);
B.slab([4.0,ey,-3.2],[-4.0,ey,-3.2],[-4.0,5.3,0],[4.0,5.3,0],th,RC,RE);
B.aux=0;
B.box(-4.05,5.15,-0.35,4.05,slate?5.4:5.55,0.35,slate?'#7A5A4A':'#9C7A3A','b');
if(v===2){B.box(-4.1,2.6,-0.6,-3.3,6.2,0.4,'#8E4B3A','b');B.box(-4.2,6.2,-0.7,-3.2,6.4,0.5,'#6E3A2C','b');}
else{B.box(2.2,4.0,-1.2,2.9,6.1,-0.5,'#8E4B3A','b');B.box(2.1,6.1,-1.3,3.0,6.25,-0.4,'#6E3A2C','b');}
B.panel(-0.6,1.05,2.6,0.95,2.0,0,v===1?'#2F4A6A':v===2?'#7A2E2A':'#3E5A3A',0.02);
B.window(1.8,1.7,2.6,1.1,0.95,0,'#F4F1EA','#3A5064');
if(v!==2)B.window(-2.5,1.7,2.6,1.1,0.95,0,'#F4F1EA','#3A5064');
B.box(-3.0,0.2,2.6,-2.0,0.55,3.0,'#C84B6A','b');B.box(1.3,0.2,2.6,2.3,0.55,3.0,'#E8C547','b');
if(v===1){
B.slab([-1.4,2.35,3.4],[0.2,2.35,3.4],[0.2,2.75,2.6],[-1.4,2.75,2.6],0.08,'#6A7078','#F4F1EA');
B.beam([-1.3,2.3,2.62],[-1.3,2.0,3.0],0.06,'#F4F1EA');B.beam([0.1,2.3,2.62],[0.1,2.0,3.0],0.06,'#F4F1EA');
}
if(v===2){
B.aux=1;B.box(-6.1,0,-2.2,-3.6,2.0,1.8,'#FFFFFF','bt');
B.aux=2;B.slab([-6.5,1.85,2.2],[-3.55,2.85,2.2],[-3.55,2.85,-2.6],[-6.5,1.85,-2.6],0.4,RC,RE);
B.aux=1;B.triH([-6.1,2.0,1.8],[-3.6,2.0,1.8],[-3.6,2.75,1.8],'#FFFFFF',[0,0,1]);B.triH([-6.1,2.0,-2.2],[-3.6,2.75,-2.2],[-3.6,2.0,-2.2],'#FFFFFF',[0,0,-1]);
B.aux=0;B.window(-4.85,1.15,1.8,0.8,0.7,0,'#F4F1EA','#3A5064');
B.cyl(-5.7,0,2.3,0.38,0.4,0.9,7,'#2F5D3A',true,false);
}
return B.build();
}

function gazeboGeo(){
var B=new K.Batch({aux:true,jitter:0.04});
B.aux=0;
[[-1.4,-1.4],[1.4,-1.4],[1.4,1.4],[-1.4,1.4]].forEach(function(l){B.box(l[0]-0.04,0,l[1]-0.04,l[0]+0.04,2.1,l[1]+0.04,'#D8D8D8','bt');});
B.aux=1;
B.quadH([-1.5,2.1,1.5],[1.5,2.1,1.5],[0,2.9,0],[0,2.9,0],'#FFFFFF',[0,1,1]);
B.triH([-1.5,2.1,1.5],[1.5,2.1,1.5],[0,2.9,0],'#FFFFFF',[0,1,1]);
B.triH([1.5,2.1,1.5],[1.5,2.1,-1.5],[0,2.9,0],'#EDEDED',[1,1,0]);
B.triH([1.5,2.1,-1.5],[-1.5,2.1,-1.5],[0,2.9,0],'#FFFFFF',[0,1,-1]);
B.triH([-1.5,2.1,-1.5],[-1.5,2.1,1.5],[0,2.9,0],'#EDEDED',[-1,1,0]);
B.box(-1.5,1.85,-1.5,1.5,2.1,1.5,'#FFFFFF','tb');
return B.build();
}


function beachHutGeo(v){
v=v||0;
var B=new K.Batch({aux:true,jitter:0.03});
B.aux=0;B.box(-1.35,0,-1.4,1.35,0.35,v===2?2.3:1.7,'#E8E2D2','b');
if(v===2){
B.aux=1;B.box(-1.2,0.35,-1.2,1.2,2.6,1.2,'#FFFFFF','bt');
B.tri([-1.2,2.6,1.2],[1.2,2.6,1.2],[-1.2,3.2,1.2],'#FFFFFF');B.tri([1.2,2.6,-1.2],[-1.2,2.6,-1.2],[-1.2,3.2,-1.2],'#FFFFFF');
B.quadH([-1.2,2.6,1.2],[-1.2,3.2,1.2],[-1.2,3.2,-1.2],[-1.2,2.6,-1.2],'#FFFFFF',[-1,0,0]);
B.aux=0;B.slab([-1.45,3.3,1.55],[1.5,2.5,1.55],[1.5,2.5,-1.5],[-1.45,3.3,-1.5],0.12,'#F4F2EC','#D8D4CA');
B.beam([-1.25,0.35,2.25],[-1.25,1.2,2.25],0.06,'#F4F2EC');B.beam([1.25,0.35,2.25],[1.25,1.2,2.25],0.06,'#F4F2EC');
B.box(-1.3,1.15,2.2,1.3,1.22,2.3,'#F4F2EC','');
}else{
B.aux=1;B.box(-1.2,0.35,-1.2,1.2,2.5,1.2,'#FFFFFF','bt');
B.tri([-1.2,2.5,1.2],[1.2,2.5,1.2],[0,3.35,1.2],'#FFFFFF');B.tri([1.2,2.5,-1.2],[-1.2,2.5,-1.2],[0,3.35,-1.2],'#FFFFFF');
B.aux=0;
B.slab([-1.45,2.35,1.5],[0,3.45,1.5],[0,3.45,-1.45],[-1.45,2.35,-1.45],0.12,'#F4F2EC','#D8D4CA');
B.slab([0,3.45,1.5],[1.45,2.35,1.5],[1.45,2.35,-1.45],[0,3.45,-1.45],0.12,'#F4F2EC','#D8D4CA');
}
if(v===1){
B.panel(0,1.35,1.2,1.0,1.8,0,'#F4F2EC',0.02);B.panel(0,1.35,1.2,0.8,1.6,0,'#1E242C',0.03);
B.aux=1;B.panel(-0.4,1.35,1.6,0.8,1.6,-Math.PI/2,'#FFFFFF',0.0);B.panel(-0.4,1.35,1.6,0.8,1.6,Math.PI/2,'#FFFFFF',0.0);
B.aux=0;B.panel(0.78,1.0,1.2,0.46,0.8,0,'#F06292',0.04);
}else{
B.panel(0,1.35,1.2,1.0,1.8,0,'#F4F2EC',0.02);B.panel(0,1.35,1.2,0.8,1.6,0,'#3A4A5C',0.03);
}
return B.build();
}

function boatGeo(){
var B=new K.Batch({aux:true,jitter:0.04});
B.aux=1;
var hull=[[-3.2,0.9],[-3.3,1.0],[3.0,1.0],[4.2,1.25]];
B.quadH([-3.2,-0.3,-1.0],[3.0,-0.3,-1.0],[3.0,0.9,-1.25],[-3.3,0.9,-1.25],'#FFFFFF',[0,0,-1]);
B.quadH([-3.2,-0.3,1.0],[3.0,-0.3,1.0],[3.0,0.9,1.25],[-3.3,0.9,1.25],'#FFFFFF',[0,0,1]);
B.quadH([3.0,-0.3,-1.0],[4.3,1.1,0],[4.3,1.1,0],[3.0,0.9,-1.25],'#F0F0F0',[1,0,-1]);
B.triH([3.0,-0.3,-1.0],[4.3,1.1,0],[3.0,0.9,-1.25],'#F0F0F0',[1,0,-1]);
B.triH([3.0,-0.3,1.0],[4.3,1.1,0],[3.0,0.9,1.25],'#F0F0F0',[1,0,1]);
B.quadH([-3.2,-0.3,-1.0],[-3.2,-0.3,1.0],[-3.3,0.9,1.25],[-3.3,0.9,-1.25],'#E0E0E0',[-1,0,0]);
B.aux=0;
B.quadH([-3.3,0.9,-1.25],[3.0,0.9,-1.25],[3.0,0.9,1.25],[-3.3,0.9,1.25],'#D9CDB4',[0,1,0]);
B.triH([3.0,0.9,-1.25],[4.3,1.1,0],[3.0,0.9,1.25],'#D9CDB4',[0,1,0]);
B.box(-3.35,0.85,-1.3,3.0,1.0,-1.2,'#F4F2EC','b');B.box(-3.35,0.85,1.2,3.0,1.0,1.3,'#F4F2EC','b');
B.box(-1.9,0.9,-0.8,-0.2,2.3,0.8,'#F4F2EC','b');
B.box(-2.0,2.3,-0.9,-0.1,2.45,0.9,'#3E6E8E','b');
B.panel(-0.2,1.75,0,1.2,0.5,Math.PI/2,'#2A3A4A',0.02);
B.beam([0.9,0.9,0],[0.9,4.6,0],0.1,'#6B5A45');
return B.build();
}

function deckchairGeo(){
var B=new K.Batch({aux:true,jitter:0.03});
B.aux=0;
B.beam([-0.3,0,0.35],[-0.3,0.95,-0.3],0.05,'#8A6A48');B.beam([0.3,0,0.35],[0.3,0.95,-0.3],0.05,'#8A6A48');
B.beam([-0.3,0,-0.2],[-0.3,0.42,0.3],0.05,'#8A6A48');B.beam([0.3,0,-0.2],[0.3,0.42,0.3],0.05,'#8A6A48');
B.aux=1;
B.quadH([-0.28,0.3,0.32],[0.28,0.3,0.32],[0.28,0.92,-0.26],[-0.28,0.92,-0.26],'#FFFFFF',[0,1,1]);
B.aux=0;
B.quadH([-0.09,0.3,0.33],[0.09,0.3,0.33],[0.09,0.92,-0.25],[-0.09,0.92,-0.25],'#F4F2EC',[0,1,1]);
return B.build();
}

function umbrellaGeo(){
var B=new K.Batch({aux:true,jitter:0.03});
B.aux=0;B.beam([0,0,0],[0,2.3,0],0.06,'#E8E4DA');
for(var i=0;i<8;i++){
var a0=i/8*K.TAU,a1=(i+1)/8*K.TAU;
B.aux=i%2?0:1;
B.triH([0,2.45,0],[Math.sin(a0)*1.35,1.95,Math.cos(a0)*1.35],[Math.sin(a1)*1.35,1.95,Math.cos(a1)*1.35],i%2?'#F4F2EC':'#FFFFFF',[0,1,0]);
}
return B.build();
}



function shophouseGeo(v){
v=v||0;
var B=new K.Batch({aux:true,jitter:0.05}),H=v===1?7.4:4.2,dy=H-4.2;
B.aux=1;
B.box(-3.2,0,-3.0,3.2,H,3.0,'#FFFFFF','b');
B.aux=2;
B.quadH([-3.7,4.0+dy,3.5],[3.7,4.0+dy,3.5],[2.0,6.1+dy,0],[-2.0,6.1+dy,0],'#C8603C',[0,1,1]);
B.quadH([3.7,4.0+dy,-3.5],[-3.7,4.0+dy,-3.5],[-2.0,6.1+dy,0],[2.0,6.1+dy,0],'#B5532F',[0,1,-1]);
B.triH([3.7,4.0+dy,3.5],[3.7,4.0+dy,-3.5],[2.0,6.1+dy,0],'#BE5A35',[1,1,0]);
B.triH([-3.7,4.0+dy,-3.5],[-3.7,4.0+dy,3.5],[-2.0,6.1+dy,0],'#BE5A35',[-1,1,0]);
if(v!==2){
B.quadH([-3.4,3.1,3.0],[3.4,3.1,3.0],[3.4,2.6,4.9],[-3.4,2.6,4.9],'#A84B2C',[0,1,0.3]);
B.aux=0;
[-3.0,0,3.0].forEach(function(x){B.box(x-0.12,0,4.55,x+0.12,2.65,4.79,'#F4F0E6','bt');});
}else{
B.aux=0;
for(var k=0;k<6;k++){
var x0= -2.9+k*0.97;
B.quadH([x0,2.9,3.02],[x0+0.97,2.9,3.02],[x0+0.97,2.4,4.3],[x0,2.4,4.3],k%2?'#F4F0E6':'#2F6E5E',[0,1,1]);
}
B.cyl(1.6,5.4,-0.9,0.75,0.75,1.1,8,'#3A3E44',true,false);
}
B.panel(0,1.05,3.0,1.1,2.1,0,'#5A3A28',0.02);
B.panel(-2.0,1.7,3.0,1.0,1.2,0,'#2F6E5E',0.02);B.panel(2.0,1.7,3.0,1.0,1.2,0,'#2F6E5E',0.02);
if(v===1){
B.box(-2.4,4.4,3.0,2.4,4.55,3.9,'#E8E0D0','');
B.box(-2.4,4.55,3.82,2.4,5.4,3.9,'#F4F0E6','b');
B.panel(-1.3,5.6,3.0,0.9,1.5,0,'#2F6E5E',0.02);B.panel(1.3,5.6,3.0,0.9,1.5,0,'#2F6E5E',0.02);
}
return B.build();
}
var LEAF=['#4F8F3A','#5E9E45','#467F34','#6BA44C','#3F7A30'];
function clamp01(v){return v<0?0:v>1?1:v;}


function ringSeats(rs,a0,a1,spacing,rng,keep,y){
var out=[];
rs.forEach(function(r,ri){
K.addSeatRow(out,r,y===undefined? -0.3:y,a0,a1,spacing,function(a){
var dens=0.5+0.5*Math.sin(a*5+ri*1.7)*Math.sin(a*2.3+0.9);
return rng()>keep*(0.35+dens*0.65);
});
});
return out;
}
function bunting(S,p0,p1,sag,n,cols){K.bunting(S,p0,p1,sag,n,cols);}

function bank(S,profile,a0,a1,seg,cols){
for(var i=0;i<seg;i++){
var t0=a0+(a1-a0)*i/seg,t1=a0+(a1-a0)*(i+1)/seg;
for(var b=0;b<profile.length-1;b++){
var ra=profile[b][0],rb=profile[b+1][0],pa0=K.polar(ra,t0),pa1=K.polar(ra,t1),pb0=K.polar(rb,t0),pb1=K.polar(rb,t1);
S.quadH([pa0.x,profile[b][1],pa0.z],[pa1.x,profile[b][1],pa1.z],[pb1.x,profile[b+1][1],pb1.z],[pb0.x,profile[b+1][1],pb0.z],
cols[Math.min(b,cols.length-1)],[0,1,0]);
}
}
return function(r){
if(r<=profile[0][0])return profile[0][1];
for(var k=1;k<profile.length;k++)if(r<=profile[k][0]){var f=(r-profile[k-1][0])/(profile[k][0]-profile[k-1][0]);return profile[k-1][1]+(profile[k][1]-profile[k-1][1])*f;}
return profile[profile.length-1][1];
};
}


function buildVillage(ctx){
var S=ctx.S,E=ctx.E,rng=ctx.rng,DEG=K.DEG,TAU=K.TAU,PI=K.PI,polar=K.polar,i;

S.jit=0.1;
S.ring(77.9,-0.02,96,-0.02,0,TAU,120,'#5A9846','up');
var hedgeH=function(a){return 1.7+0.25*Math.sin(a*37)+0.15*Math.sin(a*91+1);};
for(i=0;i<160;i++){
var t0=i/160*TAU,t1=(i+1)/160*TAU,h0=hedgeH(t0),h1=hedgeH(t1);
var a0=polar(96,t0),a1=polar(96,t1),b0=polar(97.8,t0),b1=polar(97.8,t1);
S.quadH([a0.x,0,a0.z],[a1.x,0,a1.z],[a1.x,h1,a1.z],[a0.x,h0,a0.z],'#3D6A31',[-Math.sin(t0),0.1,Math.cos(t0)]);
S.quadH([a0.x,h0,a0.z],[a1.x,h1,a1.z],[b1.x,h1+0.15,b1.z],[b0.x,h0+0.15,b0.z],'#4C7E3C',[0,1,0]);
S.quadH([b0.x,h0+0.15,b0.z],[b1.x,h1+0.15,b1.z],[b1.x,0,b1.z],[b0.x,0,b0.z],'#36602C',[Math.sin(t0),0.1,-Math.cos(t0)]);
}
S.jit=0.04;
S.ring(97.8,0.01,103,0.01,0,TAU,96,'#BDB09A','up');
S.jit=0.14;

S.ring(103,0,760,0,0,TAU,64,'#6B9A50','up');
K.hillRing(S,330,400,470,60,function(a){return Math.max(6,22+12*Math.sin(2*a+0.6)+8*Math.sin(5*a+2.1)+4*Math.sin(11*a));},'#6C9A55','#8DB06A');
var fieldCols=['#6FA052','#7FAE58','#8DB05E','#A6B866','#5F9448','#C8B86A','#D6C64E','#8A7458','#74A454'];
var cell=46,rotC=Math.cos(0.36),rotS=Math.sin(0.36),gx,gz;
function fpt(u,v){return[u*rotC-v*rotS,0.15,u*rotS+v*rotC];}
S.jit=0.12;
for(gx= -7;gx<7;gx++){
for(gz= -7;gz<7;gz++){
var cs=[fpt(gx*cell,gz*cell),fpt((gx+1)*cell,gz*cell),fpt((gx+1)*cell,(gz+1)*cell),fpt(gx*cell,(gz+1)*cell)];
var rmin=1e9,rmax=0;
cs.forEach(function(c){var rr=Math.sqrt(c[0]*c[0]+c[2]*c[2]);rmin=Math.min(rmin,rr);rmax=Math.max(rmax,rr);});
if(rmin<108||rmax>320)continue;
S.quadH(cs[0],cs[1],cs[2],cs[3],fieldCols[Math.floor(rng()*fieldCols.length)],[0,1,0]);
if(rng()<0.55)S.beam([cs[0][0],0.6,cs[0][2]],[cs[1][0],0.6,cs[1][2]],1.2,'#3F6A33');
if(rng()<0.35)S.beam([cs[1][0],0.6,cs[1][2]],[cs[2][0],0.6,cs[2][2]],1.2,'#3F6A33');
}
}
S.jit=0.05;


var pz= -85,WALL='#F3ECDA',BEAM='#3B3028',THATCH='#C6A25A',THATCH2='#A9873F',BRICK='#9A5A44';
S.frame(0,0,pz,0);S.jit=0.04;
S.box(-11,0,-4.5,11,0.6,4.5,BRICK,'b');
S.box(-10.4,0.6,-4,10.4,4.0,3.6,WALL,'b');
for(var bx= -10.4;bx<=10.5;bx+=2.6)S.box(bx-0.13,0.6,3.6,bx+0.13,4.0,3.72,BEAM,'bn');
S.box(-10.4,2.25,3.6,10.4,2.45,3.72,BEAM,'bn');S.box(-10.4,3.85,3.6,10.4,4.05,3.72,BEAM,'bn');
[-7.8,-5.2,5.2,7.8].forEach(function(x){S.window(x,1.45,3.72,1.3,1.0,0,'#F4F1EA','#33475A');S.window(x,3.1,3.72,1.3,0.85,0,'#F4F1EA','#33475A');});
S.panel(0,1.65,3.72,2.4,2.1,0,'#4A3426',0.02);S.panel(0,1.65,3.72,1.0,2.0,0,'#6B4A32',0.04);

S.box(-10.6,0.6,3.6,10.6,0.82,6.4,'#9C7A55','b');
for(var px= -10.2;px<=10.3;px+=3.4)S.box(px-0.12,0.82,6.0,px+0.12,3.9,6.24,'#E9E2D0','b');

S.jit=0.03;
S.slab([-12.2,3.5,7.2],[12.2,3.5,7.2],[9.4,8.6,0],[-9.4,8.6,0],0.7,THATCH,THATCH2);
S.slab([12.2,3.5,-5.6],[-12.2,3.5,-5.6],[-9.4,8.6,0],[9.4,8.6,0],0.7,THATCH,THATCH2);
S.triH([12.2,3.5,7.2],[12.2,3.5,-5.6],[9.4,8.6,0],'#B8964E',[1,0.6,0]);
S.triH([-12.2,3.5,-5.6],[-12.2,3.5,7.2],[-9.4,8.6,0],'#B8964E',[-1,0.6,0]);
S.box(-9.6,8.35,-0.45,9.6,8.95,0.45,'#A0803A','b');
[-5.5,5.5].forEach(function(dx){
S.slab([dx-1.6,5.6,4.6],[dx+1.6,5.6,4.6],[dx+1.2,7.0,2.4],[dx-1.2,7.0,2.4],0.4,THATCH,THATCH2);
S.window(dx,5.55,3.52,1.1,0.6,0,'#F4F1EA','#33475A');
});

S.box(-1.1,8.9,-1.1,1.1,10.4,1.1,WALL,'b');
S.triH([-1.4,10.4,1.4],[1.4,10.4,1.4],[0,12.0,0],'#5E7E5A',[0,1,1]);S.triH([1.4,10.4,1.4],[1.4,10.4,-1.4],[0,12.0,0],'#4E6E4A',[1,1,0]);
S.triH([1.4,10.4,-1.4],[-1.4,10.4,-1.4],[0,12.0,0],'#5E7E5A',[0,1,-1]);S.triH([-1.4,10.4,-1.4],[-1.4,10.4,1.4],[0,12.0,0],'#4E6E4A',[-1,1,0]);
S.beam([0,12,0],[0,13.4,0],0.06,'#2A2A2A');
S.box(-0.45,13.05,-0.03,0.4,13.35,0.03,'#2A2A2A');S.box(0.25,13.3,-0.03,0.42,13.6,0.03,'#2A2A2A');
S.box(-0.6,12.6,-0.03,0.6,12.65,0.03,'#2A2A2A');S.box(-0.03,12.6,-0.6,0.03,12.65,0.6,'#2A2A2A');
S.box(7.2,6.8,-2.6,8.2,10.2,-1.6,BRICK,'b');S.box(7.1,10.2,-2.7,8.3,10.5,-1.5,'#7A4A38','b');

[-8.5,-1.7,1.7,8.5].forEach(function(x){S.box(x-0.3,3.0,6.0,x+0.3,3.45,6.4,'#C2456A','');S.box(x-0.18,3.3,6.05,x+0.18,3.6,6.35,'#7A3FA0','');});
S.identity();S.jit=0.06;
ctx.signs.push({x:0,y:4.35,z:pz+7.4,yaw:0,s:0.95,cell:K.CELL.VENUE});


K.side(ctx,'village-pavilion',function(){
S.frame(0,0,pz,0);
S.box(-14.6,0,-3.2,-10.4,2.4,1.9,'#E9E2D0','b');
S.slab([-14.95,2.25,2.3],[-10.3,3.05,2.3],[-10.3,3.05,-3.6],[-14.95,2.25,-3.6],0.1,'#6E7A70','#5A665C');
S.panel(-12.6,1.05,1.9,2.2,2.0,0,'#5E7F5A',0.03);S.panel(-12.6,1.05,1.9,0.08,2.0,0,'#3E5A3A',0.05);
S.identity();
[[15.5,87.4,'#8E2F2A',0.12],[18.7,88.6,'#D9D2B8',-0.08],[-16.2,88.2,'#3E5E7A',0.05]].forEach(function(c){
var cq=polar(c[1],c[0]*DEG);
S.frame(cq.x,0,cq.z,K.yawToCenter(cq.x,cq.z)+PI/2+c[3]);K.bits.car(S,c[2]);
});
S.identity();
});

var bCols=['#C62828','#F4F1EA','#1565C0','#F9A825','#2E7D32'];
bunting(S,[-10.4,3.7,pz+6.3],[10.4,3.7,pz+6.3],0.5,26,bCols);
var tentA= -27*DEG,tp=polar(80,tentA);
bunting(S,[-10.6,3.6,pz+6.4],[tp.x+3,3.3,tp.z+1.5],1.2,22,bCols);


S.frame(tp.x,0,tp.z,K.yawToCenter(tp.x,tp.z));S.jit=0.02;
for(i=0;i<8;i++){
var tx0= -4+i,col=i%2?'#F4F2EC':'#2F7A45';
S.quad([tx0,0,-2.6],[tx0+1,0,-2.6],[tx0+1,2.3,-2.6],[tx0,2.3,-2.6],col);
S.quad([tx0+1,0,-2.6],[tx0,0,-2.6],[tx0,2.3,-2.6],[tx0+1,2.3,-2.6],col);
}
[-1,1].forEach(function(sg){
S.quadH([sg*4,0,-2.6],[sg*4,0,2.6],[sg*4,2.3,2.6],[sg*4,2.3,-2.6],'#F4F2EC',[sg,0,0]);
S.triH([sg*4,2.3,-2.6],[sg*4,2.3,2.6],[sg*4,3.9,0],'#F4F2EC',[sg,0,0]);
});
S.slab([-4.3,2.2,2.9],[4.3,2.2,2.9],[4.3,3.95,0],[-4.3,3.95,0],0.08,'#F4F2EC','#2F7A45');
S.slab([4.3,2.2,-2.9],[-4.3,2.2,-2.9],[-4.3,3.95,0],[4.3,3.95,0],0.08,'#2F7A45','#2F7A45');
for(i=0;i<12;i++){
var vx= -4.3+i*8.6/12;
S.triH([vx,2.2,2.92],[vx+8.6/12,2.2,2.92],[vx+4.3/12,1.85,2.92],i%2?'#2F7A45':'#F4F2EC',[0,0,1]);
}
[-4,0,4].forEach(function(x){S.beam([x,0,2.6],[x,2.3,2.6],0.08,'#E8E4DA');});
S.box(-2.8,0.75,0.2,2.8,0.82,1.2,'#FBFBF6','b');
S.box(-2.8,0.25,1.15,2.8,0.82,1.22,'#FBFBF6','b');
S.cyl(-1.8,0.82,0.7,0.22,0.2,0.55,8,'#B8BCC2',true,false);
[[-0.6,'#E8C547'],[0.2,'#C2456A'],[1.0,'#8A5A3A'],[1.8,'#F4E6C8']].forEach(function(c){S.cyl(c[0],0.82,0.7,0.2,0.18,0.12,8,c[1],true,false);});
S.identity();S.jit=0.06;
ctx.signs.push({x:tp.x+Math.sin(tentA+PI)*3.0,y:2.35,z:tp.z-Math.cos(tentA+PI)*3.0,yaw:K.yawToCenter(tp.x,tp.z),s:0.62,cell:K.CELL.EXTRA1});


var sb=polar(81,24*DEG),sbYaw=K.yawToCenter(sb.x,sb.z);
S.frame(sb.x,0,sb.z,sbYaw);
S.box(-2.4,0,-1.6,2.4,2.6,1.6,'#7A5A3E','b');
S.slab([-2.8,2.5,2.0],[2.8,2.5,2.0],[2.8,3.3,-2.0],[-2.8,3.3,-2.0],0.15,'#3E4A3A','#2E382C');
S.box(-2.0,0.9,1.6,2.0,2.2,1.68,'#1B1E22','b');
for(i=0;i<3;i++)S.box(-1.7+i*1.2,1.15,1.68,-0.9+i*1.2,1.95,1.72,'#F4F2EC','b');

K.side(ctx,'village-scorebox',function(){
['9','6','4'].forEach(function(d,k){K.bits.digits(S,d,-1.46+k*1.2,1.27,1.73,0.56,'#1B1E22',40+k);});
[5,5,4].forEach(function(n,k){K.bits.word(S,n,-1.7+k*1.2,2.0,1.69,0.11,'#F4F2EC',50+k);});
});
S.identity();
S.frame(-14,0,-79,0.3);
S.cyl(0,0,0,0.7,0.7,0.01,10,'#3A3E44',false,false);
S.box(-1.3,0.1,-0.7,1.3,1.3,0.7,'#4A5A3E','b');S.box(-1.6,1.3,-0.15,-1.3,1.45,0.15,'#2A2A2A');S.beam([1.3,0.8,0],[3.2,1.2,0],0.08,'#2A2A2A');
S.identity();


var ch=polar(132,6.5*DEG),chYaw=K.yawToCenter(ch.x,ch.z);
S.frame(ch.x,0,ch.z,chYaw);S.jit=0.05;
S.box(-2.8,0,-2.8,2.8,12,2.8,'#B7AE9C','b');
S.box(-3.0,11.5,-3.0,3.0,12.3,3.0,'#A69C88','b');
S.cyl(0,12.3,0,2.6,0.05,13,8,'#5F6A72',false,false);
S.box(-4.2,0,-16,4.2,7.5,-2.8,'#B7AE9C','b');
S.slab([-4.8,7.2,-2.6],[0,11.0,-2.6],[0,11.0,-16.4],[-4.8,7.2,-16.4],0.25,'#5F6A72','#4F5860');
S.slab([0,11.0,-2.6],[4.8,7.2,-2.6],[4.8,7.2,-16.4],[0,11.0,-16.4],0.25,'#5F6A72','#4F5860');
S.window(0,7.5,2.8,1.0,1.8,0,'#8A8270','#2C3640');
S.panel(0,9.6,2.82,1.4,1.4,0,'#E8E2CC',0.03);
S.identity();S.jit=0.06;


var cott=ctx.propKind('cottage','cottages',function(){return[cottageGeo(0),cottageGeo(1),cottageGeo(2)];});
var oak=ctx.inst.oak||(ctx.inst.oak=[]);
var walls=['#F6F0DE','#F2E2D2','#FFFFFF','#EFE6C8','#F4D9CF'];
[[108,30,112,13],[112,-150,-100,11],[116,120,165,12]].forEach(function(row){
var a=row[1]*DEG,end=row[2]*DEG;
while(a<end){
var pp=polar(row[0]+(rng()-0.5)*4,a);
cott.push({x:pp.x,y:0,z:pp.z,yaw:K.yawToCenter(pp.x,pp.z)+(rng()-0.5)*0.25,s:0.95+rng()*0.2,color:walls[Math.floor(rng()*walls.length)]});
a+=(row[3]+rng()*5)/row[0];
}
});
for(i=0;i<46;i++){
var ta=rng()*TAU;
if(K.angDist(ta,0)<9*DEG)continue;
var tr=99+rng()*9,tq=polar(tr,ta);
oak.push({x:tq.x,y:0,z:tq.z,yaw:rng()*TAU,s:1.1+rng()*0.6});
}
[[-17,-92,1.6],[16,-93,1.5],[-26,-95,1.35],[27,-97,1.4],[-9,-102,1.7],[10,-104,1.6],[4,-114,1.5]].forEach(function(t){
oak.push({x:t[0],y:0,z:t[1],yaw:rng()*TAU,s:t[2]});
});
for(i=0;i<40;i++){var tf=polar(130+rng()*140,rng()*TAU);oak.push({x:tf.x,y:0,z:tf.z,yaw:rng()*TAU,s:1.2+rng()*0.8});}
oak.forEach(function(t){if(!t.color)t.color=LEAF[Math.floor(rng()*LEAF.length)];});





var near=K.animals(ctx),herd=near;
var coat=['#FFFFFF','#F4F0E8','#8B5A3C','#3A2A22','#FFFFFF','#C89A6A'];
[[-31,91.5,0.15],[-35,92.8,-0.4]].forEach(function(c,k){
var cp=polar(c[1],c[0]*DEG);
near.cow(cp.x,cp.z,K.yawToCenter(cp.x,cp.z)+c[2],1,coat[0],1.3+k*2.4);
});
for(i=0;i<12;i++){
var ca=(-120+rng()*75)*DEG,cr=110+rng()*60,cq=polar(cr,ca);
herd.cow(cq.x,cq.z,rng()*TAU,0.95+rng()*0.1,coat[Math.floor(rng()*coat.length)],i*1.7);
}
var dg=polar(66.4,10.5*DEG);
near.dog(dg.x,dg.z,K.yawToCenter(dg.x,dg.z),0.6);


var chairs=ctx.propKind('deckchair','deckchairs',deckchairGeo);
var stripes=['#2E7D32','#C62828','#1565C0','#F9A825','#6A1B9A','#00838F'];
var seats=[];
K.addSeatRow(seats,69.6,0.02,9*DEG,TAU-9*DEG,1.25,function(a){return rng()>0.55||K.angDist(a,PI)<12*DEG;});
seats.forEach(function(s){chairs.push({x:s.x,y:0,z:s.z,yaw:s.yaw,s:1,color:stripes[Math.floor(rng()*stripes.length)]});s.y=0.0;});
var benches=[];
[-1,1].forEach(function(sg){
for(var bx2=1.5;bx2<=9.6;bx2+=0.75)benches.push({x:sg*bx2,y:0.82,z:pz+5.0,yaw:0});
S.box(sg>0?1.2: -9.9,0.82,pz+4.7,sg>0?9.9: -1.2,1.25,pz+5.25,'#6B4A32','b');
});
var lawn=ringSeats([72.5,74.6],10*DEG,TAU-10*DEG,1.1,rng,0.42);
var tea=[];
for(i=0;i<14;i++){var tq2=polar(84.5+rng()*3,tentA+(rng()-0.5)*0.09);tea.push({x:tq2.x,y: -0.3,z:tq2.z,yaw:K.yawToCenter(tq2.x,tq2.z)+(rng()-0.5)*2});}
var blanketCols=['#C62828','#1565C0','#F9A825','#2E7D32','#EDE7F6','#AD1457'];
for(i=0;i<14;i++){
var ba=14*DEG+rng()*(TAU-28*DEG),br=73+rng()*4,bq=polar(br,ba),byaw=K.yawToCenter(bq.x,bq.z);
S.frame(bq.x,0.03,bq.z,byaw+(rng()-0.5)*0.4);S.jit=0;
S.quad([-0.8,0,0.6],[0.8,0,0.6],[0.8,0,-0.6],[-0.8,0,-0.6],blanketCols[i%blanketCols.length]);
S.identity();S.jit=0.06;
}
ctx.seatGroups.push({seats:seats,share:0.4});
ctx.seatGroups.push({seats:lawn,share:0.36});
ctx.seatGroups.push({seats:benches,share:0.14});
ctx.balcony=[-8.5,-6.8,-5.1,-1.7,1.7,5.1,6.8,8.5].map(function(x){return{x:x,y:0.82,z:pz+5.75,yaw:0};});
ctx.seatGroups.push({seats:tea,share:0.1});
}


function buildBeach(ctx){
var S=ctx.S,E=ctx.E,rng=ctx.rng,DEG=K.DEG,TAU=K.TAU,PI=K.PI,polar=K.polar,i;
var SEA0= -78*DEG,SEA1=128*DEG;
function seaSide(a){var d=((a-SEA0)%TAU+TAU)%TAU;return d<SEA1-SEA0;}
function shore(a){return 99+4*Math.sin(a*3+0.5)+2*Math.sin(a*7+1.3);}
S.jit=0.08;
S.ring(77.9,-0.02,82,-0.02,0,TAU,120,'#5FA34A','up');

for(i=0;i<96;i++){
var t0=SEA0+(SEA1-SEA0)*i/96,t1=SEA0+(SEA1-SEA0)*(i+1)/96;
var s0=shore(t0),s1=shore(t1);
var q0=polar(82,t0),q1=polar(82,t1),d0=polar(86,t0),d1=polar(86,t1),w0=polar(s0,t0),w1=polar(s1,t1);
S.quadH([q0.x,-0.02,q0.z],[q1.x,-0.02,q1.z],[d1.x,0.45,d1.z],[d0.x,0.45,d0.z],'#E9D7A6',[0,1,0]);
S.quadH([d0.x,0.45,d0.z],[d1.x,0.45,d1.z],[w1.x,-0.2,w1.z],[w0.x,-0.2,w0.z],['#EEDDAE','#EEDDAE','#D9C38E','#D9C38E'],[0,1,0]);
}
var landA0=SEA1,landA1=SEA0+TAU;
var bankY=bank(S,[[82,0],[84,0.5],[90,2.6],[96,3.6],[99,3.7],[100.5,3.7],[106,3.7]],landA0,landA1,90,['#5E9F48','#6AA851','#79B05A','#C9C2B4','#B9B2A4','#8A8478']);
S.ring(106,3.7,108,0,landA0,landA1,60,'#7E786E','out');
S.ring(108,0,760,0,landA0,landA1,40,'#6E9E52','up');
S.jit=0.05;

K.water(ctx,{r0:100,r1:900,a0:SEA0-0.05,a1:SEA1+0.05,seg:72,shore:shore,y: -0.22,
shallow:'#5FD0D2',deep:'#1E7FB8',far:'#2C6FA8',glint:'#FFFFFF',glintAmt:0.32,foam:'#F4FBFB'});
for(i=0;i<3;i++){
for(var k=0;k<40;k++){
var wa=SEA0+0.1+(SEA1-SEA0-0.2)*(k+rng()*0.6)/40,wr=shore(wa)+7+i*7+rng()*2;
var wb=wa+(1.5+rng()*3)/wr,w0b=polar(wr,wa),w1b=polar(wr,wb),w2b=polar(wr+0.8,wb),w3b=polar(wr+0.8,wa);
S.quadH([w0b.x,-0.15,w0b.z],[w1b.x,-0.15,w1b.z],[w2b.x,-0.15,w2b.z],[w3b.x,-0.15,w3b.z],'#E8F6F6',[0,1,0]);
}
}

K.mountains(S,{r0:230,r1:420,a0: -96*DEG,a1: -48*DEG,seg:12,h:function(a){return 26+14*Math.sin((a+96*DEG)/(48*DEG)*PI);},
rock:'#7A6E5A',rockDark:'#66604E',grass:'#5E8E46'});
var pine=ctx.inst.pine||(ctx.inst.pine=[]);
for(i=0;i<16;i++){var hp=polar(250+rng()*60,(-90+rng()*36)*DEG);pine.push({x:hp.x,y:18+rng()*10,z:hp.z,yaw:rng()*TAU,s:2.4+rng()*0.8,color:'#2F5E36'});}


var lg=polar(95,7*DEG);
S.frame(lg.x,sandY(95,7*DEG)-0.1,lg.z,K.yawToCenter(lg.x,lg.z));S.jit=0.03;
[[-1.2,-1.2],[1.2,-1.2],[1.2,1.2],[-1.2,1.2]].forEach(function(l){S.beam([l[0],0,l[1]],[l[0]*0.8,4.2,l[1]*0.8],0.16,'#E8E4DA');});
S.box(-1.6,4.2,-1.6,1.6,6.4,1.6,'#D32F2F','b');
S.box(-1.3,5.0,1.6,1.3,6.0,1.64,'#2A3A4A','b');
S.slab([-2.0,6.3,2.0],[2.0,6.3,2.0],[2.0,6.9,-2.0],[-2.0,6.9,-2.0],0.15,'#F9D23C','#D9B21C');
S.beam([1.4,6.9,1.4],[1.4,9.4,1.4],0.08,'#E8E4DA');
S.quad([1.4,8.5,1.4],[2.9,8.5,1.4],[2.9,9.35,1.4],[1.4,9.35,1.4],'#D32F2F');S.quad([2.9,8.5,1.4],[1.4,8.5,1.4],[1.4,9.35,1.4],[2.9,9.35,1.4],'#F9D23C');
S.identity();
[[-4,97.5],[11,97.5]].forEach(function(f){var fp=polar(f[1],f[0]*DEG);K.flag(S,fp.x,0,fp.z,K.yawToCenter(fp.x,fp.z)+PI/2,3.4,1.1,'#F9D23C','#D32F2F');});
var cn=polar(118,-3*DEG);
S.frame(cn.x,-0.15,cn.z,1.2);S.jit=0;
S.box(-2.6,0,-0.35,2.6,0.32,0.35,'#F28C28','');S.box(-0.25,0.32,-0.2,0.25,0.95,0.2,'#14264A','b');
S.box(-0.17,0.95,-0.17,0.17,1.25,0.17,'#D9A57E','b');S.beam([-1.3,0.75,0.6],[1.3,1.25,-0.6],0.06,'#E8E4DA');
S.identity();S.jit=0.05;


var pa=48*DEG,pr0=97,pr1=190;
for(var r=pr0;r<=pr1;r+=9){
var pq=polar(r,pa),pyaw=K.yawToCenter(pq.x,pq.z);
S.frame(pq.x,0,pq.z,pyaw);
[-2.4,2.4].forEach(function(x){S.box(x-0.25,-3,-0.25,x+0.25,2.2,0.25,'#6E5A46','b');});
S.identity();
}
var pA=polar(pr0,pa),pB=polar(pr1,pa),side=[Math.cos(pa)*2.8,Math.sin(pa)*2.8];
S.quadH([pA.x-side[0],2.2,pA.z-side[1]],[pA.x+side[0],2.2,pA.z+side[1]],[pB.x+side[0],2.2,pB.z+side[1]],[pB.x-side[0],2.2,pB.z-side[1]],'#A88A64',[0,1,0]);
S.quadH([pA.x-side[0],1.9,pA.z-side[1]],[pA.x+side[0],1.9,pA.z+side[1]],[pB.x+side[0],1.9,pB.z+side[1]],[pB.x-side[0],1.9,pB.z-side[1]],'#5E4A38',[0,-1,0]);
S.frame(pB.x,2.2,pB.z,K.yawToCenter(pB.x,pB.z));
S.box(-4,0,-4,4,3.4,4,'#F4F2EC','b');
S.slab([-4.6,3.3,4.6],[4.6,3.3,4.6],[4.6,4.8,-4.6],[-4.6,4.8,-4.6],0.2,'#1E88E5','#1565C0');
S.panel(0,1.7,4,5,1.6,0,'#2A3A4A',0.03);
S.identity();


var sc=polar(104,-100*DEG),scYaw=K.yawToCenter(sc.x,sc.z);
S.frame(sc.x,3.7,sc.z,scYaw);S.jit=0.04;
S.box(-14.2,-3.8,-5.2,14.2,0.05,5.2,'#D8D2C4','b');
S.box(-14,0,-5,14,4.2,5,'#F4F2EC','b');
S.box(-12,4.2,-5,12,8.0,3,'#F4F2EC','b');
S.box(-14.5,4.0,3,14.5,4.3,6.2,'#1E5AA8','b');
S.box(-14.5,4.3,6.0,14.5,5.3,6.2,'#E8E4DA','b');
for(var wx= -10.5;wx<=10.6;wx+=3.5){S.window(wx,2.1,5,2.4,2.0,0,'#1E5AA8','#3A6E8E');S.window(wx,6.1,3,2.4,1.7,0,'#1E5AA8','#3A6E8E');}
S.slab([-13,7.8,4.2],[13,7.8,4.2],[13,8.4,-5.6],[-13,8.4,-5.6],0.25,'#1E5AA8','#164A8E');
S.identity();S.jit=0.06;
ctx.signs.push({x:sc.x+Math.sin(scYaw)*6.3,y:3.7+4.75,z:sc.z+Math.cos(scYaw)*6.3,yaw:scYaw,s:1.6,cell:K.CELL.EXTRA1});
K.flag(S,sc.x+Math.sin(scYaw)*7.5+Math.cos(scYaw)*15,3.7,sc.z+Math.cos(scYaw)*7.5-Math.sin(scYaw)*15,scYaw+PI/2,8,2.2,'#D32F2F','#F9D23C');
var huts=ctx.propKind('hut','beach-huts',function(){return[beachHutGeo(0),beachHutGeo(0),beachHutGeo(1),beachHutGeo(2)];});
var hutCols=['#E53935','#FDD835','#1E88E5','#43A047','#FB8C00','#8E24AA','#00ACC1','#F06292'];


var hutLast= -1;
function hutCol(k){var c=Math.floor(K.hash(k,3.7,21)*hutCols.length);if(c===hutLast)c=(c+3)%hutCols.length;hutLast=c;return hutCols[c];}
for(i=0;i<22;i++){
var ha=(138+i*4.1+(K.hash(i,1.3,22)-0.5)*1.3)*DEG,hq=polar(103.3,ha);
if(i===11||i===17)continue;
huts.push({x:hq.x,y:3.7,z:hq.z,yaw:K.yawToCenter(hq.x,hq.z)+(K.hash(i,2.1,23)-0.5)*0.12,s:1,color:hutCol(i)});
}
for(i=0;i<16;i++){
var ha2=(232+i*2.9+(K.hash(i,5.3,22)-0.5)*0.9)*DEG;if(K.angDist(ha2,-100*DEG)<10*DEG||i===6)continue;
var hq2=polar(103.3,ha2);
huts.push({x:hq2.x,y:3.7,z:hq2.z,yaw:K.yawToCenter(hq2.x,hq2.z)+(K.hash(i,6.1,23)-0.5)*0.12,s:1,color:hutCol(i+40)});
}
var palms=ctx.propKind('palm','palms',palmGeo);
var fronds=['#4E9A3E','#3F8A36','#5DAA47','#468E3A'];
for(i=0;i<30;i++){
var pa2=rng()*TAU,onSand=seaSide(pa2),pr=onSand?87+rng()*6:100+rng()*6;
if(K.angDist(pa2,0)<10*DEG&&onSand)continue;
var pq2=polar(pr,pa2);
palms.push({x:pq2.x,y:onSand?sandY(pr,pa2)-0.1:bankY(pr)-0.1,z:pq2.z,yaw:rng()*TAU,s:0.9+rng()*0.35,color:fronds[i%fronds.length]});
}
[[-12,91],[13,92.5],[18,89]].forEach(function(p){var q=polar(p[1],p[0]*DEG);palms.push({x:q.x,y:0.4,z:q.z,yaw:rng()*TAU,s:1.15,color:fronds[0]});});
function sandY(r,a){var sh=shore(a);return r<=86?0.45*(r-82)/4:0.45-0.65*Math.min(1,(r-86)/(sh-86));}
var umbs=ctx.propKind('umbrella','umbrellas',umbrellaGeo);
var umbCols=['#E53935','#FDD835','#1E88E5','#FB8C00','#43A047','#F06292'];
var sandSeats=[];
for(i=0;i<26;i++){
var ua=SEA0+0.15+rng()*(SEA1-SEA0-0.3);if(K.angDist(ua,0)<10*DEG)continue;
var ur=88+rng()*7,uq=polar(ur,ua);
umbs.push({x:uq.x,y:sandY(ur,ua)-0.1,z:uq.z,yaw:rng()*TAU,s:1,color:umbCols[i%umbCols.length]});
for(var sp=0;sp<2;sp++){var sq=polar(ur-1.2,ua+(sp-0.5)*0.02);sandSeats.push({x:sq.x,y:sandY(ur-1.2,ua)-0.3,z:sq.z,yaw:K.yawToCenter(sq.x,sq.z)});}
}

var bankSeats=[];
[86.5,88.6,90.7,92.8,94.6].forEach(function(rr,ri){
K.addSeatRow(bankSeats,rr,0,landA0+3*DEG,landA1-3*DEG,0.8,function(a){return rng()>0.62+0.25*Math.sin(a*6+ri);});
});
bankSeats.forEach(function(s){s.y=bankY(Math.sqrt(s.x*s.x+s.z*s.z))-0.3;});
var pierSeats=[];
for(i=0;i<16;i++){var pq3=polar(pr0+6+i*5.5,pa+(i%2?1: -1)*2.2/(pr0+i*5.5));pierSeats.push({x:pq3.x,y:1.9,z:pq3.z,yaw:K.yawToCenter(pq3.x,pq3.z)});}
ctx.seatGroups.push({seats:bankSeats,share:0.72});
ctx.seatGroups.push({seats:sandSeats,share:0.2});
ctx.seatGroups.push({seats:pierSeats,share:0.08});
ctx.balcony=[-12,-9.6,-7.2,-4.8,-2.4,2.4,4.8,7.2,9.6,12].map(function(x){
var c=Math.cos(scYaw),sn=Math.sin(scYaw);
return{x:sc.x+c*x+sn*4.9,y:8.0,z:sc.z-sn*x+c*4.9,yaw:scYaw};
});

var boats=ctx.propKind('boat','boats',boatGeo,'keep');
[[-8,260,1.6],[24,330,2.2],[70,220,1.8],[-40,300,2]].forEach(function(b){
var bq2=polar(b[1],b[0]*DEG);boats.push({x:bq2.x,y: -0.3,z:bq2.z,yaw:rng()*TAU,s:b[2],color:['#F4F2EC','#D32F2F','#1E5AA8','#F9D23C'][Math.floor(rng()*4)]});
});
}


function buildMegabowl(ctx){
var S=ctx.S,E=ctx.E,D=ctx.D,rng=ctx.rng,DEG=K.DEG,TAU=K.TAU,PI=K.PI,polar=K.polar,i,SEG=120;
var sec=8.5*DEG;
function inScreen(a){return K.angDist(a,0)<sec||K.angDist(a,PI)<sec;}
S.jit=0.04;
S.ring(77.9,-0.02,80.4,-0.02,0,TAU,120,'#5C5866','up');
S.ring(80.4,-0.02,760,-0.02,0,TAU,48,'#2E2A36','up');

K.wallRing(S,80.2,0,2.4,0,TAU,SEG,'#13183A','in');
K.wallRing(E,80.17,2.4,2.75,0,TAU,SEG,'#2BD4FF','in');
S.ring(80.15,2.76,80.9,2.76,0,TAU,SEG,'#C9CCD6','up');
var T=[{r0:80.9,y0:2.76,r1:99,y1:12.4},{r0:102.5,y0:17.5,r1:124,y1:35.5},{r0:127.5,y0:40.5,r1:152,y1:64}];
ctx.deckShade=[50,64,0.68];
var arcs=[[sec,PI-sec],[PI+sec,TAU-sec]];
arcs.forEach(function(ar){
var seg=Math.round((ar[1]-ar[0])/TAU*SEG);
K.deckSections(D,T[0].r0,T[0].y0,T[0].r1,T[0].y1,ar[0],ar[1],seg,0.88,18,['#FFFFFF','#FFD9A8','#FFFFFF','#C8DCFF'],0.9,5,18);
});
[[-sec,sec],[PI-sec,PI+sec]].forEach(function(ar){
K.seatRows(S,T[0].r0,T[0].r1,function(r){return T[0].y0+(T[0].y1-T[0].y0)*(r-T[0].r0)/(T[0].r1-T[0].r0);},ar[0],ar[1],4,0.88,['#121633','#151A3A','#1E2550','#222A58']);
});
K.deckSections(D,T[1].r0,T[1].y0,T[1].r1,T[1].y1,0,TAU,SEG,0.92,18,['#FFE8B0','#FFFFFF','#FFC8A0','#FFFFFF','#D0F0D8','#FFFFFF'],0.82,5,20);
K.deckSections(D,T[2].r0,T[2].y0,T[2].r1,T[2].y1,0,TAU,SEG,0.98,18,['#D8E4FF','#FFFFFF','#E8D8FF','#FFFFFF'],0.7,6,24);
S.ring(99,12.4,100.2,12.4,0,TAU,SEG,'#8C8A9A','up');
K.wallRing(S,100.2,12.4,17.5,0,TAU,SEG,'#262C5A','in');
S.ring(100.15,17.5,102.5,17.5,0,TAU,SEG,'#C9CCD6','up');
S.ring(124,35.5,125.2,35.5,0,TAU,SEG,'#8C8A9A','up');
K.wallRing(S,125.2,35.5,40.5,0,TAU,SEG,'#262C5A','in');
S.ring(125.15,40.5,127.5,40.5,0,TAU,SEG,'#C9CCD6','up');
K.wallRing(S,152,64,67,0,TAU,SEG,'#1E2238','in');
K.wallRing(S,154,0,67,0,TAU,72,'#3A3E52','out');

var pv0= -sec*1.6,pv1=sec*1.6;
K.wallRing(S,100.25,12.4,17.5,pv0,pv1,8,'#1A1E30','in');
var warm=['#F2B870','#E89E58','#FFD49A','#F6C27E'];
for(i=0;i<2;i++){
var yb=13.0+i*2.2;
for(var k=0;k<10;k++){
var box=rng()<0.85?warm[Math.floor(rng()*warm.length)]:'#8FB8E8';
for(var pn=0;pn<3;pn++){
var wa0=pv0+(pv1-pv0)*(k+0.08+pn*0.28)/10,wa1=pv0+(pv1-pv0)*(k+0.08+pn*0.28+0.24)/10;
E.ring(100.1,yb,100.1,yb+1.6,wa0,wa1,1,pn===1&&rng()<0.3?K.shade(box,0.75):box,'in');
}
}
}

var rf={r0:131,r1:158,yf:73,yb:69};
S.jit=0.02;
S.ring(rf.r0,rf.yf,rf.r1,rf.yb,0,TAU,SEG,'#B8BCC8','up');
S.ring(rf.r0,rf.yf-1.2,rf.r1,rf.yb-1.2,0,TAU,SEG,'#3C4058','down');
K.wallRing(S,rf.r0,rf.yf-1.2,rf.yf,0,TAU,SEG,'#E8EAF2','in');
for(i=0;i<60;i++){
var la=(i+0.5)/60*TAU,lp=polar(rf.r0+0.6,la);
E.frame(lp.x,rf.yf-2.1,lp.z,K.yawToCenter(lp.x,lp.z));
E.box(-2.2,0,-0.4,2.2,0.8,0.1,'#FFF6DE');
if(i%2===0)ctx.G.add(lp.x-Math.sin(la)*1.2,rf.yf-1.7,lp.z+Math.cos(la)*1.2,7.5,'#FFF1C8',0.55);
}
E.identity();
for(i=0;i<40;i++){
var ta=(i+0.5)/40*TAU,tp0=polar(rf.r0+0.5,ta),tp1=polar(rf.r1,ta);
S.beam([tp0.x,rf.yf+0.05,tp0.z],[tp1.x,rf.yb+4.5,tp1.z],0.5,'#CDD0DA');
S.beam([tp1.x,rf.yb,tp1.z],[tp1.x,rf.yb+4.5,tp1.z],0.5,'#CDD0DA');
}
S.jit=0.04;

for(i=0;i<44;i++){
var aa=(i+0.5)/44*TAU,w=0.5;
T.forEach(function(t,ti){
if(ti===0&&inScreen(aa))return;
S.ring(t.r0+0.05,t.y0+0.08,t.r1,t.y1+0.08,aa-w/t.r0,aa+w/t.r0,1,'#4A4860','up');
});
if(i%3===1&& !inScreen(aa)){
var vr0=92,vr1=94.2,dv=1.3/93,sl=(T[0].y1-T[0].y0)/(T[0].r1-T[0].r0);
S.ring(vr0,T[0].y0+(vr0-T[0].r0)*sl+0.1,vr1,T[0].y0+(vr1-T[0].r0)*sl+0.1,aa-dv,aa+dv,1,'#0E1024','up');
}
}

[[100.05,14.6,1.6,64]].forEach(function(rb,ri){
for(var j=0;j<rb[3];j++){
var ra=(j+0.5)/rb[3]*TAU;
if(ri===0&&K.angDist(ra,0)<sec*1.7)continue;
var rp=polar(rb[0],ra);
ctx.ribbons.push({x:rp.x,y:rb[1]-1.05*rb[2]/2,z:rp.z,yaw:K.yawToCenter(rp.x,rp.z),s:rb[2],idx:j+ri*5});
}
});

var bsA= -34*DEG,bs=polar(129,bsA),bsYaw=K.yawToCenter(bs.x,bs.z);
S.frame(bs.x,0,bs.z,bsYaw);
S.box(-17,44,-1.6,17,63,0.2,'#101218','b');
S.box(-17.4,63,-1.8,17.4,63.5,0.8,'#2A2E36','');
S.beam([-12,63.5,-0.6],[-10,rf.yf-1,-3],0.4,'#8A8E9A');S.beam([12,63.5,-0.6],[10,rf.yf-1,-3],0.4,'#8A8E9A');
S.identity();
var sc=new THREE.Vector3(0,53.5,0.35).applyAxisAngle(new THREE.Vector3(0,1,0),bsYaw);
ctx.bigScreen={w:32.6,h:17.6,x:bs.x+sc.x,y:53.5,z:bs.z+sc.z,yaw:bsYaw};
ctx.signs.push({x:0,y:18.6,z: -100.1,yaw:0,s:1.7,cell:K.CELL.VENUE});

K.skyline(ctx,300,440,34,30,130,['#24203A','#2A2440','#1F2236','#302A44'],0.12);

[42,-42,138,-138].forEach(function(d){K.floodTower(ctx,d*DEG,166,86,false,15,8,7,4,0.8);});

var lower=[],middle=[],upper=[],kk,rr;
for(kk=0;kk<12;kk++){rr=T[0].r0+(kk+0.5)*0.88;K.addSeatRow(lower,rr,T[0].y0+(T[0].y1-T[0].y0)*(rr-T[0].r0)/(T[0].r1-T[0].r0),0,TAU,0.6,function(a){return inScreen(a)||Math.abs((a*44/TAU)%1-0.5)<0.03;});}
for(kk=0;kk<10;kk++){rr=T[1].r0+(kk+0.5)*0.92;K.addSeatRow(middle,rr,T[1].y0+(T[1].y1-T[1].y0)*(rr-T[1].r0)/(T[1].r1-T[1].r0),0,TAU,0.64,function(a){return Math.abs((a*44/TAU)%1-0.5)<0.03;});}
for(kk=0;kk<8;kk++){rr=T[2].r0+(kk+0.5)*0.98;K.addSeatRow(upper,rr,T[2].y0+(T[2].y1-T[2].y0)*(rr-T[2].r0)/(T[2].r1-T[2].r0),0,TAU,0.68,function(a){return Math.abs((a*44/TAU)%1-0.5)<0.03;});}
ctx.seatGroups.push({seats:lower,share:0.56});
ctx.seatGroups.push({seats:middle,share:0.3});
ctx.seatGroups.push({seats:upper,share:0.14});
}


function buildKoppie(ctx){
var S=ctx.S,E=ctx.E,D=ctx.D,rng=ctx.rng,DEG=K.DEG,TAU=K.TAU,PI=K.PI,polar=K.polar,i;
var STAND0=62*DEG,STAND1=118*DEG;
S.jit=0.1;
S.ring(77.9,-0.02,80,-0.02,0,TAU,120,'#62A048','up');
var prof=[[80,0],[81.5,0.4],[86,2.1],[92,4.4],[98,6.3],[101,6.6],[104,6.4],[106,0.2]];
var bankY=bank(S,prof,STAND1+2*DEG,STAND0-2*DEG+TAU,140,['#5FA046','#6BA84F','#78AF57','#82B45C','#6E9F4E','#5E8E44','#4E7A3A']);
S.ring(106,0,760,0,0,TAU,60,'#8DA05A','up');
S.ring(80,-0.02,81,-0.02,STAND0-3*DEG,STAND1+3*DEG,12,'#62A048','up');
S.jit=0.06;

var r0=80.6,a0=STAND0,a1=STAND1,seg=24;
K.wallRing(S,r0,0,2.2,a0,a1,seg,'#1E5A3A','in');
K.deckQuads(D,r0+0.1,2.2,95,9.6,a0,a1,seg,0.9,18,'#FFFFFF','#E8EEE4',4);
K.wallRing(S,95.2,9.6,13.4,a0,a1,seg,'#24302A','in');
for(i=0;i<14;i++){var ga0=a0+(a1-a0)*(i+0.1)/14,ga1=a0+(a1-a0)*(i+0.9)/14;E.ring(95.1,10.3,95.1,12.7,ga0,ga1,1,'#FFE6B0','in');}
K.deckQuads(D,95.4,13.6,108,22,a0,a1,seg,0.95,18,'#FFFFFF','#D8DED4',4);
K.wallRing(S,108,22,25,a0,a1,seg,'#2E3A34','in');
S.ring(84,30.5,112,27,a0-1*DEG,a1+1*DEG,seg,'#F4F4F2','up');
S.ring(84,29.7,112,26.2,a0-1*DEG,a1+1*DEG,seg,'#9AA0A8','down');
K.wallRing(S,84,29.7,30.5,a0-1*DEG,a1+1*DEG,seg,'#E4E6EA','in');
K.wallRing(S,112,0,27,a0,a1,seg,'#5E6670','out');
[a0,a1].forEach(function(ae,ei){
var pa=polar(r0,ae),pb=polar(112,ae),t=[Math.cos(ae)*(ei?1: -1),0,Math.sin(ae)*(ei?1: -1)];
S.quadH([pa.x,0,pa.z],[pb.x,0,pb.z],[pb.x,27,pb.z],[pa.x,2.2,pa.z],'#4E5862',t);
});
for(i=0;i<=6;i++){var ca=a0+(a1-a0)*i/6,cp0=polar(112,ca),cp1=polar(86,ca);S.beam([cp0.x,27,cp0.z],[cp1.x,30.4,cp1.z],0.5,'#D8DCE0');S.beam([cp0.x,22,cp0.z],[cp0.x,33,cp0.z],0.6,'#C8CCD2');S.beam([cp0.x,33,cp0.z],[cp1.x,30.5,cp1.z],0.25,'#C8CCD2');}
var ribbonsR=95.15;
for(i=0;i<18;i++){var rbA=a0+(a1-a0)*(i+0.5)/18,rbp=polar(ribbonsR,rbA);ctx.ribbons.push({x:rbp.x,y:13.0,z:rbp.z,yaw:K.yawToCenter(rbp.x,rbp.z),s:0.62,idx:i});}


var sbA= -9*DEG,sb=polar(100,sbA),sbYaw=K.yawToCenter(sb.x,sb.z),sbY=bankY(100);
S.frame(sb.x,sbY,sb.z,sbYaw);S.jit=0.03;
[-6,6].forEach(function(x){S.box(x-0.5,-1,-0.5,x+0.5,7,0.5,'#5A6068','b');});
S.box(-9,7,-1.2,9,15.5,0.6,'#14181E','b');
S.box(-9.3,15.5,-1.4,9.3,16,0.9,'#2E8B57','');
S.identity();
E.frame(sb.x,sbY,sb.z,sbYaw);
for(i=0;i<4;i++)for(var k=0;k<9;k++)if(rng()<0.7)E.panel(-7.2+k*1.8,8.3+i*1.5,0.62,1.2,0.9,0,k<3?'#FFC24A':'#F4F2EC',0.02);
E.identity();
ctx.signs.push({x:sb.x+Math.sin(sbYaw)*0.8,y:sbY+14.1,z:sb.z+Math.cos(sbYaw)*0.8,yaw:sbYaw,s:2.2,cell:K.CELL.VENUE});

var KA0= -22*DEG,KA1=24*DEG;
function mound(r,a){var t=clamp01((a-KA0)/(KA1-KA0));return(3+15*Math.sin(t*PI))*clamp01((r-200)/62);}
K.mountains(S,{r0:200,r1:330,a0:KA0,a1:KA1,seg:10,h:function(a){return 3+15*Math.sin(clamp01((a-KA0)/(KA1-KA0))*PI);},
rock:'#9C9460',rockDark:'#8C8452',grass:'#A8A062'});
K.mountains(S,{r0:390,r1:600,a0: -75*DEG,a1:85*DEG,seg:24,h:function(a){return 24+9*Math.sin(a*5+1)+6*Math.sin(a*13);},
rock:'#A09478',rockDark:'#90846A',grass:'#A4A46C'});
var ico=new THREE.IcosahedronGeometry(1,0),stack=[];
for(i=0;i<38;i++){
var tt=rng(),ra2=KA0+2*DEG+tt*(KA1-KA0-4*DEG),rr2=210+rng()*48,rq=polar(rr2,ra2);
var big=Math.sin(tt*PI),sz=3+rng()*4+big*5,y0=mound(rr2,ra2)+sz*0.35;
if(stack.length&&rng()<0.45){var under=stack[Math.floor(rng()*stack.length)];rq={x:under.x+(rng()-0.5)*under.s,z:under.z+(rng()-0.5)*under.s};y0=under.y+under.s*0.75;sz*=0.75;}
stack.push({x:rq.x,y:y0,z:rq.z,s:sz});
var m=new THREE.Matrix4().compose(new THREE.Vector3(rq.x,y0,rq.z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rng()*3,rng()*3,rng()*3)),new THREE.Vector3(sz*(0.9+rng()*0.4),sz*(0.65+rng()*0.25),sz*(0.9+rng()*0.4)));
S.geo(ico,function(nx,ny){return ny>0.45?'#C2AE98':ny> -0.2?'#A48E7A':'#7E6A5A';},m);
}
for(i=0;i<30;i++){
var tb=rng(),ba3=KA0+tb*(KA1-KA0),br3=206+rng()*52,bq=polar(br3,ba3),bs=1.2+rng()*1.8;
S.geo(ico,function(nx,ny){return ny>0.2?'#5E7A40':'#4A6232';},new THREE.Matrix4().compose(new THREE.Vector3(bq.x,mound(br3,ba3)+bs*0.4,bq.z),new THREE.Quaternion(),new THREE.Vector3(bs,bs*0.8,bs)));
}
ico.dispose();

var jac=ctx.propKind('jacaranda','jacarandas',jacarandaGeo);
var violet=['#9B7FE0','#8E6FD8','#A88AE6','#8A68D0','#B395EC'];
for(i=0;i<52;i++){
var ja=rng()*TAU;
if((ja>STAND0-3*DEG&&ja<STAND1+3*DEG)||K.angDist(ja,sbA)<4*DEG)continue;
var jr=102.5+rng()*5,jq=polar(jr,ja);
jac.push({x:jq.x,y:bankY(Math.min(jr,104))-0.2,z:jq.z,yaw:rng()*TAU,s:1.0+rng()*0.45,color:violet[i%violet.length]});
}
for(i=0;i<26;i++){var jq2=polar(115+rng()*60,rng()*TAU);jac.push({x:jq2.x,y:0,z:jq2.z,yaw:rng()*TAU,s:1.2+rng()*0.5,color:violet[(i*2)%violet.length]});}

var br=polar(95,21*DEG),brY=bankY(95);
S.frame(br.x,brY,br.z,K.yawToCenter(br.x,br.z));S.jit=0.02;
[-0.4,0.4].forEach(function(x){S.beam([x,0,-0.3],[x,0.8,0],0.06,'#2A2A2A');S.beam([x,0,0.3],[x,0.8,0],0.06,'#2A2A2A');});
S.box(-0.6,0.8,-0.35,0.6,1.1,0.35,'#2A2A2A','b');S.box(-0.55,1.1,-0.3,0.55,1.14,0.3,'#C84A1E','b');
S.box(0.9,0,-0.4,1.6,0.6,0.4,'#1E5AA8','b');S.box(0.9,0.6,-0.4,1.6,0.68,0.4,'#F4F2EC','b');
S.identity();S.jit=0.06;
K.smoke(ctx,br.x,brY+1.1,br.z,{puffs:8,height:15,r0:0.35,r1:1.9,driftX:1.9,driftZ:0.3,col:'#B8B4AE',top:'#E4E2DE'});

var gz=ctx.propKind('gazebo','gazebos',gazeboGeo);
var gzCols=['#2E8B57','#F2C230','#1E5AA8','#E53935','#F4F2EC','#FF7A1A','#14264A'];
for(i=0;i<16;i++){
var gza=rng()*TAU;if((gza>STAND0-4*DEG&&gza<STAND1+4*DEG)||K.angDist(gza,0)<12*DEG)continue;
var gzr=96+rng()*4,gzq=polar(gzr,gza);
gz.push({x:gzq.x,y:bankY(gzr)-0.15,z:gzq.z,yaw:K.yawToCenter(gzq.x,gzq.z),s:1,color:gzCols[i%gzCols.length]});
}

var bankSeats=[];
[83,85.2,87.4,89.6,91.8,94].forEach(function(rr,ri){
K.addSeatRow(bankSeats,rr,0,STAND1+3*DEG,STAND0-3*DEG+TAU,0.78,function(a){
var dens=0.5+0.5*Math.sin(a*6+ri)*Math.sin(a*2.7+1.1);
return rng()>0.3+dens*0.7||K.angDist(a,0)<8*DEG;
});
});
bankSeats.forEach(function(s){s.y=bankY(Math.sqrt(s.x*s.x+s.z*s.z))-0.3;});
var standSeats=[];
for(i=0;i<9;i++){var sr=81.2+(i+0.5)*0.9*1.0;K.addSeatRow(standSeats,sr,2.2+(9.6-2.2)*(sr-80.7)/(95-80.7),a0+1*DEG,a1-1*DEG,0.62);}
ctx.seatGroups.push({seats:bankSeats,share:0.62});
ctx.seatGroups.push({seats:standSeats,share:0.38});
}


function buildSnowline(ctx){
var S=ctx.S,E=ctx.E,rng=ctx.rng,DEG=K.DEG,TAU=K.TAU,PI=K.PI,polar=K.polar,i;
var LAKE0=38*DEG,LAKE1=150*DEG;
S.jit=0.1;
S.ring(77.9,-0.02,80,-0.02,0,TAU,120,'#5A9A48','up');
var bankY=bank(S,[[80,0],[81.5,0.35],[85,1.6],[89,2.5],[92,2.7],[94,1.0],[96,0]],0,TAU,120,['#5C9C47','#67A34F','#72A956','#5E9446','#548A40','#4E8040']);
S.ring(96,0,150,0,LAKE1,LAKE0+TAU,60,'#5E8E46','up');
function lakeShore(a){return 158+8*Math.sin(a*5+0.3);}
for(i=0;i<30;i++){
var la0=LAKE0+(LAKE1-LAKE0)*i/30,la1=LAKE0+(LAKE1-LAKE0)*(i+1)/30;
var g0=polar(96,la0),g1=polar(96,la1),h0=polar(lakeShore(la0),la0),h1=polar(lakeShore(la1),la1);
S.quadH([g0.x,0,g0.z],[g1.x,0,g1.z],[h1.x,-0.3,h1.z],[h0.x,-0.3,h0.z],['#6E9450','#6E9450','#8A9A6A','#8A9A6A'],[0,1,0]);
}
S.ring(150,0,900,0,LAKE1,LAKE0+TAU,40,'#5A8044','up');
S.jit=0.05;

K.water(ctx,{r0:160,r1:760,a0:LAKE0,a1:LAKE1,seg:36,y: -0.4,shore:lakeShore,
shallow:'#5E9AA8',deep:'#2E6E8A',far:'#3E7A96',glint:'#F4FAFF',glintAmt:0.35,foam:'#C8D8DC'});
S.jit=0.08;
K.mountains(S,{r0:560,r1:900,seg:84,snow:104,
h:function(a){
var pk=K.angDist(a,-6*DEG);
return 118+36*Math.sin(a*3+0.8)+24*Math.sin(a*7+2.2)+16*Math.sin(a*13+0.4)+11*Math.sin(a*29+1.7)+7*Math.sin(a*47)+
(pk<0.4?60*Math.cos(pk/0.4*PI/2):0);
},
rock:'#56606E',rockDark:'#3E4654',snowCol:'#FAFCFF',grass:'#3E6440',seed:11});
K.mountains(S,{r0:230,r1:420,a0:LAKE1+0.05,a1:330*DEG,seg:24,
h:function(a){return 40+14*Math.sin(a*4+1.1)+8*Math.sin(a*11);},rock:'#5E6C58',rockDark:'#4E5C4A',grass:'#3E6A3E'});
S.jit=0.06;

var pine=ctx.inst.pine||(ctx.inst.pine=[]),pc=['#2F5E3A','#285233','#35663E','#244A2E'];
for(i=0;i<90;i++){
var pa=rng()*TAU;if(pa>LAKE0&&pa<LAKE1)continue;
if(K.angDist(pa,0)<8*DEG&&i<60)continue;
var pr=i<50?97+rng()*14:120+rng()*90,pq=polar(pr,pa);
pine.push({x:pq.x,y:0,z:pq.z,yaw:rng()*TAU,s:1.3+rng()*0.9,color:pc[i%pc.length]});
}
[[-16,-97,1.8],[17,-98,1.9],[-24,-101,1.6],[26,-102,1.7],[-7,-110,2.0],[8,-112,2.1]].forEach(function(t){pine.push({x:t[0],y:0,z:t[1],yaw:rng()*TAU,s:t[2],color:pc[0]});});


var pz= -88,LOG='#8A5E3A',LOG2='#7A5232',STONE='#8C8A84';
S.frame(0,0,pz,0);S.jit=0.03;
S.box(-12,0,-5,12,0.7,5,STONE,'b');
for(i=0;i<9;i++)S.box(-11.2,0.7+i*0.42,-4.2,11.2,1.12+i*0.42,3.8,i%2?LOG:LOG2,'b');
[-11.2,11.2].forEach(function(x){for(var j=0;j<9;j++)S.box(x-0.3,0.7+j*0.42,3.7,x+0.3,1.12+j*0.42,4.1,j%2?LOG2:LOG,'b');});
[-7.5,-3.8,3.8,7.5].forEach(function(x){S.window(x,2.6,3.8,1.8,1.4,0,'#E8E2D2','#33475A');});
S.panel(0,2.1,3.8,1.6,2.4,0,'#4A3020',0.03);
S.box(-12.5,0.7,3.8,12.5,0.95,7.6,'#9C7A55','b');
for(var px= -12;px<=12.1;px+=4)S.box(px-0.18,0.95,7.2,px+0.18,4.6,7.56,LOG2,'b');
S.box(-12.5,1.9,7.4,12.5,2.05,7.55,LOG,'b');
S.slab([-13.6,4.4,8.6],[13.6,4.4,8.6],[11,10.6,-0.4],[-11,10.6,-0.4],0.3,'#2F6B4A','#E8E4DA');
S.slab([13.6,4.4,-6.2],[-13.6,4.4,-6.2],[-11,10.6,-0.4],[11,10.6,-0.4],0.3,'#2F6B4A','#E8E4DA');
S.triH([13.6,4.4,8.6],[13.6,4.4,-6.2],[11,10.6,-0.4],'#2A5E40',[1,0.5,0]);
S.triH([-13.6,4.4,-6.2],[-13.6,4.4,8.6],[-11,10.6,-0.4],'#2A5E40',[-1,0.5,0]);
S.box(-11.2,10.4,-0.7,11.2,10.9,-0.1,'#245236','b');
S.box(-8.6,0,-1.6,-6.6,13.4,0.6,STONE,'b');S.box(-8.8,13.4,-1.8,-6.4,13.8,0.8,'#6E6C66','b');

S.box(4.2,3.1,3.82,6.4,4.3,3.9,'#3A2A1C','b');
S.beam([1.3,0.95,4.0],[1.5,2.6,3.9],0.08,'#D32F2F');S.beam([1.6,0.95,4.0],[1.8,2.6,3.9],0.08,'#1E5AA8');
K.side(ctx,'snowline-pavilion',function(){
var wy=function(x,z){return bankY(Math.sqrt(x*x+(pz+z)*(pz+z)))-0.08;};
S.push(new THREE.Matrix4().makeTranslation(14.4,wy(14.4,2.4),2.4));K.bits.woodpile(S,2.8);S.pop();
S.push(new THREE.Matrix4().makeTranslation(14.2,wy(14.2,5.2),5.2));K.bits.bench(S,1.8,'#7A5232');S.pop();
});
S.identity();S.jit=0.06;
ctx.signs.push({x:0,y:4.75,z:pz+7.62,yaw:0,s:0.95,cell:K.CELL.VENUE});
K.smoke(ctx,-7.6,13.8,pz-0.5,{puffs:7,height:12,r0:0.5,r1:2.2,driftX:0.6,driftZ: -0.3,col:'#D8D6D2',top:'#F0EFEC'});

var jA=92*DEG,j0=polar(156,jA),j1=polar(184,jA),js=[Math.cos(jA)*1.4,Math.sin(jA)*1.4];
S.quadH([j0.x-js[0],0.6,j0.z-js[1]],[j0.x+js[0],0.6,j0.z+js[1]],[j1.x+js[0],0.6,j1.z+js[1]],[j1.x-js[0],0.6,j1.z-js[1]],'#8A6E50',[0,1,0]);
var boats=ctx.propKind('boat','boats',boatGeo,'keep');
[[86,190,0.8,'#D32F2F'],[100,200,0.75,'#F4F2EC'],[70,300,1.0,'#1E5AA8']].forEach(function(b){
var bq=polar(b[1],b[0]*DEG);boats.push({x:bq.x,y: -0.5,z:bq.z,yaw:rng()*TAU,s:b[2],color:b[3]});
});

var bankSeats=[];
[82.6,84.6,86.6,88.6].forEach(function(rr,ri){
K.addSeatRow(bankSeats,rr,0,10*DEG,TAU-10*DEG,0.8,function(a){return rng()>0.25+0.6*(0.5+0.5*Math.sin(a*5+ri));});
});
bankSeats.forEach(function(s){s.y=bankY(Math.sqrt(s.x*s.x+s.z*s.z))-0.3;});
var deck=[];
for(var dx= -11.5;dx<=11.6;dx+=0.75)if(Math.abs(dx)>1.4)deck.push({x:dx,y:0.6,z:pz+6.2,yaw:0});
ctx.seatGroups.push({seats:bankSeats,share:0.84});
ctx.seatGroups.push({seats:deck,share:0.16});
ctx.balcony=[-10,-8,-6,-4,-2,2,4,6,8,10].map(function(x){return{x:x,y:0.95,z:pz+6.9,yaw:0};});
}


function buildCay(ctx){
var S=ctx.S,E=ctx.E,rng=ctx.rng,DEG=K.DEG,TAU=K.TAU,PI=K.PI,polar=K.polar,i;
function shore(a){return 104+5*Math.sin(a*2+0.7)+3*Math.sin(a*5+1.9)+1.5*Math.sin(a*11);}
S.jit=0.08;
S.ring(77.9,-0.02,86,-0.02,0,TAU,120,'#5E9C46','up');
for(i=0;i<120;i++){
var t0=i/120*TAU,t1=(i+1)/120*TAU,s0=shore(t0),s1=shore(t1);
var q0=polar(86,t0),q1=polar(86,t1),m0=polar(91,t0),m1=polar(91,t1),w0=polar(s0,t0),w1=polar(s1,t1);
S.quadH([q0.x,-0.02,q0.z],[q1.x,-0.02,q1.z],[m1.x,0.3,m1.z],[m0.x,0.3,m0.z],['#5E9C46','#5E9C46','#D9C79A','#D9C79A'],[0,1,0]);
S.quadH([m0.x,0.3,m0.z],[m1.x,0.3,m1.z],[w1.x,-0.2,w1.z],[w0.x,-0.2,w0.z],['#E8D7AA','#E8D7AA','#CDB687','#CDB687'],[0,1,0]);
}
S.jit=0.05;
K.water(ctx,{r0:104,r1:900,seg:96,shore:shore,y: -0.22,
shallow:'#4FC6C4',deep:'#1D6E9E',far:'#6A5E8E',glint:'#FFD6A0',glintAmt:0.4,foam:'#F6F0E4'});

[[-40,15,640],[55,12,700],[150,18,620],[-120,10,680]].forEach(function(is){
K.mountains(S,{r0:is[2],r1:is[2]+90,a0:(is[0]-is[1]/2)*DEG,a1:(is[0]+is[1]/2)*DEG,seg:6,
h:function(a){var t=(a/DEG-(is[0]-is[1]/2))/is[1];return 6+24*Math.sin(t*PI);},rock:'#5A5E7A',rockDark:'#4E5270',grass:'#4E5A6E'});
});

var lhA=9*DEG,lh=polar(122,lhA),lhYaw=K.yawToCenter(lh.x,lh.z);
var ico=new THREE.IcosahedronGeometry(1,0);
for(i=0;i<9;i++){
var ra=lhA+(rng()-0.5)*0.12,rr=116+rng()*12,rq=polar(rr,ra),sz=2.5+rng()*3;
S.geo(ico,function(nx,ny){return ny>0.3?'#8A8278':'#6A6258';},new THREE.Matrix4().compose(new THREE.Vector3(rq.x,0.2,rq.z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rng(),rng(),rng())),new THREE.Vector3(sz,sz*0.6,sz)));
}
ico.dispose();
S.frame(lh.x,2.0,lh.z,lhYaw);S.jit=0.02;
for(i=0;i<6;i++)S.cyl(0,i*4,0,3.0-i*0.22,2.78-i*0.22,4,12,i%2?'#F4F2EC':'#D32F2F',false,false,true);
S.box(-2.2,24,-2.2,2.2,24.5,2.2,'#2A2E34','b');
S.cyl(0,27.4,0,2.0,0.3,1.6,8,'#D32F2F',false,false);
S.box(-1.8,24.5,-1.8,-1.6,27.4,1.8,'#2A2E34','b');S.box(1.6,24.5,-1.8,1.8,27.4,1.8,'#2A2E34','b');
S.identity();S.jit=0.06;
E.frame(lh.x,2.0,lh.z,lhYaw);E.box(-1.5,24.6,-1.5,1.5,27.3,1.5,'#FFF4C8');E.identity();
ctx.G.add(lh.x,28,lh.z,9,'#FFE6A0',0.8);

var rs=polar(90,-24*DEG),rsYaw=K.yawToCenter(rs.x,rs.z);
S.frame(rs.x,0.25,rs.z,rsYaw);S.jit=0.04;
S.box(-4,0,-2.5,4,2.8,2.5,'#F28CB0','b');
S.box(-4.2,0.9,2.5,4.2,1.1,3.4,'#8A6A48','b');
S.slab([-4.8,2.7,3.8],[4.8,2.7,3.8],[4.8,3.8,-2.8],[-4.8,3.8,-2.8],0.1,'#B8BEC6','#8A9098');
[-4,4].forEach(function(x){S.beam([x,0,3.6],[x,2.75,3.6],0.12,'#8A6A48');});
S.panel(0,1.9,2.5,6.4,1.2,0,'#2A3A4A',0.03);
S.identity();S.jit=0.06;
ctx.signs.push({x:rs.x+Math.sin(rsYaw)*3.9,y:3.15,z:rs.z+Math.cos(rsYaw)*3.9,yaw:rsYaw,s:0.7,cell:K.CELL.EXTRA1});
var seatsB=[];
[[-70,'#7FD3C8'],[62,'#F9D86A'],[160,'#F28CB0'],[-150,'#9FC8FF']].forEach(function(b){
var ba=b[0]*DEG,w=14/84;
for(var row=0;row<5;row++){
var r0=82+row*0.9,y=0.5+row*0.55;
S.ring(r0,y,r0+0.9,y,ba-w,ba+w,6,row%2?b[1]:K.shade(b[1],0.88),'up');
S.ring(r0,y-0.55,r0,y,ba-w,ba+w,6,'#8A6A48','in');
K.addSeatRow(seatsB,r0+0.45,y,ba-w+0.01,ba+w-0.01,0.62);
}
[-1,1].forEach(function(sg){
var pa=polar(82,ba+sg*w),pb=polar(86.5,ba+sg*w);
S.quadH([pa.x,0,pa.z],[pb.x,0,pb.z],[pb.x,2.75,pb.z],[pa.x,0.5,pa.z],'#8A6A48',[Math.cos(ba)*sg,0,Math.sin(ba)*sg]);
});
});

var palms=ctx.propKind('palm','palms',palmGeo);
var fronds=['#3F8A36','#4E9A3E','#357A30','#5DAA47'];
for(i=0;i<46;i++){
var pa=i/46*TAU+(rng()-0.5)*0.08;
if(K.angDist(pa,lhA)<6*DEG)continue;
var pr=89+rng()*(shore(pa)-95),pq=polar(pr,pa);
palms.push({x:pq.x,y:0.2,z:pq.z,yaw:K.yawToCenter(pq.x,pq.z)+PI+(rng()-0.5)*1.2,s:0.85+rng()*0.4,color:fronds[i%fronds.length]});
}
var jA= -112*DEG,j0=polar(shore(jA)-2,jA),j1=polar(shore(jA)+30,jA),js=[Math.cos(jA)*1.6,Math.sin(jA)*1.6];
S.quadH([j0.x-js[0],0.7,j0.z-js[1]],[j0.x+js[0],0.7,j0.z+js[1]],[j1.x+js[0],0.7,j1.z+js[1]],[j1.x-js[0],0.7,j1.z-js[1]],'#9C7E5A',[0,1,0]);
var boats=ctx.propKind('boat','boats',boatGeo,'keep');
var hull=['#1E88E5','#E53935','#FDD835','#43A047','#F4F2EC','#FB8C00'];
[[-118,4],[-106,4],[-112,10]].forEach(function(b){var q=polar(shore(b[0]*DEG)+6+b[1],b[0]*DEG);boats.push({x:q.x,y: -0.3,z:q.z,yaw:b[0]*DEG+PI/2,s:1,color:hull[Math.floor(rng()*hull.length)]});});
for(i=0;i<9;i++){var ba2=rng()*TAU;if(K.angDist(ba2,0)<12*DEG)continue;var q2=polar(170+rng()*200,ba2);boats.push({x:q2.x,y: -0.3,z:q2.z,yaw:rng()*TAU,s:1+rng()*0.4,color:hull[i%hull.length]});}

var sand=ringSeats([88,90],12*DEG,TAU-12*DEG,1.2,rng,0.5,-0.12);
var shack=[];
for(i=0;i<10;i++){var sq=polar(94.2,-24*DEG+(i-4.5)*0.85/94);shack.push({x:sq.x,y:0.6,z:sq.z,yaw:K.yawToCenter(sq.x,sq.z)});}
ctx.seatGroups.push({seats:seatsB,share:0.55});
ctx.seatGroups.push({seats:sand,share:0.35});
ctx.seatGroups.push({seats:shack,share:0.1});
}



function clockFace(B,z,cy,r){
var n=10,k,t0,t1;
for(k=0;k<n;k++){
t0=k/n*K.TAU;t1=(k+1)/n*K.TAU;
B.triH([0,cy,z+0.03],[Math.sin(t0)*(r+0.2),cy+Math.cos(t0)*(r+0.2),z+0.03],[Math.sin(t1)*(r+0.2),cy+Math.cos(t1)*(r+0.2),z+0.03],'#2E3238',[0,0,1]);
B.triH([0,cy,z+0.06],[Math.sin(t0)*r,cy+Math.cos(t0)*r,z+0.06],[Math.sin(t1)*r,cy+Math.cos(t1)*r,z+0.06],'#FBF7EA',[0,0,1]);
}
[[125,0.55,0.2,0.09],[60,0.86,0.12,0.1]].forEach(function(h){
var ang=h[0]*K.DEG,dx=Math.sin(ang),dy=Math.cos(ang),px= -dy*h[2]/2,py=dx*h[2]/2,L=r*h[1];
B.quadH([px,cy+py,z+h[3]],[-px,cy-py,z+h[3]],[dx*L-px,cy+dy*L-py,z+h[3]],[dx*L+px,cy+dy*L+py,z+h[3]],'#1E2226',[0,0,1]);
});
}
function buildFort(ctx){
var S=ctx.S,D=ctx.D,rng=ctx.rng,DEG=K.DEG,TAU=K.TAU,PI=K.PI,polar=K.polar,i;


var R0= -95*DEG,R1=30*DEG,C1=100*DEG,WALK=7.8,PAR=9.0,RW=96.2,SEG=64;
var PV0=148*DEG,PV1=212*DEG,L1=R0+TAU;
function shore(a){
var d=a/DEG;
if(d>= -95&&d<=30)return 103.5;
if(d>30&&d<=100)return 90+1.5*Math.sin(d*0.21);
if(d>100)return 90+(d-100)*9;
return 103.5+(-95-d)*7;
}
S.jit=0.08;
S.ring(77.9,-0.02,81,-0.02,0,TAU,120,'#5C9E46','up');



var rampY=bank(S,[[81,0],[83,0.35],[89.6,4.3]],R0,R1,SEG,['#5A9A45','#66A44E']);
S.jit=0.16;
S.ring(89.6,4.3,90.4,WALK,R0,R1,SEG,'#B3A07C','in');
S.jit=0.05;
S.ring(90.4,WALK,RW,WALK,R0,R1,SEG,'#BCA680','up');
S.jit=0.16;
K.wallRing(S,RW,WALK,PAR,R0,R1,SEG,'#AE9B78','in');
S.jit=0.03;
K.wallRing(S,89.55,5.6,5.85,R0,R1,SEG,'#8A7858','in');
K.wallRing(S,89.45,3.9,4.35,R0,R1,SEG,'#6E7A4E','in');
S.jit=0.05;
S.ring(RW,PAR,RW+1.3,PAR,R0,R1,SEG,'#D2C29E','up');

var MP=3.2/97,MW=1.5/3.2,M0=R0+1.5*DEG;
function embrasure(a){var u=((a-M0)/MP)%1;return u>MW+0.08&&u<0.92;}
for(var ma=M0;ma<R1-1.5*DEG;ma+=MP){
var mm=ma+MP*MW/2,mq=polar(RW+0.65,mm);
if(K.angDist(mm,0)<9.5*DEG)continue;
S.frame(mq.x,PAR,mq.z,K.yawToCenter(mq.x,mq.z));S.box(-0.75,0,-0.65,0.75,1.0,0.65,'#B9A680','bn','#D2C29E');
}
S.identity();
K.wallRing(S,RW+1.3,-1.2,PAR,R0,R1,SEG,'#857456','out');
S.ring(RW+1.3,-0.9,104.5,-0.35,R0,R1,32,'#8A7E6C','up');
[[R0,-1],[R1,1]].forEach(function(e){
var a=e[0],h=[Math.cos(a)*e[1],0,Math.sin(a)*e[1]];
function c(r,y){var p=polar(r,a);return[p.x,y,p.z];}
var b=c(RW+1.3,-1.2);
S.triH(b,c(81,0),c(89.6,4.3),'#8E7C5E',h);S.triH(b,c(89.6,4.3),c(90.4,WALK),'#8E7C5E',h);S.triH(b,c(90.4,WALK),c(RW+1.3,PAR),'#8E7C5E',h);
});

function bastion(a,depth,hw,turret){
var p=polar(RW+1.3,a),top=WALK+0.4,k,cz= -depth*0.45;
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));
var pts=[[-hw,0.3],[hw,0.3],[hw*1.15,-depth*0.55],[0,-depth],[-hw*1.15,-depth*0.55]];
for(k=1;k<4;k++)S.triH([pts[0][0],top,pts[0][1]],[pts[k][0],top,pts[k][1]],[pts[k+1][0],top,pts[k+1][1]],'#B8A27C',[0,1,0]);
for(k=1;k<5;k++){
var A=pts[k],B2=pts[(k+1)%5],mx=(A[0]+B2[0])/2,mz=(A[1]+B2[1])/2;
S.quadH([A[0],top,A[1]],[B2[0],top,B2[1]],[B2[0]*1.1,-1.2,cz+(B2[1]-cz)*1.1],[A[0]*1.1,-1.2,cz+(A[1]-cz)*1.1],'#8A785A',[mx,0.15,mz-cz]);
}
if(turret){
S.cyl(0,top,-depth+1.5,1.25,1.2,2.4,8,'#DCD2BA',false,false);
S.cyl(0,top+2.4,-depth+1.5,1.5,0.12,1.4,8,'#B9AE96',false,false);
}
S.identity();
}
bastion(-48*DEG,12,7,true);
bastion(R1,11,7.5,true);
var CT= -5*DEG;
bastion(CT,10,6,false);
var cf=polar(RW+6.5,R1);
K.flag(S,cf.x,WALK+0.4,cf.z,K.yawToCenter(cf.x,cf.z)+PI/2,7,2.4,'#8D153A','#F6C21A');



var tp=polar(RW+5.6,CT),WH='#F3EEE2',TR='#D9CFBC';
S.frame(tp.x,WALK+0.4,tp.z,K.yawToCenter(tp.x,tp.z));S.jit=0.03;
S.box(-2.5,0,-2.5,2.5,6.6,2.5,WH,'b');
S.box(-2.8,6.6,-2.8,2.8,7.0,2.8,TR,'b');
S.box(-2.25,7.0,-2.25,2.25,9.8,2.25,WH,'b');
S.box(-2.5,9.8,-2.5,2.5,10.1,2.5,TR,'b');
S.cyl(0,10.1,0,2.0,1.75,0.8,8,'#E8E2D4',false,false);
S.cyl(0,10.9,0,1.85,0.15,1.5,8,'#B0503A',false,false);
S.beam([0,12.3,0],[0,13.4,0],0.08,'#3A3A3A');
S.panel(0,3.4,2.5,0.55,1.7,0,'#4A4038',0.02);S.panel(0,1.1,2.5,1.3,2.1,0,'#5A4232',0.02);
for(i=0;i<4;i++){S.push(new THREE.Matrix4().makeRotationY(i*PI/2));clockFace(S,2.25,8.4,1.15);S.pop();}
S.identity();S.jit=0.06;


S.ring(81,-0.02,84,-0.02,R1,C1,28,'#5C9E46','up');
K.wallRing(S,84,-0.02,1.1,R1,C1,28,'#CFC5AC','in');
S.ring(84,1.1,85.3,1.1,R1,C1,28,'#DDD4BE','up');
K.wallRing(S,85.3,-0.8,1.1,R1,C1,28,'#A8997C','out');
S.ring(85.3,-0.8,92,-0.3,R1,C1,28,'#C8B48E','up');
var ico=new THREE.IcosahedronGeometry(1,0);
for(i=0;i<24;i++){
var ra=R0+3*DEG+(i+rng())/24*(C1-R0-6*DEG),rr=(ra<R1?99.5:87.5)+rng()*3.5,rq=polar(rr,ra),sz=1.3+rng()*2;
S.geo(ico,function(nx,ny){return ny>0.3?'#7E7468':'#5E564C';},new THREE.Matrix4().compose(new THREE.Vector3(rq.x,-0.5,rq.z),
new THREE.Quaternion().setFromEuler(new THREE.Euler(rng(),rng(),rng())),new THREE.Vector3(sz,sz*0.55,sz)));
}
ico.dispose();
S.jit=0.05;

var SEA=ctx.time==='night'?['#1A3C58','#0E2640','#122A4A','#9FB4E0',0.16,'#6E8296']:ctx.time==='dusk'?['#3A8E9C','#1C527E','#5A4E7A','#FFD6A0',0.3,'#F4E6D8']
:['#3FBFC4','#1A70A6','#2B6CA0','#FFFFFF',0.2,'#F2FAF8'];
K.water(ctx,{r0:90,r1:900,a0: -112*DEG,a1:106*DEG,seg:72,shore:shore,y: -0.22,
shallow:SEA[0],deep:SEA[1],far:SEA[2],glint:SEA[3],glintAmt:SEA[4],foam:SEA[5]});


S.jit=0.08;
var prof=[[81,0],[82.5,0.35],[90,2.9],[95,3.4],[97,0.1]],bankCols=['#5C9E46','#68A64F','#74AC57','#5E9446'];
var landY=bank(S,prof,C1,PV0,26,bankCols);
bank(S,prof,PV1,L1,28,bankCols);
S.ring(81,-0.02,97,-0.02,PV0,PV1,16,'#5C9E46','up');
S.jit=0.05;
S.ring(97,0.05,104,0.05,C1,L1,40,'#8E877C','up');
S.ring(104,0.02,760,0.02,C1,L1,40,'#B2A386','up');
K.hillRing(S,330,420,520,30,function(a){var d=K.angDist(a,PI);return d<70*DEG?18+10*Math.sin(a*4+1.2)+6*Math.sin(a*9):d<85*DEG?2: -6;},'#4E7E40','#5E8E48');


var pz=90.5,WALL='#F4EFE4',COL='#FBF8F0',ROOF='#B5532F',ROOF2='#9E4628';
S.frame(0,0,pz,PI);S.jit=0.04;
S.box(-14.5,0,-6.0,14.5,0.8,5.4,'#B8AE98','b');
S.box(-13.5,0.8,-5.5,13.5,4.4,3.0,WALL,'b');
for(var cx= -12;cx<=12.1;cx+=3)S.box(cx-0.32,0.8,4.5,cx+0.32,4.4,5.1,COL,'bt');
[-9,-3,3,9].forEach(function(x){S.panel(x,2.2,3.0,1.6,2.6,0,'#5A4232',0.02);});
S.box(-13.9,4.4,-5.5,13.9,4.85,5.3,'#E6E0D2','b');
S.box(-13.9,4.85,5.1,13.9,5.85,5.3,COL,'b');
S.box(-13.5,4.85,-5.5,13.5,8.3,2.8,WALL,'b');
[-10.5,-6.5,6.5,10.5].forEach(function(x){S.window(x,6.3,2.8,1.6,1.6,0,'#E8E0CE','#33475A');});
S.panel(0,5.8,2.8,1.6,1.8,0,'#5A4232',0.02);
S.quadH([-15,8.1,4.2],[15,8.1,4.2],[10,11.6,-1.3],[-10,11.6,-1.3],ROOF,[0,1,1]);
S.quadH([15,8.1,-6.8],[-15,8.1,-6.8],[-10,11.6,-1.3],[10,11.6,-1.3],ROOF2,[0,1,-1]);
S.triH([15,8.1,4.2],[15,8.1,-6.8],[10,11.6,-1.3],ROOF2,[1,1,0]);
S.triH([-15,8.1,-6.8],[-15,8.1,4.2],[-10,11.6,-1.3],ROOF2,[-1,1,0]);
S.box(-4.6,8.0,2.9,4.6,8.5,3.7,COL,'b');
S.triH([-4.6,8.5,3.7],[4.6,8.5,3.7],[0,10.6,3.7],COL,[0,0,1]);
S.identity();S.jit=0.06;
ctx.signs.push({x:0,y:7.2,z:pz-2.95,yaw:PI,s:0.88,cell:K.CELL.VENUE});
ctx.balcony=[-11,-9,-7,-5,-3,3,5,7,9,11].map(function(x){return{x:x,y:4.85,z:pz-4.3,yaw:PI};});

var standSeats=[];

[[151,169],[191,209]].forEach(function(s2,si){
var a0=s2[0]*DEG,a1=s2[1]*DEG,k,tin=si===1,back=tin?10.35:10.8;
K.wallRing(S,81.3,0,1.0,a0,a1,8,'#E8E2D2','in');
K.deckQuads(D,81.4,1.0,93,6.6,a0,a1,8,0.85,16,'#DDE8FF','#AEBBD6',4);
K.wallRing(S,93.1,6.5,9.9,a0,a1,8,tin?'#B8C6B2':'#E8E2D2','in');
K.wallRing(S,93.3,0,9.9,a0,a1,8,tin?'#C4BBA6':'#CFC6B2','out');
S.ring(80.4,9.9,95,back,a0-0.5*DEG,a1+0.5*DEG,8,tin?'#8C9690':ROOF,'up');
S.ring(80.4,9.75,95,back-0.15,a0-0.5*DEG,a1+0.5*DEG,8,tin?'#5E6862':'#7A6250','down');
K.side(ctx,'fort-stand-'+si,function(){
var pa=a0+(a1-a0)*(tin?0.62:0.3),pw=(a1-a0)*(tin?0.1:0.16),py=function(r){return 9.9+(back-9.9)*(r-80.4)/14.6+0.04;};
S.ring(84,py(84),90.5,py(90.5),pa,pa+pw,2,tin?'#9A6A4A':'#D47A50','up');
if(tin)S.ring(87,py(87),94,py(94),pa-pw*2.2,pa-pw*1.7,1,'#8A6048','up');
});
for(k=0;k<=3;k++){var pp=polar(81.0,a0+(a1-a0)*k/3);S.beam([pp.x,0,pp.z],[pp.x,9.85,pp.z],0.22,tin?'#2F6E5E':'#F0EADC');}
for(k=0;k<7;k++){var sr=81.85+k*0.85;K.addSeatRow(standSeats,sr,1.0+5.6*(sr-81.4)/11.6,a0+0.6*DEG,a1-0.6*DEG,0.62);}
});


var shop=ctx.propKind('shophouse','shophouses',function(){return[shophouseGeo(0),shophouseGeo(1),shophouseGeo(2)];});
var walls=['#F6F2E8','#EAD9A8','#CFE0E8','#F2D4CC','#FFFFFF','#E4E8C8'];
[[109.5,102,258,9.5],[121.5,105,255,10.5]].forEach(function(row){
var a=row[1]*DEG,end=row[2]*DEG;
while(a<end){
var hp=polar(row[0]+(rng()-0.5)*3,a);
shop.push({x:hp.x,y:0,z:hp.z,yaw:K.yawToCenter(hp.x,hp.z)+(rng()-0.5)*0.12,s:0.95+rng()*0.25,color:walls[Math.floor(rng()*walls.length)]});
a+=(row[3]+rng()*4)/row[0];
}
});

var palms=ctx.propKind('palm','palms',palmGeo);
var fronds=['#4E9A3E','#3F8A36','#5DAA47','#468E3A','#3A7E34'];
for(i=0;i<14;i++){
var ca=R1+6*DEG+(i+rng()*0.6)/14*(C1-R1-10*DEG),cq=polar(86.5+rng()*3,ca);
palms.push({x:cq.x,y: -0.45,z:cq.z,yaw:K.yawToCenter(cq.x,cq.z)+PI/2+(rng()-0.5)*0.6,s:0.95+rng()*0.35,color:fronds[i%fronds.length]});
}
for(i=0;i<20;i++){
var la=C1+4*DEG+rng()*(L1-C1-8*DEG),lr=95.5+rng()*3,lq=polar(lr,la);
if(la>PV0-2*DEG&&la<PV1+2*DEG)continue;
palms.push({x:lq.x,y:landY(lr)-0.15,z:lq.z,yaw:rng()*TAU,s:0.9+rng()*0.35,color:fronds[(i*2)%fronds.length]});
}
[[-74,93.2],[-66,92.6],[-31,93.4],[-25,92.5],[17,93.1],[23,92.7]].forEach(function(p){
var q=polar(p[1],p[0]*DEG);palms.push({x:q.x,y:WALK-0.1,z:q.z,yaw:rng()*TAU,s:0.85+rng()*0.2,color:fronds[0]});
});
for(i=0;i<12;i++){var tq=polar(112+rng()*26,(104+rng()*150)*DEG);palms.push({x:tq.x,y:0,z:tq.z,yaw:rng()*TAU,s:1.0+rng()*0.4,color:fronds[i%fronds.length]});}
var boats=ctx.propKind('boat','boats',boatGeo,'keep');
var hulls=['#1E88E5','#F4F2EC','#E53935','#FDD835','#43A047','#00ACC1'];
[[-60,180,1.1],[-27,240,1.4],[16,210,1.2],[46,150,1.0],[72,132,0.9],[86,260,1.5],[-82,300,1.6]].forEach(function(b,k){
var q=polar(b[1],b[0]*DEG);boats.push({x:q.x,y: -0.3,z:q.z,yaw:rng()*TAU,s:b[2],color:hulls[k%hulls.length]});
});


var fs=polar(89.3,9.6*DEG),fs2=polar(95.9,-21*DEG);
ctx.signs.push({x:fs.x,y:5.4,z:fs.z,yaw:K.yawToCenter(fs.x,fs.z),s:0.7,cell:K.CELL.EXTRA1});
ctx.signs.push({x:fs2.x,y:WALK+0.05,z:fs2.z,yaw:K.yawToCenter(fs2.x,fs2.z),s:0.8,cell:K.CELL.EXTRA2});



var wallSeats=[],embSeats=[],bankSeats=[],seaSeats=[];
function clearArm(a){return K.angDist(a,0)<9.5*DEG;}
K.addSeatRow(wallSeats,92.3,WALK-0.3,R0+3*DEG,R1-3*DEG,1.05,function(a){return clearArm(a)||rng()>0.5+0.3*Math.sin(a*7+0.4);});
K.addSeatRow(wallSeats,96.85,PAR-0.28,R0+3*DEG,R1-3*DEG,0.72,function(a){var r0=rng();return clearArm(a)|| !embrasure(a)||r0>0.7+0.25*Math.sin(a*9+1.1);});
[[-88,-64],[-58,-36],[-30,-13],[13,25]].forEach(function(s3){
var a0=s3[0]*DEG,a1=s3[1]*DEG;
K.deckQuads(D,83.6,rampY(83.6)+0.06,89.2,rampY(89.2)+0.06,a0,a1,Math.max(2,Math.round((s3[1]-s3[0])/4)),0.9,14,'#FFFFFF','#E4EEDC',7);
[84.4,86.2,88.0].forEach(function(r){K.addSeatRow(embSeats,r,rampY(r)-0.3,a0+DEG,a1-DEG,0.9,function(){return rng()>0.55;});});
});
[[106,140],[222,254]].forEach(function(s4){
K.deckQuads(D,83.2,landY(83.2)+0.06,89.6,landY(89.6)+0.06,s4[0]*DEG,s4[1]*DEG,8,0.9,14,'#FFFFFF','#E4EEDC',7);
});
[83.4,85.4,87.4,89.4,91.6].forEach(function(r,ri){
K.addSeatRow(bankSeats,r,landY(r)-0.3,C1+3*DEG,L1-3*DEG,0.85,function(a){
if(a>PV0-DEG&&a<PV1+DEG)return true;
return rng()>0.3+0.6*(0.5+0.5*Math.sin(a*6+ri)*Math.sin(a*2.3+0.7));
});
});
K.addSeatRow(seaSeats,84.65,1.1-0.28,R1+5*DEG,C1-3*DEG,0.9,function(a){return rng()>0.45+0.35*Math.sin(a*8);});
ctx.seatGroups.push({seats:wallSeats,share:0.3});
ctx.seatGroups.push({seats:embSeats,share:0.18});
ctx.seatGroups.push({seats:bankSeats,share:0.32});
ctx.seatGroups.push({seats:standSeats,share:0.12});
ctx.seatGroups.push({seats:seaSeats,share:0.08});


if(ctx.time==='night'){
[[-48,106],[30,104.5],[138,104],[-138,104]].forEach(function(m){K.floodTower(ctx,m[0]*DEG,m[1],52,false,13,7,7,4,0.85);});
}
}



function camelInto(B){
var C1c='#C49A6C',C2c='#AE855A',C3c='#8E6A46';
B.box(-1.05,0.05,-0.5,1.0,0.95,0.5,C1c,'b');
B.box(-0.5,0.95,-0.38,0.45,1.5,0.38,C1c,'b');
B.box(-0.28,1.5,-0.26,0.24,1.72,0.26,C3c,'b');
B.box(-0.95,0,-0.62,-0.35,0.3,0.62,C2c,'b');B.box(0.35,0,-0.62,0.95,0.3,0.62,C2c,'b');
B.beam([0.85,0.7,0],[1.45,1.75,0],0.34,C1c);
B.box(1.3,1.62,-0.18,2.0,1.95,0.18,C1c,'b');
B.box(1.32,1.95,-0.14,1.44,2.12,-0.06,C3c,'b');B.box(1.32,1.95,0.06,1.44,2.12,0.14,C3c,'b');
B.beam([-1.02,0.78,0],[-1.25,0.3,0],0.08,C3c);
[-1,1].forEach(function(sg){
B.panel(1.72,1.81,sg*0.181,0.2,0.11,sg>0?0:K.PI,'#FFFFFF',0.005);
B.panel(1.75,1.8,sg*0.181,0.06,0.06,sg>0?0:K.PI,'#141414',0.012);
});
}
function buildMirage(ctx){
var S=ctx.S,E=ctx.E,D=ctx.D,G=ctx.G,rng=ctx.rng,DEG=K.DEG,TAU=K.TAU,PI=K.PI,polar=K.polar,i,k;
var lit=ctx.time!=='day';
var LED=lit?'#38D6E4':'#5E7C80',LAMP=lit?'#FFF8EA':'#B6BAC0',WARM=lit?'#FFD49A':'#3A5064';
var moon=ctx.time==='night';
var SAND=moon?['#544638','#6E5C48']:['#C8A472','#E2C28E'],SAND2=moon?['#463C32','#5C4E3E']:['#B89564','#D4B27C'];
var SIDES=[[34*DEG,146*DEG],[-146*DEG,-34*DEG]];
var T0={r0:81.2,y0:2.6,r1:97.6,y1:11.8},T1={r0:100.6,y0:15.4,r1:114,y1:26.6};
ctx.deckShade=[20,26.6,0.74];
function tierY(T,r){return T.y0+(T.y1-T.y0)*(r-T.r0)/(T.r1-T.r0);}
S.jit=0.04;
S.ring(77.9,-0.02,80.7,-0.02,0,TAU,120,'#C2B8A2','up');
var lower=[],upper=[],lone=[],bankSeats=[];


var FULL0=[1,1,0,1,1,1,0,1],FULL1=[1,0,0,1,1,0,0,1];
function block(T,a0,a1,full,rows3d,list,sk){
var q;
if(full){
K.deckQuads(D,T.r0,T.y0,T.r1,T.y1,a0,a1,4,0.9,16,sk%2?'#FFFFFF':'#E6F2FF',sk%2?'#D8DCE4':'#C6D0DE',4);
for(q=0;q<rows3d;q++){var rr=T.r0+(q+0.5)*0.9;K.addSeatRow(list,rr,tierY(T,rr),a0+0.4*DEG,a1-0.4*DEG,0.62);}
return;
}

K.seatRows(S,T.r0,T.r1,function(r){return tierY(T,r);},a0,a1,3,0.9,['#1A7078','#17666C','#30B2BA','#2AA8B0']);
for(q=0;q<2;q++){
var lr=T.r0+(T.r1-T.r0)*(0.3+0.35*rng()),lp=polar(lr,a0+(a1-a0)*(0.2+0.6*rng()));
lone.push({x:lp.x,y:tierY(T,lr),z:lp.z,yaw:K.yawToCenter(lp.x,lp.z)});
}
}


SIDES.forEach(function(sd,si){
var a0=sd[0],a1=sd[1],seg=32,n=8,w=(a1-a0)/n,ro0=a0-1.5*DEG,ro1=a1+1.5*DEG;
K.wallRing(S,80.7,0,2.6,a0,a1,seg,'#ECE8E0','in');
K.wallRing(E,80.67,1.75,2.15,a0,a1,seg,LED,'in');
S.ring(80.65,2.6,T0.r0,T0.y0,a0,a1,seg,'#D6D2CA','up');
for(k=0;k<n;k++){
block(T0,a0+w*k,a0+w*(k+1),FULL0[(k+si*3)%8],8,lower,k);
block(T1,a0+w*k,a0+w*(k+1),FULL1[(k+si*5)%8],5,upper,k+1);
}
K.wallRing(S,T0.r1+0.05,T0.y1,T1.y0,a0,a1,seg,'#1C2836','in');
S.ring(T0.r1+0.05,T1.y0,T1.r0,T1.y0,a0,a1,seg,'#D6D2CA','up');
K.wallRing(S,T1.r1,T1.y1,T1.y1+2.4,a0,a1,seg,'#E4E0D8','in');
K.wallRing(S,116.5,0,30.2,a0,a1,seg,'#D8D2C6','out');
[a0,a1].forEach(function(ae,ei){
var pa=polar(80.7,ae),pb=polar(116.5,ae),t=[Math.cos(ae)*(ei?1: -1),0,Math.sin(ae)*(ei?1: -1)];
S.quadH([pa.x,0,pa.z],[pb.x,0,pb.z],[pb.x,30.2,pb.z],[pa.x,2.6,pa.z],'#C8C2B6',t);
});
S.ring(92,35.2,121,30.6,ro0,ro1,seg,'#F4F2EE','up');
S.ring(92,34.4,121,29.8,ro0,ro1,seg,'#A2A8B2','down');
K.wallRing(E,92,34.4,35.2,ro0,ro1,seg,LAMP,'in');
for(k=0;k<=8;k++){
var fa=a0+(a1-a0)*k/8,f0=polar(92.5,fa),f1=polar(121,fa),f2=polar(118.5,fa);
S.beam([f1.x,30.7,f1.z],[f0.x,35.3,f0.z],0.45,'#E8E6E0');
S.beam([f2.x,0,f2.z],[f2.x,30.4,f2.z],0.9,'#E2DED6');
}
for(k=0;k<30;k++){
var la=a0+(a1-a0)*(k+0.5)/30,lq=polar(93.2,la);
E.frame(lq.x,33.9,lq.z,K.yawToCenter(lq.x,lq.z));
E.quad([-1.3,-0.5,0],[1.3,-0.5,0],[1.3,0.35,0.35],[-1.3,0.35,0.35],LAMP);
if(lit&&k%2===0)G.add(lq.x-Math.sin(la)*1.0,33.6,lq.z+Math.cos(la)*1.0,6.5,'#FFF2D0',0.5);
}
E.identity();
for(k=0;k<20;k++){
var ra3=a0+(a1-a0)*(k+0.5)/20,rp=polar(T0.r1-0.05,ra3);
ctx.ribbons.push({x:rp.x,y:12.7,z:rp.z,yaw:K.yawToCenter(rp.x,rp.z),s:1.75,idx:k+si*9});
}
});
var sa=polar(T1.r1-0.15,111*DEG);
ctx.signs.push({x:sa.x,y:T1.y1+0.5,z:sa.z,yaw:K.yawToCenter(sa.x,sa.z),s:1.3,cell:K.CELL.EXTRA2});


var prof=[[80.7,0],[82.2,0.4],[92,4.4],[98.5,5.0],[101.5,0.2]],gc=['#4FA040','#5AA848','#64AE50','#9C9682'];
var bankY=bank(S,prof,-34*DEG,34*DEG,26,gc);
bank(S,prof,146*DEG,166*DEG,8,gc);bank(S,prof,194*DEG,214*DEG,8,gc);
S.ring(80.7,-0.02,101.5,-0.02,166*DEG,194*DEG,8,'#C2B8A2','up');
S.ring(101.5,0.02,128,0.02,0,TAU,72,moon?'#8E8676':'#D2C8B2','up');
S.ring(128,0,760,0,0,TAU,48,SAND[0],'up');
K.hillRing(S,150,215,300,72,function(a){return 4+7*Math.abs(Math.sin(a*4+0.4))+3*Math.abs(Math.sin(a*11+1.3));},SAND[0],SAND[1]);
K.hillRing(S,290,370,520,72,function(a){return 9+12*Math.abs(Math.sin(a*3+2.1))+5*Math.abs(Math.sin(a*8+0.2));},SAND2[0],SAND2[1]);
var cm=polar(96.5,8.5*DEG),cs=polar(88,8.2*DEG);
S.frame(cm.x,bankY(96.5)-0.05,cm.z,K.yawToCenter(cm.x,cm.z)+0.35,1.45);S.jit=0.03;
camelInto(S);
S.identity();
S.beam([cs.x,bankY(88)-0.2,cs.z],[cs.x,bankY(88)+0.5,cs.z],0.12,'#6E6A62');
ctx.signs.push({x:cs.x,y:bankY(88)+0.45,z:cs.z,yaw:K.yawToCenter(cs.x,cs.z),s:0.62,cell:K.CELL.EXTRA1});
S.jit=0.04;


var HA=15*DEG,HR=133,HH=14;
K.wallRing(S,HR,0,HH,-HA,HA,14,'#22303E','in');
S.ring(HR-2.5,HH,HR+12,HH,-HA-0.5*DEG,HA+0.5*DEG,14,'#E8E4DA','up');
K.wallRing(lit?E:S,HR-2.5,HH-0.6,HH,-HA-0.5*DEG,HA+0.5*DEG,14,lit?'#FFC24A':'#C9A227','in');
K.wallRing(S,HR+12,0,HH,-HA,HA,8,'#5A5E66','out');
for(i=0;i<3&&lit;i++){
for(k=0;k<24;k++){
if(rng()>0.72)continue;
var w0= -HA+2*HA*(k+0.1)/24,w1= -HA+2*HA*(k+0.9)/24;
E.ring(HR-0.06,2.0+i*3.8,HR-0.06,3.9+i*3.8,w0,w1,1,rng()<0.8?WARM:'#BFD8FF','in');
}
}
ctx.signs.push({x:0,y:HH+0.2,z: -(HR-1.5),yaw:0,s:2.4,cell:K.CELL.VENUE});



[24,-24,150,-150].forEach(function(d){
var ma=d*DEG;
K.floodTower(ctx,ma,112,76,false,18,9,9,5,1.0);
if(!lit)return;
var hp=polar(112,ma);
for(var s=1;s<=4;s++){var f=s/5;G.add(hp.x*(1-f*0.6),76-f*40,hp.z*(1-f*0.6),6+s*1.6,'#FFF4DA',0.03);}
});


var pz=89;
S.frame(0,0,pz,PI);E.m.copy(S.m);S.jit=0.03;
S.box(-15,0,-6,15,0.9,5,'#CFC7B4','b');
S.box(-14,0.9,-5.5,14,9.4,3.4,'#1E2C3A','b');
[2.9,7.3].forEach(function(y){(lit?E:S).panel(0,y,3.4,26,2.6,0,WARM,0.02);});
S.box(-14.4,4.6,3.4,14.4,5.0,6.0,'#F2F0EA','b');
S.box(-14.4,5.0,5.8,14.4,5.9,6.0,'#9CC4D2','b');
S.slab([-18,10.6,8.5],[18,10.6,8.5],[18,9.6,-7.5],[-18,9.6,-7.5],0.5,'#F4F2EE','#D6D2CA');
(lit?E:S).box(-18,10.0,8.45,18,10.15,8.6,lit?LED:'#C9A227','b');
S.identity();E.identity();S.jit=0.04;
ctx.signs.push({x:0,y:8.9,z:pz-8.4,yaw:PI,s:1.1,cell:K.CELL.VENUE});
ctx.balcony=[-12,-9.6,-7.2,-4.8,-2.4,2.4,4.8,7.2,9.6,12].map(function(x){return{x:x,y:5.0,z:pz-4.6,yaw:PI};});

var bsA= -160*DEG,bs=polar(106,bsA),bsYaw=K.yawToCenter(bs.x,bs.z);
S.frame(bs.x,0,bs.z,bsYaw);
S.box(-11.6,8,-1.4,11.6,21,0.2,'#101218','b');
[-7,7].forEach(function(x){S.box(x-0.6,0,-1.2,x+0.6,8,0,'#C9C5BC','b');});
S.identity();
var sv=new THREE.Vector3(0,14.5,0.32).applyAxisAngle(new THREE.Vector3(0,1,0),bsYaw);
ctx.bigScreen={w:22.4,h:12.2,x:bs.x+sv.x,y:14.5,z:bs.z+sv.z,yaw:bsYaw};

K.skyline(ctx,470,640,70,26,95,lit?['#2A2638','#302C42','#262234']:['#B8B4AC','#A8A49C','#C4C0B6'],lit?0.22:0,
function(a){return K.angDist(a,PI)>32*DEG;});
var nd=polar(600,188*DEG),NC=lit?'#2E3446':'#C8CCD2';
S.frame(nd.x,0,nd.z,0);
S.cyl(0,0,0,14,9,120,8,NC,false,false);S.cyl(0,120,0,9,5,90,8,NC,false,false);
S.cyl(0,210,0,5,1.5,60,8,NC,false,false);S.cyl(0,270,0,1.5,0.1,40,6,NC,false,false);
S.identity();
if(lit){E.frame(nd.x,0,nd.z,0);E.box(-1.2,296,-1.2,1.2,299,1.2,'#FF3020');E.identity();G.add(nd.x,298,nd.z,16,'#FF3020',0.8);}


var palms=ctx.propKind('palm','palms',palmGeo);
var fronds=['#4E9A3E','#3F8A36','#5DAA47','#468E3A'];
for(i=0;i<14;i++){
var pa=(i<7? -31+i*3.8:8+(i-7)*3.8)*DEG,pr=99+rng()*2,pq=polar(pr,pa);
palms.push({x:pq.x,y:bankY(pr)-0.15,z:pq.z,yaw:rng()*TAU,s:1.0+rng()*0.3,color:fronds[i%fronds.length]});
}
[[150,99.5],[156,100],[161,99.2],[199,99.6],[204,100.2],[210,99.4]].forEach(function(p,k2){
var q=polar(p[1],p[0]*DEG);palms.push({x:q.x,y:bankY(p[1])-0.15,z:q.z,yaw:rng()*TAU,s:1.05,color:fronds[k2%fronds.length]});
});
for(i=0;i<12;i++){
var aa=(i%2?1: -1)*(9+Math.floor(i/2)*4.2)*DEG,ar=112+(i%3)*3,aq=polar(ar,aa);
palms.push({x:aq.x,y:0,z:aq.z,yaw:rng()*TAU,s:1.15+rng()*0.3,color:fronds[i%fronds.length]});
}
for(i=0;i<18;i++){var oq=polar(122+rng()*6,(i+0.5)/18*TAU);palms.push({x:oq.x,y:0,z:oq.z,yaw:rng()*TAU,s:1.1+rng()*0.3,color:fronds[i%fronds.length]});}


[83.5,85.6,87.7,89.8].forEach(function(rr,ri){
K.addSeatRow(bankSeats,rr,bankY(rr)-0.3,-32*DEG,32*DEG,0.9,function(a){return K.angDist(a,0)<9*DEG||rng()>0.3+0.5*(0.5+0.5*Math.sin(a*9+ri));});
K.addSeatRow(bankSeats,rr,bankY(rr)-0.3,148*DEG,212*DEG,0.9,function(a){return(a>165*DEG&&a<195*DEG)||rng()>0.3+0.5*(0.5+0.5*Math.sin(a*7+ri));});
});
ctx.seatGroups.push({seats:lower,share:0.58});
ctx.seatGroups.push({seats:upper,share:0.2});
ctx.seatGroups.push({seats:bankSeats,share:0.17});
ctx.seatGroups.push({seats:lone,share:0.05});
}


function buildPatang(ctx){
var S=ctx.S,E=ctx.E,D=ctx.D,G=ctx.G,rng=ctx.rng,DEG=K.DEG,TAU=K.TAU,PI=K.PI,polar=K.polar,i,k;
var lit=ctx.time!=='day',keep=ctx.detail.propDensity;
var GREEN=['#1F7A3A','#2E9E50','#17652F','#3DAA5C','#1F7A3A','#F4F1EA'],WHITE=['#FFFFFF','#F4F1EA','#E8F0E8','#FFFFFF','#2E9E50'];
var SCR=8*DEG,PV=14*DEG;
var T={r0:81.2,y0:2.4,r1:100,y1:13.2};
function tierY(r){return T.y0+(T.y1-T.y0)*(r-T.r0)/(T.r1-T.r0);}
S.jit=0.05;
S.ring(77.9,-0.02,80.6,-0.02,0,TAU,120,'#7E7A70','up');


var seatsG=[],seatsW=[];
var OFF=[0,0,1,0,0,0,1,0,0,1,0,0],ON=[1,1,0,1,1,1,0,1,1,0,1,1];
function section(a0,a1,green,sk){
K.deckQuads(D,T.r0,T.y0,T.r1,T.y1,a0,a1,3,0.9,16,green?'#9FE6B2':'#FFFFFF',green?'#7CC890':'#D8DED8',4);
var list=green?seatsG:seatsW,pal=green?GREEN:WHITE;
for(var q=0;q<9;q++){
var rr=T.r0+(q+0.5)*0.9,n0=list.length;
K.addSeatRow(list,rr,tierY(rr),a0+0.5*DEG,a1-0.5*DEG,0.62);
for(var j=n0;j<list.length;j++)list[j].shirt=pal[(j*7+sk*3)%pal.length];
}

S.ring(T.r0+0.05,T.y0+0.06,T.r1,T.y1+0.06,a1-0.35/90,a1+0.35/90,1,'#8C8A84','up');
}
[[SCR,PI-PV],[PI+PV,TAU-SCR]].forEach(function(ar,si){
var a0=ar[0],a1=ar[1],n=12,w=(a1-a0)/n,pat=si===0?OFF:ON;
K.wallRing(S,80.6,0,2.4,a0,a1,36,'#E8E4DA','in');
K.wallRing(E,80.57,1.6,1.95,a0,a1,36,lit?(si===0?'#E8FFF0':'#3DF08A'):'#7E8A80','in');
S.ring(80.55,2.4,T.r0,T.y0,a0,a1,36,'#CFCAC0','up');
for(k=0;k<n;k++)section(a0+w*k,a0+w*(k+1),pat[k]===1,k+si*12);
K.wallRing(S,T.r1,T.y1,T.y1+2.2,a0,a1,36,'#D8D2C4','in');
K.wallRing(S,101.2,0,T.y1+2.2,a0,a1,36,'#A8482E','out');
S.ring(T.r1,T.y1+2.2,101.2,T.y1+2.2,a0,a1,36,'#C8C2B4','up');
});
K.wallRing(S,80.6,0,6.6,-SCR,SCR,6,'#1C2622','in');
S.ring(80.6,6.6,101.2,6.6,-SCR,SCR,6,'#2A3430','up');
K.wallRing(S,101.2,0,6.6,-SCR,SCR,6,'#A8482E','out');
[[PI-PV,PI-11*DEG],[PI+11*DEG,PI+PV]].forEach(function(ar){
S.ring(81,0.6,100,9.4,ar[0],ar[1],2,'#9A968C','up');
});



var pz=89,BR='#A8482E',MARB='#F2EEE4';
S.frame(0,0,pz,PI);E.m.copy(S.m);S.jit=0.04;
S.box(-18,0,-7,18,1.0,6,'#B8AE9C','b');
S.box(-17,1.0,-6.5,17,11,3.2,BR,'b');
for(var ax= -15;ax<=15.1;ax+=3){
S.panel(ax,3.1,3.2,2.4,4.0,0,MARB,0.02);S.panel(ax,2.6,3.2,1.6,2.6,0,'#2A1E18',0.04);
S.triH([ax-0.8,3.9,3.25],[ax+0.8,3.9,3.25],[ax,4.7,3.25],'#2A1E18',[0,0,1]);
}
S.box(-17.4,5.4,3.2,17.4,5.8,5.8,MARB,'b');
S.box(-17.4,5.8,5.6,17.4,6.7,5.8,MARB,'b');
for(ax= -13.5;ax<=13.6;ax+=4.5){
(lit?E:S).panel(ax,8.2,3.2,2.2,2.4,0,lit?'#FFD49A':'#33475A',0.03);
S.triH([ax-1.1,9.4,3.25],[ax+1.1,9.4,3.25],[ax,10.2,3.25],MARB,[0,0,1]);
}
S.box(-17.2,11,-6.7,17.2,11.9,3.4,MARB,'b');
S.cyl(0,11.9,-1.6,4.2,4.2,1.2,10,MARB,false,false);
S.cyl(0,13.1,-1.6,4.4,0.25,4.0,10,MARB,false,false);
[[-15,1.6],[15,1.6],[-15,-5],[15,-5]].forEach(function(c){
[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(p){S.box(c[0]+p[0]*1.1-0.15,11.9,c[1]+p[1]*1.1-0.15,c[0]+p[0]*1.1+0.15,14,c[1]+p[1]*1.1+0.15,MARB,'bt');});
S.box(c[0]-1.5,14,c[1]-1.5,c[0]+1.5,14.35,c[1]+1.5,MARB,'b');
S.cyl(c[0],14.35,c[1],1.45,0.1,1.7,8,MARB,false,false);
});
S.identity();E.identity();S.jit=0.05;
ctx.signs.push({x:0,y:10.15,z:pz-3.45,yaw:PI,s:1.15,cell:K.CELL.VENUE});
ctx.balcony=[-14,-11.5,-9,-6.5,-4,4,6.5,9,11.5,14].map(function(x){return{x:x,y:5.8,z:pz-4.6,yaw:PI};});
var members=[];
for(var mx= -16;mx<=16.1;mx+=0.7)if(Math.abs(mx)>2)members.push({x:mx,y:1.0,z:pz-5.0,yaw:PI,shirt:WHITE[Math.abs(Math.round(mx*3))%WHITE.length]});

[[12,K.CELL.EXTRA1],[-12,K.CELL.EXTRA2]].forEach(function(sg){var p=polar(80.4,sg[0]*DEG);ctx.signs.push({x:p.x,y:2.45,z:p.z,yaw:K.yawToCenter(p.x,p.z),s:0.8,cell:sg[1]});});


[32,-32,148,-148].forEach(function(d){K.floodTower(ctx,d*DEG,112,62,true,14,7.5,8,4,1.0);});
var bsA= -50*DEG,bs=polar(104,bsA),bsYaw=K.yawToCenter(bs.x,bs.z);
S.frame(bs.x,0,bs.z,bsYaw);
S.box(-10.8,15.5,-1.3,10.8,27.5,0.2,'#101218','b');
[-6.5,6.5].forEach(function(x){S.box(x-0.55,0,-1.1,x+0.55,15.5,0,'#8A8E96','b');});
S.identity();
var sv=new THREE.Vector3(0,21.5,0.32).applyAxisAngle(new THREE.Vector3(0,1,0),bsYaw);
ctx.bigScreen={w:20.8,h:11.2,x:bs.x+sv.x,y:21.5,z:bs.z+sv.z,yaw:bsYaw};



S.ring(101.2,0.02,760,0.02,0,TAU,60,'#6E6A62','up');
var BC=['#C8B8A0','#B8A890','#D4C4A8','#A89884','#C0A890','#9C9080','#D8C8B0','#BBA58A','#C8D2BE','#D8C0B4'];
var roofs=[];
function hash(a,b){var x=Math.sin(a*12.9898+b*78.233)*43758.5453;return x-Math.floor(x);}


var mainRng=S.rng;S.rng=TC.Util.makeRng(TC.Util.hashString('patang-city'));
for(i=0;i<52;i++){
var ba=(i+0.5)/52*TAU+(rng()-0.5)*0.05,br=126+rng()*30,bw=13+rng()*9,bd=11+rng()*7,bh=16+rng()*10;
var col=BC[Math.floor(rng()*BC.length)],tank=rng()<0.6,bill=rng()<0.28,crowdK=rng();
if(K.angDist(ba,0)<2.6*DEG+(bw/2)/br)continue;
if(K.angDist(ba,0)>=20*DEG&&((i*0.6180339887+0.37)%1)>=keep)continue;
var bp=polar(br,ba),yaw=K.yawToCenter(bp.x,bp.z),c=Math.cos(yaw),sn=Math.sin(yaw);
S.frame(bp.x,0,bp.z,yaw);E.m.copy(S.m);
S.box(-bw/2,0,-bd/2,bw/2,bh,bd/2,col,'b',K.shade(col,0.82));
S.box(-bw/2,bh,bd/2-0.35,bw/2,bh+1.0,bd/2,K.shade(col,0.9),'b');
if(tank)S.cyl(bw*0.22,bh,-bd*0.18,1.1,1.1,1.7,6,'#3A3E44',true,false);
for(var fy=2.6;fy<bh-2;fy+=3.3){
for(var fx= -bw/2+1.4;fx<bw/2-1.2;fx+=2.9){
var hv=hash(i+fy,fx);
if(lit&&hv<0.42)E.quad([fx,fy,bd/2+0.05],[fx+1.4,fy,bd/2+0.05],[fx+1.4,fy+1.5,bd/2+0.05],[fx,fy+1.5,bd/2+0.05],hv<0.33?'#FFCF7A':'#BFE0FF');
else if(!lit&&hv<0.3)S.quad([fx,fy,bd/2+0.05],[fx+1.4,fy,bd/2+0.05],[fx+1.4,fy+1.5,bd/2+0.05],[fx,fy+1.5,bd/2+0.05],'#3A4A58');
}
}
S.identity();E.identity();
if(bill){
var bl={x:0,z: -bd/2+1.2},bx=bp.x+c*bl.x+sn*bl.z,bz=bp.z-sn*bl.x+c*bl.z;
S.beam([bx+c*4,bh,bz-sn*4],[bx+c*4,bh+2.6,bz-sn*4],0.3,'#5A5E66');S.beam([bx-c*4,bh,bz+sn*4],[bx-c*4,bh+2.6,bz+sn*4],0.3,'#5A5E66');
ctx.ribbons.push({x:bx,y:bh+2.4,z:bz,yaw:yaw,s:1.9,idx:i});
}

for(var px= -bw/2+0.8;px<bw/2-0.7;px+=0.7){
if(hash(i,px)>0.35+0.55*crowdK)continue;
var lz=bd/2-0.18;
roofs.push({x:bp.x+c*px+sn*lz,y:bh+1.0-0.28,z:bp.z-sn*px+c*lz,yaw:yaw,shirt:(hash(px,i)<0.5?GREEN:WHITE)[Math.floor(hash(i*3,px)*5)]});
}
}
S.rng=mainRng;

K.skyline(ctx,235,430,64,12,46,lit?['#3A3644','#423C48','#34303C']:['#B8AE9C','#A89E8C','#C4BAA8'],lit?0.14:0,
function(a){return K.angDist(a,0)<7*DEG;});

[[-1.3,480,66],[1.5,486,60]].forEach(function(m){
var mp=polar(m[1],m[0]*DEG),H=m[2],MC=lit?'#B8A890':'#E4D8C4';
S.frame(mp.x,0,mp.z,0);
S.cyl(0,0,0,3.4,2.7,H*0.45,8,MC,false,false);S.cyl(0,H*0.45,0,4.0,4.0,0.9,8,MC,true,true);
S.cyl(0,H*0.45+0.9,0,2.5,2.1,H*0.33,8,MC,false,false);S.cyl(0,H*0.78+0.9,0,3.0,3.0,0.8,8,MC,true,true);
S.cyl(0,H*0.78+1.7,0,1.9,1.9,H*0.1,8,MC,false,false);S.cyl(0,H*0.88+1.7,0,2.2,0.1,H*0.12,8,MC,false,false);
S.identity();
if(lit){
E.frame(mp.x,0,mp.z,0);
E.cyl(0,H*0.45+0.95,0,4.05,4.05,0.3,8,'#FFE6A8',false,false);E.cyl(0,H*0.78+0.95,0,3.05,3.05,0.3,8,'#FFE6A8',false,false);
E.identity();
G.add(mp.x,H*0.95,mp.z,9,'#FFE2A0',0.35);
}
});

var KB=lit?E:S,KC=['#FF3D7F','#FFD23F','#3DDCFF','#FF8A1E','#7CFF6B','#B05CFF','#FF4040','#FFFFFF'];
for(i=0;i<26;i++){
var ka=(i<15?(rng()-0.5)*46:rng()*360)*DEG,kr=150+rng()*170,kp=polar(kr,ka),ky=24+rng()*34,ks=1.6+rng()*1.2;
var k1=KC[i%KC.length],k2=KC[(i*3+2)%KC.length],roll=(rng()-0.5)*0.9;
KB.frame(kp.x,ky,kp.z,K.yawToCenter(kp.x,kp.z));
KB.push(new THREE.Matrix4().makeRotationZ(roll));
var tp=[0,ks,0],lf=[-ks*0.8,0,0],rt=[ks*0.8,0,0],bt=[0,-ks*0.9,0];
[[0,0,1],[0,0,-1]].forEach(function(h){
KB.triH(tp,lf,rt,k1,h);KB.triH(lf,bt,rt,k2,h);
KB.triH([-0.14*ks,-ks*0.9,0],[0.14*ks,-ks*0.9,0],[0.1*ks,-ks*1.9,0],k1,h);
});
KB.pop();
}
KB.identity();

ctx.seatGroups.push({seats:seatsG,share:0.36});
ctx.seatGroups.push({seats:seatsW,share:0.36});
ctx.seatGroups.push({seats:roofs,share:0.2});
ctx.seatGroups.push({seats:members,share:0.08});
}


var SHIRTS_DAY=['#F4F1EA','#F2D16B','#E86A5B','#6FA8DC','#8BC34A','#F29E4C','#B39DDB','#4DB6AC','#F48FB1','#FFFFFF','#90A4AE','#1E88E5'];
var STYLES={
village:{
sky:{top:'#3D7FC9',mid:'#8DBFE6',horizon:'#E4EEF2',bottom:'#E4EEF2',midH:0.28,sunColor:'#FFF6DA',glowColor:'#FFF0C8',glow:0.5,disc:0.0009},
fog:['#E4EEF2',200,700],hemi:['#E2EEFF','#5E7F42',0.6],sun:['#FFF2D6',0.98],amb:['#FFFFFF',0.06],sunPos:[40,58,46],
clouds:{count:16,top:'#FFFFFF',bottom:'#C8D4E2',warm:'#FFF6E6'},crowdMax:240,
grass:{light:'#64AE4F',dark:'#52993F',edge:'#4A8A3A'},mow:'village',mowWidth:5.2,rope:'rope',screens:'wheeled',boards:'sparse',
nameCell:{text:'HAMBLEDON GREEN',bg:'#2F5B45',fg:'#F4ECD8',ac:'#C6A25A'},
signCells:[{text:'TEA AT 4',bg:'#F4F2EC',fg:'#2F7A45',ac:'#C62828'},{text:'MIND THE COWS',bg:'#2F5B45',fg:'#F4ECD8'}],
sponsors:["MRS PATTERSON'S SCONES",'DOZING DAIRY','THE SLEEPY DOG CAFE','PARISH RAFFLE'],
fans:{homeShare:0,awayShare:0},fill:0.56,
shirts:['#F4F1EA','#FFFFFF','#F2E6C8','#B7D3C9','#C9C2E0','#E7B9A6','#7A8C5E','#2F5B45','#A9C4DE','#D8C08A','#8E4B3A','#F2D16B']
},
beach:{
sky:{top:'#1C6FD0',mid:'#5FA8EC',horizon:'#CFEAF6',bottom:'#CFEAF6',midH:0.26,sunColor:'#FFFBEA',glowColor:'#FFF4D0',glow:0.6,disc:0.001},
fog:['#CFEAF6',260,900],hemi:['#DFF0FF','#C8B888',0.62],sun:['#FFF8E6',1.08],amb:['#FFFFFF',0.05],sunPos:[-30,70,-20],
clouds:{count:7,top:'#FFFFFF',bottom:'#CFE0EE',warm:'#FFF8EC'},crowdMax:700,
grass:{light:'#66B24E',dark:'#559E40',edge:'#4E8E3C'},mow:'lengthwise',mowWidth:5.6,rope:'rope',screens:'standard',boards:'full',
nameCell:{text:'MANLY OVAL',bg:'#1E5AA8',fg:'#F9D23C',ac:'#F4F2EC'},
signCells:[{text:'SURF LIFE SAVING CLUB',bg:'#F4F2EC',fg:'#D32F2F',ac:'#1E5AA8'},{text:'NO BALL GAMES',bg:'#D32F2F',fg:'#FFFFFF'}],
sponsors:['ZINC CREAM CO.','BLUEBOTTLE BAIT & TACKLE','SANDY SANGERS','THONG WORLD'],
fans:{home:['#FDD835','#1E5AA8'],away:['#E53935','#F4F1EA'],homeShare:0.16,awayShare:0.06},fill:0.68,
shirts:['#FDD835','#F06292','#00ACC1','#FFFFFF','#FB8C00','#43A047','#1E88E5','#E53935','#F4F1EA','#8BC34A','#FFCC80','#B39DDB']
},
megabowl:{
sky:{top:'#070A1E',mid:'#1A1838',horizon:'#5A4248',bottom:'#5A4248',midH:0.2,sunColor:'#F2F0FF',glowColor:'#B8A8E0',glow:0.35,disc:0.00024,sunDir:[0.3,0.32,-0.9]},
fog:['#3A2E3E',220,760],hemi:['#6A72B0','#1E1E2C',0.52],sun:['#F4F2FF',1.22],amb:['#B0A8E0',0.07],sunPos:[-30,86,26],
clouds:null,stars:140,led:true,zing:true,crowdMax:1700,seat:'#22408E',seatDark:'#182E6A',
grass:{light:'#5CB04A',dark:'#4C9A3C',edge:'#3E8434'},grassTint:'#F2FFEE',mow:'rings',mowWidth:6.5,rope:'cushion',
cushion:{cols:['#1E5AA8','#FF8A1E','#1E5AA8','#F4F2EC'],len:6},screens:'standard',boards:'full',
nameCell:{text:'DY PATIL STADIUM',bg:'#1E5AA8',fg:'#FFB040',ac:'#F4F2EC'},
sponsors:['CHAI & WHY','MEGA MOBILE','SIXER SNACKS','AUTO RICKSHAW INSURANCE'],
fans:{home:['#1E5AA8','#FF8A1E'],away:['#FFC107','#1F6B3A']},fill:0.97,
shirts:['#1E5AA8','#1E5AA8','#2B6CC4','#FF8A1E','#1E5AA8','#F4F1EA','#FFC107','#1565C0','#FF7043','#1E5AA8','#0D47A1','#43A047','#FFFFFF','#E91E63']
},
koppie:{
sky:{top:'#1554C2',mid:'#4C92E2',horizon:'#C4DEF2',bottom:'#C4DEF2',midH:0.3,sunColor:'#FFF4D6',glowColor:'#FFE8B0',glow:0.65,disc:0.001},
fog:['#C4DEF2',260,900],hemi:['#D8EAFF','#8A8A50',0.58],sun:['#FFEBC8',1.12],amb:['#FFF4E0',0.05],sunPos:[-58,46,30],
clouds:{count:10,top:'#FFFFFF',bottom:'#B8C6D8',warm:'#FFF2DC',towers:[{a: -46,el:7,s:3.2,n:9}]},crowdMax:900,
seat:'#2E6B4A',seatDark:'#1F5038',
grass:{light:'#68B04E',dark:'#559A40',edge:'#4A8838'},mow:'checker',mowWidth:7.2,rope:'cushion',
cushion:{cols:['#2E8B57','#F2C230'],len:7},screens:'standard',boards:'full',
nameCell:{text:'KINGSMEAD STADIUM',bg:'#2E8B57',fg:'#F2C230',ac:'#F4F2EC'},
sponsors:['JUST NOW COURIERS','BILTONG BARN','BRAAI MASTER CHARCOAL','NOW-NOW PLUMBING'],
fans:{home:['#2E8B57','#F2C230'],away:['#1E5AA8','#F4F1EA']},fill:0.86,
shirts:['#2E8B57','#F2C230','#2E8B57','#FFFFFF','#1E5AA8','#F2C230','#E53935','#FF7A1A','#2E8B57','#14264A','#8BC34A','#F4F1EA']
},
snowline:{
sky:{top:'#1A5DBE',mid:'#64A6E6',horizon:'#D6E8F4',bottom:'#D6E8F4',midH:0.32,sunColor:'#FFFDF2',glowColor:'#FFF6DE',glow:0.5,disc:0.0009},
fog:['#D6E8F4',480,2300],hemi:['#E4F0FF','#5A7A50',0.62],sun:['#FFF8EC',1.04],amb:['#F0F6FF',0.06],sunPos:[36,60,50],
clouds:{count:6,top:'#FFFFFF',bottom:'#D2DCE8',warm:'#FFFAF0'},crowdMax:380,
grass:{light:'#62AA4E',dark:'#50953F',edge:'#46843A'},mow:'lengthwise',mowWidth:6,rope:'rope',screens:'standard',boards:'sparse',
nameCell:{text:'QUEENSTOWN OVAL',bg:'#F4F2EC',fg:'#2F6B4A',ac:'#1E5AA8'},
sponsors:['ALPINE PIES','GONDOLA GUTTERS','WOOLLY JUMPERS','FROSTY LAWN CARE'],
fans:{home:['#D32F2F','#F4F1EA'],away:['#1E5AA8','#F2C230'],homeShare:0.2,awayShare:0.08},fill:0.58,
shirts:['#D32F2F','#1E5AA8','#2F6B4A','#F2C230','#14264A','#F4F1EA','#6A1B9A','#FF7A1A','#37474F','#00897B','#C62828','#5D4037']
},
cay:{
sky:{top:'#2A2D6E',mid:'#B4547E',horizon:'#FFB06A',bottom:'#FFB06A',midH:0.18,sunColor:'#FFE2A8',glowColor:'#FF9A5A',glow:1.15,disc:0.0016,sunDir:[-0.82,0.07,-0.56]},
fog:['#E9946E',240,880],hemi:['#FFC4A0','#4A3A5E',0.68],sun:['#FFC898',1.06],amb:['#FFB08A',0.06],sunPos:[-70,24,-48],
clouds:{count:10,top:'#C8A0D8',bottom:'#FF8E6E',warm:'#FFC890'},crowdMax:420,
grass:{light:'#62A64A',dark:'#52923E',edge:'#4A8438'},mow:'rings',mowWidth:5.8,rope:'rope',screens:'standard',boards:'sparse',
nameCell:{text:'DAREN SAMMY STADIUM',bg:'#1D6E9E',fg:'#FFD6A0',ac:'#F28CB0'},
signCells:[{text:'FISH SHACK',bg:'#F9D86A',fg:'#B03A48',ac:'#1D6E9E'},{text:'SCORER: THE LIGHTHOUSE',bg:'#1D6E9E',fg:'#F4F2EC'}],
sponsors:['CONCH FRITTERS','COCONUT TELECOM','SUNSET COCONUT CAKE','ISLAND TIME WATCHES'],
fans:{home:['#F28CB0','#7FD3C8'],away:['#F9D86A','#1D6E9E'],homeShare:0.16,awayShare:0.08},fill:0.6,
shirts:['#F28CB0','#7FD3C8','#F9D86A','#FFFFFF','#FF8A65','#4FC3F7','#AED581','#FFB74D','#BA68C8','#F4F1EA','#E57373','#4DB6AC']
},
fort:{
sky:{top:'#1F6FC8',mid:'#6FB0E6',horizon:'#E2EEEA',bottom:'#E2EEEA',midH:0.26,sunColor:'#FFF6DA',glowColor:'#FFEFC4',glow:0.6,disc:0.001},
fog:['#E2EEEA',250,950],hemi:['#E0EEFF','#6E8A4A',0.6],sun:['#FFF0D2',1.08],amb:['#FFFFFF',0.05],sunPos:[36,62,48],
clouds:{count:9,top:'#FFFFFF',bottom:'#C6D2DE',warm:'#FFF4E2',towers:[{a:52,el:6,s:2.8,n:8}]},crowdMax:900,
seat:'#5A9A45',seatDark:'#4A8638',
grass:{light:'#5FA84A',dark:'#4F963E',edge:'#468A38'},mow:'bands',mowWidth:6.2,rope:'rope',screens:'standard',boards:'full',
exitA:166,
nameCell:{text:'GALLE STADIUM',bg:'#8D153A',fg:'#F6C21A',ac:'#F4F2EC'},
signCells:[{text:'FREE SEATS: THE WALL',bg:'#F4F2EC',fg:'#8D153A',ac:'#F6C21A'},{text:'THE CLOCK IS RIGHT TWICE A DAY',bg:'#123B8C',fg:'#F6C21A'}],
sponsors:['KING COCONUT CO.','TUK-TUK TYRES','HOPPERS & SONS','MONSOON UMBRELLAS'],
fans:{home:['#123B8C','#F6C21A'],away:['#8D153A','#F4F1EA']},fill:0.88,deckGround:'grass',
shirts:['#123B8C','#F6C21A','#123B8C','#FFFFFF','#1E5AA8','#F6C21A','#8D153A','#F4F1EA','#43A047','#FB8C00','#123B8C','#00ACC1']
},
mirage:{
sky:{top:'#050A1C',mid:'#141C3A',horizon:'#4A3E52',bottom:'#4A3E52',midH:0.18,sunColor:'#F6F2FF',glowColor:'#C0B4E8',glow:0.4,disc:0.0003,sunDir:[-0.25,0.36,-0.9]},
fog:['#3A3248',260,1100],hemi:['#7078B0','#3A3020',0.55],sun:['#FFFFFF',1.28],amb:['#C8C0E8',0.08],sunPos:[24,90,20],
clouds:null,stars:300,led:true,zing:true,crowdMax:800,seat:'#1E7F86',seatDark:'#155E64',
grass:{light:'#5EB24C',dark:'#4C9E3E',edge:'#428E36'},grassTint:'#F4FFF0',mow:'checker',mowWidth:7,rope:'cushion',
cushion:{cols:['#C9A227','#14264A'],len:7},screens:'black',boards:'full',exitA:172,
nameCell:{text:'SHARJAH STADIUM',bg:'#14264A',fg:'#E8C547',ac:'#38D6E4'},
signCells:[{text:'PLEASE DO NOT FEED THE CAMEL',bg:'#E8C547',fg:'#14264A',ac:'#C0392B'},{text:'SEATS AVAILABLE',bg:'#1E7F86',fg:'#F4F2EC'}],
sponsors:['DUNE BUGGY RENTALS','OASIS AIR CON','SANDSTORM VACUUMS','CAMEL CLASS AIRWAYS'],
fans:{home:['#F6C21A','#14264A'],away:['#1E5AA8','#F4F1EA'],homeShare:0.35,awayShare:0.3},fill:0.72,
shirts:['#F4F1EA','#FFFFFF','#1E5AA8','#2E7D32','#F6C21A','#FF8A1E','#123B8C','#F4F1EA','#C62828','#FFFFFF','#00ACC1','#43A047']
},
patang:{
sky:{top:'#060B22',mid:'#16204A',horizon:'#5A4A5E',bottom:'#5A4A5E',midH:0.2,sunColor:'#F4F2FF',glowColor:'#B8A8D8',glow:0.35,disc:0.00025,sunDir:[0.2,0.3,-0.93]},
fog:['#3E3A52',230,980],hemi:['#6A78B0','#2A2A2A',0.52],sun:['#F8F6FF',1.2],amb:['#B8B0E0',0.07],sunPos:[28,86,34],
clouds:null,stars:90,led:true,zing:true,crowdMax:1300,seat:'#DDE3DD',seatDark:'#B8C0B8',
grass:{light:'#5CB04A',dark:'#4A9C3C',edge:'#3F8C34'},grassTint:'#F2FFEE',mow:'bands',mowWidth:6.4,rope:'cushion',
cushion:{cols:['#1F7A3A','#F4F2EC'],len:6},screens:'black',boards:'full',exitA:168,
nameCell:{text:'IQBAL STADIUM',bg:'#1F7A3A',fg:'#FFFFFF',ac:'#F2C230'},
signCells:[{text:'NOT OUR KITES',bg:'#F4F2EC',fg:'#1F7A3A',ac:'#FF3D7F'},{text:'ROOF SEATS: ASK THE ROOF',bg:'#1F7A3A',fg:'#FFFFFF'}],
sponsors:['RICKSHAW ROCKETS','CHAI-O-CLOCK','BIRYANI EXPRESS','MANJHA KITE STRING'],
fans:{home:['#1F7A3A','#F4F1EA'],away:['#1E5AA8','#FF8A1E'],homeShare:0.66,awayShare:0.16},fill:0.97,
shirts:['#1F7A3A','#FFFFFF','#2E9E50','#F4F1EA','#17652F','#FFFFFF','#1F7A3A','#E8F0E8','#3DAA5C','#FFFFFF','#F2C230','#1F7A3A']
}
};

TC.Stadium.defineVenue(META.village,STYLES.village,buildVillage);
TC.Stadium.defineVenue(META.beach,STYLES.beach,buildBeach);
TC.Stadium.defineVenue(META.koppie,STYLES.koppie,buildKoppie);
TC.Stadium.defineVenue(META.snowline,STYLES.snowline,buildSnowline);
TC.Stadium.defineVenue(META.cay,STYLES.cay,buildCay);
TC.Stadium.defineVenue(META.megabowl,STYLES.megabowl,buildMegabowl);
TC.Stadium.defineVenue(META.fort,STYLES.fort,buildFort);
TC.Stadium.defineVenue(META.mirage,STYLES.mirage,buildMirage);
TC.Stadium.defineVenue(META.patang,STYLES.patang,buildPatang);

if(K.Batch)K.areaProps={palm:palmGeo,boat:boatGeo,deckchair:deckchairGeo};
})(window.TC=window.TC||{});
