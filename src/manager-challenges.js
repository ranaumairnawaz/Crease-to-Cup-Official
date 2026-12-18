


















































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
function M(){return TC.Manager||null;}
function X(){var m=M();return m&&m._x?m._x:null;}
function PD(){return TC.ProData||null;}
function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function str(v){return typeof v==='string'?v:'';}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}

var KINDS={up:1,stay:1,trophy:1,top:1,beat:1};
var SEASON_WORDS=['','one season','two seasons','three seasons','four seasons'];
var NUM_WORDS=['no','one','two','three','four','five','six'];





var LIST=[
{id:'giant',title:'A FALLEN GIANT',
story:'A big club, relegated last summer and in debt. The three best players were sold to pay the wages. The trophy cabinet is still the biggest in the league.',
goal:{kind:'up',seasons:2,both:1},
start:{pick:'giant',sell:3,fund: -50000,conf:50,tag:'DIVISION 2 · T$50,000 IN THE RED'}},
{id:'kids',title:'NO MONEY, GOOD KIDS',
story:'A young side, one of the best in Division 2. The chairman calls it a long-term project. He means there is no money.',
goal:{kind:'top',n:2,seasons:3,div:2},
start:{pick:'kids',fund:0,conf:65,tag:'DIVISION 2 · T$0 TO SPEND'}},
{id:'silver',title:'SILVERWARE, NOW',
story:'A strong squad that has not won anything in years. The last coach was sacked by text message. The board wants a trophy this season.',
goal:{kind:'trophy',n:1,seasons:1},
start:{pick:'silver',conf:42,tag:'DIVISION 1 · AN IMPATIENT BOARD'}},
{id:'drop',title:'SAVE US FROM THE DROP',
story:'The weakest squad in Division 1. Everyone expects them to go down, the board included. Prove them wrong for one season.',
goal:{kind:'stay',seasons:1,fmt:'t20'},
start:{pick:'drop',conf:50,tag:'DIVISION 1 · THE WEAKEST SQUAD'}},
{id:'nation',title:'THE MINNOWS',
story:'Your country has no Test status, so the papers call you minnows. The big nations only play you when their calendar has a gap.',
goal:{kind:'beat',n:3,seasons:2},
start:{pick:'nation',tag:'NATIONAL COACH · NO TEST STATUS',needs:'assoc'}},
{id:'oldguard',title:'THE OLD GUARD',
story:'Four of your best players are over 30 and have said this season is their last. Next season you start again without them.',
goal:{kind:'top',n:3,seasons:3,from:2},
start:{pick:'oldguard',conf:60,retire:4,tag:'DIVISION 1 · FOUR RETIRE AFTER SEASON 1'}}
];

function list(){return LIST.slice();}
function get(id){for(var i=0;i<LIST.length;i++)if(LIST[i].id===id)return LIST[i];return null;}


function seasonsWord(n){return SEASON_WORDS[n]||n+' seasons';}
function timesWord(n){return n===1?'once':n===2?'twice':(NUM_WORDS[n]||n)+' times';}
function goalText(g){
var w=g.seasons===1?' this season.':' within '+seasonsWord(g.seasons)+'.';
switch(g.kind){
case'up':return g.both?'Get back into Division 1 in both the T20 and the four-day game'+w:'Win promotion'+w;
case'stay':return g.fmt==='t20'?'Keep the side in Division 1 of the T20 Championship this season.':'Keep the side in Division 1 this season, in both formats.';
case'trophy':return(g.n>1?'Win '+(NUM_WORDS[g.n]||g.n)+' trophies':'Win a trophy')+w;
case'top':return'Finish in the top '+(NUM_WORDS[g.n]||g.n)+(g.any?' of Division ':' of the T20 Championship\'s Division ')+(g.div||1)+
(g.at?' in season '+g.at+'.':g.from?' in season '+g.from+' or '+(g.from+1)+'.':w);
case'beat':return'Beat a Test nation '+timesWord(g.n)+w;
}
return'';
}

function byText(g){var last=g.at||g.seasons;return'BY THE END OF SEASON '+last;}
function natOf(code){var D=PD();return D&&typeof D.nation==='function'?D.nation(code):null;}
function testNation(code){var n=natOf(code);return!!(n&&n.testNation);}
function assocNames(){
var D=PD(),out=[];
((D&&D.NATION_CODES)||[]).forEach(function(c){var n=natOf(c);if(n&& !n.testNation)out.push(n.name);});
return out;
}
function andList(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' or '+a[a.length-1];}

function ok(ch,nation){
if(!ch)return{ok:false,why:'unknown'};
var n=natOf(nation);
if(!n)return{ok:false,why:'nation'};
if(ch.start.needs==='assoc'&&n.testNation)return{ok:false,why:'assoc',line:'For a nation without Test status: '+andList(assocNames())+'. Pick one on step 1.'};
if(ch.start.pick!=='nation'&& !(n.second||[]).length)return{ok:false,why:'div2',line:'Needs a nation with two divisions.'};
return{ok:true};
}
function words(ch,nation){
if(!ch)return null;
var k=ok(ch,nation);
return{id:ch.id,title:ch.title,story:ch.story,goal:goalText(ch.goal),start:ch.start.tag,by:byText(ch.goal),needs:k.ok?null:(k.line||'')};
}


function canStart(){
var F=TC.ManagerFlow;
try{var a=F&&typeof F.access==='function'?F.access():null;return!!(a&&a.owned);}catch(e){return false;}
}



function squadOf(ref){
var x=X(),ids=x?x.rosterOf(ref):[],rows=[];
ids.forEach(function(id){var v=x.pview(id);if(v)rows.push({id:id,w:x.worthOf(v),a:num(v.age,27)});});
rows.sort(function(a,b){return b.w-a.w||(a.id<b.id? -1:1);});
var top=rows.slice(0,11),w=0,a=0;
top.forEach(function(r){w+=r.w;a+=r.a;});
return{worth:top.length?w/top.length:0,age:top.length?a/top.length:0,rows:rows};
}
function divSides(mgr,d){
var D=mgr&&mgr.div,out=[];
if(!isObj(D)|| !isObj(D.of))return out;
for(var ref in D.of)if(has(D.of,ref)&&D.of[ref]===d&&(!isObj(D.fc)||D.fc[ref]===d))out.push(ref);
out.sort();
return out;
}
function byWorth(refs){
var s=refs.map(function(r){return{ref:r,sq:squadOf(r)};});
s.sort(function(a,b){return b.sq.worth-a.sq.worth||(a.ref<b.ref? -1:1);});
return s;
}

function pre(mgr,o,ref){
var ch=get(o&&o.chal),x=X();
if(!ch|| !x|| !ok(ch,mgr.nation).ok)return ref;
var P=ch.start.pick;
if(P==='nation')return'nat:'+mgr.nation;
var d1=byWorth(divSides(mgr,1)),d2=byWorth(divSides(mgr,2));
if(d1.length<3||d2.length<2)return ref;
var pick=null;
if(P==='giant'||P==='silver')pick=d1[1];
else if(P==='drop')pick=d1[d1.length-1];
else if(P==='kids'){

var y=d2.slice(0,2).sort(function(a,b){return a.sq.age-b.sq.age||(a.ref<b.ref? -1:1);});
pick=y[0];
}
else if(P==='oldguard'){


var best= -1;
d1.slice(1,4).forEach(function(s){
var old=s.sq.rows.filter(function(r){return r.a>=30;}).slice(0,ch.start.retire||4),w=0;
old.forEach(function(r){w+=r.w;});
if(w>best){best=w;pick=s;}
});
}
if(!pick)return ref;
if(P==='giant'){


var up=d2[0].ref,D=mgr.div;
D.of[pick.ref]=2;D.fc[pick.ref]=2;D.of[up]=1;D.fc[up]=1;
var buyers=d1.filter(function(s){return s.ref!==pick.ref;}).slice(0,2);
pick.sq.rows.slice(0,ch.start.sell||2).forEach(function(r,i){var b=buyers[i%Math.max(1,buyers.length)];if(b)x.moveTo(r.id,b.ref);});
}
if(P==='oldguard'){
var W=TC.World,n=ch.start.retire||4,olds=pick.sq.rows.filter(function(r){return r.a>=30;}).slice(0,n);
if(olds.length<n)olds=olds.concat(pick.sq.rows.filter(function(r){return olds.indexOf(r)<0;}).sort(function(a,b){return b.a-a.a;}).slice(0,n-olds.length));
mgr.chalOld=[];
olds.forEach(function(r){try{if(W&&typeof W.retireAfter==='function'&&W.retireAfter(r.id,mgr.season))mgr.chalOld.push(r.id);}catch(e){}});
}
return pick.ref;
}

function hired(mgr,o,ref){
var ch=get(o&&o.chal),x=X();
if(!ch|| !x|| !ok(ch,mgr.nation).ok)return null;
var p=x.postFor(mgr,ref);
if(!p||(ch.start.pick==='nation')!==(p.kind==='national')||(ch.start.pick!=='nation'&&p.kind!=='domestic'))return null;
if(typeof ch.start.fund==='number'&&x.hasDyn(p)){
var f=p.fin,d=ch.start.fund-num(p.budget.fund,0);
p.budget.fund=ch.start.fund;
if(isObj(f))f.open=num(f.open,0)+d;
}
if(typeof ch.start.conf==='number')p.board.confidence=ch.start.conf;
var g={};
for(var k in ch.goal)if(has(ch.goal,k))g[k]=ch.goal[k];
var info=x.teamInfo(ref)||{};
mgr.chal={v:1,id:ch.id,title:ch.title,goal:g,text:goalText(g),ref:ref,team:info.name||'',s0:num(mgr.season,1),n:0,won:null,lost:null,seen:{}};
if(mgr.chalOld){mgr.chal.old=mgr.chalOld.slice();delete mgr.chalOld;}
x.news(mgr,'board','THE CHALLENGE: '+ch.title+'. '+goalText(g)+' '+cap(byText(g).toLowerCase())+'. Miss it and the career goes on.');
return mgr.chal;
}
function cap(s){return s?s.charAt(0).toUpperCase()+s.slice(1):s;}


function isChal(mgr){return!!(mgr&&isObj(mgr.chal)&&typeof mgr.chal.id==='string'&&isObj(mgr.chal.goal));}
function lastOf(c){return num(c.s0,1)+num(c.goal.at||c.goal.seasons,1)-1;}
function inPost(mgr,ref){var x=X();return!!(x&&x.postFor(mgr,ref));}
function trophies(mgr,c){
var n=0,last=lastOf(c);
(Array.isArray(mgr.trophies)?mgr.trophies:[]).forEach(function(t){if(isObj(t)&&t.team===c.ref&&num(t.season,0)>=num(c.s0,1)&&num(t.season,0)<=last)n++;});
return n;
}

function measure(mgr,c){
var g=c.goal;
if(g.kind==='trophy')return{have:trophies(mgr,c),need:num(g.n,1)};
if(g.kind==='beat')return{have:num(c.n,0),need:num(g.n,1)};
return{have:c.won||c.met?1:0,need:1};
}

function status(mgr){
if(!isChal(mgr))return null;
var c=mgr.chal,m=measure(mgr,c),last=lastOf(c),s=num(mgr.season,1);
var ended= !!(mgr.cur&&mgr.cur.ended);
var due=s>last||(s===last&&ended);
var state=c.won?'won':c.lost?'lost':m.have>=m.need?'won':(due|| !inPost(mgr,c.ref))?'lost':'live';
var why=c.lost?c.lost.why:state==='lost'?(due?'time':'left'):null;
var left=Math.max(0,last-s+(ended?0:1));
return{id:c.id,title:c.title,goal:c.text||goalText(c.goal),kind:c.goal.kind,state:state,have:m.have,need:m.need,last:last,left:left,
team:c.team,by:'SEASON '+(last-num(c.s0,1)+1),why:why,won:c.won||null,lost:c.lost||null};
}
function at(mgr){return{s:num(mgr.season,1),w:mgr.cur?num(mgr.cur.week,0):0};}
function milestone(mgr,t){
var L=mgr.legacy;
if(!isObj(L))return;
if(!Array.isArray(L.milestones))L.milestones=[];
L.milestones.push({s:num(mgr.season,1),w:mgr.cur?num(mgr.cur.week,0):0,k:'challenge',t:t});
if(L.milestones.length>80)L.milestones.splice(0,L.milestones.length-80);
}

function commit(mgr){
if(!isChal(mgr)||mgr.chal.won||mgr.chal.lost)return null;
var st=status(mgr),x=X();
if(!st||st.state==='live')return null;
var c=mgr.chal;
if(st.state==='won'){
c.won=at(mgr);
milestone(mgr,'Challenge met: '+c.title+' with '+c.team+'.');
if(x)x.news(mgr,'milestone','CHALLENGE MET: '+c.title+'. '+metLine(c)+' It goes on your record, in MY CAREER.');
return'won';
}
c.lost={s:num(mgr.season,1),w:mgr.cur?num(mgr.cur.week,0):0,why:st.why||'time'};


if(c.lost.why==='time'&&c.lost.s>lastOf(c))c.lost.s=lastOf(c);
if(x)x.news(mgr,'board','Challenge missed: '+c.title+'. '+(c.lost.why==='left'?'You are no longer at '+c.team+', so the goal has gone.':'The deadline has passed.')+' The career goes on.');
return'lost';
}
function metLine(c){
switch(c.goal.kind){
case'up':return c.team+(c.goal.both?' are back in Division 1 in both formats.':' are up to Division 1.');
case'stay':return c.team+' stay in Division 1.';
case'trophy':return c.team+' have their silverware.';
case'top':return c.team+' finished in the top '+(NUM_WORDS[c.goal.n]||c.goal.n)+(c.goal.div===2?' of Division 2, with the kids.':' without the old guard.');
case'beat':return c.team+' have beaten a Test nation '+timesWord(c.goal.n)+'.';
}
return'';
}

function endWords(mgr){
var st=status(mgr);
if(!st||st.state==='live')return null;
var c=mgr.chal;
if(st.state==='won')return{state:'won',stamp:'CHALLENGE MET',title:c.title,team:c.team,line:metLine(c),sub:'It goes on your record in MY CAREER. The board has noted it. The board notes everything.'};
return{state:'lost',stamp:'CHALLENGE MISSED',title:c.title,team:c.team,
line:st.why==='left'?'You are no longer at '+c.team+', so the challenge ends here.':'Time is up. The goal was: '+c.text.charAt(0).toLowerCase()+c.text.slice(1),
sub:'Nothing is taken away. The career goes on, and so does the cricket.'};
}


function onMatch(mgr,fx,p,won,oppRef){
if(!isChal(mgr)||mgr.chal.won||mgr.chal.lost)return null;
var c=mgr.chal;
if(c.goal.kind==='beat'&&p&&p.ref===c.ref&&won&&num(mgr.season,1)<=lastOf(c)){
var code= /^nat:(.+)$/.exec(String(oppRef||'')),W=TC.World;
var tests=code?(W&&typeof W.hasTests==='function'?(function(){try{return W.hasTests(code[1],mgr.season);}catch(e){return testNation(code[1]);}})():testNation(code[1])):false;
if(tests)c.n=num(c.n,0)+1;
}
return commit(mgr);
}
function onSeason(mgr,out){
if(!isChal(mgr))return null;
var c=mgr.chal,s=num(mgr.season,1),x=X();
if(!c.won&& !c.lost&&s>=num(c.s0,1)&&s<=lastOf(c)){
var row=null;
((out&&out.posts)||[]).forEach(function(r){if(r&&r.ref===c.ref)row=r;});
var g=c.goal,met=false;
if(row&&g.kind==='up')met=g.both?row.divNext===1&&row.divFcNext===1:row.moved==='up'||row.movedFc==='up';
if(row&&g.kind==='stay')met=g.fmt==='t20'?row.moved!=='down':row.moved!=='down'&&row.movedFc!=='down';
if(row&&g.kind==='top'&&(!g.at||s===num(c.s0,1)+g.at-1)&&(!g.from||s>=num(c.s0,1)+g.from-1)){

var dc=x&&x.domComps?x.domComps(mgr,c.ref):{},dv=g.div||1;
(row.finishes||[]).forEach(function(f){
if(!f||num(f.pos,99)>g.n)return;
if((f.comp===dc.t20&&row.div===dv)||(g.any&&f.comp===dc.fc&&row.divFc===dv))met=true;
});
}
if(met)c.met=1;
}
var r=commit(mgr);
return{id:c.id,state:c.won?'won':c.lost?'lost':'live',now:r};
}

function fix(m){
if(!m||m.chal===undefined)return;
var c=m.chal;
if(!isObj(c)||typeof c.id!=='string'|| !isObj(c.goal)|| !KINDS[c.goal.kind]||typeof c.ref!=='string'){delete m.chal;return;}
c.v=1;
c.title=str(c.title)||(get(c.id)?get(c.id).title:'THE CHALLENGE');
c.text=str(c.text)||goalText(c.goal);
c.team=str(c.team);
c.s0=Math.max(1,Math.floor(num(c.s0,1)));
c.n=Math.max(0,Math.floor(num(c.n,0)));
c.goal.n=Math.max(1,Math.floor(num(c.goal.n,1)));
c.goal.seasons=Math.max(1,Math.min(5,Math.floor(num(c.goal.seasons,1))));
if(c.met!==undefined&&c.met!==1)delete c.met;
if(c.won!==null&& !isObj(c.won))c.won=null;
if(c.lost!==null&& !isObj(c.lost))c.lost=null;
if(!isObj(c.seen))c.seen={};
if(c.old!==undefined&& !Array.isArray(c.old))delete c.old;
}



function pending(mgr){
if(!isChal(mgr))return null;
var c=mgr.chal;
if((c.won||c.lost)&& !c.seen.end)return'end';
return null;
}
function seen(mgr,k){if(isChal(mgr))mgr.chal.seen[k]=1;}

function honours(mgr){
if(!isChal(mgr))return[];
var st=status(mgr),c=mgr.chal;
return[{id:c.id,title:c.title,team:c.team,text:c.text,state:st.state,s:c.won?c.won.s:c.lost?c.lost.s:null,by:lastOf(c)}];
}

function hubLine(mgr){
var st=status(mgr);
if(!st||st.state!=='live')return null;
var prog=st.kind==='beat'||(st.kind==='trophy'&&st.need>1)?' · '+st.have+' OF '+st.need:'';
var left=st.left<=1?'THIS SEASON':st.left+' SEASONS LEFT';
var g=mgr.chal.goal,rel=num(mgr.season,1)-num(mgr.chal.s0,1)+1;
if(st.kind==='top'&&g.at&&rel<g.at)left='SEASON '+g.at+' DECIDES IT';
if(st.kind==='top'&&g.from&&rel<g.from)left='SEASONS '+g.from+' AND '+(g.from+1)+' DECIDE IT';
return{text:'THE CHALLENGE · '+st.title+prog+' · '+left,goal:st.goal};
}

TC.ManagerChallenge={
LIST:LIST,KINDS:KINDS,
list:list,get:get,words:words,ok:ok,canStart:canStart,status:status,commit:commit,pending:pending,seen:seen,
honours:honours,hubLine:hubLine,endWords:endWords,isChallenge:isChal,
hooks:{fix:fix,pre:pre,hired:hired,match:onMatch,season:onSeason},
_t:{squadOf:squadOf,divSides:divSides,byWorth:byWorth,goalText:goalText,lastOf:lastOf}
};
})(typeof window!=='undefined'?window:globalThis);
