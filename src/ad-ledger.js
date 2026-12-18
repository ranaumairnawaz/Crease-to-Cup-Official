



































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

function rc(key,d){var R=TC.Remote;return R&&typeof R.get==='function'?R.get(key,d):d;}
var HOUR_CAP=rc('ads_inter_hour_cap',0);
var KEY='tonk.adledger.v1',KEEP=40,CARDS=24,HOUR=60*60*1000;
var CARD={drinks_break:1,postmatch_ad_card:1},SHOWN={drinks_ad:1,postmatch_ad:1},FAIL={drinks_ad_fail:1,postmatch_ad_fail:1};
var LIFE0=['cards','inter','miss','offers','ready','starts','rew','granted'];

function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function num(v,d){v=Number(v);return isFinite(v)?v:d;}
function zero(){var o={};for(var i=0;i<LIFE0.length;i++)o[LIFE0[i]]=0;return o;}
function median(a){
if(!a.length)return-1;
var s=a.slice().sort(function(x,y){return x-y;}),m=Math.floor(s.length/2);
return s.length%2?s[m]:(s[m-1]+s[m])/2;
}

function gapsOf(ts){var g=[];for(var i=1;i<ts.length;i++){var d=ts[i]-ts[i-1];if(d>=0)g.push(Math.round(d/1000));}return g;}

function create(opts){
opts=opts||{};
var clock=typeof opts.now==='function'?opts.now:function(){return Date.now();};
var cap=opts.hourCap!==undefined?opts.hourCap:HOUR_CAP;
cap=Math.max(0,Math.floor(num(cap,0)));
var P={v:1,life:zero(),t:[],c:[]};
var S={t0:clock(),n:zero(),t:[]};

function storage(){
if(opts.storage!==undefined)return opts.storage;
try{return root.localStorage||null;}catch(e){return null;}
}
function load(){
var ls=storage(),raw=null,d=null;
try{raw=ls?ls.getItem(KEY):null;}catch(e){raw=null;}
try{d=raw?JSON.parse(raw):null;}catch(e){d=null;}
if(!isObj(d))return;
if(isObj(d.life))for(var i=0;i<LIFE0.length;i++)P.life[LIFE0[i]]=Math.max(0,Math.min(1e7,Math.floor(num(d.life[LIFE0[i]],0))));
if(Array.isArray(d.t)){
for(var j=0;j<d.t.length&&P.t.length<KEEP;j++){
var x=d.t[j];
if(Array.isArray(x)&&num(x[0],0)>0&&(x[1]==='i'||x[1]==='r'))P.t.push([num(x[0],0),x[1]]);
}
}
if(Array.isArray(d.c))for(var k=0;k<d.c.length&&P.c.length<CARDS;k++)if(num(d.c[k],0)>0)P.c.push(num(d.c[k],0));
}
function save(){var ls=storage();try{if(ls)ls.setItem(KEY,JSON.stringify(P));}catch(e){}}
load();

function add(k){P.life[k]=(P.life[k]|0)+1;S.n[k]=(S.n[k]|0)+1;}
function played(kind){
var t=clock();
P.t.push([t,kind]);
if(P.t.length>KEEP)P.t.splice(0,P.t.length-KEEP);
S.t.push(t);
if(S.t.length>200)S.t.splice(0,S.t.length-200);
}


function note(name,p){
p=isObj(p)?p:{};
if(name==='session_begin'){S={t0:clock(),n:zero(),t:[]};return;}
if(CARD[name]){
add('cards');
P.c.push(clock());
if(P.c.length>CARDS)P.c.splice(0,P.c.length-CARDS);
}else if(SHOWN[name]){add('inter');played('i');}
else if(FAIL[name])add('miss');
else if(name==='ad_offer_view'){add('offers');if(p.ready===true||p.ready===1)add('ready');}
else if(name==='ad_start')add('starts');
else if(name==='ad_result'){
var r=String(p.result||'');
if(r==='rewarded'||r==='skipped'){add('rew');played('r');}
if(p.granted===true||p.granted===1)add('granted');
}else return;
save();
}

function interWithin(ms,now){
var t=now!==undefined?num(now,clock()):clock(),n=0;
for(var i=0;i<P.c.length;i++){var d=t-P.c[i];if(d>=0&&d<ms)n++;}
return n;
}
function capped(now){return cap>0&&interWithin(HOUR,now)>=cap;}
function optIn(n){return n.ready>0?Math.round(Math.min(n.starts,n.ready)*100/n.ready): -1;}

function session(){
var g=gapsOf(S.t),secs=Math.max(0,Math.round((clock()-S.t0)/1000));
var o={};
for(var i=0;i<LIFE0.length;i++)o[LIFE0[i]]=S.n[LIFE0[i]]|0;
o.secs=secs;
o.opt_in=optIn(S.n);
o.gap_med_s=g.length?Math.round(median(g)): -1;
o.gap_min_s=g.length?Math.min.apply(null,g): -1;
o.per_hr=secs>=60?Math.round((S.t.length*3600/secs)*10): -1;
return o;
}
function life(){
var ts=[];
for(var i=0;i<P.t.length;i++)ts.push(P.t[i][0]);
var g=gapsOf(ts),o={};
for(var j=0;j<LIFE0.length;j++)o[LIFE0[j]]=P.life[LIFE0[j]]|0;
o.opt_in=optIn(P.life);
o.gap_med_s=g.length?Math.round(median(g)): -1;
o.gap_min_s=g.length?Math.min.apply(null,g): -1;
return o;
}

return{
note:note,capped:capped,interWithin:interWithin,session:session,life:life,
cap:function(){return cap;},
_reset:function(){P={v:1,life:zero(),t:[],c:[]};S={t0:clock(),n:zero(),t:[]};save();}
};
}

var L=create({});
var AdLedger={
HOUR_CAP:HOUR_CAP,KEY:KEY,KEEP:KEEP,
note:function(n,p){return L.note(n,p);},
capped:function(now){return L.capped(now);},
interWithin:function(ms,now){return L.interWithin(ms,now);},
session:function(){return L.session();},
life:function(){return L.life();},
cap:function(){return L.cap();},
create:create,
median:median,
_engine:L,
_reset:function(){L._reset();}
};
TC.AdLedger=AdLedger;

try{if(TC.Analytics&&typeof TC.Analytics.tap==='function')TC.Analytics.tap(function(n,p){L.note(n,p);});}catch(e){}
})(typeof window!=='undefined'?window:globalThis);
