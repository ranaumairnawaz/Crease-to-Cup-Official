


























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var FC=TC.FirstChase={};
var KEY='tonk.firstchase.v1',RATE=20/12,SALT=0x51F7C4A5;

function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function store(s){
if(s)return s;
try{if(TC.Saves&&typeof TC.Saves.getItem==='function')return TC.Saves;}catch(e){}
try{return root.localStorage||null;}catch(e2){return null;}
}
function read(s,k){try{var raw=s?s.getItem(k):null;return raw?JSON.parse(raw):null;}catch(e){return null;}}
function write(s,k,v){try{if(s)s.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}}


function plain(cfg){
if(!isObj(cfg)||cfg.mode!=='chase')return false;
if(cfg.career||cfg.full||cfg.tutorial||cfg.ftue||cfg.careerMode||cfg.resume||cfg.event)return false;
if(cfg.modes||cfg.meta)return false;
if(cfg.target!==undefined&&cfg.target!==null)return false;
return true;
}

function played(s){
var r=read(s,'tonk.records.v1');
if(isObj(r)&&(num(+r.bestScore,0)>0||num(+r.chasesWon,0)>0||num(+r.mostSixes,0)>0))return true;
var q=read(s,'tonk.qstats.v1');
if(isObj(q)&&isObj(q.d)){
for(var k in q.d)if(Object.prototype.hasOwnProperty.call(q.d,k)&&isObj(q.d[k])&&num(q.d[k].m,0)>0)return true;
}
return false;
}
function spent(s){return!!read(store(s),KEY);}
function isNew(s,facts){
s=store(s);
if(!s||spent(s))return false;
facts=facts||{};
if(facts.hasCareer||facts.returning)return false;
var ft=read(s,'tonk.ftue.v1');
if(isObj(ft)&&ft.returning)return false;
return!played(s);
}

function target(overs,seed){
var o=num(+overs,2)>0?num(+overs,2):2;
var U=TC.Util,r=U&&typeof U.makeRng==='function'?U.makeRng(((num(+seed,0)>>>0)^SALT)>>>0):Math.random;
return Math.max(6,Math.round(o*6*RATE*(1+(r()-0.5)*0.1)));
}

function take(cfg,seed,s,facts){
s=store(s);
if(!s|| !plain(cfg)||spent(s))return null;
if(!isNew(s,facts)){write(s,KEY,{at:Date.now(),skipped:'returning'});return null;}
var t=target(cfg.overs,seed);
write(s,KEY,{at:Date.now(),target:t,overs:num(+cfg.overs,2)});
return t;
}

function force(cfg,seed,s){
if(!plain(cfg))return null;
var t=target(cfg.overs,seed);
write(store(s),KEY,{at:Date.now(),target:t,overs:num(+cfg.overs,2),qa:true});
return t;
}

FC.KEY=KEY;FC.RATE=RATE;FC.SALT=SALT;
FC.plain=plain;FC.played=played;FC.isNew=isNew;FC.target=target;FC.take=take;FC.force=force;FC.spent=spent;
})(typeof window!=='undefined'?window:globalThis);
