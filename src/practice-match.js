





























(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var OVERS=5,LEVEL='club',TEAM_LEVEL='franchise',DIFFICULTY='easy';
var BB_OVERS=[2,3];
function bbWickets(overs){return overs<=2?3:4;}

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function plural(n,w){return n+' '+w+(n===1?'':'S');}
function other(s){return s==='A'?'B':'A';}
function shortOf(pl){return pl?String(pl.short||pl.name||'').toUpperCase():'';}

function build(o){
o=o||{};
var FM=TC.FullMatch,SC=TC.Scenarios;
if(!FM||typeof FM.create!=='function'|| !SC||typeof SC.fmTeam!=='function')return null;
var seed=(num(o.seed,0)>>>0)||((Date.now()^Math.floor(Math.random()*4294967295))>>>0)||1;
var quick0=o.quick===true,fam=null,F=TC.FamousSides;





if(!quick0&&o.famous!==false&&F&&typeof F.next==='function'){
try{fam=F.next({seed:seed,team:o.team});}catch(e){fam=null;}
}
var A=SC.fmTeam(fam?fam.a:o.team,TEAM_LEVEL,seed),B=SC.fmTeam(fam?fam.b:o.opponent,TEAM_LEVEL,(seed^0xB0B)>>>0);
if(fam&&(!A|| !B)){fam=null;A=SC.fmTeam(o.team,TEAM_LEVEL,seed);B=SC.fmTeam(o.opponent,TEAM_LEVEL,(seed^0xB0B)>>>0);}
if(!A|| !B||A.id===B.id)return null;


if(quick0&&TC.QuickPick){try{TC.QuickPick.onFm(A,o.team);}catch(eQ){}}
var quick=o.quick===true,ov=quick?(BB_OVERS.indexOf(o.overs)>=0?o.overs:BB_OVERS[0]):OVERS;
var fm=FM.create({format:'T10',overs:ov,wickets:quick?bbWickets(ov):undefined,teamA:A,teamB:B,playerId:null,battingFirst:'A',tossWinner:'A',seed:seed,
venue:o.venue||null,venueName:o.venueName||null,conditions:o.conditions||null,level:LEVEL,competition:quick?'quick':'practice',
difficulty:quick&&o.difficulty?o.difficulty:DIFFICULTY});
if(!fm||fm.overs!==ov)return null;
if(quick)fm.batBowl=true;
else fm.practice=true;
if(fam)fm.famous={a:fam.a,b:fam.b,key:fam.key};
fm.human={side:'A',bat:true,bowl:true,mode:'both'};
return{fm:fm,side:'A',venue:o.venue||null};
}


function bests(fm,side){
var bat=null,bowl=null;
(fm.innings||[]).forEach(function(inn){
if(!inn)return;
if(inn.battingSide===side)(inn.batters||[]).forEach(function(b){
if(!b|| !b.player|| !(b.balls>0||b.runs>0))return;
if(!bat||b.runs>bat.runs||(b.runs===bat.runs&&b.balls<bat.balls))bat={name:shortOf(b.player),runs:b.runs|0,balls:b.balls|0,notOut: !b.out};
});
if(inn.bowlingSide===side)(inn.bowlers||[]).forEach(function(w){
var balls=num(w.balls,num(w.oversBowled,0)*6)|0;
if(!w|| !w.player|| !balls)return;
var wk=w.wickets|0,r=w.runs|0;
if(!bowl||wk>bowl.wkts||(wk===bowl.wkts&&r<bowl.runs))bowl={name:shortOf(w.player),wkts:wk,runs:r,balls:balls};
});
});
return{bat:bat,bowl:bowl};
}
function summary(fm,side){
if(!fm|| !fm.result)return null;
side=side==='B'?'B':'A';
var R=fm.result,won=R.winner===side,tied= !!R.tied&& !R.winner,lost= !won&& !tied&& !!R.winner;
var m=R.margin||{},head;
if(tied)head='TIED.';
else if(m.wickets!==undefined)head=(won?'WON BY ':'LOST BY ')+plural(m.wickets|0,'WICKET')+'.';
else if(m.runs!==undefined)head=(won?'WON BY ':'LOST BY ')+plural(m.runs|0,'RUN')+'.';
else head=won?'WON IT.':'NOT THIS TIME.';
var b=bests(fm,side),bits=[];
if(b.bat)bits.push('Top score: '+b.bat.name+' '+b.bat.runs+(b.bat.notOut?'*':'')+' ('+b.bat.balls+')');
if(b.bowl&&b.bowl.wkts>0)bits.push('Best bowling: '+b.bowl.name+' '+b.bowl.wkts+'/'+b.bowl.runs);
return{won:won,tied:tied,lost:lost,head:head,text:R.text||'',bat:b.bat,bowl:b.bowl,line:bits.length?bits.join('. ')+'.':null};
}


function opening(fm){
var T=fm&&fm.teams;
if(!T|| !T.A|| !T.B)return null;
var nm=function(t){return String(t.short||t.name||'').toUpperCase();};
var ov=(fm.overs|0)||OVERS,fmtW=ov+(ov===1?' OVER A SIDE':' OVERS A SIDE');
if(fm.batBowl){
var wk=fm.wickets|0;
return{kicker:'QUICK MATCH',teams:[nm(T.A),nm(T.B)],format:fmtW,sub:fmtW+(wk?' · '+wk+' WICKETS':''),venue:String(fm.venueName||'').toUpperCase(),
stat:'BAT FIRST, THEN BOWL THEM OUT',title:'Quick Match: '+T.A.name+' v '+T.B.name,
line:'Quick Match: '+T.A.name+' v '+T.B.name+', '+ov+' overs a side'+(wk?', '+wk+' wickets':'')+'. Bat first, then bowl them out.'};
}


var F=TC.FamousSides,stars=null,said=null;
if(fm.famous&&F&&typeof F.starLine==='function'){
try{stars=F.starLine(fm.famous.a,fm.famous.b,fm.seed);said=F.starLine(fm.famous.a,fm.famous.b,fm.seed,true);}catch(e){stars=said=null;}
}
return{kicker:'PRACTICE MATCH',teams:[nm(T.A),nm(T.B)],format:fmtW,sub:fmtW,venue:String(fm.venueName||'').toUpperCase(),
stat:'YOU PLAY EVERY BALL: BAT FIRST, THEN BOWL',title:'Practice match: '+T.A.name+' v '+T.B.name,stars:stars,
line:'Practice match: '+T.A.name+' v '+T.B.name+', '+ov+' overs a side. You play every ball: bat first, then bowl.'+(said?' '+said:'')};
}
function simRest(fm){
var S=TC.Sim;
if(!fm||fm.result|| !S||typeof S.simUntil!=='function')return fm;
try{delete fm.human;S.simUntil(fm,null,null,{commentary:false});}catch(e){}
return fm;
}

TC.PracticeMatch={OVERS:OVERS,LEVEL:LEVEL,DIFFICULTY:DIFFICULTY,BB_OVERS:BB_OVERS,BB_WICKETS:bbWickets,build:build,summary:summary,opening:opening,simRest:simRest,_bests:bests,other:other};
})(typeof window!=='undefined'?window:globalThis);
