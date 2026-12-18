
























































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var RB=TC.RecordBook={};

var KEYS={
pro:['tonk.pro.v1','tonk.pro.v1.s2','tonk.pro.v1.s3'],
mgr:['tonk.mgr.v1','tonk.mgr.v1.s2','tonk.mgr.v1.s3'],
tour:'tonk.career.v1',records:'tonk.records.v1',modes:'tonk.modes.v1',scenarios:'tonk.scenarios.v1',hof:'tonk.pro.hof.v1',
ledger:'tonk.ledger.v1',qstats:'tonk.qstats.v1',
kept:'tonk.forever.v1'
};
RB.KEYS=KEYS;
var FMTS=['T10','T20','ODI','TEST'],LVLS=['club','u19','domestic','A','franchise','international'];
var DAY_MS=86400000;


function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function arr(v){return Array.isArray(v)?v:[];}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:(d===undefined?0:d);}
function int(v){return Math.floor(num(v,0));}
function str(v){return v===null||v===undefined?'':String(v);}
function r1(v){return Math.round(v*10)/10;}
function r2(v){return Math.round(v*100)/100;}
function keys(o){return isObj(o)?Object.keys(o):[];}

var fmt=RB.fmt={
avg:function(runs,outs){return outs>0?r2(runs/outs):null;},
sr:function(runs,balls){return balls>0?r2(runs*100/balls):null;},
econ:function(runs,balls){return balls>0?r2(runs*6/balls):null;},
bowlAvg:function(runs,wkts){return wkts>0?r2(runs/wkts):null;},
bowlSr:function(balls,wkts){return wkts>0?r1(balls/wkts):null;},
pct:function(a,b){return b>0?r1(a*100/b):null;},
overs:function(balls){balls=Math.max(0,int(balls));return Math.floor(balls/6)+(balls%6?'.'+(balls%6):'');}
};


function parse(text){
if(typeof text!=='string'|| !text)return null;
try{var o=JSON.parse(text);return o&&typeof o==='object'?o:null;}catch(e){return null;}
}
function read(storage,key){
var raw=null;
try{raw=storage&&typeof storage.getItem==='function'?storage.getItem(key):null;}catch(e){raw=null;}
return parse(raw);
}
function looksPro(v){return isObj(v)&&v.kind==='pro'&&typeof v.name==='string'&&isObj(v.stats);}
function looksMgr(v){return isObj(v)&&v.kind==='manager'&&typeof v.id==='string'&&Array.isArray(v.posts);}

RB.load=function(storage){
var src={pros:[],mgrs:[],tour:null,records:null,modes:null,scenarios:null,hof:[],ledger:null};

KEYS.pro.forEach(function(k,i){var p=read(storage,k);if(looksPro(p)&& !isObj(p.cheat))src.pros.push({slot:i+1,p:p});});
KEYS.mgr.forEach(function(k,i){var m=read(storage,k);if(looksMgr(m))src.mgrs.push({slot:i+1,m:m});});
var t=read(storage,KEYS.tour);
src.tour=isObj(t)&&isObj(t.stats)?t:null;
var r=read(storage,KEYS.records);src.records=isObj(r)?r:null;
var md=read(storage,KEYS.modes);src.modes=isObj(md)?md:null;
var sc=read(storage,KEYS.scenarios);src.scenarios=isObj(sc)?sc:null;
var raw=null;
try{raw=storage&&typeof storage.getItem==='function'?storage.getItem(KEYS.hof):null;}catch(e2){raw=null;}
var hof=null;
try{hof=raw?JSON.parse(raw):null;}catch(e3){hof=null;}
src.hof=Array.isArray(hof)?hof.filter(isObj):[];
var lg=read(storage,KEYS.ledger);
src.ledger=isObj(lg)&&isObj(lg.t)?lg:null;
var qs=read(storage,KEYS.qstats);
src.qstats=isObj(qs)&&isObj(qs.d)?qs:null;

var live={};
src.pros.forEach(function(x){live['pro:'+str(x.p.id)]=1;});
src.mgrs.forEach(function(x){live['mgr:'+str(x.m.id)]=1;});
arr(RB.keptOf(storage).c).forEach(function(e,i){
if(!isObj(e))return;
var gone={at:num(e.at,0)||null,why:str(e.why)||'deleted',fold:int(e.fold)};
if(e.k==='pro'&&looksPro(e.p)&& !isObj(e.p.cheat)&& !live['pro:'+e.p.id])src.pros.push({slot:'k'+(i+1),p:e.p,gone:gone});
else if(e.k==='mgr'&&looksMgr(e.m)&& !live['mgr:'+e.m.id])src.mgrs.push({slot:'k'+(i+1),m:e.m,gone:gone});
});
return src;
};


function newLine(){
return{m:0,won:0,drawn:0,potm:0,ct:0,dr:0,ro:0,dh:0,
bat:{inns:0,no:0,runs:0,bf:0,hs:0,hsNo:false,c100:0,c50:0,ducks:0,fours:0,sixes:0},
bowl:{inns:0,balls:0,maidens:0,runs:0,wkts:0,bbW:0,bbR:null,w3:0,w5:0,w10:0}};
}
function mergeLine(into,L){
if(!isObj(L))return into;
into.m+=int(L.m);into.won+=int(L.won);into.drawn+=int(L.drawn);into.potm+=int(L.potm);
into.ct+=int(L.ct);into.dr+=int(L.dr);into.ro+=int(L.ro);into.dh+=int(L.dh);
if(L.st)into.st=(into.st||0)+int(L.st);
var a=into.bat,b=isObj(L.bat)?L.bat:{};
a.inns+=int(b.inns);a.no+=int(b.no);a.runs+=int(b.runs);a.bf+=int(b.bf);a.fours+=int(b.fours);a.sixes+=int(b.sixes);
a.c100+=int(b.c100);a.c50+=int(b.c50);a.ducks+=int(b.ducks);
if(int(b.inns)>0&&(int(b.hs)>a.hs||(int(b.hs)===a.hs&&b.hsNo&& !a.hsNo))){a.hs=int(b.hs);a.hsNo= !!b.hsNo;}
var x=into.bowl,y=isObj(L.bowl)?L.bowl:{};
x.inns+=int(y.inns);x.balls+=int(y.balls);x.runs+=int(y.runs);x.wkts+=int(y.wkts);x.maidens+=int(y.maidens);
x.w3+=int(y.w3);x.w5+=int(y.w5);x.w10+=int(y.w10);
if(typeof y.bbR==='number'&&int(y.inns)>0&&(x.bbR===null||int(y.bbW)>x.bbW||(int(y.bbW)===x.bbW&&y.bbR<x.bbR))){x.bbW=int(y.bbW);x.bbR=int(y.bbR);}
return into;
}
function splitRow(id,label,L){
var b=L.bat,w=L.bowl,outs=b.inns-b.no;
return{id:id,label:label,m:L.m,won:L.won,inns:b.inns,runs:b.runs,avg:fmt.avg(b.runs,outs),sr:fmt.sr(b.runs,b.bf),hs:b.inns?b.hs:null,hsNo: !!b.hsNo,
h50:b.c50,h100:b.c100,fours:b.fours,sixes:b.sixes,wkts:w.wkts,bAvg:fmt.bowlAvg(w.runs,w.wkts),econ:fmt.econ(w.runs,w.balls),
best:w.bbR===null|| !w.inns?null:{w:w.bbW,r:w.bbR},w5:w.w5,ct:L.ct,potm:L.potm};
}

function fmtId(f,l){return f==='TEST'&&l!=='international'?'FC':f;}
var FMT_LABEL={T10:'T10',T20:'T20',ODI:'ONE-DAY',FC:'FIRST-CLASS',TEST:'TEST'};
var FMT_ORDER=['T10','T20','ODI','FC','TEST'];
var LVL_LABEL={club:'CLUB',u19:'UNDER-19',domestic:'DOMESTIC',A:'A SIDE',franchise:'FRANCHISE',international:'INTERNATIONAL',national:'NATIONAL'};



function cmp(kind,a,b){
switch(kind){
case'hs':return(num(a.v)-num(b.v))||((a.no|0)-(b.no|0))||(num(b.b,1e9)-num(a.b,1e9));
case'bb':case'bm':return(num(a.w)-num(b.w))||(num(b.r,1e9)-num(a.r,1e9));
case'f50':case'f100':return num(b.b,1e9)-num(a.b,1e9);
case'six':case'sr':case'lg':return(num(a.v)-num(b.v))||(num(a.r)-num(b.r));
case'ct':return num(a.v)-num(b.v);
case'ec':return(num(b.v,1e9)-num(a.v,1e9))||(num(a.w)-num(b.w))||(num(a.bl)-num(b.bl));
case'ps':return(num(a.v)-num(b.v))||(num(b.b,1e9)-num(a.b,1e9))||((b.u|0)-(a.u|0));
}
return 0;
}
function offer(best,kind,e){
var c=best[kind];
if(!c){best[kind]=e;return;}
var d=cmp(kind,e,c);

if(d>0||(d===0&& !c.m&&e.m))best[kind]=e;
}
function cardOf(e,careerCards){
if(!e|| !e.m||e.old)return null;
return'm'+e.m;
}


var MS_LABEL={first50:'FIRST FIFTY',first100:'FIRST HUNDRED',first5w:'FIRST FIVE-FOR',firstwkt:'FIRST WICKET',firstpotm:'FIRST PLAYER OF THE MATCH',
test100:'FIRST TEST HUNDRED',test5w:'FIRST TEST FIVE-FOR'};
var MS_ORDER=['debut','cap','firstwkt','first50','first100','first5w','firstpotm','test100','test5w','title'];
function firstsOf(p,slot,name){
var out=[],book=isObj(p.book)?p.book:null,cards=book?arr(book.cards):[];
var firstDebut=null,hasCap={};
arr(p.milestones).forEach(function(m){
if(!isObj(m)||typeof m.id!=='string')return;
var id=m.id,kind=null,label=null;
if(id.indexOf('debut:')===0){kind='debut';label='DEBUT';}
else if(id.indexOf('cap:')===0){
kind='cap';label=id==='cap:Test'?'TEST CAP':id==='cap:ODI'?'ODI CAP':id==='cap:T20I'?'T20I CAP':'CAP';
if(hasCap[id])return;
hasCap[id]=true;
}else if(has(MS_LABEL,id)){kind=id;label=MS_LABEL[id];}
else return;
var n=int(m.match),card=n>0&&cards.indexOf('m'+n)>=0?'m'+n:null,dd=p.pstat&&p.pstat.ds&&isObj(p.pstat.ds[id])?p.pstat.ds[id]:null;
var e={id:id,kind:kind,label:label,text:str(m.text),season:int(m.season)||null,age:int(m.age)||null,match:n||null,card:card,slot:slot,career:name,
format:str(m.format)||null,level:str(m.level)||null,date:dd&&dd.d?str(dd.d):null};
if(kind==='debut'){if(!firstDebut||(e.season||0)<(firstDebut.season||0)||((e.season||0)===(firstDebut.season||0)&&(e.match||0)<(firstDebut.match||0)))firstDebut=e;}
out.push(e);
});

var t0=null;
arr(p.awards).forEach(function(a){if(isObj(a)&&a.kind==='team'&&(!t0||int(a.season)<int(t0.season)))t0=a;});
if(t0)out.push({id:'title',kind:'title',label:'FIRST TITLE',text:str(t0.name)+(t0.text?': '+str(t0.text):''),season:int(t0.season)||null,age:null,match:null,card:null,slot:slot,career:name});

out.sort(function(a,b){
var ka=MS_ORDER.indexOf(a.kind),kb=MS_ORDER.indexOf(b.kind);
return(ka-kb)||((a.season||0)-(b.season||0))||((a.match||0)-(b.match||0));
});
if(firstDebut)firstDebut.first=true;
return out;
}
function proAgg(list,o){
if(!list.length)return null;
var tot=newLine(),byFmt={},byLvl={},seasons=[],careers=[],best={},hats=0,haveBook=false,bookFrom=null;
var outHow={},notOuts=0,stand={n:0,s50:0,s100:0,runs:0,balls:0},haveStands=false;
var awardsAll=[],counts={team:0,event:0,tour:0,night:0,season:0,potm:0},caps={T20I:0,ODI:0,Test:0},capNums={};
var venues={},opps={},firsts=[],pids={},stumps=0,haveStat=false;
list.forEach(function(e){
var p=e.p,slot=e.slot,name=str(p.name),S=isObj(p.stats)?p.stats:{},lines=isObj(S.lines)?S.lines:{},mine=newLine();

var who=function(x){return isObj(x)&&x.who?str(x.who):name;};
pids[str(p.id)]=1;
arr(p.ids).forEach(function(id){pids[str(id)]=1;});
if(isObj(p.pstat)&&int(p.pstat.m)>0){haveStat=true;stumps+=int(p.pstat.fld&&p.pstat.fld.st);}
keys(lines).forEach(function(k){
var L=lines[k],fl=k.split('|'),f=fl[0],l=fl[1];
if(!isObj(L))return;
mergeLine(tot,L);mergeLine(mine,L);
mergeLine(byFmt[fmtId(f,l)]||(byFmt[fmtId(f,l)]=newLine()),L);
mergeLine(byLvl[l]||(byLvl[l]=newLine()),L);
var b=isObj(L.bat)?L.bat:{},w=isObj(L.bowl)?L.bowl:{};
if(int(b.inns)>0)offer(best,'hs',{v:int(b.hs),no:b.hsNo?1:0,f:f,l:l,c:name,slot:slot,old:1});
if(typeof w.bbR==='number'&&int(w.inns)>0)offer(best,'bb',{w:int(w.bbW),r:int(w.bbR),f:f,l:l,c:name,slot:slot,old:1});
});
var R=isObj(p.records)?p.records:{},tag={c:name,slot:slot};
if(isObj(R.hs)&&int(R.hs.runs)>0)offer(best,'hs',{v:int(R.hs.runs),no:R.hs.notOut?1:0,b:int(R.hs.balls)||undefined,o:str(R.hs.vs),s:int(R.hs.season),f:str(R.hs.format),l:str(R.hs.level),c:who(R.hs),slot:slot,old:1});
if(isObj(R.bbi)&&int(R.bbi.w)>0)offer(best,'bb',{w:int(R.bbi.w),r:int(R.bbi.r),o:str(R.bbi.vs),s:int(R.bbi.season),f:str(R.bbi.format),l:str(R.bbi.level),c:who(R.bbi),slot:slot,old:1});
if(isObj(R.fastest))keys(R.fastest).forEach(function(k){
var s=R.fastest[k],fl=k.split('|');
if(!isObj(s))return;
if(isObj(s.f50)&&int(s.f50.balls)>0)offer(best,'f50',{b:int(s.f50.balls),o:str(s.f50.vs),s:int(s.f50.season),f:fl[0],l:fl[1],c:who(s.f50),slot:slot,old:1});
if(isObj(s.f100)&&int(s.f100.balls)>0)offer(best,'f100',{b:int(s.f100.balls),o:str(s.f100.vs),s:int(s.f100.season),f:fl[0],l:fl[1],c:who(s.f100),slot:slot,old:1});
});
if(isObj(R.sixes)&&int(R.sixes.n)>0)offer(best,'six',{v:int(R.sixes.n),o:str(R.sixes.vs),s:int(R.sixes.season),c:who(R.sixes),slot:slot,old:1});

var B=isObj(p.book)?p.book:null;
if(B){
haveBook=true;
var from=int(B.from);
if(from>1&&(!bookFrom||int(B.fromSeason)>bookFrom))bookFrom=int(B.fromSeason)||1;
keys(B.bests).forEach(function(kind){
arr(B.bests[kind]).forEach(function(x){
if(!isObj(x))return;
var c={},q;
for(q in x)if(has(x,q))c[q]=x[q];
c.c=who(x);c.slot=slot;
offer(best,kind,c);
});
});
arr(B.ps).forEach(function(x){if(isObj(x)){var c={},q;for(q in x)if(has(x,q))c[q]=x[q];c.c=who(x);c.slot=slot;offer(best,'ps',c);}});
keys(B.cnt&&B.cnt.hat).forEach(function(f){hats+=int(B.cnt.hat[f]);});
keys(B.out).forEach(function(f){
keys(B.out[f]).forEach(function(how){if(how==='notout')notOuts+=int(B.out[f][how]);else outHow[how]=(outHow[how]||0)+int(B.out[f][how]);});
});
keys(B.pt).forEach(function(k){
var T=arr(B.pt[k]);
stand.n+=int(T[0]);stand.s50+=int(T[1]);stand.s100+=int(T[2]);stand.runs+=int(T[3]);stand.balls+=int(T[4]);haveStands=true;
});
}

var srows=[],sn=keys(S.seasons).map(Number).filter(function(x){return x>0;}).sort(function(a,b){return a-b;});
sn.forEach(function(n){
var L=newLine(),any=false;
keys(S.seasons[n]).forEach(function(k){if(isObj(S.seasons[n][k])){mergeLine(L,S.seasons[n][k]);any=true;}});
if(!any)return;
var h=null;
arr(p.history).forEach(function(x){if(isObj(x)&&int(x.season)===n)h=x;});
var row=splitRow(String(n),'SEASON '+n,L);
row.season=n;row.age=h&&h.age?int(h.age):(n===int(p.season)?int(p.age):null);
row.now=n===int(p.season)&& !p.retired&& !e.gone;
srows.push(row);
});
if(srows.length)seasons.push({career:name,slot:slot,rows:srows});


var cnt=isObj(p.cnt)?p.cnt:null;
if(cnt)keys(counts).forEach(function(k){counts[k]+=int(cnt[k]);});
arr(p.awards).forEach(function(a){
if(!isObj(a))return;
var k=str(a.kind);
if(has(counts,k)&& !cnt)counts[k]++;
awardsAll.push({kind:k,name:str(a.name),text:str(a.text),season:int(a.season)||null,tier:str(a.tier),shape:str(a.shape),career:who(a),slot:slot,trophy:str(a.trophy)||null});
});
var I=isObj(p.intl)&&isObj(p.intl.caps)?p.intl.caps:{};
keys(I).forEach(function(k){if(isObj(I[k])){if(has(caps,k))caps[k]+=int(I[k].matches);capNums[k]=Math.max(capNums[k]||0,int(I[k].number));}});
[['at',venues],['vs',opps]].forEach(function(pair){
var map=S[pair[0]];
keys(map).forEach(function(k){
var t=arr(map[k]),x=pair[1][k]||(pair[1][k]=[0,0,0,0,0,0]);
for(var i=0;i<6;i++)x[i]+=int(t[i]);
});
});
firsts=firsts.concat(firstsOf(p,slot,name));
var sc=firstsOfSeasonCount(p);
careers.push({slot:slot,id:str(p.id),name:name,nation:str(p.nation),role:str(p.role),season:int(p.season),age:int(p.age),matches:int(S.matches)||mine.m,
runs:mine.bat.runs,wkts:mine.bowl.wkts,retired: !!p.retired,seasons:sc,active:o.activeProSlot===slot,
gone: !!e.gone,fold:e.gone?int(e.gone.fold):0,keptAt:e.gone?e.gone.at:null});
});
var bat=tot.bat,bw=tot.bowl,outsAll=bat.inns-bat.no;
var how=keys(outHow).map(function(k){return{id:k,n:outHow[k]};}).sort(function(a,b){return b.n-a.n;});
var out={
careers:careers,matches:tot.m,won:tot.won,drawn:tot.drawn,potm:tot.potm,
winPct:fmt.pct(tot.won,tot.m),
batting:{
m:tot.m,inns:bat.inns,no:bat.no,runs:bat.runs,bf:bat.bf,avg:fmt.avg(bat.runs,outsAll),sr:fmt.sr(bat.runs,bat.bf),
hs:pickOut(best.hs,bat.inns>0),h50:bat.c50,h100:bat.c100,fours:bat.fours,sixes:bat.sixes,ducks:bat.ducks,
boundaryRuns:bat.fours*4+bat.sixes*6,
fast50:pickOut(best.f50),fast100:pickOut(best.f100),mostSixes:pickOut(best.six),
longest:pickOut(best.lg),bestSr:pickOut(best.sr),bestStand:pickOut(best.ps),
stands:haveStands?stand:null,how:how,notOuts:haveBook?notOuts:null,
since:bookFrom
},
bowling:{
inns:bw.inns,balls:bw.balls,maidens:bw.maidens,runs:bw.runs,wkts:bw.wkts,avg:fmt.bowlAvg(bw.runs,bw.wkts),econ:fmt.econ(bw.runs,bw.balls),
sr:fmt.bowlSr(bw.balls,bw.wkts),best:pickOut(best.bb,bw.inns>0),w3:bw.w3,w5:bw.w5,w10:bw.w10,
hats:haveBook?hats:null,bestEcon:pickOut(best.ec),bestMatch:pickOut(best.bm),since:bookFrom
},
fielding:{catches:tot.ct,drops:tot.dr,chances:tot.ct+tot.dr,catchPct:fmt.pct(tot.ct,tot.ct+tot.dr),runOuts:tot.ro,directHits:tot.dh,
stumpings:haveStat||tot.st?Math.max(stumps,tot.st||0):null,mostCatches:pickOut(best.ct)},
honours:{
potm:tot.potm,titles:counts.team,events:counts.event,tournaments:counts.tour,nights:counts.night,season:counts.season,
awards:awardsAll,caps:caps,capNumbers:capNums
},
splits:{format:[],level:[],seasons:seasons,venues:tally(venues),opponents:tally(opps)},
firsts:firsts
};
FMT_ORDER.forEach(function(f){if(byFmt[f]&&byFmt[f].m>0)out.splits.format.push(splitRow(f,FMT_LABEL[f],byFmt[f]));});
LVLS.forEach(function(l){if(byLvl[l]&&byLvl[l].m>0)out.splits.level.push(splitRow(l,LVL_LABEL[l],byLvl[l]));});

var hall=arr(o.hof).filter(function(h){return isObj(h);});
out.honours.hall=hall.map(function(h){
return{id:str(h.id),name:str(h.name),nation:str(h.nation),role:str(h.role),seasons:int(h.seasons),matches:int(h.matches),runs:int(h.runs),wkts:int(h.wkts),
caps:int(h.caps),tier:str(h.tier),score:int(h.score),inSlot: !!pids[str(h.id)],at:num(h.at,0)||null,
career:careerScoreOf(h)};
});

if(TC.CareerScore)out.honours.hall.sort(function(a,b){return(b.career?b.career.n: -1)-(a.career?a.career.n: -1)||num(a.at,0)-num(b.at,0);});
var away=out.honours.hall.filter(function(h){return!h.inSlot;});
out.honours.hallTotals=away.length?{n:away.length,matches:sum(away,'matches'),runs:sum(away,'runs'),wkts:sum(away,'wkts')}:null;
return out;
}
function careerScoreOf(h){
var CS=TC.CareerScore,sc=null;
if(!CS||typeof CS.fromHall!=='function')return null;
try{sc=CS.fromHall(h);}catch(e){sc=null;}
if(!sc)return null;
var cs=isObj(h.cs)?h.cs:{},y=arr(cs.y);
return{n:sc.n,tier:sc.tier.label,old: !!sc.old,dif:sc.dif||null,moment:str(cs.b)||null,years:y.length===2?int(y[0])+'\u2013'+int(y[1]):null};
}
function firstsOfSeasonCount(p){
var n=keys(p.stats&&p.stats.seasons).length;
return n;
}
function sum(list,k){var t=0;list.forEach(function(x){t+=num(x[k]);});return t;}

function pickOut(e,ok){
if(!e||ok===false)return null;
var o={career:e.c||null,slot:e.slot||null,card:cardOf(e),season:e.s?int(e.s):null,vs:e.o?str(e.o):null,format:e.f?str(e.f):null,level:e.l?str(e.l):null,match:e.m?int(e.m):null,old: !!e.old};
if(has(e,'v'))o.v=num(e.v);
if(has(e,'w'))o.w=int(e.w);
if(has(e,'r'))o.r=int(e.r);
if(has(e,'b')&&e.b!==undefined)o.balls=int(e.b);
if(has(e,'no'))o.notOut= !!e.no;
if(has(e,'p'))o.partner=str(e.p);
if(has(e,'u'))o.unbroken= !!e.u;
if(has(e,'bl'))o.bl=int(e.bl);
if(has(e,'md'))o.maidens=int(e.md);
if(has(e,'t')&&e.t)o.text=str(e.t);
return o;
}

function tally(map){
return keys(map).map(function(k){
var t=map[k],outs=t[1]-t[2];
return{name:k,m:t[0],inns:t[1],runs:t[3],avg:outs>0?r1(t[3]/outs):null,wkts:t[4],bAvg:t[4]>0?r1(t[5]/t[4]):null};
}).filter(function(x){return x.m>0;}).sort(function(a,b){return b.m-a.m||b.runs-a.runs||(a.name<b.name? -1:1);});
}


function sideKind(ref){
var r=str(ref);
return r.indexOf('club:')===0?'club':r.indexOf('dom:')===0?'domestic':r.indexOf('tpl:')===0?'franchise':r.indexOf('nat:')===0?'national':'domestic';
}
function mgrAgg(list,o){
if(!list.length)return null;
var rec={m:0,w:0,l:0,d:0,t:0},careers=[],seasons=0,sides={},titles=[],best={},tally={runs:0,wkts:0,h100:0,h50:0,sixes:0,w5:0};
var byFmt={},byLvl={},developed={n:0,firstTeam:0,internationals:0},ups=0,derby=0,stays=0,miles=[],firsts=[],streak=0,sacked=0,resigned=0,hofs=[],seasonRows=[];
var tn=typeof o.teamName==='function'?o.teamName:function(r){return str(r);};
list.forEach(function(e){
var m=e.m,slot=e.slot,name=str(m.name),R=isObj(m.record)?m.record:{},L=isObj(m.legacy)?m.legacy:{},B=isObj(m.book)?m.book:{};
['m','w','l','d','t'].forEach(function(k){rec[k]+=int(R[k]);});
var done=arr(L.seasons).length;
seasons+=done;
done+=int(m.xs);
seasons+=int(m.xs);
var mine={slot:slot,id:str(m.id),name:name,nation:str(m.nation),season:int(m.season),seasons:done,m:int(R.m),w:int(R.w),l:int(R.l),d:int(R.d),t:int(R.t),
jobs:arr(m.posts).map(function(p){return isObj(p)?str(p.name):'';}).filter(Boolean),active:o.activeMgrSlot===slot,
gone: !!e.gone,fold:e.gone?int(e.gone.fold):0};
careers.push(mine);
arr(m.trophies).forEach(function(t){
if(isObj(t))titles.push({season:int(t.season),name:str(t.name),team:str(t.teamName),kind:str(t.kind),comp:str(t.comp),career:t.who?str(t.who):name,slot:slot});
});
keys(L.sides).forEach(function(ref){
var s=L.sides[ref];
if(!isObj(s))return;
var k=sideKind(ref),x=byLvl[k]||(byLvl[k]={m:0,w:0,l:0,d:0,t:0});
['m','w','l','d','t'].forEach(function(q){x[q]+=int(s[q]);});
sides[ref]=true;
keys(s.bat).forEach(function(id){var t=arr(s.bat[id]);tally.runs+=int(t[0]);tally.sixes+=int(t[5]);tally.h100+=int(t[6]);tally.h50+=int(t[7]);});
keys(s.bowl).forEach(function(id){var t=arr(s.bowl[id]);tally.wkts+=int(t[0]);tally.w5+=int(t[5]);});
ups+=int(s.ups);
});
ups=Math.max(ups,0);
var D=isObj(m.dyn)&&isObj(m.dyn.products)?m.dyn.products:{};
keys(D).forEach(function(id){var d=D[id];if(isObj(d)){developed.n++;if(d.debut)developed.firstTeam++;if(d.cap)developed.internationals++;}});
if(isObj(m.dev)){developed.n+=int(m.dev.n);developed.firstTeam+=int(m.dev.firstTeam);developed.internationals+=int(m.dev.internationals);}
derby+=int(L.dbw);stays+=int(L.stays);
arr(m.history).forEach(function(h){if(isObj(h)){if(h.kind==='sacked')sacked++;else if(h.kind==='resigned')resigned++;}});
arr(L.milestones).forEach(function(q){if(isObj(q))miles.push({season:int(q.s),text:str(q.t),kind:str(q.k),career:name,slot:slot});});

arr(L.seasons).forEach(function(q){
if(!isObj(q))return;
var res=arr(q.res),jobs=arr(q.jobs).filter(isObj);
seasonRows.push({season:int(q.s),career:name,slot:slot,m:res.length?int(res[0]):null,w:res.length?int(res[1]):null,l:res.length?int(res[2]):null,
d:res.length?int(res[3]):null,t:res.length?int(res[4]):null,
jobs:jobs.map(function(j){return{team:str(j.team),verdict:str(j.verdict),finish:str(arr(j.finishes)[0])};}),trophies:arr(q.trophies).map(str)});
});
if(isObj(L.hof))hofs.push({season:int(L.hof.s),career:name,slot:slot});

var BS=isObj(B.sides)?B.sides:{};
keys(BS).forEach(function(ref){
var S=BS[ref];
if(!isObj(S))return;
var kind=sideKind(ref);
keys(S.c).forEach(function(f){
var c=arr(S.c[f]),id=f==='TEST'?(kind==='national'?'TEST':'FC'):f,x=byFmt[id]||(byFmt[id]={m:0,w:0,l:0,d:0,t:0});
x.m+=int(c[0]);x.w+=int(c[1]);x.l+=int(c[2]);x.d+=int(c[3]);x.t+=int(c[4]);
});
keys(S.f).forEach(function(f){
var F=S.f[f];
keys(F).forEach(function(k){
arr(F[k]).forEach(function(en){
if(!Array.isArray(en))return;
var c={v:num(en[0]),n:int(en[1]),s:int(en[2]),oref:str(en[3]),cid:str(en[4]),ko:en[5]||null,f:f,ref:ref,c:name,slot:slot,e:en};

if(k==='hi'||k==='winR'||k==='winW'||k==='lossR'||k==='hs'||k==='bb')mgrOffer(best,k,c);
else if(k==='lo'){var cur=best.lo;if(!cur||c.v<cur.v)best.lo=c;}
});
});
});
});
if(isObj(B.run)||Array.isArray(B.run))streak=Math.max(streak,int(arr(B.run)[3]));
firsts=firsts.concat(mgrFirsts(m,slot,name));
});
var played=rec.m,winPts=rec.w+0.5*(rec.d+rec.t);
function view(c,kind){
if(!c)return null;
var en=c.e,o2={card:'m'+c.n,match:c.n,season:c.s,vs:c.oref?tn(c.oref):null,team:tn(c.ref),format:c.f,career:c.c,slot:c.slot,side:c.ref};
if(kind==='hi'||kind==='lo'){o2.runs=Math.floor(c.v);o2.text=str(en[6]);}
else if(kind==='hs'){o2.name=str(en[7]);o2.runs=int(en[8]);o2.balls=int(en[9]);o2.notOut= !!en[10];}
else if(kind==='bb'){o2.name=str(en[7]);o2.w=int(en[8]);o2.r=int(en[9]);o2.balls=int(en[10]);}
else if(kind==='winR'||kind==='lossR'){o2.runs=c.v%1000;o2.innings=c.v>=1000;o2.text=str(en[6]);}
else if(kind==='winW'){o2.wkts=Math.floor(c.v/1000);o2.balls=c.v%1000;o2.text=str(en[6]);}
return o2;
}
function fmtRows(map,labels,order){
return order.filter(function(k){return map[k]&&map[k].m>0;}).map(function(k){
var x=map[k];
return{id:k,label:labels[k]||k.toUpperCase(),m:x.m,w:x.w,l:x.l,d:x.d,t:x.t,winPct:x.m?r1((x.w+0.5*(x.d+x.t))*100/x.m):null};
});
}
titles.sort(function(a,b){return b.season-a.season;});
return{
careers:careers,m:rec.m,w:rec.w,l:rec.l,d:rec.d,t:rec.t,winPct:played?r1(winPts*100/played):null,
seasons:seasons,sides:keys(sides).length,titles:titles,
records:{highest:view(best.hi,'hi'),lowest:view(best.lo,'lo'),bestBat:view(best.hs,'hs'),bestBowl:view(best.bb,'bb'),
bigWinRuns:view(best.winR,'winR'),bigWinWkts:view(best.winW,'winW'),bigLoss:view(best.lossR,'lossR'),winStreak:streak||null},
tally:tally,byFormat:fmtRows(byFmt,{T10:'T10',T20:'T20',ODI:'ONE-DAY',FC:'FIRST-CLASS',TEST:'TEST'},FMT_ORDER),
byLevel:fmtRows(byLvl,LVL_LABEL,['club','u19','domestic','franchise','national']),
developed:developed,ups:ups,derbyWins:derby,stays:stays,sacked:sacked,resigned:resigned,milestones:miles,hall:hofs,firsts:firsts,
bySeason:seasonRows.sort(function(a,b){return(a.slot-b.slot)||(b.season-a.season);})
};
}

function mgrOffer(best,k,c){
var cur=best[k];
if(!cur||c.v>cur.v||(c.v===cur.v&&c.n<cur.n))best[k]=c;
}
function mgrFirsts(m,slot,name){
var out=[],t0=null;
arr(m.trophies).forEach(function(t){if(isObj(t)&&(!t0||int(t.season)<int(t0.season)))t0=t;});
if(t0)out.push({id:'trophy',label:'FIRST TROPHY',text:str(t0.name)+(t0.teamName?' with '+str(t0.teamName):''),season:int(t0.season),career:name,slot:slot});
var L=isObj(m.legacy)?m.legacy:{};
if(isObj(L.hof))out.push({id:'hof',label:'THE HALL OF FAME',text:'Inducted into the Manager Hall of Fame.',season:int(L.hof.s),career:name,slot:slot});

var j0=arr(L.seasons)[0];
if(isObj(j0)&&arr(j0.jobs)[0])out.unshift({id:'job',label:'FIRST JOB',text:str(j0.jobs[0].team),season:int(j0.s),career:name,slot:slot});
return out;
}


function quickAgg(src,o){
var R=isObj(src.records)?src.records:null,M=isObj(src.modes)?src.modes:null,S=isObj(src.scenarios)?src.scenarios:null;
if(!R&& !M&& !S)return null;
var out={records:null,party:null,scenarios:null,daily:null};
if(R){



var played=int(R.bestScore)>0||int(R.chasesWon)>0||int(R.mostSixes)>0;
out.records={bestScore:int(R.bestScore)||null,mostSixes:played?int(R.mostSixes):null,chasesWon:played?int(R.chasesWon):null,fastest50:int(R.fastest50)||null,fastest100:int(R.fastest100)||null};
}
if(M){
var sm=isObj(M.smash)?M.smash:{},so=isObj(M.superover)?M.superover:{},lo=isObj(M.lastover)?M.lastover:{},bo=isObj(M.bowlout)?M.bowlout:{},
cup=isObj(M.cup)?M.cup:{},nets=isObj(M.nets)?M.nets:{},pnp=isObj(M.pnp)?M.pnp:{};
var topSmash=null;
keys(sm.best).forEach(function(k){var b=sm.best[k];if(isObj(b)&&(!topSmash||int(b.score)>topSmash.score))topSmash={score:int(b.score),medal:str(b.medal),key:k,at:str(b.at)};});
var board=arr(sm.board).filter(isObj),longest=board.length?board.reduce(function(a,b){return num(b.d)>num(a.d)?b:a;}):null;
var topLevel=0,topStars=0;
keys(lo.best).forEach(function(d){var b=lo.best[d];if(isObj(b)&&int(b.level)>topLevel){topLevel=int(b.level);topStars=int(b.stars);}});
var drills=0,drillStars=0,drillsAll=0;
keys(nets.drills).forEach(function(d){var b=nets.drills[d];if(isObj(b)){drillsAll++;if(int(b.stars)>0)drills++;drillStars+=int(b.stars);}});
var wins=arr(pnp.wins).map(int);
out.party={
smash:{played:int(sm.played),sixes:int(sm.sixes),gold:int(sm.medals&&sm.medals.gold),silver:int(sm.medals&&sm.medals.silver),bronze:int(sm.medals&&sm.medals.bronze),best:topSmash,longest:longest?int(longest.d):null},
superOver:{played:int(so.played),won:int(so.won),tied:int(so.tied)},
lastOver:{played:int(lo.played),won:int(lo.won),stars:int(lo.stars),level:topLevel||null,levelStars:topLevel?topStars:null},
bowlOut:{played:int(bo.played),won:int(bo.won),hits:int(bo.hits),balls:int(bo.balls),accuracy:fmt.pct(int(bo.hits),int(bo.balls))},
cup:{played:int(cup.played),titles:int(cup.titles),history:arr(cup.history).filter(isObj).map(function(h){return{name:str(h.name),format:str(h.format),nation:str(h.nation),finish:str(h.finish),won:int(h.won),lost:int(h.lost),at:str(h.at)};})},
nets:{sessions:int(nets.sessions),balls:int(nets.balls),drills:drills,drillStars:drillStars},
pnp:{played:int(pnp.played),wins:wins}
};
out.party.played=out.party.smash.played+out.party.superOver.played+out.party.lastOver.played+out.party.bowlOut.played+out.party.cup.played+out.party.pnp.played;
}
if(S){
var bestIds=keys(S.best),stars=0,three=0,solved=0;
bestIds.forEach(function(id){var b=S.best[id];if(isObj(b)){var s=int(b.stars);stars+=s;if(s>=3)three++;if(s>0)solved++;}});
out.scenarios={played:int(S.played),done:int(S.done),solved:solved,threeStar:three,stars:stars,tried:bestIds.length};
var D=isObj(S.daily)?S.daily:null;
if(D){
var days=keys(D.days).map(function(k){var e=D.days[k];return isObj(e)?{day: +k,s:int(e.s),r:int(e.r),sc:int(e.sc),n:int(e.n),l:str(e.l),w:str(e.w)}:null;}).filter(Boolean);
var topDay=null,won=0,tries=0,three2=0;
days.forEach(function(d){if(d.s>0)won++;if(d.s>=3)three2++;tries+=d.n;if(!topDay||d.sc>topDay.sc)topDay=d;});

var nd=new Date(num(o.now,Date.now())),today=Math.floor(Date.UTC(nd.getFullYear(),nd.getMonth(),nd.getDate())/DAY_MS);
var last=Math.round(num(D.last,-1)),run=int(D.run),grace=D.g===1||(D.lz!==1&&run>0&&nd.getTimezoneOffset()<0)?1:0;
out.daily={played:days.length,won:won,threeStar:three2,tries:tries,best:topDay&&topDay.sc>0?topDay:null,streak:last>=today-1-grace?run:0,longest:Math.max(int(D.top),run),window:30};
}
}
return out;
}
function tourAgg(t){
if(!isObj(t)|| !isObj(t.stats))return null;
var s=t.stats,matches=int(s.matches);
if(!matches&&int(t.level)<=1)return null;
var R=isObj(t.records)?t.records:{};
return{name:str(t.name),level:int(t.level)||1,matches:matches,wins:int(s.wins),runs:int(s.runs),sixes:int(s.sixes),fours:int(s.fours),balls:int(s.balls),
bestScore:int(R.highestScore)||int(s.bestScore)||null,mostSixes:int(R.mostSixes)||int(s.mostSixesInnings)||null,longestOnFire:int(R.longestOnFire)||null,
bestChase:int(R.bestChase)||null,trialBest:int(R.trialBest)||null,stars:int(s.starsEarned),trialsCompleted:int(s.trialsCompleted),trialStreak:int(s.trialStreakBest)};
}



function ledgerAgg(L){
var PS=TC.ProStats;
if(!isObj(L)|| !isObj(L.t)|| !PS||typeof PS.model!=='function')return null;
var m=null;
try{m=PS.model(L.t,{shots:8,foes:6});}catch(e){m=null;}
if(!m)return null;
m.careers=int(L.careers);m.at=num(L.at,0)||null;m.sinceAt=num(L.since,0)||null;
return m;
}


var DIFFS=['rookie','easy','normal','hard'];
RB.DIFFS=DIFFS;



function diffAgg(src){
var out={},L=src.ledger,Q=src.qstats,M=isObj(src.modes)?src.modes:{},PS=TC.ProStats;
var sm=isObj(M.smash)&&isObj(M.smash.best)?M.smash.best:{},lo=isObj(M.lastover)&&isObj(M.lastover.best)?M.lastover.best:{};
DIFFS.forEach(function(k){
var pro=null;
if(isObj(L)&&isObj(L.d)&&isObj(L.d[k])&&PS&&typeof PS.model==='function'){
try{pro=PS.model(L.d[k],{shots:8,foes:6});}catch(e){pro=null;}
if(pro&& !pro.m)pro=null;
if(pro)pro.sinceAt=isObj(L.ds)?num(L.ds[k],0)||null:null;
}
var q=null,x=isObj(Q)&&isObj(Q.d)&&isObj(Q.d[k])?Q.d[k]:null;
if(x&&int(x.m)>0){
q={m:int(x.m),won:int(x.won),runs:int(x.runs),balls:int(x.balls),sixes:int(x.sixes),fours:int(x.fours),sr:fmt.sr(int(x.runs),int(x.balls)),
top:isObj(x.top)?{r:int(x.top.r),w:int(x.top.w)}:null,hs:isObj(x.hs)?{r:int(x.hs.r),notOut: !!x.hs.no,balls:int(x.hs.b)||null}:null,
six:int(x.six)||null,ov:int(x.ov)||null,sm:int(x.sm)||null,sinceAt:isObj(Q.ds)?num(Q.ds[k],0)||null:null};
}
var smash=[];
['balls','timed','outs'].forEach(function(kind){var b=sm[kind+':'+k];if(isObj(b)&&int(b.score)>0)smash.push({kind:kind,score:int(b.score),medal:str(b.medal)||null});});
var last=isObj(lo[k])&&int(lo[k].level)>0?{level:int(lo[k].level),stars:int(lo[k].stars)}:null;
out[k]={pro:pro,quick:q,smash:smash,lastOver:last,any: !!(pro||q||smash.length||last)};
});
return out;
}





var KEPT_TUNE=RB.KEPT_TUNE={full:20000,fresh:8,max:40,total:360000};
var FOLD_NAME='EARLIER CAREERS',AWARD_KINDS=['team','night','event','tour','season'];
function clone(o){try{return JSON.parse(JSON.stringify(o));}catch(e){return null;}}
function pick(o,ks){
var out={};
if(!isObj(o))return out;
ks.forEach(function(k){if(has(o,k)&&o[k]!==undefined&&o[k]!==null&&o[k]!=='')out[k]=o[k];});
return out;
}

function strip(L){
var out={},k,v;
for(k in L){
if(!has(L,k))continue;
v=L[k];
if(isObj(v)){v=strip(v);if(!keys(v).length)continue;}
else if(k==='bbR'){if(typeof v!=='number')continue;}
else if(v===0||v===false||v===null||v===undefined||v==='')continue;
out[k]=v;
}
return out;
}
function bestOf(kind,list){var b=null;arr(list).forEach(function(x){if(isObj(x)&&(!b||cmp(kind,x,b)>0))b=x;});return b;}
function topMap(map,n){
var ks=keys(map).filter(function(k){return Array.isArray(map[k]);}).sort(function(a,b){return int(map[b][0])-int(map[a][0])||(a<b? -1:1);});
var out={};
ks.slice(0,n).forEach(function(k){out[k]=map[k].map(int);});
return out;
}
function sumArr(a,b,n){var out=[];for(var i=0;i<n;i++)out.push(int(arr(a)[i])+int(arr(b)[i]));return out;}
function awardCounts(p){
if(isObj(p.cnt)){var c0={};AWARD_KINDS.forEach(function(k){if(int(p.cnt[k]))c0[k]=int(p.cnt[k]);});return c0;}
var c={};
arr(p.awards).forEach(function(a){if(isObj(a)&&AWARD_KINDS.indexOf(a.kind)>=0)c[a.kind]=(c[a.kind]||0)+1;});
return c;
}



RB.compactPro=function(p,stage){
if(!looksPro(p))return null;
stage=int(stage);
var S=p.stats,lean=stage>=2;
var out={kind:'pro',id:str(p.id),name:str(p.name),nation:str(p.nation),role:str(p.role),season:int(p.season),age:int(p.age),stats:{matches:int(S.matches),lines:{}}};
if(p.retired)out.retired=true;
if(p.g==='f')out.g='f';
if(typeof p.difficulty==='string')out.difficulty=p.difficulty;
if(isObj(p.custom))out.custom={v:1};
if(arr(p.ids).length)out.ids=arr(p.ids).map(str);
keys(S.lines).forEach(function(k){if(isObj(S.lines[k]))out.stats.lines[k]=strip(S.lines[k]);});
if(!lean){
var se={};
keys(S.seasons).forEach(function(n){
var L=newLine(),any=false;
keys(S.seasons[n]).forEach(function(k){if(isObj(S.seasons[n][k])){mergeLine(L,S.seasons[n][k]);any=true;}});
if(any)se[n]={all:strip(L)};
});
if(keys(se).length)out.stats.seasons=se;
var cut=stage?12:1e9;
if(keys(S.at).length)out.stats.at=topMap(S.at,cut);
if(keys(S.vs).length)out.stats.vs=topMap(S.vs,cut);
var hi=arr(p.history).filter(function(x){return isObj(x)&&int(x.season)>0;}).map(function(x){return{season:int(x.season),age:int(x.age)};});
if(hi.length)out.history=hi;
}

var R=isObj(p.records)?p.records:{},rec={},RK=['runs','notOut','balls','vs','season','format','level','w','r','n','who'],fast={};
['hs','bbi','sixes'].forEach(function(k){if(isObj(R[k]))rec[k]=pick(R[k],RK);});
keys(R.fastest).forEach(function(k){
var s=R.fastest[k];
if(!isObj(s))return;
['f50','f100'].forEach(function(q){if(isObj(s[q])&&int(s[q].balls)>0&&(!fast[q]||int(s[q].balls)<int(fast[q].e.balls)))fast[q]={k:k,e:s[q]};});
});
if(fast.f50||fast.f100){
rec.fastest={};
['f50','f100'].forEach(function(q){if(fast[q])(rec.fastest[fast[q].k]=rec.fastest[fast[q].k]||{})[q]=pick(fast[q].e,['balls','vs','season','who']);});
}
if(keys(rec).length)out.records=rec;

var B=isObj(p.book)?p.book:null;
if(B){
var bk={bests:{}};
if(int(B.from))bk.from=int(B.from);
if(int(B.fromSeason))bk.fromSeason=int(B.fromSeason);
keys(B.bests).forEach(function(kind){var b=bestOf(kind,B.bests[kind]);if(b)bk.bests[kind]=[clone(b)];});
var ps=bestOf('ps',B.ps);
if(ps)bk.ps=[clone(ps)];
var hats=0;
keys(B.cnt&&B.cnt.hat).forEach(function(f){hats+=int(B.cnt.hat[f]);});
if(hats)bk.cnt={hat:{all:hats}};
if(keys(B.out).length)bk.out=clone(B.out);
if(keys(B.pt).length)bk.pt=clone(B.pt);
out.book=bk;
}
out.cnt=awardCounts(p);
var kinds=lean?['team','event','tour']:stage?['team','night','event','tour']:AWARD_KINDS;
var aw=arr(p.awards).filter(function(a){return isObj(a)&&kinds.indexOf(a.kind)>=0;}).map(function(a){
return pick(a,a.kind==='team'?['kind','name','text','season','tier','shape','trophy','who']:['kind','name','season','tier','shape','trophy','who']);
});
if(aw.length)out.awards=aw;
var I=isObj(p.intl)&&isObj(p.intl.caps)?p.intl.caps:null,caps={};
keys(I).forEach(function(k){if(isObj(I[k]))caps[k]={matches:int(I[k].matches),number:int(I[k].number)};});
if(keys(caps).length)out.intl={caps:caps};
var ms=arr(p.milestones).filter(function(m){return isObj(m)&&typeof m.id==='string'&&(has(MS_LABEL,m.id)||(!lean&&(m.id.indexOf('debut:')===0||m.id.indexOf('cap:')===0)));})
.map(function(m){return pick(m,['id','text','season','age','match','format','level']);});
if(ms.length)out.milestones=ms;
var PS=isObj(p.pstat)?p.pstat:null;
if(PS&&int(PS.m)>0){
out.pstat={m:int(PS.m)};
if(isObj(PS.fld)&&int(PS.fld.st))out.pstat.fld={st:int(PS.fld.st)};
if(!lean&&isObj(PS.ds)){
var ds={};
ms.forEach(function(m){var d=PS.ds[m.id];if(isObj(d)&&d.d)ds[m.id]={d:str(d.d)};});
if(keys(ds).length)out.pstat.ds=ds;
}
}
if(isObj(p.odd))out.odd=clone(p.odd);
return out;
};

function mgrBestOf(k,list){
var b=null;
arr(list).forEach(function(en){
if(!Array.isArray(en))return;
if(!b||(k==='lo'?num(en[0])<num(b[0]):(num(en[0])>num(b[0])||(num(en[0])===num(b[0])&&int(en[1])<int(b[1])))))b=en;
});
return b;
}


RB.compactMgr=function(m,stage){
if(!looksMgr(m))return null;
stage=int(stage);
var lean=stage>=2,L=isObj(m.legacy)?m.legacy:{},B=isObj(m.book)?m.book:{};
var out={kind:'manager',id:str(m.id),name:str(m.name),nation:str(m.nation),season:int(m.season),posts:[],
record:pick(m.record,['m','w','l','d','t']),legacy:{sides:{},seasons:[]},book:{sides:{}}};
if(m.g==='f')out.g='f';
if(int(m.xs))out.xs=int(m.xs);
if(arr(m.ids).length)out.ids=arr(m.ids).map(str);
var tr=arr(m.trophies).filter(isObj).map(function(t){return pick(t,['season','name','teamName','kind','comp','who']);});
if(tr.length)out.trophies=tr;
keys(L.sides).forEach(function(ref){
var s=L.sides[ref];
if(!isObj(s))return;
var x=pick(s,['m','w','l','d','t','ups']),bat=[0,0,0,0,0,0,0,0],bowl=[0,0,0,0,0,0];
keys(s.bat).forEach(function(id){var t=arr(s.bat[id]);bat[0]+=int(t[0]);bat[5]+=int(t[5]);bat[6]+=int(t[6]);bat[7]+=int(t[7]);});
keys(s.bowl).forEach(function(id){var t=arr(s.bowl[id]);bowl[0]+=int(t[0]);bowl[5]+=int(t[5]);});
x.bat={_:bat};x.bowl={_:bowl};
out.legacy.sides[ref]=x;
});
if(int(L.dbw))out.legacy.dbw=int(L.dbw);
if(int(L.stays))out.legacy.stays=int(L.stays);
if(isObj(L.hof))out.legacy.hof={s:int(L.hof.s)};
arr(L.seasons).forEach(function(q,i){
if(!isObj(q))return;
var r={s:int(q.s)},jobs=arr(q.jobs).filter(isObj);
if(arr(q.res).length)r.res=arr(q.res).slice(0,5).map(int);
if(arr(q.trophies).length)r.trophies=arr(q.trophies).map(str);
if(jobs.length&&(!lean||i===0)){
r.jobs=(lean?jobs.slice(0,1):jobs).map(function(j){var o={team:str(j.team)};if(j.verdict)o.verdict=str(j.verdict);if(arr(j.finishes).length)o.finishes=[str(j.finishes[0])];return o;});
}
out.legacy.seasons.push(r);
});
if(!lean){var ml=arr(L.milestones).filter(isObj).map(function(q){return pick(q,['s','t','k']);});if(ml.length)out.legacy.milestones=ml;}
var BS=isObj(B.sides)?B.sides:{};
keys(BS).forEach(function(ref){
var S=BS[ref];
if(!isObj(S))return;
var x={};
if(isObj(S.c))x.c=clone(S.c);
if(isObj(S.f)){
x.f={};
keys(S.f).forEach(function(f){var F=S.f[f],o={};keys(F).forEach(function(k){var b=mgrBestOf(k,F[k]);if(b)o[k]=[clone(b)];});if(keys(o).length)x.f[f]=o;});
}
out.book.sides[ref]=x;
});
var streak=int(arr(B.run)[3]);
if(streak)out.book.run=[0,0,0,streak];
var dev=isObj(m.dev)?{n:int(m.dev.n),firstTeam:int(m.dev.firstTeam),internationals:int(m.dev.internationals)}:{n:0,firstTeam:0,internationals:0};
var D=isObj(m.dyn)&&isObj(m.dyn.products)?m.dyn.products:{};
keys(D).forEach(function(id){var d=D[id];if(isObj(d)){dev.n++;if(d.debut)dev.firstTeam++;if(d.cap)dev.internationals++;}});
if(dev.n)out.dev=dev;
var hist=arr(m.history).filter(function(h){return isObj(h)&&(h.kind==='sacked'||h.kind==='resigned');}).map(function(h){return{kind:h.kind};});
if(hist.length)out.history=hist;
return out;
};
function kindOf(v){return looksPro(v)?'pro':looksMgr(v)?'mgr':null;}
function kd(kind){return kind==='pro'?'p':'m';}

function played(kind,v){
if(kind==='mgr')return int(v.record&&v.record.m)>0||arr(v.trophies).length>0;
if(int(v.stats.matches)>0)return true;
return keys(v.stats.lines).some(function(k){return isObj(v.stats.lines[k])&&int(v.stats.lines[k].m)>0;});
}
function entryOf(kind,v,why,now){
var e={k:kind,id:str(v.id),at:now,why:why||'deleted'},c=null;
for(var st=0;st<=2;st++){
c=kind==='pro'?RB.compactPro(v,st):RB.compactMgr(v,st);
if(st===2||JSON.stringify(c).length<=KEPT_TUNE.full)break;
}
e[kd(kind)]=c;
if(st===2)e.lean=1;
return e;
}
function folded(K,kind){var F=null;arr(K.c).forEach(function(e){if(isObj(e)&&e.k===kind&&e.fold)F=e;});return F;}
function inFold(K,kind,id){var F=folded(K,kind);return!!F&&isObj(F[kd(kind)])&&arr(F[kd(kind)].ids).indexOf(id)>=0;}
function tagged(o,nm){var c=clone(o);if(isObj(c)&& !c.who)c.who=nm;return c;}
function foldPro(F,x){
x=RB.compactPro(x,2);
var nm=str(x.name),R=isObj(x.records)?x.records:{},FR=F.records||(F.records={});
F.ids=arr(F.ids).concat([x.id],arr(x.ids));
F.season=Math.max(int(F.season),int(x.season));
F.stats.matches+=int(x.stats.matches);
keys(x.stats.lines).forEach(function(k){F.stats.lines[k]=strip(mergeLine(mergeLine(newLine(),F.stats.lines[k]),x.stats.lines[k]));});
var hsOf=function(r){return{v:int(r.runs),no:r.notOut?1:0,b:int(r.balls)||undefined};};
if(isObj(R.hs)&&(!FR.hs||cmp('hs',hsOf(R.hs),hsOf(FR.hs))>0))FR.hs=tagged(R.hs,nm);
if(isObj(R.bbi)&&(!FR.bbi||cmp('bb',R.bbi,FR.bbi)>0))FR.bbi=tagged(R.bbi,nm);
if(isObj(R.sixes)&&(!FR.sixes||int(R.sixes.n)>int(FR.sixes.n)))FR.sixes=tagged(R.sixes,nm);
var fb={};
[[FR.fastest,''],[R.fastest,nm]].forEach(function(pair){
keys(pair[0]).forEach(function(k){
['f50','f100'].forEach(function(q){var e=isObj(pair[0][k])?pair[0][k][q]:null;if(isObj(e)&&int(e.balls)>0&&(!fb[q]||int(e.balls)<int(fb[q].e.balls)))fb[q]={k:k,e:pair[1]?tagged(e,pair[1]):e};});
});
});
if(fb.f50||fb.f100){FR.fastest={};['f50','f100'].forEach(function(q){if(fb[q])(FR.fastest[fb[q].k]=FR.fastest[fb[q].k]||{})[q]=fb[q].e;});}
var XB=x.book;
if(isObj(XB)){
var FB=F.book||(F.book={bests:{}});
keys(XB.bests).forEach(function(kind){var b=arr(XB.bests[kind])[0],cur=arr(FB.bests[kind])[0];if(isObj(b)&&(!isObj(cur)||cmp(kind,b,cur)>0))FB.bests[kind]=[tagged(b,nm)];});
var ps=arr(XB.ps)[0],cps=arr(FB.ps)[0];
if(isObj(ps)&&(!isObj(cps)||cmp('ps',ps,cps)>0))FB.ps=[tagged(ps,nm)];
var h=int(XB.cnt&&XB.cnt.hat&&XB.cnt.hat.all);
if(h)FB.cnt={hat:{all:int(FB.cnt&&FB.cnt.hat&&FB.cnt.hat.all)+h}};
keys(XB.out).forEach(function(f){var o=FB.out||(FB.out={});o[f]=o[f]||{};keys(XB.out[f]).forEach(function(how){o[f][how]=int(o[f][how])+int(XB.out[f][how]);});});
keys(XB.pt).forEach(function(k){var o=FB.pt||(FB.pt={});o[k]=sumArr(o[k],XB.pt[k],5);});
}
F.cnt=F.cnt||{};
keys(x.cnt).forEach(function(k){F.cnt[k]=int(F.cnt[k])+int(x.cnt[k]);});
var aw=arr(F.awards).concat(arr(x.awards).map(function(a){return tagged(a,nm);}));
if(aw.length)F.awards=aw.slice(-60);
var XI=x.intl&&x.intl.caps;
keys(XI).forEach(function(k){
var c=(F.intl||(F.intl={caps:{}})).caps,a=c[k]||(c[k]={matches:0,number:0});
a.matches+=int(XI[k].matches);a.number=Math.max(a.number,int(XI[k].number));
});
if(isObj(x.pstat)){
var P=F.pstat||(F.pstat={m:0}),st=int(x.pstat.fld&&x.pstat.fld.st);
P.m+=int(x.pstat.m);
if(st)P.fld={st:int(P.fld&&P.fld.st)+st};
}
var O=TC.Oddballs;
if(isObj(x.odd)&&O&&typeof O.merge==='function'){try{F.odd=O.merge([{odd:F.odd,name:FOLD_NAME},{odd:x.odd,name:nm}]);}catch(eO){}}
return F;
}
function foldMgr(F,x){
x=RB.compactMgr(x,2);
var nm=str(x.name),XL=x.legacy,FL=F.legacy;
F.ids=arr(F.ids).concat([x.id],arr(x.ids));
F.season=Math.max(int(F.season),int(x.season));
['m','w','l','d','t'].forEach(function(k){F.record[k]=int(F.record[k])+int(x.record[k]);});
F.xs=int(F.xs)+arr(XL.seasons).length+int(x.xs);
keys(XL.sides).forEach(function(ref){
var s=XL.sides[ref],f=FL.sides[ref]||(FL.sides[ref]={});
['m','w','l','d','t','ups'].forEach(function(k){f[k]=int(f[k])+int(s[k]);});
f.bat={_:sumArr(f.bat&&f.bat._,s.bat&&s.bat._,8)};f.bowl={_:sumArr(f.bowl&&f.bowl._,s.bowl&&s.bowl._,6)};
});
['dbw','stays'].forEach(function(k){if(int(XL[k]))FL[k]=int(FL[k])+int(XL[k]);});
var tr=arr(F.trophies).concat(arr(x.trophies).map(function(t){return tagged(t,nm);}));
if(tr.length)F.trophies=tr.slice(-60);
keys(x.book.sides).forEach(function(ref){
var S=x.book.sides[ref],T=F.book.sides[ref]||(F.book.sides[ref]={});
keys(S.c).forEach(function(f){var c=T.c||(T.c={});c[f]=sumArr(c[f],S.c[f],5);});
keys(S.f).forEach(function(f){
var o=(T.f||(T.f={}))[f]||(T.f[f]={});
keys(S.f[f]).forEach(function(k){var b=mgrBestOf(k,arr(o[k]).concat(arr(S.f[f][k])));if(b)o[k]=[b];});
});
});
var streak=Math.max(int(arr(F.book.run)[3]),int(arr(x.book.run)[3]));
if(streak)F.book.run=[0,0,0,streak];
if(isObj(x.dev)){var d=F.dev||(F.dev={n:0,firstTeam:0,internationals:0});d.n+=int(x.dev.n);d.firstTeam+=int(x.dev.firstTeam);d.internationals+=int(x.dev.internationals);}
var hist=arr(F.history).concat(arr(x.history));
if(hist.length)F.history=hist;
return F;
}
function foldInto(K,e){
var F=folded(K,e.k),k=kd(e.k);
if(!F){
F={k:e.k,id:'fold:'+e.k,at:e.at,why:'fold',fold:0};
F[k]=e.k==='pro'?{kind:'pro',id:'fold:pro',name:FOLD_NAME,nation:'',role:'',season:0,age:0,stats:{matches:0,lines:{}},ids:[]}
:{kind:'manager',id:'fold:mgr',name:FOLD_NAME,nation:'',season:0,posts:[],record:{},legacy:{sides:{},seasons:[]},book:{sides:{}},ids:[]};
K.c.unshift(F);
}
F[k]=e.k==='pro'?foldPro(F[k],e[k]):foldMgr(F[k],e[k]);
F.fold=int(F.fold)+1;
F.at=Math.min(num(F.at,e.at),num(e.at,F.at));
}

function tidy(K){
K.v=1;
K.c=arr(K.c).filter(function(e){return isObj(e)&&(e.k==='pro'||e.k==='mgr')&&typeof e.id==='string'&&isObj(e[kd(e.k)]);});
K.c.sort(function(a,b){return(a.fold?0:1)-(b.fold?0:1)||num(a.at,0)-num(b.at,0);});
var own=K.c.filter(function(e){return!e.fold;});
own.forEach(function(e,i){
if(e.lean||i>=own.length-KEPT_TUNE.fresh)return;
var c=e.k==='pro'?RB.compactPro(e.p,2):RB.compactMgr(e.m,2);
if(c){e[kd(e.k)]=c;e.lean=1;}
});
var guard=1000;
while(guard-- >0){
var n=0,old=null;
K.c.forEach(function(e){if(!e.fold){n++;if(!old)old=e;}});
if(!old||(n<=KEPT_TUNE.max&&JSON.stringify(K).length<=KEPT_TUNE.total))break;
K.c.splice(K.c.indexOf(old),1);
foldInto(K,old);
}
return K;
}

RB.keptOf=function(storage){var o=read(storage,KEYS.kept);return isObj(o)&&Array.isArray(o.c)?o:{v:1,c:[]};};


RB.keep=function(storage,v,why,now){
if(typeof v==='string')v=parse(v);
var kind=kindOf(v);
if(!kind||(kind==='pro'&&isObj(v.cheat))|| !played(kind,v))return false;
if(!storage||typeof storage.setItem!=='function')return false;
var K=RB.keptOf(storage),e=null;
try{e=entryOf(kind,v,why,num(now,Date.now()));}catch(err){return false;}
if(inFold(K,kind,e.id))return false;
K.c=K.c.filter(function(x){return!(isObj(x)&&x.k===kind&&x.id===e.id&& !x.fold);});
K.c.push(e);
tidy(K);
try{return storage.setItem(KEYS.kept,JSON.stringify(K))!==false;}catch(err2){return false;}
};

RB.mergeKept=function(a,b){
var A=isObj(a)?a:parse(a),Bk=isObj(b)?b:parse(b),out={v:1,c:[]},by={};
A=isObj(A)&&Array.isArray(A.c)?A:{v:1,c:[]};
Bk=isObj(Bk)&&Array.isArray(Bk.c)?Bk:{v:1,c:[]};
['pro','mgr'].forEach(function(kind){
var fa=folded(A,kind),fb=folded(Bk,kind),f= !fa?fb: !fb?fa:(int(fb.fold)>int(fa.fold)?fb:fa);
if(f)out.c.push(clone(f));
});
A.c.concat(Bk.c).forEach(function(e){
if(!isObj(e)||e.fold||(e.k!=='pro'&&e.k!=='mgr')||typeof e.id!=='string'||inFold(out,e.k,e.id))return;
var key=e.k+':'+e.id;
if(!by[key]||num(e.at,0)>num(by[key].at,0))by[key]=e;
});
keys(by).forEach(function(k){out.c.push(clone(by[k]));});
return tidy(out);
};


RB.beforeRestore=function(incoming,getItem,now){
if(!isObj(incoming)||typeof getItem!=='function')return false;
var t=num(now,Date.now()),K=RB.mergeKept(getItem(KEYS.kept),incoming[KEYS.kept]),coming={};
KEYS.pro.concat(KEYS.mgr).forEach(function(k){var v=parse(incoming[k]);if(isObj(v)&&typeof v.id==='string')coming[v.id]=1;});
KEYS.pro.concat(KEYS.mgr).forEach(function(k){
var v=parse(getItem(k)),kind=kindOf(v);
if(!kind||coming[v.id]||(kind==='pro'&&isObj(v.cheat))|| !played(kind,v)||inFold(K,kind,v.id))return;
var e=entryOf(kind,v,'restore',t);
K.c=K.c.filter(function(x){return!(isObj(x)&&x.k===kind&&x.id===e.id&& !x.fold);});
K.c.push(e);
});
tidy(K);
if(!K.c.length)return false;
incoming[KEYS.kept]=JSON.stringify(K);
return true;
};


RB.build=function(src,o){
o=o||{};
src=src||{};
var pros=arr(src.pros),mgrs=arr(src.mgrs);
var opt={now:o.now,teamName:o.teamName,hof:src.hof,activeProSlot:o.activeProSlot||0,activeMgrSlot:o.activeMgrSlot||0};
var pro=proAgg(pros,opt),mgr=mgrAgg(mgrs,opt),quick=quickAgg(src,opt),tour=tourAgg(src.tour);
var modes=quick&&quick.party?quick.party.played+quick.party.nets.sessions:0;
var ledger=ledgerAgg(src.ledger);
var empty= !(pro&&pro.matches>0)&& !(mgr&&mgr.m>0)&& !(tour)&& !(quick&&((quick.records&&(quick.records.bestScore||quick.records.chasesWon))||modes>0||(quick.scenarios&&quick.scenarios.played>0)||(quick.daily&&quick.daily.played>0)))&&
!(pro&&pro.honours.hall&&pro.honours.hall.length)&& !(ledger&&ledger.m>0);
return{v:1,empty:empty,counts:{pro:pros.length,mgr:mgrs.length,tour:tour?1:0,modes:modes>0?1:0,scenarios:quick&&quick.scenarios&&quick.scenarios.played>0?1:0},
pro:pro,mgr:mgr,quick:quick,tour:tour,ledger:ledger,diff:diffAgg(src),odd:oddAgg(src)};
};


function oddAgg(src){
var O=TC.Oddballs;
if(!O||typeof O.merge!=='function')return null;
var list=arr(src.pros).filter(function(x){return x&&isObj(x.p)&&isObj(x.p.odd);}).map(function(x){return{odd:x.p.odd,name:str(x.p.name),slot:x.slot};});
var multi=list.length>1,pro=list.length?O.proView({odd:O.merge(list)}):null;

if(pro&&multi)pro.forEach(function(g){g.rows.forEach(function(r){if(!r.none&&r.e&&r.e.who)r.who=str(r.e.who).toUpperCase();});});
var rec=src.records&&isObj(src.records.odd)?src.records:null,quick=rec?O.quickView(rec):null;
var set=function(gs){return!!gs&&gs.some(function(g){return g.rows.some(function(r){return!r.none;});});};
return{pro:pro,quick:quick,any:set(pro)||set(quick)};
}
RB.model=function(storage,o){return RB.build(RB.load(storage),o);};
RB.labels={format:FMT_LABEL,level:LVL_LABEL};
})(typeof window!=='undefined'?window:globalThis);
