
































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var VERSION=1;
var LIM={seasons:60,leaders:10};

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function arr(v){return Array.isArray(v)?v:[];}
function str(v){return v===null||v===undefined?'':String(v);}
function upper(s){return str(s).toUpperCase();}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function Pro(){return TC.Pro||null;}
function PD(){return TC.ProData||null;}
function Tr(){var T=TC.Tourney;return T&&typeof T.leaders==='function'?T:null;}
function Bk(){return TC.ProBook||null;}
function call(o,fn,args,def){
try{return o&&typeof o[fn]==='function'?o[fn].apply(o,args||[]):def;}catch(e){if(root.console)console.warn('[TC.ProNow] '+fn,e);return def;}
}
function worldOn(p){var W=TC.World;try{return!!(p&&W&&typeof W.isActive==='function'&&W.isActive(p.id));}catch(e){return false;}}
function nationOf(code){var D=PD();try{return D&&typeof D.nation==='function'?D.nation(code):null;}catch(e){return null;}}
function natName(code){var n=nationOf(code);return n?n.name:str(code);}
function teamInfo(p,ref){return call(Pro(),'teamInfo',[ref,p],null);}
function ordinal(n){var s=['TH','ST','ND','RD'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}


function tablesOf(p){return arr(call(Pro(),'tables',[p],[]));}

function current(p){
var list=tablesOf(p),t=null;
list.forEach(function(x){if(!t&&x.next)t=x;});
return t;
}

function worldName(id){
var W=TC.World;
try{if(W&&typeof W.isActive==='function'&&W.isActive()&&typeof W.player==='function'){var v=W.player(id);return v&&v.name?str(v.name):'';}}catch(e){}
return'';
}
function sameId(a,b){return a!==null&&a!==undefined&&b!==null&&b!==undefined&&String(a)===String(b);}

function leagueT(comp,format){
var L=isObj(comp.lg)?comp.lg:null,ag=L&&isObj(L.ag)?L.ag:null,pl=L?arr(L.pl):[];
if(!ag)return null;
var T={ps:{},format:format};
Object.keys(ag).forEach(function(k){
var y=pl[Number(k)],line=ag[k];
if(!Array.isArray(y)|| !Array.isArray(line))return;
line=line.slice();
line[1]=str(y[1])||worldName(y[0])||str(line[1]);
line[0]=typeof y[2]==='number'?y[2]:line[0];
T.ps[String(y[0])]=line;
});
return T;
}
function sideOfIndex(comp,i){var t=arr(comp.teams)[Number(i)];return typeof t==='string'?t:null;}
function shortOf(p,ref){
if(!ref)return'';
var m= /^(?:nat|natA|u19):([A-Z]{3})$/.exec(ref);
if(m){var n=nationOf(m[1]);return n?upper(n.short||n.code):m[1];}
var i=teamInfo(p,ref);
return i?upper(i.short||i.name):'';
}
function rowOf(p,x,side){
return{rank:x.rank,id:x.id,name:str(x.name),side:side,sideShort:shortOf(p,side),value:x.value,text:str(x.text),you: !!(p&&sameId(x.id,p.id))};
}

function youIn(p,T){
var R=Tr();
if(!R|| !T|| !p)return null;
var id=null;
Object.keys(T.ps).forEach(function(k){if(sameId(k,p.id))id=k;});
if(id===null)return null;
var v=R.lineView(id,T.ps[id]),rr=0,rw=0;
R.leaders(T,'runs',999).forEach(function(x){if(sameId(x.id,id))rr=x.rank;});
R.leaders(T,'wkts',999).forEach(function(x){if(sameId(x.id,id))rw=x.rank;});
return{runs:v.runs,wkts:v.wkts,inns:v.inns,avg:v.avg,rankRuns:rr,rankWkts:rw};
}
function leaders(p,key,n){
n=Math.max(1,Math.min(num(n,LIM.leaders),50));
var out={key:key,kind:null,runs:[],wkts:[],you:null,kept:false};
var comp=p&&p.cur&&isObj(p.cur.comps)?p.cur.comps[key]:null,R=Tr();
if(!isObj(comp)|| !R)return out;
var C=PD()&&PD().COMPETITIONS?PD().COMPETITIONS[comp.compId]||{}:{};
if(comp.type==='event'){
var T=isObj(comp.t)&&isObj(comp.t.ps)?comp.t:null;
out.kind='event';
if(!T)return out;
var natRef=function(code){return code?(comp.u19?'u19:':'nat:')+code:null;};
out.runs=R.leaders(T,'runs',n).map(function(x){return rowOf(p,x,natRef(x.code));});
out.wkts=R.leaders(T,'wkts',n).map(function(x){return rowOf(p,x,natRef(x.code));});
out.you=youIn(p,T);
return out;
}
if(comp.type!=='league')return out;
out.kind='league';
var LT=leagueT(comp,str(C.format));
if(LT){
out.runs=R.leaders(LT,'runs',n).map(function(x){return rowOf(p,x,sideOfIndex(comp,x.code));});
out.wkts=R.leaders(LT,'wkts',n).map(function(x){return rowOf(p,x,sideOfIndex(comp,x.code));});
out.you=youIn(p,LT);
return out;
}

var rec=isObj(comp.rec)?comp.rec:null,ld=rec&&isObj(rec.ld)?rec.ld:null,pp=rec?arr(rec.pp):[];
if(!ld)return out;
out.kept=true;
['runs','wkts'].forEach(function(k){
out[k]=arr(ld[k]).slice(0,n).map(function(r,i){
var who=pp[r[0]]||[];
return{rank:i+1,id:who[0],name:str(who[1]),side:str(who[2])||null,sideShort:shortOf(p,str(who[2])),value:r[1],text:str(r[2]),you: !!(p&&sameId(who[0],p.id))};
});
});
return out;
}
function mine(p,compId,season){
var s=call(Pro(),'stats',[p,{comp:compId,season:season===undefined?num(p&&p.season,1):season}],null);
if(!s)return{m:0,inns:0,runs:0,avg:null,wkts:0,bAvg:null,econ:null,hs:''};
var b=s.batting||{},w=s.bowling||{};
return{m:num(s.matches,0),inns:num(b.inns,0),runs:num(b.runs,0),avg:typeof b.avg==='number'?b.avg:null,wkts:num(w.wkts,0),
bAvg:typeof w.avg==='number'?w.avg:null,econ:typeof w.econ==='number'?w.econ:null,hs:str(b.hsText)};
}

function eventPlace(p,key){
var ev=call(Pro(),'event',[p,key],null),v=ev&&ev.view;
if(!v)return null;
var best=null;
arr(v.groups).forEach(function(g){
arr(g.rows).forEach(function(r){if(r.you&&g.known&&(!best||g.stage===(v.stage&&v.stage.id)))best={label:upper(g.label),pos:r.rank,of:arr(g.rows).length,started:arr(g.rows).some(function(x){return x.p>0;})};});
});
var out=best||{label:'',pos:0,of:0,started:false};
out.stage=v.stage?upper(v.stage.label):'';
out.done= !!v.done;
return out;
}
function now(p){
if(!p||p.retired|| !p.cur)return null;
var t=current(p);
if(!t)return null;
var out={key:t.key,compId:t.compId,name:str(t.name),short:t.compId==='fc'?'FIRST-CLASS':t.compId==='sch'?'SHIELD':upper(t.short||t.name),kind:t.kind,
level:t.level,pos:0,of:num(t.of,0),played:num(t.played,0),rounds:num(t.rounds,0),started:false,group:'',stage:''};
if(t.kind==='event'){
var ep=eventPlace(p,t.key);
if(ep){out.pos=ep.pos;out.of=ep.of;out.group=ep.label;out.stage=ep.stage;out.started=ep.started;}
}else{
out.started=arr(t.rows).some(function(r){return r.p>0;});
out.pos=out.started?num(t.pos,0):0;
if(t.kind==='group'&&t.group)out.group='GROUP '+t.group;
}
var L=leaders(p,t.key,3);
out.runs=L.runs[0]||null;
out.wkts=L.wkts[0]||null;
out.lead=L;
out.you=mine(p,t.compId);
return out;
}

function today(fm,pid){
var out={bat:null,bowl:null};
if(!fm|| !Array.isArray(fm.innings))return out;
var idOf=function(row){return row?(row.player?row.player.id:row.id):null;};
fm.innings.forEach(function(inn){
if(!inn)return;
arr(inn.batters).forEach(function(b){
if(!sameId(idOf(b),pid)|| !(num(b.balls,0)>0||b.out))return;
var x=out.bat||(out.bat={runs:0,balls:0,out:false,inns:0});
x.runs+=num(b.runs,0);x.balls+=num(b.balls,0);x.out= !!b.out;x.inns++;
});
arr(inn.bowlers).forEach(function(w){
if(!sameId(idOf(w),pid)|| !(num(w.balls,0)>0))return;
var y=out.bowl||(out.bowl={wkts:0,runs:0,balls:0});
y.wkts+=num(w.wickets,0);y.runs+=num(w.runs,0);y.balls+=num(w.balls,0);
});
});
return out;
}


var FMT_CAP=[['Test','TEST'],['ODI','ODI'],['T20I','T20I']];
function mean(a){if(!a.length)return 0;var s=0;a.forEach(function(v){s+=num(v,0);});return s/a.length;}
function selectors(p){
if(!p|| !isObj(p.intl))return null;
var I=p.intl,P=Pro(),T=P&&P.TUNE?P.TUNE.select:null,F=TC.ProForm,nat=nationOf(p.nation);
var out={stage:'pathway',standing:null,caps:[],keep:[],recent:arr(I.recent).slice(-12),watch:null,sel:null,
nation:{code:p.nation,name:nat?nat.name:str(p.nation)},drops:num(I.drops,0)};
FMT_CAP.forEach(function(f){var c=isObj(I.caps)?I.caps[f[0]]:null;if(isObj(c))out.caps.push({fmt:f[1],number:num(c.number,0),matches:num(c.matches,0),season:num(c.season,0)});});
var school= !!call(P&&P._pw,'schoolNow',[p],false),allOut= !!call(P&&P._pw,'intlAllRetired',[p],false);
out.watch=call(TC.ProPathway,'watch',[p],null);
var rv=call(TC.ProStories,'rivals',[p],null);
out.sel=rv&&isObj(rv.sel)?rv.sel:null;

out.board=rv&&isObj(rv.board)&&(rv.board.c||rv.board.t)?{c:rv.board.c||null,t:rv.board.t||null}:null;
var risk=call(F,'risk',[p],null);
if(p.retired){out.stage='retired';out.standing={id:'retired',word:'RETIRED',text:'The selectors have stopped ringing. The pension people have not.'};return out;}
if(school){out.stage='school';out.standing={id:'school',word:'AT SCHOOL',text:'The clubs pick schoolboys, not the national selectors. Score runs and take wickets: they all read the school results.'};return out;}
if(allOut){out.stage='retired';out.standing={id:'retired',word:'RETIRED FROM INTERNATIONALS',text:'You have retired from international cricket. The province and the franchises have the diary now.'};return out;}
if(I.status==='squad'){
out.stage='squad';
out.standing=risk&&risk.level==='risk'?{id:'risk',word:'AT RISK',text:risk.text}
:risk?{id:'watch',word:'UNDER WATCH',text:risk.text}
:{id:'safe',word:'SAFE',text:'In the '+out.nation.name+' squad, and the selectors are happy. Keep scoring and it stays that way.'};
if(T){
var rec=arr(I.recent),dm=num(T.dropMin,5),bar=(T.dropAvg&&T.dropAvg[p.role])||35,run=num(T.dropRun,12);
var lv=num(call(P,'dropBar',[p],bar+12),bar+12),form=Math.round(num(p.form,50)),cold=num(T.dropForm,40);
var lastN=rec.slice(-dm),lastL=rec.slice(-run);
out.keep.push({k:'form',label:'FORM',have:form,need:cold,ok:form>=cold+5,text:'Under '+cold+' is COLD: a cold run with poor scores costs the place.'});
if(lastN.length)out.keep.push({k:'last',label:'LAST '+lastN.length+' MATCH SCORES',have:Math.round(mean(lastN)),need:bar,ok:mean(lastN)>=bar+4,text:'The average of your match scores (0 to 100) in your last '+lastN.length+' internationals. Under '+bar+' and cold: dropped.'});
if(lastL.length>=6)out.keep.push({k:'long',label:'LAST '+lastL.length+' MATCH SCORES',have:Math.round(mean(lastL)),need:Math.round(lv),ok:mean(lastL)>=lv,text:'A long run under '+Math.round(lv)+' loses the place, hot or cold.'});
}
return out;
}
if(I.status==='dropped'){
out.stage='dropped';
out.standing={id:'dropped',word:'DROPPED',text:risk?risk.text:'Out of the national side. The selectors want runs and wickets in domestic cricket.'};
return out;
}
out.stage='pathway';
out.standing={id:'uncapped',word:'NOT YET CAPPED',text:out.watch&&out.watch.board?out.watch.board.line:'The national selectors look at everyone. Some of them closer than others.'};
return out;
}


var SERIES_FMT={t20i:'T20I',odi:'ODI',test:'TEST'};
var RK_FMT=['T20','ODI','TEST'];
function ranksNow(code){
var W=TC.World,out=[0,0,0];
RK_FMT.forEach(function(f,i){arr(call(W,'teamRankings',[f],[])).forEach(function(r){if(r.code===code)out[i]=num(r.rank,0);});});
return out;
}

function seriesNow(p){
var out=[],cur=p.cur,me='nat:'+p.nation;
if(!cur|| !isObj(cur.comps))return out;
Object.keys(cur.comps).forEach(function(k){
var c=cur.comps[k];
if(!isObj(c)||c.type!=='series'||c.aside||c.u19|| !SERIES_FMT[c.compId]|| !c.opp)return;
var res=arr(c.results);
if(!res.length)return;
var w=0,l=0,d=0;
res.forEach(function(r){var x=r&&r.winner;if(x===me)w++;else if(x==='draw'||x==='tie'|| !x)d++;else l++;});
out.push([String(c.key||k),c.compId,String(c.opp),c.home?1:0,w,l,d,num(c.games,res.length)]);
});
return out;
}
function nh(p){
if(!isObj(p.nh)|| !isObj(p.nh.s))p.nh={v:VERSION,s:{}};
return p.nh;
}
function sync(p){
if(!p|| !p.cur||p.retired|| !p.nation|| !num(p.season,0))return false;
var on=worldOn(p),s=String(num(p.cur.season,p.season)|0),x=seriesNow(p),r=on?ranksNow(p.nation):null;
var had=isObj(p.nh)&&isObj(p.nh.s)?p.nh.s[s]:null;
var e={x:x};
if(r&&(r[0]||r[1]||r[2]))e.r=r;
else if(had&&had.r)e.r=had.r;
if(had&&JSON.stringify(had)===JSON.stringify(e))return false;
if(!x.length&& !e.r&& !had)return false;
var N=nh(p);
N.s[s]=e;
var keys=Object.keys(N.s).map(Number).sort(function(a,b){return a-b;});
while(keys.length>LIM.seasons)delete N.s[String(keys.shift())];
return true;
}
var SER_LABEL={t20i:'T20I SERIES',odi:'ODI SERIES',test:'TEST SERIES'};
function seriesText(w,l,d,games,done,test){
var lead=w>l?(done?'WON ':'LEADS '):w<l?(done?'LOST ':'TRAILS '):done?'DRAWN ':'LEVEL ';
return lead+w+'-'+l+(d?' ('+d+(test?' DRAWN':' TIED OR NO RESULT')+')':'')+(done?'':' · '+(w+l+d)+' OF '+games);
}
function codeOfName(name){
var D=PD(),n=upper(name),out=null;
arr(D&&D.NATIONS).forEach(function(x){if(!out&&(upper(x.name)===n||upper(x.short)===n||upper(x.code)===n))out=x.code;});
return out;
}


function chartOf(p,log){
var out={T20:[],ODI:[],TEST:[]},first=Infinity;
Object.keys(log).forEach(function(s){
var e=log[s],r=e&&Array.isArray(e.r)?e.r:null;
if(!r)return;
first=Math.min(first,Number(s));
RK_FMT.forEach(function(f,i){if(r[i]>0)out[f].push({s:Number(s),r:r[i],est:false});});
});

var rows=worldOn(p)?arr(call(TC.World,'nations',[],[])):[],by={};
rows.forEach(function(n){arr(n.trend).forEach(function(t){if(!Array.isArray(t))return;var s=Number(t[0]);if(!(s>0)||s>=first)return;(by[s]=by[s]||[]).push({code:n.code,xi:num(t[1],0),tests: !!n.tests});});});
Object.keys(by).forEach(function(s){
var list=by[s].slice().sort(function(a,b){return b.xi-a.xi;}),all=0,tst=0;
if(list.length<6)return;
list.forEach(function(x){
all++;if(x.tests)tst++;
if(x.code!==p.nation)return;
out.T20.push({s:Number(s),r:all,est:true});out.ODI.push({s:Number(s),r:all,est:true});
if(x.tests)out.TEST.push({s:Number(s),r:tst,est:true});
});
});
RK_FMT.forEach(function(f){out[f].sort(function(a,b){return a.s-b.s;});});
return out;
}
function addH2h(H,code,res){
if(!code)return;
var x=H[code]||(H[code]={code:code,name:natName(code),p:0,w:0,l:0,d:0});
x.p++;
if(res==='W')x.w++;else if(res==='L')x.l++;else x.d++;
}
function better(cur,v,hi){return!cur||(hi?v.v>cur.v:v.v<cur.v);}

function fromRecord(rec,code,H,Rc,season){
var tm=arr(rec.tm),me= -1;
tm.forEach(function(t,i){if(Array.isArray(t)&&t[0]==='nat:'+code)me=i;});
if(me<0)return 0;
var n=0,fmt=str(rec.f);
arr(rec.x).forEach(function(e){
if(!Array.isArray(e)||(e[4]!==me&&e[5]!==me))return;
var opp=e[4]===me?e[5]:e[4],ref=tm[opp]?str(tm[opp][0]):'',oc= /^nat:([A-Z]{3})$/.exec(ref),fl=e[7]|0,w=e[6];
if(fl&8)return;
var res=(fl&4)||(fl&1&& !(fl&2))?'D':w===me?'W':typeof w==='number'&&w>=0?'L':'D';
n++;
addH2h(H,oc?oc[1]:null,res);
var sc=arr(e[8]),vs=oc?natName(oc[1]):'';
sc.forEach(function(s){
if(!Array.isArray(s)||s[0]!==me)return;
var t={v:num(s[1],0),x:num(s[2],0),vs:vs,season:season,fmt:fmt,what:str(rec.n)};
if(better(Rc.high,t,true))Rc.high=t;
if(t.x>=10&&better(Rc.low,t,false))Rc.low=t;
});
if(res==='W'&&fmt!=='TEST'&&sc.length===2){
if(sc[0][0]===me){var by=num(sc[0][1],0)-num(sc[1][1],0);if(better(Rc.runs,{v:by},true))Rc.runs={v:by,vs:vs,season:season,fmt:fmt,what:str(rec.n)};}
else{var wk=10-num(sc[1][2],0);if(better(Rc.wkts,{v:wk},true))Rc.wkts={v:wk,vs:vs,season:season,fmt:fmt,what:str(rec.n)};}
}
});
return n;
}

function bookSeries(p,s){
var B=Bk(),ch=call(B,'chunkOf',[p,s],null),by={};
arr(ch&&ch.rows).forEach(function(r){
if(!isObj(r)||r.l!=='international'|| !(r.c==='T20I'||r.c==='ODI'||r.c==='Test'))return;
var code=codeOfName(r.o);
if(!code)return;
var k=r.c+':'+code,b=by[k]||(by[k]={c:r.c,code:code,w:0,l:0,d:0,n:0});
b.n++;
if(r.r==='W')b.w++;else if(r.r==='L')b.l++;else b.d++;
});
return by;
}
function nation(p){
if(!p|| !p.nation)return null;
sync(p);
var code=p.nation,nat=nationOf(code),log=isObj(p.nh)&&isObj(p.nh.s)?p.nh.s:{},cur=num(p.season,1)|0;
var tests= !!(nat&&nat.testNation);
try{arr(worldOn(p)?call(TC.World,'nations',[],[]):[]).forEach(function(n){if(n.code===code)tests= !!n.tests;});}catch(e){}
var rk=worldOn(p)?ranksNow(code):[0,0,0];
var out={code:code,name:nat?nat.name:code,tests:tests,ranks:{T20:rk[0],ODI:rk[1],TEST:tests?rk[2]:0},chart:chartOf(p,log),seasons:[],h2h:[],
records:{high:null,low:null,runs:null,wkts:null},from:null,warmed:true};
var H={},Rc=out.records,B=Bk(),hist=B?call(B,'history',[p],null):null,histBy={};
if(hist){out.warmed= !!hist.warmed;arr(hist.seasons).forEach(function(x){histBy[x.season]=x;});}
var awards={};
arr(p.awards).forEach(function(a){if(isObj(a)&&a.id)awards[String(a.id)]=a;});
var firstLog=Infinity;
Object.keys(log).forEach(function(s){if(log[s]&&arr(log[s].x).length)firstLog=Math.min(firstLog,Number(s));});
out.from=firstLog<Infinity?firstLog:null;
for(var s=cur;s>=1;s--){
var rows=[],e=log[String(s)],hx=histBy[s];

arr(e&&e.x).forEach(function(y){
var done=num(y[4],0)+num(y[5],0)+num(y[6],0)>=num(y[7],0),test=y[1]==='test';
var pots=awards['pots:series:'+y[0]+':'+s]?{you:true,name:str(p.name),id:p.id}:null;
rows.push({kind:'series',season:s,label:SER_LABEL[y[1]]||'SERIES',fmt:SERIES_FMT[y[1]],opp:y[2],oppName:natName(y[2]),home: !!y[3],
text:seriesText(y[4],y[5],y[6],y[7],done,test),tone: !done?'live':y[4]>y[5]?'won':y[4]<y[5]?'lost':'even',pots:pots,live: !done});

for(var i=0;i<num(y[4],0);i++)addH2h(H,y[2],'W');
for(var j=0;j<num(y[5],0);j++)addH2h(H,y[2],'L');
for(var k=0;k<num(y[6],0);k++)addH2h(H,y[2],'D');
});

if(!e&&s<cur){
var bs=bookSeries(p,s);
Object.keys(bs).forEach(function(k2){
var b=bs[k2];
rows.push({kind:'mine',season:s,label:(b.c==='Test'?'TESTS':b.c+'S')+' YOU PLAYED',fmt:upper(b.c),opp:b.code,oppName:natName(b.code),home:null,
text:'W'+b.w+' L'+b.l+(b.d?' D'+b.d:'')+' (YOUR MATCHES)',tone:b.w>b.l?'won':b.w<b.l?'lost':'even'});
for(var i2=0;i2<b.w;i2++)addH2h(H,b.code,'W');
for(var j2=0;j2<b.l;j2++)addH2h(H,b.code,'L');
for(var k3=0;k3<b.d;k3++)addH2h(H,b.code,'D');
});
}

arr(hx&&hx.list).forEach(function(r){
if(!r.event||r.mine!=='nat:'+code)return;
var rec=r.kind==='full'?call(B,'tourney',[p,s,r.k],null):null;
if(rec)fromRecord(rec,code,H,Rc,s);
var pot=null;
if(rec&&isObj(rec.aw)&&Array.isArray(rec.aw.pot)){var who=arr(rec.pp)[rec.aw.pot[0]];if(who)pot={id:who[0],name:str(who[1]),line:str(rec.aw.pot[1]),you:sameId(who[0],p.id)};}
rows.push({kind:'event',season:s,label:upper(r.name),fmt:upper(r.format),opp:null,oppName:'',home:null,
text:upper(r.finishText||(r.finish==='DNQ'?'DID NOT QUALIFY':'PLAYED')),tone:r.finish==='W'?'gold':r.finish==='F'||r.finish==='SF'?'won':r.finish==='DNQ'?'lost':'even',
pot:pot,open:r.kind==='full'||r.kind==='old'?r:null});
});

if(s===cur)arr(call(Pro(),'events',[p],[])).forEach(function(ev){
if(ev.status==='done'|| !ev.view||ev.qualified!==true||ev.youth)return;
var ep=eventPlace(p,ev.key);
rows.push({kind:'event',season:s,label:upper(ev.name),fmt:upper(ev.format),opp:null,oppName:'',home:null,
text:ev.status==='live'?(ep&&ep.pos?ordinal(ep.pos)+' IN '+ep.label:'UNDER WAY')+(ep&&ep.stage?' · '+ep.stage:''):'COMING UP',tone:'live',live:true,liveKey:ev.key});
});
if(rows.length||e)out.seasons.push({season:s,current:s===cur,rank:e&&e.r?e.r:null,rows:rows});
}
out.h2h=Object.keys(H).map(function(k){return H[k];}).sort(function(a,b){return b.p-a.p||(a.name<b.name? -1:1);});
return out;
}
var BEST_FMT={T20I:'T20I',ODI:'ODI',Test:'Test',TEST:'Test'};
function best(p,fmt){
var out={runs:[],wkts:[]};
if(!p|| !worldOn(p))return out;
var f=BEST_FMT[fmt]||'T20I',code=p.nation;
['runs','wkts'].forEach(function(k){
out[k]=arr(call(TC.World,'records',[f,k,400],[])).filter(function(r){return r.nation===code;}).slice(0,8).map(function(r,i){
return{rank:i+1,id:r.id,name:str(r.name),value:r.value,matches:r.matches,retired: !!r.retired,you: !!r.you};
});
});
return out;
}

TC.ProNow={VERSION:VERSION,LIM:LIM,now:now,leaders:leaders,mine:mine,today:today,current:current,eventPlace:eventPlace,
selectors:selectors,sync:sync,nation:nation,best:best,seriesNow:seriesNow,ordinal:ordinal};
})(typeof window!=='undefined'?window:globalThis);
