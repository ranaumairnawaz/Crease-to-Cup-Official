






































(function(root){
'use strict';
var TC=root.TC=root.TC||{};






var TIERS={
club:{id:'club',stand:'none',dur:3.9,short:2.6,take:0.9,up:1.7,men:{high:7,mid:6,low:5,potato:3},official:true,
crowd:0.3,ovation:0.25,cheer:0,claps:true,chime:false,flare:false,pyro:false,screen:'CHAMPIONS!',trophyScale:0.62,flashes:false,
kicker:'CHAMPIONS',line:'One committee member, one small cup, polite applause from the boundary.'},
domestic:{id:'domestic',stand:'table',dur:4.9,short:3.2,take:0.7,up:1.7,men:{high:8,mid:6,low:4,potato:2},official:false,
crowd:0.7,ovation:0.6,cheer:0.6,claps:false,chime:true,flare:false,pyro:false,screen:'CHAMPIONS!',trophyScale:0.85,flashes:false,
kicker:'CHAMPIONS',line:'The captain lifts it and the team crowds in.'},



stage:{id:'stage',stand:'stage',dur:5.2,short:3.4,take:0.7,up:1.75,men:{high:8,mid:6,low:4,potato:2},official:false,
crowd:0.9,ovation:0.85,cheer:0.85,claps:false,chime:true,flare:true,pyro:false,screen:'CHAMPIONS!',trophyScale:0.92,flashes:true,
kicker:'CHAMPIONS',line:'The full stage and the lamps, the crowd on its feet. The big bangs are kept for a World Cup.'},

big:{id:'big',stand:'stage',dur:5.8,short:3.6,take:0.7,up:1.75,men:{high:8,mid:6,low:4,potato:2},official:false,
crowd:1,ovation:1,cheer:1,claps:false,chime:true,flare:true,pyro:true,screen:'CHAMPIONS!',trophyScale:1,flashes:true,
kicker:'CHAMPIONS',line:'The captain lifts it. The coach stands at the back, as is traditional, and claps the exact right amount.'}
};


var LAP={club:3.2,domestic:3.6,stage:4.2,big:4.6,short:2.4};
var IDS=['club','domestic','stage','big'];

var SKIP_AFTER=2;



var COMPS={
spl:'club',
sch:'club',
ccup:'club',
nt20:'domestic',fc:'domestic',atour:'domestic',
odc:'domestic',
aser:'domestic',
tpl:'stage',
t20i:'stage',odi:'stage',test:'stage',
t20wc:'big',odiwc:'big',
champions:'stage',tcfinal:'stage',cce:'stage',ccw:'stage',
wcq:'stage',
dcup:'domestic',ofl:'domestic',

bbf:'domestic',dlt:'domestic',sat:'domestic',nzs:'domestic',sup:'domestic',hat:'domestic',spi:'domestic',crn:'domestic',wpl:'domestic',mjl:'domestic',
acl:'domestic',mom:'domestic',gtl:'domestic',


u19odi:'domestic',u19test:'domestic',u19wc:'domestic',u19q:'domestic'
};


var EVENT_KINDS={world_cup:'big',t20_world_cup:'big',champions_cup:'stage',test_final:'stage',continental_cup:'stage'};


var MODES={worldcup:'big',worldcup_short:'stage',make:'stage',pnp:'club',custom:'domestic',quick:null,sixsmash:null,superover:null,lastover:null,bowlout:null,nets:null,practise:null,scenario:null,daily:null};


var TOUR={backyard:'club',sunday:'club',district:'club',national:'domestic',world:'stage',1:'club',2:'club',3:'club',4:'domestic',5:'stage'};
var LEVELS={club:'club',school:'club',local:'club',village:'club',domestic:'domestic',franchise:'stage',provincial:'domestic',u19:'domestic',international:'stage'};

var REFS={club:'club',dom:'domestic',tpl:'stage',u19:'domestic',nat:'stage',lg:'domestic'};

function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}


function tier(ctx){
ctx=ctx&&typeof ctx==='object'?ctx:{};
var ev=ctx.event&&typeof ctx.event==='object'?ctx.event:null;
if(ev&&ev.kind==='youth')return'domestic';
if(ev&&ev.id&&has(COMPS,ev.id))return COMPS[ev.id];
if(ev&&has(EVENT_KINDS,ev.kind))return EVENT_KINDS[ev.kind];
if(ctx.compId&&has(COMPS,ctx.compId))return COMPS[ctx.compId];
if(ctx.mode&&has(MODES,ctx.mode))return MODES[ctx.mode];
if(ctx.tour!==undefined&&ctx.tour!==null&&has(TOUR,String(ctx.tour)))return TOUR[String(ctx.tour)];
var lv=ctx.level?String(ctx.level).toLowerCase():'';
if(lv&&has(LEVELS,lv))return LEVELS[lv];
var ref=ctx.ref?String(ctx.ref):'',i=ref.indexOf(':');
if(i>0&&has(REFS,ref.slice(0,i)))return REFS[ref.slice(0,i)];
var t=String(ctx.title||(ev&&ev.title)||'').toUpperCase();
if(/T20 WORLD CUP|^WORLD CUP|WOMEN'S WORLD CUP|WOMEN'S T20 WORLD CUP/.test(t)&& !/QUALIFIER|UNDER-19/.test(t))return'big';
if(/CHAMPIONS CUP|TEST CHAMPIONSHIP|SERIES|CONTINENTAL|MONSOON|ATLANTIC/.test(t))return'stage';
if(/CLUB|SUBURBAN|SCHOOL|VILLAGE|SUNDAY|BACKYARD/.test(t))return'club';

var LG=TC.ProData&&TC.ProData.LEAGUE_NAMES;
if(LG)for(var lc in LG)if(has(LG,lc)&&t.indexOf(LG[lc][1])>=0)return'club';
return ev?'stage':'domestic';
}
function spec(id){
var s=TIERS[has(TIERS,id)?id:'stage'],out={},k;
for(k in s)if(has(s,k))out[k]=s[k]&&typeof s[k]==='object'?JSON.parse(JSON.stringify(s[k])):s[k];
return out;
}

var SHORT_OVERS=5;

function endFor(ctx){
var c=ctx||{},ov=typeof c.overs==='number'&&isFinite(c.overs)&&c.overs>0?c.overs:null;
if(!c.lost)return{full:true,why:'not a loss'};
if(c.milestone)return{full:true,why:'a career milestone'};
if(c.test)return{full:true,why:'a Test'};
if(c.final)return{full:true,why:'a final'};
if(c.decider)return{full:true,why:'a decider'};
if(c.scenario)return{full:false,why:'a scenario lost'};
if(ov!==null&&ov<=SHORT_OVERS)return{full:false,why:'a short match lost'};
return{full:true,why:'a long match'};
}

function replayFor(ctx){
var c=ctx||{};
if(c.kind==='runout'||c.kind==='stumping')return{full:true,why:c.kind==='runout'?'a run out':'a stumping'};
if(c.review)return{full:true,why:'a review'};
if(c.hatTrick)return{full:true,why:'a hat-trick'};
if(c.decider)return{full:true,why:'the deciding wicket'};
if(c.first)return{full:true,why:'the first wicket replayed'};
return{full:false,why:'one angle'};
}


function lap(id,short){return short?LAP.short:LAP[has(LAP,id)?id:'stage'];}


var SEEN_KEY='tonk.cer.seen.v1',seenMem=null;
function seenAll(){
if(seenMem)return seenMem;
seenMem={};
try{
var raw=root.localStorage?root.localStorage.getItem(SEEN_KEY):null,o=raw?JSON.parse(raw):null;
if(o&&typeof o==='object')IDS.concat(['end']).forEach(function(k){if(o[k])seenMem[k]=1;});
}catch(e){}
return seenMem;
}
function seen(id){return!!seenAll()[id];}
function markSeen(id){
var s=seenAll();
if(s[id])return false;
s[id]=1;
try{if(root.localStorage)root.localStorage.setItem(SEEN_KEY,JSON.stringify(s));}catch(e){}
return true;
}

TC.Ceremony={TIERS:TIERS,IDS:IDS,COMPS:COMPS,MODES:MODES,TOUR:TOUR,LEVELS:LEVELS,EVENT_KINDS:EVENT_KINDS,SKIP_AFTER:SKIP_AFTER,LAP:LAP,
tier:tier,spec:spec,seen:seen,markSeen:markSeen,lap:lap,
SHORT_OVERS:SHORT_OVERS,endFor:endFor,replayFor:replayFor,
_resetSeen:function(){seenMem=null;try{if(root.localStorage)root.localStorage.removeItem(SEEN_KEY);}catch(e){}}};
})(typeof window!=='undefined'?window:globalThis);
