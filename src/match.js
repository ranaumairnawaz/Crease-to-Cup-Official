











































































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var C=TC.Config,U=TC.Util;


function round1(v){return Math.round(v*10)/10;}
function titleCase(s){
return String(s||'').toLowerCase().replace(/(^|[\s\-'])([a-z])/g,function(m,a,b){return a+b.toUpperCase();});
}
function resolveTeam(t,fallbackId){
if(t&&typeof t==='object')return t;
var D=TC.Data;
if(D&&D.getTeam)return D.getTeam(t||fallbackId);
return makeFallbackTeam(t||fallbackId);
}

function abbrOf(t){return t?String(t.abbr||t.id||''):'';}
function makeFallbackTeam(id){
var names=['Alder','Birch','Cedar','Dogwood','Elm','Fir','Gum','Hazel','Ironbark','Juniper','Kauri'];
var bowl=[null,null,null,null,null,null,'medium','spin','medium','fast','fast'];
return{
id:id||'XI',name:(id||'Home')+' XI',short:id||'Home',
kit:{},players:names.map(function(n,i){
return{name:'Pat '+n,short:n.toUpperCase(),bowl:bowl[i],look:{},seed:U.hashString('Pat '+n)};
})
};
}
function seededRng(seed,salt){return U.makeRng(((seed>>>0)^Math.imul((salt+1)>>>0,0x9E3779B1))>>>0);}


function generateTarget(mode,overs,difficultyId,rng){
var diff=C.DIFFICULTY[difficultyId]||C.DIFFICULTY.normal;
var r=typeof rng==='function'?rng:Math.random;
if(mode==='nets')return null;
if(mode==='superover'){
var lo=14,hi=24;
var span=hi-lo;

var centre=difficultyId==='rookie'?lo:difficultyId==='easy'?lo+span*0.2:difficultyId==='hard'?lo+span*0.8:lo+span*0.5;
var v=Math.round(centre+(r()-0.5)*span*0.45);
return Math.max(lo,Math.min(hi,v));
}
var o=overs||2;


var longK=typeof C.TARGET_LONG==='number'?C.TARGET_LONG:0;
var base=o*6*diff.targetRate*(1+longK*Math.max(0,1-2/o));
var noise=1+(r()-0.5)*0.2;
return Math.max(6,Math.round(base*noise));
}


function isHundred(state){return!!state&&String(state.format||'').toUpperCase()==='HUNDRED';}
function bpoOf(state){return isHundred(state)?5:6;}
function totalBallsOf(state){
if(!state|| !isFinite(state.oversLimit))return Infinity;
return isHundred(state)?100:state.oversLimit*6;
}
function maxOversPerBowler(state){
if(!isFinite(state.oversLimit))return Infinity;
if(isHundred(state))return 4;
return Math.max(1,Math.ceil(state.oversLimit/Math.max(1,state.bowlers.length)));
}

function pickBowler(state){
var n=state.bowlers.length;
if(n===0)return-1;
if(n===1)return 0;
var overIdx=state.overs.length;
var rng=seededRng(state.seed,101+overIdx);
var prev=state.bowlerIdx;
var prevType=prev>=0?state.bowlers[prev].type:null;
var cap=maxOversPerBowler(state);
var cands=[];
for(var i=0;i<n;i++)if(i!==prev)cands.push(i);
var capped=cands.filter(function(i){return state.bowlers[i].oversBowled<cap;});
if(capped.length)cands=capped;
if(prevType){
var varied=cands.filter(function(i){return state.bowlers[i].type!==prevType;});
if(varied.length)cands=varied;
}else{
var pace=cands.filter(function(i){return state.bowlers[i].type!=='spin';});
if(pace.length)cands=pace;
}
var least=Infinity;
cands.forEach(function(i){least=Math.min(least,state.bowlers[i].oversBowled);});
cands=cands.filter(function(i){return state.bowlers[i].oversBowled===least;});
return cands[Math.floor(rng()*cands.length)];
}


function create(cfg){
cfg=cfg||{};
var mode=C.MODES[cfg.mode]?cfg.mode:'chase';
var difficultyId=C.DIFFICULTY[cfg.difficultyId]?cfg.difficultyId:'normal';
var seed=(cfg.seed!==undefined?cfg.seed:Math.floor(Math.random()*4294967295))>>>0;
var batting=resolveTeam(cfg.battingTeam,'WST');
var bowling=resolveTeam(cfg.bowlingTeam,'SCX');
if(TC.Pron)TC.Pron.note(batting,bowling);

var oversLimit,wicketsLimit;

var test=cfg.format==='TEST'&&mode!=='nets'&&mode!=='superover';
if(mode==='nets'){oversLimit=Infinity;wicketsLimit=Infinity;}
else if(test){oversLimit=Infinity;wicketsLimit=cfg.wickets||10;}
else if(mode==='superover'){
oversLimit=cfg.overs||C.MODES.superover.overs;
wicketsLimit=cfg.wickets||C.MODES.superover.wickets;
}else{
oversLimit=cfg.overs||C.MODES.chase.oversOptions[0];
var wf=C.MODES.chase.wicketsFor[oversLimit];
wicketsLimit=cfg.wickets||wf||Math.max(2,Math.min(10,Math.round(oversLimit)));
}


var lastMan= !!cfg.lastManAlone&&mode!=='nets';
if(isFinite(wicketsLimit))wicketsLimit=Math.min(wicketsLimit,Math.max(1,batting.players.length-(lastMan?0:1)));


var goalSixes=mode!=='nets'&&typeof cfg.sixesTarget==='number'&&cfg.sixesTarget>0?Math.round(cfg.sixesTarget):0;
var target=null;
if(mode!=='nets'){

target=(cfg.target!==undefined&&cfg.target!==null)?cfg.target
:goalSixes||test||cfg.setTotal?null:generateTarget(mode,oversLimit,difficultyId,seededRng(seed,7));
}



var outBefore=Array.isArray(cfg.soOut)?cfg.soOut:[],gone=function(p){return outBefore.indexOf(p.name)>=0;};
var order=outBefore.length?batting.players.filter(function(p){return!gone(p);}).concat(batting.players.filter(gone)):batting.players;
var batters=order.map(function(p){
return{player:p,name:p.name,short:p.short,runs:0,balls:0,fours:0,sixes:0,out:null,
eye:{value:0,level:0},rotations:0,ground:newCallouts()};
});
var bowlerPlayers=bowling.players.filter(function(p){return!!p.bowl;});
if(cfg.soBowled&&bowlerPlayers.length>2)bowlerPlayers=bowlerPlayers.filter(function(p){return p.name!==cfg.soBowled;});
var rival=cfg.rival&&typeof cfg.rival==='object'?cfg.rival:null;
if(rival){

if(!rival.bowl|| !C.BOWLER_TYPES[rival.bowl])rival=U.shallowMerge({},rival,{bowl:rival.type&&C.BOWLER_TYPES[rival.type]?rival.type:'fast'});
bowlerPlayers=[rival];
}else if(bowlerPlayers.length<2){

var fill=['medium','fast','spin','medium','fast'];
bowlerPlayers=bowling.players.slice(-5).map(function(p,i){
return p.bowl?p:{name:p.name,short:p.short,bowl:fill[i],look:p.look,seed:p.seed};
});
}
var bowlers=bowlerPlayers.map(function(p){
return{player:p,name:p.name,short:p.short,type:p.bowl,balls:0,runs:0,wickets:0,
oversBowled:0,partial:false,maidens:0,wides:0,noballs:0};
});

var state={
mode:mode,oversLimit:oversLimit,wicketsLimit:wicketsLimit,target:target,difficultyId:difficultyId,
runs:0,wickets:0,balls:0,extras:0,
batters:batters,strikerIdx:0,nonStrikerIdx:1,nextBatIdx:2,
bowlers:bowlers,bowlerIdx: -1,lastBowlerIdx: -1,
thisOver:[],overs:[],freeHit:false,status:'in_progress',
stats:{perfect:0,shots:0,sixes:0,fours:0,dots:0},

battingTeam:batting,bowlingTeam:bowling,seed:seed,
extrasDetail:{wides:0,noballs:0,byes:0,legbyes:0,pen:0},deliveries:0,overRuns:0,overBowlerRuns:0,
dismissals:[],fallOfWickets:[],partnership:{runs:0,balls:0},stands:[],overLog:[],
lastBall:null,

goal:goalSixes?{sixes:goalSixes}:null,
objectives:Array.isArray(cfg.objectives)?cfg.objectives.slice():null,
final: !!cfg.final,
rival:rival,
bowlerBias:cfg.bowlerBias&&typeof cfg.bowlerBias==='object'?cfg.bowlerBias:null,
speedScale:typeof cfg.speedScale==='number'&&cfg.speedScale>0?cfg.speedScale:1,
mods:cfg.mods||null,


date:typeof cfg.date==='string'&& /^\d{4}-\d{2}-\d{2}$/.test(cfg.date)?cfg.date:null,
focus:null,
fire:{enabled:cfg.onFireEnabled!==false,streak:0,perfectStreak:0,active:false,ballsLeft:0,
spells:0,spellBalls:0,spellRuns:0,longestSpell:0,bestSpellRuns:0},
live:{batRuns:0,perfects:0,perfectStreak:0,maxPerfectStreak:0,sixes:0,fours:0,boundaryRuns:0,
lofted:0,sixStreak:0,maxSixStreak:0,overDots:[],fireBatRuns:0,fireFours:0,fireSixes:0,
faced:0,bouncerSixes:0,perfectOvers:0,overSixes:[],overPerfects:[],

groundRuns:0,rotateStreak:0,maxRotateStreak:0,groundFours:0,maxEye:0,zones:0,bestRhythm:0,
callouts:newCallouts(),rhythmUnits:{runs:0,fours:0,sixes:0}},
rhythm:{streak:0,mult:1,best:0}
};
if(cfg.format)state.format=String(cfg.format);

if(test)state.test={day:1,session:1,oversToday:0,inningsNo:1,lead:0,declared:false,followOn:false};


if(cfg.conditions&&typeof cfg.conditions==='object')state.conditions=cfg.conditions;
if(cfg.powerplay===true)state.ppRules=true;
if(cfg.drs===false)state.drsOff=true;
if(cfg.setTotal)state.setTotal=true;






if(cfg.retireAt>0&&mode!=='nets')state.retireAt=Math.round(cfg.retireAt);
if(lastMan){state.lastMan=true;state.batCap=isFinite(wicketsLimit)?wicketsLimit:batters.length;}
if(typeof cfg.inningsNo==='number')state.inningsNo=cfg.inningsNo;
var fa=focusFor({mode:mode,difficultyId:difficultyId,mods:state.mods});
state.focus={charges:fa.charges,max:fa.charges,scale:fa.scale,used:0};
state.bowlerIdx=pickBowler(state);
if(state.bowlerIdx>=0)state.bowlers[state.bowlerIdx].partial=true;
return state;
}


function striker(state){return state.batters[state.strikerIdx]||null;}
function nonStriker(state){return state.batters[state.nonStrikerIdx]||null;}
function currentBowler(state){return state.bowlers[state.bowlerIdx]||null;}
function ballsLeft(state){return isFinite(state.oversLimit)?Math.max(0,totalBallsOf(state)-state.balls):null;}
function runsNeeded(state){return state.target===null||state.target===undefined?null:Math.max(0,state.target-state.runs);}
function isOver(state){return state.status!=='in_progress';}






















function chase(o){
var c=chaseWords(o);
if(c){
var f=[c.text];
if(c.kind==='chase'&&c.balls!==null)f.push((o.who?'NEED'+(o.one?'S':'')+' ':'')+c.need+' OFF '+c.balls,c.need+' OFF '+c.balls,c.need+' ('+c.balls+')');
else f.push(c.short);
c.forms=f.filter(function(t,i){return t&&f.indexOf(t)===i;});
}
return c;
}
function chaseWords(o){
if(!o||typeof o!=='object')return null;
var st=o.battingTeam&&Array.isArray(o.batters)?o:null;
var tt=st?st.test:null;
var runs= +(st?st.runs:o.runs)||0,target=st?st.target:o.target;
var bl=st?ballsLeft(st):o.ballsLeft;
var test=st?(String(st.format||'').toUpperCase()==='TEST'|| !!tt): !!o.test;
var lead=st?(tt?tt.lead:null):o.lead,inn=st?(tt?tt.inningsNo:null):o.inningsNo;
var who=o.who?String(o.who).toUpperCase()+' ':'',s=st?'':(o.one?'S':'');
var hasT=target!==null&&target!==undefined&&target!==''&&isFinite(+target);
if(hasT){
var need=Math.max(0,Math.round(+target-runs));
if(need<=0)return{kind:'reached',need:0,balls:null,text:'TARGET REACHED',short:'TARGET REACHED'};
if(test||bl===null||bl===undefined|| !isFinite(+bl)){
return{kind:test?'test-chase':'chase',need:need,balls:null,text:who+'NEED'+s+' '+need+(test?' TO WIN':''),short:who+'NEED'+s+' '+need};
}
var b=Math.max(0,Math.round(+bl));
return{kind:'chase',need:need,balls:b,text:who+'NEED'+s+' '+need+' OFF '+b,short:who+'NEED'+s+' '+need+' OFF '+b};
}
if(!test||typeof lead!=='number'|| !isFinite(lead)|| !(inn>1))return null;
if(lead===0)return{kind:'level',need:null,balls:null,text:'SCORES LEVEL',short:'LEVEL'};
var n=Math.abs(Math.round(lead)),ahead=lead>0;
return{kind:ahead?'lead':'trail',need:null,balls:null,lead:Math.round(lead),
text:who+(ahead?'LEAD':'TRAIL')+s+' BY '+n,short:who+(ahead?'LEAD':'TRAIL')+s+' '+n};
}

function situation(state){
var s={mode:state.mode,difficultyId:state.difficultyId,runsNeeded:runsNeeded(state),
ballsLeft:ballsLeft(state),wicketsLeft:isFinite(state.wicketsLimit)?state.wicketsLimit-state.wickets:null,
freeHit:state.freeHit,

sixesNeeded:state.goal?Math.max(0,state.goal.sixes-state.stats.sixes):0};

var pp=powerplayNow(state);
if(pp)s.powerplay=pp;
return s;
}


function powerplayNow(state){
if(!state||state.mode==='nets'|| !isFinite(state.oversLimit))return null;
var f=state.format?String(state.format).toUpperCase():null;
if(f==='TEST')return null;
if(!(f==='T20'||f==='T10'||f==='ODI'||f==='HUNDRED'||state.ppRules))return null;
var Fi=TC.Fielding;
if(!Fi||typeof Fi.powerplay!=='function')return null;

if(state.mode==='superover')return{id:'P2',label:null,maxOut:5,from:0,to:6,overs:'1-1',ballsLeft:Math.max(0,6-state.balls),powerplay:false};
return Fi.powerplay(f||'T20',state.balls,state.oversLimit);
}

function conditionsNow(state){
var cd=state&&state.conditions,Cd=TC.Conditions;
if(!cd|| !Cd||typeof Cd.at!=='function')return null;
var inn=typeof state.inningsNo==='number'?state.inningsNo:(state.target!==null&&state.target!==undefined?1:0);
var t=state.test||null;

var ov=Math.floor((typeof state.balls==='number'&&isFinite(state.balls)?state.balls:0)/6),fmt=state.format||cd.format;
var bo=t?(typeof t.ballOvers==='number'?t.ballOvers:undefined):fmt==='ODI'||(!fmt&&state.oversLimit>=30&&isFinite(state.oversLimit))?Math.floor(ov/2):ov;
return Cd.at(cd,{innings:inn,balls:state.balls,oversLimit:state.oversLimit,day:t&&t.day?t.day:undefined,
wear:t&&typeof t.wear==='number'?t.wear:undefined,ballOvers:bo,
dayFrac:t&&typeof t.ballsToday==='number'?Math.min(1,t.ballsToday/540):undefined});
}

function chipFor(br,effectiveOut){
if(br.extrasType==='wide')return effectiveOut?'wdW':'wd';
if(br.extrasType==='noball')return'nb';
if(effectiveOut)return'W';
if(!br.runs&&br.byes>0)return(br.byes|0)+(br.byesType==='bye'?'b':'lb');
if(!br.runs)return'\u2022';
return String(br.runs);
}

function endInnings(state,events){
if(state.fire&&state.fire.active)endFireSpell(state.fire);
if(state.goal){
state.status=goalMet(state)?'won':'lost';
}else if(state.target!==null&&state.target!==undefined){
if(state.runs>=state.target)state.status='won';
else if(state.runs===state.target-1)state.status='tied';
else state.status='lost';
}else{
state.status='complete';
}
if(state.bowlerIdx>=0)state.bowlers[state.bowlerIdx].partial=false;
events.push('innings_over');
if(state.status==='won'||state.status==='lost'||state.status==='tied')events.push(state.status);
}



function goalMet(state){
if(!state.goal)return false;
var tgtOk=state.target===null||state.target===undefined||state.runs>=state.target;
return tgtOk&&state.stats.sixes>=state.goal.sixes;
}

var FIRE={BOUNDARIES:3,PERFECTS:6,BALLS:6,HEAT_AT:2};
function endFireSpell(fire){
if(fire.spellBalls>fire.longestSpell)fire.longestSpell=fire.spellBalls;
if(fire.spellRuns>fire.bestSpellRuns)fire.bestSpellRuns=fire.spellRuns;
fire.active=false;fire.ballsLeft=0;fire.streak=0;fire.perfectStreak=0;
}


var EYE={
AT:[25,50,75],
LABELS:['NEW','SETTLING','SET','IN THE ZONE'],
TIMING:[0.92,1.0,1.10,1.20],
POWER:[1,1,1.03,1.06],
EDGE:[1.10,1,0.85,0.70],
LOFT_RISK:[0.06,0.02,0,0],




GAIN:{survive:3,run:1,good:5,perfect:8,rotate:2,wellLeft:5,wellLeftTo:100},
LOSS:{beaten:8,edged:8,mistimed:4},
GROUND:1.25,
GROWTH:[0.8,1.3],
NERVE:0.025
};
var RHYTHM={STEP:0.1,MAX:2,MILESTONES:[2,4,6,8,10]};
var CALLOUTS={threads_gap:true,sweetly_placed:true,hard_running:true};
function newCallouts(){return{threads_gap:0,sweetly_placed:0,hard_running:0};}
function clamp(v,a,b){return v<a?a:v>b?b:v;}

function eyeLevel(value){
var v=typeof value==='number'&&isFinite(value)?value:0;
return v>=EYE.AT[2]?3:v>=EYE.AT[1]?2:v>=EYE.AT[0]?1:0;
}

function eyeFrom(value){
var v=clamp(typeof value==='number'&&isFinite(value)?value:0,0,100),lv=eyeLevel(v);
return{value:Math.round(v*10)/10,level:lv,label:EYE.LABELS[lv],timingMul:EYE.TIMING[lv],powerMul:EYE.POWER[lv],
edgeMul:EYE.EDGE[lv],loftRisk:EYE.LOFT_RISK[lv]};
}

function eyeOf(bat){
if(!bat.eye||typeof bat.eye.value!=='number'|| !isFinite(bat.eye.value))bat.eye={value:0,level:0};
return bat.eye;
}

function eyeInfo(state,batterIdx){
var b=state&&state.batters?state.batters[typeof batterIdx==='number'?batterIdx:state.strikerIdx]:null;
return eyeFrom(b&&b.eye?b.eye.value:0);
}


function eyeGrowth(state,bat){
var g=eyeGrowthBase(state,bat)*formatEye(state,'growth',1);



if(bat&&bat.player&&bat.player.isPlayer)g*=formatEye(state,'player',1);
return g;
}
function eyeGrowthBase(state,bat){
var G=EYE.GROWTH,r=bat&&bat.player&&bat.player.ratings;
if(r&&typeof r.temperament==='number'&&isFinite(r.temperament))return G[0]+(G[1]-G[0])*clamp(r.temperament,0,99)/99;
var m=state&&state.mods;
if(m&&typeof m.eyeGrowth==='number'&&m.eyeGrowth>0)return clamp(m.eyeGrowth,G[0],G[1]);
if(m&&m.ranks&&typeof m.ranks.nerve==='number')return clamp(1+EYE.NERVE*m.ranks.nerve,1,G[1]);
return 1;
}


function formatEye(state,key,d){
var F=state&&state.format&&C.FORMATS?C.FORMATS[state.format]:null,v=F&&F.eye?F.eye[key]:undefined;
return v===undefined||v===null?d:v;
}

function contactKindFor(contact){
if(!contact|| !contact.timing|| !contact.timing.grade||contact.timing.grade==='leave')return'leave';
if(contact.anim==='duck')return'duck';
if(contact.edge&&contact.edge!=='none')return'edged';
if(!contact.connected)return'beaten';
var g=contact.timing.grade;
return contact.eyeMistime||g==='ok'||g==='edge'?'mistimed':'clean';
}

function kindOf(br){
if(typeof br.contactKind==='string')return br.contactKind;
var g=br.timingGrade;
if(!g||g==='leave'||g==='none')return'leave';
if(g==='miss')return'beaten';
return g==='ok'||g==='edge'?'mistimed':'clean';
}

function eyeDelta(br,growth){
br=br||{};
var G=EYE.GAIN,L=EYE.LOSS,kind=kindOf(br);
var runs=br.extrasType==='wide'?0:Math.max(0,br.runs|0);
var gain=G.survive+runs*G.run;
if(kind==='clean')gain+=br.timingGrade==='perfect'?G.perfect:br.timingGrade==='good'?G.good:0;
if(runs%2===1)gain+=G.rotate;
if(kind==='leave'&&br.wellLeft&&br.mine&&G.wellLeft>0)gain+=G.wellLeft;
var played=kind!=='leave'&&kind!=='duck';
gain*=(played&& !br.lofted?EYE.GROUND:1)*(typeof growth==='number'&&growth>0?growth:1);
var loss=kind==='beaten'?L.beaten:kind==='edged'?L.edged:kind==='mistimed'?L.mistimed:0;
return gain-loss;
}

function calloutFor(br){
if(!br||br.dismissal||br.extrasType==='wide')return null;
var kind=kindOf(br),runs=Math.max(0,br.runs|0);
if(br.boundary===4&& !br.lofted&&kind!=='edged')return'threads_gap';
if(br.boundary)return null;
if(runs===3)return'hard_running';
if(runs===2&& !br.lofted&&kind==='clean'&&(br.timingGrade==='good'||br.timingGrade==='perfect'))return'sweetly_placed';
return null;
}

function addUnits(u,runs,boundary,ex){
u.runs=Math.round((u.runs+runs*ex)*100)/100;
if(boundary===4)u.fours=Math.round((u.fours+ex)*100)/100;
if(boundary===6)u.sixes=Math.round((u.sixes+ex)*100)/100;
}




var WIDE_OK={noball:['run_out','obstructing','hit_twice'],wide:['run_out','stumped','hit_wicket','obstructing']};

var NOT_BOWLERS={obstructing:1,timed_out:1,hit_twice:1};
function applyBall(state,br){
var events=[],detail={};
if(!state||state.status!=='in_progress')return{events:events,detail:detail};
br=br||{};
var runs=Math.max(0,br.runs|0);
var extrasType=br.extrasType==='wide'||br.extrasType==='noball'?br.extrasType:null;
var extras=br.extras!==undefined&&br.extras!==null?Math.max(0,br.extras|0):(extrasType?1:0);
if(extrasType&&extras<1)extras=1;
var legal=br.legal!==undefined?(!!br.legal&& !extrasType): !extrasType;
if(extrasType==='wide')runs=0;
var boundary=br.boundary===4||br.boundary===6?br.boundary:null;
var nets=state.mode==='nets';

var byes= !extrasType&&br.byes>0?Math.max(0,br.byes|0):0;
var byeKey=byes?(br.byesType==='bye'?'byes':'legbyes'):null;


var pen=br.penalty>0?Math.max(0,br.penalty|0):0;

var wasFreeHit=state.freeHit;
var bat=striker(state);
var bowler=currentBowler(state);
var dismissal=br.dismissal&&br.dismissal.how?br.dismissal:null;

var outBat=dismissal&&dismissal.how==='run_out'&&dismissal.nonStriker&& !nets?nonStriker(state)||bat:bat;


var protectedOut=dismissal&&((wasFreeHit||extrasType==='noball')?WIDE_OK.noball.indexOf(dismissal.how)<0
:extrasType==='wide'?WIDE_OK.wide.indexOf(dismissal.how)<0:false);
var effectiveOut=dismissal&& !protectedOut;
var ballIdx=state.balls;
var fireWas= !!(state.fire&&state.fire.active);
var faceIdx=state.strikerIdx;


var total=runs+extras+byes;
state.runs+=total;
state.extras+=extras+byes;
if(byes)state.extrasDetail[byeKey]=(state.extrasDetail[byeKey]||0)+byes;
state.deliveries++;
state.overRuns+=total;

state.overBowlerRuns=(typeof state.overBowlerRuns==='number'?state.overBowlerRuns:state.overRuns-total)+total-byes;
state.partnership.runs+=total;
if(pen){state.runs+=pen;state.extras+=pen;state.overRuns+=pen;state.partnership.runs+=pen;state.extrasDetail.pen=(state.extrasDetail.pen|0)+pen;events.push('penalty');}
if(extrasType==='wide')state.extrasDetail.wides+=extras;
if(extrasType==='noball')state.extrasDetail.noballs+=extras;

var before=bat?bat.runs:0;
if(bat&&extrasType!=='wide'){
bat.runs+=runs;
bat.balls+=1;
if(boundary===4)bat.fours++;
if(boundary===6)bat.sixes++;
}
if(bowler){
bowler.runs+=total-byes;
if(legal)bowler.balls++;
if(extrasType==='wide')bowler.wides++;
if(extrasType==='noball')bowler.noballs++;
}
if(legal)state.partnership.balls++;


var grade=br.timingGrade;
if(grade&&grade!=='leave'&&grade!=='none'){
state.stats.shots++;
if(grade==='perfect')state.stats.perfect++;
}
if(boundary===6)state.stats.sixes++;
if(boundary===4)state.stats.fours++;
if(legal&&total===0&& !effectiveOut)state.stats.dots++;




var ovNo=Math.floor(ballIdx/6);
if(bat&&extrasType!=='wide'&&runs>0){
if(!state.ovB||state.ovB[0]!==ovNo)state.ovB=[ovNo,{}];
var ovR=state.ovB[1][faceIdx]=(state.ovB[1][faceIdx]|0)+runs;
if(ovR>(bat.ovMax|0))bat.ovMax=ovR;
}
if(bat&&boundary===6&&br.sixM>(bat.sixM|0))bat.sixM=Math.round(br.sixM);
if(bowler){
if((state.overBowlerRuns|0)>(bowler.ovMax|0))bowler.ovMax=state.overBowlerRuns|0;
if(br.kmh>(bowler.kmh|0))bowler.kmh=Math.round(br.kmh);
}

state.thisOver.push(chipFor(br,effectiveOut));


var faced=extrasType!=='wide';
var live=state.live;
if(live&&faced){
var overIdx=Math.floor(ballIdx/6);
live.faced++;
live.batRuns+=runs;
if(boundary===6){
live.sixes++;live.sixStreak++;
if(live.sixStreak>live.maxSixStreak)live.maxSixStreak=live.sixStreak;
live.overSixes[overIdx]=(live.overSixes[overIdx]||0)+1;
if(br.bouncer)live.bouncerSixes++;
}else live.sixStreak=0;
if(boundary===4)live.fours++;
if(boundary)live.boundaryRuns+=boundary;
if(br.lofted)live.lofted++;
if(grade==='perfect'){
live.perfects++;live.perfectStreak++;
if(live.perfectStreak>live.maxPerfectStreak)live.maxPerfectStreak=live.perfectStreak;
live.overPerfects[overIdx]=(live.overPerfects[overIdx]||0)+1;
if(live.overPerfects[overIdx]===6)live.perfectOvers++;
}else if(grade&&grade!=='leave'&&grade!=='none')live.perfectStreak=0;
if(legal)live.overDots[overIdx]=(live.overDots[overIdx]||0)+(total===0?1:0);
if(fireWas){live.fireBatRuns+=runs;if(boundary===4)live.fireFours++;if(boundary===6)live.fireSixes++;}
}


var inningsDone=false;
if(protectedOut)events.push('free_hit_survived');
if(effectiveOut&&outBat){
state.wickets++;
if(bowler&&dismissal.how!=='run_out'&& !NOT_BOWLERS[dismissal.how])bowler.wickets++;

if(dismissal.how==='stumped'&& !dismissal.fielder&&state.bowlingTeam){
var stK=keeperPlayer(state);
if(stK){dismissal.fielder=stK.short||null;if(stK.id!==undefined&&stK.id!==null&& !dismissal.fielderId)dismissal.fielderId=stK.id;}
}
var out={how:dismissal.how,bowler:bowler?bowler.short:null,fielder:dismissal.fielder||null};
if(dismissal.fielderId)out.fielderId=dismissal.fielderId;
if(bowler&&bowler.player&&bowler.player.id!==undefined)out.bowlerId=bowler.player.id;
state.dismissals.push({batter:outBat.short,how:out.how,bowler:out.bowler,fielder:out.fielder,
ball:U.formatOvers(state.balls+(legal?1:0))});
state.fallOfWickets.push({wicket:state.wickets,runs:state.runs,batter:outBat.short,balls:state.balls+(legal?1:0)});

(state.stands||(state.stands=[])).push({runs:state.partnership.runs,balls:state.partnership.balls,ai:state.strikerIdx,bi:state.nonStrikerIdx,
ar:state.batters[state.strikerIdx]?state.batters[state.strikerIdx].runs:0,
br:state.batters[state.nonStrikerIdx]?state.batters[state.nonStrikerIdx].runs:0});
state.partnership={runs:0,balls:0};
events.push('wicket');
if(!nets){
outBat.out=out;
var surv=outBat===bat?state.nonStrikerIdx:state.strikerIdx;
if(state.wickets>=state.wicketsLimit||state.nextBatIdx>=state.batters.length){
inningsDone=true;
}else if(state.lastMan&&state.nextBatIdx>=state.batCap){

if(surv>=0&&state.batters[surv]&& !state.batters[surv].out&& !state.batters[surv].retired){
state.strikerIdx=surv;state.nonStrikerIdx= -1;
events.push('last_man');
detail.last_man={batterIdx:surv};
}else inningsDone=true;
}else{
if(outBat===bat)state.strikerIdx=state.nextBatIdx++;
else state.nonStrikerIdx=state.nextBatIdx++;
events.push('new_batter');
}
}
}


if(bat&&legal){
var eye=eyeOf(bat),lv0=eye.level,batOut= !!(effectiveOut&&outBat===bat);
var eg=eyeGrowth(state,bat),edl=eyeDelta(br,eg);

if(br.wellLeft&&br.mine&&EYE.GAIN.wellLeft>0&&EYE.GAIN.wellLeftTo<100){
var ebase=edl-EYE.GAIN.wellLeft*eg;
edl=Math.max(ebase,Math.min(edl,EYE.GAIN.wellLeftTo-eye.value));
}
eye.value=batOut?0:Math.round(clamp(eye.value+edl,0,100)*10)/10;
eye.level=eyeLevel(eye.value);
if(live){
if(eye.level===3&&lv0<3)live.zones=(live.zones||0)+1;
if(eye.level>(live.maxEye||0))live.maxEye=eye.level;
}
if(eye.level!==lv0&&(!batOut||nets)){
events.push('eye_level');
detail.eye_level={batterIdx:faceIdx,level:eye.level,label:EYE.LABELS[eye.level],value:eye.value,up:eye.level>lv0};
}
}
if(effectiveOut&&outBat&&outBat!==bat){var eo=eyeOf(outBat);eo.value=0;eo.level=0;}


var rh=state.rhythm||(state.rhythm={streak:0,mult:1,best:0});
var rhythmMult=1;

if(effectiveOut||(legal&& !extrasType&&runs===0&& !byes&&formatEye(state,'rhythmDots',true)!==false)){
if(rh.streak>=2){events.push('rhythm_break');detail.rhythm_break={streak:rh.streak};}
rh.streak=0;rh.mult=1;
}else if(extrasType||runs===0){
rhythmMult=rh.mult;
}else{
rh.streak++;
rh.mult=Math.min(RHYTHM.MAX,Math.round((1+RHYTHM.STEP*rh.streak)*100)/100);
rhythmMult=rh.mult;
if(rh.streak>rh.best)rh.best=rh.streak;
if(RHYTHM.MILESTONES.indexOf(rh.streak)>=0){events.push('rhythm');detail.rhythm={streak:rh.streak,mult:rh.mult};}
}


var callout=br.callout!==undefined?(br.callout&&Object.prototype.hasOwnProperty.call(CALLOUTS,br.callout)?br.callout:null):calloutFor(br);
if(effectiveOut||extrasType==='wide')callout=null;
if(callout){
events.push('callout');
detail.callout={kind:callout,runs:runs};
if(bat){var gd=bat.ground||(bat.ground=newCallouts());gd[callout]=(gd[callout]||0)+1;}
}
if(bat&&faced&&runs%2===1&& !boundary)bat.rotations=(bat.rotations|0)+1;
if(live&&faced){
if(!live.callouts)live.callouts=newCallouts();
if(callout)live.callouts[callout]++;
if(callout==='threads_gap')live.groundFours=(live.groundFours||0)+1;
if(!boundary)live.groundRuns=(live.groundRuns||0)+runs;
if(legal){
if(runs%2===1&& !effectiveOut){
live.rotateStreak=(live.rotateStreak||0)+1;
if(live.rotateStreak>(live.maxRotateStreak||0))live.maxRotateStreak=live.rotateStreak;
}else live.rotateStreak=0;
}
live.bestRhythm=rh.best;
if(rhythmMult>1&&runs>0){
var ex=rhythmMult-1;
addUnits(live.rhythmUnits||(live.rhythmUnits={runs:0,fours:0,sixes:0}),runs,boundary,ex);
}
}


if(bat&&extrasType!=='wide'){
if(before<50&&bat.runs>=50&&bat.runs<100)events.push('fifty');
if(before<100&&bat.runs>=100)events.push('hundred');
}


var swap= !nets&& !effectiveOut&&((runs+byes)%2===1)&& !boundary;
var overDone=false,bpo=bpoOf(state),endsSwap=false;
if(legal){
state.balls++;
if(state.balls%bpo===0)overDone=true;
if(isHundred(state)&&state.balls%10===0)endsSwap=true;
}
if(overDone&& !nets){
if(!isHundred(state)||endsSwap)swap= !swap;
}

if(effectiveOut&&overDone&& !nets)swap=(!isHundred(state)||endsSwap);
if(effectiveOut&& !overDone)swap=false;



if(extrasType==='noball'&&state.format!=='TEST'){state.freeHit=true;events.push('free_hit_next');}
else if(extrasType==='wide'&&wasFreeHit)state.freeHit=true;
else state.freeHit=false;



var fire=state.fire;
if(fire&&fire.enabled&&faced){
if(boundary)fire.streak++;else fire.streak=0;
if(grade==='perfect')fire.perfectStreak++;
else if(grade&&grade!=='leave'&&grade!=='none')fire.perfectStreak=0;
if(fireWas){
fire.spellRuns+=runs;
if(legal){fire.spellBalls++;fire.ballsLeft--;}
if(effectiveOut||(legal&&total===0)||fire.ballsLeft<=0){
endFireSpell(fire);
events.push('fire_out');
}else if(fire.streak>=FIRE.BOUNDARIES){
fire.ballsLeft=FIRE.BALLS;fire.streak=0;fire.perfectStreak=0;
events.push('fire_extended');
}
}else if(fire.streak>=FIRE.BOUNDARIES||fire.perfectStreak>=FIRE.PERFECTS){
fire.active=true;fire.ballsLeft=FIRE.BALLS;fire.spells++;fire.spellBalls=0;fire.spellRuns=0;
fire.streak=0;fire.perfectStreak=0;
events.push('on_fire');
}else if(boundary&&fire.streak===FIRE.HEAT_AT)events.push('heating_up');
}


var targetHit=state.target!==null&&state.target!==undefined&&state.runs>=state.target;
if(state.goal){
if(targetHit&&state.runs-total<state.target)events.push('target_reached');
if(goalMet(state)){events.push('goal_reached');inningsDone=true;}
}else if(targetHit){
events.push('target_reached');
inningsDone=true;
}
if(!inningsDone&&isFinite(state.oversLimit)&&state.balls>=totalBallsOf(state))inningsDone=true;

if(state.nonStrikerIdx<0)swap=false;
if(swap&& !inningsDone){
var s=state.strikerIdx;state.strikerIdx=state.nonStrikerIdx;state.nonStrikerIdx=s;
events.push('strike_change');
}


if(state.retireAt&& !inningsDone&&state.nonStrikerIdx>=0){
var cap=state.lastMan?state.batCap:state.batters.length;
[state.strikerIdx,state.nonStrikerIdx].forEach(function(ri,slot){
var rb=state.batters[ri];
if(!rb||rb.out||rb.retired||rb.runs<state.retireAt||state.nextBatIdx>=cap||state.nextBatIdx>=state.batters.length)return;
rb.retired=true;
if(isFinite(state.wicketsLimit))state.wicketsLimit=Math.max(state.wickets+1,state.wicketsLimit-1);
var inIdx=state.nextBatIdx++;
if(slot===0)state.strikerIdx=inIdx;else state.nonStrikerIdx=inIdx;
(state.retirements||(state.retirements=[])).push({batter:rb.short,runs:rb.runs,balls:rb.balls,at:state.balls});
events.push('retired');
if(events.indexOf('new_batter')<0)events.push('new_batter');
detail.retired={batterIdx:ri,inIdx:inIdx,runs:rb.runs,balls:rb.balls,slot:slot===0?'striker':'nonStriker'};
});
}

if(overDone){
var b=currentBowler(state);
if(b){
b.partial=false;
b.oversBowled++;
if(!(state.overBowlerRuns|0))b.maidens++;
}
state.overs.push(state.thisOver);
(state.overLog||(state.overLog=[])).push([state.runs,state.wickets]);
state.thisOver=[];
state.overRuns=0;
state.overBowlerRuns=0;
events.push('over_complete');
if(!inningsDone){
state.lastBowlerIdx=state.bowlerIdx;
var next=pickBowler(state);
state.bowlerIdx=next;
if(next>=0)state.bowlers[next].partial=true;
events.push('new_bowler');
}
}

if(inningsDone)endInnings(state,events);

state.lastBall={result:br,runs:runs,extras:extras,extrasType:extrasType,boundary:boundary,
out: !!effectiveOut,protectedOut: !!protectedOut,events:events.slice(),pen:pen,
onFire:fireWas,lofted: !!br.lofted,legal:legal,byes:byes,
batter:bat?bat.short:null,bowler:bowler?bowler.short:null,bowlerType:bowler?bowler.type:null,
rhythmMult:rhythmMult,callout:callout,contactKind:kindOf(br),detail:detail};
return{events:events,detail:detail};
}






function ballResultFor(delivery,contact,play,fielderName){
var br={runs:0,extras:0,extrasType:null,legal:true,boundary:null,dismissal:null,
timingGrade:contact&&contact.timing?contact.timing.grade:null,

lofted: !!(contact&&contact.lofted&&contact.shot&&contact.anim!=='duck'),
bouncer: !!(contact&&contact.bouncer),
length:delivery&&delivery.length?delivery.length:null,
shot:contact&&contact.shot?contact.shot:null};
if(br.timingGrade==='leave')br.timingGrade=null;
var mo=contact?contact.missOutcome:null;
if(contact&& !contact.connected){
if(mo==='bowled'||mo==='lbw'||mo==='played_on')br.dismissal={how:mo,fielder:null};

else if(mo==='stumped'){
br.dismissal={how:'stumped',fielder:fielderName||null};

if(contact.wide&& !(delivery&&delivery.isNoBall)){br.extrasType='wide';br.extras=1;br.legal=false;}
}
else if(mo==='wide'&& !(delivery&&delivery.isNoBall)){br.extrasType='wide';br.extras=1;br.legal=false;}
}else if(play){
if(play.result==='six'){br.runs=6;br.boundary=6;}
else if(play.result==='four'){br.runs=4;br.boundary=4;}
else if(play.result==='caught'){
br.runs=play.runs||0;
br.dismissal={how:play.how||'caught',fielder:fielderName||(play.catchBy?play.catchBy.label:null)};
}else{
br.runs=play.runs||0;

if(play.runOut)br.dismissal={how:'run_out',fielder:play.runOut.fielder||(play.chaser&&play.fielderLabel)||null,nonStriker: !!play.runOut.nonStriker};
}


if(br.boundary){
var Rs=TC.Physics&&typeof TC.Physics.rules==='function'?TC.Physics.rules():null;
if(Rs&&Rs.scorer>0){br.runs=br.boundary*2;br.scorer=true;}
}
}
if(delivery&&delivery.isNoBall){br.extrasType='noball';br.extras=1;br.legal=false;}
if(delivery&&delivery.speed>0)br.kmh=Math.round(delivery.speed*3.6);

br.contactKind=contactKindFor(contact);

if(br.contactKind==='leave'&&contact&&contact.missOutcome==='beaten'&& !br.dismissal&&br.legal&&
delivery&&delivery.lineX>0)br.wellLeft=true;
br.callout=calloutFor(br);
return br;
}





function overBests(state){
var out={over:null,dear:null,fast:null,six:null};
if(!state)return out;
var who=function(x){var pl=x.player||x;return{name:pl.name||x.name||'',short:pl.short||x.short||'',id:pl.id!==undefined?pl.id:null};};
var best=function(k,list,f,key){
(list||[]).forEach(function(x){var v=x?x[f]|0:0;if(v>0&&(!out[k]||v>out[k][key])){out[k]=who(x);out[k][key]=v;}});
};
best('over',state.batters,'ovMax','runs');
best('six',state.batters,'sixM','m');
best('dear',state.bowlers,'ovMax','runs');
best('fast',state.bowlers,'kmh','kmh');
return out;
}


function keeperPlayer(state){
var team=state.bowlingTeam,players=team.players||[];
if(typeof team.keeper==='number'&&players[team.keeper])return players[team.keeper];
if(TC.Data&&TC.Data.keeperOf){
try{var k=TC.Data.keeperOf(team);if(k)return k;}catch(e){}
}
for(var i=players.length-1;i>=0;i--)if(!players[i].bowl)return players[i];
return players[players.length-1]||null;
}





function fieldingPlayers(state){
var bw=currentBowler(state),kp=keeperPlayer(state);
var bwp=bw?bw.player:null;
return(state.bowlingTeam.players||[]).filter(function(p){return p!==bwp&&p!==kp;}).slice(0,9);
}


function fielderNameFor(state,who){
if(!who)return null;
var idx=typeof who==='number'?who:who.index;
if(idx=== -2){var b=currentBowler(state);return b?b.short:null;}
if(idx=== -1){var k=keeperPlayer(state);return k?k.short:null;}
var p=fieldingPlayers(state)[idx];
return p?p.short:(who.label||null);
}

function finish(state){
if(state.status!=='in_progress')return{events:[]};
var events=[];
endInnings(state,events);
return{events:events};
}



function pressure(state){
if(!state||state.status!=='in_progress'||state.mode==='nets')return false;
if(state.final)return true;
var chasing=(state.target!==null&&state.target!==undefined)|| !!state.goal;
return chasing&&isFinite(state.oversLimit)&&totalBallsOf(state)-state.balls<=bpoOf(state);
}

function windowCtx(state){
return{pressure:pressure(state),onFire: !!(state&&state.fire&&state.fire.active),eye:eyeInfo(state)};
}

function deliveryOpts(state){
if(!state)return undefined;
var o=null;
if(state.speedScale&&state.speedScale!==1)o={speedScale:state.speedScale};
if(state.bowlerBias){
var bw=currentBowler(state);
if(!state.rival||(bw&&bw.player===state.rival)){o=o||{};o.bias=state.bowlerBias;}
}

var cn=conditionsNow(state);
if(cn){o=o||{};o.conditions=cn;}

var wk=state.umpHabit&&TC.Rare?TC.Rare.wideK(state.umpHabit):1,PT=TC.Physics&&TC.Physics.TUNING;
if(wk!==1&&PT&&typeof PT.wideRate==='number'){o=o||{};o.wideRate=Math.round(PT.wideRate*wk*10000)/10000;}
return o||undefined;
}


function focusFor(cfg){
cfg=cfg||{};
var m=cfg.mods&&cfg.mods.focus;
if(m&&typeof m.charges==='number'&&m.charges>=0&&typeof m.scale==='number'&&m.scale>0&&m.scale<=1){
return{charges:m.charges,scale:m.scale};
}
var F=C.FOCUS||{};
var f=cfg.mode==='nets'?F.nets:(F[cfg.difficultyId]||F.normal);
return f?{charges:f.charges,scale:f.scale}:{charges:0,scale:1};
}

function useFocus(state){
var f=state&&state.focus;
if(!f)return{ok:false,reason:'none'};
if(state.status!=='in_progress')return{ok:false,reason:'over'};
if(!(f.charges>0))return{ok:false,reason:'none'};
if(isFinite(f.charges))f.charges--;
f.used++;
return{ok:true,charges:f.charges,scale:f.scale};
}

function liveStats(state){
var l=state.live||{},lastIdx=state.balls>0?Math.floor((state.balls-1)/6): -1;
var od=l.overDots||[];
return{
runs:state.runs,wickets:state.wickets,balls:state.balls,ballsRemaining:ballsLeft(state),
batRuns:l.batRuns||0,perfects:l.perfects||0,maxPerfectStreak:l.maxPerfectStreak||0,
sixes:state.stats.sixes,fours:state.stats.fours,boundaryRuns:l.boundaryRuns||0,
lofted:l.lofted||0,dotsLastOver:lastIdx>=0?(od[lastIdx]||0):null,lastOverIdx:lastIdx,
dotsThisOver:od[Math.floor(state.balls/6)]||0,
maxSixStreak:l.maxSixStreak||0,bouncerSixes:l.bouncerSixes||0,perfectOvers:l.perfectOvers||0,
sixesInOverMax:(l.overSixes||[]).reduce(function(m,v){return v>m?v:m;},0),
fireBatRuns:l.fireBatRuns||0,fireFours:l.fireFours||0,fireSixes:l.fireSixes||0,
fireSpells:state.fire?state.fire.spells:0,longestFire:state.fire?Math.max(state.fire.longestSpell,state.fire.active?state.fire.spellBalls:0):0,
faced:l.faced||0,status:state.status,target:state.target,goal:state.goal,
groundRuns:l.groundRuns||0,maxRotateStreak:l.maxRotateStreak||0,groundFours:l.groundFours||0,
maxEye:l.maxEye||0,zones:l.zones||0,bestRhythm:l.bestRhythm||0,
callouts:{threads_gap:(l.callouts&&l.callouts.threads_gap)||0,sweetly_placed:(l.callouts&&l.callouts.sweetly_placed)||0,
hard_running:(l.callouts&&l.callouts.hard_running)||0},
rhythmUnits:unitsCopy(l.rhythmUnits)
};
}
function unitsCopy(u){return{runs:(u&&u.runs)||0,fours:(u&&u.fours)||0,sixes:(u&&u.sixes)||0};}


function hud(state){
var st=striker(state),ns=nonStriker(state),bw=currentBowler(state);
var bl=ballsLeft(state),rn=runsNeeded(state);
var model={
mode:state.mode,
teamCode:abbrOf(state.battingTeam),
runs:state.runs,
wickets:state.wickets,
target:state.target,
runsNeeded:rn,
ballsLeft:bl,
oversText:U.formatOvers(state.balls),
oversLimit:isFinite(state.oversLimit)?state.oversLimit:null,
crr:round1(U.runRate(state.runs,state.balls)),
rrr:(rn!==null&&bl)?round1(rn*6/bl):null,
striker:st?{name:st.short,runs:st.runs,balls:st.balls}:null,
nonStriker:ns?{name:ns.short,runs:ns.runs,balls:ns.balls}:null,
lastMan:state.lastMan&&state.nonStrikerIdx<0&&state.status==='in_progress'?true:undefined,
bowler:bw?{name:bw.short,type:bw.type,figures:bw.wickets+'-'+bw.runs,overs:U.formatOvers(bw.balls)}:null,
thisOver:state.thisOver.slice(),
freeHit:state.freeHit,

wicketsLimit:isFinite(state.wicketsLimit)?state.wicketsLimit:null,
bowlingTeamCode:abbrOf(state.bowlingTeam),
status:state.status,

fire:state.fire?{streak:state.fire.streak,active:state.fire.active,ballsLeft:state.fire.ballsLeft,
perfectStreak:state.fire.perfectStreak,heatingUp: !state.fire.active&&state.fire.streak>=FIRE.HEAT_AT}:null,
goal:state.goal?{sixes:state.goal.sixes,sixesHit:state.stats.sixes,sixesNeeded:Math.max(0,state.goal.sixes-state.stats.sixes)}:null,
pressure:pressure(state),
focus:state.focus?{charges:state.focus.charges,max:state.focus.max,scale:state.focus.scale,used:state.focus.used,
available:state.status==='in_progress'&&state.focus.charges>0}:null,

eye:(function(){var e=eyeInfo(state);return{value:e.value,level:e.level,label:e.label};})(),
rhythm:{streak:state.rhythm?state.rhythm.streak:0,mult:state.rhythm?state.rhythm.mult:1},

format:state.format||null,
test:state.test?U.shallowMerge({},state.test):null,


powerplay:(function(){var p=powerplayNow(state);return p?{id:p.id,label:p.label,maxOut:p.maxOut,overs:p.overs,ballsLeft:p.ballsLeft,powerplay:p.powerplay}:null;})(),
conditions:(function(){var c=conditionsNow(state);return c?{sky:c.sky,label:c.label,temp:c.temp,dew:c.dew,chips:c.chips}:null;})(),
reviews:(function(){var d=drsOf(state);return d&&d.on?{batting:d.batting.left,fielding:d.fielding.left,max:d.max}:null;})()
};
if(state.mode==='nets'){
model.nets={
balls:state.balls,
runs:state.runs,
sr:state.balls>0?round1(state.runs*100/state.balls):0,
perfectPct:state.stats.shots>0?Math.round(state.stats.perfect*100/state.stats.shots):0,
dismissals:state.wickets
};
}
return model;
}


function dismissalText(out){
if(!out)return'not out';
var b=out.bowler||'?';
switch(out.how){
case'bowled':return'b '+b;
case'lbw':return'lbw b '+b;

case'caught_behind':return'c '+(out.fielder?'\u2020'+out.fielder:'KEEPER')+' b '+b;
case'caught':return out.fielder&&out.fielder===b?'c & b '+b:'c '+(out.fielder?(out.wk?'\u2020':'')+out.fielder:'SUB')+' b '+b;
case'played_on':return'b '+b+' (played on)';
case'run_out':return'run out'+(out.fielder?' ('+out.fielder+')':'');
case'stumped':return'st '+(out.fielder?'\u2020'+out.fielder:'KEEPER')+' b '+b;
case'hit_wicket':return'hit wicket b '+b;

case'obstructing':return'obstructing the field';
case'timed_out':return'timed out';
case'hit_twice':return'hit the ball twice';
default:return out.how+' b '+b;
}
}
function plural(n,word){return n+' '+word+(n===1?'':'S');}

function nWord(n,one,many){return n+' '+(n===1?one:many||one+'s');}

function summary(state){
var bat=state.battingTeam,bowl=state.bowlingTeam;
var batName=String(bat.short||bat.name||bat.id).toUpperCase();
var bowlName=String(bowl.short||bowl.name||bowl.id).toUpperCase();
var headline;
var wicketsLeft=isFinite(state.wicketsLimit)?state.wicketsLimit-state.wickets:null;
var bl=ballsLeft(state);
var sixesShort=state.goal?Math.max(0,state.goal.sixes-state.stats.sixes):0;
var runsShort=state.target!==null&&state.target!==undefined?Math.max(0,state.target-state.runs):0;
if(state.status==='won')headline=batName+' WIN BY '+plural(wicketsLeft,'WICKET');
else if(state.status==='lost'&&state.goal){
headline=bowlName+' WIN'+(sixesShort?' · '+sixesShort+(sixesShort===1?' SIX':' SIXES')+' SHORT':
runsShort?' · '+plural(runsShort,'RUN')+' SHORT':'');
}
else if(state.status==='lost')headline=bowlName+' WIN BY '+plural(state.target-1-state.runs,'RUN');
else if(state.status==='tied')headline='MATCH TIED';
else if(state.mode==='nets')headline='NETS SESSION';
else{var ch=chase(state);headline=ch?(ch.kind==='reached'?ch.text:batName+' '+ch.text):batName+' '+state.runs+'/'+state.wickets;}

var score=state.wickets+'';
var lines=[];
if(state.mode==='nets'){
lines.push(nWord(state.runs,'run')+' off '+nWord(state.balls,'ball')+' (SR '+U.fmt1(state.balls?state.runs*100/state.balls:0)+')');
lines.push(nWord(state.stats.sixes,'six','sixes')+', '+nWord(state.stats.fours,'four')+', '+nWord(state.wickets,'dismissal'));
}else{
lines.push(titleCase(bat.short||bat.name)+' '+state.runs+'/'+score+' ('+U.formatOvers(state.balls)+' ov)'+
(state.target?' chasing '+state.target:'')+(state.goal?' · '+state.stats.sixes+'/'+state.goal.sixes+' sixes':''));



if(state.status==='won'&&bl)lines.push('Won with '+bl+' ball'+(bl===1?'':'s')+' to spare');
else if(state.status==='lost'&& !state.goal&&state.wickets>=state.wicketsLimit)lines.push('All out');
}
var top=null;
state.batters.forEach(function(b){if(b.balls>0&&(!top||b.runs>top.runs))top=b;});
if(top)lines.push('Top score: '+top.short+' '+top.runs+(top.out?'':'*')+' ('+top.balls+')');
var bestB=null;
state.bowlers.forEach(function(b){
if(b.balls===0&&b.runs===0)return;
if(!bestB||b.wickets>bestB.wickets||(b.wickets===bestB.wickets&&b.runs<bestB.runs))bestB=b;
});



var nBowled=0;
state.bowlers.forEach(function(b){if(b.balls>0)nBowled++;});
if(bestB&& !bestB.wickets){
state.bowlers.forEach(function(b){
if(b.balls>0&&b.runs*bestB.balls<bestB.runs*b.balls)bestB=b;
});
}
if(bestB)lines.push((bestB.wickets?'Best bowling: ':nBowled>1?'Tightest bowling: ':'Bowling: ')+bestB.short+' '+bestB.wickets+'-'+bestB.runs+' ('+U.formatOvers(bestB.balls)+')');
var sh=state.stats.shots;
lines.push('Sixes '+state.stats.sixes+' · Fours '+state.stats.fours+' · Perfect '+
(sh?Math.round(state.stats.perfect*100/sh):0)+'%');
if(state.extras)lines.push('Extras '+state.extras+' (wd '+state.extrasDetail.wides+', nb '+state.extrasDetail.noballs+(state.extrasDetail.pen?', pen '+state.extrasDetail.pen:'')+')');

var card=[];
state.batters.forEach(function(b,i){
var batted=b.balls>0||b.out||i===state.strikerIdx||i===state.nonStrikerIdx;
if(!batted)return;
card.push({name:b.name,short:b.short,runs:b.runs,balls:b.balls,fours:b.fours,sixes:b.sixes,
sr:b.balls?round1(b.runs*100/b.balls):0,how:b.retired&& !b.out?'retired not out':dismissalText(b.out),notOut: !b.out,
onStrike:i===state.strikerIdx&&state.status==='in_progress'});
});
var bowling=[];
state.bowlers.forEach(function(b){
if(b.balls===0&&b.runs===0)return;
bowling.push({name:b.name,short:b.short,type:b.type,overs:U.formatOvers(b.balls),maidens:b.maidens,
runs:b.runs,wickets:b.wickets,econ:b.balls?round1(b.runs*6/b.balls):0,
figures:b.wickets+'-'+b.runs});
});
return{
headline:headline,lines:lines,card:card,bowling:bowling,
status:state.status,mode:state.mode,runs:state.runs,wickets:state.wickets,target:state.target,
oversText:U.formatOvers(state.balls),battingTeam:bat.id,bowlingTeam:bowl.id,
battingName:bat.short||bat.name,bowlingName:bowl.short||bowl.name,
margin:state.status==='won'?{wickets:wicketsLeft,balls:bl}:
state.status==='lost'&&state.goal?{runs:runsShort,sixes:sixesShort}:
state.status==='lost'?{runs:state.target-1-state.runs}:null
};
}






function declare(state){
if(!state||state.status!=='in_progress'||state.format!=='TEST')return null;
var events=[];
if(state.fire&&state.fire.active)endFireSpell(state.fire);
state.declared=true;
state.status='complete';
if(state.bowlerIdx>=0&&state.bowlers[state.bowlerIdx])state.bowlers[state.bowlerIdx].partial=false;
if(state.test)state.test.declared=true;
events.push('declaration');
events.push('innings_over');
return{events:events};
}






var DRS={
reviews:{T20:1,T10:1,HUNDRED:1,ODI:2,TEST:2,quick:1},
topUp:{TEST:80},
umpire:{
lbwOut:[0.05,0.24],
closeM:0.05,
lbwNotOut:0.2,
far:0.1,
appealNear:0.16,

edge:{thin:0.14,thick:0.03,glove:0.12,bat_pad:0.16,outside:0.07,inside:0.1,played_on:0,top:0,leading:0},


ghost:{near:0.045,noise:0.45,appeal:0.6,p:0.3}
},

ai:{fielding:0.58,batting:0.45,lastReview:0.12,death: -0.12,set: -0.08,tail:0.1,sigmaF:0.035,sigmaB:0.045,
knowsEdge:0.9,ucSeen:0.015}
};
function fmtKey(f){var k=f?String(f).toUpperCase():'';return k==='T20'||k==='T10'||k==='HUNDRED'||k==='ODI'||k==='TEST'?k:null;}

function reviewsFor(state){
if(!state||state.drsOff||state.mode==='nets')return 0;
if(state.so)return 1;
var k=fmtKey(state.format);
return k?DRS.reviews[k]:DRS.reviews.quick;
}














var CAMS={never:{school:1,club:1,academy:1},always:{u19:1,international:1,national:1,franchise:1},
smallGround:{school:1,club:1,village:1}};

function groundMeta(g){
if(!g)return null;
if(typeof g==='object')return g;
var V=TC.Stadium&&TC.Stadium.VENUES,i;
if(V&&V.length)for(i=0;i<V.length;i++)if(V[i]&&V[i].id===g)return V[i];
return null;
}

function smallGround(g){
var m=groundMeta(g);
if(!m)return false;
if(typeof m.level==='string'&&m.level)return!!CAMS.smallGround[m.level];
return typeof m.kind==='string'&& !!CAMS.smallGround[m.kind];
}



function camerasAt(level,ground){
var lv=level?String(level):'';
if(CAMS.never[lv])return false;
if(!lv||CAMS.always[lv])return true;
return!smallGround(ground);
}


function drsOf(state){
if(!state||typeof state!=='object')return null;
var d=state.drs,n=reviewsFor(state);
if(!d||typeof d!=='object'|| !d.batting|| !d.fielding){
d=state.drs={on:n>0,max:n,batting:{left:n,used:0,won:0,kept:0},fielding:{left:n,used:0,won:0,kept:0},
topUp:false,log:[]};
}
var tu=DRS.topUp[fmtKey(state.format)];
if(tu&& !d.topUp&&state.balls>=tu*6){d.topUp=true;d.batting.left=d.max;d.fielding.left=d.max;}
return d;
}

function reviewsLeft(state,side){
var d=drsOf(state);
if(!d|| !d.on)return 0;
return side==='fielding'?d.fielding.left:d.batting.left;
}
function erf(x){
var s=x<0? -1:1,a=Math.abs(x),t=1/(1+0.3275911*a);
var y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-a*a);
return s*y;
}
function phi(z){return 0.5*(1+erf(z/Math.SQRT2));}
function gaussR(rng){var u=1-rng(),v=rng();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}


function snickoTrace(kind,rng){
var f=[],i,floor=0.06;
for(i=0;i<30;i++)f.push(Math.round((0.02+floor*rng())*100)/100);
function spike(at,amp){f[at]=Math.round(amp*100)/100;if(at>0)f[at-1]=Math.max(f[at-1],Math.round(amp*0.45*100)/100);if(at<29)f[at+1]=Math.max(f[at+1],Math.round(amp*0.6*100)/100);}
if(kind==='thick')spike(15,0.85+0.15*rng());
else if(kind==='thin')spike(15,0.3+0.2*rng());
else if(kind==='glove')spike(15,0.55+0.2*rng());
else if(kind==='bat_pad'){spike(15,0.5+0.2*rng());spike(17,0.35+0.15*rng());}
else if(kind==='edge')spike(15,0.45+0.4*rng());
else if(kind==='noise')spike(18+Math.floor(rng()*4),0.4+0.25*rng());
return f;
}

function decided(br,out,kind,fielder){
var o=U.shallowMerge({},br);
if(out){
if(!o.dismissal)o.dismissal=kind==='lbw'?{how:'lbw',fielder:null}:{how:'caught_behind',fielder:fielder||null};
else o.dismissal=U.shallowMerge({},o.dismissal);
if(kind==='lbw')o.dismissal.how='lbw';
o.runs=0;o.boundary=null;o.byes=0;delete o.byesType;
}else if(o.dismissal){
o.dismissal=null;
o.runs=0;o.boundary=null;
}
o.drs=true;
return o;
}










function appeal(state,ctx){
ctx=ctx||{};
var d=ctx.delivery,traj=ctx.traj,c=ctx.contact,br=ctx.br;
var Ph=TC.Physics;
if(!state|| !d|| !traj|| !c|| !br|| !Ph|| !Ph.trackBall)return null;
if(state.status!=='in_progress'||state.mode==='nets')return null;
if(br.extrasType==='wide'||br.extrasType==='noball'||d.isNoBall||state.freeHit)return null;
var rng=typeof ctx.rng==='function'?ctx.rng:seededRng(state.seed,9000+(state.deliveries|0));
var U2=DRS.umpire,how=br.dismissal?br.dismissal.how:null,ap=null;
var shot= !!(c.shot&&c.anim!=='duck'&&c.timing&&c.timing.grade&&c.timing.grade!=='leave');
if(how==='lbw'||(!br.dismissal&& !c.connected&&c.missOutcome==='pad_not_out')){
var padFirst= !!((br.dismissal&&br.dismissal.padFirst)||c.padFirst);
var tk=Ph.trackBall(d,traj,{impact:padFirst?traj.arrival:(traj.padHit||traj.arrival),shot:shot});
var eng=how==='lbw';
if(!eng&&tk.margin< -U2.appealNear)return null;
var close=tk.verdict==='umpires_call'?1:clamp(1-Math.abs(tk.margin)/U2.closeM,0,1);
var flip=eng?U2.lbwOut[0]+(U2.lbwOut[1]-U2.lbwOut[0])*close:U2.lbwNotOut*clamp(1+tk.margin/U2.far,0,1);


var eye=ctx.habit&&TC.Rare&&typeof TC.Rare.lbwEye==='function'?TC.Rare.lbwEye(ctx.habit):null;
if(eye)flip=clamp(flip*(eng?eye.out:eye.notOut),0,0.9);
var outF=eng? !(rng()<flip):rng()<flip;
ap={kind:'lbw',engine:eng?'out':'not_out',onField:outF?'out':'not_out',truth:tk.verdict,track:tk,snicko:null};
}else if((how==='caught'||how==='caught_behind')&&c.edge&&c.edge!=='none'){
var ek=c.edgeKind||c.edge,pe=U2.edge[ek];
if(pe===undefined)pe=0.06;
if(!(pe>0))return null;
var tk2=ek==='thin'||ek==='thick'||ek==='glove'||ek==='bat_pad'?ek:'edge';
ap={kind:'caught',engine:'out',onField:rng()<pe?'not_out':'out',truth:'out',track:null,
snicko:{spike:true,kind:tk2,trace:snickoTrace(tk2,rng),gap:0},fielder:br.dismissal.fielder||null};
}else if(!br.dismissal&& !c.connected&&shot&&(c.beaten==='outside'||(c.swingAndMiss&&d.lineX>0.05&&d.lineX<0.6))&&
(ctx.play===null||ctx.play===undefined)&&c.missOutcome==='beaten'){

var G=U2.ghost,lx=c.late&&typeof c.late.x==='number'?Math.abs(c.late.x):null;
var gap=lx!==null?clamp(lx-0.05+0.012*gaussR(rng),0.003,0.3):0.02+0.13*rng();
if(gap>=G.near||rng()>=G.appeal)return null;
var noise=rng()<G.noise,outG=noise&&rng()<G.p*(1-gap/G.near);
var kp=keeperPlayer(state);
ap={kind:'caught',engine:'not_out',onField:outG?'out':'not_out',truth:'not_out',track:null,ghost:true,
snicko:{spike:false,kind:noise?'noise':'none',trace:snickoTrace(noise?'noise':'none',rng),gap:Math.round(gap*1000)/10},
fielder:kp?kp.short:null};
}
if(!ap)return null;
var dr=drsOf(state);
ap.reviewer=ap.onField==='out'?'batting':'fielding';
ap.left=dr&&dr.on?dr[ap.reviewer].left:0;
ap.canReview= !!(dr&&dr.on&&ap.left>0);
ap.human=ctx.human==='batting'||ctx.human==='fielding'?ctx.human:null;
ap.ai=aiReview(state,ap,rng);
ap.br=ap.onField===(ap.engine)?U.shallowMerge({},br):decided(br,ap.onField==='out',ap.kind,ap.fielder);
ap.engineBr=br;
ap.phase='appeal';
ap.steps=null;
ap.result=null;
ap.ball=state.deliveries|0;
return ap;
}

function aiReview(state,ap,rng){
var A=DRS.ai,fielding=ap.reviewer==='fielding',conf;
if(ap.kind==='lbw'){


var m=ap.track.verdict==='not_out'?Math.min(ap.track.margin,-0.001):ap.track.verdict==='umpires_call'?A.ucSeen:Math.max(0,ap.track.margin);
var sd=fielding?A.sigmaF:A.sigmaB,seen=m+sd*gaussR(rng);
conf=fielding?phi(seen/sd):phi(-seen/sd);
}else if(fielding){

var k=ap.snicko&&ap.snicko.kind;
conf=ap.truth==='out'?(k==='thick'?0.95:k==='glove'?0.7:k==='bat_pad'?0.6:0.62):0.25;
conf=clamp(conf+0.1*gaussR(rng),0.02,0.98);
}else{

var knows=rng()<A.knowsEdge;
conf=ap.truth==='not_out'?(knows?0.9:0.5):(knows?0.06:0.5);
}
var bar=fielding?A.fielding:A.batting;
var left=ap.left;
var bl=ballsLeft(state),tail=false;
if(left<=1&&(bl===null||bl>36))bar+=A.lastReview;
if(bl!==null&&bl<=18)bar+=A.death;
var bat=striker(state);
if(bat&&bat.runs>=30)bar+=fielding?A.set:A.set*0.5;
if(state.batters&&state.strikerIdx>=7&& !fielding){bar+=A.tail;tail=true;}
bar=clamp(bar,0.25,0.9);
return{review: !!(ap.canReview&&conf>=bar),confidence:Math.round(conf*1000)/1000,bar:Math.round(bar*1000)/1000,tail:tail};
}






function review(state,ap){
if(!ap|| !ap.canReview||ap.result)return ap?ap.result:null;
var dr=drsOf(state),side=dr[ap.reviewer];
if(!(side.left>0))return null;
var final,uc=false;
if(ap.kind==='lbw'){
if(ap.truth==='umpires_call'){final=ap.onField;uc=true;}
else final=ap.truth;
}else final=ap.truth;
var over=final!==ap.onField,kept=over||uc;
side.used++;
if(over)side.won++;
if(kept)side.kept++;else side.left--;
var steps=reviewSteps(ap,final,uc);
var rv={by:ap.reviewer,overturned:over,umpiresCall:uc,final:final,kept:kept,left:side.left,steps:steps,
br:final===(ap.engine)?U.shallowMerge({},ap.engineBr,{drs:true}):decided(ap.engineBr,final==='out',ap.kind,ap.fielder),
text:TC.Pron?TC.Pron.fill(reviewText(ap,final,over,uc),striker(state)):reviewText(ap,final,over,uc)};

if(over&&ap.onField==='out'&&rv.br.byes){rv.br.byes=0;delete rv.br.byesType;}
dr.log.push({ball:ap.ball,kind:ap.kind,by:ap.reviewer,onField:ap.onField,final:final,overturned:over,umpiresCall:uc});
ap.result=rv;
return rv;
}
var ZONE_TXT={in_line:'IN LINE',outside_off:'OUTSIDE OFF',outside_leg:'OUTSIDE LEG',umpires_call:"UMPIRE'S CALL",
hitting:'HITTING',missing:'MISSING'};
function reviewSteps(ap,final,uc){
var s=[];
if(ap.kind==='lbw'){
var t=ap.track;



var tone=function(row,z){
if(z==='umpires_call')return'amber';
var saves=row==='pitching'?z==='outside_leg'
:row==='impact'?z==='outside_leg'||(z==='outside_off'&& !!t.impact.shot)
:z==='missing';
return saves?'green':'red';
};
s.push({id:'pitching',label:'PITCHING',verdict:t.pitch.fullToss?'FULL TOSS':ZONE_TXT[t.pitch.zone],tone:t.pitch.fullToss?'red':tone('pitching',t.pitch.zone)});
s.push({id:'impact',label:'IMPACT',verdict:ZONE_TXT[t.impact.zone],tone:tone('impact',t.impact.zone)});
s.push({id:'wickets',label:'WICKETS',verdict:ZONE_TXT[t.wickets.zone],tone:tone('wickets',t.wickets.zone)});
}else{
s.push({id:'snicko',label:'ULTRAEDGE',verdict:ap.snicko&&ap.snicko.spike?'EDGE':'NO EDGE',tone:ap.snicko&&ap.snicko.spike?'red':'green'});
}
s.push({id:'decision',label:'DECISION',verdict:(final==='out'?'OUT':'NOT OUT')+(uc?" · UMPIRE'S CALL":''),tone:final==='out'?'red':'green'});
return s;
}
function reviewText(ap,final,over,uc){
if(uc)return"Umpire's call. The decision stands"+(final==='out'?' and {he} has to go.':'. The review is kept.');
if(ap.kind==='lbw'){
var r=ap.track.reason;
if(!over)return final==='out'?'Three reds. Hitting. Off {he} goes.':'The replay agrees with the umpire. Review lost.';
return r==='pitched_outside_leg'?'Pitched outside leg. Overturned.':r==='impact_outside_off'?'Hit {him} outside the line, playing a shot. Overturned.':
r==='impact_outside_leg'?'Outside the line of leg stump. Overturned.':r==='missing'?'Missing the stumps. Overturned.':
'Three reds. The finger goes up after all.';
}
if(!over)return final==='out'?'A spike as it passes the bat. Out.':'Nothing on it. Not out.';
return final==='out'?'A spike on the edge detector. Given out.':'Flat line as it passes the bat. Overturned.';
}










function drsStep(state,ap,input){
if(!ap)return ap;
switch(ap.phase){
case'appeal':ap.phase='decision';break;
case'decision':ap.phase=ap.canReview?'offer':'done';break;
case'offer':{
var want=input&&typeof input.review==='boolean'?input.review:(ap.human===ap.reviewer?false: !!(ap.ai&&ap.ai.review));
if(want&&review(state,ap)){ap.phase='reviewing';ap.steps=ap.result.steps;ap.stepIdx= -1;}
else ap.phase='done';
break;
}
case'reviewing':ap.phase='step';ap.stepIdx=0;break;
case'step':
if(ap.stepIdx<ap.steps.length-1)ap.stepIdx++;
else ap.phase='final';
break;
case'final':ap.phase='done';break;
default:break;
}
return ap;
}
function drsBallResult(ap){return ap?(ap.result?ap.result.br:ap.br):null;}

function drsInfo(state){var d=drsOf(state);return d&&d.on?{on:true,max:d.max,batting:d.batting.left,fielding:d.fielding.left}:null;}



function jsonReplacer(k,v){return v===Infinity?'Infinity':v=== -Infinity?'-Infinity':v;}

function toJSON(state){return JSON.stringify(state,jsonReplacer);}






function restore(o){
var st=null;
try{st=typeof o==='string'?JSON.parse(o):o;}catch(e){return null;}
if(!st||typeof st!=='object'|| !Array.isArray(st.batters)|| !Array.isArray(st.bowlers)||
!st.battingTeam|| !st.bowlingTeam|| !Array.isArray(st.battingTeam.players)|| !Array.isArray(st.bowlingTeam.players))return null;
var inf=function(v){return v==='Infinity'||v===null||v===undefined?Infinity:v==='-Infinity'? -Infinity:v;};
if(st.mode==='nets'){st.oversLimit=Infinity;st.wicketsLimit=Infinity;}
else{st.oversLimit=inf(st.oversLimit);st.wicketsLimit=inf(st.wicketsLimit);}
if(st.focus&&typeof st.focus==='object'){
if(typeof st.focus.charges!=='number')st.focus.charges=inf(st.focus.charges);
if(typeof st.focus.max!=='number')st.focus.max=inf(st.focus.max);
}
var relink=function(entries,team){
var byName={};
team.players.forEach(function(p){if(p&&p.name&& !byName[p.name])byName[p.name]=p;});
entries.forEach(function(e){if(e&&e.player&&e.player.name&&byName[e.player.name])e.player=byName[e.player.name];});
};
relink(st.batters,st.battingTeam);
relink(st.bowlers,st.bowlingTeam);
if(st.rival&&st.rival.name)st.bowlers.forEach(function(b){if(b.player&&b.player.name===st.rival.name)b.player=st.rival;});
return st;
}






function pendingFits(pend,state,innIdx){
return!!(pend&&pend.br&&pend.pos&&state&&state.status==='in_progress'&&
(pend.pos.inn|0)===(innIdx|0)&&(pend.pos.d|0)===(state.deliveries|0));
}

TC.Match={


sixMetres:function(hit){return sixDistance(hit);},
overBests:overBests,
pendingFits:pendingFits,
create:create,
toJSON:toJSON,
restore:restore,
jsonReplacer:jsonReplacer,
applyBall:applyBall,
declare:declare,
currentBowler:currentBowler,
striker:striker,
nonStriker:nonStriker,
hud:hud,
generateTarget:generateTarget,
summary:summary,
finish:finish,
ballResultFor:ballResultFor,
fielderNameFor:fielderNameFor,
fieldingPlayers:fieldingPlayers,
keeperPlayer:keeperPlayer,
isOver:isOver,
situation:situation,
ballsLeft:ballsLeft,
runsNeeded:runsNeeded,
chase:chase,
dismissalText:dismissalText,
titleCase:titleCase,
pressure:pressure,
windowCtx:windowCtx,
deliveryOpts:deliveryOpts,
liveStats:liveStats,
goalMet:goalMet,
focusFor:focusFor,
useFocus:useFocus,
FIRE:FIRE,

eyeInfo:eyeInfo,
eyeFrom:eyeFrom,
eyeLevel:eyeLevel,
eyeDelta:eyeDelta,
eyeGrowth:eyeGrowth,
contactKindFor:contactKindFor,
calloutFor:calloutFor,
EYE:EYE,
RHYTHM:RHYTHM,

powerplay:powerplayNow,
conditions:conditionsNow,
reviewsFor:reviewsFor,
camerasAt:camerasAt,
smallGround:smallGround,
reviewsLeft:reviewsLeft,
drsInfo:drsInfo,
appeal:appeal,
review:review,
drsStep:drsStep,
drsBallResult:drsBallResult,


trackSteps:function(tk){
return tk&&tk.pitch&&tk.impact&&tk.wickets?reviewSteps({kind:'lbw',track:tk},tk.verdict==='not_out'?'not_out':'out',tk.verdict==='umpires_call').slice(0,3):null;
},
DRS:DRS
};































function partyRng(ps,salt){return seededRng(ps.seed,7000+salt);}
function teamRef(t,fallback){
var team=resolveTeam(t,fallback);
return{id:team.id,name:team.name,short:team.short||team.name};
}
function diffOf(id){return C.DIFFICULTY[id]?id:'normal';}
function lineOf(x){
if(!x)return{runs:0,wickets:0,balls:0,fours:0,sixes:0};
if(x.batters&&x.stats)return{runs:x.runs,wickets:x.wickets,balls:x.balls,fours:x.stats.fours,sixes:x.stats.sixes};
return{runs:x.runs|0,wickets:x.wickets|0,balls:x.balls|0,fours:x.fours|0,sixes:x.sixes|0};
}


var SMASH={
limits:{balls:20,timed:90,outs:5},
mult:[1,1,1.5,2,2.5,3],
four:10,
monster:90,
bonusS:6,
outPenalty:0,

lengths:{full:52,good:30,short:18},yorkerPer:0.05,slowerPer:0.04,maxNasty:0.35,
lines:{off:40,middle:40,leg:20},
bowlers:['medium','fast','spin'],



medals:{rookie:[1250,1950,2700],easy:[1100,1700,2350],normal:[1000,1550,2100],hard:[900,1400,1950]}
};


function sixDistance(hit){
if(!hit|| !hit.boundary|| !hit.boundary.onFull)return 0;
var S=C.POS.STRIKER,p=hit.crowdLanding||hit.rest||hit.stop||hit.boundary;
return Math.round(Math.sqrt((p.x-S.x)*(p.x-S.x)+(p.z-S.z)*(p.z-S.z)));
}
var Smash={
TUNING:SMASH,
distance:sixDistance,

create:function(cfg){
cfg=cfg||{};
var kind=SMASH.limits[cfg.kind]?cfg.kind:'balls';
var lim=typeof cfg.limit==='number'&&cfg.limit>0?Math.round(cfg.limit):SMASH.limits[kind];
return{mode:'sixsmash',v:1,seed:(cfg.seed!==undefined?cfg.seed:Math.floor(Math.random()*4294967295))>>>0,
difficultyId:diffOf(cfg.difficultyId),kind:kind,limit:lim,bowler:cfg.bowler||'mixed',
balls:0,outs:0,clock:kind==='timed'?lim:null,bonusBalls:0,score:0,sixes:0,fours:0,monsters:0,streak:0,
bestStreak:0,longest:0,totalDist:0,shots:[],over:false};
},

delivery:function(ss){
var rng=partyRng(ss,100+ss.balls),n=ss.balls;
var type=ss.bowler==='fast'||ss.bowler==='medium'||ss.bowler==='spin'?ss.bowler:SMASH.bowlers[Math.floor(n/6)%3];
var nasty=Math.min(SMASH.maxNasty,ss.streak*SMASH.yorkerPer);
var len=rng()<nasty?'yorker':weighted(rng,SMASH.lengths);
var opts={length:len,line:weighted(rng,SMASH.lines),allowExtras:false};
if(type!=='spin'&&rng()<Math.min(SMASH.maxNasty,ss.streak*SMASH.slowerPer))opts.variation='slower';
return{type:type,difficultyId:ss.difficultyId,opts:opts};
},





record:function(ss,r){
r=r||{};
if(ss.over)return{points:0,mult:1,streak:ss.streak,events:['over'],text:'Time.'};
var ev=[],pts=0,mult=1,six=r.boundary===6&& !r.out;
ss.balls++;
if(ss.kind==='timed'&&typeof r.timeS==='number'&&r.timeS>0)ss.clock=Math.max(0,ss.clock-r.timeS);
if(six){
ss.streak++;
mult=SMASH.mult[Math.min(ss.streak,SMASH.mult.length-1)];
var dist=Math.max(60,Math.round(r.distance||0));
pts=Math.round(dist*mult);
ss.sixes++;ss.totalDist+=dist;
if(dist>ss.longest)ss.longest=dist;
if(ss.streak>ss.bestStreak)ss.bestStreak=ss.streak;
ev.push('six');
if(ss.streak>=3)ev.push('streak');
if(dist>=SMASH.monster){
ev.push('monster','bonus');
ss.monsters=(ss.monsters|0)+1;
if(ss.kind==='balls')ss.bonusBalls++;
else if(ss.kind==='timed')ss.clock+=SMASH.bonusS;
}
}else{
ss.streak=0;
if(r.out){ev.push('out');pts= -SMASH.outPenalty;}
else if(r.boundary===4){pts=SMASH.four;ss.fours++;ev.push('four');}
if(ss.kind==='outs'&&(r.out||r.played!==false)&& !(r.distance>=SMASH.monster))ss.outs++;
}
ss.score=Math.max(0,ss.score+pts);
ss.shots.push({n:ss.balls,six:six,four:r.boundary===4&& !r.out,out: !!r.out,dist:six?Math.round(r.distance||0):0,pts:pts,mult:mult});
if(ss.shots.length>120)ss.shots.shift();
if(Smash.isOver(ss)){ss.over=true;ev.push('over');}
var text=six?(mult>1?'SIX! '+Math.round(r.distance||0)+' m × '+mult:'SIX! '+Math.round(r.distance||0)+' m'):
r.out?'Out. The streak is gone.':r.boundary===4?'Four. Nice. Not a six.':'Nothing doing.';
return{points:pts,mult:mult,streak:ss.streak,events:ev,text:text};
},

tick:function(ss,dt){
if(ss.kind==='timed'&& !ss.over&&dt>0)ss.clock=Math.max(0,ss.clock-dt);
return{left:ss.clock,over:Smash.isOver(ss)};
},
ballsLeft:function(ss){return ss.kind==='balls'?Math.max(0,ss.limit+ss.bonusBalls-ss.balls):null;},
isOver:function(ss){
if(ss.over)return true;
if(ss.kind==='balls')return ss.balls>=ss.limit+ss.bonusBalls;
if(ss.kind==='timed')return ss.clock<=0;
return ss.outs>=ss.limit;
},


summary:function(ss){
var M=SMASH.medals[ss.difficultyId]||SMASH.medals.normal;
var scale=ss.kind==='balls'?ss.limit/20:ss.kind==='timed'?ss.limit/90:ss.limit/5;
var cut=M.map(function(v){return Math.round(v*scale);});
var medal=ss.score>=cut[2]?'gold':ss.score>=cut[1]?'silver':ss.score>=cut[0]?'bronze':null;
var nx=ss.score<cut[0]?cut[0]-ss.score:ss.score<cut[1]?cut[1]-ss.score:ss.score<cut[2]?cut[2]-ss.score:0;
var avg=ss.sixes?Math.round(ss.totalDist/ss.sixes):0;
var lines=[nWord(ss.sixes,'six','sixes')+(ss.longest?' · longest '+ss.longest+' m':''),'Best streak '+ss.bestStreak+(ss.fours?' · '+nWord(ss.fours,'four')+' ('+(ss.fours===1?'it does':'they do')+' not count)':'')];
return{score:ss.score,sixes:ss.sixes,fours:ss.fours,monsters:ss.monsters|0,longest:ss.longest,avgDist:avg,bestStreak:ss.bestStreak,balls:ss.balls,
medal:medal,cuts:cut,next:nx,
share:{title:'MATCHDAY CRICKET SIX SMASH · '+ss.score+' PTS',lines:lines,
text:'Matchday Cricket Six Smash: '+nWord(ss.score,'pt','pts')+', '+nWord(ss.sixes,'six','sixes')+', longest '+ss.longest+' m'+(medal?' ('+medal.toUpperCase()+')':'')+'. Beat that.'}};
}
};
function weighted(rng,w){
var t=0,k;
for(k in w)if(Object.prototype.hasOwnProperty.call(w,k))t+=w[k];
var x=rng()*t;
for(k in w)if(Object.prototype.hasOwnProperty.call(w,k)){x-=w[k];if(x<=0)return k;}
return k;
}


var SUPER={
maxRounds:20,

ball:{rookie:[0.17,0.2,0.22,0.12,0.14,0.15],easy:[0.13,0.17,0.2,0.12,0.17,0.21],normal:[0.1,0.14,0.18,0.12,0.19,0.27],hard:[0.08,0.1,0.16,0.12,0.21,0.33]},
chaseEase:0.5
};

function aiBall(rng,diff,need,ballsLeft){
var p=(SUPER.ball[diff]||SUPER.ball.normal).slice();
if(need!==null&&need!==undefined&&ballsLeft>0&&need/ballsLeft<1.5){p[0]*=SUPER.chaseEase;p[5]*=0.6;p[2]+=0.12;}
var x=rng()*p.reduce(function(s,v){return s+v;},0),k=0;
for(;k<p.length-1;k++){x-=p[k];if(x<=0)break;}
var runs=[0,0,1,2,4,6][k],out=k===0;
return{runs:runs,out:out,text:out?'W':runs===0?'\u2022':String(runs)};
}
var Super={
TUNING:SUPER,

create:function(cfg){
cfg=cfg||{};
var seed=(cfg.seed!==undefined?cfg.seed:Math.floor(Math.random()*4294967295))>>>0;
var toss=typeof cfg.playerFirst==='boolean'?cfg.playerFirst:seededRng(seed,3)()<0.5;
return{mode:'superover',v:1,seed:seed,difficultyId:diffOf(cfg.difficultyId),team:teamRef(cfg.team,'WST'),
opp:teamRef(cfg.opp,'SCX'),maxRounds:cfg.maxRounds>0?cfg.maxRounds|0:SUPER.maxRounds,
rounds:[{first:toss?'player':'ai',player:null,ai:null}],round:0,result:null};
},

next:function(so){
if(so.result)return null;
var r=so.rounds[so.round],who=r.first==='player'?(r.player?'ai':'player'):(r.ai?'player':'ai');
var other=who==='player'?r.ai:r.player;
return{who:who,round:so.round+1,target:other?other.runs+1:null,
label:(so.round?'SUPER OVER '+(so.round+1):'SUPER OVER')+(other?' · '+(other.runs+1)+' TO WIN':' · SET A TOTAL')};
},

matchConfig:function(so,extra){
var nx=Super.next(so);
if(!nx||nx.who!=='player')return null;
var cfg={mode:'superover',overs:1,wickets:2,battingTeam:so.team.id,bowlingTeam:so.opp.id,difficultyId:so.difficultyId,
seed:(so.seed^(0x51+so.round*977))>>>0,final:true};
if(nx.target!==null)cfg.target=nx.target;else cfg.setTotal=true;

var before=so.rounds.slice(0,so.round),out=[];
before.forEach(function(r){if(r.player&&r.player.out)out=out.concat(r.player.out);});
if(out.length)cfg.soOut=out;
if(before.length&&before[before.length-1].player&&before[before.length-1].player.by)cfg.soBowled=before[before.length-1].player.by;
return extra?U.shallowMerge(cfg,extra):cfg;
},

recordPlayer:function(so,x){
var r=so.rounds[so.round];
if(!r||r.player)return Super.result(so);
r.player=lineOf(x);
if(x&&x.batters&&x.bowlers){
r.player.out=x.batters.filter(function(b){return!!b.out;}).map(function(b){return b.name;});
var by=x.bowlers.filter(function(b){return b.balls>0||b.runs>0;})[0];
if(by)r.player.by=by.name;
}
return settle(so);
},

simAI:function(so){
var r=so.rounds[so.round];
if(!r||r.ai)return null;
var rng=partyRng(so,20+so.round),need=r.player?r.player.runs+1:null,line={runs:0,wickets:0,balls:0,fours:0,sixes:0};
var balls=[];
for(var b=0;b<6&&line.wickets<2;b++){
var x=aiBall(rng,so.difficultyId,need===null?null:need-line.runs,6-b);
balls.push(x);line.balls++;
if(x.out)line.wickets++;else{line.runs+=x.runs;if(x.runs===4)line.fours++;if(x.runs===6)line.sixes++;}
if(need!==null&&line.runs>=need)break;
}
r.ai=line;
settle(so);
return{balls:balls,runs:line.runs,wickets:line.wickets};
},

recordAI:function(so,x){
var r=so.rounds[so.round];
if(!r||r.ai)return Super.result(so);
r.ai=lineOf(x);
return settle(so);
},

result:function(so){return so.result;}
};
function settle(so){
var r=so.rounds[so.round];
if(!r.player|| !r.ai)return null;
if(r.player.runs!==r.ai.runs){
var pw=r.player.runs>r.ai.runs;
so.result={winner:pw?'player':'ai',round:so.round+1,rounds:so.rounds.length,
text:(pw?so.team.short:so.opp.short).toUpperCase()+' WIN THE SUPER OVER'+(so.round?' ('+(so.round+1)+')':'')+
' · '+r.player.runs+'/'+r.player.wickets+' v '+r.ai.runs+'/'+r.ai.wickets};
return so.result;
}
if(so.round+1>=so.maxRounds){
so.result={winner:null,round:so.round+1,rounds:so.rounds.length,text:'STILL TIED AFTER '+(so.round+1)+' SUPER OVERS. MATCH TIED.'};
return so.result;
}

so.round++;
so.rounds.push({first:r.first==='player'?'ai':'player',player:null,ai:null});
return null;
}


var LAST={




need:{rookie:[8,10],easy:[9,12],normal:[12,15],hard:[14,18]},step:2,maxNeed:30,wickets:2,
bias:{length:{yorker:0.3},slower:0.25},
lines:['{need} off the last over. {wk} wickets left. The crowd has stopped breathing.',
'Six balls. {need} runs. The bowler is wiping his hands on his trousers.',
'{need} to win. {wk} wickets in hand. Everyone on the balcony is pretending to be calm.']
};
var Last={
TUNING:LAST,

target:function(difficultyId,seed,level){
var L=LAST.need[diffOf(difficultyId)],rng=seededRng((seed>>>0)||1,11);
var lo=L[0],hi=L[1];
return Math.min(LAST.maxNeed,lo+Math.floor(rng()*(hi-lo+1))+LAST.step*Math.max(0,level|0));
},

create:function(cfg){
cfg=cfg||{};
var seed=(cfg.seed!==undefined?cfg.seed:Math.floor(Math.random()*4294967295))>>>0,diff=diffOf(cfg.difficultyId);
var need=cfg.need>0?Math.round(cfg.need):Last.target(diff,seed,cfg.level);
var wk=cfg.wickets>0?cfg.wickets|0:LAST.wickets;
var line=LAST.lines[seed%LAST.lines.length].replace('{need}',need).replace('{wk}',wk);
return{mode:'lastover',v:1,seed:seed,difficultyId:diff,level:Math.max(0,cfg.level|0),need:need,balls:6,wickets:wk,
team:teamRef(cfg.team,'WST'),opp:teamRef(cfg.opp,'SCX'),scenario:{text:line,need:need,balls:6,wickets:wk},result:null};
},

matchConfig:function(lo,extra){
var cfg={mode:'chase',overs:1,wickets:lo.wickets,target:lo.need,battingTeam:lo.team.id,bowlingTeam:lo.opp.id,
difficultyId:lo.difficultyId,seed:(lo.seed^0x1A57)>>>0,final:true,bowlerBias:LAST.bias};
return extra?U.shallowMerge(cfg,extra):cfg;
},

finish:function(lo,st){
var l=lineOf(st),won=l.runs>=lo.need,tied= !won&&l.runs===lo.need-1,left=Math.max(0,lo.balls-l.balls);
var stars=won?(left>=2?3:2):lo.need-l.runs<=3?1:0;
lo.result={won:won,tied:tied,runs:l.runs,need:lo.need,ballsLeft:left,stars:stars,
text:won?(left?'Done with '+left+' ball'+(left===1?'':'s')+' to spare.':'Off the last ball.'):
tied?'Tied. Somehow that feels worse.':'Fell '+(lo.need-l.runs)+' short.'};
return lo.result;
}
};


var BOWLOUT={
bowlers:5,

skill:{rookie:0.18,easy:0.3,normal:0.55,hard:0.78},
accuracy:60,accK:{rookie:0.3,easy:0.4,normal:0.7,hard:1.0},
aim:{pace:{x:0.02,dist:1.6},spin:{x:0.02,dist:2.2}},
maxSudden:10
};
function bowlersOf(team){
var t=resolveTeam(team,'SCX'),ps=(t.players||[]).filter(function(p){return!!p.bowl;});
if(ps.length<BOWLOUT.bowlers)ps=ps.concat((t.players||[]).slice().reverse().filter(function(p){return ps.indexOf(p)<0;}));
return ps.slice(0,BOWLOUT.bowlers).map(function(p){
var style=p.style||(p.bowl==='spin'?'offspin':p.bowl==='fast'?'fast':'medium');
return{name:p.name,short:p.short,style:style,arm:p.arm==='L'?'L':'R',ratings:p.ratings||null};
});
}
var BowlOut={
TUNING:BOWLOUT,

create:function(cfg){
cfg=cfg||{};
var seed=(cfg.seed!==undefined?cfg.seed:Math.floor(Math.random()*4294967295))>>>0;
var first=typeof cfg.playerFirst==='boolean'?cfg.playerFirst:seededRng(seed,5)()<0.5;
return{mode:'bowlout',v:1,seed:seed,difficultyId:diffOf(cfg.difficultyId),team:teamRef(cfg.team,'WST'),opp:teamRef(cfg.opp,'SCX'),
mine:bowlersOf(cfg.team||'WST'),theirs:bowlersOf(cfg.opp||'SCX'),first:first?'player':'ai',
player:[],ai:[],sudden:false,result:null};
},

next:function(bo){
if(bo.result)return null;
var a=bo.first,b=a==='player'?'ai':'player';
var who=bo[a].length<=bo[b].length?a:b,n=bo[who].length;
var list=who==='player'?bo.mine:bo.theirs;
return{who:who,n:n+1,bowler:list[n%list.length],sudden:n>=BOWLOUT.bowlers};
},

recordPlayer:function(bo,x){
var nx=BowlOut.next(bo);
if(!nx||nx.who!=='player')return bo.result;
bo.player.push(!!(x&&typeof x==='object'?x.hit&& !x.noBall:x));
return decideBowlOut(bo);
},


aiBall:function(bo){
var nx=BowlOut.next(bo);
if(!nx||nx.who!=='ai')return null;
var rng=partyRng(bo,40+bo.ai.length),BM=TC.BowlMode,bw=nx.bowler,hit,ball=null;
if(BM&&typeof BM.bowlOutBall==='function'&&typeof BM.meter==='function'){
var r0=bw.ratings||{},r={accuracy:typeof r0.accuracy==='number'?r0.accuracy:BOWLOUT.accuracy,pace:typeof r0.pace==='number'?r0.pace:60,
movement:typeof r0.movement==='number'?r0.movement:55,variation:40,stamina:60};
r.accuracy=clamp(Math.round(r.accuracy*(BOWLOUT.accK[bo.difficultyId]||1)),15,99);
var m=BM.meter(r,{total:bw.style==='fast'?2.07:bw.style==='medium'?1.82:1.27,energy:1});
var g=BM.grade(m,BM.botTap(m,BOWLOUT.skill[bo.difficultyId]||0.55,rng,0));
var spin=bw.style==='offspin'||bw.style==='legspin';

ball=BM.bowlOutBall({style:bw.style,ratings:r,variation:'stock',target:BOWLOUT.aim[spin?'spin':'pace'],aimLine:0,
release:g.release,side:g.side,arm:bw.arm,rng:rng});
hit=ball.hit&& !ball.noBall;
}else hit=rng()<0.3+0.3*(BOWLOUT.skill[bo.difficultyId]||0.55);
bo.ai.push(!!hit);
decideBowlOut(bo);
return{hit: !!hit,bowler:bw,ball:ball};
},

recordAI:function(bo,hit){
var nx=BowlOut.next(bo);
if(!nx||nx.who!=='ai')return bo.result;
bo.ai.push(!!hit);
return decideBowlOut(bo);
},
score:function(bo){
return{player:bo.player.filter(Boolean).length,ai:bo.ai.filter(Boolean).length,playerBalls:bo.player.length,aiBalls:bo.ai.length};
},
result:function(bo){return bo.result;}
};
function decideBowlOut(bo){
var N=BOWLOUT.bowlers,sp=BowlOut.score(bo),pl=N-Math.min(N,sp.playerBalls),al=N-Math.min(N,sp.aiBalls);
var done=null;
if(sp.playerBalls<=N||sp.aiBalls<=N){

if(sp.player+pl<sp.ai)done='ai';
else if(sp.ai+al<sp.player)done='player';
else if(sp.playerBalls>=N&&sp.aiBalls>=N&&sp.player!==sp.ai)done=sp.player>sp.ai?'player':'ai';
}
if(!done&&sp.playerBalls>=N&&sp.aiBalls>=N){
bo.sudden=true;
if(sp.playerBalls===sp.aiBalls&&sp.player!==sp.ai)done=sp.player>sp.ai?'player':'ai';
else if(sp.playerBalls===sp.aiBalls&&sp.playerBalls>=N+BOWLOUT.maxSudden)done='shared';
}
if(done){
bo.result={winner:done==='shared'?null:done,player:sp.player,ai:sp.ai,sudden:bo.sudden,
text:done==='shared'?'Neither side hits the stumps. The bowl-out is shared.':
(done==='player'?bo.team.short:bo.opp.short).toUpperCase()+' WIN THE BOWL-OUT '+Math.max(sp.player,sp.ai)+'-'+Math.min(sp.player,sp.ai)};
}
return bo.result;
}








var WC={
events:{
T20:{id:'t20wc',name:'T20 World Cup',format:'T20',teams:16,groups:4,then:'super8'},
ODI:{id:'odiwc',name:'World Cup',format:'ODI',teams:10,groups:1,then:'semis'}
},
editions:{
odiwc2027:{
id:'odiwc2027',eventId:'odiwc2027',name:'ODI World Cup 2027',short:'ODI WC 2027',format:'ODI',
teams:14,groups:2,then:'super6',shape:'full',
dates:'Oct 2 – Nov 21, 2027',hosts:'South Africa · Zimbabwe · Namibia',
matches:57,
order:['RSA','IND','AUS','ENG','NZL','PAK','SRI','BAN','AFG','WIN','ZIM','IRE','NED','NAM'],
venues:[
{name:'Wanderers Stadium',city:'Johannesburg',country:'RSA',stadium:'koppie',role:'FINAL'},
{name:'SuperSport Park',city:'Centurion',country:'RSA',stadium:'unionlawns',role:'SEMI-FINAL'},
{name:'Newlands',city:'Cape Town',country:'RSA',stadium:'mountainview',role:'SEMI-FINAL'},
{name:'Kingsmead',city:'Durban',country:'RSA',stadium:'docks',role:'GROUP / S7'},
{name:'St George\'s Park',city:'Gqeberha',country:'RSA',stadium:'docks',role:'GROUP'},
{name:'Mangaung Oval',city:'Bloemfontein',country:'RSA',stadium:'grand',role:'GROUP'},
{name:'Boland Park',city:'Paarl',country:'RSA',stadium:'westville',role:'GROUP'},
{name:'Buffalo Park',city:'East London',country:'RSA',stadium:'westville',role:'GROUP'},
{name:'Harare Sports Club',city:'Harare',country:'ZIM',stadium:'camelthorn',role:'GROUP'},
{name:'Queens Sports Club',city:'Bulawayo',country:'ZIM',stadium:'saltspray',role:'GROUP'},
{name:'Mosi-oa-Tunya Stadium',city:'Victoria Falls',country:'ZIM',stadium:'highrise',role:'GROUP'},
{name:'Namibia Cricket Ground',city:'Windhoek',country:'NAM',stadium:'camelthorn',role:'PLAY-IN / GROUP'}
],
schedule:[
{date:'Oct 2, 2027',label:'Opening Play-In · Namibia Cricket Ground, Windhoek'},
{date:'Oct 9, 2027',label:'Group Stage Opens · Wanderers, Johannesburg (Host Opener)'},
{date:'Oct 12, 2027',label:'Group A Marquee · Newlands, Cape Town'},
{date:'Oct 16, 2027',label:'Group B Marquee · Harare Sports Club, Harare'},
{date:'Oct 20, 2027',label:'Group Fixture · Mosi-oa-Tunya, Victoria Falls'},
{date:'Oct 24, 2027',label:'Weekend Clash · Kingsmead, Durban'},
{date:'Oct 30, 2027',label:'Group Deciders · SuperSport Park, Centurion'},
{date:'Nov 6–13, 2027',label:'Super Stage · Johannesburg, Cape Town & Durban'},
{date:'Nov 16, 2027',label:'Semi-Final 1 · SuperSport Park, Centurion'},
{date:'Nov 18, 2027',label:'Semi-Final 2 · Newlands, Cape Town'},
{date:'Nov 21, 2027',label:'FINAL · Wanderers Stadium, Johannesburg'}
]
},
t20wc2028:{
id:'t20wc2028',eventId:'t20wc2028',name:'T20 World Cup 2028',short:'T20 WC 2028',format:'T20',
teams:20,groups:5,then:'super10',shape:'full',
dates:'Oct – Nov 2028',hosts:'Australia · New Zealand',
matches:55,
order:['AUS','NZL','IND','ENG','RSA','PAK','SRI','WIN','AFG','BAN','IRE','ZIM','USA','NED','SCO','NEP','NAM','CAN','UAE','OMA'],
venues:[
{name:'MCG',city:'Melbourne',country:'AUS',stadium:'grand',role:'FINAL'},
{name:'SCG',city:'Sydney',country:'AUS',stadium:'grand',role:'SEMI-FINAL'},
{name:'Eden Park',city:'Auckland',country:'NZL',stadium:'grand',role:'SEMI-FINAL'},
{name:'Optus Stadium',city:'Perth',country:'AUS',stadium:'swanbank',role:'GROUP / S10'},
{name:'Adelaide Oval',city:'Adelaide',country:'AUS',stadium:'gardenoval',role:'GROUP / S10'},
{name:'The Gabba',city:'Brisbane',country:'AUS',stadium:'docks',role:'GROUP'},
{name:'Basin Reserve',city:'Wellington',country:'NZL',stadium:'harbourbasin',role:'GROUP'},
{name:'Hagley Oval',city:'Christchurch',country:'NZL',stadium:'dairyground',role:'GROUP'}
],
schedule:[
{date:'Oct 2028',label:'Opening Round · 5 Groups of 4 across AUS & NZ'},
{date:'Oct 2028',label:'Super 10 · Top 2 from each group into 2 pools of 5'},
{date:'Nov 2028',label:'Eliminators · Cross-pool 2nd vs 3rd knockouts'},
{date:'Nov 2028',label:'Semi-Finals · SCG, Sydney & Eden Park, Auckland'},
{date:'Nov 2028',label:'FINAL · MCG, Melbourne'}
]
},
champions:{
id:'champions',eventId:'champions',name:'Champions Cup',short:'CHAMPIONS CUP',format:'ODI',
teams:8,groups:2,then:'semis',shape:'full',adv:2,
formatDesc:'2 GROUPS OF 4 · SEMI-FINALS · FINAL',
dates:'Feb – Mar',hosts:'Global Elite Series',
matches:15,
order:['IND','AUS','ENG','RSA','NZL','PAK','SRI','AFG'],
venues:[
{name:'Gaddafi Stadium',city:'Lahore',country:'PAK',stadium:'grand',role:'FINAL'},
{name:'Dubai International',city:'Dubai',country:'UAE',stadium:'highrise',role:'SEMI-FINAL'},
{name:'National Stadium',city:'Karachi',country:'PAK',stadium:'docks',role:'GROUP'},
{name:'Rawalpindi Cricket Stadium',city:'Rawalpindi',country:'PAK',stadium:'koppie',role:'GROUP'}
],
schedule:[
{date:'Matchday 1',label:'Group A Opener · Top 8 Nations Clash'},
{date:'Matchday 2',label:'Group B Marquee · Double-Header'},
{date:'Matchday 3',label:'Final Group Deciders · Top 2 Advance'},
{date:'Semi-Finals',label:'Semi-Final 1 (A1 v B2) & Semi-Final 2 (B1 v A2)'},
{date:'FINAL',label:'Champions Cup Final · Gaddafi Stadium'}
]
},
triseries:{
id:'triseries',eventId:'triseries',name:'ODI Tri-Series',short:'TRI-SERIES',format:'ODI',
teams:3,groups:1,then:'directfinal',shape:'full',adv:2,doubleRR:true,
formatDesc:'DOUBLE ROUND ROBIN · TOP 2 FINAL',
dates:'Summer Series',hosts:'Three-Nation Showdown',
matches:7,
order:['IND','AUS','PAK','ENG','RSA','NZL','SRI','WIN'],
venues:[
{name:'MCG',city:'Melbourne',country:'AUS',stadium:'grand',role:'FINAL'},
{name:'Lord\'s',city:'London',country:'ENG',stadium:'grand',role:'GROUP'},
{name:'Newlands',city:'Cape Town',country:'RSA',stadium:'mountainview',role:'GROUP'}
],
schedule:[
{date:'Match 1–3',label:'First Leg · Every Nation Meets Once'},
{date:'Match 4–6',label:'Return Leg · Top 2 Qualify for the Final'},
{date:'FINAL',label:'Tri-Series Final · Winner Takes the Trophy'}
]
}
},
short:{teams:8,groups:2,then:'semis'},
oversDefault:{T20:5,ODI:10,HUNDRED:10},

gapK:0.45,sd:0.16,wkBase:0.5,wkGap:0.35,
defaultOrder:['IND','AUS','ENG','RSA','NZL','PAK','SRI','WIN','AFG','BAN','IRE','ZIM','SCO','NED','NAM','USA','NEP','UAE','OMA','CAN','ITA','PNG'],

women:{names:{T20:"Women's T20 World Trophy",ODI:"Women's World Trophy"},fullT20:{teams:10,groups:2,then:'semis'},
order:['AUS','ENG','IND','RSA','NZL','WIN','SRI','PAK','BAN','IRE','SCO','ZIM','NAM','NED','USA']}
};
function nationInfo(code,women){
var PS=TC.PlaySides;
if(PS&&typeof PS.teamMeta==='function'&&(PS.isLeagueTeam(code)||PS.isHundred(code))){
var tm=PS.teamMeta(code);
if(tm)return{code:tm.id,abbr:tm.abbr||tm.code,name:tm.name,short:tm.short||tm.name,strength:Math.round((tm.strength||0.78)*100)/100,franchise:true,stadium:tm.stadium,ground:tm.ground,kit:tm.kit,leagueId:tm.leagueId};
}
var PD=TC.ProData,n=PD&&PD.nation?PD.nation(code):null,t=null;
if(!n&&TC.Data&&TC.Data.getTeam){t=TC.Data.getTeam(code);}
var str=n&&typeof n.strength==='number'?n.strength:t&&typeof t.strength==='number'?t.strength:0.5;
var ws=women&&PD&&PD.WOMEN&&PD.WOMEN.strength?PD.WOMEN.strength[code]:undefined;
if(women&&typeof ws==='number')str=ws;
return{code:code,abbr:t&&t.abbr?t.abbr:code,name:n?n.name:t?t.name:code,short:n?n.short||n.name:t?t.short:code,strength:Math.round(str*100)/100};
}


function eventShape(format){
return WC.events[format==='ODI'?'ODI':'T20'];
}
function wcPar(wc){
var diff=C.DIFFICULTY[wc.difficultyId]||C.DIFFICULTY.normal,o=wc.overs;
var longK=typeof C.TARGET_LONG==='number'?C.TARGET_LONG:0;
return o*6*diff.targetRate*(1+longK*Math.max(0,1-2/o));
}
function wcWickets(overs){return C.MODES.chase.wicketsFor[overs]||Math.max(2,Math.min(10,Math.round(overs)));}
function teamOf(wc,code){for(var i=0;i<wc.teams.length;i++)if(wc.teams[i].code===code)return wc.teams[i];return null;}

function quickInnings(rng,wc,bat,bowl,target){
var par=wcPar(wc),gap=bat.strength-bowl.strength,total=wc.overs*6,wl=wcWickets(wc.overs);
var pot=par*(1+WC.gapK*gap)*Math.exp(WC.sd*gaussR(rng));
var wk=Math.round(clamp(wl*(WC.wkBase-WC.wkGap*gap)+1.2*gaussR(rng),0,wl));
var runs=Math.round(pot),balls=total;
if(wk>=wl){runs=Math.round(pot*(0.62+0.3*rng()));balls=Math.max(6,Math.round(total*(0.6+0.38*rng())));}
if(target!==null&&target!==undefined){
if(runs>=target){
balls=Math.min(total,Math.max(1,Math.round(total*target/Math.max(1,pot)*(0.92+0.08*rng()))));
runs=target+Math.floor(rng()*4);
if(wk>=wl)wk=wl-1;
}else if(wk<wl)balls=total;
}
return{runs:runs,wickets:wk,balls:balls};
}
function tableKey(wc,grp){return'ev:'+wc.eventId+':'+grp;}
function bookTable(wc,key,a,b,ia,ib,winner){
var t=wc.tables[key]||(wc.tables[key]={});
[a,b].forEach(function(c){if(!t[c])t[c]={p:0,w:0,l:0,t:0,pts:0,rf:0,bf:0,ra:0,ba:0};});
var full=wc.overs*6,wl=wcWickets(wc.overs);
function bf(x){return x.wickets>=wl?full:x.balls;}
var A=t[a],B=t[b];
A.p++;B.p++;
A.rf+=ia.runs;A.bf+=bf(ia);A.ra+=ib.runs;A.ba+=bf(ib);
B.rf+=ib.runs;B.bf+=bf(ib);B.ra+=ia.runs;B.ba+=bf(ia);
if(winner===a){A.w++;B.l++;A.pts+=2;}else if(winner===b){B.w++;A.l++;B.pts+=2;}else{A.t++;B.t++;A.pts++;B.pts++;}
}
function nrrOf(r){return r.bf>0&&r.ba>0?Math.round((r.rf*6/r.bf-r.ra*6/r.ba)*1000)/1000:0;}
function tableRows(wc,key){
var t=wc.tables[key]||{};
return Object.keys(t).map(function(c){
var r=t[c],n=teamOf(wc,c);
return{code:c,abbr:n&&n.abbr?n.abbr:c,name:n?n.name:c,short:n?n.short:c,p:r.p,w:r.w,l:r.l,t:r.t,pts:r.pts,nrr:nrrOf(r),you:c===wc.nation};
}).sort(function(x,y){return y.pts-x.pts||y.nrr-x.nrr||(x.code<y.code? -1:1);})
.map(function(r,i){r.rank=i+1;return r;});
}
function placeOf(wc,key,place){var rows=tableRows(wc,key);return rows[place-1]?rows[place-1].code:null;}
function roundRobin(codes){
var out=[],i,j;
for(i=0;i<codes.length;i++)for(j=i+1;j<codes.length;j++)out.push([codes[i],codes[j]]);
return out;
}
function doubleRoundRobin(codes){
var out=roundRobin(codes),rev=out.map(function(p){return[p[1],p[0]];});
return out.concat(rev);
}
var LEAGUE_FORMATS={
IPL:{playoffType:'page',doubleRR:false,adv:4,formatDesc:'ROUND ROBIN · PAGE PLAYOFFS',flow:['LEAGUE','Q1 (1v2) · ELIM (3v4)','Q2 (L Q1 v W ELIM)','FINAL']},
PSL:{playoffType:'psl',doubleRR:false,adv:4,formatDesc:'ROUND ROBIN · PSL PLAYOFFS',flow:['LEAGUE','QUALIFIER (1v2) · ELIM 1 (3v4)','ELIM 2 (L Q v W E1)','FINAL']},
HUNDRED:{playoffType:'top3',doubleRR:false,adv:3,formatDesc:'ROUND ROBIN · TOP 3 PLAYOFFS',flow:['LEAGUE','ELIMINATOR (2v3)','FINAL (1 v W ELIM)']},
BBL:{playoffType:'bbl',doubleRR:false,adv:4,formatDesc:'ROUND ROBIN · BBL FINALS',flow:['LEAGUE','QUALIFIER (1v2) · KO (3v4)','CHALLENGER (L Q v W KO)','FINAL']},
SA20:{playoffType:'page',doubleRR:true,adv:4,formatDesc:'DOUBLE RR · PAGE PLAYOFFS',flow:['DOUBLE RR','Q1 (1v2) · ELIM (3v4)','Q2 (L Q1 v W ELIM)','FINAL']},
CPL:{playoffType:'page',doubleRR:false,adv:4,formatDesc:'ROUND ROBIN · PAGE PLAYOFFS',flow:['LEAGUE','Q1 (1v2) · ELIM (3v4)','Q2 (L Q1 v W ELIM)','FINAL']},
ILT20:{playoffType:'page',doubleRR:true,adv:4,formatDesc:'DOUBLE RR · PAGE PLAYOFFS',flow:['DOUBLE RR','Q1 (1v2) · ELIM (3v4)','Q2 (L Q1 v W ELIM)','FINAL']}
};
var PLAYOFF_LABELS={
q1:'QUALIFIER 1',elim:'ELIMINATOR',elim1:'ELIMINATOR 1',elim2:'ELIMINATOR 2',
q2:'QUALIFIER 2',ko:'KNOCKOUT',challenger:'CHALLENGER',semi:'SEMI-FINAL',final:'FINAL'
};
var PLAYOFF_FINISH={
final:'Runners-up',challenger:'Challenger',elim2:'Eliminator 2',q2:'Qualifier 2',
ko:'Knockout',elim1:'Eliminator 1',elim:'Eliminator',q1:'Qualifier 1',semi:'Semi-finals'
};
var Cup={
TUNING:WC,
LEAGUE_FORMATS:LEAGUE_FORMATS,
stageLabel:function(stage,wc){
if(stage==='group')return wc&&wc.groups&&wc.groups.length===1?'LEAGUE':'GROUP';
if(stage==='super8')return'SUPER 8';
if(stage==='super10')return'SUPER 10';
if(stage==='super6')return'SUPER 6';
return PLAYOFF_LABELS[stage]||String(stage||'').toUpperCase();
},


quickInnings:function(rng,o,bat,bowl,target){return quickInnings(rng,{overs:o.overs,difficultyId:diffOf(o.difficultyId)},bat,bowl,target);},
wicketsFor:wcWickets,


create:function(cfg){
cfg=cfg||{};
var seed=(cfg.seed!==undefined?cfg.seed:Math.floor(Math.random()*4294967295))>>>0;
var ed=cfg.edition&&WC.editions[cfg.edition]?WC.editions[cfg.edition]:null;
var lgId=cfg.league?String(cfg.league).toUpperCase():null;
var PS=TC.PlaySides;
var lgMeta=lgId&&PS&&typeof PS.leagueMeta==='function'?PS.leagueMeta(lgId):null;
var lgFmt=lgMeta?LEAGUE_FORMATS[lgMeta.id]||LEAGUE_FORMATS.IPL:null;
var women= !!cfg.women;
var format=lgMeta?lgMeta.format:ed?ed.format:(cfg.format==='ODI'?'ODI':'T20');
var ev=eventShape(format==='HUNDRED'?'T20':format);
var shape,pool,eventId,cupName,hosts=null,dates=null,schedule=null,venues=null;
if(lgMeta){
var lTeams=PS.leagueTeams(lgId,women);
pool=lTeams.map(function(t){return t.id;});
shape={teams:pool.length,groups:1,then:lgFmt.playoffType};
eventId='lg-'+lgId.toLowerCase()+(women?'-w':'');
cupName=lgMeta.name+(women?' Women':'')+' '+lgMeta.season;
dates=lgMeta.season;
hosts=lgMeta.nation;
venues=lTeams.map(function(t){return{name:t.ground,city:t.city,country:lgMeta.nation,stadium:t.stadium};});
}else if(ed){
shape={teams:ed.teams,groups:ed.groups,then:ed.then};
pool=ed.order.slice();
eventId=ed.eventId;
cupName=ed.name;
hosts=ed.hosts;dates=ed.dates;schedule=ed.schedule;venues=ed.venues;
}else{
shape=cfg.shape==='full'?(women&&format==='T20'?WC.women.fullT20:{teams:ev.teams,groups:ev.groups,then:ev.then}):WC.short;
pool=Array.isArray(cfg.teams)&&cfg.teams.length>=4?cfg.teams.map(function(c){return String(c).toUpperCase();}):(women?WC.women.order:WC.defaultOrder).slice();
eventId=ev.id;
cupName=women?WC.women.names[format]:ev.name;
}
var nation=lgMeta?String(cfg.nation||pool[0]):(typeof cfg.nation==='string'?cfg.nation.toUpperCase():'IND');
if(pool.indexOf(nation)<0)pool.unshift(nation);
var codes=pool.filter(function(c){return c!==nation;}).slice(0,shape.teams-1);
codes.unshift(nation);
var teams=codes.map(function(c){return nationInfo(c,women);});

var rng=seededRng(seed,21),byStr=teams.slice().sort(function(a,b){return b.strength-a.strength;});
var G=Math.max(1,shape.groups),groups=[];
for(var g=0;g<G;g++)groups.push({id:String.fromCharCode(65+g),teams:[]});
for(var k=0;k<byStr.length;k+=G){
var pot=byStr.slice(k,k+G);
for(var q=pot.length-1;q>0;q--){var s=Math.floor(rng()*(q+1)),tmp=pot[q];pot[q]=pot[s];pot[s]=tmp;}
pot.forEach(function(t,i){groups[i%G].teams.push(t.code);});
}
var ovDef=WC.oversDefault[format]||5;
var wc={mode:'worldcup',v:1,seed:seed,format:format,eventId:eventId,name:cupName,shape:lgMeta?'league':ed?'full':(cfg.shape==='full'?'full':'short'),
then:shape.then,overs:cfg.overs>0?Math.round(cfg.overs):ovDef,nation:nation,
difficultyId:diffOf(cfg.difficultyId),teams:teams,groups:groups,fixtures:[],tables:{},stage:'group',
champion:null,playerOut:false,log:[]};
if(women)wc.women=true;
if(ed){
wc.edition=ed.id;
if(ed.doubleRR)wc.doubleRR=true;
if(ed.adv)wc.adv=ed.adv;
if(ed.formatDesc)wc.formatDesc=ed.formatDesc;
}
if(lgMeta){
wc.league=lgMeta.id;
wc.playoffType=lgFmt.playoffType;
wc.adv=lgFmt.adv;
wc.doubleRR= !!lgFmt.doubleRR;
wc.formatDesc=lgFmt.formatDesc;
}
if(hosts)wc.hosts=hosts;
if(dates)wc.dates=dates;
if(schedule)wc.schedule=schedule;
if(venues)wc.venues=venues;
var n=0;
groups.forEach(function(gr){
var pairs=((lgFmt&&lgFmt.doubleRR)||wc.doubleRR)?doubleRoundRobin(gr.teams):roundRobin(gr.teams);
pairs.forEach(function(p){wc.fixtures.push({id:'f'+(++n),stage:'group',group:gr.id,grp:tableKey(wc,gr.id),a:p[0],b:p[1],played:false,result:null});});
});

var mine=wc.fixtures.filter(function(f){return f.a===nation||f.b===nation;}),rest=wc.fixtures.filter(function(f){return f.a!==nation&&f.b!==nation;});
var mixed=[],per=Math.max(1,Math.ceil(rest.length/Math.max(1,mine.length)));
while(mine.length||rest.length){if(mine.length)mixed.push(mine.shift());for(var z=0;z<per&&rest.length;z++)mixed.push(rest.shift());}
wc.fixtures=mixed;
return wc;
},

table:function(wc,group){return tableRows(wc,group.indexOf('ev:')===0?group:tableKey(wc,group));},

simulateTo:function(wc){
var played=[];
for(var guard=0;guard<400;guard++){
advanceStage(wc);
var f=nextFixture(wc);
if(!f)break;
if(!wc.playerOut&&(f.a===wc.nation||f.b===wc.nation))break;
playQuick(wc,f);
played.push(f);
}
advanceStage(wc);
return played;
},






nextMatch:function(wc){
Cup.simulateTo(wc);
if(wc.playerOut||wc.champion)return null;
var f=nextFixture(wc);
if(!f||(f.a!==wc.nation&&f.b!==wc.nation))return null;
var oppCode=f.a===wc.nation?f.b:f.a,opp=teamOf(wc,oppCode),me=teamOf(wc,wc.nation);
if(!f.pre){
var rng=seededRng(wc.seed,300+wc.fixtures.indexOf(f));
var tossMine=rng()<0.5,batFirst=tossMine?(rng()<0.4?'player':'ai'):(rng()<0.6?'player':'ai');
f.pre={toss:{winner:tossMine?'player':'ai',battingFirst:batFirst},
ai:batFirst==='ai'?quickInnings(rng,wc,opp,me,null):null};
}
var pre=f.pre,cfg={mode:'chase',overs:wc.overs,wickets:wcWickets(wc.overs),battingTeam:wc.nation,bowlingTeam:oppCode,
difficultyId:wc.difficultyId,seed:(wc.seed^Math.imul(wc.fixtures.indexOf(f)+1,0x9E3779B1))>>>0,
final:f.stage==='final'};
if(pre.ai)cfg.target=pre.ai.runs+1;else cfg.setTotal=true;
var label=f.stage==='group'?(wc.groups.length===1?'LEAGUE':'GROUP '+f.group):f.stage==='super8'?'SUPER 8 · GROUP '+f.group:f.stage==='super10'?'SUPER 10 · GROUP '+f.group:f.stage==='super6'?'SUPER 6':(PLAYOFF_LABELS[f.stage]||'FINAL');
return{fixture:f.id,opp:opp,stage:f.stage,label:label,toss:pre.toss,aiInnings:pre.ai,matchConfig:cfg,
soDue:f.soDue?{playerFirst:f.soDue.first==='ai',mine:f.soDue.mine,ai:f.soDue.ai}:null};
},


recordPlayer:function(wc,x,o){
var f=nextFixture(wc);
if(!f|| !f.pre||(f.a!==wc.nation&&f.b!==wc.nation))return null;
var so=o&&o.so,oppCode=f.a===wc.nation?f.b:f.a,opp=teamOf(wc,oppCode),me=teamOf(wc,wc.nation),mine,ai,first;
if(f.soDue&&so){mine=f.soDue.mine;ai=f.soDue.ai;first=f.soDue.first;}
else if(o&&o.ai){
mine=lineOf(x);ai=lineOf(o.ai);
first=o.first==='ai'?'ai':'player';
}
else{
mine=lineOf(x);ai=f.pre.ai;
if(!ai)ai=quickInnings(seededRng(wc.seed,500+wc.fixtures.indexOf(f)),wc,opp,me,mine.runs+1);
first=f.pre.ai?'ai':'player';
}


if(mine.runs===ai.runs&& !so){
f.soDue={mine:mine,ai:ai,first:first};
return{fixture:f.id,soDue:true,playerFirst:first==='ai',mine:mine,ai:ai,stage:wc.stage,champion:wc.champion,playerOut:wc.playerOut};
}
var soCode=so==='player'?wc.nation:so==='ai'?oppCode:null;
bookResult(wc,f,f.a===wc.nation?mine:ai,f.a===wc.nation?ai:mine,first==='player'?wc.nation:oppCode,soCode);
advanceStage(wc);
return{fixture:f.id,result:f.result,stage:wc.stage,champion:wc.champion,playerOut:wc.playerOut};
},


summary:function(wc){
var path=[],won=0,lost=0;
wc.fixtures.forEach(function(f){
if(!f.played||(f.a!==wc.nation&&f.b!==wc.nation))return;
var w=f.result.winner===wc.nation;
if(w)won++;else if(f.result.winner)lost++;
path.push({stage:f.stage,opp:f.a===wc.nation?f.b:f.a,won:w,text:f.result.text});
});
var finish=null;
if(wc.champion===wc.nation)finish='Champions';
else if(wc.champion||wc.playerOut){
var last=path.length?path[path.length-1].stage:'group';
finish=PLAYOFF_FINISH[last]||(last==='super10'?'Super 10':last==='super8'?'Super 8':last==='super6'?'Super 6':(wc.league?'League stage':'Group stage'));
}
return{name:wc.name,format:wc.format,stage:wc.stage,champion:wc.champion,finish:finish,played:path.length,won:won,lost:lost,path:path};
}
};
function nextFixture(wc){
for(var i=0;i<wc.fixtures.length;i++)if(!wc.fixtures[i].played)return wc.fixtures[i];
return null;
}
function playQuick(wc,f){
if(f.from){f.a=placeOf(wc,f.from[0][0],f.from[0][1]);f.b=placeOf(wc,f.from[1][0],f.from[1][1]);}
var rng=seededRng(wc.seed,600+wc.fixtures.indexOf(f)),A=teamOf(wc,f.a),B=teamOf(wc,f.b);
var aFirst=rng()<0.5,first=aFirst?A:B,second=aFirst?B:A;
var i1=quickInnings(rng,wc,first,second,null),i2=quickInnings(rng,wc,second,first,i1.runs+1);
bookResult(wc,f,aFirst?i1:i2,aFirst?i2:i1,first.code);
}




function cupSuperOver(wc,f,chaser,soCode){
if(soCode===f.a||soCode===f.b)return{w:soCode,n:1};
var A=teamOf(wc,f.a),B=teamOf(wc,f.b),rng=seededRng(wc.seed,900+wc.fixtures.indexOf(f)),CP=TC.Comp;
if(CP&&typeof CP.settle==='function'){
var sx=CP.settle(rng,{rule:'until',sa:A.strength,sb:B.strength,first:chaser===f.b?'b':'a'});
return{w:sx.w==='a'?f.a:f.b,n:sx.n};
}
return{w:rng()<0.5+0.3*(A.strength-B.strength)?f.a:f.b,n:1};
}
function isEliminationStage(stage){
return stage==='semi'||stage==='final'||stage==='elim'||stage==='elim1'||stage==='elim2'||stage==='q2'||stage==='ko'||stage==='challenger';
}
function bookResult(wc,f,ia,ib,firstCode,soCode){
var winner=ia.runs>ib.runs?f.a:ib.runs>ia.runs?f.b:null;
// Losing Qualifier 1 (q1) is NOT elimination — the loser drops to Q2 / Elim 2 / Challenger!
var knockout=isEliminationStage(f.stage);
var wn=null,chaser=firstCode===f.a?f.b:f.a,wl=wcWickets(wc.overs),so=null;
if(!winner){so=cupSuperOver(wc,f,chaser,soCode);winner=so.w;}
var loser=winner===f.a?f.b:f.a;
wn=teamOf(wc,winner);
var chaseInn=chaser===f.a?ia:ib,firstInn=chaser===f.a?ib:ia;
var soWords=so?(TC.Comp&&TC.Comp.soText?TC.Comp.soText(wn.short,so.n):wn.short+' won the Super Over'):'';
var text=so?'Match tied. '+soWords:winner===chaser&&chaseInn.runs>firstInn.runs?wn.short+' won by '+(wl-chaseInn.wickets)+' wicket'+(wl-chaseInn.wickets===1?'':'s'):
wn.short+' won by '+Math.abs(firstInn.runs-chaseInn.runs)+' run'+(Math.abs(firstInn.runs-chaseInn.runs)===1?'':'s');
f.played=true;
delete f.soDue;
f.result={winner:winner,loser:loser,a:ia,b:ib,first:firstCode,text:text};
if(so){f.result.tied=true;f.result.so=so.n;}
if(f.grp)bookTable(wc,f.grp,f.a,f.b,ia,ib,winner);
wc.log.push({id:f.id,stage:f.stage,a:f.a,b:f.b,text:text});
if(wc.log.length>80)wc.log.shift();
if(f.stage==='final'){wc.champion=winner;wc.stage='done';}
if((f.a===wc.nation||f.b===wc.nation)&&winner&&winner!==wc.nation&&knockout)wc.playerOut=true;
}
function findFixByStage(wc,stage){
for(var i=0;i<wc.fixtures.length;i++)if(wc.fixtures[i].stage===stage)return wc.fixtures[i];
return null;
}
function advanceStage(wc){
if(wc.champion)return;
var open=wc.fixtures.some(function(f){return!f.played;});
if(open)return;
var n=wc.fixtures.length;
var pt=wc.playoffType||wc.then;
if(wc.stage==='group'){
var keys=wc.groups.map(function(g){return tableKey(wc,g.id);});
var adv=wc.adv||(pt==='top3'?3:wc.then==='super6'?3:keys.length===1?4:2);
var through={};
keys.forEach(function(k){for(var p=1;p<=adv;p++){var c=placeOf(wc,k,p);if(c)through[c]=true;}});
if(!through[wc.nation])wc.playerOut=true;
if(wc.then==='super6'&&keys.length===2){
var s6=[];
keys.forEach(function(k){for(var p=1;p<=3;p++){var c=placeOf(wc,k,p);if(c)s6.push(c);}});
wc.stage='super6';
wc.groups.push({id:'S6',teams:s6,stage:'super6'});
roundRobin(s6).forEach(function(p){wc.fixtures.push({id:'f'+(++n),stage:'super6',group:'S6',grp:tableKey(wc,'S6'),a:p[0],b:p[1],played:false,result:null});});
return;
}
if(wc.then==='super10'&&keys.length===5){
var q1=[[keys[0],1],[keys[1],2],[keys[2],1],[keys[3],2],[keys[4],1]];
var q2=[[keys[1],1],[keys[0],2],[keys[3],1],[keys[2],2],[keys[4],2]];
wc.stage='super10';
[['X',q1],['Y',q2]].forEach(function(gs){
var codes=gs[1].map(function(r){return placeOf(wc,r[0],r[1]);}).filter(Boolean);
wc.groups.push({id:gs[0],teams:codes,stage:'super10'});
roundRobin(codes).forEach(function(p){wc.fixtures.push({id:'f'+(++n),stage:'super10',group:gs[0],grp:tableKey(wc,gs[0]),a:p[0],b:p[1],played:false,result:null});});
});
return;
}
if(wc.then==='super8'&&keys.length===4){
var s1=[[keys[0],1],[keys[1],2],[keys[2],1],[keys[3],2]],s2=[[keys[1],1],[keys[0],2],[keys[3],1],[keys[2],2]];
wc.stage='super8';
[['X',s1],['Y',s2]].forEach(function(gs){
var codes=gs[1].map(function(r){return placeOf(wc,r[0],r[1]);});
wc.groups.push({id:gs[0],teams:codes,stage:'super8'});
roundRobin(codes).forEach(function(p){wc.fixtures.push({id:'f'+(++n),stage:'super8',group:gs[0],grp:tableKey(wc,gs[0]),a:p[0],b:p[1],played:false,result:null});});
});
return;
}
if(pt==='page'||pt==='psl'||pt==='bbl'){
var k0=keys[0],t1=placeOf(wc,k0,1),t2=placeOf(wc,k0,2),t3=placeOf(wc,k0,3),t4=placeOf(wc,k0,4);
var eStage=pt==='psl'?'elim1':pt==='bbl'?'ko':'elim';
wc.stage='q1';
wc.fixtures.push({id:'f'+(++n),stage:'q1',group:null,a:t1,b:t2,neutral:true,played:false,result:null});
wc.fixtures.push({id:'f'+(++n),stage:eStage,group:null,a:t3,b:t4,neutral:true,played:false,result:null});
if([t1,t2,t3,t4].indexOf(wc.nation)<0)wc.playerOut=true;
return;
}
if(pt==='top3'){
var kh=keys[0],h1=placeOf(wc,kh,1),h2=placeOf(wc,kh,2),h3=placeOf(wc,kh,3);
wc.stage='elim';
wc.fixtures.push({id:'f'+(++n),stage:'elim',group:null,a:h2,b:h3,neutral:true,played:false,result:null});
if([h1,h2,h3].indexOf(wc.nation)<0)wc.playerOut=true;
return;
}
if(pt==='directfinal'){
var kd=keys[0],d1=placeOf(wc,kd,1),d2=placeOf(wc,kd,2);
wc.stage='final';
wc.fixtures.push({id:'f'+(++n),stage:'final',group:null,a:d1,b:d2,neutral:true,played:false,result:null});
if([d1,d2].indexOf(wc.nation)<0)wc.playerOut=true;
return;
}
semis(wc,keys,n);
return;
}
if(wc.stage==='super6'){
var s6k=[tableKey(wc,'S6')],top6={};
for(var p6=1;p6<=4;p6++){var c6=placeOf(wc,s6k[0],p6);if(c6)top6[c6]=true;}
if(!top6[wc.nation])wc.playerOut=true;
semis(wc,s6k,n);
return;
}
if(wc.stage==='super8'||wc.stage==='super10'){
var sk=[tableKey(wc,'X'),tableKey(wc,'Y')],top={};
sk.forEach(function(k){[1,2].forEach(function(p){var c=placeOf(wc,k,p);if(c)top[c]=true;});});
if(!top[wc.nation])wc.playerOut=true;
semis(wc,sk,n);
return;
}
if(wc.stage==='q1'){
var q1f=findFixByStage(wc,'q1');
var elStage=pt==='psl'?'elim1':pt==='bbl'?'ko':'elim';
var elf=findFixByStage(wc,elStage);
if(q1f&&elf&&q1f.result&&elf.result){
var q2Stage=pt==='psl'?'elim2':pt==='bbl'?'challenger':'q2';
var q1Loser=q1f.result.loser||(q1f.result.winner===q1f.a?q1f.b:q1f.a);
var elWinner=elf.result.winner;
wc.stage=q2Stage;
wc.fixtures.push({id:'f'+(++n),stage:q2Stage,group:null,a:q1Loser,b:elWinner,neutral:true,played:false,result:null});
}
return;
}
if(wc.stage==='q2'||wc.stage==='elim2'||wc.stage==='challenger'){
var q1Done=findFixByStage(wc,'q1');
var q2Done=findFixByStage(wc,wc.stage);
if(q1Done&&q2Done&&q1Done.result&&q2Done.result){
wc.stage='final';
wc.fixtures.push({id:'f'+(++n),stage:'final',group:null,a:q1Done.result.winner,b:q2Done.result.winner,neutral:true,played:false,result:null});
}
return;
}
if(wc.stage==='elim'&&pt==='top3'){
var elTop=findFixByStage(wc,'elim');
var firstSeed=placeOf(wc,tableKey(wc,wc.groups[0].id),1);
if(elTop&&elTop.result&&firstSeed){
wc.stage='final';
wc.fixtures.push({id:'f'+(++n),stage:'final',group:null,a:firstSeed,b:elTop.result.winner,neutral:true,played:false,result:null});
}
return;
}
if(wc.stage==='semi'){
var sf=wc.fixtures.filter(function(f){return f.stage==='semi';});
wc.stage='final';
wc.fixtures.push({id:'f'+(n+1),stage:'final',group:null,a:sf[0].result.winner,b:sf[1].result.winner,neutral:true,played:false,result:null});
}
}
function semis(wc,keys,n){
wc.stage='semi';
var pairs=keys.length===1?[[[keys[0],1],[keys[0],4]],[[keys[0],2],[keys[0],3]]]:[[[keys[0],1],[keys[1],2]],[[keys[1],1],[keys[0],2]]];
pairs.forEach(function(pr,i){
var a=placeOf(wc,pr[0][0],pr[0][1]),b=placeOf(wc,pr[1][0],pr[1][1]);
wc.fixtures.push({id:'f'+(n+i+1),stage:'semi',group:null,from:pr,a:a,b:b,neutral:true,played:false,result:null});
});
var inIt=wc.fixtures.some(function(f){return f.stage==='semi'&&(f.a===wc.nation||f.b===wc.nation);});
if(!inIt)wc.playerOut=true;
}

TC.Party={
sixSmash:Smash,
superOver:Super,
lastOver:Last,
bowlOut:BowlOut,
worldCup:Cup
};
})(typeof window!=='undefined'?window:globalThis);
