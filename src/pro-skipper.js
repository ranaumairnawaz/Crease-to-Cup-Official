






































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var U=TC.Util||{};

var TUNE={
firstMatches:3,
match:0.62,
over:0.3,

newBall:{T10:3,T20:4,ODI:8,TEST:15},
tenOff:9,eightOff:6,twelveTwo:10,
groundRuns:2,partnerBalls:3,
spinOff:{T10:8,T20:8,ODI:6},
under8:7,under7:6,holdEnd:4,twoOff:2,
newManDots:3,tailBalls:5,playBalls:4,
rotateDots:1
};

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}

function runsOf(n){n=n|0;return n+(n===1?' run':' runs');}
function hash(s){return U.hashString?U.hashString(String(s))>>>0:0;}
function roll(fm,key){

var r=U.makeRng?U.makeRng((hash('skipper:'+(fm&&fm.seed)+':'+key)||1)):Math.random;
return r();
}
function FM(){return TC.FullMatch||null;}
function MA(){return TC.Match||null;}
function isTest(fm){return fm&&fm.format==='TEST';}
function nth(n){
var s=['TH','ST','ND','RD'],v=n%100;
return n+(s[(v-20)%10]||s[v]||s[0]);
}
function pron(text,player){
try{if(TC.Pron&&typeof TC.Pron.fill==='function')return TC.Pron.fill(text,player||null);}catch(e){}
return String(text).replace(/\{HIM\}/g,'HIM').replace(/\{him\}/g,'him');
}



function ctxOf(fm){
var F=FM(),M=MA();
if(!fm|| !F|| !M||fm.result)return null;
var inn=F.currentInnings(fm);
if(!inn||inn.status!=='in_progress')return null;
var pid=fm.playerId,test=isTest(fm),lim=test?0:num(fm.overs,num(inn.oversLimit,20));
var st=M.striker(inn),ns=M.nonStriker(inn),bw=M.currentBowler(inn),meIdx= -1,bwIdx= -1;
(inn.batters||[]).forEach(function(b,i){if(meIdx<0&&b&&b.player&&b.player.id===pid)meIdx=i;});
(inn.bowlers||[]).forEach(function(b,i){if(bwIdx<0&&b&&b.player&&b.player.id===pid)bwIdx=i;});
var chase= !test&&inn.target!==null&&inn.target!==undefined;
var ballsLeft=lim?lim*6-inn.balls:0,need=chase?Math.max(0,inn.target-inn.runs):0;
var c={
fm:fm,inn:inn,idx:fm.current,pid:pid,fmt:fm.format,test:test,lim:lim,
ov:Math.floor(inn.balls/6),start:inn.balls%6===0&& !(inn.thisOver&&inn.thisOver.length),
striker:st,nonStriker:ns,bowler:bw,stIdx:inn.strikerIdx,nsIdx:inn.nonStrikerIdx,
me:meIdx>=0?inn.batters[meIdx]:null,meIdx:meIdx,meBowl:bwIdx>=0?inn.bowlers[bwIdx]:null,meBowlIdx:bwIdx,
onStrike: !!(st&&st.player&&st.player.id===pid),bowling: !!(bw&&bw.player&&bw.player.id===pid),
chase:chase,need:need,ballsLeft:ballsLeft,rrr:chase&&ballsLeft>0?need*6/ballsLeft:0,
rr:inn.balls>0?inn.runs*6/inn.balls:0,
phase:F.phaseOf?F.phaseOf(fm,Math.floor(inn.balls/6)):'middle',
lastOver: !test&&lim>0&&Math.floor(inn.balls/6)>=lim-1,
t:test&&inn.test?inn.test:null
};
c.short=c.fmt==='T20'||c.fmt==='T10';
return c;
}

function myOvers(fm,inn,key){
var out={},no=inn.inningsNo,pid=fm.playerId,log=fm.log||[];
for(var i=log.length-1,n=0;i>=0&&n<400;i--,n++){
var e=log[i];
if(!e||e.i!==no||e[key]!==pid)continue;
var o=parseInt(String(e.ball),10);
if(!isFinite(o))continue;
(out[o]||(out[o]=[])).push(e);
}
return out;
}

function lastOverOf(c,key){
var o=myOvers(c.fm,c.inn,key),best= -1;
Object.keys(o).forEach(function(k){var v= +k;if(v<c.ov&&v>best)best=v;});
return best>=0?o[best]:null;
}
function wicketsSince(inn,balls){
var n=0;
(inn.fallOfWickets||[]).forEach(function(f){if(f&&num(f.balls,-1)>balls)n++;});
return n;
}
function isSpin(b){return!!b&&(b.type==='spin'||(b.player&&(b.player.style==='offspin'||b.player.style==='legspin')));}
function myStyle(c){var p=c.meBowl&&c.meBowl.player;return p?(p.style||p.bowl||c.meBowl.type||''):'';}






var ASKS={

new_ball:{side:'bat',kind:'survive',full:'SEE OFF THE NEW BALL',short:'NEW BALL',
fits:function(c){
var u=TUNE.newBall[c.fmt];
return!!u&&c.meIdx>=0&&c.meIdx<=2&&c.ov<=u-3&&c.inn.wickets<=2;
},
until:function(c){return TUNE.newBall[c.fmt];},
rep:function(a){return'SAW OFF THE NEW BALL, IN AT OVER '+a.until;},
done:function(a){return'Skipper\'s ask done: still there at the end of over '+a.until+'.';},
miss:null},
ten_off:{side:'bat',kind:'strict',overs:1,full:TUNE.tenOff+' RUNS OFF THIS OVER',short:TUNE.tenOff+' RUNS THIS OVER',
fits:function(c){
if(!c.short||c.lastOver)return false;
var death=c.fmt==='T20'?c.ov>=15&&c.ov<=18:c.ov>=6&&c.ov<=8;
return death||(c.chase&&c.rrr>=9&&c.rrr<=12);
},
judge:function(a,x){return x.runs>=TUNE.tenOff;},
rep:function(a){return TUNE.tenOff+' RUNS OFF THE '+nth(a.over);},
done:function(a,x){return'Skipper\'s ask done: '+runsOf(x.runs)+' off the over.';},
miss:function(a,x){return'Skipper\'s ask missed: '+runsOf(x.runs)+' off the over.';}},
eight_off:{side:'bat',kind:'strict',overs:1,full:TUNE.eightOff+' RUNS OFF THIS OVER',short:TUNE.eightOff+' RUNS THIS OVER',
fits:function(c){
if(c.fmt!=='ODI'||c.lastOver)return false;
return(c.ov>=40&&c.ov<=48)||(c.chase&&c.ov>=15&&c.rrr>=7&&c.rrr<=9);
},
judge:function(a,x){return x.runs>=TUNE.eightOff;},
rep:function(a){return TUNE.eightOff+' RUNS OFF THE '+nth(a.over);},
done:function(a,x){return'Skipper\'s ask done: '+runsOf(x.runs)+' off the over.';},
miss:function(a,x){return'Skipper\'s ask missed: '+runsOf(x.runs)+' off the over.';}},
boundary:{side:'bat',kind:'strict',overs:2,full:'A BOUNDARY IN THE NEXT 2 OVERS',short:'A BOUNDARY IN 2 OVERS',
fits:function(c){return c.short&&c.chase&&c.ov<c.lim-2&&c.rrr>12;},
judge:function(a,x){return x.myBound>0;},
rep:function(a){return'A BOUNDARY IN THE '+nth(a.over)+' OR '+nth(a.over+1);},
done:function(){return'Skipper\'s ask done: the boundary came.';},
miss:function(){return'Skipper\'s ask missed: no boundary off the bat in the two overs.';}},
keep_strike:{side:'bat',kind:'strict',overs:1,full:'KEEP THE STRIKE',short:'KEEP STRIKE',
fits:function(c){return c.nsIdx>=8&&c.meIdx>=0&&c.meIdx<8&& !c.lastOver;},
judge:function(a,x){return!x.out&&x.onStrikeAfter&&x.partnerBalls<=TUNE.partnerBalls;},
rep:function(a){return'KEPT THE STRIKE IN THE '+nth(a.over);},
done:function(a,x){return'Skipper\'s ask done: the strike kept. The partner faced '+(x.partnerBalls===1?'one ball.':x.partnerBalls+' balls.');},
miss:function(a,x){return x.out?null:x.onStrikeAfter?'Skipper\'s ask missed: the partner faced '+x.partnerBalls+' balls.':'Skipper\'s ask missed: the partner has the strike.';}},
ground:{side:'bat',kind:'strict',overs:1,full:TUNE.groundRuns+' RUNS THIS OVER, ALONG THE GROUND',short:TUNE.groundRuns+' RUNS ON THE GROUND',
fits:function(c){return!!c.me&&(c.me.balls|0)>=10&&wicketsSince(c.inn,c.inn.balls-18)>=2&& !c.lastOver;},
judge:function(a,x){return!x.out&&x.myLofted===0&&x.myRuns>=TUNE.groundRuns;},
rep:function(a){return TUNE.groundRuns+' RUNS OFF THE '+nth(a.over)+', ALONG THE GROUND';},
done:function(a,x){return'Skipper\'s ask done: '+x.myRuns+' off the bat, nothing in the air.';},
miss:function(a,x){return x.out?null:x.myLofted?'Skipper\'s ask missed: one went in the air.':'Skipper\'s ask missed: '+x.myRuns+' off the bat.';}},
thirty:{side:'bat',kind:'survive',full:'BAT THROUGH TO OVER 30',short:'BAT TO OVER 30',
fits:function(c){return c.fmt==='ODI'&&c.ov<15&&c.inn.wickets>=3&& !!c.me;},
until:function(){return 30;},
rep:function(){return'IN AT OVER 30';},
done:function(){return'Skipper\'s ask done: still in at over 30.';},
miss:null},
twelve_two:{side:'bat',kind:'strict',overs:2,full:TUNE.twelveTwo+' RUNS OFF THE NEXT 2 OVERS',short:TUNE.twelveTwo+' RUNS IN 2 OVERS',
fits:function(c){return c.fmt==='ODI'&&c.chase&&c.ov>=14&&c.ov<=38&&c.rrr>=5.5&&c.rrr<=7;},
judge:function(a,x){return x.runs>=TUNE.twelveTwo;},
rep:function(a){return TUNE.twelveTwo+' RUNS OFF THE '+nth(a.over)+' AND '+nth(a.over+1);},
done:function(a,x){return'Skipper\'s ask done: '+runsOf(x.runs)+' off the two overs.';},
miss:function(a,x){return'Skipper\'s ask missed: '+runsOf(x.runs)+' off the two overs.';}},
spinner:{side:'bat',kind:'strict',overs:1,full:'TAKE ON THE SPINNER',short:'TAKE ON SPIN',
fits:function(c){
var b=c.bowler;
if(!b|| !isSpin(b)||c.lastOver||c.test)return false;
var mid=c.short?c.ov>=6&&c.ov<=14:c.ov>=10&&c.ov<=39,need=c.short?12:18,eco=c.short?7:6;
return mid&&(b.balls|0)>=need&&(b.runs|0)*6/Math.max(1,b.balls)<eco;
},
judge:function(a,x){return x.runs>=a.need;},
rep:function(a){return'TOOK ON THE SPINNER IN THE '+nth(a.over);},
done:function(a,x){return'Skipper\'s ask done: '+runsOf(x.runs)+' off the spinner\'s over.';},
miss:function(a,x){return'Skipper\'s ask missed: '+runsOf(x.runs)+' off the spinner\'s over.';}},
stumps:{side:'bat',kind:'survive',full:'SEE IT THROUGH TO STUMPS',short:'BAT TO STUMPS',
fits:function(c){
var t=c.t;
return!!t&& !!c.me&&t.dayOversLeft>1&&t.dayOversLeft<8&&wicketsSince(c.inn,c.inn.balls-30)>=1&&(t.day|0)<(t.days|0);
},
rep:function(){return'IN AT STUMPS';},
done:function(){return'Skipper\'s ask done: still there at stumps.';},
miss:null},
ten_overs:{side:'bat',kind:'survive',full:'BAT OUT THE NEXT 10 OVERS',short:'BAT 10 OVERS',
fits:function(c){
var t=c.t;
return!!t&& !!c.me&&t.inningsNo===4&&c.inn.wickets>=5&&t.need!==null&&t.oversLeft>10&&t.need>t.oversLeft*4;
},
rep:function(){return'10 MORE OVERS BATTED';},
done:function(){return'Skipper\'s ask done: ten more overs batted.';},
miss:null},
mark:{side:'bat',kind:'strict',overs:1,full:'GET OFF THE MARK',short:'OFF THE MARK',
fits:function(c){return!!c.me&&(c.me.runs|0)===0&&(c.me.balls|0)>=6&&(c.test||c.phase==='middle');},
judge:function(a,x){return x.myRuns>0;},
rep:function(a){return'OFF THE MARK IN THE '+nth(a.over);},
done:function(){return'Skipper\'s ask done: off the mark.';},
miss:function(a,x){return x.out?null:'Skipper\'s ask missed: still on 0.';}},
rotate:{side:'bat',kind:'strict',overs:1,full:'ROTATE THE STRIKE',short:'ROTATE',
fits:function(c){
if(!c.short||c.phase!=='middle'|| !c.me||(c.me.balls|0)<10)return false;
var last=lastOverOf(c,'s'),dots=0;
(last||[]).forEach(function(e){if(!(e.r>0)&&e.t!=='wide'&&e.t!=='noball'&& !e.w)dots++;});
return dots>=3;
},
judge:function(a,x){return!x.out&&x.myDots<=TUNE.rotateDots;},
rep:function(a){return'ROTATED THE STRIKE IN THE '+nth(a.over);},
done:function(a,x){return'Skipper\'s ask done: '+(x.myDots?'one dot':'no dots')+' off the bat this over.';},
miss:function(a,x){return x.out?null:'Skipper\'s ask missed: '+x.myDots+' dots off the bat this over.';}},

under8:{side:'bowl',kind:'strict',overs:1,full:'KEEP THIS OVER UNDER 8 RUNS',short:'UNDER 8 RUNS',
fits:function(c){return c.short&&c.ov>=6&&c.ov<c.lim-1&&c.rr>8;},
judge:function(a,x){return x.bwRuns<=TUNE.under8;},
rep:function(a){return'UNDER 8 RUNS OFF THE '+nth(a.over);},
done:function(a,x){return'Ask done: '+runsOf(x.bwRuns)+' off the over.';},
miss:function(a,x){return'Ask missed: '+runsOf(x.bwRuns)+' off the over.';}},
under7:{side:'bowl',kind:'strict',overs:1,full:'KEEP THIS OVER UNDER 7 RUNS',short:'UNDER 7 RUNS',
fits:function(c){return c.fmt==='ODI'&&c.ov>=34&&c.ov<=47;},
judge:function(a,x){return x.bwRuns<=TUNE.under7;},
rep:function(a){return'UNDER 7 RUNS OFF THE '+nth(a.over);},
done:function(a,x){return'Ask done: '+runsOf(x.bwRuns)+' off the over.';},
miss:function(a,x){return'Ask missed: '+runsOf(x.bwRuns)+' off the over.';}},
no_bound:{side:'bowl',kind:'strict',overs:1,full:'NO BOUNDARIES THIS OVER',short:'NO BOUNDARIES',
fits:function(c){return!c.test&&c.phase==='death';},
judge:function(a,x){return x.bound===0;},
rep:function(a){return'NO BOUNDARIES IN THE '+nth(a.over);},
done:function(){return'Ask done: no boundaries.';},
miss:function(a,x){return'Ask missed: '+(x.bound===1?'one boundary.':x.bound+' boundaries.');}},
clean:{side:'bowl',kind:'strict',overs:1,full:'NO EXTRAS THIS OVER',short:'NO EXTRAS',
fits:function(c){
var last=lastOverOf(c,'b'),n=0;
(last||[]).forEach(function(e){if(e.t==='wide'||e.t==='noball')n++;});
return n>=2;
},
judge:function(a,x){return x.wd+x.nb===0;},
rep:function(a){return'A CLEAN '+nth(a.over)+' OVER';},
done:function(){return'Ask done: no wides, no no-balls.';},
miss:function(a,x){var n=x.wd+x.nb;return'Ask missed: '+(n===1?'one extra.':n+' extras.');}},
hold_end:{side:'bowl',kind:'strict',overs:1,full:'HOLD AN END, UNDER 5 RUNS',short:'UNDER 5 RUNS',
fits:function(c){var s=myStyle(c);return c.fmt==='ODI'&&c.ov>=10&&c.ov<=33&&s!=='fast'&&s!=='';},
judge:function(a,x){return x.bwRuns<=TUNE.holdEnd;},
rep:function(a){return'HELD AN END IN THE '+nth(a.over);},
done:function(a,x){return'Ask done: '+runsOf(x.bwRuns)+' off the over.';},
miss:function(a,x){return'Ask missed: '+runsOf(x.bwRuns)+' off the over.';}},
new_man:{side:'bowl',kind:'strict',overs:1,full:'3 DOTS TO THE NEW BATTER',short:'3 DOTS, NEW BATTER',
fits:function(c){return!!c.striker&&(c.striker.balls|0)<=2&&c.inn.wickets>0&&c.inn.balls>=6;},
judge:function(a,x){return x.tOut||x.tDots>=TUNE.newManDots;},
rep:function(){return'3 DOTS TO THE NEW BATTER';},
done:function(a,x){return x.tOut?'Ask done: the new batter is out.':'Ask done: '+x.tDots+' dots to the new batter.';},
miss:function(a,x){return'Ask missed: '+x.tDots+(x.tDots===1?' dot':' dots')+' to the new batter.';}},
tail:{side:'bowl',kind:'strict',overs:1,full:'KEEP THE TAIL ON STRIKE',short:'TAIL ON STRIKE',
fits:function(c){return c.stIdx>=8&& !!c.nonStriker&&c.nsIdx<8;},
judge:function(a,x){return x.tOut||x.tBalls>=TUNE.tailBalls;},
rep:function(){return'KEPT THE TAIL ON STRIKE';},
done:function(a,x){return x.tOut?'Ask done: the tail-ender is out.':'Ask done: the tail-ender faced '+x.tBalls+' balls.';},
miss:function(a,x){return'Ask missed: the tail-ender faced '+(x.tBalls===1?'one ball.':x.tBalls+' balls.');}},
two_off:{side:'bowl',kind:'strict',overs:1,full:'2 RUNS OR FEWER THIS OVER',short:'2 RUNS OR FEWER',
fits:function(c){return!!c.t&&num(c.t.ballOvers,99)<15;},
judge:function(a,x){return x.bwRuns<=TUNE.twoOff;},
rep:function(a){return'2 RUNS OR FEWER OFF THE '+nth(a.over);},
done:function(a,x){return'Ask done: '+runsOf(x.bwRuns)+' off the over.';},
miss:function(a,x){return'Ask missed: '+runsOf(x.bwRuns)+' off the over.';}},
play:{side:'bowl',kind:'strict',overs:1,full:'MAKE {HIM} PLAY',short:'MAKE {HIM} PLAY',
fits:function(c){
var S=c.fm.skipper,st=c.striker,id=st&&st.player?st.player.id:null,lv=S&&S.lv&&id!==null?S.lv[id]:null,n=0;
if(!c.test|| !lv)return false;
lv.forEach(function(v){n+=v?1:0;});
return n>=3;
},
judge:function(a,x){return x.tOut||x.tPlayed>=TUNE.playBalls;},
rep:function(){return'MADE THE BATTER PLAY';},
done:function(a,x){return x.tOut?'Ask done: the batter is out.':'Ask done: the batter played at '+x.tPlayed+' of '+x.tBalls+'.';},
miss:function(a,x){return'Ask missed: the batter played at '+x.tPlayed+' of '+x.tBalls+'.';}}
};
var IDS=Object.keys(ASKS);


function snapBatters(inn){return(inn.batters||[]).map(function(b){return b?[b.balls|0,b.runs|0,b.out?1:0]:[0,0,0];});}

function make(fm,id,c){
var A=ASKS[id];
c=c||ctxOf(fm);
if(!A|| !c)return null;
var inn=c.inn,t=c.t;
var a={
id:id,side:A.side,kind:A.kind,inn:c.idx,over:c.ov+1,open:true,
from:{balls:inn.balls,runs:inn.runs,d:inn.deliveries|0,logN:(fm.log||[]).length,day:t?t.day|0:0},
seenD:inn.deliveries|0,
me:c.meIdx,st:c.stIdx,ns:c.nsIdx,bw:c.meBowlIdx,
bb:snapBatters(inn),
bwFrom:c.meBowl?{runs:c.meBowl.runs|0,wd:c.meBowl.wides|0,nb:c.meBowl.noballs|0}:null,
n:{myLofted:0,myDots:0,bound:0,tPlayed:0,tDots:0}
};
if(A.kind==='strict')a.untilBalls=inn.balls+6*(A.overs||1);
if(A.kind==='survive'){
if(A.until)a.until=A.until(c);
if(id==='ten_overs')a.untilBalls=inn.balls+60;
else if(a.until)a.untilBalls=a.until*6;
}
if(id==='spinner')a.need=TUNE.spinOff[c.fmt]||7;
if(id==='play')a.bat=c.striker&&c.striker.player?c.striker.player:null;
var full=A.full,short=A.short;
if(id==='new_ball'){full='SEE OFF THE NEW BALL';short='BAT TO OVER '+a.until;}
a.full=pron(full,a.bat||null);
a.short=pron(short,a.bat||null);
return a;
}

function counts(fm,a){
var inn=fm.innings[a.inn],x={runs:0,out:false,myRuns:0,myBalls:0,myBound:0,partnerBalls:0,onStrikeAfter:false,
bwRuns:0,wd:0,nb:0,tBalls:0,tOut:false};
if(!inn)return x;
x.runs=inn.runs-a.from.runs;
var me=a.me>=0?inn.batters[a.me]:null,b0=a.me>=0?a.bb[a.me]:null;
if(me&&b0){x.myRuns=(me.runs|0)-b0[1];x.myBalls=(me.balls|0)-b0[0];x.out= !!me.out;}
var pt=a.ns>=0?inn.batters[a.ns]:null,p0=a.ns>=0?a.bb[a.ns]:null;
if(a.side==='bat'&&pt&&p0)x.partnerBalls=(pt.balls|0)-p0[0];
x.onStrikeAfter=a.me>=0&&inn.strikerIdx===a.me&& !x.out;
x.myLofted=a.n.myLofted;x.myDots=a.n.myDots;x.myBound=a.n.myBound|0;x.bound=a.n.bound;
if(a.side==='bowl'){
var bw=a.bw>=0?inn.bowlers[a.bw]:null;
if(bw&&a.bwFrom){x.bwRuns=(bw.runs|0)-a.bwFrom.runs;x.wd=(bw.wides|0)-a.bwFrom.wd;x.nb=(bw.noballs|0)-a.bwFrom.nb;}
var tb=a.st>=0?inn.batters[a.st]:null,t0=a.st>=0?a.bb[a.st]:null;
if(tb&&t0){x.tBalls=(tb.balls|0)-t0[0];x.tOut= !!tb.out&& !t0[2];}
x.tDots=a.n.tDots;x.tPlayed=a.n.tPlayed;
}
return x;
}

function step(fm,a,br){
if(!a|| !a.open)return null;
var inn=fm.innings[a.inn];
if(!inn)return null;
br=br||{};
if(a.kind==='strict'&&fm.current===a.inn){
var d=inn.deliveries|0;
if(d-a.seenD!==1){a.open=false;a.dropped='unseen';return null;}
a.seenD=d;
}

var fi= -1,rose=0,bb=a.cur||a.bb;
for(var i=0;i<inn.batters.length;i++){
var b=inn.batters[i],o=bb[i]||[0,0,0],db=(b?b.balls|0:0)-o[0];
if(db){rose+=db;if(db===1)fi=i;}
}
if(rose!==1)fi= -1;
var wideNb=br.extrasType==='wide'||br.extrasType==='noball';
var dot= !wideNb&& !(br.runs>0);
if(fi>=0&&fi===a.me){
if(br.lofted)a.n.myLofted++;
if(dot&& !(br.dismissal&&fi===a.me))a.n.myDots++;
if(br.boundary===4||br.boundary===6)a.n.myBound=(a.n.myBound|0)+1;
}
if(a.side==='bowl'){
if((br.boundary===4||br.boundary===6)&& !(br.byes>0))a.n.bound++;
if(fi>=0&&fi===a.st){
if(dot)a.n.tDots++;
if(br.shot)a.n.tPlayed++;
}
}
a.cur=snapBatters(inn);
return close(fm,a);
}

function close(fm,a){
if(!a|| !a.open)return null;
var A=ASKS[a.id],inn=fm.innings[a.inn];
if(!A|| !inn)return null;
var ended=fm.current!==a.inn|| !!fm.result||inn.status!=='in_progress';
var x=counts(fm,a),shut=false,ok=false;
if(a.kind==='survive'){


var log=fm.log||[],pid=fm.playerId,free=a.free||(fm.skipper&&fm.skipper.free);
for(var i=free?log.length:a.from.logN;i<log.length;i++){var e=log[i];if(e&&e.sim&&e.s===pid&&e.i===inn.inningsNo){a.open=false;a.dropped='simmed';return null;}}
a.from.logN=log.length;
if(x.out){shut=true;ok=false;}
else if(a.id==='stumps'){var T=fm.test;if(ended||(T&&(T.day|0)>a.from.day)){shut=true;ok=true;}}
else if(ended||inn.balls>=a.untilBalls){shut=true;ok=true;}
}else{
if(ended){


if(fm.current!==a.inn&&fm.result===undefined){}
shut=true;
var won=a.side==='bat'&&inn.target!==null&&inn.target!==undefined&&inn.runs>=inn.target;
ok=won&& !x.out?true: !!A.judge(a,x);
}else if(a.id==='keep_strike'&&x.out){shut=true;ok=false;}
else if(a.side==='bowl'&&(a.id==='new_man'||a.id==='tail'||a.id==='play')&&x.tOut){shut=true;ok=true;}
else if(inn.balls>=a.untilBalls){shut=true;ok= !!A.judge(a,x);}
}
if(!shut)return null;
a.open=false;
a.ok=ok;
var line=ok?(A.done?A.done(a,x):null):(A.miss?A.miss(a,x):null);
return{id:a.id,ok:ok,line:line||null,side:a.side,over:a.over,x:x};
}


function arm(fm,o){
if(!fm)return null;
if(fm.skipper&&fm.skipper.v===1)return fm.skipper;
o=o||{};
var early=num(o.matches,0)<TUNE.firstMatches;
fm.skipper={v:1,on: !early&&roll(fm,'match')<TUNE.match,who:o.captain||fm.captain?'COACH':'SKIPPER',ask:null,res:null,lv:{}};
return fm.skipper;
}

function fits(fm,c){
c=c||ctxOf(fm);
if(!c|| !c.start)return[];
var side=c.bowling?'bowl':c.onStrike?'bat':null;
if(!side)return[];
if(side==='bat'&&c.chase&&c.lastOver)return[];
var out=[];
IDS.forEach(function(id){
var A=ASKS[id];
if(A.side!==side)return;
var ok=false;
try{ok= !!A.fits(c);}catch(e){ok=false;}
if(ok)out.push(id);
});
return out;
}
function offer(fm,o){
var S=fm&&fm.skipper;
if(!S|| !S.on||S.ask||(o&&o.busy))return null;
var c=ctxOf(fm);
if(!c|| !c.start)return null;
var list=fits(fm,c);
if(!list.length)return null;
var key=c.idx+':'+c.ov;
if(roll(fm,'over:'+key)>=TUNE.over)return null;
var id=list[Math.floor(roll(fm,'pick:'+key)*list.length)%list.length];
var a=make(fm,id,c);
if(!a)return null;
a.who=S.who;
S.ask=a;
return a;
}
function force(fm,id){
var S=fm&&(fm.skipper||arm(fm,{matches:99}));
if(!S|| !ASKS[id])return null;
var a=make(fm,id);
if(!a)return null;
a.who=S.who;
S.on=true;S.ask=a;S.res=null;
return a;
}

function noteLeave(fm,S,br){
var inn=FM()?FM().currentInnings(fm):null,log=fm.log||[];
if(!inn)return;
var n0=num(S.logN,log.length);
S.logN=log.length;
if(log.length!==n0+1)return;
var e=log[log.length-1];
if(!e||e.b!==fm.playerId||e.s===null||e.s===undefined||e.t==='wide')return;
var L=S.lv||(S.lv={}),k=String(e.s),arr=L[k]||(L[k]=[]);
arr.push(br&&br.shot?0:1);
if(arr.length>6)arr.splice(0,arr.length-6);
var keys=Object.keys(L);
if(keys.length>12)delete L[keys[0]];
}

function sender(line,who){return line&&who==='COACH'?String(line).replace(/^Skipper's ask/,'Coach\'s ask'):line;}
function ball(fm,br){
var S=fm&&fm.skipper;
if(!S)return null;
try{noteLeave(fm,S,br);}catch(e){}
if(!S.ask|| !S.ask.open)return null;
var v=step(fm,S.ask,br);
if(v)S.res={id:v.id,ok:v.ok,line:sender(v.line,S.ask.who),side:v.side,over:v.over,shown:false,who:S.ask.who};
return v;
}
function sync(fm){
var S=fm&&fm.skipper;
if(!S|| !S.ask|| !S.ask.open)return null;
var a=S.ask,inn=fm.innings[a.inn];

if(a.kind==='strict'&&inn&&(inn.deliveries|0)!==a.seenD){a.open=false;a.dropped='unseen';return null;}
var v=close(fm,a);
if(v)S.res={id:v.id,ok:v.ok,line:sender(v.line,a.who),side:v.side,over:v.over,shown:false,who:a.who};
return v;
}
function drop(fm){var S=fm&&fm.skipper;if(S&&S.ask&&S.ask.open){S.ask.open=false;S.ask.dropped='skip';}}

function current(fm){
var S=fm&&fm.skipper;
if(!S|| !S.ask|| !S.ask.open)return null;
sync(fm);
var a=S.ask;
if(!a.open||fm.current!==a.inn)return null;
return{id:a.id,who:a.who||'SKIPPER',full:a.full,short:a.short,side:a.side,over:a.over,kind:a.kind};
}
function verdict(fm,side){
var S=fm&&fm.skipper,r=S&&S.res;
if(!r||r.shown||(side&&r.side!==side)|| !r.line)return null;
r.shown=true;
return r;
}
function done(fm){
var S=fm&&fm.skipper;
if(!S|| !S.ask)return false;
if(S.ask.open)sync(fm);
return!!(S.ask&& !S.ask.open&&S.ask.ok===true&& !S.ask.dropped);
}
function reportOf(fm){
if(!done(fm))return null;
var a=fm.skipper.ask,A=ASKS[a.id];
var who=a.who==='COACH'?'THE COACH\'S ASK':'THE SKIPPER\'S ASK';
return{id:a.id,who:who,text:A.rep(a)+'. DONE.'};
}

TC.ProSkipper={
TUNE:TUNE,ASKS:ASKS,IDS:IDS,
arm:arm,offer:offer,fits:fits,make:make,step:step,close:close,force:force,
ball:ball,sync:sync,drop:drop,current:current,verdict:verdict,done:done,
reportOf:reportOf,formAsk:done,ctx:ctxOf,sender:sender
};
})(typeof window!=='undefined'?window:globalThis);
