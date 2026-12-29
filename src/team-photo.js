























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var T={DUR:1900,SHORT:1300,WAIT:1500,OUT_W:640,OUT_H:400};

var SET={fov:25,cam:[0,1.2,8.0],at:[0,1.12,0],wallZ: -1.5,band:0.22,back:{z: -0.45,gap:0.78},front:{z:0.55,gap:0.86},
backT:[0.3,0.33,0.36,0.31,0.34,0.37],kneelT:[0.95,1.0,0.9,1.05,0.92],

table:{z:1.2,w:0.82,h:0.26,d:0.5},cup:1.08};
var CACHE={},KEYS=[],CACHE_MAX=12,Q=[],BUSY=null,HOLD=false;
var M={el:null,phase:'',t:[],done:null,bind:null,t0:0,ready:false};

function report(e,where){try{var Gm=TC.Game;if(Gm&&typeof Gm.reportError==='function')Gm.reportError(e,'teamPhoto.'+where);}catch(e2){}}
function upper(s){return String(s===undefined||s===null?'':s).toUpperCase();}
function h(tag,cls,text){var el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined&&text!==null)el.textContent=text;return el;}
function keyOf(info){return info?info.id+'|'+JSON.stringify(info.rec||{}):'';}
function put(k,url){if(!url)return;CACHE[k]=url;KEYS.push(k);while(KEYS.length>CACHE_MAX)delete CACHE[KEYS.shift()];}
function cached(info){return CACHE[keyOf(info)]||'';}
function renderer(){try{var W=TC.Game&&TC.Game.world?TC.Game.world():null;return W&&W.renderer?W.renderer:null;}catch(e){return null;}}
function rngOf(seed){var s=seed>>>0||1;return function(){s=(s+0x6D2B79F5)|0;var t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function fontOK(f){try{return!!(document.fonts&&document.fonts.check&&document.fonts.check(f));}catch(e){return false;}}
function display(px){return fontOK('20px "Lilita One"')?px+'px "Lilita One", "Arial Black", Impact, sans-serif':'900 '+px+'px "Arial Black", Impact, sans-serif';}
function cond(px){return fontOK('800 20px "Barlow Condensed"')?'800 '+px+'px "Barlow Condensed", "Arial Narrow", sans-serif':'700 '+px+'px "Arial Narrow", Arial, sans-serif';}
function shade(hex,k){
var n=parseInt(String(hex||'#14264A').slice(1),16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
var f=function(c){return Math.max(0,Math.min(255,Math.round(k<1?c*k:c+(255-c)*(k-1))));};
return'rgb('+f(r)+','+f(g)+','+f(b)+')';
}
function fit(g,text,font,px,maxW){g.font=font(px);var w=g.measureText(text).width;if(w>maxW){px=Math.max(10,Math.floor(px*maxW/w));g.font=font(px);}return px;}



function wallCanvas(info){
var cv=document.createElement('canvas');cv.width=1024;cv.height=512;
var g=cv.getContext('2d'),kit=info.kit||{},base=kit.shirt||'#14264A',W=1024,H=512;
var grad=g.createLinearGradient(0,0,0,H);
grad.addColorStop(0,shade(base,0.55));grad.addColorStop(1,shade(base,0.38));
g.fillStyle=grad;g.fillRect(0,0,W,H);

var words=[info.title||'CHAMPIONS','MATCHDAY CRICKET'],cw=210,ch=64;
g.textAlign='center';g.textBaseline='middle';
for(var row=0,y=Math.round(H*SET.band)+34;y<H-10;row++,y+=ch){
for(var col=0,x=cw/2+(row%2?cw/2:0)-cw;x<W+cw;col++,x+=cw){
var t=words[(row+col)%2];
g.fillStyle=(row+col)%2?'rgba(244,236,216,0.10)':'rgba(242,194,48,0.13)';
fit(g,t,cond,26,cw-24);g.fillText(t,x,y);
}
}

var bh=Math.round(H*SET.band);
g.fillStyle='#0B1733';g.fillRect(0,0,W,bh);
g.fillStyle=kit.accent||'#F2C230';g.fillRect(0,bh-4,W,5);
g.fillStyle='#F2C230';fit(g,info.title||'',cond,30,W-160);g.fillText(info.title||'',W/2,bh*0.3);
var line='CHAMPIONS'+(info.year?' '+info.year:info.season?' · SEASON '+info.season:'');
g.fillStyle='#F4ECD8';fit(g,line,display,48,W-160);g.fillText(line,W/2,bh*0.68);
return cv;
}

function grassCanvas(spots,box){
var cv=document.createElement('canvas');cv.width=512;cv.height=256;
var g=cv.getContext('2d');
for(var i=0;i<8;i++){g.fillStyle=i%2?'#4E8A3A':'#5A9844';g.fillRect(i*64,0,64,256);}
spots.forEach(function(s){
var u=(s.x-box.x0)/(box.x1-box.x0)*512,v=(s.z-box.z0)/(box.z1-box.z0)*256;
var rg=g.createRadialGradient(u,v,2,u,v,26);
rg.addColorStop(0,'rgba(10,24,8,0.55)');rg.addColorStop(1,'rgba(10,24,8,0)');
g.fillStyle=rg;g.save();g.translate(u,v);g.scale(1,0.55);g.translate(-u,-v);g.beginPath();g.arc(u,v,26,0,Math.PI*2);g.fill();g.restore();
});
return cv;
}



function layout(info){
var n=Math.max(2,Math.min(11,info.n||11)),cap=info.cap>=0&&info.cap<n?info.cap:0,me=info.me;
var order=[],i;
for(i=0;i<n;i++)if(i!==cap&&i!==me)order.push(i);
var nf=n>=9?5:n>=5?3:1,nb=n-nf,front=[],back=[];

var fr=[cap];
if(me>=0&&me!==cap)fr.push(me);
while(fr.length<nf&&order.length)fr.push(order.shift());
var fx=[0,-1,1,-2,2];
fr.forEach(function(who,k){front.push({who:who,x:fx[k]*SET.front.gap,z:SET.front.z,row:'front',k:k});});
back=order.slice(0,nb).map(function(who,k){return{who:who,x:(k-(Math.min(nb,order.length)-1)/2)*SET.back.gap,z:SET.back.z,row:'back',k:k};});
return front.concat(back);
}
function appearance(info,who){
var CH=TC.Characters,f=info.faces?info.faces[who]:null;
if(f)return f;

try{return CH.appearanceFor({seed:(info.seed+who*7919)>>>0,name:'p'+who},null);}catch(e){return null;}
}


function job(info,done){
var CH=TC.Characters,THREE=root.THREE,R=renderer();
if(!CH|| !THREE|| !R||typeof document==='undefined'){done('');return;}
var sc=new THREE.Scene(),spots=layout(info),men=[],i=0,gone=false,extras=[],shadows=spots.concat([{x:0,z:SET.table.z,wide:1}]);
var cam=new THREE.PerspectiveCamera(SET.fov,T.OUT_W/T.OUT_H,0.1,40);
cam.position.set(SET.cam[0],SET.cam[1],SET.cam[2]);cam.lookAt(SET.at[0],SET.at[1],SET.at[2]);cam.updateMatrixWorld(true);
sc.add(new THREE.HemisphereLight(0xFFF4E2,0x5E6E4C,0.95));
var key=new THREE.DirectionalLight(0xFFFFFF,0.9);key.position.set(-2.5,4.5,6);sc.add(key);
var rim=new THREE.DirectionalLight(0xCFE2FF,0.3);rim.position.set(3,2,-3);sc.add(rim);
function free(){
men.forEach(function(ch){try{if(ch.setHeldProp)ch.setHeldProp(null);sc.remove(ch.root);ch.dispose();}catch(e){}});
men=[];
extras.forEach(function(o){try{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose();}}catch(e){}});
extras=[];
}
function plane(w,hh,cv,pos,rotX){
var tex=new THREE.CanvasTexture(cv);
tex.encoding=THREE.sRGBEncoding;tex.anisotropy=2;
var m=new THREE.Mesh(new THREE.PlaneGeometry(w,hh),new THREE.MeshBasicMaterial({map:tex}));
m.position.set(pos[0],pos[1],pos[2]);if(rotX)m.rotation.x=rotX;
sc.add(m);extras.push(m);
return m;
}
function set(){

var d=SET.cam[2]-SET.wallZ,half=SET.fov*Math.PI/360,tilt=Math.atan2(SET.at[1]-SET.cam[1],SET.cam[2]-SET.at[2]);
var top=SET.cam[1]+d*Math.tan(tilt+half),low=SET.cam[1]+d*Math.tan(tilt-half),wh=(top-low)*1.04,ww=wh*T.OUT_W/T.OUT_H*1.1;
plane(ww,wh,wallCanvas(info),[0,top-wh/2+(top-low)*0.012,SET.wallZ]);
var box={x0: -ww/2,x1:ww/2,z0:SET.wallZ,z1:SET.cam[2]};
var gr=plane(box.x1-box.x0,box.z1-box.z0,grassCanvas(shadows,box),[0,0.001,(box.z0+box.z1)/2],-Math.PI/2);
gr.renderOrder= -1;
trophy();
}


function trophy(){
var St=TC.Stadium,kind= /^(urn|bats|bowl|plate)$/.test(info.trophy)?info.trophy:'urn',tb=SET.table,kit=info.kit||{};
var cloth=new THREE.Mesh(new THREE.BoxGeometry(tb.w,tb.h,tb.d),new THREE.MeshLambertMaterial({color:new THREE.Color(kit.shirt||'#14264A').convertSRGBToLinear()}));
cloth.position.set(0,tb.h/2,tb.z);sc.add(cloth);extras.push(cloth);
var trim=new THREE.Mesh(new THREE.BoxGeometry(tb.w+0.01,0.05,tb.d+0.01),new THREE.MeshLambertMaterial({color:new THREE.Color(kit.accent||'#F2C230').convertSRGBToLinear()}));
trim.position.set(0,tb.h-0.03,tb.z);sc.add(trim);extras.push(trim);
if(!St||typeof St.trophyGeometry!=='function')return;
var g=St.trophyGeometry(kind),cup=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));
cup.scale.setScalar(SET.cup);
cup.position.set(0,tb.h,tb.z);
cup.rotation.y=kind==='plate'?0:0.35;
sc.add(cup);extras.push(cup);
}
function build(s){
var app=appearance(info,s.who)||{},rng=rngOf(info.seed+s.who*31);
var pKit=info.kit||null;
var pObj=info.players&&info.players[s.who]?info.players[s.who]:null;
if(pKit&&pObj&&TC.JerseyNumbers&&typeof TC.JerseyNumbers.resolve==='function'){
var jr=TC.JerseyNumbers.resolve(pObj,info);
pKit=Object.assign({},pKit,{shirtNo:jr.shirtNo,shirtName:jr.shirtName});
}
var ch=CH.create(app,{role:'fielder',kit:pKit,headwear:app.fieldHeadwear||'none',blobShadow:false,castShadow:false,bat:false,
seed:3+s.who,proxy:false});
sc.add(ch.root);
ch.root.position.set(s.x,0,s.z);
ch.root.rotation.y=s.x* -0.04;
if(ch.setExpression){try{ch.setExpression('happy');}catch(e){}}
if(s.row==='back')ch.setPose('celebrate',SET.backT[s.k%SET.backT.length]+rng()*0.02);
else ch.setPose('ms_kneel',SET.kneelT[s.k%SET.kneelT.length]);

try{ch.lookAt(new THREE.Vector3(SET.cam[0],SET.cam[1]+0.2,SET.cam[2]));ch._applyLook(0,true);ch._updateFace(0,true);}catch(e2){}

ch.root.updateMatrixWorld(true);
if(s.row==='back'){try{var bb=new THREE.Box3().setFromObject(ch.root);if(isFinite(bb.min.y)){ch.root.position.y-=bb.min.y;ch.root.updateMatrixWorld(true);}}catch(e3){}}
men.push(ch);
}
function draw(){
var ss=2,w=T.OUT_W*ss,hh=T.OUT_H*ss,url='';
var rt=new THREE.WebGLRenderTarget(w,hh,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat});
rt.texture.encoding=THREE.sRGBEncoding;
var prevRT=R.getRenderTarget(),prevColor=new THREE.Color(),prevAlpha=R.getClearAlpha(),vp=new THREE.Vector4(),sc0=new THREE.Vector4();
R.getClearColor(prevColor);R.getViewport(vp);R.getScissor(sc0);
var scT=R.getScissorTest(),ac=R.autoClear,px=new Uint8Array(w*hh*4);
try{
men.forEach(function(ch){ch.root.updateMatrixWorld(true);});
R.setRenderTarget(rt);R.setScissorTest(false);R.autoClear=true;R.setClearColor(0x0B1733,1);R.clear(true,true,true);
R.render(sc,cam);
R.readRenderTargetPixels(rt,0,0,w,hh,px);
}catch(e){report(e,'draw');px=null;}finally{
R.setRenderTarget(prevRT);R.setClearColor(prevColor,prevAlpha);R.setViewport(vp);R.setScissor(sc0);R.setScissorTest(scT);R.autoClear=ac;
rt.dispose();
}
if(px){
try{
var big=document.createElement('canvas');big.width=w;big.height=hh;
var bg=big.getContext('2d'),img=bg.createImageData(w,hh),row=w*4;
for(var y=0;y<hh;y++)img.data.set(px.subarray((hh-1-y)*row,(hh-y)*row),y*row);
bg.putImageData(img,0,0);
var out=document.createElement('canvas');out.width=T.OUT_W;out.height=T.OUT_H;
var og=out.getContext('2d');
og.imageSmoothingEnabled=true;try{og.imageSmoothingQuality='high';}catch(e3){}
og.drawImage(big,0,0,T.OUT_W,T.OUT_H);

var vg=og.createRadialGradient(T.OUT_W/2,T.OUT_H/2,T.OUT_H*0.45,T.OUT_W/2,T.OUT_H/2,T.OUT_W*0.62);
vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(20,12,0,0.22)');
og.fillStyle=vg;og.fillRect(0,0,T.OUT_W,T.OUT_H);
url=out.toDataURL('image/jpeg',0.86);
}catch(e4){report(e4,'card');url='';}
}
return url;
}
function step(){
if(gone)return;
try{
if(i===0)set();
if(i<spots.length){build(spots[i]);i++;later(step);return;}
var url=draw();
free();
done(url);
}catch(e){report(e,'job');free();done('');}
}
function later(fn){if(root.requestAnimationFrame)root.requestAnimationFrame(function(){setTimeout(fn,0);});else setTimeout(fn,16);}
later(step);
return{cancel:function(){gone=true;free();}};
}
function pump(){
if(BUSY|| !Q.length)return;
var it=Q.shift(),k=keyOf(it.info);
if(CACHE[k]){it.cbs.forEach(function(cb){try{cb(CACHE[k]);}catch(e){report(e,'cb');}});pump();return;}
BUSY=it;
job(it.info,function(url){
put(k,url);
BUSY=null;
it.cbs.forEach(function(cb){try{cb(url);}catch(e){report(e,'cb');}});
pump();
});
}
function render(info,cb){
cb=typeof cb==='function'?cb:function(){};
if(!info){cb('');return false;}
var k=keyOf(info);
if(CACHE[k]){cb(CACHE[k]);return true;}
if(!root.THREE|| !TC.Characters|| !renderer()){cb('');return false;}
var same=BUSY&&keyOf(BUSY.info)===k?BUSY:Q.filter(function(x){return keyOf(x.info)===k;})[0];
if(same)same.cbs.push(cb);
else Q.push({info:info,cbs:[cb]});
pump();
return true;
}


function caption(info){return[info.title,info.year?String(info.year):info.season?'SEASON '+info.season:''].filter(Boolean).join(' · ');}

function print(info,url,cls){
var fig=h('figure','tph-print'+(cls?' '+cls:''));
var pic=h('div','tph-pic');
var img=h('img');img.alt='';img.decoding='async';
if(url){img.src=url;pic.classList.add('is-in');}
pic.appendChild(img);
fig.appendChild(pic);
var cap=h('figcaption','tph-cap');
cap.appendChild(h('b','tph-side',info.side||'CHAMPIONS'));
cap.appendChild(h('span','tph-title',caption(info)));
if(info.ground)cap.appendChild(h('span','tph-where',upper(info.ground)));
fig.appendChild(cap);
fig.setAttribute('aria-label',['Team photo',info.side,caption(info),info.ground].filter(Boolean).join('. '));
return{el:fig,pic:pic,img:img};
}

function develop(pr,url){
if(!pr|| !url)return;
pr.img.src=url;
pr.pic.classList.add('is-in');
}
function clear(){M.t.forEach(function(id){clearTimeout(id);});M.t=[];}
function coverChanged(){try{if(TC.Main&&typeof TC.Main.coverChanged==='function')TC.Main.coverChanged();}catch(e){}}
function end(skipped){
if(!M.phase)return;
clear();
var el=M.el,done=M.done;
M.el=null;M.done=null;M.phase='';M.ready=false;
if(M.bind){try{M.bind.off();}catch(e0){}M.bind=null;}
try{document.documentElement.classList.remove('tph-on');}catch(e1){}
coverChanged();
if(el){el.classList.add('is-out');setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},220);}
if(typeof done==='function'){try{done(!!skipped);}catch(e2){report(e2,'done');}}
}
function moment(o){
o=o||{};
var info=o.info;
if(M.phase|| !info)return false;
M.phase='wait';M.done=typeof o.onDone==='function'?o.onDone:null;M.t0=Date.now();M.ready=false;
var dur=o.short?T.SHORT:T.DUR,shown=false;
var show=function(url){
if(shown||M.phase!=='wait')return;
shown=true;
if(!url){end(false);return;}
M.phase='print';M.ready=true;
var layer=h('div','tph');
layer.setAttribute('data-tph','');
layer.setAttribute('role','status');
layer.appendChild(h('div','tph-shade'));
var wrap=h('div','tph-wrap');
wrap.appendChild(h('div','tph-kick','THE TEAM PHOTO'));
wrap.appendChild(print(info,url,'tph-print--moment').el);
wrap.appendChild(h('div','tph-keep','IN YOUR TROPHY CABINET'));
layer.appendChild(wrap);
layer.appendChild(h('div','ms-hint '+((TC.SkipTap&&TC.SkipTap.CHIP)||'tc-skipchip')+' tph-hint',(TC.SkipTap&&TC.SkipTap.WORDS)||'TAP TO SKIP'));
M.el=layer;
document.body.appendChild(layer);
try{document.documentElement.classList.add('tph-on');}catch(e0){}
coverChanged();
if(TC.SkipTap&&typeof TC.SkipTap.bind==='function')M.bind=TC.SkipTap.bind(layer,function(){end(true);},{guard:TC.SkipTap.GUARD_MAX});
else layer.addEventListener('click',function(){end(true);});
if(!HOLD)M.t.push(setTimeout(function(){end(false);},dur));
};
var c=cached(info);
if(c){show(c);return true;}
M.t.push(setTimeout(function(){show(cached(info));},T.WAIT));
render(info,function(url){show(url);});
return true;
}
function skip(){if(!M.phase)return false;end(true);return true;}
function stop(){if(M.phase)end(true);}

TC.TeamPhoto={T:T,SET:SET,render:render,cached:cached,print:print,develop:develop,layout:layout,caption:caption,
moment:moment,skip:skip,stop:stop,busy:function(){return!!M.phase;},qaHold:function(on){HOLD= !!on;},
state:function(){return M.phase?{phase:M.phase,ready:M.ready,t:Date.now()-M.t0}:null;}};
})(typeof window!=='undefined'?window:globalThis);
