














































































































(function(TC){
'use strict';
var PL={};


var T=PL.TUNE={
ageOpen:15,
senior:1,
cap:5,capIntl:2,capPakAbroad:4,
local:4,


assoc:4,assocLeagues:{wpl:1,dlt:1,mjl:1,acl:1},assocNations:{NAM:1,AFG:1,IRE:1,SCO:1,NED:1,USA:1,ZIM:1,
NEP:1,CAN:1,UAE:1,OMA:1,ITA:1,PNG:1},






strength:{on:true,a:0.5,b:0.55,lo:0.72,intl:true,assocFull:true,say:55,sayGap:1.5},
assocAgent:0.3,
assocAge:18,
young:6,
green:[10,4],
prodigyOvr:55,
fame:10,
formN:10,
need:1.5,
noise:1,
lift:2,
draws:64,
base:{most:{bar:3,step: -1},fair:{bar:0,step:0},any:{bar: -2,step:1}},


slabs:{uncapped:[50000,40000,30000],capped:[200000,150000,100000,75000]},
bands:[['GOLD',8,10],['SILVER',4,6],['BRONZE',1,3],['TIN',-999,1]],
read:{likely:0.7,toss:0.3},
agentTpl:0.08,
agentHome:0.3,
retain:60,
ban:2,
tplLen:[1,2,2,3],
dev:30000,
intlWeeks:[[18,23],[39,47]],
nightsKeep:20
};


function num(v,d){var n=Number(v);return isFinite(n)?n:d===undefined?0:d;}
function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function arr(v){return Array.isArray(v)?v:[];}
function str(v){return v===null||v===undefined?'':String(v);}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function hash(s){s=str(s);var x=2166136261;for(var i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619);}return x>>>0;}
function rngFor(seed){
var a=hash(seed)||1;
return function(){a=(a+0x6D2B79F5)|0;var t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
}
function normal(rng){var u=Math.max(1e-9,rng()),v=rng();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
function PD(){return TC.ProData;}
function Pro(){return TC.Pro||null;}
function H(){var P=Pro();return P&&P._lg?P._lg:null;}
function Cal(){return TC.ProCal||null;}


var WEEK0={school:[1,9],club:[1,9],ccup:[10,17],dom1:[10,14],fc:[15,17],intl1:[18,20],test:[21,23],atour:[21,23],odc:[18,23],
dom2:[24,29],tpl:[30,38],intl2:[39,41],fcf:[40,40],tcf:[41,41],intl3:[42,44],wc:[42,47]};
PL._WEEK0=WEEK0;
function rangeOf(p,id){
var C=Cal(),o=p&&p.cur&&p.cur.order===2?2:1,r=C?C.weekRange(id,o):null;
if(r)return r;
var W=TC.World&&TC.World.WEEKS;
if(W&&W[id]&&o===2)return W[id];
if(/^lg/.test(str(id))){var L=lgOf(str(id).slice(2));return L?L.weeks:null;}
return WEEK0[id]||null;
}
function fill(t,v){return TC.tidy(str(t).replace(/\{(\w+)\}/g,function(m,k){return v&&v[k]!==undefined&&v[k]!==null?String(v[k]):m;}));}
function pickLine(list,seed){return list.length?list[hash(seed)%list.length]:'';}
function money(n){var P=Pro();if(P&&typeof P.money==='function'){try{return P.money(n);}catch(e){}}return'T$'+Math.round(num(n,0)/1000)+'k';}
function leagues(){var D=PD();return D&&Array.isArray(D.LEAGUES)?D.LEAGUES:[];}
function lgOf(id){var L=leagues();for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null;}
function compName(L){var c=PD().COMPETITIONS[L.id];return c&&c.name?c.name:L.name;}
function sideOf(ref){var id=str(ref).split(':')[1];return id&&PD().leagueSide?PD().leagueSide(id):null;}
function ac(p,slot,s){var h=H();return h?h.activeContract(p,slot,s):null;}
function nationName(code){var n=PD().nation(code);return n?n.name:str(code);}
var EMPTY={v:1,reg:{},deals:{},nights:[],ban:{},seen:{},out:{},held:{}};
function G0(p){return p&&isObj(p.lg)&&p.lg.v===1?p.lg:EMPTY;}
function G(p){
if(!isObj(p.lg)||p.lg.v!==1)p.lg={v:1,reg:{},deals:{},nights:[],ban:{},seen:{ab:1},out:{},held:{}};
return p.lg;
}
function regOf(p,id,s){var r=G0(p).reg[s];return r&&r[id]?r[id]:null;}
function dealOf(p,id,s){var d=G0(p).deals[s];return d&&d[id]?d[id]:null;}
function held(p,id,s){return!!G0(p).held[id+':'+s];}


function edition(p,L){return L.night>0?num(p.season,1):num(p.season,1)+1;}




PL.l3From=function(p){
if(p&&typeof p.lg3==='number')return p.lg3;
if(p&&isObj(p.cur)&&typeof p.cur.season==='number')return p.cur.season+1;
return-999;
};

function live(p,L,s){return!L|| !L.l3||num(s,1)>=PL.l3From(p);}
PL.live=function(p,id,s){var L=lgOf(id);return!!L&&live(p,L,s===undefined||s===null?edition(p,L):s);};
function overlap(a,b){return a[0]<=b[1]&&b[0]<=a[1];}
function intlWeeks(L){for(var i=0;i<T.intlWeeks.length;i++)if(overlap(L.weeks,T.intlWeeks[i]))return true;return false;}
function womenOf(p){var h=H();return h? !!h.womenOf(p): !!(p&&p.g==='f');}
function pathNext(p){var h=H();return h?h.pathNext(p):'all';}

function frAge(p){var h=H();return h&&typeof h.frAge==='function'?h.frAge(p):17;}
PL.frAge=function(p){return frAge(p);};



function seniorMatches(p){
var L=p&&p.stats&&p.stats.lines,n=0;
if(!isObj(L))return 0;
for(var k in L)if(k.split('|')[1]==='domestic'&&L[k])n+=num(L[k].m,0);
return n;
}
PL.seniorMatches=seniorMatches;



function capOf(p){return pathNext(p)==='intl'?T.capIntl:T.cap;}
var LOCK={
young:'After school: one senior match for your province.',
senior:'One senior match for your province.',
women:'This league has no women\'s competition yet.',
retired:'You have retired from franchise cricket.',
path:'Your plan: red-ball only.',
retiredAll:'Retired.',
banned:'Banned: you pulled out after the hammer.'
};
function eligible(p,id,s){
var L=lgOf(id),h=H();
if(!L|| !p)return{ok:false,why:'none',line:''};
s=s||edition(p,L);
if(!live(p,L,s))return{ok:false,why:'none',line:''};
if(p.retired)return{ok:false,why:'retired',line:LOCK.retiredAll};
if(womenOf(p)&& !L.women)return{ok:false,why:'women',line:LOCK.women};
if(h&&h.fmtRetired(p,'TPL'))return{ok:false,why:'retired',line:LOCK.retired};
if(pathNext(p)==='red')return{ok:false,why:'path',line:LOCK.path};
if(num(p.age,15)<T.ageOpen||(h&&h.schoolNow(p)))return{ok:false,why:'locked',line:LOCK.young};
if(seniorMatches(p)<T.senior)return{ok:false,why:'locked',line:LOCK.senior};
var b=G0(p).ban[L.id];
if(b&&num(b,0)>=s)return{ok:false,why:'banned',line:LOCK.banned+' Back for season '+(num(b,0)+1)+'.'};
return{ok:true,why:null,line:''};
}
PL.eligible=function(p,id){try{return eligible(p,id);}catch(e){return{ok:false,why:'none',line:''};}};








var NAT_BY_NAME=null;
function natByName(name){
if(!NAT_BY_NAME){NAT_BY_NAME={};arr(PD().NATIONS).forEach(function(n){NAT_BY_NAME[n.name]=n.code;NAT_BY_NAME[n.short]=n.code;});}
return NAT_BY_NAME[str(name)]||null;
}

function strengthW(code){
var S=T.strength,n=code?PD().nation(code):null;
if(!S|| !S.on|| !n)return 1;
return clamp(S.a+S.b*num(n.strength,1),S.lo,1);
}

function assocPlace(L,code){return!!(L&&T.assocLeagues[L.id]&&T.assocNations[code]&&(!L.hosts||L.hosts.indexOf(code)<0));}


function readsFull(L,code){return!!(L&&T.strength.assocFull&&((L.hosts&&L.hosts.indexOf(code)>=0)||assocPlace(L,code)));}

function domW(p,L){return readsFull(L,p.nation)?1:strengthW(p.nation);}



function formRead(p,L){
var log=p&&p.stats&&Array.isArray(p.stats.log)?p.stats.log:[],on= !!(T.strength&&T.strength.on),x=[],raw=[],dom=0;
var wd=domW(p,L||lgOf('tpl'));
for(var i=log.length-1;i>=0&&x.length<T.formN;i--){
var e=log[i],w=1;
if(!e)continue;
if(e.level==='domestic'){w=wd;dom++;}
else if(e.level==='franchise')w=1;
else if(e.level==='international'&&on&&T.strength.intl)w=strengthW(natByName(e.opp));
else continue;
var v=num(e.perf,50);
raw.push(v);
x.push(50+(v-50)*(on?w:1));
}
if(!x.length){var f0=num(p.form,50);return{f:f0,raw:f0,w:wd,dom:0};}
var mean=function(a){var t=0;a.forEach(function(v){t+=v;});return t/a.length;};
return{f:mean(x),raw:mean(raw),w:wd,dom:dom};
}
function recentForm(p,L){return formRead(p,L).f;}


PL.form=function(p,id){try{return p?recentForm(p,id?lgOf(id):null):null;}catch(e){return null;}};

PL.formRead=function(p,id){try{return p?formRead(p,id?lgOf(id):null):null;}catch(e){return null;}};


PL.strengthW=function(code,id){try{return readsFull(id?lgOf(id):null,code)?1:strengthW(code);}catch(e){return 1;}};


PL.worldForm=function(v,id,mid){
if(!v||v.form===null||v.form===undefined|| !isFinite(Number(v.form)))return v?v.form:null;
var f=Number(v.form),m=num(mid,45),c=v.caps&&(v.caps.T20I||v.caps.ODI||v.caps.Test);
if(c||v.squad||v.franchise)return f;
return m+(f-m)*PL.strengthW(v.nation,id);
};
function prodigy(p){
var Pw=TC.ProPathway;
try{if(Pw&&typeof Pw.fastPass==='function'&&Pw.fastPass(p))return true;}catch(e){}
var P=Pro(),o=P?P.ovr(p):0;
return!!(p.u19&&(p.u19.caps>0||num(p.u19.m,0)>0))&&num(p.form,50)>=60&&o>=T.prodigyOvr;
}

var WHY={
home:'big numbers in {nation}. {league} wants to see them against a Test side',

assoc:'{league} keeps places for players from Associate countries like yours, and it has noticed you',
assocPlain:'this league keeps places for players from Associate countries like yours, which helps you',
local:'you are a local player, and every side needs some',
white:'you play white-ball cricket only, and the sides like that'
};
PL.WHY=WHY;


function bareName(L){return compName(L).replace(/^the /i,'');}
function theLeague(L){if(L.id==='tpl')return'The TPL';var n=compName(L);return/^the /i.test(n)?'The'+n.slice(3):n;}

function inNation(code){var n=nationName(code);return/^(USA|Netherlands|West Indies|UAE)$/.test(n)?'the '+n:n;}

function valueFor(p,L){
var h=H(),S=Pro()&&Pro().TUNE?Pro().TUNE.select:{},parts=[];
var o=h?h.selOvr(p)+h.u19Edge(p):(Pro()?Pro().ovr(p):50);
var F=formRead(p,L);
var v=o+(F.f-50)*num(S.formEdge,0.12)+(h?(h.fanPull(p,'franchise')-1)*T.fame:0);
var good=F.raw>=num(T.strength.say,55);
if(pathNext(p)==='white'){v+=num(Pro().PATH.frBar,3);parts.push(WHY.white);}
if(L.hosts.indexOf(p.nation)>=0){v+=T.local;parts.push(WHY.local);}
else if(T.assocLeagues[L.id]&&T.assocNations[p.nation]){
v+=T.assoc;

parts.push(good&&F.dom>0?fill(WHY.assoc,{league:theLeague(L)}):WHY.assocPlain);
}

if(good&&F.dom>0&&F.w<1&&F.raw-F.f>=num(T.strength.sayGap,1.5))parts.push(fill(WHY.home,{nation:inNation(p.nation),league:theLeague(L)}));
if(num(p.age,20)<frAge(p)&& !prodigy(p)){v-=T.young;parts.push('under 17: the sides wait');}
var sm=seniorMatches(p);
if(sm<T.green[0]){v-=T.green[1];parts.push('new to senior cricket: the sides want a season of it');}
return{v:v,parts:parts};
}
PL.value=function(p,id){var L=lgOf(id);return L?valueFor(p,L).v:0;};
function roleKey(p){return str(p.role).replace(/^allrounder.*/,'ar')+(p.keeper?'k':'');}

function readsOf(p,L,s,v,salt){

var TT=L.id==='tpl'?PL.tplTeams(p,s):null;
return L.sides.filter(function(side){return!TT|| !side.ten||TT.indexOf(side.ref)>=0;}).map(function(side){
var need=((hash(L.id+':'+s+':need:'+side.id+':'+roleKey(p))%1000)/999*2-1)*T.need;
var r=v+need+normal(rngFor(str(p.id)+':lg:'+L.id+':'+s+':'+salt+':'+side.id))*T.noise;
return{ref:side.ref,r:r};
}).sort(function(a,b){return b.r-a.r||(a.ref<b.ref? -1:1);});
}
function barOf(L,base){return L.bar+T.lift+(L.join==='auction'?T.base[base]?T.base[base].bar:0:0);}

function payOf(p,L,r){
var h=H(),x=(90000+Math.pow(Math.max(0,r-55),2)*2600)*L.pay;
x=h?h.econPay('franchise',x):x;
var pn=pathNext(p),PATH=Pro()?Pro().PATH:null;
if(PATH&&PATH.frPay&&PATH.frPay[pn])x*=PATH.frPay[pn];
if(h)x*=h.fanPull(p,'franchise');
return Math.max(5000,Math.round(x/5000)*5000);
}
function cappedOf(p){var c=p&&p.intl&&p.intl.caps?p.intl.caps:null;return!!(c&&(c.T20I||c.ODI||c.Test));}

function basePrice(p,L,base,v){
var h=H(),S=cappedOf(p)?T.slabs.capped:T.slabs.uncapped,i=S.length-1;
if(S===T.slabs.capped){var w=0.3*payOf(p,lgOf('tpl'),v-T.lift);i=S.length-1;for(var k=0;k<S.length;k++)if(S[k]<=w){i=k;break;}}
else i=1;
i=clamp(i+(T.base[base]?T.base[base].step:0),0,S.length-1);
var x=S[i]*L.pay;
x=h?h.econPay('franchise',x):x;
return Math.max(5000,Math.round(x/5000)*5000);
}
PL.basePrice=function(p,id,base){var L=lgOf(id);return L&&p?basePrice(p,L,base||'fair',valueFor(p,L).v):0;};
function bandOf(L,v){for(var i=0;i<T.bands.length;i++)if(v-L.bar>=T.bands[i][1])return T.bands[i];return T.bands[T.bands.length-1];}


function youngAt(p,s){return num(p.age,20)+(num(s,0)-num(p.season,num(s,0)))<frAge(p);}

function decide(p,L,s,base,salt){
base=T.base[base]?base:'fair';
var V=valueFor(p,L),bar=barOf(L,base),reads=readsOf(p,L,s,V.v,salt);
var bids=reads.filter(function(x){return x.r>=bar;});
var out={sold:bids.length>0,team:bids.length?bids[0].ref:null,bidders:bids.map(function(x){return x.ref;}),price:0,base:0,band:null,pick:null};
if(L.join==='auction'){
out.base=basePrice(p,L,base,V.v);

if(bids.length)out.price=Math.max(out.base,payOf(p,L,Math.max(bids.length>=2?bids[1].r:0,bar)-T.lift));
}else{
var B=bandOf(L,V.v);
out.band=B[0];
out.base=payOf(p,L,L.bar+B[2]);
if(out.sold){
out.price=out.base;

var bi=T.bands.indexOf(B),top=bi>0?T.bands[bi-1][1]:B[1]+6,frac=clamp((top-(V.v-L.bar))/Math.max(1,top-Math.max(B[1],-4)),0,0.999);
out.pick=1+Math.floor(frac*L.sides.length);
}
}



if(out.sold&&youngAt(p,s)){out.sold=false;out.team=null;out.bidders=[];out.price=0;out.pick=null;}
if(out.sold&&num(p.age,20)<17){out.dev=true;var h=H();out.price=h?Math.round(h.econPay('franchise',T.dev)):T.dev;}
return out;
}

function readOf(p,L,base){
var s=edition(p,L),n=0;
for(var k=0;k<T.draws;k++)if(decide(p,L,s,base,'d'+k).sold)n++;
var pr=n/T.draws,band=pr>=T.read.likely?'likely':pr>=T.read.toss?'toss':'unlikely';
return{p:pr,band:band,text:'YOUR AGENT: '+(band==='likely'?'LIKELY':band==='toss'?'A COIN TOSS':'UNLIKELY'),why:youngAt(p,s)?'under 17: the sides wait':valueFor(p,L).parts.join(' · ')||null};
}
PL.read=function(p,id,base){var L=lgOf(id);if(!L|| !p)return null;try{return readOf(p,L,base||'fair');}catch(e){return null;}};



function dealsIn(p,s){
var out=[],d=G0(p).deals[s]||{};
Object.keys(d).forEach(function(id){var L=lgOf(id);if(L&&d[id]&& !d[id].off)out.push({L:L,d:d[id]});});
var fr=ac(p,'franchise',s);
if(fr&& !d.tpl)out.push({L:lgOf('tpl'),d:{team:fr.team,salary:fr.salary,how:fr.how||'contract'}});
return out;
}
function entriesIn(p,s){
var out=[],r=G0(p).reg[s]||{};
Object.keys(r).forEach(function(id){var L=lgOf(id);if(L&& !held(p,id,s))out.push(L);});
return out;
}
function used(p,s,except){
var n=0,abroad=0,seen={};
dealsIn(p,s).concat(entriesIn(p,s).map(function(L){return{L:L};})).forEach(function(x){
if(seen[x.L.id]||x.L.id===except)return;
seen[x.L.id]=1;n++;
if(x.L.hosts.indexOf(p.nation)<0)abroad++;
});
return{n:n,abroad:abroad};
}
function clashWith(p,L,s){
var hit=null;
dealsIn(p,s).forEach(function(x){if(!hit&&x.L.id!==L.id&&overlap(x.L.weeks,L.weeks))hit=x.L;});
return hit;
}


function err(e,line){return{ok:false,error:e,line:line};}
function canEnter(p,L,s,kept){
var el=eligible(p,L.id,s);
if(!el.ok)return err(el.why==='banned'?'banned':'locked',el.line);
if(!kept&&held(p,L.id,s))return err('closed','That night has been held.');
if(L.id==='tpl'&&ac(p,'franchise',s))return err('contract','You are under contract in the TPL.');
if(dealOf(p,L.id,s))return err('contract','You already have a deal there.');
var c=clashWith(p,L,s);
if(c)return err('clash','Same weeks as your '+bareName(c)+' deal.');
var u=used(p,s,L.id);
if(u.n>=capOf(p))return err('cap',capOf(p)===1?'Your plan allows one league a season.':'Three leagues a season at most.');
if(p.nation==='PAK'&&L.hosts.indexOf('PAK')<0&&u.abroad>=T.capPakAbroad)return err('board','Pakistan\'s board: two leagues abroad a season.');
return{ok:true};
}
function enter(p,L,s,base,by){
var g=G(p);
if(!g.reg[s])g.reg[s]={};
g.reg[s][L.id]={base:L.join==='auction'?(T.base[base]?base:'fair'):null,by:by};
}
PL.register=function(p,id,base){
var L=lgOf(id);
if(!p|| !L)return err('none','');
var s=edition(p,L),c=canEnter(p,L,s);
if(!c.ok)return c;
var r=regOf(p,L.id,s);
if(r){if(L.join==='auction'&&base&&T.base[base])r.base=base;r.by='you';return{ok:true};}
enter(p,L,s,base,'you');
delete G(p).out[s+':'+L.id];
return{ok:true};
};
PL.withdraw=function(p,id){
var L=lgOf(id);
if(!p|| !L)return err('none','');
var s=edition(p,L);
if(held(p,L.id,s))return err('closed','That night has been held.');
if(!regOf(p,L.id,s))return err('none','You are not entered.');
var g=G(p);
delete g.reg[s][L.id];
g.out[s+':'+L.id]=1;
return{ok:true};
};
PL.setBase=function(p,id,base){
var L=lgOf(id);
if(!p|| !L||L.join!=='auction'|| !T.base[base])return err('none','');
var s=edition(p,L),r=regOf(p,L.id,s);
if(held(p,L.id,s))return err('closed','That night has been held.');
if(!r)return err('none','You are not entered.');
r.base=base;
return{ok:true};
};





function assocRead(p,L){
if(intlWeeks(L)&&p.intl&&p.intl.status==='squad')return 0;
var ra=readOf(p,L,'fair').p,tL=lgOf('tpl');
if(overlap(L.weeks,tL.weeks)&&canEnter(p,tL,edition(p,tL)).ok&&readOf(p,tL,'fair').p>=T.agentHome)ra=0;
return ra;
}
function bestAssoc(p,s){
var g=G0(p),best=null,bp= -1,has=false;
leagues().forEach(function(L){


if(!assocPlace(L,p.nation)&&L.hosts.indexOf(p.nation)<0)return;
var d=dealOf(p,L.id,s);
if(regOf(p,L.id,s)||(d&& !d.off))has=true;
});
if(has)return null;
leagues().forEach(function(L){
if(!assocPlace(L,p.nation)||edition(p,L)!==s||held(p,L.id,s)||g.out[s+':'+L.id]|| !canEnter(p,L,s).ok)return;
var r=assocRead(p,L);
if(r>=T.assocAgent&&(r>bp+1e-9||(Math.abs(r-bp)<1e-9&&best&&L.pay>lgOf(best).pay))){best=L.id;bp=r;}
});
return best;
}


function agent(p){
if(!p||p.retired)return 0;
var n=0,g=G0(p);
leagues().forEach(function(L){
var s=edition(p,L);
if(regOf(p,L.id,s)||held(p,L.id,s)||g.out[s+':'+L.id])return;
if(!canEnter(p,L,s).ok)return;
var want=false;
if(L.id==='tpl'){
var seen=arr(g.nights).some(function(x){return x.lg==='tpl';});
want= !seen||readOf(p,L,'fair').p>=T.agentTpl;
}else if(L.hosts.indexOf(p.nation)>=0&& !(intlWeeks(L)&&p.intl&&p.intl.status==='squad')){
var rd=readOf(p,L,'fair').p;

var tplL=lgOf('tpl');
if(overlap(L.weeks,tplL.weeks)&&canEnter(p,tplL,edition(p,tplL)).ok&&readOf(p,tplL,'fair').p>=T.agentHome)rd=0;
want=rd>=T.agentHome;
}else if(assocPlace(L,p.nation)&&num(p.age,15)>=T.assocAge){


want=bestAssoc(p,s)===L.id;
}
if(!want)return;
enter(p,L,s,'fair','agent');
n++;
});
return n;
}
PL.agent=function(p){try{return agent(p);}catch(e){return 0;}};


var NEWS={
sold:['SOLD. The {team} bought you at the {league} auction for {price}.','The {league} auction: the {team} paid {price} for you. Your phone has not stopped since.'],
picked:['PICKED. The {team} took you in the {band} round of the {league} draft.','The {league} draft: the {team} picked you in the {band} round.'],
unsold:['Unsold at the {league} auction. Most players are, most years.','No bids for you at the {league} auction this time. There is always next year.'],
unsoldTpl:['Unsold at the {league} auction. Most players are, most years. Your name stays on the replacement list.','No bids for you at the {league} auction this time. The replacement list has your name.'],
undrafted:['Not picked in the {league} draft this time. Most players are not.','The {league} draft went by without your name. There is always next year.'],
young:['Unsold at {age}. Most are. The youngest player bought this year was 19.'],
clash:['Your {league} entry came off: you already have a deal in those weeks.'],
retained:['The {team} have kept you for next season\'s {league}. No night needed.'],
missed:['The board wants you for national duty. The {team} have been told: no {league} for you this season.']
};
PL.NEWS=NEWS;




var NEWS_KEY={unsoldTpl:'unsold'},NEED={sold:1,bargain:1,war:1,abroad:1,picked:1,picked_top:1,first:1,picked_late:1,retained:1};
var JOIN={sold:1,bargain:1,war:1,abroad:1,picked:1,picked_top:1,first:1,picked_late:1,retained:1};
function lineOf(p,key,v,salt){
var D=PD(),k=NEWS_KEY[key]||key,seed=hash(str(p&&p.id)+':'+key+':'+salt),t='';
if(D&&D.PRESS_LINES&&D.PRESS_LINES['lg_'+k]&&typeof D.freshLine==='function'){
try{
var list=typeof D.lgLines==='function'?D.lgLines('lg_'+k,v&&v.lg,JOIN[k]?'join':null):D.PRESS_LINES['lg_'+k];
t=D.freshLine(p,'lg_'+k,list,seed,{gap:D.LG_GAP||3});
}catch(e){t='';}
}
if(!t)t=pickLine(NEWS[key]||NEWS[k]||[''],str(p&&p.id)+':'+key+':'+salt);

return(fill(t,v)+(v&&v.tail?' '+v.tail:'')).replace(/(^|[.!?] )([a-z])/g,function(m,a,c){return a+c.toUpperCase();});
}
PL.lineOf=lineOf;
function news(p,key,v,salt){
var h=H();
if(!h)return;
h.addNews(p,NEED[key]?'callup':'note',lineOf(p,key,v,salt),'franchise');
}


function feed(p,kind,o){
var F=TC.ProFeed;
if(!F||typeof F.onEvent!=='function')return;
var ev={kind:kind};
for(var k in o)ev[k]=o[k];
try{F.onEvent(p,ev);}catch(e){}
}
var WORDS=['no','one','two','three','four','five','six','seven','eight','nine','ten'];

function wordsOf(p,L,v){
var side=v.ref?sideOf(v.ref):null,out={};
for(var k in v)out[k]=v[k];
out.lg=L.id;
out.league=str(compName(L)).replace(/^the /i,'');
out.night=L.join==='draft'?'draft':'auction';
out.overseas=WORDS[L.overseas]||String(L.overseas);
if(side){out.city=side.city||null;out.country=side.nation?nationName(side.nation):null;}
return out;
}


function soldKind(p,L,res,nBids){
if(L.join==='draft')return res.band==='GOLD'&&res.pick===1?'first':res.band==='GOLD'?'picked_top':res.band==='TIN'?'picked_late':'picked';
if(nBids>=4&&res.price>=res.base*2)return'war';
if(nBids<=1||res.price<=res.base)return'bargain';
return'sold';
}
PL.soldKind=soldKind;
function sideName(ref){var s=sideOf(ref);return s?s.name:str(ref);}


function hold(p,L,s){
var g=G(p),key=L.id+':'+s,h=H();
if(g.held[key])return null;
g.held[key]=1;
var r=regOf(p,L.id,s);
if(!r)return null;
if(!eligible(p,L.id,s).ok){r.x='locked';return null;}
if(L.id==='tpl'&&ac(p,'franchise',s)){r.x='contract';return null;}
if(dealOf(p,L.id,s)){r.x='contract';return null;}
var c=clashWith(p,L,s);
if(c){r.x='clash';news(p,'clash',wordsOf(p,L,{}),key);return null;}

if(L.id!=='tpl'&&s===p.season&& !(p.cur&&p.cur.lg)){r.x='old';return null;}
var res=decide(p,L,s,r.base||'fair','night');
var night={id:key,lg:L.id,s:s,kind:L.join,sold:res.sold,team:res.team,price:res.price,base:res.base,
bidders:res.bidders.slice(0,3),band:res.band,pick:res.pick,age:num(p.age,18),seen:false};
if(res.dev)night.dev=1;

var before=arr(g.nights).some(function(x){return x&&x.lg===L.id&&x.sold;});
g.nights.push(night);
trimNights(g);
var nB=res.bidders.length;
var v=wordsOf(p,L,{ref:res.team,team:res.team?sideName(res.team):'',price:money(res.price),base:money(res.base),bidders:WORDS[nB]||String(nB),
band:res.band?res.band.charAt(0)+res.band.slice(1).toLowerCase():'',pick:res.pick||null,age:num(p.age,18)});
var sk=res.sold?soldKind(p,L,res,nB):null;
if(sk&&L.hosts.indexOf(p.nation)<0&& !before&&(sk==='sold'||sk==='bargain'||sk==='picked'))sk='abroad';
if(res.sold){
var len=L.id==='tpl'?T.tplLen[hash(key+':len:'+p.id)%T.tplLen.length]:1;
if(res.dev)len=1;
if(L.id==='tpl'){
var side=sideOf(res.team),perks=PD().PERKS;
p.contracts.franchise={team:res.team,teamName:side.name,level:'franchise',salary:res.price,promise:h?h.naturalPromise(p):'squad',
from:s,until:s+len-1,length:len,perk:perks[hash(p.id+res.team+s)%perks.length],how:L.join,lg:'tpl'};
if(res.dev)p.contracts.franchise.dev=1;
if(h){
h.timelineAdd(p,'contract','Bought at the TPL auction by '+side.name+' ('+money(res.price)+')');
h.emitCallup(p,{level:'franchise',format:null,team:res.team,teamName:side.name,host:side.nation||p.nation,squad:side.name,fast:'auction',lg:'tpl',night:key});
}
}else{
if(!g.deals[s])g.deals[s]={};
g.deals[s][L.id]={team:res.team,salary:res.price,how:L.join,price:res.price,band:res.band||undefined,pick:res.pick||undefined,dev:res.dev?1:undefined};
if(h)h.timelineAdd(p,'contract',(L.join==='draft'?'Picked in the ':'Bought at the ')+compName(L)+(L.join==='draft'?' draft by ':' auction by ')+sideName(res.team));
if(s===p.season)insertWindow(p,L,s);
}
news(p,sk,v,key);
feed(p,'lg_'+sk,{team:v.team,teamRef:res.team,league:v.league,price:v.price,base:v.base,band:v.band,pick:v.pick,city:v.city,
country:v.country,lg:L.id,bidders:nB});

leagues().forEach(function(L2){if(L2.id!==L.id&&overlap(L2.weeks,L.weeks)&&regOf(p,L2.id,s)&& !held(p,L2.id,s)){delete g.reg[s][L2.id];}});
}else{
var uk=num(p.age,18)<frAge(p)&&L.id==='tpl'?'young':L.join==='draft'?'undrafted':'unsold';
if(L.id==='tpl'&&uk==='unsold')v.tail='Your name stays on the replacement list.';
news(p,uk,v,key);
feed(p,L.join==='draft'?'lg_undrafted':'lg_unsold',{league:v.league,lg:L.id,age:num(p.age,18)});
}
return night;
}
function trimNights(g){
while(g.nights.length>T.nightsKeep){
var i=0;
for(var k=0;k<g.nights.length;k++)if(g.nights[k].seen){i=k;break;}
g.nights.splice(i,1);
}
}
PL.resolve=function(p,id){var L=lgOf(id);if(!p|| !L)return null;return hold(p,L,edition(p,L));};

function weekNow(p){
var cur=p&&p.cur;
if(!cur|| !Array.isArray(cur.windows))return 0;
if(cur.ended)return 48;
for(var i=Math.max(0,num(cur.wi,0));i<cur.windows.length;i++){
var w=cur.windows[i];
if(w&&w.status==='pending'){var r=rangeOf(p,w.id);if(r)return r[0];}
}
return 48;
}
PL.weekNow=weekNow;

function tick(p){
if(!p|| !p.cur||p.retired)return[];
agent(p);
var wk=weekNow(p),out=[];
leagues().forEach(function(L){
if(L.night>0&&wk>L.night&& !held(p,L.id,p.season)&&live(p,L,p.season)){var n=hold(p,L,p.season);if(n)out.push(n);}
});
wrapUp(p);
return out;
}




function wrapUp(p){
var cs=p.cur&&p.cur.comps;
if(!isObj(cs))return;
leagues().forEach(function(L){
var comp=cs[L.win],rec=comp&&comp.rec;
if(!isObj(comp)|| !comp.done|| !isObj(rec)||comp.w3b)return;
comp.w3b=1;
var tm=Array.isArray(rec.tm)?rec.tm:[],mine=typeof rec.me==='number'&&tm[rec.me]?tm[rec.me]:null;
if(!mine)return;
var v=wordsOf(p,L,{ref:mine[0],team:str(mine[1])});
if(rec.fn==='F')news(p,'final_lost',v,L.id+':'+p.season+':f');
['topBat','topBowl'].forEach(function(k){
var id='tour:'+L.id+':'+k+':'+p.season,a=arr(p.awards).filter(function(x){return x&&x.id===id;})[0];
if(a)feed(p,k==='topBat'?'lg_top_bat':'lg_top_bowl',{team:v.team,teamRef:mine[0],league:v.league,lg:L.id,award:str(a.text)||null});
});
});
}
PL.tick=function(p){try{return tick(p);}catch(e){return[];}};


PL.endSeason=function(p){
var out={nights:[],offers:[]};

if(p&&TC.LeagueWorld&&typeof TC.LeagueWorld.closeSeason==='function'){try{out.closed=TC.LeagueWorld.closeSeason(p);}catch(eC){out.closed=[];}}
if(!p||p.retired)return out;
try{
var g=G(p),s=num(p.season,1);
leagues().forEach(function(L){if(L.night>0&& !g.held[L.id+':'+s])g.held[L.id+':'+s]=1;});
out.offers=retentions(p);
released(p,out.offers);
agent(p);
leagues().forEach(function(L){
if(L.night>0|| !live(p,L,s+1))return;
if(out.offers.some(function(o){return o.lg===L.id;})){g.held[L.id+':'+(s+1)]=1;return;}
var n=hold(p,L,s+1);
if(n)out.nights.push(n);
});
prune(p);
}catch(e){}
return out;
};

function retentions(p){
var s=num(p.season,1),d=G0(p).deals[s]||{},out=[],log=p.stats&&Array.isArray(p.stats.log)?p.stats.log:[];
Object.keys(d).forEach(function(id){
var L=lgOf(id),x=d[id];
if(!L|| !x||x.off||x.missed|| !eligible(p,id,s+1).ok)return;
var perfs=log.filter(function(e){return e&&e.season===s&&e.comp===id;}).map(function(e){return num(e.perf,50);});
if(!perfs.length)return;
var m=0;
perfs.forEach(function(v){m+=v;});
if(m/perfs.length<T.retain)return;
var side=sideOf(x.team),sal=Math.round(Math.max(num(x.salary,0),payOf(p,L,valueFor(p,L).v))/5000)*5000;
out.push({id:'lg-'+id+'-'+(s+1),slot:'lg:'+id,lg:id,team:x.team,teamName:side?side.name:x.team,level:'franchise',salary:sal,
length:1,promise:'squad',promiseText:'Retained',perk:'',season:s+1,blurb:'Retention offer. '+compName(L)+', next season. They kept your locker as it was.'});
});
return out;
}
PL.retentions=function(p){try{return retentions(p);}catch(e){return[];}};


function released(p,offers){
var s=num(p.season,1),d=G0(p).deals[s]||{},n=0;
Object.keys(d).forEach(function(id){
var L=lgOf(id),x=d[id];
if(!L|| !x||x.off||x.missed|| !(p.cur&&p.cur.comps&&p.cur.comps[L.win])|| !eligible(p,id,s+1).ok)return;
if(arr(offers).some(function(o){return o&&o.lg===id;}))return;
var v=wordsOf(p,L,{ref:x.team,team:sideName(x.team)});
news(p,'released',v,id+':'+s+':r');
if(!n++)feed(p,'lg_released',{team:v.team,teamRef:x.team,league:v.league,lg:id});
});
}

PL.acceptRetention=function(p,o){
var L=lgOf(o&&o.lg),g=G(p),s=num(o.season,num(p.season,1)+1);
if(!L)return{error:'offer'};
if(!g.deals[s])g.deals[s]={};
g.deals[s][L.id]={team:o.team,salary:o.salary,how:'retained',price:o.salary};
g.held[L.id+':'+s]=1;
var rv=wordsOf(p,L,{ref:o.team,team:o.teamName,price:money(o.salary)});
news(p,'retained',rv,L.id+':'+s);
feed(p,'lg_retained',{team:o.teamName,teamRef:o.team,league:rv.league,price:rv.price,lg:L.id});
var h=H();
if(h)h.timelineAdd(p,'contract','Retained by '+o.teamName+' ('+compName(L)+')');
return{ok:true,deal:g.deals[s][L.id]};
};





PL.openInfo=function(p,id){
var L=lgOf(id);
if(!p|| !L)return null;
var s=num(p.season,1)+1,c=canEnter(p,L,s,true),out={lg:L.id,name:compName(L),join:L.join,now: !(L.night>0),when:nightText(L),ok: !!c.ok,line:c.ok?'':str(c.line),p:0,band:'unlikely',word:'UNLIKELY',price:0,list:L.id==='tpl'};
if(!c.ok)return out;
var sold=[];
for(var k=0;k<T.draws;k++){var r=decide(p,L,s,'fair','d'+k);if(r.sold)sold.push(r.price);}
sold.sort(function(a,b){return a-b;});
out.p=sold.length/T.draws;
out.band=out.p>=T.read.likely?'likely':out.p>=T.read.toss?'toss':'unlikely';
out.word=out.band==='likely'?'LIKELY':out.band==='toss'?'A COIN TOSS':'UNLIKELY';
out.price=sold.length?sold[Math.floor(sold.length/2)]:0;
return out;
};

PL.goOpen=function(p,id){
var L=lgOf(id);
if(!p|| !L)return{ok:false,entered:false,night:null};
var s=num(p.season,1)+1,c=canEnter(p,L,s,true);
if(!c.ok)return{ok:true,entered:false,night:null,line:c.line};
var g=G(p);
delete g.held[L.id+':'+s];
delete g.out[s+':'+L.id];
enter(p,L,s,'fair','you');
var n=L.night>0?null:hold(p,L,s);
return{ok:true,entered:true,night:n?nightView(n,p):null};
};

PL.replacementOk=function(p){
if(!p)return false;
var s=num(p.season,1);
if(!regOf(p,'tpl',s)|| !held(p,'tpl',s)||dealOf(p,'tpl',s))return false;
return arr(G0(p).nights).some(function(x){return x.lg==='tpl'&&x.s===s&& !x.sold;});
};




PL.tplTeams=function(p,s){
s=s||(p?num(p.season,1):1);
var cur=p&&isObj(p.cur)?p.cur:null,c=cur&&cur.season===s&&isObj(cur.comps)?cur.comps.tpl:null,ten=PL.tenFrom(p);
var F=isObj(c)&&Array.isArray(c.teams)&&c.teams.length?c.teams.slice()
:PD().FRANCHISES.filter(function(f){return!f.ten||s>=ten;}).map(function(f){return'tpl:'+f.id;});
var fr=p?ac(p,'franchise',s):null;
if(!fr||F.indexOf(fr.team)>=0)return F;
var id=str(fr.team).split(':')[1];
for(var i=0;i<PD().FRANCHISES.length;i++){
var at=F.indexOf('tpl:'+PD().FRANCHISES[i].id);
if(PD().FRANCHISES[i].was===id&&at>=0){F[at]=fr.team;return F;}
}
return F;
};


PL.tenFrom=function(p){
if(p&&typeof p.tplTen==='number')return p.tplTen;
var c=p&&isObj(p.cur)&&isObj(p.cur.comps)?p.cur.comps.tpl:null;
if(isObj(c)&&Array.isArray(c.teams)&&c.teams.length&& !c.teams.some(isTen))return num(p.cur.season,num(p.season,1))+1;
return-999;
};
function isTen(ref){var f=PD().franchise(str(ref).split(':')[1]);return!!(f&&f.ten);}

PL.successor=function(ref){
var id=str(ref).split(':')[1];
for(var i=0;i<PD().FRANCHISES.length;i++)if(PD().FRANCHISES[i].was===id)return'tpl:'+PD().FRANCHISES[i].id;
return null;
};


function weekStart(p,w){var r=rangeOf(p,w.id);return r?r[0]:99;}
function insertWindow(p,L,s){
var cur=p.cur,h=H(),key=L.win,d=dealOf(p,L.id,s);
if(!cur|| !h|| !d||cur.comps[key]|| !cur.lg)return false;
var teams=L.sides.map(function(x){return x.ref;});
var comp=h.makeLeague(key,L.id,teams,false,p.id+':'+s,!!cur.tz);
comp.schedule=comp.schedule.slice(0,L.rounds);
comp.you=d.team;
comp.flg=L.id;
cur.comps[key]=comp;
var rounds=[];
for(var i=0;i<comp.schedule.length;i++)rounds.push(i);
var w={id:L.win,comp:key,rounds:rounds,ko: !!comp.ko,status:'pending',involved:null,left:false,games:0,flg:L.id};
var at=cur.windows.length;
for(var j=Math.max(0,num(cur.wi,0));j<cur.windows.length;j++){
var x=cur.windows[j];
if(x&&x.status==='pending'&&weekStart(p,x)>L.weeks[0]){at=j;break;}
}
cur.windows.splice(at,0,w);
return true;
}

PL.windows=function(p){
if(!p|| !p.cur)return 0;
var n=0,s=num(p.season,1);
try{
p.cur.lg=1;
staleOff(p);
leagues().forEach(function(L){if(L.id!=='tpl'&&dealOf(p,L.id,s)&&insertWindow(p,L,s))n++;});
agent(p);
}catch(e){}
return n;
};


PL.open=function(p,w,comp){
var L=lgOf(comp&&comp.flg),d=L?dealOf(p,L.id,p.season):null,h=H();
w.team=comp?comp.you||null:null;
if(!L|| !d||d.off)return false;
if(intlWeeks(L)&&h&&h.natDuty(p,w)){
d.missed=1;
news(p,'missed',wordsOf(p,L,{ref:d.team,team:sideName(d.team)}),L.id+':'+p.season+':m');
return false;
}
return true;
};

PL.busy=function(p,w){
if(!p|| !p.cur|| !w)return false;
var r=rangeOf(p,w.id),s=num(p.season,1),busy=false;
if(!r)return false;
leagues().forEach(function(L){
if(L.id==='tpl'||busy)return;
var d=dealOf(p,L.id,s);
if(d&& !d.off&& !d.missed&&p.cur.comps[L.win]&&overlap(L.weeks,r))busy=true;
});
return busy;
};

PL.pay=function(p){
var s=num(p&&p.season,1),d=G0(p).deals[s]||{},out=[];
Object.keys(d).forEach(function(id){
var x=d[id],L=lgOf(id);
if(!L|| !x||x.off||x.missed|| !(p.cur&&p.cur.comps&&p.cur.comps[L.win]))return;
out.push({slot:'league',lg:id,team:sideName(x.team),amount:Math.round(num(x.salary,0))});
});
return out;
};


var BASES=[{id:'most',label:'ASK FOR THE MOST',line:'Fewer bidders, more if sold.'},
{id:'fair',label:'A FAIR PRICE',line:'The usual price.'},
{id:'any',label:'WHATEVER THEY\'LL PAY',line:'Any interest buys you.'}];
var BASE_WORD={most:'ASKING FOR THE MOST',fair:'A FAIR PRICE',any:'WHATEVER THEY\'LL PAY'};
function weeksText(L){
var C=Cal();
if(!C)return'WEEKS '+L.weeks[0]+'-'+L.weeks[1];
var a=C.dateOf(L.weeks[0],0).mon,b=C.dateOf(L.weeks[1],6).mon;
return a===b?a:a+' \u2013 '+b;
}
function nightText(L){var C=Cal();return L.night>0?(C?C.dateOf(L.night,3).label:'WEEK '+L.night):'AFTER THE SEASON';}
function teamsOf(L,p,s){
var TT=L.id==='tpl'&&p?PL.tplTeams(p,s):null;
return L.sides.filter(function(x){return!TT|| !x.ten||TT.indexOf(x.ref)>=0;}).map(function(x){return{ref:x.ref,name:x.name,short:x.short,code:x.code,kit:x.kit};});
}
function dealView(p,L,s){
var d=dealOf(p,L.id,s),fr=L.id==='tpl'?ac(p,'franchise',s):null;
if(!d&&fr)d={team:fr.team,salary:fr.salary,how:fr.how==='auction'||fr.how==='draft'?fr.how:fr.promise==='replacement'?'replacement':'contract',price:fr.salary};
if(!d||d.off)return null;
return{lg:L.id,season:s,team:d.team,teamName:sideName(d.team),leagueName:compName(L),salary:num(d.salary,0),salaryText:money(d.salary),how:d.how,price:num(d.price,0),
band:d.band||null,pick:d.pick||null,weeksText:weeksText(L)};
}
function nightOf(p,L,s){var n=null;arr(G0(p).nights).forEach(function(x){if(x.lg===L.id&&x.s===s)n=x;});return n;}
function clashLines(p,L,s){
var out=[];
if(overlap(L.weeks,[24,29]))out.push('Your province\'s second block of T20s (5 matches) is played without you.');
if(overlap(L.weeks,[18,23]))out.push('Your province\'s One-Day Cup is played without you.');
if(overlap(L.weeks,[10,14]))out.push('Your province\'s first block of T20s is played without you.');
if(intlWeeks(L)&&p.intl&&p.intl.status==='squad')out.push('Your internationals are in these weeks: national duty comes first.');
leagues().forEach(function(L2){
if(L2.id!==L.id&&overlap(L2.weeks,L.weeks)&&(regOf(p,L2.id,edition(p,L2))||dealOf(p,L2.id,s)||(L2.id==='tpl'&&ac(p,'franchise',s))))out.push('Same weeks as the '+bareName(L2)+': you can play one.');
});
return out;
}

function needs(p,L){
var h=H(),o=Pro()?Math.round(Pro().ovr(p)):0,out=[];
out.push({label:'A province contract (from 17)',have:ac(p,'domestic')?'you: yes':'you: none',met: !!ac(p,'domestic')});
var sm=seniorMatches(p);
out.push({label:'Senior matches for your province: 5',have:'you: '+sm,met:sm>=5});
var want=Math.round(L.bar+T.lift-(L.hosts.indexOf(p.nation)>=0?T.local:0));
out.push({label:'OVR '+want,have:'you: '+o,met:o>=want});
if(h&&num(p.age,20)<frAge(p))out.push({label:'Age 17, or a prodigy\'s season',have:'you: '+num(p.age,15),met:false});
return out;
}
function rowOf(p,L){
var s=edition(p,L),el=eligible(p,L.id,s),r=regOf(p,L.id,s),d=dealView(p,L,s),n=nightOf(p,L,s),hd=held(p,L.id,s);
var state,text,lock=null;
if(d){state=d.how==='retained'?'retained':d.how==='contract'||d.how==='replacement'?'contract':'sold';text=(state==='retained'?'RETAINED · ':state==='contract'?'UNDER CONTRACT · ':L.join==='draft'?'PICKED · ':'SOLD · ')+d.teamName.toUpperCase();}
else if(!el.ok&&el.why==='banned'){state='banned';lock=el.line;text='BANNED';}
else if(!el.ok){state='locked';lock=el.line;text='NOT FOR YOU YET';}
else if(n&& !n.sold){state='unsold';text=L.join==='draft'?'UNDRAFTED':'UNSOLD';}
else if(hd){state='closed';text='CLOSED · THE NIGHT HAS GONE';}
else if(r){state='entered';text='ENTERED'+(L.join==='auction'?' · '+(BASE_WORD[r.base]||'A FAIR PRICE'):'');}
else{state='open';text='OPEN';}
var open=state==='open'||state==='entered',ce=open?canEnter(p,L,s):{ok:false};
var read=open&&el.ok?readOf(p,L,r&&r.base?r.base:'fair'):null;
var V=valueFor(p,L);
return{id:L.id,name:compName(L),short:L.short,host:L.host,hostName:L.hosts.map(nationName).join(', '),join:L.join,joinWord:L.join==='draft'?'DRAFT':'AUCTION',
weeks:L.weeks.slice(),weeksText:weeksText(L),nightWeek:L.night,nightText:nightText(L),sides:teamsOf(L,p,s).length,teams:teamsOf(L,p,s),
paysText:'about '+money(payOf(p,L,Math.max(L.bar,V.v))),state:state,stateText:text,by:r?r.by:null,
base:L.join==='auction'&&r?r.base||'fair':null,bases:L.join==='auction'?BASES.slice():[],band:L.join==='draft'?bandOf(L,V.v)[0]:null,
read:read,clashes:open?clashLines(p,L,s):[],lock:lock,deal:d,next:state==='unsold'?needs(p,L):[],
canEnter:state==='open'&& !!ce.ok,canWithdraw:state==='entered',canPrice:state==='entered'&&L.join==='auction',season:s,line:L.line};
}
PL.rows=function(p){
var out={open:false,age:num(p&&p.age,15),note:'',cap:{max:T.cap,used:0},board:null,rows:[]};
if(!p|| !p.stats)return out;
try{
var h=H();
out.open=num(p.age,15)>=T.ageOpen;
if(!out.open)return out;


out.cap={max:capOf(p),used:used(p,num(p.season,1)).n,next:used(p,num(p.season,1)+1).n};
out.board=p.nation==='PAK'?'Pakistan\'s board: two leagues abroad a season ('+used(p,num(p.season,1)).abroad+' used).':null;
out.note=seniorMatches(p)<T.senior?'Your name can go into the leagues once you have played for your province.':'Your agent enters you where it makes sense. Change it here.';
out.rows=leagues().filter(function(L){return(!womenOf(p)||L.women)&&live(p,L,edition(p,L));}).map(function(L){return rowOf(p,L);});
}catch(e){out.rows=[];}
return out;
};
PL.deals=function(p,s){
if(!p)return[];
s=s||num(p.season,1);
var out=[];
try{leagues().forEach(function(L){var d=dealView(p,L,s);if(d)out.push(d);});}catch(e){}
return out;
};

function stale(p,x){var L=lgOf(x.lg);return!!L&&(L.night>0?x.s:x.s-1)<num(p.season,1);}
function staleOff(p){arr(G0(p).nights).forEach(function(x){if(!x.seen&&stale(p,x))x.seen=true;});}
PL.nights=function(p){return arr(G0(p).nights).filter(function(x){return!x.seen&& !stale(p,x);}).map(function(x){return nightView(x,p);});};
function nightView(x,p){
var L=lgOf(x.lg);
return{id:x.id,lg:x.lg,name:L?compName(L):x.lg,season:x.s,kind:x.kind,sold: !!x.sold,team:x.team||null,teamName:x.team?sideName(x.team):null,
price:num(x.price,0),base:num(x.base,0),bidders:arr(x.bidders),band:x.band||null,pick:x.pick||null,age:x.age,young:num(x.age,20)<frAge(p),seen: !!x.seen,dev: !!x.dev};
}
PL.night=function(p,id){var n=null;arr(G0(p).nights).forEach(function(x){if(x.id===id)n=x;});return n?nightView(n,p):null;};
PL.seenNight=function(p,id){var ok=false;arr(G0(p).nights).forEach(function(x){if(x.id===id){x.seen=true;ok=true;}});return ok;};
PL.show=function(p,id){
var n=PL.night(p,id);
if(!n)return null;
try{
if(n.kind==='draft')return TC.DraftNight&&TC.DraftNight.fromPro?TC.DraftNight.fromPro(p,n):null;
return TC.AuctionNight&&TC.AuctionNight.fromLeague?TC.AuctionNight.fromLeague(p,n):null;
}catch(e){return null;}
};
PL.unsoldCard=function(p,id){
var n=PL.night(p,id),L=n?lgOf(n.lg):null;
if(!n||n.sold|| !L)return null;
var word=L.join==='draft'?'UNDRAFTED':'UNSOLD';
var title=n.young?word+' AT '+n.age+'. MOST ARE.':word+'. MOST PLAYERS ARE, MOST YEARS.';
var lines=n.young?['The youngest player bought this year was 19.','Nothing about tonight changes your ratings, your form or your XP.']
:[L.join==='draft'?'The sides picked down their boards and your name was not on enough of them this year.':'The sides did not bid at your price this year.','Nothing about tonight changes your ratings, your form or your XP.'];
return{title:title,lines:lines,next:needs(p,L),list:L.id==='tpl'?'Your name stays on the replacement list.':'Enter again next year from CONTRACTS.'};
};

PL.card=function(p){
if(!p||G0(p).seen.card||seniorMatches(p)<T.senior||p.retired)return null;
var ent=[];
leagues().forEach(function(L){var r=regOf(p,L.id,edition(p,L));if(r&&r.by==='agent')ent.push(compName(L));});

return{title:'YOUR NAME CAN GO IN NOW',
lines:['You have played for your province, so the franchise leagues can take your name.',ent.length?'Your agent has entered you: '+ent.join(', ')+'. Change it on CONTRACTS, under FRANCHISE LEAGUES.':'Enter on CONTRACTS, under FRANCHISE LEAGUES, when you are ready.'],
entered:ent};
};
PL.cardSeen=function(p){if(!p)return false;G(p).seen.card=num(p.season,1);return true;};


function prune(p){
var g=G0(p),s=num(p.season,1);
if(g===EMPTY)return;
['reg','deals'].forEach(function(k){Object.keys(g[k]).forEach(function(x){if(+x<s-3)delete g[k][x];});});
Object.keys(g.held).forEach(function(k){if(+k.split(':')[1]<s-3)delete g.held[k];});
Object.keys(g.out).forEach(function(k){if(+k.split(':')[0]<s-1)delete g.out[k];});
Object.keys(g.ban).forEach(function(k){if(num(g.ban[k],0)<s)delete g.ban[k];});
}
PL.migrate=function(p){
if(!p||p.lg===undefined)return p;
var g=p.lg;
if(!isObj(g)||g.v!==1){delete p.lg;return p;}


if(isObj(g.seen)&& !g.seen.ab){
g.seen.ab=1;
if(p.nation==='IND'&& !p.retired&&cappedOf(p)&&H()&&Array.isArray(p.news))H().addNews(p,'note','The board has changed its rule: an Indian international can play in the leagues abroad now. Enter your name on CONTRACTS, under FRANCHISE LEAGUES.','franchise');
}
['reg','deals','ban','seen','out','held'].forEach(function(k){if(!isObj(g[k]))g[k]={};});

if(g.rec!==undefined){
if(!isObj(g.rec))delete g.rec;
else Object.keys(g.rec).forEach(function(id){var r=g.rec[id];if(!lgOf(id)|| !Array.isArray(r)||r.length!==11|| !r.every(function(x){return typeof x==='number'&&isFinite(x);}))delete g.rec[id];});
}
if(!Array.isArray(g.nights))g.nights=[];
g.nights=g.nights.filter(function(x){return isObj(x)&&typeof x.lg==='string'&&lgOf(x.lg)&&typeof x.s==='number';}).slice(-T.nightsKeep);
Object.keys(g.reg).forEach(function(s){if(!isObj(g.reg[s])){delete g.reg[s];return;}Object.keys(g.reg[s]).forEach(function(id){if(!lgOf(id)|| !isObj(g.reg[s][id]))delete g.reg[s][id];});});
Object.keys(g.deals).forEach(function(s){
if(!isObj(g.deals[s])){delete g.deals[s];return;}
Object.keys(g.deals[s]).forEach(function(id){var d=g.deals[s][id];if(!lgOf(id)|| !isObj(d)||typeof d.team!=='string'|| !sideOf(d.team))delete g.deals[s][id];});
});
return p;
};

PL.VERSION=1;
PL._lgOf=lgOf;
PL._decide=function(p,id,base,salt){var L=lgOf(id);return L?decide(p,L,edition(p,L),base||'fair',salt||'night'):null;};
TC.ProLeagues=PL;
})(window.TC=window.TC||{});
