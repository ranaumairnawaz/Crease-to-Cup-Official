




(function(TC){
'use strict';
if(!TC.GroundKit|| !TC.GroundKit.parts|| !TC.Stadium.kit)return;
var P=TC.GroundKit.parts,K=TC.Stadium.kit,A=P.around,RAD=Math.PI/180;


function place(ctx,o,E){var p=K.polar(o.r,o.a*RAD),yaw=K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD;ctx.S.frame(p.x,0,p.z,yaw);if(E&&E!==ctx.S)E.frame(p.x,0,p.z,yaw);return p;}
function done(ctx,E){ctx.S.identity();if(E&&E!==ctx.S)E.identity();}
function rr(rng,a,b){return a+(b-a)*rng();}


A.grove=function(ctx,o){
var S=ctx.S,rng=ctx.rng,n=Math.max(1,Math.round(o.n*(P.lean(ctx)?o.low||0.6:1))),m=P.lean(ctx)?5:6,i;
function cone(r0,y0,r1,y1,c,ox,oz){
for(var k=0;k<m;k++){
var t0=K.TAU*k/m,t1=K.TAU*(k+1)/m,w=[Math.cos((t0+t1)/2),r0>r1?0.6: -0.4,Math.sin((t0+t1)/2)];
var A0=[Math.cos(t0)*r0+ox,y0,Math.sin(t0)*r0+oz],B0=[Math.cos(t1)*r0+ox,y0,Math.sin(t1)*r0+oz];
if(r1<0.05)S.triH(A0,B0,[ox,y1,oz],c,w);
else if(r0<0.05)S.triH([ox,y0,oz],[Math.cos(t1)*r1+ox,y1,Math.sin(t1)*r1+oz],[Math.cos(t0)*r1+ox,y1,Math.sin(t0)*r1+oz],c,w);
else S.quadH(A0,B0,[Math.cos(t1)*r1+ox,y1,Math.sin(t1)*r1+oz],[Math.cos(t0)*r1+ox,y1,Math.sin(t0)*r1+oz],c,w);
}
}
for(i=0;i<n;i++){
var p=K.polar(rr(rng,o.r[0],o.r[1]),(o.row?o.a[0]+(o.a[1]-o.a[0])*(i+0.5)/n:rr(rng,o.a[0],o.a[1]))*RAD),s=rr(rng,o.s[0],o.s[1]),c=o.cols[Math.floor(rng()*o.cols.length)],dk=K.shade(c,0.72),lt=K.shade(c,1.14),q,k;
S.frame(p.x,0,p.z,rng()*K.TAU);
if(o.tree==='gum'){
S.beam([0,0,0],[0.3*s,5.4*s,0],0.2*s,o.trunk||'#B8AC96');S.beam([0.2*s,3.6*s,0],[-0.9*s,5*s,0.3*s],0.12*s,o.trunk||'#B8AC96');
cone(0.4*s,4.2*s,1.1*s,4.9*s,dk,-1*s,0.3*s);cone(1.1*s,4.9*s,0,5.9*s,c,-1*s,0.3*s);
cone(0.4*s,4.9*s,1.5*s,5.9*s,dk,0.5*s,0);cone(1.5*s,5.9*s,0.9*s,7.2*s,c,0.4*s,0);cone(0.9*s,7.2*s,0,8*s,lt,0.3*s,0);
}else if(o.tree==='spruce'){
S.beam([0,0,0],[0,1.2*s,0],0.3*s,'#5A4632');cone(0,0.8*s,1.9*s,1.1*s,dk,0,0);cone(1.9*s,1.1*s,0.7*s,3.9*s,c,0,0);cone(1.45*s,3.5*s,0.5*s,6.1*s,lt,0,0);cone(1*s,5.7*s,0,9*s,c,0,0);
}else if(o.tree==='poplar'){
S.beam([0,0,0],[0,1.4*s,0],0.26*s,'#6A5A44');cone(0.3*s,0.9*s,0.95*s,3*s,dk,0,0);cone(0.95*s,3*s,0.75*s,6.6*s,c,0,0);cone(0.75*s,6.6*s,0,9.6*s,lt,0,0);
}else if(o.tree==='umbrella'){
S.beam([0,0,0],[0.2*s,5*s,0],0.3*s,o.trunk||'#6B4C3A');S.beam([0.15*s,3.8*s,0],[1.3*s,5.1*s,0.4*s],0.16*s,o.trunk||'#6B4C3A');S.beam([0.15*s,3.8*s,0],[-1.1*s,5.1*s,-0.4*s],0.16*s,o.trunk||'#6B4C3A');
cone(0.8*s,4.8*s,2.7*s,5.4*s,dk,0.1*s,0);cone(2.7*s,5.4*s,1.9*s,6.3*s,c,0.1*s,0);cone(1.9*s,6.3*s,0,6.8*s,lt,0.1*s,0);
}else if(o.tree==='norfolk'){
S.beam([0,0,0],[0,9.4*s,0],0.22*s,'#5E4E3A');
for(k=0;k<6;k++){q=2.1-k*0.32;cone(q*s,(1.9+k*1.3)*s,0.2*s,(2.7+k*1.3)*s,k%2?c:lt,0,0);if(!P.lean(ctx))cone(0,(1.8+k*1.3)*s,q*s,(1.9+k*1.3)*s,dk,0,0);}
}else{
S.beam([0,0,0],[0.1*s,4*s,0],0.5*s,'#8C7050');
for(k=0;k<10;k++){
var t=K.TAU*k/10,cx=Math.cos(t),cz=Math.sin(t),dr=k%2?3:4.6,tip=[cx*2.7*s,dr*s,cz*2.7*s],m0=[cx*1.4*s-cz*0.36*s,(k%2?4.5:5.4)*s,cz*1.4*s+cx*0.36*s],m1=[cx*1.4*s+cz*0.36*s,m0[1],cz*1.4*s-cx*0.36*s],top=[0.1*s,4.1*s,0];
S.triH(top,m0,m1,c,[0,1,0]);S.triH(m0,m1,tip,lt,[0,1,0]);S.triH(top,m0,m1,dk,[0,-1,0]);S.triH(m0,m1,tip,dk,[0,-1,0]);
}
}
}
S.identity();
};

A.picket=function(ctx,o){
var S=ctx.S,h=o.h||1.1,c=o.col||'#F4F4F0',st=(o.every||0.7)*(P.lean(ctx)?2:1)/o.r/RAD,w=(o.w||0.14)/o.r/RAD,d,k,n=o.rails||2;
for(k=0;k<n;k++)P.ringAll(ctx,S,o.r+0.04,h*(k+0.55)/n-0.06,o.r+0.04,h*(k+0.55)/n+0.06,o.a[0],o.a[1],K.shade(c,0.92),'in');
for(d=o.a[0];d<o.a[1];d+=st)if(!P.inSight(d))S.quadH(P.at(o.r,d,0),P.at(o.r,d+w,0),P.at(o.r,d+w,h),P.at(o.r,d,h),c,P.inward(d));
};

A.marquee=function(ctx,o){
var S=ctx.S,n=o.n||1,w=o.w||20,d=o.d||8,h=o.h||2.8,up=o.rise||d*0.26,c=o.col||'#F4F4F1',i,k,T=n*w+(n-1)*(o.gap||0);
place(ctx,o);
for(i=0;i<n;i++){
var x= -T/2+i*(w+(o.gap||0)),X=x+w,z= -d/2,Z=d/2,m=(x+X)/2,dk=K.shade(c,0.86),f;
S.box(x,0,z,X,h,Z,K.shade(c,0.95),'bt');
if(o.ends){
S.quadH([x-0.2,h,Z+0.2],[m,h+up,Z+0.2],[m,h+up,z],[x-0.2,h,z],c,[-0.5,1,0]);S.quadH([X+0.2,h,Z+0.2],[m,h+up,Z+0.2],[m,h+up,z],[X+0.2,h,z],dk,[0.5,1,0]);
S.triH([x,h,Z],[X,h,Z],[m,h+up,Z],K.shade(c,0.98),[0,0,1]);S.quad([m-w*0.22,0.1,Z+0.04],[m+w*0.22,0.1,Z+0.04],[m+w*0.22,h*0.82,Z+0.04],[m-w*0.22,h*0.82,Z+0.04],o.dark||'#6E767A');
}else{
S.quadH([x-0.2,h,Z+0.3],[X+0.2,h,Z+0.3],[X+0.2,h+up,0],[x-0.2,h+up,0],c,[0,1,0.5]);S.quadH([x-0.2,h,z-0.3],[X+0.2,h,z-0.3],[X+0.2,h+up,0],[x-0.2,h+up,0],dk,[0,1,-0.5]);
S.triH([x,h,z],[x,h,Z],[x,h+up,0],dk,[-1,0,0]);S.triH([X,h,z],[X,h,Z],[X,h+up,0],dk,[1,0,0]);
f=Math.max(2,Math.round(w/4));for(k=0;k<f;k++)S.quad([x+w*(k+0.14)/f,0.5,Z+0.04],[x+w*(k+0.86)/f,0.5,Z+0.04],[x+w*(k+0.86)/f,h*0.84,Z+0.04],[x+w*(k+0.14)/f,h*0.84,Z+0.04],o.dark||'#A9B4B8');
}
}
S.identity();
};

A.ditch=function(ctx,o){
var S=ctx.S,w=o.w||5;
P.ringAll(ctx,S,o.r-1.4,0.03,o.r+w+1.4,0.03,o.a[0],o.a[1],o.bank||'#5E7E3A','up');P.ringAll(ctx,S,o.r,0.07,o.r+w,0.07,o.a[0],o.a[1],ctx.time==='night'?'#1E3040':o.col||'#5E7C86','up');
(o.bridges||[]).forEach(function(d){
var p=K.polar(o.r+w/2,d*RAD);S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));
S.box(-1.4,0.3,-w/2-1,1.4,0.55,w/2+1,'#8A6E4E','');[-1.4,1.4].forEach(function(x){S.beam([x,1.4,-w/2-1],[x,1.4,w/2+1],0.12,'#8A6E4E');});S.identity();
});
};

A.tiltclub=function(ctx,o){
var L=P.lit(ctx),E=L?ctx.E:ctx.S,S=ctx.S,w=o.w/2,d=(o.d||12)/2,n=Math.round(o.w/3.2),i,br=o.brick||'#8A5540',x,pc=o.posts||['#E0582A','#2E6FB5','#E9C23A'];
place(ctx,o,E);
S.box(-w,0,-d,w,3,d,br,'b');S.box(-w,3,-d,w,6.6,d-2.6,'#E4DFD4','b');
S.quadH([-w,0.02,d+5],[w,0.02,d+5],[w,2.2,d],[-w,2.2,d],K.shade(br,1.15),[0,1,0.6]);
for(i=0;i<n;i++){
x= -w+(i+0.5)*o.w/n;
E.quad([x-1.4,3.7,d-2.54],[x+1.4,3.7,d-2.54],[x+1.4,6,d-2.54],[x-1.4,6,d-2.54],L?'#E8C078':i%2?'#8FA3AE':'#7F949F');
if(i%2)S.quadH([x-1.5,5.7,d-0.9],[x+1.5,5.7,d-0.9],[x+1.5,6.5,d-2.5],[x-1.5,6.5,d-2.5],o.awning||'#3E7A4A',[0,1,1]);
S.box(x-1.6,3,d-0.1,x-1.5,4.1,d,'#E9E9E4','b');
}
S.box(-w,4,d-0.12,w,4.14,d,'#E9E9E4','');
S.quadH([-w-2,8.7,d+2.6],[w+2,8.7,d+2.6],[w+2,6.7,-d-1],[-w-2,6.7,-d-1],o.roof||'#2E3236',[0,1,0]);
S.quadH([-w-2,8.3,d+2.6],[w+2,8.3,d+2.6],[w+2,6.4,-d-1],[-w-2,6.4,-d-1],'#D9D2C2',[0,-1,0]);S.quad([-w-2,8.3,d+2.6],[w+2,8.3,d+2.6],[w+2,8.75,d+2.6],[-w-2,8.75,d+2.6],'#EDEDE8');
for(i=0;i<7;i++){x= -w+0.6+(o.w-1.2)*i/6;S.beam([x,0.4,d+1.6],[x,8.3,d+1.6],0.24,pc[i%pc.length]);}
for(i=0;i<10;i++){var t0=K.TAU*i/10,t1=K.TAU*(i+1)/10;S.tri([0,7.1,d+1.8],[Math.cos(t0)*1.1,7.1+Math.sin(t0)*1.1,d+1.8],[Math.cos(t1)*1.1,7.1+Math.sin(t1)*1.1,d+1.8],'#F8F8F4');}
S.box(-0.06,7.1,d+1.82,0.06,7.95,d+1.86,'#22262A','b');S.box(0,7.04,d+1.82,0.62,7.16,d+1.86,'#22262A','b');
done(ctx,E);
};

A.farmclub=function(ctx,o){
var L=P.lit(ctx),E=L?ctx.E:ctx.S,S=ctx.S,w=o.w/2,d=(o.d||9)/2,n=Math.round(o.w/3.4),i,rc=o.roof||'#8A5646',c=o.col||'#F0EFEA';
place(ctx,o,E);
S.box(-w,0,-d,w,3.6,d,c,'b');
for(i=0;i<n;i++){
var x= -w+(i+0.5)*o.w/n,dr=i===Math.floor(n/2),q=dr?0.8:0.65,y=dr?0.1:1.3;
(dr?S:E).quad([x-q,y,d+0.05],[x+q,y,d+0.05],[x+q,2.7,d+0.05],[x-q,2.7,d+0.05],dr?'#7A3E34':L?'#E8C078':'#3A444C');
}
S.quadH([-w-0.8,3.4,d+1.2],[w+0.8,3.4,d+1.2],[w+0.8,6.4,0],[-w-0.8,6.4,0],rc,[0,1,1]);S.quadH([-w-0.8,3.4,-d-1.2],[w+0.8,3.4,-d-1.2],[w+0.8,6.4,0],[-w-0.8,6.4,0],K.shade(rc,0.84),[0,1,-1]);
[-1,1].forEach(function(e){S.triH([e*w,3.5,-d],[e*w,3.5,d],[e*w,6.2,0],c,[e,0,0]);});
S.beam([w+5,0,-2],[w+5,11,-2],0.3,'#6A5A48');S.beam([w+3.6,10,-2],[w+6.4,10,-2],0.2,'#6A5A48');
done(ctx,E);
};

A.feathers=function(ctx,o){
var S=ctx.S,h=o.h||4.4,i,k,B=[[0.25,0.1,0.75],[0.5,0.06,0.95],[0.78,0.02,0.95],[0.94,0.1,0.75],[1,0.5,0.6]];
for(i=0;i<o.n;i++){
var p=K.polar(o.r,(o.a[0]+(o.a[1]-o.a[0])*(i+0.5)/o.n)*RAD),c=o.cols[i%o.cols.length];
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z)+(i%3-1)*0.2);S.box(-0.04,0,-0.04,0.04,h*0.95,0.04,'#D9DBDE','bt');
for(k=0;k<4;k++)S.quad([B[k][1],B[k][0]*h,0],[B[k][2],B[k][0]*h,0],[B[k+1][2],B[k+1][0]*h,0],[B[k+1][1],B[k+1][0]*h,0],K.shade(c,k%2?1:0.95));
}
S.identity();
};

A.camtower=function(ctx,o){
var S=ctx.S,w=(o.w||5)/2,h=o.h||10,n=o.levels||3,i,k,c=[[1,1],[-1,1],[-1,-1],[1,-1]],st=o.col||'#9AA2A6';
place(ctx,o);
for(k=0;k<4;k++){
var b=c[k],e=c[(k+1)%4];
S.beam([b[0]*w,0,b[1]*w],[b[0]*w,h+(o.cap?2.6:1.1),b[1]*w],0.18,st);
for(i=0;i<n;i++){
var y0=h*i/n,y1=h*(i+1)/n;if(o.cloth&&y1<=(o.clothTo||0)+0.01)continue;
S.beam([b[0]*w,y0,b[1]*w],[e[0]*w,y1,e[1]*w],0.12,st);S.beam([b[0]*w,y1,b[1]*w],[e[0]*w,y1,e[1]*w],0.14,st);
}
}
S.box(-w,h-0.2,-w,w,h,w,'#8A6E4E','');
if(o.cloth)S.box(-w-0.1,0,-w-0.1,w+0.1,o.clothTo||h*0.5,w+0.1,o.cloth,'b');
if(o.cap)S.box(-w-0.4,h+2.6,-w-0.4,w+0.4,h+2.9,w+0.4,o.cap,'');
S.identity();
};

function rimLamps(ctx,o){
var E=ctx.E,off=ctx.time==='day',dyn= !!ctx.dyn,v0=E.p.length/3,i,n=P.lean(ctx)?Math.round(o.n/2):o.n;
for(i=0;i<n;i++){var p=K.polar(o.r,(i+0.5)*K.TAU/n);E.frame(p.x,o.y,p.z,K.yawToCenter(p.x,p.z));E.panel(0,0,0,o.w*(P.lean(ctx)?2:1),o.h,0,off?'#A9B0B8':'#FFF7DE',0.02);}
E.identity();
if(dyn){(ctx.lampRanges||(ctx.lampRanges=[])).push([v0,E.p.length/3]);E.keepRemap=true;}
ctx.masts=(ctx.masts||0)+4;
[45,-45,135,-135].forEach(function(d){
var q=K.polar(o.r,d*RAD);
if(!off)(ctx.floods||(ctx.floods=[])).push({x:q.x,z:q.z,h:o.y});
if(dyn)(ctx.floodsAll||(ctx.floodsAll=[])).push({x:q.x,z:q.z,h:o.y});
});
for(i=0;i<20&&(!off||dyn);i++){var g=K.polar(o.r-1,(i+0.5)*K.TAU/20);ctx.G.add(g.x,o.y,g.z,9,'#FFF1C8',0.3,dyn);}
}

P.roofs.crown=function(ctx,o,a0,a1){
var S=ctx.S,n=o.n||16,U=P.lean(ctx)?4:8,V=P.lean(ctx)?1:3,i,j,k,w=(a1-a0)/n,col=o.col||'#F1EEE6',un=P.lit(ctx)?o.glow||'#D9D2C0':o.under||'#D9DDE0';
function pt(b,u,v){return P.at(o.r0+(o.r1-o.r0)*v,b+w*u,o.y0+(o.y1-o.y0)*v+o.up*Math.sin(Math.PI*u)*Math.pow(v,0.8));}
function dn(q){return[q[0],q[1]-0.3,q[2]];}
function sheet(A0,B0,C0,D0,c){S.quadH(A0,B0,C0,D0,K.shade(col,c),[0,1,0]);P.sheer(S,function(){S.quadH(dn(A0),dn(B0),dn(C0),dn(D0),K.shade(un,c),[0,-1,0]);});}
for(i=0;i<n;i++){
var b=a0+w*i;
for(j=0;j<U;j++)for(k=0;k<V;k++)sheet(pt(b,j/U,k/V),pt(b,(j+1)/U,k/V),pt(b,(j+1)/U,(k+1)/V),pt(b,j/U,(k+1)/V),0.9+0.1*Math.sin(Math.PI*(j+0.5)/U));
S.beam(P.at(o.r0,b,o.y0-0.3),P.at(o.r1,b,o.y1-0.3),0.5,o.strut||'#C9CDD0');
S.beam(P.at(o.r1-0.4,b,o.y1-0.2),P.at(o.r1+1,b+2.4,o.foot||o.y1-12),0.4,o.strut||'#C9CDD0');S.beam(P.at(o.r1-0.4,b,o.y1-0.2),P.at(o.r1+1,b-2.4,o.foot||o.y1-12),0.4,o.strut||'#C9CDD0');
}
P.ringAll(ctx,S,o.r0,o.y0-0.9,o.r0,o.y0+0.2,a0,a1,'#E9EBEA','in');
rimLamps(ctx,{r:o.r0-0.1,y:o.y0-0.45,n:o.lamps||120,w:1.5,h:0.7});
};

P.roofs.bow=function(ctx,o,a0,a1){
var S=ctx.S,n=P.lean(ctx)?8:18,i,col=o.col||'#8C949B',tp=o.tip||2,st=o.steel||'#70787E';
function y(u){return o.y0+o.bow*Math.sin(Math.PI*u);}
for(i=0;i<n;i++){
var u=i/n,v=(i+1)/n,p=a0+(a1-a0)*u,q=a0+(a1-a0)*v;
S.quadH(P.at(o.r0,p,y(u)+tp),P.at(o.r0,q,y(v)+tp),P.at(o.r1,q,y(v)),P.at(o.r1,p,y(u)),i%2?col:K.shade(col,0.95),[0,1,0]);
S.quadH(P.at(o.r0,p,y(u)+tp-0.8),P.at(o.r0,q,y(v)+tp-0.8),P.at(o.r1,q,y(v)-0.8),P.at(o.r1,p,y(u)-0.8),o.under||'#5E666C',[0,-1,0]);
S.quadH(P.at(o.r0,p,y(u)+tp-0.8),P.at(o.r0,q,y(v)+tp-0.8),P.at(o.r0,q,y(v)+tp+0.1),P.at(o.r0,p,y(u)+tp+0.1),o.edge||'#C4CACE',P.inward((p+q)/2));
S.beam(P.at(o.r0+0.4,p,y(u)+tp-1.1),P.at(o.r1,p,y(u)-1.1),0.5,st);
if(o.colR)S.beam(P.at(o.colR,p,o.colY),P.at(o.colR,p,y(u)+0.2),0.45,st);
}
[[a0,-1],[a1,1]].forEach(function(e){S.quadH(P.at(o.r0,e[0],o.y0+tp-0.8),P.at(o.r1,e[0],o.y0-0.8),P.at(o.r1,e[0],o.y0),P.at(o.r0,e[0],o.y0+tp),o.edge||'#C4CACE',[Math.cos(e[0]*RAD)*e[1],0,Math.sin(e[0]*RAD)*e[1]]);});
};

function hipRoof(S,x0,x1,z0,z1,y0,y1,in_,col){
var m=(z0+z1)/2,a=x0+in_,b=x1-in_;
S.quadH([x0,y0,z1],[x1,y0,z1],[b,y1,m],[a,y1,m],col,[0,1,1]);S.quadH([x0,y0,z0],[x1,y0,z0],[b,y1,m],[a,y1,m],K.shade(col,0.82),[0,1,-1]);
S.triH([x0,y0,z0],[x0,y0,z1],[a,y1,m],K.shade(col,0.92),[-1,0.6,0]);S.triH([x1,y0,z0],[x1,y0,z1],[b,y1,m],K.shade(col,0.92),[1,0.6,0]);
}

function gable(S,x,y,w,h,z,d,face,roof){
S.triH([x-w/2,y,z],[x+w/2,y,z],[x,y+h,z],face,[0,0,1]);
S.quadH([x-w/2-0.25,y-0.1,z+0.3],[x,y+h+0.2,z+0.3],[x,y+h+0.2,z-d],[x-w/2-0.25,y-0.1,z-d],roof,[-1,1,0]);S.quadH([x+w/2+0.25,y-0.1,z+0.3],[x,y+h+0.2,z+0.3],[x,y+h+0.2,z-d],[x+w/2+0.25,y-0.1,z-d],K.shade(roof,0.86),[1,1,0]);
}

A.backwall=function(ctx,o){P.ring(ctx,ctx.S,o.r,o.y0||0,o.r,o.y1,o.a[0],o.a[1],o.col,'in');};

A.gablerow=function(ctx,o){
var S=ctx.S,i;
function put(d,w,h,f,rf){var p=K.polar(o.r,d*RAD);S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));gable(S,0,o.y,w,h,0,o.d||6,f,rf);}
for(i=0;i<o.n;i++){var d=o.a[0]+(o.a[1]-o.a[0])*(i+0.5)/o.n;if(o.mid&&Math.abs(d-(o.a[0]+o.a[1])/2)<1.2*o.mid.w/o.r/RAD)continue;put(d,o.w,o.h,o.face,o.roof);}
if(o.mid){
var m=(o.a[0]+o.a[1])/2,s=o.mid.w*0.55/o.r/RAD,q=K.polar(o.r+1,m*RAD);
put(m-s,o.mid.w,o.mid.h,o.mid.face,o.mid.roof);put(m+s,o.mid.w,o.mid.h,o.mid.face,o.mid.roof);
S.frame(q.x,0,q.z,K.yawToCenter(q.x,q.z));S.box(-0.9,o.y+o.mid.h*0.6,-0.9,0.9,o.y+o.mid.h+2,0.9,o.mid.face,'b');hipRoof(S,-1.2,1.2,-1.2,1.2,o.y+o.mid.h+2,o.y+o.mid.h+4,1.2,o.mid.roof);
}
S.identity();
};

A.lacepavilion=function(ctx,o){
var S=ctx.S,rng=ctx.rng,w=o.w/2,d=(o.d||14)/2,rc=o.roof||'#9DBF94',lc=o.lace||'#2F4F3C',wl=o.wall||'#E6E0CE',i,k,n=Math.round(o.w/(P.lean(ctx)?7:3.5)),T=8.6,g=o.gables||2;
place(ctx,o);
S.box(-w,0,-d,w,T,d-4,P.lit(ctx)?'#8A7048':'#4A443A','b');
S.box(-w,0,d-4,w,1.1,d,K.shade(wl,0.9),'b');S.box(-w,4.5,d-4,w,4.9,d+0.2,wl,'');
for(k=0;k<2;k++){
var y=k?4.9:1.1;
S.box(-w,y,d-0.12,w,y+0.95,d,lc,'b');S.box(-w,y+3,d-0.1,w,y+3.6,d+0.02,lc,'b');
for(i=0;i<(P.lean(ctx)?0.4:1)*o.w*1.3;i++){var hx= -w+0.6+rng()*(o.w-1.2),hz=d-0.8-Math.floor(rng()*3)*0.9;S.box(hx-0.25,y,hz-0.2,hx+0.25,y+1.35+(d-hz)*0.3,hz+0.2,['#F4F4F0','#C8342A','#14264A','#6FA8DC','#F2C230','#E8B090','#FFFFFF'][Math.floor(rng()*7)],'bn');}
}
for(i=0;i<=n;i++)S.box(-w+o.w*i/n-0.14,0,d-0.2,-w+o.w*i/n+0.14,T,d+0.08,wl,'bt');
hipRoof(S,-w-1,w+1,-d-1,d+1.4,T,T+(o.rise||5),4,rc);
for(i=0;i<g;i++)gable(S,-w+o.w*(i+0.5)/g,T+0.4,5.4,3.4,d+0.6,6,wl,rc);
if(o.clock){
S.box(-1.7,T+3,-1.7,1.7,T+9,1.7,wl,'b');hipRoof(S,-2.2,2.2,-2.2,2.2,T+9,T+13.4,2.2,rc);S.beam([0,T+13,0],[0,T+17,0],0.16,'#E4E6E8');
for(i=0;i<8;i++){var t0=K.TAU*i/8,t1=K.TAU*(i+1)/8;S.tri([0,T+7.1,1.76],[Math.cos(t0)*1.2,T+7.1+Math.sin(t0)*1.2,1.76],[Math.cos(t1)*1.2,T+7.1+Math.sin(t1)*1.2,1.76],'#F8F8F4');}
S.box(-0.08,T+7.1,1.78,0.08,T+8.1,1.82,'#22262A','b');S.box(0,T+7.02,1.78,0.75,T+7.18,1.82,'#22262A','b');
}
for(i=0;i<3&& !P.lean(ctx);i++)S.beam([-w+o.w*(i+0.5)/3,T+4,0],[-w+o.w*(i+0.5)/3,T+11,0],0.14,'#E4E6E8');
S.identity();
};

A.drum=function(ctx,o){
var S=ctx.S,n=P.lean(ctx)?10:18,R=o.w/2,h=o.h||12,c=o.col||'#9C4B3A',i;
place(ctx,o);
for(i=0;i<n;i++){
var t0=K.TAU*i/n,t1=K.TAU*(i+1)/n,X0=Math.sin(t0),Z0=Math.cos(t0),X1=Math.sin(t1),Z1=Math.cos(t1),w=[X0+X1,0,Z0+Z1],q=1.01*R;
S.quadH([X0*R,0,Z0*R],[X1*R,0,Z1*R],[X1*R,h,Z1*R],[X0*R,h,Z0*R],i%2?c:K.shade(c,0.94),w);
if(i%2)S.quadH([(X0*0.75+X1*0.25)*q,h*0.35,(Z0*0.75+Z1*0.25)*q],[(X0*0.25+X1*0.75)*q,h*0.35,(Z0*0.25+Z1*0.75)*q],[(X0*0.25+X1*0.75)*q,h*0.85,(Z0*0.25+Z1*0.75)*q],[(X0*0.75+X1*0.25)*q,h*0.85,(Z0*0.75+Z1*0.25)*q],'#3E4A50',w);
S.quadH([X0*R*1.03,h,Z0*R*1.03],[X1*R*1.03,h,Z1*R*1.03],[X1*R*0.5,h+R*0.34,Z1*R*0.5],[X0*R*0.5,h+R*0.34,Z0*R*0.5],o.dome||'#8FB08A',[w[0],2,w[2]]);S.triH([X0*R*0.5,h+R*0.34,Z0*R*0.5],[X1*R*0.5,h+R*0.34,Z1*R*0.5],[0,h+R*0.44,0],o.dome||'#8FB08A',[0,1,0]);
}
S.beam([0,h+R*0.4,0],[0,h+R*0.4+7,0],0.2,'#E4E6E8');
S.identity();
};

A.needle=function(ctx,o){
var S=ctx.S,h=o.h,w=o.w||5,c=ctx.time==='night'?'#26304A':o.col||'#C9CCC8',n=8,i,p=ctx.time==='night'?'#C9A24A':o.pod||'#C9A24A';
place(ctx,o);
S.cyl(0,0,0,w*0.34,w*0.24,h*0.78,n,c,false,false);
for(i=0;i<n;i++){
var t0=K.TAU*i/n,t1=K.TAU*(i+1)/n,X0=Math.sin(t0),Z0=Math.cos(t0),X1=Math.sin(t1),Z1=Math.cos(t1),v=[X0+X1,0,Z0+Z1];
S.quadH([X0*w*0.6,h*0.74,Z0*w*0.6],[X1*w*0.6,h*0.74,Z1*w*0.6],[X1*w*1.5,h*0.79,Z1*w*1.5],[X0*w*1.5,h*0.79,Z0*w*1.5],K.shade(p,0.8),v);S.quadH([X0*w*1.5,h*0.79,Z0*w*1.5],[X1*w*1.5,h*0.79,Z1*w*1.5],[X1*w*1.3,h*0.85,Z1*w*1.3],[X0*w*1.3,h*0.85,Z0*w*1.3],p,v);S.triH([X0*w*1.3,h*0.85,Z0*w*1.3],[X1*w*1.3,h*0.85,Z1*w*1.3],[0,h*0.88,0],K.shade(p,1.1),[0,1,0]);
}
S.beam([0,h*0.87,0],[0,h,0],w*0.16,c);
S.identity();
};

A.temple=function(ctx,o){
var S=ctx.S,R=o.w/2,h=o.h||4,c=o.col||'#F6F6F2',n=P.lean(ctx)?8:16,i,k,y=o.y||0,b=y+0.9,T=b+h,V=[[1.14,0,1.14,0.7],[1.14,0.7,0.98,0.7],[0.98,0.7,0.86,0.5*R+0.7],[0.86,0.5*R+0.7,0.5,0.86*R+0.7],[0.5,0.86*R+0.7,0,1*R+0.7]];
place(ctx,o);
for(i=0;i<n;i++){
var t0=K.TAU*i/n,t1=K.TAU*(i+1)/n,X0=Math.sin(t0),Z0=Math.cos(t0),X1=Math.sin(t1),Z1=Math.cos(t1),w=[X0+X1,0,Z0+Z1];
for(k=0;k<2;k++){var r1=R*(1.3-k*0.14),ya=y+k*0.45;S.quadH([X0*r1,ya-(k?0:y),Z0*r1],[X1*r1,ya-(k?0:y),Z1*r1],[X1*r1,ya+0.45,Z1*r1],[X0*r1,ya+0.45,Z0*r1],K.shade(c,0.88),w);S.triH([X0*r1,ya+0.45,Z0*r1],[X1*r1,ya+0.45,Z1*r1],[0,ya+0.45,0],K.shade(c,0.94),[0,1,0]);}
for(k=0;k<V.length;k++){var v=V[k];if(v[2])S.quadH([X0*R*v[0],T+v[1],Z0*R*v[0]],[X1*R*v[0],T+v[1],Z1*R*v[0]],[X1*R*v[2],T+v[3],Z1*R*v[2]],[X0*R*v[2],T+v[3],Z0*R*v[2]],k?c:K.shade(c,0.95),[w[0],k?1.4:0,w[2]]);else S.triH([X0*R*v[0],T+v[1],Z0*R*v[0]],[X1*R*v[0],T+v[1],Z1*R*v[0]],[0,T+v[3],0],c,[0,1,0]);}
S.triH([X0*R*1.14,T,Z0*R*1.14],[X1*R*1.14,T,Z1*R*1.14],[0,T,0],'#8E9290',[0,-1,0]);
}
for(i=0;i<8;i++){var q=K.TAU*(i+0.5)/8,cx=Math.sin(q)*R*0.98,cz=Math.cos(q)*R*0.98;S.box(cx-0.26,b-0.1,cz-0.26,cx+0.26,T,cz+0.26,i%2?c:K.shade(c,0.96),'bt');}
S.identity();
};

A.oldstand=function(ctx,o){
var S=ctx.S,rng=ctx.rng,w=o.w/2,d=o.d||15,wl=o.wall||'#E9E2CC',rc=o.roof||'#55595D',bn=o.bench||'#8E3F33',i,k,n=P.lean(ctx)?5:9,T=11.6,rows=P.lean(ctx)?5:9;
place(ctx,o);
S.box(-w,0,-d,w,9.4,-d+1,wl,'b');S.box(-w,0,0,w,1.6,0.4,wl,'b');
for(k=0;k<rows;k++){
var z1= -k*(d-2)/rows,y=1+(k+1)*6/rows;S.box(-w+0.4,y-0.8,z1-(d-2)/rows,w-0.4,y,z1,k%2?bn:K.shade(bn,1.1),'b');
for(i=0;i<(P.lean(ctx)?0.25:0.55)*o.w;i++){var hx= -w+1+rng()*(o.w-2);S.box(hx-0.25,y,z1-0.9,hx+0.25,y+0.95,z1-0.5,['#F4F4F0','#222222','#F2C230','#6FA8DC','#C8342A','#FFFFFF','#2E8B57'][Math.floor(rng()*7)],'bn');}
}
[-1,1].forEach(function(e){S.quadH([e*w,0,0.4],[e*w,0,-d],[e*w,9.4,-d],[e*w,2.4,0.4],wl,[e,0,0]);S.quadH([e*w,0,0.4],[e*w,0,-d],[e*w,9.4,-d],[e*w,2.4,0.4],K.shade(wl,0.9),[-e,0,0]);});
for(i=0;i<=n;i++)S.box(-w+o.w*i/n-0.12,1.4,-0.3,-w+o.w*i/n+0.12,T,0,wl,'bt');
S.box(-w-0.4,T-0.7,0,w+0.4,T,0.3,wl,'');
hipRoof(S,-w-1.4,w+1.4,-d-1,1.6,T,T+5.6,5,rc);
[-0.5,0.5].forEach(function(f){gable(S,f*w,T+0.5,6,3.9,1.2,6.4,o.gableCol||'#F4F1E6',rc);S.box(f*w-0.7,T+1.2,1.2,f*w+0.7,T+2.6,1.26,'#3A444C','b');});
S.identity();
};

A.cone=function(ctx,o){
var S=ctx.S,rng=ctx.rng,n=P.lean(ctx)?9:16,R=o.w/2,i,k,dk=ctx.time==='night',c=dk?['#141E30','#1B2740']:o.cols,L=[[1,0],[0.62,0.3],[0.36,0.62],[o.top||0.12,1]],pt=[];
place(ctx,o);
for(k=0;k<4;k++){pt[k]=[];for(i=0;i<n;i++){var t=K.TAU*i/n,f=L[k][0]*R*(k&&k<3?(i%2?0.86:1.1):1)*(0.94+0.12*rng());pt[k].push([Math.sin(t)*f,L[k][1]*o.h*(k===3?0.92+0.12*rng():1)-(k?0:1),Math.cos(t)*f]);}}
for(i=0;i<n;i++){var j=(i+1)%n,m=K.TAU*(i+0.5)/n,v=[Math.sin(m),0.6,Math.cos(m)];for(k=0;k<3;k++)S.quadH(pt[k][i],pt[k][j],pt[k+1][j],pt[k+1][i],K.shade(k?c[1]:c[0],(i%2?0.88:1.06)*(0.96+0.08*rng())),v);S.triH(pt[3][i],pt[3][j],[0,o.h*0.95,0],c[1],[0,1,0]);}
if(o.cloud)for(i=0;i<3;i++){
var cx=(i-1)*R*0.34,cy=o.h*(0.86+0.1*(i%2)),cr=R*(0.34+0.08*(i%2)),cc=dk?'#2E3A58':o.cloud;
for(k=0;k<8;k++){var u0=K.TAU*k/8,u1=K.TAU*(k+1)/8,a0=[cx+Math.sin(u0)*cr,cy,Math.cos(u0)*cr*0.8],a1=[cx+Math.sin(u1)*cr,cy,Math.cos(u1)*cr*0.8];S.triH(a0,a1,[cx,cy+o.h*0.2,0],cc,[Math.sin(u0),1,Math.cos(u0)]);S.triH(a0,a1,[cx,cy-o.h*0.09,0],K.shade(cc,0.95),[Math.sin(u0),-1,Math.cos(u0)]);}
}
S.identity();
};

A.gablehouse=function(ctx,o){
var L=P.lit(ctx),E=L?ctx.E:ctx.S,S=ctx.S,w=o.w/2,d=(o.d||10)/2,h=o.h||6,up=o.rise||w*0.5,c=o.col||'#A9D6A6',rc=o.roof||'#6FA98B',i,k,n=P.lean(ctx)?3:7;
place(ctx,o,E);
S.box(-w,0,-d,w,h,d,c,'bt');S.triH([-w,h,d],[w,h,d],[0,h+up,d],c,[0,0,1]);
[-1,1].forEach(function(e){for(i=0;i<n;i++){var z0= -d-0.6+(2*d+1.8)*i/n,z1= -d-0.6+(2*d+1.8)*(i+1)/n;S.quadH([e*(w+0.9),h-0.4,z0],[e*(w+0.9),h-0.4,z1],[0,h+up+0.1,z1],[0,h+up+0.1,z0],K.shade(rc,(i%2?1:0.9)*(e>0?0.92:1)),[e,1,0]);}});
if(o.board){
S.box(-w*0.82,h*0.34,d,w*0.82,h+up*0.2,d+0.12,'#14171A','b');
for(i=0;i<15;i++){var bx= -w*0.7+(i%5)*w*0.3,by=h*0.42+Math.floor(i/5)*(h*0.66+up*0.2)/3.4;S.quad([bx,by,d+0.16],[bx+w*0.17,by,d+0.16],[bx+w*0.17,by+h*0.13,d+0.16],[bx,by+h*0.13,d+0.16],(i*7)%3?'#F4F1E6':'#F2C230');}
}else for(k=0;k<2;k++)for(i=0;i<3;i++){var x= -w*0.62+i*w*0.62,y=0.9+k*h*0.5;E.quad([x-w*0.2,y,d+0.05],[x+w*0.2,y,d+0.05],[x+w*0.2,y+h*0.3,d+0.05],[x-w*0.2,y+h*0.3,d+0.05],L?'#E8C078':'#3E4A50');}
if(o.stripe)for(i=0;i<o.stripe.length;i++)S.box(-w-0.05,0.2+i*0.42,d,w+0.05,0.62+i*0.42,d+0.2,o.stripe[i],'b');
if(o.verandah){S.box(-w,h*0.5-0.2,d,w,h*0.5,d+2.2,K.shade(c,0.94),'');S.box(-w,h*0.5,d+2.1,w,h*0.5+0.9,d+2.2,'#F4F4F0','b');for(i=0;i<=4;i++)S.box(-w+i*w/2-0.1,0,d+2,-w+i*w/2+0.1,h-0.2,d+2.2,'#F4F4F0','bt');S.quadH([-w-0.5,h-0.4,d+2.8],[w+0.5,h-0.4,d+2.8],[w+0.5,h+0.5,d],[-w-0.5,h+0.5,d],rc,[0,1,1]);}
done(ctx,E);
};

P.lights.twin=function(ctx,o,d){
var S=ctx.S,v0=S.p.length,p=K.polar(o.r,d*RAD),i,w=(o.hw||9)*0.3;
K.floodTower(ctx,d*RAD,o.r,o.h,true,o.hw||9,o.hh||6,P.lean(ctx)?4:6,P.lean(ctx)?3:4,0.8);
for(i=v0;i<S.p.length;i+=3)if(S.p[i+1]<o.h-0.5){S.p[i]=p.x;S.p[i+1]=0;S.p[i+2]=p.z;}
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));
[-w,w].forEach(function(x){S.beam([x,0,0],[x,o.h+0.4,0],0.5,'#B9BFC2');});for(i=1;i<5;i++)S.beam([-w,o.h*i/5,0],[w,o.h*i/5,0],0.26,'#B9BFC2');
S.identity();
};

A.lowclub=function(ctx,o){
var L=P.lit(ctx),E=L?ctx.E:ctx.S,S=ctx.S,w=o.w/2,d=(o.d||11)/2,h=o.h||3.6,c=o.col||'#E9E8E4',rc=o.roof||'#4B4A50',m=o.parts||1,i,n=Math.round(o.w/3);
place(ctx,o,E);
S.box(-w,0,-d,w,h,d,c,'bt');S.box(-w-0.5,0,d,w+0.5,0.5,d+3.4,o.trim||'#B9B2A6','b');
for(i=0;i<n;i++){var x= -w+(i+0.5)*o.w/n;if(o.steps&&Math.abs(x)<3)continue;E.quad([x-1.05,0.95,d+0.05],[x+1.05,0.95,d+0.05],[x+1.05,h-0.5,d+0.05],[x-1.05,h-0.5,d+0.05],L?'#E8C078':i%3?'#46545C':'#54636C');}
for(i=0;i<m;i++){var a= -w+o.w*i/m,b=a+o.w/m,up=(o.rise||2.6)*(m>1&&i%2?1.35:1);hipRoof(S,a-0.7,b+0.7,-d-1.2,d+1.6,h-0.1,h+up,Math.min(4,(b-a)*0.3),i%2?K.shade(rc,1.08):rc);}
if(o.tower){S.box(w-8,h,-d+0.4,w-0.4,h+2.6,d-0.4,c,'b');hipRoof(S,w-9,w+0.6,-d-0.6,d+0.6,h+2.6,h+2.6+o.tower,4.8,rc);}
if(o.steps)for(i=0;i<5;i++)S.box(-3.4,0,d+i*0.8,3.4,1.6-i*0.32,d+(i+1)*0.8,i%2?'#8A4F41':'#9A5B4A','b');
done(ctx,E);
};

P.roofs.scallop=function(ctx,o,a0,a1){
var S=ctx.S,n=o.n||12,U=P.lean(ctx)?4:8,i,j,w=(a1-a0)/n,st=o.steel||'#26282B';
P.ringAll(ctx,S,o.r0,o.y0,o.r1,o.y1,a0,a1,o.col||'#C9CCC4','up');P.ringAll(ctx,S,o.r0,o.y0-0.4,o.r1,o.y1-0.4,a0,a1,o.under||'#A4A69C','down');P.ringAll(ctx,S,o.r1,o.y1-0.9,o.r1,o.y1,a0,a1,o.edge||'#E4E2D6','out');
for(i=0;i<n;i++){
var b=a0+w*i;
for(j=0;j<U;j++){var u=j/U,v=(j+1)/U,yu=o.y0-(o.drop||1.8)*(0.25+0.75*Math.sin(Math.PI*u)),yv=o.y0-(o.drop||1.8)*(0.25+0.75*Math.sin(Math.PI*v));S.quadH(P.at(o.r0,b+w*u,yu),P.at(o.r0,b+w*v,yv),P.at(o.r0,b+w*v,o.y0+0.1),P.at(o.r0,b+w*u,o.y0+0.1),i%2?o.edge||'#E4E2D6':K.shade(o.edge||'#E4E2D6',0.9),P.inward(b+w/2));}
S.beam(P.at(o.r0+0.5,b,o.y0-0.7),P.at(o.r1,b,o.y1-0.7),0.3,st);
if(o.colR){S.beam(P.at(o.colR,b,o.colY),P.at(o.colR,b,o.y0-0.5),0.34,st);S.beam(P.at(o.colR,b,o.y0-2.6),P.at(o.r0+0.8,b,o.y0-0.6),0.22,st);S.beam(P.at(o.colR,b,o.y0-2.6),P.at(o.colR+5,b,o.y0+(o.y1-o.y0)*0.5-0.6),0.22,st);}
}
};

A.airliner=function(ctx,o){
var S=ctx.S,s=o.s||1,n=P.lean(ctx)?5:8,i,k,c=o.col||'#F4F5F6',L=P.lit(ctx),E=L?ctx.E:S,T=[[-19,0.4,4.4],[-13,1.7,3.7],[10,1.9,3.5],[15.5,1.7,3.5],[18.5,0.5,3.1]];
place(ctx,o,E);
function v(t,q){var u=K.TAU*q/n;return[T[t][0]*s,(T[t][2]+Math.cos(u)*T[t][1])*s,Math.sin(u)*T[t][1]*s];}
for(k=0;k+1<T.length;k++)for(i=0;i<n;i++){var m=K.TAU*(i+0.5)/n;S.quadH(v(k,i),v(k,i+1),v(k+1,i+1),v(k+1,i),Math.cos(m)< -0.5?o.belly||'#B9C0C6':c,[0,Math.cos(m),Math.sin(m)]);}
for(i=0;i<(P.lean(ctx)?1:12);i++)E.quad([(-11+i*2)*s,3.9*s,1.88*s],[(-11+i*2+(P.lean(ctx)?22:0.9))*s,3.9*s,1.88*s],[(-11+i*2+(P.lean(ctx)?22:0.9))*s,4.5*s,1.74*s],[(-11+i*2)*s,4.5*s,1.74*s],L?'#FFE2A8':'#3A444C');
[1,-1].forEach(function(z){S.quadH([-18.6*s,4.6*s,z*0.16],[-13.5*s,4.8*s,z*0.16],[-17*s,10.4*s,z*0.1],[-19.6*s,10.4*s,z*0.1],o.tail,[0,0,z]);
S.quadH([-3*s,2.7*s,z*1.4*s],[4*s,2.7*s,z*1.4*s],[-3.5*s,3.6*s,z*15*s],[-5.5*s,3.6*s,z*15*s],'#C9CED2',[0,1,0]);S.quadH([-18*s,4.6*s,0],[-14.6*s,4.6*s,0],[-17.6*s,4.9*s,z*5.4*s],[-19*s,4.9*s,z*5.4*s],'#C9CED2',[0,1,0]);});
S.box(-0.4*s,1.1*s,4*s,3.2*s,2.5*s,5.4*s,K.shade(c,0.86),'');[[-2,1.6],[-2,-1.6],[14,0]].forEach(function(q){S.box((q[0]-0.3)*s,0,(q[1]-0.3)*s,(q[0]+0.3)*s,2*s,(q[1]+0.3)*s,'#4A5258','b');});
done(ctx,E);
};

A.ctower=function(ctx,o){
var L=P.lit(ctx),E=L?ctx.E:ctx.S,S=ctx.S,h=o.h||34,c=o.col||'#D4D6D4';
place(ctx,o,E);
S.box(-2.4,0,-2.4,2.4,h,2.4,c,'b');S.box(-4.4,h,-4.4,4.4,h+1.2,4.4,K.shade(c,0.9),'');E.box(-3.9,h+1.2,-3.9,3.9,h+4,3.9,L?'#E8C078':'#4A6A78','bt');S.box(-4.6,h+4,-4.6,4.6,h+4.8,4.6,c,'');S.beam([0,h+4.8,0],[0,h+11,0],0.3,'#C8342A');
done(ctx,E);
};

A.cranes=function(ctx,o){
var S=ctx.S,h=o.h||60,c=ctx.time==='night'?'#26304A':o.col||'#2E6FB5';
o.a.forEach(function(a,i){
var p=K.polar(o.r,a*RAD),k,w=h*0.2;S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z)+0.3);
[-1,1].forEach(function(x){[-1,1].forEach(function(z){S.beam([x*w,0,z*w*0.6],[x*w,h*0.62,z*w*0.6],h*0.035,c);});S.beam([x*w,h*0.34,-w*0.6],[x*w,h*0.34,w*0.6],h*0.03,c);});
S.box(-w*1.5,h*0.6,-w*0.5,w*1.5,h*0.66,w*0.5,c,'');S.beam([w,h*0.64,0],[w*0.4,h,0],h*0.03,c);S.beam([-w,h*0.64,0],[w*0.4,h,0],h*0.02,c);
k=i%2?1:0;S.beam([w*1.4,h*0.64,0],k?[w*5,h*0.66,0]:[w*3.4,h*1.2,0],h*0.035,c);S.beam([w*0.4,h,0],k?[w*4,h*0.67,0]:[w*2.8,h*1.06,0],h*0.014,c);
});
S.identity();
};

P.roofs.clam=function(ctx,o,a0,a1){
var S=ctx.S,U=P.lean(ctx)?10:24,V=P.lean(ctx)?2:5,i,k,col=o.col||'#DAD7CF',un=P.lit(ctx)?o.glow||'#D9C9A4':o.under||'#C4C2BA',d=o.r1-o.r0,fw=2.6/o.r1/RAD;
function pt(u,v){var e=Math.pow(Math.sin(Math.PI*u),0.62),y=(o.foot||8)+(o.y0-(o.foot||8))*e,b=(o.top-o.y0)*e;return P.at(o.r0+d*(1-e)*0.7+d*(1-(1-e)*0.7)*v,a0+(a1-a0)*u,y+b*Math.sin(Math.PI*Math.min(1,v*0.78+0.02))-(v>0.75?(v-0.75)*4*(o.top-o.y0)*0.5*e:0));}
function dn(q){return[q[0],q[1]-0.6,q[2]];}
for(i=0;i<U;i++)for(k=0;k<V;k++){
var A0=pt(i/U,k/V),B0=pt((i+1)/U,k/V),C0=pt((i+1)/U,(k+1)/V),D0=pt(i/U,(k+1)/V),s=i%2?1:0.95;
S.quadH(A0,B0,C0,D0,K.shade(col,s),[0,1,0]);under(A0,B0,C0,D0,K.shade(un,s));if(!k)S.quadH(dn(A0),dn(B0),B0,A0,'#F4F2EC',P.inward(a0+(a1-a0)*(i+0.5)/U));
}
function under(A1,B1,C1,D1,c){P.sheer(S,function(){S.quadH(dn(A1),dn(B1),dn(C1),dn(D1),c,[0,-1,0]);});}
for(i=1;i<(o.legs||8);i++){var u=i/(o.legs||8),q=pt(u,0.45);if(!P.inSight(a0+(a1-a0)*u))S.beam(P.at(o.legR||o.r1-6,a0+(a1-a0)*u,o.legY||10),dn(q),0.9,'#D9D7D0');}
[-1,0,1].forEach(function(f){var m=(a0+a1)/2+f*9,h=o.top+(f?12:22),e;for(e= -1;e<2;e+=2)S.quadH(P.at(o.r1-3,m+e*fw,o.top-8),P.at(o.r1+5,m+e*fw,0),P.at(o.r1+3,m+e*fw*0.4,h),P.at(o.r1-1,m+e*fw*0.4,h),'#F2F1EC',[Math.cos(m*RAD)*e,0,Math.sin(m*RAD)*e]);S.quadH(P.at(o.r1-3,m-fw,o.top-8),P.at(o.r1-3,m+fw,o.top-8),P.at(o.r1-1,m+fw*0.4,h),P.at(o.r1-1,m-fw*0.4,h),'#FAF9F5',P.inward(m));});
};

A.glasstowers=function(ctx,o){
var S=ctx.S,E=ctx.E,nt=ctx.time==='night',i,k,j;
for(i=0;i<o.a.length;i++){
var p=K.polar(o.r*(1+(i%3)*0.06),o.a[i]*RAD),w=(o.w||30)/2,h=o.h[i%o.h.length],c=nt?'#22304A':o.cols[i%o.cols.length],s=(o.slant||[1])[i%(o.slant||[1]).length],y0=h-(s<0?h*0.16:0),y1=h-(s>0?h*0.16:0),yaw=K.yawToCenter(p.x,p.z);
S.frame(p.x,0,p.z,yaw);S.quad([-w,0,w],[w,0,w],[w,y1,w],[-w,y0,w],c);S.quadH([-w,y0,w],[w,y1,w],[w,y1,-w],[-w,y0,-w],K.shade(c,1.2),[0,1,0]);
S.quadH([-w,0,w],[-w,0,-w],[-w,y0,-w],[-w,y0,w],K.shade(c,0.8),[-1,0,0]);S.quadH([w,0,w],[w,0,-w],[w,y1,-w],[w,y1,w],K.shade(c,0.86),[1,0,0]);
for(k=1;k<(P.lean(ctx)?5:11);k++){var y=h*0.82*k/(P.lean(ctx)?5:11);S.quad([-w,y,w+0.1],[w,y,w+0.1],[w,y+0.9,w+0.1],[-w,y+0.9,w+0.1],K.shade(c,1.25));}
if(P.lit(ctx)&& !P.lean(ctx)){E.frame(p.x,0,p.z,yaw);for(k=0;k<10;k++)for(j=0;j<4;j++)if(K.hash(i*7+j,k*3+i,5)<0.45)E.quad([-w+1+j*w/2,h*0.08*k+3,w+0.2],[-w+w*0.4+j*w/2,h*0.08*k+3,w+0.2],[-w+w*0.4+j*w/2,h*0.08*k+5.4,w+0.2],[-w+1+j*w/2,h*0.08*k+5.4,w+0.2],'#E8C890');E.identity();}
}
S.identity();
};

A.rail=function(ctx,o){
var S=ctx.S,p=K.polar(o.d,o.a*RAD),l=(o.len||300)/2,h=o.h||1.3,c=o.col||'#F4F4F2',st=P.lean(ctx)?18:7,x;
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));S.box(-l,h-0.16,-0.12,l,h,0.12,c,'');
for(x= -l;x<=l;x+=st)S.box(x-0.07,0,-0.45,x+0.07,h-0.1,-0.31,c,'bt');
S.identity();
};

A.boundwall=function(ctx,o){
var S=ctx.S,r=o.r,h=o.h||2.4,c=o.col||'#E9E4DA';
P.ring(ctx,S,r,0,r,h,o.a[0],o.a[1],c,'in');P.ring(ctx,S,r,h,r+0.5,h,o.a[0],o.a[1],K.shade(c,1.06),'up');P.ring(ctx,S,r+0.5,0,r+0.5,h,o.a[0],o.a[1],K.shade(c,0.8),'out');
};


A.games=function(ctx,o){
var S=ctx.S,rng=ctx.rng,low=P.lean(ctx),near,skin=['#8D5A3B','#A86F4C','#6E4630','#9A6644'];
function man(p,yaw,x,z,shirt){
var c=Math.cos(yaw),s=Math.sin(yaw),w='#F1EEE4';
S.frame(p.x+x*c+z*s,0,p.z-x*s+z*c,yaw+rng()*K.TAU);
S.box(-0.2,0,-0.1,0.2,0.86,0.1,w,'bt');S.box(-0.25,0.86,-0.14,0.25,1.48,0.14,shirt,'b');S.box(-0.11,1.5,-0.11,0.11,1.76,0.11,skin[Math.floor(rng()*4)],'b','#241E1A');
if(!low&&near){S.beam([0.28,1.4,0],[0.36,0.86,0.2],0.1,shirt);S.beam([-0.28,1.4,0],[-0.36,0.86,0.2],0.1,shirt);}
}
o.at.forEach(function(g,i){
var p=K.polar(g[1],g[0]*RAD),yaw=(g[2]||0)*RAD,T=o.sides[i%o.sides.length],F=[[9,4],[-10,1],[12,-7],[-7,-15],[5,17],[-13,12],[16,8]];
near=g[1]<108;S.frame(p.x,0,p.z,yaw);
S.quadH([-1.5,0.05,-11.5],[1.5,0.05,-11.5],[1.5,0.05,11.5],[-1.5,0.05,11.5],o.strip||'#CDAE84',[0,1,0]);
[-10,10].forEach(function(z){S.box(-0.12,0,z-0.03,0.12,0.72,z+0.03,'#E8E0C8','b');});
man(p,yaw,0.4,9,T[0]);man(p,yaw,-0.6,-9.4,T[0]);man(p,yaw,0.6,-12.4,T[1]);man(p,yaw,0,12,T[1]);man(p,yaw,1.2,-11,'#F4F1EA');
for(var k=0;k<(low?4:7);k++)man(p,yaw,F[k][0],F[k][1],T[1]);
});
(o.bunches||[]).forEach(function(g){
var p=K.polar(g[1],g[0]*RAD),i;S.frame(p.x,0,p.z,(g[3]||0)*RAD);
for(i=0;i<g[2];i++){var x=(i-(g[2]-1)/2)*4.2;S.quadH([x-1.4,0.05,-11],[x+1.4,0.05,-11],[x+1.4,0.05,11],[x-1.4,0.05,11],K.shade(o.strip||'#CDAE84',i%2?1:0.94),[0,1,0]);}
});
S.identity();
};

A.clockspire=function(ctx,o){
var S=ctx.S,h=o.h,w=(o.w||9)/2,c=o.col||'#C9B79A',d=o.dark||'#5A5044',n=8,i,k,y0=0,st=[[1.25,0.2],[1,0.4],[0.92,0.58],[0.86,0.72]],face=ctx.time==='night'?'#FFE9B0':'#F6F2E4';
place(ctx,o,ctx.E);
for(i=0;i<st.length;i++){
var q=st[i][0]*w,y1=st[i][1]*h;
S.box(-q,y0,-q,q,y1,q,i%2?K.shade(c,0.95):c,'bt');S.box(-q-0.35,y1-0.7,-q-0.35,q+0.35,y1,q+0.35,K.shade(c,1.1),'');
for(k= -1;i<3&&k<2;k++)S.panel(k*q*0.5,(y0+y1)/2,q,q*0.26,(y1-y0)*0.62,0,d,0.06);
y0=y1;
}
var q4=st[3][0]*w,cy=h*0.655,R=q4*0.66;
[[0,1],[1,0],[-1,0]].forEach(function(f){
function pt(x,y,out){return f[1]?[x,cy+y,q4+out]:[f[0]*(q4+out),cy+y,-f[0]*x];}
for(k=0;k<n*2;k++){var t0=K.TAU*k/(n*2),t1=K.TAU*(k+1)/(n*2);(ctx.time==='night'?ctx.E:S).triH(pt(0,0,0.1),pt(Math.cos(t0)*R,Math.sin(t0)*R,0.1),pt(Math.cos(t1)*R,Math.sin(t1)*R,0.1),face,[f[0],0,f[1]]);}
S.beam(pt(0,0,0.2),pt(-R*0.5,R*0.36,0.2),0.34,'#2A2622');S.beam(pt(0,0,0.2),pt(R*0.74,R*0.44,0.2),0.24,'#2A2622');
});
for(i=0;i<n;i++){
var a0=K.TAU*(i+0.5)/n,a1=K.TAU*(i+1.5)/n,r=w*0.8,X0=Math.sin(a0),Z0=Math.cos(a0),X1=Math.sin(a1),Z1=Math.cos(a1),v=[X0+X1,0.3,Z0+Z1],b0=h*0.72,b1=h*0.83;
S.quadH([X0*r,b0,Z0*r],[X1*r,b0,Z1*r],[X1*r,b1,Z1*r],[X0*r,b1,Z0*r],d,v);S.beam([X0*r,b0,Z0*r],[X0*r,b1,Z0*r],w*0.2,c);
S.quadH([X0*r*1.16,b1,Z0*r*1.16],[X1*r*1.16,b1,Z1*r*1.16],[X1*r*0.72,h*0.86,Z1*r*0.72],[X0*r*0.72,h*0.86,Z0*r*0.72],K.shade(c,1.06),v);
S.triH([X0*r*0.72,h*0.86,Z0*r*0.72],[X1*r*0.72,h*0.86,Z1*r*0.72],[0,h,0],K.shade(c,i%2?0.9:1),v);
}
[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(function(s){var x=s[0]*q4*0.94,z=s[1]*q4*0.94;S.box(x-0.5,h*0.72,z-0.5,x+0.5,h*0.78,z+0.5,c,'bt');spike(S,x,h*0.78,z,0.7,h*0.07,K.shade(c,0.94));});
done(ctx,ctx.E);
};

function spike(S,x,y,z,w,h,c){
[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]].forEach(function(e,i){S.triH([x+e[0]*w,y,z+e[1]*w],[x+e[2]*w,y,z+e[3]*w],[x,y+h,z],i%2?K.shade(c,0.88):c,[e[0]+e[2],0.5,e[1]+e[3]]);});
}

A.courthouse=function(ctx,o){
var S=ctx.S,w=o.w/2,d=(o.d||16)/2,h=o.h||17,c=o.col||'#B9A183',rf=o.roof||'#A4523A',m=o.w*0.11,i,f,n=Math.max(2,Math.round(w/(P.lean(ctx)?7:4.5))),T=o.top||40;
place(ctx,o);
S.box(-w,0,-d,w,h,d,c,'bt');hipRoof(S,-w-0.6,w+0.6,-d-0.6,d+0.6,h,h+d*1.05,d*0.8,rf);
[-1,1].forEach(function(s){
for(i=0;i<n;i++){
var x=s*(m+1.5+(w-m-2)*(i+0.5)/n);
for(f=0;f<3;f++)S.panel(x,h*(0.17+f*0.31),d,(w-m)/n*0.5,h*0.2,0,'#4A4038',0.06);
S.box(x+s*(w-m)/n*0.5-0.35,0,d,x+s*(w-m)/n*0.5+0.35,h+1.2,d+0.7,K.shade(c,1.1),'b');spike(S,x+s*(w-m)/n*0.5,h+1.2,d+0.35,0.5,2.2,K.shade(c,1.1));
}
S.box(s*w-2.2,0,d-2.6,s*w+2.2,h+4,d+1.8,K.shade(c,1.04),'bt');spike(S,s*w,h+4,d-0.4,2.8,8,rf);
});
S.box(-m,0,-d,m,h*1.5,d+2,K.shade(c,1.05),'bt');S.panel(0,h*0.3,d+2,m*1.1,h*0.5,0,'#3E362F',0.06);S.panel(0,h*1.02,d+2,m*1.2,h*0.42,0,'#4A4038',0.06);
S.push(new THREE.Matrix4().makeTranslation(0,0,1));spike(S,0,h*1.5,0,m+0.8,T-h*1.5,K.shade(rf,0.82));S.pop();
[-1,1].forEach(function(s){spike(S,s*m,h*1.5,d+1.6,0.9,5.5,K.shade(c,1.1));});
S.identity();
};

A.gatearch=function(ctx,o){
var S=ctx.S,w=(o.w||6)/2,h=o.h||3.4,c=o.col||'#2F6B57',b=o.brick||'#7A3B32',n=P.lean(ctx)?8:14,i,t,u;
place(ctx,o);
[-1,1].forEach(function(s){
var x=s*(w+0.7);S.box(x-0.7,0,-0.7,x+0.7,h,0.7,b,'b');S.box(x-0.95,h,-0.95,x+0.95,h+0.4,0.95,K.shade(b,1.2),'');S.box(x-0.95,0,-0.95,x+0.95,0.5,0.95,K.shade(b,0.85),'b');spike(S,x,h+0.4,0,0.8,0.9,K.shade(b,1.1));
for(i=0;i<2;i++)S.beam([s*0.1,0.4+i*1.5,0],[s*w,0.4+i*1.5,0],0.09,'#23282A');
for(i=0;i<6;i++)S.beam([s*(0.15+(w-0.3)*i/5),0.1,0],[s*(0.15+(w-0.3)*i/5),2.3,0],0.07,'#23282A');
});
function pt(q,R){var a=Math.PI*q;return[-Math.cos(a)*(w+0.7)*R,h+0.6+Math.sin(a)*(w+0.7)*0.8*R,0];}
for(i=0;i<n;i++){
t=i/n;u=(i+1)/n;
S.quadH(pt(t,0.84),pt(u,0.84),pt(u,1.08),pt(t,1.08),i%2?c:K.shade(c,1.12),[0,0,1]);S.quadH(pt(t,0.84),pt(u,0.84),pt(u,1.08),pt(t,1.08),K.shade(c,0.9),[0,0,-1]);
S.beam(pt(t,1.08),pt(u,1.08),0.16,K.shade(c,1.25));S.beam(pt(t,0.84),pt(u,0.84),0.16,K.shade(c,1.25));
}
S.identity();
};

A.radiomast=function(ctx,o){
var S=ctx.S,w=(o.w||2.4)/2,h=o.h,n=o.n||9,c=o.cols||['#D8342C','#F4F1EA'],i,k,q=[[0,1],[0.87,-0.5],[-0.87,-0.5]],t=P.lean(ctx)?0.34:0.26;
place(ctx,o,ctx.E);
for(i=0;i<n;i++){
var y0=h*i/n,y1=h*(i+1)/n,col=c[i%c.length],z=P.lean(ctx)?1:2,j;
for(k=0;k<3;k++){
var a=q[k],b=q[(k+1)%3];
S.beam([a[0]*w,y0,a[1]*w],[a[0]*w,y1,a[1]*w],t,col);
for(j=0;j<z;j++){var u0=y0+(y1-y0)*j/z,u1=y0+(y1-y0)*(j+1)/z;S.beam([(j%2?b:a)[0]*w,u0,(j%2?b:a)[1]*w],[(j%2?a:b)[0]*w,u1,(j%2?a:b)[1]*w],t*0.62,col);}
}
}
S.beam([0,h,0],[0,h+6,0],0.2,c[0]);(ctx.time==='day'?S:ctx.E).box(-0.45,h+5.6,-0.45,0.45,h+6.4,0.45,'#FF3B2E','');
for(k=0;o.wires&&k<3;k++)[0.55,0.95].forEach(function(f){S.beam([q[k][0]*w,h*f,q[k][1]*w],[q[k][0]*o.wires*(0.6+f*0.4),0,q[k][1]*o.wires*(0.6+f*0.4)],0.07,'#8C9298');});
done(ctx,ctx.E);
};

A.balconies=function(ctx,o,seats){
var S=ctx.S,w=o.w/2,d=(o.d||8)/2,fh=o.fh||3.4,n=o.floors||2,c=o.col||'#ECEBE6',h=n*fh,b=P.lean(ctx)?6:4,m=Math.max(2,Math.round(o.w/b)),i,f,p=place(ctx,o),yaw=K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD;
S.box(-w,0,-d,w,h,d-1.8,c,'b');S.quadH([-w,0,d-1.74],[w,0,d-1.74],[w,h,d-1.74],[-w,h,d-1.74],o.open||'#23262A',[0,0,1]);
for(f=0;f<=n;f++)S.box(-w,f*fh-0.16,d-1.8,w,f*fh+0.16,d,f===n&&o.edge?o.edge:c,f?'':'b');
for(i=0;i<=m;i++)S.box(-w+o.w*i/m-0.18,0,d-0.36,-w+o.w*i/m+0.18,h,d,c,'bt');
for(f=1;f<n;f++)S.box(-w,f*fh+0.16,d-0.12,w,f*fh+0.95,d-0.02,o.rail||K.shade(c,0.94),'b');
if(o.edge)S.box(-w-0.5,h+0.16,-d-0.5,w+0.5,h+0.6,d+0.5,o.edge,'b');else S.box(-w,h+0.16,d-0.2,w,h+0.8,d,c,'b');
for(i=0;i<(o.tanks||0);i++){var x= -w+o.w*(i+0.7)/(o.tanks+0.4);S.box(x-0.9,h,-1.2,x+0.9,h+0.7,0.6,'#A9A59C','b');S.cyl(x,h+0.7,-0.3,0.95,0.85,1.7,8,o.tank||'#1E2226',true,false);}
S.identity();
for(f=0;seats&&f<n;f++)for(i=0;i<o.w/1.3;i++)if(ctx.rng()<0.4){var lx= -w+1+i*1.3,lz=d-0.8;seats[0].push({x:p.x+lx*Math.cos(yaw)+lz*Math.sin(yaw),y:f*fh+0.1,z:p.z-lx*Math.sin(yaw)+lz*Math.cos(yaw),yaw:K.yawToCenter(p.x,p.z)});}
};

A.netcage=function(ctx,o){
var S=ctx.S,n=o.n||2,lw=3.4,l=(o.l||18)/2,h=o.h||3.2,c=o.col||'#2E6A4A',i,k,m=P.lean(ctx)?5:9;
place(ctx,o);
for(i=0;i<=n;i++){
var x=(i-n/2)*lw;for(k=0;k<=4;k++)S.beam([x,0,-l+l*k/2],[x,h,-l+l*k/2],0.12,'#D9DBDE');S.beam([x,h,-l],[x,h,l],0.12,'#D9DBDE');
for(k=0;k<=m;k++)S.beam([x,h*0.02,-l+2*l*k/m],[x,h,-l+2*l*((k+0.5)%(m+1))/m],0.05,c);for(k=1;k<4;k++)S.beam([x,h*k/4,-l],[x,h*k/4,l],0.05,c);
if(i<n)S.quadH([x+0.7,0.05,-l],[x+lw-0.7,0.05,-l],[x+lw-0.7,0.05,l],[x+0.7,0.05,l],o.mat||'#3E8A58',[0,1,0]);
}
for(k=0;k<=4;k++)S.beam([-n/2*lw,h,-l+l*k/2],[n/2*lw,h,-l+l*k/2],0.1,'#D9DBDE');
S.identity();
};

A.lamppole=function(ctx,o){
var S=ctx.S,h=o.h||30,i;place(ctx,o,ctx.E);
S.cyl(0,0,0,0.5,0.22,h,8,o.col||'#B9BEC2',false,false);S.cyl(0,h-0.6,0,1.9,1.9,0.35,10,'#8E959A',true,true);
for(i=0;i<8;i++){var t=K.TAU*i/8,x=Math.sin(t)*2.1,z=Math.cos(t)*2.1;(ctx.time==='day'?S:ctx.E).box(x-0.4,h-1,z-0.4,x+0.4,h-0.2,z+0.4,ctx.time==='day'?'#E6E8EA':'#FFF3D0','');}
done(ctx,ctx.E);
};

function sit(seats,p,yaw,x,y,z){if(seats)seats[0].push({x:p.x+x*Math.cos(yaw)+z*Math.sin(yaw),y:y,z:p.z-x*Math.sin(yaw)+z*Math.cos(yaw),yaw:K.yawToCenter(p.x,p.z)});}

A.path=function(ctx,o){
P.ringAll(ctx,ctx.S,o.r0,0.05,o.r1,0.05,o.a[0],o.a[1],o.col||'#A5523D','up');
if(o.line){P.ringAll(ctx,ctx.S,o.r0-0.25,0.07,o.r0,0.07,o.a[0],o.a[1],o.line,'up');P.ringAll(ctx,ctx.S,o.r1,0.07,o.r1+0.25,0.07,o.a[0],o.a[1],o.line,'up');}
};

A.flagpole=function(ctx,o){
var S=ctx.S,h=o.h||12,f=o.flag||['#F4F1EA'];place(ctx,o);
S.cyl(0,0,0,0.16,0.09,h,6,o.col||'#F4F4F0',true,false);
f.forEach(function(c,i){var y=h-0.5-i*1.6/f.length;[1,-1].forEach(function(z){S.quadH([0.1,y-1.6/f.length,0],[2.6,y-1.6/f.length-0.35,0.2],[2.6,y-0.35,0.2],[0.1,y,0],c,[0,0,z]);});});
S.identity();
};

A.verandaclub=function(ctx,o,seats){
var L=P.lit(ctx),E=L?ctx.E:ctx.S,S=ctx.S,low=P.lean(ctx),w=o.w/2,d=(o.d||10)/2,h=o.h||3.5,rf=o.roof||'#9E4433',tm=o.timber||'#3A2A20',c=o.col||'#E4D6BE',n=Math.round(o.w/(low?4.4:2.9)),i,k,x,g=o.w/n;
var p=place(ctx,o,E),yaw=K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD,up=o.rise||3.2,z=d-0.2;
S.box(-w,0,-d,w,h,d-3,c,'b');S.box(-w-0.5,0,d-3,w+0.5,0.45,d+0.7,'#A5523D','b');
for(i=0;i<n;i++){
x= -w+(i+0.5)*g;E.quad([x-g*0.3,i%3===1?0.5:1.2,d-2.94],[x+g*0.3,i%3===1?0.5:1.2,d-2.94],[x+g*0.3,h-0.7,d-2.94],[x-g*0.3,h-0.7,d-2.94],L?'#F0C478':'#3C3A36');
if(!low){S.box(x-0.3,0.45,d-1.9,x+0.3,0.95,d-1.4,'#6A4A33','b');S.box(x-0.3,0.95,d-1.95,x+0.3,1.5,d-1.85,'#6A4A33','b');}
if(ctx.rng()<0.6)sit(seats,p,yaw,x,0.5,d-1.5);

for(k=0;k<(low?1:2);k++){var a=x-g/2+g*k/(low?1:2),b=a+g/(low?1:2);S.beam([a,h-1,z],[b,h-0.15,z],0.08,tm);S.beam([a,h-0.15,z],[b,h-1,z],0.08,tm);if(i%4!==2){S.beam([a,0.5,z],[b,1.2,z],0.07,tm);S.beam([a,1.2,z],[b,0.5,z],0.07,tm);}}
if(i%4!==2)S.box(x-g/2,1.2,z-0.07,x+g/2,1.32,z+0.07,tm,'b');
}
for(i=0;i<=n;i++){x= -w+i*g;S.box(x-0.16,0.45,z-0.16,x+0.16,h,z+0.16,tm,'bt');}
S.box(-w,h-1.12,z-0.08,w,h-1,z+0.08,tm,'');
S.quadH([-w-1,h-0.15,d+1],[w+1,h-0.15,d+1],[w-1.5,h+up,-0.6],[-w+1.5,h+up,-0.6],rf,[0,1,1]);S.quadH([-w-1,h-0.15,-d-0.8],[w+1,h-0.15,-d-0.8],[w-1.5,h+up,-0.6],[-w+1.5,h+up,-0.6],K.shade(rf,0.84),[0,1,-1]);
[-1,1].forEach(function(e){S.triH([e*(w+1),h-0.15,-d-0.8],[e*(w+1),h-0.15,d+1],[e*(w-1.5),h+up,-0.6],K.shade(rf,0.92),[e,0.6,0]);});
S.quad([-w-1,h-0.35,d+1.02],[w+1,h-0.35,d+1.02],[w+1,h-0.1,d+1.02],[-w-1,h-0.1,d+1.02],K.shade(rf,0.7));
(o.gables||[]).forEach(function(q){gable(S,q*w,h+0.1,5.4,2.9,d+0.6,4.6,o.face||'#EDE3CF',K.shade(rf,1.08));S.quad([q*w-0.5,h+0.6,d+0.64],[q*w+0.5,h+0.6,d+0.64],[q*w+0.5,h+1.7,d+0.64],[q*w-0.5,h+1.7,d+0.64],tm);});
done(ctx,E);
};

A.bandhouse=function(ctx,o){
var L=P.lit(ctx),E=L?ctx.E:ctx.S,S=ctx.S,w=o.w/2,d=(o.d||12)/2,fh=o.fh||3.5,n=o.floors||2,h=n*fh,c=o.col||'#E3D6B8',rf=o.roof||'#4A4642',i,f,m=Math.max(2,Math.round(o.w/(P.lean(ctx)?5:3.2)));
place(ctx,o,E);S.box(-w,0,-d,w,h,d,c,'bt');
for(f=0;f<n;f++){
var y=f*fh+1,z=d+0.05,T=y+fh*0.52;
if(o.bands)E.quad([-w+0.8,y,z],[w-0.8,y,z],[w-0.8,T,z],[-w+0.8,T,z],L?'#E8C078':'#46525A');
for(i=0;i<m;i++){var x= -w+(i+0.5)*o.w/m;if(!o.bands){S.quad([x-0.85,y-0.15,z-0.02],[x+0.85,y-0.15,z-0.02],[x+0.85,T+0.15,z-0.02],[x-0.85,T+0.15,z-0.02],o.trim||'#F4F1EA');E.quad([x-0.65,y,z],[x+0.65,y,z],[x+0.65,T,z],[x-0.65,T,z],L?'#E8C078':'#3E474C');}else if(i)S.box(x-o.w/m/2-0.1,y,d,x-o.w/m/2+0.1,T,d+0.14,c,'bt');}
if(f)S.box(-w-0.15,f*fh-0.14,d,w+0.15,f*fh+0.14,d+0.3,o.trim||K.shade(c,0.86),'');
}
hipRoof(S,-w-0.9,w+0.9,-d-0.9,d+0.9,h-0.1,h+(o.rise||3.4),Math.min(w*0.8,d*1.1),rf);
if(o.point){S.box(-1.7,h+1,d-3.2,1.7,h+4.2,d+0.3,c,'b');spike(S,0,h+4.1,d-1.45,2.2,o.point,rf);}
done(ctx,E);
};

A.hotel=function(ctx,o){
var S=ctx.S,E=ctx.E,L=P.lit(ctx),low=P.lean(ctx),p=P.along(o.a,o.d,o.from||0),w=o.w/2,h=o.h,n=Math.round(h/3.6),m=Math.max(3,Math.round(o.w/(low?9:4.6))),i,f,c=ctx.time==='night'?K.shade(o.col||'#E6DFCC',0.5):o.col||'#E6DFCC',gl=ctx.time==='night'?'#1A2230':o.glass||'#5E6C74';
S.frame(p.x,0,p.z,p.yaw+(o.turn||0)*RAD);E.frame(p.x,0,p.z,p.yaw+(o.turn||0)*RAD);
S.box(-w,0,-16,w,h,0,o.gold?gl:c,'b');
for(f=0;f<n;f++){
var y=f*h/n+0.9,T=y+h/n-1.5;
if(o.gold){if(f%3===0)S.quad([-w,y-0.9,0.3],[w,y-0.9,0.3],[w,y-0.3,0.3],[-w,y-0.3,0.3],o.gold);}else S.quad([-w+1,y,0.3],[w-1,y,0.3],[w-1,T,0.3],[-w+1,T,0.3],gl);
for(i=0;L&&i<m;i++)if(K.hash(p.x+i*2.3,p.z+f*3.1,5)<(low?0.3:0.45)){var q= -w+1.4+(o.w-2.8)*i/m;E.quad([q,y,0.5],[q+(o.w-2.8)/m*0.7,y,0.5],[q+(o.w-2.8)/m*0.7,T,0.5],[q,T,0.5],i%3?'#F2C67C':'#FFE6B4');}
}
for(i=0;i<=m;i++){var x= -w+o.w*i/m;if(o.gold?i%3===0: !low||i%2===0)S.box(x-0.28,0,0,x+0.28,h,0.7,o.gold||K.shade(c,1.05),'bt');}
if(o.arches){
var g=o.w/o.arches,H=g*0.95;S.box(-w-0.6,h,-16.5,w+0.6,h+H+1.6,0.6,c,'b');
for(i=0;i<o.arches;i++){var X= -w+(i+0.5)*g,R=g*0.36,u=low?4:8,k;(L?E:S).quad([X-R,h+0.5,1],[X+R,h+0.5,1],[X+R,h+H-R,1],[X-R,h+H-R,1],L?'#FFDFA0':'#4E565C');for(k=0;k<u;k++){var t0=Math.PI*k/u,t1=Math.PI*(k+1)/u;(L?E:S).tri([X,h+H-R,1],[X+Math.cos(t0)*R,h+H-R+Math.sin(t0)*R,1],[X+Math.cos(t1)*R,h+H-R+Math.sin(t1)*R,1],L?'#FFDFA0':'#4E565C');}}
}else S.box(-w*0.5,h,-12,w*0.3,h+4,-3,K.shade(o.gold?gl:c,1.2),'b');
S.identity();E.identity();
};

A.pool=function(ctx,o){
var S=ctx.S,w=o.w/2,l=o.l/2,v=o.rise||0,i,c=ctx.time==='night'?'#2E7F9A':o.col||'#4FC0DC',n=o.lanes||0;
place(ctx,o);S.box(-w-4,0,-l-4,w+4,0.16+v,l+4,o.deck||'#D9D2C2','b');S.quadH([-w,0.2+v,-l],[w,0.2+v,-l],[w,0.2+v,l],[-w,0.2+v,l],c,[0,1,0]);
for(i=1;i<n;i++){var z= -l+o.l*i/n;S.quadH([-w+1,0.23+v,z-0.14],[w-1,0.23+v,z-0.14],[w-1,0.23+v,z+0.14],[-w+1,0.23+v,z+0.14],'#E9F4F6',[0,1,0]);}
for(i=0;i<(o.rocks||0);i++){var t=K.TAU*i/o.rocks;S.cyl(Math.cos(t)*(w+0.4),0.1+v,Math.sin(t)*(l+0.4),0.9,0.5,0.7,5,i%2?'#8E8A80':'#A39E92',true,false);}
(o.shades||[]).forEach(function(u,k){var x= -w+(k+0.5)*o.w/o.shades.length;S.box(x-0.06,0.16+v,-l-2.02,x+0.06,2.6+v,-l-1.9,'#D9DBDE','b');spike(S,x,2.3+v,-l-1.96,1.9,0.9,u);});
if(v){S.box(-w+1,v,l+0.6,-w+1.5,v+2.1,l+1,'#EFEDE6','b');S.box(-w+0.9,v+2.1,l-2.6,-w+1.6,v+2.25,l+1.2,'#F2C230','');for(i=0;i<6;i++)S.box(-w-3.9+i*(o.w+7.7)/5,v+0.16,l+3.8,-w-3.8+i*(o.w+7.7)/5,v+1.1,l+3.9,'#EFEDE6','b');S.box(-w-3.9,v+1.05,l+3.8,w+3.9,v+1.13,l+3.9,'#EFEDE6','');}
S.identity();
};

A.bowclub=function(ctx,o,seats){
var L=P.lit(ctx),E=L?ctx.E:ctx.S,S=ctx.S,low=P.lean(ctx),w=o.w/2,d=(o.d||12)/2,c=o.col||'#EFEDE6',rf=o.roof||'#B9BBB8',up=o.rise||3.4,n=low?8:16,m=Math.round(o.w/(low?5:3.2)),i,h=7.2,p=place(ctx,o,E),yaw=K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD;
S.box(-w,0,-d,w,h,d-2.4,c,'bt');S.box(-w,3.3,d-2.4,w,3.65,d,c,'');S.box(-w,0,d-2.4,w,0.35,d+0.5,'#B9B2A4','b');
E.quad([-w+0.6,0.6,d-2.34],[w-0.6,0.6,d-2.34],[w-0.6,2.9,d-2.34],[-w+0.6,2.9,d-2.34],L?'#FFD890':'#59645F');E.quad([-w+0.6,4.2,d-2.34],[w-0.6,4.2,d-2.34],[w-0.6,6.6,d-2.34],[-w+0.6,6.6,d-2.34],L?'#F6C878':'#4E5A5C');
for(i=0;i<=m;i++){var x= -w+o.w*i/m;S.box(x-0.15,0.35,d-0.3,x+0.15,h,d,c,'bt');}
S.box(-w,4.5,d-0.16,w,4.62,d-0.04,'#2E5B3C','');if(!low)S.box(-w,4.05,d-0.14,w,4.14,d-0.06,'#2E5B3C','');
for(i=0;i<n;i++){
var a= -1+2*i/n,b= -1+2*(i+1)/n,W=w+1.4,ya=h+up*(1-a*a),yb=h+up*(1-b*b);
S.quadH([a*W,ya,d+1.4],[b*W,yb,d+1.4],[b*W,yb,-d-0.6],[a*W,ya,-d-0.6],i%2?rf:K.shade(rf,0.95),[a+b,4,0]);S.quad([a*W,ya-0.45,d+1.42],[b*W,yb-0.45,d+1.42],[b*W,yb,d+1.42],[a*W,ya,d+1.42],K.shade(rf,1.18));
S.quadH([a*w,h-0.05,d-0.9],[b*w,h-0.05,d-0.9],[b*w,yb-0.3,d-0.9],[a*w,ya-0.3,d-0.9],K.shade(c,0.93),[0,0,1]);
}
for(i=0;i<o.w/1.4;i++){if(ctx.rng()<0.5)sit(seats,p,yaw,-w+1+i*1.4,3.7,d-0.9);if(ctx.rng()<0.3)sit(seats,p,yaw,-w+1+i*1.4,0.4,d-0.9);}
done(ctx,E);
};

A.scorebox=function(ctx,o,seats){
var L=P.lit(ctx),E=L?ctx.E:ctx.S,S=ctx.S,w=o.w/2,d=(o.d||7)/2,h=o.h||6.4,c=o.col||'#EFEDE6',i,p=place(ctx,o,E),yaw=K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD;
S.box(-w,0,-d,w,h,d,c,'b');E.quad([-w+1.1,3.5,d+0.05],[w-1.1,3.5,d+0.05],[w-1.1,5.3,d+0.05],[-w+1.1,5.3,d+0.05],L?'#E8C078':'#15181C');S.box(-w+0.8,5.3,d,w-0.8,5.5,d+0.8,c,'b');
S.quad([-0.6,0.1,d+0.05],[0.6,0.1,d+0.05],[0.6,2.3,d+0.05],[-0.6,2.3,d+0.05],o.rail||'#2E5B3C');
[[-w,d-0.1,w,d],[-w,-d,-w+0.1,d],[w-0.1,-d,w,d]].forEach(function(q){S.box(q[0],h+0.9,q[1],q[2],h+1.02,q[3],o.rail||'#2E5B3C','');});for(i=0;i<=4;i++)S.box(-w+(o.w-0.1)*i/4,h,d-0.1,-w+(o.w-0.1)*i/4+0.1,h+0.95,d,o.rail||'#2E5B3C','b');
for(i=0;i<o.w/1.2;i++)if(ctx.rng()<0.75)sit(seats,p,yaw,-w+0.8+i*1.2,h+0.05,d-0.8);
done(ctx,E);
};

A.balconyclub=function(ctx,o,seats){
var L=P.lit(ctx),E=L?ctx.E:ctx.S,S=ctx.S,low=P.lean(ctx),w=o.w/2,d=(o.d||11)/2,c=o.col||'#C9C4B8',st=o.steel||'#8E9296',n=Math.round(o.w/4.2),i,x,p=place(ctx,o,E),yaw=K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD;
S.box(-w,0,-d,w,6.6,d-3,c,'bt');S.box(-w,3.1,d-3,w,3.45,d+0.2,K.shade(c,0.9),'');
for(i=0;i<n;i++){x= -w+(i+0.5)*o.w/n;E.quad([x-1.6,0.2,d-2.94],[x+1.6,0.2,d-2.94],[x+1.6,2.7,d-2.94],[x-1.6,2.7,d-2.94],L?'#E8C078':i%2?'#4A545A':'#566169');E.quad([x-1.7,3.6,d-2.94],[x+1.7,3.6,d-2.94],[x+1.7,6,d-2.94],[x-1.7,6,d-2.94],L?'#F2CE8A':'#5E6C74');}
for(i=0;i<=n;i++){x= -w+o.w*i/n;S.box(x-0.12,0,d-0.1,x+0.12,7.2,d+0.14,st,'bt');}
for(i=0;i<(low?2:4);i++)S.box(-w,3.7+i*(low?0.6:0.24),d+0.12,w,3.76+i*(low?0.6:0.24),d+0.18,st,'');
S.quadH([-w-1.4,8.1,d+2],[w+1.4,8.1,d+2],[w+1.4,6.7,-d-0.8],[-w-1.4,6.7,-d-0.8],o.roof||'#6B6F73',[0,1,0]);S.quadH([-w-1.4,7.75,d+2],[w+1.4,7.75,d+2],[w+1.4,6.4,-d-0.8],[-w-1.4,6.4,-d-0.8],'#A9A69C',[0,-1,0]);S.quad([-w-1.4,7.75,d+2],[w+1.4,7.75,d+2],[w+1.4,8.15,d+2],[-w-1.4,8.15,d+2],'#D9DBDE');
S.box(w-4.6,3.4,d+0.2,w+0.3,6.9,d+0.5,o.board||'#16305E','b');
for(i=0;i<9;i++)S.box(-w-5.6+i*0.6,i*0.38,d-2.4,-w-5+i*0.6,i*0.38+0.12,d-0.6,st,'');S.beam([-w-5.6,1,d-0.6],[-w,4.5,d-0.6],0.08,st);S.beam([-w-5.6,0.05,d-0.6],[-w,3.4,d-0.6],0.16,st);
for(i=0;i<(o.w-6)/1.4;i++){if(ctx.rng()<0.6)sit(seats,p,yaw,-w+1+i*1.4,3.5,d-0.9);if(ctx.rng()<0.25)sit(seats,p,yaw,-w+1+i*1.4,0.05,d+1.6);}
done(ctx,E);
};

A.thatch=function(ctx,o,seats){
var L=P.lit(ctx),E=L?ctx.E:ctx.S,S=ctx.S,w=o.w/2,d=(o.d||o.w)/2,h=o.h||2.8,up=o.rise||w*0.8,t=o.thatch||'#8C7650',i,n=P.lean(ctx)?8:12,p=place(ctx,o,E),yaw=K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD;
if(o.round){
for(i=0;i<n;i+=2){var q=K.TAU*i/n;S.cyl(Math.cos(q)*w*0.82,0,Math.sin(q)*w*0.82,0.16,0.13,h+0.3,5,'#6A4E36',false,false);}
S.cyl(0,0,0,w*0.42,w*0.42,1.15,n,'#7A5A3E',true,false);S.cyl(0,h-0.35,0,w+0.25,w*1.05,0.45,n,K.shade(t,0.72),false,true);S.cyl(0,h+0.1,0,w*1.05,w*0.5,up*0.56,n,t,false,false);S.cyl(0,h+0.1+up*0.56,0,w*0.5,0.25,up*0.44,n,K.shade(t,1.1),true,false);
if(L)E.cyl(0,h-0.5,0,w*0.4,w*0.4,0.12,8,'#FFD890',false,true);
for(i=0;i<n;i++)if(ctx.rng()<0.7){var v=K.TAU*(i+0.5)/n;sit(seats,p,yaw,Math.cos(v)*w*0.62,0.05,Math.sin(v)*w*0.62);}
}else{
S.box(-w,0,-d,w,h+0.4,d-(o.porch||0),o.col||'#D9CDB4','bt');
for(i=0;i<Math.round(o.w/4);i++){var x= -w+(i+0.5)*4*o.w/(Math.round(o.w/4)*4);E.quad([x-0.9,0.8,d-(o.porch||0)+0.05],[x+0.9,0.8,d-(o.porch||0)+0.05],[x+0.9,2.3,d-(o.porch||0)+0.05],[x-0.9,2.3,d-(o.porch||0)+0.05],L?'#F2C67C':'#3E3A34');if(o.porch)S.cyl(x-2,0,d,0.16,0.13,h,5,'#6A4E36',false,false);}
hipRoof(S,-w-1.1,w+1.1,-d-1.1,d+1.1,h,h+up,Math.min(w*0.6,d*0.9),t);
S.box(-w-1.1,h-0.45,d+0.9,w+1.1,h+0.05,d+1.1,K.shade(t,0.72),'');S.box(-w+Math.min(w*0.6,d*0.9)-1.4,h+up-0.25,-0.5,w-Math.min(w*0.6,d*0.9)+1.4,h+up+0.3,0.5,K.shade(t,0.8),'b');
}
done(ctx,E);
};

A.joggers=function(ctx,o){
var S=ctx.S,n=P.lean(ctx)?Math.ceil(o.at.length/2):o.at.length,i,sk=['#8D5A3B','#A86F4C','#6E4630'];
for(i=0;i<n;i++){
var p=K.polar(o.r,o.at[i]*RAD),c=o.cols[i%o.cols.length],s=sk[i%3];S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));
S.beam([0,0.9,0],[0.42,0.42,0.06],0.2,'#22262A');S.beam([0.42,0.42,0.06],[0.26,0.05,0.06],0.16,s);S.beam([0,0.9,0],[-0.3,0.5,-0.06],0.2,'#22262A');S.beam([-0.3,0.5,-0.06],[-0.72,0.5,-0.06],0.16,s);
S.box(-0.2,0.85,-0.16,0.22,1.5,0.16,c,'');S.box(-0.1,1.52,-0.13,0.2,1.82,0.13,s,'');S.box(-0.14,1.78,-0.14,0.2,1.88,0.14,'#1C1A1A','');
}
S.identity();
};

A.tower2=function(ctx,o){
var S=ctx.S,E=ctx.E,nt=ctx.time==='night',low=P.lean(ctx),i,f,k;
for(i=0;i<o.a.length;i++){
var p=K.polar(o.d[i],o.a[i]*RAD),h=o.h[i],w=o.w/2,c=(o.cols||['#C4C8CA','#B4BABF'])[i%2],n=Math.round(h/(low?9:4.5)),y=K.yawToCenter(p.x,p.z)+0.5;if(nt)c=K.shade(c,0.4);
S.frame(p.x,0,p.z,y);E.frame(p.x,0,p.z,y);S.box(-w,0,-w*0.7,w,h,w*0.7,c,'b');S.box(-w*0.4,h,-w*0.4,w*0.3,h+5,w*0.3,K.shade(c,0.85),'b');
for(f=1;f<n;f++){
var q=f*h/n,T=q+h/n*0.5;
S.quad([-w+1,q,w*0.7+0.1],[w-1,q,w*0.7+0.1],[w-1,T,w*0.7+0.1],[-w+1,T,w*0.7+0.1],K.shade(c,0.66));S.quadH([-w-0.1,q,-w*0.7+1],[-w-0.1,q,w*0.7-1],[-w-0.1,T,w*0.7-1],[-w-0.1,T,-w*0.7+1],K.shade(c,0.6),[-1,0,0]);
for(k=0;nt&&k<(low?2:4);k++)if(K.hash(i*7+k,f,9)<0.45){var x= -w+2+k*(o.w-4)/(low?2:4);E.quad([x,q,w*0.7+0.2],[x+4.6,q,w*0.7+0.2],[x+4.6,T,w*0.7+0.2],[x,T,w*0.7+0.2],k%2?'#FFE0A8':'#E8B870');}
}
}
S.identity();E.identity();
};

A.tinrows=function(ctx,o){
var S=ctx.S,rng=ctx.rng,st=o.step*(P.lean(ctx)?1.7:1),r,d;
for(r=o.r[0];r<o.r[1];r+=st*1.15)for(d=o.a[0];d<o.a[1];d+=st/r/RAD){
var p=K.polar(r+rr(rng,-2,2),d*RAD),w=st*0.49,h=rr(rng,o.h[0],o.h[1]),c=o.cols[Math.floor(rng()*o.cols.length)],up=rr(rng,0.5,1.5);
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z)+rr(rng,-0.08,0.08));S.quad([-w,0,w],[w,0,w],[w,h,w],[-w,h,w],rng()<0.5?'#D9CDB4':'#BFB09A');
S.quadH([-w-0.2,h,w+0.5],[w+0.2,h,w+0.5],[w+0.2,h+up,-w],[-w-0.2,h+up,-w],c,[0,1,0.3]);
if(!P.lean(ctx))S.quad([-w*0.5,h*0.3,w+0.04],[w*0.3,h*0.3,w+0.04],[w*0.3,h*0.72,w+0.04],[-w*0.5,h*0.72,w+0.04],'#4A4A48');
}
S.identity();
};

A.courtfence=function(ctx,o){
var S=ctx.S,w=o.w/2,l=o.l/2,h=o.h||3.2,c=o.col||'#3E6A52',m=P.lean(ctx)?2:5,i,k;place(ctx,o);
[[-w,-l,w,-l],[w,-l,w,l],[w,l,-w,l],[-w,l,-w,-l]].forEach(function(q){
for(i=0;i<4;i++){var x=q[0]+(q[2]-q[0])*i/4,z=q[1]+(q[3]-q[1])*i/4;S.beam([x,0,z],[x,h,z],0.12,c);}
for(k=1;k<=m;k++)S.beam([q[0],h*k/m,q[1]],[q[2],h*k/m,q[3]],0.05,c);
});
S.identity();
};

A.pepper=function(ctx,o){
var S=ctx.S,rng=ctx.rng,m=P.lean(ctx)?6:9,i,k,c=['#7F9E52','#8CAA5C','#728F48'];
for(i=0;i<o.n;i++){
var d=o.a[0]+(o.a[1]-o.a[0])*(i+0.2+rng()*0.6)/o.n;if(o.skip&&d>o.skip[0]&&d<o.skip[1])continue;
var p=K.polar(rr(rng,o.r[0],o.r[1]),d*RAD),s=rr(rng,o.s[0],o.s[1]),q=c[i%3];S.frame(p.x,0,p.z,rng()*K.TAU);
S.beam([0,0,0],[0.5*s,1.9*s,0],0.42*s,'#6A5640');S.beam([0.4*s,1.5*s,0],[-1*s,3*s,0.3*s],0.24*s,'#6A5640');
S.cyl(0,3.1*s,0,2.9*s,2.1*s,1.1*s,m,q,false,false);S.cyl(0,4.2*s,0,2.1*s,0.3,0.8*s,m,K.shade(q,1.14),true,false);
for(k=0;k<m;k++){var t=K.TAU*k/m,u=K.TAU*(k+0.8)/m,R=2.9*s,y=(1.1+1.1*rng())*s;S.quadH([Math.cos(t)*R,3.1*s,Math.sin(t)*R],[Math.cos(u)*R,3.1*s,Math.sin(u)*R],[Math.cos(u)*R*1.04,y,Math.sin(u)*R*1.04],[Math.cos(t)*R*1.04,y,Math.sin(t)*R*1.04],K.shade(q,0.86),[Math.cos(t),0,Math.sin(t)]);}
}
S.identity();
};

A.shed=function(ctx,o){
var L=P.lit(ctx),E=L?ctx.E:ctx.S,S=ctx.S,w=o.w/2,d=o.d/2,h=o.h,up=o.rise||2.6,c=o.col||'#AEB2B4',rf=o.roof||'#8A9196',n=P.lean(ctx)?8:18,i,g;place(ctx,o,E);
S.box(-w,0,-d,w,h,d,c,'bt');
for(i=0;i<n;i++){g= -w+(i+0.5)*o.w/n;S.quad([g-0.16,0,d+0.04],[g+0.16,0,d+0.04],[g+0.16,h-1.5,d+0.04],[g-0.16,h-1.5,d+0.04],K.shade(c,0.84));}
E.quad([-w+0.6,h-1.35,d+0.05],[w-0.6,h-1.35,d+0.05],[w-0.6,h-0.45,d+0.05],[-w+0.6,h-0.45,d+0.05],L?'#F4E2B8':'#DDE6E4');
[1,-1].forEach(function(z){S.quadH([-w-0.7,h-0.1,z*(d+0.7)],[w+0.7,h-0.1,z*(d+0.7)],[w+0.7,h+up,0],[-w-0.7,h+up,0],z>0?rf:K.shade(rf,0.86),[0,1,z*0.4]);S.triH([z*w,h,-d],[z*w,h,d],[z*w,h+up-0.1,0],K.shade(c,0.92),[z,0,0]);});
E.quad([-w*0.35,0.05,d+0.07],[w*0.02,0.05,d+0.07],[w*0.02,4.4,d+0.07],[-w*0.35,4.4,d+0.07],L?'#F2CE8A':'#7A5A3C');S.box(w*0.02,0,d,w*0.4,4.5,d+0.25,o.door||'#B5532F','b');S.box(-w*0.4,4.5,d,w*0.45,4.75,d+0.4,'#5E6468','');
done(ctx,E);
};

A.paintbus=function(ctx,o){
var S=ctx.S,L=P.lit(ctx),E=L?ctx.E:S,i,k,m=P.lean(ctx)?4:8,q=o.cols;
o.at.forEach(function(s,b){
var p=P.along(o.a,o.d,s);S.frame(p.x,0,p.z,p.yaw);E.frame(p.x,0,p.z,p.yaw);
S.box(-5,0.7,-1.3,5,3.4,1.3,q[b%q.length],'b');S.box(-5.1,3.4,-1.35,5.1,3.75,1.35,q[(b+2)%q.length],'');S.box(b%2?3.6: -5.2,3.7,-1.4,b%2?5.2: -3.6,4.9,1.4,q[(b+1)%q.length],'b');
for(i=0;i<m;i++){k= -4.8+i*9.6/m;S.quad([k,0.8,1.34],[k+9.6/m-0.15,0.8,1.34],[k+9.6/m-0.15,1.9,1.34],[k,1.9,1.34],q[(i+b+1)%q.length]);E.quad([k+0.1,2.1,1.34],[k+9.6/m-0.25,2.1,1.34],[k+9.6/m-0.25,3.1,1.34],[k+0.1,3.1,1.34],L?'#FFE2A8':'#39434C');}
[-3.2,3.2].forEach(function(x){S.box(x-0.5,0,1.0,x+0.5,0.95,1.38,'#1E2022','b');});
});
S.identity();E.identity();
};

A.glassclub=function(ctx,o,seats){
var L=P.lit(ctx),E=L?ctx.E:ctx.S,S=ctx.S,w=o.w/2,d=(o.d||14)/2,n=o.floors||2,fh=o.fh||3.8,c=o.col||'#F1F0EC',st=o.step||1.6,i,k,m=Math.max(3,Math.round(o.w/(P.lean(ctx)?6:3.4))),p=place(ctx,o,E),yaw=K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD;
for(i=0;i<n;i++){
var y=i*fh,z=d-3.2-i*st,z1=d-i*st*0.4;
S.box(-w+1,y,-d,w-1,y+fh,z,'#D9DAD6','bt');
E.quad([-w+1.2,y+0.25,z+0.05],[w-1.2,y+0.25,z+0.05],[w-1.2,y+fh-0.6,z+0.05],[-w+1.2,y+fh-0.6,z+0.05],L?'#FFDFA0':o.glass||'#6E8894');
for(k=0;k<=m;k++){var x= -w+1.2+(o.w-2.4)*k/m;S.box(x-0.07,y+0.2,z,x+0.07,y+fh-0.5,z+0.14,c,'bt');if(k%2===0)S.box(x-0.14,y,z1-0.5,x+0.14,y+fh-0.5,z1-0.22,c,'bt');}
S.box(-w,y+fh-0.55,-d,w,y+fh,z1+0.6,c,'');S.box(-w,y,-d,w,y+0.22,z1+0.6,i?c:'#C9C2B2','b');
if(i)S.box(-w+0.2,y+0.95,z1+0.42,w-0.2,y+1.05,z1+0.5,'#BFC6CA','');
for(k=0;k<o.w/1.5;k++)if(ctx.rng()<(i?0.55:0.3))sit(seats,p,yaw,-w+1+k*1.5,y+0.25,z1-0.8);
}
S.box(-w*0.25,n*fh,-d*0.6,w*0.1,n*fh+1.8,0,'#DADBD7','b');
done(ctx,E);
};

A.flathill=function(ctx,o){
var S=ctx.S,rng=ctx.rng,N=P.lean(ctx)?12:22,M=P.lean(ctx)?3:5,i,k,nt=ctx.time==='night',f=(1-(o.flat||0.4))/2,G=[];
function pt(u,v){var q=P.along(o.a,o.d+o.l*v,(u-0.5)*o.w),e=Math.min(1,u/f,(1-u)/f),h=o.h*Math.min(1,Math.pow(Math.max(0,e),0.85))*Math.min(1,0.06+Math.pow(v,0.9)*1.02);return[q.x,e<=0|| !v? -0.4:h*(e<1||v<0.95?0.94+0.06*K.hash(u*31,v*17,4):1),q.z];}
for(i=0;i<=N;i++){G.push([]);for(k=0;k<=M;k++)G[i].push(pt(i/N,k/M));}
for(i=0;i<N;i++)for(k=0;k<M;k++){var c=nt?'#18243A':k<M*0.5?o.cols[0]:o.cols[1];S.triH(G[i][k],G[i+1][k],G[i+1][k+1],K.shade(c,0.92+0.14*rng()),[0,1,0]);S.triH(G[i][k],G[i+1][k+1],G[i][k+1],K.shade(c,0.9+0.14*rng()),[0,1,0]);}
for(i=0;i<(P.lean(ctx)?0.5:1)*(o.woods||0);i++){var u=0.1+0.8*rng(),v=0.05+0.5*rng(),q=pt(u,v);S.frame(q[0],q[1]-0.5,q[2],rng()*6);if(o.round){var tc=nt?'#1C2A38':o.treecols[i%o.treecols.length],z=0.8+0.5*rng();S.cyl(0,0,0,0.5,0.4,3*z,4,'#5A4A3A',false,false);S.cyl(0,2.2*z,0,2.6*z,4*z,2.2*z,6,K.shade(tc,0.86),false,true);S.cyl(0,4.4*z,0,4*z,1.4*z,3*z,6,tc,true,false);}else S.cyl(0,0,0,4.4,0.4,8+4*rng(),5,nt?'#142030':i%3?'#35502C':'#426036',false,false);}
S.identity();
};

A.stoneschool=function(ctx,o){
var L=P.lit(ctx),E=L?ctx.E:ctx.S,S=ctx.S,w=o.w/2,d=(o.d||12)/2,h=o.h||6,c=o.col||'#A58A5E',rf=o.roof||'#4C5157',t=o.trim||K.shade(c,1.2),gw=o.gw||8.4,up=4.2,i,k;
place(ctx,o,E);S.box(-w,0,-d,w,h,d,c,'bt');
S.quadH([-w-0.4,h-0.1,d+0.5],[w+0.4,h-0.1,d+0.5],[w+0.4,h+up,0],[-w-0.4,h+up,0],rf,[0,1,1]);S.quadH([-w-0.4,h-0.1,-d-0.5],[w+0.4,h-0.1,-d-0.5],[w+0.4,h+up,0],[-w-0.4,h+up,0],K.shade(rf,0.85),[0,1,-1]);
[-1,1].forEach(function(e){S.triH([e*w,h,-d],[e*w,h,d],[e*w,h+up-0.1,0],K.shade(c,0.9),[e,0,0]);});
function win(x,y,ww,hh,z){S.quad([x-ww/2-0.16,y-0.16,z],[x+ww/2+0.16,y-0.16,z],[x+ww/2+0.16,y+hh+0.2,z],[x-ww/2-0.16,y+hh+0.2,z],t);E.quad([x-ww/2,y,z+0.03],[x+ww/2,y,z+0.03],[x+ww/2,y+hh,z+0.03],[x-ww/2,y+hh,z+0.03],L?'#F2C67C':'#3C464C');}
(o.gables||[]).forEach(function(q){
var x=q*w;S.box(x-gw/2,0,d-0.2,x+gw/2,h+0.4,d+1.4,c,'bt');gable(S,x,h+0.4,gw,4.6,d+1.4,7,c,rf);
for(k= -1;k<=1;k++)win(x+k*1.9,1.5,1.3,k?3.6:4.8,d+1.44);win(x,h+1.5,0.9,1.4,d+1.44);S.box(x-0.2,h+4.8,d+0.9,x+0.2,h+6,d+1.3,t,'b');
});
for(i= -w+2;i<w-1;i+=3.2)if(!(o.gables||[]).some(function(q){return Math.abs(q*w-i)<gw/2+1;}))win(i,1.5,1.4,3,d+0.04);
[-0.5,0.45].forEach(function(x){S.box(x*w-0.5,h+up-1.2,-0.6,x*w+0.5,h+up+2,0.6,K.shade(c,0.85),'b');});
if(o.yellow){S.box(w+0.1,0,-d+1,w+8,4.4,d-0.6,o.yellow,'b');for(i=0;i<2;i++)win(w+2.4+i*3.4,1.3,1.4,1.5,d-0.55);}
done(ctx,E);
};

A.castlerock=function(ctx,o){
var S=ctx.S,E=ctx.E,L=P.lit(ctx),nt=ctx.time==='night',low=P.lean(ctx),p=P.along(o.a,o.d,0),w=o.w/2,H=o.h,c=nt?K.shade(o.col,0.45):o.col,g=nt?'#18263A':o.rock||'#6F8F4A',i,m=low?7:14,prev=null;
S.frame(p.x,0,p.z,p.yaw+(o.turn||0)*RAD);E.frame(p.x,0,p.z,p.yaw+(o.turn||0)*RAD);
for(i=0;i<=m;i++){var x= -w*1.45+2.9*w*i/m,e=Math.min(1,(1.45-Math.abs(x/w))/0.4),top=H*Math.max(0,e)*(0.94+0.08*K.hash(i,3,7)),q=[x,top,2+3*K.hash(i,5,2)],f=[x*1.06,-0.5,26+8*K.hash(i,9,1)],md=[x*1.02,top*0.5,12+5*K.hash(i,1,8)];if(prev){S.quadH(prev[0],f,md,prev[1],K.shade(g,0.86+0.2*K.hash(i,2,2)),[0,0.6,1]);S.quadH(prev[1],md,q,prev[2],K.shade(i%3?g:'#8C8468',nt?0.4:0.9+0.2*K.hash(i,4,4)),[0,0.6,1]);S.quadH(prev[2],q,[x,top,-30],[prev[2][0],prev[2][1],-30],g,[0,1,0]);}prev=[f,md,q];}
function block(x0,x1,h,z,k){S.box(x0,H-3,-16,x1,H+h,z,K.shade(c,k),'b');if(!low)for(var j=x0+0.6;j<x1-0.5;j+=2.6)S.box(j,H+h,z-0.9,j+1.4,H+h+1.1,z,K.shade(c,k),'b');}
function slit(x,y,z){(L&&K.hash(x,y,3)<0.6?E:S).quad([x-0.5,H+y,z+0.08],[x+0.5,H+y,z+0.08],[x+0.5,H+y+1.8,z+0.08],[x-0.5,H+y+1.8,z+0.08],L?'#E8B860':'#4A3832');}
block(-w,w,6.5,0,0.95);block(w*0.28,w*0.62,11,-2,1.04);block(w*0.66,w*0.96,9,-3,0.9);block(-w*0.72,-w*0.42,9.5,-3,1);
block(-w*0.22,w*0.14,21,-3.5,1.08);[[-w*0.22,-3.5],[w*0.14,-3.5],[-w*0.22,-15],[w*0.14,-15]].forEach(function(q){S.box(q[0]-1.4,H+18,q[1]-1.4,q[0]+1.4,H+24.5,q[1]+1.4,K.shade(c,1.12),'b');});
S.cyl(-w,H-5,-3,6.4,6,17,low?8:12,K.shade(c,1.02),true,false);S.cyl(-w,H+12,-3,6.6,6.6,1.4,low?8:12,K.shade(c,0.86),true,false);
for(i=0;i<5;i++)slit(-w*0.17+i*w*0.07,12+(i%2)*4,-3.5);for(i=0;i<4;i++){slit(w*(0.33+i*0.08),6.6,-2);slit(-w*0.68+i*w*0.07,6.4,-3);}
if(o.stump){S.cyl(o.stump[0],0,o.stump[1],15,9,H*0.5,7,g,true,false);S.cyl(o.stump[0],H*0.48,o.stump[1],4.4,4,9,9,c,true,false);}
S.identity();E.identity();
};

A.terracehill=function(ctx,o,seats){
var S=ctx.S,n=o.n||13,rs=o.rise||1,td=o.tread||1.7,c=o.col||'#B08A62',ed=o.edge||K.shade(c,0.74),rng=ctx.rng,i,k,g,r1=o.r+n*td,top=n*rs;
for(i=0;i<n;i++){var r=o.r+i*td,y=i*rs;P.ringAll(ctx,S,r,y,r,y+rs*0.42,o.a[0],o.a[1],ed,'in');P.ringAll(ctx,S,r,y+rs*0.42,r,y+rs,o.a[0],o.a[1],i%2?c:K.shade(c,1.12),'in');P.ringAll(ctx,S,r,y+rs,r+td,y+rs,o.a[0],o.a[1],i%2?c:K.shade(c,1.08),'up');}
P.ringAll(ctx,S,r1,top,r1+46,top+9,o.a[0],o.a[1],o.back||'#3C5A30','up');

[-1,1].forEach(function(e){
var a=o.a[e<0?0:1],m=a+8*e,z=a+17*e,bk=o.back||'#3C5A30',b2=K.shade(bk,1.1),R=r1+46,f=function(p,q,s,col){S.triH(p,q,s,col,[0,1,0]);};
var u=P.at(o.r,a,0),t=P.at(r1,a,top),T=P.at(R,a,top+9),M=P.at(r1+3,m,top*0.66),N=P.at(R,m,top*0.72+4),U=P.at(o.r+8,m,0),Z=P.at(r1+6,z,0),Y=P.at(R,z,0);
f(u,U,M,b2);f(u,M,t,bk);f(t,M,N,bk);f(t,N,T,bk);f(U,Z,M,b2);f(M,Z,Y,b2);f(M,Y,N,b2);
});
if(seats)for(i=0;i<(o.people||0);i++){g=o.a[0]+2+(o.a[1]-o.a[0]-4)*rng();k=Math.floor(rng()*n*0.7);if(P.inSight(g))continue;var q=K.polar(o.r+(k+0.4)*td,g*RAD);seats[0].push({x:q.x,y:(k+1)*rs,z:q.z,yaw:K.yawToCenter(q.x,q.z)});}
for(i=0;i<(P.lean(ctx)?0.5:1)*(o.woods||0);i++){g=o.a[0]+(o.a[1]-o.a[0])*rng();r=r1+4+34*rng();var t=K.polar(r,g*RAD),h=top+(r-r1)/46*9,s=1.5+rng()*1.1,w=o.woodcol||'#24361F';S.frame(t.x,h-0.6,t.z,rng()*6);S.cyl(0,0,0,0.4*s,0.3*s,2*s,5,'#4A3A2A',false,false);S.cyl(0,1.5*s,0,2.6*s,2.9*s,1.6*s,6,w,false,true);S.cyl(0,3.1*s,0,2.9*s,0.6*s,3*s,6,K.shade(w,1.2),true,false);}
S.identity();
};

A.countryhouse=function(ctx,o,seats){
var L=P.lit(ctx),E=L?ctx.E:ctx.S,S=ctx.S,low=P.lean(ctx),w=o.w/2,d=(o.d||13)/2,c=o.col||'#E6DDC2',rf=o.roof||'#4C5157',rl=o.rail||'#F4F1EA',gw=o.w*0.26,h=6.4,i,x,p=place(ctx,o,E),yaw=K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD,q=w-gw;
S.box(-w,0,-d,w,h,d-3,c,'bt');S.box(-q,3.1,d-3,q,3.4,d+0.4,rl,'');
S.quadH([-w-0.8,h-0.1,d-2],[w+0.8,h-0.1,d-2],[w-2,h+4.6,-0.8],[-w+2,h+4.6,-0.8],rf,[0,1,1]);S.quadH([-w-0.8,h-0.1,-d-0.8],[w+0.8,h-0.1,-d-0.8],[w-2,h+4.6,-0.8],[-w+2,h+4.6,-0.8],K.shade(rf,0.84),[0,1,-1]);S.quadH([-q,h-0.35,d+0.8],[q,h-0.35,d+0.8],[q,h+0.6,d-2.6],[-q,h+0.6,d-2.6],K.shade(rf,1.08),[0,1,1]);
[-1,1].forEach(function(e){
x=e*(w-gw/2);S.triH([e*(w+0.8),h-0.1,-d-0.8],[e*(w+0.8),h-0.1,d-2],[e*(w-2),h+4.6,-0.8],K.shade(rf,0.92),[e,0.5,0]);
S.box(x-gw/2,0,d-3,x+gw/2,h,d+0.6,c,'bt');gable(S,x,h,gw+0.5,gw*0.5,d+0.6,8,c,rf);S.beam([x-gw/2-0.3,h,d+0.95],[x,h+gw*0.5+0.2,d+0.95],0.28,rl);S.beam([x+gw/2+0.3,h,d+0.95],[x,h+gw*0.5+0.2,d+0.95],0.28,rl);
[1,4].forEach(function(y){[-1,1].forEach(function(k){var X=x+k*gw*0.22;S.quad([X-1,y-0.15,d+0.64],[X+1,y-0.15,d+0.64],[X+1,y+1.65,d+0.64],[X-1,y+1.65,d+0.64],rl);E.quad([X-0.8,y,d+0.67],[X+0.8,y,d+0.67],[X+0.8,y+1.5,d+0.67],[X-0.8,y+1.5,d+0.67],L?'#F2C67C':'#4A565C');});});
S.box(e*w*0.55-0.7,h+2,-1.6,e*w*0.55+0.7,h+7.4,-0.4,'#8C5A44','b');S.box(e*w*0.55-0.85,h+7.4,-1.75,e*w*0.55+0.85,h+7.75,-0.25,'#6E4636','b');
});
[0.3,3.6].forEach(function(y){E.quad([-q+0.4,y,d-2.94],[q-0.4,y,d-2.94],[q-0.4,y+2.2,d-2.94],[-q+0.4,y+2.2,d-2.94],L?'#F2CE8A':'#5A666A');});
for(i=0;i<=(low?4:8);i++){x= -q+2*q*i/(low?4:8);S.box(x-0.12,0,d+0.1,x+0.12,h-0.3,d+0.34,rl,'bt');}S.box(-q,4.25,d+0.16,q,4.38,d+0.28,rl,'');if(!low)for(x= -q+0.4;x<q;x+=0.55)S.box(x-0.04,3.4,d+0.18,x+0.04,4.3,d+0.26,rl,'bt');
for(i=0;i<2*q/1.4;i++){if(ctx.rng()<0.6)sit(seats,p,yaw,-q+0.8+i*1.4,3.45,d-0.8);if(ctx.rng()<0.35)sit(seats,p,yaw,-q+0.8+i*1.4,0.05,d+1.8);}
done(ctx,E);
};

A.discroof=function(ctx,o,seats){
var S=ctx.S,W=o.w/2,l=o.l/2,y=o.y||10,t=o.tip||2.6,n=P.lean(ctx)?14:28,i,p=place(ctx,o),yaw=K.yawToCenter(p.x,p.z)+(o.turn||0)*RAD,c=o.col||'#ECEDE8',sc=o.steps||'#CFC8B8';
var E=ctx.E,un=ctx.time==='day'?'#D2D6D0':ctx.time==='dusk'?'#C4AEA6':'#666D7C';E.frame(p.x,0,p.z,yaw);
function pt(a,k,dy){var x=Math.cos(a)*W*k,z=Math.sin(a)*l*k;return[x,y+z/l*t+dy,z];}
for(i=0;i<6;i++){S.box(-W*0.82,0,l*0.5-(i+1)*1.7,W*0.82,0.6+i*0.72,l*0.5-i*1.7,i%2?sc:K.shade(sc,0.93),'b');for(var x= -W*0.8;x<W*0.8;x+=0.95)if(ctx.rng()<(o.people||0.5))sit(seats,p,yaw,x,0.6+i*0.72,l*0.5-i*1.7-0.8);}
for(i=0;i<n;i++){var a=K.TAU*i/n,b=K.TAU*(i+1)/n,m=(a+b)/2;S.triH([0,y+0.7,0],pt(a,1,0.35),pt(b,1,0.35),K.shade(c,0.97),[0,1,0]);E.triH([0,y-0.6,0],pt(a,1,-0.25),pt(b,1,-0.25),i%2?un:K.shade(un,0.96),[0,-1,0]);S.quadH(pt(a,1,-0.25),pt(b,1,-0.25),pt(b,1,0.35),pt(a,1,0.35),o.edge||'#3E8DB5',[Math.cos(m),0,Math.sin(m)]);}
[-1,1].forEach(function(e){var f=[e*W*0.5,0,-l*0.28];S.beam(f,[e*W*0.28,y+0.1+t*0.15,l*0.3],0.7,'#F4F4F1');S.beam(f,[e*W*0.72,y+0.1-t*0.1,l*0.1],0.7,'#F4F4F1');S.beam(f,[e*W*0.5,y-0.2-t*0.5,-l*0.6],0.6,'#F4F4F1');});
E.identity();S.identity();
};

A.stepflats=function(ctx,o){
var S=ctx.S,E=ctx.E,L=P.lit(ctx),p=P.along(o.a,o.d,o.from||0),n=o.steps||4,f=Math.round(o.floors/n),fh=o.fh||3.3,nt=ctx.time==='night',c=nt?K.shade(o.col||'#ECEAE4',0.5):o.col||'#ECEAE4',i,k,y=0;S.frame(p.x,0,p.z,p.yaw+(o.turn||0)*RAD);E.frame(p.x,0,p.z,p.yaw+(o.turn||0)*RAD);
for(i=0;i<n;i++){
var w=o.w/2*(1-i*0.17),z= -i*4,x0= -o.w/2+i*o.w*0.05;S.box(x0,y,-o.l,x0+2*w,y+f*fh,z,K.shade(c,i%2?0.97:1),'b');
for(k=0;k<f;k++){var b=y+k*fh+0.9;S.quad([x0+1,b,z+0.14],[x0+2*w-1,b,z+0.14],[x0+2*w-1,b+1.7,z+0.14],[x0+1,b+1.7,z+0.14],nt?'#1C2430':o.glass||'#6E7E88');S.box(x0,b-0.5,z,x0+2*w,b+0.1,z+1.1,c,'n');if(L)for(var j=0;j<5;j++)if(K.hash(i*9+k,j,2)<0.5)E.quad([x0+1.4+j*(2*w-2)/5,b+0.15,z+0.2],[x0+1.4+(j+0.7)*(2*w-2)/5,b+0.15,z+0.2],[x0+1.4+(j+0.7)*(2*w-2)/5,b+1.7,z+0.2],[x0+1.4+j*(2*w-2)/5,b+1.7,z+0.2],j%2?'#FFE0A8':'#E8B870');}
y+=f*fh;
}
S.identity();E.identity();
};

A.houserow=function(ctx,o){
for(var i=0;i<o.n;i++){
var a=o.a[0]+(o.a[1]-o.a[0])*(i+0.5)/o.n,k=i%3;
if((o.skip||[]).some(function(q){return a>q[0]&&a<q[1];}))continue;
A.gablehouse(ctx,{a:a,r:o.r+(k===1?2:0),w:o.w,d:o.d||11,h:o.h*(k===2?1.12:1),rise:o.rise,col:o.cols?o.cols[i%o.cols.length]:o.col,roof:o.roofs?o.roofs[i%o.roofs.length]:o.roof});
}
};

A.sheep=function(ctx,o){
var S=ctx.S;(P.lean(ctx)?o.at.filter(function(q,i){return i%2===0;}):o.at).forEach(function(q,i){
var p=K.polar(q[1],q[0]*RAD);S.frame(p.x,q[2]||0,p.z,i*2.4);S.box(-0.9,0.5,-0.45,0.9,1.45,0.45,i%5!==4?'#F1EEE4':'#4A4440','');S.box(0.85,0.95,-0.22,1.35,1.5,0.22,'#2E2A28','');[-0.6,0.6].forEach(function(x){S.box(x-0.1,0,-0.3,x+0.1,0.5,0.3,'#2E2A28','bt');});
});S.identity();
};

A.stalls=function(ctx,o,seats){
var L=P.lit(ctx),E=L?ctx.E:ctx.S,S=ctx.S,i,j,w=(o.w||5)/2,m=o.h||1;
for(i=0;i<o.n;i++){
var a=o.a[0]+(o.a[1]-o.a[0])*(i+0.5)/o.n,q={a:a,r:o.r+(i%2)*1.6},p=place(ctx,q,E),yaw=K.yawToCenter(p.x,p.z),c=o.cols[i%o.cols.length];
S.box(-w,0,-2.4,w,2.9*m,0,c,'b');S.box(-w-0.1,2.9*m,-2.6,w+0.1,3.1*m,0.2,'#8E959C','');E.quad([-w+0.4,1.1,0.05],[w-0.4,1.1,0.05],[w-0.4,2.4*m,0.05],[-w+0.4,2.4*m,0.05],L?'#FFD890':'#2E2A28');
for(j=0;j<5;j++)S.quadH([-w+j*w*0.4,2.3*m,1.7],[-w+(j+1)*w*0.4,2.3*m,1.7],[-w+(j+1)*w*0.4,2.85*m,0.05],[-w+j*w*0.4,2.85*m,0.05],j%2?'#F4F1EA':K.shade(c,1.1),[0,1,0.4]);
if(ctx.rng()<0.8)sit(seats,p,yaw,0.6,0,2.6);if(ctx.rng()<0.6)sit(seats,p,yaw,-0.9,0,3);
}
done(ctx,E);
};

A.graves=function(ctx,o){
var S=ctx.S,n=P.lean(ctx)?Math.ceil(o.n/2):o.n,m=6,i;place(ctx,o);
for(i=0;i<n;i++){var x= -o.w/2+(i%Math.ceil(n/m)+0.5)*o.w/Math.ceil(n/m),z= -o.l/2+(Math.floor(i/Math.ceil(n/m))+0.5)*o.l/m,h=1+0.9*K.hash(i,3,3),c=['#8E8A80','#A59F92','#77736A'][i%3];S.box(x-0.5,0,z-0.14,x+0.5,h,z+0.14,c,'b');if(i%4===1){S.box(x-0.12,h,z-0.1,x+0.12,h+0.9,z+0.1,c,'b');S.box(x-0.4,h+0.4,z-0.1,x+0.4,h+0.62,z+0.1,c,'');}}
S.identity();
};

A.warehouse=function(ctx,o){
var L=P.lit(ctx),E=L?ctx.E:ctx.S,S=ctx.S,w=o.w/2,d=o.d/2,h=o.h,c=o.col||'#EBE3CC',n=P.lean(ctx)?10:26,i,g;place(ctx,o,E);
S.box(-w,0,-d,w,h,d,c,'bt');[1,-1].forEach(function(z){S.quadH([-w-0.6,h,z*(d+0.6)],[w+0.6,h,z*(d+0.6)],[w+0.6,h+d*0.2,0],[-w-0.6,h+d*0.2,0],z>0?o.roof||'#C9C6BA':K.shade(o.roof||'#C9C6BA',0.86),[0,1,z*0.3]);S.triH([z*w,h,-d],[z*w,h,d],[z*w,h+d*0.2,0],K.shade(c,0.92),[z,0,0]);});
for(i=0;i<n;i++){g= -w+(i+0.5)*o.w/n;S.quad([g-0.14,0,d+0.12],[g+0.14,0,d+0.12],[g+0.14,h-2,d+0.12],[g-0.14,h-2,d+0.12],K.shade(c,0.88));}
E.quad([-w+1,h-1.7,d+0.14],[w-1,h-1.7,d+0.14],[w-1,h-0.7,d+0.14],[-w+1,h-0.7,d+0.14],L?'#F2D8A0':'#8FA0A2');
for(i=0;i<(o.doors||3);i++){g= -w+(i+0.5)*o.w/(o.doors||3);S.box(g-2.6,0,d,g+2.6,h*0.56,d+0.3,o.doorcol||'#5E8A86','b');if(!P.lean(ctx))for(var k=1;k<5;k++)S.box(g-2.6,h*0.56*k/5-0.05,d+0.3,g+2.6,h*0.56*k/5+0.05,d+0.36,K.shade(o.doorcol||'#5E8A86',0.8),'');}
done(ctx,E);
};

A.walllamps=function(ctx,o){
var S=ctx.S,L=P.lit(ctx),n=P.lean(ctx)?Math.round(o.n/2):o.n,i;
for(i=0;i<n;i++){
var a=o.a[0]+(o.a[1]-o.a[0])*i/(n-1),p=K.polar(o.r,a*RAD),E=L?ctx.E:S;if(Math.abs(a)<8)continue;
S.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));if(L)E.frame(p.x,0,p.z,K.yawToCenter(p.x,p.z));S.box(-0.07,0,-0.07,0.07,o.h,0.07,'#3A4046','b');E.box(-0.24,o.h,-0.24,0.24,o.h+0.44,0.24,L?'#FFE2A0':'#FFF6DE','');
}
done(ctx,L?ctx.E:S);
};

A.reedcanal=function(ctx,o){
var S=ctx.S,rng=ctx.rng,l=o.len/2,n=P.lean(ctx)?50:110,i,k;
[[0,o.w,'#5E6E5A',0.05],[-1.4,0,'#5E7A3A',0.12],[o.w,o.w+1.4,'#5E7A3A',0.12]].forEach(function(q){var a=P.along(o.a,o.d+q[0],-l),b=P.along(o.a,o.d+q[0],l),c=P.along(o.a,o.d+q[1],l),e=P.along(o.a,o.d+q[1],-l);S.quadH([a.x,q[3],a.z],[b.x,q[3],b.z],[c.x,q[3],c.z],[e.x,q[3],e.z],q[2],[0,1,0]);});
for(i=0;i<n;i++){var p=P.along(o.a,o.d+(i%2? -0.7:o.w+0.6)+rng(),-l+2*l*rng()),h=1.5+1.3*rng();S.frame(p.x,0,p.z,p.yaw+rng()-0.5);for(k= -1;k<=1;k++)S.triH([k*0.5-0.22,0,0],[k*0.5+0.22,0,0],[k*0.8,h*(k?0.8:1),0],k?'#7C9444':'#96A858',[0,0,1]);}
S.identity();
};
})(window.TC=window.TC||{});
