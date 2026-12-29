















































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var KEY='tonk.roster.v1',PREV='tonk.roster.prev.v1',KIND='tonk-names',VERSION=1,STORE_V=2;
var CODE_PREFIX='TONKNAMES1',OLD_PREFIX='TONKROSTER1';
var LIMITS={file:600000,players:6000,teams:600,name:24,short:16,team:28,teamShort:16,code:4,adj:20,
packName:32,author:24,codeMax:24000,from:5};
var NOTE='A Matchday Cricket name pack. In the game: Settings, MORE, NAMES, OPEN A PACK.';

function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function has(o,k){return Object.prototype.hasOwnProperty.call(o,k);}
function clone(o){return o===undefined?undefined:JSON.parse(JSON.stringify(o));}
function fnv(s){
var h=0x811c9dc5;
for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}
return(h>>>0).toString(36);
}
function PD(){return TC.ProData||null;}
function DT(){return TC.Data||null;}
function RD(){return TC.RealData||null;}


function storage(){try{var S=TC.Saves;return S&&typeof S.getItem==='function'?S:(root.localStorage||null);}catch(e){return null;}}
function rawGet(k){try{var s=storage(),v=s?s.getItem(k):null;return v===undefined?null:v;}catch(e){return null;}}
function rawSet(k,v){try{var s=storage();return!!s&&s.setItem(k,v)!==false;}catch(e){return false;}}
function rawDel(k){try{var s=storage();if(s)s.removeItem(k);return true;}catch(e){return false;}}


var CTRL= /[\u0000-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff\ufff0-\uffff]/g;
var BANNED= /[<>{}\[\]\\`"$|^~=*#@%;]/g;


function cleanName(s,max){
if(typeof s!=='string')return'';
var t=s;
try{if(typeof t.normalize==='function')t=t.normalize('NFC');}catch(e){}
t=t.replace(/<[^>]{0,80}>/g,'').replace(CTRL,'').replace(BANNED,'').replace(/[\u2018\u2019]/g,'\'').replace(/\s+/g,' ').trim();
t=t.slice(0,max||LIMITS.name).trim();
var letters=t.replace(/[\s0-9.,'\-&()!?:\/+_]/g,'');
return letters.length>=2?t:'';
}
var PARTICLES={van:1,de:1,du:1,der:1,den:1,von:1,da:1,le:1,la:1,ter:1,al:1,bin:1,el:1,st:1,'st.':1,mac:0};

function shortOf(name){
var w=String(name||'').trim().split(/\s+/);
if(!w[0])return'';
var i=w.length-1;
while(i>1&&PARTICLES[w[i-1].toLowerCase()])i--;
if(w.length===2&&PARTICLES[w[0].toLowerCase()])i=0;
return w.slice(i).join(' ').toUpperCase().slice(0,LIMITS.short).trim();
}
function cleanShort(s,max){
if(typeof s!=='string')return'';
var t=s.replace(CTRL,'').replace(BANNED,'').replace(/\s+/g,' ').trim().toUpperCase().slice(0,max||LIMITS.short).trim();
return t.replace(/[\s0-9.,'\-&()!?:\/+_]/g,'').length>=1?t:'';
}
function cleanCode(s){
var t=typeof s==='string'?s.toUpperCase().replace(/[^A-Z]/g,'').slice(0,LIMITS.code):'';
return t.length>=2?t:'';
}
function cleanText(s,max){
if(typeof s!=='string')return'';
return s.replace(CTRL,'').replace(BANNED,'').replace(/\s+/g,' ').trim().slice(0,max).trim();
}

var LOOK_KEYS=['skin','height','build','headShape','hair','hairColor','brows','browColor','facialHair','glasses','mouth','fieldHeadwear','hatColor'];
function r2(v){return Math.round(v*100)/100;}
function cleanLook(a){
if(!isObj(a))return null;
var out={},any=false;
LOOK_KEYS.forEach(function(k){
var v=a[k];
if(typeof v==='number'&&isFinite(v)){out[k]=r2(v);any=true;}
else if(typeof v==='string'&& /^[#A-Za-z0-9_-]{1,24}$/.test(v)){out[k]=v;any=true;}
});
if(isObj(a.eyes)){
var e={};
['size','lid','pupil','bloodshot','bags'].forEach(function(k){if(typeof a.eyes[k]==='number'&&isFinite(a.eyes[k]))e[k]=r2(a.eyes[k]);});
if(Object.keys(e).length){out.eyes=e;any=true;}
}
return any?out:null;
}


var QP_P= /^qp:([A-Z]{2,4}):(\d{1,2})$/,QP_T= /^qp:([A-Z]{2,4})$/;
var TEAM_RE= /^(nat|dom|tpl|club|ofl|qp):([A-Za-z0-9_-]{1,40})(:f)?$/;

function pid(id){
if(id===null||id===undefined)return'';
id=String(id).trim();
if(QP_P.test(id))return id;
if(/^rd-rd-/.test(id))id=id.slice(3);
if(/^rd-[A-Za-z0-9_-]{2,40}$/.test(id))return id;
if(/^[A-Za-z0-9_-]{2,40}$/.test(id))return'rd-'+id;
return'';
}
function tkey(k){
if(typeof k!=='string')return'';
k=k.trim();
var m=TEAM_RE.exec(k);
if(!m)return'';
if(m[3]&&m[1]!=='tpl')return'';
return k;
}
function kindOf(key){return String(key).split(':')[0];}
function fields(key){
var kd=kindOf(key);
return kd==='nat'?['name','short','adj']:kd==='qp'?['name','short']:['name','short','code'];
}



var SHIP=null;
function pick(o,fs){var out={};fs.forEach(function(f){if(o&&typeof o[f]==='string')out[f]=o[f];});return out;}
function shipTake(){
var P=PD(),D=DT();
if(!P|| !P.NATIONS)return false;
var m={},f={},q={};
P.NATIONS.forEach(function(n){
m['nat:'+n.code]=pick(n,['name','short','adj']);
(n.provinces||[]).concat(n.second||[]).forEach(function(p){if(!m['dom:'+p.id])m['dom:'+p.id]=pick(p,['name','short','code']);});
});
var wn=P.world&&P.world()==='f';
frAll(P).forEach(function(x){
var W=P.WOMEN&&P.WOMEN.franchises?P.WOMEN.franchises[x.id]:null;
if(!wn)m['tpl:'+x.id]=pick(x,['name','short','code']);
if(W)f['tpl:'+x.id+':f']={name:W[0],short:W[1],code:W[2]};
});
(P.CLUBS||[]).forEach(function(c){m['club:'+c.id]=pick(c,['name','short','code']);});
(P.OVERSEAS||[]).forEach(function(o){m['ofl:'+o.id]=pick(o,['name','short','code']);});
if(D&&D.TEAMS)D.TEAMS.forEach(function(t){
m['qp:'+t.id]=pick(t,['name','short']);
(t.players||[]).forEach(function(p,i){q['qp:'+t.id+':'+i]={name:p.name,short:p.short||shortOf(p.name)};});
});

for(var k in m)if(has(m,k)&&kindOf(k)!=='tpl')f[k]=clone(m[k]);
if(P.womensName)(P.CLUBS||[]).forEach(function(c){var s=m['club:'+c.id];if(s)f['club:'+c.id]={name:P.womensName(s.name),short:P.womensName(s.short),code:s.code};});
SHIP={m:m,f:f,q:q};
return true;
}
function ship(){if(!SHIP)shipTake();return SHIP||{m:{},f:{},q:{}};}


function live(key){var P=PD();try{return P&&typeof P.liveBase==='function'?P.liveBase(key):null;}catch(e){return null;}}
function world(){var P=PD();try{return P&&P.world&&P.world()==='f'?'f':'m';}catch(e){return'm';}}

function shipped(key){
key=tkey(key);
if(!key)return null;
var S=ship(),w= /:f$/.test(key)?'f':(kindOf(key)==='tpl'?'m':world());
var o=live(key)||S[w][key]||S.m[key]||null;
return o?clone(o):null;
}

function shippedPlayer(id){
id=pid(id);
if(!id)return null;
if(QP_P.test(id)){var q=ship().q[id];return q?clone(q):null;}
var rp=realPlayer(id);
return rp?{name:String(rp.name||''),short:String(rp.short||shortOf(rp.name)).toUpperCase()}:null;
}
function realPlayer(id){
var R=RD();
if(!R||typeof R.player!=='function')return null;
var p=null;
try{p=R.player(id);}catch(e){p=null;}
if(!p){try{var W=typeof R.womenReady==='function'&&R.womenReady()?R.women():null;p=W?W.player(id):null;}catch(e2){p=null;}}
return p||null;
}

function known(id){id=pid(id);return!!id&& !!(QP_P.test(id)?ship().q[id]:realPlayer(id));}
function knownTeam(key){key=tkey(key);return!!key&& !!shipped(key)&& !!(/:f$/.test(key)?ship().f[key]:ship().m[key]||ship().f[key]);}

function ensureAll(cb){
var R=RD(),done=false,fin=function(){if(done)return;done=true;try{if(cb)cb();}catch(e){}};
if(!R){fin();return;}
var step3=function(){
var W=null;
try{W=typeof R.women==='function'?R.women():null;}catch(e){W=null;}
if(W&&typeof W.loadDomestic==='function'&& !(W.domesticReady&&W.domesticReady())){try{W.loadDomestic(function(){fin();});}catch(e2){fin();}}else fin();
};
var step2=function(){
if(typeof R.loadWomen==='function'&& !(R.womenReady&&R.womenReady())){try{R.loadWomen(function(){step3();});}catch(e){step3();}}else step3();
};
if(typeof R.loadDomestic==='function'&& !(R.domesticReady&&R.domesticReady())){try{R.loadDomestic(function(){step2();});}catch(e){step2();}}else step2();
setTimeout(fin,15000);
}


function cleanPlayerEntry(e){
if(!isObj(e))return null;
var o={},nm=cleanName(e.name,LIMITS.name);
if(nm){o.name=nm;o.short=cleanShort(e.short)||shortOf(nm);}
var lk=cleanLook(e.look);
if(lk)o.look=lk;
return o.name||o.look?o:null;
}
function cleanTeamEntry(key,e){
if(!isObj(e))return null;
var o={},fs=fields(key);
var nm=cleanName(e.name,LIMITS.team);
if(nm)o.name=nm;
var sh=cleanText(e.short,LIMITS.teamShort);
if(sh&&sh.replace(/[\s0-9.,'\-&()!?:\/+_]/g,'').length>=1)o.short=sh;
if(fs.indexOf('code')>=0){var cd=cleanCode(e.code);if(cd)o.code=cd;}
if(fs.indexOf('adj')>=0){var aj=cleanName(e.adj,LIMITS.adj);if(aj)o.adj=aj;}
return o.name||o.short||o.code||o.adj?o:null;
}
function cleanMeta(m){
var o={};
if(!isObj(m))return o;
var nm=cleanText(m.name,LIMITS.packName),au=cleanText(m.author,LIMITS.author);
if(nm)o.name=nm;
if(au)o.author=au;
if(Array.isArray(m.from)){
o.from=m.from.filter(isObj).slice(-LIMITS.from).map(function(x){return{name:cleanText(x.name,LIMITS.packName)||'A pack',author:cleanText(x.author,LIMITS.author),at:typeof x.at==='number'?x.at:0,n:x.n|0};});
if(!o.from.length)delete o.from;
}
return o;
}
function cleanStore(v){
var out={v:STORE_V,players:{},teams:{},meta:{}};
if(!isObj(v))return out;
var np=0,nt=0;
if(isObj(v.players))Object.keys(v.players).forEach(function(k){
if(np>=LIMITS.players)return;
var id=pid(k),e=id?cleanPlayerEntry(v.players[k]):null;
if(e){out.players[id]=e;np++;}
});
if(isObj(v.teams))Object.keys(v.teams).forEach(function(k){
if(nt>=LIMITS.teams)return;
var key=tkey(k),e=key?cleanTeamEntry(key,v.teams[k]):null;
if(e){out.teams[key]=e;nt++;}
});
out.meta=cleanMeta(v.meta);
return out;
}
var MEMO={raw:undefined,val:null};
function data(){
var raw=rawGet(KEY);
if(MEMO.val&&raw===MEMO.raw)return MEMO.val;
var v=null;
try{v=raw?JSON.parse(raw):null;}catch(e){v=null;}
MEMO={raw:raw,val:cleanStore(v)};
return MEMO.val;
}
var REV={n:0};
function write(v,opt){
var clean=cleanStore(v),text=JSON.stringify(clean);
var empty= !Object.keys(clean.players).length&& !Object.keys(clean.teams).length&& !clean.meta.name&& !clean.meta.author&& !clean.meta.from;
var ok=empty?rawDel(KEY):rawSet(KEY,text);
MEMO={raw:undefined,val:null};
REV.n++;
if(!(opt&&opt.noApply))apply();
return ok;
}
function keepPrev(what,name,n){
var raw=rawGet(KEY)||'';
try{rawSet(PREV,JSON.stringify({at:Date.now(),what:what,name:name||'',n:n|0,raw:raw}));}catch(e){}
}


function player(id){var e=data().players[pid(id)];return e?clone(e):null;}
function team(key){var e=data().teams[tkey(key)];return e?clone(e):null;}

function name(id,shippedName){var e=data().players[pid(id)];return e&&e.name?e.name:shippedName;}
function short(id,shippedShort){var e=data().players[pid(id)];return e&&e.name?(e.short||shortOf(e.name)):shippedShort;}
function count(){
var d=data(),p=0,t=0,k;
for(k in d.players)if(has(d.players,k)&&d.players[k].name)p++;
for(k in d.teams)if(has(d.teams,k))t++;
var looks=0;
for(k in d.players)if(has(d.players,k)&&d.players[k].look)looks++;
return{players:p,teams:t,looks:looks,total:p+t};
}
function meta(){return clone(data().meta||{});}



function setPlayer(id,patch){
id=pid(id);
if(!id|| !isObj(patch))return{error:'id'};
var v=clone(data()),e=v.players[id]||{},sp=shippedPlayer(id);
if(patch.name!==undefined){
var nm=cleanName(patch.name,LIMITS.name);
if(!nm&&String(patch.name||'').replace(/\s+/g,''))return{error:'name'};
if(!nm||(sp&&sp.name===nm&&(patch.short===undefined|| !patch.short||cleanShort(patch.short)===sp.short))){delete e.name;delete e.short;}
else{e.name=nm;e.short=cleanShort(patch.short)||shortOf(nm);}
}else if(patch.short!==undefined&&e.name)e.short=cleanShort(patch.short)||shortOf(e.name);
if(patch.look!==undefined){var lk=cleanLook(patch.look);if(lk)e.look=lk;else delete e.look;}
if(e.name||e.look)v.players[id]=e;else delete v.players[id];
write(v);
var now=data().players[id];
return{ok:true,name:now&&now.name?now.name:sp?sp.name:'',short:now&&now.name?now.short:sp?sp.short:'',reset: !(now&&now.name)};
}

function setTeam(key,patch){
key=tkey(key);
var sh=key?shipped(key):null;
if(!sh|| !isObj(patch))return{error:'key'};
var v=clone(data()),e=v.teams[key]||{},fs=fields(key);
if(patch.name!==undefined){
var nm=cleanName(patch.name,LIMITS.team);
if(!nm&&String(patch.name||'').replace(/\s+/g,''))return{error:'name'};
if(!nm||nm===sh.name)delete e.name;else e.name=nm;
}
if(patch.short!==undefined){
var s=cleanText(patch.short,LIMITS.teamShort);
if(!s||s===sh.short)delete e.short;else e.short=s;
}
if(patch.code!==undefined&&fs.indexOf('code')>=0){
var cd=cleanCode(patch.code);
if(!cd&&String(patch.code||'').replace(/\s+/g,''))return{error:'code'};
if(!cd||cd===sh.code)delete e.code;else e.code=cd;
}
if(patch.adj!==undefined&&fs.indexOf('adj')>=0){
var aj=cleanName(patch.adj,LIMITS.adj);
if(!aj||aj===sh.adj)delete e.adj;else e.adj=aj;
}
if(e.name||e.short||e.code||e.adj)v.teams[key]=e;else delete v.teams[key];
write(v);
return{ok:true,view:teamView(key)};
}
function resetPlayer(id,what){
id=pid(id);
var v=clone(data()),e=v.players[id];
if(!e)return{ok:true};
if(what==='name'){delete e.name;delete e.short;}else if(what==='look')delete e.look;else e=null;
if(e&&(e.name||e.look))v.players[id]=e;else delete v.players[id];
write(v);
return{ok:true};
}
function resetTeam(key){key=tkey(key);var v=clone(data());delete v.teams[key];write(v);return{ok:true};}

function resetAll(){
var c=count();
if(!c.total&& !c.looks)return{ok:true,n:0};
keepPrev('reset','',c.total);
var m=data().meta||{};
write({v:STORE_V,players:{},teams:{},meta:{name:m.name,author:m.author}});
return{ok:true,n:c.total};
}
function setMeta(o){
var v=clone(data());
v.meta=v.meta||{};
if(o&&o.name!==undefined){var nm=cleanText(o.name,LIMITS.packName);if(nm)v.meta.name=nm;else delete v.meta.name;}
if(o&&o.author!==undefined){var au=cleanText(o.author,LIMITS.author);if(au)v.meta.author=au;else delete v.meta.author;}
write(v,{noApply:true});
return meta();
}




function frAll(P){
var out=[],seen={};
(P.FRANCHISES||[]).concat(P.ALL_SIDES||[],P.TPL_FIRST||[]).forEach(function(x){if(x&& !seen[x.id]){seen[x.id]=1;out.push(x);}});
return out;
}
function targets(){
var P=PD(),D=DT(),out=[],g=world();
if(P&&P.NATIONS){
P.NATIONS.forEach(function(n){
out.push({key:'nat:'+n.code,obj:n});
(n.provinces||[]).concat(n.second||[]).forEach(function(p){out.push({key:'dom:'+p.id,obj:p});});
});
frAll(P).forEach(function(x){out.push({key:'tpl:'+x.id+(g==='f'?':f':''),obj:x});});
(P.CLUBS||[]).forEach(function(c){out.push({key:'club:'+c.id,obj:c});});
(P.OVERSEAS||[]).forEach(function(o){out.push({key:'ofl:'+o.id,obj:o});});
}
if(D&&D.TEAMS)D.TEAMS.forEach(function(t){out.push({key:'qp:'+t.id,obj:t,team:t});});
return out;
}
var APPLIED={n:0};

function apply(){
var S=ship(),d=data(),g=world(),seen={},changed=0;
targets().forEach(function(t){
if(seen[t.key])return;
seen[t.key]=1;
var base=live(t.key)||S[/:f$/.test(t.key)?'f':g][t.key]||S.m[t.key];
if(!base)return;
var e=d.teams[t.key]||null;
fields(t.key).forEach(function(f){
if(base[f]===undefined)return;
var want=e&&e[f]?e[f]:base[f];
if(t.obj[f]!==want){t.obj[f]=want;changed++;}
});
if(t.team)(t.team.players||[]).forEach(function(p,i){
var id='qp:'+t.team.id+':'+i,b=S.q[id],pe=d.players[id];
if(!b)return;
var nm=pe&&pe.name?pe.name:b.name,sh=pe&&pe.name?(pe.short||shortOf(pe.name)):b.short;
if(p.name!==nm){p.name=nm;changed++;}
if(p.short!==sh)p.short=sh;
if(pe&&pe.name)p.n0=b.name;else if(has(p,'n0'))delete p.n0;
});
});
APPLIED.n++;
if(changed){try{if(TC.Crests&&typeof TC.Crests.clearCache==='function')TC.Crests.clearCache();}catch(e){}}
return changed;
}



function teamView(key){
key=tkey(key);
var sh=shipped(key);
if(!sh)return null;
var e=data().teams[key]||{},v={key:key,kind:kindOf(key),shipped:sh,edited: !!(e.name||e.short||e.code||e.adj),women: /:f$/.test(key)};
fields(key).forEach(function(f){if(sh[f]!==undefined)v[f]=e[f]||sh[f];});
return v;
}
function teamKeys(group){
var S=ship(),out=[];
var add=function(k){var v=teamView(k);if(v)out.push(v);};
var P=PD();
if(group==='nat')(P&&P.NATIONS||[]).forEach(function(n){add('nat:'+n.code);});
else if(group==='dom')(P&&P.NATIONS||[]).forEach(function(n){(n.provinces||[]).concat(n.second||[]).forEach(function(p){add('dom:'+p.id);});});
else if(group==='tpl')Object.keys(S.m).concat(Object.keys(S.f)).forEach(function(k){if(kindOf(k)==='tpl'&&out.every(function(x){return x.key!==k;}))add(k);});
else if(group==='club')Object.keys(S.m).forEach(function(k){if(kindOf(k)==='club'||kindOf(k)==='ofl')add(k);});
else if(group==='qp')Object.keys(S.m).forEach(function(k){if(kindOf(k)==='qp')add(k);});
return out;
}

function qpPlayers(teamId){
var S=ship(),out=[];
for(var i=0;i<30;i++){
var id='qp:'+teamId+':'+i,b=S.q[id];
if(!b)break;
var e=data().players[id];
out.push({id:id,name:e&&e.name?e.name:b.name,short:e&&e.name?e.short:b.short,shipped:b,edited: !!(e&&e.name)});
}
return out;
}


function utf8b64(s){
var u=unescape(encodeURIComponent(s));
if(typeof root.btoa==='function')return root.btoa(u);
return Buffer.from(u,'binary').toString('base64');
}
function b64utf8(b){
var u=typeof root.atob==='function'?root.atob(b):Buffer.from(b,'base64').toString('binary');
return decodeURIComponent(escape(u));
}
function pad(n){return(n<10?'0':'')+n;}
function slug(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,24);}

function makeFile(o,nowMs){
o=o||{};
var d=data(),m=d.meta||{},at=typeof nowMs==='number'?nowMs:Date.now(),dt=new Date(at);
var nm=cleanText(o.name!==undefined?o.name:m.name,LIMITS.packName)||'My names';
var au=cleanText(o.author!==undefined?o.author:m.author,LIMITS.author);
var players={},teams={},np=0,nt=0,k;
for(k in d.players)if(has(d.players,k)){players[k]=clone(d.players[k]);np++;}
for(k in d.teams)if(has(d.teams,k)){teams[k]=clone(d.teams[k]);nt++;}
var file={kind:KIND,v:VERSION,note:NOTE,name:nm,author:au,made:dt.toISOString(),app:TC.VERSION||null,
count:{players:np,teams:nt},players:players,teams:teams};
var text=JSON.stringify(file,null,1);
var fname='tonk-names-'+(slug(nm)||'pack')+'-'+dt.getFullYear()+pad(dt.getMonth()+1)+pad(dt.getDate())+'.json';
return{name:fname,text:text,count:{players:np,teams:nt},bytes:text.length};
}

function exportCode(o){
var f=makeFile(o),obj=JSON.parse(f.text);
delete obj.note;
var json=JSON.stringify(obj),code=CODE_PREFIX+'.'+utf8b64(json)+'.'+fnv(json);
return code.length<=LIMITS.codeMax?code:null;
}


function read(text){
if(typeof text!=='string'|| !text.replace(/\s+/g,''))return{error:'empty'};
if(text.length>LIMITS.file*1.4)return{error:'too_big'};
var t=text.charCodeAt(0)===0xFEFF?text.slice(1):text,o=null,src='file';
t=t.trim();
if(t.indexOf(CODE_PREFIX+'.')===0||t.indexOf(OLD_PREFIX+'.')===0){
var parts=t.replace(/\s+/g,'').split('.');
if(parts.length!==3)return{error:'format'};
var json;
try{json=b64utf8(parts[1]);}catch(e){return{error:'format'};}
var sum=parts[0]===CODE_PREFIX?fnv(json):null;
if(sum!==null&&sum!==parts[2].toLowerCase())return{error:'check'};

src='code';
t=json;
}
if(t.length>LIMITS.file)return{error:'too_big'};
try{o=JSON.parse(t);}catch(e3){return{error:'format'};}
if(!isObj(o))return{error:'format'};
if(o.kind!==undefined&&o.kind!==KIND)return{error:'kind'};
if(o.kind===KIND&&(typeof o.v!=='number'||o.v>VERSION))return{error:o.v>VERSION?'version':'format'};
if(!isObj(o.players)&& !isObj(o.teams))return{error:'kind'};
var pack={meta:{name:cleanText(o.name,LIMITS.packName)||(isObj(o.meta)?cleanText(o.meta.name,LIMITS.packName):'')||'',
author:cleanText(o.author,LIMITS.author)||(isObj(o.meta)?cleanText(o.meta.author,LIMITS.author):'')||'',
made:typeof o.made==='string'&& !isNaN(Date.parse(o.made))?o.made:null,app:typeof o.app==='string'?cleanText(o.app,16):null},
players:{},teams:{}};
var rep={players:0,teams:0,unknown:0,bad:0,over:0,unknownIds:[],src:src};
var ks=isObj(o.players)?Object.keys(o.players):[];
ks.forEach(function(k){
if(rep.players>=LIMITS.players){rep.over++;return;}
var id=pid(k);
if(!id){rep.bad++;return;}
var e=cleanPlayerEntry(o.players[k]);
if(!e){rep.bad++;return;}
if(!known(id)){rep.unknown++;if(rep.unknownIds.length<20)rep.unknownIds.push(id);return;}
pack.players[id]=e;rep.players++;
});
var kt=isObj(o.teams)?Object.keys(o.teams):[];
kt.forEach(function(k){
if(rep.teams>=LIMITS.teams){rep.over++;return;}
var key=tkey(k);
if(!key){rep.unknown++;if(rep.unknownIds.length<20)rep.unknownIds.push(String(k).slice(0,40));return;}
var e=cleanTeamEntry(key,o.teams[k]);
if(!e){rep.bad++;return;}
if(!knownTeam(key)){rep.unknown++;if(rep.unknownIds.length<20)rep.unknownIds.push(key);return;}
pack.teams[key]=e;rep.teams++;
});
return{ok:true,pack:pack,report:rep};
}


function preview(r){
if(!r|| !r.ok)return null;
var d=data(),P=r.pack,out={players:0,teams:0,same:0,looks:0,unknown:r.report.unknown,bad:r.report.bad+r.report.over,kept:0,meta:clone(P.meta)},k;
for(k in P.players)if(has(P.players,k)){
var e=P.players[k],cur=d.players[k],sp=shippedPlayer(k),nowName=cur&&cur.name?cur.name:sp?sp.name:'';
if(e.name&&(e.name!==nowName||(cur&&cur.name&&e.short!==cur.short)))out.players++;
else if(e.name)out.same++;
if(e.look)out.looks++;
}
for(k in P.teams)if(has(P.teams,k)){
var te=P.teams[k],tc=d.teams[k]||{},diff=false;
fields(k).forEach(function(f){if(te[f]&&te[f]!==tc[f])diff=true;});
if(diff)out.teams++;else out.same++;
}
for(k in d.players)if(has(d.players,k)&&d.players[k].name&& !P.players[k])out.kept++;
for(k in d.teams)if(has(d.teams,k)&& !P.teams[k])out.kept++;
out.total=out.players+out.teams;
return out;
}

function importPack(r){
if(!r|| !r.ok)return{error:'format'};
var pv=preview(r);
keepPrev('import',r.pack.meta.name,pv?pv.total:0);
var v=clone(data()),P=r.pack,k;
for(k in P.players)if(has(P.players,k)){
var e=clone(P.players[k]),cur=v.players[k];
if(cur&&cur.look&& !e.look)e.look=cur.look;
if(cur&&cur.name&& !e.name){e.name=cur.name;e.short=cur.short;}
v.players[k]=e;
}
for(k in P.teams)if(has(P.teams,k))v.teams[k]=clone(P.teams[k]);
v.meta=v.meta||{};
var from=Array.isArray(v.meta.from)?v.meta.from:[];
from.push({name:P.meta.name||'A pack',author:P.meta.author||'',at:Date.now(),n:pv?pv.total:0});
v.meta.from=from.slice(-LIMITS.from);
write(v);
return{ok:true,players:pv?pv.players:0,teams:pv?pv.teams:0};
}
function prevNote(){
var o=null;
try{o=JSON.parse(rawGet(PREV)||'null');}catch(e){o=null;}
return isObj(o)&&typeof o.raw==='string'?{at:o.at||0,what:o.what==='reset'?'reset':'import',name:o.name||'',n:o.n|0}:null;
}

function undo(){
var o=null;
try{o=JSON.parse(rawGet(PREV)||'null');}catch(e){o=null;}
if(!isObj(o)||typeof o.raw!=='string')return{error:'none'};
if(o.raw)rawSet(KEY,o.raw);else rawDel(KEY);
rawDel(PREV);
MEMO={raw:undefined,val:null};
REV.n++;
apply();
return{ok:true,what:o.what};
}

shipTake();
TC.NamePack={
KEY:KEY,PREV:PREV,KIND:KIND,VERSION:VERSION,CODE_PREFIX:CODE_PREFIX,LIMITS:LIMITS,NOTE:NOTE,rev:REV,
data:data,player:player,team:team,name:name,short:short,count:count,meta:meta,setMeta:setMeta,
setPlayer:setPlayer,setTeam:setTeam,resetPlayer:resetPlayer,resetTeam:resetTeam,resetAll:resetAll,
shipped:shipped,shippedPlayer:shippedPlayer,teamView:teamView,teamKeys:teamKeys,qpPlayers:qpPlayers,fields:fields,
shortOf:shortOf,cleanName:cleanName,cleanStore:cleanStore,pid:pid,tkey:tkey,known:known,knownTeam:knownTeam,ensureAll:ensureAll,
makeFile:makeFile,exportCode:exportCode,read:read,preview:preview,importPack:importPack,undo:undo,prevNote:prevNote,
apply:apply,_ship:function(){return ship();},_retake:function(){SHIP=null;shipTake();}
};
try{apply();}catch(e){}
})(typeof window!=='undefined'?window:globalThis);
