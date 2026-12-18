
























(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var COACH_KEY='tonk.swipecoach.v1';
var COACH={
reads:3,
first:'SWIPE WHERE YOU WANT IT. TAP TO BLOCK.',
early:'Swipe as it reaches you.',
rest:'Lift your thumb, then swipe.'
};

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function rnd(rng){return typeof rng==='function'?rng():Math.random();}
function gauss(rng,m,sd){var u=1-rnd(rng),v=rnd(rng);return m+sd*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
function wrap(a){return((a+180)%360+360)%360-180;}
function K(){return TC.Swipe;}
function BA(){return TC.BatAdv;}

function read(samples,o){
var S=K(),B=S.BAT,x=o||{};
return S.classify(samples,{up: !!x.up,now:x.now,slop:B.slop,commit:B.commit,liftMin:B.liftMin,timeMs:B.timeMs,magnet:B.magnet});
}
function pressOf(r,pills){
if(!r||r.kind==='pending')return null;
var p=pills||{};
if(r.kind==='tap')return{screen:null,mode:'defend'};
return{screen:r.phi,mode:p.cheeky?'cheeky':p.loft?'loft':null};
}


function botPress(d,traj,rng,o){
o=o||{};
var B=BA(),p=B.botPress(d,traj,rng,o);
if(p.leave)return{aim:null,mode:null,leave:true,screen:null};
if(p.mode==='defend'||p.aim===null||p.aim===undefined)return{aim:null,mode:'defend',leave:false,screen:null};
var hand=o.hand<0? -1:1,view=o.view==='tv'?'tv':'classic';
var scr=B.screenFromField(p.aim,hand,view);
scr=wrap(scr+gauss(rng,0,num(o.noise,10)));
scr=Math.round(K().magnet(scr,K().BAT.magnet)*10)/10;
return{aim:B.fieldFromScreen(scr,hand,view),mode:p.mode==='cheeky'||p.mode==='loft'?p.mode:null,leave:false,screen:scr};
}


var TUTORIAL={
tryTarget:9,tryWickets:3,
steps:[
{say:'SWIPE WHERE YOU WANT IT, AS IT REACHES YOU',glow:['swipe'],type:'medium',line:'off',length:'full'},
{say:'CREAM MARKER: A GOOD LENGTH. JUST TAP TO BLOCK',glow:['swipe'],type:'medium',line:'middle',length:'good'},
{say:'LOFT ON, THEN SWIPE AT A GAP. SIXES LIVE UP THERE',glow:['loft'],type:'medium',line:'middle',length:'full'},
{say:'CHEEKY ON, SWIPE STRAIGHT DOWN: THE SCOOP. RISKY',glow:['cheeky'],type:'medium',line:'middle',length:'full'},
{say:'CHEEKY ON, SWIPE LEFT: THE SWEEP. TIME IT',glow:['cheeky'],type:'medium',line:'leg',length:'full'},
{say:'CHEEKY ON, SWIPE STRAIGHT UP: THE CHARGE. RISKY',glow:['cheeky'],type:'medium',line:'off',length:'full'}
]
};
function tutorialStep(ball){
var L=TUTORIAL.steps,i=Math.floor(num(ball,0));
if(!(i>=0))return null;
return L[Math.min(i,L.length-1)];
}


function storeOf(s){return s||(TC.Util&&TC.Util.store)||null;}
function coachState(store){
var s=storeOf(store),r=s?s.get(COACH_KEY,null):null;
r=r&&typeof r==='object'?r:{};
return{reads:Math.max(0,num(r.reads,0)|0),early:Math.max(0,num(r.early,0)|0),rest:Math.max(0,num(r.rest,0)|0),last:r.last||null,tried: !!r.tried};
}
function coachWanted(store){return coachState(store).reads<COACH.reads;}
function coachNote(store,what){
var s=storeOf(store),c=coachState(store);
if(what==='read'){c.reads++;c.last=null;}
else if(what==='early'){c.early++;c.last='early';}
else if(what==='rest'){c.rest++;c.last='rest';}
else if(what==='tried')c.tried=true;
else return c;
if(s)s.set(COACH_KEY,c);
return c;
}
function coachLine(store){
var c=coachState(store);
if(c.last==='rest')return COACH.rest;
if(c.last==='early')return COACH.early;
return COACH.first;
}

TC.BatSwipe={
COACH:COACH,COACH_KEY:COACH_KEY,TUTORIAL:TUTORIAL,
read:read,pressOf:pressOf,botPress:botPress,tutorialStep:tutorialStep,
coachState:coachState,coachWanted:coachWanted,coachNote:coachNote,coachLine:coachLine
};
})(typeof window!=='undefined'?window:globalThis);
