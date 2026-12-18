


































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var doc=root.document;
if(!doc)return;

var COL={ink:'#0E1210',cream:'#F4ECD8',creamDim:'#CFC6B0',lime:'#C8F03C',cyan:'#3FD0E8',red:'#FF5A5A',navy:'#0B1733'};
var CLOSE_R=10,CLOSE_C={x:1.0,z:10.4},WHOLE_R=63.4;

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function has(o,k){return Object.prototype.hasOwnProperty.call(o,k);}
function str(v){return v===null||v===undefined?'':String(v);}
function MF(){return TC.ManagerFields||null;}
function report(e,where){try{if(root.console)console.error('[TC.ManagerFieldUI] '+where,e);}catch(x){}}
function sfx(name){try{if(TC.Audio&&typeof TC.Audio.play==='function')TC.Audio.play(name,{volume:0.5});}catch(e){}}
function rm(){var de=doc.documentElement;return!!(de&&de.classList&&de.classList.contains('tc-rm'));}
function lt(){var de=doc.documentElement;return!!(de&&de.classList&&de.classList.contains('tc-lt'));}
function raf(fn){return(root.requestAnimationFrame||function(f){return root.setTimeout(f,16);})(fn);}
function now(){return root.performance&&root.performance.now?root.performance.now():Date.now();}

function glue(s){return str(s).replace(/ · /g,' · ');}
function h(tag,cls,a,kids){
var e=doc.createElement(tag);
if(cls)e.className=cls;
if(a)for(var k in a){
if(!has(a,k))continue;
var v=a[k];
if(v===null||v===undefined||v===false)continue;
if(k==='text')e.textContent=glue(v);
else if(k==='on'){for(var ev in v)if(has(v,ev))e.addEventListener(ev,v[ev]);}
else e.setAttribute(k,v===true?'':v);
}
if(kids)for(var i=0;i<kids.length;i++)if(kids[i])e.appendChild(typeof kids[i]==='string'?doc.createTextNode(kids[i]):kids[i]);
return e;
}
function txt(el,s){if(!el)return;s=glue(s);if(el.textContent!==s)el.textContent=s;}
function tog(el,c,on){if(el&&el.classList.contains(c)!== !!on)el.classList.toggle(c,!!on);}
function clear(el){while(el&&el.firstChild)el.removeChild(el.firstChild);}
function X_SVG(){return'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';}


var S={open:false,o:null,el:null,field:[],sel: -1,zoom:'all',type:'pace',mir:false,rule:null,ck:null,drag:null,
glide:null,name:'',base:null,armDel:0,note:null,cvW:0,dpr:1,disp:[],dirty:false,frameQ:false,typePick:false};


function V(){
var W=S.cvW||300,close=S.zoom==='close',R=close?CLOSE_R:WHOLE_R,c=close?CLOSE_C:{x:0,z:0};
return{cx:W/2,cy:W/2,k:(W/2)/R,vx:S.mir? -c.x:c.x,vz:c.z};
}
function toS(x,z,v){v=v||V();return{x:v.cx+((S.mir? -x:x)-v.vx)*v.k,y:v.cy+(z-v.vz)*v.k};}
function toW(px,py,v){v=v||V();var xs=(px-v.cx)/v.k+v.vx;return{x:S.mir? -xs:xs,z:(py-v.cy)/v.k+v.vz};}

function ks(){return Math.max(1,Math.min(1.45,(S.cvW||300)/320));}
function dotR(){return(S.zoom==='close'?8.5:7.5)*ks();}
function keeperPos(){
var C=TC.Config,P=C&&C.POS?C.POS:{};
return S.type==='spin'?(P.KEEPER_UP||{x:0.28,z:10.95}):(P.KEEPER_BACK||{x:0.35,z:13.4});
}


function named(list){var M=MF();return M?M.named(list.map(function(f){return[f.x,f.z];}),S.type):list;}
function recheck(){
var M=MF();

var oc=S.o&&typeof S.o.check==='function'?S.o.check:null;
S.ck=oc?oc(S.field,S.rule):M?M.check(S.field,S.rule||M.rule({})):{ok:true,errors:[],chips:[],outIdx:[],legIdx:[],badIdx:[]};
}
function setField(list,glide){
var to=named(list);
if(glide&& !rm()&&S.field.length===to.length){
S.glide={t0:now(),dur:260,from:S.field.map(function(f){return{x:f.x,z:f.z};})};
}else S.glide=null;
S.field=to;
recheck();
kick();
}


function build(){
var E={};
E.layer=h('div','tc-ui mfe',{id:'tc-mfe',role:'dialog','aria-modal':'true','aria-labelledby':'mfe-t'});
E.scr=h('div','mfe-scr');
E.title=h('h2','mfe-t',{id:'mfe-t',tabindex:'-1'});
E.sub=h('p','mfe-sub');
E.x=h('button','btn btn-icon mfe-x',{type:'button','aria-label':'Close the field editor',on:{click:function(){close();}}});
E.x.innerHTML=X_SVG();

E.zoomB=h('button','btn btn-icon mfe-zoomb',{type:'button','aria-pressed':'false',on:{click:function(){setZoom(S.zoom==='close'?'all':'close');}}});
E.head=h('header','mfe-head',null,[h('div','mfe-ht',null,[E.title,E.sub]),E.zoomB,E.x]);
E.cv=h('canvas','mfe-cv',{role:'img','aria-label':'The field from above: drag a fielder to move him'});
E.stage=h('div','mfe-stage',null,[E.cv]);

E.typeSeg=seg([{id:'pace',label:'FOR A QUICK'},{id:'spin',label:'FOR A SPINNER'}],'The bowler',function(id){setType(id);});
E.rules=h('div','mfe-rules',{role:'status','aria-live':'polite'});


E.limK=h('h3','sec-label mfe-k mfe-lim-k',{text:'FIELD LIMITS'});
E.chips=h('div','mfe-chips',{role:'list','aria-label':'Field limits'});
E.msg=h('p','mfe-msg');
E.rules.appendChild(E.limK);E.rules.appendChild(E.chips);E.rules.appendChild(E.msg);



E.lim=h('p','mfe-lim',{role:'status','aria-label':'Field limits'});
E.pin=h('div','mfe-pin',null,[E.lim]);
E.manK=h('h3','sec-label mfe-k');
E.spots=h('div','mfe-row mfe-spots',{role:'group','aria-label':'Move him to'});
E.manSec=h('section','mfe-sec',null,[E.manK,more(E.spots)]);
E.startK=h('h3','sec-label mfe-k',{text:'START FROM'});
E.starts=h('div','mfe-row mfe-starts',{role:'group','aria-label':'Start from'});
E.startSec=h('section','mfe-sec',null,[E.startK,more(E.starts)]);
E.body=h('div','mfe-body',null,[E.rules,E.typeSeg,E.manSec,E.startSec]);
E.body.addEventListener('scroll',bodyMore,{passive:true});
E.nameIn=h('input','mfe-name',{type:'text',maxlength:'16',autocomplete:'off',autocapitalize:'characters',spellcheck:'false','aria-label':'The field\u2019s name',placeholder:'NAME THIS FIELD'});
E.nameIn.addEventListener('input',function(){S.name=E.nameIn.value;S.armDel=0;paintFoot();});
E.nameIn.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();try{E.nameIn.blur();}catch(e){}}ev.stopPropagation();});
E.del=h('button','btn btn-danger mfe-del',{type:'button',on:{click:function(){del();}}});
E.save=h('button','btn btn-secondary mfe-save',{type:'button',text:'SAVE',on:{click:function(){save(false);}}});
E.use=h('button','btn btn-primary mfe-use',{type:'button',on:{click:function(){save(true);}}});
E.footNote=h('p','mfe-fnote');

E.foot=h('footer','mfe-foot',null,[h('div','mfe-name-r',null,[h('label','mfe-name-l',null,[h('span','mfe-name-k',{text:'SAVE AS'}),E.nameIn]),E.del]),E.footNote,
h('div','mfe-btns',null,[E.save,E.use])]);
E.side=h('div','mfe-side',null,[E.head,E.pin,E.body,E.foot]);
E.scr.appendChild(E.stage);E.scr.appendChild(E.side);
E.layer.appendChild(E.scr);

E.cv.addEventListener('pointerdown',onDown);
E.cv.addEventListener('pointermove',onMove);
E.cv.addEventListener('pointerup',onUp);
E.cv.addEventListener('pointercancel',onCancel);
E.cv.addEventListener('lostpointercapture',function(){if(S.drag&& !S.drag.done)onCancel();});
E.cv.style.touchAction='none';
return E;
}



function more(row){
var b=h('button','mfe-more',{type:'button',tabindex:'-1','aria-hidden':'true',on:{click:function(ev){
if(ev&&ev.stopPropagation)ev.stopPropagation();
var to=Math.min(row.scrollWidth-row.clientWidth,row.scrollLeft+Math.round(row.clientWidth*0.7));
try{row.scrollTo({left:to,behavior:rm()?'auto':'smooth'});}catch(e){row.scrollLeft=to;}
}}});
b.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
return h('div','mfe-rowwrap',null,[row,b]);
}
function seg(items,label,fn){
var s=h('div','seg mfe-seg',{role:'radiogroup','aria-label':label});
items.forEach(function(it){
var b=h('button','seg-btn',{type:'button',role:'radio','data-id':it.id,'aria-checked':'false',text:it.label,
on:{click:function(){if(!b.classList.contains('is-on'))fn(it.id);}}});
s.appendChild(b);
});
return s;
}
function setZoom(z){
S.zoom=z==='close'?'close':'all';S.disp=[];
var E=S.el;
if(E){

E.zoomB.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="2.6"/>'+
'<path d="M15 15l5.5 5.5" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M7 10h6'+(S.zoom==='close'?'':'M10 7v6')+'" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
E.zoomB.setAttribute('aria-label',S.zoom==='close'?'The whole field':'Close in: the slips and the bat-pad men');
E.zoomB.setAttribute('aria-pressed',S.zoom==='close'?'true':'false');tog(E.zoomB,'is-on',S.zoom==='close');
}
kick();
}
function paintSeg(s,cur){
Array.prototype.forEach.call(s.children,function(b){var on=b.getAttribute('data-id')===cur;tog(b,'is-on',on);b.setAttribute('aria-checked',on?'true':'false');});
}
function setType(t){
S.type=t==='spin'?'spin':'pace';
paintSeg(S.el.typeSeg,S.type);

var M=MF(),list=S.field.map(function(f){
var other=M?M.spot(f.id,S.type==='spin'?'pace':'spin'):null,here=M?M.spot(f.id,S.type):null;
if(other&&here&& /^slip/.test(f.id)&&Math.abs(other.x-f.x)<0.05&&Math.abs(other.z-f.z)<0.05)return{x:here.x,z:here.z};
return{x:f.x,z:f.z};
});
setField(list,true);
paintStarts();
paintMan();
}


function layout(){
var E=S.el;
if(!E)return;
var W=root.innerWidth||360,H=root.innerHeight||640,land=W>H*1.15;
E.scr.setAttribute('data-lay',land?'l':'p');
placeMsg();
var cs=root.getComputedStyle?root.getComputedStyle(E.scr):null;
var pt=cs?parseFloat(cs.paddingTop)||0:0,pb=cs?parseFloat(cs.paddingBottom)||0:0,pl=cs?parseFloat(cs.paddingLeft)||0:0,pr=cs?parseFloat(cs.paddingRight)||0:0;
var side;
if(land){

side=Math.floor(Math.min(H-pt-pb,W-pl-pr-300-10,620));
}else{



var headH=E.head.offsetHeight||52,footH=E.foot.offsetHeight||128,mid=Math.max(150,Math.ceil(H*0.25)+6);
side=Math.floor(Math.min(W-pl-pr,H-pt-pb-headH-footH-24-mid,560));
}
side=Math.max(200,side);
S.cvW=side;
E.stage.style.width=side+'px';E.stage.style.height=side+'px';
var dpr=Math.min(2.5,root.devicePixelRatio||1);
S.dpr=dpr;
E.cv.width=Math.round(side*dpr);E.cv.height=Math.round(side*dpr);
E.cv.style.width=side+'px';E.cv.style.height=side+'px';
S.disp=[];
draw();
}
function onResize(){if(S.open)raf(layout);}


function kick(){if(S.frameQ)return;S.frameQ=true;raf(frame);}
function frame(){
S.frameQ=false;
if(!S.open)return;
draw();
if(S.glide||(S.drag&&S.drag.moving))kick();
}


function placeDots(v){
var n=S.field.length,out=[],g=S.glide,t=1;
if(g){t=Math.min(1,(now()-g.t0)/g.dur);t=1-Math.pow(1-t,3);if(t>=1)S.glide=null;}
for(var i=0;i<n;i++){
var f=S.field[i],x=f.x,z=f.z;
if(g&&g.from[i]){x=g.from[i].x+(f.x-g.from[i].x)*t;z=g.from[i].z+(f.z-g.from[i].z)*t;}
if(S.drag&&S.drag.moving&&S.drag.i===i){x=S.drag.x;z=S.drag.z;}
var p=toS(x,z,v);
out.push({i:i,x:p.x,y:p.y,fix:S.drag&&S.drag.moving&&S.drag.i===i});
}

var r=dotR(),md=r*2+1.5;
for(var it=0;it<6;it++){
var moved=false;
for(var a=0;a<n;a++)for(var b=a+1;b<n;b++){
var A=out[a],B=out[b],dx=B.x-A.x,dy=B.y-A.y,d=Math.sqrt(dx*dx+dy*dy);
if(d>=md)continue;
var ux=d>0.01?dx/d:(a<b?1: -1),uy=d>0.01?dy/d:0,push=(md-d)/2;
if(A.fix){B.x+=ux*push*2;B.y+=uy*push*2;}else if(B.fix){A.x-=ux*push*2;A.y-=uy*push*2;}
else{A.x-=ux*push;A.y-=uy*push;B.x+=ux*push;B.y+=uy*push;}
moved=true;
}
if(!moved)break;
}
return out;
}
function draw(){
var E=S.el;
if(!E|| !S.cvW)return;
var c=E.cv.getContext('2d');
if(!c)return;
var W=S.cvW,v=V(),C=TC.Config||{},P=C.PITCH||{WIDTH:3.05,STRIKER_STUMPS_Z:10.06,BOWLER_STUMPS_Z: -10.06,STRIKER_CREASE_Z:8.84,BOWLER_CREASE_Z: -8.84};
c.setTransform(S.dpr,0,0,S.dpr,0,0);
c.clearRect(0,0,W,W);
c.fillStyle='#0F1F40';c.fillRect(0,0,W,W);
var o=toS(0,0,v),Rr=(C.BOUNDARY_RADIUS||62)*v.k;

c.save();
c.beginPath();c.arc(o.x,o.y,Rr+3*(S.zoom==='close'?0:1),0,Math.PI*2);c.closePath();
if(S.zoom==='close'){c.beginPath();c.rect(0,0,W,W);}
c.clip();
c.fillStyle='#2C6A33';c.fillRect(0,0,W,W);
var band=Math.max(6,6*v.k);
c.fillStyle='#307339';
for(var yb=(o.y%(band*2))-band*2;yb<W;yb+=band*2)c.fillRect(0,yb,W,band);
var vg=c.createRadialGradient(o.x,o.y,Rr*0.55,o.x,o.y,Rr+4);
vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(6,20,10,0.35)');
c.fillStyle=vg;c.fillRect(0,0,W,W);
c.restore();

c.lineWidth=2;c.strokeStyle='rgba(244,236,216,0.92)';
c.beginPath();c.arc(o.x,o.y,Rr,0,Math.PI*2);c.stroke();
c.setLineDash([6,6]);c.lineWidth=1.5;c.strokeStyle='rgba(244,236,216,0.55)';
TC.Util.ringCanvas(c,o.x,o.y,v.k);c.stroke();
c.setLineDash([]);

var hw=(P.WIDTH||3.05)/2,a1=toS(-hw,(P.BOWLER_STUMPS_Z|| -10.06)-1.2,v),a2=toS(hw,(P.STRIKER_STUMPS_Z||10.06)+1.2,v);
c.fillStyle='#CDB27A';
c.fillRect(Math.min(a1.x,a2.x),Math.min(a1.y,a2.y),Math.abs(a2.x-a1.x),Math.abs(a2.y-a1.y));
c.strokeStyle='rgba(255,255,255,0.85)';c.lineWidth=S.zoom==='close'?1.5:1;
[P.STRIKER_CREASE_Z||8.84,P.BOWLER_CREASE_Z|| -8.84].forEach(function(z){var l=toS(-hw-0.6,z,v),r=toS(hw+0.6,z,v);c.beginPath();c.moveTo(l.x,l.y);c.lineTo(r.x,r.y);c.stroke();});
c.fillStyle=COL.ink;
[P.STRIKER_STUMPS_Z||10.06,P.BOWLER_STUMPS_Z|| -10.06].forEach(function(z){var p=toS(0,z,v);c.fillRect(p.x-Math.max(1.5,0.12*v.k),p.y-1.2,Math.max(3,0.24*v.k),2.4);});

sideWords(c,W);

var Sp=C.POS&&C.POS.STRIKER?C.POS.STRIKER:{x: -0.42,z:9.45},st=toS(Sp.x,Sp.z,v);
var small=(S.zoom==='close'?6.5:4)*ks();
c.fillStyle=COL.cream;c.strokeStyle=COL.ink;c.lineWidth=1.5;
c.beginPath();c.arc(st.x,st.y,small-1,0,Math.PI*2);c.fill();c.stroke();
var kp=keeperPos(),kq=toS(kp.x,kp.z,v);
c.fillStyle='#5E6B86';c.beginPath();c.arc(kq.x,kq.y,small,0,Math.PI*2);c.fill();c.stroke();
var bp=(TC.Fielding&&TC.Fielding.DEFAULT_BOWLER_POS)||{x:0.6,z: -6.2},bq=toS(bp.x,bp.z,v);
c.beginPath();c.arc(bq.x,bq.y,small,0,Math.PI*2);c.fill();c.stroke();
var fs=(lt()?12.5:11)*ks();

var M=MF();
if(S.drag&&S.drag.moving&&M){
var L=M.spots(S.type);
c.strokeStyle='rgba(244,236,216,0.45)';c.lineWidth=1;
L.forEach(function(s){var p=toS(s.x,s.z,v);if(p.x< -10||p.y< -10||p.x>W+10||p.y>W+10)return;c.beginPath();c.arc(p.x,p.y,2.6,0,Math.PI*2);c.stroke();});
var tg=S.drag.target;
if(tg&&tg.snapped){var tp=toS(tg.x,tg.z,v);c.strokeStyle=COL.lime;c.lineWidth=2.5;c.beginPath();c.arc(tp.x,tp.y,dotR()+5,0,Math.PI*2);c.stroke();}
}

var d=placeDots(v),r=dotR(),ck=S.ck||{outIdx:[],legIdx:[],badIdx:[],errors:[]};
var outBad=ck.errors.some(function(e){return e.code==='out';}),legBad=ck.errors.some(function(e){return e.code==='leg';});
var flag={};
if(outBad)ck.outIdx.forEach(function(i){flag[i]=true;});
if(legBad)ck.legIdx.forEach(function(i){flag[i]=true;});
(ck.badIdx||[]).forEach(function(i){flag[i]=true;});
var kit=S.o&&S.o.kit?S.o.kit:null,fill=kit&& /^#[0-9a-f]{6}$/i.test(kit.shirt||'')?kit.shirt:COL.cyan,ring=kit&& /^#[0-9a-f]{6}$/i.test(kit.accent||'')?kit.accent:COL.ink;
d.forEach(function(q){
var sel=q.i===S.sel;
if(flag[q.i]){c.strokeStyle=COL.red;c.lineWidth=3;c.beginPath();c.arc(q.x,q.y,r+4,0,Math.PI*2);c.stroke();}
c.fillStyle=sel?COL.lime:fill;c.strokeStyle=sel?COL.ink:ring;c.lineWidth=2.5;
c.beginPath();c.arc(q.x,q.y,r,0,Math.PI*2);c.fill();c.stroke();
if(sel){c.strokeStyle=COL.lime;c.lineWidth=2;c.beginPath();c.arc(q.x,q.y,r+3.5,0,Math.PI*2);c.stroke();}
});
S.disp=d;

var boxes=d.map(function(q){return{x:q.x-r,y:q.y-r,w:r*2,h:r*2};});
[kq,bq,st].forEach(function(q){boxes.push({x:q.x-small,y:q.y-small,w:small*2,h:small*2});});
var order=d.slice().sort(function(a,b){return(b.i===S.sel)-(a.i===S.sel);});
c.font='800 '+fs+'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
order.forEach(function(q){
var f=S.field[q.i],nm=S.drag&&S.drag.moving&&S.drag.i===q.i&&S.drag.target?S.drag.target.short:f.short||'';
if(!nm)return;
var w=c.measureText(nm).width+6,hh=fs+3,sel=q.i===S.sel,cl=function(x){return Math.max(2,Math.min(W-w-2,x));};
var tries=[[cl(q.x-w/2),q.y+r+2],[cl(q.x-w/2),q.y-r-2-hh],[q.x+r+3,q.y-hh/2],[q.x-r-3-w,q.y-hh/2]];
for(var k=0;k<tries.length;k++){
var bx={x:tries[k][0],y:tries[k][1],w:w,h:hh};
if(bx.x<1||bx.y<1||bx.x+w>W-1||bx.y+hh>W-1)continue;
if(!sel&&boxes.some(function(b,j){return j!==q.i&&hit(b,bx);}))continue;
boxes.push(bx);
c.fillStyle=sel?'rgba(14,18,16,0.88)':'rgba(11,23,51,0.72)';
rr(c,bx.x,bx.y,w,hh,3);c.fill();
c.fillStyle=sel?COL.lime:flag[q.i]?'#FFB3B3':COL.cream;c.textBaseline='middle';c.textAlign='center';
c.fillText(nm,bx.x+w/2,bx.y+hh/2+0.5);
break;
}
});

if(S.zoom==='close'){
c.font='800 '+(fs-1)+'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
[['KEEPER',kq],['BAT',st]].forEach(function(L){
var w2=c.measureText(L[0]).width+4,h2=fs+1,q=L[1],side=S.mir?1: -1;
var cand=[[side<0?q.x-small-3-w2:q.x+small+3,q.y-h2/2],[q.x-w2/2,q.y+small+2],[q.x-w2/2,q.y-small-2-h2]];
for(var k2=0;k2<cand.length;k2++){
var b2={x:cand[k2][0],y:cand[k2][1],w:w2,h:h2};
if(b2.x<1||b2.y<1||b2.x+w2>W-1||b2.y+h2>W-1||boxes.some(function(b){return hit(b,b2);}))continue;
boxes.push(b2);
c.fillStyle='rgba(244,236,216,0.78)';c.textBaseline='middle';c.textAlign='center';
c.fillText(L[0],b2.x+w2/2,b2.y+h2/2);
break;
}
});
}
}
function hit(a,b){return a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;}
function rr(c,x,y,w,hh,r){c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+hh-r);c.quadraticCurveTo(x+w,y+hh,x+w-r,y+hh);c.lineTo(x+r,y+hh);c.quadraticCurveTo(x,y+hh,x,y+hh-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();}
function label(c,s,x,y,anchor,col,fs){
c.font='800 '+fs+'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
c.fillStyle=col;c.textBaseline=anchor==='top'?'top':'middle';c.textAlign=anchor==='right'?'right':'center';
c.fillText(s,x,y);
}
function sideWords(c,W){
var fs=lt()?12:10.5,off=S.mir?'left':'right';
c.font='800 '+fs+'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
c.fillStyle='rgba(244,236,216,0.62)';c.textBaseline='bottom';
c.textAlign='left';c.fillText(off==='left'?'OFF SIDE':'LEG SIDE',6,W-5);
c.textAlign='right';c.fillText(off==='right'?'OFF SIDE':'LEG SIDE',W-6,W-5);
}




var WHY_NOT={rope:'Inside the rope only. He stands just in from it.',pitch:'Not on the pitch or the run-up. He stands beside it.',
bat:'Too close to the bat. He stands a step back.'};
function local(ev){var r=S.el.cv.getBoundingClientRect();return{x:ev.clientX-r.left,y:ev.clientY-r.top};}
function nearestDot(p){
var best= -1,bd=Infinity,lim=Math.max(22,dotR()+12);
(S.disp||[]).forEach(function(q){var d=Math.sqrt((q.x-p.x)*(q.x-p.x)+(q.y-p.y)*(q.y-p.y));if(d<bd){bd=d;best=q.i;}});
return bd<=lim?best: -1;
}
function onDown(ev){
if(!S.open)return;
var p=local(ev),i=nearestDot(p);
S.drag={id:ev.pointerId,i:i,sx:p.x,sy:p.y,moving:false,x:0,z:0,target:null,done:false,placeSel:i<0&&S.sel>=0};
try{S.el.cv.setPointerCapture(ev.pointerId);}catch(e){}
if(i>=0&&i!==S.sel){S.sel=i;paintMan();kick();}
ev.preventDefault();
}
function onMove(ev){
var D=S.drag;
if(!D||D.id!==ev.pointerId||D.i<0)return;
var p=local(ev);
if(!D.moving&&Math.abs(p.x-D.sx)+Math.abs(p.y-D.sy)<6)return;
D.moving=true;
var w=toW(p.x,p.y),M=MF();
var lg=M?M.legal(w.x,w.z):w;
D.x=lg.x;D.z=lg.z;
D.target=M?M.place(S.field,D.i,w.x,w.z,S.type):null;
kick();
}
function onUp(ev){
var D=S.drag;
if(!D||D.id!==ev.pointerId)return;
D.done=true;
S.drag=null;
var p=local(ev),w=toW(p.x,p.y);
if(D.i>=0&&D.moving)moveMan(D.i,w.x,w.z,true);
else if(D.i<0&&D.placeSel)moveMan(S.sel,w.x,w.z,true);
else kick();
}
function onCancel(){if(S.drag){S.drag=null;kick();}}

function moveMan(i,x,z,glide){
var M=MF();
if(!M||i<0||i>=S.field.length)return;
var p=M.place(S.field,i,x,z,S.type),list=S.field.map(function(f){return{x:f.x,z:f.z};});
list[i]={x:p.x,z:p.z};
var was=S.dirty;
S.dirty=true;

S.note=p.why?WHY_NOT[p.why]||null:null;
setField(list,glide);
sfx(p.snapped?'ui_toggle':'ui_tap');
if(!was)paintStarts();
paintSide();
}

function toSpot(id){
var M=MF(),i=S.sel;
if(!M||i<0)return;
var s=M.spot(id,S.type);
if(!s)return;
var list=S.field.map(function(f){return{x:f.x,z:f.z};}),j= -1;
S.field.forEach(function(f,k){if(k!==i&&Math.abs(f.x-s.x)<0.5&&Math.abs(f.z-s.z)<0.5)j=k;});
if(j>=0)list[j]={x:S.field[i].x,z:S.field[i].z};
list[i]={x:s.x,z:s.z};
var was=S.dirty;
S.dirty=true;S.note=null;
if(!was)paintStarts();

if(S.zoom==='close'){var vq=toS(s.x,s.z);if(vq.x<0||vq.y<0||vq.x>S.cvW||vq.y>S.cvW)setZoom('all');}
setField(list,true);
sfx('ui_toggle');
paintSide();
}


function paintSide(){paintRules();paintMan();paintFoot();}
function paintRules(){
var E=S.el,ck=S.ck;
if(!E|| !ck)return;
clear(E.chips);
(ck.chips||[]).forEach(function(x){E.chips.appendChild(h('span','mfe-chip'+(x.bad?' is-bad':''),{role:'listitem',text:x.text}));});
E.limK.hidden= !(ck.chips&&ck.chips.length);

clear(E.lim);
(ck.chips||[]).forEach(function(x,n){
if(!n)E.lim.appendChild(h('span','mfe-lim-key',{text:'LIMITS'}));
E.lim.appendChild(doc.createTextNode(' · '));
E.lim.appendChild(h('span','mfe-lim-i'+(x.bad?' is-bad':''),{text:x.short||x.text}));
});
E.lim.hidden= !(ck.chips&&ck.chips.length);
var bad=ck.errors&&ck.errors.length;
tog(E.msg,'is-bad',!!bad);
txt(E.msg,bad?ck.errors[0].text:S.note||(S.sel>=0?'Drag him, or tap where he goes. Anywhere inside the rope.':'Drag a man where you want him, or tap him and tap where he goes.'));
placeMsg();
}



function placeMsg(){
var E=S.el;
if(!E)return;
var pin= !!S.quick&&E.scr.getAttribute('data-lay')==='l',to=pin?E.pin:E.rules;
if(E.msg.parentNode!==to)to.appendChild(E.msg);
E.msg.hidden=pin&&S.sel>=0&& !(S.ck&&S.ck.errors&&S.ck.errors.length);
}
function paintMan(){
var E=S.el,M=MF();
if(!E|| !M)return;
var i=S.sel,f=i>=0?S.field[i]:null,pl=S.o&&S.o.players&&i>=0?S.o.players[i]:null;
txt(E.manK,f?(f.label.toUpperCase()+(pl?' · '+pl:'')):'');
clear(E.spots);
E.manSec.hidden= !f;
if(!f)return;
var groups={close:[],ring:[],deep:[]};
M.spots(S.type).forEach(function(s){groups[s.zone].push(s);});
var curB=null;
[['close','CLOSE'],['ring','RING'],['deep','DEEP']].forEach(function(g){
E.spots.appendChild(h('span','mfe-grp',{text:g[1],'aria-hidden':'true'}));
groups[g[0]].forEach(function(s){
var here=Math.abs(f.x-s.x)<0.05&&Math.abs(f.z-s.z)<0.05,taken= !here&&S.field.some(function(q,k){return k!==i&&Math.abs(q.x-s.x)<0.5&&Math.abs(q.z-s.z)<0.5;});
var b=h('button','mfe-spot'+(here?' is-on':'')+(taken?' is-taken':''),{type:'button','aria-pressed':here?'true':'false',text:s.short,
'aria-label':s.label+(taken?' (taken: they swap)':''),on:{click:function(){toSpot(s.id);}}});
if(here)curB=b;
E.spots.appendChild(b);
});
});

if(curB)raf(function(){try{var r=E.spots;r.scrollLeft=Math.max(0,curB.offsetLeft-r.offsetLeft-40);}catch(e){}});
strips();
}
function paintStarts(){
var E=S.el,o=S.o||{};
if(!E)return;
clear(E.starts);
var add=function(it,kind){
var on=S.base&&S.base.kind===kind&&S.base.id===it.id&& !S.dirty;
E.starts.appendChild(h('button','mfe-start'+(on?' is-on':'')+(kind==='mine'?' is-mine':''),{type:'button','aria-pressed':on?'true':'false',text:kind==='mine'?it.name:it.label,
on:{click:function(){load(kind,it.id);}}}));
};
var mine=savedNow();

if(S.quick)E.starts.appendChild(h('span','mfe-grp',{text:o.startLabel||'FIELDS','aria-hidden':'true'}));
presetsNow().forEach(function(p){add(p,'preset');});


var keeps= !!S.quick&&typeof o.onKeep==='function';
if(keeps){
E.starts.appendChild(h('span','mfe-grp',{text:'YOURS','aria-hidden':'true'}));

var onMine=S.base&&S.base.kind==='mine'&& !S.dirty&&typeof o.onDelete==='function'?mine.filter(function(x){return x.id===S.base.id;})[0]:null;
if(onMine){
E.starts.appendChild(h('button','mfe-start mfe-delq'+(S.armDel?' is-armed':''),{type:'button',text:S.armDel?'TAP AGAIN':'DELETE',
'aria-label':'Delete '+onMine.name,on:{click:function(){del();}}}));
}else{
E.starts.appendChild(h('button','mfe-start mfe-keep',{type:'button',text:'+ SAVE','aria-label':'Save this field as one of yours',on:{click:function(){quickKeep();}}}));
}
mine.forEach(function(x){add(x,'mine');});
}
if(mine.length&& !keeps){
E.starts.appendChild(h('span','mfe-grp',{text:'YOURS','aria-hidden':'true'}));
mine.forEach(function(x){add(x,'mine');});
}
strips();
}

function quickKeep(){
var o=S.o||{},M=MF();
if(!S.open|| !M||typeof o.onKeep!=='function')return;
if(!S.ck|| !S.ck.ok){S.note='Mend the field first: the umpires will not have it.';sfx('ui_back');paintSide();return;}
var lbl=null,r=null;
if(S.base&&S.base.kind==='preset'){var p0=presetsNow().filter(function(x){return x.id===S.base.id;})[0];lbl=p0?p0.label:null;}
try{r=o.onKeep({p:M.pack(S.field),label:lbl});}catch(e){report(e,'keep');r=null;}
if(!r||r.error){S.note=(r&&r.text)||'That did not save. Try again.';sfx('ui_back');paintSide();return;}
if(typeof o.reload==='function'){try{var nx=o.reload();if(nx&&Array.isArray(nx.saved))o.saved=nx.saved;}catch(e2){report(e2,'reload');}}
S.base={kind:'mine',id:r.id};
S.dirty=false;S.armDel=0;
S.note=r.same?'Already kept: '+r.name+'.':'Saved: '+r.name+'. It is in this row in every match.';
sfx('ui_confirm');
paintStarts();paintSide();
raf(function(){try{var r0=S.el&&S.el.starts,on=r0&&r0.querySelector('.is-on');if(on)r0.scrollLeft=Math.max(0,on.offsetLeft-r0.offsetLeft-90);}catch(e3){}});
}


function strips(){
var E=S.el,HS=TC.HStrip;
if(E)raf(function(){if(S.el===E)bodyMore();});
if(!E|| !HS||typeof HS.sweep!=='function')return;
raf(function(){if(S.el===E){try{HS.sweep(E.layer);}catch(e){}}});
}


function bodyMore(){
var E=S.el,b=E&&E.body;
if(!b)return;
tog(b,'is-more',b.clientHeight>0&&b.scrollHeight-b.clientHeight-b.scrollTop>2);
}
function presetsNow(){
var o=S.o||{},M=MF();

if(S.typePick&&M)return M.presets({type:S.type==='spin'?'spin':'medium',test: !!o.test,maxOut:S.rule?S.rule.maxOut:null});
return Array.isArray(o.presets)?o.presets:[];
}
function savedNow(){var o=S.o||{};return Array.isArray(o.saved)?o.saved:[];}
function load(kind,id){
var M=MF(),list=null,nm='';
if(kind==='preset'){var p=presetsNow().filter(function(x){return x.id===id;})[0];if(p){list=p.field;nm=suggest(p.label);S.note=p.line||null;}}
else{var s=savedNow().filter(function(x){return x.id===id;})[0];if(s&&M){list=M.unpack(s.p,S.type);nm=s.name;S.note=s.line||null;}}
if(!list)return;
S.base={kind:kind,id:id};
S.dirty=false;
S.armDel=0;
S.name=nm;S.el.nameIn.value=nm;
setField(list.map(function(f){return{x:f.x,z:f.z};}),true);
sfx('ui_tap');
paintStarts();paintSide();
}
function suggest(label){
var w=String(label||'FIELD').replace(/\u2019S FIELD$/,'').replace(/ (FIELD|OVERS)$/,'').replace(/^SLIP /,'');
var base=('MY '+w).slice(0,16).trim(),names=savedNow().map(function(x){return x.name;}),n=2,nm=base;
while(names.indexOf(nm)>=0&&n<9){nm=(base.slice(0,14)+' '+n).trim();n++;}
return nm;
}
function cleanName(){var M=MF();return M?M.cleanName(S.name):String(S.name||'').toUpperCase().trim();}

function paintQuickFoot(){
var E=S.el,o=S.o||{},bad= !!(S.ck&& !S.ck.ok);
E.use.disabled=bad;E.use.hidden=false;
txt(E.use,o.useLabel||'USE THIS FIELD');
tog(E.save,'btn-primary',false);tog(E.save,'btn-secondary',true);
E.save.disabled= !(o.hasLast&&typeof o.onLast==='function');
E.del.hidden=true;
txt(E.footNote,bad?'Mend the field first: the umpires will not have it.':o.note||'');
E.footNote.hidden= !E.footNote.textContent;
tog(E.footNote,'is-bad',bad);
}
function paintFoot(){
var E=S.el,o=S.o||{};
if(!E)return;
if(S.quick){paintQuickFoot();return;}

var nm=cleanName(),mine=savedNow().filter(function(x){return!x.dev;}),clash=mine.filter(function(x){return x.name===nm;})[0],full= !clash&&mine.length>=((MF()&&MF().MAX)||8);
var ok= !!(S.ck&&S.ck.ok)&& !!nm&& !full;
E.save.disabled= !ok;E.use.disabled= !ok;
E.use.hidden= !o.useLabel;
txt(E.use,o.useLabel||'SAVE AND USE');
tog(E.save,'btn-primary',!o.useLabel);tog(E.save,'btn-secondary',!!o.useLabel);
var base=S.base&&S.base.kind==='mine'?savedNow().filter(function(x){return x.id===S.base.id;})[0]:null;
E.del.hidden= !(base&&typeof o.onDelete==='function');
txt(E.del,S.armDel?'TAP AGAIN':'DELETE');
tog(E.del,'is-armed',!!S.armDel);
var MX=(MF()&&MF().MAX)||8;
var note= !nm?'A name, and it is yours to pick again.':full?'Eight fields kept. Delete one to keep another.':clash?'Saves over '+clash.name+'.':
mine.length?mine.length+' of '+MX+' kept.':'Your first. Eight can be kept.';
if(S.ck&& !S.ck.ok)note='Mend the field first: the umpires will not have it.';
txt(E.footNote,note);
tog(E.footNote,'is-bad',!!(full||(S.ck&& !S.ck.ok)));
}

function quickGo(use){
var o=S.o||{};
if(use){
if(!S.ck|| !S.ck.ok||typeof o.onApply!=='function')return;
var base=S.base?{kind:S.base.kind,id:S.base.id}:null,dirty= !!S.dirty;
if(base&&base.kind==='mine'){var sv=savedNow().filter(function(x){return x.id===base.id;})[0];base.name=sv?sv.name:null;}
try{o.onApply({field:S.field.map(function(f){return{id:f.id,x:f.x,z:f.z};}),base:base,dirty:dirty});}catch(e){report(e,'apply');}
}else{
if(!o.hasLast||typeof o.onLast!=='function')return;
try{o.onLast();}catch(e2){report(e2,'last');}
}
sfx('ui_confirm');
close(true);
}
function save(use){
var o=S.o||{},M=MF();
if(S.quick){quickGo(use);return;}
if(!M|| !S.ck|| !S.ck.ok||typeof o.onSave!=='function')return;
var nm=cleanName(),r=null;
try{r=o.onSave({name:nm,p:M.pack(S.field),field:S.field.map(function(f){return{x:f.x,z:f.z};})});}catch(e){report(e,'save');r={error:'x',text:'That did not save. Try again.'};}
if(!r||r.error){S.note=null;txt(S.el.footNote,(r&&r.text)||'That did not save.');tog(S.el.footNote,'is-bad',true);sfx('ui_back');return;}
sfx('ui_confirm');

if(typeof o.reload==='function'){try{var nx=o.reload();if(nx&&Array.isArray(nx.saved))o.saved=nx.saved;}catch(e2){report(e2,'reload');}}
S.base={kind:'mine',id:r.id};
S.dirty=false;
if(use&&typeof o.onUse==='function'){
try{o.onUse(r.id);}catch(e3){report(e3,'use');}
close(true);
return;
}
S.note=(r.replaced?'Saved over ':'Saved: ')+nm+'.';
paintStarts();paintSide();
}
function del(){
var o=S.o||{};
if(!S.base||S.base.kind!=='mine'||typeof o.onDelete!=='function')return;
if(!S.armDel){
S.armDel=now();paintFoot();if(S.quick)paintStarts();
root.setTimeout(function(){if(S.open&&S.armDel&&now()-S.armDel>2900){S.armDel=0;paintFoot();if(S.quick)paintStarts();}},3000);
return;
}
var r=null;
try{r=o.onDelete(S.base.id);}catch(e){report(e,'delete');}
S.armDel=0;
if(r&&r.error){if(S.quick){S.note=r.text||'That field would not go.';paintStarts();paintSide();}else txt(S.el.footNote,r.text||'That field would not go.');return;}
if(typeof o.reload==='function'){try{var nx=o.reload();if(nx&&Array.isArray(nx.saved))o.saved=nx.saved;}catch(e2){report(e2,'reload');}}
S.note='Deleted.';
S.base=null;S.dirty=true;
sfx('ui_back');
paintStarts();paintSide();
}


function open(o){
var M=MF();
if(!M|| !o|| !Array.isArray(o.field)||o.field.length!==9)return false;
if(S.open)close(true);
S.o=o;
S.type=o.type==='spin'?'spin':'pace';
S.typePick= !!o.typePick;
S.mir= !!o.mirror;
S.rule=o.rule||M.rule({});
S.zoom='all';S.sel= -1;S.drag=null;S.glide=null;S.note=null;S.armDel=0;S.dirty=false;
S.base=o.savedId?{kind:'mine',id:o.savedId}:o.presetId?{kind:'preset',id:o.presetId}:null;
S.name=o.name||suggest(o.presetLabel||'FIELD');
S.quick= !!o.quick;
var E=S.el=build();
if(S.quick){

E.layer.classList.add('mfe--quick');
E.foot.firstChild.hidden=true;
txt(E.save,o.lastLabel||'LAST FIELD');
E.save.setAttribute('aria-label','Repeat the last field you set');
txt(E.startK,o.startLabel||'FIELDS');


E.startSec.classList.add('mfe-sec--foot');
E.foot.insertBefore(E.startSec,E.foot.firstChild);
}
txt(E.title,o.title||'SET FIELD');

txt(E.sub,(o.sub||'')+(S.mir?(o.sub?' · ':'')+'FLIPPED FOR A LEFT\u2011HANDER':''));
E.sub.hidden= !E.sub.textContent;
E.typeSeg.hidden= !S.typePick;
setZoom('all');paintSeg(E.typeSeg,S.type);
E.nameIn.value=S.name;
S.field=named(o.field);
recheck();
(doc.getElementById('ui-root')||doc.body).appendChild(E.layer);
S.open=true;
paintStarts();paintSide();
layout();
raf(function(){if(S.el===E){E.layer.classList.add('is-in');layout();}});
root.addEventListener('resize',onResize);
try{E.title.focus({preventScroll:true});}catch(e){}
sfx('ui_open');
return true;
}
function close(silent){
if(!S.open)return;
var o=S.o||{},E=S.el;
S.open=false;
root.removeEventListener('resize',onResize);
try{if(doc.activeElement&&E.layer.contains(doc.activeElement))doc.activeElement.blur();}catch(e){}
if(E&&E.layer.parentNode)E.layer.parentNode.removeChild(E.layer);
S.el=null;S.drag=null;S.glide=null;
if(!silent)sfx('ui_back');
if(typeof o.onClose==='function'){try{o.onClose();}catch(e2){report(e2,'close');}}
S.o=null;
}
function isOpen(){return!!S.open;}
function back(){if(!S.open)return false;close();return true;}
function state(){
return S.open?{field:S.field.map(function(f){return{id:f.id,label:f.label,x:f.x,z:f.z};}),sel:S.sel,zoom:S.zoom,type:S.type,mirror:S.mir,
check:S.ck?{ok:S.ck.ok,out:S.ck.out,legBehind:S.ck.legBehind,errors:S.ck.errors.slice()}:null,name:cleanName(),base:S.base,msg:S.el?S.el.msg.textContent:'',
dirty: !!S.dirty,quick: !!S.quick}:null;
}
var debug={
select:function(i){if(!S.open)return false;S.sel=i;paintSide();kick();return true;},
drop:function(i,x,z){if(!S.open)return false;S.sel=i;moveMan(i,x,z,false);return state();},
toSpot:function(i,id){if(!S.open)return false;S.sel=i;toSpot(id);return state();},
load:function(kind,id){if(!S.open)return false;load(kind,id);return state();},
keep:function(){if(!S.open)return false;quickKeep();return state();},
del:function(){if(!S.open)return false;del();return state();},
zoom:function(z){if(!S.open)return false;setZoom(z);return true;},
name:function(s){if(!S.open)return false;S.name=s;S.el.nameIn.value=s;paintFoot();return true;},
save:function(use){if(!S.open)return false;save(!!use);return true;},

canvasPoint:function(x,z){if(!S.open)return null;var p=toS(x,z),r=S.el.cv.getBoundingClientRect();return[r.left+p.x,r.top+p.y];}
};

TC.ManagerFieldUI={open:open,close:close,isOpen:isOpen,back:back,state:state,debug:debug};
})(typeof window!=='undefined'?window:globalThis);
