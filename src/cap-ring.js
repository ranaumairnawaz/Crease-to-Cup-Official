









































(function(root){
'use strict';
var TC=root.TC=root.TC||{};


var BEATS={
test:{hand:1.6,hold:2.3,on:3.3,clap:3.4,dur:7.4},
short:{hand:0.5,hold:1.0,on:1.5,clap:1.6,dur:3.4},
intl:{hand:1.0,hold:1.7,on:2.6,clap:2.7,dur:5.6},
intlShort:{hand:0.4,hold:0.9,on:1.4,clap:1.5,dur:3.0},

memento:{hand:1.2,hold:1.9,on:2.8,clap:2.9,dur:6.2},
mementoShort:{hand:0.4,hold:0.9,on:1.4,clap:1.5,dur:3.0}
};


var RING={Test:{high:9,mid:7,low:5,potato:4},intl:{high:6,mid:5,low:4,potato:3}};



var R={Test:1.75,intl:1.7};
var GAP=60*Math.PI/180;


var FALLBACK=[
{name:'Clem Ironbark',short:'IRONBARK'},
{name:'Wally Pemberton-Hale',short:'PEMBERTON-HALE'},
{name:'Dougie Lamington',short:'LAMINGTON'},
{name:'Reg Thistlewaite',short:'THISTLEWAITE'}
];
var FALLBACK_W=[
{name:'Marjorie Ironbark',short:'IRONBARK',g:'f'},
{name:'Glenda Pemberton-Hale',short:'PEMBERTON-HALE',g:'f'},
{name:'Beryl Lamington',short:'LAMINGTON',g:'f'},
{name:'Thelma Thistlewaite',short:'THISTLEWAITE',g:'f'}
];

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function hash(s){s=String(s);var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function fmtOf(f){f=String(f||'').toUpperCase();return f==='TEST'?'Test':f==='ODI'?'ODI':'T20I';}
function upper(s){return String(s===undefined||s===null?'':s).toUpperCase();}

function beats(format,short,kind){
if(kind==='memento')return short?BEATS.mementoShort:BEATS.memento;
var t=fmtOf(format)==='Test';
return t?(short?BEATS.short:BEATS.test):(short?BEATS.intlShort:BEATS.intl);
}
function size(format,tier){
var T=fmtOf(format)==='Test'?RING.Test:RING.intl;
return T[tier]!==undefined?T[tier]:T.high;
}

function layout(n,format){
var test=fmtOf(format)==='Test',r=test?R.Test:R.intl,out={ring:[]};
n=Math.max(0,n|0);

var half=Math.PI-GAP,step=n>1?2*half/(n-1):0;
for(var i=0;i<n;i++){
var a=n>1? -half+step*i:0;
var x=Math.sin(a)*r,z=Math.cos(a)*r;
out.ring.push({x:x,z:z,yaw:Math.atan2(-x,-z)});
}

out.hero={x:0.35,z: -1.25,yaw:Math.atan2(-0.7,-0.5)};
out.presenter={x: -0.4,z: -0.8,yaw:Math.atan2(0.75,-0.2)};




out.eye={x:0.2,y:3.0,z: -7.5};
out.look={x: -0.55,y:1.05,z: -0.6};
out.eyeP={x:0.1,y:4.0,z: -10};
out.lookP={x:0.05,y:1.15,z: -0.9};


out.lens={fov:30,fovP:48,zoom:0.14,zoomP:0.2};
return out;
}





function presenter(o){
o=o||{};
var f=fmtOf(o.format),W=o.world,seed=num(o.seed,0)>>>0,avoid=o.avoid||[];
if(f!=='Test'&&o.captain&&o.captain.name){
return{name:o.captain.name,short:o.captain.short||o.captain.name,id:o.captain.id||null,look:o.captain.look||null,
age:o.captain.age,kind:'captain',player:o.captain};
}
if(W&&typeof W.list==='function'&&typeof W.player==='function'&&o.nation){
var role=String(o.role||''),bowl= /bowl|pace|spin/.test(role)&& !/all/.test(role);
var sorts= /all/.test(role)?['runs','wkts']:bowl?['wkts','runs']:['runs','wkts'];
for(var s=0;s<sorts.length;s++){
var rows=null;
try{rows=W.list({status:'retired',nation:o.nation,format:f,sort:sorts[s],limit:6}).rows||[];}catch(e){rows=[];}
rows=rows.filter(function(r){return r&&r.id&&avoid.indexOf(r.id)<0;});
if(!rows.length)continue;
var pick=rows[(seed+hash(f))%Math.min(rows.length,4)],v=null;
try{v=W.player(pick.id);}catch(e2){v=null;}
if(v&&v.name)return{name:v.name,short:v.short||v.name,id:pick.id,look:v.look||null,age:v.age,kind:'great',player:v,g:v.g||(o.female?'f':'m')};
}
}
if(o.captain&&o.captain.name){
return{name:o.captain.name,short:o.captain.short||o.captain.name,id:o.captain.id||null,look:o.captain.look||null,
age:o.captain.age,kind:'captain',player:o.captain};
}
var FB=o.female?FALLBACK_W:FALLBACK,fb=FB[(seed+hash(f))%FB.length];
return{name:fb.name,short:fb.short,id:null,look:null,age:64,kind:'stand-in',player:null,g:o.female?'f':'m'};
}

function ordinal(n){
n=typeof n==='string'?parseInt(n.replace(/[^0-9]/g,''),10):n;
if(typeof n!=='number'|| !isFinite(n)||n<1)return null;
n=Math.floor(n);
var t=n%100,u=n%10;
return n+(t>=11&&t<=13?'th':u===1?'st':u===2?'nd':u===3?'rd':'th');
}
function note(format,who){
if(!who|| !who.name)return'PRESENTED BEFORE PLAY';
return'PRESENTED BY '+upper(who.name)+(who.kind==='captain'?', CAPTAIN':'');
}

function award(o){
o=o||{};
if(o.final||o.quick)return'trophy';
var lvl=String(o.level||'');
if(lvl==='school')return'cert';
if(lvl==='franchise')return'cheque';
if(lvl==='club'||lvl==='domestic'||lvl==='A')return'medal';
if(o.tour)return'medal';
return'trophy';
}


function awardClip(kind){
if(kind==='medal')return{clip:'ms_ball_aloft',hold:null};
if(kind==='cert'||kind==='cheque')return{clip:'receive_award',hold:0.95};
return{clip:'receive_award',hold:null};
}

TC.CapRing={BEATS:BEATS,RING:RING,FALLBACK:FALLBACK,FALLBACK_W:FALLBACK_W,beats:beats,size:size,layout:layout,presenter:presenter,
note:note,ordinal:ordinal,award:award,awardClip:awardClip,fmt:fmtOf};
if(typeof module!=='undefined'&&module.exports)module.exports=TC.CapRing;
})(typeof window!=='undefined'?window:globalThis);
