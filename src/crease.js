





















(function(TC){
'use strict';
var CR=TC.Crease={};
var C=TC.Config,P=C&&C.PITCH?C.PITCH:{STRIKER_CREASE_Z:8.84,BOWLER_CREASE_Z: -8.84};




var RULE={HALF:0.035,GAP:0.15,GROUND:0.1,SOLE:0.05};
CR.RULE=RULE;





CR.STUMP={Z:8.2,AT:0.06};







CR.RUN={PAD:0.03,RUN_LEAD:1.0,DIVE_AT:0.4};

function isA(end){return end==='A'||end==='striker';}

function lineZ(end){return isA(end)?P.STRIKER_CREASE_Z:P.BOWLER_CREASE_Z;}
function dirOf(end){return isA(end)?1: -1;}
CR.lineZ=lineZ;
CR.dirOf=dirOf;

var V=null,BAT=null,SOLE=null;
function vec(){return new THREE.Vector3();}
function points(){
if(BAT)return;
var G=TC.Characters&&TC.Characters.GRIP?TC.Characters.GRIP:{toe:0.745,spot:0.5};

BAT=[[0,-G.toe,0],[0.054,-G.toe,0],[-0.054,-G.toe,0],[0,-G.toe,0.03],[0,-G.spot,0]];

SOLE=[[0.054,-0.1,0.18],[-0.054,-0.1,0.18],[0.054,-0.1,-0.085],[-0.054,-0.1,-0.085],[0,-0.1,0.18]];
V=vec();
}
function lead(obj,list,z0,dir,out){
out.s=Infinity;out.y=Infinity;out.minY=Infinity;
obj.updateWorldMatrix(true,false);
for(var i=0;i<list.length;i++){
var p=obj.localToWorld(V.set(list[i][0],list[i][1],list[i][2]));
var s=dir*(z0-p.z);
if(s<out.s){out.s=s;out.y=p.y;}
if(p.y<out.minY)out.minY=p.y;
}
return out;
}

CR.read=function(ch,end){
if(!ch|| !ch.root||typeof THREE==='undefined')return null;
points();
var z0=lineZ(end),dir=dirOf(end),r={bat:null,feet:[],lead:Infinity,ground:null};
try{ch.root.updateMatrixWorld(true);}catch(e){}
if(ch.batPivot&&ch.hasBat!==false){
var b=lead(ch.batPivot,BAT,z0,dir,{});
r.bat={s:b.s,y:b.y,ground:b.y<=RULE.GROUND};
r.lead=Math.min(r.lead,b.s);
if(r.bat.ground)r.ground=b.s;
}
var J=ch.J||{};
[J.footL,J.footR].forEach(function(f){
if(!f)return;
var o=lead(f,SOLE,z0,dir,{}),g=o.minY<=RULE.SOLE;
r.feet.push({s:o.s,y:o.minY,ground:g});
r.lead=Math.min(r.lead,o.s);
if(g)r.ground=r.ground===null?o.s:Math.min(r.ground,o.s);
});
r.out=r.lead>=RULE.HALF+RULE.GAP-1e-6;
r.in=r.ground!==null&&r.ground<= -(RULE.HALF+RULE.GAP)+1e-6;
return r;
};

CR.agrees=function(r,out){return!!r&&(out?r.out&& !r.in:r.in&& !r.out);};


CR.aim=function(m){
m= +m||0;
var a=RULE.HALF+Math.max(RULE.GAP,Math.abs(m))+CR.RUN.PAD;
return m<0? -a:a;
};


CR.shown=function(m){
m= +m||0;
var a=Math.max(RULE.GAP,Math.abs(m));
return Math.round((m<0? -a:a)*100)/100;
};



var LOG=null,PEND=[];
CR.record=function(on){LOG=on?[]:null;PEND.length=0;return!!LOG;};
CR.log=function(){return LOG?LOG.slice():null;};

CR.note=function(kind,end,ch,out,extra){if(LOG)PEND.push([kind,end,ch,out,extra]);};
CR.flush=function(){
if(!PEND.length)return;
var p=PEND.splice(0,PEND.length);
for(var i=0;i<p.length;i++)noteNow(p[i][0],p[i][1],p[i][2],p[i][3],p[i][4]);
};
function noteNow(kind,end,ch,out,extra){
if(!LOG)return null;
var r=null;
try{r=CR.read(ch,end);}catch(e){r=null;}
var n={kind:kind,end:isA(end)?'A':'B',out: !!out,ok:CR.agrees(r,out),at:Date.now()};
if(r){
n.bat=r.bat?{s:rd(r.bat.s),y:rd(r.bat.y)}:null;
n.feet=r.feet.map(function(f){return{s:rd(f.s),y:rd(f.y),g:f.ground};});
n.lead=rd(r.lead);n.ground=r.ground===null?null:rd(r.ground);n.readsOut=r.out;n.readsIn=r.in;
n.clip=ch&&ch.getClip?ch.getClip():null;n.clipT=ch&&ch.getClipTime?rd(ch.getClipTime()):null;
n.h=ch&&ch.appearance?ch.appearance.height:null;
}
if(extra)for(var k in extra)if(Object.prototype.hasOwnProperty.call(extra,k))n[k]=extra[k];
LOG.push(n);
if(LOG.length>400)LOG.shift();
return n;
}
function rd(v){return isFinite(v)?Math.round(v*1000)/1000:v;}
})(window.TC=window.TC||{});
