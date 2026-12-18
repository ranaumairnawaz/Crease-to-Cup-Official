








































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var BAT={
slop:10,
commit:34,
liftMin:22,
timeMs:120,
holdMs:130,
magnet:8,
edge:24,
bottom:24,
palmMm:30
};
var BOWL={
slop:8,rise:40,padCancel:8,flickLift:22,flickMove:34,axis:1.15,
padMinH:56,padBottom:32,bottomDead:24,edgeNoSlide:16,trailMs:220,trailMax:8
};
var STREAK={w:6,len:80,ms:220,alpha:0.7};

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function mmToDp(mm){return num(mm,0)*160/25.4;}
function dist(a,b){var dx=b.x-a.x,dy=b.y-a.y;return Math.sqrt(dx*dx+dy*dy);}

function angleOf(dx,dy){return Math.atan2(dx,-dy)*180/Math.PI;}
function magnet(deg,within){
var w=num(within,BAT.magnet);
return Math.abs(deg)<=w?0:deg;
}
function isPalm(c,mm){
if(!c)return false;
var lim=mmToDp(num(mm,BAT.palmMm)),w=num(c.width,0),h=num(c.height,0);
return Math.max(w,h)>lim;
}

function deadZone(x,y,o){
o=o||{};
var w=num(o.w,Infinity),h=num(o.h,Infinity),edge=num(o.edge,BAT.edge),bot=num(o.bottom,BAT.bottom)+Math.max(0,num(o.insetBottom,0));
if(x<edge||x>w-edge)return'edge';
if(y>h-bot)return'bottom';
return null;
}

function classify(samples,o){
o=o||{};
var out={kind:'pending',phi:null,dist:0,t0:null,by:null};
if(!samples|| !samples.length)return out;
var slop=num(o.slop,BAT.slop),commit=num(o.commit,BAT.commit),liftMin=num(o.liftMin,BAT.liftMin);
var timeMs=num(o.timeMs,BAT.timeMs),mg=num(o.magnet,BAT.magnet);
var s0=samples[0],t0=num(s0.t,0),far=0,past= -1,at= -1,i;
out.t0=t0;
for(i=1;i<samples.length;i++){
var d=dist(s0,samples[i]);
if(d>far)far=d;
if(past<0&&d>=slop)past=i;
if(d>=commit){at=i;break;}
}
out.dist=Math.round(far*10)/10;
var now=num(o.now,samples[samples.length-1].t);
if(at>=0)out.by='travel';
else if(o.up)out.by='lift';
else if(now-t0>=timeMs)out.by='time';
else return out;
if(at<0)at=samples.length-1;
if(out.by!=='travel'&&far<liftMin){out.kind='tap';return out;}


var from=past>=0&&past<at&&dist(samples[past],samples[at])>=slop?samples[past]:s0,to=samples[at];
if(dist(from,to)<0.5){

var fi=1,fd=0;
for(i=1;i<samples.length;i++){var dd=dist(s0,samples[i]);if(dd>fd){fd=dd;fi=i;}}
from=s0;to=samples[fi];
}
out.kind='swipe';
out.phi=Math.round(magnet(angleOf(to.x-from.x,to.y-from.y),mg)*10)/10;
return out;
}


function streak(parent,x,y,phi,o){
var doc=root.document;
if(!doc|| !parent)return null;
o=o||{};
var el=doc.createElement('span');
el.className='tc-swipe-streak';
el.setAttribute('aria-hidden','true');
var len=num(o.len,STREAK.len),w=num(o.w,STREAK.w);
el.style.width=w+'px';
el.style.height=len+'px';
el.style.left=(x-w/2)+'px';
el.style.top=(y-len/2)+'px';
el.style.transform='rotate('+num(phi,0)+'deg)';
parent.appendChild(el);
var ms=num(o.ms,STREAK.ms);
try{el.getBoundingClientRect();}catch(e){}
el.classList.add('is-fading');
el.style.transitionDuration=ms+'ms';
setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},ms+60);
return el;
}



function padSlides(far,dead){return!dead&&num(far,0)>=BOWL.slop;}

function padLift(g){
g=g||{};
if(g.dead==='bottom')return'ignore';
var far=num(g.far,0),still=far<BOWL.slop,armed=g.armed!==false;
if(still)return armed?'tap':'cold';
if(g.dead)return'ignore';
var rise=num(g.y0,0)-num(g.y,0),padTop=num(g.padTop,-Infinity);
if(num(g.y,0)>padTop-BOWL.padCancel)return'cancel';
if(rise<BOWL.rise)return'aim';
return armed?'runin':'cold';
}

function flick(dx,dy,up){
var ax=Math.abs(num(dx,0)),ay=Math.abs(num(dy,0)),d=Math.sqrt(ax*ax+ay*ay);
if(d<(up?BOWL.flickLift:BOWL.flickMove))return false;
return Math.max(ax,ay)>=BOWL.axis*Math.min(ax,ay);
}

TC.Swipe={
BAT:BAT,BOWL:BOWL,STREAK:STREAK,
mmToDp:mmToDp,dist:dist,angleOf:angleOf,magnet:magnet,isPalm:isPalm,deadZone:deadZone,
classify:classify,streak:streak,padLift:padLift,padSlides:padSlides,flick:flick
};
})(typeof window!=='undefined'?window:globalThis);
