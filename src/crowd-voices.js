














(function(root){
'use strict';
var TC=root.TC=root.TC||{};

function clamp(v,a,b){return v<a?a:v>b?b:v;}










function rng32(seed){
var a=(seed>>>0)||1;
return function(){
a=(a+0x6D2B79F5)>>>0;
var t=Math.imul(a^(a>>>15),a|1);
t^=t+Math.imul(t^(t>>>7),t|61);
return((t^(t>>>14))>>>0)/4294967296;
};
}
function Biq(){this.b0=1;this.b1=0;this.b2=0;this.a1=0;this.a2=0;this.z1=0;this.z2=0;}

Biq.prototype.set=function(type,f,q,sr,dB){
var w=2*Math.PI*clamp(f,10,sr*0.45)/sr,cs=Math.cos(w),al=Math.sin(w)/(2*q),a0=1+al;
if(type==='pk'){
var A=Math.pow(10,(dB||0)/40);a0=1+al/A;
this.b0=(1+al*A)/a0;this.b1= -2*cs/a0;this.b2=(1-al*A)/a0;this.a1=this.b1;this.a2=(1-al/A)/a0;
return this;
}
if(type==='bp'){this.b0=al/a0;this.b1=0;this.b2= -al/a0;}
else if(type==='lp'){this.b1=(1-cs)/a0;this.b0=this.b2=this.b1/2;}
else{this.b1= -(1+cs)/a0;this.b0=this.b2= -this.b1/2;}
this.a1= -2*cs/a0;this.a2=(1-al)/a0;
return this;
};
Biq.prototype.run=function(x){
var y=this.b0*x+this.z1;
this.z1=this.b1*x-this.a1*y+this.z2;
this.z2=this.b2*x-this.a2*y;
return y;
};
function onePole(sec,sr){return 1-Math.exp(-1/Math.max(1,sec*sr));}


var VOWELS=[[730,1090,2440],[530,1840,2480],[300,2100,2900],[570,840,2410],[330,870,2240],
[660,1720,2410],[520,1190,2390],[490,1350,1690]];
var V={a:0,e:1,i:2,o:3,u:4,ae:5,uh:6,er:7};


function planSyllables(style,rnd,dur){
var out=[],t,k,len;
var pick=function(list){return list[Math.floor(rnd()*list.length)];};
if(style==='chat'){
t= -rnd()*2.2;
while(t<dur){
var phrase=0.7+rnd()*2.2,end=t+phrase,decl=1.08+rnd()*0.08;
while(t<end){
len=0.1+rnd()*0.19;
var p0=decl-0.16*(t-end+phrase)/phrase,acc=rnd()<0.3?1.12:1;
out.push({a:t,b:t+len,amp:0.45+rnd()*0.55,v0:Math.floor(rnd()*8),v1:Math.floor(rnd()*8),
pts:[[0,p0*acc],[1,p0*(0.94+rnd()*0.08)]]});
t+=len+(rnd()<0.25?0.04+rnd()*0.1:0.01);
}
t+=0.25+rnd()*1.6;
}
}else if(style==='cheer'){
t=rnd()*0.45;
for(k=0,len=1+Math.floor(rnd()*2.2);k<len&&t<dur-0.4;k++){
var L=0.4+rnd()*0.9,woo=rnd()<0.5;
out.push({a:t,b:t+L,amp:0.7+rnd()*0.3,v0:woo?V.u:V.e,v1:woo?V.u:pick([V.a,V.ae]),
pts:[[0,0.9],[0.3,1.22+rnd()*0.18],[1,1.02+rnd()*0.12]]});
t+=L+0.08+rnd()*0.5;
}
}else if(style==='shout'){
t=0.05;
var two=rnd()<0.5;
len=two?0.2+rnd()*0.1:0.45+rnd()*0.4;
out.push({a:t,b:t+len,amp:1,v0:two?V.uh:V.u,v1:two?V.uh:pick([V.u,V.a]),
pts:two?[[0,1.05],[1,1.12]]:[[0,0.92],[0.35,1.28],[1,1.1]]});
if(two)out.push({a:t+len+0.05,b:t+len+0.45+rnd()*0.2,amp:0.95,v0:V.o,v1:V.o,
pts:[[0,1.2],[0.3,1.25],[1,0.92]]});
}else if(style==='groan'){
t=rnd()*0.14;len=0.9+rnd()*0.7;
out.push({a:t,b:t+len,amp:0.75+rnd()*0.25,v0:pick([V.o,V.a,V.uh]),v1:pick([V.o,V.uh]),
pts:[[0,1.02],[0.12,1.06],[1,0.6+rnd()*0.08]]});
}else if(style==='gasp'){
t=rnd()*0.07;len=0.3+rnd()*0.22;
out.push({a:t,b:t+len,amp:0.8+rnd()*0.2,v0:V.a,v1:pick([V.ae,V.a,V.uh]),
pts:[[0,1.2+rnd()*0.08],[0.18,1.42+rnd()*0.1],[1,1.02+rnd()*0.08]]});
}else if(style==='chant'){
var jit=(rnd()-0.5)*0.045;
for(k=0;k<3;k++){
t=0.04+k*0.4+jit+(rnd()-0.5)*0.02;
out.push({a:t,b:t+0.2+rnd()*0.03,amp:k===2?1:0.86,v0:V.o,v1:V.u,
pts:[[0,1.0],[0.25,k===2?1.16:1.08],[1,0.94]]});
}
}else if(style==='anthem'){
var NOTES=[[0,0.62,1],[0.66,0.2,1.122],[0.88,0.2,1.26],[1.1,0.2,1.122],[1.32,0.2,1],[1.56,0.72,0.891]];
var lag=(rnd()-0.5)*0.05;
for(k=0;k<NOTES.length;k++){
var nt=NOTES[k];
out.push({a:nt[0]+lag+0.05,b:nt[0]+lag+0.05+nt[1],amp:0.82+rnd()*0.18,v0:V.o,v1:k===5?V.u:V.o,
pts:[[0,nt[2]*0.985],[0.15,nt[2]],[1,nt[2]*(k===5?0.97:1)]]});
}
}else if(style==='wave'){
t=rnd()*Math.max(0.2,dur-2.2);len=1.2+rnd()*0.8;
out.push({a:t,b:t+len,amp:0.7+rnd()*0.3,v0:V.u,v1:V.u,
pts:[[0,0.95],[0.3,1.3+rnd()*0.12],[1,1.08+rnd()*0.08]]});
}else if(style==='appeal'){
t=rnd()*0.07;
len=0.26+rnd()*0.08;
var up=1.28+rnd()*0.14;
out.push({a:t,b:t+len,amp:0.92+rnd()*0.08,v0:V.a,v1:V.u,pts:[[0,1.08],[0.45,up],[1,up*0.97]]});
t+=len+0.03+rnd()*0.03;
out.push({a:t,b:t+0.3+rnd()*0.12,amp:1,v0:V.ae,v1:V.ae,pts:[[0,up*1.02],[0.3,up],[1,up*0.78]]});
}else if(style.indexOf('call_')===0){
var w=style.slice(5);
if(w==='yes')out.push({a:0.02,b:0.27,amp:1,v0:V.i,v1:V.e,pts:[[0,1.12],[0.3,1.24],[1,1.06]]});
else if(w==='no')out.push({a:0.02,b:0.36,amp:1,v0:V.u,v1:V.o,pts:[[0,1.08],[0.35,1.2],[1,0.92]]});
else if(w==='wait'){
out.push({a:0.02,b:0.19,amp:1,v0:V.u,v1:V.e,pts:[[0,1.1],[1,1.2]]});
out.push({a:0.19,b:0.3,amp:0.85,v0:V.e,v1:V.i,pts:[[0,1.2],[1,1.1]]});
}else if(w==='two')out.push({a:0.03,b:0.34,amp:1,v0:V.u,v1:V.u,pts:[[0,1.22],[0.3,1.26],[1,1.02]]});
else{
out.push({a:0.02,b:0.2,amp:1,v0:V.o,v1:V.u,pts:[[0,1.1],[1,1.16]]});
out.push({a:0.22,b:0.38,amp:0.8,v0:V.i,v1:V.i,pts:[[0,1.0],[1,0.9]]});
}
}else{
t=rnd()*0.12;len=1.0+rnd()*0.45;
out.push({a:t,b:t+len,amp:0.75+rnd()*0.25,v0:V.u,v1:V.o,
pts:[[0,0.98],[0.34,1.34+rnd()*0.1],[1,1.02+rnd()*0.08]]});
}
return out;
}
function ptsAt(pts,u){
for(var i=1;i<pts.length;i++){
if(u<=pts[i][0]){var a=pts[i-1],b=pts[i],k=(u-a[0])/Math.max(1e-6,b[0]-a[0]);return a[1]+(b[1]-a[1])*k;}
}
return pts[pts.length-1][1];
}

var SCENE_PITCH={chat:1,cheer:1.55,shout:1.6,groan:1.12,ooh:1.28,

gasp:1.4,chant:1.45,anthem:1.3,wave:1.45,call_yes:1.5,call_no:1.5,call_wait:1.5,call_two:1.5,call_bowling:1.45,
appeal:1.55};
var FORMANT_BW=[90,120,180];



function Talker(style,rnd,sr,dur,near,voice){
var roll=rnd()<0.5,male=voice==='f'?false:voice==='m'?true:roll,loud=style!=='chat';
this.f0=(male?95+rnd()*45:170+rnd()*70)*SCENE_PITCH[style];
if(style==='chant'||style==='anthem')this.f0=(male?118:236)*(1+(rnd()-0.5)*0.05)*SCENE_PITCH[style];
this.fs=(male?1:1.16)*(loud?1.1:1);
this.syl=planSyllables(style,rnd,dur);
this.gain=near?0.8+rnd()*0.2:0.22+0.5*rnd()*rnd();
this.tilt=onePole(1/(2*Math.PI*(loud?2200:near?1500:1150)),sr);
this.dark=onePole(1/(2*Math.PI*(near?4600:(loud?3200:2600)+rnd()*1300)),sr);
this.breath=loud?0.1:0.05;
this.w1=loud?0.5:0.6;this.w2=loud?0.9:0.8;this.w3=loud?0.6:0.45;
this.sr=sr;
this.ns=Math.floor(rnd()*2147483647)|0;this.ph=rnd();this.g=0;this.d=0;this.env=0;this.burst=0;this.idx=0;this.pm=1;
this.F=[500,1500,2500];
this.vib=rnd()*6.283;this.vibW=2*Math.PI*(4.6+rnd()*1.8)*64/sr;this.vibD=loud?0.018:0.007;
this.z=[0,0,0,0,0,0,0,0];
this.c=[0,0,0,0,0,0,0,0,0];
var cons=new Biq().set('bp',2700+rnd()*700,1.4,sr);
this.cb0=cons.b0;this.ca1=cons.a1;this.ca2=cons.a2;
this.ke=onePole(0.022,sr);this.kb=Math.exp(-1/(0.018*sr));
this.kf=onePole(0.035,sr/64);
var first=this.syl.length?this.syl[0].a:0,last=this.syl.length?this.syl[this.syl.length-1].b:0;
this.on=Math.max(0,Math.floor(first*sr));this.off=Math.ceil((last+0.3)*sr);
for(var i=0;i<this.syl.length;i++){this.syl[i].sa=Math.floor(this.syl[i].a*sr);this.syl[i].sb=Math.floor(this.syl[i].b*sr);}
}

Talker.prototype.render=function(out,s0,n){
var from=Math.max(s0,this.on),to=Math.min(s0+n,this.off);
if(to<=from)return;
var syl=this.syl,nsyl=syl.length,sr=this.sr,F=this.F,c=this.c,z=this.z,W=2*Math.PI/sr;
var ph=this.ph,g=this.g,d=this.d,env=this.env,burst=this.burst,idx=this.idx,pm=this.pm,ns=this.ns;
var z10=z[0],z11=z[1],z20=z[2],z21=z[3],z30=z[4],z31=z[5],zc0=z[6],zc1=z[7];
var b1=c[0],a11=c[1],a12=c[2],b2=c[3],a21=c[4],a22=c[5],b3=c[6],a31=c[7],a32=c[8];
var cb0=this.cb0,ca1=this.ca1,ca2=this.ca2,tilt=this.tilt,dark=this.dark,ke=this.ke,kb=this.kb;
var breath=this.breath*4.656613e-10,gain=this.gain,f0=this.f0,fs=this.fs,kf=this.kf,w1=this.w1,w2=this.w2,w3=this.w3;
var hiF1=f0>250?1.12:1,ctl=0,vib=this.vib,vibW=this.vibW,vibD=this.vibD,pv=pm;
for(var i=from;i<to;i++){
while(idx<nsyl&&i>=syl[idx].sb)idx++;
var s=idx<nsyl?syl[idx]:null,inside=s!==null&&i>=s.sa;
if(!inside&&env<1e-4&&d<1e-5&&d> -1e-5){
var next=s!==null?s.sa:to;
if(next>i+1){i=Math.min(next,to)-1;ctl=0;env=0;d=0;continue;}
}
if(inside&&i===s.sa)burst=1;
if(--ctl<=0){
ctl=64;
var u=s?clamp((i-s.sa)/Math.max(1,s.sb-s.sa),0,1):1;
if(s)pm=ptsAt(s.pts,u);
vib+=vibW;pv=pm*(1+vibD*Math.sin(vib));
var va=VOWELS[s?s.v0:3],vb=VOWELS[s?s.v1:3];
for(var k=0;k<3;k++){
F[k]+=((va[k]+(vb[k]-va[k])*u)*fs*(k===0?hiF1:1)-F[k])*kf;
var w=W*Math.min(F[k],sr*0.45),al=Math.sin(w)*FORMANT_BW[k]/(2*F[k]),a0=1+al;
c[k*3]=al/a0;c[k*3+1]= -2*Math.cos(w)/a0;c[k*3+2]=(1-al)/a0;
}
b1=c[0];a11=c[1];a12=c[2];b2=c[3];a21=c[4];a22=c[5];b3=c[6];a31=c[7];a32=c[8];
}
var dt=f0*pv/sr;
ph+=dt;
if(ph>=1)ph-=1;
var saw=2*ph-1,x;
if(ph<dt){x=ph/dt;saw-=x+x-x*x-1;}
else if(ph>1-dt){x=(ph-1)/dt;saw-=x*x+x+x+1;}
g+=(saw-g)*tilt;
ns=(Math.imul(ns,1664525)+1013904223)|0;
var src=g*3+ns*breath,y1,y2,y3;
y1=b1*src+z10;z10= -a11*y1+z11;z11= -b1*src-a12*y1;
y2=b2*src+z20;z20= -a21*y2+z21;z21= -b2*src-a22*y2;
y3=b3*src+z30;z30= -a31*y3+z31;z31= -b3*src-a32*y3;
var v=y1*w1+y2*w2+y3*w3;
if(burst>0.002){
ns=(Math.imul(ns,1664525)+1013904223)|0;
var nz=ns*4.656613e-10,yc=cb0*nz+zc0;
zc0= -ca1*yc+zc1;zc1= -cb0*nz-ca2*yc;
v+=yc*burst*0.9;burst*=kb;
}
env+=((inside?s.amp:0)-env)*ke;
d+=(v*env-d)*dark;
out[i-s0]+=d*gain;
}
this.ph=ph;this.g=g;this.d=d;this.env=env;this.burst=burst;this.idx=idx;this.pm=pm;this.ns=ns;this.vib=vib;
z[0]=z10;z[1]=z11;z[2]=z20;z[3]=z21;z[4]=z30;z[5]=z31;z[6]=zc0;z[7]=zc1;
};


function Babble(rnd,sr,bright){
this.rnd=rnd;this.sr=sr;this.ns=Math.floor(rnd()*2147483647)|0;
this.p=[0,0,0,0,0,0,0];
var fc=bright?[680,1400,2700]:[540,1150,2400],q=[1.1,1.3,1.6],k;
this.c=[];this.z=[0,0,0,0,0,0];
for(k=0;k<3;k++){var b=new Biq().set('bp',fc[k],q[k],sr);this.c.push(b.b0,b.a1,b.a2);}
this.w=bright?[0.55,1,0.75]:[0.7,0.95,0.6];
this.e=[0.6,0.6,0.6];this.t=[0.6,0.6,0.6];this.left=[0,0,0];
this.k=onePole(0.05,sr);
}

Babble.prototype.render=function(out,n,gain,s0){
var p=this.p,rnd=this.rnd,sr=this.sr,c=this.c,z=this.z,e=this.e,t=this.t,k=this.k;
var p0=p[0],p1=p[1],p2=p[2],p3=p[3],p4=p[4],p5=p[5],p6=p[6];
var z0=z[0],z1=z[1],z2=z[2],z3=z[3],z4=z[4],z5=z[5];
var e0=e[0],e1=e[1],e2=e[2],w0=this.w[0],w1=this.w[1],w2=this.w[2],g=0,ns=this.ns;
for(var i=0;i<n;i++){
if((i&63)===0){
for(var b=0;b<3;b++){
this.left[b]-=64;
if(this.left[b]<=0){t[b]=0.25+0.75*rnd();this.left[b]=(0.07+rnd()*0.22)*sr;}
}
g=gain(s0+i);
}
ns=(Math.imul(ns,1664525)+1013904223)|0;
var w=ns*4.656613e-10;
p0=0.99886*p0+w*0.0555179;p1=0.99332*p1+w*0.0750759;
p2=0.96900*p2+w*0.1538520;p3=0.86650*p3+w*0.3104856;
p4=0.55000*p4+w*0.5329522;p5= -0.7616*p5-w*0.0168980;
var pk=(p0+p1+p2+p3+p4+p5+p6+w*0.5362)*0.11;p6=w*0.115926;
e0+=(t[0]-e0)*k;e1+=(t[1]-e1)*k;e2+=(t[2]-e2)*k;
var y0=c[0]*pk+z0;z0= -c[1]*y0+z1;z1= -c[0]*pk-c[2]*y0;
var y1=c[3]*pk+z2;z2= -c[4]*y1+z3;z3= -c[3]*pk-c[5]*y1;
var y2=c[6]*pk+z4;z4= -c[7]*y2+z5;z5= -c[6]*pk-c[8]*y2;
out[i]+=(y0*e0*w0+y1*e1*w1+y2*e2*w2)*g;
}
p[0]=p0;p[1]=p1;p[2]=p2;p[3]=p3;p[4]=p4;p[5]=p5;p[6]=p6;
z[0]=z0;z[1]=z1;z[2]=z2;z[3]=z3;z[4]=z4;z[5]=z5;e[0]=e0;e[1]=e1;e[2]=e2;this.ns=ns;
};


function Room(sr,size){
var s=sr/44100*(size||1);
this.cb=[1116,1188,1277,1356].map(function(l){return new Float32Array(Math.round(l*s));});
this.ab=[556,441].map(function(l){return new Float32Array(Math.round(l*s));});
this.ci=[0,0,0,0];this.cf=[0,0,0,0];this.ai=[0,0];
this.rev=new Float32Array(2048);
this.fb=0.76;this.damp=0.35;
}
Room.prototype.process=function(buf,n,dry,wet){
var fb=this.fb,dm=this.damp,dm1=1-dm,k,i;
if(this.rev.length<n)this.rev=new Float32Array(n);
var rev=this.rev;
for(i=0;i<n;i++)rev[i]=0;
for(k=0;k<4;k++){
var cb=this.cb[k],L=cb.length,ci=this.ci[k],cf=this.cf[k];
for(i=0;i<n;i++){
var o=cb[ci];
cf=o*dm1+cf*dm;
cb[ci]=buf[i]+cf*fb;
if(++ci>=L)ci=0;
rev[i]+=o;
}
this.ci[k]=ci;this.cf[k]=cf;
}
for(k=0;k<2;k++){
var ab=this.ab[k],M=ab.length,ai=this.ai[k];
for(i=0;i<n;i++){
var a=ab[ai],x=rev[i];
ab[ai]=x+a*0.5;
if(++ai>=M)ai=0;
rev[i]=a-x;
}
this.ai[k]=ai;
}
for(i=0;i<n;i++)buf[i]=buf[i]*dry+rev[i]*0.25*wet;
};

function bandLimit(f,buf,n){
for(var s=0;s<f.length;s++){
var q=f[s],b0=q.b0,b1=q.b1,b2=q.b2,a1=q.a1,a2=q.a2,z1=q.z1,z2=q.z2;
for(var i=0;i<n;i++){
var x=buf[i],y=b0*x+z1;
z1=b1*x-a1*y+z2;z2=b2*x-a2*y;
buf[i]=y;
}
q.z1=z1;q.z2=z2;
}
}


function renderClaps(out,sr,rnd,people){
var n=out.length,tmp=new Float32Array(n);
for(var p=0;p<people;p++){
var period=0.23+rnd()*0.14,amp=0.45+rnd()*0.55,tau=(0.005+rnd()*0.006)*sr;
var start=rnd()*0.5,stop=n/sr-0.2-rnd()*0.6,bp=new Biq().set('bp',900+rnd()*1400,1.1+rnd()*0.6,sr);
var i,len=Math.floor(tau*5);
for(i=0;i<n;i++)tmp[i]=0;
for(var t=start;t<stop;t+=period*(0.94+rnd()*0.12)){
var s0=Math.floor(t*sr),a=amp*(0.75+rnd()*0.25);
for(i=0;i<len&&s0+i<n;i++)tmp[s0+i]+=(rnd()*2-1)*a*Math.exp(-i/tau);
}
for(i=0;i<n;i++)out[i]+=bp.run(tmp[i])*2.2;
}
}


function renderSyncClaps(out,sr,rnd,people,beats){
var n=out.length,tmp=new Float32Array(n);
for(var p=0;p<people;p++){
var amp=0.4+rnd()*0.6,tau=(0.005+rnd()*0.005)*sr,len=Math.floor(tau*5),i;
var bp=new Biq().set('bp',900+rnd()*1300,1.1+rnd()*0.6,sr);
for(i=0;i<n;i++)tmp[i]=0;
for(var b=0;b<beats.length;b++){
var s0=Math.floor((beats[b]+(rnd()-0.5)*0.05)*sr),a=amp*(0.8+rnd()*0.2);
for(i=0;i<len&&s0+i<n;i++)if(s0+i>=0)tmp[s0+i]+=(rnd()*2-1)*a*Math.exp(-i/tau);
}
for(i=0;i<n;i++)out[i]+=bp.run(tmp[i])*2.2;
}
}


var SCENES={
bed:{dur:11,loop:true,style:'chat',talkers:8,near:1,babble:0.8,wet:0.45,hp:320,lp:3300,pk:[1500,0.7,6],rms:0.12},
cheer:{dur:3.4,style:'cheer',talkers:18,near:2,babble:1.3,bright:true,env:[0.18,0.9,1.9],wet:0.36,hp:320,lp:3600,pk:[1600,0.8,4],peak:0.9},
groan:{dur:2.3,style:'groan',talkers:14,near:1,babble:0.6,env:[0.12,0.4,1.4],wet:0.36,hp:280,lp:3000,pk:[1200,0.8,3],peak:0.9},
ooh:{dur:2.1,style:'ooh',talkers:14,near:1,babble:0.55,env:[0.3,0.3,1.2],wet:0.36,hp:280,lp:3000,pk:[1200,0.8,4],peak:0.9},
shout:{dur:1.5,style:'shout',talkers:1,near:0,babble:0,wet:0.55,hp:320,lp:3000,peak:0.9},
claps:{dur:2.6,claps:5,wet:0.5,hp:400,lp:3800,peak:0.9},


gasp:{dur:1.1,style:'gasp',talkers:14,near:1,babble:0.5,env:[0.04,0.16,0.7],wet:0.34,hp:300,lp:3300,pk:[1500,0.8,4],peak:0.9},
chant:{dur:2.4,style:'chant',talkers:16,near:2,babble:0.35,syncClaps:[1.24,1.52,1.8],claps:9,wet:0.42,hp:300,lp:3400,pk:[1300,0.8,4],peak:0.9},
anthem:{dur:2.6,style:'anthem',talkers:16,near:2,babble:0.3,wet:0.45,hp:280,lp:3200,pk:[1200,0.8,3],peak:0.9},
wave:{dur:5.2,style:'wave',talkers:22,near:1,babble:0.7,bright:true,env:[1.2,1.8,2.2],wet:0.4,hp:300,lp:3600,pk:[1600,0.8,3],peak:0.9},
call_yes:{dur:0.6,style:'call_yes',talkers:1,near:1,babble:0,wet:0.16,hp:260,lp:3600,peak:0.9},
call_no:{dur:0.65,style:'call_no',talkers:1,near:1,babble:0,wet:0.16,hp:260,lp:3600,peak:0.9},
call_wait:{dur:0.6,style:'call_wait',talkers:1,near:1,babble:0,wet:0.16,hp:260,lp:3600,peak:0.9},
call_two:{dur:0.6,style:'call_two',talkers:1,near:1,babble:0,wet:0.16,hp:260,lp:3600,peak:0.9},
call_bowling:{dur:0.7,style:'call_bowling',talkers:1,near:1,babble:0,wet:0.2,hp:260,lp:3400,peak:0.9},

appeal:{dur:1.0,style:'appeal',talkers:4,near:2,babble:0,wet:0.28,hp:280,lp:3500,peak:0.9}
};

function CrowdGen(kind,sr,seed,override){
var sp={},k,base=SCENES[kind]||SCENES.bed;
for(k in base)sp[k]=base[k];
if(override)for(k in override)sp[k]=override[k];
this.sp=sp;this.sr=sr;this.kind=kind;
var rnd=rng32(seed);
this.pre=sp.loop?Math.floor(1.2*sr):0;
this.xf=sp.loop?Math.floor(0.6*sr):0;
this.len=Math.floor(sp.dur*sr);
this.total=this.pre+this.len+this.xf;
this.raw=new Float32Array(this.total);
this.pos=0;this.data=null;
this.talkers=[];
for(var i=0;i<(sp.talkers||0);i++)this.talkers.push(new Talker(sp.style,rnd,sr,this.total/sr,i<(sp.near||0),sp.voice));
this.babble=sp.babble?new Babble(rnd,sr,sp.bright):null;
this.room=new Room(sr,sp.loop?1.15:1);
this.filt=[new Biq().set('hp',sp.hp,0.54,sr),new Biq().set('hp',sp.hp,1.31,sr),
new Biq().set('lp',sp.lp,0.54,sr),new Biq().set('lp',sp.lp,1.31,sr)];
if(sp.pk)this.filt.push(new Biq().set('pk',sp.pk[0],sp.pk[1],sr,sp.pk[2]));
var env=sp.env,bg=sp.babble||0;
this.gainAt=env?function(j){
var t=j/sr;
if(t<env[0])return bg*t/env[0];
if(t<env[0]+env[1])return bg;
var u=(t-env[0]-env[1])/env[2];
return u>=1?0:bg*Math.pow(1-u,1.6);
}:function(){return bg;};
if(sp.syncClaps)renderSyncClaps(this.raw,sr,rnd,sp.claps||6,sp.syncClaps);
else if(sp.claps)renderClaps(this.raw,sr,rnd,sp.claps);
}
CrowdGen.prototype.run=function(budget){
if(this.data)return true;
var sp=this.sp,end=Math.min(this.total,this.pos+Math.max(2048,budget|0));
while(this.pos<end){
var n=Math.min(2048,end-this.pos),s0=this.pos,blk=this.raw.subarray(s0,s0+n);
if(this.babble)this.babble.render(blk,n,this.gainAt,s0);
for(var t=0;t<this.talkers.length;t++)this.talkers[t].render(blk,s0,n);
this.room.process(blk,n,1-sp.wet*0.5,sp.wet*2.2);
bandLimit(this.filt,blk,n);
this.pos+=n;
}
if(this.pos<this.total)return false;
this.finish();
return true;
};
CrowdGen.prototype.finish=function(){
var sp=this.sp,raw=this.raw,n=this.len,out=new Float32Array(n),i,pre=this.pre,xf=this.xf;
for(i=0;i<n;i++)out[i]=raw[pre+i];
for(i=0;i<xf;i++){
var th=(i/xf)*Math.PI/2;
out[i]=raw[pre+i]*Math.sin(th)+raw[pre+n+i]*Math.cos(th);
}
if(!sp.loop){
var f=Math.min(n>>1,Math.floor(0.004*this.sr));
for(i=0;i<f;i++){out[i]*=i/f;out[n-1-i]*=i/f;}
}
var s=0,pk=0;
for(i=0;i<n;i++){s+=out[i]*out[i];if(Math.abs(out[i])>pk)pk=Math.abs(out[i]);}
var k=sp.rms?sp.rms/(Math.sqrt(s/n)||1):(sp.peak||0.9)/(pk||1);
for(i=0;i<n;i++)out[i]*=k;
this.data=out;this.raw=null;this.talkers=null;this.babble=null;this.room=null;
};

function crowdScene(kind,sr,seed,override){
var g=new CrowdGen(kind,sr,seed,override);
while(!g.run(1<<20)){}
return g.data;
}



var JOB_CHUNK=3072;
function renderClip(kind,sr,seed,override){
var g=new CrowdGen(kind,sr,seed,override);
while(!g.run(JOB_CHUNK)){}
return g.data;
}

var doc=root.document,me=doc&&doc.currentScript;
TC.CrowdVoices={
rng32:rng32,CrowdGen:CrowdGen,crowdScene:crowdScene,renderClip:renderClip,SCENES:SCENES,JOB_CHUNK:JOB_CHUNK,

workerUrl:me&&me.src?me.src:(doc?'src/crowd-voices.js':null)
};


if(!doc&&typeof root.importScripts==='function'&&typeof root.postMessage==='function'){
root.onmessage=function(e){
var m=e&&e.data;
if(!m||m.type!=='render')return;
var d=null,err=null;
try{d=renderClip(m.kind,m.rate,m.seed,m.override||null);}catch(ex){err=String((ex&&ex.message)||ex);}
if(!d){root.postMessage({type:'error',key:m.key,id:m.id,error:err||'no samples'});return;}
var reply={type:'clip',key:m.key,id:m.id,data:d};
try{root.postMessage(reply,[d.buffer]);}catch(ex2){root.postMessage(reply);}
};
}
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
