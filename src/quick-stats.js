























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var QS=TC.QuickStats={};
var KEY='tonk.qstats.v1',DIFFS=['rookie','easy','normal','hard'];

var NOT={sixsmash:1,superover:1,lastover:1,bowlout:1,pnp:1,scenario:1,daily:1,nets:1,code:1};

function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:(d===undefined?0:d);}
function int(v){return Math.max(0,Math.floor(num(v,0)));}
function difOf(d){d=d==='medium'?'normal':d;return DIFFS.indexOf(d)>=0?d:'';}

var USE=null;
function store(s){
if(s)return s;
if(USE)return USE;
try{if(TC.Saves&&typeof TC.Saves.getItem==='function')return TC.Saves;}catch(e){}
try{return root.localStorage||null;}catch(e2){return null;}
}
function blankQ(){return{m:0,won:0,runs:0,balls:0,sixes:0,fours:0,inns:0,no:0,top:null,hs:null,six:0,ov:0,sm:0};}
function fixQ(q){
var o=blankQ();
if(!isObj(q))return o;
['m','won','runs','balls','sixes','fours','inns','no','six','ov','sm'].forEach(function(k){o[k]=int(q[k]);});
if(isObj(q.top)&&int(q.top.r)>=0)o.top={r:int(q.top.r),w:int(q.top.w),at:num(q.top.at,0)};
if(isObj(q.hs))o.hs={r:int(q.hs.r),no:q.hs.no?1:0,b:int(q.hs.b),at:num(q.hs.at,0),mode:String(q.hs.mode||'').slice(0,16)};
return o;
}
function load(s){
var st=store(s),L=null;
try{var raw=st?st.getItem(KEY):null;L=raw?JSON.parse(raw):null;}catch(e){L=null;}
var out={v:1,d:{},ds:{}};
if(!isObj(L))return out;
DIFFS.forEach(function(k){
if(isObj(L.d)&&isObj(L.d[k]))out.d[k]=fixQ(L.d[k]);
if(isObj(L.ds)&&num(L.ds[k])>0)out.ds[k]=num(L.ds[k]);
});
return out;
}
function save(L,s){var st=store(s);try{if(st){st.setItem(KEY,JSON.stringify(L));return true;}}catch(e){}return false;}


function counts(info){
if(!isObj(info)||info.simmed)return false;
var st=info.match,cfg=info.cfg||{},meta=info.meta||cfg.meta||{};
if(!isObj(st)|| !Array.isArray(st.batters)||st.mode==='nets'||st.pickedUp)return false;
if(cfg.career||cfg.ftue||cfg.full||(meta&&meta.mode==='pro'))return false;
if(meta&&meta.modes&&NOT[meta.modes])return false;

if(!st.status||st.status==='in_progress')return false;
return!!difOf(st.difficultyId);
}

function innings(st){
if(!isObj(st)|| !Array.isArray(st.batters))return null;
var hs=null,ov=0,sm=0;
st.batters.forEach(function(b){
if(b){ov=Math.max(ov,int(b.ovMax));sm=Math.max(sm,int(b.sixM));}
if(!b|| !(int(b.balls)>0||int(b.runs)>0||b.out))return;
var e={r:int(b.runs),no:b.out?0:1,b:int(b.balls)};
if(!hs||e.r>hs.r||(e.r===hs.r&&(e.no>hs.no||(e.no===hs.no&&e.b<hs.b))))hs=e;
});
var S=isObj(st.stats)?st.stats:{};
return{dif:difOf(st.difficultyId),runs:int(st.runs),wkts:int(st.wickets),balls:int(st.balls),sixes:int(S.sixes),fours:int(S.fours),
won:st.status==='won',hs:hs,ov:ov,sm:sm};
}

function feed(info,s){
if(!counts(info))return null;
var x=innings(info.match);
if(!x|| !x.dif)return null;
var L=load(s),q=L.d[x.dif]||(L.d[x.dif]=blankQ()),now=Date.now(),meta=info.meta||(info.cfg&&info.cfg.meta)||{};
q.m++;if(x.won)q.won++;
q.runs+=x.runs;q.balls+=x.balls;q.sixes+=x.sixes;q.fours+=x.fours;
q.six=Math.max(q.six,x.sixes);
q.ov=Math.max(int(q.ov),int(x.ov));q.sm=Math.max(int(q.sm),int(x.sm));
if(!q.top||x.runs>q.top.r)q.top={r:x.runs,w:x.wkts,at:now};
if(x.hs){
q.inns++;if(x.hs.no)q.no++;
var h=q.hs;
if(!h||x.hs.r>h.r||(x.hs.r===h.r&&x.hs.no>h.no))q.hs={r:x.hs.r,no:x.hs.no,b:x.hs.b,at:now,mode:String(meta.modes||'quick')};
}
if(!L.ds[x.dif])L.ds[x.dif]=now;
save(L,s);
return x;
}

function model(dif,s){
var k=difOf(dif),L=load(s),q=k?L.d[k]:null;
if(!q|| !q.m)return null;
return{m:q.m,won:q.won,runs:q.runs,balls:q.balls,sixes:q.sixes,fours:q.fours,sr:q.balls?Math.round(q.runs*10000/q.balls)/100:null,
top:q.top,hs:q.hs,six:q.six||null,ov:q.ov||null,sm:q.sm||null,sinceAt:L.ds[k]||null};
}

QS.KEY=KEY;QS.DIFFS=DIFFS;QS.difOf=difOf;
QS.counts=counts;QS.innings=innings;QS.feed=feed;QS.load=load;QS.model=model;
QS.use=function(s){USE=s||null;};


if(TC.Game&&typeof TC.Game.on==='function')TC.Game.on('match_end',function(info){try{QS.feed(info);}catch(e){}});
})(typeof window!=='undefined'?window:globalThis);
