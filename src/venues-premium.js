

















(function(TC){
'use strict';
if(!TC.Stadium|| !TC.Stadium.defineVenue)return;
var K=TC.Stadium.kit||{};


var META={
lantern:{id:'lantern',name:'Brabourne Stadium',short:'Brabourne',country:null,time:'night',kind:'arena',capacity:62000,premium:true,
ambience:['big-crowd','drums','horns','pa','city'],
pitch:{pace:0.6,spin:0.4,bounce:0.65,kind:'flat'},
blurb:'Sixty-two thousand seats under a roof that glows like a paper lantern. You can see the light towers from the next city.'},
highmist:{id:'highmist',name:'University Oval',short:'University Oval',country:null,time:'day',kind:'club',capacity:4000,premium:true,
ambience:['mountain-wind','birds','cowbells','sheep'],
pitch:{pace:0.55,spin:0.45,bounce:0.6,kind:'green'},
blurb:'A meadow between the mountains, with mist in the valley until eleven. A waterfall runs behind long-on.'},
wrenfield:{id:'wrenfield',name:'St Lawrence Ground',short:'St Lawrence',country:null,time:'day',kind:'stadium',capacity:18000,premium:true,
ambience:['birds','church-bells','pigeons'],
pitch:{pace:0.45,spin:0.6,bounce:0.45,kind:'dry'},
blurb:'Founded 1868. The pavilion clock strikes eleven for the first ball and has never been wrong about it. The picket fence is painted by hand, every spring.'}
};


function clamp01(v){return v<0?0:v>1?1:v;}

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


function clockFace(B,cx,cy,z,r,hh,mm,rim){
var n=16,k,t0,t1;
for(k=0;k<n;k++){
t0=k/n*K.TAU;t1=(k+1)/n*K.TAU;
B.triH([cx,cy,z+0.02],[cx+Math.sin(t0)*(r+0.28),cy+Math.cos(t0)*(r+0.28),z+0.02],[cx+Math.sin(t1)*(r+0.28),cy+Math.cos(t1)*(r+0.28),z+0.02],rim||'#2E3238',[0,0,1]);
B.triH([cx,cy,z+0.05],[cx+Math.sin(t0)*r,cy+Math.cos(t0)*r,z+0.05],[cx+Math.sin(t1)*r,cy+Math.cos(t1)*r,z+0.05],'#FBF7EA',[0,0,1]);
}
for(k=0;k<12;k++){
var a=k/12*K.TAU,L=k%3===0?0.22:0.12,w=k%3===0?0.07:0.04,s=Math.sin(a),c=Math.cos(a),px=c*w,py= -s*w;
var r0=r*0.8,r1=r0+r*L;
B.quadH([cx+s*r0-px,cy+c*r0-py,z+0.07],[cx+s*r0+px,cy+c*r0+py,z+0.07],[cx+s*r1+px,cy+c*r1+py,z+0.07],[cx+s*r1-px,cy+c*r1-py,z+0.07],'#1E2226',[0,0,1]);
}
[[(hh%12+mm/60)/12,0.52,0.09],[mm/60,0.8,0.06]].forEach(function(hd){
var ang=hd[0]*K.TAU,dx=Math.sin(ang),dy=Math.cos(ang),px= -dy*hd[2],py=dx*hd[2],L=r*hd[1];
B.quadH([cx+px,cy+py,z+0.1],[cx-px,cy-py,z+0.1],[cx+dx*L-px*0.5,cy+dy*L-py*0.5,z+0.1],[cx+dx*L+px*0.5,cy+dy*L+py*0.5,z+0.1],'#15181C',[0,0,1]);
});
}


function picketFence(ctx,r,h,gaps){
var S=64,cv=K.makeCanvas(S,S),g=cv.getContext('2d');
g.clearRect(0,0,S,S);
for(var i=0;i<2;i++){
var x=4+i*32;
g.fillStyle='#FAF8F2';g.beginPath();g.moveTo(x,S);g.lineTo(x,10);g.lineTo(x+10,0);g.lineTo(x+20,10);g.lineTo(x+20,S);g.closePath();g.fill();
g.fillStyle='rgba(0,0,0,0.07)';g.fillRect(x+15,10,5,S-10);
}
g.fillStyle='#ECE8DE';g.fillRect(0,22,S,6);g.fillRect(0,50,S,6);
var tex=ctx.tex(K.canvasTexture(cv,{repeat:true,aniso:ctx.aniso}));
var mat=ctx.mat(new THREE.MeshLambertMaterial({map:tex,alphaTest:0.5,side:THREE.DoubleSide}));

var cuts=(gaps||[]).map(function(gp){var hw=gp[1]/r/2;return[gp[0]-hw,gp[0]+hw];}).sort(function(p,q){return p[0]-q[0];});
var arcs=[],start=cuts.length?cuts[cuts.length-1][1]-K.TAU:0;
if(!cuts.length)arcs.push([0,K.TAU]);
cuts.forEach(function(c){arcs.push([start,c[0]]);start=c[1];});
arcs.forEach(function(ar,k){
var len=ar[1]-ar[0];
if(len<=0.002)return;
var t=tex;
if(k>0){t=ctx.tex(tex.clone());t.needsUpdate=true;}
t.repeat.set(Math.max(1,Math.round(len*r/0.62)),1);
var m=k>0?ctx.mat(mat.clone()):mat;
m.map=t;
var geo=ctx.geom(new THREE.CylinderGeometry(r,r,h,Math.max(8,Math.round(len/K.TAU*220)),1,true,K.PI-ar[1],len));
var fence=new THREE.Mesh(geo,m);
fence.position.y=h/2;fence.name='picket-fence'+(k?'-'+k:'');
ctx.group.add(fence);
});
}








function paintCrowd(cv,rng,lit){
var g=cv.getContext('2d'),W=512,H=128,k=cv.width/W;
g.setTransform(k,0,0,cv.height/H,0,0);
var BG=lit?'#22283E':'#3A4058',SEAT=lit?'#363E60':'#4E5676',EDGE=lit?'#161A2A':'#2A2E40';
var SH=[['#ECE8E0',0.22],['#F4F2EE',0.14],['#D8DCE4',0.12],['#F0B04A',0.16],['#E8962E',0.08],['#2E3C7A',0.1],['#46C2DA',0.1],['#D04A40',0.05],['#7A5CC0',0.03]];
var SKIN=['#F0CDB0','#D6A27A','#A86F4C','#6E4630'],HAIR=['#2A1C14','#3A2A1E','#6B4A2E','#C8A060','#1A1A1E'];
function shirt(){var r=rng(),acc=0;for(var i=0;i<SH.length;i++){acc+=SH[i][1];if(r<=acc)return SH[i][0];}return SH[0][0];}
g.fillStyle=BG;g.fillRect(0,0,W,H);
for(var row=0;row<2;row++){
var y0=row*64;
g.fillStyle=SEAT;g.fillRect(0,y0+46,W,18);
g.fillStyle=EDGE;g.fillRect(0,y0+62,W,2);
var x=rng()*6;
while(x<W+20){
var bw=14+rng()*4,gap=2+rng()*3;
if(rng()<0.88){
var cx=x+bw/2,top=y0+28+rng()*4,sk=SKIN[Math.floor(rng()*SKIN.length)];
for(var wx= -1;wx<=1;wx++){
var ox=wx*W,c2=cx+ox;
if(c2< -20||c2>W+20)continue;
g.fillStyle=shirt();g.fillRect(c2-bw/2,top,bw,y0+58-top);
g.fillStyle='rgba(0,0,0,0.28)';g.fillRect(c2+bw/2-4,top,4,y0+58-top);
g.fillStyle=sk;g.beginPath();g.arc(c2,top-6,6.4,0,K.TAU);g.fill();
g.fillStyle=lit?'rgba(255,214,150,0.45)':'rgba(255,255,255,0.25)';g.beginPath();g.arc(c2-1.2,top-5.2,3.6,0,K.TAU);g.fill();
g.fillStyle=HAIR[Math.floor(rng()*HAIR.length)];g.beginPath();g.arc(c2,top-8,6.6,K.PI,K.TAU);g.fill();
}
}
x+=bw+gap;
}
}
g.setTransform(1,0,0,1,0,0);
}


function lanternDecks(D,T,a0,a1,secDeg,backK,lit){
var n=Math.max(1,Math.round((a1-a0)/(secDeg*K.DEG))),PAL=['#FFD68A','#F4F0EA','#9EE4F2','#F4F0EA','#FFC870','#C8D0FF'];
var warm=K.lin('#FFC890'),dim=lit?0.82:1;
for(var i=0;i<n;i++){
var s0=a0+(a1-a0)*i/n,s1=a0+(a1-a0)*(i+1)/n,mid=(s0+s1)/2;
var f=K.lin(PAL[i%PAL.length]).clone(),glow=lit?Math.max(0,1-K.angDist(mid,0)/(55*K.DEG)):0;
f.lerp(warm,glow*0.55).multiplyScalar(dim);
var b=f.clone().multiplyScalar(backK);
K.deckQuads(D,T.r0,T.y0,T.r1,T.y1,s0,s1,Math.max(2,Math.round((s1-s0)/(3*K.DEG))),T.row,18,f,b,5);
}
}




function range(S,o){
var a0=o.a0===undefined?0:o.a0,a1=o.a1===undefined?K.TAU:o.a1,seg=o.seg,R=o.rows,i,j,grid=[];
for(j=0;j<R.length;j++){
var line=[];
for(i=0;i<=seg;i++){
var a=a0+(a1-a0)*i/seg,H=o.h(a),r=R[j][0],f=R[j][1],jt=j>=(o.fixRows||1)&&j<R.length-1&&i>0&&i<seg?o.jit||0:0;
var y= -0.5+(H+0.5)*f+jt*Math.sin(a*97+j*13.1)*0.6;
var rr=r+jt*Math.sin(a*61+j*7.7)*2.5,p=K.polar(rr,a);
line.push({p:[p.x,y,p.z],c:o.col(y,H,f,a)});
}
grid.push(line);
}
for(j=0;j<R.length-1;j++)for(i=0;i<seg;i++){
var A=grid[j][i],B=grid[j][i+1],C=grid[j+1][i+1],Dd=grid[j+1][i];
S.quadH(A.p,B.p,C.p,Dd.p,[A.c,B.c,C.c,Dd.c],[0,1,0]);
}
}


function bandCol(y,bands,haze,k){
var c=null,i;
for(i=bands.length-1;i>=0;i--)if(y>=bands[i][0]){c=K.lin(bands[i][1]).clone();if(i<bands.length-1){var t=clamp01((y-bands[i][0])/Math.max(1,bands[i+1][0]-bands[i][0]));if(t>0.75)c.lerp(K.lin(bands[i+1][1]),(t-0.75)*2);}break;}
if(!c)c=K.lin(bands[0][1]).clone();
return c.lerp(haze,k);
}


function buildLantern(ctx){
var S=ctx.S,E=ctx.E,D=ctx.D,G=ctx.G,rng=ctx.rng,DEG=K.DEG,TAU=K.TAU,PI=K.PI,polar=K.polar,i,k,SEG=120;
var lit=ctx.time!=='day';
var sec=8.5*DEG,HA=14*DEG;
var tier=ctx.detail.tier,lean=tier==='low'||tier==='potato';
function inScreen(a){return K.angDist(a,0)<sec||K.angDist(a,PI)<sec;}
var GOLD=lit?'#FFC468':'#E6D6B4',GOLD2=lit?'#F2A24A':'#D2C29E',CYAN=lit?'#3EE6FF':'#7C949C',LAMP=lit?'#FFF8EA':'#B6BAC0';
S.jit=0.04;
S.ring(77.9,-0.02,80.4,-0.02,0,TAU,120,'#4C5060','up');
S.ring(130,-0.02,760,-0.02,0,TAU,48,lit?'#1E2030':'#7A7E86','up');

K.wallRing(S,80.2,0,2.5,0,TAU,SEG,'#10162E','in');
K.wallRing(E,80.17,2.5,2.85,0,TAU,SEG,CYAN,'in');
S.ring(80.15,2.86,80.9,2.86,0,TAU,SEG,'#C9CCD6','up');
var T0={r0:80.9,y0:2.86,r1:99,y1:12.6},T1={r0:103,y0:18.2,r1:127,y1:38.5};
function tierY(T,r){return T.y0+(T.y1-T.y0)*(r-T.r0)/(T.r1-T.r0);}
T0.row=0.88;T1.row=0.94;
[[sec,PI-sec],[PI+sec,TAU-sec]].forEach(function(ar){lanternDecks(D,T0,ar[0],ar[1],17,0.78,lit);});
[[-sec,sec],[PI-sec,PI+sec]].forEach(function(ar){S.ring(T0.r0,T0.y0,T0.r1,T0.y1,ar[0],ar[1],6,'#0E1228','up');});


var CB=102.2,LIP=16.3;
S.ring(99,12.6,CB,12.6,0,TAU,SEG,'#4E4C5C','up');
K.wallRing(S,CB,12.6,LIP,0,TAU,SEG,'#10142A','in');
for(i=0;i<80;i++){
var da=(i+0.5)/80*TAU;
if(inScreen(da)||K.angDist(da,0)<HA)continue;
E.ring(CB-0.05,12.6,CB-0.05,15.1,da-1.1/CB,da+1.1/CB,1,lit?(i%3?'#9A6234':'#C8884A'):'#3A3E4C','in');
}
(lit?E:S).ring(100.15,LIP,CB,LIP,0,TAU,SEG,lit?'#3E2A20':'#8A8C98','down');
K.wallRing(S,100.2,LIP,18.2,0,TAU,SEG,'#181E42','in');
S.ring(100.15,18.2,103,18.2,0,TAU,SEG,'#C9CCD6','up');
for(i=0;i<40;i++){var ca2=(i+0.5)/40*TAU,cq=polar(100.6,ca2);if(!inScreen(ca2))S.beam([cq.x,12.6,cq.z],[cq.x,LIP,cq.z],0.42,'#262A40');}
lanternDecks(D,T1,HA,TAU-HA,19,0.55,lit);
K.wallRing(S,127,38.5,42.5,0,TAU,SEG,'#171B32','in');
S.ring(127,42.5,130,42.5,0,TAU,SEG,'#9EA2AE','up');

K.wallRing(S,130,0,42.5,0,TAU,72,'#3A3C48','out');
E.ring(130.06,6,130.06,40,0,TAU,144,GOLD,'out',function(t,n){return n%2?GOLD:GOLD2;});
S.ring(130.1,4.6,130.1,6,0,TAU,72,'#2A2C36','out');S.ring(130.1,40,130.1,41.4,0,TAU,72,'#2A2C36','out');

for(i=0;i<40;i++){
var aa=(i+0.5)/40*TAU,w=0.5;
if(!inScreen(aa))S.ring(T0.r0+0.05,T0.y0+0.08,T0.r1,T0.y1+0.08,aa-w/T0.r0,aa+w/T0.r0,1,'#4A4860','up');
if(K.angDist(aa,0)>HA)S.ring(T1.r0+0.05,T1.y0+0.08,T1.r1,T1.y1+0.08,aa-w/T1.r0,aa+w/T1.r0,1,'#4A4860','up');
}


var hf=103.2,HG=lit?'#FFC064':'#E6D6B4',HG2=lit?'#8A4A22':'#C8B898';
K.wallRing(S,hf,T1.y0,38.5,-HA,HA,10,'#141A2C','in');
for(k=0;k<30;k++){
var sa0= -HA+2*HA*(k+0.16)/30,sa1= -HA+2*HA*(k+0.84)/30,q0=polar(hf-0.06,sa0),q1=polar(hf-0.06,sa1),hm=(sa0+sa1)/2;
E.quadH([q0.x,19.6,q0.z],[q1.x,19.6,q1.z],[q1.x,36.4,q1.z],[q0.x,36.4,q0.z],[HG,HG,HG2,HG2],[-Math.sin(hm),0,Math.cos(hm)]);
}
[19.2,27.6,36.2].forEach(function(yb){S.ring(hf-0.14,yb,hf-0.14,yb+0.6,-HA,HA,10,'#1A1A24','in');});
S.ring(hf-2.2,37.8,127,38.5,-HA,HA,10,'#D8D4CC','up');
ctx.signs.push({x:0,y:36.9,z: -(hf-0.35),yaw:0,s:2.1,cell:K.CELL.VENUE});


var RF={r0:111,r1:141};
function roofY(a){return 51-5*Math.cos(2*a);}
var RS=lean?96:144;
for(i=0;i<RS;i++){
var ra0=i/RS*TAU,ra1=(i+1)/RS*TAU,y0=roofY(ra0),y1=roofY(ra1);
var p00=polar(RF.r0,ra0),p01=polar(RF.r0,ra1),p10=polar(RF.r1,ra0),p11=polar(RF.r1,ra1);
S.quadH([p00.x,y0+7,p00.z],[p01.x,y1+7,p01.z],[p11.x,y1+4.5,p11.z],[p10.x,y0+4.5,p10.z],lit?'#4E5262':'#E8E6E2',[0,1,0]);
(lit?E:S).quadH([p00.x,y0,p00.z],[p01.x,y1,p01.z],[p11.x,y1-1.5,p11.z],[p10.x,y0-1.5,p10.z],lit?(i%2?'#4A3424':'#3E2C20'):'#9CA0AA',[0,-1,0]);
E.quadH([p00.x,y0,p00.z],[p01.x,y1,p01.z],[p01.x,y1+7,p01.z],[p00.x,y0+7,p00.z],i%2?GOLD:GOLD2,[-Math.sin(ra0),0,Math.cos(ra0)]);
S.quadH([p10.x,y0-1.5,p10.z],[p11.x,y1-1.5,p11.z],[p11.x,y1+4.5,p11.z],[p10.x,y0+4.5,p10.z],'#3A3C48',[Math.sin(ra0),0,-Math.cos(ra0)]);
}
for(i=0;i<48;i++){
var la=(i+0.5)/48*TAU,lq=polar(RF.r0+1.2,la),ly=roofY(la)-0.7;
E.frame(lq.x,ly,lq.z,K.yawToCenter(lq.x,lq.z));
E.quad([-1.6,-0.55,0],[1.6,-0.55,0],[1.6,0.35,0.4],[-1.6,0.35,0.4],LAMP);
if(lit&&i%2===0)G.add(lq.x-Math.sin(la)*1.4,ly-0.4,lq.z+Math.cos(la)*1.4,7.5,'#FFF0CC',0.5);
}
E.identity();

var TW=[30,-30,150,-150],TR=156,TH=98;
TW.forEach(function(d){
var ma=d*DEG;
K.floodTower(ctx,ma,TR,TH,false,17,9.5,8,5,1.0);
var tp=polar(TR,ma);
[-26,-12,12,26].forEach(function(off){
var ca=ma+off*DEG,cp=polar(RF.r1-1,ca);
S.beam([tp.x,TH-8,tp.z],[cp.x,roofY(ca)+4.6,cp.z],0.22,'#C8CCD4');
});
if(!lit)return;
for(var s=1;s<=4;s++){var f=s/5;G.add(tp.x*(1-f*0.55),TH-f*46,tp.z*(1-f*0.55),6.5+s*1.8,'#FFF4DA',0.032);}
});


var LC=lit?['#FFC468','#FF6A4A','#FFC468','#FFD890']:['#E8D8B8','#C85A48','#E8D8B8','#D8C8A0'];
for(i=0;i<40;i++){
var s0=i/40*TAU,s1=(i+1)/40*TAU;
if(inScreen((s0+s1)/2)||K.angDist((s0+s1)/2,0)<12*DEG||K.angDist((s0+s1)/2,PI)<12*DEG)continue;
var per=tier==='potato'?4:lean?5:6;
for(k=1;k<per;k++){
var tq=k/per,an=s0+(s1-s0)*tq,lp2=polar(99.6,an),ly2=15.9-1.3*4*tq*(1-tq);
E.cyl(lp2.x,ly2-0.75,lp2.z,0.52,0.52,1.1,5,LC[(i+k)%4],false,false);
if(lit)G.add(lp2.x,ly2-0.2,lp2.z,2.6,LC[(i+k)%4],0.42);
}
}


if(lit){
K.wallRing(E,100.17,LIP+0.18,18.0,0,TAU,SEG,'#0E2E5A','in');
K.wallRing(E,100.15,LIP+0.02,LIP+0.2,0,TAU,SEG,CYAN,'in');
K.wallRing(E,100.15,18.0,18.16,0,TAU,SEG,GOLD,'in');
}
for(k=0;k<64;k++){
var rb=(k+0.5)/64*TAU;
if(K.angDist(rb,0)<HA+1.5*DEG)continue;
var rq=polar(126.9,rb);
ctx.ribbons.push({x:rq.x,y:39.6,z:rq.z,yaw:K.yawToCenter(rq.x,rq.z),s:1.8,idx:k+7});
}

var bs=polar(109.5,PI),bsYaw=K.yawToCenter(bs.x,bs.z);
S.frame(bs.x,0,bs.z,bsYaw);
S.box(-16,28.6,-1.6,16,45.4,0.2,'#101218','b');
S.box(-16.4,45.4,-1.8,16.4,45.9,0.8,'#2A2E36','');
S.identity();
E.frame(bs.x,0,bs.z,bsYaw);E.box(-15.6,28.6,0.2,15.6,28.85,0.6,CYAN,'b');E.identity();
var sc=new THREE.Vector3(0,37.0,0.32).applyAxisAngle(new THREE.Vector3(0,1,0),bsYaw);
ctx.bigScreen={w:31.2,h:16.4,x:bs.x+sc.x,y:37.0,z:bs.z+sc.z,yaw:bsYaw};

K.skyline(ctx,320,520,lean?30:46,28,150,lit?['#221E36','#2A2442','#1E2236','#302A46']:['#B8B4AC','#A8A49C','#C4C0B6'],lit?0.16:0);
if(lit){
for(i=0;i<90;i++){
var ha=(i+rng())/90*TAU,hp=polar(150+(i%2)*2.4,ha),hy=K.yawToCenter(hp.x,hp.z);
E.frame(hp.x,0.4,hp.z,hy+PI/2);
E.box(-0.9,0,-0.25,0.9,0.35,0.25,i%2?'#FFE8C0':'#FF5040','b');
}
E.identity();
}
S.ring(146,0.01,155,0.01,0,TAU,72,lit?'#2C2E38':'#5A5E66','up');

var painted=false,prng=TC.Util&&TC.Util.makeRng?TC.Util.makeRng(0x1A47E2):Math.random;
ctx.anims.push(function(){
if(painted)return;
painted=true;
var dm=ctx.group.getObjectByName('seat-decks'),map=dm&&dm.material?dm.material.map:null;
if(!map|| !map.image|| !map.image.getContext)return;
try{paintCrowd(map.image,prng,lit);map.needsUpdate=true;}catch(e){}
});

var lower=[],upper=[],rr,q;
for(q=0;q<12;q++){rr=T0.r0+(q+0.5)*0.88;K.addSeatRow(lower,rr,tierY(T0,rr),0,TAU,0.6,function(a){return inScreen(a)||Math.abs((a*40/TAU)%1-0.5)<0.03;});}
for(q=0;q<9;q++){rr=T1.r0+(q+0.5)*0.94;K.addSeatRow(upper,rr,tierY(T1,rr),0,TAU,0.66,function(a){return K.angDist(a,0)<HA+DEG||Math.abs((a*40/TAU)%1-0.5)<0.03;});}
ctx.seatGroups.push({seats:lower,share:0.62});
ctx.seatGroups.push({seats:upper,share:0.38});
}


function buildHighmist(ctx){
var S=ctx.S,E=ctx.E,G=ctx.G,rng=ctx.rng,DEG=K.DEG,TAU=K.TAU,PI=K.PI,polar=K.polar,i;
var gap=10*DEG;
var dusk=ctx.time==='dusk'||ctx.time==='night'||ctx.time==='evening';
S.jit=0.1;
S.ring(77.9,-0.02,80,-0.02,0,TAU,120,'#5EA24A','up');
var bankY=bank(S,[[80,0],[81.5,0.4],[85,1.8],[89,3.0],[93,3.7],[96,3.3],[99,0.8],[101.5,0]],gap,TAU-gap,110,
['#5FA24A','#69AA52','#76B15B','#84B862','#6E9E50','#5E9046','#567F40']);
S.ring(80,-0.02,101.5,-0.02,-gap,gap,6,'#61A24B','up');
S.ring(101.5,0,210,0,0,TAU,72,'#5C9846','up');
S.ring(210,0,900,0,0,TAU,48,'#567F42','up');

var FL=['#FFFFFF','#F6D84A','#B48CE0','#FFFFFF','#F2A0C0'];
S.jit=0.12;
for(i=0;i<260;i++){
var fa=gap+rng()*(TAU-2*gap),fr=82+rng()*15,fp=polar(fr,fa),fy=bankY(fr)+0.05,fs=0.18+rng()*0.16;
S.triH([fp.x-fs,fy,fp.z],[fp.x+fs,fy,fp.z+fs*0.4],[fp.x,fy,fp.z-fs],FL[i%FL.length],[0,1,0]);
}

S.jit=0.08;
function ridgeH(a){
var d=K.angDist(a,0),open=d<30*DEG?0.35+0.65*Math.sin(d/(30*DEG)*PI/2):1;
var cliff=K.angDist(a,-38*DEG)<16*DEG?26*Math.cos(K.angDist(a,-38*DEG)/(16*DEG)*PI/2):0;
return Math.max(6,(38+14*Math.sin(a*3+0.9)+8*Math.sin(a*7+0.3)+4*Math.sin(a*13))*open+cliff);
}




var HZ=K.lin(dusk?'#5E5878':'#8EA8C8');
function snowLine(a,s0){return s0*(0.88+0.12*Math.sin(a*23+1.3)+0.06*Math.sin(a*71));}
function gully(a){return Math.sin(a*53+0.7)*Math.sin(a*19)>0.42;}
range(S,{rows:[[236,0],[257,0.25],[278,0.5],[299,0.75],[320,1],[420,0.35]],seg:96,h:ridgeH,fixRows:6,
col:function(y,H,f,a){
var c=bandCol(y,[[-1,'#2A4C30'],[0.62*H,'#3C6638'],[0.84*H,'#5A8448']],HZ,0.05);
if(f===1&&H>52&&Math.sin(a*41)>0.2)c=K.lin('#6E7064').clone().lerp(HZ,0.08);
return c.multiplyScalar(0.92+0.12*Math.sin(a*37+y*0.2));
}});
function nearH(a){
var d=K.angDist(a,2*DEG),open=d<26*DEG?0.5+0.5*Math.sin(d/(26*DEG)*PI/2):1;
return(88+22*Math.sin(a*5+0.4)+14*Math.abs(Math.sin(a*11+1.7))+8*Math.sin(a*23))*open;
}
range(S,{rows:[[470,0],[495,0.3],[520,0.58],[540,0.8],[552,0.92],[560,1],[690,0.4]],seg:110,h:nearH,jit:3,
col:function(y,H,f,a){
var sl=Math.max(snowLine(a,104),0.9*H),c=y>sl&& !(gully(a)&&y<sl*1.1)?K.lin('#EEF3F8').clone().lerp(HZ,0.12)
:bandCol(y,[[-1,'#22442C'],[46,'#3A5C36'],[64,'#4A4E5A'],[86,'#3E4250']],HZ,0.16);
return c.multiplyScalar(0.9+0.14*Math.sin(a*29+y*0.11));
}});
function farH(a){
var pk=K.angDist(a,2*DEG);
return 128+22*Math.sin(a*3+2.4)+16*Math.abs(Math.sin(a*9+1.1))+8*Math.sin(a*21+0.5)+
(pk<0.32?62*Math.pow(Math.cos(pk/0.32*PI/2),1.6):0);
}
range(S,{rows:[[700,0],[730,0.36],[756,0.62],[778,0.8],[796,0.92],[810,1],[900,0.45]],seg:120,h:farH,jit:4,
col:function(y,H,f,a){
var sl=Math.max(snowLine(a,112),0.86*H),c=y>sl&& !(gully(a+0.3)&&y<sl*1.08)?K.lin('#F6F9FD').clone().lerp(HZ,0.1)
:bandCol(y,[[-1,'#2A4A3C'],[40,'#46505E'],[90,'#3E4656']],HZ,0.34);
return c.multiplyScalar(0.9+0.12*Math.sin(a*31+y*0.09));
}});


var WA= -38*DEG,H0=236,H1=320,WH=ridgeH(WA);
function onSlope(r,da,lift){var aa=WA+da/r,f=clamp01((r-H0)/(H1-H0)),p=polar(r,aa);return[p.x,-0.5+(ridgeH(aa)+0.5)*f+lift,p.z];}
S.jit=0.05;
for(var st2=0;st2<6;st2++){
var ra0=H0+(H1-H0-4)*st2/6,ra1=H0+(H1-H0-4)*(st2+1)/6,wdt=14-st2*1.2;
S.quadH(onSlope(ra0,-wdt,1.2),onSlope(ra0,wdt,1.2),onSlope(ra1,wdt-1.2,1.2),onSlope(ra1,-wdt+1.2,1.2),st2%2?'#4A4E4C':'#545852',[0,1,0]);
S.quadH(onSlope(ra0,-2.2,1.9),onSlope(ra0,2.2,1.9),onSlope(ra1,1.6,1.9),onSlope(ra1,-1.6,1.9),st2%2?'#EEF6FA':'#FFFFFF',[0,1,0]);
}
var pool=[],pk2,wf=polar(H0-6,WA);
for(pk2=0;pk2<10;pk2++)pool.push(polar(H0-6+9*Math.sin(pk2/10*TAU),WA+0.045*Math.cos(pk2/10*TAU)));
for(pk2=0;pk2<10;pk2++)S.triH([wf.x,0.05,wf.z],[pool[pk2].x,0.05,pool[pk2].z],[pool[(pk2+1)%10].x,0.05,pool[(pk2+1)%10].z],'#5E9AB0',[0,1,0]);
var sp=polar(122,WA-0.25),sm=polar(170,WA-0.08);
[[wf,sm],[sm,sp]].forEach(function(seg2){
var a0=seg2[0],a1=seg2[1],dx=a1.x-a0.x,dz=a1.z-a0.z,L=Math.sqrt(dx*dx+dz*dz)||1,nx= -dz/L*1.6,nz=dx/L*1.6;
S.quadH([a0.x-nx,0.04,a0.z-nz],[a0.x+nx,0.04,a0.z+nz],[a1.x+nx,0.04,a1.z+nz],[a1.x-nx,0.04,a1.z-nz],'#6AA6B8',[0,1,0]);
});
S.jit=0.04;
if(!dusk){var spr=polar(H0-2,WA);G.add(spr.x,6,spr.z,16,'#FFFFFF',0.14);}

for(i=0;i<40;i++){
var ma=(i+rng()*0.5)/40*TAU,mr=400+rng()*70,mp=polar(mr,ma);
if(K.angDist(ma,0)<22*DEG)continue;
G.add(mp.x,18+rng()*16,mp.z,70+rng()*30,'#F4F8FA',dusk?0.025:0.075);
}


var pz= -90,STONE='#8E8C86',PLASTER='#F2EEE4',LARCH='#7E5232',LARCH2='#6A4428',SHINGLE='#5A4232';
S.frame(0,0,pz,0);S.jit=0.03;
S.box(-11.2,0,-6.2,11.2,1.0,5.2,STONE,'b');
S.box(-10.2,1.0,-5.2,10.2,4.4,4.2,PLASTER,'b');
[-7.2,-3.6,3.6,7.2].forEach(function(x){
S.window(x,2.7,4.2,1.4,1.5,0,'#6B4A2E','#33475A');
S.panel(x-1.15,2.7,4.2,0.7,1.7,0,'#2F6B4A',0.04);S.panel(x+1.15,2.7,4.2,0.7,1.7,0,'#2F6B4A',0.04);
});
S.panel(0,2.25,4.2,1.7,2.5,0,'#5A3A22',0.03);
S.box(-10.6,4.4,-5.6,10.6,7.8,4.4,LARCH,'b');
for(var lg=0;lg<6;lg++)S.box(-10.62,4.6+lg*0.55,4.4,10.62,4.66+lg*0.55,4.46,LARCH2,'bt');
[-7.2,-3.6,3.6,7.2].forEach(function(x){S.window(x,6.1,4.46,1.3,1.3,0,'#EDE6D2','#33475A');});

S.box(-11.4,4.25,4.4,11.4,4.55,6.6,LARCH2,'');
S.box(-11.4,4.55,6.4,11.4,5.45,6.6,LARCH,'b');
for(var bx= -11.2;bx<=11.3;bx+=0.55)S.box(bx-0.05,4.55,6.38,bx+0.05,5.45,6.42,'#F2E8D4','bt');
S.box(-11.4,5.45,6.45,11.4,5.8,6.85,LARCH2,'b');
var GER=['#D8344A','#F06A9A','#E8344A','#FFFFFF','#C82848'];
for(var gx= -11.1;gx<=11.1;gx+=0.32)S.box(gx-0.13,5.8,6.5,gx+0.13,6.05+rng()*0.12,6.8,GER[Math.floor(rng()*GER.length)],'b');
for(var px= -11;px<=11.1;px+=5.5)S.box(px-0.16,4.55,6.38,px+0.16,8.6,6.7,LARCH2,'b');

S.slab([-12.6,7.4,8.4],[0,13.2,8.4],[0,13.2,-7.2],[-12.6,7.4,-7.2],0.38,SHINGLE,'#3E2C20');
S.slab([0,13.2,8.4],[12.6,7.4,8.4],[12.6,7.4,-7.2],[0,13.2,-7.2],0.38,SHINGLE,'#3E2C20');
S.triH([-10.6,7.8,4.42],[10.6,7.8,4.42],[0,12.6,4.42],LARCH,[0,0,1]);
S.beam([-12.4,7.2,8.45],[0,12.95,8.45],0.32,'#F2E8D4');S.beam([0,12.95,8.45],[12.4,7.2,8.45],0.32,'#F2E8D4');
S.box(-9.2,13.0,-2.6,-7.8,16.4,-1.2,STONE,'b');S.box(-9.4,16.4,-2.8,-7.6,16.8,-1.0,'#6E6C66','b');
K.side(ctx,'highmist-chalet',function(){
S.push(new THREE.Matrix4().makeTranslation(-13.2,0,1.4));K.bits.woodpile(S,2.6);S.pop();
});
S.identity();S.jit=0.06;
ctx.signs.push({x:0,y:9.1,z:pz+4.5,yaw:0,s:0.95,cell:K.CELL.VENUE});
K.smoke(ctx,-8.5,16.8,pz-1.9,{puffs:5,height:7,r0:0.4,r1:1.4,driftX:0.7,driftZ: -0.4,col:'#D8D6D2',top:'#F0EFEC'});
ctx.balcony=[-9.6,-7.6,-5.6,-3.6,-1.6,1.6,3.6,5.6,7.6,9.6].map(function(x){return{x:x,y:4.55,z:pz+5.5,yaw:0};});

var stands=[];
[58,-58].forEach(function(d){
var a0=(d-7)*DEG,a1=(d+7)*DEG;
S.ring(84,1.6,92,4.8,a0,a1,8,'#7A5A3C','up');
K.wallRing(S,92,0,6.8,a0,a1,8,'#EDE6D4','in');
S.ring(83,6.0,93.5,7.2,a0-0.3*DEG,a1+0.3*DEG,8,'#2F6B4A','up');
S.ring(83,5.85,93.5,7.05,a0-0.3*DEG,a1+0.3*DEG,8,'#E8E2D2','down');
for(var c=0;c<=4;c++){var cp=polar(83.4,a0+(a1-a0)*c/4);S.beam([cp.x,bankY(83.4),cp.z],[cp.x,6.0,cp.z],0.18,'#F4F0E6');}
[85,87,89,91].forEach(function(rr){K.addSeatRow(stands,rr,1.6+(rr-84)*0.4,a0+0.5*DEG,a1-0.5*DEG,0.62);});
});
var hut=polar(96,152*DEG),hYaw=K.yawToCenter(hut.x,hut.z);
S.frame(hut.x,bankY(96)-0.2,hut.z,hYaw);
S.box(-4,0,-2.5,4,3.4,2.5,STONE,'b');
S.slab([-4.6,3.3,3.0],[4.6,3.3,3.0],[4.6,4.8,0],[-4.6,4.8,0],0.2,SHINGLE,'#3E2C20');
S.slab([4.6,3.3,-3.0],[-4.6,3.3,-3.0],[-4.6,4.8,0],[4.6,4.8,0],0.2,SHINGLE,'#3E2C20');
S.box(-3.6,0.9,2.5,3.6,3.0,2.62,'#1E2420','b');
for(var d2=0;d2<6;d2++)S.box(-3.1+d2*1.1,1.35,2.62,-2.4+d2*1.1,2.55,2.66,'#F4F0E6','b');
K.side(ctx,'highmist-hut',function(){
['2','0','4','7','3','1'].forEach(function(d,k){K.bits.digits(S,d,-2.99+k*1.1,1.55,2.67,0.82,'#1E2420',70+k);});
});
S.identity();

var pine=ctx.inst.pine||(ctx.inst.pine=[]),oak=ctx.inst.oak||(ctx.inst.oak=[]);
var PC=['#2E5C38','#2A5433','#34643E','#264C2E'],BC=['#8DBA5A','#7FB050','#9CC468','#76A84A'];
for(i=0;i<70;i++){
var ta=rng()*TAU;
if(K.angDist(ta,0)<15*DEG)continue;
var tr=102+rng()*16,tq=polar(tr,ta),birch=rng()<0.4;
(birch?oak:pine).push({x:tq.x,y:0,z:tq.z,yaw:rng()*TAU,s:birch?0.85+rng()*0.3:1.2+rng()*0.7,color:birch?BC[i%BC.length]:PC[i%PC.length]});
}
[[-17,-96,1.7],[18,-97,1.8],[-25,-101,1.5],[27,-103,1.6],[-10,-112,1.9],[11,-114,2.0]].forEach(function(t){pine.push({x:t[0],y:0,z:t[1],yaw:rng()*TAU,s:t[2],color:PC[0]});});
for(i=0;i<110;i++){
var fa2=rng()*TAU,fr2=150+rng()*120;
if(K.angDist(fa2,WA)<5*DEG&&fr2>180)continue;
var fq=polar(fr2,fa2);
pine.push({x:fq.x,y:0,z:fq.z,yaw:rng()*TAU,s:1.6+rng()*1.2,color:PC[i%PC.length]});
}
var herd=K.animals?K.animals(ctx):null;
if(herd)[[138,82,0.4,'#8A5A3A'],[141,88,-1.2,'#F4F0E8'],[146,79,2.2,'#6E4A30'],[150,95,0.9,'#8A5A3A'],[144,268,-0.6,'#F4F0E8']].forEach(function(c,ci){
var cq=polar(c[0],c[1]*DEG);herd.cow(cq.x,cq.z,c[2],1,c[3],ci*1.7);
});

var bankSeats=[],BL=['#C62828','#1565C0','#F9A825','#2E7D32','#EDE7F6','#AD1457'];
[82.6,84.8,87.0,89.2,91.4].forEach(function(rr,ri){
K.addSeatRow(bankSeats,rr,0,gap+3*DEG,TAU-gap-3*DEG,0.8,function(a){
var dens=0.5+0.5*Math.sin(a*6+ri)*Math.sin(a*2.7+1.1);
return rng()>0.2+dens*0.75||K.angDist(a,58*DEG)<8*DEG||K.angDist(a,-58*DEG)<8*DEG;
});
});
bankSeats.forEach(function(s){s.y=bankY(Math.sqrt(s.x*s.x+s.z*s.z))-0.3;});
for(i=0;i<22;i++){
var ba=gap+0.2+rng()*(TAU-2*gap-0.4),br=82.5+rng()*8,bw=1.0+rng()*0.5,bd=0.8+rng()*0.4,dA=bw/br/2;
var c00=polar(br-bd/2,ba-dA),c10=polar(br-bd/2,ba+dA),c11=polar(br+bd/2,ba+dA),c01=polar(br+bd/2,ba-dA);
var yA=bankY(br-bd/2)+0.04,yB=bankY(br+bd/2)+0.04;
S.quadH([c00.x,yA,c00.z],[c10.x,yA,c10.z],[c11.x,yB,c11.z],[c01.x,yB,c01.z],BL[i%BL.length],[0,1,0]);
}
ctx.seatGroups.push({seats:bankSeats,share:0.8});
ctx.seatGroups.push({seats:stands,share:0.2});
}






var BAY_ROOF=[['#56646A','#4E5C62'],['#56646A','#4E5C62'],['#6E7E8C','#62707E'],['#7A7462','#6C6656'],['#4A565C','#424E54']];
function oldStand(ctx,a0,a1,bays,list,si){
var S=ctx.S,D=ctx.D,polar=K.polar,DEG=K.DEG,k;
var R0=81.6,R1=94,Y0=0.7,Y1=6.4,RF=82.2,RB=95.4,EAVE=10.4,RIDGE=13.2;
K.deckQuads(D,R0,Y0,R1,Y1,a0,a1,Math.max(6,bays*2),0.82,16,'#FFF4DE','#E8D8BC',4);
S.ring(80.9,0,R0,Y0,a0,a1,bays*2,'#E8E0CC','up');
K.wallRing(S,80.9,0,Y0,a0,a1,bays*2,'#F2ECDC','in');
K.wallRing(S,R1+0.1,Y1,EAVE,a0,a1,bays*2,'#8A4634','in');
K.wallRing(S,RB,0,EAVE+0.6,a0,a1,bays*2,'#7E3E2E','out');
S.ring(RF,EAVE-0.05,RB,EAVE-0.05,a0,a1,bays*2,'#3A3226','down');
K.wallRing(S,RF-0.05,EAVE-0.55,EAVE,a0,a1,bays*2,'#EFE6CF','in');
[a0,a1].forEach(function(ae,ei){
var pa=polar(R0,ae),pb=polar(RB,ae),t=[Math.cos(ae)*(ei?1: -1),0,Math.sin(ae)*(ei?1: -1)];
S.quadH([pa.x,0,pa.z],[pb.x,0,pb.z],[pb.x,EAVE,pb.z],[pa.x,EAVE,pa.z],'#E6DCC4',t);
});
for(k=0;k<bays;k++){
var b0=a0+(a1-a0)*k/bays,b1=a0+(a1-a0)*(k+1)/bays,bm=(b0+b1)/2;
var f0=polar(RF,b0),f1=polar(RF,b1),fm=polar(RF,bm),r0p=polar(RB,b0),r1p=polar(RB,b1),rm=polar(RB,bm);
var inN=[-Math.sin(bm),0,Math.cos(bm)],hq=K.hash(si||0,k,31),rc=BAY_ROOF[Math.floor(hq*BAY_ROOF.length)];
var RG=RIDGE+(K.hash(si||0,k,32)-0.5)*0.9,gq=K.hash(si||0,k,33),gab=gq<0.18?'#FBF8F0':gq<0.3?'#DCCFB0':'#EFE6CF';
S.quadH([f0.x,EAVE,f0.z],[r0p.x,EAVE,r0p.z],[rm.x,RG,rm.z],[fm.x,RG,fm.z],rc[0],[0,1,0]);
S.quadH([fm.x,RG,fm.z],[rm.x,RG,rm.z],[r1p.x,EAVE,r1p.z],[f1.x,EAVE,f1.z],rc[1],[0,1,0]);
S.triH([f0.x,EAVE,f0.z],[f1.x,EAVE,f1.z],[fm.x,RG,fm.z],gab,inN);
var gc=polar(RF-0.06,bm);
S.frame(gc.x,0,gc.z,K.yawToCenter(gc.x,gc.z));
S.panel(0,EAVE+1.0,0,0.9,0.9,0,'#2E3A2E',0.02);
for(var v=0;v<6;v++){
var vx0= -((RF*(b1-b0))/2)+v*(RF*(b1-b0))/6,vx1=vx0+(RF*(b1-b0))/6;
S.triH([vx0,EAVE-0.55,0.02],[vx1,EAVE-0.55,0.02],[(vx0+vx1)/2,EAVE-0.95,0.02],'#EFE6CF',[0,0,1]);
}
S.identity();
var cpos=polar(RF+0.3,b0);
S.beam([cpos.x,Y0,cpos.z],[cpos.x,EAVE-0.5,cpos.z],0.2,'#1F3B2A');
}
var ce=polar(RF+0.3,a1);S.beam([ce.x,Y0,ce.z],[ce.x,EAVE-0.5,ce.z],0.2,'#1F3B2A');
for(k=0;k<6;k++){var rr=R0+(k+0.5)*0.82;K.addSeatRow(list,rr,Y0+(Y1-Y0)*(rr-R0)/(R1-R0),a0+0.6*DEG,a1-0.6*DEG,0.62);}
}
function buildWrenfield(ctx){
var S=ctx.S,E=ctx.E,rng=ctx.rng,DEG=K.DEG,TAU=K.TAU,PI=K.PI,polar=K.polar,i;
var BRICK='#A24E38',BRICK2='#8E4230',STONE='#E8DCC0',SLATE='#56606A',IRON='#1F3B2A',IVY=['#2F5A2E','#3A6A34','#285026'];
S.jit=0.08;
S.ring(77.9,-0.02,81.6,-0.02,0,TAU,120,'#5A9C47','up');
picketFence(ctx,80.6,1.05,[[0,4.2],[PI,3.2]]);

var standSeats=[];
oldStand(ctx,28*DEG,74*DEG,7,standSeats,0);
oldStand(ctx,82*DEG,128*DEG,7,standSeats,1);
oldStand(ctx,-74*DEG,-28*DEG,7,standSeats,2);
oldStand(ctx,-128*DEG,-82*DEG,7,standSeats,3);
[51,-51,105,-105].forEach(function(d,si){var sp=polar(82.0,d*DEG);ctx.signs.push({x:sp.x,y:11.45,z:sp.z,yaw:K.yawToCenter(sp.x,sp.z),s:0.6,cell:si%2?K.CELL.EXTRA2:K.CELL.EXTRA1});});

[78,-78].forEach(function(d,ti){
var tp=polar(88,d*DEG),ty=K.yawToCenter(tp.x,tp.z);
S.frame(tp.x,0,tp.z,ty);S.jit=0.03;
if(ti===0){
S.box(-3.8,0,-3,3.8,3.6,3,'#F2ECDC','b');
S.slab([-4.4,3.5,3.6],[4.4,3.5,3.6],[4.4,5.6,0],[-4.4,5.6,0],0.18,'#2F5B45','#E8E2D2');
S.slab([4.4,3.5,-3.6],[-4.4,3.5,-3.6],[-4.4,5.6,0],[4.4,5.6,0],0.18,'#2F5B45','#E8E2D2');
[-2.2,2.2].forEach(function(x){S.window(x,1.9,3,1.4,1.3,0,'#2F5B45','#33475A');});
}else{
[[-3,-2],[3,-2],[-3,2],[3,2]].forEach(function(l){S.box(l[0]-0.15,0,l[1]-0.15,l[0]+0.15,5,l[1]+0.15,IRON,'b');});
S.box(-3.6,5,-2.6,3.6,8.4,2.6,'#E6DCC4','b');
S.panel(0,6.9,2.6,6.4,1.6,0,'#33475A',0.03);
S.slab([-4.2,8.3,3.2],[4.2,8.3,3.2],[4.2,9.8,-0.2],[-4.2,9.8,-0.2],0.16,SLATE,'#3A4246');
S.slab([4.2,8.3,-3.4],[-4.2,8.3,-3.4],[-4.2,9.8,-0.2],[4.2,9.8,-0.2],0.16,SLATE,'#3A4246');
}
S.identity();S.jit=0.08;
});


var pz= -96;
S.frame(0,0,pz,0);E.m.copy(S.m);S.jit=0.03;

for(i=0;i<4;i++){
var tz=10.6-i*1.3,ty2=0.3+i*0.42;
S.box(-20,0,tz-1.3,20,ty2,tz,'#D8D0C0','b');
S.box(-19.6,ty2,tz-0.75,19.6,ty2+0.42,tz-0.4,'#F4F2EC','b');
}
S.box(-22.5,0,-7,22.5,0.9,5.6,'#C4B8A2','b');
S.box(-21,0.9,-6.4,21,5.4,4.6,BRICK,'b');
S.box(-21,5.4,-6.4,21,9.8,3.6,BRICK,'b');
S.box(-21.1,5.2,-6.5,21.1,5.6,4.7,STONE,'b');S.box(-21.1,9.6,-6.5,21.1,10.0,3.7,STONE,'b');
for(var wx= -18;wx<=18.1;wx+=4){
if(Math.abs(wx)<2.5){S.panel(wx,2.9,4.6,2.0,3.2,0,'#3A2A1C',0.03);S.panel(wx,4.75,4.6,2.5,0.5,0,STONE,0.035);continue;}
S.window(wx,2.9,4.6,1.5,2.6,0,STONE,'#2E3E4E');S.panel(wx,4.5,4.6,0.5,0.45,0,STONE,0.05);
S.window(wx,7.5,3.6,1.4,2.2,0,STONE,'#2E3E4E');
}

S.box(-20.6,5.2,4.6,20.6,5.5,7.2,'#E8E2D2','');
S.box(-20.6,5.5,7.05,20.6,6.5,7.2,'#F4F2EC','b');
for(var rx= -20.4;rx<=20.5;rx+=0.6)S.box(rx-0.035,5.5,7.0,rx+0.035,6.5,7.06,'#F4F2EC','bt');
for(var cx= -20;cx<=20.1;cx+=5){
S.box(cx-0.12,5.5,6.8,cx+0.12,9.2,7.04,IRON,'b');
if(Math.abs(cx)>1){
S.beam([cx,8.8,7.0],[cx,8.3,7.35],0.04,IRON);
S.cyl(cx,7.75,7.35,0.42,0.52,0.55,6,['#C83A5A','#F4F0F4','#E8486A','#B83070'][Math.abs(Math.round(cx))%4],true,true);
S.cyl(cx,7.45,7.35,0.3,0.42,0.32,6,'#3E6A34',false,true);
}
}
S.slab([-21.2,9.0,7.9],[21.2,9.0,7.9],[21.2,9.9,3.7],[-21.2,9.9,3.7],0.16,'#2F5B45','#F4F2EC');
for(var vv=0;vv<70;vv++){var vx= -21+vv*0.6;S.triH([vx,8.84,7.92],[vx+0.6,8.84,7.92],[vx+0.3,8.5,7.92],'#F4F2EC',[0,0,1]);}

[[-21,-8],[8,21]].forEach(function(w){
S.quadH([w[0]-0.4,10.0,4.1],[w[1]+0.4,10.0,4.1],[w[1]-2.2,13.4,-1.4],[w[0]+2.2,13.4,-1.4],SLATE,[0,1,1]);
S.quadH([w[1]+0.4,10.0,-6.9],[w[0]-0.4,10.0,-6.9],[w[0]+2.2,13.4,-1.4],[w[1]-2.2,13.4,-1.4],'#4E5860',[0,1,-1]);
var ex=w[0]<0?w[0]-0.4:w[1]+0.4,ix=w[0]<0?w[0]+2.2:w[1]-2.2;
S.triH([ex,10.0,4.1],[ex,10.0,-6.9],[ix,13.4,-1.4],'#525C64',[w[0]<0? -1:1,1,0]);
});
S.box(-8,10.0,-6.4,8,14.2,3.0,BRICK,'b');
S.box(-8.1,13.9,-6.5,8.1,14.3,3.1,STONE,'b');
[-5.5,-2.8,2.8,5.5].forEach(function(x){S.window(x,11.9,3.0,1.2,1.9,0,STONE,'#2E3E4E');});
S.triH([-8.2,14.3,3.1],[8.2,14.3,3.1],[0,17.4,3.1],STONE,[0,0,1]);
S.quadH([-8.6,14.3,3.5],[0,17.6,3.5],[0,17.6,-6.8],[-8.6,14.3,-6.8],SLATE,[-1,1,0]);
S.quadH([0,17.6,3.5],[8.6,14.3,3.5],[8.6,14.3,-6.8],[0,17.6,-6.8],'#4E5860',[1,1,0]);

[-21.4,21.4].forEach(function(x,ti){
S.cyl(x,0.9,0.2,2.9,2.7,14.6,8,BRICK2,false,false);
S.cyl(x,14.6,0.2,3.1,3.1,0.5,8,STONE,true,false);
S.cyl(x,15.1,0.2,3.0,0.15,6.8,8,SLATE,false,false);
S.beam([x,21.8,0.2],[x,24.6,0.2],0.1,'#D4AF37');
[[3.4,8.2],[8.6,13.0]].forEach(function(yw){S.window(x+(ti? -0.01:0.01),(yw[0]+yw[1])/2,2.85,0.9,yw[1]-yw[0]-0.6,0,STONE,'#2E3E4E');});
K.flag(S,x,24.6,pz+0.2,0,3.6,2.4,ti?'#E8C547':'#1E4D2B',ti?'#1E4D2B':'#E8C547');
S.frame(0,0,pz,0);
});

S.box(-3.4,14.2,-4.4,3.4,25.6,2.4,BRICK,'b');
[[-3.45,2.45],[3.45,2.45],[-3.45,-4.45],[3.45,-4.45]].forEach(function(q){for(var qy=14.6;qy<25.4;qy+=1.2)S.box(q[0]-0.3,qy,q[1]-0.3,q[0]+0.3,qy+0.55,q[1]+0.3,STONE,'b');});
S.box(-3.7,25.6,-4.7,3.7,26.2,2.7,STONE,'b');
clockFace(S,0,21.2,2.4,2.35,10,59,'#1E2226');
S.push(new THREE.Matrix4().makeRotationY(PI/2).premultiply(new THREE.Matrix4().makeTranslation(0,0,-1)));
clockFace(S,0,21.2,3.4,2.35,10,59,'#1E2226');
S.pop();
S.push(new THREE.Matrix4().makeRotationY(-PI/2).premultiply(new THREE.Matrix4().makeTranslation(0,0,-1)));
clockFace(S,0,21.2,3.4,2.35,10,59,'#1E2226');
S.pop();
[[-3.2,2.2],[3.2,2.2],[-3.2,-4.2],[3.2,-4.2]].forEach(function(q){S.box(q[0]-0.5,26.2,q[1]-0.5,q[0]+0.5,29.6,q[1]+0.5,STONE,'b');});
S.box(-3.0,26.2,-4.0,3.0,26.4,2.0,'#2A2A2A','');
S.box(-3.8,29.6,-4.8,3.8,30.2,2.8,STONE,'');
S.push(new THREE.Matrix4().makeTranslation(0,0,-1.0).multiply(new THREE.Matrix4().makeRotationY(PI/4)));
S.cyl(0,30.2,0,5.4,1.5,3.6,4,'#5E6A6E',false,false);
S.cyl(0,33.8,0,1.5,0.1,2.6,4,'#5E6A6E',false,false);
S.pop();
S.beam([0,36.2,-1.0],[0,39.0,-1.0],0.1,'#2A2A2A');
S.box(-0.9,38.4,-1.05,0.9,38.5,-0.95,'#2A2A2A','');
S.box(-0.08,37.3,-1.08,1.5,37.65,-0.92,'#D4AF37','');
S.box(-0.5,37.38,-1.06,-0.08,37.57,-0.94,'#D4AF37','');
S.cyl(-1.0,37.3,-1.0,0.24,0.24,0.48,6,'#D4AF37',true,true);

[[-20.9,1.2,4.62,3.6,7.6],[20.9,1.2,4.62,3.2,6.2],[-11.5,5.8,3.62,2.0,3.6],[13.8,5.8,3.62,2.4,3.2],[-3.6,14.4,2.42,1.6,6.4]].forEach(function(v,vi){
for(var p=0;p<9;p++){
var ix=v[0]+(rng()-0.5)*v[3],iy=v[1]+rng()*v[4],is=0.5+rng()*0.6,ix2=Math.max(-21.05,Math.min(21.05,ix));
S.panel(ix2,iy,v[2],is*1.4,is,0,IVY[(p+vi)%3],0.02+p*0.002);
}
});
S.identity();E.identity();S.jit=0.06;
ctx.signs.push({x:0,y:12.4,z:pz+7.95,yaw:0,s:1.25,cell:K.CELL.VENUE});
var pavSeats=[];
for(i=0;i<4;i++)for(var sx= -19.2;sx<=19.2;sx+=0.68)pavSeats.push({x:sx,y:0.3+i*0.42,z:pz+10.6-i*1.3-0.6,yaw:0});
ctx.balcony=[-17.5,-15,-12.5,-10,-7.5,-5,5,7.5,10,12.5,15,17.5].map(function(x){return{x:x,y:5.5,z:pz+6.1,yaw:0};});

var bankY=bank(S,[[81.6,0],[83,0.5],[88,2.2],[93,3.4],[97,3.6],[100,1.0],[102,0]],132*DEG,228*DEG,40,
['#5E9B47','#68A34F','#74AA58','#6A9E4E','#5A8C44','#548440']);
S.ring(81.6,-0.02,102,-0.02,-28*DEG,28*DEG,12,'#5A9845','up');
S.ring(81.6,-0.02,96,-0.02,128*DEG,132*DEG,2,'#5A9845','up');S.ring(81.6,-0.02,96,-0.02,-132*DEG,-128*DEG,2,'#5A9845','up');
S.ring(81.6,-0.02,96,-0.02,74*DEG,82*DEG,3,'#5A9845','up');S.ring(81.6,-0.02,96,-0.02,-82*DEG,-74*DEG,3,'#5A9845','up');
S.ring(95.4,0,102,0,28*DEG,132*DEG,24,'#5C9A46','up');S.ring(95.4,0,102,0,-132*DEG,-28*DEG,24,'#5C9A46','up');
S.ring(102,0.01,104,0.01,0,TAU,96,'#C8BCA6','up');
S.ring(104,0.0,200,0.0,0,TAU,72,'#5C9646','up');
S.ring(200,0,760,0,0,TAU,48,'#5A9044','up');
var sb=polar(99,PI),sbYaw=K.yawToCenter(sb.x,sb.z);
S.frame(sb.x,bankY(99)-0.3,sb.z,sbYaw);S.jit=0.03;
S.box(-10.5,0,-2.4,10.5,9.4,1.4,'#F2ECDC','b');
S.box(-9.6,1.4,1.4,9.6,8.2,1.52,'#1E2420','b');
var plates=[];
for(var row=0;row<3;row++)for(var col=0;col<7;col++){
if(rng()<0.2)continue;
S.box(-8.8+col*2.5,1.9+row*2.1,1.52,-7.2+col*2.5,3.4+row*2.1,1.58,'#F4F0E6','b');
plates.push([col,row]);
}

K.side(ctx,'wren-scoreboard',function(){
plates.forEach(function(pl){
var dg=String(Math.floor(K.hash(pl[0],pl[1],34)*10));
K.bits.digits(S,dg,-8.32+pl[0]*2.5,2.12+pl[1]*2.1,1.59,1.05,'#1E2420',60+pl[0]*3+pl[1]);
});
});
S.slab([-11.2,9.3,2.2],[11.2,9.3,2.2],[11.2,11.4,-0.5],[-11.2,11.4,-0.5],0.2,SLATE,'#3A4246');
S.slab([11.2,9.3,-3.2],[-11.2,9.3,-3.2],[-11.2,11.4,-0.5],[11.2,11.4,-0.5],0.2,SLATE,'#3A4246');
S.box(-1.8,11.0,-1.4,1.8,13.6,0.6,'#F2ECDC','b');
S.triH([-2.1,13.6,0.7],[2.1,13.6,0.7],[0,15.0,0.7],SLATE,[0,0,1]);
clockFace(S,0,12.3,0.6,1.05,10,59,'#2E3238');
S.identity();S.jit=0.06;

var rl=polar(73.5,132*DEG),rlYaw=K.yawToCenter(rl.x,rl.z);
S.frame(rl.x,0.75,rl.z,rlYaw);
S.push(new THREE.Matrix4().makeRotationZ(PI/2));
S.cyl(0,-1.1,0,0.75,0.75,2.2,12,'#3A4044',true,true);
S.pop();
S.beam([-1.0,0,0],[-0.2,0.55,1.8],0.1,'#2F5B45');S.beam([1.0,0,0],[0.2,0.55,1.8],0.1,'#2F5B45');S.beam([-0.6,0.55,1.8],[0.6,0.55,1.8],0.12,'#2F5B45');
S.identity();

var inst=ctx.inst;
inst.houseB=inst.houseB||[];inst.houseC=inst.houseC||[];inst.oak=inst.oak||[];inst.pine=inst.pine||[];
var bricks=['#A4533F','#B8664B','#8E4636','#C58F6A','#9C7A64','#B5704F'],stuccos=['#E9E4D6','#F1E6CC','#D8D0C0','#E7DCC8'];
[[118,4.5],[148,6]].forEach(function(rw){
var R=rw[0],a=rng()*0.05;
while(a<TAU){
var brick=rng()<0.65,w=brick?10.8:8.2,aa=a+(w/2)/R;
if(K.angDist(aa,0)>18*DEG||R>130){
var rr=R+(rng()-0.5)*3,pp=polar(rr,aa),e={x:pp.x,y:0,z:pp.z,yaw:K.yawToCenter(pp.x,pp.z)+(rng()-0.5)*0.06,s:0.98+rng()*0.12};
if(brick){e.color=bricks[Math.floor(rng()*bricks.length)];inst.houseC.push(e);}else{e.color=stuccos[Math.floor(rng()*stuccos.length)];inst.houseB.push(e);}
}
a+=(w+rw[1]+rng()*2.5)/R;
}
});
var LV=['#4F8F3A','#5E9E45','#467F34','#3E7A30','#6BA44C'];
for(i=0;i<26;i++){
var ta=(140+rng()*80)*DEG,tr=98+rng()*6,tq=polar(tr,ta);
if(K.angDist(ta,PI)<13*DEG)continue;
inst.oak.push({x:tq.x,y:bankY(tr)-0.2,z:tq.z,yaw:rng()*TAU,s:1.7+rng()*0.7,color:LV[i%LV.length]});
}
for(i=0;i<46;i++){
var ob=rng()*TAU,orr=104+rng()*10,oq=polar(orr,ob);
if(K.angDist(ob,0)<12*DEG)continue;
inst.oak.push({x:oq.x,y:0,z:oq.z,yaw:rng()*TAU,s:1.2+rng()*0.6,color:LV[i%LV.length]});
}
[[-27,-100,1.9],[28,-101,2.0],[-33,-108,1.7],[34,-110,1.8],[-16,-114,2.2],[17,-116,2.3]].forEach(function(t){inst.oak.push({x:t[0],y:0,z:t[1],yaw:rng()*TAU,s:t[2],color:LV[0]});});
for(i=0;i<60;i++){var tb=polar(165+rng()*120,rng()*TAU);inst.oak.push({x:tb.x,y:0,z:tb.z,yaw:rng()*TAU,s:1.3+rng()*0.8,color:LV[i%LV.length]});}
S.jit=0.08;
K.hillRing(S,300,350,420,72,function(a){return Math.max(6,18+10*Math.sin(3*a+0.4)+6*Math.sin(7*a+1.9)+3*Math.sin(13*a));},'#5F9150','#7EA46C');
S.jit=0.06;

var bankSeats=[];
[84,86.2,88.4,90.6].forEach(function(rr,ri){
K.addSeatRow(bankSeats,rr,0,134*DEG,226*DEG,0.8,function(a){return K.angDist(a,PI)<9*DEG||rng()>0.3+0.5*(0.5+0.5*Math.sin(a*8+ri));});
});
bankSeats.forEach(function(s){s.y=bankY(Math.sqrt(s.x*s.x+s.z*s.z))-0.3;});
ctx.seatGroups.push({seats:standSeats,share:0.62});
ctx.seatGroups.push({seats:bankSeats,share:0.22});
ctx.seatGroups.push({seats:pavSeats,share:0.16});
}


var STYLES={
lantern:{
sky:{top:'#03061A',mid:'#111842',horizon:'#47325E',bottom:'#47325E',midH:0.19,sunColor:'#F6F2FF',glowColor:'#C4B0E8',glow:0.4,disc:0.0003,sunDir:[0.22,0.34,-0.91]},
fog:['#2E2848',280,1150],hemi:['#727AB8','#2A2030',0.55],sun:['#FFFFFF',1.3],amb:['#C8C0E8',0.08],sunPos:[26,92,24],
clouds:null,stars:260,led:true,zing:true,crowdMax:1800,seat:'#2A2F6E',seatDark:'#1C2050',
grass:{light:'#5EB44C',dark:'#4A9E3C',edge:'#3E8C34'},grassTint:'#F4FFF0',mow:'checker',mowWidth:7.4,mowContrast:1.25,rope:'cushion',
cushion:{cols:['#FFB848','#141A3A','#3EE6FF','#141A3A'],len:6},screens:'black',boards:'full',exitA:170,
nameCell:{text:'BRABOURNE STADIUM',bg:'#141A3A',fg:'#FFC468',ac:'#3EE6FF'},
signCells:[{text:'LIGHTS: 9,000 LUX',bg:'#FFC468',fg:'#141A3A',ac:'#3EE6FF'},{text:'SEATS: 62,000',bg:'#141A3A',fg:'#FFC468'}],
sponsors:['NIGHT OWL NOODLES','FLOODLIGHT FRIES','TWILIGHT TAXIS','MOTHWATCH SECURITY'],
shirts:['#FFC468','#141A3A','#3EE6FF','#FFFFFF','#F4F1EA','#FF5A8C','#1E5AA8','#FFC468','#43A047','#141A3A','#F2A24A','#FFFFFF','#7A5CD0','#00ACC1']
},
highmist:{
sky:{top:'#3A86D6',mid:'#8EC4EC',horizon:'#EEF2F2',bottom:'#EEF2F2',midH:0.3,sunColor:'#FFF4DC',glowColor:'#FFEFCC',glow:0.62,disc:0.0011},
fog:['#DCE7F0',480,2100],hemi:['#E6F0FF','#5E8448',0.6],sun:['#FFF0D4',1.02],amb:['#F4F8FF',0.06],sunPos:[58,40,34],
clouds:{count:8,top:'#FFFFFF',bottom:'#D4DEE8',warm:'#FFF6EA'},crowdMax:420,
grass:{light:'#66B050',dark:'#539C42',edge:'#4A8A3A'},mow:'lengthwise',mowWidth:5.6,rope:'rope',screens:'wheeled',boards:'sparse',exitA:12,
nameCell:{text:'UNIVERSITY OVAL',bg:'#2F6B4A',fg:'#F4F2EC',ac:'#D8344A'},
signCells:[{text:'PLEASE CLOSE THE GATE',bg:'#F4F2EC',fg:'#2F6B4A',ac:'#D8344A'},{text:'COWS HAVE RIGHT OF WAY',bg:'#2F6B4A',fg:'#F4F2EC'}],
sponsors:['HIGH PASTURE CHEESE','MISTY MORNING MUESLI','CABLE CAR CARPETS','LONG WALK BOOTS'],
shirts:['#D32F2F','#2F6B4A','#F2C230','#1E5AA8','#F4F1EA','#FF7A1A','#6A1B9A','#00897B','#FFFFFF','#C62828','#37474F','#8BC34A']
},
wrenfield:{
sky:{top:'#3C7FCC',mid:'#8EC0E8',horizon:'#E6EEF0',bottom:'#E6EEF0',midH:0.29,sunColor:'#FFF6DC',glowColor:'#FFF0C8',glow:0.55,disc:0.0009},
fog:['#E6EEF0',230,820],hemi:['#E0EEFF','#647F44',0.6],sun:['#FFF2D8',1.02],amb:['#FFFFFF',0.05],sunPos:[44,56,40],
clouds:{count:13,top:'#FFFFFF',bottom:'#C8D4E2',warm:'#FFF6E6'},crowdMax:900,seat:'#C8B898',seatDark:'#A89878',
grass:{light:'#62AC4E',dark:'#4F9640',edge:'#468A38'},mow:'bands',mowWidth:6.0,mowContrast:1.15,rope:'rope',screens:'wheeled',boards:'sparse',exitA:8,
nameCell:{text:'ST LAWRENCE GROUND',bg:'#1E4D2B',fg:'#E8C547',ac:'#F4ECD8'},
signCells:[{text:'EST. 1868',bg:'#F4ECD8',fg:'#1E4D2B',ac:'#8E2A2A'},{text:'MEMBERS ONLY',bg:'#1E4D2B',fg:'#F4ECD8'}],
sponsors:['WILLOW & SONS BATMAKERS','BRAMBLEWICK JAMS','HEAVY ROLLER HIRE','LINSEED & CO.'],
shirts:['#F4F1EA','#FFFFFF','#1E4D2B','#E8C547','#F2E6C8','#B7D3C9','#8E2A2A','#A9C4DE','#D8C08A','#14264A','#F4F1EA','#2F5B45']
}
};

TC.Stadium.defineVenue(META.lantern,STYLES.lantern,buildLantern);
TC.Stadium.defineVenue(META.highmist,STYLES.highmist,buildHighmist);
TC.Stadium.defineVenue(META.wrenfield,STYLES.wrenfield,buildWrenfield);
})(window.TC=window.TC||{});
