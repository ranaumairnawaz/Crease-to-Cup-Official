

























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var PN=TC.PitchNow={};


var CH=PN.CHANGED={from:0.08,up:0.25,down:0.2,odd:0.03,dew:0.25,rough:0.2,freshDay:0.3,freshBalls:30};

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function at(cond,w){try{return TC.Conditions.at(cond,w);}catch(e){return null;}}
function daysOf(cond){var n=cond.days&&cond.days.length;return n===3||n===4?n:5;}
function isSpin(style){
var S=TC.Sim;
try{if(S&&typeof S.styleType==='function')return S.styleType(style)==='spin';}catch(e){}
return/spin/.test(String(style||''));
}


function whenOf(o){
var t=o.test;
if(t)return{innings:num(o.innings,0),progress:0.5,day:num(t.day,1),dayFrac:clamp(num(t.ballsToday,num(t.oversToday,0)*6)/540,0,1),wear:clamp(num(t.wear,0),0,1)};
return{innings:num(o.innings,0),balls:num(o.balls,0),oversLimit:o.oversLimit};
}
function startOf(o){return o.test?{innings:0,progress:0.5,day:1,dayFrac:0,wear:0}:{innings:0,balls:0,oversLimit:o.oversLimit};}


function bowlAt(o,w){
var BM=TC.BowlMode,inn={balls:num(w.balls,0),oversLimit:o.oversLimit};
if(o.test)inn={balls:0,test:{day:w.day,wear:w.wear,ballOvers:0,ballsToday:w.dayFrac*540}};
var fm={format:o.test?'TEST':o.format||o.cond.format||'T20',conditions:o.cond,current:w.innings,innings:[]};
fm.innings[w.innings]=inn;
try{return BM&&typeof BM.conditions==='function'?BM.conditions(fm,inn):null;}catch(e){return null;}
}

function trend(now,was){
var k=was>0?now/was:1,up=k>=1+CH.from,down=k<=1-CH.from;
return{v:now,k:k,dir:up?1:down? -1:0,big:k>=1+CH.up||k<=1-CH.down};
}
function level(v,some,plenty){return v>=plenty?'PLENTY':v>=some?'SOME':'LITTLE';}


var THAN={morning:'than on the first morning',today:'than this morning',innings:'than in the first innings',start:'than at the start'};
var SINCE={morning:'SINCE THE FIRST MORNING',today:'SINCE THIS MORNING',innings:'SINCE THE FIRST INNINGS',start:'SINCE THE START'};
function deg(t){return(t.big?'A lot ':'A little ')+(t.dir>0?'more ':'less ');}
PN.WORDS={THAN:THAN,SINCE:SINCE,DEG:['A little more','A lot more','A little less','A lot less']};
var TAG={harder:'HARDER TO BAT ON',easier:'EASIER TO BAT ON',mixed:'LESS SEAM, MORE TURN',same:'NO CHANGE',fresh:'FRESH'};
var SAME={morning:'It plays as it did on the first morning.',today:'It plays as it did this morning.',innings:'It plays as it did in the first innings.',start:'No change since the start.'};
PN.TAG=TAG;
PN.SAME=SAME;

PN.read=function(o){
var cond=o&&o.cond;
if(!cond||typeof cond!=='object'|| !cond.prof|| !TC.Conditions||typeof TC.Conditions.at!=='function')return null;
var test=o.test||null,w=whenOf(o),w0=startOf(o),L=at(cond,w),L0=at(cond,w0);
if(!L|| !L0)return null;
var spinner= !!o.mine&&isSpin(o.style),B=o.mine?bowlAt(o,w):null,B0=o.mine?bowlAt(o,w0):null;


var turn=spinner&&B&&B0?trend(B.turn,B0.turn):trend(L.spin,L0.spin);
var seam=o.mine&&test&&B&&B0?trend(B.seam,B0.seam):trend(L.seam,L0.seam);
turn.word=level(L.spin,0.97,1.15);
seam.word=level(L.seam,0.97,1.12);

var UP=TC.BowlMode&&TC.BowlMode.TUNING?num(TC.BowlMode.TUNING.unevenP,0):0;
var odd=o.mine&&B?UP*num(B.uneven,0):test?num(L.unevenShare,0)*L.wear:0,odd0=o.mine&&B0?UP*num(B0.uneven,0):0;
var pb=num(cond.prof.bounce,0.5),isOdd=odd>=CH.odd;
var bounce={word:isOdd?'UNEVEN':pb>=0.7?'HIGH':pb<=0.36?'LOW':'NORMAL',odd:odd,was:odd0,one:isOdd?Math.round(1/odd):0};
var R={turn:turn,seam:seam,bounce:bounce,dew:L.dew,wear:L.wear,facts:[],ahead:null,tip:null};
var day=test?w.day:0,than=test?(day===1?'today':'morning'):w.innings>0?'innings':'start';
R.than=than;
R.since=SINCE[than];


var dew= !test&&L.dew>=CH.dew;

function fact(id,key,text,line){R.facts.push({id:id,key:key,text:text,line:line||text});}
function moved(id,t,what){fact(id,id+size(t),deg(t)+what+'.',deg(t)+what+' '+THAN[than]+'.');}
function size(t){return(t.dir>0?'+':'-')+(t.big?2:1);}
if(dew)fact('D','D','The dew is down. The wet ball turns and swings less.');
if(turn.dir&& !(dew&&turn.dir<0))moved('T',turn,'turn');
if(seam.dir&& !(dew&&seam.dir<0))moved('S',seam,'seam');
if(isOdd&&odd-odd0>=CH.odd)fact('O','O','About 1 ball in '+bounce.one+' keeps low or climbs.');



var up=turn.dir>0||seam.dir>0||(isOdd&&odd-odd0>=CH.odd),down=turn.dir<0||seam.dir<0||dew;
R.verdict=up&&down?'mixed':up?'harder':down?'easier':(test?day===1&&w.dayFrac<CH.freshDay: !w.innings&&w.balls<CH.freshBalls)?'fresh':'same';
R.tag=R.verdict==='mixed'?(turn.dir>0&&seam.dir<0?TAG.mixed:turn.dir<0&&seam.dir>0?'MORE SEAM, LESS TURN':'CHANGED'):TAG[R.verdict];

if(!o.line&&(R.verdict==='harder'||R.verdict==='easier'))R.tag='CHANGED';
R.same=R.verdict==='same'?SAME[than]:null;


if(test){
var tea=day===1&&w.dayFrac<0.4?at(cond,{innings:0,progress:0.5,day:1,dayFrac:0.67,wear:w.wear}):null,n=daysOf(cond);
if(tea&&tea.seam<=L.seam*(1-CH.from))R.ahead='It should seam less by tea.';
else if(turn.dir<=0){

for(var d=day+1;d<=n&& !R.ahead;d++){
var Ld=at(cond,{innings:0,progress:0.5,day:d,dayFrac:0,wear:TC.Conditions.wear(d,0,n,cond)});
if(Ld&&Ld.spin>=L.spin*(1+CH.from))R.ahead='Expect more turn from day '+d+'.';
}
}
}else if(!w.innings){
var ten=w.balls<30&&num(o.oversLimit,20)>10?at(cond,{innings:0,balls:60,oversLimit:o.oversLimit}):null,next=at(cond,{innings:1,balls:0,oversLimit:o.oversLimit});
if(ten&&ten.seam<=L.seam*(1-CH.from))R.ahead='It seams most in the first ten overs.';
else if(next&&next.dew>=CH.dew)R.ahead='Dew is coming in the second innings.'+(next.spin<L.spin&&next.swing<L.swing?' The ball will turn and swing less then.':'');
}


if(o.bat&&o.line&&(turn.dir>0||(seam.word==='PLENTY'&&L.seam>=L.spin)))R.tip=['Defend the good balls.','Lofting them is riskier.'];
else if(spinner&&test&&L.wear>=CH.rough)R.tip=['Aim for the footmarks.','It turns more there.'];
return R;
};


PN.ball=function(o){
var cond=o&&o.cond,BL=TC.BallLook;
if(!cond|| !BL||typeof BL.line!=='function')return'';
var t=o.test||null,ov=Math.floor(num(o.balls,0)/6),fmt=o.format||cond.format,odi= !t&&(fmt==='ODI'||(!fmt&&num(o.oversLimit,0)>=30));
var bo=t?(typeof t.ballOvers==='number'?t.ballOvers:undefined):odi?Math.floor(ov/2):ov,w=whenOf(o);
w.ballOvers=bo;
var L=at(cond,w),b=L&&L.ball;
if(!b||typeof b.overs!=='number')return'';
var s=BL.line(b)||'',more='',mine=o.mine?PN.mineNow(o,bo):null;
if(!s)return'';
if(mine){
if(mine.reverse)more=b.phase==='reverse'?'':'REVERSING.';
else if(b.phase!=='reverse'&&b.phase!=='twilight')more=mine.conv<0.45?'LITTLE SWING LEFT.':bo<=6&&mine.conv>0.8?'SWINGS WHILE IT IS NEW.':'';
}else if(b.phase===null||b.phase==='new'||(b.phase==='swing'&&bo<20)){

var W=TC.Conditions.TUNING.BALL.white,life=t?20:(W[odi?'ODI':W[fmt]?fmt:'T20'])[2];
more=bo<life?'SWINGS WHILE IT IS NEW.':'LESS SWING THAN WHEN NEW.';
}
if(t&&num(t.newBallIn,99)>0&&t.newBallIn<=10)more+=(more?' ':'')+(t.newBallIn===1?'NEW BALL NEXT OVER.':'NEW BALL IN '+t.newBallIn+' OVERS.');
return s+(more?' '+more:'');
};

PN.mineNow=function(o,bo){
var t=o.test,inn={balls:num(o.balls,0),oversLimit:o.oversLimit,test:t?{day:t.day,wear:t.wear,ballOvers:bo,ballsToday:t.ballsToday}:null};
var fm={format:t?'TEST':o.format||o.cond.format||'T20',conditions:o.cond,current:num(o.innings,0),innings:[]};
fm.innings[fm.current]=inn;
try{return TC.BowlMode&&TC.BowlMode.conditions?TC.BowlMode.conditions(fm,inn):null;}catch(e){return null;}
};

PN.say=function(R,o,said){
if(!R|| !R.facts.length)return null;
said=said||{};
var f=null;
for(var i=0;i<R.facts.length&& !f;i++)if(!said[R.facts[i].key])f=R.facts[i];
if(!f)return null;

var tip=R.tip&&f.id==='T'&&R.turn.dir>0?' '+R.tip[0]:'';
return{key:f.key,text:(o&&o.test?'Day '+o.test.day+'. ':'')+f.line+tip};
};
})(typeof window!=='undefined'?window:globalThis);
