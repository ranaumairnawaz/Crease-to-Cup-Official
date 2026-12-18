






































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var U=TC.Util;

var SKIN={porcelain:'#F3D7C2',fair:'#F1C9A5',tan:'#E0AC80',olive:'#C68A5E',brown:'#8D5A3B',deep:'#5C3A26'};
var HAIR={dark:'#3B2A1E',black:'#1A1A1A',ginger:'#B5532A',blond:'#D8B26A',grey:'#9C9C9C',mid:'#5A3A22',white:'#DAD6CF'};
var BROW_FOR={'#3B2A1E':'#2A1C12','#1A1A1A':'#121212','#B5532A':'#853A1B','#D8B26A':'#9C7A3C','#9C9C9C':'#6E6E6E','#5A3A22':'#3A2414','#DAD6CF':'#8E8A84'};

var REGIONS=['eng','aus','sas','wi','afr','home'];
var TIERS=['school','club','pro','intl'];
var NATION_REGION={
ENG:'eng',IRE:'eng',IRL:'eng',SCO:'eng',WAL:'eng',NED:'eng',HOL:'eng',DEN:'eng',GER:'eng',ITA:'eng',JER:'eng',GUE:'eng',
AUS:'aus',NZ:'aus',NZL:'aus',PNG:'aus',FIJ:'aus',SAM:'aus',VAN:'aus',
IND:'sas',PAK:'sas',SL:'sas',SRI:'sas',LKA:'sas',BAN:'sas',BGD:'sas',AFG:'sas',NEP:'sas',UAE:'sas',OMA:'sas',
HK:'sas',HKG:'sas',MAS:'sas',SIN:'sas',KUW:'sas',QAT:'sas',BHR:'sas',
WI:'wi',WIN:'wi',WIS:'wi',JAM:'wi',BAR:'wi',TRI:'wi',GUY:'wi',
SA:'afr',RSA:'afr',ZAF:'afr',ZIM:'afr',NAM:'afr',KEN:'afr',UGA:'afr',NGR:'afr',NIG:'afr',TAN:'afr',RWA:'afr',BOT:'afr'
};
var LEVEL_TIER={school:'school',club:'club',international:'intl',intl:'intl'};




function E(name,g,skin,hair,hc,age,x){return{name:name,g:g,skin:skin,hair:hair,hc:hc,age:age,x:x||{}};}
var POOLS={
eng:{
local:[
E('Graham Pockley','m','fair','receding','grey',62,{gl:'square',build:'stocky',fh:'mustache',hat:'wide'}),
E('Trevor Ansell','m','porcelain','sidepart','mid',51,{brows:'worried',hat:'cap'}),
E('Vikesh Mistry','m','olive','buzz','black',46,{gl:'round',hat:'floppy'}),
E('Sandra Pilbeam','f','fair','bob','grey',58,{gl:'round',brows:'thin_arch',hat:'wide'}),
E('Hazel Crouchley','f','porcelain','waves','ginger',44,{brows:'soft_straight',hat:'floppy'}),
E('Joy Okafor-Lane','f','brown','long_curly','black',49,{brows:'rounded',hat:'wide'})
],
panel:[
E('Alistair Brackenbury','m','fair','sidepart','grey',57,{gl:'square',head:'long',hat:'wide'}),
E('Derek Haddleston','m','porcelain','bald','grey',61,{fh:'mustache',build:'stocky',hat:'wide'}),
E('Martin Thackery','m','fair','buzz','dark',47,{brows:'thick',hat:'cap'}),
E('Ranjit Lodhia','m','olive','sidepart','black',52,{gl:'square',fh:'mustache',hat:'wide'}),
E('Helen Ashdown','f','fair','fringe_bob','blond',45,{brows:'thin_arch',hat:'wide'}),
E('Gillian Morrow','f','porcelain','bob','grey',56,{gl:'round',brows:'short_soft',hat:'wide'}),
E('Ruth Cattermole','f','tan','half_up','mid',41,{brows:'tapered',hat:'wide'})
]
},
aus:{
local:[
E('Barry Kettle','m','tan','receding','blond',60,{build:'heavy',fh:'mustache',hat:'floppy'}),
E('Darren Moffitt','m','fair','buzz','mid',45,{gl:'shades',hat:'wide'}),
E('Tama Rewiti','m','brown','curly','black',50,{build:'stocky',hat:'floppy'}),
E('Kylie Brennock','f','tan','waves','blond',47,{brows:'thin_arch',hat:'floppy'}),
E('Leanne Gorrie','f','fair','bob','grey',59,{gl:'square',brows:'soft_straight',hat:'wide'}),
E('Mere Huriwai','f','brown','long','black',43,{brows:'rounded',hat:'floppy'})
],
panel:[
E('Ross Drabble','m','fair','sidepart','grey',55,{gl:'square',hat:'wide'}),
E('Stuart Peverell','m','porcelain','bald','ginger',58,{fh:'mustache',build:'stocky',hat:'wide'}),
E('Craig Nankervis','m','tan','buzz','dark',44,{gl:'shades',hat:'cap'}),
E('Hemi Tautahi','m','brown','sidepart','black',49,{brows:'thick',hat:'wide'}),
E('Megan Lockyer','f','fair','half_up','mid',42,{brows:'high_arch',hat:'wide'}),
E('Sharon Twigg','f','tan','fringe_bob','grey',54,{gl:'round',brows:'soft_straight',hat:'wide'}),
E('Bronwyn Coker','f','porcelain','long_curly','ginger',46,{brows:'feathered',hat:'wide'})
]
},
sas:{
local:[
E('Suresh Pandit','m','olive','receding','grey',61,{gl:'square',fh:'mustache',hat:'cap'}),
E('Anil Bhatkal','m','brown','sidepart','black',48,{fh:'mustache',build:'stocky',hat:'wide'}),
E('Mizanur Talukder','m','brown','buzz','black',44,{gl:'round',hat:'cap'}),
E('Meena Joshi','f','olive','long','black',52,{gl:'round',brows:'high_arch',hat:'wide'}),
E('Sunita Bedi','f','tan','half_up','black',46,{brows:'thin_arch',hat:'floppy'}),
E('Rubina Chaudhry','f','olive','fringe_bob','dark',41,{brows:'tapered',hat:'wide'})
],
panel:[
E('Vinod Pathare','m','brown','sidepart','grey',56,{gl:'square',fh:'mustache',hat:'wide'}),
E('Lalith Pathirage','m','brown','receding','black',52,{fh:'mustache',head:'long',hat:'wide'}),
E('Asif Durrani','m','tan','buzz','grey',59,{fh:'mustache',gl:'square',build:'stocky',hat:'cap'}),
E('Prakash Hegde','m','olive','sidepart','black',45,{gl:'shades',hat:'wide'}),
E('Deepa Raghavan','f','brown','long','black',47,{brows:'high_arch',hat:'wide'}),
E('Shirin Qazi','f','tan','bob','dark',43,{gl:'round',brows:'arched',hat:'wide'}),
E('Nilmini Abeykoon','f','brown','waves','grey',55,{brows:'soft_straight',hat:'wide'})
]
},
wi:{
local:[
E('Desmond Lashley','m','deep','buzz','grey',63,{gl:'square',fh:'mustache',hat:'wide'}),
E('Winston Bascombe','m','brown','bald','black',54,{build:'stocky',hat:'floppy'}),
E('Cedric Ollivant','m','deep','afro','black',46,{hat:'cap'}),
E('Marcia Thwaites','f','deep','long_curly','black',50,{brows:'rounded',hat:'wide'}),
E('Paulette Seecharan','f','olive','bob','black',45,{gl:'round',brows:'thin_arch',hat:'floppy'}),
E('Joycelyn Gooding','f','brown','fringe_bob','grey',58,{brows:'short_soft',hat:'wide'})
],
panel:[
E('Errol Hinkson','m','deep','bald','grey',58,{fh:'mustache',gl:'square',hat:'wide'}),
E('Lionel Fergus','m','brown','buzz','black',48,{hat:'wide'}),
E('Rawle Skeete','m','deep','buzz','grey',55,{build:'stocky',gl:'shades',hat:'cap'}),
E('Vernon Toppin','m','brown','receding','black',51,{fh:'mustache',hat:'wide'}),
E('Simone Bayley','f','deep','waves','black',44,{brows:'high_arch',hat:'wide'}),
E('Natalie Bynoe','f','brown','long_curly','black',41,{brows:'tapered',hat:'wide'}),
E('Karen Ifill','f','deep','bob','grey',53,{gl:'round',brows:'rounded',hat:'wide'})
]
},
afr:{
local:[
E('Pieter Odendal','m','fair','receding','blond',57,{fh:'mustache',build:'heavy',hat:'floppy'}),
E('Themba Ngcobo','m','deep','buzz','black',48,{gl:'square',hat:'wide'}),
E('Johan Kotzenberg','m','tan','sidepart','grey',61,{gl:'square',hat:'floppy'}),
E('Nomsa Khumalo','f','deep','long_curly','black',46,{brows:'rounded',hat:'floppy'}),
E('Marietjie Steyl','f','fair','bob','blond',55,{gl:'round',brows:'thin_arch',hat:'wide'}),
E('Ruvimbo Chikwanha','f','brown','half_up','black',42,{brows:'tapered',hat:'floppy'})
],
panel:[
E('Sipho Mabaso','m','deep','bald','black',52,{build:'stocky',hat:'wide'}),
E('Gerrit Visagie','m','fair','sidepart','grey',59,{fh:'mustache',gl:'square',hat:'wide'}),
E('Tatenda Mukwena','m','brown','buzz','black',45,{gl:'shades',hat:'cap'}),
E('Hennie Lombaard','m','tan','receding','grey',63,{build:'stocky',hat:'wide'}),
E('Lindiwe Dlamuka','f','deep','bob','black',44,{brows:'high_arch',hat:'wide'}),
E('Annelie Coetzer','f','fair','waves','blond',48,{brows:'soft_straight',hat:'wide'}),
E('Precious Mafukidze','f','brown','fringe_bob','grey',56,{gl:'round',brows:'rounded',hat:'wide'})
]
},
home:{

local:[
'Reg Tolley','Marjorie Fitch',
E('Clive Pennyfeather','m','fair','sidepart','grey',64,{gl:'square',head:'long',hat:'wide'}),
E('Norman Bilk','m','tan','bald','dark',55,{fh:'mustache',build:'stocky',hat:'cap'}),
E('Dot Haverstock','f','porcelain','bob','white',66,{gl:'round',brows:'soft_straight',hat:'wide'}),
E('Wendy Prowse','f','brown','waves','dark',48,{brows:'thin_arch',hat:'floppy'}),


E('Prakash Dalvi','m','olive','receding','grey',61,{fh:'mustache',gl:'square',build:'stocky',hat:'wide'}),
E('Javed Mooraj','m','brown','sidepart','grey',58,{fh:'boxed',head:'long',hat:'floppy'}),
E('Farzana Tirmizi','f','brown','long','black',46,{gl:'round',brows:'rounded',hat:'wide'})
]
}
};


var REC={};
function dataUmp(name){
var L=(TC.Data&&TC.Data.UMPIRES)||[];
for(var i=0;i<L.length;i++)if(L[i]&&L[i].name===name)return L[i];
return null;
}
function lookOf(e){
var x=e.x,hc=HAIR[e.hc]||HAIR.dark,f=e.g==='f';
var seed=U.hashString('ump:'+e.name);
var look={
skin:SKIN[e.skin]||SKIN.fair,height:typeof x.h==='number'?x.h:f?0.97:1.0,
build:x.build||'average',headShape:x.head||(f?'oval':'round'),
hair:e.hair,hairColor:hc,brows:x.brows||(f?'thin_arch':'thick'),browColor:BROW_FOR[hc]||'#2A1C12',
eyes:{size:1.0,lid:typeof x.lid==='number'?x.lid:f?0.44:0.5,pupil:0.27,bloodshot:0,bags:typeof x.bags==='number'?x.bags:f?0.25:0.4},
facialHair:f?'none':x.fh||'none',glasses:x.gl||'none',mouth:x.mouth||((seed&3)===0?(f?'smirk':'frown'):'flat'),
headwear:'umpire_hat'
};
if(f){

if(TC.LookTags)TC.LookTags.fix(look,'f');else look.g='f';
if(TC.WomenLook)TC.WomenLook.mark(look);
look.browColor=shadeHex(hc,0.68)||look.browColor;
}
return look;
}
function shadeHex(hex,k){
var m= /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(hex||''));
if(!m)return null;
var o='#';
for(var i=1;i<=3;i++){var v=Math.max(0,Math.min(255,Math.round(parseInt(m[i],16)*k)));o+=(v<16?'0':'')+v.toString(16);}
return o.toUpperCase();
}

function recordOf(e,region){
var name=typeof e==='string'?e:e.name,key=region+':'+name;
if(REC[key])return REC[key];
var r;
if(typeof e==='string'){
var d=dataUmp(name);
r=d?{name:d.name,short:d.short,bowl:null,look:d.look,seed:d.seed}:{name:name,short:name.split(' ').pop().toUpperCase(),bowl:null,look:{},seed:U.hashString(name)};
if(d&&d.g==='f')r.g='f';
r.ump={key:key,region:region,hat:'wide',g:d&&d.g==='f'?'f':'m'};
}else{
r={name:name,short:name.split(' ').pop().toUpperCase(),bowl:null,look:lookOf(e),seed:U.hashString('ump:'+name),g:e.g};


if(e.hc==='grey'||e.hc==='white')r.age=e.age;
r.ump={key:key,region:region,hat:e.x.hat||'wide',g:e.g};
}
REC[key]=r;
return r;
}


function nationIn(s){
if(typeof s!=='string'|| !s)return null;
var parts=s.toUpperCase().split(/[^A-Z]+/);
for(var i=0;i<parts.length;i++)if(NATION_REGION[parts[i]])return parts[i];
return null;
}
function nationOfTeam(t){
if(!t||typeof t!=='object')return null;
var n=t.nation&&typeof t.nation==='object'?t.nation.code:t.nation;
var tries=[n,t.country,t.ref,t.code,t.id];
for(var i=0;i<tries.length;i++){
var c=typeof tries[i]==='string'&&NATION_REGION[tries[i].toUpperCase()]?tries[i].toUpperCase():(i<3?nationIn(tries[i]):null);
if(c)return c;
}
return null;
}
function regionOf(code){return typeof code==='string'?NATION_REGION[code.toUpperCase()]||null:null;}
function tierOf(level){
if(typeof level!=='string'|| !level)return null;
var l=level.toLowerCase();
return LEVEL_TIER[l]||'pro';
}
function venueMeta(v){
if(v&&typeof v==='object')return v;
var L=TC.Stadium&&TC.Stadium.VENUES;
if(typeof v==='string'&&L)for(var i=0;i<L.length;i++)if(L[i]&&L[i].id===v)return L[i];
return null;
}
function femaleShare(teams){
var n=0,f=0;
(teams||[]).forEach(function(t){
((t&&t.players)||[]).forEach(function(p){
if(!p)return;
n++;


if(p.g==='f')f++;
});
});
return n?f/n:0;
}
function context(o){
o=o||{};
var vm=venueMeta(o.venue),teams=(o.teams||[]).filter(Boolean);
var region=regionOf(o.country)||(vm&&regionOf(vm.country))||null;
if(!region){
var rs=teams.map(function(t){return regionOf(nationOfTeam(t));}).filter(Boolean);
region=rs.length?rs[0]:null;
}
if(!region&&o.pro&&typeof o.pro==='object')region=regionOf(o.pro.nation&&typeof o.pro.nation==='object'?o.pro.nation.code:o.pro.nation);
var tier=tierOf(o.level);
if(!tier)tier=o.event?'intl':vm&&(vm.kind==='village'||vm.kind==='club')?'club':vm?'pro':'club';
var women=o.women!==undefined? !!o.women:femaleShare(teams)>0.5;
var seed=typeof o.seed==='number'&&isFinite(o.seed)?o.seed>>>0
:U.hashString([vm?vm.id:o.venue||'',teams.map(function(t){return t.id||t.name||'';}).join('|'),o.level||''].join('#'));
return{region:region||'home',tier:tier,women:women,format:typeof o.format==='string'?o.format.toUpperCase():null,seed:seed};
}
function poolFor(region,tier){
var P=POOLS[region]||POOLS.home;
return(tier==='school'||tier==='club'|| !P.panel?P.local:P.panel).map(function(e){return recordOf(e,POOLS[region]?region:'home');});
}
var WOMAN_SHARE={school:0.35,club:0.2,pro:0.12,intl:0.12};
function forMatch(c){
if(!c|| !c.tier|| !c.region)c=context(c);
var pool=poolFor(c.region,c.tier),r=U.makeRng((U.hashString('umpires:'+c.region+':'+c.tier)^(c.seed>>>0))>>>0||1);
var pW=c.women?0.85:WOMAN_SHARE[c.tier]||0.12,out=[];
for(var k=0;k<2;k++){

var wantF=r()<(c.women&&k===1&&out[0].ump.g!=='f'?0.95:pW);
var fit=pool.filter(function(p){return out.indexOf(p)<0&&(p.ump.g==='f')===wantF;});
if(!fit.length)fit=pool.filter(function(p){return out.indexOf(p)<0;});
var pick=fit[Math.floor(r()*fit.length)%fit.length];
out.push(pick);
}
out.forEach(function(p){p.dress=dress(p,c);p.ump.tier=c.tier;});
return out;
}


var COAT={shirt:'#F2EFE6',trousers:'#2A2D35',accent:'#1E2026',shoe:'#1D1D21'};
var SWEATERS=['#2B3856','#6A2C36','#2E4A3B','#4A4D55','#BDB39C','#3D5A80'];
var TEACHER_SHIRT=['#EEF0F2','#CFE0F0','#EEF0F2'];
var TIES=['#7B2633','#1F2E4F','#2E4A3B','#5B4A2E'];
var SLACKS=['#55585F','#7C7462','#2A2D35'];
var SUNHATS=['#C9B994','#E9E5DA','#B9AD8A'];
var CLUB_TROUSERS=['#2A2D35','#55585F','#1E1F24'];

var PRO_SHIRTS=[['#22355E','#7DB7E8','#F1EEE6'],['#8EBBE3','#22355E','#F1EEE6'],['#1E4D3A','#B5D334','#F1EEE6'],['#5B2338','#E9B44C','#F1EEE6']];
var INTL_WHITE_BALL=[['#1A1C21','#25B3A8','#1A1C21'],['#1A1C21','#E0484F','#1A1C21'],['#1D3F86','#6CC4F0','#F1EEE6']];
var INTL_TEST=['#F4F3EF','#1D2B4A','#F3F1EA'];
function pickOf(list,h){return list[(h>>>0)%list.length];}
function dress(rec,c){
c=c||{};
var h=U.hashString('dress:'+rec.name),m=(c.seed>>>0)^U.hashString('panel:'+(c.format||'')+':'+c.tier);
var hat=rec.ump&&rec.ump.hat||'wide',kit,hw;
if(c.tier==='school'){
kit={shirt:pickOf(SWEATERS,h),trousers:pickOf(SLACKS,h>>>3),accent:'#1E2026',shoe:'#4A3426',
style:'sweater',lapel:pickOf(TEACHER_SHIRT,h>>>5),tie:pickOf(TIES,h>>>7),umpHat:pickOf(SUNHATS,h>>>9)};
hw='sunhat';
}else if(c.tier==='club'){
kit={shirt:COAT.shirt,trousers:pickOf(CLUB_TROUSERS,h>>>3),accent:COAT.accent,shoe:COAT.shoe};
hw=hat==='floppy'?'sunhat':hat==='cap'?'cap':'umpire_hat';
if(hw!=='umpire_hat')kit.umpHat='#EEEBE2';
}else{
var P=c.tier==='intl'?(c.format==='TEST'?INTL_TEST:pickOf(INTL_WHITE_BALL,m)):pickOf(PRO_SHIRTS,m);
kit={shirt:P[0],trousers:'#1F222A',accent:P[1],shoe:'#16171B',style:'shirt'};
hw=hat==='cap'?'cap':'umpire_hat';
kit.umpHat=hw==='cap'?P[0]:P[2];
kit.band=P[1];
}
return{kit:kit,headwear:hw};
}


function names(){
var out=[];
REGIONS.forEach(function(rg){
var P=POOLS[rg];
['local','panel'].forEach(function(k){(P[k]||[]).forEach(function(e){out.push(typeof e==='string'?e:e.name);});});
});
return out;
}

TC.Umpires={
REGIONS:REGIONS,TIERS:TIERS,POOLS:POOLS,NATION_REGION:NATION_REGION,WOMAN_SHARE:WOMAN_SHARE,
context:context,forMatch:forMatch,dress:dress,regionOf:regionOf,tierOf:tierOf,nationOfTeam:nationOfTeam,
pool:poolFor,names:names
};
})(typeof window!=='undefined'?window:globalThis);
