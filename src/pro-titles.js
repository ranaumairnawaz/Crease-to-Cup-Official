




























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var RANK={club:0,domestic:1,stage:2,big:3};
var SHAPES={urn:1,bats:1,bowl:1,plate:1};

function isTitle(a){return!!a&&typeof a.id==='string'&& /^champ:/.test(a.id)&&(a.kind==='team'||a.kind===undefined);}
function upper(s){return String(s===undefined||s===null?'':s).toUpperCase();}
function box(p){
if(!p||typeof p!=='object')return null;
var b=p.titleMo;
if(!b||typeof b!=='object'|| !Array.isArray(b.seen)){

b=p.titleMo={seen:(Array.isArray(p.awards)?p.awards:[]).filter(isTitle).map(function(a){return a.id;})};
}
return b;
}
function seen(p,id){var b=box(p);return!!b&&b.seen.indexOf(id)>=0;}
function markSeen(p,ids){
var b=box(p),n=0;
if(!b)return 0;
(Array.isArray(ids)?ids:[ids]).forEach(function(id){if(typeof id==='string'&&b.seen.indexOf(id)<0){b.seen.push(id);n++;}});
return n;
}

function info(p,a){
if(!isTitle(a))return null;
var parts=a.id.split(':'),comp=a.comp||parts[1]||null,season=typeof a.season==='number'?a.season: +parts[2]||null;
var title=upper(a.title||String(a.name||'').replace(/\s+champions$/i,'')).trim();
var m= /^(.+?) won /.exec(String(a.text||'')),winner=upper(a.side||(m?m[1]:'')).trim();
var Cm=TC.Ceremony,tier=null;
try{tier=Cm&&typeof Cm.tier==='function'?Cm.tier({compId:comp,event:a.event?{id:a.event}:null,title:title}):null;}catch(e){tier=null;}
if(!RANK.hasOwnProperty(tier))tier='domestic';

var LW=TC.LeagueWorld,lt=null;
try{lt=LW&&typeof LW.trophy==='function'?LW.trophy(comp):null;}catch(e2){lt=null;}
var trophy=SHAPES[a.shape]?a.shape:lt&&SHAPES[lt.shape]?lt.shape:tier==='club'?'plate':null;



var Tn=TC.Tourney,et=null;
try{et=a.event&&Tn&&typeof Tn.trophy==='function'?Tn.trophy(a.event):null;}catch(e3){et=null;}
var say=lt&&lt.say?String(lt.say):et&&et.line?String(et.line): /\(.+\)/.test(String(a.text||''))?String(a.text):null;
var sto=null;
try{sto=story(p,{id:a.id,comp:comp,season:season,winner:a.side||winner});}catch(e4){sto=null;}
return{id:a.id,comp:comp,season:season,title:title,winner:winner,code:a.code||null,trophy:trophy,tier:tier,say:say,
story:sto?sto.line:null};
}

var STORY={
first:"The first title of {name}'s career.",
three:'Three in a row for {team}.',
two:'Two in a row for {team}.',
two_new:'Back-to-back titles for {name}, with two different sides.',
old:"In the final they beat {opp}, {name}'s old side.",
drought:"{name}'s first title in {n} seasons."
};
function titleCase(s){return String(s||'').toLowerCase().replace(/(^|[\s(-])([a-z])/g,function(m,x,y){return x+y.toUpperCase();});}
function idParts(id){var q=String(id||'').split(':');return{comp:q[1]||null,season: +q[2]||null};}
function story(p,o){
if(!p||typeof p!=='object')return null;
o=o||{};
var ip=idParts(o.id),comp=o.comp||ip.comp,season=typeof o.season==='number'?o.season:ip.season;
if(!comp||typeof season!=='number')return null;
var id=o.id||'champ:'+comp+':'+season,mine=[];
(Array.isArray(p.awards)?p.awards:[]).forEach(function(a){
if(!isTitle(a)||a.id===id)return;
var q=idParts(a.id),s=typeof a.season==='number'?a.season:q.season;
if(typeof s==='number'&&s<=season)mine.push({comp:a.comp||q.comp,season:s,side:String(a.side||'')});
});
var team=String(o.winner||'').trim(),sameComp=function(s){return mine.filter(function(x){return x.comp===comp&&x.season===s;})[0]||null;};
var prev=sameComp(season-1),prev2=prev?sameComp(season-2):null,kind=null,n=0;
var same=function(x){return!team|| !x.side||x.side.toUpperCase()===team.toUpperCase();};
if(!mine.length)kind='first';
else if(prev&&prev2&&same(prev)&&same(prev2)&&team)kind='three';
else if(prev&&same(prev)&&team)kind='two';
else if(prev&& !same(prev))kind='two_new';
if(!kind&&o.opp){

var opp=String(o.opp).toUpperCase(),was=(Array.isArray(p.history)?p.history:[]).some(function(h){
return h&&typeof h==='object'&&typeof h.season==='number'&&h.season<season&&Array.isArray(h.teams)&&
h.teams.some(function(t){return String(t).toUpperCase()===opp;});
});
if(was)kind='old';
}
if(!kind){
var last=null;
mine.forEach(function(x){if(last===null||x.season>last)last=x.season;});
if(last!==null&&season-last>=3){kind='drought';n=season-last;}
}
if(!kind)return null;
var name=String(p.short||p.name||'He'),teamW=team?titleCase(team):name;
var line=STORY[kind].replace(/\{name\}/g,name).replace(/\{team\}/g,teamW).replace(/\{opp\}/g,o.oppName?String(o.oppName):titleCase(o.opp||''))
.replace(/\{n\}/g,String(n));
var Pn=TC.Pron;
if(Pn&&typeof Pn.fill==='function'){try{line=Pn.fill(line,null,{own:p});}catch(e){}}
return{kind:kind,n:n,line:line};
}
function pending(p){
var b=box(p);
if(!b)return[];
var out=[],ids={};
(Array.isArray(p.awards)?p.awards:[]).forEach(function(a){
if(!isTitle(a)||ids[a.id]||b.seen.indexOf(a.id)>=0)return;
ids[a.id]=1;
var x=info(p,a);
if(x)out.push(x);
});
return out;
}
function pick(list){
if(!Array.isArray(list)|| !list.length)return null;
var bi=0;
for(var i=1;i<list.length;i++)if((RANK[list[i].tier]|0)>=(RANK[list[bi].tier]|0))bi=i;
return{main:list[bi],others:list.filter(function(x,j){return j!==bi;}).map(function(x){return x.title;})};
}

TC.ProTitles={RANK:RANK,init:box,pending:pending,markSeen:markSeen,seen:seen,pick:pick,info:info,isTitle:isTitle,story:story,STORY:STORY};
})(typeof window!=='undefined'?window:globalThis);
