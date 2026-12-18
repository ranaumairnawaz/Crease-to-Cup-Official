



























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var HC=TC.HighContrast={};
var CREAM='#F4ECD8',WHITE='#FFFFFF',HAIR='rgba(244, 236, 216, 0.55)';
var S={css:null,sheets: -1,rules:0,changed:0,el:null,on:false,scene:null,balls:[],made:[],timer:0,ringTex:null};



function parse(v){
v=String(v||'').trim().toLowerCase();
var m= /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(v);
if(m){
var a=m[4]===undefined?1: /%$/.test(m[4])?parseFloat(m[4])/100:parseFloat(m[4]);
return{r: +m[1],g: +m[2],b: +m[3],a:a};
}
m= /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(v);
if(m){
var hx=m[1].length===3?m[1].replace(/(.)/g,'$1$1'):m[1];
return{r:parseInt(hx.slice(0,2),16),g:parseInt(hx.slice(2,4),16),b:parseInt(hx.slice(4,6),16),a:1};
}
return null;
}
function isWhite(c){return c.r>=235&&c.g>=235&&c.b>=235;}
function isCream(c){return c.r>=225&&c.g>=215&&c.b>=190&&c.r>=c.b;}

function isDimLight(c){
var mx=Math.max(c.r,c.g,c.b),mn=Math.min(c.r,c.g,c.b);
if(mx<150||isWhite(c))return false;
if(c.r>=c.g&&c.g>=c.b&&c.r-c.b<=72&&c.b>=110)return true;
return mx-mn<=18&&mx<=234;
}
function isDark(c){return Math.max(c.r,c.g,c.b)<=64;}
var SCRIM= /scrim|backdrop|veil|shade|overlay|dim\b|-dim|curtain|fade|\btc-ask\b/i;


function classify(prop,value,sel){
var v=String(value||'');
if(/var\(--cream-(dim|shade)\)/.test(v)&&prop!=='background-color')return CREAM;
var c=parse(v);
if(!c)return null;
if(prop==='color'){
if(c.a<0.25)return null;
if((isCream(c)||isWhite(c))&&c.a<1)return isWhite(c)?WHITE:CREAM;
if(c.a>=0.25&&isDimLight(c))return CREAM;
return null;
}
if(/^border-(top|right|bottom|left)-color$/.test(prop)){
if(!(isCream(c)||isWhite(c)||isDimLight(c)))return null;
if(c.a>=0.2)return c.a>=1&&(isCream(c)||isWhite(c))?null:CREAM;
if(c.a>=0.06)return HAIR;
return null;
}
if(prop==='background-color'){
if(!isDark(c)||c.a<0.45||c.a>=0.94)return null;
if(sel&&SCRIM.test(sel))return null;
return'rgba('+c.r+', '+c.g+', '+c.b+', 0.94)';
}
return null;
}
HC.classify=classify;



function splitSel(t){
var out=[],depth=0,q='',cur='';
for(var i=0;i<t.length;i++){
var ch=t.charAt(i);
if(q){if(ch===q&&t.charAt(i-1)!=='\\')q='';cur+=ch;continue;}
if(ch==='"'||ch==="'"){q=ch;cur+=ch;continue;}
if(ch==='('||ch==='[')depth++;
else if(ch===')'||ch===']')depth--;
if(ch===','&&depth===0){out.push(cur);cur='';continue;}
cur+=ch;
}
if(cur)out.push(cur);
return out;
}

function prefix(t){
return splitSel(String(t||'')).map(function(s){
s=s.trim();
if(!s)return s;
if(/^html(?![\w-])/i.test(s))return'html.tc-hc'+s.slice(4);
if(/^:root(?![\w-])/i.test(s))return'html.tc-hc'+s.slice(5);
return'html.tc-hc '+s;
}).filter(Boolean).join(', ');
}
HC.prefix=prefix;


var PROPS=['color','border-top-color','border-right-color','border-bottom-color','border-left-color','background-color'];
function ruleOut(rule){
var st=rule.style,sel=rule.selectorText,decl=[],hit=false;
if(!st|| !sel|| /tc-hc/.test(sel))return'';
for(var i=0;i<PROPS.length;i++){
var p=PROPS[i],v=st.getPropertyValue(p);
if(!v)continue;
var pri=st.getPropertyPriority(p),nv=classify(p,v,sel);
if(nv)hit=true;
decl.push(p+': '+(nv||v)+(pri?' !important':''));
}
if(!decl.length)return'';
S.rules++;
if(hit)S.changed++;
return prefix(sel)+' { '+decl.join('; ')+'; }';
}
function rulesOut(list){
var out=[];
for(var i=0;i<list.length;i++){
var r=list[i];
if(r.selectorText!==undefined&&r.style){var o=ruleOut(r);if(o)out.push(o);continue;}
if(r.cssRules&&typeof r.cssText==='string'){
var head=r.cssText.slice(0,r.cssText.indexOf('{')).trim();
if(!/^@(media|supports|container|layer)/i.test(head))continue;
var inner=rulesOut(r.cssRules);
if(inner.length)out.push(head+' {\n'+inner.join('\n')+'\n}');
}
}
return out;
}

function build(){
var d=root.document,out=['/* HIGH CONTRAST (TC.HighContrast): generated from the game\'s stylesheets */'];
S.rules=0;S.changed=0;
var sheets=d&&d.styleSheets?d.styleSheets:[];
for(var i=0;i<sheets.length;i++){
var sh=sheets[i],list=null;
if(sh.ownerNode&&sh.ownerNode.id==='tc-high-contrast')continue;
try{list=sh.cssRules;}catch(e){list=null;}
if(list)out=out.concat(rulesOut(list));
}
out.push(EXTRA);
S.sheets=sheetCount();
return out.join('\n');
}

var EXTRA=[
'html.tc-hc :focus-visible { outline: 3px solid #F4ECD8 !important; outline-offset: 2px; }',
'html.tc-hc .tc-ask-card { border-color: #F4ECD8; background: #0B1733; }'
].join('\n');

function sheetCount(){
var d=root.document,n=0,l=d&&d.styleSheets?d.styleSheets:[];
for(var i=0;i<l.length;i++)if(!(l[i].ownerNode&&l[i].ownerNode.id==='tc-high-contrast'))n++;
return n;
}
HC.css=function(){
if(S.css===null||sheetCount()!==S.sheets)S.css=build();
return S.css;
};
function cssOn(on){
var d=root.document;
if(!d|| !d.head)return;
if(on){
if(!S.el){S.el=d.createElement('style');S.el.id='tc-high-contrast';}
var t=HC.css();
if(S.el.textContent!==t)S.el.textContent=t;
if(!S.el.parentNode)d.head.appendChild(S.el);
}else if(S.el&&S.el.parentNode)S.el.parentNode.removeChild(S.el);
}


var THREE_=function(){return root.THREE||null;};
function ringTexture(){
if(S.ringTex)return S.ringTex;
var T=THREE_(),d=root.document;
if(!T|| !d)return null;
var cv=d.createElement('canvas'),n=128;
cv.width=cv.height=n;
var g=cv.getContext('2d');
if(!g)return null;
g.clearRect(0,0,n,n);
g.beginPath();g.arc(n/2,n/2,n/2-2,0,Math.PI*2);g.arc(n/2,n/2,n*0.4,0,Math.PI*2,true);
g.fillStyle='#ffffff';g.fill();
S.ringTex=new T.CanvasTexture(cv);
return S.ringTex;
}
function made(o,undo){S.made.push({o:o,undo:undo});return o;}

function dressBall(b){
var T=THREE_();
if(!T|| !b|| !b.mesh||b.__tcHc)return;
var tex=ringTexture();
if(!tex)return;
var r=b.radius||0.036,mat=new T.SpriteMaterial({map:tex,color:0xF4ECD8,transparent:true,opacity:1,depthWrite:false,fog:false});
var sp=new T.Sprite(mat);
sp.name='TC.HC.BallRing';
sp.scale.set(r*2*1.5,r*2*1.5,1);
sp.renderOrder=3;
b.mesh.add(sp);
b.__tcHc={ring:sp,ol:b.outline&&b.outline.material?b.outline.material.opacity:null};
}
function ballOn(b,on){
if(!b|| !b.mesh)return;
if(on)dressBall(b);
var x=b.__tcHc;
if(!x)return;
x.ring.visible= !!on;
if(b.outline&&b.outline.material&&x.ol!==null)b.outline.material.opacity=on?1:x.ol;
}

function hullMat(T,hex,w){
var m=new T.MeshBasicMaterial({color:hex,side:T.BackSide,fog:false});
m.onBeforeCompile=function(sh){
sh.uniforms.uHullW={value:w};
sh.vertexShader='uniform float uHullW;\n'+sh.vertexShader.replace('#include <begin_vertex>',
'vec3 transformed = vec3( position ) + normalize( normal ) * uHullW;');
};
m.customProgramCacheKey=function(){return'tc-hc-hull-'+w;};
return m;
}
function hull(T,mesh,hex,w,order){
var hm,mat=hullMat(T,hex,w);
if(mesh.isInstancedMesh){
hm=new T.InstancedMesh(mesh.geometry,mat,mesh.count);
hm.instanceMatrix=mesh.instanceMatrix;
}else hm=new T.Mesh(mesh.geometry,mat);
hm.name='TC.HC.Hull';
hm.frustumCulled=false;
hm.renderOrder=order;
hm.onBeforeRender=function(){if(hm.geometry!==mesh.geometry)hm.geometry=mesh.geometry;if(mesh.isInstancedMesh)hm.count=mesh.count;};
mesh.add(hm);
return hm;
}
function dressStumps(T,mesh){
if(!mesh.geometry|| !mesh.geometry.attributes|| !mesh.geometry.attributes.normal)return;
made(hull(T,mesh,0x0E1210,0.009,0));
made(hull(T,mesh,0xF4ECD8,0.018,-1));
}
function dressCreases(T,mesh){



var m=mesh.material;
if(m&&m.emissive){
var was=m.emissive.clone();
var lit=function(on){if(on)m.emissive.setRGB(0.6,0.6,0.56);else m.emissive.copy(was);};
made(null,lit);
lit(true);
}
}
function dressMarker(T,grp){
var ring=null;
grp.children.forEach(function(c){if(c.name==='ring')ring=c;});
function flat(inner,outer,hex){
var mt=new T.MeshBasicMaterial({color:hex,transparent:true,opacity:0.95,depthWrite:false,fog:false,
polygonOffset:true,polygonOffsetFactor: -2,polygonOffsetUnits: -2});
var me=new T.Mesh(new T.RingGeometry(inner,outer,48),mt);
me.name='TC.HC.MarkerRing';
me.rotation.x= -Math.PI/2;
me.renderOrder=3;
me.onBeforeRender=function(){if(ring&&ring.material)mt.opacity=Math.min(1,ring.material.opacity*1.05);};
grp.add(made(me));
}
flat(0.41,0.47,0x0E1210);
flat(0.47,0.53,0xF4ECD8);
}

function sweep(){
var T=THREE_(),sc=S.scene;
if(!T|| !sc||typeof sc.traverse!=='function')return;
var todo=[];
sc.traverse(function(o){
if(!o||(o.userData&&o.userData.tcHc)|| /^TC\.HC\./.test(o.name||''))return;
var mn=o.material&&o.material.name?o.material.name:'';
if(o.isMesh&&(o.name==='stumps'|| /^stumps:/.test(o.name||'')|| /^stumps:/.test(mn)))todo.push(['stumps',o]);
else if(o.isMesh&&o.name==='creases')todo.push(['creases',o]);
else if(o.name==='FX.PitchMarker')todo.push(['marker',o]);
});
todo.forEach(function(t){
t[1].userData.tcHc=true;
try{
if(t[0]==='stumps')dressStumps(T,t[1]);
else if(t[0]==='creases')dressCreases(T,t[1]);
else dressMarker(T,t[1]);
}catch(e){if(root.console)root.console.warn('[TC.HighContrast] 3D',e);}
});
}
function threeOn(on){
S.balls.forEach(function(b){ballOn(b,on);});
if(on)sweep();
S.made.forEach(function(x){
if(x.o)x.o.visible= !!on;
if(typeof x.undo==='function'){try{x.undo(!!on);}catch(e){}}
});
clearInterval(S.timer);S.timer=0;
if(on)S.timer=setInterval(function(){if(S.on){sweep();S.balls.forEach(function(b){ballOn(b,true);});}},1000);
}

function wrapFX(){
var F=TC.FX;
if(!F||F.__tcHc)return;
F.__tcHc=true;
var init=F.init,create=F.createBall;
if(typeof init==='function')F.init=function(scene){S.scene=scene||null;var r=init.apply(F,arguments);if(S.on)threeOn(true);return r;};
if(typeof create==='function')F.createBall=function(){var b=create.apply(F,arguments);S.balls.push(b);if(S.balls.length>24)S.balls.shift();if(S.on)ballOn(b,true);return b;};
}


HC.on=function(){try{return root.document.documentElement.classList.contains('tc-hc');}catch(e){return false;}};
HC.apply=function(){
var on=HC.on();
if(on===S.on&&(!on||S.el&&S.el.parentNode))return;
S.on=on;
try{cssOn(on);}catch(e){if(root.console)root.console.warn('[TC.HighContrast] css',e);}
try{threeOn(on);}catch(e){if(root.console)root.console.warn('[TC.HighContrast] 3D',e);}
};
HC.stats=function(){return{on:S.on,rules:S.rules,changed:S.changed,balls:S.balls.length,made:S.made.length,scene: !!S.scene};};

HC.sweep=function(){sweep();return HC.stats();};

HC.qa=function(){
return S.made.filter(function(x){return x.o;}).map(function(x){
return{name:x.o.name,parent:x.o.parent?x.o.parent.name||x.o.parent.type:null,visible:x.o.visible,inst: !!x.o.isInstancedMesh};
});
};

wrapFX();
if(root.document&&typeof root.MutationObserver==='function'){
try{new root.MutationObserver(function(){HC.apply();}).observe(root.document.documentElement,{attributes:true,attributeFilter:['class']});}catch(e){}
}
if(root.document)HC.apply();
})(typeof window!=='undefined'?window:this);
