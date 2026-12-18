
































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var BLUE='#3D7FE0',CORE='#DCE9FF';
var TUNE={
swipe:{lag:22,life:300,wMax:8,wMin:3,speedK:2.2,glintEvery:46,glintMax:3},

aim:{lag:16,life:240,wMax:8,wMin:4,speedK:3,glintEvery:26,glintMax:2,glowA:0.4,centreA:0.95},

tap:{life:300,r0:14,r1:40,glints:2},
glintLife:320,glow:2.4,glowA:0.22,centre:0.36,centreA:0.7,lineA:0.92
};
var N=48;
var S={built:false,cv:null,cx:null,play:null,k:1,w:0,h:0,ox:0,oy:0,plain:false,raf:0,frames:0,
strokes:0,taps:0,glintsMade:0,box:null,seed:7,drawMs:0,drawMax:0,holdAt:0};

var PX=new Float32Array(N),PY=new Float32Array(N),PT=new Float64Array(N),PW=new Float32Array(N);
var P={n:0,head:0,on:false,live:false,style:'swipe',hole:0,hx:0,hy:0,travel:0,lastW:0};

var GL=[],DAB=[];
for(var gi=0;gi<6;gi++)GL.push({on:false,x:0,y:0,t:0,s:1});
for(var di=0;di<3;di++)DAB.push({on:false,x:0,y:0,t:0,a0:0});
var SPRITE=null,T_DEMO=10;


var FL=[-1e9,-1e9,-1e9];
function flashOk(t){
var o=0;
for(var i=1;i<FL.length;i++)if(FL[i]<FL[o])o=i;
if(t-FL[o]<1000)return false;
FL[o]=t;
return true;
}

function now(){if(S.holdAt)return S.holdAt;try{return root.performance&&root.performance.now?root.performance.now():Date.now();}catch(e){return Date.now();}}
function rnd(){S.seed=(S.seed*16807)%2147483647;return(S.seed-1)/2147483646;}
function doc(){return root.document||null;}
function htmlHas(c){try{return doc().documentElement.classList.contains(c);}catch(e){return false;}}
function report(e,where){
try{if(TC.Game&&TC.Game.reportError)TC.Game.reportError(e,'battrail.'+where);}catch(x){}
}


function prepare(){
var d=doc();
if(!d)return false;
var play=d.querySelector?d.querySelector('.tc-play'):null;
if(S.built&&S.cv&&S.play===play&&S.cv.parentNode===play)return true;
if(!play)return false;
try{
var cv=S.cv||d.createElement('canvas');
cv.className='tc-trail';
cv.setAttribute('aria-hidden','true');
play.appendChild(cv);
var cx=cv.getContext?cv.getContext('2d'):null;
if(!cx)return false;
S.cv=cv;S.cx=cx;S.play=play;S.built=true;
if(!SPRITE)SPRITE=sprite();
fit();
return true;
}catch(e){report(e,'prepare');return false;}
}

function sprite(){
var d=doc(),c;
try{c=d.createElement('canvas');c.width=c.height=24;}catch(e){return null;}
var g=c.getContext?c.getContext('2d'):null;
if(!g)return null;
try{
var rg=g.createRadialGradient(12,12,0,12,12,7);
rg.addColorStop(0,'rgba(240, 247, 255, 1)');
rg.addColorStop(0.45,'rgba(160, 200, 255, 0.55)');
rg.addColorStop(1,'rgba(61, 127, 224, 0)');
g.fillStyle=rg;
g.fillRect(0,0,24,24);
g.strokeStyle='rgba(235, 244, 255, 0.9)';
g.lineCap='round';
g.lineWidth=1.4;
g.beginPath();g.moveTo(12,2);g.lineTo(12,22);g.moveTo(2,12);g.lineTo(22,12);g.stroke();
}catch(e2){}
return c;
}

function fit(){
if(!prepare())return false;
var r=S.play.getBoundingClientRect();
var plain=htmlHas('tc-rm')||htmlHas('tier-potato');
if(!plain){try{plain= !!(TC.Game&&TC.Game.getSettings&&TC.Game.getSettings().quality==='battery');}catch(e){}}
var dpr= +root.devicePixelRatio||1;
var k=plain?1:Math.min(dpr,htmlHas('tier-lowend')?1.5:2);
var w=Math.max(1,Math.round(r.width*k)),h=Math.max(1,Math.round(r.height*k));
if(w!==S.w||h!==S.h){S.cv.width=w;S.cv.height=h;S.w=w;S.h=h;S.box=null;}
S.k=k;S.ox=r.left;S.oy=r.top;S.plain=plain;
return true;
}
function show(on){
if(!S.cv)return;
if(on)S.cv.classList.add('is-on');else S.cv.classList.remove('is-on');
}


function push(x,y,t){
x-=S.ox;y-=S.oy;
var T=TUNE[P.style]||TUNE.swipe,w=T.wMax;
if(P.n>0){
var j=(P.head+N-1)%N,dx=x-PX[j],dy=y-PY[j],dt=Math.max(1,t-PT[j]),dd=Math.sqrt(dx*dx+dy*dy);
if(dd<1.5)return;

var target=Math.max(T.wMin,Math.min(T.wMax,T.wMax-(dd/dt)*T.speedK));
w=P.lastW+(target-P.lastW)*0.45;
P.travel+=dd;
if(!S.plain&&P.travel>=T.glintEvery){P.travel=0;glint(x+(rnd()-0.5)*6,y+(rnd()-0.5)*6,t,T.glintMax);}
}
P.lastW=w;
PX[P.head]=x;PY[P.head]=y;PT[P.head]=t;PW[P.head]=w;
P.head=(P.head+1)%N;
if(P.n<N)P.n++;
}
function glint(x,y,t,max){
var alive=0,free=null;
for(var i=0;i<GL.length;i++){if(GL[i].on&&t-GL[i].t<TUNE.glintLife)alive++;else if(!free)free=GL[i];}
if(alive>=max|| !free|| !flashOk(t))return;
free.on=true;free.x=x;free.y=y;free.t=t;free.s=0.55+rnd()*0.45;
S.glintsMade++;
}
function down(style,x,y,o){
if(!isFinite(x)|| !isFinite(y)|| !fit())return;
P.style=style==='aim'?'aim':'swipe';
P.n=0;P.head=0;P.on=true;P.live=true;P.travel=0;P.lastW=(TUNE[P.style]).wMax;
P.hole=o&&o.hole>0? +o.hole:0;
S.strokes++;
push(x,y,now());
P.hx=x-S.ox;P.hy=y-S.oy;
kick();
}
function move(x,y){
if(!P.live|| !isFinite(x)|| !isFinite(y))return;
P.on=true;
push(x,y,now());
P.hx=x-S.ox;P.hy=y-S.oy;
kick();
}
function up(){if(P.live){P.live=false;kick();}}
function cancel(){P.live=false;P.on=false;P.n=0;S.holdAt=0;}
function tap(x,y){
if(!isFinite(x)|| !isFinite(y)|| !fit())return;
var t=now(),d=null;
for(var i=0;i<DAB.length;i++)if(!DAB[i].on||t-DAB[i].t>TUNE.tap.life){d=DAB[i];break;}
if(!d)d=DAB[0];
if(!flashOk(t))return;
d.on=true;d.x=x-S.ox;d.y=y-S.oy;d.t=t;d.a0=rnd()*Math.PI*2;
S.taps++;
if(!S.plain){
for(var g=0;g<TUNE.tap.glints;g++){
var a=d.a0+g*Math.PI*(0.8+rnd()*0.4),r=TUNE.tap.r1*0.8;
glint(d.x+Math.cos(a)*r,d.y+Math.sin(a)*r,t+30,4);
}
}
kick();
}


function kick(){
if(S.raf|| !S.cx)return;
show(true);
try{S.raf=root.requestAnimationFrame(frame);}catch(e){S.raf=0;}
}
var BOX={x0:0,y0:0,x1:0,y1:0};
function grow(x,y,r){
if(x-r<BOX.x0)BOX.x0=x-r;if(y-r<BOX.y0)BOX.y0=y-r;
if(x+r>BOX.x1)BOX.x1=x+r;if(y+r>BOX.y1)BOX.y1=y+r;
}
function frame(){
S.raf=0;
var t=now();
try{draw(t);}catch(e){report(e,'draw');cancel();}
var ms=now()-t;
S.drawMs+=ms;if(ms>S.drawMax)S.drawMax=ms;
}
function draw(t){
var cx=S.cx,k=S.k;

if(S.box)cx.clearRect(S.box.x0,S.box.y0,S.box.x1-S.box.x0,S.box.y1-S.box.y0);
BOX.x0=1e9;BOX.y0=1e9;BOX.x1= -1e9;BOX.y1= -1e9;
cx.setTransform(k,0,0,k,0,0);
cx.lineCap='round';cx.lineJoin='round';
var alive=false;
if(P.on&&P.n)alive=drawStroke(cx,t)||alive;
alive=drawDabs(cx,t)||alive;
alive=drawGlints(cx,t)||alive;
cx.globalAlpha=1;
cx.setTransform(1,0,0,1,0,0);
S.frames++;
if(BOX.x1>BOX.x0){
var x0=Math.max(0,Math.floor(BOX.x0*k)),y0=Math.max(0,Math.floor(BOX.y0*k));
S.box={x0:x0,y0:y0,x1:Math.min(S.w,Math.ceil(BOX.x1*k)),y1:Math.min(S.h,Math.ceil(BOX.y1*k))};
}else S.box=null;

if(alive)kick();
else{
if(S.box){cx.clearRect(S.box.x0,S.box.y0,S.box.x1-S.box.x0,S.box.y1-S.box.y0);S.box=null;}
P.on=P.live;
show(false);
}
}


function drawStroke(cx,t){
var T=TUNE[P.style]||TUNE.swipe,headT=t-T.lag,from= -1,cnt=0,pending=false,i,j;

for(i=0;i<P.n;i++){
j=(P.head-P.n+i+N)%N;
if(headT-PT[j]>T.life)continue;
if(PT[j]>headT){pending=true;break;}
if(from<0)from=i;
cnt++;
}

var hx=0,hy=0,hasHead=false;
if(from>=0){
var lastJ=(P.head-P.n+from+cnt-1+N)%N,nextI=from+cnt;
if(nextI<P.n){
var nj=(P.head-P.n+nextI+N)%N,span=PT[nj]-PT[lastJ],u=span>0?(headT-PT[lastJ])/span:0;
hx=PX[lastJ]+(PX[nj]-PX[lastJ])*u;hy=PY[lastJ]+(PY[nj]-PY[lastJ])*u;hasHead=true;
}
}
if(from<0)return pending;
var passes=S.plain?1:3;
for(var pass=0;pass<passes;pass++){
var wk=S.plain?1:pass===0?TUNE.glow:pass===1?1:TUNE.centre;
var ak=S.plain?TUNE.lineA:pass===0?T.glowA||TUNE.glowA:pass===1?TUNE.lineA:T.centreA||TUNE.centreA;
cx.strokeStyle=pass===2?CORE:BLUE;
var px=0,py=0,mx=0,my=0;
for(i=0;i<cnt+(hasHead?1:0);i++){
var x,y,w,age;
if(i<cnt){j=(P.head-P.n+from+i+N)%N;x=PX[j];y=PY[j];w=PW[j];age=(headT-PT[j])/T.life;}
else{x=hx;y=hy;w=P.lastW;age=0;}
var a=1-age;a=a*a*(3-2*a);
if(i===0){
if(cnt===1&& !hasHead){
cx.globalAlpha=a*ak;cx.fillStyle=cx.strokeStyle;
cx.beginPath();cx.arc(x,y,w*wk*0.5,0,Math.PI*2);cx.fill();
grow(x,y,w*wk);
}
px=x;py=y;mx=x;my=y;
continue;
}
var nmx=(px+x)/2,nmy=(py+y)/2;
cx.globalAlpha=a*ak;
cx.lineWidth=w*wk*(0.55+0.45*a);
cx.beginPath();
cx.moveTo(mx,my);
cx.quadraticCurveTo(px,py,nmx,nmy);
if(i===cnt+(hasHead?1:0)-1)cx.lineTo(x,y);
cx.stroke();
grow(px,py,w*wk+2);
grow(x,y,w*wk+2);
mx=nmx;my=nmy;px=x;py=y;
}
}

if(P.style==='aim'&&P.hole>0){
cx.globalCompositeOperation='destination-out';
cx.globalAlpha=1;
cx.beginPath();cx.arc(P.hx,P.hy,P.hole,0,Math.PI*2);cx.fill();
cx.globalCompositeOperation='source-over';
}
return true;
}
function drawDabs(cx,t){
var alive=false,T=TUNE.tap;
for(var i=0;i<DAB.length;i++){
var d=DAB[i];
if(!d.on)continue;
var u=(t-d.t)/T.life;
if(u>=1){d.on=false;continue;}
alive=true;
if(u<0)continue;
var e=1-(1-u)*(1-u)*(1-u);
var r=S.plain?(T.r0+T.r1)/2:T.r0+(T.r1-T.r0)*e,a=1-u;
if(!S.plain){
cx.strokeStyle=BLUE;cx.globalAlpha=a*TUNE.glowA;cx.lineWidth=8*(1-u*0.5);
cx.beginPath();cx.arc(d.x,d.y,r,0,Math.PI*2);cx.stroke();
}
cx.strokeStyle=BLUE;cx.globalAlpha=a*TUNE.lineA;cx.lineWidth=3.2*(1-u*0.55);
cx.beginPath();cx.arc(d.x,d.y,r,0,Math.PI*2);cx.stroke();
if(!S.plain){
cx.strokeStyle=CORE;cx.globalAlpha=a*TUNE.centreA*0.8;cx.lineWidth=1.2;
cx.beginPath();cx.arc(d.x,d.y,r,0,Math.PI*2);cx.stroke();
}
grow(d.x,d.y,r+8);
}
return alive;
}
function drawGlints(cx,t){
if(!SPRITE){for(var z=0;z<GL.length;z++)GL[z].on=false;return false;}
var alive=false;
for(var i=0;i<GL.length;i++){
var g=GL[i];
if(!g.on)continue;
var u=(t-g.t)/TUNE.glintLife;
if(u>=1||S.plain){g.on=false;continue;}
alive=true;
if(u<0)continue;
var a=Math.sin(Math.PI*u),s=12*g.s*(0.7+0.3*a);
cx.globalAlpha=a*0.85;
cx.drawImage(SPRITE,g.x-s,g.y-s,s*2,s*2);
grow(g.x,g.y,s+1);
}
return alive;
}


function demo(style,o){
var d=doc(),play=d&&d.querySelector?d.querySelector('.tc-play'):null;
if(!play)return false;
var r=play.getBoundingClientRect(),t0=now(),x0=r.left+r.width*0.5,y0=r.top+r.height*0.72,i;
S.holdAt=0;
if(style==='tap'){tap(x0,r.top+r.height*0.9);if(o&&o.hold)S.holdAt=t0+TUNE.tap.life*0.45;return true;}
if(!fit())return false;
P.style=style==='aim'?'aim':'swipe';
P.n=0;P.head=0;P.on=true;P.live=false;P.travel=0;P.lastW=TUNE[P.style].wMax;P.hole=style==='aim'?12:0;
S.strokes++;
for(i=0;i<=12;i++){
var u=i/12,x=x0+Math.sin(u*1.6)*r.width*(style==='aim'?0.08:0.16),y=y0-u*r.height*(style==='aim'?0.06:0.2);
push(x,y,t0+T_DEMO*(i-12)+TUNE[P.style].lag*2);P.hx=x-S.ox;P.hy=y-S.oy;
}

if(o&&o.hold)S.holdAt=t0+TUNE[P.style].lag*2+1;
kick();
return true;
}

TC.BatTrail={
BLUE:BLUE,TUNE:TUNE,
prepare:prepare,down:down,move:move,up:up,cancel:cancel,tap:tap,demo:demo,
state:function(){
return{built:S.built,alive: !!(P.on||DAB[0].on||DAB[1].on||DAB[2].on),looping: !!S.raf,plain:S.plain,
frames:S.frames,strokes:S.strokes,taps:S.taps,glints:S.glintsMade,live:P.live,
drawMs:Math.round(S.drawMs*100)/100,drawMax:Math.round(S.drawMax*100)/100};
}
};
})(typeof window!=='undefined'?window:globalThis);
