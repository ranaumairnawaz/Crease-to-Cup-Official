











































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var EPOCH='1.0.0';
var MARK='tonk.fresh.v1';
var TESTER='tonk.fresh.tester.v1';

var WHY={
backup:'That backup is from a test version of the game. Version 1.0.0 started everyone from the beginning, so backups from the test versions can\'t be loaded. Anything you paid for is still yours.',
cloud:'That save is from a test version of the game. Version 1.0.0 started everyone from the beginning, so saves from the test versions can\'t be loaded. Anything you paid for is still yours.'
};
var PREFIXES=['tonk.','tonk-','tonk_'];
var K_ENT='tonk.store.v1.e',K_MIRROR='tonk.store.v1.m',K_MAIN='tonk.store.v1',K_LEGACY='tonk.ent.v1';
var KEEP=[K_ENT,K_LEGACY,'tonk.origin.v1'];
var DBS=['tonk-saves','tonk-archive','tonk-logos'];
var DB_KEEP=['tonk-cache'];
var RESTORE_MS=4000;
TC.FRESH_EPOCH=EPOCH;

function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function parse(s){if(typeof s!=='string'|| !s)return null;try{return JSON.parse(s);}catch(e){return null;}}
function parseVer(v){
var m= /^\s*v?(\d+)\.(\d+)(?:\.(\d+))?/.exec(String(v==null?'':v));
return m?[+m[1],+m[2],m[3]? +m[3]:0]:null;
}
function cmpVer(a,b){
var x=parseVer(a),y=parseVer(b);
if(!x|| !y)return x?1:y? -1:0;
for(var i=0;i<3;i++)if(x[i]!==y[i])return x[i]<y[i]? -1:1;
return 0;
}
function reached(version,epoch){return!!parseVer(version)&&cmpVer(version,epoch||EPOCH)>=0;}
function owned(k){
if(typeof k!=='string')return false;
for(var i=0;i<PREFIXES.length;i++)if(k.indexOf(PREFIXES[i])===0)return true;
return false;
}
function kept(k){return k===MARK||k===TESTER||KEEP.indexOf(k)>=0;}

function fnv(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=(h+((h<<1)+(h<<4)+(h<<7)+(h<<8)+(h<<24)))>>>0;}return('0000000'+h.toString(16)).slice(-8);}
function openRec(text){
var r=parse(text);
if(!isObj(r)||r.v!==1||typeof r.d!=='string'||r.sum!==fnv(r.d))return null;
var d=parse(r.d);
return isObj(d)?d:null;
}

function create(o){
o=o||{};
var S={state:'idle',why:null,version:null,wiped:false,removed:[],kept:[],dbs:[],ent:null,restore:null,mark:null,markBack:false};
var later=o.setTimeout||function(fn,ms){return root.setTimeout?root.setTimeout(fn,ms):null;};
function now(){return typeof o.now==='function'?o.now():Date.now();}
function ls(){if(o.ls!==undefined)return o.ls;try{return root.localStorage||null;}catch(e){return null;}}
function ss(){if(o.ss!==undefined)return o.ss;try{return root.sessionStorage||null;}catch(e){return null;}}
function idb(){if(o.idb!==undefined)return o.idb;try{return root.indexedDB||null;}catch(e){return null;}}
function version(){
if(o.version!==undefined)return typeof o.version==='function'?o.version():o.version;
var v=null;
try{var N=root.TonkNative;if(N&&typeof N.appVersion==='function')v=N.appVersion();}catch(e){v=null;}
return typeof v==='string'&&v?v:(TC.VERSION||null);
}
function get(store,k){try{return store?store.getItem(k):null;}catch(e){return null;}}
function readMark(){var m=parse(get(ls(),MARK));return isObj(m)?m:null;}
function marked(){var m=readMark();return!!m&&typeof m.epoch==='string'&&cmpVer(m.epoch,EPOCH)>=0;}

function nat(){
var N=o.native!==undefined?o.native:null;
if(o.native===undefined){try{N=root.TonkNative||null;}catch(e){N=null;}}
return N&&typeof N.freshMark==='function'&&typeof N.setFreshMark==='function'?N:null;
}
function appMark(){var N=nat();try{var v=N?N.freshMark():'';return typeof v==='string'&&reached(v,EPOCH)?v:'';}catch(e){return'';}}
function appKeep(){var N=nat();if(!N||appMark())return;try{N.setFreshMark(EPOCH);}catch(e){}}


function due(){
if(o.auto)return{due:false,why:'automation'};
var L=ls();
if(!L)return{due:false,why:'no storage'};
var v=version();
S.version=v;
if(!reached(v))return{due:false,why:'before the epoch'};
if(marked()){appKeep();return{due:false,why:'done before'};}

if(appMark()){
var m={v:1,epoch:EPOCH,at:now(),app:v||null,removed:0,dbs:[],back:1};
try{L.setItem(MARK,JSON.stringify(m));}catch(e){}
S.mark=m;
S.markBack=true;
return{due:false,why:'done before'};
}
return{due:true,why:'epoch'};
}


function entUnion(L){
var ent={full:false,manager:false,founders:false,src:{}},any=false;
var add=function(e){
if(!isObj(e))return;
['full','manager','founders'].forEach(function(k){
if(e[k]===true){ent[k]=true;any=true;if(isObj(e.src)&&typeof e.src[k]==='string'&& !ent.src[k])ent.src[k]=e.src[k].slice(0,20);}
});
};
add(openRec(get(L,K_ENT)));
[K_MIRROR,K_MAIN].forEach(function(k){var d=openRec(get(L,k));if(d)add(d.ent);});
return any?ent:null;
}

function finish(done){
var m={v:1,epoch:EPOCH,at:now(),app:S.version||null,removed:S.removed.length,dbs:S.dbs.slice(),tester:tester()};
try{ls().setItem(MARK,JSON.stringify(m));}catch(e){}
appKeep();
S.mark=m;
S.state='done';
if(typeof o.onDone==='function'){try{o.onDone(status());}catch(e2){}}
if(typeof done==='function'){try{done(status());}catch(e3){}}
}


function run(done){
var d=due();
S.why=d.why;
if(!d.due){S.state='off';return status();}
S.state='running';
S.wiped=true;
var L=ls(),keys=[],i;

var ent=entUnion(L);
S.ent=ent?{full:ent.full,manager:ent.manager,founders:ent.founders}:null;
try{for(i=0;i<L.length;i++){var k=L.key(i);if(typeof k==='string')keys.push(k);}}catch(e){}
keys.forEach(function(k){
if(kept(k)&&k!==MARK){S.kept.push(k);return;}
try{L.removeItem(k);S.removed.push(k);}catch(e){}
});

if(S.removed.length&& !get(L,TESTER)){
try{L.setItem(TESTER,JSON.stringify({v:1,at:now(),app:S.version||null,seen:false}));}catch(eT){}
}
if(ent){
var body=JSON.stringify(ent);
try{L.setItem(K_ENT,JSON.stringify({v:1,seq:0,sum:fnv(body),d:body}));if(S.kept.indexOf(K_ENT)<0)S.kept.push(K_ENT);}catch(e2){}
}
try{var Ss=ss();if(Ss&&typeof Ss.clear==='function')Ss.clear();}catch(e3){}

var I=idb(),names=DBS.slice(),left=0,closed=false;
var settle=function(){if(closed)return;if(--left<=0){closed=true;finish(done);}};
var drop=function(name){
if(S.dbs.indexOf(name)>=0)return;
S.dbs.push(name);
left++;
var rq=null;
try{rq=I.deleteDatabase(name);}catch(e){rq=null;}
if(!rq){later(settle,0);return;}
rq.onsuccess=settle;
rq.onerror=settle;

};
if(!I||typeof I.deleteDatabase!=='function'){finish(done);return status();}
left++;
names.forEach(drop);
if(typeof I.databases==='function'){
var p=null;
try{p=I.databases();}catch(e4){p=null;}
if(p&&typeof p.then==='function'){
p.then(function(list){
(Array.isArray(list)?list:[]).forEach(function(db){
var n=db&&db.name;
if(typeof n==='string'&& /^tonk/i.test(n)&&DB_KEEP.indexOf(n)<0)drop(n);
});
settle();
},settle);
return status();
}
}
settle();
return status();
}


function restoreSoon(){
if(!S.wiped)return;
var go=function(){
later(function(){
var St=TC.Store;
if(!St||typeof St.restore!=='function')return;
S.restore='asked';
var p=null;
try{p=St.restore();}catch(e){p=null;}
if(p&&typeof p.then==='function')p.then(function(r){S.restore=r||null;},function(){S.restore={ok:false,error:'failed'};});
},RESTORE_MS);
};
var doc=root.document;
if(doc&&doc.readyState!=='complete'&&root.addEventListener)root.addEventListener('load',go);
else go();
}

function guard(){return S.wiped||S.markBack||marked();}
function testerRec(){var t=parse(get(ls(),TESTER));return isObj(t)&&t.v===1?t:null;}
function tester(){return!!testerRec();}

function notice(done){
var fin=false,finish=function(){if(fin)return;fin=true;if(typeof done==='function'){try{done();}catch(e){}}};
var t=testerRec(),M=TC.Main&&TC.Main.savesScreen;
if(!t||t.seen|| !M||typeof M.show!=='function'){finish();return false;}
var seen=function(){t.seen=true;try{ls().setItem(TESTER,JSON.stringify(t));}catch(e){}};
M.show({kicker:'VERSION 1.0.0',title:'THANK YOU FOR TESTING',
body:['You played Matchday Cricket before it came out. Thank you.',
'Version 1.0.0 starts everyone from the beginning, so your test careers, coins and records are gone.',
'Anything you paid for is still yours.',
'Your title screen now says EARLY TESTER.'],
buttons:[{label:'START PLAYING',kind:'primary',id:'start',onTap:function(){seen();M.close();finish();}}]});
return true;
}
function status(){
return{state:S.state,why:S.why,version:S.version,wiped:S.wiped,removed:S.removed.slice(),kept:S.kept.slice(),
dbs:S.dbs.slice(),ent:S.ent,restore:S.restore,mark:S.mark||readMark(),markBack: !!S.markBack};
}
return{
EPOCH:EPOCH,MARK:MARK,PREFIXES:PREFIXES.slice(),KEEP:KEEP.slice(),DBS:DBS.slice(),DB_KEEP:DB_KEEP.slice(),
owned:owned,kept:kept,reached:reached,cmpVer:cmpVer,parseVer:parseVer,
due:due,run:run,restoreSoon:restoreSoon,status:status,
guard:guard,tester:tester,notice:notice,TESTER:TESTER,WHY:WHY,
wipedNow:function(){return S.wiped;},
stamp:function(){return guard()?EPOCH:null;},
stampOk:function(s){return!guard()||(typeof s==='string'&&reached(s,EPOCH));}
};
}


var inNode=typeof process!=='undefined'&& !!process&& !!process.versions&& !!process.versions.node;
var auto=false,test=null;
try{auto= !!(root.navigator&&root.navigator.webdriver);}catch(e){auto=false;}
try{test=auto&&isObj(root.TC_FRESH_TEST)?root.TC_FRESH_TEST:null;}catch(e2){test=null;}
var opts={auto:auto&& !test};
if(test&&typeof test.version==='string')opts.version=test.version;
var FS=create(opts);
FS._create=create;
TC.FreshStart=FS;
if(!inNode&&root.document){
FS.run();
FS.restoreSoon();
}
})(typeof window!=='undefined'?window:globalThis);
