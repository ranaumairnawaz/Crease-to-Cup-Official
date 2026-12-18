
























(function(TC){
'use strict';
if(!TC.Stadium|| !TC.Stadium.defineVenue)return;
var K=TC.Stadium.kit||{};


var META={
'banyan-maidan':{id:'banyan-maidan',name:'Banyan Maidan',short:'Banyan Maidan',country:'IND',time:'day',kind:'club',level:'club',capacity:1500,
maidan:true,ambience:['birds','horns','city'],pitch:{pace:0.45,spin:0.6,bounce:0.45,kind:'dry'},
blurb:'An open maidan with a banyan tree at long-off and another match going on at the far edge. Their fielders stand on our boundary.'},
'canal-maidan':{id:'canal-maidan',name:'Old Canal Ground',short:'Old Canal',country:'PAK',time:'day',kind:'club',level:'club',capacity:1500,
maidan:true,ambience:['birds','horns','city'],pitch:{pace:0.5,spin:0.55,bounce:0.5,kind:'dry'},
blurb:'A dusty ground beside the canal, with an old banyan tree at long-off. A six over the trees lands in the water.'}
};
var BY_NATION={IND:'banyan-maidan',PAK:'canal-maidan'};
TC.Maidans={IDS:['banyan-maidan','canal-maidan'],META:META,of:function(n){return BY_NATION[n]||null;}};


var KITS={
'banyan-maidan':{
pav:{wall:'#F0EADC',trim:'#2E7A5A',roof:'#D8D0C0',band:'#2E7A5A'},
shamiana:['#D8342C','#F2C230','#D8342C','#2E8A4A'],
wallAds:['#1E5AA8','#D8342C','#F2C230','#2E8A4A','#8E3A9A','#F28C28'],
canal:false,
grass:{light:'#ACA662',dark:'#9C9656',edge:'#A89266'},
earth:['#B89A6E','#C4A87C','#A88E64'],
sponsors:['NEW STAR TAILORS','LUCKY TEA STALL','CITY TUITION CLASSES','SUPER FAST PHOTOCOPY','ROYAL SWEET HOUSE','MODERN SPORTS CORNER',
'BRIGHT EYE OPTICIANS','SUNRISE MOBILE REPAIRS','PERFECT FIT SHOES','HAPPY HOME FURNITURE','FRESH DAILY DAIRY','SPEEDY SCOOTER SERVICE'],
nameCell:{text:'BANYAN MAIDAN',bg:'#2E7A5A',fg:'#F4F1E6',ac:'#F2C230'},
signCells:[{text:'NO SCOOTERS ON THE OUTFIELD',bg:'#F4F2EC',fg:'#2E7A5A',ac:'#D8342C'},{text:'NETS EVERY MORNING AT SIX',bg:'#2E7A5A',fg:'#FFFFFF'}],
fans:{home:['#1E88E5','#FB8C00'],away:['#2E8A4A','#F4F1E6']}
},
'canal-maidan':{
pav:{wall:'#F2EEE2',trim:'#1B6A3A',roof:'#D4CCBC',band:'#1B6A3A'},
shamiana:['#1B6A3A','#F4F1E6','#1B6A3A','#D8342C'],
wallAds:['#1B6A3A','#D8342C','#1E5AA8','#F2C230','#F28C28','#4A4E8A'],
canal:true,
grass:{light:'#A4A65E',dark:'#949652',edge:'#A49064'},
earth:['#BCA076','#C8AE84','#AA9068'],
sponsors:['TIP TOP TAILORS','CANAL VIEW CHAI','GOLDEN BAKERS','STAR CABLE NETWORK','FAST TRACK COURIER','GREEN VALLEY ACADEMY',
'NEW MODEL SHOES','PRINCE MOBILE CENTRE','MOONLIGHT TENT SERVICE','CITY TYRE SHOP','FALCON SPORTS','FRESH MILK SHOP'],
nameCell:{text:'OLD CANAL GROUND',bg:'#1B6A3A',fg:'#F4F1E6',ac:'#F2C230'},
signCells:[{text:'NO SCOOTERS ON THE OUTFIELD',bg:'#F4F2EC',fg:'#1B6A3A',ac:'#D8342C'},{text:'A BALL IN THE CANAL IS GONE',bg:'#1B6A3A',fg:'#FFFFFF'}],
fans:{home:['#1B6A3A','#F4F1E6'],away:['#1E88E5','#F2C230']}
}
};
var SKIN=['#8D5A3B','#A86F4C','#6E4630','#C48A5E','#9A6644'];
var SHIRTS=['#F4F1EA','#1E88E5','#D8342C','#F2C230','#2E8A4A','#F28C28','#8E3A9A','#14264A','#E2789E','#3FAEB8'];

var CAMS=[[0.9,4.6,-48],[0,9.5,73],[73,9.5,4],[-73,9.5,4]];
function nearCam(x,z,d){for(var i=0;i<CAMS.length;i++){var dx=x-CAMS[i][0],dz=z-CAMS[i][2];if(dx*dx+dz*dz<d*d)return true;}return false;}
function rotM(ay,x,y,z,sx,sy,sz){
return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ay,0)),new THREE.Vector3(sx,sy,sz));
}
var ICO=null;
function ico(){if(!ICO)ICO=new THREE.IcosahedronGeometry(1,0);return ICO;}
function hexK(h,k){var n=parseInt(String(h).slice(1),16),s='#';[16,8,0].forEach(function(b){var v=Math.max(0,Math.min(255,Math.round(((n>>b)&255)*k)));s+=(v<16?'0':'')+v.toString(16);});return s;}

function lump(S,x,y,z,rx,ry,rz,col,yaw){
var top=hexK(col,1.14),low=hexK(col,0.74);
S.geo(ico(),function(nx,ny){return ny>0.3?top:ny> -0.3?col:low;},rotM(yaw||0,x,y,z,rx,ry,rz));
}




function banyan(S,x,z,rng,seats){
var BARK='#7A6A58',BARK2='#8C7C68',LEAF=['#2E5E2A','#36682E','#2A5626','#3E7234'];
S.cyl(x,0,z,5.4,5.2,0.55,14,'#B8AE9C',true,false);
S.cyl(x,0.55,z,5.25,5.25,0.08,14,'#CEC4B2',true,false);
for(var i=0;i<6;i++){var a=i*1.05+rng()*0.4,d=i?0.9+rng()*0.5:0;S.cyl(x+Math.sin(a)*d,0.5,z+Math.cos(a)*d,0.9-(i?0.35:0),0.7-(i?0.3:0),7+rng()*1.5,7,i%2?BARK:BARK2,false,false);}
var tips=[];
for(i=0;i<9;i++){
var ba=i*0.7+rng()*0.3,len=8+rng()*6,y0=5.5+rng()*1.5,tx=x+Math.sin(ba)*len,tz=z+Math.cos(ba)*len,ty=8.5+rng()*2;
S.beam([x+Math.sin(ba)*0.6,y0,z+Math.cos(ba)*0.6],[tx,ty,tz],0.55,BARK);
tips.push([tx,ty,tz]);

for(var k=0;k<3;k++){
var f=0.35+k*0.25+rng()*0.1,rx=x+Math.sin(ba)*len*f,rz=z+Math.cos(ba)*len*f,ry=y0+(ty-y0)*f;
var down=k===2||rng()<0.3;
S.cyl(rx,down?0:ry-2.5-rng()*2,rz,down?0.22:0.05,down?0.12:0.04,down?ry:2.5+rng()*2,5,BARK2,false,false);
}
}

tips.forEach(function(t,j){lump(S,t[0],t[1]+1.6,t[2],5+rng()*2,2.4+rng(),5+rng()*2,LEAF[j%LEAF.length],rng()*6);});
lump(S,x,12.5,z,9,3.6,9,LEAF[0],0.3);
lump(S,x+1,14.6,z-1,6,2.6,6,LEAF[3],1.1);
for(i=0;i<7;i++){var aa=i*0.9+0.4;lump(S,x+Math.sin(aa)*7.5,10.5+rng()*2,z+Math.cos(aa)*7.5,5,3.2,5,LEAF[(i+1)%LEAF.length],aa);}
for(i=0;i<6;i++){var ab=i*1.05+0.9;lump(S,x+Math.sin(ab)*11,8.6+rng(),z+Math.cos(ab)*11,3.6,2.2,3.6,LEAF[i%LEAF.length],ab);}

for(i=0;i<14;i++){var pa=i*0.45+rng()*0.2;seats.push({x:x+Math.sin(pa)*4.6,y:0.3,z:z+Math.cos(pa)*4.6,yaw:K.yawToCenter(x+Math.sin(pa)*4.6,z+Math.cos(pa)*4.6)});}
}


function person(S,shirt,skin,pose,trousers){
var kp=pose==='keep',legH=kp?0.5:0.85,ty=legH,tr=trousers||'#F4F1EA';
S.box(-0.17,0,-0.07,-0.03,legH,0.07,tr,'b');S.box(0.03,0,-0.07,0.17,legH,0.07,tr,'b');
S.box(-0.21,ty,-0.12,0.21,ty+0.6,0.12,shirt,'b');
lump(S,0,ty+0.76,0,0.13,0.15,0.13,skin,0);
S.box(-0.12,ty+0.88,-0.12,0.12,ty+0.94,0.12,'#1E1E1E','b');
if(pose==='bat'){S.beam([0.2,ty+0.45,0.05],[0.35,0.1,0.35],0.07,'#D8B878');S.beam([-0.2,ty+0.5,0],[0.25,ty+0.25,0.25],0.07,skin);}
else if(pose==='bowl'){S.beam([0.22,ty+0.55,0],[0.3,ty+1.3,-0.1],0.07,skin);S.beam([-0.22,ty+0.55,0],[-0.45,ty+0.2,0.2],0.07,skin);}
else if(pose==='keep'){S.beam([0.2,ty+0.4,0],[0.18,ty+0.05,0.35],0.08,'#E8E4D8');S.beam([-0.2,ty+0.4,0],[-0.18,ty+0.05,0.35],0.08,'#E8E4D8');}
else if(pose==='ump'){S.beam([0.22,ty+0.55,0],[0.24,ty+0.05,0.05],0.07,shirt);S.beam([-0.22,ty+0.55,0],[-0.24,ty+0.05,0.05],0.07,shirt);S.cyl(0,ty+0.92,0,0.2,0.2,0.04,8,'#F4F1EA',true,false);}
else{S.beam([0.22,ty+0.55,0],[0.26,ty+0.1,0.08],0.07,skin);S.beam([-0.22,ty+0.55,0],[-0.26,ty+0.1,0.08],0.07,skin);}
}


function otherMatch(S,cx,cz,yaw,rng){
S.frame(cx,0,cz,yaw);
S.quadH([-1.4,0.01,-11],[1.4,0.01,-11],[1.4,0.01,11],[-1.4,0.01,11],'#C8AC80',[0,1,0]);
[-10,10].forEach(function(z){[-0.11,0,0.11].forEach(function(x){S.box(x-0.02,0,z-0.02,x+0.02,0.71,z+0.02,'#E8E0C8','b');});});
S.identity();
var c=Math.cos(yaw),s=Math.sin(yaw);
function at(lx,lz,ly,py,pose,shirt,tr){
var wx=cx+lx*c+lz*s,wz=cz-lx*s+lz*c;
S.frame(wx,0,wz,yaw+ly);person(S,shirt,SKIN[Math.floor(rng()*SKIN.length)],pose,tr);S.identity();
}
var A='#1E88E5',B2='#F2C230';
at(0.4,9.2,Math.PI,0,'bat',A);at(-0.5,-9.3,Math.PI,0,'bat',A);
at(0.6,-12.5,0,0,'bowl',B2);at(0,11.6,Math.PI,0,'keep',B2);at(0.9,-10.6,0,0,'ump','#F4F1EA','#2A2C30');
[[8,4],[-9,2],[11,-6],[-6,-14],[5,16],[-12,12],[14,9]].forEach(function(p,i){at(p[0],p[1],Math.atan2(-p[0],-p[1]),0,'field',i%3?B2:'#F4F1EA');});

var bx=cx+17*c+2*s,bz=cz-17*s+2*c;
for(var k=0;k<5;k++)S.box(bx-0.4+k*0.25,0,bz-0.2+(k%2)*0.15,bx-0.1+k*0.25,0.25,bz+0.1+(k%2)*0.15,SHIRTS[(k*3)%SHIRTS.length],'b');
}

function scooter(S,col){
S.cyl(0,0,0.55,0.22,0.22,0.1,8,'#1E1E1E',true,true);
S.cyl(0,0,-0.55,0.22,0.22,0.1,8,'#1E1E1E',true,true);
S.box(-0.18,0.2,-0.75,0.18,0.62,0.1,col,'b');
S.box(-0.16,0.62,-0.7,0.16,0.72,-0.05,'#2A2A2A','b');
S.box(-0.2,0.2,0.3,0.2,0.95,0.5,col,'b');
S.beam([-0.3,1.0,0.42],[0.3,1.0,0.42],0.04,'#3A3A3A');
}

function rickshaw(S,body){
[[-0.55,-0.6],[0.55,-0.6]].forEach(function(w){S.cyl(w[0],0,w[1],0.22,0.22,0.14,8,'#1E1E1E',true,true);});
S.cyl(0,0,0.95,0.22,0.22,0.14,8,'#1E1E1E',true,true);
S.box(-0.65,0.22,-1.0,0.65,0.9,0.55,body,'b');
S.box(-0.3,0.22,0.55,0.3,0.8,1.1,body,'b');
S.box(-0.7,0.9,-1.05,0.7,1.65,0.75,'#1E2226','b','#2A2E32');
S.box(-0.62,0.95,0.72,0.62,1.5,0.76,'#9CB8C8','');
}

function chaiCart(S){
S.box(-1,0.55,-0.6,1,1.0,0.6,'#9A6A3A','b');
[-0.8,0.8].forEach(function(x){S.cyl(x,0,0,0.32,0.32,0.08,10,'#3A3A3A',true,true);});
S.cyl(-0.4,1.0,0,0.2,0.18,0.18,8,'#5A5A5A',true,false);S.cyl(-0.4,1.18,0,0.14,0.1,0.2,8,'#C8C8C0',true,false);
S.cyl(0.4,1.0,0.1,0.06,0.05,0.1,6,'#F4F1EA',true,false);S.cyl(0.55,1.0,-0.1,0.06,0.05,0.1,6,'#F4F1EA',true,false);
S.cyl(0,0,0,0.03,0.03,2.4,6,'#6A6A6A',false,false);
S.cyl(0,2.1,0,1.6,0.05,0.5,10,'#D8342C',false,true);
[[-1.4,1.1],[1.3,1.2],[0.2,1.5]].forEach(function(p){S.cyl(p[0],0,p[1],0.18,0.18,0.42,8,'#5A7AA8',true,false);});
}


function pavilion(S,P){
var hw=10,d0= -3.5,d1=2.5;
S.box(-hw-0.6,0,d0-0.4,hw+0.6,0.45,d1+3.4,'#C8BEAA','b');
S.box(-hw,0.45,d0,hw,4.2,d1,P.wall,'b');
S.box(-hw,0.45,d1-0.02,hw,1.2,d1,P.band,'b');
for(var x= -hw+2;x<=hw-1.9;x+=3.2){S.window(x,2.5,d1,1.3,1.4,0,P.trim,'#2E3A42');}
S.panel(0,1.85,d1,1.6,2.8,0,P.trim,0.03);

for(x= -hw;x<=hw+0.01;x+=2.5)S.box(x-0.2,0.45,d1+2.6,x+0.2,4.0,d1+3.0,P.wall,'b');
S.box(-hw-0.4,4.0,d0-0.2,hw+0.4,4.35,d1+3.3,P.roof,'b');
S.box(-hw-0.4,4.35,d1+3.0,hw+0.4,5.0,d1+3.3,P.wall,'b');S.box(-hw-0.4,4.5,d1+3.3,hw+0.4,4.7,d1+3.32,P.band,'b');
S.box(-hw-0.4,4.35,d0-0.2,-hw-0.1,5.0,d1+3.0,P.wall,'b');S.box(hw+0.1,4.35,d0-0.2,hw+0.4,5.0,d1+3.0,P.wall,'b');

S.box(-3.5,4.35,d0,3.5,7.2,d1-0.5,P.wall,'b');
S.box(-3.8,7.2,d0-0.3,3.8,7.5,d1-0.2,P.roof,'b');
S.panel(0,6.2,d1-0.5,5.6,1.1,0,P.trim,0.03);
K.bits.word(S,10,-2.6,5.85,d1-0.44,0.7,'#F4F1E6',21);
S.box(3.0,7.5,0,3.08,11,0.08,'#D8D8D0','b');
S.panel(3.75,10.4,0.04,1.4,0.9,0,P.trim,0);

for(var k=0;k<3;k++)S.box(-2,0,d1+3.4+k*0.35,2,0.45-k*0.15,d1+3.75+k*0.35,'#C8BEAA','b');
for(x= -hw+1;x<hw;x+=1.1)if(Math.abs(x)>2.4){S.box(x-0.22,0.45,d1+1.2,x+0.22,0.9,d1+1.6,x%2?'#F4F4F0':'#D8342C','b');S.box(x-0.22,0.9,d1+1.0,x+0.22,1.35,d1+1.08,x%2?'#F4F4F0':'#D8342C','b');}
}

function shamiana(S,cols){
var hw=3.2,hd=2.4,h=2.6,n=8;
[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].forEach(function(q){S.cyl(q[0],0,q[1],0.05,0.05,h+0.4,6,'#8A7A62',false,false);});
for(var i=0;i<n;i++){
var x0= -hw+i*2*hw/n,x1=x0+2*hw/n,col=cols[i%cols.length];
S.quadH([x0,h+0.5,0],[x1,h+0.5,0],[x1,h,hd+0.2],[x0,h,hd+0.2],col,[0,1,0.4]);
S.quadH([x0,h,-hd-0.2],[x1,h,-hd-0.2],[x1,h+0.5,0],[x0,h+0.5,0],col,[0,1,-0.4]);
S.panel((x0+x1)/2,h-0.2,hd+0.2,x1-x0,0.4,0,col,0);
}
S.box(-1.6,0.72,-0.4,1.6,0.78,0.4,'#F4F1EA','b');
S.box(-1.6,0,-0.4,1.6,0.72,-0.36,'#F4F1EA','');
[-1,0,1].forEach(function(x){S.box(x-0.22,0,-1.0,x+0.22,0.45,-0.6,'#F4F4F0','b');S.box(x-0.22,0.45,-1.06,x+0.22,0.9,-1.0,'#F4F4F0','b');});
S.box(-0.25,0.78,-0.2,0.25,0.8,0.15,'#2E5E8A','b');
}


function townBlock(S,w,d,floors,col,rng){
var h=floors*3.1,hw=w/2;
S.box(-hw,0,-d,hw,h,0,col,'b',hexK(col,0.9));
for(var f=0;f<floors;f++)for(var x= -hw+1.6;x<hw-1;x+=3){
S.window(x,f*3.1+1.7,0,1.1,1.2,0,'#E8E2D4',rng()<0.25?'#C8B890':'#3A4652');
if(f>0&&rng()<0.25)S.box(x-0.8,f*3.1+0.9,0,x+0.8,f*3.1+1.0,0.7,'#D8D0C0','b');
}
if(floors===1||rng()<0.4)S.box(-hw+0.4,0,0,-hw+3.4,2.6,0.1,['#1E5AA8','#D8342C','#2E8A4A','#F2C230'][Math.floor(rng()*4)],'');
S.box(-hw,h,-d,hw,h+0.8,-d+0.18,col,'b');S.box(-hw,h,-0.18,hw,h+0.8,0,col,'b');
var tk=1+Math.floor(rng()*2);
for(var t=0;t<tk;t++){var tx= -hw+1.5+rng()*(w-3),tz= -d/2+(rng()-0.5)*d*0.4;S.cyl(tx,h,tz,0.7,0.7,1.2,10,rng()<0.7?'#26282A':'#E8E4DA',true,false);}
if(rng()<0.3){S.cyl(hw-1.4,h,-d/2,0.03,0.03,1.2,6,'#8A8E92',false,false);S.cyl(hw-1.4,h+1.2,-d/2,0.45,0.06,0.16,10,'#E4E4E0',true,true);}
}


function builderOf(id){
var KT=KITS[id];
return function(ctx){
var S=ctx.S,rng=ctx.rng,polar=K.polar,DEG=K.DEG,TAU=K.TAU,PI=K.PI,i,a,p;
S.jit=0.06;

S.ring(77.9,-0.02,118,-0.02,0,TAU,96,KT.earth[0],'up');
S.ring(118,-0.02,300,-0.02,0,TAU,64,KT.earth[2],'up');
for(i=0;i<6;i++){
a=(i*61+13)*DEG;var p0=polar(79,a),p1=polar(115,a+0.08),n0=[Math.cos(a)*1.2,Math.sin(a)*1.2];
S.quadH([p0.x-n0[0],0.0,p0.z+n0[1]],[p0.x+n0[0],0.0,p0.z-n0[1]],[p1.x+n0[0],0.0,p1.z-n0[1]],[p1.x-n0[0],0.0,p1.z+n0[1]],KT.earth[1],[0,1,0]);
}
var people=[],ring=[];

p=polar(98,28*DEG);
banyan(S,p.x,p.z,rng,people);

p=polar(90,199*DEG);S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));pavilion(S,KT.pav);S.identity();
p=polar(84,163*DEG);S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));shamiana(S,KT.shamiana);S.identity();
p=polar(86,222*DEG);S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));K.bits.scorerHut(S,{w:5.5,d:2.6,h:3.0,wall:'#E8E0CC',roof:KT.pav.trim,trim:'#F4F1EA',board:'#1E2420',seed:5,score:[143,4,18]});S.identity();
p=polar(83,143*DEG);S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));chaiCart(S);S.identity();

for(i=0;i<9;i++){a=(230+i*2.4)*DEG;p=polar(81+(i%2)*1.2,a);S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z)+PI/2+(rng()-0.5)*0.3);scooter(S,['#D8342C','#1E1E1E','#1E5AA8','#E8E4DA','#2E8A4A'][i%5]);S.identity();}
p=polar(84,255*DEG);S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z)+PI/2);rickshaw(S,id==='canal-maidan'?'#2E8A4A':'#F2C230');S.identity();

p=polar(95,-80*DEG);otherMatch(S,p.x,p.z,K.yawToCenter(p.x,p.z)+PI/2,rng);

p=polar(118,52*DEG);S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));[[0,0,'bat'],[0,-8,'bowl'],[3,-4,'field'],[-4,-2,'field']].forEach(function(k,j){S.push(new THREE.Matrix4().makeTranslation(k[0],0,k[1]));person(S,SHIRTS[(j*3+1)%SHIRTS.length],SKIN[j%SKIN.length],k[2],'#3A4A5A');S.pop();});S.identity();

[[18,70],[96,150],[-150,-100],[-62,-20]].forEach(function(ar){
for(var q=0;q<34;q++){
var aa=(ar[0]+(ar[1]-ar[0])*rng())*DEG,rr=70+rng()*6,pp=polar(rr,aa);
if(nearCam(pp.x,pp.z,7))continue;
ring.push({x:pp.x,y: -0.3,z:pp.z,yaw:K.yawToCenter(pp.x,pp.z)+(rng()-0.5)*0.6});
}
});

var WALL=116,segs=72;
for(i=0;i<segs;i++){
var t0=i*TAU/segs,t1=(i+1)*TAU/segs,ad=t0/DEG;
if((ad>85&&ad<95)||(ad>265&&ad<275))continue;
var q0=polar(WALL,t0),q1=polar(WALL,t1);
S.quadH([q0.x,0,q0.z],[q1.x,0,q1.z],[q1.x,1.5,q1.z],[q0.x,1.5,q0.z],'#D8CCB4',[-q0.x,0,-q0.z]);
S.quadH([q0.x,1.5,q0.z],[q1.x,1.5,q1.z],[q1.x*1.004,1.5,q1.z*1.004],[q0.x*1.004,1.5,q0.z*1.004],'#E8E2D4',[0,1,0]);
if(i%3===0){
var m0=polar(WALL-0.03,t0+0.004),m1=polar(WALL-0.03,t1-0.004),col=KT.wallAds[(i/3)%KT.wallAds.length];
S.quadH([m0.x,0.25,m0.z],[m1.x,0.25,m1.z],[m1.x,1.35,m1.z],[m0.x,1.35,m0.z],col,[-m0.x,0,-m0.z]);
var mm=polar(WALL-0.06,(t0+t1)/2);
S.frame(mm.x,0,mm.z,K.yawToCenter(mm.x,mm.z));K.bits.word(S,6,-2.4,0.6,0,0.5,'#F4F1E6',i);S.identity();
}
}

var oak=ctx.inst.oak||(ctx.inst.oak=[]),TREES=['#3E6E2E','#467A34','#36622A','#4E8438'];
for(i=0;i<30;i++){
a=(rng()<0.5? -1:1)*(22+rng()*150)*DEG;var r=104+rng()*9;
p=polar(r,a);
if(Math.abs(a-28*DEG)<0.2||nearCam(p.x,p.z,8))continue;
oak.push({x:p.x,y:0,z:p.z,yaw:rng()*TAU,s:0.95+rng()*0.35,color:TREES[i%TREES.length]});
}

var BLOCKS=['#E8D4B0','#F0E2C0','#D8C0B4','#C8D8D0','#E4C8A0','#DCD0E4','#F2E8D0','#C8D4E0'];
for(i=0;i<40;i++){
a=(i/40)*TAU+rng()*0.05;var rb=126+rng()*16;
if(KT.canal&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<62*DEG)rb+=30;
p=polar(rb,a);
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));townBlock(S,11+rng()*7,9+rng()*5,2+Math.floor(rng()*3),BLOCKS[i%BLOCKS.length],rng);S.identity();
}

if(KT.canal){
S.ring(122,0.01,125,0.01,-64*DEG,64*DEG,40,'#A89A7A','up');
S.ring(125,-0.01,134,-0.01,-64*DEG,64*DEG,40,'#5E8A84','up');
S.ring(134,0.01,137,0.01,-64*DEG,64*DEG,40,'#A89A7A','up');
for(i=0;i<14;i++){a=(-58+i*8.6)*DEG;p=polar(140+rng()*3,a);oak.push({x:p.x,y:0,z:p.z,yaw:rng()*TAU,s:1.05+rng()*0.3,color:TREES[i%TREES.length]});}
}

for(i=0;i<6;i++){p=polar(120,(66+i*9)*DEG);S.cyl(p.x,0,p.z,0.14,0.1,8,6,'#8A8478',false,false);if(i){var pq=polar(120,(66+(i-1)*9)*DEG);S.beam([pq.x,7.6,pq.z],[p.x,7.6,p.z],0.04,'#2A2A2A');S.beam([pq.x,7.2,pq.z],[p.x,7.2,p.z],0.04,'#2A2A2A');}}
ctx.seatGroups.push({seats:ring,share:0.8});
ctx.seatGroups.push({seats:people,share:0.2});
S.identity();ctx.E.identity();S.jit=0.06;
};
}

function styleOf(id){
var KT=KITS[id];
return{
sky:{top:'#4A88CC',mid:'#9CBEDA',horizon:'#E8DCC0',bottom:'#E8DCC0',midH:0.3,sunColor:'#FFF0CC',glowColor:'#FFDCA0',glow:0.6,disc:0.0009},
fog:['#E2D6BE',190,720],hemi:['#F2EAD6','#8A7A5A',0.7],sun:['#FFE8C0',1.02],amb:['#FFF0DA',0.09],sunPos:[32,54,30],
clouds:{count:6,top:'#FFFFFF',bottom:'#E6DED0',warm:'#FFF0DA'},
crowdMax:240,fill:0.55,mow:'rough',rope:'rope',screens:'standard',boards:'sparse',led:false,zing:false,deckGround:'grass',
grass:KT.grass,exitA:172,
nameCell:KT.nameCell,signCells:KT.signCells,sponsors:KT.sponsors.slice(),
fans:{home:KT.fans.home,away:KT.fans.away,homeShare:0.1,awayShare:0.04},
shirts:SHIRTS.slice()
};
}
TC.Maidans.IDS.forEach(function(id){TC.Stadium.defineVenue(META[id],styleOf(id),builderOf(id));});
})(window.TC=window.TC||{});
