









































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var VERSION=1,KEEP=40,FROM_AGE=17;




var TUNE={
runs:1.03,wkts:1.06,avg:0.97,econ:0.97,cnt:0.5,
fmt:{T20:{runs:1.03,wkts:1.08}},
cntK:{w3:1.3,f50:1.1,h100:1.05,w5:1.15,potm:1.25},
cntP:{w3:0.4,potm:0.38},
grow:{16:1.12,19:1.08,23:1.04,27:1.0,31:0.97,99:0.94},
sel:{lo:0.8,hi:1,a:0.92,province:0.97,franchise:0.95},
minM:4,minTest:3
};






var SCHOOL={
rookie:{15:{bat:195,bowl:12,ar:11},16:{bat:250,bowl:17,ar:14}},
easy:{15:{bat:170,bowl:11,ar:11},16:{bat:220,bowl:15,ar:12}},
normal:{15:{bat:150,bowl:11,ar:10},16:{bat:200,bowl:14,ar:11}},
hard:{15:{bat:145,bowl:9,ar:9},16:{bat:185,bowl:13,ar:10}}
};
var REWARD={
pt:{id:'pt',short:'+1 SKILL POINT',text:'One skill point.'},
nod:{id:'nod',short:'THE SELECTORS\' NOD',text:'+1 OVR in the selectors\' eyes until the end of next season.'}
};
var FMT_WORD={T10:'the T10s',T20:'the T20s',ODI:'the one-dayers',TEST:'the four-day game'};

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function arr(v){return Array.isArray(v)?v:[];}
function str(v){return v===null||v===undefined?'':String(v);}
function upper(s){return str(s).toUpperCase();}
function Pro(){return TC.Pro||null;}
function call(o,fn,args,def){
try{return o&&typeof o[fn]==='function'?o[fn].apply(o,args||[]):def;}catch(e){if(root.console)console.warn('[TC.ProGoals] '+fn,e);return def;}
}
function hash(s){s=str(s);var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function roleOf(p){var r=str(p&&p.role);return r==='keeper'?'batter':r;}
function bowls(p){return/pace|spin/.test(roleOf(p));}
function batsMain(p){var r=roleOf(p);return r==='batter'|| /allrounder/.test(r);}
function isAR(p){return/allrounder/.test(roleOf(p));}
function nationName(p){var D=TC.ProData;var n=D&&typeof D.nation==='function'?call(D,'nation',[p.nation],null):null;return n?n.name:str(p&&p.nation);}
function testsWord(p){var c=p&&p.intl&&p.intl.caps;return c&&(c.Test||c.TEST)?'four-day and Test cricket':FMT_WORD.TEST;}
function fmtWord(p,f){return f==='TEST'?testsWord(p):FMT_WORD[f]||'all cricket';}
function stats(p,f){return call(Pro(),'stats',[p,f],null);}


function sumLines(p,season,fmt,lvl){
var S=p&&p.stats,src= !S?null:season===null||season===undefined?S.lines:S.seasons&&S.seasons[season];
var o={m:0,potm:0,inns:0,no:0,runs:0,f50:0,h100:0,balls:0,wkts:0,wRuns:0,w3:0,w5:0};
if(!isObj(src))return o;
for(var k in src){
if(!Object.prototype.hasOwnProperty.call(src,k))continue;
var x=k.split('|'),L=src[k];
if((fmt&&x[0]!==fmt)||(lvl&&x[1]!==lvl)|| !isObj(L))continue;
var b=L.bat||{},w=L.bowl||{};
o.m+=num(L.m,0);o.potm+=num(L.potm,0);
o.inns+=num(b.inns,0);o.no+=num(b.no,0);o.runs+=num(b.runs,0);o.f50+=num(b.c50,0)+num(b.c100,0);o.h100+=num(b.c100,0);
o.balls+=num(w.balls,0);o.wkts+=num(w.wkts,0);o.wRuns+=num(w.runs,0);o.w3+=num(w.w3,0)+num(w.w5,0);o.w5+=num(w.w5,0);
}
var outs=o.inns-o.no;
o.avg=outs>0?o.runs/outs:null;
o.econ=o.balls?o.wRuns*6/o.balls:null;
return o;
}
function seasonLine(p,season,fmt){return sumLines(p,season,fmt||null,null);}
function playedAt(p,season,level){return sumLines(p,season,null,level).m;}
function everAt(p,level){return sumLines(p,null,null,level).m;}


function ensure(p){
if(!p||typeof p!=='object')return null;
var g=p.gl;
if(!isObj(g)||g.v!==VERSION)g=p.gl={v:VERSION,l:{},b:{},x:{},e:null};
if(!isObj(g.l))g.l={};
if(!isObj(g.b))g.b={};
if(!isObj(g.x))g.x={};
if(g.e&& !(isObj(g.e)&&typeof g.e.to==='number'))g.e=null;
var ks=Object.keys(g.l).map(Number).filter(function(k){return isFinite(k);}).sort(function(a,b){return a-b;});
ks.forEach(function(k){var L=g.l[k];if(!isObj(L)|| !Array.isArray(L.o)|| !L.o.length)delete g.l[k];});
while(ks.length>KEEP)delete g.l[ks.shift()];
return g;
}


function growth(age){var G=TUNE.grow,ks=Object.keys(G).map(Number).sort(function(a,b){return a-b;});for(var i=0;i<ks.length;i++)if(age<=ks[i])return G[ks[i]];return 1;}

function base(p,fmt){
var s=num(p.season,1),a=seasonLine(p,s-1,fmt),b=seasonLine(p,s-2,fmt);
if(!a|| !a.m)return null;
var wb=b&&b.m?0.5:0,M=a.m+wb*(b?b.m:0),per=function(k){return(a[k]+wb*(b?b[k]:0))/M;};
var outs=(a.inns-a.no)+wb*(b?b.inns-b.no:0);
return{m:a.m,inns:a.inns,balls:a.balls,runs:per('runs'),wkts:per('wkts'),f50:per('f50'),h100:per('h100'),w3:per('w3'),w5:per('w5'),potm:per('potm'),
avg:outs>=3?(a.runs+wb*(b?b.runs:0))/outs:null,innsPer:per('inns'),ballsPer:per('balls'),
econ:(a.balls+wb*(b?b.balls:0))>=60?(a.wRuns+wb*(b?b.wRuns:0))*6/(a.balls+wb*(b?b.balls:0)):null};
}
function nice(n,step){return Math.max(step,Math.round(n/step)*step);}

function countTarget(lam,aim){
var best=null,pk=Math.exp(-lam),cdf=0;
for(var n=1;n<=12;n++){
cdf+=pk;pk=pk*lam/n;
var pr=1-cdf,d=Math.abs(pr-(aim||TUNE.cnt));
if(!best||d<best.d)best={n:n,p:pr,d:d};
}
return best;
}
function plural(n,one,many){return n===1?one:many||one+'s';}
function goalWords(p,g){
var fw=g.f?fmtWord(p,g.f):'',where=g.f?' in '+fw:' this season';
switch(g.k){
case'runs':return'Score '+g.n+' runs'+where;
case'wkts':return'Take '+g.n+' wickets'+where;
case'avg':return'Average '+g.n+' in '+fw;
case'econ':return'Go at '+g.n.toFixed(2).replace(/0$/,'')+' an over or better in '+fw;
case'f50':return g.n===1?'Make a fifty'+where:'Make '+g.n+' fifties'+where;
case'h100':return g.n===1?'Make a hundred'+where:'Make '+g.n+' hundreds'+where;
case'w3':return g.n===1?'Take three wickets in a match'+where:'Take three or more wickets in '+g.n+' matches'+where;
case'w5':return g.n===1?'Take a five-for'+where:'Take '+g.n+' five-fors'+where;
case'potm':return g.n===1?'Win a Player of the Match award':'Win '+g.n+' Player of the Match awards';
case'sel':return selWords(p,g.lv);
}
return'';
}
function selWords(p,lv){
var nat=nationName(p);
if(lv==='u19')return'Make the '+nat+' Under-19 side';
if(lv==='domestic'){var t=call(Pro(),'teamInfo',['dom:'+p.home,p],null);return t&&t.name?'Earn a place in the '+t.name+' side':'Earn a place in the province side';}
if(lv==='A')return'Play for '+nat+' A';
if(lv==='franchise')return'Earn a Premier T20 League deal';
return'Win your first cap for '+nat;
}
var SEL_ROW={u19:'u19',province:'domestic',a:'A',franchise:'franchise',national:'international'};




function likelyFormats(p){
var X=Pro(),pw=X&&X._pw,cur=p&&p.cur,C=TC.ProData&&TC.ProData.COMPETITIONS;
if(!pw||typeof pw.windowLikely!=='function'|| !cur||cur.season!==p.season|| !Array.isArray(cur.windows)|| !isObj(cur.comps)|| !C)return null;
var out={},any=false;
cur.windows.forEach(function(w){
var comp=w&&cur.comps[w.comp];
if(!comp||comp.aside|| !call(pw,'windowLikely',[p,w],false))return;
var d=C[comp.compId]||{},fs=Array.isArray(comp.formats)?comp.formats:[d.format];
var n=comp.type==='series'?num(comp.games,0):Array.isArray(w.rounds)&&w.rounds.length?w.rounds.length:4;
fs.forEach(function(f){if(f){out[f]=num(out[f],0)+n/fs.length;any=true;}});
});
return any?out:null;
}

function candidates(p){
var out={vol:[],qual:[],stage:[]},age=num(p.age,20),gr=growth(age),all=base(p,null);
if(!all||all.m<TUNE.minM)return out;


var lk=likelyFormats(p),minOf=function(f){return f==='TEST'?TUNE.minTest:TUNE.minM;};
var fmts=['T20','ODI','TEST','T10'].map(function(f){
var b=base(p,f);
if(!b||b.m<minOf(f)||(lk&& !(num(lk[f],0)>=minOf(f))))return null;
if(lk&&lk[f]<b.m){b.mWas=b.m;b.m=lk[f];}
return{f:f,b:b};
}).filter(Boolean);
var bat=batsMain(p),bowl=bowls(p);

var vol=function(k,b,f){
var e=b[k]*b.m*gr,step=k==='runs'?(e>=400?50:25):1,n=nice(e*TUNE[k]*(f&&TUNE.fmt[f]&&TUNE.fmt[f][k]||1),step);
if(k==='runs'&&n<100)return;
if(k==='wkts'&&n<6)return;
out.vol.push({k:k,f:f||'',n:n,rw:'pt'});
};

var VOLF={T20:1,TEST:1};
if(bat){vol('runs',all,'');fmts.forEach(function(x){if(VOLF[x.f])vol('runs',x.b,x.f);});}
if(bowl){vol('wkts',all,'');fmts.forEach(function(x){if(VOLF[x.f])vol('wkts',x.b,x.f);});}

fmts.forEach(function(x){
var b=x.b;
if(bat&&b.avg&&b.inns>=5&&(x.f==='T20'||x.f==='TEST')){
var a=b.avg*TUNE.avg*(gr>1?1+(gr-1)*0.5:gr),n=nice(a,5);
if(n>=20)out.qual.push({k:'avg',f:x.f,n:n,min:Math.max(4,Math.round(b.innsPer*b.m*0.6)),rw:'nod'});
}
if(bowl&&b.econ&&x.f==='T20'&&b.balls>=90){
var ec=Math.ceil(b.econ*TUNE.econ/(gr>1?1+(gr-1)*0.5:gr)*4)/4;
out.qual.push({k:'econ',f:x.f,n:ec,min:Math.max(60,Math.round(b.ballsPer*b.m*0.6/6)*6),rw:'nod'});
}
});
var cnt=function(k,lam){lam*=TUNE.cntK[k]||1;if(!(lam>=0.45))return;var t=countTarget(lam,TUNE.cntP[k]);if(t.p<0.25||t.p>0.7||t.n>6)return;out.qual.push({k:k,f:'',n:t.n,rw:'nod'});};
if(bat){cnt('f50',all.f50*all.m*gr);cnt('h100',all.h100*all.m*gr);}
if(bowl){cnt('w3',all.w3*all.m*gr);cnt('w5',all.w5*all.m*gr);}

var pl=countTarget(all.potm*all.m*gr*TUNE.cntK.potm,TUNE.cntP.potm);
if(all.potm*all.m>=0.45&&pl.n<=3&&pl.p>=0.25&&pl.p<=0.7)out.stage.push({k:'potm',f:'',n:pl.n,rw:'pt'});
var W=call(TC.ProPathway,'watch',[p],null);
arr(W&&W.rows).forEach(function(r){
var lv=SEL_ROW[r.id];
if(!lv||r.met|| !(r.pct>=(TUNE.sel[r.id]||TUNE.sel.lo)&&r.pct<TUNE.sel.hi)||everAt(p,lv)>0)return;
if(lv==='u19'&&age>18)return;
out.stage.push({k:'sel',f:'',n:1,lv:lv,rw:'pt'});
});
return out;
}

function makeOpts(p){
var c=candidates(p),seed=hash(p.id+':goals:'+p.season),pickFrom=function(list,salt){return list.length?list[(seed+salt*7919)%list.length]:null;};
var picks=[],used={};
var take=function(g){if(!g)return;var key=g.k+'|'+g.f;if(used[key]||picks.length>=3)return;used[key]=1;picks.push(g);};

var sel=c.stage.filter(function(g){return g.k==='sel';});
take(pickFrom(c.vol,1));take(pickFrom(c.qual,2));take(pickFrom(sel.length?sel:c.stage,3));
var rest=c.vol.concat(c.qual,c.stage);

var kinds=function(){var k={};picks.forEach(function(g){k[g.k]=1;});return k;};
var fresh=rest.filter(function(g){return!kinds()[g.k];});
for(var i=0;picks.length<3&&i<fresh.length*2;i++){var fg=fresh[(seed+i*31)%fresh.length];if(!kinds()[fg.k])take(fg);}
for(var j=0;picks.length<3&&j<rest.length*2;j++)take(rest[(seed+j*31)%rest.length]);
picks.forEach(function(g){g.t=goalWords(p,g);});
return picks.length>=2?picks:[];
}

function seasonTurn(p){
var g=ensure(p);
if(g&& !p.retired&&num(p.age,0)<FROM_AGE)return schoolTurn(p);
if(!g||p.retired||num(p.age,0)<FROM_AGE||g.l[p.season])return null;
var o=makeOpts(p);
if(!o.length)return null;
g.l[p.season]={s:p.season,o:o,pick: -1,by:'',done:0,met:null,paid:0};
return g.l[p.season];
}


function schoolGoal(p){
var d=p&&p.difficulty,T=(SCHOOL[d]||SCHOOL.normal)[num(p&&p.age,0)];
if(!T)return null;
var o=isAR(p)?{k:'wkts',n:T.ar}:bowls(p)?{k:'wkts',n:T.bowl}:{k:'runs',n:T.bat};
o.f='';o.rw='pt';o.t=goalWords(p,o);
return o;
}


function schoolTurn(p){
var g=ensure(p);
if(!g||p.retired||num(p.age,0)>=FROM_AGE||g.l[p.season]||(p.cur&&p.cur.ended))return null;

if(isObj(p.custom)||(isObj(p.challenge)&&p.challenge.id))return null;
var o=schoolGoal(p);
if(!o)return null;
g.l[p.season]={s:p.season,o:[o],pick:0,by:'coach',sc:1,done:0,met:null,paid:0};
return g.l[p.season];
}


function lazy(p){
var g=ensure(p);
if(!g||g.l[p.season]|| !p.cur||p.cur.ended)return;
if(num(p.age,0)<FROM_AGE){schoolTurn(p);return;}
if(num(p.cur.played&&p.cur.played.length,0)>0)return;
seasonTurn(p);
}


function fmt1(v){return(Math.round(v*10)/10).toFixed(1).replace(/\.0$/,'');}
function progress(p,g,season){
if(!g)return null;
var L=seasonLine(p,season,g.f||null)||{m:0},have=0,need=g.n,pct=0,met=false,final=true,note='',haveText='',needText='';
switch(g.k){
case'runs':case'wkts':case'f50':case'h100':case'w3':case'w5':case'potm':
have=num(L[g.k],0);met=have>=need;pct=need?have/need:0;
haveText=String(have);needText=String(need)+' '+({runs:'RUNS',wkts:'WICKETS',f50:plural(need,'FIFTY','FIFTIES'),h100:plural(need,'HUNDRED'),w3:'3-FORS',w5:plural(need,'FIVE-FOR'),potm:'POTM'})[g.k];
break;
case'avg':
var outs=num(L.inns,0)-num(L.no,0),av=outs>0?L.runs/outs:(L.inns?L.runs:0);
have=Math.round(av*10)/10;final=false;pct=need?Math.min(1,have/need):0;
met=have>=need&&num(L.inns,0)>=g.min;
haveText=L.inns?fmt1(have):'-';needText='AVERAGE '+need;
note=num(L.inns,0)+' OF '+g.min+' INNINGS AT LEAST';
break;
case'econ':
var ec=L.balls?L.wRuns*6/L.balls:0;
have=Math.round(ec*100)/100;final=false;
pct=L.balls?Math.min(1,Math.min(1,L.balls/g.min)*(ec<=need?1:need/ec)):0;
met=L.balls>=g.min&&ec<=need;
haveText=L.balls?have.toFixed(2):'-';needText=need.toFixed(2)+' OR BETTER';
note=Math.floor(num(L.balls,0)/6)+' OF '+g.min/6+' OVERS AT LEAST';
break;
case'sel':

have=playedAt(p,season,g.lv)>0||g.off?1:0;met= !!have;pct=have;
haveText=met?'PICKED':'NOT YET';needText='ONE MATCH';
break;
}
return{have:have,need:need,pct:Math.max(0,Math.min(1,pct)),met:met,final:final,haveText:haveText,needText:needText,note:note,text:g.t};
}


function letter(p,season){
var g=ensure(p);
if(!g)return null;
if(season===undefined){season=p.season;lazy(p);}
var L=g.l[season];
if(!L)return null;
var goal=L.pick>=0?L.o[L.pick]:null,prog=goal?progress(p,goal,season):null;
var open=L.pick<0&&season===p.season&& !L.done&& !(p.cur&&p.cur.ended)&& !p.retired;



var prev=g.l[season-1],quiet= !!(open&&prev&& !prev.sc&&prev.by==='coach');
return{quiet:quiet,season:season,opts:L.o.map(function(o){return{k:o.k,f:o.f,n:o.n,t:o.t,rw:REWARD[o.rw]||REWARD.pt,min:o.min,lv:o.lv};}),
pick:L.pick,by:L.by,open:open,goal:goal?{k:goal.k,f:goal.f,n:goal.n,t:goal.t,min:goal.min,rw:REWARD[goal.rw]||REWARD.pt}:null,
prog:prog,met:L.met===true||(prog&&prog.met&&prog.final)?true:L.met,judged:L.met!==null&&L.met!==undefined,paid: !!L.paid,
over:season!==p.season|| !!(p.cur&&p.cur.ended),school: !!L.sc};
}
function choose(p,i){
var g=ensure(p),L=g&&g.l[p.season];
if(!L)return{error:'none'};
if(L.pick>=0)return{error:'picked'};
if(!(i>=0&&i<L.o.length))return{error:'unknown'};
L.pick=i;L.by='you';
return{ok:true,goal:L.o[i]};
}
function pay(p,L,goal,how){
if(L.paid)return null;
L.paid=1;
var X=Pro(),_x=X&&X._xr,r=REWARD[goal.rw]||REWARD.pt;
if(r.id==='pt')p.points=num(p.points,0)+1;
else{var g=ensure(p);g.e={from:p.season,to:p.season+1,n:1};}
var line='SEASON GOAL MET: '+goal.t+'. '+(r.id==='pt'?'One skill point for it.':'The selectors noticed: +1 OVR in their eyes until the end of next season.');
if(X&&typeof X.addNews==='function')X.addNews(p,'milestone',line,'goal');
if(_x&&typeof _x.timelineAdd==='function'){try{_x.timelineAdd(p,'milestone','Season goal met: '+goal.t+'.');}catch(e){}}
return r;
}

function afterMatch(p,fm,ctx){
var g=ensure(p);
if(!g)return null;
var out={goal:null,before:null,metNow:false,reward:null,dreams:dreamsAfter(p,fm,ctx||{})};
var L=g.l[p.season]||schoolTurn(p);
if(L&& !L.done){
if(L.pick<0){L.pick=0;L.by='coach';}
var goal=L.o[L.pick],pr=progress(p,goal,p.season);
out.goal={t:goal.t,k:goal.k,rw:(REWARD[goal.rw]||REWARD.pt).short,by:L.by};
out.prog=pr;
out.before=num(L.have,0);
L.have=pr.have;
if(pr.met&&pr.final){L.done=1;L.met=true;out.metNow=true;out.reward=pay(p,L,goal);}
}
return out;
}

function afterSeason(p){
var g=ensure(p),L=g&&g.l[p.season];
dreamsSeason(p);
if(!L)return null;

L.o.forEach(function(o){
if(o.k!=='sel'||(o.lv!=='domestic'&&o.lv!=='franchise'))return;
if(arr(p.offers).some(function(x){return x&&x.level===o.lv;}))o.off=1;
});
if(L.met!==null&&L.met!==undefined)return{goal:L.o[Math.max(0,L.pick)].t,met: !!L.met};
if(L.pick<0){L.pick=0;L.by='coach';}
var goal=L.o[L.pick],pr=progress(p,goal,p.season),X=Pro();
L.done=1;L.met= !!pr.met;L.have=pr.have;
if(L.met)pay(p,L,goal);
else if(X&&typeof X.addNews==='function')X.addNews(p,'note','SEASON GOAL MISSED: '+goal.t+'. You finished on '+pr.haveText+(goal.k==='avg'||goal.k==='econ'?'':' of '+goal.n)+'. '+nextWord(p,L),'goal');
return{goal:goal.t,met:L.met,have:pr.haveText};
}

function nextWord(p,L){
if(!L|| !L.sc)return'A new letter comes with the new season.';
return num(p.age,0)+1<FROM_AGE?'Your coach sets a new goal next season.':'From next season the selectors write with three goals to pick from.';
}


function hubLine(p){
if(!p||p.retired||num(p.age,0)>=FROM_AGE|| !p.cur||p.cur.ended)return null;
var g=ensure(p);
if(!g)return null;
var L=g.l[p.season]||schoolTurn(p);
if(!L|| !L.sc||L.done||L.met===true||L.paid)return null;
var goal=L.o[Math.max(0,L.pick)],pr=progress(p,goal,p.season);
if(!pr||pr.met)return null;
var unit=goal.k==='wkts'?'wickets':'runs',have=num(pr.have,0);
var text='Season goal: '+(have>0?have+' of '+goal.n+' '+unit:(goal.k==='wkts'?'take ':'score ')+goal.n+' '+unit)+' · +1 skill point';
return{id:'school',have:have,need:goal.n,unit:unit,left:Math.max(0,goal.n-have),text:text};
}

function edge(p){
var e=p&&isObj(p.gl)?p.gl.e:null;
return e&&num(p.season,0)>=num(e.from,0)&&num(p.season,0)<=num(e.to,-1)?num(e.n,0):0;
}
function history(p){
var g=ensure(p);
if(!g)return[];
return Object.keys(g.l).map(Number).filter(function(s){return s!==p.season||(p.cur&&p.cur.ended);}).sort(function(a,b){return b-a;}).map(function(s){return letter(p,s);}).filter(Boolean);
}







function isFinal(fx){return!!fx&&(fx.ko==='final'||(/\bfinal\b/i.test(str(fx.stage))&& !/semi|quarter|qualif|eliminat/i.test(str(fx.stage))));}
function isWC(fx){return!!fx&&(fx.compId==='t20wc'||fx.compId==='odiwc');}
function groundName(p,fx,fm){var c=fm&&(fm.config||fm.meta)||{},n=(fm&&fm.venueName)||c.venueName;if(n)return str(n);var X=Pro();return str(X&&typeof X.venueOf==='function'&&fx?call(X,'venueOf',[p,fx],''):'');}
function milesOf(c){var b=c.report&&c.report.book;return b&&Array.isArray(b.miles)?b.miles:[];}

function mileAtLeast(c,n){return milesOf(c).some(function(t){return/^\d+$/.test(String(t))&& +t>=n;});}
function myBat(c){var r=c.report||{};return r.yourBatting||null;}
function myBowl(c){var r=c.report||{};return r.yourBowling||null;}
function ranHundred(c){var b=myBat(c);if(b&&num(b.runs,0)>=100)return true;var bs=c.report&&c.report.yourBattingInnings;return arr(bs).some(function(x){return num(x&&x.runs,0)>=100;})||mileAtLeast(c,100);}
function fiveFor(c){var w=myBowl(c);return(w&&num(w.wkts,0)>=5)||milesOf(c).indexOf('5w')>=0;}

function senior(p){var o={runs:0,wkts:0};['domestic','A','franchise','international'].forEach(function(l){var s=sumLines(p,null,null,l);o.runs+=s.runs;o.wkts+=s.wkts;});return o;}
function intl(c){return!!(c.fx&&c.fx.level==='international');}
function owns(p,id){return!!(p.economy&&p.economy.life&&p.economy.life[id]);}
function capsOf(p){var c=(p.intl&&p.intl.caps)||{},n=0;['Test','ODI','T20I'].forEach(function(k){var x=c[k]||c[upper(k)];n+=x?num(x.matches,0):0;});return n;}
function fmtGone(p,f){var x=Pro()&&Pro()._pw;return!!(x&&typeof x.fmtRetired==='function'&&call(x,'fmtRetired',[p,f],false));}
function intlGone(p){var x=Pro()&&Pro()._pw;return!!(x&&typeof x.intlAllRetired==='function'&&call(x,'intlAllRetired',[p],false));}

function intlDebut(p,c){return intl(c)&&c.fx.format==='TEST'&&sumLines(p,null,'TEST','international').m===1;}

function inEach(p,k){return['T20','ODI','TEST'].every(function(f){return sumLines(p,null,f,null)[k]>0;});}
function eachLost(p,k){
return[['T20',['T20I','TPL']],['ODI',['ODI']],['TEST',['TEST']]].some(function(x){
return!(sumLines(p,null,x[0],null)[k]>0)&&x[1].every(function(f){return fmtGone(p,f);});
});
}

function winningSix(c){
var fm=c.fm,inns=fm&&arr(fm.innings),log=fm&&arr(fm.log),last=inns&&inns.length?inns[inns.length-1]:null;
if(!last|| !log.length|| !(c.report&&c.report.won))return false;
var pid=fm.playerId,e=null;
for(var i=log.length-1;i>=0;i--)if(log[i]&&log[i].s===pid&&log[i].t!=='wide'){e=log[i];break;}
return!!e&&e.i===inns.length-1&&num(e.r,0)===6&&typeof e.ob==='number'&&e.ob+1===num(last.balls,-1);
}

function carried(c){
var b=myBat(c),fm=c.fm,inns=fm&&arr(fm.innings),log=fm&&arr(fm.log);
if(!b||num(b.position,9)>2|| !inns|| !inns.length)return false;
var mine={},outIn={};
log.forEach(function(e){if(!e||e.s!==fm.playerId)return;mine[e.i]=1;if(e.out===fm.playerId)outIn[e.i]=1;});
return Object.keys(mine).some(function(i){var inn=inns[+i];return inn&&num(inn.wickets,0)>=10&& !outIn[i];});
}
function sledgerBeaten(p,c){
var R=c.report&&c.report.stories&&c.report.stories.rival,St=TC.ProStories;
if(!R|| !arr(R.events).some(function(e){return e&&(e.kind==='smashed'||e.kind==='got_him');}))return false;
var rv=St&&typeof St.rival==='function'?call(St,'rival',[p],null):null;
return!!(rv&&rv.persona==='sledger');
}

function awayPots(p){
return arr(p.awards).some(function(a){
var m= /^pots:series:([^:]+):/.exec(str(a&&a.id));
if(!m||a.season!==p.season|| !p.cur|| !p.cur.comps)return false;
var comp=p.cur.comps[m[1]];
return!!comp&&comp.home===false&&comp.compId==='test';
});
}

function teen(p){return num(p.age,0)>=20;}
var DREAMS={

potm:{b:'E',t:'Player of the Match at school',line:'One award in your school season.',heir:1,done:function(p){return sumLines(p,null,null,'school').potm>0;},
lost:function(p){return num(p.age,0)>=16&&sumLines(p,null,null,'school').potm===0;}},
u19:{b:'E',t:'Play for the Under-19 side',line:'Your country\'s youth team, before you turn 20.',heir:1,
done:function(p){return everAt(p,'u19')>0;},
lost:function(p){var Y=TC.ProU19;return num(p.age,0)>=17&&everAt(p,'u19')===0&&(Y&&typeof Y.eligible==='function'? !Y.eligible(p):num(p.age,0)>=20);}},
province:{b:'E',t:'Play for your province before 18',line:'One match for the province at 17 or younger.',heir:1,done:function(p){return num(p.age,0)<18&&everAt(p,'domestic')>0;},lost:function(p){return num(p.age,0)>=18;}},
title1:{b:'E',t:'Win a trophy as a teenager',line:'Any competition at any level, before you turn 20.',heir:1,done:function(p){return!teen(p)&&titleAwards(arr(p.awards)).length>0;},lost:teen},
hatch:{b:'E',t:'Buy a sensible hatchback',line:'Four doors and room for a kit bag. In the MONEY screen.',done:function(p){return owns(p,'hatch');}},
ton1:{b:'E',t:'Make a hundred as a teenager',line:'Any level, before you turn 20.',heir:1,done:function(p){return!teen(p)&&sumLines(p,null).h100>0;},lost:teen},
six5:{b:'E',t:'Hit eight sixes in one innings',line:'Any format. The ball can stay lost.',heir:1,done:function(p,c){var b=myBat(c);return!!b&&num(b.sixes,0)>=8;}},
five1:{b:'E',t:'Take a five-for as a teenager',line:'Five wickets in an innings, before you turn 20.',heir:1,done:function(p){return!teen(p)&&sumLines(p,null).w5>0;},lost:teen},
maiden:{b:'E',t:'Bowl two maidens in one T20',line:'Twelve balls and no runs, in twenty overs.',heir:1,done:function(p,c){var w=myBowl(c);return!!(c.fx&&c.fx.format==='T20'&&w&&num(w.maidens,0)>=2);}},
potm3:{b:'E',t:'Win three Player of the Match awards as a teenager',line:'Any level, before you turn 20.',heir:1,done:function(p){return!teen(p)&&sumLines(p,null).potm>=3;},lost:teen},

cap:{b:'M',t:'Play for your country',line:'Any format. One match is enough.',heir:1,done:function(p,c){return intl(c)||everAt(p,'international')>0;}},
franchise:{b:'M',t:'Play in the Premier T20 League',line:'One franchise match is enough.',heir:1,done:function(p){return everAt(p,'franchise')>0;}},
pots:{b:'M',t:'Player of the Series in two away Test series',line:'Full Test series in their country, won.',heir:1,done:function(p,c){return!!c.season&&num(p.gl&&p.gl.ap,0)>=2;},lost:function(p){return fmtGone(p,'TEST');}},
potmfinal:{b:'M',t:'Player of the Match in a final',line:'Any final, any level.',heir:1,done:function(p,c){return isFinal(c.fx)&& !!(c.report&&c.report.potm&&c.report.potm.isYou);}},
winsix:{b:'M',t:'Win a match with a six',line:'The last ball of the chase, over the rope.',heir:1,done:function(p,c){return winningSix(c);}},
sledge:{b:'M',t:'Have the last word with a sledger',line:'Get the better of a rival who sledges you.',heir:1,done:function(p,c){return sledgerBeaten(p,c);}},
horse:{b:'M',t:'Buy a racehorse',line:'Middle Stump, T$250,000 in the MONEY screen.',done:function(p){return owns(p,'horse');}},
t20100:{b:'M',t:'Make a T20 hundred',line:'A hundred in twenty overs, any level.',heir:1,done:function(p,c){return c.fx&&c.fx.format==='T20'&&ranHundred(c);}},
debut100:{b:'M',t:'A hundred on Test debut',line:'Your first Test. There is only one.',heir:1,done:function(p,c){return intlDebut(p,c)&&ranHundred(c);},
lost:function(p){return sumLines(p,null,'TEST','international').m>0||fmtGone(p,'TEST');}},
debut5:{b:'M',t:'A five-for on Test debut',line:'Your first Test. There is only one.',heir:1,done:function(p,c){return intlDebut(p,c)&&fiveFor(c);},
lost:function(p){return sumLines(p,null,'TEST','international').m>0||fmtGone(p,'TEST');}},
carry:{b:'M',t:'Carry your bat',line:'Open in a long game and stay not out while the side is bowled out.',heir:1,done:function(p,c){return!!(c.fx&&c.fx.format==='TEST')&&carried(c);}},
t20four:{b:'M',t:'Take six wickets in a T20',line:'Six in one match, any level.',heir:1,done:function(p,c){var w=myBowl(c);return!!(c.fx&&c.fx.format==='T20'&&w&&num(w.wkts,0)>=6);}},
hat:{b:'M',t:'Take a hat-trick',line:'Three wickets in three balls.',heir:1,done:function(p,c){return milesOf(c).indexOf('hat')>=0;}},
both:{b:'M',t:'A hundred and a five-for in one match',line:'Any format. The all-rounder\'s dream.',heir:1,done:function(p,c){return ranHundred(c)&&fiveFor(c);}},

grand:{b:'L',t:'Get on the honours board at The Grand',line:'A Test hundred or a Test five-for at The Grand.',heir:1,
done:function(p,c){return c.fx&&c.fx.format==='TEST'&&intl(c)&& /\bThe Grand\b/.test(groundName(p,c.fx,c.fm))&&(ranHundred(c)||fiveFor(c));},
lost:function(p){return fmtGone(p,'TEST');}},
wcfinal:{b:'L',t:'Play in a World Cup final',line:'The T20 World Cup or the 50-over one.',heir:1,done:function(p,c){return isWC(c.fx)&&isFinal(c.fx);},lost:intlGone},
wc:{b:'L',t:'Win a World Cup',line:'Lift it. The T20 one counts.',heir:1,done:function(p,c){return isWC(c.fx)&&isFinal(c.fx)&& !!(c.report&&c.report.won);},lost:intlGone},
captain:{b:'L',t:'Captain your country',line:'Lead out the national side.',heir:1,
done:function(p){var R=p.captaincy&&p.captaincy.roles;return!!(R&&((R['nat:white']&&num(R['nat:white'].m,0)>0)||(R['nat:test']&&num(R['nat:test'].m,0)>0)));},lost:intlGone},
no1:{b:'L',t:'Be number one in the world',line:'The world rankings for batting or bowling.',heir:1,done:function(p){var R=p.rank||{};return(R.bat&&R.bat.best===1)||(R.bowl&&R.bowl.best===1);}},
caps100:{b:'L',t:'Win 175 caps',line:'Tests, ODIs and T20Is all count.',heir:1,done:function(p){return capsOf(p)>=175;},lost:intlGone},
each100:{b:'L',t:'A hundred in every format',line:'A T20, a 50-over and a four-day or Test hundred.',heir:1,done:function(p){return inEach(p,'h100');},lost:function(p){return eachLost(p,'h100');}},
each5:{b:'L',t:'A five-for in every format',line:'A T20, a 50-over and a four-day or Test five-for.',heir:1,done:function(p){return inEach(p,'w5');},lost:function(p){return eachLost(p,'w5');}},
double:{b:'L',t:'Make a double hundred',line:'Two hundred in one innings.',heir:1,done:function(p,c){var b=myBat(c);return(b&&num(b.runs,0)>=200)||mileAtLeast(c,200);}},
runs10k:{b:'L',t:'Score 21,000 senior runs',line:'Province, A side, franchise and country. Club runs do not count.',heir:1,done:function(p){return senior(p).runs>=21000;}},
ten:{b:'L',t:'Take ten wickets in a Test',line:'Ten in one Test match.',heir:1,done:function(p,c){var w=myBowl(c);return intl(c)&&c.fx.format==='TEST'&&((w&&num(w.wkts,0)>=10)||milesOf(c).indexOf('10w')>=0);},lost:function(p){return fmtGone(p,'TEST');}},
w500:{b:'L',t:'Take 1,400 senior wickets',line:'Province, A side, franchise and country. Club wickets do not count.',heir:1,done:function(p){return senior(p).wkts>=1400;}},
dbl:{b:'L',t:'10,000 senior runs and 1,000 senior wickets',line:'Province, A side, franchise and country.',heir:1,done:function(p){var s=senior(p);return s.runs>=10000&&s.wkts>=1000;}},
yacht:{b:'L',t:'Buy the yacht',line:'T$15 million, in the MONEY screen.',done:function(p){return owns(p,'yacht');}},
stand:{b:'L',t:'Get a stand named after you',line:'T$3.5 million at your home ground, in the MONEY screen.',done:function(p){return owns(p,'stand');}}
};
var BANDS=[{id:'E',label:'EARLY DREAMS'},{id:'M',label:'THE MIDDLE YEARS'},{id:'L',label:'A LIFETIME'}];
var COMMON=['potm','u19','province','title1','hatch','cap','franchise','pots','potmfinal','winsix','sledge','horse',
'grand','wcfinal','wc','captain','no1','caps100','yacht','stand'];
var DREAM_SETS={
batter:COMMON.concat(['ton1','six5','t20100','debut100','carry','each100','double','runs10k']),
bowler:COMMON.concat(['five1','maiden','debut5','t20four','hat','each5','ten','w500']),
ar:COMMON.concat(['ton1','five1','t20100','both','hat','debut100','each100','dbl'])
};



var HEIR_LINES=['Maybe your {own.son|daughter} will.','There\'s always the next generation.','Maybe one day a {own.son|daughter} of yours will manage it.','Someone in the family can try again.'];
var PARENT={m:{son:'father',daughter:'father',nephew:'uncle',niece:'uncle',grandson:'grandfather',granddaughter:'grandfather'},
f:{son:'mother',daughter:'mother',nephew:'aunt',niece:'aunt',grandson:'grandmother',granddaughter:'grandmother'}};
function dreamIds(p){
var ids=DREAM_SETS[isAR(p)?'ar':bowls(p)?'bowler':'batter'];

return p&&p.g==='f'?ids.map(function(id){return id==='u19'?'potm3':id;}):ids;
}
function tick(p,id,matchN){
var g=ensure(p);
if(!g||g.b[id])return null;
g.b[id]={s:num(p.season,1),age:num(p.age,0),m:num(matchN,0)};
if(g.x[id])delete g.x[id];
var D=DREAMS[id],X=Pro();
if(X&&typeof X.addNews==='function')X.addNews(p,'milestone','THE BUCKET LIST: '+D.t+'. Ticked off, at '+num(p.age,0)+'.','dream');
if(X&&X._xr&&typeof X._xr.timelineAdd==='function'){try{X._xr.timelineAdd(p,'milestone','Bucket list: '+D.t+'.');}catch(e){}}
return{id:id,t:D.t};
}

function lostCheck(p){
var g=ensure(p);
if(!g)return[];
var out=[];
dreamIds(p).forEach(function(id){
if(g.b[id]||g.x[id])return;
var D=DREAMS[id],gone= !!p.retired;
if(!gone&&typeof D.lost==='function'){try{gone= !!D.lost(p);}catch(e){gone=false;}}
if(gone){g.x[id]={s:num(p.season,1),age:num(p.age,0)};out.push(id);}
});
return out;
}
function check(p,c){
var out=[];
dreamIds(p).forEach(function(id){
var g=p.gl;
if(g.b[id]||g.x[id])return;
var ok=false;
try{ok= !!DREAMS[id].done(p,c);}catch(e){ok=false;}
if(ok){var t=tick(p,id,p.stats?p.stats.matches:0);if(t)out.push(t);}
});
lostCheck(p);
return out;
}
function dreamsAfter(p,fm,ctx){if(!ensure(p)||num(p.age,0)<15)return[];return check(p,{fm:fm,fx:ctx.fx||null,report:ctx.report||{},season:false});}
function dreamsSeason(p){
var g=ensure(p);
if(!g)return[];
if(awayPots(p)&&g.apS!==p.season){g.ap=num(g.ap,0)+1;g.apS=p.season;}
return check(p,{season:true});
}
function fillOwn(text,p){var P=TC.Pron;return P&&typeof P.fill==='function'?P.fill(text,null,{own:p}):text.replace(/\{own\.son\|daughter\}/g,p&&p.g==='f'?'daughter':'son');}


function dreams(p){
var g=ensure(p);
if(!g)return{list:[],bands:[],n:0,of:0,lost:0};
lostCheck(p);
var L=p.legacy,inh=L&&Array.isArray(L.dreams)?L.dreams:[],parent=L?(PARENT[L.g==='f'?'f':'m'][L.relation]||(L.g==='f'?'mother':'father')):'';
var list=dreamIds(p).map(function(id){
var D=DREAMS[id],d=g.b[id],x= !d?g.x[id]:null;
return{id:id,band:D.b,t:D.t,line:D.line,done:d?{s:d.s,age:d.age}:null,
lost:x?{s:x.s,age:x.age,line:fillOwn(HEIR_LINES[hash(p.id+':'+id)%HEIR_LINES.length],p)}:null,
heir: !d&&inh.indexOf(id)>=0?'Your '+parent+' never managed this.':null};
});
var bands=BANDS.map(function(B){
var l=list.filter(function(x){return x.band===B.id;});
l.sort(function(a,b){return(a.done?0:a.lost?2:1)-(b.done?0:b.lost?2:1);});
return{id:B.id,label:B.label,list:l,n:l.filter(function(x){return x.done;}).length};
});
return{list:list,bands:bands,n:list.filter(function(x){return x.done;}).length,of:list.length,lost:list.filter(function(x){return x.lost;}).length};
}

function heirOf(p){
var g=ensure(p);
if(!g)return[];
return dreamIds(p).filter(function(id){return DREAMS[id].heir&& !g.b[id];}).slice(0,40);
}


function teamNow(p){
var X=Pro(),c=p.contracts||{},order=['franchise','domestic','club'];
if(p.intl&&p.intl.status==='squad')return{name:nationName(p),ref:'nat:'+p.nation};
for(var i=0;i<order.length;i++)if(c[order[i]]&&c[order[i]].teamName)return{name:c[order[i]].teamName,ref:c[order[i]].team};
return{name:nationName(p),ref:'nat:'+p.nation};
}
function awardsIn(p,season){return arr(p.awards).filter(function(a){return a&&(season===undefined||a.season===season);});}
function titleAwards(list){return list.filter(function(a){return a.kind==='event'||a.kind==='title'|| /champion|winner|cup ·|trophy/i.test(str(a.name));});}
function seasonCard(p,season){
if(!p|| !p.stats)return null;
season=season===undefined?num(p.season,1):season;
var s=stats(p,{season:season});
if(!s)return null;
var b=s.batting||{},w=s.bowling||{},aw=awardsIn(p,season),potm=aw.filter(function(a){return a.kind==='potm';}).length;
var nums=[],bat=batsMain(p)||num(b.runs,0)>num(w.wkts,0)*20,bowl=bowls(p)||num(w.wkts,0)>=5;
nums.push({k:'MATCHES',v:String(num(s.matches,0))});
if(bat){nums.push({k:'RUNS',v:String(num(b.runs,0))});nums.push({k:'AVERAGE',v:b.avg!==null&&b.avg!==undefined?fmt1(b.avg):'-'});}
if(bowl)nums.push({k:'WICKETS',v:String(num(w.wkts,0))});
if(nums.length<4)nums.push(bowl?{k:'ECONOMY',v:w.econ!==null&&w.econ!==undefined?Number(w.econ).toFixed(2):'-'}:{k:'STRIKE RATE',v:b.sr?fmt1(b.sr):'-'});
if(nums.length<4&&bowl)nums.push({k:'BEST',v:num(w.wkts,0)?str(w.bbi):'-'});
var moments=[];
var L=letter(p,season);


var gfm=L&&L.goal? / in (the [^,.]+)$/i.exec(str(L.goal.t)):null;
if(L&&L.goal)moments.push({k:'SEASON GOAL'+(gfm?' · '+upper(gfm[1].replace(/^the /i,'')):''),t:upper(gfm?str(L.goal.t).slice(0,gfm.index):L.goal.t),tone:L.met===true||(L.prog&&L.prog.met&&L.prog.final)?'good':L.over?'bad':'',v:L.met===true||(L.prog&&L.prog.met&&L.prog.final)?'DONE':L.over?'MISSED':L.prog?L.prog.haveText+' SO FAR':''});
titleAwards(aw).slice(0,2).forEach(function(a){moments.push({k:'TITLE',t:upper(a.name),tone:'gold'});});
var g=ensure(p);
Object.keys(g.b).forEach(function(id){if(g.b[id].s===season&&DREAMS[id])moments.push({k:'BUCKET LIST',t:upper(DREAMS[id].t),tone:'good'});});
if(bat&&num(b.runs,0)>0)moments.push({k:'HIGHEST SCORE',t:str(b.hsText)+(num(b.h100,0)?' · '+b.h100+' '+plural(b.h100,'HUNDRED'):num(b.h50,0)?' · '+b.h50+' '+plural(b.h50,'FIFTY','FIFTIES'):'')});
if(bowl&&num(w.wkts,0)>0)moments.push({k:'BEST BOWLING',t:str(w.bbi)+(num(w.w5,0)?' · '+w.w5+' '+plural(w.w5,'FIVE-FOR'):'')});
if(potm)moments.push({k:'PLAYER OF THE MATCH',t:potm+' '+plural(potm,'TIME')});
var h=arr(p.history).filter(function(x){return x&&x.season===season;})[0];
return{kind:'season',season:season,age:h?num(h.age,p.age):num(p.age,0),name:str(p.name),nation:str(p.nation),nationName:nationName(p),role:roleOf(p),
team:teamNow(p),nums:nums.slice(0,4),moments:moments.slice(0,4),done: !!(p.cur&&p.cur.ended)||season!==p.season};
}
function careerCard(p){
if(!p|| !p.stats)return null;
var s=stats(p,{}),b=s.batting||{},w=s.bowling||{},caps=(p.intl&&p.intl.caps)||{},aw=awardsIn(p);
var capN=0,capBits=[];
['Test','ODI','T20I'].forEach(function(k){var c=caps[k]||caps[upper(k)];var m=c?num(c.matches,0):0;if(m>0){capN+=m;capBits.push(m+' '+(k==='Test'?plural(m,'TEST'):k+(m===1?'':'S')));}});
var bat=batsMain(p)||num(b.runs,0)>num(w.wkts,0)*20,bowl=bowls(p)||num(w.wkts,0)>=20;
var nums=[{k:'MATCHES',v:String(num(s.matches,0))}];

if(bat&&bowl){nums.push({k:'RUNS',v:fmtInt(num(b.runs,0))},{k:'WICKETS',v:fmtInt(num(w.wkts,0))});nums.push(capN?{k:'CAPS',v:String(capN)}:{k:'BAT AVERAGE',v:b.avg?fmt1(b.avg):'-'});}
else if(bat){nums.push({k:'RUNS',v:fmtInt(num(b.runs,0))},{k:'AVERAGE',v:b.avg?fmt1(b.avg):'-'});nums.push(num(b.h100,0)?{k:'HUNDREDS',v:String(b.h100)}:{k:'HIGHEST',v:str(b.hsText)});}
else{nums.push({k:'WICKETS',v:fmtInt(num(w.wkts,0))},{k:'AVERAGE',v:w.avg?fmt1(w.avg):'-'});nums.push(num(w.w5,0)?{k:'FIVE-FORS',v:String(w.w5)}:{k:'BEST',v:str(w.bbi)});}
var D=dreams(p),moments=[];
if(capBits.length)moments.push({k:'CAPS',t:capBits.join(' · '),tone:'good'});
var titles=titleAwards(aw);
if(titles.length)moments.push({k:'TITLES',t:titles.length+' · '+upper(titles[titles.length-1].name),tone:'gold'});
D.list.filter(function(x){return x.done;}).slice(-2).forEach(function(x){moments.push({k:'BUCKET LIST',t:upper(x.t),tone:'good'});});
if(bat&&num(b.runs,0)>0)moments.push({k:'HIGHEST SCORE',t:str(b.hsText)});
if(bowl&&num(w.wkts,0)>0)moments.push({k:'BEST BOWLING',t:str(w.bbi)});
var first=arr(p.history).length?num(p.history[0].season,1):1,y0=num(p.y0,0);
return{kind:'career',name:str(p.name),nation:str(p.nation),nationName:nationName(p),role:roleOf(p),team:teamNow(p),age:num(p.age,0),
seasons:Math.max(1,num(p.season,1)-first+(p.cur&&p.cur.ended?1:1)),from:y0?y0+first-1:0,caps:capN,retired: !!p.retired,
nums:nums.slice(0,4),moments:moments.slice(0,4),dreams:{n:D.n,of:D.of}};
}
function fmtInt(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function shareLink(t,k){var S=TC.Share;return S&&typeof S.withLink==='function'?S.withLink(t,k):t;}
function shareText(c){
if(!c)return'';
var bits=c.nums.slice(1).map(function(x){return x.v+' '+x.k.toLowerCase();}).join(', ');
if(c.kind==='season')return shareLink(c.name+', season '+c.season+' (age '+c.age+'): '+bits+'. #CreaseToCap','season');
return shareLink(c.name+' in Matchday Cricket: '+c.seasons+' '+plural(c.seasons,'season')+', '+bits+(c.caps?', '+c.caps+' international '+plural(c.caps,'cap'):'')+'. #CreaseToCap','career');
}

TC.ProGoals={
VERSION:VERSION,TUNE:TUNE,REWARD:REWARD,DREAMS:DREAMS,DREAM_SETS:DREAM_SETS,FROM_AGE:FROM_AGE,
ensure:ensure,seasonTurn:seasonTurn,afterMatch:afterMatch,afterSeason:afterSeason,edge:edge,
letter:letter,choose:choose,progress:progress,history:history,candidates:candidates,makeOpts:makeOpts,
dreams:dreams,heirOf:heirOf,lostCheck:lostCheck,BANDS:BANDS,HEIR_LINES:HEIR_LINES,seasonCard:seasonCard,careerCard:careerCard,shareText:shareText,_tick:tick,
likelyFormats:likelyFormats,
SCHOOL:SCHOOL,schoolGoal:schoolGoal,schoolTurn:schoolTurn,hubLine:hubLine
};
})(typeof window!=='undefined'?window:globalThis);
