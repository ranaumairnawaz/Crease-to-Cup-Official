
































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var LOOK=6;


var WORDS={
label:'THE BIG ONE',

line:'{word} v {opp}, {away}. {why}',
lineOpp:'{opp}, {away}. {why}',
away:{0:'next',1:'after this one',n:'{n} matches away'},
word:{
final:'the final',semi:'the semi-final',qf:'the quarter-final',bigmatch:'the Big Match',decider:'the series decider',
test1:'the first Test',cap:'your first {cap}',debut:'your first match for {team}',rival:'',race:''
},
why:{
final:'Win it and the trophy is yours.',
semi:'Win it and you are in the final.',
qf:'Win it and you are in the semi-finals.',
bigmatch:'Three days against the school\'s old rival.',
decider:'The series is level. This one settles it.',
test1:'The series starts here.',
cap:'Your first {cap} cap for {nation}.',
debut:'A new level. Your new team-mates have never seen you bat.',
debutBowl:'A new level. Your new team-mates have never seen you bowl.',
rival:'{rival}, your rival, plays for them.',
race:'{race}'
},

end:{
kicker:'SEASON {n} · DONE',
title:'YOUR FIRST SEASON',
sub:'{m} {matches} · {runs} {runsW} · {wkts} {wktsW}',
foot:'Season {next} is next. Same save, same kit bag.',

rival:'THE RIVAL',lost:'THE ONE THAT GOT AWAY',trophy:'THE TROPHY',drawn:'THE BIG MATCH',bowler:'THE BOWLER TO BEAT',
reach:'WITHIN REACH',mark:'THE NEXT MARK',next:'NEXT SEASON',
rivalOut:'{rival} got you out {times}. {He} plays for {team}.',
rivalRuns:'You took {runs} runs off {rival}. {He} plays for {team}.',
rivalBat:'{rival} scored {runs} off your bowling. {He} plays for {team}.',
rivalGot:'You got {rival} out {times}. {He} plays for {team}.',
bigLost:'The Big Match: {result}. It still stings.',
bigDrawn:'The Big Match was drawn. Neither school can brag about it.',
missed:'{champ} won the {comp}. {team} finished {pos}.',
missedKo:'{champ} won the {comp}. {team} lost the {stage}.',
won:'{team} won the {comp}. You start next season with a winner\'s medal.',
nemesis:'{rival} got you out {times}, more than any other bowler.',
fifty:'Your best score is {hs}. {left} more and it is your first fifty.',
hundred:'Your best score is {hs}. {left} more and it is your first hundred.',
fivefor:'Your best bowling is {w} for {r}. One more wicket and it is a five-for.',
runsTo:'{left} {runsW} to {mark} career runs.',
wktsTo:'{left} {wktsW} to {mark} career wickets.',
clubGoal:'You join a club. The coach\'s goal: {n} {unit} in the season.',
schoolGoal:'The coach\'s goal for next season: {n} {unit}.',
letter:'The selectors send a letter with three goals. You pick one.'
},


review:{
kicker:'THE SEASON REVIEW',
title:'SEASON {n}',
first:'YOUR FIRST SEASON',
m:'MATCHES',runs:'RUNS',wkts:'WICKETS',hs:'HIGH SCORE',bb:'BEST BOWLING',
goal:'THE SEASON GOAL',met:'MET',missed:'MISSED',
goalMissed:'{goal}. You finished on {have}.',
honours:'HONOURS',
money:'THE MONEY',
moneyLine:'{net} this season · {bank} in the bank',
moneyFlat:'Nothing in, nothing out · {bank} in the bank',
deal:'A bat deal is on the table: MONEY, then SPONSORS.',
deals:'{n} bat deals are on the table: MONEY, then SPONSORS.',
offers:'Next: {n} {offers} on the table.',
noOffers:'Season {next} is next. Same save, same kit bag.'
},

central:{
label:'THE CENTRAL CONTRACT',
retained:'RETAINED · ONE SEASON',
retainedT:'The board keeps you on its list: {pay} for next season.',
not:'NOT RETAINED',
notT:'Your name is not on the board\'s new list.'
}
};
var KINDS=['final','semi','qf','bigmatch','decider','test1','cap','debut','rival','race'];


var RACE_ON={tieIn:1,decider:1,winIn:1,mustWin:1,level:1,clinch:1,save:1};


function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function str(v){return v===null||v===undefined?'':String(v);}
function arr(v){return Array.isArray(v)?v:[];}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function Pro(){return TC.Pro||null;}
function St(){return TC.ProStories||null;}
function call(o,fn,args,def){
try{return o&&typeof o[fn]==='function'?o[fn].apply(o,args||[]):def;}catch(e){return def;}
}
function fill(t,v,who){
var s=str(t).replace(/\{(\w+)\}/g,function(m,k){return v&&v[k]!==undefined&&v[k]!==null?String(v[k]):m;});
return TC.Pron&&typeof TC.Pron.fill==='function'?TC.Pron.fill(s,who||'m'):s;
}
function commas(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function plural(n,one,many){return n===1?one:many;}
function timesWord(n){return n===1?'once':n===2?'twice':n+' times';}
function ordinal(n){var t=n%100,s=(t>=11&&t<=13)?'th':['th','st','nd','rd'][n%10]||'th';return n+s;}
function teamName(p,ref){var i=call(Pro(),'teamInfo',[ref,p],null);return i&&i.name?str(i.name):'';}
function capLabel(f){return f==='ODI'?'ODI':f==='TEST'?'Test':'T20I';}
function nationName(p){var D=TC.ProData,n=null;try{n=D&&typeof D.nation==='function'?D.nation(p.nation):null;}catch(e){n=null;}return n?n.name:str(p.nation);}
function bowlsMost(p){return p&&(p.role==='pace'||p.role==='spin');}



function playedAt(p,level){
var L=p&&p.stats&&p.stats.lines;
if(!isObj(L))return false;
for(var k in L)if(Object.prototype.hasOwnProperty.call(L,k)&&k.split('|')[1]===level&&num(L[k]&&L[k].m,0)>0)return true;
return false;
}
function capped(p,format){return!!(p&&p.intl&&p.intl.caps&&p.intl.caps[capLabel(format)]);}


function kindOf(p,fx,i,rv){
if(!fx)return null;
if(fx.ko==='final')return'final';
if(fx.ko==='semi')return'semi';
if(fx.ko)return'qf';
if(fx.level==='school'&&fx.format==='TEST'&& /big match/i.test(str(fx.stage)))return'bigmatch';
if(i===0){
var B=call(TC.ProSelect,'big',[p,fx],null);
if(B&&B.kind==='decider')return'decider';
}
if(fx.level==='international'&& !capped(p,fx.format))return'cap';
if(fx.level==='international'&&fx.format==='TEST'&&fx.gameNo===0)return'test1';
if(fx.level!=='school'&&fx.level!=='international'&& !playedAt(p,fx.level))return'debut';
if(rv&&rv.ref&&fx.opp===rv.ref)return'rival';
return null;
}

function raceLine(p){
var st=call(Pro(),'matchStakes',[p],null),q=st&&st.qual;
if(!q||q.dead|| !RACE_ON[q.status]|| !q.line)return null;
var t=str(q.line).toLowerCase().replace(/(^|[.!?]\s+)([a-z])/g,function(m,a,b){return a+b.toUpperCase();});
return/[.!?]$/.test(t)?t:t+'.';
}
function awayWord(n){
var A=WORDS.away;
return n===0?A[0]:n===1?A[1]:fill(A.n,{n:n});
}

function next(p){
if(!p||p.retired|| !p.cur||p.cur.ended|| !Array.isArray(p.cur.queue)|| !p.cur.queue.length)return null;
var rv=call(St(),'rival',[p],null),q=p.cur.queue,n=Math.min(LOOK,q.length),out0= !!call(Pro(),'absentFor',[p,q[0]],null);


var race=out0?null:raceLine(p),k0=out0?null:kindOf(p,q[0],0,rv);
for(var i=0;i<n;i++){
var fx=q[i];
if(i===0&&out0)continue;
var kind=i===0&&race&&(!k0||k0==='rival'||k0==='debut')?'race':kindOf(p,fx,i,rv);
if(!kind)continue;
var opp=teamName(p,fx.opp)||'them',team=teamName(p,fx.team)||'your side';
var v={cap:capLabel(fx.format),team:team,nation:nationName(p),rival:rv?str(rv.name):'',opp:opp};
var word=fill(WORDS.word[kind],v);
var whyT=kind==='debut'&&bowlsMost(p)?WORDS.why.debutBowl:WORDS.why[kind];
if(kind==='race')v.race=race;
var why=fill(whyT,v,rv||'m');
var text=fill(word?WORDS.line:WORDS.lineOpp,{word:word,opp:opp,away:awayWord(i),why:why});
return{kind:kind,away:i,key:fx.key,opp:fx.opp,oppName:opp,word:word,why:why,text:text.charAt(0).toUpperCase()+text.slice(1)};
}
return null;
}

function line(p){
var b=next(p);
return b?{label:WORDS.label,text:b.text,kind:b.kind,away:b.away}:null;
}



function endDue(p){
if(!p||p.retired||num(p.season,0)!==1|| !p.cur|| !p.cur.ended)return false;
return!(p.flags&&p.flags.s1end);
}
function endSeen(p){
if(!p)return false;
if(!isObj(p.flags))p.flags={};
p.flags.s1end=1;
return true;
}

function seasonLine(p,season){
var S=p&&p.stats&&isObj(p.stats.seasons)?p.stats.seasons[season]:null,c=careerLine(p,S),m=0;
if(isObj(S))for(var k in S)if(Object.prototype.hasOwnProperty.call(S,k))m+=num(S[k]&&S[k].m,0);
return{m:m,runs:c.runs,wkts:c.wkts};
}
function careerLine(p,lines){
var out={runs:0,wkts:0,hs:0,h50:0,h100:0,w5:0,bbW:0,bbR:null};
var L=lines!==undefined?lines:p&&p.stats&&p.stats.lines;
if(!isObj(L))return out;
for(var k in L){
if(!Object.prototype.hasOwnProperty.call(L,k))continue;
var x=L[k]||{},b=x.bat||{},w=x.bowl||{};
out.runs+=num(b.runs,0);out.wkts+=num(w.wkts,0);out.h50+=num(b.c50,0);out.h100+=num(b.c100,0);out.w5+=num(w.w5,0);
if(num(b.hs,0)>out.hs)out.hs=num(b.hs,0);
if(num(w.bbW,0)>out.bbW||(num(w.bbW,0)===out.bbW&&w.bbR!==null&&w.bbR!==undefined&&(out.bbR===null||w.bbR<out.bbR))){out.bbW=num(w.bbW,0);out.bbR=w.bbR;}
}
return out;
}

function pastHook(p){
var E=WORDS.end,rv=call(St(),'rival',[p],null),h=rv&&rv.h2h;
if(rv&&h&&rv.name){
var team=str(rv.team)||teamName(p,rv.ref)||'another side',v={rival:rv.name,team:team,n:num(h.outs,0),times:timesWord(num(h.outs,0)),runs:num(h.runs,0)};
var t=rv.kind==='bowler'?(v.n>0?E.rivalOut:E.rivalRuns):(v.n>0?E.rivalGot:E.rivalBat);
return{id:'past',kind:'rival',label:E.rival,text:fill(t,v,rv)};
}
var pl=arr(p.cur&&p.cur.played),big=null;
pl.forEach(function(x){if(x&& /big match/i.test(str(x.stage)))big=x;});
if(big&& !big.won&& !big.drawn){
var res=str(big.result)||(str(big.oppName)||'They')+' won it';
return{id:'past',kind:'bigmatch',label:E.lost,text:fill(E.bigLost,{result:res})};
}

var comps=p.cur&&isObj(p.cur.comps)?p.cur.comps:{},mine={},won=null,miss=null;
pl.forEach(function(x){if(x&&x.comp)mine[x.comp]=x;});
Object.keys(mine).forEach(function(k){
var c=comps[k],x=mine[k];
if(!c|| !c.champion)return;
var cn=compName(p,k);
if(!cn)return;

var myRef=refOf(p,x);
if(myRef&&c.champion===myRef){if(!won)won={comp:cn,team:teamName(p,myRef)||str(x.team)};return;}
if(!miss)miss={comp:cn,champ:teamName(p,c.champion)||'Someone else',team:teamName(p,myRef)||str(x.team)};
});
if(won)return{id:'past',kind:'won',label:E.trophy,text:fill(E.won,won)};
if(miss){

var exit=null;
arr(p.cur.exits).forEach(function(e){if(e&&e.text&&str(e.comp).replace(/^the /i,'')===miss.comp)exit=e;});
var et=exit?str(exit.text):'',pos=(/: (\d+(?:st|nd|rd|th)) in the (?:table|group|league)/.exec(et)||[])[1],stage=(/: lost the ([\w -]+)\./.exec(et)||[])[1];
if(pos)return{id:'past',kind:'missed',label:E.lost,text:fill(E.missed,{champ:miss.champ,comp:miss.comp,team:miss.team,pos:pos})};
if(stage)return{id:'past',kind:'missed',label:E.lost,text:fill(E.missedKo,{champ:miss.champ,comp:miss.comp,team:miss.team,stage:stage})};
}
if(big&&big.drawn)return{id:'past',kind:'bigdrawn',label:E.drawn,text:E.bigDrawn};
var hh=arr(call(St(),'h2h',[p],[])),nem=null;
hh.forEach(function(r){if(r&&r.kind==='bowler'&&num(r.outs,0)>=2&&(!nem||r.outs>nem.outs))nem=r;});
var second=0;
hh.forEach(function(r){if(r&&r!==nem&&r.kind==='bowler'&&num(r.outs,0)>second)second=num(r.outs,0);});
if(nem&&second<=1)return{id:'past',kind:'nemesis',label:E.bowler,text:fill(E.nemesis,{rival:nem.name,times:timesWord(nem.outs)},nem)};
return null;
}
function compName(p,key){
var c=p.cur&&p.cur.comps?p.cur.comps[key]:null,D=TC.ProData,id=c&&c.compId,cd=null;
try{cd=id&&D&&D.COMPETITIONS?D.COMPETITIONS[id]:null;}catch(e){cd=null;}
var n='';
arr(call(Pro(),'tables',[p],[])).forEach(function(t){if(!n&&t&&t.key===key&&t.name)n=str(t.name);});
return str(n||(cd&&cd.name)||'').replace(/^the /i,'');
}

function refOf(p,x){
var c=p.cur&&p.cur.comps?p.cur.comps[x.comp]:null,out=null;
var con=p.contracts||{};
['club','domestic','franchise'].forEach(function(k){var r=con[k]&&con[k].team;if(!out&&r&&c&&arr(c.teams).indexOf(r)>=0)out=r;});
if(!out&&p.school&&p.school.ref&&c&&arr(c.teams).indexOf(p.school.ref)>=0)out=p.school.ref;
return out;
}

function reachHook(p){
var E=WORDS.end,c=careerLine(p),bats= !bowlsMost(p),bowls=p.role!=='batter'&&p.role!=='keeper';
if(bats&& !c.h50&& !c.h100&&c.hs>=35&&c.hs<50)return{id:'reach',kind:'fifty',label:E.reach,text:fill(E.fifty,{hs:c.hs,left:50-c.hs})};
if(bats&& !c.h100&&c.hs>=75&&c.hs<100)return{id:'reach',kind:'hundred',label:E.reach,text:fill(E.hundred,{hs:c.hs,left:100-c.hs})};
if(bowls&& !c.w5&&c.bbW===4&&c.bbR!==null)return{id:'reach',kind:'fivefor',label:E.reach,text:fill(E.fivefor,{w:c.bbW,r:c.bbR})};
var g=call(TC.ProStats,'nextGoal',[{runs:bowlsMost(p)?0:c.runs,wkts:bowls?c.wkts:0}],null);

var lab=g&&g.left<=g.mark/4?E.reach:E.mark;
if(g&&g.id==='runs')return{id:'reach',kind:'runs',label:lab,text:fill(E.runsTo,{left:commas(g.left),mark:commas(g.mark),runsW:plural(g.left,'run','runs')})};
if(g&&g.id==='wkts')return{id:'reach',kind:'wkts',label:lab,text:fill(E.wktsTo,{left:g.left,mark:commas(g.mark),wktsW:plural(g.left,'wicket','wickets')})};
return null;
}

function nextHook(p){
var E=WORDS.end,G=TC.ProGoals;
if(!G)return null;
var age=num(p.age,18)+1,from=num(G.FROM_AGE,17);
if(age<from&& !isObj(p.custom)&& !(isObj(p.challenge)&&p.challenge.id)&&typeof G.schoolGoal==='function'){
var q={};
for(var k in p)if(Object.prototype.hasOwnProperty.call(p,k))q[k]=p[k];
q.age=age;
var o=null;
try{o=G.schoolGoal(q);}catch(e){o=null;}
if(o&&o.n){
var unit=o.k==='wkts'?plural(o.n,'wicket','wickets'):plural(o.n,'run','runs');
return{id:'next',kind:'coach',label:E.next,text:fill(p.stage==='school'&&age===16?E.clubGoal:E.schoolGoal,{n:o.n,unit:unit})};
}
}
if(age>=from)return{id:'next',kind:'letter',label:E.next,text:E.letter};
return null;
}

function hooks(p){
if(!p|| !p.cur)return null;
var E=WORDS.end,season=num(p.season,1),s=seasonLine(p,season),list=[];
[pastHook,reachHook,nextHook].forEach(function(fn){
var x=null;
try{x=fn(p);}catch(e){x=null;}
if(x&&x.text)list.push(x);
});
if(!list.length)return null;
return{
season:season,
kicker:fill(E.kicker,{n:season}),
title:E.title,
sub:fill(E.sub,{m:s.m,matches:plural(s.m,'match','matches'),runs:commas(s.runs),runsW:plural(s.runs,'run','runs'),wkts:s.wkts,wktsW:plural(s.wkts,'wicket','wickets')}),
hooks:list.slice(0,3),
foot:fill(E.foot,{next:season+1})
};
}






function reviewDue(p){
if(!p||p.retired|| !p.cur|| !p.cur.ended)return false;
return!(p.flags&&num(p.flags.rv,0)===num(p.season,0));
}
function reviewSeen(p){
if(!p)return false;
if(!isObj(p.flags))p.flags={};
p.flags.rv=num(p.season,0);
if(num(p.season,0)===1)endSeen(p);
var E=p.economy;
if(isObj(E)&&isObj(E.seen))E.seen.card=num(p.season,0);
return true;
}
function moneyStr(n){
var E=TC.ProEconomy,a=Math.abs(Math.round(num(n,0)));
var t=E&&typeof E.money==='function'?call(E,'money',[a],null):null;
return t||'T$'+commas(a);
}


var FROM_SHORT={prize:'Prize money',potm:'Player of the Match',extras:'Appearances'};
function moneyOf(sm){
if(!isObj(sm))return null;
var R=WORDS.review,n=function(a){return arr(a).length;};
var empty= !n(sm.inn)&& !n(sm.out)&& !n(sm.events)&& !sm.offers&& !(num(sm.net,0)!==0);
if(empty)return null;
var net=num(sm.net,0),bank=moneyStr(num(sm.bal,0));
var line=net===0?fill(R.moneyFlat,{bank:bank}):fill(R.moneyLine,{net:(net>0?'+':'\u2212')+moneyStr(net),bank:bank});
var note=num(sm.offers,0)===1?R.deal:num(sm.offers,0)>1?fill(R.deals,{n:sm.offers}):null;


var from=arr(sm.inn).filter(function(x){return isObj(x)&&num(x.amount,0)>0&&x.label;})
.sort(function(a,b){return num(b.amount,0)-num(a.amount,0);}).slice(0,2)
.map(function(x){return{k:x.k,label:FROM_SHORT[x.k]||String(x.label),amount:moneyStr(num(x.amount,0))};});
return{line:line,note:note,from:from,sm:sm};
}



function central(p){
if(!p|| !p.cur|| !p.cur.ended|| !p.contracts)return null;
var c=p.contracts.central,s=num(p.season,0);
if(!isObj(c)||num(c.from,s+1)>s||(c.until!==null&&c.until!==undefined&&num(c.until,s)<s))return null;
if(c.until===null||c.until===undefined||num(c.until,s)>s)return null;
var C=WORDS.central,of=arr(p.offers).filter(function(o){return o&&o.slot==='central';})[0];
if(of)return{k:'retained',label:C.retained,text:fill(C.retainedT,{pay:moneyStr(num(of.salary,0))})};
return{k:'not',label:C.not,text:C.notT};
}
function review(p,r){
if(!p|| !p.cur)return null;
r=isObj(r)?r:(isObj(p.cur.review)?p.cur.review:{});
var R=WORDS.review,season=num(p.season,1),first=season===1;
var S=p.stats&&isObj(p.stats.seasons)?p.stats.seasons[season]:null,sl=seasonLine(p,season),c=careerLine(p,isObj(S)?S:{});
var bowler=bowlsMost(p),nums=[{k:R.m,v:String(sl.m)}];
if(bowler){nums.push({k:R.wkts,v:String(sl.wkts)});nums.push({k:R.runs,v:commas(sl.runs)});}
else{nums.push({k:R.runs,v:commas(sl.runs)});nums.push({k:R.wkts,v:String(sl.wkts)});}
if(bowler||(!c.hs&&c.bbW))nums.push({k:R.bb,v:c.bbW||c.bbR!==null?c.bbW+'/'+num(c.bbR,0):'-'});
else nums.push({k:R.hs,v:String(c.hs)});
var g=isObj(r.goals)&&r.goals.goal?r.goals:null,goal=null;
if(g)goal={met: !!g.met,label:R.goal+' · '+(g.met?R.met:R.missed),
text:g.met|| !g.have?str(g.goal).replace(/\.$/,'')+'.':fill(R.goalMissed,{goal:str(g.goal).replace(/\.$/,''),have:str(g.have)})};

var honours=arr(r.awards).filter(function(a){return a&&a.name;}).slice(0,3).map(function(a){
var parts=str(a.name).split(' · ');
return{name:parts[0],sub:[parts.slice(1).join(' · '),str(a.text)].filter(Boolean).join(' · ')};
});
var hk=null;
try{hk=hooks(p);}catch(e){hk=null;}
var list=hk?hk.hooks:[];

if(!first&&list.length>1){
var pickH=null;
['reach','past','next'].forEach(function(id){if(!pickH)list.forEach(function(x){if(!pickH&&x.id===id)pickH=x;});});
list=pickH?[pickH]:list.slice(0,1);
}
var nOff=arr(p.offers).length;
return{
season:season,first:first,
kicker:fill(R.kicker,{n:season}),
title:first?R.first:fill(R.title,{n:season}),
nums:nums,goal:goal,honours:honours,
money:moneyOf(r.money),
central:central(p),
hooks:list,
foot:nOff?fill(R.offers,{n:nOff,offers:plural(nOff,'offer','offers')}):fill(R.noOffers,{next:season+1})
};
}

TC.ProBig={WORDS:WORDS,KINDS:KINDS,LOOK:LOOK,next:next,line:line,hooks:hooks,endDue:endDue,endSeen:endSeen,review:review,reviewDue:reviewDue,reviewSeen:reviewSeen,central:central,_ordinal:ordinal,_moneyOf:moneyOf};
})(typeof window!=='undefined'?window:globalThis);
