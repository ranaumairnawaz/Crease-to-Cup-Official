






























(function(TC){
'use strict';
if(!TC.Stadium|| !TC.Stadium.defineVenue)return;
var K=TC.Stadium.kit||null;
var SIGHT=7.6,SIGHT_Y=9;
var DARK=['#161A28','#181D2C','#20263A','#242B42'],DARKWALL='#171B28';
var RAD=Math.PI/180;


function lean(ctx){return ctx.detail.tier==='low'||ctx.detail.tier==='potato';}
function lit(ctx){return ctx.time!=='day';}
function inSight(d){var m=((d%180)+180)%180;return m<SIGHT||m>180-SIGHT;}

function within(d,spans){return(spans||[]).some(function(z){return((d-z[0])%360+360)%360<z[1]-z[0];});}

function pieces(a0,a1){
var cuts=[a0,a1],c,i,out=[];
function cut(x){if(x>a0+0.01&&x<a1-0.01)cuts.push(x);}
for(c= -540;c<=540;c+=180){cut(c-SIGHT);cut(c+SIGHT);}
cuts.sort(function(p,q){return p-q;});
for(i=0;i+1<cuts.length;i++)out.push({a0:cuts[i],a1:cuts[i+1],dark:inSight((cuts[i]+cuts[i+1])/2)});
return out;
}
function segs(ctx,deg){return Math.max(1,Math.round(deg/(lean(ctx)?3.4:3)));}

function at(r,d,y){var p=K.polar(r,d*RAD);return[p.x,y,p.z];}
function inward(d){return[-Math.sin(d*RAD),0,Math.cos(d*RAD)];}
function outward(d){return[Math.sin(d*RAD),0,-Math.cos(d*RAD)];}

function ring(ctx,B,r0,y0,r1,y1,a0,a1,col,facing,always){
if(always){B.ring(r0,y0,r1,y1,a0*RAD,a1*RAD,segs(ctx,a1-a0),col,facing);return;}
pieces(a0,a1).forEach(function(p){
if(p.dark&&Math.min(y0,y1)<SIGHT_Y){
if(B===ctx.E)B=ctx.S;
B.ring(r0,y0,r1,y1,p.a0*RAD,p.a1*RAD,segs(ctx,p.a1-p.a0),DARKWALL,facing);
}else B.ring(r0,y0,r1,y1,p.a0*RAD,p.a1*RAD,segs(ctx,p.a1-p.a0),col,facing);
});
}
function ringAll(ctx,B,r0,y0,r1,y1,a0,a1,col,facing){ring(ctx,B,r0,y0,r1,y1,a0,a1,col,facing,true);}

function recolour(S,v0,fn){
for(var i=v0;i<S.p.length;i+=3){
var hex=fn(S.p[i+1]);
if(!hex)continue;
var c=K.lin(hex);S.c[i]=c.r;S.c[i+1]=c.g;S.c[i+2]=c.b;
}
}

function sheer(S,fn){var i=S.n.length;fn();for(;i<S.n.length;i++)S.n[i]= -S.n[i];}
function tierY(t,r){return t[1]+(t[3]-t[1])*(r-t[0])/(t[2]-t[0]);}



function deck(ctx,t,a0,a1,o){
if(t[1]<SIGHT_Y&&t[3]>SIGHT_Y+1&& !o.cut&&(o.f0||o.f1)){
var rc=t[0]+(t[2]-t[0])*(SIGHT_Y-t[1])/(t[3]-t[1]),fc=(o.f0||0)+((o.f1||0)-(o.f0||0))*(SIGHT_Y-t[1])/(t[3]-t[1]);
deck(ctx,[t[0],t[1],rc,SIGHT_Y],a0,a1,{seats:o.seats,sec:o.sec,vee:o.vee,from:o.from,f0:o.f0,f1:fc,cut:true});
deck(ctx,[rc,SIGHT_Y,t[2],t[3]],a0,a1,{seats:o.seats,sec:o.sec,vee:o.vee,from:o.from,f0:fc,f1:o.f1,cut:true});
return;
}
var rows=Math.max(1,Math.round((t[2]-t[0])/0.9)),per=5,f0=o.f0||0,f1=o.f1||0,TL=18;
var tints=o.seats||['#FFFFFF'],sec=o.sec||18,mid=(a0+a1)/2,half=Math.max(0.5,(a1-a0)/2);
function wide(q,w){return f0||f1?mid+(q-mid)*(1+(f0+(f1-f0)*w)/half):q;}

function vee(s0,s1){
var m=(s0+s1)/2,h=(s1-s0)*0.4,w=(s1-s0)*0.13,y0=t[1]+(t[3]-t[1])*0.12,y1=t[1]+(t[3]-t[1])*0.86,r0=t[0]+(t[2]-t[0])*0.12,r1=t[0]+(t[2]-t[0])*0.86,tl=TL*0.5;
[-1,1].forEach(function(g){ctx.D.quadH(at(r0,m-w*0.6,y0+0.16),at(r0,m+w*0.6,y0+0.16),at(r1,m+g*h+w,y1+0.16),at(r1,m+g*h-w,y1+0.16),o.vee,inward(m).map(function(q,i){return i===1?1.2:q;}),[0,0,0.2,0,0.2,(r1-r0)/tl,0,(r1-r0)/tl]);});
}
function quads(p){
var n=Math.max(1,Math.round((p.a1-p.a0)/sec)),i,j,k;
for(i=0;i<n;i++){
var s0=p.a0+(p.a1-p.a0)*i/n,s1=p.a0+(p.a1-p.a0)*(i+1)/n,c=K.lin(tints[((o.from||0)+i)%tints.length]);
var sg=segs(ctx,s1-s0);
if(o.vee)vee(s0,s1);
for(k=0;k<rows;k+=per){
var k1=Math.min(rows,k+per),u=k/rows,v=k1/rows,ra=t[0]+(t[2]-t[0])*u,rb=t[0]+(t[2]-t[0])*v;
var ya=t[1]+(t[3]-t[1])*u,yb=t[1]+(t[3]-t[1])*v,ka=1-0.2*u,kb=1-0.2*v,vb=(k1-k)*0.5;
var ca=new THREE.Color(c.r*ka,c.g*ka,c.b*ka),cb=new THREE.Color(c.r*kb,c.g*kb,c.b*kb);
for(j=0;j<sg;j++){
var q0=s0+(s1-s0)*j/sg,q1=s0+(s1-s0)*(j+1)/sg,w=inward((q0+q1)/2);
var a=wide(q0,u),b=wide(q1,u),e=wide(q1,v),f=wide(q0,v);
var ua=a*RAD*ra/TL,ub=b*RAD*ra/TL,uc=e*RAD*rb/TL,ud=f*RAD*rb/TL,b0=Math.floor(Math.min(ua,ub,uc,ud));
ctx.D.quadH(at(ra,a,ya),at(ra,b,ya),at(rb,e,yb),at(rb,f,yb),[ca,ca,cb,cb],[w[0],1.2,w[2]],[ua-b0,0,ub-b0,0,uc-b0,vb,ud-b0,vb]);
}
}
}
}
pieces(a0,a1).forEach(function(p){
if(!p.dark||t[1]>=SIGHT_Y){quads(p);return;}
var past=t[3]>SIGHT_Y+1&& !o.cut,rc=past?t[0]+(t[2]-t[0])*(SIGHT_Y-t[1])/(t[3]-t[1]):t[2];
K.seatRows(ctx.S,t[0],rc,function(r){return tierY(t,r);},p.a0*RAD,p.a1*RAD,4,lean(ctx)?1.5:0.95,DARK);
if(past)deck(ctx,[rc,SIGHT_Y,t[2],t[3]],p.a0,p.a1,{seats:o.seats,sec:o.sec,vee:o.vee,from:o.from,cut:true});
});
}

function plain(ctx,t,a0,a1,cols){
function rows(r0,r1,b0,b1,set){K.seatRows(ctx.S,r0,r1,function(r){return tierY(t,r);},b0*RAD,b1*RAD,segs(ctx,b1-b0),lean(ctx)?1.5:0.95,set);}
var rc=Math.max(t[0],Math.min(t[2],t[0]+(t[2]-t[0])*(SIGHT_Y-t[1])/(t[3]-t[1])));
cols.forEach(function(c,i){
var set=[K.shade(c,0.72),K.shade(c,0.66),c,K.shade(c,0.94)];
pieces(a0+(a1-a0)*i/cols.length,a0+(a1-a0)*(i+1)/cols.length).forEach(function(p){
if(!p.dark){rows(t[0],t[2],p.a0,p.a1,set);return;}
if(rc>t[0]+0.4)rows(t[0],rc,p.a0,p.a1,DARK);
if(rc<t[2]-0.4)rows(rc,t[2],p.a0,p.a1,set);
});
});
}

function aisles(ctx,t,a0,a1,every,col){
var n=Math.floor((a1-a0)/every),w=0.55/t[0]/RAD,i,d;
for(i=0;i<n;i++){
d=a0+(i+0.5)*(a1-a0)/n;
if(inSight(d)&&t[1]<SIGHT_Y)continue;
ctx.S.quadH(at(t[0]+0.05,d-w,t[1]+0.09),at(t[0]+0.05,d+w,t[1]+0.09),at(t[2],d+w,t[3]+0.09),at(t[2],d-w,t[3]+0.09),col,[0,1,0]);
}
}

function band(ctx,r,y0,y1,a0,a1,b){
var S=ctx.S,E=ctx.E,i,n,L=lit(ctx);
ring(ctx,S,r,y0,r,y1,a0,a1,b.wall||'#8A8C92','in');
if(b.kind==='led')ring(ctx,L?E:S,r-0.06,y1-(b.h||1.1),r-0.06,y1-0.12,a0,a1,b.col,'in');
if(b.kind==='glass'){
n=Math.max(1,Math.round((a1-a0)/(lean(ctx)?6:4)));
for(i=0;i<n;i++){
var g0=a0+(a1-a0)*(i+0.07)/n,g1=a0+(a1-a0)*(i+0.93)/n;
if(inSight(g0)||inSight(g1))continue;
(L?E:S).ring(r-0.07,y0+0.5,r-0.07,y1-0.5,g0*RAD,g1*RAD,1,L?(i%3?'#C99458':'#E8BC80'):(i%2?'#3A5068':'#48627C'),'in');
}
}
}

function stand(ctx,o,seats){
var S=ctx.S,a0=o.a[0],a1=o.a[1],T=o.tiers,t0=T[0],tl=T[T.length-1],i,k,fl=o.flare||0,topY=tl[3],front=t0[0]-0.6;
function wf(y){return fl*Math.max(0,y-t0[1])/Math.max(1,topY-t0[1]);}
ring(ctx,S,front,0,front,t0[1]-(o.lip?0.35:0),a0,a1,o.front||'#20315E','in');
if(o.lip)ring(ctx,lit(ctx)?ctx.E:S,front-0.03,t0[1]-0.35,front-0.03,t0[1],a0,a1,o.lip,'in');
ring(ctx,S,front-0.05,t0[1]+0.02,t0[0],t0[1]+0.02,a0,a1,'#C9CCD2','up');
T.forEach(function(t,ti){
var f1=wf(t[3]),n=T[ti+1];
if(o.plain)plain(ctx,t,a0,a1,o.plain);
else deck(ctx,t,a0,a1,{seats:o.seatsBy?o.seatsBy[ti]:o.seats,sec:o.sec,vee:o.vee,f0:wf(t[1]),f1:f1,from:ti});
if(!fl)aisles(ctx,t,a0,a1,o.aisle||10,o.aisleCol||'#8E8C8A');
if(n){

var rw=n[0]>t[2]?t[2]+0.4:n[0];
if(n[0]>t[2])ring(ctx,S,t[2],t[3],rw,t[3],a0-f1,a1+f1,'#8C8A90','up');
band(ctx,rw,n[0]>t[2]?t[3]:n[1]-(o.hang||2.6),n[1],a0-f1,a1+f1,(o.bands&&o.bands[ti])||o.band||{kind:'wall'});
if(n[0]>rw)ring(ctx,S,rw-0.02,n[1],n[0],n[1],a0-f1,a1+f1,'#C4C6CA','up');
else ringAll(ctx,S,rw,n[1]-(o.hang||2.6),t[2]+1,n[1]-(o.hang||2.6),a0-f1,a1+f1,'#4A4C54','down');
}

for(k=0;k<(ti?5:8);k++){
var rr0=t[0]+(k+0.5)*0.9;
if(rr0<t[2])K.addSeatRow(seats[ti?1:0],rr0,tierY(t,rr0),(a0+0.6)*RAD,(a1-0.6)*RAD,0.66,function(a){return(inSight(a/RAD)&&tierY(t,rr0)<SIGHT_Y)||(ti>0&&within(a/RAD,o.skip));});
}
});

var rb=o.backR||tl[2]+1.6,hi=o.high||topY+2.6,fT=wf(topY);
ring(ctx,S,tl[2],topY,tl[2],hi,a0-fT,a1+fT,o.inner||'#4A4E5C','in');
ringAll(ctx,S,rb,0,rb,hi,a0-fT,a1+fT,o.back||'#A9A49A','out');
ringAll(ctx,S,tl[2],hi,rb,hi,a0-fT,a1+fT,'#8E8F94','up');
var nf=lean(ctx)?Math.min(2,o.floors||0):o.floors||0;
for(k=1;k<=nf;k++)ringAll(ctx,S,rb+0.06,hi*k/(nf+1),rb+0.06,hi*k/(nf+1)+1.3,a0-fT,a1+fT,o.floorCol||'#5E6672','out');
if(a1-a0<359)[0,1].forEach(function(e){
var sg=e?1: -1,d=e?a1:a0,tan=[Math.cos(d*RAD)*sg,0,Math.sin(d*RAD)*sg],ec=o.ends||'#B9B4AA';
T.forEach(function(t,ti){
var fa=d+sg*wf(t[1]),fb=d+sg*wf(t[3]);
var q=[at(t[0],fa,ti?t[1]-1.2:0),at(t[2],fb,ti?t[3]-1.6:0),at(t[2],fb,t[3]+0.7),at(t[0],fa,t[1]+0.7)];
S.quadH(q[0],q[1],q[2],q[3],ec,tan);
S.quadH(q[0],q[1],q[2],q[3],ec,[-tan[0],0,-tan[2]]);
});
i=d+sg*wf(tl[1]);
S.quadH(at(tl[2]-5,i,0),at(rb,d+sg*fT,0),at(rb,d+sg*fT,hi),at(tl[2]-5,i,tierY(tl,tl[2]-5)),ec,tan);
});
if(o.poles&& !lean(ctx))for(i=a0+o.poles/2;i<a1;i+=o.poles)S.beam(at(rb-0.6,i,hi),at(rb-0.6,i,hi+5.4),0.2,'#E4E6E8');
if(o.roof)roof(ctx,o.roof,a0-fT,a1+fT);
}



function bookStand(ctx,o,seats){
var lists=[ctx.S.p,ctx.E.p,ctx.D.p],from=lists.map(function(p){return p.length;}),sf=seats.map(function(q){return q.length;}),mid=(o.a[0]+o.a[1])/2,k=Math.tan(o.book*RAD),T=o.towers,tl=o.tiers[o.tiers.length-1],S=ctx.S;
function f(x,z){var b=Math.atan2(x,-z)-mid*RAD;return 1/(Math.cos(b)+k*Math.abs(Math.sin(b)));}
stand(ctx,o,seats);
lists.forEach(function(p,n){for(var i=from[n];i<p.length;i+=3){var g=f(p[i],p[i+2]);p[i]*=g;p[i+2]*=g;}});
seats.forEach(function(q,n){for(var i=sf[n];i<q.length;i++){var g=f(q[i].x,q[i].z);q[i].x*=g;q[i].z*=g;}});
if(T)[o.a[0]+2.4,mid,o.a[1]-2.4].forEach(function(d,i){
var m=i===1,r=m?o.tiers[1][0]:o.tiers[0][2]-2,q=K.polar(r,d*RAD),g=f(q.x,q.z),p={x:q.x*g,z:q.z*g},w=(T.w||8)/2*(m?1.25:1),h=T.h[m?1:0],dp=(o.backR||tl[2]+1.6)-r+1,j;
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));
S.box(-w,m?SIGHT_Y+0.3:0,-dp,w,h,0,T.col,m?'':'b');
for(j=0;j<3;j++)S.box(-w*0.62,h*(m?0.52+0.15*j:0.46+0.17*j),0,w*0.62,h*(m?0.52+0.15*j:0.46+0.17*j)+1.8,0.4,T.pane||'#4A5A68','b');
S.identity();
});
}


function roof(ctx,o,a0,a1){var f=ROOFS[o.kind],j=ctx.S.jit;ctx.S.jit=0.02;f(ctx,o,a0,a1);ctx.S.jit=j;}
var ROOFS={

panels:function(ctx,o,a0,a1){
var S=ctx.S,n=o.n,i,d=(a1-a0)/n,lo=o.y0-(o.deep||2.4),st=o.steel||'#7F93AC',un='#CFC5B0';
function half(p,q,u0,u1,col){
S.quadH(at(o.r0,p,o.y0+u0),at(o.r0,q,o.y0+u1),at(o.r1,q,o.y1+u1*0.6),at(o.r1,p,o.y1+u0*0.6),col,[0,1,0]);
sheer(S,function(){S.quadH(at(o.r0,p,o.y0+u0-0.12),at(o.r0,q,o.y0+u1-0.12),at(o.r1,q,o.y1+u1*0.6-0.12),at(o.r1,p,o.y1+u0*0.6-0.12),un,[0,-1,0]);});
}
for(i=0;i<n;i++){
var p0=a0+d*(i+0.07),p1=a0+d*(i+0.93),pm=(p0+p1)/2;
half(p0,pm,0,1.1,i%2?'#F4EEDD':'#EFE8D6');half(pm,p1,1.1,0,i%2?'#E6DFCB':'#E1D9C4');
S.triH(at(o.r0,p0,o.y0),at(o.r0,p1,o.y0),at(o.r0,pm,o.y0+1.1),'#D8D0BC',inward(pm));
S.triH(at(o.r1,p0,o.y1),at(o.r1,p1,o.y1),at(o.r1,pm,o.y1+0.66),'#CFC7B2',outward(pm));
}

var m=lean(ctx)?n:n*2,dm=(a1-a0)/m,r=o.r0-0.5;
for(i=0;i<m;i++){
var b0=a0+dm*i,b1=b0+dm,bm=b0+dm/2;
S.beam(at(r,b0,o.y0+0.1),at(r,b1,o.y0+0.1),0.34,st);S.beam(at(r+0.7,b0,lo),at(r+0.7,b1,lo),0.34,st);
S.beam(at(r+0.7,b0,lo),at(r,bm,o.y0),0.2,st);S.beam(at(r,bm,o.y0),at(r+0.7,b1,lo),0.2,st);
}
for(i=0;i<n;i++){
var g=a0+d*i;
S.beam(at(o.r0,g,o.y0-0.3),at(o.r1,g,o.y1-0.3),0.3,st);
if(!lean(ctx)||i%2)S.beam(at(o.r1,g,o.y1-0.3),at(o.r1+2.2,g,2),0.5,st);
}
},

hip:function(ctx,o,a0,a1){
var S=ctx.S,col=o.col||'#2F5F48',rm=o.r0+(o.r1-o.r0)*0.55,d=Math.min(4,(a1-a0)*0.16),sg=segs(ctx,a1-a0),i,k;
for(i=0;i<sg;i++){
var p=a0+(a1-a0)*i/sg,q=a0+(a1-a0)*(i+1)/sg,mp=a0+d+(a1-a0-2*d)*i/sg,mq=a0+d+(a1-a0-2*d)*(i+1)/sg,c=K.shade(col,i%2?1:1.07);
S.quadH(at(o.r0,p,o.y0),at(o.r0,q,o.y0),at(rm,mq,o.y1),at(rm,mp,o.y1),c,[0,1,0]);
S.quadH(at(o.r1,p,o.y0),at(o.r1,q,o.y0),at(rm,mq,o.y1),at(rm,mp,o.y1),K.shade(col,0.86),[0,1,0]);
}
S.triH(at(o.r0,a0,o.y0),at(o.r1,a0,o.y0),at(rm,a0+d,o.y1),K.shade(col,0.92),[0,1,0]);S.triH(at(o.r0,a1,o.y0),at(o.r1,a1,o.y0),at(rm,a1-d,o.y1),K.shade(col,0.92),[0,1,0]);
S.ring(o.r0,o.y0-0.3,o.r1,o.y0-0.3,a0*RAD,a1*RAD,sg,'#8E948C','down');
S.ring(o.r0,o.y0-0.9,o.r0,o.y0,a0*RAD,a1*RAD,sg,o.trim||'#E4E0D4','in');S.ring(o.r1,o.y0-0.9,o.r1,o.y0,a0*RAD,a1*RAD,sg,o.trim||'#E4E0D4','out');
for(i=0;i<=Math.round((a1-a0)/6);i++){var g=a0+(a1-a0)*i/Math.round((a1-a0)/6);if(!inSight(g))S.beam(at(o.r0+0.5,g,o.foot||o.y0-7),at(o.r0+0.5,g,o.y0-0.4),0.24,'#D9DCDC');}
for(k=0;k<(o.turrets||0);k++){
var c0=K.polar(rm,(a0+d+(a1-a0-2*d)*(o.turrets>1?k/(o.turrets-1):0.5))*RAD),n=lean(ctx)?5:8,b=o.y1-0.6;
for(i=0;i<n;i++){
var t0=K.TAU*i/n,t1=K.TAU*(i+1)/n,X0=Math.sin(t0),Z0=Math.cos(t0),X1=Math.sin(t1),Z1=Math.cos(t1),w=[(X0+X1)/2,0.2,(Z0+Z1)/2];
S.quadH([c0.x+X0*1.5,b,c0.z+Z0*1.5],[c0.x+X1*1.5,b,c0.z+Z1*1.5],[c0.x+X1*1.5,b+2,c0.z+Z1*1.5],[c0.x+X0*1.5,b+2,c0.z+Z0*1.5],'#E9E7DE',w);
S.quadH([c0.x+X0*1.8,b+2,c0.z+Z0*1.8],[c0.x+X1*1.8,b+2,c0.z+Z1*1.8],[c0.x+X1*1.1,b+3.3,c0.z+Z1*1.1],[c0.x+X0*1.1,b+3.3,c0.z+Z0*1.1],col,[w[0],0.7,w[2]]);
S.triH([c0.x+X0*1.1,b+3.3,c0.z+Z0*1.1],[c0.x+X1*1.1,b+3.3,c0.z+Z1*1.1],[c0.x,b+4,c0.z],K.shade(col,1.1),[0,1,0]);
}
S.beam([c0.x,b+3.9,c0.z],[c0.x,b+5.6,c0.z],0.14,'#D9DCDC');
}
},


shells:function(ctx,o,a0,a1){
var S=ctx.S,n=o.n||1,w=(a1-a0)/n,gp=(o.gap===undefined?0.05:o.gap),col=o.col||'#F2F2EE',i,j,k,U=Math.max(4,Math.min(14,Math.round(w/(lean(ctx)?5:3)))),V=lean(ctx)?2:4,bu=o.bulge||3;
function pt(b0,b1,u,v){
var e=Math.sin(Math.PI*u),rr0=o.r0+(1-e)*(o.r1-o.r0)*0.16,R=rr0+(o.r1-rr0)*v;
return at(R,b0+(b1-b0)*u,o.y0+(o.y1-o.y0)*v+bu*(e*(1-v*0.5)+0.6*Math.sin(Math.PI*v))-(1-e)*bu*0.35);
}
function dn(q){return[q[0],q[1]-0.35,q[2]];}
for(i=0;i<n;i++){
var b0=a0+w*(i+gp),b1=a0+w*(i+1-gp);
for(j=0;j<U;j++)for(k=0;k<V;k++){
var A=pt(b0,b1,j/U,k/V),B=pt(b0,b1,(j+1)/U,k/V),C=pt(b0,b1,(j+1)/U,(k+1)/V),D=pt(b0,b1,j/U,(k+1)/V),c=K.shade(col,0.92+0.08*((j+k)%2));
S.quadH(A,B,C,D,c,[0,1,0]);
if(!lean(ctx)||k===0)(function(A,B,C,D){sheer(S,function(){S.quadH(dn(A),dn(B),dn(C),dn(D),o.under||'#D9DAD8',[0,-1,0]);});})(A,B,C,D);
}
for(j=0;j<=U;j+=2)if(!inSight(b0+(b1-b0)*j/U)){var t=pt(b0,b1,j/U,0.5);S.beam(at(o.r1-2,b0+(b1-b0)*j/U,o.foot||o.y1-6),dn(t),0.24,o.struts||'#E4E6E6');}
}
},


curl:function(ctx,o,a0,a1){
if(o.over){a0-=o.over[0];a1+=o.over[1];}
var S=ctx.S,U=lean(ctx)?10:22,d=o.r1-o.r0,col=o.col||'#EFEDE6',un=lit(ctx)?o.glow||'#F0CF96':o.under||'#E9D3A1',i,k;
var P=lean(ctx)?[[0,o.y],[0.4,o.top],[0.86,o.top-3],[1,o.top*0.6],[0.97,o.foot||5]]:[[0,o.y],[0.16,o.y+(o.top-o.y)*0.72],[0.42,o.top],[0.7,o.top-0.9],[0.9,o.top-4],[1,o.top*0.62],[0.97,o.foot||5]];
function pt(u,k){
var l=Math.min(1,u/0.16),e=l<1?Math.sqrt(l*(2-l)):1,w=u>0.62?(u-0.62)/0.38:0,g=1-Math.pow(w,1.5),c=u<0.5?[0.4,o.top*0.5]:[0.1,o.y-2],f=e*g;
return at(o.r0+d*(c[0]+(P[k][0]-c[0])*f),a0+(a1-a0)*u,c[1]+(P[k][1]-c[1])*f);
}
function dn(q){return[q[0],q[1]-0.45,q[2]];}
for(i=0;i<U;i++)for(k=0;k+1<P.length;k++)(function(A,B,C,D,m){
var w=outward(m),h=k<P.length/2?1:0.1,In=[-w[0]*(1-h),-h,-w[2]*(1-h)];
S.quadH(A,B,C,D,K.shade(col,i%2?1:0.93),[w[0]*(1-h),h,w[2]*(1-h)]);
if(k<P.length-2)sheer(S,function(){S.quadH(dn(A),dn(B),dn(C),dn(D),K.shade(un,i%2?1:0.95),In);});
if(!k)S.quadH(dn(A),dn(B),B,A,'#F7F5EE',inward(m));
})(pt(i/U,k),pt((i+1)/U,k),pt((i+1)/U,k+1),pt(i/U,k+1),a0+(a1-a0)*(i+0.5)/U);
},


wave:function(ctx,o,a0,a1){
var S=ctx.S,P=[[0,1],[0.22,0.97],[0.5,0.82],[0.78,0.5],[1,0]],i,k,sg=segs(ctx,a1-a0),col=o.col||'#A9ADB2',q=Math.max(3,Math.round((a1-a0)/8));
function pt(j){return[o.r0+(o.r1-o.r0)*P[j][0],o.y1+(o.y0-o.y1)*P[j][1]];}
function under(p,p2,gl,i){
if(gl)ctx.E.ring(p[0],p[1]-0.7,p2[0],p2[1]-0.7,a0*RAD,a1*RAD,sg,o.glow[i],'down');
else sheer(S,function(){S.ring(p[0],p[1]-0.7,p2[0],p2[1]-0.7,a0*RAD,a1*RAD,sg,K.shade(o.under||'#A9AAAE',1-i*0.07),'down');});
}
function end(d,s,p,p2){S.quadH(at(p[0],d,p[1]-0.7),at(p2[0],d,p2[1]-0.7),at(p2[0],d,p2[1]),at(p[0],d,p[1]),'#E6E7E8',[Math.cos(d*RAD)*s,0,Math.sin(d*RAD)*s]);}
for(i=0;i+1<P.length;i++){
var p=pt(i),p2=pt(i+1),gl=o.glow&&lit(ctx)&&i<2;
S.ring(p[0],p[1],p2[0],p2[1],a0*RAD,a1*RAD,sg,K.shade(col,1.06-i*0.05),'up');
under(p,p2,gl,i);
end(a0,-1,p,p2);end(a1,1,p,p2);
}
S.ring(o.r0,o.y0-0.7,o.r0,o.y0+0.5,a0*RAD,a1*RAD,sg,o.lip||'#F2F3F4','in');
for(k=0;k<=q;k++){
var d=a0+(a1-a0)*k/q;
if(!lean(ctx))for(i=0;i+1<P.length;i++)S.beam(at(pt(i)[0],d,pt(i)[1]+0.12),at(pt(i+1)[0],d,pt(i+1)[1]+0.12),0.3,K.shade(col,0.86));
S.beam(at(o.r1-1,d,o.y1+0.5),at(o.r1-7,d,o.y1+(o.y0-o.y1)*0.72),0.4,'#C9CCD0');
if(o.foot)S.beam(at(o.r1-3,d,o.foot),at(o.r1-3,d,o.y1+0.4),0.6,o.steel||'#C9CCD0');
}
},


flat:function(ctx,o,a0,a1){
var S=ctx.S,E=ctx.E,L=lit(ctx)?E:S,i,k,n=o.n||60,d=(a1-a0)/n,steel=o.steel||'#B3261E',bays=lean(ctx)?2:3,nb=Math.round((a1-a0)/(lean(ctx)?10:7.5));
for(i=0;i<n;i++){
var s0=a0+d*i,s1=s0+d,sun=within(s0+d/2,o.solar);
S.ring(o.r0,o.y0,o.r1,o.y1,s0*RAD,s1*RAD,1,sun?'#C9CED6':i%2?(o.col||'#E4E4E0'):K.shade(o.col||'#E4E4E0',0.95),'up');
if(sun)for(k=0;k<bays;k++){
var f0=(k+0.04)/bays,f1=(k+0.96)/bays,w=o.r1-o.r0-1,ra=o.r0+1+w*f0,rb=o.r0+1+w*f1;
var ya=o.y0+(o.y1-o.y0)*f0+0.14,yb=o.y0+(o.y1-o.y0)*f1+0.14,e0=s0+d*0.04,e1=s1-d*0.04;
S.quadH(at(ra,e0,ya),at(ra,e1,ya),at(rb,e1,yb),at(rb,e0,yb),(i+k)%2?'#24407E':'#2B4B90',[0,1,0]);
}
}
ringAll(ctx,S,o.r0,o.y0-1.1,o.r1,o.y1-1.1,a0,a1,o.under||'#3A3236','down');
ringAll(ctx,S,o.r0,o.y0-1.1,o.r0,o.y0+0.15,a0,a1,o.edge||'#EDEBE4','in');
ringAll(ctx,S,o.r1,o.y1-1.1,o.r1,o.y1+0.1,a0,a1,'#C9C6BE','out');
for(i=0;i<nb;i++){
var g=a0+(a1-a0)*(i+0.5)/nb,dark=inSight(g);
S.beam(at(o.r0+0.4,g,o.y0-1.3),at(o.r1,g,o.y1-1.3),0.42,steel);
if(o.colR)S.beam(at(o.colR,g,o.colY),at(o.colR,g,o.y0-1.2),0.5,dark&&o.colY<SIGHT_Y?DARKWALL:steel);
if(!o.lamps||dark)continue;
var lp=K.polar(o.r0+0.2,g*RAD);
L.frame(lp.x,o.y0-2.1,lp.z,K.yawToCenter(lp.x,lp.z));
L.box(-0.9,0,-0.2,0.9,0.95,0.15,lit(ctx)?'#FFF6E4':'#DADDE2','nt');
L.identity();
}
},


arch:function(ctx,o,a0,a1){
var S=ctx.S,n=Math.max(8,Math.round((a1-a0)/(lean(ctx)?6:3))),i,col=o.col||'#E9EAE8',st=o.steel||'#F3F3F0',B=o.glow&&lit(ctx)?ctx.E:S;
function f(u){return Math.pow(Math.max(0,Math.sin(Math.PI*u)),0.72);}
function pt(u){
var e=f(u),a=a0+(a1-a0)*u,y=o.y+o.rise*e,q=o.yb+o.rise*0.3*e;
return{a:a,top:at(o.r0,a,y),lip:at(o.r0+2.2,a,y-1.5-e*0.8),back:at(o.r1,a,Math.min(q,y-0.6)),foot:at(o.r1-5,a,o.foot||o.yb-9)};
}
for(i=0;i<n;i++){
var A=pt(i/n),C=pt((i+1)/n),c=K.shade(col,i%2?1:0.94);
B.beam(A.top,C.top,o.w||1.5,B===S?st:o.glow);
S.quadH(A.lip,C.lip,C.back,A.back,c,[0,1,0]);
(function(A,C){sheer(S,function(){S.quadH(A.lip,C.lip,C.back,A.back,o.under||'#C9CBC8',[0,-1,0]);});})(A,C);
}
for(i=1,n=Math.max(3,Math.round((a1-a0)/(o.bay||8)));i<n;i++){
var p=pt(i/n),l=pt((i-0.42)/n),r=pt((i+0.42)/n);
if(inSight(p.a)&&(o.foot||o.yb-9)<SIGHT_Y)continue;
S.beam(p.foot,l.top,0.34,st);S.beam(p.foot,r.top,0.34,st);
}
},


pagoda:function(ctx,o,a0,a1){
var S=ctx.S,rm=(o.r0+o.r1)/2,n=Math.max(2,Math.round((a1-a0)/4)),d=(a1-a0)/n,i,k,c=o.col,beam=o.beam||'#D8582F',m=o.points||3,hw=Math.min((a1-a0)/m*0.42,5.2);
for(i=0;i<n;i++){
var p=a0+d*i,q=p+d,t=K.shade(c,i%2?1:0.93);
S.quadH(at(o.r0,p,o.y0),at(o.r0,q,o.y0),at(rm,q,o.y1),at(rm,p,o.y1),t,[0,1,0]);
S.quadH(at(rm,p,o.y1),at(rm,q,o.y1),at(o.r1,q,o.y0),at(o.r1,p,o.y0),K.shade(t,0.84),[0,1,0]);
}
ringAll(ctx,S,o.r0,o.y0-0.7,o.r0,o.y0+0.1,a0,a1,beam,'in');ringAll(ctx,S,o.r0,o.y0-0.2,o.r1,o.y0-0.2,a0,a1,o.under||'#7A3A2C','down');
[a0,a1].forEach(function(g,e){S.triH(at(o.r0,g,o.y0),at(o.r1,g,o.y0),at(rm,g,o.y1),K.shade(c,0.78),[Math.cos(g*RAD)*(e?1: -1),0,Math.sin(g*RAD)*(e?1: -1)]);});
for(i=0;i<m;i++){
var b=a0+(a1-a0)*(i+0.5)/m,P=o.peak||6,dr=(o.r1-o.r0)*0.34,lo=[at(rm-dr,b-hw,o.y1-0.9),at(rm-dr,b+hw,o.y1-0.9),at(rm+dr,b+hw,o.y1-0.9),at(rm+dr,b-hw,o.y1-0.9)];
var hi=[at(rm-dr*0.4,b-hw*0.4,o.y1+P*0.34),at(rm-dr*0.4,b+hw*0.4,o.y1+P*0.34),at(rm+dr*0.4,b+hw*0.4,o.y1+P*0.34),at(rm+dr*0.4,b-hw*0.4,o.y1+P*0.34)],tip=at(rm,b,o.y1+P);
for(k=0;k<4;k++){
var w=k===0?inward(b):k===2?outward(b):[Math.cos(b*RAD)*(k===1?1: -1),0,Math.sin(b*RAD)*(k===1?1: -1)],v=[w[0],0.6,w[2]],j=(k+1)%4;
S.quadH(lo[k],lo[j],hi[j],hi[k],K.shade(c,k===0?1.06:0.86),v);S.triH(hi[k],hi[j],tip,K.shade(c,k===0?1.12:0.8),v);
}
S.beam(tip,at(rm,b,o.y1+P+1.6),0.16,'#E8C24A');
}
var fl=o.flags||['#F4F4F0'],nf=Math.round((a1-a0)/(lean(ctx)?5:2.6));
for(i=0;i<=nf;i++){
var g=a0+(a1-a0)*i/nf,y=o.y0+2.5;
S.beam(at(o.r0+0.2,g,o.y0),at(o.r0+0.2,g,y),0.12,beam);
S.triH(at(o.r0+0.2,g,y),at(o.r0+0.2,g+0.8,y-0.35),at(o.r0+0.2,g,y-0.75),fl[i%fl.length],inward(g));
if(o.foot!==undefined&&i%2&& !(inSight(g)&&o.foot<SIGHT_Y))S.beam(at(o.r0+0.8,g,o.foot),at(o.r0+0.8,g,o.y0-0.4),0.3,beam);
}
},


pillows:function(ctx,o,a0,a1){
var S=ctx.S,n=o.n,d=(a1-a0)/n,R=o.rows||2,i,j,k,st=o.steel||'#F3F3F1',c=o.col||'#EDEAE3',dr=(o.r1-o.r0)/R,P=o.puff||2.4;
function y(r){return o.y0+(o.y1-o.y0)*(r-o.r0)/(o.r1-o.r0);}
for(i=0;i<n;i++){
var b=a0+d*i,off=within(b+d/2,o.bare);
for(j=0;j<R;j++){
var ra=o.r0+dr*j,rb=ra+dr,rm=(ra+rb)/2,q=[[ra,b],[ra,b+d],[rb,b+d],[rb,b]],top=[[-0.24,0.26],[-0.24,0.74],[0.24,0.74],[0.24,0.26]].map(function(t){return at(rm+dr*t[0],b+d*t[1],y(rm)+P);});
var lo=q.map(function(t){return at(t[0],t[1],y(t[0]));});
if(off){S.beam(lo[0],top[0],0.16,st);S.beam(top[0],top[1],0.16,st);S.beam(top[1],lo[1],0.16,st);continue;}
for(k=0;k<4;k++){
var m=(k+1)%4,w=k===0?inward(b+d/2):k===2?outward(b+d/2):[Math.cos(b*RAD)*(k===1?1: -1),0,Math.sin(b*RAD)*(k===1?1: -1)],t=K.shade(c,[1,0.93,0.86,0.97][k]);
S.quadH(lo[k],lo[m],top[m],top[k],t,[w[0]*0.8,1,w[2]*0.8]);
}
S.quadH(top[0],top[1],top[2],top[3],K.shade(c,1.04),[0,1,0]);
(function(lo){sheer(S,function(){S.quadH(lo[0],lo[1],lo[2],lo[3],o.under||'#CFCBC0',[0,-1,0]);});})(lo);
}

S.beam(at(o.r0,b,o.y0),at(o.r0,b+d,o.y0),0.26,st);S.beam(at(o.r0+0.6,b,o.y0-1.7),at(o.r0+0.6,b+d,o.y0-1.7),0.26,st);
S.beam(at(o.r0+0.6,b,o.y0-1.7),at(o.r0,b+d/2,o.y0),0.16,st);S.beam(at(o.r0,b+d/2,o.y0),at(o.r0+0.6,b+d,o.y0-1.7),0.16,st);
if(o.colR&&i%2&& !(inSight(b)&&o.foot<SIGHT_Y))S.beam(at(o.colR,b,o.foot),at(o.colR,b,y(o.colR)-0.2),0.36,st);
}
},


bowed:function(ctx,o,a0,a1){
var S=ctx.S,n=Math.max(8,Math.round((a1-a0)/(lean(ctx)?5:2.6))),i,c=o.col||'#F2F2EF',m=Math.max(3,Math.round((a1-a0)/8));
function up(u){return o.rise*Math.sin(Math.PI*u);}
function p(r,u,y){return at(r,a0+(a1-a0)*u,y+up(u));}
for(i=0;i<n;i++){
var u=i/n,v=(i+1)/n,t=K.shade(c,i%2?1:0.97);
S.quadH(p(o.r0,u,o.y0),p(o.r0,v,o.y0),p(o.r1,v,o.yb),p(o.r1,u,o.yb),t,[0,1,0]);
(function(u,v){sheer(S,function(){S.quadH(p(o.r0,u,o.y0-1),p(o.r0,v,o.y0-1),p(o.r1,v,o.yb-1),p(o.r1,u,o.yb-1),o.under||'#C9CCCA',[0,-1,0]);});})(u,v);
S.quadH(p(o.r0,u,o.y0-1),p(o.r0,v,o.y0-1),p(o.r0,v,o.y0+0.2),p(o.r0,u,o.y0+0.2),o.edge||'#FFFFFF',inward((a0+a1)/2));
}
for(i=0;i<=m;i++){var g=a0+(a1-a0)*i/m;if(!(inSight(g)&&o.foot<SIGHT_Y))S.beam(at(o.colR,g,o.foot),at(o.colR,g,(o.y0+o.yb)/2-1+up(i/m)),0.5,o.steel||'#F4F4F1');}
},

tube:function(ctx,o,a0,a1){
var S=ctx.S,n=Math.max(4,Math.round((a1-a0)/(lean(ctx)?7:3.6))),M=lean(ctx)?5:7,i,k,rm=(o.r0+o.r1)/2,R=(o.r1-o.r0)/2,c=o.col||'#C9C6BE';
function p(a,k){var t=(-0.12+1.24*k/M)*Math.PI;return at(rm-Math.cos(t)*R,a,o.y+Math.sin(t)*o.h);}
for(i=0;i<n;i++){
var a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,m=(a+b)/2,h=inward(m);
for(k=0;k<M;k++){var t=(-0.12+1.24*(k+0.5)/M)*Math.PI;S.quadH(p(a,k),p(b,k),p(b,k+1),p(a,k+1),K.shade(c,(i%3?1:0.95)*(0.86+0.2*Math.sin(t))),[h[0]*Math.cos(t),Math.sin(t),h[2]*Math.cos(t)]);}
S.quadH(p(a,0),p(b,0),p(b,M),p(a,M),o.under||'#8E8C86',[0,-1,0]);
}
var C=Math.max(2,Math.round((a1-a0)/8));
for(i=0;i<=C;i++){var g=a0+(a1-a0)*i/C;if(!(inSight(g)&&o.foot<SIGHT_Y))S.beam(at(o.colR,g,o.foot),at(o.colR,g,o.y-o.h*0.3),0.9,o.steel||'#B9B7B0');}
},


petals:function(ctx,o,a0,a1){
var S=ctx.S,n=o.n||10,w=(a1-a0)/n,i,C=o.cols,L=o.r1-o.r0;
function rib(a,u){return at(o.r1-L*0.86*u,a,o.y1+(o.y0-o.y1)*(1.5*u-0.5*u*u)+0.2);}
for(i=0;i<n;i++){
var a=a0+w*i,m=a+w/2,b=a+w,c=C[i%2],d=K.shade(c,0.93),U=o.under||K.shade(c,0.86),
A=at(o.r1,a,o.y1),B=at(o.r1,b,o.y1),M0=at(o.r1,m,o.y1+1.6),E=rib(a,0.6),F=rib(b,0.6),M1=at(o.r1-L*0.55,m,(o.y0+o.y1)/2+2.6),T=at(o.r0,m,o.y0),G=at(o.r0+L*0.12,a+w*0.16,o.y0-0.2),H=at(o.r0+L*0.12,b-w*0.16,o.y0-0.2);
S.quadH(A,M0,M1,E,c,[0,1,0]);S.quadH(M0,B,F,M1,d,[0,1,0]);
S.quadH(E,M1,T,G,c,[0,1,0]);S.quadH(M1,F,H,T,d,[0,1,0]);

sheer(S,function(){S.quadH(A,M0,M1,E,U,[0,-1,0]);S.quadH(M0,B,F,M1,U,[0,-1,0]);S.quadH(E,M1,T,G,U,[0,-1,0]);S.quadH(M1,F,H,T,U,[0,-1,0]);});
}
for(i=0;i<=n;i++){var g=a0+w*i;S.beam(at(o.r1,g,o.foot||10),at(o.r1,g,o.y1),0.5,'#F4F4F1');S.beam(rib(g,0),rib(g,0.5),0.4,'#F4F4F1');if(!lean(ctx))S.beam(rib(g,0.5),rib(g,0.95),0.34,'#F4F4F1');}
},


humps:function(ctx,o,a0,a1){
var S=ctx.S,n=o.n,d=(a1-a0)/n,i,j,M=lean(ctx)?4:6,col=o.col||'#E6DCC4',yb=o.yb===undefined?o.y:o.yb,m=(o.r0+o.r1)/2;
function q(r,b,t,y){return at(r,b+d*(0.5-0.5*Math.cos(Math.PI*t)),y+Math.sin(Math.PI*t)*o.rise);}
for(i=0;i<n;i++){
var b=a0+d*i;
for(j=0;j<M;j++)(function(t0,t1,c){
var w=[0,1,0],A=q(o.r0,b,t0,o.y),B=q(o.r0,b,t1,o.y),C=q(o.r1,b,t1,yb),D=q(o.r1,b,t0,yb);
S.quadH(A,B,C,D,c,w);
sheer(S,function(){S.quadH(A,B,C,D,o.under||'#BFB49C',[0,-1,0]);});
S.beam(A,B,0.34,'#F7F2E4');
})(j/M,(j+1)/M,K.shade(col,0.93+0.07*Math.sin(Math.PI*(j+0.5)/M)));
S.beam(at(m,b+d/2,o.y+o.rise),at(m,b+d/2,o.y+o.rise+2.6),0.16,'#D9DCDC');
if(o.foot!==undefined&& !(inSight(b)&&o.foot<SIGHT_Y))S.beam(at(o.r1-2,b,o.foot),at(o.r0+3,b,o.y-0.2),0.3,o.steel||'#C9C3B4');
}
},


peaks:function(ctx,o,a0,a1){
var S=ctx.S,n=Math.max(2,Math.round((a1-a0)/(o.bay||6))),i,y=o.y,yb=o.yb===undefined?y-0.6:o.yb,rm=o.r0+(o.r1-o.r0)*0.45,pk=y+(o.peak||4.6);
for(i=0;i<n;i++){
var b0=a0+(a1-a0)*i/n,b1=a0+(a1-a0)*(i+1)/n,bm=(b0+b1)/2,A=at(rm,bm,pk),w=inward(bm);
var f0=at(o.r0,b0,y+0.9),f1=at(o.r0,b1,y+0.9),fm=at(o.r0+1.6,bm,y+0.1),g0=at(o.r1,b0,yb),g1=at(o.r1,b1,yb);
S.triH(f0,fm,A,'#FCFCF9',[w[0],1,w[2]]);S.triH(fm,f1,A,'#F3F3EF',[w[0],1,w[2]]);
S.triH(g0,g1,A,'#E2E3E0',[-w[0],1,-w[2]]);S.triH(f0,g0,A,'#EFEFEC',[0,1,0]);S.triH(f1,g1,A,'#E8E9E6',[0,1,0]);

sheer(S,function(){
S.triH(f0,fm,A,'#CFCDC6',[0,-1,0]);S.triH(fm,f1,A,'#C8C6BF',[0,-1,0]);S.triH(g0,g1,A,'#B4B2AC',[0,-1,0]);
S.triH(f0,g0,A,'#C2C0BA',[0,-1,0]);S.triH(f1,g1,A,'#BCBAB4',[0,-1,0]);
});
S.beam(at(rm,bm,pk-0.4),at(rm,bm,pk+2.8),0.3,'#E9EAEC');
if(!lean(ctx)){S.beam(at(rm,bm,pk+2.6),f0,0.09,'#D4D6DA');S.beam(at(rm,bm,pk+2.6),f1,0.09,'#D4D6DA');}
if(o.legY!==undefined)S.beam(at(o.r1-1,b0,o.legY),at(o.r0+2,b0,y+0.6),0.26,'#D9DBDF');
}
}
};





function block(ctx,o,seats){
var S=ctx.S,E=ctx.E,p=K.polar(o.r,o.a*RAD),yaw=K.yawToCenter(p.x,p.z),hw=o.w/2,dp=o.d||10,fh=o.fh||3.8,y=o.y0||0,i,k;
var n=Math.max(3,Math.round(o.w/(lean(ctx)?6.5:4.2))),L=lit(ctx)?E:S,high=y+fh*o.floors,wall=o.wall||'#D9D4C8',cols='#CFCBC2',rail=o.rail||'#1F56B8';

var rel=Math.round(o.a/180)*180-o.a,s0=Math.abs(rel)<70?Math.max(-hw,Math.tan((rel-SIGHT)*RAD)*o.r-1):hw,s1=Math.abs(rel)<70?Math.min(hw,Math.tan((rel+SIGHT)*RAD)*o.r+1):hw,has=s1>s0;
function shut(x,yy){return has&&x>s0&&x<s1&&yy<SIGHT_Y;}

function run(out,ya,z0,yb,z1,col,skip){
if(!has||ya>=SIGHT_Y){S.box(-hw-out,ya,z0,hw+out,yb,z1,col,skip);return;}
if(s0> -hw)S.box(-hw-out,ya,z0,s0,yb,z1,col,skip);
S.box(s0> -hw?s0: -hw-out,ya,z0,s1<hw?s1:hw+out,yb,z1,DARKWALL,skip);
if(s1<hw)S.box(s1,ya,z0,hw+out,yb,z1,col,skip);
}
S.frame(p.x,0,p.z,yaw);E.frame(p.x,0,p.z,yaw);
if(has&&high>SIGHT_Y){run(0,0,-dp,SIGHT_Y,0,wall,'bt');S.box(-hw,SIGHT_Y,-dp,hw,high,0,wall,'b');}else run(0,0,-dp,high,0,wall,'b');
for(i=0;i<o.floors;i++){
var yy=y+i*fh,open=o.open&&i<o.open;
if(open){
run(-0.2,yy+0.2,0,yy+fh-0.15,0.05,lit(ctx)?'#6A543C':'#4A4A4C','bnewt');
for(k=0;k<=n;k+=lean(ctx)?2:1){var px= -hw+0.2+(o.w-0.4)*k/n;S.box(px-0.16,yy,1.2,px+0.16,yy+fh,1.55,shut(px,yy)?DARKWALL:wall,'bnt');}
for(k=0;k<2;k++)for(var fx= -hw+0.7;fx<hw-0.5;fx+=0.72){
if(shut(fx,yy))continue;
var fp=new THREE.Vector3(fx+k*0.36,0,0.95-k*0.6).applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
seats[2].push({x:p.x+fp.x,y:yy+0.45+k*0.5,z:p.z+fp.z,yaw:yaw});
}
}
for(k=0;k<n&& !open;k++){
var x0= -hw+0.4+(o.w-0.8)*k/n,x1= -hw+0.4+(o.w-0.8)*(k+1)/n-0.3,sh=shut(x0,yy)||shut(x1,yy);
(sh?S:L).quad([x0,yy+1.0,0.06],[x1,yy+1.0,0.06],[x1,yy+fh-0.5,0.06],[x0,yy+fh-0.5,0.06],sh?'#10141E':lit(ctx)?((k*7+i*3)%5?'#D9A866':'#8C7048'):'#34485C');
}
run(0.3,yy-0.15,0,yy+0.2,1.8,cols,'n');
run(0.3,yy+0.2,1.62,yy+1.05,1.8,rail,'bn');
}
if(o.top==='arches'){
var an=o.points||12,ar=o.w/an/2,ac=o.peakCol||'#E4E0D6',aj,ak,as=lean(ctx)?4:6;
for(aj=0;aj<an;aj++){
var ax= -o.w/2+(aj+0.5)*2*ar;
for(ak=0;ak<as;ak++){
var u0=Math.PI*ak/as,u1=Math.PI*(ak+1)/as,ux0=ax+Math.cos(u0)*ar*0.94,uy0=high+0.5+Math.sin(u0)*ar*1.05,ux1=ax+Math.cos(u1)*ar*0.94,uy1=high+0.5+Math.sin(u1)*ar*1.05;
S.quadH([ux0,uy0,1],[ux1,uy1,1],[ux1,uy1,-4],[ux0,uy0,-4],K.shade(ac,0.8+0.2*Math.sin((u0+u1)/2)),[Math.cos((u0+u1)/2),Math.sin((u0+u1)/2),0]);
S.triH([ux0,uy0,0.8],[ux1,uy1,0.8],[ax,high+0.5,0.8],K.shade(ac,0.72),[0,0,1]);
}
S.beam([ax,high+ar,-1],[ax,high+ar+5,-1],0.16,'#E4E6E8');
}
}
if(o.top==='points'){
var m=o.points||6,pcs=[].concat(o.peakCol||'#DAD6CC'),pc;
S.box(-hw-1,high,-dp-0.5,hw+1,high+0.7,2.6,o.roofCol||'#BDB8AE','');
for(k=0;k<m;k++){
pc=pcs[k%pcs.length];
var c0= -hw-1+(o.w+2)*k/m,c1= -hw-1+(o.w+2)*(k+1)/m,tip=[(c0+c1)/2,high+(o.peakH||3.9),-1.5];
S.triH([c0,high+0.7,2.6],[c1,high+0.7,2.6],tip,pc,[0,0.6,1]);S.triH([c0,high+0.7,-6],[c1,high+0.7,-6],tip,K.shade(pc,0.8),[0,0.6,-1]);
S.triH([c0,high+0.7,2.6],tip,[c0,high+0.7,-6],K.shade(pc,0.9),[-1,0.6,0]);S.triH([c1,high+0.7,2.6],tip,[c1,high+0.7,-6],K.shade(pc,0.9),[1,0.6,0]);
}
}else S.box(-hw-1.2,high,-dp-0.6,hw+1.2,high+0.8,3.2,o.roofCol||'#E6E4DE','');
for(k=0;k<(o.poles||0);k++)S.beam([-hw+o.w*(k+0.5)/o.poles,high+0.8,2],[-hw+o.w*(k+0.5)/o.poles,high+5.6,2],0.22,'#E4E6E8');
if(o.board){
S.box(-8,high+0.8,-1.4,8,high+5.6,-0.6,'#0E1118','b');
for(k=0;k<24;k++){var bx= -7+(k%8)*1.85,by=high+1.5+Math.floor(k/8)*1.35;if((k*5)%7<5)L.quad([bx,by,-0.54],[bx+1.1,by,-0.54],[bx+1.1,by+0.75,-0.54],[bx,by+0.75,-0.54],k%8<3?'#FFC24A':'#F4F1E6');}
}
S.identity();E.identity();
if(!o.dressing||lean(ctx))return;
ctx.balcony=[];
for(k=0;k<10;k++){
var q=new THREE.Vector3(-hw*0.8+o.w*0.8*k/9,y+fh*(o.floors-1)+0.2,1.0).applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
ctx.balcony.push({x:p.x+q.x,y:q.y,z:p.z+q.z,yaw:yaw});
}
}




function longPavilion(ctx,o,seats){
var S=ctx.S,L=lit(ctx),E=L?ctx.E:S,a0=o.a[0],a1=o.a[1],fh=o.fh||4,st=o.step||0,n=Math.max(3,Math.round((a1-a0)*o.r*RAD/(lean(ctx)?7:4.4))),hi=fh*o.floors,rb=o.r+(o.d||12),rt=o.r+st*(o.floors-1);
var wall=o.wall||'#F1ECE2',fr=o.frame||'#1E1E1E',R=o.roof,i,k,e;
for(i=0;i<o.floors;i++){
var ri=o.r+st*i,y=fh*i,g=(o.glass||['#33424C'])[i?1:0]||'#33424C';
ring(ctx,S,ri,y,ri,y+fh,a0,a1,wall,'in');
for(k=0;k<n;k++){
var g0=a0+(a1-a0)*(k+0.06)/n,g1=a0+(a1-a0)*(k+0.94)/n;
if(inSight(g0)||inSight(g1))continue;
S.ring(ri-0.05,y+0.55,ri-0.05,y+fh-0.45,g0*RAD,g1*RAD,1,fr,'in');
E.ring(ri-0.1,y+0.75,ri-0.1,y+fh-0.65,(g0+0.16)*RAD,(g1-0.16)*RAD,1,L?((k*5+i)%4?'#E3B36C':'#9A7A4C'):K.shade(g,k%2?1:1.12),'in');
}
if(i&&st){
ringAll(ctx,S,ri-st,y,ri,y,a0,a1,'#CFC9BD','up');
ringAll(ctx,S,ri-st-0.05,y-0.35,ri-st-0.05,y+0.95,a0,a1,K.shade(wall,1.03),'in');
}
}
if(o.seats&&st)K.addSeatRow(seats[0],o.r+st*0.6,fh,(a0+1)*RAD,(a1-1)*RAD,0.8,null);
ringAll(ctx,S,rb,0,rb,hi,a0,a1,K.shade(wall,0.9),'out');
for(e=0;e<2;e++)for(i=0;i<o.floors;i++){
var d=e?a1:a0,sg=e?1: -1;
S.quadH(at(o.r+st*i,d,fh*i),at(rb,d,fh*i),at(rb,d,fh*(i+1)),at(o.r+st*i,d,fh*(i+1)),K.shade(wall,0.94),[Math.cos(d*RAD)*sg,0,Math.sin(d*RAD)*sg]);
}
for(e=0;e<2&&o.drums;e++){
var dc=K.polar(o.r+4.4,(e?a1+3:a0-3)*RAD),dh=o.drums,dn=lean(ctx)?8:12;
for(k=0;k<dn;k++){
var d0=k/dn*K.TAU,d1=(k+1)/dn*K.TAU,dx0=dc.x+Math.sin(d0)*5,dz0=dc.z+Math.cos(d0)*5,dx1=dc.x+Math.sin(d1)*5,dz1=dc.z+Math.cos(d1)*5;
S.quadH([dx0,0,dz0],[dx1,0,dz1],[dx1,dh,dz1],[dx0,dh,dz0],K.shade(wall,0.97),[Math.sin((d0+d1)/2),0,Math.cos((d0+d1)/2)]);
S.triH([dx0,dh,dz0],[dx1,dh,dz1],[dc.x,dh,dc.z],K.shade(wall,0.86),[0,1,0]);
}
}
if(!R){ringAll(ctx,S,rt-0.4,hi,rb+0.3,hi,a0,a1,K.shade(wall,0.86),'up');ringAll(ctx,S,rt-0.4,hi-0.5,rt-0.4,hi,a0,a1,fr,'in');return;}
var rf=rt-(R.out||5),yf=hi+0.5+(R.tip||1),yb=hi+0.5,c=R.col||'#23262A',x0=a0-1,x1=a1+1;
ringAll(ctx,S,rf,yf,rb+1.4,yb,x0,x1,R.top||c,'up');
for(k=0;k<(R.solar||0);k++)S.ring(rt+1.4,yf*0.58+yb*0.42+0.22,rb-1.2,yf*0.16+yb*0.84+0.22,(a0+(a1-a0)*(k+0.12)/R.solar)*RAD,(a0+(a1-a0)*(k+0.88)/R.solar)*RAD,2,'#1C2740','up');
ringAll(ctx,S,rf,yf-0.45,rb+1.4,yb-0.45,x0,x1,K.shade(c,1.35),'down');
ringAll(ctx,S,rf,yf-0.45,rf,yf,x0,x1,K.shade(c,1.2),'in');ringAll(ctx,S,rb+1.4,yb-0.45,rb+1.4,yb,x0,x1,c,'out');
for(k=0;k<=n;k+=lean(ctx)?2:1){
var q=a0+(a1-a0)*k/n;
S.beam(at(rt-st-0.1,q,hi-fh+0.2),at(rf+0.7,q,yf-0.5),0.26,R.ribs||'#1A1C1F');
}
for(k=0;k<(R.lamps||0);k++){
var lp=K.polar(rf+0.3,(a0+(a1-a0)*(k+0.5)/R.lamps)*RAD);
E.frame(lp.x,yf+0.05,lp.z,K.yawToCenter(lp.x,lp.z));E.box(-0.7,0,-0.15,0.7,0.8,0.15,L?'#FFF6E4':'#C9CED4','b');E.identity();
}
}

function grassBank(ctx,o,seats){
var S=ctx.S,P=o.prof,c=o.cols||['#6E9A44','#79A24C','#85A853'],i,rng=ctx.rng;
function y(q){for(var j=0;j+1<P.length;j++)if(q<=P[j+1][0])return P[j][1]+(P[j+1][1]-P[j][1])*(q-P[j][0])/(P[j+1][0]-P[j][0]);return P[P.length-1][1];}
for(i=0;i+1<P.length;i++)ringAll(ctx,S,P[i][0],P[i][1],P[i+1][0],P[i+1][1],o.a[0],o.a[1],c[i%c.length],P[i+1][1]<P[i][1]?'out':'up');
if(o.rail){ringAll(ctx,S,P[0][0]-0.2,0.9,P[0][0]-0.2,1.0,o.a[0],o.a[1],o.rail,'in');for(i=o.a[0];i<o.a[1];i+=lean(ctx)?6:3)S.beam(at(P[0][0]-0.2,i,0),at(P[0][0]-0.2,i,1),0.08,o.rail);}
for(i=P[0][0]+1.4;i<P[P.length-1][0]-1&&i<100;i+=1.9){
var v=seats[0].length;
K.addSeatRow(seats[0],i,0,(o.a[0]+1)*RAD,(o.a[1]-1)*RAD,0.85,function(a){return inSight(a/RAD)||rng()>(o.fill||0.5)*(0.6+0.5*Math.sin(a*9+i));});
for(;v<seats[0].length;v++)seats[0][v].y=y(i)-0.3;
}
}
function tower(ctx,o,d,lattice){K.floodTower(ctx,d*RAD,o.r,o.h,lattice,o.hw||12,o.hh||7,lean(ctx)?5:7,lean(ctx)?3:4,0.85);}

var LIGHTS={
mast:function(ctx,o,d){tower(ctx,o,d,false);},
lattice:function(ctx,o,d){tower(ctx,o,d,true);},


rooflamps:function(ctx,o,d){K.floodTower(ctx,d*RAD,o.r,o.h,'none',o.hw||12,1.5,lean(ctx)?6:9,1,0.34);},


derrick:function(ctx,o,d,n){
var S=ctx.S,v0=S.p.length,R=o.rs?o.rs[n]:o.r,p=K.polar(R,d*RAD),i,f,w=o.foot||4.5;
K.floodTower(ctx,d*RAD,R,o.h,true,2.6,4.6,2,3,0.6);
for(i=v0;i<S.p.length;i+=3){
var y=S.p[i+1];if(y>o.h-0.5)continue;
f=(1.15+(w-1.15)*Math.pow(1-Math.max(0,y)/o.h,1.5))/(2.6-1.7*Math.max(0,y)/o.h);
S.p[i]=p.x+(S.p[i]-p.x)*f;S.p[i+2]=p.z+(S.p[i+2]-p.z)*f;
}
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));S.box(-1.9,o.h-1.2,-1.9,1.9,o.h-0.8,1.9,'#83857F','');S.identity();
},

banded:function(ctx,o,d){
var S=ctx.S,v0=S.p.length,p=K.polar(o.r,d*RAD),i,k,c=[[1,1],[-1,1],[-1,-1],[1,-1]];
tower(ctx,o,d,true);
recolour(S,v0,function(y){return y<o.h-0.8?o.bands[1]:null;});
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));
function q(n,y){var w=2.6-1.7*y/o.h;return[c[n%4][0]*w,y,c[n%4][1]*w];}
for(i=0;i<8;i+=2)for(k=0;k<4;k++){
var y0=o.h*i/8+0.4,y1=o.h*(i+1)/8;
S.beam(q(k,y0),q(k,y1),0.66,o.bands[0]);
S.beam(q(k,y0),q(k+1,y1),0.3,o.bands[0]);
}
S.identity();
}
};


function screen(ctx,o){
var S=ctx.S,p=K.polar(o.r,o.a*RAD),yaw=K.yawToCenter(p.x,p.z),hw=o.w/2+0.6,v=new THREE.Vector3(0,0,0.18).applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
S.frame(p.x,0,p.z,yaw);
S.box(-hw,o.y-0.5,-1.4,hw,o.y+o.h+0.5,0.1,'#12151C','');
S.box(-hw*0.7,o.foot||0,-1.1,-hw*0.6,o.y,-0.4,'#5E6672','bt');S.box(hw*0.6,o.foot||0,-1.1,hw*0.7,o.y,-0.4,'#5E6672','bt');
if(o.tower){
var tw=hw+1.5,ty=o.y-5.6,hi=o.y+o.h+1.2,L=lit(ctx)?ctx.E:S,k;
S.box(-tw,o.foot||0,-3.4,tw,ty,0,K.shade(o.tower.col,0.9),'b');S.box(-tw,ty,-3.4,-hw,hi,0.5,o.tower.col,'b');S.box(hw,ty,-3.4,tw,hi,0.5,o.tower.col,'b');
S.box(-hw,ty,-3.4,hw,o.y-0.5,-0.1,'#12151C','b');S.box(-tw-0.5,hi,-3.8,tw+0.5,hi+0.8,0.9,K.shade(o.tower.col,1.05),'');
S.quadH([-tw-0.9,hi+0.8,1.2],[tw+0.9,hi+0.8,1.2],[tw-2.4,hi+5.2,-1.4],[-tw+2.4,hi+5.2,-1.4],o.tower.roof,[0,1,1]);
S.quadH([-tw-0.9,hi+0.8,-4],[tw+0.9,hi+0.8,-4],[tw-2.4,hi+5.2,-1.4],[-tw+2.4,hi+5.2,-1.4],K.shade(o.tower.roof,0.8),[0,1,-1]);
[-1,1].forEach(function(g){S.triH([g*(tw+0.9),hi+0.8,1.2],[g*(tw+0.9),hi+0.8,-4],[g*(tw-2.4),hi+5.2,-1.4],K.shade(o.tower.roof,0.9),[g,0.6,0]);});
ctx.E.frame(p.x,0,p.z,yaw);
for(k=0;k<14;k++){var bx= -hw+1+(k%7)*(2*hw-2)/7,by=ty+0.9+Math.floor(k/7)*2;L.quad([bx,by,-0.04],[bx+1.5,by,-0.04],[bx+1.5,by+1.1,-0.04],[bx,by+1.1,-0.04],k%7<3?'#FFC24A':'#F4F1EA');}
ctx.E.identity();
}
S.identity();
ctx.bigScreen={w:o.w,h:o.h,x:p.x+v.x,y:o.y+o.h/2,z:p.z+v.z,yaw:yaw};
}


function rr(rng,a,b){return a+(b-a)*rng();}


function along(a,dist,s){
var ax=Math.sin(a*RAD),az= -Math.cos(a*RAD);
return{x:ax*dist-az*s,z:az*dist+ax*s,yaw:Math.atan2(-ax,-az)};
}

function strip(S,a,d0,d1,s0,s1,y,col){
var p=[along(a,d0,s0),along(a,d0,s1),along(a,d1,s1),along(a,d1,s0)];
S.quadH([p[0].x,y,p[0].z],[p[1].x,y,p[1].z],[p[2].x,y,p[2].z],[p[3].x,y,p[3].z],col,[0,1,0]);
}



function flatBlock(ctx,p,yaw,w,h,col,o){
var S=ctx.S,E=ctx.E,n=Math.max(2,Math.round(h/3.4)),d=18,k,j,lw=(w-2)/4;
S.frame(p.x,0,p.z,yaw);E.frame(p.x,0,p.z,yaw);
S.quad([-w/2,0,d/2],[w/2,0,d/2],[w/2,h,d/2],[-w/2,h,d/2],col);
S.quad([-w*0.18,h,d/2],[w*0.2,h,d/2],[w*0.2,h+2.4,d/2],[-w*0.18,h+2.4,d/2],K.shade(col,0.9));
for(k=0;k<n;k++){
var y=k*h/n+1.1;
S.quad([-w/2+0.7,y,d/2+0.05],[w/2-0.7,y,d/2+0.05],[w/2-0.7,y+1.25,d/2+0.05],[-w/2+0.7,y+1.25,d/2+0.05],o.glass||'#56646E');
for(j=0;j<4&&lit(ctx)&& !lean(ctx);j++){
var lx= -w/2+1+j*lw;
if(K.hash(p.x+j*3.1,p.z+k*2.7,3)<0.45)E.quad([lx,y,d/2+0.1],[lx+lw*0.8,y,d/2+0.1],[lx+lw*0.8,y+1.25,d/2+0.1],[lx,y+1.25,d/2+0.1],j%3?'#E8B870':'#FFE0A8');
}
}
S.identity();E.identity();
}
function train(ctx,a,d,s,y,o){
var S=ctx.S,E=ctx.E,cols=o.cols,i,j,p;
for(i=0;i<(o.cars||6);i++){
p=along(a,d,s+i*21.5);
S.frame(p.x,0,p.z,p.yaw);E.frame(p.x,0,p.z,p.yaw);
S.box(-10.4,y,-1.6,10.4,y+3.7,1.6,cols[0],'b','#A9ABAE');S.box(-10.45,y+0.5,-1.65,10.45,y+1.3,1.65,cols[1],'tb');
for(j=0;j<5;j++)(lit(ctx)?E:S).panel(-8.2+j*4.1,y+2.35,1.6,2.6,1.0,0,lit(ctx)?'#FFE2A8':'#3A444E',0.08);
}
S.identity();E.identity();
}

function barrel(S,hl,R,y,rise,c0,c1){
for(var i=0,n=6;i<n;i++){
var t0=Math.PI*i/n,t1=Math.PI*(i+1)/n,z0=Math.cos(t0)*R,z1=Math.cos(t1)*R,y0=y+Math.sin(t0)*rise,y1=y+Math.sin(t1)*rise;
S.quadH([-hl,y0,z0],[hl,y0,z0],[hl,y1,z1],[-hl,y1,z1],i%2?c0:c1,[0,1,(z0+z1)*0.1]);
S.triH([-hl,y0,z0],[-hl,y1,z1],[-hl,y,0],'#9EA3A6',[-1,0,0]);S.triH([hl,y0,z0],[hl,y1,z1],[hl,y,0],'#9EA3A6',[1,0,0]);
}
}


function tree(ctx,kind,x,z,s,yaw,col){
var S=ctx.S,n=lean(ctx)?5:6,i,dark=K.shade(col,0.72),light=K.shade(col,1.14);
function cone(r0,y0,r1,y1,c,ox){
for(var k=0;k<n;k++){
var t0=K.TAU*k/n,t1=K.TAU*(k+1)/n,w=[Math.cos((t0+t1)/2),r0>r1?0.6: -0.4,Math.sin((t0+t1)/2)];
var A=[Math.cos(t0)*r0+ox,y0,Math.sin(t0)*r0],B=[Math.cos(t1)*r0+ox,y0,Math.sin(t1)*r0];
if(r1<0.05)S.triH(A,B,[ox,y1,0],c,w);
else if(r0<0.05)S.triH([ox,y0,0],[Math.cos(t1)*r1+ox,y1,Math.sin(t1)*r1],[Math.cos(t0)*r1+ox,y1,Math.sin(t0)*r1],c,w);
else S.quadH(A,B,[Math.cos(t1)*r1+ox,y1,Math.sin(t1)*r1],[Math.cos(t0)*r1+ox,y1,Math.sin(t0)*r1],c,w);
}
}
S.frame(x,0,z,yaw);
if(kind==='palm'){
S.beam([0,0,0],[0.5*s,6.4*s,0],0.34*s,'#8C7656');
for(i=0;i<7;i++){
var t=K.TAU*i/7,cx=Math.cos(t),cz=Math.sin(t),tip=[0.5*s+cx*2.9*s,5.5*s,cz*2.9*s],m0=[0.5*s+cx*1.5*s-cz*0.4*s,6.8*s,cz*1.5*s+cx*0.4*s],m1=[0.5*s+cx*1.5*s+cz*0.4*s,6.8*s,cz*1.5*s-cx*0.4*s];
[1,-1].forEach(function(up){S.triH([0.5*s,6.4*s,0],m0,m1,up>0?col:dark,[0,up,0]);S.triH(m0,m1,tip,up>0?light:dark,[0,up,0]);});
}
return;
}
if(kind==='tall'){
S.beam([0,0,0],[0.1*s,5.2*s,0],0.2*s,'#B8AC98');
cone(0.3*s,3.5*s,1.1*s,3.9*s,dark,0);cone(1.1*s,3.9*s,0.2*s,4.5*s,col,0.2*s);cone(0.5*s,4.7*s,0.9*s,5.1*s,dark,-0.2*s);cone(0.9*s,5.1*s,0,5.9*s,light,-0.1*s);return;
}
S.box(-0.22*s,0,-0.22*s,0.22*s,1.8*s,0.22*s,'#6A5238','bt');
if(kind==='thorn'){
S.beam([0,1.5*s,0],[1.3*s,3.4*s,0.3*s],0.26*s,'#5E4A34');S.beam([0,1.5*s,0],[-1.2*s,3.3*s,-0.4*s],0.24*s,'#5E4A34');
cone(0.6*s,2.9*s,3.2*s,3.9*s,dark,0);cone(3.2*s,3.9*s,1.5*s,4.7*s,col,0.2*s);cone(1.5*s,4.7*s,0,4.95*s,light,0.2*s);return;
}
if(kind==='rain'){S.beam([0,1.4*s,0],[1.6*s,3.2*s,0.4*s],0.3*s,'#5E4A34');S.beam([0,1.4*s,0],[-1.5*s,3.1*s,-0.5*s],0.28*s,'#5E4A34');cone(1.4*s,2.7*s,4.3*s,3.4*s,dark,0);cone(4.3*s,3.4*s,3.2*s,4.7*s,col,0);cone(3.2*s,4.7*s,0,5.5*s,light,0);return;}
if(kind==='round'){cone(0.7*s,1.3*s,1.9*s,2.4*s,dark,0);cone(1.9*s,2.4*s,1.6*s,3.9*s,col,0);cone(1.6*s,3.9*s,0,4.9*s,light,0);return;}
if(kind==='pine'){cone(0,0.9*s,1.5*s,1.5*s,dark,0);cone(1.5*s,1.5*s,0,9.2*s,col,0);return;}
cone(0.5*s,1.5*s,2.3*s,3.2*s,dark,0);cone(2.3*s,3.2*s,1.5*s,5.2*s,col,0.1*s);cone(1.5*s,5.2*s,0,6.1*s,light,0.2*s);
}
var AROUND={


water:function(ctx,o){
var S=ctx.S,c=(ctx.time==='night'?o.night||['#1A3048','#142840','#122440']:o.cols)||['#4F8296','#3B6C84','#32607A'],L=o.len||1400,wy=o.y||0.06,st=[0,12,60,220,(o.far||1500)-o.d],i;
if(o.shore)strip(S,o.a,o.d-(o.shoreW||20),o.d+2,-L,L,wy-0.04,o.shore);
for(i=0;i<4;i++)if(st[i]<st[4])strip(S,o.a,o.d+st[i],o.d+Math.min(st[4],st[i+1]),-L,L,wy,c[Math.min(i,c.length-1)]);
if(o.foam)strip(S,o.a,o.d-0.6,o.d+2.2,-L,L,wy+0.03,'#E8EEF0');
},

flats:function(ctx,o){
var rng=ctx.rng,w=o.w||24,g=o.gap||9,k,s;
for(k=0;k<(lean(ctx)?1:o.rows||1);k++)for(s=o.from;s<o.to;s+=w+g){
var p=along(o.a,o.d+k*34,s+w/2);
flatBlock(ctx,p,p.yaw+(rng()-0.5)*0.04,w,rr(rng,o.h[0],o.h[1]),o.cols[Math.floor(rng()*o.cols.length)],o);
}
},
road:function(ctx,o){
var w=o.w||14,L=o.len||900;
strip(ctx.S,o.a,o.d,o.d+w,-L,L,0.04,o.col||'#4A4C52');strip(ctx.S,o.a,o.d+w/2-0.2,o.d+w/2+0.2,-L,L,0.06,'#C9C6BC');
},


gasholder:function(ctx,o){
var S=ctx.S,E=ctx.E,p=K.polar(o.r,o.a*RAD),n=lean(ctx)?Math.round(o.n*0.6):o.n,c=o.col||'#7E9A8E',g=o.rings||4,i,k,F=o.flats;
function q(i,y){var t=K.TAU*i/n;return[p.x+Math.cos(t)*o.R,y,p.z+Math.sin(t)*o.R];}
for(i=0;i<n;i++){
S.beam(q(i,0),q(i,o.h+1.2),0.75,c);
for(k=1;k<=g;k++){
var y=o.h*k/g,z=o.h*(k-1)/g;
S.beam(q(i,y),q(i+1,y),k===g?0.95:0.6,c);
if(!lean(ctx)){S.beam(q(i,z),q(i+1,y),0.14,c);S.beam(q(i,y),q(i+1,z),0.14,c);}
}
}
if(F)for(i=0;i<F.h.length;i++){
var t=K.TAU*(i+0.3)/F.h.length,x=p.x+Math.cos(t)*(o.R-F.R)*0.62,w=p.z+Math.sin(t)*(o.R-F.R)*0.62,fl=Math.round(F.h[i]/3.4);
S.cyl(x,0,w,F.R,F.R,F.h[i],lean(ctx)?8:12,F.cols[i%F.cols.length],true,false);
for(k=0;k<fl;k++)(lit(ctx)&&k%3===1?E:S).cyl(x,k*3.4+1.2,w,F.R+0.12,F.R+0.12,1.4,lean(ctx)?8:12,lit(ctx)&&k%3===1?'#C99458':'#4A5660',false,false);
}
},


railway:function(ctx,o){
var S=ctx.S,n=o.tracks||4,L=o.len||420,w=n*4.6,i,s,p,q;
strip(S,o.a,o.d,o.d+w,-L,L,0.05,'#6E665E');
for(i=0;i<n*2;i++){s=o.d+Math.floor(i/2)*4.6+(i%2?3.1:1.5);strip(S,o.a,s,s+0.18,-L,L,0.12,'#A9A39A');}
for(s= -L+30;s<L;s+=lean(ctx)?110:56){
p=along(o.a,o.d-1,s);q=along(o.a,o.d+w+1,s);
S.beam([p.x,0,p.z],[p.x,8,p.z],0.4,'#8A9098');S.beam([q.x,0,q.z],[q.x,8,q.z],0.4,'#8A9098');S.beam([p.x,7.8,p.z],[q.x,7.8,q.z],0.5,'#8A9098');
}
if(o.train)train(ctx,o.a,o.d+2.3,o.train.s||0,0.9,o.train);
(o.platforms||[]).forEach(function(m){
var hl=Math.abs(m[1]-m[0])/2,x;
p=along(o.a,o.d+w+7,(m[0]+m[1])/2);S.frame(p.x,0,p.z,p.yaw);
S.box(-hl,5.2,-4,hl,5.6,4,'#C9CDD2','');
for(x= -hl+4;x<hl;x+=18)S.box(x-0.2,0,-0.2,x+0.2,5.2,0.2,'#7C838C','bt');
S.identity();
});
(o.bridges||[]).forEach(function(m){p=along(o.a,o.d-5,m);q=along(o.a,o.d+w+12,m);S.beam([p.x,9.6,p.z],[q.x,9.6,q.z],4.2,'#4C7FB8');});
},

viaduct:function(ctx,o){
var S=ctx.S,L=o.len||420,h=o.h||9,st=o.station,s,i,p;
function here(x){p=along(o.a,o.d+5,x);S.frame(p.x,0,p.z,p.yaw);}
for(s= -L;s<L;s+=60){here(s+30);S.box(-30,h-1.6,-5,30,h,5,'#BDB8AC','');S.box(-30,h,4.7,30,h+1.1,5,'#CFCABE','b');}
for(s= -L+12;s<L;s+=lean(ctx)?48:24){here(s);S.box(-1.1,0,-2,1.1,h-1.5,2,'#A9A498','bt');}
if(st){
var hl=(st[1]-st[0])/2;
here((st[0]+st[1])/2);
barrel(S,hl,9,h+3,6,'#D6D8D6','#C6C9C8');
S.box(-hl,0,-8,hl,h+3,8,'#B4AFA2','bt');
for(i=0;i<hl*2/8-1;i++)S.panel(-hl+4+i*8,h+0.6,8,5,2.6,0,'#4A5660',0.05);
}
S.identity();
if(o.train)train(ctx,o.a,o.d+5,o.train.s||0,h+0.4,o.train);
},

field:function(ctx,o){
var p=K.polar(o.r,o.a*RAD),S=ctx.S;
function rect(w,l,y,c){S.quadH([-w,y,-l],[w,y,-l],[w,y,l],[-w,y,l],c,[0,1,0]);}
S.frame(p.x,0,p.z,(o.turn||0)*RAD);
if(o.round){
for(var q=0;q<24;q++){
var t0=q/24*K.TAU,t1=(q+1)/24*K.TAU,x0=Math.sin(t0)*o.w/2,z0=Math.cos(t0)*o.l/2,x1=Math.sin(t1)*o.w/2,z1=Math.cos(t1)*o.l/2;
S.triH([0,0.07,0],[x0,0.07,z0],[x1,0.07,z1],o.col||'#3E7E46',[0,1,0]);
S.quadH([x0,0.07,z0],[x1,0.07,z1],[x1*1.07,0.03,z1*1.07],[x0*1.07,0.03,z0*1.07],o.edge||'#A8573C',[0,1,0]);
}
rect(1.6,11,0.12,'#CDB88C');S.identity();return;
}
rect(o.w/2+5,o.l/2+5,0.05,o.edge||'#A8573C');rect(o.w/2,o.l/2,0.09,o.col||'#3E7E46');
S.identity();
},

hills:function(ctx,o){
var c=ctx.time==='night'?['#141E30','#1B2740']:o.cols,h=o.h;
K.hillRing(ctx.S,o.r0,o.rPeak,o.r1,lean(ctx)?40:64,function(a){return h*(0.62+0.2*Math.sin(a*3+h)+0.13*Math.sin(a*7+1.4)+0.08*Math.sin(a*17+h));},c[0],c[1]);
},


ridge:function(ctx,o){
if(o.round){
var R=ctx.rng,N=Math.round((o.n||40)*(lean(ctx)?0.5:1)),M=lean(ctx)?3:5,dk=ctx.time==='night',grid=[],x,v,k;
for(x=0;x<=N;x++){
var u=x/N,top=0.42,row=[];
o.round.forEach(function(b){var t=(u-b[0])/b[1];top=Math.max(top,0.42+(b[2]-0.42)*Math.exp(-t*t));});
top*=Math.min(1,Math.pow(Math.sin(Math.PI*u),0.4)*1.1)*(0.97+0.06*R());
for(v=0;v<=M;v++){
var w=v/M,in_=v&&v<M,q=K.polar(o.r0+(o.rPeak-o.r0)*w+(in_?(R()-0.5)*22:0),(o.a[0]+(o.a[1]-o.a[0])*(u+(in_&&x&&x<N?(R()-0.5)*0.6/N:0)))*RAD);
row.push([q.x,v?o.h*top*Math.pow(w,0.8)*(in_?0.9+0.2*R():1): -0.5,q.z]);
}
row.top=top;grid.push(row);
}
for(x=0;x<N;x++)for(v=0;v<M;v++){
var g0=grid[x],g1=grid[x+1],bare=o.rock&&v>=M-3&&g0.top>0.78;
for(k=0;k<2;k++){
var tint=dk?K.shade(k?'#1B2740':'#172236',0.95+0.1*R()):K.shade(bare&&R()<0.42?o.rock:R()<0.5?o.cols[0]:o.cols[1],0.9+0.2*R());
if((x+v)%2)ctx.S.triH(k?g1[v]:g0[v],k?g1[v+1]:g1[v],g0[v+1],tint,[0,1,0]);
else ctx.S.triH(g0[v],k?g1[v+1]:g1[v],k?g0[v+1]:g1[v+1],tint,[0,1,0]);
}
}
return;
}
var S=ctx.S,rng=ctx.rng,n=Math.round((o.n||22)*(lean(ctx)?0.6:1)),P=[],i,c=ctx.time==='night'?['#141E30','#1B2740']:o.cols,rock=ctx.time==='night'?'#22304A':o.rock;
for(i=0;i<=n;i++){
var f=i/n,a=(o.a[0]+(o.a[1]-o.a[0])*f)*RAD,e=Math.sqrt(Math.sin(Math.PI*f)),h=o.h*e*(0.62+0.38*(rng()*(o.teeth||0.7)+(1-(o.teeth||0.7))*Math.abs(Math.sin(f*9+o.h)))),m=o.r0+(o.rPeak-o.r0)*(0.45+0.2*rng());
P.push([K.polar(o.r0,a),K.polar(m,a),h*(0.4+0.2*rng()),K.polar(o.rPeak,a),h,K.polar(o.r1,a)]);
}
for(i=0;i<n;i++){
var A=P[i],B=P[i+1],C=rock&&rng()<0.42?rock:null,white=o.snow&&(A[4]+B[4])/2>o.h*(o.snowAt||0.6)?(ctx.time==='night'?'#5A6880':o.snow):null;
if(white)C=white;
S.quadH([A[0].x,-0.5,A[0].z],[B[0].x,-0.5,B[0].z],[B[1].x,B[2],B[1].z],[A[1].x,A[2],A[1].z],K.shade(c[0],0.92+rng()*0.16),[0,1,0]);
var up=rng()<0.5,m0=[A[1].x,A[2],A[1].z],m1=[B[1].x,B[2],B[1].z],t1=[B[3].x,B[4],B[3].z],t0=[A[3].x,A[4],A[3].z],q0=K.shade(c[1],0.92+rng()*0.16),q1=C?K.shade(C,0.9+rng()*0.2):K.shade(c[1],0.88+rng()*0.2);
if(white&&rng()<0.45)q0=K.shade(white,0.9);
S.triH(m0,m1,up?t1:t0,up?q1:q0,[0,1,0]);S.triH(up?m0:m1,t1,t0,up?q0:q1,[0,1,0]);
S.quadH([A[3].x,A[4],A[3].z],[B[3].x,B[4],B[3].z],[B[5].x,0,B[5].z],[A[5].x,0,A[5].z],c[1],[0,1,0]);
}
},


househill:function(ctx,o){
var S=ctx.S,E=ctx.E,rng=ctx.rng,N=lean(ctx)?10:18,M=4,i,k,night=ctx.time==='night',c=night?'#1B2438':o.col||'#B59C76',hc=o.cols||['#D3C4A8','#E2D6BE','#C4B292','#DCCBAA'];
function y(u,v){return o.h*Math.pow(Math.sin(Math.PI*u),0.8)*(0.86+0.14*Math.sin(u*17+1))*Math.sin(Math.PI/2*v);}
function pt(u,v){var q=along(o.a,o.d+o.l*v,(u-0.5)*o.w);return[q.x,y(u,v),q.z];}
for(i=0;i<N;i++){
for(k=0;k<M;k++)S.quadH(pt(i/N,k/M),pt((i+1)/N,k/M),pt((i+1)/N,(k+1)/M),pt(i/N,(k+1)/M),K.shade(c,0.9+0.2*rng()),[0,1,0]);
}
for(k=0;k<(o.rows||5);k++)for(i=0;i<Math.round((o.n||14)*(lean(ctx)?0.55:1));i++){
var u=0.08+0.84*(i+0.2+rng()*0.6)/Math.round((o.n||14)*(lean(ctx)?0.55:1)),v=0.06+(o.upto||0.62)*(k+rng()*0.4)/(o.rows||5),q=along(o.a,o.d+o.l*v,(u-0.5)*o.w),b=y(u,v),w=3.4+rng()*3,h=3.4+rng()*3,t=hc[Math.floor(rng()*hc.length)];
if(b<1)continue;
S.frame(q.x,b-2.5,q.z,q.yaw);S.box(-w,0,-3,w,2.5+h,3,night?'#2A3348':t,'bn',night?'#222A3E':K.shade(t,1.1));
if(lit(ctx)&&rng()<0.7){E.frame(q.x,b-2.5,q.z,q.yaw);E.panel((rng()-0.5)*w,2.5+h*0.5,3,w*0.5,h*0.36,0,rng()<0.7?'#FFD590':'#F2E6C8',0.1);}
else if(!lean(ctx))S.panel(0,2.5+h*0.5,3,w*1.1,h*0.3,0,'#5A5248',0.06);
}
S.identity();E.identity();
},

watertower:function(ctx,o){
var S=ctx.S,p=K.polar(o.r,o.a*RAD),n=lean(ctx)?8:12,c=o.col||'#A79C8B',i,B=o.bands||[],t=o.th||8;
for(i=0;i<6;i++){var g=K.TAU*i/6;S.beam([p.x+Math.cos(g)*o.R*1.25,0,p.z+Math.sin(g)*o.R*1.25],[p.x+Math.cos(g)*o.R*0.66,o.h,p.z+Math.sin(g)*o.R*0.66],1.1,K.shade(c,0.9));}
S.cyl(p.x,0,p.z,1.7,1.7,o.h,6,K.shade(c,0.84),false,false);
S.cyl(p.x,o.h*0.5,p.z,o.R*0.98,o.R*0.98,0.7,n,K.shade(c,0.86),true,true);
S.cyl(p.x,o.h,p.z,o.R*0.6,o.R,2.6,n,c,false,true);
for(i=0;i<Math.max(1,B.length);i++)S.cyl(p.x,o.h+2.6+t*i/Math.max(1,B.length),p.z,o.R,o.R,t/Math.max(1,B.length),n,B[i]||c,i===B.length-1|| !B.length,false);
S.cyl(p.x,o.h+2.6+t,p.z,o.R*1.04,0.6,2.4,n,K.shade(c,1.08),true,false);
},

gem:function(ctx,o){
var S=ctx.S,E=lit(ctx)?ctx.E:S,p=K.polar(o.r,o.a*RAD),w=o.w/2,d=(o.d||14),h=o.h,n=o.n||7,i,cs=o.cols||['#3F6F62','#9CC3B4','#5C8F80'],f=o.floors||4;
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD);if(E!==S)E.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD);
S.box(-w,0,-d,w,h,0,o.col||'#F1F2EF','b');
for(i=0;i<f;i++){
var y=h*i/f;
E.quad([-w*0.94,y+0.7,0.06],[w*0.94,y+0.7,0.06],[w*0.94,y+h/f-0.5,0.06],[-w*0.94,y+h/f-0.5,0.06],lit(ctx)?(i%2?'#D9A866':'#B08A58'):'#2C3A3E');
S.box(-w*0.97,y-0.1,0,w*0.97,y+0.9,1.5,'#F4F5F2','bn');
}
for(i=0;i<n;i++){
var x0= -w-1+(2*w+2)*i/n,x1=x0+(2*w+2)/n,xm=(x0+x1)/2,top=h+0.3+(i*7%3)*0.7,z=2.6+(i*5%3)*0.5,up=i%2===0;
if(up){S.triH([x0,0.4,z-1.2],[x1,0.4,z],[xm,top,z-1.8],cs[0],[0,0,1]);S.triH([x1,0.4,z],[x1+(x1-x0)*0.35,top*0.86,z-1],[xm,top,z-1.8],cs[1],[0,0,1]);}
else if(i%4===1)S.triH([x0,top*0.92,z-1.4],[x0+(x1-x0)*0.5,h*0.3,z-0.4],[x1,top*0.8,z-1.2],cs[2],[0,0,1]);
}
for(i=0;i<2;i++){var e=i?1: -1;S.quadH([e*w,0,1.4],[e*w,0,-d],[e*(w+1.4),h+2,-d+2],[e*(w+1.4),h+2,0.2],cs[i],[e,0,0]);}
S.identity();if(E!==S)E.identity();
},

gables:function(ctx,o){
var S=ctx.S,E=lit(ctx)?ctx.E:S,p=K.polar(o.r,o.a*RAD),yaw=K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD,w=o.w/2,d=o.d||10,f=o.fh||4,h=f*o.floors,n=o.n,i,k,gw=o.w/n,c=o.col||'#F1ECE0',rc=o.roofCol;
S.frame(p.x,0,p.z,yaw);if(E!==S)E.frame(p.x,0,p.z,yaw);
S.box(-w,0,-d,w,h,0,c,'b');
for(k=0;k<o.floors;k++){
E.quad([-w+0.5,k*f+0.9,0.06],[w-0.5,k*f+0.9,0.06],[w-0.5,(k+1)*f-0.5,0.06],[-w+0.5,(k+1)*f-0.5,0.06],lit(ctx)?(k?'#E0B070':'#B88C58'):'#3C4A50');
S.box(-w-0.2,k*f-0.1,0,w+0.2,k*f+0.9,1.9,o.trim||'#FFFFFF','bn');
}
for(i=0;i<=n;i++)S.box(-w+gw*i-0.22,0,1.6,-w+gw*i+0.22,h,1.95,c,'bt');
for(i=0;i<n;i++){
var x0= -w+gw*i,x1=x0+gw,xm=(x0+x1)/2,r=gw*(o.steep||0.62);
S.quadH([x0-0.15,h,2.8],[xm,h+r,2.8],[xm,h+r,-d-0.6],[x0-0.15,h,-d-0.6],rc,[-0.6,1,0]);
S.triH([x0-0.1,h-0.1,2.82],[x1+0.1,h-0.1,2.82],[xm,h+r,2.82],K.shade(rc,1.08),[0,0,1]);S.triH([x0+gw*0.24,h-0.1,2.9],[x1-gw*0.24,h-0.1,2.9],[xm,h+r*0.56,2.9],c,[0,0,1]);
}
S.identity();if(E!==S)E.identity();
},

fortgate:function(ctx,o){
var S=ctx.S,p=K.polar(o.r,o.a*RAD),w=o.w/2,d=(o.d||8)/2,y=o.y||0,c=o.col||'#B5897A',i,k,n=lean(ctx)?8:12,R=o.R||3.4,t=y+o.h,x,rise;
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));
S.box(-w,y,-d,w,t,d,c,'b');
S.quad([-w*0.3,y+0.4,d+0.08],[w*0.3,y+0.4,d+0.08],[w*0.3,y+o.h*0.56,d+0.08],[-w*0.3,y+o.h*0.56,d+0.08],'#4A3A34');
S.triH([-w*0.3,y+o.h*0.56,d+0.08],[w*0.3,y+o.h*0.56,d+0.08],[0,y+o.h*0.8,d+0.08],'#4A3A34',[0,0,1]);
for(i=0;i<9;i++){x= -w+(i+0.5)*o.w/9;S.box(x-o.w*0.034,t,d-0.7,x+o.w*0.034,t+1.1,d,K.shade(c,1.06),'b');}
for(k=0;k<2;k++)for(i=0;i<2;i++){x=(k?1: -1)*w*0.66;S.panel(x,y+o.h*(0.34+i*0.34),d,w*0.2,o.h*0.16,0,'#4A3A34',0.08);}
[-1,1].forEach(function(e){
S.cyl(e*(w+R*0.5),y,d-1,R,R*0.92,o.h+1.6,n,K.shade(c,0.95),true,false);
S.cyl(e*(w+R*0.5),t+1.6,d-1,R*1.12,R*1.12,0.7,n,'#EFE9DF',true,true);
for(i=0;i<3;i++){rise=[0,0.62,0.92,1];S.cyl(e*(w+R*0.5),t+2.3+R*1.15*rise[i],d-1,R*[1,0.84,0.48][i],R*[0.84,0.48,0.06][i],R*1.15*(rise[i+1]-rise[i]),n,o.dome||'#EFE9DF',false,false);}
S.beam([e*(w+R*0.5),t+2.3+R*1.1,d-1],[e*(w+R*0.5),t+4.6+R*1.15,d-1],0.2,'#E8B83A');
});
S.identity();
},


clockboard:function(ctx,o){
var S=ctx.S,L=lit(ctx)?ctx.E:S,p=K.polar(o.r,o.a*RAD),yaw=K.yawToCenter(p.x,p.z),w=o.w/2,y=o.y||0,h=o.h,f=o.frame||'#C9405A',i,j,t=y+h,NX=lean(ctx)?10:14,NY=7;
S.frame(p.x,0,p.z,yaw);if(L!==S)L.frame(p.x,0,p.z,yaw);
[-0.8,-0.27,0.27,0.8].forEach(function(u){S.box(w*u-0.4,0,-1.2,w*u+0.4,y+0.4,-0.4,'#8E8A84','bt');});
S.box(-w,y,-1.6,w,t,0,f,'');S.box(-w+0.9,y+0.9,0,w-0.9,t-0.9,0.1,o.board||'#1E1F22','n');
for(j=0;j<NY;j++)for(i=0;i<NX;i++){
if(j!==NY-1&&(i===3||i===NX-4)||(i*5+j*3)%8===0)continue;
var x= -w+1.6+(o.w-3.2)*i/NX,q=y+1.6+(h-3.2)*j/NY;
L.quad([x,q,0.16],[x+(o.w-3.2)/NX*0.6,q,0.16],[x+(o.w-3.2)/NX*0.6,q+(h-3.2)/NY*0.56,0.16],[x,q+(h-3.2)/NY*0.56,0.16],(i+j)%5?'#F1EFE6':'#F2C42E');
}
if(o.clock===0){S.identity();if(L!==S)L.identity();return;}
S.box(-2.2,t,-1.8,2.2,t+3.8,0.2,'#F1EDE2','b');
for(i=0;i<10;i++){var a=K.TAU*i/10,b=K.TAU*(i+1)/10;S.triH([0,t+1.95,0.26],[Math.cos(a)*1.5,t+1.95+Math.sin(a)*1.5,0.26],[Math.cos(b)*1.5,t+1.95+Math.sin(b)*1.5,0.26],'#FFFFFF',[0,0,1]);}
S.beam([0,t+1.95,0.34],[0,t+3.1,0.34],0.16,'#1E1F22');S.beam([0,t+1.95,0.34],[0.8,t+1.6,0.34],0.16,'#1E1F22');
S.quadH([-2.9,t+3.6,0.9],[2.9,t+3.6,0.9],[2.4,t+5.4,-0.8],[-2.4,t+5.4,-0.8],f,[0,1,0.6]);S.quadH([-2.9,t+3.6,-2.5],[2.9,t+3.6,-2.5],[2.4,t+5.4,-0.8],[-2.4,t+5.4,-0.8],K.shade(f,0.8),[0,1,-0.6]);
S.identity();if(L!==S)L.identity();
},

cupolas:function(ctx,o){
var S=ctx.S,p=K.polar(o.r,o.a*RAD),w=o.w/2,n=lean(ctx)?6:8,c=o.dome||'#E9E6DC';
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));
o.x.forEach(function(x){
var t=o.y+o.h,v=[0,0.62,0.92,1],f=[1,0.84,0.48,0.06],i;
S.cyl(x,o.y,0,w,w,o.h,n,o.col,false,false);S.cyl(x,t,0,w*1.2,w*1.2,0.6,n,c,true,true);
for(i=0;i<4;i++)S.beam([x+Math.cos(i*Math.PI/2+0.8)*w*0.8,t+0.6,Math.sin(i*Math.PI/2+0.8)*w*0.8],[x+Math.cos(i*Math.PI/2+0.8)*w*0.8,t+2.8,Math.sin(i*Math.PI/2+0.8)*w*0.8],0.4,c);
S.cyl(x,t+0.6,0,w*0.5,w*0.5,2.2,n,'#4A5660',false,false);
for(i=0;i<3;i++)S.cyl(x,t+2.8+w*1.2*v[i],0,w*1.08*f[i],w*1.08*f[i+1],w*1.2*(v[i+1]-v[i]),n,c,false,false);
S.beam([x,t+2.8+w*1.1,0],[x,t+5+w*1.2,0],0.2,'#8E9296');
});
S.identity();
},

redbox:function(ctx,o){
var S=ctx.S,L=lit(ctx)?ctx.E:S,p=K.polar(o.r,o.a*RAD),yaw=K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD,w=o.w/2,d=o.d||13,y=o.y,t=y+o.h,c=o.col,n=Math.max(4,Math.round(o.w/(lean(ctx)?7:4.5))),i,j,F=o.rows||2;
S.frame(p.x,0,p.z,yaw);if(L!==S)L.frame(p.x,0,p.z,yaw);
S.box(-w,y,-d,w,t,0,c,'');
S.quad([-w+1.3,y+1.3,0.06],[w-1.3,y+1.3,0.06],[w-1.3,t-1.3,0.06],[-w+1.3,t-1.3,0.06],o.glass||'#1E2226');
for(j=0;j<F;j++)for(i=0;i<n;i++){
var x0= -w+1.6+(o.w-3.2)*i/n,x1=x0+(o.w-3.2)/n-0.3,q=y+1.6+(o.h-3.2)*j/F,g=q+(o.h-3.2)/F-0.4;
(lit(ctx)&&(i*3+j)%4?L:S).quad([x0,q,0.12],[x1,q,0.12],[x1,g,0.12],[x0,g,0.12],lit(ctx)&&(i*3+j)%4?'#E0B070':i%2?'#2C343A':'#262C32');
}
for(i=0;i<=4;i++){S.box(-w*0.94+w*0.47*i-0.5,0,-2.2,-w*0.94+w*0.47*i+0.5,y,-1.2,'#3A3E42','bt');S.beam([-w*0.94+w*0.47*i,0,-d+1],[-w*0.94+w*0.47*i,y,-d*0.5],0.6,'#3A3E42');}
S.identity();if(L!==S)L.identity();
},

paint:function(ctx,o){
var S=ctx.S,dr=o.r1-o.r0,dy=o.y1-o.y0,l=Math.sqrt(dr*dr+dy*dy),rm=(o.r0+o.r1)/2,ym=(o.y0+o.y1)/2+0.5,R=o.size/2;
o.a.forEach(function(a,i){
var c=o.cols[i%o.cols.length],h=inward(a),j;
function p(x,v){return at(rm+dr/l*v,a+x/rm/RAD,ym+dy/l*v);}
if(o.shape==='square'){S.quadH(p(-R,-R),p(R,-R),p(R,R),p(-R,R),c,[h[0],1,h[2]]);return;}
for(j=0;j<5;j++){
var t=K.TAU*j/5,u=K.TAU/10,A=p(Math.sin(t)*R,Math.cos(t)*R),B=p(Math.sin(t+u)*R*0.42,Math.cos(t+u)*R*0.42),D=p(Math.sin(t-u)*R*0.42,Math.cos(t-u)*R*0.42);
S.triH(A,B,p(0,0),c,[h[0],1,h[2]]);S.triH(A,D,p(0,0),c,[h[0],1,h[2]]);
}
});
},


finwall:function(ctx,o){
var S=ctx.S,L=lit(ctx)?ctx.E:S,p=K.polar(o.r,o.a*RAD),yaw=K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD,w=o.w/2,n=o.n||14,c=o.col||'#C9CFC8',i,y=o.y,g=o.w/n;
S.frame(p.x,0,p.z,yaw);if(L!==S)L.frame(p.x,0,p.z,yaw);
for(i=0;i<n;i++){
var x= -w+g*i,h=o.h[0]+(o.h[1]-o.h[0])*i/(n-1),a=[x,y,0],b=[x+g,y,0],t=[x+g*1.25,y+h,-2.4],q=[x+g*0.3,y+h*0.82,-3.4];
S.triH(a,b,t,K.shade(c,1.04),[0,0.3,1]);S.triH(a,t,q,K.shade(c,0.84),[-0.4,0.3,1]);
S.triH(a,b,t,K.shade(c,0.7),[0,-0.2,-1]);S.triH(a,t,q,K.shade(c,0.64),[0.3,-0.2,-1]);
}
S.box(-w,0,-3.6,w,y,-0.6,K.shade(c,0.8),'b');
if(o.tower){
S.box(-w-9,0,-6,-w-0.6,y+o.h[0]+5,0.4,o.tower,'b');
for(i=0;i<5;i++)L.quad([-w-8.2,y+1.6+i*1.7,0.5],[-w-1.4-(i*5%4),y+1.6+i*1.7,0.5],[-w-1.4-(i*5%4),y+2.5+i*1.7,0.5],[-w-8.2,y+2.5+i*1.7,0.5],i%2?'#F2C42E':'#F1EFE6');
}
S.identity();if(L!==S)L.identity();
},

clocktower:function(ctx,o){
var S=ctx.S,p=K.polar(o.r,o.a*RAD),yaw=K.yawToCenter(p.x,p.z),w=o.w/2,h=o.h,c=o.col||'#F3F3EF',k,i,y=h*0.8;
for(k=0;k<4;k++){
S.frame(p.x,0,p.z,yaw+k*Math.PI/2);
if(!k){S.box(-w*1.25,0,-w*1.25,w*1.25,h*0.16,w*1.25,K.shade(c,0.94),'b');S.box(-w,h*0.16,-w,w,h*0.94,w,c,'b');S.box(-w*1.2,h*0.66,-w*1.2,w*1.2,h*0.69,w*1.2,K.shade(c,0.96),'');S.box(-w*1.2,h*0.92,-w*1.2,w*1.2,h*0.95,w*1.2,K.shade(c,0.96),'');}
S.panel(0,h*0.4,w,w*0.6,h*0.26,0,'#5A6468',0.06);
for(i=0;i<12;i++){var a=K.TAU*i/12,b=K.TAU*(i+1)/12;S.triH([0,y,w+0.12],[Math.cos(a)*w*0.74,y+Math.sin(a)*w*0.74,w+0.12],[Math.cos(b)*w*0.74,y+Math.sin(b)*w*0.74,w+0.12],lit(ctx)?'#FFE9B8':'#FFFFFF',[0,0,1]);}
S.beam([0,y,w+0.2],[0,y+w*0.6,w+0.2],0.2,'#22262A');S.beam([0,y,w+0.2],[w*0.42,y-w*0.16,w+0.2],0.2,'#22262A');
}
S.frame(p.x,0,p.z,yaw);
for(i=0;i<3;i++){var q=[0,0.62,0.92,1];S.cyl(0,h*0.95+w*1.3*q[i],0,w*[1,0.84,0.48][i],w*[0.84,0.48,0.06][i],w*1.3*(q[i+1]-q[i]),10,o.dome||'#E4E6E4',false,false);}
S.beam([0,h*0.95+w*1.2,0],[0,h*0.95+w*2.3,0],0.24,'#8E9296');S.identity();
},

domehall:function(ctx,o){
var S=ctx.S,p=K.polar(o.r,o.a*RAD),w=o.w/2,d=o.d/2,c=o.col||'#F5F6F8',n=Math.round(o.w/5);
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD);
S.box(-w,0,-d,w,o.h,d,c,'b');S.box(-w*0.24,o.h,-d*0.6,w*0.24,o.h*1.24,d*0.6,c,'b');
for(var i=0;i<n;i++)for(var j=0;j<2;j++)S.panel(-w+(i+0.5)*o.w/n,o.h*(0.28+0.44*j),d,2.2,o.h*0.26,0,'#6A7680',0.06);
[[0,o.R||6,o.h*1.24],[-w*0.74,(o.R||6)*0.62,o.h],[w*0.74,(o.R||6)*0.62,o.h]].forEach(function(m){var q=[0,0.5,0.87,1],f=[1,0.87,0.5,0.04];for(var k=0;k<3;k++)S.cyl(m[0],m[2]+m[1]*q[k],0,m[1]*f[k],m[1]*f[k+1],m[1]*(q[k+1]-q[k]),lean(ctx)?8:12,K.shade(c,0.97-k*0.02),false,false);S.beam([m[0],m[2]+m[1],0],[m[0],m[2]+m[1]*1.35,0],0.2,'#C9A24A');});
S.identity();
},

tanks:function(ctx,o){
var S=ctx.S,i,p;
for(i=0;i<o.n;i++){p=along(o.a,o.d+(i%2)*o.R,o.from+i*o.gap);S.cyl(p.x,0,p.z,o.R,o.R,o.h,lean(ctx)?8:14,o.col||'#E4E2DA',true,false);}
},

frame:function(ctx,o){
var S=ctx.S,p=K.polar(o.r,o.a*RAD),w=o.w/2,d=(o.d||14)/2,f=o.fh||3.6,c=o.col||'#A9A296',k,i,n=Math.max(2,Math.round(o.w/7));
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));
for(k=1;k<=o.floors;k++)S.box(-w,k*f-0.4,-d,w,k*f,d,K.shade(c,k%2?1:0.94),'');
for(i=0;i<=n;i++){var x= -w+o.w*i/n;S.box(x-0.3,0,d-0.6,x+0.3,o.floors*f+1.4,d,K.shade(c,0.9),'b');S.box(x-0.3,0,-d,x+0.3,o.floors*f+1.4,0.6-d,K.shade(c,0.75),'b');}
S.quad([-w,0,-d+0.7],[w,0,-d+0.7],[w,o.floors*f,-d+0.7],[-w,o.floors*f,-d+0.7],'#5E5A54');
if(o.net)S.quad([-w,0.4,d+0.1],[w*0.8,0.4,d+0.1],[w*0.8,o.floors*f,d+0.1],[-w,o.floors*f-0.6,d+0.1],o.net);
S.identity();
},


bronzewall:function(ctx,o){
var S=ctx.S,rng=ctx.rng,n=Math.round((o.n||120)*(lean(ctx)?0.5:1)),i,d=360/n,m,c,last= -1,gy=o.glassY||o.y1+4;
for(i=0;i<n;i++){
do c=Math.floor(rng()*o.cols.length);while(c===last);last=c;m=o.y0+(o.y1-o.y0)*rr(rng,0.35,0.7);
ringAll(ctx,S,o.r,o.y0,o.r+0.6,m,d*i,d*(i+1),o.cols[c],'out');ringAll(ctx,S,o.r+0.6,m,o.r+1.2,o.y1,d*i,d*(i+1),K.shade(o.cols[(c+1)%o.cols.length],1.1),'out');
}
ringAll(ctx,lit(ctx)?ctx.E:S,o.r+1,o.y1,o.r+1,gy,-180,180,lit(ctx)?'#D9A866':o.glass||'#7FA3AD','out');
},


wishbone:function(ctx,o){
var S=ctx.S,n=lean(ctx)?10:18,L=o.to-o.from,c=o.col||'#F1F3F3',i,k;
function q(g,f){var p=along(o.a,o.from+L*(g?0.06+0.94*f:0.94*f),o.s+(g?1: -1)*11*(1-2*f));return[p.x,1+o.h*Math.sin(Math.PI*f),p.z];}
function dk(f){var p=along(o.a,o.from-L*0.12+L*1.24*f,o.s+7*Math.sin(Math.PI*2*f));return[p.x,5+3*Math.sin(Math.PI*f),p.z];}
for(i=0;i<n;i++){
for(k=0;k<2;k++)S.beam(q(k,i/n),q(k,(i+1)/n),2.2,c);
S.beam(dk(i/n),dk((i+1)/n),3.4,'#C9CED0');
if(i>1&&i<n-1)for(k=0;k<2;k++)S.beam(q(k,i/n),dk(0.1+0.8*i/n),0.35,'#D9DEE0');
}
},

modelplane:function(ctx,o){
var S=ctx.S,p=K.polar(o.r,o.a*RAD),y=(o.y||0)+o.h,c=o.col||'#F2F2EE',t=o.tail||'#E8563A';
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD);S.beam([0,o.y||0,0],[0,y,0],0.3,'#8E9498');
S.box(-3.4,y,-0.45,2.6,y+0.95,0.45,c,'');S.box(2.6,y+0.15,-0.3,3.3,y+0.8,0.3,'#2A2E34','');
S.box(-0.4,y+0.55,-3.9,0.9,y+0.72,3.9,c,'');S.box(-3.5,y+0.6,-1.3,-2.7,y+0.74,1.3,t,'');S.box(-3.6,y+0.9,-0.1,-2.7,y+2.2,0.1,t,'');
S.identity();
},

flags:function(ctx,o){
var S=ctx.S;
o.a.forEach(function(b,i){
var p=K.polar(o.r,b*RAD),y=(o.y||0)+o.h;
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));S.beam([0,o.y||0,0],[0,y,0],0.14,'#E4E6E8');
S.quad([0.1,y-1.5,0],[2.4,y-1.7,0],[2.4,y-0.2,0],[0.1,y,0],o.cols[i%o.cols.length]);
});
S.identity();
},

cars:function(ctx,o){
var S=ctx.S,rng=ctx.rng,C=['#E8EAEC','#F4F4F2','#C8CCD0','#2A2E34','#9AA0A6','#B03A30','#2E4E86','#F4F4F2'],k,s;
for(k=0;k<(lean(ctx)?1:o.rows||1);k++)for(s=o.from;s<o.to;s+=o.gap||3.2){
if(rng()<0.22)continue;
var p=along(o.a,o.d+k*9,s),c=C[Math.floor(rng()*C.length)];
S.frame(p.x,0,p.z,p.yaw);S.box(-0.95,0.3,-2.2,0.95,1.0,2.2,c,'b');S.box(-0.82,1.0,-1.3,0.82,1.55,1.0,'#2C343C','b',c);
}
S.identity();
},

steps:function(ctx,o,seats){
for(var i=0,u=o.run||0.8,h=o.rise||0.42,c=o.col||'#8C4A38';i<o.n;i++){
ringAll(ctx,ctx.S,o.r+i*u,i*h,o.r+i*u,(i+1)*h,o.a[0],o.a[1],K.shade(c,0.86),'in');
ringAll(ctx,ctx.S,o.r+i*u,(i+1)*h,o.r+(i+1)*u,(i+1)*h,o.a[0],o.a[1],i%2?c:K.shade(c,1.1),'up');
}
ringAll(ctx,ctx.S,o.r+o.n*u,0,o.r+o.n*u,o.n*h,o.a[0],o.a[1],K.shade(c,0.8),'out');
for(i=0;o.fill&&i<o.n;i++)K.addSeatRow(seats[0],o.r+(i+0.45)*u,(i+1)*h-0.3,(o.a[0]+0.6)*RAD,(o.a[1]-0.6)*RAD,0.85,function(a){return inSight(a/RAD)||ctx.rng()>o.fill*(0.6+0.5*Math.sin(a*9+i));});
},

sheets:function(ctx,o){
var S=ctx.S,w=(o.w||13)/2,d=(o.d||8)/2,h=o.h||4.8,c=o.col||'#D9C49C';
o.a.forEach(function(b){
var p=K.polar(o.r,b*RAD),A=[-w,2.3,d],B=[w,2.1,d],C=[w,2.3,-d],D=[-w,2.1,-d],P=[-w*0.42,h,0],Q=[w*0.42,h*0.94,0];
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));
S.quadH(A,B,Q,P,c,[0,1,1]);S.quadH(C,D,P,Q,K.shade(c,0.84),[0,1,-1]);S.triH(D,A,P,K.shade(c,0.92),[-1,1,0]);S.triH(B,C,Q,K.shade(c,0.9),[1,1,0]);
[A,B,C,D,P,Q].forEach(function(q){S.beam([q[0],0,q[2]],q,0.12,'#6E5A40');});
});
S.identity();
},

posts:function(ctx,o){
var S=ctx.S,p=K.polar(o.r,o.a*RAD);
S.frame(p.x,0,p.z,(o.turn||0)*RAD);
[-o.l/2,o.l/2].forEach(function(z){S.beam([-2.8,0,z],[-2.8,13,z],0.28,'#F4F4F0');S.beam([2.8,0,z],[2.8,13,z],0.28,'#F4F4F0');S.beam([-2.8,3,z],[2.8,3,z],0.22,'#F4F4F0');});
S.identity();
},


mesa:function(ctx,o){
var S=ctx.S,rng=ctx.rng,n=lean(ctx)?16:30,i,P=[],nt=ctx.time==='night',rock=nt?'#222C40':o.rock||'#6F7680',green=nt?'#141E2C':o.green||'#3F5A3C',D=o.drop||[0.2,0.2];
for(i=0;i<=n;i++){
var f=i/n,a=(o.a[0]+(o.a[1]-o.a[0])*f)*RAD,e=1-D[0]*Math.pow(1-Math.min(1,f/0.16),2)-D[1]*Math.pow(1-Math.min(1,(1-f)/0.16),2),h=o.h*e*(0.975+rng()*0.03),z=i%2?16: -10;
P.push([K.polar(o.r0,a),K.polar(o.r+z,a),h*(o.skirt||0.46)*(0.9+rng()*0.2),K.polar(o.r+34+z*0.7,a),h,K.polar(o.r+260,a)]);
}
for(i=0;i<n;i++){
var A=P[i],B=P[i+1],c=K.shade(rock,(i%2?0.82:1.12)*(0.95+rng()*0.1));
S.quadH([A[0].x,-0.5,A[0].z],[B[0].x,-0.5,B[0].z],[B[1].x,B[2],B[1].z],[A[1].x,A[2],A[1].z],K.shade(green,0.9+rng()*0.22),[0,1,0]);
S.quadH([A[1].x,A[2],A[1].z],[B[1].x,B[2],B[1].z],[B[3].x,B[4],B[3].z],[A[3].x,A[4],A[3].z],c,[0,1,0]);
S.quadH([A[3].x,A[4],A[3].z],[B[3].x,B[4],B[3].z],[B[5].x,B[4]*0.9,B[5].z],[A[5].x,A[4]*0.9,A[5].z],K.shade(rock,0.9),[0,1,0]);
}
[0,n].forEach(function(j){var E=P[j],w=[Math.cos(o.a[j?1:0]*RAD)*(j?1: -1),0.3,0];S.quadH([E[1].x,E[2],E[1].z],[E[3].x,E[4],E[3].z],[E[5].x,E[4]*0.9,E[5].z],[E[5].x,-0.5,E[5].z],K.shade(rock,0.86),w);S.triH([E[0].x,-0.5,E[0].z],[E[1].x,E[2],E[1].z],[E[5].x,-0.5,E[5].z],green,w);});
},

works:function(ctx,o){
var S=ctx.S,p=K.polar(o.r,o.a*RAD),n=o.tanks||6,i,h=o.h||12,c=o.col||'#E6E5DF';
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD);
S.box(-46,0,-18,-14,h,6,c,'b');S.box(-38,h,-14,-20,h+5,2,K.shade(c,0.94),'b');S.box(-14,0,-20,30,h*0.66,-4,K.shade(c,0.9),'b');S.box(30,0,-18,48,h*1.25,4,c,'b');
for(i=0;i<n;i++){S.cyl(-9+i*6.4,0,2,2.6,2.6,h*1.1,lean(ctx)?6:9,i%2?'#C9CDD0':'#B9BEC2',true,false);}
S.cyl(24,0,-10,1.5,1.0,h*3,8,'#C4A08A',true,false);
for(i=0;i<4;i++)S.panel(-42+i*7.4,h*0.6,6,5,2,0,'#5A6670',0.06);
S.identity();
},


oldboard:function(ctx,o){
var S=ctx.S,E=lit(ctx)?ctx.E:S,rng=ctx.rng,p=K.polar(o.r,o.a*RAD),yaw=K.yawToCenter(p.x,p.z),w=(o.w||25)/2,y=(o.y||3)+2.6,h=o.h||10,c=o.trim||'#DCDDC0',g='#8FA890',i,j,k,n=lean(ctx)?8:12;
S.frame(p.x,0,p.z,yaw);if(E!==S)E.frame(p.x,0,p.z,yaw);
S.box(-w,o.y||3,-3,w,y,0.1,g,'b');for(i=0;i<12;i++)S.panel(-w+(i+0.5)*w/6,y-1.5,0.1,w/8,1.5,0,'#33403A',0.05);
S.box(-w,y,-3,w,y+h,0,'#15181A','b');
S.box(-w-0.5,y,-3.2,-w,y+h+1.2,0.35,g,'');S.box(w,y,-3.2,w+0.5,y+h+1.2,0.35,g,'');
S.box(-w-0.9,y+h,-3.4,w+0.9,y+h+0.5,0.7,g,'');S.box(-w-0.4,y+h+0.5,-3.2,w+0.4,y+h+1.7,0.3,c,'');
for(i=0;i<n;i++){
var f0=i/n,f1=(i+1)/n,X0= -5.4+10.8*f0,X1= -5.4+10.8*f1,Y0=y+h+1.7+2.7*Math.pow(Math.sin(Math.PI*f0),1.5),Y1=y+h+1.7+2.7*Math.pow(Math.sin(Math.PI*f1),1.5);
S.quadH([X0,y+h+1.6,0.3],[X1,y+h+1.6,0.3],[X1,Y1,0.3],[X0,Y0,0.3],c,[0,0,1]);S.quadH([X0,Y0,0.4],[X1,Y1,0.4],[X1,Y1,-2],[X0,Y0,-2],g,[0,1,0]);
var t0=K.TAU*f0,t1=K.TAU*f1,cy=y+h+2.7;E.tri([0,cy,0.42],[Math.cos(t0)*1.15,cy+Math.sin(t0)*1.15,0.42],[Math.cos(t1)*1.15,cy+Math.sin(t1)*1.15,0.42],'#F4F6F6');
}
S.quad([-0.07,y+h+2.7,0.46],[0.07,y+h+2.7,0.46],[0.07,y+h+3.6,0.46],[-0.07,y+h+3.6,0.46],'#1A1C1E');S.quad([0,y+h+2.63,0.46],[0.62,y+h+2.63,0.46],[0.62,y+h+2.77,0.46],[0,y+h+2.77,0.46],'#1A1C1E');
S.beam([0,y+h+4.3,-0.6],[0,y+h+6.4,-0.6],0.14,'#C8A23A');S.beam([-0.7,y+h+6,-0.6],[0.8,y+h+6,-0.6],0.2,'#C8A23A');
[-1,1].forEach(function(q){S.beam([q*(w+0.2),y+h+1.2,-1],[q*(w+0.2),y+h+5.4,-1],0.12,'#E4E6E8');S.quadH([q*(w+0.2),y+h+4,-1],[q*(w+0.2)-1.9,y+h+4.1,-1],[q*(w+0.2)-1.9,y+h+5.3,-1],[q*(w+0.2),y+h+5.3,-1],q<0?'#2C5AA8':'#C8342A',[0,0,1]);});
var rows=lean(ctx)?6:10,cols=[[-0.96,0.2],[-0.7,0.1],[-0.5,0.28],[-0.16,0.06],[-0.04,0.06],[0.08,0.3],[0.44,0.08],[0.58,0.06],[0.7,0.06],[0.84,0.1]];
for(i=0;i<rows;i++)for(j=0;j<cols.length;j++){
if(i&&rng()<0.12)continue;
var bx=cols[j][0]*w,bw=cols[j][1]*w*(cols[j][1]>0.15?0.6+0.4*rng():1),by=y+h-(i+0.95)*h/(rows+0.4),bh=h/(rows+0.4)*0.5;
E.quad([bx,by,0.05],[bx+bw,by,0.05],[bx+bw,by+bh,0.05],[bx,by+bh,0.05],i===0||j===0||j>5?'#F2C230':'#E8E6DC');
}
S.identity();if(E!==S)E.identity();
},

church:function(ctx,o){
var S=ctx.S,p=K.polar(o.r,o.a*RAD),c=ctx.time==='night'?'#4A4038':o.col||'#A88E6E',h=o.h||40,n=o.towers||2,i,k;
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD);
function spire(x,w,y0,y1,col){var q=[[-w,w],[w,w],[w,-w],[-w,-w]],k;for(k=0;k<4;k++){var A=q[k],B=q[(k+1)%4];S.triH([x+A[0],y0,A[1]],[x+B[0],y0,B[1]],[x,y1,0],k%2?K.shade(col,0.84):col,[(A[0]+B[0])/2,0.4,(A[1]+B[1])/2]);}}
for(i=0;i<n;i++){
var x=n>1? -5+10*i:0,w=h*0.075;
S.box(x-w,0,-w,x+w,h*0.56,w,c,'b');spire(x,w*0.86,h*0.56,h,K.shade(c,0.9));
for(k=0;k<4;k++){var cx=x+(k%2?1: -1)*w*0.9,cz=(k<2?1: -1)*w*0.9;S.beam([cx,h*0.54,cz],[cx,h*0.68,cz],w*0.3,K.shade(c,1.06));}
for(k=0;k<2;k++)S.panel(x,h*(0.26+k*0.18),w,w*0.7,h*0.1,0,'#3E362C',0.06);
}
if(n>1)S.box(-5,0,-26,5,h*0.34,-2,K.shade(c,0.94),'b');
S.identity();
},


tentclub:function(ctx,o){
var S=ctx.S,E=lit(ctx)?ctx.E:S,i,j,k,n=o.n||5,w=(o.a[1]-o.a[0])/n,N=lean(ctx)?8:12,V=lean(ctx)?3:5,r=o.r,c=o.col||'#F7F7F4',top=o.h||12.4,ev=6.6,st=o.seat||'#4A5258',sg=3;
for(k=0;k<6;k++)ringAll(ctx,S,r+k*0.9,0.9+k*0.45,r+(k+1)*0.9,0.9+k*0.45,o.a[0],o.a[1],k%2?st:K.shade(st,1.2),'up');
for(k=0;k<6;k++)ringAll(ctx,S,r+k*0.9,k?0.45+k*0.45:0,r+k*0.9,0.9+k*0.45,o.a[0],o.a[1],k?K.shade(st,0.75):'#E9E9E4','in');
ringAll(ctx,E,r+9,3.2,r+9,ev,o.a[0],o.a[1],lit(ctx)?'#D8B070':'#39454C','in');ringAll(ctx,S,r+5.4,3.15,r+9,3.15,o.a[0],o.a[1],'#B9BDB8','up');
ringAll(ctx,S,r+14,0,r+14,ev,o.a[0],o.a[1],'#ECECE6','out');
for(i=0;i<=n*2;i++){var b=o.a[0]+w*i/2;S.beam(at(r+5.4,b,3),at(r+5.4,b,ev),0.16,'#E9E9E4');if(i<n*2)S.beam(at(r+5.4,b,4.1),at(r+5.4,b+w/2,4.1),0.08,'#E9E9E4');}
for(i=0;i<n;i++){
var p=K.polar(r+8,(o.a[0]+w*(i+0.5))*RAD),hw=(r+8)*w*RAD/2*1.02,hd=7.6;
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));
var P=function(u,v){
var t=K.TAU*u,x=Math.sin(t),z=Math.cos(t),m=Math.max(Math.abs(x),Math.abs(z)),f=Math.pow(1-v,1.9),sq=1/m+(1-1/m)*v,dip=0.5*Math.sin(Math.PI*Math.min(1,Math.abs(Math.abs(Math.sin(2*t))-1)))*(1-v);
return[x*sq*hw*f,ev+(top-ev)*Math.pow(v,1.25)*(0.4+0.6*v)+dip,z*sq*hd*f];
};
for(j=0;j<N;j++)for(k=0;k<V;k++)S.quadH(P((j+0.5)/N,k/V),P((j+1.5)/N,k/V),P((j+1.5)/N,(k+1)/V),P((j+0.5)/N,(k+1)/V),K.shade(c,j%2?1:0.94),[0,1,0]);
for(j=0;j<N;j++){var A=P((j+0.5)/N,0),B=P((j+1.5)/N,0);sheer(S,function(){S.quadH([A[0],A[1]-0.12,A[2]],[B[0],B[1]-0.12,B[2]],[B[0]*0.3,ev+0.9,B[2]*0.3],[A[0]*0.3,ev+0.9,A[2]*0.3],'#DEDFDA',[0,-1,0]);});}
S.beam([0,top-0.3,0],[0,top+1.9,0],0.18,'#D9DCDC');
}
S.identity();ctx.S.identity();
},


towerclub:function(ctx,o){
var S=ctx.S,E=lit(ctx)?ctx.E:S,p=K.polar(o.r,o.a*RAD),w=(o.w||22)/2,d=(o.d||13)/2,f=o.frame||'#1F4FA3',c=o.wall||'#E9E6DA',t=o.tile||'#9A5138',g='#7A7C7C',yaw=K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD,i,rng=ctx.rng,n=lean(ctx)?5:8;
S.frame(p.x,0,p.z,yaw);if(E!==S)E.frame(p.x,0,p.z,yaw);
S.box(-w,0,-d,w,7,d,c,'b');
for(i=0;i<5;i++){S.box(-w,0,d+5-i,-1.6,0.6+i*0.55,d+6-i,i%2?g:K.shade(g,1.15),'b');S.box(1.6,0,d+5-i,w,0.6+i*0.55,d+6-i,i%2?g:K.shade(g,1.15),'b');}
S.quadH([-1.6,0,d+6],[1.6,0,d+6],[1.6,3,d],[-1.6,3,d],'#8E7B66',[0,1,1]);
S.box(-w-0.2,0,d,-w,3.6,d+6,c,'b');S.box(w,0,d,w+0.2,3.6,d+6,c,'b');
for(i=0;i<n;i++){var x= -w+(i+0.5)*2*w/n;E.quad([x-w/n*0.74,3.5,d+0.06],[x+w/n*0.74,3.5,d+0.06],[x+w/n*0.74,6.2,d+0.06],[x-w/n*0.74,6.2,d+0.06],lit(ctx)?'#E8C078':'#46525C');}
for(i=0;i<=n;i++){var q= -w+i*2*w/n;S.box(q-0.16,3,d,q+0.16,6.8,d+0.3,f,'b');S.box(q-0.12,3,d+1.3,q+0.12,6.4,d+1.54,f,'b');}
S.box(-w,4.1,d+1.3,w,4.3,d+1.5,f,'');S.box(-w-0.3,6.3,d-0.1,w+0.3,6.7,d+0.2,f,'');
for(i=0;i<4;i++)[-1,1].forEach(function(e){S.box(e*w-0.1,0.4+i*2,-d,e*w+0.1,0.65+i*2,d,f,'');});
for(i=0;i<5;i++)[-1,1].forEach(function(e){S.box(e*w-0.12,0,-d+i*d/2-0.12,e*w+0.12,7,-d+i*d/2+0.12,f,'b');});
S.quadH([-w-0.9,6.3,d+2],[w+0.9,6.3,d+2],[w+0.3,8,d-1.2],[-w-0.3,8,d-1.2],t,[0,1,1]);
for(i=0;i<6;i++){
var z1=d-1.2-i*1.15,y=8.1+i*0.55;S.box(-w+0.4,7,z1-1.15,w-0.4,y,z1,i%2?g:K.shade(g,1.18),'b');
for(var k=0;k<(lean(ctx)?6:14);k++)if(rng()<0.7){var hx= -w+1.4+rng()*(2*w-2.8),hc=['#1F4FA3','#F4F4F0','#C8342A','#2E3A4A','#E8C23A','#6FA8DC'][Math.floor(rng()*6)];if(Math.abs(hx)>1&&(i<3||Math.abs(hx)>3.4))S.box(hx-0.28,y,z1-0.9,hx+0.28,y+0.85,z1-0.4,hc,'b');}
}
S.triH([-3.4,6.5,d+2.1],[3.4,6.5,d+2.1],[0,9.8,d+2.1],f,[0,0,1]);S.triH([-2.2,6.9,d+2.16],[2.2,6.9,d+2.16],[0,9.1,d+2.16],c,[0,0,1]);
[-1,1].forEach(function(e){S.quadH([e*3.8,6.4,d+2.3],[0,10.2,d+2.3],[0,10.2,d-2],[e*3.8,8.2,d-2],t,[e,1,0]);});
var tz= -d+3,tw=2.9;S.box(-tw,7,tz-tw,tw,13.4,tz+tw,f,'b');
for(i=0;i<3;i++){S.panel(-1.8+i*1.8,12.1,tz+tw,1.2,1.7,0,'#DCE4EA',0.05);}
[[-1,1],[1,1],[1,-1],[-1,-1]].forEach(function(a,i,L){var b=L[(i+1)%4],e=tw+0.6;S.triH([a[0]*e,13.2,tz+a[1]*e],[b[0]*e,13.2,tz+b[1]*e],[0,19.4,tz],i%2?K.shade(t,0.86):t,[(a[0]+b[0])/2,0.6,(a[1]+b[1])/2]);});
S.beam([0,19.2,tz],[0,22,tz],0.16,'#2E3A4A');[-1,1].forEach(function(e){S.box(e*4-0.7,7,tz-0.7,e*4+0.7,15.2,tz+0.7,'#A4523C','b');S.box(e*4-0.9,15.2,tz-0.9,e*4+0.9,15.6,tz+0.9,'#D9C9A8','');});
S.identity();if(E!==S)E.identity();
},

tenement:function(ctx,o){
var S=ctx.S,p=K.polar(o.r,o.a*RAD),w=o.w/2,d=(o.d||13)/2,h=o.h||15,c=ctx.time==='night'?'#3E3A36':o.col||'#7A6E60',rc=ctx.time==='night'?'#2A2E34':o.roofCol||'#565C62',fl=o.floors||4,i,k,rng=ctx.rng,b=Math.round(o.w/(lean(ctx)?9:4.6)),E=lit(ctx)?ctx.E:S;
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD);if(E!==S)E.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD);
S.box(-w,0,-d,w,h,d,c,'b',rc);
S.quadH([-w,h,d],[w,h,d],[w,h+4,0],[-w,h+4,0],rc,[0,1,1]);S.quadH([-w,h,-d],[w,h,-d],[w,h+4,0],[-w,h+4,0],K.shade(rc,0.8),[0,1,-1]);
[-1,1].forEach(function(e){S.triH([e*w,h,-d],[e*w,h,d],[e*w,h+4,0],c,[e,0,0]);});
for(i=0;i<b;i++)for(k=0;k<fl;k++){var x= -w+(i+0.5)*o.w/b,on=lit(ctx)&&rng()<0.4,y=(k+0.55)*h/fl;(on?E:S).quad([x-0.8,y-1,d+0.06],[x+0.8,y-1,d+0.06],[x+0.8,y+1,d+0.06],[x-0.8,y+1,d+0.06],on?'#E8C078':'#2E3238');}
for(i=0;i<=Math.round(o.w/15);i++){var q= -w+i*o.w/Math.round(o.w/15);S.box(q-1.5,h,-1.1,q+1.5,h+6.4,1.1,K.shade(c,0.9),'b');for(k=0;k<4&& !lean(ctx);k++)S.box(q-1.2+k*0.7,h+6.4,-0.25,q-0.85+k*0.7,h+7.3,0.2,'#C08A5E','b');if(i&& !lean(ctx))S.box(q-8.4,h+0.4,d-2.6,q-6,h+2.9,d-0.6,c,'b',rc);}
S.identity();if(E!==S)E.identity();
},

gableclub:function(ctx,o){
var S=ctx.S,p=K.polar(o.r,o.a*RAD),w=(o.w||48)/2,d=(o.d||14)/2,rc=o.roofCol||'#8E2F28',c=o.col||'#EDE7DA',i,n=lean(ctx)?8:14,rng=ctx.rng;
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD);
S.box(-w,0,-d,w,6.8,d-3.4,'#7E7A70','b');S.box(-w,3.1,d-3.4,w,3.5,d,'#CFCBC0','');S.box(-w,6.4,d-3.6,w,6.8,d+0.4,'#CFCBC0','');
for(i=0;i<n;i++){var x0= -w+(i+0.16)*2*w/n,x1= -w+(i+0.84)*2*w/n;[0.2,3.7].forEach(function(y){S.quad([x0,y,d-3.3],[x1,y,d-3.3],[x1,y+2.4,d-3.3],[x0,y+2.4,d-3.3],lit(ctx)?'#8A6E44':'#2E3030');});}
for(i=0;i<=n;i++){var q= -w+i*2*w/n;S.box(q-0.2,0,d-0.4,q+0.2,6.4,d,c,'b');}
S.box(-w,4.4,d-0.2,w,4.55,d-0.05,'#F4F1EA','');S.box(-w,3.5,d-0.16,w,3.95,d-0.06,'#DAD5C8','');
for(i=0;i<(lean(ctx)?14:34);i++){var hx= -w+1+rng()*(2*w-2),up=rng()<0.5?3.5:0;S.box(hx-0.26,up,d-1.4,hx+0.26,up+1.5,d-0.9,['#C8342A','#F4F4F0','#F2C230','#2E8B57','#14264A','#E8A0A0'][Math.floor(rng()*6)],'b');}
S.quadH([-w-0.5,6.8,d+0.2],[w+0.5,6.8,d+0.2],[w+0.5,11.6,-0.5],[-w-0.5,11.6,-0.5],rc,[0,1,1]);S.quadH([-w-0.5,6.8,-d],[w+0.5,6.8,-d],[w+0.5,11.6,-0.5],[-w-0.5,11.6,-0.5],K.shade(rc,0.8),[0,1,-1]);
[-1,1].forEach(function(e){S.triH([e*w,6.8,-d],[e*w,6.8,d],[e*w,11.4,-0.5],c,[e,0,0]);});
var H=[[4.8,0],[4.7,1.3],[3.7,1.9],[3.2,3.3],[2.2,4],[2,5.4],[1.3,6.7],[0,7.2]];
[-w+5.2,0,w-5.2].forEach(function(gx){
for(var e= -1;e<2;e+=2)for(var k=0;k<H.length-1;k++){
var A=H[k],B=H[k+1];
S.triH([gx,6.6,d+0.5],[gx+e*A[0],6.6+A[1],d+0.5],[gx+e*B[0],6.6+B[1],d+0.5],c,[0,0,1]);S.triH([gx,6.6,d-0.1],[gx+e*A[0],6.6+A[1],d-0.1],[gx+e*B[0],6.6+B[1],d-0.1],K.shade(c,0.85),[0,0,-1]);
S.quadH([gx+e*A[0],6.6+A[1],d+0.5],[gx+e*B[0],6.6+B[1],d+0.5],[gx+e*B[0],6.6+B[1],d-0.1],[gx+e*A[0],6.6+A[1],d-0.1],K.shade(c,0.92),[e,1,0]);
}
for(k=0;k<8;k++){var t0=K.TAU*k/8,t1=K.TAU*(k+1)/8;S.tri([gx,9.4,d+0.56],[gx+Math.cos(t0)*0.8,9.4+Math.sin(t0)*0.8,d+0.56],[gx+Math.cos(t1)*0.8,9.4+Math.sin(t1)*0.8,d+0.56],'#8E8A80');}
});
S.identity();
},


pressbox:function(ctx,o){
var S=ctx.S,E=lit(ctx)?ctx.E:S,p=K.polar(o.r,o.a*RAD),w=(o.w||14)/2,d=(o.d||8)/2,c=o.col||'#EDEBE2',fl=o.floors||2,rc=o.roofCol||'#3F7A5A',k,i,y,n=Math.round(w/1.5),T=3.4+fl*3;
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD);if(E!==S)E.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD);
S.box(-w,0,-d,w,3.4,d,'#1C1F20','b');S.box(-w,3.4,-d,w,T,d,c,'b');
for(k=0;k<fl;k++){y=3.4+k*3;S.box(-w-0.3,y,d,w+0.3,y+0.3,d+1.3,c,'');S.box(-w-0.3,y+0.3,d+1.2,w+0.3,y+1,d+1.3,K.shade(c,0.95),'b');
for(i=0;i<n;i++){var x= -w+(i+0.5)*2*w/n;E.quad([x-1.2,y+1.05,d+0.06],[x+1.2,y+1.05,d+0.06],[x+1.2,y+2.6,d+0.06],[x-1.2,y+2.6,d+0.06],lit(ctx)?'#E8C078':'#33404A');}}
var e=1,g=w*0.45;S.quadH([-w-e,T,d+e+0.8],[w+e,T,d+e+0.8],[g,T+2.2,0],[-g,T+2.2,0],rc,[0,1,1]);S.quadH([-w-e,T,-d-e],[w+e,T,-d-e],[g,T+2.2,0],[-g,T+2.2,0],K.shade(rc,0.8),[0,1,-1]);
[-1,1].forEach(function(q){S.triH([q*(w+e),T,-d-e],[q*(w+e),T,d+e+0.8],[q*g,T+2.2,0],K.shade(rc,0.9),[q,0.6,0]);});
S.identity();if(E!==S)E.identity();
},

hall:function(ctx,o){
var S=ctx.S,p=K.polar(o.r,o.a*RAD),rc=o.roofCol||'#8C979F',i;
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD);
S.box(-o.w/2,0,-o.d/2,o.w/2,o.h,o.d/2,o.col||'#C9C2B2','b',rc);
if(o.roof==='gable'){
var gw=o.w/2+0.8,gd=o.d/2+0.8,gy=o.h+o.d*0.28;
[1,-1].forEach(function(g){
S.quadH([-gw,o.h-0.2,g*gd],[gw,o.h-0.2,g*gd],[gw,gy,0],[-gw,gy,0],g>0?rc:K.shade(rc,0.88),[0,1,g*0.4]);
S.triH([g*o.w/2,o.h,-o.d/2],[g*o.w/2,o.h,o.d/2],[g*o.w/2,gy-0.2,0],o.col||'#C9C2B2',[g,0,0]);
});
}
if(o.roof==='barrel')barrel(S,o.w/2,o.d/2,o.h,o.d*0.22,rc,K.shade(rc,0.92));
for(i=0;!o.blind&&i<Math.round(o.w/7)-1;i++)S.panel(-o.w/2+5+i*7,o.h*0.5,o.d/2,4,o.h*0.35,0,'#4A5660',0.06);
S.identity();
},

trees:function(ctx,o){
var rng=ctx.rng,A=o.a||[0,360],s=o.s||[1.4,2.1],c=o.cols||['#4F8A3C','#5C9944','#437A34','#679F4A','#3B6F2E'],n=Math.round(o.n*(lean(ctx)?o.low||0.6:1)),i;
for(i=0;i<n;i++){
var p=K.polar(rr(rng,o.r[0],o.r[1]),rr(rng,A[0],A[1])*RAD);
tree(ctx,o.tree||'oak',p.x,p.z,rr(rng,s[0],s[1]),rng()*K.TAU,c[Math.floor(rng()*c.length)]);
}
ctx.S.identity();
},

containers:function(ctx,o){
var S=ctx.S,p=K.polar(o.r,o.a*RAD),i,k,j,w=6.1,h=2.6,c=o.col||'#15171A',x0= -o.n*w/2;
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));
for(k=0;k<(o.up||2);k++)for(i=0;i<o.n;i++){
var x=x0+i*w;
S.box(x+0.04,k*h+0.04,-2.4,x+w-0.04,k*h+h-0.04,0,K.shade(c,(i+k)%2?1:1.25),'b');
for(j=1;!lean(ctx)&&j<10;j++)S.quad([x+j*w/10-0.12,k*h+0.2,0.03],[x+j*w/10+0.12,k*h+0.2,0.03],[x+j*w/10+0.12,k*h+h-0.2,0.03],[x+j*w/10-0.12,k*h+h-0.2,0.03],K.shade(c,0.7));
}
S.identity();
},

tents:function(ctx,o){
var S=ctx.S,i,k,w=(o.w||5)/2,y=o.y||0;
for(i=0;i<o.n;i++){
var p=K.polar(o.r,(o.a[0]+(o.a[1]-o.a[0])*(i+0.5)/o.n)*RAD),c=o.cols[i%o.cols.length],q=[[-w,w],[w,w],[w,-w],[-w,-w]];
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));
for(k=0;k<4;k++){
var A=q[k],B=q[(k+1)%4],m=[(A[0]+B[0])/2,(A[1]+B[1])/2];
S.box(A[0]-0.06,y,A[1]-0.06,A[0]+0.06,y+2.3,A[1]+0.06,'#D9DBDE','bt');
S.triH([A[0],y+2.3,A[1]],[B[0],y+2.3,B[1]],[0,y+4,0],k%2?K.shade(c,0.88):c,[m[0],2,m[1]]);
S.quadH([A[0],y+1.85,A[1]],[B[0],y+1.85,B[1]],[B[0],y+2.3,B[1]],[A[0],y+2.3,A[1]],K.shade(c,0.94),[m[0],0,m[1]]);
}
}
S.identity();
},

farStand:function(ctx,o){
var S=ctx.S,p=K.polar(o.r,o.a*RAD),w=o.w/2,h=o.h||16;
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD);
S.box(-w,0,-14,w,h*0.62,-2,o.col||'#C4BEB2','b');
S.quadH([-w,2,6],[w,2,6],[w,h*0.62,-8],[-w,h*0.62,-8],o.seats||'#4E6A9A',[0,1,1]);
S.box(-w-1,h,-15,w+1,h+0.9,7,o.roofCol||'#E4E6E6','');
for(var i=0;i<=8;i++)S.box(-w+o.w*i/8-0.3,h*0.6,-13,-w+o.w*i/8+0.3,h,-12.4,'#8E959C','bt');
S.identity();
},

houses:function(ctx,o){
var S=ctx.S,rng=ctx.rng,st=(o.step||12)*(lean(ctx)?1.45:1),r,d;
for(r=o.r[0];r<o.r[1];r+=st*1.1)for(d=o.a[0];d<o.a[1];d+=st/r/RAD){
if(rng()<0.1)continue;
var p=K.polar(r+rr(rng,-2,2),(d+rr(rng,-0.3,0.3))*RAD),w=st*rr(rng,0.62,0.92)/2,h=rr(rng,o.h[0],o.h[1]),c=o.cols[Math.floor(rng()*o.cols.length)];
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z)+rr(rng,-0.12,0.12));
S.box(-w,0,-w,w,h,w,c,'bn',K.shade(c,0.86));
if(!lean(ctx))S.panel(0,h*0.55,w,w*1.2,1.3,0,'#3E4650',0.05);
}
S.identity();
},

city:function(ctx,o){
var t=ctx.time,A=o.a,mid=A?(A[0]+A[1])/2:0,half=A?(A[1]-A[0])/2:180;
var c=t==='night'?['#1F2940','#26304A','#2C2A42','#223238']:t==='dusk'?['#5A4A66','#6A5570','#4E4462','#75606E']:(o.cols||['#B9BDC0','#CCC7BC','#A9AFB6','#D6D2C8']);
K.skyline(ctx,o.r[0],o.r[1],Math.round((lean(ctx)?0.65:1)*o.n*180/Math.max(1,half)),o.h[0],o.h[1],c,t==='day'?0:lean(ctx)?0.07:0.12,
function(a){return K.angDist(a,mid*RAD)>half*RAD;});
},

staybridge:function(ctx,o){
var S=ctx.S,y=14,c='#7C8490',L=o.to-o.from,n=lean(ctx)?4:7;
function b(p,y0,q,y1,w,col){S.beam([p.x,y0,p.z],[q.x,y1,q.z],w,col);}
b(along(o.a,o.d,o.from),y,along(o.a,o.d,o.to),y,3.2,'#8E949C');
[0.27,0.73].forEach(function(f){
var s=o.from+L*f,l=along(o.a,o.d-7,s),r=along(o.a,o.d+7,s),t=along(o.a,o.d,s),i;
b(l,0,l,o.h,3,c);b(r,0,r,o.h,3,c);b(l,o.h*0.8,r,o.h*0.8,2.4,c);
for(i= -n;i<=n;i++)if(i)b(t,o.h*(1-Math.abs(i)*0.015),along(o.a,o.d,s+i*L*0.23/n),y,0.5,'#A9AFB8');
});
}
};


function build(spec,ctx){
var S=ctx.S,seats=[[],[],[]],g=spec.ground||{},rb=spec.ribbon,i;
S.jit=0.04;
S.ring(77.9,-0.02,81,-0.02,0,K.TAU,96,g.apron||'#6E6A66','up');
S.ring(81,-0.02,g.r||135,-0.02,0,K.TAU,64,g.inner||'#8A857C','up');
S.ring(g.r||135,-0.02,1600,-0.02,0,K.TAU,48,g.outer||'#6F7F58','up');
if(spec.deckShade)ctx.deckShade=spec.deckShade;
var lamps=ctx.E;if((lean(ctx)||spec.capacity>10000)&&ctx.time==='evening')ctx.E=S;
(spec.stands||[]).forEach(function(o){(o.book?bookStand:stand)(ctx,o,seats);});
(spec.roofs||[]).forEach(function(o){roof(ctx,o,o.a[0],o.a[1]);});
(spec.banks||[]).forEach(function(o){grassBank(ctx,o,seats);});
(spec.blocks||[]).forEach(function(o){block(ctx,o,seats);});
(spec.longs||[]).forEach(function(o){longPavilion(ctx,o,seats);});
(spec.lights||[]).forEach(function(o){o.a.forEach(function(d,n){LIGHTS[o.kind](ctx,o,d,n);});});
if(spec.screen)screen(ctx,spec.screen);
S.jit=0.06;
(spec.around||[]).forEach(function(o){AROUND[o.kind](ctx,o,seats);});

(spec.signs||[]).forEach(function(s){
var p=K.polar(s.r,s.a*RAD);
ctx.signs.push({x:p.x,y:s.y,z:p.z,yaw:K.yawToCenter(p.x,p.z),s:s.s||1,cell:s.cell===1?K.CELL.EXTRA1:s.cell===2?K.CELL.EXTRA2:K.CELL.VENUE});
});
for(i=0;rb&&i<rb.n;i++){
var d=(i+0.5)/rb.n*360,q=K.polar(rb.r,d*RAD);
if(!inSight(d)&& !within(d,rb.skip))ctx.ribbons.push({x:q.x,y:rb.y,z:q.z,yaw:K.yawToCenter(q.x,q.z),s:rb.s||1.2,idx:i+3});
}
ctx.E=lamps;
var tr=seats[2].length?0.1:0;
ctx.seatGroups.push({seats:seats[0],share:(seats[1].length?0.58:1)-tr});
if(seats[1].length)ctx.seatGroups.push({seats:seats[1],share:0.42});
if(tr)ctx.seatGroups.push({seats:seats[2],share:tr});
}


var LIGHT={
night:{sky:{top:'#050A1E',mid:'#0D1B40',horizon:'#33496E',bottom:'#33496E',midH:0.22,sunColor:'#F2F5FF',glowColor:'#9DAEE0',glow:0.45,disc:0.00026,sunDir:[-0.134,0.259,-0.956]},
fog:['#2E4268',220,1000],hemi:['#6078B0','#1D2230',0.52],sun:['#EFF3FF',1.18],amb:['#9FB0E0',0.07],sunPos:[26,84,30],clouds:null,stars:260},
dusk:{sky:{top:'#2A2A6C',mid:'#8E5A92',horizon:'#FFAA6A',bottom:'#FFAA6A',midH:0.2,sunColor:'#FFE3AA',glowColor:'#FF9A55',glow:1.0,disc:0.0012},
fog:['#F2A672',240,900],hemi:['#FFCDA8','#4E4062',0.72],sun:['#FFD6A8',1.1],amb:['#FFB38A',0.05],sunPos:[-55,28,78],
clouds:{count:8,top:'#BFA6D8',bottom:'#FF9E78',warm:'#FFC08E'},stars:0},
day:{sky:{top:'#2C79CF',mid:'#7DB8EA',horizon:'#DDEFF8',bottom:'#DDEFF8',midH:0.30,sunColor:'#FFF8DE',glowColor:'#FFF1C4',glow:0.55,disc:0.0009},
fog:['#DDEFF8',260,1000],hemi:['#DDEEFF','#607F42',0.58],sun:['#FFF3DA',1.02],amb:['#FFFFFF',0.05],sunPos:[-34,62,44],
clouds:{count:10,top:'#FFFFFF',bottom:'#C4D5E6',warm:'#FFF6E6'},stars:0}
};
var ids=[],playsAs={};
function metaOf(id){var V=TC.Stadium.VENUES;for(var i=0;i<V.length;i++)if(V[i].id===id)return V[i];return null;}
function define(spec){
var was=metaOf(spec.playsAs),st={led:true,zing:true,crowdMax:1700,screens:'standard',boards:'full',rope:'cushion',mow:'bands'},k,L,N;
if(!was||metaOf(spec.id))return false;
var meta={id:spec.id,name:spec.name,short:spec.short,country:spec.country,time:was.time,kind:was.kind,capacity:spec.capacity,
ambience:spec.ambience||['big-crowd','pa'],real:true,playsAs:spec.playsAs,
pitch:{pace:was.pitch.pace,spin:was.pitch.spin,bounce:was.pitch.bounce,kind:was.pitch.kind},blurb:spec.blurb};
if(spec.lit)meta.lit=true;
L=LIGHT[was.time]||LIGHT.day;
for(k in L)if(Object.prototype.hasOwnProperty.call(L,k))st[k]=L[k];
for(k in spec.style)if(Object.prototype.hasOwnProperty.call(spec.style,k))st[k]=spec.style[k];
N=st.nameCell||{bg:'#14264A',fg:'#F4ECD8',ac:'#C8F03C'};
st.nameCell={text:spec.name.toUpperCase(),bg:N.bg,fg:N.fg,ac:N.ac};
ids.push(spec.id);playsAs[spec.id]=spec.playsAs;
TC.Stadium.defineVenue(meta,st,function(ctx){build(spec,ctx);});
return true;
}


var PARTS={around:AROUND,roofs:ROOFS,lights:LIGHTS,ring:ring,ringAll:ringAll,at:at,along:along,strip:strip,barrel:barrel,tree:tree,
sheer:sheer,inward:inward,outward:outward,lean:lean,lit:lit,inSight:inSight};

TC.GroundKit={define:define,ids:ids,playsAs:playsAs,ROOFS:Object.keys(ROOFS),LIGHTS:Object.keys(LIGHTS),AROUND:Object.keys(AROUND),SIGHT:SIGHT,SIGHT_Y:SIGHT_Y,parts:PARTS};
})(window.TC=window.TC||{});
