













































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var GATE_DEG=18;
function pitch(pace,spin,bounce,kind){return{pace:pace,spin:spin,bounce:bounce,kind:kind};}
var META={
'gully-park':{id:'gully-park',name:'Rain Tree Lane',short:'Rain Tree Lane',country:'IND',time:'day',kind:'school',cams:'gully',capacity:30,
level:'school',gully:true,ambience:['birds','suburb'],pitch:pitch(0.45,0.3,0.75,'flat'),
blurb:'A park road under the rain trees, a wall each side. The stumps are plastic and the gate is six.',
say:'RAIN TREE LANE: a park road between two walls.'},
'gully-lane':{id:'gully-lane',name:'Gali No. 4',short:'Gali No. 4',country:'IND',time:'day',kind:'school',cams:'gully',capacity:40,
level:'school',gully:true,ambience:['birds','suburb','horns'],pitch:pitch(0.45,0.3,0.75,'flat'),
blurb:'The lane between the houses. The washing at square leg, the neighbours on their steps, and the gate is six.',
say:'GALI NO. 4: gali means lane. The street is the pitch.'}
};
var IDS=['gully-park','gully-lane'];
function venues(){return TC.Stadium&&Array.isArray(TC.Stadium.VENUES)?TC.Stadium.VENUES:null;}
function off(){
var V=venues();
if(!V)return;
for(var i=V.length-1;i>=0;i--)if(V[i]&&META[V[i].id])V.splice(i,1);
}
function on(id){
var V=venues(),m=META[id];
if(!V|| !m)return false;
for(var i=0;i<V.length;i++)if(V[i]&&V[i].id===id)return true;
V.push(m);
return true;
}

function inGate(deg){var d=Math.abs(((+deg||0)%360+540)%360-180);return d<=GATE_DEG;}









var LANE_HALF=6,LANE_BACK=22;
var LANE={'gully-park':{halfW:LANE_HALF,back:LANE_BACK,top:2.1,e:0.4,along:0.8,camTop:6.4,
trees:[[-4.85,-8.5,0.5,3.2,'tree'],[4.9,-12.5,0.5,3.2,'tree'],[-4.8,-24,0.5,3.2,'tree'],[4.85,-35,0.5,3.2,'tree'],
[-4.85,-48,0.5,3.2,'tree'],[5.05,0.6,0.36,0.96,'bin'],
[5.2,4.0,0.7,1.1,'bush'],[-5.25,1.5,0.65,1.0,'bush'],[5.2,-19,0.75,1.15,'bush'],[-5.2,-30,0.7,1.1,'bush'],[5.25,-42,0.65,1.0,'bush']]},
'gully-lane':{halfW:LANE_HALF,back:LANE_BACK,top:2.3,stopX:LANE_HALF+0.25,e:0.4,along:0.8,camTop:6.6,
trees:[[-4.75,-8,0.72,0.8,'guard'],[-4.75,-8,0.45,2.9,'tree'],[4.75,-26,0.72,0.8,'guard'],[4.75,-26,0.45,2.9,'tree'],
[-4.75,-42,0.72,0.8,'guard'],[-4.75,-42,0.45,2.9,'tree'],[5.05,0.4,0.36,0.96,'bin'],[-5.0,-17,0.55,0.8,'planter']]}};

IDS.forEach(function(id){META[id].room={halfW:LANE[id].halfW,back:LANE[id].back};});
TC.GullyGround={IDS:IDS.slice(),META:META,GATE_DEG:GATE_DEG,LANE:LANE,on:on,off:off,inGate:inGate,
isGully:function(id){return!!META[id];},
pick:function(seed){return IDS[((seed>>>0)%IDS.length+IDS.length)%IDS.length];}};


var SOUTH_ASIA={IND:1,PAK:1,SRI:1,BAN:1,AFG:1};
TC.GullyGround.forNation=function(code){return SOUTH_ASIA[code]?'gully-lane':'gully-park';};
TC.GullyGround.behind=function(id){return id==='gully-lane'?'the lane behind the shop':'the lane by the park';};









var CHALK={x0: -5.85,x1: -1.95,y0:1.6,y1:3.3,z: -70.4,w:256,h:128,max:2,ink:'rgba(46,78,140,0.66)'};
TC.GullyGround.CHALK=CHALK;
var CH={mesh:null,tex:null,key:''};

function chalkCanvas(lines){
if(typeof document==='undefined'|| !document.createElement)return null;
var cv=document.createElement('canvas');cv.width=CHALK.w;cv.height=CHALK.h;
var g=cv.getContext&&cv.getContext('2d');
if(!g)return cv;
var n=lines.length,lh=CHALK.h/Math.max(2,n),seed=7;
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647;}
g.clearRect(0,0,CHALK.w,CHALK.h);
g.fillStyle=CHALK.ink;g.strokeStyle=CHALK.ink;g.textBaseline='middle';
lines.forEach(function(t,i){
var size=Math.round(lh*(i===0?0.82:0.7)),y=lh*(i+0.5);
g.font='bold '+size+'px "Arial Rounded MT Bold", "Trebuchet MS", sans-serif';
while(size>14&&g.measureText&&g.measureText(t).width>CHALK.w-14){size-=2;g.font='bold '+size+'px "Arial Rounded MT Bold", "Trebuchet MS", sans-serif';}
g.save();g.translate(8,y);g.rotate((i%2?1: -1)*0.025);
g.fillText(t,0,0);
if(i===0&&n>1){g.lineWidth=3;g.beginPath();g.moveTo(0,size*0.55);g.lineTo(Math.min(CHALK.w-20,g.measureText?g.measureText(t).width:180),size*0.5+2);g.stroke();}
g.restore();
});

g.globalCompositeOperation='destination-out';
for(var k=0;k<420;k++){g.fillStyle='rgba(0,0,0,'+(0.25+rnd()*0.5)+')';g.fillRect(rnd()*CHALK.w,rnd()*CHALK.h,1+rnd()*2,1);}
g.globalCompositeOperation='source-over';
return cv;
}
TC.GullyGround.chalkCanvas=chalkCanvas;


TC.GullyGround.chalk=function(scene,lines){
var THREE=root.THREE,L=Array.isArray(lines)?lines.filter(function(x){return typeof x==='string'&&x;}).slice(0,CHALK.max):[];
if(!scene|| !L.length|| !THREE){TC.GullyGround.chalkOff();return null;}
var key=L.join('|');
if(CH.mesh&&CH.mesh.parent===scene&&CH.key===key)return CH.mesh;
TC.GullyGround.chalkOff();
var cv=chalkCanvas(L);
if(!cv)return null;
CH.tex=new THREE.CanvasTexture(cv);
if(THREE.sRGBEncoding)CH.tex.encoding=THREE.sRGBEncoding;
CH.tex.generateMipmaps=false;CH.tex.minFilter=THREE.LinearFilter;
var w=CHALK.x1-CHALK.x0,h=CHALK.y1-CHALK.y0;
var mat=new THREE.MeshLambertMaterial({map:CH.tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor: -2,polygonOffsetUnits: -4});
var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
m.name='gully-chalk';
m.position.set((CHALK.x0+CHALK.x1)/2,(CHALK.y0+CHALK.y1)/2,CHALK.z);
m.matrixAutoUpdate=false;m.updateMatrix();
scene.add(m);
CH.mesh=m;CH.key=key;
return m;
};
TC.GullyGround.chalkOff=function(){
var m=CH.mesh;
CH.mesh=null;CH.key='';
if(m){if(m.parent)m.parent.remove(m);try{m.geometry.dispose();m.material.dispose();}catch(e){}}
if(CH.tex){try{CH.tex.dispose();}catch(e2){}CH.tex=null;}
};
TC.GullyGround.chalkNow=function(){return CH.mesh;};

if(!TC.Stadium|| !TC.Stadium.defineVenue||typeof document==='undefined')return;
var K=TC.Stadium.kit||null;
if(!K)return;
var DEG=K.DEG,TAU=K.TAU,PI=K.PI,polar=K.polar;
var P=(TC.Config&&TC.Config.PITCH)||{STRIKER_STUMPS_Z:10.06,BOWLER_STUMPS_Z: -10.06,STRIKER_CREASE_Z:8.84,BOWLER_CREASE_Z: -8.84};


var HW=LANE_HALF,BACK=LANE_BACK,GATE_Z= -Math.sqrt(62*62-HW*HW),END_Z= -70.4;

var ALLEY_Z=3,ALLEY_W=2.6;

var LANE_W=9,Z_NEAR=BACK+0.4,Z_FAR=END_Z;

var SUN=[-40,46,52];
var SUN_OFF=(function(){var l=Math.sqrt(SUN[0]*SUN[0]+SUN[2]*SUN[2]);return[-SUN[0]/l,-SUN[2]/l];})();
var RNG=(TC.Util&&TC.Util.makeRng)||function(s){return function(){s=(s*16807)%2147483647;return(s-1)/2147483646;};};
function r2(v){return Math.round(v*100)/100;}





var PARK_TREES=(function(){
var r=RNG(0x6A11E7),out=[],i;
function add(x,z,s,kind){out.push([r2(x),r2(z),r2(s),kind,kind==='far'?0:1]);}
[[-1,19],[-1,-10],[-1,-32],[-1,-55],[1,17],[1,-16],[1,-38],[1,-60]].forEach(function(q,k){
add(q[0]*(10.2+r()*1.2),q[1]+(r()-0.5)*2,1.06+r()*0.14,k===3||k===6?'mid':'big');
});
add(-10.5,30,1.1,'big');add(11,31,1.0,'mid');

[[-1,-66],[1,-67.5],[-1,-73.5],[1,-75.5]].forEach(function(q){add(q[0]*(10.4+r()*0.6),q[1],1.2+r()*0.06,'low');});

for(i=0;i<16;i++){var s=i%2?1: -1;add(s*(19+r()*34),-78+r()*120,1.1+r()*0.4,'far');}
for(i=0;i<5;i++)add((r()-0.5)*30,-84-r()*30,1.1+r()*0.3,'far');
return out;
})();

function inLane(T){return T[4]&&Math.abs(T[0])<16;}

function crownOf(T){
var s=T[2],lean=T[4]?(T[3]==='low'?2.2:3.6)*s+(T[3]==='low'?0:2.4*s):0;
var ux=inLane(T)? -T[0]/(Math.abs(T[0])||1):0,uz=0;
var cx=T[0]+ux*lean,cz=T[1]+uz*lean,off=(T[3]==='far'?4:T[3]==='low'?3:6)*s;
return[cx+SUN_OFF[0]*off,cz+SUN_OFF[1]*off,(T[3]==='big'?10.5:T[3]==='mid'?9.2:T[3]==='low'?5.6:7)*s];
}

var HOUSE_FRONT=HW+0.2,HOUSE_D=3.6*1.05;
var GALI_ROW=(function(){
var out=[],zs=[22.4,15.1,7.8,-1.77,-9.07,-16.37,-23.67,-30.97,-38.27,-45.57,-52.87,-60.17,-67.47];
[-1,1].forEach(function(s){zs.forEach(function(z,k){out.push([s*(HOUSE_FRONT+HOUSE_D),z,s>0? -PI/2:PI/2,1.05,(k*3+(s>0?4:0))%8]);});});
return out;
})();

var LANE_TREES=[[-13.4,-30.5,0.82],[13.6,-45.5,0.8],[12.6,30,0.8],[-11.5,-78,0.75]];



function dappleDisc(g,rng,x,z,rad,k){
var i,gr=g.createRadialGradient(x,z,0,x,z,rad);
gr.addColorStop(0,'rgba(34,38,28,'+(0.3*k)+')');gr.addColorStop(0.55,'rgba(34,38,28,'+(0.24*k)+')');gr.addColorStop(1,'rgba(34,38,28,0)');
g.fillStyle=gr;g.beginPath();g.arc(x,z,rad,0,TAU);g.fill();
var n=Math.round(4+rad*1.2);
for(i=0;i<n;i++){
var a=rng()*TAU,d=Math.sqrt(rng())*rad*0.8,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d,rr=rad*(0.1+rng()*0.16);
blob(g,px,pz,rr,'30,34,24',0.16*k);
}
var m=Math.round(rad*rad*0.7);
for(i=0;i<m;i++){
var fa=rng()*TAU,fd=Math.sqrt(rng())*rad*0.82,fr=0.1+rng()*rng()*0.6;
g.fillStyle='rgba(255,240,206,'+((0.16+rng()*0.14)*k)+')';
g.beginPath();g.ellipse(x+Math.cos(fa)*fd,z+Math.sin(fa)*fd,fr,fr*(0.45+rng()*0.5),rng()*PI,0,TAU);g.fill();
}
}

function blob(g,x,z,r,c,a){
var gr=g.createRadialGradient(x,z,0,x,z,r);
gr.addColorStop(0,'rgba('+c+','+a+')');gr.addColorStop(0.6,'rgba('+c+','+(a*0.6)+')');gr.addColorStop(1,'rgba('+c+',0)');
g.fillStyle=gr;g.beginPath();g.arc(x,z,r,0,TAU);g.fill();
}

function leaves(g,rng,x0,z0,x1,z1,n,k){
var C=['122,86,48','150,112,58','176,138,70','98,104,52','134,72,40'];
for(var i=0;i<n;i++){
var s=0.05+rng()*0.11;
g.fillStyle='rgba('+C[i%C.length]+','+(0.35+rng()*0.45)*k+')';
g.beginPath();g.ellipse(x0+rng()*(x1-x0),z0+rng()*(z1-z0),s,s*0.55,rng()*PI,0,TAU);g.fill();
}
}

function crack(g,rng,x,z,len,w){
var a=rng()*TAU,steps=Math.max(3,Math.round(len/0.35));
g.strokeStyle='rgba(58,54,48,0.6)';g.lineWidth=w;g.beginPath();g.moveTo(x,z);
for(var i=0;i<steps;i++){a+=(rng()-0.5)*1.1;x+=Math.cos(a)*len/steps;z+=Math.sin(a)*len/steps;g.lineTo(x,z);}
g.stroke();
}

function patch(g,rng,x,z,w,h,col){
var a=(rng()-0.5)*0.25,c=Math.cos(a),s=Math.sin(a),pts=[[-w,-h],[w,-h],[w,h],[-w,h]];
g.fillStyle=col;g.beginPath();
pts.forEach(function(p,i){var jx=p[0]+(rng()-0.5)*0.12,jz=p[1]+(rng()-0.5)*0.12;var X=x+jx*c-jz*s,Z=z+jx*s+jz*c;if(i)g.lineTo(X,Z);else g.moveTo(X,Z);});
g.closePath();g.fill();
}


function sideShade(g,x0,w,z0,z1,k){
var gr=g.createLinearGradient(x0,0,x0+w,0);
gr.addColorStop(0,'rgba(30,32,26,'+(0.34*k)+')');gr.addColorStop(0.55,'rgba(30,32,26,'+(0.2*k)+')');gr.addColorStop(1,'rgba(30,32,26,0)');
g.fillStyle=gr;g.fillRect(Math.min(x0,x0+w),z0,Math.abs(w),z1-z0);
}


function paintPark(g,R,rng){
var i;
g.fillStyle='#9A917F';g.fillRect(-R,-R,2*R,2*R);
for(i=0;i<200;i++){
var r0=Math.sqrt(rng())*R,a0=rng()*TAU;
blob(g,Math.cos(a0)*r0,Math.sin(a0)*r0,2+rng()*8,['150,136,110','178,168,146','128,118,98','162,150,124'][i%4],0.22+rng()*0.22);
}
for(i=0;i<150;i++){
var gx=(rng()-0.5)*2*R,gz=(rng()-0.5)*2*R;
if(Math.abs(gx)<HW+3)continue;
blob(g,gx,gz,1.5+rng()*5,['118,128,70','138,138,80','100,116,60'][i%3],0.2+rng()*0.22);
for(var t=0;t<14;t++){g.fillStyle='rgba('+['92,112,52','120,130,66','140,136,78'][t%3]+',0.5)';g.fillRect(gx+(rng()-0.5)*5,gz+(rng()-0.5)*5,0.12,0.3);}
}
var z0=END_Z-4,z1=BACK+1;
[-1,1].forEach(function(s){

var x0=s*LANE_W/2,w=HW-LANE_W/2,gr=g.createLinearGradient(x0,0,x0+s*w,0);
gr.addColorStop(0,'rgba(92,78,58,0.95)');gr.addColorStop(0.25,'rgba(96,104,58,0.85)');gr.addColorStop(1,'rgba(104,112,62,0.8)');
g.fillStyle=gr;g.fillRect(Math.min(x0,x0+s*w),z0,w,z1-z0);
for(var gz2=z0;gz2<z1;gz2+=0.4){g.fillStyle='rgba('+(rng()<0.5?'84,104,48':'120,128,64')+',0.6)';g.fillRect(x0+s*(0.3+rng()*(w-0.4)),gz2+rng()*0.4,0.14,0.34);}
leaves(g,rng,Math.min(x0,x0+s*w),z0,Math.max(x0,x0+s*w),z1,1300,1);
g.fillStyle='rgba(70,64,52,0.55)';g.fillRect(s>0?HW-0.25: -HW,z0,0.25,z1-z0);

g.fillStyle='rgba(92,74,56,0.92)';g.fillRect(s>0?HW+0.3: -HW-3.6,z0,3.3,z1-z0);
leaves(g,rng,s>0?HW+0.3: -HW-3.6,z0,s>0?HW+3.6: -HW-0.3,z1,500,1);
});
g.fillStyle='rgba(150,138,114,0.9)';g.fillRect(-HW-0.3,BACK,2*HW+0.6,9);
sideShade(g,-HW,2.2,z0,z1,1);
PARK_TREES.forEach(function(T){var c=crownOf(T);if(Math.sqrt(c[0]*c[0]+c[1]*c[1])-c[2]<R)dappleDisc(g,rng,c[0],c[1],c[2],T[3]==='far'?0.6:1);});
}


function paintLane(g,R,rng){
var i,x,z;
g.fillStyle='#A8A296';g.fillRect(-R,-R,2*R,2*R);
for(x= -R;x<R;x+=3.2)for(z= -R;z<R;z+=4.1){
var v=150+Math.floor(rng()*30);
g.fillStyle='rgba('+v+','+(v-4)+','+(v-14)+',0.55)';g.fillRect(x+0.04,z+0.04,3.12,4.02);
}
g.strokeStyle='rgba(92,88,80,0.35)';g.lineWidth=0.05;
for(x= -R;x<R;x+=3.2){g.beginPath();g.moveTo(x,-R);g.lineTo(x,R);g.stroke();}
for(z= -R;z<R;z+=4.1){g.beginPath();g.moveTo(-R,z);g.lineTo(R,z);g.stroke();}
var z0=END_Z-4,z1=BACK+1;
[-1,1].forEach(function(s){

var dx=s*(LANE_W/2+0.1);
g.fillStyle='rgba(52,50,46,0.85)';g.fillRect(Math.min(dx,dx+s*0.38),z0,0.38,z1-z0);
g.fillStyle='rgba(196,190,176,0.8)';g.fillRect(Math.min(dx+s*0.38,dx+s*0.5),z0,0.12,z1-z0);
for(var sz=z0;sz<z1;sz+=1.1+rng()*1.6){g.fillStyle='rgba(150,146,136,0.9)';g.fillRect(Math.min(dx,dx+s*0.38),sz,0.38,0.5);}

var tx=s*(LANE_W/2+0.6),tw=HOUSE_FRONT-LANE_W/2-0.6;
GALI_ROW.forEach(function(H,k){
if((H[0]>0)!==(s>0)||k%3===1)return;
for(var ty=H[1]-3;ty<H[1]+3;ty+=0.6)for(var tt=0;tt<tw-0.05;tt+=0.6){
g.fillStyle=((Math.round(ty/0.6)+Math.round(tt/0.6))&1)?'rgba(168,84,64,0.6)':'rgba(150,146,138,0.6)';
g.fillRect(s>0?tx+tt:tx-tt-0.56,ty,0.56,0.56);
}
});
g.fillStyle='rgba(96,92,84,0.45)';g.fillRect(s>0?HOUSE_FRONT-0.35: -HOUSE_FRONT,z0,0.35,z1-z0);
});
for(i=0;i<40;i++){var pz=END_Z+rng()*(BACK-END_Z),px=(rng()-0.5)*2*HW;patch(g,rng,px,pz,0.4+rng()*1.2,0.4+rng()*1.2,rng()<0.5?'rgba(120,116,108,0.45)':'rgba(186,180,166,0.4)');}
for(i=0;i<8;i++){var oz= -55+rng()*70,ox=(rng()<0.5? -1:1)*(4.9+rng()*0.8);g.fillStyle='rgba(54,52,50,'+(0.12+rng()*0.12)+')';g.beginPath();g.ellipse(ox,oz,0.4+rng()*0.5,0.3+rng()*0.4,rng()*PI,0,TAU);g.fill();}
sideShade(g,-HOUSE_FRONT,6.2,z0,z1,0.75);
LANE_TREES.forEach(function(T){dappleDisc(g,rng,T[0]-(T[0]>0?6: -6)+SUN_OFF[0]*4,T[1]+SUN_OFF[1]*4,6.5*T[2],0.7);});
}
function laneCanvas(kind,W,H,seed){
var cv=K.makeCanvas(W,H),g=cv.getContext('2d'),rng=RNG(seed),L=Z_NEAR-Z_FAR,hw=LANE_W/2,i;
g.setTransform(W/LANE_W,0,0,H/L,W/2,-Z_FAR*H/L);
var park=kind==='park';
g.fillStyle=park?'#8E8A82':'#A49E92';g.fillRect(-hw,Z_FAR,LANE_W,L);
for(i=0;i<220;i++){
var mx=(rng()-0.5)*LANE_W,mz=Z_FAR+rng()*L,mr=0.6+rng()*2.2,lt=rng()<0.55;
blob(g,mx,mz,mr,lt?'176,172,162':'112,108,102',0.12+rng()*0.12);
}
for(i=0;i<3000;i++){var v=96+Math.floor(rng()*70);g.fillStyle='rgba('+v+','+v+','+(v-6)+',0.35)';g.fillRect((rng()-0.5)*LANE_W,Z_FAR+rng()*L,0.04+rng()*0.05,0.04+rng()*0.06);}

for(i=0;i<(park?26:18);i++){
var pz=Z_FAR+rng()*L,px=(rng()-0.5)*(LANE_W-2.2);
if(Math.abs(pz)<12&&Math.abs(px)<2.6)continue;
var pw=0.3+rng()*(Math.abs(pz)<25?0.6:1.1),ph=0.3+rng()*(Math.abs(pz)<25?0.9:1.8);
patch(g,rng,px,pz,pw+0.06,ph+0.06,'rgba(70,68,64,0.28)');
patch(g,rng,px,pz,pw,ph,rng()<0.6?(park?'rgba(112,110,106,0.55)':'rgba(126,122,114,0.5)'):'rgba(176,170,156,0.45)');
}
if(!park){
g.strokeStyle='rgba(80,76,70,0.45)';g.lineWidth=0.05;
for(var jz=Z_FAR;jz<Z_NEAR;jz+=4.5){g.beginPath();g.moveTo(-hw,jz);g.lineTo(hw,jz);g.stroke();}
g.beginPath();g.moveTo(0,Z_FAR);g.lineTo(0,-12);g.moveTo(0,12);g.lineTo(0,Z_NEAR);g.stroke();
}
for(i=0;i<(park?46:30);i++){var cz=Z_FAR+rng()*L,cx=(rng()-0.5)*(LANE_W-1);crack(g,rng,cx,cz,0.8+rng()*2.6,Math.abs(cz)<12?0.025:0.04);}

[[0,P.STRIKER_CREASE_Z,2.6,1.6],[0,P.BOWLER_CREASE_Z,2.2,1.4],[0.6,-14,0.8,3]].forEach(function(b){
var wg=g.createRadialGradient(b[0],b[1],0,b[0],b[1],b[2]+b[3]);
wg.addColorStop(0,'rgba(176,170,158,0.35)');wg.addColorStop(1,'rgba(176,170,158,0)');
g.fillStyle=wg;g.beginPath();g.ellipse(b[0],b[1],b[2],b[3],0,0,TAU);g.fill();
});
if(park){

[-1,1].forEach(function(s){
var x0=s>0?hw-0.3: -hw;
g.fillStyle='#B9B3A6';g.fillRect(x0,Z_FAR,0.3,L);
g.fillStyle='rgba(70,66,60,0.75)';g.fillRect(s>0?hw-0.36: -hw+0.3,Z_FAR,0.06,L);
g.fillStyle='rgba(90,86,78,0.6)';
for(var kz=Z_FAR;kz<Z_NEAR;kz+=0.9+rng()*0.3)g.fillRect(x0,kz,0.3,0.035);
leaves(g,rng,s>0?hw-1.4: -hw+0.3,Z_FAR,s>0?hw-0.36: -hw+1.4,Z_NEAR,700,0.9);
});
leaves(g,rng,-hw,Z_FAR,hw,Z_NEAR,260,0.7);
PARK_TREES.forEach(function(T){var c=crownOf(T);if(Math.abs(c[0])-c[2]<hw&&c[1]-c[2]<Z_NEAR&&c[1]+c[2]>Z_FAR)dappleDisc(g,rng,c[0],c[1],c[2],T[3]==='far'?0.6:1);});
sideShade(g,-hw,0.9,Z_FAR,Z_NEAR,0.8);
}else{
g.fillStyle='rgba(70,66,60,0.6)';g.fillRect(-hw,Z_FAR,0.08,L);g.fillRect(hw-0.08,Z_FAR,0.08,L);

[P.STRIKER_CREASE_Z,P.BOWLER_CREASE_Z].forEach(function(cz){
for(var pass=0;pass<2;pass++){
g.strokeStyle='rgba(240,238,228,'+(pass?0.35:0.7)+')';g.lineWidth=0.05+rng()*0.03;g.beginPath();
for(var cx= -1.45;cx<=1.46;cx+=0.29){var yy=cz+(rng()-0.5)*0.05+pass*0.04;if(cx< -1.4)g.moveTo(cx,yy);else g.lineTo(cx,yy);}
g.stroke();
}
});
leaves(g,rng,-hw,Z_FAR,hw,Z_NEAR,120,0.6);
sideShade(g,-HOUSE_FRONT,6.2,Z_FAR,Z_NEAR,0.75);
}

for(var gp=0;gp<2;gp++){
g.strokeStyle='rgba(240,238,228,'+(gp?0.35:0.75)+')';g.lineWidth=0.07+rng()*0.03;g.beginPath();
for(var gx2= -hw;gx2<=hw+0.01;gx2+=0.45){var gy=GATE_Z+(rng()-0.5)*0.06+gp*0.05;if(gx2< -hw+0.1)g.moveTo(gx2,gy);else g.lineTo(gx2,gy);}
g.stroke();
}
g.setTransform(1,0,0,1,0,0);
return cv;
}

function roadMesh(ctx,kind){
var lo=ctx.detail.tier==='low'||ctx.detail.tier==='potato';
var tex=ctx.tex(K.canvasTexture(laneCanvas(kind,lo?128:256,lo?1024:2048,kind==='park'?0x51A7E:0x6A11),{aniso:ctx.aniso}));
var geo=ctx.geom(new THREE.PlaneGeometry(LANE_W,Z_NEAR-Z_FAR));
geo.rotateX(-PI/2);
var mat=ctx.mat(new THREE.MeshLambertMaterial({map:tex,polygonOffset:true,polygonOffsetFactor: -1,polygonOffsetUnits: -2}));
var m=new THREE.Mesh(geo,mat);
m.position.set(0,0.004,(Z_NEAR+Z_FAR)/2);m.renderOrder= -10;m.name='gully-road';m.receiveShadow= !!(ctx.q&&ctx.q.shadows);
ctx.group.add(m);
}




function rainTreeGeo(det,lean){
var B=new K.Batch({aux:true,jitter:0.1}),L=lean?3.6:0;
B.aux=0;
B.cyl(0,0,0,0.82,0.56,4.4,7,'#54412F',false,false);
var limbs=[[3.9,8.6,L*0.5+0.8],[-3.7,8.9,L*0.4-1.4],[0.7,9.4,L+3.4],[-0.5,8.8,-2.4],[2.2,9.6,L+5.2],[-2.6,9.2,L+4.4]];
limbs.forEach(function(e,i){B.beam([0,3.9,0],e,i<2?0.46:0.36,i%2?'#5C4836':'#4E3C2C');});
B.aux=1;
var ico=new THREE.IcosahedronGeometry(1,det),blobs=[[0,10.9,L,7.6,2.3]];
for(var i=0;i<6;i++){var a=(i*60+15)*DEG;blobs.push([Math.sin(a)*6.2,10.1+(i%2)*0.5,L+Math.cos(a)*6.2,4.3,2.2]);}
if(lean)[-42,0,42].forEach(function(d){var a=d*DEG;blobs.push([Math.sin(a)*8.8,8.7,L+Math.cos(a)*8.8,3.3,1.8]);});
blobs.push([2.1,12.1,L-1.2,3.6,1.7],[-2.4,11.9,L+1.4,3.4,1.6]);
blobs.forEach(function(b){
var m=new THREE.Matrix4().compose(new THREE.Vector3(b[0],b[1],b[2]),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,b[0]*0.4,0)),new THREE.Vector3(b[3],b[4],b[3]));
B.geo(ico,function(nx,ny){return ny>0.45?'#FFFFFF':ny>0?'#E2E2E2':ny> -0.45?'#B2B2B2':'#7E7E7E';},m);
});
ico.dispose();
return B.build();
}

function lowTreeGeo(det){
var B=new K.Batch({aux:true,jitter:0.1}),L=2.2;
B.aux=0;
B.cyl(0,0,0,0.44,0.32,3.2,7,'#4E3C2C',false,false);
B.beam([0,2.6,0],[1.6,4.8,L*0.6],0.24,'#55422F');B.beam([0,2.8,0],[-1.4,5.0,L*0.4],0.22,'#4A3828');B.beam([0,2.9,0],[0.2,5.2,L+1.6],0.22,'#55422F');
B.aux=1;
var ico=new THREE.IcosahedronGeometry(1,det===0?0:1),blobs=[[0,6.0,L,4.6,2.9]];
for(var i=0;i<5;i++){var a=(i*72+20)*DEG;blobs.push([Math.sin(a)*3.5,5.3,L+Math.cos(a)*3.5,2.7,2.0]);}
blobs.push([1.6,5.1,L+3.6,2.3,1.6],[-1.7,5.2,L+3.3,2.2,1.6],[0.5,7.6,L-0.4,2.6,1.8]);
blobs.forEach(function(b){
B.geo(ico,function(nx,ny){return ny>0.45?'#FFFFFF':ny>0?'#DCDCDC':ny> -0.45?'#A8A8A8':'#747474';},
new THREE.Matrix4().compose(new THREE.Vector3(b[0],b[1],b[2]),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,b[0]*0.5,0)),new THREE.Vector3(b[3],b[4],b[3])));
});
ico.dispose();
return B.build();
}

function farTreeGeo(){
var B=new K.Batch({aux:true,jitter:0.1});
B.aux=0;
B.cyl(0,0,0,0.6,0.42,5,6,'#54412F',false,false);
B.aux=1;
var ico=new THREE.IcosahedronGeometry(1,0);
[[0,9.6,0,6.4,2.6],[4.2,8.8,1.2,3.8,2.2],[-4.0,9.0,-1.0,3.9,2.2],[0.8,9.2,4.0,3.6,2.1],[-0.6,9.3,-4.0,3.6,2.1]].forEach(function(b){
B.geo(ico,function(nx,ny){return ny>0.3?'#FFFFFF':ny> -0.2?'#D0D0D0':'#8C8C8C';},new THREE.Matrix4().compose(new THREE.Vector3(b[0],b[1],b[2]),new THREE.Quaternion(),new THREE.Vector3(b[3],b[4],b[3])));
});
ico.dispose();
return B.build();
}

function shrubGeo(){
var B=new K.Batch({aux:true,jitter:0.16});
B.aux=1;
var ico=new THREE.IcosahedronGeometry(1,0);
[[0,0.85,0,1.05],[0.95,0.65,0.25,0.75],[-0.85,0.6,-0.2,0.7]].forEach(function(b){
B.geo(ico,function(nx,ny){return ny>0.2?'#FFFFFF':ny> -0.3?'#C8C8C8':'#8E8E8E';},new THREE.Matrix4().compose(new THREE.Vector3(b[0],b[1],b[2]),new THREE.Quaternion(),new THREE.Vector3(b[3],b[3]*0.85,b[3])));
});
ico.dispose();
return B.build();
}




function galiHouseGeo(lo){
function one(kind){
var B=new K.Batch({aux:true,jitter:0.14}),W=3.3,D=3.6,fl=kind==='tall'?3:2,H=fl*3.05,zf=D,i,j;
B.aux=1;
B.box(-W,0,-D,W,H,D,'#F0F0F0','bs');
var pc=lo?2:6,pw=2*W/pc;
for(i=0;i<pc;i++)for(j=0;j<fl*3;j++){
var x0= -W+i*pw,y0=j*1.0167;
B.quad([x0,y0,zf],[x0+pw,y0,zf],[x0+pw,y0+1.0167,zf],[x0,y0+1.0167,zf],j===0?'#B4B0A8':j===1?'#D8D6D0':'#FFFFFF');
}
B.box(-W-0.05,H,-D-0.05,W+0.05,H+0.75,-D+0.18,'#E4E4E4','b');
B.box(-W-0.05,H,D-0.18,W+0.05,H+0.75,D+0.05,'#E4E4E4','b');
B.box(-W-0.05,H,-D,-W+0.18,H+0.75,D,'#E4E4E4','b');B.box(W-0.18,H,-D,W+0.05,H+0.75,D,'#E4E4E4','b');
for(j=1;j<fl;j++)B.box(-W-0.04,j*3.05-0.12,D,W+0.04,j*3.05+0.06,D+0.12,'#D2D2D2','b');
B.aux=0;
B.box(-W+0.18,H+0.01,-D+0.18,W-0.18,H+0.04,D-0.18,'#8E8A82','b');
B.cyl(1.6,H,-1.6,0.62,0.62,1.15,9,'#25272B',true,false);
var z=D+0.02;
function bars(x0,y0,w,h){
B.box(x0-0.12,y0-0.12,D,x0+w+0.12,y0+h+0.12,z+0.02,'#C8BEAA','b');
B.box(x0,y0,z+0.02,x0+w,y0+h,z+0.03,'#2C363C','b');
for(var b=lo?2:1;b<(lo?3:4);b++)B.box(x0+b*w/4-0.025,y0,z+0.03,x0+b*w/4+0.025,y0+h,z+0.07,'#3A3E44','b');
B.box(x0-0.2,y0+h+0.12,D,x0+w+0.2,y0+h+0.2,z+0.32,'#C9C3B6','');
}
if(kind==='shop'||kind==='tall'){
var sw=kind==='shop'?3.6:2.6,sx= -W+0.4,op=kind==='tall'?1.4:0;
B.box(sx,op,D,sx+sw,2.6,z+0.04,'#8D9298','b');
for(i=1;i<9;i++){var ry=op+i*(2.6-op)/9;if(ry<2.55)B.box(sx,ry-0.02,z+0.04,sx+sw,ry+0.02,z+0.07,'#6C7178','b');}
if(op)B.box(sx,0,D-0.4,sx+sw,op,D-0.39,'#3A3630','b');
var SG=['#2F6FB8','#C62828','#1E8A4E','#E2A21C'];
B.box(sx-0.1,2.7,D,sx+sw+0.1,3.3,z+0.1,SG[(kind==='shop'?0:2)+(sw>3?1:0)],'b');
B.box(sx+0.3,2.9,z+0.1,sx+sw-0.3,3.1,z+0.12,'#F4F1E6','b');
B.box(1.5,0,D,2.5,2.2,z+0.04,'#3E5E8C','b');
}else{
B.box(-0.55,0,D,0.55,2.25,z+0.04,'#7A4A2E','b');
B.box(-0.8,0,D,0.8,0.18,D+0.5,'#A9A398','b');
bars(-2.7,0.9,1.3,1.2);bars(1.4,0.9,1.3,1.2);
}
for(j=1;j<fl;j++){
bars(-2.6,j*3.05+0.85,1.2,1.3);bars(1.4,j*3.05+0.85,1.2,1.3);
if(j===1){
B.box(-1.1,j*3.05-0.05,D,1.1,j*3.05+0.1,D+0.85,'#C9C3B6','');
B.box(-1.1,j*3.05+0.1,D+0.77,1.1,j*3.05+1.0,D+0.85,kind==='home'?'#2E5E8A':'#5A5E62','b');
B.box(-0.6,j*3.05+0.1,D,0.6,j*3.05+2.3,z+0.04,'#6E4A32','b');
B.cyl(0.75,j*3.05+0.1,D+0.45,0.16,0.2,0.32,7,'#B5552F',false,false);
B.cyl(0.75,j*3.05+0.42,D+0.45,0.3,0.05,0.5,6,'#3F7A36',false,false);
}
}
if(kind==='tall'){B.box(1.5,4.2,z,2.3,4.75,z+0.45,'#A9ABA6','b');B.cyl(-2.4,H+0.75,D-0.6,0.36,0.36,0.05,8,'#D8D8D4',true,true);}


[-1,1].forEach(function(sd){
var xw=sd*(W+0.02);
for(var f=0;f<(lo?0:fl);f++){
var y0=f*3.05+1.0,zc=(f%2? -1.2:0.9);
B.quadH([xw,y0-0.12,zc-0.62],[xw,y0-0.12,zc+0.62],[xw,y0+1.32,zc+0.62],[xw,y0+1.32,zc-0.62],'#C8BEAA',[sd,0,0]);
B.quadH([xw+sd*0.01,y0,zc-0.5],[xw+sd*0.01,y0,zc+0.5],[xw+sd*0.01,y0+1.2,zc+0.5],[xw+sd*0.01,y0+1.2,zc-0.5],'#2C363C',[sd,0,0]);
B.quadH([xw,y0-1.0,zc-0.4],[xw,y0-1.0,zc+0.4],[xw,y0-0.12,zc+0.5],[xw,y0-0.12,zc-0.5],'#9C978E',[sd,0,0]);
}
B.quadH([xw,H-0.5,-D],[xw,H-0.5,D],[xw,H-0.2,D],[xw,H-0.2,-D],kind==='shop'?'#C62828':kind==='home'?'#2F6FB8':'#1E8A4E',[sd,0,0]);
});
return B.build();
}
return[one('shop'),one('home'),one('tall')];
}

function potGeo(){
var B=new K.Batch({aux:true,jitter:0.12});
B.aux=0;
B.cyl(0,0,0,0.17,0.24,0.36,7,'#B0532E',false,false);
B.aux=1;
var ico=new THREE.IcosahedronGeometry(1,0);
B.geo(ico,function(nx,ny){return ny>0?'#FFFFFF':'#A8A8A8';},new THREE.Matrix4().compose(new THREE.Vector3(0,0.62,0),new THREE.Quaternion(),new THREE.Vector3(0.38,0.36,0.38)));
ico.dispose();
return B.build();
}


function groundRing(S,r0,r1,c0,c1,seg){
for(var i=0;i<seg;i++){
var t0=TAU*i/seg,t1=TAU*(i+1)/seg,p0=polar(r0,t0),p1=polar(r0,t1),q0=polar(r1,t0),q1=polar(r1,t1);
S.quadH([p0.x,-0.02,p0.z],[p1.x,-0.02,p1.z],[q1.x,-0.02,q1.z],[q0.x,-0.02,q0.z],[c0,c0,c1,c1],[0,1,0]);
}
}


var STONE=['#A39C8E','#948C7E','#B2AA98','#8A8274','#A89C84','#9C9688','#B8AE9A'];
function stoneRun(S,x0,x1,z0,z1,h,k0){
var alongZ=Math.abs(z1-z0)>Math.abs(x1-x0),L=alongZ?Math.abs(z1-z0):Math.abs(x1-x0),k=k0||0;
for(var row=0;row<2;row++){
var n=Math.max(1,Math.round(L/(row?1.1:1.35))),y0=row?0.55:0,y1=row?h:0.55;
for(var i=0;i<n;i++){
var a=i/n,b=(i+1)/n,col= !row&&(i+k)%5===2?'#7C806A':STONE[((i+k)*7+row*3+((i+k)>>2))%STONE.length];
if(alongZ)S.box(Math.min(x0,x1),y0,Math.min(z0+(z1-z0)*a,z0+(z1-z0)*b),Math.max(x0,x1),y1,Math.max(z0+(z1-z0)*a,z0+(z1-z0)*b),col,'b');
else S.box(x0+(x1-x0)*a,y0,Math.min(z0,z1),x0+(x1-x0)*b,y1,Math.max(z0,z1),col,'b');
}
}
if(alongZ)S.box(Math.min(x0,x1)-0.05,h,Math.min(z0,z1),Math.max(x0,x1)+0.05,h+0.1,Math.max(z0,z1),'#7E786E','b');
else S.box(Math.min(x0,x1),h,Math.min(z0,z1)-0.05,Math.max(x0,x1),h+0.1,Math.max(z0,z1)+0.05,'#7E786E','b');
}
function parkWalls(S,h){
[-1,1].forEach(function(s){
var xi=s*HW,xo=s*(HW+0.34);
stoneRun(S,xi,xo,BACK+0.34,ALLEY_Z+ALLEY_W/2,h,0);
stoneRun(S,xi,xo,ALLEY_Z-ALLEY_W/2,GATE_Z+0.5,h,3);
stoneRun(S,xi,xo,GATE_Z-0.5,END_Z,h,5);
});
stoneRun(S,-HW-0.34,HW+0.34,BACK,BACK+0.34,h,2);
}


function parkGate(S,h){
[-1,1].forEach(function(s){
var x=s*(HW+0.6);
S.box(x-0.45,0,GATE_Z-0.45,x+0.45,h+0.9,GATE_Z+0.45,'#A65A3E','b');
S.box(x-0.55,h+0.9,GATE_Z-0.55,x+0.55,h+1.05,GATE_Z+0.55,'#8E877C','b');
S.box(x-0.14,h+1.05,GATE_Z-0.14,x+0.14,h+1.45,GATE_Z+0.14,'#2E3236','b');

var gx=s*(HW-0.12),z0=GATE_Z-0.6,L=3.2;
S.box(gx-0.03,0.12,z0-L,gx+0.03,0.18,z0,'#23272B','b');
S.box(gx-0.03,h+0.55,z0-L,gx+0.03,h+0.62,z0,'#23272B','b');
for(var z=z0-0.15;z>z0-L;z-=0.24)S.box(gx-0.018,0.12,z-0.018,gx+0.018,h+0.8,z+0.018,'#2A2E33','b');
});
}

function wallLamp(S,s,z){
S.frame(s*(HW+0.6),0,z,s>0? -PI/2:PI/2);
S.box(-0.08,0,-0.08,0.08,4.6,0.08,'#3A4046','b');
S.box(-0.06,4.5,-0.06,0.06,4.6,0.7,'#3A4046','');
S.box(-0.18,4.36,0.45,0.18,4.5,0.85,'#E8E6DE','');
S.identity();
}

function galiGate(S){
[-1,1].forEach(function(s){
var x=s*(HOUSE_FRONT+0.35);
S.box(x-0.35,0,GATE_Z-0.35,x+0.35,4.6,GATE_Z+0.35,'#E9DCC0','b');
S.box(x-0.42,4.6,GATE_Z-0.42,x+0.42,4.75,GATE_Z+0.42,'#C9BBA0','b');
});
S.box(-HOUSE_FRONT-0.4,4.4,GATE_Z-0.22,HOUSE_FRONT+0.4,4.95,GATE_Z+0.22,'#2F6FB8','b');
S.box(-HOUSE_FRONT-0.4,4.95,GATE_Z-0.26,HOUSE_FRONT+0.4,5.05,GATE_Z+0.26,'#E9DCC0','b');
S.box(-2.2,4.5,GATE_Z+0.22,2.2,4.85,GATE_Z+0.24,'#F4F1E6','b');
}


function plasterRun(S,x0,x1,z0,z1,h,col){
S.box(Math.min(x0,x1),0,Math.min(z0,z1),Math.max(x0,x1),h,Math.max(z0,z1),col,'b');
S.box(Math.min(x0,x1)-0.04,0,Math.min(z0,z1)-0.04,Math.max(x0,x1)+0.04,0.45,Math.max(z0,z1)+0.04,'#9C978E','bt');
S.box(Math.min(x0,x1)-0.05,h,Math.min(z0,z1)-0.05,Math.max(x0,x1)+0.05,h+0.1,Math.max(z0,z1)+0.05,'#B8B2A6','b');
}

function lanePole(S,x,z,h,box){
S.box(x-0.12,0,z-0.12,x+0.12,h,z+0.12,'#A7A39A','b');
S.box(x-0.9,h-0.5,z-0.06,x+0.9,h-0.38,z+0.06,'#5A5E62','b');
if(box)S.box(x-0.4,h-3.2,z+0.14,x+0.4,h-2.2,z+0.7,'#6E7A70','b');
}

function neighbours(ctx,groups,y,x){
var seats=[],rng=ctx.rng;
groups.forEach(function(gp){
for(var i=0;i<gp[3];i++){
var z=gp[1]+(gp[2]-gp[1])*(i+0.3*rng())/gp[3];
seats.push({x:gp[0]*x,y:y,z:z,yaw:gp[0]>0? -PI/2:PI/2});
}
});
ctx.seatGroups.push({seats:seats,share:1});
}

function scooter(S,x,z,yaw,col){
S.frame(x,0,z,yaw);
[-0.6,0.62].forEach(function(wx){
S.push(new THREE.Matrix4().makeTranslation(wx,0.24,0).multiply(new THREE.Matrix4().makeRotationX(PI/2)));
S.cyl(0,-0.06,0,0.24,0.24,0.12,8,'#1E2022',true,true);
S.pop();
});
S.box(-0.85,0.3,-0.2,0.2,0.62,0.2,col,'b');
S.box(-0.75,0.62,-0.19,-0.05,0.74,0.19,'#2A2C30','b');
S.box(0.25,0.25,-0.18,0.55,0.95,0.18,col,'b');
S.beam([0.5,0.9,0],[0.62,1.15,0],0.07,'#3A3E44');
S.box(0.52,1.12,-0.32,0.7,1.2,0.32,'#2A2C30','');
S.box(0.66,1.0,-0.08,0.74,1.12,0.08,'#F4F0DE','');
S.identity();
}

function drum(S,x,z){S.cyl(x,0,z,0.32,0.32,0.9,10,'#2F5FA8',true,false);S.cyl(x,0.9,z,0.34,0.34,0.06,10,'#244C88',true,false);}

function pavilion(S,r,a,hw,hd,wall){
var p=polar(r,a),y=3.6;
hw=hw||11;hd=hd||4.5;
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));
S.box(-hw-0.6,0,-hd-0.6,hw+0.6,0.45,hd+3.2,'#B4AA98','b');
S.box(-hw,0.45,-hd,hw,y,hd,wall||'#E9DCC0','b');
S.box(-hw-0.01,0.45,hd,hw+0.01,1.2,hd+0.03,'#A8846A','b');
for(var wx= -hw+2.2;wx<=hw-2;wx+=3.4)S.window(wx,2.3,hd+0.04,1.4,1.6,0,'#F2EEE4','#2E3A3A');
S.box(-1.0,0.45,hd+0.02,1.0,3.0,hd+0.08,'#5E4030','b');
for(var x= -hw;x<=hw+0.01;x+=(2*hw)/Math.max(2,Math.round(2*hw/2.75)))S.box(x-0.17,0.45,hd+2.6,x+0.17,y,hd+2.94,'#EFE8DA','bt');

var o=0.7,z0= -hd-o,z1=hd+3.0+o,x0= -hw-o,x1=hw+o,zm=(z0+z1)/2,rise=2.6,rx=Math.max(0.5,hw-2.6);
var T1='#B5552F',T2='#9E4527',E='#7E3A22';
S.quadH([x0,y,z1],[x1,y,z1],[rx,y+rise,zm],[-rx,y+rise,zm],T1,[0,1,1]);
S.quadH([x1,y,z0],[x0,y,z0],[-rx,y+rise,zm],[rx,y+rise,zm],T2,[0,1,-1]);
S.triH([x1,y,z1],[x1,y,z0],[rx,y+rise,zm],T2,[1,1,0]);
S.triH([x0,y,z0],[x0,y,z1],[-rx,y+rise,zm],T2,[-1,1,0]);
for(var c=1;c<5;c++){
var t=c/5,yy=y+rise*t+0.02,zz=z1+(zm-z1)*t,xx=x1+(rx-x1)*t;
S.box(-xx,yy-0.05,zz-0.06,xx,yy+0.02,zz+0.06,E,'b');
}
S.box(x0,y-0.22,z1-0.1,x1,y,z1+0.1,E,'b');
S.identity();
}

function washingLine(S,a,b,h){
var cols=['#E8473C','#F6C445','#3D8BD9','#F4F2EA','#E2789E','#3FAE7A','#F08A2C','#7E5BC2'];
[a,b].forEach(function(q){S.box(q[0]-0.06,0,q[1]-0.06,q[0]+0.06,h+0.1,q[1]+0.06,'#5A5E62','b');});
S.identity();
S.beam([a[0],h,a[1]],[b[0],h,b[1]],0.025,'#3A3E42');
var dx=b[0]-a[0],dz=b[1]-a[1],L=Math.sqrt(dx*dx+dz*dz),n=Math.max(4,Math.floor(L/0.9)),yaw=Math.atan2(dx,dz)-PI/2;
for(var i=0;i<n;i++){
var t=(i+0.6)/(n+0.2),x=a[0]+dx*t,z=a[1]+dz*t,sag=0.25*4*t*(1-t),long=i%4===2;
S.frame(x,h-sag,z,yaw);
var w=long?0.5:0.62,hh=long?1.5:0.7;
S.box(-w/2,-hh,-0.015,w/2,0,0.015,cols[i%cols.length],'');
if(long)S.box(-w/2,-hh,0.016,w/2,-hh+0.12,0.02,'#F6C445','');
}
S.identity();
}

function wire(S,a,b,sag){
var pts=[0,0.33,0.67,1].map(function(t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t];});
for(var i=0;i<3;i++)S.beam(pts[i],pts[i+1],0.035,'#1E2022');
}

function creaseKit(S){
var Y='#F4C21C';
[P.STRIKER_CREASE_Z,P.BOWLER_CREASE_Z].forEach(function(z){
[-1.62,1.62].forEach(function(x){S.cyl(x,0,z,0.15,0.03,0.12,10,Y,false,true);S.cyl(x,0,z,0.16,0.16,0.012,10,Y,true,false);});
});
S.box(-0.24,0,P.STRIKER_STUMPS_Z-0.11,0.24,0.05,P.STRIKER_STUMPS_Z+0.11,'#C61F2B','b');
S.cyl(0,0,P.BOWLER_STUMPS_Z,0.17,0.15,0.08,12,'#C61F2B',true,false);
}

function kerbs(S){
[-1,1].forEach(function(s){
var x0=s*(LANE_W/2-0.3),x1=s*LANE_W/2;
S.box(Math.min(x0,x1),0,Z_FAR,Math.max(x0,x1),0.09,Z_NEAR,'#C2BCAE','bns','#C6C0B2');
});
}

function hideField(ctx){
ctx.group.children.forEach(function(o){if(o&&(o.name==='pitch'||o.name==='creases'||o.name==='ring-dots'))o.visible=false;});
}




function laneTrees(ctx,id,lo,s){
var S=ctx.S,T=ctx.propKind('lanetree','gully-lane-trees',function(){return rainTreeGeo(lo?0:1,false);},'keep');
var pots=ctx.propKind('gpot','gully-pots',potGeo);
LANE[id].trees.forEach(function(t,k){
if(t[4]==='tree')T.push({x:t[0],y:0,z:t[1],yaw:k*1.7,s:s,color:['#4B7A36','#5A8A3C','#46742F'][k%3]});
else if(t[4]==='guard'){
S.cyl(t[0],0,t[1],t[2],t[2],t[3],12,'#A65A3E',false,false);
S.cyl(t[0],t[3]-0.04,t[1],t[2]-0.08,t[2]-0.08,0.04,12,'#5E4A36',true,false);
}else if(t[4]==='bin')drum(S,t[0],t[1]);
else if(t[4]==='bush')ctx.propKind('gshrub','gully-shrubs',shrubGeo).push({x:t[0],y:0,z:t[1],yaw:PI/2,s:t[3]/1.4,color:['#4E8A3E','#C8407A','#3E7A3A','#E06A9A','#5E9A44'][k%5]});
else if(t[4]==='planter')[[0,0,1.0],[0.38,0.3,0.8],[-0.3,0.36,0.75]].forEach(function(q,j){pots.push({x:t[0]+q[0],y:0,z:t[1]+q[1],yaw:j,s:q[2],color:['#3F7A36','#C8407A','#4E8A3E'][j]});});
});
}

function common(ctx,kind){
var S=ctx.S;
hideField(ctx);
groundRing(S,77.5,320,kind==='park'?'#6E604E':'#8E887C',kind==='park'?'#857C68':'#9A9486',48);
roadMesh(ctx,kind);
creaseKit(S);
}
function buildPark(ctx){
var S=ctx.S,rng=ctx.rng,i,lo=ctx.detail.tier==='low'||ctx.detail.tier==='potato';
common(ctx,'park');
kerbs(S);
parkWalls(S,1.05);
parkGate(S,1.05);

var shrubs=ctx.propKind('gshrub','gully-shrubs',shrubGeo),SC=['#3E7A3A','#4E8A3E','#2F6A34','#5E9A44','#C8407A','#3E7A3A','#4E8A3E','#E06A9A'];
[-1,1].forEach(function(s){
for(var z=BACK-0.6,k=0;z>END_Z+0.6;z-=(lo?2.3:1.75)+rng()*0.3,k++){
if(Math.abs(z-ALLEY_Z)<ALLEY_W/2+0.9||Math.abs(z-GATE_Z)<1.3)continue;
shrubs.push({x:s*(7.25+rng()*0.3),y:0,z:z,yaw:PI/2+(rng()-0.5)*0.3,s:1.05+rng()*0.2,color:SC[(k+(s>0?3:0))%SC.length]});
}
});
for(i=0;i<7;i++)shrubs.push({x: -5.4+i*1.8,y:0,z:BACK+2.0,yaw:rng()*TAU,s:1.0+rng()*0.2,color:SC[(i*3)%SC.length]});

var big=ctx.propKind('raintree','gully-rain-trees',function(){return rainTreeGeo(lo?0:1,true);},'keep');
var mid=ctx.propKind('raintreeM','gully-rain-trees-mid',function(){return rainTreeGeo(0,true);});
var far=ctx.propKind('raintreeF','gully-rain-trees-far',farTreeGeo);
var low=ctx.propKind('lowtree','gully-low-trees',function(){return lowTreeGeo(lo?0:1);},'keep');
var TC0=['#4B7A36','#5A8A3C','#3F6E30','#66903F','#527F38'];
PARK_TREES.forEach(function(T,k){
var yaw=inLane(T)?(T[0]>0? -PI/2:PI/2)+(rng()-0.5)*0.16:rng()*TAU;
(T[3]==='big'?big:T[3]==='mid'?mid:T[3]==='low'?low:far).push({x:T[0],y:0,z:T[1],yaw:yaw,s:T[2],color:T[3]==='low'?['#3E6A2E','#46742F','#365F2A'][k%3]:TC0[k%TC0.length]});
});
laneTrees(ctx,'gully-park',lo,0.68);
S.frame(-HW+0.7,0,15.5,PI/2);K.bits.bench(S,2.0,'#3E6E52');S.identity();
pavilion(S,34,PI);
pavilion(S,80.5,0,7.5,3.6,'#E4D4B4');

S.frame(-HW+0.75,0,-66.6,PI/2);K.bits.bench(S,2.0,'#3E6E52');S.identity();
S.frame(3.2,0,BACK+3.2,PI);K.bits.bench(S,2.2,'#3E6E52');S.identity();
scooter(S,HW-0.75,-65.6,PI/2,'#2F6FB8');
drum(S,-HW+0.55,-68.9);
[[-1,12],[1,-6],[-1,-24],[1,-36],[-1,-48]].forEach(function(q){wallLamp(S,q[0],q[1]);});

K.skyline(ctx,140,230,26,8,22,['#D8CDB8','#E4D9C4','#C9BFAE','#E8DCC8','#CFC2AA'],0,function(a){return K.angDist(a,0)<12*DEG;});
neighbours(ctx,[[-1,-50,-41,4],[1,-31,-24,3],[-1,13,19,3],[1,8,13,2]],1.15,HW+0.17);
}
function buildLane(ctx){
var S=ctx.S,rng=ctx.rng,i,lo=ctx.detail.tier==='low'||ctx.detail.tier==='potato';
common(ctx,'lane');
var WALLS=['#F2C14E','#E58A6E','#7FC6C2','#B9A6E3','#F4F1E6','#9CCB7A','#F29E9E','#8FB8E8'];


var H=ctx.propKind('galiHouse','gully-houses',function(){return galiHouseGeo(lo);},'keep');
GALI_ROW.forEach(function(h){H.push({x:h[0],y:0,z:h[1],yaw:h[2],s:h[3],color:WALLS[h[4]]});});
[-1,1].forEach(function(s){for(i=0;i<6;i++){var bx=s*(19.5+rng()*1.5),bz=16-i*14.5+rng()*2;if(!lo)H.push({x:bx,y:0,z:bz,yaw:s>0? -PI/2:PI/2,s:1.15,color:WALLS[(i*5+(s>0?2:6))%8]});}});
H.push({x:0,y:0,z:BACK+0.9+HOUSE_D,yaw:PI,s:1.05,color:'#E58A6E'});
H.push({x:0.6,y:0,z: -78.5,yaw:0,s:1.1,color:'#D9826A'});

[-1,1].forEach(function(s){
plasterRun(S,s*3.45,s*(HOUSE_FRONT+0.3),BACK+0.6,BACK+0.85,2.3,'#F4F1E6');
plasterRun(S,s*(HOUSE_FRONT+7.6),s*(HOUSE_FRONT+7.85),ALLEY_Z-1.3,ALLEY_Z+1.3,2.3,s>0?'#9CCB7A':'#F2C14E');
});
galiGate(S);
laneTrees(ctx,'gully-lane',lo,0.66);
S.frame(HW-0.75,0,-15,-PI/2);K.bits.bench(S,1.8,'#2E5E8A');S.identity();
var trees=ctx.propKind('raintreeM','gully-rain-trees',function(){return rainTreeGeo(0,true);});
LANE_TREES.forEach(function(T,k){trees.push({x:T[0],y:0,z:T[1],yaw:T[0]>0? -PI/2:PI/2,s:T[2],color:['#3F6E34','#4A7A3A','#567F3E'][k%3]});});

var pots=ctx.propKind('gpot','gully-pots',potGeo);
for(i=0;i<30;i++){
var ps=i%2?1: -1,pz=END_Z+2+rng()*(BACK-END_Z-3);
if(Math.abs(pz-ALLEY_Z)<ALLEY_W/2+0.6||Math.abs(pz-GATE_Z)<1)continue;
pots.push({x:ps*(HOUSE_FRONT-0.32),y:0,z:pz,yaw:rng()*TAU,s:0.6+rng()*0.25,color:['#3F7A36','#4E8A3E','#C8407A','#5E9A44'][i%4]});
}

var PO=[[1,13],[-1,-6],[1,-20],[-1,-32],[1,-44],[-1,-56]];
PO.forEach(function(q,k){lanePole(S,q[0]*HW,q[1],7.8,k===2);});
for(i=0;i+1<PO.length;i++){
var a=PO[i],b=PO[i+1];
wire(S,[a[0]*HW,7.45,a[1]],[b[0]*HW,7.45,b[1]],0.9);
wire(S,[a[0]*(HW-0.8),7.32,a[1]],[b[0]*(HW-0.8),7.32,b[1]],1.1);
if(i+2<PO.length)wire(S,[a[0]*(HW+0.8),7.32,a[1]],[a[0]*(HW+0.8),7.32,PO[i+2][1]],0.7);
}
PO.forEach(function(q){wire(S,[q[0]*(HW+0.8),7.4,q[1]],[q[0]*(HOUSE_FRONT+2),6.9,q[1]+3],0.4);});

washingLine(S,[-HW+0.25,8.6],[-HW+0.25,14.2],3.4);
scooter(S,HW-0.75,-65.2,PI/2,'#2F6FB8');
scooter(S,-HW+0.75,-67.6,-PI/2,'#E2B33C');
scooter(S,HOUSE_FRONT+1.1,ALLEY_Z-0.4,0.15,'#C93A32');
drum(S,-HOUSE_FRONT-1.2,ALLEY_Z+0.6);
K.skyline(ctx,120,220,34,10,30,['#E6D3B0','#F0E2C8','#D9C2A4','#EADCC6','#CDB79A'],0,function(a){return K.angDist(a,0)<10*DEG;});
neighbours(ctx,[[-1,-48,-39,4],[1,-28,-21,3],[-1,12,18,3],[1,-14,-8,3]],0.2,HOUSE_FRONT-0.3);
}


var PAINT_KEY=[paintPark,paintLane,dappleDisc,blob,leaves,crack,patch,sideShade,crownOf,inLane].map(String).join('')+JSON.stringify([PARK_TREES,LANE_TREES,GALI_ROW,SUN,LANE_W,HW,BACK,END_Z]);
function style(name,signs,paint){
return{
sky:{top:'#4580C4',mid:'#9CC2E0',horizon:'#F0E2C8',bottom:'#EADCC2',midH:0.3,sunColor:'#FFE6BC',glowColor:'#FFD9A0',glow:0.6,disc:0.0009},
fog:['#E2D8C4',170,650],hemi:['#EEF0EA','#7C6A54',0.62],sun:['#FFE4B8',1.02],amb:['#FFF0DC',0.07],sunPos:SUN.slice(),
clouds:{count:6,top:'#FFFFFF',bottom:'#D2CCC4',warm:'#FFE8C8'},
bakeSectors:4,crowdMax:40,fill:0.9,mow:'paint',groundPaint:paint,groundKey:PAINT_KEY,rope:'none',screens:'wall',boards:'none',led:false,zing:false,deckGround:'grass',
grass:{light:'#ACA698',dark:'#A39D8F',edge:'#9A9486'},exitA:172,
nameCell:{text:name,bg:'#2E5E3A',fg:'#F4F1E6',ac:'#F4C21C'},signCells:signs,
sponsors:['CHAI STALL','CORNER STORE','TAILOR','CYCLE REPAIRS'],
fans:{homeShare:0,awayShare:0},
shirts:['#F4F1EA','#3D8BD9','#E8473C','#F6C445','#3FAE7A','#E2789E','#7E5BC2','#F08A2C','#2A2C30','#9AA0A8']
};
}
TC.Stadium.defineVenue(META['gully-park'],style('RAIN TREE LANE',[{text:'NO BALL GAMES (EXCEPT CRICKET)',bg:'#F4F2EC',fg:'#2E5E3A',ac:'#F4C21C'}],paintPark),buildPark);
TC.Stadium.defineVenue(META['gully-lane'],style('GALI NO. 4',[{text:'PLEASE MIND THE WINDOWS',bg:'#F4F2EC',fg:'#8E2331',ac:'#F4C21C'}],paintLane),buildLane);
off();
})(typeof window!=='undefined'?window:globalThis);
