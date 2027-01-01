
























































(function(TC){
'use strict';

var Cfg=TC.Config,P=Cfg.PITCH,U=TC.Util,COLS=Cfg.COLORS;
var PI=Math.PI,TAU=PI*2,DEG=PI/180;








var VENUES=[
{id:'westville',name:'St George\'s Park',short:'St George\'s',country:null,time:'day',kind:'club',capacity:6500,
ambience:['suburb','birds','lawnmower','barbecue'],
pitch:{pace:0.45,spin:0.6,bounce:0.45,kind:'dry'},
blurb:'Leafy suburban ground. Picket fence, pavilion clock, half the street out on the banks.'},
{id:'docks',name:'Edgbaston',short:'Edgbaston',country:null,time:'night',kind:'stadium',capacity:14000,
ambience:['harbour','ship-horn','gulls','cranes'],
pitch:{pace:0.65,spin:0.3,bounce:0.55,kind:'green'},
blurb:'Floodlit cricket between the warehouses. Containers at cow corner. Mind the cranes.'},
{id:'grand',name:'The Gabba',short:'The Gabba',country:null,time:'dusk',kind:'arena',capacity:40000,
ambience:['big-crowd','pa','city'],
pitch:{pace:0.6,spin:0.45,bounce:0.6,kind:'flat'},
blurb:'The big bowl at dusk. Forty thousand blank faces and one very large screen.'}
];






function weatherFromConditions(c){
if(!c||typeof c!=='object')return{overcast:0,rain:0,dew:0,wet:0};
var O={sunny:0.04,hot:0,cloudy:0.38,overcast:0.82,humid:0.3,damp:0.68};
var c01=function(v){return typeof v==='number'&&isFinite(v)?Math.max(0,Math.min(1,v)):0;};
var out={overcast:O[c.sky]!==undefined?O[c.sky]:0.2,rain:c01(c.rain),dew:c01(c.dew),wet:c.sky==='damp'?0.45:0};
if(typeof c.wind==='number'&&isFinite(c.wind))out.wind=c.wind;
return out;
}
var EVENT_KINDS=['world_cup','t20_world_cup','champions_cup','test_final','continental_cup'];

if(typeof THREE==='undefined'){
TC.Stadium={VENUES:VENUES,build:function(){throw new Error('TC.Stadium: THREE is not loaded');},
defineVenue:function(meta){if(meta&&meta.id)VENUES.push(meta);return false;},kit:null,
EVENTS:EVENT_KINDS.slice(),weatherFromConditions:weatherFromConditions};
return;
}



var FALLBACK_SPONSORS=['CREASE COLA','WESTVILLE HARDWARE','LAWN & ORDER','FINE LEG PHYSIO',
'DOCKSIDE FREIGHT','SECOND SLIP MARINE','BOUNDARY ROPE & CHAIN','GRAND MOTORS','GOLDEN DUCK TAKEAWAY',
'POWERPLAY GYM','SQUARE LEG TAILORS','COVER POINT INSURANCE'];




var ATLAS=1024,CELL_W=512,CELL_H=96,MAX_SPONSORS=12,BANNER_W=336,BANNER_H=64,BANNERS=3;


var CELL={CHEER:12,TONK:13,FOUR:14,SIX:15,OUT:16,VENUE:17,EXTRA1:18,EXTRA2:19,WESTVILLE:17,DOCKS:17,GRAND:17};
var CELL_V=(CELL_H/ATLAS).toFixed(8),BACK_U=((ATLAS-8)/ATLAS).toFixed(8),BACK_V=(BANNER_H/2/ATLAS).toFixed(8);
var BAN_U=(BANNER_W/ATLAS).toFixed(8),BAN_V=(BANNER_H/ATLAS).toFixed(8);

var BOARD_PALETTES=[
['#B81E2A','#FFFFFF','#F4C542'],['#14264A','#C8F03C','#FFFFFF'],['#C8F03C','#0E1210','#14264A'],
['#F4ECD8','#B81E2A','#14264A'],['#F28C28','#14264A','#FFFFFF'],['#1E6FD9','#FFE14D','#FFFFFF'],
['#0E1210','#FF4FA3','#C8F03C'],['#FFFFFF','#14264A','#B81E2A'],['#6A2C91','#FFE14D','#FFFFFF'],
['#2F7A35','#FFFFFF','#C8F03C'],['#FFE14D','#B81E2A','#0E1210'],['#0AA5A5','#FFFFFF','#0E1210'],
['#E4412B','#F4ECD8','#0E1210']
];

var SKINS=['#F3D3B8','#D9A57E','#A86F4C','#6B4431'];






var STYLE={
westville:{
sky:{top:'#2C79CF',mid:'#7DB8EA',horizon:'#DDEFF8',bottom:'#DDEFF8',midH:0.30,
sunColor:'#FFF8DE',glowColor:'#FFF1C4',glow:0.55,disc:0.0009},
fog:['#DDEFF8',190,640],
hemi:['#CBE6FF','#58783A',0.54],sun:['#FFF6E0',1.16],amb:['#FFF8EE',0.06],
sunPos:[-34,62,44],
clouds:{count:12,top:'#FFFFFF',bottom:'#C4D5E6',warm:'#FFF6E6'},
stars:0,led:false,zing:false,crowdMax:520,
grassTint:'#FFFFFF',mow:'bands',rope:'rope',screens:'standard',
nameCell:{bg:'#14264A',fg:'#F4ECD8',ac:'#C8F03C'},
sponsors:['WESTVILLE HARDWARE','LAWN & ORDER','FINE LEG PHYSIO'],
fans:{home:['#14264A','#C8F03C'],away:['#B81E2A','#F4F1EA'],homeShare:0.3,awayShare:0.12},fill:0.72,
shirts:['#F4F1EA','#F2D16B','#E86A5B','#6FA8DC','#8BC34A','#F29E4C','#B39DDB','#4DB6AC',
'#F48FB1','#FFFFFF','#90A4AE','#1E88E5','#2F7A35','#14264A']
},
docks:{
sky:{top:'#040A20',mid:'#0B1A42',horizon:'#284470',bottom:'#284470',midH:0.22,
sunColor:'#F2F5FF',glowColor:'#8FA9F0',glow:0.45,disc:0.00026,sunDir:[-0.134,0.259,-0.956]},
fog:['#284470',200,950],
hemi:['#5570B8','#182032',0.46],sun:['#F4F7FF',1.34],amb:['#9AB0EA',0.08],
sunPos:[26,84,30],
clouds:null,stars:460,led:true,zing:true,crowdMax:1100,seat:'#5E6876',seatDark:'#434B56',
grassTint:'#F4FFF0',mow:'checker',mowWidth:7.5,rope:'cushion',cushion:{cols:['#FF7A1A','#14181F'],len:7},
screens:'standard',
nameCell:{bg:'#0E1210',fg:'#FF9A2E',ac:'#F4ECD8'},
sponsors:['DOCKSIDE FREIGHT','SECOND SLIP MARINE','BOUNDARY ROPE & CHAIN'],
fans:{home:['#FF7A1A','#14181F'],away:['#1E3A6E','#F4F1EA']},fill:0.9,
shirts:['#FF7A1A','#FF7A1A','#FFB300','#1E3A6E','#263238','#37474F','#C62828','#F4F1EA',
'#2E7D32','#FF7A1A','#546E7A','#0D47A1','#C8F03C','#E0E0E0']
},
grand:{
sky:{top:'#261F63',mid:'#8A4A8E',horizon:'#FF9C58',bottom:'#FF9C58',midH:0.20,
sunColor:'#FFE3AA',glowColor:'#FF9A55',glow:1.0,disc:0.0012},
fog:['#FF9C58',230,720],
hemi:['#FFBF94','#3F325C',0.64],sun:['#FFD8A8',1.24],amb:['#FFAD80',0.06],
sunPos:[-55,26,80],
clouds:{count:9,top:'#B79ED8',bottom:'#FF9A74',warm:'#FFC08E'},
stars:0,led:true,zing:true,crowdMax:1800,seat:'#3452A8',seatDark:'#243C80',
grassTint:'#FFFFFF',mow:'diag',mowWidth:7,rope:'cushion',cushion:{cols:['#B81E2A','#14264A','#C8F03C','#14264A'],len:6},
screens:'standard',
nameCell:{bg:'#B81E2A',fg:'#F4ECD8',ac:'#C8F03C'},
sponsors:['GRAND MOTORS','GOLDEN DUCK TAKEAWAY','POWERPLAY GYM'],
fans:{home:['#B81E2A','#F4ECD8'],away:['#1E88E5','#FDD835']},fill:0.96,
shirts:['#E53935','#1E88E5','#FDD835','#43A047','#1565C0','#8E24AA','#F4F1EA','#00ACC1',
'#D81B60','#3949AB','#C8F03C','#FFFFFF','#B81E2A','#14264A','#0D47A1','#26A69A']
}
};


var _lin={};

function lin(hex){
var c=_lin[hex];
if(!c){c=new THREE.Color(hex);c.convertSRGBToLinear();_lin[hex]=c;}
return c;
}
function C(col){return typeof col==='string'?lin(col):col;}

function lum(c){return 0.3*c.r+0.59*c.g+0.11*c.b;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function polar(r,a){return{x:r*Math.sin(a),z: -r*Math.cos(a)};}
function yawToCenter(x,z){return Math.atan2(-x,-z);}
function angDist(a,b){var d=((a-b)%TAU+TAU)%TAU;return d>PI?TAU-d:d;}
function hexRgb(hex){var n=parseInt(hex.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255];}
function shade(hex,f,a){
var c=hexRgb(hex);
var r=Math.round(clamp(c[0]*f,0,255)),g=Math.round(clamp(c[1]*f,0,255)),b=Math.round(clamp(c[2]*f,0,255));
return a===undefined?'rgb('+r+','+g+','+b+')':'rgba('+r+','+g+','+b+','+a+')';
}



function makeCanvas(w,h){
var c=document.createElement('canvas');c.width=w;c.height=h;
try{c.getContext('2d',{willReadFrequently:true});}catch(e){}
return c;
}



var FAR_Z='\n  gl_Position.z = gl_Position.w * 0.99999;';
var SKY_LAST=900;

function texSize(base,scale){
if(!(scale>0)||scale>=1)return base;
return Math.max(64,Math.pow(2,Math.round(Math.log(base*scale)/Math.LN2)));
}
function canvasTexture(cv,o){
o=o||{};
var t=new THREE.CanvasTexture(cv);
t.encoding=o.linear?THREE.LinearEncoding:THREE.sRGBEncoding;
t.anisotropy=o.aniso||1;
if(o.repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;}
t.needsUpdate=true;
return t;
}



function readCanvas(w,h){
var c=makeCanvas(w,h),g=null;
try{g=c.getContext('2d',{willReadFrequently:true});}catch(e){g=null;}
return{cv:c,g:g||c.getContext('2d')};
}













var TEXC={DB:'tonk-cache',STORE:'tex',CAP:40*1024*1024,VER:1,mem:{},pending:[],timer:0,db:null,
off:false,fp:null,hits:0,misses:0,saved:0,lastMs:0};
try{var tcP=TC.Params||{};TEXC.off=tcP.texcache==='0'||tcP.texcache==='off';}catch(e){}

function texFingerprint(){
if(TEXC.fp!==null)return TEXC.fp;
var src='';
try{
src=[grassTexture,pitchTextures,crackPath,strokePath,shade,hexRgb,clamp,makeCanvas,readCanvas,U.makeRng,U.smoothstep]
.map(function(f){return typeof f==='function'?String(f):'';}).join('\n');
}catch(e){src=String(Math.random());}
src+=JSON.stringify([COLS.grassLight,COLS.grassDark,COLS.grassEdge,Cfg.GRASS_RADIUS,P.WIDTH,PITCH_TEX_W,PITCH_TEX_L,PITCH_KINDS,TEXC.VER,
Cfg.PITCH_ROUGH||null]);
TEXC.fp=(U.hashString(src)>>>0).toString(36);
return TEXC.fp;
}

function texKeys(venue,st,gSize,pitchKind,hi){
var fp=texFingerprint();
var look=U.hashString(JSON.stringify([st.grass||null,st.mow||null,st.mowWidth||null,st.mowContrast||null,
typeof st.groundPaint==='function'?String(st.groundKey||'')+String(st.groundPaint):null])).toString(36);
return{
grass:['grass',venue.id,gSize,look,fp].join('|'),
pitch:['pitch',venue.id,pitchKind,hi?'hi':'lo',fp].join('|')
};
}
function texDb(){
if(TEXC.db)return TEXC.db;
TEXC.db=new Promise(function(res){
var idb=null,rq=null;
try{idb=window.indexedDB||null;}catch(e){idb=null;}
if(!idb||TEXC.off){res(null);return;}
try{rq=idb.open(TEXC.DB,1);}catch(e){res(null);return;}
rq.onupgradeneeded=function(){try{rq.result.createObjectStore(TEXC.STORE);}catch(e){}};
rq.onsuccess=function(){var db=rq.result;try{db.onversionchange=function(){db.close();};}catch(e){}res(db);};
rq.onerror=function(){res(null);};
rq.onblocked=function(){res(null);};
});
return TEXC.db;
}

function texRead(keys,maxMs){
var want=keys.filter(function(k){return k&& !TEXC.mem[k];});
if(!want.length||TEXC.off)return Promise.resolve(0);
var t0=U.now();
var job=texDb().then(function(db){
if(!db)return 0;
return new Promise(function(res){
var got=0,tx;
try{tx=db.transaction(TEXC.STORE,'readonly');}catch(e){res(0);return;}
var os=tx.objectStore(TEXC.STORE);
want.forEach(function(k){
var rq=os.get(k);
rq.onsuccess=function(){
var v=rq.result;
if(v&&v.v===TEXC.VER&&v.e){TEXC.mem[k]=v.e;got++;}
};
});
tx.oncomplete=function(){TEXC.lastMs=Math.round(U.now()-t0);res(got);};
tx.onerror=tx.onabort=function(){res(got);};
});
}).catch(function(){return 0;});
if(!(maxMs>0))return job;
return Promise.race([job,new Promise(function(res){setTimeout(function(){res(0);},maxMs);})]);
}

function texTake(key){
var e=TEXC.mem[key];
if(!e){TEXC.misses++;return null;}
delete TEXC.mem[key];
TEXC.hits++;
return e;
}




function texBusy(){
try{var G0=TC.Game;return!!(G0&&typeof G0.inMatch==='function'&&G0.inMatch()&& !(typeof G0.isPaused==='function'&&G0.isPaused()));}
catch(e){return false;}
}
function texLater(key,makeEntry){
if(TEXC.off)return;
TEXC.pending.push({key:key,make:makeEntry});
if(TEXC.timer)return;
TEXC.timer=setTimeout(function tick(){
if(texBusy()){TEXC.timer=setTimeout(tick,4000);return;}
TEXC.timer=0;
var list=TEXC.pending.splice(0,TEXC.pending.length);
var go=function(){texWrite(list);};
if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(go,{timeout:4000});else go();
},3500);
}
function entrySize(e){
if(!e)return 0;
if(e.base)return entrySize(e.base)+entrySize(e.wear);
return e.data?e.data.byteLength:0;
}
function texWrite(list){
texDb().then(function(db){
if(!db|| !list.length)return;
var entries=[];
list.forEach(function(it){try{var e=it.make();if(e)entries.push({key:it.key,e:e});}catch(er){}});
if(!entries.length)return;
var tx;
try{tx=db.transaction(TEXC.STORE,'readwrite');}catch(e){return;}
var os=tx.objectStore(TEXC.STORE),now=Date.now();

var rq=os.get('__index');
rq.onsuccess=function(){
var idx=rq.result&&rq.result.v===TEXC.VER&&rq.result.map?rq.result.map:{};
entries.forEach(function(x){os.put({v:TEXC.VER,e:x.e},x.key);idx[x.key]={n:entrySize(x.e),at:now};TEXC.saved++;});
var keys=Object.keys(idx).sort(function(a,b){return idx[b].at-idx[a].at;}),total=0;
keys.forEach(function(k){
total+=idx[k].n||0;
if(total>TEXC.CAP){os.delete(k);delete idx[k];}
});
os.put({v:TEXC.VER,map:idx},'__index');
};
}).catch(function(){});
}

function canvasBytes(cv){
var img=cv._tcImage||null;
if(!img){try{img=cv.getContext('2d').getImageData(0,0,cv.width,cv.height);}catch(e){return null;}}
cv._tcImage=null;
return{w:img.width,h:img.height,data:new Uint8Array(img.data.buffer,img.data.byteOffset,img.data.byteLength)};
}

function bytesTexture(e,o){
o=o||{};
var t=new THREE.DataTexture(e.data,e.w,e.h,THREE.RGBAFormat,THREE.UnsignedByteType);
t.flipY=true;
t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;
t.unpackAlignment=4;
t.encoding=o.linear?THREE.LinearEncoding:THREE.sRGBEncoding;
t.anisotropy=o.aniso||1;
if(o.repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;}
t.needsUpdate=true;
return t;
}

var FONT_READY=false;
function fontStr(px){
return FONT_READY?px+'px "Lilita One", "Arial Black", Impact, sans-serif'
:'900 '+px+'px "Arial Black", Impact, "Helvetica Neue", Arial, sans-serif';
}

function watchFont(cb){
var done=false,cancelled=false,timers=[];
function fire(){if(done||cancelled)return;done=true;FONT_READY=true;try{cb();}catch(e){if(window.console)console.warn('[Stadium] font redraw failed',e);}}
function attempt(){
if(done||cancelled)return;
try{
var fs=document.fonts;
if(!fs|| !fs.load)return;
fs.load('64px "Lilita One"').then(function(faces){if(faces&&faces.length)fire();},function(){});
}catch(e){}
}
var onDone=function(){attempt();};
attempt();
try{if(document.fonts&&document.fonts.ready)document.fonts.ready.then(attempt,function(){});}catch(e){}
try{if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',onDone);}catch(e){}
[700,2000,5000,10000].forEach(function(ms){timers.push(setTimeout(attempt,ms));});
return function cancel(){
cancelled=true;timers.forEach(clearTimeout);
try{if(document.fonts&&document.fonts.removeEventListener)document.fonts.removeEventListener('loadingdone',onDone);}catch(e){}
};
}




function Batch(o){
o=o||{};
this.p=[];this.n=[];this.c=[];
this.uv=o.uv?[]:null;
this.ax=o.aux?[]:null;
this.pv=o.pivot?[]:null;
this.pivot=[0,0,0,0];
this.auxV=null;

this.m=new THREE.Matrix4();
this.nm=new THREE.Matrix3();
this.stack=[];
this.aux=0;
this.jit=o.jitter||0;
this.rng=o.rng||Math.random;
this._t=[0,0,0,0,0,0,0,0,0];
}
var BP=Batch.prototype;
BP.identity=function(){this.m.identity();this.stack.length=0;return this;};
BP.frame=function(x,y,z,yaw,s){
this.stack.length=0;
this.m.makeRotationY(yaw||0);
if(s&&s!==1)this.m.scale(new THREE.Vector3(s,s,s));
this.m.setPosition(x,y,z);
return this;
};
BP.push=function(mat){this.stack.push(this.m.clone());this.m.multiply(mat);return this;};
BP.pop=function(){if(this.stack.length)this.m.copy(this.stack.pop());return this;};
BP.count=function(){return this.p.length/9;};


BP.free=function(){
this.p=[];this.n=[];this.c=[];
if(this.uv)this.uv=[];
if(this.ax)this.ax=[];
if(this.pv)this.pv=[];
this._remap=null;
};
BP._j=function(){return this.jit?1+(this.rng()-0.5)*this.jit:1;};
BP._xf=function(v,out,o){
var e=this.m.elements,x=v[0],y=v[1],z=v[2];
out[o]=e[0]*x+e[4]*y+e[8]*z+e[12];
out[o+1]=e[1]*x+e[5]*y+e[9]*z+e[13];
out[o+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
};

BP.tri=function(a,b,c,col,uvs,j,nrm){
var t=this._t;
this._xf(a,t,0);this._xf(b,t,3);this._xf(c,t,6);
var i;
for(i=0;i<9;i++)this.p.push(t[i]);
if(nrm){
this.nm.getNormalMatrix(this.m);
var ne=this.nm.elements;
for(i=0;i<3;i++){
var q=nrm[i],nx=ne[0]*q[0]+ne[3]*q[1]+ne[6]*q[2],ny=ne[1]*q[0]+ne[4]*q[1]+ne[7]*q[2],nz=ne[2]*q[0]+ne[5]*q[1]+ne[8]*q[2];
var ln=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;
this.n.push(nx/ln,ny/ln,nz/ln);
}
}else{
var ux=t[3]-t[0],uy=t[4]-t[1],uz=t[5]-t[2],vx=t[6]-t[0],vy=t[7]-t[1],vz=t[8]-t[2];
var fx=uy*vz-uz*vy,fy=uz*vx-ux*vz,fz=ux*vy-uy*vx;
var l=Math.sqrt(fx*fx+fy*fy+fz*fz)||1;fx/=l;fy/=l;fz/=l;
this.n.push(fx,fy,fz,fx,fy,fz,fx,fy,fz);
}
if(j===undefined)j=this._j();
if(Array.isArray(col)){
for(i=0;i<3;i++){var k=C(col[i]);this.c.push(k.r*j,k.g*j,k.b*j);}
}else{
var cc=C(col);this.c.push(cc.r*j,cc.g*j,cc.b*j,cc.r*j,cc.g*j,cc.b*j,cc.r*j,cc.g*j,cc.b*j);
}
if(this.uv){if(uvs){for(i=0;i<6;i++)this.uv.push(uvs[i]);}else this.uv.push(0,0,0,0,0,0);}
if(this.ax){var av=this.auxV;if(av)this.ax.push(av[0],av[1],av[2]);else this.ax.push(this.aux,this.aux,this.aux);}
if(this.pv){var pq=this.pivot;for(i=0;i<3;i++)this.pv.push(pq[0],pq[1],pq[2],pq[3]);}
};

BP.quad=function(a,b,c,d,col,uv4){
var j=this._j();
var cA=col,cB=col;
if(Array.isArray(col)){cA=[col[0],col[1],col[2]];cB=[col[0],col[2],col[3]];}
this.tri(a,b,c,cA,uv4?[uv4[0],uv4[1],uv4[2],uv4[3],uv4[4],uv4[5]]:null,j);
this.tri(a,c,d,cB,uv4?[uv4[0],uv4[1],uv4[4],uv4[5],uv4[6],uv4[7]]:null,j);
};

BP.quadH=function(a,b,c,d,col,hint,uv4){
var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
if(nx*hint[0]+ny*hint[1]+nz*hint[2]>=0){this.quad(a,b,c,d,col,uv4);return;}
var cr=Array.isArray(col)?[col[0],col[3],col[2],col[1]]:col;
this.quad(a,d,c,b,cr,uv4?[uv4[0],uv4[1],uv4[6],uv4[7],uv4[4],uv4[5],uv4[2],uv4[3]]:null);
};
BP.triH=function(a,b,c,col,hint){
var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
if(nx*hint[0]+ny*hint[1]+nz*hint[2]>=0)this.tri(a,b,c,col);else this.tri(a,c,b,col);
};

BP.box=function(x0,y0,z0,x1,y1,z1,col,skip,topCol){
skip=skip||'';
if(skip.indexOf('s')<0)this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col);
if(skip.indexOf('n')<0)this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],col);
if(skip.indexOf('e')<0)this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],col);
if(skip.indexOf('w')<0)this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],col);
if(skip.indexOf('t')<0)this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],topCol||col);
if(skip.indexOf('b')<0)this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],col);
};

BP.cyl=function(x,y0,z,rb,rt,h,seg,col,capTop,capBot,smooth){
var j=this._j(),sl=(rb-rt)/h;
for(var i=0;i<seg;i++){
var a0=i/seg*TAU,a1=(i+1)/seg*TAU;
var s0=Math.sin(a0),c0=Math.cos(a0),s1=Math.sin(a1),c1=Math.cos(a1);
var p0=[x+rb*s0,y0,z+rb*c0],p1=[x+rb*s1,y0,z+rb*c1];
var p2=[x+rt*s1,y0+h,z+rt*c1],p3=[x+rt*s0,y0+h,z+rt*c0];
if(smooth){
var n0=[s0,sl,c0],n1=[s1,sl,c1];
this.tri(p0,p1,p2,col,null,j,[n0,n1,n1]);
if(rt>0)this.tri(p0,p2,p3,col,null,j,[n0,n1,n0]);
}else if(rt>0){
this.tri(p0,p1,p2,col,null,j);this.tri(p0,p2,p3,col,null,j);
}else{
this.tri(p0,p1,[x,y0+h,z],col,null,j);
}
if(capTop&&rt>0)this.tri([x,y0+h,z],p3,p2,col,null,j);
if(capBot&&rb>0)this.tri([x,y0,z],p1,p0,col,null,j);
}
};

BP.beam=function(p0,p1,w,col){
var d=new THREE.Vector3(p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]).normalize();
var up=Math.abs(d.y)>0.9?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0);
var s=new THREE.Vector3().crossVectors(d,up).normalize().multiplyScalar(w/2);
var t=new THREE.Vector3().crossVectors(s,d).normalize().multiplyScalar(w/2);
var off=[[1,1],[-1,1],[-1,-1],[1,-1]];
var j=this.jit;this.jit=0;
var cc=C(col),k=1+(this.rng()-0.5)*j;
var shaded=new THREE.Color(cc.r*k,cc.g*k,cc.b*k);
for(var i=0;i<4;i++){
var o0=off[i],o1=off[(i+1)%4];
var e0x=s.x*o0[0]+t.x*o0[1],e0y=s.y*o0[0]+t.y*o0[1],e0z=s.z*o0[0]+t.z*o0[1];
var e1x=s.x*o1[0]+t.x*o1[1],e1y=s.y*o1[0]+t.y*o1[1],e1z=s.z*o1[0]+t.z*o1[1];
this.quadH([p0[0]+e0x,p0[1]+e0y,p0[2]+e0z],[p0[0]+e1x,p0[1]+e1y,p0[2]+e1z],
[p1[0]+e1x,p1[1]+e1y,p1[2]+e1z],[p1[0]+e0x,p1[1]+e0y,p1[2]+e0z],
shaded,[e0x+e1x,e0y+e1y,e0z+e1z]);
}
this.jit=j;
};

BP.slab=function(a,b,c,d,t,col,edgeCol){
var ea=[a[0],a[1]-t,a[2]],eb=[b[0],b[1]-t,b[2]],ec=[c[0],c[1]-t,c[2]],ed=[d[0],d[1]-t,d[2]];
var cx=(a[0]+b[0]+c[0]+d[0])/4,cz=(a[2]+b[2]+c[2]+d[2])/4;
this.quad(a,b,c,d,col);
this.quadH(ea,eb,ec,ed,edgeCol||col,[0,-1,0]);
var pts=[[a,b,eb,ea],[b,c,ec,eb],[c,d,ed,ec],[d,a,ea,ed]];
for(var i=0;i<4;i++){
var q=pts[i],mx=(q[0][0]+q[1][0])/2-cx,mz=(q[0][2]+q[1][2])/2-cz;
this.quadH(q[3],q[2],q[1],q[0],edgeCol||col,[mx,0,mz]);
}
};

BP.panel=function(cx,cy,cz,w,h,yaw,col,off){
var nx=Math.sin(yaw),nz=Math.cos(yaw),rx=Math.cos(yaw),rz= -Math.sin(yaw);
var ox=cx+nx*(off||0),oz=cz+nz*(off||0),hw=w/2,hh=h/2;
this.quad([ox-rx*hw,cy-hh,oz-rz*hw],[ox+rx*hw,cy-hh,oz+rz*hw],
[ox+rx*hw,cy+hh,oz+rz*hw],[ox-rx*hw,cy+hh,oz-rz*hw],col);
};

BP.window=function(cx,cy,cz,w,h,yaw,frameCol,glassCol){
this.panel(cx,cy,cz,w+0.26,h+0.26,yaw,frameCol,0.03);
this.panel(cx,cy,cz,w,h,yaw,glassCol,0.05);
};

BP.geo=function(g,col,mtx,smooth){
if(mtx)this.push(mtx);
var pos=g.attributes.position,nor=g.attributes.normal,idx=g.index,n=idx?idx.count:pos.count;
for(var i=0;i<n;i+=3){
var i0=idx?idx.getX(i):i,i1=idx?idx.getX(i+1):i+1,i2=idx?idx.getX(i+2):i+2;
var a=[pos.getX(i0),pos.getY(i0),pos.getZ(i0)],b=[pos.getX(i1),pos.getY(i1),pos.getZ(i1)],c=[pos.getX(i2),pos.getY(i2),pos.getZ(i2)];
var cc=col;
if(typeof col==='function'){
var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;
cc=col(nx/l,ny/l,nz/l,(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3);
}
if(smooth&&nor){
this.tri(a,b,c,cc,null,undefined,[[nor.getX(i0),nor.getY(i0),nor.getZ(i0)],[nor.getX(i1),nor.getY(i1),nor.getZ(i1)],[nor.getX(i2),nor.getY(i2),nor.getZ(i2)]]);
}else this.tri(a,b,c,cc);
}
if(mtx)this.pop();
};

BP.ring=function(r0,y0,r1,y1,a0,a1,seg,col,hint,colFn){
for(var i=0;i<seg;i++){
var t0=a0+(a1-a0)*i/seg,t1=a0+(a1-a0)*(i+1)/seg,tm=(t0+t1)/2;
var s0=Math.sin(t0),c0= -Math.cos(t0),s1=Math.sin(t1),c1= -Math.cos(t1);
var h=hint==='up'?[0,1,0]:hint==='down'?[0,-1,0]:hint==='in'?[-Math.sin(tm),0.001,Math.cos(tm)]:[Math.sin(tm),0.001,-Math.cos(tm)];
if(hint==='up'&&(y1!==y0)){h=[0,1,0];}
this.quadH([r0*s0,y0,r0*c0],[r0*s1,y0,r0*c1],[r1*s1,y1,r1*c1],[r1*s0,y1,r1*c0],
colFn?colFn(tm,i):col,h);
}
};


BP.build=function(){
var nv=this.p.length/3,P=this.p,N=this.n,Cc=this.c,UV=this.uv,AX=this.ax,PV=this.pv;
var map={},remap=new Uint32Array(nv),uniq=0,i,k;
var q=function(v){return Math.round(v*1e4);};
for(i=0;i<nv;i++){
k=q(P[i*3])+','+q(P[i*3+1])+','+q(P[i*3+2])+'|'+q(N[i*3])+','+q(N[i*3+1])+','+q(N[i*3+2])+
'|'+q(Cc[i*3])+','+q(Cc[i*3+1])+','+q(Cc[i*3+2])+(UV?'|'+q(UV[i*2])+','+q(UV[i*2+1]):'')+(AX?'|'+AX[i]:'')+
(PV?'|'+q(PV[i*4])+','+q(PV[i*4+1])+','+q(PV[i*4+2])+','+q(PV[i*4+3]):'');
var hit=map[k];
if(hit===undefined){hit=map[k]=uniq++;}
remap[i]=hit;
}
var pos=new Float32Array(uniq*3),nor=new Float32Array(uniq*3),col=new Float32Array(uniq*3);
var uvs=UV?new Float32Array(uniq*2):null,axs=AX?new Float32Array(uniq):null,seen=new Uint8Array(uniq);
var pvs=PV?new Float32Array(uniq*4):null;
for(i=0;i<nv;i++){
var j=remap[i];
if(seen[j])continue;
seen[j]=1;
for(k=0;k<3;k++){pos[j*3+k]=P[i*3+k];nor[j*3+k]=N[i*3+k];col[j*3+k]=Cc[i*3+k];}
if(uvs){uvs[j*2]=UV[i*2];uvs[j*2+1]=UV[i*2+1];}
if(axs)axs[j]=AX[i];
if(pvs)for(k=0;k<4;k++)pvs[j*4+k]=PV[i*4+k];
}
if(this.keepRemap)this._remap=remap;
var g=new THREE.BufferGeometry();
g.setIndex(new THREE.BufferAttribute(uniq>65535?remap:new Uint16Array(remap),1));
g.setAttribute('position',new THREE.BufferAttribute(pos,3));
g.setAttribute('normal',new THREE.BufferAttribute(nor,3));
g.setAttribute('color',new THREE.BufferAttribute(col,3));
if(uvs)g.setAttribute('uv',new THREE.BufferAttribute(uvs,2));
if(axs)g.setAttribute('aux',new THREE.BufferAttribute(axs,1));
if(pvs)g.setAttribute('aPivot',new THREE.BufferAttribute(pvs,4));
g.computeBoundingSphere();
return g;
};




function GlowBatch(){this.pos=[];this.cor=[];this.siz=[];this.col=[];this.lmp=[];this.idx=[];this.n=0;this.lamps=0;}
GlowBatch.prototype.add=function(x,y,z,size,hex,k,lamp){
var c=lin(hex),cs=[[-1,-1],[1,-1],[1,1],[-1,1]],L=lamp?1:0;
for(var i=0;i<4;i++){this.pos.push(x,y,z);this.cor.push(cs[i][0],cs[i][1]);this.siz.push(size);this.col.push(c.r*k,c.g*k,c.b*k);this.lmp.push(L);}
this.idx.push(this.n,this.n+1,this.n+2,this.n,this.n+2,this.n+3);
this.n+=4;
if(L)this.lamps++;
};
GlowBatch.prototype.build=function(uniforms){
if(!this.n)return null;
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(this.pos,3));
g.setAttribute('aCorner',new THREE.Float32BufferAttribute(this.cor,2));
g.setAttribute('aSize',new THREE.Float32BufferAttribute(this.siz,1));
g.setAttribute('aColor',new THREE.Float32BufferAttribute(this.col,3));
var lampOn= !!this.lamps;
if(lampOn){g.setAttribute('aLamp',new THREE.Float32BufferAttribute(this.lmp,1));if(!uniforms.uLamp)uniforms.uLamp={value:1};}
g.setIndex(this.idx);
var mat=new THREE.ShaderMaterial({
uniforms:uniforms,
vertexShader:[
'attribute vec2 aCorner; attribute float aSize; attribute vec3 aColor;'+(lampOn?' attribute float aLamp; uniform float uLamp;':''),
'uniform float uGlow; uniform float uTime;',
'varying vec2 vC; varying vec3 vCol;',
'void main() {',
'  vC = aCorner;',

lampOn?'  if (aLamp > 0.5 && uLamp < 0.003) { vC = vec2(0.0); vCol = vec3(0.0); gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }':'',
'  float flick = (0.94 + 0.06 * sin(uTime * 7.0 + position.x * 0.37 + position.z * 0.21))'+(lampOn?' * mix(1.0, uLamp, aLamp)':'')+';',
'  vCol = aColor * uGlow * flick;',
'  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
'  mv.xy += aCorner * aSize;',
'  gl_Position = projectionMatrix * mv;',
'}'].join('\n'),
fragmentShader:[
'varying vec2 vC; varying vec3 vCol;',
'void main() {',
'  float d2 = dot(vC, vC);',
'  if (d2 >= 1.0) discard;',
'  float a = exp(-d2 * 6.0) * (1.0 - d2) + smoothstep(0.05, 0.0, d2) * 0.8;',
'  gl_FragColor = vec4(vCol * a, 1.0);',
'  #include <encodings_fragment>',
'}'].join('\n'),
transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,toneMapped:false
});
var mesh=new THREE.Mesh(g,mat);
mesh.frustumCulled=false;
mesh.renderOrder=5;
mesh.name='glows';
return mesh;
}









var MOW_K=0.095,MOW_KIND={bands:1,village:1,lengthwise:2,checker:3,diag:4,rings:5};
function mowSheen(st,off){return new THREE.Vector4(off?0:MOW_KIND[st.mow||'bands']||0,st.mowWidth||6.2,MOW_K*(st.mowContrast||1),0);}

var POOL_K={night:0.17,evening:0.22};





function patchDetail(mat,tex,repX,repY,amt,wu){
var uni={tcDetail:{value:tex},tcDetailRep:{value:new THREE.Vector2(repX,repY)},tcDetailAmt:{value:amt}};
if(wu)for(var w in wu)uni[w]=wu[w];
mat.onBeforeCompile=function(sh){
for(var k in uni)sh.uniforms[k]=uni[k];
if(wu){
sh.vertexShader=sh.vertexShader
.replace('#include <common>','#include <common>\nvarying vec3 tcWp;')
.replace('#include <project_vertex>','#include <project_vertex>\n  tcWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
}
sh.fragmentShader=sh.fragmentShader
.replace('#include <common>','#include <common>\nuniform sampler2D tcDetail;\nuniform vec2 tcDetailRep;\nuniform float tcDetailAmt;'+
(wu?'\nuniform float tcWet;\nuniform float tcDew;\nuniform vec3 tcSheen;\nuniform float tcTime;\nuniform vec4 tcMow;\nuniform float tcPool;\nvarying vec3 tcWp;':''))
.replace('#include <map_fragment>','#include <map_fragment>\n#ifdef USE_UV\n  diffuseColor.rgb *= 1.0 + (texture2D(tcDetail, vUv * tcDetailRep).r - 0.5) * tcDetailAmt;\n#endif'+
(wu?[
'',

'  vec3 tcV0 = normalize(cameraPosition - tcWp);',
'  float tcGraz = pow(1.0 - clamp(tcV0.y, 0.0, 1.0), 3.6);',
'  if (tcMow.x > 0.5) {',
'    vec2 tcVh = tcV0.xz / max(length(tcV0.xz), 1e-3) * (1.0 - tcV0.y);',
'    vec2 tcP = tcWp.xz / tcMow.y + 0.5;',
'    float tcSh;',
'    if (tcMow.x < 1.5) tcSh = (1.0 - 2.0 * mod(floor(tcP.y), 2.0)) * tcVh.x;',
'    else if (tcMow.x < 2.5) tcSh = (1.0 - 2.0 * mod(floor(tcP.x), 2.0)) * tcVh.y;',
'    else if (tcMow.x < 3.5) tcSh = 0.5 * ((1.0 - 2.0 * mod(floor(tcP.y), 2.0)) * tcVh.x + (1.0 - 2.0 * mod(floor(tcP.x), 2.0)) * tcVh.y);',
'    else if (tcMow.x < 4.5) tcSh = (1.0 - 2.0 * mod(floor((tcWp.z - tcWp.x) * 0.70710678 / tcMow.y + 0.5), 2.0)) * dot(tcVh, vec2(0.70710678));',
'    else { vec2 tcR = tcWp.xz / max(length(tcWp.xz), 1e-3); tcSh = (1.0 - 2.0 * mod(floor(length(tcWp.xz) / tcMow.y + 0.35), 2.0)) * (tcVh.x * tcR.y - tcVh.y * tcR.x); }',
'    diffuseColor.rgb *= 1.0 + tcMow.z * tcSh;',
'    diffuseColor.rgb *= 1.0 + tcGraz * (0.045 + 0.035 * max(0.0, tcSh));',
'  }',
'  if (tcPool > 0.001) diffuseColor.rgb *= 1.0 - tcPool * smoothstep(28.0, 72.0, length(tcWp.xz));',
'  vec3 tcAdd = vec3(0.0);',
'  float tcSpec = tcGraz * smoothstep(68.0, 14.0, length(tcWp.xz)) * (0.04 + 0.06 * tcPool);',
'  tcAdd += mix(vec3(0.86, 0.94, 0.76), vec3(0.92, 0.95, 1.0), clamp(tcPool * 4.5, 0.0, 1.0)) * tcSpec;',
'  if (tcWet + tcDew > 0.002) {',
'    vec3 tcV = tcV0;',
'    float tcF = pow(1.0 - clamp(tcV.y, 0.0, 1.0), 6.0);',
'    diffuseColor.rgb *= 1.0 - 0.36 * tcWet;',
'    tcAdd += tcSheen * tcF * tcWet * clamp(0.45 + (texture2D(tcDetail, vUv * tcDetailRep * 0.21).r - 0.5) * 1.6, 0.0, 1.0);',

'    vec2 tcG2 = tcWp.xz * 9.0; vec2 tcCi = floor(tcG2); vec2 tcCf = fract(tcG2) - 0.5;',
'    float tcH = fract(sin(dot(tcCi, vec2(12.9898, 78.233))) * 43758.5453);',
'    float tcSpot = smoothstep(0.3, 0.0, length(tcCf - (vec2(fract(tcH * 13.7), fract(tcH * 7.3)) - 0.5) * 0.5));',
'    float tcTw = pow(max(0.0, sin(tcTime * 1.7 + tcH * 60.0 + (tcV.x * 7.0 + tcV.z * 5.0) * 9.0)), 8.0);',
'    float tcGl = step(1.0 - 0.05 * tcDew, tcH) * tcSpot * tcTw * smoothstep(30.0, 5.0, length(cameraPosition - tcWp));',
'    tcAdd += vec3(0.85, 0.92, 1.0) * tcGl * tcDew * 2.4;',
'  }'].join('\n'):''))
.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>'+(wu?'\n  totalEmissiveRadiance += tcAdd;':''));
};
mat.customProgramCacheKey=function(){return'tc-stadium-detail'+(wu?'-wx':'');};
return mat;
}












function patchPitch(mat,tex,repX,repY,amt,wearTex,uni,lite){
uni.tcDetail={value:tex};uni.tcDetailRep={value:new THREE.Vector2(repX,repY)};uni.tcDetailAmt={value:amt};
uni.tcWearMap={value:wearTex};
var f=function(x){return(+x).toFixed(4);};
mat.onBeforeCompile=function(sh){
for(var k in uni)sh.uniforms[k]=uni[k];
if(!lite){
sh.vertexShader=sh.vertexShader
.replace('#include <common>','#include <common>\nvarying vec3 tcWp;')
.replace('#include <project_vertex>','#include <project_vertex>\n  tcWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
}
sh.fragmentShader=sh.fragmentShader
.replace('#include <common>','#include <common>\nuniform sampler2D tcDetail;\nuniform vec2 tcDetailRep;\nuniform float tcDetailAmt;\n'+
'uniform sampler2D tcWearMap;\nuniform float tcWear;\nuniform vec3 tcDust;\nuniform vec3 tcRough;\nuniform vec3 tcCrack;\nuniform float tcPWet;\n'+
'uniform vec3 tcSoil;\nuniform float tcGrass;\nuniform vec3 tcGrassCol;\nuniform vec3 tcBare;\nuniform float tcSheen;\n'+
'uniform float tcAbs;\nuniform vec3 tcTone;\nuniform float tcCover;\nuniform vec3 tcLiveCol;\nuniform float tcPolish;\nuniform float tcDustK;\n'+
'uniform vec3 tcEarly;\nuniform float tcFine;\nuniform float tcBaseL;\nuniform float tcGlint;'+(lite?'':'\nvarying vec3 tcWp;'))
.replace('#include <map_fragment>',[
'#include <map_fragment>',
'  float tcGlM = 0.0;',
'#ifdef USE_UV',
'  vec4 tcD = texture2D(tcDetail, vUv * tcDetailRep);',
'  float tcDet = tcD.r - 0.5;',
'  vec3 tcW = texture2D(tcWearMap, vUv).rgb;',
'  vec3 tcK = smoothstep(tcW, tcW + vec3(0.2, 0.16, 0.06), min(vec3(tcWear) + tcEarly, vec3(0.99)));',
'  if (tcAbs > 0.5) {',

'    vec2 tcM = vec2((vUv.x - 0.5) * '+f(PITCH_TEX_W)+', (vUv.y - 0.5) * '+f(PITCH_TEX_L)+');',
'    float tcAx = abs(tcM.x), tcAz = abs(tcM.y);',
'    float tcIn = (1.0 - smoothstep('+f(P.WIDTH/2-0.05)+', '+f(P.WIDTH/2+0.03)+', tcAx)) * (1.0 - smoothstep(10.9, 11.6, tcAz));',
lite?'    vec4 tcD2 = tcD.gbra;':'    vec4 tcD2 = texture2D(tcDetail, vUv * tcDetailRep * 0.19);',

'    float tcL = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) / tcBaseL;',
'    vec3 tcS = tcTone * mix(1.0, clamp(tcL, 0.4, 1.4), mix(0.7, 0.4, tcFine));',
'    tcS *= 1.0 + (mix(tcD.g, tcD.b, tcFine) - 0.5) * mix(0.2, 0.28, tcFine) * (1.0 - 0.5 * tcPolish);',
'    tcS *= 1.0 + tcPolish * 0.09 * (1.0 - smoothstep(0.25, 1.1, tcAx));',

'    float tcDn = tcD2.g * 0.7 + tcD.b * 0.3;',
'    float tcDm = smoothstep(0.96 - 0.8 * tcDustK, 1.18 - 0.8 * tcDustK, tcDn) * step(0.01, tcDustK);',
'    tcS = mix(tcS, mix(tcTone, vec3(dot(tcTone, vec3(0.3, 0.59, 0.11))), 0.3) * 1.18, tcDm * 0.6);',


'    float tcCv = tcCover + 0.3 * smoothstep(1.05, 1.5, tcAx) + 0.35 * smoothstep(10.0, 11.0, tcAz);',
'    tcCv *= 1.0 - 0.3 * (1.0 - smoothstep(0.2, 1.1, abs(tcAz - 8.7))) * (1.0 - smoothstep(0.7, 1.2, tcAx));',
'    float tcGn = tcD.g * 0.55 + tcD2.g * 0.45;',
'    float tcGm = smoothstep(1.0 - tcCv * 1.05 - 0.2, 1.0 - tcCv * 1.05 + 0.22, tcGn + tcDet * 0.12) * smoothstep(0.0, 0.06, tcCover);',
'    tcGm *= (1.0 - tcK.r) * (1.0 - tcK.g) * (1.0 - 0.8 * tcK.b);',
'    float tcSt = smoothstep(-0.2, 0.2, sin(tcM.x * 6.16));',
'    vec3 tcGc = tcLiveCol * (0.8 + tcD.r * 0.4 + tcD2.b * 0.15) * (1.0 + (tcSt - 0.5) * 0.18 * clamp(tcCover * 1.4, 0.0, 1.0));',
'    diffuseColor.rgb = mix(diffuseColor.rgb, mix(tcS, tcGc, tcGm), tcIn);',
'    tcGlM = tcIn * (1.0 - tcGm) * clamp(0.75 + tcDet * 0.9, 0.0, 1.0);',
'  }',
'  diffuseColor.rgb = mix(diffuseColor.rgb, tcDust * (1.0 + tcDet * 0.35), tcK.r * 0.58);',
'  diffuseColor.rgb = mix(diffuseColor.rgb, tcRough * (1.0 + tcDet * 1.4), tcK.g * clamp(0.64 + tcDet * 1.1, 0.2, 0.94));',
'  diffuseColor.rgb = mix(diffuseColor.rgb, tcCrack, tcK.b * 0.84);',


'  diffuseColor.rgb *= tcSoil;',
'  float tcGm = clamp(0.55 + tcDet * 2.2, 0.0, 1.0) * (1.0 - tcK.r) * (1.0 - tcK.g);',
'  float tcGreen = clamp((diffuseColor.g - 0.5 * (diffuseColor.r + diffuseColor.b)) * 9.0, 0.0, 1.0);',
'  diffuseColor.rgb = tcGrass > 0.0 ? mix(diffuseColor.rgb, tcGrassCol * (1.0 + tcDet * 0.8), tcGrass * tcGm * 0.85) : mix(diffuseColor.rgb, tcBare * tcSoil * (1.0 + tcDet * 0.3), -tcGrass * tcGreen);',
'  diffuseColor.rgb *= (1.0 + tcDet * tcDetailAmt * (1.0 - 0.6 * tcPolish * tcAbs)) * (1.0 - 0.34 * max(tcPWet, 0.45 * tcSheen));',
'  tcGlM *= (1.0 - tcK.g) * (1.0 - tcK.b);',
'#endif'].join('\n'))

.replace('#include <aomap_fragment>','#include <aomap_fragment>'+(lite?'':[
'',
'  if (tcGlint > 0.001 && tcGlM > 0.001) {',
'    vec3 tcV = normalize(cameraPosition - tcWp);',
'    float tcF = pow(1.0 - clamp(tcV.y, 0.0, 1.0), 4.0);',
'    reflectedLight.directDiffuse += vLightFront * (RECIPROCAL_PI * tcGlint * tcF * tcGlM) * vec3(1.0, 0.97, 0.9);',
'  }'].join('\n')));
};
mat.customProgramCacheKey=function(){return'tc-stadium-pitch'+(lite?'-lite':'');};
return mat;
}
function patchBoards(mat,uni,key){
mat.onBeforeCompile=function(sh){
for(var k in uni)sh.uniforms[k]=uni[k];
sh.vertexShader=sh.vertexShader
.replace('#include <common>','#include <common>\nattribute float aIdx;\nattribute float aux;\nuniform float uShift;\nuniform float uCount;\nuniform float uFlash;\nuniform float uFlashIdx;\nvarying float tcBoardOn;\nvarying float tcBoardPos;')
.replace('#include <uv_vertex>',[
'#ifdef USE_UV',
'  float tcIdx = aIdx < -0.5 ? (-aIdx - 1.0) : mod(aIdx + uShift, uCount);',
'  tcBoardOn = (aux > 0.5 && aIdx > -0.5) ? 1.0 : 0.0;',
'  tcBoardPos = aIdx;',
'  if (uFlash > 0.5 && aIdx > -0.5) tcIdx = uFlashIdx;',
'  float tcCol = mod(tcIdx + 0.01, 2.0) > 1.0 ? 1.0 : 0.0;',
'  float tcRow = floor(tcIdx * 0.5 + 0.01);',
'  vec2 tcCell = vec2(tcCol * 0.5, 1.0 - (tcRow + 1.0) * '+CELL_V+'), tcSize = vec2(0.5, '+CELL_V+');',
'  if (aIdx < -99.5) { tcCell = vec2((-aIdx - 100.0) * '+BAN_U+', 0.0); tcSize = vec2('+BAN_U+', '+BAN_V+'); }',
'  vUv = aux > 0.5 ? tcCell + uv * tcSize : vec2('+BACK_U+', '+BACK_V+');',
'#endif'].join('\n'));
if(key==='led'){
sh.fragmentShader=sh.fragmentShader
.replace('#include <common>','#include <common>\nuniform float uFlash;\nuniform float uTime;\nuniform float uFlashKind;\nvarying float tcBoardOn;\nvarying float tcBoardPos;')
.replace('#include <map_fragment>',[
'#include <map_fragment>',
'  if (tcBoardOn > 0.5 && uFlash > 0.02) {',
'    float tcCh = 0.5 + 0.5 * sin(uTime * (uFlashKind > 1.5 ? 14.0 : 9.0) - tcBoardPos * 1.15);',
'    vec3 tcTint = uFlashKind > 2.5 ? vec3(1.0, 0.34, 0.36) : (uFlashKind > 1.5 ? vec3(0.84, 1.0, 0.28) : vec3(0.45, 0.92, 1.0));',
'    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.18 + tcTint * 0.26, tcCh * uFlash * 0.65);',
'  }'].join('\n'));
}
};
mat.customProgramCacheKey=function(){return'tc-stadium-boards-'+key+'-v2';};
return mat;
}
function patchDeck(mat,uni){
mat.onBeforeCompile=function(sh){
for(var k in uni)sh.uniforms[k]=uni[k];
sh.vertexShader=sh.vertexShader
.replace('#include <common>','#include <common>\nuniform float uTime;\nuniform float uBounce;\nvarying vec2 tcWxz;\nvarying float tcWy;')
.replace('#include <uv_vertex>','#include <uv_vertex>\n  tcWxz = position.xz; tcWy = position.y;\n#ifdef USE_UV\n  vUv.y += uBounce * 0.08 * sin(uTime * 10.0 + position.x * 0.23 + position.z * 0.19);\n#endif');




sh.fragmentShader=sh.fragmentShader
.replace('#include <common>','#include <common>\nuniform float uWave;\nuniform float uWaveA;\nuniform float uWaveW;\nuniform sampler2D uBlk;\nuniform vec3 uShade;\nvarying vec2 tcWxz;\nvarying float tcWy;')
.replace('#include <map_fragment>',[
'#ifdef USE_MAP',
'  vec2 tcUv = vUv; float tcWk = 0.0;',
'  if (uWave > 0.001) {',
'    float tcDa = abs(mod(atan(tcWxz.x, -tcWxz.y) - uWaveA + 3.14159265, 6.2831853) - 3.14159265);',
'    tcWk = uWave * smoothstep(uWaveW, uWaveW * 0.25, tcDa);',
'    tcUv.y += tcWk * 0.16;',
'  }',
'  vec4 texelColor = mapTexelToLinear(texture2D(map, tcUv, 0.6));',
'  vec4 tcB = texture2D(uBlk, vec2(atan(tcWxz.x, -tcWxz.y) * 0.15915494 + 0.5, 0.5));',
'  float tcDye = clamp((1.0 - texelColor.a) * 3.6, 0.0, 1.0) * tcB.a;',
'  texelColor.rgb = mix(texelColor.rgb, min(tcB.rgb * tcB.rgb * (0.5 + 0.75 * sqrt(dot(texelColor.rgb, vec3(0.3, 0.59, 0.11)))), vec3(1.0)), tcDye);',
'  texelColor.a = 1.0;',
'  texelColor.rgb *= mix(1.0, uShade.z, smoothstep(uShade.x, uShade.y, tcWy));',
'  diffuseColor *= texelColor;',
'  diffuseColor.rgb = mix(diffuseColor.rgb * (1.0 + tcWk * 0.35), vec3(0.95, 0.86, 0.74), tcWk * 0.18);',
'#endif'].join('\n'));
};
mat.customProgramCacheKey=function(){return'tc-stadium-deck';};
return mat;
}








var AUX={SHIRT:0,SKIN:1,ARM:2,HAIR:3,THIGH:4,FIXED:5,FLAG_POLE:6,FLAG:7,WALK_LEG:8,UMBRELLA:9,
CLOTH:10,COW_HEAD:11,COW_TAIL:12,DOG_HEAD:13,DOG_TAIL:14,
POLE:15,STAFF_SKIN:16,STAFF_HEAD:17,KIT_LEG:18,UMB_SHAFT:19};
function patchCrowd(mat,uni){
mat.onBeforeCompile=function(sh){
for(var k in uni)sh.uniforms[k]=uni[k];
sh.vertexShader=sh.vertexShader
.replace('#include <common>',[
'#include <common>',
'attribute vec4 aCrowd;',
'attribute float aux;',
'attribute vec4 aPivot;',
'uniform float uTime; uniform float uExcite; uniform float uCeleb; uniform float uShare; uniform float uStand; uniform float uJump; uniform float uFlagWave;',
'uniform float uWave; uniform float uWaveA; uniform float uWaveW; uniform float uUmb; uniform float uWalk; uniform float uLook;',
'uniform vec3 uSkin0; uniform vec3 uSkin1; uniform vec3 uSkin2;',
'uniform vec3 uHair0; uniform vec3 uHair1; uniform vec3 uPants0; uniform vec3 uPants1; uniform vec4 uHat;',
'vec2 tcRot(vec2 p, vec2 c, float a) { vec2 d = p - c; float cs = cos(a); float sn = sin(a); return c + vec2(cs * d.x - sn * d.y, sn * d.x + cs * d.y); }'].join('\n'))
.replace('#include <color_vertex>',[
'#include <color_vertex>',
'#ifdef USE_INSTANCING_COLOR',
'  float tcSk = aCrowd.y;',
'  vec3 tcSkin = tcSk < 0.5 ? mix(uSkin0, uSkin1, tcSk * 2.0) : mix(uSkin1, uSkin2, tcSk * 2.0 - 1.0);',
'  float tcHr = fract(tcSk * 7.31 + aCrowd.x * 3.7);',
'  vec3 tcHair = mix(uHair0, uHair1, tcHr * tcHr * tcHr);',
'  vec3 tcPants = mix(uPants0, uPants1, fract(aCrowd.x * 5.13));',
'  float tcBare = step(0.45, fract(aCrowd.x * 11.7));',
'  if ((aux > 0.5 && aux < 1.5) || (aux > 15.5 && aux < 16.5)) vColor.xyz = tcSkin * color;',
'  else if (aux > 1.5 && aux < 2.5) vColor.xyz = mix(vColor.xyz, tcSkin * color, tcBare);',


'  else if (aux > 2.5 && aux < 3.5) {',
'    float tcHs = fract(uHat.w);',
'    float tcHk = step(0.0001, aCrowd.w) * step(0.001, tcHs) * step(fract(aCrowd.w * 17.37 + aCrowd.x * 3.11), tcHs);',
'    vec3 tcHc = mix(uHat.rgb, vec3(0.92), step(1.0, uHat.w) * step(position.y, 1.29));',
'    vColor.xyz = mix(tcHair, tcHc, tcHk) * color;',
'  }',
'  else if ((aux > 3.5 && aux < 4.5) || (aux > 7.5 && aux < 8.5)) vColor.xyz = tcPants * color;',
'  else if ((aux > 4.5 && aux < 6.5) || (aux > 9.5 && aux < 15.5) || (aux > 16.5 && aux < 17.5) || aux > 18.5) vColor.xyz = color;',
'#endif'].join('\n'))
.replace('#include <beginnormal_vertex>',[
'float tcPh = aCrowd.x * 6.2831853;',
'float tcSpec = step(0.0, aCrowd.z);',
'float tcFan = step(aCrowd.w, uShare) * tcSpec;',
'float tcCel = uCeleb * tcFan;',
'float tcIdle = sin(uTime * (1.1 + aCrowd.z * 0.9) + tcPh);',
'float tcSide = position.x >= 0.0 ? 1.0 : -1.0;',


'float tcWv = 0.0;',
'#ifdef USE_INSTANCING',
'if (uWave > 0.001) {',
'  float tcDa = abs(mod(atan(instanceMatrix[3].x, -instanceMatrix[3].z) - uWaveA + 3.14159265, 6.2831853) - 3.14159265);',
'  tcWv = uWave * tcSpec * smoothstep(uWaveW, uWaveW * 0.25, tcDa);',
'}',
'#endif',
'float tcIsArm = (aux > 1.5 && aux < 2.5) ? 1.0 : 0.0;',
'float tcArm = clamp(max(tcCel * (0.8 + 0.2 * sin(uTime * 7.0 + tcPh)) + uExcite * 0.6 * max(0.0, tcIdle - 0.55) * tcFan, tcWv), 0.0, 1.0) * tcIsArm;',
'float tcAng = tcSide * tcArm * 2.65;',
'float tcCa = cos(tcAng); float tcSa = sin(tcAng);',
'vec3 objectNormal = vec3(normal);',
'objectNormal.xy = vec2(tcCa * normal.x - tcSa * normal.y, tcSa * normal.x + tcCa * normal.y);',
'#ifdef USE_TANGENT',
'  vec3 objectTangent = vec3(tangent.xyz);',
'#endif'].join('\n'))
.replace('#include <begin_vertex>',[
'vec3 transformed = vec3(position);',
'vec2 tcPiv = vec2(tcSide * 0.26, 0.98);',
'vec2 tcD = position.xy - tcPiv;',
'transformed.xy = mix(position.xy, tcPiv + vec2(tcCa * tcD.x - tcSa * tcD.y, tcSa * tcD.x + tcCa * tcD.y), tcIsArm);',

'if (aux > 5.5 && aux < 7.5) {',
'  float tcFk = max(0.0, transformed.x - 0.35);',
'  if (aux > 6.5) { transformed.z += sin(uTime * 9.0 + tcPh * 3.0 + tcFk * 5.0) * 0.22 * tcFk; transformed.y += sin(uTime * 6.5 + tcPh + tcFk * 4.0) * 0.05 * tcFk; }',
'  vec2 tcFd = transformed.xy - vec2(0.33, 1.0); float tcFs = sin(uTime * 3.4 + tcPh * 2.0) * 0.5; float tcFc = cos(tcFs); float tcFn = sin(tcFs);',
'  transformed.xy = vec2(0.33, 1.0) + vec2(tcFd.x * tcFc - tcFd.y * tcFn, tcFd.x * tcFn + tcFd.y * tcFc) * uFlagWave;',
'} else if (aux > 7.5) {',

'  if (aux < 8.5 || (aux > 17.5 && aux < 18.5)) {',
'    transformed.yz = tcRot(transformed.yz, vec2(0.86, 0.0), (aCrowd.z < -2.5 ? 1.0 : uWalk) * 0.55 * sin(uTime * 8.0 + tcPh) * tcSide);',
'  } else if (aux < 9.5 || aux > 18.5) {',
'    if (aux < 9.5) { vec3 tcU = transformed - vec3(0.06, 2.02, 0.02); transformed = vec3(0.06, 2.02, 0.02) + tcU * vec3(mix(0.14, 1.0, uUmb), mix(2.6, 1.0, uUmb), mix(0.14, 1.0, uUmb)); }',
'    transformed = vec3(0.3, 0.92, 0.1) + (transformed - vec3(0.3, 0.92, 0.1)) * smoothstep(0.0, 0.35, uUmb);',
'  } else if (aux < 11.0) {',
'    float tcK = aux - 10.0;',
'    transformed += normal * sin(uTime * 4.2 + position.x * 0.31 + position.z * 0.27 - tcK * 5.0) * 0.16 * tcK;',
'  } else if (aux < 14.5) {',
'    float tcAp = aPivot.w, tcT = 0.0;',
'    if (aux < 11.5) {',
'      float tcG = smoothstep(-0.2, 0.5, sin(uTime * 0.21 + tcAp));',
'      tcT = sin(uTime * 0.37 + tcAp * 3.0) * 0.5 * (1.0 - tcG);',
'      transformed.y -= tcG * 0.55;',
'      transformed.xz += vec2(sin(aPivot.z), cos(aPivot.z)) * tcG * 0.16;',
'    } else if (aux < 12.5) tcT = sin(uTime * 2.1 + tcAp * 5.0) * 0.45;',
'    else if (aux < 13.5) tcT = sin(uTime * 0.45 + tcAp) * 0.55 + sin(uTime * 1.7 + tcAp) * 0.06;',
'    else tcT = sin(uTime * (7.0 + 9.0 * uExcite)) * (0.3 + 0.5 * uExcite);',
'    transformed.xz = tcRot(transformed.xz, aPivot.xy, tcT);',
'  } else if (aux > 15.5 && aux < 17.5) {',
'    transformed.yz = tcRot(transformed.yz, vec2(1.5, 0.0), -uLook * 0.6);',
'  }',
'}',
'float tcUp = smoothstep(0.25, 1.1, position.y) * tcSpec;',


'float tcSt = max(uStand * tcFan, tcWv);',
'if (tcSt > 0.001) {',
'  float tcLeg = (aux > 3.5 && aux < 4.5) ? 1.0 : 0.0;',
'  vec2 tcL = vec2((transformed.z - 0.02) * (1.0 + tcSt * tcLeg), transformed.y - 0.46);',
'  float tcLa = -1.5708 * tcSt * tcLeg; float tcLc = cos(tcLa); float tcLs = sin(tcLa);',
'  transformed.z = mix(transformed.z, 0.02 + tcL.x * tcLc - tcL.y * tcLs, tcLeg);',
'  transformed.y = mix(transformed.y, 0.46 + tcL.x * tcLs + tcL.y * tcLc, tcLeg) + tcSt * 0.44;',
'}',
'float tcJump = tcCel * uJump * (0.22 + aCrowd.z * 0.34 * abs(sin(uTime * (6.0 + aCrowd.z * 2.5) + tcPh)));',
'transformed.y += tcJump + tcIdle * (0.012 + 0.05 * uExcite) * tcUp + step(aCrowd.z, -1.5) * (aCrowd.z < -2.5 ? 1.0 : uWalk) * 0.05 * abs(sin(uTime * 8.0 + tcPh));',
'transformed.x += sin(uTime * 0.8 + tcPh * 1.3) * (0.025 + 0.06 * uExcite) * tcUp;'].join('\n'));
};
mat.customProgramCacheKey=function(){return'tc-stadium-crowd';};
return mat;
}







function grassTexture(size,rng,st){
var rc=readCanvas(size,size),cv=rc.cv,g=rc.g;
var R=Cfg.GRASS_RADIUS,k=size/(2*R),i,j;
var gc=st.grass||{},light=gc.light||COLS.grassLight,dark=gc.dark||COLS.grassDark,edge=gc.edge||COLS.grassEdge;
var W=st.mowWidth||6.2,mow=st.mow||'bands',amp=st.mowContrast||1;
g.setTransform(k,0,0,k,size/2,size/2);
g.fillStyle=dark;g.fillRect(-R,-R,2*R,2*R);
function band(x0,z0,w,h,lit,vertical){
var gr=vertical?g.createLinearGradient(x0,0,x0+w,0):g.createLinearGradient(0,z0,0,z0+h);
gr.addColorStop(0,shade(lit?light:dark,lit?1-0.05*amp:1+0.02*amp));
gr.addColorStop(0.5,lit?light:dark);
gr.addColorStop(1,shade(lit?light:dark,lit?1-0.03*amp:1+0.03*amp));
g.fillStyle=gr;g.fillRect(x0,z0,w+0.05,h+0.05);
}
var n=Math.ceil(R/W)+1;


if(mow==='paint'&&typeof st.groundPaint==='function'){
st.groundPaint(g,R,rng);
g.setTransform(1,0,0,1,0,0);
var pimg=g.getImageData(0,0,size,size),pd=pimg.data;
for(i=0;i<pd.length;i+=4){var pn=(rng()-0.5)*12;pd[i]=clamp(pd[i]+pn,0,255);pd[i+1]=clamp(pd[i+1]+pn,0,255);pd[i+2]=clamp(pd[i+2]+pn,0,255);}
g.putImageData(pimg,0,0);
cv._tcImage=pimg;
return cv;
}
if(mow==='bands'||mow==='lengthwise'){
for(i= -n;i<=n;i++){
if(mow==='bands')band(-R,i*W-W/2,2*R,W,i%2===0,false);
else band(i*W-W/2,-R,W,2*R,i%2===0,true);
}
}else if(mow==='checker'){
var lc=hexRgb(light),dc=hexRgb(dark);
for(i= -n;i<=n;i++){
for(j= -n;j<=n;j++){
var t=((i&1)?0.5:0)+((j&1)?0.5:0);
g.fillStyle='rgb('+Math.round(lc[0]+(dc[0]-lc[0])*t)+','+Math.round(lc[1]+(dc[1]-lc[1])*t)+','+Math.round(lc[2]+(dc[2]-lc[2])*t)+')';
g.fillRect(i*W-W/2,j*W-W/2,W+0.05,W+0.05);
}
}
}else if(mow==='diag'){
g.save();g.rotate(PI/4);
for(i= -2*n;i<=2*n;i++)band(-R*1.5,i*W-W/2,3*R,W,i%2===0,false);
g.restore();
}else if(mow==='rings'){
for(i=Math.ceil(R/W)+1;i>=1;i--){
g.fillStyle=i%2===0?light:dark;
g.beginPath();g.arc(0,0,i*W-W*0.35,0,TAU);g.fill();
}
g.fillStyle=light;g.fillRect(-12,-16,24,32);
}else if(mow==='rough'){


for(i=0;i<90;i++){
var ur=Math.sqrt(rng())*(R-2),ua=rng()*TAU,urad=3+rng()*10;
g.fillStyle=rng()<0.5?shade(light,0.95+rng()*0.1,0.35+rng()*0.35):shade(dark,0.9+rng()*0.1,0.35+rng()*0.35);
g.beginPath();g.ellipse(Math.cos(ua)*ur,Math.sin(ua)*ur,urad,urad*(0.45+rng()*0.5),rng()*PI,0,TAU);g.fill();
}
for(i=0;i<34;i++){
var yr=18+rng()*44,ya=rng()*TAU;
g.fillStyle='rgba(196,182,110,'+(0.16+rng()*0.22)+')';
g.beginPath();g.ellipse(Math.cos(ya)*yr,Math.sin(ya)*yr,1.5+rng()*4.5,1+rng()*3,rng()*PI,0,TAU);g.fill();
}
[[-1,36,2.6],[1,-36,2.6],[26,30,2.2],[-30,10,2.4],[32,-14,2],[-22,-40,2.2],[44,30,1.8],[-46,26,1.8]].forEach(function(b){
g.fillStyle='rgba(168,148,94,0.34)';g.beginPath();g.ellipse(b[0],b[1],b[2],b[2]*0.8,0,0,TAU);g.fill();
});
g.strokeStyle='rgba(244,244,230,0.2)';g.lineWidth=0.18;
[-1,1].forEach(function(sg){g.strokeRect(sg>0?46: -62,-18,16,36);g.strokeRect(sg>0?56: -62,-8,6,16);});
}else{
for(i= -n;i<=n;i++){
if(i%2)continue;
var z0=i*W-W/2,ph=rng()*TAU,ph2=rng()*TAU,wob=0.35+rng()*0.5;
g.fillStyle=light;g.beginPath();
for(var x= -R;x<=R;x+=3)g.lineTo(x,z0+Math.sin(x*0.07+ph)*wob+Math.sin(x*0.19+ph2)*0.2);
for(x=R;x>= -R;x-=3)g.lineTo(x,z0+W+Math.sin(x*0.06+ph2)*wob+Math.sin(x*0.23+ph)*0.2);
g.closePath();g.fill();
}
for(i=0;i<140;i++){
var cr=Math.sqrt(rng())*(R-4),ca=rng()*TAU;
g.fillStyle=rng()<0.7?'rgba(120,175,80,0.22)':'rgba(245,245,225,0.16)';
g.beginPath();g.ellipse(Math.cos(ca)*cr,Math.sin(ca)*cr,0.4+rng()*1.6,0.3+rng()*1.2,rng()*PI,0,TAU);g.fill();
}
for(i=0;i<5;i++){
var br=22+rng()*34,ba=rng()*TAU;
g.fillStyle='rgba(190,175,105,0.28)';
g.beginPath();g.ellipse(Math.cos(ba)*br,Math.sin(ba)*br,1+rng()*2.2,0.8+rng()*1.6,rng()*PI,0,TAU);g.fill();
}
}

g.fillStyle='rgba(232,226,150,0.07)';g.fillRect(-14,-15.5,28,31);
g.fillStyle='rgba(232,226,150,0.05)';g.fillRect(-11,-13.5,22,27);
[-4,-3,-2,-1,1,2,3,4].forEach(function(s){
var x0=s*P.WIDTH-P.WIDTH/2,used=Math.abs(s)===1?0.75+rng()*0.25:rng()*0.6;
g.fillStyle='rgba(206,192,128,'+(0.04+used*0.13)+')';g.fillRect(x0+0.1,-11.4,P.WIDTH-0.2,22.8);
g.fillStyle='rgba(232,226,200,'+(0.05+used*0.12)+')';
[-8.84,8.84,-10.06,10.06].forEach(function(cz){g.fillRect(x0+0.15,cz-0.05,P.WIDTH-0.3,0.1);});
g.fillStyle='rgba(150,120,70,'+(0.08+used*0.2)+')';
[-1,1].forEach(function(sg){
g.beginPath();g.ellipse(x0+P.WIDTH/2-0.3,sg*9.1,0.45,0.5,0,0,TAU);g.fill();
g.beginPath();g.ellipse(x0+P.WIDTH/2+sg*0.4,sg*8.3,0.3,0.6,0,0,TAU);g.fill();
});
});

function track(x,z0,z1,w,a){
var gr=g.createLinearGradient(0,z0,0,z1);
gr.addColorStop(0,'rgba(160,145,90,0)');gr.addColorStop(0.7,'rgba(160,145,90,'+(a*0.75)+')');gr.addColorStop(1,'rgba(150,130,80,'+a+')');
g.fillStyle=gr;g.fillRect(x-w/2,Math.min(z0,z1),w,Math.abs(z1-z0));
}
track(0.7,-33,-12.2,1.35,0.42);track(-0.8,-27,-12.2,1.1,0.2);
track(-0.7,33,12.2,1.35,0.36);track(0.8,27,12.2,1.1,0.16);
[[0.75,-13.2,0.9],[-0.75,13.2,0.8]].forEach(function(b){
g.fillStyle='rgba(150,128,78,'+(0.22*b[2])+')';g.beginPath();g.ellipse(b[0],b[1],0.7,1.4,0,0,TAU);g.fill();
});
g.fillStyle='rgba(165,150,95,0.2)';
g.beginPath();g.ellipse(0.35,13.4,1.2,0.9,0,0,TAU);g.fill();
g.fillStyle='rgba(165,150,95,0.1)';
g.beginPath();g.ellipse(3.6,14.2,2.6,0.9,-0.25,0,TAU);g.fill();
g.beginPath();g.ellipse(-0.2,-12.3,0.6,0.5,0,0,TAU);g.fill();

for(i=0;i<900;i++){
var rr=Math.sqrt(rng())*R,aa=rng()*TAU,rad=0.6+rng()*4.5,lightB=rng()<0.5;
g.fillStyle=lightB?'rgba(235,245,190,'+(0.025+rng()*0.03)+')':'rgba(20,60,15,'+(0.03+rng()*0.04)+')';
g.beginPath();g.ellipse(Math.cos(aa)*rr,Math.sin(aa)*rr,rad,rad*(0.5+rng()*0.5),rng()*PI,0,TAU);g.fill();
}

var eg=g.createRadialGradient(0,0,61,0,0,R),ec=hexRgb(edge);
eg.addColorStop(0,'rgba('+ec+',0)');eg.addColorStop(0.35,'rgba('+ec+',0.45)');eg.addColorStop(1,'rgba('+ec+',0.95)');
g.fillStyle=eg;g.fillRect(-R,-R,2*R,2*R);
g.setTransform(1,0,0,1,0,0);

var img=g.getImageData(0,0,size,size),d=img.data;
for(i=0;i<d.length;i+=4){
var nz=(rng()-0.5)*14;
d[i]=clamp(d[i]+nz,0,255);d[i+1]=clamp(d[i+1]+nz*1.2,0,255);d[i+2]=clamp(d[i+2]+nz*0.6,0,255);
}
g.putImageData(img,0,0);
cv._tcImage=img;
return cv;
}




function detailTexture(rng){
var S=128,rc=readCanvas(S,S),cv=rc.cv,g=rc.g;
g.fillStyle='rgb(128,128,128)';g.fillRect(0,0,S,S);
for(var i=0;i<2600;i++){
var v=rng()<0.5?160+rng()*60:60+rng()*50;
g.fillStyle='rgba('+(v|0)+','+(v|0)+','+(v|0)+','+(0.35+rng()*0.45)+')';
var x=rng()*S,y=rng()*S;
g.fillRect(x,y,1,1+rng()*2.5);
if(x<3)g.fillRect(x+S,y,1,2);if(y<3)g.fillRect(x,y+S,1,2);
}
var img=g.getImageData&&g.getImageData(0,0,S,S);
if(!img|| !img.data||img.data.length<S*S*4)return cv;
var tuft=tileNoise(rng,S,[[8,0.62],[16,0.38]]),grain=tileNoise(rng,S,[[32,0.7],[64,0.3]]),d=img.data;
for(i=0;i<S*S;i++){d[i*4+1]=tuft[i];d[i*4+2]=grain[i];}
g.putImageData(img,0,0);
return cv;
}

function tileNoise(rng,S,octs){
var out=new Float32Array(S*S),lo=1e9,hi= -1e9,i,x,y;
octs.forEach(function(o){
var n=o[0],w=o[1],lat=[],k=S/n;
for(i=0;i<n*n;i++)lat.push(rng());
for(y=0;y<S;y++){
var fy=y/k,y0=Math.floor(fy),ty=fy-y0,sy=ty*ty*(3-2*ty),r0=(y0%n)*n,r1=((y0+1)%n)*n;
for(x=0;x<S;x++){
var fx=x/k,x0=Math.floor(fx),tx=fx-x0,sx=tx*tx*(3-2*tx),c0=x0%n,c1=(x0+1)%n;
var a=lat[r0+c0]+(lat[r0+c1]-lat[r0+c0])*sx,b=lat[r1+c0]+(lat[r1+c1]-lat[r1+c0])*sx;
out[y*S+x]+=w*(a+(b-a)*sy);
}
}
});
for(i=0;i<S*S;i++){if(out[i]<lo)lo=out[i];if(out[i]>hi)hi=out[i];}
var res=new Uint8ClampedArray(S*S),span=Math.max(1e-6,hi-lo);
for(i=0;i<S*S;i++)res[i]=Math.round((out[i]-lo)/span*255);
return res;
}







var PITCH_KINDS={

green:{base:'#B9B47A',mid:'#C9C48E',grass:1.0,greenCol:'#7E9C4C',apron:'#7FA452',cracks:4,network:0,ballMarks:45,
dust:'#CDB98A',rough:'#806446',crack:'#4E3B29',wearDust:0.55,wearRough:1.0,wearCracks:0.35},
flat:{base:'#D8BE8A',mid:'#E9D5A6',grass:0.22,greenCol:'#9AA35E',apron:'#90A75A',cracks:14,network:0,ballMarks:70,
dust:'#E8D9B2',rough:'#957552',crack:'#57412D',wearDust:0.8,wearRough:0.85,wearCracks:0.7},
dry:{base:'#DEC898',mid:'#ECDBB2',grass:0.07,greenCol:'#A4A56A',apron:'#9DA963',cracks:26,network:0,ballMarks:80,
dust:'#F2E6C6',rough:'#9A7853',crack:'#56402B',wearDust:1.0,wearRough:0.9,wearCracks:0.9},
cracked:{base:'#D4B985',mid:'#E2CA9A',grass:0.04,greenCol:'#A0A266',apron:'#97A35E',cracks:34,network:1,ballMarks:60,
dust:'#EEDFB8',rough:'#93724D',crack:'#45331F',wearDust:0.85,wearRough:0.85,wearCracks:1.0}
};
var PITCH_TEX_W=3.8,PITCH_TEX_L=25.2;

function crackPath(rng,x,z,ang,n,step,wig){

var pts=[[x,z]],k=Math.max(1,Math.round(step/0.045));
for(var t=0;t<n;t++){
ang+=(rng()-0.5)*wig;
for(var j=0;j<k;j++){
var zig=ang+((t*k+j)%2?0.42: -0.42)+(rng()-0.5)*0.3,len=step/k*(0.7+rng()*0.6);
x+=Math.cos(zig)*len;z+=Math.sin(zig)*len;
pts.push([x,z]);
}
}
return pts;
}
function strokePath(g,pts){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.stroke();}






function pitchTextures(rng,K,hi){
var W=hi?512:256,H=hi?2048:1024,XW=PITCH_TEX_W,ZL=PITCH_TEX_L;
var rc=readCanvas(W,H),cv=rc.cv,g=rc.g;
var sx=W/XW,sz=H/ZL,hw=P.WIDTH/2,i,s;
g.setTransform(sx,0,0,sz,W/2,H/2);
function blob(x,z,rx,rz,rgb,a,rot){
g.save();g.translate(x,z);g.rotate(rot||0);g.scale(rx,rz);
var gr=g.createRadialGradient(0,0,0,0,0,1);
gr.addColorStop(0,'rgba('+rgb+','+a+')');gr.addColorStop(0.6,'rgba('+rgb+','+(a*0.55)+')');gr.addColorStop(1,'rgba('+rgb+',0)');
g.fillStyle=gr;g.beginPath();g.arc(0,0,1,0,TAU);g.fill();g.restore();
}

g.fillStyle=K.apron;g.fillRect(-XW/2,-ZL/2,XW,ZL);
var greenRgb=hexRgb(K.greenCol).join(','),apRgb=hexRgb(K.apron);
g.lineCap='round';
for(i=0;i<(hi?5000:2200);i++){
var ax=(rng()-0.5)*XW,az=(rng()-0.5)*ZL;
if(Math.abs(ax)<hw-0.02&&Math.abs(az)<10.6)continue;
var f=0.8+rng()*0.4;
g.strokeStyle='rgba('+Math.round(apRgb[0]*f)+','+Math.round(apRgb[1]*f)+','+Math.round(apRgb[2]*f)+',0.7)';
g.lineWidth=0.012;g.beginPath();g.moveTo(ax,az);g.lineTo(ax+(rng()-0.5)*0.03,az+0.05+rng()*0.05);g.stroke();
}

g.fillStyle=K.base;g.fillRect(-hw,-11.7,2*hw,23.4);
var mid=hexRgb(K.mid).join(',');
var gm=g.createLinearGradient(-hw,0,hw,0);
gm.addColorStop(0.18,'rgba('+mid+',0)');gm.addColorStop(0.5,'rgba('+mid+',0.75)');gm.addColorStop(0.82,'rgba('+mid+',0)');
g.fillStyle=gm;g.fillRect(-hw,-9.6,2*hw,19.2);
var ge=g.createLinearGradient(-hw,0,hw,0);
ge.addColorStop(0,'rgba('+greenRgb+',0.7)');ge.addColorStop(0.14,'rgba('+greenRgb+',0.12)');ge.addColorStop(0.3,'rgba('+greenRgb+',0)');
ge.addColorStop(0.7,'rgba('+greenRgb+',0)');ge.addColorStop(0.86,'rgba('+greenRgb+',0.12)');ge.addColorStop(1,'rgba('+greenRgb+',0.7)');
g.fillStyle=ge;g.fillRect(-hw,-11.7,2*hw,23.4);
[-1,1].forEach(function(sg){
var gz=g.createLinearGradient(0,sg*10.25,0,sg*11.9);
gz.addColorStop(0,'rgba('+greenRgb+',0)');gz.addColorStop(0.5,'rgba('+greenRgb+',0.65)');gz.addColorStop(1,'rgba('+apRgb.join(',')+',0.95)');
g.fillStyle=gz;g.fillRect(-hw,Math.min(sg*10.25,sg*11.9),2*hw,1.65);
});

for(i=0;i<5;i++){g.fillStyle=i%2?'rgba(255,250,235,0.045)':'rgba(60,45,25,0.03)';g.fillRect(-hw+i*(2*hw/5),-10.4,2*hw/5,20.8);}

var nG=Math.round((hi?16000:7000)*K.grass),gr0=hexRgb(K.greenCol);
for(i=0;i<nG;i++){
var bx=(rng()-0.5)*2*hw,bz=(rng()-0.5)*22.4,edgeW=U.smoothstep(0.2,1.4,Math.abs(bx))*0.6+0.4;
var worn=Math.abs(Math.abs(bz)-8.6)<1.4?0.35:1;
if(rng()>edgeW*worn)continue;
var tone=0.75+rng()*0.45;
g.strokeStyle='rgba('+Math.round(gr0[0]*tone)+','+Math.round(gr0[1]*tone)+','+Math.round(gr0[2]*tone)+','+(0.35+rng()*0.4)+')';
g.lineWidth=0.009+rng()*0.006;g.beginPath();g.moveTo(bx,bz);g.lineTo(bx+(rng()-0.5)*0.02,bz+0.025+rng()*0.04);g.stroke();
}

g.fillStyle='rgba(250,248,240,0.12)';
[-1,1].forEach(function(sg){g.fillRect(-1.6,sg*8.84-0.14,3.2,0.05);g.fillRect(-1.2,sg*10.06+sg*0.12-0.025,2.4,0.05);});
var worn0=hexRgb(K.rough).join(','),dark='150,112,70',scuff='120,88,52',dust=hexRgb(K.dust).join(',');
[-1,1].forEach(function(sg){


blob(-0.25,sg*9.2,0.7,0.62,dust,0.55);
blob(-0.3,sg*9.25,0.4,0.4,dark,0.22);
blob(-sg*0.38,sg*8.55,0.3,0.55,worn0,0.38);
blob(sg*0.42,sg*8.6,0.25,0.45,worn0,0.2);
for(s=0;s<14;s++)blob(-0.7+rng()*0.9,sg*(8.9+rng()*0.9),0.06,0.1,scuff,0.25+rng()*0.25,rng()*PI);
g.strokeStyle='rgba(110,80,48,0.85)';g.lineWidth=0.012;
g.beginPath();g.moveTo(0,sg*8.86);g.lineTo(0,sg*9.3);g.stroke();
g.beginPath();g.moveTo(-0.06,sg*8.86);g.lineTo(-0.06,sg*9.18);g.stroke();
});

for(s=0;s<K.ballMarks;s++){
var mz=rng()<0.78?2.2+rng()*5.2: -(2.2+rng()*5.2);
blob((rng()-0.45)*0.95,mz,0.03+rng()*0.025,0.045+rng()*0.03,dark,0.3+rng()*0.35,rng()*PI);
}

g.lineCap='round';g.lineJoin='round';
for(s=0;s<K.cracks;s++){
g.strokeStyle='rgba(105,78,50,'+(0.18+rng()*0.25)+')';g.lineWidth=0.006+rng()*0.004;
strokePath(g,crackPath(rng,(rng()-0.5)*2.3,(rng()-0.5)*16.5,rng()<0.6?(rng()-0.5)*0.7:rng()*TAU,4+Math.floor(rng()*5),0.1,0.55));
}
var net=[];
if(K.network){
for(s=0;s<70;s++){
var p0=crackPath(rng,(rng()-0.5)*2.5,(rng()-0.5)*15,(rng()<0.55?0:PI/2)+(rng()-0.5)*0.7,3+Math.floor(rng()*5),0.14,0.5);
net.push(p0);
g.strokeStyle='rgba(92,66,40,'+(0.35+rng()*0.25)+')';g.lineWidth=0.008+rng()*0.006;strokePath(g,p0);
}
}
g.setTransform(1,0,0,1,0,0);

var img=g.getImageData(0,0,W,H),d=img.data;
for(var py=0;py<H;py++){
var zz=(py+0.5)/sz-ZL/2,az2=1-U.smoothstep(11.35,12.55,Math.abs(zz));
for(var px=0;px<W;px++){
var xx=Math.abs((px+0.5)/sx-XW/2);
var axx=xx<=hw?1:0.5*(1-U.smoothstep(hw,hw+0.33,xx));
var o=(py*W+px)*4,nz=(rng()-0.5)*16;
d[o]=clamp(d[o]+nz,0,255);d[o+1]=clamp(d[o+1]+nz*0.95,0,255);d[o+2]=clamp(d[o+2]+nz*0.8,0,255);
d[o+3]=Math.round(255*axx*az2);
}
}
g.putImageData(img,0,0);
cv._tcImage=img;






var w2=hi?W/2:W,h2=hi?H/2:H,rw=readCanvas(w2,h2),wc=rw.cv,q=rw.g;
q.fillStyle='#FFFFFF';q.fillRect(0,0,w2,h2);
q.setTransform(w2/XW,0,0,h2/ZL,w2/2,h2/2);
q.save();q.beginPath();q.rect(-hw,-11.2,2*hw,22.4);q.clip();
q.globalCompositeOperation='darken';
function ch(c,t){
var v=Math.round(clamp(t,0,1)*255);
return c===0?'rgb('+v+',255,255)':c===1?'rgb(255,'+v+',255)':'rgb(255,255,'+v+')';
}

function wblob(c,x,z,rx,rz,t0,rot,stops){
q.save();q.translate(x,z);q.rotate(rot||0);q.scale(rx,rz);
var gr=q.createRadialGradient(0,0,0,0,0,1);
gr.addColorStop(0,ch(c,t0));
(stops||[[0.55,t0+(1-t0)*0.55]]).forEach(function(st){gr.addColorStop(st[0],ch(c,st[1]));});
gr.addColorStop(1,ch(c,1));
q.fillStyle=gr;q.beginPath();q.arc(0,0,1,0,TAU);q.fill();q.restore();
}
var eR=1-0.55*K.wearRough,eD=1-0.5*K.wearDust,eC=1-0.55*K.wearCracks;
var RZ=Cfg.PITCH_ROUGH&&Cfg.PITCH_ROUGH.zones?Cfg.PITCH_ROUGH.zones:[];
[-1,1].forEach(function(sg){
var bowlX= -sg*0.4;

wblob(1,-0.3,sg*9.15,0.55,0.5,eR*0.25);
wblob(1,-0.05,sg*8.95,0.22,0.3,eR*0.15);


wblob(1,bowlX,sg*8.5,0.3,0.52,eR*0.3);
wblob(1,-bowlX*0.9,sg*8.55,0.24,0.42,0.16);

[[bowlX,0.22,3],[-bowlX*0.85,0.34,2]].forEach(function(lh){
for(var k=0;k<lh[2];k++)wblob(2,lh[0]+(rng()-0.5)*0.14,sg*(8.88+(rng()-0.5)*0.16),0.03+rng()*0.02,0.06+rng()*0.04,lh[1]+k*0.08,(rng()-0.5)*0.7,[[0.6,lh[1]+k*0.08+0.24]]);
});



RZ.forEach(function(Z){
var zx=Z.x,zz=sg*Z.z,tilt= -sg*(zx>0?1: -1)*0.12;
for(s=0;s<18;s++){
var u0=Math.sqrt(rng())*0.86,a0=rng()*TAU,t0=clamp(0.18+0.44*u0+(rng()-0.5)*0.06,0.18,0.8);
wblob(1,zx+Math.cos(a0)*u0*Z.rx,zz+Math.sin(a0)*u0*Z.rz,Z.rx*(0.3+rng()*0.28),Z.rz*(0.22+rng()*0.22),
t0,tilt+(rng()-0.5)*0.9,[[0.6,t0+0.18]]);
}
for(s=0;s<4;s++)wblob(0,zx+(rng()-0.5)*Z.rx,zz+(rng()-0.5)*Z.rz*1.2,Z.rx*(0.8+rng()*0.5),Z.rz*(0.5+rng()*0.3),0.36+rng()*0.1,tilt,[[0.6,0.66]]);
for(s=0;s<46;s++){
var u=Math.sqrt(rng()),a=rng()*TAU,fx=zx+Math.cos(a)*u*Z.rx*0.95,fz=zz+Math.sin(a)*u*Z.rz*0.95;
var ft=0.2+0.68*clamp(0.55*u+0.45*(s/46),0,1);
wblob(2,fx,fz,0.022+rng()*0.016,0.045+rng()*0.025,ft,tilt+(rng()-0.5)*0.6,[[0.55,ft+0.16]]);
if(rng()<0.5)wblob(1,fx+(rng()-0.5)*0.1,fz+(rng()-0.5)*0.12,0.05,0.08,ft-0.04);
}
});

for(s=0;s<26;s++)wblob(1,-0.65+rng()*0.9,sg*(8.6+rng()*1.1),0.05,0.1,eR*0.2+(s/26)*0.6,rng()*PI);



for(s=0;s<=14;s++){
var ft=s/14,fx=bowlX+(bowlX>0?1: -1)*(0.15+0.75*Math.sqrt(ft))+0.04*Math.sin(s*2.3),fz=sg*(8.25-4.6*ft);
wblob(1,fx,fz,0.13+0.05*Math.sin(s*1.7),0.3,0.1+0.3*ft,0.2*(bowlX>0? -1:1)*sg,[[0.6,0.3+0.35*ft]]);
}
for(s=0;s<9;s++)wblob(1,-0.95+s*0.24,sg*(8.97+0.05*Math.sin(s*3.1)),0.16,0.13,0.11+0.02*(s%3),0,[[0.6,0.34]]);

for(s=0;s<7;s++)wblob(0,(rng()-0.5)*1.1,sg*(2.6+rng()*4.6),0.25+rng()*0.35,0.4+rng()*0.7,eD*0.55+rng()*0.3,rng()*PI);
wblob(0,-0.2,sg*9.2,0.75,0.7,eD*0.4);
});
for(s=0;s<6;s++)wblob(0,(rng()-0.5)*1.6,(rng()-0.5)*4.5,0.4+rng()*0.5,0.8+rng()*1.2,eD*0.75+rng()*0.2,rng()*PI);


q.lineCap='round';q.lineJoin='round';
var cracks=net.slice(),nC=Math.round(8+20*K.wearCracks);
for(s=0;s<nC;s++){
var main=crackPath(rng,(rng()-0.5)*2.4,(rng()-0.5)*17,rng()<0.65?(rng()-0.5)*0.6:PI/2+(rng()-0.5)*0.5,4+Math.floor(rng()*6),0.13,0.45);
main.t=eC*0.5+rng()*0.45;
cracks.push(main);
if(rng()<0.45){var mp=main[Math.floor(main.length/2)],br=crackPath(rng,mp[0],mp[1],rng()*TAU,2+Math.floor(rng()*3),0.1,0.6);br.t=main.t+0.12;cracks.push(br);}
}
cracks.forEach(function(c,ci){
var t=c.t!==undefined?c.t:0.05+(ci%7)*0.02;
[[0.03,0.28],[0.019,0.13],[0.011,0]].forEach(function(L){
q.strokeStyle=ch(2,Math.min(0.97,t+L[1]));q.lineWidth=L[0];strokePath(q,c);
});
});
q.restore();
return{base:cv,wear:wc};
}




function boardCells(sponsors,st,venue){
var key=String((venue&&(venue.id||venue.name))||''),h=0,j;
for(j=0;j<key.length;j++)h=(h*31+key.charCodeAt(j))>>>0;
var nat=sponsors.length?sponsors.slice(h%sponsors.length).concat(sponsors.slice(0,h%sponsors.length)):sponsors;
var list=[],local=st.sponsors||[],all=local.concat(nat.filter(function(x){return local.indexOf(x)<0;}));
var n=Math.max(1,Math.min(all.length,MAX_SPONSORS)),i;
for(i=0;i<MAX_SPONSORS;i++){
var p=BOARD_PALETTES[(i+(st.paletteShift||0))%BOARD_PALETTES.length];
list.push({text:String(all[i%n]).toUpperCase(),bg:p[0],fg:p[1],ac:p[2],deco:i%4});
}
list[CELL.CHEER]={text:'WELL PLAYED!',bg:'#14264A',fg:'#F4ECD8',ac:'#C8F03C',deco:5};
list[CELL.TONK]={text:'MATCHDAY CRICKET',bg:'#C8F03C',fg:'#0E1210',ac:'#B81E2A',deco:4};
list[CELL.FOUR]={text:'FOUR!',bg:'#14264A',fg:'#C8F03C',ac:'#FFFFFF',deco:5};
list[CELL.SIX]={text:'SIX!',bg:'#0E1210',fg:'#FF4FA3',ac:'#C8F03C',deco:5};
list[CELL.OUT]={text:'OUT!',bg:'#B81E2A',fg:'#FFFFFF',ac:'#0E1210',deco:5};
var nc=st.nameCell||{};
list[CELL.VENUE]={text:String(nc.text||venue.name).toUpperCase(),bg:nc.bg||'#14264A',fg:nc.fg||'#F4ECD8',ac:nc.ac||'#C8F03C',deco:6};
var ex=st.signCells||[];
[CELL.EXTRA1,CELL.EXTRA2].forEach(function(c,k){
var e=ex[k]||{text:'MATCHDAY CRICKET',bg:'#C8F03C',fg:'#0E1210',ac:'#B81E2A'};
list[c]={text:String(e.text).toUpperCase(),bg:e.bg,fg:e.fg,ac:e.ac||e.fg,deco:e.deco===undefined?6:e.deco};
});
return{cells:list,count:n};
}


function cupMark(g,x,y,r,col,bg){
g.save();g.translate(x,y);
g.fillStyle=col;g.strokeStyle=col;g.lineWidth=r*0.16;g.lineJoin='round';
g.beginPath();g.moveTo(-r*0.62,-r*0.86);g.lineTo(r*0.62,-r*0.86);g.quadraticCurveTo(r*0.62,r*0.12,0,r*0.2);g.quadraticCurveTo(-r*0.62,r*0.12,-r*0.62,-r*0.86);g.fill();
g.beginPath();g.arc(-r*0.66,-r*0.46,r*0.3,Math.PI*0.5,Math.PI*1.5);g.stroke();
g.beginPath();g.arc(r*0.66,-r*0.46,r*0.3,-Math.PI*0.5,Math.PI*0.5);g.stroke();
g.fillRect(-r*0.1,r*0.16,r*0.2,r*0.42);
g.fillRect(-r*0.46,r*0.56,r*0.92,r*0.3);
g.fillStyle=bg;g.fillRect(-r*0.3,-r*0.62,r*0.6,r*0.1);
g.restore();
}
function star(g,x,y,r,col){
g.fillStyle=col;g.beginPath();
for(var i=0;i<10;i++){var a= -PI/2+i*PI/5,rr=i%2?r*0.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}
g.closePath();g.fill();
}


function drawBoardsAtlas(cv,cells,led,banners){
var g=cv.getContext('2d'),k=cv.width/ATLAS;
g.setTransform(k,0,0,k,0,0);
g.fillStyle=led?'#10131A':'#23272E';g.fillRect(0,0,ATLAS,ATLAS);
if(banners)for(var bi=0;bi<BANNERS;bi++)drawBanner(g,bi*BANNER_W,ATLAS-BANNER_H,BANNER_W,BANNER_H,banners.lines[bi]||'',banners.looks[bi%banners.looks.length],bi,led);
for(var i=0;i<cells.length;i++){
var c=cells[i],x=(i%2)*CELL_W,y=Math.floor(i/2)*CELL_H,w=CELL_W,h=CELL_H;
g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
g.fillStyle=c.bg;g.fillRect(x,y,w,h);
var textX=x+w/2,maxW=w-56;
switch(c.deco){
case 0:
g.fillStyle=c.ac;
for(var s=0;s<3;s++){g.beginPath();var sx=x+w-70+s*22;g.moveTo(sx,y+h);g.lineTo(sx+12,y+h);g.lineTo(sx+42,y);g.lineTo(sx+30,y);g.closePath();g.fill();}
textX=x+(w-70)/2+6;maxW=w-110;break;
case 1:
g.fillStyle=c.ac;
for(s=0;s<2;s++){var cx0=x+16+s*20;g.beginPath();g.moveTo(cx0,y+18);g.lineTo(cx0+14,y+18);g.lineTo(cx0+34,y+h/2);g.lineTo(cx0+14,y+h-18);g.lineTo(cx0,y+h-18);g.lineTo(cx0+20,y+h/2);g.closePath();g.fill();}
textX=x+70+(w-90)/2;maxW=w-110;break;
case 2:
g.fillStyle=c.ac;g.beginPath();g.arc(x+52,y+h/2,33,0,TAU);g.fill();
g.fillStyle=c.bg;g.font=fontStr(40);g.textAlign='center';g.textBaseline='middle';g.fillText(c.text.charAt(0),x+52,y+h/2+3);
textX=x+96+(w-110)/2;maxW=w-128;break;
case 3:
g.fillStyle=c.ac;g.fillRect(x,y+6,w,7);g.fillRect(x,y+h-13,w,7);break;
case 4:
g.fillStyle=c.ac;g.fillRect(x,y,16,h);g.fillRect(x+w-16,y,16,h);break;
case 5:
star(g,x+44,y+h/2,26,c.ac);star(g,x+w-44,y+h/2,26,c.ac);maxW=w-130;break;
case 6:
g.fillStyle=c.ac;g.fillRect(x+10,y+h-16,w-20,5);break;
case 7:
eventLogo(g,c.logo,x+50,y+h/2,34,c.cols||[c.bg,c.fg,c.ac]);
g.fillStyle=c.ac;g.fillRect(x+92,y+h-14,w-104,4);
textX=x+92+(w-104)/2;maxW=w-116;break;
case 8:
dayMark(g,c.mark,x+50,y+h/2,32,c);
g.fillStyle=c.ac;g.fillRect(x+92,y+h-14,w-104,4);
textX=x+92+(w-104)/2;maxW=w-116;break;
}
var ty=y+h/2+4,fs0=64;
if(c.deco===9){
cupMark(g,x+46,y+h/2+2,30,c.ac,c.bg);
g.fillStyle=c.ac;g.fillRect(x+86,y+h-12,w-100,3);
textX=x+86+(w-100)/2;maxW=w-112;
if(c.sub){
g.textAlign='center';g.textBaseline='middle';
var sfs=26;g.font=fontStr(sfs);
var sw=g.measureText(c.sub).width;
if(sw>maxW){sfs=Math.max(14,Math.floor(sfs*maxW/sw));g.font=fontStr(sfs);}
g.fillStyle=c.ink||c.fg;g.fillText(c.sub,textX,y+25);
ty=y+61;fs0=46;
}
}
g.textAlign='center';g.textBaseline='middle';
var fs=fs0;g.font=fontStr(fs);
var tw=g.measureText(c.text).width;
if(tw>maxW){fs=Math.max(20,Math.floor(fs*maxW/tw));g.font=fontStr(fs);}
if(led){g.shadowColor=c.fg;g.shadowBlur=10*k;}
if(c.deco===5){g.lineWidth=8;g.strokeStyle='#0E1210';g.lineJoin='round';g.strokeText(c.text,textX,ty);}
g.fillStyle=c.fg;g.fillText(c.text,textX,ty);
g.shadowBlur=0;

g.strokeStyle=led?'rgba(0,0,0,0.55)':'rgba(0,0,0,0.35)';g.lineWidth=4;g.strokeRect(x+2,y+2,w-4,h-4);
if(led){g.fillStyle='rgba(0,0,0,0.16)';for(var ly=y;ly<y+h;ly+=4)g.fillRect(x,ly,w,1);}
g.restore();
}
}












var DECK_SEATS=26;

function deckTexture(st,rng,scale,look){
var W=512,H=128,k=scale>0&&scale<1?scale:1,cw=Math.round(W*k),ch=Math.round(H*k);
var rc=readCanvas(cw,ch),cv=rc.cv,g=rc.g,mc=readCanvas(cw,ch),m=mc.g;
g.setTransform(k,0,0,k,0,0);m.setTransform(k,0,0,k,0,0);
m.fillStyle='#000';m.fillRect(0,0,W,H);
var grass=st.deckGround==='grass',seat=st.seat||'#5B6470',seatDk=st.seatDark||seat;
var fill=clamp(st.fill===undefined?0.85:st.fill,0.2,1),P=W/DECK_SEATS;
var WHITES=['#F4F1EA','#FFFFFF','#E6E2D8'],HAIR=look?look.paintedHair:['#2A1C14','#2A1C14','#3A2A1E','#6B4A2E','#C8A060','#1A1A1E'];
var DSKINS=look?look.painted:SKINS;
var RUGS=['#C62828','#1E5AA8','#F2C230','#2E7D32','#F4F1EA'];

var Lo=4.5,Le=2,pOcc=fill*Le/(fill*Le+(1-fill)*Lo);
function both(fn){fn(g,false);fn(m,true);}
for(var row=0;row<2;row++){
var y0=row*64,i,cx;
if(grass){
g.fillStyle=seat;g.fillRect(0,y0,W,64);
for(i=0;i<26;i++){g.fillStyle=shade(seatDk,0.86+rng()*0.3);g.fillRect(rng()*W,y0+rng()*60,14+rng()*22,3+rng()*5);}
}else{
g.fillStyle=shade(seatDk,0.78);g.fillRect(0,y0,W,64);
g.fillStyle=seat;g.fillRect(0,y0+48,W,13);
g.fillStyle=shade(seat,1.1);g.fillRect(0,y0+48,W,1);
g.fillStyle=shade(seatDk,0.85);g.fillRect(0,y0+61,W,3);
g.fillStyle=shade(seatDk,0.5);
for(i=0;i<DECK_SEATS;i++)g.fillRect(i*P-0.75,y0+50,1.5,11);
}
var occ=[],left=0,on=false;
for(i=0;i<DECK_SEATS;i++){
if(left<=0){on=rng()<pOcc;left=on?2+Math.floor(rng()*6):1+Math.floor(rng()*3);}
occ.push(on);left--;
}

if(grass){
for(i=0;i<DECK_SEATS;i++){
if(!occ[i]||(i>0&&occ[i-1])||rng()>0.4)continue;
var j=i;while(j<DECK_SEATS&&occ[j])j++;
g.fillStyle=RUGS[Math.floor(rng()*RUGS.length)];g.fillRect(i*P-2,y0+48,(j-i)*P+4,11);
g.fillStyle='rgba(255,255,255,0.35)';for(var rx=i*P;rx<j*P;rx+=8)g.fillRect(rx,y0+48,3,11);
}
}
for(i=0;i<DECK_SEATS;i++){
cx=(i+0.5)*P+(rng()-0.5)*2.4;
if(!occ[i]){
if(grass)continue;
g.fillStyle=shade(seat,0.98);g.fillRect(cx-7,y0+24,14,25);
g.fillStyle=shade(seat,1.12);g.fillRect(cx-7,y0+24,14,2);
g.fillStyle=shade(seat,0.84);g.fillRect(cx+4,y0+26,3,23);
continue;
}
var r=rng(),dyed=r<0.66,shirt=dyed?null:r<0.78?WHITES[Math.floor(rng()*WHITES.length)]:st.shirts[Math.floor(rng()*st.shirts.length)];
if(dyed)shirt=st.shirts[Math.floor(rng()*st.shirts.length)];
var bw=15+rng()*3,up=rng()<0.05,top=y0+(grass?22:15)+rng()*5-(up?6:0),bot=y0+(grass?57:62);
var skin=DSKINS[Math.floor(rng()*DSKINS.length)],hr=rng(),hair=HAIR[Math.floor(hr*HAIR.length)];
var arms=rng()<0.07,hat=rng()<0.14,hatCol=hat?st.shirts[Math.floor(rng()*st.shirts.length)]:null;
for(var wx= -1;wx<=1;wx++){
var x=cx+wx*W;
if(x< -20||x>W+20)continue;
(function(x){
both(function(c,mask){
if(arms){c.fillStyle=mask?'#000':skin;c.fillRect(x-bw/2-1,top-17,4,19);c.fillRect(x+bw/2-3,top-17,4,19);}
c.fillStyle=mask?(dyed?'#FFF':'#000'):shirt;c.fillRect(x-bw/2,top,bw,bot-top);
c.beginPath();c.arc(x-bw/2+3,top+3,3,0,TAU);c.arc(x+bw/2-3,top+3,3,0,TAU);c.fill();
if(!mask){c.fillStyle='rgba(0,0,0,0.26)';c.fillRect(x+bw/2-4,top+1,4,bot-top-1);}
c.fillStyle=mask?'#000':skin;c.beginPath();c.arc(x,top-5.5,6.2,0,TAU);c.fill();
if(!mask){
c.fillStyle=hair;c.beginPath();c.arc(x,top-7.2,6.4,PI,TAU);c.fill();
if(hat){c.fillStyle=hatCol;c.fillRect(x-6.6,top-13.5,13.2,5);c.fillRect(x-8.5,top-9.5,17,2.2);}
}
});
})(x);
}
}
}

try{
var id=g.getImageData(0,0,cw,ch),md=m.getImageData(0,0,cw,ch),a=id.data,b=md.data;
for(var p=3;p<a.length;p+=4)a[p]=255-(b[p-3]>>1);
g.setTransform(1,0,0,1,0,0);
g.putImageData(id,0,0);
}catch(e){}
return cv;
}

function fenceTexture(){
var S=64,cv=makeCanvas(S,S),g=cv.getContext('2d');
g.clearRect(0,0,S,S);
for(var i=0;i<2;i++){
var x=3+i*32;
g.fillStyle='#F4F2EC';g.beginPath();g.moveTo(x,S);g.lineTo(x,9);g.lineTo(x+10.5,0);g.lineTo(x+21,9);g.lineTo(x+21,S);g.closePath();g.fill();
g.fillStyle='rgba(0,0,0,0.08)';g.fillRect(x+15,9,6,S-9);
}
g.fillStyle='#E9E6DE';g.fillRect(0,20,S,6);g.fillRect(0,50,S,6);
return cv;
}







var SCREEN_CACHE_MAX=12;

function screenBackground(W,H,hot,venueName,ev,day){
var cv=makeCanvas(W,H),g=cv.getContext('2d'),k=W/512,w=512,h=256;
g.setTransform(k,0,0,k,0,0);
if(day&&day.old){

cv._old=true;
g.fillStyle='#173B2A';g.fillRect(0,0,w,h);
g.strokeStyle='#C9A227';g.lineWidth=6;g.strokeRect(5,5,w-10,h-10);
g.fillStyle='#F0E4C6';g.fillRect(12,12,w-24,30);
g.fillStyle='#173B2A';g.font=fontStr(22);g.textAlign='center';g.textBaseline='middle';
var ot=String(day.title||venueName).toUpperCase(),ow=g.measureText(ot).width;
if(ow>w-60)g.font=fontStr(Math.floor(22*(w-60)/ow));
g.fillText(ot,w/2,28);
return cv;
}
var bg=g.createLinearGradient(0,0,0,h);
bg.addColorStop(0,hot?'#1B1140':'#10224A');bg.addColorStop(1,hot?'#07031A':'#050B1C');
g.fillStyle=bg;g.fillRect(0,0,w,h);
if(day&& !ev){

g.fillStyle=day.cols[0];g.fillRect(0,0,w,36);g.fillStyle=day.cols[2]||day.cols[1];g.fillRect(0,34,w,3);
g.fillStyle=day.cols[1];g.font=fontStr(22);g.textAlign='left';g.textBaseline='middle';
var dt=String(day.title||venueName).toUpperCase(),dw=g.measureText(dt).width;
if(dw>w-120)g.font=fontStr(Math.floor(22*(w-120)/dw));
g.fillText(dt,14,19);
g.fillStyle='#C8F03C';g.fillRect(w-86,8,72,21);
g.fillStyle='#0E1210';g.font=fontStr(17);g.textAlign='center';g.fillText('LIVE',w-50,19);
if(hot){star(g,46,h/2+20,24,day.cols[0]);star(g,w-46,h/2+20,24,day.cols[0]);}
return cv;
}
if(hot){
g.save();g.translate(w/2,h/2+14);
for(var r=0;r<16;r++){g.rotate(TAU/16);g.fillStyle=r%2?'rgba(255,79,163,0.22)':'rgba(200,240,60,0.16)';g.beginPath();g.moveTo(0,0);g.lineTo(-40,-300);g.lineTo(40,-300);g.closePath();g.fill();}
g.restore();
star(g,46,h/2+20,24,'#FF4FA3');star(g,w-46,h/2+20,24,'#FF4FA3');
}
if(ev){
var ec=ev.def.cols;
g.fillStyle=ec[0];g.fillRect(0,0,w,36);g.fillStyle=ec[2];g.fillRect(0,34,w,3);
eventLogo(g,ev.def.logo,22,18,13,ec);
g.fillStyle=ec[1];g.font=fontStr(22);g.textAlign='left';g.textBaseline='middle';
var et=ev.title,ew=g.measureText(et).width;
if(ew>w-150)g.font=fontStr(Math.floor(22*(w-150)/ew));
g.fillText(et,42,19);
}else{
g.fillStyle='#B81E2A';g.fillRect(0,0,w,36);
g.fillStyle='#F4ECD8';g.font=fontStr(24);g.textAlign='left';g.textBaseline='middle';g.fillText(venueName,14,19);
}
g.fillStyle='#C8F03C';g.fillRect(w-86,8,72,21);
g.fillStyle='#0E1210';g.font=fontStr(17);g.textAlign='center';g.fillText('LIVE',w-50,19);
return cv;
}

function paintScreen(cv,bgCv,grid,text,hot){
var g=cv.getContext('2d'),k=cv.width/512,W=512,H=256;
g.setTransform(1,0,0,1,0,0);
g.drawImage(bgCv,0,0);
g.setTransform(k,0,0,k,0,0);
g.textAlign='center';g.textBaseline='middle';
var lines=String(text===undefined||text===null?'':text).split('\n').slice(0,3),old= !!bgCv._old;
var areaH=H-56,lh=areaH/Math.max(1,lines.length);
for(var i=0;i<lines.length;i++){
if(!lines[i])continue;
var fs=Math.min(hot?150:96,lh*0.86);
g.font=fontStr(Math.floor(fs));
var tw=g.measureText(lines[i]).width;
if(tw>W-40){fs=Math.floor(fs*(W-40)/tw);g.font=fontStr(fs);}
var cy=44+lh*(i+0.5)+4;
if(!old){g.lineJoin='round';g.lineWidth=hot?12:7;g.strokeStyle='#0E1210';g.strokeText(lines[i],W/2,cy);}
g.fillStyle=old?(i===0&&lines.length>1?'#E8C872':'#F4ECD8'):hot?'#C8F03C':(i===0&&lines.length>1?'#F4ECD8':'#C8F03C');g.fillText(lines[i],W/2,cy);
}
g.setTransform(1,0,0,1,0,0);
if(old)return;
g.fillStyle=grid;g.fillRect(0,0,cv.width,cv.height);
}

function makeScreen(ctx,mat,W,H,venueName,renderer){
var bgs={},cache={},order=[],baseCv=makeCanvas(W,H),grid=null;
function tex(cv){
var t=new THREE.CanvasTexture(cv);
t.encoding=THREE.sRGBEncoding;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.anisotropy=1;

t.premultiplyAlpha=true;t.flipY=false;
return t;
}
var screenEv=null;
var screenDay=null;
function layer(hot){var k=hot?'h':'n';return bgs[k]||(bgs[k]=screenBackground(W,H,hot,venueName,screenEv,screenDay));}
function gridFor(cv){
if(!grid){
var u=Math.max(2,Math.round(W/512*4)),px=Math.max(1,Math.round(u/4)),tile=makeCanvas(u,u),tg=tile.getContext('2d');
tg.fillStyle='rgba(0,0,0,0.3)';tg.fillRect(0,0,u,px);tg.fillRect(0,0,px,u);
grid=cv.getContext('2d').createPattern(tile,'repeat');
}
return grid;
}
var baseTex=ctx.tex(tex(baseCv)),frame=0,paintedAt= -1,queue=[],basePend=false;
function paintBase(){basePend=false;paintScreen(baseCv,layer(false),gridFor(baseCv),S.base,false);paintedAt=frame;}
var S={
base:'',temp:null,current:null,

caption:function(text,hot){
var key=(hot?'1|':'0|')+text,e=cache[key];
if(e){var at=order.indexOf(key);if(at>=0){order.splice(at,1);order.push(key);}return e.tex;}
if(order.length>=SCREEN_CACHE_MAX){
var old=order.shift(),oe=cache[old];
delete cache[old];
if(oe&&oe.tex!==S.current){try{oe.tex.dispose();}catch(x){}}
}
var cv=makeCanvas(W,H);
paintScreen(cv,layer(hot),gridFor(cv),text,hot);
e=cache[key]={cv:cv,text:text,hot:hot,tex:ctx.tex(tex(cv))};
order.push(key);
return e.tex;
},
show:function(text,hot){
var t=hot?S.caption(text,true):baseTex;
if(mat.map!==t){mat.map=t;S.current=t;}
},

setBase:function(text,putUp){
S.base=text;


basePend=true;
if(putUp)S.show(null,false);
},

tick:function(){
frame++;
if(basePend)paintBase();
else if(paintedAt>=0&&frame>paintedAt+1){baseTex.needsUpdate=true;paintedAt= -1;}
if(queue.length&&renderer&&renderer.initTexture){try{renderer.initTexture(queue.shift());}catch(e){queue.length=0;}}
},

prepare:function(text){var t=S.caption(text,true);if(queue.indexOf(t)<0)queue.push(t);},

prime:function(texts){
texts.forEach(function(t){
var x=S.caption(t,true);
try{if(renderer&&renderer.initTexture)renderer.initTexture(x);}catch(e){}
});
if(basePend)paintBase();
try{if(renderer&&renderer.initTexture){baseTex.needsUpdate=true;renderer.initTexture(baseTex);paintedAt= -1;}}catch(e){}
},

redrawAll:function(){
bgs={};
Object.keys(cache).forEach(function(k){var e=cache[k];paintScreen(e.cv,layer(e.hot),gridFor(e.cv),e.text,e.hot);e.tex.needsUpdate=true;});
paintBase();
},

setEvent:function(ev){screenEv=ev||null;S.redrawAll();},

setDay:function(d){
var key=d?JSON.stringify(d):'',was=screenDay?JSON.stringify(screenDay):'';
if(key===was)return;
screenDay=d||null;S.redrawAll();
}
};
return S;
}


var STUMP_R=P.STUMP_RADIUS*1.2;
var STUMP_HL=P.STUMP_HEIGHT/2;
var SPIKE=0.09;
var BAIL_Y=P.STUMP_HEIGHT+0.007;
var GRAV=Cfg.GRAVITY;
var _v1=new THREE.Vector3(),_v2=new THREE.Vector3(),_v3=new THREE.Vector3();
var _m4=new THREE.Matrix4(),_one=new THREE.Vector3(1,1,1),_zero3=new THREE.Vector3(0,0,0),_up=new THREE.Vector3(0,1,0);

function stumpGeometry(){
var B=new Batch();
var cream=COLS.stump,navy='#14264A',red=COLS.ballRed;
B.cyl(0,-STUMP_HL-SPIKE,0,0.003,STUMP_R*0.85,SPIKE,10,'#CDBE98',false,false,true);
var y= -STUMP_HL,parts=[[0.47,cream],[0.035,navy],[0.05,cream],[0.035,red],[P.STUMP_HEIGHT-0.47-0.07-0.014,cream]];
for(var i=0;i<parts.length;i++){B.cyl(0,y,0,STUMP_R,STUMP_R,parts[i][0],12,parts[i][1],false,false,true);y+=parts[i][0];}
B.cyl(0,y,0,STUMP_R,STUMP_R*0.72,0.014,12,cream,true,false,true);
return B.build();
}



var PINK_WOOD='#F28CB8';
function tintStumpGeo(geo,pink){
var a=geo&&geo.attributes?geo.attributes.color:null;
if(!a|| !a.array)return;
var base=geo.userData.cream||(geo.userData.cream=new Float32Array(a.array)),arr=a.array;
var P=new THREE.Color(PINK_WOOD).convertSRGBToLinear();
for(var i=0;i<arr.length;i+=3){
var r=base[i],g=base[i+1],b=base[i+2];
if(pink&&r>0.45&&g>0.35&&b>0.2){
var k=Math.max(0.8,Math.min(1.1,g/0.79));
arr[i]=P.r*k;arr[i+1]=P.g*k;arr[i+2]=P.b*k;
}else{arr[i]=r;arr[i+1]=g;arr[i+2]=b;}
}
a.needsUpdate=true;
}
function bailGeometry(){
var B=new Batch();
B.push(new THREE.Matrix4().makeRotationZ(-PI/2));
var cream=COLS.stump;
B.cyl(0,-0.055,0,0.0045,0.0045,0.02,8,cream,false,true,true);
B.cyl(0,-0.035,0,0.0075,0.0075,0.007,8,cream,false,true,true);
B.cyl(0,-0.028,0,0.0095,0.0095,0.056,10,cream,false,false,true);
B.cyl(0,0.028,0,0.0075,0.0075,0.007,8,cream,true,false,true);
B.cyl(0,0.035,0,0.0045,0.0045,0.02,8,cream,true,false,true);
B.pop();
return B.build();
}

function makeBody(kind,mesh,index,x){
var st=kind==='stump';
var L=st?P.STUMP_HEIGHT+SPIKE:0.11;
return{
kind:kind,mesh:mesh,index:index,x:x,
pos:new THREE.Vector3(),q:new THREE.Quaternion(),v:new THREE.Vector3(),w:new THREE.Vector3(),
invI:1/(L*L/12+(st?STUMP_R*STUMP_R:0.0001)/4),
rest:st?0.32:0.42,mu:st?0.55:0.45,
contacts:st?[{p:new THREE.Vector3(0,STUMP_HL,0),r:STUMP_R},{p:new THREE.Vector3(0,-STUMP_HL,0),r:STUMP_R},
{p:new THREE.Vector3(0,-STUMP_HL-SPIKE,0),r:0.004,spike:true}]
:[{p:new THREE.Vector3(0.05,0,0),r:0.0055},{p:new THREE.Vector3(-0.05,0,0),r:0.0055},{p:new THREE.Vector3(0,0,0),r:0.0095}],
free:false,sleeping:true,still:0,spikeFree:false,
tiltAxis:new THREE.Vector3(1,0,0),tilt:0,tiltV:0,tiltRest:0
};
}


function StumpSet(end,shared,opts){
this.end=end;
this.z=end==='bowler'?P.BOWLER_STUMPS_Z:P.STRIKER_STUMPS_Z;
this.group=new THREE.Group();
this.group.name='Stumps:'+end;
this.group.position.set(0,0,this.z);
this.bailMat=shared.bailMat.clone();


var pair=shared.pair||null;
this._pair=pair;
this.stumpBase=pair?(end==='bowler'?3:0):0;
this._vis=true;
this.stumpMesh=pair?pair.mesh:new THREE.InstancedMesh(shared.stumpGeo,shared.stumpMat,3);
this.bailMesh=new THREE.InstancedMesh(shared.bailGeo,this.bailMat,2);
var self=this;
(pair?[this.bailMesh]:[this.stumpMesh,this.bailMesh]).forEach(function(m){
m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
m.castShadow= !!opts.shadows;m.receiveShadow=false;m.frustumCulled=false;
self.group.add(m);
});
if(!pair)this.stumpMesh.name='stumps';
this.bailMesh.name='bails';
this.zing= !!opts.zing;
this.rng=U.makeRng((opts.seed||7)+(end==='bowler'?101:0));
this.bodies=[];
for(var i=0;i<3;i++)this.bodies.push(makeBody('stump',this.stumpMesh,this.stumpBase+i,(i-1)*P.STUMP_SPACING));
for(i=0;i<2;i++)this.bodies.push(makeBody('bail',this.bailMesh,i,(i-0.5)*P.STUMP_SPACING));
this.down=false;this.active=false;this.t=0;this._manual=false;
this.reset();
}
StumpSet.prototype.reset=function(){
for(var i=0;i<this.bodies.length;i++){
var b=this.bodies[i];
b.free=false;b.sleeping=true;b.still=0;b.spikeFree=false;
b.v.set(0,0,0);b.w.set(0,0,0);b.q.identity();
b.tilt=0;b.tiltV=0;b.tiltRest=0;
if(b.kind==='stump')b.pos.set(b.x,STUMP_HL,0);else b.pos.set(b.x,BAIL_Y,0);
}
this.down=false;this.active=false;this.t=0;
this.bailMat.emissive.setRGB(0,0,0);
this._write();
};
StumpSet.prototype.isDown=function(){return this.down;};


StumpSet.prototype.shatter=function(dir,power,opts){
opts=opts||{};
if(this.down&& !opts.force)return;
var rng=this.rng;
var d=_v1.set(dir?dir.x||0:0,0,dir?dir.z||0:0);
if(d.lengthSq()<1e-6)d.set(0,0,this.z>=0?1: -1);
d.normalize();
var dx=d.x,dz=d.z;
var side=new THREE.Vector3(-dz,0,dx);
var axis=new THREE.Vector3().crossVectors(_up,d).normalize();
var p=clamp(power===undefined||power===null?0.85: +power||0,0.05,1.5);
var hitX=opts.hitX!==undefined?clamp(+opts.hitX||0,-0.2,0.2):(rng()-0.5)*0.12;
this.down=true;this.active=true;this.t=0;
for(var i=0;i<this.bodies.length;i++){
var b=this.bodies[i];
b.sleeping=false;b.still=0;
var wgt=Math.exp(-Math.pow((b.x-hitX)/0.13,2));
if(b.kind==='bail'){
b.free=true;
var sp=(1.2+4.2*p)*(0.75+rng()*0.5);
b.v.copy(d).multiplyScalar(sp)
.addScaledVector(_up,(1.8+3.8*p)*(0.8+rng()*0.45))
.addScaledVector(side,(b.x-hitX)*14*p+(rng()-0.5)*2.2*(0.5+p));
b.w.set(rng()-0.5,rng()-0.5,rng()-0.5).normalize().multiplyScalar(14+38*p*(0.6+rng()*0.6));
b.pos.y+=0.002;
continue;
}
if(p<0.28||wgt<0.3){

b.free=false;
b.tiltAxis.copy(axis).addScaledVector(d,(rng()-0.5)*0.3).normalize();
b.tilt=0;
b.tiltV=(1.2+9*p)*Math.max(wgt,0.18)*(0.7+rng()*0.6);
b.tiltRest=Math.min(0.42,p*Math.max(wgt,0.12)*(0.35+rng()*0.5));
}else{
b.free=true;b.spikeFree=false;
var k=p*wgt;
b.v.copy(d).multiplyScalar(0.9+3.8*k*(0.8+rng()*0.4))
.addScaledVector(_up,1.1+2.6*k*(0.75+rng()*0.5))
.addScaledVector(side,(b.x-hitX)*11*p+(rng()-0.5)*1.0);
b.w.copy(axis).multiplyScalar(8+17*k*(0.8+rng()*0.4))
.addScaledVector(d,(rng()-0.5)*6).addScaledVector(_up,(rng()-0.5)*8);
}
}
};
StumpSet.prototype.update=function(dt){this._manual=true;this._advance(dt);};
StumpSet.prototype._advance=function(dt){
if(!(dt>0))return;
if(dt>0.1)dt=0.1;
if(this.down){
this.t+=dt;
if(this.zing){
var f=this.t<3.2?(Math.sin(this.t*22)>0?1:0.12):0.55;
this.bailMat.emissive.setRGB(0.95*f,0.06*f,0.05*f);
}
}
if(!this.active)return;
var n=Math.max(1,Math.ceil(dt/(1/240))),h=dt/n,awake=false,i,s;
for(s=0;s<n;s++){
for(i=0;i<this.bodies.length;i++){
var b=this.bodies[i];
if(b.sleeping)continue;
if(b.free)this._stepFree(b,h);else this._stepPinned(b,h);
}
}
for(i=0;i<this.bodies.length;i++)if(!this.bodies[i].sleeping)awake=true;
if(this.t>8){for(i=0;i<this.bodies.length;i++)this.bodies[i].sleeping=true;awake=false;}
this._write();
this.active=awake;
};
StumpSet.prototype._stepPinned=function(b,h){
var acc= -190*(b.tilt-b.tiltRest)-7.5*b.tiltV;
b.tiltV+=acc*h;b.tilt+=b.tiltV*h;
b.q.setFromAxisAngle(b.tiltAxis,b.tilt);
b.pos.set(0,STUMP_HL,0).applyQuaternion(b.q);b.pos.x+=b.x;
if(Math.abs(b.tiltV)<0.01&&Math.abs(b.tilt-b.tiltRest)<0.002)b.sleeping=true;
};
StumpSet.prototype._stepFree=function(b,h){
b.v.y-=GRAV*h;
b.v.multiplyScalar(1-0.03*h);
b.pos.addScaledVector(b.v,h);
var q=b.q,hx=b.w.x*h*0.5,hy=b.w.y*h*0.5,hz=b.w.z*h*0.5;
var qx=q.x,qy=q.y,qz=q.z,qw=q.w;
q.set(qx+hx*qw+hy*qz-hz*qy,qy+hy*qw+hz*qx-hx*qz,qz+hz*qw+hx*qy-hy*qx,qw-hx*qx-hy*qy-hz*qz).normalize();
var touched=false;
for(var c=0;c<b.contacts.length;c++){
var ct=b.contacts[c];
var o=_v1.copy(ct.p).applyQuaternion(q);
var cy=b.pos.y+o.y;
if(ct.spike&& !b.spikeFree){if(cy>0.01)b.spikeFree=true;else continue;}
var pen=ct.r-cy;
if(pen<=0)continue;
touched=true;
var rc=o;rc.y-=ct.r;
var vc=_v2.crossVectors(b.w,rc).add(b.v);
if(vc.y<0){
var e=vc.y< -0.9?b.rest:0;
var rnx= -rc.z,rnz=rc.x;
var kN=1+b.invI*(rnx*rnx+rnz*rnz);
var jn= -(1+e)*vc.y/kN;
b.v.y+=jn;
b.w.x+=b.invI*jn*rnx;b.w.z+=b.invI*jn*rnz;
vc=_v2.crossVectors(b.w,rc).add(b.v);
var vtx=vc.x,vtz=vc.z,vtl=Math.sqrt(vtx*vtx+vtz*vtz);
if(vtl>1e-4){
var tx=vtx/vtl,tz=vtz/vtl;
var rt=_v3.set(tx,0,tz);rt.crossVectors(rc,rt);
var kT=1+b.invI*rt.lengthSq();
var jt=Math.min(vtl/kT,b.mu*jn);
b.v.x-=tx*jt;b.v.z-=tz*jt;
b.w.addScaledVector(rt,-b.invI*jt);
}
}
b.pos.y+=pen;
}
if(touched){
b.w.multiplyScalar(1-3.2*h);
b.v.x*=1-2.6*h;b.v.z*=1-2.6*h;
if(b.v.lengthSq()<0.004&&b.w.lengthSq()<0.3){b.still+=h;if(b.still>0.25){b.sleeping=true;b.v.set(0,0,0);b.w.set(0,0,0);}}
else b.still=0;
}else b.still=0;
};
StumpSet.prototype._write=function(){

var pair=this._pair,shown=this._vis= !!this.group.visible;
for(var i=0;i<this.bodies.length;i++){
var b=this.bodies[i],inPair=pair&&b.mesh===pair.mesh;
_m4.compose(b.pos,b.q,inPair&& !shown?_zero3:_one);
if(inPair)_m4.elements[14]+=this.z;
b.mesh.setMatrixAt(b.index,_m4);
}
this.stumpMesh.instanceMatrix.needsUpdate=true;
this.bailMesh.instanceMatrix.needsUpdate=true;
};

StumpSet.prototype._syncVis=function(){if(this._pair&&this._vis!== !!this.group.visible)this._write();};



function personGeometry(lite){
var B=new Batch({aux:true});
B.aux=4;B.box(-0.19,0.28,0.02,0.19,0.46,0.46,'#FFFFFF','bnwe');
B.aux=0;B.box(-0.21,0.40,-0.13,0.21,1.02,0.13,'#FFFFFF','bn');
B.aux=1;B.box(-0.155,1.02,-0.14,0.155,1.27,0.15,'#FFFFFF','bnt');
B.aux=3;B.box(-0.165,1.27,-0.15,0.165,1.41,0.165,'#FFFFFF','bnwe');
B.aux=2;B.box(0.21,0.56,-0.06,0.31,0.98,0.06,'#FFFFFF','nwtb');
B.box(-0.31,0.56,-0.06,-0.21,0.98,0.06,'#FFFFFF','netb');
if(lite)return B.build();

B.aux=3;
[-1,1].forEach(function(sg){
B.quad([sg>0?0.012: -0.14,1.214,0.154],[sg>0?0.14: -0.012,sg>0?1.224:1.244,0.154],[sg>0?0.14: -0.012,sg>0?1.262:1.282,0.154],[sg>0?0.012: -0.14,1.252,0.154],'#8A8A8A');
});
B.aux=5;
[-1,1].forEach(function(sg){
B.quad([sg>0?0.018: -0.128,1.125,0.153],[sg>0?0.128: -0.018,1.125,0.153],[sg>0?0.128: -0.018,1.205,0.153],[sg>0?0.018: -0.128,1.205,0.153],'#FFFFFF');
B.quad([sg*0.058-0.017,1.135,0.156],[sg*0.058+0.017,1.135,0.156],[sg*0.058+0.017,1.168,0.156],[sg*0.058-0.017,1.168,0.156],'#101010');
});
return B.build();
}


var TRIM='#F4F1EA',GLASS='#3A5064',FOUND='#9A968E',DOOR='#6B3F2E',BRICK='#8E4B3A';



var SEG7={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'};


function paintDigits(B,str,x,y,z,h,col,seed){
var w=h*0.56,t=h*0.15,gap=h*0.16,s=String(str),i,k;
var R={a:[t*0.5,h-t,w-t*0.5,h],d:[t*0.5,0,w-t*0.5,t],g:[t*0.5,h/2-t/2,w-t*0.5,h/2+t/2],
f:[0,h/2,t,h-t*0.3],e:[0,t*0.3,t,h/2],b:[w-t,h/2,w,h-t*0.3],c:[w-t,t*0.3,w,h/2]};
for(i=0;i<s.length;i++){
var segs=SEG7[s.charAt(i)]||'',lean=(propHash(i,seed,11)-0.5)*h*0.06;
for(k=0;k<segs.length;k++){
var r=R[segs.charAt(k)],wob=(propHash(i*7+k,seed,12)-0.5)*t*0.5,x0=x+r[0],x1=x+r[2];
var l0=lean*r[1]/h,l1=lean*r[3]/h;
B.quad([x0+l0,y+r[1]+wob,z],[x1+l0,y+r[1]-wob,z],[x1+l1,y+r[3]-wob,z],[x0+l1,y+r[3]+wob,z],col);
}
x+=w+gap;
}
return x-gap;
}

function paintWord(B,n,x,y,z,h,col,seed){
var t=h*0.2,step=h*0.62;
for(var i=0;i<n;i++){
var q=propHash(i,seed,13),x0=x+i*step;
B.quad([x0,y,z],[x0+t,y,z],[x0+t,y+h,z],[x0,y+h,z],col);
if(q<0.7){var yy=q<0.35?y+h-t:q<0.55?y+h/2-t/2:y;B.quad([x0,yy,z],[x0+step*0.8,yy,z],[x0+step*0.8,yy+t,z],[x0,yy+t,z],col);}
}
return x+n*step;
}





function scorerHut(B,o){
var w=o.w||6,d=o.d||3,h=o.h||3,hw=w/2,hd=d/2,wall=o.wall||'#EDE6D2',roof=o.roof||'#2F5B45';
var trim=o.trim||'#F7F3E8',board=o.board||'#1B1E22',paint=o.paint||'#F4F1E6',sd=o.seed||1;
B.box(-hw-0.1,-0.6,-hd-0.1,hw+0.1,0.25,hd+0.1,'#8E8678','b');
B.box(-hw,0.25,-hd,hw,h,hd,wall,'b');
for(var p=0;p<6;p++)B.box(-hw-0.02,0.5+p*(h-0.6)/6,-hd-0.02,hw+0.02,0.55+p*(h-0.6)/6,-hd+0.02,shade(wall,0.86),'bt');
B.slab([-hw-0.3,h+0.05,hd+0.55],[hw+0.3,h+0.05,hd+0.55],[hw+0.3,h+0.75,-hd-0.35],[-hw-0.3,h+0.75,-hd-0.35],0.12,roof,trim);
B.triH([hw,h,hd],[hw,h,-hd],[hw,h+0.62,-hd],wall,[1,0,0]);B.triH([-hw,h,-hd],[-hw,h,hd],[-hw,h+0.62,-hd],wall,[-1,0,0]);
var by0=0.75,by1=h-0.2,bz=hd+0.06;
B.box(-hw+0.25,by0,hd,hw-0.25,by1,bz,board,'b');
B.box(-hw+0.15,by0-0.1,hd,hw-0.15,by0,bz+0.04,trim,'b');B.box(-hw+0.15,by1,hd,hw-0.15,by1+0.1,bz+0.04,trim,'b');
var sc=o.score||[147,6,32],dh=(by1-by0)*0.44,lh=(by1-by0)*0.1,ly=by1-lh-0.14,dy=by0+0.2,z=bz+0.01;
var cols=[[-hw+0.45,5,String(sc[0])],[-hw+w*0.5,4,String(sc[1])],[-hw+w*0.7,5,String(sc[2])]];
cols.forEach(function(c,k){
paintWord(B,c[1],c[0],ly,z,lh,paint,sd*5+k);
paintDigits(B,c[2],c[0],dy,z,dh,paint,sd*3+k);
});
B.window(hw,1.75,0.2,1.3,0.8,PI/2,trim,'#2A3440');
B.box(hw,1.28,-0.5,hw+0.4,1.36,0.9,trim,'');
}

function groundShed(B,w,d,h,wall,roof){
var hw=w/2,hd=d/2;
B.box(-hw,0,-hd,hw,h,hd,wall,'b');
for(var k=0;k<Math.round(w/0.45);k++){var x= -hw+0.22+k*0.45;if(Math.abs(x)>1.05)B.box(x-0.05,0.05,hd,x+0.05,h-0.05,hd+0.04,shade(wall,0.84),'bt');}
B.slab([-hw-0.3,h-0.05,hd+0.4],[hw+0.3,h-0.05,hd+0.4],[hw+0.3,h+0.6,0],[-hw-0.3,h+0.6,0],0.08,roof,shade(roof,0.8));
B.slab([hw+0.3,h-0.05,-hd-0.4],[-hw-0.3,h-0.05,-hd-0.4],[-hw-0.3,h+0.6,0],[hw+0.3,h+0.6,0],0.08,roof,shade(roof,0.8));
B.tri([hw,h,hd],[hw,h,-hd],[hw,h+0.55,0],wall);B.tri([-hw,h,-hd],[-hw,h,hd],[-hw,h+0.55,0],wall);
B.panel(-0.48,h*0.42,hd,0.92,h*0.8,0,shade(wall,0.7),0.05);B.panel(0.48,h*0.42,hd,0.92,h*0.8,0,shade(wall,0.74),0.05);
B.box(-0.08,h*0.38,hd+0.05,0.08,h*0.46,hd+0.12,'#2A2A2A','');
}

function heavyRoller(B,col){
B.push(new THREE.Matrix4().makeRotationZ(PI/2));
B.cyl(0.75,-1.1,0,0.75,0.75,2.2,10,'#3A4044',true,true);
B.pop();
col=col||'#2F5B45';
B.beam([-1.05,0.75,0],[-0.25,1.3,1.8],0.09,col);B.beam([1.05,0.75,0],[0.25,1.3,1.8],0.09,col);
B.beam([-0.6,1.3,1.8],[0.6,1.3,1.8],0.11,col);
B.box(-1.2,0.55,-0.12,-1.1,0.95,0.12,col,'');B.box(1.1,0.55,-0.12,1.2,0.95,0.12,col,'');
}

function parkedCar(B,col){
B.box(-2.0,0.32,-0.84,2.0,0.92,0.84,col,'b');
B.box(-1.05,0.92,-0.74,0.85,1.48,0.74,col,'b');
var G='#2C3946';
B.panel(-0.1,1.2,0.74,1.6,0.42,0,G,0.01);B.panel(-0.1,1.2,-0.74,1.6,0.42,PI,G,0.01);
B.panel(0.85,1.2,0,1.3,0.42,PI/2,G,0.01);B.panel(-1.05,1.2,0,1.3,0.4,-PI/2,G,0.01);
B.panel(2.0,0.62,0.55,0.22,0.14,PI/2,'#F4F1E6',0.01);B.panel(2.0,0.62,-0.55,0.22,0.14,PI/2,'#F4F1E6',0.01);
[[-1.3,0.8],[1.3,0.8],[-1.3,-0.8],[1.3,-0.8]].forEach(function(wq){
B.push(new THREE.Matrix4().makeTranslation(wq[0],0.33,wq[1]).multiply(new THREE.Matrix4().makeRotationX(wq[1]>0?PI/2: -PI/2)));
B.cyl(0,-0.11,0,0.33,0.33,0.22,6,'#1E2022',true,false);
B.pop();
});
}

function woodpile(B,w){
w=w||2.4;
B.box(-w/2,0,-0.45,w/2,1.3,0.45,'#6E4E36','b');
for(var r=0;r<3;r++)for(var c=0;c<Math.round(w/0.36);c++){
var x= -w/2+0.2+c*0.36+(r%2)*0.12,y=0.22+r*0.4;
if(x>w/2-0.15)continue;
B.panel(x,y,0.45,0.3,0.3,0,propHash(c,r,14)<0.5?'#C9A47A':'#B08A60',0.02);
}
B.slab([-w/2-0.2,1.55,0.7],[w/2+0.2,1.55,0.7],[w/2+0.2,1.85,-0.6],[-w/2-0.2,1.85,-0.6],0.06,'#5A4A3A','#4A3C30');
}

function bench(B,w,col){
col=col||'#6B4A32';
B.box(-w/2,0.42,-0.2,w/2,0.48,0.22,col,'');
B.box(-w/2,0.6,-0.26,w/2,0.92,-0.2,col,'');
[-w/2+0.15,w/2-0.15].forEach(function(x){B.box(x-0.05,0,-0.18,x+0.05,0.42,0.18,'#3A3A3A','b');B.box(x-0.05,0.42,-0.26,x+0.05,0.92,-0.2,'#3A3A3A','b');});
}
var BITS={digits:paintDigits,word:paintWord,scorerHut:scorerHut,shed:groundShed,roller:heavyRoller,car:parkedCar,woodpile:woodpile,bench:bench};


function gutter(B,x0,x1,y,z,pipeX,wallZ,col){
B.aux=0;
B.box(x0,y-0.16,z,x1,y,z+0.18,col||'#E4E0D6','');
B.box(pipeX-0.07,0.25,wallZ,pipeX+0.07,y-0.1,wallZ+0.14,col||'#E4E0D6','bt');
B.box(pipeX-0.07,y-0.16,wallZ,pipeX+0.07,y-0.04,z+0.05,col||'#E4E0D6','b');
}

function leanTo(B,x0,x1,z0,z1,h,roofCol,doorCol){
B.aux=1;B.box(x0,0,z0,x1,h,z1,'#F2F0EA','bt');
B.aux=2;B.slab([x0-0.1,h+0.75,z1+0.35],[x1+0.35,h-0.1,z1+0.35],[x1+0.35,h-0.1,z0-0.35],[x0-0.1,h+0.75,z0-0.35],0.12,roofCol,'#EDEAE2');
B.aux=1;B.triH([x0,h,z1],[x1,h,z1],[x0,h+0.7,z1],'#F2F0EA',[0,0,1]);
B.triH([x0,h,z0],[x0,h+0.7,z0],[x1,h,z0],'#F2F0EA',[0,0,-1]);
B.aux=0;B.panel((x0+x1)/2,1.05,z1,Math.min(2.4,(x1-x0)*0.7),2.0,0,doorCol||'#7A8288',0.02);
}
function houseA(v){
v=v||0;
var B=new Batch({aux:true,jitter:0.05});
B.aux=0;B.box(-4.65,0,-4.05,4.65,0.45,4.05,FOUND,'b');
B.aux=1;B.box(-4.5,0.45,-3.9,4.5,3.4,3.9,'#FFFFFF','bt');
B.tri([4.5,3.4,3.9],[4.5,3.4,-3.9],[4.5,5.55,0],'#FFFFFF');
B.tri([-4.5,3.4,-3.9],[-4.5,3.4,3.9],[-4.5,5.55,0],'#FFFFFF');
B.aux=2;
B.slab([-4.95,3.2,4.35],[4.95,3.2,4.35],[4.95,5.72,0],[-4.95,5.72,0],0.16,'#5B4F4A','#EDEAE2');
B.slab([4.95,3.2,-4.35],[-4.95,3.2,-4.35],[-4.95,5.72,0],[4.95,5.72,0],0.16,'#5B4F4A','#EDEAE2');
B.aux=0;
if(v!==1){
B.box(-2.3,0,3.9,2.3,0.42,5.9,'#B9AFA0','b');
B.box(-0.8,0,5.9,0.8,0.22,6.35,'#A39A8C','b');
[-2.15,-0.95,0.95,2.15].forEach(function(x){B.box(x-0.09,0.42,5.62,x+0.09,2.95,5.8,TRIM,'bt');});
B.aux=2;B.slab([-2.55,2.95,6.15],[2.55,2.95,6.15],[2.55,3.45,3.9],[-2.55,3.45,3.9],0.12,'#5B4F4A',TRIM);
B.aux=0;
}else{
B.box(-0.8,0,3.9,0.8,0.3,4.6,'#A39A8C','b');
leanTo(B,4.5,8.2,-3.2,2.6,2.7,'#5B4F4A','#8C949A');
B.aux=0;B.box(4.5,0,2.6,8.2,0.08,5.6,'#8E8A84','b');
}
B.panel(0,1.55,3.9,1.0,2.1,0,DOOR,0.02);
B.window(-3.3,2.0,3.9,1.2,1.1,0,TRIM,GLASS);B.window(3.3,2.0,3.9,1.2,1.1,0,TRIM,GLASS);
[-1.7,1.7].forEach(function(z){if(v!==1||z<0)B.window(4.5,2.0,z,1.1,1.0,PI/2,TRIM,GLASS);B.window(-4.5,2.0,z,1.1,1.0,-PI/2,TRIM,GLASS);});
if(v===2){
B.aux=1;B.box(-1.1,3.6,1.0,1.1,4.95,2.6,'#FFFFFF','bt');
B.tri([-1.1,4.95,2.6],[1.1,4.95,2.6],[0,5.45,2.6],'#FFFFFF');
B.aux=2;B.slab([-1.35,4.82,2.8],[0,5.5,2.8],[0,5.5,0.4],[-1.35,4.82,0.4],0.1,'#5B4F4A','#EDEAE2');
B.slab([0,5.5,2.8],[1.35,4.82,2.8],[1.35,4.82,0.4],[0,5.5,0.4],0.1,'#5B4F4A','#EDEAE2');
B.aux=0;B.window(0,4.58,2.6,0.7,0.5,0,TRIM,GLASS);
}
gutter(B,-4.7,4.7,3.1,4.22,-4.3,3.9);
B.box(2.6,4.0,-1.9,3.3,6.4,-1.2,BRICK,'b');
if(v!==2)B.box(2.5,6.4,-2.0,3.4,6.55,-1.1,'#6E3A2C','b');
return B.build();
}
function houseB(v){
v=v||0;
var B=new Batch({aux:true,jitter:0.05});
B.aux=0;B.box(-3.95,0,-4.65,3.95,0.5,4.65,FOUND,'b');
B.aux=1;B.box(-3.8,0.5,-4.5,3.8,6.3,4.5,'#FFFFFF','bt');
B.tri([-3.8,6.3,4.5],[3.8,6.3,4.5],[0,8.65,4.5],'#FFFFFF');
B.tri([3.8,6.3,-4.5],[-3.8,6.3,-4.5],[0,8.65,-4.5],'#FFFFFF');
B.aux=2;
B.slab([4.2,6.05,4.9],[4.2,6.05,-4.9],[0,8.82,-4.9],[0,8.82,4.9],0.16,'#4B4E57','#EDEAE2');
B.slab([-4.2,6.05,-4.9],[-4.2,6.05,4.9],[0,8.82,4.9],[0,8.82,-4.9],0.16,'#4B4E57','#EDEAE2');
B.aux=0;
if(v!==2){
B.box(-3.8,0,4.5,3.8,0.45,6.6,'#B9AFA0','b');
[-3.6,-1.2,1.2,3.6].forEach(function(x){B.box(x-0.09,0.45,6.35,x+0.09,3.2,6.52,TRIM,'bt');});
B.aux=2;B.slab([-4.0,3.15,6.85],[4.0,3.15,6.85],[4.0,3.6,4.5],[-4.0,3.6,4.5],0.12,'#4B4E57',TRIM);
B.aux=0;
B.window(1.5,2.1,4.5,1.7,1.2,0,TRIM,GLASS);
}else{
B.aux=1;B.box(0.2,0.5,4.5,3.0,2.9,5.5,'#FFFFFF','b');
B.aux=2;B.slab([0.0,2.9,5.75],[3.2,2.9,5.75],[3.2,3.4,4.5],[0.0,3.4,4.5],0.1,'#4B4E57',TRIM);
B.aux=0;B.window(1.6,1.75,5.5,2.0,1.1,0,TRIM,GLASS);
B.box(-3.1,0,4.5,-1.7,0.28,5.2,'#A39A8C','b');
}
B.panel(-2.4,1.6,4.5,0.95,2.1,0,DOOR,0.02);
B.window(-1.8,4.7,4.5,1.0,1.2,0,TRIM,GLASS);B.window(1.8,4.7,4.5,1.0,1.2,0,TRIM,GLASS);
B.window(0,7.25,4.5,0.75,0.8,0,TRIM,GLASS);
[-2.1,2.1].forEach(function(z){
if(v!==1)B.window(3.8,2.1,z,1.0,1.1,PI/2,TRIM,GLASS);
B.window(-3.8,2.1,z,1.0,1.1,-PI/2,TRIM,GLASS);
B.window(3.8,4.7,z,1.0,1.1,PI/2,TRIM,GLASS);B.window(-3.8,4.7,z,1.0,1.1,-PI/2,TRIM,GLASS);
});
if(v===1){
B.aux=1;B.box(3.8,0,-3.6,7.4,3.1,2.2,'#FFFFFF','bt');
B.aux=0;B.box(3.7,3.1,-3.7,7.55,3.32,2.35,'#EDEAE2','b');B.box(3.9,3.3,-3.5,7.3,3.36,2.1,'#5E6166','bnswe');
B.window(5.6,1.8,2.2,1.5,1.0,0,TRIM,GLASS);B.panel(7.4,1.1,-1.2,0.9,2.0,PI/2,DOOR,0.02);
}else B.box(-2.6,6.6,-2.5,-1.9,9.4,-1.8,BRICK,'b');
B.aux=0;B.box(-4.2,5.94,4.5,-3.8,6.08,4.66,'#E4E0D6','');
B.box(-3.94,0.5,4.5,-3.8,6.0,4.64,'#E4E0D6','bt');
B.box(-4.25,5.92,-4.9,-4.05,6.08,4.9,'#E4E0D6','');
return B.build();
}
function houseC(v){
v=v||0;
var B=new Batch({aux:true,jitter:0.05});
B.aux=1;B.box(-5,0,-4,5,6.6,4,'#FFFFFF','bt');
B.aux=0;
B.box(-5.08,0,-4.08,5.08,0.55,4.08,'#6E6862','bt');
if(v!==2){
B.box(-5.25,6.6,-4.25,5.25,7.0,4.25,'#EDEAE2','b');
B.box(-4.9,6.95,-3.9,4.9,7.06,3.9,'#5E6166','bnswe');
}else{
B.box(-5.15,6.6,-4.15,5.15,6.8,4.15,'#EDEAE2','b');
B.aux=2;
B.slab([-5.4,6.75,4.4],[5.4,6.75,4.4],[5.4,9.0,0],[-5.4,9.0,0],0.16,'#59606A','#EDEAE2');
B.slab([5.4,6.75,-4.4],[-5.4,6.75,-4.4],[-5.4,9.0,0],[5.4,9.0,0],0.16,'#59606A','#EDEAE2');
B.aux=1;B.tri([5,6.8,4],[5,6.8,-4],[5,8.9,0],'#FFFFFF');B.tri([-5,6.8,-4],[-5,6.8,4],[-5,8.9,0],'#FFFFFF');
B.aux=0;
[-4.3,4.3].forEach(function(x){B.box(x-0.45,7.2,-0.5,x+0.45,9.9,0.4,'#7E4434','b');B.box(x-0.55,9.9,-0.6,x+0.55,10.05,0.5,'#6A372A','b');});
}
B.box(-5.08,3.3,-4.08,5.08,3.5,4.08,'#EDEAE2','bt');
if(v===1){
B.window(-1.2,1.75,4,5.6,1.8,0,'#2F4A3A','#4A6276');
for(var st=0;st<7;st++){
var ax0= -4.3+st*6.2/7,ax1=ax0+6.2/7;
B.quadH([ax0,3.05,4.02],[ax1,3.05,4.02],[ax1,2.55,5.3],[ax0,2.55,5.3],st%2?'#F4F1EA':'#2F6E5E',[0,1,1]);
}
B.panel(3.5,1.55,4,1.1,2.2,0,'#2F4A3A',0.03);
B.box(2.95,0,4.0,4.05,0.3,4.7,'#A39A8C','b');
}else{
[-3.3,3.3].forEach(function(x){B.window(x,1.95,4,1.3,1.6,0,TRIM,GLASS);});
B.panel(0,1.55,4,1.2,2.2,0,v===2?'#6B2F2A':'#2F4A3A',0.03);
B.box(-1.1,2.9,4.0,1.1,3.05,4.9,TRIM,'');
B.box(-0.9,0,4.0,0.9,0.3,4.8,'#A39A8C','b');
}
[-3.3,0,3.3].forEach(function(x){B.window(x,4.95,4,1.3,1.6,0,TRIM,GLASS);});
[-2.0,2.0].forEach(function(z){
B.window(5,1.95,z,1.1,1.5,PI/2,TRIM,GLASS);B.window(-5,1.95,z,1.1,1.5,-PI/2,TRIM,GLASS);
B.window(5,4.95,z,1.1,1.5,PI/2,TRIM,GLASS);if(v!==1||z>0)B.window(-5,4.95,z,1.1,1.5,-PI/2,TRIM,GLASS);
});
if(v===0)B.box(1.4,7.06,-2.2,3.0,7.9,-0.9,'#B8BCC2','b');
else if(v===1){B.cyl(-2.6,7.06,-1.5,0.9,0.9,1.7,8,'#8A9099',true,false);B.box(2.2,7.06,1.0,3.4,7.7,2.0,'#B8BCC2','b');}
B.box(4.98,0.4,3.75,5.12,6.6,3.9,'#5E6166','bt');
return B.build();
}
function treeOak(){
var B=new Batch({aux:true,jitter:0.16});
B.aux=0;B.cyl(0,0,0,0.3,0.2,3.4,6,'#6B4A33',false,false);
B.aux=1;
var ico=new THREE.IcosahedronGeometry(1,0);
var blobs=[[0,4.7,0,2.5,0.85],[1.35,4.1,0.6,1.8,0.85],[-1.2,4.2,-0.5,1.9,0.85],[0.2,5.9,-0.3,1.7,0.9],[-0.4,4.3,1.2,1.6,0.85]];
blobs.forEach(function(b){
var m=new THREE.Matrix4().compose(new THREE.Vector3(b[0],b[1],b[2]),new THREE.Quaternion().setFromEuler(new THREE.Euler(b[0],b[1]*0.7,b[2])),new THREE.Vector3(b[3],b[3]*b[4],b[3]));
B.geo(ico,function(nx,ny){return ny>0.2?'#FFFFFF':ny> -0.3?'#E4E4E4':'#C4C4C4';},m);
});
ico.dispose();
return B.build();
}
function treePine(){
var B=new Batch({aux:true,jitter:0.14});
B.aux=0;B.cyl(0,0,0,0.24,0.18,1.8,6,'#5E4130',false,false);
B.aux=1;
B.cyl(0,1.2,0,2.3,0,3.4,7,'#D8D8D8',false,true);
B.cyl(0,3.0,0,1.8,0,3.1,7,'#EEEEEE',false,true);
B.cyl(0,4.8,0,1.2,0,2.7,7,'#FFFFFF',false,true);
return B.build();
}
function containerGeo(){
var B=new Batch({aux:true,jitter:0.03});
B.aux=1;B.box(-6.1,0,-1.22,6.1,2.59,1.22,'#FFFFFF','b');
for(var k=0;k<7;k++){
var x= -5.1+k*1.7;
B.box(x-0.12,0.14,1.22,x+0.12,2.45,1.28,'#D5D5D5','bntwe');
B.box(x-0.12,0.14,-1.28,x+0.12,2.45,-1.22,'#D5D5D5','bstwe');
}
B.box(6.1,0.1,-1.1,6.16,2.49,1.1,'#B0B0B0','bntsw');
B.aux=0;
[-0.5,0.5].forEach(function(z){B.box(6.16,0.2,z-0.04,6.2,2.4,z+0.04,'#2A2E33','bntw');});
B.box(-6.14,0,-1.25,6.14,0.12,1.25,'#2B2F35','bt');
return B.build();
}





function fieldTextures(ctx,part){
var F=ctx.fieldTex||(ctx.fieldTex={});
if(!F.keys){
var gSize=grassSize(ctx);
F.gSize=gSize;F.hiPitch=ctx.detail.textureScale>=1;
F.keys=texKeys(ctx.venue,ctx.st,gSize,ctx.pitchKind,F.hiPitch);
ctx.texCache={grass:false,pitch:false};
}
if(part==='grass'&& !F.gTex){
var gHit=texTake(F.keys.grass);
if(gHit)F.gTex=ctx.tex(bytesTexture(gHit,{aniso:ctx.aniso}));
else{
var gCv=grassTexture(F.gSize,U.makeRng(U.hashString('grass-'+ctx.venue.id)),ctx.st);
F.gTex=ctx.tex(canvasTexture(gCv,{aniso:ctx.aniso}));
texLater(F.keys.grass,function(){return canvasBytes(gCv);});
}
ctx.texCache.grass= !!gHit;
}
if(part==='pitch'&& !F.pTex){
var K=PITCH_KINDS[ctx.pitchKind]||PITCH_KINDS.flat;
var pHit=texTake(F.keys.pitch);
if(pHit&&pHit.base&&pHit.wear){
F.pTex=ctx.tex(bytesTexture(pHit.base,{aniso:ctx.aniso}));
F.wTex=ctx.tex(bytesTexture(pHit.wear,{linear:true,aniso:ctx.aniso}));
}else{
var pc=pitchTextures(U.makeRng(U.hashString('pitch-'+ctx.venue.id+'-'+ctx.pitchKind)),K,F.hiPitch);
F.pTex=ctx.tex(canvasTexture(pc.base,{aniso:ctx.aniso}));
F.wTex=ctx.tex(canvasTexture(pc.wear,{linear:true,aniso:ctx.aniso}));
texLater(F.keys.pitch,function(){var b=canvasBytes(pc.base),w=canvasBytes(pc.wear);return b&&w?{base:b,wear:w}:null;});
}
ctx.texCache.pitch= !!(pHit&&pHit.base);
}
return F;
}
function buildField(ctx){
var grp=ctx.group,rng=ctx.rng,q=ctx.q;



fieldTextures(ctx,'grass');
var FT=fieldTextures(ctx,'pitch'),gTex=FT.gTex;
var dTex=ctx.tex(canvasTexture(detailTexture(U.makeRng(U.hashString('detail-'+ctx.venue.id))),{linear:true,repeat:true,aniso:ctx.aniso}));

var wu=ctx.grassWx={tcWet:{value:0},tcDew:{value:0},tcSheen:{value:new THREE.Color(0,0,0)},tcTime:{value:0},
tcMow:{value:mowSheen(ctx.st,!ctx.detail.sheen)},tcPool:{value:POOL_K[ctx.time]||0}};
var gMat=ctx.mat(patchDetail(new THREE.MeshLambertMaterial({map:gTex,color:lin(ctx.st.grassTint)}),dTex,72,72,0.34,wu));
var gGeo=ctx.geom(new THREE.CircleGeometry(Cfg.GRASS_RADIUS,128));
gGeo.rotateX(-PI/2);
var grass=new THREE.Mesh(gGeo,gMat);
grass.name='grass';grass.receiveShadow= !!q.shadows;
grp.add(grass);



var K=PITCH_KINDS[ctx.pitchKind]||PITCH_KINDS.flat;
var pTex=FT.pTex,wTex=FT.wTex;
var pu=ctx.pitchUni={tcWear:{value:ctx.pitchWear},tcDust:{value:lin(K.dust).clone()},tcRough:{value:lin(K.rough).clone()},tcCrack:{value:lin(K.crack).clone()},
tcPWet:{value:0},

tcSoil:{value:new THREE.Vector3(1,1,1)},tcGrass:{value:0},tcGrassCol:{value:lin('#6F9444').clone()},tcBare:{value:lin('#D8BE8A').clone()},tcSheen:{value:0},

tcAbs:{value:0},tcTone:{value:lin(K.base).clone()},tcCover:{value:0},tcLiveCol:{value:lin('#6F9444').clone()},tcPolish:{value:0},
tcDustK:{value:0},tcEarly:{value:new THREE.Vector3(0,0,0)},tcFine:{value:0},tcGlint:{value:0},
tcBaseL:{value:Math.max(0.05,0.5*(lum(lin(K.base))+lum(lin(K.mid))))}};
ctx.pitchK=K;
var pMat=ctx.mat(patchPitch(new THREE.MeshLambertMaterial({map:pTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor: -1,polygonOffsetUnits: -2}),
dTex,PITCH_TEX_W/0.55,PITCH_TEX_L/0.55,0.3,wTex,pu,ctx.detail.tier==='potato'));
var pGeo=ctx.geom(new THREE.PlaneGeometry(PITCH_TEX_W,PITCH_TEX_L));
pGeo.rotateX(-PI/2);
var pitch=new THREE.Mesh(pGeo,pMat);
pitch.position.y=0.004;pitch.name='pitch';pitch.renderOrder= -10;pitch.receiveShadow= !!q.shadows;
grp.add(pitch);




var flat= !q.shadows;
var B=new Batch(),y=0.009,wc=0.07,wr=0.05,white='#FFFFFF',creaseCol=flat?COLS.crease:white;
function strip(x0,z0,x1,z1){B.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],creaseCol);}
[1,-1].forEach(function(sg){
var pc=sg*P.STRIKER_CREASE_Z,bc=sg*P.STRIKER_STUMPS_Z,rx=P.RETURN_CREASE_X,back=sg*(P.STRIKER_CREASE_Z+2.44);
strip(-1.83,pc-wc/2,1.83,pc+wc/2);
strip(-rx,bc-wc/2,rx,bc+wc/2);
[-rx,rx].forEach(function(x){strip(x-wr/2,Math.min(pc,back),x+wr/2,Math.max(pc,back));});
});


var nDots=80,ringPts=U.ringPath(nDots),i;
if(flat){
for(i=0;i<nDots;i++){
var dx=ringPts[i].x,dz=ringPts[i].z;
for(var sg2=0;sg2<10;sg2++){
var a0=sg2/10*TAU,a1=(sg2+1)/10*TAU;
B.tri([dx,0.012,dz],[dx+0.2*Math.sin(a0),0.012,dz+0.2*Math.cos(a0)],[dx+0.2*Math.sin(a1),0.012,dz+0.2*Math.cos(a1)],'#F4F2EA');
}
}
}
var cMat=ctx.mat(new THREE.MeshLambertMaterial(flat?{vertexColors:true,polygonOffset:true,polygonOffsetFactor: -3,polygonOffsetUnits: -4}
:{color:lin(COLS.crease),polygonOffset:true,polygonOffsetFactor: -3,polygonOffsetUnits: -4}));
var creases=new THREE.Mesh(ctx.geom(B.build()),cMat);
creases.name='creases';creases.receiveShadow= !!q.shadows;
grp.add(creases);




var S=ctx.S,m0=S.m.clone(),jit=S.jit;
S.identity();S.jit=0;
if(ctx.st.rope==='cushion')buildCushion(S,ctx.st.cushion||{});
else if(ctx.st.rope!=='none'){
var rGeo=new THREE.TorusGeometry(Cfg.BOUNDARY_RADIUS,0.085,6,220);
rGeo.rotateX(PI/2);
S.geo(rGeo,ctx.st.ropeCol||COLS.rope,new THREE.Matrix4().makeTranslation(0,0.075,0),true);
rGeo.dispose();
}
S.jit=jit;S.m.copy(m0);


if(flat)return;
var dGeo=ctx.geom(new THREE.CircleGeometry(0.2,10));
dGeo.rotateX(-PI/2);
var dots=new THREE.InstancedMesh(dGeo,ctx.mat(new THREE.MeshLambertMaterial({color:lin('#F4F2EA'),polygonOffset:true,polygonOffsetFactor: -2,polygonOffsetUnits: -3})),nDots);
for(i=0;i<nDots;i++){
_m4.makeTranslation(ringPts[i].x,0.012,ringPts[i].z);
dots.setMatrixAt(i,_m4);
}
dots.name='ring-dots';dots.frustumCulled=false;
grp.add(dots);
}


function buildCushion(S,o){
var r=Cfg.BOUNDARY_RADIUS,cols=o.cols||['#14264A','#C8F03C'],lip=o.lip||'#F4F2EA',segLen=o.len||6.5;
var seg=Math.round(TAU*r/segLen/2)*2,sub=2,n=seg*sub;
for(var i=0;i<n;i++){
var a0=i/n*TAU,a1=(i+1)/n*TAU,col=cols[Math.floor(i/sub)%cols.length];
var s0=Math.sin(a0),c0= -Math.cos(a0),s1=Math.sin(a1),c1= -Math.cos(a1);
var P0=function(rr,y){return[rr*s0,y,rr*c0];},P1=function(rr,y){return[rr*s1,y,rr*c1];};
var ri=r-0.28,rt=r-0.02,ro=r+0.14,yt=0.36;
S.quadH(P0(ri,0.01),P1(ri,0.01),P1(rt,yt-0.06),P0(rt,yt-0.06),col,[-(s0+s1),0.9,-(c0+c1)]);
S.quadH(P0(rt,yt-0.06),P1(rt,yt-0.06),P1(rt+0.06,yt),P0(rt+0.06,yt),lip,[-(s0+s1),1.4,-(c0+c1)]);
S.quadH(P0(rt+0.06,yt),P1(rt+0.06,yt),P1(ro,yt-0.04),P0(ro,yt-0.04),lip,[0,1,0]);
S.quadH(P0(ro,yt-0.04),P1(ro,yt-0.04),P1(ro,0),P0(ro,0),shade(col,0.7),[(s0+s1),0,(c0+c1)]);
}
}



function buildSightscreens(ctx){
var base=ctx.st.screens||'standard';






if(ctx.detail.tier==='low'||ctx.detail.tier==='potato'){
var S=ctx.S,v0=S.p.length/3;
sightscreenSet(base,base==='black',S);
S.identity();
var v1=S.p.length/3;
ctx.sightscreens=null;
if(base!=='black'){
var B=sightscreenSet(base,true,new Batch({jitter:0.06,rng:U.makeRng(0x5C2EE9)}));
if(B.p.length/3===v1-v0){ctx.scrIn={v0:v0,v1:v1,black:B.c};S.keepRemap=true;}
}
return;
}
var sets={base:sightscreenSet(base,base==='black',new Batch({jitter:0.06,rng:ctx.rng}))};
if(base!=='black')sets.black=sightscreenSet(base,true,new Batch({jitter:0.06,rng:U.makeRng(0x5C2EE9)}));
ctx.sightscreens={};
Object.keys(sets).forEach(function(k){
var m=new THREE.Mesh(ctx.geom(sets[k].build()),ctx.mat(new THREE.MeshLambertMaterial({vertexColors:true})));
m.name='sightscreens-'+k;
m.visible=k==='base';
ctx.group.add(m);
ctx.sightscreens[k]=m;
});
}


function sightscreenSet(kind,black,S){
var zc=Cfg.BOARDS_RADIUS+6.2;
[-1,1].forEach(function(sg){
S.frame(0,0,sg*zc,sg<0?0:PI);
if(kind==='wheeled'){
var hw=6.6,top=4.9,wood='#8A6A48';
S.box(-hw-0.3,0.75,-0.25,hw+0.3,top+0.3,0.08,wood,'b');
S.box(-hw,1.0,0.08,hw,top,0.14,black?'#1A1C22':'#F7F6F0','bn');
for(var sl=1;sl<5;sl++)S.box(-hw,1.0+sl*(top-1)/5-0.02,0.14,hw,1.0+sl*(top-1)/5+0.02,0.16,black?'#2A2D35':'#DCDCD4','bnwe');
S.box(-hw-0.4,0.45,-1.6,hw+0.4,0.75,-0.9,'#6E5236','b');
for(var x= -hw+0.6;x<=hw-0.5;x+=(2*hw-1.1)/3){
S.beam([x,top,-0.25],[x,0.75,-1.5],0.14,wood);
[-1.45,-0.2].forEach(function(wz){S.box(x-0.09,0,wz-0.4,x+0.09,0.8,wz+0.4,'#2B2B2B','b');});
}
S.box(-hw-0.3,top+0.3,-0.35,hw+0.3,top+0.42,0.2,'#6E5236','b');
return;
}
if(kind==='wall'){
S.box(-7.2,0,-0.35,7.2,3.4,0.25,black?'#1A1C22':'#EEEDE6','b');
S.box(-7.4,3.4,-0.45,7.4,3.6,0.35,'#8E8A82','b');
S.box(-7.25,0,0.25,7.25,0.35,0.3,'#8E8A82','b');
return;
}
var face=black?'#1A1C22':'#F8F8F4',slat=black?'#2A2D35':'#D9DCE0';
S.box(-9.3,0.3,-0.2,9.3,6.05,0.1,'#9AA3AE','b');
S.box(-9.0,0.55,0.1,9.0,5.8,0.16,face,'bn');
for(var sl2=1;sl2<6;sl2++)S.box(-9.0,0.55+sl2*0.875-0.025,0.16,9.0,0.55+sl2*0.875+0.025,0.18,slat,'bnwe');
S.box(-9.45,6.05,-0.3,9.45,6.3,0.22,'#3A4048','b');
S.box(-9.45,0,-0.25,-9.15,6.05,0.2,'#6B717A','b');S.box(9.15,0,-0.25,9.45,6.05,0.2,'#6B717A','b');
S.box(-9.3,0,-0.2,9.3,0.3,0.2,'#3A4048','b');
for(var x2= -8;x2<=8;x2+=4)S.beam([x2,5.9,-0.2],[x2,0,-3.0],0.16,'#6B717A');
S.box(-9.1,0,-3.2,9.1,0.18,-2.8,'#4A4F57','b');
});
return S;
}






var SB_W=1024,SB_H=299,SB_FACE={w:18,h:5.25,y:0.55,z:0.36};
function sbFont(px,cond){
return cond?'700 '+px+'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif':fontStr(px);
}

function sbText(g,text,x,y,px,maxW,cond,col,align){
g.font=sbFont(px,cond);g.textAlign=align;g.fillStyle=col;
var tw=g.measureText(text).width;
if(tw>maxW&&tw>0)g.font=sbFont(Math.max(8,Math.floor(px*maxW/tw)),cond);
g.fillText(text,x,y);
}



function drawScoreBoard(cv,o,ground){
var g=cv.getContext('2d'),k=cv.width/SB_W,w=SB_W,h=SB_H,top=66;
g.setTransform(k,0,0,k,0,0);
var bg=g.createLinearGradient(0,0,0,h);
bg.addColorStop(0,'#13285A');bg.addColorStop(1,'#07112A');
g.fillStyle=bg;g.fillRect(0,0,w,h);
g.fillStyle='#0A1634';g.fillRect(0,0,w,top);
g.fillStyle='#C8F03C';g.fillRect(0,top-5,w,5);
g.textBaseline='middle';
var tag=String(o.tag||'').toUpperCase(),tagW=0;
if(tag){
g.font=sbFont(36,true);tagW=Math.min(360,g.measureText(tag).width+40);
g.fillStyle='#C8F03C';g.fillRect(w-24-tagW,12,tagW,38);
sbText(g,tag,w-24-tagW/2,32,36,tagW-24,true,'#0A1634','center');
}
sbText(g,String(ground||'').toUpperCase(),28,33,40,w-80-tagW,true,'#F4ECD8','left');
var midY=top+(h-top)/2+4,score=String(o.runs|0)+(o.wkts===null||o.wkts===undefined||o.wkts>=10?'':'/'+(o.wkts|0));
sbText(g,String(o.team||'').toUpperCase(),32,midY,104,250,false,'#F4ECD8','left');
sbText(g,score,560,midY,160,400,false,'#C8F03C','center');
var note=String(o.note||'').toUpperCase(),ov=String(o.overs||'').toUpperCase();
sbText(g,ov,w-30,note?midY-34:midY,52,230,true,'#F4ECD8','right');
if(note)sbText(g,note,w-30,midY+36,52,230,true,'#C8F03C','right');

g.setTransform(1,0,0,1,0,0);
var u=Math.max(2,Math.round(cv.width/512*4)),px=Math.max(1,Math.round(u/4)),tile=makeCanvas(u,u),tg=tile.getContext('2d');
tg.fillStyle='rgba(0,0,0,0.3)';tg.fillRect(0,0,u,px);tg.fillRect(0,0,px,u);
g.fillStyle=g.createPattern(tile,'repeat');g.fillRect(0,0,cv.width,cv.height);
}

function hasScoreBoard(ctx){
var s=ctx.st.screens||'standard',kind=ctx.venue.kind||'stadium';
return(s==='standard'||s==='black')&& !!ctx.st.led&&(kind==='stadium'||kind==='arena');
}

function buildScoreBoard(ctx){
var cw=texSize(SB_W,ctx.detail.textureScale),cv=makeCanvas(cw,Math.round(cw*SB_H/SB_W));
var t=ctx.tex(new THREE.CanvasTexture(cv));
t.encoding=THREE.sRGBEncoding;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.anisotropy=1;
var mat=ctx.mat(new THREE.MeshBasicMaterial({map:t,toneMapped:false,polygonOffset:true,polygonOffsetFactor: -2,polygonOffsetUnits: -2}));
var geo=ctx.geom(new THREE.PlaneGeometry(SB_FACE.w,SB_FACE.h)),zc=Cfg.BOARDS_RADIUS+6.2,meshes=[];
[-1,1].forEach(function(sg){
var m=new THREE.Mesh(geo,mat);
m.position.set(0,SB_FACE.y+SB_FACE.h/2,sg*(zc-SB_FACE.z));m.rotation.y=sg<0?0:PI;
m.name='sightscreen-board';m.visible=false;m.matrixAutoUpdate=false;m.updateMatrix();
ctx.group.add(m);m.updateMatrixWorld(true);meshes.push(m);
});
return{cv:cv,tex:t,meshes:meshes,key:null,on:false,paints:0,o:null};
}










var DR_W=1024,DR_H=299,DR_STRIP=42,DR_FACE={w:18,h:5.25,y:0.55,z:0.33};

function hasDress(ctx){var s=ctx.st.screens||'standard';return s==='standard'||s==='black';}

function drawDress(cv,ground){
var g=cv.getContext('2d'),k=cv.width/DR_W,w=DR_W,h=DR_H,i;
g.setTransform(k,0,0,k,0,0);
g.fillStyle='#1A1C22';g.fillRect(0,0,w,h);
g.fillStyle='#363A44';
for(i=1;i<6;i++)g.fillRect(Math.round(i*w/6)-2,DR_STRIP,4,h-DR_STRIP);
g.fillStyle='#282B33';
for(i=1;i<6;i++)g.fillRect(0,Math.round(DR_STRIP+i*(h-DR_STRIP)/6)-1,w,2);
g.strokeStyle='#5A616C';g.lineWidth=6;g.strokeRect(3,3,w-6,h-6);
g.fillStyle='#14264A';g.fillRect(0,0,w,DR_STRIP);
g.fillStyle='#C8F03C';g.fillRect(0,DR_STRIP,w,4);
g.textBaseline='middle';
sbText(g,String(ground||'').toUpperCase(),w/2,DR_STRIP/2+1,34,w*0.6,true,'#F4ECD8','center');
}
function buildDress(ctx){
var cw=texSize(DR_W,ctx.detail.textureScale),cv=makeCanvas(cw,Math.round(cw*DR_H/DR_W));
var t=ctx.tex(new THREE.CanvasTexture(cv));
t.encoding=THREE.sRGBEncoding;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.anisotropy=1;
var mat=ctx.mat(new THREE.MeshLambertMaterial({map:t,polygonOffset:true,polygonOffsetFactor: -1,polygonOffsetUnits: -1}));
var geo=ctx.geom(new THREE.PlaneGeometry(DR_FACE.w,DR_FACE.h)),zc=Cfg.BOARDS_RADIUS+6.2,meshes=[];
[-1,1].forEach(function(sg){
var m=new THREE.Mesh(geo,mat);
m.position.set(0,DR_FACE.y+DR_FACE.h/2,sg*(zc-DR_FACE.z));m.rotation.y=sg<0?0:PI;
m.name='sightscreen-dress';m.visible=false;m.matrixAutoUpdate=false;m.updateMatrix();
ctx.group.add(m);m.updateMatrixWorld(true);meshes.push(m);
});
return{cv:cv,tex:t,meshes:meshes,key:null,paints:0};
}







var WL_W=1024,WL_H=217,WL_FACE={w:14.4,h:3.05,y:0.35,z:0.28},WL_COURSE=0.4,WL_BLOCK=0.9;

function hasWallFace(ctx){return ctx.st.screens==='wall';}
function drawWallFace(cv){
var g=cv.getContext('2d'),k=cv.width/WL_W,w=WL_W,h=WL_H,pxm=WL_W/WL_FACE.w,i,j;
g.setTransform(k,0,0,k,0,0);
var bg=g.createLinearGradient(0,0,0,h);
bg.addColorStop(0,'#272A32');bg.addColorStop(0.35,'#1C1E24');bg.addColorStop(1,'#16181D');
g.fillStyle=bg;g.fillRect(0,0,w,h);
g.fillStyle='rgba(255,255,255,0.07)';
var ch=WL_COURSE*pxm,bw=WL_BLOCK*pxm,rows=Math.ceil(h/ch);
for(i=1;i<rows;i++)g.fillRect(0,Math.round(h-i*ch)-1,w,2);
for(i=0;i<rows;i++){
var y0=Math.max(0,h-(i+1)*ch),y1=h-i*ch;
for(j=(i%2)*bw/2;j<w;j+=bw)if(j>0)g.fillRect(Math.round(j)-1,y0,2,y1-y0);
}
g.fillStyle='rgba(0,0,0,0.28)';g.fillRect(0,0,w,7);
g.strokeStyle='#4C525C';g.lineWidth=5;g.strokeRect(2.5,2.5,w-5,h-5);
}
function buildWallFace(ctx){
var cw=texSize(WL_W,ctx.detail.textureScale),cv=makeCanvas(cw,Math.round(cw*WL_H/WL_W));
drawWallFace(cv);
var t=ctx.tex(new THREE.CanvasTexture(cv));
t.encoding=THREE.sRGBEncoding;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.anisotropy=1;
var mat=ctx.mat(new THREE.MeshLambertMaterial({map:t,polygonOffset:true,polygonOffsetFactor: -1,polygonOffsetUnits: -1}));
var geo=ctx.geom(new THREE.PlaneGeometry(WL_FACE.w,WL_FACE.h)),zc=Cfg.BOARDS_RADIUS+6.2,meshes=[];
[-1,1].forEach(function(sg){
var m=new THREE.Mesh(geo,mat);
m.position.set(0,WL_FACE.y+WL_FACE.h/2,sg*(zc-WL_FACE.z));m.rotation.y=sg<0?0:PI;
m.name='sightscreen-wallface';m.visible=false;m.matrixAutoUpdate=false;m.updateMatrix();
ctx.group.add(m);m.updateMatrixWorld(true);meshes.push(m);
});
return{cv:cv,tex:t,meshes:meshes};
}



function sponsorsOf(venue){
var D=TC.Data,L=null;
try{L=D&&typeof D.sponsorsFor==='function'?D.sponsorsFor(venue&&venue.country):null;}catch(e){L=null;}
if(!(L&&L.length))L=D&&D.SPONSORS&&D.SPONSORS.length?D.SPONSORS:null;
return L||FALLBACK_SPONSORS;
}
function buildBoards(ctx){
var st=ctx.st,spons=sponsorsOf(ctx.venue);
var bc=boardCells(spons,st,ctx.venue);
var as=texSize(ATLAS,ctx.detail.textureScale),cv=makeCanvas(as,as);
drawBoardsAtlas(cv,bc.cells,st.led,null);
var tex=ctx.tex(canvasTexture(cv,{aniso:ctx.aniso}));
var uni=ctx.boardUni={uShift:{value:0},uCount:{value:bc.count},uFlash:{value:0},uFlashIdx:{value:CELL.SIX},uTime:{value:0},uFlashKind:{value:0}};
var mat=st.led?new THREE.MeshBasicMaterial({map:tex,toneMapped:false}):new THREE.MeshLambertMaterial({map:tex});
ctx.mat(patchBoards(mat,uni,st.led?'led':'lit'));

var boards=ctx.boards={cv:cv,tex:tex,base:bc.cells,cells:bc.cells,count:bc.count,
redraw:function(){drawBoardsAtlas(cv,boards.cells,st.led,ctx.bannerState||null);tex.needsUpdate=true;}};
ctx.redraws.push(function(){boards.redraw();});

var R=Cfg.BOARDS_RADIUS,N=72,chord=2*R*Math.sin(PI/N),W=chord-0.06,H=1.05,T=0.08;
var B=new Batch({uv:true,aux:true});
B.push(new THREE.Matrix4().makeRotationX(-10*DEG));
B.aux=1;
B.quad([-W/2,0.05,T/2],[W/2,0.05,T/2],[W/2,0.05+H,T/2],[-W/2,0.05+H,T/2],'#FFFFFF',[0,0,1,0,1,1,0,1]);
B.aux=0;
B.quad([W/2,0.05,-T/2],[-W/2,0.05,-T/2],[-W/2,0.05+H,-T/2],[W/2,0.05+H,-T/2],'#FFFFFF');
B.quad([-W/2,0.05+H,T/2],[W/2,0.05+H,T/2],[W/2,0.05+H,-T/2],[-W/2,0.05+H,-T/2],'#FFFFFF');
B.quad([W/2,0.05,T/2],[W/2,0.05,-T/2],[W/2,0.05+H,-T/2],[W/2,0.05+H,T/2],'#FFFFFF');
B.quad([-W/2,0.05,-T/2],[-W/2,0.05,T/2],[-W/2,0.05+H,T/2],[-W/2,0.05+H,-T/2],'#FFFFFF');
B.quad([-W/2,0,T/2+0.02],[W/2,0,T/2+0.02],[W/2,0.06,T/2],[-W/2,0.06,T/2],'#FFFFFF');
B.pop();
var geo=ctx.geom(B.build());
geo.deleteAttribute('color');


var list=[],i,every=st.boards==='sparse'?3:1;
for(i=0;i<N&&st.boards!=='none';i++){
if(i%every)continue;
var a=(i+0.5)/N*TAU,p=polar(R,a);
list.push({x:p.x,y:0,z:p.z,yaw:yawToCenter(p.x,p.z),s:1,idx:Math.floor(i/2)%bc.count});
}
ctx.ribbons.forEach(function(r){r.idx=r.idx!==undefined?r.idx%bc.count:0;list.push(r);});
ctx.signs.forEach(function(s){list.push({x:s.x,y:s.y,z:s.z,yaw:s.yaw,s:s.s,idx: -(s.cell+1)});});
var mesh=new THREE.InstancedMesh(geo,mat,list.length+BANNERS);
var aIdx=new Float32Array(list.length+BANNERS),dummy=new THREE.Object3D();
for(i=0;i<list.length;i++){
var L=list[i];
dummy.position.set(L.x,L.y,L.z);dummy.rotation.set(0,L.yaw,0);dummy.scale.set(L.s,L.s,L.s);dummy.updateMatrix();
mesh.setMatrixAt(i,dummy.matrix);aIdx[i]=L.idx;
}
geo.setAttribute('aIdx',new THREE.InstancedBufferAttribute(aIdx,1));
for(i=list.length;i<list.length+BANNERS;i++){mesh.setMatrixAt(i,_m4.makeTranslation(0,-50,0));aIdx[i]= -1;}
mesh.count=list.length;
mesh.name='ad-boards';mesh.frustumCulled=false;
ctx.group.add(mesh);
boards.mesh=mesh;boards.n=list.length;
ctx.counts.boards=list.length;
}


var AIR_NEAR=64;
function buildAtmosphere(ctx,scene){
var st=ctx.st,sk=st.sky,grp=ctx.group;
var sp=new THREE.Vector3().fromArray(st.sunPos);
var sunDir=sk.sunDir?new THREE.Vector3().fromArray(sk.sunDir).normalize():sp.clone().normalize();

var hemi=new THREE.HemisphereLight(lin(st.hemi[0]),lin(st.hemi[1]),st.hemi[2]);
hemi.name='hemi';
var sun=new THREE.DirectionalLight(lin(st.sun[0]),st.sun[1]);
sun.name='sun';
var target=new THREE.Vector3(0,0,0.5);
sun.position.copy(target).addScaledVector(sp.clone().normalize(),100);
sun.target.position.copy(target);
sun.castShadow= !!ctx.q.shadows;
if(sun.castShadow){
var ms=ctx.q.shadowMapSize||(ctx.detail.tier==='high'?2048:1024);
sun.shadow.mapSize.set(ms,ms);
var sc=sun.shadow.camera;
sc.left= -26;sc.right=26;sc.top=26;sc.bottom= -26;sc.near=62;sc.far=145;
sc.updateProjectionMatrix();
sun.shadow.bias= -0.0005;sun.shadow.normalBias=0.025;
}
var rimHex=ctx.time==='night'?'#B8D6FF':ctx.time==='dusk'?'#FFD296':'#FFE4B5';
var rimInt=ctx.time==='night'?0.42:ctx.time==='dusk'?0.38:0.26;
var rim=new THREE.DirectionalLight(lin(rimHex),rimInt);
rim.name='rim';
rim.castShadow=false;
var rimDir=sp.clone().normalize();
rim.position.set(-rimDir.x*75,Math.max(22,rimDir.y*48),-rimDir.z*75);
rim.target.position.copy(target);
var amb=new THREE.AmbientLight(lin(st.amb[0]),st.amb[1]);
amb.name='ambient';
grp.add(hemi,sun,sun.target,rim,rim.target,amb);
ctx.lights={sun:sun,hemi:hemi,ambient:amb,rim:rim};


ctx.myBackground=lin(st.fog[0]).clone();


ctx.myFog=new THREE.Fog(lin(st.fog[0]).clone(),Math.min(st.fog[1],AIR_NEAR),st.fog[2]);
if(scene){
ctx.prevBackground=scene.background;ctx.prevFog=scene.fog;
scene.background=ctx.myBackground;
scene.fog=ctx.myFog;
}


var sky=new THREE.Group();sky.name='sky';
var uni=ctx.skyUni={
uTop:{value:lin(sk.top).clone()},uMid:{value:lin(sk.mid).clone()},uHorizon:{value:lin(sk.horizon).clone()},
uBottom:{value:lin(sk.bottom).clone()},uMidH:{value:sk.midH},uSunDir:{value:sunDir.clone()},
uSunColor:{value:lin(sk.sunColor).clone()},uGlowColor:{value:lin(sk.glowColor).clone()},
uGlow:{value:sk.glow},uDisc:{value:sk.disc},

uOvercast:{value:0},uNoise:{value:ctx.tex(cloudNoiseTexture())},uDeckT:{value:0},
uDeckLight:{value:new THREE.Color(1,1,1)},uDeckDark:{value:new THREE.Color(0.5,0.5,0.5)}
};
weatherBase(ctx,scene,hemi,sun,amb);



var last= !!ctx.detail.skyLast;
var domeMat=new THREE.ShaderMaterial({
uniforms:uni,side:THREE.BackSide,depthWrite:false,depthTest:last,fog:false,toneMapped:false,
vertexShader:'varying vec3 vDir;\nvoid main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);'+
(last?FAR_Z:'')+' }',
fragmentShader:[
'uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uBottom; uniform float uMidH;',
'uniform vec3 uSunDir; uniform vec3 uSunColor; uniform vec3 uGlowColor; uniform float uGlow; uniform float uDisc;',
'uniform float uOvercast; uniform sampler2D uNoise; uniform float uDeckT; uniform vec3 uDeckLight; uniform vec3 uDeckDark;',
'varying vec3 vDir;',
'void main() {',
'  vec3 d = normalize(vDir);',
'  float h = d.y;',
'  vec3 col;',
'  if (h >= 0.0) col = mix(mix(uHorizon, uMid, smoothstep(0.0, uMidH, h)), uTop, smoothstep(uMidH, 1.0, h));',
'  else col = mix(uHorizon, uBottom, smoothstep(0.0, 0.1, -h));',
'  float s = max(dot(d, uSunDir), 0.0);',
'  float hz = 1.0 - smoothstep(0.0, 0.45, abs(h));',
'  col += uGlowColor * uGlow * (pow(s, 5.0) * (0.22 + 0.3 * hz) + pow(s, 48.0) * 0.55);',
'  col = mix(col, uSunColor * 1.2, smoothstep(1.0 - uDisc, 1.0 - uDisc * 0.8, s));',


'  if (uOvercast > 0.003 && h > -0.05) {',
'    vec2 q = d.xz / (max(h, 0.0) + 0.16);',
'    float n = texture2D(uNoise, q * 0.11 + vec2(uDeckT, 0.0)).r * 0.62 + texture2D(uNoise, q * 0.29 - vec2(0.0, uDeckT * 1.3)).r * 0.38;',
'    float cov = smoothstep(1.05 - uOvercast, 1.35 - uOvercast, n + uOvercast * 0.35);',
'    col = mix(col, mix(uDeckLight, uDeckDark, smoothstep(0.3, 0.9, n)), cov * smoothstep(-0.05, 0.12, h));',
'  }',
'  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 180.0;',
'  gl_FragColor = vec4(col, 1.0);',
'  #include <encodings_fragment>',
'}'].join('\n')
});
var dome=new THREE.Mesh(ctx.geom(new THREE.SphereGeometry(40,32,16)),ctx.mat(domeMat));
dome.name='sky-dome';dome.renderOrder=last?SKY_LAST: -1000;dome.frustumCulled=false;
var _cp=new THREE.Vector3();
dome.onBeforeRender=function(renderer,scn,camera){
_cp.setFromMatrixPosition(camera.matrixWorld);
if(sky.parent)sky.parent.worldToLocal(_cp);
sky.position.copy(_cp);
sky.updateMatrixWorld(true);
};
sky.add(dome);




var dayCl=ctx.dyn&&ctx.time!=='night'?(ctx.venue.time==='night'||ctx.venue.time==='dusk'?TIME_LOOK.day:ctx.ownSt):null;
if(dayCl&&dayCl.clouds&&ctx.detail.clouds)sky.add(buildClouds(ctx,dayCl.clouds,new THREE.Vector3().fromArray(dayCl.sunPos).normalize()));
else if(st.clouds&&ctx.detail.clouds)sky.add(buildClouds(ctx,st.clouds,sunDir));

var nStars=st.stars||(ctx.dyn&&ctx.dyn.night?TIME_LOOK.night.stars:0);
if(nStars)sky.add(buildStars(ctx,Math.round(nStars*ctx.detail.starScale)));
grp.add(sky);
ctx.sky=sky;
}

function buildClouds(ctx,cs,sunDir){
var rng=U.makeRng(U.hashString('clouds-'+ctx.venue.id)),B=new Batch({jitter:0.05,rng:rng});

var lowT=ctx.detail.tier==='low'||ctx.detail.tier==='potato';
var ico=new THREE.IcosahedronGeometry(1,lowT?0:1);
var top=lin(cs.top),bot=lin(cs.bottom),warm=lin(cs.warm),tmp=new THREE.Color();
var list=[];
var hero=[[-9,13.5,1.05,4],[12,8.5,1.3,5],[31,5.5,1.4,5]];
var nC=lowT?Math.max(hero.length,Math.round(cs.count*0.7)):cs.count;
for(var i=0;i<nC;i++){
if(i<hero.length){list.push({a:hero[i][0]*DEG,el:hero[i][1]*DEG,D:33,n:hero[i][3],s:hero[i][2]});continue;}
var a=i<cs.count*0.6?(rng()-0.5)*2.0:rng()*TAU;
var el=(i%3===2?11+rng()*9:3.5+rng()*7)*DEG,D=33;
list.push({a:a,el:el,D:D,n:3+Math.floor(rng()*4),s:(i%3===2?0.8:1.2)+rng()*0.9});
}
list.forEach(function(c){
var cx=Math.sin(c.a)*Math.cos(c.el)*c.D,cy=Math.sin(c.el)*c.D,cz= -Math.cos(c.a)*Math.cos(c.el)*c.D;
var yaw=yawToCenter(cx,cz),blobs=[];
for(var k=0;k<c.n;k++){
var off=(k-(c.n-1)/2)*c.s*0.85+(rng()-0.5)*c.s*0.4;
blobs.push({x:off,y:(rng()-0.3)*c.s*0.3,z:(rng()-0.5)*c.s*0.6,r:c.s*(0.55+rng()*0.5)*(k===Math.floor(c.n/2)?1.25:1)});
}

blobs.sort(function(p,q){return q.z-p.z;});
blobs.forEach(function(b){
var m=new THREE.Matrix4().makeRotationY(yaw);
m.setPosition(cx,cy,cz);
var local=new THREE.Matrix4().compose(new THREE.Vector3(b.x,b.y,-b.z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rng(),rng(),rng())),new THREE.Vector3(b.r,b.r*0.62,b.r));
m.multiply(local);
B.geo(ico,function(nx,ny,nz){
var t=U.smoothstep(-0.55,0.75,ny);
tmp.copy(bot).lerp(top,t);
var sd=nx*sunDir.x+ny*sunDir.y+nz*sunDir.z;
if(sd>0)tmp.lerp(warm,sd*0.35);
return tmp.clone();
},m);
});
});

(cs.towers||[]).forEach(function(tw){
var a=tw.a*DEG,el=tw.el*DEG,D=34,n=tw.n||8,sc=tw.s||3;
var cx=Math.sin(a)*Math.cos(el)*D,cy=Math.sin(el)*D,cz= -Math.cos(a)*Math.cos(el)*D,yaw=yawToCenter(cx,cz);
for(var k=0;k<n;k++){
var top=k>=n-2,f=k/(n-1),r=sc*(top?1.0:0.95-f*0.25)*(0.85+rng()*0.3);
var m=new THREE.Matrix4().makeRotationY(yaw);
m.setPosition(cx,cy-sc*1.2+k*sc*0.62,cz);
var local=new THREE.Matrix4().compose(new THREE.Vector3((rng()-0.5)*sc*0.5+(top?sc*0.7:0),0,(rng()-0.5)*sc*0.3),
new THREE.Quaternion().setFromEuler(new THREE.Euler(rng(),rng(),rng())),new THREE.Vector3(r*(top?2.4:1.1),r*(top?0.42:0.8),r*(top?1.6:1.0)));
m.multiply(local);
B.geo(ico,function(nx,ny,nz){
var t=U.smoothstep(-0.55,0.75,ny)*(0.55+0.45*f);
tmp.copy(bot).lerp(top?lin('#F4F6FA'):lin(cs.top),t);
var sd=nx*sunDir.x+ny*sunDir.y+nz*sunDir.z;
if(sd>0)tmp.lerp(warm,sd*0.3);
return tmp.clone();
},m);
}
});
ico.dispose();
var last= !!ctx.detail.skyLast;
var mat=ctx.mat(new THREE.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false,depthTest:last,depthWrite:false}));
if(last){
mat.onBeforeCompile=function(sh){sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+FAR_Z);};
mat.customProgramCacheKey=function(){return'tc-stadium-sky-far';};
}
var mesh=new THREE.Mesh(ctx.geom(B.build()),mat);
mesh.name='clouds';mesh.renderOrder=last?SKY_LAST+1: -999;mesh.frustumCulled=false;
ctx.clouds=mesh;
return mesh;
}

function buildStars(ctx,n){
var rng=U.makeRng(U.hashString('stars-'+ctx.venue.id)),pos=[],size=[],ph=[];
for(var i=0;i<n;i++){
var u=rng(),el=Math.asin(0.05+u*0.95),a=rng()*TAU,D=36;
pos.push(Math.sin(a)*Math.cos(el)*D,Math.sin(el)*D,-Math.cos(a)*Math.cos(el)*D);
size.push(rng()<0.08?2.6+rng()*1.2:1.1+rng()*1.3);ph.push(rng()*6);
}
var g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
g.setAttribute('aSize',new THREE.Float32BufferAttribute(size,1));
g.setAttribute('aPhase',new THREE.Float32BufferAttribute(ph,1));
var uni=ctx.starUni={uTime:{value:0},uPR:{value:1},uVis:{value:1}};
var mat=new THREE.ShaderMaterial({
uniforms:uni,transparent:false,depthTest: !!ctx.detail.skyLast,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,toneMapped:false,
vertexShader:[
'attribute float aSize; attribute float aPhase; uniform float uTime; uniform float uPR; uniform float uVis; varying float vA;',
'void main() {',
'  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);'+(ctx.detail.skyLast?FAR_Z:''),
'  gl_PointSize = aSize * uPR;',
'  float el = normalize(position).y;',
'  vA = (0.6 + 0.4 * sin(uTime * (0.8 + aPhase * 0.3) + aPhase * 17.0)) * smoothstep(0.04, 0.3, el) * uVis;',
'}'].join('\n'),
fragmentShader:[
'varying float vA;',
'void main() {',
'  vec2 c = gl_PointCoord - 0.5; float d = dot(c, c);',
'  float a = smoothstep(0.25, 0.02, d) * vA;',
'  gl_FragColor = vec4(vec3(0.82, 0.88, 1.0) * a, 1.0);',
'  #include <encodings_fragment>',
'}'].join('\n')
});
var pts=new THREE.Points(ctx.geom(g),ctx.mat(mat));
pts.name='stars';pts.renderOrder=ctx.detail.skyLast?SKY_LAST+2: -998;pts.frustumCulled=false;
pts.onBeforeRender=function(renderer){try{uni.uPR.value=renderer.getPixelRatio();}catch(e){}};
return pts;
}












var OVERCAST={
day:{top:'#7E8A96',mid:'#9DA7B1',horizon:'#BAC1C8',deckLight:'#C9CFD5',deckDark:'#86909A',fog:'#B3BAC1',
hemi:'#C2CAD2',sun:'#E6EAEE',cloud:'#8E969E',sheen:['#C8D0D8',0.3],rain:['#D9E1E8',0.3]},
dusk:{top:'#2E2C44',mid:'#585068',horizon:'#9A7E80',deckLight:'#8E7E8A',deckDark:'#4C4458',fog:'#8A7276',
hemi:'#B8A0A4',sun:'#E2C2B0',cloud:'#7A6A78',sheen:['#E0B8A0',0.28],rain:['#EAD6CE',0.32]},
night:{top:'#07090F',mid:'#11151F',horizon:'#2A2B35',deckLight:'#3B3C48',deckDark:'#15171F',fog:'#24262F',
hemi:null,sun:null,cloud:'#30323C',sheen:['#A8B8E0',0.32],rain:['#E6EEFF',0.42]}
};
var DEW_K={day:0.35,dusk:0.7,night:1};

function weatherBase(ctx,scene,hemi,sun,amb){
var st=ctx.st,sk=st.sky,tm=ctx.time==='evening'?'dusk':ctx.time,time=tm==='night'||tm==='dusk'?tm:'day',O=OVERCAST[time];
ctx.wx={
time:time,night:time==='night',dewK:DEW_K[time],
fog:ctx.myFog||null,
base:{top:lin(sk.top).clone(),mid:lin(sk.mid).clone(),horizon:lin(sk.horizon).clone(),bottom:lin(sk.bottom).clone(),
glow:sk.glow,disc:sk.disc,fog:lin(st.fog[0]).clone(),near:st.fog[1],far:st.fog[2],
sunCol:sun.color.clone(),sunI:sun.intensity,hemiCol:hemi.color.clone(),hemiI:hemi.intensity,ambI:amb.intensity},
over:{top:lin(O.top).clone(),mid:lin(O.mid).clone(),horizon:lin(O.horizon).clone(),deckLight:lin(O.deckLight).clone(),
deckDark:lin(O.deckDark).clone(),fog:lin(O.fog).clone(),hemi:O.hemi?lin(O.hemi).clone():null,
sun:O.sun?lin(O.sun).clone():null,cloud:lin(O.cloud).clone(),
sheen:lin(O.sheen[0]).clone().multiplyScalar(O.sheen[1]),rain:lin(O.rain[0]).clone(),rainA:O.rain[1]}
};
if(ctx.dyn)clockLooks(ctx);
}













function lookFrom(st,cls){
var sk=st.sky,sp=new THREE.Vector3().fromArray(st.sunPos).normalize();
return{
top:lin(sk.top).clone(),mid:lin(sk.mid).clone(),horizon:lin(sk.horizon).clone(),bottom:lin(sk.bottom).clone(),midH:sk.midH,
sunColor:lin(sk.sunColor).clone(),glowColor:lin(sk.glowColor).clone(),glow:sk.glow,disc:sk.disc,
disk:sk.sunDir?new THREE.Vector3().fromArray(sk.sunDir).normalize():sp.clone(),body:cls==='night'?'moon':'sun',
fog:lin(st.fog[0]).clone(),hemiSky:lin(st.hemi[0]).clone(),hemiGround:lin(st.hemi[1]).clone(),hemiI:st.hemi[2],
sunCol:lin(st.sun[0]).clone(),sunI:st.sun[1],ambCol:lin(st.amb[0]).clone(),ambI:st.amb[1],sunDir:sp,
cloud:new THREE.Color(1,1,1),stars:cls==='night'?1:0,wd:cls==='day'?1:0,wu:cls==='dusk'?1:0,wn:cls==='night'?1:0
};
}
function copyLook(a){
var o={},k;
for(k in a)if(Object.prototype.hasOwnProperty.call(a,k))o[k]=a[k]&&a[k].clone?a[k].clone():a[k];
return o;
}
var LOOK_COLS=['top','mid','horizon','bottom','sunColor','glowColor','fog','hemiSky','hemiGround','sunCol','ambCol','cloud'];
var LOOK_NUMS=['midH','glow','disc','hemiI','sunI','ambI','stars','wd','wu','wn'];
function mixLook(a,b,t){
var o=copyLook(a),i;
for(i=0;i<LOOK_COLS.length;i++)o[LOOK_COLS[i]].lerp(b[LOOK_COLS[i]],t);
for(i=0;i<LOOK_NUMS.length;i++)o[LOOK_NUMS[i]]=a[LOOK_NUMS[i]]+(b[LOOK_NUMS[i]]-a[LOOK_NUMS[i]])*t;
o.sunDir.lerp(b.sunDir,t).normalize();o.disk.copy(o.sunDir);
return o;
}

function turnSun(v,az,elK,elMax){
var el=Math.asin(clamp(v.y,-1,1)),a=Math.atan2(v.x,v.z)+az*DEG;
el=Math.max(4*DEG,Math.min(el*elK,(elMax||89)*DEG));
return v.set(Math.sin(a)*Math.cos(el),Math.sin(el),Math.cos(a)*Math.cos(el));
}
function clockLooks(ctx){
var vt=ctx.venue.time,own=vt==='night'||vt==='dusk'?vt:'day',o=ctx.ownSt;
var day=lookFrom(own==='day'?o:timeStyle(o,'day'),'day');
var dusk=lookFrom(own==='dusk'?o:timeStyle(o,'dusk'),'dusk');
var night=lookFrom(own==='night'?o:timeStyle(o,'night'),'night');
var evening=lookFrom(timeStyle(o,'evening'),'dusk');
dusk.cloud.copy(lin('#FFD0B0'));night.cloud.copy(lin('#353A50'));evening.cloud.copy(lin('#9A8CB0'));evening.stars=0.45;

var morning=copyLook(day);
turnSun(morning.sunDir,38,0.62);morning.disk.copy(morning.sunDir);
morning.horizon.lerp(lin('#EEF2EE'),0.3);morning.fog.lerp(lin('#EEF2EE'),0.3);morning.bottom.lerp(lin('#EEF2EE'),0.3);
morning.sunCol.lerp(lin('#FFF4E4'),0.5);morning.sunI*=0.94;morning.hemiI*=0.96;morning.glow=0.6;

var afternoon=copyLook(day);
turnSun(afternoon.sunDir,-24,0.74);afternoon.disk.copy(afternoon.sunDir);
afternoon.horizon.lerp(lin('#F6E6CC'),0.18);afternoon.fog.lerp(lin('#F6E6CC'),0.14);afternoon.sunCol.lerp(lin('#FFE4BA'),0.35);afternoon.glow=0.68;

var golden=mixLook(afternoon,dusk,0.42);
turnSun(golden.sunDir,0,1,13);golden.disk.copy(golden.sunDir);
golden.sunCol.copy(lin('#FFB468'));golden.sunI=Math.max(afternoon.sunI,1.04);golden.glow=0.95;golden.glowColor.copy(lin('#FFB070'));
golden.hemiSky.copy(afternoon.hemiSky).lerp(lin('#FFC890'),0.45);golden.hemiI=afternoon.hemiI*0.9;golden.ambCol.lerp(lin('#FFC8A0'),0.5);

golden.top.copy(afternoon.top).lerp(dusk.top,0.16);golden.mid.copy(afternoon.mid).lerp(lin('#F0C49A'),0.42);
golden.horizon.copy(afternoon.horizon).lerp(lin('#FFC27A'),0.62);golden.bottom.copy(golden.horizon);golden.fog.copy(afternoon.fog).lerp(lin('#F4C69A'),0.5);
golden.cloud.copy(lin('#FFE0C4'));
var X=ctx.wx;
X.dyn={looks:{morning:morning,day:day,afternoon:afternoon,golden:golden,dusk:dusk,night:night,evening:evening},night:night,
over:{},h:null,lamps:ctx.time==='day'?0:1,word:ctx.time,lit:false};

['day','dusk','night'].forEach(function(k){
var Ov=OVERCAST[k];
X.dyn.over[k]={top:lin(Ov.top).clone(),mid:lin(Ov.mid).clone(),horizon:lin(Ov.horizon).clone(),deckLight:lin(Ov.deckLight).clone(),
deckDark:lin(Ov.deckDark).clone(),fog:lin(Ov.fog).clone(),hemi:Ov.hemi?lin(Ov.hemi).clone():night.hemiSky.clone(),
sun:Ov.sun?lin(Ov.sun).clone():night.sunCol.clone(),cloud:lin(Ov.cloud).clone(),
sheen:lin(Ov.sheen[0]).clone().multiplyScalar(Ov.sheen[1]),rain:lin(Ov.rain[0]).clone(),rainA:Ov.rain[1]};
});
if(!X.over.hemi)X.over.hemi=night.hemiSky.clone();
if(!X.over.sun)X.over.sun=night.sunCol.clone();
X.cloudBase=new THREE.Color(1,1,1);X.starK=ctx.time==='night'?1:0;X.dayK=X.night?0:1;
}
var _ck={a:null,dir:null,c:null};





function clockLight(ctx,L){
var X=ctx.wx,D=X&&X.dyn;
if(!D)return null;
if(!_ck.dir){_ck.dir=new THREE.Vector3();_ck.c=new THREE.Color();}
var A=D.looks[L.a]||D.looks.day,B=D.looks[L.b]||D.looks.day,t=L.t,N=D.night,Bs=X.base,Ov=X.over,i,k;
var nightW=A.wn+(B.wn-A.wn)*t,lamps=D.lit?clamp(L.lamps,0,1):0;

var lk=lamps*(1-nightW)*0.55;
Bs.top.copy(A.top).lerp(B.top,t);Bs.mid.copy(A.mid).lerp(B.mid,t);Bs.horizon.copy(A.horizon).lerp(B.horizon,t);
Bs.bottom.copy(A.bottom).lerp(B.bottom,t);Bs.fog.copy(A.fog).lerp(B.fog,t);
Bs.glow=A.glow+(B.glow-A.glow)*t;
Bs.sunCol.copy(A.sunCol).lerp(B.sunCol,t).lerp(N.sunCol,lk);
Bs.sunI=A.sunI+(B.sunI-A.sunI)*t;Bs.sunI+=(N.sunI-Bs.sunI)*lk;
Bs.hemiCol.copy(A.hemiSky).lerp(B.hemiSky,t).lerp(N.hemiSky,lk*0.5);
Bs.hemiI=A.hemiI+(B.hemiI-A.hemiI)*t;Bs.hemiI+=(N.hemiI-Bs.hemiI)*lk*0.5;
Bs.ambI=A.ambI+(B.ambI-A.ambI)*t;Bs.ambI+=(N.ambI-Bs.ambI)*lk;

var su=ctx.skyUni;
if(A.body===B.body){_ck.dir.copy(A.disk).lerp(B.disk,t).normalize();Bs.disc=A.disc+(B.disc-A.disc)*t;}
else if(t<0.5){_ck.dir.copy(A.disk);Bs.disc=A.disc*(1-2*t);}
else{_ck.dir.copy(B.disk);Bs.disc=B.disc*(2*t-1);}
if(su){
su.uSunDir.value.copy(_ck.dir);su.uMidH.value=A.midH+(B.midH-A.midH)*t;
su.uSunColor.value.copy(A.sunColor).lerp(B.sunColor,t);su.uGlowColor.value.copy(A.glowColor).lerp(B.glowColor,t);
}
var Lg=ctx.lights;
if(Lg){
_ck.dir.copy(A.sunDir).lerp(B.sunDir,t).normalize().lerp(N.sunDir,lk).normalize();
var sun=Lg.sun,tp=sun.target.position;
sun.position.set(tp.x+_ck.dir.x*100,tp.y+_ck.dir.y*100,tp.z+_ck.dir.z*100);
sun.updateMatrix();sun.updateMatrixWorld(true);
Lg.hemi.groundColor.copy(A.hemiGround).lerp(B.hemiGround,t);
Lg.ambient.color.copy(A.ambCol).lerp(B.ambCol,t).lerp(N.ambCol,lk);
if(Lg.rim){
var rimNight=clamp(nightW+lamps*0.55,0,1);
Lg.rim.color.copy(lin('#FFD296')).lerp(lin('#B8D6FF'),rimNight);
Lg.rim.intensity=0.26+0.14*clamp(A.wu+(B.wu-A.wu)*t,0,1)+0.16*rimNight;
Lg.rim.position.set(-_ck.dir.x*75,Math.max(22,_ck.dir.y*48),-_ck.dir.z*75);
}
}

var wd=A.wd+(B.wd-A.wd)*t,wu=A.wu+(B.wu-A.wu)*t,wn=nightW,s=wd+wu+wn||1;
wd/=s;wu/=s;wn/=s;
var OD=D.over.day,OU=D.over.dusk,ON=D.over.night,KEYS=['top','mid','horizon','deckLight','deckDark','fog','hemi','sun','cloud','sheen','rain'];
for(i=0;i<KEYS.length;i++){
k=KEYS[i];
Ov[k].copy(OD[k]).multiplyScalar(wd).add(_ck.c.copy(OU[k]).multiplyScalar(wu)).add(_ck.c.copy(ON[k]).multiplyScalar(wn));
}
Ov.rainA=OD.rainA*wd+OU.rainA*wu+ON.rainA*wn;
X.dayK=1-wn;
X.dewK=DEW_K.day*wd+DEW_K.dusk*wu+DEW_K.night*wn;
X.cloudBase.copy(A.cloud).lerp(B.cloud,t);
X.starK=A.stars+(B.stars-A.stars)*t;
if(ctx.grassWx)ctx.grassWx.tcPool.value=POOL_K.night*lamps*clamp(wn+0.5*wu,0,1);
setLamps(ctx,lamps);
D.lamps=lamps;
var w=(t<0.5?L.a:L.b);
D.word=w==='night'?'night':w==='evening'?'evening':w==='dusk'||w==='golden'?(lamps>=0.5?'night':'dusk'):'day';
return D.word;
}




function applyWeather(ctx,W){
var X=ctx.wx;
if(!X)return;
var B=X.base,O=X.over,o=W.o,r=W.rain,dark=1-0.14*r,su=ctx.skyUni,L=ctx.lights;
if(su){
su.uTop.value.copy(B.top).lerp(O.top,o).multiplyScalar(dark);
su.uMid.value.copy(B.mid).lerp(O.mid,o).multiplyScalar(dark);
su.uHorizon.value.copy(B.horizon).lerp(O.horizon,o).multiplyScalar(dark);
su.uBottom.value.copy(B.bottom).lerp(O.horizon,o).multiplyScalar(dark);
su.uGlow.value=B.glow*(1-0.92*o);
su.uDisc.value=B.disc*(1-U.smoothstep(0.2,0.55,o));
su.uOvercast.value=o;
su.uDeckLight.value.copy(O.deckLight).multiplyScalar(dark);
su.uDeckDark.value.copy(O.deckDark).multiplyScalar(dark*(1-0.1*r));
}
if(X.fog){
X.fog.color.copy(B.fog).lerp(O.fog,o).multiplyScalar(dark);
X.fog.near=B.near*(1-0.35*o);
X.fog.far=B.far*(1-0.3*o-0.22*r);
if(ctx.myBackground)ctx.myBackground.copy(X.fog.color);
}
if(L){
if(X.dyn){

var dk=X.dayK;
L.sun.intensity=B.sunI*(1-0.74*o*dk)*(1-0.12*r*dk);
L.sun.color.copy(B.sunCol).lerp(O.sun,o*dk);
L.hemi.color.copy(B.hemiCol).lerp(O.hemi,0.75*o*dk);
L.hemi.intensity=B.hemiI*(1+(0.06+0.02*dk)*o);
}else if(!X.night){
L.sun.intensity=B.sunI*(1-0.74*o)*(1-0.12*r);
L.sun.color.copy(B.sunCol).lerp(O.sun,o);
L.hemi.color.copy(B.hemiCol).lerp(O.hemi,0.75*o);
L.hemi.intensity=B.hemiI*(1+0.08*o);
}else L.hemi.intensity=B.hemiI*(1+0.06*o);
L.ambient.intensity=B.ambI+0.06*o;
if(L.rim)L.rim.intensity*=clamp(1-0.45*o,0.35,1);
}
if(ctx.clouds){
if(X.cloudBase)ctx.clouds.material.color.copy(X.cloudBase);else ctx.clouds.material.color.setRGB(1,1,1);
ctx.clouds.material.color.lerp(O.cloud,Math.min(1,o*1.1));
}
if(ctx.starUni)ctx.starUni.uVis.value=(X.starK!==undefined?X.starK:1)*(1-U.smoothstep(0.12,0.5,o));
var gw=ctx.grassWx;
if(gw){gw.tcWet.value=W.wet;gw.tcDew.value=W.dew*X.dewK;gw.tcSheen.value.copy(O.sheen);}
if(ctx.pitchUni)ctx.pitchUni.tcPWet.value=W.pwet;
var ru=ctx.rainUni;
if(ru){
ru.uAmt.value=r;
ru.uSpeed.value=5+7*r;
ru.uLen.value=0.22+0.7*r;
ru.uAlpha.value=O.rainA*(0.75+0.5*r);
ru.uCol.value.copy(O.rain);
ctx.rain.visible=r>0.01;
}
}


function cloudNoiseTexture(){
var S=128,cv=makeCanvas(S,S),g=cv.getContext('2d'),rng=U.makeRng(0x5EED7);
g.fillStyle='rgb(128,128,128)';g.fillRect(0,0,S,S);
for(var i=0;i<70;i++){
var x=rng()*S,y=rng()*S,r=10+rng()*26,v=rng()<0.5?255:0,a=0.1+rng()*0.16;
for(var ox= -1;ox<=1;ox++){
for(var oy= -1;oy<=1;oy++){
var cx=x+ox*S,cy=y+oy*S;
if(cx+r<0||cx-r>S||cy+r<0||cy-r>S)continue;
var gr=g.createRadialGradient(cx,cy,0,cx,cy,r);
gr.addColorStop(0,'rgba('+v+','+v+','+v+','+a+')');gr.addColorStop(1,'rgba('+v+','+v+','+v+',0)');
g.fillStyle=gr;g.fillRect(cx-r,cy-r,r*2,r*2);
}
}
}
return canvasTexture(cv,{linear:true,repeat:true});
}







var RAIN_DROPS={high:2600,mid:1800,low:640,potato:420};
function buildRain(ctx){
var n=RAIN_DROPS[ctx.detail.tier]||RAIN_DROPS.mid,rng=U.makeRng(U.hashString('rain-'+ctx.venue.id));
var pos=new Float32Array(n*12),seed=new Float32Array(n*16),cor=new Float32Array(n*8),idx=new Uint16Array(n*6);
for(var i=0;i<n;i++){
var sx=rng(),sy=rng(),sz=rng(),sw=(i+0.5)/n;
for(var c=0;c<4;c++){
var v=i*4+c;
seed[v*4]=sx;seed[v*4+1]=sy;seed[v*4+2]=sz;seed[v*4+3]=sw;
cor[v*2]=(c&1)?1: -1;cor[v*2+1]=c<2?0:1;
}
var b=i*4,o=i*6;
idx[o]=b;idx[o+1]=b+1;idx[o+2]=b+3;idx[o+3]=b;idx[o+4]=b+3;idx[o+5]=b+2;
}
var g=new THREE.BufferGeometry();
g.setIndex(new THREE.BufferAttribute(idx,1));
g.setAttribute('position',new THREE.BufferAttribute(pos,3));
g.setAttribute('aSeed',new THREE.BufferAttribute(seed,4));
g.setAttribute('aCorner',new THREE.BufferAttribute(cor,2));
var uni=ctx.rainUni={
uTime:{value:0},uAmt:{value:0},uLen:{value:0.5},uSpeed:{value:8},uAlpha:{value:0.3},uPx:{value:0.55},
uWind:{value:new THREE.Vector2(1.2,0.5)},uBox:{value:new THREE.Vector3(34,16,34)},uRes:{value:new THREE.Vector2(1,1)},
uCol:{value:new THREE.Color(1,1,1)}
};
var mat=new THREE.ShaderMaterial({
uniforms:uni,transparent:true,depthWrite:false,fog:false,toneMapped:false,side:THREE.DoubleSide,
vertexShader:[
'attribute vec4 aSeed; attribute vec2 aCorner;',
'uniform float uTime; uniform float uAmt; uniform float uLen; uniform float uSpeed; uniform float uAlpha; uniform float uPx;',
'uniform vec2 uWind; uniform vec3 uBox; uniform vec2 uRes;',
'varying float vA; varying float vE;',
'void main() {',
'  vA = 0.0; vE = aCorner.y;',
'  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);',
'  if (aSeed.w > uAmt) return;',
'  float sp = uSpeed * (0.8 + 0.4 * fract(aSeed.w * 37.1));',
'  vec3 cam = cameraPosition, p;',
'  p.x = cam.x + mod(aSeed.x * uBox.x + uWind.x * uTime - cam.x, uBox.x) - 0.5 * uBox.x;',
'  p.z = cam.z + mod(aSeed.z * uBox.z + uWind.y * uTime - cam.z, uBox.z) - 0.5 * uBox.z;',
'  p.y = cam.y - 0.62 * uBox.y + mod(aSeed.y * uBox.y - uTime * sp - cam.y + 0.62 * uBox.y, uBox.y);',
'  vec3 vel = normalize(vec3(uWind.x, -sp, uWind.y));',
'  vec3 tail = p - vel * uLen * (0.7 + 0.6 * fract(aSeed.w * 91.7));',
'  vec4 c0 = projectionMatrix * viewMatrix * vec4(p, 1.0);',
'  vec4 c1 = projectionMatrix * viewMatrix * vec4(tail, 1.0);',
'  if (c0.w < 0.4 || c1.w < 0.4) return;',
'  vec2 dir = c1.xy / c1.w * uRes - c0.xy / c0.w * uRes; float l = length(dir);',
'  dir = l > 0.001 ? dir / l : vec2(0.0, 1.0);',
'  vec4 c = aCorner.y < 0.5 ? c0 : c1;',
'  float wpx = max(uPx, 0.006 * projectionMatrix[1][1] * uRes.y * 0.5 / c.w);',
'  c.xy += vec2(-dir.y, dir.x) * aCorner.x * wpx * 2.0 / uRes * c.w;',
'  gl_Position = c;',
'  float dist = length(p - cam);',
'  vA = uAlpha * smoothstep(0.5, 2.2, dist) * (1.0 - smoothstep(0.32 * uBox.x, 0.5 * uBox.x, dist));',
'}'].join('\n'),
fragmentShader:[
'uniform vec3 uCol; varying float vA; varying float vE;',
'void main() {',
'  float a = vA * (1.0 - 0.8 * vE);',
'  if (a < 0.004) discard;',
'  gl_FragColor = vec4(uCol, a);',
'  #include <encodings_fragment>',
'}'].join('\n')
});
var mesh=new THREE.Mesh(ctx.geom(g),ctx.mat(mat));
mesh.name='rain';mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=40;
mesh.onBeforeRender=function(renderer){try{renderer.getDrawingBufferSize(uni.uRes.value);}catch(e){}};
ctx.group.add(mesh);
ctx.rain=mesh;
}






function umbrellaGeometry(B){
B=B||new Batch({aux:true});
B.aux=AUX.UMB_SHAFT;
B.beam([0.3,0.92,0.1],[0.06,1.98,0.02],0.035,'#3A3A3A');
B.aux=AUX.UMBRELLA;
var apex=[0.06,2.12,0.02],R=0.68,yRim=1.84,n=8;
for(var i=0;i<n;i++){
var a0=i/n*TAU,a1=(i+1)/n*TAU;
var p0=[0.06+Math.sin(a0)*R,yRim,0.02+Math.cos(a0)*R],p1=[0.06+Math.sin(a1)*R,yRim,0.02+Math.cos(a1)*R];
B.triH(apex,p0,p1,i%2?'#FFFFFF':'#E4E4E4',[0,1,0]);
B.triH(apex,p1,p0,'#8E8E8E',[0,-1,0]);
}
return B;
}






var COVER={HW:3.7,HL:12.3,NX:12,NZ:18,FIX:3.7,R1:0.42,R0:0.15,FROM:17,STAFF_Z:[-10.2,-6.1,-2.0,2.0,6.1,10.2]};
var CT={carry:2.8,down:0.6,hop:0.8,pull:3.8,lay:0.7};
CT.t1=CT.carry;CT.t2=CT.t1+CT.down;CT.t3=CT.t2+CT.hop;CT.t4=CT.t3+CT.pull;CT.end=CT.t4+CT.lay;
function smooth01(t){t=clamp(t,0,1);return t*t*(3-2*t);}






function coverPose(t,on,P){
var C=COVER,k;
P.lift=0;P.walk=0;P.sy=0;
if(t<CT.t1){
k=t/CT.t1;
P.r=C.R1;P.rollX=C.FROM+(C.FIX+C.R1-C.FROM)*k;P.rollY=1.0;P.edge=P.rollX-C.R1;P.walk=1;
if(on){P.sx=P.rollX+C.R1+0.28;P.yaw= -PI/2;}else{P.sx=P.rollX-C.R1-0.28;P.yaw=PI/2;}
}else if(t<CT.t2){
k=smooth01((t-CT.t1)/CT.down);
P.r=C.R1;P.rollX=C.FIX+C.R1;P.rollY=1.0+(C.R1-1.0)*k;P.edge=C.FIX;
P.sx=on?P.rollX+C.R1+0.28:P.rollX-C.R1-0.28;P.yaw=on? -PI/2:PI/2;
}else if(t<CT.t3){
k=(t-CT.t2)/CT.hop;
P.r=C.R1;P.rollX=C.FIX+C.R1;P.rollY=C.R1;P.edge=C.FIX;
if(on){
P.sx=P.rollX+C.R1+0.28+(C.FIX-0.55-(P.rollX+C.R1+0.28))*smooth01(k);
P.sy=Math.sin(PI*clamp(k*1.15-0.05,0,1))*0.78;P.walk=1;P.yaw=k<0.8? -PI/2:PI/2;
}else{P.sx=C.FIX-0.55+0.27*(1-k);P.yaw=PI/2;}
}else if(t<CT.t4){
k=smooth01((t-CT.t3)/CT.pull);
P.edge=C.FIX+(-C.HW-C.FIX)*k;
P.r=C.R0+(C.R1-C.R0)*clamp((P.edge+C.HW)/(2*C.HW),0,1);
P.rollX=C.FIX+P.r;P.rollY=P.r;
P.sx=P.edge-0.55;P.yaw=PI/2;P.walk=1;P.lift=Math.min(1,(t-CT.t3)/0.35);
}else{
k=Math.min(1,(t-CT.t4)/CT.lay);
P.edge= -C.HW;P.r=C.R0;P.rollX=C.FIX+C.R0;P.rollY=C.R0;
P.lift=1-smooth01(k);P.sx= -C.HW-0.55-0.65*smooth01(k);P.yaw=PI/2;P.walk=0.6*(1-k);
}
return P;
}

function coverTexture(ctx){
var W=texSize(512,ctx.detail.textureScale),H=W/4,cv=makeCanvas(W,H),g=cv.getContext('2d'),k=W/512;
var spons=ctx.st.coverSponsor||'COVER POINT INSURANCE  ·  WE\'VE GOT YOU COVERED';
function draw(){
g.setTransform(k,0,0,k,0,0);
g.fillStyle='#ECEDE7';g.fillRect(0,0,512,128);
g.fillStyle='#2E5FA8';g.fillRect(0,9,512,10);g.fillRect(0,109,512,10);
g.fillStyle='#C9CDD2';for(var s=1;s<8;s++)g.fillRect(s*64-1,0,2,128);
g.fillStyle='rgba(0,0,0,0.05)';for(s=0;s<40;s++)g.fillRect((s*97)%512,22+(s*37)%84,18,3);
g.save();g.translate(256,66);g.textAlign='center';g.textBaseline='middle';
g.font=fontStr(34);var tw=g.measureText(spons).width;if(tw>470)g.font=fontStr(Math.floor(34*470/tw));
g.fillStyle='rgba(30,58,110,0.82)';g.fillText(spons,0,0);g.restore();
g.setTransform(1,0,0,1,0,0);
}
draw();
var t=ctx.tex(canvasTexture(cv,{aniso:ctx.aniso}));
ctx.redraws.push(function(){draw();t.needsUpdate=true;});
return t;
}

function coverGeometry(){
var C=COVER,nx=C.NX,nz=C.NZ,pos=[],nor=[],uv=[],roll=[],idx=[],i,j,base;
for(i=0;i<=nx;i++){
for(j=0;j<=nz;j++){
var x= -C.HW+2*C.HW*i/nx,z= -C.HL+2*C.HL*j/nz;
pos.push(x,0,z);nor.push(0,1,0);uv.push(j/nz,i/nx);roll.push(0);
}
}
for(i=0;i<nx;i++){
for(j=0;j<nz;j++){
var a=i*(nz+1)+j,b=a+nz+1;
idx.push(a,a+1,b,b,a+1,b+1);
}
}
base=pos.length/3;
var seg=12;
for(i=0;i<=seg;i++){
var an=i/seg*TAU,cx=Math.cos(an),cy=Math.sin(an);
pos.push(cx,cy,-C.HL,cx,cy,C.HL);nor.push(cx,cy,0,cx,cy,0);uv.push(0,0.3,1,0.3);roll.push(1,1);
}
for(i=0;i<seg;i++){var q=base+i*2;idx.push(q,q+2,q+1,q+1,q+2,q+3);}
var cap=pos.length/3;
pos.push(0,0,-C.HL,0,0,C.HL);nor.push(0,0,-1,0,0,1);uv.push(0.01,0.3,0.99,0.3);roll.push(1,1);
for(i=0;i<seg;i++){idx.push(cap,base+(i+1)*2,base+i*2);idx.push(cap+1,base+i*2+1,base+(i+1)*2+1);}
var g=new THREE.BufferGeometry();
g.setIndex(idx);
g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
g.setAttribute('aRoll',new THREE.Float32BufferAttribute(roll,1));
return g;
}
function patchCovers(mat,uni){
mat.onBeforeCompile=function(sh){
for(var k in uni)sh.uniforms[k]=uni[k];
sh.vertexShader=sh.vertexShader
.replace('#include <common>','#include <common>\nattribute float aRoll;\nuniform float uEdge; uniform float uRollX; uniform float uRollY; uniform float uRollR; uniform float uLift; uniform float uCTime;')
.replace('#include <beginnormal_vertex>','vec3 objectNormal = aRoll > 0.5 ? vec3(position.xy, 0.0) : vec3(0.0, 1.0, 0.0);\n#ifdef USE_TANGENT\n  vec3 objectTangent = vec3(tangent.xyz);\n#endif')
.replace('#include <begin_vertex>',[
'vec3 transformed;',
'if (aRoll > 0.5) transformed = vec3(uRollX + position.x * uRollR, uRollY + position.y * uRollR, position.z);',
'else {',

'  float tcX = position.x + uEdge + '+COVER.HW.toFixed(2)+';',
'  float tcOn = step(uRollX - uRollR - 0.001, tcX);',
'  tcX = min(tcX, uRollX - uRollR);',
'  float tcOff = tcX - uEdge;',
'  float tcY = 0.065 + uLift * 0.9 * (1.0 - smoothstep(0.0, 2.4, tcOff));',
'  tcY += 0.03 * sin(uCTime * 1.6 + position.z * 0.8 + position.x * 1.4) * (0.35 + 0.65 * uLift);',
'  transformed = vec3(mix(tcX, uRollX, tcOn), mix(tcY, uRollY, tcOn), position.z);',
'}'].join('\n'));
};
mat.customProgramCacheKey=function(){return'tc-stadium-covers';};
return mat;
}






function staffGeometry(kit){
var B=new Batch({aux:true});
B.aux=kit?AUX.KIT_LEG:AUX.WALK_LEG;
[-1,1].forEach(function(sg){
var x0=sg<0? -0.18:0.03,x1=sg<0? -0.03:0.18;
B.box(x0,0.1,-0.09,x1,0.9,0.09,'#FFFFFF','t');
B.box(x0-0.01,0,-0.1,x1+0.01,0.12,0.17,kit?'#F4F4F4':'#383838','');
});
B.aux=AUX.SHIRT;
B.box(-0.26,0.86,-0.16,0.26,1.47,0.16,'#FFFFFF','');
B.beam([0.3,1.38,0.0],[0.25,1.02,0.42],0.13,'#FFFFFF');
B.beam([-0.3,1.38,0.0],[-0.25,1.02,0.42],0.13,'#FFFFFF');
if(!kit){
B.aux=AUX.FIXED;
B.box(-0.265,1.08,-0.165,0.265,1.13,0.165,'#E4E6E8','bt');B.box(-0.265,1.26,-0.165,0.265,1.31,0.165,'#E4E6E8','bt');
}
B.aux=AUX.SKIN;
B.box(0.19,0.95,0.38,0.31,1.07,0.5,'#FFFFFF');B.box(-0.31,0.95,0.38,-0.19,1.07,0.5,'#FFFFFF');
B.aux=AUX.STAFF_SKIN;
B.box(-0.2,1.47,-0.18,0.2,1.87,0.2,'#FFFFFF','b');
B.aux=AUX.STAFF_HEAD;
var capCol=kit?'#1E2A44':'#2F5B45';
B.box(-0.215,1.8,-0.195,0.215,1.95,0.215,capCol);B.box(-0.2,1.8,0.21,0.2,1.83,0.4,capCol);
[-1,1].forEach(function(sg){
B.quad([sg*0.025+(sg>0?0: -0.12),1.66,0.202],[sg*0.025+(sg>0?0.12:0),1.66,0.202],[sg*0.025+(sg>0?0.12:0),1.73,0.202],[sg*0.025+(sg>0?0: -0.12),1.73,0.202],'#FFFFFF');
B.quad([sg*0.08-0.018,1.67,0.205],[sg*0.08+0.018,1.67,0.205],[sg*0.08+0.018,1.705,0.205],[sg*0.08-0.018,1.705,0.205],'#101010');
});
B.quad([-0.06,1.565,0.202],[0.06,1.565,0.202],[0.06,1.58,0.202],[-0.06,1.58,0.202],'#5A3A30');
return B.build();
}
var STAFF_KIT={shirts:['#F4F1EA','#D8EE3A','#D8EE3A','#D8EE3A','#D8EE3A','#D8EE3A']};
function buildCovers(ctx){
var uni={uEdge:{value:COVER.FIX},uRollX:{value:COVER.FROM},uRollY:{value:1},uRollR:{value:COVER.R1},uLift:{value:0},uCTime:{value:0}};

var mat=ctx.mat(patchCovers(new THREE.MeshLambertMaterial({map:coverTexture(ctx),polygonOffset:true,polygonOffsetFactor: -4,polygonOffsetUnits: -8}),uni));
var mesh=new THREE.Mesh(ctx.geom(coverGeometry()),mat);
mesh.name='covers';mesh.frustumCulled=false;mesh.visible=false;
ctx.group.add(mesh);
var cm=crowdMaterial(ctx),sg=ctx.geom(staffGeometry(false)),n=COVER.STAFF_Z.length;
var crew=new THREE.InstancedMesh(sg,cm,n),aC=new Float32Array(n*4),rng=U.makeRng(U.hashString('staff-'+ctx.venue.id));
var shirts=(ctx.st.staffKit||STAFF_KIT).shirts;
for(var i=0;i<n;i++){
_m4.makeTranslation(0,-50,0);crew.setMatrixAt(i,_m4);crew.setColorAt(i,lin(shirts[i%shirts.length]));
var sk=rng();aC[i*4]=rng();aC[i*4+1]=sk*sk*0.9+sk*0.1;aC[i*4+2]= -2;aC[i*4+3]=1;
}
sg.setAttribute('aCrowd',new THREE.InstancedBufferAttribute(aC,4));
crew.name='ground-staff';crew.frustumCulled=false;crew.visible=false;
ctx.group.add(crew);
ctx.covers={mesh:mesh,uni:uni,crew:crew,jit:COVER.STAFF_Z.map(function(){return(rng()-0.5)*0.3;})};
}






var WALKERS=16;
function buildWalkers(ctx){
var cm=crowdMaterial(ctx),g=ctx.geom(staffGeometry(true)),mesh=new THREE.InstancedMesh(g,cm,WALKERS);
var aC=new Float32Array(WALKERS*4),rng=U.makeRng(U.hashString('walkers-'+ctx.venue.id));
for(var i=0;i<WALKERS;i++){
_m4.makeTranslation(0,-50,0);mesh.setMatrixAt(i,_m4);mesh.setColorAt(i,lin('#F4F1EA'));
var sk=rng();aC[i*4]=rng();aC[i*4+1]=sk*sk*0.9+sk*0.1;aC[i*4+2]= -3;aC[i*4+3]=1;
}
g.setAttribute('aCrowd',new THREE.InstancedBufferAttribute(aC,4));
mesh.name='walkers';mesh.frustumCulled=false;mesh.visible=false;
ctx.group.add(mesh);
ctx.walkers={mesh:mesh,list:[],t:0,dur:0};
}





var BANNER_LINES={
all:['MUM SAYS HI','I CAME FOR THE PIES','IS IT LUNCH YET?','WAKE ME AT DRINKS','THIS TOOK 4 HOURS','HELLO TELLY',
'SIX = FREE PIE','ASK ME ABOUT MY FOOTWORK','HIT IT HERE!','I BROUGHT A SANDWICH'],
westville:['BRING BACK THE TUCK SHOP','WESTVILLE BORN AND BRED'],
docks:['UNION RATES FOR SIXES','CONTAINER 41 SAYS HI'],
grand:['40,000 PEOPLE AND MY NAN','PUT ME ON THE BIG SCREEN'],
village:['TEA AT FOUR. STRICTLY.','MIND THE COWPATS'],
beach:['SIX IT INTO THE SEA','HAS ANYONE SEEN MY THONG'],
megabowl:['110,000 OF US. 1 OF YOU.','OUT? SAYS WHO?'],
koppie:['BRAAI LIT AT 6AM','JUST NOW MEANS LATER'],
snowline:['COLD BUT COMMITTED','MY HANDS ARE FROZEN TO THIS'],
cay:['ON ISLAND TIME','SIX IT TO THE LIGHTHOUSE'],
event:['WE FLEW 11,000 KM FOR THIS','BRING IT HOME','MY FIRST FINAL AT 71','WE\'VE WAITED YEARS FOR THIS']
};
var BANNER_LOOKS=[['#F4F1EA','#C62828'],['#F7E7A1','#1A237E'],['#CFE3F3','#B71C1C'],['#F4F1EA','#1A237E'],
['#F6C9D2','#311B92'],['#FFFFFF','#1B5E20'],['#1A237E','#FFEB3B'],['#F4F1EA','#111111']];


function drawBanner(g,x,y,w,h,text,L,i,led){
g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
g.fillStyle=L[0];g.fillRect(x,y,w,h);
g.fillStyle='rgba(0,0,0,0.06)';g.fillRect(x,y+h*0.78,w,h*0.22);
g.strokeStyle=L[1];g.lineWidth=2.5;g.beginPath();
g.moveTo(x+5,y+6);g.lineTo(x+w/2,y+5);g.lineTo(x+w-5,y+7);g.lineTo(x+w-6,y+h-6);g.lineTo(x+w/2+2,y+h-5);g.lineTo(x+6,y+h-7);g.closePath();g.stroke();
g.translate(x+w/2,y+h/2+1);g.rotate(((i*37)%7-3)*0.008);
g.textAlign='center';g.textBaseline='middle';
var fs=34;g.font=fontStr(fs);
var tw=g.measureText(text).width;
if(tw>w-26){fs=Math.max(13,Math.floor(fs*(w-26)/tw));g.font=fontStr(fs);}
g.fillStyle=L[1];g.fillText(text,0,1);
g.restore();
if(led){g.fillStyle='rgba(0,0,0,0.3)';g.fillRect(x,y,w,h);}
}
function bannerLines(ctx,ev){
var own=(ctx.st.banners||BANNER_LINES[ctx.venue.id]||[]).slice(),all=BANNER_LINES.all.slice(),rng=U.makeRng(U.hashString('banner-lines-'+ctx.venue.id));
for(var i=all.length-1;i>0;i--){var j=Math.floor(rng()*(i+1)),t=all[i];all[i]=all[j];all[j]=t;}
var out=own.length?[own[0],all[0],own[1]||all[1]]:all.slice(0,BANNERS);
if(ev){var e=BANNER_LINES.event;out[1]=ev.final?e[3]:e[0];out[2]=e[1];}
return out;
}
function bannerLooks(ev){
if(!ev)return BANNER_LOOKS;
var c=ev.def.cols,L=BANNER_LOOKS.slice();
L[1]=[c[0],c[1]];L[2]=[c[1],c[0]];
return L;
}





function buildBanners(ctx){
var Bd=ctx.boards;
if(!Bd|| !Bd.mesh)return;
var spots=ctx.st.bannerAngles||[-24,12,131],seats=ctx.crowdVis&&ctx.crowdVis.length?ctx.crowdVis:[],i,k,n=0;
if(!seats.length)ctx.seatGroups.forEach(function(gp){for(var q=0;q<gp.seats.length;q++)seats.push(gp.seats[q]);});
var dummy=new THREE.Object3D(),m=Bd.mesh,aIdx=m.geometry.attributes.aIdx;
for(i=0;i<spots.length&&n<BANNERS;i++){
var a=spots[i]*DEG,best=null,bestR=1e9;
for(k=0;k<seats.length;k++){
var s=seats[k];
if(angDist(Math.atan2(s.x,-s.z),a)>3.5*DEG)continue;
var r=Math.sqrt(s.x*s.x+s.z*s.z);
if(r<bestR){bestR=r;best=s;}
}
if(!best)continue;
var p=polar(bestR-0.3,a),j=Bd.n+n;
dummy.position.set(p.x,best.y+0.72,p.z);dummy.rotation.set(0,yawToCenter(p.x,p.z)+((n*53)%9-4)*0.012,0);dummy.scale.set(0.5,0.5,0.5);
dummy.updateMatrix();
m.setMatrixAt(j,dummy.matrix);aIdx.array[j]= -(100+n);
n++;
}
m.count=Bd.n+n;m.instanceMatrix.needsUpdate=true;aIdx.needsUpdate=true;
ctx.bannerState={lines:bannerLines(ctx,null),looks:BANNER_LOOKS};
Bd.redraw();
ctx.counts.banners=n;
}




var EVENTS={
world_cup:{title:'WORLD CUP',cols:['#123A8C','#FFFFFF','#F2B705'],logo:'globe',trophy:'urn'},
t20_world_cup:{title:'T20 WORLD CUP',cols:['#C8146A','#FFFFFF','#C8F03C'],logo:'bolt',trophy:'bats'},
champions_cup:{title:'CHAMPIONS CUP',cols:['#0B6B4B','#F4ECD8','#D4AF37'],logo:'shield',trophy:'bowl'},
test_final:{title:'TEST CHAMPIONSHIP',cols:['#6E1A2C','#F4ECD8','#C9A227'],logo:'ball',trophy:'plate'},

continental_cup:{title:'CONTINENTAL CUP',cols:['#0E7C86','#FFFFFF','#F2B705'],logo:'shield',trophy:'bowl'}
};

function eventOf(o){
if(!o||typeof o!=='object'|| !EVENTS[o.kind])return null;
var def=EVENTS[o.kind],fin=o.kind==='test_final'|| !!o.final;
var title=typeof o.title==='string'&&o.title?o.title.toUpperCase():def.title+(fin?' FINAL':'');
var norm=function(c){var s=String(c||'').toUpperCase();try{if(TC.Flags&&TC.Flags.norm)s=TC.Flags.norm(s)||s;}catch(e){}return s;};
var teams=Array.isArray(o.teams)?o.teams.slice(0,2).map(norm).filter(Boolean):[];
var nations=Array.isArray(o.nations)&&o.nations.length?o.nations.map(norm).filter(Boolean):null;
if(!nations){
try{nations=TC.Flags&&TC.Flags.list?TC.Flags.list().map(function(f){return f.code;}):null;}catch(e){nations=null;}
if(!nations|| !nations.length)nations=['ENG','IND','AUS','RSA','NZL','PAK','SRI','WIN','BAN','AFG','IRE','ZIM','NED','SCO','NAM','USA'];
if(o.kind==='champions_cup')nations=nations.slice(0,8);
if(fin&&teams.length===2)nations=teams.slice();
}
teams.forEach(function(t){if(nations.indexOf(t)<0)nations.unshift(t);});
return{kind:o.kind,def:def,final:fin,title:title,nations:nations,teams:teams};
}

function eventLogo(g,logo,x,y,r,cols){
g.save();g.translate(x,y);
g.lineJoin='round';g.lineCap='round';
if(logo==='globe'){
g.fillStyle=cols[2];g.beginPath();g.arc(0,0,r,0,TAU);g.fill();
g.strokeStyle=cols[0];g.lineWidth=r*0.12;
g.beginPath();g.ellipse(0,0,r*0.45,r*0.96,0,0,TAU);g.stroke();
g.beginPath();g.moveTo(-r*0.95,-r*0.3);g.quadraticCurveTo(0,-r*0.05,r*0.95,-r*0.3);g.stroke();
g.beginPath();g.moveTo(-r*0.95,r*0.3);g.quadraticCurveTo(0,r*0.55,r*0.95,r*0.3);g.stroke();
}else if(logo==='bolt'){
g.fillStyle=cols[1];g.beginPath();g.arc(0,0,r,0,TAU);g.fill();
g.fillStyle=cols[2];g.strokeStyle=cols[0];g.lineWidth=r*0.08;
g.beginPath();g.moveTo(r*0.2,-r*0.85);g.lineTo(-r*0.45,r*0.12);g.lineTo(-r*0.02,r*0.12);g.lineTo(-r*0.2,r*0.85);
g.lineTo(r*0.48,-r*0.16);g.lineTo(r*0.04,-r*0.16);g.closePath();g.fill();g.stroke();
}else if(logo==='shield'){
g.fillStyle=cols[2];g.beginPath();g.moveTo(-r*0.8,-r*0.85);g.lineTo(r*0.8,-r*0.85);g.lineTo(r*0.8,-r*0.1);
g.quadraticCurveTo(r*0.7,r*0.65,0,r);g.quadraticCurveTo(-r*0.7,r*0.65,-r*0.8,-r*0.1);g.closePath();g.fill();
star(g,0,-r*0.08,r*0.5,cols[0]);
}else{
g.fillStyle='#B81E2A';g.beginPath();g.arc(0,0,r,0,TAU);g.fill();
g.strokeStyle='#F4ECD8';g.lineWidth=r*0.1;g.setLineDash([r*0.16,r*0.12]);
g.beginPath();g.arc(-r*1.55,0,r*1.45,-0.62,0.62);g.stroke();g.beginPath();g.arc(r*1.55,0,r*1.45,PI-0.62,PI+0.62);g.stroke();
g.setLineDash([]);
g.fillStyle='rgba(255,255,255,0.35)';g.beginPath();g.arc(-r*0.3,-r*0.35,r*0.25,0,TAU);g.fill();
}
g.restore();
}


function dayMark(g,mark,x,y,r,c){
var m=String(mark||'star');
if(m==='ball'||m==='bolt'){eventLogo(g,m,x,y,r,[c.bg,c.fg,c.ac]);return;}
g.save();g.translate(x,y);g.lineCap='round';g.lineJoin='round';
if(m==='ribbon'){

g.strokeStyle='#0E1210';g.lineWidth=r*0.42;
var rib=function(){g.beginPath();g.moveTo(-r*0.55,r*0.95);g.bezierCurveTo(r*0.2,r*0.05,r*0.62,-r*0.55,0,-r*0.92);g.bezierCurveTo(-r*0.62,-r*0.55,-r*0.2,r*0.05,r*0.55,r*0.95);g.stroke();};
rib();g.strokeStyle=c.ac;g.lineWidth=r*0.28;rib();
}else if(m.indexOf('flag:')===0){
var code=m.slice(5),fw=r*2.1,fh=fw/1.5,nx=30,ny=20,cw=fw/nx,chh=fh/ny;
for(var j=0;j<ny;j++)for(var i=0;i<nx;i++){g.fillStyle=flagColor(code,(i+0.5)/nx*1.5,(j+0.5)/ny);g.fillRect(-fw/2+i*cw,-fh/2+j*chh,cw+0.6,chh+0.6);}
g.strokeStyle='#0E1210';g.lineWidth=3;g.strokeRect(-fw/2,-fh/2,fw,fh);
}else if(m==='sun'){
g.fillStyle=c.ac;
for(var k=0;k<12;k++){g.save();g.rotate(k*TAU/12);g.beginPath();g.moveTo(-r*0.12,-r*0.62);g.lineTo(0,-r*1.02);g.lineTo(r*0.12,-r*0.62);g.closePath();g.fill();g.restore();}
g.beginPath();g.arc(0,0,r*0.52,0,TAU);g.fill();
}else star(g,0,0,r,c.ac);
g.restore();
}


function dayCells(base,count,th){
var cells=base.slice(),B=th.boards||[],at=[1,5,9,3,7,11],mark=th.kind==='pink'||th.kind==='red'?'ribbon'
:th.kind==='national'&&th.flag?'flag:'+th.flag:th.kind==='summer'?'sun':th.kind==='historic'?'ball':th.kind==='night'?'bolt':'star';
for(var i=0;i<at.length&&B.length;i++){
if(at[i]>=Math.max(count,2))continue;
var b=B[i%B.length];
cells[at[i]]={text:String(b.text).toUpperCase(),bg:b.bg,fg:b.fg,ac:b.ac,deco:8,mark:mark};
}
return cells;
}

function eventCells(base,count,ev){
var cells=base.slice(),c=ev.def.cols,side=ev.teams.length===2?ev.teams[0]+'  v  '+ev.teams[1]:null;
for(var i=0;i<count;i+=2){
var alt=(i/2)%3,text=alt===1&&side?side:alt===2&&ev.final?'THE FINAL':ev.title;
cells[i]={text:text,bg:alt===2?c[1]:c[0],fg:alt===2?c[0]:c[1],ac:c[2],deco:7,logo:ev.def.logo,cols:c};
}
cells[CELL.TONK]={text:ev.title,bg:c[0],fg:c[1],ac:c[2],deco:7,logo:ev.def.logo,cols:c};
return cells;
}



function inCircle(x,y,cx,cy,r){return(x-cx)*(x-cx)+(y-cy)*(y-cy)<r*r;}
function unionCanton(x,y){
var u=x/0.75,v=y/0.5,dx=Math.abs(u-0.5),dy=Math.abs(v-0.5);
if(dx<0.09||dy<0.12)return'#C8102E';
if(dx<0.16||dy<0.22)return'#FFFFFF';
if(Math.abs(u-v)<0.1||Math.abs(u-(1-v))<0.1)return Math.abs(u-v)<0.05||Math.abs(u-(1-v))<0.05?'#C8102E':'#FFFFFF';
return'#012169';
}
var FLAG_ART={
NAM:function(x,y){if(inCircle(x,y,0.28,0.24,0.1))return'#FFCE00';var s=y-(1-x/1.5);return Math.abs(s)<0.1?'#D21034':Math.abs(s)<0.15?'#FFFFFF':s<0?'#003580':'#009543';},
RSA:function(x,y){
var t=Math.abs(y-0.5),k=t+x*0.6;
if(k<0.27)return'#000000';if(k<0.32)return'#FFB612';
if(k<0.42||(t<0.1&&x>0.3))return'#007749';if(k<0.48||(t<0.16&&x>0.3))return'#FFFFFF';
return y<0.5?'#E03C31':'#001489';
},
ENG:function(x,y){return Math.abs(x-0.75)<0.11||Math.abs(y-0.5)<0.11?'#CE1124':'#FFFFFF';},
IND:function(x,y){if(inCircle(x,y,0.75,0.5,0.12))return'#000080';return y<1/3?'#FF9933':y>2/3?'#138808':'#FFFFFF';},
AUS:function(x,y){
if(x<0.75&&y<0.5)return unionCanton(x,y);
if(inCircle(x,y,0.375,0.76,0.1)||inCircle(x,y,1.12,0.22,0.05)||inCircle(x,y,1.3,0.48,0.05)||inCircle(x,y,1.12,0.82,0.055)||inCircle(x,y,0.94,0.52,0.05))return'#FFFFFF';
return'#012169';
},
NZL:function(x,y){
if(x<0.75&&y<0.5)return unionCanton(x,y);
var st=[[1.12,0.24],[1.3,0.5],[1.12,0.82],[0.95,0.48]];
for(var i=0;i<st.length;i++){if(inCircle(x,y,st[i][0],st[i][1],0.045))return'#CC142B';if(inCircle(x,y,st[i][0],st[i][1],0.07))return'#FFFFFF';}
return'#012169';
},
PAK:function(x,y){
if(x<0.375)return'#FFFFFF';
if(inCircle(x,y,0.95,0.52,0.27)&& !inCircle(x,y,1.03,0.46,0.24))return'#FFFFFF';
if(inCircle(x,y,1.13,0.36,0.06))return'#FFFFFF';
return'#01411C';
},
SRI:function(x,y){
if(x<0.05||x>1.45||y<0.07||y>0.93)return'#FFBE29';
if(x<0.19)return'#00534E';if(x<0.33)return'#EB7400';if(x<0.38)return'#FFBE29';
return inCircle(x,y,0.9,0.5,0.18)?'#FFBE29':'#8D153A';
},
WIN:function(x,y){if(inCircle(x,y,0.75,0.48,0.26))return'#F2B230';return y>0.78&&y<0.86?'#F2B230':'#7A1B34';},
BAN:function(x,y){return inCircle(x,y,0.68,0.5,0.3)?'#F42A41':'#006A4E';},
AFG:function(x,y){if(inCircle(x,y,0.75,0.5,0.15))return'#FFFFFF';return x<0.5?'#000000':x<1.0?'#D32011':'#007A36';},
IRE:function(x,y){
if(inCircle(x,y,0.75,0.36,0.09)||inCircle(x,y,0.65,0.52,0.09)||inCircle(x,y,0.85,0.52,0.09)||(Math.abs(x-0.75)<0.025&&y>0.5&&y<0.78))return'#FFFFFF';
return'#0F8A4A';
},
ZIM:function(x,y){
var t=Math.abs(y-0.5);
if(inCircle(x,y,0.2,0.5,0.07))return'#D40000';
if(t+x*0.75<0.47)return'#FFFFFF';if(t+x*0.75<0.52)return'#000000';
return['#319208','#FFD200','#D40000','#000000','#D40000','#FFD200','#319208'][Math.min(6,Math.floor(y*7))];
},
NED:function(x,y){return y<1/3?'#AE1C28':y>2/3?'#21468B':'#FFFFFF';},
SCO:function(x,y){return Math.abs(y-x/1.5)<0.1||Math.abs(y-(1-x/1.5))<0.1?'#FFFFFF':'#005EB8';},
USA:function(x,y){
if(x<0.62&&y<7/13)return(Math.floor(x*14)+Math.floor(y*14))%3===0?'#FFFFFF':'#3C3B6E';
return Math.floor(y*13)%2?'#FFFFFF':'#B22234';
},


NEP:function(x,y){
if(x<0.08||x>1.42||y<0.08||y>0.92)return'#003893';
return inCircle(x,y,0.45,0.32,0.1)||inCircle(x,y,0.45,0.68,0.13)?'#FFFFFF':'#DC143C';
},
CAN:function(x,y){return x<0.375||x>1.125||inCircle(x,y,0.75,0.5,0.18)?'#D52B1E':'#FFFFFF';},
UAE:function(x,y){if(x<0.375)return'#FF0000';return y<1/3?'#00732F':y>2/3?'#000000':'#FFFFFF';},
OMA:function(x,y){if(x<0.375)return'#DF1A23';return y<1/3?'#FFFFFF':y>2/3?'#007E3C':'#DF1A23';},

ITA:function(x){return x<0.5?'#009246':x<1?'#FFFFFF':'#CE2B37';},
PNG:function(x,y){if(y<x/1.5)return inCircle(x,y,1.05,0.3,0.14)?'#FCD116':'#CE1126';return'#000000';}
};

function flagColor(code,x,y){
var f=FLAG_ART[code];
if(f)return f(x,y);
var cols=null;
try{if(TC.Flags&&TC.Flags.list)TC.Flags.list().forEach(function(e){if(e.code===code)cols=e.colors;});}catch(e){cols=null;}
if(!cols|| !cols.length)cols=['#D8D8D8','#8A8A8A'];
return cols[Math.min(cols.length-1,Math.floor(y*cols.length))];
}


function flagOnPole(B,code,h,fw,fh,nu,nv){
var FLAG_NU=nu,FLAG_NV=nv;
B.aux=AUX.POLE;
B.box(-0.06,0,-0.06,0.06,h,0.06,'#D9DCE0','b');
B.box(-0.1,h,-0.1,0.1,h+0.16,0.1,'#C9A227','b');
var col=[],i,j;
for(j=0;j<FLAG_NV;j++)for(i=0;i<FLAG_NU;i++)col.push(flagColor(code,(i+0.5)/FLAG_NU*1.5,(j+0.5)/FLAG_NV));

var N=[[0,0,1],[0,0,1],[0,0,1]],AC=AUX.CLOTH;
for(j=0;j<FLAG_NV;j++){
for(i=0;i<FLAG_NU;i++){
var u0=i/FLAG_NU,u1=(i+1)/FLAG_NU,y0=h-0.05-j*fh/FLAG_NV,y1=h-0.05-(j+1)*fh/FLAG_NV;
var x0=0.06+u0*fw,x1=0.06+u1*fw,c=col[j*FLAG_NU+i],f0=AC+u0*0.98,f1=AC+u1*0.98;
B.auxV=[f0,f1,f0];B.tri([x0,y1,0],[x1,y1,0],[x0,y0,0],c,null,1,N);
B.auxV=[f1,f1,f0];B.tri([x1,y1,0],[x1,y0,0],[x0,y0,0],c,null,1,N);
}
}
B.auxV=null;
}





function buildDressing(ctx,ev){
var tier=ctx.detail.tier,R=Cfg.BOARDS_RADIUS+2.3,n=tier==='potato'?14:tier==='low'?16:20,poles=[],i,B=new Batch({aux:true});
var grid=tier==='potato'?[6,4]:tier==='low'?[8,5]:[12,8];
var H=8.5,FW=2.7,FH=1.8,nat=ev.nations.length?ev.nations:['ENG'];
for(i=0;i<n;i++){
var a=(i+0.5)/n*TAU;
if(angDist(a,0)<12*DEG||angDist(a,PI)<12*DEG)continue;
poles.push(a);
}
poles.forEach(function(a,k){
var p=polar(R,a);

B.frame(p.x,0,p.z,yawToCenter(p.x,p.z)+0.35);
flagOnPole(B,nat[k%nat.length],H,FW,FH,grid[0],grid[1]);
});
B.identity();
var cols=ev.def.cols;
for(i=0;i<poles.length;i++){
var a0=poles[i],a1=poles[(i+1)%poles.length];
if(angDist(a0,a1)>25*DEG)continue;
var pa=polar(R,a0),pb=polar(R,a1),m=12;
for(var q=0;q<m;q++){
var t0=q/m,t1=(q+0.8)/m,sag=function(t){return H-1.6-1.1*4*t*(1-t);};
var A=[pa.x+(pb.x-pa.x)*t0,sag(t0),pa.z+(pb.z-pa.z)*t0],Bp=[pa.x+(pb.x-pa.x)*t1,sag(t1),pa.z+(pb.z-pa.z)*t1];
var tip=[(A[0]+Bp[0])/2,(A[1]+Bp[1])/2-0.55,(A[2]+Bp[2])/2],c=cols[q%3];

var dx=Bp[0]-A[0],dz=Bp[2]-A[2],dl=Math.sqrt(dx*dx+dz*dz)||1,mx= -(A[0]+Bp[0]),mz= -(A[2]+Bp[2]);
var px=dz/dl,pz= -dx/dl;
if(px*mx+pz*mz<0){px= -px;pz= -pz;}
var nn=[px*0.6,0.8,pz*0.6],NN=[nn,nn,nn];
var fx=(Bp[1]-A[1])*(tip[2]-A[2])-(Bp[2]-A[2])*(tip[1]-A[1]),fz=(Bp[0]-A[0])*(tip[1]-A[1])-(Bp[1]-A[1])*(tip[0]-A[0]);
if(fx*px+fz*pz>=0){B.auxV=[AUX.CLOTH,AUX.CLOTH,AUX.CLOTH+0.6];B.tri(A,Bp,tip,c,null,1,NN);}
else{B.auxV=[AUX.CLOTH,AUX.CLOTH+0.6,AUX.CLOTH];B.tri(A,tip,Bp,c,null,1,NN);}
}
}
B.auxV=null;
var geo=ctx.geom(B.build());
var mesh=new THREE.InstancedMesh(geo,crowdMaterial(ctx),1);
mesh.setMatrixAt(0,_m4.identity());mesh.setColorAt(0,lin('#FFFFFF'));
geo.setAttribute('aCrowd',new THREE.InstancedBufferAttribute(new Float32Array([0.3,0.5,-1,1]),4));
geo.computeBoundingSphere();
mesh.name='event-dressing';mesh.frustumCulled=false;
return mesh;
}



function metal(hi,mid,lo){
return function(nx,ny,nz){return ny>0.55?hi:ny< -0.4?lo:Math.abs(nx)<0.38&&nz>0?hi:mid;};
}
var GOLD=metal('#FFE07A','#E0A923','#8E6512'),SILVER=metal('#F4F6F8','#B9C0C8','#6E767F');
function lathe(B,pts,seg,colFn,x,y,z){
var v=pts.map(function(p){return new THREE.Vector2(p[0],p[1]);}),g=new THREE.LatheGeometry(v,seg||12);
B.geo(g,colFn,new THREE.Matrix4().makeTranslation(x||0,y||0,z||0));
g.dispose();
}





function trophyGeometry(kind){
var B=new Batch({jitter:0});
lathe(B,[[0,0],[0.15,0],[0.15,0.07],[0.13,0.08],[0.13,0.13],[0.1,0.14],[0,0.14]],10,metal('#3A3330','#241F1C','#140F0C'));
if(kind==='urn'){
lathe(B,[[0,0.14],[0.06,0.14],[0.04,0.2],[0.035,0.26],[0.09,0.3],[0.15,0.38],[0.16,0.46],[0.13,0.54],[0.08,0.58],[0.07,0.61],[0.1,0.63],[0,0.66]],14,GOLD);
lathe(B,[[0,0.62],[0.03,0.66],[0.04,0.7],[0.03,0.74],[0,0.76]],10,metal('#E8484E','#B81E2A','#7A1018'));
[-1,1].forEach(function(sg){
var t=new THREE.TorusGeometry(0.075,0.016,5,10,PI*1.25);
B.geo(t,GOLD,new THREE.Matrix4().makeRotationZ(sg>0? -PI*0.62:PI*0.62-PI*1.25+PI).setPosition(sg*0.165,0.47,0));
t.dispose();
});
}else if(kind==='bats'){
for(var b=0;b<3;b++){
var a=b/3*TAU,m=new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeRotationX(-0.2));
B.push(m.setPosition(Math.sin(a)*0.07,0.14,Math.cos(a)*0.07));
B.box(-0.035,0,-0.012,0.035,0.36,0.012,GOLD(0,0,1));B.box(-0.035,0,-0.026,0.035,0.36,-0.012,GOLD(0,0.7,0));
B.cyl(0,0.36,0,0.012,0.012,0.16,6,GOLD(1,0,0),true,false);
B.pop();
}
var ball=new THREE.IcosahedronGeometry(0.075,1);
B.geo(ball,SILVER,new THREE.Matrix4().makeTranslation(0,0.66,0));ball.dispose();
}else if(kind==='bowl'){
lathe(B,[[0,0.14],[0.05,0.14],[0.03,0.22],[0.025,0.38],[0.06,0.42],[0.2,0.47],[0.24,0.54],[0.22,0.55],[0.17,0.5],[0,0.49]],16,GOLD);
lathe(B,[[0.2,0.47],[0.215,0.49],[0.2,0.5]],16,SILVER);
}else{


lathe(B,[[0,0.14],[0.06,0.14],[0.04,0.18],[0.03,0.22],[0.055,0.24],[0.03,0.26],[0.03,0.3],[0,0.32]],10,GOLD);


var lean=new THREE.Matrix4().makeTranslation(0,0.52,0).multiply(new THREE.Matrix4().makeRotationX(-0.5)).multiply(new THREE.Matrix4().makeTranslation(0,-0.52,0));
[-1,1].forEach(function(sg){
var arm=new THREE.TorusGeometry(0.258,0.013,4,8,PI*0.28);
B.geo(arm,GOLD,lean.clone().multiply(new THREE.Matrix4().makeRotationZ(sg>0? -PI*0.5:PI*1.22).setPosition(0,0.52,0)));
arm.dispose();
});
var disc=new THREE.CylinderGeometry(0.22,0.22,0.022,20);
B.geo(disc,metal('#EADFC2','#BBA67A','#6E6147'),lean.clone().multiply(new THREE.Matrix4().makeRotationX(PI/2).setPosition(0,0.52,0)));disc.dispose();
var rim=new THREE.TorusGeometry(0.22,0.026,5,24);
B.geo(rim,GOLD,lean.clone().multiply(new THREE.Matrix4().makeTranslation(0,0.52,0)));rim.dispose();
var ring=new THREE.TorusGeometry(0.13,0.011,4,20);
B.geo(ring,GOLD,lean.clone().multiply(new THREE.Matrix4().makeTranslation(0,0.52,0.012)));ring.dispose();
var boss=new THREE.IcosahedronGeometry(0.045,1);
B.geo(boss,GOLD,lean.clone().multiply(new THREE.Matrix4().makeTranslation(0,0.52,0.02)));boss.dispose();
}
return B.build();
}

var TEAM_COLS={IND:['#1E5AA8','#FF8A1E'],AUS:['#F2C230','#1F6B3A'],ENG:['#1E3A8A','#C8102E'],RSA:['#007749','#FFB612'],
NZL:['#161616','#F4F4F4'],PAK:['#01411C','#2E8B57'],SRI:['#1E3A8A','#FFBE29'],WIN:['#7A1B34','#F2B230'],BAN:['#006A4E','#F42A41'],
AFG:['#1E5AA8','#D32011'],IRE:['#0F8A4A','#F4F4F4'],ZIM:['#D40000','#FFD200'],NED:['#FF6A00','#21468B'],SCO:['#005EB8','#F4F4F4'],
NAM:['#003580','#D21034'],USA:['#1E3A8A','#B22234'],NEP:['#1E4FA0','#DC143C'],CAN:['#D52B1E','#F4F4F4'],
UAE:['#00732F','#FF0000'],OMA:['#DF1A23','#007E3C'],
ITA:['#1F5FBF','#F4F4F4'],PNG:['#CE1126','#FCD116']};
function teamCols(code){
if(TEAM_COLS[code])return TEAM_COLS[code];
var c=flagColor(code,0.75,0.2),d=flagColor(code,0.75,0.8);
return[c,d];
}















var STAGE={z: -47,w:12,d:5,h:0.9};



var STAND_TABLE={w:7.2,d:3.2,h:0.32,bw:9.6,by:2.9,bh:2.0,wing:4.4};
var GRASS_X= -12;

var CLUB_SET={bw:3.0,bh:2.6,bz: -2.5,bx:0,tx:0,tz: -0.75};


var STAGE_RISER={zf: -0.35,zb: -1.45,h:0.3,z0: -2.05,z1: -0.9,w:3.75};
var TABLE_RISER={zf: -0.5,zb: -1.23,h:0.22,z0: -1.55,z1: -0.85,w:3.45};
var CLUB_ROWS={zf: -0.1,zb: -1.4,take:0.7,ox:1.15,oz:1.0};
var STAGE_DEFAULT={title:'CHAMPIONS',cols:['#14264A','#F4ECD8','#C9A227'],logo:'ball',trophy:'urn'};



var BD_W=STAGE.w+0.6,BD_WIDE=0.94,BD_SAFE=0.86;



var BD_LAYOUT={vh:200,words:[9,92],rep:101,pitch:104,tiles:['MATCHDAY CRICKET','BIG BAT BANK']};
function tableLayout(){
var T=STAND_TABLE,k=512/T.bw,rep=T.bh*k;
return{vh:(T.h+T.by+T.bh)*k,words:[8,rep-9],rep:rep,pitch:100,board:true,tiles:['MATCHDAY CRICKET','CREASE COLA']};
}
function clubLayout(){
var S=CLUB_SET,k=512/S.bw;
return{vh:S.bh*k,words:[12,0.27*S.bh*k],rep:0.31*S.bh*k,pitch:150,board:true,light:true,plain:true,tiles:['WESTVILLE HARDWARE','LAWN & ORDER']};
}

function hexShade(hex,f){
var c=hexRgb(hex),o='#';
for(var i=0;i<3;i++){var s=Math.round(clamp(c[i]*f,0,255)).toString(16);o+=s.length<2?'0'+s:s;}
return o;
}




function backdropShare(viewW,bdW){
bdW=bdW>0?bdW:BD_W;
if(!(typeof viewW==='number'&&isFinite(viewW)&&viewW>0)){
var w=0,h=0;
try{w=window.innerWidth;h=window.innerHeight;}catch(e){}
if(!(w>0&&h>0))return 1;
var a=w/h,fov=56+(32-56)*U.smoothstep(0.8,1.2,a);
viewW=2*13.4*Math.tan(fov*DEG/2)*a*bdW/BD_W;
}
return clamp(Math.round(viewW/bdW*50)/50,0.2,1);
}

function standOf(t){return t==='none'||t==='club'?'none':t==='table'||t==='domestic'?'table':'stage';}

function splitLine(g,s){
var best=[s],bw=Infinity,i=0;
while((i=s.indexOf(' ',i+1))>0){
var a=s.slice(0,i).trim(),b=s.slice(i+1).trim();
if(!a|| !b)continue;
var w=Math.max(g.measureText(a).width,g.measureText(b).width);
if(w<bw){bw=w;best=[a,b];}
}
return best;
}


function boardTitle(t){
var s=String(t||'').replace(/\s+/g,' ').trim();
return/^CHAMPIONS!?$/i.test(s)?'':s.replace(/\s+CHAMPIONS!?$/i,'');
}












function drawBackdrop(cv,def,title,winner,share,L){
L=L||BD_LAYOUT;

if(L.light)def={cols:[def.cols[1],def.cols[0],'#B81E2A'],logo:def.logo};


if(L.plain)winner='';
var k=cv.width/512,c=def.cols,g=cv.getContext('2d'),vh=L.vh;


title=boardTitle(title);
share=share>0?Math.min(1,share):1;
var wide=share>=BD_WIDE,view=wide?512:512*share,vx0=256-view/2;
g.setTransform(k,0,0,k,0,0);
g.clearRect(0,0,512,vh);

var wt=L.words[0],wb=L.words[1],rt=L.rep;
var bg=g.createLinearGradient(0,0,0,rt);
bg.addColorStop(0,shade(c[0],1.25));bg.addColorStop(1,shade(c[0],0.8));
g.fillStyle=bg;g.fillRect(0,0,512,rt);
if(L.grand){

g.save();g.beginPath();g.rect(0,0,512,rt);g.clip();
g.translate(256,wb+30);g.globalAlpha=0.16;
for(var r=0;r<22;r++){g.rotate(TAU/22);g.fillStyle=c[2];g.beginPath();g.moveTo(0,0);g.lineTo(-20,-340);g.lineTo(20,-340);g.closePath();g.fill();}
g.restore();
}else if(!L.board){

[vx0+view*0.22,vx0+view*0.78].forEach(function(x){
var rg=g.createRadialGradient(x,0,2,x,0,view*0.42);
rg.addColorStop(0,'rgba(255,246,216,0.22)');rg.addColorStop(1,'rgba(255,246,216,0)');
g.fillStyle=rg;g.fillRect(0,0,512,rt);
});
}

g.fillStyle=shade(c[0],L.light?0.9:L.board?0.62:0.55);g.fillRect(0,rt,512,vh-rt);
drawRepeat(g,def,L,view,vx0,rt);

g.fillStyle=c[2];g.fillRect(0,rt-3,512,3);g.fillRect(0,0,512,2.5);g.fillRect(0,vh-2.5,512,2.5);
if(L.grand){g.fillStyle=shade(c[2],1.2);g.fillRect(0,4,512,1.2);g.fillRect(0,rt-5.5,512,1.2);}

var cw=Math.max(110,view*BD_SAFE),mark=0;

if(wide&& !L.board){
var mr=Math.min(30,(wb-wt)*0.3);
eventLogo(g,def.logo,30+mr,(wt+wb)/2,mr,c);eventLogo(g,def.logo,482-mr,(wt+wb)/2,mr,c);
cw=Math.min(cw,512-2*(30+2*mr+12));
}
drawWords(g,def,title,winner,cw,wt,wb,mark,!!L.grand,!!L.light);
g.setTransform(1,0,0,1,0,0);
}


function drawWords(g,def,title,winner,cw,top,bottom,mark,grand,light){
var c=def.cols,side=mark?2*mark+10:0;
var px=function(t,p,maxW){g.font=fontStr(p);var w=g.measureText(t).width;return w>maxW?Math.max(5,p*maxW/w):p;};
var tP=title?px(title,30,cw-2*side-4):0,cP=px('CHAMPIONS',74,cw-6),lines=[],wP=0;
if(winner){
lines=[winner];wP=px(winner,38,cw-6);
if(wP<30){
var two=(function(){g.font=fontStr(38);return splitLine(g,winner);})();
if(two.length===2){var p2=Math.min(px(two[0],38,cw-6),px(two[1],38,cw-6));if(p2>wP*1.12){lines=two;wP=p2;}}
}
}

var CAP=0.74,gap=function(p){return Math.max(3,p*0.2);};
var tH=Math.max(tP*CAP,title?mark*1.6:0),cH=cP*CAP,wH=lines.length?wP*CAP*lines.length+(lines.length-1)*wP*0.22:0;
var room=bottom-top,need=function(){return tH+cH+wH+(tH?gap(cP):0)+(wH?gap(cP):0);};


if(need()>room&&(tH||wH)){
var rest=room-cH-(tH?gap(cP):0)-(wH?gap(cP):0),fl=Math.max(tH?0.34*cP/tP:0,wH?0.5*cP/wP:0);
var fr=Math.min(1,Math.max(fl,rest/(tH+wH)));
tP*=fr;wP*=fr;tH*=fr;wH*=fr;mark*=fr;
}
var f=need()>room?room/need():1;
tP*=f;cP*=f;wP*=f;tH*=f;cH*=f;wH*=f;mark*=f;
var g1=tH?gap(cP):0,g2=wH?gap(cP):0;

var spare=room-(tH+cH+wH+g1+g2);
if(spare>0){var add=Math.min(spare*0.4,cP*0.12);if(g1)g1+=add;if(g2)g2+=add;spare-=(g1?add:0)+(g2?add:0);}
var y=top+Math.max(0,spare)/2;
g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';
if(tH){
var ty=y+tH/2;
if(mark){eventLogo(g,def.logo,256-cw/2+mark+2,ty,mark,c);eventLogo(g,def.logo,256+cw/2-mark-2,ty,mark,c);}
g.font=fontStr(tP);g.fillStyle=c[1];g.fillText(title,256,ty+tP*CAP/2);
y+=tH+g1;
}
g.font=fontStr(cP);g.lineWidth=Math.max(2.5,9*cP/70);g.strokeStyle=light?'rgba(0,0,0,0.14)':'rgba(0,0,0,0.5)';
g.strokeText('CHAMPIONS',256,y+cH);
if(grand){var gg=g.createLinearGradient(0,y,0,y+cH);gg.addColorStop(0,shade(c[2],1.35));gg.addColorStop(1,c[2]);g.fillStyle=gg;}else g.fillStyle=c[2];
g.fillText('CHAMPIONS',256,y+cH);
y+=cH+g2;
g.font=fontStr(wP);g.fillStyle=c[1];
for(var i=0;i<lines.length;i++)g.fillText(lines[i],256,y+wP*CAP+i*wP*(CAP+0.22));
}





var REPEAT={MIN:3,ROW:0.5,ROWS:2};
function drawRepeat(g,def,L,view,vx0,top){
var c=def.cols,words=L.tiles&&L.tiles.length?L.tiles:['MATCHDAY CRICKET'],want=L.pitch||100;
var n=Math.max(REPEAT.MIN,Math.round(view/want));
if(n%2===0)n=view/(n-1)<=want*1.3?n-1:n+1;
var pitch=view/n,rowH=Math.max(18,Math.min(pitch*REPEAT.ROW,(L.vh-top-4)/REPEAT.ROWS)),mid=(n-1)/2;


var rows=Math.max(1,Math.floor((L.vh-top-4)/rowH)),y0=top+(L.vh-top-rows*rowH)/2;
g.save();g.beginPath();g.rect(0,top,512,L.vh-top);g.clip();
g.textAlign='center';g.textBaseline='middle';
for(var r=0;r<rows;r++){
var cy=y0+(r+0.5)*rowH;
for(var i=0;i<n;i++){
if(i===mid)continue;
var cx=vx0+(i+0.5)*pitch;
if((i+r)%2===0){
g.globalAlpha=0.6;eventLogo(g,def.logo,cx,cy,rowH*0.24,c);
}else{
var t=words[((r>>1)+Math.abs(i))%words.length],p=Math.min(rowH*0.3,22);
g.font=fontStr(p);var w=g.measureText(t).width;
if(w>pitch*0.8){p=p*pitch*0.8/w;g.font=fontStr(p);}
g.globalAlpha=0.42;g.fillStyle=c[1];g.fillText(t,cx,cy);
}
}
}
g.restore();
g.globalAlpha=1;
}



function setWings(S,E,x0,z,len,h,c,grand){
var a=35*DEG,body=hexShade(c[0],1.05),trim=c[2];
[-1,1].forEach(function(sg){
var yaw=sg>0? -a:PI+a;
S.frame(sg*x0,0,z,yaw);E.frame(sg*x0,0,z,yaw);
S.box(0,0,-0.1,len,h,0,body,'b');
S.box(0,h-0.1,-0.11,len,h,0.01,trim,'b');
S.box(len-0.08,0,-0.11,len,h,0.01,trim,'b');
S.box(0,0,-0.11,len,0.12,0.01,trim,'b');
if(grand)for(var i=1;i<4;i++)E.box(len*i/4-0.035,0.3,0.005,len*i/4+0.035,h-0.3,0.02,'#FFD98A');
});
}












var TEAM={front:[-0.53,1.6,-1.63,2.7,-2.73],back:[0,-1.09,1.09,-2.19,2.19,-3.28,3.28],among:0.5,
order:['f0','f1','f2','b0','b1','b2','f3','f4','b3','b4','b5','b6']};
function teamSpots(x0,zf,zb,yb){
var out=[];
TEAM.order.forEach(function(k){
var back=k.charAt(0)==='b',dx=(back?TEAM.back:TEAM.front)[+k.slice(1)];
out.push({x:x0+dx,z:back?zb:zf,y:back?yb:0});
});
return{spots:out,among:{x:x0+TEAM.among,z:zf}};
}
function buildStage(ctx,def,title,winner,share,stand){
stand=standOf(stand);
if(stand==='table')return buildTable(ctx,def,title,winner,share);
if(stand==='none')return buildGrass(ctx,def,title,winner,share);
var grp=new THREE.Group(),z=STAGE.z,hw=STAGE.w/2,hd=STAGE.d/2,h=STAGE.h,c=def.cols,s,grand= !!def.grand;
grp.name='stage';
var S=new Batch({jitter:0.03,rng:U.makeRng(77)}),E=new Batch();
S.frame(0,0,z,0);E.frame(0,0,z,0);
S.box(-hw,0,-hd,hw,h,hd,'#1C1E26','b');
S.box(-hw-0.03,0.08,hd,hw+0.03,h-0.1,hd+0.04,c[0],'b');
S.box(-hw-0.03,h-0.1,hd,hw+0.03,h,hd+0.05,c[2],'b');
S.box(-hw,h,-hd,hw,h+0.03,hd,'#2A2D38','b');

if(grand)E.box(-hw,h-0.075,hd+0.05,hw,h-0.035,hd+0.065,'#FFE7A6');
for(s=0;s<3;s++){
var z0=hd+(2-s)*0.42,z1=z0+0.42,sh=(s+1)*h/3;
S.box(-1.5,0,z0,1.5,sh,z1,'#2A2D38','b');
S.box(-0.85,sh,z0,0.85,sh+0.015,z1,'#B81E2A','b');
}
S.box(-0.85,h+0.03,hd-2.6,0.85,h+0.045,hd,'#B81E2A','b');

var RS=STAGE_RISER,tm=teamSpots(0,z+RS.zf,z+RS.zb,RS.h);
S.box(-RS.w,h,RS.z0,RS.w,h+RS.h,RS.z1,'#23262F','b');
S.box(-RS.w,h+RS.h-0.03,RS.z1,RS.w,h+RS.h,RS.z1+0.02,c[2],'b');


var pz0=hd-1.25,pz1=hd-0.45,pc=(pz0+pz1)/2,pr=0.28;
S.box(-0.42,h,pc-0.42,0.42,h+0.12,pc+0.42,'#2A2D38','b');
S.box(-pr,h+0.12,pc-pr,pr,h+0.94,pc+pr,c[0],'b');
S.box(-pr-0.02,h+0.12,pc-pr-0.02,pr+0.02,h+0.17,pc+pr+0.02,c[2],'b');
S.box(-pr-0.02,h+0.86,pc-pr-0.02,pr+0.02,h+0.91,pc+pr+0.02,c[2],'b');
S.push(new THREE.Matrix4().makeRotationX(PI/2).setPosition(0,h+0.55,pc+pr));
S.cyl(0,0,0,0.14,0.14,0.02,16,c[2],true,false);
S.cyl(0,0.02,0,0.1,0.1,0.008,16,hexShade(c[0],1.15),true,false);
S.cyl(0,0.028,0,0.05,0.05,0.008,12,'#B81E2A',true,false);
S.pop();
S.box(-pr-0.06,h+0.94,pc-pr-0.06,pr+0.06,h+1.0,pc+pr+0.06,c[2],'b');
S.box(-0.22,h+1.0,pc-0.22,0.22,h+1.06,pc+0.22,'#16161C','b');
[-1,1].forEach(function(sg){
var x=sg*(hw+0.6);
[[-0.35,-0.35],[0.35,-0.35],[-0.35,0.35],[0.35,0.35]].forEach(function(q){S.box(x+q[0]-0.05,0,q[1]-0.05,x+q[0]+0.05,6.6,q[1]+0.05,'#B9C0C8','b');});
for(var y=0.6;y<6.4;y+=0.9)S.beam([x-0.35,y,0.35],[x+0.35,y+0.9,0.35],0.04,'#B9C0C8');
S.box(x-0.5,0,-0.5,x+0.5,0.12,0.5,'#2A2D38','b');
});
S.box(-hw-1,6.6,-0.12,hw+1,6.85,0.12,'#B9C0C8','b');
for(s=0;s<6;s++){
var lx= -hw+0.8+s*(STAGE.w-1.6)/5;
S.box(lx-0.22,6.2,-0.05,lx+0.22,6.6,0.4,'#2A2D38','b');
E.box(lx-0.16,6.25,0.4,lx+0.16,6.55,0.42,'#FFF6D8');
}

var bdH=BD_W*BD_LAYOUT.vh/512,bdY0=h+0.25;
S.box(-hw-0.5,h,-hd-0.4,hw+0.5,bdY0+bdH+0.12,-hd-0.15,'#14161C','b');
setWings(S,E,BD_W/2+0.2,z-hd-0.15,3.4,bdY0+bdH+0.12,c,grand);
S.frame(0,0,z,0);E.frame(0,0,z,0);
S.identity();E.identity();
var sm=new THREE.Mesh(ctx.geom(S.build()),ctx.mat(new THREE.MeshLambertMaterial({vertexColors:true})));
sm.name='stage-deck';
var em=new THREE.Mesh(ctx.geom(E.build()),ctx.mat(new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false})));
em.name='stage-lamps';

var W=texSize(1024,ctx.detail.textureScale),cv=makeCanvas(W,Math.round(W*BD_LAYOUT.vh/512));
var L={vh:BD_LAYOUT.vh,words:BD_LAYOUT.words,rep:BD_LAYOUT.rep,pitch:BD_LAYOUT.pitch,tiles:BD_LAYOUT.tiles,grand:grand};
share=share>0?Math.min(1,share):1;
drawBackdrop(cv,def,title,winner,share,L);
var bt=ctx.tex(canvasTexture(cv,{aniso:ctx.aniso}));
var bmat=ctx.mat(new THREE.MeshBasicMaterial({map:bt,toneMapped:false}));
var bd=new THREE.Mesh(ctx.geom(new THREE.PlaneGeometry(BD_W,bdH)),bmat);
bd.position.set(0,bdY0+bdH/2,z-hd-0.1);bd.name='stage-backdrop';

var P=new Batch();
P.box(-0.28,-0.25,-0.28,0.28,0.0,0.28,'#2A2D38','b');
P.cyl(0,0,0,0.12,0.3,0.3,9,'#FFF8E0',false,false);
P.cyl(0,0.3,0,0.3,0.36,0.3,9,'#FFD24A',false,false);
P.cyl(0,0.6,0,0.36,0.22,0.25,9,'#FF9A2A',false,false);
P.cyl(0,0.85,0,0.22,0.02,0.15,9,'#FF4A1A',false,true);
var pg=ctx.geom(P.build()),pyro=[];
[-1,1].forEach(function(sg){
var m=new THREE.Mesh(pg,em.material);
m.position.set(sg*(hw-0.4),h,z+hd-0.3);m.scale.set(1,0.01,1);m.visible=false;m.name='stage-pyro';
pyro.push(m);
});
grp.add(sm,em,bd,pyro[0],pyro[1]);
var tg=new THREE.Mesh(ctx.geom(trophyGeometry(def.trophy)),sm.material);
tg.name='trophy';
var home=new THREE.Vector3(0,h+1.06,z+pc);
tg.position.copy(home);
return{group:grp,trophy:tg,home:home,pyro:pyro,stand:'stage',bdW:BD_W,lamps:em,backdrop:{cv:cv,tex:bt,share:share,title:title,winner:winner,L:L},def:def,
info:{x:0,y:h+0.03,z:z,yaw:0,w:STAGE.w,d:STAGE.d,stand:'stage',top:bdY0+bdH,
backdrop:{x:0,y:bd.position.y,z:bd.position.z,w:BD_W,h:bdH},
lift:{x:0,y:h+0.03,z:z+hd-1.6},
take:{x:0,z:z+hd-1.6},
among:tm.among,
steps:{x:0,y:0,z:z+hd+1.3},
spots:tm.spots}};
}





function buildTable(ctx,def,title,winner,share){
var T=STAND_TABLE,grp=new THREE.Group(),z=STAGE.z,hw=T.w/2,hd=T.d/2,h=T.h,c=def.cols;
grp.name='stage';
var S=new Batch({jitter:0.03,rng:U.makeRng(78)}),E=new Batch();
S.frame(0,0,z,0);E.frame(0,0,z,0);
S.box(-hw,0,-hd,hw,h,hd,'#1C1E26','b');
S.box(-hw-0.03,0.04,hd,hw+0.03,h-0.05,hd+0.04,c[0],'b');
S.box(-hw-0.03,h-0.05,hd,hw+0.03,h,hd+0.05,c[2],'b');
S.box(-hw,h,-hd,hw,h+0.02,hd,'#2A2D38','b');
S.box(-1.0,0,hd,1.0,h*0.5,hd+0.42,'#2A2D38','b');

var RT=TABLE_RISER,tm=teamSpots(0,z+RT.zf,z+RT.zb,RT.h);
S.box(-RT.w,h,RT.z0,RT.w,h+RT.h,RT.z1,'#23262F','b');
S.box(-RT.w,h+RT.h-0.03,RT.z1,RT.w,h+RT.h,RT.z1+0.02,c[2],'b');
var tz0=hd-0.95,tz1=hd-0.3,tH=h+0.76,tc=(tz0+tz1)/2;
S.box(-0.94,h,tz0,0.94,tH-0.03,tz1,c[0],'b');
S.box(-0.99,tH-0.03,tz0-0.05,0.99,tH,tz1+0.05,'#F2EDE0','b');
S.box(-0.99,tH-0.15,tz1+0.03,0.99,tH-0.03,tz1+0.05,'#F2EDE0','b');
S.box(-0.99,tH-0.19,tz1+0.028,0.99,tH-0.15,tz1+0.052,c[2],'b');

S.push(new THREE.Matrix4().makeRotationX(PI/2).setPosition(0,h+0.36,tz1));
S.cyl(0,0,0,0.15,0.15,0.02,16,c[2],true,false);
S.cyl(0,0.02,0,0.11,0.11,0.008,16,hexShade(c[0],1.15),true,false);
S.cyl(0,0.028,0,0.055,0.055,0.008,12,'#B81E2A',true,false);
S.pop();
S.box(-0.2,tH,tc-0.17,0.2,tH+0.08,tc+0.17,'#4A3324','b');
S.box(-0.21,tH+0.08,tc-0.18,0.21,tH+0.095,tc+0.18,c[2],'b');



var bw=T.bw,bh=T.bh,by0=h+T.by,wh=by0+bh,bz= -hd-0.25;
[-1,1].forEach(function(sg){S.box(sg*(bw/2-0.25)-0.05,0,bz-0.14,sg*(bw/2-0.25)+0.05,wh,bz-0.08,'#8E949C','b');});
S.box(-bw/2-0.06,0,bz-0.08,bw/2+0.06,wh+0.06,bz-0.01,'#14161C','b');
[-1,1].forEach(function(sg){
S.box(sg*(bw/2-0.6)-0.11,wh+0.06,bz+0.0,sg*(bw/2-0.6)+0.11,wh+0.2,bz+0.22,'#2A2D38','b');
E.box(sg*(bw/2-0.6)-0.08,wh+0.08,bz+0.22,sg*(bw/2-0.6)+0.08,wh+0.18,bz+0.235,'#FFF6D8');
});
setWings(S,E,bw/2+0.06,z+bz-0.01,T.wing,wh+0.06,c,false);
S.frame(0,0,z,0);E.frame(0,0,z,0);
S.identity();E.identity();
var sm=new THREE.Mesh(ctx.geom(S.build()),ctx.mat(new THREE.MeshLambertMaterial({vertexColors:true})));
sm.name='stage-deck';
var em=new THREE.Mesh(ctx.geom(E.build()),ctx.mat(new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false})));
em.name='stage-lamps';
var L=tableLayout(),W=texSize(1024,ctx.detail.textureScale),cv=makeCanvas(W,Math.round(W*L.vh/512));
share=share>0?Math.min(1,share):1;
drawBackdrop(cv,def,title,winner,share,L);
var bt=ctx.tex(canvasTexture(cv,{aniso:ctx.aniso}));
var bd=new THREE.Mesh(ctx.geom(new THREE.PlaneGeometry(bw,wh)),ctx.mat(new THREE.MeshBasicMaterial({map:bt,toneMapped:false})));
bd.position.set(0,wh/2,z+bz);bd.name='stage-backdrop';
grp.add(sm,em,bd);
var tg=new THREE.Mesh(ctx.geom(trophyGeometry(def.trophy)),sm.material);
tg.name='trophy';
var home=new THREE.Vector3(0,tH+0.095,z+tc);
tg.position.copy(home);
return{group:grp,trophy:tg,home:home,pyro:[],stand:'table',bdW:bw,lamps:em,backdrop:{cv:cv,tex:bt,share:share,title:title,winner:winner,board:true,L:L},def:def,
info:{x:0,y:h+0.02,z:z,yaw:0,w:T.w,d:T.d,stand:'table',top:wh,
backdrop:{x:0,y:bd.position.y,z:bd.position.z,w:bw,h:wh},
lift:{x:0,y:h+0.02,z:z+tz0-0.55},
take:{x:0,z:z+tz0-0.55},
among:tm.among,
steps:{x:0,y:0,z:z+hd+0.8},
spots:tm.spots}};
}




function buildGrass(ctx,def,title,winner,share){


var grp=new THREE.Group(),x=GRASS_X,z=STAGE.z+STAGE.d/2+1.5,CS=CLUB_SET,c=def.cols;
grp.name='stage';
var S=new Batch({jitter:0.02,rng:U.makeRng(79)});

var bx=x+CS.bx,bz=z+CS.bz,bw=CS.bw,bh=CS.bh;
S.frame(bx,0,bz,0);
S.box(-bw/2-0.04,0.04,-0.06,bw/2+0.04,bh+0.04,-0.01,'#1A1C22','b');
[-1,1].forEach(function(sg){S.box(sg*(bw/2-0.3)-0.25,0,-0.3,sg*(bw/2-0.3)+0.25,0.04,0.2,'#2A2D38','b');});

var tx=x+CS.tx,tz=z+CS.tz,tH=0.74;
S.frame(tx,0,tz,0);
S.box(-0.9,0.0,-0.32,0.9,tH,0.32,'#F2EFE6','b');
S.box(-0.92,tH-0.02,-0.34,0.92,tH,0.34,'#FAF7EF','b');
S.box(-0.16,tH,-0.14,0.16,tH+0.07,0.14,'#4A3324','b');
S.identity();
var sm=new THREE.Mesh(ctx.geom(S.build()),ctx.mat(new THREE.MeshLambertMaterial({vertexColors:true})));
sm.name='stage-deck';
var L=clubLayout(),W=texSize(512,ctx.detail.textureScale),cv=makeCanvas(W,Math.round(W*L.vh/512));
share=share>0?Math.min(1,share):1;
drawBackdrop(cv,def,title,winner,share,L);
var bt=ctx.tex(canvasTexture(cv,{aniso:ctx.aniso}));
var bd=new THREE.Mesh(ctx.geom(new THREE.PlaneGeometry(bw,bh)),ctx.mat(new THREE.MeshBasicMaterial({map:bt,toneMapped:false})));
bd.position.set(bx,0.04+bh/2,bz);bd.name='stage-backdrop';
grp.add(sm,bd);
var tg=new THREE.Mesh(ctx.geom(trophyGeometry(def.trophy)),sm.material);
tg.name='trophy';
var home=new THREE.Vector3(tx,tH+0.07,tz);
tg.position.copy(home);


var CR=CLUB_ROWS,tm=teamSpots(x,z+CR.zf,z+CR.zb,0);
return{group:grp,trophy:tg,home:home,pyro:[],stand:'none',bdW:bw,lamps:null,backdrop:{cv:cv,tex:bt,share:share,title:title,winner:winner,board:true,L:L},def:def,
info:{x:x,y:0,z:z,yaw:0,w:0,d:0,stand:'none',top:0.04+bh,
backdrop:{x:bx,y:bd.position.y,z:bz,w:bw,h:bh},
set:{x:bx,z:bz,w:bw,h:bh,table:{x:tx,z:tz,h:tH}},
lift:{x:x,y:0,z:z},
take:{x:x,z:z+CR.take},
among:tm.among,
official:{x:x+CR.ox,z:z+CR.oz},
steps:{x:x,y:0,z:z+1.2},
spots:tm.spots}};
}







function animalSet(ctx){
var B=new Batch({aux:true,pivot:true}),set={B:B};
function joint(x,z,yaw,s,lx,lz){var c=Math.cos(yaw),sn=Math.sin(yaw);return[x+(c*lx+sn*lz)*s,z+(-sn*lx+c*lz)*s];}
set.cow=function(x,z,yaw,s,coat,ph){
s=s||1;coat=coat||'#FFFFFF';ph=ph||0;
var dark='#1C1C1C',hoof='#2A2A2A';
B.frame(x,0,z,yaw,s);B.jit=0;
B.aux=AUX.FIXED;B.pivot=[x,z,yaw,ph];
B.box(-0.42,0.72,-0.85,0.42,1.42,0.75,coat,'');
[[-0.27,-0.62],[0.27,-0.62],[-0.27,0.52],[0.27,0.52]].forEach(function(l){
B.box(l[0]-0.1,0.12,l[1]-0.1,l[0]+0.1,0.74,l[1]+0.1,coat,'b');
B.box(l[0]-0.105,0,l[1]-0.105,l[0]+0.105,0.12,l[1]+0.105,hoof,'b');
});
if(coat==='#FFFFFF'||coat==='#F4F0E8'){
B.box(-0.43,0.95,-0.4,-0.415,1.3,0.15,dark,'bt');B.box(0.415,0.85,-0.7,0.43,1.25,-0.2,dark,'bt');
B.box(-0.3,1.42,-0.3,0.1,1.435,0.2,dark,'b');
}
B.box(-0.15,0.62,-0.1,0.15,0.73,0.2,'#E8A0A0','t');
var nj=joint(x,z,yaw,s,0,0.75);
B.aux=AUX.COW_HEAD;B.pivot=[nj[0],nj[1],yaw,ph];
B.box(-0.26,1.02,0.75,0.26,1.5,1.32,coat,'');
B.box(-0.2,1.02,1.3,0.2,1.24,1.42,'#E8A0A0','b');
B.box(-0.17,1.32,1.322,-0.07,1.42,1.33,'#FFFFFF','b');B.box(0.07,1.32,1.322,0.17,1.42,1.33,'#FFFFFF','b');
B.box(-0.13,1.34,1.33,-0.1,1.38,1.335,'#101010','b');B.box(0.1,1.34,1.33,0.13,1.38,1.335,'#101010','b');
B.box(-0.42,1.38,0.95,-0.26,1.46,1.05,'#2A2A2A','b');B.box(0.26,1.38,0.95,0.42,1.46,1.05,'#2A2A2A','b');
B.box(-0.2,1.5,0.95,-0.14,1.62,1.0,'#E8E0C8','b');B.box(0.14,1.5,0.95,0.2,1.62,1.0,'#E8E0C8','b');
var tj=joint(x,z,yaw,s,0,-0.86);
B.aux=AUX.COW_TAIL;B.pivot=[tj[0],tj[1],yaw,ph];
B.box(-0.04,0.55,-0.92,0.04,1.35,-0.85,hoof,'b');
B.box(-0.07,0.5,-0.95,0.07,0.66,-0.83,dark,'');
B.identity();
};
set.dog=function(x,z,yaw,ph){
ph=ph||0;
var fur='#C89A5A';
B.frame(x,0,z,yaw);B.jit=0;
B.aux=AUX.FIXED;B.pivot=[x,z,yaw,ph];
B.box(-0.2,0,-0.35,0.2,0.42,0.15,fur,'b');
B.box(-0.17,0.3,0.0,0.17,0.72,0.3,fur,'b');
B.box(-0.16,0.6,0.12,0.16,0.64,0.2,'#C62828','b');
var nj=joint(x,z,yaw,1,0,0.2);
B.aux=AUX.DOG_HEAD;B.pivot=[nj[0],nj[1],yaw,ph];
B.box(-0.15,0.62,0.18,0.15,0.9,0.48,'#D8AA6A','b');
B.box(-0.08,0.64,0.46,0.08,0.76,0.62,'#E8C89A','b');
B.box(-0.03,0.72,0.6,0.03,0.76,0.63,'#1A1A1A','b');
B.box(-0.17,0.78,0.25,-0.09,0.98,0.32,'#8A5A2A','b');B.box(0.09,0.78,0.25,0.17,0.98,0.32,'#8A5A2A','b');
B.box(-0.1,0.78,0.481,-0.04,0.84,0.485,'#FFFFFF','b');B.box(0.04,0.78,0.481,0.1,0.84,0.485,'#FFFFFF','b');
B.box(-0.08,0.79,0.486,-0.06,0.82,0.489,'#101010','b');B.box(0.06,0.79,0.486,0.08,0.82,0.489,'#101010','b');
var tj=joint(x,z,yaw,1,0,-0.35);
B.aux=AUX.DOG_TAIL;B.pivot=[tj[0],tj[1],yaw,ph];
B.beam([0,0.1,-0.35],[0.05,0.3,-0.65],0.06,fur);
B.identity();
};
(ctx.animalSets||(ctx.animalSets=[])).push(set);
return set;
}
function buildAnimals(ctx){
(ctx.animalSets||[]).forEach(function(set,i){
if(!set.B.count())return;
var geo=ctx.geom(set.B.build()),mesh=new THREE.InstancedMesh(geo,crowdMaterial(ctx),1);
mesh.setMatrixAt(0,_m4.identity());mesh.setColorAt(0,lin('#FFFFFF'));
geo.setAttribute('aCrowd',new THREE.InstancedBufferAttribute(new Float32Array([0.5,0.5,-1,1]),4));
geo.computeBoundingSphere();
geo.boundingSphere.radius+=1;
mesh.name='animals#'+i;
ctx.group.add(mesh);
ctx.counts.animals=(ctx.counts.animals||0)+1;
});
}


function addSeatRow(list,r,y,a0,a1,spacing,skipFn,sink){
var n=Math.floor((a1-a0)*r/spacing);
for(var i=0;i<n;i++){
var a=a0+(i+0.5)*(a1-a0)/n;
if(skipFn&&skipFn(a))continue;
var p=polar(r,a);
list.push({x:p.x,y:y-(sink||0),z:p.z,yaw:yawToCenter(p.x,p.z)});
}
}
function deckQuads(D,r0,y0,r1,y1,a0,a1,seg,rowDepth,tileLen,colF,colB,rowsPerQuad){
var rows=Math.max(1,Math.round((r1-r0)/rowDepth)),per=rowsPerQuad||4;
for(var k=0;k<rows;k+=per){
var k1=Math.min(rows,k+per);
var ra=r0+(r1-r0)*k/rows,rb=r0+(r1-r0)*k1/rows;
var ya=y0+(y1-y0)*k/rows,yb=y0+(y1-y0)*k1/rows;
var ca=new THREE.Color().copy(C(colF)).lerp(C(colB),k/rows),cb=new THREE.Color().copy(C(colF)).lerp(C(colB),k1/rows);
var va=0,vb=(k1-k)*0.5;
for(var i=0;i<seg;i++){
var t0=a0+(a1-a0)*i/seg,t1=a0+(a1-a0)*(i+1)/seg,tm=(t0+t1)/2;
var u0a=t0*ra/tileLen,u1a=t1*ra/tileLen,u0b=t0*rb/tileLen,u1b=t1*rb/tileLen;
var base=Math.floor(Math.min(u0a,u0b,u1a,u1b));
u0a-=base;u1a-=base;u0b-=base;u1b-=base;
var s0=Math.sin(t0),c0= -Math.cos(t0),s1=Math.sin(t1),c1= -Math.cos(t1);
D.quadH([ra*s0,ya,ra*c0],[ra*s1,ya,ra*c1],[rb*s1,yb,rb*c1],[rb*s0,yb,rb*c0],
[ca,ca,cb,cb],[-Math.sin(tm),1.2,Math.cos(tm)],[u0a,va,u1a,va,u1b,vb,u0b,vb]);
}
}
}


function deckSections(D,r0,y0,r1,y1,a0,a1,seg,rowDepth,tileLen,tints,backK,rowsPerQuad,secDeg){
var n=Math.max(1,Math.round((a1-a0)/((secDeg||22)*DEG))),per=Math.max(1,Math.round(seg/n));
for(var i=0;i<n;i++){
var s0=a0+(a1-a0)*i/n,s1=a0+(a1-a0)*(i+1)/n,t=tints[i%tints.length];
var cb=new THREE.Color().copy(C(t)).multiplyScalar(backK===undefined?0.85:backK);
deckQuads(D,r0,y0,r1,y1,s0,s1,per,rowDepth,tileLen,t,cb,rowsPerQuad);
}
}

function wallRing(B,r,y0,y1,a0,a1,seg,col,facing){B.ring(r,y0,r,y1,a0,a1,seg,col,facing);}



function seatRows(B,r0,r1,y,a0,a1,seg,rowDepth,cols){
var rows=Math.max(1,Math.round((r1-r0)/rowDepth));
for(var b=0;b<rows;b++){
var ra=r0+(r1-r0)*b/rows,rb=r0+(r1-r0)*(b+1)/rows,yb=y(rb)+0.02;
B.ring(ra,y(ra)+0.02,rb,yb,a0,a1,seg,cols[b%2],'up');
B.ring(rb-0.32,yb,rb-0.36,yb+0.44,a0,a1,seg,cols[2+b%2],'in');
}
}

function skyline(ctx,rMin,rMax,n,hMin,hMax,cols,litP,avoid){
var S=ctx.S,E=ctx.E,rng=ctx.rng;
for(var i=0;i<n;i++){
var a=rng()*TAU;
if(avoid&&avoid(a))continue;
var r=rMin+rng()*(rMax-rMin),p=polar(r,a),w=14+rng()*22,d=12+rng()*16;
var h=hMin+Math.pow(rng(),1.8)*(hMax-hMin),yaw=yawToCenter(p.x,p.z)+(rng()-0.5)*0.5;
S.frame(p.x,0,p.z,yaw);E.frame(p.x,0,p.z,yaw);
S.box(-w/2,0,-d/2,w/2,h,d/2,cols[Math.floor(rng()*cols.length)],'b');
if(rng()<0.35)S.box(-w*0.3,h,-d*0.3,w*0.3,h+3+rng()*5,d*0.3,cols[0],'b');
for(var fy=4;fy<h-3;fy+=3.6){
for(var fx= -w/2+2;fx<w/2-1.5;fx+=3.2){
if(rng()<litP)E.quad([fx,fy,d/2+0.05],[fx+1.5,fy,d/2+0.05],[fx+1.5,fy+1.6,d/2+0.05],[fx,fy+1.6,d/2+0.05],rng()<0.8?'#FFCF7A':'#BFD8FF');
}
}
if(h>60&&rng()<0.7){
var tp=new THREE.Vector3(0,h+0.6,0).applyMatrix4(S.m);
E.box(-0.4,h,-0.4,0.4,h+0.8,0.4,'#FF3020');
ctx.G.add(tp.x,tp.y,tp.z,5,'#FF3020',0.7);
}
}
S.identity();E.identity();
}

function hillRing(S,r0,rPeak,r1,seg,hFn,colFront,colTop){
for(var i=0;i<seg;i++){
var t0=i/seg*TAU,t1=(i+1)/seg*TAU,h0=hFn(t0),h1=hFn(t1);
var a0=polar(r0,t0),a1=polar(r0,t1),p0=polar(rPeak,t0),p1=polar(rPeak,t1),b0=polar(r1,t0),b1=polar(r1,t1);
S.quadH([a0.x,-0.5,a0.z],[a1.x,-0.5,a1.z],[p1.x,h1,p1.z],[p0.x,h0,p0.z],[colFront,colFront,colTop,colTop],[0,1,0]);
S.quadH([p0.x,h0,p0.z],[p1.x,h1,p1.z],[b1.x,h1*0.35,b1.z],[b0.x,h0*0.35,b0.z],colTop,[0,1,0]);
}
}

var LAMP_OFF='#A9B0B8',LAMP_ON='#FFF7DE';
function floodTower(ctx,a,r,H,lattice,headW,headH,cols,rows,glowK){
var S=ctx.S,E=ctx.E,G=ctx.G;

ctx.masts=(ctx.masts||0)+1;
var unlit=ctx.time==='day',dyn= !!ctx.dyn;
var p=polar(r,a),yaw=yawToCenter(p.x,p.z);
if(!unlit)(ctx.floods||(ctx.floods=[])).push({x:p.x,z:p.z,h:H});


if(dyn)(ctx.floodsAll||(ctx.floodsAll=[])).push({x:p.x,z:p.z,h:H});
S.frame(p.x,0,p.z,yaw);
var steel=lattice?'#7C838D':'#9AA0A8';
if(lattice==='none'){
}else if(lattice){
var b0=2.6,b1=0.9,lv=7,k;
var corners=[[1,1],[-1,1],[-1,-1],[1,-1]];
for(k=0;k<4;k++)S.beam([corners[k][0]*b0,0,corners[k][1]*b0],[corners[k][0]*b1,H,corners[k][1]*b1],0.42,steel);
for(var y=lv;y<H-2;y+=lv){
var bb=b0+(b1-b0)*y/H,bn=b0+(b1-b0)*Math.min(H,y+lv)/H;
for(k=0;k<4;k++){
var c0=corners[k],c1=corners[(k+1)%4];
S.beam([c0[0]*bb,y,c0[1]*bb],[c1[0]*bb,y,c1[1]*bb],0.18,steel);
S.beam([c0[0]*bb,y,c0[1]*bb],[c1[0]*bn,Math.min(H,y+lv),c1[1]*bn],0.14,steel);
}
}
S.box(-1.4,H-0.4,-1.4,1.4,H,1.4,'#5A6069');
}else{
S.cyl(0,0,0,1.25,0.7,H,10,steel,true,false);
S.box(-1.0,H-0.6,-1.0,1.0,H,1.0,'#6A7079');
}
var headM=new THREE.Matrix4().makeTranslation(0,H+0.2,0.6).multiply(new THREE.Matrix4().makeRotationX(0.42));
S.push(headM);E.m.copy(S.m);
S.box(-headW/2,0,-0.45,headW/2,headH,0.25,'#2B2F36');
S.box(-headW/2-0.2,-0.3,-0.5,headW/2+0.2,0,0.3,'#5A6069');
var cw=(headW-0.6)/cols,ch=(headH-0.5)/rows,v0=E.p.length/3;
for(var i=0;i<cols;i++){
for(var j=0;j<rows;j++){
var lx= -headW/2+0.3+(i+0.5)*cw,ly=0.25+(j+0.5)*ch;
E.panel(lx,ly,0.25,cw*0.8,ch*0.78,0,unlit?LAMP_OFF:LAMP_ON,0.02);
}
}
if(dyn){(ctx.lampRanges||(ctx.lampRanges=[])).push([v0,E.p.length/3]);E.keepRemap=true;}
var wc=new THREE.Vector3(0,headH/2,1.2).applyMatrix4(S.m);
if(!unlit||dyn)G.add(wc.x,wc.y,wc.z,headW*1.35,'#FFF1C8',0.5*glowK,dyn);
for(j=0;j<rows&&(!unlit||dyn);j++){
var wr=new THREE.Vector3(0,0.25+(j+0.5)*ch,0.9).applyMatrix4(S.m);
G.add(wr.x,wr.y,wr.z,headW*0.55,'#FFF8E0',0.42*glowK,dyn);
}
S.pop();
S.identity();E.identity();
}







function buildWater(ctx,o){
ctx.S.identity();
var B=new Batch(),seg=o.seg||96,a0=o.a0===undefined?0:o.a0,a1=o.a1===undefined?TAU:o.a1;
var y=o.y===undefined? -0.25:o.y,steps=[0,4,18,60,180];
var cols=[o.shallow,o.shallow,o.deep,o.deep,o.far||o.deep];
for(var i=0;i<seg;i++){
var t0=a0+(a1-a0)*i/seg,t1=a0+(a1-a0)*(i+1)/seg;
var s0=o.shore?o.shore(t0):o.r0,s1=o.shore?o.shore(t1):o.r0;
for(var k=0;k<steps.length;k++){
var ra0=s0+steps[k],ra1=s1+steps[k];
var rb0=k+1<steps.length?s0+steps[k+1]:o.r1,rb1=k+1<steps.length?s1+steps[k+1]:o.r1;
if(ra0>=o.r1)break;
var p00=polar(ra0,t0),p01=polar(ra1,t1),p10=polar(Math.min(rb0,o.r1),t0),p11=polar(Math.min(rb1,o.r1),t1);
var cA=cols[k],cB=k+1<cols.length?cols[k+1]:cols[k];
B.quadH([p00.x,y,p00.z],[p01.x,y,p01.z],[p11.x,y,p11.z],[p10.x,y,p10.z],[cA,cA,cB,cB],[0,1,0]);
}
if(o.foam){
var f0=polar(s0-0.6,t0),f1=polar(s1-0.6,t1),g0=polar(s0+1.6,t0),g1=polar(s1+1.6,t1);
ctx.S.quadH([f0.x,y+0.04,f0.z],[f1.x,y+0.04,f1.z],[g1.x,y+0.03,g1.z],[g0.x,y+0.03,g0.z],o.foam,[0,1,0]);
}
}
var geo=ctx.geom(B.build()),mat;
if(ctx.detail.tier==='potato')mat=new THREE.MeshBasicMaterial({vertexColors:true});
else{
var uni=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{
uTime:{value:0},uGlint:{value:lin(o.glint||'#FFFFFF').clone()},uGlintAmt:{value:o.glintAmt===undefined?0.6:o.glintAmt}
}]);
(ctx.waterUnis||(ctx.waterUnis=[])).push(uni);
mat=new THREE.ShaderMaterial({
uniforms:uni,vertexColors:true,fog:true,
vertexShader:[
'varying vec3 vCol; varying vec2 vW;',
'#include <fog_pars_vertex>',
'void main() {',
'  vCol = color;',
'  vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xz;',
'  vec4 mvPosition = viewMatrix * wp;',
'  gl_Position = projectionMatrix * mvPosition;',
'  #include <fog_vertex>',
'}'].join('\n'),
fragmentShader:[
'uniform float uTime; uniform vec3 uGlint; uniform float uGlintAmt;',
'varying vec3 vCol; varying vec2 vW;',
'#include <fog_pars_fragment>',
'void main() {',
'  float s = sin(vW.x * 0.29 + uTime * 0.9 + sin(vW.y * 0.11 + uTime * 0.35) * 2.2) * sin(vW.y * 0.23 - uTime * 0.7 + sin(vW.x * 0.09) * 2.0);',
'  float g = smoothstep(0.82, 0.99, s) * uGlintAmt;',
'  gl_FragColor = vec4(vCol * (0.94 + 0.06 * s) + uGlint * g, 1.0);',
'  #include <tonemapping_fragment>',
'  #include <encodings_fragment>',
'  #include <fog_fragment>',
'}'].join('\n')
});
}
var mesh=new THREE.Mesh(geo,ctx.mat(mat));
mesh.name=o.name||'water';
ctx.group.add(mesh);
return mesh;
}


function smokePlume(ctx,x,y,z,o){
o=o||{};
var S=ctx.S,rng=ctx.rng,ico=new THREE.IcosahedronGeometry(1,0),n=o.puffs||9,h=o.height||22;
var dx=o.driftX===undefined?0.9:o.driftX,dz=o.driftZ===undefined? -0.25:o.driftZ;
var c0=lin(o.col||'#CFCBC4'),c1=lin(o.top||'#EDEAE4'),tmp=new THREE.Color();
var jit=S.jit;S.jit=0.05;
S.identity();
for(var i=0;i<n;i++){
var f=i/(n-1),r=(o.r0||0.7)+f*(o.r1||3.2),yy=y+0.6+Math.pow(f,0.85)*h;
var m=new THREE.Matrix4().compose(new THREE.Vector3(x+dx*f*f*h*0.6+(rng()-0.5)*r*0.3,yy,z+dz*f*h*0.4),
new THREE.Quaternion().setFromEuler(new THREE.Euler(rng()*3,rng()*3,rng()*3)),new THREE.Vector3(r,r*0.8,r));
var k=f;
S.geo(ico,function(nx,ny){tmp.copy(c0).lerp(c1,clamp(k*0.7+ny*0.3,0,1));return tmp.clone();},m);
}
S.jit=jit;
ico.dispose();
}






function mountainRing(S,o){
S.identity();
var seg=o.seg||64,a0=o.a0===undefined?0:o.a0,a1=o.a1===undefined?TAU:o.a1,rng=U.makeRng(o.seed||77);
var snow=o.snow===undefined?1e9:o.snow,rock=lin(o.rock||'#6E7480'),dark=lin(o.rockDark||'#545A66');
var white=lin(o.snowCol||'#F4F7FB'),foot=lin(o.grass||'#5E8C4A');
function vert(r,a,y,k){
var c;
if(y>snow*(0.86+rng()*0.28))c=white;
else{
c=new THREE.Color().copy(rock).lerp(dark,k);
if(snow<1e8&&y<snow*0.3)c.lerp(foot,clamp(1-y/(snow*0.3),0,1)*0.8);
else if(snow>1e8)c.lerp(foot,clamp(1-y/40,0,1)*0.6);
}
var p=polar(r,a);
return{p:[p.x,y,p.z],c:c};
}
var base=[],mid=[],top=[],back=[],da=(a1-a0)/seg;
for(var i=0;i<=seg;i++){
var a=a0+da*i,odd=i%2,h=Math.max(4,o.h(a))*(odd?0.72:1),k=(i%3)/2;
var rp=o.r0+(o.r1-o.r0)*(odd?0.52:0.4);
base.push(vert(o.r0,a,-1,k));
mid.push(vert(o.r0+(rp-o.r0)*(0.42+rng()*0.2),a+(i>0&&i<seg?(rng()-0.5)*da*0.5:0),h*(0.34+rng()*0.2),1-k));
top.push(vert(rp,a,h,k));
back.push(vert(o.r1,a,Math.max(0,h*0.25),0.6));
}
function q(A,B,Cc,Dd){S.quadH(A.p,B.p,Cc.p,Dd.p,[A.c,B.c,Cc.c,Dd.c],[0,1,0]);}
for(i=0;i<seg;i++){
q(base[i],base[i+1],mid[i+1],mid[i]);
q(mid[i],mid[i+1],top[i+1],top[i]);
q(top[i],top[i+1],back[i+1],back[i]);
}
}


function bunting(S,p0,p1,sag,n,cols){
S.identity();
for(var i=0;i<n;i++){
var t=(i+0.5)/n,x=p0[0]+(p1[0]-p0[0])*t,z=p0[2]+(p1[2]-p0[2])*t;
var y=p0[1]+(p1[1]-p0[1])*t-sag*4*t*(1-t);
var dx=(p1[0]-p0[0])/n*0.42,dz=(p1[2]-p0[2])/n*0.42;
var c=cols[i%cols.length],nx= -dz,nz=dx;
S.triH([x-dx,y,z-dz],[x+dx,y,z+dz],[x,y-0.42,z],c,[nx,0,nz]);
S.triH([x-dx,y,z-dz],[x+dx,y,z+dz],[x,y-0.42,z],c,[-nx,0,-nz]);
}
}

function flagOn(S,x,y,z,yaw,h,w,field,stripe){
S.frame(x,y,z,yaw);
S.beam([0,0,0],[0,h,0],0.09,'#E8E4DA');
var fh=w*0.62,y0=h-fh-0.05;
S.quad([0,y0,0],[w,y0-0.06,0.04],[w,y0+fh-0.06,0.04],[0,y0+fh,0],field);
S.quad([w,y0-0.06,-0.04],[0,y0,0],[0,y0+fh,0],[w,y0+fh-0.06,-0.04],field);
if(stripe){
S.quad([0,y0+fh*0.36,0.01],[w,y0+fh*0.36-0.06,0.05],[w,y0+fh*0.64-0.06,0.05],[0,y0+fh*0.64,0.01],stripe);
S.quad([w,y0+fh*0.36-0.06,-0.05],[0,y0+fh*0.36,-0.01],[0,y0+fh*0.64,-0.01],[w,y0+fh*0.64-0.06,-0.05],stripe);
}
S.identity();
}


var BANK=[[79.4,0],[80.6,0.28],[84,1.45],[88,2.75],[91,3.35],[94,3.45],[96.5,1.6],[98.2,0.05]];
function bankY(r){
if(r<=BANK[0][0])return 0;
for(var i=1;i<BANK.length;i++){
if(r<=BANK[i][0]){var t=(r-BANK[i-1][0])/(BANK[i][0]-BANK[i-1][0]);return BANK[i-1][1]+(BANK[i][1]-BANK[i-1][1])*t;}
}
return 0;
}

function buildWestville(ctx){
var S=ctx.S,rng=ctx.rng,gap=12*DEG,taperW=5*DEG,i;
function taper(a){return U.smoothstep(gap,gap+taperW,angDist(a,0));}

S.jit=0.12;
S.ring(77.9,-0.02,79.4,-0.02,0,TAU,120,'#4F8E40','up');

var SEG=150;
for(i=0;i<SEG;i++){
var t0=gap+(TAU-2*gap)*i/SEG,t1=gap+(TAU-2*gap)*(i+1)/SEG;
var k0=taper(t0),k1=taper(t1);
for(var b=0;b<BANK.length-1;b++){
var ra=BANK[b][0],rb=BANK[b+1][0];
var pa0=polar(ra,t0),pa1=polar(ra,t1),pb0=polar(rb,t0),pb1=polar(rb,t1);
var col=b===4?'#79A659':b>=5?'#548F40':'#5E9B47';
S.quadH([pa0.x,BANK[b][1]*k0,pa0.z],[pa1.x,BANK[b][1]*k1,pa1.z],[pb1.x,BANK[b+1][1]*k1,pb1.z],[pb0.x,BANK[b+1][1]*k0,pb0.z],col,[0,1,0]);
}
}
S.ring(79.4,-0.02,98.2,-0.02,-gap-taperW*0.2,gap+taperW*0.2,16,'#5C9946','up');
S.ring(98.2,0,99.6,0,0,TAU,120,'#5E9A48','up');
S.jit=0.03;
S.ring(99.6,0.02,101,0.02,0,TAU,120,'#BDB6A6','up');
S.ring(101,0.01,107,0.01,0,TAU,120,'#5A5E64','up');
S.ring(107,0.02,108.5,0.02,0,TAU,120,'#BDB6A6','up');
S.jit=0.1;
S.ring(108.5,0,180,0,0,TAU,96,'#5F9C47','up');
S.ring(180,0,760,0,0,TAU,64,'#5A9444','up');
S.jit=0;
for(i=0;i<70;i++){
var da=(i+0.25)/70*TAU,db=da+0.35/70*TAU;
S.ring(103.9,0.03,104.1,0.03,da,db,1,'#EDE7D2','up');
}
S.jit=0.06;

buildPavilion(ctx);


sideRng(ctx,'wv-extras',function(){
var bc=['#C62828','#F4F1EA','#14264A','#C8F03C','#F2C230'];
bunting(S,[-14.3,4.62,-87.25],[-0.2,4.62,-87.25],0.32,18,bc);
bunting(S,[0.2,4.62,-87.25],[14.3,4.62,-87.25],0.32,18,bc);
var bbq=polar(152,29*DEG);
smokePlume(ctx,bbq.x,0.5,bbq.z,{puffs:8,height:18,r0:0.6,r1:2.6,driftX:1.5,driftZ:0.4,col:'#C4C2BE',top:'#E8E6E2'});
});


sideRng(ctx,'wv-buildings',function(){
var hp=polar(82.8,11.0*DEG),sp=polar(83.4,-11.6*DEG),rp=polar(81.0,-8.4*DEG);
S.frame(hp.x,0,hp.z,yawToCenter(hp.x,hp.z)-0.06);
scorerHut(S,{w:6.0,d:3.0,h:3.1,wall:'#EDE6D2',roof:'#2F5B45',score:[147,6,32],seed:3});
S.frame(sp.x,0,sp.z,yawToCenter(sp.x,sp.z)+0.1);
groundShed(S,4.2,3.2,2.5,'#5E7F5A','#7E858C');
S.frame(rp.x,0,rp.z,yawToCenter(rp.x,rp.z)+PI/2+0.35);
heavyRoller(S,'#2F5B45');
var bp=polar(80.6,6.4*DEG);
S.frame(bp.x,0,bp.z,yawToCenter(bp.x,bp.z));bench(S,2.2,'#2F5D3A');
S.identity();
});


var umbCols=['#E53935','#FDD835','#1E88E5','#F4F1EA','#43A047','#FB8C00'];
for(i=0;i<9;i++){
var ua=gap+0.25+rng()*(TAU-2*gap-0.5),ur=85+rng()*5,up=polar(ur,ua),uy=bankY(ur)*taper(ua);
S.beam([up.x,uy,up.z],[up.x,uy+2.3,up.z],0.06,'#E8E4DA');
S.cyl(up.x,uy+1.85,up.z,1.3,0,0.55,8,umbCols[i%umbCols.length],false,true);
}
var blanketCols=['#C62828','#1565C0','#F9A825','#2E7D32','#EDE7F6','#AD1457'];
for(i=0;i<26;i++){
var ba=gap+0.15+rng()*(TAU-2*gap-0.3),br=81.5+rng()*8,bw=0.9+rng()*0.5,bd=0.7+rng()*0.4;
var tk=taper(ba),dA=bw/br/2;
var c00=polar(br-bd/2,ba-dA),c10=polar(br-bd/2,ba+dA),c11=polar(br+bd/2,ba+dA),c01=polar(br+bd/2,ba-dA);
var yA=bankY(br-bd/2)*tk+0.04,yB=bankY(br+bd/2)*tk+0.04;
S.quadH([c00.x,yA,c00.z],[c10.x,yA,c10.z],[c11.x,yB,c11.z],[c01.x,yB,c01.z],blanketCols[i%blanketCols.length],[0,1,0]);
}


var wt=polar(172,-36*DEG);
S.frame(wt.x,0,wt.z,yawToCenter(wt.x,wt.z));
[[1,1],[-1,1],[-1,-1],[1,-1]].forEach(function(c){S.beam([c[0]*4.2,0,c[1]*4.2],[c[0]*2.8,22,c[1]*2.8],0.45,'#8A9199');});
S.beam([-3.9,8,3.9],[3.9,8,3.9],0.25,'#8A9199');S.beam([-3.5,15,3.5],[3.5,15,3.5],0.25,'#8A9199');
S.cyl(0,22,0,5.6,5.6,6.5,14,'#A9C4DE',false,true);
S.cyl(0,28.5,0,5.8,0.4,2.6,14,'#7F97AE',false,true);
S.cyl(0,24.4,0,5.65,5.65,1.6,14,'#F4F1EA',false,false);
S.identity();


var palette=['#E9E4D6','#B7D3C9','#F1DFA4','#A9C4DE','#E7B9A6','#C9C2E0','#D8D0C0','#9FB7A6','#F2C9C0','#CFE0A8'];
var bricks=['#A4533F','#B8664B','#8E4636','#C58F6A','#9C7A64','#B5704F'];
var inst=ctx.inst;
inst.houseA=[];inst.houseB=[];inst.houseC=[];inst.oak=[];inst.pine=[];
[[116,5.5,0.12],[146,7,0.2]].forEach(function(row){
var R=row[0],a=rng()*0.05;
while(a<TAU){
var type=rng(),w=type<0.4?10:type<0.72?8.2:10.8;
var aa=a+(w/2)/R;
if(rng()>row[2]&& !(row[0]===116&&angDist(aa,-36*DEG)<0.02)){
var rr=R+(rng()-0.5)*3,pp=polar(rr,aa),yaw=yawToCenter(pp.x,pp.z)+(rng()-0.5)*0.08;
var sc=0.96+rng()*0.14;
var entry={x:pp.x,y:0,z:pp.z,yaw:yaw,s:sc};
if(type<0.4){entry.color=palette[Math.floor(rng()*palette.length)];inst.houseA.push(entry);}
else if(type<0.72){entry.color=palette[Math.floor(rng()*palette.length)];inst.houseB.push(entry);}
else{entry.color=bricks[Math.floor(rng()*bricks.length)];inst.houseC.push(entry);}
if(rng()<0.55){var tp=polar(rr-7.5-rng()*2,aa+(w/2+2)/R);inst[rng()<0.7?'oak':'pine'].push({x:tp.x,y:0,z:tp.z,yaw:rng()*TAU,s:0.8+rng()*0.45});}
}
a+=(w+row[1]+rng()*3)/R;
}
});

var R3=182,a3=rng()*0.1;
while(a3<TAU){
var ty3=rng(),w3=ty3<0.45?10:ty3<0.75?8.2:10.8,aa3=a3+(w3/2)/R3;
if(rng()<0.7&&angDist(aa3,-36*DEG)>0.07){
var r3=R3+(rng()-0.5)*8,p3=polar(r3,aa3),e3={x:p3.x,y:0,z:p3.z,yaw:yawToCenter(p3.x,p3.z)+(rng()-0.5)*0.3,s:0.95+rng()*0.25};
if(ty3<0.45){e3.color=palette[Math.floor(rng()*palette.length)];inst.houseA.push(e3);}
else if(ty3<0.75){e3.color=palette[Math.floor(rng()*palette.length)];inst.houseB.push(e3);}
else{e3.color=bricks[Math.floor(rng()*bricks.length)];inst.houseC.push(e3);}
}
a3+=(w3+9+rng()*8)/R3;
}
for(i=0;i<70;i++){
var tc=polar(160+rng()*110,rng()*TAU);
inst[rng()<0.55?'oak':'pine'].push({x:tc.x,y:0,z:tc.z,yaw:rng()*TAU,s:1.3+rng()*0.9});
}
S.jit=0.08;
hillRing(S,285,330,380,72,function(a){return Math.max(5,16+11*Math.sin(3*a+1.3)+7*Math.sin(7*a+0.4)+4*Math.sin(13*a+2.1));},'#5F9150','#7EA46C');
S.jit=0.06;


for(i=0;i<34;i++){
var ta=rng()*TAU;
if(angDist(ta,0)<gap*0.9)continue;
var tr2=96.5+rng()*2.2,tp2=polar(tr2,ta);
inst[rng()<0.75?'oak':'pine'].push({x:tp2.x,y:bankY(tr2)*taper(ta)-0.15,z:tp2.z,yaw:rng()*TAU,s:0.9+rng()*0.5});
}
for(i=0;i<40;i++){
var tb=polar(126+rng()*12,rng()*TAU);
inst[rng()<0.6?'oak':'pine'].push({x:tb.x,y:0,z:tb.z,yaw:rng()*TAU,s:1.0+rng()*0.6});
}
[[-17.5,-91],[18.5,-90.5],[-21,-95],[22,-96],[-12,-102.5],[13,-103]].forEach(function(t){
inst.oak.push({x:t[0],y:0,z:t[1],yaw:rng()*TAU,s:1.15+rng()*0.35});
});
inst.oak.forEach(function(t){t.color=['#4F8F3A','#5E9E45','#467F34','#6BA44C','#7FAF4F'][Math.floor(rng()*5)];});
inst.pine.forEach(function(t){t.color=['#2F6B3A','#3B7A45','#285E33'][Math.floor(rng()*3)];});


var fTex=ctx.tex(canvasTexture(fenceTexture(),{repeat:true,aniso:ctx.aniso}));
var fr=79.3,gapA=3.2/fr;
fTex.repeat.set(Math.round((TAU-gapA)*fr/0.62),1);
var fGeo=ctx.geom(new THREE.CylinderGeometry(fr,fr,1.0,200,1,true,PI+gapA/2,TAU-gapA));
var fence=new THREE.Mesh(fGeo,ctx.mat(new THREE.MeshLambertMaterial({map:fTex,alphaTest:0.5,side:THREE.DoubleSide})));
fence.position.y=0.5;fence.name='picket-fence';
ctx.group.add(fence);


var seats=[];
var rowsR=[81.8,83.9,86.0,88.1,90.2];
rowsR.forEach(function(r,ri){
addSeatRow(seats,r,0,gap+3*DEG,TAU-gap-3*DEG,0.78,function(a){
var dens=0.5+0.5*Math.sin(a*7+ri)*Math.sin(a*3.3+1.7);
return rng()>0.25+dens*0.75;
});
});
seats.forEach(function(s){
var r=Math.sqrt(s.x*s.x+s.z*s.z),a=Math.atan2(s.x,-s.z);
s.y=bankY(r)*taper(a)-0.3;
});
ctx.seatGroups.push({seats:seats,share:0.8});
ctx.seatGroups.push({seats:ctx.pavilionSeats,share:0.2});
}

function buildPavilion(ctx){
var S=ctx.S,E=ctx.E;
var WHITE='#F0E4C6',WHITE2='#FBF7EE',GREEN='#2F5B45',GLASSP='#34495C',STONE='#B4AB9C';
var pz= -93.2;
S.frame(0,0,pz,0);
S.jit=0.04;
S.box(-15.5,0,-6.2,15.5,0.9,8.6,STONE,'b');
S.box(-14,0.9,6.6,14,1.25,8.3,'#C9C1B2','b');
S.box(-14,1.25,5.0,14,1.6,6.6,'#C9C1B2','b');

S.box(-14,0.9,-5,14,4.8,5,WHITE,'b');
for(var x= -11.5;x<=11.5;x+=4.6){S.panel(x,3.1,5,2.5,2.7,0,GLASSP,0.03);S.panel(x,3.1,5,2.8,3.0,0,WHITE2,0.015);}

S.box(-13.2,4.8,-5,13.2,8.4,3.8,WHITE,'b');
for(x= -11;x<=11;x+=3.67)S.window(x,6.6,3.8,1.5,1.7,0,WHITE2,GLASSP);
S.box(-14.4,4.7,3.8,14.4,4.95,5.9,WHITE2);
S.box(-14.4,4.95,5.72,14.4,5.85,5.86,'#2F5D3A','b');
S.box(-14.4,5.85,5.66,14.4,5.97,5.94,WHITE);
[-14,-9.33,-4.67,0,4.67,9.33,14].forEach(function(cx){
S.box(cx-0.16,1.6,5.5,cx+0.16,4.7,5.82,WHITE,'b');
S.box(cx-0.11,4.95,5.7,cx+0.11,8.25,5.92,WHITE,'b');
});
S.slab([-14.7,8.3,6.35],[14.7,8.3,6.35],[14.7,8.8,3.7],[-14.7,8.8,3.7],0.22,GREEN,WHITE);

S.jit=0.02;
S.quadH([-13.6,8.4,4.2],[13.6,8.4,4.2],[9,11.6,-0.6],[-9,11.6,-0.6],GREEN,[0,1,1]);
S.quadH([13.6,8.4,-5.4],[-13.6,8.4,-5.4],[-9,11.6,-0.6],[9,11.6,-0.6],GREEN,[0,1,-1]);
S.triH([13.6,8.4,4.2],[13.6,8.4,-5.4],[9,11.6,-0.6],'#2A5340',[1,1,0]);
S.triH([-13.6,8.4,-5.4],[-13.6,8.4,4.2],[-9,11.6,-0.6],'#2A5340',[-1,1,0]);
S.quadH([-13.6,8.4,4.2],[13.6,8.4,4.2],[13.6,8.4,-5.4],[-13.6,8.4,-5.4],'#C9C3B6',[0,-1,0]);

S.triH([-4.8,8.4,4.3],[4.8,8.4,4.3],[0,12.2,4.3],WHITE,[0,0,1]);

S.slab([-4.57,8.7,4.8],[0,12.45,4.8],[0,12.45,-0.6],[-4.57,8.7,-0.6],0.2,GREEN,WHITE);
S.slab([0,12.45,4.8],[4.57,8.7,4.8],[4.57,8.7,-0.6],[0,12.45,-0.6],0.2,GREEN,WHITE);
S.jit=0.03;


S.box(-1.9,10.8,-2.4,1.9,15.5,1.4,WHITE,'b');
S.box(-2.25,15.5,-2.75,2.25,15.9,1.75,WHITE2,'');
S.triH([-2.25,15.9,1.75],[2.25,15.9,1.75],[0,18.8,-0.5],GREEN,[0,1,1]);
S.triH([2.25,15.9,1.75],[2.25,15.9,-2.75],[0,18.8,-0.5],'#2A5340',[1,1,0]);
S.triH([2.25,15.9,-2.75],[-2.25,15.9,-2.75],[0,18.8,-0.5],GREEN,[0,1,-1]);
S.triH([-2.25,15.9,-2.75],[-2.25,15.9,1.75],[0,18.8,-0.5],'#2A5340',[-1,1,0]);
S.beam([0,18.7,-0.5],[0,20.5,-0.5],0.08,'#2B2B2B');
S.box(-0.7,20.0,-0.54,0.7,20.12,-0.46,'#2B2B2B');

var cy=14.0,cz=1.42,disc=new THREE.CircleGeometry(1,24);
S.push(new THREE.Matrix4().makeTranslation(0,cy,cz).multiply(new THREE.Matrix4().makeScale(0.77,0.77,1)));
S.geo(disc,'#1F2328',new THREE.Matrix4().compose(new THREE.Vector3(0,0,0),new THREE.Quaternion(),new THREE.Vector3(1.5,1.5,1)));
S.geo(disc,'#FBF8EF',new THREE.Matrix4().compose(new THREE.Vector3(0,0,0.03),new THREE.Quaternion(),new THREE.Vector3(1.32,1.32,1)));
disc.dispose();
for(var h=0;h<12;h++){
var ang=h/12*TAU,tl=h%3===0?0.28:0.16,tw=h%3===0?0.09:0.05;
S.push(new THREE.Matrix4().makeTranslation(0,0,0.06).multiply(new THREE.Matrix4().makeRotationZ(-ang)));
S.quad([-tw,1.05,0],[tw,1.05,0],[tw,1.05+tl*0.8,0],[-tw,1.05+tl*0.8,0],'#1F2328');
S.pop();
}
[[-(2+50/60)/12*TAU,0.62,0.08],[-(50/60)*TAU,1.0,0.055]].forEach(function(hand){
S.push(new THREE.Matrix4().makeTranslation(0,0,0.09).multiply(new THREE.Matrix4().makeRotationZ(hand[0])));
S.quad([-hand[2],-0.12,0],[hand[2],-0.12,0],[hand[2]*0.6,hand[1],0],[-hand[2]*0.6,hand[1],0],'#15181C');
S.pop();
});
S.pop();



S.box(-8.2,9.6,-3.2,-7.4,12.6,-2.4,BRICK,'b');
[[-11.2,'#14264A','#C8F03C']].forEach(function(f){
S.beam([f[0],9.2,-0.6],[f[0],15.5,-0.6],0.1,'#E8E4DA');
S.quad([f[0],14.3,-0.6],[f[0]+2.0,14.25,-0.55],[f[0]+2.0,15.35,-0.55],[f[0],15.4,-0.6],f[1]);
S.quad([f[0]+2.0,14.25,-0.65],[f[0],14.3,-0.6],[f[0],15.4,-0.6],[f[0]+2.0,15.35,-0.65],f[1]);
S.quad([f[0]+0.6,14.6,-0.52],[f[0]+1.5,14.58,-0.5],[f[0]+1.5,15.05,-0.5],[f[0]+0.6,15.07,-0.52],f[2]);
});
for(var burn=0;burn<9;burn++)S.rng();
sideRng(ctx,'wv-pavilion',function(){
S.box(7.5,9.0,-3.1,8.1,9.9,-2.5,'#8A9199','b');
S.beam([7.8,9.9,-2.8],[7.8,13.6,-2.8],0.07,'#5A5F66');
[12.4,12.95,13.45].forEach(function(y,k){S.beam([7.8-0.9+k*0.15,y,-2.8],[7.8+0.9-k*0.15,y,-2.8],0.05,'#5A5F66');});
S.box(-14.34,1.75,4.1,-14.12,8.3,4.32,'#DCD4C0','bt');
S.cyl(-14.55,0.9,4.2,0.42,0.45,0.95,8,'#2F5D3A',true,false);
});

[[7.45,1.25],[5.85,1.6]].forEach(function(b){
S.box(-13.6,b[1],b[0]-0.22,13.6,b[1]+0.42,b[0]+0.22,'#2F5D3A','b');
S.box(-13.6,b[1]+0.42,b[0]-0.3,13.6,b[1]+0.95,b[0]-0.22,'#2F5D3A','b');
});
S.jit=0.06;
S.identity();

ctx.signs.push({x:0,y:9.05,z:pz+4.45,yaw:0,s:0.76,cell:CELL.WESTVILLE});
var ps=[];
[[7.55,1.25],[5.95,1.6]].forEach(function(b){
for(var sx= -13.2;sx<=13.2;sx+=0.7){
if(b[1]>1.5&&[-14,-9.33,-4.67,0,4.67,9.33,14].some(function(cx){return Math.abs(cx-sx)<0.45;}))continue;
ps.push({x:sx,y:b[1],z:pz+b[0]-0.12,yaw:0});
}
});
ctx.pavilionSeats=ps;

ctx.balcony=[-11.5,-10.1,-7.7,-6.2,-3.2,-1.6,1.6,3.2,6.2,7.7,10.1,11.5].map(function(x){return{x:x,y:4.95,z:pz+5.0,yaw:0};});
}


function warehouse(ctx,a,r,w,h,d,roof,col,opts){
var S=ctx.S,E=ctx.E,rng=ctx.rng;
opts=opts||{};
var c=polar(r+d/2,a),yaw=yawToCenter(c.x,c.z);
S.frame(c.x,0,c.z,yaw);E.frame(c.x,0,c.z,yaw);
S.jit=0.07;
S.box(-w/2,0,-d/2,w/2,h,d/2,col,roof==='flat'?'b':'bt');
S.box(-w/2-0.06,0,-d/2-0.06,w/2+0.06,1.1,d/2+0.06,'#3E3431','bt');
S.box(-w/2-0.25,h-0.7,-d/2-0.25,w/2+0.25,h,d/2+0.25,shade(col,1.25),'b');
var bays=Math.max(2,Math.round(w/6)),bw=w/bays,i;
for(i=0;i<=bays;i++){var px= -w/2+i*bw;S.box(px-0.35,0,d/2,px+0.35,h-0.7,d/2+0.35,'#5C2A20','bn');}
var lit=opts.lit===undefined?0.5:opts.lit;
[0.45,0.72].forEach(function(fy){
for(var k=0;k<bays;k++){
var wx= -w/2+(k+0.5)*bw;
if(fy<0.5&&opts.doors&&k%3===1)continue;
S.panel(wx,h*fy,d/2,bw*0.55,h*0.16,0,'#C9B9A2',0.03);
if(rng()<lit)E.panel(wx,h*fy,d/2,bw*0.45,h*0.12,0,rng()<0.75?'#FFD68A':'#CFE4FF',0.06);
else S.panel(wx,h*fy,d/2,bw*0.45,h*0.12,0,'#1C2330',0.06);
}
});
if(opts.doors){
for(i=1;i<bays;i+=3){
var dx= -w/2+(i+0.5)*bw;
S.panel(dx,2.6,d/2,bw*0.7,5.0,0,'#3A434E',0.05);
for(var l=0;l<6;l++)S.panel(dx,0.6+l*0.8,d/2,bw*0.7,0.06,0,'#2A3139',0.07);
E.panel(dx,5.6,d/2,0.8,0.35,0,'#FFE6A8',0.4);
var lp=new THREE.Vector3(dx,5.6,d/2+0.8).applyMatrix4(S.m);
ctx.G.add(lp.x,lp.y,lp.z,2.6,'#FFD890',0.45);
}
}
if(roof==='pitched'){
S.jit=0.03;
S.slab([-w/2-0.4,h-0.2,d/2+0.5],[w/2+0.4,h-0.2,d/2+0.5],[w/2+0.4,h+d*0.22,0],[-w/2-0.4,h+d*0.22,0],0.3,'#4B4F57','#3A3E45');
S.slab([w/2+0.4,h-0.2,-d/2-0.5],[-w/2-0.4,h-0.2,-d/2-0.5],[-w/2-0.4,h+d*0.22,0],[w/2+0.4,h+d*0.22,0],0.3,'#4B4F57','#3A3E45');
S.tri([w/2,h,d/2],[w/2,h,-d/2],[w/2,h+d*0.22-0.2,0],col);
S.tri([-w/2,h,-d/2],[-w/2,h,d/2],[-w/2,h+d*0.22-0.2,0],col);
}else if(roof==='saw'){
var teeth=Math.max(3,Math.round(d/5)),tdp=d/teeth,th=3.2;
S.jit=0.03;
for(i=0;i<teeth;i++){
var z0= -d/2+i*tdp,z1=z0+tdp;
S.quadH([-w/2,h,z0],[w/2,h,z0],[w/2,h+th,z1],[-w/2,h+th,z1],'#4E535C',[0,1,-1]);
S.quadH([-w/2,h,z1],[w/2,h,z1],[w/2,h+th,z1],[-w/2,h+th,z1],'#2B3038',[0,0,1]);
E.m.copy(S.m);
for(var gx= -w/2+1.5;gx<w/2-1;gx+=3.2)if(rng()<0.6)E.quadH([gx,h+0.4,z1+0.03],[gx+2.6,h+0.4,z1+0.03],[gx+2.6,h+th-0.4,z1+0.03],[gx,h+th-0.4,z1+0.03],'#9FC2FF',[0,0,1]);
S.tri([w/2,h,z0],[w/2,h,z1],[w/2,h+th,z1],col);
S.tri([-w/2,h,z1],[-w/2,h,z0],[-w/2,h+th,z1],col);
}
}else{
S.box(-w/2+0.3,h,-d/2+0.3,w/2-0.3,h+0.05,d/2-0.3,'#3B3F46','bnswe');
if(opts.tank){
S.cyl(w*0.25,h+3,-d*0.1,2.2,2.2,3.4,10,'#6B5A48',true,true);
S.cyl(w*0.25,h+6.4,-d*0.1,2.3,0.2,1.3,10,'#4F4337',false,false);
[[1,1],[-1,1],[-1,-1],[1,-1]].forEach(function(k){S.beam([w*0.25+k[0]*1.6,h,-d*0.1+k[1]*1.6],[w*0.25+k[0]*1.6,h+3,-d*0.1+k[1]*1.6],0.2,'#3A3E45');});
}
S.box(-w*0.3,h,d*0.1,-w*0.3+3,h+1.6,d*0.1+2,'#8A9099','b');
}
if(opts.sign!==undefined){
var ss=opts.signScale||3,sy=h*0.82-1.05*ss/2;
var sp=new THREE.Vector3(0,sy,d/2+1.1).applyMatrix4(S.m);
ctx.signs.push({x:sp.x,y:sp.y,z:sp.z,yaw:yaw,s:ss,cell:opts.sign});
S.box(-2.8*ss,sy-0.3,d/2,2.8*ss,sy+0.05,d/2+1.3,'#2A2E35','b');
E.m.copy(S.m);
[-0.6,0,0.6].forEach(function(f){
var lx=f*2.8*ss,ly=sy+1.1*ss+0.5;
S.beam([lx,ly-0.6,d/2+0.35],[lx,ly,d/2+1.5],0.1,'#2A2E35');
E.box(lx-0.35,ly-0.12,d/2+1.45,lx+0.35,ly,d/2+1.75,'#FFF3D0');
var gp=new THREE.Vector3(lx,ly-0.2,d/2+1.8).applyMatrix4(S.m);
ctx.G.add(gp.x,gp.y,gp.z,2.4,'#FFE2A0',0.5);
});
}
S.identity();E.identity();S.jit=0.06;
}

function crane(ctx,a,r){
var S=ctx.S,E=ctx.E,G=ctx.G;
var p=polar(r,a),yaw=yawToCenter(p.x,p.z)+PI;
S.frame(p.x,0,p.z,yaw);S.jit=0.04;
var red='#7A3326',dark='#3A3F47';
[[9,-7],[-9,-7],[9,7],[-9,7]].forEach(function(l){S.beam([l[0],0,l[1]],[l[0],42,l[1]],1.4,red);});
S.beam([-9,41,-7],[9,41,-7],1.2,red);S.beam([-9,41,7],[9,41,7],1.2,red);
S.beam([9,41,-7],[9,41,7],1.2,red);S.beam([-9,41,-7],[-9,41,7],1.2,red);
S.beam([9,20,-7],[9,20,7],0.9,red);S.beam([-9,20,-7],[-9,20,7],0.9,red);
S.beam([9,2,-7],[-9,2,-7],0.9,red);S.beam([9,2,7],[-9,2,7],0.9,red);
S.box(-1.8,42,-30,1.8,45,60,red,'');
S.beam([9,42,-5],[1.8,64,-2],1.0,red);S.beam([-9,42,-5],[-1.8,64,-2],1.0,red);
S.beam([9,42,5],[1.8,64,-2],1.0,red);S.beam([-9,42,5],[-1.8,64,-2],1.0,red);
S.box(-2.2,63,-3,2.2,65,-1,red,'');
S.beam([0,64.5,-2],[0,45,58],0.4,dark);S.beam([0,64.5,-2],[0,45,-29],0.4,dark);
S.beam([0,64.5,-2],[0,45,30],0.35,dark);
S.box(-4.2,45,-16,4.2,50.5,-4,'#C9C4B8','b');
S.box(-2.4,39.8,26,2.4,42,30,'#C9C4B8','');
S.beam([0,39.8,28],[0,22,28],0.12,dark);
E.frame(p.x,0,p.z,yaw);
[[0,65.5,-2],[0,45.6,59.5],[0,45.6,-29.5],[9,42.8,7]].forEach(function(l){
E.box(l[0]-0.35,l[1]-0.35,l[2]-0.35,l[0]+0.35,l[1]+0.35,l[2]+0.35,'#FF2A2A');
var w=new THREE.Vector3(l[0],l[1],l[2]).applyMatrix4(S.m);
G.add(w.x,w.y,w.z,4.2,'#FF3020',0.9);
});
S.identity();E.identity();S.jit=0.06;
}

function buildDocks(ctx){
var S=ctx.S,E=ctx.E,D=ctx.D,rng=ctx.rng,i;
S.jit=0.05;
S.ring(77.9,-0.02,80.8,-0.02,0,TAU,120,'#77726A','up');
S.ring(80.8,-0.01,170,-0.01,0,TAU,96,'#3A3F46','up');


var HB=92*DEG;
sideRng(ctx,'dk-quay',function(){
S.ring(170,-0.01,760,-0.01,HB,TAU-HB,40,'#30353C','up');
S.ring(170,-0.01,250,-0.01,-HB,HB,48,'#454A52','up');
S.ring(250,-0.01,250,-3.2,-HB,HB,48,'#2A2E34','out');
});
for(i=0;i<64;i++)rng();
S.jit=0;
S.ring(248.6,0.02,249.4,0.02,-HB,HB,48,'#C9A227','up');
for(i=0;i<48;i++){var la=(i+0.3)/48*TAU;S.ring(97.8,0.01,98.1,0.01,la,la+0.45/48*TAU,1,'#C9A227','up');}
S.jit=0.06;


var blocks=[[7,38],[52,128],[142,173],[-38,-7],[-128,-52],[-173,-142]];
var r0=80.8,r1=92.2,y0=1.3,y1=7.0,seats=[];
blocks.forEach(function(bl){
var a0=bl[0]*DEG,a1=bl[1]*DEG,seg=Math.max(4,Math.round((a1-a0)/(3*DEG)));
deckQuads(D,r0,y0,r1,y1,a0,a1,seg,1.14,18,'#FFFFFF','#D6D9E0',5);
S.ring(r0,0,r0,y0,a0,a1,seg,'#1C2B4A','in');
S.ring(r0-0.02,y0-0.25,r0-0.02,y0,a0,a1,seg,'#E9ECEF','in');
[a0,a1].forEach(function(ae,ei){
var pa=polar(r0,ae),pb=polar(r1,ae),t=[Math.cos(ae)*(ei?1: -1),0,Math.sin(ae)*(ei?1: -1)];
S.quadH([pa.x,0,pa.z],[pb.x,0,pb.z],[pb.x,y1+0.2,pb.z],[pa.x,y0,pa.z],'#4D5561',t);
});
var nPost=Math.max(2,Math.round((a1-a0)*r1/5));
for(var k=0;k<=nPost;k++){
var ap=a0+(a1-a0)*k/nPost,pp=polar(r1+0.2,ap),pf=polar(r0+4,ap);
S.beam([pp.x,0,pp.z],[pp.x,y1+1.1,pp.z],0.22,'#6C7480');
S.beam([pp.x,0.2,pp.z],[pf.x,y0+2.0,pf.z],0.14,'#5A616C');
if(k<nPost){
var pn=polar(r1+0.2,a0+(a1-a0)*(k+1)/nPost);
S.beam([pp.x,y1+1.0,pp.z],[pn.x,y1+1.0,pn.z],0.1,'#AEB5BF');
S.beam([pp.x,0.3,pp.z],[pn.x,y1-0.5,pn.z],0.1,'#5A616C');
}
}
var aisles=[];
for(var ai=a0+12/r0;ai<a1-6/r0;ai+=14/r0){
var w=0.6/r0;
aisles.push(ai);
S.ring(r0+0.1,y0+0.06,r1,y1+0.06,ai-w,ai+w,1,'#6F7782','up');
}
var onAisle=function(a){for(var q=0;q<aisles.length;q++)if(Math.abs(a-aisles[q])*86<0.75)return true;return false;};
for(var row=0;row<10;row++){
var rr=r0+(row+0.5)*(r1-r0)/10;
addSeatRow(seats,rr,y0+(y1-y0)*(rr-r0)/(r1-r0),a0+1*DEG,a1-1*DEG,0.62,onAisle,0);
}
});
ctx.seatGroups.push({seats:seats,share:1});


[45,-45,135,-135].forEach(function(d){floodTower(ctx,d*DEG,99,52,true,11,6.5,6,4,1.0);});


warehouse(ctx,0,100,60,16,20,'saw','#8E3F2E',{sign:CELL.DOCKS,signScale:3.3,doors:true,lit:0.55});
warehouse(ctx,26*DEG,112,34,13,18,'pitched','#9A4A36',{lit:0.45});
warehouse(ctx,-27*DEG,110,40,19,20,'flat','#7E3A2C',{tank:true,lit:0.5});
warehouse(ctx,96*DEG,128,50,15,22,'saw','#874031',{doors:true,lit:0.4});
warehouse(ctx,-95*DEG,126,46,14,22,'pitched','#93452F',{doors:true,lit:0.4});
warehouse(ctx,160*DEG,120,40,12,18,'flat','#7B3B2D',{lit:0.45});
warehouse(ctx,-158*DEG,124,44,16,20,'saw','#8A4233',{lit:0.45});
warehouse(ctx,180*DEG,112,30,11,16,'pitched','#914430',{doors:true,lit:0.5,sign:CELL.TONK,signScale:2.0});
warehouse(ctx,58*DEG,150,36,18,20,'flat','#6F3528',{lit:0.35,tank:true});
warehouse(ctx,-60*DEG,152,38,17,20,'saw','#7C3A2B',{lit:0.35});


var cols=['#C0392B','#2E6FA8','#E0A030','#3E8E5A','#8A8F96','#D35F2A','#5B4A8E','#1F7A8C','#B03A48','#E8E3D5'];
var list=ctx.inst.container=[];
function yard(aMin,aMax,rMin,rMax,maxH){
for(var r=rMin;r<rMax;r+=3.1){
for(var aa=aMin*DEG;aa<aMax*DEG;aa+=13.0/r){
if(rng()<0.22)continue;
var hgt=1+Math.floor(rng()*maxH),pp=polar(r,aa+6.1/r);
var yaw=yawToCenter(pp.x,pp.z)+(rng()-0.5)*0.04;
for(var k=0;k<hgt;k++)list.push({x:pp.x+(rng()-0.5)*0.2,y:k*2.6,z:pp.z+(rng()-0.5)*0.2,yaw:yaw+(rng()-0.5)*0.03,s:1,color:cols[Math.floor(rng()*cols.length)]});
}
}
}
yard(35,42,101,110,3);yard(-42,-38,101,108,2);
yard(62,86,104,118,3);yard(-86,-62,104,116,3);
yard(122,140,104,116,2);yard(-140,-122,104,115,3);
yard(-14,14,150,160,4);


skyline(ctx,300,430,52,18,95,['#1F2940','#26304A','#2C2A42','#223238'],0.14,function(a){return angDist(a,0)<100*DEG;});
skyline(ctx,560,760,64,22,120,['#1C2438','#222A42','#28263E','#1E2C34'],0.13,function(a){return angDist(a,0)>84*DEG;});
buildWater(ctx,{r0:250,r1:900,a0: -HB,a1:HB,seg:48,y: -1.6,shallow:'#16243C',deep:'#0C1830',far:'#1A2A4A',glint:'#FFD68A',glintAmt:0.45,name:'harbour'});

var shp=polar(268,6*DEG),shYaw=yawToCenter(shp.x,shp.z)+PI/2;
S.frame(shp.x,0,shp.z,shYaw);S.jit=0.03;
S.box(-62,-2,-10,58,4,10,'#5A2420','b');
S.box(-62,4,-10,58,11,10,'#1E2228','b');
S.quadH([58,-2,-10],[72,11,0],[72,11,0],[58,11,-10],'#1E2228',[1,0,-1]);S.triH([58,-2,-10],[72,11,0],[58,11,-10],'#1E2228',[1,0,-1]);
S.triH([58,-2,10],[72,11,0],[58,11,10],'#1E2228',[1,0,1]);S.triH([58,11,-10],[72,11,0],[58,11,10],'#3A3E46',[0,1,0]);
S.box(-62,10.6,-10.2,58,11,10.2,'#C9C4B8','b');
var ccol=['#C0392B','#2E6FA8','#E0A030','#3E8E5A','#8A8F96','#D35F2A','#5B4A8E','#1F7A8C'];
for(var bay=0;bay<7;bay++){
for(var row=0;row<3;row++){
var hgt=1+Math.floor(rng()*3),bx= -34+bay*13.2,bz= -7.2+row*7.2;
for(var lv=0;lv<hgt;lv++)S.box(bx-6.1,11+lv*2.6,bz-1.2,bx+6.1,13.55+lv*2.6,bz+1.2,ccol[Math.floor(rng()*ccol.length)],'b');
}
}
S.box(-60,11,-9,-46,27,9,'#E8E6E0','b');S.box(-61,27,-10,-45,29,10,'#E8E6E0','b');
S.box(-58,29,-2,-53,37,2,'#2A2E34','b');S.box(-58.2,33,-2.2,-52.8,34.4,2.2,'#C9A227','b');
S.identity();S.jit=0.06;
E.frame(shp.x,0,shp.z,shYaw);
for(var wy=0;wy<4;wy++)for(var wx=0;wx<5;wx++)if(rng()<0.7)E.box(-45.95,13.5+wy*3.3,-7.5+wx*3.6,-45.85,14.9+wy*3.3,-5.8+wx*3.6,'#FFD68A');
E.box(-54.4,37,-0.3,-53.8,38.2,0.3,'#FF2A2A');
E.identity();
var mast=new THREE.Vector3(-54.1,38.6,0).applyAxisAngle(_up,shYaw);
ctx.G.add(shp.x+mast.x,mast.y,shp.z+mast.z,4.2,'#FF3020',0.9);


crane(ctx,-19*DEG,205);crane(ctx,6*DEG,236);crane(ctx,27*DEG,222);crane(ctx,66*DEG,238);crane(ctx,-62*DEG,218);
}


function buildGrand(ctx){
var S=ctx.S,E=ctx.E,D=ctx.D,rng=ctx.rng,i,SEG=120;
var sec=8*DEG;
function inScreenSector(a){return angDist(a,0)<sec||angDist(a,PI)<sec;}
S.jit=0.04;
S.ring(77.9,-0.02,80.2,-0.02,0,TAU,120,'#6C6672','up');
S.ring(80.2,-0.02,760,-0.02,0,TAU,64,'#4E4A58','up');

wallRing(S,80,0,2.2,0,TAU,SEG,'#1B2240','in');
wallRing(E,79.97,2.2,2.55,0,TAU,SEG,'#FF3FA4','in');
S.ring(79.95,2.56,80.6,2.56,0,TAU,SEG,'#C9CCD6','up');

var lo={r0:80.6,y0:2.56,r1:96.4,y1:10.4},up={r0:97.8,y0:15.5,r1:123,y1:33};
ctx.deckShade=[23,33,0.7];
var arcs=[[sec,PI-sec],[PI+sec,TAU-sec]];
arcs.forEach(function(ar){
var seg=Math.round((ar[1]-ar[0])/TAU*SEG);
deckSections(D,lo.r0,lo.y0,lo.r1,lo.y1,ar[0],ar[1],seg,0.88,18,['#FFFFFF','#FFE6E0','#FFFFFF','#E4E8FF'],0.93,4,20);
});
[[-sec,sec],[PI-sec,PI+sec]].forEach(function(ar){
seatRows(S,lo.r0,lo.r1,function(r){return lo.y0+(lo.y1-lo.y0)*(r-lo.r0)/(lo.r1-lo.r0);},ar[0],ar[1],4,0.88,['#1E2846','#212C4C','#2C3A66','#30406C']);
});
S.ring(96.4,10.4,97.4,10.4,0,TAU,SEG,'#8C8A96','up');
wallRing(S,97.4,10.4,15.5,0,TAU,SEG,'#3C4674','in');
S.ring(97.35,15.5,97.8,15.5,0,TAU,SEG,'#C9CCD6','up');

deckSections(D,up.r0,up.y0,up.r1,up.y1,6*DEG,TAU-6*DEG,SEG-4,0.97,18,['#FFFFFF','#F2E8FF','#FFF0DC','#F2E8FF'],0.7,4,30);
seatRows(S,up.r0,up.r1,function(r){return up.y0+(up.y1-up.y0)*(r-up.r0)/(up.r1-up.r0);},-6*DEG,6*DEG,3,0.97,['#1E2846','#212C4C','#2C3A66','#30406C']);
wallRing(S,123,33,36.8,0,TAU,SEG,'#2B2F3D','in');

var rf={r0:109.5,r1:127.5,yf:38.4,yb:37.2};
S.jit=0.02;
S.ring(rf.r0,rf.yf,rf.r1,rf.yb,0,TAU,SEG,'#BFC4CD','up');
S.ring(rf.r0,rf.yf-0.9,rf.r1,rf.yb-0.9,0,TAU,SEG,'#6E7386','down');
E.ring(rf.r0+1.2,rf.yf-0.95,rf.r0+1.7,rf.yf-0.95,0,TAU,SEG,'#FFF2D6','down');
E.ring(rf.r0+7.5,rf.yf-1.1,rf.r0+7.9,rf.yf-1.1,0,TAU,SEG,'#FFE9C2','down');
wallRing(S,rf.r0,rf.yf-0.9,rf.yf,0,TAU,SEG,'#EEF0F4','in');
wallRing(S,rf.r1,rf.yb-0.9,rf.yb,0,TAU,SEG,'#9CA2AE','out');
wallRing(S,127.5,0,36.3,0,TAU,SEG,'#5E6270','out');
for(i=0;i<48;i++){
var ta=(i+0.5)/48*TAU,tp0=polar(rf.r0+0.5,ta),tp1=polar(rf.r1,ta);
S.beam([tp0.x,rf.yf+0.05,tp0.z],[tp1.x,rf.yb+2.6,tp1.z],0.35,'#D5D8DE');
S.beam([tp1.x,rf.yb,tp1.z],[tp1.x,rf.yb+2.6,tp1.z],0.35,'#D5D8DE');
}
S.jit=0.04;

for(i=0;i<36;i++){
var aa=(i+0.5)/36*TAU,w=0.5;
if(!inScreenSector(aa))S.ring(lo.r0+0.05,lo.y0+0.08,lo.r1,lo.y1+0.08,aa-w/88,aa+w/88,1,'#6E6A80','up');
if(angDist(aa,0)>7*DEG)S.ring(up.r0+0.05,up.y0+0.08,up.r1,up.y1+0.08,aa-w/110,aa+w/110,1,'#6E6A80','up');
if(i%3===1&& !inScreenSector(aa)){
var vr0=88.4,vr1=90.3,dv=1.3/89;
S.ring(vr0,lo.y0+(vr0-lo.r0)*0.496+0.1,vr1,lo.y0+(vr1-lo.r0)*0.496+0.1,aa-dv,aa+dv,1,'#1C2034','up');
}
}

var nR=76;
for(i=0;i<nR;i++){
var ra=(i+0.5)/nR*TAU;
if(angDist(ra,0)<7*DEG)continue;
var rp=polar(97.25,ra);
ctx.ribbons.push({x:rp.x,y:12.0,z:rp.z,yaw:yawToCenter(rp.x,rp.z),s:1.42,idx:i+3});
}

S.frame(0,0,-98.9,0);
S.box(-12.9,15.5,-1.4,12.9,28.9,0.25,'#15171C','b');
S.box(-13.3,28.9,-1.6,13.3,29.35,1.0,'#2A2E36','');
S.box(-12.9,15.3,0.25,12.9,15.9,0.9,'#2A2E36','');
S.identity();
E.frame(0,0,-98.9,0);
E.box(-12.5,15.62,0.26,12.5,15.78,0.95,'#FF3FA4','b');
E.identity();
ctx.signs.push({x:0,y:29.4,z: -98.3,yaw:0,s:1.25,cell:CELL.GRAND});
ctx.bigScreen={w:24.4,h:12.2,x:0,y:22.2,z: -98.6};

var fc=['#B81E2A','#F4ECD8','#14264A','#C8F03C'];
for(i=0;i<40;i++){
var fa=(i+0.25)/40*TAU,fp=polar(rf.r0+0.6,fa),fp2=polar(rf.r0+0.6,fa+1.8/rf.r0);
S.beam([fp.x,rf.yf,fp.z],[fp.x,rf.yf+4.2,fp.z],0.1,'#E8E4DA');
S.triH([fp.x,rf.yf+3.1,fp.z],[fp.x,rf.yf+4.15,fp.z],[fp2.x,rf.yf+3.6,fp2.z],fc[i%4],[-Math.sin(fa),0,Math.cos(fa)]);
S.triH([fp.x,rf.yf+3.1,fp.z],[fp.x,rf.yf+4.15,fp.z],[fp2.x,rf.yf+3.6,fp2.z],fc[i%4],[Math.sin(fa),0,-Math.cos(fa)]);
}

skyline(ctx,280,420,40,30,150,['#2E2442','#35294A','#2A2640','#3A2C4C'],0.09);


[45,-45,135,-135].forEach(function(d){floodTower(ctx,d*DEG,133,74,false,14,7.5,7,4,0.8);});


var lower=[],upper=[],k,rr;
for(k=0;k<18;k++){
rr=lo.r0+(k+0.5)*(lo.r1-lo.r0)/18;
addSeatRow(lower,rr,lo.y0+(lo.y1-lo.y0)*(rr-lo.r0)/(lo.r1-lo.r0),0,TAU,0.62,function(a){return inScreenSector(a)||Math.abs((a*36/TAU)%1-0.5)<0.035;});
}
for(k=0;k<26;k++){
rr=up.r0+(k+0.5)*(up.r1-up.r0)/26;
addSeatRow(upper,rr,up.y0+(up.y1-up.y0)*(rr-up.r0)/(up.r1-up.r0),0,TAU,0.66,function(a){return angDist(a,0)<7.5*DEG||Math.abs((a*36/TAU)%1-0.5)<0.03;});
}
ctx.seatGroups.push({seats:lower,share:0.56});
ctx.seatGroups.push({seats:upper,share:0.44});
}

















var FC_RUN=24,FC_BLK=16,FC_SECT=24,FC_BANDS=[40,60,80,105,140,190,270,400],FC_NB=(FC_BANDS.length+1)*FC_SECT;
var FC_NAMES= /^(static|emissive|seat-decks|picket-fence|ad-boards|balcony|props#\d+|crowd(#\d+)?)$/;

var FC_LIFT={crowd:1.6,balcony:1.6,'seat-decks':1.2};
function fcBin(x,z){
var a=Math.atan2(x,-z)/TAU+0.5,r=Math.sqrt(x*x+z*z),b=0;
while(b<FC_BANDS.length&&r>=FC_BANDS[b])b++;
return b*FC_SECT+(Math.floor(a*FC_SECT)%FC_SECT);
}
function fcEmpty(n){
var bx=new Float32Array(n*6);
for(var i=0;i<n;i++){bx[i*6]=bx[i*6+1]=bx[i*6+2]=Infinity;bx[i*6+3]=bx[i*6+4]=bx[i*6+5]= -Infinity;}
return bx;
}
function fcGrow(bx,o,x,y,z){
if(x<bx[o])bx[o]=x;if(y<bx[o+1])bx[o+1]=y;if(z<bx[o+2])bx[o+2]=z;
if(x>bx[o+3])bx[o+3]=x;if(y>bx[o+4])bx[o+4]=y;if(z>bx[o+5])bx[o+5]=z;
}

function fcKeep(bx,pad){
var n=bx.length/6,k=0,i,j;
for(i=0;i<n;i++)if(bx[i*6]<=bx[i*6+3])k++;
var out=new Float32Array(k*6);
for(i=0,k=0;i<n;i++){
if(!(bx[i*6]<=bx[i*6+3]))continue;
for(j=0;j<3;j++){out[k+j]=bx[i*6+j]-pad;out[k+3+j]=bx[i*6+3+j]+pad;}
k+=6;
}
return out;
}

function fcRuns(m,pad){
var g=m.geometry,P=g.attributes.position;
if(!P||P.isInterleavedBufferAttribute||P.itemSize!==3||(g.groups&&g.groups.length))return null;
var pa=P.array,ix=g.index?g.index.array:null,n=Math.floor((ix?ix.length:P.count)/3);
if(!n)return null;
var runs=Math.ceil(n/FC_RUN),bx=fcEmpty(runs);
for(var t=0;t<n;t++){
var o=Math.floor(t/FC_RUN)*6;
for(var v=0;v<3;v++){var q=(ix?ix[t*3+v]:t*3+v)*3;fcGrow(bx,o,pa[q],pa[q+1],pa[q+2]);}
}
for(var i=0;i<runs*6;i+=6)for(var j=0;j<3;j++){bx[i+j]-=pad;bx[i+3+j]+=pad;}
return bx;
}


function fcBins(m,pad){
var g=m.geometry,P=g.attributes.position;
if(!P||P.isInterleavedBufferAttribute||P.itemSize!==3|| !m.instanceMatrix)return null;
var pa=P.array,lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity],i,j;
for(i=0;i<P.count;i++)for(j=0;j<3;j++){var v=pa[i*3+j];if(v<lo[j])lo[j]=v;if(v>hi[j])hi[j]=v;}
if(!(lo[0]<=hi[0]))return null;
var me=m.instanceMatrix.array,cnt=m.instanceMatrix.count,bx=fcEmpty(FC_NB);
for(i=0;i<cnt;i++){
var e=i*16,o=fcBin(me[e+12],me[e+14])*6;
for(j=0;j<8;j++){
var x=j&1?hi[0]:lo[0],y=j&2?hi[1]:lo[1],z=j&4?hi[2]:lo[2];
fcGrow(bx,o,me[e]*x+me[e+4]*y+me[e+8]*z+me[e+12],me[e+1]*x+me[e+5]*y+me[e+9]*z+me[e+13],
me[e+2]*x+me[e+6]*y+me[e+10]*z+me[e+14]);
}
}
return fcKeep(bx,pad);
}

function fineCullPrep(ctx){
var list=[];
ctx.group.children.forEach(function(o){
if(!o.isMesh|| !FC_NAMES.test(o.name))return;
var e={m:o,pad:0.05+(FC_LIFT[o.name.replace(/#\d+$/,'')]||0),b:null,w:null,ver: -1,mw:new Float64Array(16),out:false,
mask:o.layers.mask,runs: !o.isInstancedMesh,r0:0,r1:Infinity};
fcRefresh(e);
if(e.b&&e.b.length)list.push(e);
});
ctx.fine={list:list,cam:new Float64Array(32),proj:new THREE.Matrix4(),fr:new THREE.Frustum(),pl:new Float64Array(24),on:true};
}
function fcVersion(m){return m.isInstancedMesh?m.instanceMatrix.version:m.geometry.attributes.position.version+(m.geometry.index?m.geometry.index.version*65536:0);}

function fcRefresh(e){
var m=e.m,ver=fcVersion(m);
if(ver===e.ver&&e.b)return;
e.ver=ver;
e.b=e.runs?fcRuns(m,e.pad):fcBins(m,e.pad);
e.w=e.b?new Float32Array(e.b.length):null;
e.kb=e.b?new Float32Array(Math.ceil(e.b.length/6/FC_BLK)*6):null;
e.mw[0]=NaN;
}

function fcStale(e){
var me=e.m.matrixWorld.elements,mw=e.mw;
if(fcVersion(e.m)!==e.ver)return true;
for(var k=0;k<16;k++)if(mw[k]!==me[k])return true;
return false;
}


function fcPlace(b,w,kb,me){
var k,j;
for(k=0;k<kb.length;k+=6){kb[k]=kb[k+1]=kb[k+2]=Infinity;kb[k+3]=kb[k+4]=kb[k+5]= -Infinity;}
for(k=0;k<b.length;k+=6){
var x0=Infinity,y0=Infinity,z0=Infinity,x1= -Infinity,y1= -Infinity,z1= -Infinity;
for(j=0;j<8;j++){
var x=b[k+(j&1?3:0)],y=b[k+(j&2?4:1)],z=b[k+(j&4?5:2)];
var X=me[0]*x+me[4]*y+me[8]*z+me[12],Y=me[1]*x+me[5]*y+me[9]*z+me[13],Z=me[2]*x+me[6]*y+me[10]*z+me[14];
if(X<x0)x0=X;if(Y<y0)y0=Y;if(Z<z0)z0=Z;if(X>x1)x1=X;if(Y>y1)y1=Y;if(Z>z1)z1=Z;
}
w[k]=x0;w[k+1]=y0;w[k+2]=z0;w[k+3]=x1;w[k+4]=y1;w[k+5]=z1;
var o=Math.floor(k/6/FC_BLK)*6;
fcGrow(kb,o,x0,y0,z0);fcGrow(kb,o,x1,y1,z1);
}
}

function fcIn(pl,w,k){
for(var j=0;j<24;j+=4){
var nx=pl[j],ny=pl[j+1],nz=pl[j+2];
if(nx*(nx>0?w[k+3]:w[k])+ny*(ny>0?w[k+4]:w[k+1])+nz*(nz>0?w[k+5]:w[k+2])+pl[j+3]<0)return false;
}
return true;
}

function fcScan(pl,w,kb,from,dir){
var nb=w.length/6,b=Math.floor(from/FC_BLK);
for(;b>=0&&b*FC_BLK<nb;b+=dir){
if(!fcIn(pl,kb,b*6))continue;
var lo=b*FC_BLK,hi=Math.min(nb,lo+FC_BLK)-1,i=dir>0?Math.max(lo,from):Math.min(hi,from);
for(;i>=lo&&i<=hi;i+=dir)if(fcIn(pl,w,i*6))return i;
}
return-1;
}


function fineCull(F,camera){
if(!F|| !camera|| !camera.projectionMatrix)return;
var ce=camera.matrixWorldInverse.elements,pe=camera.projectionMatrix.elements,c=F.cam,same=F.on,list=F.list,i;
for(i=0;i<16;i++){if(c[i]!==ce[i]){same=false;c[i]=ce[i];}if(c[16+i]!==pe[i]){same=false;c[16+i]=pe[i];}}
F.on=true;
for(i=0;i<list.length&&same;i++)if(fcStale(list[i]))same=false;
if(same)return;
F.fr.setFromProjectionMatrix(F.proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
var pl=F.pl;
for(i=0;i<6;i++){var P0=F.fr.planes[i];pl[i*4]=P0.normal.x;pl[i*4+1]=P0.normal.y;pl[i*4+2]=P0.normal.z;pl[i*4+3]=P0.constant;}
for(i=0;i<list.length;i++){
var e=list[i],m=e.m,k;
fcRefresh(e);
if(!e.b)continue;
var me=m.matrixWorld.elements,mw=e.mw,w=e.w,nb=w.length/6,moved=false;
for(k=0;k<16;k++)if(mw[k]!==me[k]){moved=true;mw[k]=me[k];}
if(moved)fcPlace(e.b,w,e.kb,me);
var first= -1,last= -1;
if(m.castShadow){first=0;last=nb-1;}
else{
first=fcScan(pl,w,e.kb,0,1);
if(first>=0&&e.runs){last=fcScan(pl,w,e.kb,nb-1,-1);if(last<first)last=first;}
}
var inView=first>=0;
if(inView===e.out){e.out= !inView;m.layers.mask=inView?e.mask:0;}
if(e.runs&&inView){
var whole=first===0&&last===nb-1;
var r0=whole?0:first*FC_RUN*3,r1=whole?Infinity:(last-first+1)*FC_RUN*3;
if(r0!==e.r0||r1!==e.r1){e.r0=r0;e.r1=r1;m.geometry.drawRange.start=r0;m.geometry.drawRange.count=r1;}
}
}
}

function fineCullOff(F){
if(!F)return;
for(var i=0;i<F.list.length;i++){
var e=F.list[i];
if(e.out){e.out=false;e.m.layers.mask=e.mask;}
if(e.runs&&(e.r0!==0||e.r1!==Infinity)){e.r0=0;e.r1=Infinity;e.m.geometry.drawRange.start=0;e.m.geometry.drawRange.count=Infinity;}
}
F.on=false;
}





var CROWD_SECTORS=10,CROWD_SECTORS_LOW=6;
function sectorsOf(list,n){
var out=[],i;
for(i=0;i<n;i++)out.push([]);
for(i=0;i<list.length;i++){
var L=list[i],a=Math.atan2(L.x,-L.z)/TAU+0.5/n;
out[Math.floor((a-Math.floor(a))*n)%n].push(L);
}
return out.filter(function(s){return s.length>0;});
}

function sectorGeometry(base,list,lift){
var g=new THREE.BufferGeometry(),k;
if(base.index)g.setIndex(base.index);
for(k in base.attributes)if(Object.prototype.hasOwnProperty.call(base.attributes,k))g.setAttribute(k,base.attributes[k]);
if(!base.boundingSphere)base.computeBoundingSphere();
var bs=base.boundingSphere,reach=bs.radius+bs.center.length(),cx=0,cy=0,cz=0,i,L;
for(i=0;i<list.length;i++){L=list[i];cx+=L.x;cy+=L.y||0;cz+=L.z;}
cx/=list.length;cy=cy/list.length+bs.center.y;cz/=list.length;
var R=0;
for(i=0;i<list.length;i++){
L=list[i];
var dx=L.x-cx,dy=(L.y||0)+bs.center.y-cy,dz=L.z-cz;
R=Math.max(R,Math.sqrt(dx*dx+dy*dy+dz*dz)+reach*(L.s||1));
}
g.boundingSphere=new THREE.Sphere(new THREE.Vector3(cx,cy,cz),R+(lift||0));
return g;
}






var BAKE_SECTORS=8;








var PROP_VARY={
houseA:{w:0.12,d:0.08,h:0.1,mirror:true,grime:0.22,gh:2.4,roof:0.12},
houseB:{w:0.1,d:0.08,h:0.08,mirror:true,grime:0.22,gh:2.4,roof:0.12},
houseC:{w:0.12,d:0.06,h:0.12,mirror:true,grime:0.2,gh:2.0,roof:0.08},
cottage:{w:0.12,d:0.06,h:0.1,mirror:true,grime:0.24,gh:1.8,roof:0.14},
hut:{w:0.08,d:0.05,h:0.12,mirror:true,grime:0.18,gh:1.4,roof:0.05},
shophouse:{w:0.12,d:0.06,h:0.1,mirror:true,grime:0.26,gh:1.8,roof:0.12},
gazebo:{w:0.06,d:0.06,h:0.06,mirror:false,grime:0,gh:1,roof:0.06}
};

function propHash(x,z,salt){
var h=Math.imul((Math.round(x*20)|0)^0x9E3779B9,0x85EBCA6B)^Math.imul((Math.round(z*20)|0)+salt*0x632BE5AB,0xC2B2AE35);
h^=h>>>15;h=Math.imul(h,0x2C1B3C6D);h^=h>>>12;h=Math.imul(h,0x297A2D39);h^=h>>>15;
return(h>>>0)/4294967296;
}
function bakeProps(ctx,kinds,I){
var all=[],protos=[];
Object.keys(kinds).forEach(function(k){
var list=I[k];
if(!list|| !list.length)return;
var geo=kinds[k].geo(),vars=Array.isArray(geo)?geo:[geo],vy=kinds[k].vary||PROP_VARY[k]||null;
protos.push.apply(protos,vars);
for(var i=0;i<list.length;i++){
var L0=list[i],gi=vars.length>1?Math.min(vars.length-1,Math.floor(propHash(L0.x,L0.z,7)*vars.length)):0;
all.push({L:L0,g:vars[gi],x:L0.x,z:L0.z,vy:vy});
}
ctx.counts[kinds[k].name]=list.length;
});
if(!all.length)return;
if(!ctx.bakedMat)ctx.bakedMat=ctx.mat(new THREE.MeshLambertMaterial({vertexColors:true}));
sectorsOf(all,ctx.st.bakeSectors>0?ctx.st.bakeSectors:BAKE_SECTORS).forEach(function(grp,gi){
var nv=0,ni=0,e,i;
for(i=0;i<grp.length;i++){nv+=grp[i].g.attributes.position.count;ni+=grp[i].g.index.count;}
var pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3);
var idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni),vo=0,io=0;
for(i=0;i<grp.length;i++){
e=grp[i];
var L=e.L,g=e.g,P0=g.attributes.position.array,N0=g.attributes.normal.array,C0=g.attributes.color.array;
var AX=g.attributes.aux?g.attributes.aux.array:null,IX=g.index.array,n=g.attributes.position.count;
var yaw=L.yaw||0,c=Math.cos(yaw),sn=Math.sin(yaw),sc=L.s||1,ox=L.x,oy=L.y||0,oz=L.z;
var ic=lin(L.color||'#FFFFFF'),f=ic.r*13.7+ic.g*5.1+ic.b*7.3,tv=0.72+0.56*(f-Math.floor(f));
var VY=e.vy,sx=1,sy=1,sz=1,mir=false,grime=0,gh=1,tr=tv,tg=tv,tb=tv;
if(VY){
sx=1+(propHash(ox,oz,1)-0.5)*2*VY.w;sy=1+(propHash(ox,oz,2)-0.5)*2*VY.h;sz=1+(propHash(ox,oz,3)-0.5)*2*VY.d;
mir=VY.mirror&&propHash(ox,oz,4)<0.5;grime=VY.grime;gh=VY.gh;
var rv=0.8+0.4*propHash(ox,oz,5),hue=(propHash(ox,oz,6)-0.5)*2*VY.roof;
tr=rv*(1+hue);tg=rv;tb=rv*(1-hue);
}
var mx=mir? -sx:sx;
for(var v=0;v<n;v++){
var j=v*3,o=(vo+v)*3,x=P0[j]*mx,y=P0[j+1],z=P0[j+2]*sz;
pos[o]=(c*x+sn*z)*sc+ox;pos[o+1]=y*sy*sc+oy;pos[o+2]=(-sn*x+c*z)*sc+oz;
var nx=N0[j],ny=N0[j+1],nz=N0[j+2];
if(VY){nx/=mx;ny/=sy;nz/=sz;var nl=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;nx/=nl;ny/=nl;nz/=nl;}
nor[o]=c*nx+sn*nz;nor[o+1]=ny;nor[o+2]= -sn*nx+c*nz;
var ax=AX?AX[v]:0,r=C0[j],gg=C0[j+1],bb=C0[j+2];
if(ax>1.5){col[o]=r*tr;col[o+1]=gg*tg;col[o+2]=bb*tb;}
else{col[o]=r*(1+(ic.r-1)*ax);col[o+1]=gg*(1+(ic.g-1)*ax);col[o+2]=bb*(1+(ic.b-1)*ax);}
if(grime&&y<gh){var gk=1-grime*(1-(y<0?0:y/gh));col[o]*=gk;col[o+1]*=gk;col[o+2]*=gk*0.97;}
}
if(mir){for(var t=0;t<IX.length;t+=3){idx[io+t]=IX[t]+vo;idx[io+t+1]=IX[t+2]+vo;idx[io+t+2]=IX[t+1]+vo;}}
else for(var t2=0;t2<IX.length;t2++)idx[io+t2]=IX[t2]+vo;
vo+=n;io+=IX.length;
}
var geo=new THREE.BufferGeometry();
geo.setIndex(new THREE.BufferAttribute(idx,1));
geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));
geo.setAttribute('color',new THREE.BufferAttribute(col,3));
geo.computeBoundingSphere();
var mesh=new THREE.Mesh(ctx.geom(geo),ctx.bakedMat);
mesh.name='props#'+gi;
ctx.group.add(mesh);
});
protos.forEach(function(g){g.dispose();});
}




function crowdLook(venue){
var R=TC.Region;
try{return venue&&venue.country&&R&&typeof R.crowd==='function'?R.crowd(venue.country):null;}catch(e){return null;}
}


function crowdMaterial(ctx){
if(ctx.crowdMat)return ctx.crowdMat;
var W=ctx.waveUni,CL=crowdLook(ctx.venue);
ctx.crowdUni={
uTime:{value:0},uExcite:{value:0},uCeleb:{value:0},uShare:{value:0.5},uStand:{value:0},uJump:{value:1},uFlagWave:{value:0},
uWave:W.uWave,uWaveA:W.uWaveA,uWaveW:W.uWaveW,uUmb:{value:0},uWalk:{value:0},uLook:{value:0},
uSkin0:{value:lin(CL?CL.uni[0]:SKINS[0]).clone()},uSkin1:{value:lin(CL?CL.uni[1]:SKINS[1]).clone()},uSkin2:{value:lin(CL?CL.uni[2]:SKINS[3]).clone()},
uHair0:{value:lin(CL?CL.hair[0]:'#241810').clone()},uHair1:{value:lin(CL?CL.hair[1]:'#D2AE6A').clone()},
uPants0:{value:lin('#2B3A55').clone()},uPants1:{value:lin('#7A6A52').clone()},
uHat:{value:new THREE.Vector4(1,1,1,0)}
};
ctx.crowdMat=ctx.mat(patchCrowd(new THREE.MeshLambertMaterial({vertexColors:true}),ctx.crowdUni));
return ctx.crowdMat;
}









var BLOCKS=32;
function blockAt(x,z){var u=Math.atan2(x,-z)/TAU+0.5;u-=Math.floor(u);return Math.min(BLOCKS-1,Math.floor(u*BLOCKS));}
function crowdBlocks(st,venue,teams){
var F=st.fans||{},rng=U.makeRng(U.hashString('blocks-'+venue.id)),out=[],i=0;
var home=F.home,away=F.away;
if(!home){
var seen={},best=[];
st.shirts.forEach(function(h){var key=h.toUpperCase();if(/^#(F[0-9A-F]){3}$|^#FFFFFF$|^#F4F1EA$/.test(key))return;seen[key]=(seen[key]||0)+1;});
Object.keys(seen).forEach(function(h){best.push([seen[h],h]);});
best.sort(function(p,q){return q[0]-p[0];});
home=best.length&&best[0][0]>1?[best[0][1],best.length>1?best[1][1]:best[0][1]]:null;
away=best.length>2&&best[0][0]>1?[best[2][1]]:null;
}
var kind=venue.kind,big=kind==='arena'?1:kind==='stadium'?0.8:kind==='club'?0.35:0.15;
var pH=F.homeShare!==undefined?F.homeShare:0.5*big,pA=F.awayShare!==undefined?F.awayShare:0.24*big;
if(teams){home=teams[0];away=teams[1]||teams[0];pH=0.5;pA=0.42;}
if(!home)pH=0;
if(!away)pA=0;
var colourful=st.shirts.filter(function(h){var c=hexRgb(h);return Math.max(c[0],c[1],c[2])-Math.min(c[0],c[1],c[2])>60;});
if(!colourful.length)colourful=st.shirts;
while(i<BLOCKS){
var r=rng(),side=r<pH?'H':r<pH+pA?'A':'N',run=1+Math.floor(rng()*3),pal=side==='H'?home:away;
var lean=colourful[Math.floor(rng()*colourful.length)],second=rng()<0.3;
for(var j=0;j<run&&i<BLOCKS;j++,i++){
if(side==='N')out.push({col:lean,alt:null,k:0,side:side});
else out.push({col:pal[second&&pal.length>1?1:0],alt:pal.length>1?pal[second?0:1]:null,k:0.8,side:side});
}
}
return out;
}

function blockBytes(blocks,data){
data=data||new Uint8Array(BLOCKS*4);
for(var i=0;i<BLOCKS;i++){
var b=blocks[i],c=b&&b.col?lin(b.col):null;
data[i*4]=c?Math.round(Math.sqrt(c.r)*255):255;data[i*4+1]=c?Math.round(Math.sqrt(c.g)*255):255;
data[i*4+2]=c?Math.round(Math.sqrt(c.b)*255):255;data[i*4+3]=c?Math.round(b.k*255):0;
}
return data;
}
function blockTexture(ctx){
var t=new THREE.DataTexture(blockBytes(ctx.blocks),BLOCKS,1,THREE.RGBAFormat);
t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;
t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;
return ctx.tex(t);
}

function blockShirt(ctx,x,z,shirt,r1,r2){
var b=ctx.blocks&&ctx.blocks[blockAt(x,z)];
if(!b||b.side==='N'||r1>b.k*0.72)return shirt;
return r2<0.22&&b.alt?b.alt:b.col;
}


var EVENT_CROWD={high:0.4,mid:0.35,low:0.15,potato:0.08};
function buildCrowd(ctx){
var st=ctx.st,rng=U.makeRng(U.hashString('crowd-'+ctx.venue.id));
var base=Math.round(st.crowdMax*clamp(ctx.q.crowdDensity===undefined?1:ctx.q.crowdDensity,0,2));
var picked=[],plain=0,extra=EVENT_CROWD[ctx.detail.tier]!==undefined?EVENT_CROWD[ctx.detail.tier]:EVENT_CROWD.high;
ctx.seatGroups.forEach(function(gp){
var want=Math.min(gp.seats.length,Math.round(base*(1+extra)*gp.share)),arr=gp.seats.slice();
plain+=Math.min(gp.seats.length,Math.round(base*gp.share));


var used=new Uint8Array(arr.length),got=0,tries=0,L=arr.length,s0,q,r;
while(got<want&&tries++ <want*3){
s0=Math.floor(rng()*L);r=2+Math.floor(rng()*5);
for(q=0;q<r&&got<want;q++){var sx=(s0+q)%L;if(!used[sx]){used[sx]=1;picked.push(arr[sx]);got++;}}
}
for(q=0;q<L&&got<want;q++)if(!used[q]){used[q]=1;picked.push(arr[q]);got++;}
});
var n=picked.length;
ctx.counts.crowd=plain;
ctx.counts.crowdEvent=n;
if(!n)return;
var lowEnd=ctx.detail.tier==='low'||ctx.detail.tier==='potato';
var geo=ctx.geom(personGeometry(lowEnd));
var dummy=new THREE.Object3D();
var mat=crowdMaterial(ctx);

var looks=[],brng=U.makeRng(U.hashString('crowd-blocks-'+ctx.venue.id));
for(var i=0;i<n;i++){
var yaw=picked[i].yaw+(rng()-0.5)*0.5,sc=0.95+rng()*0.14;
var shirt=st.shirts[Math.floor(rng()*st.shirts.length)],sk=rng();
shirt=blockShirt(ctx,picked[i].x,picked[i].z,shirt,brng(),brng());
if(picked[i].shirt)shirt=picked[i].shirt;
looks.push({x:picked[i].x,y:picked[i].y,z:picked[i].z,yaw:yaw,s:sc,shirt:shirt,
c:[rng(),sk*sk*0.9+sk*0.1,0.6+rng()*0.8,rng()]});
}
var groups=sectorsOf(looks,lowEnd?CROWD_SECTORS_LOW:CROWD_SECTORS);



var order=U.makeRng(U.hashString('crowd-order-'+ctx.venue.id)),vis=[];
ctx.crowdMeshes=[];
for(var gi=0;gi<groups.length;gi++){
var grp=groups[gi],m=grp.length,aC=new Float32Array(m*4),cols=new Float32Array(m*3);
for(var sh=m-1;sh>0;sh--){var sj=Math.floor(order()*(sh+1)),st0=grp[sh];grp[sh]=grp[sj];grp[sj]=st0;}
var sg=ctx.geom(sectorGeometry(geo,grp,0.6));
var mesh=new THREE.InstancedMesh(sg,mat,m);
for(var j=0;j<m;j++){
var s=grp[j];
dummy.position.set(s.x,s.y,s.z);
dummy.rotation.set(0,s.yaw,0);
dummy.scale.set(s.s,s.s,s.s);
dummy.updateMatrix();
mesh.setMatrixAt(j,dummy.matrix);
mesh.setColorAt(j,lin(s.shirt));
aC[j*4]=s.c[0];aC[j*4+1]=s.c[1];aC[j*4+2]=s.c[2];aC[j*4+3]=s.c[3];
}
cols.set(mesh.instanceColor.array);
sg.setAttribute('aCrowd',new THREE.InstancedBufferAttribute(aC,4));
mesh.name='crowd'+(groups.length>1?'#'+gi:'');
mesh.frustumCulled=true;
var everyday=Math.min(m,Math.round(m*plain/n));
mesh.count=everyday;
mesh.visible=everyday>0;
ctx.group.add(mesh);
ctx.crowdMeshes.push({mesh:mesh,n:m,base:everyday,shirts:cols});
for(j=0;j<everyday;j++)vis.push(grp[j]);
}
if(!vis.length)vis=looks;
ctx.crowdVis=vis;



var nv=vis.length,nf=Math.min(140,Math.round(nv*0.06));
if(nf>0){
var fg=ctx.geom(heldPropsGeometry()),fmesh=new THREE.InstancedMesh(fg,mat,nf),aF=new Float32Array(nf*4),stepF=nv/nf;
for(var fi=0;fi<nf;fi++){
var F=vis[Math.floor(fi*stepF+stepF*0.5)%nv];
dummy.position.set(F.x,F.y,F.z);dummy.rotation.set(0,F.yaw,0);dummy.scale.set(F.s,F.s,F.s);dummy.updateMatrix();
fmesh.setMatrixAt(fi,dummy.matrix);fmesh.setColorAt(fi,lin(F.shirt));
aF[fi*4]=F.c[0];aF[fi*4+1]=F.c[1];aF[fi*4+2]=F.c[2];aF[fi*4+3]=F.c[3];
}
fg.setAttribute('aCrowd',new THREE.InstancedBufferAttribute(aF,4));
fmesh.frustumCulled=false;fmesh.visible=false;fmesh.name='crowd-held-props';
ctx.group.add(fmesh);ctx.flagMesh=ctx.umbMesh=fmesh;ctx.flagShirts=new Float32Array(fmesh.instanceColor.array);
}

var bal=ctx.balcony;
if(bal&&bal.length){
var bg=ctx.geom(sectorGeometry(geo,bal,1.2)),bm=new THREE.InstancedMesh(bg,mat,bal.length),aB=new Float32Array(bal.length*4);
var kit=['#F4F1EA','#EDE8DA','#F4F1EA','#F8F6F0','#14264A'];
for(var bi=0;bi<bal.length;bi++){
var Bp=bal[bi];
dummy.position.set(Bp.x,Bp.y,Bp.z);dummy.rotation.set(0,Bp.yaw||0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();
bm.setMatrixAt(bi,dummy.matrix);bm.setColorAt(bi,lin(kit[bi%kit.length]));
var sk2=rng();aB[bi*4]=rng();aB[bi*4+1]=sk2*sk2*0.9+sk2*0.1;aB[bi*4+2]=0.6+rng()*0.8;aB[bi*4+3]=0;
}
bg.setAttribute('aCrowd',new THREE.InstancedBufferAttribute(aB,4));
bm.visible=false;bm.name='balcony';bm.frustumCulled=true;
ctx.group.add(bm);ctx.balconyMesh=bm;
}
}

function flagGeometry(B){
B=B||new Batch({aux:true});
B.aux=6;B.box(0.31,0.95,-0.02,0.35,2.55,0.02,'#D8D0C0','b');
B.aux=7;
B.quad([0.35,1.95,0],[1.25,1.93,0],[1.25,2.5,0],[0.35,2.52,0],'#FFFFFF');
B.quad([1.25,1.93,0],[0.35,1.95,0],[0.35,2.52,0],[1.25,2.5,0],'#FFFFFF');
return B;
}


function heldPropsGeometry(){return umbrellaGeometry(flagGeometry(new Batch({aux:true}))).build();}

function finalize(ctx){FINALIZE.forEach(function(f){f(ctx);});}


var FINALIZE=[finalizeStatic,finalizeEmissive,finalizeDecks,finalizeGlowScreen];
function finalizeStatic(ctx){
var grp=ctx.group;
if(ctx.S.count()){
var g=ctx.S.build();
var sm=new THREE.Mesh(ctx.geom(g),ctx.mat(new THREE.MeshLambertMaterial({vertexColors:true})));
sm.name='static';grp.add(sm);

var si=ctx.scrIn,R=ctx.S._remap;
if(si&&R){
var col=g.attributes.color,seen={},ids=[],base=[],black=[];
for(var i=si.v0;i<si.v1;i++){
var u=R[i];
if(seen[u])continue;
seen[u]=1;
ids.push(u);
base.push(col.array[u*3],col.array[u*3+1],col.array[u*3+2]);
black.push(si.black[(i-si.v0)*3],si.black[(i-si.v0)*3+1],si.black[(i-si.v0)*3+2]);
}
ctx.scrIn={attr:col,ids:ids,base:new Float32Array(base),black:new Float32Array(black),white:false};
if(ctx.ballColour==='white')screensInBatch(ctx,true);
}else ctx.scrIn=null;
}
ctx.S.free();
}

function screensInBatch(ctx,white){
var si=ctx.scrIn;
if(!si|| !si.ids||si.white===white)return;
var a=si.attr.array,src=white?si.black:si.base;
for(var k=0;k<si.ids.length;k++){var u=si.ids[k]*3;a[u]=src[k*3];a[u+1]=src[k*3+1];a[u+2]=src[k*3+2];}
si.attr.needsUpdate=true;
si.white=white;
}
function finalizeEmissive(ctx){
var grp=ctx.group;
if(ctx.E.count()){
var eg=ctx.E.build();
var em=new THREE.Mesh(ctx.geom(eg),ctx.mat(new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false})));
em.name='emissive';grp.add(em);

var R=ctx.E._remap,LR=ctx.lampRanges;
if(R&&LR&&LR.length){
var seen={},ids=[];
LR.forEach(function(rg){for(var i=rg[0];i<rg[1];i++){var u=R[i];if(!seen[u]){seen[u]=1;ids.push(u);}}});
var off=lin(LAMP_OFF),on=lin(LAMP_ON);
ctx.lampIn={attr:eg.attributes.color,ids:ids,off:[off.r,off.g,off.b],on:[on.r,on.g,on.b],k:ctx.time==='day'?0:1};
}
}
ctx.E.free();
}


function setLamps(ctx,k){
k=clamp(k,0,1);
var L=ctx.lampIn;
if(L&&Math.abs(L.k-k)>0.001){
var a=L.attr.array,o=L.off,n=L.on;
var r=o[0]+(n[0]-o[0])*k,g=o[1]+(n[1]-o[1])*k,b=o[2]+(n[2]-o[2])*k;
for(var i=0;i<L.ids.length;i++){var u=L.ids[i]*3;a[u]=r;a[u+1]=g;a[u+2]=b;}
L.attr.needsUpdate=true;
L.k=k;
}
if(ctx.glowUni&&ctx.glowUni.uLamp)ctx.glowUni.uLamp.value=k;
if(ctx.beamUni&&ctx.beamUni.uLamp)ctx.beamUni.uLamp.value=k;
if(ctx.floodBeams)ctx.floodBeams.visible=k>0.02;
}
function finalizeDecks(ctx){
var grp=ctx.group;
if(ctx.D.count()){
var dTex=ctx.tex(canvasTexture(deckTexture(ctx.st,U.makeRng(99),ctx.detail.textureScale,crowdLook(ctx.venue)),{repeat:true,aniso:ctx.aniso}));
var sh=ctx.deckShade||[1000,1001,1];
var uni=ctx.deckUni={uTime:{value:0},uBounce:{value:0},uWave:ctx.waveUni.uWave,uWaveA:ctx.waveUni.uWaveA,uWaveW:ctx.waveUni.uWaveW,
uBlk:{value:ctx.blockTex=blockTexture(ctx)},uShade:{value:new THREE.Vector3(sh[0],sh[1],sh[2])}};
var dm=new THREE.Mesh(ctx.geom(ctx.D.build()),ctx.mat(patchDeck(new THREE.MeshLambertMaterial({map:dTex,vertexColors:true}),uni)));
dm.name='seat-decks';grp.add(dm);
}
}
function finalizeGlowScreen(ctx){
var grp=ctx.group;


var gm=ctx.detail.glow?ctx.G.build(ctx.glowUni={uGlow:{value:1},uTime:{value:0}}):null;
if(gm){ctx.geom(gm.geometry);ctx.mat(gm.material);grp.add(gm);ctx.glowMesh=gm;}
if(ctx.glowUni&&ctx.glowUni.uLamp)ctx.glowUni.uLamp.value=ctx.time==='day'?0:1;
var beamSrc=(ctx.floodsAll&&ctx.floodsAll.length)?ctx.floodsAll:ctx.floods;
if(beamSrc&&beamSrc.length&&ctx.detail.glow&&ctx.detail.tier!=='low'&&ctx.detail.tier!=='potato'){
var beamGrp=new THREE.Group();beamGrp.name='flood-beams';
var beamUni=ctx.beamUni={uLamp:{value:ctx.time==='day'?0:1},uTime:{value:0},uColor:{value:lin(ctx.time==='night'?'#DCE8FF':'#FFE8BE').clone()}};
var beamMat=ctx.mat(new THREE.ShaderMaterial({
uniforms:beamUni,
vertexShader:[
'varying vec2 vUv; varying vec3 vNormal; varying vec3 vViewPos;',
'void main(){',
'  vUv = uv;',
'  vNormal = normalize(normalMatrix * normal);',
'  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
'  vViewPos = -mv.xyz;',
'  gl_Position = projectionMatrix * mv;',
'}'].join('\n'),
fragmentShader:[
'uniform float uLamp; uniform float uTime; uniform vec3 uColor;',
'varying vec2 vUv; varying vec3 vNormal; varying vec3 vViewPos;',
'void main(){',
'  float edge = pow(abs(dot(normalize(vNormal), normalize(vViewPos))), 1.75);',
'  float vert = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.14, vUv.y);',
'  float topFade = smoothstep(1.0, 0.72, vUv.y);',
'  float shimmer = 0.92 + 0.08 * sin(uTime * 1.4 + vUv.x * 12.566);',
'  float a = edge * vert * (0.28 + 0.72 * topFade) * uLamp * shimmer * 0.075;',
'  if (a < 0.002) discard;',
'  gl_FragColor = vec4(uColor * a, 1.0);',
'}'].join('\n'),
transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,toneMapped:false
}));
var _bUp=new THREE.Vector3(0,-1,0),_bDir=new THREE.Vector3(),_bSrc=new THREE.Vector3(),_bDst=new THREE.Vector3(0,2,0),_bQ=new THREE.Quaternion();
for(var bi=0;bi<beamSrc.length;bi++){
var ft=beamSrc[bi];
_bSrc.set(ft.x,ft.h+1.2,ft.z);
_bDir.copy(_bDst).sub(_bSrc);
var blen=_bDir.length()*0.82;
if(blen<10)continue;
var bGeo=ctx.geom(new THREE.ConeGeometry(Math.min(20,blen*0.32),blen,14,1,true));
bGeo.translate(0,-blen*0.5,0);
var bm=new THREE.Mesh(bGeo,beamMat);
bm.position.copy(_bSrc);
_bQ.setFromUnitVectors(_bUp,_bDir.normalize());
bm.quaternion.copy(_bQ);
bm.renderOrder=4;
bm.matrixAutoUpdate=false;bm.updateMatrix();
beamGrp.add(bm);
}
beamGrp.visible=ctx.time!=='day';
ctx.floodBeams=beamGrp;
grp.add(beamGrp);
}
if(ctx.bigScreen){
var b=ctx.bigScreen,smat=ctx.mat(new THREE.MeshBasicMaterial({toneMapped:false}));
var sgeo=ctx.geom(new THREE.PlaneGeometry(b.w,b.h)),suv=sgeo.attributes.uv;
for(var ui=0;ui<suv.count;ui++)suv.setY(ui,1-suv.getY(ui));
var smesh=new THREE.Mesh(sgeo,smat);
smesh.position.set(b.x,b.y,b.z);smesh.rotation.y=b.yaw||0;smesh.name='big-screen';
grp.add(smesh);
var scr=ctx.screen=makeScreen(ctx,smat,texSize(512,ctx.detail.textureScale),texSize(256,ctx.detail.textureScale),ctx.venue.name.toUpperCase(),ctx.renderer);
scr.setBase('WELCOME TO\n'+ctx.venue.name.toUpperCase(),true);
scr.prime(Object.keys(CELEBRATE).map(function(k){return CELEBRATE[k].screen;}).filter(function(t){return typeof t==='string';}).concat(['']));
ctx.redraws.push(function(){scr.redrawAll();});
}
}


var DEFAULT_WEAR=0.12;





var KIT={
Batch:Batch,polar:polar,yawToCenter:yawToCenter,angDist:angDist,clamp:clamp,lin:lin,shade:shade,hexRgb:hexRgb,
DEG:DEG,PI:PI,TAU:TAU,CELL:CELL,SKINS:SKINS,
floodTower:floodTower,deckQuads:deckQuads,deckSections:deckSections,seatRows:seatRows,addSeatRow:addSeatRow,wallRing:wallRing,skyline:skyline,hillRing:hillRing,
warehouse:warehouse,water:buildWater,smoke:smokePlume,mountains:mountainRing,flag:flagOn,bunting:bunting,
makeCanvas:makeCanvas,canvasTexture:canvasTexture,texSize:texSize,fontStr:fontStr,
proto:{houseA:houseA,houseB:houseB,houseC:houseC,oak:treeOak,pine:treePine,container:containerGeo},
animals:animalSet,AUX:AUX,


bits:BITS,hash:propHash,side:sideRng
};


function getVenue(id){
for(var i=0;i<VENUES.length;i++)if(VENUES[i].id===id)return VENUES[i];
return VENUES[0];
}
function resolveQuality(q){
var Q=Cfg.QUALITY;
if(q==='auto'){
var low=false;
try{low=(window.devicePixelRatio||1)>2.5&&(navigator.hardwareConcurrency||8)<=4;}catch(e){low=false;}
q=low?'low':'high';
}
if(q&&typeof q==='object')return U.shallowMerge({},Q.high,q);
if(typeof q==='string'&&Q[q])return U.shallowMerge({id:q},Q[q]);
return U.shallowMerge({id:'high'},Q.high);
}















function skyLastFor(tier){return tier==='low'||tier==='mid'||tier==='potato';}
function resolveDetail(opts,q){
var p=opts.profile&&typeof opts.profile==='object'?opts.profile:null;
var tier=typeof opts.tier==='string'?opts.tier:p&&typeof p.tier==='string'?p.tier:null;
if(!p&&tier&&TC.Device&&TC.Device.profile)p=TC.Device.profile(tier);
var D={tier:tier||q.id||'high',textureScale:1,glow:true,propDensity:1,skyLast:false,starScale:1,clouds:true};
D.sheen=D.tier!=='low'&&D.tier!=='potato';
if(!p)return D;
if(p.sheen!==undefined)D.sheen= !!p.sheen;
if(p.textureScale!==undefined)D.textureScale=clamp(+p.textureScale||1,0.25,1);
if(p.glow!==undefined)D.glow= !!p.glow;
if(p.propDensity!==undefined)D.propDensity=clamp(+p.propDensity,0,1);
if(p.shadows!==undefined)q.shadows= !!p.shadows;
if(p.shadowMapSize)q.shadowMapSize=p.shadowMapSize;
if(p.crowdDensity!==undefined)q.crowdDensity=clamp(+p.crowdDensity,0,2);
if(p.clouds===false)D.clouds=false;
D.skyLast=skyLastFor(D.tier);
if(D.tier==='low')D.starScale=0.5;
if(D.tier==='potato')D.starScale=0.35;
return D;
}






function thinProps(I,keep,kinds){
if(!(keep<1))return;
var inSight=function(L){return angDist(Math.atan2(L.x,-L.z),0)<20*DEG;};
Object.keys(kinds).forEach(function(k){
var list=I[k],kd=kinds[k];
if(!list|| !list.length||kd.thin==='keep')return;
if(kd.thin==='stack'){
var levels=keep>=0.75?2:1,lv=kd.level||2.6;
I[k]=list.filter(function(L){return inSight(L)||(L.y||0)<lv*levels-0.1;});
}else I[k]=list.filter(function(L,i){return inSight(L)||((i*0.6180339887+0.37)%1)<keep;});
});
}

var PROP_KINDS={
houseA:{name:'houses-bungalow',geo:function(){return[houseA(0),houseA(1),houseA(2)];}},
houseB:{name:'houses-gable',geo:function(){return[houseB(0),houseB(1),houseB(2)];}},
houseC:{name:'houses-brick',geo:function(){return[houseC(0),houseC(1),houseC(2)];}},
oak:{name:'trees-oak',geo:function(){return treeOak();}},
pine:{name:'trees-pine',geo:function(){return treePine();}},
container:{name:'containers',geo:function(){return containerGeo();},thin:'stack',level:2.6}
};
var BUILDERS={westville:function(ctx){buildWestville(ctx);},docks:function(ctx){buildDocks(ctx);},grand:function(ctx){buildGrand(ctx);}};








var LEGACY_DRAWS={westville:1337777,docks:1335952,grand:1337069};
function rngAt(seed,n){return U.makeRng(((seed>>>0)+Math.imul(n,0x6D2B79F5))>>>0);}

function layoutSignature(I){
var h=2166136261>>>0,n=0;
Object.keys(I).sort().forEach(function(k){
(I[k]||[]).forEach(function(L){
var t=k+Math.round(L.x*100)+','+Math.round((L.y||0)*100)+','+Math.round(L.z*100)+','+Math.round((L.yaw||0)*1000)+(L.color||'')+';';
for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619);}
n++;
});
});
return n+':'+(h>>>0).toString(16);
}

function sideRng(ctx,key,fn){
var keep=ctx.rng,side=U.makeRng(U.hashString(key+'-'+ctx.venue.id));
ctx.rng=ctx.S.rng=side;
try{fn();}finally{ctx.rng=ctx.S.rng=keep;}
}

function styleDefaults(st){
var d={grassTint:'#FFFFFF',stars:0,led:false,zing:false,crowdMax:600,clouds:null,amb:['#FFFFFF',0.05],
shirts:STYLE.westville.shirts};
for(var k in d)if(st[k]===undefined)st[k]=d[k];
return st;
}





var CELEBRATE={
four:{dur:3.4,share:0.75,cell:CELL.FOUR,screen:'FOUR!',screenDelay:1.75},
six:{dur:4.6,share:1.0,cell:CELL.SIX,screen:'SIX!',screenDelay:2.0},
wicket:{dur:3.0,share:0.38,cell:CELL.OUT,screen:'OUT!',screenDelay:2.3},
win:{dur:7.5,share:1.0,cell:CELL.TONK,screen:'WHAT A\nWIN!',screenDelay:0},



ovation:{dur:6.0,share:0.85,cell:CELL.CHEER,screen:null,screenDelay:0.35}
};
var SCREEN_MIN_SHOW=1.6;












var TIME_LOOK={
day:{
sky:{top:'#2C79CF',mid:'#7DB8EA',horizon:'#DDEFF8',bottom:'#DDEFF8',midH:0.30,sunColor:'#FFF8DE',glowColor:'#FFF1C4',glow:0.55,disc:0.0009},
fog:'#DDEFF8',hemi:['#CBE6FF','#58783A',0.54],sun:['#FFF6E0',1.16],amb:['#FFF8EE',0.06],sunPos:[-34,62,44],
clouds:{count:10,top:'#FFFFFF',bottom:'#C4D5E6',warm:'#FFF6E6'},stars:0
},
dusk:{
sky:{top:'#261F63',mid:'#8A4A8E',horizon:'#FF9C58',bottom:'#FF9C58',midH:0.20,sunColor:'#FFE3AA',glowColor:'#FF9A55',glow:1.0,disc:0.0012},
fog:'#F09A62',hemi:['#FFBF94','#3F325C',0.64],sun:['#FFD8A8',1.24],amb:['#FFAD80',0.06],sunPos:[-55,26,80],
clouds:{count:9,top:'#B79ED8',bottom:'#FF9A74',warm:'#FFC08E'},stars:0
},
night:{
sky:{top:'#040A20',mid:'#0B1A42',horizon:'#284470',bottom:'#284470',midH:0.22,sunColor:'#F2F5FF',glowColor:'#8FA9F0',glow:0.45,
disc:0.00026,sunDir:[-0.134,0.259,-0.956]},
fog:'#284470',hemi:['#5570B8','#182032',0.46],sun:['#F4F7FF',1.34],amb:['#9AB0EA',0.08],sunPos:[26,84,30],
clouds:null,stars:320
},
evening:{
sky:{top:'#141C46',mid:'#3B3A74',horizon:'#E2865C',bottom:'#B8765E',midH:0.16,sunColor:'#FFC48C',glowColor:'#FF8A4E',glow:0.85,
disc:0.0014,sunDir:[-0.84,0.04,-0.54]},
fog:'#6C5A76',hemi:['#9A9AD8','#293528',0.54],sun:['#FFBC82',0.76],amb:['#A69CD0',0.1],sunPos:[-70,14,-45],
clouds:{count:8,top:'#6C6A9C',bottom:'#E08A6A',warm:'#FFB080'},stars:70
}
};
var TIME_KEYS=['sky','hemi','sun','amb','sunPos','clouds','stars'];


function timeFor(venue,t){
var own=venue.time==='night'||venue.time==='dusk'?venue.time:'day';
t=t==='day'||t==='dusk'||t==='night'?t:own;
if(t==='night'&&own!=='night'&& !venue.lit&&(venue.kind==='village'||venue.kind==='club'||venue.kind==='school'))return'evening';
return t;
}

function timeStyle(st,time){
var L=TIME_LOOK[time]||TIME_LOOK.day,o={},k;
for(k in st)if(Object.prototype.hasOwnProperty.call(st,k))o[k]=st[k];
for(var i=0;i<TIME_KEYS.length;i++)o[TIME_KEYS[i]]=L[TIME_KEYS[i]];
o.fog=[L.fog,st.fog[1],st.fog[2]];
return o;
}

function lampPost(ctx,a,r,h){
var S=ctx.S,E=ctx.E,p=polar(r,a),yaw=yawToCenter(p.x,p.z);
S.frame(p.x,0,p.z,yaw);
S.cyl(0,0,0,0.13,0.09,h,6,'#2E3A34',false,false);
S.box(-0.06,h-0.1,-0.06,0.06,h,1.25,'#2E3A34');
S.box(-0.28,h-0.42,0.85,0.28,h-0.1,1.45,'#3A443E');
E.m.copy(S.m);
E.panel(0,h-0.43,1.15,0.46,0.5,0,'#FFE2A8',0.01);
var wc=new THREE.Vector3(0,h-0.5,1.15).applyMatrix4(S.m);
ctx.G.add(wc.x,wc.y,wc.z,3.2,'#FFD9A0',0.55);
S.identity();E.identity();
}

function timeLights(ctx){
var t=ctx.time,kind=ctx.venue.kind||'stadium',big=kind==='stadium'||kind==='arena'|| !!ctx.venue.lit;


var later= !!(ctx.dyn&&ctx.dyn.night&&big);
if(ctx.masts>0||(t!=='night'&&t!=='evening'&& !later))return;
sideRng(ctx,'time-lights',function(){
if((t==='night'||later)&&big){
var rMax=0;
ctx.seatGroups.forEach(function(gp){(gp.seats||[]).forEach(function(s){var d=Math.sqrt(s.x*s.x+s.z*s.z);if(d>rMax)rMax=d;});});
var r=clamp((rMax||105)+10,Cfg.BOUNDARY_RADIUS+25,175),H=clamp(r*0.5,44,80);
[45,-45,135,-135].forEach(function(d){floodTower(ctx,d*DEG,r,H,false,13,7,7,4,0.85);});
}else{

var rl=Cfg.BOUNDARY_RADIUS+4.5;
[52,96,140,-52,-96,-140].forEach(function(d){lampPost(ctx,d*DEG,rl,7.5);});
}
});
}


function grassSize(ctx){return texSize(1024,ctx.lowQ?Math.min(0.5,ctx.detail.textureScale):ctx.detail.textureScale);}

function buildPlan(venueId,opts){
opts=opts||{};
var venue=getVenue(venueId),st=styleDefaults(STYLE[venue.id]||STYLE.grand);
var q=resolveQuality(opts.quality),D=resolveDetail(opts,q);
var lowQ=q.id==='low'||(q.crowdDensity!==undefined&&q.crowdDensity<0.6);
var pitchKind=PITCH_KINDS[opts.pitchKind]?opts.pitchKind:(venue.pitch&&PITCH_KINDS[venue.pitch.kind]?venue.pitch.kind:'flat');
return{venue:venue,st:st,gSize:grassSize({lowQ:lowQ,detail:D}),pitchKind:pitchKind,hi:D.textureScale>=1};
}




function prefetch(venueId,opts){
try{
var b=buildPlan(venueId,opts),k=texKeys(b.venue,b.st,b.gSize,b.pitchKind,b.hi);


for(var mk in TEXC.mem)if(Object.prototype.hasOwnProperty.call(TEXC.mem,mk)&&mk!==k.grass&&mk!==k.pitch)delete TEXC.mem[mk];
return texRead([k.grass,k.pitch],opts&&opts.maxMs>0?opts.maxMs:900);
}catch(e){return Promise.resolve(0);}
}








function build(scene,venueId,opts){
var B=builder(venueId,opts);
B.step(Infinity);
return B.attach(scene);
}







function builder(venueId,opts){
opts=opts||{};
var t0=U.now(),spent=0,fontAtStart=FONT_READY;
var venue=getVenue(venueId);
var st=styleDefaults(STYLE[venue.id]||STYLE.grand),ownSt=st;

var time=timeFor(venue,opts.time);
if(time!==timeFor(venue,null))st=timeStyle(st,time);


var dyn=opts.clock&&typeof opts.clock==='object'?{night: !!opts.clock.night&&time!=='evening'}:null;
var q=resolveQuality(opts.quality);
var D=resolveDetail(opts,q);
var renderer=opts.renderer||null;
var aniso=1;
try{if(renderer&&renderer.capabilities)aniso=Math.min(8,renderer.capabilities.getMaxAnisotropy()||1);}catch(e){aniso=1;}
try{if(renderer&&renderer.shadowMap&&q.shadows)renderer.shadowMap.enabled=true;}catch(e){}

var group=new THREE.Group();
group.name='Stadium:'+venue.id;
var res={textures:[],materials:[],geometries:[]};
var rng=U.makeRng(U.hashString('tonk-'+venue.id));
var ctx={
venue:venue,st:st,ownSt:ownSt,dyn:dyn,time:time,masts:0,q:q,detail:D,lowQ:q.id==='low'||(q.crowdDensity!==undefined&&q.crowdDensity<0.6),
aniso:aniso,group:group,rng:rng,renderer:renderer,
S:new Batch({jitter:0.06,rng:rng}),E:new Batch(),D:new Batch({uv:true}),G:new GlowBatch(),
seatGroups:[],signs:[],ribbons:[],inst:{},counts:{},redraws:[],anims:[],
pitchKind:PITCH_KINDS[opts.pitchKind]?opts.pitchKind:(venue.pitch&&PITCH_KINDS[venue.pitch.kind]?venue.pitch.kind:'flat'),
pitchWear:clamp(opts.pitchWear===undefined?DEFAULT_WEAR: +opts.pitchWear||0,0,1),
tex:function(t){res.textures.push(t);return t;},
mat:function(m){res.materials.push(m);return m;},
geom:function(g){res.geometries.push(g);return g;}
};
var kinds={},kk;
for(kk in PROP_KINDS)if(Object.prototype.hasOwnProperty.call(PROP_KINDS,kk))kinds[kk]=PROP_KINDS[kk];

ctx.propKind=function(key,name,geoFn,thin,level){
if(!kinds[key])kinds[key]={name:name,geo:geoFn,thin:thin,level:level};
return ctx.inst[key]||(ctx.inst[key]=[]);
};

ctx.waveUni={uWave:{value:0},uWaveA:{value:0},uWaveW:{value:0.42}};
if(st.fill===undefined)st.fill=venue.kind==='arena'?0.95:venue.kind==='stadium'?0.86:venue.kind==='club'?0.74:0.62;
ctx.blocks=crowdBlocks(st,venue,null);
var layout=null,I=null,shared=null,sOpts=null,pairMesh=null,stumps=null,skyGroup=null;
var STEPS=[
function(){buildAtmosphere(ctx,null);},
function(){fieldTextures(ctx,'grass');},
function(){fieldTextures(ctx,'pitch');},
function(){buildField(ctx);},
function(){
buildSightscreens(ctx);


if(LEGACY_DRAWS[venue.id]!==undefined)ctx.rng=ctx.S.rng=rngAt(U.hashString('tonk-'+venue.id),LEGACY_DRAWS[venue.id]);
(BUILDERS[venue.id]||BUILDERS.grand)(ctx,KIT);
ctx.rng=ctx.S.rng=rng;
layout=layoutSignature(ctx.inst);
timeLights(ctx);
},
function(){buildBoards(ctx);},
function(){finalizeStatic(ctx);},
function(){finalizeEmissive(ctx);finalizeDecks(ctx);},
function(){finalizeGlowScreen(ctx);},
function(){
I=ctx.inst;
thinProps(I,D.propDensity,kinds);
bakeProps(ctx,kinds,I);
},
function(){buildCrowd(ctx);buildBanners(ctx);buildAnimals(ctx);},
function(){buildRain(ctx);buildCovers(ctx);buildWalkers(ctx);if(TC.Gulls)TC.Gulls.build(ctx);},
stumpsAndFreeze,
function(){fineCullPrep(ctx);}
];
var k=0,attached=false,cancelled=false;
function stumpsAndFreeze(){

shared={
stumpGeo:ctx.geom(stumpGeometry()),bailGeo:ctx.geom(bailGeometry()),
stumpMat:ctx.mat(new THREE.MeshLambertMaterial({vertexColors:true})),
bailMat:ctx.mat(new THREE.MeshLambertMaterial({vertexColors:true}))
};
sOpts={shadows: !!q.shadows,zing:st.zing,seed:U.hashString(venue.id)&0xffff};
pairMesh=new THREE.InstancedMesh(shared.stumpGeo,shared.stumpMat,6);
pairMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
pairMesh.castShadow= !!q.shadows;pairMesh.receiveShadow=false;pairMesh.frustumCulled=false;pairMesh.name='stumps';
group.add(pairMesh);
shared.pair={mesh:pairMesh};
stumps={striker:new StumpSet('striker',shared,sOpts),bowler:new StumpSet('bowler',shared,sOpts)};
res.materials.push(stumps.striker.bailMat,stumps.bowler.bailMat);
group.add(stumps.striker.group,stumps.bowler.group);





group.updateMatrixWorld(true);
skyGroup=null;
(function freeze(o){
if(o.name==='sky'){skyGroup=o;return;}
if(o!==group)o.matrixAutoUpdate=false;
for(var i=0;i<o.children.length;i++)freeze(o.children[i]);
})(group);
group.matrixAutoUpdate=false;
group.updateMatrixWorld=function(){if(skyGroup)skyGroup.updateMatrixWorld(true);};
}
var stepMs=[];
function stepOn(budgetMs){
if(cancelled)return true;
var s0=U.now();
while(k<STEPS.length){
var s1=U.now();
STEPS[k++]();
stepMs.push(Math.round(U.now()-s1));
if(U.now()-s0>=budgetMs)break;
}
spent+=U.now()-s0;
return k>=STEPS.length;
}
function cancelBuild(){
if(attached||cancelled)return;
cancelled=true;
res.geometries.forEach(function(g){try{g.dispose();}catch(e){}});
res.materials.forEach(function(m){try{m.dispose();}catch(e){}});
res.textures.forEach(function(t){try{t.dispose();}catch(e){}});
group.traverse(function(o){if(o.isInstancedMesh&&o.dispose){try{o.dispose();}catch(e){}}});
}


function finish(scene){
if(k<STEPS.length)stepOn(Infinity);
attached=true;
if(ctx.wx&&ctx.wx.dyn)ctx.wx.dyn.lit=ctx.masts>0;
if(scene){
ctx.prevBackground=scene.background;ctx.prevFog=scene.fog;
scene.background=ctx.myBackground;
scene.fog=ctx.myFog;
scene.add(group);
}

var cancelFont=ctx.redraws.length&& !fontAtStart?watchFont(function(){ctx.redraws.forEach(function(f){f();});}):function(){};


var time=0,excite=0,exciteTarget=0,celebT=0,celebDur=1,celebKind=null,lastShift= -1;
var celebShare=0.5,celebStand=0,celebFlags=false,balconyOn=false,flagWave=0,balconyHeld=false,crowdHid=null;
var disposed=false;


var screenWait=0,screenHold=0,screenShown=0,screenPending=null,screenBaseNew=false;


function showScreen(text){
var hot=text!==null;
ctx.screen.temp=hot?text:null;
ctx.screen.show(hot?text:null,hot);
}





function setBigScreenText(text){
if(!ctx.screen)return;
var nb=String(text===undefined||text===null?'':text);
if(nb!==ctx.screen.base)ctx.screen.setBase(nb,false);
if(screenPending!==null){screenBaseNew=true;return;}
if(ctx.screen.temp!==null){
screenHold=Math.min(screenHold,SCREEN_MIN_SHOW-screenShown);
if(screenHold>0)return;
}
showScreen(null);
}


var SBD=null;
function scoreBoardVis(){
dressVis();
if(!SBD)return;
var black=(ctx.st.screens==='black')||ctx.ballColour==='white',vis=SBD.on&&black&& !disposed;
SBD.meshes.forEach(function(m){m.visible=vis;});
}


var DRS=null,WLS=null;
function dressVis(){
wallVis();
if(disposed|| !hasDress(ctx))return;
var black=(ctx.st.screens==='black')||ctx.ballColour==='white',vis=black&& !(SBD&&SBD.on);
if(!DRS&& !vis)return;
if(!DRS){
DRS=buildDress(ctx);
ctx.redraws.push(function(){if(DRS&&DRS.key!==null&& !disposed){drawDress(DRS.cv,groundName);DRS.tex.needsUpdate=true;}});
}
if(vis&&DRS.key!==groundName){drawDress(DRS.cv,groundName);DRS.tex.needsUpdate=true;DRS.key=groundName;DRS.paints++;}
DRS.meshes.forEach(function(m){m.visible=vis;});
}


function wallVis(){
if(disposed|| !hasWallFace(ctx))return;
var vis=ctx.ballColour==='white';
if(!WLS&& !vis)return;
if(!WLS)WLS=buildWallFace(ctx);
WLS.meshes.forEach(function(m){m.visible=vis;});
}
function setScoreBoard(o){
if(disposed|| !hasScoreBoard(ctx))return false;
if(!o||typeof o!=='object'){if(SBD){SBD.on=false;scoreBoardVis();}return false;}
if(!SBD){
SBD=buildScoreBoard(ctx);
ctx.redraws.push(function(){if(SBD&&SBD.o&& !disposed){drawScoreBoard(SBD.cv,SBD.o,groundName);SBD.tex.needsUpdate=true;}});
}
var key=[groundName,o.team,o.runs,o.wkts,o.overs,o.note,o.tag].join('|');
if(key!==SBD.key){
drawScoreBoard(SBD.cv,o,groundName);
SBD.tex.needsUpdate=true;SBD.key=key;SBD.o=o;SBD.paints++;
}
SBD.on=true;scoreBoardVis();
return SBD.meshes[0].visible;
}





var WT={overcast:0,rain:0,dew:0,wet:0},WX={o:0,rain:0,dew:0,wet:0,pwet:0},wxBusy=false,umb=0;
var CV={on:false,t:0,moving:false,idle:0,P:{},hid:false,posed:false};
var WV={on:false,k:0,a:0,speed:0.34,near:null,autoT:0};
var EV={cur:null,full:false,stage:null,pyroT:0,flashT:0};

function rmNow(){try{return!!(TC.UI&&TC.UI.fx&&TC.UI.fx.reduced&&TC.UI.fx.reduced());}catch(e){return false;}}
var DAY={cur:null,stand:{},members:{},gateA:null};
var HON={cur:null};
var crowdF=1;
var exitA=(st.exitA!==undefined?st.exitA:14)*DEG,exit=polar(Cfg.BOUNDARY_RADIUS+3.5,exitA);
function approach(v,t,step){return v<t?Math.min(t,v+step):Math.max(t,v-step);}
function num01(v,d){return typeof v==='number'&&isFinite(v)?clamp(v,0,1):d;}
function weatherStep(dt,snap){
var oT=Math.max(WT.overcast,WT.rain>0.005?0.55+0.45*WT.rain:0);
var wetT=Math.max(WT.wet,WT.dew*0.3,WT.rain>0.02?0.55+0.45*WT.rain:0),covered=CV.on&& !CV.moving;
if(snap){
WX.o=oT;WX.rain=WT.rain;WX.dew=WT.dew;WX.wet=wetT;
if(!covered)WX.pwet=wetT;
}else{
WX.o=approach(WX.o,oT,dt*0.35);WX.rain=approach(WX.rain,WT.rain,dt*0.8);WX.dew=approach(WX.dew,WT.dew,dt*0.3);
WX.wet=approach(WX.wet,wetT,dt*(wetT>WX.wet?0.25:0.03));
if(!covered)WX.pwet=approach(WX.pwet,wetT,dt*(wetT>WX.pwet?0.25:0.03));
}
var umbT=WX.rain>0.12?1:0;
umb=snap?umbT:approach(umb,umbT,dt*0.9);
if(ctx.crowdUni)ctx.crowdUni.uUmb.value=umb;
if(ctx.umbMesh)ctx.umbMesh.visible=umb>0.01||flagWave>0.01;
applyWeather(ctx,WX);
wxBusy=WX.o!==oT||WX.rain!==WT.rain||WX.dew!==WT.dew||WX.wet!==wetT||(!covered&&WX.pwet!==wetT)||umb!==umbT;
}
function coversStep(dt){
var C=ctx.covers,i;
if(CV.moving){
CV.t=CV.on?Math.min(CT.end,CV.t+dt):Math.max(0,CV.t-dt);
if(CV.on?CV.t>=CT.end:CV.t<=0){CV.moving=false;wxBusy=true;}
}
var vis=CV.on||CV.moving;
C.mesh.visible=C.crew.visible=vis;
if(!vis){
if(CV.hid){CV.hid=false;stumps.striker.group.visible=stumps.bowler.group.visible=true;}
if(ctx.crowdUni){ctx.crowdUni.uWalk.value=0;ctx.crowdUni.uLook.value=0;}
return;
}
var P=coverPose(CV.t,CV.on,CV.P),u=C.uni,cu=ctx.crowdUni;
u.uEdge.value=P.edge;u.uRollX.value=P.rollX;u.uRollY.value=P.rollY;u.uRollR.value=P.r;u.uLift.value=P.lift;u.uCTime.value=time;
if(cu){
cu.uWalk.value=P.walk;
var look=0;
if(CV.on&& !CV.moving){
CV.idle+=dt;
var ph=CV.idle%7;
look=ph<1?smooth01(ph):ph<2.4?1:ph<3.2?1-smooth01((ph-2.4)/0.8):0;
}else CV.idle=0;
cu.uLook.value=look;
}
if(CV.moving|| !CV.posed){
for(i=0;i<COVER.STAFF_Z.length;i++){
_m4.makeRotationY(P.yaw);_m4.setPosition(P.sx+C.jit[i],P.sy,COVER.STAFF_Z[i]);
C.crew.setMatrixAt(i,_m4);
}
C.crew.instanceMatrix.needsUpdate=true;
CV.posed= !CV.moving;
}
var hide=P.edge<0.3;
if(hide!==CV.hid){CV.hid=hide;stumps.striker.group.visible=stumps.bowler.group.visible= !hide;}
}
function walkersStep(dt){
var W=ctx.walkers,m=W.mesh,aC=m.geometry.attributes.aCrowd,all=true;
W.t+=dt;
for(var i=0;i<W.list.length;i++){
var w=W.list[i],k=clamp((W.t-w.delay)/w.dur,0,1),there=k>=1;
if(!there)all=false;
if(there&& !W.on)_m4.makeTranslation(0,-50,0);
else{_m4.makeRotationY(w.yaw);_m4.setPosition(w.x0+(w.x1-w.x0)*k,0,w.z0+(w.z1-w.z0)*k);}
m.setMatrixAt(i,_m4);
var legs=there||W.t<w.delay? -2: -3;
if(aC.array[i*4+2]!==legs){aC.array[i*4+2]=legs;aC.needsUpdate=true;}
}
m.instanceMatrix.needsUpdate=true;
if(all&&W.t>W.dur+W.hold){m.visible=false;W.list.length=0;}
}
function waveStep(dt){
var wu=ctx.waveUni,N=WV.near;
if(WV.autoT>0){WV.autoT-=dt;if(WV.autoT<=0){WV.autoT=0;WV.on=false;}}
WV.k=approach(WV.k,WV.on?1:0,dt*(N?1.6:0.6));
if(N)WV.a=N.a;
else if(WV.k>0&& !WV.held)WV.a=(WV.a+WV.speed*dt)%TAU;
if(WV.k<=0)WV.held=false;
if(WV.k>0)wu.uWaveA.value=WV.a;
wu.uWaveW.value=N?N.w:0.42;
wu.uWave.value=WV.k;
}
function stageStep(dt){
var S=EV.stage;
if(!S){EV.pyroT=EV.flashT=0;return;}
EV.flashT=Math.max(0,EV.flashT-dt);
if(S.lamps)S.lamps.material.color.setScalar(1+(rmNow()?0.5:1.6)*EV.flashT);
EV.pyroT=Math.max(0,EV.pyroT-dt);
for(var i=0;i<S.pyro.length;i++){
var m=S.pyro[i],k=EV.pyroT/2.6,on=EV.pyroT>0;
m.visible=on;
if(!on)continue;
var burst=(k>0.85?(1-k)/0.15:k<0.12?k/0.12:1)*(0.78+0.22*Math.sin(time*37+i*2.1));
m.scale.set(0.9+0.25*Math.sin(time*29+i),4.2*burst+0.01,0.9+0.25*Math.cos(time*31+i));
m.updateMatrix();m.updateMatrixWorld(true);
}
}

function crowdCounts(){
if(!ctx.crowdMeshes)return;


var dayFull= !!(DAY.cur&&DAY.cur.full);
ctx.crowdMeshes.forEach(function(c){var full=EV.full||(dayFull&&c.base>0)?c.n:c.base;c.mesh.count=Math.round(full*crowdF);c.mesh.visible=c.mesh.count>0;});
}

function instBlocks(mesh){
if(mesh._tcBlk)return mesh._tcBlk;
var n=mesh.instanceMatrix.count,a=mesh.instanceMatrix.array,out=new Uint8Array(n);
for(var j=0;j<n;j++)out[j]=blockAt(a[j*16+12],a[j*16+14]);
return(mesh._tcBlk=out);
}



function teamShirts(ev){
var sides=ev&&ev.teams.length?ev.teams:null,cols=sides?sides.map(function(t){return[lin(teamCols(t)[0]).clone(),lin(teamCols(t)[1]).clone()];}):null;
var th=DAY.cur,L=function(list){return list&&list.length?list.map(function(h){return lin(h).clone();}):null;};
var dc=th?L(th.shirts):null,sc=th&&th.stand?L(th.stand.cols):null,mc=th&&th.members?L(th.members.cols):null;
var share=th?clamp(+th.share||0,0,1):0;
function dress(mesh,shirts,salt){
var arr=mesh.instanceColor.array,blk=th&&(sc||mc)?instBlocks(mesh):null;
arr.set(shirts);
for(var j=0;j<mesh.instanceColor.count;j++){
var h=((Math.imul(j+1,2654435761)^Math.imul(salt+7,40503))>>>0)%1000/1000,c=null;
if(cols&&h<=0.6)c=cols[h<0.3?0:cols.length-1][h%0.3<0.21?0:1];
if(th){
var h2=((Math.imul(j+7,2246822519)^Math.imul(salt+13,3266489917))>>>0)%1000/1000,b=blk?blk[j]: -1;
if(mc&&DAY.members[b]){if(h2<th.members.share)c=mc[Math.floor(h2*997)%mc.length];}
else if(sc&&DAY.stand[b]){if(h2<0.92*th.stand.k)c=sc[(b+Math.floor(h2*7))%sc.length];}
else if(dc&&h2<share)c=dc[Math.floor(h2*997)%dc.length];
}
if(c){arr[j*3]=c.r;arr[j*3+1]=c.g;arr[j*3+2]=c.b;}
}
mesh.instanceColor.needsUpdate=true;
}
(ctx.crowdMeshes||[]).forEach(function(c,gi){dress(c.mesh,c.shirts,gi);});
if(ctx.flagMesh)dress(ctx.flagMesh,ctx.flagShirts,99);
}



var DAY_STAND=[13,14,15,17,18,19];
function dayBlockSets(th,gateA){
DAY.stand={};DAY.members={};
if(th&&th.stand)DAY_STAND.forEach(function(b){DAY.stand[b]=1;});
if(th&&th.members){
var g0=typeof gateA==='number'&&isFinite(gateA)?Math.min(BLOCKS-1,Math.floor(((gateA/TAU+0.5)%1+1)%1*BLOCKS)):blockAt(exit.x,exit.z);
for(var d= -2;d<=2;d++)DAY.members[(g0+d+BLOCKS)%BLOCKS]=1;
}
}


function dayBlocks(base,th){
if(!th)return base;
var out=base.map(function(b){return{col:b.col,alt:b.alt,k:b.k,side:b.side};}),D=th.decks;
for(var i=0;i<out.length;i++){
var b=out[i];
if(th.members&&DAY.members[i]){b.col=th.members.cols[i%th.members.cols.length];b.k=0.85;b.side='D';}
else if(th.stand&&DAY.stand[i]){b.col=th.stand.cols[i%th.stand.cols.length];b.k=th.stand.k;b.side='D';}
else if(D&&(b.side==='N'||(D.home&&b.side==='H')||(D.fans>0&&(b.side==='H'||b.side==='A')&&((i*7+3)%10)/10<D.fans))){
b.col=D.cols[i%D.cols.length];b.k=Math.max(b.k,D.k);
}
}
return out;
}

function dayDress(){
var th=DAY.cur,ev=EV.cur,Bd=ctx.boards;
if(ctx.bannerState){
if(th&&th.banners)ctx.bannerState={lines:th.banners.slice(0,BANNERS),looks:th.looks||BANNER_LOOKS};
else ctx.bannerState={lines:bannerLines(ctx,ev),looks:bannerLooks(ev)};
groundBanners();
}
if(Bd){
var cells=ev?eventCells(Bd.base,Bd.count,ev):Bd.base;
Bd.cells=th&&th.boards&&th.boards.length?dayCells(cells,Bd.count,th):cells;
if(HON.cur&& !ev)Bd.cells=honourCells(Bd.cells,Bd.count,HON.cur);
Bd.redraw();
}
if(ctx.screen){
ctx.screen.setDay(th?{cols:[th.kind==='historic'?'#1F4D35':th.accent,th.ink==='#0E1210'&&th.kind!=='national'?'#0E1210':'#FFFFFF',th.deep],title:th.name,old: !!th.old}:null);
if(/^WELCOME TO/.test(ctx.screen.base||''))setBigScreenText(th&&th.screen?th.screen:ev?'WELCOME TO THE\n'+ev.title:'WELCOME TO\n'+groundName.toUpperCase());
}
if(ctx.blockTex){
var sides=ev&&ev.teams.length?ev.teams.map(function(t){return teamCols(t);}):null;
blockBytes(dayBlocks(sides?crowdBlocks(ctx.st,ctx.venue,sides):ctx.blocks,th),ctx.blockTex.image.data);
ctx.blockTex.needsUpdate=true;
}
if(ctx.crowdUni){
var hat=th&&th.hats?th.hats:null,hc=hat?lin(hat.col):null;
ctx.crowdUni.uHat.value.set(hc?hc.r:1,hc?hc.g:1,hc?hc.b:1,hat?clamp(+hat.share||0,0,0.95)+(hat.trim?1:0):0);
}
crowdCounts();
teamShirts(ev);
}






var HON_CELL=10;
function honourCells(base,count,o){
var cells=base.slice(),i=HON_CELL%Math.max(1,count);
cells[i]={text:String(o.text).toUpperCase(),sub:o.sub?String(o.sub).toUpperCase():'',bg:o.bg,fg:o.fg,ac:o.ac,ink:o.ink||o.fg,deco:9};
return cells;
}

function setHonours(o){
if(disposed)return null;
var c=o&&typeof o==='object'&&o.text?(o.cols||{}):null,hex=function(v,d){return/^#[0-9a-fA-F]{6}$/.test(String(v))?v:d;};
var nx=c?{kind:o.kind==='honours'?'honours':'champ',text:String(o.text).slice(0,40),sub:o.sub?String(o.sub).slice(0,40):'',
bg:hex(c.bg,'#14264A'),fg:hex(c.fg,'#F2C230'),ac:hex(c.ac,'#F2C230'),ink:hex(c.ink,'#F4ECD8')}:null;
if(JSON.stringify(nx)===JSON.stringify(HON.cur))return HON.cur;
HON.cur=nx;
dayDress();
return nx;
}

function setDay(th,o){
if(disposed)return null;
th=th&&typeof th==='object'&&th.kind?th:null;
var ga=o&&o.gate&&isFinite(+o.gate.x)&&isFinite(+o.gate.z)?Math.atan2(+o.gate.x,-(+o.gate.z)):null;
if(!th&& !DAY.cur)return null;
DAY.cur=th;DAY.gateA=ga;
dayBlockSets(th,ga);
dayDress();
return th?{id:th.id,kind:th.kind,full: !!th.full,stand:Object.keys(DAY.stand).length,members:Object.keys(DAY.members).length}:null;
}



var groundName=venue.name;
function setGroundName(name){
var nm=String(name||venue.name),Bd=ctx.boards,own=String(venue.short||venue.name).toUpperCase();
if(disposed||nm===groundName)return;
groundName=nm;
var spare=sponsorsOf(venue).filter(function(s){return String(s).toUpperCase().indexOf(own)<0;});
var away=nm!==venue.name;
if(Bd&&Bd.base)Bd.base.forEach(function(c,i){
if(!c)return;
if(c.own===undefined)c.own=c.text;
if(i===CELL.VENUE)c.text=nm.toUpperCase();
else if(i<MAX_SPONSORS||i===CELL.EXTRA1||i===CELL.EXTRA2)c.text=away&&c.own.indexOf(own)>=0?(i<MAX_SPONSORS?String(spare[i%spare.length]).toUpperCase():'MATCHDAY CRICKET'):c.own;
});
groundBanners();
if(Bd)Bd.redraw();
if(DRS)dressVis();
if(ctx.screen&& !EV.cur&& /^WELCOME TO/.test(ctx.screen.base||''))setBigScreenText('WELCOME TO\n'+nm.toUpperCase());
}
function groundBanners(){
var BS=ctx.bannerState,own=String(venue.short||venue.name).toUpperCase(),away=groundName!==venue.name;
if(BS&&BS.lines){if(!BS.own)BS.own=BS.lines.slice();BS.lines=BS.own.map(function(l,i){return away&&String(l).indexOf(own)>=0?BANNER_LINES.all[i%BANNER_LINES.all.length]:l;});}
}
function setEvent(o){
if(disposed)return null;
var ev=eventOf(o);
EV.cur=ev;EV.full= !!ev;
if(ctx.screen)ctx.screen.setEvent(ev);
if(ctx.dressing){group.remove(ctx.dressing);ctx.dressing.geometry.dispose();ctx.dressing=null;}
if(ev){ctx.dressing=buildDressing(ctx,ev);group.add(ctx.dressing);ctx.dressing.updateMatrixWorld(true);}


dayDress();
return ev?{kind:ev.kind,title:ev.title,final:ev.final,nations:ev.nations.slice(),teams:ev.teams.slice()}:null;
}
function resetTrophy(){
var S=EV.stage;
if(!S)return null;
var host=group.parent||group,tr=S.trophy,k=S.scale>0?S.scale:1;
if(tr.parent!==host){if(tr.parent)tr.parent.remove(tr);host.add(tr);}
tr.position.copy(S.home);tr.rotation.set(0,0,0);tr.scale.set(k,k,k);
tr.visible=true;
tr.matrixAutoUpdate=true;tr.updateMatrixWorld(true);
return tr;
}
function dropStage(){
var S=EV.stage;
if(!S)return;
if(S.trophy.parent)S.trophy.parent.remove(S.trophy);
group.remove(S.group);
var mats=[],pg=S.pyro.length?S.pyro[0].geometry:null;
S.group.traverse(function(x){
if(x.geometry&&x.geometry!==pg){try{x.geometry.dispose();}catch(e){}}
if(x.material&&mats.indexOf(x.material)<0)mats.push(x.material);
});
if(S.trophy.material&&mats.indexOf(S.trophy.material)<0)mats.push(S.trophy.material);
mats.forEach(function(m){try{m.dispose();}catch(e){}});
try{if(pg)pg.dispose();S.trophy.geometry.dispose();if(S.backdrop)S.backdrop.tex.dispose();}catch(e){}
EV.stage=null;
}
function setPresentation(on,opts){
if(disposed)return null;
opts=opts||{};
if(!on){if(EV.stage){EV.stage.group.visible=false;if(EV.stage.trophy.parent)EV.stage.trophy.parent.remove(EV.stage.trophy);}EV.pyroT=0;EV.flashT=0;return null;}
var base=EV.cur?EV.cur.def:STAGE_DEFAULT,def={title:base.title,cols:base.cols,logo:base.logo,trophy:base.trophy};
if(opts.trophy&& /^(urn|bats|bowl|plate)$/.test(opts.trophy))def.trophy=opts.trophy;
var title=opts.title?String(opts.title).toUpperCase():EV.cur?EV.cur.title:STAGE_DEFAULT.title;
var winner=opts.winner?String(opts.winner).toUpperCase():'';

var stand=standOf(opts.stand||opts.tier),scale=typeof opts.scale==='number'&&opts.scale>0.2&&opts.scale<=1.5?opts.scale:1;

def.grand=stand==='stage'&& !!opts.grand;
var key=stand+'|'+def.trophy+'|'+def.cols.join()+'|'+title+'|'+winner+'|'+(def.grand?'g':'');
if(!EV.stage||EV.stage.key!==key){
dropStage();
EV.stage=buildStage(ctx,def,title,winner,backdropShare(opts.viewW,stand==='table'?STAND_TABLE.bw:stand==='none'?CLUB_SET.bw:BD_W),stand);
EV.stage.key=key;
group.add(EV.stage.group);
EV.stage.group.updateMatrixWorld(true);
}else fitBackdrop(opts.viewW);
EV.stage.scale=scale;
EV.stage.group.visible=true;
var tr=resetTrophy(),I=EV.stage.info,B=I.backdrop;
return{x:I.x,y:I.y,z:I.z,yaw:I.yaw,w:I.w,d:I.d,stand:I.stand,lift:I.lift,steps:I.steps,spots:I.spots,official:I.official||null,trophy:tr,
take:I.take||null,among:I.among||null,
top:I.top||0,set:I.set||null,
backdrop:B?{x:B.x,y:B.y,z:B.z,w:B.w,h:B.h,share:EV.stage.backdrop.share}:null};
}



function fitBackdrop(viewW){
var S=EV.stage;
if(!S||disposed|| !S.backdrop)return 0;
var B=S.backdrop,sh=backdropShare(viewW,S.bdW);
if(sh===B.share||(sh>=BD_WIDE&&B.share>=BD_WIDE))return B.share;
B.share=sh;
drawBackdrop(B.cv,S.def,B.title,B.winner,sh,B.L);
B.tex.needsUpdate=true;
return sh;
}

var stadium={
group:group,
venue:venue,

time:ctx.time,
lights:ctx.lights,
boundaryRadius:Cfg.BOUNDARY_RADIUS,



cullFine:function(camera){if(!disposed)fineCull(ctx.fine,camera);},

cullFineOff:function(){fineCullOff(ctx.fine);},

fineBench:function(camera,n){var F=ctx.fine,t0=U.now();n=n||100;for(var i=0;i<n;i++){F.cam[0]=NaN;fineCull(F,camera);}return(U.now()-t0)/n;},


fineState:function(camera){
var F=ctx.fine,out=[],cut={},n=0,hits=null;
if(!F)return null;
F.list.forEach(function(e){
n+=e.b?e.b.length/6:0;
if(e.out)out.push(e.m.name);
else if(e.runs&&e.r1!==Infinity)cut[e.m.name]=[e.r0/3,Math.min(e.r1,(e.m.geometry.index?e.m.geometry.index.count:e.m.geometry.attributes.position.count)-e.r0)/3];
});
if(camera){
hits={};
var fr=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)),pl=[];
fr.planes.forEach(function(P0){pl.push(P0.normal.x,P0.normal.y,P0.normal.z,P0.constant);});
F.list.forEach(function(e){
var w=e.w||[],h=[];
for(var k=0;k<w.length;k+=6)if(fcIn(pl,w,k))h.push([].slice.call(w,k,k+6).map(Math.round));
if(h.length)hits[e.m.name]=h;
});
}
return{meshes:F.list.map(function(e){return e.m.name;}),boxes:n,out:out,cut:cut,hits:hits};
},


floodlights:function(){
var D=ctx.wx&&ctx.wx.dyn;
if(D)return D.lamps>=0.5&&ctx.floodsAll&&ctx.floodsAll.length?ctx.floodsAll.slice():null;
return ctx.floods&&ctx.floods.length?ctx.floods.slice():null;
},







setClock:function(h){
var D=ctx.wx&&ctx.wx.dyn;
if(!D||disposed||typeof h!=='number'|| !isFinite(h))return null;
var L=TC.Clock&&typeof TC.Clock.light==='function'?TC.Clock.light(h,D.lit):{a:'day',b:'day',t:0,lamps:0};

L.lamps=Math.round(L.lamps*10)/10;
var word=clockLight(ctx,L);
applyWeather(ctx,WX);
D.h=h;
stadium.time=word;
stadium.lamps=D.lamps;
return{h:h,a:L.a,b:L.b,t:Math.round(L.t*1000)/1000,lamps:D.lamps,time:word};
},

clock:function(){var D=ctx.wx&&ctx.wx.dyn;return D?{h:D.h,lamps:D.lamps,time:stadium.time,lit:D.lit}:null;},
lamps:ctx.time==='day'?0:1,


boards:st.boards==='none'||st.boards==='sparse'?st.boards:st.led?'led':'full',
stumps:stumps,
stats:null,
update:function(dt,t){
if(disposed)return;
dt= +dt||0;if(dt<0)dt=0;if(dt>0.1)dt=0.1;
if(t===undefined||t===null||isNaN(t)){time+=dt;t=time;}else time=t;
t=t%3600;
excite=U.damp(excite,exciteTarget,2.5,dt);
var celeb=0,share=0.5;
if(celebT>0){
celebT=Math.max(0,celebT-dt);
var into=celebDur-celebT;
celeb=Math.min(1,into/0.18)*Math.min(1,celebT/0.9);
share=celebShare;
}
if(ctx.crowdUni){
var cu=ctx.crowdUni;
cu.uTime.value=t;
cu.uExcite.value=excite;
cu.uCeleb.value=Math.max(celeb,excite*0.32);
cu.uShare.value=celeb>0.01?share:0.5;
cu.uStand.value=celeb*celebStand;
cu.uJump.value=celebStand>0?0.25:1;
}
if(ctx.flagMesh){
flagWave=U.damp(flagWave,celebT>0.4&&celebFlags?1:0,6,dt);
ctx.crowdUni.uFlagWave.value=flagWave;
ctx.flagMesh.visible=flagWave>0.01||umb>0.01;
}
if(ctx.balconyMesh)ctx.balconyMesh.visible=balconyOn&&celebT>0&& !balconyHeld;
if(ctx.deckUni){ctx.deckUni.uTime.value=t;ctx.deckUni.uBounce.value=Math.max(celeb*share,excite*0.25);}
if(ctx.glowUni){ctx.glowUni.uTime.value=t;ctx.glowUni.uGlow.value=1.12+0.34*celeb+0.42*WX.rain+0.1*excite;}
if(ctx.beamUni)ctx.beamUni.uTime.value=t;
if(ctx.starUni)ctx.starUni.uTime.value=t;
if(ctx.waterUnis)for(var wi=0;wi<ctx.waterUnis.length;wi++)ctx.waterUnis[wi].uTime.value=t;
for(var ai=0;ai<ctx.anims.length;ai++)ctx.anims[ai](t,dt);
if(ctx.clouds)ctx.clouds.rotation.y=t*0.0025;
var bu=ctx.boardUni;
if(bu){
if(bu.uTime)bu.uTime.value=t;
if(st.led){var sh=Math.floor(t/7);if(sh!==lastShift){lastShift=sh;bu.uShift.value=sh*2;}}
var fl=celebT>0.45&&celebKind&&st.led;
bu.uFlash.value=fl?(rmNow()?0.85:(0.58+0.42*Math.sin((celebDur-celebT)*9.5))):0;
if(bu.uFlashKind)bu.uFlashKind.value=fl?(celebKind==='wicket'?3:celebKind==='six'||celebKind==='win'?2:1):0;
}
if(ctx.screen){
ctx.screen.tick();
if(screenPending!==null){
screenWait-=dt;
if(screenWait<=0){
var cap=screenPending;
screenPending=null;screenWait=0;screenShown=0;
if(screenBaseNew)screenHold=Math.min(screenHold,SCREEN_MIN_SHOW);
screenBaseNew=false;
showScreen(cap);
}
}else if(ctx.screen.temp!==null){
screenShown+=dt;screenHold-=dt;
if(screenHold<=0)showScreen(null);
}
}

if(wxBusy)weatherStep(dt,false);
if(WX.rain>0.005&&ctx.rainUni)ctx.rainUni.uTime.value=t;
if(WX.o>0.003&&ctx.skyUni)ctx.skyUni.uDeckT.value=t*0.0035;
if(WX.dew>0.003&&ctx.grassWx)ctx.grassWx.tcTime.value=t;
if(ctx.covers&&(CV.on||CV.moving||ctx.covers.mesh.visible))coversStep(dt);
if(ctx.walkers&&ctx.walkers.mesh.visible)walkersStep(dt);
if(WV.on||WV.k>0)waveStep(dt);
if(EV.pyroT>0||EV.flashT>0)stageStep(dt);

var ss=stumps.striker,sb=stumps.bowler;
if(!ss._manual)ss._advance(dt);
ss._manual=false;
if(!sb._manual)sb._advance(dt);
sb._manual=false;
ss._syncVis();sb._syncVis();
},
setCrowdExcitement:function(v){exciteTarget=clamp(+v||0,0,1);},


setBall:function(colour){
var white=colour==='white',sc=ctx.sightscreens;
if(disposed)return ctx.ballColour||'red';
if(sc&&sc.black){sc.black.visible=white;sc.base.visible= !white;}
ctx.ballColour=white?'white':colour==='pink'?'pink':'red';
screensInBatch(ctx,white);
scoreBoardVis();
return ctx.ballColour;
},
getBall:function(){return ctx.ballColour||'red';},


setStumps:function(style){
var pink=style==='pink';
if(disposed|| !shared)return ctx.stumpStyle||null;
if((ctx.stumpStyle==='pink')!==pink){tintStumpGeo(shared.stumpGeo,pink);tintStumpGeo(shared.bailGeo,pink);}
return(ctx.stumpStyle=pink?'pink':null);
},
getStumps:function(){return ctx.stumpStyle||null;},






crowdCelebrate:function(kind,opts){
var c=CELEBRATE[kind];
if(!c||disposed)return;
var ov=kind==='ovation',lvl=ov?clamp(opts&&typeof opts.level==='number'?opts.level:0.7,0,1):1;
celebKind=kind;
celebDur=ov&&opts&&opts.dur>0?clamp(+opts.dur,1.5,20):c.dur;celebT=celebDur;
celebShare=ov?0.3+0.7*lvl:c.share;
celebStand=ov?0.55+0.45*lvl:0;
celebFlags=kind==='four'||kind==='six'||kind==='wicket'||kind==='win'||(ov&&lvl>=0.35);
balconyOn=ov&&lvl>=0.3;
if((kind==='six'||kind==='win')&&ctx.waveUni&&!WV.near&&!rmNow()){
WV.on=true;WV.autoT=kind==='win'?7.2:4.6;WV.speed=kind==='win'?0.48:0.38;
}
if(ctx.boardUni)ctx.boardUni.uFlashIdx.value=c.cell;
var cap=ov?(opts&&typeof opts.screen==='string'&&opts.screen?opts.screen:null):c.screen;
if(ctx.screen&&cap!==null){
var d=opts&&typeof opts.screenDelay==='number'&&opts.screenDelay>=0?opts.screenDelay:c.screenDelay;
screenHold=Math.max(celebDur-d,SCREEN_MIN_SHOW);screenShown=0;screenBaseNew=false;
if(d>0){

screenWait=d;screenPending=cap;
showScreen('');
ctx.screen.prepare(cap);
}else{
screenWait=0;screenPending=null;
showScreen(cap);
}
}
},
setBigScreen:setBigScreenText,



setScoreBoard:setScoreBoard,

getScoreBoard:function(){return SBD?{on:SBD.on,shown:SBD.meshes[0].visible,paints:SBD.paints,key:SBD.key,size:[SBD.cv.width,SBD.cv.height]}:null;},

getScreenDress:function(){return DRS?{shown:DRS.meshes[0].visible,paints:DRS.paints,ground:DRS.key}:null;},

getWallFace:function(){return WLS?{shown:WLS.meshes[0].visible}:null;},













setWeather:function(w,instant){
if(disposed)return null;
w=w||{};
WT.overcast=num01(w.overcast,WT.overcast);WT.rain=num01(w.rain,WT.rain);WT.dew=num01(w.dew,WT.dew);WT.wet=num01(w.wet,WT.wet);
if(typeof w.wind==='number'&&isFinite(w.wind)&&ctx.rainUni){var ms=clamp(w.wind,0,80)/3.6;ctx.rainUni.uWind.value.set(0.25+ms*0.55,0.15+ms*0.2);}
weatherStep(0,!!instant);
if(!instant)wxBusy=true;
return{overcast:WT.overcast,rain:WT.rain,dew:WT.dew,wet:WT.wet};
},

getWeather:function(){
return{overcast:WT.overcast,rain:WT.rain,dew:WT.dew,wet:WT.wet,shown:{overcast:WX.o,rain:WX.rain,dew:WX.dew,wet:WX.wet,pitchWet:WX.pwet}};
},






setCovers:function(on,opts){
if(disposed|| !ctx.covers)return 0;
on= !!on;
var inst= !!(opts&&opts.instant);
if(on===CV.on&& !CV.moving&& !inst)return 0;
CV.on=on;CV.posed=false;
if(inst){CV.t=on?CT.end:0;CV.moving=false;}
else CV.moving=on?CV.t<CT.end:CV.t>0;
coversStep(0);
wxBusy=true;
return CV.moving?(on?CT.end-CV.t:CV.t):0;
},

coversState:function(){return{on:CV.on,progress:CV.t/CT.end,moving:CV.moving,pitchCovered:CV.on&& !CV.moving};},






walk:function(people,opts){
var W=ctx.walkers;
if(disposed|| !W)return 0;
opts=opts||{};
var on=opts.dir==='on',sp=opts.speed>0? +opts.speed:1.45,longest=0,m=W.mesh,list=people||[];
W.list.length=0;
for(var i=0;i<list.length&&i<WALKERS;i++){
var p=list[i]||{},px= +p.x||0,pz= +p.z||0,dx=exit.x-px,dz=exit.z-pz,d=Math.sqrt(dx*dx+dz*dz)||0.1;
var dl=typeof p.delay==='number'?Math.max(0,p.delay):i*0.14;
W.list.push({x0:on?exit.x:px,z0:on?exit.z:pz,x1:on?px:exit.x,z1:on?pz:exit.z,delay:dl,dur:d/sp,
yaw:on?Math.atan2(-dx,-dz):Math.atan2(dx,dz)});
m.setColorAt(i,lin(typeof p.color==='string'?p.color:'#F4F1EA'));
longest=Math.max(longest,dl+d/sp);
}
m.count=W.list.length;m.visible=W.list.length>0;
if(m.instanceColor)m.instanceColor.needsUpdate=true;
W.on=on;W.t=0;W.dur=longest;W.hold=on?(typeof opts.hold==='number'?Math.max(0,opts.hold):1):0.3;
if(m.visible)walkersStep(0);
return longest;
},

exitPoint:function(){return{x:exit.x,z:exit.z};},


balconySpots:function(){
var b=ctx.balcony;
return b&&b.length?b.map(function(p){return{x:p.x,y:p.y,z:p.z,yaw:p.yaw||0};}):null;
},

holdBalcony:function(on){balconyHeld= !!on;if(ctx.balconyMesh&&balconyHeld)ctx.balconyMesh.visible=false;return balconyHeld;},



hideCrowd:function(pred,opts){
var Hd=crowdHid,i,j;
if(Hd){for(i=0;i<Hd.length;i++){Hd[i].mesh.setMatrixAt(Hd[i].i,Hd[i].m);Hd[i].mesh.instanceMatrix.needsUpdate=true;}}
crowdHid=null;
if(typeof pred!=='function'||disposed)return 0;
Hd=crowdHid=[];
var meshes=(ctx.crowdMeshes||[]).map(function(c){return c.mesh;}),m4=new THREE.Matrix4(),p=new THREE.Vector3(),none=new THREE.Matrix4().makeScale(0,0,0);
if(ctx.flagMesh)meshes.push(ctx.flagMesh);

if(opts&&opts.boards&&ctx.boards&&ctx.boards.mesh)meshes.push(ctx.boards.mesh);
for(j=0;j<meshes.length;j++){
var mesh=meshes[j],any=false,isB= !!(ctx.boards&&mesh===ctx.boards.mesh);
for(i=0;i<mesh.instanceMatrix.count;i++){
mesh.getMatrixAt(i,m4);
p.setFromMatrixPosition(m4);
if(!pred(p.x,p.y,p.z,isB))continue;
Hd.push({mesh:mesh,i:i,m:m4.clone()});
mesh.setMatrixAt(i,none);
any=true;
}
if(any)mesh.instanceMatrix.needsUpdate=true;
}
return Hd.length;
},






crowdWave:function(on,opts){
if(disposed)return;
WV.near=null;WV.held=false;
if(on&& !WV.on&&WV.k<0.05)WV.a=opts&&typeof opts.from==='number'?opts.from:1.9;
if(opts&&opts.speed>0)WV.speed=clamp(+opts.speed,0.05,2);
WV.on= !!on;
},

waveState:function(){return{on:WV.on,strength:WV.k,angle:WV.a,near: !!WV.near};},






crowdNear:function(on,opts){
if(disposed)return;
if(on){
var a=opts&&typeof opts.a==='number'&&isFinite(opts.a)?opts.a:0;
WV.near={a:((a%TAU)+TAU)%TAU,w:clamp(opts&&opts.w>0? +opts.w:0.36,0.15,0.8)};
WV.a=WV.near.a;WV.on=true;
}else if(WV.near){WV.near=null;WV.on=false;WV.held=true;}
},








setEvent:setEvent,



setGroundName:setGroundName,
getGroundName:function(){return groundName;},
getEvent:function(){var e=EV.cur;return e?{kind:e.kind,title:e.title,final:e.final,nations:e.nations.slice(),teams:e.teams.slice()}:null;},









setDay:setDay,
setHonours:setHonours,
getHonours:function(){return HON.cur?{kind:HON.cur.kind,text:HON.cur.text,sub:HON.cur.sub,cell:HON_CELL}:null;},
getDay:function(){var d=DAY.cur;return d?{id:d.id,kind:d.kind,full: !!d.full,stand:Object.keys(DAY.stand).length,members:Object.keys(DAY.members).length}:null;},










setPresentation:setPresentation,






fitPresentation:fitBackdrop,

getTrophy:function(){return EV.stage?EV.stage.trophy:null;},
resetTrophy:resetTrophy,





trophyLift:function(opts){
if(disposed)return false;
opts=opts||{};
var big=ctx.time==='night'||venue.kind==='stadium'||venue.kind==='arena';


var stage= !!EV.stage&&EV.stage.group.visible&&EV.stage.stand==='stage';
if(opts.flare!==false&&stage)EV.flashT=1.2;
var fire=big&&opts.pyro!==false&&stage;
if(fire)EV.pyroT=2.6;
var lv=typeof opts.level==='number'&&isFinite(opts.level)?clamp(opts.level,0.1,1):1;
if(opts.crowd!==false)stadium.crowdCelebrate('ovation',{level:lv,dur:typeof opts.dur==='number'&&opts.dur>0?opts.dur:8,screen:typeof opts.screen==='string'?opts.screen:'CHAMPIONS!'});
return fire;
},
setPitchWear:function(w){if(ctx.pitchUni)ctx.pitchUni.tcWear.value=clamp(+w||0,0,1);},
getPitchWear:function(){return ctx.pitchUni?ctx.pitchUni.tcWear.value:0;},



setPitchLook:function(L){
var pu=ctx.pitchUni;
if(!pu)return;
var so=L&&L.soil&&L.soil.length===3?L.soil:[1,1,1];
pu.tcSoil.value.set(clamp(+so[0]||1,0.3,1.2),clamp(+so[1]||1,0.3,1.2),clamp(+so[2]||1,0.3,1.2));
pu.tcGrass.value=L?clamp(+L.grass||0,-1,1):0;
pu.tcSheen.value=L?clamp(+L.sheen||0,0,1):0;


var K=ctx.pitchK||PITCH_KINDS.flat,abs= !!(L&&L.tone&&L.tone.length===3);
pu.tcAbs.value=abs?1:0;
if(abs){
var n=function(v,a,b){return clamp(isFinite(+v)? +v:0,a,b);},t=L.tone,e=L.early&&L.early.length===3?L.early:[0,0,0];
pu.tcSoil.value.set(1,1,1);pu.tcGrass.value=0;
pu.tcTone.value.setRGB(n(t[0],0,1),n(t[1],0,1),n(t[2],0,1)).convertSRGBToLinear();
pu.tcCover.value=n(L.cover,0,1);
pu.tcPolish.value=n(L.polish,0,1);
pu.tcDustK.value=n(L.dust,0,1);
pu.tcFine.value=n(L.fine,0,1);
pu.tcEarly.value.set(n(e[0],0,0.6),n(e[1],0,0.6),n(e[2],0,0.6));
pu.tcGlint.value=0.55*pu.tcPolish.value+0.35*pu.tcSheen.value;


pu.tcLiveCol.value.copy(lin('#A89A5A')).lerp(lin('#4E8A2E'),n(L.live,0,1));
pu.tcDust.value.copy(pu.tcTone.value).multiplyScalar(1.22);
pu.tcRough.value.copy(pu.tcTone.value).multiplyScalar(0.6);
pu.tcCrack.value.copy(pu.tcTone.value).multiplyScalar(0.24);
}else{
pu.tcEarly.value.set(0,0,0);pu.tcGlint.value=0;pu.tcPolish.value=0;
pu.tcDust.value.copy(lin(K.dust));pu.tcRough.value.copy(lin(K.rough));pu.tcCrack.value.copy(lin(K.crack));
}
},
getPitchLook:function(){
var pu=ctx.pitchUni;
if(!pu)return null;
var o={soil:[pu.tcSoil.value.x,pu.tcSoil.value.y,pu.tcSoil.value.z],grass:pu.tcGrass.value,sheen:pu.tcSheen.value};
if(pu.tcAbs.value){
var tn=pu.tcTone.value.clone().convertLinearToSRGB();
o.tone=[+tn.r.toFixed(3),+tn.g.toFixed(3),+tn.b.toFixed(3)];o.cover=pu.tcCover.value;o.polish=pu.tcPolish.value;o.dust=pu.tcDustK.value;
o.early=[pu.tcEarly.value.x,pu.tcEarly.value.y,pu.tcEarly.value.z];o.fine=pu.tcFine.value;
}
return o;
},

pitch:{kind:ctx.pitchKind,pace:venue.pitch?venue.pitch.pace:0.5,spin:venue.pitch?venue.pitch.spin:0.5,bounce:venue.pitch?venue.pitch.bounce:0.5},






setDetail:function(level){
var p=typeof level==='string'?(TC.Device&&TC.Device.profile?TC.Device.profile(level):null):level;
if(!p||typeof p!=='object'||disposed)return{rebuild:false};
var need=false,built=q.crowdDensity===undefined?1:q.crowdDensity;
if(p.crowdDensity!==undefined&&ctx.crowdMeshes){
var want=clamp(+p.crowdDensity||0,0,2),f=built>0?Math.min(1,want/built):0;
if(want>built+1e-6)need=true;
crowdF=f;crowdCounts();
}
if(p.glow!==undefined){
if(ctx.glowMesh)ctx.glowMesh.visible= !!p.glow;
else if(p.glow&&ctx.G.n)need=true;
}

if(p.textureScale!==undefined&&clamp(+p.textureScale||1,0.25,1)!==D.textureScale)need=true;
if(p.propDensity!==undefined&&clamp(+p.propDensity,0,1)!==D.propDensity)need=true;
if(typeof p.tier==='string'&&skyLastFor(p.tier)!==D.skyLast)need=true;
if(p.clouds!==undefined&& !!p.clouds!==D.clouds)need=true;

var sh=p.sheen!==undefined? !!p.sheen:typeof p.tier==='string'?p.tier!=='low'&&p.tier!=='potato':D.sheen;
if(sh!==D.sheen)need=true;
return{rebuild:need};
},
dispose:function(){
if(disposed)return;
disposed=true;
if(LIVE.stadium===stadium)LIVE.stadium=null;
screenWait=0;screenPending=null;
cancelFont();
if(group.parent)group.parent.remove(group);
if(scene){
if(scene.background===ctx.myBackground)scene.background=ctx.prevBackground===undefined?null:ctx.prevBackground;
if(scene.fog===ctx.myFog)scene.fog=ctx.prevFog===undefined?null:ctx.prevFog;
}
res.geometries.forEach(function(g){try{g.dispose();}catch(e){}});
res.materials.forEach(function(m){try{m.dispose();}catch(e){}});
res.textures.forEach(function(t){try{t.dispose();}catch(e){}});
try{if(ctx.lights.sun.shadow&&ctx.lights.sun.shadow.dispose)ctx.lights.sun.shadow.dispose();}catch(e){}
group.traverse(function(o){if(o.isInstancedMesh&&o.dispose){try{o.dispose();}catch(e){}}});
dropStage();
if(ctx.dressing){try{ctx.dressing.geometry.dispose();}catch(e){}ctx.dressing=null;}
}
};


var tris=0,meshes=0;
group.traverse(function(o){
if(!o.isMesh&& !o.isPoints)return;
meshes++;
if(!o.isMesh)return;
var g=o.geometry,n=g.index?g.index.count/3:g.attributes.position.count/3;
tris+=n*(o.isInstancedMesh?o.count:1);
});
stadium.stats={buildMs:Math.round(spent),wallMs:Math.round(U.now()-t0),triangles:Math.round(tris),meshes:meshes,counts:ctx.counts,quality:q.id||'custom',layout:layout,
detail:{tier:D.tier,textureScale:D.textureScale,glow:D.glow,propDensity:D.propDensity,skyLast:D.skyLast,
shadows: !!q.shadows,crowdDensity:q.crowdDensity},texCache:ctx.texCache||null,time:ctx.time};
TC.log('Stadium built',venue.id,stadium.stats);



var QA=TC.Params||{};
if(opts.weather)stadium.setWeather(opts.weather,true);
else if(QA.stadiumWx){var qw=String(QA.stadiumWx).split(',');stadium.setWeather({overcast: +qw[0]||0,rain: +qw[1]||0,dew: +qw[2]||0},true);}
if(opts.event)stadium.setEvent(opts.event);
else if(QA.stadiumEvent){
var qe=String(QA.stadiumEvent).split(',');
stadium.setEvent({kind:qe[0],final:qe.indexOf('final')>0,teams:qe.filter(function(x){return/^[A-Z]{3}$/.test(x);})});
}
if(QA.stadiumWave)stadium.crowdWave(true);
LIVE.stadium=stadium;

if(TC.StumpLook&&typeof TC.StumpLook.apply==='function'){try{TC.StumpLook.apply(stadium);}catch(eL){}}
return stadium;
}
return{
step:stepOn,
done:function(){return k>=STEPS.length;},
attach:function(scene){if(cancelled)throw new Error('TC.Stadium: a cancelled build');if(attached)throw new Error('TC.Stadium: already attached');return finish(scene);},
cancel:cancelBuild,
venue:venue.id,time:time,steps:STEPS.length,stepMs:function(){return stepMs.slice();},
progress:function(){return k/STEPS.length;}
};
}
var LIVE={stadium:null};





function defineVenue(meta,style,builder){
if(!meta|| !meta.id|| !style||typeof builder!=='function')return false;
var at= -1;
for(var i=0;i<VENUES.length;i++)if(VENUES[i].id===meta.id)at=i;
if(at>=0)VENUES[at]=meta;else VENUES.push(meta);
STYLE[meta.id]=style;BUILDERS[meta.id]=builder;
return true;
}

TC.Stadium={
VENUES:VENUES,
_StumpSet:StumpSet,

trophyGeometry:trophyGeometry,
build:build,

buildSteps:function(venueId,opts){return builder(venueId,opts);},
defineVenue:defineVenue,
kit:KIT,

_fine:{prep:fineCullPrep,cull:fineCull,off:fineCullOff,RUN:FC_RUN,NAMES:FC_NAMES},
PITCH_KINDS:Object.keys(PITCH_KINDS),
DEFAULT_WEAR:DEFAULT_WEAR,

live:function(){return LIVE.stadium;},

setDetail:function(level){return LIVE.stadium?LIVE.stadium.setDetail(level):{rebuild:false};},

setPitchWear:function(w){if(LIVE.stadium)LIVE.stadium.setPitchWear(w);},

setPitchLook:function(L){if(LIVE.stadium&&LIVE.stadium.setPitchLook)LIVE.stadium.setPitchLook(L);},
getPitchWear:function(){return LIVE.stadium?LIVE.stadium.getPitchWear():0;},

setWeather:function(w,instant){return LIVE.stadium?LIVE.stadium.setWeather(w,instant):null;},
setEvent:function(ev){return LIVE.stadium?LIVE.stadium.setEvent(ev):null;},
setDay:function(th,o){return LIVE.stadium?LIVE.stadium.setDay(th,o):null;},
crowdWave:function(on,opts){if(LIVE.stadium)LIVE.stadium.crowdWave(on,opts);},

EVENTS:EVENT_KINDS.slice(),
weatherFromConditions:weatherFromConditions,
StumpSet:StumpSet,
CELEBRATIONS:Object.keys(CELEBRATE),
getVenue:getVenue,

prefetch:prefetch,

texCache:{
stats:function(){return{hits:TEXC.hits,misses:TEXC.misses,saved:TEXC.saved,lastMs:TEXC.lastMs,off:TEXC.off,memory:Object.keys(TEXC.mem)};},
clear:function(){
TEXC.mem={};
return texDb().then(function(db){
if(!db)return false;
return new Promise(function(res){
try{var tx=db.transaction(TEXC.STORE,'readwrite');tx.objectStore(TEXC.STORE).clear();tx.oncomplete=function(){res(true);};tx.onerror=function(){res(false);};}
catch(e){res(false);}
});
});
}
}
};
})(window.TC=window.TC||{});
