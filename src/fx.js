
































(function(TC){
'use strict';
var U=TC.Util;
var CFG=TC.Config;


var SH_GLOW=0,SH_PUFF=1,SH_RECT=2,SH_RING=3,SH_STREAK=4,SH_COIN=5;
var F_TRAIL=1,F_BURST=2,F_GROUND=4,F_FLUTTER=8,F_TWINKLE=16;
var FW_PEONY=0,FW_RING=1,FW_WILLOW=2;

var QUALITY_SETTINGS={
high:{glow:3600,solid:1400,sparkMul:1.0,fwSparks:90,fwTrail:0.07,rocketTrail:0.028,
confetti:170,fountains:4,fountainRate:90,ballSegs:[22,16],
coins:14,auraRate:84,trailSparkRate:70,flashSparks:34},
low:{glow:1800,solid:700,sparkMul:0.6,fwSparks:56,fwTrail:0.11,rocketTrail:0.045,
confetti:90,fountains:2,fountainRate:60,ballSegs:[16,12],
coins:9,auraRate:46,trailSparkRate:40,flashSparks:18}
};

function scaleFx(Q,k){
if(!(k<1))return Q;
var o={},key;
for(key in Q)if(Object.prototype.hasOwnProperty.call(Q,key))o[key]=Q[key];
['glow','solid','fwSparks','confetti','fountains','fountainRate','coins','auraRate','trailSparkRate','flashSparks']
.forEach(function(n){if(typeof Q[n]==='number')o[n]=Math.max(1,Math.round(Q[n]*k));});
o.sparkMul=Q.sparkMul*k;
o.fwTrail=Q.fwTrail/k;o.rocketTrail=Q.rocketTrail/k;
return o;
}

var BALL={
radius:CFG.BALL_VISUAL_RADIUS,
visScale:1.12,
seamTilt:0.52,
maxSpin:32,
minScreenFrac:0.0105,

maxBoost:2.2,
maxBoostFar:4.5,
boostNear:12,boostFar:45,
haloScale:3.9,
haloOpacity:0.42,
haloBoost:0.42,


rim:[0.86,0.72,0.6],rimZone:[1.25,1.08,0.5],rimPow:2.4,
outlineScale:2.44,
outlineOpacity:0.78,
shadowRadius:0.1,
trailTime:0.09,
trailSegs:16,
trailSpeedLo:12,trailSpeedHi:26,
teleportSpeed:90
};

var PALETTE_HEX={
lime:'#C8F03C',red:'#FF3A44',cream:'#F4ECD8',cyan:'#44E4F4',gold:'#FFC857',
white:'#FFFFFF',spark:'#FFE58A',ember:'#FF7A2A',tan:'#CDB286',tanDark:'#A88B5E',
stump:'#F1E6CC',willow:'#E2C28A',wood:'#B48A55',puff:'#F6F1E4',ballRed:'#B81E2A',
confettiA:'#C8F03C',confettiB:'#E8323C',confettiC:'#F4ECD8',confettiD:'#3FD6E8',
confettiE:'#FFC23A',confettiF:'#3A6BFF',confettiG:'#FF5FA8',halo:'#FFE8D8',trail:'#FFF4E6',
coin:'#F6B82A',coinDeep:'#B9780E',flameCore:'#FFB000',flameTail:'#FF3A0A',flameDeep:'#B3200C',
boltCore:'#E9FF9A',fireHalo:'#FF9A3A',fireRing:'#FFC23A',fireRingEdge:'#FF4A12',
grassMist:'#C9D8B4',grassDeep:'#5F8A3C'
};
var COL={};
var FW_PALETTES=[['lime','cream'],['red','cream'],['cyan','lime'],['gold','red'],['red','cyan'],['lime','lime'],['cyan','cream']];
var CONFETTI_COLS=['confettiA','confettiB','confettiC','confettiD','confettiE','confettiF','confettiG'];

function buildColors(){
if(COL.lime)return;
for(var k in PALETTE_HEX){
if(Object.prototype.hasOwnProperty.call(PALETTE_HEX,k))COL[k]=new THREE.Color(PALETTE_HEX[k]).convertSRGBToLinear();
}
}


var PARTICLE_VERT=[
'attribute vec3 aVel;',
'attribute vec4 aColor;',
'attribute float aSize;',
'attribute vec4 aParams;',
'uniform vec2 uView;',
'uniform float uStreak;',
'uniform float uMaxSize;',
'varying vec4 vColor;',
'varying vec4 vShape;',
'varying float vAdd;',
'varying float vPx;',
'void main() {',
'  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
'  vec4 clip = projectionMatrix * mv;',
'  float depth = max(0.05, -mv.z);',
'  float px = aSize * projectionMatrix[1][1] * 0.5 * uView.y / depth;',
'  float shape = aParams.x;',
'  float rot = aParams.y;',
'  float w = aParams.z;',
'  if (shape > 3.5 && shape < 4.5) {',
'    w = 1.0;',
'    vec4 tail = projectionMatrix * (modelViewMatrix * vec4(position - aVel * uStreak, 1.0));',
'    if (tail.w > 0.05 && clip.w > 0.05) {',
'      vec2 a = clip.xy / clip.w;',
'      vec2 b = tail.xy / tail.w;',
'      vec2 d = (a - b) * 0.5 * uView;',
'      float len = length(d);',
'      if (len > 0.75) {',
'        rot = atan(-d.y, d.x);',
'        float total = min(px + len, uMaxSize);',
'        w = clamp(px / total, 0.04, 1.0);',
'        clip.xy = (a + b) * 0.5 * clip.w;',
'        px = total;',
'      }',
'    }',
'  }',
'  gl_Position = clip;',
'  gl_PointSize = clamp(px, 0.0, uMaxSize);',
'  vColor = aColor;',
'  vShape = vec4(shape, cos(rot), sin(rot), w);',
'  vAdd = aParams.w;',
'  vPx = max(gl_PointSize, 1.0);',
'}'
].join('\n');

var PARTICLE_FRAG=[
'varying vec4 vColor;',
'varying vec4 vShape;',
'varying float vAdd;',
'varying float vPx;',
'void main() {',
'  vec2 c = gl_PointCoord * 2.0 - 1.0;',
'  float shape = vShape.x;',
'  vec3 col = vColor.rgb;',
'  float a = 0.0;',
'  if (shape < 0.5) {',
'    float r2 = dot(c, c);',
'    if (r2 > 1.0) discard;',
'    float g = 1.0 - r2;',
'    a = g * g * (0.55 + 0.45 * exp(-r2 * 6.0));',
'    col = mix(col, vec3(1.0), clamp(1.0 - r2 * 9.0, 0.0, 1.0) * 0.4);',
'  } else if (shape < 1.5) {',
'    float r = length(c);',
'    float ang = atan(c.y, c.x);',
'    float rr = r * (1.0 + 0.09 * sin(ang * 5.0 + vShape.y * 6.0) + 0.05 * sin(ang * 9.0 - vShape.z * 4.0));',
'    a = 1.0 - smoothstep(0.42, 1.0, rr);',
'    col *= 0.84 + 0.22 * (1.0 - r) - 0.12 * c.y;',
'  } else if (shape < 2.5) {',
'    vec2 q = vec2(c.x * vShape.y + c.y * vShape.z, -c.x * vShape.z + c.y * vShape.y);',
'    float hw = abs(vShape.w);',
'    float e = 2.5 / vPx;',
'    a = (1.0 - smoothstep(hw - e, hw + e * 0.25, abs(q.x))) * (1.0 - smoothstep(0.9 - e, 0.9, abs(q.y)));',
'    float shade = 0.62 + 0.38 * clamp(hw / 0.45, 0.0, 1.0);',
'    if (vShape.w < 0.0) shade *= 0.8;',
'    col *= shade;',
'  } else if (shape < 3.5) {',
'    float r = length(c);',
'    if (r > 1.0) discard;',
'    float d = (r - 0.8) / 0.13;',
'    a = exp(-d * d) + 0.1 * (1.0 - smoothstep(0.0, 0.8, r));',
'  } else if (shape < 4.5) {',
'    vec2 q = vec2(c.x * vShape.y + c.y * vShape.z, -c.x * vShape.z + c.y * vShape.y);',
'    float m = max(vShape.w, 0.04);',
'    float d2 = q.x * q.x + (q.y * q.y) / (m * m);',
'    if (d2 > 1.0) discard;',
'    float g = 1.0 - d2;',
'    a = g * sqrt(g);',
'    col = mix(col, vec3(1.0), clamp(1.0 - d2 * 7.0, 0.0, 1.0) * 0.3);',
'  } else {',
'    vec2 q = vec2(c.x * vShape.y + c.y * vShape.z, -c.x * vShape.z + c.y * vShape.y);',
'    float hw = max(abs(vShape.w), 0.07);',
'    float d = length(vec2(q.x / hw, q.y));',
'    if (d > 1.0) discard;',
'    float e = 2.0 / vPx;',
'    a = 1.0 - smoothstep(1.0 - e, 1.0, d);',
'    float rim = smoothstep(0.6, 0.72, d);',
'    col *= mix(1.08, 0.74, rim) * (0.9 + 0.2 * q.y);',
'    if (vShape.w < 0.0) col *= 0.8;',
'    float gl = length(vec2(q.x / hw + 0.3, q.y - 0.32));',
'    col = mix(col, vec3(1.0, 0.97, 0.85), (1.0 - smoothstep(0.0, 0.28, gl)) * 0.75 * hw);',
'  }',
'  a *= vColor.a;',
'  if (a < 0.003) discard;',
'  vec4 enc = linearToOutputTexel(vec4(col, 1.0));',
'  gl_FragColor = vec4(enc.rgb * a, a * (1.0 - vAdd));',
'}'
].join('\n');



var TRAIL_VERT=[
'attribute vec3 aDir;',
'attribute float aSide;',
'attribute float aT;',
'attribute float aJit;',
'uniform float uWidth;',
'uniform float uAlpha;',
'uniform float uStyle;',
'uniform float uTime;',
'uniform float uJag;',
'varying float vA;',
'varying float vS;',
'varying float vT;',
'void main() {',
'  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
'  vec3 d = (modelViewMatrix * vec4(aDir, 0.0)).xyz;',
'  vec3 view = normalize(-mv.xyz);',
'  vec3 side = cross(d, view);',
'  float sl = length(side);',
'  side = sl > 1e-6 ? side / sl : vec3(1.0, 0.0, 0.0);',
'  float taper = 1.0 - aT;',
'  float w = uWidth * (0.2 + 0.8 * taper);',
'  float fall = 2.0;',
'  if (uStyle > 1.5 && uStyle < 2.5) {',
'    w = uWidth * (0.55 + 0.75 * sin(aT * 2.6)) * (1.0 + 0.28 * sin(aT * 19.0 - uTime * 37.0));',
'    fall = 0.75;',
'  } else if (uStyle > 0.5 && uStyle < 1.5) {',
'    fall = 1.2;',
'  } else if (uStyle > 2.5) {',
'    w = uWidth * (0.55 + 0.45 * taper);',
'    fall = 1.1;',
'  }',
'  mv.xyz += side * (aSide * w + aJit * uJag);',
'  gl_Position = projectionMatrix * mv;',
'  vA = uAlpha * pow(taper, fall);',
'  vS = aSide;',
'  vT = aT;',
'}'
].join('\n');

var TRAIL_FRAG=[
'uniform vec3 uColor;',
'uniform vec3 uColor2;',
'uniform float uStyle;',
'uniform float uTime;',
'uniform float uAdd;',
'varying float vA;',
'varying float vS;',
'varying float vT;',
'void main() {',
'  float s = abs(vS);',
'  float a = vA * (1.0 - vS * vS);',
'  vec3 col = mix(uColor, uColor2, clamp(vT * 1.25, 0.0, 1.0));',
'  if (uStyle > 1.5 && uStyle < 2.5) {',
'    a = vA * (1.0 - s * s * s) * (0.76 + 0.24 * sin(vT * 31.0 + uTime * 43.0 + vS * 2.0));',
'    col = mix(col, vec3(1.0, 0.93, 0.6), (1.0 - s) * (1.0 - vT) * 0.3);',
'  } else if (uStyle > 2.5) {',
'    a = vA * mix(1.0, 0.55, smoothstep(0.3, 0.45, s)) * (1.0 - smoothstep(0.7, 1.0, s));',
'    col = mix(uColor2, col, 1.0 - smoothstep(0.25, 0.45, s));',
'    col = mix(col, vec3(1.0), (1.0 - smoothstep(0.0, 0.18, s)) * 0.5);',
'  }',
'  if (a < 0.003) discard;',
'  vec4 enc = linearToOutputTexel(vec4(col, 1.0));',
'  gl_FragColor = vec4(enc.rgb * a, a * (1.0 - uAdd));',
'}'
].join('\n');

function premultipliedBlending(mat){
mat.transparent=true;
mat.depthWrite=false;
mat.blending=THREE.CustomBlending;
mat.blendEquation=THREE.AddEquation;
mat.blendSrc=THREE.OneFactor;
mat.blendDst=THREE.OneMinusSrcAlphaFactor;
return mat;
}







var NETS={HALF:1.6,H:3.2,LEN:17,ROOF:7.5,CELL:0.11,POLES:4,POLE:0.06,RAIL:0.045,VEIL:0.32};
function netTexture(){
var S=64,c=makeCanvas(S,S),g=c.getContext('2d');
g.clearRect(0,0,S,S);
g.strokeStyle='rgba(30, 34, 31, 0.9)';
g.lineWidth=2.4;

g.beginPath();g.moveTo(0,0);g.lineTo(S,S);g.moveTo(S,0);g.lineTo(0,S);g.stroke();
var t=canvasTexture(c,true);
t.wrapS=t.wrapT=THREE.RepeatWrapping;
t.anisotropy=4;
return t;
}
function netGeometry(panels){
var C=NETS.CELL,pos=[],uv=[],idx=[];
for(var i=0;i<panels.length;i++){

var P=panels[i],a=P[0],b=P[1],c=P[2],d=P[3],o=pos.length/3;
pos.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],d[0],d[1],d[2]);
uv.push(0,0,P[4]/C,0,P[4]/C,P[5]/C,0,P[5]/C);
idx.push(o,o+1,o+2,o,o+2,o+3);
}
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
g.setIndex(idx);
g.computeBoundingSphere();
return g;
}

function boxesGeometry(list){
var fp=[],fn=[],F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],Q=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];
for(var b=0;b<list.length;b++){
var B=list[b],hx=B[3]/2,hy=B[4]/2,hz=B[5]/2;
for(var f=0;f<6;f++){
var n=F[f],u=n[0]!==0?[0,1,0]:[1,0,0],v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
for(var k=0;k<6;k++){
var s=Q[k][0],t=Q[k][1];
fp.push(B[0]+(n[0]+u[0]*s+v[0]*t)*hx,B[1]+(n[1]+u[1]*s+v[1]*t)*hy,B[2]+(n[2]+u[2]*s+v[2]*t)*hz);
fn.push(n[0],n[1],n[2]);
}
}
}
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));
g.setAttribute('normal',new THREE.Float32BufferAttribute(fn,3));
g.computeBoundingSphere();
return g;
}
function buildNets(root){
var N=NETS,X=N.HALF,H=N.H,L=N.LEN,R=N.ROOF,i;
state.netsTex=netTexture();
var full=new THREE.MeshBasicMaterial({map:state.netsTex,transparent:true,depthWrite:false,side:THREE.DoubleSide,opacity:0.86});
var veil=new THREE.MeshBasicMaterial({map:state.netsTex,transparent:true,depthWrite:false,side:THREE.DoubleSide,opacity:N.VEIL});
var grp=new THREE.Group();
grp.name='nets';
function netMesh(name,panels){
var m=new THREE.Mesh(netGeometry(panels),full);
m.name=name;m.renderOrder=2;
grp.add(m);
return m;
}
var left=netMesh('nets.left',[[[-X,0,0],[-X,0,-L],[-X,H,-L],[-X,H,0],L,H]]);
var right=netMesh('nets.right',[[[X,0,-L],[X,0,0],[X,H,0],[X,H,-L],L,H]]);
netMesh('nets.back',[[[X,0,0],[-X,0,0],[-X,H,0],[X,H,0],2*X,H],
[[-X,H,0],[-X,H,-R],[X,H,-R],[X,H,0],R,2*X]]);

function sideFrame(x){
var list=[];
for(i=0;i<=N.POLES;i++)list.push([x,H/2,-i*L/N.POLES,N.POLE,H,N.POLE]);
list.push([x,H,-L/2,N.RAIL,N.RAIL,L]);
return list;
}
var mat=new THREE.MeshLambertMaterial({color:0x2C322D});
var frameL=new THREE.Mesh(boxesGeometry(sideFrame(-X)),mat),frameR=new THREE.Mesh(boxesGeometry(sideFrame(X)),mat);
frameL.name='nets.frameL';frameR.name='nets.frameR';
var frameC=new THREE.Mesh(boxesGeometry([[0,H,0,2*X,N.RAIL,N.RAIL],[0,H,-R,2*X,N.RAIL,N.RAIL]]),mat);
frameC.name='nets.frameC';
grp.add(frameL);grp.add(frameR);grp.add(frameC);
grp.userData={left:left,right:right,frameL:frameL,frameR:frameR,full:full,veil:veil};
grp.visible=false;
root.add(grp);
return grp;
}


function makeCanvas(w,h){
var c=document.createElement('canvas');
c.width=w;c.height=h;
return c;
}
function canvasTexture(canvas,srgb){
var t=new THREE.CanvasTexture(canvas);
if(srgb)t.encoding=THREE.sRGBEncoding;
t.needsUpdate=true;
return t;
}



function pinkBallTexture(rng){
var W=256,H=128,c=makeCanvas(W,H),g=c.getContext('2d');
var grd=g.createLinearGradient(0,0,0,H);
grd.addColorStop(0,'#B8346E');grd.addColorStop(0.3,'#E04E8E');grd.addColorStop(0.5,'#F0609C');
grd.addColorStop(0.7,'#E04E8E');grd.addColorStop(1,'#B8346E');
g.fillStyle=grd;g.fillRect(0,0,W,H);
for(var i=0;i<360;i++){
var x=rng()*W,y=rng()*H,r=1+rng()*3.2;
g.fillStyle=rng()<0.5?'rgba(120,10,60,0.14)':'rgba(255,170,210,0.12)';
g.beginPath();g.ellipse(x,y,r*1.6,r,0,0,Math.PI*2);g.fill();
}
g.strokeStyle='rgba(40,20,40,0.32)';g.lineWidth=1;
g.beginPath();g.moveTo(0,H*0.5-13);g.lineTo(W,H*0.5-13);g.stroke();
g.beginPath();g.moveTo(0,H*0.5+13);g.lineTo(W,H*0.5+13);g.stroke();
var band=11,y0=H*0.5-band/2;
g.fillStyle='#F6D7E6';g.fillRect(0,y0,W,band);
g.fillStyle='rgba(40,20,40,0.45)';g.fillRect(0,H*0.5-0.5,W,1);
g.strokeStyle='#1C1A24';g.lineWidth=1.5;g.lineCap='round';
for(var sx=0;sx<W;sx+=6){
g.beginPath();g.moveTo(sx,y0+1.5);g.lineTo(sx+2.5,y0+band*0.5-1);g.stroke();
g.beginPath();g.moveTo(sx+2.5,y0+band*0.5+1);g.lineTo(sx,y0+band-1.5);g.stroke();
}
return canvasTexture(c,true);
}

function ballTexture(rng,white){
if(white==='pink')return pinkBallTexture(rng);
if(white)return whiteBallTexture(rng);
var W=256,H=128,c=makeCanvas(W,H),g=c.getContext('2d');

var grd=g.createLinearGradient(0,0,0,H);
grd.addColorStop(0,'#6E0C14');grd.addColorStop(0.3,'#9A1420');grd.addColorStop(0.5,'#A8182A');
grd.addColorStop(0.7,'#9A1420');grd.addColorStop(1,'#6E0C14');
g.fillStyle=grd;g.fillRect(0,0,W,H);

for(var i=0;i<420;i++){
var x=rng()*W,y=rng()*H,r=1+rng()*3.5;
g.fillStyle=rng()<0.5?'rgba(60,0,8,0.16)':'rgba(210,60,70,0.10)';
g.beginPath();g.ellipse(x,y,r*1.6,r,0,0,Math.PI*2);g.fill();
}

g.strokeStyle='rgba(240,220,190,0.28)';g.lineWidth=1;
g.beginPath();g.moveTo(0,H*0.5-13);g.lineTo(W,H*0.5-13);g.stroke();
g.beginPath();g.moveTo(0,H*0.5+13);g.lineTo(W,H*0.5+13);g.stroke();

var band=11,y0=H*0.5-band/2;
g.fillStyle='#F2E6C8';g.fillRect(0,y0,W,band);
g.fillStyle='rgba(120,90,60,0.35)';g.fillRect(0,H*0.5-0.5,W,1);

g.strokeStyle='#8E1320';g.lineWidth=1.4;g.lineCap='round';
for(var sx=0;sx<W;sx+=6){
g.beginPath();g.moveTo(sx,y0+1.5);g.lineTo(sx+2.5,y0+band*0.5-1);g.stroke();
g.beginPath();g.moveTo(sx+2.5,y0+band*0.5+1);g.lineTo(sx,y0+band-1.5);g.stroke();
}
return canvasTexture(c,true);
}


function whiteBallTexture(rng){
var W=256,H=128,c=makeCanvas(W,H),g=c.getContext('2d');
var grd=g.createLinearGradient(0,0,0,H);
grd.addColorStop(0,'#CFCDC4');grd.addColorStop(0.3,'#EDEBE3');grd.addColorStop(0.5,'#F7F5EE');
grd.addColorStop(0.7,'#EDEBE3');grd.addColorStop(1,'#CFCDC4');
g.fillStyle=grd;g.fillRect(0,0,W,H);
for(var i=0;i<300;i++){
var x=rng()*W,y=rng()*H,r=1+rng()*3;
g.fillStyle=rng()<0.6?'rgba(120,116,104,0.09)':'rgba(255,255,255,0.12)';
g.beginPath();g.ellipse(x,y,r*1.6,r,0,0,Math.PI*2);g.fill();
}
g.strokeStyle='rgba(40,40,52,0.35)';g.lineWidth=1;
g.beginPath();g.moveTo(0,H*0.5-13);g.lineTo(W,H*0.5-13);g.stroke();
g.beginPath();g.moveTo(0,H*0.5+13);g.lineTo(W,H*0.5+13);g.stroke();
var band=11,y0=H*0.5-band/2;
g.fillStyle='#D9D5C6';g.fillRect(0,y0,W,band);
g.fillStyle='rgba(30,30,40,0.5)';g.fillRect(0,H*0.5-0.5,W,1);
g.strokeStyle='#15151E';g.lineWidth=1.6;g.lineCap='round';
for(var sx=0;sx<W;sx+=6){
g.beginPath();g.moveTo(sx,y0+1.5);g.lineTo(sx+2.5,y0+band*0.5-1);g.stroke();
g.beginPath();g.moveTo(sx+2.5,y0+band*0.5+1);g.lineTo(sx,y0+band-1.5);g.stroke();
}
return canvasTexture(c,true);
}






var WORN={
red:{dark:'40,6,10',dull:'120,58,52',scuff:'200,134,116',seam:'128,96,64',stain:'72,80,40',darkA:0.5,dullA:0.36,scuffA:0.5,tint:[0.3,0.3,0.3]},
pink:{dark:'96,40,62',dull:'186,120,138',scuff:'238,196,208',seam:'120,96,104',stain:'92,96,54',darkA:0.36,dullA:0.45,scuffA:0.5,tint:[0.2,0.26,0.22]},
white:{dark:'128,118,96',dull:'170,162,140',scuff:'96,88,70',seam:'120,108,84',stain:'86,98,52',darkA:0.4,dullA:0.32,scuffA:0.42,tint:[0.12,0.15,0.26]}
};
function wornBallTexture(colour,stage,stages){
var K=WORN[colour]||WORN.red,w=Math.max(0,Math.min(1,stage/Math.max(1,stages-1)));
var rng=U.makeRng(0x5EA11+stage*977+(colour==='white'?31:colour==='pink'?67:0));
var base=ballTexture(U.makeRng(colour==='pink'?0x9157BA11:0x7f4a7c15),colour==='white'?true:colour==='pink'?'pink':false);
var src=base.image,W=src.width,H=src.height,c=makeCanvas(W,H),g=c.getContext('2d');
g.drawImage(src,0,0);
base.dispose();
var band=11,y0=H*0.5-band/2,i,x,y,r;

g.fillStyle='rgba('+K.dark+','+(K.darkA*w).toFixed(3)+')';
g.fillRect(0,0,W,H);

g.fillStyle='rgba('+K.dull+','+(K.dullA*w).toFixed(3)+')';
g.fillRect(0,0,W,y0);
var n=Math.round(60+520*w);
for(i=0;i<n;i++){
x=rng()*W;y=rng()*(y0-2);r=0.7+rng()*(1.4+2.8*w);
g.fillStyle='rgba('+K.scuff+','+(K.scuffA*(0.35+0.65*rng())*w).toFixed(3)+')';
g.beginPath();g.ellipse(x,y,r*(1+rng()*1.8),r*0.55,rng()*Math.PI,0,Math.PI*2);g.fill();
}
g.strokeStyle='rgba('+K.scuff+','+(0.3*w).toFixed(3)+')';g.lineWidth=0.8;
for(i=0;i<Math.round(30*w);i++){
x=rng()*W;y=rng()*(y0-4);
g.beginPath();g.moveTo(x,y);g.lineTo(x+(rng()-0.5)*14,y+(rng()-0.5)*6);g.stroke();
}

for(i=0;i<Math.round(50*w);i++){
x=rng()*W;y=y0+band+2+rng()*(H-y0-band-2);r=0.6+rng()*1.4;
g.fillStyle='rgba('+K.scuff+','+(0.14*w).toFixed(3)+')';
g.beginPath();g.ellipse(x,y,r*1.6,r*0.6,rng()*Math.PI,0,Math.PI*2);g.fill();
}

for(i=0;i<Math.round(26*w);i++){
x=rng()*W;y=rng()*H;r=2+rng()*5;
g.fillStyle='rgba('+K.stain+','+((colour==='white'?0.16:0.08)*w).toFixed(3)+')';
g.beginPath();g.ellipse(x,y,r*1.8,r,0,0,Math.PI*2);g.fill();
}

g.fillStyle='rgba('+K.seam+','+(0.5*w).toFixed(3)+')';
g.fillRect(0,y0,W,band);
return canvasTexture(c,true);
}

function wornSpecTexture(stage,stages){
var w=Math.max(0,Math.min(1,stage/Math.max(1,stages-1))),W=32,H=16,c=makeCanvas(W,H),g=c.getContext('2d');
var hi=Math.round(255*(1-0.3*w)),lo=Math.round(255*(1-0.85*w));
g.fillStyle='rgb('+hi+','+hi+','+hi+')';g.fillRect(0,0,W,H);
g.fillStyle='rgb('+lo+','+lo+','+lo+')';g.fillRect(0,0,W,H/2-1);
return canvasTexture(c,false);
}

function radialTexture(size,stops){
var c=makeCanvas(size,size),g=c.getContext('2d');
var grd=g.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);
for(var i=0;i<stops.length;i++)grd.addColorStop(stops[i][0],stops[i][1]);
g.fillStyle=grd;g.fillRect(0,0,size,size);
return canvasTexture(c,false);
}


var state={
ballColour:'red',ballWear:0,inited:false,scene:null,root:null,quality:'high',Q:QUALITY_SETTINGS.high,
camera:null,lastCamera:null,time:0,
rng:null,glow:null,solid:null,material:null,
tex:null,marker:null,flashes:[],balls:[],
timers:null,fountains:null,pointMaxChecked:false,auras:null,
lastRope:null,fwBursts:null,fwFountains:null,
fxScale:1,trailOff:false,
nets:null,netsTex:null
};
var tmpV2=null,tmpA=null,tmpB=null,tmpC=null;

function rnd(a,b){return a+(b-a)*state.rng();}


var S={};
function spec(){
S.x=0;S.y=0;S.z=0;S.vx=0;S.vy=0;S.vz=0;
S.life=1;S.size0=0.1;S.size1= -1;S.alpha=1;S.fadeIn=0;S.fadeStart=0.5;
S.r0=1;S.g0=1;S.b0=1;S.r1= -1;S.g1=0;S.b1=0;
S.grav=0;S.drag=0;S.shape=SH_GLOW;S.angle=0;S.spin=0;S.width=0.45;S.add=1;
S.flags=0;S.bounce=0.3;S.flutter=0;S.phase=0;S.sway=0;S.swayDir=0;
S.trailInt=0;S.style=0;
return S;
}
function setCol(s,c0,c1,k1){
s.r0=c0.r;s.g0=c0.g;s.b0=c0.b;
if(c1){var k=typeof k1==='number'?k1:1;s.r1=c1.r*k;s.g1=c1.g*k;s.b1=c1.b*k;}
else s.r1= -1;
}


function Pool(max,sorted,material,renderOrder,name){
this.max=max;this.count=0;this.sorted=sorted;this.lastUploaded=0;
this.pos=new Float32Array(max*3);
this.vel=new Float32Array(max*3);
this.col=new Float32Array(max*4);
this.size=new Float32Array(max);
this.prm=new Float32Array(max*4);
this.c0=new Float32Array(max*3);
this.c1=new Float32Array(max*3);
this.life=new Float32Array(max);
this.maxLife=new Float32Array(max);
this.grav=new Float32Array(max);
this.drag=new Float32Array(max);
this.s0=new Float32Array(max);
this.s1=new Float32Array(max);
this.alpha=new Float32Array(max);
this.fadeIn=new Float32Array(max);
this.fadeStart=new Float32Array(max);
this.spin=new Float32Array(max);
this.flut=new Float32Array(max);
this.ph=new Float32Array(max);
this.sway=new Float32Array(max);
this.swayDir=new Float32Array(max);
this.bounce=new Float32Array(max);
this.width=new Float32Array(max);
this.trailInt=new Float32Array(max);
this.trailT=new Float32Array(max);
this.style=new Float32Array(max);
this.flags=new Uint8Array(max);
this.l1=[this.size,this.life,this.maxLife,this.grav,this.drag,this.s0,this.s1,this.alpha,this.fadeIn,
this.fadeStart,this.spin,this.flut,this.ph,this.sway,this.swayDir,this.bounce,this.width,
this.trailInt,this.trailT,this.style];
this.l3=[this.pos,this.vel,this.c0,this.c1];
this.l4=[this.col,this.prm];

var g=new THREE.BufferGeometry();
this.attrs=[
new THREE.BufferAttribute(this.pos,3),new THREE.BufferAttribute(this.vel,3),
new THREE.BufferAttribute(this.col,4),new THREE.BufferAttribute(this.size,1),
new THREE.BufferAttribute(this.prm,4)
];
var names=['position','aVel','aColor','aSize','aParams'];
for(var i=0;i<this.attrs.length;i++){
this.attrs[i].setUsage(THREE.DynamicDrawUsage);
g.setAttribute(names[i],this.attrs[i]);
}
if(sorted){
this.order=new Uint16Array(max);
this.keys=new Float32Array(max);
this.index=new THREE.BufferAttribute(this.order,1);
this.index.setUsage(THREE.DynamicDrawUsage);
g.setIndex(this.index);
}
g.setDrawRange(0,0);
this.geometry=g;
this.points=new THREE.Points(g,material);
this.points.name='FX.'+name;
this.points.frustumCulled=false;
this.points.renderOrder=renderOrder;
this.points.onBeforeRender=onParticlesBeforeRender;
}

Pool.prototype.emit=function(s){
if(this.count>=this.max)return-1;
var i=this.count++,i3=i*3,i4=i*4;
this.pos[i3]=s.x;this.pos[i3+1]=s.y;this.pos[i3+2]=s.z;
this.vel[i3]=s.vx;this.vel[i3+1]=s.vy;this.vel[i3+2]=s.vz;
this.c0[i3]=s.r0;this.c0[i3+1]=s.g0;this.c0[i3+2]=s.b0;
if(s.r1<0){this.c1[i3]=s.r0;this.c1[i3+1]=s.g0;this.c1[i3+2]=s.b0;}
else{this.c1[i3]=s.r1;this.c1[i3+1]=s.g1;this.c1[i3+2]=s.b1;}
this.life[i]=0;
this.maxLife[i]=s.life>0.01?s.life:0.01;
this.grav[i]=s.grav;this.drag[i]=s.drag;
this.s0[i]=s.size0;this.s1[i]=s.size1<0?s.size0:s.size1;
this.alpha[i]=s.alpha;this.fadeIn[i]=s.fadeIn;this.fadeStart[i]=s.fadeStart<0.999?s.fadeStart:0.999;
this.spin[i]=s.spin;this.flut[i]=s.flutter;this.ph[i]=s.phase;
this.sway[i]=s.sway;this.swayDir[i]=s.swayDir;this.bounce[i]=s.bounce;this.width[i]=s.width;
this.trailInt[i]=s.trailInt;this.trailT[i]=s.trailInt*state.rng();
this.style[i]=s.style;this.flags[i]=s.flags;
this.size[i]=s.size0;
this.col[i4]=s.r0;this.col[i4+1]=s.g0;this.col[i4+2]=s.b0;
this.col[i4+3]=s.fadeIn>0?0:s.alpha;
this.prm[i4]=s.shape;this.prm[i4+1]=s.angle;this.prm[i4+2]=s.width;this.prm[i4+3]=s.add;
return i;
};

Pool.prototype.kill=function(i){
var last= --this.count;
if(i===last)return;
var k,a;


for(k=0;k<this.l1.length;k++){a=this.l1[k];a[i]=a[last];}
this.flags[i]=this.flags[last];
var i3=i*3,l3=last*3;
for(k=0;k<this.l3.length;k++){a=this.l3[k];a[i3]=a[l3];a[i3+1]=a[l3+1];a[i3+2]=a[l3+2];}
var i4=i*4,l4=last*4;
for(k=0;k<this.l4.length;k++){a=this.l4[k];a[i4]=a[l4];a[i4+1]=a[l4+1];a[i4+2]=a[l4+2];a[i4+3]=a[l4+3];}
};

Pool.prototype.update=function(dt){
var g=CFG.GRAVITY;
var pos=this.pos,vel=this.vel,col=this.col,prm=this.prm,c0=this.c0,c1=this.c1;
var i=0;
while(i<this.count){
var i3=i*3,i4=i*4;
var ml=this.maxLife[i];
var life=this.life[i]+dt;
var fl=this.flags[i];
if(life>=ml){
if(fl&F_BURST)fireworkBurst(pos[i3],pos[i3+1],pos[i3+2],this.style[i]);
this.kill(i);
continue;
}
this.life[i]=life;
var t=life/ml;
var vx=vel[i3],vy=vel[i3+1]-g*this.grav[i]*dt,vz=vel[i3+2];
var dr=this.drag[i];
if(dr>0){var f=1/(1+dr*dt);vx*=f;vy*=f;vz*=f;}
var px=pos[i3]+vx*dt,py=pos[i3+1]+vy*dt,pz=pos[i3+2]+vz*dt;
var ph=this.ph[i];
if(fl&F_FLUTTER){
var fq=this.flut[i];
var sw=this.sway[i]*Math.sin(life*fq*0.42+ph)*dt;
px+=Math.cos(this.swayDir[i])*sw;
pz+=Math.sin(this.swayDir[i])*sw;
prm[i4+2]=this.width[i]*Math.cos(life*fq+ph);
}
if((fl&F_GROUND)&&py<0.012){
py=0.012;
vy=vy<0? -vy*this.bounce[i]:vy;
if(vy<0.35)vy=0;
vx*=0.55;vz*=0.55;
this.spin[i]*=0.5;
}
pos[i3]=px;pos[i3+1]=py;pos[i3+2]=pz;
vel[i3]=vx;vel[i3+1]=vy;vel[i3+2]=vz;

var e=1-(1-t)*(1-t);
this.size[i]=this.s0[i]+(this.s1[i]-this.s0[i])*e;
col[i4]=c0[i3]+(c1[i3]-c0[i3])*t;
col[i4+1]=c0[i3+1]+(c1[i3+1]-c0[i3+1])*t;
col[i4+2]=c0[i3+2]+(c1[i3+2]-c0[i3+2])*t;
var a=this.alpha[i];
var fi=this.fadeIn[i];
if(fi>0&&t<fi)a*=t/fi;
var fs=this.fadeStart[i];
if(t>fs)a*=1-(t-fs)/(1-fs);
if(fl&F_TWINKLE)a*=0.4+0.6*Math.abs(Math.sin(life*21+ph*7));
col[i4+3]=a;
var sp=this.spin[i];
if(sp!==0)prm[i4+1]+=sp*dt;
if(fl&F_TRAIL){
var tt=this.trailT[i]-dt,n=0;
while(tt<=0&&n<4){
emitTrail(this,i,-tt,a);
tt+=this.trailInt[i];
n++;
}
if(tt<=0)tt=this.trailInt[i];
this.trailT[i]=tt;
}
i++;
}
};


Pool.prototype.sortBy=function(cx,cy,cz,fx,fy,fz){
var n=this.count,order=this.order,keys=this.keys,pos=this.pos,i;
for(i=0;i<n;i++){
order[i]=i;
keys[i]=(pos[i*3]-cx)*fx+(pos[i*3+1]-cy)*fy+(pos[i*3+2]-cz)*fz;
}
var gap=1;
while(gap<n/3)gap=gap*3+1;
for(;gap>0;gap=(gap-1)/3){
for(i=gap;i<n;i++){
var o=order[i],k=keys[o],j=i;
while(j>=gap&&keys[order[j-gap]]<k){order[j]=order[j-gap];j-=gap;}
order[j]=o;
}
}
};

Pool.prototype.upload=function(){
var n=this.count;
this.geometry.setDrawRange(0,n);
this.points.visible=n>0;
if(n===0&&this.lastUploaded===0)return;
this.lastUploaded=n;
if(n===0)return;
for(var i=0;i<this.attrs.length;i++){
var at=this.attrs[i];
at.updateRange.offset=0;
at.updateRange.count=n*at.itemSize;
at.needsUpdate=true;
}
if(this.sorted){
this.index.updateRange.offset=0;
this.index.updateRange.count=n;
this.index.needsUpdate=true;
}
};

Pool.prototype.clear=function(){this.count=0;this.geometry.setDrawRange(0,0);this.points.visible=false;};

function onParticlesBeforeRender(renderer,scene,camera){
state.lastCamera=camera;
if(!state.material|| !tmpV2)return;
if(!state.pointMaxChecked){

state.pointMaxChecked=true;

try{
var lim=TC.Main&&TC.Main.glLimits?TC.Main.glLimits():null,max=lim&&lim.pointSizeMax;
if(!max){var gl=renderer.getContext(),range=gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE);max=range?range[1]:0;}
if(max>1)state.material.uniforms.uMaxSize.value=Math.min(480,max);
}catch(e){}
}
renderer.getDrawingBufferSize(tmpV2);
var u=state.material.uniforms.uView.value;
if(u.x!==tmpV2.x||u.y!==tmpV2.y)u.set(tmpV2.x,tmpV2.y);
}


function getCamera(){return state.camera||state.lastCamera;}



function viewBasis(){
var cam=getCamera(),v=state.view;
if(cam&&cam.isPerspectiveCamera){
cam.getWorldPosition(tmpA);
cam.getWorldDirection(tmpB);
v.tv=Math.tan(U.deg2rad(cam.fov)/2);
v.th=v.tv*(cam.aspect||1);
}else{
tmpA.set(-0.05,2.22,15.5);
tmpB.set(0.1,-1.36,-10.5).normalize();
v.tv=Math.tan(U.deg2rad(25));
v.th=v.tv*0.45;
}
return v;
}



function viewAnchor(u,R,out){
var v=viewBasis();
var fx=tmpB.x,fz=tmpB.z,fl=Math.sqrt(fx*fx+fz*fz);
if(fl<1e-4){fx=0;fz= -1;}else{fx/=fl;fz/=fl;}
var rx= -fz,rz=fx;
var dx=fx+rx*u*v.th,dz=fz+rz*u*v.th;
var dl=Math.sqrt(dx*dx+dz*dz);dx/=dl;dz/=dl;
var cx=tmpA.x,cz=tmpA.z;
var b=cx*dx+cz*dz,c=cx*cx+cz*cz-R*R;
var disc=b*b-c;
var t;
if(disc>=0&& -b+Math.sqrt(disc)>0)t= -b+Math.sqrt(disc);
else t=40;
var px=cx+dx*t,pz=cz+dz*t;
var pr=Math.sqrt(px*px+pz*pz)||1;
px*=R/pr;pz*=R/pr;
out.set(px,0,pz);
return Math.sqrt((px-cx)*(px-cx)+(pz-cz)*(pz-cz));
}


function heightForScreenY(D,ys){
var v=state.view;
var pitch=Math.asin(U.clamp(tmpB.y,-1,1));
var elev=pitch+Math.atan((0.5-ys)*2*v.tv);
return tmpA.y+D*Math.tan(elev);
}




function distScale(x,y,z){
viewBasis();
var dx=x-tmpA.x,dy=y-tmpA.y,dz=z-tmpA.z;
return U.clamp(Math.sqrt(dx*dx+dy*dy+dz*dz)/40,0.75,2.4);
}

function emitTrail(pool,i,backT,a){
var dst=state.glow;
if(dst.count>dst.max*0.9)return;
var i3=i*3,i4=i*4,s=spec();
var rocket=(pool.flags[i]&F_BURST)!==0;
s.x=pool.pos[i3]-pool.vel[i3]*backT;
s.y=pool.pos[i3+1]-pool.vel[i3+1]*backT;
s.z=pool.pos[i3+2]-pool.vel[i3+2]*backT;
var j=rocket?0.8:0.25;
s.vx=pool.vel[i3]*0.04+rnd(-j,j);
s.vy=pool.vel[i3+1]*0.04+rnd(-j,j);
s.vz=pool.vel[i3+2]*0.04+rnd(-j,j);
s.life=rocket?rnd(0.4,0.65):rnd(0.35,0.55);
s.size0=pool.size[i]*(rocket?0.8:0.6);
s.size1=s.size0*0.25;
s.alpha=a*(rocket?0.85:0.6);
s.fadeStart=0.1;
if(rocket){
s.r0=COL.gold.r;s.g0=COL.gold.g;s.b0=COL.gold.b;
s.r1=COL.ember.r*0.6;s.g1=COL.ember.g*0.6;s.b1=COL.ember.b*0.6;
}else{
s.r0=pool.col[i4];s.g0=pool.col[i4+1];s.b0=pool.col[i4+2];
s.r1=s.r0*0.35;s.g1=s.g0*0.35;s.b1=s.b0*0.35;
}
s.grav=rocket?0.25:0.12;s.drag=1.8;
s.shape=SH_GLOW;
s.add=rocket?0.6:0.5;
s.flags=(rocket||(pool.flags[i]&F_TWINKLE))?F_TWINKLE:0;
s.phase=rnd(0,6.28);
dst.emit(s);
}








var FLASH_CAP={gap:0.34,gapReduced:1.0,last:{sky: -1e9,rope: -1e9}};

function reducedNow(){try{return!!(TC.UI&&TC.UI.fx&&TC.UI.fx.reduced&&TC.UI.fx.reduced());}catch(e){return false;}}
function flashOk(lane){
var P=typeof window!=='undefined'?window.performance:null;
var t=(P&&typeof P.now==='function'?P.now():Date.now())/1000,rm=false,L=lane==='rope'?'rope':'sky';
try{rm= !!(TC.UI&&TC.UI.fx&&TC.UI.fx.reduced&&TC.UI.fx.reduced());}catch(e){rm=false;}
if(t-FLASH_CAP.last[L]<(rm?FLASH_CAP.gapReduced:FLASH_CAP.gap))return false;
FLASH_CAP.last[L]=t;
return true;
}


function fireworkBurst(x,y,z,style){
var base=Math.floor(style+1e-4),frac=style-base,fwk=frac>0.05?frac*2:1;
var Q=state.Q,kind=Math.floor(base/16),pal=FW_PALETTES[(base%16)%FW_PALETTES.length];
var ca=COL[pal[0]],cb=COL[pal[1]];
if(kind===FW_WILLOW){ca=COL.gold;cb=COL.spark;}
var n=Math.round(Q.fwSparks*(kind===FW_RING?0.7:kind===FW_WILLOW?0.85:1));
var s,i;
var k=distScale(x,y,z);

var nx= -tmpB.x+rnd(-0.5,0.5),ny=rnd(-0.4,0.6),nz= -tmpB.z+rnd(-0.5,0.5);
var nl=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;nx/=nl;ny/=nl;nz/=nl;

var ux= -nz,uy=0,uz=nx;
var ul=Math.sqrt(ux*ux+uz*uz);
if(ul<1e-3){ux=1;uy=0;uz=0;ul=1;}
ux/=ul;uy/=ul;uz/=ul;
var wx=ny*uz-nz*uy,wy=nz*ux-nx*uz,wz=nx*uy-ny*ux;
var golden=2.39996323;
var baseSpeed=(kind===FW_WILLOW?8.5:kind===FW_RING?11.5:11)*fwk;
var phase0=rnd(0,6.28);
var boost=1.25;
for(i=0;i<n;i++){
s=spec();
var dx,dy,dz;
if(kind===FW_RING&&i<n*0.8){
var ang=(i/(n*0.8))*Math.PI*2+phase0;
dx=Math.cos(ang)*ux+Math.sin(ang)*wx;
dy=Math.cos(ang)*uy+Math.sin(ang)*wy;
dz=Math.cos(ang)*uz+Math.sin(ang)*wz;
}else{
var yy=1-2*(i+0.5)/n,rr=Math.sqrt(Math.max(0,1-yy*yy)),ph=i*golden+phase0;
dx=Math.cos(ph)*rr;dy=yy;dz=Math.sin(ph)*rr;
}
var sp=baseSpeed*rnd(0.94,1.06)*(kind===FW_RING&&i>=n*0.8?0.45:1);
s.x=x;s.y=y;s.z=z;
s.vx=dx*sp;s.vy=dy*sp+(kind===FW_WILLOW?1.5:0.6);s.vz=dz*sp;
var c=(i&1)?cb:ca;
if(kind===FW_RING&&i>=n*0.8)c=cb;
s.r0=c.r*boost;s.g0=c.g*boost;s.b0=c.b*boost;
s.r1=c.r*0.6;s.g1=c.g*0.6;s.b1=c.b*0.6;
s.life=kind===FW_WILLOW?rnd(2.1,2.7):rnd(1.4,1.9);
s.size0=(kind===FW_WILLOW?0.42:0.5)*k;s.size1=s.size0*0.6;
s.alpha=1;s.fadeStart=kind===FW_WILLOW?0.45:0.6;
s.grav=kind===FW_WILLOW?0.5:0.28;
s.drag=kind===FW_WILLOW?1.7:1.3;
s.shape=SH_STREAK;
s.add=0.35;
s.flags=F_TRAIL|(state.rng()<0.3?F_TWINKLE:0);
s.trailInt=Q.fwTrail*(kind===FW_WILLOW?0.8:1);
s.phase=rnd(0,6.28);
state.glow.emit(s);
}

if(flashOk('sky')){
s=spec();
s.x=x;s.y=y;s.z=z;
setCol(s,ca,cb,0.6);
s.life=0.32;s.size0=3.4*k;s.size1=5.5*k;s.alpha=0.8;s.fadeStart=0.1;
s.shape=SH_GLOW;s.add=1;
state.glow.emit(s);
s=spec();
s.x=x;s.y=y;s.z=z;
setCol(s,COL.white,ca);
s.life=0.16;s.size0=1.2*k;s.size1=1.9*k;s.alpha=1;s.fadeStart=0.2;
s.shape=SH_GLOW;s.add=0.8;
state.glow.emit(s);
}
try{TC.Events.emit('fx:firework',x,y,z);}catch(e){}
}

function launchRocket(u,style){
var D=viewAnchor(u,CFG.BOUNDARY_RADIUS+1.6,tmpC);
var k=U.clamp(D/40,0.75,2.4);
var burstY=U.clamp(heightForScreenY(D,rnd(0.2,0.34)),13,60);
var T=rnd(1.0,1.3);
var y0=0.6;
var s=spec();
s.x=tmpC.x;s.y=y0;s.z=tmpC.z;

var inward=rnd(1.5,4)/T;
var r=Math.sqrt(s.x*s.x+s.z*s.z)||1;
s.vx= -s.x/r*inward+rnd(-0.8,0.8);
s.vz= -s.z/r*inward+rnd(-0.8,0.8);
s.vy=(burstY-y0)/T+0.5*CFG.GRAVITY*T;
s.life=T;
setCol(s,COL.white,COL.gold);
s.size0=0.42*k;s.size1=0.32*k;s.alpha=1;s.fadeStart=0.98;
s.grav=1;s.drag=0;
s.shape=SH_GLOW;s.add=0.7;
s.flags=F_TRAIL|F_BURST;
s.trailInt=state.Q.rocketTrail;
s.style=style;
state.glow.emit(s);

if(!flashOk('rope'))return;
s=spec();
s.x=tmpC.x;s.y=0.8;s.z=tmpC.z;
setCol(s,COL.spark,COL.ember);
s.life=0.25;s.size0=1.1*k;s.size1=1.6*k;s.alpha=0.9;s.fadeStart=0.1;
s.shape=SH_GLOW;s.add=1;
state.glow.emit(s);
}


function launchRocketAt(bi,style){
var B=state.fwBursts&&state.fwBursts[bi|0];
if(!B)return;
viewBasis();
var D=Math.sqrt((B.x-tmpA.x)*(B.x-tmpA.x)+(B.z-tmpA.z)*(B.z-tmpA.z));
var k=U.clamp(D/40,0.75,2.4),T=rnd(1.0,1.25),y0=0.6;
var s=spec();
s.x=B.x+rnd(-1.2,1.2);s.y=y0;s.z=B.z+rnd(-1.2,1.2);
s.vx=(B.x-s.x)/T;s.vz=(B.z-s.z)/T;
s.vy=(B.y-y0)/T+0.5*CFG.GRAVITY*T;
s.life=T;
setCol(s,COL.white,COL.gold);
s.size0=0.42*k;s.size1=0.32*k;s.alpha=1;s.fadeStart=0.98;
s.grav=1;s.drag=0;
s.shape=SH_GLOW;s.add=0.7;
s.flags=F_TRAIL|F_BURST;
s.trailInt=state.Q.rocketTrail;
s.style=style+B.scale/2;
state.glow.emit(s);
if(!flashOk('rope'))return;
s=spec();
s.x=B.x;s.y=0.8;s.z=B.z;
setCol(s,COL.spark,COL.ember);
s.life=0.25;s.size0=1.1*k;s.size1=1.6*k;s.alpha=0.9;s.fadeStart=0.1;
s.shape=SH_GLOW;s.add=1;
state.glow.emit(s);
}








var FW_SCREEN={uMin:0.12,uMax:0.62,yTop:0.25,yBot:0.41,radiusOfHalfW:0.5,radiusOfHalfH:0.3};
function sixAnchor(n){
var R=state.lastRope,CD=TC.CameraDirector;
if(!R||state.time-R.t>2.5|| !CD|| !CD.framingFor)return false;
var cam=getCamera(),aspect=cam&&cam.aspect?cam.aspect:0.45;
var F=CD.framingFor('boundary',aspect);
if(!F)return false;
var d=U.dirFromAngleDeg(R.angle),S=CFG.POS.STRIKER,Rr=CFG.BOUNDARY_RADIUS;
var bd=S.x*d.x+S.z*d.z,c0=S.x*S.x+S.z*S.z-Rr*Rr,tt= -bd+Math.sqrt(Math.max(0,bd*bd-c0));
var px=S.x+d.x*tt,pz=S.z+d.z*tt;

var cx=px-d.x*F.inset,cy=F.height+F.rise*2,cz=pz-d.z*F.inset;
var tx=px+d.x*F.beyond,ty=F.lookY,tz=pz+d.z*F.beyond;
var fx=tx-cx,fy=ty-cy,fz=tz-cz,fl=Math.sqrt(fx*fx+fy*fy+fz*fz);
fx/=fl;fy/=fl;fz/=fl;
var rx= -fz,rz=fx,rl=Math.sqrt(rx*rx+rz*rz);rx/=rl;rz/=rl;
var ux= -rz*fy,uy=rz*fx-rx*fz,uz=rx*fy;
var tv=Math.tan(U.deg2rad(F.fov)/2),th=tv*aspect;
var plane=F.inset+3;
var bursts=[],side=state.rng()<0.5? -1:1;
for(var i=0;i<n;i++){
var u=side*rnd(FW_SCREEN.uMin,FW_SCREEN.uMax),ys=rnd(FW_SCREEN.yTop,FW_SCREEN.yBot);
side= -side;
var dx=fx+rx*u*th+ux*(1-2*ys)*tv,dy=fy+uy*(1-2*ys)*tv,dz=fz+rz*u*th+uz*(1-2*ys)*tv;
var t=plane/Math.max(0.2,dx*d.x+dz*d.z);
var bx=cx+dx*t,by=cy+dy*t,bz=cz+dz*t;

var depth=t*(dx*fx+dy*fy+dz*fz);
var radius=Math.min(depth*th*FW_SCREEN.radiusOfHalfW,depth*tv*FW_SCREEN.radiusOfHalfH);
bursts.push({x:bx,y:Math.max(9,by),z:bz,scale:U.clamp(radius/7.4,0.45,1.2)});
}
state.fwBursts=bursts;

state.fwFountains=[];
var nf=state.Q.fountains,halfW=F.inset*th;
for(var f=0;f<nf;f++){
var lat=(nf===1?0: -0.8+1.6*f/(nf-1))*halfW*0.9,ang=lat/Rr;
var ca=Math.cos(ang),sa=Math.sin(ang);
state.fwFountains.push({x:(px*ca+pz*sa)*(Rr+1.2)/Rr,z:(-px*sa+pz*ca)*(Rr+1.2)/Rr,k:U.clamp(F.inset/40,0.75,2.4)});
}
return true;
}


var MAX_TIMERS=48,MAX_FOUNTAINS=6;
var T_ROCKET=1,T_CONFETTI=2,T_FOUNTAIN=3,T_ROCKET_AT=4,T_FOUNTAIN_AT=5;

function makeTimers(){
return{delay:new Float32Array(MAX_TIMERS),kind:new Uint8Array(MAX_TIMERS),a:new Float32Array(MAX_TIMERS),b:new Float32Array(MAX_TIMERS),
c:new Float32Array(MAX_TIMERS)};
}
function addTimer(delay,kind,a,b,c){
var T=state.timers;
for(var i=0;i<MAX_TIMERS;i++){
if(T.kind[i]===0){T.delay[i]=delay;T.kind[i]=kind;T.a[i]=a;T.b[i]=b;T.c[i]=c||0;return true;}
}
return false;
}
function updateTimers(dt){
var T=state.timers;
for(var i=0;i<MAX_TIMERS;i++){
var k=T.kind[i];
if(k===0)continue;
T.delay[i]-=dt;
if(T.delay[i]>0)continue;
T.kind[i]=0;
if(k===T_ROCKET)launchRocket(T.a[i],T.b[i]);
else if(k===T_ROCKET_AT)launchRocketAt(T.a[i],T.b[i],T.c[i]);
else if(k===T_CONFETTI)spawnConfetti(T.a[i]);
else if(k===T_FOUNTAIN)startFountain(T.a[i],T.b[i]);
else if(k===T_FOUNTAIN_AT)startFountainAt(T.a[i],T.b[i],T.c[i]);
}
}

function makeFountains(){
return{active:new Uint8Array(MAX_FOUNTAINS),x:new Float32Array(MAX_FOUNTAINS),z:new Float32Array(MAX_FOUNTAINS),
time:new Float32Array(MAX_FOUNTAINS),acc:new Float32Array(MAX_FOUNTAINS),k:new Float32Array(MAX_FOUNTAINS)};
}
function startFountain(u,dur){
var D=viewAnchor(u,CFG.BOUNDARY_RADIUS+1.2,tmpC);
startFountainAt(tmpC.x,tmpC.z,dur,U.clamp(D/40,0.75,2.4));
}

function startFountainAt(x,z,dur,k){
var F=state.fountains;
if(!(k>0)){viewBasis();k=U.clamp(Math.sqrt((x-tmpA.x)*(x-tmpA.x)+(z-tmpA.z)*(z-tmpA.z))/40,0.75,2.4);}
for(var i=0;i<MAX_FOUNTAINS;i++){
if(!F.active[i]){
F.active[i]=1;F.x[i]=x;F.z[i]=z;F.time[i]=dur;F.acc[i]=0;F.k[i]=k;
return;
}
}
}
function updateFountains(dt){
var F=state.fountains,rate=state.Q.fountainRate;
for(var i=0;i<MAX_FOUNTAINS;i++){
if(!F.active[i])continue;
F.time[i]-=dt;
if(F.time[i]<=0){F.active[i]=0;continue;}
var ramp=Math.min(1,F.time[i]/0.5);
F.acc[i]+=rate*dt*ramp;
while(F.acc[i]>=1){
F.acc[i]-=1;
var s=spec();
s.x=F.x[i]+rnd(-0.25,0.25);s.y=0.5;s.z=F.z[i]+rnd(-0.25,0.25);
var a=rnd(0,6.283),h=rnd(0,1.3);
s.vx=Math.cos(a)*h;s.vz=Math.sin(a)*h;s.vy=rnd(8.5,12.5);
s.r0=COL.gold.r*1.2;s.g0=COL.gold.g*1.2;s.b0=COL.gold.b*1.2;
s.r1=COL.ember.r;s.g1=COL.ember.g*0.7;s.b1=COL.ember.b*0.5;
s.life=rnd(0.7,1.05);
s.size0=rnd(0.2,0.28)*F.k[i];s.size1=s.size0*0.4;
s.alpha=1;s.fadeStart=0.45;
s.grav=1;s.drag=0.6;
s.shape=SH_STREAK;s.add=0.55;
s.flags=state.rng()<0.4?F_TWINKLE:0;
s.phase=rnd(0,6.28);
if(state.glow.emit(s)<0){F.acc[i]=0;break;}
}
}
}

function spawnConfetti(count){
var v=viewBasis();
var fx=tmpB.x,fy=tmpB.y,fz=tmpB.z;

var rx= -fz,rz=fx,rl=Math.sqrt(rx*rx+rz*rz)||1;rx/=rl;rz/=rl;
for(var i=0;i<count;i++){
var d=rnd(2.2,9.5);
var halfW=d*v.th*1.15,halfH=d*v.tv;
var s=spec();
var lx=rnd(-halfW,halfW);
var ly=rnd(halfH*0.25,halfH*1.35);
s.x=tmpA.x+fx*d+rx*lx;
s.y=tmpA.y+fy*d+ly;
s.z=tmpA.z+fz*d+rz*lx;
s.vx=rnd(-0.5,0.5);s.vy=rnd(-1.2,-0.2);s.vz=rnd(-0.5,0.5);
var c=COL[CONFETTI_COLS[Math.floor(state.rng()*CONFETTI_COLS.length)]];
setCol(s,c,null);
s.life=rnd(4.2,6.2);
s.size0=rnd(0.07,0.11);
s.alpha=1;s.fadeIn=0.02;s.fadeStart=0.82;
s.grav=0.3;s.drag=2.1;
s.shape=SH_RECT;s.add=0;
s.angle=rnd(0,6.28);s.spin=rnd(-4,4);
s.width=0.45;s.flutter=rnd(5,11);s.phase=rnd(0,6.28);
s.sway=rnd(0.5,1.2);s.swayDir=rnd(0,6.28);
s.flags=F_FLUTTER;
if(state.solid.emit(s)<0)break;
}
}











var MARKER_LEN={
yorker:{name:'YORKER',hex:'#44E4F4',cb:'#0072B2',form:'disc'},
full:{name:'FULL',hex:'#C8F03C',cb:'#56B4E9',form:'dot'},
good:{name:'GOOD LENGTH',hex:'#F4ECD8',cb:'#F4ECD8',form:'ring'},
short:{name:'SHORT',hex:'#F5A524',cb:'#E69F00',form:'dashed'},
bouncer:{name:'BOUNCER',hex:'#FF3A44',cb:'#D55E00',form:'double'}
};
var MARKER_FORMS=['disc','dot','ring','dashed','double'];


function markerLook(dist,cb){
var P=TC.Physics,id=P&&typeof P.classifyLength==='function'&&typeof dist==='number'&&isFinite(dist)?P.classifyLength(dist):null;
var L=MARKER_LEN[id];
if(!L)return{len:null,name:'',hex:MARKER_LEN.full.hex,form:'dot'};
return{len:id,name:L.name,hex:cb?L.cb:L.hex,form:cb?L.form:'dot'};
}
function markerCb(){try{return document.documentElement.classList.contains('tc-cb');}catch(e){return false;}}
function stumpsZ(){return CFG&&CFG.PITCH&&typeof CFG.PITCH.STRIKER_STUMPS_Z==='number'?CFG.PITCH.STRIKER_STUMPS_Z:10.06;}

function dashedRingGeometry(inner,outer,n,fill,segs){
var pos=[],idx=[],v=0;
for(var k=0;k<n;k++){
var a0=(k+0.5*(1-fill))/n*Math.PI*2,a1=a0+fill/n*Math.PI*2;
for(var s=0;s<=segs;s++){
var a=a0+(a1-a0)*s/segs,ca=Math.cos(a),sa=Math.sin(a);
pos.push(inner*ca,inner*sa,0,outer*ca,outer*sa,0);
if(s>0)idx.push(v-2,v-1,v+1,v-2,v+1,v);
v+=2;
}
}
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));
g.setIndex(idx);
return g;
}


function markerForms(m){
if(m.forms)return m.forms;
var flat=function(name,mesh,order){mesh.name=name;mesh.rotation.x= -Math.PI/2;mesh.renderOrder=order;mesh.visible=false;m.group.add(mesh);return mesh;};
m.forms={
disc:flat('disc',new THREE.Mesh(new THREE.CircleGeometry(0.25,32),m.ringMat),3),
discShade:flat('discShade',new THREE.Mesh(new THREE.CircleGeometry(0.3,32),m.shadeMat),2),
dash:flat('dashes',new THREE.Mesh(dashedRingGeometry(0.17,0.25,6,0.62,5),m.ringMat),3),
outer:flat('outer',new THREE.Mesh(new THREE.RingGeometry(0.31,0.38,40),m.ringMat),3),
outerShade:flat('outerShade',new THREE.Mesh(new THREE.RingGeometry(0.27,0.42,40),m.shadeMat),2)
};
return m.forms;
}
var markerCols={};
function markerColor(hex){return markerCols[hex]||(markerCols[hex]=new THREE.Color(hex).convertSRGBToLinear());}

function dressMarker(m,look){
if(m.look&&m.look.hex===look.hex&&m.look.form===look.form){m.look=look;return;}
var c=markerColor(look.hex);
m.ringMat.color.copy(c);m.dotMat.color.copy(c);m.haloMat.color.copy(c);m.glowMat.color.copy(c);
var f=look.form;
if(f!=='dot'||m.forms){
var F=markerForms(m);
F.disc.visible=F.discShade.visible=f==='disc';F.dash.visible=f==='dashed';F.outer.visible=F.outerShade.visible=f==='double';
}
m.shade.visible=f!=='disc';
m.ring.visible=f==='dot'||f==='ring'||f==='double';
m.dot.visible=f==='dot';
m.halo.visible=f!=='dashed'&&f!=='double';
m.look=look;
}

function buildMarker(root){
var lime=COL.lime;
var group=new THREE.Group();
group.name='FX.PitchMarker';
function mat(opacity){
return new THREE.MeshBasicMaterial({color:lime,transparent:true,opacity:opacity,depthWrite:false,
polygonOffset:true,polygonOffsetFactor: -2,polygonOffsetUnits: -2,fog:false});
}
var ringMat=mat(0.95),dotMat=mat(0.95),haloMat=mat(0.28);


var glowMat=mat(0.45),shadeMat=mat(0.72);
glowMat.map=radialTexture(64,[[0,'rgba(255,255,255,0.9)'],[0.45,'rgba(255,255,255,0.5)'],[1,'rgba(255,255,255,0)']]);
shadeMat.color.setHex(0x0E1210);
var glow=new THREE.Mesh(new THREE.CircleGeometry(0.55,32),glowMat);
var shade=new THREE.Mesh(new THREE.RingGeometry(0.13,0.3,40),shadeMat);
var ring=new THREE.Mesh(new THREE.RingGeometry(0.17,0.25,40),ringMat);
var dot=new THREE.Mesh(new THREE.CircleGeometry(0.07,24),dotMat);
var halo=new THREE.Mesh(new THREE.RingGeometry(0.25,0.4,40),haloMat);
glow.name='glow';shade.name='shade';ring.name='ring';dot.name='dot';halo.name='halo';
[glow,shade].forEach(function(m){m.rotation.x= -Math.PI/2;m.renderOrder=2;group.add(m);});
[ring,dot,halo].forEach(function(m){m.rotation.x= -Math.PI/2;m.renderOrder=3;group.add(m);});
group.visible=false;
root.add(group);
return{group:group,ring:ring,dot:dot,halo:halo,shade:shade,ringMat:ringMat,dotMat:dotMat,haloMat:haloMat,glowMat:glowMat,shadeMat:shadeMat,t:0,life:Infinity,
look:null,forms:null};
}

var MARKER_MIN_PX=12;
var MVP={h:0};
try{window.addEventListener('resize',function(){MVP.h=0;},{passive:true});}catch(e){}

function markerK(m){
var cam=getCamera();
if(!cam|| !cam.isPerspectiveCamera)return 1;
if(!MVP.h)MVP.h=window.innerHeight||800;
cam.getWorldPosition(tmpA);
var d=tmpA.distanceTo(m.group.position);
if(!(d>0.1))return 1;
var px=0.25/d/Math.tan(cam.fov*Math.PI/360)/2*MVP.h;
return px>0?U.clamp(MARKER_MIN_PX/px,1,3):1;
}



var STRETCH_SIN=0.2,STRETCH_MAX=1.7;
function markerStretch(m){
if(!state.bcView)return 1;
var cam=getCamera();
if(!cam)return 1;
cam.getWorldPosition(tmpA);
var d=tmpA.distanceTo(m.group.position);
if(!(d>0.1))return 1;
return U.clamp(STRETCH_SIN/Math.max(0.04,(tmpA.y-m.group.position.y)/d),1,STRETCH_MAX);
}

var MARKER_FADE_S=0.14;
function updateMarker(dt){
var m=state.marker;
if(!m|| !m.group.visible)return;
m.t+=dt;
var out=m.life<Infinity?U.clamp(1-(m.t-m.life)/MARKER_FADE_S,0,1):1;
if(out<=0){m.group.visible=false;return;}
var intro=U.easeOutBack(U.clamp(m.t/0.28,0,1));
var pulse=Math.sin(m.t*Math.PI*2*1.4);
var sc=(1.6-0.6*intro)*(1+0.06*pulse)*markerK(m);
m.group.scale.set(sc,1,sc*1.45*markerStretch(m));
var fade=U.clamp(m.t/0.18,0,1)*out*out*(3-2*out);
m.ringMat.opacity=fade*(0.82+0.16*pulse);
m.dotMat.opacity=fade*(0.9-0.1*pulse);
m.haloMat.opacity=fade*(0.18+0.14*(0.5+0.5*pulse));
m.halo.scale.setScalar(1+0.12*(0.5+0.5*pulse));
m.glowMat.opacity=fade*0.45;m.shadeMat.opacity=fade*0.72;
}







var FLASH={halfArcDeg:14,height:4.4,dur:1.9,pulses:2.3,add:0.15,bandIn:0.9,bandOut:1.2,near:17,maxK:2.8};


var FOUR_FLASH={dur:1.05,waveSec:0.42,height:0.42,band:1.25,sparks:0.7};







var SIX_LED={halfArcDeg:25,dur:1.3,chase:0.3,spill:0.32,spillAlone:0.6,boards:72,h:1.05,inset:0.05,lean:10};
var BAND_VERT=[
'uniform float uR;','uniform float uW;',
'varying vec2 vUv;',
'void main() {',
'  vUv = uv;',
'  float r = uR + (uv.y - 0.5) * uW;',
'  vec3 p = vec3(position.x * r, position.y, position.z * r);',
'  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);',
'}'
].join('\n');
var FLASH_VERT=[
'varying vec2 vUv;',
'void main() {',
'  vUv = uv;',
'  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
'}'
].join('\n');
var FLASH_FRAG=[
'uniform vec3 uColor;',
'uniform float uOpacity;',
'uniform float uAdd;',
'uniform float uTime;',
'uniform float uBand;',
'uniform float uWave;',
'varying vec2 vUv;',
'void main() {',
'  float ends = smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x);',
'  float a;',
'  vec3 col = uColor;',
'  float low;',
'  if (uBand > 0.5) {',
'    float across = sin(3.14159 * vUv.y);',
'    a = across * across;',
'    low = a;',
'    col = mix(col, vec3(1.0), a * 0.25);',
'  } else {',
'    float y = vUv.y;',
'    float streak = 0.72 + 0.28 * sin(vUv.x * 70.0 - uTime * 4.0) * sin(vUv.x * 23.0 + uTime * 1.7);',
'    a = pow(1.0 - y, 0.85) * streak;',
'    low = pow(1.0 - y, 2.5);',
'    col = mix(col, vec3(1.0), (1.0 - smoothstep(0.0, 0.12, y)) * 0.3);',
'  }',
'  if (uWave >= 0.0) {',
'    float dx = abs(vUv.x - 0.5) * 2.0;',
'    float wv = exp(-pow((dx - uWave) * 6.0, 2.0)) * (1.0 - 0.6 * smoothstep(0.6, 1.2, uWave));',
'    float core = exp(-dx * dx * 18.0) * (1.0 - smoothstep(0.0, 0.8, uWave));',
'    a = a * 0.5 + (wv + 0.75 * core) * low * 0.95;',
'    col = mix(col, vec3(1.0), clamp(wv + core, 0.0, 1.0) * 0.6);',
'  }',
'  a *= ends * uOpacity;',
'  if (a < 0.003) discard;',
'  vec4 enc = linearToOutputTexel(vec4(col, 1.0));',
'  gl_FragColor = vec4(enc.rgb * a, a * (1.0 - uAdd));',
'}'
].join('\n');






var LED_FRAG=[
'uniform vec3 uColor;','uniform float uOpacity;','uniform float uAdd;','uniform float uT;',
'uniform float uRy;','uniform float uHalf;','uniform float uEvery;','uniform float uChase;',
'varying vec2 vUv;',
'void main() {',
'  float W = 6.28318531 / '+SIX_LED.boards.toFixed(1)+';',
'  float th = uRy - uHalf + 2.0 * uHalf * vUv.x;',
'  float u = (3.14159265 - th) / W;',
'  float i = mod(floor(u), '+SIX_LED.boards.toFixed(1)+'), f = fract(u);',
'  float seam = smoothstep(0.0, 0.05, f) * smoothstep(1.0, 0.95, f);',
'  float on = 1.0 - step(0.5, mod(i, uEvery));',
'  float dth = mod(3.14159265 - (floor(u) + 0.5) * W - uRy + 3.14159265, 6.28318531) - 3.14159265;',
'  float d = abs(dth) / uHalf, sg = dth < 0.0 ? -1.0 : 1.0;',
'  float lit = step(d, uT / uChase) * (1.0 - step(1.0, d));',
'  float stripe = step(0.55, fract(f * 2.5 + vUv.y * 0.8 * sg + sg * uT * 1.6));',
'  vec3 col = mix(uColor, vec3(1.0), stripe * 0.22);',
'  float face = (0.88 + 0.12 * sin(3.14159 * f)) * (0.9 + 0.1 * step(0.5, fract(vUv.y * 9.0)));',
'  float a = seam * on * lit * face * uOpacity;',
'  if (a < 0.003) discard;',
'  vec4 enc = linearToOutputTexel(vec4(col, 1.0));',
'  gl_FragColor = vec4(enc.rgb * a, a * (1.0 - uAdd));',
'}'
].join('\n');
function ledMaterial(){
return premultipliedBlending(new THREE.ShaderMaterial({
uniforms:{uColor:{value:COL.lime.clone()},uOpacity:{value:0},uAdd:{value:0},
uT:{value:0},uRy:{value:0},uHalf:{value:U.deg2rad(SIX_LED.halfArcDeg)},uEvery:{value:1},
uChase:{value:SIX_LED.chase}},
vertexShader:FLASH_VERT,fragmentShader:LED_FRAG,side:THREE.DoubleSide
}));
}
function flashMaterial(band){
return premultipliedBlending(new THREE.ShaderMaterial({
uniforms:{uColor:{value:COL.lime.clone()},uOpacity:{value:0},uAdd:{value:FLASH.add},
uTime:{value:0},uBand:{value:band?1:0},uWave:{value: -1},
uR:{value:CFG.BOUNDARY_RADIUS+(FLASH.bandOut-FLASH.bandIn)/2},uW:{value:FLASH.bandIn+FLASH.bandOut}},
vertexShader:band?BAND_VERT:FLASH_VERT,fragmentShader:FLASH_FRAG,side:THREE.DoubleSide
}));
}



function bandGeometry(rIn,rOut,halfArc,segs){
var pos=[],uv=[],idx=[];
for(var i=0;i<=segs;i++){
var t=i/segs,a= -halfArc+2*halfArc*t,s=Math.sin(a),c=Math.cos(a);
pos.push(s,0,c,s,0,c);
uv.push(t,0,t,1);
if(i<segs){var b=i*2;idx.push(b,b+1,b+2,b+1,b+3,b+2);}
}
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
g.setIndex(idx);
return g;
}

function buildFlash(root){
var R=CFG.BOUNDARY_RADIUS,h=U.deg2rad(FLASH.halfArcDeg);
var group=new THREE.Group();
group.name='FX.BoundaryFlash';
var curtainMat=flashMaterial(false);
var curtainGeo=new THREE.CylinderGeometry(R+0.15,R+0.15,1,32,1,true,-h,h*2);
curtainGeo.translate(0,0.5,0);
var curtain=new THREE.Mesh(curtainGeo,curtainMat);
curtain.renderOrder=4;
curtain.frustumCulled=false;
var bandMat=flashMaterial(true);
bandMat.polygonOffset=true;bandMat.polygonOffsetFactor= -2;bandMat.polygonOffsetUnits= -2;
var band=new THREE.Mesh(bandGeometry(1,1,h*1.05,32),bandMat);
band.position.y=0.03;
band.renderOrder=4;
band.frustumCulled=false;

var L=SIX_LED,hl=U.deg2rad(L.halfArcDeg),rb=(CFG.BOARDS_RADIUS||64.5)-0.04-L.inset,rt=rb+L.h*Math.sin(U.deg2rad(L.lean));
var ledGeo=new THREE.CylinderGeometry(rt,rb,L.h,40,1,true,-hl,hl*2);
ledGeo.translate(0,0.05+L.h/2,0);
var ledMat=ledMaterial();
var leds=new THREE.Mesh(ledGeo,ledMat);
leds.renderOrder=4;
leds.frustumCulled=false;
leds.visible=false;
group.add(curtain);group.add(band);group.add(leds);
group.visible=false;
root.add(group);
return{group:group,curtain:curtain,band:band,curtainMat:curtainMat,bandMat:bandMat,leds:leds,ledMat:ledMat,t:0,active:false,k:1,
four:false,dur:FLASH.dur};
}

function flashScale(f){
var cam=getCamera();
if(!cam)return 1;
cam.getWorldPosition(tmpA);
var R=CFG.BOUNDARY_RADIUS,ry=f.group.rotation.y,px=Math.sin(ry)*R,pz=Math.cos(ry)*R;
var d=Math.sqrt((px-tmpA.x)*(px-tmpA.x)+tmpA.y*tmpA.y+(pz-tmpA.z)*(pz-tmpA.z));
return U.clamp(d/FLASH.near,1,FLASH.maxK);
}

function updateFlashes(dt){
for(var i=0;i<state.flashes.length;i++){
var f=state.flashes[i];
if(!f.active)continue;
f.t+=dt;
var k=f.t/f.dur;
if(k>=1){f.active=false;f.group.visible=false;continue;}
var c=Math.cos(f.t*Math.PI*2*FLASH.pulses);
var pulse=f.four?1:0.5+0.5*c*c;
var env=U.smoothstep(0,0.04,k)*(1-U.smoothstep(f.four?0.35:0.55,1,k));
var dk=f.k=f.k+(flashScale(f)-f.k)*Math.min(1,dt*6);
if(!f.four){

var le=U.smoothstep(0,0.05,k)*(1-U.smoothstep(0.75,1,k));
f.ledMat.uniforms.uT.value=f.t;
f.ledMat.uniforms.uOpacity.value=0.95*le*(f.soft?0.6:1);
f.bandMat.uniforms.uOpacity.value=(f.leds.visible?SIX_LED.spill:SIX_LED.spillAlone)*le*(f.t<SIX_LED.chase?f.t/SIX_LED.chase:1);
f.bandMat.uniforms.uWave.value= -1;
f.bandMat.uniforms.uW.value=(FLASH.bandIn+FLASH.bandOut)*dk;
continue;
}
var wave=f.four?f.t/FOUR_FLASH.waveSec: -1;
f.curtainMat.uniforms.uOpacity.value=pulse*env*(f.soft?0.6:1);
f.curtainMat.uniforms.uTime.value=f.t;
f.curtainMat.uniforms.uWave.value=wave;
f.bandMat.uniforms.uOpacity.value=env*(0.7+0.3*pulse)*(f.soft?0.6:1);
f.bandMat.uniforms.uWave.value=wave;
f.bandMat.uniforms.uW.value=(FLASH.bandIn+FLASH.bandOut)*dk*(f.four?FOUR_FLASH.band:1);
f.curtain.scale.y=FLASH.height*(f.four?FOUR_FLASH.height:1)*dk*(0.8+0.2*pulse)*
(0.5+0.5*U.easeOutCubic(U.clamp(k*(f.four?9:5),0,1)));
}
}




function drawnLift(drawnR,y){return Math.max(0,drawnR-(y>0?y:0));}

function BallVisual(){
ensureShared();
var r=BALL.radius,Q=state.Q;
this.radius=r;
this.object=new THREE.Group();
this.object.name='FX.Ball';
this.mesh=new THREE.Group();
this.spinner=new THREE.Group();
this.mesh.add(this.spinner);
this.object.add(this.mesh);

var geo=new THREE.SphereGeometry(r,Q.ballSegs[0],Q.ballSegs[1]);
var mat=new THREE.MeshPhongMaterial({
map:state.tex.ball,color:0xffffff,specular:new THREE.Color(0x4a3a36),shininess:48,
specularMap:specTex(0,(TC.BallLook&&TC.BallLook.STAGES)||6),
emissive:new THREE.Color(0x3a0508),emissiveIntensity:1
});
var rim=this._rim=new THREE.Color(BALL.rim[0],BALL.rim[1],BALL.rim[2]);
mat.onBeforeCompile=function(shader){
shader.uniforms.uRim={value:rim};
shader.fragmentShader='uniform vec3 uRim;\n'+shader.fragmentShader.replace(
'#include <envmap_fragment>',
'#include <envmap_fragment>\n'+
'  float rimF = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);\n'+
'  outgoingLight += uRim * pow(rimF, '+BALL.rimPow.toFixed(2)+');'
);
};
this._zone=0;this._zoneOn=false;
this._rimK=1;this._haloK2=1;this._colour='red';this._wearStage=0;
this.ball=new THREE.Mesh(geo,mat);
this.ball.name='FX.BallMesh';
this.ball.rotation.z=BALL.seamTilt;
this.ball.castShadow=false;
this.spinner.add(this.ball);


var haloMat=new THREE.SpriteMaterial({map:state.tex.soft,color:COL.halo,transparent:true,
opacity:BALL.haloOpacity,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
this.halo=new THREE.Sprite(haloMat);
this.halo.scale.set(r*BALL.haloScale,r*BALL.haloScale,1);
this.halo.renderOrder=2;
this.halo.visible= !state.noHalo;
this.mesh.add(this.halo);


var olMat=new THREE.SpriteMaterial({map:state.tex.ring,color:0x12080a,transparent:true,
opacity:BALL.outlineOpacity,depthWrite:false,fog:false});
this.outline=new THREE.Sprite(olMat);
this.outline.name='FX.BallOutline';
this.outline.scale.set(r*BALL.outlineScale,r*BALL.outlineScale,1);
this.outline.renderOrder=3;
this.mesh.add(this.outline);


var shMat=new THREE.MeshBasicMaterial({map:state.tex.shadow,color:0x000000,transparent:true,opacity:0.7,
depthWrite:false,polygonOffset:true,polygonOffsetFactor: -3,polygonOffsetUnits: -3});
this.shadow=new THREE.Mesh(state.shadowGeo,shMat);
this.shadow.name='FX.BallShadow';
this.shadow.renderOrder=1;
this.object.add(this.shadow);


var N=BALL.trailSegs;
this._tPos=new Float32Array(N*2*3);
this._tDir=new Float32Array(N*2*3);
var side=new Float32Array(N*2),tt=new Float32Array(N*2),idx=[];
this._tJit=new Float32Array(N*2);
for(var i=0;i<N;i++){
side[i*2]= -1;side[i*2+1]=1;
tt[i*2]=tt[i*2+1]=i/(N-1);
if(i<N-1){var a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}
}
var tg=new THREE.BufferGeometry();
this._aTPos=new THREE.BufferAttribute(this._tPos,3).setUsage(THREE.DynamicDrawUsage);
this._aTDir=new THREE.BufferAttribute(this._tDir,3).setUsage(THREE.DynamicDrawUsage);
tg.setAttribute('position',this._aTPos);
tg.setAttribute('aDir',this._aTDir);
tg.setAttribute('aSide',new THREE.BufferAttribute(side,1));
tg.setAttribute('aT',new THREE.BufferAttribute(tt,1));
this._aTJit=new THREE.BufferAttribute(this._tJit,1).setUsage(THREE.DynamicDrawUsage);
tg.setAttribute('aJit',this._aTJit);
tg.setIndex(idx);
var tm=premultipliedBlending(new THREE.ShaderMaterial({
uniforms:{uWidth:{value:r},uAlpha:{value:0},uColor:{value:COL.trail.clone()},uColor2:{value:COL.trail.clone()},
uStyle:{value:0},uTime:{value:0},uJag:{value:0},uAdd:{value:0.3}},
vertexShader:TRAIL_VERT,fragmentShader:TRAIL_FRAG,side:THREE.DoubleSide
}));
this.trail=new THREE.Mesh(tg,tm);
this.trail.name='FX.BallTrail';
this.trail.frustumCulled=false;
this.trail.renderOrder=2;
this.trail.visible=false;
this.object.add(this.trail);

this.HN=40;
this._hist=new Float32Array(this.HN*4);
this._hHead= -1;this._hCount=0;
this.position=new THREE.Vector3(0,0.5,0);
this.velocity=new THREE.Vector3();
this.speed=0;
this._last=new THREE.Vector3(0,0.5,0);
this._hasLast=false;
this._time=0;
this._trailOn= !state.trailOff;
this._trailI=0;
this._visible=true;
if(state.ballColour!=='red')this.setColour(state.ballColour);
else if(state.ballWear)this.setWear(state.ballWear);
this._q=new THREE.Quaternion();
this._axis=new THREE.Vector3();
this._camPos=new THREE.Vector3();
this._scale=1;
this._lift=0;
this._style=TRAIL_STYLES.default;
this._styleName='default';
this._jitT=0;
this._sparkAcc=0;
this._custom=new THREE.Color(1,1,1);
this._dist=10;
if(state.root)state.root.add(this.object);
state.balls.push(this);
}






var TRAIL_STYLES={


default:{id:0,span:BALL.trailTime,width:0.95,alpha:0.72,add:0.22,lo:BALL.trailSpeedLo,hi:BALL.trailSpeedHi,sparks:0,far:0,halo:'halo',haloK:1.08},
color:{id:1,span:0.11,width:1.25,alpha:0.95,add:0.3,lo:6,hi:16,sparks:0,far:1,halo:null,haloK:1.15},

flame:{id:2,span:0.16,width:2.1,alpha:1.0,add:0.28,lo:3.5,hi:11,sparks:1,far:1,halo:'fireHalo',haloK:1.35},
lightning:{id:3,span:0.12,width:0.85,alpha:1.0,add:0.3,lo:3.5,hi:11,sparks:0.45,far:1,halo:'boltCore',haloK:1.25}
};


var TRAIL_FAR={base:0.7,per:22,max:2.2};






BallVisual.prototype.setTrailStyle=function(opts){
var name=opts&&typeof opts==='object'?opts.style:opts;
if(!TRAIL_STYLES[name])name='default';
var st=TRAIL_STYLES[name],u=this.trail.material.uniforms;
this._style=st;this._styleName=name;
var hex=opts&&typeof opts==='object'&&typeof opts.color==='string'&& /^#[0-9a-fA-F]{6}$/.test(opts.color)?opts.color:null;
if(name==='color'){
this._custom.set(hex||PALETTE_HEX.lime).convertSRGBToLinear();
u.uColor.value.copy(this._custom);u.uColor2.value.copy(this._custom).multiplyScalar(0.75);
}else if(name==='flame'){
u.uColor.value.copy(COL.flameCore);u.uColor2.value.copy(COL.flameTail);
}else if(name==='lightning'){
if(hex)this._custom.set(hex).convertSRGBToLinear();else this._custom.copy(COL.lime);
u.uColor.value.copy(COL.boltCore);u.uColor2.value.copy(this._custom);
}else{
u.uColor.value.copy(COL.trail);u.uColor2.value.copy(COL.trail);
}

this.halo.material.color.copy(st.halo?COL[st.halo]:this._custom);
u.uStyle.value=st.id;
u.uAdd.value=st.add;
u.uJag.value=0;
for(var i=0;i<this._tJit.length;i++)this._tJit[i]=0;
this._aTJit.needsUpdate=true;
return this;
};
BallVisual.prototype.getTrailStyle=function(){return this._styleName;};

BallVisual.prototype.setPosition=function(x,y,z){
if(typeof x==='object'&&x){z=x.z;y=x.y;x=x.x;}
this.position.set(x,y,z);
this._lift=drawnLift(this.radius*this._scale*BALL.visScale,y);
this.mesh.position.set(x,y+this._lift,z);
};
BallVisual.prototype.setVisible=function(b){
b= !!b;
if(b&& !this._visible){this.resetTrail();this._hasLast=false;}
this._visible=b;
this.object.visible=b;
};
BallVisual.prototype.setTrail=function(b){
this._trailOn= !!b&& !state.trailOff;
if(!b){this._trailI=0;this.trail.visible=false;}
};
BallVisual.prototype.resetTrail=function(){
this._hHead= -1;this._hCount=0;this._trailI=0;
this.trail.visible=false;
};





BallVisual.prototype.setColour=function(colour){
var white=colour==='white',pink=colour==='pink',m=this.ball.material;
this._colour=white?'white':pink?'pink':'red';
if(!state.tex.ballWhite&&white)state.tex.ballWhite=ballTexture(state.rng,true);
if(!state.tex.ballPink&&pink)state.tex.ballPink=ballTexture(U.makeRng(0x9157BA11),'pink');
m.map=white?state.tex.ballWhite:pink?state.tex.ballPink:state.tex.ball;
m.emissive.setHex(white?0x121214:pink?0x3a0a22:0x3a0508);
m.specular.setHex(white?0x707070:pink?0x6a5060:0x4a3a36);
m.shininess=white?60:pink?54:48;
m.needsUpdate=true;
this._rimK=white?0.3:pink?0.7:1;
this._haloK2=white?0.45:pink?0.75:1;
this._wearStage= -1;
this.setWear(state.ballWear);
return this;
};
BallVisual.prototype.getColour=function(){return this._colour;};






BallVisual.prototype.setWear=function(w){
var S=(TC.BallLook&&TC.BallLook.STAGES)||6,st=Math.max(0,Math.min(S-1,Math.round((+w||0)*(S-1))));
if(st===this._wearStage)return this;
this._wearStage=st;
var m=this.ball.material,col=this._colour,base=col==='white'?60:col==='pink'?54:48;
if(st===0)m.map=col==='white'?state.tex.ballWhite:col==='pink'?state.tex.ballPink:state.tex.ball;
else m.map=wornTex(col,st,S);
m.specularMap=specTex(st,S);
m.shininess=base*(1-0.55*st/(S-1));

var tk=(WORN[col]||WORN.red).tint,f=st/(S-1);
m.color.setRGB(1-tk[0]*f,1-tk[1]*f,1-tk[2]*f);
return this;
};
BallVisual.prototype.getWear=function(){return this._wearStage;};
function wornTex(col,st,S){
var k=col+st,T=state.wornTex||(state.wornTex={});
if(!T[k])T[k]=wornBallTexture(col,st,S);
return T[k];
}
function specTex(st,S){
var T=state.specTex||(state.specTex={});
if(!T[st])T[st]=wornSpecTexture(st,S);
return T[st];
}

BallVisual.prototype.setZone=function(on){this._zoneOn= !!on;return this;};
BallVisual.prototype.dispose=function(){
if(this.object.parent)this.object.parent.remove(this.object);
this.ball.geometry.dispose();this.ball.material.dispose();
this.halo.material.dispose();this.shadow.material.dispose();this.outline.material.dispose();
this.trail.geometry.dispose();this.trail.material.dispose();
var i=state.balls.indexOf(this);
if(i>=0)state.balls.splice(i,1);
};

BallVisual.prototype._pushHistory=function(){
this._hHead=(this._hHead+1)%this.HN;
var h=this._hHead*4;
this._hist[h]=this.position.x;this._hist[h+1]=this.position.y+(this._lift||0);this._hist[h+2]=this.position.z;
this._hist[h+3]=this._time;
if(this._hCount<this.HN)this._hCount++;
};

BallVisual.prototype._historyAt=function(t,out,o){
var H=this._hist,n=this._hCount,idx=this._hHead;
var newer=idx*4;
for(var k=1;k<n;k++){
var older=((idx-k+this.HN)%this.HN)*4;
var tn=H[newer+3],to=H[older+3];
if(t>=to){
var f=tn>to?(t-to)/(tn-to):0;
out[o]=H[older]+(H[newer]-H[older])*f;
out[o+1]=H[older+1]+(H[newer+1]-H[older+1])*f;
out[o+2]=H[older+2]+(H[newer+2]-H[older+2])*f;
return;
}
newer=older;
}
out[o]=H[newer];out[o+1]=H[newer+1];out[o+2]=H[newer+2];
};

BallVisual.prototype.update=function(dt){
if(!this._visible)return;
dt=dt||0;
this._time+=dt;
var p=this.position;

if(this._hasLast&&dt>0){
var vx=(p.x-this._last.x)/dt,vy=(p.y-this._last.y)/dt,vz=(p.z-this._last.z)/dt;
var sp=Math.sqrt(vx*vx+vy*vy+vz*vz);
if(sp>BALL.teleportSpeed){
this.resetTrail();
this.velocity.set(0,0,0);
}else{
var k=1-Math.exp(-30*dt);
this.velocity.x+=(vx-this.velocity.x)*k;
this.velocity.y+=(vy-this.velocity.y)*k;
this.velocity.z+=(vz-this.velocity.z)*k;
}
}else if(!this._hasLast){
this.velocity.set(0,0,0);
}
this._hasLast=true;
this._last.copy(p);
var v=this.velocity;
this.speed=v.length();


var ax=this._axis.set(v.z,0,-v.x);
var al=ax.length();
if(al>0.05&&dt>0){
ax.divideScalar(al);
var omega=Math.min(this.speed/this.radius,BALL.maxSpin);
this._q.setFromAxisAngle(ax,omega*dt);
this.spinner.quaternion.premultiply(this._q);
}else if(this.speed>0.05&&dt>0){

this._axis.set(1,0,0);
this._q.setFromAxisAngle(this._axis,Math.min(this.speed/this.radius,BALL.maxSpin)*dt*(v.y>0? -1:1));
this.spinner.quaternion.premultiply(this._q);
}


var scale=1,cam=getCamera();
if(cam&&cam.isPerspectiveCamera){
cam.getWorldPosition(this._camPos);
var dist=this._camPos.distanceTo(p);
var frac=(2*this.radius/Math.max(0.1,dist))/(2*Math.tan(U.deg2rad(cam.fov)/2));
var longEdge=Math.max(1,cam.aspect||1);
var maxB=BALL.maxBoost+(BALL.maxBoostFar-BALL.maxBoost)*U.smoothstep(BALL.boostNear,BALL.boostFar,dist);
scale=U.clamp(BALL.minScreenFrac*longEdge/frac,1,maxB);
}
this._scale=scale;
this.mesh.scale.setScalar(scale*BALL.visScale);





this._lift=drawnLift(this.radius*scale*BALL.visScale,p.y);
this.mesh.position.set(p.x,p.y+this._lift,p.z);
this.halo.material.opacity=Math.min(1,BALL.haloOpacity*(1+BALL.haloBoost*U.smoothstep(1.2,3,scale))*this._style.haloK*this._haloK2);
this._dist=cam&&cam.isPerspectiveCamera?this._camPos.distanceTo(p):10;

var zk=this._zoneOn?1:0;
if(this._zone!==zk){
this._zone=dt>0?U.damp(this._zone,zk,9,dt):zk;
if(Math.abs(this._zone-zk)<0.004)this._zone=zk;
var z=this._zone,R0=BALL.rim,R1=BALL.rimZone;
this._rim.setRGB((R0[0]+(R1[0]-R0[0])*z)*this._rimK,(R0[1]+(R1[1]-R0[1])*z)*this._rimK,(R0[2]+(R1[2]-R0[2])*z)*this._rimK);
}


var h=Math.max(0,p.y-this.radius);
var hk=U.smoothstep(0,4.5,h);
var sr=BALL.shadowRadius*BALL.visScale*(1-0.4*hk)*Math.max(1,scale*0.85);
this.shadow.position.set(p.x,0.012,p.z);
this.shadow.scale.set(sr*2,1,sr*2);
this.shadow.material.opacity=0.74*(1-0.8*U.smoothstep(0.1,9,h));
this.shadow.visible=h<25;


this._pushHistory();
var st=this._style;
var want=this._trailOn?U.smoothstep(st.lo,st.hi,this.speed):0;
this._trailI=U.damp(this._trailI,want,18,dt);
if(st.sparks>0&&this._trailI>0.2&&dt>0)this._shedSparks(dt);
if(this._trailOn&&this.speed>37&&dt>0&&state.inited&&state.glow&&state.quality!=='low'){
this._spdAcc=(this._spdAcc||0)+Math.min(1.6,(this.speed-35)*0.12)*dt*28;
var _sn=0;
while(this._spdAcc>=1&&_sn<3){
this._spdAcc-=1;_sn++;
var _ss=spec(),_bk=rnd(0.01,0.045);
_ss.x=p.x-v.x*_bk+rnd(-0.025,0.025);_ss.y=p.y-v.y*_bk+rnd(-0.025,0.025);_ss.z=p.z-v.z*_bk+rnd(-0.025,0.025);
_ss.vx=-v.x*0.08+rnd(-0.4,0.4);_ss.vy=-v.y*0.08+rnd(-0.2,0.35);_ss.vz=-v.z*0.08+rnd(-0.4,0.4);
setCol(_ss,COL.white,COL.spark,0.7);
_ss.life=rnd(0.07,0.14);_ss.size0=rnd(0.032,0.055)*Math.max(1,scale*0.75);_ss.size1=0.008;
_ss.alpha=0.58;_ss.fadeStart=0.25;_ss.shape=SH_STREAK;_ss.add=0.75;_ss.drag=3.0;
if(state.glow.emit(_ss)<0){this._spdAcc=0;break;}
}
}
if(this._trailI<0.01||this._hCount<2){this.trail.visible=false;return;}
this.trail.visible=true;
var N=BALL.trailSegs,P=this._tPos,D=this._tDir,i,o;
var span=st.span*(st.far?U.clamp(TRAIL_FAR.base+this._dist/TRAIL_FAR.per,1,TRAIL_FAR.max):1);
for(i=0;i<N;i++){
o=i*6;
this._historyAt(this._time-span*i/(N-1),P,o);
P[o+3]=P[o];P[o+4]=P[o+1];P[o+5]=P[o+2];
}
for(i=0;i<N;i++){
o=i*6;
var a=i===0?0:(i-1)*6,b=i===0?6:o;
var dx=P[a]-P[b],dy=P[a+1]-P[b+1],dz=P[a+2]-P[b+2];
if(dx*dx+dy*dy+dz*dz<1e-10){dx=v.x;dy=v.y;dz=v.z+1e-4;}
D[o]=D[o+3]=dx;D[o+1]=D[o+4]=dy;D[o+2]=D[o+5]=dz;
}
this._aTPos.needsUpdate=true;
this._aTDir.needsUpdate=true;
var u=this.trail.material.uniforms;
u.uWidth.value=this.radius*st.width*scale*BALL.visScale;
u.uAlpha.value=st.alpha*this._trailI;
u.uTime.value=this._time;
if(st.id===3){

this._jitT-=dt;
if(this._jitT<=0){
this._jitT=0.04;
var J=this._tJit,sgn=state.rng&&state.rng()<0.5? -1:1;
for(i=0;i<N;i++){
var k=i===0?0:sgn*(0.35+0.65*(state.rng?state.rng():0.5))*Math.min(1,i/2);
J[i*2]=J[i*2+1]=k;
sgn= -sgn;
}
this._aTJit.needsUpdate=true;
}
u.uJag.value=this.radius*1.9*scale;
}
};


BallVisual.prototype._shedSparks=function(dt){
if(!state.inited|| !state.glow)return;
var st=this._style,flame=st.id===2;
this._sparkAcc+=state.Q.trailSparkRate*st.sparks*this._trailI*dt;
var p=this.position,v=this.velocity,sc=Math.max(1,this._scale*0.8),n=0;
while(this._sparkAcc>=1&&n<8){
this._sparkAcc-=1;n++;
var s=spec(),back=rnd(0,0.035);
s.x=p.x-v.x*back+rnd(-0.03,0.03);s.y=p.y-v.y*back+rnd(-0.03,0.03);s.z=p.z-v.z*back+rnd(-0.03,0.03);
if(flame){
var ember=state.rng()<0.35;
s.vx=v.x*0.06+rnd(-1.2,1.2);s.vy=v.y*0.06+rnd(0.3,2.2);s.vz=v.z*0.06+rnd(-1.2,1.2);
if(ember){
setCol(s,COL.flameCore,COL.flameDeep);
s.life=rnd(0.35,0.6);s.size0=rnd(0.028,0.045)*sc;s.size1=0.01*sc;
s.shape=SH_STREAK;s.add=0.85;s.grav= -0.08;s.drag=1.6;s.flags=F_TWINKLE;
}else{
setCol(s,COL.flameCore,COL.flameTail,0.7);
s.life=rnd(0.16,0.3);s.size0=rnd(0.07,0.13)*sc;s.size1=s.size0*0.35;
s.shape=SH_GLOW;s.add=0.9;s.grav= -0.35;s.drag=3.2;
}
s.alpha=0.9;s.fadeStart=0.3;s.phase=rnd(0,6.28);
}else{
var a=rnd(0,6.283),sp=rnd(1.5,4.5);
s.vx=Math.cos(a)*sp;s.vy=rnd(-1.5,2.5);s.vz=Math.sin(a)*sp;
setCol(s,COL.white,COL.lime);
s.life=rnd(0.08,0.18);s.size0=rnd(0.02,0.035)*sc;s.size1=0.008*sc;
s.alpha=1;s.fadeStart=0.4;s.shape=SH_STREAK;s.add=0.95;s.drag=2;
}
if(state.glow.emit(s)<0){this._sparkAcc=0;break;}
}
};


function ensureShared(){
if(state.tex)return;
buildColors();
if(!state.rng)state.rng=U.makeRng(0x7f4a7c15);
tmpV2=new THREE.Vector2();tmpA=new THREE.Vector3();tmpB=new THREE.Vector3();
tmpC=new THREE.Vector3();
state.view={tv:0.466,th:0.21};
state.tex={
ball:ballTexture(state.rng),
blob:radialTexture(64,[[0,'rgba(255,255,255,1)'],[0.45,'rgba(255,255,255,0.75)'],[1,'rgba(255,255,255,0)']]),
soft:radialTexture(64,[[0,'rgba(255,255,255,1)'],[0.25,'rgba(255,255,255,0.55)'],[0.6,'rgba(255,255,255,0.12)'],[1,'rgba(255,255,255,0)']]),

shadow:radialTexture(64,[[0,'rgba(255,255,255,1)'],[0.5,'rgba(255,255,255,0.96)'],[0.78,'rgba(255,255,255,0.55)'],[1,'rgba(255,255,255,0)']]),
ring:radialTexture(128,[[0,'rgba(255,255,255,0)'],[0.77,'rgba(255,255,255,0)'],[0.82,'rgba(255,255,255,1)'],[0.92,'rgba(255,255,255,1)'],[1,'rgba(255,255,255,0)']])
};
state.shadowGeo=new THREE.PlaneGeometry(1,1);
state.shadowGeo.rotateX(-Math.PI/2);
}

function resolveQuality(q){
if(q==='low'||q==='high')return q;
if(q&&typeof q==='object')return(q.crowdDensity!==undefined&&q.crowdDensity<0.5)||q.shadows===false?'low':'high';
return'high';
}


var FX={};
FX.FLASH_CAP=FLASH_CAP;
FX._flashOk=flashOk;
FX._drawnLift=drawnLift;

FX.init=function(scene,opts){
opts=opts||{};
if(state.inited)FX.dispose();
ensureShared();
state.scene=scene;
state.quality=resolveQuality(opts.quality);
state.fxScale=opts.fxScale>0&&opts.fxScale<1? +opts.fxScale:1;
state.Q=scaleFx(QUALITY_SETTINGS[state.quality],state.fxScale);
state.trailOff=opts.trail===false;
state.noHalo=opts.halo===false;
state.camera=opts.camera||null;
state.time=0;
state.root=new THREE.Group();
state.root.name='FX';
scene.add(state.root);

var dpr=(window.devicePixelRatio||1);
state.material=premultipliedBlending(new THREE.ShaderMaterial({
uniforms:{
uView:{value:new THREE.Vector2((window.innerWidth||412)*dpr,(window.innerHeight||915)*dpr)},
uStreak:{value:0.035},
uMaxSize:{value:480}
},
vertexShader:PARTICLE_VERT,
fragmentShader:PARTICLE_FRAG
}));
state.pointMaxChecked=false;
state.solid=new Pool(state.Q.solid,true,state.material,5,'solid');
state.glow=new Pool(state.Q.glow,false,state.material,6,'glow');
state.root.add(state.solid.points);
state.root.add(state.glow.points);
state.timers=makeTimers();
state.fountains=makeFountains();
state.auras=makeAuras();
state.marker=buildMarker(state.root);
state.flashes=[buildFlash(state.root),buildFlash(state.root),buildFlash(state.root)];
for(var i=0;i<state.balls.length;i++)state.root.add(state.balls[i].object);
state.inited=true;
};

FX.setCamera=function(camera){state.camera=camera||null;};





FX.setScale=function(k){
k=k>0&&k<1? +k:1;
state.fxScale=k;
if(state.inited)state.Q=scaleFx(QUALITY_SETTINGS[state.quality],k);
return k;
};

FX.createBall=function(){return new BallVisual();};


FX.setBallColour=function(colour){
state.ballColour=colour==='white'||colour==='pink'?colour:'red';
ensureShared();
for(var i=0;i<state.balls.length;i++)state.balls[i].setColour(state.ballColour);
return state.ballColour;
};
FX.getBallColour=function(){return state.ballColour;};

FX.setBallWear=function(w){
state.ballWear=Math.max(0,Math.min(1,+w||0));
if(!state.tex)return 0;
for(var i=0;i<state.balls.length;i++)state.balls[i].setWear(state.ballWear);
return state.balls.length?state.balls[0].getWear():0;
};
FX.getBallWear=function(){return state.ballWear;};






FX.ballForMatch=function(m){
var f=typeof m==='string'?m:(m&&m.format)||'';
f=String(f).toUpperCase();
if(f==='TEST'||f==='FC'||f==='FIRST-CLASS'||f==='FIRSTCLASS')return'red';
if(f)return'white';
if(m&&typeof m==='object'&&m.oversLimit!==undefined&& !isFinite(m.oversLimit))return'red';
return'white';
};

FX.ballColours=function(colour){
if(colour==='pink')return{leather:'#E8559A',seam:'#1C1A24'};
return colour==='white'?{leather:'#F2F0E8',seam:'#2A2A36'}:{leather:CFG.COLORS.ball,seam:CFG.COLORS.seam};
};






FX.nets=function(opts){
if(!state.inited)return null;
if(!opts){if(state.nets)state.nets.visible=false;return null;}
if(!state.nets)state.nets=buildNets(state.root);
var g=state.nets,u=g.userData,near=opts.near>0?1:opts.near<0? -1:0;
g.position.set(typeof opts.x==='number'?opts.x:0,0,typeof opts.z==='number'?opts.z:11.75);

u.left.material=near<0?u.veil:u.full;
u.right.material=near>0?u.veil:u.full;
u.frameL.visible=near>=0;
u.frameR.visible=near<=0;
g.visible=true;
return g;
};



FX.netKit=function(){
return{texture:netTexture,geometry:netGeometry,boxes:boxesGeometry,
dims:{HALF:NETS.HALF,H:NETS.H,CELL:NETS.CELL,POLE:NETS.POLE,RAIL:NETS.RAIL,VEIL:NETS.VEIL}};
};



FX.showPitchMarker=function(x,z,life){
var m=state.marker;
if(!m)return;
m.group.position.set(x,0.004,z);
dressMarker(m,markerLook(stumpsZ()-z,markerCb()));
m.group.visible=true;
m.t=0;
m.life=typeof life==='number'&&life>0&&isFinite(life)?life:Infinity;
updateMarker(0);
};
FX.hidePitchMarker=function(){if(state.marker)state.marker.group.visible=false;};

FX.setBroadcastView=function(on){state.bcView= !!on;};

FX.markerLook=function(dist,cb){return markerLook(dist,!!cb);};
FX.MARKER_LEN=MARKER_LEN;
FX.MARKER_FORMS=MARKER_FORMS;

FX.markerInfo=function(){
var m=state.marker;
if(!m)return null;
var L=m.look||{},shown=[];
m.group.children.forEach(function(o){if(o.visible)shown.push(o.name);});
return{visible: !!m.group.visible,len:L.len||null,name:L.name||'',hex:L.hex||null,form:L.form||null,cb:markerCb(),
x:Math.round(m.group.position.x*100)/100,z:Math.round(m.group.position.z*100)/100,shown:shown};
};

function gx(p){return p&&typeof p.x==='number'?p.x:0;}
function gy(p){return p&&typeof p.y==='number'?p.y:0;}
function gz(p){return p&&typeof p.z==='number'?p.z:0;}


FX.batImpact=function(pos,strength,dir){
if(!state.inited)return;
var st=U.clamp(typeof strength==='number'?strength:0.7,0,1);
var x=gx(pos),y=gy(pos),z=gz(pos),s,i;
var bx=0,by=0,bz=0;
if(dir&&typeof dir.x==='number'){
var dl=Math.sqrt(dir.x*dir.x+dir.y*dir.y+dir.z*dir.z)||1;
bx=dir.x/dl;by=dir.y/dl;bz=dir.z/dl;
}


s=spec();
s.x=x;s.y=y;s.z=z;
setCol(s,COL.white,COL.spark);
s.life=0.085;s.size0=0.14+0.12*st;s.size1=0.26+0.2*st;s.alpha=0.9;s.fadeStart=0.1;
s.shape=SH_GLOW;s.add=1;
state.glow.emit(s);
s=spec();
s.x=x;s.y=y;s.z=z;
setCol(s,COL.white,COL.spark);

s.life=0.11+0.04*st;s.size0=0.08;s.size1=0.26+0.26*st;s.alpha=0.5;s.fadeStart=0.1;
s.shape=SH_RING;s.add=0.85;
state.glow.emit(s);
var n=Math.round((6+18*st)*state.Q.sparkMul);
for(i=0;i<n;i++){
s=spec();
var ux=rnd(-1,1),uy=rnd(-0.6,1),uz=rnd(-1,1);
var ul=Math.sqrt(ux*ux+uy*uy+uz*uz)||1;
ux=ux/ul+bx*0.9;uy=uy/ul+by*0.9+0.25;uz=uz/ul+bz*0.9;
ul=Math.sqrt(ux*ux+uy*uy+uz*uz)||1;
var sp=(3+7*st)*rnd(0.45,1.1);
s.x=x;s.y=y;s.z=z;
s.vx=ux/ul*sp;s.vy=uy/ul*sp;s.vz=uz/ul*sp;
setCol(s,COL.white,state.rng()<0.5?COL.spark:COL.ember);
s.life=rnd(0.18,0.42)*(0.8+0.4*st);
s.size0=rnd(0.028,0.05);s.size1=0.012;
s.alpha=1;s.fadeStart=0.35;
s.grav=0.9;s.drag=2.2;
s.shape=SH_STREAK;s.add=0.8;
s.flags=F_GROUND;s.bounce=0.3;
state.glow.emit(s);
}
};



FX.dust=function(pos,vel){
if(!state.inited)return;
var fx=0,fz=0;
if(vel&&typeof vel.x==='number'){
var hl=Math.sqrt(vel.x*vel.x+vel.z*vel.z);
if(hl>0.1){fx=vel.x/hl;fz=vel.z/hl;}
}
var px=gx(pos),pz=gz(pos);
if(Math.abs(px)>CFG.PITCH.WIDTH/2+0.1||Math.abs(pz)>CFG.PITCH.LENGTH_DRAWN/2){grassAt(px,pz,fx,fz);return;}
dustAt(px,Math.max(0.04,gy(pos)),pz,fx,fz);
};


function grassAt(x,z,fx,fz){
var s,i,k=state.Q.sparkMul,n=Math.max(2,Math.round(5*Math.min(1,k*1.6)));
for(i=0;i<n;i++){
s=spec();
var a=rnd(0,6.283),h=rnd(0.3,0.9);
s.x=x+rnd(-0.06,0.06);s.y=0.05+rnd(0,0.04);s.z=z+rnd(-0.06,0.06);
s.vx=Math.cos(a)*h+fx*rnd(0.8,2);s.vz=Math.sin(a)*h+fz*rnd(0.8,2);s.vy=rnd(0.25,0.7);
setCol(s,COL.grassMist,COL.grassDeep,0.9);
s.life=rnd(0.35,0.6);
s.size0=rnd(0.08,0.13);s.size1=rnd(0.3,0.45);
s.alpha=rnd(0.3,0.42);s.fadeIn=0.05;s.fadeStart=0.2;
s.grav= -0.02;s.drag=3.4;
s.shape=SH_PUFF;s.add=0;s.angle=rnd(0,6.28);s.spin=rnd(-0.8,0.8);
state.solid.emit(s);
}
var g=Math.max(2,Math.round(6*Math.min(1,k*1.6)));
for(i=0;i<g;i++){
s=spec();
var b=rnd(0,6.283),hh=rnd(0.3,1.1);
s.x=x;s.y=0.04;s.z=z;
s.vx=Math.cos(b)*hh+fx*rnd(1,2.6);s.vz=Math.sin(b)*hh+fz*rnd(1,2.6);s.vy=rnd(1.0,2.2);
setCol(s,COL.grassDeep,null);
s.life=rnd(0.35,0.6);
s.size0=rnd(0.018,0.03);
s.alpha=1;s.fadeStart=0.6;
s.grav=1;s.drag=1.2;
s.shape=SH_RECT;s.add=0;s.width=0.5;s.angle=rnd(0,6.28);s.spin=rnd(-8,8);
s.flags=F_GROUND;s.bounce=0.15;
state.solid.emit(s);
}
}


function dustAt(x,y,z,fx,fz){
var s,i;
var n=state.quality==='low'?6:11;
for(i=0;i<n;i++){
s=spec();
var a=rnd(0,6.283),h=rnd(0.55,1.85);
s.x=x+rnd(-0.09,0.09);s.y=y+rnd(0,0.07);s.z=z+rnd(-0.09,0.09);
s.vx=Math.cos(a)*h+fx*rnd(1.3,3.1);s.vz=Math.sin(a)*h+fz*rnd(1.3,3.1);
s.vy=rnd(0.4,1.25);
setCol(s,COL.tan,COL.tanDark,0.95);

s.life=rnd(0.58,0.98);
s.size0=rnd(0.11,0.19);s.size1=rnd(0.46,0.72);
s.alpha=rnd(0.42,0.58);s.fadeIn=0.05;s.fadeStart=0.2;
s.grav= -0.025;s.drag=2.8;
s.shape=SH_PUFF;s.add=0;s.angle=rnd(0,6.28);s.spin=rnd(-0.9,0.9);
state.solid.emit(s);
}
var g=state.quality==='low'?6:12;
for(i=0;i<g;i++){
s=spec();
var b=rnd(0,6.283),hh=rnd(0.5,1.7);
s.x=x;s.y=y;s.z=z;
s.vx=Math.cos(b)*hh+fx*rnd(1.1,3.2);s.vz=Math.sin(b)*hh+fz*rnd(1.1,3.2);s.vy=rnd(1.4,3.2);
var isBlade=(i%3===0);
setCol(s,isBlade?COL.grassDeep:COL.tanDark,null);
s.life=rnd(0.48,0.88);
s.size0=isBlade?rnd(0.032,0.055):rnd(0.025,0.042);
s.alpha=1;s.fadeStart=0.72;
s.grav=1;s.drag=0.75;
s.shape=SH_RECT;s.add=0;s.width=isBlade?0.34:0.6;s.angle=rnd(0,6.28);s.spin=rnd(-10,10);
s.flags=F_GROUND;s.bounce=0.2;
state.solid.emit(s);
}
}



var CHIP_COLS={};
function chipCols(hexes){
return hexes.map(function(hx){return CHIP_COLS[hx]||(CHIP_COLS[hx]=new THREE.Color(hx).convertSRGBToLinear());});
}



FX.stumpsHit=function(pos,dir,o){
if(!state.inited)return;
var x=gx(pos),y=gy(pos),z=gz(pos),s,i;
var bx=0,bz=1;
if(dir&&typeof dir.x==='number'){
var dl=Math.sqrt(dir.x*dir.x+dir.z*dir.z);
if(dl>0.01){bx=dir.x/dl;bz=dir.z/dl;}
}
if(!o){try{o=TC.StumpLook&&TC.StumpLook.hitFx?TC.StumpLook.hitFx(pos):null;}catch(eL){o=null;}}
var prop= !!(o&&o.chips),cols=prop?chipCols(o.chips):[COL.stump,COL.willow,COL.wood,COL.stump];
var n=prop?(cols.length?(state.quality==='low'?8:14):0):state.quality==='low'?14:24;
for(i=0;i<n;i++){
s=spec();
var a=rnd(0,6.283),h=rnd(0.5,2.5);
var fwd=rnd(1.5,5.5);
s.x=x+rnd(-0.12,0.12);s.y=U.clamp(y+rnd(-0.2,0.2),0.05,0.75);s.z=z;
s.vx=Math.cos(a)*h+bx*fwd;s.vz=Math.sin(a)*h+bz*fwd;s.vy=rnd(1.5,5.5);
setCol(s,cols[i%cols.length],null);
s.life=rnd(1.2,1.9);
s.size0=rnd(0.045,0.1);
s.alpha=1;s.fadeStart=0.75;
s.grav=1;s.drag=0.35;
s.shape=SH_RECT;s.add=0;s.width=rnd(0.12,0.24);s.angle=rnd(0,6.28);s.spin=rnd(-16,16);
s.flags=F_GROUND;s.bounce=0.28;
if(prop){s.size0=rnd(0.03,0.06);s.width=rnd(0.5,0.9);s.vy=rnd(0.8,3);s.bounce=0.15;}
state.solid.emit(s);
}
dustAt(x,0.05,z,bx,bz);
s=spec();
s.x=x;s.y=y;s.z=z;
setCol(s,COL.white,COL.cream);
s.life=0.12;s.size0=0.4;s.size1=0.8;s.alpha=0.9;s.fadeStart=0.1;
s.shape=SH_GLOW;s.add=1;
state.glow.emit(s);
s=spec();
s.x=x;s.y=y;s.z=z;
setCol(s,COL.cream,null);
s.life=0.22;s.size0=0.1;s.size1=0.9;s.alpha=0.7;s.fadeStart=0.2;
s.shape=SH_RING;s.add=0.8;
state.glow.emit(s);
};


FX.catchPuff=function(pos){
if(!state.inited)return;
var x=gx(pos),y=gy(pos),z=gz(pos),s,i,n=10;
for(i=0;i<n;i++){
s=spec();
var a=i/n*Math.PI*2+rnd(-0.2,0.2),sp=rnd(1.4,2.2);
s.x=x;s.y=y;s.z=z;
s.vx=Math.cos(a)*sp;s.vz=Math.sin(a)*sp;s.vy=rnd(0.2,0.9);
setCol(s,COL.puff,COL.cream);
s.life=rnd(0.4,0.6);
s.size0=0.1;s.size1=rnd(0.32,0.45);
s.alpha=0.55;s.fadeStart=0.25;
s.drag=4;s.shape=SH_PUFF;s.add=0;s.angle=rnd(0,6.28);
state.solid.emit(s);
}
s=spec();
s.x=x;s.y=y;s.z=z;
setCol(s,COL.white,COL.cream);
s.life=0.14;s.size0=0.25;s.size1=0.55;s.alpha=0.9;s.fadeStart=0.15;
s.shape=SH_GLOW;s.add=1;
state.glow.emit(s);
for(i=0;i<6;i++){
s=spec();
var b=rnd(0,6.283);
s.x=x;s.y=y;s.z=z;
s.vx=Math.cos(b)*3;s.vz=Math.sin(b)*3;s.vy=rnd(0.5,2);
setCol(s,COL.white,null);
s.life=rnd(0.15,0.25);s.size0=0.03;s.size1=0.01;
s.alpha=1;s.fadeStart=0.3;s.drag=3;
s.shape=SH_STREAK;s.add=0.9;
state.glow.emit(s);
}
};






FX.coinBurst=function(pos,count){
if(!state.inited)return;
var x=gx(pos),y=Math.max(0.05,gy(pos)),z=gz(pos),s,i;
var n=typeof count==='number'?Math.max(1,Math.min(40,Math.round(count))):state.Q.coins;
viewBasis();
var dx=x-tmpA.x,dy=y-tmpA.y,dz=z-tmpA.z;
var k=U.clamp(Math.sqrt(dx*dx+dy*dy+dz*dz)/11,0.8,6);
for(i=0;i<n;i++){
s=spec();
var a=rnd(0,6.283),h=rnd(0.6,1.9)*Math.sqrt(k);
s.x=x+rnd(-0.05,0.05)*k;s.y=y+rnd(0,0.05)*k;s.z=z+rnd(-0.05,0.05)*k;
s.vx=Math.cos(a)*h;s.vz=Math.sin(a)*h;s.vy=rnd(3.2,5.6)*Math.sqrt(k);
setCol(s,COL.coin,COL.coin);
s.life=rnd(1.0,1.35);
s.size0=rnd(0.11,0.145)*k;s.size1=s.size0*0.9;
s.alpha=1;s.fadeStart=0.78;
s.grav=1;s.drag=0.45;
s.shape=SH_COIN;s.add=0;s.angle=rnd(-0.5,0.5);
s.width=1;s.flutter=rnd(9,16);s.phase=rnd(0,6.28);s.sway=0;
s.flags=F_FLUTTER|F_GROUND;s.bounce=0.35;
if(state.solid.emit(s)<0)break;
}
s=spec();
s.x=x;s.y=y+0.1*k;s.z=z;
setCol(s,COL.gold,COL.coin);
s.life=0.22;s.size0=0.35*k;s.size1=0.8*k;s.alpha=0.85;s.fadeStart=0.15;
s.shape=SH_GLOW;s.add=0.9;
state.glow.emit(s);
for(i=0;i<6;i++){
s=spec();
s.x=x+rnd(-0.25,0.25)*k;s.y=y+rnd(0.1,0.6)*k;s.z=z+rnd(-0.25,0.25)*k;
s.vy=rnd(0.4,1.2);
setCol(s,COL.white,COL.gold);
s.life=rnd(0.35,0.6);s.size0=rnd(0.05,0.08)*k;s.size1=0.01;
s.alpha=1;s.fadeStart=0.2;s.drag=2;s.phase=rnd(0,6.28);
s.shape=SH_GLOW;s.add=1;s.flags=F_TWINKLE;
state.glow.emit(s);
}
try{TC.Events.emit('fx:coins',x,y,z,n);}catch(e){}
};






var AURA_MAX=4;


var AURA_CLEAR={x0: -0.2,x1:0.62,y0:0.16,y1:1.75,z0:8.2,z1:10.25};
var AURA={ringR:0.78,ringOffX: -0.14,ringOffZ:0.16,fadeIn:0.35,fadeOut:0.45};
var RING_VERT=[
'varying vec2 vP;',
'void main() {',
'  vP = position.xz;',
'  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
'}'].join('\n');
var RING_FRAG=[
'uniform float uTime;','uniform float uOpacity;','uniform vec3 uCore;','uniform vec3 uEdge;','uniform vec2 uClear;',
'varying vec2 vP;',
'void main() {',
'  float r = length(vP);',
'  float ang = atan(vP.y, vP.x);',
'  float lick = 0.5 + 0.25 * sin(ang * 7.0 + uTime * 5.3) + 0.25 * sin(ang * 12.0 - uTime * 8.7);',
'  float a = smoothstep(0.22, 0.5, r) * (1.0 - smoothstep(0.55 + 0.4 * lick, 1.0, r));',
'  a *= 0.78 + 0.22 * sin(uTime * 11.0 + ang * 3.0);',
'  if (dot(uClear, uClear) > 0.0) a *= 1.0 - 0.85 * smoothstep(0.1, 0.75, dot(vP / max(r, 1e-3), uClear));',
'  a *= uOpacity;',
'  if (a < 0.004) discard;',
'  vec3 col = mix(uCore, uEdge, smoothstep(0.4, 0.95, r));',
'  vec4 enc = linearToOutputTexel(vec4(col, 1.0));',
'  gl_FragColor = vec4(enc.rgb * a, a * 0.5);',
'}'].join('\n');
function makeAuraRing(){
var g=new THREE.CircleGeometry(1,40);
g.rotateX(-Math.PI/2);
var m=premultipliedBlending(new THREE.ShaderMaterial({
uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:COL.fireRing.clone()},uEdge:{value:COL.fireRingEdge.clone()},
uClear:{value:new THREE.Vector2(0,0)}},
vertexShader:RING_VERT,fragmentShader:RING_FRAG
}));
m.polygonOffset=true;m.polygonOffsetFactor= -2;m.polygonOffsetUnits= -2;
var mesh=new THREE.Mesh(g,m);
mesh.name='FX.FireRing';
mesh.renderOrder=3;
mesh.visible=false;
mesh.scale.setScalar(AURA.ringR);
state.root.add(mesh);
return mesh;
}
function makeAuras(){
var a=[];
for(var i=0;i<AURA_MAX;i++)a.push({obj:null,on:false,acc:0,t:0,fade:0,ring:makeAuraRing()});
return a;
}

function inAuraClear(x,y,z){
var C=AURA_CLEAR;
return x>C.x0&&x<C.x1&&y>C.y0&&y<C.y1&&z>C.z0&&z<C.z1;
}
FX.fireAura=function(target,on){
if(!state.inited|| !target)return;
var obj=target.isObject3D?target:(target.root&&target.root.isObject3D?target.root:null);
if(!obj)return;
var A=state.auras,i,free= -1;
for(i=0;i<AURA_MAX;i++){
if(A[i].obj===obj){A[i].on= !!on;return;}
if(free<0&& !A[i].obj)free=i;
}
if(!on)return;
if(free<0)free=0;
A[free].obj=obj;A[free].on=true;A[free].acc=0;A[free].t=0;A[free].fade=0;
};
FX.isFireAura=function(target){
if(!state.inited|| !target)return false;
var obj=target.isObject3D?target:target.root;
for(var i=0;i<AURA_MAX;i++)if(state.auras[i].obj===obj&&state.auras[i].on)return true;
return false;
};
function updateAuras(dt){
var A=state.auras,rate=state.Q.auraRate,St=CFG.POS.STRIKER;
for(var i=0;i<AURA_MAX;i++){
var au=A[i],ring=au.ring;
if(au.obj&& !au.obj.parent){au.obj=null;au.on=false;}

var want=au.obj&&au.on&&au.obj.visible?1:0;
au.fade=want?Math.min(1,au.fade+dt/AURA.fadeIn):Math.max(0,au.fade-dt/AURA.fadeOut);
if(!au.obj||au.fade<=0){if(ring.visible)ring.visible=false;if(!au.on)au.obj=null;continue;}
au.obj.getWorldPosition(tmpC);
var sc=au.obj.scale.y||1;
var atCrease=Math.abs(tmpC.x-St.x)<1.2&&Math.abs(tmpC.z-St.z)<1.2;
au.t+=dt;
ring.visible=true;
ring.position.set(tmpC.x+(atCrease?AURA.ringOffX:0),0.02,tmpC.z+(atCrease?AURA.ringOffZ:0));
ring.scale.setScalar(AURA.ringR*sc);
var ru=ring.material.uniforms;
ru.uTime.value=au.t;
ru.uOpacity.value=au.fade*(0.8+0.2*Math.sin(au.t*6.3));
if(atCrease)ru.uClear.value.set(0.86,-0.51);else ru.uClear.value.set(0,0);
if(!want|| !au.obj.visible)continue;
au.acc+=rate*dt;
var n=0;
while(au.acc>=1&&n<8){
au.acc-=1;n++;
var s=spec(),ember=state.rng()<0.28,ok=false;
for(var tries=0;tries<4&& !ok;tries++){

var a=rnd(0,6.283),hgt=Math.pow(state.rng(),1.5)*1.65*sc,rad=(0.28+0.16*state.rng())*sc*(1-0.35*hgt/1.8);
s.x=tmpC.x+Math.cos(a)*rad;s.y=tmpC.y+0.04+hgt;s.z=tmpC.z+Math.sin(a)*rad;
if(atCrease&&inAuraClear(s.x,s.y,s.z)){
s.x=2*tmpC.x-s.x;
ok= !inAuraClear(s.x,s.y,s.z);
}else ok=true;
s.vx= -Math.cos(a)*0.14;s.vz= -Math.sin(a)*0.14;
}
if(!ok)continue;
if(ember){
setCol(s,COL.flameCore,COL.flameDeep);
s.life=rnd(0.7,1.2);s.size0=rnd(0.03,0.05)*sc;s.size1=0.01;
s.shape=SH_STREAK;s.add=0.9;s.vy=rnd(1.6,2.9);s.drag=0.7;s.flags=F_TWINKLE;
s.alpha=0.95;s.fadeStart=0.5;
}else{

setCol(s,COL.flameCore,COL.flameTail,0.8);
s.life=rnd(0.45,0.8);s.size0=rnd(0.26,0.42)*sc;s.size1=s.size0*0.25;
s.vy=rnd(0.8,1.6);s.shape=SH_GLOW;s.add=0.38;s.drag=1.4;s.grav= -0.25;
s.alpha=0.9;s.fadeIn=0.1;s.fadeStart=0.3;
}
s.phase=rnd(0,6.28);
if(state.glow.emit(s)<0){au.acc=0;break;}
}
}
}




FX.fireworks=function(n){
if(!state.inited)return;
n=typeof n==='number'?Math.max(1,Math.min(16,Math.round(n))):6;
if(state.quality==='low')n=Math.max(1,Math.round(n*0.7));
var t=0.08,side=state.rng()<0.5? -1:1,i;
if(sixAnchor(n)){
for(i=0;i<n;i++){
var kd=i%5===2?FW_RING:i%5===4?FW_WILLOW:FW_PEONY;
addTimer(t,T_ROCKET_AT,i,kd*16+Math.floor(state.rng()*FW_PALETTES.length));
t+=rnd(0.22,0.4);
}
for(i=0;i<state.fwFountains.length;i++){
var FF=state.fwFountains[i];
addTimer(i*0.06,T_FOUNTAIN_AT,FF.x,FF.z,2.6);
}
return;
}
for(i=0;i<n;i++){
var u=side*rnd(0.22,0.82);
side= -side;
var kind=i%5===2?FW_RING:i%5===4?FW_WILLOW:FW_PEONY;
var style=kind*16+Math.floor(state.rng()*FW_PALETTES.length);
addTimer(t,T_ROCKET,u,style);
t+=rnd(0.2,0.42);
}
var nf=state.Q.fountains;
for(var f=0;f<nf;f++){
var uf=nf===1?0: -0.8+1.6*f/(nf-1);
addTimer(f*0.06,T_FOUNTAIN,uf,2.6);
}
};



FX.confetti=function(){};





FX.boundaryFlash=function(angleDeg,opts){
if(!state.inited)return;
var four= !!(opts&&opts.kind==='four');
var S=CFG.POS.STRIKER,d=U.dirFromAngleDeg(typeof angleDeg==='number'?angleDeg:0),R=CFG.BOUNDARY_RADIUS;
var b=S.x*d.x+S.z*d.z,c=S.x*S.x+S.z*S.z-R*R;
var t= -b+Math.sqrt(Math.max(0,b*b-c));
var px=S.x+d.x*t,pz=S.z+d.z*t;
state.lastRope={angle:typeof angleDeg==='number'?angleDeg:0,t:state.time};
var f=state.flashes[0];
for(var i=0;i<state.flashes.length;i++){
if(!state.flashes[i].active){f=state.flashes[i];break;}
if(state.flashes[i].t>f.t)f=state.flashes[i];
}
f.group.rotation.y=Math.atan2(px,pz);
f.group.visible=true;
f.active=true;
f.t=0;
f.four=four;
f.soft=reducedNow();
f.dur=four?FOUR_FLASH.dur:SIX_LED.dur;
f.curtainMat.uniforms.uColor.value.copy(four?COL.cream:COL.lime);
f.bandMat.uniforms.uColor.value.copy(four?COL.white:COL.lime);
f.k=flashScale(f);


var bk=opts&&opts.boards?String(opts.boards):'full';
f.curtain.visible=four;
f.leds.visible= !four&&(bk==='full'||bk==='sparse');
f.ledMat.uniforms.uRy.value=f.group.rotation.y;
f.ledMat.uniforms.uEvery.value=bk==='sparse'?3:1;
if(four)ropeSpray(f.group.rotation.y,f.k);
updateFlashes(0);
};

function ropeSpray(angleRad,k){
var R=CFG.BOUNDARY_RADIUS,n=Math.round(state.Q.flashSparks*FOUR_FLASH.sparks),s,i;
for(i=0;i<n;i++){
var side=i%2?1: -1,a=angleRad+side*rnd(0,0.05),sn=Math.sin(a),cs=Math.cos(a);
var along=side*rnd(3,11)*Math.sqrt(k);
s=spec();
s.x=sn*R;s.y=rnd(0.05,0.3);s.z=cs*R;
s.vx=cs*along+sn*rnd(-1,1.5);s.vz= -sn*along+cs*rnd(-1,1.5);s.vy=rnd(1.2,3.6)*Math.sqrt(k);
setCol(s,state.rng()<0.55?COL.white:COL.cream,COL.lime,0.85);
s.life=rnd(0.3,0.6);s.size0=rnd(0.1,0.18)*k;s.size1=s.size0*0.3;
s.alpha=1;s.fadeStart=0.35;s.grav=0.8;s.drag=2.2;
s.shape=SH_STREAK;s.add=0.6;s.flags=0;
if(state.glow.emit(s)<0)return;
}
s=spec();
s.x=Math.sin(angleRad)*R;s.y=0.45;s.z=Math.cos(angleRad)*R;
setCol(s,COL.white,COL.cream,0.5);
s.life=0.38;s.size0=1.35*k;s.size1=3.2*k;s.alpha=0.92;s.fadeStart=0.1;
s.shape=SH_GLOW;s.add=0.92;
state.glow.emit(s);
try{FX.dust({x:Math.sin(angleRad)*(R-0.6),y:0.05,z:Math.cos(angleRad)*(R-0.6)},null);}catch(e){}
}

FX.update=function(dt){
if(!state.inited)return;
dt=dt||0;
if(dt>0.1)dt=0.1;
state.time+=dt;
updateTimers(dt);
updateFountains(dt);
if(dt>0)updateAuras(dt);
if(dt>0){
state.glow.update(dt);
state.solid.update(dt);
}
if(state.solid.count>1){
var cam=getCamera();
if(cam){
cam.getWorldPosition(tmpA);
cam.getWorldDirection(tmpB);
state.solid.sortBy(tmpA.x,tmpA.y,tmpA.z,tmpB.x,tmpB.y,tmpB.z);
}else{
for(var i=0;i<state.solid.count;i++)state.solid.order[i]=i;
}
}else if(state.solid.count===1)state.solid.order[0]=0;
state.glow.upload();
state.solid.upload();
updateMarker(dt);
updateFlashes(dt);
};



FX.clear=function(){
if(!state.inited)return;
state.glow.clear();state.solid.clear();
state.glow.upload();state.solid.upload();
var T=state.timers,F=state.fountains,i;
for(i=0;i<MAX_TIMERS;i++)T.kind[i]=0;
for(i=0;i<MAX_FOUNTAINS;i++)F.active[i]=0;
for(i=0;i<state.flashes.length;i++){state.flashes[i].active=false;state.flashes[i].group.visible=false;}
for(i=0;i<AURA_MAX;i++){state.auras[i].obj=null;state.auras[i].on=false;state.auras[i].fade=0;state.auras[i].ring.visible=false;}
};


FX.dispose=function(){
if(!state.inited)return;
var balls=state.balls.slice();
for(var i=0;i<balls.length;i++)balls[i].dispose();
if(state.root&&state.root.parent)state.root.parent.remove(state.root);
if(state.root){
state.root.traverse(function(o){
if(o.geometry&&o.geometry!==state.shadowGeo)o.geometry.dispose();
if(o.material&&o.material!==state.material)o.material.dispose();
});
}
if(state.material)state.material.dispose();
if(state.nets&&state.nets.userData&&state.nets.userData.veil){state.nets.userData.veil.dispose();state.nets.userData.full.dispose();}
if(state.netsTex)state.netsTex.dispose();
state.nets=null;state.netsTex=null;
state.root=null;state.glow=null;state.solid=null;state.material=null;
state.marker=null;state.flashes=[];state.auras=null;
state.inited=false;
};


FX.stats=function(){
return{
glow:state.glow?state.glow.count:0,solid:state.solid?state.solid.count:0,
glowMax:state.glow?state.glow.max:0,solidMax:state.solid?state.solid.max:0,
auras:state.auras?state.auras.filter(function(a){return a.on;}).length:0,
quality:state.quality,fxScale:state.fxScale,trail: !state.trailOff
};
};

FX.BALL=BALL;
FX.TRAIL_STYLES=Object.keys(TRAIL_STYLES);
FX.QUALITY_SETTINGS=QUALITY_SETTINGS;
TC.FX=FX;
})(window.TC=window.TC||{});
