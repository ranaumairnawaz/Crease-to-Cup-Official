



























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
function PD(){return TC.ProData||null;}
function Pro(){return TC.Pro||null;}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}

var AGE={min:15,max:40,def:18},SCHOOL_MAX=18,RATING={min:20,max:99};
var LEVELS=[
{id:'school',name:'SCHOOL',short:'SCHOOL',line:'The Schools Shield. A club the season after.'},
{id:'club',name:'CLUB',short:'CLUB',line:'Club T10s. The province is watching.'},
{id:'domestic',name:'DOMESTIC',short:'DOMESTIC',line:'A province signs you: T20s and four-day cricket.'},
{id:'franchise',name:'FRANCHISE',short:'FRANCHISE',line:'The Premier T20 League from your first ball.'},
{id:'international',name:'INTERNATIONAL',short:'INTL',line:'In the national squad from your first season.'}
];
var PRESETS=[
{id:'rookie',name:'ROOKIE',line:'Where every career starts.'},
{id:'pro',name:'PRO',line:'A good domestic player.'},
{id:'star',name:'STAR',line:'An international regular.'},
{id:'legend',name:'LEGEND',line:'The best in the world.'}
];


var GAP={rookie:[1,1,1],pro:[0.6,0.72,0.86],star:[0.34,0.5,0.74],legend:[0.12,0.3,0.62]};
var NOTE_RULES='After that, it\u2019s a normal career: perform or get dropped.';
var NOTE_FAIR='Custom careers don\u2019t count for leaderboards or achievements.';
var PERK='Custom careers: start anywhere, any age';

function levelMeta(id){for(var i=0;i<LEVELS.length;i++)if(LEVELS[i].id===id)return LEVELS[i];return null;}
function levelOk(id,age){return!!levelMeta(id)&&(id!=='school'||num(age,AGE.def)<=SCHOOL_MAX);}
function levelsFor(age){
return LEVELS.map(function(l){
var ok=levelOk(l.id,age);
return{id:l.id,name:l.name,short:l.short,line:l.line,ok:ok,why:ok?null:'School is for 15 to 18.'};
});
}
function nation(code){var D=PD();return D&&typeof D.nation==='function'?D.nation(code):null;}
function teamsFor(level,code){
var D=PD(),n=nation(code);
if(!D|| !n)return[];
if(level==='school'){
var pick=typeof D.schoolPick==='function'?D.schoolPick(n.code)||[]:[];
return pick.map(function(x){return{ref:'sch:'+x.id,name:x.name,short:x.short,kit:x.kit,line:x.tag||x.blurb||'',local: !!x.local};});
}
if(level==='club')return(D.CLUBS||[]).map(function(c){return{ref:'club:'+c.id,name:c.name,short:c.short,kit:c.kit,line:c.blurb||''};});
if(level==='domestic')return(n.provinces||[]).map(function(pv){return{ref:'dom:'+pv.id,name:pv.name,short:pv.short,kit:pv.kit,line:pv.region||''};});
if(level==='franchise'){
return(D.FRANCHISES||[]).map(function(f){var h=f.nation?nation(f.nation):null;return{ref:'tpl:'+f.id,name:f.name,short:f.short,kit:f.kit,line:f.blurb||'',host:h?h.code:null};});
}
if(level==='international')return[{ref:'nat:'+n.code,name:n.name,short:n.short,kit:n.kit,line:'The national side.',nation:n.code}];
return[];
}

function lean(role,key){
var R=PD()&&PD().ROLES?PD().ROLES[role]:null;
if(R&&Array.isArray(R.primary)&&R.primary.indexOf(key)>=0)return 0;
if(R&&R.weights&&num(R.weights[key],0)>=0.1)return 0;
return key==='temperament'||key==='catching'?1:2;
}
function startOf(role){
var D=PD(),S=D&&D.START?D.START[role]||D.START.batter:null;
return S||{};
}

function keysOf(role){
var D=PD(),keys=D&&D.RATING_KEYS?D.RATING_KEYS.slice():[],s=startOf(role);
for(var k in s)if(Object.prototype.hasOwnProperty.call(s,k)&&keys.indexOf(k)<0&&typeof s[k]==='number')keys.push(k);
return keys;
}
function presetRatings(role,presetId){
var keys=keysOf(role),s=startOf(role),g=GAP[presetId]||GAP.pro,out={};
keys.forEach(function(k){
var base=num(s[k],40);
out[k]=clamp(Math.round(99-(99-base)*g[lean(role,k)]),RATING.min,RATING.max);
});
return out;
}
function ovrOf(r,role){var P=Pro();try{return P&&typeof P.ovrOf==='function'?Math.round(P.ovrOf(r,role)):0;}catch(e){return 0;}}
function presetOf(r,role){
if(!isObj(r))return null;
for(var i=0;i<PRESETS.length;i++){
var pr=presetRatings(role,PRESETS[i].id),same=true;
for(var k in pr)if(pr[k]!==r[k]){same=false;break;}
if(same)return PRESETS[i].id;
}
return null;
}


function draft(d,role,code){
d=isObj(d)?d:{};
role=role||d.role||'batter';
var age=clamp(Math.round(num(d.age,AGE.def)),AGE.min,AGE.max);
var level=levelOk(d.level,age)?d.level:(d.level==='school'?'club':'domestic');
var teams=teamsFor(level,code),team=null;
teams.forEach(function(t){if(t.ref===d.team)team=t.ref;});
if(!team&&teams.length)team=teams[0].ref;
var preset=d.preset===null?null:(PRESETS.some(function(p){return p.id===d.preset;})?d.preset:'pro');
var ratings=isObj(d.ratings)?d.ratings:null;
if(!ratings||(d.role&&d.role!==role&&preset)||(preset&&presetOf(ratings,role)!==preset))ratings=presetRatings(role,preset||'pro');
var clean={},keys=keysOf(role);
for(var k in ratings)if(typeof ratings[k]==='number'&&keys.indexOf(k)>=0)clean[k]=clamp(Math.round(ratings[k]),RATING.min,RATING.max);
return{age:age,level:level,team:team,preset:preset,ratings:clean,role:role,nation:code||null};
}


function canStart(){var S=TC.Store;try{return!!(S&&typeof S.has==='function'&&S.has('full'));}catch(e){return false;}}
function isCustom(p){return!!(p&&isObj(p.custom));}
function counts(p){return!isCustom(p);}

function start(opts){
if(!canStart())return{error:'locked'};
var P=Pro();
if(!P||typeof P.createCustom!=='function')return{error:'failed'};
try{return P.createCustom(opts||{});}catch(e){return{error:'failed'};}
}
function activeCustom(){
try{var F=TC.ProFlow,p=F&&typeof F.player==='function'?F.player():null;return isCustom(p);}catch(e){return false;}
}

function blocks(ev){
if(!ev|| !activeCustom())return false;
if(ev.full==='pro')return true;
if(ev.mode==='nets'){try{var M=TC.Modes,c=M&&typeof M.current==='function'?M.current():null;return!!(c&&c.pro);}catch(e){return false;}}
return false;
}

TC.ProCustom={
LEVELS:LEVELS,PRESETS:PRESETS,AGE:AGE,SCHOOL_MAX:SCHOOL_MAX,RATING:RATING,
NOTE_RULES:NOTE_RULES,NOTE_FAIR:NOTE_FAIR,PERK:PERK,chipText:'CUSTOM',
levelMeta:levelMeta,levelOk:levelOk,levelsFor:levelsFor,teamsFor:teamsFor,presetRatings:presetRatings,presetOf:presetOf,ovrOf:ovrOf,keysOf:keysOf,
draft:draft,canStart:canStart,start:start,isCustom:isCustom,counts:counts,activeCustom:activeCustom,blocks:blocks
};
})(typeof window!=='undefined'?window:globalThis);
