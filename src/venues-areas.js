
































(function(TC){
'use strict';
if(!TC.Stadium|| !TC.Stadium.defineVenue)return;
var K=TC.Stadium.kit||{};


var LEVELS=['school','club','intl'];
var WORD={school:'SCHOOL',club:'CLUB',intl:'INTERNATIONAL'};
var SUFFIX={school:'-high',club:'-cc',intl:''};
function pitch(pace,spin,bounce,kind){return{pace:pace,spin:spin,bounce:bounce,kind:kind};}
var AREAS=[
{id:'saltspray',name:'Saltspray',country:'AUS',nations:['AUS'],
intl:{name:'Saltspray Stadium',short:'Saltspray',time:'day',capacity:30000,ambience:['surf','seagulls','horns'],
pitch:pitch(0.75,0.3,0.8,'flat'),
blurb:'Three sides of seats and one side of sea. The surf rolls in behind the bowler and the lighthouse watches from its rocks.'},
club:{name:'Saltspray C.C.',short:'Saltspray CC',time:'day',capacity:3500,ambience:['surf','seagulls','birds'],
pitch:pitch(0.65,0.35,0.65,'flat'),
blurb:'A club ground on the dunes with the bay at long-off. Sixes land on the beach, and the swimmers throw them back.'},
school:{name:'Saltspray High',short:'Saltspray High',time:'day',capacity:400,ambience:['surf','seagulls','birds'],
pitch:pitch(0.5,0.4,0.5,'flat'),
blurb:'The school field above the beach, with the running track painted round the rope. The sea is just past the nets.'}},
{id:'camelthorn',name:'Camelthorn',country:'NAM',nations:['NAM','ZIM'],
intl:{name:'Camelthorn Stadium',short:'Camelthorn',time:'day',capacity:12000,ambience:['birds','cows','wind'],
pitch:pitch(0.75,0.35,0.8,'flat'),
blurb:'Red sand, camel-thorn trees and a flat-topped mountain behind the bowler. The river past long-on runs about one week a year.'},
club:{name:'Camelthorn C.C.',short:'Camelthorn CC',time:'day',capacity:2500,ambience:['birds','cows','wind'],
pitch:pitch(0.6,0.4,0.65,'flat'),
blurb:'A farm club under the camel thorns, with a windpump at long-off and cattle at the trough. Tea is in the shade, if you get there first.'},
school:{name:'Camelthorn High',short:'Camelthorn High',time:'day',capacity:350,ambience:['birds','cows','wind'],
pitch:pitch(0.5,0.45,0.55,'flat'),
blurb:'A school field cut out of the veld. The fielders on the boundary wait in the shade of the trees until the bowler runs in.'}},
{id:'castlecrag',name:'Castle Crag',country:'SCO',nations:['SCO','IRE','NED'],
intl:{name:'Castle Crag Stadium',short:'Castle Crag',time:'day',capacity:9000,ambience:['church-bells','pigeons','wind'],
pitch:pitch(0.55,0.3,0.5,'green'),
blurb:'A castle on the rock behind the bowler, the old town round the sides and rain on the way. The ground staff can have the covers on in ninety seconds.'},
club:{name:'Castle Crag C.C.',short:'Castle Crag CC',time:'day',capacity:3000,ambience:['sheep','cows','church-bells','wind'],
pitch:pitch(0.45,0.3,0.45,'green'),
blurb:'A stone pavilion with a clock that runs five minutes fast, and sheep on the hill over the wall. Bring a jumper, even in July.'},
school:{name:'Castle Crag High',short:'Castle Crag High',time:'day',capacity:300,ambience:['sheep','birds','wind'],
pitch:pitch(0.35,0.35,0.35,'green'),
blurb:'The school field under the castle rock. The sheep on the hill are the only ones who watch every ball.'}},
{id:'highrise',name:'Highrise',country:'USA',nations:['USA'],
intl:{name:'Highrise Stadium',short:'Highrise',time:'night',capacity:34000,ambience:['horns','city'],
pitch:pitch(0.6,0.35,0.6,'flat'),
blurb:'Thirty-four thousand seats bolted together in a hundred days, under the city\'s towers. Two screws were left over, and they are still in a jar at Gate 3.'},
club:{name:'Highrise C.C.',short:'Highrise CC',time:'day',capacity:3000,ambience:['birds','suburb','city'],
pitch:pitch(0.5,0.4,0.5,'flat'),
blurb:'A club ground in the middle of the city park, with the tallest tower in town straight down the ground.'},
school:{name:'Highrise High',short:'Highrise High',time:'day',capacity:500,ambience:['birds','suburb','city'],
pitch:pitch(0.45,0.45,0.4,'flat'),
blurb:'A high school field inside a wire fence, with the basketball court at square leg. Big hits land in the street, and the taxi drivers throw them back.'}}
];
var KIND={school:'school',club:'club',intl:'stadium'};
var META={},OF={};
AREAS.forEach(function(A){
A.levels={};
LEVELS.forEach(function(L){
var d=A[L],id=A.id+SUFFIX[L];
A.levels[L]=id;
META[id]={id:id,name:d.name,short:d.short,country:A.country,time:d.time,kind:KIND[L],capacity:d.capacity,
area:A.id,level:L,areaName:A.name,ambience:d.ambience.slice(),pitch:d.pitch,blurb:d.blurb};
OF[id]={area:A.id,level:L};
});
});
TC.Areas={
LIST:AREAS.map(function(A){return{id:A.id,name:A.name,country:A.country,nations:A.nations.slice(),levels:{school:A.levels.school,club:A.levels.club,intl:A.levels.intl}};}),
LEVELS:LEVELS.slice(),WORD:WORD,
of:function(id){var o=OF[id];return o?{area:o.area,level:o.level}:null;},
venue:function(area,level){for(var i=0;i<AREAS.length;i++)if(AREAS[i].id===area)return AREAS[i].levels[level]||null;return null;},
ids:function(){return Object.keys(OF);}
};


function clamp01(v){return v<0?0:v>1?1:v;}
function inArc(a,a0,a1){var T=K.TAU,d=((a-a0)%T+T)%T;return d<=((a1-a0)%T+T)%T;}
function rotM(ax,ay,az,x,y,z,sx,sy,sz){
return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(ax,ay,az)),
new THREE.Vector3(sx,sy===undefined?sx:sy,sz===undefined?sx:sz));
}

function bank(S,profile,a0,a1,seg,cols){
for(var i=0;i<seg;i++){
var t0=a0+(a1-a0)*i/seg,t1=a0+(a1-a0)*(i+1)/seg;
for(var b=0;b<profile.length-1;b++){
var pa0=K.polar(profile[b][0],t0),pa1=K.polar(profile[b][0],t1),pb0=K.polar(profile[b+1][0],t0),pb1=K.polar(profile[b+1][0],t1);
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

function groundRing(S,r0,r1,c0,c1,a0,a1,seg,y){
y=y||0;
for(var i=0;i<seg;i++){
var t0=a0+(a1-a0)*i/seg,t1=a0+(a1-a0)*(i+1)/seg;
var p0=K.polar(r0,t0),p1=K.polar(r0,t1),q0=K.polar(r1,t0),q1=K.polar(r1,t1);
S.quadH([p0.x,y,p0.z],[p1.x,y,p1.z],[q1.x,y,q1.z],[q0.x,y,q0.z],[c0,c0,c1,c1],[0,1,0]);
}
}

function ridge(S,a0,a1,seg,prof,f){
for(var i=0;i<seg;i++){
var t0=a0+(a1-a0)*i/seg,t1=a0+(a1-a0)*(i+1)/seg,f0=f((t0-a0)/(a1-a0)),f1=f((t1-a0)/(a1-a0));
for(var b=0;b<prof.length-1;b++){
var A0=K.polar(prof[b][0],t0),A1=K.polar(prof[b][0],t1),B0=K.polar(prof[b+1][0],t0),B1=K.polar(prof[b+1][0],t1);
S.quadH([A0.x,prof[b][1]*f0-0.5,A0.z],[A1.x,prof[b][1]*f1-0.5,A1.z],[B1.x,prof[b+1][1]*f1-0.5,B1.z],[B0.x,prof[b+1][1]*f0-0.5,B0.z],
[prof[b][2],prof[b][2],prof[b+1][2],prof[b+1][2]],[0,1,0]);
}
}

[a0,a1].forEach(function(ae,k){
var fe=f(k),sgn=k?1: -1,tn=[Math.cos(ae)*sgn,0,Math.sin(ae)*sgn];
for(var b=0;b<prof.length-1;b++){
if(prof[b][1]*fe<0.6&&prof[b+1][1]*fe<0.6)continue;
var P0=K.polar(prof[b][0],ae),P1=K.polar(prof[b+1][0],ae);
S.quadH([P0.x,-0.5,P0.z],[P1.x,-0.5,P1.z],[P1.x,prof[b+1][1]*fe-0.5,P1.z],[P0.x,prof[b][1]*fe-0.5,P0.z],prof[b+1][2],tn);
}
});
}

function clockFace(B,cx,cy,z,r,hh,mm){
var n=14,k,t0,t1;
for(k=0;k<n;k++){
t0=k/n*K.TAU;t1=(k+1)/n*K.TAU;
B.triH([cx,cy,z+0.02],[cx+Math.sin(t0)*(r+0.2),cy+Math.cos(t0)*(r+0.2),z+0.02],[cx+Math.sin(t1)*(r+0.2),cy+Math.cos(t1)*(r+0.2),z+0.02],'#2A2E34',[0,0,1]);
B.triH([cx,cy,z+0.05],[cx+Math.sin(t0)*r,cy+Math.cos(t0)*r,z+0.05],[cx+Math.sin(t1)*r,cy+Math.cos(t1)*r,z+0.05],'#FBF7EA',[0,0,1]);
}
[[(hh%12+mm/60)/12,0.55,0.08],[mm/60,0.85,0.05]].forEach(function(hd){
var ang=hd[0]*K.TAU,dx=Math.sin(ang),dy=Math.cos(ang),px= -dy*hd[2],py=dx*hd[2],L=r*hd[1];
B.quadH([cx+px,cy+py,z+0.08],[cx-px,cy-py,z+0.08],[cx+dx*L-px*0.5,cy+dy*L-py*0.5,z+0.08],[cx+dx*L+px*0.5,cy+dy*L+py*0.5,z+0.08],'#15181C',[0,0,1]);
});
}

function pitchedRoof(B,hw,hd,y,rise,o,col,edge){
B.slab([-hw-o,y,hd+o],[hw+o,y,hd+o],[hw+o,y+rise,0],[-hw-o,y+rise,0],0.18,col,edge);
B.slab([hw+o,y,-hd-o],[-hw-o,y,-hd-o],[-hw-o,y+rise,0],[hw+o,y+rise,0],0.18,col,edge);
}

function gables(B,hw,hd,y,rise,col){
B.tri([hw,y,hd],[hw,y,-hd],[hw,y+rise,0],col);B.tri([-hw,y,-hd],[-hw,y,hd],[-hw,y+rise,0],col);
}



function acaciaGeo(){
var B=new K.Batch({aux:true,jitter:0.12});
B.aux=0;
B.cyl(0,0,0,0.36,0.24,2.6,6,'#4A3A30',false,false);
B.beam([0,2.3,0],[2.4,4.3,0.4],0.22,'#4A3A30');B.beam([0,2.4,0],[-2.2,4.4,-0.5],0.22,'#4A3A30');B.beam([0,2.5,0],[0.3,4.6,2.0],0.18,'#4A3A30');
B.aux=1;
var ico=new THREE.IcosahedronGeometry(1,0);
[[0,5.0,0,4.6],[2.6,4.7,0.6,3.0],[-2.5,4.8,-0.6,3.1],[0.4,4.9,2.2,2.6],[-0.6,4.9,-2.3,2.5]].forEach(function(b){
B.geo(ico,function(nx,ny){return ny>0.3?'#FFFFFF':ny> -0.3?'#D4D4D4':'#9A9A9A';},rotM(0,b[0]+b[2],0,b[0],b[1],b[2],b[3],b[3]*0.26,b[3]));
});
ico.dispose();
return B.build();
}

function sheepGeo(){
var B=new K.Batch({aux:true,jitter:0.06});
B.aux=0;
[[-0.22,-0.35],[0.22,-0.35],[-0.22,0.32],[0.22,0.32]].forEach(function(l){B.box(l[0]-0.06,0,l[1]-0.06,l[0]+0.06,0.42,l[1]+0.06,'#2A2624','b');});
B.box(-0.14,0.62,0.52,0.14,0.92,0.86,'#2A2624','');
B.aux=1;
B.box(-0.36,0.38,-0.58,0.36,0.92,0.6,'#FFFFFF','');
B.box(-0.3,0.86,-0.48,0.3,1.02,0.5,'#F0F0F0','b');
return B.build();
}

function waterTankGeo(){
var B=new K.Batch({aux:true,jitter:0.05});
B.aux=0;
[[-1.4,-1.4],[1.4,-1.4],[1.4,1.4],[-1.4,1.4]].forEach(function(l){B.beam([l[0],0,l[1]],[l[0]*0.9,3.2,l[1]*0.9],0.18,'#3A3E44');});
B.box(-1.8,3.2,-1.8,1.8,3.45,1.8,'#3A3E44','');
B.aux=1;
B.cyl(0,3.45,0,2.0,1.9,4.6,8,'#FFFFFF',false,false);
B.aux=0;
B.cyl(0,8.05,0,2.2,0.15,1.6,8,'#4A3C30',false,false);
return B.build();
}






var LEVEL={
school:{level:'school',rIn:96,rFree:98,hero:16},
club:{level:'club',rIn:94,rFree:96,hero:14},
intl:{level:'intl',rIn:100,rFree:118,hero:22}
};

var KIT_CAMS={school:[[0.9,2.9,-50],[0,2.6,67],[67,2.6,4],[-67,2.6,4]],club:[[0.9,4.6,-48],[0,9.5,73],[73,9.5,4],[-73,9.5,4]]};
function nearCam(level,x,z,d){
var L=KIT_CAMS[level]||[];
for(var i=0;i<L.length;i++){var c=L[i],dx=x-c[0],dz=z-c[2],dd=dx<0? -dx:dx;if(dx*dx+dz*dz<d*d)return true;}
return false;
}



function tinRoof(B,hw,hd,y,rise,o,c1,c2,edge){
var n=Math.max(4,Math.round((2*hw+2*o)/0.9)),x0= -hw-o,w=(2*hw+2*o)/n;
[1,-1].forEach(function(sg){
for(var i=0;i<n;i++){
var a=x0+i*w,b=a+w;
B.quadH([a,y,sg*(hd+o)],[b,y,sg*(hd+o)],[b,y+rise,0],[a,y+rise,0],i%2?c1:c2,[0,1,sg]);
}
B.quadH([x0,y-0.06,sg*(hd+o)],[-x0,y-0.06,sg*(hd+o)],[-x0,y+rise-0.06,0],[x0,y+rise-0.06,0],edge||'#5A5E62',[0,-1,-sg]);
B.box(x0,y-0.25,sg*(hd+o)-0.08,-x0,y,sg*(hd+o)+0.08,edge||'#5A5E62','b');
});
}

function boards(B,x0,x1,y0,y1,z,col){for(var y=y0+0.45;y<y1-0.1;y+=0.45)B.box(x0,y-0.03,z,x1,y+0.03,z+0.05,col,'bt');}

function bikeRack(B,n,cols){
B.box(-n*0.35-0.2,0.55,-0.04,n*0.35+0.2,0.6,0.04,'#8A9096','');[-1,1].forEach(function(s){B.box(s*(n*0.35+0.15)-0.03,0,-0.03,s*(n*0.35+0.15)+0.03,0.6,0.03,'#8A9096','b');});
for(var i=0;i<n;i++){
var x= -n*0.35+0.35+i*0.7,c=cols[i%cols.length];
[-0.5,0.5].forEach(function(z){B.push(new THREE.Matrix4().makeTranslation(x,0.34,z).multiply(new THREE.Matrix4().makeRotationZ(Math.PI/2)));B.cyl(0,-0.03,0,0.34,0.34,0.06,8,'#2A2C30',true,true);B.pop();});
B.beam([x,0.34,-0.5],[x,0.75,0.15],0.05,c);B.beam([x,0.34,0.5],[x,0.75,0.15],0.05,c);B.beam([x,0.75,0.15],[x,0.95,-0.35],0.05,c);
}
}

function bagsAt(S,rng,x,z,n){
var BC=['#C62828','#1E5AA8','#2E7D32','#F2C230','#6A1B9A','#14264A','#FF7A1A'];
for(var i=0;i<n;i++){var dx=(rng()-0.5)*1.6,dz=(rng()-0.5)*1.2,c=BC[Math.floor(rng()*BC.length)];S.frame(x+dx,0,z+dz,rng()*6);S.box(-0.2,0,-0.13,0.2,0.36,0.13,c,'b');S.identity();}
}

function lowWall(S,r,h,a0,a1,seg,col,top){
S.ring(r,0,r,h,a0,a1,seg,col,'in');S.ring(r+0.45,0,r+0.45,h,a0,a1,seg,col,'out');
S.ring(r-0.05,h,r+0.5,h,a0,a1,seg,top||col,'up');
}


function fenceRing(ctx,kind,r,h,gaps){
var S=64,cv=K.makeCanvas(S,S),g=cv.getContext('2d'),i;
g.clearRect(0,0,S,S);
if(kind==='picket'){
for(i=0;i<2;i++){var x=4+i*32;g.fillStyle='#FAF8F2';g.beginPath();g.moveTo(x,S);g.lineTo(x,10);g.lineTo(x+10,0);g.lineTo(x+20,10);g.lineTo(x+20,S);g.closePath();g.fill();}
g.fillStyle='#ECE8DE';g.fillRect(0,22,S,6);g.fillRect(0,50,S,6);
}else{
g.strokeStyle='rgba(200,206,212,1)';g.lineWidth=3;
for(i= -S;i<2*S;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i+S,S);g.stroke();g.beginPath();g.moveTo(i+S,0);g.lineTo(i,S);g.stroke();}
g.fillStyle='#9AA0A6';g.fillRect(0,0,S,5);g.fillRect(28,0,6,S);
}
var tex=ctx.tex(K.canvasTexture(cv,{repeat:true,aniso:ctx.aniso}));
var mat=ctx.mat(new THREE.MeshLambertMaterial({map:tex,alphaTest:0.5,side:THREE.DoubleSide}));
var cuts=(gaps||[]).map(function(gp){var hw=gp[1]/r/2;return[gp[0]-hw,gp[0]+hw];}).sort(function(p,q){return p[0]-q[0];});
var arcs=[],start=cuts.length?cuts[cuts.length-1][1]-K.TAU:0;
if(!cuts.length)arcs.push([0,K.TAU]);
cuts.forEach(function(c){arcs.push([start,c[0]]);start=c[1];});
var pos=[],uv=[],idx=[];
arcs.forEach(function(ar){
var len=ar[1]-ar[0];if(len<=0.002)return;
var seg=Math.max(4,Math.round(len/K.TAU*180)),rep=len*r/(kind==='picket'?0.62:1.4),base=pos.length/3;
for(var k=0;k<=seg;k++){
var a=ar[0]+len*k/seg,p=K.polar(r,a);
pos.push(p.x,0,p.z,p.x,h,p.z);uv.push(rep*k/seg,0,rep*k/seg,kind==='picket'?1:h/1.4);
if(k){var q=base+2*k;idx.push(q-2,q,q-1,q-1,q,q+1);}
}
});
var geo=ctx.geom(new THREE.BufferGeometry());
geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);
geo.computeVertexNormals();
var m=new THREE.Mesh(geo,mat);m.name='picket-fence';ctx.group.add(m);
}

function carsAt(S,rng,a0,a1,r,n){
var CC=['#C62828','#F4F2EC','#1E5AA8','#3A3E44','#9AA0A8','#2E7D32','#F2C230','#14264A'];
for(var i=0;i<n;i++){var a=a0+(a1-a0)*(i+0.5)/n,p=K.polar(r,a);S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z)+K.PI/2+(rng()-0.5)*0.12);K.bits.car(S,CC[Math.floor(rng()*CC.length)]);S.identity();}
}

function scoreboardAt(S,r,a,o){
var p=K.polar(r,a);S.frame(p.x,o.y||0,p.z,K.yawToCenter(p.x,p.z));K.bits.scorerHut(S,o);S.identity();
}

function onGrass(list,rng,level,a0,a1,r0,r1,n,y){
for(var i=0;i<n;i++){
var a=a0+(a1-a0)*rng(),r=r0+(r1-r0)*rng(),p=K.polar(r,a);
if(nearCam(level,p.x,p.z,6))continue;
list.push({x:p.x,y:y===undefined? -0.3:y,z:p.z,yaw:K.yawToCenter(p.x,p.z)+(rng()-0.5)*0.8});
}
}

function tier(ctx,o){
var S=ctx.S,D=ctx.D,DEG=K.DEG,seg=Math.max(3,Math.round((o.a1-o.a0)/(3*DEG))),seats=[],rng=ctx.rng;
if(o.front)K.wallRing(S,o.r0,o.base||0,o.y0,o.a0,o.a1,seg,o.front,'in');
K.deckSections(D,o.r0,o.y0,o.r1,o.y1,o.a0,o.a1,seg,o.row||0.9,16,o.tints,o.backK||0.85,4,o.sec||20);
if(o.back){K.wallRing(S,o.r1,o.y1,o.y1+(o.backH||2),o.a0,o.a1,seg,o.back,'in');}
if(o.outer){K.wallRing(S,o.outerR||o.r1+0.6,0,o.y1+(o.backH||2),o.a0,o.a1,seg,o.outer,'out');S.ring(o.r1,o.y1+(o.backH||2),o.outerR||o.r1+0.6,o.y1+(o.backH||2),o.a0,o.a1,seg,o.outer,'up');}
if(o.ends!==false)[o.a0,o.a1].forEach(function(ae,ei){
var q0=K.polar(o.r0,ae),q1=K.polar(o.outerR||o.r1+0.6,ae),t=[Math.cos(ae)*(ei?1: -1),0,Math.sin(ae)*(ei?1: -1)];
S.quadH([q0.x,o.base||0,q0.z],[q1.x,0,q1.z],[q1.x,o.y1+(o.backH||2),q1.z],[q0.x,o.y0,q0.z],o.endCol||o.back||o.outer||'#9A968C',t);
});
var rows=Math.max(1,Math.round((o.r1-o.r0)/(o.row||0.9)));
for(var q=0;q<rows;q++){var rr=o.r0+(q+0.5)*(o.r1-o.r0)/rows;K.addSeatRow(seats,rr,o.y0+(o.y1-o.y0)*(q+0.5)/rows,o.a0+0.5*DEG,o.a1-0.5*DEG,0.62,function(){return rng()>(o.fill||0.3);});}
return seats;
}

function gumGeo(){
var B=new K.Batch({aux:true,jitter:0.1});
B.aux=0;
B.cyl(0,0,0,0.42,0.26,7,6,'#D8D2C2',false,false);
B.beam([0,6.5,0],[1.8,10,0.4],0.22,'#CFC8B6');B.beam([0,6.8,0],[-1.6,10.4,-0.5],0.22,'#CFC8B6');B.beam([0,7,0],[0.2,11.4,1.2],0.18,'#CFC8B6');
B.aux=1;
var ico=new THREE.IcosahedronGeometry(1,0);
[[1.9,10.4,0.4,2.0],[-1.7,10.8,-0.5,2.2],[0.3,11.9,1.2,1.8],[0.4,9.4,-1.4,1.5]].forEach(function(b){
B.geo(ico,function(nx,ny){return ny>0.3?'#FFFFFF':ny> -0.3?'#D6D6D6':'#A4A4A4';},rotM(b[0],b[1],b[2],b[0],b[1],b[2],b[3],b[3]*0.62,b[3]));
});
ico.dispose();
return B.build();
}





function levelSchool(ctx,A){
var S=ctx.S,rng=ctx.rng,polar=K.polar,DEG=K.DEG,TAU=K.TAU,PI=K.PI;
S.jit=0.08;
S.ring(77.9,-0.02,96.5,-0.02,0,TAU,96,A.pal.field,'up');
S.jit=0.04;
var seats=A.school(ctx)||[];

var grass=[];
[[22,70],[112,150],[-150,-112],[-70,-22]].forEach(function(ar){onGrass(grass,rng,'school',ar[0]*DEG,ar[1]*DEG,64.6,69.5,34,-0.3);});
for(var i=0;i<9;i++){var ba=(i%2?1: -1)*(30+i*13)*DEG,bp=polar(66+(i%3)*1.2,ba);if(!nearCam('school',bp.x,bp.z,6))bagsAt(S,rng,bp.x,bp.z,3+(i%3));}
var rk=polar(76,200*DEG);
S.frame(rk.x,0,rk.z,K.yawToCenter(rk.x,rk.z));bikeRack(S,6,['#C62828','#1E5AA8','#F2C230','#2E7D32','#14264A','#E86A5B']);S.identity();
ctx.seatGroups.push({seats:grass,share:seats.length?0.6:1});
if(seats.length)ctx.seatGroups.push({seats:seats,share:0.4});
}



function schoolCoast(ctx){
var S=ctx.S,E=ctx.E,rng=ctx.rng,polar=K.polar,DEG=K.DEG,TAU=K.TAU,PI=K.PI,lit=ctx.time!=='day';
[79.4,80.6,81.8,83].forEach(function(r){S.ring(r-0.06,0.0,r+0.06,0.0,-138*DEG,138*DEG,64,'#ECEEE4','up');});
function raised(r,a,w,signHere){
var p=polar(r,a),yaw=K.yawToCenter(p.x,p.z),hw=w/2,hd=4;
S.frame(p.x,0,p.z,yaw);E.m.copy(S.m);
for(var x= -hw+0.4;x<=hw;x+=3)[-hd+0.3,hd-0.3,hd+2.2].forEach(function(z){S.box(x-0.12,0,z-0.12,x+0.12,1.9,z+0.12,'#6E5A46','b');});
S.box(-hw-0.2,1.8,-hd-0.2,hw+0.2,2.05,hd+2.6,'#8E7458','b');
S.box(-hw,2.05,-hd,hw,5.0,hd,'#F1E6CC','b');
boards(S,-hw,hw,2.05,5.0,hd,'#DCCDAE');
for(var wx= -hw+2;wx<=hw-1.5;wx+=3.2)(lit&&wx%6<2?E:S).window(wx,3.6,hd+0.06,1.8,1.3,0,'#FFFFFF',lit?'#FFD9A0':'#3E6E8E');
for(x= -hw;x<=hw+0.01;x+=2.4)S.box(x-0.07,2.05,hd+2.3,x+0.07,5.1,hd+2.44,'#FFFFFF','b');
S.box(-hw,2.85,hd+2.3,hw,2.95,hd+2.42,'#FFFFFF','b');
tinRoof(S,hw,hd+1.2,5.0,1.4,0.5,'#B8BEC2','#A2A8AE','#8A9096');
S.tri([hw,5.0,hd+1.2],[hw,5.0,-hd-1.2],[hw,6.4,0],'#F1E6CC');S.tri([-hw,5.0,-hd-1.2],[-hw,5.0,hd+1.2],[-hw,6.4,0],'#F1E6CC');
[0,0.38,0.76,1.14,1.52].forEach(function(y,k){S.box(hw*0.55-0.1-k*0.32,y,hd+2.6+k*0.32,hw*0.55+1.3-k*0.32,y+0.36,hd+2.95+k*0.32,'#8E7458','b');});
S.identity();E.identity();
if(signHere)ctx.signs.push({x:p.x*0.948,y:4.3,z:p.z*0.948,yaw:yaw,s:0.9,cell:K.CELL.VENUE});
}
raised(84,PI,26,true);raised(86,152*DEG,18);raised(86,-152*DEG,18);

[[160,172],[188,200]].forEach(function(ar){
for(var a=ar[0];a<=ar[1];a+=3){var q=polar(91,a*DEG);S.box(q.x-0.08,0,q.z-0.08,q.x+0.08,2.8,q.z+0.08,'#9AA0A6','b');}
S.ring(89.6,2.85,92.4,2.85,ar[0]*DEG,ar[1]*DEG,4,'#3E7EB0','up');S.ring(89.6,2.75,92.4,2.75,ar[0]*DEG,ar[1]*DEG,4,'#5A5E64','down');
});
var gums=ctx.propKind('gum','gum-trees',gumGeo);
for(var i=0;i<26;i++){
var ga=rng()*TAU,gr=88+rng()*9,deg=Math.abs(((ga/DEG)+540)%360-180);
if(deg<18||deg>140)continue;
var gq=polar(gr,ga);gums.push({x:gq.x,y:0,z:gq.z,yaw:rng()*TAU,s:0.85+rng()*0.35,color:['#7E9A78','#6E8A6A','#8AA684'][i%3]});
}
var benches=[];
[130,-130].forEach(function(d){var bp=polar(72,d*DEG),y=K.yawToCenter(bp.x,bp.z);S.frame(bp.x,0,bp.z,y);K.bits.bench(S,3,'#3E7EB0');S.identity();[-0.9,0,0.9].forEach(function(x){benches.push({x:bp.x+Math.cos(y)*x,y:0.12,z:bp.z-Math.sin(y)*x,yaw:y});});});
return benches;
}



function schoolVeld(ctx){
var S=ctx.S,E=ctx.E,rng=ctx.rng,polar=K.polar,DEG=K.DEG,TAU=K.TAU,PI=K.PI,lit=ctx.time!=='day';
function block(r,a,w,band,signHere){
var p=polar(r,a),yaw=K.yawToCenter(p.x,p.z),hw=w/2,hd=4.2;
S.frame(p.x,0,p.z,yaw);E.m.copy(S.m);
S.box(-hw-0.3,0,-hd-0.3,hw+0.3,0.35,hd+1.8,'#B8AE9C','b');
S.box(-hw,0.35,-hd,hw,3.3,hd,'#F2E8D0','b');
S.box(-hw-0.01,0.35,hd,hw+0.01,1.4,hd+0.04,band,'b');
for(var wx= -hw+2.2;wx<=hw-1.8;wx+=3.6){
(lit&&wx%7<3?E:S).panel(wx,2.2,hd+0.05,1.8,1.2,0,lit?'#FFD9A0':'#3E4A54',0.02);
for(var bx= -0.6;bx<=0.61;bx+=0.6)S.box(wx+bx-0.03,1.6,hd+0.07,wx+bx+0.03,2.8,hd+0.1,'#2A2C30','b');
}
[-hw*0.5,hw*0.5].forEach(function(dx){S.panel(dx,1.4,hd+0.05,1.0,2.1,0,'#1E5AA8',0.03);});
for(var x= -hw;x<=hw+0.01;x+=3)S.box(x-0.07,0.35,hd+1.55,x+0.07,3.3,hd+1.69,'#7A7E82','b');
tinRoof(S,hw,hd+0.9,3.3,0.9,0.6,'#A8AEB2','#8E9498','#6E7276');
S.tri([hw,3.3,hd+0.9],[hw,3.3,-hd-0.9],[hw,4.2,0],'#F2E8D0');S.tri([-hw,3.3,-hd-0.9],[-hw,3.3,hd+0.9],[-hw,4.2,0],'#F2E8D0');
S.identity();E.identity();
if(signHere)ctx.signs.push({x:p.x*0.947,y:2.3,z:p.z*0.947,yaw:yaw,s:0.85,cell:K.CELL.VENUE});
}
block(84,PI,32,'#3F82D9',true);block(85,146*DEG,22,'#D9A441');block(85,-146*DEG,22,'#5E9E6E');

var tp=polar(93,166*DEG);
S.frame(tp.x,0,tp.z,0);
[[-1.3,-1.3],[1.3,-1.3],[1.3,1.3],[-1.3,1.3]].forEach(function(l){S.beam([l[0]*1.2,0,l[1]*1.2],[l[0],4.2,l[1]],0.14,'#6E7276');});
S.box(-1.6,4.2,-1.6,1.6,4.4,1.6,'#6E7276','');S.cyl(0,4.4,0,1.5,1.5,2.6,10,'#2E5E3A',true,false);S.cyl(0,7.0,0,1.5,0.3,0.5,10,'#2A5434',false,false);
S.identity();

var np=polar(84,-110*DEG),ny=K.yawToCenter(np.x,np.z);
S.frame(np.x,0,np.z,ny+PI/2);
S.quadH([-15,0.03,-7.5],[15,0.03,-7.5],[15,0.03,7.5],[-15,0.03,7.5],'#BEB6A6',[0,1,0]);
[-5,5].forEach(function(x){S.quadH([x-0.05,0.04,-7.5],[x+0.05,0.04,-7.5],[x+0.05,0.04,7.5],[x-0.05,0.04,7.5],'#F4F2EC',[0,1,0]);});
[-14.5,14.5].forEach(function(x){S.box(x-0.06,0,-0.06,x+0.06,3.05,0.06,'#8A9096','b');S.box(x-0.3*(x>0?1: -1)-0.2,3.0,-0.2,x-0.3*(x>0?1: -1)+0.2,3.04,0.2,'#D84315','');});
S.identity();
A_VELD.trees(ctx,18,function(){
for(var t=0;t<8;t++){var a=rng()*TAU,deg=Math.abs(((a/DEG)+540)%360-180),r=86+rng()*10;if(deg<18||deg>132||K.angDist(a,-110*DEG)<12*DEG)continue;return{a:a,r:r};}
return null;
});

var shade=[];
onGrass(shade,rng,'school',40*DEG,100*DEG,78,86,26,-0.3);
return shade;
}



function schoolCrag(ctx){
var S=ctx.S,E=ctx.E,rng=ctx.rng,polar=K.polar,DEG=K.DEG,TAU=K.TAU,PI=K.PI,lit=ctx.time!=='day';
var ST='#9A958C',ST2='#8A857C',SL='#4A5058',bz=90;
S.frame(0,0,bz,PI);E.m.copy(S.m);
S.box(-18,0,-5,18,9.2,5,ST,'b');
pitchedRoof(S,18,5,9.2,5.2,0.4,SL,'#3A4048');gables(S,18,5,9.2,5.2,ST);
[-11,0,11].forEach(function(gx){
S.box(gx-3.4,0,5,gx+3.4,10.4,6.2,ST2,'b');
S.tri([gx-3.6,10.4,6.25],[gx+3.6,10.4,6.25],[gx,14.2,6.25],ST2);
S.slab([gx-3.9,10.2,6.6],[gx,14.4,6.6],[gx,14.4,1.5],[gx-3.9,10.2,1.5],0.18,SL,'#3A4048');S.slab([gx,14.4,6.6],[gx+3.9,10.2,6.6],[gx+3.9,10.2,1.5],[gx,14.4,1.5],0.18,SL,'#3A4048');
[-1.6,0,1.6].forEach(function(wx){(lit&&wx===0?E:S).window(gx+wx,3.2,6.25,0.9,2.4,0,'#D8D4CC',lit&&wx===0?'#FFD9A0':'#2E3A46');S.window(gx+wx,7.4,6.25,0.9,2.2,0,'#D8D4CC','#2E3A46');});
});
[-15.5,-6,6,15.5].forEach(function(wx){S.window(wx,3.2,5.05,1.0,2.4,0,'#D8D4CC','#2E3A46');S.window(wx,7.2,5.05,1.0,2.2,0,'#D8D4CC','#2E3A46');});
S.box(-2,14.2,-2,2,19.5,2,ST,'b');S.panel(0,17.6,2.0,1.4,2.0,0,'#2A2624',0.02);S.cyl(0,19.5,0,2.6,0.12,6.5,4,SL,false,false);
clockFace(S,0,15.6,2.02,0.8,8,55);
[-16,16].forEach(function(x){S.box(x-0.8,12,-1,x+0.8,16.2,1,ST2,'b');});
S.identity();E.identity();
ctx.signs.push({x:0,y:1.2,z:bz-6.4,yaw:PI,s:0.9,cell:K.CELL.VENUE});
lowWall(S,81.6,1.1,140*DEG,220*DEG,20,'#8E8A82','#A8A49C');

var rp=polar(80,-100*DEG),ry=K.yawToCenter(rp.x,rp.z);
S.frame(rp.x,0,rp.z,ry+PI/2);
[-2.8,2.8].forEach(function(x){S.box(x-0.08,0,-0.08,x+0.08,9,0.08,'#F4F2EC','b');});
S.box(-2.8,2.95,-0.06,2.8,3.1,0.06,'#F4F2EC','b');
[-2.8,2.8].forEach(function(x){S.box(x-0.3,0,-0.3,x+0.3,1.6,0.3,'#1E4FA0','b');});
S.identity();
A_CRAG.trees(ctx,20,function(){
for(var t=0;t<8;t++){var a=rng()*TAU,deg=Math.abs(((a/DEG)+540)%360-180),r=86+rng()*10;if(deg<18||deg>128||K.angDist(a,-100*DEG)<9*DEG)continue;return{a:a,r:r};}
return null;
});
return[];
}



function schoolCity(ctx){
var S=ctx.S,E=ctx.E,rng=ctx.rng,polar=K.polar,DEG=K.DEG,TAU=K.TAU,PI=K.PI,lit=ctx.time!=='day';
var BR='#A4523A',bz=94;
S.frame(0,0,bz,PI);E.m.copy(S.m);
S.box(-30,0,-8,30,12.6,6,BR,'b');
S.box(-30.3,12.6,-8.3,30.3,13.4,6.3,'#D8D2C4','b');
for(var fl=0;fl<3;fl++){
var y=1.6+fl*3.9;
(lit&&fl===1?E:S).box(-28.5,y,6.0,28.5,y+1.8,6.06,lit&&fl===1?'#FFD9A0':'#2A3846','b');
for(var mx= -27;mx<=27.1;mx+=3)S.box(mx-0.08,y,6.06,mx+0.08,y+1.8,6.12,'#E8E4DA','b');
S.box(-28.5,y-0.3,6.0,28.5,y-0.1,6.3,'#D8D2C4','b');
}
S.box(-7,0,6,7,0.5,10.5,'#C8C2B4','b');
[-5.5,-1.8,1.8,5.5].forEach(function(x){S.cyl(x,0.5,9.6,0.42,0.38,7.6,8,'#F2EEE4',false,false);});
S.box(-6.6,8.1,5.6,6.6,9.0,10.4,'#F2EEE4','b');
S.tri([-6.8,9.0,10.42],[6.8,9.0,10.42],[0,11.4,10.42],'#F2EEE4');S.slab([-7.1,8.9,10.8],[0,11.6,10.8],[0,11.6,5.6],[-7.1,8.9,5.6],0.15,'#6A6E72','#5A5E62');S.slab([0,11.6,10.8],[7.1,8.9,10.8],[7.1,8.9,5.6],[0,11.6,5.6],0.15,'#6A6E72','#5A5E62');
S.identity();E.identity();
ctx.signs.push({x:0,y:7.0,z:bz-10.5,yaw:PI,s:1.0,cell:K.CELL.VENUE});
var fp=polar(79,168*DEG);
K.flag(S,fp.x,0,fp.z,K.yawToCenter(fp.x,fp.z)+PI/2,12,2.8,'#C62828','#F4F2EC');

var BL={r0:72,r1:78.3,a0:98*DEG,a1:124*DEG},kids=[];
for(var row=0;row<7;row++){
var r=BL.r0+row*0.9,yy=0.45+row*0.42;
S.ring(r,yy,r+0.9,yy,BL.a0,BL.a1,8,row%2?'#C8CED4':'#B4BAC0','up');
S.ring(r+0.02,yy-0.42,r+0.02,yy,BL.a0,BL.a1,8,'#8A9096','in');
K.addSeatRow(kids,r+0.45,yy-0.35,BL.a0+DEG,BL.a1-DEG,0.62,function(){return rng()<0.45;});
}
for(var la=0;la<=4;la++){var lq0=polar(BL.r1,BL.a0+(BL.a1-BL.a0)*la/4);S.box(lq0.x-0.06,0,lq0.z-0.06,lq0.x+0.06,4.0,lq0.z+0.06,'#8A9096','b');}
S.ring(BL.r1,3.0,BL.r1,4.0,BL.a0,BL.a1,8,'#9AA0A6','in');
A_CITY.trees(ctx,14,function(){
for(var t=0;t<8;t++){var a=rng()*TAU,deg=Math.abs(((a/DEG)+540)%360-180),r=87+rng()*9;if(deg<18||deg>135||(deg>92&&deg<130&&a>0))continue;return{a:a,r:r};}
return null;
});
return kids;
}




function levelClub(ctx,A){
var S=ctx.S,rng=ctx.rng,polar=K.polar,DEG=K.DEG,TAU=K.TAU,PI=K.PI,P=A.pal;
S.jit=0.08;
S.ring(77.9,-0.02,80,-0.02,0,TAU,120,P.field,'up');
var prof=[[80,0],[82,0.4],[86,1.4],[90,1.9],[92.5,1.95],[94.2,0.1]];

var arcs=[[-118,118]],bankY=null;
(A.clubCut||[]).forEach(function(c){var out=[];arcs.forEach(function(ar){if(c[1]<=ar[0]||c[0]>=ar[1])out.push(ar);else{if(c[0]>ar[0])out.push([ar[0],c[0]]);if(c[1]<ar[1])out.push([c[1],ar[1]]);}});arcs=out;});
arcs.forEach(function(ar){bankY=bank(S,prof,ar[0]*DEG,ar[1]*DEG,Math.round((ar[1]-ar[0])/3),[P.field,P.bank,P.bank2,P.bank,P.bank2]);});
S.ring(80,-0.02,94.4,-0.02,118*DEG,242*DEG,40,P.field,'up');
S.jit=0.04;
var extra=A.club(ctx,bankY)||[];

var chairs=K.areaProps&&K.areaProps.deckchair?ctx.propKind('deckchair','deckchairs',K.areaProps.deckchair):null,bankSeats=[];
for(var i=0;i<70;i++){
var a=(rng()<0.5? -1:1)*(14+rng()*100)*DEG,r=82.5+rng()*8.5,p=polar(r,a),y=bankY(r),ad=a/DEG;
if(nearCam('club',p.x,p.z,6)||(A.clubCut||[]).some(function(c){return ad>c[0]-2&&ad<c[1]+2;}))continue;
var yaw=K.yawToCenter(p.x,p.z);
if(chairs&&i%3===0)chairs.push({x:p.x,y:y,z:p.z,yaw:yaw,s:1,color:['#E53935','#1E88E5','#FDD835','#43A047','#FB8C00'][i%5]});
bankSeats.push({x:p.x,y:y-(chairs&&i%3===0?0.0:0.3),z:p.z,yaw:yaw});
}
carsAt(S,rng,126*DEG,152*DEG,76,5);carsAt(S,rng,208*DEG,234*DEG,76,5);
ctx.seatGroups.push({seats:bankSeats,share:extra.length?0.7:1});
if(extra.length)ctx.seatGroups.push({seats:extra,share:0.3});
}



function clubCoast(ctx,bankY){
var S=ctx.S,E=ctx.E,rng=ctx.rng,polar=K.polar,DEG=K.DEG,TAU=K.TAU,PI=K.PI,lit=ctx.time!=='day',pz=88;
S.frame(0,0,pz,PI);E.m.copy(S.m);
S.box(-14,0,-5,14,0.7,7.5,'#8E7458','b');
S.box(-13,0.7,-5,13,4.6,3.5,'#F4EEDC','b');boards(S,-13,13,0.7,4.6,3.5,'#E0D6BE');
for(var wx= -11;wx<=11.1;wx+=3.2)if(Math.abs(wx)>1)(lit&&wx>0?E:S).window(wx,2.5,3.56,2.0,1.6,0,'#1E5AA8',lit&&wx>0?'#FFD9A0':'#2E4A62');
S.panel(0,2.2,3.56,1.8,3.0,0,'#1E5AA8',0.03);
for(var x= -14;x<=14.01;x+=3.5)S.box(x-0.09,0.7,7.2,x+0.09,4.4,7.38,'#FFFFFF','b');
S.box(-14,1.5,7.2,14,1.6,7.4,'#FFFFFF','b');
tinRoof(S,14,6.3,4.4,2.2,0.4,'#B8423A','#A2382F','#7E2A24');
S.tri([14,4.4,6.3],[14,4.4,-6.3],[14,6.6,0],'#F4EEDC');S.tri([-14,4.4,-6.3],[-14,4.4,6.3],[-14,6.6,0],'#F4EEDC');
S.box(-1.4,6.4,-1.4,1.4,8.6,1.4,'#F4EEDC','b');S.cyl(0,8.6,0,1.9,0.1,1.4,4,'#B8423A',false,false);
S.identity();E.identity();
ctx.signs.push({x:0,y:4.8,z:pz-7.6,yaw:PI,s:0.85,cell:K.CELL.VENUE});
ctx.balcony=[-12,-9,-6,-3,3,6,9,12].map(function(x2){return{x:x2,y:0.7,z:pz-6.3,yaw:PI};});
fenceRing(ctx,'picket',66.6,1.0,[[PI,6],[36*DEG,4],[-36*DEG,4]]);
scoreboardAt(S,87,-46*DEG,{y:bankY(87)-0.1,w:7,d:3,h:3.6,wall:'#F4EEDC',roof:'#B8423A',trim:'#FFFFFF',board:'#1E3A24',seed:7,score:[176,5,31]});
var gums=ctx.propKind('gum','gum-trees',gumGeo);
for(var i=0;i<22;i++){var ga=rng()*TAU;if(K.angDist(ga,0)<14*DEG||K.angDist(ga,PI)<20*DEG)continue;var gq=polar(95+rng()*9,ga);gums.push({x:gq.x,y:0,z:gq.z,yaw:rng()*TAU,s:0.9+rng()*0.3,color:['#7E9A78','#6E8A6A','#8AA684'][i%3]});}
var members=[];
for(var mx= -12.5;mx<=12.6;mx+=0.8)if(Math.abs(mx)>1.4&&rng()<0.6)members.push({x:mx,y:0.35,z:pz-5.6,yaw:PI});
return members;
}



function clubVeld(ctx,bankY){
var S=ctx.S,E=ctx.E,rng=ctx.rng,polar=K.polar,DEG=K.DEG,TAU=K.TAU,PI=K.PI,lit=ctx.time!=='day',pz=87;
S.frame(0,0,pz,PI);E.m.copy(S.m);
S.box(-15,0,-4,15,0.4,9,'#B8AE9C','b');
S.box(-13,0.4,-4,13,3.4,3,'#F4EFE4','b');
S.box(-13.01,0.4,3,13.01,1.1,3.04,'#8E3424','b');
for(var wx= -10.5;wx<=10.6;wx+=3.5)if(Math.abs(wx)>1)(lit?E:S).panel(wx,2.1,3.05,1.8,1.2,0,lit?'#FFD9A0':'#3E4A54',0.02);
for(var x= -15;x<=15.01;x+=3)S.box(x-0.08,0.4,8.6,x+0.08,3.2,8.76,'#6E7276','b');
S.slab([-15.6,3.2,9.4],[15.6,3.2,9.4],[15.6,4.0,-4.6],[-15.6,4.0,-4.6],0.14,'#A8AEB2','#7E8286');
S.identity();E.identity();
ctx.signs.push({x:0,y:2.3,z:pz-3.1,yaw:PI,s:0.8,cell:K.CELL.VENUE});

var lp=polar(84,150*DEG),ly=K.yawToCenter(lp.x,lp.z);
S.frame(lp.x,0,lp.z,ly);
[[-4,-3],[4,-3],[-4,3],[4,3],[0,-3],[0,3]].forEach(function(q){S.box(q[0]-0.09,0,q[1]-0.09,q[0]+0.09,2.8,q[1]+0.09,'#7A5A3A','b');});
S.quadH([-4.3,2.85,-3.3],[4.3,2.85,-3.3],[4.3,2.85,3.3],[-4.3,2.85,3.3],'#2E4A30',[0,1,0]);S.quadH([-4.3,2.8,-3.3],[4.3,2.8,-3.3],[4.3,2.8,3.3],[-4.3,2.8,3.3],'#24382A',[0,-1,0]);
[-1.5,1.5].forEach(function(x2){[[-0.4,-0.3],[0.4,-0.3],[-0.4,0.3],[0.4,0.3]].forEach(function(l){S.beam([x2+l[0],0,l[1]],[x2+l[0]*0.8,0.8,l[1]*0.8],0.06,'#2A2A2A');});S.box(x2-0.6,0.8,-0.35,x2+0.6,1.1,0.35,'#2A2A2A','b');});
S.identity();
K.smoke(ctx,lp.x,1.2,lp.z,{puffs:7,height:12,r0:0.4,r1:1.8,driftX:1.4,driftZ:0.2,col:'#B8B4AE',top:'#E4E2DE'});
lowWall(S,66.6,0.75,0,TAU,120,'#F2EEE6','#D8D2C4');
scoreboardAt(S,87,-46*DEG,{y:bankY(87)-0.1,w:6.5,d:3,h:3.4,wall:'#F4EFE4',roof:'#8E9498',trim:'#1B2F6E',board:'#14181E',seed:9,score:[143,6,27]});
A_VELD.trees(ctx,26,function(){
for(var t=0;t<8;t++){var a=rng()*TAU,r=95+rng()*12;if(K.angDist(a,0)<14*DEG||K.angDist(a,PI)<22*DEG)continue;return{a:a,r:r};}
return null;
});
var lapa=[];
onGrass(lapa,rng,'club',140*DEG,160*DEG,80.5,88,14,-0.3);
return lapa;
}



function clubCrag(ctx,bankY){
var S=ctx.S,E=ctx.E,D=ctx.D,rng=ctx.rng,polar=K.polar,DEG=K.DEG,TAU=K.TAU,PI=K.PI,lit=ctx.time!=='day',pz=89;
var W='#2F5E46',TR='#F4F2EC';
S.frame(0,0,pz,PI);E.m.copy(S.m);
S.box(-12.6,0,-5.5,12.6,0.6,8.2,'#9A948A','b');
S.box(-12,0.6,-5,12,4.2,4,W,'b');boards(S,-12,12,0.6,4.2,4,'#28523C');
S.box(-10,4.2,-5,10,7.6,3,W,'b');boards(S,-10,10,4.2,7.6,3,'#28523C');
for(var px= -9;px<=9.1;px+=3){if(Math.abs(px)>1)(lit&&px>0?E:S).window(px,2.4,4,1.8,1.6,0,TR,lit&&px>0?'#FFD9A0':'#33475A');S.window(px+1.5,6.0,3,1.4,1.3,0,TR,'#33475A');}
S.panel(0,2.2,4,2.0,3.0,0,'#5A3A2A',0.03);
for(px= -12;px<=12.1;px+=4)S.box(px-0.12,0.6,7.6,px+0.12,4.2,7.84,TR,'b');
S.box(-12.6,4.0,3,12.6,4.3,8.3,TR,'b');S.box(-10.6,4.3,7.9,10.6,5.2,8.1,TR,'b');
pitchedRoof(S,10,4,7.6,3.2,0.6,'#4A5058','#3A4048');gables(S,10,4,7.6,3.2,W);
S.box(-2.6,7.6,3.0,2.6,10.2,4.1,W,'b');S.tri([-2.9,10.2,4.15],[2.9,10.2,4.15],[0,12.2,4.15],W);
clockFace(S,0,9.0,4.15,1.05,12,5);
S.identity();E.identity();
ctx.signs.push({x:0,y:2.9,z:pz-8.0,yaw:PI,s:0.85,cell:K.CELL.VENUE});
ctx.balcony=[-9,-7,-5,-3,3,5,7,9].map(function(x){return{x:x,y:4.3,z:pz-6.6,yaw:PI};});
lowWall(S,66.8,1.0,0,TAU,120,'#8E8A82','#A8A49C');

var stand=tier(ctx,{a0:66*DEG,a1:102*DEG,r0:80.6,y0:0.5,r1:86.9,y1:3.6,tints:['#FFFFFF','#E8EEF4'],front:'#D8D4CC',back:'#7E7A72',outer:'#7E7A72',fill:0.55});
S.ring(80.2,7.2,87.6,6.4,65.5*DEG,102.5*DEG,10,'#4A5058','up');S.ring(80.2,7.05,87.6,6.25,65.5*DEG,102.5*DEG,10,'#5A5E64','down');
for(var k=0;k<=3;k++){var q=polar(80.8,(66+12*k)*DEG);S.beam([q.x,0.5,q.z],[q.x,7.1,q.z],0.14,'#2F5E46');}
scoreboardAt(S,87,-46*DEG,{y:bankY(87)-0.1,w:6,d:3,h:3.2,wall:'#8E8A82',roof:'#4A5058',trim:TR,board:'#14181E',seed:5,score:[212,4,38]});
A_CRAG.trees(ctx,30,function(){
for(var t=0;t<8;t++){var a=rng()*TAU,r=95+rng()*12;if(K.angDist(a,0)<14*DEG||K.angDist(a,PI)<20*DEG)continue;return{a:a,r:r};}
return null;
});
var members=[];
for(var mx= -11;mx<=11.1;mx+=0.75)if(Math.abs(mx)>1.6&&rng()<0.6)members.push({x:mx,y:0.25,z:pz-6.4,yaw:PI});
return members.concat(stand);
}



function clubCity(ctx,bankY){
var S=ctx.S,E=ctx.E,rng=ctx.rng,polar=K.polar,DEG=K.DEG,TAU=K.TAU,PI=K.PI,lit=ctx.time!=='day',pz=88;
S.frame(0,0,pz,PI);E.m.copy(S.m);
S.box(-13,0,-4.5,13,4.2,4.5,'#A4523A','b');
for(var wx= -10.5;wx<=10.6;wx+=3.5)if(Math.abs(wx)>1)(lit?E:S).panel(wx,2.4,4.55,2.2,1.4,0,lit?'#FFD9A0':'#2A3846',0.02);
S.box(-13.3,4.2,-4.8,13.3,4.6,4.8,'#D8D2C4','b');
S.box(-5.5,4.6,-2.5,5.5,7.6,2.5,'#E8E4DA','b');(lit?E:S).box(-5.3,5.4,2.5,5.3,6.9,2.56,lit?'#BFD8FF':'#2A3846','b');
S.box(-6,7.6,-3,6,8.0,3,'#1E3A6E','b');
S.box(-14,0,4.5,-9,1.0,7.5,'#5A5E64','b');S.box(9,0,4.5,14,1.0,7.5,'#5A5E64','b');
S.identity();E.identity();
ctx.signs.push({x:0,y:2.6,z:pz-4.62,yaw:PI,s:0.8,cell:K.CELL.VENUE});
fenceRing(ctx,'chain',77.5,7.5,[[0,300*DEG*77.5]]);
fenceRing(ctx,'chain',66.6,1.8,[[PI,5],[40*DEG,4],[-40*DEG,4]]);

[58,-58,122,-122].forEach(function(d){
var p=polar(96,d*DEG),y=K.yawToCenter(p.x,p.z);
S.frame(p.x,0,p.z,y);S.cyl(0,0,0,0.35,0.22,22,6,'#8A9096',false,false);S.box(-2.4,21.4,-0.3,2.4,23.2,0.3,'#3A3E44','');S.identity();
});

var kids=tier(ctx,{a0: -110*DEG,a1: -76*DEG,r0:80.6,y0:0.45,r1:86.2,y1:3.0,tints:['#C8CED4','#B4BAC0'],front:'#8A9096',back:'#8A9096',backH:1.0,fill:0.5,ends:false});
scoreboardAt(S,87,46*DEG,{y:bankY(87)-0.1,w:7,d:3,h:3.6,wall:'#1E3A6E',roof:'#C62828',trim:'#F4F2EC',board:'#14181E',seed:11,score:[158,7,33]});
return kids;
}



function masts(ctx,angles,r,H,lattice){angles.forEach(function(d){K.floodTower(ctx,d*K.DEG,r,H,lattice,13,7,7,4,1.0);});}
function screenOn(ctx,r,a,y0,w,h,frame,legs){
var S=ctx.S,p=K.polar(r,a),yaw=K.yawToCenter(p.x,p.z);
S.frame(p.x,0,p.z,yaw);
S.box(-w/2-0.6,y0-0.6,-1.2,w/2+0.6,y0+h+0.6,0.2,frame,'b');
if(legs)[-w*0.3,w*0.3].forEach(function(x){S.box(x-0.5,0,-1.0,x+0.5,y0-0.6,0,legs,'b');});
S.identity();
var sv=new THREE.Vector3(0,y0+h/2,0.32).applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
ctx.bigScreen={w:w,h:h,x:p.x+sv.x,y:y0+h/2,z:p.z+sv.z,yaw:yaw};
}




function stadiumCoast(ctx){
var S=ctx.S,E=ctx.E,rng=ctx.rng,polar=K.polar,DEG=K.DEG,TAU=K.TAU,PI=K.PI,lit=ctx.time!=='day',P=A_COAST.pal;
S.jit=0.05;
S.ring(77.9,-0.02,80.7,-0.02,0,TAU,120,P.field,'up');
var A0=122*DEG,A1=238*DEG;
var st=tier(ctx,{a0:A0,a1:A1,r0:80.6,y0:2.2,r1:104,y1:19,tints:A_COAST.tints,front:'#E8E4DA',back:'#D8D4CA',outer:'#E8E4DC',outerR:106,fill:0.25,backH:3});

var seg=36;
for(var i=0;i<seg;i++){
var t0=A0-2*DEG+(A1-A0+4*DEG)*i/seg,t1=A0-2*DEG+(A1-A0+4*DEG)*(i+1)/seg;
var w0=30+5*Math.sin((t0-A0)*4.2),w1=30+5*Math.sin((t1-A0)*4.2);
var a0=polar(84,t0),a1=polar(84,t1),b0=polar(108,t0),b1=polar(108,t1);
S.quadH([a0.x,w0,a0.z],[a1.x,w1,a1.z],[b1.x,w1-4,b1.z],[b0.x,w0-4,b0.z],'#F6F6F2',[0,1,0]);
S.quadH([a0.x,w0-0.5,a0.z],[a1.x,w1-0.5,a1.z],[b1.x,w1-4.5,b1.z],[b0.x,w0-4.5,b0.z],'#8EA4B4',[0,-1,0]);
S.quadH([a0.x,w0-0.5,a0.z],[a1.x,w1-0.5,a1.z],[a1.x,w1,a1.z],[a0.x,w0,a0.z],'#2E8EC8',[-Math.sin((t0+t1)/2),0,Math.cos((t0+t1)/2)]);
if(i%4===0){var c0=polar(106.5,t0),c1=polar(88,t0);S.beam([c0.x,0,c0.z],[c0.x,w0-3.6,c0.z],0.6,'#C8CCD2');S.beam([c0.x,w0-3.6,c0.z],[c1.x,w0-1.2,c1.z],0.3,'#C8CCD2');}
}
(lit?E:S).ring(103.9,19.4,103.9,21.6,160*DEG,200*DEG,8,lit?'#BFD8FF':'#3A5A72','in');
ctx.signs.push({x:0,y:1.0,z:80.5,yaw:PI,s:1.1,cell:K.CELL.VENUE});

var prof=[[80.6,0],[83,0.6],[88,2.2],[93,3.0],[96,3.1],[98.6,0.1]],bankY=null,bankSeats=[];
[[8,120],[-120,-8]].forEach(function(ar){bankY=bank(S,prof,ar[0]*DEG,ar[1]*DEG,Math.round((ar[1]-ar[0])/3),[P.field,P.bank,P.bank2,P.bank,P.bank2]);});
K.wallRing(S,80.6,0,3.6,-8*DEG,8*DEG,4,'#1C2A30','in');S.ring(80.6,3.6,84,3.6,-8*DEG,8*DEG,4,'#1C2A30','up');K.wallRing(S,84,0,3.6,-8*DEG,8*DEG,4,'#1C2A30','out');
[[10,118],[-118,-10]].forEach(function(ar,hi){[83,85.5,88,90.5,93].forEach(function(rr,ri){K.addSeatRow(bankSeats,rr,0,ar[0]*DEG,ar[1]*DEG,0.8,function(a){return rng()>0.5+0.3*Math.sin(a*7+ri+hi);});});});
bankSeats.forEach(function(s){s.y=bankY(Math.sqrt(s.x*s.x+s.z*s.z))-0.3;});
[[14,K.CELL.EXTRA1],[-14,K.CELL.EXTRA2]].forEach(function(sg){var p=polar(80.4,sg[0]*DEG);ctx.signs.push({x:p.x,y:0.15,z:p.z,yaw:K.yawToCenter(p.x,p.z),s:0.7,cell:sg[1]});});

[[44,100],[-44,100],[136,112],[-136,112]].forEach(function(m){K.floodTower(ctx,m[0]*DEG,m[1],48,false,11,6,6,3,0.9);});
screenOn(ctx,95,-64*DEG,8,14,7.6,'#C62828','#F2C230');
ctx.seatGroups.push({seats:st,share:0.62});
ctx.seatGroups.push({seats:bankSeats,share:0.38});
}



function stadiumVeld(ctx){
var S=ctx.S,E=ctx.E,rng=ctx.rng,polar=K.polar,DEG=K.DEG,TAU=K.TAU,PI=K.PI,lit=ctx.time!=='day',P=A_VELD.pal,BR='#A4523A',BR2='#8E4430';
S.jit=0.05;
S.ring(77.9,-0.02,80.7,-0.02,0,TAU,120,'#B08A5E','up');
var seats=[];
[[40,152],[208,320]].forEach(function(ar){
seats=seats.concat(tier(ctx,{a0:ar[0]*DEG,a1:ar[1]*DEG,r0:80.6,y0:1.6,r1:96,y1:11,tints:A_VELD.tints,front:BR,back:BR,outer:BR2,outerR:97,fill:0.3,backH:2.2}));

var n=Math.round((ar[1]-ar[0])/14);
for(var k=0;k<n;k++){
var t0=(ar[0]+(ar[1]-ar[0])*k/n)*DEG,t1=(ar[0]+(ar[1]-ar[0])*(k+1)/n)*DEG,tm=(t0+t1)/2;
var m0=polar(97.5,t0),m1=polar(97.5,t1),f0=polar(83,t0),f1=polar(83,t1),fm=polar(80.5,tm);
var hi=k%2?23:21;
S.beam([m0.x,0,m0.z],[m0.x,25,m0.z],0.45,'#D8DCE0');
S.triH([m0.x,hi,m0.z],[m1.x,k%2?21:23,m1.z],[fm.x,15.5,fm.z],'#F6F2E8',[0,1,0]);
S.triH([m0.x,hi-0.15,m0.z],[fm.x,15.35,fm.z],[m1.x,(k%2?21:23)-0.15,m1.z],'#D8CFC0',[0,-1,0]);
S.beam([fm.x,15.5,fm.z],[f0.x*0.5+f1.x*0.5,11,f0.z*0.5+f1.z*0.5],0.06,'#8A9096');
}
});

K.wallRing(S,80.6,0,3.4,-9*DEG,9*DEG,4,'#2A2420','in');S.ring(80.6,3.4,83.5,3.4,-9*DEG,9*DEG,4,'#2A2420','up');K.wallRing(S,83.5,0,3.4,-9*DEG,9*DEG,4,'#2A2420','out');
var prof=[[80.6,0],[84,0.8],[90,2.2],[94,2.4],[96.5,0.1]],hillY=null,hill=[];
[[9,40],[-40,-9]].forEach(function(ar){hillY=bank(S,prof,ar[0]*DEG,ar[1]*DEG,8,['#B08A5E','#9A8C5A','#A69460','#9A8C5A']);});
[[11,38],[-38,-11]].forEach(function(ar){[83,85.5,88,90.5].forEach(function(rr,ri){K.addSeatRow(hill,rr,0,ar[0]*DEG,ar[1]*DEG,0.8,function(a){return rng()>0.45+0.3*Math.sin(a*9+ri);});});});
hill.forEach(function(s){s.y=hillY(Math.sqrt(s.x*s.x+s.z*s.z))-0.3;});
[37,-37].forEach(function(d){
var p=polar(99,d*DEG),y=K.yawToCenter(p.x,p.z);
S.frame(p.x,0,p.z,y);S.box(-3.5,0,-3.5,3.5,24,3.5,BR,'b');S.box(-3.9,24,-3.9,3.9,25,3.9,'#D8CFC0','b');
for(var y2=3;y2<23;y2+=4)S.panel(0,y2,3.5,1.2,2.2,0,'#2A2420',0.02);
S.identity();
});

var pz=90;
S.frame(0,0,pz,PI);E.m.copy(S.m);
S.box(-20,0,-7,20,12,4,BR,'b');
for(var ax= -17;ax<=17.1;ax+=4.25){S.panel(ax,2.6,4.02,3.0,5.2,0,'#E8DCC4',0.01);S.panel(ax,2.4,4.02,2.2,4.6,0,'#2A2420',0.03);(lit?E:S).panel(ax,8.6,4.02,2.6,2.4,0,lit?'#FFD9A0':'#33475A',0.03);}
S.box(-20.5,12,-7.5,20.5,12.8,4.5,'#D8CFC0','b');
S.slab([-21,13.6,8],[21,13.6,8],[21,15,-8],[-21,15,-8],0.3,'#F6F2E8','#D8CFC0');
S.identity();E.identity();
ctx.signs.push({x:0,y:6.0,z:pz-4.1,yaw:PI,s:1.1,cell:K.CELL.VENUE});
[[5,K.CELL.EXTRA1],[-5,K.CELL.EXTRA2]].forEach(function(sg){var p=polar(80.5,sg[0]*DEG);ctx.signs.push({x:p.x,y:1.6,z:p.z,yaw:K.yawToCenter(p.x,p.z),s:0.75,cell:sg[1]});});
masts(ctx,[52,-52,128,-128],112,56,true);

screenOn(ctx,102,-48*DEG,14.5,13,7,BR,BR2);
ctx.balcony=[-16,-12,-8,-4,4,8,12,16].map(function(x){return{x:x,y:12.8,z:pz-4.2,yaw:PI};});
ctx.seatGroups.push({seats:seats,share:0.8});
ctx.seatGroups.push({seats:hill,share:0.2});
}




function stadiumCrag(ctx){
var S=ctx.S,E=ctx.E,rng=ctx.rng,polar=K.polar,DEG=K.DEG,TAU=K.TAU,PI=K.PI,lit=ctx.time!=='day',ST='#9A958C',ST2='#8A857C',SL='#4A5058';
S.jit=0.05;
S.ring(77.9,-0.02,80.7,-0.02,0,TAU,120,A_CRAG.pal.field,'up');

var G0=52*DEG,G1=128*DEG;
var gs=tier(ctx,{a0:G0,a1:G1,r0:81,y0:3.4,r1:94,y1:15.5,base:0,tints:A_CRAG.tints,front:ST,back:'#6A665E',outer:ST2,outerR:95,fill:0.25,backH:3});
S.ring(80.2,23,96,21,G0-DEG,G1+DEG,20,SL,'up');S.ring(80.2,22.6,96,20.6,G0-DEG,G1+DEG,20,'#3A3E44','down');
K.wallRing(S,80.2,22.4,23.2,G0-DEG,G1+DEG,20,'#E8E4DA','in');
for(var k=0;k<=12;k++){var c=polar(81.4,G0+(G1-G0)*k/12);S.cyl(c.x,3.4,c.z,0.2,0.2,19.2,6,'#2A3A30',false,false);}
var pm=polar(80.4,90*DEG),py=K.yawToCenter(pm.x,pm.z);
S.frame(pm.x,22.4,pm.z,py);
S.tri([-7,0.8,0.1],[7,0.8,0.1],[0,5.6,0.1],ST);S.slab([-7.6,0.6,0.6],[0,6,0.6],[0,6,-3],[-7.6,0.6,-3],0.2,SL,'#3A4048');S.slab([0,6,0.6],[7.6,0.6,0.6],[7.6,0.6,-3],[0,6,-3],0.2,SL,'#3A4048');
clockFace(S,0,2.6,0.12,1.2,11,0);
S.identity();

var tr=tier(ctx,{a0: -128*DEG,a1: -52*DEG,r0:80.6,y0:0.6,r1:90,y1:5,tints:['#C8C4BC','#B8B4AC'],front:ST,back:ST2,outer:ST2,outerR:90.8,fill:0.35,backH:1.4});

var pz=88;
S.frame(0,0,pz,PI);E.m.copy(S.m);
S.box(-18,0,-6,18,10,4,ST,'b');
pitchedRoof(S,18,6,10,4.6,0.4,SL,'#3A4048');gables(S,18,6,10,4.6,ST);
[-11,0,11].forEach(function(gx){
S.box(gx-3,0,4,gx+3,11,5,ST2,'b');S.tri([gx-3.2,11,5.05],[gx+3.2,11,5.05],[gx,14.4,5.05],ST2);
[-1.2,0,1.2].forEach(function(wx){(lit?E:S).window(gx+wx,7.6,5.05,0.8,2.2,0,'#D8D4CC',lit?'#FFD9A0':'#2E3A46');});
});
S.box(-18.4,4.2,4,18.4,4.5,7.4,'#E8E4DA','b');S.box(-18.4,4.5,7.2,18.4,5.4,7.4,'#2A3A30','b');
S.identity();E.identity();
ctx.signs.push({x:0,y:2.4,z:pz-5.1,yaw:PI,s:1.0,cell:K.CELL.VENUE});
ctx.balcony=[-15,-12,-9,-6,-3,3,6,9,12,15].map(function(x){return{x:x,y:4.5,z:pz-6.2,yaw:PI};});

lowWall(S,80.6,1.6,132*DEG,152*DEG,4,ST2,ST);lowWall(S,80.6,1.6,208*DEG,228*DEG,4,ST2,ST);
lowWall(S,84,1.6,9*DEG,50*DEG,10,ST2,ST);lowWall(S,84,1.6,-50*DEG,-9*DEG,10,ST2,ST);
K.wallRing(S,80.6,0,4.2,-9*DEG,9*DEG,4,'#1E2226','in');S.ring(80.6,4.2,83,4.2,-9*DEG,9*DEG,4,'#1E2226','up');K.wallRing(S,83,0,4.2,-9*DEG,9*DEG,4,'#1E2226','out');
var ends=[];
[[10,48],[-48,-10]].forEach(function(ar){onGrass(ends,rng,'intl',ar[0]*DEG,ar[1]*DEG,80.8,83.4,60,-0.3);});
[[134,K.CELL.EXTRA1],[-134,K.CELL.EXTRA2]].forEach(function(sg){var p=polar(80.5,sg[0]*DEG);ctx.signs.push({x:p.x,y:0.25,z:p.z,yaw:K.yawToCenter(p.x,p.z),s:0.75,cell:sg[1]});});

var sb=polar(88,-30*DEG),sy=K.yawToCenter(sb.x,sb.z);
S.frame(sb.x,0,sb.z,sy);
S.box(-8,0,-1.4,8,2.4,0.6,ST,'b');S.box(-8,2.4,-0.6,8,10.2,0.4,'#14181E','b');S.box(-8.4,10.2,-0.9,8.4,11,0.8,ST2,'b');
K.bits.word(S,5,-7.2,8.6,0.45,1.0,'#F4F2EC',3);K.bits.digits(S,'231',-7.2,5.0,0.45,2.6,'#F4F2EC',3);
K.bits.word(S,4,0.6,8.6,0.45,1.0,'#F4F2EC',4);K.bits.digits(S,'6',1.2,5.0,0.45,2.6,'#F4F2EC',4);
K.bits.word(S,5,3.6,8.6,0.45,1.0,'#F4F2EC',5);K.bits.digits(S,'58',3.8,5.0,0.45,2.6,'#F4F2EC',5);
S.identity();
masts(ctx,[36,-36,144,-144],108,52,false);
ctx.seatGroups.push({seats:gs,share:0.45});
ctx.seatGroups.push({seats:tr,share:0.35});
ctx.seatGroups.push({seats:ends,share:0.2});
}




function stadiumCity(ctx){
var S=ctx.S,E=ctx.E,rng=ctx.rng,polar=K.polar,DEG=K.DEG,TAU=K.TAU,PI=K.PI,lit=ctx.time!=='day';
var LED=lit?['#38D6E4','#FF3D7F','#F2C230']:['#1E5AA8','#C62828','#F2C230'];
S.jit=0.05;
S.ring(77.9,-0.02,80.7,-0.02,0,TAU,120,'#6E7276','up');
var DARK=10*DEG,seats=[],i;
var tiers=[{r0:80.6,y0:2.4,r1:94,y1:12.4},{r0:95.6,y0:15.6,r1:106,y1:26},{r0:107.6,y0:29.2,r1:117,y1:40}];
tiers.forEach(function(T,ti){
var e0=ti?36*DEG:DARK;
seats=seats.concat(tier(ctx,{a0:e0,a1:TAU-e0,r0:T.r0,y0:T.y0,r1:T.r1,y1:T.y1,base:ti?T.y0-3.2:0,tints:A_CITY.tints,front:ti?'#2A2E36':'#D8DCE0',back:'#3A3E46',outer:'#4A4E56',outerR:ti===2?120:T.r1+1.6,fill:0.3+ti*0.08,backH:3.2,ends:ti>0,endCol:'#3A3E46'}));

if(!ti)K.deckQuads(ctx.D,T.r0,T.y0,T.r1,T.y1,-DARK,DARK,4,0.9,16,'#1A1C22','#141618',4);

for(i=0;i<24;i++){var b0=e0+(TAU-2*e0)*(i+0.04)/24,b1=e0+(TAU-2*e0)*(i+0.96)/24;(lit?E:S).ring(T.r0-0.04,T.y0-1.6,T.r0-0.04,T.y0-0.5,b0,b1,2,LED[(i+ti)%3],'in');}
});
K.wallRing(S,80.6,0,2.4,-DARK,DARK,4,'#14181E','in');
K.wallRing(S,94,12.4,15.6,-DARK,DARK,4,'#14181E','in');K.wallRing(S,95.6,0,15.6,-DARK,DARK,4,'#14181E','out');S.ring(94,15.6,95.6,15.6,-DARK,DARK,4,'#14181E','up');


function roofY(a){return 30+17*(1-Math.cos(a))/2;}
for(i=0;i<72;i++){
var t0=i/72*TAU,t1=(i+1)/72*TAU,y0=roofY(t0),y1=roofY(t1),p0=polar(86,t0),p1=polar(86,t1),q0=polar(121,t0),q1=polar(121,t1);
S.quadH([p0.x,y0,p0.z],[p1.x,y1,p1.z],[q1.x,y1-3,q1.z],[q0.x,y0-3,q0.z],'#D8DCE0',[0,1,0]);
S.quadH([p0.x,y0-0.8,p0.z],[p1.x,y1-0.8,p1.z],[q1.x,y1-3.8,q1.z],[q0.x,y0-3.8,q0.z],'#6A7078',[0,-1,0]);
(lit?E:S).quadH([p0.x,y0-1.4,p0.z],[p1.x,y1-1.4,p1.z],[p1.x,y1-0.1,p1.z],[p0.x,y0-0.1,p0.z],lit?'#BFE8FF':'#9AA4AE',[-Math.sin((t0+t1)/2),0,Math.cos((t0+t1)/2)]);
}
for(i=0;i<16;i++){var ca=(i+0.5)/16*TAU,c0=polar(121.4,ca),c1=polar(90,ca),ry=roofY(ca);S.beam([c0.x,0,c0.z],[c0.x,ry+4,c0.z],0.7,'#B8BEC6');S.beam([c0.x,ry+4,c0.z],[c1.x,ry-0.2,c1.z],0.35,'#B8BEC6');}
masts(ctx,[30,-30,150,-150],124,66,false);

screenOn(ctx,104,128*DEG,30,18,9.6,'#101218',null);
var tw=polar(104,-128*DEG),twy=K.yawToCenter(tw.x,tw.z);
S.frame(tw.x,0,tw.z,twy);S.box(-9.6,29.4,-1.2,9.6,40.2,0.2,'#101218','b');S.identity();
E.frame(tw.x,0,tw.z,twy);E.panel(0,34.8,0.25,18,9.6,0,lit?'#1A3A6E':'#14264A',0.01);E.identity();
ctx.signs.push({x:0,y:0.6,z:80.5,yaw:PI,s:1.1,cell:K.CELL.VENUE});
[[18,K.CELL.EXTRA1],[-18,K.CELL.EXTRA2]].forEach(function(sg){var p=polar(80.5,sg[0]*DEG);ctx.signs.push({x:p.x,y:0.6,z:p.z,yaw:K.yawToCenter(p.x,p.z),s:0.75,cell:sg[1]});});
ctx.seatGroups.push({seats:seats,share:1});
}



function treesOf(key,name,geo,cols,sMin,sMax){
return function(ctx,n,pick){
var list=key==='oak'||key==='pine'?(ctx.inst[key]||(ctx.inst[key]=[])):ctx.propKind(key,name,geo);
for(var i=0;i<n;i++){
var p=pick();if(!p)continue;
var q=K.polar(p.r,p.a);
list.push({x:q.x,y:p.y||0,z:q.z,yaw:ctx.rng()*K.TAU,s:sMin+ctx.rng()*(sMax-sMin),color:cols[i%cols.length]});
}
return list;
};
}




function coast(ctx,L){
var S=ctx.S,E=ctx.E,G=ctx.G,rng=ctx.rng,polar=K.polar,DEG=K.DEG,TAU=K.TAU,PI=K.PI,lit=ctx.time!=='day',i,k;
var SEA0= -74*DEG,SEA1=78*DEG,r0=L.rIn,keep=ctx.detail.propDensity;
function shore(a){return 136+6*Math.sin(a*3+0.4)+3*Math.sin(a*7+1.1);}
S.jit=0.06;
for(i=0;i<60;i++){
var t0=SEA0+(SEA1-SEA0)*i/60,t1=SEA0+(SEA1-SEA0)*(i+1)/60;
var a0=polar(r0,t0),a1=polar(r0,t1),b0=polar(r0+5,t0),b1=polar(r0+5,t1),w0=polar(shore(t0),t0),w1=polar(shore(t1),t1);
S.quadH([a0.x,0.03,a0.z],[a1.x,0.03,a1.z],[b1.x,0.03,b1.z],[b0.x,0.03,b0.z],'#CFC8B8',[0,1,0]);
S.quadH([b0.x,0.03,b0.z],[b1.x,0.03,b1.z],[w1.x,-0.22,w1.z],[w0.x,-0.22,w0.z],['#EBDDB0','#EBDDB0','#D6C08C','#D6C08C'],[0,1,0]);
}
groundRing(S,r0,760,'#64984C','#5A8A46',SEA1,SEA0+TAU,50);
K.water(ctx,{r0:130,r1:900,a0:SEA0-0.03,a1:SEA1+0.03,seg:60,shore:shore,y: -0.22,
shallow:'#58C8CE',deep:'#1E7AB4',far:'#2A6AA2',glint:'#FFFFFF',glintAmt:lit?0.12:0.3,foam:'#F4FBFB'});
for(i=0;i<2;i++)for(k=0;k<30;k++){
var wa=SEA0+0.1+(SEA1-SEA0-0.2)*(k+rng()*0.6)/30,wr=shore(wa)+8+i*9+rng()*2;
var wb=wa+(2+rng()*3)/wr,q0=polar(wr,wa),q1=polar(wr,wb),q2=polar(wr+0.9,wb),q3=polar(wr+0.9,wa);
S.quadH([q0.x,-0.15,q0.z],[q1.x,-0.15,q1.z],[q2.x,-0.15,q2.z],[q3.x,-0.15,q3.z],'#E8F6F6',[0,1,0]);
}

K.mountains(S,{r0:250,r1:560,a0:54*DEG,a1:100*DEG,seg:12,h:function(a){return 26+16*Math.sin((a-54*DEG)/(46*DEG)*PI);},
rock:'#7A6E5A',rockDark:'#66604E',grass:'#5E8E46',seed:21});
var ico=new THREE.IcosahedronGeometry(1,0),lh=polar(196,58*DEG);
[[0,3,0,15,9],[9,1,5,9,6],[-8,1,-6,10,5],[4,0,-10,7,4]].forEach(function(b){
S.geo(ico,function(nx,ny){return ny>0.4?'#8A8272':ny> -0.2?'#6E6658':'#544E44';},rotM(b[0]*0.1,b[1],b[2]*0.1,lh.x+b[0],b[1],lh.z+b[2],b[3],b[4],b[3]));
});
S.frame(lh.x,9,lh.z,K.yawToCenter(lh.x,lh.z));E.m.copy(S.m);
var bands=['#F6F4EE','#C8322E','#F6F4EE','#C8322E','#F6F4EE'];
for(k=0;k<5;k++)S.cyl(0,k*5,0,3.3-k*0.2,3.1-k*0.2,5,10,bands[k],false,false);
S.cyl(0,25,0,3.6,3.6,0.5,10,'#2A2E34',true,true);
(lit?E:S).cyl(0,25.5,0,2.1,2.1,2.8,8,lit?'#FFE9A8':'#9EC4D8',false,false);
S.cyl(0,28.3,0,2.5,0.2,2.2,8,'#C8322E',false,false);
S.box(4,-3,-3,11,1.4,3,'#F2EEE4','b');S.slab([3.6,1.3,3.6],[11.4,1.3,3.6],[11.4,3.2,0],[3.6,3.2,0],0.12,'#C8322E','#A0281E');
S.slab([11.4,1.3,-3.6],[3.6,1.3,-3.6],[3.6,3.2,0],[11.4,3.2,0],0.12,'#C8322E','#A0281E');
S.identity();E.identity();
if(lit)G.add(lh.x,36.5,lh.z,14,'#FFE4A0',0.55);

K.mountains(S,{r0:175,r1:430,a0: -102*DEG,a1: -62*DEG,seg:10,h:function(a){return 18+12*Math.sin((a+102*DEG)/(40*DEG)*PI);},
rock:'#6E6650',rockDark:'#5A5444',grass:'#4E7A3E',seed:23});
var pine=ctx.inst.pine||(ctx.inst.pine=[]);
for(i=0;i<14;i++){var hp=polar(205+rng()*60,(-96+rng()*30)*DEG);pine.push({x:hp.x,y:10+rng()*8,z:hp.z,yaw:rng()*TAU,s:2.2+rng()*0.8,color:'#2F5E36'});}
for(i=0;i<5;i++){
var ra=(-40+i*19+rng()*6)*DEG,rq=polar(shore(ra)+14+rng()*30,ra),rs=2+rng()*3;
S.geo(ico,function(nx,ny){return ny>0.3?'#7E7466':'#5A5248';},rotM(rng(),rng()*3,rng(),rq.x,0,rq.z,rs*1.4,rs,rs*1.2));
}
ico.dispose();
var boatGeo=K.areaProps&&K.areaProps.boat;
if(boatGeo){
var boats=ctx.propKind('boat','boats',boatGeo,'keep');
[[-6,300,1.8],[21,380,2.2],[-34,260,1.6],[42,240,1.7],[8,520,2.4]].forEach(function(b){
var bq=polar(b[1],b[0]*DEG);boats.push({x:bq.x,y: -0.3,z:bq.z,yaw:rng()*TAU,s:b[2],color:['#F4F2EC','#D32F2F','#1E5AA8','#F9D23C'][Math.floor(rng()*4)]});
});
}

for(i=0;i<18;i++){
var pa=SEA0+(SEA1-SEA0)*(i+0.5)/18;if(K.angDist(pa,0)<14*DEG)continue;
if(L.level==='intl'&&K.angDist(pa,0)>20*DEG)continue;
var pq=polar(r0+3.2+(L.level==='intl'?22:0),pa);pine.push({x:pq.x,y:0,z:pq.z,yaw:rng()*TAU,s:1.5+rng()*0.4,color:['#2F5E36','#28522F','#35663C'][i%3]});
}
var palmGeo=K.areaProps&&K.areaProps.palm;
if(palmGeo){
var palms=ctx.propKind('palm','palms',palmGeo);
for(i=0;i<16;i++){var la=SEA1+0.08+rng()*(TAU-(SEA1-SEA0)-0.16),lq=polar(L.rFree+2+rng()*10,la);palms.push({x:lq.x,y:0,z:lq.z,yaw:rng()*TAU,s:0.9+rng()*0.3,color:['#4E9A3E','#3F8A36','#5DAA47'][i%3]});}
}
var hA=ctx.inst.houseA||(ctx.inst.houseA=[]),hB=ctx.inst.houseB||(ctx.inst.houseB=[]);
var houseCols=['#F4F0E6','#EADBC0','#D8E4EC','#F2D8C8','#E6E8D8','#F8F4EC'];
for(i=0;i<46;i++){
var ha=(102+rng()*156)*DEG,hr=Math.max(L.rFree+18,150)+rng()*120,hq=polar(hr,ha);
if(((i*0.6180339887+0.37)%1)>=keep)continue;
(i%2?hA:hB).push({x:hq.x,y:0,z:hq.z,yaw:K.yawToCenter(hq.x,hq.z)+(rng()-0.5)*0.6,s:1,color:houseCols[i%houseCols.length]});
}
K.mountains(S,{r0:430,r1:780,a0:96*DEG,a1:264*DEG,seg:26,h:function(a){return 46+18*Math.sin(a*3+0.6)+9*Math.sin(a*8);},
rock:'#5E7A50',rockDark:'#4E6A44',grass:'#5A8A46',seed:25});
}



function veld(ctx,L){
var S=ctx.S,rng=ctx.rng,polar=K.polar,DEG=K.DEG,TAU=K.TAU,PI=K.PI,i,k;
S.jit=0.07;
groundRing(S,L.rIn,170,'#B98652','#BE8A56',0,TAU,60);
groundRing(S,170,760,'#BE8A56','#C8A070',0,TAU,40);

var RB0= -98*DEG,RB1= -24*DEG;
function riverR(a){return 186+12*Math.sin(a*4+0.6);}
for(i=0;i<18;i++){
var t0=RB0+(RB1-RB0)*i/18,t1=RB0+(RB1-RB0)*(i+1)/18;
var p0=polar(riverR(t0)-7,t0),p1=polar(riverR(t1)-7,t1),q0=polar(riverR(t0)+7,t0),q1=polar(riverR(t1)+7,t1);
S.quadH([p0.x,0.03,p0.z],[p1.x,0.03,p1.z],[q1.x,0.03,q1.z],[q0.x,0.03,q0.z],'#E4D2A6',[0,1,0]);
}

var mesaCols=['#BC8C62','#A8684A','#8C4E36','#9E5A3E','#C89E70','#B89472','#B89070'];
ridge(S,-20*DEG,20*DEG,12,[[600,0,mesaCols[0]],[640,15,mesaCols[1]],[648,33,mesaCols[2]],[654,48,mesaCols[3]],[660,52,mesaCols[4]],[770,53,mesaCols[5]],[840,0,mesaCols[6]]],
function(t){var e=Math.min(t,1-t)/0.18;return e>=1?1:Math.max(0.12,e*e*(3-2*e));});
K.mountains(S,{r0:560,r1:900,a0:30*DEG,a1:330*DEG,seg:36,h:function(a){return 22+9*Math.sin(a*4+1.2)+6*Math.sin(a*11);},
rock:'#A88464',rockDark:'#94705A',grass:'#B4986A',seed:31});
var ico=new THREE.IcosahedronGeometry(1,0);
[[72,236],[-128,252]].forEach(function(kp){
var ka=kp[0]*DEG;
for(k=0;k<16;k++){
var tt=rng(),q=polar(kp[1]+(rng()-0.5)*36,ka+(tt-0.5)*0.16),sz=3+rng()*4+Math.sin(tt*PI)*5;
S.geo(ico,function(nx,ny){return ny>0.45?'#C4A88E':ny> -0.2?'#A68C76':'#7E6A5A';},rotM(rng()*3,rng()*3,rng()*3,q.x,sz*(0.25+Math.sin(tt*PI)*0.7),q.z,sz,sz*0.75,sz));
}
});
for(i=0;i<36;i++){
var sa=rng()*TAU,sr=L.rFree+4+rng()*140,sq=polar(sr,sa),ss=0.7+rng()*1.1;
if(K.angDist(sa,0)<6*DEG)continue;
S.geo(ico,function(nx,ny){return ny>0.2?'#7E8A50':'#626E3E';},rotM(0,rng()*3,0,sq.x,ss*0.35,sq.z,ss,ss*0.7,ss));
}
ico.dispose();

var wp=polar(Math.max(150,L.rFree+30),26*DEG),wyaw=K.yawToCenter(wp.x,wp.z);
S.frame(wp.x,0,wp.z,wyaw);S.jit=0.02;
var STEEL='#8A8E92';
[[1,1],[-1,1],[-1,-1],[1,-1]].forEach(function(c){S.beam([c[0]*2.2,0,c[1]*2.2],[c[0]*0.5,13,c[1]*0.5],0.16,STEEL);});
[4,8,11].forEach(function(y){var w=2.2-1.7*y/13;S.box(-w,y-0.06,-w,w,y+0.06,w,STEEL,'b');});
S.box(-0.7,13,-0.7,0.7,13.4,0.7,'#6E7276','');
S.cyl(0,13.2,0.9,0.35,0.35,0.6,6,'#5A5E62',true,true);
for(k=0;k<16;k++){
var ba=k/16*TAU,bb=ba+0.24,R0=0.5,R1=3.0,cy=14.6;
S.triH([Math.sin(ba)*R0,cy+Math.cos(ba)*R0,1.25],[Math.sin(ba)*R1,cy+Math.cos(ba)*R1,1.3],[Math.sin(bb)*R1,cy+Math.cos(bb)*R1,1.3],'#D8DCDE',[0,0,1]);
S.triH([Math.sin(ba)*R0,cy+Math.cos(ba)*R0,1.2],[Math.sin(bb)*R1,cy+Math.cos(bb)*R1,1.25],[Math.sin(ba)*R1,cy+Math.cos(ba)*R1,1.25],'#B8BCBE',[0,0,-1]);
}
S.beam([0,14.6,0.9],[0,14.6,-3.4],0.12,STEEL);
S.quadH([0,13.6,-2.4],[0,13.6,-4.4],[0,15.8,-4.4],[0,15.4,-2.4],'#C8322E',[1,0,0]);
S.quadH([0,13.6,-4.4],[0,13.6,-2.4],[0,15.4,-2.4],[0,15.8,-4.4],'#C8322E',[-1,0,0]);
S.cyl(7,0,-3,4.4,4.4,1.9,12,'#9AA0A4',false,false);
S.cyl(7,0,-3,4.2,4.2,1.7,12,'#5E7880',true,false);
S.box(-4.5,0,2.6,1.5,0.7,3.6,'#7A7E80','b');
S.identity();S.jit=0.07;
var herd=K.animals(ctx),wc=Math.cos(wyaw),ws=Math.sin(wyaw);
[[-2.5,6.5,0.4,'#8A4E2E'],[0.5,7.4,-0.3,'#F2EEE6'],[3.2,6.2,2.6,'#3A2A22'],[-6.5,9.5,1.2,'#A0603A']].forEach(function(c,ci){
herd.cow(wp.x+wc*c[0]+ws*c[1],wp.z-ws*c[0]+wc*c[1],wyaw+PI+c[2],1.05,c[3],ci*1.7);
});

A_VELD.trees(ctx,46,function(){
for(var tries=0;tries<8;tries++){
var a=rng()*TAU,near=rng()<0.4,r=near?L.rFree+1+rng()*12:140+rng()*280;
if(K.angDist(a,0)<(near?L.hero:9)*DEG)continue;
if(K.angDist(a,26*DEG)<5*DEG&&r>140&&r<175)continue;
return{a:a,r:r};
}
return null;
});
var riverTrees=ctx.propKind('acacia','camel-thorns',acaciaGeo);
for(i=0;i<9;i++){var ra=RB0+(RB1-RB0)*(i+0.5)/9,rq=polar(riverR(ra)+(i%2?10: -10),ra);riverTrees.push({x:rq.x,y:0,z:rq.z,yaw:rng()*TAU,s:1.2+rng()*0.4,color:'#5E7A3A'});}
}



function crag(ctx,L){
var S=ctx.S,E=ctx.E,rng=ctx.rng,polar=K.polar,DEG=K.DEG,TAU=K.TAU,PI=K.PI,lit=ctx.time!=='day',keep=ctx.detail.propDensity,i,k;
S.jit=0.07;
groundRing(S,L.rIn,760,'#5C8848','#557E46',0,TAU,60);

var RC=['#5A6A44','#4E5A40','#3E3C3E','#4A4646','#5E7448','#566C44','#4E6440'];
var f=function(t){var e=Math.min(t,1-t)/0.22;return e>=1?1:Math.max(0.1,e*e*(3-2*e));};
ridge(S,-15*DEG,15*DEG,12,[[280,0,RC[0]],[298,16,RC[1]],[304,44,RC[2]],[310,54,RC[3]],[318,56,RC[4]],[372,57,RC[5]],[470,0,RC[6]]],f);
var oico=new THREE.IcosahedronGeometry(1,0);
for(k=0;k<16;k++){
var oa=(-11+22*(k+rng()*0.6)/16)*DEG,oy=6+rng()*38,orr=(oy<16?280+oy*18/16:298+(oy-16)*6/28)-1.2,os=2.6+rng()*3.6,oq=polar(orr,oa);
S.geo(oico,function(nx,ny){return ny>0.4?'#5E5A56':ny> -0.2?'#4A4644':'#363434';},rotM(rng(),rng()*3,rng(),oq.x,oy*f(0.5+oa/(30*DEG)),oq.z,os*1.5,os,os));
}
oico.dispose();

var CY=56,cz= -340,ST='#8E8A82',ST2='#7A766E',SL='#4A5058';
S.frame(0,CY-1.2,cz,0);E.m.copy(S.m);S.jit=0.03;
S.box(-30,0,11.5,30,10,13.5,ST,'b');S.box(-30,0,-13.5,30,10,-11.5,ST2,'b');
S.box(-30,0,-13.5,-28,10,13.5,ST2,'b');S.box(28,0,-13.5,30,10,13.5,ST2,'b');
for(var cx= -29;cx<=28.1;cx+=2.2)S.box(cx,10,11.6,cx+1.1,11.3,13.5,ST,'b');
[[-29,-12.5],[29,-12.5],[-29,12.5],[29,12.5]].forEach(function(c){S.cyl(c[0],0,c[1],3.6,3.3,16,8,ST2,false,false);S.cyl(c[0],16,c[1],4.1,0.1,6.5,8,SL,false,false);});
S.box(-9,0,-8,9,25,6,ST,'b');S.box(-9.4,25,-8.4,9.4,25.5,6.4,ST2,'b');
for(cx= -9;cx<=8.1;cx+=2.25)S.box(cx,25.5,5.2,cx+1.1,26.8,6.4,ST,'b');
S.box(-5,0,13.5,5,13,16.5,ST,'b');S.panel(0,3.2,16.5,3.2,6.0,0,'#2A2624',0.03);
[[-4,18],[4,18],[-4,12],[4,12]].forEach(function(w){(lit?E:S).panel(w[0],w[1],6.0,1.2,2.0,0,lit?'#FFD49A':'#2E3238',0.03);});
S.identity();E.identity();
K.flag(S,0,CY+24.3,cz+0.6,PI/2,7,3.2,'#1E4FA0','#FFFFFF');

var TOWN=['#8E8A84','#9A948C','#7E7A76','#A49C90','#888078'];
var mainRng=S.rng;S.rng=TC.Util.makeRng(TC.Util.hashString('crag-town'));
for(i=0;i<34;i++){
var ta=(18+(i%17)*5.6+rng()*2)*DEG,tr=Math.max(L.rFree+22,140)+(i<17?0:34)+rng()*16;
var tw=16+rng()*10,th=12+rng()*7,td=11,col=TOWN[i%TOWN.length];
if(K.angDist(ta,0)>=20*DEG&&((i*0.6180339887+0.37)%1)>=keep)continue;
var tp=polar(tr,ta),tyaw=K.yawToCenter(tp.x,tp.z);
S.frame(tp.x,0,tp.z,tyaw);E.m.copy(S.m);
S.box(-tw/2,0,-td/2,tw/2,th,td/2,col,'b');
pitchedRoof(S,tw/2,td/2,th,3.2,0.3,SL,'#3A4048');gables(S,tw/2,td/2,th,3.2,col);
[-tw/2+2,tw/2-2].forEach(function(x){S.box(x-0.9,th+1.2,-0.6,x+0.9,th+5.0,0.6,col,'b');});
for(var fy=2.4;fy<th-1.5;fy+=3.2)for(var fx2= -tw/2+1.6;fx2<tw/2-1.2;fx2+=2.8){
var hv=TC.Util.hashString(i+':'+fy+':'+fx2)%100;
if(lit&&hv<30)E.quad([fx2,fy,td/2+0.05],[fx2+1.2,fy,td/2+0.05],[fx2+1.2,fy+1.6,td/2+0.05],[fx2,fy+1.6,td/2+0.05],'#FFD08A');
else if(hv<70)S.quad([fx2,fy,td/2+0.05],[fx2+1.2,fy,td/2+0.05],[fx2+1.2,fy+1.6,td/2+0.05],[fx2,fy+1.6,td/2+0.05],'#3A3E44');
}
S.identity();E.identity();
}
S.rng=mainRng;

var chp=polar(Math.max(L.rFree+60,200),-46*DEG);
S.frame(chp.x,0,chp.z,K.yawToCenter(chp.x,chp.z));
S.box(-7,0,-12,7,10,6,ST,'b');pitchedRoof(S,7,9,10,5,0.4,SL,'#3A4048');
S.box(-3.6,0,6,3.6,24,12,ST2,'b');S.cyl(0,24,9,3.6,0.15,20,8,SL,false,false);
clockFace(S,0,20,12,1.4,4,15);
S.identity();
var FA0= -84*DEG,FA1= -22*DEG,fr0=L.rFree+6,fr1=fr0+46;
groundRing(S,fr0,fr1,'#6A9A52','#64944E',FA0,FA1,10,0.03);
for(k=0;k<24;k++){
var wa0=FA0+(FA1-FA0)*k/24,wa1=FA0+(FA1-FA0)*(k+1)/24,wq0=polar(fr0-0.5,wa0),wq1=polar(fr0-0.5,wa1),wyaw=K.yawToCenter((wq0.x+wq1.x)/2,(wq0.z+wq1.z)/2);
S.frame((wq0.x+wq1.x)/2,0,(wq0.z+wq1.z)/2,wyaw);
var half=Math.sqrt((wq1.x-wq0.x)*(wq1.x-wq0.x)+(wq1.z-wq0.z)*(wq1.z-wq0.z))/2+0.05;
S.box(-half,0,-0.35,half,1.1+(k%3)*0.06,0.35,k%2?'#8A867E':'#7E7A72','b');
S.identity();
}
var sheep=ctx.propKind('sheep','sheep',sheepGeo);
for(i=0;i<16;i++){var sa=FA0+0.05+rng()*(FA1-FA0-0.1),sq=polar(fr0+4+rng()*(fr1-fr0-8),sa);sheep.push({x:sq.x,y:0.03,z:sq.z,yaw:rng()*TAU,s:1+rng()*0.15,color:['#F2EEE4','#E8E2D4','#F6F2EA'][i%3]});}
var herd=K.animals(ctx);
[[-30,0.3],[-36,0.8],[-58,0.5]].forEach(function(c,ci){var q=polar(fr0+12+ci*7,c[0]*DEG);herd.cow(q.x,q.z,rng()*TAU,1.0,ci%2?'#A0582E':'#8A4A26',ci*2.1);});

K.mountains(S,{r0:470,r1:840,a0:40*DEG,a1:320*DEG,seg:34,h:function(a){return 52+26*Math.sin(a*3+0.4)+12*Math.sin(a*7+1.2);},
rock:'#5E6E58',rockDark:'#4E5C4A',grass:'#4E7A40',seed:41});
K.mountains(S,{r0:640,r1:960,a0: -40*DEG,a1:40*DEG,seg:12,h:function(a){return 34+12*Math.sin(a*9);},
rock:'#6A7A70',rockDark:'#5A6A60',grass:'#5A7A50',seed:43});
A_CRAG.trees(ctx,30,function(){
for(var tries=0;tries<8;tries++){
var a=rng()*TAU,r=L.rFree+1+rng()*14;
if(K.angDist(a,0)<L.hero*DEG||inArc(a,FA0,FA1))continue;
return{a:a,r:r};
}
return null;
});
}



function city(ctx,L){
var S=ctx.S,E=ctx.E,G=ctx.G,rng=ctx.rng,polar=K.polar,DEG=K.DEG,TAU=K.TAU,PI=K.PI,lit=ctx.time!=='day',keep=ctx.detail.propDensity,i,k;
S.jit=0.05;
groundRing(S,L.rIn,200,'#6C7074','#62666A',0,TAU,60);
groundRing(S,200,760,'#5A5E62','#54585C',0,TAU,40);
if(L.level!=='intl'){
groundRing(S,L.rIn,L.rIn+16,'#5E9448','#5A8E46',0,TAU,60,0.02);
}


var TOWERS=[[-6,540,34,196,'needle'],[11,470,30,168,'deco'],[-19,430,26,128,'glass'],[24,520,28,140,'glass'],
[2,640,30,120,'slab'],[-30,600,24,104,'slab'],[33,420,22,96,'glass'],[-13,700,26,150,'glass'],[17,690,24,132,'slab'],
[-38,470,22,84,'deco'],[42,600,26,110,'glass'],[6,400,20,74,'slab']];
var GLASS=lit?'#1A2436':'#3E5A78',GLASS2=lit?'#141C2A':'#4E6C8A',STONE=lit?'#5A564E':'#C8BCA4',SLAB=lit?'#3A3E46':'#9AA0A8';
function bandsOn(B,w,h,d,y0,col,seed){
for(var y=y0;y<h-3;y+=4.2){
for(var s=0;s<3;s++){
var x0= -w/2+1+s*(w-2)/3,x1=x0+(w-2)/3-0.6,on=((seed*31+Math.round(y)*7+s*13)%10)<5;
if(lit&&on)E.quad([x0,y,d/2+0.06],[x1,y,d/2+0.06],[x1,y+1.8,d/2+0.06],[x0,y+1.8,d/2+0.06],((seed+s)%4)?'#FFD48A':'#CFE2FF');
else if(!lit)B.quad([x0,y,d/2+0.06],[x1,y,d/2+0.06],[x1,y+1.8,d/2+0.06],[x0,y+1.8,d/2+0.06],col);
}
}
}
TOWERS.forEach(function(t,ti){
var p=polar(t[1],t[0]*DEG),yaw=K.yawToCenter(p.x,p.z),w=t[2],h=t[3],d=w*0.8,st=t[4];
S.frame(p.x,0,p.z,yaw);E.m.copy(S.m);
if(st==='deco'){
S.box(-w/2,0,-d/2,w/2,h*0.62,d/2,STONE,'b');
S.box(-w*0.36,h*0.62,-d*0.36,w*0.36,h*0.8,d*0.36,STONE,'b');
S.box(-w*0.22,h*0.8,-d*0.22,w*0.22,h*0.92,d*0.22,STONE,'b');
S.cyl(0,h*0.92,0,w*0.16,0.2,h*0.2,8,STONE,false,false);
bandsOn(S,w,h*0.62,d,5,lit?'#2A2E36':'#7A8A9A',ti);
}else if(st==='needle'){
S.box(-w/2,0,-d/2,w/2,h*0.78,d/2,GLASS,'b');
S.box(-w*0.38,h*0.78,-d*0.38,w*0.38,h*0.9,d*0.38,GLASS2,'b');
S.box(-w*0.24,h*0.9,-d*0.24,w*0.24,h,d*0.24,GLASS,'b');
S.cyl(0,h,0,1.2,0.3,44,6,'#B8BCC2',false,false);
bandsOn(S,w,h*0.78,d,4,'#7EA0C4',ti);
}else if(st==='glass'){
S.box(-w/2,0,-d/2,w/2,h,d/2,ti%2?GLASS:GLASS2,'b');
S.box(-w/2-0.3,h,-d/2-0.3,w/2+0.3,h+2.4,d/2+0.3,'#2A3038','b');
bandsOn(S,w,h,d,4,'#7EA0C4',ti);
}else{
S.box(-w/2,0,-d/2,w/2,h,d/2,SLAB,'b');
S.box(-w*0.3,h,-d*0.3,w*0.3,h+5,d*0.3,SLAB,'b');
bandsOn(S,w,h,d,4,lit?'#2A2E36':'#5A6878',ti);
}
S.identity();E.identity();
var top=st==='needle'?h+44:st==='deco'?h*1.12:h+4;
E.frame(p.x,0,p.z,yaw);E.box(-0.5,top,-0.5,0.5,top+1,0.5,'#FF3020');E.identity();
if(lit)G.add(p.x,top+0.5,p.z,6,'#FF3020',0.7);
});

K.skyline(ctx,Math.max(L.rFree+50,190),420,58,16,52,lit?['#3A3644','#423C48','#34303C']:['#B8AE9C','#A8A090','#C4BAA8','#9AA0A6'],lit?0.14:0,
function(a){return K.angDist(a,0)<6*DEG;});
var tanks=ctx.propKind('watertank','water-tanks',waterTankGeo);
var BLK=lit?['#4A4448','#3E3A40']:['#B07A5E','#9A6A52','#C08A6A','#A88068'];
var mainRng=S.rng;S.rng=TC.Util.makeRng(TC.Util.hashString('highrise-blocks'));
for(i=0;i<20;i++){
var ba=((i%2?1: -1)*(40+(i>>1)*11+rng()*4))*DEG,br=Math.max(L.rFree+24,140)+rng()*20,bw=18+rng()*8,bh=18+rng()*14,bd=14;
if(((i*0.6180339887+0.37)%1)>=keep)continue;
var bp=polar(br,ba),byaw=K.yawToCenter(bp.x,bp.z);
S.frame(bp.x,0,bp.z,byaw);E.m.copy(S.m);
S.box(-bw/2,0,-bd/2,bw/2,bh,bd/2,BLK[i%BLK.length],'b');
S.box(-bw/2-0.2,bh,-bd/2-0.2,bw/2+0.2,bh+0.8,bd/2+0.2,'#5A5250','b');
for(var fy=3;fy<bh-2;fy+=3.4)for(var fx= -bw/2+1.5;fx<bw/2-1.2;fx+=3){
var hv=TC.Util.hashString('w'+i+':'+fy+':'+fx)%100;
if(lit&&hv<38)E.quad([fx,fy,bd/2+0.05],[fx+1.4,fy,bd/2+0.05],[fx+1.4,fy+1.7,bd/2+0.05],[fx,fy+1.7,bd/2+0.05],hv<30?'#FFCF7A':'#BFD8FF');
else if(!lit&&hv<60)S.quad([fx,fy,bd/2+0.05],[fx+1.4,fy,bd/2+0.05],[fx+1.4,fy+1.7,bd/2+0.05],[fx,fy+1.7,bd/2+0.05],'#3A4652');
}
S.identity();E.identity();
if(i%3!==1){var tq=new THREE.Vector3(bw*0.2,bh+0.8,-bd*0.15).applyAxisAngle(new THREE.Vector3(0,1,0),byaw);tanks.push({x:bp.x+tq.x,y:tq.y,z:bp.z+tq.z,yaw:rng()*TAU,s:1,color:['#8A6A4A','#7A5C40','#9A7A58'][i%3]});}
}
S.rng=mainRng;

if(L.level!=='intl')A_CITY.trees(ctx,30,function(){
for(var tries=0;tries<8;tries++){var a=rng()*TAU,r=L.rFree+1+rng()*12;if(K.angDist(a,0)<L.hero*DEG)continue;return{a:a,r:r};}
return null;
});
}


function cityExtras(ctx,L){
if(L.level!=='school')return;
var S=ctx.S,polar=K.polar,DEG=K.DEG,F0= -128*DEG,F1=128*DEG,i;
for(i=0;i<=44;i++){
var p=polar(109,F0+(F1-F0)*i/44);
S.box(p.x-0.05,0,p.z-0.05,p.x+0.05,2.6,p.z+0.05,'#7A8088','b');
}
[[1.25,1.31],[2.48,2.56]].forEach(function(y){S.ring(109,y[0],109,y[1],F0,F1,44,'#8A9098','in');S.ring(109.04,y[0],109.04,y[1],F0,F1,44,'#8A9098','out');});
var cp=polar(121,-96*DEG),yaw=K.yawToCenter(cp.x,cp.z);
S.frame(cp.x,0,cp.z,yaw);
S.quadH([-14,0.04,-7.5],[14,0.04,-7.5],[14,0.04,7.5],[-14,0.04,7.5],'#B5583E',[0,1,0]);
S.quadH([-0.05,0.05,-7.5],[0.05,0.05,-7.5],[0.05,0.05,7.5],[-0.05,0.05,7.5],'#F2F2EA',[0,1,0]);
[-13,13].forEach(function(x){var bx=x>0?x-0.3:x+0.3;S.box(x-0.1,0,-0.1,x+0.1,3.05,0.1,'#3A3E44','b');S.box(bx-0.04,2.9,-0.9,bx+0.04,3.95,0.9,'#F4F4F0','b');});
S.identity();
}


var DAY_CITY={sky:{top:'#2A72C8',mid:'#7AB2E4',horizon:'#D8E6EE',bottom:'#D8E6EE',midH:0.3,sunColor:'#FFF8E2',glowColor:'#FFF0C8',glow:0.5,disc:0.0009},
fog:['#D0D8DE',240,1050],hemi:['#DDEAFA','#6A6E62',0.6],sun:['#FFF4DE',1.04],amb:['#FFFFFF',0.06],sunPos:[-36,64,40],
clouds:{count:8,top:'#FFFFFF',bottom:'#C8D2DE',warm:'#FFF6E6'}};
var A_COAST={
id:'saltspray',backdrop:coast,lattice:false,clockMin:20,school:schoolCoast,club:clubCoast,stadium:stadiumCoast,
intlL:{level:'intl',rIn:84,rFree:112,hero:22},schoolScreen:'wheeled',clubScreen:'wheeled',clubBoards:'none',mow:'diag',mowWidth:8,
pal:{field:'#5E9E48',bank:'#68A650',bank2:'#72AC56',wall:'#F4F0E6',wall2:'#DCE6EE',trim:'#FFFFFF',roof:'#2E6E9E',roof2:'#6A7680',roofEdge:'#245A82',
glass:'#3A6E8E',door:'#2E6E9E',bench:'#8A6A48',accent:'#1E5AA8',accent2:'#F2C230',standFront:'#E8E4DA',standBack:'#D8D4CA',steel:'#C8CCD2',
seatF:'#FFFFFF',seatB:'#DDE6EE',apron:'#7E8A86',outer:'#E8E4DC',fascia:'#F2F2EE',sight:'#1C2A30',memberF:'#2E6E9E',memberB:'#245A82',
media:'#E8ECEE',mediaGlass:'#3A5A72',canopy:'#F6F6F2'},
tints:['#CFE6F6','#FFFFFF','#FFF0C4','#FFFFFF','#CFE6F6','#F4F6F8'],
trees:treesOf('palm','palms',function(){return K.areaProps.palm();},['#4E9A3E','#3F8A36','#5DAA47','#468E3A'],0.9,1.25),
look:{day:{sky:{top:'#1A6CCC',mid:'#5AA6EA',horizon:'#D2ECF6',bottom:'#D2ECF6',midH:0.27,sunColor:'#FFFBEA',glowColor:'#FFF4D0',glow:0.6,disc:0.001},
fog:['#D2ECF6',260,980],hemi:['#DFF0FF','#C8B888',0.62],sun:['#FFF6E2',1.08],amb:['#FFFFFF',0.05],sunPos:[-30,66,-24],
clouds:{count:8,top:'#FFFFFF',bottom:'#CFE0EE',warm:'#FFF8EC'}}},
grass:{light:'#64AE4E',dark:'#529A40',edge:'#4A8A3A'},cushion:{cols:['#1E5AA8','#F2C230'],len:7},
sponsors:['SEAGULL-PROOF CHIPS','LIGHTHOUSE LAUNDRY','TIDE TIMES RADIO','SALTSPRAY SURF WAX'],
fans:{home:['#F2C230','#1F6B3A'],away:['#1E5AA8','#F4F1EA']},
shirts:['#FDD835','#F06292','#00ACC1','#FFFFFF','#FB8C00','#43A047','#1E88E5','#E53935','#F4F1EA','#8BC34A','#FFCC80','#B39DDB'],
name:{intl:'SALTSPRAY STADIUM',club:'SALTSPRAY C.C.',school:'SALTSPRAY HIGH'},nameCol:{bg:'#1E5AA8',fg:'#F9D23C',ac:'#F4F2EC'},
signs:{intl:[{text:'THE SEA VIEW IS FREE',bg:'#F4F2EC',fg:'#1E5AA8',ac:'#F2C230'},{text:'LOST A BALL? CHECK THE TIDE',bg:'#1E5AA8',fg:'#F4F2EC'}],
club:[{text:'NO WET TOWELS IN THE PAVILION',bg:'#F4F2EC',fg:'#1E5AA8',ac:'#F2C230'},{text:'SURF CHECK AT TEA',bg:'#1E5AA8',fg:'#F4F2EC'}],
school:[{text:'PLEASE RETURN ALL BALLS TO THE OFFICE',bg:'#F4F2EC',fg:'#1E5AA8',ac:'#F2C230'},{text:'NO SWIMMING IN SCHOOL TIME',bg:'#1E5AA8',fg:'#F4F2EC'}]}
};
var A_VELD={
id:'camelthorn',backdrop:veld,lattice:true,clockMin:0,school:schoolVeld,club:clubVeld,stadium:stadiumVeld,
intlL:{level:'intl',rIn:80.7,rFree:112,hero:22},schoolScreen:'wall',clubScreen:'wheeled',clubBoards:'sparse',mow:'rings',mowWidth:6.5,
pal:{field:'#6AA048',bank:'#76A650',bank2:'#86AA58',wall:'#F2EEE4',wall2:'#E4D4B8',trim:'#FFFFFF',roof:'#B4442E',roof2:'#8A9094',roofEdge:'#8E3424',
glass:'#3E5A6A',door:'#6E4A30',bench:'#7A5A3A',accent:'#1B2F6E',accent2:'#D21034',standFront:'#E4DCCC',standBack:'#D4CCBC',steel:'#B4B8BC',
seatF:'#FFFFFF',seatB:'#E6E2D6',apron:'#B08A5E',outer:'#E6DED0',fascia:'#F2EEE6',sight:'#2A2420',memberF:'#1B2F6E',memberB:'#16264F',
media:'#EEE8DC',mediaGlass:'#3E5A6A',canopy:'#F6F2EA'},
tints:['#CCD8F4','#FFFFFF','#F4CACA','#FFFFFF','#CCD8F4','#FFF2D0'],
trees:treesOf('acacia','camel-thorns',acaciaGeo,['#6E8A3E','#5E7A3A','#7A944A','#647E3C'],0.95,1.4),
look:{day:{sky:{top:'#0E46B4',mid:'#3C86DC',horizon:'#D6E2EA',bottom:'#D6E2EA',midH:0.3,sunColor:'#FFF6DC',glowColor:'#FFEABA',glow:0.7,disc:0.0011},
fog:['#E0D6C6',300,1150],hemi:['#DCEBFF','#9A7A50',0.6],sun:['#FFEFD0',1.16],amb:['#FFF4E0',0.05],sunPos:[-40,70,30],
clouds:{count:4,top:'#FFFFFF',bottom:'#C8D2DC',warm:'#FFF2DC'}}},
grass:{light:'#72AA50',dark:'#609644',edge:'#8C9A56'},cushion:{cols:['#1B2F6E','#D21034'],len:7},
sponsors:['KAPANA CORNER','WINDPUMP WATER CO.','RED SAND TYRES','SHADE NET WAREHOUSE'],
fans:{home:['#1B2F6E','#D21034'],away:['#2E8B57','#F2C230']},
shirts:['#1B2F6E','#D21034','#3F82D9','#FFFFFF','#F2C230','#2E8B57','#F4F1EA','#FF7A1A','#14264A','#8BC34A','#E86A5B','#6FA8DC'],
name:{intl:'CAMELTHORN STADIUM',club:'CAMELTHORN C.C.',school:'CAMELTHORN HIGH'},nameCol:{bg:'#1B2F6E',fg:'#F4F2EC',ac:'#D21034'},
signs:{intl:[{text:'NO SWIMMING IN THE RIVER (WHEN IT RUNS)',bg:'#F4F2EC',fg:'#1B2F6E',ac:'#D21034'},{text:'THE SHADE IS FIRST COME, FIRST SERVED',bg:'#1B2F6E',fg:'#F4F2EC'}],
club:[{text:'TEA IS UNDER THE TREE',bg:'#F4F2EC',fg:'#1B2F6E',ac:'#D21034'},{text:'BRAAI AFTER PLAY',bg:'#D21034',fg:'#F4F2EC'}],
school:[{text:'PLEASE RETURN ALL BALLS TO THE OFFICE',bg:'#F4F2EC',fg:'#1B2F6E',ac:'#D21034'},{text:'SUN HATS ON THE FIELD',bg:'#1B2F6E',fg:'#F4F2EC'}]}
};
var A_CRAG={
id:'castlecrag',backdrop:crag,lattice:false,clockMin:5,school:schoolCrag,club:clubCrag,stadium:stadiumCrag,clubCut:[[64,104]],
intlL:{level:'intl',rIn:80.7,rFree:108,hero:22},schoolScreen:'wall',clubScreen:'wheeled',clubBoards:'sparse',mow:'bands',mowWidth:5.6,
pal:{field:'#5A9A46',bank:'#62A04C',bank2:'#6AA452',wall:'#B8B0A2',wall2:'#A8A096',trim:'#F2EEE4',roof:'#4A5058',roof2:'#5E646C',roofEdge:'#3A4048',
glass:'#33475A',door:'#2F4A6E',bench:'#5A4A3A',accent:'#1E4FA0',accent2:'#FFFFFF',standFront:'#D8D4CC',standBack:'#C8C4BC',steel:'#9AA0A8',
seatF:'#FFFFFF',seatB:'#D8DEE6',apron:'#7E8478',outer:'#B8B0A2',fascia:'#E8E8E4',sight:'#1E2226',memberF:'#1E4FA0',memberB:'#163C7A',
media:'#D8D8D4',mediaGlass:'#33475A',canopy:'#EEEEEA'},
tints:['#CCD6F0','#FFFFFF','#CCD6F0','#FFFFFF','#E0E4EC','#FFFFFF'],
trees:treesOf('oak',null,null,['#3E6E34','#467A3A','#36622E','#4E7E3E'],1.0,1.35),
look:{day:{sky:{top:'#4C6E96',mid:'#93ABC2',horizon:'#D2DAE0',bottom:'#D2DAE0',midH:0.3,sunColor:'#FFFDF2',glowColor:'#F4F0E0',glow:0.35,disc:0.0008},
fog:['#C8D0D6',220,860],hemi:['#D8E2EC','#5A7048',0.68],sun:['#F2F2EE',0.88],amb:['#E8EEF4',0.08],sunPos:[30,52,52],
clouds:{count:22,top:'#F4F6F8',bottom:'#9AA6B2',warm:'#E8ECF0'}}},
grass:{light:'#5EA64C',dark:'#4C9240',edge:'#44803A'},cushion:{cols:['#1E4FA0','#FFFFFF'],len:7},
sponsors:['DRIZZLE-PROOF ROOFING','MIDGE SPRAY DIRECT','TATTIE SCONE BAKERY','WELLY WAREHOUSE'],
fans:{home:['#1E4FA0','#FFFFFF'],away:['#169B62','#F28C28']},
shirts:['#1E4FA0','#14264A','#FFFFFF','#5E6E7E','#2F7A35','#7A1F2B','#E8E2D4','#3A4A5A','#169B62','#F28C28','#C62828','#8E9AA6'],
name:{intl:'CASTLE CRAG STADIUM',club:'CASTLE CRAG C.C.',school:'CASTLE CRAG HIGH'},nameCol:{bg:'#1E4FA0',fg:'#FFFFFF',ac:'#C8D0E0'},
signs:{intl:[{text:'COVERS ON IN NINETY SECONDS',bg:'#F4F2EC',fg:'#1E4FA0',ac:'#C62828'},{text:'CASTLE TOURS AT LUNCH',bg:'#1E4FA0',fg:'#FFFFFF'}],
club:[{text:'THE COVERS ARE READY',bg:'#F4F2EC',fg:'#1E4FA0',ac:'#C62828'},{text:'TEA ROOM OPEN IN ALL WEATHERS',bg:'#1E4FA0',fg:'#FFFFFF'}],
school:[{text:'PLEASE RETURN ALL BALLS TO THE OFFICE',bg:'#F4F2EC',fg:'#1E4FA0',ac:'#C62828'},{text:'PLEASE SHUT THE GATE (SHEEP)',bg:'#1E4FA0',fg:'#FFFFFF'}]}
};
var A_CITY={
id:'highrise',backdrop:city,extras:cityExtras,lattice:false,clockMin:45,school:schoolCity,club:clubCity,stadium:stadiumCity,clubCut:[[-112,-74]],
intlL:{level:'intl',rIn:95.6,rFree:128,hero:22},schoolScreen:'wall',clubScreen:'standard',clubBoards:'sparse',mow:'checker',mowWidth:7.5,
pal:{field:'#5E9E48',bank:'#66A44E',bank2:'#6EA854',wall:'#C88A6A',wall2:'#D4D0C8',trim:'#F2EEE6',roof:'#3A3E44',roof2:'#5A5E64',roofEdge:'#2A2E34',
glass:'#2E4256',door:'#1E3A6E',bench:'#3A5E8A',accent:'#1E3A6E',accent2:'#C62828',standFront:'#D8DCE0',standBack:'#B8BEC4',steel:'#A8AEB6',
seatF:'#FFFFFF',seatB:'#D8DEE8',apron:'#6E7276',outer:'#9AA2AA',fascia:'#E8ECF0',sight:'#14181E',memberF:'#1E3A6E',memberB:'#16305E',
media:'#C8CED6',mediaGlass:'#2A3A52',canopy:'#E8ECF0'},
tints:['#CCD8F4','#FFFFFF','#F4CECE','#FFFFFF','#CCD8F4','#FFFFFF'],
trees:treesOf('oak',null,null,['#3E7A38','#468240','#357030','#4E8A42'],0.8,1.05),
look:{day:DAY_CITY,
night:{sky:{top:'#060A1E',mid:'#1A1E3E',horizon:'#6A4A48',bottom:'#6A4A48',midH:0.2,sunColor:'#F4F2FF',glowColor:'#C8A898',glow:0.35,disc:0.00025,sunDir:[0.22,0.3,-0.93]},
fog:['#3E3444',260,1250],hemi:['#6A78B0','#2A2A2E',0.52],sun:['#F8F6FF',1.2],amb:['#B8B0E0',0.07],sunPos:[28,86,34],clouds:null,stars:40}},
grass:{light:'#5EB04C',dark:'#4C9C3E',edge:'#3E8C36'},cushion:{cols:['#1E3A6E','#C62828','#1E3A6E','#F4F2EC'],len:6},
sponsors:['ALLEN KEY RENTALS','TAILGATE TACOS','DRIVE-THRU DENTIST','BOTTOMLESS COFFEE CO.'],
fans:{home:['#1E3A6E','#C62828'],away:['#2E8B57','#F2C230']},
shirts:['#1E3A6E','#C62828','#FFFFFF','#1E88E5','#F4F1EA','#FB8C00','#43A047','#8E24AA','#FDD835','#37474F','#E53935','#00ACC1'],
name:{intl:'HIGHRISE STADIUM',club:'HIGHRISE C.C.',school:'HIGHRISE HIGH'},nameCol:{bg:'#1E3A6E',fg:'#FFFFFF',ac:'#C62828'},
signs:{intl:[{text:'SPARE SCREWS AT GATE 3',bg:'#F4F2EC',fg:'#1E3A6E',ac:'#C62828'},{text:'NEW TO CRICKET? ASK AN USHER',bg:'#1E3A6E',fg:'#FFFFFF'}],
club:[{text:'CRICKETERS PARK HERE',bg:'#F4F2EC',fg:'#1E3A6E',ac:'#C62828'},{text:'NEW TO CRICKET? ASK A MEMBER',bg:'#1E3A6E',fg:'#FFFFFF'}],
school:[{text:'PLEASE RETURN ALL BALLS TO THE OFFICE',bg:'#F4F2EC',fg:'#1E3A6E',ac:'#C62828'},{text:'NO BASKETBALL DURING PLAY',bg:'#1E3A6E',fg:'#FFFFFF'}]}
};
var KITS={saltspray:A_COAST,camelthorn:A_VELD,castlecrag:A_CRAG,highrise:A_CITY};
var LEVEL_STYLE={
school:{crowdMax:110,fill:0.5,mow:'rough',rope:'rope',screens:'wall',boards:'none',led:false,zing:false,deckGround:'grass'},
club:{crowdMax:380,fill:0.62,mow:'village',mowWidth:7,mowContrast:0.7,rope:'rope',screens:'standard',boards:'sparse',led:false,zing:false},
intl:{crowdMax:1300,fill:0.88,mow:'checker',mowWidth:7,rope:'cushion',screens:'standard',boards:'full',led:true,zing:true}
};

function styleOf(A,level,time){
var Lk=A.look[time]||A.look.day,LS=LEVEL_STYLE[level],o={},k;
for(k in Lk)if(Object.prototype.hasOwnProperty.call(Lk,k))o[k]=Lk[k];
for(k in LS)if(Object.prototype.hasOwnProperty.call(LS,k))o[k]=LS[k];
o.grass=A.grass;o.exitA=172;
if(level==='school')o.screens=A.schoolScreen;
if(level==='club'){o.screens=A.clubScreen;o.boards=A.clubBoards;}
if(level==='intl'){o.mow=A.mow;o.mowWidth=A.mowWidth;}
if(level==='intl'){o.cushion=A.cushion;o.seat=A.pal.seatB;o.seatDark=A.pal.standBack;if(time==='night')o.screens='black';}
o.nameCell={text:A.name[level],bg:A.nameCol.bg,fg:A.nameCol.fg,ac:A.nameCol.ac};
o.signCells=A.signs[level];
o.sponsors=A.sponsors.slice();
o.fans=level==='school'?{homeShare:0,awayShare:0}:{home:A.fans.home,away:A.fans.away,homeShare:level==='intl'?0.42:0.12,awayShare:level==='intl'?0.14:0.04};
o.shirts=A.shirts.slice();
return o;
}
function builderOf(A,level){
var L=level==='intl'?A.intlL:LEVEL[level];
return function(ctx){
if(level==='school')levelSchool(ctx,A);else if(level==='club')levelClub(ctx,A);else A.stadium(ctx);
A.backdrop(ctx,L);
if(A.extras)A.extras(ctx,L);
ctx.S.identity();ctx.E.identity();ctx.S.jit=0.06;
};
}

AREAS.forEach(function(Ad){
var A=KITS[Ad.id];
LEVELS.forEach(function(L){
var m=META[Ad.levels[L]];
TC.Stadium.defineVenue(m,styleOf(A,L,m.time),builderOf(A,L));
});
});
})(window.TC=window.TC||{});
