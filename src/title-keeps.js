






























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var KEEP=24,LOOK_LEN=18,KIT_LEN=25,B36='0123456789abcdefghijklmnopqrstuvwxyz';


var HAIR=['bald','buzz','bowl','sidepart','long','bob','ponytail','mohawk','afro','mullet','curtains',
'undercut','curly','bun','receding','spiky','long_curly','high_pony','plait','top_bun','pixie',
'low_pony','long_braid','double_buns','crown_braid','box_braids','cornrows','afro_puff','half_up','waves',
'fringe_bob','sleek_bun','curly_pony'];
var FACIAL=['none','stubble','goatee','mustache','beard','boxed','long_beard','chinstrap','handlebar'];
var BUILD=['thin','average','stocky','tall','heavy'];
var FHW=['none','cap','beanie','sunhat','traffic_cone','headband'];
var GLASSES=['none','square','round','shades','thick','aviators','sport','monocle'];
var DESIGNS=['panels','sides','hoop','sash','yoke','chevron','fade','stripes','classic','halves','whites'];

var BOARD_NAME={fc:'FIRST-CLASS',nt20:'T20',odc:'ONE-DAY CUP',tpl:'TPL',ccup:'CLUB CUP',sch:'SCHOOLS SHIELD'};

function isTitle(a){var PT=TC.ProTitles;return PT&&typeof PT.isTitle==='function'?PT.isTitle(a): !!a&&typeof a.id==='string'&& /^champ:/.test(a.id);}
function upper(s){return String(s===undefined||s===null?'':s).toUpperCase();}
function isHex(v){return typeof v==='string'&& /^#[0-9a-fA-F]{6}$/.test(v);}
function hex6(v,d){return(isHex(v)?v.slice(1):d).toLowerCase();}
function idx(list,v){var i=list.indexOf(v);return B36.charAt(i<0?0:i);}
function at(list,c,d){var i=B36.indexOf(c);return i>=0&&i<list.length?list[i]:d;}
function hashStr(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}



function encLook(a){
if(!a||typeof a!=='object')return'';
return hex6(a.skin,'f1c9a5')+hex6(a.hairColor,'3b2a1e')+idx(HAIR,a.hair)+idx(FACIAL,a.facialHair)+idx(BUILD,a.build)+
idx(FHW,a.fieldHeadwear||'none')+idx(GLASSES,a.glasses)+(a.g==='f'?'f':'m');
}
function decLook(s){
s=String(s||'');
if(s.length!==LOOK_LEN|| !/^[0-9a-f]{12}/.test(s))return null;
var o={skin:'#'+s.slice(0,6),hairColor:'#'+s.slice(6,12),hair:at(HAIR,s.charAt(12),'sidepart'),facialHair:at(FACIAL,s.charAt(13),'none'),
build:at(BUILD,s.charAt(14),'average'),glasses:at(GLASSES,s.charAt(16),'none')};
var fh=at(FHW,s.charAt(15),'none');
if(fh!=='none')o.fieldHeadwear=fh;
if(s.charAt(LOOK_LEN-1)==='f')o.g='f';
return o;
}
function encKit(k){
k=k&&typeof k==='object'?k:{};
return hex6(k.shirt,'2e6fd8')+hex6(k.trousers,'efede4')+hex6(k.accent,'f4c430')+hex6(k.cap,hex6(k.shirt,'1c3f94'))+idx(DESIGNS,k.design||'panels');
}
function decKit(s){
s=String(s||'');
if(s.length!==KIT_LEN|| !/^[0-9a-f]{24}/.test(s))return null;
return{shirt:'#'+s.slice(0,6),trousers:'#'+s.slice(6,12),accent:'#'+s.slice(12,18),cap:'#'+s.slice(18,24),helmet:'#'+s.slice(18,24),
design:at(DESIGNS,s.charAt(24),'panels')};
}


function box(p){
if(!p||typeof p!=='object')return null;
var PT=TC.ProTitles,b=null;
try{b=PT&&typeof PT.init==='function'?PT.init(p):null;}catch(e){b=null;}
if(!b){b=p.titleMo;if(!b||typeof b!=='object')b=p.titleMo={seen:[]};}
if(!Array.isArray(b.ph)){

b.ph=(Array.isArray(p.awards)?p.awards:[]).filter(isTitle).map(function(a){return a.id;});
}
return b;
}
function awardOf(p,id){
var L=p&&Array.isArray(p.awards)?p.awards:[];
for(var i=0;i<L.length;i++)if(L[i]&&L[i].id===id&&isTitle(L[i]))return L[i];
return null;
}
function validRec(r){return!!r&&typeof r==='object'&&typeof r.k==='string';}

function trim(p){
var withX=(Array.isArray(p.awards)?p.awards:[]).filter(function(a){return isTitle(a)&&validRec(a.ph)&&a.ph.x;});
if(withX.length<=KEEP)return 0;
withX.sort(function(a,b){return(a.season|0)-(b.season|0);});
var drop=withX.slice(0,withX.length-KEEP);
drop.forEach(function(a){a.ph.x='';});
return drop.length;
}
function take(p,a,team,o){
o=o||{};
if(!p|| !isTitle(a)||(a.ph&&validRec(a.ph)))return a&&validRec(a.ph)?a.ph:null;
box(p);
var rows=team&&Array.isArray(team.players)?team.players.slice(0,11):[],faces='',me= -1,cap= -1;
rows.forEach(function(r,i){
if(!r)return;
if(r.isPlayer||(p.id!==undefined&&r.id===p.id))me=i;
if(r.captain&&cap<0)cap=i;
});
if(cap<0&&team&&typeof team.captain==='number'&&team.captain>=0&&team.captain<rows.length)cap=team.captain;
if(typeof o.look==='function'&&rows.length){
var all=rows.map(function(r){var ap=null;try{ap=o.look(r,team);}catch(e){ap=null;}return encLook(ap);});
faces=all.every(function(s){return s.length===LOOK_LEN;})?all.join(''):'';
}
var rec={g:String(o.ground||'').split(', ')[0].slice(0,40),k:encKit(team&&team.kit),x:faces,m:me,c:cap<0?(me>=0?me:0):cap};
a.ph=rec;
trim(p);
return rec;
}
function pending(p){
var b=box(p);
if(!b)return[];
return(Array.isArray(p.awards)?p.awards:[]).filter(function(a){return isTitle(a)&&validRec(a.ph)&&b.ph.indexOf(a.id)<0;});
}
function markShown(p,ids){
var b=box(p),n=0;
if(!b)return 0;
(Array.isArray(ids)?ids:[ids]).forEach(function(id){if(typeof id==='string'&&b.ph.indexOf(id)<0){b.ph.push(id);n++;}});
return n;
}
function yearOf(p,s){var y0=p&&typeof p.y0==='number'?p.y0:0;return y0>1900&&typeof s==='number'?y0-1+s:null;}
function titleOf(a){return upper(a.title||String(a.name||'').replace(/\s+champions$/i,'')).trim();}


function trophyOf(p,a){
var PT=TC.ProTitles,t=null;
try{var x=PT&&typeof PT.info==='function'?PT.info(p,a):null;t=x?x.trophy:null;}catch(e){t=null;}
t=t||a.shape||null;
return/^(urn|bats|bowl|plate)$/.test(String(t))?t:'urn';
}
function photo(p,id){
var a=awardOf(p,id);
if(!a|| !validRec(a.ph))return null;
var r=a.ph,x=typeof r.x==='string'?r.x:'',faces=null;
if(x.length===LOOK_LEN*11||(x.length&&x.length%LOOK_LEN===0)){
faces=[];
for(var i=0;i<x.length;i+=LOOK_LEN)faces.push(decLook(x.slice(i,i+LOOK_LEN)));
if(faces.some(function(f){return!f;}))faces=null;
}
var n=faces?faces.length:11;
var me=typeof r.m==='number'&&r.m>=0&&r.m<n?r.m: -1,cap=typeof r.c==='number'&&r.c>=0&&r.c<n?r.c:(me>=0?me:0);
return{id:a.id,rec:r,title:titleOf(a),side:upper(a.side||''),season:a.season,year:yearOf(p,a.season),ground:String(r.g||''),
kit:decKit(r.k),faces:faces,n:n,me:me,cap:cap,seed:hashStr(a.id),trophy:trophyOf(p,a)};
}
function bytes(p){
var n=0;
(p&&Array.isArray(p.awards)?p.awards:[]).forEach(function(a){if(a&&a.ph)n+=JSON.stringify(a.ph).length+6;});
if(p&&p.titleMo&&Array.isArray(p.titleMo.ph))n+=JSON.stringify(p.titleMo.ph).length+6;
return n;
}


var COLS={champ:{bg:'#14264A',fg:'#F2C230',ac:'#F2C230',ink:'#F4ECD8'},honours:{bg:'#1F4D35',fg:'#F4ECD8',ac:'#C9A44A',ink:'#E6D9B8'}};
function boardName(a){
var c=a.comp||String(a.id).split(':')[1]||'',D=TC.ProData,cc=D&&D.COMPETITIONS?D.COMPETITIONS[c]:null;
if(BOARD_NAME[c])return BOARD_NAME[c];
var t=titleOf(a);
if(cc&&cc.short&&String(cc.short).length<=12&&cc.level!=='club')return upper(cc.short);
return t.length<=22?t:cc&&cc.short?upper(cc.short):'';
}
function board(p,fm){
if(!p|| !fm||(fm.home!=='A'&&fm.home!=='B')|| !fm.teams)return null;
var T=fm.teams[fm.home],side=upper(T&&T.name).trim(),season=typeof p.season==='number'?p.season:0;
if(!side|| !season)return null;
var won=(Array.isArray(p.awards)?p.awards:[]).filter(function(a){
return isTitle(a)&&typeof a.season==='number'&&a.season<season&&upper(a.side).trim()===side;
});
if(!won.length)return null;
won.sort(function(a,b){return a.season-b.season;});
var last=won[won.length-1],yr=function(s){var y=yearOf(p,s);return y?String(y):'SEASON '+s;};
if(last.season===season-1){
return{kind:'champ',sub:boardName(last),text:'CHAMPIONS '+yr(last.season),season:last.season,side:side,cols:COLS.champ};
}
var ys=[];
won.forEach(function(a){var y=yr(a.season);if(ys.indexOf(y)<0)ys.push(y);});
return{kind:'honours',sub:side.length<=24?side:upper(T.short||side).slice(0,24),text:'CHAMPIONS '+ys.slice(-3).join(' · '),season:last.season,side:side,cols:COLS.honours};
}

TC.TitleKeeps={KEEP:KEEP,LOOK_LEN:LOOK_LEN,KIT_LEN:KIT_LEN,LISTS:{hair:HAIR,facialHair:FACIAL,build:BUILD,fieldHeadwear:FHW,glasses:GLASSES,design:DESIGNS},
init:box,take:take,pending:pending,markShown:markShown,photo:photo,bytes:bytes,board:board,
encLook:encLook,decLook:decLook,encKit:encKit,decKit:decKit,yearOf:yearOf};
})(typeof window!=='undefined'?window:globalThis);
