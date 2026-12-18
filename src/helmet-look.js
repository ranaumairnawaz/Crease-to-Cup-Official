























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var CLASSIC='helmet_classic';

var COLORS={
helmet_classic:['#1C3F94','#16326F'],
helmet_duck:['#FFD12E','#F7891E'],helmet_shark:['#7D8B98','#66727E'],helmet_melon:['#2E7A2C','#E8414E'],
helmet_cone:['#F26A1B','#D9561A'],helmet_crown:['#E3B23C','#B9871F'],helmet_teapot:['#F3EFE6','#2F5DA8'],
helmet_astro:['#F2F4F6','#D6A532'],helmet_dino:['#4F9E42','#3D8233'],

helmet_bee:['#FFC72C','#17191D'],helmet_prop:['#E8414E','#2E64D8'],helmet_viking:['#8E979F','#5E4630'],helmet_unicorn:['#F6F4F8','#D9B24C']
};

(function(){
var sw=TC.Characters&&TC.Characters.LOCKER_SWATCH;
if(sw)for(var k in sw)if(Object.prototype.hasOwnProperty.call(sw,k)&& !COLORS[k])COLORS[k]=sw[k];
})();

function coins(){return TC.Coins||null;}
function worn(){
var C=coins();
try{return C&&typeof C.equipped==='function'?C.equipped('helmet')||CLASSIC:CLASSIC;}catch(e){return CLASSIC;}
}
function novelty(id){
if(id===undefined)id=worn();
return typeof id==='string'&&id!==CLASSIC&&Object.prototype.hasOwnProperty.call(COLORS,id)?id:null;
}

function dress(a,id){
var nv=novelty(id);
if(!a||typeof a!=='object'|| !nv)return a;
var o={},k;
for(k in a)if(Object.prototype.hasOwnProperty.call(a,k))o[k]=a[k];
var hm=a.helmet&&typeof a.helmet==='object'?a.helmet:null,h={};
if(hm)for(k in hm)if(Object.prototype.hasOwnProperty.call(hm,k))h[k]=hm[k];
if(!h.pattern)h.pattern='plain';
h.novelty=nv;
o.helmet=h;
return o;
}


function stockLook(){var Ch=TC.Characters;try{return Ch?Ch.normalizeAppearance({skin:'#C8916A',hair:'short',hairColor:'#2B1E16'}):null;}catch(e){return null;}}

var OVR=null;
function useLook(look){OVR=look&&typeof look==='object'?look:null;}
function wearer(){
var G=TC.Game,look=null,kit=null,p=null;
if(OVR){var ao=null;try{ao=G&&typeof G.characterLook==='function'?G.characterLook(OVR):OVR;}catch(eO){ao=OVR;}return{look:ao,kit:{shirt:'#1E3563',trousers:'#F4ECD8',accent:'#C8F03C',helmet:'#1C3F94'}};}
try{p=TC.ProFlow&&typeof TC.ProFlow.player==='function'?TC.ProFlow.player():null;}catch(e){p=null;}
try{if(!p&&TC.Pro&&typeof TC.Pro.load==='function')p=TC.Pro.load();}catch(e1){p=null;}
if(p&&p.appearance){
look=p.appearance;
if(typeof p.age==='number'){var o={};for(var k in look)if(Object.prototype.hasOwnProperty.call(look,k))o[k]=look[k];o.age=p.age;look=o;}
try{
var ti=TC.Pro.teamInfo(p.intl&&p.intl.status==='squad'?'nat:'+p.nation:p.contracts.club.team,p);
if(ti&&ti.kit)kit=ti.kit;
}catch(e2){kit=null;}
}
if(!look){
try{
var cp=TC.Career&&typeof TC.Career.load==='function'?TC.Career.load():null;
var ct=cp&&typeof TC.Career.playerTeam==='function'?TC.Career.playerTeam(cp):null;
if(ct&&ct.players&&ct.players[0]&&ct.players[0].look){look=ct.players[0].look;kit=ct.kit||null;}
}catch(e3){look=null;}
}
var a=null;
try{a=look&&G&&typeof G.characterLook==='function'?G.characterLook(look):look;}catch(e4){a=look;}
if(!a)a=stockLook();
if(!kit)kit={shirt:'#1E3563',trousers:'#F4ECD8',accent:'#C8F03C',helmet:'#1C3F94'};
return{look:a,kit:{shirt:kit.shirt,trousers:kit.trousers,accent:kit.accent,helmet:kit.helmet,cap:kit.cap,design:kit.design,trim:kit.trim}};
}
function renderer(){
var G=TC.Game;
try{var w=G&&typeof G.world==='function'?G.world():null;return w&&w.renderer?w.renderer:null;}catch(e){return null;}
}
function dpr(){return Math.max(1,Math.min(2,root.devicePixelRatio||1));}
var FRAME={zoomOut:1.3,headroom:0.075,turnZoom:1.22,turnLift:0.04};

function card(id,o){
o=o||{};
var Ch=TC.Characters,R=renderer();
if(!Ch||typeof Ch.renderPortrait!=='function'|| !R)return'';
var w=wearer();
if(!w.look)return'';
try{
return Ch.renderPortrait(R,dress(w.look,id||CLASSIC)||w.look,{size:Math.min(512,Math.round((o.size||96)*dpr())),kit:w.kit,role:'fielder',headwear:'helmet',
zoomOut:FRAME.zoomOut,headroom:FRAME.headroom,yaw:o.yaw!==undefined?o.yaw: -0.5})||'';
}catch(e){return'';}
}
function reducedMotion(){try{return!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(e){return false;}}
function lowEnd(){try{return!!(root.document&&root.document.documentElement.classList.contains('tier-lowend'));}catch(e){return false;}}


function turn(cv,id){
var Ch=TC.Characters,R=renderer(),w=wearer(),tt=null,raf=root.requestAnimationFrame,stopped=false,t0=null,last= -1e9;
if(Ch&&typeof Ch.turntable==='function'&&R&&w.look){
try{tt=Ch.turntable(R,dress(w.look,id||CLASSIC)||w.look,{kit:w.kit,headwear:'helmet',zoomOut:FRAME.turnZoom,headroom:FRAME.turnLift});}catch(e){tt=null;}
}
if(!tt){draw(cv,id);return function(){};}
var gap=lowEnd()?1000/12:1000/20,still=reducedMotion()||typeof raf!=='function';
function stop(){if(stopped)return;stopped=true;try{tt.dispose();}catch(e){}}
if(still){tt.draw(cv,-0.5);stop();return function(){};}
function step(ts){
if(stopped)return;
if(!cv.isConnected&&t0!==null){stop();return;}
if(t0===null)t0=ts;
if(ts-last>=gap){last=ts;tt.draw(cv,-0.5+((ts-t0)/1000)*0.55);}
raf(step);
}
tt.draw(cv,-0.5);
raf(step);
return stop;
}



function still(cv,id,yaw){
var Ch=TC.Characters,R=renderer(),w=wearer(),tt=null,ok=false;
if(Ch&&typeof Ch.turntable==='function'&&R&&w.look){
try{tt=Ch.turntable(R,dress(w.look,id||CLASSIC)||w.look,{kit:w.kit,headwear:'helmet',zoomOut:FRAME.turnZoom,headroom:FRAME.turnLift});}catch(e){tt=null;}
}
if(!tt)return draw(cv,id);
try{ok=tt.draw(cv,yaw!==undefined?yaw: -0.5);}finally{tt.dispose();}
return ok||draw(cv,id);
}


function draw(cv,id){
if(!cv||typeof cv.getContext!=='function')return false;
var g=null;
try{g=cv.getContext('2d');}catch(e){g=null;}
if(!g)return false;
var c=COLORS[id]||COLORS[CLASSIC],W=cv.width,H=cv.height,cx=W/2,cy=H*0.56,r=Math.min(W,H)*0.3;
g.setTransform(1,0,0,1,0,0);
g.clearRect(0,0,W,H);
g.fillStyle=c[0];
g.beginPath();g.arc(cx,cy,r,Math.PI,0);g.lineTo(cx+r,cy+r*0.25);g.lineTo(cx-r,cy+r*0.25);g.closePath();g.fill();
g.fillStyle=c[1];
g.beginPath();g.ellipse(cx+r*0.55,cy+r*0.05,r*0.6,r*0.14,-0.1,0,Math.PI*2);g.fill();
g.strokeStyle='#B9BFC7';g.lineWidth=Math.max(1.5,r*0.07);
for(var i=0;i<3;i++){g.beginPath();g.moveTo(cx-r*0.2,cy+r*(0.32+i*0.2));g.lineTo(cx+r*0.95,cy+r*(0.32+i*0.2));g.stroke();}
return true;
}

function refresh(){var G=TC.Game;try{return G&&typeof G.rewearHelmet==='function'?G.rewearHelmet():0;}catch(e){return 0;}}

(function(){
var C=coins();
if(!C||typeof C.listen!=='function')return;
C.listen(function(e){if(e&&(e.what==='equip'||e.what==='buy'||e.what==='reload'))refresh();});
})();

TC.HelmetLook={
CLASSIC:CLASSIC,COLORS:COLORS,
worn:worn,novelty:novelty,dress:dress,wearer:wearer,useLook:useLook,
card:card,turn:turn,still:still,draw:draw,refresh:refresh
};
})(typeof window!=='undefined'?window:globalThis);
