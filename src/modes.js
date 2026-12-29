



















































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var C=TC.Config||{},U=TC.Util||{};
var MD=TC.Modes={};


function clamp(v,a,b){return v<a?a:v>b?b:v;}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function clone(o){return o===undefined||o===null?o:JSON.parse(JSON.stringify(o));}
function upper(s){return s===null||s===undefined?'':String(s).toUpperCase();}
function merge(a,b){var o={},k;for(k in a)if(has(a,k))o[k]=a[k];for(k in b)if(has(b,k)&&b[k]!==undefined)o[k]=b[k];return o;}
function P(){return TC.Party||null;}
function newSeed(){return((Date.now()^Math.floor(Math.random()*4294967295))>>>0)||1;}
function diffOk(id){return C.DIFFICULTY&&C.DIFFICULTY[id]?id:'normal';}
function warn(where,e){try{if(root.console)root.console.warn('[TC.Modes] '+where,e&&e.message?e.message:e);}catch(x){}}
function report(e,where){
try{if(TC.Game&&typeof TC.Game.reportError==='function'){TC.Game.reportError(e,'modes.'+where);return;}}catch(x){}
warn(where,e);
}
function plural(n,a,b){return n+' '+(n===1?a:(b||a+(a===a.toUpperCase()?'S':'s')));}
function today(){try{return new Date().toISOString().slice(0,10);}catch(e){return'';}}
function teamOf(id){try{return TC.Data&&TC.Data.getTeam?TC.Data.getTeam(id):null;}catch(e){return null;}}
function teamName(id){var t=teamOf(id);return t?(t.short||t.name||id):String(id||'');}


function isWomenId(id){try{return!!(TC.Data&&typeof TC.Data.isWomen==='function'&&TC.Data.isWomen(id));}catch(e){return false;}}
function sideFor(code,women){var id=null;try{id=women&&TC.Data&&TC.Data.womenId?TC.Data.womenId(code):null;}catch(e){id=null;}return id||code;}

function cupLabel(format,women){
var Wn=women&&P()&&P().worldCup&&P().worldCup.TUNING&&P().worldCup.TUNING.women?P().worldCup.TUNING.women.names:null;
return Wn?upper(Wn[format==='ODI'?'ODI':'T20']):format==='ODI'?'WORLD CUP':'T20 WORLD CUP';
}
function nationName(code){
try{var PS=TC.PlaySides;if(PS&&typeof PS.teamMeta==='function'&&(PS.isLeagueTeam(code)||PS.isHundred(code))){var tm=PS.teamMeta(code);if(tm)return tm.name;}}catch(e0){}
try{var n=TC.ProData&&TC.ProData.nation?TC.ProData.nation(code):null;if(n)return n.name;}catch(e){}
try{if(TC.Flags&&TC.Flags.name)return TC.Flags.name(code)||code;}catch(e2){}
var t=teamOf(code);return t?t.name:code;
}
function teamAbbr(code){
try{var PS=TC.PlaySides;if(PS&&typeof PS.teamMeta==='function'&&(PS.isLeagueTeam(code)||PS.isHundred(code))){var tm=PS.teamMeta(code);if(tm)return tm.abbr||tm.code;}}catch(e0){}
return code;
}


var LIST=[
{id:'sixsmash',group:'party',name:'SIX SMASH',short:'SIX SMASH',tag:'Hit sixes for points. Long sixes in a row score most.',icon:'six'},
{id:'superover',group:'party',name:'SUPER OVER',short:'SUPER OVER',tag:'One over each. A tie means another.',icon:'superover'},
{id:'lastover',group:'party',name:'LAST OVER TO WIN',short:'LAST OVER',tag:'6 balls to chase.',icon:'clock'},
{id:'bowlout',group:'party',name:'BOWL THEM OUT',short:'BOWL-OUT',tag:'Bowl at the stumps.',icon:'stumps'},
{id:'worldcup',group:'cup',name:'WORLD CUP',short:'WORLD CUP',tag:'Pick a nation. Win the whole thing.',icon:'trophy'},
{id:'nets',group:'practice',name:'NETS',short:'NETS',tag:'Pick the bowling. The coach is watching.',icon:'nets'},
{id:'pnp',group:'friends',name:'PASS & PLAY',short:'PASS & PLAY',tag:'2 to 8 players, one phone. Matches and tournaments.',icon:'phone'},
{id:'custom',group:'match',name:'CUSTOM MATCH',short:'CUSTOM',tag:'Your overs, your ground, your pitch.',icon:'sliders'},
{id:'quick',group:'match',name:'QUICK MATCH',short:'QUICK MATCH',tag:'Chase a target or bat and bowl them out.',icon:'batball'},
{id:'scenario',group:'scenario',name:'SCENARIOS',short:'SCENARIOS',tag:'Real moments, three new ones every Monday.',icon:'clock'}
];
function info(id){for(var i=0;i<LIST.length;i++)if(LIST[i].id===id)return LIST[i];return null;}
MD.LIST=LIST;
MD.info=info;



var ADDED={};
MD.addMode=function(inf,defaults,flow){
if(!inf|| !inf.id||typeof defaults!=='function')return false;
if(!info(inf.id))LIST.push(inf);
DEFAULTS[inf.id]=defaults;
if(flow)ADDED[inf.id]=flow;
return true;
};


var KEY='tonk.modes.v1',CUP_KEY='tonk.modes.cup.v1',BAK='tonk.modes.bak';
var IO=null,STORE=null,NOTICE=null;


function io(){
if(IO)return IO;
try{var S=TC.Saves;if(S&&typeof S.getItem==='function')return S;}catch(e){}
try{if(root.localStorage)return root.localStorage;}catch(e){}
return null;
}
function durable(){if(IO)return;try{if(TC.Saves&&typeof TC.Saves.flush==='function')TC.Saves.flush();}catch(e){}}
function blank(){
return{v:1,last:null,setups:{},
smash:{board:[],best:{},medals:{gold:0,silver:0,bronze:0},played:0,sixes:0},
superover:{played:0,won:0,tied:0,streak:0,top:0},

batbowl:{played:0,won:0,streak:0,top:0,best:0,allOut:0},


quick:{played:0},
lastover:{level:{},best:{},played:0,won:0,stars:0},
bowlout:{played:0,won:0,hits:0,balls:0,best:0,perfect:0,streak:0,top:0},
cup:{played:0,titles:0,history:[],best:''},

make:{played:0,titles:0,series:0,history:[]},
nets:{drills:{},sessions:0,balls:0},
pnp:{played:0,names:['PLAYER 1','PLAYER 2'],wins:[0,0],friends:[],groups:[],h2h:{},titles:{},seq:0,top:{}},


cab:{gold:0,silver:0,bronze:0,n:0,last:[],wk:{}},


dsm:{days:{},top:0,topDay: -1}};
}

function store(){
if(STORE)return STORE;
var s=io(),raw=null,out=blank();
try{raw=s?s.getItem(KEY):null;}catch(e){raw=null;}
if(raw){
try{
var o=JSON.parse(raw);
if(!o||typeof o!=='object'||o.v!==1)throw new Error('version');
for(var k in out)if(has(out,k)&&has(o,k)&&o[k]&&typeof o[k]===typeof out[k])out[k]=typeof out[k]==='object'?merge(out[k],o[k]):o[k];
if(o.last&&typeof o.last==='object')out.last=o.last;
if(!Array.isArray(out.smash.board))out.smash.board=[];
if(!Array.isArray(out.cup.history))out.cup.history=[];
}catch(e){
try{if(s)s.setItem(BAK,raw);}catch(e2){}
out=blank();
NOTICE='Your Play Now records could not be read. They were backed up and started fresh.';
}
}
STORE=out;
return STORE;
}
function save(){
var s=io();
if(!s|| !STORE)return false;
try{s.setItem(KEY,JSON.stringify(STORE));durable();return true;}catch(e){return false;}
}

MD.useStorage=function(adapter){IO=adapter||null;STORE=null;NOTICE=null;};
MD.store=store;
MD.save=save;

MD.notice=function(){store();var n=NOTICE;NOTICE=null;return n;};


function qp(){
var s=null;
try{s=TC.Game&&typeof TC.Game.getSettings==='function'?TC.Game.getSettings():null;}catch(e){s=null;}
var D=C.DEFAULT_SETTINGS||{};
s=s||{};
return{team:s.team||D.team||'WST',opponent:s.opponent||D.opponent||'SCX',venue:s.venue||D.venue||'westville',
difficultyId:diffOk(s.difficulty||D.difficulty),assist:s.assist===true};
}
var DEFAULTS={
sixsmash:function(q){return{kind:'balls',difficultyId:q.difficultyId,bowler:'mixed',team:q.team,opponent:q.opponent,venue:q.venue};},
superover:function(q){return{difficultyId:q.difficultyId,team:q.team,opponent:q.opponent,venue:q.venue};},
lastover:function(q){return{difficultyId:q.difficultyId,team:q.team,opponent:q.opponent,venue:q.venue};},
bowlout:function(q){return{difficultyId:q.difficultyId,team:q.team,opponent:q.opponent,venue:q.venue};},
worldcup:function(q){var wq=isWomenId(q.team),nq=wq?q.team.slice(0,3):q.team;return{format:'T20',nation:isNation(nq)?nq:'IND',women:wq,shape:'short',overs:5,difficultyId:q.difficultyId};},
nets:function(q){return{tab:'free',bowler:'mixed',line:'mixed',length:'mixed',variation:'stock',shot:null,balls:0,drill:null,
difficultyId:q.difficultyId,team:q.team,opponent:q.opponent,venue:q.venue};},

pnp:function(q){return{names:['PLAYER 1','PLAYER 2'],teams:[q.team,q.opponent],overs:2,venue:q.venue,first:'toss',players:[],kind:'h2h'};},
custom:function(q){return{overs:5,wickets:0,team:q.team,opponent:q.opponent,venue:q.venue,pitch:'venue',time:'day',difficultyId:q.difficultyId,target:0,toss:'bat'};},
scenario:function(){return{id:null};},
quick:function(q){return{mode:'chase',overs:2,team:q.team,opponent:q.opponent,venue:q.venue,difficultyId:q.difficultyId};}
};
function isNation(code){return typeof code==='string'&& /^[A-Z]{3}$/.test(code)&& !!(TC.Flags&&TC.Flags.has?TC.Flags.has(code):nationName(code)!==code);}

MD.setup=function(id){
var mk=DEFAULTS[id];
if(!mk)return{};
var base=mk(qp()),saved=store().setups[id];
var out=saved&&typeof saved==='object'?merge(base,saved):base;
out.difficultyId=diffOk(out.difficultyId);

if(id==='nets')out.shot=TC.Nets&&typeof TC.Nets.shotOf==='function'?TC.Nets.shotOf(out.shot):null;
return out;
};

MD.remember=function(id,setup){
var S=store();
if(!DEFAULTS[id]|| !setup)return;
S.setups[id]=clone(setup);
S.last={id:id,at:Date.now()};
save();
};

MD.lastSetup=function(){
var S=store(),l=S.last;
if(!l|| !l.id|| !info(l.id)|| !S.setups[l.id])return null;
var st=MD.setup(l.id);
return{id:l.id,name:info(l.id).name,line:setupLine(l.id,st),setup:st};
};

function diffName(id){if(TC.Diff)return TC.Diff.name(id);var d=C.DIFFICULTY&&C.DIFFICULTY[id];return upper(d&&d.label?d.label:id);}
function setupLine(id,s){
var b=[],xi=info(id);
if(xi&&typeof xi.line==='function'){try{b.push(xi.line(s));}catch(eX){}}
else if(id==='sixsmash')b.push(s.kind==='timed'?'90 SECONDS':s.kind==='outs'?'5 OUTS':'20 BALLS',s.bowler==='mixed'?'MIXED BOWLING':upper(s.bowler));
else if(id==='lastover')b.push('LEVEL '+(lastLevel(s.difficultyId)+1));
else if(id==='worldcup')b.push(cupLabel(s.format,s.women),nationName(s.nation).toUpperCase());
else if(id==='nets')b.push(s.tab==='drills'&&stageDrill(s.drill)?stageDrill(s.drill).DRILL.name:
s.tab==='drills'&&s.drill&&TC.Nets&&TC.Nets.drill(s.drill)?TC.Nets.drill(s.drill).name:'FREE SESSION');
else if(id==='pnp'&&Array.isArray(s.players)&&s.players.length>2)b.push((s.kind==='ko'?'KNOCKOUT':'ROUND ROBIN')+' · '+s.players.length+' PLAYERS',s.overs+(s.overs===1?' OVER':' OVERS')+' EACH');
else if(id==='pnp')b.push(s.overs>=10?'T'+s.overs:s.overs+(s.overs===1?' OVER':' OVERS')+' EACH',upper(s.names[0])+' V '+upper(s.names[1]));
else if(id==='custom')b.push(s.overs+(s.overs===1?' OVER':' OVERS'),vsLine(s));
else if(id==='quick')b.push(s.mode==='superover'?'SUPER OVER':s.mode==='nets'?'NETS':s.mode==='batbowl'?'BAT AND BOWL'+(s.overs>0?' · '+s.overs+(s.overs===1?' OVER A SIDE':' OVERS A SIDE'):''):'CHASE'+(s.overs>0?' · '+s.overs+(s.overs===1?' OVER':' OVERS'):''),vsLine(s));
else if(id==='scenario'){var sc=TC.Scenarios&&s.id?TC.Scenarios.get(s.id):null;b.push(sc?sc.title:'SCENARIO');return b.join(' · ');}
else if(s.team)b.push(vsLine(s));
if(s.difficultyId&&id!=='pnp')b.push(diffName(s.difficultyId));
return b.join(' · ');
}

function vsLine(s){return(isWomenId(s.team)&&isWomenId(s.opponent)?'WOMEN\'S · ':'')+upper(teamName(s.team))+' V '+upper(teamName(s.opponent));}
MD.setupLine=setupLine;
MD.diffName=diffName;
MD.teamName=teamName;
MD.nationName=nationName;
MD.cupLabel=cupLabel;


var BOARD_MAX=10;
MD.smash={
KINDS:[{id:'balls',label:'20 BALLS',note:'Twenty balls. Every MONSTER earns one more.'},
{id:'timed',label:'90 SECONDS',note:'The clock runs while the ball is live. MONSTERS add six seconds.'},
{id:'outs',label:'5 OUTS',note:'Anything that is not a six is an out. A leave is free.'}],
begin:function(setup,seed){
var S=P().sixSmash;
return{id:'sixsmash',setup:clone(setup),seed:seed>>>0,
ss:S.create({seed:seed,difficultyId:setup.difficultyId,kind:setup.kind,bowler:setup.bowler}),sixes:[]};
},

distance:function(contact){
var Ph=TC.Physics,S=P()&&P().sixSmash;
if(!contact|| !contact.launch|| !Ph|| !S)return 0;
var hp=null;
try{hp=typeof Ph.hitProbe==='function'?Ph.hitProbe(contact.launch):Ph.simulateHit(contact.launch);}catch(e){hp=null;}
return hp?S.distance(hp):0;
},

ball:function(run,x){
var r=P().sixSmash.record(run.ss,x||{});
r.over=r.events.indexOf('over')>=0;
r.six=null;
if(r.events.indexOf('six')>=0){
r.six={dist:Math.round(num(x.distance,0)),pts:r.points,mult:r.mult,monster:r.events.indexOf('monster')>=0,streak:r.streak};
run.sixes.push(r.six.dist);
}
return r;
},

finish:function(run,extra){
var S=store(),sum=P().sixSmash.summary(run.ss),sm=S.smash,key=run.ss.kind+':'+run.ss.difficultyId;
var prevBest=sm.best[key]?sm.best[key].score:0,prevLong=sm.board.length?sm.board[0].d:0;
sm.played++;
sm.sixes+=sum.sixes;
if(sum.medal)sm.medals[sum.medal]=(sm.medals[sum.medal]||0)+1;
var pb=sum.score>prevBest;
if(pb)sm.best[key]={score:sum.score,medal:sum.medal,at:today()};
var who=extra&&extra.team?String(extra.team):'';
var ranks=[];
run.sixes.slice().sort(function(a,b){return b-a;}).slice(0,BOARD_MAX).forEach(function(d){
var e={d:d,at:today(),k:run.ss.kind,df:run.ss.difficultyId,t:who};
sm.board.push(e);
ranks.push(e);
});
sm.board.sort(function(a,b){return b.d-a.d;});
sm.board=sm.board.slice(0,BOARD_MAX);
var bestRank= -1,mineIx=[];
ranks.forEach(function(e){var i=sm.board.indexOf(e);if(i>=0){mineIx.push(i);if(bestRank<0||i<bestRank)bestRank=i;}});
sum.boardMine=mineIx;
save();
sum.key=key;
sum.pb=pb&&sum.score>0;
sum.prevBest=prevBest;
sum.newLongest=sum.longest>0&&sum.longest>prevLong;
sum.boardRank=bestRank;
sum.board=sm.board.slice();
sum.kind=run.ss.kind;
sum.difficultyId=run.ss.difficultyId;

try{var PGs=TC.PlayGames;if(PGs&&typeof PGs.submitBoard==='function'&&sum.score>0)PGs.submitBoard('six_smash',run.ss.difficultyId,sum.score);}catch(eL){}
return sum;
},
best:function(kind,diff){var b=store().smash.best[kind+':'+diffOk(diff)];return b?b.score:0;},
cuts:function(kind,diff){
var S=P()&&P().sixSmash;
if(!S)return[0,0,0];
var M=S.TUNING.medals[diffOk(diff)]||S.TUNING.medals.normal,k=kind==='timed'?'timed':kind==='outs'?'outs':'balls';
var lim=S.TUNING.limits[k],scale=k==='balls'?lim/20:k==='timed'?lim/90:lim/5;
return M.map(function(v){return Math.round(v*scale);});
}
};


MD.superOver={
begin:function(setup,seed,o){


var c={seed:seed,difficultyId:setup.difficultyId,team:setup.team,opp:setup.opponent};
if(o&&typeof o.playerFirst==='boolean')c.playerFirst=o.playerFirst;
if(o&&o.maxRounds>0)c.maxRounds=o.maxRounds;
return{id:'superover',setup:clone(setup),seed:seed>>>0,so:P().superOver.create(c)};
},

step:function(run){return P().superOver.next(run.so);},

line:function(x){return x?x.runs+'/'+x.wickets:'';},

finish:function(run){
var S=store(),r=P().superOver.result(run.so);
if(!r)return null;
S.superover.played++;
var prevTop=S.superover.top|0;
if(r.winner==='player'){S.superover.won++;S.superover.streak=(S.superover.streak|0)+1;}
else if(r.winner)S.superover.streak=0;
if(!r.winner)S.superover.tied++;
S.superover.top=Math.max(prevTop,S.superover.streak|0);
r.streak=S.superover.streak|0;r.top=S.superover.top;r.prevTop=prevTop;
save();
return r;
}
};


function lastLevel(diff){var L=store().lastover.level;return Math.max(0,num(L[diffOk(diff)],0)|0);}
MD.lastOver={
level:lastLevel,
begin:function(setup,seed,level){
var lv=level===undefined?lastLevel(setup.difficultyId):Math.max(0,level|0);
return{id:'lastover',setup:clone(setup),seed:seed>>>0,level:lv,
lo:P().lastOver.create({seed:seed,difficultyId:setup.difficultyId,level:lv,team:setup.team,opp:setup.opponent})};
},

finish:function(run,st){
var r=P().lastOver.finish(run.lo,st),S=store(),d=diffOk(run.setup.difficultyId),L=S.lastover;
L.played++;
L.stars+=r.stars;
if(r.won)L.won++;
var lv=run.level;
r.levelUp= !!r.won;
if(r.won)L.level[d]=lv+1;
var best=L.best[d]||{level:0,stars:0};

r.prevBest=num(best.level,0)|0;
if(r.won&&lv+1>best.level)best={level:lv+1,stars:r.stars};
L.best[d]=best;
r.best=num(best.level,0)|0;
r.newBest=r.best>r.prevBest;
r.level=lv;
r.nextLevel=r.won?lv+1:lv;
r.nextNeed=P().lastOver.target(d,newSeed(),r.nextLevel);
save();
return r;
},

ladder:function(){
var B=store().lastover.best||{};
return['rookie','easy','normal','hard'].map(function(id){var b=B[id];return{id:id,name:diffName(id),best:b?num(b.level,0)|0:0};});
},

best:function(diff){var b=(store().lastover.best||{})[diffOk(diff)];return b?num(b.level,0)|0:0;},

reset:function(diff){store().lastover.level[diffOk(diff)]=0;save();}
};


var BOWL_R={accuracy:70,pace:68,movement:62,variation:55,stamina:70};

MD.lengthOf=function(dist){return dist<1.8?'YORKER':dist<4?'FULL':dist<7?'GOOD LENGTH':dist<9.5?'SHORT':'BOUNCER';};
MD.bowlOut={
begin:function(setup,seed){
return{id:'bowlout',setup:clone(setup),seed:seed>>>0,
bo:P().bowlOut.create({seed:seed,difficultyId:setup.difficultyId,team:setup.team,opp:setup.opponent}),log:[]};
},

ratings:function(bw){
var r=bw&&bw.ratings?bw.ratings:null,out={};
for(var k in BOWL_R)if(has(BOWL_R,k))out[k]=r&&typeof r[k]==='number'?clamp(r[k],30,99):BOWL_R[k];
return out;
},

meterSecs:function(style){return style==='fast'?2.07:style==='medium'?1.82:1.27;},


ball:function(o){
var BM=TC.BowlMode,bw=o.bowler||{},r=MD.bowlOut.ratings(bw);
var m=BM.meter(r,{total:MD.bowlOut.meterSecs(bw.style),energy:1}),g=BM.grade(m,o.u===null||o.u===undefined?null:o.u);
var b=BM.bowlOutBall({style:bw.style||'medium',ratings:r,variation:o.variation||'stock',target:o.target,release:g.release,
side:g.side,arm:bw.arm==='L'?'L':'R',rng:o.rng});
b.grade=g;
return b;
},
record:function(run,hit){return P().bowlOut.recordPlayer(run.bo,hit);},
finish:function(run){
var S=store(),r=P().bowlOut.result(run.bo),sc=P().bowlOut.score(run.bo);
if(!r)return null;
S.bowlout.played++;
if(r.winner==='player')S.bowlout.won++;
S.bowlout.hits+=sc.player;S.bowlout.balls+=sc.playerBalls;
var prevBest=S.bowlout.best|0,prevTop=S.bowlout.top|0;
if(r.winner==='player')S.bowlout.streak=(S.bowlout.streak|0)+1;else if(r.winner)S.bowlout.streak=0;
S.bowlout.best=Math.max(prevBest,sc.player);
S.bowlout.top=Math.max(prevTop,S.bowlout.streak|0);
var perfectRun=sc.playerBalls>0&&sc.player===sc.playerBalls;
if(perfectRun)S.bowlout.perfect=(S.bowlout.perfect|0)+1;
r.rec={prevBest:prevBest,best:S.bowlout.best,streak:S.bowlout.streak|0,prevTop:prevTop,top:S.bowlout.top,perfectRun:perfectRun,perfects:S.bowlout.perfect|0};
save();
return r;
}
};


var FINISH_RANK={'Group stage':1,'League stage':1,'Super 6':2,'Super 8':2,'Super 10':2,'Eliminator':3,'Eliminator 1':3,'Knockout':3,'Qualifier 1':3,'Eliminator 2':3,'Qualifier 2':3,'Challenger':3,'Semi-finals':3,'Runners-up':4,'Champions':5};



var CUP_HIST=40,CUP_ED=20;




function cupLead(wc,st,teamCode){
if(!st|| !Array.isArray(st.batters))return;
var L=wc.ld||(wc.ld={b:{},w:{}}),opp=st.bowlingTeam&&st.bowlingTeam.id?String(st.bowlingTeam.id):'';
if(wc.women&& /-W$/i.test(opp))opp=opp.slice(0,3);
var batCode=teamCode||wc.nation;
if(!batCode&&st.battingTeam&&st.battingTeam.id)batCode=String(st.battingTeam.id);
if(wc.women&&batCode&& /-W$/i.test(batCode))batCode=batCode.slice(0,3);
function key(x){var p=x.player||{};return String(p.id!==undefined&&p.id!==null?p.id:x.short||x.name||'?');}
function idOf(x){var p=x.player||{};return p.id!==undefined&&p.id!==null?p.id:null;}
st.batters.forEach(function(b){
if(!b|| !((b.balls|0)>0||b.out))return;
var k=key(b),e=L.b[k]||(L.b[k]=[String(b.name||b.short||''),String(b.short||b.name||''),idOf(b),0,0,0,0,0,batCode]);
e[3]+=b.runs|0;e[4]+=b.balls|0;e[5]++;if(!b.out)e[6]++;e[7]=Math.max(e[7],b.runs|0);
if(!e[8])e[8]=batCode;
});
(st.bowlers||[]).forEach(function(w){
if(!w|| !((w.balls|0)>0))return;
var k=key(w),e=L.w[k]||(L.w[k]=[String(w.name||w.short||''),String(w.short||w.name||''),idOf(w),0,0,0,opp]);
e[3]+=w.wickets|0;e[4]+=w.runs|0;e[5]+=w.balls|0;
if(!e[6]&&opp)e[6]=opp;
});
}

function cupLeaders(wc){
var L=wc.ld||{b:{},w:{}},runs=[],wkts=[];
Object.keys(L.b).forEach(function(k){var e=L.b[k];runs.push({name:e[0],short:e[1],id:e[2],runs:e[3],balls:e[4],inns:e[5],notOuts:e[6],hs:e[7],code:e[8]||wc.nation});});
Object.keys(L.w).forEach(function(k){var e=L.w[k];if(e[3]>0)wkts.push({name:e[0],short:e[1],id:e[2],wkts:e[3],runs:e[4],balls:e[5],code:e[6]||null});});
runs.sort(function(a,b){return b.runs-a.runs||a.balls-b.balls;});
wkts.sort(function(a,b){return b.wkts-a.wkts||a.runs-b.runs;});
return{runs:runs.slice(0,5),wkts:wkts.slice(0,5)};
}
function cupCut(wc,g){
if(wc.adv&&g.stage==='group')return wc.adv;
return g.stage==='group'&&g.teams.length>4&&wc.groups.filter(function(x){return x.stage!=='super8'&&x.stage!=='super10'&&x.stage!=='super6';}).length===1?4:2;
}
function isKoStage(s){
return s==='semi'||s==='final'||s==='q1'||s==='elim'||s==='elim1'||s==='elim2'||s==='q2'||s==='ko'||s==='challenger';
}
var KO_LABEL_MAP={q1:'QUALIFIER 1',elim:'ELIMINATOR',elim1:'ELIMINATOR 1',elim2:'ELIMINATOR 2',q2:'QUALIFIER 2',ko:'KNOCKOUT',challenger:'CHALLENGER',semi:'SEMI-FINAL',final:'THE FINAL'};

function cupRace(wc,g,rows){
var key='ev:'+wc.eventId+':'+g.id,left=[];
wc.fixtures.forEach(function(f){if(!f.played&&f.grp===key&&f.a&&f.b)left.push([f.a,f.b]);});
return{rows:rows.map(function(r){return{ref:r.code,pts:r.pts,w:r.w,nrr:r.nrr};}),left:left,cut:cupCut(wc,g),noWins:true};
}


function cupEdition(wc){
var W=P().worldCup,tm=[],ix=function(c){if(!c)return-1;var i=tm.indexOf(c);if(i<0){tm.push(c);i=tm.length-1;}return i;};
var last=wc.groups.some(function(g){return g.stage==='super8';})?'super8':null;
var g=wc.groups.filter(function(x){return last?x.stage===last:x.stage!=='super8';}).map(function(x){
return[(x.stage==='super8'?'SUPER 8 · GROUP ':wc.groups.length===1?'':'GROUP ')+(wc.groups.length===1&&x.stage!=='super8'?'':x.id),cupCut(wc,x),
W.table(wc,x.id).map(function(r){ix(r.code);var n=Math.round(num(r.nrr,0)*100);return r.t?[r.w,r.l,r.t,0,n]:[r.w,r.l,n];})];
});
var k=[],ru=null;
wc.fixtures.forEach(function(f){
if(!isKoStage(f.stage)|| !f.played|| !f.result)return;
k.push([f.stage,ix(f.a),ix(f.b),ix(f.result.winner)]);
if(f.stage==='final')ru=f.result.winner===f.a?f.b:f.a;
});
return{e:{g:g,k:k,tm:tm,ch:ix(wc.champion),ru:ix(ru)},ru:ru};
}
var CUP_OVERS={T20:[2,5,10,20],ODI:[5,10,20,50],HUNDRED:[5,10,17]};




var CUP_VENUES={group:['koppie','saltspray','docks','camelthorn','grand','highrise','beach','castlecrag'],super8:['grand','koppie','sixtowers','docks'],
semi:['oldslope','koppie'],final:['megabowl','grand']};
function cupVenues(stage){
var L=TC.Stadium&&Array.isArray(TC.Stadium.VENUES)?TC.Stadium.VENUES:null,all=CUP_VENUES[stage]||CUP_VENUES.group;
var vs=L?all.filter(function(id){for(var i=0;i<L.length;i++)if(L[i]&&L[i].id===id)return true;return false;}):all;
return vs.length?vs:all;
}



function cupPos(wc,fixtureId){
if(!wc|| !Array.isArray(wc.fixtures))return null;
var f=null;
wc.fixtures.forEach(function(x){if(x.id===fixtureId)f=x;});
if(!f||(f.a!==wc.nation&&f.b!==wc.nation))return null;
if(isKoStage(f.stage))return{stage:f.stage,n:1,of:1,label:KO_LABEL_MAP[f.stage]||upper(f.stage),short:''};
var mine=wc.fixtures.filter(function(x){return x.stage===f.stage&&x.grp===f.grp&&(x.a===wc.nation||x.b===wc.nation);});
var n=mine.indexOf(f)+1,of=mine.length;
var head=f.stage==='super8'?'SUPER 8':f.stage==='super10'?'SUPER 10':f.stage==='super6'?'SUPER 6':wc.groups&&wc.groups.length===1?(wc.league?'LEAGUE':'THE TABLE'):'GROUP '+(f.group||'');
var short=of>1?'MATCH '+n+' OF '+of:'';
return{stage:f.stage,n:n,of:of,label:head+(short?' · '+short:''),short:short};
}
MD.cup={
OVERS:CUP_OVERS,
create:function(setup,seed){
var fmt=setup.league&&String(setup.league).toUpperCase()==='HUNDRED'?'HUNDRED':(setup.format==='ODI'?'ODI':'T20');
var opts=CUP_OVERS[fmt]||CUP_OVERS.T20;
var ov=opts.indexOf(setup.overs)>=0?setup.overs:opts[1];
var wc=P().worldCup.create({seed:seed,format:fmt,nation:setup.nation,overs:ov,difficultyId:setup.difficultyId,
shape:setup.shape==='full'?'full':'short',women: !!setup.women,edition:setup.edition||null,league:setup.league||null});
wc.started=today();
wc.myLog=[];
if(Array.isArray(setup.squadPool)&&setup.squadPool.length>=11)wc.squadPool=setup.squadPool.slice(0,22);
return wc;
},

load:function(){
var s=io(),raw=null;
try{raw=s?s.getItem(CUP_KEY):null;}catch(e){raw=null;}
if(!raw)return null;
try{
var wc=JSON.parse(raw);
if(!wc||wc.mode!=='worldcup'||wc.v!==1|| !Array.isArray(wc.teams)|| !Array.isArray(wc.fixtures)|| !wc.tables)throw new Error('shape');
if(!Array.isArray(wc.myLog))wc.myLog=[];
return wc;
}catch(e){
try{if(s){s.setItem(BAK+'.cup',raw);s.removeItem(CUP_KEY);}}catch(e2){}
NOTICE='Your World Cup save could not be read. It was backed up; start a new one.';
return null;
}
},
save:function(wc){var s=io();if(!s|| !wc)return false;try{s.setItem(CUP_KEY,JSON.stringify(wc));durable();return true;}catch(e){return false;}},
clear:function(){var s=io();try{if(s)s.removeItem(CUP_KEY);durable();}catch(e){}},

next:function(wc){
var m=P().worldCup.nextMatch(wc);
MD.cup.save(wc);
if(!m)return null;
var k=0;
for(var i=0;i<wc.fixtures.length;i++)if(wc.fixtures[i].id===m.fixture)k=i;
if(Array.isArray(wc.venues)&&wc.venues.length){
var picked=null;
if(m.stage==='final')picked=wc.venues.filter(function(v){return v.role==='FINAL';})[0]||wc.venues[0];
else if(m.stage==='semi'){var sfs=wc.venues.filter(function(v){return v.role==='SEMI-FINAL';});picked=sfs.length?sfs[k%sfs.length]:wc.venues[k%wc.venues.length];}
else picked=wc.venues[k%wc.venues.length];
if(picked){m.venue=picked.stadium||'grand';m.venueName=picked.name+(picked.city?', '+picked.city:'');}
}
if(!m.venue){var vs=cupVenues(m.stage);m.venue=vs[k%vs.length];}
m.kind=wc.format==='ODI'?'world_cup':'t20_world_cup';
m.title=upper(wc.name)+(isKoStage(m.stage)?' '+(KO_LABEL_MAP[m.stage]||upper(m.stage)):'');
m.pos=cupPos(wc,m.fixture);
return m;
},
pos:function(wc,fixtureId){return cupPos(wc,fixtureId);},


record:function(wc,x,o){
var r=P().worldCup.recordPlayer(wc,x,o);
if(!r)return null;
if(r.soDue){
try{cupLead(wc,x,wc.nation);if(o&&o.ai)cupLead(wc,o.ai,r.opp);}catch(eL0){}
MD.cup.save(wc);
return r;
}
var f=null;
wc.fixtures.forEach(function(fx){if(fx.id===r.fixture)f=fx;});
var mine=f?(f.a===wc.nation?f.result.a:f.result.b):null,theirs=f?(f.a===wc.nation?f.result.b:f.result.a):null;
r.won= !!(f&&f.result.winner===wc.nation);
r.tied= !!(f&& !f.result.winner);
r.opp=f?(f.a===wc.nation?f.b:f.a):null;
r.mine=mine;r.theirs=theirs;r.stageOf=f?f.stage:null;
wc.myLog.push({id:r.fixture,stage:r.stageOf,opp:r.opp,won:r.won,text:f?f.result.text:'',me:mine,them:theirs});
if(wc.myLog.length>20)wc.myLog.shift();
if(x){try{cupLead(wc,x,wc.nation);}catch(eL){}}
if(o&&o.ai){try{cupLead(wc,o.ai,r.opp);}catch(eL2){}}
MD.cup.save(wc);
return r;
},

finish:function(wc){
P().worldCup.simulateTo(wc);
var sum=P().worldCup.summary(wc),S=store();
S.cup.played++;
if(sum.finish==='Champions')S.cup.titles++;
var prevBest=S.cup.best||'';
sum.prevBest=prevBest;
sum.pb=(FINISH_RANK[sum.finish]|0)>(FINISH_RANK[prevBest]|0);
if(sum.pb)S.cup.best=sum.finish;
sum.titles=S.cup.titles|0;


var ed=null;
try{ed=cupEdition(wc);}catch(eE){ed=null;}
S.cup.history.unshift({name:wc.name,format:wc.format,nation:wc.nation,finish:sum.finish,champion:wc.champion,won:sum.won,lost:sum.lost,at:today(),df:wc.difficultyId||null,
ru:ed?ed.ru:null,sh:wc.shape||null,e:ed?ed.e:null,w:wc.women?1:undefined});
S.cup.history=S.cup.history.slice(0,CUP_HIST);
try{if(TC.Achievements&&typeof TC.Achievements.moment==='function')TC.Achievements.moment('cup_done',{women: !!wc.women,finish:sum.finish});}catch(eA){}
S.cup.history.forEach(function(x,i){if(i>=CUP_ED&&x&&x.e)delete x.e;});
save();
MD.cup.clear();
return sum;
},


view:function(wc){
var W=P().worldCup,out={name:wc.name,format:wc.format,women: !!wc.women,label:wc.league||wc.edition?upper(wc.name):cupLabel(wc.format,wc.women),
nation:wc.nation,nationAbbr:teamAbbr(wc.nation),nationName:nationName(wc.nation),overs:wc.overs,
difficultyId:wc.difficultyId,shape:wc.shape,stage:wc.stage,champion:wc.champion,playerOut:wc.playerOut,
isLeague: !!wc.league,leagueId:wc.league||null,playoffType:wc.playoffType||wc.then||null,formatDesc:wc.formatDesc||null,adv:wc.adv||null,edition:wc.edition||null,hosts:wc.hosts||null,dates:wc.dates||null,
schedule:wc.schedule||null,venues:wc.venues||null};
out.stageLabel={group:wc.league?'LEAGUE STAGE':'GROUP STAGE',super6:'SUPER 6',super8:'SUPER 8',super10:'SUPER 10',q1:'PLAYOFFS · Q1 & ELIM',elim:'PLAYOFFS · ELIMINATOR',elim1:'PLAYOFFS · ELIM 1',elim2:'PLAYOFFS · ELIMINATOR 2',q2:'PLAYOFFS · QUALIFIER 2',ko:'FINALS · KNOCKOUT',challenger:'FINALS · CHALLENGER',semi:'SEMI-FINALS',final:'THE FINAL',done:'FINISHED'}[wc.stage]||upper(wc.stage);
out.groups=wc.groups.map(function(g){

var rows=W.table(wc,g.id),have={};
rows.forEach(function(r){have[r.code]=true;if(!r.abbr)r.abbr=teamAbbr(r.code);});
g.teams.forEach(function(c){
if(have[c]|| !c)return;
var t=null;
wc.teams.forEach(function(x){if(x.code===c)t=x;});
rows.push({code:c,abbr:(t&&t.abbr)||teamAbbr(c),name:t?t.name:c,short:t?t.short:c,p:0,w:0,l:0,t:0,pts:0,nrr:0,you:c===wc.nation});
});
rows.sort(function(x,y){return y.pts-x.pts||y.nrr-x.nrr||(x.code<y.code? -1:1);});
rows.forEach(function(r,i){r.rank=i+1;});

var C=TC.Comp;
if(C&&typeof C.marks==='function'&&rows.some(function(r){return r.p>0;})){
var st=cupRace(wc,g,rows),mk=null;
try{mk=C.marks(st);}catch(eM){mk=null;}
if(mk)rows.forEach(function(r){var m=mk[r.code];r.mark=m?(m.q?'Q':m.e?'E':''):'';});
if(g.teams.indexOf(wc.nation)>=0&& !out.race&&(g.stage||'group')===wc.stage){
var nx=null;
wc.fixtures.forEach(function(f){if(!nx&& !f.played&&f.grp==='ev:'+wc.eventId+':'+g.id&&(f.a===wc.nation||f.b===wc.nation))nx=f;});
var sc=null;
try{sc=nx||st.left.length?C.scenarios(st,wc.nation,{next:nx?[nx.a,nx.b]:null,name:nationName}):null;}catch(eS){sc=null;}
if(sc&&sc.line&&(nx||sc.q||sc.e))out.race={status:sc.status,line:sc.line,dead: !!sc.dead};
}
}
var adv=wc.adv&&g.stage==='group'?wc.adv:wc.then==='super6'&&g.stage!=='super6'?3:(wc.groups.length===1||g.stage==='super6')?4:2;
var gLbl=g.stage==='super8'?'SUPER 8 · GROUP '+g.id:g.stage==='super10'?'SUPER 10 · GROUP '+g.id:g.stage==='super6'?'SUPER 6 TABLE':(wc.groups.length===1?(wc.league?'POINTS TABLE':'THE TABLE'):'GROUP '+g.id);
return{id:g.id,label:gLbl,stage:g.stage||'group',adv:adv,rows:rows,mine:g.teams.indexOf(wc.nation)>=0};
});
out.knockouts=wc.fixtures.filter(function(f){return isKoStage(f.stage);}).map(function(f){
return{id:f.id,stage:f.stage,label:KO_LABEL_MAP[f.stage]||upper(f.stage),a:f.a,b:f.b,aAbbr:teamAbbr(f.a),bAbbr:teamAbbr(f.b),played: !!f.played,winner:f.result?f.result.winner:null,
text:f.result?f.result.text:'',mine:f.a===wc.nation||f.b===wc.nation};
});
var played=wc.fixtures.filter(function(f){return f.played;});
out.results=played.slice(-8).reverse().map(function(f){
return{id:f.id,stage:f.stage,group:f.group,a:f.a,b:f.b,aAbbr:teamAbbr(f.a),bAbbr:teamAbbr(f.b),winner:f.result.winner,text:f.result.text,
sa:f.result.a?f.result.a.runs+'/'+f.result.a.wickets:'',sb:f.result.b?f.result.b.runs+'/'+f.result.b.wickets:'',
mine:f.a===wc.nation||f.b===wc.nation};
});
out.mine=(wc.myLog||[]).slice();
out.lead=cupLeaders(wc);
out.played=played.length;
out.total=wc.fixtures.length;
out.summary=W.summary(wc);
out.done= !!(wc.champion||wc.playerOut);
return out;
}
};
MD.teamAbbr=teamAbbr;


MD.nets={
BOWLERS:[{id:'mixed',label:'MIXED'},{id:'fast',label:'FAST'},{id:'medium',label:'MEDIUM'},{id:'spin',label:'SPIN'}],
LINES:[{id:'mixed',label:'MIXED'},{id:'off',label:'OFF'},{id:'middle',label:'STUMPS'},{id:'leg',label:'LEG'},{id:'wide_off',label:'WIDE'}],
LENGTHS:[{id:'mixed',label:'MIXED'},{id:'yorker',label:'YORKER'},{id:'full',label:'FULL'},{id:'good',label:'GOOD'},{id:'short',label:'SHORT'},{id:'bouncer',label:'BOUNCER'}],
VARIATIONS:[{id:'stock',label:'STOCK'},{id:'slower',label:'SLOWER'},{id:'mixed',label:'MIXED'}],

SHOTS:[{id:null,label:'ANY'},{id:'off',label:'OFF'},{id:'leg',label:'LEG'},{id:'block',label:'BLOCK'}],
BALLS:[{id:0,label:'\u221e'},{id:12,label:'12'},{id:24,label:'24'}],
begin:function(setup,seed){
var N=TC.Nets,drill=setup.tab==='drills'&&setup.drill&&N.drill(setup.drill)?setup.drill:null;
var cfg={seed:seed,difficultyId:setup.difficultyId};
if(drill)cfg.drill=drill;
else{
cfg.bowler=setup.bowler;cfg.line=setup.line;cfg.length=setup.length;cfg.variation=setup.variation;
if(setup.shot)cfg.shot=setup.shot;
if(setup.balls>0)cfg.balls=setup.balls;
if(setup.book)cfg.book=setup.book;
}

if(!drill&&setup.shot&&setup.line==='mixed')cfg.line='auto';
if(!drill&&setup.shot&&setup.length==='mixed')cfg.length='auto';
return{id:'nets',setup:clone(setup),seed:seed>>>0,ns:N.create(cfg),drill:drill,last:null};
},

score:function(run,r){
var fb=null;
try{fb=TC.Nets.score(run.ns,r);}catch(e){report(e,'nets.score');fb=null;}
run.last=fb;
return fb;
},

finish:function(run){
var N=TC.Nets,S=store(),sum=N.summary(run.ns),dr=run.drill?N.drillResult(run.ns):null,prev=0,newBest=false;
S.nets.sessions++;
S.nets.balls+=run.ns.ball;
if(dr){
var b=S.nets.drills[dr.drill]||{stars:0,pct:0,tries:0};
prev=b.stars;
b.tries++;
if(dr.complete&&(dr.stars>b.stars||(dr.stars===b.stars&&dr.pct>b.pct))){newBest=dr.stars>b.stars;b.stars=dr.stars;b.pct=dr.pct;}
S.nets.drills[dr.drill]=b;
}
save();
return{summary:sum,drill:dr,best:prev,newBest:newBest};
},
drillBest:function(id){var b=store().nets.drills[id];return b?b.stars:0;}
};








var PR_BALLS=3;
var PR_LEN={yorker:'YORKER',full:'FULL',good:'GOOD LENGTH',short:'SHORT',bouncer:'BOUNCER'};
var PR_TYPE={fast:'FAST',medium:'MEDIUM',spin:'SPIN'};
var PRAC={ball:null};


var PR_LINE={wide_off:'WELL OUTSIDE OFF',off:'OUTSIDE OFF',middle:'MIDDLE STUMP',leg:'LEG STUMP',wide_leg:'DOWN LEG'};
function prLine(d){
if(PR_LINE[d.line])return PR_LINE[d.line];
var lx=num(d.lineX,0);
return lx>0.4?'WELL OUTSIDE OFF':lx>0.08?'OUTSIDE OFF':lx>= -0.08?'MIDDLE STUMP':lx> -0.2?'LEG STUMP':'DOWN LEG';
}

function prMove(d){
var sw=num(d.swing,0),tn=num(d.turn,0);
if(d.bowlerType==='spin')return Math.abs(tn)>=0.4?(tn>0?'TURNS AWAY':'TURNS IN'):'';
return Math.abs(sw)>=0.5?(sw>0?'SWINGS AWAY':'SWINGS IN'):'';
}
MD.practise={
BALLS:PR_BALLS,






record:function(o){
if(!o|| !o.d|| !o.d.release||o.how==='run_out')return null;
var d=clone(o.d);
d.arm=o.arm==='L'?'L':'R';
d.around= !!o.around;
delete d.vel0;
var b={d:d,how:String(o.how||''),why:o.why?String(o.why):'',difficultyId:diffOk(o.difficultyId),hand:o.hand==='L'?'L':'R',
arm:d.arm,around:d.around,type:PR_TYPE[d.bowlerType]?d.bowlerType:'medium',source:String(o.source||'quick'),
batter:o.batter?clone(o.batter):null,venue:o.venue?String(o.venue):null,fm:o.fm||null,cfg:o.cfg||null,run:o.run||null,at:Date.now()};
PRAC.ball=b;
return b;
},
last:function(){return PRAC.ball;},
clear:function(){PRAC.ball=null;},

delivery:function(b){b=b||PRAC.ball;return b?clone(b.d):null;},

describe:function(b){
b=b||PRAC.ball;
if(!b)return null;
var d=b.d,kmh=Math.round(num(d.speed,0)*3.6),len=PR_LEN[d.length]||'GOOD LENGTH',line=prLine(d),mv=prMove(d);
if(d.variation==='slower'&&b.type!=='spin')mv=mv?'SLOWER · '+mv:'SLOWER BALL';
return{type:PR_TYPE[b.type],kmh:kmh,length:len,line:line,move:mv,text:[PR_TYPE[b.type],kmh+' KM/H',len,line,mv].filter(Boolean).join(' · ')};
},

middled:function(c,out){
if(!c||out|| !c.connected||(c.edge&&c.edge!=='none'))return false;
var g=c.timing&&c.timing.grade;
return g==='perfect'||g==='good';
},

verdict:function(n,of){
n=Math.max(0,n|0);of=Math.max(1,of|0);
var said=n>=of?'Sorted. That one will not get you again.':n*2>=of?'Nearly there. One more look?':n>0?'Getting closer. Watch it onto the bat.':'Still got you. Watch it right onto the bat.';
return{big:n+' OF '+of+' MIDDLED',line:said};
}
};


var PNP_OVERS=[1,2,3,5,10,20];




var PNP_SHORT=[1,2,3,5],PNP_LONG=10;

var PNP_COLS=['#C8F03C','#FF5A66','#3FD0E8','#F5A524','#B58CFF','#4FD68B','#FF8AC6','#F4ECD8'];
var PNP_R={accuracy:72,pace:70,movement:64,variation:60,stamina:75};
MD.pnp={
OVERS:PNP_OVERS,

TOUR_OVERS:PNP_SHORT,
wicketsFor:function(overs){return overs<=1?2:overs<=2?3:overs<=3?4:overs<=5?5:10;},

isLong:function(overs){return(overs|0)>=PNP_LONG;},

lengthName:function(overs){overs=overs|0;return overs>=PNP_LONG?'T'+overs:overs+(overs===1?' OVER':' OVERS');},

tourOvers:function(overs){return PNP_SHORT.indexOf(overs)>=0?overs:PNP_OVERS.indexOf(overs)>=0?PNP_SHORT[PNP_SHORT.length-1]:1;},

begin:function(setup,seed){
var first=setup.first===0||setup.first===1?setup.first:(U.makeRng?U.makeRng(seed^0x7055)():Math.random())<0.5?0:1;
var ov=PNP_OVERS.indexOf(setup.overs)>=0?setup.overs:2;
return{id:'pnp',setup:clone(setup),seed:seed>>>0,overs:ov,wickets:MD.pnp.wicketsFor(ov),first:first,tossed:setup.first!==0&&setup.first!==1,
names:[String(setup.names[0]||'PLAYER 1').slice(0,14),String(setup.names[1]||'PLAYER 2').slice(0,14)],
teams:[setup.teams[0],setup.teams[1]],innings:[],result:null,

ids:Array.isArray(setup.ids)?[String(setup.ids[0]||''),String(setup.ids[1]||'')]:null,
cols:Array.isArray(setup.cols)?[String(setup.cols[0]||PNP_COLS[0]),String(setup.cols[1]||PNP_COLS[1])]:[PNP_COLS[0],PNP_COLS[1]],
tour:setup.tour?clone(setup.tour):null};
},

next:function(pp){
if(pp.result||pp.innings.length>=2)return null;
var no=pp.innings.length,bat=no===0?pp.first:1-pp.first;
var target=no===1?pp.innings[0].runs+1:null;
return{no:no,bat:bat,bowl:1-bat,target:target,
label:no===0?upper(pp.names[bat])+' BATS FIRST'
:chaseText({who:pp.names[bat],one:true,runs:0,target:target,ballsLeft:pp.overs*6})||upper(pp.names[bat])+' NEEDS '+target+' OFF '+(pp.overs*6)};
},

record:function(pp,x){
var nx=MD.pnp.next(pp);
if(!nx)return pp.result;
var l=x&&x.batters&&x.stats?{runs:x.runs,wickets:x.wickets,balls:x.balls,fours:x.stats.fours,sixes:x.stats.sixes}
:{runs:num(x&&x.runs,0),wickets:num(x&&x.wickets,0),balls:num(x&&x.balls,0),fours:num(x&&x.fours,0),sixes:num(x&&x.sixes,0)};
l.bat=nx.bat;
pp.innings.push(l);
if(pp.innings.length<2)return null;
var a=pp.innings[0],b=pp.innings[1],w=b.runs>a.runs?b.bat:a.runs>b.runs?a.bat:null;
var text=w===null?'TIED. REMATCH, OBVIOUSLY.':
w===b.bat?upper(pp.names[w])+' WINS BY '+plural(pp.wickets-b.wickets,'WICKET'):
upper(pp.names[w])+' WINS BY '+plural(a.runs-b.runs,'RUN');
pp.result={winner:w,text:text,lines:[a,b]};
var S=store();

var hiKey=String(pp.overs),hiRuns=Math.max(a.runs,b.runs);
if(!S.pnp.top||typeof S.pnp.top!=='object')S.pnp.top={};
pp.result.hi={runs:hiRuns,prev:S.pnp.top[hiKey]|0,overs:pp.overs};
if(hiRuns>(S.pnp.top[hiKey]|0))S.pnp.top[hiKey]=hiRuns;
S.pnp.played++;
if(w!==null)S.pnp.wins[w]=(S.pnp.wins[w]||0)+1;
S.pnp.names=pp.names.slice();

if(pp.ids&&friendOf(pp.ids[0])&&friendOf(pp.ids[1])&&pp.ids[0]!==pp.ids[1])MD.pnp.recordH2H(pp.ids[0],pp.ids[1],w===null?null:pp.ids[w]);
save();
return pp.result;
},

bowlerOf:function(player){
var BM=TC.BowlMode,style='medium';
try{if(player&&BM&&BM.styleOf)style=BM.styleOf(player);}catch(e){style='medium';}
return{name:player?player.short||player.name||'':'',style:style,arm:player&&player.arm==='L'?'L':'R',ratings:PNP_R};
},


planBall:function(o){
var b=MD.bowlOut.ball({bowler:o.bowler,variation:o.variation,target:o.target,u:o.u,rng:o.rng});
var d=b.delivery,BM=TC.BowlMode,desc=null;
try{desc=BM.describe(d);}catch(e){desc=null;}
return{delivery:d,noBall: !!d.isNoBall,wide: !!d.isWide,grade:b.grade,label:desc?desc.text:'',kmh:desc?desc.kmh:0,variation:o.variation||'stock'};
}
};









var FRIENDS_MAX=16,GROUPS_MAX=6,TOUR_KEY='tonk.modes.pnptour.v1';
function pnpS(){
var S=store().pnp;
if(!Array.isArray(S.friends))S.friends=[];
if(!Array.isArray(S.groups))S.groups=[];
if(!S.h2h||typeof S.h2h!=='object')S.h2h={};
if(!S.titles||typeof S.titles!=='object')S.titles={};
return S;
}
function cleanName(n){return String(n===null||n===undefined?'':n).replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,14);}
function nameKey(n){return cleanName(n).toUpperCase();}
function friendOf(id){var l=pnpS().friends;for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];return null;}
function pairKey(a,b){return a<b?a+'|'+b:b+'|'+a;}
MD.pnp.COLOURS=PNP_COLS;
MD.pnp.MAX_PLAYERS=8;

MD.pnp.freeColour=function(taken){
taken=taken||[];
for(var i=0;i<PNP_COLS.length;i++)if(taken.indexOf(PNP_COLS[i])<0)return PNP_COLS[i];
return PNP_COLS[taken.length%PNP_COLS.length];
};
MD.pnp.friends={

list:function(){return pnpS().friends.slice().sort(function(a,b){return(b.at||0)-(a.at||0);});},
get:friendOf,
byName:function(name){var k=nameKey(name),l=pnpS().friends;for(var i=0;i<l.length;i++)if(nameKey(l[i].name)===k)return l[i];return null;},

add:function(name,col){
var n=cleanName(name);
if(!n)return null;
var S=pnpS(),f=MD.pnp.friends.byName(n);
if(f){f.at=Date.now();save();return f;}
S.seq=(S.seq|0)+1;
var taken=S.friends.map(function(x){return x.col;});
f={id:'f'+S.seq.toString(36)+'-'+(Date.now()%46656).toString(36),name:n,col:PNP_COLS.indexOf(col)>=0?col:MD.pnp.freeColour(taken),at:Date.now()};
S.friends.push(f);
if(S.friends.length>FRIENDS_MAX){
var old=S.friends.slice().sort(function(a,b){return(a.at||0)-(b.at||0);})[0];
if(old&&old!==f)MD.pnp.friends.remove(old.id);
}
save();
return f;
},

rename:function(id,name){
var f=friendOf(id),n=cleanName(name);
if(!f)return{ok:false,why:'gone'};
if(!n)return{ok:false,why:'empty'};
var o=MD.pnp.friends.byName(n);
if(o&&o.id!==id)return{ok:false,why:'taken'};
f.name=n;save();
return{ok:true};
},
colour:function(id,col){var f=friendOf(id);if(!f||PNP_COLS.indexOf(col)<0)return false;f.col=col;save();return true;},

remove:function(id){
var S=pnpS(),n=S.friends.length;
S.friends=S.friends.filter(function(f){return f.id!==id;});
Object.keys(S.h2h).forEach(function(k){if(k.split('|').indexOf(id)>=0)delete S.h2h[k];});
delete S.titles[id];
S.groups=S.groups.filter(function(g){return g.ids.indexOf(id)<0;});
save();
return S.friends.length<n;
},
seen:function(ids){var t=Date.now();(ids||[]).forEach(function(id,i){var f=friendOf(id);if(f)f.at=t+i;});}
};

MD.pnp.h2h=function(a,b){
var r=pnpS().h2h[pairKey(a,b)]||null,fa=friendOf(a),fb=friendOf(b);
var wa=r?(a<b?r.a:r.b)|0:0,wb=r?(a<b?r.b:r.a)|0:0,t=r?r.t|0:0,n=wa+wb+t;
var na=upper(fa?fa.name:'PLAYER'),nb=upper(fb?fb.name:'PLAYER');
var text= !n?'FIRST MEETING':wa>wb?na+' LEADS '+nb+' '+wa+'-'+wb:wb>wa?nb+' LEADS '+na+' '+wb+'-'+wa:'ALL SQUARE '+wa+'-'+wb;

var lo=a<b?a:b,hi=a<b?b:a,sid=r&&r.sw==='a'?lo:r&&r.sw==='b'?hi:null;
return{a:wa,b:wb,t:t,n:n,text:text,streak:sid?r.s|0:0,streakId:sid};
};

MD.pnp.recordH2H=function(a,b,winner){
var H=pnpS().h2h,k=pairKey(a,b),r=H[k]||(H[k]={a:0,b:0,t:0,at:0});
var lo=a<b?a:b;
var wk=winner===null||winner===undefined?'':winner===lo?'a':'b';
if(!wk)r.t=(r.t|0)+1;
else if(wk==='a')r.a=(r.a|0)+1;
else r.b=(r.b|0)+1;

r.s=wk&&r.sw===wk?(r.s|0)+1:wk?1:0;
r.sw=wk;
r.at=Date.now();
MD.pnp.friends.seen([a,b]);
return MD.pnp.h2h(a,b);
};

MD.pnp.rememberGroup=function(ids,kind,overs){
if(!ids||ids.length<2|| !ids.every(function(id){return!!friendOf(id);}))return;
var S=pnpS(),k=ids.length===2?'h2h':kind==='ko'?'ko':'rr',key=ids.slice().sort().join(',')+':'+k;
S.groups=S.groups.filter(function(g){return g.ids.slice().sort().join(',')+':'+g.kind!==key;});
S.groups.unshift({ids:ids.slice(0,8),kind:k,overs:k==='h2h'?(PNP_OVERS.indexOf(overs)>=0?overs:1):MD.pnp.tourOvers(overs),at:Date.now()});
S.groups=S.groups.slice(0,GROUPS_MAX);
save();
};


MD.pnp.quickStarts=function(){
var S=pnpS();
return S.groups.filter(function(g){return g.ids.length>=2&&g.ids.every(function(id){return!!friendOf(id);});}).map(function(g){
var fs=g.ids.map(friendOf),names=fs.map(function(f){return f.name;});
var q={ids:g.ids.slice(),kind:g.kind,overs:g.overs,names:names,cols:fs.map(function(f){return f.col;})};
if(g.kind==='h2h'){q.title=upper(names[0])+' V '+upper(names[1]);q.line=MD.pnp.h2h(g.ids[0],g.ids[1]).text+(MD.pnp.isLong(g.overs)?' · '+MD.pnp.lengthName(g.overs):'');}
else{
q.title=names.length<=3?names.map(upper).join(', '):upper(names[0])+', '+upper(names[1])+' +'+(names.length-2);
var best=null;
g.ids.forEach(function(id){var n=S.titles[id]|0;if(n&&(!best||n>best.n))best={id:id,n:n};});
q.line=(g.kind==='ko'?'KNOCKOUT':'ROUND ROBIN')+' · '+plural(names.length,'PLAYER')+(best?' · '+upper(friendOf(best.id).name)+' '+plural(best.n,'TITLE'):'');
}
return q;
});
};
MD.pnp.titles=function(id){return pnpS().titles[id]|0;};



function tourSides(n,rng){
var D=TC.Data||{},ids=(D.TEAMS||[]).map(function(t){return t.id;});
try{(D.nationalTeams?D.nationalTeams():[]).forEach(function(t){ids.push(t.id);});}catch(e){}
if(!ids.length)ids=['WST','SCX'];
var pool=ids.slice(0,Math.max(n,5)),out=[];
for(var i=pool.length-1;i>0;i--){var j=Math.floor(rng()*(i+1)),x=pool[i];pool[i]=pool[j];pool[j]=x;}
for(var k=0;k<n;k++)out.push(pool[k%pool.length]);
return out;
}


function rrFixtures(n){
var m=n%2?n+1:n,ring=[],out=[];
for(var i=0;i<m;i++)ring.push(i);
for(var r=0;r<m-1;r++){
for(var k=0;k<m/2;k++){
var a=ring[k],b=ring[m-1-k];
if(a<n&&b<n)out.push({a:r%2?b:a,b:r%2?a:b,round:r,res:null});
}
ring.splice(1,0,ring.pop());
}
return out;
}
function koLabel(size,k){return size===2?'THE FINAL':size===4?'SEMI-FINAL '+(k+1):size===8?'QUARTER-FINAL '+(k+1):'MATCH '+(k+1);}

function koRound(T,entrants){
var size=entrants.length,pairs=[];
for(var k=0;k<size/2;k++){
var a=entrants[2*k],b=entrants[2*k+1],p={a:a,b:b,w:null,fi: -1,label:koLabel(size,k)};
if(a<0||b<0)p.w=a<0?b:a;
else{p.fi=T.fixtures.length;T.fixtures.push({a:a,b:b,round:T.rounds.length,res:null,label:p.label});}
pairs.push(p);
}
T.rounds.push(pairs);

if(pairs.every(function(x){return x.w!==null;})&&pairs.length>1)koRound(T,pairs.map(function(x){return x.w;}));
}
MD.pnp.tour={

create:function(o,seed){
seed=(seed>>>0)||1;
var rng=U.makeRng?U.makeRng(seed^0x70e7):Math.random;
var ps=(o.players||[]).slice(0,8).map(function(p,i){return{id:String(p.id||'p'+i),name:cleanName(p.name)||'PLAYER '+(i+1),col:PNP_COLS.indexOf(p.col)>=0?p.col:PNP_COLS[i%8]};});
var sides=tourSides(ps.length,rng);
ps.forEach(function(p,i){p.team=sides[i];});
var T={v:1,id:'t'+seed.toString(36),kind:o.kind==='ko'?'ko':'rr',overs:MD.pnp.tourOvers(o.overs),venue:o.venue||null,seed:seed,
players:ps,fixtures:[],rounds:[],champion:null,at:Date.now()};
if(T.kind==='rr')T.fixtures=rrFixtures(ps.length).map(function(f,i){f.label='MATCH '+(i+1);return f;});
else{

var order=ps.map(function(p,i){return i;});
for(var i=order.length-1;i>0;i--){var j=Math.floor(rng()*(i+1)),x=order[i];order[i]=order[j];order[j]=x;}
var size=2;
while(size<ps.length)size*=2;
var slots=[];
for(var s=0;s<size/2;s++){slots.push(s<order.length?order[s]: -1);slots.push(size-1-s<order.length?order[size-1-s]: -1);}
koRound(T,slots);
}
return T;
},

next:function(T){
if(!T||T.champion!==null)return null;
for(var i=0;i<T.fixtures.length;i++)if(!T.fixtures[i].res){var f=T.fixtures[i];return{fi:i,a:f.a,b:f.b,label:f.label,pa:T.players[f.a],pb:T.players[f.b],round:f.round};}
return null;
},

record:function(T,fi,pp){
var f=T&&T.fixtures[fi];
if(!f||f.res|| !pp|| !pp.result)return{done:false};
var r=pp.result,inn=pp.innings||[],runs=[0,0],w=r.winner===null||r.winner===undefined?null:r.winner===0?f.a:f.b;
inn.forEach(function(x){runs[x.bat]=x.runs;});
if(T.kind==='ko'&&w===null){

f.res={w:null,r:runs,text:r.text,replayed:true};
var rf={a:f.b,b:f.a,round:f.round,res:null,label:f.label+' (AGAIN)'};
T.fixtures.splice(fi+1,0,rf);
T.rounds[f.round].forEach(function(p){if(p.fi>fi)p.fi+=1;if(p.fi===fi)p.fi=fi+1;});
return{done:false,replay:true};
}
f.res={w:w,r:runs,text:r.text};
if(T.kind==='ko'){
var round=T.rounds[f.round];
round.forEach(function(p){if(p.fi===fi)p.w=w;});
if(round.every(function(p){return p.w!==null;})){
if(round.length===1)T.champion=round[0].w;
else koRound(T,round.map(function(p){return p.w;}));
}
}else if(T.fixtures.every(function(x){return!!x.res;}))T.champion=MD.pnp.tour.table(T)[0].i;
if(T.champion!==null){
var cid=T.players[T.champion].id,S=pnpS();
if(friendOf(cid)){S.titles[cid]=(S.titles[cid]|0)+1;save();}
}
return{done:T.champion!==null,champion:T.champion};
},

table:function(T){
var rows=T.players.map(function(p,i){return{i:i,id:p.id,name:p.name,col:p.col,team:p.team,p:0,w:0,l:0,t:0,pts:0,rd:0,rf:0};});
T.fixtures.forEach(function(f){
if(!f.res||f.res.replayed)return;
var A=rows[f.a],B=rows[f.b],ra=f.res.r[0]|0,rb=f.res.r[1]|0;
A.p++;B.p++;A.rf+=ra;B.rf+=rb;A.rd+=ra-rb;B.rd+=rb-ra;
if(f.res.w===null){A.t++;B.t++;A.pts++;B.pts++;}
else if(f.res.w===f.a){A.w++;B.l++;A.pts+=2;}
else{B.w++;A.l++;B.pts+=2;}
});
return rows.sort(function(x,y){return y.pts-x.pts||y.rd-x.rd||y.w-x.w||y.rf-x.rf||x.i-y.i;});
},

view:function(T){
var played=T.fixtures.filter(function(f){return!!f.res;}).length,n=T.players.length;
var total=T.kind==='rr'?n*(n-1)/2:n-1;
total+=T.fixtures.filter(function(f){return f.res&&f.res.replayed;}).length;
var v={kind:T.kind,label:T.kind==='ko'?'KNOCKOUT':'ROUND ROBIN',overs:T.overs,players:T.players,played:played,total:total,
next:MD.pnp.tour.next(T),done:T.champion!==null,champion:T.champion!==null?T.players[T.champion]:null};
if(T.kind==='rr')v.table=MD.pnp.tour.table(T);
else v.rounds=T.rounds.map(function(rd){return rd.map(function(p){return{a:p.a>=0?T.players[p.a]:null,b:p.b>=0?T.players[p.b]:null,w:p.w!==null&&p.w>=0?T.players[p.w]:null,label:p.label,res:p.fi>=0?T.fixtures[p.fi].res:null};});});
return v;
},

matchSetup:function(T,fi){
var f=T.fixtures[fi],A=T.players[f.a],B=T.players[f.b],tb=B.team;
if(tb===A.team)tb=A.team==='SCX'?'WST':'SCX';
return{names:[A.name,B.name],ids:[A.id,B.id],cols:[A.col,B.col],teams:[A.team,tb],overs:T.overs,venue:T.venue,first:'toss',tour:{id:T.id,fi:fi,label:f.label}};
}
};





var CAB_KEEP=12;
function cabS(){
var c=store().cab;
if(!c||typeof c!=='object')c=store().cab=blank().cab;
if(!Array.isArray(c.last))c.last=[];
if(!c.wk||typeof c.wk!=='object'||Array.isArray(c.wk))c.wk={};
return c;
}
var MEDAL_RANK={bronze:1,silver:2,gold:3};
function medalOf(stars){return stars>=3?'gold':stars===2?'silver':stars===1?'bronze':null;}
MD.cabinet={
medalOf:medalOf,

add:function(mode,medal,what){
if(medal!=='gold'&&medal!=='silver'&&medal!=='bronze')return null;
var c=cabS();
c[medal]=(c[medal]|0)+1;c.n=(c.n|0)+1;
var key='m'+Date.now().toString(36)+c.n.toString(36);
c.last.unshift({k:key,m:medal,mode:String(mode||''),what:String(what||'').slice(0,40),at:Date.now(),x2:false});
c.last=c.last.slice(0,CAB_KEEP);
save();
return key;
},

double:function(key){
var c=cabS(),e=null;
c.last.forEach(function(x){if(x.k===key)e=x;});
if(!e||e.x2)return false;
e.x2=true;c[e.m]=(c[e.m]|0)+1;
save();
return true;
},

sync:function(){
var St=TC.Store,any=false;
if(!St||typeof St.doubled!=='function')return false;
cabS().last.forEach(function(x){if(!x.x2&&St.doubled(x.k))any=MD.cabinet.double(x.k)||any;});
return any;
},
entry:function(key){var e=null;cabS().last.forEach(function(x){if(x.k===key)e=x;});return e?clone(e):null;},
view:function(){var c=cabS();return{gold:c.gold|0,silver:c.silver|0,bronze:c.bronze|0,total:(c.gold|0)+(c.silver|0)+(c.bronze|0),last:clone(c.last)};},


week:function(wkKey,medal,what){
if(!MEDAL_RANK[medal]||typeof wkKey!=='string'|| !wkKey)return null;
var c=cabS(),w=c.wk[wkKey],e=null;
if(w&&w.k)c.last.forEach(function(x){if(x.k===w.k)e=x;});
if(!w){
var k=MD.cabinet.add('week',medal,what);
if(!k)return null;
c.wk[wkKey]={m:medal,k:k};
var keys=Object.keys(c.wk).sort();
while(keys.length>CAB_KEEP)delete c.wk[keys.shift()];
save();
return{key:k,medal:medal,prev:null,fresh:true,up:false};
}
if((MEDAL_RANK[medal]||0)<=(MEDAL_RANK[w.m]||0)){
if(e&&what&&e.what!==String(what).slice(0,40)){e.what=String(what).slice(0,40);save();}
return{key:w.k,medal:w.m,prev:w.m,fresh:false,up:false};
}
var prev=w.m;
c[prev]=Math.max(0,(c[prev]|0)-1);c[medal]=(c[medal]|0)+1;
w.m=medal;
if(e){e.m=medal;if(what)e.what=String(what).slice(0,40);}
save();
return{key:w.k,medal:medal,prev:prev,fresh:false,up:true};
},

weekMedal:function(wkKey){var w=cabS().wk[wkKey];return w&&MEDAL_RANK[w.m]?w.m:null;}
};





function SCN0(){return TC.Scenarios||null;}
MD.week={
medalOf:function(stars,of){var o=of||9;return stars>=o?'gold':stars>=Math.round(o*2/3)?'silver':'bronze';},

view:function(date){
var S0=SCN0();
if(!S0||typeof S0.weekStars!=='function')return null;
var ws=S0.weekStars(date),wk=(S0.store().weeks||{})[ws.key]||{},done=0;
ws.ids.forEach(function(id){if((wk[id]|0)>=1)done++;});
var label=typeof S0.weekLabel==='function'?S0.weekLabel(date):ws.key;
return{key:ws.key,label:label,ids:ws.ids.slice(),done:done,of:ws.ids.length,stars:ws.stars,max:ws.of,
complete:ws.ids.length>0&&done===ws.ids.length,medal:MD.cabinet.weekMedal(ws.key)};
},


check:function(date){
var v=MD.week.view(date);
if(!v|| !v.complete)return null;
var line=v.stars+' OF '+v.max+' \u2605 THIS WEEK';
var r=MD.cabinet.week(v.key,MD.week.medalOf(v.stars,v.max),"THE WEEK'S MEDAL · "+v.label);
if(!r)return null;
try{if(TC.Achievements&&typeof TC.Achievements.moment==='function')TC.Achievements.moment('week_medal',{medal:r.medal});}catch(eA){}
return{medal:r.medal,prev:r.prev,fresh:r.fresh,up:r.up,stars:v.stars,max:v.max,label:v.label,line:line};
}
};










var DSM_DAY=86400000,DSM_EPOCH=Math.floor(Date.UTC(2026,0,1)/DSM_DAY),DSM_KEPT=30;
var DSM_CLUBS=['WST','SCX','DOC','NTN','UPT'];
var DSM_VENUES=['westville','docks','grand','village','beach','koppie','snowline','cay','megabowl','fort','mirage','patang'];
var DSM_WD=['MON','TUE','WED','THU','FRI','SAT','SUN'],DSM_MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
function dsmHash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul?Math.imul(h,16777619):(h*16777619)|0;}return h>>>0;}
function dsmNow(date){var d=date instanceof Date?date:(date!==undefined&&date!==null?new Date(date):new Date());return isNaN(d.getTime())?new Date():d;}

function dsmDay(date){var d=dsmNow(date);return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DSM_DAY);}

function dsmDate(dn){var x=new Date(Math.floor(dn)*DSM_DAY);return new Date(x.getUTCFullYear(),x.getUTCMonth(),x.getUTCDate(),12);}
function dsmLabel(dn){var d=new Date(dn*DSM_DAY);return DSM_WD[((dn+3)%7+7)%7]+' '+d.getUTCDate()+' '+DSM_MON[d.getUTCMonth()];}
function dsmShort(dn){var d=new Date(dn*DSM_DAY);return d.getUTCDate()+' '+DSM_MON[d.getUTCMonth()];}
function dsmKey(dn){var d=new Date(dn*DSM_DAY);return d.getUTCFullYear()+('0'+(d.getUTCMonth()+1)).slice(-2)+('0'+d.getUTCDate()).slice(-2);}
function dsmS(){
var S=store(),d=S.dsm;
if(!d||typeof d!=='object')d=S.dsm=blank().dsm;
if(!d.days||typeof d.days!=='object'||Array.isArray(d.days))d.days={};
d.top=Math.max(0,num(d.top,0));d.topDay=num(d.topDay,-1);
return d;
}
function dsmPrune(d){var ks=Object.keys(d.days).sort(function(a,b){return+a- +b;});while(ks.length>DSM_KEPT)delete d.days[ks.shift()];}
function fmtN(n){return String(Math.round(num(n,0))).replace(/\B(?=(\d{3})+(?!\d))/g,',');}

function dsmBalls(shots){
var out='';
(shots||[]).forEach(function(s,i){if(i&&i%6===0)out+=' ';out+=s.six?'6':s.out?'W':s.four?'4':'\u2022';});
return out.slice(0,60);
}
MD.dsmash={
EPOCH:DSM_EPOCH,KEPT:DSM_KEPT,KIND:'balls',DIFF:'easy',
day:dsmDay,

refreshIn:function(date){var d=dsmNow(date);return Math.max(0,new Date(d.getFullYear(),d.getMonth(),d.getDate()+1).getTime()-d.getTime());},
dateOf:dsmDate,
label:dsmLabel,
key:dsmKey,

seed:function(dn){return dsmHash('tonk.dsmash:'+Math.floor(dn))||1;},

setup:function(dn){
dn=Math.floor(dn);
var h=dsmHash('tonk.dsmash.setup:'+dn),t=h%DSM_CLUBS.length,o=(t+1+(Math.floor(h/7)%(DSM_CLUBS.length-1)))%DSM_CLUBS.length;
return{kind:'balls',difficultyId:diffOk('easy'),bowler:'mixed',team:DSM_CLUBS[t],opponent:DSM_CLUBS[o],
venue:DSM_VENUES[Math.floor(h/131)%DSM_VENUES.length],dsm:dn};
},

is:function(setup){return!!(setup&&typeof setup.dsm==='number'&&setup.dsm>=DSM_EPOCH);},
entry:function(dn){var e=dsmS().days[String(Math.floor(dn))];return e?clone(e):null;},


today:function(date){
var dn=dsmDay(date),d=dsmS(),e=d.days[String(dn)]||null;
return{day:dn,label:dsmLabel(dn),setup:MD.dsmash.setup(dn),entry:e?clone(e):null,taken: !!e,done: !!(e&&e.d),score:e?e.s|0:0,
best:d.top>0&&d.topDay>=DSM_EPOCH?{s:d.top,day:d.topDay,label:dsmShort(d.topDay)}:null,history:MD.dsmash.history(date,7)};
},

history:function(date,n){
var t=dsmDay(date),d=dsmS(),out=[];
for(var k=(n||7)-1;k>=0;k--){
var dn=t-k,x=new Date(dn*DSM_DAY);
out.push({day:dn,wd:DSM_WD[((dn+3)%7+7)%7],d:x.getUTCDate(),e:d.days[String(dn)]?clone(d.days[String(dn)]):null,today:dn===t});
}
return out;
},

take:function(dn){
dn=Math.floor(dn);
var d=dsmS(),k=String(dn);
if(!(dn>=DSM_EPOCH)||d.days[k])return false;
d.days[k]={s:0,x:0,l:0,m:'',b:'',d:0};
dsmPrune(d);
save();durable();
return true;
},

record:function(dn,sum,shots){
dn=Math.floor(dn);
var d=dsmS(),e=d.days[String(dn)];
if(!e||e.d|| !sum)return null;
e.s=Math.max(0,num(sum.score,0))|0;e.x=sum.sixes|0;e.l=sum.longest|0;e.m=sum.medal||'';e.b=dsmBalls(shots);e.d=1;
var prevTop=d.top,newTop=e.s>d.top;
if(newTop){d.top=e.s;d.topDay=dn;}
save();durable();
return{day:dn,score:e.s,newTop:newTop&&prevTop>0,prevTop:prevTop};
},


shareText:function(dn,date){
dn=Math.floor(dn);
var d=dsmS(),e=d.days[String(dn)];
if(!e|| !e.d)return'';
var lines=['Matchday Cricket Daily Smash, '+dsmLabel(dn)];
lines.push(fmtN(e.s)+' pts · '+e.x+(e.x===1?' six':' sixes')+(e.l?' · longest '+e.l+' m':'')+(e.m?' · '+upper(e.m):''));
if(e.b)lines.push(e.b);
var hist=MD.dsmash.history(date||dsmDate(dn),7),row=[],any=0;
hist.forEach(function(x){row.push(x.e&&x.e.d?fmtN(x.e.s):'-');if(x.e&&x.e.d&&x.day!==dn)any++;});
if(any)lines.push('Last 7 days: '+row.join(' '));
if(d.top>0&&d.topDay>=DSM_EPOCH&&d.topDay!==dn)lines.push('My best day: '+fmtN(d.top)+' ('+dsmShort(d.topDay)+')');
lines.push('Same 20 balls for everyone today. Beat it.');
var text=lines.join('\n');
try{if(TC.Share&&typeof TC.Share.withLink==='function')text=TC.Share.withLink(text,'smash');}catch(e2){}
return text;
},


intro:function(dn,date){
dn=Math.floor(dn);
var s=MD.dsmash.setup(dn),d=dsmS(),e=d.days[String(dn)]||null,first= !e;
var best=d.top>0&&d.topDay>=DSM_EPOCH?'YOUR BEST DAY: '+fmtN(d.top)+' ('+dsmShort(d.topDay)+')':'';


return{mode:'sixsmash',dsm:{day:dn,counted:first},eyebrow:'THE DAILY SMASH · '+dsmLabel(dn),
title:first?'THE DAILY SMASH':'PRACTICE',big:'20 BALLS',
lines:['The same 20 balls for everyone today.',
first?'Your first try counts. After it, practise for free.':e.d?'Today\'s try is in: '+fmtN(e.s)+'. This one is free practice.':'Today\'s try was left early. This one is free practice.',
'Hit sixes for points. Long sixes in a row score most.',
'Out? It costs that ball and your streak, nothing more.'],
medals:MD.smash.cuts(s.kind,s.difficultyId),bestLine:first?best:e.d?'TODAY: '+fmtN(e.s):'',
cta:first?'TAKE TODAY\'S TRY':'PRACTISE'};
},

submit:function(dn,score){
var ids=TC.PGS_IDS&&TC.PGS_IDS.leaderboards,id=ids&&typeof ids.daily_smash==='string'?ids.daily_smash:'';
var G=TC.PlayGames;
if(!id|| !(score>0)|| !G||typeof G.submitScore!=='function')return false;
try{G.submitScore('daily_smash',Math.round(score),'d'+dsmKey(dn));return true;}catch(e){return false;}
}
};












var RATE_PTS=[[1,12],[2,11.6],[5,11.2],[10,10.5],[20,10.1],[50,6.65]];
function realRate(overs,diff){
var o=clamp(num(overs,20),1,50),r=RATE_PTS[RATE_PTS.length-1][1];
for(var i=1;i<RATE_PTS.length;i++){
var a=RATE_PTS[i-1],b=RATE_PTS[i];
if(o<=b[0]){r=a[1]+(b[1]-a[1])*(o-a[0])/(b[0]-a[0]);break;}
}
var D=C.DIFFICULTY||{},base=D.normal&&D.normal.targetRate?D.normal.targetRate:2.9,dr=D[diffOk(diff)]&&D[diffOk(diff)].targetRate?D[diffOk(diff)].targetRate:base;
return r*dr/base;
}
var PITCHES=[{id:'venue',label:"GROUND'S OWN"},{id:'green',label:'GREEN'},{id:'flat',label:'FLAT'},{id:'dry',label:'DRY'},{id:'cracked',label:'CRACKED'}];
var PITCH_FEEL={green:{pace:0.75,spin:0.25,bounce:0.6},flat:{pace:0.5,spin:0.4,bounce:0.55},dry:{pace:0.4,spin:0.75,bounce:0.45},
cracked:{pace:0.55,spin:0.85,bounce:0.7}};
var CUSTOM_PREP={green:'green',flat:'flat',dry:'dry',cracked:'turner'};


var CUSTOM_NEXT=null;
function venues(){try{return TC.Stadium&&TC.Stadium.VENUES?TC.Stadium.VENUES.slice():[];}catch(e){return[];}}
function venue(id){var v=venues();for(var i=0;i<v.length;i++)if(v[i].id===id)return v[i];return v[0]||{id:id||'westville',name:id,pitch:null};}
MD.custom={
PITCHES:PITCHES,
TIMES:[{id:'day',label:'DAY'},{id:'night',label:'DAY/NIGHT'}],
venues:venues,
venue:venue,

wicketsFor:function(overs){
var W=C.MODES&&C.MODES.chase&&C.MODES.chase.wicketsFor?C.MODES.chase.wicketsFor:{};
return W[overs]||(overs<=1?2:clamp(Math.round(2+overs*0.8),2,10));
},

rate:realRate,

target:function(overs,diff,seed){
var ov=clamp(Math.round(num(overs,20)),1,50),rng=U.makeRng?U.makeRng(((seed>>>0)^0x7A6E7)>>>0):Math.random;
return Math.max(6,Math.round(ov*realRate(ov,diff)*(0.97+0.06*rng())));
},

format:function(overs){return overs>25?'ODI':'T20';},



time:function(setup,v){
var t=setup?setup.time:null;
if(t==='day'||t==='night'||t==='dusk')return t;
v=v||venue(setup?setup.venue:null);
return v&&(v.time==='night'||v.time==='dusk')?v.time:'day';
},


config:function(setup,seed){
var ov=clamp(Math.round(num(setup.overs,5)),1,50),wk=setup.wickets>0?clamp(Math.round(setup.wickets),1,10):MD.custom.wicketsFor(ov);
var v=venue(setup.venue),pitch=setup.pitch&&PITCH_FEEL[setup.pitch]?setup.pitch:null;
var vEntry=merge(v,{pitch:pitch?merge(PITCH_FEEL[pitch],{kind:pitch}):v.pitch});
var time=MD.custom.time(setup,v),cond=null;
try{
if(TC.Conditions&&typeof TC.Conditions.make==='function'){


cond=TC.Conditions.make({seed:seed,venue:vEntry,time:time,format:ov>=30?'ODI':'T20',prep:pitch?CUSTOM_PREP[pitch]:null,prepBy:pitch?'home':null});
}
}catch(e){cond=null;}
var fmt=MD.custom.format(ov),tg=setup.target>0?Math.round(setup.target):MD.custom.target(ov,setup.difficultyId,seed);
var match={overs:ov,wickets:wk,target:tg,format:fmt};
if(cond)match.conditions=cond;
return{mode:'chase',overs:ov,wickets:wk,team:setup.team,opponent:setup.opponent,venue:v.id,time:time,difficulty:diffOk(setup.difficultyId),
target:tg,format:fmt,match:match,conditions:cond};
},


preview:function(setup){
if(!CUSTOM_NEXT)CUSTOM_NEXT=newSeed();
var c=null;
try{c=MD.custom.config(setup||{},CUSTOM_NEXT);}catch(e){c=null;}
try{return c&&c.conditions&&TC.Pitch&&typeof TC.Pitch.report==='function'?TC.Pitch.report(c.conditions):null;}catch(e2){return null;}
},

takeSeed:function(){var s=CUSTOM_NEXT;CUSTOM_NEXT=null;return s!==null?s:newSeed();},



toss:function(setup,seed,cond){
if(setup&&setup.target>0)return{mine:true,decision:'bowl',batFirst:false};
var rng=U.makeRng?U.makeRng(((seed>>>0)^0x7055C)>>>0):Math.random;
var mine=rng()<0.5,pref=setup&&setup.toss==='bowl'?'bowl':'bat';
var wet= !!(cond&&((cond.dew||0)>0.15||cond.sky==='damp'||cond.sky==='overcast'||(cond.pitch&&cond.pitch.kind==='green')));
var theirs=wet?'bowl':rng()<0.6?'bat':'bowl',decision=mine?pref:theirs;
return{mine:mine,decision:decision,batFirst:mine?decision==='bat':decision==='bowl'};
},


reply:function(c,mine,seed){
var rng=U.makeRng?U.makeRng(((seed>>>0)^0x4E91)>>>0):Math.random,balls=c.overs*6,wk=c.wickets;
var need=(mine.runs|0)+1,par=Math.max(1,Math.round(num(c.target,need)*(0.84+rng()*0.3)));
var out={runs:0,wickets:0,balls:balls};
if(par>=need){
out.runs=need+(rng()<0.3?Math.floor(rng()*4):0);
out.wickets=Math.min(wk-1,Math.floor(rng()*wk*0.75));
out.balls=clamp(Math.round(balls*Math.min(1,need/par)*(0.82+rng()*0.18)),1,balls);
}else{
out.runs=Math.min(par,need-1);
out.wickets=rng()<0.45?wk:Math.floor(rng()*wk);
if(out.wickets>=wk)out.balls=clamp(Math.round(balls*(0.7+rng()*0.3)),1,balls);
}
var t=c.teamName||'YOU',o=c.oppName||'THEM';
if(out.runs>=need){out.winner='ai';out.text=upper(o)+' WIN BY '+plural(wk-out.wickets,'WICKET');}
else if(out.runs===need-1){out.winner=null;out.text='TIED. NOBODY GOES HOME HAPPY.';}
else{out.winner='player';out.text=upper(t)+' WIN BY '+plural(need-1-out.runs,'RUN');}
return out;
}
};




var SMASH_PACE={PRE:0.4,PRE_FIRST:1.6,PRE_SIX:0.7,PRE_MONSTER:1.8,WINDUP:0.4,SIX_HOLD:0.3,MONSTER_HOLD:0.9,
FOUR_MAX:1.1,RUNS:0.8,CATCH_HOLD:0.7,RESULT:0.25,RESULT_BOUNDARY:0.4,RESULT_WICKET:0.6};
MD.smash.PACE=SMASH_PACE;

function smashCut(p,h,big){
var T=SMASH_PACE;
if(!p)return false;
if(p.result==='six')return h>=num(p.ballEndT,0)+(big?T.MONSTER_HOLD:T.SIX_HOLD);
if(p.catchT)return h>=p.catchT+T.CATCH_HOLD;
if(p.result==='four')return h>=Math.min(num(p.ballEndT,T.FOUR_MAX)+0.15,T.FOUR_MAX);
return h>=T.RUNS;
}
MD.smash.cut=smashCut;






var PNP_KEY='tonk.modes.pnp.v1';
function overs(balls){return Math.floor(balls/6)+'.'+(balls%6);}


function chaseText(o){
try{var c=TC.Match&&typeof TC.Match.chase==='function'?TC.Match.chase(o):null;return c&&c.kind!=='reached'?c.text:'';}catch(e){return'';}
}
function pnpWrite(run,st){
var s=io();
if(!s|| !run|| !run.data|| !run.data.pp||run.data.pp.result)return false;
var rec={v:1,at:Date.now(),setup:run.setup,pp:run.data.pp,inn:st?run.data.inn:null,overNo:st?run.data.overNo|0:0,match:st||null};
try{s.setItem(PNP_KEY,JSON.stringify(rec,TC.Match&&TC.Match.jsonReplacer?TC.Match.jsonReplacer:null));durable();return true;}catch(e){return false;}
}
function pnpRead(){
var s=io(),o=null;
if(!s)return null;
try{o=JSON.parse(s.getItem(PNP_KEY)||'null');}catch(e){o=null;}
return o&&o.v===1&&o.pp&&o.setup&& !o.pp.result&&MD.pnp.next(o.pp)?o:null;
}
function pnpClear(){var s=io();if(s){try{s.removeItem(PNP_KEY);durable();}catch(e){}}}
MD.pnpDiscard=pnpClear;

MD.pnpSaved=function(){
var o=pnpRead();
if(!o)return null;
var pp=o.pp,nx=MD.pnp.next(pp),m=o.match,line;
if(m&&o.inn){
var cw=o.inn.target?chaseText({runs:m.runs|0,target:o.inn.target,ballsLeft:Math.max(0,pp.overs*6-(m.balls|0))}):'';
line=upper(pp.names[o.inn.bat])+' '+(m.runs|0)+'/'+(m.wickets|0)+' ('+overs(m.balls|0)+' OV)'+(cw?' · '+cw:'');
}
else line=nx?nx.label:'';
return{names:pp.names.slice(),line:line,at:o.at||0};
};


MD.pnpTour={
load:function(){
var s=io(),o=null;
if(!s)return null;
try{o=JSON.parse(s.getItem(TOUR_KEY)||'null');}catch(e){o=null;}
return o&&o.v===1&&Array.isArray(o.players)&&o.players.length>=2&&Array.isArray(o.fixtures)&&Array.isArray(o.rounds)?o:null;
},
save:function(T){var s=io();if(!s|| !T)return false;try{s.setItem(TOUR_KEY,JSON.stringify(T));durable();return true;}catch(e){return false;}},
clear:function(){var s=io();if(s){try{s.removeItem(TOUR_KEY);durable();}catch(e){}}},

current:function(){
var T=MD.pnpTour.load();
if(!T||T.champion!==null)return null;
var v=MD.pnp.tour.view(T),nx=v.next;
return{T:T,view:v,label:v.label+' · MATCH '+Math.min(v.total,v.played+1)+' OF '+v.total,line:nx?'NEXT: '+upper(nx.pa.name)+' V '+upper(nx.pb.name):''};
}
};


var COUNTED={sixsmash:1,superover:1,lastover:1,bowlout:1,pnp:1,qmatch:1};


function tourPaid(setup){
if(!setup|| !setup.tour|| !setup.tour.id)return false;
var T=null;
try{T=MD.pnpTour.load();}catch(e){T=null;}
return!!(T&&T.id===setup.tour.id&&T.fixtures.some(function(f){return!!(f&&f.res);}));
}

function counted(id,setup){return!!COUNTED[id]&& !(setup&&setup.code)&& !(id==='pnp'&&tourPaid(setup))&& !MD.dsmash.is(setup);}
MD.counted=counted;


MD._cupPostRec=cupPostRec;
if(typeof root.document==='undefined'|| !root.document)return;

var RUN=null,SEQ=0,TICK={raf:0,last:0},HOOKED=false;
function G(){return TC.Game||null;}
function UI(){return TC.ModesUI||null;}
function ui(fn){
var M=UI();
if(!M||typeof M[fn]!=='function')return undefined;
try{return M[fn].apply(M,Array.prototype.slice.call(arguments,1));}catch(e){report(e,'ui.'+fn);return undefined;}
}
function sfx(name,o){try{if(TC.Audio&&TC.Audio.play&&(!TC.Audio.has||TC.Audio.has(name)))TC.Audio.play(name,o||{});}catch(e){}}
function buzz(p){try{if(TC.Native&&TC.Native.vibrate)TC.Native.vibrate(p);else if(TC.Input&&TC.Input.vibrate)TC.Input.vibrate(p);}catch(e){}}
function later(ms,fn){return root.setTimeout(function(){try{fn();}catch(e){report(e,'later');}},ms);}

function autoplay(){var p=TC.Params||{};return!root.TC_RELEASE&&p.autoplay!==undefined&&p.autoplay!=='0';}
function mine(meta){return!!(RUN&&meta&&meta.modes&&RUN.key&&meta.key===RUN.key);}
function mineCfg(cfg){return!!(cfg&&cfg.meta&&cfg.meta.modes);}


function launch(o){
var Gm=G();
if(!Gm||typeof Gm.startMatch!=='function')return false;
RUN.key='m'+(++SEQ)+'-'+RUN.id;
RUN.live={started:false,balls:0};
var cfg={mode:o.mode||'chase',overs:2,team:o.team,opponent:o.opponent,venue:o.venue,difficulty:diffOk(o.difficulty),
seed:o.seed,target:o.target,meta:{modes:RUN.id,key:RUN.key},
resume:o.resume||undefined,
labels:{restart:o.restartLabel===false?false:(o.restartLabel||'RESTART'),quit:o.quitLabel||'QUIT',menu:'MENU',
quitNote:quitNote(RUN.id,RUN.setup)},
modes:{match:o.match||{},ball:o.ball||null,hold:o.hold||null,marker:o.marker,sim:o.sim===undefined?false:o.sim,save: !!o.save,
heat: !!o.heat,pace:o.pace||null,setup:typeof o.setup==='function'?o.setup:null,
toss:o.toss||null,
custom:o.custom||null,
rule:typeof o.rule==='function'?o.rule:null,

lane:o.lane&&typeof o.lane==='object'?o.lane:null,field:typeof o.field==='function'?o.field:null,
ceremony:o.ceremony===false?false:undefined,

sixesOnly: !!o.sixesOnly,


bare: !!o.bare,



ads:o.ads&&typeof o.ads==='object'&&o.ads.key?o.ads:null}};
if(RUN.tie)cfg.meta.tieSO=true;
if(o.event)cfg.event=o.event;
if(o.time==='day'||o.time==='dusk'||o.time==='night')cfg.time=o.time;
ui('hideAll');
try{Gm.startMatch(cfg);}catch(e){report(e,'launch');return false;}
return true;
}



function typedTeam(id,type){
var t=teamOf(id);
if(!t|| !type||type==='mixed'|| !t.players)return null;
var c=merge(t,{});
c.players=t.players.map(function(p,i){return i>=6||p.bowl?merge(p,{bowl:type}):p;});
return c;
}
function focusMods(diff){var F=C.FOCUS||{},f=F[diffOk(diff)]||F.normal||{charges:2,scale:0.6};return{focus:{charges:f.charges,scale:f.scale}};}

function overChips(st){
var out=[];
if(!st)return out;
(st.overs||[]).forEach(function(o){out=out.concat(o||[]);});
return out.concat(st.thisOver||[]);
}

function chipBalls(chips){
return(chips||[]).map(function(c){var n=parseInt(c,10);return{text:c,out:c==='W'||c==='wdW',runs:isFinite(n)?n:0};});
}
function chipsOf(run,round){var C2=run.data.chips||(run.data.chips={});return C2[round]||(C2[round]={player:null,ai:null});}
MD.overChips=overChips;

function fitType(type,opts){
var o=merge(opts||{},{});
if(type==='spin'){
if(o.length==='yorker')o.length='full';
else if(o.length==='bouncer')o.length='short';
if(o.variation==='slower')delete o.variation;
}
return{type:type,opts:o};
}



function dailyMode(f,quiet){
try{
var r=TC.Daily&&typeof TC.Daily.modePlayed==='function'?TC.Daily.modePlayed(f):null;


if(r&&r.completed&&r.completed.length){
var n=r.coins&&r.coins.n?r.coins.n|0:0;
var line='MISSION DONE: '+r.completed.map(function(m){return m.text;}).join(' / ')+(n>0?' (+'+n+' coins)':'')+(r.streakDay?' STREAK DAY '+r.streakDay.n+'.':'');
if(quiet)return line;
ui('toast',line);
}
}catch(e){report(e,'daily');}
return'';
}
var DLY_LAST=null,PNP_MISSION='';






var QC_LAST=null;
function quickCoins(f,key,label){
var C=TC.Coins,res=null;
try{
if(C&&typeof C.quickWorth==='function'&&typeof C.on==='function'&&C.on()&&C.ready()){
var w=C.quickWorth(f),day=C.today(),r=w.n>0?C.earn('quick',{day:day,n:w.n}):null,q=C.quickToday(day);
res={n:r&&r.ok?r.n:0,from:r&&r.ok?r.from:C.balance(),bal:C.balance(),worth:w.n,today:q.n,cap:q.cap,capped:q.capped,
label:label||'QUICK PLAY',key:key||null};
if(!(res.n>0)&& !res.capped)res=null;
}
}catch(e){report(e,'coins.quick');res=null;}
QC_LAST=res;
return res;
}

MD.quickCoins=function(key){return QC_LAST&&(key===undefined||QC_LAST.key===key)?QC_LAST:null;};
MD._quickCoins=quickCoins;

function hasFifty(st){return!!(st&&Array.isArray(st.batters)&&st.batters.some(function(b){return b&&(b.runs|0)>=50;}));}



function recShare(lines){return{text:lines.filter(function(x){return!!x;}).join('\n'),title:'Matchday Cricket'};}
function inRow(n){return n+' IN A ROW';}
function superRec(run,r,mission){
var so=run.data.so,last=so.rounds[so.rounds.length-1]||{},p=last.player,a=last.ai;
var won=r.winner==='player',tags=[],pb=won&&r.streak>=2&&r.streak>r.prevTop;
if(won&&store().superover.won===1)tags.push({t:'FIRST WIN',k:'lime'});
if(won&&r.streak>=2)tags.push({t:inRow(r.streak),k:pb?'lime':''});
if(pb)tags.push({t:'PERSONAL BEST',k:'lime'});
else if(r.top>=2)tags.push({t:'YOUR BEST '+inRow(r.top),k:''});
if(so.rounds.length>1)tags.push({t:'NEEDED '+so.rounds.length+' SUPER OVERS',k:'amber'});
var hook=won?'Win the next one for '+(r.streak+1)+' in a row.':r.winner?(r.top>=2?'Your best is '+inRow(r.top)+'. Start another.':'Win one and the run starts.'):'Level is not a win. Go again.';
var line=function(t,x){return upper(t&&t.short)+' '+(x?x.runs+'/'+x.wickets:'-');};
return{tags:tags,hook:hook,mission:mission||'',
share:recShare(['MATCHDAY CRICKET SUPER OVER',line(so.team,p)+' v '+line(so.opp,a),won?'I won it. Beat that.':r.winner?'I lost it. Your turn.':'Level. Your turn.'])};
}
function bowlRec(run,r,sc,mission){
var q=r.rec||{},won=r.winner==='player',tags=[],N=sc.playerBalls|0,log=run.data.log||[],perfects=0;
log.forEach(function(x){if(x.who==='player'&&x.grade==='PERFECT')perfects++;});
if(q.perfectRun)tags.push({t:'PERFECT: '+sc.player+' OF '+N,k:'lime'});
if(sc.player>q.prevBest&&sc.player>0)tags.push({t:'PERSONAL BEST '+sc.player+' OF '+N,k:'lime'});
else if(q.best>0)tags.push({t:'YOUR BEST '+q.best+' OF '+N,k:''});
if(won&&q.streak>=2)tags.push({t:inRow(q.streak),k:q.streak>q.prevTop?'lime':''});
if(perfects>0)tags.push({t:perfects+' PERFECT RELEASE'+(perfects===1?'':'S'),k:'amber'});
var hook=won?'Win again for '+(q.streak+1)+' in a row.':r.winner?'Hit '+(q.best>=N?'all '+N:Math.min(N,q.best+1))+' and you beat your best.':'Sudden death settles it. Go again.';
if(q.perfectRun)hook='You cannot hit more than all '+N+'. Win again for a run.';
var vs=function(t,n){return upper(teamName(t))+' '+n;};
return{tags:tags,hook:hook,mission:mission||'',perfects:perfects,
share:recShare(['MATCHDAY CRICKET BOWL-OUT',vs(run.setup.team,sc.player)+' v '+vs(run.setup.opponent,sc.ai),sc.player+' OF '+N+' HIT'+(perfects?', '+perfects+' PERFECT':'')+'.'])};
}
function pnpRec(run,pp,h2h,mission){
var r=pp.result||{},w=r.winner,tags=[],hi=r.hi||{},nm=function(i){return upper(pp.names[i]);};
if(h2h&&h2h.streak>=2&&pp.ids){var wi=pp.ids[0]===h2h.streakId?0:1;tags.push({t:nm(wi)+' '+inRow(h2h.streak),k:'amber'});}

var lg=MD.pnp.isLong(hi.overs),at=lg?'HIGHEST '+MD.pnp.lengthName(hi.overs)+' SCORE':'HIGHEST SCORE AT '+MD.pnp.lengthName(hi.overs);
if(hi.runs>hi.prev&&hi.prev>0)tags.push({t:at+': '+hi.runs,k:'lime'});
else if(hi.prev>0)tags.push({t:(lg?at:'HIGHEST AT '+MD.pnp.lengthName(hi.overs))+': '+hi.prev,k:''});
var other=typeof pp.first==='number'?nm(1-pp.first):'';
var hook=w===null?'Tied. Settle it: the other one bats first.':(other?'REMATCH: '+other+' bats first this time.':'Rematch: the other one bats first.');
var a=pp.innings[0]||{},b=pp.innings[1]||{};
var inn=function(x){return nm(x.bat)+' '+x.runs+'/'+x.wickets;};
return{tags:tags,hook:hook,mission:mission||'',
share:recShare(['MATCHDAY CRICKET PASS & PLAY'+(MD.pnp.isLong(pp.overs)?' · '+MD.pnp.lengthName(pp.overs):''),inn(a)+' v '+inn(b),w===null?'Tied.':String(r.text||'').charAt(0)+String(r.text||'').slice(1).toLowerCase()+(h2h&&h2h.n>0?' '+h2h.text+'.':''),'Pass the phone. Beat that.'])};
}
function cupPostRec(r,view,nx,mission,wc){

var ps=wc&&r?cupPos(wc,r.fixture):null,np=nx?nx.pos||(wc?cupPos(wc,nx.fixture):null):null;
var tags=ps?[{t:ps.label,k:''}]:[];

var champ= !!(view.done&&r&&r.won&&view.champion&&view.champion===view.nation);
var hook=champ?'You won the cup.':view.done?'Your cup is over.':nx?'NEXT: '+(nx.stage==='final'?'THE FINAL':np?np.label:nx.label)+' v '+(nx.opp&&nx.opp.code?nx.opp.code:'?')+'.':'';
return{tags:tags,hook:hook,mission:mission||''};
}
function cupEndRec(sum,d,mission){
var tags=[];
if(d.champion)tags.push({t:sum.titles===1?'FIRST TITLE':'TITLE '+sum.titles,k:'lime'});
if(sum.pb&& !d.champion)tags.push({t:'PERSONAL BEST: '+upper(sum.finish),k:'lime'});
else if(sum.prevBest&& !d.champion)tags.push({t:'YOUR BEST: '+upper(sum.prevBest),k:''});
var hook=d.champion?'Another cup means a new draw.':sum.prevBest&& !sum.pb?'Your best is '+upper(sum.prevBest)+'. A new draw is waiting.':'Go again. The draw is different.';
return{tags:tags,hook:hook,mission:mission||'',
share:recShare(['MATCHDAY CRICKET · '+upper(d.title),upper(d.nationName)+': '+upper(sum.finish||'OUT')+'. Won '+sum.won+', lost '+sum.lost+'.','Beat that.'])};
}

function dailyFromEnd(e){
var st=e&&e.match,cfg=e&&e.cfg,id=e&&e.meta&&e.meta.modes;
if(!st|| !cfg||st===DLY_LAST||e.simmed||cfg.ftue||cfg.tutorial||cfg.career||cfg.full||e.full||cfg.mode==='nets')return;
if(id&&id!=='custom'&&id!=='pnp')return;
DLY_LAST=st;
if(id!=='pnp'){try{var Q=store().quick;Q.played=(Q.played|0)+1;save();}catch(eQ){report(eQ,'quick.count');}}

if(!id&&(!cfg.mode||cfg.mode==='chase'))quickCoins({kind:'chase',balls:st.balls|0,overs:num(cfg.overs,num(st.overs,0)),won: !!e.won,fifty:hasFifty(st)},st);
var s=st.stats||{};
var note=dailyMode({kind:id==='pnp'?'pnp':'quick',won: !!e.won,sixes:s.sixes|0,fours:s.fours|0,runs:st.runs|0},id==='pnp');
if(id==='pnp'&&note)PNP_MISSION=note;
}


function onMatchStart(e){
prForget(e);

if(e&& !(e.meta&&e.meta.modes)&&e.cfg&& !e.cfg.career&& !e.cfg.full&& !e.cfg.tutorial&& !e.cfg.modes&& !e.resumed){
var c=e.cfg;
try{MD.remember('quick',{mode:c.mode,overs:c.overs,team:c.team,opponent:c.opponent,venue:c.venue,difficultyId:diffOk(c.difficulty)});}catch(er0){}
}
if(MACH.g&& !(e&&mine(e.meta)&&RUN.id==='sixsmash'))machHide();


if(e&& !RUN&&e.resumed&&e.meta&&e.meta.modes==='custom'&&e.cfg&&e.cfg.modes&&e.cfg.modes.custom&&e.cfg.modes.custom.cfg){
var cm=e.cfg.modes.custom;
RUN={id:'custom',setup:clone(cm.setup||MD.setup('custom')),key:e.meta.key,live:{started:false,balls:0},opts:{skipIntro:true},
data:{cfg:cm.cfg,toss:e.cfg.modes.toss||null,seed:cm.seed>>>0}};
}
if(!e|| !mine(e.meta))return;
RUN.live.started=true;
RUN.live.st=e.match;
var h=FLOWS[RUN.id];
if(h&&h.onStart){try{h.onStart(e);}catch(er){report(er,RUN.id+'.start');}}
hud();
}
function onBall(e){
if(!e|| !mine(e.meta))return;
RUN.live.balls++;
var h=FLOWS[RUN.id];
if(h&&h.onBall){try{h.onBall(e);}catch(er){report(er,RUN.id+'.ball');}}
hud();
}
function onMatchEnd(e){
try{dailyFromEnd(e);}catch(eD){report(eD,'daily.end');}
if(!e|| !mine(e.meta))return;
RUN.live.ended=true;
RUN.live.simmed= !!e.simmed;
var h=FLOWS[RUN.id];
if(h&&h.onEnd){try{h.onEnd(e);}catch(er){report(er,RUN.id+'.end');}}
}
function onResult(info){
try{if(quickTie(info))return true;}catch(eT){report(eT,'tie.quick');}
if(!info|| !mine(info.meta||(info.cfg&&info.cfg.meta)))return false;
ui('hud',null);
hudExtras(null);
var h=FLOWS[RUN.id];
if(!h|| !h.onResult)return false;
try{return h.onResult(info)!==false;}catch(e){report(e,RUN.id+'.result');return false;}
}
function onRestart(cfg){
if(!mineCfg(cfg))return false;
if(!RUN||cfg.meta.key!==RUN.key)return false;
ui('hud',null);
var h=FLOWS[RUN.id];
try{if(h&&h.restart){h.restart();return true;}}catch(e){report(e,'restart');}
start(RUN.id,RUN.setup,{skipIntro:true});
return true;
}
function onQuit(cfg){
if(!mineCfg(cfg))return false;
ui('hud',null);
hudExtras(null);
var h=RUN&&cfg.meta.key===RUN.key?FLOWS[RUN.id]:null;
try{if(h&&h.quit&&h.quit()===true)return true;}catch(e){report(e,'quit');}
menu();
return true;
}
function onAction(a){
if(BO3.S&& !(UI()&&UI().isOpen&&UI().isOpen())&&(a==='back'||a==='pause')){ui('askQuit');return true;}
var M=UI();
if(!M||typeof M.isOpen!=='function'|| !M.isOpen())return false;
if(a==='back'||a==='pause'){try{M.back();}catch(e){report(e,'back');}return true;}
return false;
}


function hud(){
if(!RUN|| !RUN.live|| !RUN.live.started)return;
var h=FLOWS[RUN.id],m=null;
try{m=h&&h.hud?h.hud():null;}catch(e){report(e,'hud');m=null;}
var el=ui('hud',m);
hudExtras(m&&el?el:null);
}
var EXTRA_EL=null;
function hudExtras(el){
if(EXTRA_EL===el)return;
EXTRA_EL=el;
try{if(G()&&G().setSafeAreaExtras)G().setSafeAreaExtras({top:el?[el]:[]});}catch(e){report(e,'safeArea');}
}


function tickStart(){
if(TICK.raf)return;
TICK.last=0;
var step=function(now){
TICK.raf=0;
if(!RUN|| !RUN.live||RUN.live.ended)return;
var dt=TICK.last?Math.min(0.1,(now-TICK.last)/1000):0;
TICK.last=now;
var h=FLOWS[RUN.id];
if(h&&h.tick){try{h.tick(dt,G()&&G().getState?G().getState():'',!!(G()&&G().isPaused&&G().isPaused()));}catch(e){report(e,'tick');}}
TICK.raf=root.requestAnimationFrame(step);
};
TICK.raf=root.requestAnimationFrame(step);
}
function tickStop(){if(TICK.raf){root.cancelAnimationFrame(TICK.raf);TICK.raf=0;}}
function isLive(state){return state==='RUNUP'||state==='DELIVERY'||state==='IN_PLAY';}





function toMenuScene(){
var g=G();
if(!g)return;
if(typeof g.showMenuScene==='function'){try{g.showMenuScene({lineup:true});return;}catch(e){report(e,'menuScene');}}
try{g.quitToMenu();}catch(e2){report(e2,'quitToMenu');}
}

function menu(to){
tickStop();
var was=RUN;
RUN=null;
if(was&&FLOWS[was.id]&&FLOWS[was.id].leave){try{FLOWS[was.id].leave(was);}catch(e){report(e,'leave');}}
ui('hud',null);
hudExtras(null);
stadiumEvent(null);
toMenuScene();


if(fromPro(was)&&TC.ProFlow&&typeof TC.ProFlow.open==='function'){
later(30,function(){ui('hideAll');try{TC.ProFlow.open();}catch(e){report(e,'toCareer');ui('openHub','back');}});
return;
}

later(30,function(){
if(to==='scenarios')ui('openScenarios','back');
else if(to==='hallway_pick')ui('show','hallway_pick',{});
else if(to==='tournaments')ui('openTournaments','back');
else if(to==='title')ui('hideAll');
else if(to==='short_games')ui('show','short_games',{});
else if(to==='challenges')ui('show','challenges',{});
else if(was&&was.id==='worldcup')ui('openTournaments','back');
else ui('openHub','back');
});
}

function fromPro(run){return!!(run&&run.opts&&run.opts.from==='pro');}
MD.menu=menu;

MD.abandon=function(){if(RUN&&RUN.id==='pnp')pnpClear();menu();};





function gameGo(gate,go){
var SU=TC.StoreUI;
if(SU&&typeof SU.gateGame==='function')return SU.gateGame(gate,go);
go();
return true;
}
MD.gameGo=gameGo;

function gameHeld(gate){
var St=TC.Store,g=null;
try{g=St&&typeof St.gameGate==='function'?St.gameGate(gate):null;}catch(e){g=null;}
return!g||g.ok!==false;
}
function gameTake(gate){
var St=TC.Store,g=null;
try{g=St&&typeof St.gameStart==='function'?St.gameStart(gate):null;}catch(e){g=null;}
return!g||g.ok!==false;
}

function againLabel(run,label){return run&&counted(run.id,run.setup)&& !gameHeld({mode:run.id})?false:label;}


function quitNote(id,setup){
var St=TC.Store,full=false;
try{full= !!(St&&typeof St.has==='function'&&St.has('full'));}catch(e){full=false;}

if(MD.dsmash.is(setup))return RUN&&RUN.data&&RUN.data.dsm&&RUN.data.dsm.counted?'Leaving now still uses today\'s counted try.':undefined;
if(id==='garden')return RUN&&RUN.data&&RUN.data.counted?'Leaving now still uses today\'s counted try.':undefined;
return counted(id,setup)&& !full?'Leaving a round still uses a game.':undefined;
}

function start(id,setup,opts){
opts=opts||{};
var F=FLOWS[id];
if(!F|| !P()&&id!=='nets'&&id!=='custom'&&id!=='scenario')return false;
setup=setup||MD.setup(id);

if(counted(id,setup)&& !opts.paid){
var o2=merge(opts,{paid:true});
return gameGo({mode:id},function(){start(id,setup,o2);});
}

var prev=RUN;
if(prev&&FLOWS[prev.id]&&FLOWS[prev.id].leave){try{FLOWS[prev.id].leave(prev);}catch(e0){report(e0,'leave');}}


var once= !!(setup&&(setup.code||setup.tour||setup.book|| /^daily-/.test(String(setup.id||''))||MD.dsmash.is(setup)));
if(id!=='quick'&& !once)MD.remember(id,setup);
else if(opts.direct){MD.remember('quick',setup);}
tickStop();
RUN={id:id,setup:clone(setup),key:null,live:null,opts:opts};
try{F.start(RUN,opts);}catch(e){report(e,id+'.begin');RUN=null;ui('toast','That did not start. Try again.');return false;}
return true;
}
MD.start=start;

MD.again=function(){if(!RUN)return false;var id=RUN.id,s=RUN.setup;return start(id,s,{skipIntro:true,qa: !!(RUN.opts&&RUN.opts.qa),from:RUN.opts&&RUN.opts.from||undefined});};
MD.current=function(){return RUN?{id:RUN.id,setup:clone(RUN.setup),pro: !!(RUN.opts&&RUN.opts.pro)}:null;};
function intro(card,go){
if(RUN&&RUN.opts&&RUN.opts.skipIntro){go();return;}
if(autoplay()){go();return;}
ui('show','intro',merge(card,{go:go}));
}

function showGo(name,data){
ui('show',name,data);
if(autoplay()&&data&&typeof data.go==='function'){
var run=RUN;
later(1600,function(){if(RUN===run&& !data.__went){data.__went=true;data.go();}});
}
}



function shareText(text,title){
var N=TC.Native,done=function(how){
if(how==='native'||how==='cancelled')return;
ui('toast',how==='copied'?'Copied. Now go and show it off.':how==='shared'?'Shared.':'Could not share that. Screenshot it.');
};
try{
text=TC.Share&&TC.Share.withLink?TC.Share.withLink(text,'result'):String(text);
var pr=N&&typeof N.share==='function'?N.share({text:String(text),title:title||'Matchday Cricket'}):null;
if(pr&&typeof pr.then==='function'){pr.then(done,function(){done('failed');});return;}
}catch(e){}
try{
if(root.navigator&&typeof root.navigator.share==='function'){
root.navigator.share({title:title||'Matchday Cricket',text:String(text)}).then(function(){done('shared');},function(){});
return;
}
}catch(e2){}
try{
var cb=root.navigator&&root.navigator.clipboard;
if(cb&&typeof cb.writeText==='function'){cb.writeText(String(text)).then(function(){done('copied');},function(){done('no');});return;}
}catch(e3){}
done('no');
}
MD.share=shareText;


MD.dsmash.go=function(o){
o=o||{};
var dn=MD.dsmash.day(),skip= !!(o.again&&o.day===dn&&MD.dsmash.entry(dn));
return start('sixsmash',MD.dsmash.setup(dn),{skipIntro:skip});
};
MD.dsmash.share=function(text){if(text)shareText(text,'Matchday Cricket');return!!text;};


var EVENT_ON=false;
function stadiumEvent(ev){
var S=TC.Stadium;
if(!S||typeof S.setEvent!=='function')return;
if(!ev&& !EVENT_ON)return;
try{S.setEvent(ev||null);EVENT_ON= !!ev;}catch(e){report(e,'setEvent');}
if(!ev){try{var W=G()&&G().world?G().world():null;if(W&&W.stadium&&W.stadium.setPresentation)W.stadium.setPresentation(false);}catch(e2){}}
}




var MACH={g:null,head:null,lamp:null,scene:null,y:2.15,x:0.3,ty:2.15,tx:0.3,kick:0,t:0,st:'',lampT:0};
var MACH_COL={alu:'#B9BEC4',dark:'#2A2C30',grey:'#5B616A',yellow:'#E3B53A',tyre:'#1E1F22',hub:'#C9CDD2',
plate:'#F2EFE6',ball:'#B3262E',cable:'#17181A',reel:'#D2492F',hopper:'#8C949E'};
function machPart(list,geo,hex,m){
var THREE=root.THREE;
if(m)geo.applyMatrix4(m);
var g=geo.index?geo.toNonIndexed():geo;
if(g!==geo)geo.dispose();
if(!g.attributes.normal)g.computeVertexNormals();
list.push({g:g,c:new THREE.Color(hex).convertSRGBToLinear()});
}
function machM(x,y,z,rx,ry,rz){
var THREE=root.THREE;
return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(1,1,1));
}

function machBeam(list,a,b,w,d,hex){
var THREE=root.THREE,dir=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),len=dir.length();
dir.normalize();
var m=new THREE.Matrix4().compose(new THREE.Vector3((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),
new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir),new THREE.Vector3(1,1,1));
machPart(list,new THREE.BoxGeometry(w,len,d),hex,m);
}
function machMesh(list){
var THREE=root.THREE,n=0,i,j,off=0;
for(i=0;i<list.length;i++)n+=list[i].g.attributes.position.count;
var P=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*3);
for(i=0;i<list.length;i++){
var g=list[i].g,c=list[i].c,k=g.attributes.position.count;
P.set(g.attributes.position.array,off*3);
N.set(g.attributes.normal.array,off*3);
for(j=0;j<k;j++){K[(off+j)*3]=c.r;K[(off+j)*3+1]=c.g;K[(off+j)*3+2]=c.b;}
off+=k;
g.dispose();
}
var geo=new THREE.BufferGeometry();
geo.setAttribute('position',new THREE.BufferAttribute(P,3));
geo.setAttribute('normal',new THREE.BufferAttribute(N,3));
geo.setAttribute('color',new THREE.BufferAttribute(K,3));
geo.computeBoundingSphere();
return new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true}));
}

function machBuild(){
var THREE=root.THREE,K=MACH_COL,base=[],head=[],s,i;

for(s= -1;s<=1;s+=2){
machBeam(base,[s*0.25,0,0.16],[s*0.2,1.6,-0.18],0.045,0.03,K.alu);
machBeam(base,[s*0.25,0,-0.78],[s*0.2,1.6,-0.4],0.04,0.03,K.alu);
machPart(base,new THREE.BoxGeometry(0.06,0.03,0.06),K.dark,machM(s*0.25,0.015,0.16));
machPart(base,new THREE.BoxGeometry(0.06,0.03,0.06),K.dark,machM(s*0.25,0.015,-0.78));
}
for(i=1;i<=3;i++){
var f=i/4,rz=0.16+(-0.18-0.16)*f;
machPart(base,new THREE.BoxGeometry(0.5-0.05*f,0.03,0.08),K.alu,machM(0,1.6*f,rz));
}
machPart(base,new THREE.BoxGeometry(0.46,0.025,0.03),K.alu,machM(0,0.7,-0.62));
machPart(base,new THREE.BoxGeometry(0.5,0.06,0.34),K.grey,machM(0,1.63,-0.29));

var path=[[0.12,1.6,-0.42],[0.2,0.02,-0.82],[0.55,0.012,-1.9],[0.2,0.012,-3.3],[0.9,0.012,-4.6],[1.6,0.012,-5.4]];
for(i=0;i+1<path.length;i++)machBeam(base,path[i],path[i+1],0.022,0.022,K.cable);
machPart(base,new THREE.CylinderGeometry(0.16,0.16,0.1,14),K.reel,machM(1.72,0.17,-5.5,Math.PI/2,0,0));
machPart(base,new THREE.CylinderGeometry(0.05,0.05,0.12,8),K.dark,machM(1.72,0.17,-5.5,Math.PI/2,0,0));

machPart(head,new THREE.BoxGeometry(0.44,0.32,0.5),K.yellow,machM(0,-0.12,-0.31));
machPart(head,new THREE.BoxGeometry(0.448,0.05,0.508),K.dark,machM(0,-0.05,-0.31));
machPart(head,new THREE.BoxGeometry(0.15,0.05,0.01),K.plate,machM(0,-0.2,-0.055));
for(s= -1;s<=1;s+=2){
machPart(head,new THREE.CylinderGeometry(0.16,0.16,0.08,16),K.tyre,machM(s*0.125,0.0,-0.12));
machPart(head,new THREE.CylinderGeometry(0.06,0.06,0.09,10),K.hub,machM(s*0.125,0.0,-0.12));
}
machPart(head,new THREE.BoxGeometry(0.1,0.09,0.05),K.dark,machM(0,0.0,-0.035));
machPart(head,new THREE.CylinderGeometry(0.2,0.08,0.22,12,1,true),K.hopper,machM(0,0.15,-0.38));
var bp=[[0.06,0.2,-0.34],[-0.05,0.21,-0.41],[0.02,0.22,-0.46],[-0.07,0.19,-0.33],[0.09,0.2,-0.43]];
for(i=0;i<bp.length;i++)machPart(head,new THREE.SphereGeometry(0.037,8,6),K.ball,machM(bp[i][0],bp[i][1],bp[i][2]));
machPart(head,new THREE.CylinderGeometry(0.035,0.035,0.75,8),K.grey,machM(0,-0.6,-0.3));
machPart(head,new THREE.BoxGeometry(0.07,0.1,0.12),K.grey,machM(0.255,-0.12,-0.4));
machPart(head,new THREE.CylinderGeometry(0.025,0.025,0.02,10),K.plate,machM(0.295,-0.1,-0.4,0,0,Math.PI/2));
var g=new THREE.Group();
g.name='tonk-o-matic';
g.add(machMesh(base));
var hm=machMesh(head);
hm.scale.setScalar(1.35);
g.add(hm);
var lamp=new THREE.Mesh(new THREE.SphereGeometry(0.03,8,6),new THREE.MeshBasicMaterial({color:0x4FD06A}));
lamp.position.set(0.17,0.06,-0.12);
hm.add(lamp);
MACH.g=g;MACH.head=hm;MACH.lamp=lamp;
}
function machTarget(type){
var BT=C.BOWLER_TYPES||{},cfg=BT[type]||BT.medium||{};
MACH.ty=num(cfg.releaseY,2.15);
try{var sd=G().sides();MACH.tx=(sd&&sd.side<0? -1:1)*0.3;}catch(e){MACH.tx=0.3;}
}

function machShow(type){
var Gm=G(),W=null;
if(!root.THREE|| !Gm||typeof Gm.world!=='function')return;
try{W=Gm.world();}catch(e){W=null;}
if(!W|| !W.scene)return;
if(!MACH.g){try{machBuild();}catch(e2){report(e2,'machine.build');machHide();return;}}
if(MACH.scene!==W.scene){if(MACH.g.parent)MACH.g.parent.remove(MACH.g);W.scene.add(MACH.g);MACH.scene=W.scene;}
machTarget(type);
MACH.x=MACH.tx;MACH.y=MACH.ty;MACH.kick=0;MACH.st='';MACH.t=0;MACH.lampT=0;
machPlace();
}
function machHide(){
var g=MACH.g;
MACH.g=MACH.head=MACH.lamp=MACH.scene=null;
if(!g)return;
if(g.parent)g.parent.remove(g);
g.traverse(function(o){if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});
}
function machPlace(){
if(!MACH.g)return;
MACH.g.position.set(MACH.x,0,-9.0);
MACH.head.position.set(Math.sin(MACH.t*95)*(MACH.st==='RUNUP'?0.004:0),MACH.y,-MACH.kick);
}

function machTick(dt,state){
if(!MACH.g)return;
MACH.t+=dt;
if(state!==MACH.st){
if(state==='RUNUP'){MACH.lamp.material.color.setHex(0xFF5A3C);sfx('wait_tick',{volume:0.5,pitch:0.5});}
else if(state==='DELIVERY'&&MACH.st==='RUNUP'){MACH.kick=0.07;MACH.lampT=0.35;sfx('glove_thud',{volume:0.75,pitch:0.55});}
MACH.st=state;
}
if(MACH.lampT>0){MACH.lampT-=dt;if(MACH.lampT<=0)MACH.lamp.material.color.setHex(0x4FD06A);}
MACH.kick=Math.max(0,MACH.kick-dt*0.25);
var k=Math.min(1,dt*6);
MACH.y+=(MACH.ty-MACH.y)*k;
MACH.x+=(MACH.tx-MACH.x)*k;
machPlace();
}
MD.machine={show:machShow,hide:machHide,tick:machTick,state:function(){return MACH.g?{x:MACH.x,y:MACH.y,tx:MACH.tx,ty:MACH.ty,st:MACH.st}:null;}};

function smashPace(run){
var T=SMASH_PACE,memo={ct:null,big:false};
return{
machine:{windup:T.WINDUP},
pre:function(){
var d=run.data;
if(!d|| !d.nb)return T.PRE_FIRST;
return d.lastSix==='monster'?T.PRE_MONSTER:d.lastSix==='six'?T.PRE_SIX:T.PRE;
},
end:function(p,hit,h,ct){
if(ct!==memo.ct){memo.ct=ct;memo.big= !!(p&&p.result==='six')&&MD.smash.distance(ct)>=num(P().sixSmash.TUNING.monster,90);}
return smashCut(p,h,memo.big);
},
result:function(br,events,wicket){return wicket?T.RESULT_WICKET:br&&br.boundary?T.RESULT_BOUNDARY:T.RESULT;}
};
}


var FLOWS=ADDED;


FLOWS.sixsmash={
start:function(run){
var s=run.setup,dsm=MD.dsmash.is(s),seed=dsm?MD.dsmash.seed(s.dsm):newSeed();
run.data=MD.smash.begin(s,seed);
run.data.clockShown= -1;
if(dsm){FLOWS.sixsmash.dsmIntro(run);return;}
var cuts=MD.smash.cuts(s.kind,s.difficultyId),best=MD.smash.best(s.kind,s.difficultyId),K=MD.smash.KINDS.filter(function(k){return k.id===s.kind;})[0]||MD.smash.KINDS[0];
intro({mode:'sixsmash',eyebrow:'QUICK MODES · '+diffName(s.difficultyId),title:'SIX SMASH',big:K.label,
lines:['Only sixes count: the metres it carried\u00a0×\u00a0your streak (×1.5, ×2, ×2.5, ×3).','A MONSTER (90 m+) '+(s.kind==='balls'?'earns a bonus ball.':s.kind==='timed'?'adds six seconds.':'keeps your out.'),
'A four is 10 points and the end of the streak. '+K.note,


s.kind==='outs'?'Bowling: the Crease-O-Matic bowling machine.':s.kind==='timed'?'Out? It costs your streak, nothing more. Play on.':'Out? It costs that ball and your streak, nothing more. Play on.'],
medals:cuts,best:best,cta:'SMASH IT'},function(){FLOWS.sixsmash.play(run);});
},

dsmIntro:function(run){
intro(MD.dsmash.intro(run.setup.dsm),function(){FLOWS.sixsmash.play(run);});
},
play:function(run){
var s=run.setup,D=C.DIFFICULTY&&C.DIFFICULTY[s.difficultyId]||{};
var match={mods:focusMods(s.difficultyId),onFireEnabled:false};

if(MD.dsmash.is(s))run.data.dsm={day:s.dsm,counted:MD.dsmash.take(s.dsm)};
var bt=typedTeam(s.opponent,s.bowler);
if(bt)match.bowlingTeam=bt;
run.data.nb=0;run.data.lastSix=null;
launch({mode:'nets',team:s.team,opponent:s.opponent,venue:s.venue,difficulty:s.difficultyId,seed:run.data.seed,
match:match,marker: !!D.pitchMarker,sim:false,restartLabel:run.data.dsm&&run.data.dsm.counted?false:againLabel(run,'START AGAIN'),
pace:smashPace(run),



sixesOnly:s.kind!=='outs',
ball:function(st,bw){
var nx=P().sixSmash.delivery(run.data.ss),r=fitType(s.bowler==='mixed'?bw.type:nx.type,nx.opts);
run.data.mtype=r.type;
machTarget(r.type);
return r;
}});
},
onStart:function(){
tickStart();
machShow(RUN&&RUN.data&&RUN.data.mtype||(RUN&&RUN.setup.bowler)||'medium');
var dm=RUN&&RUN.data&&RUN.data.dsm;
try{TC.UI.callout('smash',{text:dm?(dm.counted?'THE DAILY SMASH':'PRACTICE'):'SIX SMASH',sub:dm?(dm.counted?'Today\'s try. This one counts.':'Free. Not counted.'):'Only sixes count. The machine is ready.',tone:'lime',duration:1600});}catch(e){}
},
onBall:function(e){
var run=RUN,br=e.ballResult||{},ct=e.contact||null;
var dist=br.boundary===6?MD.smash.distance(ct):0;
var played= !!(ct&&ct.shot);
var r=MD.smash.ball(run.data,{boundary:br.boundary||null,distance:dist,out: !!br.dismissal,played:played});
run.data.nb=(run.data.nb||0)+1;
run.data.lastSix=r.six?(r.six.monster?'monster':'six'):null;
if(r.six){

var bonus=r.six.monster?' · MONSTER: '+(run.data.ss.kind==='balls'?'BONUS BALL':run.data.ss.kind==='timed'?'+6 SECONDS':'FREE OUT'):'';
var pop={text:'+'+r.six.pts,sub:r.six.dist+' M'+(r.six.mult>1?' · STREAK ×'+r.six.mult:'')+bonus,tone:r.six.monster?'amber':'lime',ms:r.six.monster?2400:1700};
later(160,function(){if(RUN===run)ui('pop',pop);});
if(r.six.monster){
sfx('crowd_cheer',{intensity:1});buzz([30,40,30,40,90]);
var dm=r.six.dist;

later(250,function(){
try{var W=G().world();if(W&&W.stadium&&W.stadium.crowdCelebrate)W.stadium.crowdCelebrate('ovation',{screen:'MONSTER!\n'+dm+' M',dur:3.2,level:0.55});}catch(e4){}
});
}
}else if(br.boundary===4&& !br.dismissal){
later(160,function(){if(RUN===run)ui('pop',{text:'+10',sub:'A FOUR. THE STREAK IS GONE.',tone:'cream',ms:1500});});
}
if(r.over){
try{if(e.match&&e.match.status==='in_progress')TC.Match.finish(e.match);}catch(er3){report(er3,'smash.finish');}
}
},
tick:function(dt,state,paused){
var d=RUN&&RUN.data;
if(!paused)machTick(dt,state);
if(!d||d.ss.kind!=='timed'||paused|| !isLive(state)||d.ss.over)return;
P().sixSmash.tick(d.ss,dt);
var shown=Math.ceil(d.ss.clock);
if(shown!==d.clockShown){d.clockShown=shown;hud();if(shown<=10&&shown>0)sfx('wait_tick',{volume:0.4});}
},
hud:function(){
var ss=RUN.data.ss,left=ss.kind==='balls'?P().sixSmash.ballsLeft(ss):null;
var items=[{k:'SCORE',v:String(ss.score),big:true}];
if(ss.kind==='balls')items.push({k:'BALLS',v:String(left)});
else if(ss.kind==='timed'){var c=Math.max(0,Math.ceil(ss.clock));items.push({k:'TIME',v:Math.floor(c/60)+':'+('0'+(c%60)).slice(-2),warn:c<=10});}
else items.push({k:'OUTS',v:ss.outs+'/'+ss.limit,warn:ss.limit-ss.outs<=1});
var mult=P().sixSmash.TUNING.mult[Math.min(ss.streak+1,P().sixSmash.TUNING.mult.length-1)];
items.push({k:'NEXT SIX',v:'×'+mult,hot:ss.streak>=2});
var dm=RUN.data.dsm;
return{title:dm?(dm.counted?'DAILY SMASH':'PRACTICE'):'SIX SMASH',titleOpt:true,items:items,best:ss.longest?'LONGEST '+ss.longest+' M':''};
},
onResult:function(){
tickStop();
if(RUN.data&&RUN.data.dsm)return FLOWS.sixsmash.dsmResult(RUN);
var run=RUN,card=MD.smash.finish(run.data,{team:teamName(run.setup.team)});
var hl=0;
try{hl=G().highlights?G().highlights().length:0;}catch(e){hl=0;}
if(card.medal)sfx(card.medal==='gold'?'level_up':'star_pop',{intensity:0.8});
card.cab=card.medal?MD.cabinet.add('sixsmash',card.medal,'SIX SMASH'):null;
dailyMode({kind:'smash',sixes:card.sixes|0,longest:card.longest|0,score:card.score|0});
ui('show','smash_result',{card:card,setup:run.setup,highlights:hl});
return true;
},


dsmResult:function(run){
var dm=run.data.dsm,card,rec=null,hl=0,dqc=null;
try{hl=G().highlights?G().highlights().length:0;}catch(e){hl=0;}
if(dm.counted){
card=MD.smash.finish(run.data,{team:teamName(run.setup.team)});
rec=MD.dsmash.record(dm.day,card,run.data.ss.shots);
try{if(TC.Achievements&&typeof TC.Achievements.moment==='function')TC.Achievements.moment('dsmash',{medal:card.medal});}catch(eA){}
if(card.medal)sfx(card.medal==='gold'?'level_up':'star_pop',{intensity:0.8});
card.cab=card.medal?MD.cabinet.add('dsmash',card.medal,'THE DAILY SMASH · '+MD.dsmash.label(dm.day)):null;
dailyMode({kind:'smash',sixes:card.sixes|0,longest:card.longest|0,score:card.score|0});
MD.dsmash.submit(dm.day,card.score);
dqc=quickCoins({kind:'dsmash',medal:card.medal||''},null,'DAILY SMASH');
}else{

card=P().sixSmash.summary(run.data.ss);
var sm=store().smash;
card.board=(sm.board||[]).slice();card.boardMine=[];card.boardRank= -1;card.pb=false;card.prevBest=0;card.newLongest=false;
card.kind=run.data.ss.kind;card.difficultyId=run.data.ss.difficultyId;
}
var T=MD.dsmash.today(),e=MD.dsmash.entry(dm.day);
ui('show','smash_result',{card:card,setup:run.setup,highlights:hl,coins:dqc,
dsm:{day:dm.day,label:MD.dsmash.label(dm.day),counted: !!dm.counted,rec:rec,entry:e,best:T.best,history:MD.dsmash.history(dsmDate(dm.day),7),
share:MD.dsmash.shareText(dm.day)}});
return true;
},
restart:function(){start('sixsmash',RUN.setup,{skipIntro:true});},
leave:function(){machHide();}
};


FLOWS.superover={
start:function(run){
var s=run.setup,t=run.tie;
run.data=MD.superOver.begin(s,newSeed(),t?{playerFirst: !!t.playerFirst,maxRounds:TIE_SO_MAX}:null);
var nx=MD.superOver.step(run.data);
if(t){

intro({mode:'superover',eyebrow:upper(t.head||'MATCH')+' · MATCH TIED',title:'SUPER OVER',
big:upper(teamName(s.team))+' V '+upper(teamName(s.opponent)),
toss:nx.who==='player'?'You batted second, so you bat first. Set a total.':upper(teamName(s.opponent))+' batted second, so they bat first. You chase.',
lines:[t.line||'Level at the end. A Super Over decides it.','One over each, two wickets. A tie means another Super Over.'],
cta:nx.who==='player'?'BAT FIRST':'WATCH THEIR OVER',



tieBack:function(){if(RUN!==run)return;try{if(FLOWS.superover.quit()===true)return;}catch(e){report(e,'tie.back');}menu();}},
function(){FLOWS.superover.next(run);});
return;
}
intro({mode:'superover',eyebrow:'QUICK MODES · '+diffName(s.difficultyId),title:'SUPER OVER',
big:upper(teamName(s.team))+' V '+upper(teamName(s.opponent)),
toss:nx.who==='player'?'You won the toss. You bat first: set a total.':'They won the toss and bat first. You chase.',
lines:['One over each, two wickets. Highest score wins.','A tie means another Super Over. The side that batted second goes first.'],
cta:nx.who==='player'?'BAT FIRST':'WATCH THEIR OVER'},function(){FLOWS.superover.next(run);});
},

next:function(run){
if(RUN!==run)return;
var so=run.data.so,nx=MD.superOver.step(run.data);
if(!nx){FLOWS.superover.done(run);return;}
if(nx.who==='ai'){
var round=so.round,ai=P().superOver.simAI(so);
chipsOf(run,round).ai=ai.balls.map(function(b){return b.text;});
var r=so.rounds[round],target=r.player?r.player.runs+1:null,tied= !so.result&&so.round>round;
var nx2=tied?MD.superOver.step(run.data):null;
showGo('reveal',{title:round?'SUPER OVER '+(round+1):'SUPER OVER',team:teamName(so.opp.id),balls:ai.balls,runs:ai.runs,wickets:ai.wickets,
chasing:target,tone:tied?'tie':target===null?'set':ai.runs>=target?'won':'lost',
after:tied?'Tied on '+ai.runs+'. Super Over '+(so.round+1)+': '+(nx2&&nx2.who==='ai'?'they bat first.':'you bat first.'):
target===null?'You need '+(ai.runs+1)+' off 6 balls.':null,
cta:so.result?'RESULT':tied?'SUPER OVER '+(so.round+1):target===null?'CHASE '+(ai.runs+1):'NEXT',
go:function(){FLOWS.superover.next(run);}});
if(tied)sfx('crowd_ooh');
return;
}
var cfg=P().superOver.matchConfig(so),D=C.DIFFICULTY&&C.DIFFICULTY[run.setup.difficultyId]||{};
var som={overs:1,wickets:2,target:cfg.target,setTotal: !!cfg.setTotal,final:true,soOut:cfg.soOut,soBowled:cfg.soBowled};
if(run.tie&&run.tie.conditions)som.conditions=run.tie.conditions;
launch({mode:'superover',team:run.setup.team,opponent:run.setup.opponent,venue:run.setup.venue,difficulty:run.setup.difficultyId,
seed:cfg.seed,target:cfg.target,match:som,
marker: !!D.pitchMarker,sim:false,restartLabel:againLabel(run,'START OVER')});
},
hud:function(){
var so=RUN.data.so,nx=MD.superOver.step(RUN.data);
return{title:so.round?'SUPER OVER '+(so.round+1):'SUPER OVER',items:nx&&nx.target?[{k:'TARGET',v:String(nx.target),big:true}]:[{k:'SET A',v:'TOTAL',big:true}]};
},
onResult:function(info){
var run=RUN,so=run.data.so,st=info.match,round=so.round;
chipsOf(run,round).player=overChips(st);
P().superOver.recordPlayer(so,st);
if(so.result){FLOWS.superover.done(run);return true;}
var r=so.rounds[round];
if(r&&r.ai){

sfx('crowd_ooh');
var nx=MD.superOver.step(run.data);
showGo('reveal',{title:'TIED',team:'',balls:[],runs:r.player.runs,wickets:r.player.wickets,tone:'tie',
after:'Level on '+r.player.runs+'. Super Over '+(so.round+1)+': '+(nx.who==='ai'?'they bat first.':'you bat first.'),
cta:'SUPER OVER '+(so.round+1),go:function(){FLOWS.superover.next(run);}});
return true;
}

showGo('reveal',{title:'INNINGS DONE',team:teamName(run.setup.team),balls:chipBalls(chipsOf(run,round).player),runs:st.runs,wickets:st.wickets,tone:'set',
after:upper(teamName(run.setup.opponent))+' need '+(st.runs+1)+' off 6.',cta:'THEIR OVER',go:function(){FLOWS.superover.next(run);}});
return true;
},
done:function(run){
if(run.tie){FLOWS.superover.tieDone(run);return;}
var r=MD.superOver.finish(run.data);
if(r)sfx(r.winner==='player'?'win':r.winner==='ai'?'lose':'crowd_ooh');
var ms=r?dailyMode({kind:'superover',won:r.winner==='player'},true):'';

var sb=0;
(run.data.so.rounds||[]).forEach(function(x){sb+=(x.player?x.player.balls|0:0)+(x.ai?x.ai.balls|0:0);});
var qc=r?quickCoins({kind:'superover',balls:sb,won:r.winner==='player'}):null;
ui('show','super_result',{result:r,so:run.data.so,setup:run.setup,chips:run.data.chips||{},rec:r?superRec(run,r,ms):null,coins:qc});
},


tieDone:function(run){
var t=run.tie,r=P().superOver.result(run.data.so);
if(r)sfx(r.winner==='player'?'win':r.winner==='ai'?'lose':'crowd_ooh');
if(typeof t.back==='function'){RUN=t.prev||null;t.back(r,run);return;}
ui('show','super_result',{result:r,so:run.data.so,setup:run.setup,chips:run.data.chips||{},rec:null,
tie:{head:t.head||'MATCH',line:t.line||'',again:typeof t.again==='function'?t.again:null,potm:t.potm||null}});
},
restart:function(){
if(RUN&&RUN.tie){var t=RUN.tie;RUN=t.prev||null;tieSO(t);return;}
start('superover',RUN.setup,{skipIntro:true});
},
quit:function(){
if(!RUN|| !RUN.tie||typeof RUN.tie.quit!=='function')return false;
var t=RUN.tie;
RUN=t.prev||null;
return t.quit()===true;
}
};







var TIE_SO_MAX=20;
function tieSO(o){
var prev=RUN;
tickStop();
o.prev=prev;
RUN={id:'superover',setup:{team:o.team,opponent:o.opponent,venue:o.venue,difficultyId:diffOk(o.difficultyId)},key:null,live:null,
opts:{},tie:o,prev:prev};
try{FLOWS.superover.start(RUN);}catch(e){report(e,'tie.so');RUN=prev;return false;}
return true;
}
MD.tieSuperOver=tieSO;


function tieSim(seed,first,team,opp){
var CP=TC.Comp,rng=U.makeRng?U.makeRng(((seed>>>0)^0x50AA)>>>0):Math.random,w,n=1;
if(CP&&typeof CP.settle==='function'){var sx=CP.settle(rng,{rule:'until',sa:0.5,sb:0.5,first:first==='ai'?'b':'a'});w=sx.w==='a'?'player':'ai';n=sx.n;}
else w=rng()<0.5?'player':'ai';
var name=teamName(w==='player'?team:opp);
return{winner:w,n:n,text:CP&&CP.soText?CP.soText(name,n):name+' won the Super Over',simulated:true};
}
MD.tieSim=tieSim;



function tieSoNext(cfg,st){
if(!cfg|| !st||st.status!=='tied'||st.mode==='superover')return false;
if(st.test||String(st.format||'').toUpperCase()==='TEST')return false;
var id=cfg.meta&&cfg.meta.modes;
if(!id)return st.mode==='chase'&&(!cfg.mode||cfg.mode==='chase')&& !(cfg.career||cfg.full||cfg.tutorial||cfg.ftue||cfg.careerMode);
return id==='custom'||id==='worldcup'||id==='make';
}
MD.tieSoNext=tieSoNext;


function quickTie(info){
var st=info&&info.match,cfg=info&&info.cfg;
if(!st||st.status!=='tied'|| !cfg||st.mode!=='chase'||(cfg.mode&&cfg.mode!=='chase'))return false;
if(cfg.career||cfg.full||cfg.tutorial||cfg.ftue||cfg.careerMode||(cfg.meta&&cfg.meta.modes))return false;
var team=cfg.team,opp=cfg.opponent;
if(info.simmed){tieWords(info.summary,tieSim(cfg.seed||1,'player',team,opp));return false;}
var setup={mode:'chase',overs:cfg.overs,team:team,opponent:opp,venue:cfg.venue,difficultyId:diffOk(cfg.difficulty)};
return tieSO({head:'QUICK MATCH',line:'Tied on '+st.runs+'. A Super Over decides it.',team:team,opponent:opp,venue:cfg.venue,
difficultyId:cfg.difficulty,playerFirst:true,potm:info.tiePotm||null,again:function(){start('quick',setup,{direct:true});}});
}
MD.quickTie=quickTie;

function tieWords(sum,r){
if(!sum|| !r)return;
sum.headline='TIED · '+upper(r.text);
if(Array.isArray(sum.lines))sum.lines.splice(1,0,'Match tied. '+r.text+' (simulated).');
sum.superOver={winner:r.winner,n:r.n,text:r.text,simulated:true};
}



function lastSeed(n){var S=SCN();return S&&S.seedOf?S.seedOf('last',n):((Math.imul((n|0)+1,0x9E3779B1)>>>0)||1);}
function lastSeeds(){var S=SCN();return S&&S.code?S.code.LAST_SEEDS:32;}
FLOWS.lastover={
start:function(run,opts){
var s=run.setup,S=SCN(),code=s.code&&S&&S.code?S.code.read(s.code,scnNow()):null;
if(code&&(!code.ok||code.kind!=='last'))code=null;
if(code){

var cv=codeView(code);
run.data={id:'lastover',setup:clone(s),seed:lastSeed(code.seed),level:0,short:code.seed,code:code,gate:cv.gate,
lo:P().lastOver.create({seed:lastSeed(code.seed),difficultyId:code.diff,need:code.need,team:code.team,opp:code.opp})};
var lc=run.data.lo;
intro({mode:'lastover',eyebrow:'A FRIEND\'S CODE · '+diffName(code.diff),title:'LAST OVER TO WIN',big:lc.need+' OFF 6',sub:plural(lc.wickets,'WICKET')+' LEFT',
lines:[lc.scenario.text],beat:{stars:code.theirs.stars,words:cv.words},gate:cv.gate,codeText:code.code,cta:'TAKE GUARD'},
function(){FLOWS.lastover.play(run);});
return;
}
var sh=Math.floor(Math.random()*lastSeeds());
run.data=MD.lastOver.begin(s,lastSeed(sh),opts&&opts.level!==undefined?opts.level:undefined);
run.data.short=sh;
var lo=run.data.lo;
intro({mode:'lastover',eyebrow:'QUICK MODES · '+diffName(s.difficultyId)+' · LEVEL '+(run.data.level+1),title:'LAST OVER TO WIN',
big:lo.need+' OFF 6',sub:plural(lo.wickets,'WICKET')+' LEFT',lines:[lo.scenario.text,'Win it and the next one asks for '+P().lastOver.TUNING.step+' more.'],
cta:'TAKE GUARD'},function(){FLOWS.lastover.play(run);});
},
play:function(run){
var lo=run.data.lo,cfg=P().lastOver.matchConfig(lo),D=C.DIFFICULTY&&C.DIFFICULTY[lo.difficultyId]||{};
launch({mode:'chase',team:run.setup.team,opponent:run.setup.opponent,venue:run.setup.venue,difficulty:lo.difficultyId,
seed:cfg.seed,target:lo.need,match:{overs:1,wickets:lo.wickets,target:lo.need,final:true,bowlerBias:cfg.bowlerBias},
marker: !!D.pitchMarker,sim:false,restartLabel:run.data.code?(gateFree(run.data.gate)?'TRY AGAIN':false):againLabel(run,'TRY AGAIN')});
},
hud:function(){return{title:RUN.data.code?'LAST OVER · A FRIEND\'S CODE':'LAST OVER · LEVEL '+(RUN.data.level+1),items:[{k:'NEED',v:String(RUN.data.lo.need),big:true}]};},
onResult:function(info){
var run=RUN,d=run.data,S=SCN(),K=S&&S.code;

var r=d.code?P().lastOver.finish(d.lo,info.match):MD.lastOver.finish(d,info.match);
if(d.code){r.level=0;r.nextLevel=0;}
dailyMode({kind:'lastover',won: !!r.won,stars:r.stars|0});

r.cab=r.won&&r.stars>0?MD.cabinet.add('lastover',MD.cabinet.medalOf(r.stars),d.code?'LAST OVER · A CODE':'LAST OVER · LEVEL '+(r.level+1)):null;
var mine=K?K.lastScore(r):null,vs=d.code?versus(d.code,mine,d.code):null,ch=null;
if(K&&mine){
var code=K.make({kind:'last',need:d.lo.need,diff:d.lo.difficultyId,team:run.setup.team,opp:run.setup.opponent,venue:run.setup.venue,seed:d.short,r:mine.r});
if(code)ch={code:code,shown:K.format(code),text:K.text({code:code,last:{runs:r.runs,balls:Math.max(0,6-r.ballsLeft),need:r.need,stars:mine.stars,level:d.code?0:r.level+1}})};
}
ui('show','last_result',{result:r,setup:run.setup,need:d.lo.need,chips:overChips(info.match),vs:vs,code:codeView(d.code),challenge:ch});
return true;
},
restart:function(){

if(RUN.data&&RUN.data.code){if(!gateTake(RUN.data.gate)){menu();return;}start('lastover',RUN.setup,{skipIntro:true});return;}
start('lastover',RUN.setup,{skipIntro:true,level:RUN.data?RUN.data.level:undefined});
}
};

MD.lastOverNext=function(){if(!RUN||RUN.id!=='lastover')return;start('lastover',RUN.setup,{skipIntro:false});};


FLOWS.bowlout={
start:function(run){
var s=run.setup;
run.data=MD.bowlOut.begin(s,newSeed());
var bo=run.data.bo,nx=P().bowlOut.next(bo);
intro({mode:'bowlout',eyebrow:'QUICK MODES · '+diffName(s.difficultyId),title:'BOWL THEM OUT',big:upper(teamName(s.team))+' V '+upper(teamName(s.opponent)),
toss:nx.who==='player'?'You bowl first.':'They bowl first.',
lines:['Five bowlers each at undefended stumps. Most hits wins; level after five is sudden death.',
'Drag the spot on the pitch, RUN IN, then tap in the lime groove. Pitch it up: a good length can bounce over.'],
cta:'TO THE MIDDLE'},function(){BO3.enter(run);});
},
leave:function(){BO3.exit();},
restart:function(){BO3.exit(true);start('bowlout',RUN.setup,{skipIntro:true});}
};


function cupLiveKey(wc,m){
if(!wc|| !m)return'';
var id=m.id!==undefined&&m.id!==null?m.id:(m.stage||'')+':'+(m.round||0)+':'+(m.opp&&m.opp.code||'');
return String((wc.league||wc.edition||wc.format||'cup')+'|'+id);
}
function cupLiveLine(wc,m,fm){
var inn=Array.isArray(fm&&fm.innings)?fm.innings.filter(Boolean):[];
var cur=inn[inn.length-1]||null;
var vs=m&&m.opp?'V '+upper(m.opp.short||m.opp.code||m.opp.name||''):'';
if(!cur)return(m&&m.label?upper(m.label):'MATCH')+(vs?' · '+vs:'');
var bt=cur.battingTeam&&upper(cur.battingTeam.short||cur.battingTeam.name||cur.battingTeam.id||'')||'';
return(bt?bt+' ':'')+(cur.runs|0)+'/'+(cur.wickets|0)+' ('+overs(cur.balls|0)+' OV)'+(vs?' · '+vs:'');
}
function cupSaveLive(wc,m,fm){
if(!wc|| !m|| !fm||fm.result)return false;
try{
wc.liveMatch={v:1,key:cupLiveKey(wc,m),at:Date.now(),line:cupLiveLine(wc,m,fm),fm:clone(fm)};
MD.cup.save(wc);
return true;
}catch(e){return false;}
}
function cupClearLive(wc){
if(wc&&wc.liveMatch){delete wc.liveMatch;try{MD.cup.save(wc);}catch(e){}}
}
FLOWS.worldcup={
start:function(run,opts){
var wc=MD.cup.load();
if(!wc||(opts&&opts.fresh)){
wc=MD.cup.create(run.setup,newSeed());
MD.cup.save(wc);
}
run.data={wc:wc};
if(opts&&opts.resumeLive&&wc.liveMatch&&wc.liveMatch.fm){
var nextM=MD.cup.next(wc);
if(nextM&&wc.liveMatch.key===cupLiveKey(wc,nextM)){run.data.m=nextM;FLOWS.worldcup.play(run);return;}
}
FLOWS.worldcup.hub(run);
},

hub:function(run){
if(RUN!==run)return;
var wc=run.data.wc,m=MD.cup.next(wc);
run.data.m=m;
if(!m){FLOWS.worldcup.end(run);return;}
var vw=MD.cup.view(wc);
if(vw){vw.squadPool=Array.isArray(wc.squadPool)?wc.squadPool.slice():null;vw.matchXI=wc.matchXI||null;vw.hasLive=!!(wc.liveMatch&&wc.liveMatch.fm&&wc.liveMatch.key===cupLiveKey(wc,m));}
ui('show','cup_hub',{view:vw,next:m,play:function(xiObj){
if(xiObj&&Array.isArray(xiObj.xi)&&xiObj.xi.length===11){wc.matchXI=xiObj;try{MD.cup.save(wc);}catch(eXI){}}
FLOWS.worldcup.play(run);
},savePool:function(poolNames){
if(Array.isArray(poolNames)&&poolNames.length>=11){wc.squadPool=poolNames.slice(0,22);try{MD.cup.save(wc);}catch(eP){}}
}});
if(autoplay())later(600,function(){if(RUN===run&&run.data.m===m)FLOWS.worldcup.play(run);});
},
play:function(run){
var m=run.data.m,wc=run.data.wc;
if(!m)return;
if(m.soDue){FLOWS.worldcup.tie(run,m.soDue,null);return;}
var D=C.DIFFICULTY&&C.DIFFICULTY[wc.difficultyId]||{},mc=m.matchConfig;
var mySide=sideFor(wc.nation,wc.women),oppSide=sideFor(m.opp.code,wc.women);
var evObj={kind:m.kind,final:m.stage==='final',nations:[wc.nation,m.opp.code],teams:[wc.nation,m.opp.code],title:m.title,
trophy:wc.format==='ODI'?'urn':'bats',stage:m.stage};
var FM=TC.FullMatch,SC=TC.Scenarios,PM=TC.PracticeMatch,Gm=G();
if(FM&&typeof FM.create==='function'&&SC&&typeof SC.fmTeam==='function'&&Gm&&typeof Gm.playManagerMatch==='function'){
var seed=(mc.seed>>>0)||1,teamLv=wc.league?'franchise':'international';
var A=null,B=null;
try{A=SC.fmTeam(mySide,teamLv,seed);B=SC.fmTeam(oppSide,teamLv,(seed^0xB0B)>>>0);}catch(eT){A=B=null;}
if(A&&wc.matchXI&&Array.isArray(wc.matchXI.xi)&&wc.matchXI.xi.length===11&&TC.SquadXI&&typeof TC.SquadXI.applyCustomXI==='function'){
try{
var baseA=TC.SquadXI.rawTeam?TC.SquadXI.rawTeam(mySide):A;
var customA=TC.SquadXI.applyCustomXI(mySide,baseA||A,wc.matchXI);
if(customA&&Array.isArray(customA.players)&&customA.players.length>=11){
var rA=customA;
A=Object.assign({},A,{players:rA.players.slice(0,11).map(function(p,i){
return Object.assign({},p,{id:p.id||(A.id+'-'+(i+1)),ratings:p.ratings||(A.players[i]&&A.players[i].ratings)});
}),keeper:rA.keeper,captain:rA.captain,_customXI:true});
}
}catch(eMX){}
}
if(A&&B&&A.id!==B.id){
var cond=null;
try{if(TC.Conditions&&typeof TC.Conditions.make==='function')cond=TC.Conditions.make({seed:seed,venue:m.venue});}catch(eC){cond=null;}
var batFirst=m.toss&&m.toss.battingFirst==='ai'?'B':'A';
var tossWin=m.toss&&m.toss.winner==='ai'?'B':'A';
var fm=null,resumedLive=false;
if(wc.liveMatch&&wc.liveMatch.key===cupLiveKey(wc,m)&&wc.liveMatch.fm&&typeof FM.restore==='function'){
try{
fm=FM.restore(wc.liveMatch.fm);
if(fm&&fm.result)fm=null;
if(fm)resumedLive=true;
}catch(eRL){fm=null;}
}
if(!fm){
try{
fm=FM.create({format:wc.format==='ODI'?'ODI':'T20',overs:mc.overs,wickets:mc.wickets,teamA:A,teamB:B,playerId:null,
battingFirst:batFirst,tossWinner:tossWin,seed:seed,venue:m.venue||null,venueName:m.venueName||null,
conditions:cond,level:teamLv,competition:wc.league?'league':'worldcup',knockout:isKoStage(m.stage),
event:evObj,difficulty:diffOk(wc.difficultyId)});
}catch(eF){fm=null;}
}
if(fm){
fm.cupMatch=true;
fm.human={side:'A',bat:true,bowl:true,mode:'both'};
run.data.cupDone=false;
run.data.cupFm=fm;
if(!resumedLive)cupSaveLive(wc,m,fm);
if(typeof Gm.debugTrophy!=='function')stadiumEvent(evObj);
else EVENT_ON=true;
ui('hideAll');
var finishCup=function(doneFm,simmed){
if(run.data.cupDone||RUN!==run)return;
run.data.cupDone=true;
cupClearLive(wc);
stadiumEvent(null);
var innA=null,innB=null;
(doneFm.innings||[]).forEach(function(ix){
if(!ix)return;
if(ix.battingSide==='A')innA=ix;
else if(ix.battingSide==='B')innB=ix;
});
var firstStr=doneFm.battingFirst==='B'?'ai':'player';
var mineObj=innA||{runs:0,wickets:0,balls:0,stats:{fours:0,sixes:0}};
var oppObj=innB||{runs:0,wickets:0,balls:0,stats:{fours:0,sixes:0}};
var r=MD.cup.record(wc,mineObj,{ai:oppObj,first:firstStr,so:simmed?'sim':undefined});
if(!r){FLOWS.worldcup.hub(run);return;}
if(r.soDue){FLOWS.worldcup.tie(run,r,mineObj);return;}
FLOWS.worldcup.post(run,r,mineObj,!!simmed,doneFm);
};
var cupOpening=function(){
var nm=function(t){return upper(t&&(t.short||t.name)||'');};
var ov=(fm.overs|0)||mc.overs,wk=fm.wickets|0;
var sub=ov+(ov===1?' OVER A SIDE':' OVERS A SIDE')+(wk?' · '+wk+' WICKETS':'');
var tossTxt=fm.toss&&fm.toss.text?upper(fm.toss.text):'';
var roleLine=batFirst==='A'?'YOU BAT FIRST, THEN BOWL':'YOU BOWL FIRST, THEN CHASE';
return{kicker:m.pos?m.pos.label:m.label,teams:[nm(A),nm(B)],format:ov+(ov===1?' OVER':' OVERS'),sub:sub,
venue:upper(m.venueName||''),stat:tossTxt||roleLine,
title:m.title+': '+A.name+' v '+B.name,
line:m.title+': '+A.name+' v '+B.name+'. '+(fm.toss&&fm.toss.text?fm.toss.text+'. ':'')+roleLine.charAt(0)+roleLine.slice(1).toLowerCase()+'.'};
};
var cupBreak=function(curFm,go){
var i0=curFm&&curFm.innings&&curFm.innings[0]||{};
var youBatFirst=i0.battingSide!=='B';
var firstTeam=youBatFirst?A.name:B.name,secondTeam=youBatFirst?B.name:A.name;
var B0=TC.Board,top=null,card=null;
try{card=B0&&typeof B0.build==='function'?B0.build({fm:curFm}):null;}catch(eB){card=null;}
var batList=card&&card.innings&&card.innings[0]?card.innings[0].batting||[]:[];
batList.forEach(function(bx){if(bx&&(bx.balls|0)>0&&(!top||(bx.runs|0)>top.runs))top={name:upper(bx.short||bx.name||''),runs:bx.runs|0,balls:bx.balls|0,notOut:!!bx.notOut};});
var runs=i0.runs|0,balls=(curFm&&curFm.overs|0)*6,wkLim=(i0.wicketsLimit|0)||(curFm&&curFm.wickets|0)||10;
var went=false;
showGo('bb_break',{
team:firstTeam,opp:secondTeam,overs:curFm?curFm.overs|0:0,
mine:{runs:runs,wickets:i0.wickets|0,balls:i0.balls|0,allOut:(i0.wickets|0)>=wkLim},
need:runs+1,ballsLeft:balls,
eyebrow:upper(wc.name)+' · '+(curFm?curFm.overs|0:0)+' OVERS A SIDE',
cta:youBatFirst?'START BOWLING':'START BATTING',
top:top?'Top score: '+top.name+' '+top.runs+(top.notOut?'*':'')+' ('+top.balls+')':'',
keep:youBatFirst?'Bowl them out or keep them to '+runs+' or fewer.':'Chase '+(runs+1)+' to win.',
go:function(){if(went)return;went=true;ui('hideAll');go();}
});
};
var ok=Gm.playManagerMatch({fm:fm,side:'A',venue:m.venue||null,ads:true,bowlers:true,
labels:{quit:'BACK TO THE CUP',restart:'SIM TO END',quitAgain:'TAP AGAIN TO LEAVE'},
opening:resumedLive?null:cupOpening,
onBall:function(ev){if(!run.data.cupDone&&ev&&(ev.kind==='ball'||ev.kind==='bowler'))cupSaveLive(wc,m,fm);},
onFlush:function(curFm){if(!run.data.cupDone&&curFm&& !curFm.result)cupSaveLive(wc,m,curFm);},
onEnd:function(doneFm){finishCup(doneFm,false);},
onBreak:function(curFm,go){if(!run.data.cupDone)cupSaveLive(wc,m,curFm);cupBreak(curFm,go);},
onHandBack:function(curFm,o){
if(o&&o.simToEnd&&PM&&typeof PM.simRest==='function'){PM.simRest(curFm);finishCup(curFm,true);return;}
if(run.data.cupDone)return;
if(curFm&& !curFm.result)cupSaveLive(wc,m,curFm);
run.data.cupDone=true;
stadiumEvent(null);
if(RUN===run)FLOWS.worldcup.hub(run);
}});
if(ok)return;
stadiumEvent(null);
}
}
}
var match={overs:mc.overs,wickets:mc.wickets,final: !!mc.final,battingTeam:sideFor(mc.battingTeam,wc.women),bowlingTeam:sideFor(mc.bowlingTeam,wc.women)};
if(mc.setTotal)match.setTotal=true;else match.target=mc.target;
launch({mode:'chase',team:mySide,opponent:oppSide,venue:m.venue,difficulty:wc.difficultyId,seed:mc.seed,target:mc.target,
match:match,marker: !!D.pitchMarker,sim:true,restartLabel:'START OVER',quitLabel:'BACK TO THE CUP',
event:evObj});
},
onStart:function(){
var m=RUN.data.m,wc=RUN.data.wc;

if(m&&typeof G().debugTrophy!=='function')stadiumEvent({kind:m.kind,final:m.stage==='final',nations:[wc.nation,m.opp.code],teams:[wc.nation,m.opp.code],title:m.title});
else EVENT_ON=true;
if(m&&m.aiInnings){try{TC.UI.callout('cup',{text:m.pos?m.pos.label:m.label,sub:upper(m.opp.short||m.opp.name)+' MADE '+m.aiInnings.runs+'/'+m.aiInnings.wickets+'. CHASE '+(m.aiInnings.runs+1)+'.',tone:'navy',duration:2400});}catch(e){}}
else if(m){try{TC.UI.callout('cup',{text:m.pos?m.pos.label:m.label,sub:'You bat first. Set a total.',tone:'navy',duration:2200});}catch(e2){}}
},
hud:function(){
var m=RUN.data.m,wc=RUN.data.wc;


return m?{title:m.pos&&m.pos.short?m.pos.label:m.label+' · '+(wc.league||wc.edition?upper(wc.name):cupLabel(wc.format,wc.women)),items:[{k:'V',v:upper(teamAbbr(m.opp.code)),flag:wc.league?null:m.opp.code}]}:null;
},
onResult:function(info){
var run=RUN,wc=run.data.wc,m=run.data.m,st=info.match;

var r=MD.cup.record(wc,st,info.simmed?{so:'sim'}:null);
if(!r){FLOWS.worldcup.hub(run);return true;}
if(r.soDue){FLOWS.worldcup.tie(run,r,st);return true;}
FLOWS.worldcup.post(run,r,st,!!info.simmed);
return true;
},

tie:function(run,due,st){
var wc=run.data.wc,m=run.data.m;
if(!m)return;
var mine=due.mine||(st?{runs:st.runs,wickets:st.wickets,balls:st.balls}:{runs:0,wickets:0,balls:0});
var after=function(res){
if(RUN!==run)return;
var r2=MD.cup.record(wc,null,{so:res&&res.winner?res.winner:'sim'});
if(!r2){FLOWS.worldcup.hub(run);return;}
FLOWS.worldcup.post(run,r2,mine,false);
};
tieSO({head:m.label,line:'Tied on '+mine.runs+'. A Super Over decides it.',team:sideFor(wc.nation,wc.women),opponent:sideFor(m.opp.code,wc.women),venue:m.venue,
difficultyId:wc.difficultyId,playerFirst: !!due.playerFirst,back:after,
quit:function(){stadiumEvent(null);toMenuScene();later(30,function(){if(RUN===run)FLOWS.worldcup.hub(run);});return true;}});
},

post:function(run,r,st,simmed,doneFm){
var wc=run.data.wc,m=run.data.m;
sfx(r.won?'crowd_cheer':'crowd_groan',{intensity:r.won?0.8:0.5});
var cupMs='';
if(!simmed)cupMs=dailyMode({kind:'cup',won: !!r.won},true);
var view=MD.cup.view(wc);
var finalWon=r.won&&m&&m.stage==='final';

run.data.lifted= !!(finalWon&&stageUp());
var nxM=null;
if(!(finalWon||view.done)){try{nxM=MD.cup.next(wc);}catch(eN){nxM=null;}}
var fmUse=doneFm||run.data.cupFm||null;
var potm=null;
try{
var Q=TC.QPMode||TC.QPMatch;
if(fmUse&&Q&&typeof Q.resultView==='function'){var rv=Q.resultView(fmUse);if(rv&&rv.potm)potm=rv.potm;}
}catch(ePm){}
var openCard=fmUse?function(){
try{
var Q=TC.QPMode||TC.QPMatch;
if(Q&&Q._flow&&typeof Q._flow.card==='function'){Q._flow.card(fmUse);return;}
if(TC.BoardUI&&typeof TC.BoardUI.open==='function'){TC.BoardUI.open({fm:fmUse,tab:'card'});return;}
}catch(eC){}
}:null;
showGo('cup_post',{rec:cupPostRec(r,view,nxM,cupMs,wc),result:r,match:m,view:view,potm:potm,card:openCard,innings:{runs:st.runs,wickets:st.wickets,balls:st.balls,overs:U.formatOvers?U.formatOvers(st.balls):String(st.balls)},
go:function(){if(finalWon||view.done)FLOWS.worldcup.end(run);else FLOWS.worldcup.hub(run);}});
},

end:function(run){
var wc=run.data.wc,champion=wc.champion===wc.nation,sum=MD.cup.finish(wc),view=MD.cup.view(wc);
var trophy=wc.format==='ODI'?'urn':'bats',title=upper(wc.name);
var show=function(){if(RUN===run)ui('show','cup_end',{summary:sum,view:view,champion:champion,trophy:trophy,title:title,nation:wc.nation,nationName:nationName(wc.nation),
frame:cupEndRec(sum,{champion:champion,title:title,nationName:nationName(wc.nation)},'')});};
if(champion){
sfx('ovation',{intensity:1});buzz([40,60,40,60,120]);

if(!run.data.lifted){
run.data.lifted=true;

var how=trophyLift({trophy:trophy,title:title,winner:nationName(wc.nation),nation:wc.nation,kind:wc.format==='ODI'?'world_cup':'t20_world_cup',
tier:wc.shape==='full'?'big':'stage',mode:wc.shape==='full'?'worldcup':'worldcup_short',onDone:show});
if(how==='game')return;
if(how==='stage'){later(4200,show);return;}
}
}
show();
},
leave:function(){stadiumEvent(null);},
restart:function(){FLOWS.worldcup.play(RUN);},
quit:function(){var run=RUN;stadiumEvent(null);toMenuScene();later(30,function(){if(RUN===run)FLOWS.worldcup.hub(run);});return true;}
};

function stageUp(){
try{var W=G()&&G().world?G().world():null,S=W&&W.stadium,tr=S&&S.getTrophy?S.getTrophy():null;return!!(tr&&tr.parent);}catch(e){return false;}
}


function trophyLift(o){
var Gm=G();
ui('hideAll');
try{if(Gm&&typeof Gm.trophyLift==='function'&&Gm.trophyLift(o)===true)return'game';}catch(e){report(e,'trophyLift');}
try{

var TS=TC.TrophyStage,r=TS&&typeof TS.raise==='function'?TS.raise({trophy:o.trophy,title:o.title,winner:o.winner,blend:1.4,grand:o.tier==='big'}):null;
if(!r)return null;
later(1500,function(){TS.cheer(r,{screen:'CHAMPIONS!\n'+upper(o.winner),pyro:o.tier==='big'});});
return'stage';
}catch(e2){report(e2,'presentation');}
return null;
}

MD.cupNew=function(setup){MD.remember('worldcup',setup);MD.cup.clear();return start('worldcup',setup,{fresh:true});};
MD.cupResume=function(resumeLive){var s=MD.setup('worldcup');return start('worldcup',s,resumeLive?{resumeLive:true}:{});};
MD.cupLive=function(){
var wc=MD.cup.load();
if(!wc||wc.champion||wc.playerOut|| !wc.liveMatch|| !wc.liveMatch.fm)return null;
var m=MD.cup.next(wc);
if(!m||wc.liveMatch.key!==cupLiveKey(wc,m))return null;
return{name:wc.name,line:wc.liveMatch.line||'',at:wc.liveMatch.at||0,format:wc.format};
};
MD.cupLiveDiscard=function(){
var wc=MD.cup.load();
if(wc&&wc.liveMatch){cupClearLive(wc);return true;}
return false;
};


MD._kit={launch:function(o){return launch(o);},ui:ui,showGo:showGo,tieSO:tieSO,tieSim:tieSim,trophyLift:function(o){return trophyLift(o);},
stageUp:stageUp,dailyMode:dailyMode,sfx:sfx,buzz:buzz,later:later,stadiumEvent:stadiumEvent,toMenuScene:toMenuScene,
autoplay:autoplay,run:function(){return RUN;},newSeed:newSeed,recShare:recShare,inRow:inRow,report:report};
MD.cupInProgress=function(){
var wc=MD.cup.load();
if(!wc||wc.champion||wc.playerOut)return null;
var v=MD.cup.view(wc);
var lv=MD.cupLive();
return{name:wc.name,nation:wc.nation,nationName:nationName(wc.nation),stageLabel:v.stageLabel,played:v.summary.played,won:v.summary.won,lost:v.summary.lost,format:wc.format,women: !!wc.women,liveLine:lv?lv.line:'',liveAt:lv?lv.at:0};
};


var NETS_DONE=null;

var NETS_GOAL_BALLS=3;
var NETS_GOAL={cover_drive:'OFF, along the ground, into the covers.',pull:'The short ones: LEG, down in front of square.',
leave:'Let anything outside off stump go.',yorkers:'BLOCK the yorkers. Bat down early.',
sweep:'LEG, along the ground, behind square.',rotate:'Ones and twos. Nothing in the air.',
range:'LOFT it. Every six counts.',death:'Find the rope. Any way you can.',defence:'BLOCK it. Soft hands, no edges.',
plan:'Survive the plan: leave the corridor, sway from the bouncer, dig out the yorker. Practice only.'};
FLOWS.nets={
start:function(run,opts){
var s=run.setup;
if(s.tab==='drills'&&stageDrill(s.drill)){catchStart(run,opts);return;}
run.data=MD.nets.begin(s,newSeed());
run.data.pro= !!(opts&&opts.pro);
var dr=run.data.drill?TC.Nets.drill(run.data.drill):null,bk= !dr&&s.book&&s.book.name?s.book:null;
intro({mode:'nets',eyebrow:dr?'NETS · DRILL · '+diffName(s.difficultyId):bk?'NETS · THE SHOT BOOK':'NETS · FREE SESSION',title:dr?dr.name:bk?bk.name:'NETS',
big:dr?plural(dr.balls,'BALL'):(s.balls>0?plural(s.balls,'BALL'):'NO LIMIT'),lines:dr?[dr.desc,'Every ball scored out of 10: the shot, the timing, where it went.']
:bk?[bk.kind==='ball'?'Every ball is this one. Watch how it moves.':'Every ball suits the shot.','After every ball the coach says what it was, what you played and how late you were.']
:[netsLine(s),'After every ball the coach says what it was, what you played and how late you were.'],
stars:dr?TC.Nets.TUNING.drillStars.map(function(k){return Math.round(k*dr.balls*10);}):null,
best:dr?MD.nets.drillBest(dr.id):null,cta:'PAD UP',pro:run.data.pro},function(){FLOWS.nets.play(run);});
},
play:function(run){
var s=run.setup,ns=run.data.ns,pro=run.data.pro?proSide():null;
var match={mods:{focus:{charges:(C.FOCUS&&C.FOCUS.nets?C.FOCUS.nets.charges:Infinity),scale:C.FOCUS&&C.FOCUS.nets?C.FOCUS.nets.scale:0.55}},onFireEnabled:false};
var bt=typedTeam(s.opponent,ns.bowler);
if(bt)match.bowlingTeam=bt;
if(pro)match.battingTeam=pro;
var D=C.DIFFICULTY&&C.DIFFICULTY[s.difficultyId]||{};
launch({mode:'nets',team:s.team,opponent:s.opponent,venue:s.venue,difficulty:s.difficultyId,seed:run.data.seed,match:match,
marker:run.data.drill? !!D.pitchMarker:'full',sim:false,
restartLabel:run.data.drill?'RESTART DRILL':'RESTART',quitLabel:run.data.drill?'END DRILL':'END SESSION',
ball:function(st,bw){
var nx=TC.Nets.next(run.data.ns);
return fitType(run.data.ns.bowler==='mixed'?bw.type:nx.type,nx.opts);
}});
},
onStart:function(){tickStart();},
onBall:function(e){
var run=RUN,d=e.delivery,tr=null;
if(!d)return;
try{tr=TC.Physics.simulateDelivery(d);}catch(er){tr=null;}
if(!tr)return;
var fb=MD.nets.score(run.data,{delivery:d,traj:tr,contact:e.contact||null,play:e.play||null,br:e.ballResult||null});
if(fb){ui('coach',fb);if(fb.stars>=3)sfx('star_pop',{volume:0.5});}
if(TC.Nets.isOver(run.data.ns)){
try{if(e.match&&e.match.status==='in_progress')TC.Match.finish(e.match);}catch(er2){report(er2,'nets.finish');}
}
},
tick:function(dt,state){if(state==='RUNUP')ui('coach',null);},
hud:function(){
var ns=RUN.data.ns,dr=RUN.data.drill?TC.Nets.drill(RUN.data.drill):null;



if(dr){
var di=[{k:'BALL',v:Math.min(ns.ball+1,ns.balls)+'/'+ns.balls},{k:'POINTS',v:String(Math.round(ns.points)),big:true}];
if(ns.played)di.push({k:'PERFECT',v:Math.round(100*ns.perfect/ns.played)+'%'});
return{title:dr.name,drill:true,items:di,goal:ns.ball<NETS_GOAL_BALLS?NETS_GOAL[dr.id]||'':''};
}
var items=[{k:'POINTS',v:String(Math.round(ns.points)),big:true}];
if(isFinite(ns.balls))items.push({k:'BALL',v:Math.min(ns.ball+1,ns.balls)+'/'+ns.balls});
else items.push({k:'BALLS',v:String(ns.ball)});
if(ns.ball)items.push({k:'AVG',v:(ns.points/ns.ball).toFixed(1)});
return{title:dr?dr.name:'NETS',titleOpt:items.length>2,items:items};
},
onResult:function(){
tickStop();
ui('coach',null);
var run=RUN,res=MD.nets.finish(run.data);
if(!run.data.pro)dailyMode({kind:'nets',balls:run.data.ns.ball|0,drill: !!(res&&res.drill&&res.drill.complete)});
if(run.data.pro){
var cb=NETS_DONE;
NETS_DONE=null;
RUN=null;
toMenuScene();
if(typeof cb==='function')later(40,function(){try{cb(res.drill);}catch(er){report(er,'drillDone');}});
else if(TC.ProFlow&&typeof TC.ProFlow.drillDone==='function')later(40,function(){TC.ProFlow.drillDone(res.drill);});
return true;
}
ui('show','nets_result',{res:res,setup:run.setup});
return true;
},

quit:function(){
var run=RUN;
if(!run|| !run.data|| !run.data.ns.ball){
if(run&&run.data&&run.data.pro){var cb0=NETS_DONE;NETS_DONE=null;RUN=null;toMenuScene();if(typeof cb0==='function')later(40,function(){cb0(TC.Nets.drillResult(run.data.ns));});return true;}
return false;
}
tickStop();
ui('coach',null);
ui('hud',null);
toMenuScene();
later(40,function(){if(RUN===run)FLOWS.nets.onResult();});
return true;
},
restart:function(){var pro=RUN.data&&RUN.data.pro;start('nets',RUN.setup,{skipIntro:true,pro:pro});}
};
function netsLine(s){
var L=function(list,id){for(var i=0;i<list.length;i++)if(list[i].id===id)return list[i].label;return upper(id);};
var b=[L(MD.nets.BOWLERS,s.bowler)+' BOWLING',L(MD.nets.LINES,s.line)+' LINE',L(MD.nets.LENGTHS,s.length)+' LENGTH'];
if(s.variation!=='stock')b.push(L(MD.nets.VARIATIONS,s.variation));
if(s.shot)b.push('PRACTISING '+L(MD.nets.SHOTS,s.shot));
return b.join(' · ')+'.';
}
MD.netsLine=netsLine;

function proSide(){
try{
var pr=TC.Pro&&typeof TC.Pro.load==='function'?TC.Pro.load():null;
if(!pr|| !pr.appearance)return null;
var ti=null;
try{ti=TC.Pro.teamInfo(pr.intl&&pr.intl.status==='squad'?'nat:'+pr.nation:pr.contracts.club.team,pr);}catch(e){ti=null;}
var base=teamOf(qp().team)||{players:[]};
var me={name:pr.name,short:pr.short||pr.name,look:pr.appearance,isPlayer:true,bat:pr.bat==='L'?'L':'R',arm:pr.arm==='L'?'L':'R',bowl:null};
if(pr.g==='f')me.g='f';
return{id:ti&&ti.code?String(ti.code).slice(0,4).toUpperCase():base.id||'PRO',name:ti&&ti.name?ti.name:base.name,short:ti&&ti.short?ti.short:base.short,
kit:ti&&ti.kit?ti.kit:base.kit,players:[me].concat((base.players||[]).slice(1))};
}catch(e2){report(e2,'proSide');return null;}
}

function startNetsDrill(o){
o=o||{};
var dr=TC.Nets&&TC.Nets.drill?TC.Nets.drill(o.drill):null;
if(!dr&&stageDrill(o.drill))dr=stageDrill(o.drill).DRILL;
if(!dr)return false;
NETS_DONE=typeof o.onDone==='function'?o.onDone:null;
var s=merge(MD.setup('nets'),{tab:'drills',drill:dr.id,difficultyId:diffOk(o.difficultyId||'normal')});
var ok=start('nets',s,{pro:o.pro!==false,skipIntro:false});
if(!ok)NETS_DONE=null;
return ok;
}
MD.startNetsDrill=startNetsDrill;






var CATCH_ID='catches';


var KEEPER_ID='keeper';
function stageDrill(id){
if(id===CATCH_ID&&TC.CatchNets)return TC.CatchNets;
if(id===KEEPER_ID&&TC.KeeperNets)return TC.KeeperNets;
return null;
}
MD.stageDrill=stageDrill;
function catchStart(run,opts){
var CNm=stageDrill(run.setup.drill)||TC.CatchNets,D=CNm.DRILL,s=run.setup,NT=TC.Nets&&TC.Nets.TUNING?TC.Nets.TUNING:CNm.TUNING;
var kp=D.id===KEEPER_ID;
run.data={catches:true,keeper:kp,pro: !!(opts&&opts.pro),drill:D.id};
intro({mode:'nets',eyebrow:'NETS · DRILL · '+diffName(s.difficultyId),title:D.name,big:plural(D.balls,kp?'BALL':'CHANCE'),
lines:[D.desc,kp?'Every ball scored out of 10: did it stick, and was your tap early or late.':'Every catch scored out of 10: did it stick, and was your tap early or late.'],
stars:NT.drillStars.map(function(k){return Math.round(k*D.balls*10);}),best:MD.nets.drillBest(D.id),cta:'READY',pro:run.data.pro},
function(){catchPlay(run);});
}
function catchPlay(run){
var s=run.setup,cat=null,kp= !!run.data.keeper;
if(run.data.pro){try{var pr=TC.Pro&&TC.Pro.load?TC.Pro.load():null;cat=pr&&pr.ratings?pr.ratings[kp?'keeping':'catching']:null;}catch(e){cat=null;}}
ui('hideAll');
tickStop();
var ok=(stageDrill(run.data.drill)||TC.CatchNets).run({difficultyId:s.difficultyId,catching:cat,keeping:cat,pro:run.data.pro,auto:autoplay()?'catch':null,
onEnd:function(out){catchEnd(run,out);}});
if(ok)return;
ui('toast','That did not start. Try again.');
if(run.data.pro)MD.cancelDrill();else menu();
}
function catchEnd(run,out){
var dr=out&&out.drill,played= !!(dr&&dr.balls),prev=0,newBest=false;
if(played){
var S=store();
S.nets.sessions++;
var b=S.nets.drills[dr.drill]||{stars:0,pct:0,tries:0};
prev=b.stars;
b.tries++;
if(dr.complete&&(dr.stars>b.stars||(dr.stars===b.stars&&dr.pct>b.pct))){newBest=dr.stars>b.stars;b.stars=dr.stars;b.pct=dr.pct;}
S.nets.drills[dr.drill]=b;
save();
if(!run.data.pro)dailyMode({kind:'nets',balls:0,drill: !!dr.complete,catches:run.data.keeper?0:dr.caught|0});
}
if(run.data.pro){
var cb=NETS_DONE;
NETS_DONE=null;
RUN=null;
toMenuScene();
later(40,function(){
try{if(typeof cb==='function')cb(played?dr:null);else if(TC.ProFlow&&typeof TC.ProFlow.drillDone==='function')TC.ProFlow.drillDone(played?dr:null);}
catch(er){report(er,'catches.done');}
});
return;
}
if(!played){menu();return;}
toMenuScene();
ui('show','catch_result',{res:{drill:dr,summary:out.summary,log:out.session.log.slice(),newBest:newBest,best:prev,keeper: !!run.data.keeper}});
}
MD.catchId=CATCH_ID;

MD.cancelDrill=function(){
var cb=NETS_DONE;
NETS_DONE=null;
RUN=null;
ui('hideAll');
if(typeof cb==='function'){try{cb(null);}catch(e){report(e,'cancelDrill');}}
else if(TC.ProFlow&&typeof TC.ProFlow.drillDone==='function')TC.ProFlow.drillDone(null);
};







var PRB=null;
function prTeams(b){
var q=qp(),team=q.team,opp=q.opponent,bt=typedTeam(opp,b.type),base=teamOf(team);
if(bt)bt.players=bt.players.map(function(p,i){return i>=6?merge(p,{arm:b.arm}):p;});
var bat=null;
if(base&&base.players){
var me=b.batter?merge(b.batter,{isPlayer:true,bat:b.hand,bowl:null}):merge(base.players[0],{bat:b.hand});
bat=merge(base,{players:[me].concat(base.players.slice(1))});
}
return{team:team,opponent:opp,batting:bat,bowling:bt};
}
FLOWS.practise={
start:function(run){
var b=PRAC.ball,seed=newSeed();
run.data={ball:b,seed:seed,ns:TC.Nets.create({seed:seed,difficultyId:b.difficultyId,bowler:b.type,balls:PR_BALLS}),n:0,mid:0,log:[],last:null};
FLOWS.practise.play(run);
},
play:function(run){
var b=run.data.ball,tm=prTeams(b),D=C.DIFFICULTY&&C.DIFFICULTY[b.difficultyId]||{};
var match={mods:{focus:{charges:(C.FOCUS&&C.FOCUS.nets?C.FOCUS.nets.charges:Infinity),scale:C.FOCUS&&C.FOCUS.nets?C.FOCUS.nets.scale:0.55}},onFireEnabled:false};
if(tm.bowling)match.bowlingTeam=tm.bowling;
if(tm.batting)match.battingTeam=tm.batting;
launch({mode:'nets',team:tm.team,opponent:tm.opponent,venue:b.venue||qp().venue,difficulty:b.difficultyId,seed:run.data.seed,match:match,
marker: !!D.pitchMarker,sim:false,restartLabel:'START AGAIN',quitLabel:'BACK',
ball:function(){var d=MD.practise.delivery(b);return d?{delivery:d}:null;}});
},
onStart:function(){tickStart();},
onBall:function(e){
var run=RUN,d=e.delivery,br=e.ballResult||null,tr=null;
if(!d||run.data.n>=PR_BALLS)return;
var out= !!(br&&br.dismissal),mid=MD.practise.middled(e.contact||null,out);
run.data.n++;
if(mid)run.data.mid++;
var c=e.contact||{},edged= !!(c.edge&&c.edge!=='none');
run.data.log.push(out?'out':mid?'middled':edged?'edged':c.connected?'mistimed':c.timing&&c.timing.grade&&c.timing.grade!=='leave'?'beaten':'left');
try{tr=TC.Physics.simulateDelivery(d);}catch(er){tr=null;}
var fb=tr?MD.nets.score(run.data,{delivery:d,traj:tr,contact:e.contact||null,play:e.play||null,br:br}):null;
if(fb)ui('coach',fb);
if(run.data.n>=PR_BALLS){
try{if(e.match&&e.match.status==='in_progress')TC.Match.finish(e.match);}catch(er2){report(er2,'practise.finish');}
}
},
tick:function(dt,state){if(state==='RUNUP')ui('coach',null);},
hud:function(){
var dt=RUN.data,ds=MD.practise.describe(dt.ball);
return{title:'PRACTISE THIS BALL',drill:true,items:[{k:'BALL',v:Math.min(dt.n+1,PR_BALLS)+'/'+PR_BALLS},{k:'MIDDLED',v:String(dt.mid),big:true}],
goal:ds?ds.text.replace(/ · /g,'\u00a0· '):''};
},
onResult:function(){
tickStop();
ui('coach',null);
var run=RUN,dt=run.data;
prDone(dt.n?'done':'none');
ui('show','practise_result',{verdict:MD.practise.verdict(dt.mid,Math.max(dt.n,PR_BALLS)),log:dt.log.slice(),ball:MD.practise.describe(dt.ball),why:dt.ball.why,
again:function(){MD.practiseStart({again:true});},back:function(){MD.practiseBack();}});
return true;
},

quit:function(){prDone('left');tickStop();ui('coach',null);ui('hud',null);MD.practiseBack();return true;},
restart:function(){MD.practiseStart({again:true});}
};

function prDone(how){
var run=RUN,dt=run&&run.data;
if(!dt||dt.told)return;
dt.told=true;
try{if(TC.Events&&typeof TC.Events.emit==='function')TC.Events.emit('practise:done',{source:PRB?PRB.source:'quick',middled:dt.mid,balls:dt.n,how:how});}catch(e){report(e,'practise.event');}
}


MD.practiseStart=function(o){
o=o||{};
if(!PRAC.ball|| !TC.Nets|| !G()||typeof G().startMatch!=='function')return false;
if(!o.again|| !PRB)PRB={prev:RUN&&RUN.id!=='practise'?RUN:null,back:typeof o.back==='function'?o.back:null,source:String(o.source||PRAC.ball.source||'quick')};
tickStop();
RUN={id:'practise',setup:{},key:null,live:null,opts:{skipIntro:true}};
try{FLOWS.practise.start(RUN);}catch(e){report(e,'practise.begin');RUN=PRB.prev;PRB=null;ui('toast','That did not start. Try again.');return false;}
return true;
};

MD.practiseBack=function(){
var p=PRB;
PRB=null;
tickStop();
ui('coach',null);
ui('hud',null);
hudExtras(null);
RUN=p?p.prev:null;
ui('hideAll');
toMenuScene();
later(40,function(){
var ok=false;
if(p&&typeof p.back==='function'){try{ok=p.back()!==false;}catch(e){report(e,'practise.back');ok=false;}}
if(!ok){RUN=null;ui('openHub','back');}
});
};

MD.practiseFor=function(o){
var b=PRAC.ball;
if(!b|| !o)return null;
if(o.fm)return b.fm===o.fm?b:null;
if(o.cfg)return b.cfg===o.cfg?b:null;
if(o.run)return RUN&&RUN.id!=='practise'&&b.run===RUN?b:null;
return null;
};

var prRecord=MD.practise.record;
MD.practise.record=function(o){
if(RUN&&RUN.id==='practise')return null;
if(o&& !o.run&&RUN&&o.cfg&&mine(o.cfg.meta))o.run=RUN;
return prRecord(o);
};

function prForget(e){
var b=PRAC.ball;
if(!b||(e&&e.resumed))return;
if(e&&e.meta&&e.meta.modes==='practise')return;
if(b.run&&e&&mine(e.meta)&&b.run===RUN)return;
PRAC.ball=null;
}



MD.pnpResume=function(){
var o=pnpRead();
if(!o)return false;
var prev=RUN;
if(prev&&FLOWS[prev.id]&&FLOWS[prev.id].leave){try{FLOWS[prev.id].leave(prev);}catch(e0){report(e0,'leave');}}
tickStop();
var run=RUN={id:'pnp',setup:clone(o.setup),key:null,live:null,opts:{skipIntro:true}};
run.data={pp:o.pp,queue:[],hold:false,overPlanned: -1,plannedFor:null};
var st=null;
try{st=o.match&&o.inn&&TC.Match&&TC.Match.restore?TC.Match.restore(clone(o.match)):null;}catch(e){report(e,'pnp.resume');st=null;}
if(!st||st.status!=='in_progress'){FLOWS.pnp.innings(run,false);return true;}
var nx=run.data.inn=o.inn,bw=TC.Match.currentBowler(st);
run.data.overNo=o.overNo|0;
run.data.st=null;
run.data.resume=o.match;
FLOWS.pnp.pass(run,nx.bowl,'BOWL',function(){
FLOWS.pnp.plan(run,bw?bw.player:null,6,function(){
FLOWS.pnp.pass(run,nx.bat,'BAT',function(){FLOWS.pnp.play(run);});
});
},{line:'PICKED UP WHERE YOU LEFT IT · '+st.runs+'/'+st.wickets+' ('+overs(st.balls)+' OV)'+(st.target&&chaseText(st)?' · '+chaseText(st):'')});
return true;
};
FLOWS.pnp={
start:function(run){
var s=run.setup;
pnpClear();
run.data={pp:MD.pnp.begin(s,newSeed()),queue:[],hold:false,overPlanned: -1,plannedFor:null,skipFirstHold:false};
var pp=run.data.pp;
var doStartLive=function(batIdx){
if(RUN!==run)return;
if(batIdx===0||batIdx===1){pp.first=batIdx;pp.tossed=true;}
FLOWS.pnp.playLive(run);
};
if(autoplay()){later(200,function(){doStartLive(pp.first);});return;}
if(TC.MatchIntro&&typeof TC.MatchIntro.showToss==='function'){
TC.MatchIntro.showToss({
mode:'match',
venue:run.setup.venue||'',
teamObj:{name:pp.names[0],short:pp.names[0]},
oppObj:{name:pp.names[1],short:pp.names[1]},
seed:pp.seed
},function(tossCfg){
var batFirst=tossCfg&&tossCfg._userBatsFirst===false?1:0;
doStartLive(batFirst);
});
return;
}
var nx=MD.pnp.next(pp);
var h2=pp.ids?MD.pnp.h2h(pp.ids[0],pp.ids[1]):null,T=pp.tour?MD.pnpTour.load():null,tv=T&&T.id===pp.tour.id?MD.pnp.tour.view(T):null;
intro({mode:'pnp',eyebrow:tv?tv.label+' · '+(pp.tour.label||'MATCH'):'PASS & PLAY · '+plural(pp.overs,'OVER')+' EACH',title:'PASS & PLAY',
vs:{names:pp.names.slice(),cols:pp.cols.slice()},sub:h2?h2.text:tv?plural(pp.overs,'OVER')+' EACH':null,
toss:(pp.tossed?'The coin says: ':'')+pp.names[nx.bat]+' bats first. '+pp.names[nx.bowl]+' bowls.',
lines:['Bowler uses the real 3D bowling UI to pick delivery, aim, and release.','Then pass the device — batter faces that exact ball live in 3D. No peeking!'],cta:'START'},function(){doStartLive(nx.bat);});
},

playLive:function(run){
var pp=run.data.pp,Gm=G(),FM=TC.FullMatch;
if(!Gm||typeof Gm.playManagerMatch!=='function'|| !FM||typeof FM.create!=='function'){
FLOWS.pnp.innings(run,false);
return;
}
var teamObj=function(ref,idx){
try{
if(typeof ref==='object'&&ref&&Array.isArray(ref.players))return ref;
if(TC.PlaySides&&typeof TC.PlaySides.resolve==='function'){
var r=TC.PlaySides.resolve(ref);if(r&&Array.isArray(r.players))return r;
}
if(TC.Data&&typeof TC.Data.nationalTeam==='function'){
var nt=TC.Data.nationalTeam(ref);if(nt&&Array.isArray(nt.players))return nt;
}
if(TC.Data&&typeof TC.Data.getTeam==='function'){
var gt=TC.Data.getTeam(ref);if(gt&&Array.isArray(gt.players))return gt;
}
}catch(e){}
return null;
};
var tA=teamObj(pp.teams[0],0),tB=teamObj(pp.teams[1],1);
if(!tA|| !tB){FLOWS.pnp.innings(run,false);return;}
var bfSide=pp.first===1?'B':'A';
var fm=FM.create({
format:pp.overs<=10?'T10':'T20',
overs:pp.overs,
wickets:pp.wickets||10,
teamA:tA,
teamB:tB,
playerId:null,
tossWinner:bfSide,
battingFirst:bfSide,
venue:run.setup.venue||null,
seed:pp.seed
});
fm.human={side:bfSide,bat:true,bowl:true,mode:'both',all:true};
run.data.fm=fm;
run.data.skipFirstHold=false;
ui('hideAll');
var curRoles=function(fmx){
var inn=FM.currentInnings?FM.currentInnings(fmx):(fmx.innings&&fmx.innings[fmx.current]);
var batIdx=inn&&inn.battingSide==='B'?1:0;
return{inn:inn,bat:batIdx,bowl:1-batIdx};
};
var finishLive=function(doneFm){
if(RUN!==run)return;
var in0=doneFm&&doneFm.innings&&doneFm.innings[0];
var in1=doneFm&&doneFm.innings&&doneFm.innings[1];
var recInn=function(ix){
if(!ix)return{runs:0,wickets:0,balls:0,fours:0,sixes:0};
return{runs:ix.runs|0,wickets:ix.wickets|0,balls:ix.balls|0,fours:(ix.stats&&ix.stats.fours)|0,sixes:(ix.stats&&ix.stats.sixes)|0};
};
if(in0)MD.pnp.record(pp,recInn(in0));
if(in1)MD.pnp.record(pp,recInn(in1));
pnpClear();
FLOWS.pnp.done(run);
};
var started=Gm.playManagerMatch({
fm:fm,
side:bfSide,
venue:run.setup.venue||null,
skipToss:true,
bowlers:true,
labels:{quit:'QUIT GAME',restart:'SIM TO END',quitAgain:'TAP AGAIN TO QUIT'},
pnp:{
names:pp.names.slice(),
cols:pp.cols.slice(),
passBat:function(fmx,st,go,back){
if(RUN!==run)return;
if(autoplay()){later(180,go);return;}
var rl=curRoles(fmx);
var sc=st?(st.runs|0)+'/'+(st.wickets|0):(rl.inn?(rl.inn.runs|0)+'/'+(rl.inn.wickets|0):'');
var ov=st&&U.formatOvers?U.formatOvers(st.balls|0):'';
FLOWS.pnp.pass(run,rl.bat,'BAT',function(){go();},{
score:sc,overs:ov,of:pp.overs,extra:true,
roleLine:'DELIVERY LOCKED · BAT LIVE IN 3D',
line:'DELIVERY LOCKED · '+sc+(ov?' ('+ov+' OV)':'')+(st&&st.target?' · NEED '+Math.max(0,st.target-st.runs):'')
});
}
},
hold:function(fmx,go,back){
if(RUN!==run)return false;
if(autoplay())return false;
if(run.data.skipFirstHold){run.data.skipFirstHold=false;return false;}
var rl=curRoles(fmx),st=rl.inn;
var sc=st?(st.runs|0)+'/'+(st.wickets|0):'';
var ov=st&&U.formatOvers?U.formatOvers(st.balls|0):'';
var need=st&&st.target?Math.max(0,st.target-st.runs):null;
var isFirst= !st||((st.balls|0)===0);
FLOWS.pnp.pass(run,rl.bowl,'BOWL',function(){ui('hideAll');go();},{
score:isFirst?null:sc,overs:ov,of:pp.overs,need:need,extra: !isFirst,
roleLine:'BOWLING · PICK & RELEASE IN 3D',
line:isFirst?upper(pp.names[rl.bowl])+' BOWLS FIRST · '+upper(pp.names[rl.bat])+' BATS':null
});
return true;
},
onBreak:function(fmx,go,back){
if(RUN!==run)return;
var in0=fmx&&fmx.innings&&fmx.innings[0];
var rl=curRoles(fmx);
var nextBat=1-rl.bat,nextBowl=rl.bat;
var target=in0?(in0.runs|0)+1:1;
run.data.skipFirstHold=true;
if(autoplay()){later(250,go);return;}
FLOWS.pnp.pass(run,nextBowl,'BOWL',function(){ui('hideAll');go();},{
brk:true,
roleLine:'INNINGS 2 · BOWLING IN 3D',
line:upper(pp.names[rl.bat])+' MADE '+(in0?in0.runs|0:0)+'/'+(in0?in0.wickets|0:0)+'. '+upper(pp.names[nextBat])+' NEEDS '+target+' OFF '+(pp.overs*6)+'.'
});
},
onEnd:finishLive,
onHandBack:function(xFm,o){
if(o&&o.simToEnd&&TC.FullMatch&&typeof TC.FullMatch.simRest==='function'){
try{TC.FullMatch.simRest(xFm);}catch(e){}
finishLive(xFm);
return;
}
MD.pnpStop();
}
});
if(!started)FLOWS.pnp.innings(run,false);
},


innings:function(run,passed){
if(RUN!==run)return;
var pp=run.data.pp,nx=MD.pnp.next(pp);
if(!nx){FLOWS.pnp.done(run);return;}
run.data.inn=nx;
run.data.queue=[];
run.data.overNo=0;
run.data.st=null;
var first=FLOWS.pnp.firstBowler(run);
var plan=function(){
FLOWS.pnp.plan(run,first,6,function(){
FLOWS.pnp.pass(run,nx.bat,'BAT',function(){FLOWS.pnp.play(run);});
});
};
if(passed)plan();
else FLOWS.pnp.pass(run,nx.bowl,'BOWL',plan,{first:true});
},

firstBowler:function(run){
try{var st=TC.Match.create(FLOWS.pnp.matchCfg(run));var b=TC.Match.currentBowler(st);return b?b.player:null;}catch(e){return null;}
},
matchCfg:function(run){
var pp=run.data.pp,nx=run.data.inn;
var cfg={mode:'chase',overs:pp.overs,wickets:pp.wickets,battingTeam:pp.teams[nx.bat],bowlingTeam:pp.teams[nx.bowl],difficultyId:'normal',
seed:(pp.seed^(0x11+nx.no*977))>>>0,onFireEnabled:true};
if(nx.target)cfg.target=nx.target;else cfg.setTotal=true;
return cfg;
},
play:function(run){
var pp=run.data.pp,nx=run.data.inn,mc=FLOWS.pnp.matchCfg(run);
var rs=run.data.resume||null;
run.data.resume=null;
launch({mode:'chase',team:pp.teams[nx.bat],opponent:pp.teams[nx.bowl],venue:run.setup.venue,difficulty:'normal',seed:mc.seed,target:mc.target,
resume:rs?{v:1,mode:'quick',match:clone(rs)}:null,
match:mc,marker:false,sim:false,restartLabel:'RESTART INNINGS',quitLabel:'QUIT GAME',

ads:{key:'pnp:'+(pp.seed>>>0),mid: !nx.target,mode:'pnp',noWin:true,drinks:'pnp',inn:nx.no|0},
ball:function(){var q=run.data.queue;return q.length?{delivery:q.shift().delivery}:null;},
hold:function(){return!!run.data.hold;}});
},
onStart:function(e){RUN.data.st=e.match;},
onBall:function(e){
var run=RUN,st=e.match,ev=e.events||[];
if(!st||st.status!=='in_progress')return;
pnpWrite(run,st);
var overDone=ev.indexOf('over_complete')>=0,need=0;
if(overDone)need=6;
else if(!run.data.queue.length)need=1;
if(!need)return;

run.data.hold=true;
var bw=TC.Match.currentBowler(st),nx=run.data.inn;
later(overDone?1300:900,function(){
if(RUN!==run)return;
ui('hud',null);hudExtras(null);
FLOWS.pnp.pass(run,nx.bowl,'BOWL',function(){
FLOWS.pnp.plan(run,bw?bw.player:null,need,function(){
FLOWS.pnp.pass(run,nx.bat,'BAT',function(){ui('hideAll');run.data.hold=false;hud();});
});
},{score:st.runs+'/'+st.wickets,overs:U.formatOvers?U.formatOvers(st.balls):'',of:run.data.pp.overs,need:st.target?Math.max(0,st.target-st.runs):null,
chase:st.target?chaseText(st):'',extra: !overDone});
});
},

pass:function(run,who,role,go,extra){
if(autoplay()){later(250,go);return;}
var pp=run.data.pp;
ui('show','pass',merge(extra||{},{name:pp.names[who],role:role,other:pp.names[1-who],col:pp.cols?pp.cols[who]:null,otherCol:pp.cols?pp.cols[1-who]:null,go:go,
stop:MD.pnpStop}));
},

plan:function(run,player,n,done){
var pp=run.data.pp,bw=MD.pnp.bowlerOf(player),rng=U.makeRng?U.makeRng((pp.seed^(run.data.overNo*7919+pp.innings.length*104729+run.data.queue.length))>>>0):Math.random;
run.data.overNo++;
if(autoplay()){
var BM=TC.BowlMode,m=BM.meter(bw.ratings,{total:MD.bowlOut.meterSecs(bw.style),energy:1});
for(var i=0;i<n;i++){
var tg=BM.defaultTarget(bw.style,'stock');
run.data.queue.push(MD.pnp.planBall({bowler:bw,variation:'stock',target:tg,u:BM.botTap(m,0.6,rng,0),rng:rng}));
}
later(200,done);
return;
}

var lp=run.data.lastPlan||(run.data.lastPlan={}),lk=(run.data.inn.bowl|0)+':'+(bw.name||'')+':'+bw.style;
ui('show','planner',{bowler:bw,n:n,name:pp.names[run.data.inn.bowl],batter:pp.names[run.data.inn.bat],rng:rng,col:pp.cols?pp.cols[run.data.inn.bowl]:null,
last:lp[lk]||null,keep:function(v){if(v&&v.target)lp[lk]={variation:String(v.variation||'stock'),target:{x: +v.target.x||0,dist: +v.target.dist||0}};},
add:function(ball){run.data.queue.push(ball);},done:done});
},
hud:function(){
var pp=RUN.data.pp,nx=RUN.data.inn;
var nm=function(i){var n=upper(pp.names[i]);return n.length>10?n.slice(0,9)+'.':n;};
return nx?{title:'PASS & PLAY',titleOpt:true,items:[{k:'BAT',v:nm(nx.bat)},{k:'BOWL',v:nm(nx.bowl)}]}:null;
},
onResult:function(info){
var run=RUN,pp=run.data.pp,st=info.match;
run.data.hold=false;
var res=MD.pnp.record(pp,st);
if(res){pnpClear();FLOWS.pnp.done(run);return true;}
pnpWrite(run,null);
var nx=MD.pnp.next(pp);
if(autoplay()){later(300,function(){FLOWS.pnp.innings(run,true);});return true;}
ui('show','pass',{name:pp.names[nx.bowl],role:'BOWL',other:pp.names[nx.bat],score:st.runs+'/'+st.wickets,brk:true,col:pp.cols?pp.cols[nx.bowl]:null,otherCol:pp.cols?pp.cols[nx.bat]:null,stop:MD.pnpStop,
line:upper(pp.names[1-nx.bat])+' MADE '+st.runs+'/'+st.wickets+'. '+
(chaseText({who:pp.names[nx.bat],one:true,runs:0,target:nx.target,ballsLeft:pp.overs*6})||upper(pp.names[nx.bat])+' NEEDS '+nx.target+' OFF '+(pp.overs*6))+'.',
go:function(){FLOWS.pnp.innings(run,true);}});
return true;
},
done:function(run){
var pp=run.data.pp,tv=null,tr=null;
sfx('win');

if(pp.tour){
var T=MD.pnpTour.load();
if(T&&T.id===pp.tour.id){tr=MD.pnp.tour.record(T,pp.tour.fi,pp);MD.pnpTour.save(T);tv=MD.pnp.tour.view(T);}
}
var hh=pp.ids?MD.pnp.h2h(pp.ids[0],pp.ids[1]):null,pm=PNP_MISSION;
PNP_MISSION='';
ui('show','pnp_result',{pp:pp,setup:run.setup,h2h:hh,tour:tv,rec:tr,frame:pnpRec(run,pp,hh,pm)});
},
restart:function(){var run=RUN;run.data.hold=false;run.data.resume=null;pnpWrite(run,null);toMenuScene();later(40,function(){FLOWS.pnp.innings(run,false);});},
quit:function(){pnpClear();return false;},
leave:function(run){if(run&&run.data)run.data.hold=false;}
};


MD.pnpStop=function(){
var run=RUN;
if(!run||run.id!=='pnp'|| !run.data|| !run.data.pp||run.data.pp.result)return false;
if(!pnpRead())pnpWrite(run,null);
menu();
later(260,function(){ui('toast','Saved. CONTINUE on PASS & PLAY picks it up.');});
return true;
};

MD.pnpGate=function(go){
var A=TC.PostAd,up=false;
try{up= !!(A&&typeof A.gate==='function'&&A.gate(function(){try{go();}catch(e){report(e,'pnp.go');}},{mode:'pnp'}));}catch(e2){report(e2,'pnp.gate');up=false;}
if(!up)go();
return up;
};

MD.pnpRematch=function(){
if(!RUN||RUN.id!=='pnp')return;
var s=merge(RUN.setup,{}),pp=RUN.data.pp;
s.first=1-pp.first;
delete s.tour;
start('pnp',s,{skipIntro:true});
};



MD.pnpPlay=function(cfg){
var ps=(cfg.players||[]).filter(function(p){return p&&p.id;}).slice(0,8);
if(ps.length<2)return false;
var overs=PNP_OVERS.indexOf(cfg.overs)>=0?cfg.overs:ps.length>2?1:2;
if(ps.length>2)overs=MD.pnp.tourOvers(overs);
MD.pnp.friends.seen(ps.map(function(p){return p.id;}));
MD.pnp.rememberGroup(ps.map(function(p){return p.id;}),ps.length===2?'h2h':cfg.kind,overs);
var base=merge(MD.setup('pnp'),{players:ps.map(function(p){return{id:p.id,name:p.name,col:p.col};}),kind:ps.length===2?'h2h':cfg.kind==='ko'?'ko':'rr',overs:overs});
if(cfg.venue)base.venue=cfg.venue;
if(ps.length===2){
var teams=Array.isArray(cfg.teams)&&cfg.teams[0]&&cfg.teams[1]&&cfg.teams[0]!==cfg.teams[1]?cfg.teams.slice(0,2):base.teams;
var s=merge(base,{names:[ps[0].name,ps[1].name],ids:[ps[0].id,ps[1].id],cols:[ps[0].col,ps[1].col],teams:teams,first:cfg.first===0||cfg.first===1?cfg.first:'toss'});
return start('pnp',s,{});
}
MD.remember('pnp',base);
var T=MD.pnp.tour.create({players:ps,kind:base.kind,overs:overs,venue:base.venue},newSeed());
MD.pnpTour.save(T);
MD.pnpTourShow();
return true;
};

MD.pnpTourShow=function(){
var T=MD.pnpTour.load();
if(!T){menu();return false;}
ui('show','pnp_tour',{T:T,view:MD.pnp.tour.view(T)});
return true;
};

MD.pnpTourPlay=function(){
var T=MD.pnpTour.load(),nx=T?MD.pnp.tour.next(T):null;
if(!nx)return MD.pnpTourShow();
return start('pnp',MD.pnp.tour.matchSetup(T,nx.fi),{});
};

MD.pnpTourAgain=function(){
var T=MD.pnpTour.load();
if(!T)return false;
var ps=T.players.filter(function(p){return!!MD.pnp.friends.get(p.id);});
if(ps.length<3){menu();return false;}
return MD.pnpPlay({players:ps,kind:T.kind,overs:T.overs,venue:T.venue});
};
MD.pnpTourAbandon=function(){MD.pnpTour.clear();};


FLOWS.custom={
start:function(run){
var seed=MD.custom.takeSeed(),c=MD.custom.config(run.setup,seed),tz=MD.custom.toss(run.setup,seed,c.conditions);
run.data={cfg:c,toss:tz,seed:seed};


var match=c.match,target=c.target;
if(tz.batFirst){match=merge(c.match,{setTotal:true,inningsNo:0});delete match.target;target=null;}
launch({mode:'chase',team:c.team,opponent:c.opponent,venue:c.venue,time:c.time,difficulty:c.difficulty,target:target,match:match,
toss:tz,custom:{setup:run.setup,cfg:c,seed:seed},sim:true,save:true,heat:true,restartLabel:'RESTART',quitLabel:'QUIT'});
},
hud:function(){
var c=RUN.data.cfg,tz=RUN.data.toss;
return{title:tz&&tz.batFirst?'CUSTOM · SET A TOTAL':'CUSTOM · '+plural(c.overs,'OVER')+' · '+plural(c.wickets,'WKT'),items:[]};
},
onResult:function(info){
var run=RUN,tz=run&&run.data?run.data.toss:null,st=info&&info.match,c=run&&run.data?run.data.cfg:null;
if(!st|| !c)return false;
var setup=run.setup,again=function(){start('custom',setup,{skipIntro:true});};
if(!tz|| !tz.batFirst){


if(st.status!=='tied')return false;
if(info.simmed){tieWords(info.summary,tieSim(run.data.seed,'player',c.team,c.opponent));return false;}
return tieSO({head:'CUSTOM MATCH',line:'Tied on '+st.runs+'. A Super Over decides it.',team:c.team,opponent:c.opponent,venue:c.venue,
difficultyId:c.difficulty,playerFirst:true,potm:info.tiePotm||null,again:again});
}

var mine={runs:st.runs,wickets:st.wickets,balls:st.balls};
var r=MD.custom.reply(merge(c,{teamName:teamName(c.team),oppName:teamName(c.opponent)}),mine,run.data.seed);
var show=function(){
sfx(r.winner==='player'?'win':'ui_back');
ui('show','custom_result',{cfg:c,mine:mine,reply:r,team:teamName(c.team),opp:teamName(c.opponent),toss:tz});
};
if(r.winner===null&& !r.so){

var settle=function(res){
if(!res|| !res.winner)return;
r.winner=res.winner;r.so=true;
r.text=upper('Tied. '+teamName(res.winner==='player'?c.team:c.opponent)+' won the Super Over')+(res.simulated?' (SIMULATED)':'');
};
if(info.simmed){settle(tieSim(run.data.seed,'ai',c.team,c.opponent));show();return true;}
return tieSO({head:'CUSTOM MATCH',line:'Tied on '+mine.runs+'. A Super Over decides it.',team:c.team,opponent:c.opponent,venue:c.venue,
difficultyId:c.difficulty,playerFirst:false,again:again,
back:function(res){settle(res);if(res&& !res.winner)r.text=res.text;show();}});
}
show();
return true;
},
restart:function(){start('custom',RUN.setup,{skipIntro:true});}
};



function SCN(){return TC.Scenarios||null;}

function scnNow(){
var p=TC.Params||{},m=typeof p.scnDate==='string'? /^(\d{4})-(\d{2})-(\d{2})$/.exec(p.scnDate):null;
return m?new Date(+m[1],+m[2]-1,+m[3],12,0,0):new Date();
}
MD.scnNow=scnNow;




function scnGateId(id){var S=SCN();return S&&typeof S.gateId==='function'?S.gateId(id):'scn-'+id;}

function gateFree(gid){return gameHeld({id:gid});}
function gateTake(gid){return gameTake({id:gid});}
function scnRetryFree(id){return gateFree(scnGateId(id));}


function scnTake(id){return gateTake(scnGateId(id));}

function codeView(c){
var S=SCN(),K=S&&S.code;
if(!c|| !c.ok|| !K)return null;
return{code:c.code,shown:K.format(c.code),kind:c.kind,about:K.about(c),theirs:c.theirs,words:K.words(c,c.theirs),gate:K.gate(c)};
}

function dailyView(dn,rec){
var S=SCN(),D=S&&S.daily,now=scnNow();
if(!D|| !(dn>=0))return null;
return{day:dn,label:D.label(dn),today:dn===D.day(now),entry:D.entry(dn),streak:D.streak(now),top:D.today(now).top,history:D.history(now,7),rec:rec||null};
}

function scnChallenge(d,out,v){
var S=SCN(),K=S&&S.code;
if(!K|| !d|| !out|| !v||v.simmed)return null;
var sc=K.score(d.scn,out,v);
var code=d.daily>=0?K.make({kind:'daily',day:d.daily,stars:sc.stars,r:sc.r}):K.make({kind:'scn',id:d.id,seed:d.short,stars:sc.stars,r:sc.r});


var text=d.daily>=0&&S.daily&&typeof S.daily.shareText==='function'
?S.daily.shareText({day:d.daily,scn:d.scn,out:out,v:v,code:code?K.format(code):'',date:scnNow()}):null;
return code?{code:code,shown:K.format(code),text:text||K.text({code:code,scn:d.scn,out:out,v:v})}:null;
}

function versus(c,mine,x){
var K=SCN()&&SCN().code;
if(!c|| !mine|| !K)return null;
return{theirs:c.theirs,mine:mine,cmp:K.compare(mine,c.theirs),tw:K.words(x,c.theirs),mw:K.words(x,mine)};
}
FLOWS.scenario={
start:function(run,opts){
var S=SCN(),id=run.setup?run.setup.id:null,scn=S&&id?S.get(id):null;
if(!scn){RUN=null;ui('toast','That scenario could not be found. Pick another.');return;}

var code=run.setup.code&&S.code?S.code.read(run.setup.code,scnNow()):null,dn=S.daily?S.daily.dayOf(id): -1;
if(code&&(!code.ok||code.id!==id))code=null;
if(!S.isUnlocked(id,scnNow())&& !(opts&&opts.qa)&& !code){RUN=null;ui('toast','Locked. '+scn.unlock+' stars opens it.');return;}

var sh=code&&code.kind==='scn'?code.seed:Math.floor(Math.random()*(S.code?S.code.SCN_SEEDS:4096));
run.data={id:id,scn:scn,seed:dn>=0?S.daily.seed(dn):S.seedOf?S.seedOf('scn',sh):newSeed(),short:dn>=0?null:sh,
card:S.card(id,scnNow()),daily:dn,code:code};
var go=function(){if(RUN===run)FLOWS.scenario.play(run);};
if((opts&&opts.skipIntro)||autoplay()){go();return;}
ui('show','scn_intro',{card:run.data.card,go:go,code:codeView(code),daily:dn>=0&& !code?dailyView(dn):null,career:fromPro(run)});
},
play:function(run){
var S=SCN(),scn=run.data.scn,D=C.DIFFICULTY&&C.DIFFICULTY.normal||{};
if(scn.kind==='bowl'){FLOWS.scenario.bowl(run);return;}
var cfg=null;
try{cfg=S.matchFor(scn.id,run.data.seed);}catch(e){report(e,'scenario.match');cfg=null;}
if(!cfg){ui('toast','That one would not start. Try another.');menu(scnHome(run));return;}
launch({mode:cfg.mode,team:cfg.team,opponent:cfg.opponent,venue:cfg.venue,time:cfg.time,difficulty:'normal',seed:cfg.seed,target:cfg.target,
match:cfg.match,setup:cfg.setup,heat:cfg.heat,event:cfg.event||undefined,marker: !!D.pitchMarker,sim:false,save:true,
restartLabel:scnRetryFree(scn.id)?'RETRY':false,quitLabel:'QUIT'});
},

bowl:function(run){
var S=SCN(),Gm=G(),f=null;
try{f=S.fullMatchFor(run.data.scn.id,run.data.seed);}catch(e){report(e,'scenario.full');f=null;}
if(!f|| !Gm||typeof Gm.startFullMatch!=='function'){ui('toast','That one would not start. Try another.');menu(scnHome(run));return;}
run.data.full=f;
run.data.logAt=f.fm.log?f.fm.log.length:0;
run.key='f'+(++SEQ)+'-scenario';
run.live={started:false,balls:0,st:f.fm.innings[f.idx]};
ui('hideAll');
try{
Gm.startFullMatch({fm:f.fm,venue:f.venue,speed:1,focus:{charges:0,scale:0.6},save:false,
cb:{onUpdate:function(info){FLOWS.scenario.fullUpdate(run,info);},
onBreak:function(fm){FLOWS.scenario.fullEnd(run,fm);},
onEnd:function(fm){FLOWS.scenario.fullEnd(run,fm);},
onQuit:function(){if(RUN!==run)return false;menu(scnHome(run));return true;}}});
}catch(e2){report(e2,'scenario.bowl');menu(scnHome(run));}
},
fullUpdate:function(run,info){
if(RUN!==run|| !info|| !run.data.full)return;
run.live.started=true;
run.live.st=run.data.full.fm.innings[run.data.full.idx]||run.live.st;
if(info.kind==='ball'||info.kind==='start'||info.kind==='sim_done')hud();
},
fullEnd:function(run,fm){
if(RUN!==run|| !run.data.full||run.data.result)return;
ui('hud',null);
hudExtras(null);
try{if(TC.UI&&TC.UI.setHUDVisible)TC.UI.setHUDVisible(false);if(TC.Audio&&TC.Audio.stopAmbience)TC.Audio.stopAmbience();}catch(e){}


var f=run.data.full;
FLOWS.scenario.done(run,SCN().outcome(run.data.scn,fm,{idx:f.idx,simmed:SCN().simmedOwn(fm,run.data.logAt||0)}));
},
hud:function(){var S=SCN();return S&&RUN&&RUN.data&&RUN.live&&RUN.live.st?S.hud(RUN.data.scn,RUN.live.st):null;},
onResult:function(info){
var run=RUN,st=info.match||(run.live&&run.live.st);
FLOWS.scenario.done(run,SCN().outcome(run.data.scn,st,{simmed: !!info.simmed}));
return true;
},
done:function(run,out){
var S=SCN(),d=run.data,scn=d.scn,now=scnNow(),v=S.verdict(scn,out,d.seed),rec=null,dv=null,vs=null,wkm=null,dcoins=null;
if(d.daily>=0){

var drec= !d.code||d.daily>=S.daily.day(now)?S.daily.record(d.daily,v,out,scn):null;
dv=dailyView(d.daily,drec);

if(drec&&drec.first&&d.daily===S.daily.day(now))dcoins=quickCoins({kind:'daily',stars:v.stars|0},null,'DAILY CHALLENGE');
if(drec&&v.stars===3&&drec.newBest)buzz([30,40,30]);
}else{
var before=S.totalStars();
rec=S.record(scn.id,v,now);
if(!v.simmed)dailyMode({kind:'scenario',stars:v.stars|0});


if(!v.simmed&& !d.code&&S.isFeatured(scn.id,now)){try{var wr=MD.week.check(now);if(wr&&(wr.fresh||wr.up))wkm=wr;}catch(eW){report(eW,'week');}}

var after=S.totalStars(),opened=S.LIBRARY.filter(function(s){return s.unlock>before&&s.unlock<=after;}).length;
if(rec)rec.opened=opened;
if(v.stars===3&&rec&&rec.newBest)buzz([30,40,30]);
}


var sea=null;
try{sea=TC.Seasons&&typeof TC.Seasons.onScenario==='function'?TC.Seasons.onScenario(scn,out,v):null;}catch(eS){report(eS,'season');sea=null;}
if(sea&& !sea.ticked.length&& !sea.complete)sea=null;

if(d.code&&S.code&& !v.simmed)vs=versus(d.code,S.code.score(scn,out,v),scn);
d.result={out:out,v:v,rec:rec,daily:dv};

var cab= !v.simmed&&v.stars>0?MD.cabinet.add(d.daily>=0?'daily':'scenario',MD.cabinet.medalOf(v.stars),scn.title):null;
ui('show','scn_result',{scn:scn,card:d.card,out:out,v:v,rec:rec,share:S.shareText(scn,v,out,now),next:d.daily>=0||d.code?null:FLOWS.scenario.next(scn.id),
daily:dv,vs:vs,code:codeView(d.code),home:d.daily>=0|| !!d.code,challenge:scnChallenge(d,out,v),cab:cab,career:fromPro(run),week:wkm,season:sea,coins:dcoins});
},

next:function(id){
var S=SCN(),now=scnNow(),pick=null;
var ok=function(x){return x!==id&&S.isUnlocked(x,now)&&S.best(x)<3;};
S.featured(now).forEach(function(x){if(!pick&&ok(x))pick=x;});
if(!pick)S.LIBRARY.forEach(function(s){if(!pick&&ok(s.id))pick=s.id;});
return pick?{id:pick,title:S.get(pick).title}:null;
},
restart:function(){

var id=RUN.data&&RUN.data.id?RUN.data.id:RUN.setup?RUN.setup.id:null;
if(!scnTake(id)){menu(scnHome(RUN));return;}
start('scenario',RUN.setup,{skipIntro:true,qa: !!(RUN.opts&&RUN.opts.qa),from:RUN.opts&&RUN.opts.from||undefined});
},
quit:function(){menu(scnHome(RUN));return true;}
};

function scnHome(run){var d=run&&run.data,s=run&&run.setup;return(d&&(d.daily>=0||d.code))||(s&&(s.code|| /^daily-/.test(String(s.id||''))))?undefined:'scenarios';}

MD.scenario=function(id,opts){return start('scenario',{id:id},opts||{});};


MD.code={

read:function(text){
var S=SCN(),c=S&&S.code?S.code.read(text,scnNow()):{ok:false,why:'bad'};
if(!c.ok){c.words=S&&S.code?S.code.why(c):'That code does not add up.';return c;}
c.view=codeView(c);
return c;
},

play:function(text){
var c=MD.code.read(text);
if(!c.ok)return c;
if(c.kind==='last')start('lastover',{difficultyId:c.diff,team:c.team,opponent:c.opp,venue:c.venue,code:c.code},{});
else start('scenario',{id:c.id,code:c.code},{});
return c;
}
};


MD.shareChallenge=function(ch){
if(!ch|| !ch.text)return false;
var done=function(how){
if(how==='native'||how==='cancelled'||how==='shared')return;
ui('toast',how==='copied'?'Copied. Paste it to a friend.':'Could not share it. Read the code out instead.');
};
var Sh=TC.Share;
try{
var p=Sh&&typeof Sh.message==='function'?Sh.message(String(ch.text),'Matchday Cricket','challenge'):null;
if(p&&typeof p.then==='function'){p.then(done,function(){done('failed');});return true;}
}catch(e){}
shareText(ch.text,'Matchday Cricket');
return true;
};



FLOWS.quick={start:function(run,opts){
var s=run.setup;
if(s&&s.mode==='batbowl'&&opts&&(opts.direct||opts.skipIntro)){bbStart(run);return;}
RUN=null;
ui('hideAll');
if(opts&&opts.direct&&s&&s.mode){
try{G().startMatch({mode:s.mode,overs:s.overs,team:s.team,opponent:s.opponent,venue:s.venue,difficulty:diffOk(s.difficultyId)});}catch(e){report(e,'quick.again');}
return;
}
try{TC.UI.showScreen('play',merge(G().getSettings(),{backTo:'modes'}));}catch(e2){report(e2,'quick');}
}};












MD.batBowl=function(cfg){
cfg=cfg||{};
var PM=TC.PracticeMatch,ov=PM&&PM.BB_OVERS&&PM.BB_OVERS.indexOf(cfg.overs)>=0?cfg.overs:2;
return start('quick',{mode:'batbowl',overs:ov,team:cfg.team,opponent:cfg.opponent,venue:cfg.venue,difficultyId:diffOk(cfg.difficulty)},
{direct:true,seed:num(cfg.seed,0)>>>0});
};
function bbStart(run){
var s=run.setup,PM=TC.PracticeMatch,Gm=G(),b=null,seed=run.opts&&run.opts.seed?run.opts.seed:newSeed();
var cond=null;
try{if(TC.Conditions&&typeof TC.Conditions.make==='function')cond=TC.Conditions.make({seed:seed,venue:s.venue});}catch(eC){cond=null;}
try{
b=PM&&typeof PM.build==='function'?PM.build({quick:true,overs:s.overs,team:s.team,opponent:s.opponent,venue:s.venue,seed:seed,
conditions:cond,difficulty:diffOk(s.difficultyId)}):null;
}catch(e){report(e,'bb.build');b=null;}
if(!b|| !Gm||typeof Gm.playManagerMatch!=='function'){ui('toast','That did not start. Try again.');menu();return false;}
run.data={fm:b.fm,done:false,seed:seed,tm:bbTally()};
bbHook();
ui('hideAll');
var fin=function(fm,simmed){if(run.data.done)return;run.data.done=true;bbEnd(run,fm,simmed);};
var ok=Gm.playManagerMatch({fm:b.fm,side:b.side,venue:b.venue,ads:true,bowlers:true,
labels:{quit:'QUIT',restart:'SIM TO END',quitAgain:'TAP AGAIN TO QUIT'},
opening:function(){return PM.opening(b.fm);},
onEnd:function(fm){fin(fm,false);},
onBreak:function(fm,go){bbBreak(run,fm,go);},
onHandBack:function(fm,o){
if(o&&o.simToEnd){PM.simRest(fm);fin(fm,true);return;}
if(run.data.done)return;
run.data.done=true;
if(RUN===run)menu();
}});
if(!ok){run.data.done=true;ui('toast','That did not start. Try again.');menu();return false;}
return true;
}


var BB_HOOKED=false;
function bbTally(){var T=TC.TimingCard;try{return T&&typeof T.tally==='function'?T.tally():null;}catch(e){return null;}}
function bbHook(){
var Gm=G();
if(BB_HOOKED|| !Gm||typeof Gm.on!=='function')return;
BB_HOOKED=true;
Gm.on('ball_live',function(ev){
var r=RUN,T=TC.TimingCard;
if(!r||r.id!=='quick'|| !r.data|| !r.data.tm||r.data.done|| !ev||ev.full!=='manager'|| !ev.batting||ev.bot|| !T)return;
try{T.add(r.data.tm,ev.log);}catch(e){}
});
}

function bbTiming(run,simmed){
var T=TC.TimingCard,tm=run&&run.data&&run.data.tm;
if(simmed|| !T|| !tm||typeof T.read!=='function')return null;
var R=T.read(tm);
if(!R||R.n<(T.MIN||4))return null;
return{kicker:'YOUR TIMING',text:R.text,lean:R.lean,side:R.side,offer:null,n:R.n,perfectPct:Math.round(100*R.perfect/R.n)};
}

function bbNext(setup){
var Gm=G(),id=null,t=null;
try{id=Gm&&typeof Gm.nextOpponent==='function'?Gm.nextOpponent(setup.team,setup.opponent):null;}catch(e){id=null;}
if(!id||id===setup.opponent)return null;
t=teamOf(id);
return{opponent:id,sub:'V '+upper(t?(t.short||t.name||id):id)};
}



function bbBreakView(run,fm){
var s=run.setup,a=fm&&fm.innings&&fm.innings[0]||{},B=TC.Board,top=null,card=null;
try{card=B&&typeof B.build==='function'?B.build({fm:fm}):null;}catch(e){card=null;}
var bat=card&&card.innings&&card.innings[0]?card.innings[0].batting||[]:[];
bat.forEach(function(b){if(b&&(b.balls|0)>0&&(!top||(b.runs|0)>top.runs))top={name:upper(b.short||b.name||''),runs:b.runs|0,balls:b.balls|0,notOut: !!b.notOut};});
var runs=a.runs|0,balls=(fm&&fm.overs|0)*6;
return{team:teamName(s.team),opp:teamName(s.opponent),overs:fm?fm.overs|0:0,mine:{runs:runs,wickets:a.wickets|0,balls:a.balls|0,allOut:(a.wickets|0)>=((a.wicketsLimit|0)||(fm&&fm.wickets|0)||10)},
need:runs+1,ballsLeft:balls,
top:top?'Top score: '+top.name+' '+top.runs+(top.notOut?'*':'')+' ('+top.balls+')':'',
keep:'Bowl them out or keep them to '+runs+' or fewer.'};
}
function bbBreak(run,fm,go){
var v=bbBreakView(run,fm),went=false;
showGo('bb_break',merge(v,{go:function(){if(went)return;went=true;ui('hideAll');go();}}));
}

function bbEnd(run,fm,simmed){
var s=run.setup,R=fm&&fm.result||{};
try{var A=TC.PostAd;if(A&&typeof A.matchEnd==='function')A.matchEnd(fm,{won:R.winner==='A',mode:'batbowl'});}catch(eA){report(eA,'bb.postad');}
if(R.tied&& !R.winner){
var i1=fm.innings[0]||{runs:0};
if(simmed){bbShow(run,fm,simmed,tieSim(run.data.seed||1,'ai',s.team,s.opponent));return;}
tieSO({head:'QUICK MATCH',line:'Tied on '+i1.runs+'. A Super Over decides it.',team:s.team,opponent:s.opponent,venue:s.venue,
difficultyId:s.difficultyId,playerFirst:false,again:function(){bbAgain(s);},
back:function(res){bbShow(run,fm,false,res||null);}});
return;
}
bbShow(run,fm,simmed,null);
}
function bbAgain(setup){start('quick',setup,{direct:true});}

function bbAdGate(go){
var A=TC.PostAd,up=false;
try{up= !!(A&&typeof A.gate==='function'&&A.gate(function(){try{go();}catch(e){report(e,'bb.go');}},{mode:'batbowl'}));}catch(e2){report(e2,'bb.gate');up=false;}
if(!up)go();
}


function bbView(run,fm,simmed,so){
var PM=TC.PracticeMatch,s=run.setup,sum=null;
try{sum=PM.summary(fm,'A');}catch(e){sum=null;}
sum=sum||{won:false,tied:false,lost:false,head:'FULL TIME.',line:null};
var won=so?so.winner==='player': !!sum.won,lost=so?so.winner==='ai': !!sum.lost,tied= !won&& !lost;
var inn=function(x){return x?{runs:x.runs|0,wickets:x.wickets|0,balls:x.balls|0,allOut:x.wickets>=(x.wicketsLimit||10)}:{runs:0,wickets:0,balls:0,allOut:false};};
var a=inn(fm.innings[0]),b=inn(fm.innings[1]),st=(fm.innings[0]&&fm.innings[0].stats)||{};
var text=so?upper('Tied. '+teamName(so.winner==='player'?s.team:s.opponent)+' won the Super Over')+(so.simulated?' (SIMULATED)':'')
:sum.head.replace(/\.$/,'');
return{setup:clone(s),won:won,lost:lost,tied:tied,so: !!so,simmed: !!simmed,text:text,line:sum.line||'',
team:teamName(s.team),opp:teamName(s.opponent),overs:fm.overs|0,wickets:(fm.wickets|0)||10,mine:a,theirs:b,
sixes:st.sixes|0,fours:st.fours|0};
}

function bbRec(v,mission){
var B=store().batbowl,prevBest=B.best|0,tags=[];
B.played++;
if(v.won){B.won++;B.streak++;}else B.streak=0;
var pb=v.won&&B.streak>=2&&B.streak>(B.top|0);
B.top=Math.max(B.top|0,B.streak);
if(v.mine.runs>prevBest)B.best=v.mine.runs;
if(v.theirs.allOut)B.allOut++;
save();
if(v.won&&B.won===1)tags.push({t:'FIRST WIN',k:'lime'});
if(v.won&&B.streak>=2)tags.push({t:inRow(B.streak),k:pb?'lime':''});
if(v.theirs.allOut)tags.push({t:'BOWLED THEM OUT',k:'lime'});
if(prevBest>0&&v.mine.runs>prevBest)tags.push({t:'HIGHEST TOTAL: '+v.mine.runs,k:'amber'});
var hook=v.won?'Win the next one for '+(B.streak+1)+' in a row.':'Bat first again and set them more.';
var line=function(t,x){return upper(t)+' '+x.runs+'/'+x.wickets;};
return{tags:tags,hook:hook,mission:mission||'',
share:recShare(['MATCHDAY CRICKET BAT AND BOWL',line(v.team,v.mine)+' v '+line(v.opp,v.theirs),v.text.charAt(0)+v.text.slice(1).toLowerCase()+'.'])};
}
function bbShow(run,fm,simmed,so){
RUN=run;
var v=bbView(run,fm,simmed,so);
sfx(v.won?'win':v.lost?'lose':'crowd_ooh');
var ms=simmed?'':dailyMode({kind:'quick',won:v.won,sixes:v.sixes,fours:v.fours,runs:v.mine.runs},true);

var qc=simmed?null:quickCoins({kind:'batbowl',balls:(v.mine.balls|0)+(v.theirs.balls|0),overs:v.overs,won:v.won,allOut: !!v.theirs.allOut});
var setup=run.setup,nx=bbNext(setup);

ui('show','bb_result',merge(v,{rec:bbRec(v,ms),timing:bbTiming(run,simmed),coins:qc,
card:function(){return bbCard(fm);},
next:nx?{sub:nx.sub,go:function(){bbAdGate(function(){bbAgain(merge(setup,{opponent:nx.opponent}));});}}:null,
again:function(){bbAdGate(function(){bbAgain(setup);});},
menu:function(){bbAdGate(function(){menu();});}}));
}



function bbCard(fm){
var BU=TC.BoardUI,B=TC.Board;
if(!fm|| !BU|| !B||typeof BU.open!=='function'||BU.isOpen())return false;
try{return!!BU.open({build:function(){return B.build({fm:fm});},tab:'card',done:true});}catch(e){report(e,'bb.card');return false;}
}
MD._bb={start:bbStart,end:bbEnd,view:bbView,card:bbCard,breakView:bbBreakView};






var BO3={
S:null,
enter:function(run){
var Gm=G(),THREE=root.THREE;
if(!Gm|| !THREE||typeof Gm.world!=='function'){ui('toast','The bowl-out needs the 3D ground.');menu();return;}
ui('hideAll');
try{Gm.showMenuScene({lineup:false,blend:0});}catch(e){report(e,'bo.scene');}
try{if(TC.UI&&TC.UI.showScreen)TC.UI.showScreen('none');}catch(e1){}
try{if(TC.Audio){if(TC.Audio.music)TC.Audio.music(false);TC.Audio.startAmbience(0.5);}}catch(e2){}
var W=Gm.world();
var S=BO3.S={run:run,W:W,ch:null,chKey:'',ring:null,line:null,phase:'idle',t:0,ball:null,P:new THREE.Vector3(),raf:0,last:0,
target:{x:0,dist:1.8},variation:'stock',bw:null,who:null,meter:null,u:0,tapped:false,runT:0,delivered:false,rngN:0};
try{if(W.stadium&&W.stadium.stumps){W.stadium.stumps.striker.group.visible=true;W.stadium.stumps.striker.reset();}}catch(e3){}
try{if(W.stadium&&W.stadium.setCrowdExcitement)W.stadium.setCrowdExcitement(0.25);}catch(e4){}
try{if(W.director&&W.director.setSides)W.director.setSides({hand:1,release:1});}catch(e5){}
var ringMat=new THREE.MeshBasicMaterial({color:0xC8F03C,transparent:true,opacity:0.9,depthWrite:false});
S.ring=new THREE.Mesh(new THREE.RingGeometry(0.17,0.27,32),ringMat);
S.ring.rotation.x= -Math.PI/2;
S.ring.renderOrder=3;
W.scene.add(S.ring);

var lg=new THREE.BufferGeometry();
lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-0.5,0,0,0.5,0,0,-0.5,0,1,0.5,0,1]),3));
lg.setIndex([0,2,1,1,2,3]);
S.line=new THREE.Mesh(lg,new THREE.MeshBasicMaterial({color:0xD23446,transparent:true,opacity:0.85,depthWrite:false,side:THREE.DoubleSide}));
S.line.renderOrder=3;
W.scene.add(S.line);
ui('bowlout',{on:true,score:BO3.score(),names:BO3.names()});
BO3.loop();
BO3.next();
},
names:function(){var r=BO3.S.run;return[upper(teamName(r.setup.team)),upper(teamName(r.setup.opponent))];},
score:function(){
var bo=BO3.S.run.data.bo;
return{player:bo.player.slice(),ai:bo.ai.slice(),first:bo.first,sudden:bo.sudden,n:P().bowlOut.TUNING.bowlers};
},
exit:function(silent){
var S=BO3.S;
if(!S)return;
BO3.S=null;
if(S.raf)root.cancelAnimationFrame(S.raf);
try{if(S.ch){S.ch.dispose();}}catch(e){}
try{if(S.ring){S.ring.parent.remove(S.ring);S.ring.geometry.dispose();S.ring.material.dispose();}}catch(e1){}
try{if(S.line){S.line.parent.remove(S.line);S.line.geometry.dispose();S.line.material.dispose();}}catch(e2){}
try{if(S.W.ball){S.W.ball.setVisible(false);S.W.ball.resetTrail();}}catch(e3){}
try{if(S.W.stadium&&S.W.stadium.stumps)S.W.stadium.stumps.striker.reset();}catch(e4){}
ui('bowlout',{on:false});
if(!silent){}
},

bowler:function(bw,side){
var S=BO3.S,key=side+'|'+bw.name;
if(S.ch&&S.chKey===key)return S.ch;
try{if(S.ch)S.ch.dispose();}catch(e){}
S.ch=null;
var team=teamOf(side==='player'?S.run.setup.team:S.run.setup.opponent),pl=null;
(team&&team.players||[]).forEach(function(p){if(!pl&&p.name===bw.name)pl=p;});
try{
var app=TC.Characters.appearanceFor(pl||{name:bw.name,short:bw.short},team||null);
S.ch=TC.Characters.create(app,{role:'fielder',kit:team?team.kit:null,quality:G().getQualityId?G().getQualityId():undefined,autoBall:true});
S.W.scene.add(S.ch.root);
S.chKey=key;
}catch(e2){report(e2,'bo.char');S.ch=null;}
return S.ch;
},
loop:function(){
var S=BO3.S;
if(!S)return;
S.raf=root.requestAnimationFrame(function(now){
if(BO3.S!==S)return;
var dt=S.last?Math.min(0.05,(now-S.last)/1000):0;
S.last=now;
try{BO3.update(dt);}catch(e){report(e,'bo.frame');}
BO3.loop();
});
},

next:function(){
var S=BO3.S,bo=S.run.data.bo;
if(bo.result){BO3.done();return;}
var nx=P().bowlOut.next(bo);
S.who=nx.who;S.bw=nx.bowler;S.phase='aim';S.t=0;S.tapped=false;S.delivered=false;S.u=0;S.ball=null;
S.variation='stock';
var ch=BO3.bowler(nx.bowler,nx.who);
var spin=nx.bowler.style==='offspin'||nx.bowler.style==='legspin';

var tin=spin&&(TC.Sim&&TC.Sim.spinDir?TC.Sim.spinDir(nx.bowler.style,nx.bowler.arm)<0:nx.bowler.style==='offspin');
if(!S.aimed||S.aimed.spin!==spin)S.target={x:spin?(tin?0.2: -0.12):0,dist:spin?2.4:1.6};
S.aimed={spin:spin};
BO3.stand(ch);
try{S.W.ball.setVisible(false);S.W.ball.resetTrail();S.W.stadium.stumps.striker.reset();}catch(e){}
var subject=function(){return S.ch?S.ch.root.position:null;};


try{
if(nx.who==='player')S.W.director.setMode('catch',{eye:{x:0.9,y:3.1,z: -1.2},points:BO3.aimPoints},0.6);
else S.W.director.setMode('bowling',{phase:'aim',subject:subject},0.6);
}catch(e2){report(e2,'bo.cam');}
ui('bowlout',{on:true,phase:nx.who==='player'?'aim':'ai',who:nx.who,bowler:nx.bowler,n:nx.n,sudden:nx.sudden,score:BO3.score(),names:BO3.names(),
variations:BO3.variations(nx.bowler),variation:S.variation});
BO3.aim(S.target);
if(nx.who==='ai')later(autoplay()?400:1100,function(){if(BO3.S===S&&S.phase==='aim')BO3.runIn();});
else if(autoplay())later(500,function(){if(BO3.S===S&&S.phase==='aim')BO3.runIn();});
},

AIM_PTS:[{x:0,y:0.4,z:10.06},{x: -0.45,y:0,z:10.06},{x:0.45,y:0.85,z:10.06},{x:0,y:0,z:3.4},{x:1.0,y:0,z:6.5},{x: -1.0,y:0,z:6.5}],
aimPoints:function(){return BO3.AIM_PTS;},
variations:function(bw){
try{return TC.BowlMode.variations(bw.style,MD.bowlOut.ratings(bw)).filter(function(v){return!v.locked;}).slice(0,5).map(function(v){return{id:v.id,name:v.short||v.name};});}catch(e){return[{id:'stock',name:'STOCK'}];}
},
setVariation:function(id){
var S=BO3.S;
if(!S||S.phase!=='aim'||S.who!=='player')return;
S.variation=id||'stock';
try{S.target=TC.BowlMode.clampTarget(S.bw.style,S.variation,S.target);}catch(e){}
BO3.aim(S.target);
},

aim:function(t){
var S=BO3.S,BM=TC.BowlMode,PZ=C.PITCH.STRIKER_STUMPS_Z;
if(!S|| !t)return null;
try{t=BM.clampTarget(S.bw.style,S.variation,t);}catch(e){}
t={x:clamp(t.x,-1.2,1.2),dist:clamp(t.dist,0.4,9)};
S.target=t;
var lx=t.x;
try{lx=BM.engineTarget(S.bw.style,S.variation,t,MD.bowlOut.ratings(S.bw)).lineX;}catch(e2){lx=t.x;}
S.ring.position.set(t.x,0.014,PZ-t.dist);
S.ring.visible=S.who==='player';
var x0=t.x,z0=PZ-t.dist+0.27,dx=lx-x0,dz=PZ-z0,len=Math.max(0.05,Math.sqrt(dx*dx+dz*dz));
S.line.position.set(x0,0.018,z0);
S.line.rotation.set(0,Math.atan2(dx,dz),0);
S.line.scale.set(0.06,1,len);
S.line.visible=S.who==='player';
var hw=C.PITCH.WICKET_HALF_WIDTH+C.BALL_RADIUS,on=Math.abs(lx)<hw;
var len=MD.lengthOf(t.dist);
ui('bowloutAim',{length:len,onStumps:on,lineX:lx});
return{length:len,onStumps:on};
},

pick:function(cx,cy){
var S=BO3.S,THREE=root.THREE;
if(!S||S.phase!=='aim'||S.who!=='player')return;
var cam=S.W.camera,w=root.innerWidth||1,h=root.innerHeight||1;
var v=new THREE.Vector3(cx/w*2-1,-(cy/h)*2+1,0.5).unproject(cam).sub(cam.position);
if(Math.abs(v.y)<1e-6)return;
var k= -cam.position.y/v.y;
if(k<=0)return;
var x=cam.position.x+v.x*k,z=cam.position.z+v.z*k;
BO3.aim({x:x,dist:C.PITCH.STRIKER_STUMPS_Z-z});
},

runIn:function(){
var S=BO3.S;
if(!S||S.phase!=='aim')return;
var BM=TC.BowlMode,ch=S.ch,bw=S.bw,r=MD.bowlOut.ratings(bw);
S.phase='run';S.t=0;S.tapped=false;

S.meter=BM.meter(r,{total:MD.bowlOut.meterSecs(bw.style),energy:1,diff:S.who==='player'&&S.run&&S.run.setup?S.run.setup.difficultyId:'normal'});
S.runT=S.meter.total;
S.ring.visible=false;S.line.visible=false;
ui('bowlout',{phase:S.who==='player'?'run':'airun',meter:S.meter,score:BO3.score()});
var subject=function(){return S.ch?S.ch.root.position:null;};
try{S.W.director.setMode('bowling',{phase:'run',subject:subject},0);}catch(e){}
if(ch){
var rel={x:C.POS.BOWLER_RELEASE.x,z:C.POS.BOWLER_RELEASE.z};
var plan=ch.planBowl(rel.x,rel.z);
S.plan=plan;
var runSecs=Math.max(0.6,S.runT-(plan.releaseT||0.42));
var dx=plan.runupEndX-ch.root.position.x,dz=plan.runupEndZ-ch.root.position.z,dist=Math.sqrt(dx*dx+dz*dz);
try{ch.moveTo(plan.runupEndX,plan.runupEndZ,Math.max(2.6,dist/runSecs),function(){BO3.stride();},'runup');}catch(e2){BO3.stride();}
}
sfx('footstep',{volume:0.4});
if(S.who==='ai'||autoplay()){

var skill=S.who==='ai'?(P().bowlOut.TUNING.skill[S.run.setup.difficultyId]||0.55):0.65;
var u=BM.botTap(S.meter,skill,U.makeRng?U.makeRng((S.run.seed^(++S.rngN*2654435761))>>>0):Math.random,0);
S.botU=u;
}else S.botU=null;
},

release:function(){
var S=BO3.S;
if(!S||S.phase!=='run'||S.tapped||S.who!=='player')return;
S.tapped=true;
S.u=clamp(S.t/Math.max(0.3,S.runT),0,1.2);
var g=TC.BowlMode.grade(S.meter,S.u);
ui('bowlout',{phase:'released',grade:g});
buzz(g.grade==='perfect'?[16,30,26]:18);
},
stride:function(){
var S=BO3.S,ch=S&&S.ch;
if(!S||S.delivered)return;
if(!ch){BO3.deliver();return;}
ch.stopMoving();
ch.root.position.set(S.plan.rootX,0,S.plan.rootZ);
ch.root.rotation.set(0,0,0);
ch.play('bowl',{fade:0.05,onEvent:function(e){if(e==='release'&&BO3.S===S)BO3.deliver();},
onDone:function(){if(BO3.S===S&&S.ch===ch)ch.play('follow_through',{fade:0.1});}});
later(900,function(){if(BO3.S===S&& !S.delivered&&S.phase==='run')BO3.deliver();});
},

deliver:function(){
var S=BO3.S;
if(!S||S.delivered)return;
S.delivered=true;
var bo=S.run.data.bo,rng=U.makeRng((S.run.seed^(++S.rngN*40503+17))>>>0),b=null,hit;
if(S.who==='player'){
var u=S.tapped?S.u:(S.botU!==null?S.botU:null);
b=MD.bowlOut.ball({bowler:S.bw,variation:S.variation,target:S.target,u:u,rng:rng});
hit= !!(b.hit&& !b.noBall);
S.run.data.log.push({who:'player',hit:hit,miss:b.miss,margin:b.margin,grade:b.grade.label});
MD.bowlOut.record(S.run.data,b);
}else{
var ai=P().bowlOut.aiBall(bo);
b=ai.ball;
hit= !!ai.hit;
S.run.data.log.push({who:'ai',hit:hit,miss:b?b.miss:null,margin:b?b.margin:null});
}
S.ball=b;S.hit=hit;S.phase='ball';S.t=0;S.shattered=false;
if(b&&b.traj){
try{S.W.ball.resetTrail();S.W.ball.setTrail(true);S.W.ball.setVisible(true);}catch(e){}
}
var subject=function(){return S.ch?S.ch.root.position:null;};
try{S.W.director.setMode('bowling',{phase:'ball',subject:subject});}catch(e2){}
ui('bowlout',{phase:'ball'});
},
update:function(dt){
var S=BO3.S;
if(!S)return;
if(G()&&G().isPaused&&G().isPaused())return;
if(S.ch)S.ch.update(dt);
S.t+=dt;
if(S.phase==='run'){
ui('bowloutNeedle',clamp(S.t/Math.max(0.3,S.runT),0,1.05));
if(S.botU!==null&& !S.tapped&&S.who==='player'&&S.t/S.runT>=S.botU){S.tapped=true;S.u=S.botU;ui('bowlout',{phase:'released',grade:TC.BowlMode.grade(S.meter,S.u)});}
}else if(S.phase==='ball'&&S.ball&&S.ball.traj){
var tr=S.ball.traj,at=tr.atStumps,tEnd=at?at.t:tr.duration;
if(S.hit&&at&&S.t>=at.t){
if(!S.shattered)BO3.shatter(at);
tr.sample(Math.min(at.t,tr.duration),S.P);
S.W.ball.setPosition(S.P.x,Math.max(0.04,S.P.y-(S.t-at.t)*2.5),S.P.z+(S.t-at.t)*1.2);
}else{
tr.sample(Math.min(S.t,tr.duration),S.P);
S.W.ball.setPosition(S.P.x,S.P.y,S.P.z);
}
if(!S.hit&&S.t>=tEnd&& !S.missed)BO3.missed();
if(S.t>=tEnd+(S.hit?2.6:1.9)){S.phase='idle';BO3.after();}
}else if(S.phase==='ball'&&(!S.ball|| !S.ball.traj)){
if(S.t>1.2){S.phase='idle';BO3.after();}
}
},
shatter:function(at){
var S=BO3.S,THREE=root.THREE;
S.shattered=true;
try{S.W.stadium.stumps.striker.shatter(new THREE.Vector3(0,0.25,1).normalize(),0.9,{hitX:at.x});}catch(e){}
sfx('stumps',{intensity:1});
try{S.W.director.setMode('wicket',{stumps:{x:0,z:C.PITCH.STRIKER_STUMPS_Z},dir:{x:0,z:1}});}catch(e2){}
var mineBall=S.who==='player';
later(250,function(){sfx(mineBall?'crowd_cheer':'crowd_groan',{intensity:mineBall?0.9:0.5});});
try{if(S.W.stadium.setCrowdExcitement)S.W.stadium.setCrowdExcitement(mineBall?1:0.5);if(mineBall&&S.W.stadium.crowdCelebrate)S.W.stadium.crowdCelebrate('six');}catch(e3){}
if(mineBall)buzz([90,60,140]);
if(S.ch){try{S.ch.play(mineBall?'celebrate':'appeal',{fade:0.2});}catch(e4){}}
ui('bowlout',{phase:'hit',who:S.who,score:BO3.score()});
},
missed:function(){
var S=BO3.S,b=S.ball;
S.missed=true;
var why= !b?'MISSED':b.noBall?'NO BALL':b.miss==='over'?'OVER THE TOP':b.miss==='short'?'DID NOT REACH':b.miss==='wide_off'?'MISSED OFF STUMP':'MISSED LEG STUMP';
var by=b&&b.margin<0&&b.margin> -0.6?Math.max(1,Math.round(-b.margin*100))+' CM':'';
sfx(S.who==='player'?'crowd_groan':'crowd_ooh',{intensity:0.6});
if(S.ch&&S.who==='player'){try{S.ch.play('hands_on_head',{fade:0.2});}catch(e){}}
ui('bowlout',{phase:'miss',who:S.who,why:why,by:by,score:BO3.score()});
},
after:function(){
var S=BO3.S;
if(!S)return;
try{S.W.ball.setVisible(false);S.W.stadium.setCrowdExcitement(0.25);}catch(e){}
later(200,function(){if(BO3.S===S)BO3.next();});
},
stand:function(ch){
if(!ch)return;
var z=C.POS.RUNUP_START_Z[BO3.S.bw.style==='fast'?'fast':BO3.S.bw.style==='medium'?'medium':'spin']|| -22;
try{
ch.stopMoving();
ch.play('idle',{fade:0.1});
ch.root.position.set(0.55,0,z);
ch.root.rotation.set(0,0,0);
ch.setHeldBall(true);
ch.setExpression('neutral');
}catch(e){report(e,'bo.stand');}
},
done:function(){
var S=BO3.S,run=S.run,r=MD.bowlOut.finish(run.data);
sfx(r&&r.winner==='player'?'win':'lose');
var ms=r?dailyMode({kind:'bowlout',won:r.winner==='player'},true):'';
ui('bowlout',{phase:'done',score:BO3.score()});
later(900,function(){
if(RUN!==run)return;
var sc=P().bowlOut.score(run.data.bo);
ui('show','bowlout_result',{result:r,score:sc,log:run.data.log,setup:run.setup,rec:r?bowlRec(run,r,sc,ms):null});
});
}
};

BO3.skip=function(){
var S=BO3.S;
if(!S)return;
if(S.phase==='aim'&&S.who==='ai')BO3.runIn();
else if(S.phase==='run'&&S.who==='ai')BO3.deliver();
else if(S.phase==='ball'&&S.ball&&S.ball.traj){
var tr=S.ball.traj,tEnd=tr.atStumps?tr.atStumps.t:tr.duration;
if(S.t<tEnd)S.t=tEnd;
else S.t=Math.max(S.t,tEnd+(S.hit?2.6:1.9)-0.15);
}
};
MD.bowlout3d={
pick:function(x,y){BO3.pick(x,y);},
skip:function(){BO3.skip();},
runIn:function(){BO3.runIn();},
release:function(){BO3.release();},
variation:function(id){BO3.setVariation(id);},
state:function(){var S=BO3.S;return S?{phase:S.phase,who:S.who,target:clone(S.target),variation:S.variation,t:S.t,tapped:S.tapped}:null;}
};


function install(){
var Gm=G();
if(HOOKED|| !Gm||typeof Gm.on!=='function')return;
HOOKED=true;
Gm.on('match_start',onMatchStart);
Gm.on('ball',onBall);
Gm.on('match_end',onMatchEnd);
var set=function(name,fn){try{Gm.setHook(name,fn);}catch(e){warn('hook '+name,e);}};

var tour=TC.CareerFlow&& !TC.CareerFlow.disabled;
if(!tour){set('resultScreen',onResult);set('restart',onRestart);set('quit',onQuit);set('action',onAction);}
if(typeof Gm.startNetsDrill!=='function')Gm.startNetsDrill=startNetsDrill;
var p=TC.Params||{};
if(!tour&&(p.modes||p.modesShow||p.scenario||p.scenarios)){
set('boot',function(){

var bad=null,S0=SCN();
if(p.scenario&& !p.modesShow&& !(S0&&S0.get(String(p.scenario))))bad='No scenario called "'+String(p.scenario).slice(0,24)+'". Here is the hub.';
else if(p.modes&&p.modes!=='hub'&& !p.modesShow&& !p.scenario&& !FLOWS[String(p.modes)])bad='No mode called "'+String(p.modes).slice(0,24)+'". Here is the hub.';
if(bad){
later(60,function(){ui('openHub','title');later(240,function(){ui('toast',bad);});});
return false;
}
later(60,function(){
if(p.modesShow){ui('openHub','title');if(p.modesShow!=='hub')later(80,function(){ui('debugShow',String(p.modesShow));});return;}


var rescue=function(){if(RUN)return;try{if(G())G().quitToMenu();}catch(e){report(e,'boot.rescue');}later(60,function(){ui('openHub','title');});};
if(p.scenario){start('scenario',{id:String(p.scenario)},{skipIntro:autoplay(),qa:true});rescue();return;}
if(p.scenarios){ui('openScenarios','title');return;}
var id=String(p.modes);
if(id==='hub'){ui('openHub','title');return;}
start(id,MD.setup(id),{skipIntro:autoplay()});
rescue();
});
return(!!p.modes&&p.modes!=='hub'&& !p.modesShow)||(!!p.scenario&& !p.modesShow)?true:false;
});
}
}
if(TC.Game)install();
else if(root.addEventListener)root.addEventListener('DOMContentLoaded',install);

try{if(TC.Store&&typeof TC.Store.on==='function')TC.Store.on(function(e){if(e&&e.what==='double'){try{MD.cabinet.sync();}catch(er){report(er,'cabinet');}}});}catch(e){}


MD.debugState=function(){
return{run:RUN?{id:RUN.id,key:RUN.key,live:RUN.live?{started:RUN.live.started,balls:RUN.live.balls,ended: !!RUN.live.ended}:null,
smash:RUN.id==='sixsmash'&&RUN.data?{score:RUN.data.ss.score,balls:RUN.data.ss.balls,sixes:RUN.data.ss.sixes,over:RUN.data.ss.over,clock:RUN.data.ss.clock}:null,
nets:RUN.id==='nets'&&RUN.data?{ball:RUN.data.ns.ball,points:RUN.data.ns.points,last:RUN.data.last?RUN.data.last.points:null}:null,
bowlout:RUN.id==='bowlout'&&RUN.data?P().bowlOut.score(RUN.data.bo):null,
pnp:RUN.id==='pnp'&&RUN.data?{innings:RUN.data.pp.innings.length,queue:RUN.data.queue.length,hold:RUN.data.hold}:null,
lastover:RUN.id==='lastover'&&RUN.data&&RUN.data.lo?{need:RUN.data.lo.need,seed:RUN.data.seed,short:RUN.data.short,code:RUN.data.code?RUN.data.code.code:null,
team:RUN.setup.team,opp:RUN.setup.opponent,venue:RUN.setup.venue,diff:RUN.data.lo.difficultyId}:null,
scenario:RUN.id==='scenario'&&RUN.data?{id:RUN.data.id,kind:RUN.data.scn?RUN.data.scn.kind:null,full: !!RUN.data.full,
seed:RUN.data.seed,short:RUN.data.short,daily:RUN.data.daily,code:RUN.data.code?RUN.data.code.code:null,
st:RUN.live&&RUN.live.st?{runs:RUN.live.st.runs,wickets:RUN.live.st.wickets,balls:RUN.live.st.balls,status:RUN.live.st.status}:null,
result:RUN.data.result?{stars:RUN.data.result.v.stars,done:RUN.data.result.v.done,line:RUN.data.result.v.line}:null}:null}:null,
ui:UI()&&UI().current?UI().current():null,bowlout3d:MD.bowlout3d.state(),hooked:HOOKED};
};

MD.debugSmash=function(){if(RUN&&RUN.id==='sixsmash'&&RUN.data){RUN.data.ss.over=true;return true;}return false;};
MD._run=function(){return RUN;};

MD._dailyMode=dailyMode;


MD.addMode=function(inf,defaults,flow){
if(!inf|| !inf.id|| !flow||FLOWS[inf.id])return null;
if(!info(inf.id))LIST.push(inf);
if(typeof defaults==='function'&& !DEFAULTS[inf.id])DEFAULTS[inf.id]=defaults;
FLOWS[inf.id]=flow;
return{launch:launch,intro:intro,showGo:showGo,ui:ui,daily:dailyMode,menu:menu,start:start,report:report,later:later,
recShare:recShare,diffName:diffName,run:function(){return RUN;},
tickStart:tickStart,hud:hud};
};
})(typeof window!=='undefined'?window:globalThis);
