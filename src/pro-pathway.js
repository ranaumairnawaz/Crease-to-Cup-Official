






























(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var TUNE={


prodigy:{games:4,perf:66,form:65,gap:10,edgeFrom:70,perfK:0.6,edgeMax:6,role:{batter: -6,pace:4,spin:4,allrounder_pace:0,allrounder_spin:0}},



draft:{minAge:17,maxAge:20,games:4,perf:67,form:64,ovr:55,salary:52000,length:2},


a:{exp:8,edgeK:0.12,edgeMax:3,edgeMin: -1.5,seasons:2,draw:0.3,backForm:6},


meter:{ovrSpan:12,formSpan:30,perfSpan:25,bigZ:1.5,bigPerf:75,far:0.45,cusp:0.85},






rival:{win:8,minInns:4,minBalls:72,gap:3,bat:{rookie:44,easy:40,normal:36,hard:26},batK:6,


bowl:{rookie:16,easy:17,normal:18,hard:23},bowlK:3,



ar:{bat:0.8,bowl:1.25},ease:{hard:0.08},floor:0.5,span:0.6,
places:4,queue:[0.93,0.82,0.7,0.56],jitter:0.1,beat:4,above:0.07}
};


function PD(){return TC.ProData;}
function Pro(){return TC.Pro||null;}
function econPay(v){var E=TC.ProEconomy;return E&&typeof E.payFor==='function'?E.payFor('domestic',v):v;}
function X(){var P=Pro();return P&&P._pw?P._pw:null;}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function mean(a){if(!a.length)return 0;var s=0;for(var i=0;i<a.length;i++)s+=a[i];return s/a.length;}
function r1(v){return Math.round(v*10)/10;}
function upper(s){return String(s===null||s===undefined?'':s).toUpperCase();}
function plural(n,one,many){return n===1?one:(many||one+'s');}
var WORDS=['no','one','two','three','four','five','six','seven','eight','nine','ten'];
function word(n){return n>=0&&n<WORDS.length?WORDS[n]:String(n);}
function own(s,p){return TC.Pron&&typeof s==='string'?TC.Pron.fill(s,null,{own:p||null}):s;}
function sel(){var P=Pro();return P&&P.TUNE?P.TUNE.select:{};}




var LINES={
a_pick:['{name} is named in the {nation} A squad for the tour against {opp} A. One step from the full side.',
'An A call-up: three one-dayers and a four-day game against {opp} A. The selectors will be watching. One of them has brought binoculars.'],
a_back:['Sent on the {nation} A tour to find some runs and wickets. The selectors call it "a chance to reset". The kit man calls it "the minibus".',
'Back to the A side for the tour against {opp} A. Runs there are the way back.'],
a_test:['The Test squad went without you, so the {nation} A tour gets you: a four-day game and three one-dayers against {opp} A. The red ball says hello.',
'The selectors want four-day cricket before the Test cap. The {nation} A tour against {opp} A has a four-day game in it. That is not an accident.'],
a_case:['{nation} A went well for you, and the national selectors noticed. They have started saying your name without checking the list.'],
fast_dom:['Straight from club cricket at {age}: {team} have called you up. The province does not usually look at {age}-year-olds. It looked twice.',
'{team} want you now, not at seventeen. The club secretary has taken it well. He has taken the kit bag back, but well.'],
fast_draft:['The Premier T20 League draft: {team} pick you, uncapped, ahead of half the internationals in the room. Your agent has stopped pretending to be calm.',
'Drafted by {team}. Uncapped. The room went quiet when your name came up, then the bidding tables clapped.']
};
var done=false;
function ensureData(){
var D=PD();
if(done|| !D|| !D.LEVELS|| !D.COMPETITIONS)return!!D;
if(!D.LEVELS.A)D.LEVELS.A={id:'A',name:'A side',order:1.5,xpMul:1.1,mean:51,spread:24,stadium:'docks'};
if(!D.COMPETITIONS.aser)D.COMPETITIONS.aser={id:'aser',name:'A Series',short:'A',level:'A',format:'ODI',kind:'series',games:4,days:4};
if(D.PRESS_LINES)for(var k in LINES)if(!D.PRESS_LINES[k])D.PRESS_LINES[k]=LINES[k].slice();
done=true;
return true;
}
ensureData();


var M=TUNE.meter;

function req(k,have,need,span,short,text){
var ok=have>=need-1e-9,prog=ok?1:span>0?clamp(1-(need-have)/span,0,0.99):clamp(have/Math.max(1,need),0,0.99);
return{k:k,have:r1(have),need:r1(need),ok:ok,prog:Math.round(prog*100)/100,short:short||'',text:text||''};
}

function flag(k,ok,short,text){return{k:k,have:ok?1:0,need:1,ok: !!ok,prog:ok?1:0,short:short||'',text:text||''};}
function caseOf(route,reqs){
var binding=null,pct=1;
reqs.forEach(function(r){if(!r.ok&&(binding===null||r.prog<binding.prog))binding=r;pct=Math.min(pct,r.prog);});
return{ok: !binding,route:route,pct:Math.round(pct*100)/100,reqs:reqs,binding:binding};
}

function best(cases){
var b=null;
cases.forEach(function(c){if(c&&(!b||(c.ok&& !b.ok)||(c.ok===b.ok&&c.pct>b.pct)))b=c;});
return b;
}


function bigDaysForm(form,need){
var F=TC.ProForm&&TC.ProForm.TUNE?TC.ProForm.TUNE.form:{rho:0.8,k:8.5},f=num(form,50),n=0;

var own=num(F.big,0)*(1-num(F.bigInit,0.2));
while(f<need&&n<9){f=50+F.rho*(f-50)+F.k*M.bigZ+own;n++;}
return n;
}

function bigDaysPerf(have,n,need){
if(have>=need)return 0;
var s=have*n,k=0;
while((s+M.bigPerf*k)/(n+k)<need&&k<9)k++;
return k;
}
function formWord(need){
var b=TC.ProForm&&typeof TC.ProForm.band==='function'?TC.ProForm.band(need):null;
return b?b.label:need>=75?'PEAK':need>=60?'HOT':need>=40?'STEADY':'COLD';
}

function ovrReq(o,need,sel){
var gap=Math.ceil(need-o),what=sel?'The selectors\u2019 OVR (form counts)':'Ratings';
return req('ovr',o,need,M.ovrSpan,'OVR '+Math.ceil(need)+(gap>0?' (+'+gap+')':''),
gap>0?what+': '+Math.ceil(need)+' wanted, '+Math.floor(o)+' now ('+gap+' to go).':what+': there.');
}
function formReq(form,need){
var n=bigDaysForm(form,need);
return req('form',num(form,50),need,M.formSpan,n>0?n+' BIG '+plural(n,'DAY','DAYS'):'FORM OK',
n>0?'Form: '+formWord(need)+' wanted ('+Math.ceil(need)+'), '+Math.round(num(form,50))+' now. '+cap(word(n))+' big '+plural(n,'day','days')+' would do it.':'Form: there.');
}
function perfReq(have,n,need,what){
var k=bigDaysPerf(have,n,need);
return req('perf',have,need,M.perfSpan,k>0?k+' BIG '+plural(k,'DAY','DAYS'):'SEASON OK',
k>0?(what||'This season')+': a '+Math.round(have)+' performance average'+(n?' over '+n+' '+plural(n,'match','matches'):'')+', '+Math.ceil(need)+' wanted. '+cap(word(k))+' big '+plural(k,'day','days')+' would do it.':(what||'This season')+': there.');
}
function countReq(k,have,need,noun){
var left=Math.max(0,Math.ceil(need-have));
return req(k,have,need,0,left?left+' MORE '+(left===1?'MATCH':'MATCHES'):'MATCHES OK',
left?cap(word(left))+' more '+plural(left,noun.split('|')[0],noun.split('|')[1])+' first.':'Experience: there.');
}
function cap(s){s=String(s);return s.charAt(0).toUpperCase()+s.slice(1);}


function perfsAt(p,level,comp,season){
var s=season===undefined?p.season:season;
return(p.stats&&Array.isArray(p.stats.log)?p.stats.log:[]).filter(function(e){
return e&&e.season===s&&e.level===level&&(!comp||e.comp===comp)&&typeof e.perf==='number';
}).map(function(e){return e.perf;});
}

function expMatches(p){
var n=0,L=p&&p.stats&&p.stats.lines;
for(var k in L){var lv=k.split('|')[1];if(lv==='domestic'||lv==='franchise'||lv==='A')n+=num(L[k].m,0);}
return n;
}

function aEdge(p){
var A=TUNE.a,log=p&&p.stats&&Array.isArray(p.stats.log)?p.stats.log:[];
var L=log.filter(function(e){return e&&e.level==='A'&&typeof e.perf==='number'&&e.season>num(p.season,1)-A.seasons;});
if(!L.length)return 0;
return r1(clamp((mean(L.map(function(e){return e.perf;}))-50)*A.edgeK,A.edgeMin,A.edgeMax));
}


function selO(p){
var x=X(),S=sel();
return x.selOvr(p)+x.storyEdge(p)+(num(p.form,50)-50)*num(S.formEdge,0)+aEdge(p)+xrEdge(p)+yEdge(p)+pathEdge(p);
}


function pathEdge(p){var P=TC.Pro;try{return P&&typeof P.pathEdge==='function'?num(P.pathEdge(p,null),0):0;}catch(e){return 0;}}

function intlMin(p){var P=TC.Pro;try{return P&&typeof P.intlMin==='function'?P.intlMin(p):sel().intlMinMatches;}catch(e){return sel().intlMinMatches;}}
function yEdge(p){var Y=TC.ProU19;try{return Y&&typeof Y.edge==='function'?num(Y.edge(p),0):0;}catch(e){return 0;}}


function u19Case(p){
var Y=TC.ProU19;
if(!Y||typeof Y.caseOf!=='function'|| !Y.eligible(p)|| !Y.on(p))return null;
var c=Y.caseOf(p),need=c.in?c.bar-Y.TUNE.pick.keep:c.bar;
var r=ovrReq(c.score,need,true);
if(!r.ok&&(Y.TUNE.pick.young[p.age]||0)>0)r.text+=' At '+p.age+' the youth selectors want a bigger case.';
return caseOf('u19',[r]);
}


function xrEdge(p){var R=TC.ProXroads;try{return R&&typeof R.edge==='function'?num(R.edge(p,null),0):0;}catch(e){return 0;}}


function trailCase(p){
var R=TC.ProXroads,t=null;
try{t=R&&typeof R.trail==='function'?R.trail(p):null;}catch(e){t=null;}
if(!t|| !Array.isArray(t.parts)|| !t.parts.length)return null;
var reqs=t.parts.map(function(x){
var avg=x.k==='avg',have=x.have===null||x.have===undefined?0:x.have;
var prog=x.ok?1:avg?(x.have===null?0:clamp(x.under?x.need/Math.max(1,have):have/Math.max(1,x.need),0,0.99)):clamp(have/Math.max(1,x.need),0,0.99);
var left=Math.max(0,Math.ceil(x.need-have));
return{k:'trail_'+x.k,have:r1(have),need:r1(x.need),ok: !!x.ok,prog:Math.round(prog*100)/100,
short:x.ok?x.label+' OK':avg?(x.under?'AVERAGE UNDER ':'AVERAGE ')+x.need+(x.under?'':'+'):left+' MORE '+x.label,
text:'The comeback trail: '+t.needText+'. '+(x.ok?cap(x.label.toLowerCase())+': there.':'So far: '+t.gotText+'.')};
});
return caseOf('trail',reqs);
}


function natCase(p){
var x=X(),S=sel(),I=p.intl,thr=x.intlThreshold(p),o=selO(p);
if(I.status==='dropped'){
var bar=x.recallBar?x.recallBar(p):((S.dropAvg&&S.dropAvg[p.role])||35)+S.recallPerf;
var rc=caseOf('recall',[
countReq('games',num(I.sinceDrop,0),S.recallMatches,'match|matches'),
formReq(p.form,S.recallForm),
ovrReq(o,thr-2,true),
perfReq(x.recallRuns(p),num(I.sinceDrop,0),bar,'Since the drop')
]);

var tc=trailCase(p);
return tc?best([rc,tc]):rc;
}
var direct=num(I.atours,0)>=1;
var r=[ovrReq(o,direct?thr:thr+S.directGap,true),formReq(p.form,S.selectForm),countReq('exp',expMatches(p),intlMin(p),'domestic match|domestic matches')];
if(!direct)r[0].text+=' An A tour first lowers it to '+Math.ceil(thr)+'.';
var oq=outReq(p,0);
if(oq)r.push(oq);

var need=direct?thr:thr+S.directGap,rq=rivalReq(p),main=caseOf(direct?'senior':'direct',r);
if(!rq)return main;
var rvc=caseOf('rival',[ovrReq(o,need-TUNE.rival.gap,true),r[1],r[2],rq]),pick=best([main,rvc]),alt=pick===main?rvc:main;
pick.other={route:alt.route,ok:alt.ok,pct:alt.pct,reqs:alt.reqs};
return pick;
}



function outReq(p,under){
var x=X(),S=sel();
if(!x||typeof x.seniorOutput!=='function')return null;
var o=x.seniorOutput(p),need=x.outBar(p)-(under||0),min=num(S.outMin,6);
if(o.n<min)return countReq('exp',o.n,min,'domestic match|domestic matches');
var r=perfReq(o.have,o.n,need,'His domestic cricket');
r.k='out';
return r;
}

function aCase(p){
var x=X(),S=sel(),o=selO(p),r=[ovrReq(o,x.intlThreshold(p)-S.atourGap,true),formReq(p.form,S.atourForm),countReq('exp',expMatches(p),TUNE.a.exp,'domestic match|domestic matches')];
var oq=outReq(p,num(S.outA,4));
if(oq)r.push(oq);
return caseOf('a',r);
}

function prodigyCase(p){
var x=X(),P=TUNE.prodigy,club=p.contracts&&p.contracts.club,info=club?x.teamInfo(club.team,p):null;



var perfs=perfsAt(p,'club','spl').map(function(v){return v+num(P.role[p.role],0);}),m=x.teamMean(info),o=x.selOvr(p),pm=mean(perfs);
var edge=perfs.length>=P.games?clamp((pm-P.edgeFrom)*P.perfK,0,P.edgeMax):0;
return caseOf('prodigy',[
countReq('games',perfs.length,P.games,'club match|club matches'),
perfReq(pm,perfs.length,P.perf,'His club season'),
formReq(p.form,P.form),
ovrReq(o+edge,m+P.gap,edge>0)
]);
}


function clubOver(p){
var cur=p&&p.cur;
if(!cur)return false;
return!!cur.ended||(Array.isArray(cur.windows)&&cur.windows.some(function(w){return w&&w.id==='club'&&w.status==='done';}));
}
function domCase(p){
var x=X(),S=sel(),o=x.selOvr(p)+yEdge(p),sf=x.seasonForm(p),n=perfsAt(p,'club').length+perfsAt(p,'school').length;




if(clubOver(p)&&x.tooYoung(p)){
return caseOf('next',[ovrReq(o,S.callOvr),formReq(p.form,S.callForm)]);
}
if(x.tooYoung(p))return prodigyCase(p);
if(clubOver(p)){
var sn=(p.stats&&Array.isArray(p.stats.log)?p.stats.log:[]).filter(function(e){return e&&e.season===p.season;}).length;
return best([caseOf('offer',[ovrReq(o,S.domOfferAlways)]),caseOf('offerS',[ovrReq(o,S.domOfferOvr),perfReq(sf,sn,S.domOfferForm,'This season')])]);
}
return best([
caseOf('end',[ovrReq(o,S.endCallOvr),formReq(p.form,S.endCallForm)]),
caseOf('season',[ovrReq(o,S.endCallOvrForm),perfReq(sf,n,S.endCallFormHigh)]),
caseOf('offer',[ovrReq(o,S.domOfferAlways)])
]);
}

function draftCase(p){
var x=X(),D=TUNE.draft,I=p.intl,perfs=perfsAt(p,'domestic','nt20'),o=x.selOvr(p);
var uncapped=I.status==='none'&& !(I.caps&&(I.caps.T20I||I.caps.ODI||I.caps.Test));

var lo=Math.min(D.minAge,x.frAge?x.frAge(p):D.minAge);
return caseOf('draft',[
flag('age',num(p.age,18)<=D.maxAge&&num(p.age,18)>=lo,'AGE '+lo+'\u2013'+D.maxAge,'The draft\'s uncapped picks are '+lo+' to '+D.maxAge+'.'),
flag('flag',uncapped,'UNCAPPED','Uncapped players only.'),
flag('flag',o<num(sel().frOfferOvr,64),'OFFERS DUE','Over the franchises\' own bar: the season\'s offers come anyway.'),
countReq('games',perfs.length,D.games,'domestic T20|domestic T20s'),
perfReq(mean(perfs),perfs.length,D.perf,'The domestic T20s'),
formReq(p.form,D.form),
ovrReq(o,D.ovr)
]);
}
function frCase(p){
var x=X(),S=sel(),o=x.selOvr(p)+yEdge(p),dom= !!(x.activeContract(p,'domestic')||x.activeContract(p,'domestic',p.season+1));
if(!dom)return caseOf('province',[flag('flag',false,'A PROVINCE FIRST','The franchises sign from the domestic game: a province first.')]);
var df=x.domesticForm(p),dn=perfsAt(p,'domestic').length;
var draft=draftCase(p);
return best([
caseOf('offer',[ovrReq(o,S.frOfferAlways)]),
caseOf('season',[ovrReq(o,S.frOfferOvr),perfReq(df,dn,S.frOfferForm,'The domestic season')]),
caseOf('repl',[ovrReq(o,S.frReplOvr),formReq(p.form,S.frReplForm)]),
draft.reqs[0].ok&&draft.reqs[1].ok&&draft.reqs[2].ok?draft:null
]);
}


function pathOf(p){
if(!isObj(p.path))p.path={v:1,fast:[]};
if(!Array.isArray(p.path.fast))p.path.fast=[];
return p.path;
}

function ensure(p){
if(!p||p.path===undefined)return;
if(!isObj(p.path)|| !Array.isArray(p.path.fast)){delete p.path;return;}
p.path.fast=p.path.fast.filter(function(f){return isObj(f)&&(f.k==='prodigy'||f.k==='draft')&&typeof f.s==='number';}).slice(-6);
}
function fasts(p){return p&&isObj(p.path)&&Array.isArray(p.path.fast)?p.path.fast.slice():[];}

function fastPass(p){return fasts(p).some(function(f){return f.k==='prodigy';});}

function prodigyCall(p){
var x=X();
if(!x|| !p||p.retired||x.schoolNow(p)|| !x.tooYoung(p)||p.custom||x.activeContract(p,'domestic')||x.formOut(p)||x.retiringNow(p))return false;
return prodigyCase(p).ok;
}

function draftCall(p){
var x=X();
if(!x|| !p||p.retired||x.activeContract(p,'franchise')||x.formOut(p)||x.retiringNow(p)||x.fmtRetired(p,'TPL'))return false;
return draftCase(p).ok;
}

function noteFast(p,k,team){
var x=X(),P=pathOf(p);
P.fast.push({k:k,s:p.season,age:p.age,team:team||null});
if(P.fast.length>6)P.fast.shift();
var n=x.nationOf(p).name;
x.addNews(p,'callup',x.pressLine(p,k==='draft'?'fast_draft':'fast_dom',{team:x.teamInfo(team,p)?x.teamInfo(team,p).name:'',age:p.age,nation:n}),'fast');
x.timelineAdd(p,'callup',k==='draft'?'Drafted, uncapped, by '+(x.teamInfo(team,p)||{name:'a franchise'}).name+' at '+p.age
:'Fast-tracked from club cricket to '+(x.teamInfo(team,p)||{name:'the province'}).name+' at '+p.age);
}

function tplSides(p){
var PLg=TC.ProLeagues,refs=null;
try{refs=PLg&&typeof PLg.tplTeams==='function'?PLg.tplTeams(p,p.season):null;}catch(e){refs=null;}
var out=(refs||[]).map(function(r){return PD().franchise(String(r).split(':')[1]);}).filter(Boolean);
return out.length?out:PD().FRANCHISES;
}

function draftContract(p){
var x=X(),D=TUNE.draft,F=tplSides(p),f=F[x.hash(p.id+':draft:'+p.season)%F.length];
return{team:'tpl:'+f.id,teamName:f.name,level:'franchise',salary:econPay(Math.round((D.salary+Math.max(0,x.selOvr(p)-D.ovr)*1500)/500)*500),
promise:'squad',from:p.season,until:p.season+D.length-1,length:D.length,draft:true,
perk:PD().PERKS[x.hash(p.id+f.id+':draft')%PD().PERKS.length]};
}




function aComp(p,season){
var x=X(),D=PD(),codes=D.NATION_CODES.slice(),rng=x.rngFor(p.id+':aser:'+season);
codes.sort(function(a,b){return D.nation(b).strength-D.nation(a).strength||(a<b? -1:1);});
var i=codes.indexOf(p.nation),near=[];
for(var d=1;d<=3;d++){if(codes[i-d])near.push(codes[i-d]);if(codes[i+d])near.push(codes[i+d]);}
var opp=near[Math.floor(rng()*Math.min(near.length,4))]||codes.filter(function(c){return c!==p.nation;})[0];
var rest=codes.filter(function(c){return c!==p.nation&&c!==opp;}),others=[];
for(var j=0;j+1<rest.length;j+=2)others.push([rest[j],rest[j+1],rng()<0.5]);
var women=x.womenOf(p);
return{key:'sa',type:'series',compId:'aser',opp:opp,home:rng()<0.5,games:4,results:[],mode:null,done:false,aside:true,
formats:women?['T20','ODI','ODI','ODI']:['TEST','ODI','ODI','ODI'],plan:PLAN.map(function(x){return x.slice();}),others:others,oth:null};
}

function addA(p){
var cur=p&&p.cur;
if(!cur|| !Array.isArray(cur.windows)||cur.comps.sa|| !X())return false;
ensureData();
cur.comps.sa=aComp(p,cur.season);
var at= -1;
cur.windows.forEach(function(w,k){if(w&&w.id==='test')at=k;});
var win={id:'atour',comp:'sa',status:'pending',involved:null,mode:null,games:0};
if(at<0)cur.windows.push(win);else cur.windows.splice(at+1,0,win);
cur.aw=1;
return true;
}

function testPlayed(p){
var w=null;
(p.cur.windows||[]).forEach(function(y){if(y&&y.id==='test'&& !y.conv)w=y;});
return!!(w&&w.involved);
}


function testWeeks(p){
return(p.cur.windows||[]).some(function(y){return!!(y&&y.id==='test'&&y.involved&&y.status!=='pending');});
}

function aPick(p){
var x=X(),S=sel(),I=p.intl,c=aCase(p);
if(!x||p.retired||x.intlAllRetired(p)||x.retiringNow(p)||x.tooYoung(p)||x.formOut(p))return{mode:null,why:null,case:c};


if(resWait(p))return{mode:null,why:'res',case:c};


if(I.status!=='squad'&&TC.ProU19&&typeof TC.ProU19.holds==='function'&&TC.ProU19.holds(p))return{mode:null,why:'u19',case:c};
if(I.status==='squad'){

var tg=x.testGate(p);
var wait= !testPlayed(p)&&x.natTests(p,p.nation,p.season)&& !x.womenOf(p)&& !x.fmtRetired(p,'TEST')&&tg&& !tg.ok&&tg.why!=='white-ball caps first';
return{mode:wait?'atour':null,why:wait?'test':null,case:c};
}



if(I.status==='dropped'&&testWeeks(p))return{mode:null,why:null,case:c};
if(I.status==='dropped')return{mode:num(p.form,50)>=S.atourForm+TUNE.a.backForm?'atour':null,why:'back',case:c};
return{mode:c.ok?'atour':null,why:c.ok?'pick':null,case:c};
}
var NTH=['1st','2nd','3rd','4th','5th'];


var PLAN=[[0,0],[1,1],[1,5],[2,2]];
function planOf(comp,g){var P=Array.isArray(comp.plan)&&Array.isArray(comp.plan[g])?comp.plan[g]:PLAN[g]||[g,0];return{off:P[0]|0,day:clamp(P[1]|0,0,6)};}

function stageOf(comp,g){
var f=comp.formats&&comp.formats[g]?comp.formats[g]:'ODI',n=0;
for(var k=0;k<=g;k++)if((comp.formats[k]||'ODI')===f)n++;
if(f==='TEST')return'Four-day game';
if(f==='T20')return'A T20';
return(NTH[n-1]||n+'th')+' one-dayer';
}
function formatOf(comp,g){return comp.formats&&comp.formats[g]?comp.formats[g]:'ODI';}

function openA(p,w,comp){
var x=X(),pick=aPick(p),I=p.intl;
w.mode=pick.mode;comp.mode=pick.mode;w.involved= !!pick.mode;w.team='natA:'+p.nation;w.why=pick.why;
if(!w.involved)return null;
I.atours=num(I.atours,0)+1;I.atourSeason=p.season;
var n=x.nationOf(p),opp=PD().nation(comp.opp),host=comp.home?p.nation:comp.opp;
x.addNews(p,'callup',x.pressLine(p,pick.why==='back'?'a_back':pick.why==='test'?'a_test':'a_pick',{opp:opp.name,nation:n.name}),'atour');
x.timelineAdd(p,'callup',n.name+' A tour: '+opp.name+' A'+(comp.home?' at home':' in '+opp.name));
x.emitCallup(p,{level:'A',format:null,team:'natA:'+p.nation,teamName:n.name+' A',host:host,squad:n.name+' A squad v '+opp.name+' A',opp:comp.opp,
a:{why:pick.why,formats:comp.formats.slice(),home: !!comp.home}});
return pick.mode;
}

function simOthers(p,comp,rng){
var x=X();
if(comp.oth|| !Array.isArray(comp.others))return;
comp.oth=comp.others.map(function(pr){
var a='natA:'+pr[0],b='natA:'+pr[1],wa=0,wb=0,dr=0;
for(var g=0;g<comp.games;g++){
if(formatOf(comp,g)==='TEST'&&rng()<TUNE.a.draw){dr++;continue;}
var win=x.simWinner(a,b,rng,pr[2]);
if(win===a)wa++;else if(win===b)wb++;else dr++;
}
return{a:pr[0],b:pr[1],wa:wa,wb:wb,d:dr};
});
}

function simGame(p,comp,g,rng){
if(formatOf(comp,g)==='TEST'&&rng()<TUNE.a.draw)return'draw';
return X().simWinner('natA:'+p.nation,'natA:'+comp.opp,rng,comp.home)||'tie';
}

function closeA(p,w,comp){
var x=X(),n=x.nationOf(p),s=comp.summary||{us:0,them:0,drawn:0},D=PD();
var lines=(comp.oth||[]).slice(0,3).map(function(r){
var A=D.nation(r.a),B=D.nation(r.b);
return r.wa===r.wb?A.short+' A '+r.wa+'\u2013'+r.wb+' '+B.short+' A':(r.wa>r.wb?A.short+' A beat '+B.short+' A '+r.wa+'\u2013'+r.wb:B.short+' A beat '+A.short+' A '+r.wb+'\u2013'+r.wa);
});
if(p.intl.status!=='squad'||w.involved){
var mine=n.name+' A '+s.us+'\u2013'+s.them+' '+D.nation(comp.opp).name+' A'+(s.drawn?' ('+s.drawn+' drawn)':'');
x.addNews(p,'world','THE A TOURS: '+mine+(lines.length?'. Elsewhere: '+lines.join(', '):'')+'.','atour');
}
if(w.involved&&aEdge(p)>=1.5&&p.intl.status!=='squad')x.addNews(p,'press',x.pressLine(p,'a_case',{nation:n.name}),'atour');
}













var SENIOR={domestic:1,franchise:1,A:1};
var ORD=['','First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth','Tenth'];
function kinds(p){var r=String(p.role||'');return r.indexOf('allrounder')===0?['bat','bowl']:r==='pace'||r==='spin'?['bowl']:['bat'];}
function trade(p){var r=String(p.role||'');return r.indexOf('allrounder')===0?'allrounder':r==='keeper'?'keeper':r==='pace'||r==='spin'?'bowler':'batter';}

function nice(s){return String(s||'').toLowerCase().replace(/(^|[\s\-\u2019'])([a-z])/g,function(m,a,b){return a+b.toUpperCase();});}

function seniorLog(p){
var log=p&&p.stats&&Array.isArray(p.stats.log)?p.stats.log:[],out=[];
for(var i=log.length-1;i>=0;i--)if(log[i]&&SENIOR[log[i].level])out.push(log[i]);
return out;
}

function numbers(list){
var b={n:0,outs:0,runs:0,avg:null},w={n:0,runs:0,wkts:0,avg:null};
list.forEach(function(e){
if(e.bat){
var inns=Array.isArray(e.bat.inns)&&e.bat.inns.length?e.bat.inns:[[e.bat.runs,e.bat.balls,e.bat.notOut?1:0]];
inns.forEach(function(v){b.n++;b.runs+=num(v[0],0);if(!v[2])b.outs++;});
}
if(e.bowl&&num(e.bowl.balls,0)>0){w.n+=e.bowl.balls;w.runs+=num(e.bowl.runs,0);w.wkts+=num(e.bowl.wkts,0);}
});
if(b.n)b.avg=r1(b.runs/Math.max(1,b.outs));
if(w.n)w.avg=r1(w.runs/Math.max(1,w.wkts));
return{bat:b,bowl:w};
}
function diffOf(p){var P=Pro();try{return P&&typeof P.difficulty==='function'?P.difficulty(p):'normal';}catch(e){return'normal';}}


function markOf(p,k,before){
var R=TUNE.rival,d=diffOf(p),s=num(X().nationOf(p).strength,0.5),bat=k==='bat',ease=num(R.ease[d],0);
var nom=bat?num(R.bat[d],R.bat.normal)+R.batK*s:num(R.bowl[d],R.bowl.normal)-R.bowlK*s,mark,mine=before[k],own=null;
if(trade(p)==='allrounder')nom*=bat?R.ar.bat:R.ar.bowl;
mark=nom;
if(ease>0&&mine.avg!==null&&mine.n>=(bat?R.minInns:R.minBalls)){
own=mine.avg;
mark=bat?Math.max(nom*R.floor,Math.min(nom,own*(1+ease))):Math.min(nom/R.floor,Math.max(nom,own*(1-ease)));
}
return{mark:r1(mark),nominal:r1(nom),own:own,eased:Math.abs(mark-nom)>0.05};
}


function men(p){
var x=X(),R=TUNE.rival,t=trade(p),sq=null,side=[],queue=[],used={},i;
try{sq=typeof x.realSquad==='function'?x.realSquad(p):null;}catch(e){sq=null;}
var want=t==='allrounder'? /all/ :t==='keeper'? /keep/ :t==='bowler'? /bowl/ : /bat/;
used[upper(p.name)]=1;
(sq||[]).forEach(function(m){
if(m&&m.name&&want.test(String(m.role||''))&&side.length<R.places&& !used[upper(m.name)]){used[upper(m.name)]=1;side.push({name:nice(m.short||m.name),short:upper(m.short||m.name)});}
});
var made=function(key){
var nm=null;
for(var tries=0;tries<6;tries++){
nm=typeof x.nameFor==='function'?x.nameFor(p,p.id+':'+key+':'+tries):null;
if(!nm)return{name:'The other man',short:'THE OTHER MAN'};
if(!used[upper(nm)])break;
}
used[upper(nm)]=1;
return{name:nm,short:upper(typeof x.shortName==='function'?x.shortName(nm):nm.split(' ').pop())};
};
var places=side.length?side.length:t==='keeper'?1:t==='allrounder'?2:R.places;
for(i=side.length;i<places;i++)side.push(made('side'+i));
for(i=0;i<R.queue.length;i++)queue.push(made('queue'+i));
return{side:side,queue:queue};
}



function rivalOf(p){
var x=X(),R=TUNE.rival;
if(!x|| !p|| !p.intl||p.intl.status==='squad'||p.intl.status==='dropped')return null;
var L=seniorLog(p),now=numbers(L.slice(0,R.win)),before=numbers(L.slice(R.win)),who=men(p).side;
var parts=kinds(p).map(function(k){
var m=markOf(p,k,before),mine=now[k],bat=k==='bat',min=bat?R.minInns:R.minBalls,enough=mine.n>=min&&mine.avg!==null;
var ok=enough&&(bat?mine.avg>=m.mark:mine.avg<=m.mark),gap=enough?(bat?m.mark-mine.avg:mine.avg-m.mark):0;
var prog=ok?1: !enough?clamp(mine.n/min,0,0.99)*0.5:clamp(1-gap/Math.max(1,m.mark*R.span),0,0.99);
return{k:k,mark:m.mark,nominal:m.nominal,own:m.own,eased:m.eased,have:enough?mine.avg:null,n:mine.n,min:min,enough:enough,ok:ok,prog:Math.round(prog*100)/100};
});

var part=parts[0];
parts.forEach(function(q){if((!q.ok&&part.ok)||(q.ok===part.ok&&q.prog<part.prog))part=q;});
var man=who[who.length-1];
return{name:man.name,short:man.short,parts:parts,part:part,both:parts.length>1,ok:part.ok,enough:part.enough};
}

function rivalReq(p){
var rv=rivalOf(p),R=TUNE.rival;
if(!rv)return null;
var q=rv.part,bat=q.k==='bat',place=bat?(trade(p)==='keeper'?'the gloves':'the last batting place'):'the last bowling place',short,text;
var his=bat?'He averages '+q.mark:'His wickets cost '+q.mark+' each';
if(!q.enough){
var left=bat?Math.max(1,q.min-q.n):Math.max(1,Math.ceil((q.min-q.n)/6));
short=left+' MORE '+(bat?'INNINGS':left===1?'OVER':'OVERS');
text=rv.name+' holds '+place+'. '+his+'. The selectors want '+(bat?word(q.min)+' innings':word(Math.round(q.min/6))+' overs')+' from you before they compare the two of you.';
}else if(q.ok){
short='AHEAD OF '+rv.short;
text=(bat?'You average '+q.have+' to '+rv.name+'\u2019s '+q.mark:'Your wickets cost '+q.have+' each to '+rv.name+'\u2019s '+q.mark)+' over your last '+word(R.win)+' senior matches: ahead of the man in possession.';
}else{
short=(bat?'OUT-AVERAGE ':'OUT-BOWL ')+rv.short;
text=rv.name+' holds '+place+'. '+his+'; '+(bat?'you average '+q.have:'yours cost '+q.have)+' over your last '+word(R.win)+' senior matches. '+
(bat?'Out-average him':'Bowl cheaper than him')+' and the place is yours.'+(q.eased?' He is only just ahead of your own record: a slightly better run does it.':'');
}
if(rv.both){
var oth=rv.parts[0]===q?rv.parts[1]:rv.parts[0];
text+=q.ok?' Ahead with bat and ball.':' An all-rounder has to beat him with bat and ball'+(oth.ok?': with the '+(oth.k==='bat'?'bat':'ball')+' you already do.':'.');
}

var chip=function(c){return{k:'rival',ok:c.ok,label:(c.k==='bat'?'AVG':'BOWL AVG')+' v '+rv.short,val:(c.have===null?'\u2014':c.have.toFixed(1))+' v '+c.mark.toFixed(1)};};
var mine=chip(q);
return{k:'rival',have:q.have===null?0:q.have,need:q.mark,ok:q.ok,prog:q.prog,short:short,text:text,
label:mine.label,val:mine.val,chips:rv.both?rv.parts.map(chip):null};
}



function boardOf(p,nc){
var rv=rivalOf(p),x=X(),R=TUNE.rival;
if(!rv|| !nc)return null;
var M0=men(p),q=rv.part,bat=q.k==='bat',places=M0.side.length,t=trade(p);
var seed=p.id+':'+p.season+':'+Math.floor(num(p.stats&&p.stats.matches,0)/R.beat),j=function(key){return(x.hash(seed+':'+key)%1000)/1000-0.5;};
var avgAt=function(f){return r1(bat?q.mark*f:q.mark/f);};
var side=M0.side.map(function(m,i){
var last=i===places-1;
return{name:m.name,short:m.short,me:false,side:true,rival:last,pct:1,avg:last?q.mark:avgAt(1+R.above*(places-1-i)+0.03+0.04*(j('s'+i)+0.5))};
});
var queue=M0.queue.map(function(m,i){
var pct=clamp(R.queue[i]+R.jitter*j('q'+i),0.2,0.97);
return{name:m.name,short:m.short,me:false,side:false,rival:false,pct:Math.round(pct*100)/100,avg:avgAt(0.62+0.36*pct)};
});
var me={name:p.name,short:'YOU',me:true,side: !!nc.ok,rival:false,pct:nc.ok?1:Math.min(0.99,nc.pct),avg:q.have};
var rows;
if(nc.ok){
var out=side.pop();
out.side=false;out.pct=0.98;
rows=side.concat([me,out],queue);
}else{
queue.push(me);
queue.sort(function(a,b){return b.pct-a.pct||(a.me?1:b.me? -1:0);});
rows=side.concat(queue);
}
var place=0;
rows.forEach(function(r,i){r.place=i+1;if(r.me)place=i+1;});
var off=Math.max(0,place-places);
var what=t==='keeper'?'the gloves':places===1?'the '+(t==='allrounder'?'all-rounder\u2019s':t==='bowler'?'bowling':'batting')+' place'
:'the '+word(places)+' '+(t==='allrounder'?'all-rounders\u2019':t==='bowler'?'bowling':'batting')+' places';
var line=nc.ok?'The selectors have you ahead of '+rv.name+' for the next squad.'
:(ORD[place]||'No. '+place)+' in the selectors\u2019 order for '+what+'. '+rv.name+' holds '+(places===1?'it':'the last one')+'.';
return{title:'THE SELECTORS\u2019 ORDER',col:bat?'AVG':'BOWL AVG',rows:rows,place:place,of:rows.length,places:places,off:off,
head:nc.ok?'IN THE NEXT SQUAD':off===1?'ONE PLACE FROM A CAP':upper(word(off))+' PLACES FROM A CAP',line:own(line,p),rival:rv};
}

function board(p){var w=watch(p);return w?w.board:null;}


var LABEL={u19:'UNDER-19',province:'PROVINCE',a:'A SIDE',franchise:'FRANCHISE',national:'NATIONAL'};
var WHEN={province:{end:'AT THE CLUB SEASON\u2019S END',season:'AT THE CLUB SEASON\u2019S END',offer:'IN THE OFF-SEASON',offerS:'IN THE OFF-SEASON',prodigy:'NOW: AN EARLY CALL-UP',
next:'CALL-UP EXPECTED EARLY NEXT SEASON'},
franchise:{offer:'IN THE OFF-SEASON',season:'IN THE OFF-SEASON',repl:'AFTER THE DOMESTIC T20S',draft:'AT THE TPL DRAFT'},
a:{a:'THE NEXT A TOUR'},national:{senior:'THE NEXT SQUAD',direct:'THE NEXT SQUAD',recall:'THE NEXT SQUAD',trail:'THE NEXT SQUAD',rival:'THE NEXT SQUAD'},
u19:{u19:'THE NEXT YOUTH SQUAD'}};
var FAR_LINE='Keep scoring. They haven\u2019t noticed yet.';
function row(id,team,c,p){
var b=c.binding,far=c.pct<M.far;
var short=c.ok?(c.route==='next'?'NEXT SEASON':'IN THE FRAME'):far?'NOT YET':b?b.short:'';
var text=c.ok?(c.route==='next'?'Call-up expected early next season: the province picks from 17.'
:'In the frame: '+(WHEN[id]&&WHEN[id][c.route]?WHEN[id][c.route].toLowerCase():'the next call')+'.')
:b?b.text:'';
if(!c.ok&&c.route==='next'&& !far)text+=' The province picks from 17: early next season, if it holds.';
if(!c.ok&&far)text=(b?b.text+' ':'')+FAR_LINE;
return{id:id,label:LABEL[id],team:team,pct:c.ok?1:c.pct,met:c.ok,cusp: !c.ok&&c.pct>=M.cusp,far:far,short:short,text:own(text,p),route:c.route,
when:WHEN[id]?WHEN[id][c.route]||null:null,reqs:c.reqs};
}


function watch(p){
var x=X();
if(!x|| !p|| !p.contracts|| !p.intl||p.retired||x.schoolNow(p))return null;
ensureData();
var I=p.intl,rows=[],n=x.nationOf(p),allOut=x.intlAllRetired(p),bd=null;
try{

var yc=u19Case(p);
if(yc)rows.push(row('u19',n.name+' U19',yc,p));
if(!x.activeContract(p,'domestic'))rows.push(row('province',x.teamInfo('dom:'+p.home,p)?x.teamInfo('dom:'+p.home,p).name:'The province',domCase(p),p));
var aDone=I.status==='squad'||I.atourSeason===p.season||aPlayed(p);
if(!aDone&& !allOut&& !resWait(p)&&x.activeContract(p,'domestic')&&I.status!=='dropped'){
var ac=aCase(p);
if(x.tooYoung(p))ac=caseOf('a',[flag('age',false,'AT 17','The A side picks from 17.')].concat(ac.reqs));
rows.push(row('a',n.name+' A',ac,p));
}
if(!x.activeContract(p,'franchise')&& !x.fmtRetired(p,'TPL'))rows.push(row('franchise','Premier T20 League',frCase(p),p));
if(I.status!=='squad'&& !allOut){
var nc=natCase(p),alt=nc.other||null;
if(x.tooYoung(p))nc=caseOf(nc.route,[flag('age',false,'AT 17','The national selectors pick from 17.')].concat(nc.reqs));


var gw=null;
try{gw=TC.ProXroads&&typeof TC.ProXroads.gateWhy==='function'?TC.ProXroads.gateWhy(p):null;}catch(eG){gw=null;}
if(gw)nc=caseOf(nc.route,[flag('flag',false,gw.short,gw.text)].concat(nc.reqs));
var r=row('national',n.name,nc,p);
if(gw){r.short=gw.short;r.text=own(gw.text,p);r.far=false;r.cusp=false;}
if(I.status==='dropped'){r.label='RECALL';}
rows.push(r);
bd=gw?null:boardOf(p,nc);
if(bd)bd.other=alt;
}
}catch(e){return null;}
if(!rows.length)return null;
var far=rows.every(function(r){return r.far;});
return{title:'SELECTORS ARE WATCHING',rows:rows,far:far,line:far?FAR_LINE:null,injured: !!x.formOut(p),board:bd};
}

function resWait(p){var R=TC.ProXroads;try{return!!(R&&typeof R.aGate==='function'&&R.aGate(p));}catch(e){return false;}}
function aPlayed(p){var L=p.stats&&p.stats.lines;for(var k in L)if(k.split('|')[1]==='A'&&L[k].m>0)return true;return false;}

TC.ProPathway={
VERSION:1,TUNE:TUNE,LINES:LINES,ensureData:ensureData,ensure:ensure,

natCase:natCase,aCase:aCase,domCase:domCase,u19Case:u19Case,yEdge:yEdge,prodigyCase:prodigyCase,frCase:frCase,draftCase:draftCase,aEdge:aEdge,selO:selO,
expMatches:expMatches,bigDaysForm:bigDaysForm,bigDaysPerf:bigDaysPerf,

fastPass:fastPass,prodigyCall:prodigyCall,draftCall:draftCall,noteFast:noteFast,draftContract:draftContract,fasts:fasts,

aComp:aComp,addA:addA,aPick:aPick,resWait:resWait,openA:openA,simOthers:simOthers,simGame:simGame,closeA:closeA,stageOf:stageOf,formatOf:formatOf,planOf:planOf,

watch:watch,FAR_LINE:FAR_LINE,LABEL:LABEL,

rivalOf:rivalOf,rivalReq:rivalReq,board:board,markOf:markOf,numbers:numbers
};
})(typeof window!=='undefined'?window:globalThis);
