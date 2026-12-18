






































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var TUNING={
scale:1,

habitShare:[['lbw_out',10],['lbw_plumb',10],['wides_tight',8],['wides_slow',7]],


lbwGive:{T20:0.9,T10:0.9,ODI:0.9,TEST:0.15},near:0.2,nearBeaten:0.07,lbwSave:0.22,plumb:0.06,

wide:{wides_tight:1.15,wides_slow:0.85},


eye:{lbw_out:{out:0.2,notOut:5.0},lbw_plumb:{out:2.0,notOut:0.25}},

own:{'Reg Tolley':null,'Marjorie Fitch':'lbw_plumb','Norman Bilk':'wides_tight'},
ff:0.008,
obstruct:0.000025,
timedOut:0.00002,
hitTwice:{low:0.00005,high:0.000002}
};
var HABITS={
lbw_out:{id:'lbw_out',line:'GIVES LBWS',kind:'lbw'},
lbw_plumb:{id:'lbw_plumb',line:"ONLY GIVES CLEAR LBWS",kind:'lbw'},
wides_tight:{id:'wides_tight',line:'TIGHT ON WIDES',kind:'wide'},
wides_slow:{id:'wides_slow',line:'SLOW TO CALL WIDES',kind:'wide'}
};

var BOWLER_OUT={bowled:1,played_on:1,caught:1,caught_behind:1,caught_and_bowled:1,lbw:1,stumped:1,hit_wicket:1};
var ODD={obstructing:1,timed_out:1,hit_twice:1};
var FULLISH={yorker:1,full:1,good:1};

function hash(s){
var U=TC.Util;
if(U&&U.hashString)return U.hashString(String(s))>>>0;
var h=2166136261;
s=String(s);
for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
return h>>>0;
}

function u01(seed,tag,a,b){
var h=hash('rare:'+tag+':'+((seed>>>0)||0)+':'+(a|0)+':'+(b|0));
h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;
h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;
return((h^(h>>>16))>>>0)/4294967296;
}
function chance(p){return Math.min(1,Math.max(0,p*(TUNING.scale>0?TUNING.scale:0)));}
function upper(s){return String(s||'').toUpperCase();}
function fill(text,who){return TC.Pron&&TC.Pron.fill?TC.Pron.fill(text,who):text.replace(/\{(\w+)\}/g,function(m,t){return t;});}




function habitOf(rec){
var name=typeof rec==='string'?rec:rec&&rec.name;
if(!name)return null;
if(Object.prototype.hasOwnProperty.call(TUNING.own,name))return TUNING.own[name];
var v=hash('h5:'+name)%100,at=0,L=TUNING.habitShare;
for(var i=0;i<L.length;i++){at+=L[i][1];if(v<at)return L[i][0];}
return null;
}

function habitLine(rec,habit){
var h=habit!==undefined?habit:habitOf(rec),H=h&&HABITS[h];
if(!H|| !rec)return null;

return'UMPIRE '+upper(typeof rec==='string'?rec:rec.name)+'\u00a0· '+H.line.replace(/ /g,'\u00a0');
}


function umpireOf(fm){
if(!fm||typeof fm!=='object')return null;
if(fm.ump&&typeof fm.ump==='object')return fm.ump;
var Um=TC.Umpires,rec=null;
if(Um&&typeof Um.forMatch==='function'&&fm.teams){
try{
var ctx=Um.context({level:fm.level||null,format:fm.format,venue:fm.venue||null,teams:[fm.teams.A,fm.teams.B],seed:Number(fm.seed)||0});
rec=Um.forMatch(ctx)[0]||null;
}catch(e){rec=null;}
}
fm.ump=rec?{n:rec.name,s:rec.short||null,g:rec.ump&&rec.ump.g==='f'?'f':'m',h:habitOf(rec),live:true}:{n:null,h:null,live:true};
return fm.ump;
}

function setUmpire(fm,rec,live){
if(!fm||typeof fm!=='object'|| !rec)return null;
var was=fm.ump&&fm.ump.n===rec.name?fm.ump:null;
fm.ump={n:rec.name,s:rec.short||null,g:rec.ump&&rec.ump.g==='f'?'f':'m',h:habitOf(rec),live: !!(live||(was&&was.live))};
return fm.ump;
}

function habitNow(m){
if(!m||typeof m!=='object')return null;
if(typeof m.umpHabit==='string')return HABITS[m.umpHabit]?m.umpHabit:null;
if(!m.teams)return null;
var u=umpireOf(m);
return u&&u.live!==false&&u.h&&HABITS[u.h]?u.h:null;
}

function wideK(m){
var h=typeof m==='string'?m:habitNow(m);
return h&&TUNING.wide[h]?TUNING.wide[h]:1;
}

function lbwEye(h){return h&&TUNING.eye[h]?TUNING.eye[h]:null;}


function ffDue(seed,innNo,deliveries){return u01(seed,'ff',innNo,deliveries)<chance(TUNING.ff);}

function ffOk(br,freeHit,d){
if(!br|| !br.dismissal|| !BOWLER_OUT[br.dismissal.how]||br.extrasType||freeHit)return false;
return!(d&&(d.isNoBall||d.isWide));
}

function noBallOf(br){
var o={};
for(var k in br)if(Object.prototype.hasOwnProperty.call(br,k))o[k]=br[k];
o.dismissal=null;o.extrasType='noball';o.extras=1;o.runs=0;o.boundary=null;o.byes=0;delete o.byesType;
o.legal=false;o.callout=null;o.ffCheck=true;
return o;
}
var FF_LINES=[
'Hang on. They check the front foot. It was over the line. No ball, and {he} stays.',
'The replay says no ball. The front foot was over. {He} walks back to the crease.',
'Not out. The front foot landed over the line. The wicket comes off the card.',
'Checked on the replay: no ball. {He} was halfway to the pavilion.'
];
var FF_FREE=' Free hit next.';
function ffLine(who,seed,n,free){
var t=FF_LINES[Math.floor(u01(seed,'ffl',n,0)*FF_LINES.length)%FF_LINES.length];
return fill(t,who)+(free?FF_FREE:'');
}


var ODD_LINES={
obstructing:['{He} turned into the line of the throw. Out, obstructing the field.',
'The throw hit {him}, and {he} had stepped into its way. Obstructing the field. Out.'],
timed_out:['{He} was not at the crease in time. Out, timed out. Without facing a ball.',
'Timed out. {He} took too long to come in. The umpires had been counting.'],
hit_twice:['{He} blocked it, then hit it again to set off for a run. Out, hit the ball twice.',
'Hit the ball twice. {He} played it, then swung at it again. That is out.']
};
function oddLine(how,who,seed,n){
var L=ODD_LINES[how];
if(!L)return null;
return fill(L[Math.floor(u01(seed,'odl:'+how,n,0)*L.length)%L.length],who);
}
function isCareer(fm,pl){
return!!(pl&&fm&&fm.playerId!==null&&fm.playerId!==undefined&&pl.id===fm.playerId);
}
function lowLevel(fm){var l=fm&&fm.level?String(fm.level):'';return l==='school'||l==='club'||l==='academy';}






function simBall(fm,inn,ball){
if(!fm|| !inn|| !ball|| !ball.ballResult||inn.mode==='superover')return null;
var br=ball.ballResult,d=ball.delivery||{},c=ball.contact||{},M=TC.Match;
if(!M)return null;
var st=M.striker(inn),bw=M.currentBowler(inn),seed=Number(fm.seed)||0,n=inn.deliveries|0,ino=inn.inningsNo|0;
var sp=st&&st.player,bp=bw&&bw.player,hisBowl=isCareer(fm,bp),hisBat=isCareer(fm,sp);
if(hisBowl)return null;
var free= !!inn.freeHit,legal= !br.extrasType;

var hb=habitNow(fm);

var padHit=c.missOutcome==='pad_not_out',nearMiss=c.missOutcome==='beaten'&&FULLISH[d.length]&&ball.traj&& !ball.traj.pitchedOutsideLeg;
if(hb==='lbw_out'&&legal&& !free&& !br.dismissal&& !c.connected&&(padHit||nearMiss)&&ball.traj&&TC.Physics&&TC.Physics.trackBall){
var tk=null;
try{tk=TC.Physics.trackBall(d,ball.traj,{impact:ball.traj.padHit||ball.traj.arrival,shot: !!(c.shot&&c.anim!=='duck')});}catch(e){tk=null;}
var close=tk&&typeof tk.margin==='number'?Math.max(0,1+tk.margin/(padHit?TUNING.near:TUNING.nearBeaten)):0;
if(close>0&&u01(seed,'lbwg',ino,n)<(TUNING.lbwGive[fm.format]||TUNING.lbwGive.T20)*Math.min(1,close)){
br.dismissal={how:'lbw',fielder:null,umpire:true};
br.runs=0;br.boundary=null;br.byes=0;delete br.byesType;
ball.rare={kind:'habit_lbw'};
return ball.rare;
}
}
if(hb==='lbw_plumb'&&br.dismissal&&br.dismissal.how==='lbw'&&ball.traj&&TC.Physics&&TC.Physics.trackBall){
var tk2=null;
try{tk2=TC.Physics.trackBall(d,ball.traj,{impact:br.dismissal.padFirst?ball.traj.arrival:(ball.traj.padHit||ball.traj.arrival),shot: !!(c.shot&&c.anim!=='duck')});}catch(e2){tk2=null;}
var plumb=tk2&&tk2.verdict==='out'&&tk2.margin>=TUNING.plumb;
if(!plumb&&u01(seed,'lbws',ino,n)<TUNING.lbwSave){
br.dismissal=null;br.runs=0;br.boundary=null;
ball.rare={kind:'habit_notout'};
return ball.rare;
}
}

if(ffOk(br,free,d)&&ffDue(seed,ino,n)){
ball.ballResult=noBallOf(br);
ball.rare={kind:'front_foot',line:ffLine(sp,seed,n,fm.format!=='TEST'),batter:st?st.short:null};
return ball.rare;
}
if(hisBat||br.dismissal|| !legal||free)return null;

var p=ball.play;
if(p&&p.result==='runs'&&p.throw&&(br.runs|0)>=1&& !br.boundary&&u01(seed,'obs',ino,n)<chance(TUNING.obstruct)){
br.dismissal={how:'obstructing',fielder:null};
br.runs=Math.max(0,(br.runs|0)-1);
ball.rare={kind:'obstructing',line:oddLine('obstructing',sp,seed,n),batter:st?st.short:null};
return ball.rare;
}

if(c.connected&&ball.choice&&ball.choice.mode==='defend'&& !(br.runs|0)&& !br.byes&&
u01(seed,'h2',ino,n)<chance(lowLevel(fm)?TUNING.hitTwice.low:TUNING.hitTwice.high)){
br.dismissal={how:'hit_twice',fielder:null};
ball.rare={kind:'hit_twice',line:oddLine('hit_twice',sp,seed,n),batter:st?st.short:null};
return ball.rare;
}
return null;
}




function afterApply(fm,inn,ball,events){
if(!fm|| !inn|| !events||events.indexOf('new_batter')<0||inn.status!=='in_progress'||inn.mode==='superover')return null;
var M=TC.Match,seed=Number(fm.seed)||0,n=inn.deliveries|0,ino=inn.inningsNo|0;
if(!M)return null;
var br=ball&&ball.ballResult,out=br&&br.dismissal,ns=out&&out.how==='run_out'&&out.nonStriker;
var idx=ns?inn.nonStrikerIdx:inn.strikerIdx,nb=inn.batters&&inn.batters[idx];
if(!nb||nb.out||nb.balls>0||isCareer(fm,nb.player))return null;

if(inn.wickets+1>=inn.wicketsLimit||inn.nextBatIdx>=inn.batters.length)return null;
var bw=M.currentBowler(inn);
if(bw&&isCareer(fm,bw.player))return null;
if(!(u01(seed,'tmo',ino,n)<chance(TUNING.timedOut)))return null;
inn.wickets++;
nb.out={how:'timed_out',bowler:null,fielder:null};
inn.dismissals.push({batter:nb.short,how:'timed_out',bowler:null,fielder:null,ball:TC.Util&&TC.Util.formatOvers?TC.Util.formatOvers(inn.balls):String(inn.balls)});
inn.fallOfWickets.push({wicket:inn.wickets,runs:inn.runs,batter:nb.short,balls:inn.balls});
(inn.stands||(inn.stands=[])).push({runs:0,balls:0,ai:inn.strikerIdx,bi:inn.nonStrikerIdx,ar:0,br:0});
if(ns)inn.nonStrikerIdx=inn.nextBatIdx++;else inn.strikerIdx=inn.nextBatIdx++;
return{kind:'timed_out',line:oddLine('timed_out',nb.player||nb,seed,n),batter:nb.short,batterId:nb.player?nb.player.id:null};
}

TC.Rare={
TUNING:TUNING,HABITS:HABITS,BOWLER_OUT:BOWLER_OUT,ODD:ODD,
habitOf:habitOf,habitLine:habitLine,umpireOf:umpireOf,setUmpire:setUmpire,habitNow:habitNow,wideK:wideK,lbwEye:lbwEye,
ffDue:ffDue,ffOk:ffOk,noBallOf:noBallOf,ffLine:ffLine,oddLine:oddLine,
simBall:simBall,afterApply:afterApply,u01:u01
};
})(typeof window!=='undefined'?window:globalThis);
