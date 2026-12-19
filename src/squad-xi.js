(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var KEY='ctc.squadxi.v1';

function isObj(o){return!!o&&typeof o==='object'&&!Array.isArray(o);}
function clone(x){
if(x===null||x===undefined||typeof x!=='object')return x;
try{return JSON.parse(JSON.stringify(x));}catch(e){
if(Array.isArray(x))return x.map(function(item){return isObj(item)?Object.assign({},item):item;});
try{return Object.assign({},x);}catch(e2){return x;}
}
}
function normName(s){return String(s||'').toLowerCase().replace(/['’-]/g,'').replace(/\s+/g,' ').trim();}
function upper(s){return String(s===null||s===undefined?'':s).toUpperCase();}
function shortOf(name){
var p=String(name||'').trim().split(/\s+/);
return (p[p.length-1]||name||'').toUpperCase();
}
function storageOf(){
try{if(root.localStorage)return root.localStorage;}catch(e){}
try{if(TC.Saves&&typeof TC.Saves.getItem==='function')return TC.Saves;}catch(e2){}
return null;
}
function storeGet(){
try{
var st=storageOf();
var s=st?st.getItem(KEY):null;
var o=s?JSON.parse(s):null;
return isObj(o)&&isObj(o.teams)?o:{v:1,teams:{}};
}catch(e){return{v:1,teams:{}};}
}
function storeSet(o){
try{
var st=storageOf();
if(!st)return false;
st.setItem(KEY,JSON.stringify({v:1,teams:o.teams||{}}));
return true;
}catch(e){return false;}
}
function hash(s){
var h=2166136261>>>0;
for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
return h>>>0;
}
function keyString(id){
if(!id)return'';
if(typeof id==='object')return String(id.ref||id.id||'').trim();
return String(id).trim();
}
function normKey(id){
var s=keyString(id).toUpperCase();
if(!s)return'';
var isW=false;
if(s.indexOf('W:')===0){isW=true;s=s.slice(2);}
if(s.indexOf('PS:')===0)s=s.slice(3);
if(s.indexOf('NAT:')===0)s=s.slice(4);
if(isW){
if(/^[A-Z]{3}$/.test(s))return s+'-W';
if(/^[A-Z]{3}-W$/.test(s))return s;
if(/^H100-/.test(s))return s.replace(/^H100-/,'H100W-');
if(/^H100W-/.test(s))return s;
return'W:'+s;
}
return s;
}
function isFemaleTeamId(id){
var raw=keyString(id).toUpperCase();
if(/^W:/.test(raw)||/:F$/.test(raw))return true;
var k=normKey(raw);
return /-W$/.test(k)||/^H100W-/.test(k)||/^W:/.test(k);
}
function resolvePlaySide(id){
var PS=TC.PlaySides;
if(!PS||!id)return null;
try{
if(typeof PS.isGreat==='function'&&PS.isGreat(id)&&typeof PS.greatsTeam==='function'){
var gt=PS.greatsTeam(id);
if(gt&&Array.isArray(gt.players)&&gt.players.length)return gt;
}
if(typeof PS.isHundred==='function'&&PS.isHundred(id)&&typeof PS.hundredTeam==='function'){
var ht=PS.hundredTeam(id);
if(ht&&Array.isArray(ht.players)&&ht.players.length)return ht;
}
if(typeof PS.isLeagueTeam==='function'&&PS.isLeagueTeam(id)&&typeof PS.leagueTeam==='function'){
var lt=PS.leagueTeam(id);
if(lt&&Array.isArray(lt.players)&&lt.players.length)return lt;
}
}catch(e){}
return null;
}
function rawTeam(idOrRef){
var D=TC.Data;
if(!idOrRef)return null;
if(typeof idOrRef==='object'&&Array.isArray(idOrRef.players))return idOrRef;
var raw=String(idOrRef).trim();
if(!raw)return null;
var k=normKey(raw);
var psDirect=resolvePlaySide(k);
if(psDirect)return psDirect;
var isRef=/^(w:|ps:|nat:|tpl:|lg:|dom:|club:|sch:)/i.test(raw);
var bare=raw.replace(/^w:/i,'').replace(/^ps:/i,'').replace(/^nat:/i,'');
var psBare=resolvePlaySide(bare);
if(psBare)return psBare;
if(D&&typeof D.getTeam==='function'){
var want=(isRef&&k.indexOf(':')>=0)?'':k;
if(want){
var t=D.getTeam(want);
if(t&&Array.isArray(t.players)&&t.players.length){
var tid=normKey(t.id||'');
if(tid===want)return t;
}
}
}
if(TC.QPMatch&&typeof TC.QPMatch._rawTeam==='function'){
var qt=TC.QPMatch._rawTeam(raw,'T20');
if(qt&&Array.isArray(qt.players)&&qt.players.length)return qt;
}
if(D&&typeof D.getTeam==='function'&&k&&k.indexOf(':')<0){
var ft=D.getTeam(k);
if(ft&&Array.isArray(ft.players)&&ft.players.length){
if(normKey(ft.id||'')===k)return ft;
}
}
return null;
}
function batScore(p){
var b=p&&p.ratings&&p.ratings.bat;
if(!b)return 50;
return Math.round(((b.timing||50)+(b.power||50)+(b.placement||50)+(b.vsPace||50)+(b.vsSpin||50))/5);
}
function bowlScore(p){
var b=p&&p.ratings&&p.ratings.bowl;
if(!b)return 30;
return Math.round(((b.accuracy||30)+(b.pace||30)+(b.movement||30)+(b.variation||30))/4);
}
function roleCode(p,isKeeper){
if(isKeeper||p&&p.keeper||p&&p.role==='keeper')return'WK';
var r=String((p&&p.role)||'').toLowerCase();
var bl=bowlScore(p),bt=batScore(p);
if(r==='allrounder'||(p&&p.bowl&&bt>=62&&bl>=56))return'AR';
if(r==='bowler'||(p&&p.bowl&&bl>=58&&bt<64))return'BOWL';
return'BAT';
}
function roleLabel(p,isKeeper){
var c=roleCode(p,isKeeper);
if(c==='WK')return'WK-BAT';
if(c==='AR')return'ALL-ROUNDER';
if(c==='BOWL'){
var st=String((p&&p.bowl)||'').toLowerCase();
if(st==='offspin'||st==='legspin'||st==='spin')return'SPIN BOWL';
if(st==='seam'||st==='medium')return'SEAM BOWL';
return'PACE BOWL';
}
return'BATTER';
}
function realPool(women){
var R=TC.RealData;
if(!R)return[];
var src=women?(typeof R.women==='function'&&R.women()?R.women().nations:null):R.nations;
if(!src)return[];
var D=TC.Data,out=[],seen={};
Object.keys(src).forEach(function(code){
var nat=src[code];
if(!nat||!Array.isArray(nat.players))return;
nat.players.forEach(function(x){
var nm=normName(x.name);
if(!nm||seen[nm])return;
seen[nm]=true;
var pl=null;
try{pl=D&&typeof D.realPlayer==='function'?D.realPlayer(x):null;}catch(e){pl=null;}
if(!pl)return;
if(x.ratings&&!pl.ratings)pl.ratings=clone(x.ratings);
if(x.role&&!pl.role)pl.role=x.role;
if(x.bowl&&!pl.bowl)pl.bowl=x.bowl;
if(x.bowlType&&!pl.bowlType)pl.bowlType=x.bowlType;
if(x.keeper)pl.keeper=true;
if(x.star)pl.star=true;
if(women)pl.g='f';
pl._nation=code;
out.push(pl);
});
});
return out;
}
var GLOBAL_CACHE={m:null,f:null};
function getGlobalPool(women){
var key=women?'f':'m';
if(GLOBAL_CACHE[key])return GLOBAL_CACHE[key];
var list=realPool(women);
// Sort by overall strength (best stars first)
list.sort(function(a,b){
var oa=Math.max(batScore(a),bowlScore(a))+Math.min(batScore(a),bowlScore(a))*0.25;
var ob=Math.max(batScore(b),bowlScore(b))+Math.min(batScore(b),bowlScore(b))*0.25;
return ob-oa;
});
GLOBAL_CACHE[key]=list;
return list;
}
function findRealByName(name,women){
var target=normName(name);
var pool=getGlobalPool(women);
for(var i=0;i<pool.length;i++)if(normName(pool[i].name)===target)return pool[i];
return null;
}
function findRealById(id,women){
var s=String(id||'');
var pool=getGlobalPool(women);
for(var i=0;i<pool.length;i++)if(String(pool[i].id||'')===s)return pool[i];
return null;
}
var LEAGUE_HOME={
IPL:'IND',
PSL:'PAK',
HUNDRED:'ENG',
BBL:'AUS',
SA20:'RSA',
CPL:'WIN',
ILT20:'UAE'
};
function nationOfTeam(id){
var k=normKey(id);
if(/^[A-Z]{3}(-W)?$/.test(k))return k.replace(/-W$/,'');
var gr=/^GR-([A-Z]{3})$/.exec(k);
if(gr)return gr[1];
var lg=/^LG-([A-Z0-9]+)-/.exec(k);
if(lg&&LEAGUE_HOME[lg[1]])return LEAGUE_HOME[lg[1]];
if(/^H100W?-/.test(k))return'ENG';
return null;
}
function buildPool(idOrRef,baseObj,storeObj){
var raw=baseObj||rawTeam(idOrRef);
if(!raw||!Array.isArray(raw.players))return[];
var reqKey=normKey(idOrRef);
var baseKey=normKey(raw.ref||raw.id||idOrRef);
var k=reqKey||baseKey;
var women=!!raw.women||isFemaleTeamId(idOrRef)||isFemaleTeamId(raw.ref||raw.id);
var pool=[],seen={};
function pushPlayer(p,tag){
if(!p||!p.name)return;
var nm=normName(p.name);
if(!nm||seen[nm])return;
seen[nm]=true;
var c=clone(p);
if(tag&&!c._poolTag)c._poolTag=tag;
if(!c.id)c.id='px-'+k.toLowerCase()+'-'+(hash(c.name)&0xfffff).toString(16);
pool.push(c);
}
// 1. Base team players (always first so default 11 stays intact; enrich missing ratings from RealData)
raw.players.forEach(function(p){
var enrich=clone(p);
if(!enrich.ratings){
var match=findRealByName(p.name,women);
if(match){
if(match.ratings)enrich.ratings=clone(match.ratings);
if(match.role&&!enrich.role)enrich.role=match.role;
if(match.bowl&&!enrich.bowl)enrich.bowl=match.bowl;
if(match.bowlType&&!enrich.bowlType)enrich.bowlType=match.bowlType;
if(match.star)enrich.star=true;
}
}
pushPlayer(enrich,'SQUAD');
});

// 2. RealData extra format players for national teams (T20/ODI/TEST + full nation pool)
var R=TC.RealData;
var natCode=raw.nation||nationOfTeam(k)||nationOfTeam(baseKey);
var natData=R?(women?(typeof R.women==='function'&&R.women()?R.women().nations:null):R.nations):null;
var D=TC.Data;
if(natCode&&natData&&natData[natCode]&&Array.isArray(natData[natCode].players)){
natData[natCode].players.forEach(function(x){
if(pool.length>=26)return;
var np=null;
try{np=D&&typeof D.realPlayer==='function'?D.realPlayer(x):null;}catch(e){np=null;}
if(np){
if(x.ratings)np.ratings=clone(x.ratings);
if(x.role)np.role=x.role;
if(x.bowl)np.bowl=x.bowl;
if(x.bowlType)np.bowlType=x.bowlType;
if(x.keeper)np.keeper=true;
if(x.star)np.star=true;
if(women)np.g='f';
pushPlayer(np,natCode+' POOL');
}
});
}

// 3. For Franchise Leagues, ensure deep 18-20 player pool with top international & domestic T20 reserves
var isLg=/^LG-/.test(k)||/^H100/.test(k)||/^(W:)?(TPL|LG):/.test(k)||/^LG-/.test(baseKey)||/^H100/.test(baseKey);
var isGreats=/^GR-/.test(k)||/^GR-/.test(baseKey);
if(isLg&&pool.length<18){
var gPool=getGlobalPool(women);
var seed=hash(k);
var start=seed%Math.max(1,gPool.length-40);
if(natCode&&natData&&natData[natCode]){
for(var h=0;h<gPool.length&&pool.length<16;h++){
if(gPool[h]._nation===natCode)pushPlayer(gPool[h],'RESERVE');
}
}
for(var gi=0;gi<gPool.length&&pool.length<18;gi++){
var gp=gPool[(start+gi*7)%gPool.length];
if(gp)pushPlayer(gp,'T20 POOL');
}
}
// 4. For All-Time Greats / World XI, ensure deep legends pool (up to 22)
if(isGreats&&pool.length<22){
var gPool2=getGlobalPool(women);
for(var gr=0;gr<gPool2.length&&pool.length<22;gr++){
var gx=gPool2[gr];
if(gx)pushPlayer(gx,'ALL-STAR');
}
}
// 5. Append any user-drafted extra players saved for this team
var allTeams=(storeObj&&isObj(storeObj.teams)?storeObj:storeGet()).teams;
var st=allTeams[k]||(baseKey&&allTeams[baseKey])||null;
if(st&&Array.isArray(st.drafted)){
st.drafted.forEach(function(dp){
if(!dp)return;
if(typeof dp==='string'){
var found=findRealByName(dp,women)||findRealById(dp,women);
if(found)pushPlayer(found,'DRAFTED');
}else if(isObj(dp)&&dp.name){
pushPlayer(dp,'DRAFTED');
}
});
}
return pool;
}

function defaultState(pool,baseTeam){
var xi=[];
var n=Math.min(11,pool.length);
for(var i=0;i<n;i++)xi.push(normName(pool[i].name));
var cap=(baseTeam&&typeof baseTeam.captain==='number'&&baseTeam.captain>=0&&baseTeam.captain<n)?xi[baseTeam.captain]:xi[0]||'';
var wk=(baseTeam&&typeof baseTeam.keeper==='number'&&baseTeam.keeper>=0&&baseTeam.keeper<n)?xi[baseTeam.keeper]:'';
if(!wk){
for(var j=0;j<n;j++)if(pool[j].keeper||pool[j].role==='keeper'){wk=xi[j];break;}
if(!wk&&xi.length)wk=xi[Math.min(4,xi.length-1)];
}
return{xi:xi,captain:cap,keeper:wk,drafted:[]};
}

function getSaved(id){
var k=normKey(id);
var o=storeGet().teams[k];
return isObj(o)&&Array.isArray(o.xi)&&o.xi.length===11?o:null;
}
function isCustom(id){return!!getSaved(id);}

function saveSelection(id,data){
var k=normKey(id);
if(!k||!data||!Array.isArray(data.xi))return false;
var xi=[],seen={};
data.xi.forEach(function(nm){
var n=normName(nm);
if(n&&!seen[n]&&xi.length<11){seen[n]=true;xi.push(n);}
});
if(xi.length<11)return false;
var o=storeGet();
o.teams[k]={
xi:xi,
captain:normName(data.captain)||xi[0],
keeper:normName(data.keeper)||xi[Math.min(4,xi.length-1)],
drafted:Array.isArray(data.drafted)?data.drafted.filter(function(dp){return typeof dp==='string'?!!dp.trim():(isObj(dp)&&!!dp.name);}).slice(0,24):[]
};
return storeSet(o);
}
function resetTeam(id){
var k=normKey(id);
if(!k)return true;
var o=storeGet();
if(o.teams[k]){delete o.teams[k];storeSet(o);}
return true;
}

function applyTeam(teamOrId,baseOverride){
var base=baseOverride||rawTeam(teamOrId);
if(!base||!Array.isArray(base.players)||base.players.length<11)return base;
var cands=[
typeof teamOrId==='string'?teamOrId:(teamOrId&&teamOrId.ref?teamOrId.ref:''),
base.ref||'',
base.id||'',
(teamOrId&&typeof teamOrId==='object'&&teamOrId.id)?teamOrId.id:''
];
var saved=null,hitKey='';
for(var ci=0;ci<cands.length;ci++){
var ck=normKey(cands[ci]);
if(!ck)continue;
var sv=getSaved(ck);
if(sv){saved=sv;hitKey=ck;break;}
}
if(!saved)return base;
var pool=buildPool(hitKey,base);
var byName={};
pool.forEach(function(p){byName[normName(p.name)]=p;});
var picked=[];
var used={};
saved.xi.forEach(function(nm){
var key=normName(nm);
if(byName[key]&&!used[key]){
used[key]=true;
picked.push(clone(byName[key]));
}
});
// Backfill if any player was missing
for(var i=0;i<pool.length&&picked.length<11;i++){
var pn=normName(pool[i].name);
if(!used[pn]){used[pn]=true;picked.push(clone(pool[i]));}
}
if(picked.length<11)return base;
var capIdx=0,wkIdx=-1;
var capKey=normName(saved.captain),wkKey=normName(saved.keeper);
picked.forEach(function(p,idx){
p.captain=false;p.keeper=false;
var pn=normName(p.name);
if(pn===capKey)capIdx=idx;
if(pn===wkKey)wkIdx=idx;
});
if(wkIdx<0){
for(var w=0;w<picked.length;w++)if(picked[w].role==='keeper'){wkIdx=w;break;}
if(wkIdx<0)wkIdx=Math.min(4,picked.length-1);
}
picked[capIdx].captain=true;
picked[wkIdx].keeper=true;
var out={};
Object.keys(base).forEach(function(k){out[k]=base[k];});
out.players=picked;
out.captain=capIdx;
out.keeper=wkIdx;
out._customXI=true;
return out;
}

function autoBestXI(pool){
if(!Array.isArray(pool)||!pool.length)return{xi:[],captain:'',keeper:''};
var scoreOf=function(p){
var bt=batScore(p),bl=bowlScore(p);
return Math.max(bt,bl)+Math.min(bt,bl)*0.22;
};
var sorted=pool.slice().sort(function(a,b){return scoreOf(b)-scoreOf(a);});
var wk=sorted.find(function(p){return p.keeper||p.role==='keeper';})||null;
var picked=[];
var used={};
function take(p){
var nm=normName(p.name);
if(used[nm]||picked.length>=11)return false;
used[nm]=true;picked.push(p);return true;
}
// 1. Ensure 1 wicketkeeper
if(wk)take(wk);
// 2. Ensure at least 4 genuine bowlers/all-rounders
var bowlers=sorted.filter(function(p){return roleCode(p,false)==='BOWL'||roleCode(p,false)==='AR';});
for(var b=0;b<bowlers.length&&picked.length<5;b++)take(bowlers[b]);
// 3. Fill with best remaining batters / all-rounders / bowlers
for(var i=0;i<sorted.length&&picked.length<11;i++)take(sorted[i]);
// 4. Sort realistic batting order: BAT/WK top, AR middle, BOWL tail
picked.sort(function(a,b){
var ra=roleCode(a,a===wk),rb=roleCode(b,b===wk);
var rank=function(r){return r==='BAT'?0:r==='WK'?1:r==='AR'?2:3;};
if(rank(ra)!==rank(rb))return rank(ra)-rank(rb);
return batScore(b)-batScore(a);
});
var cap=picked.reduce(function(best,p){return batScore(p)>batScore(best)?p:best;},picked[0]);
var wkPick=wk&&picked.indexOf(wk)>=0?wk:(picked.find(function(p){return p.role==='keeper';})||picked[Math.min(4,picked.length-1)]);
return{
xi:picked.map(function(p){return normName(p.name);}),
captain:normName(cap.name),
keeper:normName(wkPick.name)
};
}

/* ==================== DOM HELPERS ==================== */
function h(tag,cls,attrs,kids){
var el=document.createElement(tag);
if(cls)el.className=cls;
if(attrs){
Object.keys(attrs).forEach(function(k){
var v=attrs[k];
if(v===null||v===undefined||v===false)return;
if(k==='text')el.textContent=String(v);
else if(k==='html')el.innerHTML=String(v);
else if(v===true)el.setAttribute(k,'');
else el.setAttribute(k,String(v));
});
}
if(kids!==undefined&&kids!==null){
(Array.isArray(kids)?kids:[kids]).forEach(function(c){
if(c===null||c===undefined||c===false)return;
el.appendChild(typeof c==='string'||typeof c==='number'?document.createTextNode(String(c)):c);
});
}
return el;
}
function teamBadgeEl(id,size){
var sz=size||34;
var k=normKey(id);
var t=rawTeam(id);
var PS=TC.PlaySides;
if(PS&&typeof PS.teamMeta==='function'&&typeof PS.isLeagueTeam==='function'&&typeof PS.isHundred==='function'&&(PS.isLeagueTeam(k)||PS.isHundred(k))){
var tm=PS.teamMeta(k);
if(tm){
var sh=(tm.kit&&tm.kit.shirt)||'#1E3563',ac=(tm.kit&&tm.kit.accent)||'#1BA887';
return h('span','rcxi-badge',{style:'width:'+sz+'px;height:'+Math.round(sz*0.72)+'px;background:'+sh+';border-color:'+ac+';font-size:'+Math.max(8,Math.round(sz*0.3))+'px'},String(tm.abbr||tm.code||'').replace(/ W$/,'').slice(0,4));
}
}
var nat=t&&(t.nation||(/^[A-Z]{3}(-W)?$/.test(k)?k.replace(/-W$/,''):null));
if(nat&&TC.Flags&&typeof TC.Flags.el==='function'&&(!TC.Flags.has||TC.Flags.has(nat))){
try{var fl=TC.Flags.el(nat,{w:sz,h:Math.round(sz*0.67),rounded:2});fl.classList.add('rcxi-flag');return fl;}catch(e){}
}
var kit=(t&&t.kit)||{};
var code=String((t&&(t.abbr||t.id))||k).replace(/^GR-/,'').replace(/^W:/,'').slice(0,4);
return h('span','rcxi-badge',{style:'width:'+sz+'px;height:'+Math.round(sz*0.72)+'px;background:'+(kit.shirt||'#23262B')+';border-color:'+(kit.accent||'#1BA887')+';font-size:'+Math.max(8,Math.round(sz*0.28))+'px'},code);
}
function toast(msg){
try{if(TC.ModesUI&&typeof TC.ModesUI.toast==='function'){TC.ModesUI.toast(msg);return;}}catch(e){}
try{if(TC.UI&&typeof TC.UI.toast==='function'){TC.UI.toast(msg);return;}}catch(e2){}
}
function sfx(name){try{if(TC.Audio&&typeof TC.Audio.play==='function'&&(!TC.Audio.has||TC.Audio.has(name)))TC.Audio.play(name,{});}catch(e){}}

/* ==================== OVERLAY HOST ==================== */
var ACTIVE_OVERLAY=null;
var ACTIVE_KEY=null;
function closeOverlay(){
if(ACTIVE_KEY){
try{document.removeEventListener('keydown',ACTIVE_KEY,true);}catch(e){}
ACTIVE_KEY=null;
}
if(ACTIVE_OVERLAY&&ACTIVE_OVERLAY.parentNode){
ACTIVE_OVERLAY.parentNode.removeChild(ACTIVE_OVERLAY);
}
ACTIVE_OVERLAY=null;
}
function mountOverlay(node){
closeOverlay();
var wrap=h('div','rcxi-wrap',{role:'dialog','aria-modal':'true'});
var scrim=h('div','rcxi-scrim');
scrim.addEventListener('click',closeOverlay);
wrap.appendChild(scrim);
wrap.appendChild(node);
var host=document.getElementById('ui-root')||document.body;
host.appendChild(wrap);
ACTIVE_OVERLAY=wrap;
ACTIVE_KEY=function(ev){
if(ev&&ev.key==='Escape'){
ev.stopPropagation();
closeOverlay();
}
};
try{document.addEventListener('keydown',ACTIVE_KEY,true);}catch(e){}
return wrap;
}

/* ==================== PLAYING XI PICKER ==================== */
function openEditor(opts){
opts=opts||{};
var sides=Array.isArray(opts.teams)&&opts.teams.length?opts.teams.slice():[{id:opts.teamId,label:opts.label||'YOUR TEAM'}];
var activeSide=0;
var draftOpen=false;
var roleFilter='ALL';
var searchQ='';
var draftQ='';
var swapIdx=null; // selected XI row index for quick swap

var states={};
function loadSideState(s){
if(states[s.id])return states[s.id];
var base=rawTeam(s.id);
if(!base)return null;
var pool=buildPool(s.id,base);
var saved=getSaved(s.id);
var def=defaultState(pool,base);
var st={
id:s.id,
label:s.label||base.name,
base:base,
name:base.name||s.id,
women:!!base.women||isFemaleTeamId(s.id),
pool:pool,
xi:saved?saved.xi.slice():def.xi.slice(),
captain:saved?saved.captain:def.captain,
keeper:saved?saved.keeper:def.keeper,
drafted:saved&&Array.isArray(saved.drafted)?saved.drafted.slice():[],
dirty:false
};
// Ensure all XI entries are normalized, unique, and exist in pool
var byName={},seenXi={};
pool.forEach(function(p){byName[normName(p.name)]=p;});
st.xi=st.xi.map(normName).filter(function(nm){
if(!nm||seenXi[nm]||!byName[nm])return false;
seenXi[nm]=true;
return true;
});
for(var i=0;i<pool.length&&st.xi.length<11;i++){
var pn=normName(pool[i].name);
if(pn&&!seenXi[pn]){seenXi[pn]=true;st.xi.push(pn);}
}
st.captain=normName(st.captain);
st.keeper=normName(st.keeper);
if(st.xi.indexOf(st.captain)<0&&st.xi.length)st.captain=st.xi[0];
if(st.xi.indexOf(st.keeper)<0&&st.xi.length)st.keeper=st.xi[Math.min(4,st.xi.length-1)];
states[s.id]=st;
return st;
}

var card=h('div','rcxi-modal');
function playerMap(st){
var m={};
st.pool.forEach(function(p){m[normName(p.name)]=p;});
return m;
}
function renderError(titleText,msg){
card.innerHTML='';
var cb=h('button','rcxi-x',{type:'button','aria-label':'Close'},'\u2715');
cb.addEventListener('click',closeOverlay);
card.appendChild(h('div','rcxi-head',null,[h('div','rcxi-title',{text:titleText||'SQUAD ERROR'}),cb]));
card.appendChild(h('div','rcxi-err',null,[h('p',null,{text:msg||'Could not load this team squad. Please try again.'})]));
}
function render(){
try{
renderInner();
}catch(err){
try{if(root.console&&root.console.error)root.console.error('[SquadXI]',err);}catch(e){}
renderError('SQUAD UNAVAILABLE','Something went wrong while updating this squad. Please close and reopen this team.');
}
}
function renderInner(){
var s=sides[activeSide];
var st=loadSideState(s);
card.innerHTML='';
if(!st){
renderError('TEAM NOT FOUND','This team squad could not be resolved.');
return;
}
var pMap=playerMap(st);
var xiSet={};
st.xi.forEach(function(nm){xiSet[nm]=true;});

// Counts for balance readout
var cBat=0,cAR=0,cBowl=0,cWK=0;
st.xi.forEach(function(nm){
var p=pMap[nm];if(!p)return;
var rc=roleCode(p,nm===normName(st.keeper));
if(rc==='WK')cWK++;else if(rc==='AR')cAR++;else if(rc==='BOWL')cBowl++;else cBat++;
});
var capP=pMap[normName(st.captain)];

// Header
var closeBtn=h('button','rcxi-x',{type:'button','aria-label':'Close'},'\u2715');
closeBtn.addEventListener('click',closeOverlay);
var sideTabs=null;
if(sides.length>1){
sideTabs=h('div','rcxi-sidetabs',null,sides.map(function(sd,idx){
var b=h('button','rcxi-stab'+(idx===activeSide?' is-on':''),{type:'button'},[
teamBadgeEl(sd.id,22),
h('span',null,{text:sd.label||sd.id})
]);
b.addEventListener('click',function(){activeSide=idx;swapIdx=null;draftOpen=false;sfx('ui_tap');render();});
return b;
}));
}
var head=h('div','rcxi-head',null,[
h('div','rcxi-head-l',null,[
teamBadgeEl(st.id,38),
h('div','rcxi-head-txt',null,[
h('span','rcxi-eyebrow',{text:st.label+(st.women?' \u00b7 WOMEN\'S':'')+' \u00b7 PLAYING XI & SQUAD POOL'}),
h('h2','rcxi-title',{text:upper(st.name)})
])
]),
sideTabs,
closeBtn
]);

// Summary / Toolbar
var summaryBar=h('div','rcxi-bar',null,[
h('div','rcxi-counts',{text:st.xi.length+'/11 XI \u00b7 BAT '+cBat+' \u00b7 AR '+cAR+' \u00b7 BOWL '+cBowl+' \u00b7 WK '+cWK+(capP?' \u00b7 C: '+shortOf(capP.name):'')}),
h('div','rcxi-tools',null,[
(function(){
var b=h('button','rcxi-tbtn',{type:'button'},'AUTO BEST XI');
b.addEventListener('click',function(){
var auto=autoBestXI(st.pool);
st.xi=auto.xi;st.captain=auto.captain;st.keeper=auto.keeper;st.dirty=true;swapIdx=null;sfx('ui_tap');render();
});
return b;
})(),
(function(){
var b=h('button','rcxi-tbtn'+(draftOpen?' is-on':''),{type:'button'},draftOpen?'BACK TO POOL':'+ DRAFT STAR');
b.addEventListener('click',function(){draftOpen=!draftOpen;sfx('ui_tap');render();});
return b;
})(),
(function(){
var b=h('button','rcxi-tbtn rcxi-tbtn--ghost',{type:'button'},'RESET');
b.addEventListener('click',function(){
resetTeam(st.id);
delete states[s.id];
sfx('ui_back');
toast(st.name+' reset to default squad');
render();
});
return b;
})()
])
]);

// Columns
var xiCol=h('section','rcxi-col rcxi-col--xi');
var xiHint=h('small',null,{text:swapIdx!==null?'TAP BENCH PLAYER TO SWAP #'+(swapIdx+1):'TAP C / WK OR \u2191\u2193 TO ORDER'});
xiCol.appendChild(h('div','rcxi-col-h',null,[
h('span',null,{text:'PLAYING XI (BATTING ORDER 1\u201311)'}),
xiHint
]));
var xiList=h('div','rcxi-list');
var countsEl=summaryBar.querySelector?summaryBar.querySelector('.rcxi-counts'):summaryBar.firstChild;
var footNoteEl=null;
var poolHintEl=null;
function syncXiRows(){
var capKey=normName(st.captain),wkKey=normName(st.keeper);
var cBat2=0,cAR2=0,cBowl2=0,cWK2=0;
var rows=xiList.children;
for(var i=0;i<rows.length;i++){
var row=rows[i];
row.setAttribute('data-xi-idx',String(i));
var nm=row.getAttribute('data-xi-name')||'';
var p=pMap[nm];if(!p)continue;
var isCap=nm===capKey;
var isWK=nm===wkKey;
var rc=roleCode(p,isWK);
if(rc==='WK')cWK2++;else if(rc==='AR')cAR2++;else if(rc==='BOWL')cBowl2++;else cBat2++;
row.className='rcxi-row rcxi-row--xi'+(swapIdx===i?' is-swap':'');
var ordEl=row.children[0];
if(ordEl)ordEl.textContent=String(i+1);
var roleEl=row.children[1];
if(roleEl){roleEl.className='rcxi-role rcxi-role--'+rc.toLowerCase();roleEl.textContent=rc;}
var infoEl=row.children[2];
if(infoEl&&infoEl.children[1])infoEl.children[1].textContent=roleLabel(p,isWK)+' \u00b7 BAT '+batScore(p)+' / BWL '+bowlScore(p);
var actsEl=row.children[3];
if(actsEl){
var cB=actsEl.children[0],wB=actsEl.children[1],uB=actsEl.children[2],dB=actsEl.children[3],sB=actsEl.children[4];
if(cB)cB.className='rcxi-tag'+(isCap?' is-cap':'');
if(wB)wB.className='rcxi-tag'+(isWK?' is-wk':'');
if(uB){uB.disabled=i===0;if(i===0)uB.setAttribute('disabled','');else uB.removeAttribute('disabled');}
if(dB){var last=i===rows.length-1;dB.disabled=last;if(last)dB.setAttribute('disabled','');else dB.removeAttribute('disabled');}
if(sB){sB.className='rcxi-swapbtn'+(swapIdx===i?' is-on':'');sB.textContent=swapIdx===i?'CANCEL':'SWAP';}
}
}
var cp=pMap[capKey];
if(countsEl)countsEl.textContent=st.xi.length+'/11 XI \u00b7 BAT '+cBat2+' \u00b7 AR '+cAR2+' \u00b7 BOWL '+cBowl2+' \u00b7 WK '+cWK2+(cp?' \u00b7 C: '+shortOf(cp.name):'');
xiHint.textContent=swapIdx!==null?'TAP BENCH PLAYER TO SWAP #'+(swapIdx+1):'TAP C / WK OR \u2191\u2193 TO ORDER';
if(poolHintEl)poolHintEl.textContent=swapIdx!==null?'PICK A PLAYER FOR #'+(swapIdx+1):'TAP + SWAP TO BRING INTO XI';
if(footNoteEl)footNoteEl.textContent=cWK2===0?'Tip: Consider selecting at least 1 Wicketkeeper.':(cBowl2+cAR2)<4?'Tip: Add bowlers or all-rounders for balanced overs.':'Saved automatically across Quick Match and Tournaments.';
}
function moveXi(fromIdx,delta,triggerBtn){
try{
var toIdx=fromIdx+delta;
if(fromIdx<0||fromIdx>=st.xi.length||toIdx<0||toIdx>=st.xi.length)return;
if(!st.xi[fromIdx]||!st.xi[toIdx])return;
var tmp=st.xi[fromIdx];
st.xi[fromIdx]=st.xi[toIdx];
st.xi[toIdx]=tmp;
if(swapIdx===fromIdx)swapIdx=toIdx;
else if(swapIdx===toIdx)swapIdx=fromIdx;
st.dirty=true;
var rows=xiList.children;
var rowA=rows[fromIdx],rowB=rows[toIdx];
if(rowA&&rowB){
if(delta<0)xiList.insertBefore(rowA,rowB);
else xiList.insertBefore(rowB,rowA);
syncXiRows();
if(typeof refreshBenchLabels==='function')refreshBenchLabels();
if(triggerBtn&&triggerBtn.disabled&&typeof triggerBtn.blur==='function'){
try{triggerBtn.blur();}catch(eB){}
}
}else{
var sc=xiList.scrollTop||0;
render();
var nextList=card.querySelector?card.querySelector('.rcxi-col--xi .rcxi-list'):null;
if(nextList)nextList.scrollTop=sc;
}
sfx('ui_tap');
}catch(err){
try{if(root.console&&root.console.error)root.console.error('[SquadXI.move]',err);}catch(e){}
render();
}
}
function rowIndexOf(el){
var n=el;
while(n&&n!==xiList){
if(n.hasAttribute&&n.hasAttribute('data-xi-idx')){
var v=parseInt(n.getAttribute('data-xi-idx'),10);
return isFinite(v)?v:-1;
}
n=n.parentNode;
}
return -1;
}
xiList.addEventListener('click',function(ev){
var t=ev.target;
if(!t||t.nodeType!==1)return;
var b=t;
while(b&&b!==xiList&&b.tagName!=='BUTTON')b=b.parentNode;
if(!b||b===xiList||b.disabled)return;
var act=b.getAttribute('data-xi-act');
if(!act)return;
ev.stopPropagation();
var idx=rowIndexOf(b);
if(idx<0||idx>=st.xi.length)return;
var nm=st.xi[idx];
if(act==='cap'){st.captain=nm;st.dirty=true;sfx('ui_tap');syncXiRows();}
else if(act==='wk'){st.keeper=nm;st.dirty=true;sfx('ui_tap');syncXiRows();}
else if(act==='up'){moveXi(idx,-1,b);}
else if(act==='dn'){moveXi(idx,1,b);}
else if(act==='swap'){
swapIdx=swapIdx===idx?null:idx;
sfx('ui_tap');
syncXiRows();
if(typeof refreshBenchLabels==='function')refreshBenchLabels();
}
});
st.xi.forEach(function(nm,idx){
var p=pMap[nm];if(!p)return;
var isCap=nm===normName(st.captain);
var isWK=nm===normName(st.keeper);
var rc=roleCode(p,isWK);
var row=h('div','rcxi-row rcxi-row--xi'+(swapIdx===idx?' is-swap':''),{'data-xi-idx':String(idx),'data-xi-name':nm});

var ord=h('span','rcxi-ord num',{text:String(idx+1)});
var info=h('div','rcxi-pinfo',null,[
h('b','rcxi-pname',{text:p.name}),
h('span','rcxi-pmeta',{text:roleLabel(p,isWK)+' \u00b7 BAT '+batScore(p)+' / BWL '+bowlScore(p)})
]);

var acts=h('div','rcxi-acts');
var cBtn=h('button','rcxi-tag'+(isCap?' is-cap':''),{type:'button',title:'Set Captain','data-xi-act':'cap'},'C');
var wBtn=h('button','rcxi-tag'+(isWK?' is-wk':''),{type:'button',title:'Set Wicketkeeper','data-xi-act':'wk'},'WK');
var upBtn=h('button','rcxi-mv',{type:'button',disabled:idx===0,title:'Move up','data-xi-act':'up','aria-label':'Move '+p.name+' up'},'\u2191');
var dnBtn=h('button','rcxi-mv',{type:'button',disabled:idx===st.xi.length-1,title:'Move down','data-xi-act':'dn','aria-label':'Move '+p.name+' down'},'\u2193');
var swBtn=h('button','rcxi-swapbtn'+(swapIdx===idx?' is-on':''),{type:'button',title:'Select slot to swap','data-xi-act':'swap'},swapIdx===idx?'CANCEL':'SWAP');

[cBtn,wBtn,upBtn,dnBtn,swBtn].forEach(function(b){acts.appendChild(b);});
row.appendChild(ord);
row.appendChild(h('span','rcxi-role rcxi-role--'+rc.toLowerCase(),{text:rc}));
row.appendChild(info);
row.appendChild(acts);
xiList.appendChild(row);
});
xiCol.appendChild(xiList);

// Right Column: Squad Pool OR Global Draft Browser
var refreshBenchLabels=null;
var poolCol=h('section','rcxi-col rcxi-col--pool');
if(draftOpen){
poolCol.appendChild(h('div','rcxi-col-h',null,[
h('span',null,{text:'DRAFT ANY PLAYER INTO '+upper(st.name)+' POOL'}),
h('small',null,{text:'INTERNATIONAL \u00b7 FRANCHISE \u00b7 LEGENDS'})
]));
var dSearch=h('input','rcxi-search',{type:'search',value:draftQ,placeholder:'Search any player by name or nation\u2026',autocomplete:'off'});
dSearch.addEventListener('input',function(){draftQ=dSearch.value;paintDraftList();});
poolCol.appendChild(dSearch);
var dList=h('div','rcxi-list');
var paintDraftList=function(){
dList.innerHTML='';
var q=normName(draftQ);
var global=getGlobalPool(st.women);
var hits=global.filter(function(gp){
if(pMap[normName(gp.name)])return false;
if(!q)return true;
return normName(gp.name+' '+(gp._nation||'')).indexOf(q)>=0;
}).slice(0,45);
if(!hits.length){
dList.appendChild(h('div','rcxi-empty',{text:'No matching players outside this squad pool.'}));
return;
}
hits.forEach(function(gp){
var rc=roleCode(gp,false);
var row=h('div','rcxi-row rcxi-row--pool');
var info=h('div','rcxi-pinfo',null,[
h('b','rcxi-pname',{text:gp.name}),
h('span','rcxi-pmeta',{text:(gp._nation?gp._nation+' \u00b7 ':'')+roleLabel(gp,false)+' \u00b7 BAT '+batScore(gp)+' / BWL '+bowlScore(gp)})
]);
var addB=h('button','rcxi-addbtn',{type:'button'},'+ DRAFT');
addB.addEventListener('click',function(){
var dp=clone(gp);dp._poolTag='DRAFTED';
st.pool.push(dp);
st.drafted.push(gp.name);
st.dirty=true;
sfx('ui_tap');
toast(gp.name+' added to '+st.name+' pool');
render();
});
row.appendChild(h('span','rcxi-role rcxi-role--'+rc.toLowerCase(),{text:rc}));
row.appendChild(info);
row.appendChild(addB);
dList.appendChild(row);
});
};
paintDraftList();
poolCol.appendChild(dList);
}else{
var bench=st.pool.filter(function(p){return!xiSet[normName(p.name)];});
poolHintEl=h('small',null,{text:swapIdx!==null?'PICK A PLAYER FOR #'+(swapIdx+1):'TAP + SWAP TO BRING INTO XI'});
poolCol.appendChild(h('div','rcxi-col-h',null,[
h('span',null,{text:'SQUAD POOL / BENCH ('+bench.length+')'}),
poolHintEl
]));
var fBar=h('div','rcxi-filters');
['ALL','BAT','WK','AR','BOWL'].forEach(function(f){
var fb=h('button','rcxi-fbtn'+(roleFilter===f?' is-on':''),{type:'button'},f);
fb.addEventListener('click',function(){roleFilter=f;sfx('ui_tap');render();});
fBar.appendChild(fb);
});
var pSearch=h('input','rcxi-search',{type:'search',value:searchQ,placeholder:'Filter bench pool\u2026',autocomplete:'off'});
pSearch.addEventListener('input',function(){searchQ=pSearch.value;paintBench();});
poolCol.appendChild(h('div','rcxi-pctrl',null,[fBar,pSearch]));

var bList=h('div','rcxi-list');
refreshBenchLabels=function(){
var btns=bList.children;
var txt=swapIdx!==null?'IN FOR #'+(swapIdx+1):'SWAP IN';
for(var i=0;i<btns.length;i++){
var r=btns[i];
var ab=r&&r.children&&r.children[2];
if(ab&&ab.tagName==='BUTTON')ab.textContent=txt;
}
};
var paintBench=function(){
bList.innerHTML='';
var q=normName(searchQ);
var shown=bench.filter(function(p){
var rc=roleCode(p,false);
if(roleFilter!=='ALL'&&rc!==roleFilter)return false;
if(q&&normName(p.name+' '+(p._poolTag||'')).indexOf(q)<0)return false;
return true;
});
if(!shown.length){
bList.appendChild(h('div','rcxi-empty',{text:'No bench players match this filter. Try "+ DRAFT STAR" to add anyone.'}));
return;
}
shown.forEach(function(p){
var nm=normName(p.name),rc=roleCode(p,false);
var row=h('div','rcxi-row rcxi-row--pool');
var info=h('div','rcxi-pinfo',null,[
h('b','rcxi-pname',{text:p.name}),
h('span','rcxi-pmeta',{text:(p._poolTag?p._poolTag+' \u00b7 ':'')+roleLabel(p,false)+' \u00b7 BAT '+batScore(p)+' / BWL '+bowlScore(p)})
]);
var inBtn=h('button','rcxi-addbtn',{type:'button'},swapIdx!==null?'IN FOR #'+(swapIdx+1):'SWAP IN');
inBtn.addEventListener('click',function(){
if(!st.xi.length){st.xi.push(nm);st.captain=nm;st.keeper=nm;st.dirty=true;render();return;}
var targetIdx=swapIdx!==null&&swapIdx>=0&&swapIdx<st.xi.length?swapIdx:st.xi.length-1;
var outNm=st.xi[targetIdx];
st.xi[targetIdx]=nm;
if(normName(st.captain)===outNm)st.captain=nm;
if(normName(st.keeper)===outNm)st.keeper=nm;
swapIdx=null;
st.dirty=true;
sfx('ui_tap');
toast(p.name+' in Playing XI (#'+(targetIdx+1)+')');
render();
});
row.appendChild(h('span','rcxi-role rcxi-role--'+rc.toLowerCase(),{text:rc}));
row.appendChild(info);
row.appendChild(inBtn);
bList.appendChild(row);
});
};
paintBench();
poolCol.appendChild(bList);
}

var body=h('div','rcxi-body',null,[xiCol,poolCol]);

// Footer
var cancelB=h('button','rcxi-fcta rcxi-fcta--ghost',{type:'button'},'CANCEL');
cancelB.addEventListener('click',closeOverlay);
var saveB=h('button','rcxi-fcta rcxi-fcta--go',{type:'button'},sides.length>1?'SAVE ALL & CONFIRM XI':'CONFIRM PLAYING XI');
saveB.addEventListener('click',function(){
var ok=true;
Object.keys(states).forEach(function(sid){
var x=states[sid];
if(x&&(x.dirty||x.drafted.length)){
if(!saveSelection(x.id,x))ok=false;
}
});
// Always persist active side too
if(!saveSelection(st.id,st))ok=false;
if(!ok){
toast('Could not save Playing XI. Storage may be full.');
return;
}
sfx('ui_tap');
toast('Playing XI saved for '+st.name);
closeOverlay();
if(typeof opts.onSave==='function'){try{opts.onSave(st);}catch(e){}}
});
footNoteEl=h('div','rcxi-foot-note',{text:cWK===0?'Tip: Consider selecting at least 1 Wicketkeeper.':(cBowl+cAR)<4?'Tip: Add bowlers or all-rounders for balanced overs.':'Saved automatically across Quick Match and Tournaments.'});
var foot=h('div','rcxi-foot',null,[
footNoteEl,
h('div','rcxi-foot-btns',null,[cancelB,saveB])
]);

card.appendChild(head);
card.appendChild(summaryBar);
card.appendChild(body);
card.appendChild(foot);
}
render();
mountOverlay(card);
}

/* ==================== SQUAD HUB BROWSER ==================== */
function openHub(opts){
opts=opts||{};
var cat=opts.cat||'intl'; // intl | franchise | women | greats
var lgPick=opts.league||'IPL';
var q='';
var card=h('div','rcxi-modal rcxi-modal--hub');

function teamsForCat(){
var D=TC.Data,PS=TC.PlaySides;
var out=[];
if(cat==='intl'){
(D&&D.nationalTeams?D.nationalTeams():[]).forEach(function(t){
out.push({id:t.id,name:t.name,sub:t.short||t.id,group:'INTERNATIONAL'});
});
}else if(cat==='women'){
(D&&D.womenTeams?D.womenTeams():[]).forEach(function(t){
out.push({id:t.id,name:t.name,sub:'WOMEN\'S NATIONAL',group:'WOMEN\'S'});
});
if(PS&&typeof PS.leagueTeams==='function'){
PS.leagueTeams('HUNDRED',true).forEach(function(t){
out.push({id:t.id,name:t.name,sub:'THE HUNDRED WOMEN',group:'WOMEN\'S'});
});
}
}else if(cat==='greats'){
if(PS&&typeof PS.pickerTeams==='function'){
PS.pickerTeams().forEach(function(t){
if(t.group==='greats')out.push({id:t.id,name:t.name,sub:'ALL-TIME LEGENDS',group:'THE GREATS'});
});
}
}else if(cat==='franchise'){
if(PS&&typeof PS.leagueTeams==='function'){
PS.leagueTeams(lgPick,false).forEach(function(t){
out.push({id:t.id,name:t.name,sub:(t.city?t.city+' \u00b7 ':'')+(t.abbr||t.code),group:lgPick});
});
}
}
return out;
}

function renderHub(){
card.innerHTML='';
var closeBtn=h('button','rcxi-x',{type:'button','aria-label':'Close'},'\u2715');
closeBtn.addEventListener('click',closeOverlay);
var head=h('div','rcxi-head',null,[
h('div','rcxi-head-l',null,[
h('div','rcxi-head-txt',null,[
h('span','rcxi-eyebrow',{text:'TEAM MANAGER & PLAYER POOLS'}),
h('h2','rcxi-title',{text:'SQUADS & PLAYING XI'})
])
]),
closeBtn
]);

var catBar=h('div','rcxi-cats');
[
{id:'intl',label:'INTERNATIONAL'},
{id:'franchise',label:'FRANCHISE LEAGUES'},
{id:'women',label:'WOMEN\'S'},
{id:'greats',label:'ALL-TIME GREATS'}
].forEach(function(c){
var cb=h('button','rcxi-cat'+(cat===c.id?' is-on':''),{type:'button'},c.label);
cb.addEventListener('click',function(){cat=c.id;q='';sfx('ui_tap');renderHub();});
catBar.appendChild(cb);
});

var lgBar=null;
if(cat==='franchise'){
lgBar=h('div','rcxi-lgbar');
['IPL','PSL','HUNDRED','BBL','SA20','CPL','ILT20'].forEach(function(lg){
var lb=h('button','rcxi-fbtn'+(lgPick===lg?' is-on':''),{type:'button'},lg==='HUNDRED'?'THE HUNDRED':lg);
lb.addEventListener('click',function(){lgPick=lg;q='';sfx('ui_tap');renderHub();});
lgBar.appendChild(lb);
});
}

var searchIn=h('input','rcxi-search rcxi-search--hub',{type:'search',value:q,placeholder:'Search team name or code\u2026',autocomplete:'off'});
searchIn.addEventListener('input',function(){q=searchIn.value;paintGrid();});

var snap=storeGet();
var hubTeams=teamsForCat();
var metaCache={};
var grid=h('div','rcxi-tgrid');
var paintGrid=function(){
grid.innerHTML='';
var nq=normName(q);
var list=hubTeams.filter(function(t){
if(!nq)return true;
return normName(t.name+' '+t.id+' '+t.sub).indexOf(nq)>=0;
});
if(!list.length){
grid.appendChild(h('div','rcxi-empty',{text:'No teams found.'}));
return;
}
list.forEach(function(t){
var info=metaCache[t.id];
if(!info){
var k=normKey(t.id);
var savedObj=snap.teams[k];
var cust=!!(isObj(savedObj)&&Array.isArray(savedObj.xi)&&savedObj.xi.length===11);
var raw=rawTeam(t.id);
var poolLen=raw?buildPool(t.id,raw,snap).length:0;
info=metaCache[t.id]={cust:cust,poolLen:poolLen};
}
var tile=h('button','rcxi-tcard'+(info.cust?' is-custom':''),{type:'button'},[
h('div','rcxi-tcard-top',null,[
teamBadgeEl(t.id,34),
h('span','rcxi-tcard-meta',{text:info.cust?'CUSTOM XI \u00b7 '+info.poolLen+' POOL':info.poolLen+' PLAYERS'})
]),
h('b','rcxi-tcard-n',{text:t.name}),
h('span','rcxi-tcard-s',{text:t.sub})
]);
tile.addEventListener('click',function(){
sfx('ui_tap');
openEditor({
teamId:t.id,
label:t.group,
onSave:function(){openHub({cat:cat,league:lgPick});}
});
});
grid.appendChild(tile);
});
};
paintGrid();

card.appendChild(head);
card.appendChild(catBar);
if(lgBar)card.appendChild(lgBar);
card.appendChild(h('div','rcxi-hub-tools',null,[searchIn]));
card.appendChild(h('div','rcxi-hub-scroll',null,[grid]));
}
renderHub();
mountOverlay(card);
}

TC.SquadXI={
KEY:KEY,
buildPool:buildPool,
applyTeam:applyTeam,
isCustom:isCustom,
resetTeam:resetTeam,
getSaved:getSaved,
defaultState:defaultState,
saveSelection:saveSelection,
autoBestXI:autoBestXI,
rawTeam:rawTeam,
normName:normName,
normKey:normKey,
openEditor:openEditor,
openHub:openHub,
close:closeOverlay,
batScore:batScore,
bowlScore:bowlScore,
roleCode:roleCode,
roleLabel:roleLabel
};
})(typeof window!=='undefined'?window:globalThis);
