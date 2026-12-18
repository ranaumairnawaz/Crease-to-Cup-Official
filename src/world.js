




























































































































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var U=TC.Util;
function PD(){return TC.ProData;}






function isW(){return!!(W&&W.g==='f');}
function RD(){
var R=TC.RealData;
if(isW())R=R&&typeof R.women==='function'?R.women():null;
return R&&R.nations&&typeof R.squad==='function'?R:null;
}

function womens(x){return!!(x&&typeof x==='object'&&x.g==='f');}

function syncG(){
var P=PD();
if(P&&typeof P.useWorld==='function')P.useWorld(isW()?'f':'m');


if(W&&P&&typeof P.useClubs==='function')P.useClubs(typeof W.lc==='string'?W.lc:null);

if(W&&P&&typeof P.useLeague==='function')P.useLeague(W.nation);
}

var KEY='tonk.world.v1',KEY1=KEY,VERSION=3,BUDGET=1.5*1024*1024,NEWS_MAX=200;



var MIN_VERSION=2;


(function(){try{var n=Number(root.localStorage&&root.localStorage.getItem('tonk.pro.slot'));if(n===2||n===3)KEY=KEY1+'.s'+n;}catch(e){}})();
var FK=['T20I','ODI','Test','T20','FC','T10'];


var NS=18;
var M=0,IN=1,NO=2,RU=3,BA=4,HS=5,HSN=6,C50=7,C100=8,F4=9,F6=10,WK=11,BB=12,BR=13,BW=14,BWR=15,W5=16,CT=17;







var WEEKS={club:[1,9],ccup:[10,17],dom1:[10,14],fc:[15,17],intl1:[18,20],test:[21,23],dom2:[24,29],tpl:[30,38],
test2:[32,33],intl2:[39,41],tcf:[41,41],intl3:[42,44],wc:[42,47],school:[1,9],atour:[21,23],
u19a:[18,20],u19t:[21,23],u19w:[18,23],u19q:[39,41],odc:[18,23],fcf:[40,40],
lgbbf:[18,23],lgdlt:[18,23],lgsat:[24,29],lgnzs:[24,29],lgsup:[30,36],lghat:[1,5],lgspi:[1,4],lgcrn:[2,8],lgwpl:[6,9],lgmjl:[42,47],lgacl:[18,21],lgmom:[12,14],lggtl:[1,3]};
var WEEKS_V1={club:[1,9],ccup:[10,17],fc:[10,12],dom1:[13,17],intl1:[18,20],test:[21,23],dom2:[24,29],tpl:[30,38],
test2:[32,33],intl2:[39,41],tcf:[41,41],intl3:[42,44],wc:[42,47],school:[1,9],atour:[21,23],
u19a:[18,20],u19t:[21,23],u19w:[18,23],u19q:[39,41],odc:[18,23],fcf:[40,40],
lgbbf:[18,23],lgdlt:[18,23],lgsat:[24,29],lgnzs:[24,29],lgsup:[30,36],lghat:[1,5],lgspi:[1,4],lgcrn:[2,8],lgwpl:[6,9],lgmjl:[42,47],lgacl:[18,21],lgmom:[12,14],lggtl:[1,3]};
function weeksFor(cal){return cal&&cal.wk===2?WEEKS:WEEKS_V1;}
var SEASON_WEEKS=47;
var ROLL_STEP=300;


var FMT={
T10:{overs:10,maxO:2,avg:20,sr:150,bnd:0.57},
T20:{overs:20,maxO:4,avg:24,sr:128,bnd:0.57},
ODI:{overs:50,maxO:10,avg:32,sr:88,bnd:0.55},
TEST:{overs:0,maxO:0,avg:34,sr:52,bnd:0.55}
};
var QS={avgK:45,srK:130,knee:8,slope:0.4};




var CLASS={k:{T20:0.9,ODI:1.2,TEST:1.0},cap:16};
function classEdge(gap,f){return clamp(gap,-CLASS.cap,CLASS.cap)*(CLASS.k[f]||CLASS.k.T20);}



var DEV={youngTo:25,peakTo:31,rate:0.16,games:0.1,form:0.05,peakRate:0.12,decline:[0.5,0.4],noise:0.6};



var MENTOR={gap:0.08,min:1,max:2};



var RETIRE=[[29,0.002],[30,0.006],[31,0.015],[32,0.03],[33,0.06],[34,0.1],[35,0.16],[36,0.25],[37,0.36],
[38,0.5],[39,0.65],[99,0.8]];
var QUIT=[['T20I',30,0.05,1],['ODI',32,0.06,2]];

var TQUIT=[30,34,0.04,1.5];


var REGEN={age:[16,19],gap:[30,27,24,21],spread:2.5};






var GT={every:[3,4],age:[16,18],pot:[92,97],from:23,to:32,slope:0.55};
var ROSTER={dom:15,tpl:15,club:14};





var GRACE=[0.4,0.5,0.65,0.85];

var SHAPE=[['batter',5],['allrounder_pace',2],['allrounder_spin',1],['pace',4],['spin',3]];





var ELO={base:1500,scale:900,mid:0.65,k:{T20:22,ODI:24,TEST:30},home:{T20:25,ODI:35,TEST:60}};
var HIST_MAX=120;



var OLD_BOOK={
Test:{f50:[26,0,'ENG','NZL'],f100:[57,0,'NZL','SRI'],six:[11,0,'PAK','ZIM'],part:[520,3,'SRI','BAN'],tt:[860,6,'ENG','WIN'],
lt:[33,10,'NZL','ENG'],hs:[375,0,'WIN','ENG'],bb:[9,51,'IND','AUS']},
ODI:{f50:[17,0,'RSA','AUS'],f100:[33,0,'AUS','BAN'],six:[15,0,'WIN','IND'],part:[340,2,'WIN','ZIM'],tt:[460,5,'ENG','NED'],
lt:[38,10,'ZIM','SRI'],hs:[219,0,'IND','NZL'],bb:[7,15,'SRI','ZIM']},
T20I:{f50:[13,0,'IND','SCO'],f100:[37,0,'SRI','IRE'],six:[14,0,'WIN','RSA'],part:[210,1,'AFG','IRE'],tt:[255,4,'AUS','USA'],
lt:[36,10,'NED','SRI'],hs:[156,0,'AUS','ENG'],bb:[6,7,'SRI','NAM']}
};







var REAL_BOOK={
Test:{hs:[400,1,'WIN','ENG','Brian Larder',null,2004],bb:[10,53,'ENG','AUS','Jim Lakeside',null,1956],
f50:[24,0,'RSA','ZIM','Jacques Callisthenics',null,2005],f100:[54,0,'NZL','AUS','Brendon McCollision',null,2016],
six:[12,0,'PAK','ZIM','Wasim Acrobat',null,1996],part:[624,3,'SRI','RSA','Kumar Sangfroid','Mahela Jayawinner',2006],
tt:[952,6,'SRI','IND',null,null,1997],lt:[26,10,'NZL','ENG',null,null,1955]},
ODI:{hs:[264,0,'IND','SRI','Rohit Charmer',null,2014],bb:[8,19,'SRI','ZIM','Chaminda Vast',null,2001],
f50:[16,0,'RSA','WIN','AB de Villains',null,2015],f100:[31,0,'RSA','WIN','AB de Villains',null,2015],
six:[17,0,'ENG','AFG','Eoin Mortarboard',null,2019],part:[372,2,'WIN','ZIM','Chris Gailforce','Marlon Sandals',2015],
tt:[498,4,'ENG','NED',null,null,2022],lt:[35,10,'ZIM','SRI',null,null,2004]},
T20I:{hs:[172,0,'AUS','ZIM','Aaron Finicky',null,2018],bb:[6,7,'IND','BAN','Deepak Charger',null,2019],
f50:[12,0,'IND','ENG','Yuvraj Sixer',null,2007],f100:[35,0,'RSA','BAN','David Thriller',null,2017],
six:[16,0,'AFG','IRE','Hazratullah Wallop',null,2019],part:[236,1,'AFG','IRE','Hazratullah Wallop','Usman Flick',2019],
tt:[297,6,'IND','BAN',null,null,2024],lt:[39,10,'NED','SRI',null,null,2014]},
FC:{hs:[501,1,'WIN','dom:ENG-surrey','Brian Larder',null,1994],bb:[10,10,'ENG','dom:ENG-somerset','Hedley Verbatim',null,1932],
f50:[13,0,'ENG','dom:ENG-kent',null,null,2011],f100:[35,0,'AUS','dom:AUS-victoria',null,null,2008],six:[16,0,'NZL','dom:NZL-otago',null,null,2014],
part:[624,3,'SRI','RSA','Kumar Sangfroid','Mahela Jayawinner',2006],tt:[1107,10,'AUS','dom:AUS-newsouthwales',null,null,1926],
lt:[12,10,'ENG','dom:ENG-yorkshire',null,null,1907]},
T20:{hs:[175,1,'WIN','tpl:hbb','Chris Gailforce',null,2013],bb:[7,12,'PAK','dom:PAK-sindh',null,null,2018],
f50:[12,0,'IND','ENG','Yuvraj Sixer',null,2007],f100:[30,0,'WIN','tpl:hbb','Chris Gailforce',null,2013],
six:[18,0,'WIN','dom:BAN-dhaka','Chris Gailforce',null,2017],part:[229,2,'IND','tpl:cdk','Virat Kohlrabi','AB de Villains',2016],
tt:[344,4,'ZIM','NAM',null,null,2024],lt:[39,10,'NED','SRI',null,null,2014]}
};
var BOOKS=['Test','ODI','T20I','FC','T20'];
var REC_KEYS=['hs','f50','f100','six','bb','part','tt','lt'];
var REC_LABEL={hs:'HIGHEST SCORE',f50:'FASTEST FIFTY',f100:'FASTEST HUNDRED',six:'MOST SIXES IN AN INNINGS',bb:'BEST BOWLING',
part:'HIGHEST PARTNERSHIP',tt:'HIGHEST TEAM TOTAL',lt:'LOWEST TEAM TOTAL'};
var REC_LOW={f50:1,f100:1,lt:1};
var REC_LOG=40;

var W=null,TX=null;


function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function hash(s){return U.hashString(String(s));}
function rngFor(s){return U.makeRng(hash(s));}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function clone(o){return o===undefined?undefined:JSON.parse(JSON.stringify(o));}
function round1(v){return Math.round(v*10)/10;}
function round2(v){return Math.round(v*100)/100;}
function fill(tpl,vars){return String(tpl).replace(/\{(\w+)\}/g,function(m,k){return vars&&vars[k]!==undefined&&vars[k]!==null?String(vars[k]):m;});}
function ordinal(n){var s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}
function knee(d){var a=Math.abs(d);return a<=QS.knee?d:(d<0? -1:1)*(QS.knee+(a-QS.knee)*QS.slope);}
function keys(){return PD().RATING_KEYS;}
function abs(season,week){return season*100+week;}
function newLine(){var a=[];for(var i=0;i<NS;i++)a.push(0);a[BW]= -1;return a;}


function storage(){try{var S=TC.Saves;return S&&typeof S.getItem==='function'?S:(root.localStorage||null);}catch(e){return null;}}


var RK=null;
function rk(){if(!RK){RK={};keys().forEach(function(k,i){RK[k]=i;});}return RK;}
function rget(rec,k){return rec.q[rk()[k]];}
function batSkill(q,spin){var K=rk();return 0.25*q[K.timing]+0.2*q[K.power]+0.2*q[K.placement]+0.25*(spin?q[K.vsSpin]:q[K.vsPace])+0.1*q[K.temperament];}
function batOvr(q){var K=rk();return 0.22*q[K.timing]+0.18*q[K.power]+0.18*q[K.placement]+0.16*q[K.vsPace]+0.16*q[K.vsSpin]+0.1*q[K.temperament];}
function isSpin(style){return style==='offspin'||style==='legspin';}
function bowlOvr(q,style){
var K=rk();
return isSpin(style)?0.34*q[K.accuracy]+0.3*q[K.movement]+0.24*q[K.variation]+0.06*q[K.pace]+0.06*q[K.stamina]
:0.3*q[K.accuracy]+0.26*q[K.pace]+0.24*q[K.movement]+0.12*q[K.variation]+0.08*q[K.stamina];
}
function bowls(role){return role==='pace'||role==='spin'||role==='allrounder_pace'||role==='allrounder_spin';}
function isAR(role){return role==='allrounder_pace'||role==='allrounder_spin';}

function worth(rec){
var b=batOvr(rec.q),w=bowlOvr(rec.q,rec.y);
return rec.r==='batter'?b+(rec.k?1:0):rec.r==='pace'||rec.r==='spin'?w:(b+w)/2+3;
}


var TWIST=[['son','sun'],['er','ar'],['ey','ay'],['ton','tun'],['ie','y'],['an','un'],['ell','elle'],['ck','k'],['ll','l']];


var KEEP_WHOLE= /^(uddin|haque|haq|hoque|karim|shah|khan|ali|ahmed|ahmad|hossain|hussain|hasan|hassan|rahman|rahim|islam|singh|kaur|kumar|das|mahmud|mahmood|iqbal|gazi|krishna|shankar|christian)$|(ullah|uddin|haq)$/i;


var CRUDE= /fart|poo|shit|piss|crap|turd|wank|arse|anal|anus|dick|cock|bum|kill/i;




function twist(last,rng,force,first){
var t=twistDraw(last,rng,force);
if(t===last||isW()||KEEP_WHOLE.test(last)||(CRUDE.test(t)&& !CRUDE.test(last)))return last;
return typeof PD().nearName==='function'&&PD().nearName(first||'',t)?last:t;
}
function twistDraw(last,rng,force){
if(!force&&(rng()<0.5||last.length<5))return last;
for(var i=0;i<TWIST.length;i++){
var t=TWIST[(i+Math.floor(rng()*TWIST.length))%TWIST.length];
if(last.length>t[0].length+2&&last.slice(-t[0].length)===t[0])return last.slice(0,-t[0].length)+t[1];
}
var v='aeiou',idx=[];
for(var j=1;j<last.length-1;j++)if(v.indexOf(last[j])>=0)idx.push(j);
if(!idx.length)return last;
var at=idx[Math.floor(rng()*idx.length)],sw={a:'o',e:'i',i:'e',o:'a',u:'o'}[last[at]];
return last.slice(0,at)+sw+last.slice(at+1);
}

var PARTICLES={van:1,von:1,de:1,du:1,da:1,di:1,der:1,den:1,del:1,della:1,le:1,la:1,ter:1,ten:1,dos:1,das:1,
al:1,el:1,bin:1,ibn:1,st:1};
function shortName(name){
var parts=String(name).trim().split(/\s+/),i=parts.length-1;
while(i>0&&PARTICLES[parts[i-1].toLowerCase()])i--;
var full=parts.slice(i).join(' ').toUpperCase();
return full.length<=11?full||'X':(parts[parts.length-1]||'X').toUpperCase().slice(0,11);
}


function poolFor(code){
var n=code?PD().nation(code):null,N=PD().NAMES,pool=(n&&N[n.names])||N.suburban;
return isW()&&typeof PD().womensPool==='function'?PD().womensPool(pool):pool;
}
var LOOK={
hair:['bald','buzz','bowl','sidepart','long','bob','ponytail','mohawk','afro','mullet','curtains','undercut','curly','receding','spiky'],
hairW:[2,5,1,5,1,1,1,0.5,1.5,1,1,2,1.5,1,1],
brows:['thick','thin','angry','worried'],fh:['none','none','none','stubble','goatee','mustache','beard','boxed'],
gl:['none','none','none','none','none','none','square','round','shades'],build:['thin','average','average','stocky','tall'],
head:['round','long','square'],mouth:['flat','flat','smirk','frown'],fhw:['cap','cap','sunhat','beanie']
};
var BROW_FOR={'#3B2A1E':'#2A1C12','#1A1A1A':'#121212','#B5532A':'#853A1B','#D8B26A':'#9C7A3C','#9C9C9C':'#6E6E6E','#5A3A22':'#3A2414'};

function lookFor(rec,id){

var rng=U.makeRng(hash('look:'+id+':'+(rec.ln||rec.n||''))||1),S=PD().SKIN,H=PD().HAIR,n=PD().nation(rec.c),sk=n?n.skin:{fair:1},pairs=[];
for(var k in sk)if(S[k])pairs.push([k,sk[k]]);
var skinKey=pairs.length?rng.weighted(pairs):'fair';
var dark=skinKey==='brown'||skinKey==='deep'||skinKey==='olive';


var hc=dark?(rng()<0.8?H.black:H.dark):rng.weighted([[H.dark,3],[H.mid,3],[H.blond,2],[H.ginger,1],[H.black,1]]);
var look={
skin:S[skinKey],height:round2(rng.range(0.94,1.08)),build:rng.pick(LOOK.build),headShape:rng.pick(LOOK.head),
hair:rng.weighted(LOOK.hair.map(function(h,i){return[h,LOOK.hairW[i]];})),hairColor:hc,brows:rng.pick(LOOK.brows),
browColor:BROW_FOR[hc]||'#2A1C12',
eyes:{size:round2(rng.range(0.92,1.12)),lid:round2(rng.range(0.34,0.62)),pupil:round2(rng.range(0.23,0.31)),
bloodshot:round2(rng()<0.25?rng.range(0.2,0.6):0),bags:round2(rng.range(0.1,0.65))},
facialHair:rng.pick(LOOK.fh),glasses:rng.pick(LOOK.gl),mouth:rng.pick(LOOK.mouth),headwear:'none'
};
if(rng()<0.45)look.fieldHeadwear=rng.pick(LOOK.fhw);
if(TC.Pron&&TC.Pron.female(rec))look.facialHair='none';
if(isW())womanLook(look,id);
return look;
}


function womanLook(look,id){
return TC.WomenLook.apply(look,'w:'+id);
}

function withAge(look,age){
if(!look||typeof age!=='number')return look;
var o={};for(var k in look)o[k]=look[k];
o.age=age;
return o;
}


function nextId(){W.nid=(W.nid||0)+1;return'w'+W.nid.toString(36);}


var NAMESET=null;
function namesInUse(){
if(!W)return null;
if(NAMESET&&NAMESET.w===W)return NAMESET.set;
var set={},R=RD();
for(var id in W.P){
var r=W.P[id],rp=r.rl&&R?R.player(id):null,nm=rp?rp.name:r.n;
if(nm)set[String(nm).toLowerCase()]=1;
}
goneNames(set);
NAMESET={w:W,set:set};
return set;
}




var GONE_MAX=9000;
function goneKey(name){var h=hash('gone:'+String(name).toLowerCase())>>>0,s=h.toString(36);return('0000000'+s).slice(-7);}
function goneNames(set){
var g=W&&typeof W.gn==='string'?W.gn:'';
for(var i=0;i+7<=g.length;i+=7)set['#'+g.slice(i,i+7)]=1;
return set;
}
function goneAdd(name){
if(!W|| !name)return;
var k=goneKey(name),g=(typeof W.gn==='string'?W.gn:'')+k;
if(g.length>GONE_MAX*7)g=g.slice(g.length-GONE_MAX*7);
W.gn=g;
if(NAMESET&&NAMESET.w===W)NAMESET.set['#'+k]=1;
}

function nameTaken(used,full){var l=String(full).toLowerCase();return!!(used&&(used[l]||(W&&W.gn&&used['#'+goneKey(l)])));}






var NAME_TRIES=64,LEAGUE_TRIES=48,WORLD_TRIES=16;

function surOf(id){
var r=W.P[id],s=r?r.s:'';
if(r&&r.rl){var R=RD(),rp=R?R.player(id):null;s=rp?rp.short:'';}
return String(s||'').toUpperCase().replace(/^[A-Z]\.? (?=\S)/,'');
}


function leagueOf(ref){
var s=String(ref||''),kind=s.split(':')[0],id=s.split(':')[1];
if(kind==='club')return PD().CLUBS.map(function(c){return'club:'+c.id;});
if(kind==='tpl')return PD().FRANCHISES.map(function(f){return'tpl:'+f.id;});
if(kind!=='dom')return null;
var pv=PD().province(id),n=pv?PD().nation(pv.nation):null,a=n?n.provinces.map(function(x){return'dom:'+x.id;}):[s];
a.nation=n?n.code:null;
return a;
}


function leagueNames(refs){
if(!W|| !refs)return null;
var c={},add=function(k,n){if(k)c[k]=(c[k]||0)+(n||1);};
refs.forEach(function(ref){(W.teams[ref]||[]).forEach(function(id){if(active(id))add(surOf(id));});});
if(W.career&&W.P[W.career]&&W.P[W.career].pro)add(surOf(W.career));
var ri=refs.nation&&surnamesInUse()?SURSET.intl[refs.nation]:null;
if(ri)for(var k in ri)add(k,ri[k]);
return c;
}




var SURSET=null;
function surnamesInUse(){
if(!W)return null;
if(SURSET&&SURSET.w===W)return SURSET.n;
var n={},intl={};
for(var id in W.P){
var r=W.P[id];
if(r.x||id.charAt(0)==='y')continue;
var k=surOf(id);
if(!k)continue;
n[k]=(n[k]||0)+1;
if(r.rl&& !r.dm&&r.c){var I=intl[r.c]||(intl[r.c]={});I[k]=(I[k]||0)+1;}
}
SURSET={w:W,n:n,intl:intl};
return n;
}







function pickName(pool,first,last,opts,mates,lg,tag){
var used=namesInUse(),wn=surnamesInUse(),kOf=function(l){return shortName(l);};
var nr=rngFor((tag||'name')+':'+(W?W.seed+':'+((W.nid|0)+1):'')+':'+first+' '+last),ms={};
if(mates)for(var m=0;m<mates.length;m++)if(active(mates[m]))ms[surOf(mates[m])]=1;
var mate=function(k){return ms[k]===1;};
var near=function(k){return mate(k)|| !!(lg&&lg[k]);};



var isC=typeof PD().isComic==='function'?PD().isComic:null,cs=null;
var comicSide=function(){
if(cs!==null)return cs;
cs=false;
if(mates)for(var mc=0;mc<mates.length&& !cs;mc++)if(active(mates[mc])&&W.P[mates[mc]]&&typeof W.P[mates[mc]].n==='string'&&isC(W.P[mates[mc]].n))cs=true;
if(lg&& !cs)for(var lk in lg)if(lg[lk]>0&&isC(lk)){cs=true;break;}
return cs;
};
var comicHit=function(l){return!!isC&&isC(l)&&comicSide();};
var taken=function(t){
var k=kOf(last);
return nameTaken(used,first+' '+last)||(t<LEAGUE_TRIES&&(near(k)||comicHit(last)))||(t<WORLD_TRIES&& !!(wn&&wn[k]))||
nearReal(first,last);
};

var nearReal=function(f,l){return typeof PD().nearName==='function'&&PD().nearName(f,l);};

var ff=isW()&&typeof PD().firstForW==='function'?PD().firstForW:PD().firstFor;
var firstOf=function(l){return typeof ff==='function'?ff(pool,l,nr):nr.pick(pool.first);};
var draw=function(){last=nr.pick(pool.last);first=firstOf(last);if(opts.debut)last=twist(last,nr,!!opts.regen,first);};
if(!opts.drawn)first=firstOf(last);
if(opts.debut&& !opts.drawn)last=twist(last,nr,!!opts.regen,first);
for(var t=0;t<NAME_TRIES&&taken(t);t++)draw();
if((mates||lg)&&near(kOf(last))){

var L=pool.last.length,at=Math.floor(nr()*L),best=null,bn=Infinity;
for(var i=0;i<L;i++){
var l=pool.last[(at+i)%L],k=kOf(l),v=(mate(k)?1000:0)+(comicHit(l)?500:0)+(lg&&lg[k]?4*lg[k]:0)+(wn&&wn[k]?1:0);
if(v<bn){bn=v;best=l;}
}
if(best!==null){
first=firstOf(best);
last=opts.debut?twist(best,nr,!!opts.regen,first):best;
for(var f=0;f<32&&(nameTaken(used,first+' '+last)||nearReal(first,last));f++)first=firstOf(best);
}
}
if(used)used[(first+' '+last).toLowerCase()]=1;
if(wn)wn[kOf(last)]=(wn[kOf(last)]||0)+1;
return{first:first,last:last};
}


function fitName(id,ref,opts){
var r=W.P[id],lg=r&&typeof r.n==='string'?leagueNames(leagueOf(ref)):null,k=r?r.s:'';
if(!lg|| !(lg[k]>1))return;
lg[k]--;
var used=namesInUse(),wn=surnamesInUse(),sp=r.n.indexOf(' ');
if(sp<0)return;
if(used)delete used[r.n.toLowerCase()];
if(wn&&wn[k]>0)wn[k]--;
var o={},x;
for(x in opts)o[x]=opts[x];
o.drawn=true;
var nm=pickName(poolFor(r.c),r.n.slice(0,sp),r.n.slice(sp+1),o,W.teams[ref]||null,lg,'rename');
r.n=nm.first+' '+nm.last;
r.s=shortName(nm.last);
}

function genPlayer(code,role,m,age,rng,opts){
opts=opts||{};
var pool=poolFor(code),first=rng.pick(pool.first),last=rng.pick(pool.last);


var mates=opts.team&&W&&W.teams[opts.team]?W.teams[opts.team]:null;
var nm=pickName(pool,first,last,opts,mates,opts.lg||(opts.team?leagueNames(leagueOf(opts.team)):null));
first=nm.first;last=nm.last;
if(opts.lg)opts.lg[shortName(last)]=(opts.lg[shortName(last)]||0)+1;
var style=opts.style||(role==='pace'?(rng()<0.55?'fast':'medium'):role==='spin'||role==='allrounder_spin'?(rng()<0.55?'offspin':'legspin')
:role==='allrounder_pace'?(rng()<0.65?'medium':'fast'):(rng()<0.6?'medium':'offspin'));
var talent=rng.normal(0,3.2),B=PD().BAT_KEYS,Wk=PD().BOWL_KEYS,r={},k,j;
var batMean,bowlMean;
if(role==='batter'){batMean=m+talent;bowlMean=m-22;}
else if(role==='pace'||role==='spin'){batMean=m-21+talent*0.5;bowlMean=m+talent;}
else{batMean=m-3+talent;bowlMean=m-3+talent;}
for(j=0;j<B.length;j++){k=B[j];r[k]=batMean+rng.normal(0,3.5)-(k==='temperament'?4:0);}
for(j=0;j<Wk.length;j++){k=Wk[j];r[k]=bowlMean+rng.normal(0,3.5);}
if(role==='spin'||role==='allrounder_spin')r.pace=bowlMean-14+rng.normal(0,3);
if(role==='pace'&&style==='fast')r.pace+=4;
r.catching=m-6+rng.normal(0,6)+(opts.keeper?14:0);
var q=keys().map(function(key){return Math.round(clamp(r[key],10,97));});
var hands=opts.hands;
if(!hands){
var a=rng()<0.3?'L':'R',share=isSpin(style)?0.25:0.2,pL=a==='L'?share+0.18:share-0.077;
hands=a+(rng()<pL?'L':'R');
}

if(!opts.style&&hands.charAt(1)==='L'&&isSpin(style))style=style==='offspin'?'legspin':'offspin';
var rec={n:first+' '+last,s:shortName(last),c:code,r:role,y:style,h:hands,
a:age,q:q,f:50,t:opts.team||null,x:0,d:num(opts.season,W?W.season:1),S:{}};
if(opts.keeper)rec.k=1;
potential(rec,rng);
return rec;
}

function potential(rec,rng){
var o=worth(rec),room=rec.a<26?(26-rec.a)*rng.range(0.4,1.6):rng()*1.5;
rec.p=Math.round(clamp(o+room,o,99));
rec.pk=Math.round(o);
}

function backstory(rec,level,rng){
var years=clamp(rec.a-20+Math.round(rng.range(-1,1)),0,18);
if(!years)return;
var bat=batOvr(rec.q),bowl=bowlOvr(rec.q,rec.y);
var add=function(fk,games,F,m0){
var L=rec.S[fk]||(rec.S[fk]=newLine());
var n=Math.round(games*years*rng.range(0.6,1)),d=(bat-m0)/45,inns=Math.round(n*(fk==='FC'?1.7:0.85)*(rec.r==='pace'||rec.r==='spin'?0.7:1));
if(!n)return;
var avg=F.avg*Math.exp(d)*(rec.r==='pace'||rec.r==='spin'?0.35:isAR(rec.r)?0.75:1),sr=F.sr*Math.exp(d/2.9);
var no=Math.round(inns*0.12),runs=Math.max(0,Math.round(avg*(inns-no)*rng.range(0.8,1.2)));
L[M]+=n;L[IN]+=inns;L[NO]+=no;L[RU]+=runs;L[BA]+=Math.round(runs*100/Math.max(20,sr));
L[HS]=Math.max(L[HS],Math.round(Math.min(runs,avg*rng.range(2.2,4.2))));
L[C100]+=Math.floor(runs/(fk==='FC'?900:1500)*rng.range(0.5,1.4));
L[C50]+=Math.floor(runs/(fk==='FC'?350:420)*rng.range(0.6,1.3));
L[F4]+=Math.round(runs*0.09);L[F6]+=Math.round(runs*(fk==='FC'?0.006:0.03));
if(bowls(rec.r)){
var overs=n*(fk==='FC'?22:fk==='T20'?3.2:1.8)*(isAR(rec.r)?0.55:1);
var econ=(fk==='FC'?3.2:fk==='T20'?7.9:9.4)*Math.exp(-(bowl-m0)/60);
var bsr=(fk==='FC'?58:fk==='T20'?19:14)*Math.exp(-(bowl-m0)/40);
L[BB]+=Math.round(overs*6);L[BR]+=Math.round(overs*econ);L[WK]+=Math.round(overs*6/bsr);
L[BW]=Math.max(L[BW],Math.min(fk==='FC'?7:4,Math.round(L[WK]/Math.max(1,n)*3.2)));L[BWR]=Math.round(L[BW]*(fk==='FC'?14:6));
if(fk==='FC')L[W5]+=Math.floor(L[WK]/28);
}
L[CT]+=Math.round(n*(rec.k?2.2:0.45));
};
var m0=PD().LEVELS[level]?PD().LEVELS[level].mean+6:50;
if(level==='club')add('T10',7,FMT.T10,m0);
else{
add('T20',level==='franchise'?12:9,FMT.T20,m0);
add('FC',4,FMT.TEST,m0);
}
}
function teamMean(ref){
var L=PD().LEVELS,kind=ref.split(':')[0],id=ref.split(':')[1],t;
if(kind==='club'){t=PD().club(id);return L.club.mean+L.club.spread*(t?t.strength:0.5);}
if(kind==='dom'){t=PD().province(id);return L.domestic.mean+L.domestic.spread*(t?t.strength:0.5)+(t?natLevel(t.nation):0);}
if(kind==='tpl'){t=PD().franchise(id);return L.franchise.mean+L.franchise.spread*(t?t.strength:0.5);}
if(kind==='free')return L.domestic.mean+L.domestic.spread*0.5;
return L.international.mean;
}
function teamNation(ref,rng){
var kind=ref.split(':')[0],id=ref.split(':')[1];
if(kind==='dom'){var pv=PD().province(id);return pv?pv.nation:'NAM';}
if(kind==='club')return W.nation;

var f=PD().franchise(id);
return f&&f.nation&&rng()<0.5?f.nation:rng.pick(PD().NATION_CODES);
}
function fillRoster(ref,rng,opts){
opts=opts||{};
var kind=ref.split(':')[0],size=ROSTER[kind]||15,ids=W.teams[ref]||(W.teams[ref]=[]);
var m=teamMean(ref),have={};
ids.forEach(function(id){var r=W.P[id];if(r){have[r.r]=(have[r.r]||0)+1;if(r.k)have.keeper=(have.keeper||0)+1;}});
var made=[],lg=null;
var add=function(role,keeper){
var age=opts.debut?18+Math.floor(rng()*4):19+Math.floor(rng()*15);
if(!lg)lg=leagueNames(leagueOf(ref))||undefined;
var rec=genPlayer(teamNation(ref,rng),role,m-(opts.debut?2:0),age,rng,{team:ref,keeper:keeper,debut:opts.debut,season:opts.season,lg:lg});
var id=nextId();
W.P[id]=rec;
if(!opts.debut)backstory(rec,kind==='club'?'club':kind==='tpl'?'franchise':'domestic',rng);
ids.push(id);
made.push(id);
have[role]=(have[role]||0)+1;
if(keeper)have.keeper=(have.keeper||0)+1;
};
if(!(have.keeper>0))add('batter',true);
for(var s=0;s<SHAPE.length&&ids.length<size;s++){
var role=SHAPE[s][0],want=SHAPE[s][1]-(role==='batter'?1:0);
while((have[role]||0)<want+(role==='batter'&&have.keeper?1:0)&&ids.length<size)add(role,false);
}
while(ids.length<size)add(SHAPE[Math.floor(rng()*SHAPE.length)][0],false);
return made;
}


function realList(){var R=RD();return R?R.list():[];}
function realRole(rp){
var spin=rp.bowl==='offspin'||rp.bowl==='legspin';
if(rp.role==='bowler')return spin?'spin':'pace';
if(rp.role==='allrounder')return spin?'allrounder_spin':'allrounder_pace';
return'batter';
}
function realStyle(rp,role){
var st=rp.bowl,spinRole=role==='spin'||role==='allrounder_spin';
if(PD().STYLES[st]&&(role==='batter'||isSpin(st)===spinRole))return st;
return spinRole?'offspin':'medium';
}
function realRec(rp,season){
var role=realRole(rp),flat={},g,k;
for(g in rp.ratings)for(k in rp.ratings[g])flat[k]=rp.ratings[g][k];

var dy=num(rp.debutYear,0),born=num(rp.born,0),yr=parseInt(String((RD()&&RD().generatedAt)||'2026').slice(0,4),10)||2026;
var age=born?clamp(yr-born,16,45):dy?clamp(21+(yr-dy)+(hash(rp.id)%3)-1,19,40):24+hash(rp.id)%9;
var rec={rl:1,c:rp.nation,r:role,y:realStyle(rp,role),h:(rp.bat==='L'?'L':'R')+(rp.arm==='L'?'L':'R'),
a:age+(season-1),q:keys().map(function(key){return Math.round(clamp(num(flat[key],40),10,99));}),
f:realForm(rp),t:null,x:0,d:0,S:{}};
if(rp.role==='keeper')rec.k=1;
if(rp.star)rec.st=1;
if(rp.qf)rec.qf=rp.qf&7;
return rec;
}


function homeFor(id){
var r=W.P[id];
if(!r||(r.t&&W.teams[r.t]&&W.teams[r.t].indexOf(id)>=0))return;
var R=RD(),rp=r.rl&&R?R.player(id):null,pv=rp?rp.home||rp.dom:null;
joinTeam(id,pv&&PD().province(pv)?'dom:'+pv:W.dom&&r.c?'free:'+r.c:provinceFor(r.c,id));
}



var QF_REV=2;
function realQuits(){
var R=RD();
W.qfr=QF_REV;
if(!R)return;
Object.keys(W.P).forEach(function(id){
var r=W.P[id],rp=r.rl?R.player(id):null;
if(!rp|| !rp.qf||r.x)return;
r.qf=(r.qf|0)|(rp.qf&7);
touch(id);
if(!intlDone(r))return;
var N=r.c&&W.nat[r.c];
if(N){N.pool=N.pool.filter(function(x){return x!==id;});['T20','ODI','TEST'].forEach(function(f){if(N.xi[f])N.xi[f]=N.xi[f].filter(function(x){return x!==id;});});}
homeFor(id);
});
}







var ROSTER_REAL=15,FREE_MAX=60,SEED_TPL=8,REAL_FIT={tol:6,max:14};
function domRD(){
var R=RD();
if(!R||typeof R.domesticReady!=='function')return null;
if(!R.domesticReady()&&typeof R.ensureDomestic==='function'){try{R.ensureDomestic();}catch(e){}}
return R.domesticReady()&&typeof R.domestic==='function'&&typeof R.domTeam==='function'?R:null;
}


function needsDomestic(){return!!(W&&W.dom&& !domRD());}


function realBase(rp,fk){
if(!rp)return null;
var s=rp.stats?rp.stats[fk]||null:null;
if(!s&&W&&W.dom&&rp.dstats)s=rp.dstats[fk]||null;
return s;
}
function addReal(rp,ref,season){
var rec=realRec(rp,season);
rec.dm=1;
if(rp.cap)rec.cp=1;
potential(rec,rngFor('pot:'+rp.id));
W.P[rp.id]=rec;
joinTeam(rp.id,ref);
return rec;
}


function fitReal(ref,ids,target,shiftIn){
if(!ids.length)return 0;
var sum=0;
ids.forEach(function(id){sum+=worth(W.P[id]);});
var d=(target!==undefined?target:teamMean(ref))-sum/ids.length;
var shift=shiftIn!==undefined?shiftIn:Math.abs(d)<=REAL_FIT.tol?0:(d<0? -1:1)*Math.min(REAL_FIT.max,Math.abs(d)-REAL_FIT.tol);
if(!shift)return 0;
ids.forEach(function(id){
var r=W.P[id];
r.q=r.q.map(function(v){return Math.round(clamp(v+shift,10,99));});
r.pk=Math.round(worth(r));
r.p=Math.max(Math.round(clamp(num(r.p,r.pk)+shift,10,99)),r.pk);
});
return shift;
}
function seedDomestic(DR,season){
PD().NATIONS.forEach(function(n){
var shifts=[],target=0;
n.provinces.forEach(function(pv){
var ref='dom:'+pv.id,got=[];
target+=teamMean(ref)/n.provinces.length;
(DR.domTeam(pv.id)||[]).forEach(function(id){
if(got.length>=ROSTER_REAL||W.P[id])return;
var rp=DR.player(id);
if(rp&&rp.nation===n.code){addReal(rp,ref,season);got.push(id);}
});
if(got.length)shifts.push(fitReal(ref,got));
});
var rest=(DR.domestic(n.code)||[]).filter(function(rp){return rp&& !W.P[rp.id];});
var wv={};
rest.forEach(function(rp){wv[rp.id]=worth(realRec(rp,season));});
rest.sort(function(a,b){return wv[b.id]-wv[a.id]||(a.id<b.id? -1:1);});
var mk=rest.slice(0,FREE_MAX).map(function(rp){addReal(rp,'free:'+n.code,season);return rp.id;});


var sh=0;
shifts.forEach(function(x){sh+=x/shifts.length;});
fitReal('free:'+n.code,mk,target,shifts.length?Math.round(sh):undefined);
});
}


function seedFranchises(){
var pool=[];
for(var id in W.P){var r=W.P[id];if(r.dm&& !r.x&& !r.fr&&r.a<=34)pool.push(id);}
pool.sort(function(a,b){return selScore(b)-selScore(a)||(a<b? -1:1);});
for(var round=0;round<SEED_TPL&&pool.length;round++){
PD().FRANCHISES.forEach(function(f){
if(!pool.length)return;
var at=0;
if(round%2===0&&f.nation)for(var k=0;k<pool.length;k++)if(W.P[pool[k]].c===f.nation){at=k;break;}
var pid=pool.splice(at,1)[0],ref='tpl:'+f.id;
(W.teams[ref]||(W.teams[ref]=[])).push(pid);
W.P[pid].fr=ref;
});
}
}
function realForm(rp){
var b=(rp.form&&rp.form.bat)||[],w=(rp.form&&rp.form.bowl)||[],s=50;
if(b.length){var m=0;b.slice(-5).forEach(function(x){m+=x;});s=35+clamp(m/Math.min(5,b.length),0,60)*0.6;}
if(w.length&&(rp.role==='bowler'||rp.role==='allrounder')){var n=0;w.slice(-5).forEach(function(x){n+=x;});s=Math.max(s,35+clamp(n/Math.min(5,w.length),0,4)*12);}
return Math.round(clamp(s,20,90));
}


function create(o){
o=o||{};
var seed=(o.seed!==undefined?o.seed:hash('world:'+o.careerId))>>>0,season=num(o.season,1);
W={v:VERSION,career:o.careerId||null,seed:seed,nation:o.nation||'NAM',season:season,week:0,nid:0,
P:{},teams:{},nat:{},news:[],cal:null,tables:{},bornAt:season,played:0,
y0:num(o.y0,0)>1900?o.y0:o.player&&num(o.player.y0,0)>1900?o.player.y0:new Date().getFullYear()};
if(o.g==='f')W.g='f';
if(typeof o.lc==='string'&&o.lc)W.lc=o.lc;
W.lgn=1;
W.tplv=1;
syncG();
var rng=U.makeRng(seed);

realList().forEach(function(rp){var rec=W.P[rp.id]=realRec(rp,season);potential(rec,rngFor('pot:'+rp.id));});


var DR=o.domestic?domRD():null;
if(DR){W.dom=1;seedDomestic(DR,season);}

PD().CLUBS.forEach(function(c){fillRoster('club:'+c.id,rng);});
PD().NATIONS.forEach(function(n){n.provinces.forEach(function(pv){fillRoster('dom:'+pv.id,rng);});});
if(DR)seedFranchises();
PD().FRANCHISES.forEach(function(f){fillRoster('tpl:'+f.id,rng);});


W.qfr=QF_REV;
realList().forEach(function(rp){if(W.P[rp.id]&&intlDone(W.P[rp.id]))homeFor(rp.id);});

PD().NATION_CODES.forEach(function(code){initNation(code);});
if(o.player)touchCareer(o.player);
takeSnap(season);
extrasUp();
return W;
}


function extrasUp(){
if(!isObj(W.elo)|| !isObj(W.elo.r)){
W.elo={r:{T20:{},ODI:{},TEST:{}},n:{T20:{},ODI:{},TEST:{}}};
PD().NATIONS.forEach(function(n){
var v=Math.round(ELO.base+ELO.scale*(n.strength-ELO.mid));
['T20','ODI','TEST'].forEach(function(f){W.elo.r[f][n.code]=v;W.elo.n[f][n.code]=0;});
});
}
if(!(num(W.y0,0)>1900))W.y0=2026;
if(!isObj(W.rb)|| !isObj(W.rb.Test))W.rb=seedBook();
if(!Array.isArray(W.hist))W.hist=[];
if(!isObj(W.ev))W.ev={};
try{natsUp();}catch(e){}
if(!W.rb.evv){W.rb.evv=1;evBooksUp();}
if(W.rb.hv!==5)holdersUp();
nsUp();
trUp();
}



function natsUp(){
var added=[];
if(!isObj(W.nat)|| !isObj(W.P))return added;
var season=num(W.season,1);
PD().NATION_CODES.forEach(function(code){
if(isObj(W.nat[code]))return;
var rng=rngFor(W.seed+':nat:'+code),n=PD().nation(code),mine=[];
realList().forEach(function(rp){
if(rp.nation!==code||W.P[rp.id])return;
var rec=W.P[rp.id]=realRec(rp,season);
potential(rec,rngFor('pot:'+rp.id));
mine.push(rp.id);
});
if(n)n.provinces.forEach(function(pv){fillRoster('dom:'+pv.id,rng);});
mine.forEach(function(id){if(intlDone(W.P[id]))homeFor(id);});
initNation(code);
if(n&&isObj(W.elo)&&isObj(W.elo.r)){
var v=Math.round(ELO.base+ELO.scale*(n.strength-ELO.mid));
['T20','ODI','TEST'].forEach(function(f){
if(!isObj(W.elo.r[f])|| !isObj(W.elo.n[f]))return;
if(W.elo.r[f][code]===undefined){W.elo.r[f][code]=v;W.elo.n[f][code]=0;}
var T=W.tr;
if(isObj(T)&&isObj(T.b)&&isObj(T.b[f])&& !Array.isArray(T.b[f][code])){
var r=clamp(Math.round(TR.mid+(v-ELO.base)*TR.scale),5,170);
T.b[f][code]=[[season-2,r*TR.seed,TR.seed,1]];
}
});
}
added.push(code);
});
if(added.length)W.dirty=true;
return added;
}
function initNation(code){
var R=RD(),N=W.nat[code]={pool:[],xi:{}};
if(R&&R.nations[code]){
R.nations[code].players.forEach(function(rp){if(W.P[rp.id]&& !intlDone(W.P[rp.id]))N.pool.push(rp.id);});
['T20','ODI','TEST'].forEach(function(f){
var x=null;
try{x=R.xi(code,f==='TEST'&& !(R.formats&&R.formats.indexOf('TEST')>=0)?'ODI':f);}catch(e){x=null;}
if(x&&x.players)N.xi[f]=x.players.map(function(rp){return rp.id;}).filter(function(id){return!!W.P[id]&&fitFor(id,f);});
});
}
if(N.pool.length<16)promote(code,16-N.pool.length,false);
['T20','ODI','TEST'].forEach(function(f){if(!N.xi[f]||N.xi[f].length!==11)N.xi[f]=selectXI(code,f);});
}


var ROLE_C={batter:'b',pace:'p',spin:'s',allrounder_pace:'a',allrounder_spin:'o'};
var ROLE_D={b:'batter',p:'pace',s:'spin',a:'allrounder_pace',o:'allrounder_spin'};
var STYLE_C={fast:'f',medium:'m',offspin:'o',legspin:'l'},STYLE_D={f:'fast',m:'medium',o:'offspin',l:'legspin'};
function packLine(L){var a=L.slice();while(a.length&&a[a.length-1]===0)a.pop();return a.join(',');}
function unpackLine(s){
var p=s?String(s).split(','):[],a=[];

for(var i=0;i<NS;i++)a.push(i<p.length? +p[i]||0:i===BW?(a[BB]>0?0: -1):0);
if(p.length>BW&&p[BW]==='-1')a[BW]= -1;
return a;
}
function packMap(o,f){var s='';for(var k in o)s+=(s?';':'')+k+':'+f(o[k]);return s;}
function unpackMap(s,f){var o={};if(!s)return o;String(s).split(';').forEach(function(kv){var i=kv.indexOf(':');if(i>0)o[kv.slice(0,i)]=f(kv.slice(i+1));});return o;}






function packRec(r){
var flags=(r.k?1:0)|(r.st?2:0)|(r.rl?4:0)|(r.pro?8:0)|(r.w?16:0)|(r.dm?32:0)|(r.cp?64:0)|(r.gt?128:0);
var a=[r.rl?0:r.n||'',r.rl?0:r.s||'',r.c||'',ROLE_C[r.r]||'b',STYLE_C[r.y]||'m',r.h||'RR',r.a|0,
r.q?r.q.map(function(v){v=clamp(Math.round(v),0,99);return(v<10?'0':'')+v;}).join(''):'',r.f|0,r.t||0,
r.x?(r.xs||1):0,r.d||0,flags,packMap(r.S||{},packLine),r.K?packMap(r.K,function(k){return k.join(',');}):'',
r.p|0,r.pk|0,r.g|0,r.qf|0,r.rg||0,r.lv?r.lv.join(','):0,r.fr||0,r.ln||0];
while(a.length>15&& !a[a.length-1])a.pop();
return a;
}
function unpackRec(a){
if(!Array.isArray(a))return a;
var flags=a[12]|0,q=[],qs=String(a[7]||'');
for(var i=0;i+1<qs.length;i+=2)q.push(+qs.slice(i,i+2));
var r={c:a[2]||null,r:ROLE_D[a[3]]||'batter',y:STYLE_D[a[4]]||'medium',h:a[5]||'RR',a:a[6]|0,q:q.length===12?q:null,
f:a[8]|0,t:a[9]||null,x:a[10]?1:0,d:a[11]|0,S:unpackMap(a[13],unpackLine)};
if(a[0])r.n=a[0];
if(a[1])r.s=a[1];
if(a[10])r.xs=a[10];
if(flags&1)r.k=1;
if(flags&2)r.st=1;
if(flags&4)r.rl=1;
if(flags&8)r.pro=1;
if(flags&16)r.w=1;
if(flags&32)r.dm=1;
if(flags&64)r.cp=1;
if(flags&128)r.gt=1;
if(a[14])r.K=unpackMap(a[14],function(s){return s.split(',').map(Number);});
if(a[15])r.p=a[15]|0;
if(a[16])r.pk=a[16]|0;
if(a[17])r.g=a[17]|0;
if(a[18])r.qf=a[18]|0;
if(a[19])r.rg=String(a[19]);
if(a[20])r.lv=String(a[20]).split(',').map(function(v){return v|0;});
if(a[21])r.fr=String(a[21]);
if(a[22])r.ln=String(a[22]);
return r;
}
function serialize(w){
w=w||W;
var o={},k;
for(k in w)if(k!=='P'&&k!=='_list'&&k!=='_listKey'&&k!=='dirty')o[k]=w[k];
o.P={};
for(k in w.P)o.P[k]=packRec(w.P[k]);
o.packed=1;
return o;
}
function load(){
var s=storage(),raw=null;
try{raw=s?s.getItem(KEY):null;}catch(e){raw=null;}
if(!raw)return null;
var o=null;
try{o=JSON.parse(raw);}catch(e){o=null;}


if(!isObj(o)|| !isObj(o.P)||typeof o.v!=='number'||o.v<MIN_VERSION){backup(raw);return null;}
try{
if(o.packed){for(var id in o.P)o.P[id]=unpackRec(o.P[id]);delete o.packed;}
W=migrate(o);
}catch(e){W=null;backup(raw);}
syncG();
if(W){try{tenUp();}catch(e){}}
return W;
}


function tenUp(){
PD().FRANCHISES.forEach(function(f){
var ref='tpl:'+f.id;
if(f.ten&& !Array.isArray(W.teams[ref]))fillRoster(ref,rngFor(W.seed+':tpl10:'+f.id));
});
}


var POOL_SWAPS_V3={
southern:{first:{Gerhard:'Gerrit',Dewald:'Dawid',Johan:'Jannie'}},
india:{first:{Shreyas:'Shaunak',Tushar:'Tanmay',Siddharth:'Sanket',Vikram:'Vihaan',Karthik:'Kshitij',Nikhil:'Nakul',Abhishek:'Atharva'}},
pakistan:{last:{Butt:'Toor',Siddiqui:'Sabzwari',Mirza:'Kiyani',Sheikh:'Khokhar',Gondal:'Ranjha'}},
srilanka:{first:{Chamika:'Charitha',Lahiru:'Lasantha',Asitha:'Ashan',Supun:'Sumudu',Dhananjaya:'Dhanushka',Tharindu:'Thenuka'}},
bangladesh:{last:{Hossain:'Bepari',Rahman:'Dewan',Islam:'Mridha',Ahmed:'Mollik',Mia:'Pal'}},
afghan:{first:{Habib:'Hasib',Hamid:'Haroon',Ahmad:'Azim'}},
caribbean:{last:{Edwards:'Eastmond'}},
usa:{last:{Patel:'Parekh',Kapoor:'Kothari'}}
};




POOL_SWAPS_V3.southafrica=POOL_SWAPS_V3.namibia=POOL_SWAPS_V3.zimbabwe=POOL_SWAPS_V3.southern;
function renamePools(o){
var ren={},n=0;
Object.keys(o.P||{}).forEach(function(id){
var r=o.P[id];
if(!r||r.rl||r.pro||typeof r.n!=='string')return;
var nat=r.c?PD().nation(r.c):null,sw=nat?POOL_SWAPS_V3[nat.names]:null;
if(!sw)return;
var sp=r.n.indexOf(' ');
if(sp<0)return;
var first=r.n.slice(0,sp),last=r.n.slice(sp+1);
var f2=sw.first&&sw.first[first]||first,l2=sw.last&&sw.last[last]||last;
if(f2===first&&l2===last)return;
var name=f2+' '+l2;
ren[id]={from:r.n,to:name};
if(!r.ln)r.ln=r.n;
r.n=name;
if(l2!==last)r.s=shortName(l2);
n++;
});
if(!n)return 0;
var swapIn=function(text,ids){
if(typeof text!=='string')return text;
(ids||[]).forEach(function(id){var x=ren[id];if(x)text=text.split(x.from).join(x.to);});
return text;
};
(o.news||[]).forEach(function(it){if(it&&it.ids&&it.ids.length)it.t=swapIn(it.t,it.ids);});
var fixRec=function(e){
if(!isObj(e))return;
if(e.id&&ren[e.id])e.n=ren[e.id].to;
if(e.id2&&ren[e.id2])e.n2=ren[e.id2].to;
};
if(isObj(o.rb)){
Object.keys(o.rb).forEach(function(fk){
var B=o.rb[fk];
if(fk==='log'&&Array.isArray(B))B.forEach(function(x){if(x&&x.id)x.t=swapIn(x.t,[x.id]);});
else if(fk==='ev'&&isObj(B))Object.keys(B).forEach(function(k){fixRec(B[k]&&B[k].runs);fixRec(B[k]&&B[k].wkts);});
else if(isObj(B))Object.keys(B).forEach(function(k){fixRec(B[k]);});
});
}
(o.hist||[]).forEach(function(h){if(h&&h.pot&&h.pot.id&&ren[h.pot.id])h.pot.name=ren[h.pot.id].to;});
if(isObj(o.ev))Object.keys(o.ev).forEach(function(k){
var T=o.ev[k];
if(T&&isObj(T.ps))Object.keys(T.ps).forEach(function(id){var a=T.ps[id];if(ren[id]&&Array.isArray(a)&&a[1]===ren[id].from)a[1]=ren[id].to;});
});
return n;
}
function backup(raw){
var s=storage();
try{if(s){s.setItem(KEY+'.bak',raw);s.removeItem(KEY);}}catch(e){}
}
function migrate(o){
if(o.v>VERSION)return o;
if(o.v<3)renamePools(o);
o.v=VERSION;
if(!isObj(o.teams))o.teams={};
if(!isObj(o.nat))o.nat={};
if(!Array.isArray(o.news))o.news=[];
if(!isObj(o.tables))o.tables={};
if(o.lgn!==1){try{leagueNamesUp(o);}catch(e){}o.lgn=1;}
if(o.tplv!==1){try{tplUp(o);}catch(e){}o.tplv=1;}
var keep=W;
W=o;
try{extrasUp();}catch(e){o.elo=null;o.rb=null;o.hist=[];o.ev={};}
W=keep;
return o;
}



function tplUp(o){
var T=o.teams,P=o.P;
(PD().FRANCHISES||[]).forEach(function(f){
var to='tpl:'+f.id,from=f.was?'tpl:'+f.was:null;
if(!from||T[to]|| !Array.isArray(T[from]))return;
T[to]=T[from];
delete T[from];
T[to].forEach(function(id){var r=P[id];if(!r)return;if(r.fr===from)r.fr=to;if(r.t===from)r.t=to;});
});
}


function leagueNamesUp(o){
var P=PD(),g=o.g==='f'?'f':'m';
if(!P||typeof P.renameLeagues!=='function')return;
var ev=isObj(o.rb)&&isObj(o.rb.ev)?o.rb.ev:{};
Object.keys(ev).forEach(function(id){
var m= /^(spl|ccup)(?::([A-Z]{3}))?$/.exec(id),B=ev[id];
if(!m|| !isObj(B)|| !P.LEAGUE_NAMES[m[2]||o.nation])return;
var L=P.leagueNames(m[2]||o.nation,g);
B.nm=m[1]==='spl'?L.league:L.cup;
if(m[1]==='spl')B.sh=L.short;
});
P.renameLeagues(o,o.nation,g);
}
function save(){
if(!W)return{ok:false,bytes:0};
if(TX)return{ok:false,bytes:0,busy:true};
var json=JSON.stringify(serialize());
if(json.length>BUDGET){prune(true);json=JSON.stringify(serialize());}
var s=storage(),ok=false;
try{if(s){s.setItem(KEY,json);ok=true;}}catch(e){ok=false;}
W.dirty=false;
return{ok:ok,bytes:json.length};
}



function saveSoon(){
if(!W)return{ok:false,lazy:false};
var S=storage();
if(!S||typeof S.setLazy!=='function')return save();
var w=W,key=KEY;
var ok=S.setLazy(key,function(){
if(TX&&w===W)return null;
var json=JSON.stringify(serialize(w));
if(json.length>BUDGET&&w===W){prune(true);json=JSON.stringify(serialize(w));}
w.dirty=false;
return json;
});
return{ok:ok!==false,lazy:true};
}
function reset(){W=null;TX=null;syncG();var s=storage();try{if(s)s.removeItem(KEY);}catch(e){}}

function useSlot(n){
var k=n===2||n===3?KEY1+'.s'+n:KEY1;
if(k!==KEY){KEY=k;W=null;TX=null;}
return KEY;
}





var BEHIND=null;
function careerN(p){return Math.max(0,num(p&&p.stats&&p.stats.matches,0));}
function behindCheck(p){
if(!W||W.career!==p.id)return;
var m=careerN(p),seasons=Math.max(0,num(p.season,1)-num(W.season,1)),lost= -1,late=false;
if(typeof W.pm==='number'){lost=m-W.pm;late=lost>=2;}else late=seasons>=1;
if(!late)return;
BEHIND={career:p.id,from:num(W.season,1),to:num(p.season,1),seasons:seasons,lost:lost};
try{if(TC.ErrorLog&&typeof TC.ErrorLog.add==='function')TC.ErrorLog.add('world: the saved world is behind its career (season '+BEHIND.from+' of '+BEHIND.to+(lost>=0?', '+lost+' matches':'')+'): it goes on from here','saves');}catch(e){}
try{if(TC.Events&&typeof TC.Events.emit==='function')TC.Events.emit('world:behind',{career:p.id,from:BEHIND.from,to:BEHIND.to,seasons:seasons,lost:lost});}catch(e){}
}

function booked(p){if(W&&p&&W.career===p.id)W.pm=careerN(p);}
function takeBehind(id){var b=BEHIND;if(!b||(id!==undefined&&b.career!==id))return null;BEHIND=null;return b;}
function ensure(p){
if(!p|| !p.id)return null;
if(!W||W.career!==p.id){load();behindCheck(p);}
if(!W||W.career!==p.id){
create({careerId:p.id,nation:p.nation,season:p.season||1,player:p,g:womens(p)?'f':undefined,lc:typeof p.lc==='string'?p.lc:undefined});
W.dirty=true;
}
syncG();
touchCareer(p);
if(W.pm!==careerN(p)){W.pm=careerN(p);W.dirty=true;}

if(!W.cal||W.cal.season!==p.season){var info=proInfo(p);if(info)newSeason(info);}
return W;
}

function proInfo(p){
var c=p&&p.cur&&p.cur.comps;
if(!c)return null;
var ev=c.wc&&c.wc.type==='event'&&c.wc.t&&Array.isArray(c.wc.t.teams)?c.wc.t.teams.map(function(r){return String(r).slice(4);}):null;
return{season:p.season,nation:p.nation,wc: !!c.wc,evTeams:ev,layout:p.cur.order===2?2:1,
opps:{intl1:c.s1?c.s1.opp:null,intl2:c.s2?c.s2.opp:null,intl3:c.s3?c.s3.opp:null,test:c.s4?c.s4.opp:null},
wqTeams:c.wq&&c.wq.t&&Array.isArray(c.wq.t.teams)?c.wq.t.teams.map(function(r){return String(r).slice(4);}):null};
}
function isActive(careerId){return!!W&&(careerId===undefined||W.career===careerId);}


function touchCareer(p){
if(!p|| !p.id|| !W)return;
var rec=W.P[p.id];
if(!rec)rec=W.P[p.id]={pro:1,S:{},x:0,d:W.season,f:50};
rec.n=p.name;rec.s=p.short;rec.c=p.nation;rec.r=p.role;rec.y=p.style;
rec.h=(p.bat==='L'?'L':'R')+(p.arm==='L'?'L':'R');rec.a=p.age;
rec.q=keys().map(function(k){return num(p.ratings&&p.ratings[k],40);});
rec.f=num(p.form,50);
rec.x=p.retired?1:0;
}


function begin(){
TX= !W?null:{recs:{},news:W.news.length,played:W.played,week:W.week,nid:W.nid,done:W.cal?W.cal.done:0,
tables:clone(W.tables),nat:clone(W.nat),ranked:clone(W.ranked||{}),season:W.season,cal:clone(W.cal),
tc:clone(W.tc||null),

elo:clone(W.elo||null),rb:clone(W.rb||null),hist:clone(W.hist||[]),ev:clone(W.ev||{}),

ac:W.ac?W.ac.slice():null,yid:W.yid|0,

xa:W.xa?clone(W.xa):null,
mt:W.mt?clone(W.mt):null,

ns:clone(W.ns||null),

tr:clone(W.tr||null)};
}

function copyRec(r){
var o={},k;
for(k in r)o[k]=r[k];
if(r.q)o.q=r.q.slice();
if(r.lv)o.lv=r.lv.slice();
if(r.S){o.S={};for(k in r.S)o.S[k]=r.S[k].slice();}
if(r.K){o.K={};for(k in r.K)o.K[k]=r.K[k].slice();}
return o;
}
function touch(id){
if(TX&&W&& !(id in TX.recs))TX.recs[id]=W.P[id]?copyRec(W.P[id]):null;
if(W)W.dirty=true;
}
function commit(){TX=null;}
function abort(){
if(!TX|| !W){TX=null;return;}
for(var id in TX.recs){if(TX.recs[id])W.P[id]=TX.recs[id];else delete W.P[id];}
if(W.news.length>TX.news)W.news.length=TX.news;
W.played=TX.played;W.week=TX.week;W.nid=TX.nid;W.season=TX.season;
W.tables=TX.tables;W.nat=TX.nat;W.ranked=TX.ranked;W.cal=TX.cal;
if(TX.tc)W.tc=TX.tc;else delete W.tc;
if(W.cal)W.cal.done=TX.done;
if(TX.elo)W.elo=TX.elo;
if(TX.rb)W.rb=TX.rb;
W.hist=TX.hist;W.ev=TX.ev;
if(TX.ac)W.ac=TX.ac;else delete W.ac;
if(TX.yid)W.yid=TX.yid;else delete W.yid;
if(TX.xa)W.xa=TX.xa;else delete W.xa;
if(TX.mt)W.mt=TX.mt;else delete W.mt;
if(TX.tr)W.tr=TX.tr;else delete W.tr;
if(TX.ns)W.ns=TX.ns;
TX=null;
}



function side(ids){
var out={ids:ids,n:ids.length,bp:[],bs:[],pw:[],acc:[],bsk:[],spin:[],stam:[],bowl:[],keeper:0,catching:[],sht:[],shw:[],cls:0,gt:null};
ids.forEach(function(id,i){
var r=W.P[id],q=r?r.q:null;
out.cls+=r&&r.q?worth(r):40;
if(!q){q=[];for(var k=0;k<12;k++)q.push(40);}
out.bp.push(batSkill(q,false));out.bs.push(batSkill(q,true));out.pw.push(q[rk().power]);
out.acc.push(q[rk().accuracy]);out.bsk.push(bowlOvr(q,r?r.y:'medium'));out.spin.push(r?isSpin(r.y):false);
out.stam.push(q[rk().stamina]);out.catching.push(q[rk().catching]);
out.sht.push(clamp(0.04+(q[rk().power]-50)/450,0.02,0.14));out.shw.push(clamp(0.3+(q[rk().power]-50)/150,0.15,0.6));
out.bowl.push(!!(r&&bowls(r.r)));
if(r&&r.k)out.keeper=i;

if(r&&r.gt&&r.a>=GT.from&&r.a<=GT.to){if(!out.gt)out.gt=[];out.gt[i]=1;}
});

var bw=[];
out.ids.forEach(function(id,i){if(out.bowl[i]&&i!==out.keeper)bw.push(i);});
bw.sort(function(a,b){return out.bsk[b]-out.bsk[a];});
if(bw.length<6){
var part=[];
out.ids.forEach(function(id,i){if(!out.bowl[i]&&i!==out.keeper)part.push(i);});
part.sort(function(a,b){return out.bsk[b]-out.bsk[a];});
while(bw.length<6&&part.length)bw.push(part.shift());
}
out.attack=bw;
out.cls=ids.length?out.cls/ids.length:40;
return out;
}
function newInn(bat){
var n=bat.n,z=function(){var a=[];for(var i=0;i<n;i++)a.push(0);return a;};


return{side:bat,runs:0,wk:0,balls:0,r:z(),b:z(),out:z(),f4:z(),f6:z(),batted:z(),wr:z(),wb:z(),ww:z(),wm:z(),
ct:z(),b50:z(),b100:z(),bp:0,bpw:0,bpa:0,bpb:1,pr:0,declared:false,timeUp:false,extras:0};
}

function partEnd(inn,a,b){
if(inn.pr>inn.bp){inn.bp=inn.pr;inn.bpw=inn.wk+1;inn.bpa=a;inn.bpb=b;}
inn.pr=0;
}


function playInnings(rng,F,bat,bowl,lim){
var inn=newInn(bat),att=bowl.attack,na=att.length,test= !!lim.test;
var maxO=test?999:F.maxO,quota=[],spell=[],used=[],tired=[];
for(var k=0;k<na;k++){quota.push(maxO);used.push(0);spell.push(0);tired.push(0);}
var st=0,ns=1,next=2,prev= -1,over=0,ballAt=0;
var overs=test?lim.time:lim.overs,target=lim.target||0;
var cO=[],cQ=[],cM=[],cB=[];
for(k=0;k<bat.n;k++){cO.push(-1);cQ.push(0);cM.push(0);cB.push(0);}
var wear=test?TEST_WEAR[lim.test.idx]:1,F6=F.bnd,testP2=test?0.05:0.07,testP3=test?0.008:0.006;

var cls=lim.cls?classEdge(bat.cls-bowl.cls,test?'TEST':lim.overs>=50?'ODI':'T20'):0;
inn.batted[0]=1;inn.batted[1]=1;
for(over=0;over<overs;over++){
if(inn.wk>=10||(target&&inn.runs>=target))break;
if(test&&over>0&&declareNow(inn,lim,overs-over)){inn.declared=true;break;}
if(test&&over-ballAt>=80)ballAt=over;

var pick= -1,best= -1e9;
for(var j=0;j<na;j++){
if(j===prev&&na>1)continue;
if(!test&&used[j]>=quota[j])continue;
var bi=att[j],s=bowl.bsk[bi]-tired[j]*(bowl.spin[bi]?1.2:3);
if(test){if(!bowl.spin[bi]&&over-ballAt<12)s+=4;if(bowl.spin[bi]&&over-ballAt>15)s+=3;}
if(!test)s+=(used[j]<quota[j]?2:0)-used[j]*0.3;
if(s>best){best=s;pick=j;}
}
if(pick<0)pick=prev>=0?prev:0;
for(j=0;j<na;j++)tired[j]=j===pick?tired[j]+1:Math.max(0,tired[j]-0.4);
prev=pick;used[pick]++;
var bi2=att[pick],spinB=bowl.spin[bi2],bsk=bowl.bsk[bi2]-Math.max(0,tired[pick]-(test?6:3))*(100-bowl.stam[bi2])*0.02;
var wide=clamp(0.03+(55-bowl.acc[bi2])*0.0007,0.008,0.06)*(test?0.4:1);

var a=1;
if(test)a=testAgg(inn,lim,overs-over);
else if(target){
var need=target-inn.runs,bl=(overs-over)*6,rr=need*6/Math.max(1,bl),par=F.sr*6/100;
a=clamp(Math.pow(rr/par,0.7),0.7,1.8);
if(over>=overs*0.8)a=Math.max(a,1.1);
}else a=over<overs*0.3?1.05:over>=overs*0.8?1.3:0.95;
if(inn.wk>=7&&a>1)a=1+(a-1)*0.6;
var tail=test&&inn.wk>=7&&a<=1.05,apow=Math.pow(a,1.6);
var legal=0,conceded=0;
while(legal<6){
if(rng()<wide){inn.runs++;inn.extras++;inn.wr[bi2]++;inn.pr++;conceded++;if(target&&inn.runs>=target)break;continue;}
var fresh=test&&inn.b[st]<15,q,m;
if(cO[st]!==over||cB[st]!==(fresh?1:0)){
var d0=(spinB?bat.bs[st]:bat.bp[st])-bsk;
var diff=(bat.gt&&bat.gt[st]&&d0>QS.knee?QS.knee+(d0-QS.knee)*GT.slope:knee(d0))+cls;
var avg=F.avg*Math.exp(diff/QS.avgK),sr=F.sr*Math.exp(diff/QS.srK);
if(test){if(fresh)avg*=0.8;avg*=wear;}
if(tail){sr*=1.15;avg*=0.9;}
sr*=a;avg/=apow;
if(lim.free)sr*=target?1+(lim.free-1)*lim.freeChase:lim.free;
q=(sr/100)/avg;q=q<0.003?0.003:q>0.3?0.3:q;
m=(sr/100)/(1-q);
cO[st]=over;cB[st]=fresh?1:0;cQ[st]=q;cM[st]=m;
}else{q=cQ[st];m=cM[st];}
legal++;inn.balls++;inn.b[st]++;inn.wb[bi2]++;
if(rng()<q){
partEnd(inn,st<ns?st:ns,st<ns?ns:st);
inn.wk++;inn.out[st]=1;
var x=rng();
if(x<0.62){
var c=x<(spinB?0.1:0.2)?bowl.keeper:x<0.26?bi2:Math.floor(rng()*bowl.n);
inn.ct[c]++;
}
if(x<0.95)inn.ww[bi2]++;
if(inn.wk>=10||next>=bat.n)break;
st=next++;inn.batted[st]=1;
}else{
var Bn=F6*m,sh=test?bat.sht[st]:bat.shw[st];
var p6=Bn*sh/6,p4=Bn*(1-sh)/4,p2=testP2,p3=testP3,p1=m-Bn-2*p2-3*p3;
if(p1<0.03)p1=0.03;
var y=rng(),runs=0;
if(y<p6){runs=6;inn.f6[st]++;}else if(y<p6+p4){runs=4;inn.f4[st]++;}else if(y<p6+p4+p3)runs=3;
else if(y<p6+p4+p3+p2)runs=2;else if(y<p6+p4+p3+p2+p1)runs=1;
inn.runs+=runs;inn.r[st]+=runs;inn.wr[bi2]+=runs;conceded+=runs;
if(runs){
inn.pr+=runs;
if(inn.r[st]>=50&& !inn.b50[st]){inn.b50[st]=inn.b[st];if(inn.r[st]>=100&& !inn.b100[st])inn.b100[st]=inn.b[st];}
else if(inn.r[st]>=100&& !inn.b100[st])inn.b100[st]=inn.b[st];
}
if(runs&1){var t=st;st=ns;ns=t;}
}
if(target&&inn.runs>=target)break;
}
if(legal===6&&conceded===0)inn.wm[bi2]++;
var t2=st;st=ns;ns=t2;
}
inn.overs=Math.ceil(inn.balls/6);
inn.timeUp=test&&inn.wk<10&& !inn.declared&& !(target&&inn.runs>=target)&&inn.overs>=overs;
if(inn.wk<10)partEnd(inn,st<ns?st:ns,st<ns?ns:st);
return inn;
}
var TEST_WEAR=[1.04,1,0.9,0.78];
function wantLead(left){return clamp((left-2)*3.4-40,170,480);}
function testAgg(inn,lim,left){
var L=lim.test,lead=L.lead+inn.runs;
if(L.idx===2&& !L.followOn&&lead>0)return 1+0.55*clamp(lead/wantLead(left),0,1)*clamp((420-left)/220,0.25,1);


if(L.idx===2&&L.followOn&&lead<0)return 0.8;
if(L.idx===3&&lim.target){
var rr=(lim.target-inn.runs)/Math.max(1,left),wl=10-inn.wk;
if(left<=8&&rr<=9)return 1.8;
return rr<=2.8?1:rr<=4.2&&wl>=6?1+0.15*(rr-2.8):0.62;
}
return 1;
}
function declareNow(inn,lim,left){
var L=lim.test,full=L.days*90,lead=L.lead+inn.runs;
if(L.idx===0)return inn.runs>=700||(inn.runs>=560&&inn.wk>=6)||(inn.runs>=460&&left<full*0.56);
if(L.idx===1)return lead>=260&&inn.runs>=480&&left<full*0.5;

if(L.idx===2){if(L.followOn&&lead<160)return false;if(lead>=520)return true;return left-2>=18&&lead>=wantLead(left)*num(L.k,1);}
return false;
}

function sideBat(sd){var s=0,n=Math.min(7,sd.bp.length);for(var i=0;i<n;i++)s+=sd.bp[i];return n?s/n:50;}



function playMatch(xiA,xiB,format,seed,days,opts){
var rng=U.makeRng(seed>>>0),F=FMT[format]||FMT.T20,A=side(xiA),B=side(xiB),cl= !!(opts&&opts.cls);
var first=rng()<(format==='TEST'?0.78:0.45)?'A':'B',S={A:A,B:B},other=function(s){return s==='A'?'B':'A';};
var res={inns:[],sides:S,format:format,first:first};
if(format!=='TEST'){



var IM=opts&&opts.imp?opts.imp:null,ids={A:xiA.slice(),B:xiB.slice()},lim1={overs:F.overs,cls:cl},lim2={overs:F.overs,cls:cl};
if(IM){
res.imp=impWToss(IM,ids,first);
if(res.imp.sheet)S[first]=side(ids[first]);
lim1.free=lim2.free=1+TC.ImpactRule.RULE.agg;lim1.freeChase=lim2.freeChase=TC.ImpactRule.RULE.chase;
}
var i1=playInnings(rng,F,S[first],S[other(first)],lim1);
i1.bs=first;
if(IM){
i1.ids={bat:ids[first].slice(),bowl:ids[other(first)].slice()};
impWBreak(IM,ids,first,res.imp,seed);
S={A:side(ids.A),B:side(ids.B)};
}
lim2.target=i1.runs+1;
var i2=playInnings(rng,F,S[other(first)],S[first],lim2);
i2.bs=other(first);
if(IM){i2.ids={bat:ids[other(first)].slice(),bowl:ids[first].slice()};res.sides=S;}
res.inns=[i1,i2];
if(i2.runs>i1.runs){res.winner=i2.bs;res.margin={wickets:10-i2.wk};}
else if(i2.runs<i1.runs){res.winner=i1.bs;res.margin={runs:i1.runs-i2.runs};}
else{res.winner=null;res.tied=true;}
var o1=i1.wk>=10?F.overs:Math.max(1,i1.balls)/6,o2=i2.wk>=10?F.overs:Math.max(1,i2.balls)/6;
res.rrd=round2(i1.runs/o1-i2.runs/o2)*(res.winner===i1.bs?1:res.winner? -1:0);
res.rrd=Math.abs(res.rrd)*(res.winner==='A'?1:res.winner==='B'? -1:0);
return res;
}

days=days===4?4:5;
var left=days*90;
for(var d=0;d<days;d++)if(rng()<0.2)left-=Math.round(12+78*Math.pow(rng(),1.4));
var runsOf=function(s){var t=0;res.inns.forEach(function(x){if(x.bs===s)t+=x.runs;});return t;};
var order=[first,other(first)],fo=false,out=null;
for(var idx=0;idx<4&& !out;idx++){
var bs=order[idx];
if(idx===2){
var l1=res.inns[0].runs-res.inns[1].runs;

fo= !res.inns[1].declared&&l1>=(days===4?150:200)&&rng()<(l1>=330?0.7:0.3+(left<0.45*days*90?0.35:0));
bs=fo?order[1]:order[0];
}
if(idx===3)bs=other(res.inns[2].bs);
if(idx>0)left-=2;
if(left<=0){out='draw';break;}
var lead=runsOf(bs)-runsOf(other(bs)),target=idx===3? -lead+1:0;
var dk=idx===2?clamp(1+0.01*(sideBat(S[other(bs)])-sideBat(S[bs])),0.88,1.12):1;
var inn=playInnings(rng,F,S[bs],S[other(bs)],{time:left,target:target,cls:cl,test:{idx:idx,lead:lead,followOn:idx===2&&fo,days:days,k:dk}});
inn.bs=bs;inn.followOn=idx===2&&fo;
res.inns.push(inn);
left-=inn.overs;
if(inn.timeUp||left<=0){if(!(idx===3&&inn.runs>=target))out='draw';}
if(idx===2&& !out){var l3=runsOf(bs)-runsOf(other(bs));if(l3<0)out={w:other(bs),m:{innings:true,runs: -l3}};}
if(idx===3&& !out){
if(inn.runs>=target)out={w:bs,m:{wickets:10-inn.wk}};
else if(inn.runs===target-1)out='tie';
else out={w:other(bs),m:{runs:target-1-inn.runs}};
}
}
if(out==='draw'|| !out){res.winner=null;res.drawn=true;}
else if(out==='tie'){res.winner=null;res.tied=true;}
else{res.winner=out.w;res.margin=out.m;}
res.followOn=fo;
res.rrd=0;
return res;
}




function impWRow(id,host){
var r=W.P[id],q=r?r.q:null;
if(!q)return{id:id,bat:0,bowl:0,bowls:false,keeper:false,os:false,protect:true,catching:0,can:true};
return{id:id,bat:Math.round(batOvr(q)*10)/10,bowl:Math.round(bowlOvr(q,r.y)*10)/10,bowls:bowls(r.r),spin:isSpin(r.y),keeper: !!r.k,
catching:q[rk().catching],os: !!(r.c&&host&&r.c!==host),protect: !!r.pro,can:true};
}
function impWFor(a,b,xa,xb,format,comp){
var IR=TC.ImpactRule;
if(!IR||isW()|| !xa|| !xb|| !IR.applies({competition:comp,format:format}))return null;
var host=IR.hostOf(comp),cap=IR.capOf(comp),bench={};
[['A',a,xa],['B',b,xb]].forEach(function(t){
var xi=t[2],rows=(W.teams[t[1]]||[]).filter(function(id){return active(id)&&xi.indexOf(id)<0;}).map(function(id){return impWRow(id,host);});
var osIn=xi.filter(function(id){return impWRow(id,host).os;}).length;
bench[t[0]]=IR.pickBench(rows,{cap:cap,osInXi:osIn}).map(function(r){return r.id;});
});
return{host:host,cap:cap,bench:bench};
}

function impWOrder(list,inId,outIdx){
var rest=list.filter(function(x,i){return i!==outIdx;}),sb=W.P[inId]?batOvr(W.P[inId].q):0,at=rest.length;
for(var i=3;i<rest.length;i++)if(W.P[rest[i]]&&batOvr(W.P[rest[i]].q)<sb){at=i;break;}
rest.splice(at,0,inId);
return rest;
}
function impWToss(IM,ids,first){
var IR=TC.ImpactRule,out={sheet:null,log:[]};
var s=IR.sheet(ids[first].map(function(id){return impWRow(id,IM.host);}),IM.bench[first].map(function(id){return impWRow(id,IM.host);}),{cap:IM.cap});
if(!s)return out;
var oi=ids[first].indexOf(s.outId);
ids[first]=impWOrder(ids[first],s.inId,oi);
IM.bench[first]=IM.bench[first].filter(function(id){return id!==s.inId;}).concat([s.outId]);
out.sheet={side:first,inId:s.inId,outId:s.outId};
return out;
}
function impWBreak(IM,ids,first,out,seed){
var IR=TC.ImpactRule;
[first,first==='A'?'B':'A'].forEach(function(sd,n){
var kind=sd===first?'bowl':'bat',rnd=U.makeRng(hash(seed+':impact:'+sd))();
var c=IR.choose(kind,ids[sd].map(function(id){return impWRow(id,IM.host);}),IM.bench[sd].map(function(id){return impWRow(id,IM.host);}),{cap:IM.cap,rnd:rnd});
if(!c)return;
var oi=ids[sd].indexOf(c.outId);
if(kind==='bat')ids[sd]=impWOrder(ids[sd],c.inId,oi);
else ids[sd][oi]=c.inId;
out.log.push({side:sd,inId:c.inId,outId:c.outId,kind:kind,why:'break'});
});
}

function impWAll(xi,res,sd){
var all=xi.slice();
(res.inns||[]).forEach(function(inn){if(!inn.ids)return;(inn.bs===sd?inn.ids.bat:inn.ids.bowl).forEach(function(id){if(all.indexOf(id)<0)all.push(id);});});
return all;
}
function marginText(res,nameA,nameB){
if(res.drawn)return'Match drawn';
var n=res.winner==='A'?nameA:nameB,m=res.margin||{};
if(res.tied)return res.winner&&(res.so||res.how)?'Match tied. '+n+' '+(res.how||'won the Super Over'):res.tieBy==='so1'?'Match tied. The Super Over was tied too':'Match tied';
if(m.innings)return n+' won by an innings and '+m.runs+' run'+(m.runs===1?'':'s');
if(m.wickets!==undefined)return n+' won by '+m.wickets+' wicket'+(m.wickets===1?'':'s');
return n+' won by '+m.runs+' run'+(m.runs===1?'':'s');
}


function statKey(format,level){
if(format==='TEST')return level==='international'?'Test':'FC';
if(format==='T10')return'T10';
if(format==='ODI')return level==='international'?'ODI':'ODI';
return level==='international'?'T20I':'T20';
}

function totalOf(id,fk){
var rec=W.P[id],L=rec&&rec.S[fk],out={runs:L?L[RU]:0,wkts:L?L[WK]:0,c100:L?L[C100]:0,m:L?L[M]:0};
if(rec&&rec.rl){
var R=RD(),rp=R?R.player(id):null,s=realBase(rp,fk);
if(s){out.runs+=s.runs;out.wkts+=s.wkts;out.c100+=s.hundreds;out.m+=s.m;}
}
return out;
}
var MILE_RUNS={Test:[5000,8000,10000,12000,15000],ODI:[5000,8000,10000,12000],T20I:[2000,3000,4000]};
var MILE_WKTS={Test:[200,300,400,500,600],ODI:[200,300,400],T20I:[100,150,200]};

function bookInnings(inn,batIds,bowlIds,fk,ctx){
for(var i=0;i<batIds.length;i++){
if(!inn.batted[i])continue;
var id=batIds[i],rec=W.P[id];
if(!rec)continue;
touch(id);
var L=rec.S[fk]||(rec.S[fk]=newLine()),runs=inn.r[i],notOut= !inn.out[i];
var before=ctx.intl?totalOf(id,fk):null;
L[IN]++;if(notOut)L[NO]++;
L[RU]+=runs;L[BA]+=inn.b[i];L[F4]+=inn.f4[i];L[F6]+=inn.f6[i];
if(runs>L[HS]||(runs===L[HS]&&notOut)){L[HS]=runs;L[HSN]=notOut?1:0;}
if(runs>=100)L[C100]++;else if(runs>=50)L[C50]++;
ctx.perf[id]=(ctx.perf[id]||0)+runScore(runs,fk);
if(ctx.intl&&runs>=100)milestoneHundred(id,rec,runs,fk,before,ctx);
if(ctx.intl&&before)runsMilestone(id,rec,fk,before.runs,before.runs+runs,ctx);
}
for(var j=0;j<bowlIds.length;j++){
var bid=bowlIds[j],br=W.P[bid];
if(!br)continue;
if(inn.wb[j]||inn.wr[j]){
touch(bid);
var B=br.S[fk]||(br.S[fk]=newLine()),w=inn.ww[j],r=inn.wr[j];
var bBefore=ctx.intl?totalOf(bid,fk):null;
B[BB]+=inn.wb[j];B[BR]+=r;B[WK]+=w;
if(w>B[BW]||(w===B[BW]&&r<B[BWR])){B[BW]=w;B[BWR]=r;}
if(w>=5)B[W5]++;
ctx.perf[bid]=(ctx.perf[bid]||0)+w*14+(inn.wb[j]>=24?(ctx.parEcon-r*6/inn.wb[j])*3:0);
if(ctx.intl&&w>=5&&fk==='Test')ctx.news.push({k:'milestone',key:'milestone_5w',v:{player:nameOf(bid),team:ctx.teamName(bid),opp:ctx.oppName(bid),figures:w+'/'+r},ids:[bid],star: !!br.st});
if(ctx.intl&&bBefore)wktsMilestone(bid,br,fk,bBefore.wkts,bBefore.wkts+w,ctx);
}
if(inn.ct[j]){touch(bid);var C=br.S[fk]||(br.S[fk]=newLine());C[CT]+=inn.ct[j];}
}
}
function runScore(runs,fk){var par=fk==='Test'||fk==='FC'?45:fk==='ODI'?32:24;return 14+70*(1-Math.exp(-runs/(par*1.4)));}
function milestoneHundred(id,rec,runs,fk,before,ctx){
var n=before.c100+1,first=n===1;
var key=runs>=200?'milestone_double':first?'milestone_maiden':'milestone_100';
if(!first&&runs<200&& !rec.st&&fk!=='Test')return;
ctx.news.push({k:'milestone',key:key,v:{player:nameOf(id),team:ctx.teamName(id),opp:ctx.oppName(id),runs:runs,ordinal:ordinal(n),format:fk},
ids:[id],star: !!rec.st||first||runs>=200});
}
function runsMilestone(id,rec,fk,a,b,ctx){
(MILE_RUNS[fk]||[]).forEach(function(n){if(a<n&&b>=n)ctx.news.push({k:'milestone',key:'milestone_runs',v:{player:nameOf(id),n:n.toLocaleString?n.toLocaleString('en-GB'):n,format:fk},ids:[id],star:true});});
}
function wktsMilestone(id,rec,fk,a,b,ctx){
(MILE_WKTS[fk]||[]).forEach(function(n){if(a<n&&b>=n)ctx.news.push({k:'milestone',key:'milestone_wkts',v:{player:nameOf(id),n:n,format:fk},ids:[id],star:true});});
}

function bookPlayers(ids,fk,ctx,oppStrength){
ids.forEach(function(id){
var rec=W.P[id];
if(!rec)return;
touch(id);
var L=rec.S[fk]||(rec.S[fk]=newLine());
L[M]++;
rec.g=(rec.g|0)+1;
if(rec.lv&&fk==='Test'&& !rec.lv[3]){rec.lv[3]=W.season;if(!rec.lv[2])rec.lv[2]=W.season;}
var perf=clamp(ctx.perf[id]||(bowls(rec.r)?30:25),0,100);
rec.f=Math.round(clamp(rec.f*0.72+perf*0.28,0,100));
if(ctx.intl)rate(rec,fk,ctx.batPts[id],ctx.bowlPts[id],oppStrength);
});
}






var RANK={up:0.16,down:0.1};
function rankStep(cur,target,n){return Math.round(cur+(target-cur)*Math.max(target>cur?RANK.up:RANK.down,1/n));}
function rate(rec,fk,bt,bw,oppStrength){

var K=rec.K||(rec.K={}),kp=K[fk]||(K[fk]=[0,0,0,0]),f=0.3+0.9*clamp(oppStrength,0,1);
if(kp.length<4){kp[2]=kp[0]?8:0;kp[3]=kp[1]?8:0;}
if(bt!==undefined){var tb=clamp(150+bt*10.5*f,0,1000);kp[2]++;kp[0]=rankStep(kp[0],tb,kp[2]);}
if(bw!==undefined){var tw=clamp(150+bw*8*f,0,1000);kp[3]++;kp[1]=rankStep(kp[1],tw,kp[3]);}
}
function nameOf(id){
var rec=W.P[id];
if(!rec)return'?';
var e=edOf(id);
if(e&&e.n)return e.n;
if(rec.rl){var v=realView(id);return v?v.name:id;}
return rec.n;
}


function edOf(id){var E=W&&W.ed&&W.ed.p;return E&&Object.prototype.hasOwnProperty.call(E,id)?E[id]:null;}
function edTeam(ref){var E=W&&W.ed&&W.ed.t;return E&&Object.prototype.hasOwnProperty.call(E,ref)?E[ref]:null;}



function renameMade(id,name,short){
var rec=W&&W.P[id],NP=TC.NamePack;
if(!rec||rec.rl||rec.pro)return{error:'player'};
var nm=NP&&typeof NP.cleanName==='function'?NP.cleanName(String(name||''),24):String(name||'').replace(/[<>{}$]/g,'').trim().slice(0,24);
if(!nm&&String(name||'').replace(/\s+/g,''))return{error:'name'};
if(!W.ed)W.ed={};
if(!W.ed.p)W.ed.p={};
if(!W.ed.t)W.ed.t={};
var e=W.ed.p[id]||{};
if(!nm||nm===rec.n){delete e.n;delete e.s;}
else{
var sh=String(short||'').replace(/[<>{}$]/g,'').replace(/\s+/g,' ').trim().toUpperCase().slice(0,16);
e.n=nm;e.s=sh||(NP&&NP.shortOf?NP.shortOf(nm):nm.split(' ').pop().toUpperCase());
}
if(e.n||e.lk)W.ed.p[id]=e;else delete W.ed.p[id];
W.dirty=true;
return{ok:true,name:e.n||rec.n,short:e.n?e.s:rec.s,reset: !e.n};
}


function liveName(id,stored,code){
if(id&&W&&W.P[id]){var v=nameOf(id);if(v&&v!=='?'&&v!==id)return v;}
if(stored&&Object.prototype.hasOwnProperty.call(LEGACY_NAMES,stored))return LEGACY_NAMES[stored];
return stored||(code?natName(code):null);
}









var LEGACY_NAMES={
'Glenn McGraph':'Glenn McGravy','Sachin Tenderheart':'Sachin Tendrilkar','Brendon McCalm':'Brendon McCollision',
'Ajantha Mindbender':'Ajantha Mender','Brian Lavalamp':'Brian Larder','Jacques Callous':'Jacques Callisthenics',
'Wasim Akrobat':'Wasim Acrobat','Chaminda Vanilla':'Chaminda Vast','AB de Velcro':'AB de Villains',
'Eoin Mortgage':'Eoin Mortarboard','Aaron Flinch':'Aaron Finicky','Jim Lacquer':'Jim Lakeside','Hedley Verily':'Hedley Verbatim',
'Farveez Megaroof':'Farveez Marooned','Hasitha Boundagoda':'Hasitha Boyband','Lloyd Popsicle':'Lloyd Poppet',
'Jim Ladybird':'Jim Lakeside','Jacques Calculator':'Jacques Callisthenics','Brendon McBazooka':'Brendon McCollision',
'Wasim Abracadabra':'Wasim Acrobat','Kumar Stumper':'Kumar Sangfroid','Eoin Moonlight':'Eoin Mortarboard',
'Chris Gusty':'Chris Gailforce','Aaron Fishcake':'Aaron Finicky','Deepak Chandelier':'Deepak Charger',
'Whirlwind Singh':'Yuvraj Sixer','Glance Ghani':'Usman Flick','Hedley Velvet':'Hedley Verbatim',
'Virat Coleslaw':'Virat Kohlrabi','Glenn McPigeon':'Glenn McGravy','Mitchell Sparkler':'Mitchell Starch',
'Fazalhaq Hotak':'Fazalhaq Inswinger','Farveez Megaphone':'Farveez Marooned','Jerome Stitcher':'Jerome Tailback',
'Hasitha Boundary':'Hasitha Boyband','Googly Haque':'Enamul Googly',
'Mitchell Starfish':'Mitchell Starch','Mitchell Starling':'Mitchell Starch','Rohit Sharpshot':'Rohit Charmer',
'Travis Hedgehog':'Travis Headband','Kagiso Rhubarb':'Kagiso Rapid','Sean Wildflower':'Sean Willows',
'Harshal Paddington':'Harshal Paddle','David Millipede':'David Thriller'
};

function bookMatch(res,xiA,xiB,format,level,meta){
var fk=statKey(format,level),intl=level==='international';
var ctx={perf:{},batPts:{},bowlPts:{},news:[],intl:intl,parEcon:format==='TEST'?3.2:format==='ODI'?5.4:format==='T10'?9.2:8,
teamName:function(id){return xiA.indexOf(id)>=0?meta.nameA:meta.nameB;},
oppName:function(id){return xiA.indexOf(id)>=0?meta.nameB:meta.nameA;}};
try{REC_CARD=intl||allBook(format,level)?cardOfRes(res,xiA,xiB,meta):null;}catch(eC){REC_CARD=null;}
REC_REFS= !intl&&meta&&meta.refA&&meta.refB?{A:meta.refA,B:meta.refB}:null;
res.inns.forEach(function(inn){
var batIds=inn.ids?inn.ids.bat:inn.bs==='A'?xiA:xiB,bowlIds=inn.ids?inn.ids.bowl:inn.bs==='A'?xiB:xiA;
bookInnings(inn,batIds,inn.ids||inn.side===res.sides.A||inn.side===res.sides.B?(inn.ids?bowlIds:sideIds(inn,res,xiA,xiB)):bowlIds,fk,ctx);

if(intl&&W.rb&&W.rb[fk])recInnings(fk,inn,batIds,bowlIds);

var bk=allBook(format,level);
if(bk&&W.rb&&W.rb[bk])recInnings(bk,inn,batIds,bowlIds);
});
REC_CARD=null;REC_REFS=null;
if(intl&&W.rb&&W.rb[fk])oddEngine(fk,res,xiA,xiB,format,meta);

if(!res.imp&&allBook(format,level)&&W.rb&&W.rb[allBook(format,level)])oddEngine(allBook(format,level),res,xiA,xiB,format,meta);
if(intl){
[xiA,xiB].forEach(function(ids){
ids.forEach(function(id){
var p=ctx.perf[id];
if(p===undefined)return;
var rec=W.P[id];
if(!rec)return;
var bat=0,nb=0,wk=0,bowled=false;
res.inns.forEach(function(inn){
var bi=(inn.bs==='A'?xiA:xiB).indexOf(id),wi=(inn.bs==='A'?xiB:xiA).indexOf(id);
if(bi>=0&&inn.batted[bi]){bat+=runScore(inn.r[bi],fk);nb++;}
if(wi>=0&&inn.wb[wi]){wk+=inn.ww[wi];bowled=true;}
});
if(nb)ctx.batPts[id]=clamp(bat/nb,0,100);
if(bowled&&bowls(rec.r))ctx.bowlPts[id]=clamp(26+wk*(format==='TEST'?9:14),0,100);
});
});
}
bookPlayers(xiA,fk,ctx,num(meta.strengthB,0.5));
bookPlayers(xiB,fk,ctx,num(meta.strengthA,0.5));
return ctx.news;
}
function sideIds(inn,res,xiA,xiB){return inn.bs==='A'?xiB:xiA;}


function refInfo(ref){
var info=refInfo0(ref),te=edTeam(String(ref));
if(te&&(te.n||te.s)){var o={};for(var k in info)if(Object.prototype.hasOwnProperty.call(info,k))o[k]=info[k];if(te.n)o.name=te.n;if(te.s)o.short=te.s;return o;}
return info;
}
function refInfo0(ref){
var kind=String(ref).split(':')[0],id=String(ref).split(':')[1],t;
if(kind==='acad'){
var inner=String(ref).slice(5).replace(/:?trial$/,''),base=inner?refInfo(inner):null,named=base&&base.name!==inner;
return{name:(named?base.name+' ':'')+(isTrial(ref)?'trialists':'Academy'),short:named?base.short:'ACAD',level:'academy',
strength:base?base.strength:0.5,nation:base?base.nation||null:null,academy:true};
}
if(kind==='club'){t=PD().club(id);return{name:t?t.name:ref,short:t?t.short:ref,level:'club',strength:t?t.strength:0.5};}
if(kind==='dom'){t=PD().province(id);return{name:t?t.name:ref,short:t?t.short:ref,level:'domestic',strength:t?t.strength:0.5,nation:t?t.nation:null};}
if(kind==='tpl'){t=PD().franchise(id);return{name:t?t.name:ref,short:t?t.short:ref,level:'franchise',strength:t?t.strength:0.5};}
if(kind==='free'){t=PD().nation(id);return{name:'Free agents',short:'FREE',level:'domestic',strength:0.5,nation:id,market:true};}
if(kind==='nat'||kind==='natA'){t=PD().nation(id);return{name:(t?t.name:id)+(kind==='natA'?' A':''),short:t?t.short:id,level:'international',strength:t?t.strength-(kind==='natA'?0.25:0):0.5,nation:id};}
return{name:String(ref),short:String(ref),level:'domestic',strength:0.5};
}
function active(id){var r=W.P[id];return!!r&& !r.x&& !r.pro;}

function rosterXI(ref){
var ids=(W.teams[ref]||[]).filter(active);
return shapeXI(ids,null,'T20');
}


function shapeXI(ids,prev,fmt){
var sc={};
ids.forEach(function(id){var r=W.P[id];sc[id]=worth(r)+0.1*(r.f-50)+(prev&&prev.indexOf(id)>=0?3:0)+(fmt==='TEST'?testForm(id):0);});
var pool=ids.slice().sort(function(a,b){return sc[b]-sc[a];}),xi=[],take=function(pred,n){
for(var i=0;i<pool.length&&n>0;i++){var id=pool[i];if(xi.indexOf(id)<0&&pred(W.P[id])){xi.push(id);n--;}}
};
take(function(r){return!!r.k;},1);
if(!xi.length)take(function(r){return r.r==='batter';},1);
var keeper=xi[0];
take(function(r){return r.r==='batter'&& !r.k;},fmt==='TEST'?5:4);
take(function(r){return isAR(r.r);},fmt==='TEST'?1:2);
take(function(r){return r.r==='spin'||r.r==='allrounder_spin';},1);
take(function(r){return r.r==='pace';},3);
take(function(r){return bowls(r.r);},11-xi.length);
take(function(){return true;},11-xi.length);
var order={batter:0,allrounder_pace:1,allrounder_spin:1,pace:2,spin:2},key={};
xi.forEach(function(id){var r=W.P[id];key[id]=(id===keeper?0.5:order[r.r])*1000-batOvr(r.q);});
xi.sort(function(a,b){return key[a]-key[b];});
return xi.slice(0,11);
}


var QBIT={T20:1,T20I:1,ODI:2,TEST:4,Test:4};
function fitFor(id,fmt){var r=W.P[id];return active(id)&& !((r.qf|0)&(QBIT[fmt]||0));}

function intlDone(r){return!!r&&((r.qf|0)&7)===7;}
function natXI(code,fmt){
var N=W.nat[code];
if(!N)return null;
var f=fmt==='TEST'?'TEST':fmt==='ODI'?'ODI':'T20',xi=(N.xi[f]||[]).filter(function(id){return fitFor(id,f);});
if(xi.length<11){N.xi[f]=xi=selectXI(code,f);}
return xi;
}


function selectXI(code,fmt){
var N=W.nat[code],ids=N.pool.filter(function(id){return fitFor(id,fmt);});
candidates(code,6).forEach(function(id){if(ids.indexOf(id)<0&&fitFor(id,fmt))ids.push(id);});
return shapeXI(ids,N.xi[fmt]||null,fmt);
}
function selScore(id){var r=W.P[id];return worth(r)+0.12*(r.f-50);}

function candidates(code,n){
var out=[],N=W.nat[code],seen={},nat=PD().nation(code);
var add=function(id){if(!seen[id]&&active(id)&&W.P[id].c===code&& !intlDone(W.P[id])&&(!N||N.pool.indexOf(id)<0)){seen[id]=1;out.push(id);}};
if(nat)nat.provinces.forEach(function(pv){(W.teams['dom:'+pv.id]||[]).forEach(add);});
if(nat)(nat.second||[]).forEach(function(pv){(W.teams['dom:'+pv.id]||[]).forEach(add);});
PD().FRANCHISES.forEach(function(f){(W.teams['tpl:'+f.id]||[]).forEach(add);});

if(W.ac)W.ac.forEach(function(id){var r=W.P[id];if(r&&isAcad(r.t)&& !isTrial(r.t))add(id);});
out.sort(function(a,b){return selScore(b)-selScore(a)||(a<b? -1:1);});
return out.slice(0,n);
}


function realLine(id,fk){
var r=W.P[id],L=r&&r.S[fk]||null;
if(!r|| !r.rl)return L;
var R=RD(),rp=R?R.player(id):null,s=realBase(rp,fk);
if(!s)return L;
var o=L?L.slice():newLine();
o[M]+=s.m;o[IN]+=s.inns;o[NO]+=s.no;o[RU]+=s.runs;o[BA]+=s.balls;o[C50]+=s.fifties;o[C100]+=s.hundreds;
o[F4]+=s.fours;o[F6]+=s.sixes;o[WK]+=s.wkts;o[BB]+=s.bBalls;o[BR]+=s.bRuns;o[CT]+=s.catches;
return o;
}


function testForm(id){
var r=W.P[id];
if(totalOf(id,'Test').m>=5)return 0;
var L=realLine(id,'FC');
if(!L||L[M]<3)return-8;
var outs=L[IN]-L[NO],bat=outs>2?clamp((L[RU]/outs-32)/4,-4,4): -2;
var bowl=L[BB]>=240&&L[WK]?clamp((30-L[BR]/L[WK])/3,-4,4): -2;
return r.r==='batter'?bat:r.r==='pace'||r.r==='spin'?bowl:(bat+bowl)/2;
}
function promote(code,n,news,season){
var got=candidates(code,n);
got.forEach(function(id){addToPool(code,id,news,season);});
return got;
}
function addToPool(code,id,news,season){
var N=W.nat[code],r=W.P[id];
if(N.pool.indexOf(id)<0)N.pool.push(id);
if(r.lv&& !r.lv[2])r.lv[2]=num(season,W.season);
if(news)pushNews({k:'debut',key:'debut',v:{player:nameOf(id),role:roleWord(r.r),nation:PD().nation(code).name,hint:hintOf(id)},ids:[id]});
}
function roleWord(r){return{batter:'batter',pace:'fast bowler',spin:'spinner',allrounder_pace:'all-rounder',allrounder_spin:'all-rounder'}[r]||'cricketer';}

function aRole(r){var w=roleWord(r);return(/^[aeiou]/i.test(w)?'an ':'a ')+w;}
function hintOf(id){
var r=W.P[id],fc=realLine(id,'FC'),t20=realLine(id,'T20'),home=r.t?refInfo(r.t).name:null;
var line=fc&&fc[IN]?'First-class average '+(fc[IN]-fc[NO]>0?(fc[RU]/(fc[IN]-fc[NO])).toFixed(1):'\u2014'):t20&&t20[M]?t20[M]+' T20 matches':'Uncapped';
return(home?'From '+home+'. ':'')+line+'.';
}

function xiFor(ref,format){
var kind=String(ref).split(':')[0],code=String(ref).split(':')[1];
if(kind==='nat')return natXI(code,format);
if(kind==='natA'){
var N=W.nat[code];
if(!N)return null;
var senior=[].concat(natXI(code,'T20')||[],natXI(code,'ODI')||[],natXI(code,'TEST')||[]);
var ids=N.pool.filter(function(id){return active(id)&&senior.indexOf(id)<0;});
candidates(code,14).forEach(function(id){if(ids.indexOf(id)<0)ids.push(id);});
return shapeXI(ids,null,format);
}
if(W.teams[ref])return rosterXI(ref);
return null;
}


function pushNews(n){
if(!W)return;
var list=PD().WORLD_LINES&&PD().WORLD_LINES[n.key],text=n.text;
if(!text&&list&&list.length)text=fill(list[hash(n.key+W.season+W.week+(n.ids||[]).join())%list.length],n.v||{});
if(!text)return;
if(TC.Pron&&n.ids&&n.ids.length)text=TC.Pron.fill(text,isW()?'f':W.P[n.ids[0]]||null);
W.news.push({a:abs(W.season,W.week||1),k:n.k,t:text,ids:n.ids||[]});
if(W.news.length>NEWS_MAX){

var keep=abs(W.season-1,0),drop=0;
while(drop<W.news.length-1&&W.news[drop].k==='retire'&&W.news[drop].a>=keep)drop++;
W.news.splice(drop<W.news.length-1?drop:0,1);
}
}

function publish(cands,limit){
var stars=cands.filter(function(c){return c.star;}),rest=cands.filter(function(c){return!c.star;});
stars.concat(rest).slice(0,limit||4).forEach(pushNews);
}


function roundRobin(teams,double){
var list=teams.slice(),n=list.length,rounds=[],r,i;
if(n%2){list.push(null);n++;}
for(r=0;r<n-1;r++){
var pairs=[];
for(i=0;i<n/2;i++){var a=list[i],b=list[n-1-i];if(a&&b)pairs.push(r%2?[b,a]:[a,b]);}
rounds.push(pairs);
list.splice(1,0,list.pop());
}
if(double)rounds=rounds.concat(rounds.map(function(ps){return ps.map(function(x){return[x[1],x[0]];});}));
return rounds;
}

function buildCal(info){
var list=[],s=info.season,rng=rngFor(W.seed+':cal:'+s),WEEKS=weeksFor(info);


if(info.all){
var clubs=PD().CLUBS.map(function(c){return'club:'+c.id;}),frs=PD().FRANCHISES.map(function(f){return'tpl:'+f.id;});
roundRobin(clubs,false).forEach(function(round,r){round.forEach(function(pr,i){list.push({w:WEEKS.club[0]+Math.min(r,WEEKS.club[1]-WEEKS.club[0]),k:s+':spl:'+r+':'+i,c:'spl',f:'T10',l:'club',a:pr[0],b:pr[1]});});});
roundRobin(frs,false).slice(0,num(PD().COMPETITIONS.tpl.rounds,7)).forEach(function(round,r){round.forEach(function(pr,i){list.push({w:WEEKS.tpl[0]+r,k:s+':tpl:'+r+':'+i,c:'tpl',f:'T20',l:'franchise',a:pr[0],b:pr[1]});});});
}
PD().NATIONS.forEach(function(n){
if(n.code===info.nation&& !info.all)return;
var provs=n.provinces.map(function(pv){return'dom:'+pv.id;});
var nt=roundRobin(provs,true),fc=roundRobin(provs,false).slice(0,3);

if(!info.nfw)fc.forEach(function(round,r){round.forEach(function(pr,i){list.push({w:WEEKS.fc[0]+r,k:s+':fc:'+n.code+':'+r+':'+i,c:'fc',f:'TEST',l:'domestic',d:4,a:pr[0],b:pr[1],g:n.code});});});
nt.forEach(function(round,r){
var wk=r<5?WEEKS.dom1[0]+r:WEEKS.dom2[0]+(r-5);
round.forEach(function(pr,i){list.push({w:wk,k:s+':nt20:'+n.code+':'+r+':'+i,c:'nt20',f:'T20',l:'domestic',a:pr[0],b:pr[1],g:n.code,t2:info.t2?1:undefined});});
});

if(info.t2)list.push({w:WEEKS.dom2[1],k:s+':nt20:'+n.code+':elim',c:'nt20',f:'T20',l:'domestic',a:null,b:null,g:n.code,final:'elim',t2:1});
list.push({w:WEEKS.dom2[1],k:s+':nt20:'+n.code+':final',c:'nt20',f:'T20',l:'domestic',a:null,b:null,g:n.code,final:true,top3:info.t2?1:undefined,t2:info.t2?1:undefined});
});




var wins=[['intl1','t20i','T20',3],['test','test','TEST',3],['test2','test','TEST',2],['intl2','odi','ODI',3],['intl3','t20i','T20',3]];

if(isW())wins=[['intl1','t20i','T20',3],['test','test','TEST',1],['intl2','odi','ODI',3],['intl3','t20i','T20',3]];
var evBusy=Array.isArray(info.evTeams)?info.evTeams:info.wc?PD().NATION_CODES.slice():[];
wins.forEach(function(wi){
var busy=info.all?[]:[info.nation,info.opps&&info.opps[wi[0]]];
if(wi[0]==='intl3')busy=busy.concat(evBusy);
if(wi[0]==='intl1'&&Array.isArray(info.cc))busy=busy.concat(info.cc);

if(wi[0]==='intl2'&&Array.isArray(info.wq))busy=busy.concat(info.wq);
var free=PD().NATION_CODES.filter(function(c){return busy.indexOf(c)<0;});



var groups=[[free,wi[1],wi[2],wi[3]]];
if(info.tv&&wi[2]==='TEST'){
var ws=wi[0]==='test2'?['t20i','T20',2]:['odi','ODI',3];
groups=[[free.filter(function(c){return hasTests(c,s);}),wi[1],wi[2],wi[3]],[free.filter(function(c){return!hasTests(c,s);}),ws[0],ws[1],ws[2]]];
}
groups.forEach(function(gr){
var fr=gr[0];
for(var i=fr.length-1;i>0;i--){var j=Math.floor(rng()*(i+1)),x=fr[i];fr[i]=fr[j];fr[j]=x;}
for(var p=0;p+1<fr.length;p+=2){
for(var g=0;g<gr[3];g++){
var home=rng()<0.5;
list.push({w:WEEKS[wi[0]][0]+Math.min(g,WEEKS[wi[0]][1]-WEEKS[wi[0]][0]),k:s+':'+wi[0]+':'+fr[p]+fr[p+1]+':'+g,c:gr[1],f:gr[2],
l:'international',d:5,a:'nat:'+(home?fr[p]:fr[p+1]),b:'nat:'+(home?fr[p+1]:fr[p]),series:s+':'+wi[0]+':'+fr[p]+fr[p+1],n:gr[3]});
}
}
});
});
list.sort(function(x,y){return x.w-y.w;});
return list;
}
function calendar(){
if(!W|| !W.cal)return[];
if(!W._list||W._listKey!==W.cal.key){
W._list=buildCal(W.cal);
W._listKey=W.cal.key;
}
return W._list;
}


function newSeason(info){drain(newSeasonG(info));}
function*newSeasonG(info){
if(!W|| !info)return;

var ro={draft:info.draft!==false};
if(W.cal&&info.season>W.cal.season){
yield*advanceToG(SEASON_WEEKS);
yield*rollSeasonG(info.season,ro);
}else if(!W.cal&&info.season>W.season){
yield*rollSeasonG(info.season,ro);
}
W.season=info.season;
W.nation=info.nation||W.nation;
extrasUp();


W.ev={};
var evTeams=Array.isArray(info.evTeams)?info.evTeams.slice():null,Tr=Tn();

var cc=Array.isArray(info.ccTeams)&&info.ccTeams.length?info.ccTeams.slice():null;
if(info.all&&Tr){
Tr.forSeason(info.season).forEach(function(d){
W.ev[d.id]=d.id==='tcfinal'?0:evCreate(d,info.season)||null;
if(d.window==='wc'&&W.ev[d.id])evTeams=W.ev[d.id].teams.map(function(r){return String(r).slice(4);});
if(d.window==='intl1'&&W.ev[d.id])cc=(cc||[]).concat(W.ev[d.id].teams.map(function(r){return String(r).slice(4);}));
});
}
var wk=info.layout===1?1:2;
var wq=Array.isArray(info.wqTeams)&&info.wqTeams.length?info.wqTeams.slice():null;

var t2=info.t2||info.all?1:0;
var nfw=isW()?1:0;

W.cal={season:info.season,nation:W.nation,opps:info.opps||{},wc: !!info.wc,all: !!info.all,done:0,evTeams:evTeams,wk:wk,tv:1,wq:wq,t2:t2,cc:cc,nfw:nfw||undefined,
key:info.season+':'+W.nation+':'+JSON.stringify(info.opps||{})+':'+ !!info.wc+(info.all?':all':'')+(evTeams?':'+evTeams.join(''):'')+(wk===2?':w2':'')+':tv1'+(wq?':q'+wq.join(''):'')+
(t2?':t2':'')+(cc?':cc'+cc.join(''):'')+(nfw?':nfw':'')};
W.week=Math.min(W.week,0);
W.tables={};
W.dirty=true;
}





function drain(g){var r=g.next();while(!r.done)r=g.next();return r.value;}

function at(windowId,index){drain(atG(windowId,index));}
function*atG(windowId,index){
if(!W)return;
var r=weeksFor(W.cal)[windowId];
if(!r)return;
var wk=clamp(r[0]+(index|0),r[0],r[1]);
if(wk>W.week)yield*advanceToG(wk);
}
function weekOf(target){
if(typeof target==='number')return target;
if(typeof target==='string'&&weeksFor(W&&W.cal)[target])return weeksFor(W&&W.cal)[target][1];
if(isObj(target)){
if(target.season&&W&&target.season>W.season)return SEASON_WEEKS;
return num(target.week,W?W.week:0);
}
return W?W.week:0;
}

function advanceTo(target){return drain(advanceToG(target));}
function*advanceToG(target){
if(!W|| !W.cal)return{played:0,news:[]};
var wk=clamp(weekOf(target),0,SEASON_WEEKS),list=calendar(),played=0,before=W.news.length,W0=W;
while(W.cal.done<list.length&&list[W.cal.done].w<=wk){
var fx=list[W.cal.done];
W.week=Math.max(W.week,fx.w);
playListed(fx);
W.cal.done++;
played++;
yield played;
if(W!==W0)return{played:played,news:[]};
}
if(wk>W.week)W.week=wk;
played+=evTick(wk);
if(played)W.dirty=true;
return{played:played,news:W.news.slice(before)};
}
function tableOf(key){return W.tables[key]||(W.tables[key]={});}



function rowNrr(r){
if(!r||r.length<7)return r?num(r[1],0):0;
var f=r[4]>0?r[3]*6/r[4]:0,a=r[6]>0?r[5]*6/r[6]:0;
return r[4]>0||r[6]>0?round2(f-a):0;
}

function placeIn(key,place){
var tb=tableOf(key),rows=Object.keys(tb).sort(function(x,y){
return tb[y][0]-tb[x][0]||num(tb[y][2],0)-num(tb[x][2],0)||rowNrr(tb[y])-rowNrr(tb[x])||(x<y? -1:1);
});
return rows[place-1]||null;
}


var QUOTA_W={T10:60,T20:120,ODI:300};
function bookRow(t,a,b,r,fx){
[a,b].forEach(function(ref){if(!t[ref])t[ref]=[0,0,0,0,0,0,0,0];else while(t[ref].length<8)t[ref].push(0);});
var A=t[a],B=t[b];
if(r.nr){A[0]++;B[0]++;A[7]++;B[7]++;return;}
if(r.winner==='A'){A[0]+=2;A[2]++;}else if(r.winner==='B'){B[0]+=2;B[2]++;}else{A[0]++;B[0]++;}
A[1]=round2(A[1]+num(r.rrd,0));B[1]=round2(B[1]-num(r.rrd,0));
var Q=QUOTA_W[fx.f]||0,sc=r.inns?scoresOf(r,a,b):[],sa=null,sb=null;
sc.forEach(function(s){if(s.side===a&& !sa)sa=s;else if(s.side===b&& !sb)sb=s;});
if(Q&&sa&&sb){
var ba=sa.wk>=10?Q:sa.balls,bb=sb.wk>=10?Q:sb.balls;
A[3]+=sa.runs;A[4]+=ba;A[5]+=sb.runs;A[6]+=bb;
B[3]+=sb.runs;B[4]+=bb;B[5]+=sa.runs;B[6]+=ba;
}
}



function tieOf(a,b,key,o){
o=o||{};
var C=TC.Comp,rng=rngFor(W.seed+':so:'+key),ia=refInfo(a),ib=refInfo(b);
if(!C||typeof C.settle!=='function')return{w:rng()<0.5?'A':'B',by:'so',n:1,text:'won the Super Over'};
var s=C.settle(rng,{comp:o.comp,nation:ia.nation||ib.nation||null,ko: !!o.ko,sa:ia.strength,sb:ib.strength,first:'b',wa:o.wa,wb:o.wb,top:o.top==='B'?'b':'a'});
return{w:s.w==='a'?'A':s.w==='b'?'B':null,by:s.by,n:s.n,text:C.howText(s)};
}
function playListed(fx){
var a=fx.a,b=fx.b;


if(fx.final==='elim'){
a=placeIn('nt20:'+fx.g,2);b=placeIn('nt20:'+fx.g,3);
if(!a|| !b)return;
}else if(fx.final&&fx.top3){
a=placeIn('nt20:'+fx.g,1);b=W.tables['nt20el:'+fx.g]?W.tables['nt20el:'+fx.g].w:placeIn('nt20:'+fx.g,2);
if(!a|| !b)return;
}else if(fx.final){
a=placeIn('nt20:'+fx.g,1);b=placeIn('nt20:'+fx.g,2);
if(!a|| !b)return;
}


if(fx.t2&& !fx.final&&(fx.c==='nt20')&&TC.Comp&&TC.Comp.washout(rngFor(W.seed+':rain:'+fx.k),{host:fx.g,week:fx.w,format:fx.f})){
bookRow(tableOf(fx.c+':'+fx.g),a,b,{nr:true},fx);
W.rained=(W.rained|0)+1;
return;
}


if(fx.from){
a=placeIn(fx.from[0][0],fx.from[0][1]);b=placeIn(fx.from[1][0],fx.from[1][1]);
if(!a|| !b||a===b)return;
}
var r=play(a,b,fx.f,fx.l,fx.k,fx.d,fx.c,fx.series?{home:'A'}:fx.final?{ko:true}:null);

if(fx.grp){
var gt=tableOf(fx.grp);
if(fx.t2)bookRow(gt,a,b,r,fx);
else{
[a,b].forEach(function(ref){if(!gt[ref])gt[ref]=[0,0];});
if(r.winner==='A')gt[a][0]+=2;else if(r.winner==='B')gt[b][0]+=2;else{gt[a][0]++;gt[b][0]++;}
gt[a][1]=round2(gt[a][1]+r.rrd);gt[b][1]=round2(gt[b][1]-r.rrd);
}
}
if((fx.c==='nt20'||fx.c==='fc')&& !fx.final){
var t=tableOf(fx.c+':'+fx.g);
if(fx.t2)bookRow(t,a,b,r,fx);
else{
[a,b].forEach(function(ref){if(!t[ref])t[ref]=[0,0];});
if(r.winner==='A')t[a][0]+=2;else if(r.winner==='B')t[b][0]+=2;else{t[a][0]++;t[b][0]++;}
t[a][1]=round2(t[a][1]+r.rrd);t[b][1]=round2(t[b][1]-r.rrd);
}
}
if(fx.c==='nt20'&&fx.final){

var kw=r.winner==='A'||r.winner==='B'?r.winner:fx.t2||fx.top3?tieOf(a,b,fx.k,{comp:fx.c,ko:true}).w:'A',wref=kw==='B'?b:a,so= !!r.so;
var nn=PD().nation(fx.g).name;
if(fx.final==='elim')W.tables['nt20el:'+fx.g]={w:wref,l:wref===a?b:a};
else pushNews({k:'result',text:refInfo(wref).name+' win the '+nn+' T20 Championship final'+(so?' in a Super Over':'')+'.',ids:[]});
}
if(fx.series){
var sr=W.tables[fx.series]||(W.tables[fx.series]={a:a,b:b,wa:0,wb:0,d:0,n:0,c:fx.c});
var wref=r.winner==='A'?a:r.winner==='B'?b:null;
if(wref===sr.a)sr.wa++;else if(wref===sr.b)sr.wb++;else sr.d++;
sr.n++;
if(sr.n===fx.n&&(sr.wa!==sr.wb)){
var win=sr.wa>sr.wb?sr.a:sr.b,lose=win===sr.a?sr.b:sr.a,comp=fx.c==='test'?'Test series':fx.c==='odi'?'ODI series':'T20I series';
if(refInfo(win).strength<refInfo(lose).strength-0.2)pushNews({k:'series',key:'series',v:{winner:refInfo(win).name,loser:refInfo(lose).name,comp:comp,score:Math.max(sr.wa,sr.wb)+'-'+Math.min(sr.wa,sr.wb)},ids:[]});
}
}
}


function play(a,b,format,level,key,days,comp,opts){
var xa=xiFor(a,format),xb=xiFor(b,format);
if(!xa|| !xb||xa.length<11||xb.length<11)return{winner:null,drawn:false,rrd:0,text:''};
var ia=refInfo(a),ib=refInfo(b);
var impO=impWFor(a,b,xa,xb,format,comp);
var res=playMatch(xa,xb,format,hash(W.seed+':'+key),days,{cls:ia.level==='international'&&ib.level==='international',imp:impO});
if(res.imp){xa=impWAll(xa,res,'A');xb=impWAll(xb,res,'B');}





if(format!=='TEST'&&res.tied&& !res.winner&&res.inns&&res.inns.length){
var lost={A:0,B:0};
res.inns.forEach(function(x){lost[x.bs]=num(x.wk,0);});
var ts=tieOf(a,b,key,{comp:comp,ko: !!(opts&&opts.ko),top:opts&&opts.top,wa:lost.A,wb:lost.B});
res.winner=ts.w;res.so=ts.by==='so';res.how=ts.text;res.tieBy=ts.by;
}
var cands=bookMatch(res,xa,xb,format,level||ia.level,{nameA:ia.name,nameB:ib.name,strengthA:ia.strength,strengthB:ib.strength,refA:a,refB:b});
W.played++;
res.xa=xa;res.xb=xb;
var text=marginText(res,ia.name,ib.name);
if(format==='TEST'&&ia.level==='international'&&ib.level==='international'&& !(opts&&opts.noTC))wtcBook(a,b,res.winner,!!res.drawn);
if((level||ia.level)==='international')eloBook(format,a,b,res.winner||null,opts&&(opts.home==='A'||opts.home==='B')?opts.home:null);

if(ia.level==='international'&&res.winner){
var w=res.winner==='A'?ia:ib,l=res.winner==='A'?ib:ia,m=res.margin||{};
if(w.strength<l.strength-0.3)cands.push({k:'result',key:'upset',v:{winner:w.name,loser:l.name,loserNation:l.name,text:text},ids:[],star:true});
else if(m.innings||(m.runs>=200&&format==='TEST')||m.runs>=120)cands.push({k:'result',key:'big_win',v:{winner:w.name,loser:l.name,text:text},ids:[]});
}
publish(cands,ia.level==='international'?3:1);
res.text=text;
return res;
}

function playFixture(o){
if(!W|| !o|| !o.a|| !o.b)return null;
var hm=o.home===true||o.home==='A'?'A':o.home==='B'?'B':null;
var r=play(o.a,o.b,o.format,o.level,o.key||(W.season+':'+o.a+':'+o.b+':'+W.played),o.days,o.comp,{noTC: !!o.noTC,home:hm,ko: !!o.ko,top:o.top});
if(!r||(!r.inns&& !r.text))return null;
var out={winner:r.winner==='A'?o.a:r.winner==='B'?o.b:null,drawn: !!r.drawn,tied: !!r.tied,so: !!r.so,tieBy:r.tieBy||null,
rrd:r.winner==='A'?Math.abs(r.rrd):r.winner==='B'? -Math.abs(r.rrd):0,text:r.text};

if(r.inns)out.sc=scoresOf(r,o.a,o.b);
if(o.detail&&r.inns){out.scores=out.sc;out.lines=linesOf(r,r.xa,r.xb);}
return out;
}








var EVENTS=[

{id:'t20wc',name:'T20 World Cup',format:'T20',every:2,offset:0,window:'wc',teams:20,groups:4,then:'super8',final:'host',shape:'g5s8'},
{id:'odiwc',name:'World Cup',format:'ODI',every:4,offset:3,window:'wc',teams:10,groups:1,then:'semis',final:'host',shape:'rr'},
{id:'champions',name:'Champions Cup',format:'ODI',every:4,offset:1,window:'wc',teams:8,groups:2,then:'semis',final:'host',shape:'g2'},
{id:'tcfinal',name:'Test Championship final',format:'TEST',every:2,offset:0,window:'tcf',teams:2,from:'tc',final:'neutral',shape:'final'}
];
function eventsFor(season){

return EVENTS.filter(function(e){return season%e.every===e.offset%e.every&& !(isW()&&e.id==='tcfinal');}).map(function(e){
var c=clone(e),D=isW()&&TC.Tourney&&TC.Tourney.DEFS&&TC.Tourney.DEFS[e.id];
if(D&&D.name)c.name=D.name;
if(D&&D.teams&&D.shape){c.teams=D.teams;c.shape=D.shape;}
return c;
});
}


var TC_PTS={win:12,tie:6,draw:4};
function tcCycle(season){return Math.floor((num(season,1)-1)/2)+1;}




function hasTests(code,season){
var n=PD().nation(code);
if(!n)return false;
if(n.testNation)return true;
var c=W&&isObj(W.ns)&&isObj(W.ns.c)?W.ns.c[code]:null;
return!!(c&&c.ts>0&&c.ts<=num(season,W?W.season:1));
}
function wtcBook(a,b,winner,drawn){
if(!W)return;

if(!hasTests(String(a).split(':')[1])|| !hasTests(String(b).split(':')[1]))return;
var cyc=tcCycle(W.season);
if(!W.tc||W.tc.cycle!==cyc)W.tc={cycle:cyc,rows:{},last:W.tc&&W.tc.cycle===cyc-1?W.tc.rows:null};
var T=W.tc;
[a,b].forEach(function(ref){var c=String(ref).split(':')[1];if(!T.rows[c])T.rows[c]=[0,0,0,0,0];});
var ca=String(a).split(':')[1],cb=String(b).split(':')[1],A=T.rows[ca],B=T.rows[cb];
A[0]++;B[0]++;
if(drawn|| !winner){A[3]++;B[3]++;A[4]+=drawn?TC_PTS.draw:TC_PTS.tie;B[4]+=drawn?TC_PTS.draw:TC_PTS.tie;return;}
var w=winner==='A'?A:B,l=winner==='A'?B:A;
w[1]++;l[2]++;w[4]+=TC_PTS.win;
}


function testChampionship(last){
if(!W)return null;
var cyc=tcCycle(W.season),cur=W.tc&&W.tc.cycle===cyc?W.tc:null;
var rows=last?(cur?cur.last:W.tc&&W.tc.cycle===cyc-1?W.tc.rows:null):cur?cur.rows:null;
var c=last?cyc-1:cyc,out=[],at=last?c*2:W.season;
for(var code in(rows||{})){




if(!hasTests(code,at))continue;
var x=rows[code],n=PD().nation(code);
out.push({nation:code,name:n?n.name:code,played:x[0],won:x[1],lost:x[2],drawn:x[3],points:x[4],pct:x[0]?Math.round(1000*x[4]/(x[0]*TC_PTS.win))/10:0});
}
out.sort(function(p,q){return q.pct-p.pct||q.points-p.points||(p.nation<q.nation? -1:1);});
out.forEach(function(r,i){r.rank=i+1;});
var fin=out.filter(function(r){return r.played>0;}).slice(0,2).map(function(r){return r.nation;});
out.forEach(function(r){r.finalist=fin.indexOf(r.nation)>=0;});
return{cycle:c,seasons:[c*2-1,c*2],table:out,finalists:fin,golden:[]};
}


function tcDrawn(){return 0;}


function natCode(ref){var s=String(ref||'');return s.indexOf('nat:')===0?s.slice(4):null;}
function eloFmt(fmt){return fmt==='TEST'||fmt==='Test'?'TEST':fmt==='ODI'?'ODI':'T20';}
function eloOf(fmt){
if(!isObj(W.elo)|| !isObj(W.elo.r))extrasUp();
var f=eloFmt(fmt);
if(!isObj(W.elo.r[f])){W.elo.r[f]={};W.elo.n[f]={};}
return{f:f,r:W.elo.r[f],n:W.elo.n[f]};
}



function eloBook(fmt,a,b,winner,home){
var ca=natCode(a),cb=natCode(b);
if(!W|| !ca|| !cb||ca===cb)return;
var E=eloOf(fmt),ra=num(E.r[ca],ELO.base),rb=num(E.r[cb],ELO.base),hk=num(ELO.home[E.f],0);
var hm=home==='A'?hk:home==='B'? -hk:0;
var ea=1/(1+Math.pow(10,(rb-ra-hm)/400)),sa=winner==='A'?1:winner==='B'?0:0.5,d=ELO.k[E.f]*(sa-ea);
E.r[ca]=Math.round(ra+d);E.r[cb]=Math.round(rb-d);
E.n[ca]=(E.n[ca]|0)+1;E.n[cb]=(E.n[cb]|0)+1;

if(isObj(W.ns)&&isObj(W.ns.sw)){
var A=W.ns.sw[ca]||(W.ns.sw[ca]=[0,0,0,0]),B=W.ns.sw[cb]||(W.ns.sw[cb]=[0,0,0,0]);
A[1]++;B[1]++;
if(winner==='A')A[0]++;else if(winner==='B')B[0]++;
if(hasTests(cb)){A[3]++;if(winner==='A')A[2]++;}
if(hasTests(ca)){B[3]++;if(winner==='B')B[2]++;}
}
trBook(E.f,ca,cb,winner,home);
}






function teamRankings(format){
if(!W)return[];
var E=eloOf(format),f=E.f,T=trSync(),out=[];
trRows(f).forEach(function(r){
var x=T.x[f]&&T.x[f][r.code],r0=T.r0[f]&&T.r0[f][r.code];
out.push({rank:r.rank,code:r.code,name:r.name,rating:Math.round(r.pts),pts:round1(r.pts),m:r.m,played:E.n[r.code]|0,
elo:num(E.r[r.code],ELO.base),move:r0?r0-r.rank:0,last:x?trLast(f,x):null});
});
return out;
}













var TR={win:[1,1,0.5,0.5],seed:8,gap:40,beat:50,far:90,near:10,draw:40,home:{T20:5,ODI:6,TEST:10},mid:80,scale:0.2};
var TR_F=['T20','ODI','TEST'];
function trUp(){
if(isObj(W.tr)&&W.tr.v===1&&isObj(W.tr.b)&&isObj(W.tr.x)&&isObj(W.tr.r0))return W.tr;
var s=num(W.season,1),E=isObj(W.elo)&&isObj(W.elo.r)?W.elo.r:{};
var T=W.tr={v:1,s0:0,b:{},x:{},r0:{}};
TR_F.forEach(function(f){
T.b[f]={};T.x[f]={};T.r0[f]={};
PD().NATIONS.forEach(function(n){
var e=num(E[f]&&E[f][n.code],ELO.base+ELO.scale*(num(n.strength,ELO.mid)-ELO.mid));
var r=clamp(Math.round(TR.mid+(e-ELO.base)*TR.scale),5,170);
T.b[f][n.code]=[[s-2,r*TR.seed,TR.seed,1]];
});
});
return T;
}

function trOf(f,code){
var L=W.tr.b[f]&&W.tr.b[f][code],s=num(W.season,1),p=0,m=0,n=0,i,a,age,w;
if(!Array.isArray(L)|| !L.length)return null;
for(i=0;i<L.length;i++){
a=L[i];age=s-a[0];w=age<0?1:TR.win[age]||0;
p+=w*a[1];m+=w*a[2];if(w>0&& !a[3])n+=a[2];
}
if(!(m>0)){a=L[L.length-1];return a[2]>0?{pts:a[1]/a[2],m:0}:null;}
return{pts:p/m,m:n};
}

function trRows(f){
var out=[],E=W.elo&&W.elo.r&&W.elo.r[f]?W.elo.r[f]:{};
PD().NATIONS.forEach(function(n){
if(f==='TEST'&& !hasTests(n.code))return;
var o=trOf(f,n.code);
out.push({code:n.code,name:n.name,pts:o?o.pts:TR.mid,m:o?o.m:0,e:num(E[n.code],ELO.base)});
});
out.sort(function(a,b){return b.pts-a.pts||b.e-a.e||(a.code<b.code? -1:1);});
out.forEach(function(r,i){r.rank=i+1;});
return out;
}

function trSync(){
var T=trUp(),s=num(W.season,1);
if(T.s0===s)return T;
T.s0=s;
TR_F.forEach(function(f){var r0=T.r0[f]={};trRows(f).forEach(function(r){r0[r.code]=r.rank;});});
return T;
}

function trPts(me,opp,res){
var gap=me-opp;
if(Math.abs(gap)<TR.gap)return opp+(res===1?TR.beat:res===0? -TR.beat:0);
var strong=gap>0;
if(res===0.5)return me+(strong? -TR.draw:TR.draw);
if(res===1)return me+(strong?TR.near:TR.far);
return me-(strong?TR.far:TR.near);
}
function trAdd(L,s,pts){
var a=L.length?L[L.length-1]:null;
if(a&&a[0]===s&& !a[3]){a[1]+=pts;a[2]++;}else L.push([s,pts,1]);
while(L.length>1&&s-L[0][0]>=TR.win.length)L.shift();
}

function trBook(f,ca,cb,winner,home){
var T=trSync(),s=num(W.season,1),B=T.b[f]||(T.b[f]={});
if(!isObj(T.x[f]))T.x[f]={};
var oa=trOf(f,ca),ob=trOf(f,cb),ra=oa?oa.pts:TR.mid,rb=ob?ob.pts:TR.mid;
var hk=num(TR.home[f],0),ha=home==='A'?hk:0,hb=home==='B'?hk:0;
var sa=winner==='A'?1:winner==='B'?0:0.5;
var pa=Math.max(0,Math.round(trPts(ra+ha,rb+hb,sa)-ha)),pb=Math.max(0,Math.round(trPts(rb+hb,ra+ha,1-sa)-hb));
trAdd(B[ca]||(B[ca]=[]),s,pa);
trAdd(B[cb]||(B[cb]=[]),s,pb);
var na=trOf(f,ca),nb=trOf(f,cb);
T.x[f][ca]=[Math.round(na.pts)-Math.round(ra),cb,sa===1?'W':sa===0?'L':'D',home==='A'?'H':home==='B'?'A':'N',s];
T.x[f][cb]=[Math.round(nb.pts)-Math.round(rb),ca,sa===0?'W':sa===1?'L':'D',home==='B'?'H':home==='A'?'A':'N',s];
}

function trLast(f,x){
var d=x[0]|0,vs=natName(x[1]),res=x[2],at=x[3];
var verb=res==='W'?'BEAT ':res==='L'?'LOST TO ':f==='TEST'?'DREW WITH ':'TIED WITH ';
var where=at==='H'?' AT HOME':at==='A'?' AWAY':', NEUTRAL GROUND';
var sign=d>0?'+'+d:d<0?'\u2212'+ -d:'±0';
return{d:d,vs:x[1],vsName:vs,res:res,at:at,season:x[4]|0,text:sign+' · '+verb+String(vs).toUpperCase()+where};
}






















var DYN={k:0.8,step:[1.2,2.5],drift:0.7,revert:0.12,mineRevert:0.02,grow:[-0.8,3],now:0.6,
ageW:[[23,1],[29,0.7],[99,0.4]],room:12,hist:16,
caseKeep:0.75,caseNeed:100,gate:1.5,
pts:{win:10,rank10:15,rank12:6,final:25,title:40,hero10:10,hero30:5,run:10},


titles:{t20wc:1,odiwc:1,champions:1},
hero:{m:6,r1:0.8,r10:0.5,r30:0.25,runs:2000,wkts:60,max:0.6}};

function nsUp(){
var fresh= !isObj(W.ns)|| !isObj(W.ns.c);
if(fresh)W.ns={v:1,rv:0,c:{},sw:{}};
if(!isObj(W.ns.sw))W.ns.sw={};
PD().NATION_CODES.forEach(function(c){
if(!isObj(W.ns.c[c]))W.ns.c[c]={b0:0,e:0,w:0,lv:0,cs:0,ts:0,h:[]};
var S=W.ns.c[c];
if(!(S.b0>0)&&W.nat&&W.nat[c])S.b0=round1(xiWorth(c));
});


if(fresh&&W.career&&W.nation&&W.ns.c[W.nation]&& !hasTests(W.nation)){
var pr=W.P[W.career],T=W.tc||{},played= !!(pr&&pr.S&&pr.S.Test&&pr.S.Test[M]>0);
[T.rows,T.last].forEach(function(rows){if(isObj(rows)&&rows[W.nation]&&rows[W.nation][0]>0)played=true;});
if(played){W.ns.c[W.nation].ts=Math.max(1,num(W.season,1));W.ns.c[W.nation].gf=1;}
}
return W.ns;
}


function xiWorth(code,withId){
var tot=0,n=0,wr=withId&&W.P[withId]&&W.P[withId].q?worth(W.P[withId]):0;
['T20','ODI','TEST'].forEach(function(f){
var ws=(natXI(code,f)||[]).map(function(id){var r=W.P[id];return r&&r.q?worth(r):0;}).filter(function(v){return v>0;});
if(wr&&ws.length){var lo=Math.min.apply(null,ws);if(wr>lo)ws[ws.indexOf(lo)]=wr;}
ws.forEach(function(v){tot+=v;n++;});
});
return n?tot/n:0;
}
function ageW(a){for(var i=0;i<DYN.ageW.length;i++)if(a<=DYN.ageW[i][0])return DYN.ageW[i][1];return 0.4;}

function nudge(v,d,rng,lo,hi){var x=v+d,f=Math.floor(x);return clamp(f+(rng()<x-f?1:0),lo,hi);}

function levelPlayers(code,d,season){
if(!d)return 0;
var n=0;
for(var id in W.P){
var r=W.P[id];
if(!r||r.x||r.pro||r.c!==code|| !r.q)continue;
touch(id);
var rng=rngFor(W.seed+':nsp:'+season+':'+id);
var a=ageW(num(r.a,25)),now=d*a*DYN.now;
for(var i=0;i<r.q.length;i++)r.q[i]=nudge(r.q[i],now,rng,10,99);
r.p=Math.max(Math.round(worth(r)),nudge(num(r.p,worth(r)),d*a,rng,25,99));
n++;
}
return n;
}

function bestRank(id){
var R=rankAll(id),best=0;
['Test','ODI','T20I'].forEach(function(f){['bat','bowl'].forEach(function(k){var v=R&&R[f]&&R[f][k];if(v&&(!best||v<best))best=v;});});
return best;
}


function natRanks(){
var rank={};
['T20','ODI'].forEach(function(f){teamRankings(f).forEach(function(r){rank[r.code]=Math.min(rank[r.code]||99,r.rank);});});
return rank;
}



function seasonEnd(o){
if(!W)return null;
var ns=nsUp(),season=num(W.season,1);
if(ns.rv>=season)return ns.last||null;
var rng=rngFor(W.seed+':ns:'+season),codes=PD().NATION_CODES,out={season:season,mine:null,granted:[],news:[],movers:[]};

var mine=W.career&&W.nation&&ns.c[W.nation]&& !(o&&o.grow===false)?W.nation:null,pro=mine&&W.P[W.career]&&W.P[W.career].pro?W.career:null;
var str={},top=0;
codes.forEach(function(c){str[c]=xiWorth(c);if(str[c]>top)top=str[c];});
var tests=codes.filter(function(c){return hasTests(c,season);}).sort(function(a,b){return str[a]-str[b];});
var weak4=tests.slice(0,4),gate=weak4.length?weak4.reduce(function(t,c){return t+str[c];},0)/weak4.length+DYN.gate:0;
var rank=natRanks(),troph={};


(W.hist||[]).forEach(function(h){if(h&&h.season===season&&DYN.titles[h.id]){troph[h.champion]=2;if(!troph[h.runnerUp])troph[h.runnerUp]=1;}});
codes.forEach(function(c){
var S=ns.c[c],sw=ns.sw[c]||[0,0,0,0],why=[],g=0;
if(!(S.b0>0))S.b0=round1(str[c]);
if(c===mine){

var wp=sw[1]?sw[0]/sw[1]:0.4,r0=ns.r0&&ns.r0[c],hero=0,im=0;





g=pro?0:0.25;
if(sw[1]){g+=clamp((wp-0.35)*3,-0.6,1);why.push(sw[0]+(sw[0]===1?' win':' wins')+' from '+sw[1]+' internationals');}
if(r0&&rank[c]){g+=clamp((r0-rank[c])*0.15,-0.4,0.6);if(r0>rank[c])why.push('up to '+ordinal(rank[c])+' in the rankings');}
if(rank[c]<=10)g+=0.25;
if(troph[c]){g+=0.7*troph[c];why.push(troph[c]===2?'a world title':'a world final');}
if(pro){
var br=bestRank(pro),ss=seasonStatsOf(pro),runs=0,wk=0,H=DYN.hero;
if(ss&&ss.by)['T20I','ODI','Test'].forEach(function(f){var v=ss.by[f];if(v){runs+=v.runs|0;wk+=v.wkts|0;im+=v.m|0;}});
if(im>=H.m)hero=(br===1?H.r1:br&&br<=10?H.r10:br&&br<=30?H.r30:0)+clamp(runs/H.runs+wk/H.wkts,0,H.max);
else br=0;
if(br&&br<=30)why.push('a top-'+(br<=10?'ten':'thirty')+' player of its own');
else if(hero>=0.2)why.push('its best player\u2019s season');
}
g=clamp(g+hero,DYN.grow[0],DYN.grow[1]);
if(g>0)g*=clamp((top-str[c])/DYN.room,0.15,1);

var maxB0=0;
codes.forEach(function(x){if(ns.c[x].b0>maxB0)maxB0=ns.c[x].b0;});
S.e=round2(clamp(num(S.e,0)*(1-DYN.mineRevert)+g,-3,Math.max(0,maxB0-1-S.b0)));
}else{
S.w=round2(num(S.w,0)*(1-DYN.revert)+rng.normal(0,DYN.drift));
}
var target=S.b0+num(S.e,0)+(c===mine?0:num(S.w,0));
var d=Math.round(clamp((target-str[c])*DYN.k,-DYN.step[0],DYN.step[1])*100)/100;
S.lv=round2(num(S.lv,0)+d);
levelPlayers(c,d,season);
if(c!==mine&&Math.abs(d)>=0.9)out.movers.push({code:c,d:d});
var xiNow=xiWorth(c,c===mine?pro:null);

if(!hasTests(c,season)&& !hasTests(c,season+1)){
var P=DYN.pts,pts=sw[2]*P.win+(rank[c]<=10?P.rank10:rank[c]<=12?P.rank12:0)+(troph[c]===2?P.title:troph[c]?P.final:0)
+(sw[1]>=6&&sw[0]/sw[1]>=0.6?P.run:0);
if(pro&&c===mine&&im>=DYN.hero.m){var hb=bestRank(pro);pts+=hb&&hb<=10?P.hero10:hb&&hb<=30?P.hero30:0;}
S.cs=Math.round(num(S.cs,0)*DYN.caseKeep+pts);
if(S.cs>=DYN.caseNeed&&xiNow>=gate){
S.ts=season+1;
out.granted.push(c);
var stx='TEST STATUS: the governing council makes '+natName(c)+' a full member, the '+ordinal(tests.length+out.granted.length)+' Test nation. '+
(sw[2]?sw[2]+' win'+(sw[2]===1?'':'s')+' over Test sides this season'+(rank[c]<=12?', '+ordinal(rank[c])+' in the rankings':'')+'. ':'')+
'Their first-ever Test comes next season.';
pushNews({k:'status',text:stx,ids:[]});
out.news.push({code:c,text:stx});
}
}
S.h=(S.h||[]).concat([[season,Math.round(xiWorth(c)*10)/10]]).slice(-DYN.hist);
if(c===mine){
out.mine={code:c,from:round1(str[c]),to:round1(xiWorth(c)),d:d,earned:num(S.e,0),g:round2(g),xi:round1(xiNow),why:why,cs:S.cs,need:DYN.caseNeed,
tests:hasTests(c,season+1),granted:out.granted.indexOf(c)>=0,gate:round1(gate)};
if(g>=0.8&&d>0)pushNews({k:'nation',text:natName(c).toUpperCase()+' ON THE RISE: the board puts a good season into central contracts, the academy and the provinces.'+(why.length?' The case: '+why.join(', ')+'.':''),ids:[]});
}
});
out.movers.sort(function(a,b){return Math.abs(b.d)-Math.abs(a.d);});
ns.r0=natRanks();
ns.sw={};
ns.rv=season;
ns.last=out;
W.dirty=true;
return out;
}



function nations(){
if(!W)return[];
var ns=nsUp();
return PD().NATIONS.map(function(n){
var S=ns.c[n.code],xi=round1(xiWorth(n.code));
return{code:n.code,name:n.name,xi:xi,b0:S.b0,level:round1(xi-num(S.b0,xi)),tests:hasTests(n.code),since:n.testNation?0:S.ts||null,
earned: !n.testNation&&S.ts>0,cs:S.cs,need:DYN.caseNeed,trend:(S.h||[]).slice()};
});
}

function natLevel(code){return W&&isObj(W.ns)&&isObj(W.ns.c)&&W.ns.c[code]?num(W.ns.c[code].lv,0):0;}


function bookName(code,salt){
var pool=poolFor(code),rng=rngFor('oldbook:'+salt),first=rng.pick(pool.first),last=rng.pick(pool.last);

if(pool.comm&&typeof PD().firstFor==='function')first=PD().firstFor(pool,last,rng);
else if(typeof PD().fixFirst==='function')first=PD().fixFirst(pool.first,first,last);

if(isW()&&typeof PD().firstForW==='function')first=PD().firstForW(pool,last,rngFor('oldbookw:'+salt));
return first+' '+last;
}


function oldSeason(fk,k){return-(2+hash('oldyear:'+fk+':'+k)%18);}

function oldVs(fk,k,c){
var codes=PD().NATION_CODES.filter(function(x){return x!==c;});
return codes[hash('oldvs:'+fk+':'+k)%codes.length];
}
function seedFmt(fk){
var out={},Y0=W&&num(W.y0,0)>1900?W.y0:2026,real= !isW()&&REAL_BOOK[fk];
var O=OLD_BOOK[fk]||OLD_BOOK[fk==='FC'?'Test':'T20I'];
var byName=null;
var link=function(nm){
if(!nm)return null;
if(!byName){byName={};realList().forEach(function(rp){byName[rp.name]=rp.id;});}
return byName[nm]&&W&&W.P[byName[nm]]?byName[nm]:null;
};
REC_KEYS.forEach(function(k){
var team=k==='tt'||k==='lt';
if(real&&real[k]){
var r=real[k],s=1-(Y0-r[6]);
out[k]={v:r[0],x:r[1],id:link(r[4]),n:team?null:r[4]||bookName(r[2],fk+k),n2:k==='part'?r[5]||bookName(r[2],fk+k+'2'):null,
id2:k==='part'?link(r[5]):null,c:r[2],vs:r[3],s:s,old:1};
if(!out[k].id2)delete out[k].id2;
return;
}
var o=O[k];
out[k]={v:o[0],x:o[1],id:null,n:team?null:bookName(o[2],fk+k),n2:k==='part'?bookName(o[2],fk+k+'2'):null,c:o[2],vs:o[3],s:oldSeason(fk,k),old:1};
});
return out;
}
function seedBook(){
var B={v:1,n:0,log:[],ev:{},prev:{},hv:5};
BOOKS.forEach(function(fk){B[fk]=seedFmt(fk);});


realList().forEach(function(rp){
['Test','ODI','T20I'].forEach(function(fk){
var s=rp.stats&&rp.stats[fk];
if(!s)return;
var nm=W&&W.P[rp.id]?nameOf(rp.id):rp.name;
if(s.hs>B[fk].hs.v)B[fk].hs={v:s.hs,x:s.hsNotOut?1:0,id:rp.id,n:nm,c:rp.nation,vs:oldVs(fk,'hs',rp.nation),s:oldSeason(fk,'hs'),old:1};
if(s.best){
var bp=String(s.best).split('/'),w= +bp[0],r= +bp[1],BB=B[fk].bb;
if(isFinite(w)&&isFinite(r)&&(w>BB.v||(w===BB.v&&r<BB.x)))B[fk].bb={v:w,x:r,id:rp.id,n:nm,c:rp.nation,vs:oldVs(fk,'bb',rp.nation),s:oldSeason(fk,'bb'),old:1};
}
});
});
return B;
}
function fmtWord(fk){return fk==='Test'?'Test':fk==='FC'?'first-class':fk;}
function natName(code){
var n=code?PD().nation(code):null;
if(n)return n.name;

if(code&&String(code).indexOf(':')>0&&TC.Pro&&typeof TC.Pro.teamInfo==='function'){try{var t=TC.Pro.teamInfo(String(code));if(t&&t.name)return t.name;}catch(e){}}
return code||'a side';
}
function recText(fk,k,c,o){
var vs=c.vs?' v '+natName(c.vs):'',F=fmtWord(fk),old=o?(o.n?liveName(o.id,o.n)+(o.n2?' and '+liveName(o.id2,o.n2):''):natName(o.c)):'';
if(k==='hs')return'RECORD: '+c.n+' makes '+c.v+(c.x?'*':'')+vs+', the highest score in '+F+' history. '+(o?'The old mark, '+o.v+' by '+old+', has been asked to clear its locker.':'');
if(k==='f50')return'RECORD: '+c.n+' reaches fifty in '+c.v+' balls'+vs+', the fastest in '+F+' history'+(o?' (it was '+o.v+', by '+old+').':'.');
if(k==='f100')return'RECORD: '+c.n+' brings up a hundred in '+c.v+' balls'+vs+', the fastest '+F+' hundred ever'+(o?' (the old one took '+o.v+', by '+old+').':'.');
if(k==='six')return'RECORD: '+c.v+' sixes in one innings for '+c.n+vs+'. The old record ('+(o?o.v:'?')+') has been sent to look for the balls.';
if(k==='bb')return'RECORD: '+c.n+' takes '+c.v+'/'+c.x+vs+', the best figures in '+F+' history.';
if(k==='part')return'RECORD: '+c.n+' and '+(c.n2||(TC.Pron?TC.Pron.fill('{his} partner',isW()?'f':c.n):'his partner'))+' add '+c.v+' for the '+ordinal(c.x)+' wicket'+vs+', the highest partnership in '+F+' history.';
if(k==='tt')return'RECORD: '+natName(c.c)+' make '+c.v+'/'+c.x+vs+', the highest total in '+F+' history. The scoreboard operator has asked for a rest.';
if(k==='lt')return'RECORD (the wrong kind): '+natName(c.c)+' are all out for '+c.v+vs+', the lowest total in '+F+' history.';
return'RECORD: '+REC_LABEL[k];
}
function recBetter(k,c,o){
if(!o)return true;
if(k==='bb')return c.v>o.v||(c.v===o.v&&c.x<o.x);
if(REC_LOW[k])return c.v<o.v;
return c.v>o.v;
}

var REC_REFS=null;
var REC_CARD=null;

function cardOfRes(res,xiA,xiB,meta){
var out=[];
(res.inns||[]).slice(0,4).forEach(function(inn){
var A=inn.bs==='A',batIds=inn.ids?inn.ids.bat:A?xiA:xiB,bowlIds=inn.ids?inn.ids.bowl:A?xiB:xiA,bats=[],bowls=[],i;
for(i=0;i<batIds.length;i++)if(inn.batted&&inn.batted[i])bats.push([nameOf(batIds[i]),inn.r[i]|0,inn.b[i]|0,inn.out[i]?1:0]);
for(i=0;i<bowlIds.length;i++)if(inn.wb&&inn.wb[i])bowls.push([nameOf(bowlIds[i]),inn.ww[i]|0,inn.wr[i]|0,inn.wb[i]|0]);
bats.sort(function(p,q){return q[1]-p[1]||p[2]-q[2];});
bowls.sort(function(p,q){return q[1]-p[1]||p[2]-q[2]||q[3]-p[3];});
var code=W.P[batIds[0]]?W.P[batIds[0]].c:'';
out.push([code||'',String((A?meta&&meta.nameA:meta&&meta.nameB)||natName(code)),inn.runs|0,inn.wk|0,inn.balls|0,bats.slice(0,2),bowls.slice(0,2)]);
});
return out.length?out:null;
}

function cardOfFm(fm){
var out=[];
(fm.innings||[]).slice(0,4).forEach(function(inn,ii){
if(!inn)return;
var bs=inn.battingSide||(ii===0?'A':'B'),t=(fm.teams||{})[bs]||{},bats=[],bowls=[];
var nm=function(row){var id=row.player?row.player.id:row.id;return W.P[id]?nameOf(id):row.name||(row.player&&row.player.name)||'?';};
(inn.batters||[]).forEach(function(b){if(b.balls>0||b.out)bats.push([nm(b),b.runs|0,b.balls|0,b.out?1:0]);});
(inn.bowlers||[]).forEach(function(w){if(w.balls>0)bowls.push([nm(w),w.wickets|0,w.runs|0,w.balls|0]);});
bats.sort(function(p,q){return q[1]-p[1]||p[2]-q[2];});
bowls.sort(function(p,q){return q[1]-p[1]||p[2]-q[2]||q[3]-p[3];});
var code=teamCode(t);
out.push([code||'',String(t.name||t.short||natName(code)),inn.runs|0,inn.wickets|0,inn.balls|0,bats.slice(0,2),bowls.slice(0,2)]);
});
return out.length?out:null;
}
function recSet(fk,k,c){
var R=W.rb,B=R&&R[fk];
if(!B|| !recBetter(k,c,B[k]))return false;
var o=B[k];
c.s=W.season;c.w=Math.max(1,W.week||1);


if(REC_CARD)c.cd=REC_CARD;
if(o&&o.cd&& !((o.id&&W.P[o.id]&&W.P[o.id].pro)||(o.id2&&W.P[o.id2]&&W.P[o.id2].pro)))delete o.cd;
B[k]=c;
if(!isObj(R.prev))R.prev={};
R.prev[fk+'.'+k]=o;
R.n=(R.n|0)+1;
var text=recText(fk,k,c,o),you= !!(c.id&&W.P[c.id]&&W.P[c.id].pro)|| !!(c.id2&&W.P[c.id2]&&W.P[c.id2].pro);
R.log.unshift({n:R.n,fk:fk,k:k,s:c.s,w:c.w,t:text,id:c.id||null,you:you?1:0});
if(R.log.length>REC_LOG)R.log.length=REC_LOG;
pushNews({k:'record',text:text,ids:c.id?[c.id]:[]});
return true;
}

function recInnings(fk,inn,batIds,bowlIds){
var B=W.rb&&W.rb[fk];
if(!B)return;
var bc=W.P[batIds[0]]?W.P[batIds[0]].c:null,wc=W.P[bowlIds[0]]?W.P[bowlIds[0]].c:null,i,id;
var vsB=REC_REFS?REC_REFS[inn.bs==='A'?'B':'A']:null,vsW=REC_REFS?REC_REFS[inn.bs]:null;
var wcv=vsB||wc,bcv=vsW||bc;
for(i=0;i<batIds.length;i++){
if(!inn.batted[i])continue;
id=batIds[i];
var runs=inn.r[i];
if(runs>B.hs.v)recSet(fk,'hs',{v:runs,x:inn.out[i]?0:1,b:inn.b[i],id:id,n:nameOf(id),c:bc,vs:wcv});
if(inn.b50[i]&&inn.b50[i]<B.f50.v)recSet(fk,'f50',{v:inn.b50[i],x:0,id:id,n:nameOf(id),c:bc,vs:wcv});
if(inn.b100[i]&&inn.b100[i]<B.f100.v)recSet(fk,'f100',{v:inn.b100[i],x:0,id:id,n:nameOf(id),c:bc,vs:wcv});
if(inn.f6[i]>B.six.v)recSet(fk,'six',{v:inn.f6[i],x:0,id:id,n:nameOf(id),c:bc,vs:wcv});
}
for(i=0;i<bowlIds.length;i++){
if(!inn.wb[i]|| !inn.ww[i])continue;
if(inn.ww[i]>B.bb.v||(inn.ww[i]===B.bb.v&&inn.wr[i]<B.bb.x))recSet(fk,'bb',{v:inn.ww[i],x:inn.wr[i],id:bowlIds[i],n:nameOf(bowlIds[i]),c:wc,vs:bcv});
}
if(inn.bp>B.part.v){
var ia=batIds[inn.bpa],ib=batIds[inn.bpb];
recSet(fk,'part',{v:inn.bp,x:inn.bpw,id:ia,n:nameOf(ia),id2:ib,n2:nameOf(ib),c:bc,vs:wcv});
}
if(inn.runs>B.tt.v)recSet(fk,'tt',{v:inn.runs,x:inn.wk,c:bc,vs:wcv});
if(inn.wk>=10&&inn.runs<B.lt.v)recSet(fk,'lt',{v:inn.runs,x:10,c:bc,vs:wcv});
}
function teamCode(t){
if(!t)return null;
var c=natCode(t.ref);
if(c)return c;
if(t.nation)return t.nation;
var p0=t.players&&t.players[0];
return p0&&W.P[p0.id]?W.P[p0.id].c:null;
}


function logMarks(fm,ii,full){
var marks={},pair=[],pr=0,wk=0,best={v:0,x:0,a:null,b:null};
(fm.log||[]).forEach(function(e){
if(!e||(e.i===undefined?0:e.i)!==ii)return;
var id=e.s;
if(id!==null&&id!==undefined&&(full||id===fm.playerId)&&e.t!=='wide'){
var m=marks[id]||(marks[id]={r:0,b:0,b50:0,b100:0});
m.b++;
if(e.t!=='bye'&&e.t!=='legbye')m.r+=num(e.r,0);
if(!m.b50&&m.r>=50)m.b50=m.b;
if(!m.b100&&m.r>=100)m.b100=m.b;
}
if(!full)return;
if(id!==null&&id!==undefined&&pair.indexOf(id)<0){if(pair.length>=2)pair.shift();pair.push(id);}
pr+=num(e.r,0)+num(e.x,0);
if(e.w){
if(pr>best.v)best={v:pr,x:wk+1,a:pair[0],b:pair[1]||null};
wk++;pr=0;
if(e.out!==null&&e.out!==undefined)pair=pair.filter(function(x){return x!==e.out;});
}
});
if(full&&pr>best.v)best={v:pr,x:wk+1,a:pair[0],b:pair[1]||null};
return{marks:marks,part:best};
}

function recFromFm(fm,fk){
var B=W.rb&&W.rb[fk];
if(!B|| !fm|| !Array.isArray(fm.innings))return;
var full=fm.format!=='TEST'&& !fm.quick;
try{REC_CARD=cardOfFm(fm);}catch(eC){REC_CARD=null;}
fm.innings.forEach(function(inn,ii){
if(!inn)return;
var bs=inn.battingSide||(ii===0?'A':'B'),teams=fm.teams||{};
var bc=teamCode(teams[bs]),wc=teamCode(teams[bs==='A'?'B':'A']),lm=logMarks(fm,ii,full);
var rfA=teams[bs]&&teams[bs].ref,rfB=teams[bs==='A'?'B':'A']&&teams[bs==='A'?'B':'A'].ref;
var dom=fk==='FC'||fk==='T20';
var wcv=dom&& /^(dom|tpl|ofl):/.test(String(rfB))?rfB:wc,bcv=dom&& /^(dom|tpl|ofl):/.test(String(rfA))?rfA:bc;
var idOf=function(row){return row?(row.player?row.player.id:row.id):null;};
var nm=function(id,row){return W.P[id]?nameOf(id):(row&&(row.name||(row.player&&row.player.name)))||'?';};
(inn.batters||[]).forEach(function(b){
var id=idOf(b);
if(id===null||id===undefined|| !(b.balls>0||b.out))return;
var runs=b.runs|0,m=lm.marks[id];
if(runs>B.hs.v)recSet(fk,'hs',{v:runs,x:b.out?0:1,b:b.balls|0,id:id,n:nm(id,b),c:bc,vs:wcv});
if((b.sixes|0)>B.six.v)recSet(fk,'six',{v:b.sixes|0,x:0,id:id,n:nm(id,b),c:bc,vs:wcv});
if(m&&m.b50&&m.b50<B.f50.v)recSet(fk,'f50',{v:m.b50,x:0,id:id,n:nm(id,b),c:bc,vs:wcv});
if(m&&m.b100&&m.b100<B.f100.v)recSet(fk,'f100',{v:m.b100,x:0,id:id,n:nm(id,b),c:bc,vs:wcv});
});
(inn.bowlers||[]).forEach(function(w){
var id=idOf(w),wk=w.wickets|0,r=w.runs|0;
if(id===null||id===undefined|| !(w.balls>0)|| !wk)return;
if(wk>B.bb.v||(wk===B.bb.v&&r<B.bb.x))recSet(fk,'bb',{v:wk,x:r,id:id,n:nm(id,w),c:wc,vs:bcv});
});
var P=lm.part;
if(full&&P.v>B.part.v&&P.a!==null&&P.a!==undefined){
var rowA=null,rowB=null;
(inn.batters||[]).forEach(function(b){if(idOf(b)===P.a)rowA=b;if(idOf(b)===P.b)rowB=b;});
recSet(fk,'part',{v:P.v,x:P.x,id:P.a,n:nm(P.a,rowA),id2:P.b,n2:P.b!==null?nm(P.b,rowB):null,c:bc,vs:wcv});
}
var runsT=inn.runs|0,wkT=inn.wickets|0;
if(runsT>B.tt.v)recSet(fk,'tt',{v:runsT,x:wkT,c:bc,vs:wcv});
if(wkT>=10&&runsT<B.lt.v)recSet(fk,'lt',{v:runsT,x:10,c:bc,vs:wcv});
});
REC_CARD=null;
}


function allBook(format,level){
var senior=level==='international'||level==='domestic'||level==='franchise';
if(!senior)return null;
return format==='TEST'?'FC':format==='T20'?'T20':null;
}
var BOOK_FMT={Test:'Test',TEST:'Test',ODI:'ODI',T20I:'T20I',FC:'FC',T20:'T20'};

function yearOfW(season){return(W&&num(W.y0,0)>1900?W.y0:2026)-1+(num(season,0)|0);}
function recView(fk,k,e,prev){
if(!e)return null;
var you= !!(e.id&&W.P[e.id]&&W.P[e.id].pro)|| !!(e.id2&&W.P[e.id2]&&W.P[e.id2].pro);
var value=k==='bb'?e.v+'/'+e.x:k==='hs'?e.v+(e.x?'*':''):k==='tt'?e.v+(e.x<10?'/'+e.x:''):String(e.v);
var unit=k==='f50'||k==='f100'?(e.v===1?'BALL':'BALLS'):k==='six'?(e.v===1?'SIX':'SIXES'):k==='part'?'RUNS · '+ordinal(e.x).toUpperCase()+' WKT':k==='hs'&&e.b?e.b+(e.b===1?' BALL':' BALLS'):'';
return{key:k,label:REC_LABEL[k],value:value,v:e.v,x:e.x,unit:unit,
holder:{id:e.id||null,name:liveName(e.id,e.n,e.c),code:e.c||null,id2:e.id2||null,name2:liveName(e.id2||null,e.n2,null)||null},
vs:e.vs||null,vsName:e.vs?refName(e.vs):null,year:yearOfW(e.s),season:e.s||0,week:e.w||null,old: !!e.old,you:you,cd:e.cd||null,
ago:e.old&& !(e.s>0)?Math.max(1,num(W.season,1)-num(e.s,0)):0,
prev:prev?{value:k==='bb'?prev.v+'/'+prev.x:String(prev.v),name:liveName(prev.id,prev.n,prev.c),season:prev.s||0,year:yearOfW(prev.s),old: !!prev.old}:null};
}

function recordBook(format){
if(!W)return null;
extrasUp();
var fk=BOOK_FMT[format]||'Test',B=W.rb[fk],P=W.rb.prev||{};
var ev=[];
Object.keys(W.rb.ev||{}).forEach(function(id){

var E=W.rb.ev[id],r=E&&E.r?E.r:null,one=function(e){return e?{v:e.v,name:liveName(e.id,e.n,e.c),code:e.c,season:e.s,id:e.id||null}:null;};
if(r)ev.push({id:id,runs:one(r.er),wkts:one(r.ew)});
});
return{fk:fk,rows:REC_KEYS.map(function(k){return recView(fk,k,B[k],P[fk+'.'+k]);}),events:ev,
log:(W.rb.log||[]).filter(function(x){return x.fk===fk;}).map(function(x){return{season:x.s,week:x.w,key:x.k,text:x.t,you: !!x.you,id:x.id};}),
mark:W.rb.n|0};
}





function OB(){var X=TC.Oddballs;return X&&typeof X.worldOffer==='function'?X:null;}
function oddIn(fk,cands){
if(!W|| !W.rb|| !cands|| !cands.length)return;
var R=isObj(W.rb.odd)?W.rb.odd:(W.rb.odd={});
OB().worldOffer(isObj(R[fk])?R[fk]:(R[fk]={}),cands,{s:W.season},function(id){return id!==null&&id!==undefined&& !!W.P[id];});
}
function oddEngine(fk,res,xiA,xiB,format,meta){
var X=OB();
if(!X)return;
try{
var R=isObj(W.rb.odd)?W.rb.odd:(W.rb.odd={}),B=isObj(R[fk])?R[fk]:(R[fk]={});
oddIn(fk,X.scanEngine({inns:res.inns,winner:res.winner,margin:res.margin,fmt:format},xiA,xiB,null,{A:String((meta&&meta.nameA)||''),B:String((meta&&meta.nameB)||'')},X.gateFor(B)));
}catch(e){}
}
function oddFm(fm,fk){
var X=OB();
if(!X)return;
try{oddIn(fk,X.scanFm(fm));}catch(e){}
}


function oddBook(format){
var X=OB();
if(!W|| !X)return null;
extrasUp();
var fk=BOOK_FMT[format]||'Test',B=isObj(W.rb.odd)&&isObj(W.rb.odd[fk])?W.rb.odd[fk]:{};
var gs=X.worldView(B,function(id,n){return liveName(id,n,null);},yearOfW);
gs.forEach(function(g){g.rows.forEach(function(r){r.list.forEach(function(e){e.you= !!(e.id&&W.P[e.id]&&W.P[e.id].pro);});});});
return{fk:fk,groups:gs};
}

function recordFor(format,key){
if(!W)return null;
extrasUp();
var fk=BOOK_FMT[format]||'Test';
return recView(fk,key,W.rb[fk]&&W.rb[fk][key],(W.rb.prev||{})[fk+'.'+key]);
}

function recordsSince(mark){
if(!W|| !W.rb)return[];
var m=num(mark,0);

return(W.rb.log||[]).filter(function(x){return x.n>m;}).reverse().map(function(x){
return{fk:x.fk,key:x.k,text:x.t,you: !!x.you,id:x.id,season:x.s,ev:x.ev||null,scope:x.ev?'TOURNAMENT RECORD':'WORLD RECORD'};
});
}







function ER(){var E=TC.EventRecords;return E&&typeof E.seed==='function'?E:null;}
function isYouthEv(id){var R=Tn(),d=R&&R.DEFS?R.DEFS[String(id).split(':')[0]]:null;return!!(d&&d.youth);}
var LG_NAME={tpl:'Premier T20 League',ofl:'Passport League',nt20:'T20 Championship',dcup:'T20 Cup',fc:'First-Class Championship',
odc:'One-Day Cup',spl:'Suburban Premier League',ccup:'Suburban T20 Cup'};

function lgDef(base){var c=PD().COMPETITIONS[base];return c&&c.lg&&typeof PD().franchiseLeague==='function'&&PD().franchiseLeague(base)?c:null;}
var LG_SHORT={tpl:'TPL',ofl:'PASSPORT LEAGUE',nt20:'T20 CHAMPIONSHIP',dcup:'T20 CUP',fc:'FIRST-CLASS',odc:'ONE-DAY CUP',spl:'SPL',ccup:'CLUB CUP'};

function bookCodes(){return PD().NATIONS.slice().sort(function(a,b){return b.strength-a.strength;}).map(function(n){return n.code;});}

function evBook(id,meta){
var E=ER();
if(!W|| !E)return null;
if(!isObj(W.rb.ev))W.rb.ev={};
var cur=W.rb.ev[id];
if(E.valid(cur))return cur;
var B=E.seed(id,evSeedOpts(id,meta));


if(isObj(cur)){
[['runs','er'],['wkts','ew']].forEach(function(x){
var o=cur[x[0]];
if(isObj(o)&&typeof o.v==='number')B.r[x[1]]={v:o.v,x:0,id:o.id||null,n:o.n||null,c:o.c||null,vs:null,s:num(o.s,0),ek:num(o.s,0),
y:o.id&&W.P[o.id]&&W.P[o.id].pro?1:0};
});
}
W.rb.ev[id]=B;
W.dirty=true;
return B;
}


function holdersUp(){
BOOKS.forEach(function(fk){
var fresh=seedFmt(fk);
if(!isObj(W.rb[fk])){W.rb[fk]=fresh;return;}
REC_KEYS.forEach(function(k){var e=W.rb[fk][k];if(!isObj(e)||(e.old&& !(num(e.s,0)>0)))W.rb[fk][k]=fresh[k];});
});
var E=ER();
if(E&&isObj(W.rb.ev))Object.keys(W.rb.ev).forEach(function(id){
var B=W.rb.ev[id];
if(E.valid(B))E.reseed(B,E.seed(id,evSeedOpts(id,null)));
});
W.rb.hv=5;
W.dirty=true;
}

function leagueSides(base,nat){
var out=[],D=PD();
if(base==='tpl')D.FRANCHISES.forEach(function(f){out.push('tpl:'+f.id);});
else if(base==='ofl')(D.OVERSEAS||[]).forEach(function(f){if(f&&f.id)out.push('ofl:'+f.id);});
else if(lgDef(base))D.franchiseLeague(base).sides.forEach(function(s){out.push(s.ref);});
else if(base==='spl'||base==='ccup')(D.CLUBS||[]).forEach(function(c){if(c&&c.id)out.push('club:'+c.id);});
else{var n=nat?D.nation(nat):null;if(n)n.provinces.forEach(function(pv){out.push('dom:'+pv.id);});}
return out;
}


function evSeedOpts(id,meta){
var base=String(id).split(':')[0],R=Tn(),d=R&&R.DEFS&&R.DEFS[base]?R.DEFS[base]:null,m=meta||d||{};
var fmt=m.format||(d?d.format:'T20'),lg= !d;
var fk=fmt==='TEST'?'Test':fmt==='ODI'?'ODI':'T20I',FB=W.rb[fk]||{};
var nat=String(id).split(':')[1],nm=(lg?null:m.name)||(d?d.name:null)||m.name||((nat?natName(nat)+' ':'')+(LG_NAME[base]||(lgDef(base)?lgDef(base).name:null)||base));

var LN=(base==='spl'||base==='ccup')&&typeof PD().leagueNames==='function'?PD().leagueNames(nat||W.nation,isW()?'f':'m'):null;
if(LN&&lg)nm=base==='spl'?LN.league:LN.cup;
var cap=lg?null:{hs:FB.hs?FB.hs.v:0,bb:FB.bb?[FB.bb.v,FB.bb.x]:null,tt:FB.tt?FB.tt.v:0,f100:FB.f100?FB.f100.v:0};
var byName=null;
return{name:nm,short:d?d.short:LN&&base==='spl'?LN.short:LG_SHORT[base]||(lgDef(base)?lgDef(base).short:null)||null,format:fmt,league:lg,every:d?d.every:1,games:m.games,women:isW(),
codes:nat&&lg?[nat]:bookCodes(),cap:cap,seed:W.seed,y0:W.y0,sides:lg?leagueSides(base,nat):null,
nameFn:function(c,salt){return bookName(c,'ev:'+salt);},
realId:function(n){if(!byName){byName={};realList().forEach(function(rp){byName[rp.name]=rp.id;});}return byName[n]&&W.P[byName[n]]?byName[n]:null;}};
}

function evBooksUp(){
var R=Tn();
if(!R|| !R.DEFS|| !ER())return;
Object.keys(R.DEFS).forEach(function(id){
if(R.DEFS[id].youth||(id==='tcfinal'&&isW()))return;
evBook(id,R.DEFS[id]);
});
}
function isPro(id){return!!(id&&W&&W.P[id]&&W.P[id].pro);}
function isKeeper(id){return!!(id&&W&&W.P[id]&&W.P[id].k);}
function teamOfId(id){return id&&W&&W.P[id]&&W.P[id].t?W.P[id].t:null;}
function flagOfId(id,code){return id&&W&&W.P[id]&&W.P[id].c?W.P[id].c:code;}

function refName(c){
if(c&&String(c).indexOf(':')>0&&TC.Pro&&typeof TC.Pro.teamInfo==='function'){try{var t=TC.Pro.teamInfo(String(c));if(t&&t.name)return t.name;}catch(e){}}
return natName(c);
}
function evCtx(T,r){
var tally=[];
Object.keys((T&&T.ps)||{}).forEach(function(id){
var x=T.ps[id];

if(Array.isArray(x))tally.push({id:id,n:W.P[id]?nameOf(id):x[1],c:x[0],r:x[5]|0,w:x[13]|0,x6:x[10]|0,ct:isKeeper(id)?0:x[18]|0});
});
return{s:T?num(T.season,W.season):W.season,ek:T?num(T.season,W.season):W.season,tally:tally,you:isPro,natName:natName,
keeper:isKeeper,dif:r&&r.mine&&r.dif?r.dif:null};
}

function evFalls(id,falls){
(falls||[]).forEach(function(f){
var R=W.rb;
R.n=(R.n|0)+1;
R.log.unshift({n:R.n,fk:'ev',ev:id,k:f.k,s:num(f.e&&f.e.s,W.season),w:Math.max(1,W.week||1),t:f.text,id:f.id||null,you:f.y?1:0});
if(R.log.length>REC_LOG)R.log.length=REC_LOG;
pushNews({k:'record',text:f.text,ids:f.id&&W.P[f.id]?[f.id]:[]});
});
if(falls&&falls.length)W.dirty=true;
return falls||[];
}

function evRecord(T,f,r){
var E=ER();
if(!W|| !E|| !T|| !r|| !T.id||isYouthEv(T.id)|| !isObj(W.rb))return;
if(!(r.lines&&r.lines.length)&& !(r.scores&&r.scores.length))return;
var B=evBook(T.id,T);
if(B)evFalls(T.id,E.match(B,evCtx(T,r),r));
}


function leagueRecord(id,meta,res,o){
var E=ER();
if(!W|| !E|| !id|| !res)return[];
extrasUp();
o=o||{};
var B=evBook(String(id),meta||{});
if(!B)return[];
return evFalls(String(id),E.match(B,{s:num(o.season,W.season),ek:num(o.season,W.season),you:isPro,natName:refName,flag:flagOfId,keeper:isKeeper,teamOf:teamOfId,
dif:o.mine&&o.dif?o.dif:null},res));
}

function eventBook(id,meta){
if(!W|| !ER())return null;
extrasUp();
var B=W.rb.ev&&ER().valid(W.rb.ev[id])?W.rb.ev[id]:meta?evBook(id,meta):null;
return B?ER().view(B,{season:W.season,y0:W.y0,nameOf:liveName,you:isPro,natName:refName}):null;
}

function eventBooks(format,league){
if(!W|| !ER())return[];
extrasUp();

if(league===undefined&&(format==='FC'||format==='T20'))league=true;
if(league===undefined&&(format==='Test'||format==='T20I'))league=false;
var f=format==='T20I'||format==='T20'?'T20':format==='Test'||format==='FC'?'TEST':format||null,R=Tn(),order=R?R.ORDER||[]:[];
var ids=Object.keys(W.rb.ev||{}).filter(function(id){var B=W.rb.ev[id];return ER().valid(B)&&(!f||B.f===f)&&(league===undefined||league===null|| !!B.lg=== !!league);});
ids.sort(function(a,b){var A=order.indexOf(a),Bi=order.indexOf(b);A=A<0?99:A;Bi=Bi<0?99:Bi;return A-Bi||(a<b? -1:1);});
return ids.map(function(id){return eventBook(id);}).filter(Boolean);
}

function eventBookRaw(id,meta){if(!W|| !ER())return null;extrasUp();return evBook(id,meta);}

function hookTn(){var T=TC.Tourney;if(T&&typeof T.onRecord==='function')T.onRecord(evRecord);}
hookTn();


function Tn(){var T=TC.Tourney;if(T&&typeof T.create==='function'){hookTn();return T;}return null;}

function linesOf(res,xa,xb){
var out=[];
res.inns.forEach(function(inn){
var bat=inn.ids?inn.ids.bat:inn.bs==='A'?xa:xb,bowl=inn.ids?inn.ids.bowl:inn.bs==='A'?xb:xa,i;
for(i=0;i<bat.length;i++){
if(!inn.batted[i])continue;
var id=bat[i],r=W.P[id];

out.push([id,nameOf(id),r?r.c:'',inn.r[i],inn.b[i],inn.out[i],inn.f4[i],inn.f6[i],0,0,0,0,1,inn.b100?inn.b100[i]|0:0]);
}
for(i=0;i<bowl.length;i++){
if(!inn.wb[i]&& !inn.ct[i])continue;
var bid=bowl[i],br=W.P[bid];
out.push([bid,nameOf(bid),br?br.c:'',0,0,0,0,0,inn.ww[i],inn.wb[i],inn.wr[i],inn.ct[i],0]);
}
});
return out;
}
function scoresOf(res,a,b){
return res.inns.map(function(inn){return{side:inn.bs==='A'?a:b,runs:inn.runs,wk:inn.wk,balls:inn.balls};});
}

function eventDone(T){
var Tr=Tn();
if(!W|| !Tr|| !T|| !T.done)return null;
extrasUp();
var key=T.id+':'+T.season;
for(var i=0;i<W.hist.length;i++)if(W.hist[i].id+':'+W.hist[i].season===key)return W.hist[i];
var s=Tr.summary(T);
W.hist.unshift(s);
if(W.hist.length>HIST_MAX)W.hist.length=HIST_MAX;


if(!isYouthEv(T.id)&&ER())evFalls(T.id,ER().tallyCheck(evBook(T.id,T),evCtx(T,null)));
var titles=0;
W.hist.forEach(function(h){if(h.id===T.id&&h.champion===s.champion)titles++;});
var champ=natName(s.champion),ru=natName(s.runnerUp),nth=titles>1?' for the '+ordinal(titles)+' time':'';
var line=T.id==='tcfinal'?champ+' are the Test champions'+nth+': '+(s.final||'they beat '+ru+' in the final')+'.'
:champ+' win the '+T.name+nth+', beating '+ru+' in the final'+(s.pot?'. Player of the Tournament: '+s.pot.name+' ('+s.pot.line+').':'.');
pushNews({k:'event',text:line,ids:s.pot&&s.pot.id?[s.pot.id]:[]});
W.dirty=true;
return s;
}


function evCreate(d,season){
var Tr=Tn();
if(!Tr)return null;
var w=WEEKS[d.window]||WEEKS.wc,q=null;
if(d.id==='tcfinal'){
var tc=testChampionship();
if(!tc|| !tc.finalists||tc.finalists.length<2)return null;
q={teams:['nat:'+tc.finalists[0],'nat:'+tc.finalists[1]],host:null};
tcDrawn(q.teams);
}else{

var fl=d.fill&&typeof Tr.fillFor==='function'?Tr.fillFor(d,W.hist,season):null;
q=Tr.qualify(d,teamRankings(d.format).map(function(r){return r.code;}),season,fl);
}
if(!q)return null;
return Tr.create(d.id,{season:season,teams:q.teams,host:q.host,seed:hash(W.seed+':ev:'+d.id+':'+season),weeks:w});
}

function evTick(wk){
var Tr=Tn();
if(!Tr|| !W.ev)return 0;
var played=0;
Object.keys(W.ev).forEach(function(id){
var T=W.ev[id];
if(T===0){
var d=Tr.def(id),w=WEEKS[d.window]||WEEKS.wc;
if(wk<w[0])return;
T=W.ev[id]=evCreate(d,W.season)||null;
}
if(!T||T.done)return;
for(var guard=0;guard<80;guard++){
var list=Tr.ready(T,wk);
if(!list.length)break;
var f=list[0];
var hh=T.host?'nat:'+T.host:null;

if(f.g&&W.cal&&W.cal.t2&&TC.Comp&&TC.Comp.washout(rngFor(W.seed+':rain:'+T.id+':'+T.season+':'+f.k),{host:T.host,week:f.w,format:T.format})){
Tr.record(T,f.k,{winner:null,nr:true,scores:[],lines:[],text:'No result: rain'});
continue;
}
var r=play(f.a,f.b,T.format,'international',W.season+':ev:'+T.id+':'+f.k,5,T.id,{noTC:T.id==='tcfinal',home:hh&&f.a===hh?'A':hh&&f.b===hh?'B':null});

if(!r|| !r.inns){Tr.record(T,f.k,{winner:null,nr: !!f.g,scores:[],lines:[],text:f.g?'No result':'Abandoned'});continue;}
var winner=r.winner==='A'?f.a:r.winner==='B'?f.b:null;
Tr.record(T,f.k,{winner:winner,tied: !!r.tied,so: !!r.so,scores:scoresOf(r,f.a,f.b),lines:linesOf(r,r.xa,r.xb),text:r.text});
played++;
}
if(T.done)eventDone(T);
});
return played;
}

function events(){
var Tr=Tn();
if(!W)return{live:[],history:[]};
extrasUp();
var live=[];
if(Tr)Object.keys(W.ev).forEach(function(id){if(W.ev[id])live.push(Tr.view(W.ev[id]));});
var hist=clone(W.hist);
hist.forEach(function(h){if(h&&h.pot&&h.pot.id)h.pot.name=liveName(h.pot.id,h.pot.name);});
return{live:live,history:hist};
}


var LIST_ROLE={batter:['batter'],bowler:['pace','spin'],pace:['pace'],spin:['spin'],allrounder:['allrounder_pace','allrounder_spin']};
function list(o){
o=o||{};
if(!W)return{total:0,rows:[]};
var q=String(o.q||'').trim().toLowerCase(),status=o.status||'active',fk=STAT_IN[o.format]||'T20I',rows=[];
var roles=o.role&&o.role!=='keeper'?LIST_ROLE[o.role]||[o.role]:null;
for(var id in W.P){
var r=W.P[id];
if(status==='active'&&r.x)continue;
if(status==='retired'&& !r.x)continue;
if(isTrial(r.t))continue;
if(o.nation&&r.c!==o.nation)continue;
if(roles&&roles.indexOf(r.r)<0)continue;
if(o.role==='keeper'&& !r.k)continue;
if(o.ageMin!==undefined&&r.a<o.ageMin)continue;
if(o.ageMax!==undefined&&r.a>o.ageMax)continue;
if(!r.q)continue;
var ovr=Math.round(worth(r));
if(o.ovrMin!==undefined&&ovr<o.ovrMin)continue;
if(q){var nm=(r.rl||edOf(id)?nameOf(id):r.n||'').toLowerCase();if(nm.indexOf(q)<0)continue;}
rows.push({id:id,r:r,ovr:ovr});
}
var sort=o.sort||'ovr',val={};
if(sort==='runs'||sort==='wkts')rows.forEach(function(x){var t=totalOf(x.id,fk);val[x.id]=sort==='runs'?t.runs:t.wkts;});
rows.sort(function(a,b){
if(sort==='age')return a.r.a-b.r.a||b.ovr-a.ovr;
if(sort==='name'){var na=(a.r.rl||edOf(a.id)?nameOf(a.id):a.r.n)||'',nb=(b.r.rl||edOf(b.id)?nameOf(b.id):b.r.n)||'';return na<nb? -1:na>nb?1:0;}
if(sort==='potential')return(b.r.p|0)-(a.r.p|0)||b.ovr-a.ovr;
if(sort==='form')return b.r.f-a.r.f||b.ovr-a.ovr;
if(sort==='runs'||sort==='wkts')return val[b.id]-val[a.id]||b.ovr-a.ovr;
return b.ovr-a.ovr||(a.id<b.id? -1:1);
});
var off=Math.max(0,num(o.offset,0)),lim=Math.max(1,num(o.limit,50));
return{total:rows.length,rows:rows.slice(off,off+lim).map(function(x){
var r=x.r,v=r.rl?realView(x.id):null,caps=0,ed=edOf(x.id);
['Test','ODI','T20I'].forEach(function(f){caps+=totalOf(x.id,f).m;});
return{id:x.id,name:ed&&ed.n?ed.n:v?v.name:r.n,short:ed&&ed.n?ed.s||ed.n:v?v.short:r.s,nation:r.c,role:r.r,style:r.y,age:r.a,ovr:x.ovr,potential:r.p||null,
form:r.f,team:r.t||null,teamName:r.t?refInfo(r.t).name:null,real: !!r.rl,star: !!(v?v.star:r.st),you: !!r.pro,keeper: !!r.k,
caps:caps,status:r.x?'retired':'active',bat:r.h?r.h.charAt(0):'R',value:val[x.id]!==undefined?val[x.id]:null};
})};
}




function names(){
if(!W)return{total:0,rows:[]};
var rows=[];
for(var id in W.P){
var r=W.P[id];
if(isTrial(r.t))continue;
if(!r.q)continue;
var ed=edOf(id),v=r.rl?realView(id):null;

var key=(r.rl||ed?(ed&&ed.n?ed.n:r.rl?(v?v.name:id):r.n):r.n)||'';
rows.push({k:key,row:{id:id,name:ed&&ed.n?ed.n:v?v.name:r.n,short:ed&&ed.n?ed.s||ed.n:v?v.short:r.s}});
}
rows.sort(function(a,b){return a.k<b.k? -1:a.k>b.k?1:0;});
return{total:rows.length,rows:rows.map(function(x){return x.row;})};
}
var CMP=[['m','MATCHES',1],['runs','RUNS',1],['avg','AVERAGE',1],['sr','STRIKE RATE',1],['hundreds','100S',1],['fifties','50S',1],['hs','HIGHEST',1],
['sixes','SIXES',1],['wkts','WICKETS',1],['bAvg','BOWLING AVERAGE',-1],['econ','ECONOMY',-1],['best','BEST',1],['catches','CATCHES',1]];

function compare(a,b,format){
if(!W|| !W.P[a]|| !W.P[b])return null;
var fk=STAT_IN[format]||'T20I',A=stats(a,fk),B=stats(b,fk);
var edges=CMP.map(function(c){
var x=A?A[c[0]]:null,y=B?B[c[0]]:null,bt=null;
if(c[0]==='best'){
var bx=A&&A.bestW>=0&&A.wkts?A.bestW*1000-A.bestR:null,by=B&&B.bestW>=0&&B.wkts?B.bestW*1000-B.bestR:null;
bt=bx!==null&&by!==null?(bx>by?'a':by>bx?'b':null):bx!==null?'a':by!==null?'b':null;
}else if(typeof x==='number'&&typeof y==='number'&&x!==y)bt=(x>y)===(c[2]>0)?'a':'b';
else if(typeof x==='number'&&y===null&&x>0)bt=c[2]>0?'a':null;
else if(typeof y==='number'&&x===null&&y>0)bt=c[2]>0?'b':null;
return{key:c[0],label:c[1],a:x===undefined?null:x,b:y===undefined?null:y,better:bt};
});
return{format:fk,a:{player:player(a),stats:A},b:{player:player(b),stats:B},edges:edges};
}


function recordMatch(fm,meta){
if(!W|| !fm|| !fm.innings)return 0;
meta=meta||{};
var format=fm.format==='TEST'?'TEST':fm.format,level=meta.level||fm.level||'domestic',fk=statKey(format,level);
var intl=level==='international',n=0;


var sideName=function(s){
var t=fm.teams&&fm.teams[s],ref=(s==='A'?meta.a:meta.b)||(t&&t.ref),nm=t&&t.name;
if(!nm&&ref){try{nm=refInfo(ref).name;}catch(eN){nm='';}}
return nm||'';
};
var onSideA=function(id){return!!((fm.teams&&fm.teams.A&&fm.teams.A.players)||[]).some(function(pl){return pl&&pl.id===id;});};
var ctx={perf:{},batPts:{},batN:{},bowlPts:{},news:[],intl:intl,parEcon:format==='TEST'?3.2:format==='ODI'?5.4:8,
teamName:function(id){return sideName(onSideA(id)?'A':'B');},oppName:function(id){return sideName(onSideA(id)?'B':'A');}};
var known=function(id){return id!==undefined&&id!==null&& !!W.P[id];};
var played={};
fm.innings.forEach(function(inn){
if(!inn)return;
(inn.batters||[]).forEach(function(b,i){
var id=b.player?b.player.id:b.id;
if(!known(id))return;
var came=b.balls>0|| !!b.out||(typeof inn.nextBatIdx==='number'&&i<inn.nextBatIdx);
played[id]=1;
if(!came)return;
touch(id);
var rec=W.P[id],L=rec.S[fk]||(rec.S[fk]=newLine()),runs=b.runs|0,notOut= !b.out;
var before=intl?totalOf(id,fk):null;
L[IN]++;if(notOut)L[NO]++;
L[RU]+=runs;L[BA]+=b.balls|0;L[F4]+=b.fours|0;L[F6]+=b.sixes|0;
if(runs>L[HS]||(runs===L[HS]&&notOut)){L[HS]=runs;L[HSN]=notOut?1:0;}
if(runs>=100)L[C100]++;else if(runs>=50)L[C50]++;
ctx.perf[id]=(ctx.perf[id]||0)+runScore(runs,fk);
if(intl){ctx.batPts[id]=(ctx.batPts[id]||0)+runScore(runs,fk);ctx.batN[id]=(ctx.batN[id]||0)+1;}
if(intl&&runs>=100&& !rec.pro)milestoneHundred(id,rec,runs,fk,before,ctx);
if(b.out&&b.out.fielderId!==undefined&&known(b.out.fielderId)&&(b.out.how==='caught'||b.out.how==='caught_behind')){
touch(b.out.fielderId);
var fr=W.P[b.out.fielderId],FL=fr.S[fk]||(fr.S[fk]=newLine());
FL[CT]++;
}
});
(inn.bowlers||[]).forEach(function(w){
var id=w.player?w.player.id:w.id;
if(!known(id)|| !(w.balls||w.runs))return;
played[id]=1;
touch(id);
var rec=W.P[id],B=rec.S[fk]||(rec.S[fk]=newLine()),wk=w.wickets|0,r=w.runs|0;
B[BB]+=w.balls|0;B[BR]+=r;B[WK]+=wk;
if(wk>B[BW]||(wk===B[BW]&&r<B[BWR])){B[BW]=wk;B[BWR]=r;}
if(wk>=5)B[W5]++;
ctx.perf[id]=(ctx.perf[id]||0)+wk*14;
if(intl&&bowls(rec.r))ctx.bowlPts[id]=(ctx.bowlPts[id]===undefined?26:ctx.bowlPts[id])+wk*(format==='TEST'?9:14);
});
});
['A','B'].forEach(function(s){((fm.teams&&fm.teams[s]&&fm.teams[s].players)||[]).forEach(function(p){if(known(p.id))played[p.id]=1;});});
var ids=Object.keys(played);
ids.forEach(function(id){
if(ctx.batPts[id]!==undefined)ctx.batPts[id]=clamp(ctx.batPts[id]/(ctx.batN[id]||1),0,100);
if(ctx.bowlPts[id]!==undefined)ctx.bowlPts[id]=clamp(ctx.bowlPts[id],0,100);
});

var ra=meta.a||(fm.teams&&fm.teams.A&&fm.teams.A.ref),rb=meta.b||(fm.teams&&fm.teams.B&&fm.teams.B.ref);


var onA={};
((fm.teams&&fm.teams.A&&fm.teams.A.players)||[]).forEach(function(pl){if(pl&&pl.id!==undefined)onA[pl.id]=1;});
var stOf=function(ref){return ref&& /^(nat|natA|dom|tpl|club):/.test(String(ref))?num(refInfo(ref).strength,0.6):0.6;};
bookPlayers(ids.filter(function(id){return onA[id];}),fk,ctx,stOf(rb));
bookPlayers(ids.filter(function(id){return!onA[id];}),fk,ctx,stOf(ra));


var nr= !!(fm.result&&(fm.result.noResult||fm.result.abandoned));
if(intl&&format==='TEST'&& /^nat:/.test(String(ra))&& /^nat:/.test(String(rb))&&fm.result&& !meta.noTC&& !nr){
wtcBook(ra,rb,fm.result.winner==='A'||fm.result.winner==='B'?fm.result.winner:null,!!fm.result.drawn);
}

if(intl&&fm.result){

var hside=meta.home&&meta.home===ra?'A':meta.home&&meta.home===rb?'B':null;
if(!nr)eloBook(format,ra,rb,fm.result.winner==='A'||fm.result.winner==='B'?fm.result.winner:null,hside);
if(W.rb&&W.rb[fk]){recFromFm(fm,fk);oddFm(fm,fk);}
}
var bk2=fm.result?allBook(format,level):null;
if(bk2&&W.rb&&W.rb[bk2]){recFromFm(fm,bk2);oddFm(fm,bk2);}
n=ids.length;
W.played++;
publish(ctx.news,2);
return n;
}




var PRIM=null;

function primMask(role){
if(!PRIM){
PRIM={};
var B=PD().BAT_KEYS,Wk=PD().BOWL_KEYS;
['batter','pace','spin','allrounder_pace','allrounder_spin'].forEach(function(ro){
PRIM[ro]=keys().map(function(k){return ro==='batter'?B.indexOf(k)>=0||k==='catching':ro==='pace'||ro==='spin'?Wk.indexOf(k)>=0:true;});
});
}
return PRIM[role]||PRIM.batter;
}

function develop(r,rng,K){
var o=worth(r),pot=num(r.p,o),d;
if(r.a<=DEV.youngTo)d=Math.max(0,pot-o)*(DEV.rate+DEV.games*clamp((r.g|0)/12,0,1)+DEV.form*clamp((r.f-50)/30,-1,1));
else if(r.a<=DEV.peakTo)d=(pot-o)*DEV.peakRate;
else d= -(DEV.decline[0]+DEV.decline[1]*(r.a-DEV.peakTo-1));
var pm=primMask(r.r);
for(var i=0;i<r.q.length;i++){
var di=(pm[i]?d:d*0.4)+rng.normal(0,DEV.noise);
if(d<0&&(i===K.pace||i===K.power||i===K.stamina))di+=d*0.5;
r.q[i]=Math.round(clamp(r.q[i]+di,10,99));
}
var o2=worth(r);
r.pk=Math.round(Math.max(num(r.pk,0),o2));
return o2-o;
}

function mentorUp(r){
var o=worth(r),d=clamp(MENTOR.gap*Math.max(0,num(r.p,o)-o),MENTOR.min,MENTOR.max),pm=primMask(r.r);
for(var i=0;i<r.q.length;i++)r.q[i]=Math.round(clamp(r.q[i]+(pm[i]?d:d*0.4),10,99));
var o2=worth(r);
r.p=Math.max(num(r.p,0),Math.round(o2));
r.pk=Math.round(Math.max(num(r.pk,0),o2));
}
function retireChance(r,drop){
var p=RETIRE[RETIRE.length-1][1];
for(var i=0;i<RETIRE.length;i++)if(r.a<=RETIRE[i][0]){p=RETIRE[i][1];break;}
if(r.a>=30&&(r.g|0)<3)p*=2;
if(drop<= -2)p*=1.4;
p*=r.f<35?1.3:r.f>70?0.7:1;
if(r.st)p*=0.75;
return Math.min(0.95,p);
}
function intlCaps(id){var c=0;['Test','ODI','T20I'].forEach(function(f){c+=totalOf(id,f).m;});return c;}
function dropFrom(ref,id){if(ref&&W.teams[ref])W.teams[ref]=W.teams[ref].filter(function(x){return x!==id;});}

function leaveTeam(id){var r=W.P[id];if(!r)return;dropFrom(r.t,id);if(r.fr){dropFrom(r.fr,id);delete r.fr;}}
function joinTeam(id,ref){
var r=W.P[id];
dropFrom(r.t,id);
if(!ref)return;
(W.teams[ref]||(W.teams[ref]=[])).push(id);
r.t=ref;
}


function leastTeam(refs,id){
var best=null,bn=Infinity,sk=id&&W.P[id]?surOf(id):'';
refs.forEach(function(ref){
var ids=(W.teams[ref]||[]).filter(active),k=ids.length;
if(sk)for(var i=0;i<ids.length;i++)if(ids[i]!==id&&surOf(ids[i])===sk){k+=1.5;break;}
if(k<bn){bn=k;best=ref;}
});
return best;
}
function provinceFor(code,id){var n=PD().nation(code);return n&&n.provinces.length?leastTeam(n.provinces.map(function(pv){return'dom:'+pv.id;}),id):null;}
function teamWord(ref){return ref?refInfo(ref).name:'';}

function makeRegen(id,rng,season){
var r=W.P[id];
if(!r||r.pro|| !r.q|| !r.c|| !PD().nation(r.c))return null;
var age=REGEN.age[0]+Math.floor(rng()*(REGEN.age[1]-REGEN.age[0]+1));
var peak=Math.max(num(r.pk,0),worth(r)),p=Math.round(clamp(peak+rng.normal(0,REGEN.spread),25,99));
var rec=genPlayer(r.c,r.r,Math.max(20,p-REGEN.gap[age-REGEN.age[0]]),age,rng,
{debut:true,regen:true,style:r.y,hands:r.h,keeper: !!r.k,season:season});
rec.p=Math.max(p,Math.round(worth(rec)));
rec.pk=Math.round(worth(rec));
rec.rg=id;
rec.lv=[0,0,0,0];
var nid=nextId();
W.P[nid]=rec;
touch(nid);

var ref=r.c===W.nation&&worth(rec)<PD().LEVELS.domestic.mean-4&&PD().CLUBS.length
?leastTeam(PD().CLUBS.map(function(c){return'club:'+c.id;}),nid):provinceFor(r.c,nid);
joinTeam(nid,ref);
if(ref)fitName(nid,ref,{debut:true,regen:true});
if(ref&&ref.indexOf('dom:')===0)rec.lv[0]=season;
return nid;
}

function clubToDomestic(season){
var min=PD().LEVELS.domestic.mean-2,up=[];
PD().CLUBS.forEach(function(c){
(W.teams['club:'+c.id]||[]).forEach(function(id){var r=W.P[id];if(active(id)&&r.a<=30&&worth(r)>=min)up.push(id);});
});
up.sort(function(a,b){return selScore(b)-selScore(a)||(a<b? -1:1);});
up.slice(0,4).forEach(function(id){
var r=W.P[id],from=teamWord(r.t);
joinTeam(id,provinceFor(r.c,id));
if(r.lv&& !r.lv[0])r.lv[0]=season;
if(r.rg||num(r.p,0)>=72)pushNews({k:'debut',key:'promoted',v:{player:nameOf(id),age:r.a,team:teamWord(r.t),from:from},ids:[id]});
});
}



function franchiseDraft(season){
var score=function(id){var r=W.P[id];return selScore(id)+(r.a<=23?1:0)-(r.a>=33?2:0);};
var pool=[];
Object.keys(W.teams).forEach(function(ref){
if(ref.indexOf('dom:')!==0)return;
W.teams[ref].forEach(function(id){var r=W.P[id];if(active(id)&&(!r.rl||r.dm)&& !r.fr&&r.a<=33)pool.push(id);});
});
pool.sort(function(a,b){return score(b)-score(a)||(a<b? -1:1);});
PD().FRANCHISES.forEach(function(f){
var ref='tpl:'+f.id;
for(var s=0;s<2&&pool.length;s++){
var weak=null,ws=Infinity;
(W.teams[ref]||[]).forEach(function(id){if(!active(id))return;var v=score(id);if(v<ws){ws=v;weak=id;}});
if(!weak||score(pool[0])<ws+2)break;


var have={},at=0;
(W.teams[ref]||[]).forEach(function(x){if(x!==weak&&active(x))have[surOf(x)]=1;});
for(var pi=0;pi<pool.length&&score(pool[pi])>=ws+2;pi++)if(!have[surOf(pool[pi])]){at=pi;break;}
var id=pool.splice(at,1)[0],r=W.P[id],wr=W.P[weak];
if(wr.fr===ref){dropFrom(ref,weak);delete wr.fr;}else joinTeam(weak,provinceFor(wr.c,weak));
(W.teams[ref]||(W.teams[ref]=[])).push(id);
r.fr=ref;
if(r.lv&& !r.lv[1])r.lv[1]=season;
if(r.rg||(r.a<=23&&num(r.p,0)>=74))pushNews({k:'debut',key:'signing',v:{player:nameOf(id),age:r.a,team:f.name,from:teamWord(r.t)},ids:[id]});
}
});
}


function selectors(season){drain(selectorsG(season));}

function*selectorsG(season){
var codes=PD().NATION_CODES;
for(var ci=0;ci<codes.length;ci++){
if(ci)yield ci;
selectNation(codes[ci],season);
}
}
function selectNation(code,season){
(function(){
var N=W.nat[code];
if(!N)return;
N.pool.forEach(function(id){if(active(id)&&intlDone(W.P[id]))homeFor(id);});
N.pool=N.pool.filter(function(id){return active(id)&& !intlDone(W.P[id]);});
if(N.pool.length<18)promote(code,18-N.pool.length,true,season);
for(var s=0;s<2;s++){
var c=candidates(code,1)[0];
if(!c)break;
var weak=null,ws=Infinity;
N.pool.forEach(function(id){var v=selScore(id)+(W.P[id].st?4:0);if(v<ws){ws=v;weak=id;}});
if(!weak||selScore(c)<ws+3)break;
N.pool.splice(N.pool.indexOf(weak),1);
var wr=W.P[weak];
if(!isAcad(wr.t)&&(!wr.t|| !W.teams[wr.t]||W.teams[wr.t].indexOf(weak)<0))joinTeam(weak,provinceFor(code,weak));
if(wr.rl||wr.st)pushNews({k:'selection',key:'dropped',v:{player:nameOf(weak),nation:PD().nation(code).name},ids:[weak]});
addToPool(code,c,true,season);
}
['T20','ODI','TEST'].forEach(function(f){N.xi[f]=selectXI(code,f);});
})();
}

function talentRoll(season){
if(W.dom)return null;
var g=rngFor(W.seed+':gt:'+season),gap=season-(W.gtl|0);
if(gap<GT.every[0]||(gap<GT.every[1]&&g()<0.5))return null;
var best=null,bk= -1;
for(var id in W.P){
var r=W.P[id];
if(r.x||r.pro||r.rl||r.gt|| !r.q||r.a<GT.age[0]||r.a>GT.age[1]||isAcad(r.t))continue;
var k=num(r.p,0)+(hash(id+':gt:'+season)%100)/1000;
if(k>bk){bk=k;best=id;}
}
if(!best)return null;
var t=W.P[best];
t.gt=1;t.w=1;
t.p=Math.max(num(t.p,0),GT.pot[0]+Math.floor(g()*(GT.pot[1]-GT.pot[0]+1)));
W.gtl=season;
pushNews({k:'scout',key:'scout',v:{player:nameOf(best),age:t.a,role:roleWord(t.r),arole:aRole(t.r),team:teamWord(t.t),like:null,
hint:'A generational talent: the scouts have not seen one like this in years.'},ids:[best]});
return best;
}

function scout(){
var c=[];
for(var id in W.P){
var r=W.P[id];
if(r.x||r.pro||r.rl||r.w||r.a>21||num(r.p,0)<76||isAcad(r.t))continue;
var N=W.nat[r.c];
if(N&&N.pool.indexOf(id)>=0)continue;
c.push(id);
}
var key=function(id){var r=W.P[id];return r.p+(r.rg?2:0)+0.05*r.f;};
c.sort(function(a,b){return key(b)-key(a)||(a<b? -1:1);});
c.slice(0,2).forEach(function(id){
var r=W.P[id],o=r.rg&&W.P[r.rg],like=o&&(o.rl||o.st||intlCaps(r.rg)>=50)?nameOf(r.rg):null;
r.w=1;
pushNews({k:'scout',key:like?'scout_like':'scout',v:{player:nameOf(id),age:r.a,role:roleWord(r.r),arole:aRole(r.r),team:teamWord(r.t),like:like,hint:hintOf(id)},ids:[id]});
});
}



function acadRoll(id,r,season,K,last){
if(isTrial(r.t)){r.x=1;r.xs=last;acOut(id);return;}
var rng=rngFor(W.seed+':acad:'+season+':'+id);
r.a++;
var drop=develop(r,rng,K);
if(rng()<retireChance(r,drop)){r.x=1;r.xs=last;acOut(id);}
}
function formatList(fs){return fs.length>1?fs.slice(0,-1).join(', ')+' and '+fs[fs.length-1]:fs[0]||'';}
function rollSeason(season,o){drain(rollSeasonG(season,o));}
function*rollSeasonG(season,o){
if((W.qfr|0)<QF_REV)realQuits();
if(seasonEnd())yield 0;
var rng=rngFor(W.seed+':roll:'+season),K=rk(),retired=[],quits=[],last=season-1;
var gk=season-num(W.bornAt,1)-1,grace=gk>=0&&gk<GRACE.length?GRACE[gk]:1;

var ids=Object.keys(W.P);
for(var ix=0;ix<ids.length;ix++){
if(ix&&ix%ROLL_STEP===0)yield ix;
var id=ids[ix];
var r=W.P[id];
if(r.x||r.pro|| !r.q)continue;
if(isAcad(r.t)){touch(id);acadRoll(id,r,season,K,last);continue;}
touch(id);
r.a++;
var drop=develop(r,rng,K);
if(W.mt&&W.mt[id]!==undefined&&W.mt[id]>=season)mentorUp(r);

if(r.st||r.rl||r.a>=QUIT[0][1]){
var caps=r.a>=QUIT[0][1]?intlCaps(id):0;
if(caps>=30||(r.st&&caps)){
for(var q=0;q<QUIT.length;q++){
var Q=QUIT[q];
if((r.qf|0)&Q[3])continue;
if(r.a>Q[1]&&rng()<Q[2]*(r.a-Q[1])*(r.rl?grace:1)){r.qf=(r.qf|0)|Q[3];if(totalOf(id,Q[0]).m)quits.push([id,Q[0]]);}
break;
}
}
}



if(r.st&& !((r.qf|0)&4)&&r.a>=TQUIT[0]&&r.a<=TQUIT[1]){
var tm=totalOf(id,'Test').m,wm=totalOf(id,'ODI').m+totalOf(id,'T20I').m;
if(tm&&wm>tm*TQUIT[3]&&rngFor(W.seed+':tq:'+season+':'+id)()<TQUIT[2]*(r.rl?grace:1)){r.qf=(r.qf|0)|4;quits.push([id,'Test']);}
}


var xa= !!(W.xa&&W.xa[id]!==undefined&&W.xa[id]<=last);
if(rng()<retireChance(r,drop)*(r.rl?grace:1)||xa){r.x=1;r.xs=last;retired.push(id);}
}
if(W.xa)for(var xid in W.xa)if(!W.P[xid]||W.P[xid].x)delete W.xa[xid];
if(W.mt){for(var mid in W.mt)if(!W.P[mid]||W.P[mid].x||W.mt[mid]<season)delete W.mt[mid];if(!Object.keys(W.mt).length)delete W.mt;}
yield 0;
SURSET=null;

retired.forEach(function(id){
var r=W.P[id];
leaveTeam(id);
var N=r.c&&W.nat[r.c];
if(N)N.pool=N.pool.filter(function(x){return x!==id;});
if((r.rl&& !r.dm)||r.st||intlCaps(id)>=20){
pushNews({k:'retire',key:'retire',v:{player:nameOf(id),nation:PD().nation(r.c)?PD().nation(r.c).name:r.c,age:r.a,legacy:legacyOf(id)},ids:[id]});
}
makeRegen(id,rng,season);
});
quits.forEach(function(x){
var r=W.P[x[0]];
if(r.x)return;
var rest=['Test','ODI','T20I'].filter(function(f){return!((r.qf|0)&QBIT[f])&&totalOf(x[0],f).m;});
pushNews({k:'retire',key:'quit_format',v:{player:nameOf(x[0]),format:x[1],formatPl:x[1]==='Test'?'Tests':x[1]+'s',age:r.a,
rest:formatList(rest.map(function(f){return f==='Test'?'Tests':f+'s';}))||'domestic cricket'},ids:[x[0]]});
});
yield 0;

clubToDomestic(season);
yield 0;
if(!o||o.draft!==false)franchiseDraft(season);
yield 0;
PD().FRANCHISES.forEach(function(f){if(!W.teams['tpl:'+f.id])W.teams['tpl:'+f.id]=[];});
Object.keys(W.teams).forEach(function(ref){if(ref.indexOf('free:')===0)return;fillRoster(ref,rng,{debut:true,season:season});trimRoster(ref,last);});
yield 0;
yield*selectorsG(season);
yield 0;
talentRoll(season);
scout();
yield 0;

Object.keys(W.P).forEach(function(id){
var r=W.P[id];
r.g=0;
if(!r.K)return;
for(var f in r.K){r.K[f][0]=Math.round(r.K[f][0]*0.94);r.K[f][1]=Math.round(r.K[f][1]*0.94);}
});
yield 0;
prune(false);
yield 0;
W.season=season;
W.week=0;
W.dirty=true;
yield*takeSnapG(season);
}

function trimRoster(ref,last){
var kind=ref.split(':')[0],size=(ROSTER[kind]||15)+3,ids=(W.teams[ref]||[]).filter(active);
if(ids.length<=size)return;
var spare=ids.filter(function(id){var r=W.P[id];return!r.rl&& !r.rg&&r.a>=27;});
spare.sort(function(a,b){return selScore(a)-selScore(b)||(a<b? -1:1);});
spare.slice(0,ids.length-size).forEach(function(id){var r=W.P[id];r.x=1;r.xs=last;leaveTeam(id);});
}
function legacyOf(id){
var best=null;
['Test','ODI','T20I'].forEach(function(f){var t=totalOf(id,f);if(!best||t.runs+t.wkts*25>best.runs+best.wkts*25)best={f:f,runs:t.runs,wkts:t.wkts,m:t.m};});
if(!best|| !best.m)return'A domestic stalwart.';
return best.m+' '+best.f+(best.m===1?' match':' matches')+', '+(best.runs>=best.wkts*25?best.runs+' runs.':best.wkts+' wickets.');
}

function prune(hard){
var keep=hard?1:3;
Object.keys(W.P).forEach(function(id){
var r=W.P[id];
if(!r.x||(r.rl&& !r.dm)||r.pro)return;
if(W.season-num(r.xs,W.season)<keep)return;
var caps=0;
['Test','ODI','T20I'].forEach(function(f){caps+=r.S[f]?r.S[f][M]:0;});
if(caps>=(hard?50:20))return;
if(typeof r.n==='string')goneAdd(r.n);
delete W.P[id];
});
if(hard&&W.news.length>80)W.news.splice(0,W.news.length-80);
}


function realView(id){
var Pro=TC.Pro,info=null;
try{info=Pro&&typeof Pro.realPlayer==='function'?Pro.realPlayer(id):null;}catch(e){info=null;}
if(info)return{name:info.row.name,short:info.row.short,look:info.row.look,star: !!info.row.star,realId:info.row.realId,real:info.real};
var R=RD(),rp=R?R.player(id):null,NPk=TC.NamePack;

if(rp&&NPk&&typeof NPk.name==='function')return{name:NPk.name(rp.id,rp.name),short:NPk.short(rp.id,rp.short),look:rp.look||null,star: !!rp.star,realId:String(rp.id),real:rp};
return rp?{name:rp.name,short:rp.short,look:rp.look||null,star: !!rp.star,realId:String(rp.id),real:rp}:null;
}
function ratingsObj(q){var o={};keys().forEach(function(k,i){o[k]=q[i];});return o;}
function player(id){


if(RS.pv){if(Object.prototype.hasOwnProperty.call(RS.pv,id))return RS.pv[id];return(RS.pv[id]=playerOf(id));}
return playerOf(id);
}
function playerOf(id){
if(!W|| !W.P[id])return null;
var r=W.P[id],rv=r.rl?realView(id):null;
var caps={};
['T20I','ODI','Test'].forEach(function(f){var t=totalOf(id,f);if(t.m)caps[f]=t.m;});
var N=r.c&&W.nat[r.c],quit=[];
if((r.qf|0)&1)quit.push('T20I');
if((r.qf|0)&2)quit.push('ODI');
if((r.qf|0)&4)quit.push('Test');
var out={
id:id,name:rv?rv.name:r.n,short:rv?rv.short:r.s,nation:r.c,team:r.t||(r.c?'nat:'+r.c:null),
teamName:r.t?refInfo(r.t).name:r.c&&PD().nation(r.c)?PD().nation(r.c).name:null,
franchise:r.fr||null,franchiseName:r.fr?refInfo(r.fr).name:null,
role:r.r,style:r.y,bat:r.h?r.h.charAt(0):'R',arm:r.h?r.h.charAt(1):'R',age:r.a,ratings:r.q?ratingsObj(r.q):null,
form:r.f,status:r.x?'retired':'active',retiredSeason:r.x?r.xs:null,debutSeason:r.d||null,keeper: !!r.k,
real: !!r.rl,realId:rv?rv.realId:null,star: !!(rv?rv.star:r.st),you: !!r.pro,

look:withAge(rv?rv.look||lookFor(r,id):r.pro?null:r.lk||lookFor(r,id),r.a),caps:caps,

worth:r.q?Math.round(worth(r)):null,potential:r.p||null,peak:r.pk||null,formatsQuit:quit,
squad: !!(N&&N.pool.indexOf(id)>=0),
regenOf:r.rg?{id:r.rg,name:W.P[r.rg]?nameOf(r.rg):null}:null,
levels:r.lv?{domestic:r.lv[0]||null,franchise:r.lv[1]||null,national:r.lv[2]||null,test:r.lv[3]||null}:null,


domestic: !!r.dm,captain: !!r.cp,market: !!(r.t&&r.t.indexOf('free:')===0),

academy:isAcad(r.t),trial:isTrial(r.t),
u19:r.u||null,
home:rv&&rv.real&&rv.real.dom?rv.real.dom:null
};
if(isW())out.g='f';
var ed=edOf(id);
if(ed){
out.edited={name: !!ed.n,look: !!ed.lk,was:ed.n?(rv?rv.name:r.n):null};
if(ed.n){out.name=String(ed.n);out.short=String(ed.s||ed.n);}
if(ed.lk&&typeof ed.lk==='object')out.look=withAge(ed.lk,r.a);


var lg=out.g==='f'?'f':'m',LT=TC.LookTags;
if(ed.lk&&typeof ed.lk==='object'&&LT&&(LT.needsFix(ed.lk,lg)||(lg==='f'&&ed.lk.g!=='f')))out.look=withAge(LT.fix(JSON.parse(JSON.stringify(ed.lk)),lg),r.a);
}
return out;
}

function roster(ref){return W&&W.teams[ref]?W.teams[ref].slice():[];}

function mentor(id,lastSeason){
var r=W&&W.P[id];
if(!r||r.x||r.pro|| !r.q)return false;
if(!isObj(W.mt))W.mt={};
W.mt[id]=lastSeason|0;
return true;
}


function retireAfter(id,season){
var r=W&&W.P[id];
if(!r||r.x||r.pro)return false;
if(!W.xa||typeof W.xa!=='object'||Array.isArray(W.xa))W.xa={};
W.xa[id]=season|0;
return true;
}




function franchise(id,tplRef){
if(!W|| !W.P[id])return{error:'no_player'};
var r=W.P[id];
if(r.x)return{error:'retired'};
if(tplRef&& !(String(tplRef).indexOf('tpl:')===0&&PD().franchise(String(tplRef).slice(4))))return{error:'no_team'};
if(tplRef&&isAcad(r.t))return{error:'academy'};
touch(id);
var own=r.t&&r.t.indexOf('tpl:')===0?r.t:null;
if(!tplRef){
if(r.fr){dropFrom(r.fr,id);delete r.fr;}
if(own)joinTeam(id,provinceFor(r.c,id));
}else if(own!==tplRef&&r.fr!==tplRef){
if(r.fr){dropFrom(r.fr,id);delete r.fr;}
if(own)joinTeam(id,provinceFor(r.c,id));
(W.teams[tplRef]||(W.teams[tplRef]=[])).push(id);
r.fr=tplRef;
if(r.lv&& !r.lv[1])r.lv[1]=W.season;
}
W.dirty=true;
return{ok:true};
}


function transfer(id,ref){
if(!W|| !W.P[id])return{error:'no_player'};
var r=W.P[id],kind=String(ref||'').split(':')[0],key=String(ref||'').split(':')[1];
if(r.x)return{error:'retired'};
var ok=kind==='dom'? !!PD().province(key):kind==='club'? !!PD().club(key):kind==='tpl'? !!PD().franchise(key)
:kind==='free'? !!PD().nation(key):false;
if(!ok)return{error:'no_team'};
if(kind==='tpl'&&isAcad(r.t))return{error:'academy'};
touch(id);
if(kind==='tpl'){
if(r.fr===ref)return{ok:true,ref:ref};
if(r.fr)dropFrom(r.fr,id);
if(r.t&&r.t.indexOf('tpl:')===0)joinTeam(id,provinceFor(r.c,id));
(W.teams[ref]||(W.teams[ref]=[])).push(id);
r.fr=ref;
if(r.lv&& !r.lv[1])r.lv[1]=W.season;
}else{
if(r.t===ref)return{ok:true,ref:ref};
var wasAcad=isAcad(r.t);
joinTeam(id,ref);
if(wasAcad)acOut(id);
if(kind==='dom'&&r.lv&& !r.lv[0])r.lv[0]=W.season;
}
W.dirty=true;
return{ok:true,ref:ref};
}


function isAcad(ref){return typeof ref==='string'&&ref.indexOf('acad:')===0;}
function isTrial(ref){return isAcad(ref)&& /(^|:)trial$/.test(ref);}
function acOut(id){if(W&&W.ac){var i=W.ac.indexOf(id);if(i>=0)W.ac.splice(i,1);}}


var DUTY=null,WIN_FMT={intl1:'T20I',test:'Test',test2:'Test',intl2:'ODI',intl3:'T20I'};
function dutySeries(){
if(!W|| !W.cal)return{};
if(DUTY&&DUTY.w===W&&DUTY.key===W.cal.key)return DUTY.by;
var by={},seen={},WK=weeksFor(W.cal);
var add=function(code,comp,format,from,to){
if(!code|| !PD().nation(code))return;
var k=code+'|'+comp,x=seen[k];
if(x){x.from=Math.min(x.from,from);x.to=Math.max(x.to,to);return;}
x=seen[k]={comp:comp,format:format,from:from,to:to};
(by[code]||(by[code]=[])).push(x);
};
calendar().forEach(function(fx){
if(fx.l!=='international'|| !fx.series)return;
var comp=String(fx.series).split(':')[1],fmt=fx.f==='TEST'?'Test':fx.f==='ODI'?'ODI':'T20I';
[fx.a,fx.b].forEach(function(ref){add(natCode(ref),comp,fmt,fx.w,fx.w);});
});
if(!W.cal.all){
var o=W.cal.opps||{};
['intl1','test','intl2','intl3'].forEach(function(w){
if(!o[w]|| !WK[w])return;
var from=WK[w][0],to=Math.min(WK[w][1],WK[w][0]+2);

var wf=w==='test'&& !(hasTests(W.cal.nation,W.cal.season)&&hasTests(o[w],W.cal.season))?'ODI':WIN_FMT[w];
add(W.cal.nation,w,wf,from,to);
add(o[w],w,wf,from,to);
});
}
var ev=W.cal.wc&&Array.isArray(W.cal.evTeams)&&WK.wc?eventsFor(W.cal.season).filter(function(e){return e.window==='wc';})[0]:null;
if(ev){
var efmt=ev.format==='TEST'?'Test':ev.format==='ODI'?'ODI':'T20I';
W.cal.evTeams.forEach(function(c){add(c,'wc',efmt,WK.wc[0],WK.wc[1]);});
}
Object.keys(by).forEach(function(c){by[c].sort(function(x,y){return x.from-y.from||x.to-y.to||(x.comp<y.comp? -1:1);});});
DUTY={w:W,key:W.cal.key,by:by};
return by;
}




function onDuty(id,week){
if(!W|| !W.cal|| !W.P[id])return null;
var r=W.P[id],code=r.c,N=code?W.nat[code]:null,list=code?dutySeries()[code]:null,wk=num(week,W.week);
if(r.x||r.pro|| !N|| !list)return null;
for(var i=0;i<list.length;i++){
var x=list[i],f=x.format==='Test'?'TEST':x.format==='ODI'?'ODI':'T20';
if(wk<x.from||wk>x.to|| !fitFor(id,f))continue;
var xi=(N.xi[f]||[]).filter(function(y){return fitFor(y,f);});
if(xi.length>=11?xi.indexOf(id)>=0:N.pool.indexOf(id)>=0)return{code:code,format:x.format,comp:x.comp,from:x.from,to:x.to};
}
return null;
}



function academy(id,ref){
if(!W|| !W.P[id]||W.P[id].pro)return{error:'no_player'};
var r=W.P[id];
if(r.x)return{error:'retired'};
if(ref!==null&&ref!==undefined&& !(isAcad(ref)&&String(ref).length>5))return{error:'bad_ref'};
if(!ref&& !isAcad(r.t))return{ok:true};
touch(id);
if(ref){
if(r.t!==ref){leaveTeam(id);r.t=String(ref);}
if(!W.ac)W.ac=[];
if(W.ac.indexOf(id)<0)W.ac.push(id);
}else{
acOut(id);
var dest=r.c===W.nation&&worth(r)<PD().LEVELS.domestic.mean-4&&PD().CLUBS.length
?leastTeam(PD().CLUBS.map(function(c){return'club:'+c.id;}),id):provinceFor(r.c,id);
if(!dest&&W.dom&&r.c&&PD().nation(r.c))dest='free:'+r.c;
r.t=null;
if(dest){
joinTeam(id,dest);
if(dest.indexOf('dom:')===0&&r.lv&& !r.lv[0])r.lv[0]=W.season;
}
}
W.dirty=true;
return{ok:true};
}


var YOUTH_OK={afghan:'213.223.dffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffff7efffffffeffffffffffbeffffffffffffffffffffffffffff7fff7f37dbffffffffffffffffffffffffffdfffffffffffffffffffffffffbffffbfefffffffdfffffffffffffffffffffffffffffffffffffbffffefffff5fffffdeffffffffffffffffffffffffffffffffffffff7fe7ffffbffffffffffffffffffffffffffffffffffffffffffffffff3fffffff7fffffffffff5ffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffedfefff7fffffffffffffffffffffffffffffffffffffffffffffff79efffffbfefff7feffffffffefffffffdfffffffffffffffffffffffdfffefef7fffffffffffffffffffffffffdffffffffffffffffffffb1fd7ffffffdffffdffffffffffffffffffff7ffffbffffffffffffffdfffffffffffffffffffffffffffffffffffffffffdffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffff7fbfffffffdffffffffffffffffefffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffff2dfffff7fdffffedffffffffdfffffffbfffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffff7dffff7bfffffffffffffffffffffff7ffffffffffffffffaff7f7ffbfffffffffffffffffffffffffefffffffbffffffffffffd8febffffffeffffeffffffffffffffffffffbffffdfffffffffffff6c7fdfffff7ffff7fffffffffffffffffffffdffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffeffffebfffffff7ffffffffffffffffffffffffffffffffffffffff3fffffff7fffffffffff5fffffffffffffffffffffffffffffffffffffdfffffbeffffbdfffffffffffffffffffffffffffffffffffffffeffeff3ffeffffffefffffffffffffffffffffffffffffffffffffff7efffffffeffffffffffbeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffefffffffffffffffffffffffffffffffffffeffffffffffffffffff7ffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffbffbfffcfbffffffbffffffffffffffffffffffffffffffffffffffff9fffffffbfffffffffffafffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffb4ffffffd7ffffb7ffffffff7ffffffffeefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffbfbffdffffffffffffffffffffffff7ffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffff7dffff7bfffffffffffffffffffffffffffffffffffffffb1fd7ffffffdffffdffffffffffffffffffff7ffffbffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7bffffffffffffffffffbffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffff7efffffffeffffffffffbeffffffffffffffffffffffffffffffffffffbfffff7dffff7bfffffffffffffffffffffffffffffffffffffffdffffffffbfdfffffffefffffffffffffff7ffffffffffffffffffffeffffffffdfeffffff7ffffffffffffffffbfffffffffffffffffff7fffffffffe7fffffffbffffffffffffffffdfffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffdbfdffffeffffffffffffffffffffffff7fffffffffffffffffffffffc5fefffffffffffffffffffffffff7ffffffffffffffffffffffff79efffffbfefff7feffffffffefffffffdffffffffffffffffffffffb4ffffffd7ffffb7ffffffff7ffffffffeffffffffffffffffffffff5affffffebffffdbffffffffbfffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffdfdffeffffffffffffffffffffffffbfffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffbeffffbdfffffffffffffffffffffffffffffffffffffffd8febffffffeffffeffffffffffffffffffffbffffdfffffffffffff6c7fdfffff7ffff7fffffffffffffffffffffdffffeffffffffffff73ebfefffffbffffbfffffffffffffffffffffefff7fffffffffffffb1fd7ffffffdffffdffffffffffffffffffff7ffffbfffffffffffffd8febffffffeffffeffffffffffffffffffffbffffdfffffffffffff6c7fdfffff7ffff7fffffffffffffffffffffdffffeffffffffffff73ebfefffffbffffbfffffffffffffffffffffefff7fffffffffffffb1fd7ffffffdffffdffffffffffffffffffff7ffffbffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffff7ffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffdbfdffffefffffffffffffffffffffffffffffffffffffffffffffffedfefff7fffffffffffffffffffffffffffffffffffffffffffffff7fe7ffffbfffffffffffffffffffffffffffffffffffffffffffffffb7fbffffdfffffffffffffffffffffffffffffffffffffffffffffffdffffffffbfdfffffffefffffffffffffff7ffffffffffffffffffffeffffffffdfeffffff7ffffffffffffffffbfffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffff7ffff7fdfffffffbffffffffffffffffffffffffffffffffffffffffbffffbfefffffffdffffffffffffffffffffffffffffffffffffffffdffffd7ffffffffeffffffffffffffffffffffffffffffffffffffffeffffebfffffff7ffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffdffdff7efdffffffdfffffffffffffffffffffffffffffffffffffffeffeff3ffeffffffeffffffffffffffffffffffffffffffffffffff7ff7fff9f7ffffff7fffffffffffffffffffffffffffffffffffffffbffbfffcfbffffffbffffffffffffffffffffffffffffffffffffffff9fffffffbfffffffffffafffffffffffffffffffffffffffffffffffcfffffffdffffffffff7dffffffffffffffffffffffffffffffffff7efffffffeffffffffffbeffffefffffff7fffffffffffffffffffff3fffffff7fffffffffff5fffffffffffffffffffffffffffffffffff97ffffffbfffffffffffafffffffffffffffffffffffffffffffffffcbffffffdffffffffff7dffffffffffffffffffffffffffffffffff7efffffffeffffffffffbefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ea7ffffffffffffffffffffffffffbfffffffffffffffffffffffff37dbffffffffffffffffffffffffffdfffffffffffffffffffffffff9bedffffffffffffffffffffffffffefffffffffffffffffffffffffc5fefffffffffffffffffffffffff7ffffffffffffffffffffffff79efffffbfefff7feffffffffefffffffdffffffffffffffffffffffb4ffffffd7ffffb7ffffffff7ffffffffeffffffffffffffffffffff5affffffebffffdbffffffffbfffffff7fffffffffffffffffffffff2dfffff7fdffffedffffffffdfffffffbffffffffffffffffffffff79efffffbfefff7feffffffffefffffffdffffffffffffffffffffffb4feffffd7ffffb7ffffffff7ffffffffefffffffff7ffffffffffff5affffffebffffdbffffffffbfffffff7fffffffffffffffffffffff2dfffff7fdffffedffffffffdfffffffbffffffffffffffffffffff79efffffbfefff7feffffffffefffffffdffffffffffffffffffffffb4ffffffd7ffffb7ffffffff7ffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdfbfffffffffffffffffffffffffffffffbfffffffffffffffffffffeff7f7ffbfffffffffffffffffffffffffeffffffffffffffffffff7fffbfbffdffffffffffffffffdfffffff7efffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffff7dffff7bffffffffffffffffffffffffffffffffffffffffffdfffffbeffffbdffffffffffffffffffffffffffffffffffffffffffefffff5fffffdefffffffffffffffffffffffffffffffffffffffff7ffffffafffff6ffffffffffffffffffffffffffffffffffffffffffbfffff7dffff7bffffffffffffffffffffffffffffffffffffffffffdfffffbeffffbdffffffffffffffffffffffffffffffffffffffffffefffff5fffffdefffffffffffffffffffffffffffffffffffffff6c7fdfffff7ffff7fffffffffffffffffffffdffffeffffffffffff73ebfefffffbffffbfffffffffffffffffffffefff7fffffffffffffb1fd7ffffffdffffdffffffffffffffffffff7ffffbfffffffffffffd8febffffffeffffeffffffffffffffffffffbffffdfffffffffffff6c7fdfffff7ffff7fffffffffffffffffffffdffffeffffffffffff73ebfefffffbffffbfffffffffffffffffffffefff7fffffffffffffb1fd7ffffffdffffdffffffffffffffffffff7ffffbfffffffffffffd8febffffffeffffeffffffffffffffffffffbffffdfffffffffffff6c7fdfffff7ffff7fffffffffffffffffffffdffffefffffffffffff7fffffff7ffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffff7fe7ffffbfffffffffffffffffffffffffffffffffffffffffffffffb7fbffffdfffffffffffffffffffffffffffffffffffffffffffffffdffffffffbfdfffffffefffffffffffffff7ffffffffffffffffffffeffffffffdfeffffff7ffffffffffffffffbfffffffffffffffffff7fffffffffe7fffffffbffffffffffffffffdfffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffeffffebfffffff7fffffffffffffffffffffffffffffffffffffffbffbfffcfbffffffbfffffffffffffffffffffffffffffffffffffffdffdff7efdffffffdfffffffffffffffffffffffffffffffffffffffeffeff3ffeffffffefffffffffffffffffffffffffffffffffffffff7efffffffeffffffffffbeffffffffffffffffffffffffffffffffff3fffffff7fffffffffff5fffffffffffffffffffffffffffffffffff97ffffffbfffffffffffafffffffffffffffffffffffffffffffffffcbffffffdffffffffff7dffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff37dbffffffffffffffffffffffffffdfffffffffffffffffffffffff9bedffffffffffffffffffffffffffeffffffffffffffffffffffff2dfffff7fdffffedffffffffdfffffffbffffffffffffffffffffff79efffffbfefff7feffffffffefffffffdfffffffffffffffffffffffdfffefef7fffffffffffffffffffffffffdfffffffffffffffffffffffdfffffbeffffbdffffffffffffffffffffffffffffffffffffffffffefffff5fffffdefffffffffffffffffffffffffffffffffffffff6c7fdfffff7ffff7fffffffffffffffffffffdffffeffffffffffff73ebfefffffbffffbfffffffffffffffffffffefff7ffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffbffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffdbfdffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffefffefeffffebfffffff7ffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffdffdff7efdffffffdffffffffffffffffffffffffffffffffffffffffcfffffffdffffffffff7dffffffffffffffffffffffffffffffffff7efffffffeffffffffffbeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc5fefffffffffffffffffffffffff7ffffffffffffffffffffffff79efffffbfefff7feffffffffefffffffdffffffffffffffffffffff73ebfefffffbffffbfffffffffffffffffffffefff7ffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffdfffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffbffffbfefffffffdfffffffffffffffffffffffffffffffffffffffeffeff3ffeffffffeffffffffffffffffffffffffffffffffffffff7ff7fff9f7ffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff9bedffffffffffffffffffffffffffeffffffffffffffffffffffff2dfffff7fdffffedffffffffdfffffffbffffffffffffffffffffff79efffffbfefff7feffffffffefffffffdffffffffffffffffffffffb4ffffffd7ffffb7ffffffff7ffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffff7dffff7bffffffffffffffffffffffffffffffffffffffffffdfffffbeffffbdffffffffffffffffffffffffffffffffffffff7',
aus_nz:'273.307.ffffbf7fffffffefffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffff7fff7ffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffff9ffffffffffffe7fffffffbeffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffff7fbff7dfffffff5dffffffefffffffffbffffffffffffffff7fffffffffffffffff7fffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffff7bfffffffffffffffffffffffffffffffffffdfffffeffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffefdffffffbffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffbffffffffeafffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfbffffff7ffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffbffffb7ffffffffffffffffffffffffffffffffffffffffffeffffdffffffffffffffffffffff7fffffbfffffffffffffffffffffffffffffffffffffffeffffffff7ffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffff7bffffffffffffffffffffffdfeff5fffffff75ffffffbffffffffffeffffffffffffffffdfffffffffffffffffdfffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffbfd5fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbf7fffffffefffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffeffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffff6ffffffffffffffffffffffbfdffbefffffffaefffff7ffffffffffdffffffffffffffffbfffffffffffffffffbffffffffff7fff7ffffffffffffffffffffffdfffffffffffffffffffffffffdfffbffffffff9fffff7ffdfffffffffffffffff7fffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffff7fbfffffff5fffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffff7fffffffffffeffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffeafffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffff7ffffffffffffffffffffbffdfff7ffffffbfffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffe7fffffffffffffffff7ff3fffffffffffffdf7fffffffffdfffffffffffffffffffffffffffffffeffffffffffffffffdfbffffff7ffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffff7fffffffffffffffffffffffffffffffffffffffffffffffffefffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffefffffdffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffdefffffffffffffffffffffffffffdffffffdffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffbfdffbefffffffaefffff7ffffffffffdffffffffffffffffbfffffffffffffffffbffffffffff7fff7ffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffff9ffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffff7fbfffffff5fffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffff7fffffffffffeffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffff77dffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffff6ffffffffffffffffffffffbfdffbefffffffaefffff7ffffffffffdffffffffffffffffbfffffffffffffffffbffffffffff7fff7ffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffff9ffffffffffffe7fffffffbeffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbff9fffffffffffffefbfffffffffeffffffffffffdfffffffffffffffff7fffffffffffffffffefdffffffbffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffbffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffdeffffffffffffffffffffffffffffffffffffffffffffffffdffffffffdfffffffffffffffffffffffffffffffffffffffffffffff6ffffffffffffffffffffffffefffefffffffffffffffffffffffffffffffffffffffffffffffbffffffffffff3ffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffe7fffffffbeffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffdffffffdffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffff7bffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe7fffffffbeffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffff6ffffffffffffffffffffffffffbffffffffeaffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffbffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffcfffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffefffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffdfffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffefffffbfdfffffffaffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffff7ffffff7fffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffff7fffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffdffffdffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffdffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffef7effffffffffffbffeffffffffbfffffffffffffffffffffffffffffffdfffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffeffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffeffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffbfdfffffffafdff7fffffffffffff7fffffffffffffffffffff7ffffffffffffffffffffffffbbf9fffffffffffffefbfffffffffefffffffffffffffffdffffffffffff7ffffffffffffffe7fffafffffffbaffffffdfffffffff7fffffffffffffffffefffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbff9fffffffffffffefbfffffffffeffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffdfffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffff7efffffffffffbfdfffffffaffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffdeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfdffbefffffffaefffff7ffffffffffdffffffffffffffffbfffffffffffffffffbffffffffffffffff7ffff7fffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffdffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffdffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffbbeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffe7fffffffffffffffff7ff3fffffffffffffdf7fffffffffdfffffffffffffffffffffffffffffffefffffffffffffffbff9fffffffffffffefbfffffffffeffffffffffffffffffffffffffffff7fffffffffffffffffefdffffffbffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffff7ffeffffffdfffffffffffffff7fffffffffffbffffffffffffffffffffffffffffffffffffffbf7fffffffefffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffeffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffeffff7ffffffffffffffffffffffffffffffffffbffffffeffffffbeffffffffffffffffffff7fffffbffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffefffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffbfffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffff7bfffffffffffffffffffffffffff7ffffff7fffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffe7fffaffffff7baffffffdfffffffff7fffffffffffffffffefffffffffffffffffeffffffff7fbff7dfffffff5dffffffeffffffffdbffffffffffffffff7fffffffffffffffff7fffffffffbfdffbefffffffaefffff7ffffffffffdffffffffffffffffbfffffffffffffffffaffffffffff7fff7ffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffff9ffffffffffffffffffffffffffffffffffffdffffffffffefffffffffffffffeffffffffffffffffffffffff7fbfffffff5fffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffff7fffffffffffeffffefffffffffbfffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffdffffff7fffffffffffffffffffffffffffffffffffffefffffffbbeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffeff7fffffffeffefffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffff7ffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffbffbfffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffff77fbffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffbfdfffffdfaffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffbff9fffffffffffffefbfffffffffeffffffffffffffffffffffffffffff7fffffffffffffffffffffbffffbfffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffff6ffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffff7bfffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffbdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffeaffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffff77dfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffdefffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffff6fffffffffffffffffffffff7fffffffffffeffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfdfffffffaffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffcffffffffffffffffffbfffffffffefffbffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffdfffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffbdffffffffffffffffffffffffffffffffffffffffffffffffbffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffdfffff7fbfffffff5fffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffbfdfffffffaffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffdffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfbffffff7ffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffbfffbffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffcfffffffffffef7effffffffffffbffeffffffffbfffffffffffffffffffffffffffffffdfffffffffffffbfdffbefffffffaefffff7ffffffffffdffffffffffffffffbfffffffffffffffffbffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffbdfffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffdffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffbfdffbefffffffaefffff7ffffffffffdffffffffffffffffbfffffffffffffffffbffffffffff7fff7ffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffff9ffffffffffdffffffffffbffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffeffbfdffbefffffffaefffff7ffffffffffdffffffffffffffffbfffffffffffffffffbfffffffffffbff9fffffffffffffefbfffffffffeffffffffffffffffffffffffffffff7ffffffffffffffffdffcffffffffffff7ffdffffffff7fffffffffffffffffffffffffffffffbffffffffffffffff7ffeffffffdfffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffbf7fffffffefffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffcfffffeffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffdefffffffffffffffffffffffdfffdfffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffff7efffffffffffffffffffffffffffffffffff7fffffbfffffffffffffffffffffffffffffffffffffffffffffffdfffffff77dfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffdfffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffbdfffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffdeffffffffffffffffffffffff7fbfffffff5fffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffd5fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfdfffffffaffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffdfbffffff7ffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffbffffffffffdeffffffffffffffffffffffffffffffffffffefffffffffffdfffff7fbfffffff5fffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffff7fffffffffffeffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffdeffffffffffffffffffffffffffffffffffffffffffffffffdfffff7ffeffffffdfffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffff7ff3fffffffffffffdf7fffffffffdfffffffffffffffffffffffffffffffeffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffbdfffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffdefffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffeffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffddffcffffffffffff7ffdffbfffff7fffffffff7fffffffffffffffffff7fbffffffffffffffff7ffeffffffdfffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffdffffffffffffffffffffffffffffffffffffffffffffffffbfffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffff6ffffffffffffffffffffffffefffefffffffffffffffffffffffffffffffffffffffffffffffbffffffffffff3ffffffffffffdfeffffff7dffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffefffffffbbeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffcffffffffffff7ffdffffffff7fffffffffffffffffffffffffffffffbffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffefffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffff7fffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffef7effffffffffffbffeffffffffbfffffffffffffffffffffffffffffffdfffffffffffffffffffeffffffeffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffe7fffffffbeffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffff7ffffffffd5fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffcffffffffffff7ffdffffffff7fffffffffffffffffffffffffffffffbffffffffffffffffef7effffffffffffbffeffffffffbfffffffffffffffffffffffffffffffdffffffffffffffffffffffffffbfffffdffffffffffffffffffffffffffffffffffffffffffffffffbfffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffdefffffffffffffffffffff7fbff7dfffffff5dffffffefffffffffbffffffffffffffff7fffffffffffffffff7fffffffffffefffefffffffffffffffffffffffffffffffffffffffffffffffbffffffffffff3ffffffffffffdfeffffff7dffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffff7ff3fffffffffffffdf7fffffffffdfffffffffffffffffffffffffffffffeffffffffffffffffffffffffffdfffffeffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffdffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffff7bffffffffffffffffffffffffffffffffffffffffffffffff7ffffffdfeffffff7dffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffefffffffbbeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7',
bangladesh:'203.201.feffffffbffdffffffffbff7fffffffffbffffffffffffffffff9bf7bfaffbfffdeffefffffebf5ffffffffffffffffffbffffffffffffffffffcffffffffffffffffffffffffffffbffffff6ffff7ffffffffdffffffffbffffffffff7fffffdfffffffbbeefffffbffbfffffffffffbefdffffffffffefdfffffffffff24fffffeffbfff3dffffeffffff7fdfeeffdffff7ffb9effbf58eefffdff7fff7affffdfffffffebfddffbfffffef73dff7ff7eefdebeffeff7bffbfffffbfe7dffffffffffffffffffeff7fedfffffffbffffffffffffffffffffffffffdffffff7fffffffffffffffffff7effffefffffffffffefffffffffffdffffff86ffefffbfffe30ffff9fefffefbffdffffffffffff7ffffff7eefdebeffeff7bffafffffbfe7dffffffffffffffffffefff3adfbffffeffbf0cfff7ebfffbffef7fffffffffffffdfffffdfffffffffbffffffffffffffffffffffffffffffffffffffffbfffffffffffffffdfffffffffffffffffffffffeffffffff57ffffffdffdfffffffffff5ffefffffffff7ffefffffffffffefffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeeffffffffffffffffffbfffffffffffffffdfffffffffffffffffffffffefffffffff7eefdebeffeff7bffbfffffbfe7dffffffffffffffffffefff3adfbffffeffbf0cfff7ebfffbffef7fffffffffffffdffffff9bf7bfaffbfffdeffefffffebf5ffffffffffffffffffbffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffff9ffffffffffffffffffffffffffff7fffffbeefffffbffbfffffffffffbefdffffffffffefdfffffffffff743f7ffffdff7f18fbffc7fff7ff9ffeffffffffffffbffffffbffeffffffffff8fff7ffffffffeffffdfffffffff7bffffff1defdfff7fffd70efff3fdfffdf7ffbfffffffffffffefffffdeffffefffffffbffffffff7fffffffffffeffffbfffffff7ff9bf7bfaffbfffdeffefffffebf5ffffffffffefffffffbffffffffffffffffffcffffffffffffffffffffffffffffbffffff7fffffffffffffffbfffffff7fffffffffffffffdffffffffffeffffffffffffff7fffffffffffffffffffffffbfffffffffdfffffffffbfffffffffffffffffffffffffffffffffffffffbffeffffff7ffffffffffffffffffffffffffffffffffffffffffdfffffffffffefffffbfffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffbfffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffeffffffdfffbbfffffffffffffffffff7fffffffffffffffffdffffffbfff77ffffffffffffffffffffffffffffffffffffffffffff77fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffb7ffffffffefffffffffffffffffffffffffffffffffffffff7ffdffffffffff1ffffefffffffdffffbffffffffff6fffffffffffffffffffffffdffffffffffffffffffffffff77fffffffffffffffffffffffbfffffffffffffffffffffffffeefffffabffffffeffefffffffffffaf7ffffffffffbf7fffffffffffffffff7ffffff7ffffffffffdffffffbfff77ffffffffffffffdeffffeffffffebffffffff7fffffffffffeffffbfffffff7f7ebfffffffffff7fffffff77fbffffffffffffffffffffffffffffdfffffffffbcffdffffffffffffddfffffffffffffbffff7ffdffffffffff1ffffefffffffdffffbffffffffff6fffffffcdfbd7dffdfff6ff7fffff7fdfaffffffffffffffffffdfffffffffffffffffffefffffffffffffffefffffffffffefff7ffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffbbfffffffff7ffffffffff2ff7ffffffffffff77ffffffffffffffefffffffffffffffff7ffffffffffffffffffffffffffffffffffffbfffffffffffffffdfffffffffffffffffffffffefffffffff9fefffffffffffdfffffffddfeffffffffffffffffffffffffdeffffefffffffbffffffff7fffffffffffeffffbfffffff7ffdf7ffffffffff7cfffbfffffff7fffffefffffffffbdffffff86ffefffbfffe30ffff9fefffefbffdffffffffffff7fffffb0dffffbfffefff4ffffbfffffffd7fbbff7fffffdff6afffe71affff7fffdfff9efff7fffffffbfe77fffeffffbffd4fffdfffffefffffffff5effeffffffffffffeefffffffffffffdffffbffeffffffffff8fff7ffffffffeffffdfffffffff7bffffff1defdfff7fffd70efff3fdfffdf7ffbfffffffffffffefffff3adfbffffeffbf0cfff7ebfffbffef7fffffffffffffdfffffffffffffffffff7effffffffffffffffffffffffffffdffffffbffffffffffffffffffffffffffffeffffffffffffffffffff1defdfff7fffd70efff3fdfffdf7ffbfffffffffffffeffffffff7ffffffffff2ff7ffffffffffff77ffffffffffffffefff74bf7ffffdff7f18ffffc7fff7ffdffeffffffffffffbffffffbffeffffffffff8fff7ffffffffeffffdfffffffff7bffffff7eefdebeffeff7bffbfffffbfe7dfffffffffbffffffffefffdeffffefffffffbffffffff7fffffffffffeffffbfffffff7f7ebfffffffffff7fffffff77fbfffffffffffffffffffffffffbffeffffffffff8fff7ffffffffeffffdfffffffff7bfffffb0dffffbfffefff4ffffbfffffffd7fbbff7fffffdff6afffefffffffeffffffffffffffffbffffff7ffffeeffffffffffff7ddfffff7ff7fffffffffff7dfbffffffffffdfbffffffffffffbffeffffffffff8fff7ffffffffeffffdfffffffff7bfffffffffff7fffffffffffffffffdffffffbfff77ffffffffffffff3adfbffffeffbf0cfff7ebfffbffef7fffffffffffffdffffffdf7ffffffffff7cfffbfffffff7fffffefffffffffbdffffff37ff6f5ff7fffbdffdfffffd7fbefffffffffffffffff7ffff1defdfff7fffd70efff3fdfffdf7ffbfffffffffffffefffffdeffffefffffffbffffffff7fffffffffffeffffbfffffff7ffffffffffffffffffffffffffffffffeefffffffffffffffff58effffdff7fff7affffdfffffffebfddffbfffffef73dff7ff7eefdebeffeff7bffbfffffbfe7dffffffffffffffffffeffffefbffffffffff3efffdfffffffbffff7ffffffffffdeffbff24effffeffbfff3dffffeffffff7fdfeeffdffff7ffb9effbffbfffffffffffffffdfffffffffffffffffffffffefffffffff7ffdffffffffff1ffffefffffffdffffbffffffffff6ffffffdeffffefffffffbffffffff7fffffffffffeffffbfffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffddfffffffffbfffffffff79ffbffffffffffffbbfffffffffffff7ffffffffffffffffffffffffffffffffff77fffffffffffffffff7ddfffff7ff7fffffffffff7dfbffffffffffdfbfffffffffff58effffdff7fff7affffdfffffffebfddffbfffffef73dff7fb0ddfffbfffefff4ffffbfffffffd6fbbff7fffffdff6afffeffffffffffffffffffdffffffffffffffffffffffff77ffffff7ebfffffffffff7fffffff77fbffffffffffffffffffffffffabffffffeffefffffffffffaf7ffffffffffbf7fffffffffff57fffdffdffdffffffdffff1ffeffffffdff7ffeffffffffffbeefffffbffbfffffffffffbefdffffffffffefdfffffffffffdfffffffffbfffffffffffffffffffffffffffffffffffffffbfffffffff7ffffffffffffdfffffffffefffffffffffffffff7eefdebeffeff7bffbffffbbfe7dffffdfffffffffffffeffffc9fbd7dffdfff6ff7fffff7fdfaffffffffffffffffffdffff9bf7bfaffbfffdeffefffffebf5ffffffffffffffffffbffff86ffefffbfffe20ffff9fefffefbffdffffffffffff7ffffff1defdfff7fffd70efff3fdfffdf7ffbfffffffffffffefffff3adfbffffeffbf0cfff7ebfffbffef7fffffffffffffdfffff74bf7ffffdff7f18ffffc7fff7ffdffeffffffffffffbffffff86ffefffbfffe30ffff9fedffefbffdfeffffffffff7ffffff1defdfff7fffd70efff3fdfffdf7ffbfffffffffffffefffff3adfbffffeffbf0cfff7ebfffbffef7ffff7ffffffffdfffffffffffffffffff7effffffffffffffffffffffffffffdffffffffffffffffffffcffffffffffffffffffffffffffffbfffff7ffdfffffffffffffffffffffdfffffffffffffffffffffffffffbfffffffffffffffffff7fffffffffbfffffffffffffffff24fffffeffbff73dffffeffffff7fdfeeffdffff7ffb9effbffffffffffffffffff7fffffffffffffffffffffffffddfffffffffffffffffffffffeffffffffffffffffffffffffbbfffffffff7ffffffffff2ff7ffffffffffff77ffffffffffffffefffffffefffffffff5effeffffffffffffeefffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffeffffffffffffffffffffffffffffffffffffffffcdfbd7dffdfff6ff7fffff7fdfaffffffffffffffffffdfff74bf7ffffdff7f18ffffc7fff7ffdffeffffffffffffbffffff86ffefffbfffe30ffff9fefffefbffdffffffffffff7ffffffffffffffffffff9ffffffffffffffffffffffffffff7fffffffefffffffffffffffffffffffffffbffffffffffffffffffff24fffffeffbfff3dffffeffffff7fdfeeffdffff7ffb9effbffffffffffffffffff7fffffffffffffffffffffffffddffffff6ffff7ffffffffdffffffffbffffffffff7fffffdfffffffbffffffffffffffffffdffffffffffffffffffffffff77ffffffffffefffffffff5effeffffffffffffeefffffffffffffdfffabffffffeffefffffffffffaf7ffffffffffbf7ffffffffffff7ffdffffffffff1ffffefffffffdffffbffffffffff6ffffff3adfbffffeffbf0cfff7ebfffbffef7fffffffffffffdfffff7ebfffffffffff7fffffff77fbffffffffffffffffffffffffabffffffeffefffffffffffaf7ffffffffffbf7ffffffffffffffffffffffffff9ffffffffffffffffffffffffffff7fffff71affff7fffdfff9efff7fffffffbfe77fffeffffbffd4fffdffffffffffffffffffbfffffffffffffffffffffffffeeffffffffffffffffffffefffffffffffffffffffffffffffffffffff6ffff7ffffffffdffefffffbffffffffff7fffffdfffffffbfdeffffefffffffbffffffff7fffffffffffeffffbfffffff7f743f7ffffdff7f18fbffc7fff7ffdffeffffffffffffbffffff86ffefffbfffe30ffff9fefffefbffdffffffffffff7fffffffffffffffffbff9ffffffffffffffffffffffffffff7fffff71affff7fffdfff9efff7fffffffbfe77fffeffffbffd4fffdf24fffffeffbfff3dffffeffffff7fdfeeffdffff7ffb9effbffb7ffffffffeffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffdffffffbfff77ffbfffffffffffffffffeffffffffffffffffbffffff7ffffeeffffffffffff7ddfffff7ff7fffffffffff7dfbffffffffffdfbfffffffffffabfeffffeffefffffffffffaf7ff7fffffffbf7fffffffffff7ffdfffffffeffffffffffffffffdfffffffffffffffffffffffcdfbd7dffdfff6ff7fffff7fdfaffffffffffffffffffdffff9bf7bfaffbfffdeffefffffebf5ffffffffffffffffffbffff86ffefffbfffe30ffff9fefffefbffdffffffffffff7ffffff1defdfff7fffd70efff3fdfffdf7ffbfffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffff7fffffffefffddfffffffffffffbfffffffff7ffffffffffffffffffffffffffffffffffffffff7ffdffffffffff1ffffefffffffdffffbffffffffff6ffffff3adfbffffeffbf0cfff7ebfffbffef7fffffffffffffdffffffffffffffffffffffbfffffffffffffffffffffffffeefffff58effffdff7fff7affffdfffffffebfddffbfffffef73dff7ff7fffffffffffffffbfffffffffffffffffffffffdfffffffffdeffffefffffffbffdfffff6fefffffffffeffffbfffffff7ff9bf7bfaffbfffdeffefffffebf5ffffffffffffffffffbffffffffffffffffffcffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffff71affff7fffdfff9efff7fffffffbfe77fffeffffbffd4fffdffdfffffffffffffffeffffffffffffffffffffff7ffffffffffb7ffffffffefffff7fffffffffffffffffffffffffffffffff6ffff7ffffffffdffffffffbffffffffff7fffffdfffffffbffcdfbd7dffdfff6ff7fffff7fdfafffffffff7ffffffffdffff9bf7bfaffbfffdeffefffffebf5ffffffffffffffffffbffff86ffefffbfffe30ffff9fefffefbffdffffffffffff7ffffffffffffffffffff9ffffffffffffffffffffffffffff7ffffffffffffffffffff3fffffffffffffffffffffffffffffeffffdf9bf7bfaffbfffdeffefffffebf5ffffffffffffffffffbffff86ffefffbfffe30ffff9fefffefbffdffffffffffff7fffffffffff7fffffffffffffffffdffffffbfff77ffffffffffffff3adfbffffeffbf0cfff7ebfffbffef7fffffffffffffdfffffffffffffffffff7effffffffffffffffffffffffffffdfffffffffffffffffffffdfffffffffffffffdfffffffffffdffffeffffbfffffffff78ffbffffffffffffbbfffffffffffff5fffffeffffffffffffff7fffffffffffffffffffffffbffffffff7ddfffff7ff7fffffffffff7dfbffffffffffdfbffffffffffffbffeffffffffff8fff7ffffffffeffffdfffffffff7bffff7',
british:'221.294.fffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffff7fffffffefffffffffffffffffffffffffffffffffffffeffffffffffffffff7effffffffffffffffffefff7ffffffffffffffffffffffdfffffffffffffffeffff7bfffeffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7cff7ffffffbffffdfffffffffffffffffffff7fffffffffffffffbffffffeffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfbfff7fffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7cff7fffffffffeffffffffffefdfffffffffbfffffffffffffffdf7ffffdffffffffeffffffffbffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffdfffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffefff7ffffffffffffffffffffffdfffffffffffffffefffffbfffeffffffffffffffffffbffffffffffffffffffffffffffffffffefbfffffffffbfffdfffffffffffffbfffffff7fffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffff7fffffffefffffffffffffeffbfeffffffdfffffffffffffffffdfffffbffffffffffeffffdfbffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffdfffffffffffffffffffff7fffffffffffffffbffffffeffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7cff7fffffffffffffffffffffffbfffffffffefffffdfffffffffffffffffffff7fffffffffffbffffffffbffffffffffbf7ffffffffffeffffffffffffff7ffdfff7ffffffffbfffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefff7ffffffffffffffffffffffdfffffffffffffffefffffbfffefffffffffffffffffffbffffdfffffffffffffffffffff7fffffffffffffffbffffffeffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7cff7fffffffffffffffffffeffbfeffffffdfffffffffffffffffdffffffffffffffffeffffdfbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfbfff7fffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffff7ffffffffffffeffffffffffffffffff7ffffff3fffff7fffeddffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffd7fffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffbfbfffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffff7fffffffeffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffbffefffffffffeff7ffffffffffffffefffffffdfffffffffffffffffffbfffffffffefffffdfffffffffffffffffffff7fffffffffffbffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffefbfffffffffbfffdfffffffffffffbfffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefff7ffffffbffffffffffffffedfffffffffffffffefffffbfffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff1fffdffffffffffffffffffbfffebffffff7fffffffffffffffff7ffffffffffffffffbffff7ffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffefffdffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffdfffffffffffbfffffffffffffffffffdffffffcfffffdffb77ffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffff7fdffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffefefffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffdffffffbfffffffffffffffffffffffffffbffffffffffffffffffffff7fffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffeefffffffffffffffffffffffffffffffbffefffffffffeff7ffffffffffffffefffffffdfffffffffffffffffffbfffffffffefffffdfffffffffffffffffffff7fffffffffffbffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffddffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffbffffffffffbf7ffffffffffeffffffffffffff7ffdfff7ffffffffbfffffffffeffffffffeffffffffffefdfffffffffbfffffffffffffffdf7ffffdffffffffeffffffffbfffffffffffffffffffffffffdfffffffffffffffffffffffefefffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffefff7ffffffffffffffffffffffdfffffffffffffffefffffbfffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff1fffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffbffffffffffffffffffffffffffffffffefbfffffffffbfffdfffffffffffffbfffffff7fffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffdfffffffffffffffffffff7fffffffffffffffbffffffeffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7cff7fffffbffffffffffffffffffffffffffffffffefbfffffffffbfffdfffffffffffffbfffffff7fffffbffffffffffbf7ffffffffffeffffffffffffff7ffdfff7ffffffffbfffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff1fffdffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffefffdffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffbfeffffffdfffffffffffffffffdffffffffffffffffeffffdfbffffffffbffffffffffbf7ffffffffffeffffffffffffff7ffdfff7ffffffffbfffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffff7ffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffefbfffffffffbfffdfffffffffffffbfffffff7fffffbffffffffffbf7ffffffffffeffffffffffffff7ffdfff7ffffffffbfffffffffeffffffffeffffffffffefdfffffffffbfffffffffffffffdf7ffffdffffffffeffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffdfffffffffffffffffffff7fffffffffffffffbffffffeffbffffffffffffffffffffefff7ffffffffffffffffffffffdfffffffffffffffefffffbfffefffffffffffffffffffbffffdfffffffffffffffffffff7fffffffffffffffbffffffeffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7cff7fffffffffffffffffffeffbfeffffffdfffffffffffffffffdffffffffffffffffeffffdfbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffefffdffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfbfff7fffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffff7ffffffffffffeffffffffffffffffff7ffffff3fffff7f7feddfffffffffffeffffffffffdfffffffffffbfffffffffffffffffffdffffffcfffffdffb77ffffffffffffffffffffffffffffffffffffd7fffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffff7fdffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffd7fffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffbfbfffffffffffffff7fffffffffffffffffffffffffffffffdfffffffffffffffffffffffefefffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffdffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffeefffffffffffffffffffffffffffffffbffefffffffffeff7ffffffffffffffefffffffdfbffffffffffffffffffffffffffffffffefbfffffffffbfffdfffffffffffffbfffffff7ffefffffffffffffffffffffffffffffffbffefffffffffeff7ffffffffffffffefffffffdfbffffffffffffffffffffffffffffffffefbfffffffffbfffdfffffffffffffbfffffff7ffffffffffffffffffffeffffffffbfffff7ffffffffffffffffffffffdfffffffffffeffffffffffffffffffffffbfffffffffefffffdfffffffffffffffffffff7fffffffffffbffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffefff77ffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff1fffdffffffffffffffffffbfffebffffff7fffffffffffffffff7ffffffffffffffffbffff7ffeffffffffffffffffffeffbfeffffffdfffffffffffffffffdffffffffffffffffeffffdfbfffffffffffffffffffffffffffffffffffffffffffffffffdfbfff7fffffffeffffffffffffffbffffffffffffffffffffffffffffffffefbfffffffffbfffdfffffffffffffbfffffff7ffefffffffffffffffffffffffffffffffbffefffffffffeff7ffffffffffffffefffffffdfffffeffffffffffefdfffffffffbfffffffffffffffdf7ffffdffffffffeffffffffbffffffffbffffffffffbf7ffffffffffeffffffffffffff7ffdfff7ffffffffbfffffffffeffffffffffffffffffeffbfeffffffdfffffffffffffffffdffffffffffffffffeffffdfbfffffffffffffffffffffffffffffffffffffffffffffffffdfbfff7fffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffefffdffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffdffffffffffeffffffffffefdfffffffffbfffffffffffffffdf7ffffdffffffffeffffffffbffffffffbffffffffffbf7ffffffffffeffffffffffffff7ffdfff7ffffffffbfffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff1fffdffffffffffffffffffbfffebffffff7fffffffffffffffff7ffffffefffffffffbffff7ffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffdfffffffffffbfffffffffffffffffffdffffffcfffffdffb77ffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffff7fdffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffefefffffffffffffffdffffffffffffffffffffffffffffff7fffffffffffffffffffffffbfbfffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffff7fffffffaffffffffffffffffffffffffffffffffefbfffffffffbfffdfffffffffffffbfffffff7ffefffffffffffffffffffffffffffffffbffefffffffffeff7ffffffffffffffefffffffdfffffffffffffffffffbfffffffffefffffdfffffffffffffffffffff7fffffffffffbfffffffffffffffffffffffeffffffffbfffff7ffffffffffffffffffffffdfffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff1fffdffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffdfffffffffffffffffffffffefefffffffffffffffdffffffffffffffffffffffffffffbfffffffffefffffdfffffffffffffffffffff7fffffffffffbffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffefdfffffffffbfffffffffffffffdf7ffffdffffffffeffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffdfffffffffffffffffffff7fffffffffffffffbffffffeffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7cff7ffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffff1fffdffffffffffffffffffbfffebffffff7fffffffffffffffff7ffffffffffffffffbffff7ffeffffffffffffffffffeffbfeffffffdfffffffffffffffffdffffffffffffffffeffffdfbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffd7fffffffff7fffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffff7fdffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffefefffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffbbffffffffffffffffffffffffffffffffefbfffffffffbfffdfffffffffffffbfffffff7ffffffffffffffffffffeffffffffbfffff7ffffffffffffffffffffffdfffffffffffeffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffefffffdfffffffffffffffffffff7dffffffffffbfffffffffffffffffffffffeffffffffbfffff7ffffffffffffffffffffffdfffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7cff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffefffbffffffffffbf7ffffffffffeffffffffffffff7ffdfff7ffffffffbfffffffffefffffbffffdfffffffffffffffffffff7fffffffffffffffbffffffeffbffffffffffffffffffffefff7ffffffffffffffffffffffdfffffffffffffffefffffbfffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff1fffdffffffffffffffffffbfffebffffff7fffffffffffffffff7ffffffffffffffffbffff7ffeffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfbfff7fffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffd7fffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffbfbfffffffffffffff7fffffffffffefffffffffffffffffffffffffffffffbffefffffffffeff7ffffffffffffffefffffffdfffffffffffffffffffbfffffffffefffffdfffffffffffffffffffff7fffffffffffbffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff1fffdffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffefffdffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfbfff7fffffffeffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffbfbfffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffff7fffffffaffffffffffffffffffffffffffffffffefbfffffffffbfffdfffffffffffffbfffffff7ffefffffffffffffffffffffffffffffffbffefffffffffeff7ffffffffffffffefffffffdfffffffffffffffffffbfffffffffefffffdfffffffffffffffffffff7fffffffffffbfffffffffffffffffffffffeffffffffbfffff7ffffffffffffffffffffffdfffffffffffeffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffbffffddffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffdfffffffffffffffffffff7fffffffffffffffbffffffeffbffffffffffffffffffffffffffffffffbfffebffffff7fffffffffffffffff7ffffffffffffffffbffff7ffeffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffdfffffffffffffffffffffffefefffffffffffffffdfffffffffffbffffdfffffffffffffffffffff7fffffffffffffffbffffffeffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffefffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfff3',
caribbean:'204.241.fff7fffdffdfffeffffff7fffffbfffffffffffffffffffffffffffeffffbfbf2bdffbf7ffffefffffffff7fffff7fdffffffffffffffffbbfffffffff3f4bbffffefffffffbfffffffefffffffffffffffffffffffdfffff7fffe5ffcfffdfffbfffffffffeffffffbffffffefffffffffffffefff7fffff7fffdfffff7dfffbfffffffffffffffffffffffffffffffffffffffbffffffff9ffffffffffffffffffffffffffffffff7ffffffffffffbffffbdfffffff3bffffff7fffffffffffffffffffffffffffffffffffbfffffffffbfffffffffeffffffffffffffffff9ffffffffffffffffeffffffeffffbffffffc3deefffbffffffffeffffffbfffffffffffffffffffffff7ffffffdffffffeffbffbfffdfffffffeffff7fffffffffffffffffffffffffffdffff7f7f56bff7ffefffdffffffffffefffffebffffffffffffffff77fffffffffffdcfffffffef7fdfffffffffffd7fffeffffffffffffffdfcffff9ffffdbef9fffbfff7fffffffffdffffff7ffffffdfffffffffffffdffffeffffff97addfff7ffffffffdffffff7ffffffffffffffffffffffffefffffbfffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffff7ffefffffffffffffffffffffffffffefffffffffffffffffeffffffffdfd79deffdfbfff7ffffffffffbfffffbfeffffffffffffffffddfffffffbffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffefbfefffffffffffffffffffffffffffefffffffffffffffffffffffefffffbfffeffeff7fffffffbfffffdffffffffffffffffffffffffff7fffffefffffffffffdfffffffffffffffbffffffffffffffffeffffffffefffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffbf3fffffff7ffffffffffffffffffff7ffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffeb7df3fff7ffffeffffffffbfffffffefffffbfffffffffffffbffffdffbfff3f4bbffffeffffeffbfffffffefffffffffffffffffffffffdfffff7fffff7ffefffffffffffffffffffffffffffefffffffffffffffffeffffffffffffceffffffdfffffffffffffffffffffffffffffffffffefffffffffaffeffbffffffafff7fffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff9ffffffffffffffffffffffffffffffff7ffffffffffffbffffbdfffffff6effffff7ffbfefffffffffffebff7fffffffffffffffe7effffcfffffffffffeffffffffffffffffff9ffffffffffffffffeffffffeffffbffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfbf2bdffbf7ffffefffffffff7fffff7fdffffffffffffffffbbfffffff7ffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffdf7fdfffffffffffffffffffffffffffdfffffffffffffffffffffffdfffff7fffdffdfffeffffff7fffffbfffffffffffffffffffffffffffeffffdfffffffffffbfffffffffffffff7ffffffffffffffffdffffffffdfffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f7efffffffeffffffffffffffffffffeffffffffffffffffffffffffffffffffefffff7fffffffffffffffffffffffffffffffffffffffffffffffb7df3fff7ffffeffffffffbfffffffefffffbfffffffffffffbffffdffffff3f4bbffffefffffffbfffffffefffffffffffffffffffffffdfffff7fffff7ffefffffffffffffffffffffffffffefffffffffffffffffeffffffffffffceffffffdfffffffffffffffffffffffffffffffffffefffffffffeffeffbffffffafff7fffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffcffffffffffffffffffffffffffffffffbffffffffffffdffffdeffffffffffbffffffffffffffffff7efffffffffffffffbffffffbfffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f7f56bff7ffefffdffffffffffefffffebffffffffffffffff77fffffffffff7effffffffffffffffffffffffffffffffdffffffffffffeffff6ffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffbffffffafff7fffffffffffffffffffffffffffffffffffffff7ffffffff3fffffffffffffffffffffffffffffffffefffffffffff7ffff7bfffffffdcfffffffef7fdfffffffffffd7fffeffffffffffffffdfcffff9ffffffffcffffffffffffffffffffffffffffffffbffffffffffffdffffdefffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdff7ff7fffbfffffffdfffffeffffffffffffffffffffffffffbffffffff7effffffffffffffffffffffffffffffffdffffffefffffeffff6ffffffffceffffffdfffffffffffffffffffffffffffffffffffefffffffffefff97addfff7ffffffffdffffff7fffffffffffffffdffffffffefffffbfffdff7ffffff5ffffefffffffffffffffffffffffffffffffffffffffefffffff7effffffffffffffffffffffffffffffffdffffffffffffeffff6fffffff7fffdffdfffeffffff7fffffbfffffffffffffffffffffffffffeffffbfbf2bdffbf7ffffefffffffff7fffff7fdffffffffffffffffbbfffffff7ffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffdf7fdfffffffffffffffffffffffffffdfffffffffffffffffffffffdfffbffebfffffffffffffffffffffffffffbfffffffffffffffffffffffbfff7ffd7fffffffffffffffffffffffffff7fffffffffffffffffffffff7ffffefbfefffffffffffffffffffffffffffefffffffffffffffffffffffefffffbfffeffeff7fffffffbfffffdffffffffffffffffffffffffff7ffffffff7fffdffdfffeffffff7fffffbfffffffffffffffffffffffffffeffffdfffffffffffbfffffffffffffff7ffffffffffffffffdffffffffdfffffbfffffffffff7ffffffffffffffffefffffffffffffffbffffffffbfffff7ffffffffffffefffffffffffffffdfffffffffffffff7ffffffff7fffffffff7dfffffffffffffffffffffffffffffffffffffffffffffffffffffffffdf9fffffffbffffffffffffffffffffbffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffe5ffcfffdfffbffdffffffeffffffbffffffefffffffffffffeffb7fffffdbef9fffbfff7fffffffffdffffff7ffffffdfffffffffffffdffffeffffb7df3fff7ffffeffffffffbfffffffefffffbfffffffffffffbffffdffffff3f4bbffffefffffffbfffffffefffffffffffffffffffffffdfffff7ffff7e967ffffdfffffff7fffffffdfffffffffffffffffffffffbffffffeffffc3deefffbffffffffeffffffbfffffffffffffffffffffff7ffffffdffff97addfff7ffffffffdffffff7ffffffffffffffffffffffffefffffbfffffbf7fffffffffffffffffffffffffff7fffffffffffffffff7ffffffffffff76fffffffeffffffffffffffffffffffffffffffffff7fffffffff7ff7fffdfffff7dfffbfffffffffffffffffffffffffffffffffffffffbfffffffffffffffffff7fffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffff7effffffffffffffffffffffffffffffffdffffffffffffeffff6ffffffffcffffffffffffffffffffffffffffffffbffffffffffffdffffdeffffff73fffffffbffd7fffffffffff7fdffbffffffffffffff7f3ffff7effffffffff7fffffffffffffffffffcfffffffffffffff7ffffff7fffffdfffffffffffeffffffffffffffffff9ffffffffffffffffeffffffeffffbffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffbffbfffdfffffffeffff7fffffffffffffffffffffffffffdffff7f7f56bff7ffefffdffffffffffefffffebffffffffffffffff77ffffffffefebc6fffefdfffbffffffffffdfffffd7fffffffffffffffffeefffffffffefcfffffffdffffffffffffffffffffdffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffff3f4bbffffefffffffbfffffffefffffffffffffffffffffffdfffff7fffbfffefffffbefffdfffffffffffffffffffffffffffffffffffffffdffffffffcffffffffffffffffffffffffffffffffbffffffffffffdffffdefffffff9ffffffffffffffffffffffffffffffff7ffffffbfffffbffffbdfffffff6effffff7ffbfefffffffffffebff7fffffffffffffffe7effffcffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffdffdfffeffffff7fffffbfffffffffffffffffffffffffffefffffff73fffffffbffd7fffffffffff7fdffbffffffffffffff7f3ffff7efffff3f4bbffffefffffffbfffffffefffffffffffffffffffffffdfffff7ffffff7effffffffffffffffffffffffffffffffdffffffffffffeffff6fffffffb9fffffffdffebfffffffffffbfeffdffffffffffffffbf9ffff3ffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffff7f7f56bff7ffefffdffffffffffefffffebffffffffffffffff77ffffffffefebc6fffefdfffbffffffffffdfffffd7fffffffffffffffffeeffffffffbffebfffffffffffffffffffffffffffbfffffffffffffffffffffffbffffffeffbffbfffdfffffffeffff7fffffffffffffffffffffffffffdffffffffdff7ff7fffbfffffffdfffffeffffffffffffffffffffffffffbffffffffbfffeffeff7fffffffbfffffdffffffffffffffffffffffffff7fffffefffffffffffdfffffffffffffffbffffffffffffffffeffffffffefffffdfffffffffffbfffffffffffffff7ffffffffffffffffdffffffffdfffffffbf3fffffff7ffffffffffffffffffff7fffffffffffffffffffffffffffe5ffcfffdfffbfffffffffeffffffbffffffefffffffffffffefff7fffffdbef9fffbfff7fffffffffdffffff7ffffffdfffffffffffffdffffeffffff97addfff7ffffffffdffffff7ffffffffffffffffffffffffafffffbffff3f4bbffffefffffffbfffffffefffffffffffffffffffffffdfffff7ffff7e967ffffdfffffff7fffffffdfffffffffffffffffffffffbffffffeffffc3deefffbffffffffeffffffbfffffffffffffffffffffff7ffffffdffff97addfff7ffffffffdffffff7ffffffffffffffffffffffffefffffbfffffbf7fffffffffffffffffffffffffff7fffffffffffffffff7ffffffffffff76fffffffeffffffffffffffffffffffffffffffffff7fffffffff7ff7fffdfffff7dfffbfffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffff3fffffffffffffffffffffffffffffffffefffffffffff7ffff7bfffffff7effffffffffffffffffffffffffffffffdffffffffffffeffff6ffffffffcffffffffffffffffffffffffffffffffbffffffffffffdffffdefffffff9ffffffffffffffffffffffffffffffff7ffffffffffffbffffbdfffffff3fffffffffffffffffffffffffffffffffefffffffffff7ffff7bfffffff7effffffffffffffffffffffffffffffffdffffffffffffeffff6fffffffb9fffffffdffebfffffffffffbfeffdffffffffffffffbf9ffff3fffffffffffbffffffffffffffffff7efffffffffffffffbffffffbfffffeffffffffff7fffffffffffffffffffcfffffffffffffff7ffffff7fffffdffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffdfffffffffffffffffffffffffffff7ffd7fffffffffffffffffffffffffff7fffffffffffffffffffffff7ffffffdff7ff7fffbfffffffdfffffeffffffffffffffffffffffffffbffffffffbfffeffeff7fffffffbfffffdffffffffffffffffffffffffff7ffffffff7fffdffdfffeffffff7fffffbfffffffffffffffffffffffffffeffffffdf9fffffffbffffffffffffffffffffbffffffffffffffffffffffffff7faf7efffefffdffffffff7fffffffdfffff7fffffffffffff7ffffbffffff7e967ffffdfffffff7fffffffdfffffffffffffffffffffffbffffffeffffffceffffffdfffffffffffffffffffffffffffffffffffefffffffffeffeffbffffffafff7fffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffdcfffffffef7fdfffffffffffd7fffeffffffffffffffdfcffff9fffffffb9fffffffdffebfffffffffffbfeffdffffffffffffffbf9ffff3ffffbfbf2bdffbf7fff7efffffffff7fffff7fdffffffffffffffffbbfffffff7f7f56bff7ffefffdffffffffffefffffebffffffffffffffff77ffffffffefebc6fffefdfffbffffffffffdfffffd7fffffffffffffffffeeffffffffff7fffdffdfffeffffff7fffffbfffffffffffffffffffffffffffeffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffdff3f4bbffffefffffffbfffffffeffffffffffffffff7ffffffdfffff7fffff7ffefffffffffffffffffffffffffffefffffffffffffffffeffffffffffffceffffffdfffffffffffffffffffffffffffffffffffefffffffffefffff9dffffffbfffffffffffffffffffffffffffffffffffdfffffffffdffdff7ffffff5ffffefffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffff9ffffffffffffffffffffffffffffffff7ffffffffffffbffffbdfffffff3fffffffffffffffffffffffffffffffffefffffffffff7ffff7bfffffff7effffffffffffffffffffffffffffffffdffffffffffffeffff6ffffffffcffffffffffffffffffffffffffffffffbffffffffffffdffffdeffffff73fffffffbffd7fffffffffff7fdffbffffffffffffff7f3ffff7efffffff6effffff7ffbfefffffffffffebff7fffffffffffffffe7effffcfffffffdcfffffffef7fdfffffffffffd7fffeffffffffffffffdfcffff9fffffffb9fffffffdffebfffffffffffbfeffdffffffffffffffbf9ffff3fffffffffffbffffffffffffffffff7efffffffffffffffbffffffbfffffeffffffffff7fffffffffffffffffffcfffffffffffffff7ffffff7fffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffefbfefffffffffffffffffffffffffffefffffffffffffffffffffffefffffbfffeffeff7fffffffbfffffdffffffffffffffffffffffffff7fffffdbef9fffbfff7fffffffffdffffff7ffffffdfffffffffffffdffffeffffbfbf2bdffbf7ffffefffffffff7fffff7fdffffffffffffffffbbfffffff7ffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffbfffeffeff7fffffffbfffffdffffffffffffffffffffffffff7ffffffffb9fffffffdffebfffffffffffbfeffdffffffffffffffbf9ffff3ffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffff3f4bbffffefffffffbfffffffefffffffffffffffffffffffdfffff7fffff7ffefffffffffffffffffffffffffffefffffffffffffffffeffffffff',
dutch:'219.217.ffffffffffffffffffffffffffffffffffffffffffffffffffffffbbfffffffdffff7fffffffffffbfffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffeffffdfffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffaeffffefffffffffffffffffffffffffdffffffffffffffffffffffdfff7ffffbffdfffffffffffffffffffffffffffffffffffffffffbffffefff7ffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffff7fffffffffff7fffffefffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffbffff7fffffbffffffffffffffffffffffffffffffffffffffffffeeffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffaeffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefff7ffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffefff7ffbfffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffbffff7ffffff7fffffffffffffffffffffffffffffffffffffffffddfffffffeffffbfffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffeffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff77fffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffff75ffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffbffffffffffffffffffffffffffffffefffffffffffffffffffefffbffffdffefffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffeffffdffffffdfffffffffffffffdffffffffffffffffffffffff77fffffffbfffffeffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffdffffffffffffffffffffffffffffefff7ffffffffffffffffffffffffffffffdfffffffffffffffffffdfff7ffffbffdffffffffffffffffffffffffffffffffffffffffbbfffffffdffff7fffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeeffffffffffffffffffffffffffffffffffffffffffffffffffffddffffffffffffffffffffffffffffffffffffffffffffffffffffbbffffffffffffffffffffffffffffffffffffffffffffffffffff77fffffffffffffffffffffffffffffffffffffffffffffffffffffeeffffffffffffffffffffffffffffffffffffffffffffffffffffddffffffffffffffffffffffffffffffffffffffffffffffffffffbbffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffff75ffff7ffffffffffffffffffffffffffffffffffffefffffffffffaeffffefffffffffffffffffffffffffffffffffffffffffffffff5dffffdfffffffffffffffffffffffffffffffffffffffffffffffbaffffbfffffffffffffffffffffffffffffffffffffffffffffff75ffff7ffffffffffffffffffffffffffffffffffffffffffffffffaeffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffefffffffffffffffffffffffffffffbffffffffffffffffffbffffdfffffffffffffffffffffffffffff7ffffffffffffffffff7ffffbffffffffffffffffffffffffffffffeffffffffffffffffffefff7ffffffffffffffffffffffffffffffdffffffffffffffffffdffffefffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffdffffef7ffffffffffffffffffffffffffffffffffffffffffefffbffffdffefffffffffffffffffffffffffffffffffffffffffdfff7ffffbffdfffffffffffffffffffffffffffffffffffffffffbffffefff7ffbfffffffffffffffffffffffffffffffffffffffff7ffffdffffef7ffffffffffffffffffffffffffffffffffffffffffefffbffffdffefffffffffffffffffffffffffffffffffffffffffdfff7ffffbffdfffffffffffffffffffffffffffffffffffffffffbffffefff7ffbfffffffffffffffffffffffffffffffffffffffff7ffffdffffef7ffffffffffffffffffffffffffffffffffffffffffefffbffffdffefffffffffffffffffffffffffffffffffffffffffdfff7ffffbffdfffffffffffffffffffffffffffffffffffffffffbffffefff7ffbfffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffff7fffffeffffffefffffffffffffffffffffffffffffffffffffffffeffffdffffffdfffffffffffffffffffffffffffffffffffffffffdffffbffffffbfffffffffffffffffffffffffffffffffffffffffbffff7ffffff7fffffffffffffffffffffffffffffffffffffffff7fffffeffffffeffffffffffffffffffffffffffffffffffffffffbbfffffffdffff7fffffffffffbfffffffffffffffffffffffffff77fffffffbfffffeffffffffff7fffffff7ffffffffffffffffffffeeffffff7fffffdfffffffffffefffffffffffffffffffffffffffddfffffffeffffbfffffffffffdfffffffffffffffffffffffffffbbfffffffdffff7fffffffffffbfffffffffffffffffffffffffff77fffffffbfffffeffffffffff7ffffffffffffffffffffffffffffeeffffff7fffffdfffffffffffefffffffffffffffffffffffffffddffffff7effbfbfffffffffffdfffffffffffffffffffffffffffbbfffffffdffff7fffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffdfffffff7ffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffefffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffdffffbfffffdffffffffffffffffffffffffffffffffffffffffffbffff7fffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffddffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffff77fffffffffffffffffffffffffffffffffffffffffffffffffffffeeffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffff75ffff7ffffffffffffffffffffffffffffffffffffffffffffffffaeffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffefffffffffffffffffffffffffffffbffffffffffffffffffbffffdfffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffbffffdffefffffffffffffffffffffffffffffffffffffffffdfff7ffffbffdfffffffffffffffffffffffffffffffffffffffffbffffefff7ffbfffffffffffffffffffffffffffffffffffffffff7ffffdffffef7fffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffeffffdffffffdfffffffffffffffffffffffffffffffffffffffffdffffbffffffbfffffffffffffffffffffffffffffffffffffffffeeffffff7fffffdfffffffffffefffffffefffffffffffffffffffddfffffffeffffbfffffffffffdfffffffffffffffffffffffffffbbfffffffdffff7fffffffffffbfffffffffffffffffffffffffff77fffffffbfffffeffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffdfffffeffffffffffffffffffffffffffffffffffffffffffdffffbfffffdffffffffffffffffffffffffffffffffffffffffffbffff7fffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7',
india:'304.221.eafbeedbbdfe44df0fdeb7b7dffbbf7ffe6ff5fbf7ffdbfbffdfbffb44ec5a6fbeb3ccf3f56f7d7cdfffffffff7ffffbfef35dffebffff7bddff7feffffbfffbeffffffffffbffffffffffafdffffffdffffffb5fffffbddff73fbffeffffbefffffffbfff7ffdfbfffffff5fffff30dffe7ffffd861ffbffbffffdffffffffffffb7f5fbdffffffffffd5f7ddb77bfd98af1ebd7f6faff77ffefddefbe7ffefb7f7ffbf7ff79ddff5feffffbfffbeffffffffffbffffffffffafdffffffdfffff77df57fedde772ae78f6fdbdbeffddfbf77bffafdfbffedfdffefdff5227e25bf5fd16ef9f2bfbe3eefffffffffbffffd7ff9aef7fdfffff5efbdfff7ff7fbfffffbfefdffffffffffffffdffffffffffffffffdaffeffdaeffb9fdf7fffff5ffffffffdfffbffefdfffffffaffffff6eff7fbfdff77dbfffffffffffbfffffffffff7fbffffff5fbffffeafbeedbbdfe44df0fdeb7b7dffbbf7ffe6ff5fbf7ffdbfbffdfbfffffffffffffffffffffffffffffffffffffffffffffffffffffffff798c9b4de7d7789f7ebcefaf8bffffffffffefff7fdf7aaffd7ffffffffefffffffffffffffffffbbfffffffffffffffffffff7ffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffdfffffffefffdfffffffffffffefffffffffffffefffffffffffff73fffbfdfeffbfedfffffffffffdfffffffffffbfdffffffbfdfffffffffbffffff77ffffffffffbffffffffffffffffbfffffffffffffffeffffffffffffffffffffffffffffffffffffff7ffffffffffffff7effdf6effff4dfffffbffbbf7fffffffffff6fbffffffffffffefbfcffefefffff9fffeffffbfffffffffffffffffffdfffbfffffffff18ef7fbffff64b8ffdffdffffeffffffffffffdbfafdeffffffffff5227e25bf5fd16ef9f2bfbe3eefffffffffbffffd7ff9aef7fdffffffff7ffffffffdfffeffffffefffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffff7fffbffffffbfffffffffffffbffffffffffffffffffffffffffffffeefbfffffffeffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffddfffffffffffffffffffffbfffffffffffefffffffffffffffffffbbfffffffffffffffffffff7fffffffffffffff7ffefaefffffffdffffffffffffffffffffffffffffffffffb9fffdfe7fffd7fefffffffffffefffffffffffdfeffffffdfefffffffffdffffffbbffffffffffdffffffffffffffffdffffffffffffff7fffffffffffffffffffffffffffffffffffffffbffffffffffffff7ffff7ffffff67fffffffffeffffffffffffffff7ffffefffffffff5efbdfff7ff7fbfffffbfefdffffffffffffffdffffffffffffffff73fffbfdfeffbfedfffffffffffdfffffffffffbfdffffffbfdffffffffffefffff7f7fffffffffffffffffffffffffffffffffffffffffffff7fffffffeefffffffff7ffffffffffffffff7ffffffffffffff7effdf6effff4dfffff3ffbbf7fffffffffff6fbffffffffffffefbfcffefefffff9fffeffffffffffffffffffffffffdfffbffffffffff3ff9fefbffd57affdfffdfffffbffffffffffdffffff3b7dfbffff7ffff7f7ffefaefffffffdfffffffffffffffffffffffffffffffffbdeeffb7fffffdfff5fffffffffffdfffffffff7dfeffffffeffffffffffffffffffbbffeffffffbffffffffffffffffffffffffffffff77df57fedde772ae78f6fdbdbeffddfbf77bffafdfbffedfdffefdffeafbeedbbdfe44df0fdeb7b7dffbbf7ffe6ff5fbf7ffdbfbffdfbfff5efbdfff7ff7fbfffffbfefdffffffffffffffdffffffffffffffffdafffffdeeffb9fdf7fffff5ffffffffdfffbffefdfffffffaffffff3ff9fefbffd57affdfffdfffffbffffffffffdffffff3b7dfbffff5227e25bf5fd16ef9f2bfbe3eefffffffffbffffd7ff9aef7fdffffbdeeffb7fffffdfff5fffffffffffdfffffffff7dfeffffffeffffff04ffbfdfff73a5cff6ffefff7fffffffffffffed7df6fffffffffff219379adfafe03ffc79df5f17ffffffffffdffffebff45ffbfeffff7beffff7bbfff6e7ffdffff7dfffffff7ffffefbf7fffffffbeffffffcf7ebffef77d9ef7fff7ffffffefffffffff7fffffffce5ffefff798c9b4de7d7789f7ebcefaf8bffffffffffefff7fdf7aaffd7ffff77df57fedde772ae78f6fdbdbeffddfbf77bffafdfbffedfdffefdffe3ffbfbfffff7effbffffffffffffffffffffffff7ffffeffffffffb44ec5a6fbeb3ccf3f56f7d7cdfffffffff7ffffbfef35dffebffffbbefab7fe6fb315f3c7bfede5fffeefdfbbdf7dfefdf7fefef7ffefff7fffffffbfff7fffffffffffffbfffffffffffffbffffffffffffffffffff7ffefaefffffffdfffffffffffffffffffffffffffffffffd5f7ddb77bfd98af1ebd7f6faff77ffefddefbe7ffefb7f7ffbf7ffffdffffdfffffbddffffffffbfffffffffffffffffdfffbfffffffffb5fffffbddff73fbffeffffbefffffffbfff7ffdfbfffffff5fffff5227e25bf5fd16ef9f2bfbe3eefffffffffbffffd7ff9aef7fdffff70affdfefffb1d2ef7ff7ffffbffffffffffff7febe7bffffffffffff9ffc7ffdffea3dffefffefffffdffffffffffeffffff9dbefdfffffffffbffffff77ffffffffffbffffffffffffffffbffffffffffffffdcfffe7fbfffeb7fffffffffff7ffffffffffffe7fffffffe7ffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffff7ffffffbfbffffffffffffffffffffffffffffffffffffffffffffffefffff7f7ffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffff7fffffffffffffffcf7ebffef77d9ef7fff7ffffffefffffffff7fffffffce5ffefff798c9b4de7d7789f7ebcefaf8bffffffffffefff7fdf7aaffd7ffffffffffffbf7f75ffffffffeffffffffffffffffffffffffffffffffffffffffffffffeefbfffffffefffffffffffffffffffffffffffffff5efbdfff7ff7fbfffffbfefdffffffffffffffdfffffffffffffffffbfffffffdfffbfffffffffffffdfffffffffffffdffffffffffffff6eff7fbfdff7fdbfffffffffffbfffffffffff7fbffffff7fbfffffffff7fffffffeefdfffffff7ffffffffffffffff7ffffffffffffff7effdf6effff4dfffffbffbbf7fffffffffff6fbffffffffffffefbfcffefefffff9fffeffffffffffffffffffffffffdfffbffffffffffffffbffffff77ffffffffffbffffffffffffffffbffffffffffffffdcfffe7fbfffeb7fffffffffff7ffffffffffffe7fffffffe7ffff70affdfefffb1d2ef7ff7ffffbffffffffffff7febe7bffffffffff798c9b4de7d7789f7ebcefaf8bffffffffffefff7fdf7aaffd7fffff18ef7fbffff64b8ffdffdffffeffffffffffffdbfafdeffffffffffeafbeedbbdfe44df0fdeb7b7dffbbf7ffe6ff5fbf7ffdbfbffdfbffb44ec5a6fbeb3ccf3f56f7d7cdfffffffff7ffffbfef35dffebffffffbfffffffdfffbfffffffffffffdfffffffffffffdfffffffffffffb5fffffbddff73fbffeffffbefffffffbfff7ffdfbfffffff5ffffff7ef3fdf7ffbbe4ffbfffbfffff7ffffffffffbffffff76faf7ffffb44ec5a6fbeb3ccf3f56f7d7cdfffffffff7ffffbfef35dffebffff798c9b4de7d7789f7ebcefaf8bffffffffffefff7fdf7aaffd7fffff6bbfffedffff7fff7dffffffffff7ffffffffff5fbffffffbffffffeafbeedbbdfe44df0fdeb7b7dffbbf7ffe6ff5fbf7ffdbfbffdfbffd5f7ddb77bfd98af1ebd7f6faff77ffefddefbe7ffefb7f7ffbf7ffffffffdffffffbbffffffffffdffffffffffffffffdfffffffffffff219379adfafe03ffc79df5f17ffffffffffdffffebff45ffbfefffff3fffe73ffff7aefffffdffddfbffffffffff7bfdfffffffffff7ffffcf7ebffef77d9ef7fff7ffffffefffffffff7fffffffce5ffefffffbfffffffffffffffffffffffffdfffffffffffffdfbfffffffffff219379adfafe03ffc79df5f17ffffffffffdffffebff45ffbfefffff7ef3fdf7ffbbe4ffbfffbfffff7ffffffffffbffffff76faf7fffff5efbdfff7ff7fbfffffbfefdffffffffffffffdfffffffffffffff798c9b4de7d7789f7ebcefaf8bffffffffffefff7fdf7aaffd7ffffff9ff7fb9ffff35ffffffeffeefdffffffffffbdfefffffffffffbff30dffe7ffffd861ffbffbffffdffffffffffffb7f5fbdffffffffffb44ec5a6fbeb3ccf3f56f7d7cdfffffffff7ffffbfef35dffebffffffdffffdfffffbddffffffffbfffffffffffffffffdfffbfffffffff18ef7fbffff64b8ffdffdffffeffffffffffffdbfafdefffffffffff7ef3fdf7ffbbe4ffbfffbfffff7ffffffffffbffffff76faf7fffff5efbdfff7ff7fbfffffbfefdffffffffffffffdffffffffffffffff73fffbfdfeffbfedfffffffffffdfffffffffffbfdffffffbfdfffffbffffbfffff7bbffffffff7fffffffffffffffffbfff7fffffffffe3ffbfbfffff7effbffffffffffffffffffffffff7ffffeffffffffd5f7ddb77bfd98af1ebd7f6faff77ffefddefbe7ffefb7f7ffbf7ff798c9b4de7d7789f7ebcefaf8bffffffffffefff7fdf7aaffd7ffffffffffbffffff77ffffffffffbffffffffffffffffbfffffffffffffeafbeedbbdfe44df0fdeb7b7dffbbf7ffe6ff5fbf7ffdbfbffdfbfff5efbdfff7ff7fbfffffbfefdffffffffffffffdffffffffffffffffbcf7bffffeffe7fffff7fdfbffffffffffffffbffffffffffffffffb5fffffbddff73fbffeffffbefffffffbfff7ffdfbfffffff5fffffe3ffbfbfffff7effbffffffffffffffffffffffff7ffffeffffffff70affdfefffb1d2ef7ff7ffffbffffffffffff7febe7bffffffffffff9ffc7ffdffea3dffefffefffffdffffffffffeffffff9dbefdfff77df57fedde772ae78f6fdbdbeffddfbf77bffafdfbffedfdffefdffeafbeedbbdfe44df0fdeb7b7dffbbf7ffe6ff5fbf7ffdbfbffdfbffd5f7ddb77bfd98af1ebd7f6faff77ffefddefbe7ffefb7f7ffbf7ffbbefab7fe6fb315f3c7bfede5fffeefdfbbdf7dfefdf7fefef7ffefffbffffbfffff7bbffffffff7fffffffffffffffffbfff7fffffffffffeffffff7ffffeffffffffffff7fffffffffffff7fffffffffffffffdfffffffefffdfffffffffffffefffffffffffffefffffffffffff73fffbfdfeffbfedfffffffffffdfffffffffffbfdffffffbfdfffffffffbffffff77ffffffffffbffffffffffffffffbfffffffffffff7beffff7bbfff6e7ffdffff7dfffffff7ffffefbf7fffffffbefffff7effdf6effff4dfffffbffbbf7fffffffffff6fbffffffffffffefbfcffefefffff9fffeffffffffbfffffffffffffffdfffbfffffffff18ef7fbffff64b8ffdffdffffeffffffffffffdbfafdeffffffffff5227e25bf5fd16ef9f2bfbe3eefffffffffbffffd7ff9aef7fdffffb44ec5a6fbeb3ccf3f56f7d7cdfffffffff7ffffbfef35dffebffffff9ffc7ffdffea3dffefffefffffdffffffffffeffffff9dbefdffffb5fffffbddff73fbffeffffbefffffffbfff7ffdfbfffffff5ffffffffff7fffffffeefdfffffff7ffffffffffffffff7ffffffffffffff7effdf6effff4dfffffbffbbf7fffffffffff6fbffffffffffffeff04ffbfdfff73a5cffeffefff7fffffffffffffed7df6ffffffffffff6eff7fbfdff7fdbfffffffffffbfffffffffff7fbffffff7fbffffeafbeedbbdfe44df0fdeb7b7dffbbf7ffe6ff5fbf7ffdbfbffdfbfffffbffffffffffffffffffffeefffffffffffffffffffffdffffffffbcf7bffffeffe7fffff7fdfbffffffffffffffbfffffffffffffffff7fffffffbfff7fffffffffffffbfffffffffffffbffffffffffffffdcfffe7fbfffea7fffffffffff7fffffff7ffffe7fffffffe7ffffffffffeffffffddffffffffffeffffffffffffffffefffffffffffffdafffffdeeffb9fdf7fffff5ffffffffdfffbffefdfffffffafffffb5fffffbddff73fbffeffffbefffffffbfff7ffdfbfffffff5ffffff3fffe73ffff7aefffffdffddfbffffffffff7bfdfffffffffff7ffd7ef7f7ffffffcff7fffffffffffffffffffffffffefffdffffffffbfcffefefffff9fffeffffffffffffffffffffffffdfffbfffffffff18ef7fbffff64b8ffdffdffffeffffffffffffdbfafdeffffffffff5227e25bf5fd16ef9f2bfbe3eefffffffffbffffd7ff9aef7fdffffb44ec5a6fbeb3ccf3f56f7d7cdfffffffff7ffffbfef35dffebffff798c9b4de7d7789f7ebcefaf8bffffffffffefff7fdf7aaffd7fffffffffdfffffff7fffbffffffbfffffffffffffbfffffffffffffffffd67fffdbfffffefffafffffffffffefffffffffbe7ffffff7fffffff7effdf6effff4dfffffbffbbf7fffffffffff6fbffffffffffffeffbcf7bffffeffe7fffff7fdfbffffffffffffffbfffffffffffffffffffffbffffff77ffffffffffbffffffffffffffffbfffffffffffff6afbe6dbbdfe44df0fdeb7b7dffbbf7ffe6ff5fbf7ffdbfbffdfbffffeffffefffffdeeffffffffdfffffffffffffffffefffdffffffffffdffffdfffffbddffffffffbfffffffffffffffffdfffbfffffffff79ff6ffffdffdfefffffebf7ffffffffdfffff7ffffffffffffffffffeffffff7ffffeffffffffffff7fffffffffffff7ffffffffffffffb9fffdfe7fffd7fefffffffffffefffffffffffdfeffffffdfefffffffffdffffffbbffffffffffdffffffffffffffffdffffffffffffff9ff7fb9ffff35ffffffeffeefdffffffffffbdfefffffffffffbff30dffe7ffffd861ffbffbffffdffffffffffffb7f5fbdffffffffffffcf7ebffef77d9ef7fff7ffffffefffffffff7fffffffce5ffefff798c9b4de7d7789f7ebcefaf8bffffffffffefff7fdf7aaffd7fffff219379adfafe03ffc79df5f17ffffffffffdffffebff45ffbfeffff5227e25bf5fd16ef9f2bfbe3eefffffffffbffffd7ff9aef7fdffffb44ec5a6fbeb3ccf3f56f7d7cdfffffffff7ffffbfef35dffebffff798c9b4de7d7789f7ebcefaf8bffffffffffefff7fdf7aaffd7fffff219379adfafe03ffc79df5f17ffffffffffdffffebff45ffbfeffffd67fffdbfffffefffafffffffffffefffffffffbe7ffffff7ffffffbdeeffb7fffffdfff5fffffffffffdfffffffff7dfeffffffeffffff73fffbfdfeffbbedfffffffffffdfffffffffffbfdffffffafdfffff9ff7fb97fff35ffffffeffeefdffffffffffbdfefffffffffffbfff7ef3fdf7ffbbe4ffbfffbfffff7ffffffffffbffffff72faf7ffffd5f7ddb77bfd98af1ebd7f6faff77ffefddefbe7ffefb7f7ffbf7ffbbefab7fe6fb315f3c7bfede5fffeefdfbbdf7dfefdf7fefef7ffef77df57fedde772ae78f6fdbdbeffddfbf77bffafdfbffedfdffefdfff2ffdefffbffbfdfffffd7ffeffffffffffffffeffffffffffffffff5efbdfff7ff7fbfffffbfefdffffffffffffffdfffffffffffffffffffff7ffffffbfbffffffffffffffffffffffffffffffffffffffffb5fffffbddff73fbffeffffbefffffffbfff7ffdfbfffffff5fffff30dffe7ffffd861ffbffbffffdffffffffffffb7f5fbdffffffffff70affdfefffb1d2ef7ff7ffffbffffffffffff7febe7bffffffffff798c9b4de7d7789f7ebcefaf8bffffffffffefff7fdf7aaffd7fffff219379adfafe03ffc79df5f17ffffffffffdffffebff45ffbfeffff5227e25bf5fd16ef9f2bfbe3eefffffffffbffffd7ff9aef7fdffffb44ec5a6fbeb3ccf3f56f7d7cdfffffffff7ffffbfef35dffebffff798c9b4de7d7789f7ebcefaf8bffffffffffefff7fdf7aaffd7fffff219379adfafe03ffc79df5f17ffffffffffdffffebff45ffbfefffffffffff7ffefaefffffffdfffffffffffffffffffffffffffffffffffff7ffffffffdfffeffffffefffffffffffffeffffffffffffffffbbefab7fe6fb315f3c7bfede5fffeefdfbbdf7dfefdf7fefef7ffef77df57fedde772ae78f6fdbdbeffddfbf77bffafdfbffedfdffefdffeafbeedbbdfe44df0fdeb7b7dffbbf7ffe6ff5fbf7ffdbfbffdfbffffdfffffffefffdfffffffffffffefffffffffffffeffffffffffffffcffbfdcffff9afffff7ff77ffeffffffffffde7ffffffffffffdf7f9ffdfdfffff3fffdffffffffffffffffffffffffbfff7fffffffff5227e25bf5fd16ef9f2bfbe3eefffffffffbffffd7ff9aef7fdffffb44ec5a6fbeb3ccf3f56f7d7cdfffffffff7ffffbfef35dffebffffbbefab7fe6fb315f3c7bfede5fffeefdfbbdf7dfefdf7fefef7ffefffbffffbfffff7bbffffffff7fffffffffffffffffbfff7ffffffffffffdfffffffffffffffffff77ffffffffffffffffffffffeffffffff5efbdfff7ff7fbfffffbfefdffffffffffffffdffffffffffffffff73fffbfdfeffbfedfffffffffffdfffffffffffbfdffffffbfdfffffffffbffffff77ffffffffffbffffffffffffffffbfffffffffffff7beffff7bbfff6e7ffdffff7dfffffff7ffffefbf7fffffffbefffff7effdf6effff4dfffffbffbbf7fffffffffff6fbffffffffffffefffcffbfdcbfff9afffff7ff77ffeffffffffffde7ffffffffffffdff18ef7fbffff64b8ffdffdffffeffffffffffffdbfafdefffffffffff7ef3fdf7ffbbe4ffbfffbfffff7ffffffffffbffffff76faf7ffffb44ec5a6fbeb3ccf3f56f7d7cdfffffffff7ffffbfef35dffebffff798c9b4de7d7789f7ebcefaf83ffffffffffefff7fdf7aaffd7fffff6bbfffedffff7fff7dffffffffff7ffffffffff5fbffffffbffffffd67fffdbfffffefffafffffffffffefffffffffbe7ffffff7ffffffffdfffffffefffdfffffffffffffefffffffffffffeffffffffffffffcffbfdcffff9afffff7ff77ffeffffffffffde7ffffffffffffdfff3ff9fefbffd57affdfffdfffffbffffffffffdffffff3b7dfbffffeafbeedbbdfe44df0fdeb7b7dffbbf7ffe6ff5fbf7ffdbfbffdfbffffeffffefffffdeeffffffffdfffffffffffffffffefffdfffffffffff7ffffffffffffffffffffddfffffffffffffffffffffbfffffffff7fffffffbfff7fffffffffffffbfffffffffffffbffffffffffffffffff7fffffffeefffffffff7ffffffffffffffff7ffffffffffffff7effdf6effff4dfffff3ffbbf7fffffffffff6fbffffffffffffefbfcffefefffff9fffeffffffffffffffffffffffffdfffbfffffffff18ef7fbffff64b8ffdffdffffeffffffffffffdbfafdefffffffffff7ef3fdf7ffbbe4ffbfffbfffff7ffffffffffbffffff76faf7ffffffcf7ebffef77d9ef7fff7ffffffefffffffff7fffffffce5ffefff798c9b4de7d7789f7ebcefaf8bffffffffffefff7fdf7aaffd7fffff219379adfafe03ffc79df5f17ffffffffffdffffebff45ffbfeffffffffbffffffffeff7ffffff7fffffffffffff7fffffffffffffffffbdeeffb7fffffdfff5fffffffffffdfffffffff7dfeffffffefffff798c9b4de7d7789f7ebcefaf8bffffffffffefff7fdf7aaffd7ffffffffffbffffff77ffffffffffbffffffffffffffffbffffffffffffffffffff7ffefaefffffffdfffffffffffffffffffffffffffffffffffffffeffffffddffffffffffeffffffffffffffffeffffffffffffffcffbfdcffff9afffff7ff77ffeffffffffffde7ffffffffffffdf77df57fedde772ae78f6fdbdbeffddfbf77bffafdfbffedfdffefdfffffff7fffffffeefffffffff7fffffffffffffdff7fffffffffffffffffffeffffffddffffffffffeffffffffffffffffeffffffffffffffffffdffffffbbffffffffffdffffffffffffffffdffffffffffffffffffffbf7f75ffffffffeffffffffffffffffffffffffffffffffff7ffff7ffffff67fffffffffeffffffffffffffff7ffffeffffffffb44ec5a6fbeb3ccf3f56f7d7cdfffffffff7ffffbfef35dffebffffbbefab7fe6fb315f3c7bfede5fffeefdfbbdc7dfefdf7fefef7ffef77df57fedde772ae78f6fdbdbeffddfbf77bffafdfbffedfdffefdfff3fffe73ffff7aefffffdffddfbffffffffff7bfdfffffffffff7ffd7ef7f7ffffffcff7fffffffffffffffffffffffffefffdfffffffff04ffbfdfff73a5cffeffefff7fffffffffffffed7df6fffffffffff219379adfafe03ffc79df5f17ffffffffffdffffebff45ffbfeffff5227e25bf5fd16ef9f2bfbe3eefffffffffbffffd7ff9aef7fdffffb44ec5a6fbeb3ccf3f56f7d7cdfffffffff7ffffbfef35dffebfffffff7ffffffffffffffffffffddfffffffffffffffffffffbffffffff79ff6ffffdffdfefffffebf7ffffffffffffff7fffffffffffffffffffff7fffffffeefffffffff7ffffffffffffffff7fffffffffffffffffffeffffffddffffffffffeffffffffffffbfffefffff7ffeffffdafffffdeeffb9fdf7fffff5ffffffffdfffbffefdfffffffafffffb5fffffbddff73fbffeffffbefffffffbfff7ffdfbfffffff5fffff7befbff7bafff6e7ffdffff7dfffffff7ffffefbf7fffffffbefffff7effdf6effff4dfffffbffbbf7fffffffffff6fbffffffffffffefffcffbfdcffff9afffff7ff77ffeffffffffffde7ffffffffffffdf7f9ffdfdfffff3fffdffffffffffffffffffffffffbfff7fffffffff30dffe7ffffd861ffbffbffffdffffffffffffb7f5fbdffffffffffffcf7ebffcf77d9ef7ffd7ffffffefffffffff7fffffffce5ffefff798c9b4de7d7789f7ebcefaf8bffffffffffefff7fdf7aaffd7fffffffffdfffffff7fffbffffffbfffffffffffffbfffffffffffffffffd67fffdbfffffefffafffffffffffefffffffffbe7ffffff7ffffffbdeeffb7fffffdfff5fffffffffffdfffffffff7dfeffffffefffffffdffffdfffffbddffffffffbfffffffffffffffffdfffbfffffffff79ff6ffffdffdfefffffebf7ffffffffdfffff7fffffffffffffffffdcfffe7fbfffeb7fffffffffff7ffffffffffffe7fffffffe7fffff6dfffff67fffdcfefbfffffaffffffffefffdf7ffeffffff7dffffffcffbfdcffff9afffff7ff77ffeffffffffffde7ffffffffffffdfff9ff7fb9ffff35ffffffeffeefdffffffffffbdfefffffffffffbffe3ffbfbfffff7effbffffffffffffffffffffffff7ffffeffffffffd5f7ddb77bfd98af1ebd7f6faff77ffefddefbe7ffefb7f7ffbf7ffffdffffdfffffbddffffffffbfffffffffffffffffdfffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffeefffffffff7ffffffffffffffff7fffffffffffffffffffeffffffddffffffffffeffffffffffffffffeffffffffffffffbfffffffffffffffffffffffffffffffffffffffdffffffffffffff3ff9fefbffd57affdfffdfffffbffffffffffdffffff3b7dfbffff5227e25bf5fd16ef9f2bfbe3eefffffffffbffffd7ff9aef7fdffffffffffffefdf5dfffffffbfffffffffffffffffffffffffdeffffffffdffffdfffffbddffffffffbfffffffffffffffffdfffbffffffffffffffbffffff77ffffffffffbffffffffffffffffbfffffffffffff',
italy:'243.323.ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffdffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffdfeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffeefffffffffffffffffffffffffffffffffef7dfffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffff7ffbefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffbfffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffddffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffbfdfffffffffffffffffffffffffffff7efffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffff7ffffffffffffffffffffffffeffffffffffffffffffffdffffffffffffffffffffffffffffffffffbffffffff1',
namibia:'296.232.ffffffffbff7fffffff9fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdffffffffffffffffffbfff5fffffffffffffffffffffffffffffffffffffffffffffffffffffbfff5ffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffdfffffffffffffffffffffffeff5fffffffffffffffffffffbffffffffffffffffffffffffffffffffff7bfffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7ffffffffffffefffffffffb7ffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffdffffffffbfff5ffffffffffffffffffffffffffffffffffffffffffffffefffffffffb7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffff7bfffffffffffffffffffffbffffffffffffffffffffffffffffffffff7bfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7fffffffffffffffffffffff9fffffffdfffffffffffffffffffffffffefffffffffffffffffffffdbffffffff9ffffffffffffffffffffffffffffffffffffdfffffffffbff7fffffff9fffffffffffffffffffffffffffffffffffffffffffffbfff5fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffdffffffffbfff5fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdfffffffffffffffffffbff7fffffff9ffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffdfffffffffffffffffffffffeff7fffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7ffffffffffffffffffffff7ffffffffffffffffffffffffffffffffeffffffffffffffffffffffffbffffffffffffffffffffffffffffffffff7bffffffffffffffffffffff9fffffffdfffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7dfffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffff7dfffffffffffffffffffffffeffdfffffffffffffffffffffbffffffffffffffffffffffffffffffffff7bfffffffffffffffffffbffffffffffdfffffffffffffffffffffffeff5fffffffffffefffffffffb7ffffffffffffffffffffffffffffffffffffffffffffffffffffffff7bffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdfffffffffffffffffffbff7fffffff9ffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffefffffffffffffffffffffffdbffffffff9ffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7ffffffffffffffffffffffbdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffb7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7fffffffffffffffffffffffbbffffffbfffffffffffffffffffffffff1ffffffffffffffffffffff7bffffffefffffffffffffffffffffffffffffffffffffffffffffffffbdfffffffffffffffffffffffffffffffffffffffffffffffffffffffdbffffffff9ffffffffffffffffffffffffffffffffffffdfffffffffbff7fffffff9ffffffffffffffffffffffffffffffffffffffefffffffffb7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdfffffffffffffffffffff7bffffffefffffffffffffffffffffffffffffffffffffffffffffffff7bffffffeffffffffffffffffffffffffffffffffffffffffffffffffdbffffffff9ffffffffffffffffffffffffffffffffffffdffffffffffffbbffffffbfffffffffffffffffffffffff1ffffffffffffffffffffff7bffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff9fffffffdfffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffefff7fffffdffffffffffffffffffffffffffffffffffffbffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7ffffffffffffffffffffff7ffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffeffffffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7ffffffffffffffffffffbff7fffffff9ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff67ffffff7ffffffffffffffffffffffffff7ffffffffffffefffffffffb7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffbbffffffbfffffffffffffffffffffffff1ffffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff67ffffff7ffffffffffffffffffffffffff7ffffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7ffffffffffffffffffffffbffffffffffffffffffffffffffffffffff7bffffffffffffffffffffffbbffffffbfffffffffffffffffffffffff1ffffffffffffefffffffffb7ffffffffffffffffffffffffffffffffffffffffffffffffffffffff67ffffff7ffffffffffffffffffffffffff7ffffffffffffefffffffffdffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffff7dfffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffb7ffffffffffffffffffffffffffffffffffffffffffffffffffffffff67ffffff7ffffffffffffffffffffffffff7fffffffffffffffffffffdbffffffff9ffffffffffffffffffffffffffffffffffffdfffffffffff7ffffffffffffffffffffffffffffffffeffffffffffffffefffffffffdffffffffffffffffffffffffffffffffffffbfffffffffffffffffffff9fffffffdfffffffffffffffffffffffffefffffffffffffffffffffdbffffffff9ffffffffffffffffffffffffffffffffffffdfffffffffffbffffffffffffffffffffffffffffffffff7bfffffffffffefffffffffb7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7ffffffffffffffffffffff7ffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7ffffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7ffffffffffffefffffffffb7ffffffffffffffffffffffffffffffffffffffffffffffefffffffffb7ffffffffffffffffffffffffffffffffffffffffffffffffffffffbff7fffffff9fffffffffffffffffffffffffffffffffffffffffffffffdbffffffff9ffffffffffffffffffffffffffffffffffffdfffffffffff7ffffffffffffffffffffffffffffffffeffffffffffffffffffffffff7bffffffefffffffffffffffffffffffffffffffffffffffffffffffff7bffffffefffffffffffffffffffffffffffffffffffffffefffffffffb7ffffffffffffffffffffffffffffffffffffffffffffffffffffffbff7fffffff9ffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdbffffffff9ffffffffffffffffffffffffffffffffffffdffffffffffffbbffffffbfffffffffffffffffffffffff1ffffffffffffefffffffffdffffffffffffffffffffffffffffffffffffbfffffffffffffffffffff9fffffffdfffffffffffffffffffffffffefffffffffffffffffffffdbffffffff9ffffffffffffffffffffffffffffffffffffdfefffffffffb7ffbffffffffdfffffffffffffdffdfeffffffffffffffffffffffbfff5ffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffdffffffffffff9fffffffdfffffffffffffffffffffffffeffffffffffffffffffffbff7fffffff9fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdfffffffffffffffffffffbdbfffffdaffffffffffffffffbffffffff7ffffffffffffffffffffbff7fffffff9ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7dfffffffffffffffffffffffeffffffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7ffffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7fffffffffffffffffffffdbffffffff9ffffffffffffffffffffffffffffffffffffdfffffffffffbdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffbbffffffbfffffffffffffffffffffffff1ffffffffffffffffffffffffffffff7dfffffffffffffffffffffffeffffffffffffffefffffffffdfffffffffffffffffffffffffffffffffeffbfffffffffffffffffffffbbffffffbfffffffffffffffffffffffff1fffffffffffffffffffffffbbffffffbffffffffffffffeffffffffff1ffffffffffffefffffffffdffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7ffffffffffffffffffffbff7fffffff9ffffffffffffffffffffffffffffffffffffffefffffffffb7ffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffdfffffffffff7bffffffefffffffffffffffffffffffffffffffffffffffffffffffffbdffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffff7bffffffffffffffffffffffbbffffffbfffffffffffffffffffffffff1ffffffffffffffffffffff67ffffff7ffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffdfffffffffffffffffffffffeff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfff5ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7dfffffffffffffffffffffffeffffffffffffffffffffffffbffffffffffffffffffffffffffffffffff7bffffffffffffffffffffff9fffffffdfffffffffffffffffffffffffefffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffbbffffffbfffffffffffffffffffffffff1fffffffffffffffffffffffbbffffffbfffffffffffffffffffffffff1fffffffffffffffffffffffffffffffdfffffffffffffffffffffffeff7fffffffffffffffffffff7bffffffefffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffff7bfffffffffffffffffffffbdffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7ffffffffffffffffffffff7ffffffffffffffffffffffffffffffffefffffffffffffffffffffffff9fffffffdfffffffffffffffffffffffffefffffffffffffffffffffdbffffffff9ffffffffffffffffffffffffffffffffffffdffffffffffdbffffffff9ffffffffffffffffffffffffffffffffffffdfffffffffbff7fffffff9ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7dfffffffffffffffffffffffeffffffffffffffefffffffffb7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdfffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffdfffffffffff7fffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffeff7fffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7ffffffffffffffffffffff7ffffffffffffffffffffffffffffffffeffffffffffffffefffffffffdffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffdfffffffffffffffffffffffeff7fffffffffffffffffffff7bffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffefffffffffffffffffffffffdbffffffff9ffffffffffffffffffffffffffffffffffffdfffffffffbff7fffffff9ffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdfffffffffffffffffffff67ffffff7ffffffffffffffffffffffffff7ffffffffffffffffffffffffffffff7dfffffffffffffffffffffffeffffffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7ffffffffffffffffffffffbdffffffffffffffffffffffffffffffffffffffffffffffefffffffffdffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffff7dfffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdfffffffffffffffffffff7ffffffffffffffffffffffffffffffffefffffffffffffffffffffffff9fffffffdfffffffffffffffffffffffffefffffffffffffffffffffdbffffffff9ffffffffffffffffffffffffffffffffffffdfffffffffbff7fffffff9ffffffffffffffffffffffffffffffffffffffffffffffbff7fffffff9ffffffffffffffffffffffffffffffffffffffffffffffbff7fffffff9fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdffffffffffffffffffffffbbffffffbfffffffffffffffffffffffff1ffffffffffffffffffffff7bffffffefffffffffffffffffffffffffffffffffffffffffffffffffbdffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7ffffffffffffffffffffff7ffffffffffffffffffffffffffffffffefffffffffffffffffffffffff9fffffffdfffffffffffffffffffffffffefffffffffffffffffffffdbffffffff9ffffffffffffffffffffffffffffffffffffdfffffffffbff7fffffff9ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7dfffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffdffffffffffffbbffffffbfffffffffffffffffffffffff1ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffdbffffffff9ffffffffffffffffffffffffffffffffffffdfffffffffff7ffffffffffffffffffffffffffffffffeffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffdfffffffffffffffffffffffeff7fffffffffffffffffffff7bffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffff7dfffffffffffffffffffffffefffffffffffffffffffffffffffffffffdfffffffffffffffffffffffeff7fffffffffffffffffffff7bffffffefffffffffffffffffffffffffffffffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7ffffffffffffffffffffff7bffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdfffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7ffffffffffffffffffffff7bffffffefffffffffffffffffffffffffffffffffffffffefffffffffb7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdffffffffffffffffffffffbbffffffbfffffffffffffffffffffffff1ffffffffffffefffffffffdffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7dfffffffffffffffffffffffeffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffeffffffffffffffefffffffffdffffffffffffffffffffffffffffffffffffbffffffffffefff7fffffdffffffffffffffffffffffffffffffffffffbffffffffffffffffffff67ffffff7ffffffffffffffffffffffffff7ffffffffffffffffffffff67ffffff7ffffffffffffffffffffffffff7ffffffffffffffffffffff7bffffffefffffffffffffffffffffffffffffffffffffffffffffffff7bffffffefffffffffffffffffffffffffffffffffffffffffffffffff7bffffffefffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffff7bfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7ffffffffffffffffffffff7ffffffffffffffffffffffffffffffffefffffffffffffffffffffffff9fffffffdfffffffffffffffffffffffffefffffffffffffffffffffdbffffffff9ffffffffffffffffffffffffffffffffffffdfffffffffbff7fffffff9ffffffffffffffffffffffffffffffffffffffffffffffffffffffff7dfffffffffffffffffffffffeffffffffffffffffffffffffffffffff7dfffffffffffffffffffffffeffffffffffffffefffffffffb7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdfffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffdfffffffffff7fffffffffffffffffffffffffffffffffffffffffffffdffffffffffffbbffffffbfffffffffffffffffffffffff1ffffffffffffffffffffff67ffffff7ffffffffffffffffffffffffff7ffffffffffffffffffffff67ffffff7ffffffffffffffffffffffffff7ffffffffffffffffffffff7bffffffefffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffff7bfffffffffffffffffffffbdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffb5bfffffdafffffffffffffffffffffffff7ffffffffffffffffffffffbdbfffffdafffffffffffffffffffffffff7ffffffffffffffffffffff7ffffffffffffffffffffffffffffffffefffffffffffffffffffffffff9fffffffdfffffffffffffffffffffffffeffffffffffffffffffffbff7fffffff9ffffffffffffffffffffffffffffffffffffffffffffffffffffffff7dfffffffffffffffffffffffeffffffffffffffefffffffffb7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbdfffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffdf',
pakistan:'214.209.ffdfffffbfffffffffffffffffffffffffffffffffffffffffffffbfffffffffffdfffffffffffdffffffffffffffffefffffffbffffffffffffffbfffffffffffffffffffffffffffffffffffffffbfdffffdffbfff7ffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffdfa7fffffff7ffdffffffef7ffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffff7bfffffffbfbfffefff7ffffffffffffffffffffffdffffffffffffdffffb7fffffffffffbffffffffffffffffffff7ffffffffff7bfffffffffefffffffffffffff7fffffffffffffffffffffffbb4f7ebbb69f4ebfbfff7ffffffffefffffffffffcfef7fffffff7bfffffffaffffe7fff7fffff7ffffffffffffff7fdfbfffffffe7fbdfbf77ff9eefefffdeffffffffffffffffffdfbffdfffffff7bfffffefffefffffffffffffff7ffffdffffffffffffffffffffffdbffffffffffffffffffffffffffffffffffffffffffffffffffb7fffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffff7fffffedffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffbdffffffff7ffffffffffffffffbfffffffffffffffffffffffd5af3fdd5bc72fdfdfffbfffffff7fffffffffff7e7ffbffffffbb4f7ebbb69f4ebfbfff7ffffffffefffffffffffcfef7fffffffffefffffdffffffffffffffffffffffffffffffffffffffffffffefffffff7effffffffafff7ffffffffffffffffffffffffffffdfe7bf7ffeef3ddfdfffbdffffffffffffffffffbf7ffbfffffffbdffffff7dfff7fbfffbfffffbffffffffffffffbfefdfffffffffeffffffbffefffffffefffffffffffffffffffffdffffffffffefffffff7effffffffafff7ffffffffffffffffffffffffffffdfe7bf7ffeef3ddfdfffbdffffffffffffffffffbf7ffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffff6fffffff7f7fffdffffefffffffffffffffffffffbffffffffffdffffffffcffffffff5ffffeffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffe7dbfffffffbffefffff7fffffffffffffffffffffffffffffffd9ffbfffffcf6fffffffffffffffffffffffffffff6fffdfffffdf6fffffffffdffffffffffffffffeffffffffffffffffffffff7fbfdefdfbbff47f7ffff6fffffffffffffffffffefdffefffffffffffffff7fffffffffffdffffffffffffffffffffffffffffffffffedfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f7ffffffff3ffffffff7dfffbffffffffffffffffffffffffffffffdfffffbfffffffffffffffffffffffffffffffffffffffffffdfe7bf7ffeef3ddfdfffbdffffffffffffffffffbf7ffbffffffbb4f7ebbb69f4ebfbfff7ffffffffefffffffffffcfef7fffffffffffffffffffffffffffffffffffffffffffbfffffdfffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffefffffffffffffffffffffffffffffffffffffffffffffff6ffffbffffffffffffffffffffffffffffffffffffffffffe7fbdfbf77ff9eefefffdeffffffffffffffffffdfbffdfffffffdffffffffcffffffff5ffffefffffffffffffffffffffffffffbb4f7ebbb69f4ebfbfff7ffffffffefffffffffff8fef5fffff7779efc777d2f9c7f7ffffefffffffdfffffffffff9fdffeffffffe2df9feea5e39fefefffdfffffffbfffffffffff3ebf7dfffffdffe3ffff7fffefffdfffffffffffffffffffffffff7fffffffffffdfeffffeffdfffbffffffffffffffffffffffffffeffffffffffffeffffdbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffd9ffbfffffcf6fffffffffffffffffffffffffffff6fffdfffffdbdffffff7dfff7fbfffbfffffbffffffffffffffbfefdffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffe7fbdfbf77ff9eefefffdeffffffffffffffffffdfbffdffffffdfe7bf7ffeef3ddfdfffbdffffffffffffffffffbf7ffbfffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffeffffffbffefffffffefffffffffffffffffffffdffffffffffefffffff7effffffffafff7ffffffffffffffffffffffffffffffbfffff7fffffffffffffffffffffffffffffffffffffffffffbb4f7ebbb69f4ebfbfff7ffffffffefffffffffffcfef7ffffffffdeffffffffbffffffffffffffffdfffffffffffffffffffffffe2df9feea5e39fefefffdfffffffbfffffffffff3fbffdffffffd5af3fdd5bc72fdfdfffbfffffff7fffffffffff7e7ffbffffffbb4f7ebbb69f4ebfbfff7ffffffffefffffffffffcfef7ffffff779efc777d2f9c7f7ffffefffffffdfffffffffff9fdffeffffffe2df9feea5e39fefefffdfffffffbfffffffffff3fbffdffffffd5af3fdd5bc72fdfdfffbfffffff7fffffffffff7e7ffbffffffbb4f7ebbb69f4ebfbfff7ffffffffefffffffffffcfef7ffffff779efc777d2f9c7f7ffffefffffffdfffffffffff9fdffafffffeffdfffffffffffefffffffffffefffffffffffffff7fffffffffffffbdffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffdfffffffffffffffffffffffffffffffffffffffffffffdfffffbfffffffffffffffffffffffffffffffffffffffffffffbfffff7fffffffffffffffffffffffffffffffffffffffffffff7ffffffefffffffffffffffffffffffffffffffffffffffffffffefffffdffffffffffffffffffffffffffffffffffffffffffff7fbffffbff7ffffefffffffffffffffffffffffffbf7fffffffffe7ffff7fffefffdfffffffffffffffffffffffff7fffffffffffdfeffffeffdfffbffffffffffffffffffffffffffeffffffffffbfdffffdffbfff7ffffffffffffffffffffffffffdffffffffef7fbffffbff7ffffefffffffffffffffffffffffffbffffffffffffbffff7feffffffffffffffffffffffffffffffffffffffffffff7fffffedfffffffffffffffffffffffffffffffffffffffffffffeffffdbfffffffffffffffffffffffffffffffffffffffffffffdffffb7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffff7fbedfffffffdf7ffffff3fffffffffffffffbfffffffffffffffe7dbfffffffbffefffff7fffffffffffffffffffffffffffffffd9ffbfffffcf6fffffffffffffffffffffffffffff6fffdfffff93ff7fffff9fdeffffffffffffffffffffffffffffdeffbfffff37effeffff3fbdffffffffffffffffffffffffffffbdff7fffff7ecffdffff7e7bffffffffffffffffffffffffffff7bfffefffffedeffffffbefffbfdfffdfffffdffffffffffffffd7ffefffffffbdffffff7dfff7fbfffbfffffbffffffffffffffbfefdfffffff7bfefffff2ffffe7fff7fffff7ffffffffffffff7fdfbfffffffffffffffffffffeffffffffffffffffffffffff7fffffffffcffffffffffffffffffffffffffffffffffffffffffffffffffffffff6fffffffffdffffffffffffffffeffffffffffffffffffffffffdeffffffffbffffffffffffffffdfffffffffffffffffffffffe7fbdfbf77ff9eefefffdeffffffffffffffffffdfbffdffffffdfe7bf7ffeef3ddfdfffbdffffffffffffffffffbf7ffbffffffbfdf6ffefddf7abfbfff7bffffffffffffffffff7ffef7ffffff7fbfdefdfbbff47f7ffff6fffffffffffffffffffefdffefffffee7fbdfbf77ff9eefefffdeffffffffffffffffffdfbffdffffffdfe7bf7ffeef3ddfdfffbdffffffffffffffffffbf7ffbffffffbfdf6ffefddf7abfbfff7bffffffffffffffffff7ffef7ffffff7fbfdefdfbbff47f7ffff6fffffffffffffffffffefdffeffffffe7fbdfbf77ff9eefefffdeffffffffffffffffffdfbffdffffffdfe7bf7ffeef2ddfdfffbdffffffffffffffffffbf7ffbffffffbfdf6ffefddf7abfbfff7bffffffffffffffffff7ffef7fffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffff3ffffffff7dfffbfffffffffffffffffffffffffffffefffffff7effffffffafff7ffffffffffffffffffffffffffffd5af3fdd5bc72fdfdfffbfffffff7fffffffffff7e7ffbffffffbb4f7ebbb69f4e3fbfff7ffffffffefffffffff7fcfef7ffffff779efc777d2f9c7f7ffffefffffffdfffffffffff9fdffeffffffe2df9feea5e39fefefffdfffffffbfffffffffff3fbffdffffffd5af3fdd5bc72fdfdfffbfffffff7fffffffffff7c7ffafffffbbb4f7ebbb69f4ebfbfff7ffffffffefffffffffffcfef7ffffff779efc777d2f9c7f7ffffefffffffdfffffffffff9fdffeffffffffdbffffffffffefffffffffffefffffffffffffff7ffdffffffffffbdffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffdfffffffffffffffffffffffffffffffffffffffffffffdfffffbfffffffffffffffffffffffffffffffffffffffffffffbfffff7fffffffffffffffffffffffffffffffffffffffffffff7ffffffeffffffffffffffffffffffffffffffffffffffffffffffb7ffffffffffffffffffffffffffffffffffffffffffffffff7fbffffbff7ffffefffffffffffffffffffffffffbfffffffffffe7ffff7fffefffdfffffffffffffffffffffffff7fffffffffffdfeffffeffdfffbffffffffffffffffffffffffffefffffff7ffbfdffffdffbfff7ffffffffffffffffffffffffffdffffffffffffdffffb7fffffffffffffffffffffffffffffffffffffffffffffbffff7feffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffff7fbedfffffffdf7ffffffbfffffffffffffffffffffffffffffffe7dbfffffffbffefffff7fffffffffffffffffffffffffffffffd9ffbfffffcf6fffffffffffffffffffffffffffff6fffdfffff93ff7fffff9fdeffffffffffffffffffffffffffffdeffbfffff37effeffff3fbdffffffffffffffffffffffffffffbdff7fffff7ecffdffff7e7bffffffffffffffffffffffffffff7bfffefffffc9ffbfffffcf6fffffffffffffffffffffffffffff6fffdfffff93ff7fffff9fdeffffffffffffffffffffffffffffdefdbfffff37effeffff3fbdffffffffffffffffffffffffffffbdff7fffff7fffffffffffffffffffffffffffffffffffffffffffffffffffff7bfffffffffefffffffffffffff7fffffffffffffffffffffffbfdf6ffefddf7abfbfff7bffffffffffffffffff7ffef7ffffff7fbfdefdfbbff47f77fff6fffffffffffffffffffefdffeffffffe7fbdfbf77ff9eefefffdeffffffffffffffffffdfbffdffffffdfe7bf7ffeef3ddfdfffbdffffffffffffffffffbf7ffbfffffdbfdf6ffefddf7abfbfff7bffffffffffffffffff7ffef7ffffff7fbfdefdfbbff47f7ffff6fffffffffffffffffffefdffeffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffff7fffffffdf7fffffff7ffffffffffffffffffffffeffdffffff7ffffffff3ffffffff7dfffbffffffffffffffffffffbffffffffefffffff7efffeffffafff7fffffffffffffffffffffffffffdd5af3fdd5bc72fdfdfffbfffffff7fffffffffff7e7ffbffffffbb4f7ebbb69f4ebfbfff7ffffffffefffffffffffcfef7fffffffffeffffffffff7fffffffffff7ffffffffffffffffbfffffffffffdfffffbfffffffffffffffffffffffffffffffffffffffffffffe7ffff7fffefffdffbfdffffffffffffffffffef7ffffff9fffffffffffffffffffffffffffffffffffffffffffeffffffffffffdeffffffffbffffffffffffffffdfffffffffffffffffffffffffdffffff7ffdfffffffdfffffffffffffffffffffbfffffffffd5af3fdd5bc72fdfdfffbfffffff7fffffffffff7e7ffbffffffbb4f7ebbb69f4ebfbfff7ffffffffefffffffffffcfef7ffffff779efc777d2f9c7f7ffffefffffffdfffffffffff9fdffeffffffe2df9feea5e39fefefffdfffffffbfffffffffff3fbffdffffffd5af3fdd5bc72fdfdfffbfffffff7fffffffffff7e7ffbffffffbb4f7ebbb69f4ebfbfff7ffffffffefffffffffffcfef7fffffffffff6ffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffff7fffffffffffffffffffffffffffffffffffffffffffff7ffffffeffffffffffffffffffffffffffffffffffffffffffffbfdffffdffbfff7ffffffffffffffffffffffffffdffffffffff7fbffffbff7ffffefffffffffffffffffffffffffbffffffffffffbffff7feffffffffff7fffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff77effeffff3fbdffffffffffffffffffffffffffffbdff7fffff7ecffdffff7e7bfffeffffffffffffffffffffffff7bfffeffffdc9ffbfffffcf6fffffffffffffffffffffffffffff6fffdfffff93ff7fffff9fdeffffffffffffffffffffffffffffdeffbfffffb7bfffffffaffffe7fff7fffff7ffffffffffffff7fdfbfffffffffffffffffffffeffffffffffffffffffffffffffffffffffffff7bfffffffffefffffffffffffff7ffffffffffffffffffffffb9fdf6ffefddf7abfbfff7bffffffffffffffffff7ffef7ffffff7fbfdefdfbbff47f7ffff6fffffffffffffffffffefdffefffffee7fbdfbf77ff9eefefffdeffffffffffffffffffdfbffdffffffdfe7bf7ffeef3ddfdfffbdffffffffffffffffffbf7ffbfffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffdffffff7ffdfffffffdffffffffffffffffff7ffbffffffcfffdefffffffefeffbffffdfffffffffffffffffffff7ffffffffffbffffffff9ffffffffbefffdffffffffffffffffffffdfffffff7ffffffff3ffffffff7dfffbfffffffffffffffffffffffffffefefffffff7effffffffafff7fffffffffffffffffffffffffffffdffffffffcffffffff5ffffefffffffffffffffffffffffffff3',
png:'223.256.ffffffffffffffffff7ffffffdfffffffffffffffffff7ffffffffffffffffffffffffffffffebffff7ffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffb7ffdeffdffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffdffffffffffffffffffffffffffffffffffffffffffffffffffefffff7ffffffdffffffffbfffffffffffffffffffffffffffffffffffffffffffffff7ffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffdffffffffffffffffffffffffffffffffffbfffffffffffffffffffff7ffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffbfffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffbfffff9dffffffffffffffff7fffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffff7ffffffffffffffffbffffffffffffffffffffffbdffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffeff7fffffff7fdffffffffffffffffffffffffffeffbfffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffbffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7cffffffffffffffffffffffdfffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffff7ffffffffffffffffffffff7fffffffffffffffffffffffffffffff7ffffffff7ffffffffffffffffffffff7fffffffffffffffffffffffffffffff7ffffffff7ffffffffffffffffffffff7fffffffffffffffffffffffffffffff7ffffffff7ffffffffffffffffffffff7fffffffffffffffffffffffffffffffffeffffffff7efffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffbffffffffffffffffffffffffffffffffffffffffffff7ffdffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffdafffffffffffffffffffcffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffdffbffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffcfffff7fffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffff3effffbffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffff7ffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffff7ffffffffffffffffffffff7fffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffdafffffffffffffffffffcffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffff7ffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffff7ffffffffffffffffffffff7fffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffff7ffffffffffffffffffffff7fffffffffffffffffffffffffffffff7ffffffff7ffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffbffffffff3ffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffff7ffffffffffffffffffffff7fffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffff',
southafrica:'470.306.fefffffffffdfffffffffffffffffffffdfffffffffffffdffff7ffffffffffdfffffffffffffbddbfffffffffffffffffffffffffffff9ffffffffffffffffffcfffed7dfffffffffffffffffffffffffffdffefefffffffffffffffffdfffdfffbffffffeffffffffffffeffffffbfffffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbffffffffffffffffffffffbfffffffffffffffffffffffffffffdffffffffffffffbff7fffbfff9fffffffffffffffffffdffefffffffffffffffffffefffff7ffffffffffffffffffffdffffffffffffffbfffffffbfffbffefffff7afffffdfffffffffffffffffffffbeffffffff7ffffffffffffffffdff7fffffffdffefffffffffffffffffffefffff7ffffffffffffffffffffdffffffffffffffbffffffffc7bfdffffffffffbffffffffffffffff7ffffffffffffffffff7ffbffffdffffffffffffffffbff5fffbfffffffffffffeffffff7fffffdfffffffffffffffffdffffffffbffffffffffff7fffd7fadfbffdfffffffffffffeffffffff7ffffffffffffffdffefffffffeffffffffffffffffbddbfffffffffffffffffffffffffffff9ffffffffffffffffffcfffed7dfffffffffffffffffbf7fffffff9fffffffffffffffffffff7ffffffffffffffffff7fffffefffffffffffffff7ffffdffffffffffffffffffffffffffffeffffffffffffffffffffffff7ffffffffffffffffffffefffffffffdfffffffffffffffffffffdfffffffffffffdffff7ffffffffffdfffffffffffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbfffffffffffffffffffd77fbffff69ffffff7fffbffbefffffffffffffffbffffefdffffffffeffffffffffffffffffeffffffffe7ffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffbffffffffbfdffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffeffffffffffffffffffffffff7fffffffffffffffffffffd7fadfbffdfffffffffffffeffffffff7ffffffffffffffdffffffffffeffffffffdfffffffefff77fffffffffbdfffbdffff7fefffffffffffffffffffffffffffffdffbffffffffffffffff7effffefdfffffffffffffffff7fffffffffcfffffffffffff2fffffeffffffffffffffffffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffeffffffbfffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffbddbfffffffffffffffffffffffffffff9ffffffffffffffffffcfffed7dffffffffffffffffbfffbffefffff7afffffdfffffffffffffffffffffbeffffffff7ffffffffffffffffdff7ffff7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbfffffffffffffffffffbf7fffffff9fffffffffffffffffffff7ffffffffffffffffff7fffffefffffffffffffff7ffbfffffffff7fffffffffffffffffffff7fffffffffffff7fffffdfffffffff7fffffffffffffff7effffefdfffffffffffffffff7fffffffffcfffffffffffff2fffffeffffffffffffffffffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffeffffffbffffffffbfdffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffdffeffffffffffbfffffbffffffffff7fffffffffffffffbfffdfffffffffffffffffffffffdfffbffbffdbffff7fffffffffffffffffffdffffffffffbffff7ffffffffffffffffefffffffbff5fffbfffffffffffffeffffff7fffffdfffffffffffffffffdffffffffbffffffffffff7ffd77fbffff69ffffff7fffbffbefffffffffffffffbffffefdffffffffeffffffffffffffffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbfffffffffffffffffffffffffffffdffefefffffffffffffffffdfffdfffbffffffeffffffffffffeffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffeffffffffffffffffffffffffffffef7dfffeffffffffffffbfffffffdffff7fffffffffffffffff7fffffffffeffffffffffffdfffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffeffffffbfffbffefffff7afffffdfffffffffffffffffffffbeffffffff7ffffffffffffffffdff7ffffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffeffffffbfffbffefffff7afffffdfffffffffffffffffffffbeffffffff7ffffffffffffffffdff7ffffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffefffffff7ffbfffffffffffefffffeffffffffffdfffffffffffffffeff7ffffffffffffffffffffffffbff5fffbfffffffffffffeffffff7fffffdfffffffffffffffffdffffffffbffffffffffff7fff7effffefdfffffffffffffffff7fffffffffcfffffffffffff2fffffeffffffffffffffffffbff5fffbfffffffffffffeffffff7fffffdfffffffffffffffffdffffffffbffffffffffff7fdfffbffbffdbffff7fffffffffffffffffffdffffffffffbffff7ffffffffffffffffeffffffffffdffefffffffffffffffffffefffff7ffffffffffffffffffffdffffffffffffffbfffffffdfffbffbffdbffff7fffffffffffffffffffdffffffffffbffff7ff7fffffffffffffefffffffefffefbffffff9effff7ffffffffffffffffffffffafffffffffdfffffffffffffff7fffdfffbffffffffbfdffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbffffffffffffffffffdfffbffbffdbffff7fffffffffffffffffffdffffffffffbffff7ffffffffffffffffeffffffffff7f7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffbfffffffffffffffffffffffffffffffdffefffffffffffffffffffefffff7ffffffffffffffffffffdffffffffffffffbfffffffbfffbffefffff7afffffdfffffffffffffffffffffbeffffffff7ffffffffffffffffdff7ffffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffeffffffffd7fadfbffdfffffffffffffeffffffff7ffffffffffffffdffffffffffeffffffffffffffffeffffffffe7fffffffffffffffffffff77ffffffffffffffffffffffffffffffeffffffffffef67feffffffffffffffffffffffffffff7efffffffffffffffff3fffb7f5fffffffffffffffffffffeffffffffffffffffffffffffffff7fffffffffffffffeffdfffeff7efffffffffffffffffd7fadfbffdfffffffffffffeffffffff7ffffffffffffffdffffffffffefffffffffffffffffdffeffffffffffbfffffbffffffffff7fffffffffffffffbfffdfffffffffffffffffffffffdfffbffbffdbffff7fffffffffffffffffffdffffffffffbffff7ffffffffffffffffefffffffefff77fffffffffbdfffbdffff7fefffffffffffffffffffffffffffffdffbffffffffffffffffd7fadfbffdfffffffffffffeffffffff7ffffffffffffffdffffffffffeffffffffffffffff3fde7fffffffffffeffffffffffffffffdffffffffffffffffffdffefff7ffffffffffffffffffffbfffffffffffffffffffffffffffffdffffffffffffffbff7fffbfff9fffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffcffffffffffffffffffffff7ffbfffffffffffffffffffbffffffdfffffffffffffffffff7fffffffffffffffefffffffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffeffffffbffffffffbfdffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffeffffffffffffffffffffffffffffff7ffbfffffffffffffffffffbffffffdfffffffffffffffffff7fffffffffffffffefffffffbddbfffffffffffffffffffffffffffff9ffffffffffffffffffcfffed7dfffffffffffffffffef7dfffeffffffffffffbfffffffdffff7fffffffffffffffff7fffffffffeffffffffffffdfbff5fffbfffffffffffffeffffff7fffffdfffffffffffffffffdffffffffbffffffffffff7ffd77fbffff69ffffff7fffbffbefffffffffffffffbffffefdffffffffefffffffffffffffffffefdffffff7efffffffffffffffffffffdffffffffffffffffffdffffbffffffffffffffffdffbf7fffffff9fffffffffffffffffffff7ffffffffffffffffff7fffffefffffffffffffff7fffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffcffffffffffffffffffffefffffffffdfffffffffffffffffffffdfffffffffffffdffff7ffffffffffdfffffffffffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbffffffffffffffffffff7effffefdfffffffffffffffff7fffffffffcfffffffffffff2fffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffefffffffffffffffffffffffffffff97fadfbffdfffffffffffffeffffffff7fffffffeffffffdffffffffffeffffffffffffffffefffefbffffff9effff7ffffffffffffffffffffffafffffffffdfffffffffffffff7fffdffffbf7fffffff9fffffffffffffffffffff7ffffffffffffffffff7fffffefffffffffffffff7fffffdffefffffffffffffffffffefffff7ffffffffffffffffffffdffffffffffffffbfffffffff7effffefdfffffffffffffffff7fffffffffcfffffffffffff2fffffeffffffffffffffffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbffffffffffffffffffffffdfdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefff77fffffffffbdfffbdffff7fefffffffffffffffffffffffffffffdffbfffffffffffffff67feffffffffffffffffffffffffffff7efffffffffffffffff3fffb7f5ffffffffffffffffffffdffefffffffffffffffffffefffff7ffffffffffffffffffffdffffffffffffffbfffffffbffffddfffffffff6ffff6fffffdbfffffffffffffffffffffffffffff7fffefffffffffffffff7fdb6ffef7fffffffffffffbfffffffffdfffffffffffff7ffbfffffffbfffffffffffffffffc7bfdffffffffffbffffffffffffffff7ffffffffffffffffff7ffbffffdffffffffffffffff3fde7fffffffffffeffffffffffffffffdffffffffffffffffffdffefff7fffffffffffffffffd77fbffff69ffffff7fffbffbefffffffffffffffbffffefdffffffffefffffffffffffffffff7fdb6ffef7fffffffffffffbfffffffffdfffffffffffff7ffffffffffbfffffffffffffffffff7ffbfffffffffffffffffffbffffffdfffffffffffffffffff7fffffffffffffffefffffffeffffffffe7ffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffbf7fffffff9fffffffffffffffffffff7ffffffffffffffffff7fffffefffffffffffffff7ffbddbfffffffffffffffffffffffffffff9fffffffffdffffffffcfffed7dfffffffffffffffffef7dfffeffffffffffffbfffffffdffff7fffffffffffffffff7fffffffffeffffffffffffdff7fdb6ffef7fffffffffffffbfffffffffdfffffffffffff7ffffffffffbfffffffffffffffffc7bfdffffffffffbffffffffffffffff7ffffffffffffffffff7ffbffffdffffffffffffffff7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbffffffffffffffffffff7effffefdfffffffffffffffff7fffffffffcfffffffffffff2fffffeffffffffffffffffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbfffffffffffffffffffd77fbffff69ffffff7fffbffbefffffffffffffffbffffefdffffffffeffffffffffffffffffefffefbffffff9effff3ffffffffffffffffffffffafffffffffdfffffffffffffff7fffdffffef7dfffeffffffffffffbfffffffdffff7fffffffffffffffff7fffffffffeffffffffffffdf7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbffffffffffffffffffff7effffefdfffffffffffffffff7fffffffffcfffffffffffff2fffffeffffffffffffffffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbfffffffffffffffffffffffffffffdffefefffffffffffffffffdfffdfffbffffffeffffffffffffeffffffbfffffffefffefbffffff9effff7ffffffffffffffffffffffafffffffffdfffffffffffffff7fffdffffffffffffffdffefefffffffffffffffffdfffdfffbffffffeffffffffffffeffffffbfffffffefffefbffffff9effff7ffffffffffffffffffffffafffffffffdfffffffffffffff7fffdffffffffffffffdffefefffffffffffffffffdfffdfffbffffffeffffffffffffeffffffbfffffff7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbfffffffffffffffffffefffffffffdfffffffffffffffffffffdfffffffffffffdffff7ffffffffffdffffffffffff7ffffeffef7feffffdffffffffffffffffff7fffffffffffeffffdfffffffffffffffbffffffffd77fbffff69ffffff7fffbffbefffffffffffffffbffffefdffffffffeffffffffffffffffff7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbffffffffffffffffffbfffbffefffff7afffffdfffffffffffffffffffffbeffffffff7ffffffffffffffffdff7fffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffcffffffffffffffffffffff7ffbfffffffffffffffffffbffffffdfffffffffffffffffff7fffffffffffffffefffffffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffefffffffbf7fffffff9fffffffffffffffffffff7ffffffffffffffffff7fffffefffffffffffffff7ff7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbfffffffffffffffffffbf7fffffff9fffffffffffffffffffff7ffffffffffffffffff7fffffefffffffffffffff7ffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffeffffffffffbfffffffffffffffffffffffffffffdffffffffffffffbff7fffbfff9ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffbffffffffffffffffffbfffffffffffffffffffffffffffffdffffffffffffffbff7fffbfff9ffffffffffffffffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffefffffffff7ffbfffffffffffffffffffbffffffdfffffffffffffffffff7fffffffffffffffefffffffbff5fffbfffffffffffffeffffff7fffffdfffffffffffffffffdffffffffbffffffffffff7ffff7ffbfffffffffffffffffffbffffffdfffffffffffffffffff7fffffffffffffffefffffffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffeffffffff7ffffffffffffffffffffffffffffbfffffffffffffffffffffffffdfffffffffffffffffffeffffffffe7ffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffbfffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffefffffffffffffff7fffffffeffffffffffffffffffffffffffffbf7fffffff9fffffffffffffffffffff7ffffffffffffffffff7fffffefffffffffffffff7ffffdffffffffffffffffffffffffffffeffffffffffffffffffffffff7ffffffffffffffffffffff7ffbfffffffffffffffffffbffffffdfffffffffffffffffff7fffffffffffffffefffffbfffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffeffffffff7effffefdfffffffffffffffff7fffffffffcfffffffffffff2fffffeffffffffffffffffffffdffffffffffffffffffffffffffffeffffffffffffffffffffffff7ffffffffffffffffffffbf7fffffff9fffffffffffffffffffff7ffffffffffffffffff7fffffefffffffffffffff7fffdffeffffffffffbfffffbffffffffff7fffffffffffffffbfffdfffffffffffffffffffffffbffffffffbfdffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffeffbff5fefbfffffffffffffeffffff7fffffdfffffffffffffffffdffffffffbffffffffffff7fffd7fadfbffdfffffffffffffeffffffff7ffffffffffffffdffffffffffeffffffffffffffffbfffffffff7fffffffffffffffffffff7fffffffffffff7fffffdfffffffff7fffffffffffffffd7fadfbffdfffffffffffffeffffffff7ffffffffffffffdffffffffffeffffffffffffffffefffefbffffff9effff7ffffffffffffffffffffffafffffffffdfffffffffffffff7fffdffff7ffbfffffffffffefffffeffffffffffdfffffffffffffffeff7ffffffffffffffffffffffffbff5fffbfffffffffffffef7ffff7fffffdfffffffffffffffffdffffffffbffffffffffff7ffff7ffbfffffffffffffffffffbffffffdfffffffffffffffffff7fffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffbfffffffffffffffefffffffffdfffffffffffffffffffffdfffffffffffffdffff7ffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffbfffffffffffffffd77fbffff69ffffff7fffbffbefffffffffffffffbffffefdffffffffeffffffffffffffffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffefffffffffffffffffdffefffffffffffffffffffefffff7ffffffffffffffffffffdffffffffffffffbffffffff67feffffffffffffffffffffffffffff7efffffffffffffffff3fffb7f5fffffffffffffffffbfffffffff7fffffffffffffffffffff7effffffffffff7fffffdfffffffff7ffffffffffffff7ffbfffffffffffefffffeffffffffffdfffffffffffffffeff7ffffffffffffffffffffffffffdffffffffffffffffffffffffffffeffffffffffffffffffffffff7ffffffffffffffffffff67feffffffffffffffffffffffffffff7efffffffffffffffff3fffb7f5fffffffffffffffffbff5fffbfffffffffffffeffffff7fffffdfffffffffffffffffdffffffffbffffffffffff7ffbf7fffffff9fffffffffffffffffffff7ffffffffffffffffff7fffffefffffffffffffff7fffffdffefffffffffffffffffffefffff7ffffffffffffffffffffdffffffffffffffbffffffffffffffffffdffefefffffffffffffffffdfffdfffbffffffeffffffffffffeffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffbffffffffffffffffd7fadfbffdfffffffffffffeffffffff7ffffffffffffffdffffffffffeffffffffffffffff7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbffffffffffffffffffdfffbffbffdbffff7fffffffffffffffffffdffffffffffbffff7ffffffffffffffffeffffff7ffffeffef7feffffdffffffffffffffffff7fffffffffffeffffdfffffffffffffffbfffffffbffffddfffffffff6ffff6fffffdbfffffffffffffffffffffffffffff7fffeffffffffffffffefff77fffffffffbdfffbdffff7fefffffffffffffffffffffffffffffdffbffffffffffffffbffffddfffffffff6ffff6fffffdbfffffffffffffffffffffffffffff7fffefffffffffffffff7fdb6ffef7fffffffffffffbfffffffffdfffffffffdfff7ffffffffffbffffffffffffffffffd7fadfbffdfffffffffffffeffffffff7ffffffffffffffdffffffffffeffffffffffffffffeffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffff7ffffffffffffffffffffffffffffbfffffffffffffffffffffffffdfffffffffffffffffffffdffffffffffffffffffffffffffffeffffffffffffffffffffffff7ffffffffffffffffffffc7bfdffffffffffbffffffffffffffff7ffffffffffffffffff7ffbffffdffffffffffffffffffffeffffffffffffffffffffffffffff7fffffffffffffffeffdfffeff7effffffffffffffff67feffffffffffffffffffffffffffff7efffffffffffffffff3fffb7f5fffffffffffffffffbddbfffffffffffffffffffffffffffff9ffffffffffffffffffcfffed7dfffffffffffffffff67feffffffffffffffffffffffffffff7efffffffffffffffff3fffb7f5fffffffffffffffffefffefbffffff9effff7ffffffffffffffffffffffafffffffffdfffffffffffffff7fffdfffbfffbffefffff7afffffdfffffffffffffffffffffbeffffffff7ffffffffffffffffdff7ffffbff5fffbfffffffffffffeffffff7fffffdfffffffffffffffffdffffffffbffffffffffff7ffd77fbffff69ffffff7fffbffbefffffffffffffffbffffefdffffffffefffffffffffffffffffefdffffff7efffffffffffffffffffffdfffffffffffffffeffdffffbffffffffffffffffdfff7effffefdfffffffffffffffff7fffffffffcfffffffffffff2fffffeffffffffffffffffffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffeffffffbffffffffbfdffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffeffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffbfffffffffffffffffffffffffffffdffffffffffffffbff7fffbfff9ffffffffffffffffbff5fffbfffffffffffffeffffff7fffffdfffffffffffffffffdffffffffbffffffffffff7fbffffddfffffffff6ffff6fffffdbfffffffffffffffffffffffffffff7fffefffffffffffffffdffeffffffffffbfffffbffffffffff7fffffffffffffffbfffdfffffffffffffffffffffffbffffddfffffffff6ffff6fffffdbfffffffffffffffffffffffffffff7fffeffffffffffffffeffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffc7bfdffffffffffbffffffffffffffff7ffffffffffffffffff7ffbffffdffffffffffffffffffffeffffffffffffffffffffffffffff7fffffffffffffffeffdfffeff7effffffffffffffff67feffffffffffffffffffffffffffff7efffffffffffffffff3fffb7f5fffffffffffffffffbddbfffffffffffffffffffffffffffff9ffffffffffffffffffcfffed7dfffffffffffffffff67feffffffffffffffffffffffffffff7efffffffffffffffff3fffb7f5fffffffffffffffffefffefbffffff9effff7ffffffffffffffffffffffafffffffffdfffffffffffffff7fffdffffbf7fffffff9fffffffffffffffffffff7ffffffffffffffffff7fffffefffffffffffffff7fffffdffefffffffffffffffffffefffff7ffffffffffffffffffffdffffffffffffffbffffffffff7ffbfffffffffffffffffffbffffffdfffffffffffffffffff7fffffffffffffffefffffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbffffffffffffffffffff7effffefdfffffffffffffffff7fffffffffcfffffffffffff2fffffeffffffffffffffffffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffefffffffffffffffffffffffffffffffffffffffdffffffffffffffffff7fffffffffefbffffffffffbfeffffffffe7ffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffbffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffff7fffffffffffffffeffdfffeff7efffffffffffffffffffbfffffffffffffffffffffffffffffdffffffffffffffbff7fffbfff9ffffffffffffffffffdffffffffffffffffffffffffffffeffffffffffffffffffffffff7fffffffffffffffffffbfffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffefff77fffffffffbdfffbdffff7fefffffffffffffffffffffffffffffdffbffffffffffffffffd7fadfbffdfffffffffffffeffffffff7ffffffffffffffdffffffffffeffffffffffffffff3fde7fffffffffffeffffffffffffffffdffffffffffffffffffdffefff7ffffffffffffffffffffbfffffffffffffffffffffffffffffdffffffffffffffbff7fffbfff9ffffffffffffffffbddbfffffffffffffffffffffffffffff9ffffffffffffffffffcfffed7dfffffffffffffffffef7dfffeffffffffffffbfffffffdffff7fffffffffffffffff7fffffffffeffffffffffffdf7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbfffffffffffffffffffbf7fffffff9fffffffffffffffffffff7ffffffffffffffffff7fffffefffffffffffffff7ffbfffffffff7fffffffffffffffffffff7fffffffffffff7fffffdfffffffff7ffffffffffffffff7ffbfffffffffffffffffffbffffffdfffffffffffffffffff7ffffffffffbffffefffffbfff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbffffffffffffffffffff7effffefdfffffffffffffffff7fffffffffcfffffffffffff2fffffeffffffffffffffffffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffeffffffbffffffffbfdffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffefff77fffffffffbdfffbdfffd7fefffffffffffffffffffffffffffffdffbfffffffffffffff67feffffffffffffffffffffffffffff7efffffffffffffffff3fffb7f5fffffffffffffffffbff5fefbfffffffffffffeffffff7fffffdfffffffffffffffffdffffffffbffffffffffff7fdfffbffbffdbffff7fffffffffffffffffffdffffffffffbffff7ffffffffffffffffefffffffefff77fffffffffbdfffbdffff7fefffffffffffffffffffffffffffffdffbffffffffffffffff7effffefdfffffffffffffffff7fffffffffcfffffffffffff2fffffefffffffffffffffffffffdffefffffffffffffffffffefffff7ffffffffffffffffffffdffffffffffffffbfffffffff7effffefdfffffffffffffffff7fffffffffcfffffffffffff2fffffeffffffffffffffffff3fde7fffffffffffeffffffffffffffffdffffffffffffffffffdffefff7ffffffffffffffffdfffbffbffdbffff7fffffffffffffffffffdffffffffffbffff7ffffffffffffffffeffffff7ffffeffef7feffffdffffffffffffffffff7fffffffffffeffffdfffffffffffffffbfffffffffd7fadfbffdfffffffffffffeffffffff7ffffffffffffffdffffffffffeffffffffffffffffbddbfffffffffffffffffffffffffffff9ffffffffffffffffffcfffed7dffffffffffffffffbfffbffefffff7afffffdfffffffffffffffffffffbeffffffff7ffffffffffffffffdff7ffffbff5fffbfffffffffffffeffffff7fffffdfffffffffffffffffdffffffffbffffffffffff7ffef7dfffeffffffffffffbfffffffdffff7fffffffffffffffff7fffffffffeffffffffffffdfbff5fffbfffffffffffffeffffff7fffffdfffffffffffffffffdffffffffbffffffffffff7ffd77fbffff69ffffff7fffbffbefffffffffffffffbffffefdffffffffeffffffffffffffffff7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbfffffffffffffffffffbf7fffffff9fffffffffffffffffffff7ffffffffffffffffff7fffffefffffffffffffff7fffefdffffff7efffffffffffffffffffffdffffffffffffffffffdffffbffffffffffffffffdffefffffffffdfffffffffffffffffffffdfffffffffffffdffff7ffffffffffdfffffffffffffbfffffffff7fffffffffffffffffffff7fffffffffffff7fffffdfffffffff7fffffffffffffff7effffefdfffffffffffffffff7fffffffffcfffffffffffff2fffffeffffffffffffffffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbffffffffffffffffffff7effffefdfffffffffffffffff7fffffffffcfffffffffffff2fffffeffffffffffffffffffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffefffffffffffffffffdffefefffffffffffffffffdfffdfffbffffffeffffffffffffeffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffbffffffffffffffbffffffffbfdffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffeffffffffffffffffffffffffffffd77fbffff69ffffff7fffbffbefffffffffffffffbffffefdffffffffeffffffffffffffffffbff5fffbfffffffffffffeffffff7fffffdfffffffffffffffffdffffffffbffffffffffff7ffef7dfffeffffffffffffbfffffffdffff7fffffffffffffffff7fffffffffeffffffffffffdffdffeffffffffffbfffffbffffffffff7fffffffffffffffbfffdfffffffffffffffffffffdff7ffbfffffffffffefffffeffffffffffdfffffffffffffffeff7fffffffffffffffffffffff7ffffeffef7feffffdffffffffffffffffff7fffffffffffeffffdfffffffffffffffbfffffffbfffbffefffff7afffffdfffffffffffffffffffffbeffffffff7ffffffffffffffffdff7ffffbff5fffbfffffffffffffeffffff7fffffdfffffffffffffffffdffffffffbffffffffffff7ffef7dfffeffffffffffffbfffffffdffff7fffffffffffffffff7fffffffffeffffffffffffdf7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbfffffffffffffffffffd77fbffff69ffffff7fffbffbefffffffffffffffbffffefdffffffffeffffffffffffffffff7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbffffffffffffffffffff7effffefdfffffffffffffffff7fffffffffcfffffffffffff2fffffeffffffffffffffffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbffffffffffffffffffff7effffefdfffffffffffffffff7fffffffffcfffffffffffff2fffffeffffffffffffffffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbfffffffffffffffffffffffffffffdffefefffffffffffffffffdfffdfffbffffffeffffffffffffeffffffbffffffffffffffff7ffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffbffefffff7afffffdfffffffffffffffffffffbeffffffff7ffffffffffffffffdff7ffffbff5fffbfffffffffffffeffffff7fffffdfffffffffffffffffdffffffffbffffffffffff7ffd77fbffff69ffffff7fffbffbefffffffffffffffbffffefdffffffffeffffffffffffffffff7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffff3fffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffcfffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffff3ffffffffffffffffffffbfffffffff7fffffffffffffffffffff7fffffffffffff7fffffdfffffffff7ffffffffffffffff7ffbfffffffffffffffffffbffffffdfffffffffffffffffff7fffffffffffffffeffffffffffdffefffffffffffffffffffefffff7ffffffffffffffffffffdffffffffffffffbffffffffff7ffbfffffffffffffffffffbffffffdfffffffffffffffffff7fffffffffffffffefffffffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffefffffffffffffffffdffefefffffffffffffffffdfffdfffbffffffeffffffffffffeffffffbfffffffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffefffffffffffffffffdffefefffffffffffffffffdfffdfffbffffffeffffffffffffeffffffbffffff7ffffeffef7feffffdffffffffffffffffff7fffffffffffeffffdfffffffffffffffbfffffffbfffbffefffff7afffffdfffffffffffffffffffffbeffffffff7ffffffffffffffffdff7ffffefffefbffffff9effff7ffffffffffffffffffffffafffffffffdfffffffffffffff7fffdfffffffffffffffffffffffffffffffffffffffdfffffffffffffffffff3fffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffcffffffffffffffffffffefffffffffdfffffffffffffffffffffdfffffffffffffdffff7ffffffffffdfffffffffffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbfffffffffffffffffffffffffffffdffefefffffffffffffffffdfffdfffbffffffeffffffffffffeffffffbfffffffbff5fffbfffffffffffffeffffff7fffffdfffffffffffffffffdffffffffbffffffffffff7ffd77fbffff69ffffff7fffbffbefffffffffffffffbffffefdffffffffeffffffffffffffffffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffefffffffef7dfffeffffffffffffbfffffffdffff7fffffffffffffffff7fffffffffeffffffffffffdfefffefbffffff9effff7ffffffffffffffffffffffafffffffffdfffffffffffffff7fffdffffd77fbffff69ffffff7fffbffbefffffffffffffffbffffefdffffffffeffffffffffffffffff7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbfffffffffffffffffffffffffffffdffefefffffffffffffffffdfffdfffbffffffeffffffffffffeffffffbffffffffefdffffff7efffffffffffffffffffffdffffffffffffffffffdffffbffffffffffffffffdfbfffbffefffff7afffffdfffffffffffffffffffffbeffffffff7ffffffffffffffffdff7ffff7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbfffffffffffffffffff7ffbfffffffffffefffffeffffffffffdfffffffffffffffeff7fffffffffffffffffffffffffefdffffff7efffffffffffffffffffffdfffffffffffffffeffdffffbffffffffffffffffdfffffbfffffffffffffffffffffffffffffdffffffffffffffbff7fffbfff9ffffffffffffffffefffefbffffff9effff7ffffffffffffffffffffffafffffffffdfffffffffffffff7fffdffffbf7fffffff9fffffffffffffffffffff7ffffffffffffffffff7fffffefffffffffffffff7fffdffeffffffffffbfffffbffffffffff7fffffffffffffffbfffdfffffffffffffffffffffffbfffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffdffffffffffffffffffffffffffffeffffffffffffffffffffffff7ffffffffffffffffffffc7bfdffffffffffbffffffffffffffff7ffffffffffffffffff7ffbffffdfffffffffffffffffffffffff7ffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbfffffffffffffffffffbf7fffffff9fffffffffffffffffffff7ffffffffffffffffff7fffffefffffffffffffff7fffffdffefffffffffffffffffffefffff7ffffffffffffffffffffdffffffffffffffbffffffffff7ffbfffffffffffffffffffbffffffdfffffffffffffffffff7fffffffffffffffefffffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbfffffffffffffffffffffffffffffdffefefffffffffffffffffdfffdfffbffffffeffffffffffffeffffffbfffffffeffffffffe7ffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffdfdffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffefffffffffffffffffffffffffffbffffddfffffffff6ffff6fffffdbfffffffffffffffffffffffffffff7fffefffffffffffffff7fdb6ffef7fffffffffffffbfffffffffdfffffffffffff7ffffffffffbfffffffffffffffff67feffffffffffffffffffffffffffff7efffffffffffffffff3fffb7f5fffffffffffffffff7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbfffffffffffffffffffff7ffbfffffffffffffffffffbffffffdfffffffffffffffffff7fffffffffffffffeffffffffffdffefffffffffffffffffffefffff7ffffffffffffffffffffdffffffffffffffbffffffff7ffbfffffffffffefffffeffffffffffdfffffffffffffffeff7ffffffffffffffffffffffffefff77fffffffffbdfffbdffff7fefffffffffffffffffffffffffffffdffbffffffffffffffffd7fadfbffdfffffffffffffeffffffff7ffffffffffffffdffffffffffefffffffffffffffff7fdb6ffef7fffffffffffffbfffffffffdfffffffffffff7ffffffffffbffffffffffffffffbfffbffefffff7afffffdfffffffffffffffffffffbeffffffff7ffffffffffffffffdff7ffffefffefbffffff9effff7ffffffffffffffffffffffafffffffffdfffffffffffffff7fffdffffbf7fffffff9fffffffffffffffffffff7ffffffffffffffffff7fffffefffffffffffffff7fffefdffffff7efffffffffffffffffffffdffffffffffffffffffdffffbffffffffffffffffdffefffffffffdfffffffffffffffffffffdfffffffffffffdffff7ffffffffffdfffffffffffffbfffffffff7fffffffffffffffffffff7fffffffffffff7fffffdfffffffff7ffffffffffffffff7ffbfffffffffffffffffffbffffffdfffffffffffffffffff7fffffffffffffffeffffffffffdffefffffffffffffffffffefffff7ffffffffffffffffffffdffffffffffffffbfffffffff7effffefdfffffffffffffffff7fffffffffcfffffffffffff2fffffeffffffffffffffffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbfffffffffffffffffffffffffffffdffefefffffffffffffffffdfffdfffbffffffeffffffffffffeffffffbfffffffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffeffffffbfffbffefffff7afffffdfffffffffffffffffffffbeffffffff7ffffffffffffffffdff7ffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbfffffffffffffffffffd77fbffff69ffffff7fffbffbefffffffffffffffbffffefdffffffffeffffffffffffffffff7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbffffffffffffffffffbffffddfffffffff6ffff6fffffdbfffffffffffffffffffffffffffff7fffefffffffffffffff7fdb6ffef7fffffffffffffbfffffffffdfffffffffffff7ffffffffffbffffffffffffffffffd7fadfbffdfffffffffffffeffffffff7ffffffffffffffdffffffffffeffffffffffffffffffdffffffffffffffffffffffffffffeffffffffffffffffffffffff7ffffffffffffffffffffd77fbffff69ffffff7fffbffbefffffffffffffffbffffefdffffffffeffffffffffffffffff7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbfffffffffffffffffffefffffffffdfffffffffffffffffffffdfffffffffffffdffff7ffffffffffdfffffffffffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbffffffffffffffffffdfffbffbffdbffff7fffffffffffffffffffdffffffffffbffff7ffffffffffffffffeffffff7ffffeffef7feffffdffffffffffffffffff7fffffffffffeffffdfffffffffffffffbfffffffffffbfffffffffffffffffffffffffffffdffffffffffffffbff7fffbfff9ffffffffffffffffefffefbffffff9effff7ffffffffffffffffffffffafffffffffdfffffffffffffff7fffdffffef7dfffeffffffffffffbfffffffdffff7fffffffffffffffff7fffffffffeffffffffffffdfbff5fffbfffffffffffffeffffff7fffffdfffffffffffffffffdffffffffbffffffffffff7ffd77fbffff69ffffff7fffbffbefffffffffffffffbffffefdffffffffeffffffffffffffffff7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbfffffffffffffffffffbf7fffffff9fffffffffffffffffffff7ffffffffffffffffff7fffffefffffffffffffff7ffbfffffffff7fffffffffffffffffffff7fffffffffffff7fffffdfffffffff7fffffffffffffff7effffefdfffffffffffffffff7fffffffffcfffffffffffff2fffffeffffffffffffffffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbfffffffffffffffffffffffffffffdffefefffffffffffffffffdfffdfffbffffffeffffffffffffeffffffbfffffffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffeffffffbffffffffbfdffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffeffffffffffffffffffffffffffffd77fbffff69ffffff7fffbffbefffffffffffffffbffffefdffffffffefffffffffffffffffffefdffffff7efffffffffffffffffffffdffffffffffffffffffdffffbffffffffffffffffdfbfffbffefffff7afffffdfffffffffffffffffffffbeffffffff7ffffffffffffffffdff7ffffbff5fffbfffffffffffffeffffff7fffffdfffffffffffffffffdffffffffbffffffffffff7ffef7dfffeffffffffffffbfffffffdffff7fffffffffffffffff7fffffffffeffffffffffffdf7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffff3ffffffffffffffffffffbfffffffff7fffffffffffffffffffff7fffffffffffff7fffffdfffffffff7ffffffffffffffff7ffbfffffffffffffffffffbffffffdfffffffffffffffffff7fffffffffffffffefffffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbfffffffffffffffffffffffffffffdffefefffffffffffffffffdfffdfffbffffffeffffffffffffeffffffbfffffffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffefffffffffffffffffdffefefffffffffffffffffdfffdfffbffffffeffffffffffffeffffffbfffffffefffefbffffff9effff7ffffffffffffffffffffffafffffffffdfffffffffffffff7fffdffffef7dfffeffffffffffffbfffffffdffff7fffffffffffffffff7fffffffffeffffffffffffdffdffeffffffffffbfffffbffffffffff7fffffffffffffffbfffdfffffffffffffffffffffffff7ffffffffffffffffffffffffffffbfffffffffffffffffffffffffdffffffffffffffffffffffffffff7ffffffffeffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffd77fbffff69ffffff7fffbffbefffffffffffffffbffffefdffffffffeffffffffffffffffff7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbfffffffffffffffffffbf7fffffff9fffffffffffffffffffff7ffffffffffffffffff7fffffefffffffffffffff7fffffdffefffffffffffffffffffefffff7ffffffffffffffffffffdffffffffffffffbfffffffff7effffefdfffffffffffffffff7fffffffffcfffffffffffff2fffffeffffffffffffffffffff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbfffffffffffffffffffffffffffffdffefefffffffffffffffffdfffdfffbffffffeffffffffffffeffffffbffffffffff7f7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffd7fadfbffdfffffffffffffeffffffff7ffffffffffffffdffffffffffeffffffffffffffffeffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffefffffffffffffffdffeffffffffffbfffffbffffffffff7fffffffffffffffbfffdfffffffffffffffffffffffdfffbffbffdbffff7fffffffffffffffffffdffffffffffbffff7ffffffffffffffffeffffffff7fdb6ffef7fffffffffffffbfffffffffdfffffffffffff7ffffffffffbffffffffffffffffff7ffffffffffffffffffffffffffffbfffffffffffffffffffffffffdfffffffffffffffffff3fde7fffffffffffeffffffffffffffffdffffffffffffffffffdffefff7ffffffffffffffffffffffffffdfffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbddbfffffffffffffffffffffffffffff9ffffffffffffffffffcfffed7dffffffffffffffffbfffbffefffff7afffffdfffffffffffffffffffffbeffffffff7ffffffffffffffffdff7ffffbff5fffbfffffffffffffeffffff7fffffdfffffffffffffffffdffffffffbffffffffffff7ffff7ffbfffffffffffffffffffbffffffdfffffffffffffffffff7fffffffffffffffefffffffffffffffff7ffbfbfffffffffffffffff7fff7ffffefffffbffffffffffffbfffffffeffffffbffffffffbfdffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffdffefffffffffffffffffffefffff7ffffffffffffffffffffdffffffffffffffbffffffffff7ffbfffffffffffffffffffbffffffdfffffffffffffffffff7fffffffffffffffefffffff7fddfefffb5effffffdfffeffaffffffffffffffffefffbf7ffffffffbfffffffffffffffffffef7dfffeffffffffffffbfffffffdffff7fffffffffffffffff7fffffffffeffffffffffffdfbddbfffffffffffffffffffffffffffff9ffffffffffffffffffcfffed7dfffffffffffffffffffffffffffdffefefffffffffffffffffdfffdfffbffffffeffffffffffffeffffffbffffffffdffeffffffffffbfffffbffffffffff7fffffffffffffffbfffdfffffffffffffffffffffffbfffbffefffff7afffffdfffffffffffffffffffffbeffffffff7ffffffffffffffffdff777bfff9ffffbf7ffffffffffffffffffdffffffff3fffffffffffffbcffffbffffffffffffffffffffffdfdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffeffffffffffbfffffbffffffffff7fffffffffffffffbfffdfffffffffffffffffffffffdfffbffbffdbffff7fffffffffffffffffffdffffffffffbffff7ffffffffffffffffefffffff3fde7fffffffffffeffffffffffffffffdffffffffffffffffffdffefff7ffffffffffffffffbfffbffefffff7afffffdfffffffffffffffffffffbeffffffff7ffffffffffffffffdff7fffffffdffefffffffffffffffffffefffff7ffffffffffffffffffffdffffffffffffffbfffffff',
srilanka:'217.221.afdf3fbfddfffd7fef7fbffffffbfffffefffffffffffffffffffffdffdfc7d6fdf7ffff7ffffff77fffffffffffffffffffffffffffffbea3ffbeff7ffbfffffffffffffffffffffffffffffffffffffffff7f7bffffff7ffffffffffebffffeffffefffffffffffffefffffffffaedffffffb7ff7ffffffdfefff7ffbfffffffffffffffffffffffffd7f77ff9fffffffffffffffffffffffffffffffffffdfffffffffffbbfffdfffffd9fffffffffffffbffffffffffffffffffffffffffff7f1cefdf9efbff7fffddffff7ffefbfdf7ffffbffff7ffffffffffffefcfffffffffffffffffffffffeff7fffffffffffffffffffefffff57d9ff5fffbffdfffffffffffffffffffffffffffffffffffffffffbffbf9fadebffeffffeffffffeeffffffffffffffffffffffffffff7d7bdffffffffffffdffeffffffeff9bffffffffffffffffffffffffef6fffffffefffffffffd7ffffdffffdfffffffffffffdfffffffff5d9ffffff7feffefffffbfdffffef7fffffffffffffffffffffffffbf06ffef4ffdffbfffeeffffbf7ffdfefbffffdffffbfffffffffff7f3fdffffffffffffffbffffffffffffffffffffffffffffffffffffabecffafffdffefffffffffffffffffffffffffffffffffffffffffffff7fffffdfffffffffffffffbffffffffffffffffffffffffffffbffffffffff5ebffffffffbffffdfffffffffffffffffffffffffff7dbfcfffffffff7fffffffff7dffffffffffffffffffffffbfffffffefcfffffffffffffffffffffffeff7fffffffffffffffffffefffffdfbfffffffffffffffffffbffffffffffffffffffffffffffffffffbe7ffcfe77fff7fdbffdfeffffffeffffbfffffffffffffffffffff75feffffffdbffbffffffe7ffffbffdfffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffddf7fefdffeaafffdfffffff7fffffffffffdffffffffffffffffffbf06ffef4ffdffbfffeeffffbf7ffdfefbffffdffffbfffffffffff7fdfddf7effffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffbffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffbffffffffffffffffffffffffffffffffffffff7d7bdffffffffffffdffeffffffeff9bffffffffffffffffffffffffe7ebffffffffffffff7ffffffffffffffffffffffffffffffffffff57d9ff5fffbffdfffffffffffffffffffffffffffffffffffffffffbffbf9fadebffeffffeffffffeeffffffffffffffffffffffffffff7ffffffffffbc7ffffffff7ffffbffffffffffffffffffffffffffffa7f9ffffffffffefffffffffaffffffffffffffffffffff7fffffffdfbfffffffffffffffffffbffffffffffffffffffffffffffffffffbe7ffcfe77fff7fdbffdfeffffffeffffbfffffffffffffffffffff77ffeffdffdff7ffffffffffffffffdbfffffffffffffffff7ffffffaedffffffb7ff7ffffffdfefff7ffbfffffffffffffffffffffffffddfffefffffecfffffffffffffdffffffffffffffffffffffffffffbbffedfbffd55fffbffffffffeffffffffffbffffffffffffffffff7fdfddf7effffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffbffffffffffffffffffffffffffffffffffffffffffffffbebdeffffffffffffef7ffffff7fffcdfffffffffffffffffffffff7ff7f3f5bd7ffdffffdffffffddfffffffffffffffffffffffffffffa7f9ffffffffffefffffffffaffffffffffffffffffffff7fffffff5fbf7e7fbbfffbfedffe7ffffff7fffffdfffffffffffffffffffffbbb7fffeffeffbffffffffffffffbfedfffffffffffffffffbfffff75feffffffdbffbffffffe7ffffbffdfffffffffffffffffffffffffeeff7fffff77efffffffffffffeffffffffffffffffffffffffffffddf7fefdffeaafffdfffffff7fffffffffffdffffffffffffffffffbf06ffef4ffdffbfffeeffffbf7ffdfefbffffdffffbfffffffffff7fdfddf7effffffffffffffffffffffffffffffffff7ffffffffffffffdfffffffffffffeffffffffffffffffffffffffffffffffffffff5fd6ffffffffffff7ffbffffffbff7eefffffffffffffffffffffffbffbf9fadebffeffffeffffffeeffffffffffffffffffffffffffff7dbfcfffffffff7fffffffff7dffffffffffffffffffffffbfffffffafdf3fbfddfffd7fef7fbffffffbfffffefffffffffffffffffffffd70bf7f7affeffdff77fffffdfbffe7ffdffffeffffdfffffffffffba7fffffffedffdfffff7fbffffdffeffffffffffffffffffffffff7fdfddf7effffffffffffffffffffffffffffffffff7ffffffffffffeeff7fffff77efffffffffffffefffffffffffffffffffffffffffffffffdffbffffffffffffffffffffffffffffffffffffffffffffffbbffedfbffd55fffbffffffffeffffffffffbffffffffffffffffff7d7bdffffffffffffdffeffffffeff9bffffffffffffffffffffffffeefdffbffbfffefffffffffffffffb7ffffffffffffffffffefffffd7f77ff9fffffffffffffffffffffffffffffffffffdfffffffffffbe7ffcfe77fff7fdbffdfeffffffeffffbfffffffffffffffffffff7f1cefdf9efbff7fffddffff7ffefbfdf7ffffbffff7ffffffffffffeeff7fffff77efffffffffffffeffffffffffffffffffffffffffffddf7fefdffeaafffdfffffff7fffffffffffdffffffffffffffffffbbffedfbffd55fffbffffffffeffffffffffbffffffffffffffffff7d57ef7dfffef7ffffffffffffffffffffffffffffffffffffffffffaedffffffb7ff7ffffffdfefff7ffbfffffffffffffffffffffffffdfc7fffffffffffffffefffffffffffffffffffffffffffffffffffbbf7fffeffeffbffffffffffffffffedfffffffffffffffffbfffff7ff7f3f5bd7ffdffffdffffffddfffffffffffffffffffffffffffffeffe7eb6bfefbffffbffffffbbfffffffffffffffffffffffffffffdfdeffffffdfffffffffbfefffbffffbfffffffffffffbfffffffffbffffffffff5ebffffffffbffffdffffffffffffffffffffffffffffffffdffff7ffffffffffffffffeffffffffffffffffffffffffffffa7f9ffffffffffefffffffffaffffffffffffffffffffff7fffffffd7f77ff9fffffffffffffffffffffffffffffffffffdfffffffffffbffffffffff5ebffffffffbffffdfffffffffffffffffffffffffff7d7bdffffffffffffdffeffffffeff9bffffffffffffffffffffffffaf6bffffffffffffbffdffffffdff37ffffffffffffffffffffffff5fd6ffffffffffff7ffbffffffbff7eefffffffffffffffffffffffbea3ffbeff7ffbfffffffffffffffffffffffffffffffffffffffff7ff7f3f5bd7ffdffffdffffffddfffffffffffffffffffffffffffffafdf3fbfddfffd7fef7fbffffffbfffffefffffffffffffffffffffdddbff7ff7fffdfffffffffffffff7fefffffffffffffffffdfffffbbf7fffeffeffbffffffffffffffffedfffffffffffffffffbfffff75feffffffdbffbffffffe7ffffbffdfffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffddf7fefdffeaafffdfffffff7fffffffffffdffffffffffffffffffbbffedfbffd55fffbffffffffeffffffffffbffffffffffffffffff7f1cefdf9efbff7fffddffff7ffefbfdf7ffffbffff7ffffffffffffe38dfbf3df7fffeffbbfffffefdf7fbffefff7fffffefffffffffffd70bf7f7affeffdff77fffffdfbffe7ffdffffeffffdfffffffffffbfefeef3fffffffffffffffffffffffffffffffffffbffffffffffffffff7fffeffffffffffffffffffffffffffffffffffffffffffffffabecffafffdffefffffffffffffffffffffffffffffffffffffffffdffffffffff2fdffffffffdffffefffffffffffffffffffffffffffbe7ffcfe77fff7fdbffdfeffffffeffffbfffffffffffffffffffff7f7bffffff7ffffffffffebffffeffffefffffffffffffefffffffffaedffffffb7ff7ffffffdfefff7ffbfffffffffffffffffffffffffddfffefffffecfffffffffffffdffffffffffffffffffffffffffffbf06ffef4ffdffbfffeeffffbf7ffdfefbffffdffffbfffffffffff7fdfddf7effffffffffffffffffffffffffffffffff7fffffffffffffffffeffdffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffdffffffffffffffffffffffffffffffffffffffbffbf9fadebffeffffeffffffeeffffffffffffffffffffffffffff7f1cefdf9efbff7fffddffff7ffefbfdf7ffffbffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffdfc7d6fdf7ffff7ffffff77fffffffffffffffffffffffffffffbffffffffff5ebffffffffbffffdfffffffffffffffffffffffffff7ffefffffffffffffffffffeffffffffffffffffffffffffffffffffafdf3fbfddfffd7fef7fbffffffbfffffefffffffffffffffffffffddfbff7ff7fffdfffffffffffffff7fefffffffffffffffffdfffffba7fffffffedffdfffff7fbffffdffeffffffffffffffffffffffff77fffbfffffb3fffffffffffff7fffffffffffffffffffffffffffffeefb7ffef775dfffefffffffbfffffffffffeffffffffffffffffffd70bf7f7affeffdff77fffffdfbffe7ffdffffeffffdfffffffffffbf06ffef4ffdffbfffeeffffbf7ffdfefbffffdffffbfffffffffff7fdfddf7effffffffffffffffffffffffffffffffff7ffffffffffffffdfffffffffffffeffffffffffffffffffffffffffffffffffffffdfc7fffffffffffffffefffffffffffffffffffffffffffffffffffbffffffffff5ebffffffffbffffdfffffffffffffffffffffffffff7f7bffffff7ffffffffffebffffeffffefffffffffffffefffffffffeefdffbffbfffefffffffffffffffb7ffffffffffffffffffefffffddfffefffffecfffffffffffffdffffffffffffffffffffffffffffbbffedfbffd55fffbffffffffeffffffffffbfffffffffffffffffffffff7fffeffffffffffffffffffffffffffffffffffffffffffffffa7f9ffffffffffefffffffffaffffffffffffffffffffff7fffffff57d9ff5fffbffdfffffffffffffffffffffffffffffffffffffffffbea3ffbeff7ffbfffffffffffffffffffffffffffffffffffffffff7ff7f3f5bd7ffdffffdffffffddfffffffffffffffffffffffffffffefffffffff79feffffffffefff7ffffffffffffffffffffffffffff5fe3ffffffffffd7ffffffff5fffffffffffffffffffffff6ffffffbe7ffcfe77fff7fdbffdfeffffffeffffbfffffffffffffffffffff77ffeffdffdff7ffffffffffffffffdbfffffffffffffffff7ffffffeefdffbffbfffefffffffffffffffb7ffffffffffffffffffefffff5dbffffff7feffefffffbfdffffef7fffffffffffffffffffffffffba7fffffffedffdfffff7fbffffdffeffffffffffffffffffffffff77ffdbf7ffbbaeff7ffffffffdffffffffff7fffffffffffffffffffe38dfbf3df7fffeffbbfffffefdf7fbffefff7fffffefffffffffffd70bf7f7affeffdff77fffffdfbffe7ffdffffeffffdffffffffffffffffbff7ffffffffffffffffffffffffffffffffffffffffffffff7d57ef7dfffef7ffffffffffffffffffffffffffffffffffffffffffeffe7eb6bfefbffffbffffffbbfffffffffffffffffffffffffffff5fe3ffffffffffdfffffffff5fffffffffffffffffffffffeffffffbf7fffffffffffffffffff7ffffffffffffffffffffffffffffffff75feffffffdbffbffffffe7ffffbffdfffffffffffffffffffffffffe38dfbf3df7fffeffbbfffffefdf7fbffefff7fffffefffffffffffd7f77ff9fffffffffffffffffffffffffffffffffffdffffffffffffffffbff7ffffffffffffffffffffffffffffffffffffffffffffff7d57ef7dfffef7ffffffffffffffffffffffffffffffffffffffffffeffe7eb6bfefbffffbffffffbbfffffffffffffffffffffffffffffdffffffffff2fdffffffffdffffefffffffffffffffffffffffffffbe7ffcfe77fff7fdbffdfeffffffeffffbfffffffffffffffffffff77ffeffdffdff7ffffffffffffffffdbfffffffffffffffff7ffffffaedffffffb7ff7ffffffdfefff7ffbfffffffffffffffffffffffffddfffefffffecffffffeffffffdffffffffffffffffffffffffffffbbffedfbffd55fffbffffffffeffffffffffbffffffffffffffffff7f1cefdf9efbff7fffddffff7ffefbfdf7ffffbffff7ffffffffffffe38dfbf3df7fffeffbbfffffefdf7fbffefff7fffffefffffffffffd7f77ff9fffffffffffffffffffffffffffffffffffdffffffffffffffffbff7fffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffff7fffffffffffffffffffffffffffffffffffffffaf6bffffffffffffbffdffffffdff37ffffffffffffffffffffffffdfc7fffffffffffffffefffffffffffffffffffffffffffffffffffbffffffffff5ebffffffffbffffdfffffffffffffffffffffffffff7dfef9fdfeefffeb7ffbfdffffffdffff7ffffffffffffffffffffffeefdffbffbfffefffffffffffffffb7ffffffffffffffffffefffff5dbffffff7feffefffffbfdffffef7fffffffffffffffffffffffffbbfffdfffffd9fffffffffffffbffffffffffffffffffffffffffff77ffdbf7ffbbaeff7ffffffffdffffffffff7fffffffffffffffffffe38dfbf3df7fffeffbbfffffefdf7fbffefff7fffffefffffffffffd7f77ff9fffffffffffffffffffffffffffffffffffdfffffffffffbfefeef3fffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffdfffffffffffffffffffffffffffffffffffffffffffffffffffdffbffffffffffffffffffffffffffffffffffffffffffffffbe7ffcfe77fff7fdbffdfeffffffeffffbfffffffffffffffffffff7f1cefdf9efbff7fffddffff7ffefbfdf7ffffbffff7ffffffffffffeefdffbffbfffefffffffffffffffb7ffffffffffffffffffefffffddf7fefdffeaafffdfffffff7fffffffffffdffffffffffffffffffbf06ffef4ffdffbfffeeffffbf7ffdfefbffffdffffbfffffffffff7dfef9fdfeefffeb7ffbfdffffffdffff7ffffffffffffffffffffffeeff7fffff77efffffffffffffeffffffffffffffffffffffffffffdfbfffffffffffffffffffbffffffffffffffffffffffffffffffffbe7ffcfe77fff7fdbffdfeffffffeffffbfffffffffffffffffffff7d7bdffffffffffffdffeffffffeff9bffffffffffffffffffffffffabecffafffdffefffffffffffffffffffffffffffffffffffffffff57d9ff5fffbffdfffffffffffffffffffffffffffffffffffffffffbea3ffbeff7ffbfffffffffffffffffffffffffffffffffffffffff7ff7f3f5bd7ffdffffdffffffddfffffffffffffffffffffffffffffeffe7eb6bfefbffffbffffffbbfffffffffffffffffffffffffffffdffdfc7d6fdf7ffff7ffffff77ffffffffffffffffffffffffffffffffffeffffbfffffffffffffff7ffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffefffffffff79feffffffffefff7ffffffffffffffffffffffffffff5fe3ffffffffffdfffffffff5fffffffffffffffffffffffeffffffbf3fffffffffffffffffffffffbfffdffffffffffffffffffbfffff7dfef9fdfeefffeb7ffbfdffffffdffff7ffffffffffffffffffffffef6fffffffefffffffffd7ffffdffffdfffffffffffffdfffffffffddfbff7ff7fffdfffffffffffffff7fefffffffffffffffffdfffffba7fffffffedffdfffff7fbffffdffeffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffeefb7ffef775dfffefffffffbfffffffffffeffffffffffffffffffddf7fefdffeaafffdfffffff7fffffffffffdffffffffffffffffffbf06ffef4ffdffbfffeeffffbf7ffdfefbffffdffffbfffffffffff7fdfddf7effffffffffffffffffffffffffffffffff7ffffffffffffbffeffffffffffffeffffffffffffbfffffffffffffffffffefffff1',
suburban:'225.225.ff7ffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffdfffffffffffffffdfffffffffffbfffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffff7ffffffffffffffffffffff7ffffffffffffffdffffffff77fffffffffffffffffffffffffffffefffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbff7ffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffeffffffffffffffefffffffffffffffffffffffffffffffffbffffffffffffffffffffbffffffffffdffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffbfffffffffffffffbfffffffffff7ffffffffffffffffffffbffffffffffffffffffffffbffffffffffffffeffffffffbfffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffdffffffffffffffdfffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffeffffffffffffffeffffffffffffffff7fffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffbff7ffffffffffffffffffffbfffffffffffffffffffffffffff7ffffffffffffffffffffffff7ffffffffffffffffbffffffffbfffffffffffdfffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffff7ffffffffffffefffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffdffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffdffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffeffffffffffffffffffffffffffffffffdfffffffffffffffdfffffffffffbffffffffffffffffffffdffffffffffffffffffffffdfffffffffffff7fffffffffdffffffffbffffffffffffffffffffffbffffffffffffffeffffffffbbffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffbffffffffffffffffffffbffffffffffdffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffdffffffffffffffffffffffdfffffffffffff7fffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffefffffffffffdffffffffffffffffffffeffffffffffffffffffffffefffffffffffffbfffffffffefffffff7fffffffffffffffffffffffffffffffdffffffffffffffffdffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffdffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffeffffffffffffffffffffffffffffffbffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffdfffffffffdffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffff7fffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffbffffffffffffffbffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffbfffffffffffffdfdfffffffffffffffffffffffffffffffffffffff7fffffffffffffbfbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffbffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffff7fffffeffffffffffffffffffffffffffffffffffffffffffffffffffeffffdffffffffffffffffffffffffffffffffffffffffffffffffffdffffbffffffffffffffffffffffffffffffffffffffffffffffffffbffff7ffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffddffff7fffffffffffffffffffffffffffffffffffffffffffffffffbbfffffefffffffffbffffffffffffffffffffffbffffffffffffffeffffffffbffffffff7ffffffffffffffffffffff7ffffffffffffffdffffffff7fffffffffeffffffffffffffffffffffefffffffffffffbfffffffffeffffffffdffffffffffffffffffffffdfffffffffffff7fffffffffdffffffffbffffffffffffffffffffffbffffffffffffffeffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffefffffffffffffff7ffffffff7fffffffffffbffffffffffffffffffdffffffffffffffffeffffffffeffffffffff7ffffffffffffffffffbffffffffffffffffdffffffffdfffffffffffefffffffffffffffff7ffffffffffffffffbffffffffbfffffffffffdfffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffeffffffffffffffffffffffffffffffffffdffffffffffffffffffffdffffffffffffffffffffffffffffffffffbffffffffffffffffffffbffffffffffffffffffeffffffffffffffffffffffffffffffbffffffffffffffffffffffffdffffffffffffffffffffffffffffff7ffffffffffffffffffffffffbfffffffffffffffffffffffffffffffefffffffffffffffffffffff7fffffffffffffffffffffffffffffffdffffffffffffffffffffffffeffffffffffffffffffffffffffffffbffffffffffffffffffffffffdffffffffffffffffffffffffffffff7ffffffffffffffffffffffffbfffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffdffbffffffffffffffffffffffffffffffffffffffffffffffffffffbff7ffffffffffffffffffffffffffffffffffffffffffffffffffff7fffefffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffbff7ffffffffffffffffffffffffffffffffffffffffffffffffffff7fffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffdffffffffffffffffffffffffffffffffffffffffbffffffffffffffbffffffffffffffffffffffffffffffffffffffff7ffffffffffffff7fffffffffffffffffffffffffffffffffffffffffeffffffffffffffeffffffffffffffffffffffffffffffffffffffffdffffffffffffffdffffffffffffffffffffffff7fffffffffffffff7ffffffffffffefffffffffffffffffffffffffffefffffffffffffffefffffffffffdfffffffffffffffffffffffffffdfffffffffffffffdfffffffffffbfffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffdffffffffffffffffffffffffffdffffffffffffffffffffffffffffbffffffffffffffffffffffffffbffffffffffffffffffffffffffff7ffffffffffffffffffffffffff7fffffffffffffffffffffffffffffefffffffffffffffffffffffffff7fffffffffffffbfbffffffffffffffffffffffffffffffffffffffffeffffffffffff7f7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffbfffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffff7fffffff7ffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffdffffffffffffffffffffffdfffffffffffff7fffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffbbffffffffffffffffdffffffffdfffffffffffeffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffdffbffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffbffffffffffffffffffffffffffffffffffffffff7ffffffffffffff7fffffffffffffffffffffffffffffffffffffffffeffffffffffffffeffffffffffffffffffffffffbfffffffffffffffbfffffffffff7fffffffffffffffffffffffffff7fffffffffffffff7ffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffdffffffffffffffffffffffdfffffffffffff7fffffffffdffffffffeffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffefffffffffffffffefffffffffffdffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffff7ffffffff7fffffffffffbffffffffffffffffffdffffffffffffffffeffffffffeffffffffff7ffffffffffffffffffffffffffffffffffefffffffffffffffefffffffffffdfffffffffffffffffffbfffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffdfffffffffffffffffeffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffdffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffeffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffbfffffffffff7fffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffbff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffdfdfffffffffffffffffffffffffffffffffffffff7fffffffffffffbfbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffff7fffffeffffffffffffffffffffffffffffffffffffffffffffffffffeffffdffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff77fffffdfffffffffffffffffffffffffffffffffffffffffffffffffeeffffbffffffffffeffffffffffffffffffffffefffffffffffffbfffffffffefff7fffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffff7ffffffffffffffffbffffffffbfffffffffffdffffffffffffffffffefffffffffffffff7ffffffff7fffffffffffbfffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffeffffffffffffffffffffffffffffffffffdffffffffffffffffffffdfffffffffffffffff7fffffffffffffffffffffffffffffffdffffffffffffffffffffffffeffffffffffffffffffffffffffffffbffffffffffffffffffffffffdffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffeffdffffffffffffffffffffffffffffffffffffffffffffffffffffdffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffbff7ffffffffffffffffffffffffffffffffffffffffffffffffffff7fffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffdffffffffffffffffffffffffffffffffffffffffbffffffffffffffbfffffffffffffffffffffffffefffffffffffffffefffffffffffdfffffffffffffffffffffffffffdfffffffffffffffdfffffffffffbfffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffff7fffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffdffffffffffffffffffffffffffffff7ffffffffffffffff1',
usa:'419.303.7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffbfffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffff7ffdfdfffffefffffffffeffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffbffffffffffffffbffdf7ffbffffffffffffffffffffffffffffffffffffffffbffffffffffeddffffffffffffff7fffbeffffffffffffffffdffdfbfffffffffaffffffffffffffffbfffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffeffffff7ebeffffbffffffffbfffffffffffffffffffffffffffffdfdffffffffbffffffbfb7fffffff7fffffdfffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffefbffffffbdffffffffffffffffefffffffeffffffffffffffffedfff7fffeefffff7effffffffdffeffff7fbffffffffffffffffffffffffffffbfffffffffff7fffffff7fffffffffffeff7fafffffff7bffffefffbffbfffffffffffffffffffffffffdbfffffffffb9fdfffffffffff7b7fffffdffffeff7fffffffffffffffffffffffffffffeffff7ffffffffffdfffffffffbfffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffff7fffffffffffffffffffffffffffff7ffffffffffffff7fffffeffffff7ebeffffbffffffffbfffffffffffffffffffffffffffffdfdffffffffbffffffbfb7dfffffffbdfff7ffffdffdfffffffffffffffffffffffffedfffffffffdcfefffffffffffffbfffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffbfffffffffffffffffffffffffffffbffffffffffffffbfffffdfffffffffffffffffffffffffffffffffffffffffffffeeffbffffffffffffffefffff7ffaffbfffffffffffffffffefffdbffffffffffffbffffffffffffffffffffffffffffffffffffedfffffffdffff7ffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffaffffffffffffffff7ff7ffeffffffffbfffffffffffffffffeffffffffffffffffffffffff7ffbfffffdfeffffffffffffffffffffffffffffefffffffffffffffffffdffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffb7ffdffffffdefffffffffffffff7fffffff7ffffffffffffffff7fefffbff77ffffff3ffffffbffef7ffffffffffffffffffffffffffffffffffffffff7ffffffffffdbffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffbbffffffffffffffffffdbfffffffffffffffffffffffffffffffffffffffff7fbffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffff7ebeffffbffffffffbfffffffffffffffffffffffffffffdfdffffffffbffffffbdf7f7fffffbfffffffffbfffffffffffffffffffffffffffffffffffffefffffffffffffffffffbeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffeffffffffffffffffffffffffffffffffdffffffffffbfffffffffffffffb7dfffffffbdfff7ffffdffdfffffffffffffffffffffffffedfffffffffdcfeffffffffffffdbefffffffdefffbffffeffeffffffffffffffffffffffff7fefffffffff6e7ffffffffffbffffffffffffffffffffffffffff7ffffeffffffffffffffffffffffff7ffffffffffffff7fffffeffffffffffffffffffffffffffffffffffffffffffffffd7fffff7fffffffffffffff7ffff7ffbfffffdfeffffffffffffffffffffffffffffefffffffffdfffffffffdffffffffffbdfffbfffffff9fafffffeffffffffeffffffffffffffffffffffffffff7f7fffffffffeffffffeffdffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffb7dfffffffbdfff7ffffdffdfffffffffffffffffffffffffedfffffffffdcfefffffffffffefbffdffffffffffffffffffffffffffffffffffffffffdfffffffff7fefffffffffffffffbffedfffffffffffffffffffffffffffffffffffffffffbfdffffffffffffffffffffffdffffff7fafffffff7bffffefffbffbfffffffffffffffffffffffffdbfffffffffb9fdfffffffffffffffffffffffffff7fffbffbffffffffffffffffeffffffffffffffffffffffffffffffffffffdbfffffffbfffffefffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeeffffffffffffffffbffefeffff7fffffffff7fffffffffffffffffffffffffffffffffffffdffffffffffffffffffb7dfffffffbdfff7ffffdffdffffffffffffff7ffffffffffedfffffffffdcfefffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffff7fffffffffffffffffffffffffffff7ffffffffffffff7fffffbfffffffffffffffffffffffffffffffffffffffffffffddff7ffffffffffffffdffffffeffffffffffffffff7fffbffbfffffffffffffffffffffffffffffffffffffffffffffffffffffaffbfffffffffffffffffefffdbffffffffffffbffffffffffffffffffffffffffffffffffffedfffffffdffff7ffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffd7fffff7fffffffffffffff7ffff7dffffffffffffffffbffbf7fffffffffdffffffffffffffff7fffffffffffffffffffffffffbffdfffffe7ffffffffffffffffffffffffffff7ffffffffffffffffffffeffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdbffeffffff6ffffffffffffffffbfffffffbffffffffffffffffb7ffffdffbbffffff9ffffffdf7ffbffffffffffffffffffffffffffffffffffffffffbffffffffffedfffffffffffffff7fffbeffffffffffffffffdffdfbfffffffffeffffffffffffffffbffffffffffffffffffffffffe5ffffffff6ffffdfff7ff7fffffffffffffffffffffffffb7fffffffff73fbffffffffffffffeffffff7ebeffffbffffffffbfffffffffffffffffffffffffffffdfdffffffffbffffffbfb7dfffffffbdfff7ffffdffdfffffffffffffffffffffffffedfffffffffdcfeffffffffffffffeffffffffffffffffffffffffffffffffffffffffffff77fffdfffffffffffff7ffffffbfff5fffffffffffffffffeffefdffffffff7fffffffffffffffffdfffffffffffffffffffffffffeffffff7ebeffffbffffffffbfffffffffffffffffffffffffffffdfdffffffffbffffffb7b7fffffdffffeff7fffffffffffffffffffffffffffffeffff7ffffffffffdfffffffffbffffdbefffffffdefffbffffeffeffffffffffffffffffffffff7fefffffffff6e7ffffffffffffff5fffffffffffffffffeffefdffffffff7fffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff77fffffffffffffffffff7fffffff3f5fffffdffffffffdfffffffffffffffffffffffffffffefeffffffffdffffffdbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdff7fffffffffffffffffffffffffffffffffffffffffffffbbfffefffffffffffffbffffffdf7fafffffff7bffffefffbffbfffffffffffffffffffffffffdbfffffffffb9fdfffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffdffffffffffffffdffefbfbfffffdfffffffffdffffffffffffffffffffffffffffffffffff7ffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffaffefeffff7fffffffff7fffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffdffffffffffffffdffffbeffffffffffffffffdffdfbfffffffffeffffffffffffffffbfffffffffffffffffffffffffdfffffffc7dffff7ffffffff7fffffffffffffffffffffffffffffbfbffffffff7ffffff7bffeffffff6ffffffffffffffffbfffffffbffffffffffffffffb7ffffdffbbffffff9ffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffdffffffffffffffdffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffddedffff7ffffbfffdffffffffffffffffffffffffffffbfffffdfffffffff7ffffffffffefff7fafffffff7bffffefffbffbfffffffffffffffffffffffffdbfffffffffb9fdfffffffffffff7ffbfffffdfeffffffffffffffffffffffffffffefffffffffffffffffffdffffffffffbffffbfffffff9fafffffeffffffffeffffffffffffffffffffffffffff7f7fffffffffeffffff6ffdffffffdefffffffffffffff7fffffff7ffffffffffffffff7fefffbff77ffffff3fffffff7fafffffff7bffffefffbffbfffffffffffffffffffffffffdbfffffffffb9fdfffffffffffff7fffffffffffff7fffffffffffffffffffffffffffffffffeffffffffffdfffffffffffffffa7fbfffffffffbfffffffefffdbffffffffffffbffffffffffffffffffffffffffffffbfff7ffdffffffdefffffffffffffff7fffffff7fffffbffffffffff7fefffbff77bfffff3ffffffbffefeffff7fffffffff7fffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffff7fffbffbffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffff9fafffffeffffffffeffffffffffffffffffffffffffff7f7fffffffffeffffff6ffdffeffffffffffffffffffffffffffffffffffffffffefffffffffb7ffffffffffffffffdfefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff77ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffbffdfffffe7ffffffffffffffffffffffffffff7ffffffffffffffffffffeffffffffffdf7ffdfdfffffefffffffffeffffffffffffffffffffffffffffffffffffbffffffffffffffffffffeffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ff7ffbfffffdfeffffffffffffffffffffffffffffefffffffffffffffffffdffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffddfffffffffffffffffffffffffffffffffdfffeffeffffffffffffffffffffffffffffffffffffffffffffffffffff6feffffbffffdfffeffffffffffffffffffffffffffffdfffffefffffffffbfffffffff7fffff7ffbfffffdfeffffffffffffffffffffffffffffefffffffffffffffffffdffffffffffbffefbffffffbdffffffffffffffffefffffffeffffffffffffffffedfff7fffeefffff7efffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffff7ffffffffffffff7ffbffefeffff7fffffffff7fffffffffffffffffffffffffffffffffffffdfffffffffffffffffff7fffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffbffdfffffe7ffffffffffffffffffffffffffff7ffffffffffffffffffffeffffffffffdffffdffffff7ffffffffffffefffffffffffffffffffffffffffffffffffffffffffff7fffffffffbfffffffffffffffffffffffffffffffffffffffffffffddff7ffffffffffffffdffffffeef7fffffff3f5fffffdffffff7fdfffffffffffffffffffffffffffffefeffffffffdffffffdffbeffffffffffffffffdffdfbfffffffffeffffffffffffffffbfffffffffffffffffffffffffdffeffff7fbffffffffffffffffffffffffffffbfffffffffffffffffff7fffffffffffeffffaffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7dffffffffffffffffbffbf7fffffffffdffffffffffffffff7fffffffffffffffffffffffffbffdfffffe7ffffffffffffffffffffffffffff7ffffffffffffffffffffeffffffffffdffdedffff7ffffbfffdffffffffffffffffffffffffffffbfffffdfffffffff7ffffffffffaffbffefeffff7fffffffff7fffffffffffffffffffffffffffffffffffffdfffffffffffffffffff7fffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffbfffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff77ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffff7fffffffffffffffffffffffffffff7ffffffffffffff7ffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffbffffffffffffffbfff5ff7fffffffffffffffffdfffb7ffffffffffff7ffffffffffffffffffffffffffffffffffffaffbfffffffffffffffffefffdbffffffffffffbfffffffffffffffffffffffffffffffffffff5fffffffffffffffffeffefdffffffff7fffffffffffffffffdfffffffffffffffffffffffffaffffffffffffffff7ff7ffeffffffffbfffffffffffffffffefffffffffffffffeffffffff7dffffffffffffffffbffbf7fffffffffdffffffffffffffff7fffffffffffffffffffffffffbeffffffffffffffffdffdfbfffffffffeffffffffffffffffbfffffffffffffffffffffffffdffeffff7fbffffffffffffffffffffffffffffbfffffffffffffffffff7fffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f7fefbffffffbdffffffffffffffffefffffffeffffffffffffffffedfff7fffeefffff7eff7ff7ffdffeffffffffffffffffffffffffffffffffffffffffefffffffffb7ffffffffffffffffdf7fefffffffffffffffffffffffffffffffffffffffffdfeffffffffffffffffffffffefffffff7fffffff3f5fffffdffffffffdfffffffffffffffffffffffffffffefeffffffffdffffffdffbfffffff9fafffffeffffffffeffffffffffffffffffffffffffff7f7fffffffffeffffffededffff7ffffbfffdffffffffffffffffffffffffffffbfffffdfffffffff7ffffffffffefff6feffffbffffdfffeffffffffffffffffffffffffffffdfffffefffffffffbfffffffff7fffdf7f7fffffbfffffffffbfffffffffffffffffffffffffffffffffffffefffffffffffffffffefbfbfffffdfffffffffdffffffffffffffffffffffffffffffffffff7fffffffffffffffff7ffdfdfffffefffffffffeffffffffffffffffffffffffffffffffffffbffffffffffffffffffffaffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7dffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffeffffffffffffffffffffffffffffff7ffffffffffffffff7ffffffffffeffffffffdffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe5ffffffff6ffffdfff7ff7fffffffffffffffffffffffffb7fffffffff73fbffffffffffff7fafffffff7bffffefffbffbfffffffffffffffffffffffffdbfffffffffb9fdffffffffffffb7dfffffffbdfff7ffffdffdfffffffffffffffffffffffffedfffffffffdcfefffffffffffbffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffdfffffffffffffffffffffffffff7fffffffffffffffffffffffffffff7ffffffffffffff7fffffbfffffffffffffffffffffffffffffffffffffffffffffddff7ffffffffffffffdffffffefffdfffffffffffffffffffffffffffffffffffffffffffffeeffbffffffffffffffefffff7fffffffffffffffffbfffdffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffeffeffffffffffffffffffffffffffffffffffffffffffffffffffffbeffeffffffffffffffffbfff7feffffffffffffeffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffebfffffbfffffffffffffffbffffbeffffffffffffffffdffdfbfffffffffeffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdbffeffffff6ffffffffffffffffbfffffffbffffffffffffffffb7ffffdffbbffffff9ffffffdf7ffffff7bffffffffffffffffdfffffffdffffffffffffffffdbffffeffddffffffcffffffefbffffffbdffffffffffffffffefffffffeffffffffffffffffedfff7fffeefffff7efffffffedfffffffffffffffffffffffffffffffffffffffffbfdffffffffffffffffffffffdffffffffeffffff7ebeffffbefffffffbfffffffffffffffffffffffffffffdfdffffffffbffffffbff7fffffff3f5fffffdffffffffdfffffffffffffffffffffffffffffefeffffffffdffffffdffbfffffff9fafffffeffffffffeffffffffffffffffffffffffffff7f7fffffffffeffffffededffff7ffffbfffdffffffffffffffffffffffffffffbfffffdfffffffff7ffffffffffeffbffefeffff7fffffffff7fffffffffffffffffffffffffffffffffffffdffffffeffffffffffff7fffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdbefffffffdefffbffffeffeffffffffffffffffffffffff7fefffffffff6e7ffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffbfffffffffffffffffffffffffffffbffffffffffffffbffff7dffffffffffffffffbffbf7fffffffffdffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffb7ffdffffffdefffffffffffffff7fffffff7ffffffffffffffff7fefffbff77ffffff3ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffff3f5fffffdffffffffdfffffffffffffffffffffffffffffefeffffffffdffffffdefbfbfffffdfffffffffdffffffffffffffffffffffffffffffffffff7fffffffffffffffff7ffdfdfffffefffffffffeffffffffffffffffffffffffffffffffffffbffffffffffffffffff7fafffffff7bffffefffbffbfffffffffffffffffffffffffdbfffffffffb9fdffffffffffffb7dfffffffbdfff7ffffdffdffffffffffffff7ffffffffffedfffffffffdcfeffffffffffffdbefffffffdefffbffffeffeffffffffffffffffffffffff7fefffffffff6e7fffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffff7ffffffffffffff7fffbeffeffffffffffffffffbfff7feffffffffffffefffffffffffffffffffffffffffffffffffb7fffffff7f7fffdfffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffbeffffffffffffffffdffdfbfffffffffeffffffffffffffffbfffffffffffffffffffffffffdffeffff7fbffffffffffffffffffffffffffffbfffffffffffffffffff7fffffffffffefbffeffffff6ffffffffffffffffbfffffffbffffffffffffffffb7ffffdffbbffffff9ffffffff7fffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe5ffffffff6ffffdfff7ff7fffffffffffffffffffffffffb7fffffffff73fbffffffffffff7fefffffffeffffbffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffdf7ffffff7bffffffffffffffffdfffffffdffffffffffffffffdbffffeffddffffffcffffffffbfffffff9fafffffeffffffffeffffffffffffffffffffffffffff7f7fffffffffeffffffededffff7ffffbfffdffffffffffffffffffffffffffffbfffffdfffffffff7ffffffffffefffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffff7fffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffbfffffffffffffbffffffffffffffffffffffffffffffff7fffffffffffeffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffbbfffefffffffffffffbffffffdfffffffffffffffffeff7ff7fffffffffffffffffffffffffffffffffffffffffffffffffffff5ff7fffffffffffffffffdfffb7ffffffffffff7ffffffffffffffffffffffffffffffffffffdbfffffffbfffffefffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffff5fffffffffffffffffeffefdffffffff7fffffffffffffffffdfffffffffffffffffffffffffef7fffffbfdffffffffffffffffffffffffffffdfffffffffffffffffffbffffffffff7ffdf7ffbffffffffffffffffffffffffffffffffffffffffbffffffffffedfffffffffffffff7fbdbfffffefff7fbfbffffffffffffffffffffffffffff7fffffbffffffffffefffffffffdff7ffdfdfffffefffffffffeffffffffffffffffffffffffffffffffffffbffffffffffffffffffffaffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffff7fffffffffffffffffffffffffffffffffeffffffffffdfffffffffffffffdbefffffffdefffbffffeffeffffffffffffffffffffffff7fefffffffff6e7ffffffffffffffdffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffdfffffffffffffffffffffffffffffffffffffffffffffeeffbffffffffffffffefffff7ffffeffffffffffffffffffffffffffffffffffffffffffff77fffdfffffffffffff7ffffffbfffdffffffffffffffffffffffffffffffffffffffffffffffbfefffffefffffffffffffffeffffef7fffffbfdffffffffffffffffffffffffffffdfffffffffffffffffffbffffffffff7ffff7ffbfffffdfeffffffffffffffffffffffffffffefffffffffffffffffffdffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffddffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff77fffffffffffffffff7b7fffffdffffeff7fffffffffffffffffffffffffffffeffff7ffffffffffdfffffffffbfffefbfbfffffdfffffffffdffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fb7dfffffffbdfff7ffffdffdfffffffffffffffffffffffffedfffffffffdcfefffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffeffffffffffffffefffedfffffffdffff7ffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffaffffffffffffffff7ff7ffeffffffffbfffffffffffffffffefffffffffffffffffffdffff7ffbfffffdfeffffffffffffffffffffffffffffefffffffffffffffffffdffffffffffbfffdbfffffffffffffffffffffffffffffffffffffffff7fbffffffffffffffffffffffbffffffffdfffffffc7dffff7ffffffff7fffffffffffffffffffffffffffffbfbffffffff7ffffff7f6feffffbffffdfffeffffffffffffffffffffffffffffdfffffefbfffffffbfffffffff7fffdf7f7fffffbfffffffffbfffffffffffffffffffffffffffffffffffffefffffffffffffffffffbfffffffeffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffefffffffe5ffffffff6ffffdfff7ff7ffffffffffffffff7bfffffffb7fffffffff73fbffffffbfffffffeffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffff7fffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffbfffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff77ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffff7fffffffffffffffffffffffffffff7ffffffffffffff7ffffffffffffffffffffffffffffffbfffffffffffffffffffffffffbfffbffffffffffffff9ffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffdffffffffffffffdffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffeffffffffffffffeffff7fffffffffffffffffffffffffffffffffffffffffffffbbfffefffffffffffffbffffffdfffbfffffffffffffffffffffffffffffffffffffffffffffddff7fffffffffdffffdffffffef5ff7fffffffffffffffffdfffb7ffffffffffff7ffffffffffffffffffffffffffffffffffffaffbfffffffffffffffffefffdbffffffffffffbfffffffffffffffffffffffffffffffffff7dffdffffffffffffffff7ffffedffffffffffffdfffffffffffffffffffffffffffffffffff7fefffffffeffffbffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffb7fffffff7fffffdfffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffbeffffffffffffffffdffdfbfffffffffeffffffffffffffffbfffffffffffffffffffffffff5fffffffffffffffffeffefdffffffff7fffffffffffffffffdfffffffffffffffffffffffffaffffffffffffffff7ff7ffeffffffffbfffffffffffffffffeffffffff7ffffffffffffdff7ffbfffffdfeffffffffffffffffffffffffffffefffffffffffffffffffdffffffffffbffffbffdfffffe7ffffffffffffffffffffffffffff7ffffffffffffffffffffeffffffffffdffffdffeffff7fbffffffffffffffffffffffffffffbfffffffffffffffffff7fffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffbffffffffffffff7ffffffffffffffb7ffdffffffdefffffffffffffff7fffffff7ffffffffffffffff7fefffbff77ffffff3ffffffbffeffffff6ffffffffffffffffbfffffffbffffffffffffffffb7ffffdffbbffffff9ffffffdf7ffbffffffffffffffffffffffffffffffffffffffffbffffffffffedfffffffffffffff7fefbffdffffffffffffffffffffffffffffffffffffffffdfffffffff7fefffffffffffffffbffedfffffffffffffffffffffffffffffffffffffffffbfdffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffff3f5fffffdffffffffdffffffffffffffffffffffffffbffefeffffffffdffffffdffbfffffff9fafffffeffffffffeffffffffffffffffffffffffffff7f7fffffffffeffffffededffff7ffffbfffdffffffffffffffffffffffffffffbfffffdfffffffff7ffffffffffefff6feffffbffffdfffefffffffffffffffffffff7ffffffdfffffefffffffffbfffffffff7fffdf7f7fffffbfffffffffbfffffffffffffffffffffffffffffffffffffefffffffffffffffffefbfbfffffdfffffffffdffffffffffffffffffffffffffffffffffff7fffffffffffffffff7ffdfdfffffefffffffffeffffffffffffffffffffffffffffffffffffbfffffffffffffffffbffefeffff7fffffffff7fffffffffffffffffffffffffffffffffffffdfffffffffffffffffdf7f7fffffbfffffffffbfffffffffffffffffffffffffffffffffffffefffffffffffffffffffbfffffffffffffbffffffffffffffffffffffffffffffff7fffffffffffeffffffffffffffffdffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ff7ffbfffffdfeffffffffffffffffffffffffffffefffffffffffffffffffdffffffffffbfffdbefffffffdefffbffffeffefffffffffffdffffffffffff7fefffffffff6e7fffffffffffffe5ffffffff6ffffdfff7ff7fffffffffffffffffffffffffb7fffffffff73fbffffffffffff7fafffffff7bffffefffbffbfffffffffffffffffffffffffdbfffffffffb9fdfffffffffffff7fffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdff7fffffffffffffffffffffffffffffffffffffffffffffbbfffefffffffffffffbffffffdfffffffffffffffffeff7ff7fffffffffffffffffffffffffffffffffffffffffffffffffffff5ff7fffffffffffffffffdfffb7ffffffffffff7ffffffffffffffffffffffffffffffffffffaffbfffffffffffffffffefffdbffffffffffffbffffffffffffffffffffffffffffffffffffedfffffffdffff7ffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffd7fffff7fffffffffffffff7ffff7dffffffffffffffffbffbf7fffffffffdffffffffffffffff7fffffffffffffffffffffffffbeffffffffffffffffdffdfbfffffffffeffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdbffeffffff6ffffffffffffffffbfffffffbffffffffffffffffb7ffffdffbbffffff9ffffffdf7ffffff7bffffffffffffffffdfffffffdffffffffffffffffdbffffeffddffffffcffffffefbffdfffffffffffffffffffffffffffffffffff7ffffdfffffffff7fefffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeefffffffffffffffffffeffffff7ebeffffbffffffffbfffffffffffffffffffffffffffffdfdffffffffbffffffb7b7fffffdffffeff7fffffffffffffffffffffffffffffeffff7ffffffffffdfffffffffbfffbdbfffffefff7fffbffffffffffffffffffffffffffff7fffffbffffffffffefffffffffdfffffdffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffdffffffffffffffdffffbeffffffffffffffffdffdfbfffffffffeffffffffffffffffbfffffffffffffffffffffffff5fffffffffffffffffeffefdffffffff7fffffffffffffffffdfffffffffffffffffffbfffffef7fffffbfdffffffffffffffffffffffffffffdfffffffffffffffffffbffffffffff7ffff7ffbfffffdfeffffffffffffffffffffffffffffefffffffffffffffffffdffffffffffbffefbffffffbdffffffffffffffffefffffffeffffffffffffffffedfff7fffeefffff7effffffffdfffffffc7dffff7ffffffff7fffffffffffffffffffffffffffffbfbffffffff7ffffff7bffefeffff7fffffffff7fffffffffffffffffffffffffffffffffffffdfffffffffffffffffff7fffffff3f5fffffdffffffffdfffffffffffffffffffffffffffffefeffffffffdffffffdbdbfffffefff7fbfbffffffffffffffffffffffffffff7fffffbffffffffffefffffffffdfffdedffff7ffffbfffdffffffffffffffffffffffffffffbfffffdfffffffff7ffffffffffeffbffefeffff7fffffffff7fffffffffffffffffffffffffffffffffffffdfffffffffffffffffdf7f7fffffbfffffffffbfffffffffffffffffffffffffffffffffffffefffffffffffffffffffbfffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe5ffffffff6ffffdfff7ff7fffffffffffffffffffffffffb7fffffffff73fbffffffffffff7fafffffff7bffffefffbffbfffffffffffffffffffffffffdbfffffffffb9fdfffffffffffff7ffbfffffdfeffffffffffffffffffffffffffffefffffffffffffffffffdffffffffffbffefbffdffffffffffffffffffffffffffffffffffffffffdfffffffff7fefffffffffffffffbffe5ffffffff6ffffdfff7ff7fffffffffffffffffffffffffb7fffffffff73fbffffffffffffffeffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffefffffffffffffffffffffffffffffeffffffffffffffeffff7fffffffffffffffffffffffffffffffffffffffffffffbbfffefffffffffffffbffffffdfffffffffffffffffeff7ff7ffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffbfffffdfeffffffffffffffffffffffffffffefffffffffffffffffffdffffffffffbffefbffdffffffffffffffffffffffffffffffffffffffffdfffffffff7fefffffffffffffffbfdedffff7ffffbfffdffffffffffffffffffffffffffffbfffffdfffffffff7ffffffffffeffbffefeffff7fffffffff7fffffffffffffffffffffffffffffffffffffdfffffffffffffffffff7ffbfffffdfeffffffffffffffffffffffffffffefffffffffffffffffffdffffffffffbfffdbefffffffdefffbffffeffeffffffffffffffffffffffff7fefffffffff6e7fffffffffff7ffdffffffdefffffffffffffff7fffffff7ffffffffffffffff7fefffbff77ffffff3fffffffffeffffffffffffffffffffffffffffffffffffffffffffffd7fffff7fffffffffffffff7ff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfdbefffffffdefffbffffeffeffffffffffffffffffffffff7fefffffffff6e7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfffeffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffb7dfffffffbdfff7ffffdffdfffffffffffffffffffffffffedfffffffffdcfeffffffffffffdbfffffffbfffffefffffffffffbffffffffffffffffffffffffffffffffffffffffffffff7ffdfdfffffefffffffffeffffffffffffffffffffffffffffffffffffbffffffffffffffffffffeffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ff7fffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffbffdfffffe7ffffffffffffffffffffffffffff7ffffffffffffffffffffeffffffffffdfffe5ffffffff6ffffdfff7ff7fffffffffffffffffffffffffb7fffffffff73fbfffffffffffbffef7ffffffffffffffffffffffffffffffffffffffff7ffffffffffdbffffffffffffffffeff7dffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffbffffffffffffffffffffffffffffffff7fffffffffffeffffffffffffffffffffffffffffffdfffeffeffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffdf7ffffff7bffffffffffffffffdfffffffdffffffffffffffffdbffffeffddffffffcffffffffbefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe5ffffffff6ffffdfff7ff7fffffffffffffffffffffffffb7fffffffff73fbffffffffffff7fafffffff7bffffefffbffbfffffffffffffffffffffffffdbfffffffffb9fdffffffffffff5ff7fffffffffffffffffdfffb7ffffffffffff7fffffffffffffffffffffffffffffffffffffbffdfffffe7ffffffffffffffffffffffffffff7ffffffffffffffffffffeffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeefffffffffffffffff6feffffbffffdfffeffffffffffffffffffffffffffffdfffffefbfffffffbfffffffff7fffff7fffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffdffffffffffffffffffffffffffffffffffffffffffffffbfefffffefffffffffffffffefbffef7ffffffffffffffffffffffffffffffffffffffff7ffffffffffdbffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffbbfffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffbbfffefffffffffffffbffffffdfefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ff7ffbfffffdfeffffffffffffffffffffffffffffefffffffffffffffffffdffffffffffbffffbffdfffffe7ffffffffffffffffffffffffffff7ffffffffffffffffffffeffffffffffdffffdffeffff7fbffffffffffffffffffffffffffffbfffffffffffffffffff7fffffffffffeffffffffffffffffffeff7ff7ffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffbfffffdfeffffffffffffffffffffffffffffefffffffffffffffffffdffffffffffbfffdbfffffffffffffffffffffffffffffffffffffffff7fbffffffffffffffffffffffbfffffffe5ffffffff6ffffdfff7ff7fffffffffffffffffffffffffb7fffffffff73fbfffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffbffffffffffffffbffdf7ffffff7bffffffffffffffffdfffffffdffffffffffffffffdbffffeffddffffffcfffffffdbfffffffffffffffffffffffffffffffffffffffff7fbffffffffffffffffffffffbffffffdedffff7ffffbfffdffffffffffffffffffffffffffffbfffffdfffffffff7ffffffffffeffbffefeffff7fffffffff7fffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffdffffffffffffffdffffffffffffffffffbfffdffdffffffffffffffffffffffffffffffffffffffffffffffffffffffdffeffff7fbffffffffffffffffffffffffffffbfffffffffffffffffff7fffffffffffefbffef7ffffffffffffffffffffffffffffffffffffffff7ffffffffffdbffffffffffffffffeff7fffffff3f5fffffdffffffffdfffffffffffffffffffffffffffffefeffffffffdffffffdffbfffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdffdffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffbffffffffffffffbfffb7fffffff7fffffdfffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffbffdfffffe7ffffffffffffffffffffffffffff7ffffffffffffffffffffeffffffffffdffffdffeffff7fbffffffffffffffffffffffffffffbfffffffffffffffffff7fffffffffffeffffeffffff7ebeffffbffffffffbfffffffffffffffffffffffffffffdfdffffffffbffffefb7b7fffffdffffeff7fffffffffffffffffffffffffffffeffff7ffffffffffdfffffffffbfffbdbfffffefff7fffbffffffffffffffffffffffffffff7fffffbffffffffffefffffffffdff7ffdfdfffffefffffffffeffffffffffffffffffffffffffffffffffffbffffffffffffffffffffeffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fb7dfffffffbdfff7ffffdffdfffffffffffffffffffffffffe5fffffffffdcfefffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdfedfffffffdffff7ffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffbffeffffff6ffffffffffffffffbfffffffbffffffffffffffffb7ffffdffbbffffff9fffffffb7ffffffffffffffffffffffffffffffffffffffffffe7ffffffffffffffffffffff7ff7fffffbfffffff9fafffffaffffffffeffffffffffffffffffffffffffff7f7fffffffffeffffffeffdffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff1',
zimbabwe:'213.213.fffffef9fffdffffffffffffffffffffffffdffffffffbffffffffffffdf3fffbffffffffffffffffffffffffbffffffff7ffffffffffffbf7eff7ffffffffffffffffffffffff7fffffffffefffffffffffffffffffffffffefffffffffffffffffffffffffffbfffffffffffef9fffdffffffffffffffffffffffffdffffffffbffffffffffffdf3fffbffffffffffffffffffffffffbffffffff7ffffffffffffbf7eff7ffffffffffffffffffffffff7fffffffffefffffffffff7ffcfffeffffffffffffffffffffffffeffffffffdffffffffffffef9fffdffffffffffffffffffffffffdffffffffbffffffffffffdf3fffbffffffffffffffffffffffffbffffffff7fffffffffefffffffffffffff6fffffffffffffffffffffffffffffffffffffff7ffcfffeffffffffffffffffffffffffeffffffffdffffffffeffffffffffffffffffffffffffffffffffffffffffff7efffffd7feffffdffffffffff6fefffffffffffffffffffffffffffffff75eeffffffdffffffff5bffffffffffffffffffffff7ffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffdfffffbfffffffffffffffff7ffffffffffffffffffffffffff9ffffffffffffdf3fffbffffffffffffffffffffffffbffffffff7ffffffffffffbf7eff7ffffffffffffffffffffffff7fffffffffefffffff7fffffffffffffffffffffffffffffffffffffffffffff3ffffffefbffffaffffffffffdbfffffffffffffffffffffffffdffffffffefffff7fffffffffffdffffffffffffffffffffffffffffffffffefffffffffffffffffdfffffffffffffffffffffffff7effffff7fdbffff7ffffffffffbdbffffffffffffffffffffffffffffffff59bffffff7ffffffff7deffffffffffffffffffffffdffffffffffffffdf3fffbffffffffffffffffffffffffbffffffff7ffffffffffffffdeffffffffffbfffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffef9fffdffffffffffffffffffffffffdffffffffbffffffffffffff6fffffffffffdfffffffffffffffffffffffffffffdffffffffffffffffffffffbffffffffffffffffffffffffffffefffff3ffffffffffffffff761ffffffffffffffffffffffffff3ffffffefbffffaffffffffffdbfffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfdffffffffffffffffffffffffffffffffffffff7ffcfffeffffffffffffffffffffffffeffffffffdfffffff59bffffff7ffffffff7deffffffffffffffffffffffdfffffffffffffffffefbfffffffbf7ffffffffffffffffffffffff7ffffffffefffffffffffffffffdfffffffffffffffffffffffff7efffffffffff7ffcfffeffffffffffffffffffffffffeffffffffdffffffffffffef9fffdffffffffffffffffffffffffdffffffffbffffffffefffff7fffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffbffffffffdfffffffffffffffffffffffffffffffffffffffffffffcfffffbfedffffbffffffffffdedffffffffffffffffffffffffffffffffacdffffffbffffffffb6fffffffffffffffffffffffeffffffffffffffff7ffdfffffffdfbffffffffffffffffffffffffbfffffffffffffffffffffffff37fffffffffffffffffffffffffffeffffffffffffdeffffffffffbfffffffffffffffffffffffffffffbfff7fdbffff7ffffffffffbdbffffffffffffffffffffffffffffffffbfffffffffffffffff7ffffffffffffffffffffffffff9ffffffffffffffffffffffffffffffffffffffffffffffffffffdfffffffbffefffbefffffffff7feffffffffffffffffffffffff7ffffffffffffffffffffffffffcdffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffefffffffffffffffffffffffff3ffffffffffffbf7eff7ffffffffffffffffffffffff7fffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffbfffffffb27fffffffeffffffffacffffffffffffffffffffffbfffffffffffffffffffffffffff7eeffffffffffffffffffffffffffdffffff3ffffffffffffffff761ffffffffffffffffffffffffff3fffffffffffef9fffdffffffffffffffffffffffffdffffffffbffffffffdfffffffffffffffffffffffffffffffffffffffffffffcfffffffffffffdf7fffffff7ffeffffffffffffffffffffffffeffffff7fdbffff7ffffffffffbdbfffffffffffffffffffffffffffffffffbfffffffffffffffbdffffffffffffffffffffffffffffffffffb27fffffffeffffffffadffffffffffffffffffffffbfffffffffbffefffbefffffffff7feffffffffffffffffffffffff7ffffffffdfffffffffffffffffbffffffffffffffffffffffffffcfffffff59bffffff7ffffffff7deffffffffffffffffffffffdfffffffffb27fffffffeffffffffadfffffffffffffffffffffbbfffffffffbfedffffbffffffffffdedfffffffffffffffffffffffffffffffffdfffffffffffffffdefffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffff7effffffcffffffffffffffff95cffffffffffffffffffffffffffcfffffffefffffffffffffff6ffffffffffffffffffffffffffffffffffffdfffffffffffffffdeffffffffffffffffffffffffffffffffffffffffffffffffffff9bffffffffffffffffffffffffff7fffffffffffff7ffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffdffffffffffffffffffffffffefffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffffffffffff9ffffff7fffffffffffffffffffffffffffffffffffffffffffff3ffffffeb7fffffefffffffff7b7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffeffffffffffffffffffbffffffffffffffffffffffffffffefffffffffffffffffffffff7ffffffffffffffffffffffffffffdffffffffffff7ffdfffffffdfbffffffffffffffffffffffffbfffffffffffffffefbfffffffbf7ffffffffffffffffffffffff7ffffffffffffbf7eff7ffffffffffffffffffffffff7fffffffffefffffffffff7ffcfffeffffffffffffffffffffffffeffffffffdffffffffffffef9fffdffffffffffffffffffffffffdffffffffbffffffffffffdf3fffbffffffffffffffffffffffffbffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffbf7eff7ffffffffffffffffffffffff7fffffffffefffffffffff7ffcfffeffffffffffffffffffffffffeffffffffdfffffffeb7fffffefffffffff7b7ffffffffffffffffffffffffffffffffb27fffffffeffffffffadffffffffffffffffffffffbffffffffffffffbf7eff7ffffffffffffffffffffffff7fffffffffefffffffffff7ffcfffeffffffffffffffffffffffffeffffffffdfffffff59bffffff7ffffffff7deffffffffffffffffffffffdffffffffffdfffffffffffffffffffffffffffffffffffffffffffffcfffffffefffffffffffffff6ffffffffffffffffffffffffffffffffffffdfffffffffffffffdefffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffff7effffffffffff6fffffffffffdfffffffffffffffffffffffffffffdfffbfedffffbffffffffffdedfffffffffffffffffffffffffffffff7fdbffff7ffffffffffbdbffffffffffffffffffffffffffffffffeb7fffffefffffffff7b7ffffffffffffffffffffffffffffffffd7feffffdffffffffff6fefffffffffffffffffffffffffffffffbfedffffbffffffffffdedffffffffffffffffffffffffffffffffacdffffffbffffffffb6fffffffffffffffffffffffefffffffff59bffffff7ffffffff7deffffffffffffffffffffffdfffffffffb27fffffffeffffffffadffffffffffffffffffffffbfffffffff75eeffffffdffffffff5bffffffffffffffffffffff7ffffffffffacdffffffbffffffffb6fffffffffffffffffffffffefffffffff59bffffff7ffffffff7deffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffdfffffffffffffffffffffffff7efffffffdfffffffffffffffffbffffffffffffffffffffffffffcfffffffbfffffffffffffffff7ffffffffffffffffffffffffff9fffffff7ffffffffffffffffffefffffffffffffffffffffffff3ffffffffefffffffffffffffffdfffffffffffffffffffffffff7efffffffffff7ffcfffeffffffffffffffffffffffffeffffffffdffffffffffffef9fffdffffffffffffffffffffffffdffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffff9ffffffffffffffff3b8ffffffffffffffffffffffffff9fffffffdfffffffffffffffdeffffffffffbffffffffffffffffffffffffbfffffffffffffffbdffffffffffffffffffffffffffffffffffdf7ff7f5fffffdffffb7ffffffffffffffbffffffffffbf7fffffbffefffbeffffffdff7feffffffffffffff3fffffffff7ffffffffffffffffffffffffffcdffffffffffffffffffffffffffbffffffffffffffffffffffffdfffffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffff7efffffd7feffffdffffffffff6fefffffffffffffffffffffffffffffffffffffffdf7fffffff7ffeffffffffffffffffffffffffefffffffdfffffffffffffffffbfffffffffffffffffffffffffbcfffffffbfffffffffffffffff7ffffffffffffffffffffffffff9ffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffdffffffffffffffffffffffffffffffffff3ffffffffffffffff761ffffffffffffffffffffffffff3fffffffbfffffffffffffffbdffffffffffffffffffffffffffffffffffdf7ffff5ffffffffffb7fffffffffffffffffffffffffbfffffffffffffffefff7ffffffffffffffffffffffffffffffffffffffff7ffdfff7dffffffffffedfffffffffffffffffffffffffefffffffffffffffffffffffff7fffffffffffffffffffffffffffffffffffdfffffffffffffffffffffffffffffffffffffffffffffcffffffbfffffffffffffffffffffffffffffffffffffffffffff9ffffffffff7ffcfffeffffffffffffffffffffffffeffffffffdfffffff59bffffff7ffffffff7deffffffffffffffffffffffdfffffffffd7feffffdffffffffff6feffffffffffffffffffffffffffffffffefffffffffffffffffdfffffffffffffffffffffffff7efffffff3ffffffffffffffff761ffffffffffffffffffffffffff3ffffffffffffffffffffffff9bffffffffffffffffffffffffff7ffffffffffffffffffffffffbffffffffffffffffffffffffffffefffffffffffffffffffffffbfffffffffffffffffffffffffffefffffff7fffffffffffffffffffffffffffffffffffffffffffff3fffffffeffffffffffffffffffffffffffffffffffffffffffff7efffffd7feffffdffffffffff6feffffffffffffffffffffffffffffffffffffffffffffffffffbffffffffffffffffffffffffffffeffffffffffffbffefffffffefdffffffffffffffffffffffffdfffffffbfffffffffffffffff7ffffffffffffffffffffffffff9ffffffffffffdf3fffbffffffffffffffffffffffffbffffffff7ffffffffffffbf7eff7ffffffffffffffffffffffff7fffffffffefffffffffff7ffcfffeffffffffffffffffffffffffeffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffff7fffffffffffffff7bffffffffffffffffffffffffffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffdfffffffffffffffffffffff7fffffffffffffffffffffffffffdfffffffeb7fffffefffffffff7b7ffffffffffffffffffffffffffffffffb27fffffffeffffffffadffffffffffffffffffffffbffffffffffffffffffffffffffffbffffffffffffffffffffffffffffefffffffffffffffffffffff7ffffffffffffffffffffffffffffdfffffbfffffffffffffffff7ffffffffffffffffffffffffff9fffffff7ffffffffffffffffffefffffffffffffffffffffffff3ffffffffffffbf7eff7ffffffffffffffffffffffff7fffffffffefffffffffff7ffcfffeffffffffffffffffffffffffeffffffffdffffffffffffef9fffdffffffffffffffffffffffffdffffffffbffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffef9fffdffffffffffffffffffffffffdffffffffbffffffffffffdf3fffbffffffffffffffffffffffffbffffffff7ffffffffffffbf7eff7ffffffffffffffffffffffff7fffffffffeffffff7fdbffff7ffffffffffbdbffffffffffffffffffffffffffffffff59bffffff7ffffffff7deffffffffffffffffffffffdfffffffffb27fffffffeffffffffadffffffffffffffffffffffbffffffffffefffffffffffffffffdfffffffffffffffffffffffff7efffffffdfffffffffffffffffbffffffffffffffffffffffffffcffffffffffffef9fffdffffffffffffffffffffffffdffffffffbfffffffd7feffffdffffffffff6fefffffffffffffffffffffffffffffff75eeffffffdffffffff5bffffffffffffffffffffff7ffffffffffffffffffffffffffff7ffffffffffffffffffffffffffffdfffffffffff7bfffffffffffefffffffffffffffffffffffffffffefffd7feffffdffffffffff6fefffffffffffffffffffffffffffffff75eeffffffdffffffff5bffffffffffffffffffffff7fffffffff7ffdfff7dffffffffffedfffffffffffffffffffffffffefffffffffffffffffffffffff9bffffffffffffffffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbf7eff7ffffffffffffffffffffffff7fffffffffeffffffffffffffbffefffffffefdffffffffffffffffffffffffdfffffffeb7fffffefffffffff7b7ffffffffffffffffffffffffffffffff1'};




function youthNameOk(code,first,last){
var n=code?PD().nation(code):null,pool=poolFor(code),F=pool.first.length,L=pool.last.length;
var fi=pool.first.indexOf(first),li=pool.last.indexOf(last);
var m=n&&YOUTH_OK[n.names]?String(YOUTH_OK[n.names]).split('.'):null,ok=m&& +m[0]===F&& +m[1]===L?m[2]:null;
if(!ok||fi<0||li<0)return null;
var i=fi*L+li;
return((parseInt(ok.charAt(i>>2),16)>>(i&3))&1)===1;
}
function youthName(code,rng,lg){
var n=code?PD().nation(code):null,pool=poolFor(code),F=pool.first.length,L=pool.last.length;
var m=n&&YOUTH_OK[n.names]?String(YOUTH_OK[n.names]).split('.'):null,ok=m&& +m[0]===F&& +m[1]===L?m[2]:null;
var fine=function(i){return!ok||((parseInt(ok.charAt(i>>2),16)>>(i&3))&1)===1;};
var used=namesInUse()||{},free=function(i){return fine(i)&& !used[(pool.first[Math.floor(i/L)]+' '+pool.last[i%L]).toLowerCase()];};
var apart=function(i,t){return!lg||t>=LEAGUE_TRIES|| !lg[shortName(pool.last[i%L])];};

var fx=typeof PD().firstIndexFor==='function'?PD().firstIndexFor:function(p,l,r){return Math.floor(r()*F);};


if(isW()&&typeof PD().firstForW==='function'){
for(var tw=0;tw<64;tw++){
var lw=pool.last[Math.floor(rng()*L)],fw=PD().firstForW(pool,lw,rngFor('youthw:'+lw+':'+tw+':'+rng()));
if(!used[(fw+' '+lw).toLowerCase()]&&(!lg||tw>=LEAGUE_TRIES|| !lg[shortName(lw)]))return{first:fw,last:lw};
}
}
for(var t=0;t<64;t++){
var li=Math.floor(rng()*L),i=fx(pool,pool.last[li],rng)*L+li;
if(free(i)&&apart(i,t))return{first:pool.first[Math.floor(i/L)],last:pool.last[i%L]};
}
for(var j0=0;j0<F*L;j0++)if(free(j0))return{first:pool.first[Math.floor(j0/L)],last:pool.last[j0%L]};
for(var j=0;j<F*L;j++)if(fine(j))return{first:pool.first[Math.floor(j/L)],last:pool.last[j%L]};
return{first:pool.first[0],last:pool.last[0]};
}


function youthLeague(code,ref){
var post=String(ref).slice(5).replace(/:trial$/,''),nat=PD().nation(code),refs=leagueOf(post);
if(!refs&&nat){refs=nat.provinces.map(function(pv){return'dom:'+pv.id;});refs.nation=nat.code;}
var lg=leagueNames(refs)||{};
(W.ac||[]).forEach(function(id){
var r=W.P[id];
if(r&& !r.x&&String(r.t).replace(/:trial$/,'')==='acad:'+post){var k=surOf(id);if(k)lg[k]=(lg[k]||0)+1;}
});
return lg;
}


function youth(o){
o=o||{};
var code=o.nation,ref=String(o.ref||'');
if(!W|| !code|| !PD().nation(code)|| !isAcad(ref)||ref.length<=5)return[];
var n=clamp(Math.round(num(o.n,5)),1,7),a0=clamp(Math.round(num(o.ageMin,15)),14,19),a1=clamp(Math.round(num(o.ageMax,17)),a0,19);
var qual=clamp(num(o.quality,0.5),0,1),rng=rngFor('youth:'+W.seed+':'+(o.seed===undefined?'':String(o.seed)));
var shape=SHAPE.map(function(x){return[x[0],x[1]];}),out=[],lg=youthLeague(code,ref);
for(var k=0;k<n;k++){
var age=a0+Math.floor(rng()*(a1-a0+1)),keeper=rng()<1/6,role=keeper?'batter':rng.weighted(shape);
var p=Math.round(clamp(46+22*qual+rng.normal(0,8),30,92));
var gap=age>=REGEN.age[0]?REGEN.gap[Math.min(age,REGEN.age[1])-REGEN.age[0]]:REGEN.gap[0]+3*(REGEN.age[0]-age);
var rec=genPlayer(code,role,Math.max(20,p-gap),age,rng,{keeper:keeper,season:W.season});
var used=namesInUse()||{},wn=surnamesInUse()||{};
delete used[String(rec.n).toLowerCase()];
if(wn[rec.s]>0)wn[rec.s]--;
var nm=youthName(code,rng,lg);
rec.n=nm.first+' '+nm.last;
used[rec.n.toLowerCase()]=1;
rec.s=shortName(nm.last);
lg[rec.s]=(lg[rec.s]||0)+1;
rec.p=Math.max(p,Math.round(worth(rec)));
rec.pk=Math.round(worth(rec));
rec.lv=[0,0,0,0];
rec.t=ref;
W.yid=(W.yid|0)+1;
var id='y'+W.yid.toString(36);
touch(id);
W.P[id]=rec;
(W.ac||(W.ac=[])).push(id);
out.push(id);
}
W.dirty=true;
return out;
}






function youthJoin(o){
o=o||{};
if(!W|| !o.nation|| !PD().nation(o.nation)|| !PD().ROLES[o.role]||isW())return null;
var rng=rngFor(W.seed+':u19:'+String(o.key||o.name||'')),age=clamp(Math.round(num(o.age,19)),17,21);
var m=clamp(num(o.worth,40),15,90),hands= /^[LR][LR]$/.test(String(o.hands||''))?String(o.hands):null;
var rec=genPlayer(o.nation,o.role,m,age,rng,{debut:true,regen:true,style:PD().STYLES[o.style]?o.style:null,hands:hands,keeper: !!o.keeper,season:W.season});
var used=namesInUse()||{},nm=o.name?String(o.name):null;
if(nm&& !nameTaken(used,nm)&&nm.indexOf(' ')>0){
var wn=surnamesInUse()||{};
if(wn[rec.s]>0)wn[rec.s]--;
rec.n=nm;
rec.s=shortName(nm.slice(nm.indexOf(' ')+1));
wn[rec.s]=(wn[rec.s]||0)+1;
}
used[String(rec.n).toLowerCase()]=1;
rec.p=Math.round(clamp(Math.max(num(o.potential,m+20),worth(rec)),25,95));
rec.pk=Math.round(worth(rec));
rec.lv=[0,0,0,0];
rec.u=Math.round(num(o.season,W.season));
if(isObj(o.look))rec.lk=o.look;
var nid=nextId();
W.P[nid]=rec;
touch(nid);
var ref=o.nation===W.nation&&worth(rec)<PD().LEVELS.domestic.mean-4&&PD().CLUBS.length
?leastTeam(PD().CLUBS.map(function(c){return'club:'+c.id;}),nid):provinceFor(o.nation,nid);
joinTeam(nid,ref);
if(ref&&ref.indexOf('dom:')===0)rec.lv[0]=W.season;
W.dirty=true;
return nid;
}

function drop(id){
if(!W|| !W.P[id])return{error:'no_player'};
if(!isTrial(W.P[id].t))return{error:'not_trial'};
touch(id);
acOut(id);
delete W.P[id];
W.dirty=true;
return{ok:true};
}



function sides(refs){
var out={made:[],players:0};
if(!W)return out;
(Array.isArray(refs)?refs:[]).forEach(function(ref){
ref=String(ref||'');
if(ref.indexOf('dom:')!==0|| !PD().province(ref.slice(4))||(W.teams[ref]||[]).filter(active).length)return;
var made=fillRoster(ref,rngFor(W.seed+':side:'+ref),{});
made.forEach(touch);
if(made.length){out.made.push(ref);out.players+=made.length;}
});
if(out.made.length)W.dirty=true;
return out;
}







var RS={depth:0,ss:null,tot:null,lists:null,pv:null};
function readScope(fn){
if(RS.depth++ ===0){RS.ss={};RS.tot={};RS.lists={};RS.pv={};}
try{return fn();}finally{if(--RS.depth===0){RS.ss=null;RS.tot=null;RS.lists=null;RS.pv=null;}}
}


var MINE={},MINE_N=0;
function recordsMine(format,kind,n){MINE_N=n>0?n:10;return records(format,kind,MINE);}
function records(format,kind,n){
if(!W)return[];
var fk=RANK_FMT[format]||'Test',key=kind==='wkts'?'wkts':kind==='hundreds'?'c100':kind==='matches'?'m':'runs',all=null;
if(RS.lists)all=RS.lists[fk+'|'+key]||null;
if(!all){
all=[];
var T=RS.tot?(RS.tot[fk]||(RS.tot[fk]={})):null;
for(var id in W.P){var t=T?(T[id]||(T[id]=totalOf(id,fk))):totalOf(id,fk);if(t[key]>0)all.push({id:id,v:t[key],m:t.m});}
all.sort(function(a,b){return b.v-a.v||(a.id<b.id? -1:1);});
if(RS.lists)RS.lists[fk+'|'+key]=all;
}
if(n===MINE){
for(var j=0;j<all.length&&j<MINE_N;j++)if(W.P[all[j].id]&&W.P[all[j].id].pro)return{rank:j+1,value:all[j].v};
return null;
}
return all.slice(0,n||10).map(function(o,i){
var r=W.P[o.id],v=player(o.id);
return{rank:i+1,id:o.id,name:v.name,short:v.short,nation:r.c,value:o.v,matches:o.m,retired: !!r.x,real: !!r.rl,you: !!r.pro};
});
}



var ADD=[M,IN,NO,RU,BA,C50,C100,F4,F6,WK,BB,BR,W5,CT];
function notableSet(){
var pool={};
for(var c in W.nat)(W.nat[c].pool||[]).forEach(function(id){pool[id]=1;});
return pool;
}
function isNotable(id,r,pool){
return!!(r.pro||r.rl||r.st||pool[id]||r.fr||r.c===W.nation||(r.t&&(r.t.indexOf('tpl:')===0||r.t.indexOf('nat')===0)));
}
function takeSnap(season){drain(takeSnapG(season));}

function*takeSnapG(season){
var pool=notableSet(),P={},ids=Object.keys(W.P);
for(var ix=0;ix<ids.length;ix++){
if(ix&&ix%ROLL_STEP===0)yield ix;
var id=ids[ix],r=W.P[id];
if(r.x|| !isNotable(id,r,pool))continue;
P[id]=packMap(r.S||{},packLine);
}
W.snap={season:season,P:P};
}



function seasonStats(id){
if(RS.ss&&Object.prototype.hasOwnProperty.call(RS.ss,id))return RS.ss[id];
var out0=seasonStatsOf(id);
if(RS.ss)RS.ss[id]=out0;
return out0;
}
function seasonStatsOf(id){
if(!W|| !W.snap|| !W.snap.P|| !W.P[id]||W.snap.P[id]===undefined)return null;
var r=W.P[id],base=unpackMap(W.snap.P[id],unpackLine),out={season:W.snap.season,by:{}},tot=newLine();
for(var fk in r.S){
var L=r.S[fk],B0=base[fk]||newLine(),d=newLine(),any=false;
ADD.forEach(function(k){d[k]=Math.max(0,(L[k]|0)-(B0[k]|0));if(d[k])any=true;tot[k]+=d[k];});
if(any)out.by[fk]=lineView(d);
}
var v=lineView(tot);
for(var k in v)out[k]=v[k];
return out;
}
function lineView(L){
var outs=L[IN]-L[NO];
return{m:L[M],inns:L[IN],no:L[NO],runs:L[RU],balls:L[BA],fifties:L[C50],hundreds:L[C100],fours:L[F4],sixes:L[F6],
wkts:L[WK],bBalls:L[BB],bRuns:L[BR],w5:L[W5],catches:L[CT],
avg:outs>0?round2(L[RU]/outs):null,sr:L[BA]?round2(L[RU]*100/L[BA]):null,
econ:L[BB]?round2(L[BR]*6/L[BB]):null,bAvg:L[WK]?round2(L[BR]/L[WK]):null};
}

var SEASON_W={world:{Test:1.25,ODI:1,T20I:0.95,T20:0.55,FC:0.6,T10:0.2},
nation:{Test:1.2,ODI:1,T20I:0.95,T20:0.8,FC:0.8,T10:0.5}};
var SEASON_PAR={Test:[34,3.2],ODI:[32,5.4],T20I:[24,8],T20:[24,8],FC:[32,3.2],T10:[20,9.2]};



function seasonLeaders(o){
o=o||{};
if(!W|| !W.snap)return[];
var scope=o.scope==='nation'?'nation':'world',nat=o.nation||W.nation,kind=o.kind||'player';
var wts=SEASON_W[scope],youngAge=num(o.youngAge,23),out=[];
for(var id in W.snap.P){
var r=W.P[id];
if(!r|| !r.q&& !r.pro)continue;
if(scope==='nation'&&r.c!==nat)continue;
if(kind==='young'&&r.a>youngAge)continue;
var s=seasonStats(id);
if(!s|| !s.m)continue;
var bat=0,bowl=0,ct=0;
for(var fk in s.by){
var x=s.by[fk],w=wts[fk]||0.5,par=SEASON_PAR[fk]||[28,6];
var outs=x.inns-x.no;
bat+=w*(x.runs+(outs>0?Math.max(-12,Math.min(40,(x.runs/outs-par[0])))*Math.min(x.inns,12)*0.35:0));
if(x.bBalls)bowl+=w*(x.wkts*22+Math.max(-30,Math.min(30,(par[1]-x.econ)*x.bBalls/6*0.6)));
ct+=w*x.catches;
}
var score=kind==='bat'?bat:kind==='bowl'?bowl:kind==='catch'?ct*10+s.catches:bat+bowl+ct*6;
if(kind==='bowl'&& !s.wkts)continue;
if(kind==='bat'&& !s.runs)continue;
if(kind==='catch'&& !s.catches)continue;
out.push({id:id,score:Math.round(score*10)/10,s:s});
}
out.sort(function(a,b){return b.score-a.score||(a.id<b.id? -1:1);});
return out.slice(0,num(o.n,4)).map(function(x){
var v=player(x.id),row={score:x.score};
['id','name','short','nation','team','teamName','age','role','real','star','you','look','franchiseName'].forEach(function(k){row[k]=v[k];});
for(var k in x.s)row[k]=x.s[k];
return row;
});
}
var STAT_IN={T20I:'T20I',ODI:'ODI',Test:'Test',TEST:'Test',T20:'T20',FC:'FC',T10:'T10'};
function stats(id,format){
if(!W|| !W.P[id])return null;
var fk=STAT_IN[format]||format,r=W.P[id],L=r.S[fk]||null,base=null;
if(r.rl){var R=RD(),rp=R?R.player(id):null;base=realBase(rp,fk);}
if(!L&& !base)return null;
var s={m:0,inns:0,no:0,runs:0,balls:0,hs:0,hsNotOut:false,fifties:0,hundreds:0,fours:0,sixes:0,wkts:0,
bBalls:0,bRuns:0,bestW: -1,bestR:0,w5:0,catches:0};
if(base){
s.m=base.m;s.inns=base.inns;s.no=base.no;s.runs=base.runs;s.balls=base.balls;s.hs=base.hs;s.hsNotOut= !!base.hsNotOut;
s.fifties=base.fifties;s.hundreds=base.hundreds;s.fours=base.fours;s.sixes=base.sixes;s.wkts=base.wkts;s.bBalls=base.bBalls;
s.bRuns=base.bRuns;s.catches=base.catches;s.w5=num(base.w5,0);
if(base.best){var bp=String(base.best).split('/');s.bestW= +bp[0];s.bestR= +bp[1];}
}
if(L){
s.m+=L[M];s.inns+=L[IN];s.no+=L[NO];s.runs+=L[RU];s.balls+=L[BA];
if(L[HS]>s.hs||(L[HS]===s.hs&&L[HSN])){s.hs=L[HS];s.hsNotOut= !!L[HSN];}
s.fifties+=L[C50];s.hundreds+=L[C100];s.fours+=L[F4];s.sixes+=L[F6];s.wkts+=L[WK];s.bBalls+=L[BB];s.bRuns+=L[BR];
s.w5+=L[W5];s.catches+=L[CT];
if(L[BW]>s.bestW||(L[BW]===s.bestW&&L[BWR]<s.bestR)){s.bestW=L[BW];s.bestR=L[BWR];}
}
var outs=s.inns-s.no;
s.avg=outs>0?round2(s.runs/outs):null;
s.sr=s.balls>0?round2(s.runs*100/s.balls):null;
s.econ=s.bBalls>0?round2(s.bRuns*6/s.bBalls):null;
s.bAvg=s.wkts>0?round2(s.bRuns/s.wkts):null;
s.bSR=s.wkts>0?round1(s.bBalls/s.wkts):null;
s.best=s.bestW>=0&&(s.bBalls>0||s.wkts>0)?s.bestW+'/'+s.bestR:null;
s.world=L?{m:L[M],runs:L[RU],wkts:L[WK]}:{m:0,runs:0,wkts:0};
return s;
}
var RANK_FMT={Test:'Test',TEST:'Test',ODI:'ODI',T20I:'T20I',T20:'T20I'};


function rankValue(r,fk,kind){
if(r.x|| !r.K|| !r.K[fk])return 0;
var k=r.K[fk],b=k[2]>=6?k[0]:0,w=k[3]>=6?k[1]:0;
var v=kind==='bowl'?w:kind==='allround'?(b&&w&&bowls(r.r)?Math.round(b*w/1000):0):b;
return v&&v>=120?v:0;
}


function rankOf(id,format,kind){
if(!W|| !W.P[id])return null;
var fk=RANK_FMT[format]||'Test';
ensureSeedRanks(fk);
var mine=rankValue(W.P[id],fk,kind);
if(!mine)return null;
var better=0;
for(var oid in W.P)if(oid!==id&&rankValue(W.P[oid],fk,kind)>mine)better++;
return better+1;
}




function proRank(format,kind,n){
if(!W)return null;
var fk=RANK_FMT[format]||'Test',ids=Object.keys(W.P),vals=[],mine=[],best=null,i,k;
ensureSeedRanks(fk);
for(i=0;i<ids.length;i++){
var r=W.P[ids[i]],v=rankValue(r,fk,kind);
if(!v)continue;
if(r.pro)mine.push(vals.length);
vals.push(v);
}
for(k=0;k<mine.length;k++){
var at=mine[k],v0=vals[at],rank=1;
for(i=0;i<vals.length;i++)if(vals[i]>v0||(i<at&&vals[i]===v0))rank++;
if(rank<=(n||30)&&(best===null||rank<best))best=rank;
}
return best;
}


function rankAll(id){
var F=['Test','ODI','T20I'],K=['bat','bowl'],out={},mine={},better={},any=false,i,j;
if(!W|| !W.P[id])return null;
for(i=0;i<F.length;i++){
ensureSeedRanks(F[i]);
out[F[i]]={bat:null,bowl:null};
for(j=0;j<K.length;j++){var v=rankValue(W.P[id],F[i],K[j]);mine[F[i]+K[j]]=v;better[F[i]+K[j]]=0;if(v)any=true;}
}
if(!any)return out;
for(var oid in W.P){
if(oid===id)continue;
var r=W.P[oid];
if(r.x|| !r.K)continue;
for(i=0;i<F.length;i++){
if(!r.K[F[i]])continue;
for(j=0;j<K.length;j++){var m=mine[F[i]+K[j]];if(m&&rankValue(r,F[i],K[j])>m)better[F[i]+K[j]]++;}
}
}
for(i=0;i<F.length;i++)for(j=0;j<K.length;j++)if(mine[F[i]+K[j]])out[F[i]][K[j]]=better[F[i]+K[j]]+1;
return out;
}
function rankings(format,kind,n){
if(!W)return[];
var fk=RANK_FMT[format]||'Test',out=[];
ensureSeedRanks(fk);
Object.keys(W.P).forEach(function(id){
var r=W.P[id],v=rankValue(r,fk,kind);
if(!v)return;
out.push({id:id,v:v,r:r});
});
out.sort(function(a,b){return b.v-a.v;});
return out.slice(0,n||30).map(function(x,i){
var pv=player(x.id);
return{rank:i+1,id:x.id,name:pv.name,short:pv.short,nation:x.r.c,rating:x.v,matches:stats(x.id,fk)?stats(x.id,fk).m:0,
you: !!x.r.pro,real: !!x.r.rl,role:x.r.r};
});
}

function ensureSeedRanks(fk){
W.ranked=W.ranked||{};
if(W.ranked[fk])return;
W.ranked[fk]=1;
var R=RD();
if(!R)return;
R.list().forEach(function(rp){
var r=W.P[rp.id],s=rp.stats&&rp.stats[fk];
if(!r|| !s||s.m<3)return;
touch(rp.id);
var K=r.K||(r.K={}),kp=K[fk]||(K[fk]=[0,0,0,0]);
var par=fk==='Test'?34:fk==='ODI'?32:24,srPar=fk==='Test'?52:fk==='ODI'?88:128;
var form=(r.f-50)*3,exp=Math.min(70,s.m*1.5),seen=Math.min(12,s.m);


var nt=PD().nation(r.c),nq=0.55+0.5*clamp(nt?num(nt.strength,0.7):0.7,0,1);
var seedOf=function(raw){return Math.round(clamp(150+(clamp(raw,150,900)-150)*Math.min(1,nq),150,900));};
if(s.inns>=5&&s.avg!==null&& !kp[0]){kp[0]=seedOf(450+12*(s.avg-par)+1.5*((s.sr||srPar)-srPar)+form+exp);kp[2]=seen;}
if(s.wkts>=5&&s.bAvg!==null&& !kp[1]){
var bp=fk==='Test'?32:fk==='ODI'?34:24,ep=fk==='Test'?3.2:fk==='ODI'?5.4:8;
kp[1]=seedOf(450+14*(bp-s.bAvg)+40*(ep-(s.econ||ep))+exp+(r.f-50)*2);kp[3]=seen;
}
});
}
function news(sinceWeek){
if(!W)return[];
var since=num(sinceWeek,0);
return W.news.filter(function(n){return n.a>since;}).slice().reverse().map(function(n){
return{abs:n.a,season:Math.floor(n.a/100),week:n.a%100,kind:n.k,text:n.t,ids:n.ids.slice()};
});
}


function rowOf(id,format){
var r=W.P[id],v=player(id),st=PD().STYLES[r.y]||PD().STYLES.medium;
var row={id:id,name:v.name,short:v.short,role:r.r,style:r.y,bowl:bowls(r.r)?st.type:null,quota:0,
ratings:ratingsObj(r.q),look:v.look,seed:hash(id),keeper: !!r.k,bat:v.bat,arm:v.arm,age:r.a,form:r.f,
nation:r.c,world:true};
if(isW())row.g='f';
if(r.rl){row.real=true;row.realId=v.realId;row.star=v.star;}
return row;
}

function squad(ref,format){
if(!W)return null;
var ids=xiFor(ref,format||'T20');
if(!ids||ids.length<11)return null;
var players=ids.slice(0,11).map(function(id){return rowOf(id,format);});


var seenS={};
players.forEach(function(pl){var k=String(pl.short||'').toUpperCase();seenS[k]=(seenS[k]||0)+1;});
players.forEach(function(pl){
var k=String(pl.short||'').toUpperCase(),fi=String(pl.name||'').charAt(0).toUpperCase();
if(seenS[k]>1&&fi&& !/^[A-Z]\.? /.test(k))pl.short=fi+' '+pl.short;
});
var keeper= -1;
players.forEach(function(pl,i){if(pl.keeper&&keeper<0)keeper=i;else if(pl.keeper)pl.keeper=false;});
if(keeper<0){keeper=4;players[4].keeper=true;}
var cap=0,cs= -1;
players.forEach(function(pl,i){var v=worth(W.P[pl.id])+(W.P[pl.id].a>28?3:0)+(pl.star?4:0);if(i!==keeper&&v>cs){cs=v;cap=i;}});
return{players:players,keeper:keeper,captain:cap};
}


function bench(o){
o=o||{};
var t0=Date.now(),seasons=num(o.seasons,1),per=[];
var careerNation=o.nation||'NAM';
if(!W)create({careerId:'bench',nation:careerNation,season:1,seed:o.seed});
for(var s=0;s<seasons;s++){
var opps={intl1:'IND',test:'AUS',intl2:'ENG',intl3:'RSA'};
var ts=Date.now();
newSeason({season:W.cal?W.cal.season+1:W.season,nation:careerNation,opps:opps,wc:false,all:o.all!==false});
advanceTo(SEASON_WEEKS);
per.push(Date.now()-ts);
}
return{ms:Date.now()-t0,perSeason:per,bytes:JSON.stringify(serialize()).length,raw:JSON.stringify(W).length,players:Object.keys(W.P).length,played:W.played};
}

TC.World={
VERSION:VERSION,KEY:KEY,BUDGET:BUDGET,WEEKS:WEEKS,SEASON_WEEKS:SEASON_WEEKS,FORMATS:FK,
load:load,save:save,saveSoon:saveSoon,reset:reset,create:create,ensure:ensure,isActive:isActive,
booked:booked,takeBehind:takeBehind,
current:function(){return W;},
natsUp:function(){if(!W)return[];try{return natsUp();}catch(e){return[];}},
renameMade:renameMade,
advanceTo:advanceTo,at:at,newSeason:newSeason,
advanceToG:advanceToG,atG:atG,newSeasonG:newSeasonG,

talents:function(){if(!W)return[];var out=[];for(var id in W.P){var r=W.P[id];if(r.gt)out.push({id:id,name:nameOf(id),age:r.a,potential:r.p|0,active: !r.x});}return out;},
GT:GT,
player:player,stats:stats,rankings:rankings,rankOf:rankOf,rankAll:rankAll,proRank:proRank,records:records,news:news,squad:squad,

seasonStats:seasonStats,seasonLeaders:seasonLeaders,readScope:readScope,recordsMine:recordsMine,
retireAfter:retireAfter,
mentor:mentor,MENTOR:MENTOR,

EVENTS:EVENTS,eventsFor:eventsFor,testChampionship:testChampionship,tcDrawn:tcDrawn,

teamRankings:teamRankings,eventDone:eventDone,events:events,
recordBook:recordBook,recordFor:recordFor,recordsSince:recordsSince,REC_KEYS:REC_KEYS,REC_LABEL:REC_LABEL,oddBook:oddBook,

eventBook:eventBook,eventBooks:eventBooks,eventBookRaw:eventBookRaw,leagueRecord:leagueRecord,
list:list,compare:compare,names:names,

roster:roster,transfer:transfer,franchise:franchise,needsDomestic:needsDomestic,DOMESTIC:{ROSTER_REAL:ROSTER_REAL,FREE_MAX:FREE_MAX,SEED_TPL:SEED_TPL},

onDuty:onDuty,academy:academy,youth:youth,drop:drop,sides:sides,
youthJoin:youthJoin,
youthNameOk:youthNameOk,
_twist:twist,_poolFor:poolFor,_pickName:function(code,opts,tag){var pool=poolFor(code),r=rngFor(String(tag));return pickName(pool,r.pick(pool.first),r.pick(pool.last),opts||{},null,null,String(tag));},
recordMark:function(){return W&&W.rb?W.rb.n|0:0;},
useSlot:useSlot,key:function(){return KEY;},



womens:womens,isWomen:isW,sync:syncG,realData:RD,
playFixture:playFixture,recordMatch:recordMatch,touchCareer:touchCareer,
begin:begin,commit:commit,abort:abort,
week:function(){return W?{season:W.season,week:W.week,abs:abs(W.season,W.week)}:null;},
bench:bench,


hasTests:hasTests,nations:nations,seasonEnd:seasonEnd,natLevel:natLevel,xiWorth:function(c){return W?xiWorth(c):0;},
_playMatch:playMatch,_xiFor:xiFor,_CLASS:CLASS,_DYN:DYN,_RANK:RANK,_ELO:ELO,_TR:TR,_eloBook:function(f,a,b,w,h){if(W){extrasUp();eloBook(f,a,b,w,h);}},_playListed:playListed,_serialize:function(w){return serialize(w);},_unpack:unpackRec
};
})(typeof window!=='undefined'?window:globalThis);
