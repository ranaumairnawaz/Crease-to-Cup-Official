























































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var PS=TC.ProStats={};

var KEY='tonk.ledger.v1',VERSION=1;

var DIFFS=['rookie','easy','normal','hard'];

function difOf(d){d=d==='medium'?'normal':d;return DIFFS.indexOf(d)>=0?d:'';}
var LIM={shots:30,grounds:60,foes:30,seasons:30,dates:70};
var FMTS=['T10','T20','ODI','TEST'],PH_FMTS=['T10','T20','ODI'],PHASES=['pp','mid','dth'];
var SHAPE={T10:[0.3,0.2,10],T20:[0.3,0.25,20],ODI:[0.2,0.2,50]};
var PH_LABEL={pp:'POWERPLAY',mid:'MIDDLE OVERS',dth:'DEATH OVERS'};
var VS_LABEL={pace:'PACE',spin:'SPIN',left:'LEFT-ARM'};
var FMT_LABEL={T10:'T10',T20:'T20',ODI:'ONE-DAY',TEST:'TEST'};
var HOW={caught:'CAUGHT',caught_behind:'CAUGHT BEHIND',bowled:'BOWLED',lbw:'LBW',run_out:'RUN OUT',stumped:'STUMPED',played_on:'PLAYED ON',
hit_wicket:'HIT WICKET',retired_out:'RETIRED OUT',out:'OUT'};
var WV_LABEL={stock:'STOCK BALL',outswing:'OUT-SWING',inswing:'IN-SWING',offcutter:'OFF-CUTTER',legcutter:'LEG-CUTTER',slower:'SLOWER BALL',
yorker:'YORKER',wideyorker:'WIDE YORKER',bouncer:'BOUNCER',flight:'FLIGHTED',arm:'ARM BALL',quicker:'QUICKER ONE',carrom:'CARROM BALL',
googly:'GOOGLY',topspin:'TOP-SPINNER',flipper:'FLIPPER',knuckle:'KNUCKLEBALL',wobble:'WOBBLE SEAM'};


function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:(d===undefined?0:d);}
function int(v){return Math.floor(num(v,0));}
function str(v){return v===null||v===undefined?'':String(v);}
function r1(v){return Math.round(v*10)/10;}
function r2(v){return Math.round(v*100)/100;}
function keys(o){return isObj(o)?Object.keys(o):[];}
function pct(a,b){return b>0?r1(a*100/b):null;}
function zeros(n){var a=[],i;for(i=0;i<n;i++)a.push(0);return a;}
function fixArr(a,n){var out=[],i;for(i=0;i<n;i++)out.push(Array.isArray(a)?Math.max(0,int(a[i])):0);return out;}
function addArr(into,b){for(var i=0;i<into.length;i++)into[i]+=int(b&&b[i]);return into;}
function sumArr(a){var t=0;for(var i=0;i<a.length;i++)t+=int(a[i]);return t;}
function clone(o){return JSON.parse(JSON.stringify(o));}
function fmtOf(f){return FMTS.indexOf(f)>=0?f:'T20';}



function empty(light){
var T={v:VERSION,m:0,won:0,lost:0,drawn:0,tied:0,potm:0,since:null,
bat:{all:zeros(7),ph:{},vs:{},sh:{},six:null,fast:{},out:{},hs:null,ms:zeros(3),ov:null},
bowl:{all:zeros(8),ph:{},wv:{},best:null,bm:null,ms:zeros(2),ov:null,kmh:null},
tm:{},fld:{ct:0,dr:0,st:0,ro:0,rw:0,rl:0},cap:zeros(5),ds:{},dv:{}};
if(!light){T.gr={};T.nem={};T.bun={};}
return T;
}
function recBest(o,f){
if(!isObj(o))return null;
var out={};
for(var k in o)if(has(o,k))out[k]=typeof o[k]==='number'?(isFinite(o[k])?o[k]:0):str(o[k]).slice(0,60);
return f(out)?out:null;
}

function normalize(T,light){
if(!isObj(T))T=empty(light);
var E=empty(light),k;
T.v=VERSION;
['m','won','lost','drawn','tied','potm'].forEach(function(f){T[f]=Math.max(0,int(T[f]));});
T.since=isObj(T.since)?{s:int(T.since.s)||1,n:int(T.since.n),d:str(T.since.d).slice(0,12)}:null;
if(!isObj(T.bat))T.bat=E.bat;
T.bat.all=fixArr(T.bat.all,7);
['ph','vs','sh','fast','out'].forEach(function(f){if(!isObj(T.bat[f]))T.bat[f]={};});
T.bat.six=recBest(T.bat.six,function(o){return num(o.m)>0;});
T.bat.hs=recBest(T.bat.hs,function(o){return num(o.b)>0||num(o.r)>0;});
T.bat.ms=fixArr(T.bat.ms,3);
T.bat.ov=recBest(T.bat.ov,function(o){return num(o.r)>0;});
if(!isObj(T.bowl))T.bowl=E.bowl;
T.bowl.all=fixArr(T.bowl.all,8);
['ph','wv'].forEach(function(f){if(!isObj(T.bowl[f]))T.bowl[f]={};});
T.bowl.best=recBest(T.bowl.best,function(o){return num(o.b)>0;});
T.bowl.bm=recBest(T.bowl.bm,function(o){return num(o.b)>0;});
T.bowl.ms=fixArr(T.bowl.ms,2);
T.bowl.ov=recBest(T.bowl.ov,function(o){return num(o.r)>0;});
T.bowl.kmh=recBest(T.bowl.kmh,function(o){return num(o.k)>0;});
if(!isObj(T.tm))T.tm={};
if(!isObj(T.fld))T.fld={};
for(k in E.fld)if(has(E.fld,k))T.fld[k]=Math.max(0,int(T.fld[k]));
T.cap=fixArr(T.cap,5);
if(!isObj(T.ds))T.ds={};
var dv={};
if(isObj(T.dv))DIFFS.forEach(function(d){if(Array.isArray(T.dv[d]))dv[d]=fixArr(T.dv[d],3);});
T.dv=dv;
if(!light){['gr','nem','bun'].forEach(function(f){if(!isObj(T[f]))T[f]={};});}
return T;
}


function phaseOf(fmt,over,overs){
var sh=SHAPE[fmt];
if(!sh||over<0)return null;
overs=overs>0?overs:sh[2];
var pp=Math.max(1,Math.round(overs*sh[0])),ds=overs-Math.max(1,Math.round(overs*sh[1]));
return over<pp?'pp':over>=ds?'dth':'mid';
}

function ballIdx(e){
if(typeof e.ob==='number'&&isFinite(e.ob))return e.ob;
var m= /^(\d+)\.(\d)$/.exec(str(e.ball));
return m?Number(m[1])*6+Number(m[2]): -1;
}

function kindsOf(pl){
if(!pl)return[];
var st=str(pl.style||pl.bowl||pl.type),out=[/spin/i.test(st)?'spin':'pace'];
if(pl.arm==='L')out.push('left');
return out;
}
function sub(map,k,n){return map[k]||(map[k]=zeros(n));}
function sub2(map,f,ph,n){var m=map[f]||(map[f]={});return m[ph]||(m[ph]=zeros(n));}
function foe(map,id,name,m){
if(id===null||id===undefined)return;
var k=str(id),x=map[k];
if(!x)x=map[k]=[str(name),0,0];
x[0]=str(name)||x[0];x[1]+=1;x[2]=Math.max(num(x[2],0),num(m,0));
}
function pro(){return TC.Pro||null;}
function dateOfMatch(p,fx){
var cal=TC.ProCal,played=p&&p.cur&&Array.isArray(p.cur.played)?p.cur.played:[],wk=null,i;
for(i=played.length-1;i>=0;i--)if(played[i]&&played[i].key===(fx&&fx.key)){wk=played[i].wk;break;}
try{if(cal&&typeof cal.dateOf==='function'&&typeof wk==='number'&&wk>0)return cal.dateOf(wk,0).label;}catch(e){}
return'';
}
function stumpings(fm,pid,short){
var n=0;
(Array.isArray(fm.innings)?fm.innings:[]).forEach(function(inn){
if(!inn|| !Array.isArray(inn.batters))return;
inn.batters.forEach(function(b){
var o=b&&b.out;
if(o&&o.how==='stumped'&&(o.fielderId===pid||(short&&o.fielder===short&&o.fielderId===undefined)))n++;
});
});
return n;
}



function overBests(fm,pid){
var out={bat:null,bowl:null},B={},W={},wBy={};
if(!fm||pid===null||pid===undefined)return out;
(Array.isArray(fm.log)?fm.log:[]).forEach(function(e){
if(!e||typeof e!=='object')return;
var m= /^(\d+)\./.exec(str(e.ball)),ov=m?Number(m[1]):typeof e.ob==='number'?Math.floor(e.ob/6): -1;
if(ov<0)return;
var key=int(e.i)+':'+ov,bye=e.t==='bye'||e.t==='legbye';
if(e.s===pid&&e.t!=='wide'&& !bye&&int(e.r)>0){B[key]=(B[key]||0)+int(e.r);wBy[key]=e.b;}
if(e.b===pid)W[key]=(W[key]||0)+(e.t==='wide'||e.t==='noball'?int(e.r)+int(e.x):bye?0:int(e.r));
});
keys(B).forEach(function(k){if(!out.bat||B[k]>out.bat.r)out.bat={r:B[k],w:wBy[k],i:Number(k.split(':')[0]),o:Number(k.split(':')[1])+1};});
keys(W).forEach(function(k){if(W[k]>0&&(!out.bowl||W[k]>out.bowl.r))out.bowl={r:W[k],i:Number(k.split(':')[0]),o:Number(k.split(':')[1])+1};});
return out;
}

function betterHs(a,b){
if(!a)return false;
if(!b)return true;
return num(a.r)>num(b.r)||(num(a.r)===num(b.r)&&((a.no?1:0)>(b.no?1:0)||((a.no?1:0)===(b.no?1:0)&&num(a.b,1e9)<num(b.b,1e9))));
}

function betterFigs(a,b){
if(!a|| !(num(a.b)>0))return false;
if(!b)return true;
return num(a.w)>num(b.w)||(num(a.w)===num(b.w)&&num(a.r)<num(b.r));
}

function tally(p,fm,ctx){
ctx=ctx||{};
var fx=ctx.fx||{},rep=ctx.report||{};
var pid=fm.playerId!==undefined&&fm.playerId!==null?fm.playerId:p.id;
var fmt=fmtOf(FMTS.indexOf(fm.format)>=0?fm.format:fx.format),test=fmt==='TEST',overs=num(fm.overs,0);
var M=empty(false),bat=M.bat,bowl=M.bowl,by={},short=str(p.short);
M.m=1;M.won=rep.won?1:0;M.drawn=rep.drawn?1:0;M.tied=rep.tied?1:0;
M.lost=M.won||M.drawn||M.tied?0:1;
M.potm=rep.potm&&rep.potm.isYou?1:0;
['A','B'].forEach(function(s){var t=fm.teams&&fm.teams[s];if(t&&Array.isArray(t.players))t.players.forEach(function(pl){if(pl&&pl.id!==undefined)by[pl.id]=pl;});});
var nameOf=function(id){var pl=by[id];return pl?str(pl.name||pl.short):'';};
var me=p&&p.stats?int(p.stats.matches):0;
M.season=int(p.season);
(Array.isArray(fm.log)?fm.log:[]).forEach(function(e){
if(!e||typeof e!=='object')return;
if(!test&&num(e.i,0)>=2)return;
var wide=e.t==='wide',nb=e.t==='noball',bye=e.t==='bye'||e.t==='legbye';
var bi=ballIdx(e),ph=test||bi<0?null:phaseOf(fmt,Math.floor(bi/6),overs);
if(e.s===pid&& !wide){
var r=bye?0:int(e.r),line=[r,1,!nb&&r===0?1:0,r===4?1:0,r===6?1:0,0],bp=by[e.b];
addArr(bat.all,line);
if(ph)addArr(sub2(bat.ph,fmt,ph,6),line);
kindsOf(bp).forEach(function(k){addArr(sub(bat.vs,k,6),line);});
}
if(e.w&&e.out===pid){
var bp2=by[e.b];
bat.all[5]++;
if(ph)sub2(bat.ph,fmt,ph,6)[5]++;
kindsOf(bp2).forEach(function(k){sub(bat.vs,k,6)[5]++;});
bat.out[str(e.w)]=(bat.out[str(e.w)]||0)+1;
if(e.w!=='run_out'&&e.b!==null&&e.b!==undefined&&e.b!==pid)foe(M.nem,e.b,nameOf(e.b),me);
}
if(e.b===pid){
var charged=wide||nb?int(e.r)+int(e.x):int(e.r);
if(!wide&& !nb){
var bl=[charged,1,charged===0?1:0,0];
bowl.all[0]+=bl[0];bowl.all[1]+=1;bowl.all[2]+=bl[2];
if(ph)addArr(sub2(bowl.ph,fmt,ph,4),bl);
}else{
bowl.all[0]+=charged;
if(ph)sub2(bowl.ph,fmt,ph,4)[0]+=charged;
}
if(e.w&&e.out!==null&&e.out!==undefined&&e.w!=='run_out'&&e.w!=='retired_out'){
bowl.all[3]++;
if(ph)sub2(bowl.ph,fmt,ph,4)[3]++;
foe(M.bun,e.out,nameOf(e.out),me);
}
}
});
var OB=overBests(fm,pid);

var yb=rep.yourBatting,yw=rep.yourBowling;
if(yb)bat.all[6]+=Array.isArray(yb.innings)?yb.innings.length:1;
if(yw&&(int(yw.balls)>0||int(yw.runs)>0)){
bowl.all[6]+=Array.isArray(yw.innings)?yw.innings.length:1;
bowl.all[7]+=int(yw.maidens);
bowl.all[4]+=int(yw.wides);bowl.all[5]+=int(yw.noballs);
}
var when=dateOfMatch(p,fx),opp=rep.event&&rep.event.opponent?str(rep.event.opponent.name):'',ctxBits={vs:opp,s:int(p.season),n:me,l:str(fx.level),d:when};

M.dif=difOf(fm.difficulty)||difOf(p.difficulty);
(yb?(Array.isArray(yb.innings)?yb.innings:[yb]):[]).forEach(function(b){
if(!b)return;
var r=int(b.runs),no= !!b.notOut;
if(r>=100)bat.ms[1]++;else if(r>=50)bat.ms[0]++;
if(r===0&& !no)bat.ms[2]++;
if(betterHs({r:r,no:no?1:0,b:int(b.balls)},bat.hs))bat.hs={r:r,no:no?1:0,b:int(b.balls),vs:opp,s:ctxBits.s,n:me,f:fmt,l:ctxBits.l,d:when};
});
if(yw&&int(yw.balls)>0){
(Array.isArray(yw.innings)?yw.innings:[yw]).forEach(function(w){var k=int(w&&w.wkts);if(k>=5)bowl.ms[1]++;else if(k>=3)bowl.ms[0]++;});
bowl.bm={w:int(yw.wkts),r:int(yw.runs),b:int(yw.balls),vs:opp,s:ctxBits.s,n:me,f:fmt,l:ctxBits.l,d:when};
}
if(yw&&int(yw.balls)>0){
var bb=yw.best||yw;
bowl.best={w:int(bb.wkts),r:int(bb.runs),b:int(bb.balls),vs:opp,s:int(p.season),n:me,f:fmt,l:str(fx.level),d:when};
}
if(OB.bat)bat.ov={r:OB.bat.r,w:nameOf(OB.bat.w),vs:opp,s:ctxBits.s,n:me,f:fmt,l:ctxBits.l,d:when};
if(OB.bowl)bowl.ov={r:OB.bowl.r,vs:opp,s:ctxBits.s,n:me,f:fmt,l:ctxBits.l,d:when};

var marks=[];
try{marks=pro()&&typeof pro().fastMarks==='function'?pro().fastMarks(fm,pid)||[]:[];}catch(eM){marks=[];}
marks.forEach(function(mk){
[['f50',mk.b50],['f100',mk.b100]].forEach(function(t){
if(typeof t[1]!=='number'||t[1]<=0)return;
var F=bat.fast[fmt]||(bat.fast[fmt]={});
if(!F[t[0]]||t[1]<F[t[0]].b)F[t[0]]={b:t[1],vs:opp,s:ctxBits.s,n:me,l:ctxBits.l,d:when};
});
});

M.fld.ct=int(rep.catches);M.fld.dr=int(rep.drops);M.fld.ro=int(rep.runOuts);
M.fld.st=stumpings(fm,pid,short);

if(rep.captain&&rep.captain.captain)M.cap=[1,M.won,M.lost,M.drawn,M.tied];

var gname='';
try{gname=pro()&&typeof pro().venueOf==='function'?str(pro().venueOf(p,fx)):'';}catch(eV){gname='';}
if(gname)M.gr[gname]=[1,bat.all[0],bat.all[5],bat.all[1],bowl.all[3]];

var L=fm.pstat;
if(isObj(L)&&L.v===1){
M.tm=fixArr(L.tm,4);
keys(L.sh).forEach(function(k){var a=L.sh[k];if(Array.isArray(a))M.bat.sh[k]=[int(a[0]),int(a[1])];});
if(isObj(L.six)&&num(L.six.m)>0)M.bat.six={m:int(L.six.m),vs:opp,s:ctxBits.s,n:me,f:fmt,d:when};
keys(L.wv).forEach(function(k){var a=L.wv[k];if(Array.isArray(a))M.bowl.wv[k]=[int(a[0]),int(a[1])];});
if(num(L.kmh)>0)M.bowl.kmh={k:int(L.kmh),vs:opp,s:ctxBits.s,n:me,f:fmt,l:ctxBits.l,d:when};
M.fld.rw=int(L.rw);M.fld.rl=int(L.rl);
}else M.tm=zeros(4);
M.fmt=fmt;
return M;
}


function mergeMap2(into,from,n){
keys(from).forEach(function(a){keys(from[a]).forEach(function(b){var m=into[a]||(into[a]={});addArr(m[b]||(m[b]=zeros(n)),from[a][b]);});});
}
function mergeMap1(into,from,n){keys(from).forEach(function(a){addArr(into[a]||(into[a]=zeros(n)),from[a]);});}

function trim(map,limit,score){
var ks=keys(map);
if(ks.length<=limit)return;
ks.sort(function(a,b){return score(map[a],a)-score(map[b],b);});
for(var i=0;i<ks.length-limit;i++)delete map[ks[i]];
}

function merge(T,M,o){
o=o||{};
if(!isObj(M))return T;
['m','won','lost','drawn','tied','potm'].forEach(function(f){T[f]+=int(M[f]);});
addArr(T.bat.all,M.bat.all);addArr(T.bowl.all,M.bowl.all);
mergeMap2(T.bat.ph,M.bat.ph,6);mergeMap1(T.bat.vs,M.bat.vs,6);mergeMap2(T.bowl.ph,M.bowl.ph,4);
keys(M.bat.sh).forEach(function(k){var x=T.bat.sh[k]||(T.bat.sh[k]=[0,0]);x[0]+=int(M.bat.sh[k][0]);x[1]+=int(M.bat.sh[k][1]);});
trim(T.bat.sh,LIM.shots,function(x){return x[0];});
keys(M.bat.out).forEach(function(k){T.bat.out[k]=int(T.bat.out[k])+int(M.bat.out[k]);});
mergeMap1(T.bowl.wv,M.bowl.wv,2);
if(M.bat.six&&(!T.bat.six||num(M.bat.six.m)>num(T.bat.six.m)))T.bat.six=clone(M.bat.six);

if(M.bat.ov&&(!T.bat.ov||num(M.bat.ov.r)>num(T.bat.ov.r)))T.bat.ov=clone(M.bat.ov);
if(M.bowl.ov&&(!T.bowl.ov||num(M.bowl.ov.r)>num(T.bowl.ov.r)))T.bowl.ov=clone(M.bowl.ov);
if(M.bowl.kmh&&(!T.bowl.kmh||num(M.bowl.kmh.k)>num(T.bowl.kmh.k)))T.bowl.kmh=clone(M.bowl.kmh);
keys(M.bat.fast).forEach(function(f){
keys(M.bat.fast[f]).forEach(function(k){
var F=T.bat.fast[f]||(T.bat.fast[f]={}),c=M.bat.fast[f][k];
if(!F[k]||num(c.b)<num(F[k].b))F[k]=clone(c);
});
});

if(M.bat.hs&&betterHs(M.bat.hs,T.bat.hs))T.bat.hs=clone(M.bat.hs);
if(Array.isArray(M.bat.ms))T.bat.ms=addArr(fixArr(T.bat.ms,3),M.bat.ms);
if(M.bowl.bm&&betterFigs(M.bowl.bm,T.bowl.bm))T.bowl.bm=clone(M.bowl.bm);
if(Array.isArray(M.bowl.ms))T.bowl.ms=addArr(fixArr(T.bowl.ms,2),M.bowl.ms);
var dif=difOf(M.dif);
if(dif&&M.m){
if(!isObj(T.dv))T.dv={};
T.dv[dif]=addArr(fixArr(T.dv[dif],3),[int(M.m),int(M.bat.all[0]),int(M.bowl.all[3])]);
}
var bb=M.bowl.best,tb=T.bowl.best;
if(bb&&num(bb.b)>0&&(!tb||num(bb.w)>num(tb.w)||(num(bb.w)===num(tb.w)&&num(bb.r)<num(tb.r))))T.bowl.best=clone(bb);
if(Array.isArray(M.tm)&&sumArr(M.tm)>0&&o.season>0){
T.tm[o.season]=addArr(fixArr(T.tm[o.season],4),M.tm);
trim(T.tm,LIM.seasons,function(x,k){return Number(k);});
}
keys(T.fld).forEach(function(k){T.fld[k]+=int(M.fld&&M.fld[k]);});
addArr(T.cap,M.cap);
if(!T.since&&M.m)T.since={s:int(o.season)||1,n:int(o.n)||0,d:str(o.d)};
if(!o.light){
keys(M.gr).forEach(function(g){
var x=T.gr[g]||(T.gr[g]=zeros(5));
addArr(x,M.gr[g]);
});
trim(T.gr,LIM.grounds,function(x){return x[0];});
['nem','bun'].forEach(function(f){
keys(M[f]).forEach(function(id){
var y=M[f][id],x=T[f][id];
if(!x)x=T[f][id]=[str(y[0]),0,0];
x[0]=str(y[0])||x[0];x[1]+=int(y[1]);x[2]=Math.max(num(x[2]),num(y[2]));
});
trim(T[f],LIM.foes,function(x){return x[1]*1e6+x[2];});
});
}
return T;
}



function ensure(p){
if(!p||typeof p!=='object')return null;
var T=normalize(isObj(p.pstat)?p.pstat:null,true);
T.n=Math.max(0,int(isObj(p.pstat)?p.pstat.n:0));
p.pstat=T;
return T;
}

function afterMatch(p,fm,ctx){
if(!p|| !fm|| !isObj(p.stats))return null;
var n=int(p.stats.matches);
if(n<1)return null;
var T=ensure(p);
if(n<=T.n)return null;
var M=tally(p,fm,ctx);
M.cid=str(p.id);M.n=n;
var fx=ctx&&ctx.fx?ctx.fx:{},when=dateOfMatch(p,fx);
merge(T,M,{season:int(p.season),light:true,n:n,d:when});
T.n=n;

(Array.isArray(p.milestones)?p.milestones:[]).forEach(function(ms){
if(!isObj(ms)||typeof ms.id!=='string'||int(ms.match)!==n||has(T.ds,ms.id))return;
T.ds[ms.id]={d:when,s:int(ms.season)||int(p.season)};
});
trim(T.ds,LIM.dates,function(x){return num(x.s);});
if(ctx&&ctx.report)ctx.report.pstat=M;
return M;
}


var USE=undefined;
function store(s){
if(s)return s;
if(USE!==undefined&&USE)return USE;
try{if(TC.Saves&&typeof TC.Saves.getItem==='function')return TC.Saves;}catch(e){}
try{return root.localStorage||null;}catch(e2){return null;}
}


function freshLedger(){return{v:VERSION,at:0,since:0,seen:{},careers:0,t:empty(false),d:{},ds:{}};}
function ledgerLoad(s){
var L=null,st=store(s),raw=null;
try{raw=st?st.getItem(KEY):null;L=raw?JSON.parse(raw):null;}catch(e){L=null;}
if(!isObj(L))return freshLedger();
L.v=VERSION;L.at=num(L.at);L.since=num(L.since);L.careers=Math.max(0,int(L.careers));
if(!isObj(L.seen))L.seen={};
L.t=normalize(L.t,false);
var d={},ds={};
DIFFS.forEach(function(k){
if(isObj(L.d)&&isObj(L.d[k]))d[k]=normalize(L.d[k],true);
if(isObj(L.ds)&&num(L.ds[k])>0)ds[k]=num(L.ds[k]);
});
L.d=d;L.ds=ds;
return L;
}
function ledgerSave(L,s){
var st=store(s);
try{if(st){st.setItem(KEY,JSON.stringify(L));return true;}}catch(e){}
return false;
}

function ledgerFeed(M,s){
if(!isObj(M)|| !M.m|| !M.cid)return false;
var L=ledgerLoad(s),seen=int(L.seen[M.cid]);
if(M.n>0&&M.n<=seen)return false;
var first= !has(L.seen,M.cid);
merge(L.t,M,{season:int(M.season)||int(M.s)||0,light:false,n:M.n,d:''});
var now=Date.now(),dif=difOf(M.dif);
if(dif){
merge(L.d[dif]||(L.d[dif]=empty(true)),M,{season:int(M.season)||int(M.s)||0,light:true,n:M.n,d:''});
if(!L.ds[dif])L.ds[dif]=now;
}
L.seen[M.cid]=int(M.n);
if(first)L.careers++;
trim(L.seen,40,function(x){return x;});
L.at=now;if(!L.since)L.since=now;
return ledgerSave(L,s);
}
function onProMatch(p,fm,rep){
if(!rep|| !rep.pstat)return false;
if(p&&typeof p==='object'&&p.cheat&&typeof p.cheat==='object')return false;
var M=rep.pstat;
if(p&& !M.season)M.season=int(p.season);
try{return ledgerFeed(M);}catch(e){return false;}
}


var LIVE={ap:null,fm:null};
function liveOf(fm){
if(!fm||typeof fm!=='object')return null;
var L=fm.pstat;
if(!isObj(L)||L.v!==1)L=fm.pstat={v:1,tm:zeros(4),sh:{},six:null,wv:{},rw:0,rl:0};
if(!Array.isArray(L.tm))L.tm=zeros(4);
['sh','wv'].forEach(function(f){if(!isObj(L[f]))L[f]={};});
return L;
}
function fullMatch(){try{return TC.Game&&typeof TC.Game.fullMatch==='function'?TC.Game.fullMatch():null;}catch(e){return null;}}

function onBall(ev,fmIn){
if(!ev||ev.bot||ev.full!=='pro')return;
var fm=fmIn||fullMatch();
if(!fm||fm.playerId===null||fm.playerId===undefined)return;
var pid=fm.playerId,L=liveOf(fm),br=ev.ballResult||{},lg=ev.log,evs=ev.events||[],sx=ev.stat||{};
if(ev.batting&&lg&&sx.batterId===pid&&lg.pressed){
var g=lg.grade,i=g==='perfect'?0:g==='good'?1:num(lg.deltaMs,0)<0?2:3;
L.tm[i]++;
var nm=str(lg.shotName).toUpperCase();
if(nm&&nm!=='LEAVE'&&nm!=='DUCK'){
var x=L.sh[nm]||(L.sh[nm]=[0,0]);
x[0]++;x[1]+=br.extrasType?0:int(br.runs);
trim(L.sh,LIM.shots,function(y){return y[0];});
}
if(br.boundary===6&&num(sx.metres)>0&&(!L.six||sx.metres>L.six.m))L.six={m:Math.round(sx.metres)};
}

if(ev.bowling&&sx.bowlerId===pid&&num(br.kmh)>num(L.kmh))L.kmh=Math.round(br.kmh);
if(ev.bowling&&sx.own!==false&&sx.bowlerId===pid&&sx.variation){
var legal=br.extrasType!=='wide'&&br.extrasType!=='noball',v=L.wv[sx.variation]||(L.wv[sx.variation]=[0,0]);
if(legal)v[1]++;
if(evs.indexOf('wicket')>=0&&br.dismissal&&br.dismissal.how!=='run_out'&&br.dismissal.how!=='retired_out')v[0]++;
}
var ap=ev.drs,rv=ap&&ap.result;
if(rv&&ap.human&&ap.human===ap.reviewer&&ap!==LIVE.ap){
LIVE.ap=ap;
if(rv.overturned)L.rw++;
if(!rv.kept)L.rl++;
}
}


function batRow(a){
var runs=int(a[0]),balls=int(a[1]),outs=int(a[5]);
return{runs:runs,balls:balls,dots:int(a[2]),fours:int(a[3]),sixes:int(a[4]),outs:outs,
sr:balls>0?r2(runs*100/balls):null,avg:outs>0?r2(runs/outs):null,dotPct:pct(int(a[2]),balls),bdyPct:pct(int(a[3])+int(a[4]),balls)};
}
function bowlRow(a){
var runs=int(a[0]),balls=int(a[1]),w=int(a[3]);
return{runs:runs,balls:balls,dots:int(a[2]),wkts:w,econ:balls>0?r2(runs*6/balls):null,dotPct:pct(int(a[2]),balls),
avg:w>0?r2(runs/w):null,sr:w>0?r1(balls/w):null};
}
function bestView(b,kind){
if(!isObj(b))return null;
var o={vs:str(b.vs)||null,season:int(b.s)||null,match:int(b.n)||null,level:str(b.l)||null,date:str(b.d)||null,format:str(b.f)||null};
if(kind==='six')o.m=int(b.m);else if(kind==='over'){o.runs=int(b.r);if(b.w)o.bowler=str(b.w);}else if(kind==='kmh')o.kmh=int(b.k);else if(kind==='spell'){o.w=int(b.w);o.r=int(b.r);o.balls=int(b.b);}else o.balls=int(b.b);
return o;
}
function foeList(map,limit){
return keys(map).map(function(k){var x=map[k];return{id:k,who:str(x[0]),n:int(x[1]),last:int(x[2])};})
.filter(function(x){return x.n>0&&x.who;}).sort(function(a,b){return b.n-a.n||b.last-a.last;}).slice(0,limit||5);
}

function model(T,o){
o=o||{};
if(!isObj(T))return null;
T=normalize(T,!has(T,'gr'));
var out={m:T.m,won:T.won,lost:T.lost,drawn:T.drawn,tied:T.tied,potm:T.potm,winPct:pct(T.won,T.m),since:T.since};
var ba=batRow(T.bat.all),bw=bowlRow(T.bowl.all);
ba.inns=int(T.bat.all[6]);
out.bat={all:ba,phases:[],vs:[],shots:[],fav:null,six:bestView(T.bat.six,'six'),over:bestView(T.bat.ov,'over'),fast:[],fast50:null,fast100:null,out:[]};
PH_FMTS.forEach(function(f){
PHASES.forEach(function(ph){
var a=T.bat.ph[f]&&T.bat.ph[f][ph];
if(!Array.isArray(a)|| !int(a[1]))return;
var r=batRow(a);
r.fmt=f;r.fmtLabel=FMT_LABEL[f];r.id=ph;r.label=PH_LABEL[ph];
out.bat.phases.push(r);
});
});
['pace','spin','left'].forEach(function(k){
var a=T.bat.vs[k];
if(!Array.isArray(a)||(!int(a[1])&& !int(a[5])))return;
var r=batRow(a);r.id=k;r.label=VS_LABEL[k];
out.bat.vs.push(r);
});
var shots=keys(T.bat.sh).map(function(k){return{name:k,n:int(T.bat.sh[k][0]),runs:int(T.bat.sh[k][1])};}).filter(function(x){return x.n>0;})
.sort(function(a,b){return b.n-a.n||b.runs-a.runs||(a.name<b.name? -1:1);});
var shotTotal=shots.reduce(function(t,x){return t+x.n;},0);
shots.forEach(function(x){x.pct=pct(x.n,shotTotal);x.avgRuns=x.n?r2(x.runs/x.n):null;});
out.bat.shots=shots.slice(0,o.shots||6);
out.bat.shotTotal=shotTotal;
out.bat.fav=shots.length?shots[0]:null;
FMTS.forEach(function(f){
var F=T.bat.fast[f];
if(!isObj(F))return;
var e={fmt:f,fmtLabel:FMT_LABEL[f],f50:F.f50?bestView(F.f50):null,f100:F.f100?bestView(F.f100):null};
if(e.f50||e.f100)out.bat.fast.push(e);
if(e.f50&&(!out.bat.fast50||e.f50.balls<out.bat.fast50.balls)){out.bat.fast50=e.f50;out.bat.fast50.fmt=f;}
if(e.f100&&(!out.bat.fast100||e.f100.balls<out.bat.fast100.balls)){out.bat.fast100=e.f100;out.bat.fast100.fmt=f;}
});
var outs=sumArr(keys(T.bat.out).map(function(k){return int(T.bat.out[k]);}));
out.bat.out=keys(T.bat.out).map(function(k){return{id:k,label:HOW[k]||str(k).replace(/_/g,' ').toUpperCase(),n:int(T.bat.out[k]),pct:Math.round(int(T.bat.out[k])*100/Math.max(1,outs))};})
.filter(function(x){return x.n>0;}).sort(function(a,b){return b.n-a.n;});
bw.wides=int(T.bowl.all[4]);bw.noballs=int(T.bowl.all[5]);bw.inns=int(T.bowl.all[6]);bw.maidens=int(T.bowl.all[7]);
bw.extras=bw.wides+bw.noballs;
out.bowl={all:bw,phases:[],wv:[],best:bestView(T.bowl.best,'spell'),over:bestView(T.bowl.ov,'over'),fast:bestView(T.bowl.kmh,'kmh')};
PH_FMTS.forEach(function(f){
PHASES.forEach(function(ph){
var a=T.bowl.ph[f]&&T.bowl.ph[f][ph];
if(!Array.isArray(a)|| !int(a[1]))return;
var r=bowlRow(a);r.fmt=f;r.fmtLabel=FMT_LABEL[f];r.id=ph;r.label=PH_LABEL[ph];
out.bowl.phases.push(r);
});
});
out.bowl.wv=keys(T.bowl.wv).map(function(k){var a=T.bowl.wv[k];return{id:k,label:WV_LABEL[k]||str(k).toUpperCase(),wkts:int(a[0]),balls:int(a[1])};})
.filter(function(x){return x.balls>0||x.wkts>0;}).sort(function(a,b){return b.wkts-a.wkts||b.balls-a.balls;});
out.bowl.wvWkts=out.bowl.wv.reduce(function(t,x){return t+x.wkts;},0);

var rows=keys(T.tm).map(Number).filter(function(s){return s>0;}).sort(function(a,b){return a-b;}).map(function(s){
var a=fixArr(T.tm[s],4),tot=sumArr(a);
return{season:s,perfect:a[0],good:a[1],early:a[2],late:a[3],total:tot,perfectPct:pct(a[0],tot),goodPct:pct(a[1],tot),earlyPct:pct(a[2],tot),latePct:pct(a[3],tot),
cleanPct:pct(a[0]+a[1],tot)};
}).filter(function(r){return r.total>0;});
var tt=rows.reduce(function(t,r){return[t[0]+r.perfect,t[1]+r.good,t[2]+r.early,t[3]+r.late];},[0,0,0,0]),tsum=sumArr(tt);
var trend=null;
if(rows.length>=2){
var d=rows[rows.length-1].cleanPct-rows[rows.length-2].cleanPct;
trend=d>=2?'UP':d<= -2?'DOWN':'LEVEL';
}
out.timing={seasons:rows,total:{perfect:tt[0],good:tt[1],early:tt[2],late:tt[3],n:tsum,perfectPct:pct(tt[0],tsum),goodPct:pct(tt[1],tsum),earlyPct:pct(tt[2],tsum),latePct:pct(tt[3],tsum)},trend:trend};
var F=T.fld;
out.fld={ct:F.ct,dr:F.dr,st:F.st,ro:F.ro,rw:F.rw,rl:F.rl,catchPct:pct(F.ct,F.ct+F.dr),reviews:F.rw+F.rl,reviewPct:pct(F.rw,F.rw+F.rl)};
out.cap=T.cap[0]?{m:T.cap[0],w:T.cap[1],l:T.cap[2],d:T.cap[3],t:T.cap[4],winPct:pct(T.cap[1]+0.5*(T.cap[3]+T.cap[4]),T.cap[0])}:null;
if(isObj(T.gr)){
out.grounds=keys(T.gr).map(function(g){var a=T.gr[g];return{name:g,m:int(a[0]),runs:int(a[1]),outs:int(a[2]),balls:int(a[3]),wkts:int(a[4]),avg:int(a[2])>0?r1(int(a[1])/int(a[2])):null};})
.filter(function(x){return x.m>0;}).sort(function(a,b){return b.m-a.m||b.runs-a.runs||(a.name<b.name? -1:1);});
}else out.grounds=null;
out.bunnies=isObj(T.bun)?foeList(T.bun,o.foes||5):null;
out.nemeses=isObj(T.nem)?foeList(T.nem,o.foes||5):null;
out.dates=isObj(T.ds)?clone(T.ds):{};


var hs=T.bat.hs,bm=T.bowl.bm;
out.bat.hs=hs?{runs:int(hs.r),notOut: !!hs.no,balls:int(hs.b)||null,vs:str(hs.vs)||null,season:int(hs.s)||null,match:int(hs.n)||null,
format:str(hs.f)||null,level:str(hs.l)||null,date:str(hs.d)||null}:null;
out.bat.h50=int(T.bat.ms[0]);out.bat.h100=int(T.bat.ms[1]);out.bat.ducks=int(T.bat.ms[2]);
out.bowl.bm=bm?{w:int(bm.w),r:int(bm.r),balls:int(bm.b),vs:str(bm.vs)||null,season:int(bm.s)||null,match:int(bm.n)||null,
format:str(bm.f)||null,level:str(bm.l)||null,date:str(bm.d)||null}:null;
out.bowl.w3=int(T.bowl.ms[0]);out.bowl.w5=int(T.bowl.ms[1]);
out.dv={};
DIFFS.forEach(function(d){var a=T.dv[d];if(Array.isArray(a)&&int(a[0])>0)out.dv[d]={m:int(a[0]),runs:int(a[1]),wkts:int(a[2])};});
return out;
}
function view(p,o){return p&&isObj(p.pstat)?model(p.pstat,o):null;}


var GOALS=[
{id:'runs',key:'runs',marks:[250,500,1000,1500,2000,3000,4000,5000,7500,10000,15000,20000],unit:['run','runs'],what:'career runs'},
{id:'h100',key:'h100',marks:[1,2,3,5,10,15,20,25,30,40,50],unit:['hundred','hundreds'],what:'career hundreds'},
{id:'wkts',key:'wkts',marks:[10,25,50,100,150,200,300,400,500],unit:['wicket','wickets'],what:'career wickets'},
{id:'w5',key:'w5',marks:[1,2,3,5,10,15,20,25],unit:['five-for','five-fors'],what:'career five-fors'}
];
function commas(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function ordinal(n){var t=n%100,s=(t>=11&&t<=13)?'th':['th','st','nd','rd'][n%10]||'th';return commas(n)+s;}





function nextGoal(t){
t=isObj(t)?t:{};
var best=null,i,j,g,have,mark,left,share;
for(i=0;i<GOALS.length;i++){
g=GOALS[i];have=int(t[g.key]);
if(have<=0)continue;
mark=0;
for(j=0;j<g.marks.length;j++)if(g.marks[j]>have){mark=g.marks[j];break;}
if(!mark)continue;
left=mark-have;share=left/mark;
if(!best||share<best.share-1e-9)best={id:g.id,left:left,mark:mark,share:share,g:g};
}
if(!best)return null;

var text=(best.left===1&&best.id!=='runs')
?'Next: your '+ordinal(best.mark)+' career '+best.g.unit[0]
:'Next: '+commas(best.left)+' '+best.g.unit[best.left===1?0:1]+' to '+commas(best.mark)+' '+best.g.what;
return{id:best.id,left:best.left,mark:best.mark,text:text};
}
PS.nextGoal=nextGoal;

PS.DIFFS=DIFFS;PS.difOf=difOf;PS.betterHs=betterHs;PS.betterFigs=betterFigs;
PS.KEY=KEY;PS.LIM=LIM;PS.empty=empty;PS.normalize=normalize;PS.ensure=ensure;
PS.overBests=overBests;
PS.tally=tally;PS.merge=merge;PS.afterMatch=afterMatch;PS.onProMatch=onProMatch;PS.onBall=onBall;PS.liveOf=liveOf;
PS.model=model;PS.view=view;PS.phaseOf=phaseOf;PS.labels={phase:PH_LABEL,vs:VS_LABEL,format:FMT_LABEL,how:HOW,wv:WV_LABEL};
PS.ledger={
load:ledgerLoad,save:ledgerSave,feed:ledgerFeed,
model:function(s){var L=ledgerLoad(s),m=model(L.t);if(m){m.careers=L.careers;m.at=L.at;m.sinceAt=L.since;}return m;},

modelFor:function(dif,s){var L=ledgerLoad(s),k=difOf(dif),T=k?L.d[k]:null,m=T?model(T):null;if(m){m.sinceAt=L.ds[k]||null;m.dif=k;}return m;},
reset:function(s){var st=store(s);try{if(st)st.removeItem(KEY);}catch(e){}},
use:function(s){USE=s||null;}
};


var E=TC.Events;
if(E&&typeof E.on==='function')E.on('pro:match',function(p,fm,rep){PS.onProMatch(p,fm,rep);});
if(TC.Game&&typeof TC.Game.on==='function')TC.Game.on('ball_live',function(ev){PS.onBall(ev);});
})(typeof window!=='undefined'?window:globalThis);
